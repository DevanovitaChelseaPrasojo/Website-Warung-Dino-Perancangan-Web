<?php
// api/delete_review.php
require_once "koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);
$id   = intval($data["id"] ?? 0);

if (!$id) {
    echo json_encode(["success" => false, "message" => "ID review tidak valid."]);
    exit();
}

$stmt = $conn->prepare("DELETE FROM reviews WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Review berhasil dihapus."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal menghapus review."]);
}

$stmt->close();
$conn->close();
