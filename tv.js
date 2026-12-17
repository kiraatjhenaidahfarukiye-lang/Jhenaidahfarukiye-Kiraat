// ============================================================================
// JHENAİDAH FARUKİYE • CINEMA BROADCAST HUD STUDIO MOTORU (tv.js?v=ist43)
// 1) 1920x1080 Kilitli Sahne Ölçekleyici (Sıfır Sağ Kesilme, Her Laptop & Vision TV'de %100 Zoom)
// 2) Gerçek Zamanlı Fraktal Şimşek Motoru (Dallanan Plazma Çekirdeği + Çift Çakma + Ekran Sarsıntısı)
// 3) 5 Fotorealistis Sinema 3D Mevsimi (Gece/Kandil, Kış/Kar, Sisli Yayla, Yaz/Çınar, Güneşli)
// 4) Gerçek 3D F1/MotoGP Render + 3D Altın Çerçeve + 3D Pirinç Kandil + Sıfır Bozuk Emoji
// ============================================================================
let TV_SUPABASE_URL = "";
let TV_SUPABASE_ANON_KEY = "";

const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MANEVI_EPOCH_MONDAY_ISO = "2026-07-20";

const THEME_LABELS = {
  gece: "Gece / Kandil",
  kis: "Kış / Kar",
  yayla: "Sisli Yayla",
  yaz: "Yaz & Çınar",
  gunesli: "Güneşli"
};

// Eski/diğer 11 tema kodları seçiliyse en yakın 5 Sinema 3D temaya pürüzsüz eşlenir
function normalizeSignatureTheme(raw) {
  const k = String(raw || "gece").trim().toLowerCase();
  if (k === "kis" || k === "ayaz") return "kis";
  if (k === "yayla" || k === "yagmur" || k === "deniz") return "yayla";
  if (k === "yaz") return "yaz";
  if (k === "gunesli" || k === "seher") return "gunesli";
  return "gece";
}

const DEFAULT_TV_CONFIG = {
  accessKey: "farukiye",
  theme: "gece",
  animMode: "acik",
  slideSec: 16,
  raceMode: "f1",
  vermediStyle: "dramatic",
  tickerText: "",
  hadisAr: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
  hadisTr: "Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.",
  hadisBn: "তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে কুরআন শিখে এবং অন্যকে শিখায়।",
  gallery: [],
  specialVideoUrl: "",
  specialVideoTitle: "Haftanın Özel Tebrik Videosu",
  specialVideoMuted: true,
  enabledSlides: {
    today: true,
    race: true,
    stars: true,
    redzone: true,
    weekly: true,
    hadis_gallery: true,
    manevi: true,
    video: true
  }
};

// Her şerit için gerçek 3D stüdyo F1/MotoGP görselleri + zarif takım renk tonu
const RACER_STYLE = [
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#f0c257", glow: "rgba(240,194,87,0.55)",  filter: "none" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#10b981", glow: "rgba(16,185,129,0.55)",  filter: "none" },
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#38bdf8", glow: "rgba(56,189,248,0.55)",  filter: "hue-rotate(-26deg) saturate(1.2)" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#f43f5e", glow: "rgba(244,63,94,0.55)",   filter: "hue-rotate(155deg) saturate(1.25)" },
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#a855f7", glow: "rgba(168,85,247,0.55)",  filter: "hue-rotate(48deg) saturate(1.25)" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#fb923c", glow: "rgba(251,146,60,0.55)",  filter: "hue-rotate(-95deg) saturate(1.2)" }
];

// Bozuk emoji kutusu oluşmaması için keskin satır içi SVG başlık ikonları
const ICONS = {
  chart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
  flag: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  trophy: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  bolt: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>',
  alert: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  mic: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>',
  play: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>'
};

const $ = (id) => document.getElementById(id);
const IS_DEMO_MODE = new URLSearchParams(window.location.search).get("demo") === "1";
let demoAllDone = true;

let tvConfig = { ...DEFAULT_TV_CONFIG, enabledSlides: { ...DEFAULT_TV_CONFIG.enabledSlides } };
let tvGroups = [];
let tvStudents = [];
let tvHzStudents = [];
let tvHolidays = [];
let tvLogs = [];
let tvHzLogs = [];
let tvManeviPlans = [];
let tvManeviCfg = {
  saliHocas: ["İsrafil Bhuyya He", "Ahmet Şerif He"],
  burdeHocas: ["Agus Arya He", "Abdul Rasyid He"],
  saliOffset: 0,
  burdeOffset: 0,
  cumaOffset: 0
};

let tvUnlocked = false;
let tvSlides = [];
let tvSlideIdx = 0;
let tvSubPage = 0;
let tvGalleryIdx = 0;
let tvPaused = false;
let tvSlideTimer = null;
let tvSubPageTimer = null;
let tvProgressRaf = null;
let tvSlideStartMs = 0;
let tvCurrentDurationMs = 16000;

// ============================================================================
// 1. 1920x1080 KESİN ÖLÇEKLEYİCİ (HER EKRANDA %100 ZOOMDA KUSURSUZ OTURUR!)
// ============================================================================
function fitTvCanvas() {
  const canvas = $("tvCanvas");
  if (!canvas) return;
  const vw = document.documentElement.clientWidth || window.innerWidth || 1920;
  const vh = document.documentElement.clientHeight || window.innerHeight || 1080;
  const scale = Math.min(vw / 1920, vh / 1080);
  canvas.style.transform = `scale(${scale.toFixed(6)})`;
}
fitTvCanvas();
window.addEventListener("resize", () => requestAnimationFrame(fitTvCanvas));
window.addEventListener("load", fitTvCanvas);
window.addEventListener("orientationchange", () => setTimeout(fitTvCanvas, 120));

// ============================================================================
// 2. 60FPS GERÇEK ZAMANLI FRAKTAL ŞİMŞEK + 5 MEVSİM FİZİK & KONFETİ MOTORU
// ============================================================================
const fx = {
  theme: "gece",
  confetti: false,
  redzone: false,
  particles: [],
  fogBanks: [],
  confBits: [],
  shootingStars: [],
  bolts: [],
  flashAlpha: 0,
  flashX: 960,
  nextBoltMs: 0,
  nextMeteorMs: 0
};

// Prosedürel Fraktal Midpoint-Displacement Şimşek Üretici (Her çakışta benzersiz gerçekçi dallanma!)
function subdivideBolt(x1, y1, x2, y2, disp, depth) {
  if (depth <= 0) return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * disp;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * disp * 0.28;
  const left = subdivideBolt(x1, y1, mx, my, disp * 0.54, depth - 1);
  const right = subdivideBolt(mx, my, x2, y2, disp * 0.54, depth - 1);
  left.pop();
  return left.concat(right);
}

function triggerFractalLightning(isCrimson = true) {
  if (tvConfig.animMode === "sabit") return;
  const startX = 240 + Math.random() * 1440;
  const startY = 80 + Math.random() * 60;
  const endX = startX + (Math.random() - 0.5) * 420;
  const endY = 660 + Math.random() * 340;
  const mainPts = subdivideBolt(startX, startY, endX, endY, 175, 5);

  const branches = [];
  const bCount = 3 + Math.floor(Math.random() * 4);
  for (let b = 0; b < bCount; b++) {
    const idx = 4 + Math.floor(Math.random() * Math.max(1, mainPts.length - 10));
    const origin = mainPts[idx];
    if (!origin) continue;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const bx = origin.x + dir * (90 + Math.random() * 210);
    const by = origin.y + 110 + Math.random() * 240;
    branches.push({
      pts: subdivideBolt(origin.x, origin.y, bx, by, 72, 4),
      width: 1.3 + Math.random() * 1.1
    });
  }

  const now = performance.now();
  fx.bolts.push({
    mainPts,
    branches,
    born: now,
    life: 520,
    isCrimson,
    doubleStrikeAt: 135 + Math.random() * 75
  });
  fx.flashAlpha = 0.42;
  fx.flashX = startX;

  // Büyük yıldırım çaktığında çok hafif sinematik ekran titreşimi (220ms)
  const cv = $("tvCanvas");
  if (cv) {
    cv.classList.remove("is-thunder-shake");
    void cv.offsetWidth;
    cv.classList.add("is-thunder-shake");
  }
}

