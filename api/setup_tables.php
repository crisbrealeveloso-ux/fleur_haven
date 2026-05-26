<?php
/**
 * Run this ONCE to create the persistent storage tables.
 * Visit: http://localhost/fleur_haven/api/setup_tables.php
 * Then delete or protect this file.
 */
$conn = mysqli_connect("localhost", "root", "", "fleur_haven");
if (!$conn) { die("DB connection failed: " . mysqli_connect_error()); }

$tables = [
  "fleur_orders" => "CREATE TABLE IF NOT EXISTS `fleur_orders` (
    `id` VARCHAR(20) PRIMARY KEY,
    `user_id` INT DEFAULT NULL,
    `user_email` VARCHAR(255) DEFAULT NULL,
    `order_data` LONGTEXT NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",

  "fleur_addresses" => "CREATE TABLE IF NOT EXISTS `fleur_addresses` (
    `user_email` VARCHAR(255) PRIMARY KEY,
    `address_data` TEXT NOT NULL,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",

  "password_resets" => "CREATE TABLE IF NOT EXISTS `password_resets` (
    `email` VARCHAR(255) PRIMARY KEY,
    `otp` VARCHAR(6) NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
];

foreach ($tables as $name => $sql) {
  if ($conn->query($sql)) {
    echo "✅ Table `$name` is ready.<br>";
  } else {
    echo "❌ Failed to create `$name`: " . $conn->error . "<br>";
  }
}
$conn->close();
echo "<br><strong>Done! You can now delete this file or restrict access to it.</strong>";
?>