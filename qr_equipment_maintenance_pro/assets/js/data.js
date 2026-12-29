/* ============================================================
   QR-CMMS Pro v2 — Default Seed Data & Constants
   Dữ liệu mẫu thực tế (mốc thời gian: 12/2026)
   ============================================================ */

const CMMS_STORAGE_KEY = "qr_cmms_pro_state_v2";

const DEFAULT_SETTINGS = {
  orgName: "Trung tâm Quản lý Thiết bị & Thực hành",
  orgSub: "Khoa CNTT — Hệ thống QR-CMMS Pro v2",
  apiMode: "local", // 'local' | 'php'
  apiBaseUrl: "http://localhost/qr_equipment_maintenance_pro/php/api.php",
  theme: "light",
  defaultRole: "admin",
  currencySymbol: "₫",
  labelSize: "md",
  labelShowLocation: true,
  labelShowSerial: true,
  labelShowOrg: true
};

const DEFAULT_LOCATIONS = [
  { code: "LAB-IT01", name: "Phòng TH Tin học 01", building: "Tòa A", floor: "Tầng 2", manager: "TS. Nguyễn Minh Đức", phone: "0901 234 001" },
  { code: "LAB-ELEC", name: "Phòng thí nghiệm Điện tử", building: "Tòa B", floor: "Tầng 1", manager: "ThS. Lê Thị Hồng", phone: "0901 234 002" },
  { code: "SRV-02", name: "Phòng Server Trung tâm", building: "Tòa A", floor: "Tầng 3", manager: "KS. Trần Quang Huy", phone: "0901 234 003" },
  { code: "CLS-B202", name: "Giảng đường B202", building: "Tòa B", floor: "Tầng 2", manager: "Đặng Văn Tùng", phone: "0901 234 004" },
  { code: "WS-NET", name: "Xưởng thực hành Mạng & IoT", building: "Tòa C", floor: "Tầng 1", manager: "KS. Phạm Quốc Bảo", phone: "0901 234 005" },
  { code: "OFF-IT", name: "Văn phòng Khoa CNTT", building: "Tòa A", floor: "Tầng 2", manager: "Nguyễn Thu Trang", phone: "0901 234 006" }
];

const DEFAULT_VENDORS = [
  { code: "NCC-01", name: "Công ty TNHH Máy tính Phong Vũ Pro", specialty: "PC / Laptop / Màn hình", contact: "Hoàng Anh Tuấn", phone: "1800 6867", email: "b2b@phongvu.example", slaHours: 24 },
  { code: "NCC-02", name: "Epson Service Center Việt Nam", specialty: "Máy chiếu & Máy in", contact: "Trần Ngọc Mai", phone: "028 3822 1122", email: "support@epson-vn.example", slaHours: 48 },
  { code: "NCC-03", name: "NetCore Solutions JSC", specialty: "Thiết bị mạng Cisco / MikroTik / UPS", contact: "Lê Đình Trọng", phone: "0909 888 777", email: "noc@netcore.example", slaHours: 12 },
  { code: "NCC-04", name: "TekLab Instruments", specialty: "Thiết bị đo kiểm & Máy CNC/3D", contact: "Vũ Hoàng Long", phone: "024 3777 5566", email: "calib@teklab.example", slaHours: 72 }
];

const DEFAULT_TECHNICIANS = [
  { id: "KTV-01", name: "Nguyễn Minh Khôi", role: "Quản trị hệ thống", specialty: "Quản lý tài sản & CMMS", phone: "0912 000 111", email: "khoi.nm@qrcmms.local" },
  { id: "KTV-02", name: "Nguyễn Văn An", role: "Kỹ thuật viên chính", specialty: "Phần cứng PC, Laptop & Server", phone: "0912 000 222", email: "an.nv@qrcmms.local" },
  { id: "KTV-03", name: "Trần Minh Quân", role: "Kỹ thuật viên", specialty: "Thiết bị mạng & Trình chiếu", phone: "0912 000 333", email: "quan.tm@qrcmms.local" },
  { id: "KTV-04", name: "Lê Hoàng Nam", role: "Kỹ thuật viên", specialty: "Điện - Điện tử & Thiết bị đo", phone: "0912 000 444", email: "nam.lh@qrcmms.local" },
  { id: "KTV-05", name: "Phạm Thị Lan", role: "Kỹ thuật viên", specialty: "Cơ điện, Máy in & Điều hòa", phone: "0912 000 555", email: "lan.pt@qrcmms.local" }
];

