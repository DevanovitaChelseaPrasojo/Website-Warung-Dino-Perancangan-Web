<?php
// api/add_product.php
require_once "koneksi.php";

$data        = json_decode(file_get_contents("php://input"), true);
$name        = trim($data["name"]        ?? "");
$price       = intval($data["price"]     ?? 0);
$category    = trim($data["category"]    ?? "Dino");
$image       = trim($data["image"]       ?? "dinonaylong.jpeg");
$description = trim($data["description"] ?? "Produk puding karakter dari Warung Puding Dino.");

if (!$name || !$price) {
    echo json_encode(["success" => false, "message" => "Nama dan harga produk wajib diisi."]);
    exit();
}

$stmt = $conn->prepare("INSERT INTO products (name, price, category, image, description) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sisss", $name, $price, $category, $image, $description);

if ($stmt->execute()) {
    $newId = $conn->insert_id;
    echo json_encode([
        "success" => true,
        "message" => "Produk berhasil ditambahkan.",
        "data"    => ["id" => $newId]
    ]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal menambahkan produk: " . $stmt->error]);
}

$stmt->close();
$conn->close();