function drawBoltPath(ctx, pts, width, glowColor, alpha) {
  if (pts.length < 2 || alpha <= 0.01) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Dış elektrik halosu
  ctx.strokeStyle = glowColor;
  ctx.globalAlpha = alpha * 0.45;
  ctx.lineWidth = width * 6.5;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();

  // Orta enerji katmanı
  ctx.strokeStyle = glowColor;
  ctx.globalAlpha = alpha * 0.85;
  ctx.lineWidth = width * 2.4;
  ctx.stroke();

  // Beyaz plazma çekirdeği
  ctx.strokeStyle = "#ffffff";
  ctx.globalAlpha = Math.min(1, alpha * 1.15);
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function initThemeParticles(theme) {
  fx.theme = normalizeSignatureTheme(theme);
  const list = [];
  if (fx.theme === "kis") {
    // 3 Katmanlı Derinlikli Kar Yağışı (Arka: ince hızlı, Orta: keskin, Ön: büyük bokeh)
    for (let i = 0; i < 110; i++) {
      const layer = i < 55 ? 0 : (i < 92 ? 1 : 2);
      list.push({
        layer,
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        r: layer === 0 ? (1.4 + Math.random() * 1.4) : (layer === 1 ? (2.8 + Math.random() * 2.2) : (6.5 + Math.random() * 5.5)),
        vy: layer === 0 ? (0.9 + Math.random() * 0.9) : (layer === 1 ? (1.6 + Math.random() * 1.4) : (2.6 + Math.random() * 1.8)),
        vx: -0.4 - layer * 0.35 + (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.42 : (layer === 1 ? 0.76 : 0.34)
      });
    }
  } else if (fx.theme === "yaz") {
    // 3D Dönen Altın-Bakır Çınar Yaprakları + Işık Zerreleri
    for (let i = 0; i < 42; i++) {
      const isLeaf = i < 22;
      list.push({
        isLeaf,
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        r: isLeaf ? (9 + Math.random() * 9) : (2 + Math.random() * 3.5),
        vx: isLeaf ? (0.8 + Math.random() * 1.3) : (0.2 + Math.random() * 0.4),
        vy: isLeaf ? (0.8 + Math.random() * 1.2) : (-0.3 - Math.random() * 0.4),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.045,
        tilt: Math.random() * Math.PI * 2,
        vtilt: 0.02 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        alpha: isLeaf ? (0.55 + Math.random() * 0.35) : (0.3 + Math.random() * 0.45),
        hue: i % 3 === 0 ? "#f59e0b" : (i % 3 === 1 ? "#d97706" : "#b45309")
      });
    }
  } else if (fx.theme === "yayla") {
    // Sisli Yayla: Paralaks Akan Hacimli Sis Kümeleri + Nem Zerreleri
    fx.fogBanks = [];
    for (let f = 0; f < 9; f++) {
      fx.fogBanks.push({
        x: Math.random() * 2200 - 200,
        y: 660 + Math.random() * 380,
        rx: 320 + Math.random() * 360,
        ry: 95 + Math.random() * 110,
        vx: (f % 2 === 0 ? 1 : -1) * (0.28 + Math.random() * 0.45),
        alpha: 0.09 + Math.random() * 0.09
      });
    }
    for (let i = 0; i < 45; i++) {
      list.push({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        r: 2 + Math.random() * 4.5,
        vx: 0.3 + Math.random() * 0.5,
        vy: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.28
      });
    }
  } else if (fx.theme === "gunesli") {
    // Güneşli: Yüzen Altın Işık Bokeh Halkaları & Parıltılar
    for (let i = 0; i < 52; i++) {
      list.push({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        r: 3 + Math.random() * 14,
        vx: -0.35 - Math.random() * 0.4,
        vy: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.10 + Math.random() * 0.22
      });
    }
  } else {
    // Gece / Kandil: Kırpışan Yıldızlar + Yükselen Altın Kandil Zerreleri
    for (let i = 0; i < 65; i++) {
      const isStar = i < 36;
      list.push({
        isStar,
        x: Math.random() * 1920,
        y: isStar ? Math.random() * 620 : Math.random() * 1080,
        r: isStar ? (1.1 + Math.random() * 1.8) : (2.2 + Math.random() * 4.2),
        vy: isStar ? 0 : (-0.35 - Math.random() * 0.65),
        phase: Math.random() * Math.PI * 2,
        alpha: isStar ? (0.35 + Math.random() * 0.6) : (0.18 + Math.random() * 0.42)
      });
    }
  }
  fx.particles = list;
}

function initConfetti() {
  const colors = ["#fff0b8", "#f0c257", "#34d399", "#fbbf24", "#ffffff", "#60a5fa"];
  fx.confBits = Array.from({ length: 72 }, (_, i) => ({
    x: Math.random() * 1920,
    y: -Math.random() * 900,
    w: 8 + Math.random() * 10,
    h: 12 + Math.random() * 12,
    vy: 2.3 + Math.random() * 2.8,
    vx: (Math.random() - 0.5) * 1.5,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.14,
    color: colors[i % colors.length]
  }));
}

function drawMapleLeaf(ctx, x, y, r, rot, tilt, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(tilt)));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.35, -r * 0.35);
  ctx.lineTo(r * 0.95, -r * 0.25);
  ctx.lineTo(r * 0.45, r * 0.2);
  ctx.lineTo(r * 0.65, r * 0.85);
  ctx.lineTo(0, r * 0.5);
  ctx.lineTo(-r * 0.65, r * 0.85);
  ctx.lineTo(-r * 0.45, r * 0.2);
  ctx.lineTo(-r * 0.95, -r * 0.25);
  ctx.lineTo(-r * 0.35, -r * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function startAmbientCanvasLoop() {
  const canvas = $("tvAmbientCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  initThemeParticles(tvConfig.theme);
  initConfetti();

  const renderFrame = (now) => {
    requestAnimationFrame(renderFrame);
    ctx.clearRect(0, 0, 1920, 1080);
    if (tvConfig.animMode === "sabit") return;

    // A) KIRMIZI BÖLGE: GERÇEK ZAMANLI FRAKTAL ŞİMŞEK + YÜKSELEN KIRMIZI KIVILCIMLAR
    if (fx.redzone) {
      if (now > fx.nextBoltMs) {
        triggerFractalLightning(true);
        fx.nextBoltMs = now + 2600 + Math.random() * 3400;
      }

      // Bulut içi aydınlanma parıltısı
      if (fx.flashAlpha > 0.005) {
        const g = ctx.createRadialGradient(fx.flashX, 120, 20, fx.flashX, 340, 920);
        g.addColorStop(0, `rgba(255, 210, 200, ${fx.flashAlpha.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(220, 38, 38, ${(fx.flashAlpha * 0.55).toFixed(3)})`);
        g.addColorStop(1, "rgba(220, 38, 38, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1920, 1080);
        fx.flashAlpha *= 0.84;
      }

      // Yükselen kor kıvılcımlar
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.phase += 0.03;
        p.y -= (1.4 + (i % 4) * 0.55);
        p.x += Math.sin(p.phase) * 0.9;
        if (p.y < -15) { p.y = 1095; p.x = Math.random() * 1920; }
        const rad = 3 + (i % 4) * 1.4;
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2.2);
        gr.addColorStop(0, "rgba(255, 237, 213, 0.92)");
        gr.addColorStop(0.45, "rgba(239, 68, 68, 0.55)");
        gr.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Aktif fraktal şimşekleri çiz (çift çakma dahil!)
      for (let i = fx.bolts.length - 1; i >= 0; i--) {
        const b = fx.bolts[i];
        const age = now - b.born;
        if (age > b.life) { fx.bolts.splice(i, 1); continue; }
        let alpha = 1 - (age / b.life);
        // Gerçekçi çift çakma (re-strike) sönüm eğrisi
        if (age > 75 && age < b.doubleStrikeAt) alpha *= 0.22;
        else if (age >= b.doubleStrikeAt && age < b.doubleStrikeAt + 85) alpha = 0.96;
        const glow = b.isCrimson ? "#f87171" : "#93c5fd";
        drawBoltPath(ctx, b.mainPts, 3.0, glow, alpha);
        for (let k = 0; k < b.branches.length; k++) {
          drawBoltPath(ctx, b.branches[k].pts, b.branches[k].width, glow, alpha * 0.8);
        }
      }
      return;
    }

    // B) 5 MAKSİMİZE SİNEMA MEVSİMİ FİZİK MOTORU
    const th = fx.theme;
    if (th === "kis") {
      const wind = Math.sin(now * 0.00045) * 0.85;
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.phase += 0.02;
        p.y += p.vy;
        p.x += p.vx + wind * (p.layer + 1) * 0.45 + Math.sin(p.phase) * 0.5;
        if (p.y > 1105) { p.y = -20; p.x = Math.random() * 1980; }
        if (p.x < -30) p.x = 1950;
        if (p.x > 1960) p.x = -20;
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2);
        gr.addColorStop(0, `rgba(248, 252, 255, ${p.alpha})`);
        gr.addColorStop(0.55, `rgba(219, 234, 254, ${(p.alpha * 0.55).toFixed(2)})`);
        gr.addColorStop(1, "rgba(219, 234, 254, 0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (th === "yayla") {
      // Paralaks akan hacimli sis bulutları
      for (let f = 0; f < fx.fogBanks.length; f++) {
        const fb = fx.fogBanks[f];
        fb.x += fb.vx;
        if (fb.x > 2250) fb.x = -350;
        if (fb.x < -380) fb.x = 2220;
        ctx.save();
        ctx.translate(fb.x, fb.y);
        ctx.scale(1, fb.ry / fb.rx);
        const fg = ctx.createRadialGradient(0, 0, 10, 0, 0, fb.rx);
        fg.addColorStop(0, `rgba(204, 251, 241, ${fb.alpha})`);
        fg.addColorStop(0.55, `rgba(153, 246, 228, ${(fb.alpha * 0.4).toFixed(3)})`);
        fg.addColorStop(1, "rgba(153, 246, 228, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, fb.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.phase += 0.015;
        p.x += p.vx;
        p.y += Math.sin(p.phase) * 0.35;
        if (p.x > 1940) { p.x = -20; p.y = Math.random() * 1080; }
        ctx.fillStyle = `rgba(204, 251, 241, ${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (th === "yaz") {
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.phase += 0.022;
        if (p.isLeaf) {
          p.x += p.vx + Math.sin(p.phase) * 1.1;
          p.y += p.vy;
          p.rot += p.vrot;
          p.tilt += p.vtilt;
          if (p.y > 1110 || p.x > 1960) { p.y = -25; p.x = Math.random() * 1700 - 100; }
          drawMapleLeaf(ctx, p.x, p.y, p.r, p.rot, p.tilt, p.hue, p.alpha);
        } else {
          p.y += p.vy;
          p.x += Math.sin(p.phase) * 0.5;
          if (p.y < -15) { p.y = 1095; p.x = Math.random() * 1920; }
          const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
          gr.addColorStop(0, `rgba(254, 243, 199, ${p.alpha})`);
          gr.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (th === "gunesli") {
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.phase += 0.018;
        p.x += p.vx;
        p.y += p.vy + Math.sin(p.phase) * 0.35;
        if (p.x < -30 || p.y > 1110) { p.x = 1940 * Math.random() + 100; p.y = -25; }
        const tw = 0.65 + 0.35 * Math.sin(p.phase * 1.5);
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2);
        gr.addColorStop(0, `rgba(255, 251, 235, ${(p.alpha * tw).toFixed(3)})`);
        gr.addColorStop(0.5, `rgba(251, 191, 36, ${(p.alpha * tw * 0.45).toFixed(3)})`);
        gr.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Gece / Kandil: Kırpışan Yıldızlar + Kayar Yıldız (Shooting Star) + Altın Kandil Zerreleri
      if (now > fx.nextMeteorMs) {
        fx.shootingStars.push({
          x: 420 + Math.random() * 1350,
          y: 110 + Math.random() * 200,
          vx: -11 - Math.random() * 5,
          vy: 4.5 + Math.random() * 3,
          life: 1.0
        });
        fx.nextMeteorMs = now + 7000 + Math.random() * 8000;
      }
      for (let m = fx.shootingStars.length - 1; m >= 0; m--) {
        const s = fx.shootingStars[m];
        s.x += s.vx; s.y += s.vy; s.life -= 0.025;
        if (s.life <= 0) { fx.shootingStars.splice(m, 1); continue; }
        const lg = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
        lg.addColorStop(0, `rgba(255, 248, 220, ${s.life.toFixed(2)})`);
        lg.addColorStop(1, "rgba(255, 248, 220, 0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8);
        ctx.stroke();
      }
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        p.phase += 0.026;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(p.phase));
        if (!p.isStar) {
          p.y += p.vy;
          p.x += Math.sin(p.phase) * 0.45;
          if (p.y < -20) { p.y = 1095; p.x = Math.random() * 1920; }
        }
        const rad = p.isStar ? p.r * 1.8 : p.r * 2.5;
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        gr.addColorStop(0, `rgba(255, 242, 194, ${(p.alpha * tw).toFixed(2)})`);
        gr.addColorStop(1, "rgba(240, 194, 87, 0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // C) ÖDÜL SAHNESİ / TAM KADRO ALTIN KONFETİ YAĞMURU
    if (fx.confetti) {
      for (let i = 0; i < fx.confBits.length; i++) {
        const c = fx.confBits[i];
        c.y += c.vy;
        c.x += c.vx + Math.sin(c.rot) * 0.9;
        c.rot += c.vrot;
        if (c.y > 1105) { c.y = -25; c.x = Math.random() * 1920; }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.88;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * (0.45 + 0.55 * Math.abs(Math.cos(c.rot))));
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  };
  requestAnimationFrame(renderFrame);
}

// ============================================================================
// 3. YARDIMCI TARİH & DURUM FONKSİYONLARI (BDT UTC+6)
// ============================================================================
function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function getBdtNow() {
  const bdt = new Date(Date.now() + 6 * 60 * 60 * 1000);
  const y = bdt.getUTCFullYear(), m = bdt.getUTCMonth(), d = bdt.getUTCDate(), dow = bdt.getUTCDay();
  const hh = String(bdt.getUTCHours()).padStart(2, "0"), mm = String(bdt.getUTCMinutes()).padStart(2, "0");
  const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return { iso, y, m, d, dow, hh, mm, dateText: `${d} ${MONTHS_TR[m]} ${y} • ${DAYS_TR[dow]}` };
}
function parseISO(iso) {
  const [y, m, d] = String(iso || "2026-01-01").slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
}
function addDaysISO(iso, delta) {
  const dt = parseISO(iso);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function getMondayISO(iso) {
  const dt = parseISO(iso);
  const dow = dt.getUTCDay();
  dt.setUTCDate(dt.getUTCDate() - (dow === 0 ? 6 : dow - 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function getWeekIndexFromEpoch(mondayISO) {
  return Math.round((parseISO(mondayISO).getTime() - parseISO(MANEVI_EPOCH_MONDAY_ISO).getTime()) / (7 * 86400000));
}
function normalizeNevi(raw) {
  const v = String(raw || "HAFIZLIK").trim().toUpperCase().replace(/İ/g, "I").replace(/ı/g, "I").replace(/\s+/g, "_");
  if (v === "HAFIZLIK_B" || v === "HAFIZLIKB") return "HAFIZLIK_B";
  if (v === "HAZIRLIK" || v === "YENI_HAZIRLIK") return "HAZIRLIK";
  return "HAFIZLIK";
}
function getNeviLabel(nv) {
  const n = normalizeNevi(nv);
  return n === "HAFIZLIK_B" ? "Hafızlık B" : (n === "HAZIRLIK" ? "Hazırlık" : "Hafızlık");
}
function isVerdi(st) { const v = String(st || "").trim(); return v === "Setor" || v === "Verdi"; }
function isVermedi(st) { const v = String(st || "").trim(); return v === "Tidak Setor" || v === "Vermedi" || v === "Vermeyen"; }
function isHolidayForGroup(groupId, dateISO) {
  if (parseISO(dateISO).getUTCDay() === 0) return true;
  for (let i = 0; i < tvHolidays.length; i++) {
    const h = tvHolidays[i];
    if (h.type === "KONTROL_3AY") continue;
    if ((h.groupId === "ALL" || h.groupId === groupId) && h.start <= dateISO && dateISO <= h.end) return true;
  }
  return false;
}
function trLower(str) {
  const s = String(str || "").replace(/i\u0307/g, "i").replace(/I\u0307/g, "i");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    out += c === "İ" ? "i" : (c === "I" ? "ı" : c.toLowerCase());
  }
  return out;
}
function formatName(raw) {
  const clean = String(raw || "").replace(/i\u0307/g, "i").trim().replace(/\s+/g, " ");
  if (!clean) return "—";
  return clean.split(" ").map(w => {
    const lw = trLower(w);
    if (!lw) return "";
    const f = lw[0];
    return (f === "i" ? "İ" : (f === "ı" ? "I" : f.toUpperCase())) + lw.slice(1);
  }).join(" ");
}
function getInitials(name) {
  const parts = formatName(name).split(" ").filter(Boolean);
  if (!parts.length) return "T";
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function formatShortDateRange(startISO, endISO) {
  const d1 = parseISO(startISO), d2 = parseISO(endISO);
  const m1 = MONTHS_TR[d1.getUTCMonth()] || "", m2 = MONTHS_TR[d2.getUTCMonth()] || "";
  return d1.getUTCMonth() === d2.getUTCMonth() ? `${d1.getUTCDate()}–${d2.getUTCDate()} ${m1}` : `${d1.getUTCDate()} ${m1} – ${d2.getUTCDate()} ${m2}`;
}

// ============================================================================
// 4. SUPABASE SALT OKUNUR VERİ ÇEKME & DEMO VERİ ÜRETİCİ
// ============================================================================
async function resolveSupabaseCredentials() {
  if (TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY) return true;
  try {
    const resp = await fetch("app.js?v=ist43", { cache: "no-store" });
    if (resp.ok) {
      const txt = await resp.text();
      const mUrl = txt.match(/const\s+SUPABASE_URL\s*=\s*["']([^"']+)["']/);
      const mKey = txt.match(/const\s+SUPABASE_ANON_KEY\s*=\s*["']([^"']+)["']/);
      if (mUrl && mUrl[1]) TV_SUPABASE_URL = mUrl[1].trim();
      if (mKey && mKey[1]) TV_SUPABASE_ANON_KEY = mKey[1].trim();
    }
  } catch (_) {}
  return Boolean(TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY);
}

async function tvSbFetch(path) {
  const root = TV_SUPABASE_URL.replace(/\/+$/, "");
  const restBase = root.endsWith("/rest/v1") ? root : `${root}/rest/v1`;
  const resp = await fetch(`${restBase}${path}`, {
    cache: "no-store",
    headers: { apikey: TV_SUPABASE_ANON_KEY, Authorization: `Bearer ${TV_SUPABASE_ANON_KEY}`, "Content-Type": "application/json" }
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return await resp.json();
}

function normalizeTvConfig(raw) {
  const c = (raw && typeof raw === "object") ? raw : {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  return {
    accessKey: String(c.access_key ?? DEFAULT_TV_CONFIG.accessKey).trim(),
    theme: normalizeSignatureTheme(c.theme || DEFAULT_TV_CONFIG.theme),
    animMode: String(c.anim_mode || DEFAULT_TV_CONFIG.animMode).trim(),
    slideSec: Math.min(45, Math.max(8, Number(c.slide_sec) || DEFAULT_TV_CONFIG.slideSec)),
    raceMode: String(c.race_mode || DEFAULT_TV_CONFIG.raceMode).trim() === "motogp" ? "motogp" : "f1",
    vermediStyle: String(c.vermedi_style || DEFAULT_TV_CONFIG.vermediStyle).trim() === "classic" ? "classic" : "dramatic",
    tickerText: String(c.ticker_text || "").trim(),
    hadisAr: String(c.hadis_ar || DEFAULT_TV_CONFIG.hadisAr).trim(),
    hadisTr: String(c.hadis_tr || DEFAULT_TV_CONFIG.hadisTr).trim(),
    hadisBn: String(c.hadis_bn || DEFAULT_TV_CONFIG.hadisBn).trim(),
    gallery: Array.isArray(c.gallery) ? c.gallery.filter(g => g && g.img) : [],
    specialVideoUrl: String(c.special_video_url || "").trim(),
    specialVideoTitle: String(c.special_video_title || DEFAULT_TV_CONFIG.specialVideoTitle).trim(),
    specialVideoMuted: c.special_video_muted !== false,
    enabledSlides: {
      today: en.today !== false, race: en.race !== false, stars: en.stars !== false, redzone: en.redzone !== false,
      weekly: en.weekly !== false, hadis_gallery: en.hadis_gallery !== false, manevi: en.manevi !== false, video: en.video !== false
    }
  };
}

function loadDemoDataset() {
  const bdt = getBdtNow();
  const mon = getMondayISO(bdt.iso);
  const d0 = mon, d1 = addDaysISO(mon, 1), d2 = addDaysISO(mon, 2), d3 = addDaysISO(mon, 3);
  const today = bdt.iso;

  tvGroups = [
    { id: "Agus He", title: "Agus He", leader: "Agus Arya He", flower: "●", nevi: "HAFIZLIK", idx: 0 },
    { id: "Şerif He", title: "Şerif He", leader: "Ahmet Şerif He", flower: "●", nevi: "HAFIZLIK", idx: 1 },
    { id: "Masud He", title: "Masud He", leader: "Masud He", flower: "●", nevi: "HAFIZLIK_B", idx: 2 },
    { id: "Raşit He", title: "Raşit He", leader: "Abdul Rasyid He", flower: "●", nevi: "HAFIZLIK", idx: 3 },
    { id: "Hazırlık 1", title: "Hazırlık A", leader: "İsrafil Bhuyya He", flower: "●", nevi: "HAZIRLIK", idx: 4 }
  ];
  tvStudents = [
    { id: "d1", name: "Muhammed Yusuf", group: "Agus He", juz: 14, tur: 2, dersMode: "YENI", photoUrl: "" },
    { id: "d2", name: "Ahmet Bilal", group: "Şerif He", juz: 22, tur: 3, dersMode: "YENI", photoUrl: "" },
    { id: "d3", name: "Ömer Faruk", group: "Masud He", juz: 8, tur: 1, dersMode: "YENI", photoUrl: "" },
    { id: "d4", name: "Abdullah Enes", group: "Raşit He", juz: 30, tur: 4, dersMode: "HAFIZ", photoUrl: "" },
    { id: "d5", name: "Muhammed Ali", group: "Şerif He", juz: 11, tur: 1, dersMode: "YENI", photoUrl: "" },
    { id: "d6", name: "Bilal Hüseyin", group: "Masud He", juz: 17, tur: 2, dersMode: "YENI", photoUrl: "" },
    { id: "d7", name: "Abdullah Faruk", group: "Raşit He", juz: 9, tur: 1, dersMode: "YENI", photoUrl: "" },
    { id: "d8", name: "Tarık İslam", group: "Agus He", juz: 19, tur: 2, dersMode: "YENI", photoUrl: "" }
  ];
  tvHzStudents = [
    { id: "h1", name: "İbrahim Hamza", group: "Hazırlık 1", photoUrl: "" },
    { id: "h2", name: "Süleyman Emre", group: "Hazırlık 1", photoUrl: "" },
    { id: "h3", name: "Talha Hasan", group: "Hazırlık 1", photoUrl: "" }
  ];
  tvHolidays = [];
  tvLogs = [
    { date: d0, group: "Agus He", studentId: "d1", status: "Setor" },
    { date: d1, group: "Agus He", studentId: "d1", status: "Setor" },
    { date: today, group: "Agus He", studentId: "d1", status: "Setor" },
    { date: d0, group: "Şerif He", studentId: "d2", status: "Setor" },
    { date: d1, group: "Şerif He", studentId: "d2", status: "Setor" },
    { date: today, group: "Şerif He", studentId: "d2", status: "Setor" },
    { date: d0, group: "Masud He", studentId: "d3", status: "Setor" },
    { date: today, group: "Masud He", studentId: "d3", status: "Setor" },
    { date: d0, group: "Raşit He", studentId: "d4", status: "Setor" },
    { date: today, group: "Raşit He", studentId: "d4", status: "Setor" },
    { date: addDaysISO(today, -1), group: "Şerif He", studentId: "d5", status: "Tidak Setor" },
    { date: today, group: "Şerif He", studentId: "d5", status: "Tidak Setor" },
    { date: d0, group: "Masud He", studentId: "d6", status: "Tidak Setor" },
    { date: d1, group: "Masud He", studentId: "d6", status: "Setor" },
    { date: d2, group: "Masud He", studentId: "d6", status: "Tidak Setor" },
    { date: today, group: "Masud He", studentId: "d6", status: "Tidak Setor" },
    { date: d0, group: "Raşit He", studentId: "d7", status: "Tidak Setor" },
    { date: d1, group: "Raşit He", studentId: "d7", status: "Tidak Setor" },
    { date: d2, group: "Raşit He", studentId: "d7", status: "Tidak Setor" },
    { date: d3, group: "Raşit He", studentId: "d7", status: "Tidak Setor" },
    { date: today, group: "Raşit He", studentId: "d7", status: "Tidak Setor" },
    { date: d0, group: "Agus He", studentId: "d8", status: "Setor" },
    { date: today, group: "Agus He", studentId: "d8", status: "Tidak Setor" }
  ];
  tvHzLogs = [
    { date: d0, group: "Hazırlık 1", studentId: "h1", status: "Setor" },
    { date: today, group: "Hazırlık 1", studentId: "h1", status: "Setor" },
    { date: d0, group: "Hazırlık 1", studentId: "h2", status: "Setor" },
    { date: today, group: "Hazırlık 1", studentId: "h2", status: "Setor" },
    { date: addDaysISO(today, -1), group: "Hazırlık 1", studentId: "h3", status: "Tidak Setor" },
    { date: today, group: "Hazırlık 1", studentId: "h3", status: "Tidak Setor" }
  ];
  if (!demoAllDone) tvLogs = tvLogs.filter(l => !(l.group === "Masud He" && l.date === today));
  tvManeviPlans = [{ weekNo: 22, startDate: mon, endDate: addDaysISO(mon, 6), mevzu: "Kur'an Ehlinin Fazileti ve İhlas", hoca: "Şerif Prodhania He" }];
}

async function fetchLiveTvData() {
  if (IS_DEMO_MODE) { loadDemoDataset(); return; }
  const okCreds = await resolveSupabaseCredentials();
  if (!okCreds) throw new Error("app.js içinde SUPABASE_URL ve SUPABASE_ANON_KEY henüz ayarlanmamış.");

  const bdt = getBdtNow();
  const weekMon = getMondayISO(bdt.iso);
  const prevSat = addDaysISO(weekMon, -2);
  const weekSun = addDaysISO(weekMon, 6);

  const [cfgRows, grpRows, stRows, hzRows, holRows, logRows, hzLogRows, manPlans, manCfg] = await Promise.all([
    tvSbFetch("/tv_config?id=eq.main&select=*").catch(() => []),
    tvSbFetch("/groups?select=id,title,leader,flower,nevi&order=sort_order.asc,id.asc").catch(() => []),
    tvSbFetch("/students?select=id,name,group_id,juz,tur,sayfa,hafiz_pages,ders_mode,photo_url&order=id.asc")
      .catch(() => tvSbFetch("/students?select=id,name,group_id,juz,tur,sayfa,hafiz_pages,ders_mode&order=id.asc").catch(() => [])),
    tvSbFetch("/hazirlik_students?select=id,name,group_id,photo_url&order=id.asc")
      .catch(() => tvSbFetch("/hazirlik_students?select=id,name,group_id&order=id.asc").catch(() => [])),
    tvSbFetch("/holidays?select=id,group_id,type,start_date,end_date,note").catch(() => []),
    tvSbFetch(`/attendance_logs?log_date=gte.${prevSat}&log_date=lte.${weekSun}&select=log_date,group_id,student_id,student_name,status&order=id.asc&limit=5000`).catch(() => []),
    tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${prevSat}&log_date=lte.${weekSun}&select=log_date,group_id,student_id,student_name,status&order=id.asc&limit=5000`).catch(() => []),
    tvSbFetch("/manevi_sohbet_plans?select=week_no,start_date,end_date,mevzu,hoca_name&order=start_date.asc,week_no.asc").catch(() => []),
    tvSbFetch("/manevi_program_config?id=eq.main&select=sali_hocas,burde_hocas,sali_offset,burde_offset,cuma_offset").catch(() => [])
  ]);

  if (Array.isArray(cfgRows) && cfgRows[0]) tvConfig = normalizeTvConfig(cfgRows[0]);
  tvGroups = (grpRows || []).map((g, i) => ({
    id: String(g.id).trim(), title: String(g.title || g.id).trim(), leader: String(g.leader || "").trim(),
    flower: String(g.flower || "●").trim(), nevi: normalizeNevi(g.nevi), idx: i
  }));
  tvStudents = (stRows || []).map(s => ({
    id: String(s.id).trim(), name: String(s.name || "").trim(), group: String(s.group_id || "").trim(),
    juz: Math.min(30, Math.max(1, Number(s.juz) || 1)), tur: Math.max(1, Number(s.tur) || 1),
    dersMode: String(s.ders_mode || "YENI").trim().toUpperCase(), photoUrl: String(s.photo_url || "").trim()
  })).filter(s => s.name);
  tvHzStudents = (hzRows || []).map(h => ({
    id: String(h.id).trim(), name: String(h.name || "").trim(), group: String(h.group_id || "").trim(),
    photoUrl: String(h.photo_url || "").trim()
  })).filter(h => h.name);
  tvHolidays = (holRows || []).map(h => ({
    groupId: String(h.group_id || "ALL").trim(), type: String(h.type || "TATIL").trim(),
    start: String(h.start_date || "").slice(0, 10), end: String(h.end_date || h.start_date || "").slice(0, 10)
  }));
  tvLogs = (logRows || []).map(l => ({
    date: String(l.log_date || "").slice(0, 10), group: String(l.group_id || "").trim(),
    studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim()
  }));
  tvHzLogs = (hzLogRows || []).map(l => ({
    date: String(l.log_date || "").slice(0, 10), group: String(l.group_id || "").trim(),
    studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim()
  }));
  if (Array.isArray(manPlans) && manPlans.length) {
    tvManeviPlans = manPlans.map(p => ({
      weekNo: Number(p.week_no) || 1, startDate: String(p.start_date || "").slice(0, 10),
      endDate: String(p.end_date || "").slice(0, 10), mevzu: String(p.mevzu || "").trim(), hoca: String(p.hoca_name || "").trim()
    }));
  }
  if (Array.isArray(manCfg) && manCfg[0]) {
    const mc = manCfg[0];
    tvManeviCfg = {
      saliHocas: Array.isArray(mc.sali_hocas) && mc.sali_hocas.length >= 2 ? mc.sali_hocas : tvManeviCfg.saliHocas,
      burdeHocas: Array.isArray(mc.burde_hocas) && mc.burde_hocas.length >= 2 ? mc.burde_hocas : tvManeviCfg.burdeHocas,
      saliOffset: Number(mc.sali_offset) || 0, burdeOffset: Number(mc.burde_offset) || 0, cumaOffset: Number(mc.cuma_offset) || 0
    };
  }
}

// ============================================================================
// 5. CANLI İSTATİSTİK & ANALİZ MOTORU
// ============================================================================
function computeAllTvAnalytics() {
  const bdt = getBdtNow();
  const todayISO = bdt.iso;
  const weekMon = getMondayISO(todayISO);
  const weekSat = addDaysISO(weekMon, 5);
  const prevSat = addDaysISO(weekMon, -2);
  const todayCap = todayISO <= weekSat ? todayISO : weekSat;

  const hafLogMap = new Map();
  tvLogs.forEach(l => hafLogMap.set(`${l.date}__${l.studentId}`, l.status));
  const hzLogMap = new Map();
  tvHzLogs.forEach(l => hzLogMap.set(`${l.date}__${l.studentId}`, l.status));

  const hafGroups = tvGroups.filter(g => g.nevi !== "HAZIRLIK");
  const hzGroups = tvGroups.filter(g => g.nevi === "HAZIRLIK");
  const defaultHzGid = hzGroups[0] ? hzGroups[0].id : "HAZIRLIK";

  function evalStudentStats(sid, isHz) {
    const lMap = isHz ? hzLogMap : hafLogMap;
    let weeklyVerdi = 0, weeklyVermedi = 0;
    let dScan = weekMon;
    while (dScan <= todayCap) {
      const st = lMap.get(`${dScan}__${sid}`) || "";
      if (isVerdi(st)) weeklyVerdi++;
      else if (isVermedi(st)) weeklyVermedi++;
      dScan = addDaysISO(dScan, 1);
    }
    const todaySt = lMap.get(`${todayISO}__${sid}`) || "";
    let anchor = todayISO;
    if (!isVermedi(todaySt)) {
      let scan = todayCap;
      anchor = "";
      while (scan >= weekMon) {
        if (isVermedi(lMap.get(`${scan}__${sid}`))) { anchor = scan; break; }
        scan = addDaysISO(scan, -1);
      }
    }
    let streak = 0;
    if (anchor) {
      let broken = false, cur = anchor;
      while (cur >= weekMon) {
        const st = lMap.get(`${cur}__${sid}`) || "";
        if (isVermedi(st)) streak++;
        else if (isVerdi(st)) { broken = true; break; }
        cur = addDaysISO(cur, -1);
      }
      if (!broken && isVermedi(lMap.get(`${weekMon}__${sid}`)) && isVermedi(lMap.get(`${prevSat}__${sid}`))) streak += 1;
    }
    return { todaySt, weeklyVerdi, weeklyVermedi, streak };
  }

  let hafVerdi = 0, hafVermedi = 0, hafIzin = 0, hzVerdi = 0, hzVermedi = 0, hzIzin = 0;
  const groupStatuses = [], todayVermeyenler = [], weeklyFlagged = [], weeklyStars = [], raceStandings = [];

  hafGroups.forEach(g => {
    const sts = tvStudents.filter(s => s.group === g.id);
    if (!sts.length) return;
    const isHol = isHolidayForGroup(g.id, todayISO);
    let gVerdi = 0, gVermedi = 0, gIzin = 0, gPend = 0, wVerdiTot = 0, wActiveTot = 0;
    sts.forEach(st => {
      const ev = evalStudentStats(st.id, false);
      wVerdiTot += ev.weeklyVerdi; wActiveTot += (ev.weeklyVerdi + ev.weeklyVermedi);
      if (!isHol) {
        if (isVerdi(ev.todaySt)) { gVerdi++; hafVerdi++; }
        else if (isVermedi(ev.todaySt)) {
          gVermedi++; hafVermedi++;
          todayVermeyenler.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, neviLabel: getNeviLabel(g.nevi), photoUrl: st.photoUrl, streak: ev.streak, weeklyVermedi: ev.weeklyVermedi });
        } else if (ev.todaySt) { gIzin++; hafIzin++; }
        else gPend++;
      }
      if (ev.streak >= 2 || ev.weeklyVermedi >= 3) {
        weeklyFlagged.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, neviLabel: getNeviLabel(g.nevi), photoUrl: st.photoUrl, streak: ev.streak, weeklyVermedi: ev.weeklyVermedi });
      } else if (ev.weeklyVerdi >= 1 && ev.weeklyVermedi === 0) {
        weeklyStars.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, meta: `${g.title} • ${st.dersMode === "HAFIZ" ? "Hafız" : `${st.juz}. Cüz`}`, photoUrl: st.photoUrl, daysVerdi: ev.weeklyVerdi });
      }
    });
    if (!isHol) groupStatuses.push({ id: g.id, title: g.title, neviLabel: getNeviLabel(g.nevi), total: sts.length, verdi: gVerdi, vermedi: gVermedi, waiting: gPend > 0 && (gVerdi + gVermedi + gIzin) < sts.length });
    raceStandings.push({ id: g.id, title: g.title, neviLabel: getNeviLabel(g.nevi), pct: wActiveTot > 0 ? Math.round((wVerdiTot / wActiveTot) * 100) : 0, verdi: wVerdiTot });
  });

  const effHz = hzGroups.length ? hzGroups : (tvHzStudents.length ? [{ id: "HAZIRLIK", title: "Hazırlık", nevi: "HAZIRLIK" }] : []);
  effHz.forEach(g => {
    const sts = hzGroups.length ? tvHzStudents.filter(hs => (hs.group || defaultHzGid) === g.id) : tvHzStudents;
    if (!sts.length) return;
    const isHol = isHolidayForGroup(g.id, todayISO);
    let gVerdi = 0, gVermedi = 0, gIzin = 0, gPend = 0, wVerdiTot = 0, wActiveTot = 0;
    sts.forEach(hs => {
      const ev = evalStudentStats(hs.id, true);
      wVerdiTot += ev.weeklyVerdi; wActiveTot += (ev.weeklyVerdi + ev.weeklyVermedi);
      if (!isHol) {
        if (isVerdi(ev.todaySt)) { gVerdi++; hzVerdi++; }
        else if (isVermedi(ev.todaySt)) {
          gVermedi++; hzVermedi++;
          todayVermeyenler.push({ id: hs.id, name: formatName(hs.name), groupTitle: g.title, neviLabel: "Hazırlık", photoUrl: hs.photoUrl, streak: ev.streak, weeklyVermedi: ev.weeklyVermedi });
        } else if (ev.todaySt) { gIzin++; hzIzin++; }
        else gPend++;
      }
      if (ev.streak >= 2 || ev.weeklyVermedi >= 3) {
        weeklyFlagged.push({ id: hs.id, name: formatName(hs.name), groupTitle: g.title, neviLabel: "Hazırlık", photoUrl: hs.photoUrl, streak: ev.streak, weeklyVermedi: ev.weeklyVermedi });
      } else if (ev.weeklyVerdi >= 1 && ev.weeklyVermedi === 0) {
        weeklyStars.push({ id: hs.id, name: formatName(hs.name), groupTitle: g.title, meta: `${g.title} • %100`, photoUrl: hs.photoUrl, daysVerdi: ev.weeklyVerdi });
      }
    });
    if (!isHol) groupStatuses.push({ id: g.id, title: g.title, neviLabel: "Hazırlık", total: sts.length, verdi: gVerdi, vermedi: gVermedi, waiting: gPend > 0 && (gVerdi + gVermedi + gIzin) < sts.length });
    raceStandings.push({ id: g.id, title: g.title, neviLabel: "Hazırlık", pct: wActiveTot > 0 ? Math.round((wVerdiTot / wActiveTot) * 100) : 0, verdi: wVerdiTot });
  });

  const sevScore = (x) => (x.streak >= 4 ? 400 + x.streak : (x.streak === 3 ? 300 : (x.weeklyVermedi >= 3 ? 200 + x.weeklyVermedi : (x.streak === 2 ? 100 : 10))));
  todayVermeyenler.sort((a, b) => sevScore(b) - sevScore(a) || a.name.localeCompare(b.name));
  weeklyFlagged.sort((a, b) => sevScore(b) - sevScore(a) || a.name.localeCompare(b.name));
  weeklyStars.sort((a, b) => (Boolean(b.photoUrl) - Boolean(a.photoUrl)) || (b.daysVerdi - a.daysVerdi) || a.name.localeCompare(b.name));
  raceStandings.sort((a, b) => b.pct - a.pct || b.verdi - a.verdi);

  const waitingGroups = groupStatuses.filter(g => g.waiting);
  const allGroupsDone = groupStatuses.length > 0 && waitingGroups.length === 0;

  const weekIdx = getWeekIndexFromEpoch(weekMon);
  let sohbet = tvManeviPlans.find(p => p.startDate <= todayISO && todayISO <= p.endDate) || tvManeviPlans.find(p => p.startDate === weekMon);
  if (!sohbet && tvManeviPlans.length) sohbet = tvManeviPlans[((weekIdx % tvManeviPlans.length) + tvManeviPlans.length) % tvManeviPlans.length];
  const sH = tvManeviCfg.saliHocas, bH = tvManeviCfg.burdeHocas;
  const saliHoca = formatName(sH[(((weekIdx + tvManeviCfg.saliOffset) % sH.length) + sH.length) % sH.length]);
  const burdeHoca = formatName(bH[(((weekIdx + tvManeviCfg.burdeOffset) % bH.length) + bH.length) % bH.length]);

  const buckets = [], usedHz = new Set();
  tvGroups.forEach(g => {
    if (g.nevi === "HAZIRLIK") {
      const list = tvHzStudents.filter(hs => hs.group === g.id);
      list.forEach(hs => usedHz.add(hs.id));
      if (list.length) buckets.push({ title: g.title, nevi: "Hazırlık", list });
    } else {
      const list = tvStudents.filter(s => s.group === g.id);
      if (list.length) buckets.push({ title: g.title, nevi: getNeviLabel(g.nevi), list });
    }
  });
  const remHz = tvHzStudents.filter(hs => !usedHz.has(hs.id));
  if (remHz.length) {
    const fHz = buckets.find(b => b.nevi === "Hazırlık");
    if (fHz) fHz.list.push(...remHz);
    else buckets.push({ title: "Hazırlık", nevi: "Hazırlık", list: remHz });
  }
  const qCuma = [];
  if (buckets.length) {
    const maxL = Math.max(...buckets.map(b => b.list.length));
    for (let r = 0; r < maxL; r++) {
      for (const b of buckets) {
        if (r < b.list.length) qCuma.push({ name: formatName(b.list[r].name), group: `${b.nevi} • ${b.title}` });
      }
    }
  }
  const cumaPick = qCuma.length ? qCuma[(((weekIdx + tvManeviCfg.cumaOffset) % qCuma.length) + qCuma.length) % qCuma.length] : { name: "Görevli Talebe", group: "Hafızlık" };

  return {
    bdt, weekMon, weekRange: formatShortDateRange(weekMon, addDaysISO(weekMon, 6)),
    haf: { verdi: hafVerdi, vermedi: hafVermedi, izin: hafIzin, pct: (hafVerdi + hafVermedi) > 0 ? Math.round((hafVerdi / (hafVerdi + hafVermedi)) * 100) : 0 },
    hz: { verdi: hzVerdi, vermedi: hzVermedi, izin: hzIzin, pct: (hzVerdi + hzVermedi) > 0 ? Math.round((hzVerdi / (hzVerdi + hzVermedi)) * 100) : 0 },
    groupStatuses, waitingGroups, allGroupsDone, todayVermeyenler, weeklyFlagged, weeklyStars, raceStandings,
    manevi: { weekNo: sohbet ? sohbet.weekNo : Math.max(1, weekIdx + 1), mevzu: sohbet ? sohbet.mevzu : "Haftalık Manevi Sohbet Programı", sohbetHoca: sohbet ? formatName(sohbet.hoca) : "—", saliHoca, burdeHoca, cumaStudent: cumaPick.name, cumaGroup: cumaPick.group }
  };
}

