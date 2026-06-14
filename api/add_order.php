<?php
// api/add_order.php
require_once "koneksi.php";

$data        = json_decode(file_get_contents("php://input"), true);
$user_id     = intval($data["user_id"]     ?? 0);
$buyer_name  = trim($data["buyer_name"]    ?? "");
$buyer_email = trim($data["buyer_email"]   ?? "");
$phone       = trim($data["phone"]         ?? "");
$address     = trim($data["address"]       ?? "");
$note        = trim($data["note"]          ?? "");
$total       = intval($data["total"]       ?? 0);
$items       = $data["items"]              ?? [];

if (!$user_id || !$buyer_name || !$buyer_email || !$phone || !$address || !$total || empty($items)) {
    echo json_encode(["success" => false, "message" => "Data pesanan tidak lengkap."]);
    exit();
}

// Insert ke tabel orders
$stmt = $conn->prepare(
    "INSERT INTO orders (user_id, buyer_name, buyer_email, phone, address, note, total, status, payment_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Menunggu pembayaran', 'Belum dibayar')"
);
$stmt->bind_param("isssssi", $user_id, $buyer_name, $buyer_email, $phone, $address, $note, $total);

if (!$stmt->execute()) {
    echo json_encode(["success" => false, "message" => "Gagal menyimpan pesanan: " . $stmt->error]);
    $stmt->close();
    exit();
}

$order_id = $conn->insert_id;
$stmt->close();

// Insert ke tabel order_items
$stmtItem = $conn->prepare(
    "INSERT INTO order_items (order_id, product_id, product_name, price, qty, character_type, flavor, message)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);

foreach ($items as $item) {
    $product_id     = intval($item["productId"] ?? 0);
    $product_name   = trim($item["name"]        ?? "");
    $price          = intval($item["price"]      ?? 0);
    $qty            = intval($item["qty"]        ?? 1);
    $character_type = trim($item["character"]    ?? "");
    $flavor         = trim($item["flavor"]       ?? "");
    $message        = trim($item["message"]      ?? "");

    $stmtItem->bind_param("iisiisss", $order_id, $product_id, $product_name, $price, $qty, $character_type, $flavor, $message);
    $stmtItem->execute();
}

$stmtItem->close();
$conn->close();

echo json_encode([
    "success" => true,
    "message" => "Pesanan berhasil disimpan.",
    "data"    => ["order_id" => $order_id]
]);
