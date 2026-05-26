<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$conn = mysqli_connect("localhost", "root", "", "fleur_haven");
if (!$conn) {
    echo json_encode(["success" => false, "message" => "DB connection failed."]);
    exit;
}

// ── Auto-create table guard ───────────────────────────────────────────────────
$conn->query("CREATE TABLE IF NOT EXISTS `password_resets` (
  `email`      VARCHAR(255) PRIMARY KEY,
  `otp`        VARCHAR(6)   NOT NULL,
  `expires_at` DATETIME     NOT NULL,
  `created_at` DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$email    = trim($_POST['email']    ?? '');
$otp      = trim($_POST['otp']      ?? '');
$password = $_POST['password'] ?? '';

if (!$email || !$otp || !$password) {
    echo json_encode(["success" => false, "message" => "Missing fields."]);
    exit;
}

if (strlen($password) < 8) {
    echo json_encode(["success" => false, "message" => "Password must be at least 8 characters."]);
    exit;
}

// Fetch the OTP record
$stmt = $conn->prepare("SELECT otp, expires_at FROM password_resets WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$row    = $result->fetch_assoc();
$stmt->close();

if (!$row) {
    echo json_encode(["success" => false, "message" => "No reset request found. Please request a new code."]);
    exit;
}

if ($row['otp'] !== $otp) {
    echo json_encode(["success" => false, "message" => "Incorrect code. Please try again."]);
    exit;
}

if (strtotime($row['expires_at']) < time()) {
    // Clean up expired row
    $del = $conn->prepare("DELETE FROM password_resets WHERE email = ?");
    $del->bind_param("s", $email);
    $del->execute();
    $del->close();
    echo json_encode(["success" => false, "message" => "Code has expired. Please request a new one."]);
    exit;
}

// ── Update the password ───────────────────────────────────────────────────────
$hashed = password_hash($password, PASSWORD_BCRYPT);
$upd    = $conn->prepare("UPDATE users SET password = ? WHERE email = ?");
$upd->bind_param("ss", $hashed, $email);

if (!$upd->execute()) {
    echo json_encode(["success" => false, "message" => "Failed to update password: " . $upd->error]);
    $upd->close();
    $conn->close();
    exit;
}
$upd->close();

// ── Delete the used OTP record ────────────────────────────────────────────────
$del = $conn->prepare("DELETE FROM password_resets WHERE email = ?");
$del->bind_param("s", $email);
$del->execute();
$del->close();

$conn->close();
echo json_encode(["success" => true, "message" => "Password updated successfully."]);
?>