// ============================================================================
// 6. SLAYT RENDER MOTORU (FOTOREALİSTİS 3D VARLIKLAR & TEK TEK BELİRME)
// ============================================================================
function getSeverityBadge(item) {
  if (item.streak >= 4) return { cls: "sev-emg", emg: true, text: `ACİL DURUM • ${item.streak} GÜN` };
  if (item.streak === 3) return { cls: "sev-high", emg: false, text: "3 GÜN ÜST ÜSTE" };
  if (item.weeklyVermedi >= 3) return { cls: "sev-high", emg: false, text: `BU HAFTA ${item.weeklyVermedi}x` };
  if (item.streak === 2) return { cls: "sev-med", emg: false, text: "2 GÜN ÜST ÜSTE" };
  return { cls: "sev-med", emg: false, text: "BUGÜN VERMEDİ" };
}

function buildActiveSlidesList(an) {
  const en = tvConfig.enabledSlides;
  const list = [];
  if (en.today) list.push("today");
  if (en.race && an.raceStandings.length > 0) list.push("race");
  if (en.stars) list.push("stars");
  if (en.redzone) list.push("redzone");
  if (en.weekly) list.push("weekly");
  if (en.hadis_gallery) list.push("hadis_gallery");
  if (en.manevi) list.push("manevi");
  if (en.video && tvConfig.specialVideoUrl) list.push("video");
  return list.length ? list : ["today"];
}

