<?php
// api/login.php
require_once "koneksi.php";

$data     = json_decode(file_get_contents("php://input"), true);
$email    = trim($data["email"]    ?? "");
$password = trim($data["password"] ?? "");

if (!$email || !$password) {
    echo json_encode(["success" => false, "message" => "Email dan password wajib diisi."]);
    exit();
}

$stmt = $conn->prepare("SELECT id, name, email, phone, password, role, photo FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user   = $result->fetch_assoc();
$stmt->close();

if (!$user || !password_verify($password, $user["password"])) {
    echo json_encode(["success" => false, "message" => "Username atau password salah."]);
    exit();
}

unset($user["password"]);

echo json_encode([
    "success" => true,
    "message" => "Login berhasil.",
    "data"    => $user
]);

$conn->close();
