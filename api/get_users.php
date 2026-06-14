<?php
// api/get_users.php
require_once "koneksi.php";

$result = $conn->query("SELECT id, name, email, phone, role, created_at FROM users WHERE role = 'buyer' ORDER BY created_at DESC");

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode(["success" => true, "data" => $users]);
$conn->close();
