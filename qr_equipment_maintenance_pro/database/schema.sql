-- ============================================================
-- HỆ THỐNG QUẢN LÝ HỒ SƠ VÀ BẢO TRÌ THIẾT BỊ BẰNG MÃ QR (PRO v2)
-- DBMS: MySQL 8.0+ / MariaDB 10.4+ (utf8mb4)
-- ============================================================

CREATE DATABASE IF NOT EXISTS qr_cmms_pro
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE qr_cmms_pro;

-- 1. Người dùng & Phân quyền
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role ENUM('admin', 'technician', 'viewer') NOT NULL DEFAULT 'viewer',
  specialty VARCHAR(150) NULL,
  phone VARCHAR(30) NULL,
  email VARCHAR(150) NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Phòng ban / Vị trí
CREATE TABLE IF NOT EXISTS locations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  building VARCHAR(100) NULL,
  floor VARCHAR(30) NULL,
  manager_name VARCHAR(120) NULL,
  phone VARCHAR(30) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Nhà cung cấp / Đơn vị bảo hành
CREATE TABLE IF NOT EXISTS vendors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  specialty VARCHAR(150) NULL,
  contact_person VARCHAR(120) NULL,
  phone VARCHAR(30) NULL,
  email VARCHAR(150) NULL,
  address VARCHAR(255) NULL,
  sla_hours INT DEFAULT 24,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Hồ sơ thiết bị (Assets)
CREATE TABLE IF NOT EXISTS devices (
  code VARCHAR(30) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'Khác',
  brand VARCHAR(100) NULL,
  model VARCHAR(120) NULL,
  serial_number VARCHAR(120) NULL,
  location_id INT NULL,
  vendor_id INT NULL,
  custodian VARCHAR(120) NULL,
  purchase_date DATE NULL,
  warranty_end DATE NULL,
  purchase_price DECIMAL(14, 2) DEFAULT 0,
  maintenance_cycle_days INT DEFAULT 90,
  last_maintenance DATE NULL,
  next_maintenance DATE NULL,
  criticality ENUM('Cao', 'Trung bình', 'Thấp') DEFAULT 'Trung bình',
  status ENUM('Hoạt động tốt', 'Đang bảo trì', 'Chờ linh kiện', 'Hư hỏng', 'Thanh lý') DEFAULT 'Hoạt động tốt',
  specs TEXT NULL,
  checklist_json JSON NULL,
  image_url VARCHAR(255) NULL,
  qr_token VARCHAR(64) UNIQUE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_devices_status (status),
  INDEX idx_devices_next_mnt (next_maintenance),
  FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE SET NULL
);

-- 5. Kho linh kiện / Vật tư (Spare Parts)
CREATE TABLE IF NOT EXISTS spare_parts (
  code VARCHAR(30) PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100) DEFAULT 'Linh kiện',
  unit VARCHAR(30) DEFAULT 'Cái',
  stock_qty INT NOT NULL DEFAULT 0,
  min_qty INT NOT NULL DEFAULT 2,
  unit_price DECIMAL(14, 2) DEFAULT 0,
  shelf_location VARCHAR(80) NULL,
  vendor_id INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE SET NULL
);

