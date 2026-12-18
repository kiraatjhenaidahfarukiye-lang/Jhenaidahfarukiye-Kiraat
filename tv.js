// ============================================================================
// JHENAİDAH FARUKİYE • CINEMA BROADCAST HUD STUDIO MOTORU (tv.js?v=ist46)
// 1) 5 Fotorealistis Mevsim Mimarisi + 3D Sağ Üst Köşe Ornamenleri & Rüzgar Fiziği
// 2) Kırmızı Bölge Tam Bağımsız Fırtına Zonası (Asla Kaybolmaz, Anında ARANIYOR)
// 3) Bu Hafta Takip Panosu (app.js Bu Hafta ile %100 Uyumlu • 1x/2x/3x/Acil Durum)
// 4) Hafta İçi Medrese Programı + Özel Dersler (Türkçe/İlmihal/Kıraat 14:30) + Hafta Sonu Genel Namaz Vakitleri
// 5) GPU-First 60fps F1 / MotoGP + 0.6s Stinger + Supabase Realtime Breaking News
// ============================================================================
let TV_SUPABASE_URL = "";
let TV_SUPABASE_ANON_KEY = "";

const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const SHORT_DAYS_TR = ["Paz", "Pzt", "Sal", "Çar", "Prş", "Cum", "Cmt"];
const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MANEVI_EPOCH_MONDAY_ISO = "2026-07-20";
const THEME_LABELS = { gece: "Gece / Kandil", kis: "Kış / Kar", yayla: "Sisli Yayla", yaz: "Yaz & Çınar", gunesli: "Güneşli" };
const DEFAULT_SLIDE_ORDER = ["today", "race", "stars", "hadis_gallery", "vocab", "weekly", "redzone", "manevi", "video"];

// Hafta İçi Sabit Medrese Namaz & Genel Ders Saatleri (Hafızlık B / Ortak Program)
const WEEKDAY_MADRASAH_NAMAZ = [
  { name: "Sabah Namazı", time: "05:30", end: "06:10" },
  { name: "Öğlen Namazı", time: "13:50", end: "14:10" },
  { name: "İkindi Namazı", time: "16:15", end: "16:35" },
  { name: "Akşam Namazı", time: "17:35", end: "17:55" },
  { name: "Yatsı Namazı", time: "19:55", end: "20:35" }
];
const WEEKDAY_GENERIC_DERS_SLOTS = [
  { start: "06:10", end: "07:25" },
  { start: "08:20", end: "09:50" },
  { start: "10:20", end: "10:50" },
  { start: "10:50", end: "12:20" },
  { start: "14:55", end: "15:40" },
  { start: "15:40", end: "16:15" },
  { start: "16:35", end: "17:05" },
  { start: "18:15", end: "19:55" }
];
const DEFAULT_SPECIAL_SCHEDULE = {
  specials: [
    { id: "sp_turkce", title: "Türkçe Dersi", days: [1], start: "14:30", durMin: 45 },
    { id: "sp_ilmihal", title: "İlmihal Dersi", days: [3], start: "14:30", durMin: 45 },
    { id: "sp_kiraat", title: "Kıraat Dersi", days: [4, 5], start: "14:30", durMin: 45 }
  ],
  saturday: { enabled: true, title: "Hafta Sonu Dersi", start: "14:30", durMin: 45 },
  overrides: {}
};

function normalizeSignatureTheme(raw) {
  const k = String(raw || "gece").trim().toLowerCase();
  if (k === "kis" || k === "ayaz") return "kis";
  if (k === "yayla" || k === "yagmur" || k === "deniz") return "yayla";
  if (k === "yaz") return "yaz";
  if (k === "gunesli" || k === "seher") return "gunesli";
  return "gece";
}

const DEFAULT_VOCAB_ITEMS = [
  { week: 1, tr: "Sabır", bn: "ধৈর্য", ex: "Sabır ile her zorluk aşılır." },
  { week: 1, tr: "İlim", bn: "জ্ঞান", ex: "İlim nurdur." },
  { week: 1, tr: "Edep", bn: "আদব / শিষ্টাচার", ex: "Edep, ilmin başıdır." },
  { week: 1, tr: "Niyet", bn: "নিয়ত", ex: "Ameller niyetlere göredir." },
  { week: 1, tr: "Hafız", bn: "হাফেজ", ex: "Hafızlarımız Kur'an'ı korur." },
  { week: 1, tr: "Ezber", bn: "মুখস্থকরণ", ex: "Her gün düzenli ezber yapalım." },
  { week: 1, tr: "Bereket", bn: "বরকত", ex: "Sabah vaktinde bereket vardır." },
  { week: 1, tr: "Kardeşlik", bn: "ভ্রাতৃত্ব", ex: "Kardeşlik bağımız güçlüdür." },
  { week: 1, tr: "Şükür", bn: "শুকরিয়া", ex: "Her nimete şükür edelim." },
  { week: 1, tr: "Başarı", bn: "সফলতা", ex: "Çalışmak başarı getirir." }
];

const DEFAULT_TV_CONFIG = {
  accessKey: "farukiye",
  theme: "gece",
  autoTheme: false,
  animMode: "acik",
  slideSec: 16,
  raceMode: "f1",
  vermediStyle: "dramatic",
  tickerText: "",
  hadisAr: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
  hadisTr: "Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.",
  hadisBn: "তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে কুরআন শিখে এবং অন্যকে শিখায়।",
  gallery: [],
  vocabMonth: "",
  vocabItems: DEFAULT_VOCAB_ITEMS,
  slideOrder: DEFAULT_SLIDE_ORDER.slice(),
  specialVideoUrl: "",
  specialVideoTitle: "Haftanın Özel Tebrik Videosu",
  specialVideoMuted: true,
  enabledSlides: {
    today: true, race: true, stars: true, hadis_gallery: true,
    vocab: true, weekly: true, redzone: true, manevi: true, video: true
  }
};

const RACER_STYLE = [
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#f0c257" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#10b981" },
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#38bdf8" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#f43f5e" },
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#a855f7" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#fb923c" }
];

const ICONS = {
  chart: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
  flag: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  vocab: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="16" rx="3"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="14" x2="13" y2="14"/></svg>',
  alert: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  bolt: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>',
  mic: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>',
  play: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>'
};

const $ = (id) => document.getElementById(id);
const IS_DEMO_MODE = new URLSearchParams(window.location.search).get("demo") === "1";

let tvConfig = { ...DEFAULT_TV_CONFIG, enabledSlides: { ...DEFAULT_TV_CONFIG.enabledSlides } };
let tvSchedule = JSON.parse(JSON.stringify(DEFAULT_SPECIAL_SCHEDULE));
let tvGroups = [], tvStudents = [], tvHzStudents = [], tvHolidays = [], tvLogs = [], tvHzLogs = [], tvManeviPlans = [];
let tvManeviCfg = { saliHocas: ["İsrafil Bhuyya He", "Ahmet Şerif He"], burdeHocas: ["Agus Arya He", "Abdul Rasyid He"], saliOffset: 0, burdeOffset: 0, cumaOffset: 0 };

let tvUnlocked = false, tvSlides = [], tvSlideIdx = 0, tvSubPage = 0, tvGalleryIdx = 0, tvPaused = false;
let tvSlideTimer = null, tvSubPageTimer = null, tvProgressRaf = null, tvSpotlightTimer = null;
let tvSlideStartMs = 0, tvCurrentDurationMs = 16000, tvBreakingTimer = null;
let lastDoneGroupSet = new Set(), rtSocket = null, rtRetryTimer = null;

function fitTvCanvas() {
  const canvas = $("tvCanvas");
  if (!canvas) return;
  const vw = document.documentElement.clientWidth || window.innerWidth || 1920;
  const vh = document.documentElement.clientHeight || window.innerHeight || 1080;
  canvas.style.transform = `scale(${Math.min(vw / 1920, vh / 1080).toFixed(6)})`;
}
fitTvCanvas();
window.addEventListener("resize", () => requestAnimationFrame(fitTvCanvas));
window.addEventListener("load", fitTvCanvas);

