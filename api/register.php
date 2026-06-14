<?php
// api/register.php
require_once "koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);

$name     = trim($data["name"]     ?? "");
$email    = trim($data["email"]    ?? "");
$phone    = trim($data["phone"]    ?? "");
$password = trim($data["password"] ?? "");

if (!$name || !$email || !$phone || !$password) {
    echo json_encode(["success" => false, "message" => "Semua field wajib diisi."]);
    exit();
}

if (strlen($password) < 6) {
    echo json_encode(["success" => false, "message" => "Password minimal 6 karakter."]);
    exit();
}

// Cek apakah email/username sudah dipakai
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Email atau username sudah terdaftar."]);
    $stmt->close();
    exit();
}
$stmt->close();

$hashed = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'buyer')");
$stmt->bind_param("ssss", $name, $email, $phone, $hashed);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Akun berhasil dibuat. Silakan login."]);
} else {
    echo json_encode(["success" => false, "message" => "Gagal mendaftarkan akun: " . $stmt->error]);
}

$stmt->close();
$conn->close();
