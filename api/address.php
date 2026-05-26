<?php
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Authorization, Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/jwt_auth.php';

$conn = mysqli_connect("localhost", "root", "", "fleur_haven");
if (!$conn) {
    echo json_encode(["success" => false, "message" => "DB connection failed: " . mysqli_connect_error()]);
    exit;
}

$conn->query("CREATE TABLE IF NOT EXISTS `fleur_addresses` (
  `user_email` VARCHAR(255) PRIMARY KEY,
  `address_data` TEXT NOT NULL,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

// ── Resolve email: JWT first, then session, then POST/GET ────────────────────
$claims     = JwtAuth::fromRequest();
$user_email = $claims['email']
           ?? $_SESSION['user_email']
           ?? $_POST['user_email']
           ?? $_GET['user_email']
           ?? null;

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {
    case 'get':
        if (!$user_email) {
            echo json_encode(["success" => true, "address" => null, "debug" => "no auth"]);
            exit;
        }
        $stmt = $conn->prepare("SELECT address_data FROM `fleur_addresses` WHERE user_email = ?");
        $stmt->bind_param("s", $user_email);
        $stmt->execute();
        $result = $stmt->get_result();
        $row = $result->fetch_assoc();
        echo json_encode([
            "success" => true,
            "address" => $row ? json_decode($row['address_data'], true) : null
        ]);
        break;

    case 'save':
        if (!$user_email) {
            $payload = json_decode($_POST['address'] ?? '{}', true);
            $user_email = $payload['userEmail'] ?? null;
        }
        if (!$user_email) {
            echo json_encode(["success" => false, "message" => "Not logged in."]);
            exit;
        }
        $address_json = $_POST['address'] ?? '';
        if (!$address_json) {
            echo json_encode(["success" => false, "message" => "No address data."]);
            exit;
        }
        $stmt = $conn->prepare(
            "INSERT INTO `fleur_addresses` (user_email, address_data) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE address_data = VALUES(address_data)"
        );
        $stmt->bind_param("ss", $user_email, $address_json);
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Address saved."]);
        } else {
            echo json_encode(["success" => false, "message" => $stmt->error]);
        }
        break;

    case 'delete':
        if (!$user_email) {
            echo json_encode(["success" => false, "message" => "Not logged in."]);
            exit;
        }
        $stmt = $conn->prepare("DELETE FROM `fleur_addresses` WHERE user_email = ?");
        $stmt->bind_param("s", $user_email);
        $stmt->execute();
        echo json_encode(["success" => true, "message" => "Address deleted."]);
        break;

    default:
        echo json_encode(["success" => false, "message" => "Invalid action."]);
}

$conn->close();
?>
