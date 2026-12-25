const app = document.getElementById("app"),
  nav = document.getElementById("nav"),
  authArea = document.getElementById("authArea");
let currentUser = null,
  startedAt = 0,
  assessmentScores = null,
  lastResult = null;
const tracks = {
  uiux: "UI/UX Designer",
  marketing: "Digital Marketing",
  data: "Data Analyst",
};

// BANK PERTANYAAN ASESMEN
const questions = [
  [
    "Aktivitas kerja mana yang paling membuatmu penasaran?",
    [
      {
        t: "Memahami kebutuhan orang lalu merancang tampilan aplikasi",
        v: "uiux",
      },
      { t: "Mengenalkan produk lewat konten dan kampanye", v: "marketing" },
      { t: "Mengolah angka untuk menemukan pola dan masalah", v: "data" },
    ],
  ],
  [
    "Saat menemukan masalah, pendekatan mana yang paling ingin kamu coba?",
    [
      { t: "Mencari bagian pengalaman pengguna yang membingungkan", v: "uiux" },
      { t: "Mencari tahu siapa audiens dan pesan yang tepat", v: "marketing" },
      { t: "Memeriksa data untuk menemukan penyebabnya", v: "data" },
    ],
  ],
  [
    "Proyek pemula mana yang paling ingin kamu kerjakan?",
    [
      { t: "Membuat wireframe dan alur aplikasi sederhana", v: "uiux" },
      { t: "Menyusun kalender konten untuk sebuah produk", v: "marketing" },
      { t: "Membersihkan data transaksi lalu membuat ringkasan", v: "data" },
    ],
  ],
  [
    "Hasil kerja seperti apa yang paling memuaskan buatmu?",
    [
      { t: "Rancangan aplikasi yang mudah dipahami dan digunakan", v: "uiux" },
      {
        t: "Kampanye yang menjangkau audiens dan menghasilkan tindakan",
        v: "marketing",
      },
      { t: "Laporan yang menjelaskan temuan berdasarkan data", v: "data" },
    ],
  ],
  [
    "Konsep dasar mana yang paling ingin kamu pelajari lebih dalam?",
    [
      { t: "User flow, wireframe, dan usability", v: "uiux" },
      { t: "Segmentasi audiens, content strategy, dan KPI", v: "marketing" },
      { t: "Data cleaning, analisis, dan interpretasi", v: "data" },
    ],
  ],
  [
    "Jika diberi waktu belajar satu minggu, tugas mana yang akan kamu pilih?",
    [
      { t: "Menguji rancangan halaman kepada calon pengguna", v: "uiux" },
      {
        t: "Membuat variasi konten dan membandingkan performanya",
        v: "marketing",
      },
      { t: "Mengolah dataset dan menyampaikan insight", v: "data" },
    ],
  ],
];

function toast(s) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = s;
  t.style.display = "block";
  setTimeout(() => (t.style.display = "none"), 2800);
}

async function api(url, opts = {}) {
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error || "Terjadi kesalahan.");
  return d;
}

function shell() {
  nav.innerHTML = currentUser
    ? '<a href="#" data-page="dashboard">Dashboard</a><a href="#" data-page="tracks">Trek Karier</a><a href="#" data-page="history">Riwayat</a>'
    : "";
  authArea.innerHTML = currentUser
    ? `<span class="small">${esc(currentUser.name)}</span><button class="btn secondary" id="logout">Keluar</button>`
    : '<a class="btn secondary" href="#" data-page="login">Masuk</a>';
  document.querySelectorAll("[data-page]").forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        go(a.dataset.page);
      }),
  );
  document.getElementById("logout")?.addEventListener("click", logout);
}

function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

async function go(page) {
  window.wp3dInstance?.dispose();
  window.wp3dInstance = null;

  if (
    ["dashboard", "tracks", "assessment", "history", "sim"].includes(page) &&
    !currentUser
  ) {
    return authPage("login");
  }

  shell();

  if (page === "home") return home();
  if (page === "login" || page === "register") return authPage(page);
  if (page === "dashboard") return dashboard();
  if (page === "tracks") return tracksPage();
  if (page === "assessment") return assessmentPage();
  if (page === "history") return historyPage();
  if (page === "sim") return simPage(window.activeTrack || "uiux");
}

