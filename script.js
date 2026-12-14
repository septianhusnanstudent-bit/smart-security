// =====================================
// 1. KONFIGURASI SUPABASE
// =====================================
const SUPABASE_URL = "https://ndkrniorytrjexnyvynd.supabase.co";
const SUPABASE_KEY = "sb_publishable_bqAC_LBMHuTm3mKgF7THAw_W7kz7JGu";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// =====================================
// 2. NAVIGASI ANTARHALAMAN
// =====================================
const pageInfo = {
    dashboard: {
        title: "Security Dashboard",
        description: "Ringkasan kondisi sistem keamanan."
    },
    monitoring: {
        title: "Live Monitoring",
        description: "Pemantauan detail sensor secara berkala."
    },
    logs: {
        title: "Security Logs",
        description: "Riwayat aktivitas yang tersimpan di database."
    }
};

function bukaHalaman(namaHalaman) {
    document.getElementById("landingPage").hidden = true;
    document.getElementById("appShell").hidden = false;
    document.querySelectorAll(".page-section").forEach(section => {
        const aktif = section.id === `page-${namaHalaman}`;
        section.hidden = !aktif;
        section.classList.toggle("active", aktif);
    });

    document.querySelectorAll(".nav-link[data-page]").forEach(tombol => {
        tombol.classList.toggle("active", tombol.dataset.page === namaHalaman);
    });
    document.querySelectorAll(".nav-link[data-home]").forEach(tombol => tombol.classList.remove("active"));

    document.getElementById("pageTitle").textContent = pageInfo[namaHalaman].title;
    document.getElementById("pageDescription").textContent = pageInfo[namaHalaman].description;

    // Chart.js perlu resize saat grafik sebelumnya berada di halaman tersembunyi.
    requestAnimationFrame(() => {
        if (activityChart) activityChart.resize();
        if (monitorChart) monitorChart.resize();
        if (eventChart) eventChart.resize();
    });
}

document.querySelectorAll(".nav-link[data-page]").forEach(tombol => {
    tombol.addEventListener("click", () => bukaHalaman(tombol.dataset.page));
});

function tampilkanHome() {
    document.querySelectorAll(".nav-link").forEach(tombol => tombol.classList.remove("active"));
    bukaLandingPage("home");
}

document.querySelectorAll("[data-home]").forEach(tombol => tombol.addEventListener("click", tampilkanHome));
["navDashboardButton", "heroDashboardButton", "componentsDashboardButton", "bottomDashboardButton"].forEach(id => {
    document.getElementById(id).addEventListener("click", () => bukaHalaman("dashboard"));
});


// =====================================
// 2A. NAVIGASI LANDING PAGE (SMOOTH SCROLL)
// =====================================
const landingTargets = {
    home: "landing-home",
    about: "landing-about",
    components: "landing-components"
};

function bukaLandingPage(namaHalaman) {
    const target = document.getElementById(landingTargets[namaHalaman] || "landing-home");
    if (!target) return;
    document.getElementById("landingPage").hidden = false;
    document.getElementById("appShell").hidden = true;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    document.querySelectorAll(".landing-nav-link").forEach(tombol => {
        tombol.classList.toggle("active", tombol.dataset.landingPage === namaHalaman);
    });
}

document.querySelectorAll("[data-landing-page]").forEach(tombol => {
    tombol.addEventListener("click", () => bukaLandingPage(tombol.dataset.landingPage));
});

// Menandai menu landing yang sedang terlihat saat pengguna menggulir halaman.
if ("IntersectionObserver" in window) {
    const landingObserver = new IntersectionObserver(entries => {
        const terlihat = entries.filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!terlihat) return;
        const nama = Object.keys(landingTargets).find(key => landingTargets[key] === terlihat.target.id);
        if (nama) document.querySelectorAll(".landing-nav-link").forEach(tombol => {
            tombol.classList.toggle("active", tombol.dataset.landingPage === nama);
        });
    }, { rootMargin: "-22% 0px -58% 0px", threshold: [0, .15, .35, .6] });
    Object.values(landingTargets).forEach(id => landingObserver.observe(document.getElementById(id)));
}

// Animasi masuk yang halus untuk kartu saat mulai terlihat.
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: .12 });
    document.querySelectorAll(".feature-card, .component-list article, .landing-cta").forEach(el => {
        el.classList.add("reveal-item");
        revealObserver.observe(el);
    });
}

