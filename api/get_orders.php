<?php
// api/get_orders.php
require_once "koneksi.php";

// Opsional filter per user (untuk pembeli)
$user_id = intval($_GET["user_id"] ?? 0);

if ($user_id) {
    $stmt = $conn->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();
} else {
    $result = $conn->query("SELECT * FROM orders ORDER BY created_at DESC");
}

$orders = [];
while ($order = $result->fetch_assoc()) {
    $order["total"] = (int)$order["total"];

    // Ambil order_items
    $stmtItem = $conn->prepare("SELECT * FROM order_items WHERE order_id = ?");
    $stmtItem->bind_param("i", $order["id"]);
    $stmtItem->execute();
    $itemResult = $stmtItem->get_result();
    $items = [];
    while ($item = $itemResult->fetch_assoc()) {
        $item["price"] = (int)$item["price"];
        $item["qty"]   = (int)$item["qty"];
        $items[] = $item;
    }
    $stmtItem->close();
    $order["items"] = $items;
    $orders[] = $order;
}

echo json_encode(["success" => true, "data" => $orders]);
$conn->close();