function animateCountUpNumbers() {
  document.querySelectorAll("[data-count-to]").forEach(el => {
    const target = Number(el.getAttribute("data-count-to")) || 0;
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    if (tvConfig.animMode === "sabit" || target <= 0) { el.textContent = `${prefix}${target}${suffix}`; return; }
    const startMs = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startMs) / 1100);
      el.textContent = `${prefix}${Math.round(target * (1 - Math.pow(1 - t, 3)))}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  document.querySelectorAll("[data-ring-target]").forEach(circle => {
    const targetOff = circle.getAttribute("data-ring-target");
    requestAnimationFrame(() => setTimeout(() => { circle.style.strokeDashoffset = targetOff; }, 60));
  });
}

function renderSlideHtml(slideKey, an, subPage) {
  const R = 58, C = 2 * Math.PI * R;

  // SLAYT 1: BUGÜN CANLI DURUM & YOKLAMA BEKLENİYOR
  if (slideKey === "today") {
    const hafOff = C * (1 - an.haf.pct / 100);
    const hzOff = C * (1 - an.hz.pct / 100);
    const perPage = 6;
    const totalPages = Math.max(1, Math.ceil(an.groupStatuses.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.groupStatuses.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

    const rowsHtml = slice.length
      ? slice.map((g, i) => {
          const rowCls = g.waiting ? "is-waiting" : (g.vermedi === 0 ? "is-perfect" : "");
          const pillHtml = g.waiting
            ? `<span class="tv-status-pill is-wait">Yoklama Bekleniyor</span>`
            : (g.vermedi === 0
              ? `<span class="tv-status-pill is-ok">Tam Kadro (${g.verdi}/${g.total})</span>`
              : `<span class="tv-status-pill is-bad">${g.vermedi} Vermedi</span>`);
          return `<div class="tv-grp-row ${rowCls} tv-stagger-left" style="--d:${i * 180}ms;">
            <div class="tv-grp-name"><span>${esc(g.title)}</span><span class="tv-grp-nevi">${esc(g.neviLabel)}</span></div>
            ${pillHtml}
          </div>`;
        }).join("")
      : `<div class="tv-center-desc">Bugün tatil veya aktif ders kaydı bulunmuyor.</div>`;

    const summaryMsg = an.allGroupsDone
      ? `Tüm gruplar bugünkü yoklamasını tamamladı! (${an.todayVermeyenler.length === 0 ? "Elhamdülillah tam kadro!" : `${an.todayVermeyenler.length} talebe vermedi`})`
      : `${an.waitingGroups.length} grup henüz yoklama girmedi — lütfen Kaydet butonuna basmayı unutmayın.`;

    return {
      totalPages, slideMode: "normal", confetti: false, redzone: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.chart}</span><span>BUGÜN CANLI DERS DURUMU</span></div>
          <span class="tv-slide-pill">${an.allGroupsDone ? "Tüm Yoklamalar Tamam" : `${an.waitingGroups.length} Grup Bekleniyor`}</span>
        </div>
        <div class="tv-s1-grid">
          <div class="tv-s1-left">
            <div class="tv-panel tv-ring-card tv-stagger" style="--d:0ms;">
              <div class="tv-ring-wrap">
                <svg class="tv-ring-svg" viewBox="0 0 140 140">
                  <defs><linearGradient id="tvGoldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="100%" stop-color="#e5b94c"/></linearGradient></defs>
                  <circle class="tv-ring-bg" cx="70" cy="70" r="${R}"/>
                  <circle class="tv-ring-fg" cx="70" cy="70" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-ring-target="${hafOff.toFixed(1)}"/>
                </svg>
                <div class="tv-ring-center-val" data-count-to="${an.haf.pct}" data-prefix="%">%0</div>
              </div>
              <div>
                <div class="tv-ring-title">HAFIZLIK &amp; HAFIZLIK B</div>
                <div class="tv-ring-pct" data-count-to="${an.haf.pct}" data-prefix="%" data-suffix=" Verdi">%0 Verdi</div>
                <div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.haf.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.haf.vermedi}</strong></span><span>İzin/Hasta: <strong>${an.haf.izin}</strong></span></div>
              </div>
            </div>
            <div class="tv-panel tv-ring-card tv-stagger" style="--d:160ms;">
              <div class="tv-ring-wrap">
                <svg class="tv-ring-svg" viewBox="0 0 140 140">
                  <defs><linearGradient id="tvEmeraldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs>
                  <circle class="tv-ring-bg" cx="70" cy="70" r="${R}"/>
                  <circle class="tv-ring-fg is-hz" cx="70" cy="70" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-ring-target="${hzOff.toFixed(1)}"/>
                </svg>
                <div class="tv-ring-center-val" data-count-to="${an.hz.pct}" data-prefix="%">%0</div>
              </div>
              <div>
                <div class="tv-ring-title">HAZIRLIK EZBER</div>
                <div class="tv-ring-pct" data-count-to="${an.hz.pct}" data-prefix="%" data-suffix=" Verdi">%0 Verdi</div>
                <div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.hz.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.hz.vermedi}</strong></span><span>İzin/Hasta: <strong>${an.hz.izin}</strong></span></div>
              </div>
            </div>
            <div class="tv-panel tv-s1-banner tv-stagger" style="--d:320ms;">
              <div class="tv-s1-sum-big">${esc(summaryMsg)}</div>
              <div class="tv-s1-sum-sub">Hocalarımız telefonlarından <strong>Kaydet</strong> tuşuna bastığı anda bu pano canlı olarak güncellenir.</div>
            </div>
          </div>
          <div class="tv-panel" style="display:flex;flex-direction:column;">
            <div class="tv-panel-kicker">
              <span>GRUP YOKLAMA DURUMU</span>
              ${totalPages > 1 ? `<span>Sayfa ${pageIdx + 1}/${totalPages}</span>` : ""}
            </div>
            <div class="tv-group-status-list">${rowsHtml}</div>
          </div>
        </div>
      </div>`
    };
  }

  // SLAYT 2: GERÇEK 3D F1 / MOTOGP YARIŞI
  if (slideKey === "race") {
    const isMoto = tvConfig.raceMode === "motogp";
    const racers = an.raceStandings.slice(0, 6);
    const lanesHtml = racers.map((r, i) => {
      const st = RACER_STYLE[i % RACER_STYLE.length];
      const clamped = Math.max(18, Math.min(100, r.pct || 18));
      const imgSrc = isMoto ? st.moto : st.f1;
      const surgeDur = (2.0 + (i % 3) * 0.5).toFixed(2);
      return `<div class="tv-lane">
        <div class="tv-lane-speedlines"></div>
        <div class="tv-racer-carrier" style="--race-pct:${clamped}%;--racer-accent:${st.accent};--racer-glow:${st.glow};--racer-filter:${st.filter};">
          <div class="tv-racer-alive" style="--surge-dur:${surgeDur}s;">
            <div class="tv-racer-tag">#${i + 1} • ${esc(r.title)} • %${r.pct}</div>
            <div class="tv-racer-veh-wrap">
              <div class="tv-speed-trail"></div>
              <img src="${imgSrc}" alt="${esc(r.title)}" class="tv-racer-img ${isMoto ? "is-moto" : ""}" />
            </div>
          </div>
        </div>
      </div>`;
    }).join("");

    const podiumHtml = racers.map((r, i) => {
      const rankCls = i === 0 ? "rank-1" : (i === 1 ? "rank-2" : (i === 2 ? "rank-3" : ""));
      return `<div class="tv-podium-row ${rankCls} tv-stagger-left" style="--d:${i * 180}ms;">
        <div class="tv-podium-name">#${i + 1} &nbsp;${esc(r.title)}</div>
        <div class="tv-podium-pct">%${r.pct}</div>
      </div>`;
    }).join("");

    return {
      totalPages: 1, slideMode: "normal", confetti: false, redzone: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.flag}</span><span>${isMoto ? "HAFTALIK GRUP YARIŞI • MOTOGP" : "HAFTALIK GRUP YARIŞI • FORMULA 1"}</span></div>
          <span class="tv-slide-pill">${esc(an.weekRange)}</span>
        </div>
        <div class="tv-race-layout">
          <div class="tv-track-panel">
            <div class="tv-kerb tv-kerb-top"></div>
            <div class="tv-kerb tv-kerb-bot"></div>
            <div class="tv-start-gantry">
              <span class="tv-start-bulb b1"></span><span class="tv-start-bulb b2"></span><span class="tv-start-bulb b3"></span><span class="tv-start-bulb b4"></span><span class="tv-start-bulb b5"></span>
              <span class="tv-start-label">CANLI PİST</span>
            </div>
            <div class="tv-track-gridlines"></div>
            <div class="tv-finish-line"></div>
            <div class="tv-lanes-wrap">${lanesHtml}</div>
            <div class="tv-track-scale"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100% FİNİŞ</span></div>
          </div>
          <div class="tv-panel tv-podium-panel">
            <div class="tv-panel-kicker"><span>LİDERLİK TABLOSU</span></div>
            ${podiumHtml}
          </div>
        </div>
      </div>`
    };
  }

  // SLAYT 3: HAFTANIN YILDIZLARI (3D ALTIN BAROK ÇERÇEVE + KADİFE ÖDÜL SAHNESİ)
  if (slideKey === "stars") {
    const perPage = 5;
    const totalPages = Math.max(1, Math.ceil(an.weeklyStars.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.weeklyStars.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

    if (!slice.length) {
      return {
        totalPages: 1, slideMode: "stars", confetti: false, redzone: false,
        html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">HAFTANIN YILDIZLARI</div><div class="tv-center-desc">Bu hafta eksiksiz ders veren talebeler yoklama girildikçe burada altın madalya ile sergilenecektir.</div></div></div>`
      };
    }

    const cardsHtml = slice.map((st, i) => `
      <div class="tv-star-card tv-stagger" style="--d:${i * 250}ms;">
        <div class="tv-star-wreath-box">
          <div class="tv-star-rays"></div>
          <div class="tv-star-avatar-inner">
            ${st.photoUrl
              ? `<img src="${esc(st.photoUrl)}" alt="${esc(st.name)}" class="tv-star-avatar" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="tv-coin-avatar" style="display:none;">${esc(getInitials(st.name))}</div>`
              : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}
          </div>
          <img src="tv-assets/tv-frame-gold.png" alt="" class="tv-gold-frame-img" />
          <span class="tv-medal-ribbon">FULL HAFTA</span>
        </div>
        <div class="tv-star-name">${esc(st.name)}</div>
        <div class="tv-star-meta">${esc(st.meta)}</div>
      </div>
    `).join("");

    return {
      totalPages, slideMode: "stars", confetti: true, redzone: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-stars-stage">
          <div class="tv-stars-hero">
            <div class="tv-stars-title">HAFTANIN YILDIZLARI • %100 EKSİKSİZ VERENLER</div>
            <div class="tv-stars-sub">Maşallah! Bu hafta tüm derslerini tam veren talebelerimiz (${an.weeklyStars.length} Kişi${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""})</div>
          </div>
          <div class="tv-stars-grid" style="--cols:${Math.min(5, Math.max(3, slice.length))};">${cardsHtml}</div>
        </div>
      </div>`
    };
  }

  // SLAYT 4: KIRMIZI BÖLGE — GERÇEK FRAKTAL ŞİMŞEK + DÖNEN ENERJİ HALKA + ARANIYOR
  if (slideKey === "redzone") {
    if (!an.allGroupsDone) {
      const chips = an.waitingGroups.map((g, i) => `<span class="tv-status-pill is-wait tv-stagger" style="--d:${i * 150}ms;">${esc(g.title)} (${esc(g.neviLabel)})</span>`).join("");
      return {
        totalPages: 1, slideMode: "normal", confetti: false, redzone: false,
        html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">BUGÜNÜN YOKLAMALARI BEKLENİYOR</div><div class="tv-center-desc">Adil görünüm için <strong>Bugün Ders Vermeyenler</strong> listesi tüm gruplar <strong>Kaydet</strong> yaptıktan sonra otomatik açılacaktır.</div><div class="tv-wait-chips">${chips || '<span class="tv-status-pill is-wait">Bugün henüz yoklama başlamadı</span>'}</div></div></div>`
      };
    }
    if (!an.todayVermeyenler.length) {
      return {
        totalPages: 1, slideMode: "stars", confetti: true, redzone: false,
        html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:#34d399;"><div class="tv-center-title">ELHAMDÜLİLLAH • BUGÜN TAM KADRO!</div><div class="tv-center-desc">Maşallah! Bugün tüm Hafızlık ve Hazırlık talebelerimiz derslerini eksiksiz verdi.</div></div></div>`
      };
    }

    const perPage = 4;
    const totalPages = Math.max(1, Math.ceil(an.todayVermeyenler.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.todayVermeyenler.slice(pageIdx * perPage, (pageIdx + 1) * perPage);
    const isDramatic = tvConfig.vermediStyle !== "classic";

    const cardsHtml = slice.map((st, i) => {
      const badge = getSeverityBadge(st);
      const avatarHtml = st.photoUrl
        ? `<img src="${esc(st.photoUrl)}" alt="${esc(st.name)}" class="tv-wanted-photo" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="tv-coin-avatar is-crimson" style="display:none;">${esc(getInitials(st.name))}</div>`
        : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`;

      return `<div class="tv-wanted-card ${badge.emg ? "is-emergency-card" : ""} is-dramatic-in" style="--d:${i * 540}ms;">
        ${isDramatic ? `<div class="tv-wanted-stamp">ARANIYOR</div>` : ""}
        <div class="tv-wanted-photo-box"><div class="tv-wanted-photo-inner">${avatarHtml}</div></div>
        <div class="tv-wanted-name">${esc(st.name)}</div>
        <div class="tv-wanted-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <span class="tv-alert-chip ${badge.cls}">${esc(badge.text)}</span>
      </div>`;
    }).join("");

    const beamsHtml = isDramatic ? `<div class="tv-red-beam tv-red-beam-1"></div><div class="tv-red-beam tv-red-beam-2"></div>` : "";

    return {
      totalPages, slideMode: isDramatic ? "redzone" : "normal", confetti: false, redzone: isDramatic,
      html: `<div class="tv-slide-wrap">
        <div class="tv-redzone-wrap ${isDramatic ? "style-dramatic" : "style-classic"}">
          ${beamsHtml}
          <div class="tv-slide-head" style="position:relative;z-index:4;padding-right:0;">
            <div class="tv-slide-title" style="color:#fecaca;"><span class="tv-title-ico is-red">${ICONS.bolt}</span><span>${isDramatic ? "KIRMIZI BÖLGE • BUGÜN DERS VERMEYENLER" : "BUGÜN DERS VERMEYENLER"}</span></div>
            <span class="tv-slide-pill" style="border-color:#f87171;color:#fecaca;">${an.todayVermeyenler.length} Talebe${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""}</span>
          </div>
          <div class="tv-redzone-cards" style="--cols:${Math.min(4, Math.max(2, slice.length))};">${cardsHtml}</div>
        </div>
      </div>`
    };
  }

  // SLAYT 5: BU HAFTA TAKİP PANOSU
  if (slideKey === "weekly") {
    const perPage = 8;
    const totalPages = Math.max(1, Math.ceil(an.weeklyFlagged.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.weeklyFlagged.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

    if (!slice.length) {
      return {
        totalPages: 1, slideMode: "normal", confetti: false, redzone: false,
        html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:#34d399;"><div class="tv-center-title">HAFTALIK RİSKLİ TAKİP LİSTESİ TEMİZ</div><div class="tv-center-desc">Elhamdülillah! Bu hafta 2 gün üst üste veya 3x üzeri ders vermeyen talebe bulunmuyor.</div></div></div>`
      };
    }

    const rowsHtml = slice.map((st, i) => {
      const badge = getSeverityBadge(st);
      const avHtml = st.photoUrl
        ? `<img src="${esc(st.photoUrl)}" alt="${esc(st.name)}" class="tv-mini-avatar" onerror="this.style.display='none';" />`
        : `<div class="tv-mini-avatar">${esc(getInitials(st.name))}</div>`;
      return `<div class="tv-weekly-row ${badge.cls} tv-stagger-left" style="--d:${i * 300}ms;">
        <div class="tv-weekly-left">
          ${avHtml}
          <div style="min-width:0;">
            <div class="tv-weekly-name">${esc(st.name)}</div>
            <div class="tv-weekly-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
          </div>
        </div>
        <span class="tv-alert-chip ${badge.cls}">${esc(badge.text)}</span>
      </div>`;
    }).join("");

    return {
      totalPages, slideMode: "normal", confetti: false, redzone: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.alert}</span><span>BU HAFTA TAKİP PANOSU (ÜST ÜSTE &amp; 3x+)</span></div>
          <span class="tv-slide-pill">${esc(an.weekRange)} • ${an.weeklyFlagged.length} Kişi${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""}</span>
        </div>
        <div class="tv-weekly-grid">${rowsHtml}</div>
      </div>`
    };
  }

  // SLAYT 6: HAFTALIK HADİS (3 DİL) & MEDRESE ANILARI
  if (slideKey === "hadis_gallery") {
    const gal = tvConfig.gallery && tvConfig.gallery.length
      ? tvConfig.gallery
      : [{ img: "medrese.jpg", caption: "Jhenaidah Farukiye Medresesi • Hayırlı Dersler" }];
    const gItem = gal[tvGalleryIdx % gal.length];
    tvGalleryIdx = (tvGalleryIdx + 1) % gal.length;

    return {
      totalPages: 1, slideMode: "normal", confetti: false, redzone: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>HAFTALIK HADİS-İ ŞERİF &amp; MEDRESE ANILARI</span></div>
          <span class="tv-slide-pill">3 Dil • Arapça • Türkçe • বাংলা</span>
        </div>
        <div class="tv-hg-grid">
          <div class="tv-panel tv-hadis-card tv-stagger" style="--d:0ms;">
            <div class="tv-hadis-ar">${esc(tvConfig.hadisAr)}</div>
            <div class="tv-hadis-ornament-line">❖ ۞ ❖</div>
            <div class="tv-hadis-tr-box">
              <div class="tv-hadis-lang">TÜRKÇE MEALİ</div>
              <div class="tv-hadis-tr">${esc(tvConfig.hadisTr)}</div>
            </div>
            <div class="tv-hadis-bn-box">
              <div class="tv-hadis-lang">বাংলা অর্থ</div>
              <div class="tv-hadis-bn">${esc(tvConfig.hadisBn)}</div>
            </div>
          </div>
          <div class="tv-panel tv-gallery-card tv-stagger" style="--d:220ms;">
            <div class="tv-gallery-photo-wrap">
              <img src="${esc(gItem.img)}" alt="${esc(gItem.caption || "Medrese Anısı")}" class="tv-gallery-img" />
              <div class="tv-gallery-caption">${esc(gItem.caption || "Medrese Anıları")}</div>
            </div>
          </div>
        </div>
      </div>`
    };
  }

  // SLAYT 7: HAFTALIK MANEVİ PROGRAM
  if (slideKey === "manevi") {
    const m = an.manevi;
    const dow = an.bdt.dow;
    const hiSali = (dow === 0 || dow === 1 || dow === 2 || dow === 6);
    const hiBurde = (dow === 3 || dow === 4);
    const hiCuma = (dow === 5);

    return {
      totalPages: 1, slideMode: "normal", confetti: false, redzone: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.mic}</span><span>HAFTALIK MANEVİ PROGRAM</span></div>
          <span class="tv-slide-pill">${m.weekNo}. HAFTA • ${esc(an.weekRange)}</span>
        </div>
        <div class="tv-manevi-layout">
          <div class="tv-panel tv-manevi-hero tv-stagger" style="--d:0ms;">
            <div class="tv-manevi-kicker">MANEVİ SOHBET • ÇARŞAMBA AKŞAM NAMAZI SONRASI</div>
            <div class="tv-manevi-mevzu">${esc(m.mevzu)}</div>
            <div class="tv-manevi-speaker">Görevli Hoca: ${esc(m.sohbetHoca)}</div>
          </div>
          <div class="tv-manevi-duties">
            <div class="tv-panel tv-manevi-duty-card ${hiSali ? "is-highlight" : ""} tv-stagger" style="--d:180ms;">
              <div class="tv-duty-lbl">SALI • AŞIR-I ŞERİF</div>
              <div class="tv-duty-person">${esc(m.saliHoca)}</div>
              <div class="tv-duty-sub">Hoca Nöbeti</div>
            </div>
            <div class="tv-panel tv-manevi-duty-card ${hiBurde ? "is-highlight" : ""} tv-stagger" style="--d:340ms;">
              <div class="tv-duty-lbl">PERŞEMBE • KASİDE-İ BÜRDE</div>
              <div class="tv-duty-person">${esc(m.burdeHoca)}</div>
              <div class="tv-duty-sub">İkindi Namazı Sonrası</div>
            </div>
            <div class="tv-panel tv-manevi-duty-card ${hiCuma ? "is-highlight" : ""} tv-stagger" style="--d:500ms;">
              <div class="tv-duty-lbl">CUMA • AŞIR-I ŞERİF</div>
              <div class="tv-duty-person">${esc(m.cumaStudent)}</div>
              <div class="tv-duty-sub">${esc(m.cumaGroup)}</div>
            </div>
          </div>
        </div>
      </div>`
    };
  }

  // SLAYT 8: ÖZEL TEBRİK / AI VİDEOSU
  return {
    totalPages: 1, slideMode: "stars", confetti: true, redzone: false, isVideo: true,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(tvConfig.specialVideoTitle || "ÖZEL TEBRİK VİDEOSU")}</span></div>
        <span class="tv-slide-pill">Özel Yayın</span>
      </div>
      <div class="tv-video-shell">
        <div class="tv-video-frame">
          <video id="tvSpecialVideoEl" class="tv-video-el" src="${esc(tvConfig.specialVideoUrl)}" autoplay playsinline ${tvConfig.specialVideoMuted ? "muted" : ""}></video>
        </div>
      </div>
    </div>`
  };
}