const DEFAULT_SPARE_PARTS = [
  { code: "LK-RAM8", name: "RAM DDR4 8GB 3200MHz Crucial", category: "Bộ nhớ", unit: "Thanh", stockQty: 9, minQty: 3, unitPrice: 520000, shelf: "Kệ A1-02", vendorCode: "NCC-01" },
  { code: "LK-SSD512", name: "Ổ cứng SSD NVMe M.2 512GB WD Blue", category: "Lưu trữ", unit: "Cái", stockQty: 4, minQty: 3, unitPrice: 980000, shelf: "Kệ A1-04", vendorCode: "NCC-01" },
  { code: "LK-PASTE", name: "Keo tản nhiệt Arctic MX-4 (4g)", category: "Vật tư tiêu hao", unit: "Tuýp", stockQty: 2, minQty: 4, unitPrice: 145000, shelf: "Kệ A2-01", vendorCode: "NCC-01" },
  { code: "LK-LAMP-EP", name: "Bóng đèn máy chiếu Epson ELPLP97", category: "Trình chiếu", unit: "Bóng", stockQty: 1, minQty: 2, unitPrice: 1850000, shelf: "Kệ B1-03", vendorCode: "NCC-02" },
  { code: "LK-TONER-HP", name: "Hộp mực máy in HP 76A (CF276A)", category: "Vật tư in ấn", unit: "Hộp", stockQty: 0, minQty: 2, unitPrice: 790000, shelf: "Kệ B2-01", vendorCode: "NCC-02" },
  { code: "LK-SFP-1G", name: "Module quang SFP 1.25G Singlemode", category: "Mạng", unit: "Cái", stockQty: 6, minQty: 2, unitPrice: 380000, shelf: "Kệ C1-01", vendorCode: "NCC-03" },
  { code: "LK-RJ45", name: "Đầu bấm mạng Cat6 bọc kim loại", category: "Mạng", unit: "Hộp (100c)", stockQty: 5, minQty: 2, unitPrice: 240000, shelf: "Kệ C1-03", vendorCode: "NCC-03" },
  { code: "LK-UPS-BAT", name: "Ắc quy UPS 12V 9Ah Vision", category: "Nguồn điện", unit: "Bình", stockQty: 2, minQty: 4, unitPrice: 460000, shelf: "Kệ D1-01", vendorCode: "NCC-03" },
  { code: "LK-PSU-TK", name: "Bo nguồn phụ Tektronix TBS1000", category: "Điện tử", unit: "Bộ", stockQty: 1, minQty: 1, unitPrice: 2100000, shelf: "Kệ D2-02", vendorCode: "NCC-04" },
  { code: "LK-NOZZLE", name: "Đầu phun máy in 3D Brass 0.4mm", category: "Cơ khí / 3D", unit: "Cái", stockQty: 12, minQty: 4, unitPrice: 65000, shelf: "Kệ D3-01", vendorCode: "NCC-04" }
];

