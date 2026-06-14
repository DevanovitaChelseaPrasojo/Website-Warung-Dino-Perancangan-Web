<?php
// api/update_payment.php
require_once "koneksi.php";

$data           = json_decode(file_get_contents("php://input"), true);
$order_id       = intval($data["order_id"]       ?? 0);
$payment_method = trim($data["payment_method"]   ?? "");
$payment_proof  = trim($data["payment_proof"]    ?? "");  // base64

if (!$order_id || !$payment_method || !$payment_proof) {
    echo json_encode(["success" => false, "message" => "Data pembayaran tidak lengkap."]);
    exit();
}

$status         = "Menunggu konfirmasi";
$payment_status = "Menunggu konfirmasi";

$stmt = $conn->prepare(
    "UPDATE orders SET payment_method = ?, payment_proof = ?, payment_status = ?, status = ? WHERE id = ?"
);
$stmt->bind_param("ssssi", $payment_method, $payment_proof, $payment_status, $status, $order_id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Bukti pembayaran berhasil dikirim."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal menyimpan bukti pembayaran."]);
}

$stmt->close();
$conn->close();
