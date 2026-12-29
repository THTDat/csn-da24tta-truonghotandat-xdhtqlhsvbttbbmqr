/* ============================================================
   QR-CMMS Pro v2 — Chart.js Visualization Manager
   Tương thích tự động Light / Dark Mode
   ============================================================ */

const CMMSCharts = {
  instances: {},

  destroy(id) {
    if (this.instances[id]) {
      this.instances[id].destroy();
      delete this.instances[id];
    }
  },

  palette() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      text: isDark ? "#cbd5e1" : "#334155",
      muted: isDark ? "#94a3b8" : "#64748b",
      grid: isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)",
      surface: isDark ? "#131c31" : "#ffffff"
    };
  },

  renderDashboard(state) {
    if (typeof Chart === "undefined") return;
    const pal = this.palette();
    Chart.defaults.color = pal.text;
    Chart.defaults.font.family = '"Inter", "Segoe UI", sans-serif';

    // 1. Trạng thái thiết bị (Doughnut)
    const statusOrder = ["Hoạt động tốt", "Đang bảo trì", "Chờ linh kiện", "Hư hỏng", "Thanh lý"];
    const statusColors = ["#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#64748b"];
    const statusCounts = statusOrder.map(st => state.devices.filter(d => d.status === st).length);

    this.destroy("statusChart");
    const c1 = document.getElementById("statusChart");
    if (c1) {
      this.instances["statusChart"] = new Chart(c1.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: statusOrder,
          datasets: [{
            data: statusCounts,
            backgroundColor: statusColors,
            borderWidth: 3,
            borderColor: pal.surface,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "66%",
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, padding: 12, color: pal.text } }
          }
        }
      });
    }

    // 2. Chi phí & lượt bảo trì theo tháng (Bar + Line combo)
    const monthlyCost = {};
    const monthlyCount = {};
    state.logs.forEach(l => {
      const m = (l.date || "").slice(0, 7);
      if (!m) return;
      monthlyCost[m] = (monthlyCost[m] || 0) + (Number(l.cost) || 0);
      monthlyCount[m] = (monthlyCount[m] || 0) + 1;
    });
    const months = Object.keys(monthlyCost).sort();
    const costVals = months.map(m => Math.round(monthlyCost[m] / 1000)); // Nghìn VNĐ
    const countVals = months.map(m => monthlyCount[m]);
    const monthLabels = months.map(m => {
      const [y, mo] = m.split("-");
      return `T${mo}/${y.slice(2)}`;
    });

    this.destroy("costTrendChart");
    const c2 = document.getElementById("costTrendChart");
    if (c2) {
      this.instances["costTrendChart"] = new Chart(c2.getContext("2d"), {
        type: "bar",
        data: {
          labels: monthLabels,
          datasets: [
            {
              type: "bar",
              label: "Chi phí (nghìn ₫)",
              data: costVals,
              backgroundColor: "rgba(37, 99, 235, 0.78)",
              borderRadius: 6,
              yAxisID: "yCost"
            },
            {
              type: "line",
              label: "Số lượt bảo trì",
              data: countVals,
              borderColor: "#06b6d4",
              backgroundColor: "#06b6d4",
              borderWidth: 2.5,
              tension: 0.35,
              pointRadius: 4,
              yAxisID: "yCount"
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          scales: {
            x: { grid: { display: false }, ticks: { color: pal.muted } },
            yCost: {
              type: "linear",
              position: "left",
              beginAtZero: true,
              grid: { color: pal.grid },
              ticks: { color: pal.muted, callback: v => v.toLocaleString("vi-VN") + "k" }
            },
            yCount: {
              type: "linear",
              position: "right",
              beginAtZero: true,
              grid: { drawOnChartArea: false },
              ticks: { stepSize: 1, color: pal.muted }
            }
          },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, color: pal.text } }
          }
        }
      });
    }

    // 3. Phân bố thiết bị theo Phòng ban (Horizontal Bar)
    const locMap = {};
    state.locations.forEach(l => { locMap[l.code] = l.name; });
    const locCounts = {};
    state.devices.forEach(d => {
      const name = locMap[d.locationCode] || d.locationCode || "Khác";
      locCounts[name] = (locCounts[name] || 0) + 1;
    });
    const locEntries = Object.entries(locCounts).sort((a, b) => b[1] - a[1]);

    this.destroy("locationChart");
    const c3 = document.getElementById("locationChart");
    if (c3) {
      this.instances["locationChart"] = new Chart(c3.getContext("2d"), {
        type: "bar",
        data: {
          labels: locEntries.map(e => e[0]),
          datasets: [{
            label: "Số thiết bị",
            data: locEntries.map(e => e[1]),
            backgroundColor: ["#2563eb", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#64748b"],
            borderRadius: 6
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { beginAtZero: true, ticks: { stepSize: 1, color: pal.muted }, grid: { color: pal.grid } },
            y: { grid: { display: false }, ticks: { color: pal.text } }
          },
          plugins: { legend: { display: false } }
        }
      });
    }

    // 4. Tỷ lệ loại bảo trì (PM vs CM vs Hiệu chuẩn vs Nâng cấp)
    const typeCounts = {};
    state.logs.forEach(l => {
      const t = l.type || "Khác";
      typeCounts[t] = (typeCounts[t] || 0) + 1;
    });
    const tLabels = Object.keys(typeCounts);
    const tVals = tLabels.map(k => typeCounts[k]);

    this.destroy("typeChart");
    const c4 = document.getElementById("typeChart");
    if (c4) {
      this.instances["typeChart"] = new Chart(c4.getContext("2d"), {
        type: "polarArea",
        data: {
          labels: tLabels,
          datasets: [{
            data: tVals,
            backgroundColor: [
              "rgba(16, 185, 129, 0.72)",
              "rgba(239, 68, 68, 0.72)",
              "rgba(139, 92, 246, 0.72)",
              "rgba(37, 99, 235, 0.72)",
              "rgba(245, 158, 11, 0.72)"
            ],
            borderColor: pal.surface,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            r: {
              grid: { color: pal.grid },
              ticks: { display: false, stepSize: 1 }
            }
          },
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12, color: pal.text } }
          }
        }
      });
    }
  },

  renderReports(state) {
    if (typeof Chart === "undefined") return;
    const pal = this.palette();

    // Top thiết bị tốn chi phí bảo trì
    const costByDev = {};
    state.logs.forEach(l => {
      costByDev[l.deviceCode] = (costByDev[l.deviceCode] || 0) + (Number(l.cost) || 0);
    });
    const top = Object.entries(costByDev).sort((a, b) => b[1] - a[1]).slice(0, 6);

    this.destroy("topCostChart");
    const canvas = document.getElementById("topCostChart");
    if (canvas) {
      this.instances["topCostChart"] = new Chart(canvas.getContext("2d"), {
        type: "bar",
        data: {
          labels: top.map(([code]) => {
            const d = state.devices.find(x => x.code === code);
            return d ? `${code} (${d.name.slice(0, 16)}...)` : code;
          }),
          datasets: [{
            label: "Tổng chi phí (₫)",
            data: top.map(([, val]) => val),
            backgroundColor: "rgba(239, 68, 68, 0.78)",
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { grid: { display: false }, ticks: { color: pal.muted } },
            y: {
              beginAtZero: true,
              grid: { color: pal.grid },
              ticks: { color: pal.muted, callback: v => v.toLocaleString("vi-VN") + "₫" }
            }
          },
          plugins: { legend: { display: false } }
        }
      });
    }
  }
};
