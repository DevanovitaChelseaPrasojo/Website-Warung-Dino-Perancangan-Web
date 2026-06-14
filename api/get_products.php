<?php
// api/get_products.php
require_once "koneksi.php";

$result = $conn->query("SELECT * FROM products ORDER BY id ASC");

$products = [];
while ($row = $result->fetch_assoc()) {
    $row["price"] = (int)$row["price"];
    $products[]   = $row;
}

echo json_encode(["success" => true, "data" => $products]);
$conn->close();