// ============================================================================
// 7. ZAMANLAYICI, DEMO KONTROLÜ & 45 SANİYELİK CANLI DÖNGÜ
// ============================================================================
function updateHeaderClockAndTicker(an) {
  const bdt = getBdtNow();
  if ($("tvDateDisplay")) $("tvDateDisplay").textContent = bdt.dateText;
  if ($("tvClockDisplay")) $("tvClockDisplay").textContent = `${bdt.hh}:${bdt.mm}`;
  if ($("tvThemeTag")) $("tvThemeTag").textContent = THEME_LABELS[normalizeSignatureTheme(tvConfig.theme)] || "Gece / Kandil";

  if (an) {
    const autoLine = `Çarşamba Akşam Manevi Sohbet: ${an.manevi.mevzu} (${an.manevi.sohbetHoca})   •   Salı Aşır-ı Şerif: ${an.manevi.saliHoca}   •   Perşembe Kaside-i Bürde: ${an.manevi.burdeHoca}   •   Cuma Aşır-ı Şerif: ${an.manevi.cumaStudent} (${an.manevi.cumaGroup})`;
    const fullTicker = tvConfig.tickerText ? `${tvConfig.tickerText}   •   ${autoLine}` : autoLine;
    const track = $("tvTickerTrack");
    if (track && track.dataset.lastTxt !== fullTicker) {
      track.dataset.lastTxt = fullTicker;
      track.textContent = fullTicker;
      const dur = Math.max(24, Math.min(60, Math.round(fullTicker.length * 0.19)));
      track.style.animationDuration = `${dur}s`;
    }
  }
}

