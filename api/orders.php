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

// Ensure table exists
$conn->query("CREATE TABLE IF NOT EXISTS `fleur_orders` (
  `id` VARCHAR(20) PRIMARY KEY,
  `user_id` INT DEFAULT NULL,
  `user_email` VARCHAR(255) DEFAULT NULL,
  `order_data` LONGTEXT NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

// ── Resolve identity: JWT first, then session ─────────────────────────────────
$claims     = JwtAuth::fromRequest();
$user_id    = $claims['sub']   ?? $_SESSION['user_id']    ?? null;
$user_email = $claims['email'] ?? $_SESSION['user_email'] ?? null;

$is_admin = ($user_email && strtolower($user_email) === 'admin@fleurhaven.com');

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {

    case 'get':
        // Also accept email from GET param as fallback (for non-session setups)
        if (!$user_email && !empty($_GET['email'])) {
            $user_email = $_GET['email'];
        }

        if ($is_admin) {
            $result = $conn->query("SELECT order_data FROM `fleur_orders` ORDER BY created_at DESC");
            if (!$result) {
                echo json_encode(["success" => false, "message" => $conn->error]);
                exit;
            }
        } elseif ($user_id || $user_email) {
            if ($user_id && $user_email) {
                $stmt = $conn->prepare("SELECT order_data FROM `fleur_orders` WHERE user_id = ? OR user_email = ? ORDER BY created_at DESC");
                $stmt->bind_param("is", $user_id, $user_email);
            } elseif ($user_email) {
                $stmt = $conn->prepare("SELECT order_data FROM `fleur_orders` WHERE user_email = ? ORDER BY created_at DESC");
                $stmt->bind_param("s", $user_email);
            } else {
                $stmt = $conn->prepare("SELECT order_data FROM `fleur_orders` WHERE user_id = ? ORDER BY created_at DESC");
                $stmt->bind_param("i", $user_id);
            }
            $stmt->execute();
            $result = $stmt->get_result();
        } else {
            echo json_encode(["success" => true, "orders" => [], "debug" => "no auth"]);
            exit;
        }

        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $decoded = json_decode($row['order_data'], true);
            if ($decoded) $orders[] = $decoded;
        }
        echo json_encode(["success" => true, "orders" => $orders]);
        break;

    case 'save':
        $order_json = $_POST['order'] ?? '';
        if (!$order_json) {
            echo json_encode(["success" => false, "message" => "No order data."]);
            exit;
        }
        $order = json_decode($order_json, true);
        if (!$order || empty($order['id'])) {
            echo json_encode(["success" => false, "message" => "Invalid order data."]);
            exit;
        }

        $id = $order['id'];

        // Prefer JWT/session values, fall back to POST param, then order payload
        $uid        = $user_id    ?? $order['userId']    ?? null;
        $uemail     = $user_email ?? $_POST['user_email'] ?? $order['userEmail'] ?? null;
        if ($uemail) $uemail = strtolower(trim($uemail));

        $uid_str    = $uid    !== null ? (string)$uid    : null;
        $uemail_str = $uemail !== null ? (string)$uemail : null;

        $stmt = $conn->prepare(
            "INSERT INTO `fleur_orders` (id, user_id, user_email, order_data)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE order_data = VALUES(order_data), user_email = COALESCE(VALUES(user_email), user_email)"
        );
        $stmt->bind_param("ssss", $id, $uid_str, $uemail_str, $order_json);

        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Order saved.", "id" => $id]);
        } else {
            echo json_encode(["success" => false, "message" => "DB error: " . $stmt->error]);
        }
        break;

    case 'update_status':
        $order_id   = $_POST['order_id'] ?? '';
        $new_status = $_POST['status']   ?? '';
        if (!$order_id || !$new_status) {
            echo json_encode(["success" => false, "message" => "Missing params."]);
            exit;
        }

        $stmt = $conn->prepare("SELECT order_data FROM `fleur_orders` WHERE id = ?");
        $stmt->bind_param("s", $order_id);
        $stmt->execute();
        $result = $stmt->get_result();
        $row    = $result->fetch_assoc();
        if (!$row) {
            echo json_encode(["success" => false, "message" => "Order not found."]);
            exit;
        }

        $order = json_decode($row['order_data'], true);
        $order['status'] = $new_status;
        if (!isset($order['statusHistory'])) $order['statusHistory'] = [];
        $order['statusHistory'][] = ['status' => $new_status, 'time' => date('c')];
        $new_json = json_encode($order);

        $stmt2 = $conn->prepare("UPDATE `fleur_orders` SET order_data = ? WHERE id = ?");
        $stmt2->bind_param("ss", $new_json, $order_id);
        if ($stmt2->execute()) {
            echo json_encode(["success" => true, "message" => "Status updated."]);
        } else {
            echo json_encode(["success" => false, "message" => $stmt2->error]);
        }
        break;

    default:
        echo json_encode(["success" => false, "message" => "Invalid action: '$action'"]);
}

$conn->close();
?>
