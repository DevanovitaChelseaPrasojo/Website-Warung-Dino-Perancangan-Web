<?php
// api/get_reviews.php
require_once "koneksi.php";

$result = $conn->query("SELECT * FROM reviews ORDER BY created_at DESC");

$reviews = [];
while ($row = $result->fetch_assoc()) {
    $row["rating"] = (int)$row["rating"];
    $reviews[]     = $row;
}

echo json_encode(["success" => true, "data" => $reviews]);
$conn->close();
