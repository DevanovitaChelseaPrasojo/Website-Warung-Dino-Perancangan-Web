<?php
// api/update_order_status.php
require_once "koneksi.php";

$data   = json_decode(file_get_contents("php://input"), true);
$id     = intval($data["id"]     ?? 0);
$status = trim($data["status"]   ?? "");

$allowed = [
    "Menunggu pembayaran",
    "Menunggu konfirmasi",
    "Pembayaran dikonfirmasi",
    "Pesanan diproses",
    "Pesanan selesai",
    "Pembayaran ditolak"
];

if (!$id || !in_array($status, $allowed)) {
    echo json_encode(["success" => false, "message" => "Data tidak valid."]);
    exit();
}

$stmt = $conn->prepare("UPDATE orders SET status = ? WHERE id = ?");
$stmt->bind_param("si", $status, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Status pesanan berhasil diperbarui."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal memperbarui status."]);
}

$stmt->close();
$conn->close();