// =====================================
// 3. INISIALISASI GRAFIK
// =====================================
function buatGrafik(idCanvas) {
    const canvas = document.getElementById(idCanvas);
    return new Chart(canvas, {
        type: "line",
        data: {
            labels: [],
            datasets: [
                {
                    label: "PIR",
                    data: [],
                    borderColor: "#7fae3f",
                    backgroundColor: "rgba(183, 243, 74, 0.18)",
                    tension: 0.3,
                    yAxisID: "y"
                },
                {
                    label: "Amplitudo Suara",
                    data: [],
                    borderColor: "#4b6474",
                    backgroundColor: "rgba(75, 100, 116, 0.08)",
                    tension: 0.3,
                    yAxisID: "y1"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            scales: {
                x: {
                    ticks: { color: "#7b8491" },
                    grid: { color: "#edf0f2" }
                },
                y: {
                    type: "linear",
                    position: "left",
                    beginAtZero: true,
                    ticks: { color: "#7fae3f", precision: 0 },
                    grid: { color: "#edf0f2" }
                },
                y1: {
                    type: "linear",
                    position: "right",
                    beginAtZero: true,
                    ticks: { color: "#4b6474" },
                    grid: { drawOnChartArea: false }
                }
            },
            plugins: {
                legend: { labels: { color: "#4b5563" } }
            }
        }
    });
}

const activityChart = buatGrafik("activityChart");
const monitorChart = buatGrafik("monitorChart");

const eventChart = new Chart(document.getElementById("eventChart"), {
    type: "doughnut",
    data: {
        labels: ["Aman", "Menunggu", "Bahaya", "Lainnya"],
        datasets: [{
            data: [0, 0, 0, 0],
            backgroundColor: ["#b8ef4b", "#e9bd63", "#e16b67", "#d9ded6"],
            borderColor: "#ffffff",
            borderWidth: 4,
            hoverOffset: 5
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: { legend: { display: false }, tooltip: { enabled: true } }
    }
});

// =====================================
// 4. FORMAT DAN BANTUAN DATA
// =====================================
function formatWaktu(waktu) {
    if (!waktu) return "-";
    return new Date(waktu).toLocaleString("id-ID");
}

function nilaiBoolean(nilai) {
    return nilai === true || nilai === 1 || nilai === "1" || nilai === "true";
}

function statusClass(status) {
    if (status === "BAHAYA") return "danger";
    if (status === "MENUNGGU") return "warning";
    return "safe";
}

// Semua ringkasan dashboard dihitung dari baris yang benar-benar diterima Supabase.
function tampilkanDashboardInsights(data) {
    const hitung = predicate => data.filter(predicate).length;
    const gerakan = hitung(item => nilaiBoolean(item.gerakan_terdeteksi));
    const suara = hitung(item => nilaiBoolean(item.suara_terdeteksi));
    const alarm = hitung(item => nilaiBoolean(item.alarm_aktif));
    const konfirmasi = hitung(item => nilaiBoolean(item.konfirmasi));

    document.getElementById("metricTotal").textContent = data.length;
    document.getElementById("metricMotion").textContent = gerakan;
    document.getElementById("metricSound").textContent = suara;
    document.getElementById("metricAlarm").textContent = alarm;
    document.getElementById("metricConfirm").textContent = konfirmasi;

    const statusCounts = [
        data.filter(item => (item.status || "").toUpperCase() === "AMAN").length,
        data.filter(item => (item.status || "").toUpperCase() === "MENUNGGU").length,
        data.filter(item => (item.status || "").toUpperCase() === "BAHAYA").length,
        data.filter(item => !["AMAN", "MENUNGGU", "BAHAYA"].includes((item.status || "").toUpperCase())).length
    ];
    eventChart.data.datasets[0].data = statusCounts;
    eventChart.update("none");

    const legend = document.getElementById("eventLegend");
    const labels = ["Aman", "Menunggu", "Bahaya", "Lainnya"];
    const colors = ["#b8ef4b", "#e9bd63", "#e16b67", "#d9ded6"];
    legend.replaceChildren();
    labels.forEach((label, index) => {
        const row = document.createElement("div");
        row.className = "legend-row";
        const dot = document.createElement("span");
        dot.className = "legend-dot";
        dot.style.backgroundColor = colors[index];
        const name = document.createElement("span");
        name.textContent = label;
        const value = document.createElement("strong");
        value.textContent = statusCounts[index];
        row.append(dot, name, value);
        legend.appendChild(row);
    });

    const recent = document.getElementById("recentEvents");
    recent.replaceChildren();
    data.slice(0, 5).forEach(item => {
        const status = (item.status || "TIDAK DIKETAHUI").toUpperCase();
        const row = document.createElement("article");
        row.className = "recent-event";
        const icon = document.createElement("span");
        icon.className = `recent-event-icon ${statusClass(status)}`;
        const iconName = document.createElement("i");
        iconName.setAttribute("data-lucide", status === "BAHAYA" ? "shield-alert" : status === "MENUNGGU" ? "clock-3" : "shield-check");
        icon.appendChild(iconName);
        const info = document.createElement("div");
        info.className = "recent-event-info";
        const title = document.createElement("strong");
        title.textContent = status;
        const detail = document.createElement("span");
        const parts = [];
        if (nilaiBoolean(item.gerakan_terdeteksi)) parts.push("Gerakan");
        if (nilaiBoolean(item.suara_terdeteksi)) parts.push("Suara");
        if (nilaiBoolean(item.alarm_aktif)) parts.push("Alarm aktif");
        detail.textContent = parts.length ? parts.join(" · ") : "Tidak ada deteksi aktif";
        info.append(title, detail);
        const time = document.createElement("time");
        time.textContent = item.created_at ? new Date(item.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "--:--";
        row.append(icon, info, time);
        recent.appendChild(row);
    });
    lucide.createIcons({ nodes: [recent] });
}

// =====================================
// 5. MENGAMBIL DATA SUPABASE
// =====================================
async function ambilData() {
    const connection = document.getElementById("connectionStatus");
    const dots = [
        document.getElementById("headerConnectionDot"),
        document.getElementById("sidebarConnectionDot")
    ];

    try {
        const { data, error } = await db
            .from("log_keamanan")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(20);

        if (error) throw error;

        connection.textContent = "Database Terhubung";
        dots.forEach(dot => dot.classList.remove("offline"));

        if (!data || data.length === 0) {
            ["metricTotal", "metricMotion", "metricSound", "metricAlarm", "metricConfirm"].forEach(id => document.getElementById(id).textContent = "0");
            eventChart.data.datasets[0].data = [0, 0, 0, 0];
            eventChart.update("none");
            document.getElementById("eventLegend").innerHTML = '<span class="empty-hint">Belum ada data untuk dihitung.</span>';
            document.getElementById("recentEvents").innerHTML = '<p class="empty-hint">Belum ada aktivitas tersimpan.</p>';
            connection.textContent = "Belum Ada Data";
            document.getElementById("logsTable").innerHTML =
                '<tr><td colspan="8" class="empty-state">Belum ada data pada tabel log_keamanan.</td></tr>';
            document.getElementById("logCount").textContent = "0 data";
            return;
        }

        const terbaru = data[0];
        tampilkanDashboardInsights(data);
        tampilkanStatus(terbaru);
        tampilkanSensor(terbaru);
        tampilkanMonitoring(terbaru);
        tampilkanLogs(data);
        tampilkanGrafik(data);

    } catch (error) {
        console.error("Supabase Error:", error);
        connection.textContent = "Koneksi Gagal";
        dots.forEach(dot => dot.classList.add("offline"));
    }
}

// =====================================
// 6. STATUS KEAMANAN
// =====================================
function tampilkanStatus(data) {
    const status = data.status || "AMAN";
    const panel = document.getElementById("securityPanel");
    const judul = document.getElementById("securityStatus");

    judul.textContent = status;
    document.getElementById("lastUpdate").textContent =
        "Update: " + formatWaktu(data.created_at);

    panel.classList.remove("status-safe", "status-warning", "status-danger");
    panel.classList.add(
        status === "BAHAYA" ? "status-danger" :
        status === "MENUNGGU" ? "status-warning" : "status-safe"
    );
}

// =====================================
// 7. SENSOR SUMMARY DI DASHBOARD
// =====================================
function tampilkanSensor(data) {
    const gerakan = nilaiBoolean(data.gerakan_terdeteksi);
    const suara = nilaiBoolean(data.suara_terdeteksi);
    const buzzer = nilaiBoolean(data.alarm_aktif);
    const konfirmasi = nilaiBoolean(data.konfirmasi);

    document.getElementById("pirValue").textContent = data.nilai_pir ?? "--";
    document.getElementById("pirStatus").textContent = gerakan ? "Gerakan Terdeteksi" : "Tidak Ada Gerakan";

    document.getElementById("soundValue").textContent = data.amplitudo_suara ?? "--";
    document.getElementById("soundStatus").textContent = suara ? "Suara Terdeteksi" : "Tidak Ada Suara";

    document.getElementById("buzzerValue").textContent = buzzer ? "ON" : "OFF";
    document.getElementById("buzzerStatus").textContent = buzzer ? "Alarm Aktif" : "Alarm Nonaktif";

    document.getElementById("confirmValue").textContent = konfirmasi ? "YA" : "TIDAK";
    document.getElementById("confirmStatus").textContent = konfirmasi ? "Bahaya Terkonfirmasi" : "Belum Terkonfirmasi";
}

// =====================================
// 8. DETAIL MONITORING
// =====================================
function tampilkanMonitoring(data) {
    const gerakan = nilaiBoolean(data.gerakan_terdeteksi);
    const suara = nilaiBoolean(data.suara_terdeteksi);
    const buzzer = nilaiBoolean(data.alarm_aktif);
    const konfirmasi = nilaiBoolean(data.konfirmasi);
    const status = data.status || "AMAN";

    document.getElementById("monitorSecurityStatus").textContent = status;
    document.getElementById("monitorLastUpdate").textContent =
        "Pembaruan terakhir: " + formatWaktu(data.created_at);

    document.getElementById("monitorPir").textContent = data.nilai_pir ?? "--";
    document.getElementById("monitorPirStatus").textContent = gerakan ? "Gerakan terdeteksi" : "Tidak ada gerakan";

    document.getElementById("monitorSound").textContent = data.amplitudo_suara ?? "--";
    document.getElementById("monitorSoundStatus").textContent = suara ? "Suara terdeteksi" : "Tidak ada suara terdeteksi";

    document.getElementById("monitorBuzzer").textContent = buzzer ? "ON" : "OFF";
    document.getElementById("monitorBuzzerStatus").textContent = buzzer ? "Alarm sedang aktif" : "Alarm tidak aktif";

    document.getElementById("monitorConfirm").textContent = konfirmasi ? "YA" : "TIDAK";
    document.getElementById("monitorConfirmStatus").textContent = konfirmasi ? "Kondisi bahaya terkonfirmasi" : "Belum ada konfirmasi bahaya";
}

// =====================================
// 9. TABEL SECURITY LOGS
// =====================================
function tampilkanLogs(data) {
    const tabel = document.getElementById("logsTable");
    tabel.innerHTML = "";
    document.getElementById("logCount").textContent = `${data.length} data terakhir`;

    data.forEach(item => {
        const baris = document.createElement("tr");
        const status = item.status || "-";

        const nilai = [
            formatWaktu(item.created_at),
            item.nilai_pir ?? "-",
            nilaiBoolean(item.gerakan_terdeteksi) ? "Ya" : "Tidak",
            item.amplitudo_suara ?? "-",
            nilaiBoolean(item.suara_terdeteksi) ? "Ya" : "Tidak",
            status,
            nilaiBoolean(item.alarm_aktif) ? "ON" : "OFF",
            nilaiBoolean(item.konfirmasi) ? "Ya" : "Tidak"
        ];

        nilai.forEach((isi, index) => {
            const td = document.createElement("td");
            td.textContent = isi;
            if (index === 5) td.classList.add("status-text", statusClass(status));
            baris.appendChild(td);
        });

        tabel.appendChild(baris);
    });
}

// =====================================
// 10. UPDATE GRAFIK
// =====================================
function perbaruiSatuGrafik(chart, data) {
    const urut = [...data].reverse();
    const labels = urut.map(item =>
        new Date(item.created_at).toLocaleTimeString("id-ID")
    );

    chart.data.labels = labels;
    chart.data.datasets[0].data = urut.map(item => Number(item.nilai_pir) || 0);
    chart.data.datasets[1].data = urut.map(item => Number(item.amplitudo_suara) || 0);
    chart.update("none");
}

function tampilkanGrafik(data) {
    perbaruiSatuGrafik(activityChart, data);
    perbaruiSatuGrafik(monitorChart, data);
}

// =====================================
// 11. JALANKAN SISTEM
// =====================================
lucide.createIcons();
document.getElementById("landingPage").hidden = false;
document.getElementById("appShell").hidden = true;
ambilData();
setInterval(ambilData, 3000);