-- 6. Phiếu công việc / Báo hỏng (Work Orders - Kanban)
CREATE TABLE IF NOT EXISTS work_orders (
  id VARCHAR(30) PRIMARY KEY,
  device_code VARCHAR(30) NOT NULL,
  title VARCHAR(255) NOT NULL,
  type ENUM('Bảo trì định kỳ', 'Sửa chữa sự cố', 'Hiệu chuẩn', 'Nâng cấp') DEFAULT 'Sửa chữa sự cố',
  priority ENUM('Khẩn cấp', 'Cao', 'Trung bình', 'Thấp') DEFAULT 'Trung bình',
  kanban_status ENUM('pending', 'in_progress', 'waiting_parts', 'completed') DEFAULT 'pending',
  reported_by VARCHAR(120) NULL,
  assigned_to INT NULL,
  due_date DATE NULL,
  completed_date DATE NULL,
  description TEXT NULL,
  resolution TEXT NULL,
  labor_cost DECIMAL(14, 2) DEFAULT 0,
  parts_cost DECIMAL(14, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_wo_status (kanban_status),
  INDEX idx_wo_due (due_date),
  FOREIGN KEY (device_code) REFERENCES devices(code) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- 7. Chi tiết linh kiện sử dụng trong phiếu bảo trì
CREATE TABLE IF NOT EXISTS work_order_parts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  work_order_id VARCHAR(30) NOT NULL,
  part_code VARCHAR(30) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(14, 2) DEFAULT 0,
  FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (part_code) REFERENCES spare_parts(code) ON DELETE RESTRICT
);

-- 8. Lịch sử bảo trì / Kiểm tra (Maintenance Logs)
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_code VARCHAR(30) NOT NULL,
  work_order_id VARCHAR(30) NULL,
  maintenance_date DATE NOT NULL,
  type VARCHAR(60) DEFAULT 'Bảo trì định kỳ',
  content TEXT NOT NULL,
  replaced_parts VARCHAR(255) NULL,
  technician_name VARCHAR(150) NULL,
  downtime_hours DECIMAL(6, 2) DEFAULT 0,
  cost DECIMAL(14, 2) DEFAULT 0,
  status_after ENUM('Hoạt động tốt', 'Đang bảo trì', 'Chờ linh kiện', 'Hư hỏng', 'Thanh lý') DEFAULT 'Hoạt động tốt',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_code) REFERENCES devices(code) ON DELETE CASCADE,
  FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE SET NULL
);

-- 9. Nhật ký hệ thống (Audit Logs)
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_name VARCHAR(120) NOT NULL,
  action_type VARCHAR(60) NOT NULL,
  target_ref VARCHAR(80) NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. View thống kê tổng quan nhanh
CREATE OR REPLACE VIEW v_dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM devices) AS total_devices,
  (SELECT COUNT(*) FROM devices WHERE status = 'Hoạt động tốt') AS active_devices,
  (SELECT COUNT(*) FROM devices WHERE status = 'Đang bảo trì') AS maintenance_devices,
  (SELECT COUNT(*) FROM devices WHERE status IN ('Hư hỏng', 'Chờ linh kiện')) AS issue_devices,
  (SELECT COUNT(*) FROM work_orders WHERE kanban_status <> 'completed') AS open_work_orders,
  (SELECT COUNT(*) FROM spare_parts WHERE stock_qty <= min_qty) AS low_stock_parts;

-- ============================================================
-- DỮ LIỆU MẪU (SEED DATA)
-- Mật khẩu mặc định demo (bcrypt cần tạo lại bằng password_hash() khi triển khai thật)
-- ============================================================
INSERT IGNORE INTO locations (id, code, name, building, floor, manager_name, phone) VALUES
(1, 'LAB-IT01', 'Phòng TH Tin học 01', 'Tòa A', 'Tầng 2', 'TS. Nguyễn Minh Đức', '0901234001'),
(2, 'LAB-ELEC', 'Phòng thí nghiệm Điện tử', 'Tòa B', 'Tầng 1', 'ThS. Lê Thị Hồng', '0901234002'),
(3, 'SRV-02', 'Phòng Server Trung tâm', 'Tòa A', 'Tầng 3', 'KS. Trần Quang Huy', '0901234003'),
(4, 'CLS-B202', 'Giảng đường B202', 'Tòa B', 'Tầng 2', 'Đặng Văn Tùng', '0901234004'),
(5, 'WS-NET', 'Xưởng thực hành Mạng', 'Tòa C', 'Tầng 1', 'KS. Phạm Quốc Bảo', '0901234005'),
(6, 'OFF-IT', 'Văn phòng Khoa CNTT', 'Tòa A', 'Tầng 2', 'Nguyễn Thu Trang', '0901234006');

INSERT IGNORE INTO vendors (id, code, name, specialty, contact_person, phone, email, sla_hours) VALUES
(1, 'NCC-01', 'Công ty TNHH Máy tính Phong Vũ Pro', 'PC / Laptop / Màn hình', 'Hoàng Anh Tuấn', '18006867', 'enterprise@phongvu.vn', 24),
(2, 'NCC-02', 'Epson Service Center Việt Nam', 'Máy chiếu & Máy in', 'Trần Ngọc Mai', '02838221122', 'support@epson-vn.example', 48),
(3, 'NCC-03', 'NetCore Solutions JSC', 'Thiết bị mạng Cisco/MikroTik', 'Lê Đình Trọng', '0909888777', 'noc@netcore.example', 12),
(4, 'NCC-04', 'TekLab Instruments', 'Thiết bị đo kiểm phòng lab', 'Vũ Hoàng Long', '02437775566', 'calib@teklab.example', 72);

