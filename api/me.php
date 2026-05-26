<?php
/**
 * GET /api/me.php
 * Verifies the JWT (from Authorization: Bearer header or cookie)
 * and returns the logged-in user's info.
 *
 * Response:
 *   { success: true,  user: { id, email, name } }   — authenticated
 *   { success: false, message: "..." }               — not authenticated (HTTP 401)
 */

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Authorization, Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/jwt_auth.php';

$claims = JwtAuth::fromRequest();

if (!$claims) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Not authenticated."]);
    exit;
}

echo json_encode([
    "success" => true,
    "user"    => [
        "id"    => $claims['sub'],
        "email" => $claims['email'],
        "name"  => $claims['name'],
    ],
    "exp" => $claims['exp'],   // let the client know when to refresh
]);
?>