// ============================================================================
// HAFTA SONU GENEL NAMAZ VAKİTLERİ (Jhenaidah / Shailkupa • Karachi/Hanefi • %100 Yerel)
// ============================================================================
function calcJhenaidahWeekendPrayers(y, m1, d) {
  const lat = 23.6850, lon = 89.2500, tz = 6.0;
  let yy = y, mm = m1;
  if (mm <= 2) { yy -= 1; mm += 12; }
  const A = Math.floor(yy / 100), B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5 - lon / 360.0;
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  function sunPos(j) {
    const D = j - 2451545.0;
    const g = ((357.529 + 0.98560028 * D) % 360 + 360) % 360;
    const q = ((280.459 + 0.98564736 * D) % 360 + 360) % 360;
    const L = ((q + 1.915 * Math.sin(g * rad) + 0.020 * Math.sin(2 * g * rad)) % 360 + 360) % 360;
    const e = 23.439 - 0.00000036 * D;
    let RA = (Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) * deg) / 15.0;
    RA = ((RA % 24) + 24) % 24;
    const decl = Math.asin(Math.sin(e * rad) * Math.sin(L * rad)) * deg;
    let eqt = q / 15.0 - RA;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    return { decl, eqt };
  }
  function angleTime(angle, frac, ccw) {
    const { decl, eqt } = sunPos(jd + frac);
    const noon = 12.0 - eqt;
    const cosH = Math.max(-1, Math.min(1, (-Math.sin(angle * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) / (Math.cos(lat * rad) * Math.cos(decl * rad))));
    const h = (Math.acos(cosH) * deg) / 15.0;
    return (ccw ? noon - h : noon + h) + (tz - lon / 15.0);
  }
  function asrTime() {
    const { decl, eqt } = sunPos(jd + 15 / 24.0);
    const noon = 12.0 - eqt;
    const angle = -Math.atan(1.0 / (2.0 + Math.tan(Math.abs(lat - decl) * rad))) * deg;
    const cosH = Math.max(-1, Math.min(1, (-Math.sin(angle * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) / (Math.cos(lat * rad) * Math.cos(decl * rad))));
    return noon + (Math.acos(cosH) * deg) / 15.0 + (tz - lon / 15.0);
  }
  const { eqt: eqt0 } = sunPos(jd + 0.5);
  const fmt = (hr) => { const mins = ((Math.round(hr * 60) % 1440) + 1440) % 1440; return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`; };
  return [
    { name: "Sabah", time: fmt(angleTime(18.0, 5 / 24.0, true)) },
    { name: "Öğlen", time: fmt(12.0 - eqt0 + (tz - lon / 15.0) + 2 / 60.0) },
    { name: "İkindi", time: fmt(asrTime()) },
    { name: "Akşam", time: fmt(angleTime(0.833, 18 / 24.0, false) + 2 / 60.0) },
    { name: "Yatsı", time: fmt(angleTime(18.0, 19 / 24.0, false)) }
  ];
}

// ============================================================================
// 60FPS CANVAS (MEVSİM FİZİĞİ + DÖNEN ÇINAR YAPRAKLARI + FRAKTAL ŞİMŞEK)
// ============================================================================
const fx = {
  theme: "gece", confetti: false, redzone: false,
  particles: [], fogBanks: [], rainDrops: [], confBits: [], shootingStars: [], bolts: [],
  flashAlpha: 0, flashX: 960, nextBoltMs: 0, nextMeteorMs: 0
};

function subdivideBolt(x1, y1, x2, y2, disp, depth) {
  if (depth <= 0) return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * disp;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * disp * 0.28;
  const l = subdivideBolt(x1, y1, mx, my, disp * 0.54, depth - 1);
  const r = subdivideBolt(mx, my, x2, y2, disp * 0.54, depth - 1);
  l.pop();
  return l.concat(r);
}

function triggerFractalLightning(isCrimson = true) {
  if (tvConfig.animMode === "sabit") return;
  const sx = 240 + Math.random() * 1440, sy = 75 + Math.random() * 55;
  const ex = sx + (Math.random() - 0.5) * 400, ey = 660 + Math.random() * 320;
  const mainPts = subdivideBolt(sx, sy, ex, ey, 170, 5);
  const branches = [];
  for (let b = 0; b < 3 + Math.floor(Math.random() * 4); b++) {
    const o = mainPts[4 + Math.floor(Math.random() * Math.max(1, mainPts.length - 10))];
    if (!o) continue;
    const dir = Math.random() < 0.5 ? -1 : 1;
    branches.push({ pts: subdivideBolt(o.x, o.y, o.x + dir * (90 + Math.random() * 190), o.y + 110 + Math.random() * 220, 70, 4), width: 1.3 + Math.random() });
  }
  fx.bolts.push({ mainPts, branches, born: performance.now(), life: 520, isCrimson, doubleAt: 140 + Math.random() * 70 });
  fx.flashAlpha = 0.42;
  fx.flashX = sx;
  const cv = $("tvCanvas");
  if (cv) { cv.classList.remove("is-thunder-shake"); void cv.offsetWidth; cv.classList.add("is-thunder-shake"); }
}

function drawBoltPath(ctx, pts, width, glow, alpha) {
  if (pts.length < 2 || alpha <= 0.01) return;
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = glow; ctx.globalAlpha = alpha * 0.45; ctx.lineWidth = width * 6.2;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.strokeStyle = "#fff"; ctx.globalAlpha = Math.min(1, alpha * 1.15); ctx.lineWidth = width; ctx.stroke();
  ctx.restore();
}

function drawCinarLeaf(ctx, x, y, r, rot, tilt, color, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.42 + 0.58 * Math.abs(Math.cos(tilt))); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.1); ctx.lineTo(r * 0.32, -r * 0.45); ctx.lineTo(r * 1.05, -r * 0.35);
  ctx.lineTo(r * 0.50, r * 0.12); ctx.lineTo(r * 0.72, r * 0.85); ctx.lineTo(0, r * 0.48);
  ctx.lineTo(-r * 0.72, r * 0.85); ctx.lineTo(-r * 0.50, r * 0.12); ctx.lineTo(-r * 1.05, -r * 0.35); ctx.lineTo(-r * 0.32, -r * 0.45);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

function initThemeParticles(theme) {
  fx.theme = normalizeSignatureTheme(theme);
  const list = []; fx.fogBanks = [];
  if (fx.theme === "kis") {
    for (let i = 0; i < 110; i++) {
      const layer = i < 50 ? 0 : (i < 90 ? 1 : 2);
      list.push({ layer, x: Math.random() * 1960, y: Math.random() * 1080, r: layer === 0 ? (1.5 + Math.random() * 1.3) : (layer === 1 ? (3.0 + Math.random() * 2.2) : (7.0 + Math.random() * 5.0)), vy: layer === 0 ? (1.0 + Math.random() * 0.8) : (layer === 1 ? (1.8 + Math.random() * 1.3) : (2.6 + Math.random() * 1.6)), vx: -0.6 - layer * 0.45, phase: Math.random() * 6.28, alpha: layer === 0 ? 0.46 : (layer === 1 ? 0.82 : 0.32) });
    }
  } else if (fx.theme === "yaz") {
    const leafColors = ["#f59e0b", "#d97706", "#ea580c", "#fbbf24", "#b45309"];
    for (let i = 0; i < 40; i++) {
      const isLeaf = i < 26;
      list.push({ isLeaf, x: isLeaf ? (1100 + Math.random() * 900) : Math.random() * 1920, y: Math.random() * 1080, r: isLeaf ? (11 + Math.random() * 11) : (2.5 + Math.random() * 3.5), vx: isLeaf ? -(1.4 + Math.random() * 1.8) : -(0.4 + Math.random() * 0.5), vy: isLeaf ? (0.95 + Math.random() * 1.3) : (0.3 + Math.random() * 0.5), rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.055, tilt: Math.random() * 6.28, vtilt: 0.025 + Math.random() * 0.04, phase: Math.random() * 6.28, alpha: isLeaf ? (0.72 + Math.random() * 0.25) : 0.42, color: leafColors[i % leafColors.length] });
    }
  } else if (fx.theme === "yayla") {
    for (let f = 0; f < 8; f++) fx.fogBanks.push({ x: Math.random() * 2200 - 200, y: 650 + Math.random() * 390, rx: 320 + Math.random() * 340, ry: 90 + Math.random() * 105, vx: (f % 2 === 0 ? 1 : -1) * (0.35 + Math.random() * 0.45), alpha: 0.11 + Math.random() * 0.09 });
    for (let i = 0; i < 42; i++) list.push({ x: Math.random() * 1920, y: Math.random() * 1080, r: 2.2 + Math.random() * 4, vx: -0.45 - Math.random() * 0.4, vy: 0.15, phase: Math.random() * 6.28, alpha: 0.24 });
  } else if (fx.theme === "gunesli") {
    for (let i = 0; i < 48; i++) list.push({ x: Math.random() * 1920, y: Math.random() * 1080, r: 4 + Math.random() * 14, vx: -0.55 - Math.random() * 0.4, vy: 0.35 + Math.random() * 0.45, phase: Math.random() * 6.28, alpha: 0.16 + Math.random() * 0.20 });
  } else {
    for (let i = 0; i < 62; i++) list.push({ isStar: i < 34, x: Math.random() * 1920, y: i < 34 ? Math.random() * 580 : Math.random() * 1080, r: i < 34 ? (1.2 + Math.random() * 1.6) : (2.4 + Math.random() * 3.6), vy: i < 34 ? 0 : -(0.35 + Math.random() * 0.55), phase: Math.random() * 6.28, alpha: 0.55 });
  }
  fx.particles = list;
  fx.rainDrops = Array.from({ length: 38 }, () => ({ x: Math.random() * 1920, y: Math.random() * 1080, len: 20 + Math.random() * 28, vy: 5.0 + Math.random() * 4.0 }));
  fx.confBits = Array.from({ length: 64 }, (_, i) => ({ x: Math.random() * 1920, y: -Math.random() * 900, w: 9, h: 14, vy: 2.4 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 1.4, rot: Math.random() * 6.28, vrot: 0.08, color: ["#fff0b8", "#f0c257", "#34d399", "#fbbf24"][i % 4] }));
}

function startAmbientCanvasLoop() {
  const canvas = $("tvAmbientCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  initThemeParticles(tvConfig.theme);

  const loop = (now) => {
    requestAnimationFrame(loop);
    ctx.clearRect(0, 0, 1920, 1080);
    if (tvConfig.animMode === "sabit") return;

    if (fx.redzone) {
      if (now > fx.nextBoltMs) { triggerFractalLightning(true); fx.nextBoltMs = now + 2600 + Math.random() * 3200; }
      if (fx.flashAlpha > 0.01) {
        const g = ctx.createRadialGradient(fx.flashX, 120, 20, fx.flashX, 340, 880);
        g.addColorStop(0, `rgba(255,210,200,${fx.flashAlpha.toFixed(3)})`);
        g.addColorStop(1, "rgba(220,38,38,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); fx.flashAlpha *= 0.84;
      }
      ctx.strokeStyle = "rgba(254,202,202,0.22)"; ctx.lineWidth = 1.6;
      for (const rd of fx.rainDrops) {
        rd.y += rd.vy; if (rd.y > 1090) { rd.y = -30; rd.x = Math.random() * 1920; }
        ctx.beginPath(); ctx.moveTo(rd.x, rd.y); ctx.lineTo(rd.x - 1.8, rd.y + rd.len); ctx.stroke();
      }
      for (let i = fx.bolts.length - 1; i >= 0; i--) {
        const b = fx.bolts[i], age = now - b.born;
        if (age > b.life) { fx.bolts.splice(i, 1); continue; }
        let alpha = 1 - age / b.life;
        if (age > 75 && age < b.doubleAt) alpha *= 0.22;
        else if (age >= b.doubleAt && age < b.doubleAt + 80) alpha = 0.95;
        drawBoltPath(ctx, b.mainPts, 3.0, "#f87171", alpha);
        for (const br of b.branches) drawBoltPath(ctx, br.pts, br.width, "#f87171", alpha * 0.78);
      }
      return;
    }

    if (document.body.getAttribute("data-slide-mode") !== "race") {
      const th = fx.theme;
      if (th === "kis") {
        const wind = Math.sin(now * 0.0005) * 0.9;
        for (const p of fx.particles) {
          p.phase += 0.022; p.y += p.vy; p.x += p.vx + wind * (p.layer + 1) * 0.4 + Math.sin(p.phase) * 0.5;
          if (p.y > 1100 || p.x < -30) { p.y = -18; p.x = Math.random() * 2060; }
          ctx.fillStyle = `rgba(240, 249, 255, ${p.alpha})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      } else if (th === "yaz") {
        for (const p of fx.particles) {
          p.phase += 0.026;
          if (p.isLeaf) {
            p.x += p.vx + Math.sin(p.phase) * 1.25; p.y += p.vy + Math.cos(p.phase * 0.8) * 0.45; p.rot += p.vrot; p.tilt += p.vtilt;
            if (p.y > 1110 || p.x < -40) { p.x = 1520 + Math.random() * 440; p.y = 140 + Math.random() * 230; }
            drawCinarLeaf(ctx, p.x, p.y, p.r, p.rot, p.tilt, p.color, p.alpha);
          } else {
            p.x += p.vx; p.y += p.vy;
            if (p.y > 1100 || p.x < -20) { p.y = 140 + Math.random() * 300; p.x = 1600 + Math.random() * 340; }
            ctx.fillStyle = `rgba(254, 243, 199, ${p.alpha})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (th === "yayla") {
        for (const fb of fx.fogBanks) {
          fb.x += fb.vx; if (fb.x > 2240) fb.x = -340; if (fb.x < -360) fb.x = 2220;
          ctx.save(); ctx.translate(fb.x, fb.y); ctx.scale(1, fb.ry / fb.rx);
          const fg = ctx.createRadialGradient(0, 0, 10, 0, 0, fb.rx);
          fg.addColorStop(0, `rgba(204, 251, 241, ${fb.alpha})`); fg.addColorStop(1, "rgba(153, 246, 228, 0)");
          ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, fb.rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        for (const p of fx.particles) {
          p.phase += 0.015; p.x += p.vx; p.y += Math.sin(p.phase) * 0.3;
          if (p.x < -20) { p.x = 1940; p.y = Math.random() * 1080; }
          ctx.fillStyle = `rgba(204, 251, 241, ${p.alpha})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      } else if (th === "gunesli") {
        for (const p of fx.particles) {
          p.phase += 0.018; p.x += p.vx; p.y += p.vy + Math.sin(p.phase) * 0.35;
          if (p.x < -30 || p.y > 1100) { p.x = 1400 + Math.random() * 580; p.y = 80 + Math.random() * 260; }
          const tw = 0.65 + 0.35 * Math.sin(p.phase * 1.4);
          ctx.fillStyle = `rgba(255, 251, 235, ${(p.alpha * tw).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        if (now > fx.nextMeteorMs) {
          fx.shootingStars.push({ x: 420 + Math.random() * 1350, y: 120 + Math.random() * 190, vx: -11 - Math.random() * 5, vy: 4.5 + Math.random() * 3, life: 1.0 });
          fx.nextMeteorMs = now + 7500 + Math.random() * 8000;
        }
        for (let m = fx.shootingStars.length - 1; m >= 0; m--) {
          const s = fx.shootingStars[m]; s.x += s.vx; s.y += s.vy; s.life -= 0.025;
          if (s.life <= 0) { fx.shootingStars.splice(m, 1); continue; }
          ctx.strokeStyle = `rgba(255, 248, 220, ${s.life.toFixed(2)})`; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 7, s.y - s.vy * 7); ctx.stroke();
        }
        for (const p of fx.particles) {
          p.phase += 0.025;
          if (!p.isStar) { p.y += p.vy; p.x += Math.sin(p.phase) * 0.4; if (p.y < -20) { p.y = 1095; p.x = Math.random() * 1920; } }
          ctx.fillStyle = `rgba(255, 242, 194, ${(p.alpha * (0.4 + 0.6 * Math.abs(Math.sin(p.phase)))).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    if (fx.confetti) {
      for (const c of fx.confBits) {
        c.y += c.vy; c.x += c.vx; c.rot += c.vrot;
        if (c.y > 1100) { c.y = -20; c.x = Math.random() * 1920; }
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
      }
    }
  };
  requestAnimationFrame(loop);
}

// ============================================================================
// YARDIMCILAR & DERS / NAMAZ GERİ SAYIM ŞERİDİ
// ============================================================================
function esc(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function getBdtNow() {
  const bdt = new Date(Date.now() + 6 * 60 * 60 * 1000);
  const y = bdt.getUTCFullYear(), m = bdt.getUTCMonth(), d = bdt.getUTCDate(), dow = bdt.getUTCDay();
  const hh = String(bdt.getUTCHours()).padStart(2, "0"), mm = String(bdt.getUTCMinutes()).padStart(2, "0");
  return { iso: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, y, m, d, dow, hh, mm, mins: bdt.getUTCHours() * 60 + bdt.getUTCMinutes(), secs: bdt.getUTCHours() * 3600 + bdt.getUTCMinutes() * 60 + bdt.getUTCSeconds(), dateText: `${d} ${MONTHS_TR[m]} ${y} • ${DAYS_TR[dow]}` };
}
function parseISO(iso) { const [y, m, d] = String(iso || "2026-01-01").slice(0, 10).split("-").map(Number); return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1)); }
function addDaysISO(iso, delta) { const dt = parseISO(iso); dt.setUTCDate(dt.getUTCDate() + delta); return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`; }
function getMondayISO(iso) { const dt = parseISO(iso); const dow = dt.getUTCDay(); dt.setUTCDate(dt.getUTCDate() - (dow === 0 ? 6 : dow - 1)); return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`; }
function getWeekIndexFromEpoch(m) { return Math.round((parseISO(m).getTime() - parseISO(MANEVI_EPOCH_MONDAY_ISO).getTime()) / (7 * 86400000)); }
function normalizeNevi(raw) { const v = String(raw || "HAFIZLIK").trim().toUpperCase().replace(/İ/g, "I").replace(/\s+/g, "_"); return v === "HAFIZLIK_B" ? "HAFIZLIK_B" : (v === "HAZIRLIK" ? "HAZIRLIK" : "HAFIZLIK"); }
function getNeviLabel(nv) { const n = normalizeNevi(nv); return n === "HAFIZLIK_B" ? "Hafızlık B" : (n === "HAZIRLIK" ? "Hazırlık" : "Hafızlık"); }
function isVerdi(st) { return st === "Setor" || st === "Verdi"; }
function isVermedi(st) { return st === "Tidak Setor" || st === "Vermedi" || st === "Vermeyen"; }
function isHolidayForGroup(gid, iso) {
  if (parseISO(iso).getUTCDay() === 0) return true;
  return tvHolidays.some(h => h.type !== "KONTROL_3AY" && (h.groupId === "ALL" || h.groupId === gid) && h.start <= iso && iso <= h.end);
}
function formatName(raw) { const c = String(raw || "").trim().replace(/\s+/g, " "); return c ? c.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "—"; }
function getInitials(name) { const p = formatName(name).split(" ").filter(Boolean); return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase(); }
function formatShortDateRange(s, e) { const d1 = parseISO(s), d2 = parseISO(e); return d1.getUTCMonth() === d2.getUTCMonth() ? `${d1.getUTCDate()}–${d2.getUTCDate()} ${MONTHS_TR[d1.getUTCMonth()]}` : `${d1.getUTCDate()} ${MONTHS_TR[d1.getUTCMonth()]} – ${d2.getUTCDate()} ${MONTHS_TR[d2.getUTCMonth()]}`; }
function parseHhMmToSec(hhmm) { const [h, m] = String(hhmm || "00:00").split(":").map(Number); return (isNaN(h) ? 0 : h) * 3600 + (isNaN(m) ? 0 : m) * 60; }
function fmtSec(sec) { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
function fmtSecHhMm(sec) { const m = ((Math.floor(sec / 60) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }

function showBreakingNews(msg, isConfetti = false) {
  const el = $("tvBreakingBanner"), txt = $("tvBreakingText");
  if (!el || !txt) return;
  txt.textContent = msg; el.classList.remove("hidden");
  if (isConfetti) fx.confetti = true;
  clearTimeout(tvBreakingTimer);
  tvBreakingTimer = setTimeout(() => { el.classList.add("hidden"); }, 6500);
}

function playStinger(label, isRed = false, onMidpoint = null) {
  const ov = $("tvStingerOverlay"), lbl = $("tvStingerLabel");
  if (!ov || tvConfig.animMode === "sabit") { if (onMidpoint) onMidpoint(); return; }
  if (lbl) lbl.textContent = label || "DAİMİ • YAYIN";
  ov.classList.toggle("is-red", Boolean(isRed));
  ov.classList.remove("is-playing"); void ov.offsetWidth; ov.classList.add("is-playing");
  setTimeout(() => { if (onMidpoint) onMidpoint(); }, 280);
  setTimeout(() => { ov.classList.remove("is-playing"); }, 660);
}

function updateProgramAndNamazStrip() {
  const bdt = getBdtNow();
  const strip = $("tvProgramStrip");
  const dersEl = $("tvDersText"), namazEl = $("tvNamazText");
  const isWeekend = (bdt.dow === 0 || bdt.dow === 6);
  const overrides = (tvSchedule.overrides && tvSchedule.overrides[bdt.iso]) || {};

  // 1) Bugünkü Özel Dersler (Türkçe / İlmihal / Kıraat + Cumartesi)
  const specials = (Array.isArray(tvSchedule.specials) && tvSchedule.specials.length ? tvSchedule.specials : DEFAULT_SPECIAL_SCHEDULE.specials)
    .filter(sp => Array.isArray(sp.days) && sp.days.includes(bdt.dow))
    .map(sp => {
      const ov = overrides[sp.id] || {};
      if (ov.cancelled) return null;
      const startSec = parseHhMmToSec(sp.start || "14:30") + (Number(ov.shiftMin) || 0) * 60;
      const endSec = startSec + (Number(sp.durMin) || 45) * 60;
      return { isSpecial: true, title: sp.title, startSec, endSec, started: Boolean(ov.started) };
    }).filter(Boolean);

  if (bdt.dow === 6 && tvSchedule.saturday && tvSchedule.saturday.enabled) {
    const ov = overrides["sp_sat"] || {};
    if (!ov.cancelled) {
      const startSec = parseHhMmToSec(tvSchedule.saturday.start || "14:30") + (Number(ov.shiftMin) || 0) * 60;
      const endSec = startSec + (Number(tvSchedule.saturday.durMin) || 45) * 60;
      specials.push({ isSpecial: true, title: tvSchedule.saturday.title || "Hafta Sonu Dersi", startSec, endSec, started: Boolean(ov.started) });
    }
  }

  // 2) Hafta İçi Genel Ders Saatleri (İsimsiz: sadece "Sonraki Ders") — Özel dersle çakışan slotları atlar
  const allSlots = specials.slice();
  if (!isWeekend) {
    WEEKDAY_GENERIC_DERS_SLOTS.forEach(sl => {
      const sSec = parseHhMmToSec(sl.start), eSec = parseHhMmToSec(sl.end);
      const overlaps = specials.some(sp => !(eSec <= sp.startSec || sSec >= sp.endSec));
      if (!overlaps) allSlots.push({ isSpecial: false, title: "", startSec: sSec, endSec: eSec, started: false });
    });
  }
  allSlots.sort((a, b) => a.startSec - b.startSec);

  let dersMode = "normal", dersMsg = isWeekend ? "Hafta Sonu • Serbest Program" : "Bugünkü ders programı tamamlandı";
  const activeSlot = allSlots.find(s => s.started || (bdt.secs >= s.startSec && bdt.secs < s.endSec));
  const nextSlot = allSlots.find(s => s.startSec > bdt.secs);
  if (activeSlot) {
    dersMode = "active";
    dersMsg = activeSlot.isSpecial
      ? `DEVAM EDİYOR: ${activeSlot.title} (${fmtSecHhMm(activeSlot.startSec)})`
      : `DERS DEVAM EDİYOR • Bitişe ${fmtSec(activeSlot.endSec - bdt.secs)}`;
  } else if (nextSlot) {
    const rem = nextSlot.startSec - bdt.secs;
    if (rem <= 600) dersMode = "soon";
    dersMsg = nextSlot.isSpecial
      ? `SIRADAKİ DERS: ${nextSlot.title} • ${fmtSecHhMm(nextSlot.startSec)} • ${fmtSec(rem)} kaldı`
      : `SIRADAKİ DERS • ${fmtSecHhMm(nextSlot.startSec)} • ${fmtSec(rem)} kaldı`;
  }
  if (dersEl) dersEl.textContent = dersMsg;
  if (strip) { strip.classList.toggle("is-soon", dersMode === "soon"); strip.classList.toggle("is-active", dersMode === "active"); }

  // 3) Namaz Geri Sayımı (Hafta İçi: Medrese Programı | Hafta Sonu: Genel Shailkupa/Jhenaidah Vakitleri)
  const namazSource = isWeekend
    ? calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d)
    : WEEKDAY_MADRASAH_NAMAZ;
  const namazList = namazSource.map(n => ({
    ...n,
    sec: parseHhMmToSec(n.time),
    endSec: n.end ? parseHhMmToSec(n.end) : parseHhMmToSec(n.time) + 1200
  })).sort((a, b) => a.sec - b.sec);

  const curN = namazList.find(n => bdt.secs >= n.sec && bdt.secs < n.endSec);
  const nextN = namazList.find(n => n.sec > bdt.secs) || namazList[0];
  let namazMsg = "";
  if (curN) {
    namazMsg = `DEVAM EDİYOR: ${curN.name}${isWeekend ? " Vakti" : ""}`;
  } else if (nextN) {
    const diff = nextN.sec > bdt.secs ? (nextN.sec - bdt.secs) : (86400 - bdt.secs + nextN.sec);
    namazMsg = `${isWeekend ? "GENEL VAKİT" : "SIRADAKİ NAMAZ"}: ${nextN.name} • ${nextN.time} • ${fmtSec(diff)} kaldı`;
  }
  if (namazEl) namazEl.textContent = namazMsg;

  if (tvConfig.autoTheme && !IS_DEMO_MODE) {
    const autoT = bdt.mins < 660 ? "gunesli" : (bdt.mins < 1050 ? "yaz" : "gece");
    if (tvConfig.theme !== autoT) { tvConfig.theme = autoT; applyThemeAttributes(); }
  }
}

async function resolveSupabaseCredentials() {
  if (TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY) return true;
  try {
    const r = await fetch("app.js?v=ist46", { cache: "no-store" });
    if (r.ok) {
      const t = await r.text();
      const u = t.match(/const\s+SUPABASE_URL\s*=\s*["']([^"']+)["']/);
      const k = t.match(/const\s+SUPABASE_ANON_KEY\s*=\s*["']([^"']+)["']/);
      if (u && u[1]) TV_SUPABASE_URL = u[1].trim();
      if (k && k[1]) TV_SUPABASE_ANON_KEY = k[1].trim();
    }
  } catch (_) {}
  return Boolean(TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY);
}

async function tvSbFetch(path) {
  const root = TV_SUPABASE_URL.replace(/\/+$/, "");
  const base = root.endsWith("/rest/v1") ? root : `${root}/rest/v1`;
  const r = await fetch(`${base}${path}`, { cache: "no-store", headers: { apikey: TV_SUPABASE_ANON_KEY, Authorization: `Bearer ${TV_SUPABASE_ANON_KEY}` } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return await r.json();
}

function normalizeTvConfig(raw) {
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const vocabArr = (Array.isArray(c.vocab_items) && c.vocab_items.length)
    ? c.vocab_items
    : ((Array.isArray(meta.vocab_items) && meta.vocab_items.length) ? meta.vocab_items : DEFAULT_VOCAB_ITEMS);
  const orderArr = (Array.isArray(c.slide_order) && c.slide_order.length)
    ? c.slide_order
    : ((Array.isArray(meta.slide_order) && meta.slide_order.length) ? meta.slide_order : DEFAULT_SLIDE_ORDER);

  const ps = (c.program_schedule && typeof c.program_schedule === "object")
    ? c.program_schedule
    : ((meta.program_schedule && typeof meta.program_schedule === "object") ? meta.program_schedule : null);
  if (ps && Array.isArray(ps.specials) && ps.specials.length) {
    tvSchedule = {
      specials: ps.specials,
      saturday: ps.saturday && typeof ps.saturday === "object" ? ps.saturday : DEFAULT_SPECIAL_SCHEDULE.saturday,
      overrides: (ps.overrides && typeof ps.overrides === "object") ? ps.overrides : {}
    };
  }

  return {
    accessKey: String(c.access_key ?? DEFAULT_TV_CONFIG.accessKey).trim(),
    theme: normalizeSignatureTheme(c.theme || DEFAULT_TV_CONFIG.theme),
    autoTheme: Boolean(c.auto_theme !== undefined ? c.auto_theme : meta.auto_theme),
    animMode: String(c.anim_mode || "acik"),
    slideSec: Math.min(45, Math.max(8, Number(c.slide_sec) || 16)),
    raceMode: c.race_mode === "motogp" ? "motogp" : "f1",
    vermediStyle: c.vermedi_style === "classic" ? "classic" : "dramatic",
    tickerText: String(c.ticker_text || "").trim(),
    hadisAr: String(c.hadis_ar || DEFAULT_TV_CONFIG.hadisAr).trim(),
    hadisTr: String(c.hadis_tr || DEFAULT_TV_CONFIG.hadisTr).trim(),
    hadisBn: String(c.hadis_bn || DEFAULT_TV_CONFIG.hadisBn).trim(),
    gallery: Array.isArray(c.gallery) ? c.gallery.filter(g => g && g.img) : [],
    vocabMonth: String(c.vocab_month || meta.vocab_month || ""),
    vocabItems: vocabArr,
    slideOrder: orderArr,
    specialVideoUrl: String(c.special_video_url || "").trim(),
    specialVideoTitle: String(c.special_video_title || DEFAULT_TV_CONFIG.specialVideoTitle).trim(),
    specialVideoMuted: c.special_video_muted !== false,
    enabledSlides: {
      today: en.today !== false, race: en.race !== false, stars: en.stars !== false,
      hadis_gallery: en.hadis_gallery !== false, vocab: en.vocab !== false,
      weekly: en.weekly !== false, redzone: en.redzone !== false, manevi: en.manevi !== false, video: en.video !== false
    }
  };
}

function loadDemoDataset() {
  const bdt = getBdtNow(), mon = getMondayISO(bdt.iso), today = bdt.iso;
  tvGroups = [
    { id: "Agus He", title: "Agus He", nevi: "HAFIZLIK" },
    { id: "Şerif He", title: "Şerif He", nevi: "HAFIZLIK" },
    { id: "Masud He", title: "Masud He", nevi: "HAFIZLIK_B" },
    { id: "Raşit He", title: "Raşit He", nevi: "HAFIZLIK" },
    { id: "Hazırlık 1", title: "Hazırlık A", nevi: "HAZIRLIK" }
  ];
  tvStudents = [
    { id: "d1", name: "Muhammed Yusuf", group: "Agus He", juz: 14, dersMode: "YENI", photoUrl: "" },
    { id: "d2", name: "Ahmet Bilal", group: "Şerif He", juz: 22, dersMode: "YENI", photoUrl: "" },
    { id: "d3", name: "Ömer Faruk", group: "Masud He", juz: 8, dersMode: "YENI", photoUrl: "" },
    { id: "d4", name: "Abdullah Enes", group: "Raşit He", juz: 30, dersMode: "HAFIZ", photoUrl: "" },
    { id: "d5", name: "Muhammed Ali", group: "Şerif He", juz: 11, dersMode: "YENI", photoUrl: "" },
    { id: "d6", name: "Bilal Hüseyin", group: "Masud He", juz: 17, dersMode: "YENI", photoUrl: "" },
    { id: "d7", name: "Abdullah Faruk", group: "Raşit He", juz: 9, dersMode: "YENI", photoUrl: "" },
    { id: "d8", name: "Tarık İslam", group: "Agus He", juz: 19, dersMode: "YENI", photoUrl: "" }
  ];
  tvHzStudents = [{ id: "h1", name: "İbrahim Hamza", group: "Hazırlık 1", photoUrl: "" }, { id: "h2", name: "Süleyman Emre", group: "Hazırlık 1", photoUrl: "" }];
  tvHolidays = [];
  tvLogs = [
    { date: mon, studentId: "d1", status: "Setor" }, { date: today, studentId: "d1", status: "Setor" },
    { date: mon, studentId: "d2", status: "Setor" }, { date: today, studentId: "d2", status: "Setor" },
    { date: mon, studentId: "d3", status: "Setor" }, { date: today, studentId: "d3", status: "Setor" },
    { date: mon, studentId: "d4", status: "Setor" }, { date: today, studentId: "d4", status: "Setor" },
    { date: today, studentId: "d5", status: "Tidak Setor" },
    { date: addDaysISO(today, -1), studentId: "d6", status: "Tidak Setor" }, { date: today, studentId: "d6", status: "Tidak Setor" },
    { date: addDaysISO(today, -3), studentId: "d7", status: "Tidak Setor" }, { date: addDaysISO(today, -2), studentId: "d7", status: "Tidak Setor" }, { date: addDaysISO(today, -1), studentId: "d7", status: "Tidak Setor" }, { date: today, studentId: "d7", status: "Tidak Setor" }
  ];
  tvHzLogs = [{ date: today, studentId: "h1", status: "Setor" }, { date: today, studentId: "h2", status: "Tidak Setor" }];
  tvManeviPlans = [{ weekNo: 22, startDate: mon, endDate: addDaysISO(mon, 6), mevzu: "Kur'an Ehlinin Fazileti ve İhlas", hoca: "Şerif Prodhania He" }];
  tvSchedule = JSON.parse(JSON.stringify(DEFAULT_SPECIAL_SCHEDULE));
}

async function fetchLiveTvData() {
  if (IS_DEMO_MODE) { loadDemoDataset(); return; }
  if (!(await resolveSupabaseCredentials())) throw new Error("Supabase bilgisi eksik.");
  const bdt = getBdtNow(), weekMon = getMondayISO(bdt.iso), prevSat = addDaysISO(weekMon, -2), weekSun = addDaysISO(weekMon, 6);
  const [cfgRows, grpRows, stRows, hzRows, holRows, logRows, hzLogRows, manPlans, manCfg] = await Promise.all([
    tvSbFetch("/tv_config?id=eq.main&select=*").catch(() => []),
    tvSbFetch("/groups?select=id,title,leader,flower,nevi&order=sort_order.asc,id.asc").catch(() => []),
    tvSbFetch("/students?select=id,name,group_id,juz,tur,ders_mode,photo_url&order=id.asc")
      .catch(() => tvSbFetch("/students?select=id,name,group_id,juz,tur,ders_mode&order=id.asc").catch(() => [])),
    tvSbFetch("/hazirlik_students?select=id,name,group_id,photo_url&order=id.asc")
      .catch(() => tvSbFetch("/hazirlik_students?select=id,name,group_id&order=id.asc").catch(() => [])),
    tvSbFetch("/holidays?select=group_id,type,start_date,end_date").catch(() => []),
    tvSbFetch(`/attendance_logs?log_date=gte.${prevSat}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status&order=id.asc&limit=5000`).catch(() => []),
    tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${prevSat}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status&order=id.asc&limit=5000`).catch(() => []),
    tvSbFetch("/manevi_sohbet_plans?select=week_no,start_date,end_date,mevzu,hoca_name&order=start_date.asc").catch(() => []),
    tvSbFetch("/manevi_program_config?id=eq.main&select=sali_hocas,burde_hocas,sali_offset,burde_offset,cuma_offset").catch(() => [])
  ]);
  if (Array.isArray(cfgRows) && cfgRows[0]) tvConfig = normalizeTvConfig(cfgRows[0]);
  tvGroups = (grpRows || []).map(g => ({ id: String(g.id).trim(), title: String(g.title || g.id).trim(), nevi: normalizeNevi(g.nevi) }));
  tvStudents = (stRows || []).map(s => ({ id: String(s.id).trim(), name: String(s.name || "").trim(), group: String(s.group_id || "").trim(), juz: Number(s.juz) || 1, dersMode: String(s.ders_mode || "YENI").toUpperCase(), photoUrl: String(s.photo_url || "").trim() })).filter(s => s.name);
  tvHzStudents = (hzRows || []).map(h => ({ id: String(h.id).trim(), name: String(h.name || "").trim(), group: String(h.group_id || "").trim(), photoUrl: String(h.photo_url || "").trim() })).filter(h => h.name);
  tvHolidays = (holRows || []).map(h => ({ groupId: String(h.group_id || "ALL").trim(), type: String(h.type || "TATIL").trim(), start: String(h.start_date || "").slice(0, 10), end: String(h.end_date || h.start_date || "").slice(0, 10) }));
  tvLogs = (logRows || []).map(l => ({ date: String(l.log_date || "").slice(0, 10), studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim() }));
  tvHzLogs = (hzLogRows || []).map(l => ({ date: String(l.log_date || "").slice(0, 10), studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim() }));
  if (Array.isArray(manPlans) && manPlans.length) tvManeviPlans = manPlans.map(p => ({ weekNo: Number(p.week_no) || 1, startDate: String(p.start_date || "").slice(0, 10), endDate: String(p.end_date || "").slice(0, 10), mevzu: String(p.mevzu || "").trim(), hoca: String(p.hoca_name || "").trim() }));
  if (Array.isArray(manCfg) && manCfg[0]) tvManeviCfg = { ...tvManeviCfg, ...manCfg[0] };
}

function connectRealtimeSocket() {
  if (IS_DEMO_MODE || !TV_SUPABASE_URL || !TV_SUPABASE_ANON_KEY || rtSocket) return;
  try {
    const wsUrl = TV_SUPABASE_URL.replace(/^http/, "ws").replace(/\/rest\/v1\/?$/, "") + `/realtime/v1/websocket?apikey=${encodeURIComponent(TV_SUPABASE_ANON_KEY)}&vsn=1.0.0`;
    const ws = new WebSocket(wsUrl);
    rtSocket = ws;
    ws.onopen = () => {
      ["attendance_logs", "hazirlik_ezber_logs", "tv_config"].forEach((tbl, idx) => {
        ws.send(JSON.stringify({ topic: `realtime:public:${tbl}`, event: "phx_join", payload: { config: { broadcast: { self: false }, postgres_changes: [{ event: "*", schema: "public", table: tbl }] } }, ref: `r${idx + 1}` }));
      });
    };
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event === "postgres_changes") {
          const tbl = msg.payload && msg.payload.table;
          void refreshLoop(false, tbl === "attendance_logs" || tbl === "hazirlik_ezber_logs");
        }
      } catch (_) {}
    };
    ws.onclose = () => { rtSocket = null; clearTimeout(rtRetryTimer); rtRetryTimer = setTimeout(connectRealtimeSocket, 10000); };
  } catch (_) {}
}

// ============================================================================
// ANALİZ (app.js Bu Hafta Vermeyen ile %100 Uyumlu + Kırmızı Bölge Anında)
// ============================================================================
function computeAllTvAnalytics() {
  const bdt = getBdtNow(), todayISO = bdt.iso, weekMon = getMondayISO(todayISO), weekSat = addDaysISO(weekMon, 5), prevSat = addDaysISO(weekMon, -2);
  const todayCap = todayISO <= weekSat ? todayISO : weekSat;
  const hafMap = new Map(), hzMap = new Map();
  tvLogs.forEach(l => hafMap.set(`${l.date}__${l.studentId}`, l.status));
  tvHzLogs.forEach(l => hzMap.set(`${l.date}__${l.studentId}`, l.status));

  function evalSt(sid, gid, isHz) {
    const m = isHz ? hzMap : hafMap;
    let wVerdi = 0, wVermedi = 0, d = weekMon;
    const missedDays = [];
    while (d <= todayCap) {
      if (!isHolidayForGroup(gid, d)) {
        const st = m.get(`${d}__${sid}`) || "";
        if (isVerdi(st)) wVerdi++;
        else if (isVermedi(st)) {
          wVermedi++;
          missedDays.push(SHORT_DAYS_TR[parseISO(d).getUTCDay()]);
        }
      }
      d = addDaysISO(d, 1);
    }
    const todaySt = m.get(`${todayISO}__${sid}`) || "";
    let anchor = isVermedi(todaySt) ? todayISO : "";
    if (!anchor) { let sc = todayCap; while (sc >= weekMon) { if (isVermedi(m.get(`${sc}__${sid}`))) { anchor = sc; break; } sc = addDaysISO(sc, -1); } }
    let streak = 0;
    if (anchor) {
      let cur = anchor;
      while (cur >= weekMon) {
        const st = m.get(`${cur}__${sid}`) || "";
        if (isVermedi(st)) streak++;
        else if (isVerdi(st)) break;
        cur = addDaysISO(cur, -1);
      }
      if (isVermedi(m.get(`${weekMon}__${sid}`)) && isVermedi(m.get(`${prevSat}__${sid}`))) streak++;
    }
    return { todaySt, wVerdi, wVermedi, streak, missedDays };
  }

  let hafVerdi = 0, hafVermedi = 0, hafIzin = 0, hzVerdi = 0, hzVermedi = 0, hzIzin = 0;
  const groupStatuses = [], todayVermeyenler = [], weeklyFlagged = [], weeklyStars = [], raceStandings = [];
  const hafGroups = tvGroups.filter(g => g.nevi !== "HAZIRLIK");
  const hzGroups = tvGroups.filter(g => g.nevi === "HAZIRLIK");

  hafGroups.forEach(g => {
    const sts = tvStudents.filter(s => s.group === g.id);
    if (!sts.length) return;
    const isHol = isHolidayForGroup(g.id, todayISO);
    let gV = 0, gN = 0, gI = 0, gP = 0, wV = 0, wA = 0;
    sts.forEach(st => {
      const ev = evalSt(st.id, g.id, false); wV += ev.wVerdi; wA += ev.wVerdi + ev.wVermedi;
      if (!isHol) {
        if (isVerdi(ev.todaySt)) { gV++; hafVerdi++; }
        else if (isVermedi(ev.todaySt)) { gN++; hafVermedi++; todayVermeyenler.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, neviLabel: getNeviLabel(g.nevi), photoUrl: st.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays }); }
        else if (ev.todaySt) { gI++; hafIzin++; } else gP++;
      }
      if (ev.wVermedi >= 1) weeklyFlagged.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, neviLabel: getNeviLabel(g.nevi), photoUrl: st.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays });
      else if (ev.wVerdi >= 1 && ev.wVermedi === 0) weeklyStars.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, meta: `${g.title} • ${st.dersMode === "HAFIZ" ? "Hafız" : `${st.juz}. Cüz`}`, photoUrl: st.photoUrl, daysVerdi: ev.wVerdi });
    });
    if (!isHol) groupStatuses.push({ id: g.id, title: g.title, neviLabel: getNeviLabel(g.nevi), total: sts.length, verdi: gV, vermedi: gN, waiting: gP > 0 && (gV + gN + gI) < sts.length });
    raceStandings.push({ id: g.id, title: g.title, pct: wA > 0 ? Math.round((wV / wA) * 100) : 0, verdi: wV });
  });

  const effHz = hzGroups.length ? hzGroups : (tvHzStudents.length ? [{ id: "HAZIRLIK", title: "Hazırlık", nevi: "HAZIRLIK" }] : []);
  effHz.forEach(g => {
    const sts = hzGroups.length ? tvHzStudents.filter(h => (h.group || g.id) === g.id) : tvHzStudents;
    if (!sts.length) return;
    const isHol = isHolidayForGroup(g.id, todayISO);
    let gV = 0, gN = 0, gI = 0, gP = 0, wV = 0, wA = 0;
    sts.forEach(h => {
      const ev = evalSt(h.id, g.id, true); wV += ev.wVerdi; wA += ev.wVerdi + ev.wVermedi;
      if (!isHol) {
        if (isVerdi(ev.todaySt)) { gV++; hzVerdi++; }
        else if (isVermedi(ev.todaySt)) { gN++; hzVermedi++; todayVermeyenler.push({ id: h.id, name: formatName(h.name), groupTitle: g.title, neviLabel: "Hazırlık", photoUrl: h.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays }); }
        else if (ev.todaySt) { gI++; hzIzin++; } else gP++;
      }
      if (ev.wVermedi >= 1) weeklyFlagged.push({ id: h.id, name: formatName(h.name), groupTitle: g.title, neviLabel: "Hazırlık", photoUrl: h.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays });
      else if (ev.wVerdi >= 1 && ev.wVermedi === 0) weeklyStars.push({ id: h.id, name: formatName(h.name), groupTitle: g.title, meta: `${g.title} • %100`, photoUrl: h.photoUrl, daysVerdi: ev.wVerdi });
    });
    if (!isHol) groupStatuses.push({ id: g.id, title: g.title, neviLabel: "Hazırlık", total: sts.length, verdi: gV, vermedi: gN, waiting: gP > 0 && (gV + gN + gI) < sts.length });
    raceStandings.push({ id: g.id, title: g.title, pct: wA > 0 ? Math.round((wV / wA) * 100) : 0, verdi: wV });
  });

  const sev = x => {
    if (x.streak >= 4 || x.weeklyVermedi >= 4) return 400 + x.streak * 10 + x.weeklyVermedi;
    if (x.streak === 3 || x.weeklyVermedi === 3) return 300 + x.streak * 10 + x.weeklyVermedi;
    if (x.streak === 2 || x.weeklyVermedi === 2) return 200 + x.streak * 10 + x.weeklyVermedi;
    return 100 + x.weeklyVermedi;
  };
  todayVermeyenler.sort((a, b) => sev(b) - sev(a));
  weeklyFlagged.sort((a, b) => sev(b) - sev(a));
  weeklyStars.sort((a, b) => b.daysVerdi - a.daysVerdi);
  raceStandings.sort((a, b) => b.pct - a.pct || b.verdi - a.verdi);

  const waitingGroups = groupStatuses.filter(g => g.waiting);
  const allGroupsDone = groupStatuses.length > 0 && waitingGroups.length === 0;
  const weekIdx = getWeekIndexFromEpoch(weekMon);
  const sohbet = tvManeviPlans.find(p => p.startDate <= todayISO && todayISO <= p.endDate) || tvManeviPlans[0] || { weekNo: 1, mevzu: "Haftalık Manevi Sohbet", hoca: "—" };
  const sH = tvManeviCfg.saliHocas || ["İsrafil Bhuyya He", "Ahmet Şerif He"], bH = tvManeviCfg.burdeHocas || ["Agus Arya He", "Abdul Rasyid He"];

  return {
    bdt, weekMon, weekIdx, weekRange: formatShortDateRange(weekMon, addDaysISO(weekMon, 6)),
    haf: { verdi: hafVerdi, vermedi: hafVermedi, izin: hafIzin, pct: (hafVerdi + hafVermedi) ? Math.round((hafVerdi / (hafVerdi + hafVermedi)) * 100) : 0 },
    hz: { verdi: hzVerdi, vermedi: hzVermedi, izin: hzIzin, pct: (hzVerdi + hzVermedi) ? Math.round((hzVerdi / (hzVerdi + hzVermedi)) * 100) : 0 },
    groupStatuses, waitingGroups, allGroupsDone, todayVermeyenler, weeklyFlagged, weeklyStars, raceStandings,
    manevi: { weekNo: sohbet.weekNo, mevzu: sohbet.mevzu, sohbetHoca: formatName(sohbet.hoca), saliHoca: formatName(sH[Math.abs(weekIdx) % sH.length]), burdeHoca: formatName(bH[Math.abs(weekIdx) % bH.length]), cumaStudent: "Görevli Talebe", cumaGroup: "Hafızlık" }
  };
}

function getBadge(item, isWeekly = false) {
  if (item.streak >= 4) return { cls: "sev-emg", emg: true, text: `ACİL DURUM • ${item.streak} GÜN` };
  if (item.weeklyVermedi >= 4) return { cls: "sev-emg", emg: true, text: `ACİL DURUM • ${item.weeklyVermedi}x` };
  if (item.streak === 3) return { cls: "sev-high", emg: false, text: "3 GÜN ÜST ÜSTE" };
  if (item.weeklyVermedi === 3) return { cls: "sev-high", emg: false, text: "BU HAFTA 3x" };
  if (item.streak === 2) return { cls: "sev-high", emg: false, text: "2 GÜN ÜST ÜSTE" };
  if (item.weeklyVermedi === 2) return { cls: "sev-med", emg: false, text: "BU HAFTA 2x" };
  if (isWeekly) return { cls: "sev-med", emg: false, text: "BU HAFTA 1x" };
  return { cls: "sev-med", emg: false, text: "BUGÜN VERMEDİ" };
}

function buildActiveSlidesList(an) {
  const en = tvConfig.enabledSlides;
  const order = Array.isArray(tvConfig.slideOrder) && tvConfig.slideOrder.length ? tvConfig.slideOrder : DEFAULT_SLIDE_ORDER;
  const list = [];
  for (const k of order) {
    if (k === "today" && en.today) list.push("today");
    else if (k === "race" && en.race && an.raceStandings.length) list.push("race");
    else if (k === "stars" && en.stars) list.push("stars");
    else if (k === "hadis_gallery" && en.hadis_gallery) list.push("hadis_gallery");
    else if (k === "vocab" && en.vocab && tvConfig.vocabItems.length) list.push("vocab");
    else if (k === "weekly" && en.weekly) list.push("weekly");
    else if (k === "redzone" && en.redzone) list.push("redzone");
    else if (k === "manevi" && en.manevi) list.push("manevi");
    else if (k === "video" && en.video && tvConfig.specialVideoUrl) list.push("video");
  }
  if (an.bdt.dow === 5 && list.includes("manevi") && list.length > 3) {
    const idx = list.indexOf("manevi"); list.splice(idx, 1); list.splice(Math.min(2, list.length), 0, "manevi");
  }
  return list.length ? list : ["today"];
}

function renderSlideHtml(key, an, subPage) {
  const R = 54, C = 2 * Math.PI * R;

  if (key === "today") {
    const totalPages = Math.max(1, Math.ceil(an.groupStatuses.length / 6));
    const slice = an.groupStatuses.slice((subPage % totalPages) * 6, ((subPage % totalPages) + 1) * 6);
    return {
      totalPages, slideMode: "normal", confetti: false, redzone: false, stinger: "DAİMİ • CANLI DURUM",
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.chart}</span><span>BUGÜN CANLI DERS DURUMU</span></div><span class="tv-slide-pill">${an.allGroupsDone ? "Tüm Yoklamalar Tamam" : `${an.waitingGroups.length} Grup Bekleniyor`}</span></div>
        <div class="tv-s1-grid">
          <div class="tv-s1-left">
            <div class="tv-panel tv-ring-card tv-stagger" style="--d:0ms;"><div class="tv-ring-wrap"><svg class="tv-ring-svg" viewBox="0 0 136 136"><defs><linearGradient id="tvGoldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="100%" stop-color="#e5b94c"/></linearGradient></defs><circle class="tv-ring-bg" cx="68" cy="68" r="${R}"/><circle class="tv-ring-fg" cx="68" cy="68" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - an.haf.pct / 100)).toFixed(1)}"/></svg><div class="tv-ring-center-val">%${an.haf.pct}</div></div><div><div class="tv-ring-title">HAFIZLIK &amp; HAFIZLIK B</div><div class="tv-ring-pct">%${an.haf.pct} Verdi</div><div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.haf.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.haf.vermedi}</strong></span><span>İzin: <strong>${an.haf.izin}</strong></span></div></div></div>
            <div class="tv-panel tv-ring-card tv-stagger" style="--d:140ms;"><div class="tv-ring-wrap"><svg class="tv-ring-svg" viewBox="0 0 136 136"><defs><linearGradient id="tvEmeraldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><circle class="tv-ring-bg" cx="68" cy="68" r="${R}"/><circle class="tv-ring-fg is-hz" cx="68" cy="68" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - an.hz.pct / 100)).toFixed(1)}"/></svg><div class="tv-ring-center-val">%${an.hz.pct}</div></div><div><div class="tv-ring-title">HAZIRLIK EZBER</div><div class="tv-ring-pct">%${an.hz.pct} Verdi</div><div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.hz.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.hz.vermedi}</strong></span><span>İzin: <strong>${an.hz.izin}</strong></span></div></div></div>
            <div class="tv-panel tv-s1-banner tv-stagger" style="--d:280ms;"><div class="tv-s1-sum-big">${esc(an.allGroupsDone ? "Tüm gruplar bugünkü yoklamasını tamamladı!" : `${an.waitingGroups.length} grup henüz yoklama girmedi.`)}</div><div class="tv-s1-sum-sub">Hocalar <strong>Kaydet</strong> bastığı anda Realtime ile yayın güncellenir.</div></div>
          </div>
          <div class="tv-panel" style="display:flex;flex-direction:column;"><div class="tv-panel-kicker"><span>GRUP YOKLAMA DURUMU</span></div><div class="tv-group-status-list">${slice.map((g, i) => `<div class="tv-grp-row ${g.waiting ? "is-waiting" : (g.vermedi === 0 ? "is-perfect" : "")} tv-stagger-left" style="--d:${i * 120}ms;"><div class="tv-grp-name"><span>${esc(g.title)}</span><span class="tv-grp-nevi">${esc(g.neviLabel)}</span></div><span class="tv-status-pill ${g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad")}">${g.waiting ? "Yoklama Bekleniyor" : (g.vermedi === 0 ? `Tam Kadro (${g.verdi}/${g.total})` : `${g.vermedi} Vermedi`)}</span></div>`).join("")}</div></div>
        </div>
      </div>`
    };
  }

  if (key === "race") {
    const isMoto = tvConfig.raceMode === "motogp", racers = an.raceStandings.slice(0, 6);
    const gap = racers.length > 1 ? Math.max(0, racers[0].pct - racers[1].pct) : 0;
    return {
      totalPages: 1, slideMode: "race", confetti: false, redzone: false, stinger: isMoto ? "MOTOGP • PİST" : "FORMULA 1 • PİST",
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.flag}</span><span>${isMoto ? "HAFTALIK GRUP YARIŞI • MOTOGP" : "HAFTALIK GRUP YARIŞI • FORMULA 1"}</span></div><span class="tv-slide-pill">${esc(an.weekRange)}</span></div>
        <div class="tv-race-layout">
          <div class="tv-track-panel">
            <div class="tv-kerb-track tv-kerb-top"><div class="tv-kerb-strip"></div></div>
            <div class="tv-kerb-track tv-kerb-bot"><div class="tv-kerb-strip"></div></div>
            <div class="tv-start-gantry"><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-label">GPU 60FPS</span></div>
            <div class="tv-finish-line"></div>
            <div class="tv-lanes-wrap">${racers.map((r, i) => {
              const st = RACER_STYLE[i % RACER_STYLE.length], pct = Math.max(18, Math.min(100, r.pct || 18));
              return `<div class="tv-lane"><div class="tv-lane-mover"></div><div class="tv-racer-carrier" style="--race-pct:${pct}%;--racer-accent:${st.accent};"><div class="tv-racer-alive" style="--surge-dur:${(2.4 + i * 0.35).toFixed(2)}s;"><div class="tv-racer-tag">#${i + 1} • ${esc(r.title)} • %${r.pct}</div><div class="tv-racer-veh-wrap"><div class="tv-speed-trail"></div><img src="${isMoto ? st.moto : st.f1}" alt="" class="tv-racer-img ${isMoto ? "is-moto" : ""}"/></div></div></div></div>`;
            }).join("")}</div>
            <div class="tv-track-scale"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100% FİNİŞ</span></div>
          </div>
          <div class="tv-panel tv-podium-panel">
            <div class="tv-panel-kicker"><span>LİDERLİK TABLOSU</span></div>
            ${racers.map((r, i) => `<div class="tv-podium-row ${i < 3 ? `rank-${i + 1}` : ""}"><div class="tv-podium-name">#${i + 1} &nbsp;${esc(r.title)}</div><div class="tv-podium-pct">%${r.pct}</div></div>`).join("")}
            <div class="tv-telemetry-box">Lider: <strong>${esc(racers[0]?.title || "-")}</strong> • Fark: <strong>+${gap}%</strong></div>
          </div>
        </div>
      </div>`
    };
  }

  if (key === "stars") {
    const totalPages = Math.max(1, Math.ceil(an.weeklyStars.length / 5));
    const slice = an.weeklyStars.slice((subPage % totalPages) * 5, ((subPage % totalPages) + 1) * 5);
    return {
      totalPages, slideMode: "stars", confetti: slice.length > 0, redzone: false, stinger: "HAFTANIN YILDIZLARI",
      html: `<div class="tv-slide-wrap"><div class="tv-stars-stage"><div class="tv-stars-hero"><div class="tv-stars-title">HAFTANIN YILDIZLARI • %100 EKSİKSİZ VERENLER</div><div class="tv-stars-sub">Maşallah! ${an.weeklyStars.length} Talebe</div></div>${slice.length ? `<div class="tv-stars-grid" style="--cols:${Math.min(5, Math.max(3, slice.length))};">${slice.map((st, i) => `<div class="tv-star-card tv-stagger" data-spot="${i}" style="--d:${i * 180}ms;"><div class="tv-star-wreath-box"><div class="tv-star-avatar-inner">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" class="tv-star-avatar" onerror="this.style.display='none';"/>` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div><img src="tv-assets/tv-frame-gold.png" alt="" class="tv-gold-frame-img"/><span class="tv-medal-ribbon">FULL HAFTA</span></div><div class="tv-star-name">${esc(st.name)}</div><div class="tv-star-meta">${esc(st.meta)}</div></div>`).join("")}</div>` : `<div class="tv-center-state"><div class="tv-center-title">Haftanın Yıldızları Hazırlanıyor</div><div class="tv-center-desc">Ders yoklamaları girildikçe %100 eksiksiz veren talebeler burada sahneye çıkacak.</div></div>`}</div></div>`
    };
  }

  if (key === "hadis_gallery") {
    const gal = tvConfig.gallery.length ? tvConfig.gallery : [{ img: "medrese.jpg", caption: "Jhenaidah Farukiye Medresesi • Hayırlı Dersler" }];
    const g = gal[tvGalleryIdx % gal.length]; tvGalleryIdx++;
    return {
      totalPages: 1, slideMode: "normal", confetti: false, redzone: false, stinger: "HADİS-İ ŞERİF",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>HAFTALIK HADİS-İ ŞERİF &amp; MEDRESE ANILARI</span></div><span class="tv-slide-pill">3 Dil</span></div><div class="tv-hg-grid"><div class="tv-panel tv-hadis-card"><div class="tv-hadis-ar">${esc(tvConfig.hadisAr)}</div><div class="tv-hadis-ornament-line">❖ ۞ ❖</div><div class="tv-hadis-tr-box"><div class="tv-hadis-lang">TÜRKÇE MEALİ</div><div class="tv-hadis-tr">${esc(tvConfig.hadisTr)}</div></div><div class="tv-hadis-bn-box"><div class="tv-hadis-lang">বাংলা অর্থ</div><div class="tv-hadis-bn">${esc(tvConfig.hadisBn)}</div></div></div><div class="tv-panel tv-gallery-card"><div class="tv-gallery-photo-wrap"><img src="${esc(g.img)}" class="tv-gallery-img"/><div class="tv-gallery-caption">${esc(g.caption || "Medrese Anıları")}</div></div></div></div></div>`
    };
  }

  if (key === "vocab") {
    const wk = Math.min(4, Math.max(1, Math.ceil(an.bdt.d / 7)));
    const pool = tvConfig.vocabItems.filter(v => Number(v.week || 1) === wk);
    const items = (pool.length ? pool : tvConfig.vocabItems).slice(0, 10);
    const totalPages = Math.max(1, Math.ceil(items.length / 5));
    const page = subPage % totalPages;
    const slice = items.slice(page * 5, (page + 1) * 5);
    return {
      totalPages, slideMode: "normal", confetti: false, redzone: false, stinger: "TÜRKÇE KÖŞESİ",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.vocab}</span><span>HAFTANIN 10 TÜRKÇE KELİMESİ</span></div><span class="tv-slide-pill">${wk}. HAFTA • ${page === 0 ? "1–5" : "6–10"}</span></div><div class="tv-vocab-grid">${slice.map((it, i) => `<div class="tv-vocab-card tv-stagger" data-spot="${i}" style="--d:${i * 120}ms;"><div><span class="tv-vocab-num">#${String(page * 5 + i + 1).padStart(2, "0")}</span><div class="tv-vocab-tr">${esc(it.tr)}</div><div class="tv-vocab-bn">${esc(it.bn)}</div></div>${it.ex ? `<div class="tv-vocab-ex">"${esc(it.ex)}"</div>` : ""}</div>`).join("")}</div></div>`
    };
  }

  if (key === "weekly") {
    const totalPages = Math.max(1, Math.ceil(an.weeklyFlagged.length / 8));
    const slice = an.weeklyFlagged.slice((subPage % totalPages) * 8, ((subPage % totalPages) + 1) * 8);
    if (!slice.length) {
      return {
        totalPages: 1, slideMode: "normal", confetti: true, redzone: false, stinger: "HAFTALIK TAKİP",
        html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.alert}</span><span>BU HAFTA VERMEYENLER • TAKİP PANOSU</span></div><span class="tv-slide-pill">${esc(an.weekRange)}</span></div><div class="tv-center-state"><div class="tv-center-title">MAŞALLAH • BU HAFTA TEMİZ!</div><div class="tv-center-desc">Bu hafta şu ana kadar ders vermeyen talebe kaydı bulunmuyor.</div></div></div>`
      };
    }
    return {
      totalPages, slideMode: "normal", confetti: false, redzone: false, stinger: "HAFTALIK TAKİP",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.alert}</span><span>BU HAFTA VERMEYENLER • TAKİP PANOSU</span></div><span class="tv-slide-pill">${an.weeklyFlagged.length} Talebe • ${esc(an.weekRange)}${totalPages > 1 ? ` • ${(subPage % totalPages) + 1}/${totalPages}` : ""}</span></div><div class="tv-weekly-grid">${slice.map((st, i) => { const b = getBadge(st, true); return `<div class="tv-weekly-row ${b.cls} tv-stagger-left" style="--d:${i * 110}ms;"><div class="tv-weekly-left">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" class="tv-mini-avatar" onerror="this.style.display='none';"/>` : `<div class="tv-mini-avatar">${esc(getInitials(st.name))}</div>`}<div><div class="tv-weekly-name">${esc(st.name)}</div><div class="tv-weekly-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>${st.missedDays && st.missedDays.length ? `<div class="tv-weekly-days">Günler: ${esc(st.missedDays.join(", "))}</div>` : ""}</div></div><span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span></div>`; }).join("")}</div></div>`
    };
  }

  if (key === "redzone") {
    const totalPages = Math.max(1, Math.ceil(an.todayVermeyenler.length / 4));
    const slice = an.todayVermeyenler.slice((subPage % totalPages) * 4, ((subPage % totalPages) + 1) * 4);
    if (!slice.length) {
      if (!an.allGroupsDone && an.waitingGroups.length) {
        return {
          totalPages: 1, slideMode: "redzone", confetti: false, redzone: false, stinger: "KIRMIZI BÖLGE", isRed: true,
          html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:#f87171;"><div class="tv-center-title" style="color:#fecaca;">KIRMIZI BÖLGE • YOKLAMA BEKLENİYOR</div><div class="tv-center-desc">Şu ana kadar ders vermeyen kaydı yok. Aşağıdaki grupların yoklaması bekleniyor:</div><div class="tv-wait-chips">${an.waitingGroups.map(g => `<span class="tv-status-pill is-wait">${esc(g.title)}</span>`).join("")}</div></div></div>`
        };
      }
      return {
        totalPages: 1, slideMode: "stars", confetti: true, redzone: false, stinger: "TAM KADRO",
        html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">ELHAMDÜLİLLAH • BUGÜN TAM KADRO!</div><div class="tv-center-desc">Tüm gruplar dersini eksiksiz verdi, Kırmızı Bölge boş!</div></div></div>`
      };
    }
    const isDramatic = tvConfig.vermediStyle !== "classic";
    const statusPill = an.waitingGroups.length
      ? `${an.todayVermeyenler.length} Talebe • ${an.waitingGroups.length} Grup Bekleniyor`
      : `${an.todayVermeyenler.length} Talebe${totalPages > 1 ? ` • ${(subPage % totalPages) + 1}/${totalPages}` : ""}`;
    return {
      totalPages, slideMode: "redzone", confetti: false, redzone: isDramatic, stinger: "DİKKAT • KIRMIZI BÖLGE", isRed: true,
      html: `<div class="tv-slide-wrap"><div class="tv-redzone-wrap ${isDramatic ? "style-dramatic" : "style-classic"}"><div class="tv-slide-head"><div class="tv-slide-title" style="color:#fecaca;"><span class="tv-title-ico is-red">${ICONS.bolt}</span><span>KIRMIZI BÖLGE • BUGÜN DERS VERMEYENLER</span></div><span class="tv-slide-pill" style="border-color:#f87171;color:#fecaca;">${esc(statusPill)}</span></div><div class="tv-redzone-cards" style="--cols:${Math.min(4, Math.max(2, slice.length))};">${slice.map(st => { const b = getBadge(st, false); return `<div class="tv-wanted-card ${b.emg ? "is-emergency-card" : ""}">${isDramatic ? `<div class="tv-wanted-stamp">ARANIYOR</div>` : ""}<div class="tv-wanted-photo-box"><div class="tv-wanted-photo-inner">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" class="tv-wanted-photo"/>` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div></div><div class="tv-wanted-name">${esc(st.name)}</div><div class="tv-wanted-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div><span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span></div>`; }).join("")}</div></div></div>`
    };
  }

  if (key === "manevi") {
    const m = an.manevi;
    return {
      totalPages: 1, slideMode: "normal", confetti: false, redzone: false, stinger: "MANEVİ PROGRAM",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.mic}</span><span>HAFTALIK MANEVİ PROGRAM</span></div><span class="tv-slide-pill">${m.weekNo}. HAFTA</span></div><div class="tv-manevi-layout"><div class="tv-panel tv-manevi-hero"><div class="tv-manevi-kicker">MANEVİ SOHBET</div><div class="tv-manevi-mevzu">${esc(m.mevzu)}</div><div class="tv-manevi-speaker">Görevli Hoca: ${esc(m.sohbetHoca)}</div></div><div class="tv-manevi-duties"><div class="tv-panel tv-manevi-duty-card"><div class="tv-duty-lbl">SALI • AŞIR-I ŞERİF</div><div class="tv-duty-person">${esc(m.saliHoca)}</div></div><div class="tv-panel tv-manevi-duty-card is-highlight"><div class="tv-duty-lbl">PERŞEMBE • KASİDE-İ BÜRDE</div><div class="tv-duty-person">${esc(m.burdeHoca)}</div></div><div class="tv-panel tv-manevi-duty-card"><div class="tv-duty-lbl">CUMA • AŞIR-I ŞERİF</div><div class="tv-duty-person">${esc(m.cumaStudent)}</div><div class="tv-duty-sub">${esc(m.cumaGroup)}</div></div></div></div></div>`
    };
  }

  return {
    totalPages: 1, slideMode: "stars", confetti: true, redzone: false, isVideo: true, stinger: "ÖZEL YAYIN",
    html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(tvConfig.specialVideoTitle)}</span></div></div><div class="tv-video-shell"><div class="tv-video-frame"><video id="tvSpecialVideoEl" class="tv-video-el" src="${esc(tvConfig.specialVideoUrl)}" autoplay playsinline ${tvConfig.specialVideoMuted ? "muted" : ""}></video></div></div></div>`
  };
}

function applyThemeAttributes() {
  const th = normalizeSignatureTheme(tvConfig.theme);
  tvConfig.theme = th;
  document.body.setAttribute("data-tv-theme", th);
  document.body.setAttribute("data-tv-anim", tvConfig.animMode === "sabit" ? "sabit" : "acik");
  if (fx.theme !== th) initThemeParticles(th);
  if ($("tvThemeTag")) $("tvThemeTag").textContent = THEME_LABELS[th] || "Gece / Kandil";
}

function updateHeaderClockAndTicker(an) {
  const bdt = getBdtNow();
  if ($("tvDateDisplay")) $("tvDateDisplay").textContent = bdt.dateText;
  if ($("tvClockDisplay")) $("tvClockDisplay").textContent = `${bdt.hh}:${bdt.mm}`;
  updateProgramAndNamazStrip();
  if (an) {
    const line = `${tvConfig.tickerText ? `${tvConfig.tickerText}   •   ` : ""}Manevi Sohbet: ${an.manevi.mevzu} (${an.manevi.sohbetHoca})`;
    const tr = $("tvTickerTrack");
    if (tr && tr.dataset.last !== line) { tr.dataset.last = line; tr.textContent = line; }
  }
}

function startSpotlightWalk() {
  clearInterval(tvSpotlightTimer);
  const cards = Array.from(document.querySelectorAll("[data-spot]"));
  if (cards.length < 2 || tvConfig.animMode === "sabit") return;
  let idx = 0;
  cards[0].classList.add("is-spotlight");
  tvSpotlightTimer = setInterval(() => {
    cards.forEach(c => c.classList.remove("is-spotlight"));
    idx = (idx + 1) % cards.length;
    cards[idx].classList.add("is-spotlight");
  }, 2000);
}

function showCurrentSlide(resetSub = true, useStinger = true) {
  clearTimeout(tvSlideTimer); clearTimeout(tvSubPageTimer);
  const an = computeAllTvAnalytics();
  tvSlides = buildActiveSlidesList(an);
  if (tvSlideIdx >= tvSlides.length) tvSlideIdx = 0;
  if (resetSub) tvSubPage = 0;
  const key = tvSlides[tvSlideIdx];
  const rendered = renderSlideHtml(key, an, tvSubPage);

  const commitStage = () => {
    applyThemeAttributes();
    updateHeaderClockAndTicker(an);
    if ($("tvSlideCounter")) $("tvSlideCounter").textContent = `${tvSlideIdx + 1}/${tvSlides.length}`;
    if ($("tvSlideDots")) $("tvSlideDots").innerHTML = tvSlides.map((_, i) => `<span class="tv-dot ${i === tvSlideIdx ? "active" : ""}"></span>`).join("");
    document.body.setAttribute("data-slide-mode", rendered.slideMode || "normal");
    if ($("tvStage")) $("tvStage").innerHTML = rendered.html;
    fx.confetti = Boolean(rendered.confetti);
    fx.redzone = Boolean(rendered.redzone);
    fx.bolts = [];
    if (fx.redzone) fx.nextBoltMs = performance.now() + 360;
    startSpotlightWalk();
    fitTvCanvas();
  };

  if (useStinger) playStinger(rendered.stinger, rendered.isRed, commitStage);
  else commitStage();

  const dur = rendered.isVideo ? 32000 : (tvConfig.slideSec || 16) * 1000;
  tvCurrentDurationMs = dur; tvSlideStartMs = Date.now();
  cancelAnimationFrame(tvProgressRaf);
  const tick = () => {
    if (!tvPaused && $("tvProgressFill")) $("tvProgressFill").style.width = `${Math.min(100, ((Date.now() - tvSlideStartMs) / dur) * 100)}%`;
    tvProgressRaf = requestAnimationFrame(tick);
  };
  tvProgressRaf = requestAnimationFrame(tick);

  if (!tvPaused) {
    if (rendered.totalPages > 1 && tvSubPage + 1 < rendered.totalPages) tvSubPageTimer = setTimeout(() => { tvSubPage++; showCurrentSlide(false, false); }, dur);
    else tvSlideTimer = setTimeout(() => { tvSlideIdx = (tvSlideIdx + 1) % tvSlides.length; showCurrentSlide(true, true); }, dur);
  }
}

function checkAccessKeyLock() {
  if (IS_DEMO_MODE) { tvUnlocked = true; return true; }
  const req = String(tvConfig.accessKey || "").trim();
  if (!req) { tvUnlocked = true; return true; }
  const uk = (new URLSearchParams(window.location.search).get("k") || "").trim();
  let sk = ""; try { sk = localStorage.getItem("farukiye_tv_key_v1") || ""; } catch (_) {}
  if (uk === req || sk === req) { try { localStorage.setItem("farukiye_tv_key_v1", req); } catch (_) {} tvUnlocked = true; $("tvLockOverlay")?.classList.add("hidden"); return true; }
  $("tvLockOverlay")?.classList.remove("hidden"); return false;
}

async function refreshLoop(isFirst = false, checkBreaking = false) {
  const badge = $("tvLiveBadge");
  try {
    await fetchLiveTvData();
    if (badge) { badge.innerHTML = IS_DEMO_MODE ? '<i class="tv-live-dot"></i> DEMO' : '<i class="tv-live-dot"></i> CANLI'; badge.classList.remove("is-offline"); }
    if (!checkAccessKeyLock()) return;
    const an = computeAllTvAnalytics();
    const nowDone = new Set(an.groupStatuses.filter(g => !g.waiting).map(g => g.id));
    if (checkBreaking && !isFirst) {
      nowDone.forEach(gid => {
        if (!lastDoneGroupSet.has(gid)) {
          const g = an.groupStatuses.find(x => x.id === gid);
          if (g) showBreakingNews(`${g.title} Grubu yoklamasını kaydetti (${g.vermedi === 0 ? "Tam Kadro!" : `${g.vermedi} Vermedi`})`, g.vermedi === 0);
        }
      });
    }
    lastDoneGroupSet = nowDone;
    if (isFirst) { showCurrentSlide(true, false); connectRealtimeSocket(); }
    else { applyThemeAttributes(); updateHeaderClockAndTicker(an); }
  } catch (err) {
    if (badge) { badge.innerHTML = '<i class="tv-live-dot"></i> BEKLENİYOR'; badge.classList.add("is-offline"); }
    if (isFirst && $("tvStage")) {
      $("tvStage").innerHTML = `<div class="tv-center-state"><div class="tv-center-title">Bağlantı Bekleniyor</div><div class="tv-center-desc">${esc(err.message || err)}</div></div>`;
      setTimeout(() => void refreshLoop(true), 15000);
    }
  }
}

if (IS_DEMO_MODE && $("tvDemoBar")) {
  $("tvDemoBar").classList.remove("hidden");
  $("demoThemeSel")?.addEventListener("change", e => { tvConfig.theme = normalizeSignatureTheme(e.target.value); applyThemeAttributes(); });
  $("demoRaceToggleBtn")?.addEventListener("click", () => { tvConfig.raceMode = tvConfig.raceMode === "f1" ? "motogp" : "f1"; tvSlideIdx = Math.max(0, tvSlides.indexOf("race")); showCurrentSlide(true, true); });
  $("demoRedToggleBtn")?.addEventListener("click", () => { tvSlideIdx = Math.max(0, tvSlides.indexOf("redzone")); showCurrentSlide(true, true); });
  $("demoVocabToggleBtn")?.addEventListener("click", () => { tvSlideIdx = Math.max(0, tvSlides.indexOf("vocab")); showCurrentSlide(true, true); });
  $("demoBreakingBtn")?.addEventListener("click", () => showBreakingNews("Agus He Grubu yoklamasını kaydetti (Tam Kadro!)", true));
  $("demoStrikeBtn")?.addEventListener("click", () => { tvSlideIdx = Math.max(0, tvSlides.indexOf("redzone")); showCurrentSlide(true, true); setTimeout(() => triggerFractalLightning(true), 320); });
}

$("tvPrevSlideBtn")?.addEventListener("click", () => { tvSlideIdx = (tvSlideIdx - 1 + tvSlides.length) % tvSlides.length; showCurrentSlide(true, true); });
$("tvNextSlideBtn")?.addEventListener("click", () => { tvSlideIdx = (tvSlideIdx + 1) % tvSlides.length; showCurrentSlide(true, true); });
$("tvPauseBtn")?.addEventListener("click", () => { tvPaused = !tvPaused; if ($("tvPauseBtn")) $("tvPauseBtn").textContent = tvPaused ? "▶" : "⏸"; if (!tvPaused) showCurrentSlide(false, false); });
$("tvFsBtn")?.addEventListener("click", () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (_) {} });
$("tvKeySubmitBtn")?.addEventListener("click", () => {
  const v = ($("tvKeyInput")?.value || "").trim();
  if (v === tvConfig.accessKey) { try { localStorage.setItem("farukiye_tv_key_v1", v); } catch (_) {} tvUnlocked = true; $("tvLockOverlay")?.classList.add("hidden"); showCurrentSlide(true, false); }
  else if ($("tvLockError")) { $("tvLockError").textContent = "Hatalı erişim anahtarı!"; $("tvLockError").classList.remove("hidden"); }
});

document.addEventListener("keydown", e => {
  if (!tvUnlocked) return;
  if (e.key === "ArrowRight") $("tvNextSlideBtn")?.click();
  else if (e.key === "ArrowLeft") $("tvPrevSlideBtn")?.click();
  else if (e.key === " ") { e.preventDefault(); $("tvPauseBtn")?.click(); }
});

setInterval(() => updateHeaderClockAndTicker(null), 1000);
setInterval(() => { if (tvUnlocked && !IS_DEMO_MODE) void refreshLoop(false, true); }, 45000);
window.addEventListener("DOMContentLoaded", () => { fitTvCanvas(); startAmbientCanvasLoop(); updateHeaderClockAndTicker(null); void refreshLoop(true); });
