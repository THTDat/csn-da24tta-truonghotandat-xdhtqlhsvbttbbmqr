/* ============================================================
   QR-CMMS Pro v2 — Main Application Controller
   Tương thích chạy trực tiếp file://, localhost và GitHub Pages
   ============================================================ */

(function () {
  "use strict";

  // -------------------- Constants & Templates --------------------
  const CHECKLIST_TEMPLATES = {
    "Máy tính": [
      "Vệ sinh bụi quạt CPU, nguồn & khe tản nhiệt",
      "Kiểm tra nhiệt độ & thay keo tản nhiệt định kỳ",
      "Kiểm tra sức khỏe ổ cứng SSD/HDD (SMART)",
      "Cập nhật hệ điều hành, bảo mật & driver",
      "Kiểm tra bàn phím, chuột & màn hình hiển thị"
    ],
    "Máy chiếu": [
      "Làm sạch tấm lọc bụi bên hông",
      "Đọc bộ đếm giờ hoạt động bóng đèn",
      "Kiểm tra độ nét, màu sắc & keystone",
      "Kiểm tra cổng HDMI/VGA & dây nguồn"
    ],
    "Thiết bị mạng": [
      "Sao lưu cấu hình thiết bị (backup config)",
      "Kiểm tra log lỗi CRC, suy hao quang SFP",
      "Kiểm tra nhiệt độ & quạt tản nhiệt",
      "Kiểm tra bản vá firmware & bảo mật truy cập"
    ],
    "Thiết bị đo": [
      "Kiểm tra ngoại quan, dây đo & đầu dò",
      "Hiệu chuẩn sai số theo nguồn chuẩn",
      "Kiểm tra mạch nguồn & cầu chì bảo vệ",
      "Ghi nhận tem hiệu chuẩn còn hạn"
    ],
    "Máy in": [
      "Vệ sinh lô kéo giấy & cảm biến đường giấy",
      "Kiểm tra lượng mực/trống từ (drum)",
      "In trang test kiểm tra sọc/mờ"
    ],
    "Nguồn điện": [
      "Test xả tải ắc quy 10–15 phút",
      "Kiểm tra điện áp từng bình & phù nề vỏ",
      "Làm sạch khe gió & quạt làm mát UPS"
    ],
    "Cơ điện": [
      "Xịt rửa lưới lọc bụi dàn lạnh",
      "Kiểm tra đường ống thoát nước ngưng",
      "Đo dòng làm việc & áp suất môi chất lạnh",
      "Kiểm tra aptomat & dây nối đất"
    ],
    "Thiết bị xưởng": [
      "Bôi trơn thanh trượt & trục vít me",
      "Kiểm tra độ căng dây đai X/Y",
      "Vệ sinh đầu phun / mũi gia công",
      "Kiểm tra nút dừng khẩn cấp (E-Stop)"
    ]
  };

  const ROLE_INFO = {
    admin: { avatar: "AD", name: "Quản trị viên", sub: "Toàn quyền hệ thống", actor: "Nguyễn Minh Khôi" },
    technician: { avatar: "KT", name: "Kỹ thuật viên", sub: "Xử lý phiếu, kho & BT", actor: "Nguyễn Văn An" },
    viewer: { avatar: "ND", name: "Người xem / Báo hỏng", sub: "Tra cứu QR & gửi sự cố", actor: "Phạm Thu Hà" }
  };

  const SECTION_META = {
    dashboard: { title: "Tổng quan hệ thống", sub: "Theo dõi sức khỏe tài sản, cảnh báo bảo trì & tiến độ sửa chữa theo thời gian thực" },
    devices: { title: "Hồ sơ thiết bị", sub: "Quản lý vòng đời, bảo hành, điểm sức khỏe, hình ảnh & checklist từng thiết bị" },
    workorders: { title: "Phiếu công việc (Kanban)", sub: "Tiếp nhận báo hỏng, kéo thả tiến độ, tự động trừ kho & in biên bản sửa chữa" },
    calendar: { title: "Lịch bảo trì định kỳ", sub: "Theo dõi kế hoạch PM và hạn xử lý phiếu công việc trực quan theo tháng" },
    qr: { title: "Quét & Xưởng in tem QR", sub: "Quét camera, tải ảnh QR, xuất PNG & in lưới tem nhãn A4 hàng loạt" },
    inventory: { title: "Kho linh kiện & Vật tư", sub: "Theo dõi tồn kho, cảnh báo dưới định mức & lập phiếu đề xuất nhập hàng (PR)" },
    locations: { title: "Phòng ban & Vị trí", sub: "Phân bổ tài sản, trạng thái & tổng nguyên giá theo từng phòng/xưởng" },
    people: { title: "KTV & Nhà cung cấp", sub: "Khối lượng công việc kỹ thuật viên & SLA đối tác bảo hành" },
    history: { title: "Lịch sử bảo trì", sub: "Toàn bộ nhật ký kiểm tra, sửa chữa, hiệu chuẩn, downtime & chi phí" },
    reports: { title: "Báo cáo KPI, Audit Log & Cài đặt", sub: "Phân tích MTTR, SLA, tỷ lệ PM/CM, sao lưu JSON & nhật ký thao tác hệ thống" }
  };

  const WO_STATUS_LABEL = {
    pending: "Mới báo hỏng",
    in_progress: "Đang xử lý",
    waiting_parts: "Chờ linh kiện",
    completed: "Hoàn thành"
  };

  // -------------------- App State --------------------
  let state = null;
  let currentSection = "dashboard";
  let devViewMode = "table"; // 'table' | 'grid'
  let woViewMode = "kanban"; // 'kanban' | 'list'
  let selectedDeviceCodes = new Set();
  let labelSelectedCodes = new Set();
  let currentDetailCode = null;
  let pendingImageData = "";
  let calYear = 2026;
  let calMonth = 11; // 0-indexed -> December 2026
  let html5QrScanner = null;
  let isCameraRunning = false;

  // Bootstrap modal instances
  const modals = {};

  // -------------------- Helpers --------------------
  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function nowTimestamp() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function addDaysISO(dateStr, days) {
    const base = dateStr ? new Date(dateStr + "T00:00:00") : new Date();
    base.setDate(base.getDate() + Number(days || 0));
    const pad = n => String(n).padStart(2, "0");
    return `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}`;
  }

  function diffDays(targetISO, fromISO) {
    if (!targetISO) return null;
    const a = new Date(targetISO + "T00:00:00");
    const b = new Date((fromISO || todayISO()) + "T00:00:00");
    return Math.round((a - b) / 86400000);
  }

  function formatDateVN(dateStr) {
    if (!dateStr) return "-";
    const parts = String(dateStr).split("-");
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function formatMoney(num) {
    const n = Math.round(Number(num) || 0);
    return n.toLocaleString("vi-VN") + (state?.settings?.currencySymbol || "₫");
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function csvCell(val) {
    const s = String(val ?? "").replace(/"/g, '""');
    return `"${s}"`;
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(CMMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        state = {
          ...def,
          ...parsed,
          settings: { ...def.settings, ...(parsed.settings || {}) }
        };
        return;
      }
    } catch (err) {
      console.warn("Could not read localStorage:", err);
    }
    state = createDefaultState();
    saveState();
  }

  function saveState() {
    try {
      localStorage.setItem(CMMS_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast("Dung lượng bộ nhớ trình duyệt gần đầy! Hãy hạn chế ảnh quá lớn hoặc sao lưu JSON.", "warning");
    }
  }

  function getActorName() {
    return (ROLE_INFO[state.currentRole] || ROLE_INFO.admin).actor;
  }

  function addAudit(action, target, detail) {
    state.auditLogs.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      time: nowTimestamp(),
      actor: getActorName(),
      action,
      target: target || "-",
      detail
    });
    if (state.auditLogs.length > 200) state.auditLogs.length = 200;
  }

  function getDevice(code) {
    if (!code) return null;
    return state.devices.find(d => d.code.toLowerCase() === String(code).trim().toLowerCase()) || null;
  }

  function getLocationName(code) {
    const loc = state.locations.find(l => l.code === code);
    return loc ? loc.name : (code || "Chưa gán");
  }

  function getVendor(code) {
    return state.vendors.find(v => v.code === code) || null;
  }

  function getPart(code) {
    return state.spareParts.find(p => p.code === code) || null;
  }

  function categoryIcon(cat) {
    const map = {
      "Máy tính": "bi-pc-display-horizontal",
      "Máy chiếu": "bi-projector-fill",
      "Thiết bị mạng": "bi-router-fill",
      "Thiết bị đo": "bi-speedometer2",
      "Máy in": "bi-printer-fill",
      "Nguồn điện": "bi-battery-charging",
      "Thiết bị xưởng": "bi-gear-wide-connected",
      "Cơ điện": "bi-snow"
    };
    return map[cat] || "bi-box-seam";
  }

  function statusPill(status) {
    let cls = "st-ok";
    if (status === "Đang bảo trì") cls = "st-mnt";
    else if (status === "Chờ linh kiện") cls = "st-wait";
    else if (status === "Hư hỏng") cls = "st-bad";
    else if (status === "Thanh lý") cls = "st-ret";
    return `<span class="status-pill ${cls}"><span class="status-dot"></span>${esc(status)}</span>`;
  }

  function priorityBadge(pri) {
    let cls = "pri-low";
    if (pri === "Khẩn cấp") cls = "pri-critical";
    else if (pri === "Cao") cls = "pri-high";
    else if (pri === "Trung bình") cls = "pri-medium";
    return `<span class="badge ${cls} rounded-pill" style="font-size:0.7rem;">${esc(pri)}</span>`;
  }

  function warrantyBadge(warrantyEnd) {
    if (!warrantyEnd) return `<span class="text-muted fs-xs">Không rõ</span>`;
    const days = diffDays(warrantyEnd);
    if (days < 0) return `<span class="badge bg-secondary-subtle text-secondary fs-xs">Hết BH</span>`;
    if (days <= 45) return `<span class="badge bg-warning-subtle text-warning fs-xs">Còn ${days} ngày</span>`;
    return `<span class="badge bg-success-subtle text-success fs-xs">Còn hạn (${formatDateVN(warrantyEnd)})</span>`;
  }

  function computeHealthScore(d) {
    if (d.status === "Thanh lý") {
      return { score: 15, cls: "hb-bad", color: "#64748b", label: "Chờ thanh lý", repairCost: 0, ratio: 0 };
    }
    let score = 100;
    if (d.status === "Đang bảo trì") score -= 12;
    else if (d.status === "Chờ linh kiện") score -= 18;
    else if (d.status === "Hư hỏng") score -= 45;

    const overdue = d.nextMaintenance ? diffDays(d.nextMaintenance) : null;
    if (overdue !== null && overdue < 0) {
      score -= Math.min(25, Math.abs(overdue) * 2);
    }

    const devLogs = state.logs.filter(l => l.deviceCode === d.code);
    const incidents = devLogs.filter(l => l.type === "Sửa chữa sự cố").length;
    score -= Math.min(24, incidents * 6);

    const repairCost = devLogs.reduce((sum, l) => sum + (Number(l.cost) || 0), 0);
    const price = Number(d.purchasePrice) || 0;
    const ratio = price > 0 ? Math.round((repairCost / price) * 100) : 0;
    if (ratio >= 30) score -= 12;
    else if (ratio >= 15) score -= 6;

    if (d.warrantyEnd && diffDays(d.warrantyEnd) < 0) score -= 5;

    score = Math.max(5, Math.min(100, Math.round(score)));
    let cls = "hb-great", color = "#10b981", label = "Rất tốt";
    if (score < 50) { cls = "hb-bad"; color = "#ef4444"; label = "Cần chú ý"; }
    else if (score < 80) { cls = "hb-warn"; color = "#f59e0b"; label = "Trung bình"; }
    return { score, cls, color, label, repairCost, ratio };
  }

  function animateNumber(el, target) {
    if (!el) return;
    const end = Number(target) || 0;
    const duration = 380;
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const val = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = val.toLocaleString("vi-VN");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function showToast(message, type = "primary") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const icons = {
      success: "bi-check-circle-fill text-success",
      danger: "bi-x-octagon-fill text-danger",
      warning: "bi-exclamation-triangle-fill text-warning",
      primary: "bi-info-circle-fill text-info"
    };
    const div = document.createElement("div");
    div.className = "toast toast-modern text-bg-dark show mb-2";
    div.setAttribute("role", "alert");
    div.innerHTML = `
      <div class="d-flex align-items-center p-2 px-3 gap-2">
        <i class="bi ${icons[type] || icons.primary} fs-5"></i>
        <div class="small flex-grow-1">${esc(message)}</div>
        <button type="button" class="btn-close btn-close-white btn-sm" aria-label="Close"></button>
      </div>`;
    div.querySelector(".btn-close").addEventListener("click", () => div.remove());
    container.appendChild(div);
    setTimeout(() => {
      div.classList.remove("show");
      setTimeout(() => div.remove(), 220);
    }, 3600);
  }

  function playBeep() {
    const chk = document.getElementById("qrSoundToggle");
    if (chk && !chk.checked) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 1046;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 130);
    } catch (_) {}
  }

  // -------------------- Settings, Theme & Roles --------------------
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.getElementById("themeIcon");
    if (icon) {
      icon.className = theme === "dark" ? "bi bi-sun-fill text-warning" : "bi bi-moon-stars-fill";
    }
    state.settings.theme = theme;
  }

  function applySettings() {
    const org = state.settings.orgName || "Trung tâm Thiết bị";
    const sub = state.settings.orgSub || "QR-CMMS Pro v2";
    document.getElementById("sidebarOrgSub").textContent = sub;
    document.getElementById("headerOrgBadge").textContent = org;
    document.getElementById("footerOrgName").textContent = org;
    document.getElementById("heroModeBadge").textContent = state.settings.apiMode === "php" ? "PHP / MySQLi API" : "Local Demo (localStorage)";

    const sOrg = document.getElementById("setOrgName");
    const sSub = document.getElementById("setOrgSub");
    const sMode = document.getElementById("setApiMode");
    if (sOrg) sOrg.value = org;
    if (sSub) sSub.value = sub;
    if (sMode) sMode.value = state.settings.apiMode || "local";
  }

  function applyRolePermissions() {
    const role = state.currentRole || "admin";
    const info = ROLE_INFO[role] || ROLE_INFO.admin;
    document.getElementById("roleAvatar").textContent = info.avatar;
    document.getElementById("roleDisplayName").textContent = info.name;
    document.getElementById("roleDisplaySub").textContent = info.sub;
    const roleSwitcher = document.getElementById("roleSwitcher");
    if (roleSwitcher) roleSwitcher.value = role;

    document.querySelectorAll(".role-admin-only").forEach(el => {
      el.classList.toggle("d-none", role !== "admin");
    });
    document.querySelectorAll(".role-tech-up").forEach(el => {
      el.classList.toggle("d-none", role === "viewer");
    });
  }

  function updateClock() {
    const el = document.getElementById("liveClockPill");
    if (!el) return;
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    el.innerHTML = `<i class="bi bi-clock me-1 text-primary"></i>${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} • ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // -------------------- Smart Alerts Engine --------------------
  function computeSmartAlerts() {
    const alerts = [];
    const today = todayISO();

    // Overdue & soon PM
    state.devices.forEach(d => {
      if (d.status === "Thanh lý") return;
      if (d.nextMaintenance) {
        const diff = diffDays(d.nextMaintenance, today);
        if (diff < 0) {
          alerts.push({
            level: "danger", badge: "Quá hạn BT", code: d.code,
            text: `${d.name} quá hạn bảo trì ${Math.abs(diff)} ngày`,
            due: d.nextMaintenance,
            action: () => openDeviceDetail(d.code)
          });
        } else if (diff <= 7) {
          alerts.push({
            level: "warning", badge: "Sắp đến hạn", code: d.code,
            text: `${d.name} cần bảo trì trong ${diff === 0 ? "hôm nay" : diff + " ngày"}`,
            due: d.nextMaintenance,
            action: () => openDeviceDetail(d.code)
          });
        }
      }
      if (d.warrantyEnd) {
        const wd = diffDays(d.warrantyEnd, today);
        if (wd >= 0 && wd <= 30) {
          alerts.push({
            level: "info", badge: "Sắp hết BH", code: d.code,
            text: `${d.name} hết bảo hành sau ${wd} ngày`,
            due: d.warrantyEnd,
            action: () => openDeviceDetail(d.code)
          });
        }
      }
    });

    // Low stock
    state.spareParts.forEach(p => {
      if (p.stockQty <= p.minQty) {
        alerts.push({
          level: p.stockQty === 0 ? "danger" : "warning",
          badge: p.stockQty === 0 ? "Hết hàng" : "Tồn thấp",
          code: p.code,
          text: `${p.name} còn ${p.stockQty}/${p.minQty} ${p.unit}`,
          due: "Kho vật tư",
          action: () => switchSection("inventory")
        });
      }
    });

    // Critical open WOs
    state.workOrders.forEach(w => {
      if (w.status !== "completed" && w.priority === "Khẩn cấp") {
        alerts.push({
          level: "danger", badge: "Khẩn cấp", code: w.id,
          text: w.title,
          due: w.dueDate,
          action: () => openWorkOrderModal(w.id)
        });
      }
    });

    const rank = { danger: 0, warning: 1, info: 2 };
    alerts.sort((a, b) => (rank[a.level] ?? 9) - (rank[b.level] ?? 9));
    return alerts;
  }

  function updateSidebarBadgesAndAlerts() {
    const openWO = state.workOrders.filter(w => w.status !== "completed").length;
    const lowStock = state.spareParts.filter(p => p.stockQty <= p.minQty).length;
    document.getElementById("badgeOpenWO").textContent = openWO;
    document.getElementById("badgeTotalDev").textContent = state.devices.length;
    document.getElementById("badgeLowStock").textContent = lowStock;

    const alerts = computeSmartAlerts();
    const nc = document.getElementById("notifCount");
    const nh = document.getElementById("notifHeaderBadge");
    if (nc) nc.textContent = alerts.length;
    if (nh) nh.textContent = `${alerts.length} mục`;

    const drop = document.getElementById("notifDropdownList");
    if (drop) {
      if (!alerts.length) {
        drop.innerHTML = `<div class="text-center text-muted small py-3"><i class="bi bi-check2-all fs-4 d-block mb-1 text-success"></i>Không có cảnh báo khẩn cấp nào!</div>`;
      } else {
        drop.innerHTML = alerts.slice(0, 8).map((a, i) => `
          <button class="btn btn-sm text-start border-0 rounded-2 p-2 d-flex gap-2 align-items-start notif-item" data-idx="${i}" style="background:var(--bg-surface-soft);">
            <span class="badge bg-${a.level} mt-1" style="font-size:0.62rem;">${esc(a.badge)}</span>
            <div class="overflow-hidden flex-grow-1">
              <div class="fw-semibold text-truncate" style="font-size:0.78rem;color:var(--text-main);">${esc(a.code)}</div>
              <div class="text-muted text-truncate" style="font-size:0.72rem;">${esc(a.text)}</div>
            </div>
          </button>`).join("");
        drop.querySelectorAll(".notif-item").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.idx);
            if (alerts[idx]) alerts[idx].action();
          });
        });
      }
    }
  }

  // -------------------- Navigation --------------------
  function switchSection(section) {
    if (!SECTION_META[section]) section = "dashboard";
    currentSection = section;

    document.querySelectorAll(".content-section").forEach(s => s.classList.add("d-none"));
    const target = document.getElementById(`section-${section}`);
    if (target) target.classList.remove("d-none");

    document.querySelectorAll("#sidebarNav .nav-link").forEach(link => {
      link.classList.toggle("active", link.dataset.section === section);
    });

    document.getElementById("pageTitle").textContent = SECTION_META[section].title;
    document.getElementById("pageSubtitle").textContent = SECTION_META[section].sub;

    // Close mobile sidebar
    document.getElementById("sidebar").classList.remove("show");
    document.getElementById("sidebarOverlay").classList.remove("show");

    // Stop camera when leaving QR section
    if (section !== "qr" && isCameraRunning) stopCameraScan();

    refreshSection(section);
  }

  function refreshSection(section) {
    updateSidebarBadgesAndAlerts();
    if (section === "dashboard") renderDashboard();
    else if (section === "devices") renderDevices();
    else if (section === "workorders") renderWorkOrders();
    else if (section === "calendar") renderCalendar();
    else if (section === "qr") renderQRSection();
    else if (section === "inventory") renderInventory();
    else if (section === "locations") renderLocations();
    else if (section === "people") renderPeople();
    else if (section === "history") renderLogs();
    else if (section === "reports") renderReports();
  }

  function refreshAllVisible() {
    updateSidebarBadgesAndAlerts();
    refreshSection(currentSection);
  }

  // -------------------- 1. DASHBOARD --------------------
  function renderDashboard() {
    const activeDevices = state.devices.filter(d => d.status !== "Thanh lý");
    const totalActiveScope = activeDevices.length || 1;
    const okCount = state.devices.filter(d => d.status === "Hoạt động tốt").length;
    const openWO = state.workOrders.filter(w => w.status !== "completed").length;
    const overdue = activeDevices.filter(d => d.nextMaintenance && diffDays(d.nextMaintenance) < 0).length;
    const lowStock = state.spareParts.filter(p => p.stockQty <= p.minQty).length;
    const yearCost = state.logs
      .filter(l => (l.date || "").startsWith("2026"))
      .reduce((s, l) => s + (Number(l.cost) || 0), 0);

    const pct = Math.round((okCount / totalActiveScope) * 100);
    document.getElementById("heroHealthPct").textContent = `${pct}%`;
    document.getElementById("heroHealthArc").setAttribute("stroke-dasharray", `${pct}, 100`);
    document.getElementById("heroHealthArc").setAttribute("stroke", pct >= 75 ? "#34d399" : (pct >= 50 ? "#fbbf24" : "#f87171"));
    document.getElementById("heroHealthSub").textContent = `${okCount} / ${activeDevices.length} thiết bị đang vận hành`;

    animateNumber(document.getElementById("kpiTotal"), state.devices.length);
    animateNumber(document.getElementById("kpiActive"), okCount);
    animateNumber(document.getElementById("kpiOpenWO"), openWO);
    animateNumber(document.getElementById("kpiOverdue"), overdue);
    animateNumber(document.getElementById("kpiLowStock"), lowStock);
    document.getElementById("kpiYearCost").textContent = (yearCost / 1000000).toFixed(2).replace(".", ",") + " tr₫";

    // Render 4 Charts
    CMMSCharts.renderDashboard(state);

    // Alerts table
    const alerts = computeSmartAlerts().slice(0, 7);
    const tbody = document.getElementById("dashboardAlertsBody");
    if (!alerts.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">Tất cả thiết bị và kho linh kiện đang trong trạng thái an toàn.</td></tr>`;
    } else {
      tbody.innerHTML = alerts.map((a, idx) => `
        <tr>
          <td><span class="badge bg-${a.level}-subtle text-${a.level} border border-${a.level} border-opacity-25">${esc(a.badge)}</span></td>
          <td class="fw-bold text-primary">${esc(a.code)}</td>
          <td>${esc(a.text)}</td>
          <td class="text-nowrap text-muted">${a.due.includes("-") ? formatDateVN(a.due) : esc(a.due)}</td>
          <td class="text-end"><button class="btn btn-sm btn-outline-primary py-0 dash-alert-btn" data-idx="${idx}">Xử lý</button></td>
        </tr>`).join("");
      tbody.querySelectorAll(".dash-alert-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.idx);
          if (alerts[i]) alerts[i].action();
        });
      });
    }

    // Timeline
    const tl = document.getElementById("dashboardTimeline");
    tl.innerHTML = state.auditLogs.slice(0, 6).map(a => {
      let cls = "";
      if (/báo hỏng|xóa|hết|cảnh báo/i.test(a.action)) cls = "tl-danger";
      else if (/hoàn thành|nhập|tạo/i.test(a.action)) cls = "tl-success";
      else if (/nhắc|sửa|cập nhật/i.test(a.action)) cls = "tl-warning";
      return `
        <div class="timeline-item ${cls}">
          <div class="d-flex justify-content-between align-items-baseline gap-2">
            <strong class="small">${esc(a.action)} • <span class="text-primary">${esc(a.target)}</span></strong>
            <span class="text-muted" style="font-size:0.7rem;">${esc((a.time || "").slice(5, 16))}</span>
          </div>
          <div class="text-muted" style="font-size:0.78rem;">${esc(a.detail)}</div>
          <div class="text-muted" style="font-size:0.69rem;"><i class="bi bi-person me-1"></i>${esc(a.actor)}</div>
        </div>`;
    }).join("");
  }

  // -------------------- 2. DEVICES (ASSET REGISTRY) --------------------
  function populateDeviceFilterDropdowns() {
    const catSel = document.getElementById("devFilterCat");
    const locSel = document.getElementById("devFilterLoc");
    const prevCat = catSel.value;
    const prevLoc = locSel.value;
    const cats = [...new Set(state.devices.map(d => d.category).filter(Boolean))];
    catSel.innerHTML = `<option value="">Tất cả danh mục</option>` + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    locSel.innerHTML = `<option value="">Tất cả phòng/vị trí</option>` + state.locations.map(l => `<option value="${esc(l.code)}">${esc(l.name)}</option>`).join("");
    catSel.value = prevCat;
    locSel.value = prevLoc;
  }

  function getFilteredDevices() {
    const q = (document.getElementById("devSearch").value || "").trim().toLowerCase();
    const cat = document.getElementById("devFilterCat").value;
    const loc = document.getElementById("devFilterLoc").value;
    const st = document.getElementById("devFilterStatus").value;
    return state.devices.filter(d => {
      const mQ = !q ||
        d.code.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        (d.brand || "").toLowerCase().includes(q) ||
        (d.model || "").toLowerCase().includes(q) ||
        (d.serial || "").toLowerCase().includes(q) ||
        (d.custodian || "").toLowerCase().includes(q);
      const mCat = !cat || d.category === cat;
      const mLoc = !loc || d.locationCode === loc;
      const mSt = !st || d.status === st;
      return mQ && mCat && mLoc && mSt;
    });
  }

  function updateBatchSelectionUI() {
    const info = document.getElementById("selectedBatchInfo");
    const btn = document.getElementById("btnPrintSelectedQR");
    const n = selectedDeviceCodes.size;
    if (n > 0) {
      info.textContent = `• Đã chọn ${n} thiết bị`;
      info.classList.remove("d-none");
      btn.classList.remove("d-none");
    } else {
      info.classList.add("d-none");
      btn.classList.add("d-none");
    }
  }

  function renderDevices() {
    populateDeviceFilterDropdowns();
    const list = getFilteredDevices();
    document.getElementById("devShowingCount").textContent = list.length;

    const tblWrap = document.getElementById("devicesTableWrap");
    const gridWrap = document.getElementById("devicesGridWrap");
    tblWrap.classList.toggle("d-none", devViewMode !== "table");
    gridWrap.classList.toggle("d-none", devViewMode !== "grid");
    document.getElementById("btnViewTable").classList.toggle("active", devViewMode === "table");
    document.getElementById("btnViewGrid").classList.toggle("active", devViewMode === "grid");

    const isAdmin = state.currentRole === "admin";
    const isTechUp = state.currentRole !== "viewer";

    // Table View
    const tbody = document.getElementById("devicesTableBody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="10" class="text-center text-muted py-5"><i class="bi bi-search fs-2 d-block mb-2 opacity-50"></i>Không tìm thấy thiết bị phù hợp bộ lọc.</td></tr>`;
    } else {
      tbody.innerHTML = list.map(d => {
        const hs = computeHealthScore(d);
        const daysLeft = d.nextMaintenance ? diffDays(d.nextMaintenance) : null;
        const dueHtml = daysLeft !== null && daysLeft < 0 && d.status !== "Thanh lý"
          ? `<span class="text-danger fw-bold">${formatDateVN(d.nextMaintenance)}</span><div class="fs-xs text-danger">Quá ${Math.abs(daysLeft)} ngày</div>`
          : `<span>${formatDateVN(d.nextMaintenance)}</span>`;
        const checked = selectedDeviceCodes.has(d.code) ? "checked" : "";
        return `
          <tr>
            <td><input type="checkbox" class="form-check-input dev-row-chk" value="${esc(d.code)}" ${checked} /></td>
            <td><button class="btn btn-link btn-sm p-0 fw-bold text-decoration-none" onclick="CMMS.openDeviceDetail('${esc(d.code)}')">${esc(d.code)}</button></td>
            <td>
              <div class="fw-semibold">${esc(d.name)}</div>
              <div class="text-muted fs-xs">${esc(d.brand || "")} ${esc(d.model || "")} • <code>${esc(d.serial || "-")}</code></div>
            </td>
            <td><span class="fs-xs fw-semibold">${esc(getLocationName(d.locationCode))}</span><div class="text-muted fs-xs">${esc(d.custodian || "")}</div></td>
            <td>${warrantyBadge(d.warrantyEnd)}</td>
            <td>${priorityBadge(d.criticality === "Cao" ? "Cao" : d.criticality === "Thấp" ? "Thấp" : "Trung bình")}</td>
            <td><span class="health-badge ${hs.cls}" title="${esc(hs.label)}"><i class="bi bi-heart-pulse-fill"></i>${hs.score}</span></td>
            <td>${statusPill(d.status)}</td>
            <td>${dueHtml}</td>
            <td class="text-end text-nowrap">
              <button class="btn btn-sm btn-outline-primary py-0 px-2 me-1" title="Xem hồ sơ & QR" onclick="CMMS.openDeviceDetail('${esc(d.code)}')"><i class="bi bi-qr-code"></i></button>
              ${isTechUp ? `<button class="btn btn-sm btn-outline-warning py-0 px-2 me-1" title="Ghi nhận bảo trì" onclick="CMMS.openLogModal('${esc(d.code)}')"><i class="bi bi-tools"></i></button>` : ""}
              ${isAdmin ? `<button class="btn btn-sm btn-outline-secondary py-0 px-2 me-1" title="Chỉnh sửa" onclick="CMMS.openDeviceModal('${esc(d.code)}')"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger py-0 px-2" title="Xóa" onclick="CMMS.deleteDevice('${esc(d.code)}')"><i class="bi bi-trash"></i></button>` : ""}
            </td>
          </tr>`;
      }).join("");
    }

    // Grid View
    const gridBody = document.getElementById("devicesGridBody");
    if (!list.length) {
      gridBody.innerHTML = `<div class="col-12 text-center text-muted py-5">Không tìm thấy thiết bị phù hợp.</div>`;
    } else {
      gridBody.innerHTML = list.map(d => {
        const hs = computeHealthScore(d);
        const thumb = d.imageData
          ? `<img src="${d.imageData}" alt="${esc(d.name)}" />`
          : `<i class="bi ${categoryIcon(d.category)}"></i>`;
        return `
          <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
            <div class="card asset-card">
              <div class="card-body d-flex flex-column gap-2 p-3">
                <div class="asset-thumb position-relative">
                  ${thumb}
                  <span class="position-absolute top-0 start-0 m-2 badge bg-dark bg-opacity-75">${esc(d.code)}</span>
                  <span class="position-absolute top-0 end-0 m-2 health-badge ${hs.cls}"><i class="bi bi-heart-pulse-fill"></i>${hs.score}</span>
                </div>
                <div class="fw-bold small text-truncate" title="${esc(d.name)}">${esc(d.name)}</div>
                <div class="text-muted fs-xs text-truncate"><i class="bi bi-geo-alt me-1"></i>${esc(getLocationName(d.locationCode))}</div>
                <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
                  ${statusPill(d.status)}
                  <div class="d-flex gap-1">
                    <button class="btn btn-sm btn-outline-primary py-0 px-2" onclick="CMMS.openDeviceDetail('${esc(d.code)}')"><i class="bi bi-qr-code"></i></button>
                    <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="CMMS.openWorkOrderModal('', '${esc(d.code)}')"><i class="bi bi-exclamation-octagon"></i></button>
                  </div>
                </div>
              </div>
            </div>
          </div>`;
      }).join("");
    }

    tbody.querySelectorAll(".dev-row-chk").forEach(chk => {
      chk.addEventListener("change", () => {
        if (chk.checked) selectedDeviceCodes.add(chk.value);
        else selectedDeviceCodes.delete(chk.value);
        updateBatchSelectionUI();
      });
    });
    updateBatchSelectionUI();
  }

  function openDeviceModal(code = "") {
    if (state.currentRole !== "admin") {
      showToast("Chỉ Quản trị viên (Admin) mới được thêm/sửa hồ sơ thiết bị.", "warning");
      return;
    }
    const locSel = document.getElementById("fDevLoc");
    const venSel = document.getElementById("fDevVendor");
    locSel.innerHTML = state.locations.map(l => `<option value="${esc(l.code)}">${esc(l.name)}</option>`).join("");
    venSel.innerHTML = `<option value="">-- Không chọn --</option>` + state.vendors.map(v => `<option value="${esc(v.code)}">${esc(v.name)}</option>`).join("");

    document.getElementById("deviceForm").reset();
    document.getElementById("fDevImgPreview").innerHTML = "";
    pendingImageData = "";

    if (code) {
      const d = getDevice(code);
      if (!d) return;
      document.getElementById("deviceModalTitle").textContent = `Chỉnh sửa thiết bị ${d.code}`;
      document.getElementById("editDevOriginalCode").value = d.code;
      document.getElementById("fDevCode").value = d.code;
      document.getElementById("fDevCode").disabled = true;
      document.getElementById("fDevName").value = d.name;
      document.getElementById("fDevCat").value = d.category;
      document.getElementById("fDevBrand").value = d.brand || "";
      document.getElementById("fDevModel").value = d.model || "";
      document.getElementById("fDevSerial").value = d.serial || "";
      document.getElementById("fDevLoc").value = d.locationCode || "";
      document.getElementById("fDevVendor").value = d.vendorCode || "";
      document.getElementById("fDevCustodian").value = d.custodian || "";
      document.getElementById("fDevPurchase").value = d.purchaseDate || "";
      document.getElementById("fDevWarranty").value = d.warrantyEnd || "";
      document.getElementById("fDevPrice").value = d.purchasePrice || 0;
      document.getElementById("fDevCycle").value = d.cycleDays || 90;
      document.getElementById("fDevNextMnt").value = d.nextMaintenance || "";
      document.getElementById("fDevCrit").value = d.criticality || "Trung bình";
      document.getElementById("fDevStatus").value = d.status || "Hoạt động tốt";
      document.getElementById("fDevSpecs").value = d.specs || "";
      document.getElementById("fDevNotes").value = d.notes || "";
      pendingImageData = d.imageData || "";
      if (pendingImageData) {
        document.getElementById("fDevImgPreview").innerHTML = `<img src="${pendingImageData}" class="rounded border mt-1" style="max-height:58px;" />`;
      }
    } else {
      const nextNum = state.devices.length + 1;
      const suggested = `TB-${String(nextNum).padStart(3, "0")}`;
      document.getElementById("deviceModalTitle").textContent = "Thêm thiết bị mới";
      document.getElementById("editDevOriginalCode").value = "";
      document.getElementById("fDevCode").disabled = false;
      document.getElementById("fDevCode").value = getDevice(suggested) ? "" : suggested;
      document.getElementById("fDevPurchase").value = todayISO();
      document.getElementById("fDevWarranty").value = addDaysISO(todayISO(), 730);
      document.getElementById("fDevNextMnt").value = addDaysISO(todayISO(), 90);
    }
    modals.device.show();
  }

  function deleteDevice(code) {
    if (state.currentRole !== "admin") return;
    if (!confirm(`Xóa hoàn toàn thiết bị ${code}? Các phiếu công việc liên quan cũng sẽ bị gỡ.`)) return;
    state.devices = state.devices.filter(d => d.code !== code);
    state.workOrders = state.workOrders.filter(w => w.deviceCode !== code);
    selectedDeviceCodes.delete(code);
    labelSelectedCodes.delete(code);
    addAudit("Xóa thiết bị", code, `Đã xóa hồ sơ thiết bị ${code}`);
    saveState();
    refreshAllVisible();
    showToast(`Đã xóa thiết bị ${code}.`, "danger");
  }

  // -------------------- DEVICE DETAIL (4-TAB MODAL) --------------------
  function renderQRIntoElement(container, text, size = 160) {
    if (!container) return;
    container.innerHTML = "";
    if (typeof QRCode === "undefined") {
      container.innerHTML = `<div class="p-3 border rounded text-muted small">Không tải được thư viện QRCode.js</div>`;
      return;
    }
    new QRCode(container, {
      text: String(text),
      width: size,
      height: size,
      colorDark: "#0f172a",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  function getDeviceDeepLink(code) {
    const base = window.location.href.split("#")[0];
    return `${base}#device=${encodeURIComponent(code)}`;
  }

  function downloadQRAsPNG(code) {
    const d = getDevice(code);
    if (!d) return;
    const temp = document.createElement("div");
    temp.style.position = "fixed";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    new QRCode(temp, { text: d.code, width: 320, height: 320, colorDark: "#0f172a", colorLight: "#ffffff" });
    setTimeout(() => {
      const qrCanvas = temp.querySelector("canvas");
      const out = document.createElement("canvas");
      out.width = 400;
      out.height = 480;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, out.width - 16, out.height - 16);
      if (qrCanvas) ctx.drawImage(qrCanvas, 40, 32, 320, 320);
      ctx.fillStyle = "#2563eb";
      ctx.font = "bold 28px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(d.code, 200, 392);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px Segoe UI, sans-serif";
      ctx.fillText(d.name.slice(0, 36), 200, 422);
      ctx.fillStyle = "#64748b";
      ctx.font = "14px Segoe UI, sans-serif";
      ctx.fillText(getLocationName(d.locationCode).slice(0, 38), 200, 448);

      const link = document.createElement("a");
      link.download = `QR_${d.code}.png`;
      link.href = out.toDataURL("image/png");
      link.click();
      document.body.removeChild(temp);
      showToast(`Đã tải ảnh tem QR_${d.code}.png! Bạn có thể dùng nó để test Quét ảnh QR.`, "success");
    }, 120);
  }

  function openDeviceDetail(code, activeTab = "info") {
    const d = getDevice(code);
    if (!d) {
      showToast(`Không tìm thấy thiết bị mã "${code}".`, "danger");
      return;
    }
    currentDetailCode = d.code;
    document.getElementById("detBadgeCode").textContent = d.code;
    document.getElementById("detTitle").textContent = d.name;

    const hs = computeHealthScore(d);
    const ven = getVendor(d.vendorCode);
    const devLogs = state.logs.filter(l => l.deviceCode === d.code).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const devWOs = state.workOrders.filter(w => w.deviceCode === d.code).sort((a, b) => (b.createdDate || "").localeCompare(a.createdDate || ""));
    const checklist = Array.isArray(d.checklist) ? d.checklist : [];
    const doneCnt = checklist.filter(c => c.done).length;
    const chkPct = checklist.length ? Math.round((doneCnt / checklist.length) * 100) : 0;

    const imgHtml = d.imageData
      ? `<img src="${d.imageData}" class="img-fluid rounded-3 border mb-3" style="max-height:180px;width:100%;object-fit:cover;" />`
      : `<div class="rounded-3 border mb-3 d-flex align-items-center justify-content-center" style="height:140px;background:linear-gradient(135deg,rgba(37,99,235,0.08),rgba(6,182,212,0.12));"><i class="bi ${categoryIcon(d.category)} display-3 text-primary opacity-75"></i></div>`;

    const deepLink = getDeviceDeepLink(d.code);

    const timelineItems = [
      ...devLogs.map(l => ({
        date: l.date, kind: "log", title: `${l.type} — ${l.technician}`,
        detail: `${l.content}${l.parts && l.parts !== "Không" ? " | LK: " + l.parts : ""} | Chi phí: ${formatMoney(l.cost)}`,
        badge: statusPill(l.statusAfter), tl: l.type === "Sửa chữa sự cố" ? "tl-danger" : "tl-success"
      })),
      ...devWOs.filter(w => w.status !== "completed").map(w => ({
        date: w.createdDate, kind: "wo", title: `Phiếu ${w.id}: ${w.title}`,
        detail: `Ưu tiên: ${w.priority} • Phụ trách: ${w.assignedTo || "-"} • Hạn: ${formatDateVN(w.dueDate)}`,
        badge: `<span class="badge bg-primary-subtle text-primary">${WO_STATUS_LABEL[w.status] || w.status}</span>`, tl: "tl-warning"
      }))
    ].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    document.getElementById("deviceDetailBody").innerHTML = `
      <ul class="nav nav-pills mb-3 gap-2" role="tablist">
        <li class="nav-item"><button class="nav-link ${activeTab === "info" ? "active" : ""}" data-bs-toggle="pill" data-bs-target="#dtTabInfo"><i class="bi bi-info-circle me-1"></i>Hồ sơ & Chi phí</button></li>
        <li class="nav-item"><button class="nav-link ${activeTab === "qr" ? "active" : ""}" data-bs-toggle="pill" data-bs-target="#dtTabQR"><i class="bi bi-qr-code me-1"></i>Mã QR & Tem</button></li>
        <li class="nav-item"><button class="nav-link ${activeTab === "tl" ? "active" : ""}" data-bs-toggle="pill" data-bs-target="#dtTabTL"><i class="bi bi-clock-history me-1"></i>Lịch sử (${timelineItems.length})</button></li>
        <li class="nav-item"><button class="nav-link ${activeTab === "chk" ? "active" : ""}" data-bs-toggle="pill" data-bs-target="#dtTabChk"><i class="bi bi-list-check me-1"></i>Checklist (${doneCnt}/${checklist.length})</button></li>
      </ul>
      <div class="tab-content">
        <!-- Tab 1: Info -->
        <div class="tab-pane fade ${activeTab === "info" ? "show active" : ""}" id="dtTabInfo">
          <div class="row g-4">
            <div class="col-md-4">
              ${imgHtml}
              <div class="p-3 rounded-3 border bg-light mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="small fw-bold">Điểm sức khỏe thiết bị</span>
                  <span class="health-badge ${hs.cls}">${hs.score}/100</span>
                </div>
                <div class="progress progress-thin mb-2"><div class="progress-bar" style="width:${hs.score}%;background:${hs.color};"></div></div>
                <div class="fs-xs text-muted">Đánh giá: <strong>${hs.label}</strong> • Tổng chi phí sửa / giá mua: <strong>${hs.ratio}%</strong></div>
              </div>
              <div class="p-3 rounded-3 border">
                <div class="fs-xs text-muted mb-1">Trạng thái hiện tại</div>
                <div class="mb-2">${statusPill(d.status)}</div>
                <div class="fs-xs text-muted mb-1">Nguyên giá / Tổng sửa chữa</div>
                <div class="fw-bold">${formatMoney(d.purchasePrice)} <span class="text-danger small">/ ${formatMoney(hs.repairCost)}</span></div>
              </div>
            </div>
            <div class="col-md-8">
              <div class="row g-2 small">
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Danh mục</span><strong>${esc(d.category)}</strong></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Hãng / Model</span><strong>${esc(d.brand || "-")} / ${esc(d.model || "-")}</strong></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Số Serial</span><code>${esc(d.serial || "-")}</code></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Phòng / Vị trí</span><strong>${esc(getLocationName(d.locationCode))}</strong></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Người phụ trách</span><strong>${esc(d.custodian || "-")}</strong></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Nhà cung cấp / SLA</span><strong>${ven ? esc(ven.name) + ` (${ven.slaHours}h)` : "-"}</strong></div></div>
                <div class="col-sm-4"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Ngày mua</span><strong>${formatDateVN(d.purchaseDate)}</strong></div></div>
                <div class="col-sm-4"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Bảo hành</span>${warrantyBadge(d.warrantyEnd)}</div></div>
                <div class="col-sm-4"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Chu kỳ BT</span><strong>${d.cycleDays || 90} ngày</strong></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Bảo trì gần nhất</span><strong>${formatDateVN(d.lastMaintenance)}</strong></div></div>
                <div class="col-sm-6"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Lịch bảo trì tiếp theo</span><strong class="text-primary">${formatDateVN(d.nextMaintenance)}</strong></div></div>
                <div class="col-12"><div class="p-2 border rounded-2"><span class="text-muted d-block fs-xs">Thông số kỹ thuật</span>${esc(d.specs || "-")}</div></div>
                <div class="col-12"><div class="p-2 border rounded-2 bg-light"><span class="text-muted d-block fs-xs">Ghi chú vận hành</span>${esc(d.notes || "Không có ghi chú.")}</div></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: QR -->
        <div class="tab-pane fade ${activeTab === "qr" ? "show active" : ""}" id="dtTabQR">
          <div class="row g-4 align-items-center">
            <div class="col-md-5 text-center">
              <div class="qr-single-frame">
                <div style="font-size:0.7rem;color:#64748b;font-weight:700;">${esc(state.settings.orgName)}</div>
                <div id="detailQrCanvasWrap"></div>
                <div class="fw-bold text-primary fs-5 mt-1">${esc(d.code)}</div>
                <div class="small fw-semibold">${esc(d.name)}</div>
                <div style="font-size:0.72rem;color:#64748b;">${esc(getLocationName(d.locationCode))} • ${esc(d.serial || "")}</div>
              </div>
            </div>
            <div class="col-md-7">
              <h6 class="fw-bold mb-2">Liên kết quét trực tiếp (Deep Link)</h6>
              <div class="input-group input-group-sm mb-3">
                <input type="text" class="form-control" value="${esc(deepLink)}" id="detDeepLinkInput" readonly />
                <button class="btn btn-outline-primary" id="detBtnCopyLink"><i class="bi bi-clipboard me-1"></i>Copy link</button>
              </div>
              <div class="d-flex flex-wrap gap-2 mb-3">
                <button class="btn btn-sm btn-primary" onclick="CMMS.downloadQRAsPNG('${esc(d.code)}')"><i class="bi bi-download me-1"></i>Tải ảnh tem QR (.PNG)</button>
                <button class="btn btn-sm btn-outline-secondary" onclick="CMMS.printLabels(['${esc(d.code)}'])"><i class="bi bi-printer me-1"></i>In tem dán A4</button>
              </div>
              <div class="alert alert-info small mb-0">
                <i class="bi bi-phone me-1"></i>Khi dán tem này lên thiết bị thực tế, người dùng hoặc kỹ thuật viên chỉ cần quét mã là truy xuất ngay hồ sơ, gửi báo hỏng hoặc cập nhật kết quả bảo trì.
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: Timeline -->
        <div class="tab-pane fade ${activeTab === "tl" ? "show active" : ""}" id="dtTabTL">
          ${timelineItems.length ? `<div class="timeline px-2">${timelineItems.map(it => `
            <div class="timeline-item ${it.tl}">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <strong class="small">${formatDateVN(it.date)} — ${esc(it.title)}</strong>
                ${it.badge}
              </div>
              <div class="small text-muted mt-1">${esc(it.detail)}</div>
            </div>`).join("")}</div>` : `<div class="text-center text-muted py-4 small">Chưa có lịch sử bảo trì hay phiếu công việc nào.</div>`}
        </div>

        <!-- Tab 4: Checklist -->
        <div class="tab-pane fade ${activeTab === "chk" ? "show active" : ""}" id="dtTabChk">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div>
              <strong class="small">Tiến độ kiểm tra định kỳ: ${doneCnt}/${checklist.length} hạng mục (${chkPct}%)</strong>
            </div>
            ${state.currentRole !== "viewer" ? `
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary py-0" id="chkApplyTemplateBtn"><i class="bi bi-magic me-1"></i>Nạp mẫu (${esc(d.category)})</button>
              <button class="btn btn-sm btn-outline-secondary py-0" id="chkResetBtn"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset chu kỳ</button>
            </div>` : ""}
          </div>
          <div class="progress progress-thin mb-3"><div class="progress-bar bg-success" style="width:${chkPct}%"></div></div>
          <div class="d-flex flex-column gap-2 mb-3" id="chkListWrap">
            ${checklist.length ? checklist.map((c, idx) => `
              <div class="checklist-item ${c.done ? "done" : ""}">
                <input type="checkbox" class="form-check-input mt-0 chk-toggle" data-idx="${idx}" ${c.done ? "checked" : ""} ${state.currentRole === "viewer" ? "disabled" : ""} />
                <label class="small flex-grow-1 mb-0 cursor-pointer">${esc(c.task)}</label>
                ${state.currentRole !== "viewer" ? `<button class="btn btn-sm btn-link text-danger p-0 chk-del" data-idx="${idx}" title="Xóa mục"><i class="bi bi-x-lg"></i></button>` : ""}
              </div>`).join("") : `<div class="text-center text-muted py-3 small border rounded">Chưa có hạng mục checklist. Hãy nhấn "Nạp mẫu" hoặc thêm mới bên dưới.</div>`}
          </div>
          ${state.currentRole !== "viewer" ? `
          <div class="input-group input-group-sm">
            <input type="text" id="chkNewInput" class="form-control" placeholder="Thêm hạng mục kiểm tra mới (VD: Kiểm tra dây tiếp địa...)" />
            <button class="btn btn-primary" id="chkAddBtn"><i class="bi bi-plus-lg me-1"></i>Thêm</button>
          </div>` : ""}
        </div>
      </div>`;

    // Render QR inside Tab 2
    renderQRIntoElement(document.getElementById("detailQrCanvasWrap"), d.code, 165);

    // Bind copy link
    const copyBtn = document.getElementById("detBtnCopyLink");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(deepLink).then(() => {
          showToast("Đã copy liên kết mở thẳng hồ sơ thiết bị!", "success");
        }).catch(() => {
          const inp = document.getElementById("detDeepLinkInput");
          inp.select();
          document.execCommand("copy");
          showToast("Đã copy liên kết!", "success");
        });
      });
    }

    // Bind checklist interactions
    document.querySelectorAll(".chk-toggle").forEach(chk => {
      chk.addEventListener("change", () => {
        const i = Number(chk.dataset.idx);
        d.checklist[i].done = chk.checked;
        saveState();
        openDeviceDetail(d.code, "chk");
      });
    });
    document.querySelectorAll(".chk-del").forEach(btn => {
      btn.addEventListener("click", () => {
        d.checklist.splice(Number(btn.dataset.idx), 1);
        saveState();
        openDeviceDetail(d.code, "chk");
      });
    });
    const addBtn = document.getElementById("chkAddBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const txt = document.getElementById("chkNewInput").value.trim();
        if (!txt) return;
        if (!Array.isArray(d.checklist)) d.checklist = [];
        d.checklist.push({ task: txt, done: false });
        saveState();
        openDeviceDetail(d.code, "chk");
      });
    }
    const tplBtn = document.getElementById("chkApplyTemplateBtn");
    if (tplBtn) {
      tplBtn.addEventListener("click", () => {
        const tpl = CHECKLIST_TEMPLATES[d.category] || ["Kiểm tra ngoại quan", "Vệ sinh định kỳ", "Kiểm tra vận hành an toàn"];
        d.checklist = tpl.map(t => ({ task: t, done: false }));
        addAudit("Cập nhật checklist", d.code, `Áp dụng mẫu kiểm tra cho loại ${d.category}`);
        saveState();
        openDeviceDetail(d.code, "chk");
        showToast("Đã nạp mẫu checklist kiểm tra định kỳ.", "success");
      });
    }
    const rstBtn = document.getElementById("chkResetBtn");
    if (rstBtn) {
      rstBtn.addEventListener("click", () => {
        (d.checklist || []).forEach(c => { c.done = false; });
        saveState();
        openDeviceDetail(d.code, "chk");
        showToast("Đã đặt lại trạng thái checklist cho chu kỳ mới.");
      });
    }

    modals.deviceDetail.show();
  }

  // -------------------- 3. WORK ORDERS (KANBAN & LIST) --------------------
  function getFilteredWOs() {
    const pri = document.getElementById("woFilterPriority").value;
    const type = document.getElementById("woFilterType").value;
    return state.workOrders.filter(w => (!pri || w.priority === pri) && (!type || w.type === type));
  }

  function renderWorkOrders() {
    const list = getFilteredWOs();
    document.getElementById("woKanbanWrap").classList.toggle("d-none", woViewMode !== "kanban");
    document.getElementById("woListWrap").classList.toggle("d-none", woViewMode !== "list");
    document.getElementById("btnWOKanbanView").classList.toggle("active", woViewMode === "kanban");
    document.getElementById("btnWOListView").classList.toggle("active", woViewMode === "list");

    const cols = ["pending", "in_progress", "waiting_parts", "completed"];
    cols.forEach(st => {
      const items = list.filter(w => w.status === st);
      document.getElementById(`cnt-${st}`).textContent = items.length;
      const box = document.getElementById(`col-${st}`);
      if (!items.length) {
        box.innerHTML = `<div class="kanban-col-empty">Thả thẻ phiếu vào đây</div>`;
      } else {
        box.innerHTML = items.map(w => {
          const dev = getDevice(w.deviceCode);
          const part = w.partCode ? getPart(w.partCode) : null;
          const isOver = st !== "completed" && w.dueDate && diffDays(w.dueDate) < 0;
          return `
            <div class="kanban-card" draggable="${state.currentRole !== "viewer"}" data-wo-id="${esc(w.id)}">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="fw-bold text-primary fs-xs">${esc(w.id)}</span>
                ${priorityBadge(w.priority)}
              </div>
              <div class="fw-semibold small mb-1">${esc(w.title)}</div>
              <div class="fs-xs text-muted mb-2"><i class="bi bi-pc-display me-1"></i>${esc(w.deviceCode)} — ${dev ? esc(dev.name.slice(0, 26)) : "?"}</div>
              ${part ? `<div class="fs-xs mb-2"><span class="badge bg-light text-dark border"><i class="bi bi-box-seam me-1"></i>${esc(part.code)} x${w.partQty || 1}</span></div>` : ""}
              <div class="d-flex justify-content-between align-items-center pt-2 border-top fs-xs text-muted">
                <span><i class="bi bi-person me-1"></i>${esc(w.assignedTo || "Chưa gán")}</span>
                <span class="${isOver ? "text-danger fw-bold" : ""}"><i class="bi bi-calendar3 me-1"></i>${formatDateVN(w.dueDate)}</span>
              </div>
              <div class="d-flex justify-content-end gap-1 mt-2">
                <button class="btn btn-sm btn-outline-secondary py-0 px-2" title="In biên bản A4" onclick="event.stopPropagation();CMMS.printWorkOrderReport('${esc(w.id)}')"><i class="bi bi-printer"></i></button>
                <button class="btn btn-sm btn-outline-primary py-0 px-2" title="Xem / sửa phiếu" onclick="event.stopPropagation();CMMS.openWorkOrderModal('${esc(w.id)}')"><i class="bi bi-pencil"></i></button>
              </div>
            </div>`;
        }).join("");
      }
    });

    // Attach Drag & Drop listeners
    document.querySelectorAll(".kanban-card[draggable='true']").forEach(card => {
      card.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/plain", card.dataset.woId);
        card.classList.add("dragging");
      });
      card.addEventListener("dragend", () => card.classList.remove("dragging"));
    });

    // List View
    const tbody = document.getElementById("woListBody");
    tbody.innerHTML = list.length ? list.map(w => {
      const dev = getDevice(w.deviceCode);
      return `
        <tr>
          <td class="fw-bold text-primary">${esc(w.id)}</td>
          <td><strong>${esc(w.deviceCode)}</strong><div class="fs-xs text-muted">${dev ? esc(dev.name) : ""}</div></td>
          <td>${esc(w.title)}</td>
          <td><span class="fs-xs">${esc(w.type)}</span></td>
          <td>${priorityBadge(w.priority)}</td>
          <td>${esc(w.assignedTo || "-")}</td>
          <td>${formatDateVN(w.dueDate)}</td>
          <td><span class="badge bg-secondary-subtle text-secondary">${WO_STATUS_LABEL[w.status] || w.status}</span></td>
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-secondary py-0 px-2 me-1" onclick="CMMS.printWorkOrderReport('${esc(w.id)}')"><i class="bi bi-printer"></i></button>
            <button class="btn btn-sm btn-outline-primary py-0 px-2" onclick="CMMS.openWorkOrderModal('${esc(w.id)}')"><i class="bi bi-pencil"></i></button>
          </td>
        </tr>`;
    }).join("") : `<tr><td colspan="9" class="text-center text-muted py-4">Không có phiếu công việc phù hợp.</td></tr>`;
  }

  function completeWorkOrderEffects(wo) {
    const dev = getDevice(wo.deviceCode);
    let partCost = 0;
    let partDesc = "Không";

    if (wo.partCode && Number(wo.partQty) > 0) {
      const part = getPart(wo.partCode);
      const qty = Number(wo.partQty);
      if (part) {
        partCost = (Number(part.unitPrice) || 0) * qty;
        partDesc = `${part.name} (x${qty})`;
        if (!wo.partDeducted) {
          part.stockQty = Math.max(0, part.stockQty - qty);
          wo.partDeducted = true;
          if (part.stockQty <= part.minQty) {
            showToast(`Cảnh báo kho: ${part.name} chỉ còn ${part.stockQty} ${part.unit}!`, "warning");
          }
        }
      }
    }

    wo.completedDate = todayISO();

    // Update device status & next maintenance
    if (dev) {
      dev.status = "Hoạt động tốt";
      dev.lastMaintenance = todayISO();
      if (wo.type === "Bảo trì định kỳ" || wo.type === "Hiệu chuẩn") {
        dev.nextMaintenance = addDaysISO(todayISO(), dev.cycleDays || 90);
      }
    }

    // Add maintenance log automatically
    state.logs.unshift({
      id: Date.now(),
      deviceCode: wo.deviceCode,
      date: todayISO(),
      type: wo.type,
      content: `[${wo.id}] ${wo.title}${wo.resolution ? " — " + wo.resolution : ""}`,
      parts: partDesc,
      technician: wo.assignedTo || getActorName(),
      downtimeHours: 1.5,
      cost: (Number(wo.laborCost) || 0) + partCost,
      statusAfter: "Hoạt động tốt"
    });
  }

  function moveWorkOrderStatus(woId, newStatus) {
    const wo = state.workOrders.find(w => w.id === woId);
    if (!wo || wo.status === newStatus) return;
    if (state.currentRole === "viewer") {
      showToast("Vai trò Người xem không thể kéo thả đổi trạng thái phiếu.", "warning");
      return;
    }
    const oldStatus = wo.status;
    wo.status = newStatus;

    const dev = getDevice(wo.deviceCode);
    if (newStatus === "completed" && oldStatus !== "completed") {
      completeWorkOrderEffects(wo);
      showToast(`Đã hoàn thành ${wo.id}: cập nhật lịch sử BT & tự động trừ kho (nếu có)!`, "success");
    } else if (newStatus === "in_progress" && dev) {
      dev.status = "Đang bảo trì";
    } else if (newStatus === "waiting_parts" && dev) {
      dev.status = "Chờ linh kiện";
    }

    addAudit("Chuyển trạng thái WO", wo.id, `${WO_STATUS_LABEL[oldStatus]} → ${WO_STATUS_LABEL[newStatus]}`);
    saveState();
    refreshAllVisible();
  }

  function openWorkOrderModal(woId = "", preDeviceCode = "") {
    const devSel = document.getElementById("fWODev");
    const techSel = document.getElementById("fWOAssign");
    const partSel = document.getElementById("fWOPart");

    devSel.innerHTML = state.devices.map(d => `<option value="${esc(d.code)}">${esc(d.code)} — ${esc(d.name)}</option>`).join("");
    techSel.innerHTML = state.technicians.map(t => `<option value="${esc(t.name)}">${esc(t.name)} (${esc(t.specialty)})</option>`).join("");
    partSel.innerHTML = `<option value="">-- Không sử dụng linh kiện --</option>` + state.spareParts.map(p => `<option value="${esc(p.code)}">${esc(p.code)} — ${esc(p.name)} (Tồn: ${p.stockQty})</option>`).join("");

    document.getElementById("woForm").reset();
    const printBtn = document.getElementById("btnPrintWOReport");

    if (woId) {
      const w = state.workOrders.find(x => x.id === woId);
      if (!w) return;
      document.getElementById("woModalTitle").textContent = `Chi tiết phiếu ${w.id}`;
      document.getElementById("editWOId").value = w.id;
      devSel.value = w.deviceCode;
      document.getElementById("fWOTitle").value = w.title;
      document.getElementById("fWOType").value = w.type;
      document.getElementById("fWOPri").value = w.priority;
      document.getElementById("fWOStatus").value = w.status;
      document.getElementById("fWODue").value = w.dueDate || todayISO();
      document.getElementById("fWOReporter").value = w.reportedBy || "";
      techSel.value = w.assignedTo || state.technicians[0]?.name || "";
      document.getElementById("fWOLabor").value = w.laborCost || 0;
      partSel.value = w.partCode || "";
      document.getElementById("fWOPartQty").value = w.partQty || 0;
      document.getElementById("fWODesc").value = w.description || "";
      document.getElementById("fWORes").value = w.resolution || "";
      printBtn.classList.remove("d-none");
      printBtn.onclick = () => printWorkOrderReport(w.id);
    } else {
      document.getElementById("woModalTitle").textContent = preDeviceCode ? `Báo hỏng / Tạo phiếu cho ${preDeviceCode}` : "Tạo phiếu công việc / Báo hỏng";
      document.getElementById("editWOId").value = "";
      if (preDeviceCode) devSel.value = preDeviceCode;
      document.getElementById("fWODue").value = addDaysISO(todayISO(), 3);
      document.getElementById("fWOReporter").value = getActorName();
      if (state.currentRole === "viewer") {
        document.getElementById("fWOStatus").value = "pending";
        document.getElementById("fWOStatus").disabled = true;
      } else {
        document.getElementById("fWOStatus").disabled = false;
      }
      printBtn.classList.add("d-none");
    }
    modals.wo.show();
  }

  function autoGeneratePMTickets() {
    if (state.currentRole === "viewer") return;
    let created = 0;
    const today = todayISO();
    state.devices.forEach(d => {
      if (d.status === "Thanh lý" || !d.nextMaintenance) return;
      const diff = diffDays(d.nextMaintenance, today);
      if (diff <= 14) {
        const exists = state.workOrders.some(w => w.deviceCode === d.code && w.type === "Bảo trì định kỳ" && w.status !== "completed");
        if (!exists) {
          const nextIdx = state.workOrders.length + 1;
          const id = `WO-2026-${String(nextIdx).padStart(3, "0")}`;
          state.workOrders.unshift({
            id,
            deviceCode: d.code,
            title: `Bảo trì định kỳ (${d.cycleDays || 90} ngày) — ${d.name}`,
            type: "Bảo trì định kỳ",
            priority: diff < 0 ? "Cao" : "Trung bình",
            status: "pending",
            reportedBy: "Hệ thống tự động",
            assignedTo: state.technicians[1]?.name || "Nguyễn Văn An",
            createdDate: today,
            dueDate: diff < 0 ? addDaysISO(today, 2) : d.nextMaintenance,
            completedDate: "",
            description: `Phiếu sinh tự động do thiết bị ${diff < 0 ? "đã quá hạn " + Math.abs(diff) + " ngày" : "sắp đến hạn trong " + diff + " ngày"}.`,
            resolution: "",
            laborCost: 150000,
            partCode: "",
            partQty: 0,
            partDeducted: false
          });
          created++;
        }
      }
    });
    if (created > 0) {
      addAudit("Sinh phiếu PM", `${created} phiếu`, `Tự động tạo ${created} phiếu bảo trì định kỳ cho thiết bị đến hạn/quá hạn`);
      saveState();
      refreshAllVisible();
      showToast(`Đã tự động sinh ${created} phiếu bảo trì định kỳ (PM)!`, "success");
    } else {
      showToast("Không có thiết bị nào cần sinh thêm phiếu PM mới (tất cả đều đã có phiếu mở).", "primary");
    }
  }

  // -------------------- 4. CALENDAR --------------------
  function renderCalendar() {
    document.getElementById("calMonthTitle").textContent = `Tháng ${calMonth + 1} / ${calYear}`;
    const first = new Date(calYear, calMonth, 1);
    const startDow = first.getDay();
    const startDate = new Date(calYear, calMonth, 1 - startDow);
    const today = todayISO();
    const pad = n => String(n).padStart(2, "0");

    let html = "";
    for (let i = 0; i < 42; i++) {
      const cur = new Date(startDate);
      cur.setDate(startDate.getDate() + i);
      const iso = `${cur.getFullYear()}-${pad(cur.getMonth() + 1)}-${pad(cur.getDate())}`;
      const isOther = cur.getMonth() !== calMonth;
      const isToday = iso === today;

      const chips = [];
      state.devices.forEach(d => {
        if (d.status !== "Thanh lý" && d.nextMaintenance === iso) {
          const dd = diffDays(iso, today);
          const cls = dd < 0 ? "pm-over" : (dd <= 10 ? "pm-soon" : "pm-ok");
          chips.push(`<div class="cal-chip ${cls}" title="PM: ${esc(d.name)}" onclick="CMMS.openDeviceDetail('${esc(d.code)}')">PM ${esc(d.code)}</div>`);
        }
      });
      state.workOrders.forEach(w => {
        if (w.status !== "completed" && w.dueDate === iso) {
          chips.push(`<div class="cal-chip wo-open" title="${esc(w.title)}" onclick="CMMS.openWorkOrderModal('${esc(w.id)}')">${esc(w.id.slice(-3))}: ${esc(w.deviceCode)}</div>`);
        }
      });

      html += `
        <div class="calendar-cell ${isOther ? "other-month" : ""} ${isToday ? "today" : ""}">
          <div class="d-flex justify-content-between align-items-center">
            <span class="cal-day-num ${isToday ? "text-primary" : ""}">${cur.getDate()}</span>
            ${chips.length > 2 ? `<span class="badge bg-secondary-subtle text-secondary" style="font-size:0.6rem;">${chips.length}</span>` : ""}
          </div>
          ${chips.join("")}
        </div>`;
    }
    document.getElementById("calendarGridBody").innerHTML = html;
  }

  // -------------------- 5. QR SCANNER & LABEL STUDIO --------------------
  function renderQRSection() {
    const chips = document.getElementById("qrQuickChips");
    chips.innerHTML = state.devices.map(d =>
      `<button class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="CMMS.lookupQR('${esc(d.code)}')">${esc(d.code)}</button>`
    ).join("");
    renderLabelStudio();
  }

  function extractDeviceCode(raw) {
    const txt = String(raw || "").trim();
    if (!txt) return "";
    // Try JSON payload
    if (txt.startsWith("{")) {
      try {
        const obj = JSON.parse(txt);
        if (obj.code) return String(obj.code);
      } catch (_) {}
    }
    // Try hash URL (#device=TB-001)
    const m = txt.match(/device=([A-Za-z0-9_-]+)/i);
    if (m) return decodeURIComponent(m[1]);
    // Try direct code or serial match
    const byCode = getDevice(txt);
    if (byCode) return byCode.code;
    const bySerial = state.devices.find(d => (d.serial || "").toLowerCase() === txt.toLowerCase());
    if (bySerial) return bySerial.code;
    return txt;
  }

  function lookupQR(rawInput, fromScan = false) {
    const extracted = extractDeviceCode(rawInput);
    const d = getDevice(extracted);
    const box = document.getElementById("qrLookupResult");
    if (!d) {
      box.innerHTML = `<div class="alert alert-danger mb-0 small"><i class="bi bi-x-circle-fill me-1"></i>Không tìm thấy thiết bị nào khớp với mã <strong>${esc(rawInput)}</strong>.</div>`;
      return;
    }
    if (fromScan) playBeep();
    const hs = computeHealthScore(d);
    box.innerHTML = `
      <div class="p-3 rounded-3 border border-success bg-success-subtle bg-opacity-10">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div>
            <span class="badge bg-primary me-1">${esc(d.code)}</span>
            <span class="health-badge ${hs.cls}">${hs.score}/100</span>
            <h6 class="fw-bold mt-1 mb-0">${esc(d.name)}</h6>
            <div class="fs-xs text-muted">${esc(getLocationName(d.locationCode))} • Serial: <code>${esc(d.serial || "-")}</code></div>
          </div>
          ${statusPill(d.status)}
        </div>
        <div class="d-flex flex-wrap gap-2 mt-3">
          <button class="btn btn-sm btn-primary" onclick="CMMS.openDeviceDetail('${esc(d.code)}')"><i class="bi bi-folder2-open me-1"></i>Mở hồ sơ đầy đủ</button>
          <button class="btn btn-sm btn-danger" onclick="CMMS.openWorkOrderModal('', '${esc(d.code)}')"><i class="bi bi-exclamation-octagon me-1"></i>Báo hỏng ngay</button>
          ${state.currentRole !== "viewer" ? `<button class="btn btn-sm btn-warning" onclick="CMMS.openLogModal('${esc(d.code)}')"><i class="bi bi-tools me-1"></i>Cập nhật BT</button>` : ""}
          <button class="btn btn-sm btn-outline-secondary" onclick="CMMS.downloadQRAsPNG('${esc(d.code)}')"><i class="bi bi-download me-1"></i>Tải PNG</button>
        </div>
      </div>`;
  }

  function startCameraScan() {
    if (typeof Html5Qrcode === "undefined") {
      showToast("Không tải được thư viện quét camera (html5-qrcode). Hãy dùng Tải ảnh QR lên.", "danger");
      return;
    }
    const readerEl = document.getElementById("qrReaderBox");
    readerEl.innerHTML = "";
    html5QrScanner = new Html5Qrcode("qrReaderBox");
    document.getElementById("btnStartCamera").disabled = true;
    document.getElementById("btnStopCamera").disabled = false;
    isCameraRunning = true;

    html5QrScanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 210, height: 210 } },
      decoded => {
        stopCameraScan();
        document.getElementById("qrManualInput").value = decoded;
        lookupQR(decoded, true);
        showToast(`Đã quét thành công mã: ${decoded}`, "success");
      },
      () => {}
    ).catch(() => {
      isCameraRunning = false;
      document.getElementById("btnStartCamera").disabled = false;
      document.getElementById("btnStopCamera").disabled = true;
      readerEl.innerHTML = `<div class="text-center text-muted p-4 small"><i class="bi bi-camera-video-off fs-2 d-block mb-2 text-warning"></i>Trình duyệt chặn mở camera trên đường dẫn <code>file://</code> hoặc không tìm thấy webcam.<br/>Hãy nhấn <strong>Tải ảnh QR lên</strong> để quét ngay!</div>`;
      showToast("Không thể bật camera. Bạn vẫn có thể quét bằng ảnh QR tải lên!", "warning");
    });
  }

  function stopCameraScan() {
    if (html5QrScanner && isCameraRunning) {
      html5QrScanner.stop().then(() => {
        html5QrScanner.clear();
        html5QrScanner = null;
        isCameraRunning = false;
      }).catch(() => { isCameraRunning = false; });
    }
    document.getElementById("btnStartCamera").disabled = false;
    document.getElementById("btnStopCamera").disabled = true;
  }

  function handleQRImageUpload(file) {
    if (!file) return;
    if (typeof Html5Qrcode === "undefined") {
      showToast("Không tải được thư viện giải mã ảnh QR.", "danger");
      return;
    }
    const scanner = new Html5Qrcode("qrReaderBox");
    scanner.scanFile(file, true).then(decoded => {
      document.getElementById("qrManualInput").value = decoded;
      lookupQR(decoded, true);
      showToast(`Đã đọc mã QR từ ảnh: ${decoded}`, "success");
    }).catch(() => {
      showToast("Không nhận diện được mã QR trong ảnh này. Hãy chọn ảnh rõ nét hơn!", "danger");
    });
  }

  function renderLabelStudio() {
    const chkList = document.getElementById("labelDeviceChecklist");
    chkList.innerHTML = state.devices.map(d => {
      const checked = labelSelectedCodes.has(d.code) ? "checked" : "";
      return `
        <label class="badge bg-light text-dark border fw-normal py-2 px-2 d-inline-flex align-items-center gap-1 cursor-pointer">
          <input type="checkbox" class="form-check-input mt-0 lbl-dev-chk" value="${esc(d.code)}" ${checked} />
          <strong>${esc(d.code)}</strong>
        </label>`;
    }).join("");

    chkList.querySelectorAll(".lbl-dev-chk").forEach(chk => {
      chk.addEventListener("change", () => {
        if (chk.checked) labelSelectedCodes.add(chk.value);
        else labelSelectedCodes.delete(chk.value);
        drawLabelGridPreview();
      });
    });

    drawLabelGridPreview();
  }

  function buildLabelCardsHTML(codes, size, showOrg, showLoc, showSerial, idPrefix) {
    const qrPx = size === "sm" ? 96 : (size === "lg" ? 150 : 120);
    return codes.map((code, i) => {
      const d = getDevice(code);
      if (!d) return "";
      return `
        <div class="qr-label-card">
          ${showOrg ? `<div style="font-size:0.62rem;font-weight:700;color:#475569;text-transform:uppercase;">${esc(state.settings.orgName)}</div>` : ""}
          <div class="qr-canvas-wrap" id="${idPrefix}_${i}" data-qr-code="${esc(d.code)}" data-qr-size="${qrPx}"></div>
          <div style="font-weight:800;font-size:0.86rem;color:#2563eb;">${esc(d.code)}</div>
          <div style="font-size:0.72rem;font-weight:600;line-height:1.2;">${esc(d.name)}</div>
          ${showLoc ? `<div style="font-size:0.65rem;color:#475569;">${esc(getLocationName(d.locationCode))}</div>` : ""}
          ${showSerial ? `<div style="font-size:0.62rem;color:#64748b;font-family:monospace;">SN: ${esc(d.serial || "-")}</div>` : ""}
        </div>`;
    }).join("");
  }

  function drawLabelGridPreview() {
    const size = document.getElementById("labelSizeSelect").value;
    const showOrg = document.getElementById("lblShowOrg").checked;
    const showLoc = document.getElementById("lblShowLoc").checked;
    const showSerial = document.getElementById("lblShowSerial").checked;
    const codes = [...labelSelectedCodes];
    document.getElementById("labelPreviewCount").textContent = `${codes.length} tem`;

    const grid = document.getElementById("labelGridPreview");
    grid.className = `label-grid-preview label-grid-${size}`;
    if (!codes.length) {
      grid.innerHTML = `<div class="text-muted small py-4">Chưa chọn thiết bị nào để tạo tem QR.</div>`;
      return;
    }
    grid.innerHTML = buildLabelCardsHTML(codes, size, showOrg, showLoc, showSerial, "lblPrev");
    grid.querySelectorAll("[data-qr-code]").forEach(el => {
      renderQRIntoElement(el, el.dataset.qrCode, Number(el.dataset.qrSize));
    });
  }

  function printLabels(codes) {
    if (!codes || !codes.length) {
      showToast("Hãy chọn ít nhất 1 thiết bị để in tem QR.", "warning");
      return;
    }
    const size = document.getElementById("labelSizeSelect")?.value || "md";
    const showOrg = document.getElementById("lblShowOrg")?.checked ?? true;
    const showLoc = document.getElementById("lblShowLoc")?.checked ?? true;
    const showSerial = document.getElementById("lblShowSerial")?.checked ?? true;

    const mount = document.getElementById("printMount");
    mount.innerHTML = `
      <div style="text-align:center;margin-bottom:10px;">
        <div style="font-size:16px;font-weight:700;">TEM NHÃN QR QUẢN LÝ THIẾT BỊ — ${esc(state.settings.orgName)}</div>
        <div style="font-size:11px;color:#475569;">Ngày in: ${formatDateVN(todayISO())} • Tổng số tem: ${codes.length}</div>
      </div>
      <div class="print-label-grid size-${size}">
        ${buildLabelCardsHTML(codes, size, showOrg, showLoc, showSerial, "lblPrt")}
      </div>`;
    mount.querySelectorAll("[data-qr-code]").forEach(el => {
      renderQRIntoElement(el, el.dataset.qrCode, Number(el.dataset.qrSize));
    });
    setTimeout(() => window.print(), 250);
  }

  // -------------------- 6. SPARE PARTS INVENTORY --------------------
  function renderInventory() {
    const q = (document.getElementById("invSearch").value || "").trim().toLowerCase();
    const list = state.spareParts.filter(p => !q ||
      p.code.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      (p.shelf || "").toLowerCase().includes(q));

    const totalValue = state.spareParts.reduce((s, p) => s + (p.stockQty * (Number(p.unitPrice) || 0)), 0);
    const lowCount = state.spareParts.filter(p => p.stockQty <= p.minQty).length;
    animateNumber(document.getElementById("invTotalItems"), state.spareParts.length);
    animateNumber(document.getElementById("invLowItems"), lowCount);
    document.getElementById("invTotalValue").textContent = formatMoney(totalValue);

    const canEdit = state.currentRole !== "viewer";
    const tbody = document.getElementById("inventoryTableBody");
    tbody.innerHTML = list.map(p => {
      const pct = Math.min(100, Math.round((p.stockQty / Math.max(1, p.minQty * 2)) * 100));
      let stBadge = `<span class="badge bg-success-subtle text-success">Đủ hàng</span>`;
      let barCol = "bg-success";
      if (p.stockQty === 0) { stBadge = `<span class="badge bg-danger">Hết hàng</span>`; barCol = "bg-danger"; }
      else if (p.stockQty <= p.minQty) { stBadge = `<span class="badge bg-warning text-dark">Sắp hết</span>`; barCol = "bg-warning"; }

      return `
        <tr>
          <td class="fw-bold text-primary">${esc(p.code)}</td>
          <td><div class="fw-semibold">${esc(p.name)}</div><div class="fs-xs text-muted">${esc(p.unit)}</div></td>
          <td>${esc(p.category)}</td>
          <td><code>${esc(p.shelf || "-")}</code></td>
          <td style="min-width:120px;">
            <div class="fw-bold">${p.stockQty} <span class="text-muted fw-normal">/ Min ${p.minQty}</span></div>
            <div class="progress progress-thin mt-1"><div class="progress-bar ${barCol}" style="width:${pct}%"></div></div>
          </td>
          <td class="text-nowrap">${formatMoney(p.unitPrice)}</td>
          <td>${stBadge}</td>
          <td class="text-end text-nowrap">
            ${canEdit ? `
              <button class="btn btn-sm btn-outline-danger py-0 px-2" onclick="CMMS.adjustStock('${esc(p.code)}', -1)">-1</button>
              <button class="btn btn-sm btn-outline-success py-0 px-2" onclick="CMMS.adjustStock('${esc(p.code)}', 1)">+1</button>
              <button class="btn btn-sm btn-outline-primary py-0 px-2" onclick="CMMS.adjustStock('${esc(p.code)}', 5)">+5</button>
            ` : `<span class="text-muted fs-xs">Chỉ xem</span>`}
            ${state.currentRole === "admin" ? `<button class="btn btn-sm btn-outline-secondary py-0 px-2 ms-1" onclick="CMMS.openPartModal('${esc(p.code)}')"><i class="bi bi-pencil"></i></button>` : ""}
          </td>
        </tr>`;
    }).join("");
  }

  function adjustStock(code, delta) {
    if (state.currentRole === "viewer") return;
    const p = getPart(code);
    if (!p) return;
    const next = Math.max(0, p.stockQty + delta);
    const diff = next - p.stockQty;
    if (diff === 0) return;
    p.stockQty = next;
    addAudit(diff > 0 ? "Nhập kho" : "Xuất kho", p.code, `${diff > 0 ? "+" : ""}${diff} ${p.unit} ${p.name} (Tồn mới: ${p.stockQty})`);
    saveState();
    refreshAllVisible();
    showToast(`${p.code}: ${diff > 0 ? "+" : ""}${diff} ${p.unit} (Tồn hiện tại: ${p.stockQty})`, diff > 0 ? "success" : "primary");
  }

  function openPartModal(code = "") {
    document.getElementById("partForm").reset();
    if (code) {
      const p = getPart(code);
      if (!p) return;
      document.getElementById("partModalTitle").textContent = `Cập nhật linh kiện ${p.code}`;
      document.getElementById("editPartOriginalCode").value = p.code;
      document.getElementById("fPartCode").value = p.code;
      document.getElementById("fPartCode").disabled = true;
      document.getElementById("fPartName").value = p.name;
      document.getElementById("fPartCat").value = p.category;
      document.getElementById("fPartUnit").value = p.unit;
      document.getElementById("fPartShelf").value = p.shelf || "";
      document.getElementById("fPartQty").value = p.stockQty;
      document.getElementById("fPartMin").value = p.minQty;
      document.getElementById("fPartPrice").value = p.unitPrice;
    } else {
      document.getElementById("partModalTitle").textContent = "Thêm linh kiện / vật tư kho";
      document.getElementById("editPartOriginalCode").value = "";
      document.getElementById("fPartCode").disabled = false;
    }
    modals.part.show();
  }

  // -------------------- 7. LOCATIONS --------------------
  function renderLocations() {
    const grid = document.getElementById("locationsGrid");
    grid.innerHTML = state.locations.map(l => {
      const devs = state.devices.filter(d => d.locationCode === l.code);
      const ok = devs.filter(d => d.status === "Hoạt động tốt").length;
      const issue = devs.filter(d => d.status === "Hư hỏng" || d.status === "Chờ linh kiện").length;
      const val = devs.reduce((s, d) => s + (Number(d.purchasePrice) || 0), 0);
      return `
        <div class="col-12 col-md-6 col-xl-4">
          <div class="card loc-card h-100" onclick="CMMS.jumpToDevicesByLocation('${esc(l.code)}')">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <span class="badge bg-primary-subtle text-primary mb-1">${esc(l.code)}</span>
                  <h6 class="fw-bold mb-0">${esc(l.name)}</h6>
                  <div class="fs-xs text-muted">${esc(l.building || "")} • ${esc(l.floor || "")}</div>
                </div>
                <div class="stat-icon-box bg-info-subtle text-info" style="width:40px;height:40px;font-size:1.1rem;"><i class="bi bi-building"></i></div>
              </div>
              <div class="row g-2 text-center my-2">
                <div class="col-4"><div class="p-2 rounded bg-light"><div class="fw-bold">${devs.length}</div><div class="fs-xs text-muted">Thiết bị</div></div></div>
                <div class="col-4"><div class="p-2 rounded bg-light"><div class="fw-bold text-success">${ok}</div><div class="fs-xs text-muted">Tốt</div></div></div>
                <div class="col-4"><div class="p-2 rounded bg-light"><div class="fw-bold text-danger">${issue}</div><div class="fs-xs text-muted">Sự cố</div></div></div>
              </div>
              <div class="d-flex justify-content-between align-items-center pt-2 border-top fs-xs">
                <span class="text-muted"><i class="bi bi-person me-1"></i>${esc(l.manager || "-")}</span>
                <strong class="text-primary">${formatMoney(val)}</strong>
              </div>
            </div>
          </div>
        </div>`;
    }).join("");
  }

  function jumpToDevicesByLocation(locCode) {
    switchSection("devices");
    populateDeviceFilterDropdowns();
    document.getElementById("devFilterLoc").value = locCode;
    renderDevices();
  }

  // -------------------- 8. PEOPLE (TECHS & VENDORS) --------------------
  function renderPeople() {
    document.getElementById("techCountBadge").textContent = `${state.technicians.length} nhân sự`;
    document.getElementById("techListBody").innerHTML = state.technicians.map(t => {
      const openWOs = state.workOrders.filter(w => w.assignedTo === t.name && w.status !== "completed").length;
      const doneWOs = state.workOrders.filter(w => w.assignedTo === t.name && w.status === "completed").length;
      const logsCnt = state.logs.filter(l => l.technician === t.name).length;
      const initials = t.name.split(" ").slice(-2).map(x => x[0]).join("").toUpperCase();
      return `
        <div class="p-3 rounded-3 border d-flex flex-wrap gap-3 align-items-center">
          <div class="rounded-circle bg-primary text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0" style="width:44px;height:44px;">${esc(initials)}</div>
          <div class="flex-grow-1">
            <div class="fw-bold small">${esc(t.name)} <span class="badge bg-light text-muted border fw-normal">${esc(t.role)}</span></div>
            <div class="fs-xs text-muted">${esc(t.specialty)} • ${esc(t.phone)}</div>
          </div>
          <div class="d-flex gap-2 text-center fs-xs">
            <div class="px-2 py-1 rounded bg-danger-subtle text-danger"><div class="fw-bold">${openWOs}</div>Đang xử lý</div>
            <div class="px-2 py-1 rounded bg-success-subtle text-success"><div class="fw-bold">${doneWOs}</div>Hoàn thành</div>
            <div class="px-2 py-1 rounded bg-info-subtle text-info"><div class="fw-bold">${logsCnt}</div>Nhật ký</div>
          </div>
        </div>`;
    }).join("");

    document.getElementById("vendorListBody").innerHTML = state.vendors.map(v => {
      const devCnt = state.devices.filter(d => d.vendorCode === v.code).length;
      return `
        <div class="p-3 rounded-3 border">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
            <div>
              <span class="badge bg-info-subtle text-info me-1">${esc(v.code)}</span>
              <strong class="small">${esc(v.name)}</strong>
              <div class="fs-xs text-muted">${esc(v.specialty)}</div>
            </div>
            <span class="badge bg-warning-subtle text-warning">SLA ${v.slaHours}h</span>
          </div>
          <div class="d-flex flex-wrap justify-content-between align-items-center pt-2 mt-2 border-top fs-xs text-muted gap-2">
            <span><i class="bi bi-person me-1"></i>${esc(v.contact)} • <a href="tel:${esc(v.phone)}" class="text-decoration-none">${esc(v.phone)}</a></span>
            <span class="fw-semibold text-primary">${devCnt} thiết bị bảo hành</span>
          </div>
        </div>`;
    }).join("");
  }

  // -------------------- 9. MAINTENANCE HISTORY --------------------
  function renderLogs() {
    const q = (document.getElementById("logSearch").value || "").trim().toLowerCase();
    const type = document.getElementById("logTypeFilter").value;
    const list = state.logs
      .filter(l => {
        const mQ = !q ||
          l.deviceCode.toLowerCase().includes(q) ||
          (l.content || "").toLowerCase().includes(q) ||
          (l.technician || "").toLowerCase().includes(q) ||
          (l.parts || "").toLowerCase().includes(q);
        const mT = !type || l.type === type;
        return mQ && mT;
      })
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    const tbody = document.getElementById("logsTableBody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="10" class="text-center text-muted py-4">Không có bản ghi lịch sử phù hợp.</td></tr>`;
      return;
    }
    const totalCost = list.reduce((s, l) => s + (Number(l.cost) || 0), 0);
    const totalDown = list.reduce((s, l) => s + (Number(l.downtimeHours) || 0), 0);

    tbody.innerHTML = list.map(l => {
      const dev = getDevice(l.deviceCode);
      return `
        <tr>
          <td class="text-nowrap">${formatDateVN(l.date)}</td>
          <td class="fw-bold text-primary cursor-pointer" onclick="CMMS.openDeviceDetail('${esc(l.deviceCode)}')">${esc(l.deviceCode)}</td>
          <td>${dev ? esc(dev.name) : "<span class='text-muted'>(Đã xóa)</span>"}</td>
          <td><span class="badge bg-light text-dark border fs-xs">${esc(l.type)}</span></td>
          <td>${esc(l.content)}</td>
          <td>${esc(l.parts || "-")}</td>
          <td class="text-nowrap">${esc(l.technician || "-")}</td>
          <td class="text-nowrap">${l.downtimeHours || 0}h</td>
          <td class="text-end fw-semibold text-nowrap">${formatMoney(l.cost)}</td>
          <td>${statusPill(l.statusAfter)}</td>
        </tr>`;
    }).join("") + `
      <tr class="table-secondary fw-bold">
        <td colspan="7" class="text-end">Tổng cộng (${list.length} lượt):</td>
        <td>${totalDown.toFixed(1)}h</td>
        <td class="text-end text-primary">${formatMoney(totalCost)}</td>
        <td></td>
      </tr>`;
  }

  function openLogModal(preCode = "") {
    if (state.currentRole === "viewer") {
      showToast("Vai trò Người xem không thể ghi nhật ký bảo trì. Hãy dùng nút Báo hỏng.", "warning");
      return;
    }
    document.getElementById("fLogDev").innerHTML = state.devices.map(d => `<option value="${esc(d.code)}">${esc(d.code)} — ${esc(d.name)}</option>`).join("");
    document.getElementById("fLogTech").innerHTML = state.technicians.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join("");
    document.getElementById("logForm").reset();
    document.getElementById("fLogDate").value = todayISO();
    if (preCode) {
      document.getElementById("fLogDev").value = preCode;
      const d = getDevice(preCode);
      if (d) document.getElementById("fLogNext").value = addDaysISO(todayISO(), d.cycleDays || 90);
    }
    modals.log.show();
  }

  // -------------------- 10. REPORTS, KPI & AUDIT --------------------
  function computeKPIs() {
    const totalDown = state.logs.reduce((s, l) => s + (Number(l.downtimeHours) || 0), 0);
    const mttr = state.logs.length ? (totalDown / state.logs.length) : 0;

    const doneWOs = state.workOrders.filter(w => w.status === "completed");
    const onTime = doneWOs.filter(w => !w.completedDate || !w.dueDate || w.completedDate <= w.dueDate).length;
    const sla = doneWOs.length ? Math.round((onTime / doneWOs.length) * 100) : 100;

    const proactive = state.logs.filter(l => l.type === "Bảo trì định kỳ" || l.type === "Hiệu chuẩn").length;
    const pmRatio = state.logs.length ? Math.round((proactive / state.logs.length) * 100) : 0;

    const assetVal = state.devices.reduce((s, d) => s + (Number(d.purchasePrice) || 0), 0);
    const totalCost = state.logs.reduce((s, l) => s + (Number(l.cost) || 0), 0);

    return { mttr, sla, pmRatio, assetVal, totalCost, doneCount: doneWOs.length };
  }

  function renderReports() {
    const k = computeKPIs();
    document.getElementById("repMTTR").textContent = `${k.mttr.toFixed(1)} giờ`;
    document.getElementById("repSLA").textContent = `${k.sla}%`;
    document.getElementById("repPMRatio").textContent = `${k.pmRatio}%`;
    document.getElementById("repTotalAssetVal").textContent = formatMoney(k.assetVal);

    CMMSCharts.renderReports(state);

    document.getElementById("auditCountBadge").textContent = `${state.auditLogs.length} bản ghi`;
    document.getElementById("auditTableBody").innerHTML = state.auditLogs.map(a => `
      <tr>
        <td class="text-nowrap text-muted">${esc(a.time)}</td>
        <td class="fw-semibold">${esc(a.actor)}</td>
        <td><span class="badge bg-primary-subtle text-primary">${esc(a.action)}</span></td>
        <td><code>${esc(a.target)}</code></td>
        <td>${esc(a.detail)}</td>
      </tr>`).join("");
  }

  // -------------------- PRINT A4 REPORTS --------------------
  function printWorkOrderReport(woId) {
    const w = state.workOrders.find(x => x.id === woId);
    if (!w) return;
    const d = getDevice(w.deviceCode);
    const part = w.partCode ? getPart(w.partCode) : null;
    const partCost = part ? (Number(part.unitPrice) || 0) * (Number(w.partQty) || 0) : 0;
    const totalCost = (Number(w.laborCost) || 0) + partCost;

    document.getElementById("printMount").innerHTML = `
      <div class="report-sheet">
        <div class="report-header-flex">
          <div>
            <h3>${esc(state.settings.orgName)}</h3>
            <div style="font-size:12px;color:#475569;">${esc(state.settings.orgSub)}</div>
          </div>
          <div style="text-align:right;font-size:12px;">
            <div><strong>Mã phiếu:</strong> ${esc(w.id)}</div>
            <div>Ngày in: ${formatDateVN(todayISO())}</div>
          </div>
        </div>
        <h2 style="text-align:center;margin:16px 0;">BIÊN BẢN SỬA CHỮA / BẢO TRÌ THIẾT BỊ</h2>
        <table>
          <tr><th style="width:24%;">Thiết bị</th><td>${d ? `${esc(d.code)} — ${esc(d.name)}` : esc(w.deviceCode)}</td><th style="width:18%;">Serial</th><td>${esc(d?.serial || "-")}</td></tr>
          <tr><th>Vị trí đặt</th><td>${esc(d ? getLocationName(d.locationCode) : "-")}</td><th>Loại công việc</th><td>${esc(w.type)}</td></tr>
          <tr><th>Người báo cáo</th><td>${esc(w.reportedBy || "-")}</td><th>KTV phụ trách</th><td>${esc(w.assignedTo || "-")}</td></tr>
          <tr><th>Ngày tạo / Hạn</th><td>${formatDateVN(w.createdDate)} / ${formatDateVN(w.dueDate)}</td><th>Trạng thái</th><td>${esc(WO_STATUS_LABEL[w.status] || w.status)}</td></tr>
          <tr><th>Nội dung sự cố</th><td colspan="3">${esc(w.title)}<br/>${esc(w.description || "")}</td></tr>
          <tr><th>Kết quả xử lý</th><td colspan="3">${esc(w.resolution || "...........................................................")}</td></tr>
        </table>
        <table>
          <thead><tr><th>Hạng mục chi phí</th><th>Số lượng</th><th style="text-align:right;">Thành tiền</th></tr></thead>
          <tbody>
            <tr><td>Linh kiện: ${part ? esc(part.name) : "Không sử dụng"}</td><td>${part ? (w.partQty || 1) + " " + esc(part.unit) : "-"}</td><td style="text-align:right;">${formatMoney(partCost)}</td></tr>
            <tr><td>Nhân công kỹ thuật</td><td>1 lượt</td><td style="text-align:right;">${formatMoney(w.laborCost || 0)}</td></tr>
            <tr><th colspan="2" style="text-align:right;">TỔNG CHI PHÍ</th><th style="text-align:right;">${formatMoney(totalCost)}</th></tr>
          </tbody>
        </table>
        <div class="sign-grid">
          <div><strong>Người sử dụng / Báo cáo</strong><div class="sign-space"></div><div>(Ký & ghi rõ họ tên)</div></div>
          <div><strong>Kỹ thuật viên thực hiện</strong><div class="sign-space"></div><div>${esc(w.assignedTo || "")}</div></div>
          <div><strong>Trưởng đơn vị / Quản lý</strong><div class="sign-space"></div><div>(Xác nhận nghiệm thu)</div></div>
        </div>
      </div>`;
    setTimeout(() => window.print(), 180);
  }

  function printPurchaseRequisition() {
    const lowParts = state.spareParts.filter(p => p.stockQty <= p.minQty);
    if (!lowParts.length) {
      showToast("Tất cả linh kiện đều trên mức tối thiểu — chưa cần lập phiếu đề xuất nhập kho!", "success");
      return;
    }
    let grand = 0;
    const rows = lowParts.map((p, i) => {
      const suggest = Math.max(p.minQty * 2 - p.stockQty, 2);
      const est = suggest * (Number(p.unitPrice) || 0);
      grand += est;
      return `<tr><td>${i + 1}</td><td>${esc(p.code)}</td><td>${esc(p.name)}</td><td style="text-align:center;">${p.stockQty} / ${p.minQty}</td><td style="text-align:center;"><strong>${suggest}</strong> ${esc(p.unit)}</td><td style="text-align:right;">${formatMoney(p.unitPrice)}</td><td style="text-align:right;">${formatMoney(est)}</td></tr>`;
    }).join("");

    document.getElementById("printMount").innerHTML = `
      <div class="report-sheet">
        <div class="report-header-flex">
          <div><h3>${esc(state.settings.orgName)}</h3><div style="font-size:12px;">${esc(state.settings.orgSub)}</div></div>
          <div style="text-align:right;font-size:12px;"><div><strong>Số phiếu:</strong> PR-${todayISO().replace(/-/g, "")}</div><div>Ngày lập: ${formatDateVN(todayISO())}</div></div>
        </div>
        <h2 style="text-align:center;margin:16px 0;">PHIẾU ĐỀ XUẤT NHẬP KHO LINH KIỆN & VẬT TƯ</h2>
        <p style="font-size:13px;">Danh sách tự động trích xuất các mặt hàng tồn kho chạm hoặc dưới ngưỡng an toàn (Min Stock):</p>
        <table>
          <thead><tr><th>STT</th><th>Mã LK</th><th>Tên linh kiện / Vật tư</th><th>Tồn / Min</th><th>Đề xuất nhập</th><th style="text-align:right;">Đơn giá</th><th style="text-align:right;">Dự toán</th></tr></thead>
          <tbody>${rows}<tr><th colspan="6" style="text-align:right;">TỔNG DỰ TOÁN KINH PHÍ</th><th style="text-align:right;">${formatMoney(grand)}</th></tr></tbody>
        </table>
        <div class="sign-grid">
          <div><strong>Người đề xuất</strong><div class="sign-space"></div><div>${esc(getActorName())}</div></div>
          <div><strong>Phụ trách kho vật tư</strong><div class="sign-space"></div><div>(Ký & ghi rõ họ tên)</div></div>
          <div><strong>Lãnh đạo phê duyệt</strong><div class="sign-space"></div><div>(Ký & đóng dấu)</div></div>
        </div>
      </div>`;
    setTimeout(() => window.print(), 180);
  }

  function printExecutiveReport() {
    const k = computeKPIs();
    const ok = state.devices.filter(d => d.status === "Hoạt động tốt").length;
    const overdueDevs = state.devices.filter(d => d.status !== "Thanh lý" && d.nextMaintenance && diffDays(d.nextMaintenance) < 0);
    const rowsOver = overdueDevs.length ? overdueDevs.map(d => `<tr><td>${esc(d.code)}</td><td>${esc(d.name)}</td><td>${esc(getLocationName(d.locationCode))}</td><td>${formatDateVN(d.nextMaintenance)}</td><td>${esc(d.status)}</td></tr>`).join("") : `<tr><td colspan="5" style="text-align:center;">Không có thiết bị quá hạn.</td></tr>`;

    document.getElementById("printMount").innerHTML = `
      <div class="report-sheet">
        <div class="report-header-flex">
          <div><h3>${esc(state.settings.orgName)}</h3><div style="font-size:12px;">${esc(state.settings.orgSub)}</div></div>
          <div style="text-align:right;font-size:12px;"><div><strong>Báo cáo KPI Bảo trì</strong></div><div>Ngày xuất: ${formatDateVN(todayISO())}</div></div>
        </div>
        <h2 style="text-align:center;margin:14px 0;">BÁO CÁO TỔNG HỢP CÔNG TÁC QUẢN LÝ & BẢO TRÌ THIẾT BỊ</h2>
        <div class="print-kpi-grid">
          <div class="print-kpi-box"><div style="font-size:11px;">Tổng thiết bị</div><strong style="font-size:18px;">${state.devices.length}</strong><div style="font-size:10px;">${ok} hoạt động tốt</div></div>
          <div class="print-kpi-box"><div style="font-size:11px;">MTTR trung bình</div><strong style="font-size:18px;">${k.mttr.toFixed(1)}h</strong><div style="font-size:10px;">${state.logs.length} lượt ghi nhận</div></div>
          <div class="print-kpi-box"><div style="font-size:11px;">Tuân thủ SLA</div><strong style="font-size:18px;">${k.sla}%</strong><div style="font-size:10px;">Tỷ lệ PM: ${k.pmRatio}%</div></div>
          <div class="print-kpi-box"><div style="font-size:11px;">Tổng chi phí BT</div><strong style="font-size:15px;">${formatMoney(k.totalCost)}</strong><div style="font-size:10px;">Tài sản: ${formatMoney(k.assetVal)}</div></div>
        </div>
        <h4>1. Danh sách thiết bị quá hạn bảo trì (${overdueDevs.length})</h4>
        <table><thead><tr><th>Mã TB</th><th>Tên thiết bị</th><th>Vị trí</th><th>Hạn BT</th><th>Trạng thái</th></tr></thead><tbody>${rowsOver}</tbody></table>
        <div class="sign-grid">
          <div><strong>Người lập báo cáo</strong><div class="sign-space"></div><div>${esc(getActorName())}</div></div>
          <div><strong>Bộ phận Kỹ thuật</strong><div class="sign-space"></div><div>(Xác nhận số liệu)</div></div>
          <div><strong>Ban Giám đốc / Khoa</strong><div class="sign-space"></div><div>(Phê duyệt)</div></div>
        </div>
      </div>`;
    setTimeout(() => window.print(), 180);
  }

  // -------------------- CSV EXPORTS --------------------
  function exportDevicesCSV() {
    const headers = ["Mã TB", "Tên thiết bị", "Danh mục", "Hãng", "Model", "Serial", "Vị trí", "Người giữ", "Ngày mua", "Hạn BH", "Nguyên giá", "Điểm sức khỏe", "Trạng thái", "BT tiếp theo"];
    const rows = getFilteredDevices().map(d => {
      const hs = computeHealthScore(d);
      return [d.code, d.name, d.category, d.brand, d.model, d.serial, getLocationName(d.locationCode), d.custodian, d.purchaseDate, d.warrantyEnd, d.purchasePrice, hs.score, d.status, d.nextMaintenance];
    });
    const csv = "\uFEFF" + [headers, ...rows].map(r => r.map(csvCell).join(",")).join("\n");
    downloadBlob(csv, `danh_sach_thiet_bi_${todayISO()}.csv`, "text/csv;charset=utf-8;");
    showToast("Đã xuất file CSV danh sách thiết bị!", "success");
  }

  function exportInventoryCSV() {
    const headers = ["Mã LK", "Tên linh kiện", "Danh mục", "ĐVT", "Kệ kho", "Tồn kho", "Min", "Đơn giá", "Giá trị tồn"];
    const rows = state.spareParts.map(p => [p.code, p.name, p.category, p.unit, p.shelf, p.stockQty, p.minQty, p.unitPrice, p.stockQty * p.unitPrice]);
    const csv = "\uFEFF" + [headers, ...rows].map(r => r.map(csvCell).join(",")).join("\n");
    downloadBlob(csv, `ton_kho_linh_kien_${todayISO()}.csv`, "text/csv;charset=utf-8;");
    showToast("Đã xuất file CSV kho linh kiện!", "success");
  }

  function exportLogsCSV() {
    const headers = ["Ngày", "Mã TB", "Thiết bị", "Loại hình", "Nội dung", "Linh kiện", "KTV", "Downtime (h)", "Chi phí", "Trạng thái sau BT"];
    const rows = state.logs.map(l => [l.date, l.deviceCode, getDevice(l.deviceCode)?.name || "", l.type, l.content, l.parts, l.technician, l.downtimeHours, l.cost, l.statusAfter]);
    const csv = "\uFEFF" + [headers, ...rows].map(r => r.map(csvCell).join(",")).join("\n");
    downloadBlob(csv, `lich_su_bao_tri_${todayISO()}.csv`, "text/csv;charset=utf-8;");
    showToast("Đã xuất file CSV lịch sử bảo trì!", "success");
  }

  // -------------------- COMMAND PALETTE (CTRL + K) --------------------
  function renderCommandResults(query = "") {
    const q = query.trim().toLowerCase();
    const groups = [];

    const quickCmds = [
      { label: "Báo hỏng / Tạo phiếu công việc mới", icon: "bi-exclamation-octagon text-danger", hint: "Thao tác", run: () => openWorkOrderModal() },
      { label: "Chuyển đổi chế độ Sáng / Tối", icon: "bi-moon-stars text-info", hint: "Giao diện", run: () => { applyTheme(state.settings.theme === "dark" ? "light" : "dark"); saveState(); refreshSection(currentSection); } },
      { label: "Mở Quét mã QR & Xưởng in tem", icon: "bi-qr-code-scan text-primary", hint: "Trang", run: () => switchSection("qr") },
      { label: "Mở Bảng Kanban Phiếu công việc", icon: "bi-kanban text-primary", hint: "Trang", run: () => switchSection("workorders") },
      { label: "Sinh phiếu bảo trì định kỳ (PM) tự động", icon: "bi-magic text-success", hint: "Tự động", run: () => autoGeneratePMTickets() },
      { label: "In Phiếu đề xuất nhập kho (PR)", icon: "bi-file-earmark-text text-warning", hint: "In A4", run: () => printPurchaseRequisition() },
      { label: "In Báo cáo KPI tổng hợp A4", icon: "bi-printer text-primary", hint: "In A4", run: () => printExecutiveReport() }
    ].filter(c => !q || c.label.toLowerCase().includes(q));
    if (quickCmds.length) groups.push({ title: "Thao tác & Điều hướng nhanh", items: quickCmds });

    const devItems = state.devices
      .filter(d => !q || d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q) || (d.serial || "").toLowerCase().includes(q))
      .slice(0, 6)
      .map(d => ({ label: `${d.code} — ${d.name}`, icon: categoryIcon(d.category) + " text-primary", hint: getLocationName(d.locationCode), run: () => openDeviceDetail(d.code) }));
    if (devItems.length) groups.push({ title: "Thiết bị", items: devItems });

    const woItems = state.workOrders
      .filter(w => !q || w.id.toLowerCase().includes(q) || w.title.toLowerCase().includes(q) || w.deviceCode.toLowerCase().includes(q))
      .slice(0, 4)
      .map(w => ({ label: `${w.id}: ${w.title}`, icon: "bi-wrench-adjustable text-warning", hint: WO_STATUS_LABEL[w.status], run: () => openWorkOrderModal(w.id) }));
    if (woItems.length) groups.push({ title: "Phiếu công việc", items: woItems });

    const partItems = state.spareParts
      .filter(p => !q || p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
      .slice(0, 4)
      .map(p => ({ label: `${p.code} — ${p.name}`, icon: "bi-box-seam text-success", hint: `Tồn: ${p.stockQty} ${p.unit}`, run: () => switchSection("inventory") }));
    if (partItems.length) groups.push({ title: "Linh kiện kho", items: partItems });

    const flat = [];
    const container = document.getElementById("cmdResults");
    if (!groups.length) {
      container.innerHTML = `<div class="text-center text-muted py-4 small">Không tìm thấy kết quả cho "<strong>${esc(query)}</strong>"</div>`;
      return;
    }

    container.innerHTML = groups.map(g => {
      const itemsHtml = g.items.map(it => {
        const idx = flat.push(it) - 1;
        return `
          <div class="cmd-item" data-cmd-idx="${idx}">
            <div class="d-flex align-items-center gap-2 text-truncate"><i class="bi ${it.icon}"></i><span class="small fw-medium text-truncate">${esc(it.label)}</span></div>
            <span class="badge bg-light text-muted border fs-xs flex-shrink-0 ms-2">${esc(it.hint)}</span>
          </div>`;
      }).join("");
      return `<div class="cmd-group-label">${esc(g.title)}</div>${itemsHtml}`;
    }).join("");

    container.querySelectorAll(".cmd-item").forEach(el => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.cmdIdx);
        modals.cmd.hide();
        flat[idx].run();
      });
    });
  }

  function openCmdPalette() {
    document.getElementById("cmdInput").value = "";
    renderCommandResults("");
    modals.cmd.show();
    setTimeout(() => document.getElementById("cmdInput").focus(), 200);
  }

  // -------------------- Image Resize Helper --------------------
  function handleDeviceImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const maxW = 480;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        pendingImageData = canvas.toDataURL("image/jpeg", 0.72);
        document.getElementById("fDevImgPreview").innerHTML = `<img src="${pendingImageData}" class="rounded border mt-1" style="max-height:58px;" /> <span class="text-success">Đã tối ưu ảnh</span>`;
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // -------------------- Hash Deep Linking --------------------
  function handleHashRoute() {
    const hash = window.location.hash || "";
    const devMatch = hash.match(/device=([A-Za-z0-9_-]+)/i);
    if (devMatch) {
      const code = decodeURIComponent(devMatch[1]);
      if (getDevice(code)) {
        switchSection("devices");
        setTimeout(() => openDeviceDetail(code), 150);
        return;
      }
    }
    const clean = hash.replace(/^#/, "");
    if (SECTION_META[clean]) switchSection(clean);
  }

  // -------------------- Event Binding --------------------
  function bindEvents() {
    // Sidebar nav
    document.querySelectorAll("#sidebarNav .nav-link").forEach(link => {
      link.addEventListener("click", e => {
        e.preventDefault();
        switchSection(link.dataset.section);
      });
    });
    document.querySelectorAll("[data-section-jump]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.preventDefault();
        switchSection(btn.dataset.sectionJump);
      });
    });

    // Sidebar toggle (desktop collapse vs mobile drawer)
    document.getElementById("btnToggleSidebar").addEventListener("click", () => {
      const sb = document.getElementById("sidebar");
      const ov = document.getElementById("sidebarOverlay");
      if (window.innerWidth < 992) {
        sb.classList.toggle("show");
        ov.classList.toggle("show");
      } else {
        sb.classList.toggle("collapsed");
      }
    });
    document.getElementById("sidebarOverlay").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("show");
      document.getElementById("sidebarOverlay").classList.remove("show");
    });

    // Theme & Role & Guide & Cmd
    document.getElementById("btnThemeToggle").addEventListener("click", () => {
      applyTheme(state.settings.theme === "dark" ? "light" : "dark");
      saveState();
      if (currentSection === "dashboard") CMMSCharts.renderDashboard(state);
      if (currentSection === "reports") CMMSCharts.renderReports(state);
    });
    const roleSwitcher = document.getElementById("roleSwitcher");
    if (roleSwitcher) roleSwitcher.addEventListener("change", e => {
      state.currentRole = e.target.value;
      saveState();
      applyRolePermissions();
      refreshAllVisible();
    });
    document.getElementById("btnOpenGuide").addEventListener("click", () => modals.guide.show());
    document.getElementById("btnOpenCmd").addEventListener("click", openCmdPalette);
    document.getElementById("cmdInput").addEventListener("input", e => renderCommandResults(e.target.value));
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCmdPalette();
      }
    });

    // Topbar Quick Buttons
    document.getElementById("btnQuickReportIssue").addEventListener("click", () => openWorkOrderModal());
    document.getElementById("btnQuickAddDevice").addEventListener("click", () => openDeviceModal());

    // Devices controls
    document.getElementById("btnAddDeviceInPage").addEventListener("click", () => openDeviceModal());
    document.getElementById("devSearch").addEventListener("input", renderDevices);
    document.getElementById("devFilterCat").addEventListener("change", renderDevices);
    document.getElementById("devFilterLoc").addEventListener("change", renderDevices);
    document.getElementById("devFilterStatus").addEventListener("change", renderDevices);
    document.getElementById("btnViewTable").addEventListener("click", () => { devViewMode = "table"; renderDevices(); });
    document.getElementById("btnViewGrid").addEventListener("click", () => { devViewMode = "grid"; renderDevices(); });
    document.getElementById("btnExportDevicesCSV").addEventListener("click", exportDevicesCSV);
    document.getElementById("checkAllDevices").addEventListener("change", e => {
      getFilteredDevices().forEach(d => {
        if (e.target.checked) selectedDeviceCodes.add(d.code);
        else selectedDeviceCodes.delete(d.code);
      });
      renderDevices();
    });
    document.getElementById("btnPrintSelectedQR").addEventListener("click", () => printLabels([...selectedDeviceCodes]));
    document.getElementById("fDevImage").addEventListener("change", e => handleDeviceImageFile(e.target.files[0]));

    // Device Form Submit
    document.getElementById("deviceForm").addEventListener("submit", e => {
      e.preventDefault();
      const orig = document.getElementById("editDevOriginalCode").value;
      const code = document.getElementById("fDevCode").value.trim().toUpperCase();
      const existing = orig ? getDevice(orig) : null;
      const cat = document.getElementById("fDevCat").value;
      const payload = {
        code,
        name: document.getElementById("fDevName").value.trim(),
        category: cat,
        brand: document.getElementById("fDevBrand").value.trim(),
        model: document.getElementById("fDevModel").value.trim(),
        serial: document.getElementById("fDevSerial").value.trim(),
        locationCode: document.getElementById("fDevLoc").value,
        vendorCode: document.getElementById("fDevVendor").value,
        custodian: document.getElementById("fDevCustodian").value.trim(),
        purchaseDate: document.getElementById("fDevPurchase").value,
        warrantyEnd: document.getElementById("fDevWarranty").value,
        purchasePrice: Number(document.getElementById("fDevPrice").value) || 0,
        cycleDays: Number(document.getElementById("fDevCycle").value) || 90,
        lastMaintenance: existing?.lastMaintenance || todayISO(),
        nextMaintenance: document.getElementById("fDevNextMnt").value,
        criticality: document.getElementById("fDevCrit").value,
        status: document.getElementById("fDevStatus").value,
        specs: document.getElementById("fDevSpecs").value.trim(),
        notes: document.getElementById("fDevNotes").value.trim(),
        imageData: pendingImageData,
        checklist: existing?.checklist || (CHECKLIST_TEMPLATES[cat] || ["Kiểm tra tổng thể"]).map(t => ({ task: t, done: false }))
      };

      if (orig) {
        const idx = state.devices.findIndex(d => d.code === orig);
        if (idx !== -1) state.devices[idx] = payload;
        addAudit("Cập nhật TB", orig, `Cập nhật hồ sơ ${payload.name}`);
        showToast(`Đã cập nhật thiết bị ${orig}.`, "success");
      } else {
        if (getDevice(code)) {
          showToast(`Mã thiết bị "${code}" đã tồn tại!`, "danger");
          return;
        }
        state.devices.push(payload);
        labelSelectedCodes.add(code);
        addAudit("Thêm thiết bị", code, `Thêm mới ${payload.name}`);
        showToast(`Đã thêm thiết bị mới ${code}.`, "success");
      }
      saveState();
      modals.device.hide();
      refreshAllVisible();
    });

    // Detail Modal footer buttons
    document.getElementById("detBtnReport").addEventListener("click", () => {
      modals.deviceDetail.hide();
      openWorkOrderModal("", currentDetailCode);
    });
    document.getElementById("detBtnPrintSingleQR").addEventListener("click", () => printLabels([currentDetailCode]));
    document.getElementById("detBtnEdit").addEventListener("click", () => {
      modals.deviceDetail.hide();
      openDeviceModal(currentDetailCode);
    });
    document.getElementById("detBtnMaintain").addEventListener("click", () => {
      modals.deviceDetail.hide();
      openLogModal(currentDetailCode);
    });

    // Work Orders controls + Kanban Drop Zones
    document.getElementById("btnCreateWO").addEventListener("click", () => openWorkOrderModal());
    document.getElementById("btnAutoGeneratePM").addEventListener("click", autoGeneratePMTickets);
    document.getElementById("woFilterPriority").addEventListener("change", renderWorkOrders);
    document.getElementById("woFilterType").addEventListener("change", renderWorkOrders);
    document.getElementById("btnWOKanbanView").addEventListener("click", () => { woViewMode = "kanban"; renderWorkOrders(); });
    document.getElementById("btnWOListView").addEventListener("click", () => { woViewMode = "list"; renderWorkOrders(); });

    document.querySelectorAll(".kanban-col").forEach(col => {
      col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("drag-over"); });
      col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
      col.addEventListener("drop", e => {
        e.preventDefault();
        col.classList.remove("drag-over");
        const woId = e.dataTransfer.getData("text/plain");
        moveWorkOrderStatus(woId, col.dataset.status);
      });
    });

    document.getElementById("woForm").addEventListener("submit", e => {
      e.preventDefault();
      const editId = document.getElementById("editWOId").value;
      const newStatus = document.getElementById("fWOStatus").value;
      const data = {
        deviceCode: document.getElementById("fWODev").value,
        title: document.getElementById("fWOTitle").value.trim(),
        type: document.getElementById("fWOType").value,
        priority: document.getElementById("fWOPri").value,
        status: newStatus,
        dueDate: document.getElementById("fWODue").value,
        reportedBy: document.getElementById("fWOReporter").value.trim(),
        assignedTo: document.getElementById("fWOAssign").value,
        laborCost: Number(document.getElementById("fWOLabor").value) || 0,
        partCode: document.getElementById("fWOPart").value,
        partQty: Number(document.getElementById("fWOPartQty").value) || 0,
        description: document.getElementById("fWODesc").value.trim(),
        resolution: document.getElementById("fWORes").value.trim()
      };

      if (editId) {
        const w = state.workOrders.find(x => x.id === editId);
        if (w) {
          const prev = w.status;
          Object.assign(w, data);
          if (newStatus === "completed" && prev !== "completed") completeWorkOrderEffects(w);
          addAudit("Cập nhật phiếu", editId, `${data.title} (${WO_STATUS_LABEL[newStatus]})`);
          showToast(`Đã cập nhật phiếu ${editId}.`, "success");
        }
      } else {
        const id = `WO-2026-${String(state.workOrders.length + 1).padStart(3, "0")}`;
        const created = { id, ...data, createdDate: todayISO(), completedDate: "", partDeducted: false };
        state.workOrders.unshift(created);
        if (newStatus === "completed") completeWorkOrderEffects(created);
        else {
          const dev = getDevice(data.deviceCode);
          if (dev && data.type === "Sửa chữa sự cố" && data.priority === "Khẩn cấp") dev.status = "Hư hỏng";
        }
        addAudit("Báo hỏng / Tạo phiếu", id, `${data.deviceCode}: ${data.title}`);
        showToast(`Đã tạo phiếu công việc ${id}.`, "success");
      }
      saveState();
      modals.wo.hide();
      refreshAllVisible();
    });

    // Calendar nav
    document.getElementById("btnCalPrev").addEventListener("click", () => {
      calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } renderCalendar();
    });
    document.getElementById("btnCalNext").addEventListener("click", () => {
      calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } renderCalendar();
    });
    document.getElementById("btnCalToday").addEventListener("click", () => {
      const now = new Date(); calYear = now.getFullYear(); calMonth = now.getMonth(); renderCalendar();
    });

    // QR & Label Studio
    document.getElementById("btnStartCamera").addEventListener("click", startCameraScan);
    document.getElementById("btnStopCamera").addEventListener("click", stopCameraScan);
    document.getElementById("qrImageFile").addEventListener("change", e => handleQRImageUpload(e.target.files[0]));
    document.getElementById("btnQrManualLookup").addEventListener("click", () => lookupQR(document.getElementById("qrManualInput").value));
    document.getElementById("qrManualInput").addEventListener("keydown", e => { if (e.key === "Enter") lookupQR(e.target.value); });

    document.getElementById("tabBtnLabelStudio").addEventListener("shown.bs.tab", drawLabelGridPreview);
    ["labelSizeSelect", "lblShowOrg", "lblShowLoc", "lblShowSerial"].forEach(id => {
      document.getElementById(id).addEventListener("change", drawLabelGridPreview);
    });
    document.getElementById("btnLabelSelectAll").addEventListener("click", () => {
      if (labelSelectedCodes.size === state.devices.length) labelSelectedCodes.clear();
      else state.devices.forEach(d => labelSelectedCodes.add(d.code));
      renderLabelStudio();
    });
    document.getElementById("btnPrintAllLabels").addEventListener("click", () => printLabels([...labelSelectedCodes]));

    // Inventory
    document.getElementById("invSearch").addEventListener("input", renderInventory);
    document.getElementById("btnAddPart").addEventListener("click", () => openPartModal());
    document.getElementById("btnExportInvCSV").addEventListener("click", exportInventoryCSV);
    document.getElementById("btnPrintPR").addEventListener("click", printPurchaseRequisition);
    document.getElementById("partForm").addEventListener("submit", e => {
      e.preventDefault();
      const orig = document.getElementById("editPartOriginalCode").value;
      const code = document.getElementById("fPartCode").value.trim().toUpperCase();
      const payload = {
        code,
        name: document.getElementById("fPartName").value.trim(),
        category: document.getElementById("fPartCat").value.trim(),
        unit: document.getElementById("fPartUnit").value.trim(),
        shelf: document.getElementById("fPartShelf").value.trim(),
        stockQty: Number(document.getElementById("fPartQty").value) || 0,
        minQty: Number(document.getElementById("fPartMin").value) || 1,
        unitPrice: Number(document.getElementById("fPartPrice").value) || 0
      };
      if (orig) {
        const idx = state.spareParts.findIndex(p => p.code === orig);
        if (idx !== -1) state.spareParts[idx] = { ...state.spareParts[idx], ...payload };
        addAudit("Cập nhật kho", orig, `Cập nhật linh kiện ${payload.name}`);
      } else {
        if (getPart(code)) { showToast(`Mã linh kiện "${code}" đã tồn tại!`, "danger"); return; }
        state.spareParts.push(payload);
        addAudit("Thêm linh kiện", code, `Thêm ${payload.name} (tồn đầu: ${payload.stockQty})`);
      }
      saveState();
      modals.part.hide();
      refreshAllVisible();
      showToast(`Đã lưu linh kiện ${code}.`, "success");
    });

    // Locations & Vendors
    document.getElementById("btnAddLocation").addEventListener("click", () => { document.getElementById("locForm").reset(); modals.loc.show(); });
    document.getElementById("locForm").addEventListener("submit", e => {
      e.preventDefault();
      const code = document.getElementById("fLocCode").value.trim().toUpperCase();
      if (state.locations.some(l => l.code === code)) { showToast("Mã phòng đã tồn tại!", "danger"); return; }
      const item = {
        code,
        name: document.getElementById("fLocName").value.trim(),
        building: document.getElementById("fLocBuild").value.trim(),
        floor: document.getElementById("fLocFloor").value.trim(),
        manager: document.getElementById("fLocMgr").value.trim(),
        phone: document.getElementById("fLocPhone").value.trim()
      };
      state.locations.push(item);
      addAudit("Thêm phòng", code, item.name);
      saveState();
      modals.loc.hide();
      refreshAllVisible();
      showToast(`Đã thêm phòng ${item.name}.`, "success");
    });

    document.getElementById("btnAddVendor").addEventListener("click", () => { document.getElementById("vendorForm").reset(); modals.vendor.show(); });
    document.getElementById("vendorForm").addEventListener("submit", e => {
      e.preventDefault();
      const code = document.getElementById("fVenCode").value.trim().toUpperCase();
      if (state.vendors.some(v => v.code === code)) { showToast("Mã NCC đã tồn tại!", "danger"); return; }
      const item = {
        code,
        name: document.getElementById("fVenName").value.trim(),
        specialty: document.getElementById("fVenSpec").value.trim(),
        contact: document.getElementById("fVenContact").value.trim(),
        phone: document.getElementById("fVenPhone").value.trim(),
        email: document.getElementById("fVenEmail").value.trim(),
        slaHours: Number(document.getElementById("fVenSLA").value) || 24
      };
      state.vendors.push(item);
      addAudit("Thêm NCC", code, item.name);
      saveState();
      modals.vendor.hide();
      refreshAllVisible();
      showToast(`Đã thêm đối tác ${item.name}.`, "success");
    });

    // Maintenance Logs
    document.getElementById("logSearch").addEventListener("input", renderLogs);
    document.getElementById("logTypeFilter").addEventListener("change", renderLogs);
    document.getElementById("btnAddLog").addEventListener("click", () => openLogModal());
    document.getElementById("btnExportLogsCSV").addEventListener("click", exportLogsCSV);
    document.getElementById("logForm").addEventListener("submit", e => {
      e.preventDefault();
      const code = document.getElementById("fLogDev").value;
      const statusAfter = document.getElementById("fLogStatus").value;
      const nextDate = document.getElementById("fLogNext").value;
      const entry = {
        id: Date.now(),
        deviceCode: code,
        date: document.getElementById("fLogDate").value,
        type: document.getElementById("fLogType").value,
        content: document.getElementById("fLogContent").value.trim(),
        parts: document.getElementById("fLogParts").value.trim() || "Không",
        technician: document.getElementById("fLogTech").value,
        downtimeHours: Number(document.getElementById("fLogDown").value) || 0,
        cost: Number(document.getElementById("fLogCost").value) || 0,
        statusAfter
      };
      state.logs.unshift(entry);
      const d = getDevice(code);
      if (d) {
        d.status = statusAfter;
        d.lastMaintenance = entry.date;
        if (nextDate) d.nextMaintenance = nextDate;
      }
      addAudit("Ghi bảo trì", code, `${entry.type}: ${entry.content}`);
      saveState();
      modals.log.hide();
      refreshAllVisible();
      showToast(`Đã lưu nhật ký bảo trì cho ${code}.`, "success");
    });

    // Reports & Settings & Backup
    document.getElementById("btnPrintExecReport").addEventListener("click", printExecutiveReport);
    document.getElementById("settingsForm").addEventListener("submit", e => {
      e.preventDefault();
      state.settings.orgName = document.getElementById("setOrgName").value.trim() || state.settings.orgName;
      state.settings.orgSub = document.getElementById("setOrgSub").value.trim() || state.settings.orgSub;
      state.settings.apiMode = document.getElementById("setApiMode").value;
      addAudit("Cài đặt", "Hệ thống", `Đổi tên đơn vị / cấu hình (${state.settings.apiMode})`);
      saveState();
      applySettings();
      showToast("Đã lưu cài đặt hệ thống!", "success");
    });
    document.getElementById("btnBackupJSON").addEventListener("click", () => {
      downloadBlob(JSON.stringify(state, null, 2), `backup_qr_cmms_${todayISO()}.json`, "application/json");
      showToast("Đã tải file sao lưu JSON!", "success");
    });
    document.getElementById("restoreJsonInput").addEventListener("change", e => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = ev => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!Array.isArray(parsed.devices)) throw new Error("Cấu trúc file không hợp lệ");
          state = parsed;
          saveState();
          applyTheme(state.settings?.theme || "light");
          applySettings();
          applyRolePermissions();
          refreshAllVisible();
          showToast("Đã phục hồi dữ liệu từ file sao lưu JSON!", "success");
        } catch (err) {
          showToast("File JSON không hợp lệ: " + err.message, "danger");
        }
      };
      r.readAsText(f);
      e.target.value = "";
    });
    document.getElementById("btnResetAllData").addEventListener("click", () => {
      if (!confirm("Khôi phục toàn bộ dữ liệu mẫu ban đầu? Mọi thay đổi hiện tại sẽ được đặt lại.")) return;
      localStorage.removeItem(CMMS_STORAGE_KEY);
      loadState();
      labelSelectedCodes = new Set(state.devices.slice(0, 6).map(d => d.code));
      selectedDeviceCodes.clear();
      applyTheme(state.settings.theme);
      applySettings();
      applyRolePermissions();
      switchSection("dashboard");
      showToast("Đã khôi phục toàn bộ dữ liệu mẫu Pro v2!", "success");
    });

    window.addEventListener("hashchange", handleHashRoute);
  }

  // -------------------- Init --------------------
  document.addEventListener("DOMContentLoaded", () => {
    loadState();

    // Initialize modals
    modals.device = new bootstrap.Modal(document.getElementById("deviceModal"));
    modals.deviceDetail = new bootstrap.Modal(document.getElementById("deviceDetailModal"));
    modals.wo = new bootstrap.Modal(document.getElementById("woModal"));
    modals.log = new bootstrap.Modal(document.getElementById("logModal"));
    modals.part = new bootstrap.Modal(document.getElementById("partModal"));
    modals.loc = new bootstrap.Modal(document.getElementById("locModal"));
    modals.vendor = new bootstrap.Modal(document.getElementById("vendorModal"));
    modals.cmd = new bootstrap.Modal(document.getElementById("cmdModal"));
    modals.guide = new bootstrap.Modal(document.getElementById("guideModal"));

    // Preselect first 6 devices for label studio preview
    labelSelectedCodes = new Set(state.devices.slice(0, 6).map(d => d.code));

    applyTheme(state.settings.theme || "light");
    applySettings();
    applyRolePermissions();
    updateClock();
    setInterval(updateClock, 15000);

    bindEvents();
    updateSidebarBadgesAndAlerts();
    renderDashboard();
    handleHashRoute();
  });

  // Expose minimal public API for inline handlers
  window.CMMS = {
    setRole(role) {
      if (role !== "admin" && role !== "technician") return;
      state.currentRole = role;
      saveState();
      applyRolePermissions();
      refreshAllVisible();
    },
    openDeviceDetail,
    openDeviceModal,
    deleteDevice,
    openWorkOrderModal,
    openLogModal,
    openPartModal,
    adjustStock,
    lookupQR,
    downloadQRAsPNG,
    printLabels,
    printWorkOrderReport,
    jumpToDevicesByLocation
  };
})();