const DEFAULT_DEVICES = [
  {
    code: "TB-001", name: "Máy tính Dell OptiPlex 7090 MT", category: "Máy tính",
    brand: "Dell", model: "OptiPlex 7090", serial: "SN-DL-7090-001",
    locationCode: "LAB-IT01", vendorCode: "NCC-01", custodian: "TS. Nguyễn Minh Đức",
    purchaseDate: "2024-03-15", warrantyEnd: "2027-03-15", purchasePrice: 21500000,
    cycleDays: 90, lastMaintenance: "2026-10-05", nextMaintenance: "2027-01-03",
    criticality: "Trung bình", status: "Hoạt động tốt",
    specs: "Intel Core i7-11700, RAM 16GB DDR4, SSD NVMe 512GB, Màn hình Dell 24 inch IPS",
    imageData: "",
    checklist: [
      { task: "Vệ sinh bụi quạt CPU & nguồn", done: true },
      { task: "Kiểm tra nhiệt độ & keo tản nhiệt", done: true },
      { task: "Cập nhật Windows & driver", done: true },
      { task: "Kiểm tra sức khỏe SSD (SMART)", done: false }
    ],
    notes: "Máy chủ giảng viên số 01, cài sẵn bộ IDE và Docker Desktop."
  },
  {
    code: "TB-002", name: "Máy chiếu Epson EB-X51", category: "Máy chiếu",
    brand: "Epson", model: "EB-X51", serial: "SN-EP-X51-012",
    locationCode: "CLS-B202", vendorCode: "NCC-02", custodian: "Đặng Văn Tùng",
    purchaseDate: "2023-08-10", warrantyEnd: "2025-08-10", purchasePrice: 11900000,
    cycleDays: 60, lastMaintenance: "2026-10-10", nextMaintenance: "2026-12-09",
    criticality: "Cao", status: "Đang bảo trì",
    specs: "3800 ANSI Lumens, XGA (1024x768), Tương phản 16.000:1, HDMI/VGA",
    imageData: "",
    checklist: [
      { task: "Làm sạch tấm lọc bụi bên hông", done: true },
      { task: "Đo giờ sáng bóng đèn", done: true },
      { task: "Thay bóng đèn mới & cân chỉnh màu", done: false }
    ],
    notes: "Phát hiện mờ nhẹ ở góc phải sau hơn 3.800 giờ chiếu."
  },
  {
    code: "TB-003", name: "Switch Cisco Catalyst 2960-X", category: "Thiết bị mạng",
    brand: "Cisco", model: "WS-C2960X-24TS-L", serial: "SN-CS-2960-883",
    locationCode: "SRV-02", vendorCode: "NCC-03", custodian: "KS. Trần Quang Huy",
    purchaseDate: "2023-01-20", warrantyEnd: "2028-01-20", purchasePrice: 34500000,
    cycleDays: 120, lastMaintenance: "2026-09-20", nextMaintenance: "2027-01-18",
    criticality: "Cao", status: "Hoạt động tốt",
    specs: "24 cổng Gigabit Ethernet, 4 cổng SFP 1G, Layer 2 Managed Switch",
    imageData: "",
    checklist: [
      { task: "Sao lưu cấu hình running-config", done: true },
      { task: "Kiểm tra công suất suy hao cổng SFP", done: true },
      { task: "Kiểm tra log lỗi CRC trên uplink", done: true }
    ],
    notes: "Thiết bị core cho toàn bộ tầng 2 & tầng 3 tòa A."
  },
  {
    code: "TB-004", name: "Máy hiện sóng Tektronix TBS1052C", category: "Thiết bị đo",
    brand: "Tektronix", model: "TBS1052C", serial: "SN-TK-1052-405",
    locationCode: "LAB-ELEC", vendorCode: "NCC-04", custodian: "ThS. Lê Thị Hồng",
    purchaseDate: "2022-11-05", warrantyEnd: "2025-11-05", purchasePrice: 18200000,
    cycleDays: 180, lastMaintenance: "2026-06-15", nextMaintenance: "2026-12-12",
    criticality: "Cao", status: "Hư hỏng",
    specs: "Băng thông 50MHz, 2 kênh analog, tốc độ lấy mẫu 1GS/s, màn hình 7 inch WVGA",
    imageData: "",
    checklist: [
      { task: "Hiệu chuẩn que đo 10x", done: false },
      { task: "Kiểm tra mạch nguồn phụ DC-DC", done: false }
    ],
    notes: "Không lên nguồn khi bật công tắc, nghi lỗi tụ lọc/bo nguồn phụ."
  },
  {
    code: "TB-005", name: "Laptop HP ProBook 450 G9", category: "Máy tính",
    brand: "HP", model: "ProBook 450 G9", serial: "SN-HP-450-221",
    locationCode: "OFF-IT", vendorCode: "NCC-01", custodian: "Nguyễn Thu Trang",
    purchaseDate: "2025-02-12", warrantyEnd: "2027-02-12", purchasePrice: 19800000,
    cycleDays: 90, lastMaintenance: "2026-10-18", nextMaintenance: "2027-01-16",
    criticality: "Trung bình", status: "Hoạt động tốt",
    specs: "Intel Core i5-1235U, RAM 16GB, SSD 512GB, Windows 11 Pro",
    imageData: "",
    checklist: [
      { task: "Kiểm tra độ chai pin (<15%)", done: true },
      { task: "Cập nhật BIOS & bảo mật", done: true }
    ],
    notes: "Đã nâng cấp thêm 8GB RAM hồi tháng 09/2026."
  },
  {
    code: "TB-006", name: "Bộ định tuyến MikroTik RB4011", category: "Thiết bị mạng",
    brand: "MikroTik", model: "RB4011iGS+RM", serial: "SN-MK-4011-774",
    locationCode: "WS-NET", vendorCode: "NCC-03", custodian: "KS. Phạm Quốc Bảo",
    purchaseDate: "2024-06-01", warrantyEnd: "2027-01-15", purchasePrice: 6800000,
    cycleDays: 90, lastMaintenance: "2026-10-12", nextMaintenance: "2027-01-10",
    criticality: "Cao", status: "Hoạt động tốt",
    specs: "10 cổng Gigabit, 1 cổng SFP+ 10G, CPU ARM 4 nhân 1.4GHz, RouterOS v7",
    imageData: "",
    checklist: [
      { task: "Cập nhật firmware RouterOS", done: true },
      { task: "Kiểm tra quy tắc Firewall NAT", done: true }
    ],
    notes: "Sắp hết hạn bảo hành chính hãng trong tháng 01/2027."
  },
  {
    code: "TB-007", name: "Bộ lưu điện APC Smart-UPS 3000VA", category: "Nguồn điện",
    brand: "APC", model: "SMT3000RMI2U", serial: "SN-APC-3000-119",
    locationCode: "SRV-02", vendorCode: "NCC-03", custodian: "KS. Trần Quang Huy",
    purchaseDate: "2022-05-18", warrantyEnd: "2025-05-18", purchasePrice: 28900000,
    cycleDays: 90, lastMaintenance: "2026-09-25", nextMaintenance: "2026-12-24",
    criticality: "Cao", status: "Chờ linh kiện",
    specs: "3000VA / 2700W, dạng Rackmount 2U, sóng sin chuẩn, card quản lý mạng",
    imageData: "",
    checklist: [
      { task: "Test tải xả pin 15 phút", done: true },
      { task: "Thay bộ ắc quy 12V-9Ah mới", done: false }
    ],
    notes: "Ắc quy đã suy giảm dung lượng, đang chờ nhập thêm bình từ kho."
  },
  {
    code: "TB-008", name: "Máy in Laser HP LaserJet M404dn", category: "Máy in",
    brand: "HP", model: "M404dn", serial: "SN-HP-M404-552",
    locationCode: "OFF-IT", vendorCode: "NCC-02", custodian: "Nguyễn Thu Trang",
    purchaseDate: "2024-01-10", warrantyEnd: "2026-12-30", purchasePrice: 8900000,
    cycleDays: 90, lastMaintenance: "2026-09-28", nextMaintenance: "2026-12-27",
    criticality: "Thấp", status: "Hoạt động tốt",
    specs: "Tốc độ 38 trang/phút, in 2 mặt tự động, kết nối LAN Ethernet",
    imageData: "",
    checklist: [
      { task: "Vệ sinh lô kéo giấy & cảm biến", done: true },
      { task: "Thay hộp mực 76A dự phòng", done: false }
    ],
    notes: "Hộp mực sắp cạn, tồn kho LK-TONER-HP đang bằng 0!"
  },
  {
    code: "TB-009", name: "Máy in 3D Prusa MK4", category: "Thiết bị xưởng",
    brand: "Prusa", model: "MK4 Input Shaper", serial: "SN-PR-MK4-901",
    locationCode: "WS-NET", vendorCode: "NCC-04", custodian: "KS. Phạm Quốc Bảo",
    purchaseDate: "2025-04-20", warrantyEnd: "2027-04-20", purchasePrice: 24500000,
    cycleDays: 45, lastMaintenance: "2026-11-12", nextMaintenance: "2026-12-27",
    criticality: "Trung bình", status: "Hoạt động tốt",
    specs: "Khổ in 250x210x220mm, Nextruder tự động cân bàn, hỗ trợ PLA/PETG/ASA",
    imageData: "",
    checklist: [
      { task: "Bôi mỡ thanh trượt tuyến tính", done: true },
      { task: "Kiểm tra độ căng dây đai X/Y", done: true },
      { task: "Làm sạch đầu phun đồng 0.4mm", done: true }
    ],
    notes: "Dùng in vỏ hộp cảm biến IoT cho đồ án sinh viên."
  },
  {
    code: "TB-010", name: "Máy điều hòa Daikin Inverter 2.0HP", category: "Cơ điện",
    brand: "Daikin", model: "FTKF50XVMV", serial: "SN-DK-20HP-334",
    locationCode: "SRV-02", vendorCode: "NCC-02", custodian: "KS. Trần Quang Huy",
    purchaseDate: "2023-06-15", warrantyEnd: "2028-06-15", purchasePrice: 17400000,
    cycleDays: 90, lastMaintenance: "2026-09-15", nextMaintenance: "2026-12-14",
    criticality: "Cao", status: "Đang bảo trì",
    specs: "Công suất 18.000 BTU, gas R32, chạy luân phiên 24/7 phòng Server",
    imageData: "",
    checklist: [
      { task: "Xịt rửa lưới lọc bụi dàn lạnh", done: true },
      { task: "Kiểm tra đường ống thoát nước ngưng", done: true },
      { task: "Đo áp suất gas R32", done: false }
    ],
    notes: "Quá hạn bảo trì định kỳ 6 ngày, cần hoàn tất kiểm tra áp suất gas."
  },
  {
    code: "TB-011", name: "Bộ nguồn lập trình Keysight E36312A", category: "Thiết bị đo",
    brand: "Keysight", model: "E36312A", serial: "SN-KS-3631-044",
    locationCode: "LAB-ELEC", vendorCode: "NCC-04", custodian: "ThS. Lê Thị Hồng",
    purchaseDate: "2024-09-02", warrantyEnd: "2027-09-02", purchasePrice: 36800000,
    cycleDays: 180, lastMaintenance: "2026-09-02", nextMaintenance: "2027-03-01",
    criticality: "Cao", status: "Hoạt động tốt",
    specs: "3 ngõ ra độc lập 80W (6V/5A, ±25V/1A), giao tiếp LAN/USB SCPI",
    imageData: "",
    checklist: [
      { task: "Kiểm tra sai số điện áp bằng DMM chuẩn", done: true },
      { task: "Vệ sinh khe tản nhiệt sau máy", done: true }
    ],
    notes: "Thiết bị mới, độ ổn định cao."
  },
  {
    code: "TB-012", name: "Máy tính Workstation Lenovo ThinkStation", category: "Máy tính",
    brand: "Lenovo", model: "P360 Tiny", serial: "SN-LN-P360-618",
    locationCode: "LAB-IT01", vendorCode: "NCC-01", custodian: "TS. Nguyễn Minh Đức",
    purchaseDate: "2021-04-08", warrantyEnd: "2024-04-08", purchasePrice: 26500000,
    cycleDays: 120, lastMaintenance: "2026-07-01", nextMaintenance: "2026-12-22",
    criticality: "Thấp", status: "Thanh lý",
    specs: "Core i7-10700, RAM 32GB, Quadro T600 4GB (đã lỗi mainboard cũ)",
    imageData: "",
    checklist: [
      { task: "Sao lưu toàn bộ dữ liệu ổ cứng", done: true },
      { task: "Lập biên bản đề xuất thanh lý", done: true }
    ],
    notes: "Chi phí thay mainboard quá 60% giá trị còn lại, chuyển diện chờ thanh lý."
  }
];

