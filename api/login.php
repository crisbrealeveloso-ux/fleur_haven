<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");

require_once __DIR__ . '/jwt_auth.php';

$conn = mysqli_connect("localhost", "root", "", "fleur_haven");
if (!$conn) {
    echo json_encode(["success" => false, "message" => "DB connection failed."]);
    exit;
}

$email    = $_POST['email']    ?? '';
$password = $_POST['password'] ?? '';

if (!$email || !$password) {
    echo json_encode(["success" => false, "message" => "Email and password are required."]);
    exit;
}

$stmt = $conn->prepare("SELECT id, first_name, last_name, password FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Email not found."]);
    exit;
}

$stmt->bind_result($id, $first_name, $last_name, $hashed_password);
$stmt->fetch();

if (!password_verify($password, $hashed_password)) {
    echo json_encode(["success" => false, "message" => "Wrong password."]);
    $stmt->close();
    $conn->close();
    exit;
}

$fullName = $first_name . " " . $last_name;

// ── Session (legacy, kept for same-origin PHP pages) ─────────────────────────
$_SESSION['user_id']    = $id;
$_SESSION['user_name']  = $fullName;
$_SESSION['user_email'] = $email;
session_write_close();

// ── JWT (new) ─────────────────────────────────────────────────────────────────
$token = JwtAuth::issue($id, $email, $fullName);
JwtAuth::setCookie($token);   // HttpOnly cookie for browser requests

$stmt->close();
$conn->close();

echo json_encode([
    "success" => true,
    "token"   => $token,          // also returned in body so JS can store it
    "user"    => [
        "id"    => $id,
        "name"  => $fullName,
        "email" => $email,
    ]
]);