function home() {
  app.innerHTML = `<div class="wrap">
 <section class="hero">
 <div>
 <div class="eyebrow">CAREER EXPLORATION PLATFORM</div>
 <h1>Kenali potensimu.<br><span class="grad">Coba dunia kerjanya.</span></h1>
 <p class="lead">WorkPlay membantumu mengeksplorasi karier melalui asesmen awal, simulasi tugas berbasis studi kasus, pemetaan kompetensi, dan rekomendasi materi pengembangan.</p>
 <div class="actions">
 <button class="btn" data-go="register">Mulai eksplorasi ↗</button>
 <button class="btn secondary" data-go="tracks">Lihat trek karier</button>
 </div>
 <p class="small">Belajar melalui pengalaman, bukan hanya menebak minat.</p>
 </div>
 <div class="hero-art">
 <div class="kicker">YOUR CAREER JOURNEY</div>
 <h3>Selamat datang, Explorer ✦</h3>
 <p class="muted">Pilih jalur yang ingin kamu kenali.</p>
 <div class="track-mini">✳ <b>UI/UX Designer</b><span>Design · User experience</span></div>
 <div class="track-mini">◉ <b>Digital Marketing</b><span>Campaign · Content</span></div>
 <div class="track-mini">▥ <b>Data Analyst</b><span>Data · Insight</span></div>
 <p class="small">Assessment → Simulation → Skill gap → Learning</p>
 </div>
 </section>
 <section class="section">
 <div class="kicker">/ ALUR WORKPLAY</div>
 <h2>Eksplorasi yang terarah dan terukur.</h2>
 <div class="cards">
 <div class="card"><div class="symbol">⌕</div><h3>01. Asesmen awal</h3><p>Kenali preferensi aktivitas, ketertarikan bidang profesi, dan kualifikasi dasar.</p></div>
 <div class="card"><div class="symbol">◈</div><h3>02. Simulasi interaktif</h3><p>Kerjakan studi kasus yang merepresentasikan aktivitas profesi pilihanmu.</p></div>
 <div class="card"><div class="symbol">⌁</div><h3>03. Hasil & rekomendasi</h3><p>Lihat skor performa, kesenjangan kompetensi, dan materi pengembangan.</p></div>
 </div>
 </section>
 <section class="section">
 <div class="kicker">/ THREE CAREER TRACKS</div>
 <h2>Tiga bidang untuk dieksplorasi.</h2>
 <div class="cards">${trackCards()}</div>
 </section>
 </div>
 <footer>© ${new Date().getFullYear()} WorkPlay · Explore your potential. Experience your future.</footer>`;

  document
    .querySelectorAll("[data-go]")
    .forEach((b) => (b.onclick = () => go(b.dataset.go)));
}

function trackCards() {
  return Object.entries(tracks)
    .map(
      ([id, name], i) => `
 <article class="card track-card">
 <div class="symbol">${["✳", "◉", "▥"][i]}</div>
 <div class="kicker">CAREER TRACK 0${i + 1}</div>
 <h3>${name}</h3>
 <p>${["Rancang struktur halaman, komponen antarmuka, dan alur navigasi dari kebutuhan pengguna.", "Susun segmentasi audiens, strategi konten, alokasi anggaran, dan KPI kampanye.", "Identifikasi masalah data, bersihkan data, pilih metode analisis, dan susun interpretasi."][i]}</p>
 <div><span class="tag">${["Wireframe", "User flow", "Prototype"][i]}</span><span class="tag">${["Design", "Campaign", "Analysis"][i]}</span></div>
 <button class="btn" data-track="${id}">Mulai trek ↗</button>
 </article>`,
    )
    .join("");
}

