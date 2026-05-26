<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'src/Exception.php';
require 'src/PHPMailer.php';
require 'src/SMTP.php';

$conn = mysqli_connect("localhost", "root", "", "fleur_haven");
if (!$conn) {
    echo json_encode(["success" => false, "message" => "DB connection failed."]);
    exit;
}

// ── Auto-create table if missing (so this works even without setup_tables.php) ─
$conn->query("CREATE TABLE IF NOT EXISTS `password_resets` (
  `email`      VARCHAR(255) PRIMARY KEY,
  `otp`        VARCHAR(6)   NOT NULL,
  `expires_at` DATETIME     NOT NULL,
  `created_at` DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$email = trim($_POST['email'] ?? '');

if (!$email) {
    echo json_encode(["success" => false, "message" => "Email required."]);
    exit;
}

// Check if email exists in users table
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Email not found."]);
    exit;
}
$stmt->close();

// Generate OTP and expiry
$otp     = strval(rand(100000, 999999));
$expires = date('Y-m-d H:i:s', strtotime('+10 minutes'));

// Save OTP — REPLACE replaces any existing row for this email
$stmt2 = $conn->prepare("REPLACE INTO password_resets (email, otp, expires_at) VALUES (?, ?, ?)");
$stmt2->bind_param("sss", $email, $otp, $expires);

if (!$stmt2->execute()) {
    echo json_encode(["success" => false, "message" => "Could not save reset code: " . $stmt2->error]);
    exit;
}
$stmt2->close();

// Send OTP via email
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->SMTPOptions = [
        'ssl' => [
            'verify_peer'       => false,
            'verify_peer_name'  => false,
            'allow_self_signed' => true,
        ]
    ];
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = 'crisbreale.veloso@nmsc.edu.ph';
    $mail->Password   = 'ksfblbyzbvxxpeio';
    $mail->SMTPSecure = 'tls';
    $mail->Port       = 587;

    $mail->setFrom('crisbreale.veloso@nmsc.edu.ph', 'Fleur Haven');
    $mail->addAddress($email);
    $mail->Subject = 'Your Fleur Haven Reset Code';
    $mail->Body    = "Your password reset code is: $otp\n\nIt expires in 10 minutes.\n\nIf you did not request this, you can ignore this email.";

    $mail->send();
    echo json_encode(["success" => true, "message" => "OTP sent."]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => "Email failed: " . $mail->ErrorInfo]);
}

$conn->close();
?>