function applyThemeAttributes() {
  const th = normalizeSignatureTheme(tvConfig.theme);
  tvConfig.theme = th;
  document.body.setAttribute("data-tv-theme", th);
  document.body.setAttribute("data-tv-anim", tvConfig.animMode === "sabit" ? "sabit" : "acik");
  if (fx.theme !== th) initThemeParticles(th);
}

function updateSlideDots() {
  if ($("tvSlideCounter")) $("tvSlideCounter").textContent = `${tvSlideIdx + 1}/${tvSlides.length}`;
  if ($("tvSlideDots")) {
    $("tvSlideDots").innerHTML = tvSlides.map((_, i) => `<span class="tv-dot ${i === tvSlideIdx ? "active" : ""}"></span>`).join("");
  }
}

function animateProgressBar() {
  cancelAnimationFrame(tvProgressRaf);
  const fill = $("tvProgressFill");
  if (!fill) return;
  const tick = () => {
    if (!tvPaused) {
      const pct = Math.min(100, ((Date.now() - tvSlideStartMs) / Math.max(1000, tvCurrentDurationMs)) * 100);
      fill.style.width = `${pct}%`;
    }
    tvProgressRaf = requestAnimationFrame(tick);
  };
  tvProgressRaf = requestAnimationFrame(tick);
}

