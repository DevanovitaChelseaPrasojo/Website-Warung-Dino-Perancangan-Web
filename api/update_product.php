<?php
// api/update_product.php
require_once "koneksi.php";

$data        = json_decode(file_get_contents("php://input"), true);
$id          = intval($data["id"]          ?? 0);
$name        = trim($data["name"]          ?? "");
$price       = intval($data["price"]       ?? 0);
$category    = trim($data["category"]      ?? "");
$image       = trim($data["image"]         ?? "");
$description = trim($data["description"]   ?? "");

if (!$id || !$name || !$price) {
    echo json_encode(["success" => false, "message" => "ID, nama, dan harga wajib diisi."]);
    exit();
}

$stmt = $conn->prepare("UPDATE products SET name = ?, price = ?, category = ?, image = ?, description = ? WHERE id = ?");
$stmt->bind_param("sisssi", $name, $price, $category, $image, $description, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Produk berhasil diperbarui."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal memperbarui produk: " . $stmt->error]);
}

$stmt->close();
$conn->close();
