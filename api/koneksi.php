<?php
// api/koneksi.php
// Sesuaikan dengan konfigurasi XAMPP kamu

$host     = "localhost";
$dbname   = "warung_puding_dino";
$username = "root";
$password = "";          // Default XAMPP: kosong

$conn = new mysqli($host, $username, $password, $dbname);
$conn->set_charset("utf8mb4");

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Koneksi database gagal: " . $conn->connect_error
    ]);
    exit();
}

// Izinkan CORS agar fetch() dari browser bisa masuk
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}