function authPage(mode) {
  app.innerHTML = `<div class="auth-shell">
 <form class="auth-box" id="authForm">
 <div class="kicker">WORKPLAY ACCOUNT</div>
 <h1>${mode === "login" ? "Selamat datang kembali." : "Buat akun WorkPlay."}</h1>
 <p class="muted">${mode === "login" ? "Masuk untuk melanjutkan perjalanan eksplorasimu." : "Simpan asesmen, hasil simulasi, dan perkembangan kompetensimu."}</p>
 ${mode === "register" ? '<div class="field"><label>Nama lengkap</label><input name="name" required placeholder="Nama kamu"></div>' : ""}
 <div class="field"><label>Email</label><input name="email" type="email" required placeholder="nama@email.com"></div>
 <div class="field"><label>Kata sandi (minimal 8 karakter)</label><input name="password" type="password" minlength="8" required placeholder="••••••••"></div>
 <button class="btn" type="submit">${mode === "login" ? "Masuk" : "Daftar akun"} →</button>
 <p class="small" style="margin-top:20px">${mode === "login" ? 'Belum punya akun? <a class="link" href="#" id="switch">Daftar</a>' : 'Sudah punya akun? <a class="link" href="#" id="switch">Masuk</a>'}</p>
 </form>
 </div>`;

  document.getElementById("switch").onclick = (e) => {
    e.preventDefault();
    authPage(mode === "login" ? "register" : "login");
  };

  document.getElementById("authForm").onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      const d = await api("/api/" + (mode === "login" ? "login" : "register"), {
        method: "POST",
        body: JSON.stringify(f),
      });
      currentUser = d.user;
      shell();
      toast("Berhasil masuk!");
      go("dashboard");
    } catch (err) {
      toast(err.message);
    }
  };
}

async function dashboard() {
  const d = await api("/api/dashboard");
  currentUser = d.user;
  shell();

  app.innerHTML = `<div class="wrap">
 <div class="dash-head">
 <div><div class="kicker">/ PERSONAL DASHBOARD</div><h1>Halo, ${esc(d.user.name)} ✦</h1><p class="muted">Lanjutkan eksplorasi dan pantau perkembangan kompetensimu.</p></div>
 <button class="btn" id="takeAssessment">Mulai asesmen / ulangi asesmen ↗</button>
 </div>
 <div class="stats">
 <div class="panel stat"><strong>${d.runs.length}</strong><span>Simulasi diselesaikan</span></div>
 <div class="panel stat"><strong>${d.latest ? d.latest.total : "—"}</strong><span>Skor simulasi terakhir</span></div>
 <div class="panel stat"><strong>${d.latest ? d.latest.recommendations.length : "—"}</strong><span>Rekomendasi pengembangan</span></div>
 </div>
 <section class="section">
 <div class="kicker">/ CAREER EXPLORATION</div>
 <h2>Pilih trek profesimu.</h2>
 <div class="cards">${trackCards()}</div>
 </section>
 ${d.latest ? `<section class="section"><div class="kicker">/ LATEST RESULT</div><h2>Hasil simulasi terakhir</h2><div class="panel"><div class="result-score">${d.latest.total}<small style="font-size:15px">/100</small></div><p class="muted">${tracks[d.latest.track]} · ${d.latest.recommendations.length} materi direkomendasikan</p><button class="btn" id="latestResult">Lihat laporan lengkap</button></div></section>` : ""}
 </div>`;

  document.getElementById("takeAssessment").onclick = () => go("assessment");

  document.querySelectorAll("[data-track]").forEach(
    (b) =>
      (b.onclick = () => {
        window.activeTrack = b.dataset.track;
        go("sim");
      }),
  );

  document.getElementById("latestResult")?.addEventListener("click", () => {
    lastResult = d.latest;
    resultPage(d.latest);
  });
}

function tracksPage() {
  app.innerHTML = `<div class="wrap section">
 <div class="kicker">/ CAREER TRACKS</div>
 <h2>Pilih bidang yang ingin kamu coba.</h2>
 <p class="muted">Selesaikan asesmen awal untuk mendapatkan rekomendasi trek. Kamu tetap dapat memilih trek lain untuk eksplorasi lintas profesi.</p>
 <div class="cards">${trackCards()}</div>
 </div>`;

  document.querySelectorAll("[data-track]").forEach(
    (b) =>
      (b.onclick = () => {
        window.activeTrack = b.dataset.track;
        go("sim");
      }),
  );
}

