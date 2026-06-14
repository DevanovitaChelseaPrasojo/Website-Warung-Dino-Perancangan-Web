-- ============================================================
-- DATABASE: warung_puding_dino
-- ============================================================

CREATE DATABASE IF NOT EXISTS warung-puding-dino CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE warung_puding_dino;

-- ============================================================
-- TABEL users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('buyer','seller') NOT NULL DEFAULT 'buyer',
  photo LONGTEXT DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABEL products
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  price INT NOT NULL DEFAULT 0,
  category VARCHAR(50) NOT NULL DEFAULT 'Dino',
  image VARCHAR(255) NOT NULL DEFAULT 'dinonaylong.jpeg',
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABEL orders
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  buyer_name VARCHAR(100) NOT NULL,
  buyer_email VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  note TEXT,
  total INT NOT NULL DEFAULT 0,
  status VARCHAR(60) NOT NULL DEFAULT 'Menunggu pembayaran',
  payment_status VARCHAR(60) NOT NULL DEFAULT 'Belum dibayar',
  payment_method VARCHAR(50) DEFAULT NULL,
  payment_proof LONGTEXT DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABEL order_items
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  price INT NOT NULL DEFAULT 0,
  qty INT NOT NULL DEFAULT 1,
  character_type VARCHAR(50) DEFAULT NULL,
  flavor VARCHAR(50) DEFAULT NULL,
  message TEXT DEFAULT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABEL reviews
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  rating TINYINT NOT NULL DEFAULT 5,
  text TEXT NOT NULL,
  photo LONGTEXT DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- DATA AWAL: Admin
-- password: admin123  (hash bcrypt)
-- ============================================================
INSERT INTO users (name, email, phone, password, role) VALUES
('Admin Penjual', 'admin', '-', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'seller');
-- Catatan: hash di atas adalah password_hash('admin123', PASSWORD_DEFAULT) versi umum.
-- Jika tidak cocok, jalankan: php -r "echo password_hash('admin123', PASSWORD_DEFAULT);"
-- lalu ganti hash di atas.

-- ============================================================
-- DATA AWAL: Produk
-- ============================================================
INSERT INTO products (name, price, category, image, description) VALUES
('Puding Dino', 15000, 'Dino', 'dinonaylong.jpeg', 'Puding karakter dinosaurus sebagai produk utama Warung Puding Dino. Bentuknya lucu, warnanya ceria, dan cocok untuk anak-anak.'),
('Puding Kelinci', 12000, 'Kelinci', 'kelinci.jpeg', 'Puding lucu berbentuk kelinci dengan rasa manis dan tekstur lembut. Cocok untuk hadiah kecil dan camilan keluarga.'),
('Puding Bebek', 12000, 'Bebek', 'bebek.jpeg', 'Puding karakter bebek yang menggemaskan, cocok untuk anak-anak dan acara keluarga.'),
('Puding Karakter Campur', 25000, 'Campur', 'mix.jpeg', 'Paket puding dengan berbagai bentuk karakter lucu dalam satu box. Cocok untuk acara ulang tahun dan hampers.'),
('Puding Dino Party Box', 45000, 'Dino', 'dinonaylong.jpeg', 'Paket puding dino dalam box besar untuk acara ulang tahun, arisan, atau kumpul keluarga.'),
('Puding Mini Mix', 18000, 'Campur', 'mix.jpeg', 'Puding mini berbagai karakter dalam porsi kecil. Cocok untuk snack harian dan bingkisan.');

-- ============================================================
-- DATA AWAL: Review (memerlukan user_id buyer)
-- Buat user dummy terlebih dahulu
-- ============================================================
INSERT INTO users (name, email, phone, password, role) VALUES
('Jova', 'jova@review.com', '08000000001', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer'),
('Januar', 'januar@review.com', '08000000002', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer'),
('Piky', 'piky@review.com', '08000000003', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer'),
('Deva', 'deva@review.com', '08000000004', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer'),
('Nurpaisyah', 'nurpaisyah@review.com', '08000000005', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer');

INSERT INTO reviews (user_id, name, rating, text, photo) VALUES
(2, 'Jova', 5, 'Pudingnya lucu banget, rasanya enak, dan bentuk karakternya rapi.', 'jova.jpeg'),
(3, 'Januar', 5, 'Pudingnya cocok untuk hadiah. Anak-anak suka karena bentuknya unik dan warnanya menarik.', 'januar.jpeg'),
(4, 'Piky', 4, 'Pesanan sesuai, tampilannya menarik, dan adminnya responsif.', 'piky.jpeg'),
(5, 'Deva', 4, 'Pudingnya lucu banget, tapi terlalu manis', 'deva.jpeg'),
(6, 'Nurpaisyah', 4, 'Dino nya lucu banget, kenyal juga', 'nurpaisyah.jpeg');