function showCurrentSlide(resetSubPage = true) {
  clearTimeout(tvSlideTimer);
  clearTimeout(tvSubPageTimer);
  const an = computeAllTvAnalytics();
  tvSlides = buildActiveSlidesList(an);
  if (tvSlideIdx >= tvSlides.length) tvSlideIdx = 0;
  if (resetSubPage) tvSubPage = 0;

  applyThemeAttributes();
  updateHeaderClockAndTicker(an);
  updateSlideDots();

  const key = tvSlides[tvSlideIdx];
  const rendered = renderSlideHtml(key, an, tvSubPage);
  document.body.setAttribute("data-slide-mode", rendered.slideMode || "normal");
  if ($("tvStage")) $("tvStage").innerHTML = rendered.html;

  fx.confetti = Boolean(rendered.confetti);
  fx.redzone = Boolean(rendered.redzone);
  fx.bolts = [];
  if (fx.redzone) {
    fx.nextBoltMs = performance.now() + 450; // Slayt açılır açılmaz ilk gerçekçi yıldırım!
  }

  animateCountUpNumbers();
  fitTvCanvas();

  const baseMs = (tvConfig.slideSec || 16) * 1000;
  const pageDurMs = rendered.totalPages > 1 ? Math.max(9000, Math.round(baseMs * 0.78)) : baseMs;
  tvCurrentDurationMs = rendered.isVideo ? 32000 : pageDurMs;
  tvSlideStartMs = Date.now();
  animateProgressBar();

  if (rendered.isVideo) {
    const vid = $("tvSpecialVideoEl");
    if (vid) {
      vid.onended = () => { if (!tvPaused) nextSlide(); };
      vid.onerror = () => { if (!tvPaused) nextSlide(); };
      vid.play().catch(() => {});
    }
  }

  if (!tvPaused) {
    if (rendered.totalPages > 1 && tvSubPage + 1 < rendered.totalPages) {
      tvSubPageTimer = setTimeout(() => { tvSubPage++; showCurrentSlide(false); }, pageDurMs);
    } else {
      tvSlideTimer = setTimeout(() => { nextSlide(); }, tvCurrentDurationMs);
    }
  }
}