INSERT IGNORE INTO users (id, username, password_hash, full_name, role, specialty, phone, email) VALUES
(1, 'admin', '$2y$10$REPLACE_WITH_PASSWORD_HASH_ADMIN', 'Nguyễn Minh Khôi', 'admin', 'Quản lý tài sản & CMMS', '0912000111', 'admin@qrcmms.local'),
(2, 'ktv_an', '$2y$10$REPLACE_WITH_PASSWORD_HASH_TECH', 'Nguyễn Văn An', 'technician', 'Phần cứng PC & Máy chủ', '0912000222', 'an.nv@qrcmms.local'),
(3, 'ktv_quan', '$2y$10$REPLACE_WITH_PASSWORD_HASH_TECH', 'Trần Minh Quân', 'technician', 'Thiết bị mạng & Trình chiếu', '0912000333', 'quan.tm@qrcmms.local'),
(4, 'ktv_nam', '$2y$10$REPLACE_WITH_PASSWORD_HASH_TECH', 'Lê Hoàng Nam', 'technician', 'Điện - Điện tử & Thiết bị đo', '0912000444', 'nam.lh@qrcmms.local'),
(5, 'viewer', '$2y$10$REPLACE_WITH_PASSWORD_HASH_VIEW', 'Phạm Thu Hà', 'viewer', 'Giáo vụ phòng thực hành', '0912000555', 'ha.pt@qrcmms.local');

INSERT IGNORE INTO devices (code, name, category, brand, model, serial_number, location_id, vendor_id, custodian, purchase_date, warranty_end, purchase_price, maintenance_cycle_days, last_maintenance, next_maintenance, criticality, status, specs) VALUES
('TB-001', 'Máy tính để bàn Dell OptiPlex 7090', 'Máy tính', 'Dell', 'OptiPlex 7090 MT', 'SN-DL-7090-001', 1, 1, 'Nguyễn Minh Đức', '2024-03-15', '2027-03-15', 21500000, 90, '2026-10-05', '2027-01-03', 'Trung bình', 'Hoạt động tốt', 'Core i7-11700, RAM 16GB, SSD 512GB NVMe'),
('TB-002', 'Máy chiếu Epson EB-X51', 'Máy chiếu', 'Epson', 'EB-X51', 'SN-EP-X51-012', 4, 2, 'Đặng Văn Tùng', '2023-08-10', '2025-08-10', 11900000, 60, '2026-10-10', '2026-12-09', 'Cao', 'Đang bảo trì', '3800 ANSI Lumens, XGA, HDMI/VGA'),
('TB-003', 'Switch Cisco Catalyst 2960-X', 'Thiết bị mạng', 'Cisco', 'WS-C2960X-24TS-L', 'SN-CS-2960-883', 3, 3, 'Trần Quang Huy', '2023-01-20', '2028-01-20', 34500000, 120, '2026-09-20', '2027-01-18', 'Cao', 'Hoạt động tốt', '24 cổng Gigabit, 4 cổng SFP'),
('TB-004', 'Máy hiện sóng Tektronix TBS1052C', 'Thiết bị đo', 'Tektronix', 'TBS1052C', 'SN-TK-1052-405', 2, 4, 'Lê Thị Hồng', '2022-11-05', '2025-11-05', 18200000, 180, '2026-06-15', '2026-12-12', 'Cao', 'Hư hỏng', '50MHz, 2 kênh, 1GS/s'),
('TB-005', 'Laptop HP ProBook 450 G9', 'Máy tính', 'HP', 'ProBook 450 G9', 'SN-HP-450-221', 6, 1, 'Nguyễn Thu Trang', '2025-02-12', '2027-02-12', 19800000, 90, '2026-10-18', '2027-01-16', 'Trung bình', 'Hoạt động tốt', 'Core i5-1235U, RAM 16GB, SSD 512GB'),
('TB-006', 'Bộ định tuyến MikroTik RB4011', 'Thiết bị mạng', 'MikroTik', 'RB4011iGS+RM', 'SN-MK-4011-774', 5, 3, 'Phạm Quốc Bảo', '2024-06-01', '2026-06-01', 6800000, 90, '2026-10-12', '2027-01-10', 'Cao', 'Hoạt động tốt', '10 cổng Gigabit, 1 cổng SFP+');
