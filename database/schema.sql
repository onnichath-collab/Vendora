-- ===================================================
-- Vendora - ระบบร้านค้าออนไลน์ขนาดเล็ก
-- ===================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";
SET NAMES utf8mb4;

-- ===================================================
-- ตาราง users
-- เก็บข้อมูลทั้ง customer และ admin ในตารางเดียว
-- แยกด้วย role ENUM
-- ===================================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `firstname` varchar(255) CHARACTER SET utf8 NOT NULL,
  `lastname` varchar(255) CHARACTER SET utf8 NOT NULL,
  `email` varchar(255) NOT NULL UNIQUE,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('customer','admin') CHARACTER SET utf8 NOT NULL DEFAULT 'customer',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- ตาราง categories
-- หมวดหมู่สินค้า เช่น เสื้อผ้า, อิเล็กทรอนิกส์
-- ความสัมพันธ์: categories (1) ──< (many) products
-- ===================================================
CREATE TABLE IF NOT EXISTS `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8 NOT NULL UNIQUE,
  `description` text CHARACTER SET utf8,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- ตาราง products
-- สินค้าทั้งหมดในร้าน
-- ความสัมพันธ์: categories (1) ──< (many) products
--              users/admin (1) ──< (many) products
-- ===================================================
CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8 NOT NULL,
  `description` text CHARACTER SET utf8,
  `price` decimal(10,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `image_url` varchar(500) DEFAULT NULL,
  `category_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL COMMENT 'admin ที่เพิ่มสินค้า',
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- ตาราง orders
-- ออเดอร์ที่ customer สั่งซื้อ
-- ความสัมพันธ์: users (1) ──< (many) orders
-- ===================================================
CREATE TABLE IF NOT EXISTS `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `status` enum('pending','paid','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `total_price` decimal(10,2) NOT NULL,
  `shipping_address` text CHARACTER SET utf8 NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- ตาราง order_items (junction table)
-- รายการสินค้าในแต่ละออเดอร์
-- ความสัมพันธ์: orders (many) ──< >── (many) products
-- หมายเหตุ: เก็บ unit_price ณ เวลาสั่ง เผื่อราคาเปลี่ยนทีหลัง
-- ===================================================
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL COMMENT 'ราคา ณ เวลาสั่ง',
  PRIMARY KEY (`id`),
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- ตาราง cart_items
-- ตะกร้าสินค้าชั่วคราว ก่อนกดยืนยันสั่งซื้อ
-- ความสัมพันธ์: users (1) ──< (many) cart_items
--              products (1) ──< (many) cart_items
-- ===================================================
CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  UNIQUE KEY `unique_cart` (`user_id`, `product_id`),
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ===================================================
-- ข้อมูลตัวอย่าง (Seed Data)
-- ===================================================

-- admin 1 คน, customer 2 คน
INSERT INTO `users` (`firstname`, `lastname`, `email`, `password_hash`, `role`) VALUES
('สมชาย', 'แอดมิน', 'admin@vendora.com', 'hashed_password_here', 'admin'),
('สมหญิง', 'ลูกค้า', 'customer1@email.com', 'hashed_password_here', 'customer'),
('วิชัย', 'ซื้อของ', 'customer2@email.com', 'hashed_password_here', 'customer');

-- หมวดหมู่สินค้า
INSERT INTO `categories` (`name`, `description`) VALUES
('เสื้อผ้า', 'เสื้อ กางเกง และเครื่องแต่งกาย'),
('อิเล็กทรอนิกส์', 'โทรศัพท์ แท็บเล็ต และอุปกรณ์เสริม'),
('ของใช้ในบ้าน', 'เฟอร์นิเจอร์และของตกแต่งบ้าน');

-- สินค้าตัวอย่าง (เพิ่มโดย admin user_id=1)
INSERT INTO `products` (`name`, `description`, `price`, `stock`, `category_id`, `user_id`) VALUES
('เสื้อยืดสีขาว', 'เสื้อยืด cotton 100% ไซส์ M-XL', 199.00, 50, 1, 1),
('กางเกงยีนส์', 'กางเกงยีนส์ทรงสลิม', 590.00, 30, 1, 1),
('หูฟังบลูทูธ', 'หูฟัง wireless ตัดเสียงรบกวน', 1290.00, 20, 2, 1),
('แก้วกาแฟเซรามิก', 'แก้วกาแฟขนาด 350ml', 149.00, 100, 3, 1);

-- ออเดอร์ตัวอย่าง (customer user_id=2 สั่งซื้อ)
INSERT INTO `orders` (`user_id`, `status`, `total_price`, `shipping_address`) VALUES
(2, 'delivered', 1489.00, '123 ถนนสุขุมวิท กรุงเทพฯ 10110'),
(3, 'pending', 590.00, '456 ถนนเพชรบุรี กรุงเทพฯ 10400');

-- รายการสินค้าในออเดอร์ที่ 1 (เสื้อยืด + หูฟัง)
INSERT INTO `order_items` (`order_id`, `product_id`, `quantity`, `unit_price`) VALUES
(1, 1, 1, 199.00),
(1, 3, 1, 1290.00),
-- รายการในออเดอร์ที่ 2 (กางเกงยีนส์)
(2, 2, 1, 590.00);

-- ตะกร้าสินค้าของ customer user_id=3
INSERT INTO `cart_items` (`user_id`, `product_id`, `quantity`) VALUES
(3, 1, 2),
(3, 4, 1);

COMMIT;