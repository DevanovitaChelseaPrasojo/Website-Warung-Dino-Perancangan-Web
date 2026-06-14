<?php
// api/add_review.php
// Versi sederhana dan aman untuk XAMPP

ob_start();
error_reporting(0);
ini_set('display_errors', 0);

header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    echo json_encode(["success" => true, "message" => "OK"]);
    exit;
}

try {
    require_once "koneksi.php";

    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        ob_clean();
        echo json_encode([
            "success" => false,
            "message" => "File add_review.php sudah terbaca. Kirim review harus melalui form."
        ]);
        exit;
    }

    $raw = file_get_contents("php://input");
    $data = json_decode($raw, true);

    if (!is_array($data)) {
        ob_clean();
        echo json_encode([
            "success" => false,
            "message" => "Data JSON kosong atau tidak valid."
        ]);
        exit;
    }

    $user_id = isset($data["user_id"]) ? (int)$data["user_id"] : 0;
    $name    = isset($data["name"]) ? trim($data["name"]) : "";
    $rating  = isset($data["rating"]) ? (int)$data["rating"] : 5;
    $text    = isset($data["text"]) ? trim($data["text"]) : "";
    $photo   = isset($data["photo"]) ? $data["photo"] : "";

    if ($rating < 1 || $rating > 5) {
        $rating = 5;
    }

    if ($user_id <= 0 || $name === "" || $text === "") {
        ob_clean();
        echo json_encode([
            "success" => false,
            "message" => "Data review tidak lengkap. Pastikan sudah login sebagai pembeli dan isi review tidak kosong."
        ]);
        exit;
    }

    $sql = "INSERT INTO reviews (user_id, name, rating, text, photo) VALUES (?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        ob_clean();
        echo json_encode([
            "success" => false,
            "message" => "Query gagal disiapkan: " . $conn->error
        ]);
        exit;
    }

    $stmt->bind_param("isiss", $user_id, $name, $rating, $text, $photo);

    if ($stmt->execute()) {
        ob_clean();
        echo json_encode([
            "success" => true,
            "message" => "Review berhasil ditambahkan."
        ]);
    } else {
        ob_clean();
        echo json_encode([
            "success" => false,
            "message" => "Gagal menambahkan review: " . $stmt->error
        ]);
    }

    $stmt->close();
    $conn->close();

} catch (Throwable $e) {
    ob_clean();
    http_response_code(200);
    echo json_encode([
        "success" => false,
        "message" => "Error PHP: " . $e->getMessage()
    ]);
}
?>
