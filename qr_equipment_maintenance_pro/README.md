# QR-CMMS Pro v2 — Hệ thống Quản lý Hồ sơ & Bảo trì Thiết bị bằng mã QR

Phiên bản nâng cấp toàn diện theo mô hình phần mềm quản lý bảo trì chuyên nghiệp (**CMMS - Computerized Maintenance Management System**), đáp ứng đầy đủ công nghệ: **HTML5, CSS3, Bootstrap 5, JavaScript, Chart.js, QRCode.js, html5-qrcode, PHP, MySQL/MySQLi và Git/GitHub**.

## Điểm nổi bật của bản Pro v2
- **Giao diện SaaS hiện đại:** Chế độ **Sáng / Tối (Dark Mode)**, Sidebar thu gọn, Banner tổng quan kèm vòng tròn **Độ sẵn sàng tài sản**, đồng hồ trực tiếp, hiệu ứng mượt mà, responsive trên desktop & điện thoại.
- **Command Palette (`Ctrl + K`):** Tìm kiếm và nhảy nhanh tới bất kỳ thiết bị, phiếu công việc, linh kiện, phòng ban hoặc thao tác nhanh nào.
- **Điểm sức khỏe thiết bị (Asset Health Score 0–100):** Tự động chấm điểm từng thiết bị dựa trên trạng thái, số ngày quá hạn bảo trì, hạn bảo hành, lịch sử sự cố và tỷ lệ chi phí sửa chữa / nguyên giá.
- **Phân quyền vai trò trực tiếp (Role Switcher):** Quản trị viên (`Admin`), Kỹ thuật viên (`Technician`), Người xem / Báo hỏng (`Viewer`).
- **10 phân hệ tích hợp liên thông dữ liệu:**
  1. **Tổng quan (Executive Dashboard):** 6 thẻ KPI, 4 biểu đồ Chart.js (Trạng thái, Chi phí & lượt bảo trì theo tháng, Phân bố theo phòng, Cơ cấu loại bảo trì), Trung tâm cảnh báo thông minh & Dòng thời gian hoạt động.
  2. **Hồ sơ thiết bị (Asset Registry):** Xem dạng **Bảng** hoặc **Thẻ lưới**, tải ảnh thiết bị, chấm điểm sức khỏe, theo dõi hạn bảo hành, bộ lọc đa tiêu chí, chọn nhiều thiết bị in tem hàng loạt, **Modal chi tiết 4 tab** (*Hồ sơ & Chi phí, Mã QR & Tải PNG, Timeline lịch sử, Checklist kiểm tra định kỳ theo mẫu*).
  3. **Phiếu công việc (Work Orders — Kanban & Danh sách):** Kéo thả Drag & Drop giữa 4 cột (*Mới báo hỏng → Đang xử lý → Chờ linh kiện → Hoàn thành*), **Sinh phiếu bảo trì định kỳ (PM) tự động**, **tự động trừ tồn kho linh kiện** và tạo nhật ký bảo trì khi hoàn thành, **In Biên bản sửa chữa A4 có chữ ký**.
  4. **Lịch bảo trì (Calendar):** Lịch tháng tương tác hiển thị hạn PM quá hạn/sắp đến/kế hoạch và hạn phiếu WO theo màu.
  5. **Quét QR & Xưởng In tem nhãn (Label Studio):** Quét camera trực tiếp (`html5-qrcode`) có âm thanh **"bíp"** (Web Audio API, bật/tắt được), **Tải ảnh QR từ máy** (hoạt động cả khi không có HTTPS/camera!), **Tải mã QR dạng PNG**, parser QR thông minh (mã TB, serial, URL `#device=TB-001`, JSON), **In lưới tem QR hàng loạt A4** (3 kích thước S/M/L).
  6. **Kho linh kiện & Vật tư:** Quản lý tồn kho, cảnh báo sắp hết/hết hàng, điều chỉnh nhanh `+1 / -1 / +5`, thêm/sửa, xuất CSV và **In Phiếu đề xuất nhập kho (PR) A4** cho vật tư chạm ngưỡng.
  7. **Phòng ban & Vị trí:** Thẻ tổng hợp số lượng thiết bị, trạng thái và tổng nguyên giá tài sản từng phòng; bấm vào để lọc nhanh danh sách thiết bị theo phòng.
  8. **Kỹ thuật viên & Nhà cung cấp:** Thống kê khối lượng phiếu đang mở / hoàn thành của từng KTV và thông tin SLA của đối tác bảo hành.
  9. **Lịch sử bảo trì:** Lọc theo từ khóa và loại hình, tổng kết chi phí & downtime, ghi nhận nhanh & xuất CSV.
  10. **Báo cáo KPI, Audit Log & Cài đặt:** Tính **MTTR**, **Tỷ lệ tuân thủ SLA**, **Tỷ lệ bảo trì chủ động (PM/CM)**, **Tổng giá trị tài sản**, biểu đồ Top thiết bị tốn kém, **In Báo cáo tổng hợp A4**, đổi tên đơn vị hiển thị xuyên suốt web/tem/báo cáo, **Sao lưu / Phục hồi JSON**, và **Nhật ký Audit Log**.
- **Cẩm nang Demo nhanh (`?`):** Nút dấu hỏi trên thanh công cụ hướng dẫn kịch bản demo từng bước bằng tiếng Việt dễ hiểu.

## Cách chạy nhanh (HTML trực tiếp)
1. Giải nén file `HeThongQuanLyBaoTriQR-v2.zip`.
2. Nhấp đúp mở `qr_equipment_maintenance_pro/index.html` bằng Chrome, Edge hoặc Firefox.
3. Khuyến nghị có kết nối Internet để tải Bootstrap 5, Bootstrap Icons, Google Fonts (`Inter`), Chart.js, QRCode.js và `html5-qrcode` qua CDN.
4. Dữ liệu được lưu tự động trong `localStorage` của trình duyệt (có thể Sao lưu JSON hoặc Khôi phục dữ liệu mẫu bất cứ lúc nào).
5. Mở trực tiếp liên kết `index.html#device=TB-001` để mô phỏng quét mã QR mở thẳng hồ sơ thiết bị!

## Cách triển khai với PHP / MySQL (XAMPP / WAMP)
1. Copy thư mục `qr_equipment_maintenance_pro` vào `htdocs/` của XAMPP.
2. Mở phpMyAdmin → Import file `database/schema.sql` (CSDL `qr_cmms_pro` gồm 9 bảng + 1 view thống kê).
3. Kiểm tra cấu hình kết nối trong `php/config.php`.
4. Kiểm thử API tại `http://localhost/qr_equipment_maintenance_pro/php/api.php?action=dashboard`.

## Cấu trúc thư mục
```text
qr_equipment_maintenance_pro/
├── index.html
├── .gitignore
├── README.md
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   └── print.css
│   ├── js/
│   │   ├── data.js
│   │   ├── charts.js
│   │   └── app.js
│   └── img/
│       └── logo.svg
├── database/
│   └── schema.sql
└── php/
    ├── config.php
    ├── auth.php
    └── api.php
```
