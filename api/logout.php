<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");

require_once __DIR__ . '/jwt_auth.php';

// Destroy PHP session
session_destroy();

// Clear JWT cookie
JwtAuth::clearCookie();

echo json_encode(["success" => true]);
?>