// RENDER ASESMEN
function assessmentPage() {
  let selected = {};

  app.innerHTML = `<div class="wrap quiz">
 <div class="kicker">/ INITIAL COMPETENCY ASSESSMENT</div>
 <h2>Kenali preferensi kariermu.</h2>
 <p class="muted">Pilih satu jawaban pada setiap pertanyaan. Jawablah berdasarkan minat dan hal yang ingin kamu eksplorasi, bukan berdasarkan jawaban benar atau salah. Hasil ini membentuk profil preferensi awal; kemampuan praktik tetap dinilai terpisah melalui simulasi.</p>
 <div class="assessment-note"><strong>Petunjuk:</strong> pilih jawaban yang paling mendekati minatmu. Semua pilihan valid dan tidak ada jawaban benar atau salah. <span id="answerProgress">0 dari ${questions.length} terjawab</span></div>
 <form id="quizForm">
 ${questions.map((q, i) => `<div class="question"><h3>${i + 1}. ${q[0]}</h3><div class="options">${q[1].map((o) => `<button type="button" class="option" data-q="${i}" data-v="${o.v}">${o.t}</button>`).join("")}</div></div>`).join("")}
 <button class="btn" type="submit" style="margin-top:25px">Proses hasil asesmen →</button>
 </form>
 </div>`;

  document.querySelectorAll(".option").forEach(
    (b) =>
      (b.onclick = () => {
        selected[b.dataset.q] = b.dataset.v;
        const progress = document.getElementById("answerProgress");
        if (progress)
          progress.textContent = `${Object.keys(selected).length} dari ${questions.length} terjawab`;
        document
          .querySelectorAll(`[data-q="${b.dataset.q}"]`)
          .forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected");
      }),
  );

  document.getElementById("quizForm").onsubmit = async (e) => {
    e.preventDefault();

    if (Object.keys(selected).length !== questions.length) {
      return toast("Jawab semua pertanyaan terlebih dahulu.");
    }

    const answers = Object.entries(selected).map(([i, track]) => ({
      question: Number(i) + 1,
      track,
      value: 1,
    }));

    try {
      const d = await api("/api/assessment", {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      assessmentScores = d;

      app.innerHTML = `<div class="wrap section">
   <div class="kicker">/ YOUR INITIAL PROFILE</div>
   <h2>Ini arah eksplorasi awalmu.</h2>
   <div class="panel">
   <p class="muted">Arah eksplorasi berdasarkan preferensi jawabanmu:</p>
   <h2>${d.topTracks.length > 1 ? "Preferensimu mengarah ke beberapa trek" : tracks[d.recommended]}</h2>
   <p class="muted">Pilih salah satu trek dengan poin preferensi tertinggi untuk dicoba. Jika hasilnya seimbang, WorkPlay menampilkan semua trek teratas. Kemampuan praktik tetap dinilai terpisah melalui simulasi.</p>
   <div class="actions">${d.topTracks.map((track) => `<button class="btn" data-start-track="${track}">Coba ${tracks[track]} ↗</button>`).join("")}</div>
   </div>
   <div class="cards">${d.ranking.map((x) => `<div class="card"><h3>${x.name}</h3><div class="result-score">${x.score}</div><span class="small">Poin preferensi</span></div>`).join("")}</div>
   </div>`;

      document.querySelectorAll("[data-start-track]").forEach(
        (button) =>
          (button.onclick = () => {
            window.activeTrack = button.dataset.startTrack;
            go("sim");
          }),
      );
    } catch (err) {
      toast(err.message);
    }
  };
}

function simPage(track) {
  startedAt = Date.now();
  window.wp3dEvents = [];
  const name = tracks[track];

  const intro =
    track === "uiux"
      ? "Rancang pengalaman aplikasi pemesanan layanan. Jelajahi studio, lalu susun halaman dan alur navigasi."
      : track === "marketing"
        ? "Rancang kampanye aplikasi belajar daring. Jelajahi studio, lalu tentukan audiens, konten, anggaran, dan KPI."
        : "Analisis dataset transaksi. Jelajahi lab, identifikasi masalah, bersihkan data, dan tulis insight.";

  let body = "";

  if (track === "uiux") {
    body = `<h3>Brief desain produk</h3>
  <p class="muted">Buat minimal halaman Beranda, Pencarian, dan Detail. Tambahkan komponen dan hubungkan Beranda ke Pencarian.</p>
  <div class="task-row"><button class="choice" id="addPage">＋ Tambah halaman</button><button class="choice" id="addLink">↗ Hubungkan alur</button></div>
  <div id="wireframe" class="wireframe"></div>
  <p class="small" id="linksList">Belum ada hubungan halaman.</p>`;
  }

  if (track === "marketing") {
    body = `<h3>Brief kampanye</h3>
  <p class="muted">Tujuan: meningkatkan pendaftaran aplikasi belajar daring dengan anggaran Rp10.000.000.</p>
  <div class="field"><label>Target audiens</label><select id="audience"><option value="">Pilih segmentasi</option><option value="students">Mahasiswa usia 18–24 tahun</option><option value="young_workers">Pekerja muda usia 22–30 tahun</option><option value="parents">Orang tua</option><option value="broad">Semua kalangan</option></select></div>
  <div class="field"><label>Konsep konten utama</label><select id="content"><option value="">Pilih format</option><option value="short_video">Video pendek demo fitur</option><option value="carousel">Carousel tips belajar</option><option value="article">Artikel informatif</option><option value="random">Konten acak</option></select></div>
  <div class="field"><label>Alokasi anggaran (juta rupiah)</label><input id="budget" type="number" min="1" max="20" value="10"></div>
  <div class="field"><label>KPI utama</label><select id="kpi"><option value="">Pilih KPI</option><option value="conversion">Pendaftaran / conversion</option><option value="engagement">Engagement rate</option><option value="reach">Reach / jangkauan</option><option value="followers">Jumlah followers</option></select></div>`;
  }

  if (track === "data") {
    body = `<h3>Brief analisis data</h3>
  <p class="muted">Periksa dataset transaksi berikut. Temukan nilai kosong, duplikasi, dan format tanggal yang tidak konsisten.</p>
  <div class="panel"><table class="table">
  <tr><th>ID</th><th>Tanggal</th><th>Produk</th><th>Penjualan</th></tr>
  <tr><td>001</td><td>01/12/2026</td><td>Buku A</td><td>120000</td></tr>
  <tr><td>002</td><td>2026-12-02</td><td>Buku B</td><td>90000</td></tr>
  <tr><td>002</td><td>2026-12-02</td><td>Buku B</td><td>90000</td></tr>
  <tr><td>004</td><td>04/12/2026</td><td>—</td><td>150000</td></tr>
  </table></div>
  <h4>Identifikasi masalah</h4>
  ${[
    ["missing", "Nilai kosong"],
    ["duplicate", "Baris duplikat"],
    ["format", "Format tanggal berbeda"],
  ]
    .map(
      ([v, l]) =>
        `<label class="option" style="display:inline-flex;gap:8px;margin:5px"><input type="checkbox" value="${v}" class="data-action"> ${l}</label>`,
    )
    .join("")}
  <h4>Tindakan pembersihan</h4>
  ${[
    ["remove_duplicate", "Hapus duplikat"],
    ["fill_missing", "Tangani nilai kosong"],
    ["standardize", "Standarisasi tanggal"],
  ]
    .map(
      ([v, l]) =>
        `<label class="option" style="display:inline-flex;gap:8px;margin:5px"><input type="checkbox" value="${v}" class="data-action"> ${l}</label>`,
    )
    .join("")}
  <div class="field"><label>Metode analisis</label><select id="method"><option value="">Pilih metode</option><option value="average">Rata-rata penjualan</option><option value="total">Total penjualan</option><option value="compare">Perbandingan antarproduk</option><option value="none">Tidak melakukan analisis</option></select></div>
  <div class="field"><label>Interpretasi hasil</label><textarea id="insight" rows="3" placeholder="Contoh: Produk dengan penjualan tertinggi adalah ..."></textarea></div>`;
  }

  app.innerHTML = `<div class="wrap section sim3d-page">
 <div class="sim3d-heading">
 <div><div class="kicker">/ WORKPLAY VIRTUAL CAREER LAB</div><h2>${name}</h2><p class="muted">${intro}</p></div>
 <button class="btn secondary" id="cancelSim">← Dashboard</button>
 </div>
 <div class="sim3d-layout">
 <section class="sim3d-world panel">
 <div class="world-label"><span class="live-dot"></span> RUANG SIMULASI 3D <span class="world-role">${track === "uiux" ? "DESIGN STUDIO" : track === "marketing" ? "CAMPAIGN STUDIO" : "DATA LAB"}</span></div>
 <div id="world3d" class="world3d"><div class="world-loading">Menyiapkan ruang virtual 3D…</div></div>
 <div class="world-controls"><span><b>W A S D</b> bergerak</span><span><b>Mouse</b> lihat sekitar</span><span><b>E</b> interaksi</span></div>
 <div class="world-hint" id="worldHint">Klik area 3D untuk mulai melihat sekeliling. Dekati objek dan tekan E.</div>
 </section>
 <aside class="panel sim3d-task">
 <div class="kicker">/ MISSION & TASK</div>
 <h3>${track === "uiux" ? "Rancang antarmuka" : track === "marketing" ? "Susun kampanye" : "Bersihkan dan analisis data"}</h3>
 <p class="muted small">Selesaikan tugas di panel ini. Jelajahi ruang 3D untuk menemukan workstation dan papan kerja.</p>
 <div id="taskArea">${body}</div>
 <button class="btn" id="submitTask" style="width:100%;margin-top:18px">Selesaikan simulasi →</button>
 </aside>
 </div>
 </div>`;

  document.getElementById("cancelSim").onclick = () => go("dashboard");

  if (track === "uiux") wireframeLogic();

  document.getElementById("submitTask").onclick = () => submitSimulation(track);

  // MEMUAT SIMULATOR 3D DAN MENGHAPUS OVERLAY LOADING SETELAH BERHASIL
  import("/simulator3d.js")
    .then(({ startWorkPlay3D }) => {
      const mount = document.getElementById("world3d");
      if (!mount) return;

      window.wp3dInstance = startWorkPlay3D({
        mount,
        track,
        onEvent: (event) => {
          window.wp3dEvents.push(event);
          const hint = document.getElementById("worldHint");
          if (hint) {
            hint.textContent = event.object
              ? `Objek ditemukan: ${event.object.replaceAll("-", " ")} · lanjutkan tugas di panel kanan.`
              : "Kamu sedang menjelajahi ruang kerja virtual.";
          }
        },
      });

      // INI BAGIAN PERBAIKAN: TULISAN LOADING DIHAPUS
      mount.querySelector(".world-loading")?.remove();

      const hint = document.getElementById("worldHint");
      if (hint) {
        hint.textContent =
          "Ruang siap. Klik area 3D untuk mengaktifkan kontrol mouse, gunakan WASD untuk bergerak, dan tekan E di dekat objek.";
      }
    })
    .catch((err) => {
      console.error("WorkPlay 3D gagal dimuat:", err);
      const w = document.getElementById("world3d");
      if (w) {
        w.innerHTML =
          '<div class="world-loading">Modul 3D gagal dimuat. Periksa Console untuk detail error.</div>';
      }
    });
}

function wireframeLogic() {
  let pages = ["Beranda"],
    links = [],
    components = { Beranda: ["Header", "Search bar"] };

  function render() {
    document.getElementById("wireframe").innerHTML = pages
      .map(
        (p) => `
  <div class="wire-page">
  <h4>${esc(p)}</h4>
  <div>${(components[p] || []).map((c) => `<span class="component">${esc(c)}</span>`).join("")}</div>
  <button class="component" data-comp="${esc(p)}">＋ Komponen</button>
  </div>`,
      )
      .join("");

    document.getElementById("linksList").textContent = links.length
      ? links.map((l) => l.from + " → " + l.to).join(" · ")
      : "Belum ada hubungan halaman.";

    document.querySelectorAll("[data-comp]").forEach(
      (b) =>
        (b.onclick = () => {
          const p = b.dataset.comp;
          const opts = [
            "Header",
            "Search bar",
            "Kartu layanan",
            "Tombol pesan",
            "Navigasi bawah",
          ];
          const c = prompt("Pilih komponen: " + opts.join(", "));

          if (c && opts.includes(c)) {
            components[p].push(c);
            render();
            window.wp3dEvents.push({
              type: "add_component",
              page: p,
              component: c,
              at: Date.now(),
            });
          }
        }),
    );
  }

  document.getElementById("addPage").onclick = () => {
    const opts = ["Pencarian", "Detail", "Profil", "Riwayat"];
    const p = prompt("Nama halaman: " + opts.join(", "));

    if (p && opts.includes(p) && !pages.includes(p)) {
      pages.push(p);
      components[p] = [];
      render();
      window.wp3dEvents.push({ type: "add_page", page: p, at: Date.now() });
    }
  };

  document.getElementById("addLink").onclick = () => {
    const from = prompt("Hubungkan dari: " + pages.join(", "));
    const to = prompt("Ke halaman: " + pages.join(", "));

    if (pages.includes(from) && pages.includes(to) && from !== to) {
      links.push({ from, to });
      render();
      window.wp3dEvents.push({
        type: "connect_pages",
        from,
        to,
        at: Date.now(),
      });
    } else {
      toast("Nama halaman tidak sesuai.");
    }
  };

  render();

  window.getUiuxTask = () => ({
    pages: pages.map((name) => ({ name, components: components[name] || [] })),
    links,
    interactions: window.wp3dEvents || [],
  });
}

async function submitSimulation(track) {
  let task = {};

  if (track === "uiux") task = window.getUiuxTask();

  if (track === "marketing") {
    task = {
      audience: document.getElementById("audience").value,
      content: document.getElementById("content").value,
      budget: document.getElementById("budget").value,
      kpi: document.getElementById("kpi").value,
    };
  }

  if (track === "data") {
    task.actions = [...document.querySelectorAll(".data-action:checked")].map(
      (x) => x.value,
    );
    task.method = document.getElementById("method").value;
    task.insight = document.getElementById("insight").value;
  }

  task.interactions = window.wp3dEvents || [];

  window.wp3dInstance?.dispose();
  window.wp3dInstance = null;

  try {
    const d = await api("/api/simulation/" + track, {
      method: "POST",
      body: JSON.stringify({ task, startedAt }),
    });
    lastResult = d;
    resultPage(d);
  } catch (e) {
    toast(e.message);
  }
}

// LAPORAN HASIL SIMULASI
function resultPage(d) {
  app.innerHTML = `<div class="wrap section">
 <div class="kicker">/ SIMULATION REPORT</div>
 <h2>Hasil eksplorasimu.</h2>
 <div class="panel">
 <div class="small">${tracks[d.track]} · ${d.duration} detik</div>
 <div class="result-score">${d.total}<small style="font-size:16px"> / 100</small></div>
 <p class="muted">Skor performa teragregasi = Σ (bobot indikator × skor eksekusi). Hasil asesmen awal tidak dijumlahkan ke skor ini.</p>
 </div>

 <section class="section">
 <h3>Pemetaan kompetensi</h3>
 ${d.scores
   .map(
     (s) => `
 <div class="score-row">
 <span>${s.label} <small class="small">· bobot ${(s.weight * 100).toFixed(0)}%</small></span>
 <strong>${s.score}</strong>
 <div class="bar"><i style="width:${s.score}%"></i></div>
 </div>`,
   )
   .join("")}
 </section>

 <section>
 <h3>Analisis kesenjangan kompetensi</h3>
 <p class="muted">Δi = max(0, Ti − Si). Rekomendasi muncul ketika kesenjangan mencapai ${d.threshold} poin atau lebih.</p>
 <div class="panel">
 <table class="table">
 <tr><th>Indikator</th><th>Skor</th><th>Acuan</th><th>Gap</th></tr>
 ${d.gaps.map((g) => `<tr><td>${g.label}</td><td>${g.score}</td><td>${g.target}</td><td>${g.gap}</td></tr>`).join("")}
 </table>
 </div>
 </section>

 <section class="section">
 <h3>Rekomendasi materi edukasi</h3>
 <p class="muted">Materi di bawah dipilih dari indikator simulasi yang memiliki gap minimal ${d.threshold} poin. Kerjakan bertahap dan simpan hasil latihan sebagai portofolio.</p>
 ${
   d.recommendations.length
     ? d.recommendations
         .map(
           (r) => `
   <div class="recommend">
   <h4>${r.title} <span class="tag">Gap ${r.gap} poin</span></h4>
   <p class="muted">${r.detail}</p>
   ${
     r.learning
       ? `
    <div class="learning-path">
    <b>Jalur belajar yang disarankan</b>
    <p><strong>Tujuan:</strong> ${r.learning.objective}</p>
    <p><strong>Materi:</strong> ${r.learning.topics.join(" · ")}</p>
    <p><strong>Latihan:</strong> ${r.learning.practice}</p>
    <p><strong>Hasil belajar:</strong> ${r.learning.deliverable}</p>
    </div>`
       : ""
   }
   </div>`,
         )
         .join("")
     : '<div class="panel"><p>Belum ada kesenjangan yang mencapai ambang rekomendasi pada simulasi ini. Pertahankan kompetensi yang sudah baik dan coba latihan lanjutan atau trek lain.</p></div>'
 }
 </section>

 <div class="actions">
 <button class="btn" id="again">Coba trek lain ↗</button>
 <button class="btn secondary" id="dash">Kembali ke dashboard</button>
 </div>
 </div>`;

  document.getElementById("again").onclick = () => go("assessment");
  document.getElementById("dash").onclick = () => go("dashboard");
}

async function historyPage() {
  const rows = await api("/api/history");

  app.innerHTML = `<div class="wrap section">
 <div class="kicker">/ EXPLORATION HISTORY</div>
 <h2>Riwayat eksplorasimu.</h2>
 <p class="muted">Setiap trek memiliki riwayat penilaian sendiri sehingga skor antarprofesi tidak tercampur.</p>
 <div class="panel">
 ${
   rows.length
     ? rows
         .map(
           (r) => `
   <div class="history-row">
   <div><b>${tracks[r.track]}</b><div class="small">${new Date(r.created_at + "Z").toLocaleString("id-ID")}</div></div>
   <div><b>${r.total}/100</b><div class="small">${r.recommendations.length} rekomendasi</div></div>
   <button class="btn secondary" data-run="${r.id}">Lihat</button>
   </div>`,
         )
         .join("")
     : '<p class="muted">Belum ada simulasi yang diselesaikan.</p>'
 }
 </div>
 </div>`;

  document.querySelectorAll("[data-run]").forEach(
    (b) =>
      (b.onclick = () => {
        const r = rows.find((x) => x.id == b.dataset.run);
        resultPage(r);
      }),
  );
}

async function logout() {
  await api("/api/logout", { method: "POST" });
  currentUser = null;
  shell();
  home();
  toast("Kamu sudah keluar.");
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-page]");
  if (a) {
    e.preventDefault();
    go(a.dataset.page);
  }
});

(async () => {
  try {
    const d = await api("/api/me");
    currentUser = d.user;
    shell();
    if (currentUser) go("dashboard");
    else {
      shell();
      home();
    }
  } catch {
    shell();
    home();
  }
})();