const DEFAULT_WORK_ORDERS = [
  {
    id: "WO-2026-001", deviceCode: "TB-004",
    title: "Kiểm tra & thay bo nguồn máy hiện sóng Tektronix",
    type: "Sửa chữa sự cố", priority: "Khẩn cấp", status: "pending",
    reportedBy: "ThS. Lê Thị Hồng", assignedTo: "Lê Hoàng Nam",
    createdDate: "2026-12-18", dueDate: "2026-12-21", completedDate: "",
    description: "Máy đột ngột tắt nguồn giữa buổi thực hành môn Kỹ thuật xung. Có mùi khét nhẹ ở mặt sau.",
    resolution: "", laborCost: 450000, partCode: "LK-PSU-TK", partQty: 1, partDeducted: false
  },
  {
    id: "WO-2026-002", deviceCode: "TB-002",
    title: "Thay bóng đèn máy chiếu Epson phòng B202",
    type: "Sửa chữa sự cố", priority: "Cao", status: "in_progress",
    reportedBy: "Đặng Văn Tùng", assignedTo: "Trần Minh Quân",
    createdDate: "2026-12-14", dueDate: "2026-12-22", completedDate: "",
    description: "Độ sáng giảm rõ rệt khi giảng dạy ban ngày, bộ đếm đạt 3.840 giờ.",
    resolution: "Đã tháo vệ sinh buồng quang, đang lắp bóng ELPLP97 mới.",
    laborCost: 250000, partCode: "LK-LAMP-EP", partQty: 1, partDeducted: false
  },
  {
    id: "WO-2026-003", deviceCode: "TB-007",
    title: "Thay 04 bình ắc quy cho APC Smart-UPS 3000VA",
    type: "Bảo trì định kỳ", priority: "Cao", status: "waiting_parts",
    reportedBy: "KS. Trần Quang Huy", assignedTo: "Nguyễn Văn An",
    createdDate: "2026-12-12", dueDate: "2026-12-26", completedDate: "",
    description: "UPS báo lỗi Replace Battery, thời gian lưu điện chỉ còn dưới 2 phút.",
    resolution: "Kho hiện chỉ còn 2 bình 12V-9Ah, đang chờ đặt thêm 2 bình.",
    laborCost: 300000, partCode: "LK-UPS-BAT", partQty: 4, partDeducted: false
  },
  {
    id: "WO-2026-004", deviceCode: "TB-010",
    title: "Bảo dưỡng & nạp gas R32 điều hòa phòng Server",
    type: "Bảo trì định kỳ", priority: "Cao", status: "in_progress",
    reportedBy: "Hệ thống tự động", assignedTo: "Phạm Thị Lan",
    createdDate: "2026-12-15", dueDate: "2026-12-20", completedDate: "",
    description: "Quá hạn bảo trì chu kỳ 90 ngày, cần kiểm tra nhiệt độ cửa gió.",
    resolution: "Đang xịt rửa dàn lạnh và đo áp suất đường hút.",
    laborCost: 350000, partCode: "", partQty: 0, partDeducted: false
  },
  {
    id: "WO-2026-005", deviceCode: "TB-008",
    title: "Cấp phát & thay hộp mực máy in HP M404dn",
    type: "Bảo trì định kỳ", priority: "Trung bình", status: "waiting_parts",
    reportedBy: "Nguyễn Thu Trang", assignedTo: "Phạm Thị Lan",
    createdDate: "2026-12-17", dueDate: "2026-12-27", completedDate: "",
    description: "Bản in bị sọc trắng ở giữa, cảnh báo Low Toner.",
    resolution: "Chờ nhập bổ sung hộp mực HP 76A.",
    laborCost: 50000, partCode: "LK-TONER-HP", partQty: 1, partDeducted: false
  },
  {
    id: "WO-2026-006", deviceCode: "TB-001",
    title: "Kiểm tra SMART SSD & tra keo tản nhiệt định kỳ",
    type: "Bảo trì định kỳ", priority: "Thấp", status: "pending",
    reportedBy: "Hệ thống tự động", assignedTo: "Nguyễn Văn An",
    createdDate: "2026-12-19", dueDate: "2027-01-03", completedDate: "",
    description: "Lên lịch bảo trì quý 1/2027 cho máy giảng viên phòng TH Tin học 01.",
    resolution: "", laborCost: 100000, partCode: "LK-PASTE", partQty: 1, partDeducted: false
  },
  {
    id: "WO-2026-007", deviceCode: "TB-009",
    title: "Hiệu chuẩn trục Z và thay đầu phun 0.4mm Prusa MK4",
    type: "Hiệu chuẩn", priority: "Trung bình", status: "completed",
    reportedBy: "KS. Phạm Quốc Bảo", assignedTo: "Lê Hoàng Nam",
    createdDate: "2026-11-10", dueDate: "2026-11-15", completedDate: "2026-11-12",
    description: "Lớp in đầu hơi rỗ, cần thay nozzle đồng và cân lại First Layer.",
    resolution: "Đã thay đầu phun 0.4mm mới, in thử khối cube chuẩn đạt sai số <0.05mm.",
    laborCost: 180000, partCode: "LK-NOZZLE", partQty: 1, partDeducted: true
  },
  {
    id: "WO-2026-008", deviceCode: "TB-005",
    title: "Nâng cấp RAM DDR4 8GB cho Laptop HP ProBook",
    type: "Nâng cấp", priority: "Thấp", status: "completed",
    reportedBy: "Nguyễn Thu Trang", assignedTo: "Nguyễn Văn An",
    createdDate: "2026-09-16", dueDate: "2026-09-20", completedDate: "2026-09-18",
    description: "Máy thường xuyên đầy bộ nhớ khi mở máy ảo.",
    resolution: "Đã lắp bổ sung RAM Crucial 8GB 3200MHz, tổng 16GB dual-channel.",
    laborCost: 100000, partCode: "LK-RAM8", partQty: 1, partDeducted: true
  },
  {
    id: "WO-2026-009", deviceCode: "TB-003",
    title: "Thay thế module quang SFP uplink tầng 3",
    type: "Sửa chữa sự cố", priority: "Cao", status: "completed",
    reportedBy: "KS. Trần Quang Huy", assignedTo: "Trần Minh Quân",
    createdDate: "2026-09-19", dueDate: "2026-09-20", completedDate: "2026-09-20",
    description: "Cổng uplink Gi1/0/25 báo suy hao công suất Rx -23dBm.",
    resolution: "Thay module SFP 1.25G mới, công suất quang về -9.2dBm ổn định.",
    laborCost: 200000, partCode: "LK-SFP-1G", partQty: 1, partDeducted: true
  },
  {
    id: "WO-2026-010", deviceCode: "TB-006",
    title: "Cập nhật RouterOS & siết bảo mật NAT/Firewall",
    type: "Bảo trì định kỳ", priority: "Trung bình", status: "completed",
    reportedBy: "KS. Phạm Quốc Bảo", assignedTo: "Trần Minh Quân",
    createdDate: "2026-10-10", dueDate: "2026-10-14", completedDate: "2026-10-12",
    description: "Bảo trì quý 4 và vá lỗ hổng bảo mật RouterOS.",
    resolution: "Cập nhật bản LTS mới, backup config gửi lưu trữ nội bộ.",
    laborCost: 150000, partCode: "", partQty: 0, partDeducted: true
  }
];

