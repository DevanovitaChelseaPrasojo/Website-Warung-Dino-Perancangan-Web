<?php
// api/confirm_payment.php
require_once "koneksi.php";

$data     = json_decode(file_get_contents("php://input"), true);
$order_id = intval($data["order_id"] ?? 0);
$valid    = (bool)($data["valid"]    ?? false);

if (!$order_id) {
    echo json_encode(["success" => false, "message" => "ID pesanan tidak valid."]);
    exit();
}

if ($valid) {
    $status         = "Pembayaran dikonfirmasi";
    $payment_status = "Pembayaran dikonfirmasi";
} else {
    $status         = "Pembayaran ditolak";
    $payment_status = "Pembayaran ditolak";
}

$stmt = $conn->prepare("UPDATE orders SET status = ?, payment_status = ? WHERE id = ?");
$stmt->bind_param("ssi", $status, $payment_status, $order_id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Konfirmasi pembayaran berhasil."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal mengkonfirmasi pembayaran."]);
}

$stmt->close();
$conn->close();