function nextSlide() { if (!tvSlides.length) return; tvSlideIdx = (tvSlideIdx + 1) % tvSlides.length; showCurrentSlide(true); }
function prevSlide() { if (!tvSlides.length) return; tvSlideIdx = (tvSlideIdx - 1 + tvSlides.length) % tvSlides.length; showCurrentSlide(true); }
function togglePause() {
  tvPaused = !tvPaused;
  if ($("tvPauseBtn")) $("tvPauseBtn").textContent = tvPaused ? "▶" : "⏸";
  if (tvPaused) { clearTimeout(tvSlideTimer); clearTimeout(tvSubPageTimer); }
  else showCurrentSlide(false);
}
function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else document.exitFullscreen();
  } catch (_) {}
}

function checkAccessKeyLock() {
  if (IS_DEMO_MODE) { tvUnlocked = true; return true; }
  const reqKey = String(tvConfig.accessKey || "").trim();
  if (!reqKey) { tvUnlocked = true; return true; }
  const urlKey = (new URLSearchParams(window.location.search).get("k") || "").trim();
  let savedKey = "";
  try { savedKey = localStorage.getItem("farukiye_tv_key_v1") || ""; } catch (_) {}
  if (urlKey === reqKey || savedKey === reqKey) {
    try { localStorage.setItem("farukiye_tv_key_v1", reqKey); } catch (_) {}
    tvUnlocked = true;
    if ($("tvLockOverlay")) $("tvLockOverlay").classList.add("hidden");
    return true;
  }
  tvUnlocked = false;
  if ($("tvLockOverlay")) $("tvLockOverlay").classList.remove("hidden");
  return false;
}

async function requestWakeLockSafe() {
  try { if ("wakeLock" in navigator) await navigator.wakeLock.request("screen"); } catch (_) {}
}

async function refreshLoop(isFirst = false) {
  const badge = $("tvLiveBadge");
  try {
    await fetchLiveTvData();
    if (badge) {
      badge.innerHTML = IS_DEMO_MODE ? '<i class="tv-live-dot"></i> DEMO' : '<i class="tv-live-dot"></i> CANLI';
      badge.classList.remove("is-offline");
    }
    if (!checkAccessKeyLock()) return;
    if (isFirst) showCurrentSlide(true);
    else { applyThemeAttributes(); updateHeaderClockAndTicker(computeAllTvAnalytics()); }
  } catch (err) {
    if (badge) {
      badge.innerHTML = '<i class="tv-live-dot"></i> BAĞLANTI BEKLENİYOR';
      badge.classList.add("is-offline");
    }
    if (isFirst && $("tvStage")) {
      $("tvStage").innerHTML = `<div class="tv-center-state"><div class="tv-center-title">Sunucuya Bağlanılamadı</div><div class="tv-center-desc">${esc(err.message || err)}<br/>15 saniye içinde otomatik tekrar denenecektir.<br/><small>İpucu: Laptopta yerel önizleme için <strong>tv-demo.html</strong> dosyasını açabilirsiniz.</small></div></div>`;
      setTimeout(() => { void refreshLoop(true); }, 15000);
    }
  }
}

// Demo toolbar
if (IS_DEMO_MODE && $("tvDemoBar")) {
  $("tvDemoBar").classList.remove("hidden");
  if ($("demoThemeSel")) {
    $("demoThemeSel").addEventListener("change", (e) => {
      tvConfig.theme = normalizeSignatureTheme(e.target.value);
      applyThemeAttributes();
      updateHeaderClockAndTicker(null);
    });
  }
  if ($("demoRaceToggleBtn")) {
    $("demoRaceToggleBtn").addEventListener("click", () => {
      tvConfig.raceMode = tvConfig.raceMode === "f1" ? "motogp" : "f1";
      tvSlideIdx = tvSlides.indexOf("race");
      if (tvSlideIdx < 0) tvSlideIdx = 0;
      showCurrentSlide(true);
    });
  }
  if ($("demoRedToggleBtn")) {
    $("demoRedToggleBtn").addEventListener("click", () => {
      tvConfig.vermediStyle = tvConfig.vermediStyle === "dramatic" ? "classic" : "dramatic";
      tvSlideIdx = tvSlides.indexOf("redzone");
      if (tvSlideIdx < 0) tvSlideIdx = 0;
      showCurrentSlide(true);
    });
  }
  if ($("demoLockToggleBtn")) {
    $("demoLockToggleBtn").addEventListener("click", (e) => {
      demoAllDone = !demoAllDone;
      e.target.textContent = demoAllDone ? "Tüm Gruplar Kaydetti" : "1 Grup Bekleniyor";
      loadDemoDataset();
      showCurrentSlide(true);
    });
  }
  if ($("demoStrikeBtn")) {
    $("demoStrikeBtn").addEventListener("click", () => {
      tvSlideIdx = tvSlides.indexOf("redzone");
      if (tvSlideIdx >= 0) {
        if (!demoAllDone) { demoAllDone = true; loadDemoDataset(); }
        tvConfig.vermediStyle = "dramatic";
        showCurrentSlide(true);
        setTimeout(() => triggerFractalLightning(true), 120);
      }
    });
  }
}

if ($("tvPrevSlideBtn")) $("tvPrevSlideBtn").addEventListener("click", prevSlide);
if ($("tvNextSlideBtn")) $("tvNextSlideBtn").addEventListener("click", nextSlide);
if ($("tvPauseBtn")) $("tvPauseBtn").addEventListener("click", togglePause);
if ($("tvFsBtn")) $("tvFsBtn").addEventListener("click", toggleFullscreen);

if ($("tvKeySubmitBtn")) {
  $("tvKeySubmitBtn").addEventListener("click", () => {
    const val = ($("tvKeyInput") && $("tvKeyInput").value.trim()) || "";
    if (val === tvConfig.accessKey) {
      try { localStorage.setItem("farukiye_tv_key_v1", val); } catch (_) {}
      if ($("tvLockOverlay")) $("tvLockOverlay").classList.add("hidden");
      if ($("tvLockError")) $("tvLockError").classList.add("hidden");
      tvUnlocked = true;
      showCurrentSlide(true);
    } else if ($("tvLockError")) {
      $("tvLockError").textContent = "Hatalı erişim anahtarı!";
      $("tvLockError").classList.remove("hidden");
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (!tvUnlocked) {
    if (e.key === "Enter" && $("tvKeySubmitBtn")) $("tvKeySubmitBtn").click();
    return;
  }
  if (e.key === "ArrowRight") nextSlide();
  else if (e.key === "ArrowLeft") prevSlide();
  else if (e.key === " " || e.key === "Enter") { e.preventDefault(); togglePause(); }
  else if (e.key === "f" || e.key === "F") toggleFullscreen();
  else if (e.key === "r" || e.key === "R") void refreshLoop(false);
});

setInterval(() => { updateHeaderClockAndTicker(null); }, 1000);
setInterval(() => { if (tvUnlocked && !IS_DEMO_MODE) void refreshLoop(false); }, 45000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") void requestWakeLockSafe(); });

window.addEventListener("DOMContentLoaded", () => {
  fitTvCanvas();
  startAmbientCanvasLoop();
  updateHeaderClockAndTicker(null);
  void requestWakeLockSafe();
  void refreshLoop(true);
});
