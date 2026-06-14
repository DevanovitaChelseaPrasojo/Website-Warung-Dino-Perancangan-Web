<?php
// api/delete_product.php
require_once "koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);
$id   = intval($data["id"] ?? 0);

if (!$id) {
    echo json_encode(["success" => false, "message" => "ID produk tidak valid."]);
    exit();
}

$stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Produk berhasil dihapus."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal menghapus produk."]);
}

$stmt->close();
$conn->close();
