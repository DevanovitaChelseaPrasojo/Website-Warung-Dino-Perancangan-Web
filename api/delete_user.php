<?php
// api/delete_user.php
require_once "koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);
$id   = intval($data["id"] ?? 0);

if (!$id) {
    echo json_encode(["success" => false, "message" => "ID user tidak valid."]);
    exit();
}

// Tidak boleh hapus seller/admin
$stmt = $conn->prepare("SELECT role FROM users WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();
$user   = $result->fetch_assoc();
$stmt->close();

if (!$user) {
    echo json_encode(["success" => false, "message" => "User tidak ditemukan."]);
    exit();
}

if ($user["role"] === "seller") {
    echo json_encode(["success" => false, "message" => "Akun admin tidak dapat dihapus."]);
    exit();
}

$stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Akun berhasil dihapus."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal menghapus akun."]);
}

$stmt->close();
$conn->close();
