<?php
// api/update_profile.php
require_once "koneksi.php";

$data  = json_decode(file_get_contents("php://input"), true);
$id    = intval($data["id"]    ?? 0);
$photo = trim($data["photo"]   ?? "");   // base64 string

if (!$id || !$photo) {
    echo json_encode(["success" => false, "message" => "Data tidak lengkap."]);
    exit();
}

$stmt = $conn->prepare("UPDATE users SET photo = ? WHERE id = ?");
$stmt->bind_param("si", $photo, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Foto profil berhasil diperbarui."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal memperbarui foto profil."]);
}

$stmt->close();
$conn->close();
