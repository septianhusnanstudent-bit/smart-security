// Efek visual saja. Tidak menyentuh Supabase / pengambilan data.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header landing: bayangan saat di-scroll
  const nav = document.querySelector(".landing-nav");
  if (nav) addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 12), { passive: true });

  // Angka menghitung naik/turun setiap nilai dari Supabase berubah
  const ids = ["metricTotal","metricMotion","metricSound","metricAlarm","metricConfirm","pirValue","soundValue","monitorPir","monitorSound"];
  let busy = false;
  const obs = new MutationObserver(muts => {
    if (busy || reduce) return;
    muts.forEach(m => {
      const el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
      const to = parseFloat(el.textContent);
      const from = parseFloat(el.dataset.prev);
      el.dataset.prev = isNaN(to) ? "" : to;
      if (isNaN(to) || isNaN(from) || to === from) return;
      const t0 = performance.now(), dur = 600;
      const step = now => {
        const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        busy = true; el.textContent = Math.round(from + (to - from) * e); 
        setTimeout(() => busy = false);
        if (p < 1) requestAnimationFrame(step);
      };
      el.classList.remove("num-bump"); void el.offsetWidth; el.classList.add("num-bump");
      requestAnimationFrame(step);
    });
  });
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.dataset.prev = parseFloat(el.textContent) || ""; obs.observe(el, { childList: true, characterData: true, subtree: true }); }
  });
})();

// ---- Indikator visual dashboard & monitoring (hanya membaca teks/grafik yang sudah ada) ----
(() => {
  const $ = id => document.getElementById(id);
  const txt = id => ($(id)?.textContent || "").trim();
  const hints = {
    safe: "Semua normal, tidak ada ancaman terdeteksi.",
    warning: "Ada deteksi, sistem sedang memastikan.",
    danger: "Bahaya terkonfirmasi! Alarm menyala."
  };
  const kind = s => (s = s.toUpperCase()) === "BAHAYA" ? "danger" : s === "MENUNGGU" ? "warning" : "safe";
  function tick() {
    try {
      const st = txt("securityStatus");
      if (st && !/MENUNGGU DATA/i.test(st)) { const k = kind(st); $("statusHint").textContent = hints[k]; }
      const ms = txt("monitorSecurityStatus");
      if (ms && !/MENUNGGU DATA/i.test(ms)) {
        const k = kind(ms), b = $("monitorBanner");
        b.dataset.state = k; $("monitorHint").textContent = hints[k];
      }
      // skor aman = persentase status AMAN dari data terbaru
      const c = eventChart.data.datasets[0].data, tot = c.reduce((a, b) => a + b, 0);
      if (tot) { const p = Math.round(c[0] / tot * 100); $("safeRing").style.setProperty("--p", p); $("safeScore").textContent = p + "%"; }
      // bar suara relatif terhadap nilai tertinggi yang pernah terbaca
      const serie = activityChart.data.datasets[1].data, v = parseFloat(txt("soundValue"));
      const max = Math.max(1000, ...serie);
      if (!isNaN(v)) document.querySelectorAll(".js-soundmeter").forEach(el => el.style.setProperty("--lvl", Math.min(100, v / max * 100)));
      // status menyala / mati pada kartu sensor
      const on = {
        pir: /^gerakan\s+terdeteksi/i.test(txt("pirStatus")),
        sound: /^suara\s+terdeteksi/i.test(txt("soundStatus")),
        buzzer: txt("buzzerValue") === "ON",
        confirm: txt("confirmValue") === "YA"
      };
      const onM = {
        pir: /^gerakan\s+terdeteksi/i.test(txt("monitorPirStatus")),
        sound: /^suara\s+terdeteksi/i.test(txt("monitorSoundStatus")),
        buzzer: txt("monitorBuzzer") === "ON",
        confirm: txt("monitorConfirm") === "YA"
      };
      document.querySelectorAll("#page-dashboard .sensor-card").forEach(el => el.dataset.on = on[el.dataset.kind] ? "1" : "0");
      document.querySelectorAll("#page-monitoring .sensor-card").forEach(el => el.dataset.on = onM[el.dataset.kind] ? "1" : "0");
    } catch (e) { /* grafik belum siap */ }
  }
  tick(); setInterval(tick, 1000);
})();
