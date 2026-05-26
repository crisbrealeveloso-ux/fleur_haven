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
    echo json_encode(["success" => false, "message" => "DB connection failed."]);
    exit;
}

// ── Resolve user_id: JWT first, then session ──────────────────────────────────
$claims  = JwtAuth::fromRequest();
$user_id = $claims['sub'] ?? $_SESSION['user_id'] ?? null;

if (!$user_id) {
    echo json_encode(["success" => false, "message" => "Not logged in."]);
    exit;
}

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {

    // ── GET all cart items for this user ──────────────────────
    case 'get':
        $stmt = $conn->prepare(
            "SELECT name, price, img, quantity FROM cart WHERE user_id = ?"
        );
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        $items = [];
        while ($row = $result->fetch_assoc()) {
            $items[] = $row;
        }
        echo json_encode(["success" => true, "cart" => $items]);
        break;

    // ── ADD or increment item ─────────────────────────────────
    case 'add':
        $name     = $_POST['name']     ?? '';
        $price    = $_POST['price']    ?? 0;
        $img      = $_POST['img']      ?? '';
        $quantity = $_POST['quantity'] ?? 1;

        if (!$name) {
            echo json_encode(["success" => false, "message" => "Missing name."]);
            exit;
        }

        $stmt = $conn->prepare("
            INSERT INTO cart (user_id, name, price, img, quantity)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE quantity = quantity + ?
        ");
        $stmt->bind_param("isdsii", $user_id, $name, $price, $img, $quantity, $quantity);
        $stmt->execute();
        echo json_encode(["success" => true, "message" => "Item added."]);
        break;

    // ── UPDATE quantity ───────────────────────────────────────
    case 'update':
        $name     = $_POST['name']     ?? '';
        $quantity = $_POST['quantity'] ?? 1;

        $stmt = $conn->prepare(
            "UPDATE cart SET quantity = ? WHERE user_id = ? AND name = ?"
        );
        $stmt->bind_param("iis", $quantity, $user_id, $name);
        $stmt->execute();
        echo json_encode(["success" => true, "message" => "Cart updated."]);
        break;

    // ── REMOVE one item ───────────────────────────────────────
    case 'remove':
        $name = $_POST['name'] ?? '';

        $stmt = $conn->prepare(
            "DELETE FROM cart WHERE user_id = ? AND name = ?"
        );
        $stmt->bind_param("is", $user_id, $name);
        $stmt->execute();
        echo json_encode(["success" => true, "message" => "Item removed."]);
        break;

    // ── CLEAR entire cart ─────────────────────────────────────
    case 'clear':
        $stmt = $conn->prepare("DELETE FROM cart WHERE user_id = ?");
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        echo json_encode(["success" => true, "message" => "Cart cleared."]);
        break;

    default:
        echo json_encode(["success" => false, "message" => "Invalid action."]);
}

$conn->close();
?>