const DEFAULT_LOGS = [
  { id: 101, deviceCode: "TB-001", date: "2026-02-14", type: "Bảo trì định kỳ", content: "Vệ sinh bụi thùng máy & kiểm tra RAM/SSD", parts: "Không", technician: "Nguyễn Văn An", downtimeHours: 1, cost: 120000, statusAfter: "Hoạt động tốt" },
  { id: 102, deviceCode: "TB-002", date: "2026-03-20", type: "Bảo trì định kỳ", content: "Vệ sinh tấm lọc bụi, cân chỉnh khung chiếu", parts: "Không", technician: "Trần Minh Quân", downtimeHours: 1.5, cost: 150000, statusAfter: "Hoạt động tốt" },
  { id: 103, deviceCode: "TB-004", date: "2026-04-11", type: "Sửa chữa sự cố", content: "Thay cầu chì bảo vệ và hiệu chuẩn kênh CH1", parts: "Cầu chì ống 2A", technician: "Lê Hoàng Nam", downtimeHours: 4, cost: 480000, statusAfter: "Hoạt động tốt" },
  { id: 104, deviceCode: "TB-007", date: "2026-05-08", type: "Bảo trì định kỳ", content: "Kiểm tra tải ắc quy & quạt làm mát UPS", parts: "Không", technician: "Nguyễn Văn An", downtimeHours: 2, cost: 250000, statusAfter: "Hoạt động tốt" },
  { id: 105, deviceCode: "TB-010", date: "2026-06-12", type: "Bảo trì định kỳ", content: "Xịt rửa dàn lạnh, bổ sung nhẹ gas R32", parts: "Gas R32 (200g)", technician: "Phạm Thị Lan", downtimeHours: 2.5, cost: 650000, statusAfter: "Hoạt động tốt" },
  { id: 106, deviceCode: "TB-004", date: "2026-06-15", type: "Hiệu chuẩn", content: "Hiệu chuẩn biên độ & tần số định kỳ 6 tháng", parts: "Không", technician: "Lê Hoàng Nam", downtimeHours: 3, cost: 850000, statusAfter: "Hoạt động tốt" },
  { id: 107, deviceCode: "TB-001", date: "2026-07-15", type: "Bảo trì định kỳ", content: "Vệ sinh thùng máy, thay keo tản nhiệt MX-4", parts: "Keo tản nhiệt MX-4", technician: "Nguyễn Văn An", downtimeHours: 1, cost: 265000, statusAfter: "Hoạt động tốt" },
  { id: 108, deviceCode: "TB-003", date: "2026-08-05", type: "Bảo trì định kỳ", content: "Kiểm tra VLAN & nhiệt độ CPU Switch", parts: "Không", technician: "Trần Minh Quân", downtimeHours: 0.5, cost: 180000, statusAfter: "Hoạt động tốt" },
  { id: 109, deviceCode: "TB-012", date: "2026-08-22", type: "Sửa chữa sự cố", content: "Kiểm tra lỗi không nhận RAM, xác định hỏng mainboard", parts: "Không", technician: "Nguyễn Văn An", downtimeHours: 6, cost: 400000, statusAfter: "Thanh lý" },
  { id: 110, deviceCode: "TB-005", date: "2026-09-18", type: "Nâng cấp", content: "Nâng cấp thêm RAM DDR4 8GB Crucial", parts: "RAM DDR4 8GB Crucial (x1)", technician: "Nguyễn Văn An", downtimeHours: 1, cost: 620000, statusAfter: "Hoạt động tốt" },
  { id: 111, deviceCode: "TB-003", date: "2026-09-20", type: "Sửa chữa sự cố", content: "Thay module quang SFP 1.25G Singlemode bị suy hao", parts: "Module quang SFP 1.25G (x1)", technician: "Trần Minh Quân", downtimeHours: 1.5, cost: 580000, statusAfter: "Hoạt động tốt" },
  { id: 112, deviceCode: "TB-006", date: "2026-10-12", type: "Bảo trì định kỳ", content: "Cập nhật RouterOS & cấu hình backup định kỳ", parts: "Không", technician: "Trần Minh Quân", downtimeHours: 0.5, cost: 150000, statusAfter: "Hoạt động tốt" },
  { id: 113, deviceCode: "TB-009", date: "2026-11-12", type: "Hiệu chuẩn", content: "Thay đầu phun đồng 0.4mm & cân chỉnh First Layer", parts: "Đầu phun máy in 3D 0.4mm (x1)", technician: "Lê Hoàng Nam", downtimeHours: 2, cost: 245000, statusAfter: "Hoạt động tốt" },
  { id: 114, deviceCode: "TB-002", date: "2026-12-10", type: "Sửa chữa sự cố", content: "Tháo vệ sinh cụm kính lọc, chờ lắp bóng ELPLP97", parts: "Chưa thay thế", technician: "Trần Minh Quân", downtimeHours: 3, cost: 250000, statusAfter: "Đang bảo trì" }
];

const DEFAULT_AUDIT_LOGS = [
  { id: 1, time: "2026-12-19 14:22", actor: "Nguyễn Minh Khôi", action: "Tạo phiếu", target: "WO-2026-006", detail: "Lên lịch bảo trì quý 1/2027 cho TB-001" },
  { id: 2, time: "2026-12-18 09:45", actor: "ThS. Lê Thị Hồng", action: "Báo hỏng", target: "TB-004", detail: "Tạo phiếu khẩn cấp WO-2026-001 do mất nguồn" },
  { id: 3, time: "2026-12-17 16:10", actor: "Nguyễn Thu Trang", action: "Cảnh báo kho", target: "LK-TONER-HP", detail: "Hộp mực HP 76A đã hết hàng tồn kho (0/2)" },
  { id: 4, time: "2026-12-15 08:30", actor: "Hệ thống tự động", action: "Nhắc lịch", target: "TB-010", detail: "Phát hiện điều hòa phòng Server quá hạn bảo trì" }
];

function createDefaultState() {
  return {
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
    currentRole: "admin",
    locations: JSON.parse(JSON.stringify(DEFAULT_LOCATIONS)),
    vendors: JSON.parse(JSON.stringify(DEFAULT_VENDORS)),
    technicians: JSON.parse(JSON.stringify(DEFAULT_TECHNICIANS)),
    spareParts: JSON.parse(JSON.stringify(DEFAULT_SPARE_PARTS)),
    devices: JSON.parse(JSON.stringify(DEFAULT_DEVICES)),
    workOrders: JSON.parse(JSON.stringify(DEFAULT_WORK_ORDERS)),
    logs: JSON.parse(JSON.stringify(DEFAULT_LOGS)),
    auditLogs: JSON.parse(JSON.stringify(DEFAULT_AUDIT_LOGS))
  };
}
