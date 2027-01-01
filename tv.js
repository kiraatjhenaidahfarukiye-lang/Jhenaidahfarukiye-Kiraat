// ============================================================================
// JHENAİDAH FARUKİYE • CINEMA BROADCAST HUD STUDIO MOTORU (tv.js?v=ist106)
// - 7 Tema + Opsi A Header Ornameni (Kartlara 0% Temas) + Auto-Tema Pola A/B
// - 6 Yarış Modu (F1, MotoGP, Uzay Roket, Hızlı Tren, At Yarışı, Boğaz)
//   + Pilot Fotoğrafı ("Sadece Setor Edenler Pilot Olur!" • 2.5s/3s Dönüşüm) + Komik Balonlar
// - 5 Vermeyen Konsepti × 2 Sesi (TR -> EN MOST WANTED)
//   + Sayfa 1 Piramit (#1-8) • Sayfa 2+ Devam Eden Sıra (#9+, 4x2 veya 1-4 Büyük Satır) + Opsi 1 Damga
// - 10 Yıldız (215px Çelenk), 10 Türkçe Kelime (44px Ortalanmış), Bu Hafta 8 Kişi (Tam Ekran 4 Satır)
// - Cuma Aşır-ı Şerif Round-Robin Sync + hadith_schedules Aylık Rotasyon + Galeri 5s Slideshow
// ============================================================================
let TV_SUPABASE_URL = "";
let TV_SUPABASE_ANON_KEY = "";

const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const SHORT_DAYS_TR = ["Paz", "Pzt", "Sal", "Çar", "Prş", "Cum", "Cmt"];
const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MANEVI_EPOCH_MONDAY_ISO = "2026-07-20";
const THEME_LABELS = {
  gece: "Gece / Kandil", kis: "Kış / Kar", yayla: "Sisli Yayla",
  yaz: "Yaz & Çınar", gunesli: "Güneşli", ilkbahar: "İlkbahar / Bahar", cuma: "Cuma Mübarek"
};
const HOURLY_CYCLE_THEMES = ["gunesli", "ilkbahar", "yaz", "yayla", "kis"];
const DAILY_CYCLE_THEMES = { 1: "gunesli", 2: "ilkbahar", 3: "yaz", 4: "yayla", 5: "cuma", 6: "kis", 0: "gece" };

const RACE_MODES = ["f1", "motogp", "rocket", "train", "horse", "boat"];
const RACE_META = {
  f1:     { title: "HAFTALIK GRUP YARIŞI • FORMULA 1",    stinger: "FORMULA 1 • PİST",  finish: "100% FİNİŞ",    vehCls: "" },
  motogp: { title: "HAFTALIK GRUP YARIŞI • MOTOGP",       stinger: "MOTOGP • PİST",     finish: "100% FİNİŞ",    vehCls: "is-moto" },
  rocket: { title: "HAFTALIK GRUP YARIŞI • UZAY YARIŞI",  stinger: "UZAY YARIŞI",       finish: "100% AY KAPISI", vehCls: "is-rocket" },
  train:  { title: "HAFTALIK GRUP YARIŞI • HIZLI TREN",   stinger: "HIZLI TREN",        finish: "100% İSTASYON", vehCls: "is-train" },
  horse:  { title: "HAFTALIK GRUP YARIŞI • AT YARIŞI",    stinger: "OSMANLI SÜVARİLERİ", finish: "100% ZAFER",   vehCls: "is-horse" },
  boat:   { title: "HAFTALIK GRUP YARIŞI • BOĞAZ YARIŞI", stinger: "BOĞAZ YARIŞI",      finish: "100% ŞAMANDIRA", vehCls: "is-boat" }
};

const RED_CONCEPTS = ["storm", "radar", "dossier", "lava", "pitstop"];
const ALL_RED_CONCEPTS_52 = ["storm", "radar", "dossier", "lava", "pitstop", "classic"];
const RED_CONCEPT_META = {
  storm:   { s1Title: "KIRMIZI BÖLGE",       s1Stamp: "ARANIYOR", s2Title: "RED ZONE • MOST WANTED",      s2Stamp: "MOST WANTED",   stinger1: "DİKKAT • KIRMIZI BÖLGE", stinger2: "RED ZONE • MOST WANTED" },
  radar:   { s1Title: "KOD KIRMIZI • RADAR", s1Stamp: "RADARDA",  s2Title: "CODE RED • MOST WANTED",      s2Stamp: "MOST WANTED",   stinger1: "RADAR TAKİBİ",           stinger2: "CODE RED • MOST WANTED" },
  dossier: { s1Title: "GİZLİ DOSYA",         s1Stamp: "ARANIYOR", s2Title: "TOP SECRET • MOST WANTED",    s2Stamp: "MOST WANTED",   stinger1: "GİZLİ DOSYA",            stinger2: "TOP SECRET CASE" },
  lava:    { s1Title: "ATEŞ HATTI",          s1Stamp: "KRİTİK",   s2Title: "DANGER ZONE • HOT SEAT",      s2Stamp: "HOT SEAT",      stinger1: "ATEŞ HATTI",             stinger2: "HOT SEAT ALERT" },
  pitstop: { s1Title: "PİT STOP • TELAFİ",   s1Stamp: "PİT STOP", s2Title: "PENALTY BOX • BACK ON TRACK", s2Stamp: "BACK ON TRACK", stinger1: "PİT STOP",               stinger2: "PENALTY BOX" },
  classic: { s1Title: "BUGÜN DERS VERMEYENLER", s1Stamp: "",      s2Title: "GÜNLÜK TAKİP LİSTESİ",         s2Stamp: "",              stinger1: "GÜNLÜK TAKİP",           stinger2: "GÜNLÜK TAKİP" }
};
const DEFAULT_SLIDE_ORDER = ["today", "morning", "weekly_arena", "monthly_recap", "race", "stars", "streak", "hijri", "hadis", "gallery", "vocab", "weekly", "redzone", "manevi", "video"];

const WEEKDAY_MADRASAH_NAMAZ = [
  { name: "Sabah Namazı", time: "05:30", end: "06:10" },
  { name: "Öğlen Namazı", time: "13:50", end: "14:10" },
  { name: "İkindi Namazı", time: "16:15", end: "16:35" },
  { name: "Akşam Namazı", time: "17:35", end: "17:55" },
  { name: "Yatsı Namazı", time: "19:55", end: "20:35" }
];
const WEEKDAY_GENERIC_DERS_SLOTS = [
  { start: "06:10", end: "07:25" }, { start: "08:20", end: "09:50" },
  { start: "10:20", end: "10:50" }, { start: "10:50", end: "12:20" },
  { start: "14:55", end: "15:40" }, { start: "15:40", end: "16:15" },
  { start: "16:35", end: "17:05" }, { start: "18:15", end: "19:55" }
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
  if (k === "ilkbahar" || k === "bahar") return "ilkbahar";
  if (k === "cuma" || k === "cuma_mubarek") return "cuma";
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
  autoThemePattern: "A",
  redConcept: "rotate",
  redRepeatMode: "A",
  animMode: "acik",
  slideSec: 16,
  raceMode: "rotate",
  vermediStyle: "dramatic",
  guestMode: false,
  hijriOffset: 0,
  hadisStyle: "auto",
  s1HudMode: "hud",
  soundChime: true,
  morningEnabled: true,
  morningStart: "05:30",
  morningEnd: "11:45",
  sleepEnabled: true,
  sleepStart: "21:45",
  sleepEnd: "04:45",
  namazScreenEnabled: true,
  specialNotice: null,
  remoteCmd: null,
  morningTaps: null,
  freedToday: null,
  juzMilestones: [],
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
    today: true, morning: true, weekly_arena: true, monthly_recap: true, race: true, stars: true, streak: true, hijri: true, hadis: true, gallery: true,
    vocab: true, weekly: true, redzone: true, manevi: true, video: true
  }
};

const RACER_STYLE = [
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#f0c257", hue: "0deg" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#10b981", hue: "120deg" },
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#38bdf8", hue: "200deg" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#f43f5e", hue: "320deg" },
  { f1: "tv-assets/tv-f1-navy.png",   moto: "tv-assets/tv-motogp-navy.png",    accent: "#a855f7", hue: "265deg" },
  { f1: "tv-assets/tv-f1-silver.png", moto: "tv-assets/tv-motogp-emerald.png", accent: "#fb923c", hue: "35deg" }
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
let tvGroups = [], tvStudents = [], tvHzStudents = [], tvHolidays = [], tvLogs = [], tvHzLogs = [], tvManeviPlans = [], tvHadithScheds = [];
let tvManeviCfg = { saliHocas: ["İsrafil Bhuyya He", "Ahmet Şerif He"], burdeHocas: ["Agus Arya He", "Abdul Rasyid He"], saliOffset: 0, burdeOffset: 0, cumaOffset: 0 };

let tvUnlocked = false, tvSlides = [], tvSlideIdx = 0, tvSubPage = 0, tvGalleryIdx = 0, tvPaused = false;
let tvTourCount = 0, tvActiveConceptKey = "storm", tvActiveRaceMode = "f1";
let tvGalleryInterval = null, tvPilotInterval = null, tvPilotTick = 0, tvLastRaceList = [];
let tvSlideTimer = null, tvSubPageTimer = null, tvProgressRaf = null, tvSpotlightTimer = null;
let tvSlideStartMs = 0, tvCurrentDurationMs = 16000, tvBreakingTimer = null;
let lastDoneGroupSet = new Set(), rtSocket = null, rtRetryTimer = null, rtHeartbeatTimer = null;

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
    if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
    return { decl, eqt };
  }
  function angleTime(angle, frac, ccw) {
    const { decl, eqt } = sunPos(jd + frac);
    const noon = 12.0 - eqt;
    const cosH = Math.max(-1, Math.min(1, (-Math.sin(angle * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) / (Math.cos(lat * rad) * Math.cos(decl * rad))));
    return (ccw ? noon - (Math.acos(cosH) * deg) / 15.0 : noon + (Math.acos(cosH) * deg) / 15.0) + (tz - lon / 15.0);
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
// 60FPS CANVAS
// ============================================================================
const fx = {
  theme: "gece", concept: "storm", confetti: false, redzone: false,
  particles: [], fogBanks: [], rainDrops: [], embers: [], confBits: [], shootingStars: [], bolts: [],
  flashAlpha: 0, flashX: 960, nextBoltMs: 0, nextMeteorMs: 0
};

function subdivideBolt(x1, y1, x2, y2, disp, depth) {
  if (depth <= 0) return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * disp;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * disp * 0.28;
  const l = subdivideBolt(x1, y1, mx, my, disp * 0.54, depth - 1);
  const r = subdivideBolt(mx, my, x2, y2, disp * 0.54, depth - 1);
  l.pop(); return l.concat(r);
}

function triggerFractalLightning() {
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
  fx.bolts.push({ mainPts, branches, born: performance.now(), life: 520, doubleAt: 140 + Math.random() * 70 });
  fx.flashAlpha = 0.42; fx.flashX = sx;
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
  } else if (fx.theme === "ilkbahar") {
    const petalColors = ["#fbcfe8", "#f9a8d4", "#fff1f2", "#fde047"];
    for (let i = 0; i < 36; i++) {
      list.push({ isLeaf: true, x: 1100 + Math.random() * 900, y: Math.random() * 1080, r: 7 + Math.random() * 7, vx: -(1.0 + Math.random() * 1.2), vy: 0.8 + Math.random() * 1.0, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.05, tilt: Math.random() * 6.28, vtilt: 0.03, phase: Math.random() * 6.28, alpha: 0.78, color: petalColors[i % petalColors.length] });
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
  fx.rainDrops = Array.from({ length: 36 }, () => ({ x: Math.random() * 1920, y: Math.random() * 1080, len: 20 + Math.random() * 28, vy: 5.0 + Math.random() * 4.0 }));
  fx.embers = Array.from({ length: 36 }, () => ({ x: Math.random() * 1920, y: 200 + Math.random() * 880, r: 2 + Math.random() * 4.2, vy: -(1.2 + Math.random() * 2.2), vx: (Math.random() - 0.5) * 1.4, phase: Math.random() * 6.28 }));
  fx.confBits = Array.from({ length: 64 }, (_, i) => ({ x: Math.random() * 1920, y: -Math.random() * 900, w: 9, h: 14, vy: 2.4 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 1.4, rot: Math.random() * 6.28, vrot: 0.08, color: ["#fff0b8", "#f0c257", "#34d399", "#fbbf24"][i % 4] }));
}

function startAmbientCanvasLoop() {
  const canvas = $("tvAmbientCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  initThemeParticles(tvConfig.theme);

  let _lastAmb73 = 0;
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (now - _lastAmb73 < 48) return;
    _lastAmb73 = now;
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    ctx.clearRect(0, 0, 1920, 1080);
    const _sm75 = document.body.getAttribute("data-slide-mode") || "";
    if ((typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) || tvConfig.animMode === "sabit" || _sm75 === "ders" || _sm75 === "hafta_sonu" || _sm75 === "holiday" || _sm75 === "vocab" || _sm75 === "vocab_quiz" || _sm75 === "dense") return;

    if (fx.redzone) {
      const c = fx.concept;
      if (c === "storm") {
        if (now > fx.nextBoltMs) { triggerFractalLightning(); fx.nextBoltMs = now + 2600 + Math.random() * 3200; }
        if (fx.flashAlpha > 0.01) {
          const g = ctx.createRadialGradient(fx.flashX, 120, 20, fx.flashX, 340, 880);
          g.addColorStop(0, `rgba(255,210,200,${fx.flashAlpha.toFixed(3)})`); g.addColorStop(1, "rgba(220,38,38,0)");
          ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); fx.flashAlpha *= 0.84;
        }
        ctx.strokeStyle = "rgba(254,202,202,0.22)"; ctx.lineWidth = 1.6;
        for (const rd of fx.rainDrops) { rd.y += rd.vy; if (rd.y > 1090) { rd.y = -30; rd.x = Math.random() * 1920; } ctx.beginPath(); ctx.moveTo(rd.x, rd.y); ctx.lineTo(rd.x - 1.8, rd.y + rd.len); ctx.stroke(); }
        for (let i = fx.bolts.length - 1; i >= 0; i--) {
          const b = fx.bolts[i], age = now - b.born;
          if (age > b.life) { fx.bolts.splice(i, 1); continue; }
          let alpha = 1 - age / b.life;
          if (age > 75 && age < b.doubleAt) alpha *= 0.22; else if (age >= b.doubleAt && age < b.doubleAt + 80) alpha = 0.95;
          drawBoltPath(ctx, b.mainPts, 3.0, "#f87171", alpha);
          for (const br of b.branches) drawBoltPath(ctx, br.pts, br.width, "#f87171", alpha * 0.78);
        }
      } else if (c === "radar") {
        const ang = (now * 0.0014) % (Math.PI * 2);
        ctx.save(); ctx.translate(960, 460);
        ctx.strokeStyle = "rgba(251, 113, 133, 0.22)"; ctx.lineWidth = 2;
        [180, 360, 540].forEach(rad => { ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke(); });
        ctx.rotate(ang);
        const grad = ctx.createLinearGradient(0, 0, 560, 0);
        grad.addColorStop(0, "rgba(244,63,94,0.34)"); grad.addColorStop(1, "rgba(244,63,94,0)");
        ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 560, -0.24, 0.08); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (c === "lava") {
        for (const em of fx.embers) {
          em.phase += 0.04; em.y += em.vy; em.x += em.vx + Math.sin(em.phase) * 0.6;
          if (em.y < 140) { em.y = 1090; em.x = Math.random() * 1920; }
          ctx.fillStyle = `rgba(251, 146, 60, ${(0.45 + 0.45 * Math.sin(em.phase)).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      return;
    }

    const curSlideMode59 = document.body.getAttribute("data-slide-mode") || "normal";
    if (curSlideMode59 === "hijri") {
      if (now > fx.nextMeteorMs) { fx.shootingStars.push({ x: 420 + Math.random() * 1350, y: 120 + Math.random() * 210, vx: -11 - Math.random() * 5, vy: 4.5 + Math.random() * 3, life: 1.0 }); fx.nextMeteorMs = now + 5200 + Math.random() * 6000; }
      for (let m = fx.shootingStars.length - 1; m >= 0; m--) { const s = fx.shootingStars[m]; s.x += s.vx; s.y += s.vy; s.life -= 0.024; if (s.life <= 0) { fx.shootingStars.splice(m, 1); continue; } ctx.strokeStyle = `rgba(255, 248, 220, ${s.life.toFixed(2)})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 7, s.y - s.vy * 7); ctx.stroke(); }
      for (const p of fx.particles) { p.phase += 0.026; ctx.fillStyle = `rgba(224, 242, 254, ${(0.25 + 0.55 * Math.abs(Math.sin(p.phase))).toFixed(2)})`; ctx.beginPath(); ctx.arc(p.x % 1920, p.y % 1040, Math.min(2.4, Math.max(1.1, p.r * 0.35)), 0, Math.PI * 2); ctx.fill(); }
    } else if (curSlideMode59 === "stars") {
      for (const p of fx.particles) { p.phase += 0.025; p.y -= 0.45; if (p.y < 110) { p.y = 1040; p.x = Math.random() * 1920; } ctx.fillStyle = `rgba(254, 240, 138, ${(0.22 + 0.48 * Math.abs(Math.sin(p.phase))).toFixed(2)})`; ctx.beginPath(); ctx.arc(p.x % 1920, p.y, Math.min(3.2, Math.max(1.4, p.r * 0.32)), 0, Math.PI * 2); ctx.fill(); }
    } else if (curSlideMode59 !== "race" && curSlideMode59 !== "morning" && curSlideMode59 !== "ders" && curSlideMode59 !== "holiday" && curSlideMode59 !== "vocab" && curSlideMode59 !== "vocab_quiz") {
      const th = fx.theme;
      if (th === "kis") {
        const wind = Math.sin(now * 0.0005) * 0.9;
        for (const p of fx.particles) { p.phase += 0.022; p.y += p.vy; p.x += p.vx + wind * (p.layer + 1) * 0.4 + Math.sin(p.phase) * 0.5; if (p.y > 1100 || p.x < -30) { p.y = -18; p.x = Math.random() * 2060; } ctx.fillStyle = `rgba(240, 249, 255, ${p.alpha})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      } else if (th === "yaz" || th === "ilkbahar") {
        for (const p of fx.particles) {
          p.phase += 0.025; p.x += p.vx + Math.sin(p.phase) * 1.15; p.y += p.vy + Math.cos(p.phase * 0.8) * 0.4; p.rot += p.vrot; p.tilt += p.vtilt;
          if (p.y > 1110 || p.x < -40) { p.x = 1620 + Math.random() * 340; p.y = 40 + Math.random() * 120; }
          drawCinarLeaf(ctx, p.x, p.y, p.r, p.rot, p.tilt, p.color, p.alpha);
        }
      } else if (th === "yayla") {
        for (const fb of fx.fogBanks) { fb.x += fb.vx; if (fb.x > 2240) fb.x = -340; if (fb.x < -360) fb.x = 2220; ctx.save(); ctx.translate(fb.x, fb.y); ctx.scale(1, fb.ry / fb.rx); const fg = ctx.createRadialGradient(0, 0, 10, 0, 0, fb.rx); fg.addColorStop(0, `rgba(204, 251, 241, ${fb.alpha})`); fg.addColorStop(1, "rgba(153, 246, 228, 0)"); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, fb.rx, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        for (const p of fx.particles) { p.phase += 0.015; p.x += p.vx; p.y += Math.sin(p.phase) * 0.3; if (p.x < -20) { p.x = 1940; p.y = Math.random() * 1080; } ctx.fillStyle = `rgba(204, 251, 241, ${p.alpha})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      } else if (th === "gunesli") {
        for (const p of fx.particles) { p.phase += 0.018; p.x += p.vx; p.y += p.vy + Math.sin(p.phase) * 0.35; if (p.x < -30 || p.y > 1100) { p.x = 1400 + Math.random() * 580; p.y = 40 + Math.random() * 140; } ctx.fillStyle = `rgba(255, 251, 235, ${(p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4))).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      } else {
        if (now > fx.nextMeteorMs) { fx.shootingStars.push({ x: 420 + Math.random() * 1350, y: 120 + Math.random() * 190, vx: -11 - Math.random() * 5, vy: 4.5 + Math.random() * 3, life: 1.0 }); fx.nextMeteorMs = now + 7500 + Math.random() * 8000; }
        for (let m = fx.shootingStars.length - 1; m >= 0; m--) { const s = fx.shootingStars[m]; s.x += s.vx; s.y += s.vy; s.life -= 0.025; if (s.life <= 0) { fx.shootingStars.splice(m, 1); continue; } ctx.strokeStyle = `rgba(255, 248, 220, ${s.life.toFixed(2)})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 7, s.y - s.vy * 7); ctx.stroke(); }
        for (const p of fx.particles) { p.phase += 0.025; if (!p.isStar) { p.y += p.vy; p.x += Math.sin(p.phase) * 0.4; if (p.y < -20) { p.y = 1095; p.x = Math.random() * 1920; } } ctx.fillStyle = `rgba(255, 242, 194, ${(p.alpha * (0.4 + 0.6 * Math.abs(Math.sin(p.phase)))).toFixed(2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      }
    }

    if (fx.confetti) {
      for (const c of fx.confBits) { c.y += c.vy; c.x += c.vx; c.rot += c.vrot; if (c.y > 1100) { c.y = -20; c.x = Math.random() * 1920; } ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore(); }
    }
  };
  requestAnimationFrame(loop);
}

// ============================================================================
// YARDIMCILAR, DERS/NAMAZ ŞERİDİ & AYLIK HADİS
// ============================================================================
function esc(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function isTvHadisImage105(t) { const s = String(t || "").trim(); return s.startsWith("img:data:image/") || s.startsWith("img:https://") || s.startsWith("img:http://"); }
function getBdtNow() {
  const bdt = new Date(Date.now() + 6 * 60 * 60 * 1000);
  const y = bdt.getUTCFullYear(), m = bdt.getUTCMonth(), d = bdt.getUTCDate(), dow = bdt.getUTCDay();
  const hh = String(bdt.getUTCHours()).padStart(2, "0"), mm = String(bdt.getUTCMinutes()).padStart(2, "0");
  return { iso: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, ym: `${y}-${String(m + 1).padStart(2, "0")}`, y, m, d, dow, hh, mm, mins: bdt.getUTCHours() * 60 + bdt.getUTCMinutes(), secs: bdt.getUTCHours() * 3600 + bdt.getUTCMinutes() * 60 + bdt.getUTCSeconds(), dateText: `${d} ${MONTHS_TR[m]} ${y} • ${DAYS_TR[dow]}` };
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
function shortFirstName(raw) { const p = formatName(raw).split(" "); return p[0].length > 10 ? p[0].slice(0, 9) + "." : p[0]; }
function getInitials(name) { const p = formatName(name).split(" ").filter(Boolean); return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase(); }
function formatShortDateRange(s, e) { const d1 = parseISO(s), d2 = parseISO(e); return d1.getUTCMonth() === d2.getUTCMonth() ? `${d1.getUTCDate()}–${d2.getUTCDate()} ${MONTHS_TR[d1.getUTCMonth()]}` : `${d1.getUTCDate()} ${MONTHS_TR[d1.getUTCMonth()]} – ${d2.getUTCDate()} ${MONTHS_TR[d2.getUTCMonth()]}`; }
function parseHhMmToSec(hhmm) { const parts = String(hhmm || "00:00").split(":").map(Number); const h = parts[0] || 0, m = parts[1] || 0, s = parts[2] || 0; return (isNaN(h) ? 0 : h) * 3600 + (isNaN(m) ? 0 : m) * 60 + (isNaN(s) ? 0 : s); }
function fmtSec(sec) { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
function fmtSecHhMm(sec) { const m = ((Math.floor(sec / 60) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }

function resolveMonthlyHadithForToday(bdt) {
  const list = tvHadithScheds.filter(x => x.monthYm === bdt.ym && x.text).sort((a, b) => a.weekNo - b.weekNo);
  if (list.length) {
    const wk = Math.ceil(bdt.d / 7);
    let picked = list[0], badge = `۞ ${MONTHS_TR[bdt.m]} • ${wk}. Hafta ۞`;
    if (wk <= list.length) picked = list[wk - 1];
    else { const idx = (bdt.d - 1) % list.length; picked = list[idx]; badge = `۞ ${MONTHS_TR[bdt.m]} • 5. Hafta (${idx + 1}/${list.length}) ۞`; }
    return { text: picked.text, badge };
  }
  return { text: tvConfig.hadisAr, badge: "۞ Haftalık Hadis-i Şerif ۞" };
}

function showBreakingNews(msg, isConfetti = false) {
  const el = $("tvBreakingBanner"), txt = $("tvBreakingText");
  if (!el || !txt) return;
  txt.textContent = msg; el.classList.remove("hidden");
  if (isConfetti) fx.confetti = true;
  clearTimeout(tvBreakingTimer);
  tvBreakingTimer = setTimeout(() => { el.classList.add("hidden"); }, 6500);
}

let _stingerMidTimer93 = null, _stingerEndTimer93 = null;
function playStinger(label, isRed = false, onMidpoint = null) {
  clearTimeout(_stingerMidTimer93);
  clearTimeout(_stingerEndTimer93);
  const ov = $("tvStingerOverlay"), lbl = $("tvStingerLabel");
  if (!ov || tvConfig.animMode === "sabit") { if (onMidpoint) onMidpoint(); return; }
  if (lbl) lbl.textContent = label || ((typeof isBn87 === "function" && isBn87()) ? "ঝিনাইদহ ফারুকিয়া • লাইভ" : "JHENAIDAH FARUKIYE • LIVE");
  ov.classList.toggle("is-red", Boolean(isRed));
  ov.classList.remove("is-playing"); void ov.offsetWidth; ov.classList.add("is-playing");
  _stingerMidTimer93 = setTimeout(() => { _stingerMidTimer93 = null; if (onMidpoint) onMidpoint(); }, 280);
  _stingerEndTimer93 = setTimeout(() => { _stingerEndTimer93 = null; ov.classList.remove("is-playing"); }, 660);
}

function resolveAutoTheme(bdt) {
  if (!tvConfig.autoTheme || IS_DEMO_MODE) return normalizeSignatureTheme(tvConfig.theme);
  if (bdt.mins >= 1110) return "gece";
  if (bdt.dow === 5) return "cuma";
  if (tvConfig.autoThemePattern === "B") return DAILY_CYCLE_THEMES[bdt.dow] || "gece";
  const hrIdx = Math.max(0, bdt.mins - 720) / 60;
  return HOURLY_CYCLE_THEMES[Math.floor(hrIdx) % HOURLY_CYCLE_THEMES.length];
}

function updateProgramAndNamazStrip() {
  const bdt = getBdtNow();
  const strip = $("tvProgramStrip");
  const dersEl = $("tvDersText"), namazEl = $("tvNamazText");
  const isSatMorning = (bdt.dow === 6 && bdt.mins < 780);
  const isWeekend = (bdt.dow === 0) || (bdt.dow === 6 && !isSatMorning);
  const overrides = (tvSchedule.overrides && tvSchedule.overrides[bdt.iso]) || {};

  const specials = (Array.isArray(tvSchedule.specials) && tvSchedule.specials.length ? tvSchedule.specials : DEFAULT_SPECIAL_SCHEDULE.specials)
    .filter(sp => Array.isArray(sp.days) && sp.days.includes(bdt.dow))
    .map(sp => {
      const ov = overrides[sp.id] || {}; if (ov.cancelled) return null;
      const startSec = parseHhMmToSec(sp.start || "14:30") + (Number(ov.shiftMin) || 0) * 60;
      return { isSpecial: true, title: sp.title, startSec, endSec: startSec + (Number(sp.durMin) || 45) * 60, started: Boolean(ov.started) };
    }).filter(Boolean);

  if (bdt.dow === 6 && tvSchedule.saturday && tvSchedule.saturday.enabled) {
    const ov = overrides["sp_sat"] || {};
    if (!ov.cancelled) {
      const startSec = parseHhMmToSec(tvSchedule.saturday.start || "14:30") + (Number(ov.shiftMin) || 0) * 60;
      specials.push({ isSpecial: true, title: tvSchedule.saturday.title || "Hafta Sonu Dersi", startSec, endSec: startSec + 2700, started: Boolean(ov.started) });
    }
  }

  const allSlots = specials.slice();
  if (!isWeekend) {
    WEEKDAY_GENERIC_DERS_SLOTS.forEach(sl => {
      const sSec = parseHhMmToSec(sl.start), eSec = parseHhMmToSec(sl.end);
      if (isSatMorning && sSec >= 13 * 3600) return;
      if (!specials.some(sp => !(eSec <= sp.startSec || sSec >= sp.endSec))) allSlots.push({ isSpecial: false, title: "", startSec: sSec, endSec: eSec, started: false });
    });
  }
  allSlots.sort((a, b) => a.startSec - b.startSec);

  let dersMode = "normal", dersMsg = isWeekend ? "Hafta Sonu • Serbest Program" : "Bugünkü ders programı tamamlandı";
  const activeSlot = allSlots.find(s => s.started || (bdt.secs >= s.startSec && bdt.secs < s.endSec));
  const nextSlot = allSlots.find(s => s.startSec > bdt.secs);
  if (activeSlot) { dersMode = "active"; dersMsg = activeSlot.isSpecial ? `DEVAM EDİYOR: ${activeSlot.title} (${fmtSecHhMm(activeSlot.startSec)})` : `DERS DEVAM EDİYOR • Bitişe ${fmtSec(activeSlot.endSec - bdt.secs)}`; }
  else if (nextSlot) { const rem = nextSlot.startSec - bdt.secs; if (rem <= 600) dersMode = "soon"; dersMsg = nextSlot.isSpecial ? `SIRADAKİ DERS: ${nextSlot.title} • ${fmtSecHhMm(nextSlot.startSec)} • ${fmtSec(rem)} kaldı` : `SIRADAKİ DERS • ${fmtSecHhMm(nextSlot.startSec)} • ${fmtSec(rem)} kaldı`; }
  if (dersEl) dersEl.textContent = dersMsg;
  if (strip) { strip.classList.toggle("is-soon", dersMode === "soon"); strip.classList.toggle("is-active", dersMode === "active"); }

  const namazSource = isWeekend ? calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d) : WEEKDAY_MADRASAH_NAMAZ;
  const namazList = namazSource.map(n => ({ ...n, sec: parseHhMmToSec(n.time), endSec: n.end ? parseHhMmToSec(n.end) : parseHhMmToSec(n.time) + 1200 })).sort((a, b) => a.sec - b.sec);
  const curN = namazList.find(n => bdt.secs >= n.sec && bdt.secs < n.endSec);
  const nextN = namazList.find(n => n.sec > bdt.secs) || namazList[0];
  let namazMsg = "";
  if (curN) namazMsg = `DEVAM EDİYOR: ${curN.name}${isWeekend ? " Vakti" : ""}`;
  else if (nextN) { const diff = nextN.sec > bdt.secs ? (nextN.sec - bdt.secs) : (86400 - bdt.secs + nextN.sec); namazMsg = `${isWeekend ? "GENEL VAKİT" : "SIRADAKİ NAMAZ"}: ${nextN.name} • ${nextN.time} • ${fmtSec(diff)} kaldı`; }
  if (namazEl) namazEl.textContent = namazMsg;

  document.body.classList.toggle("is-daytime-scrim", bdt.mins >= 660 && bdt.mins < 1080);
  const nextTh = resolveAutoTheme(bdt);
  if (tvConfig.theme !== nextTh) { tvConfig.theme = nextTh; applyThemeAttributes(); }
}

async function resolveSupabaseCredentials() {
  if (TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY) return true;
  try {
    const r = await fetch("app.js?v=ist106", { cache: "no-store" });
    if (r.ok) {
      const t = await r.text();
      const u = t.match(/const\s+SUPABASE_URL\s*=\s*["']([^"']+)["']/);
      const k = t.match(/const\s+SUPABASE_ANON_KEY\s*=\s*["']([^"']+)["']/);
      if (u && u[1]) TV_SUPABASE_URL = u[1].trim(); if (k && k[1]) TV_SUPABASE_ANON_KEY = k[1].trim();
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
  const vocabArr = (Array.isArray(c.vocab_items) && c.vocab_items.length) ? c.vocab_items : ((Array.isArray(meta.vocab_items) && meta.vocab_items.length) ? meta.vocab_items : DEFAULT_VOCAB_ITEMS);
  const orderArr = (Array.isArray(c.slide_order) && c.slide_order.length) ? c.slide_order : ((Array.isArray(meta.slide_order) && meta.slide_order.length) ? meta.slide_order : DEFAULT_SLIDE_ORDER);
  const ps = (c.program_schedule && typeof c.program_schedule === "object") ? c.program_schedule : ((meta.program_schedule && typeof meta.program_schedule === "object") ? meta.program_schedule : null);
  if (ps && Array.isArray(ps.specials) && ps.specials.length) {
    tvSchedule = { specials: ps.specials, saturday: ps.saturday && typeof ps.saturday === "object" ? ps.saturday : DEFAULT_SPECIAL_SCHEDULE.saturday, overrides: (ps.overrides && typeof ps.overrides === "object") ? ps.overrides : {} };
  }
  const rmRaw = String(meta.race_mode_full || c.race_mode || DEFAULT_TV_CONFIG.raceMode).trim().toLowerCase();
  const raceMode = (rmRaw === "rotate" || RACE_MODES.includes(rmRaw)) ? rmRaw : "rotate";
  return {
    accessKey: String(c.access_key ?? DEFAULT_TV_CONFIG.accessKey).trim(),
    theme: normalizeSignatureTheme(c.theme || DEFAULT_TV_CONFIG.theme),
    autoTheme: Boolean(c.auto_theme !== undefined ? c.auto_theme : meta.auto_theme),
    autoThemePattern: (meta.auto_theme_pattern === "B") ? "B" : "A",
    redConcept: meta.red_concept || DEFAULT_TV_CONFIG.redConcept,
    redRepeatMode: (meta.red_repeat_mode === "B") ? "B" : "A",
    animMode: String(c.anim_mode || "acik"),
    slideSec: Math.min(45, Math.max(8, Number(c.slide_sec) || 16)),
    raceMode,
    vermediStyle: c.vermedi_style === "classic" ? "classic" : "dramatic",
    guestMode: Boolean(meta.guest_mode),
    hijriOffset: Math.max(-2, Math.min(2, Number(meta.hijri_offset) || 0)),
    hadisStyle: (["auto", "ivory", "dark"].includes(String(meta.hadis_style || ""))) ? String(meta.hadis_style) : "auto",
    s1HudMode: meta.s1_hud_mode === "classic" ? "classic" : "hud",
    soundChime: meta.sound_chime !== false,
    morningEnabled: meta.morning_enabled !== false,
    morningStart: String(meta.morning_start || "05:30"),
    morningEnd: String(meta.morning_end || "11:45"),
    sleepEnabled: meta.sleep_enabled !== false,
    sleepStart: String(meta.sleep_start || "21:45"),
    sleepEnd: String(meta.sleep_end || "04:45"),
    namazScreenEnabled: meta.namaz_screen_enabled !== false,
    specialNotice: (meta.special_notice && typeof meta.special_notice === "object") ? meta.special_notice : null,
    remoteCmd: (meta.remote_cmd && typeof meta.remote_cmd === "object") ? meta.remote_cmd : null,
    morningTaps: (meta.morning_taps && typeof meta.morning_taps === "object") ? meta.morning_taps : null,
    freedToday: (meta.freed_today && typeof meta.freed_today === "object") ? meta.freed_today : null,
    juzMilestones: Array.isArray(meta.juz_milestones) ? meta.juz_milestones : [],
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
      today: en.today !== false, morning: en.morning !== false, weekly_arena: en.weekly_arena !== false, monthly_recap: en.monthly_recap !== false, race: en.race !== false, stars: en.stars !== false, streak: en.streak !== false, hijri: en.hijri !== false,
      hadis: en.hadis !== undefined ? en.hadis !== false : (en.hadis_gallery !== false),
      gallery: en.gallery !== undefined ? en.gallery !== false : (en.hadis_gallery !== false),
      vocab: en.vocab !== false, weekly: en.weekly !== false, redzone: en.redzone !== false, manevi: en.manevi !== false, video: en.video !== false
    }
  };
}

function loadDemoDataset() {
  const bdt = getBdtNow(), mon = getMondayISO(bdt.iso), today = bdt.iso;
  tvGroups = [
    { id: "Agus He", title: "Agus He", leader: "Agus Arya He", nevi: "HAFIZLIK" },
    { id: "Şerif He", title: "Şerif He", leader: "Şerif Prodhania He", nevi: "HAFIZLIK" },
    { id: "Masud He", title: "Masud He", leader: "Masud He", nevi: "HAFIZLIK_B" },
    { id: "Raşit He", title: "Raşit He", leader: "Raşit He", nevi: "HAFIZLIK" },
    { id: "Hazırlık 1", title: "Hazırlık A", leader: "Hazırlık Hoca", nevi: "HAZIRLIK" }
  ];
  tvStudents = [
    { id: "d1", name: "Muhammed Yusuf", group: "Agus He", juz: 14, dersMode: "YENI", photoUrl: "" },
    { id: "d2", name: "Ahmet Bilal", group: "Şerif He", juz: 22, dersMode: "YENI", photoUrl: "" },
    { id: "d3", name: "Ömer Faruk", group: "Masud He", juz: 8, dersMode: "YENI", photoUrl: "" },
    { id: "d4", name: "Abdullah Enes", group: "Agus He", juz: 30, dersMode: "HAFIZ", photoUrl: "" },
    { id: "d5", name: "Muhammed Ali", group: "Şerif He", juz: 11, dersMode: "YENI", photoUrl: "" },
    { id: "d6", name: "Bilal Hüseyin", group: "Masud He", juz: 17, dersMode: "YENI", photoUrl: "" },
    { id: "d7", name: "Abdullah Faruk", group: "Agus He", juz: 9, dersMode: "YENI", photoUrl: "" },
    { id: "d8", name: "Tarık İslam", group: "Şerif He", juz: 19, dersMode: "YENI", photoUrl: "" },
    { id: "d9", name: "Yasin Kerim", group: "Raşit He", juz: 25, dersMode: "YENI", photoUrl: "" },
    { id: "d10", name: "Hasan Mahmud", group: "Raşit He", juz: 12, dersMode: "YENI", photoUrl: "" },
    { id: "d11", name: "Selman Faris", group: "Masud He", juz: 6, dersMode: "YENI", photoUrl: "" }
  ];
  tvHzStudents = [
    { id: "h1", name: "İbrahim Hamza", group: "Hazırlık 1", photoUrl: "" },
    { id: "h2", name: "Süleyman Emre", group: "Hazırlık 1", photoUrl: "" }
  ];
  tvHolidays = [];
  tvLogs = [
    { date: mon, studentId: "d1", status: "Setor" }, { date: today, studentId: "d1", status: "Setor" },
    { date: mon, studentId: "d2", status: "Setor" }, { date: today, studentId: "d2", status: "Setor" },
    { date: mon, studentId: "d3", status: "Setor" }, { date: today, studentId: "d3", status: "Setor" },
    { date: mon, studentId: "d4", status: "Setor" }, { date: today, studentId: "d4", status: "Setor" },
    { date: mon, studentId: "d9", status: "Setor" }, { date: today, studentId: "d9", status: "Setor" },
    { date: addDaysISO(today, -2), studentId: "d5", status: "Tidak Setor" }, { date: addDaysISO(today, -1), studentId: "d5", status: "Setor" }, { date: today, studentId: "d5", status: "Tidak Setor" },
    { date: addDaysISO(today, -1), studentId: "d6", status: "Tidak Setor" }, { date: today, studentId: "d6", status: "Tidak Setor" },
    { date: addDaysISO(today, -3), studentId: "d7", status: "Tidak Setor" }, { date: addDaysISO(today, -2), studentId: "d7", status: "Tidak Setor" }, { date: addDaysISO(today, -1), studentId: "d7", status: "Tidak Setor" }, { date: today, studentId: "d7", status: "Tidak Setor" },
    { date: addDaysISO(today, -2), studentId: "d8", status: "Tidak Setor" }, { date: addDaysISO(today, -1), studentId: "d8", status: "Tidak Setor" }, { date: today, studentId: "d8", status: "Tidak Setor" },
    { date: addDaysISO(today, -1), studentId: "d10", status: "Tidak Setor" }, { date: today, studentId: "d10", status: "Tidak Setor" },
    { date: addDaysISO(today, -1), studentId: "d11", status: "Tidak Setor" }, { date: today, studentId: "d11", status: "Tidak Setor" }
  ];
  tvHzLogs = [
    { date: today, studentId: "h1", status: "Setor" },
    { date: addDaysISO(today, -1), studentId: "h2", status: "Tidak Setor" }, { date: today, studentId: "h2", status: "Tidak Setor" }
  ];
  tvManeviPlans = [{ weekNo: 22, startDate: mon, endDate: addDaysISO(mon, 6), mevzu: "İtaat, Teslimiyet ve Büyüklere Muhabbetin Ehemmiyeti", hoca: "Şerif Prodhania He" }];
  tvHadithScheds = [];
  if (!tvConfig.gallery || !tvConfig.gallery.length) {
    tvConfig.gallery = [
      { img: "medrese.jpg", caption: "Jhenaidah Farukiye Medresesi • Ana Bina" },
      { img: "tv-assets/tv-bg-ilkbahar.jpg?v=49", caption: "Bahar Sabahı • Medrese Bahçesi" },
      { img: "tv-assets/tv-bg-cuma.jpg?v=49", caption: "Cuma Mübarek • Huzur ve Bereket" },
      { img: "tv-assets/tv-bg-gunesli.jpg", caption: "Güneşli Ders Günü • Hayırlı Dersler" }
    ];
  }
}

async function fetchLiveTvData() {
  if (IS_DEMO_MODE) { loadDemoDataset(); return; }
  if (!(await resolveSupabaseCredentials())) throw new Error("Supabase bilgisi eksik.");
  const bdt = getBdtNow(), weekMon = getMondayISO(bdt.iso), prevSat = addDaysISO(weekMon, -2), weekSun = addDaysISO(weekMon, 6);
  const prev2Mo = new Date(Date.UTC(bdt.y, bdt.m - 2, 1));
  const prev2Start = `${prev2Mo.getUTCFullYear()}-${String(prev2Mo.getUTCMonth() + 1).padStart(2, "0")}-01`;
  const streakStart = (bdt.d <= 7) ? prev2Start : addDaysISO(bdt.iso, -36);
  const [cfgRows, grpRows, stRows, hzRows, holRows, logRows, hzLogRows, manPlans, manCfg, hadRows] = await Promise.all([
    tvSbFetch(`/tv_config?id=eq.main&theme=neq.__cb_${Date.now()}&select=*`).catch(() => []),
    tvSbFetch("/groups?select=id,title,leader,flower,nevi&order=sort_order.asc,id.asc").catch(() => []),
    tvSbFetch("/students?select=id,name,group_id,juz,tur,ders_mode,photo_url&order=id.asc").catch(() => tvSbFetch("/students?select=id,name,group_id,juz,tur,ders_mode&order=id.asc").catch(() => [])),
    tvSbFetch("/hazirlik_students?select=id,name,group_id,photo_url&order=id.asc").catch(() => tvSbFetch("/hazirlik_students?select=id,name,group_id&order=id.asc").catch(() => [])),
    tvSbFetch("/holidays?select=group_id,type,start_date,end_date").catch(() => []),
    tvSbFetch(`/attendance_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status,created_at&order=id.asc&limit=15000`).catch(() => tvSbFetch(`/attendance_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status&order=id.asc&limit=15000`).catch(() => [])),
    tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status,updated_at&order=id.asc&limit=15000`).catch(() => tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status&order=id.asc&limit=15000`).catch(() => [])),
    tvSbFetch("/manevi_sohbet_plans?select=week_no,start_date,end_date,mevzu,hoca_name&order=start_date.asc").catch(() => []),
    tvSbFetch("/manevi_program_config?id=eq.main&select=sali_hocas,burde_hocas,sali_offset,burde_offset,cuma_offset").catch(() => []),
    tvSbFetch(`/hadith_schedules?month_ym=eq.${bdt.ym}&select=month_ym,week_no,hadith_text&order=week_no.asc`).catch(() => [])
  ]);
  if (Array.isArray(cfgRows) && cfgRows[0]) { tvConfig = normalizeTvConfig(cfgRows[0]); window._tvServerConfigLoaded79 = true; }
  tvGroups = (grpRows || []).map(g => ({ id: String(g.id).trim(), title: String(g.title || g.id).trim(), leader: String(g.leader || "").trim(), nevi: normalizeNevi(g.nevi) }));
  tvStudents = (stRows || []).map(s => ({ id: String(s.id).trim(), name: String(s.name || "").trim(), group: String(s.group_id || "").trim(), juz: Number(s.juz) || 1, dersMode: String(s.ders_mode || "YENI").toUpperCase(), photoUrl: String(s.photo_url || "").trim() })).filter(s => s.name);
  tvHzStudents = (hzRows || []).map(h => ({ id: String(h.id).trim(), name: String(h.name || "").trim(), group: String(h.group_id || "").trim(), photoUrl: String(h.photo_url || "").trim() })).filter(h => h.name);
  tvHolidays = (holRows || []).map(h => ({ groupId: String(h.group_id || "ALL").trim(), type: String(h.type || "TATIL").trim(), start: String(h.start_date || "").slice(0, 10), end: String(h.end_date || h.start_date || "").slice(0, 10) }));
  tvLogs = (logRows || []).map(l => ({ date: String(l.log_date || "").slice(0, 10), studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim(), updatedAt: String(l.created_at || l.updated_at || "") }));
  tvHzLogs = (hzLogRows || []).map(l => ({ date: String(l.log_date || "").slice(0, 10), studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim(), updatedAt: String(l.updated_at || "") }));
  if (Array.isArray(manPlans) && manPlans.length) tvManeviPlans = manPlans.map(p => ({ weekNo: Number(p.week_no) || 1, startDate: String(p.start_date || "").slice(0, 10), endDate: String(p.end_date || "").slice(0, 10), mevzu: String(p.mevzu || "").trim(), hoca: String(p.hoca_name || "").trim() }));
  if (Array.isArray(manCfg) && manCfg[0]) tvManeviCfg = { ...tvManeviCfg, saliHocas: manCfg[0].sali_hocas || tvManeviCfg.saliHocas, burdeHocas: manCfg[0].burde_hocas || tvManeviCfg.burdeHocas, saliOffset: Number(manCfg[0].sali_offset) || 0, burdeOffset: Number(manCfg[0].burde_offset) || 0, cumaOffset: Number(manCfg[0].cuma_offset) || 0 };
  tvHadithScheds = (hadRows || []).map(h => ({ monthYm: String(h.month_ym || ""), weekNo: Number(h.week_no) || 1, text: String(h.hadith_text || "").trim() }));
}

function connectRealtimeSocket() {
  if (IS_DEMO_MODE || !TV_SUPABASE_URL || !TV_SUPABASE_ANON_KEY || rtSocket) return;
  try {
    const wsUrl = TV_SUPABASE_URL.replace(/^http/, "ws").replace(/\/rest\/v1\/?$/, "") + `/realtime/v1/websocket?apikey=${encodeURIComponent(TV_SUPABASE_ANON_KEY)}&vsn=1.0.0`;
    const ws = new WebSocket(wsUrl); rtSocket = ws;
    ws.onopen = () => {
      ["attendance_logs", "hazirlik_ezber_logs", "tv_config", "hadith_schedules"].forEach((tbl, idx) => ws.send(JSON.stringify({ topic: `realtime:public:${tbl}`, event: "phx_join", payload: { config: { broadcast: { self: false }, postgres_changes: [{ event: "*", schema: "public", table: tbl }] } }, ref: `r${idx + 1}` })));
      clearInterval(rtHeartbeatTimer);
      rtHeartbeatTimer = setInterval(() => {
        try { if (ws.readyState === 1) ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" })); } catch (_) {}
      }, 25000);
    };
    ws.onmessage = (ev) => { try { const msg = JSON.parse(ev.data); if (msg.event === "postgres_changes") void refreshLoop(false, msg.payload?.table === "attendance_logs" || msg.payload?.table === "hazirlik_ezber_logs"); } catch (_) {} };
    ws.onclose = () => { rtSocket = null; clearInterval(rtHeartbeatTimer); clearTimeout(rtRetryTimer); rtRetryTimer = setTimeout(connectRealtimeSocket, 8000); };
  } catch (_) {}
}

function buildCumaRoundRobinSync() {
  const buckets = [], assignedHz = new Set();
  tvGroups.forEach(g => {
    const nv = normalizeNevi(g.nevi), nvLbl = getNeviLabel(nv);
    if (nv === "HAZIRLIK") {
      const list = tvHzStudents.filter(h => String(h.group || "").trim() === g.id).slice().sort((a, b) => a.id.localeCompare(b.id));
      list.forEach(h => assignedHz.add(h.id));
      if (list.length) buckets.push({ groupTitle: g.title, neviLabel: nvLbl, list });
    } else {
      const list = tvStudents.filter(s => s.group === g.id).slice().sort((a, b) => a.name.localeCompare(b.name, "tr"));
      if (list.length) buckets.push({ groupTitle: g.title, neviLabel: nvLbl, list });
    }
  });
  const leftHz = tvHzStudents.filter(h => !assignedHz.has(h.id));
  if (leftHz.length) buckets.push({ groupTitle: "Hazırlık", neviLabel: "Hazırlık", list: leftHz });
  if (!buckets.length) return null;
  const maxLen = Math.max(...buckets.map(b => b.list.length));
  const queue = [];
  for (let r = 0; r < maxLen; r++) for (const b of buckets) if (r < b.list.length) queue.push({ name: formatName(b.list[r].name), desc: `${b.neviLabel} • ${b.groupTitle}` });
  if (!queue.length) return null;
  const weekIdx = getWeekIndexFromEpoch(getMondayISO(getBdtNow().iso));
  const idx = (((weekIdx + (Number(tvManeviCfg.cumaOffset) || 0)) % queue.length) + queue.length) % queue.length;
  return queue[idx];
}

function computeAllTvAnalytics() {
  const bdt = getBdtNow(), todayISO = bdt.iso, weekMon = getMondayISO(todayISO), weekSat = addDaysISO(weekMon, 5), prevSat = addDaysISO(weekMon, -2);
  const todayCap = todayISO <= weekSat ? todayISO : weekSat;
  const hafMap = new Map(), hzMap = new Map();
  tvLogs.forEach(l => hafMap.set(`${l.date}__${l.studentId}`, l.status));
  tvHzLogs.forEach(l => hzMap.set(`${l.date}__${l.studentId}`, l.status));
  // If today is Sunday or full holiday in LIVE mode, show the latest active session day so Slide 1 is NEVER blank 0/0!
  let effectiveTodayISO = todayISO;
  let isWeekendFallback = false;
  if (!IS_DEMO_MODE && tvGroups.length > 0 && tvGroups.every(g => isHolidayForGroup(g.id, todayISO))) {
    let probe = addDaysISO(todayISO, -1);
    for (let k = 0; k < 7; k++) {
      if (!tvGroups.every(g => isHolidayForGroup(g.id, probe))) {
        effectiveTodayISO = probe;
        isWeekendFallback = true;
        break;
      }
      probe = addDaysISO(probe, -1);
    }
  }

  function evalSt(sid, gid, isHz) {
    const m = isHz ? hzMap : hafMap;
    let wVerdi = 0, wVermedi = 0, d = weekMon; const missedDays = [];
    while (d <= todayCap) {
      if (!isHolidayForGroup(gid, d)) { const st = m.get(`${d}__${sid}`) || ""; if (isVerdi(st)) wVerdi++; else if (isVermedi(st)) { wVermedi++; missedDays.push(SHORT_DAYS_TR[parseISO(d).getUTCDay()]); } }
      d = addDaysISO(d, 1);
    }
    const todaySt = m.get(`${effectiveTodayISO}__${sid}`) || "";
    // Active consecutive Vermedi streak: breaks immediately when the student's latest logged session is Verdi!
    // For Hazırlık (before their session today), skips today's unlogged slot and reads their most recent history.
    let activeStreak = 0, foundLatest = false, cur = todayCap;
    const lookbackMin = addDaysISO(weekMon, -7);
    while (cur >= lookbackMin) {
      if (!isHolidayForGroup(gid, cur)) {
        const st = m.get(`${cur}__${sid}`) || "";
        if (!foundLatest) {
          if (st) {
            foundLatest = true;
            if (isVermedi(st)) activeStreak = 1;
            else if (isVerdi(st)) { activeStreak = 0; break; }
            else { /* Izin/Sakit on latest day: continue checking prior days */ foundLatest = false; }
          }
        } else {
          if (isVermedi(st)) activeStreak++;
          else if (isVerdi(st)) break;
        }
      }
      cur = addDaysISO(cur, -1);
    }
    const qualifiesRedZone = (wVermedi >= 3) || (activeStreak >= 2);
    return { todaySt, wVerdi, wVermedi, streak: activeStreak, missedDays, qualifiesRedZone };
  }

  let hafVerdi = 0, hafVermedi = 0, hafIzin = 0, hafTotal = 0, hzVerdi = 0, hzVermedi = 0, hzIzin = 0, hzTotal = 0;
  const groupStatuses = [], todayVermeyenler = [], weeklyFlagged = [], weeklyStars = [], raceStandings = [];
  const hafGroups = tvGroups.filter(g => g.nevi !== "HAZIRLIK");
  const hzGroups = tvGroups.filter(g => g.nevi === "HAZIRLIK");

  function sortPilots(arr) {
    // Öncelik: Bugün Setor eden + fotoğrafı olan -> Bu hafta %100 Setor eden -> Diğer Setor edenler
    return arr.sort((a, b) => (b.todayVerdi - a.todayVerdi) || (b.hasPhoto - a.hasPhoto) || (b.wVerdi - a.wVerdi));
  }

  hafGroups.forEach(g => {
    const sts = tvStudents.filter(s => s.group === g.id); if (!sts.length) return;
    const isHol = IS_DEMO_MODE ? false : isHolidayForGroup(g.id, effectiveTodayISO);
    let gV = 0, gN = 0, gI = 0, gP = 0, wV = 0, wA = 0;
    const pilots = [];
    sts.forEach(st => {
      const ev = evalSt(st.id, g.id, false); wV += ev.wVerdi; wA += ev.wVerdi + ev.wVermedi;
      if (!isHol) {
        if (isVerdi(ev.todaySt)) { gV++; hafVerdi++; }
        else if (isVermedi(ev.todaySt)) { gN++; hafVermedi++; }
        else if (ev.todaySt) { gI++; hafIzin++; } else gP++;
      }
      if (ev.qualifiesRedZone) {
        todayVermeyenler.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, neviLabel: getNeviLabel(g.nevi), photoUrl: st.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays });
      }
      // "Sadece Setor Edenler Pilot Olur!": bugün Vermedi olan pilot olamaz
      if (!isVermedi(ev.todaySt) && (isVerdi(ev.todaySt) || ev.wVerdi >= 1)) {
        pilots.push({ name: formatName(st.name), shortName: shortFirstName(st.name), photoUrl: st.photoUrl, todayVerdi: isVerdi(ev.todaySt) ? 1 : 0, hasPhoto: st.photoUrl ? 1 : 0, wVerdi: ev.wVerdi });
      }
      if (ev.wVermedi >= 1) weeklyFlagged.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, neviLabel: getNeviLabel(g.nevi), photoUrl: st.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays });
      else if (ev.wVerdi >= 1 && ev.wVermedi === 0) weeklyStars.push({ id: st.id, name: formatName(st.name), groupTitle: g.title, meta: `${g.title} • ${st.dersMode === "HAFIZ" ? "Hafız" : `${st.juz}. Cüz`}`, photoUrl: st.photoUrl, daysVerdi: ev.wVerdi });
    });
    if (!isHol) { hafTotal += sts.length; groupStatuses.push({ id: g.id, title: g.title, neviLabel: getNeviLabel(g.nevi), isHz: false, total: sts.length, verdi: gV, vermedi: gN, waiting: gP > 0 && (gV + gN + gI) < sts.length }); }
    raceStandings.push({ id: g.id, title: g.title, pct: wA > 0 ? Math.round((wV / wA) * 100) : 0, verdi: wV, pilots: sortPilots(pilots) });
  });

  const effHz = hzGroups.length ? hzGroups : (tvHzStudents.length ? [{ id: "HAZIRLIK", title: "Hazırlık", nevi: "HAZIRLIK" }] : []);
  effHz.forEach(g => {
    const sts = hzGroups.length ? tvHzStudents.filter(h => (h.group || g.id) === g.id) : tvHzStudents; if (!sts.length) return;
    const isHol = IS_DEMO_MODE ? false : isHolidayForGroup(g.id, effectiveTodayISO);
    let gV = 0, gN = 0, gI = 0, gP = 0, wV = 0, wA = 0;
    const pilots = [];
    sts.forEach(h => {
      const ev = evalSt(h.id, g.id, true); wV += ev.wVerdi; wA += ev.wVerdi + ev.wVermedi;
      if (!isHol) {
        if (isVerdi(ev.todaySt)) { gV++; hzVerdi++; }
        else if (isVermedi(ev.todaySt)) { gN++; hzVermedi++; }
        else if (ev.todaySt) { gI++; hzIzin++; } else gP++;
      }
      if (ev.qualifiesRedZone) {
        todayVermeyenler.push({ id: h.id, name: formatName(h.name), groupTitle: g.title, neviLabel: "Hazırlık", photoUrl: h.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays });
      }
      if (!isVermedi(ev.todaySt) && (isVerdi(ev.todaySt) || ev.wVerdi >= 1)) {
        pilots.push({ name: formatName(h.name), shortName: shortFirstName(h.name), photoUrl: h.photoUrl, todayVerdi: isVerdi(ev.todaySt) ? 1 : 0, hasPhoto: h.photoUrl ? 1 : 0, wVerdi: ev.wVerdi });
      }
      if (ev.wVermedi >= 1) weeklyFlagged.push({ id: h.id, name: formatName(h.name), groupTitle: g.title, neviLabel: "Hazırlık", photoUrl: h.photoUrl, streak: ev.streak, weeklyVermedi: ev.wVermedi, missedDays: ev.missedDays });
      else if (ev.wVerdi >= 1 && ev.wVermedi === 0) weeklyStars.push({ id: h.id, name: formatName(h.name), groupTitle: g.title, meta: `${g.title} • %100`, photoUrl: h.photoUrl, daysVerdi: ev.wVerdi });
    });
    if (!isHol) { hzTotal += sts.length; groupStatuses.push({ id: g.id, title: g.title, neviLabel: "Hazırlık", isHz: true, total: sts.length, verdi: gV, vermedi: gN, waiting: gP > 0 && (gV + gN + gI) < sts.length }); }
    raceStandings.push({ id: g.id, title: g.title, pct: wA > 0 ? Math.round((wV / wA) * 100) : 0, verdi: wV, pilots: sortPilots(pilots) });
  });

  const sev = x => (x.streak >= 4 || x.weeklyVermedi >= 4 ? 400 : (x.streak === 3 || x.weeklyVermedi === 3 ? 300 : (x.streak === 2 || x.weeklyVermedi === 2 ? 200 : 100))) + x.streak * 10 + x.weeklyVermedi;
  todayVermeyenler.sort((a, b) => sev(b) - sev(a)); weeklyFlagged.sort((a, b) => sev(b) - sev(a));
  weeklyStars.sort((a, b) => b.daysVerdi - a.daysVerdi); raceStandings.sort((a, b) => b.pct - a.pct || b.verdi - a.verdi);

  const waitingGroups = groupStatuses.filter(g => g.waiting);
  const allGroupsDone = groupStatuses.length > 0 && waitingGroups.length === 0;
  const hafStatusList = groupStatuses.filter(g => !g.isHz);
  const waitingHafGroups = hafStatusList.filter(g => g.waiting);
  const hafGroupsDone = hafStatusList.length > 0 ? (waitingHafGroups.length === 0) : allGroupsDone;
  const weekIdx = getWeekIndexFromEpoch(weekMon);
  const sohbet = tvManeviPlans.find(p => p.startDate <= todayISO && todayISO <= p.endDate) || tvManeviPlans[0] || { weekNo: 1, mevzu: "Haftalık Manevi Sohbet", hoca: "—" };
  const sH = tvManeviCfg.saliHocas || ["İsrafil Bhuyya He", "Ahmet Şerif He"], bH = tvManeviCfg.burdeHocas || ["Agus Arya He", "Abdul Rasyid He"];
  const sIdx = (((weekIdx + (Number(tvManeviCfg.saliOffset) || 0)) % sH.length) + sH.length) % sH.length;
  const bIdx = (((weekIdx + (Number(tvManeviCfg.burdeOffset) || 0)) % bH.length) + bH.length) % bH.length;
  const cumaEntry = buildCumaRoundRobinSync();

  return {
    bdt, weekMon, weekIdx, effectiveTodayISO, isWeekendFallback, weekRange: formatShortDateRange(weekMon, addDaysISO(weekMon, 6)),
    haf: { verdi: hafVerdi, vermedi: hafVermedi, izin: hafIzin, total: hafTotal, activeTarget: Math.max(0, hafTotal - hafIzin), pct: (hafVerdi + hafVermedi) ? Math.round((hafVerdi / (hafVerdi + hafVermedi)) * 100) : 0 },
    hz: { verdi: hzVerdi, vermedi: hzVermedi, izin: hzIzin, total: hzTotal, activeTarget: Math.max(0, hzTotal - hzIzin), pct: (hzVerdi + hzVermedi) ? Math.round((hzVerdi / (hzVerdi + hzVermedi)) * 100) : 0 },
    groupStatuses, waitingGroups, waitingHafGroups, allGroupsDone, hafGroupsDone, todayVermeyenler, weeklyFlagged, weeklyStars, raceStandings,
    manevi: { weekNo: sohbet.weekNo, mevzu: sohbet.mevzu, sohbetHoca: formatName(sohbet.hoca), saliHoca: formatName(sH[sIdx]), burdeHoca: formatName(bH[bIdx]), cumaStudent: cumaEntry ? cumaEntry.name : "Görevli Talebe", cumaGroup: cumaEntry ? cumaEntry.desc : "Hafızlık" }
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

function getActiveConceptForTour() {
  if (tvConfig.vermediStyle === "classic" || tvConfig.redConcept === "classic") return "classic";
  if (ALL_RED_CONCEPTS_52.includes(tvConfig.redConcept)) return tvConfig.redConcept;
  return RED_CONCEPTS[tvTourCount % RED_CONCEPTS.length];
}
function getActiveRaceModeForTour() {
  if (RACE_MODES.includes(tvConfig.raceMode)) return tvConfig.raceMode;
  return RACE_MODES[tvTourCount % RACE_MODES.length];
}

function buildActiveSlidesList(an) {
  const en = tvConfig.enabledSlides;
  const order = Array.isArray(tvConfig.slideOrder) && tvConfig.slideOrder.length ? tvConfig.slideOrder : DEFAULT_SLIDE_ORDER;
  const base = [];
  for (const k of order) {
    if (k === "today" && en.today) base.push("today");
    else if (k === "race" && en.race && an.raceStandings.length) base.push("race");
    else if (k === "stars" && en.stars) base.push("stars");
    else if (k === "hadis_gallery") { if (en.hadis !== false) base.push("hadis"); if (en.gallery !== false) base.push("gallery"); }
    else if (k === "hadis" && en.hadis !== false) base.push("hadis");
    else if (k === "gallery" && en.gallery !== false) base.push("gallery");
    else if (k === "vocab" && en.vocab && tvConfig.vocabItems.length) base.push("vocab");
    else if (k === "weekly" && en.weekly) base.push("weekly_1");
    else if (k === "morning" && en.morning !== false) base.push("morning");
    else if (k === "weekly_arena" && en.weekly_arena !== false) base.push("weekly_arena");
    else if (k === "monthly_recap" && en.monthly_recap !== false && (an.bdt.d <= 7 || tvDemoForceMonthly56)) base.push("monthly_recap");
    else if (k === "redzone" && en.redzone && (IS_DEMO_MODE || (an.hafGroupsDone && (an.todayVermeyenler.length > 0 || (typeof getEffectiveFreedToday55 === "function" && getEffectiveFreedToday55(an).length > 0))))) base.push("redzone_1");
    else if (k === "manevi" && en.manevi) base.push("manevi");
    else if (k === "video" && en.video && tvConfig.specialVideoUrl) base.push("video");
  }
  if (!base.length) return ["today"];

  const list = base.slice();
  const hasW = list.includes("weekly_1"), hasR = list.includes("redzone_1");
  if (tvConfig.redRepeatMode === "B") {
    if (hasW) list.splice(list.indexOf("weekly_1") + 1, 0, "weekly_2");
    if (hasR) list.splice(list.indexOf("redzone_1") + 1, 0, "redzone_2");
  } else {
    if (hasW) list.splice(Math.min(list.length, list.indexOf("weekly_1") + 3), 0, "weekly_2");
    if (hasR) list.splice(Math.max(1, list.length - 1), 0, "redzone_2");
  }
  if (an.bdt.dow === 5 && list.includes("manevi") && list.length > 3) {
    list.splice(list.indexOf("manevi"), 1); list.splice(Math.min(2, list.length), 0, "manevi");
  }
  return list;
}

function getVehicleImgForMode(mode, styleIdx) {
  const st = RACER_STYLE[styleIdx % RACER_STYLE.length];
  if (mode === "motogp") return st.moto;
  if (mode === "rocket") return "tv-assets/tv-race-rocket.png";
  if (mode === "train")  return "tv-assets/tv-race-train.png";
  if (mode === "horse")  return "tv-assets/tv-race-horse.png";
  if (mode === "boat")   return "tv-assets/tv-race-boat.png";
  return st.f1;
}

function getComicBubbleForRacer(racers, i) {
  const r = racers[i];
  if (i === 0) return { cls: "is-leader", text: r.pct >= 100 ? "🏆 ŞAMPİYON!" : "👑 LİDER", turbo: false };
  const gapAbove = Math.max(0, racers[i - 1].pct - r.pct);
  if (gapAbove <= 3 && r.pct > 0) return { cls: "is-fire", text: "🔥 ATAKTA!", turbo: true };
  if (i === racers.length - 1 && racers.length >= 3 && r.pct < 90) return { cls: "is-funny", text: "😅 HADİ BEYLER!", turbo: false };
  return { cls: "", text: i % 2 === 1 ? "🚀 TAKİPTE" : "💨 TAM GAZ", turbo: false };
}

function renderPilotInner(p, isRank1) {
  if (!p) return `<div class="tv-pilot-avatar ${isRank1 ? "is-crown" : ""}">★</div>`;
  return `${isRank1 ? '<span class="tv-pilot-crown">👑</span>' : ""}<div class="tv-pilot-avatar ${isRank1 ? "is-crown" : ""}">${p.photoUrl ? `<img src="${esc(p.photoUrl)}" onerror="this.style.display='none';" />` : esc(getInitials(p.name))}</div><span class="tv-pilot-name">${esc(p.shortName)}</span>`;
}

function renderTrainWindowsHtml(pilots, batchOffset) {
  if (!pilots || !pilots.length) return "";
  const show = [];
  for (let k = 0; k < Math.min(4, pilots.length); k++) show.push(pilots[(batchOffset * 4 + k) % pilots.length]);
  return show.map(p => `<div class="tv-train-win">${p.photoUrl ? `<img src="${esc(p.photoUrl)}" onerror="this.style.display='none';" />` : esc(getInitials(p.name))}</div>`).join("");
}

function renderRedZonePageHtml(slice, pageIdx, totalPages, sessionNum, titleText, stampText, pillText) {
  const startRank = pageIdx * 8 + 1;
  let bodyHtml = "";

  // Sayfa 1 -> Piramit Podyum (#1 zirvede + #2/#3 + #4-8 altta)
  if (pageIdx === 0) {
    const top3 = slice.slice(0, 3), bot5 = slice.slice(3, 8);
    const orderedTop = [];
    if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
    if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
    if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

    const topHtml = `<div class="tv-pyramid-top">${orderedTop.map(({ rank, st }) => {
      const b = getBadge(st, false); const is1 = rank === 1;
      return `<div class="tv-podium-hero ${is1 ? "is-rank1" : ""}">
        <span class="tv-rank-badge">#${rank}</span>
        <div class="tv-hero-photo">
          <div class="tv-hero-photo-in">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
          ${is1 ? `<span class="tv-photo-stamp">${esc(stampText)}</span>` : ""}
        </div>
        <div class="tv-hero-name">${esc(st.name)}</div>
        <div class="tv-hero-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
      </div>`;
    }).join("")}</div>`;

    const botHtml = bot5.length ? `<div class="tv-pyramid-bot">${bot5.map((st, i) => {
      const b = getBadge(st, false);
      return `<div class="tv-podium-base">
        <div class="tv-base-rank">#${i + 4}</div>
        <div class="tv-base-photo">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        <div class="tv-base-name">${esc(st.name)}</div>
        <div class="tv-base-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
      </div>`;
    }).join("")}</div>` : "";
    bodyHtml = `<div class="tv-pyramid-stage ${bot5.length ? "" : "is-top-only"}">${topHtml}${botHtml}</div>`;
  } else if (slice.length <= 4) {
    // Sayfa 2+ ve sadece 1–4 talebe kaldıysa -> ekran ortasında 1 büyük satır (#9, #10, #11...)
    bodyHtml = `<div class="tv-red-row-few">${slice.map((st, i) => {
      const b = getBadge(st, false); const rk = startRank + i;
      return `<div class="tv-podium-hero">
        <span class="tv-rank-badge">#${rk}</span>
        <div class="tv-hero-photo">
          <div class="tv-hero-photo-in">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
          <span class="tv-photo-stamp">${esc(stampText)}</span>
        </div>
        <div class="tv-hero-name">${esc(st.name)}</div>
        <div class="tv-hero-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
      </div>`;
    }).join("")}</div>`;
  } else {
    // Sayfa 2+ ve 5–8 talebe -> 4x2 düzenli berjajar grid (#9..#16)
    bodyHtml = `<div class="tv-red-grid-8">${slice.map((st, i) => {
      const b = getBadge(st, false); const rk = startRank + i;
      return `<div class="tv-podium-base">
        <div class="tv-base-rank">#${rk}</div>
        <div class="tv-base-photo">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        <div class="tv-base-name">${esc(st.name)}</div>
        <div class="tv-base-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
      </div>`;
    }).join("")}</div>`;
  }

  return `<div class="tv-slide-wrap"><div class="tv-redzone-wrap">
    <div class="tv-slide-head">
      <div class="tv-slide-title" style="color:var(--tv-gold-bright);"><span class="tv-title-ico is-red">${ICONS.bolt}</span><span>${esc(titleText)}</span></div>
      <span class="tv-slide-pill" style="border-color:var(--tv-gold);color:var(--tv-gold-bright);">${esc(pillText)}${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""} • ${sessionNum}/2</span>
    </div>
    ${bodyHtml}
  </div></div>`;
}

function renderSlideHtml(key, an, subPage) {
  const R = 54, C = 2 * Math.PI * R;
  const baseDur = (tvConfig.slideSec || 16) * 1000;

  if (key === "today") {
    const totalPages = Math.max(1, Math.ceil(an.groupStatuses.length / 6));
    const slice = an.groupStatuses.slice((subPage % totalPages) * 6, ((subPage % totalPages) + 1) * 6);
    return {
      totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false, stinger: "DAİMİ • CANLI DURUM",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.chart}</span><span>BUGÜN CANLI DERS DURUMU</span></div><span class="tv-slide-pill">${an.allGroupsDone ? "Tüm Yoklamalar Tamam" : `${an.waitingGroups.length} Grup Bekleniyor`}</span></div><div class="tv-s1-grid"><div class="tv-s1-left"><div class="tv-panel tv-ring-card tv-stagger" style="--d:0ms;"><div class="tv-ring-wrap"><svg class="tv-ring-svg" viewBox="0 0 136 136"><defs><linearGradient id="tvGoldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="100%" stop-color="#e5b94c"/></linearGradient></defs><circle class="tv-ring-bg" cx="68" cy="68" r="${R}"/><circle class="tv-ring-fg" cx="68" cy="68" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - an.haf.pct / 100)).toFixed(1)}"/></svg><div class="tv-ring-center-val">%${an.haf.pct}</div></div><div><div class="tv-ring-title">HAFIZLIK &amp; HAFIZLIK B</div><div class="tv-ring-pct">%${an.haf.pct} Verdi</div><div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.haf.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.haf.vermedi}</strong></span><span>İzin: <strong>${an.haf.izin}</strong></span></div></div></div><div class="tv-panel tv-ring-card tv-stagger" style="--d:140ms;"><div class="tv-ring-wrap"><svg class="tv-ring-svg" viewBox="0 0 136 136"><defs><linearGradient id="tvEmeraldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><circle class="tv-ring-bg" cx="68" cy="68" r="${R}"/><circle class="tv-ring-fg is-hz" cx="68" cy="68" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - an.hz.pct / 100)).toFixed(1)}"/></svg><div class="tv-ring-center-val">%${an.hz.pct}</div></div><div><div class="tv-ring-title">HAZIRLIK EZBER</div><div class="tv-ring-pct">%${an.hz.pct} Verdi</div><div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.hz.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.hz.vermedi}</strong></span><span>İzin: <strong>${an.hz.izin}</strong></span></div></div></div><div class="tv-panel tv-s1-banner tv-stagger" style="--d:280ms;"><div class="tv-s1-sum-big">${esc(an.allGroupsDone ? "Tüm gruplar bugünkü yoklamasını tamamladı!" : `${an.waitingGroups.length} grup henüz yoklama girmedi.`)}</div><div class="tv-s1-sum-sub">Hocalar yoklamayı işaretlediği anda Realtime ile yayın güncellenir.</div></div></div><div class="tv-panel" style="display:flex;flex-direction:column;"><div class="tv-panel-kicker"><span>GRUP YOKLAMA DURUMU</span></div><div class="tv-group-status-list">${slice.map((g, i) => `<div class="tv-grp-row ${g.waiting ? "is-waiting" : (g.vermedi === 0 ? "is-perfect" : "")} tv-stagger-left" style="--d:${i * 120}ms;"><div class="tv-grp-name"><span>${esc(g.title)}</span><span class="tv-grp-nevi">${esc(g.neviLabel)}</span></div><span class="tv-status-pill ${g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad")}">${g.waiting ? "Yoklama Bekleniyor" : (g.vermedi === 0 ? `Tam Kadro (${g.verdi}/${g.total})` : `${g.vermedi} Vermedi`)}</span></div>`).join("")}</div></div></div></div>`
    };
  }

  if (key === "race") {
    const mode = tvActiveRaceMode;
    const rm = RACE_META[mode] || RACE_META.f1;
    const racers = an.raceStandings.slice(0, 6);
    tvLastRaceList = racers;
    const gap = racers.length > 1 ? Math.max(0, racers[0].pct - racers[1].pct) : 0;
    const isTrain = mode === "train";
    return {
      totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "race", raceMode: mode, confetti: false, redzone: false, stinger: rm.stinger,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.flag}</span><span>${esc(rm.title)}</span></div><span class="tv-slide-pill">${esc(an.weekRange)} • Sadece Setor Edenler Pilot!</span></div>
        <div class="tv-race-layout">
          <div class="tv-track-panel mode-${mode}">
            <div class="tv-kerb-track tv-kerb-top"><div class="tv-kerb-strip"></div></div>
            <div class="tv-kerb-track tv-kerb-bot"><div class="tv-kerb-strip"></div></div>
            <div class="tv-start-gantry"><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-label">GPU 60FPS • ${mode.toUpperCase()}</span></div>
            <div class="tv-finish-line"></div>
            <div class="tv-lanes-wrap">${racers.map((r, i) => {
              const st = RACER_STYLE[i % RACER_STYLE.length];
              const pct = Math.max(24, Math.min(100, r.pct || 24));
              const bubble = getComicBubbleForRacer(racers, i);
              const vehSrc = getVehicleImgForMode(mode, i);
              const firstPilot = r.pilots && r.pilots.length ? r.pilots[0] : null;
              const filterCss = (mode !== "f1" && mode !== "motogp" && i > 0) ? `filter:hue-rotate(${st.hue});` : "";
              return `<div class="tv-lane"><div class="tv-lane-road-clip"><div class="tv-lane-mover"></div></div>
                <div class="tv-racer-carrier" style="--race-pct:${pct}%;--racer-accent:${st.accent};">
                  <div class="tv-racer-alive" style="--surge-dur:${(2.4 + i * 0.35).toFixed(2)}s;">
                    <div class="tv-racer-head-row">
                      <span class="tv-racer-tag">#${i + 1} • ${esc(r.title)} • %${r.pct}</span>
                      <span class="tv-comic-bubble ${bubble.cls}">${bubble.text}</span>
                    </div>
                    <div class="tv-racer-veh-wrap ${bubble.turbo ? "is-turbo" : ""}">
                      <div class="tv-speed-trail"></div>
                      <img src="${vehSrc}" alt="" class="tv-racer-img ${rm.vehCls}" style="${filterCss}" />
                      ${isTrain
                        ? `<div class="tv-train-passengers" data-train-slot="${i}">${renderTrainWindowsHtml(r.pilots, 0)}</div>`
                        : `<div class="tv-pilot-pod" data-pilot-slot="${i}">${renderPilotInner(firstPilot, i === 0)}</div>`
                      }
                    </div>
                  </div>
                </div>
              </div>`;
            }).join("")}</div>
            <div class="tv-track-scale"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>${esc(rm.finish)}</span></div>
          </div>
          <div class="tv-panel tv-podium-panel">
            <div class="tv-panel-kicker"><span>LİDERLİK TABLOSU</span></div>
            ${racers.map((r, i) => `<div class="tv-podium-row ${i < 3 ? `rank-${i + 1}` : ""}"><div class="tv-podium-name">#${i + 1} &nbsp;${esc(r.title)}</div><div class="tv-podium-pct">%${r.pct}</div></div>`).join("")}
            <div class="tv-telemetry-box">Lider: <strong>${esc(racers[0]?.title || "-")}</strong> • Fark: <strong>+${gap}%</strong><br/>Pilotlar <strong>Setor</strong> edenlerden otomatik döner!</div>
          </div>
        </div>
      </div>`
    };
  }

  if (key === "stars") {
    const totalPages = Math.max(1, Math.ceil(an.weeklyStars.length / 10));
    const slice = an.weeklyStars.slice((subPage % totalPages) * 10, ((subPage % totalPages) + 1) * 10);
    return {
      totalPages, durMs: baseDur, slideMode: "stars", confetti: slice.length > 0, redzone: false, stinger: "HAFTANIN YILDIZLARI",
      html: `<div class="tv-slide-wrap"><div class="tv-stars-stage"><div class="tv-stars-hero"><div class="tv-stars-title">HAFTANIN YILDIZLARI • %100 FULL</div><div class="tv-stars-sub">Maşallah! ${an.weeklyStars.length} Talebe${totalPages > 1 ? ` • Sayfa ${(subPage % totalPages) + 1}/${totalPages}` : ""}</div></div>${slice.length ? `<div class="tv-stars-grid-10">${slice.map((st, i) => `<div class="tv-star-card is-compact tv-stagger" data-spot="${i}" style="--d:${i * 70}ms;"><div class="tv-star-wreath-sm"><div class="tv-star-avatar-sm">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" onerror="this.style.display='none';"/>` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div><img src="tv-assets/tv-frame-gold.png" alt="" class="tv-gold-frame-img"/></div><div class="tv-star-name-sm">${esc(st.name)}</div><div class="tv-star-meta-sm">${esc(st.meta)}</div></div>`).join("")}</div>` : `<div class="tv-center-state"><div class="tv-center-title">Haftanın Yıldızları Hazırlanıyor</div></div>`}</div></div>`
    };
  }

  if (key === "hadis_gallery") {
    const had = resolveMonthlyHadithForToday(an.bdt);
    const isImg = isTvHadisImage105(had.text);
    const gal = tvConfig.gallery.length ? tvConfig.gallery : [{ img: "medrese.jpg", caption: "Jhenaidah Farukiye Medresesi • Hayırlı Dersler" }];
    const g = gal[tvGalleryIdx % gal.length];
    return {
      totalPages: 1, durMs: Math.max(baseDur, gal.length > 1 ? 15000 : baseDur), slideMode: "normal", confetti: false, redzone: false, stinger: "HADİS-İ ŞERİF",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>HAFTALIK HADİS-İ ŞERİF &amp; MEDRESE ANILARI</span></div><span class="tv-slide-pill">${esc(had.badge)}</span></div><div class="tv-hg-grid"><div class="tv-panel tv-hadis-card">${isImg ? `<div class="tv-hadis-img-wrap"><img src="${esc(had.text.slice(4))}" class="tv-hadis-img"/></div>` : `<div class="tv-hadis-ar">${esc(had.text)}</div>`}<div class="tv-hadis-ornament-line">❖ ۞ ❖</div>${tvConfig.hadisTr ? `<div class="tv-hadis-tr-box"><div class="tv-hadis-lang">TÜRKÇE MEALİ</div><div class="tv-hadis-tr">${esc(tvConfig.hadisTr)}</div></div>` : ""}${tvConfig.hadisBn ? `<div class="tv-hadis-bn-box"><div class="tv-hadis-lang">বাংলা অর্থ</div><div class="tv-hadis-bn">${esc(tvConfig.hadisBn)}</div></div>` : ""}</div><div class="tv-panel tv-gallery-card"><div class="tv-gallery-photo-wrap"><img id="tvGallerySlideImg" src="${esc(g.img)}" class="tv-gallery-img"/><span id="tvGalleryCounter" class="tv-gallery-counter">${(tvGalleryIdx % gal.length) + 1}/${gal.length}</span><div id="tvGalleryCaption" class="tv-gallery-caption">${esc(g.caption || "Medrese Anıları")}</div></div></div></div></div>`
    };
  }

  if (key === "vocab") {
    const wk = Math.min(4, Math.max(1, Math.ceil(an.bdt.d / 7)));
    const pool = tvConfig.vocabItems.filter(v => Number(v.week || 1) === wk);
    const items = (pool.length ? pool : tvConfig.vocabItems).slice(0, 10);
    return {
      totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "normal", confetti: false, redzone: false, stinger: "TÜRKÇE KÖŞESİ",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.vocab}</span><span>HAFTANIN 10 TÜRKÇE KELİMESİ</span></div><span class="tv-slide-pill">${wk}. HAFTA • 10 KELİME</span></div><div class="tv-vocab-grid-10">${items.map((it, i) => `<div class="tv-vocab-card is-compact tv-stagger" data-spot="${i}" style="--d:${i * 60}ms;"><span class="tv-vocab-num">#${String(i + 1).padStart(2, "0")}</span><div class="tv-vocab-center"><div class="tv-vocab-tr">${esc(it.tr)}</div><div class="tv-vocab-bn">${esc(it.bn)}</div></div>${it.ex ? `<div class="tv-vocab-ex">"${esc(it.ex)}"</div>` : ""}</div>`).join("")}</div></div>`
    };
  }

  if (key === "weekly_1" || key === "weekly_2") {
    const isS2 = key === "weekly_2";
    const srcList = isS2 ? an.weeklyFlagged.slice().sort((a, b) => b.weeklyVermedi - a.weeklyVermedi || b.streak - a.streak) : an.weeklyFlagged;
    const totalPages = Math.max(1, Math.ceil(srcList.length / 8));
    const slice = srcList.slice((subPage % totalPages) * 8, ((subPage % totalPages) + 1) * 8);
    const title = isS2 ? "WEEKLY WATCHLIST • KRİTİK TAKİP" : "BU HAFTA VERMEYENLER • TAKİP PANOSU";
    if (!slice.length) {
      return { totalPages: 1, durMs: Math.round(baseDur * 1.5), slideMode: "normal", confetti: true, redzone: false, stinger: "HAFTALIK TAKİP", html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">MAŞALLAH • BU HAFTA TEMİZ!</div></div></div>` };
    }
    return {
      totalPages, durMs: Math.round(baseDur * 1.5), slideMode: "normal", confetti: false, redzone: false, stinger: isS2 ? "WEEKLY WATCHLIST" : "HAFTALIK TAKİP",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.alert}</span><span>${esc(title)}</span></div><span class="tv-slide-pill">${srcList.length} Talebe${totalPages > 1 ? ` • Sayfa ${(subPage % totalPages) + 1}/${totalPages}` : ""} • ${isS2 ? "2/2" : "1/2"}</span></div><div class="tv-weekly-grid">${slice.map((st, i) => { const b = getBadge(st, true); return `<div class="tv-weekly-row ${b.cls} tv-stagger-left" style="--d:${i * 90}ms;"><div class="tv-weekly-left">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" class="tv-mini-avatar" onerror="this.style.display='none';"/>` : `<div class="tv-mini-avatar">${esc(getInitials(st.name))}</div>`}<div><div class="tv-weekly-name">${esc(st.name)}</div><div class="tv-weekly-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>${st.missedDays?.length ? `<div class="tv-weekly-days">Günler: ${esc(st.missedDays.join(", "))}</div>` : ""}</div></div><span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span></div>`; }).join("")}</div></div>`
    };
  }

  if (key === "redzone_1" || key === "redzone_2") {
    const isS2 = key === "redzone_2";
    const cKey = tvActiveConceptKey;
    const cm = RED_CONCEPT_META[cKey] || RED_CONCEPT_META.storm;
    const list = (IS_DEMO_MODE || an.allGroupsDone) ? an.todayVermeyenler : [];
    if (!IS_DEMO_MODE && !an.allGroupsDone) {
      return {
        totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: false, redzone: false, isRed: false, stinger: "YOKLAMA BEKLENİYOR",
        html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:var(--tv-gold);"><div class="tv-center-title" style="color:var(--tv-gold-bright);">YOKLAMA BEKLENİYOR</div><div class="tv-center-desc">Tüm hocalar bugünkü yoklamasını tamamladığında Kırmızı Bölge otomatik açılacaktır.</div><div class="tv-wait-chips">${an.waitingGroups.map(g => `<span class="tv-status-pill is-wait">${esc(g.title)}</span>`).join("")}</div></div></div>`
      };
    }
    if (!list.length) {
      return {
        totalPages: 1, durMs: Math.round(baseDur * 1.5), slideMode: "redzone", concept: cKey, confetti: false, redzone: false, isRed: true, stinger: isS2 ? cm.stinger2 : cm.stinger1,
        html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:var(--tv-gold);"><div class="tv-center-title" style="color:var(--tv-gold-bright);">${an.waitingGroups.length ? "YOKLAMA BEKLENİYOR" : "ELHAMDÜLİLLAH • BUGÜN TAM KADRO!"}</div><div class="tv-wait-chips">${an.waitingGroups.map(g => `<span class="tv-status-pill is-wait">${esc(g.title)}</span>`).join("")}</div></div></div>`
      };
    }
    const totalPages = Math.max(1, Math.ceil(list.length / 8));
    const pageIdx = subPage % totalPages;
    const slice = list.slice(pageIdx * 8, (pageIdx + 1) * 8);
    const title = isS2 ? cm.s2Title : `${cm.s1Title} • ${cm.s1Stamp}`;
    const stamp = isS2 ? cm.s2Stamp : cm.s1Stamp;
    return {
      totalPages, durMs: Math.round(baseDur * 1.5), slideMode: "redzone", concept: cKey, confetti: false, redzone: cKey === "storm" || cKey === "lava" || cKey === "radar", isRed: true, stinger: isS2 ? cm.stinger2 : cm.stinger1,
      html: renderRedZonePageHtml(slice, pageIdx, totalPages, isS2 ? 2 : 1, title, stamp, `${list.length} Talebe`)
    };
  }

  if (key === "manevi") {
    const m = an.manevi;
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false, stinger: "MANEVİ PROGRAM",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.mic}</span><span>HAFTALIK MANEVİ PROGRAM</span></div><span class="tv-slide-pill">${m.weekNo}. HAFTA</span></div><div class="tv-manevi-layout"><div class="tv-panel tv-manevi-hero"><div class="tv-manevi-kicker">MANEVİ SOHBET</div><div class="tv-manevi-mevzu">${esc(m.mevzu)}</div><div class="tv-manevi-speaker">Görevli Hoca: ${esc(m.sohbetHoca)}</div></div><div class="tv-manevi-duties"><div class="tv-panel tv-manevi-duty-card"><div class="tv-duty-lbl">SALI • AŞIR-I ŞERİF</div><div class="tv-duty-person">${esc(m.saliHoca)}</div></div><div class="tv-panel tv-manevi-duty-card is-highlight"><div class="tv-duty-lbl">PERŞEMBE • KASİDE-İ BÜRDE</div><div class="tv-duty-person">${esc(m.burdeHoca)}</div></div><div class="tv-panel tv-manevi-duty-card"><div class="tv-duty-lbl">CUMA • AŞIR-I ŞERİF</div><div class="tv-duty-person">${esc(m.cumaStudent)}</div><div class="tv-duty-sub">${esc(m.cumaGroup)}</div></div></div></div></div>`
    };
  }

  return {
    totalPages: 1, durMs: 32000, slideMode: "stars", confetti: true, redzone: false, isVideo: true, stinger: "ÖZEL YAYIN",
    html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(tvConfig.specialVideoTitle)}</span></div></div><div class="tv-video-shell"><div class="tv-video-frame"><video id="tvSpecialVideoEl" class="tv-video-el" src="${esc(tvConfig.specialVideoUrl)}" autoplay playsinline ${tvConfig.specialVideoMuted ? "muted" : ""}></video></div></div></div>`
  };
}

function applyThemeAttributes() {
  const th = normalizeSignatureTheme(tvConfig.theme); tvConfig.theme = th;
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
  let idx = 0; cards[0].classList.add("is-spotlight");
  tvSpotlightTimer = setInterval(() => { cards.forEach(c => c.classList.remove("is-spotlight")); idx = (idx + 1) % cards.length; cards[idx].classList.add("is-spotlight"); }, 2000);
}

function startGallerySlideshow5s() {
  clearInterval(tvGalleryInterval);
  const gal = tvConfig.gallery;
  if (!Array.isArray(gal) || gal.length <= 1 || tvPaused) return;
  tvGalleryInterval = setInterval(() => {
    tvGalleryIdx = (tvGalleryIdx + 1) % gal.length;
    const g = gal[tvGalleryIdx];
    const img = $("tvGallerySlideImg"), cap = $("tvGalleryCaption"), cnt = $("tvGalleryCounter");
    if (img && g) img.src = g.img;
    if (cap && g) cap.textContent = g.caption || "Medrese Anıları";
    if (cnt) cnt.textContent = `${tvGalleryIdx + 1}/${gal.length}`;
  }, 5000);
}

function startRacePilotRotation(mode) {
  clearInterval(tvPilotInterval);
  if (!tvLastRaceList.length || tvPaused) return;
  tvPilotTick = 0;
  const intervalMs = mode === "train" ? 3000 : 2500;
  tvPilotInterval = setInterval(() => {
    tvPilotTick++;
    if (mode === "train") {
      document.querySelectorAll("[data-train-slot]").forEach(el => {
        const idx = Number(el.getAttribute("data-train-slot"));
        const r = tvLastRaceList[idx];
        if (r && r.pilots && r.pilots.length > 4) el.innerHTML = renderTrainWindowsHtml(r.pilots, tvPilotTick);
      });
    } else {
      document.querySelectorAll("[data-pilot-slot]").forEach(el => {
        const idx = Number(el.getAttribute("data-pilot-slot"));
        const r = tvLastRaceList[idx];
        if (r && r.pilots && r.pilots.length > 1) {
          const p = r.pilots[tvPilotTick % r.pilots.length];
          el.innerHTML = renderPilotInner(p, idx === 0);
        }
      });
    }
  }, intervalMs);
}

function showCurrentSlide(resetSub = true, useStinger = true) {
  clearTimeout(tvSlideTimer); clearTimeout(tvSubPageTimer); clearInterval(tvGalleryInterval); clearInterval(tvPilotInterval);
  const an = computeAllTvAnalytics();
  tvSlides = buildActiveSlidesList(an);
  if (tvSlideIdx >= tvSlides.length) tvSlideIdx = 0;
  if (resetSub) tvSubPage = 0;
  if (tvSlideIdx === 0 && resetSub) {
    tvActiveConceptKey = getActiveConceptForTour();
    tvActiveRaceMode = getActiveRaceModeForTour();
  }

  const key = tvSlides[tvSlideIdx];
  const rendered = renderSlideHtml(key, an, tvSubPage);
  window._tvLastRenderedTotalPages93 = Number(rendered && rendered.totalPages) || 1;

  const commitStage = () => {
    applyThemeAttributes(); updateHeaderClockAndTicker(an);
    if ($("tvSlideCounter")) $("tvSlideCounter").textContent = `${tvSlideIdx + 1}/${tvSlides.length}`;
    if ($("tvSlideDots")) $("tvSlideDots").innerHTML = tvSlides.map((_, i) => `<span class="tv-dot ${i === tvSlideIdx ? "active" : ""}"></span>`).join("");
    document.body.setAttribute("data-slide-mode", rendered.slideMode || "normal");
    document.body.setAttribute("data-slide-key", key || "today");
    document.body.setAttribute("data-red-concept", rendered.concept || tvActiveConceptKey);
    document.body.setAttribute("data-race-mode", rendered.raceMode || tvActiveRaceMode);
    if ($("tvStage")) $("tvStage").innerHTML = rendered.html;
    fx.confetti = Boolean(rendered.confetti);
    fx.redzone = Boolean(rendered.redzone);
    fx.concept = rendered.concept || tvActiveConceptKey;
    fx.bolts = []; if (fx.redzone && fx.concept === "storm") fx.nextBoltMs = performance.now() + 360;
    startSpotlightWalk();
    if (key === "hadis_gallery") startGallerySlideshow5s();
    if (key === "race") startRacePilotRotation(rendered.raceMode || tvActiveRaceMode);
    fitTvCanvas();
  };

  if (useStinger) playStinger(rendered.stinger, rendered.isRed, commitStage);
  else commitStage();

  const dur = rendered.durMs || (tvConfig.slideSec || 16) * 1000;
  tvCurrentDurationMs = dur; tvSlideStartMs = Date.now();
  cancelAnimationFrame(tvProgressRaf);
  if (window._tvProgIv75) clearInterval(window._tvProgIv75);
  const _pfEl75 = $("tvProgressFill");
  if (_pfEl75) { _pfEl75.style.width = "100%"; _pfEl75.style.transformOrigin = "left center"; _pfEl75.style.transform = "scaleX(0)"; }
  window._tvProgIv75 = setInterval(() => {
    if (!tvPaused && $("tvProgressFill")) {
      const ratio = Math.max(0, Math.min(1, (Date.now() - tvSlideStartMs) / dur));
      $("tvProgressFill").style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }, 150);

  if (!tvPaused) {
    if (rendered.totalPages > 1 && tvSubPage + 1 < rendered.totalPages) tvSubPageTimer = setTimeout(() => { tvSubPage++; showCurrentSlide(false, false); }, dur);
    else tvSlideTimer = setTimeout(() => {
      if (tvSlides.length === 1 && tvSlides[0] === "morning") {
        tvSubPage = 0;
        showCurrentSlide(false, false);
        return;
      }
      const nextIdx = (tvSlideIdx + 1) % tvSlides.length;
      if (nextIdx === 0) tvTourCount++;
      tvSlideIdx = nextIdx;
      showCurrentSlide(true, true);
    }, dur);
  }
}

function checkAccessKeyLock() {
  if (IS_DEMO_MODE) { tvUnlocked = true; return true; }
  const req = String(tvConfig.accessKey || "").trim(); if (!req) { tvUnlocked = true; return true; }
  const uk = (new URLSearchParams(window.location.search).get("k") || "").trim();
  let sk = ""; try { sk = localStorage.getItem("farukiye_tv_key_v1") || ""; } catch (_) {}
  if (uk === req || sk === req) { try { localStorage.setItem("farukiye_tv_key_v1", req); } catch (_) {} tvUnlocked = true; $("tvLockOverlay")?.classList.add("hidden"); return true; }
  $("tvLockOverlay")?.classList.remove("hidden"); return false;
}

async function refreshLoop(isFirst = false, checkBreaking = false) {
  const badge = $("tvLiveBadge");
  try {
    await fetchLiveTvData();
    if (badge) { badge.innerHTML = IS_DEMO_MODE ? '<i class="tv-live-dot"></i> DEMO' : `<i class="tv-live-dot"></i> ${(typeof isBn87 === 'function' && isBn87()) ? 'লাইভ' : 'LIVE'}`; badge.classList.remove("is-offline"); }
    if (!checkAccessKeyLock()) return;
    const an = computeAllTvAnalytics();
    const nowDone = new Set(an.groupStatuses.filter(g => !g.waiting).map(g => g.id));
    if (checkBreaking && !isFirst) nowDone.forEach(gid => { if (!lastDoneGroupSet.has(gid)) { const g = an.groupStatuses.find(x => x.id === gid); if (g) showBreakingNews(`${g.title} Grubu yoklamasını kaydetti (${g.vermedi === 0 ? "Tam Kadro!" : `${g.vermedi} Vermedi`})`, g.vermedi === 0); } });
    lastDoneGroupSet = nowDone;
    if (isFirst) { tvActiveConceptKey = getActiveConceptForTour(); tvActiveRaceMode = getActiveRaceModeForTour(); showCurrentSlide(true, false); connectRealtimeSocket(); }
    else { applyThemeAttributes(); updateHeaderClockAndTicker(an); }
  } catch (err) {
    if (badge) { badge.innerHTML = `<i class="tv-live-dot"></i> ${(typeof isBn87 === 'function' && isBn87()) ? 'অপেক্ষমাণ' : 'WAITING'}`; badge.classList.add("is-offline"); }
    if (isFirst && $("tvStage")) { const _bn = (typeof isBn87 === "function" && isBn87()); $("tvStage").innerHTML = `<div class="tv-center-state"><div class="tv-center-title">${_bn ? "সংযোগের অপেক্ষায়..." : "Waiting for Connection..."}</div><div class="tv-center-desc">${esc(err.message || err)}</div></div>`; setTimeout(() => void refreshLoop(true), 7000); }
  }
}

function demoJumpToSlide51(slideKey) {
  tvDemoForceMorning50 = false;
  $("demoMorningBtn")?.classList.remove("is-on");
  tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
  tvSlideIdx = Math.max(0, tvSlides.indexOf(slideKey));
  showCurrentSlide(true, true);
}
if (IS_DEMO_MODE && $("tvDemoBar")) {
  document.body.classList.add("is-demo-mode");
  $("tvDemoBar").classList.remove("hidden");
  $("demoThemeSel")?.addEventListener("change", e => { tvConfig.theme = normalizeSignatureTheme(e.target.value); applyThemeAttributes(); });
  $("demoRaceSel")?.addEventListener("change", e => { tvActiveRaceMode = e.target.value; demoJumpToSlide51("race"); });
  $("demoRedSel")?.addEventListener("change", e => { tvActiveConceptKey = e.target.value; demoJumpToSlide51("redzone_1"); });
  $("demoVocabToggleBtn")?.addEventListener("click", () => demoJumpToSlide51("vocab"));
  $("demoStarsToggleBtn")?.addEventListener("click", () => demoJumpToSlide51("stars"));
  $("demoRedToggleBtn")?.addEventListener("click", () => demoJumpToSlide51("redzone_1"));
}

$("tvPrevSlideBtn")?.addEventListener("click", () => { tvSlideIdx = (tvSlideIdx - 1 + tvSlides.length) % tvSlides.length; showCurrentSlide(true, true); });
$("tvNextSlideBtn")?.addEventListener("click", () => { tvSlideIdx = (tvSlideIdx + 1) % tvSlides.length; showCurrentSlide(true, true); });
$("tvPauseBtn")?.addEventListener("click", () => { tvPaused = !tvPaused; if ($("tvPauseBtn")) $("tvPauseBtn").textContent = tvPaused ? "▶" : "⏸"; if (!tvPaused) showCurrentSlide(false, false); });
$("tvFsBtn")?.addEventListener("click", () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (_) {} });
$("tvKeySubmitBtn")?.addEventListener("click", () => { const v = ($("tvKeyInput")?.value || "").trim(); if (v === tvConfig.accessKey) { try { localStorage.setItem("farukiye_tv_key_v1", v); } catch (_) {} tvUnlocked = true; $("tvLockOverlay")?.classList.add("hidden"); showCurrentSlide(true, false); } else if ($("tvLockError")) { $("tvLockError").textContent = (typeof isBn87 === "function" && isBn87()) ? "ভুল অ্যাক্সেস কী!" : "Invalid access key!"; $("tvLockError").classList.remove("hidden"); } });
document.addEventListener("keydown", e => { if (!tvUnlocked) return; if (e.key === "ArrowRight") $("tvNextSlideBtn")?.click(); else if (e.key === "ArrowLeft") $("tvPrevSlideBtn")?.click(); else if (e.key === " ") { e.preventDefault(); $("tvPauseBtn")?.click(); } });

setInterval(() => { try { updateHeaderClockAndTicker(null); } catch (_) {} }, 1000);
setInterval(() => { if (tvUnlocked && !IS_DEMO_MODE) void refreshLoop(false, true); }, 120000);
window.addEventListener("DOMContentLoaded", () => {
  try { fitTvCanvas(); } catch (_) {}
  try { startAmbientCanvasLoop(); } catch (_) {}
  try { updateHeaderClockAndTicker(null); } catch (e) { console.warn("TV header init:", e); }
  void refreshLoop(true);
});


// ============================================================================
// v=ist50 MODÜLÜ:
// 1) Cosmic Lunar 3D Hicri Takvim (100% Yerel + Rukyat Offset + Ay Fazı + Ramazan/Kandil/Kurban)
// 2) Sabahın İlkleri (05:30–11:45 Tek Slayt + Podyum + En Hızlı Grup + Canlı Flaş)
// 3) En Uzun Seri (30 Günlük Pozitif Devamlılık) + Cüz/Tur Kutlama
// 4) Misafir Modu + Özel Duyuru + Namaz Huşu Ekranı + Gece Uyku (Anti Burn-in) + Zil Sesi + Uzaktan Kumanda
// ============================================================================
const HIJRI_MONTHS_TR = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Receb", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
const HIJRI_MONTHS_AR = ["مُحَرَّم", "صَفَر", "رَبِيعُ الْأَوَّل", "رَبِيعُ الْآخِر", "جُمَادَى الْأُولَى", "جُمَادَى الْآخِرَة", "رَجَب", "شَعْبَان", "رَمَضَان", "شَوَّال", "ذُو الْقَعْدَة", "ذُو الْحِجَّة"];
const AR_DIGITS_50 = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
function toArNum50(n) { return String(n).replace(/\d/g, d => AR_DIGITS_50[Number(d)] || d); }

function gregToJd50(y, m, d) {
  let yy = y, mm = m;
  if (mm <= 2) { yy -= 1; mm += 12; }
  const A = Math.floor(yy / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524;
}
function hijriToJd50(hy, hm, hd) {
  return Math.floor((11 * hy + 3) / 30) + 354 * hy + 30 * hm - Math.floor((hm - 1) / 2) + hd + 1948440 - 385;
}
function jdToHijri50(jd) {
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719)) + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
  l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  const hm = Math.floor((24 * l) / 709);
  const hd = l - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;
  return { hy, hm, hd };
}
function jdToGregStr50(jd) {
  const z = jd;
  const alpha = Math.floor((z - 1867216.25) / 36524.25);
  const A = z + 1 + alpha - Math.floor(alpha / 4);
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  return `${day} ${MONTHS_TR[Math.max(0, Math.min(11, month - 1))]} ${year}`;
}

function getHijriBundle50(bdt) {
  const off = Number(tvConfig.hijriOffset) || 0;
  const todayJd = gregToJd50(bdt.y, bdt.m + 1, bdt.d) + off;
  const { hy, hm, hd } = jdToHijri50(todayJd);

  function nextHijriEvent(title, targetM, targetD, sub) {
    let ty = hy;
    let tjd = hijriToJd50(ty, targetM, targetD);
    if (tjd < todayJd) { ty++; tjd = hijriToJd50(ty, targetM, targetD); }
    const days = Math.max(0, tjd - todayJd);
    return { title, days, hijriLabel: `${targetD} ${HIJRI_MONTHS_TR[targetM - 1]} ${ty}`, gregLabel: jdToGregStr50(tjd - off), sub };
  }

  const ramazan = hm === 9
    ? { title: "RAMAZAN-I ŞERİF", days: 0, inMonth: true, hijriLabel: `${hd}. Gün • Mübarek Ay`, gregLabel: `Bayrama ${Math.max(0, 30 - hd)} gün` }
    : nextHijriEvent("RAMAZAN-I ŞERİF", 9, 1, "1 Ramazan");

  const kandils = [
    nextHijriEvent("REGAİB KANDİLİ", 7, 4, "Receb"),
    nextHijriEvent("MİRAÇ KANDİLİ", 7, 27, "27 Receb"),
    nextHijriEvent("BERAT KANDİLİ", 8, 15, "15 Şaban"),
    nextHijriEvent("KADİR GECESİ", 9, 27, "27 Ramazan"),
    nextHijriEvent("MEVLİD KANDİLİ", 3, 12, "12 Rebiülevvel")
  ].sort((a, b) => a.days - b.days);

  const kurban = nextHijriEvent("KURBAN BAYRAMI", 12, 10, "10 Zilhicce");

  return {
    hy, hm, hd,
    trText: `${hd} ${HIJRI_MONTHS_TR[hm - 1] || ""} ${hy}`,
    arText: `${toArNum50(hd)} ${HIJRI_MONTHS_AR[hm - 1] || ""} ${toArNum50(hy)}`,
    monthName: HIJRI_MONTHS_TR[hm - 1] || "",
    ramazan, kandil: kandils[0], kurban
  };
}

function renderMoonPhaseShadowSvg50(hd) {
  // Gerçek Hicri güne göre Ay Fazı gölge maskesi (1-3 ince hilal, 14-15 dolunay, 27-29 son hilal)
  const phase = Math.max(0, Math.min(1, (hd - 1) / 29.53));
  const illum = 0.5 * (1 - Math.cos(phase * 2 * Math.PI));
  if (illum > 0.93) return ""; // Dolunay
  const waxing = phase <= 0.5;
  const rx = Math.abs(Math.cos(phase * 2 * Math.PI)) * 100;
  // Shadow covers left half when waxing, right half when waning
  let path = "";
  if (waxing) {
    const sweepInner = phase < 0.25 ? 1 : 0;
    path = `M 100 0 A 100 100 0 0 0 100 200 A ${rx.toFixed(1)} 100 0 0 ${sweepInner} 100 0 Z`;
  } else {
    const sweepInner = phase < 0.75 ? 0 : 1;
    path = `M 100 0 A 100 100 0 0 1 100 200 A ${rx.toFixed(1)} 100 0 0 ${sweepInner} 100 0 Z`;
  }
  return `<svg class="tv-moon-phase-svg" viewBox="0 0 200 200"><defs><filter id="mBlur"><feGaussianBlur stdDeviation="3.2"/></filter></defs><path d="${path}" fill="rgba(4, 8, 22, 0.88)" filter="url(#mBlur)"/></svg>`;
}

// SOFT AUDIO CHIME (WebAudio API • 0 Harici Ses Dosyası)
let tvAudioCtx50 = null;
let tvLastChimeKey50 = "";
function playSoftChime50(kind = "gentle") {
  if (!tvConfig.soundChime) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!tvAudioCtx50) tvAudioCtx50 = new Ctx();
    if (tvAudioCtx50.state === "suspended") tvAudioCtx50.resume().catch(() => {});
    const now = tvAudioCtx50.currentTime;
    const notes = kind === "celebrate" ? [523.25, 659.25, 783.99, 1046.5] : (kind === "podium" ? [587.33, 880.0] : [523.25, 659.25]);
    notes.forEach((freq, i) => {
      const osc = tvAudioCtx50.createOscillator();
      const gain = tvAudioCtx50.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.0001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.65);
      osc.connect(gain); gain.connect(tvAudioCtx50.destination);
      osc.start(now + i * 0.14); osc.stop(now + i * 0.14 + 0.7);
    });
  } catch (_) {}
}
document.addEventListener("click", () => { try { if (tvAudioCtx50 && tvAudioCtx50.state === "suspended") tvAudioCtx50.resume(); } catch (_) {} }, { passive: true });

// SABAHIN İLKLERİ & EN UZUN SERİ ANALİZİ
let tvDemoForceMorning50 = false, tvDemoForceNotice50 = false, tvDemoForceNamaz50 = false, tvDemoForceSleep50 = false;
let tvSeenMorningIds50 = new Set(), tvSeenMilestoneTs50 = 0, tvLastRemoteTs50 = 0;

function isMorningWindowNow50(bdt) {
  if (tvDemoForceMorning50) return true;
  if (IS_DEMO_MODE || !tvConfig.morningEnabled) return false;
  const s = parseHhMmToSec(tvConfig.morningStart || "05:30") / 60;
  const e = parseHhMmToSec(tvConfig.morningEnd || "11:45") / 60;
  return bdt.mins >= s && bdt.mins <= e;
}

function isSleepWindowNow50(bdt) {
  if (tvDemoForceSleep50) return true;
  if (IS_DEMO_MODE || !tvConfig.sleepEnabled) return false;
  const s = parseHhMmToSec(tvConfig.sleepStart || "21:45") / 60;
  const e = parseHhMmToSec(tvConfig.sleepEnd || "04:45") / 60;
  return s > e ? (bdt.mins >= s || bdt.mins < e) : (bdt.mins >= s && bdt.mins < e);
}

function formatIsoToBdtHhMm50(isoStr) {
  if (!isoStr) return "";
  if (/^\d{2}:\d{2}/.test(isoStr)) return isoStr.slice(0, 5);
  try {
    const dt = new Date(isoStr);
    if (isNaN(dt.getTime())) return "";
    const bdt = new Date(dt.getTime() + 6 * 3600000);
    return `${String(bdt.getUTCHours()).padStart(2, "0")}:${String(bdt.getUTCMinutes()).padStart(2, "0")}`;
  } catch (_) { return ""; }
}

function computeMorningAndStreaks50(an) {
  const bdt = an.bdt, todayISO = bdt.iso;
  const tapMap = (tvConfig.morningTaps && tvConfig.morningTaps.dateISO === todayISO && tvConfig.morningTaps.entries) ? tvConfig.morningTaps.entries : {};
  const fastestGroup = (tvConfig.morningTaps && tvConfig.morningTaps.dateISO === todayISO && tvConfig.morningTaps.fastestGroup) ? tvConfig.morningTaps.fastestGroup : null;

  const stLookup = new Map();
  tvStudents.forEach(s => { const g = tvGroups.find(x => x.id === s.group); stLookup.set(s.id, { name: formatName(s.name), groupTitle: g ? g.title : s.group, neviLabel: g ? getNeviLabel(g.nevi) : "Hafızlık", photoUrl: s.photoUrl }); });
  tvHzStudents.forEach(h => { const g = tvGroups.find(x => x.id === h.group); stLookup.set(h.id, { name: formatName(h.name), groupTitle: g ? g.title : "Hazırlık", neviLabel: "Hazırlık", photoUrl: h.photoUrl }); });

  const earlyList = [];
  const allTodayLogs = tvLogs.concat(tvHzLogs).filter(l => l.date === todayISO && isVerdi(l.status));
  const seen = new Set();
  allTodayLogs.forEach((l, idx) => {
    if (seen.has(l.studentId)) return;
    seen.add(l.studentId);
    const info = stLookup.get(l.studentId);
    if (!info) return;
    const rawTap = tapMap[l.studentId] || formatIsoToBdtHhMm50(l.updatedAt) || (IS_DEMO_MODE ? `06:${String(22 + idx * 5).padStart(2, "0")}` : "");
    const sortKey = rawTap ? parseHhMmToSec(rawTap) : (90000 + idx);
    earlyList.push({ id: l.studentId, ...info, timeStr: rawTap ? rawTap.slice(0, 5) : "Verdi", sortKey });
  });
  earlyList.sort((a, b) => a.sortKey - b.sortKey);

  // Positive 30-day Consecutive Setor Streak
  const logBySt = new Map();
  tvLogs.forEach(l => logBySt.set(`${l.date}__${l.studentId}`, l.status));
  tvHzLogs.forEach(l => logBySt.set(`${l.date}__${l.studentId}`, l.status));
  const streaks = [];
  const allStudents = tvStudents.map(s => ({ ...s, isHz: false })).concat(tvHzStudents.map(h => ({ ...h, isHz: true })));
  allStudents.forEach(st => {
    let cur = todayISO, count = 0;
    for (let step = 0; step < 30; step++) {
      if (!isHolidayForGroup(st.group, cur)) {
        const val = logBySt.get(`${cur}__${st.id}`) || "";
        if (isVerdi(val)) count++;
        else if (isVermedi(val)) break;
        else if (step > 0 && !val) break;
      }
      cur = addDaysISO(cur, -1);
    }
    if (IS_DEMO_MODE && count >= 1) count = Math.max(count, 10 + (st.name.length % 12));
    if (count >= 2) {
      const g = tvGroups.find(x => x.id === st.group);
      streaks.push({ id: st.id, name: formatName(st.name), groupTitle: g ? g.title : st.group, neviLabel: st.isHz ? "Hazırlık" : (g ? getNeviLabel(g.nevi) : "Hafızlık"), photoUrl: st.photoUrl, streak: count });
    }
  });
  streaks.sort((a, b) => b.streak - a.streak || a.name.localeCompare(b.name, "tr"));

  // Compute fastest group fallback from completed groups
  let fastGrp = fastestGroup;
  if (!fastGrp && an.groupStatuses.length) {
    const donePerfect = an.groupStatuses.find(g => !g.waiting && g.vermedi === 0 && g.verdi > 0);
    if (donePerfect) fastGrp = { title: donePerfect.title, time: earlyList[earlyList.length - 1]?.timeStr || `${bdt.hh}:${bdt.mm}` };
  }

  return { earlyList, streaks: streaks.slice(0, 16), fastestGroup: fastGrp };
}

function renderHijriSlide50(bdt) {
  const hb = getHijriBundle50(bdt);
  const remSecToday = Math.max(0, 86400 - bdt.secs);
  const liveRem = fmtSec(remSecToday);
  const R = 46, C = 2 * Math.PI * R;
  const cards = [
    { ...hb.ramazan, pct: Math.max(8, Math.min(100, Math.round(100 - (hb.ramazan.days / 354) * 100))), extra: hb.ramazan.inMonth ? hb.ramazan.gregLabel : hb.ramazan.gregLabel, liveClock: !hb.ramazan.inMonth ? liveRem : "" },
    { ...hb.kandil,  pct: Math.max(12, Math.min(100, Math.round(100 - (hb.kandil.days / 120) * 100))),  extra: `${hb.kandil.hijriLabel} • ${hb.kandil.gregLabel}` },
    { ...hb.kurban,  pct: Math.max(8, Math.min(100, Math.round(100 - (hb.kurban.days / 354) * 100))),  extra: `${hb.kurban.hijriLabel} • ${hb.kurban.gregLabel}` }
  ];
  return {
    totalPages: 1, durMs: Math.max((tvConfig.slideSec || 16) * 1000, 18000), slideMode: "hijri", confetti: false, redzone: false, stinger: "HİCRİ TAKVİM",
    html: `<div class="tv-slide-wrap"><div class="tv-hijri-stage">
      <div class="tv-hijri-hero">
        <div class="tv-moon-box">
          <div class="tv-moon-aura"></div>
          <div class="tv-moon-sphere">
            <img src="tv-assets/tv-hijri-moon-3d.png?v=50" alt="" class="tv-moon-img" />
            ${renderMoonPhaseShadowSvg50(hb.hd)}
          </div>
        </div>
        <div class="tv-hijri-date-col">
          <div class="tv-hijri-ar">${esc(hb.arText)}</div>
          <div class="tv-hijri-tr">${esc(hb.trText)}</div>
          <div class="tv-hijri-greg">${esc(bdt.dateText)}</div>
          <div class="tv-hijri-rule"></div>
          <div class="tv-hijri-sub">HİCRİ TAKVİM • ${esc(hb.monthName.toUpperCase())} AYI • JHENAİDAH FARUKİYE</div>
        </div>
      </div>
      <div class="tv-hijri-cards">${cards.map((c, idx) => `
        <div class="tv-hijri-card tv-stagger" style="--d:${idx * 120}ms;">
          <div class="tv-hijri-ring-wrap">
            <svg class="tv-hijri-ring-svg" viewBox="0 0 112 112">
              <defs><linearGradient id="tvHijriGold_${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs>
              <circle class="tv-hijri-ring-bg" cx="56" cy="56" r="${R}"/>
              <circle class="tv-hijri-ring-fg" style="stroke:url(#tvHijriGold_${idx});" cx="56" cy="56" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - c.pct / 100)).toFixed(1)}"/>
            </svg>
            <div class="tv-hijri-ring-lbl">${c.days === 0 ? "★" : c.days}</div>
          </div>
          <div>
            <div class="tv-hijri-card-kicker">${esc(c.title)}</div>
            <div class="tv-hijri-card-big">${c.inMonth ? "MÜBAREK AY" : (c.days === 0 ? "BUGÜN!" : `${c.days} GÜN`)}</div>
            <div class="tv-hijri-card-meta">${c.liveClock ? `<span id="tvHijriLiveClock" style="color:#fde047;font-weight:800;">${esc(c.liveClock)}</span> • ` : ""}${esc(c.extra)}</div>
          </div>
        </div>`).join("")}
      </div>
    </div></div>`
  };
}

function renderMorningSlide50(an, subPage) {
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));
  const restSlice = rest.slice((subPage % totalPages) * 6, ((subPage % totalPages) + 1) * 6);
  const gridCls = restSlice.length <= 3 ? "is-single-row" : "is-two-rows";
  const orderedTop = [];
  if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
  if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
  if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

  return {
    totalPages, durMs: 14000, slideMode: "morning", confetti: false, redzone: false, stinger: "SABAHIN İLKLERİ",
    html: `<div class="tv-slide-wrap"><div class="tv-morning-stage">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">🌅</span><span>SABAHIN İLKLERİ • İLK DERS VERENLER</span></div>
        <span class="tv-slide-pill">${list.length} Talebe Verdi • Canlı Sıralama</span>
      </div>
      ${ms.fastestGroup ? `<div class="tv-fastest-banner">⚡ GÜNÜN EN HIZLI GRUBU: ${esc(ms.fastestGroup.title)} • ${esc(ms.fastestGroup.time)}</div>` : ""}
      ${list.length ? `
        <div class="tv-morning-podium">${orderedTop.map(({ rank, st }) => `
          <div class="tv-mp-card ${rank === 1 ? "is-first" : ""}">
            <div class="tv-mp-rank">${rank === 1 ? "🥇 1. İLK VEREN" : (rank === 2 ? "🥈 2. İLK VEREN" : "🥉 3. İLK VEREN")}</div>
            <div class="tv-mp-avatar">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
            <div class="tv-mp-name">${esc(st.name)}</div>
            <div class="tv-mp-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
            <span class="tv-mp-time">⏰ ${esc(st.timeStr)}</span>
          </div>`).join("")}
        </div>
        ${restSlice.length ? `<div class="tv-morning-grid ${gridCls}">${restSlice.map((st, idx) => `
          <div class="tv-mg-row">
            <div class="tv-mg-left">
              <span class="tv-mg-num">#${(subPage % totalPages) * 6 + idx + 4}</span>
              <div class="tv-mg-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
              <div style="min-width:0;"><div class="tv-mg-name">${esc(st.name)}</div><div class="tv-mg-grp">${esc(st.groupTitle)}</div></div>
            </div>
            <span class="tv-mg-time">⏰ ${esc(st.timeStr)}</span>
          </div>`).join("")}</div>` : ""}
      ` : `<div class="tv-center-state"><div class="tv-center-title">🌅 Hayırlı Sabahlar • Ders Başladı!</div><div class="tv-center-desc">İlk dersini veren talebeler anında bu podyumda sıralanacaktır.</div></div>`}
    </div></div>`
  };
}

function renderStreakSlide50(an, subPage) {
  const ms = computeMorningAndStreaks50(an);
  const list = ms.streaks;
  const totalPages = Math.max(1, Math.ceil(list.length / 8));
  const slice = list.slice((subPage % totalPages) * 8, ((subPage % totalPages) + 1) * 8);
  return {
    totalPages, durMs: (tvConfig.slideSec || 16) * 1000, slideMode: "stars", confetti: slice.length > 0, redzone: false, stinger: "EN UZUN SERİ",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">🔥</span><span>EN UZUN SERİ • DÜZENLİ EZBER ŞAMPİYONLARI</span></div>
        <span class="tv-slide-pill">Son 30 Gün • Kesintisiz Seri</span>
      </div>
      ${slice.length ? `<div class="tv-streak-grid">${slice.map((st, i) => {
        const rk = (subPage % totalPages) * 8 + i + 1;
        return `<div class="tv-streak-row ${rk <= 3 ? "is-top" : ""} tv-stagger-left" style="--d:${i * 80}ms;">
          <div class="tv-weekly-left">
            ${st.photoUrl ? `<img src="${esc(st.photoUrl)}" class="tv-mini-avatar" onerror="this.style.display='none';"/>` : `<div class="tv-mini-avatar">${esc(getInitials(st.name))}</div>`}
            <div><div class="tv-weekly-name">#${rk} ${esc(st.name)}</div><div class="tv-weekly-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div></div>
          </div>
          <span class="tv-streak-pill">🔥 ${st.streak} GÜN ÜST ÜSTE</span>
        </div>`;
      }).join("")}</div>` : `<div class="tv-center-state"><div class="tv-center-title">🔥 Seri Şampiyonları Hazırlanıyor</div></div>`}
    </div></div>`
  };
}

// OVERLAY & SYSTEM STATE CONTROLLER (Özel Duyuru, Namaz Huşu, Uyku Modu, Misafir, Uzaktan Kumanda)
let tvSleepDriftStep50 = 0;
function updateIst50OverlaysAndModes() {
  const bdt = getBdtNow();
  if ($("tvHijriLiveClock")) $("tvHijriLiveClock").textContent = fmtSec(Math.max(0, 86400 - bdt.secs));

  // 1. Misafir Modu Pili
  if ($("tvGuestWelcomeBadge")) $("tvGuestWelcomeBadge").classList.toggle("hidden", !tvConfig.guestMode);
  if ($("tvSoundBtn")) $("tvSoundBtn").textContent = tvConfig.soundChime ? "🔔" : "🔕";

  // 2. Özel Ekran Duyurusu (Yalnızca aktif & süresi dolmamışsa görünür!)
  const notOv = $("tvNoticeOverlay");
  const sn = tvConfig.specialNotice;
  const noticeValid = tvDemoForceNotice50 || Boolean(sn && sn.active && String(sn.message || "").trim() && (!sn.expiresAt || Date.now() < Number(sn.expiresAt)));
  if (notOv) {
    notOv.classList.toggle("hidden", !noticeValid);
    if (noticeValid) {
      if ($("tvNoticeTitle")) $("tvNoticeTitle").textContent = (sn && sn.title) || "Önemli Duyuru";
      if ($("tvNoticeBody")) $("tvNoticeBody").textContent = (sn && sn.message) || "Saat 15:00'te genel temizlik ve kontrol vardır.";
      if ($("tvNoticeTimer")) {
        if (sn && sn.expiresAt) {
          const remM = Math.max(1, Math.ceil((Number(sn.expiresAt) - Date.now()) / 60000));
          $("tvNoticeTimer").textContent = `Otomatik kapanmaya ~${remM} dakika`;
        } else $("tvNoticeTimer").textContent = "";
      }
    }
  }

  // 3. Namaz Vakti Huşu Ekranı (v=ist98 single-pass custom weekday + astronomical weekend + override!)
  const namazOv = $("tvNamazOverlay");
  const isWeekend = bdt.dow === 0 || (bdt.dow === 6 && bdt.mins >= 780);
  const durSec78 = (Number(tvConfig.namazDurMin) || 15) * 60;
  const nSrc = isWeekend
    ? calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d)
    : ((Array.isArray(tvConfig.namazCustomSlots) && tvConfig.namazCustomSlots.length === 5) ? tvConfig.namazCustomSlots : WEEKDAY_MADRASAH_NAMAZ);
  const nList = nSrc.map(n => ({ ...n, sec: parseHhMmToSec(n.time), endSec: parseHhMmToSec(n.time) + durSec78 }));
  const curN = nList.find(n => bdt.secs >= n.sec && bdt.secs < n.endSec);
  const nOv78 = tvConfig.namazOverride;
  let showNamaz = tvDemoForceNamaz50 || (tvConfig.namazScreenEnabled && !IS_DEMO_MODE && Boolean(curN));
  if (!IS_DEMO_MODE && nOv78) {
    if (nOv78.mode === "force_on" && (!nOv78.expiresAt || Date.now() < Number(nOv78.expiresAt))) showNamaz = true;
    else if (nOv78.mode === "force_off" && nOv78.dateISO === bdt.iso) showNamaz = false;
  }
  if (namazOv) {
    namazOv.classList.toggle("hidden", !showNamaz);
    if (showNamaz) {
      if ($("tvNamazOverlayName")) $("tvNamazOverlayName").textContent = curN ? curN.name : "Namaz Vakti";
      if ($("tvNamazOverlayClock")) $("tvNamazOverlayClock").textContent = `${bdt.hh}:${bdt.mm}`;
    }
  }
  // 5 Dakika Önce Nazik Zil Sesi
  const soonN = nList.find(n => (n.sec - bdt.secs) <= 300 && (n.sec - bdt.secs) > 290);
  if (soonN) {
    const ck = `n_${bdt.iso}_${soonN.name}`;
    if (tvLastChimeKey50 !== ck) { tvLastChimeKey50 = ck; playSoftChime50("gentle"); }
  }

  // 4. Gece Uyku Modu (Anti Burn-in • 21:45–04:45)
  const sleepOv = $("tvSleepOverlay");
  const showSleep = isSleepWindowNow50(bdt);
  if (sleepOv) {
    sleepOv.classList.toggle("hidden", !showSleep);
    if (showSleep) {
      const hb = getHijriBundle50(bdt);
      if ($("tvSleepClock")) $("tvSleepClock").textContent = `${bdt.hh}:${bdt.mm}`;
      if ($("tvSleepDate")) $("tvSleepDate").textContent = `${bdt.dateText} • ${hb.trText}`;
      if ($("tvSleepFloater") && bdt.secs % 30 === 0) {
        tvSleepDriftStep50++;
        const dx = ((tvSleepDriftStep50 * 137) % 420) - 210;
        const dy = ((tvSleepDriftStep50 * 89) % 240) - 120;
        $("tvSleepFloater").style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    }
  }
}

// Wrap buildActiveSlidesList & renderSlideHtml to integrate Morning Mode, Misafir Modu, Hijri, Streak
const _origBuildSlides50 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  if (isMorningWindowNow50(an.bdt)) return ["morning"];
  let list = _origBuildSlides50(an);
  if (tvConfig.enabledSlides.hijri !== false && !list.includes("hijri")) list.splice(Math.min(3, list.length), 0, "hijri");
  if (tvConfig.enabledSlides.streak !== false && !list.includes("streak")) list.splice(Math.min(3, list.length), 0, "streak");
  if (tvConfig.guestMode) {
    list = list.filter(k => !k.startsWith("redzone") && !k.startsWith("weekly"));
  }
  return list.length ? list : ["today"];
};

const _origRenderSlide50 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "morning") return renderMorningSlide50(an, subPage);
  if (key === "hijri") return renderHijriSlide50(an.bdt);
  if (key === "streak") return renderStreakSlide50(an, subPage);
  return _origRenderSlide50(key, an, subPage);
};

// Wrap showBreakingNews to play chime & support custom pill
const _origShowBreaking50 = showBreakingNews;
showBreakingNews = function (msg, isConfetti = false, pillLabel = "CANLI KAYIT") {
  if ($("tvBreakingPill")) $("tvBreakingPill").textContent = pillLabel;
  _origShowBreaking50(msg, isConfetti);
  playSoftChime50(isConfetti ? "celebrate" : "podium");
};

// Wrap refreshLoop to handle Live Remote Control, Morning Podium Flashes & Cüz/Tur Celebrations
const _origRefreshLoop50 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  await _origRefreshLoop50(isFirst, checkBreaking);
  updateIst50OverlaysAndModes();
  const an = computeAllTvAnalytics();

  // Remote Control Command from HP (Supabase Realtime)
  if (tvConfig.remoteCmd && tvConfig.remoteCmd.ts) {
    const rts = Number(tvConfig.remoteCmd.ts) || 0;
    if (isFirst) tvLastRemoteTs50 = rts;
    else if (rts > tvLastRemoteTs50) {
      tvLastRemoteTs50 = rts;
      const act = tvConfig.remoteCmd.action;
      if (act === "hard_reload" && typeof executeRemoteHardReload79 === "function") { void executeRemoteHardReload79(); return; }
      if (act === "next") $("tvNextSlideBtn")?.click();
      else if (act === "prev") $("tvPrevSlideBtn")?.click();
      else if (act === "toggle_pause") $("tvPauseBtn")?.click();
      else if (act === "refresh") showCurrentSlide(false, false);
      else if (act === "jump_video" && tvConfig.specialVideoUrl) {
        tvDemoForceMorning50 = false;
        tvSlides = buildActiveSlidesList(an);
        const vIdx = tvSlides.indexOf("video");
        if (vIdx >= 0) { tvSlideIdx = vIdx; showCurrentSlide(true, true); }
      }
    }
  }

  // Morning Podium Live Flash
  if (isMorningWindowNow50(an.bdt)) {
    const ms = computeMorningAndStreaks50(an);
    if (isFirst) ms.earlyList.forEach(e => tvSeenMorningIds50.add(e.id));
    else {
      ms.earlyList.forEach((e, idx) => {
        if (!tvSeenMorningIds50.has(e.id)) {
          tvSeenMorningIds50.add(e.id);
          showBreakingNews(`Maşallah! ${e.name} #${idx + 1} olarak dersini verdi • ${e.timeStr}`, idx < 3, "🌅 SABAH PODYUMU");
          if (typeof patchMorningStageInPlace55 === "function") patchMorningStageInPlace55(an); else showCurrentSlide(false, false);
        }
      });
    }
  }

  // Cüz / Tur / Hatim Celebration Breaking News
  const miles = Array.isArray(tvConfig.juzMilestones) ? tvConfig.juzMilestones : [];
  if (miles.length) {
    const latest = miles[miles.length - 1];
    const mts = Number(latest.ts) || 0;
    if (isFirst) tvSeenMilestoneTs50 = mts;
    else if (mts > tvSeenMilestoneTs50) {
      tvSeenMilestoneTs50 = mts;
      showBreakingNews(`🎉 Maşallah! ${latest.name} (${latest.groupTitle}) • ${latest.label}`, true, "CÜZ / TUR KUTLAMA");
    }
  }
};

// Sound toggle & Demo buttons
$("tvSoundBtn")?.addEventListener("click", () => { tvConfig.soundChime = !tvConfig.soundChime; updateIst50OverlaysAndModes(); if (tvConfig.soundChime) playSoftChime50("gentle"); });

if (IS_DEMO_MODE) {
  $("demoHijriBtn")?.addEventListener("click", () => demoJumpToSlide51("hijri"));
  $("demoMorningBtn")?.addEventListener("click", () => { tvDemoForceMorning50 = !tvDemoForceMorning50; $("demoMorningBtn")?.classList.toggle("is-on", tvDemoForceMorning50); tvSlideIdx = 0; showCurrentSlide(true, true); });
  $("demoStreakBtn")?.addEventListener("click", () => demoJumpToSlide51("streak"));
  $("demoGuestBtn")?.addEventListener("click", () => { tvConfig.guestMode = !tvConfig.guestMode; $("demoGuestBtn")?.classList.toggle("is-on", tvConfig.guestMode); updateIst50OverlaysAndModes(); tvSlideIdx = 0; showCurrentSlide(true, true); });
  $("demoNoticeBtn")?.addEventListener("click", () => { tvDemoForceNotice50 = !tvDemoForceNotice50; $("demoNoticeBtn")?.classList.toggle("is-on", tvDemoForceNotice50); updateIst50OverlaysAndModes(); });
  $("demoNamazBtn")?.addEventListener("click", () => { tvDemoForceNamaz50 = !tvDemoForceNamaz50; $("demoNamazBtn")?.classList.toggle("is-on", tvDemoForceNamaz50); updateIst50OverlaysAndModes(); });
  $("demoSleepBtn")?.addEventListener("click", () => { tvDemoForceSleep50 = !tvDemoForceSleep50; $("demoSleepBtn")?.classList.toggle("is-on", tvDemoForceSleep50); updateIst50OverlaysAndModes(); });
  $("demoBreakingBtn")?.addEventListener("click", () => showBreakingNews("🎉 Maşallah! Ahmet Bilal (Şerif He) • 15. Cüz'e Geçti!", true, "CÜZ KUTLAMA"));
}

setInterval(() => { try { updateIst50OverlaysAndModes(); } catch (_) {} }, 1000);


// ============================================================================
// v=ist52 MODÜLÜ:
// 1) Tam Ekran Hadis Slaytı (Gaya A: Mushaf Ivory • Gaya B: Dark Glass Luminous • Auto 18:00)
// 2) Tam Ekran Medrese Anıları (Opsi 2: 3 Foto Kolaj • 5s Rotasyon • Cara B Tam Tur Süresi)
// 3) Sinema Video Yayını (onended Tam Süre • 16:9/9:16 • Namaz/Uyku Otomatik Duraklatma • Anında Oynat)
// ============================================================================
const tvHadisDarkCache52 = new Map();
let tvVideoFallbackTimer52 = null;

function resolveEffectiveHadisStyle52(bdt) {
  const mode = tvConfig.hadisStyle || "auto";
  if (mode === "ivory" || mode === "dark") return mode;
  // Auto: 06:00 - 17:59 Mushaf Ivory, 18:00 - 05:59 Dark Glass Luminous
  return (bdt.mins >= 360 && bdt.mins < 1080) ? "ivory" : "dark";
}

function applyDarkGlassCanvasToHadisImg52(imgEl, rawSrc) {
  if (!imgEl || !rawSrc) return;
  if (tvHadisDarkCache52.has(rawSrc)) {
    imgEl.src = tvHadisDarkCache52.get(rawSrc);
    return;
  }
  const tmp = new Image();
  tmp.crossOrigin = "anonymous";
  tmp.onload = () => {
    try {
      const cv = document.createElement("canvas");
      cv.width = tmp.naturalWidth || tmp.width;
      cv.height = tmp.naturalHeight || tmp.height;
      const ctx = cv.getContext("2d");
      ctx.drawImage(tmp, 0, 0);
      const idata = ctx.getImageData(0, 0, cv.width, cv.height);
      const d = idata.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
        const sat = maxC - minC;
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        // White paper -> transparent with smooth anti-aliased edge
        if (luma > 238 && sat < 22) {
          d[i + 3] = 0;
          continue;
        }
        const darkness = Math.max(0, Math.min(1, (245 - luma) / 140));
        const alpha = Math.min(255, Math.round(Math.max(darkness, sat / 90) * 255));
        d[i + 3] = alpha;
        if (r - b > 26 && r > 95) {
          // Red ink (Sanad / Arabic intro) -> Luminous Champagne Gold
          d[i] = 253; d[i + 1] = 224; d[i + 2] = 141;
        } else if (b - r > 20 && b > 95) {
          // Blue ink (Matan / Translation) -> Luminous Ice White / Soft Cyan
          d[i] = 224; d[i + 1] = 246; d[i + 2] = 255;
        } else {
          // Dark neutral ink -> Warm Bright Ivory
          d[i] = 255; d[i + 1] = 250; d[i + 2] = 235;
        }
      }
      ctx.putImageData(idata, 0, 0);
      const outUrl = cv.toDataURL("image/png");
      tvHadisDarkCache52.set(rawSrc, outUrl);
      if (document.body.contains(imgEl)) imgEl.src = outUrl;
    } catch (_) {}
  };
  tmp.src = rawSrc;
}

function renderHadisFullSlide52(an) {
  const had = resolveMonthlyHadithForToday(an.bdt);
  const isImg = isTvHadisImage105(had.text);
  const style = resolveEffectiveHadisStyle52(an.bdt);
  const isIvory = style === "ivory";
  const styleLbl = isIvory ? "📜 Mushaf Ivory" : "✨ Dark Glass";

  let innerHtml = "";
  if (isImg) {
    // PDF 3-dil görseli varsa eski manuel Türkçe/Bengali metni gizlenir (çift hadis olmaz!)
    const rawSrc = had.text.slice(4);
    const cachedSrc = (!isIvory && tvHadisDarkCache52.has(rawSrc)) ? tvHadisDarkCache52.get(rawSrc) : rawSrc;
    innerHtml = `<img id="tvHadisFullImg" crossorigin="anonymous" src="${esc(cachedSrc)}" data-raw-hadis="${esc(rawSrc)}" data-hadis-style="${style}" alt="Hadis-i Şerif" class="tv-hadis-full-img" />`;
  } else {
    innerHtml = `
      <div class="tv-hadis-ar-full">${esc(had.text)}</div>
      <div class="tv-hadis-sep">❖ ۞ ❖</div>
      ${tvConfig.hadisTr ? `<div class="tv-hadis-tr-full">${esc(tvConfig.hadisTr)}</div>` : ""}
      ${tvConfig.hadisBn ? `<div class="tv-hadis-bn-full">${esc(tvConfig.hadisBn)}</div>` : ""}
    `;
  }

  return {
    totalPages: 1,
    durMs: Math.max((tvConfig.slideSec || 16) * 1000, 18000),
    slideMode: "dense",
    confetti: false,
    redzone: false,
    stinger: "HADİS-İ ŞERİF",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>HAFTANIN HADİS-İ ŞERİFİ</span></div>
        <span class="tv-slide-pill">${esc(had.badge)}</span>
      </div>
      <div class="tv-hadis-full-stage">
        <div class="tv-hadis-sheet ${isIvory ? "is-ivory" : "is-dark"}">
          <span class="tv-hadis-style-chip">${styleLbl}</span>
          ${innerHtml}
        </div>
      </div>
    </div>`
  };
}

function getEffectiveGalleryList52() {
  return (Array.isArray(tvConfig.gallery) && tvConfig.gallery.length)
    ? tvConfig.gallery
    : [{ img: "medrese.jpg", caption: "Jhenaidah Farukiye Medresesi • Hayırlı Dersler" }];
}

function buildGalleryCardHtml52(item, slotIdx, absIdx, total, isHero) {
  return `<div class="tv-gal-card ${isHero ? "is-hero" : ""}" data-gal-slot="${slotIdx}">
    <img src="${esc(item.img)}" alt="" class="tv-gal-blur-bg" />
    <img src="${esc(item.img)}" alt="" class="tv-gal-main-img" onload="if(this.naturalHeight>this.naturalWidth*1.08)this.classList.add('is-portrait');else this.classList.remove('is-portrait');" />
    <span class="tv-gal-num-badge">${absIdx + 1}/${total}</span>
    <div class="tv-gal-cap-bar">${esc(item.caption || "Medrese Anıları")}</div>
  </div>`;
}

function renderGalleryCollageSlide52() {
  const gal = getEffectiveGalleryList52();
  const n = gal.length;
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  // Cara B: Tüm fotoğraflar sırayla sol ana vitrine gelene kadar tam tur (n * 5s)
  const durMs = n > 1 ? Math.max(baseDur, n * 5000) : baseDur;
  const start = tvGalleryIdx % n;

  let gridHtml = "";
  if (n >= 3) {
    const i0 = start, i1 = (start + 1) % n, i2 = (start + 2) % n;
    gridHtml = `<div class="tv-gal-collage-3">
      ${buildGalleryCardHtml52(gal[i0], 0, i0, n, true)}
      ${buildGalleryCardHtml52(gal[i1], 1, i1, n, false)}
      ${buildGalleryCardHtml52(gal[i2], 2, i2, n, false)}
    </div>`;
  } else if (n === 2) {
    const i0 = start, i1 = (start + 1) % n;
    gridHtml = `<div class="tv-gal-collage-2">
      ${buildGalleryCardHtml52(gal[i0], 0, i0, n, true)}
      ${buildGalleryCardHtml52(gal[i1], 1, i1, n, false)}
    </div>`;
  } else {
    gridHtml = `<div class="tv-gal-collage-1">
      ${buildGalleryCardHtml52(gal[0], 0, 0, 1, true)}
    </div>`;
  }

  return {
    totalPages: 1,
    durMs,
    slideMode: "dense",
    confetti: false,
    redzone: false,
    stinger: "MEDRESE ANILARI",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">📸</span><span>MEDRESE ANILARI • ALBÜM KOLAJI</span></div>
        <span id="tvGallerySlidePill" class="tv-slide-pill">${n} Fotoğraf • ${n > 1 ? "5 sn Otomatik Akış" : "Özel Hatıra"}</span>
      </div>
      <div class="tv-gal-stage">${gridHtml}</div>
    </div>`
  };
}

function startGalleryCollageRotation52() {
  clearInterval(tvGalleryInterval);
  const gal = getEffectiveGalleryList52();
  if (gal.length <= 1 || tvPaused) return;
  const n = gal.length;
  tvGalleryInterval = setInterval(() => {
    tvGalleryIdx = (tvGalleryIdx + 1) % n;
    const slots = document.querySelectorAll("[data-gal-slot]");
    slots.forEach(card => {
      const slotIdx = Number(card.getAttribute("data-gal-slot"));
      const itemIdx = (tvGalleryIdx + slotIdx) % n;
      const item = gal[itemIdx];
      if (!item) return;
      card.classList.add("is-fading");
      setTimeout(() => {
        const bg = card.querySelector(".tv-gal-blur-bg");
        const im = card.querySelector(".tv-gal-main-img");
        const nb = card.querySelector(".tv-gal-num-badge");
        const cp = card.querySelector(".tv-gal-cap-bar");
        if (bg) bg.src = item.img;
        if (im) im.src = item.img;
        if (nb) nb.textContent = `${itemIdx + 1}/${n}`;
        if (cp) cp.textContent = item.caption || "Medrese Anıları";
        card.classList.remove("is-fading");
      }, 220);
    });
  }, 5000);
}

function fmtVideoMmSs52(sec) {
  if (!isFinite(sec) || sec < 0) return "00:00";
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function renderVideoCinemaSlide52() {
  const url = String(tvConfig.specialVideoUrl || "").trim();
  const title = tvConfig.specialVideoTitle || "Haftanın Özel Tebrik Videosu";
  const muted = tvConfig.specialVideoMuted !== false;
  return {
    totalPages: 1,
    durMs: 300000, // onended ile bittiğinde otomatik geçer (5 dk güvenlik sınırı)
    slideMode: "stars",
    confetti: true,
    redzone: false,
    isVideo: true,
    stinger: "ÖZEL YAYIN • VİDEO",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(title)}</span></div>
        <span id="tvVideoLivePill" class="tv-slide-pill">🎬 VİDEO OYNATILIYOR</span>
      </div>
      <div class="tv-video-theater">
        ${url ? `
          <div class="tv-video-frame-52">
            <video id="tvSpecialVideoEl" src="${esc(url)}" autoplay playsinline ${muted ? "muted" : ""}></video>
            <span class="tv-video-sound-pill">${muted ? "🔇 Sessiz" : "🔊 Sesli"}</span>
            <div class="tv-video-bar-wrap">
              <span id="tvVideoTimeLbl" class="tv-video-time-lbl">00:00 / --:--</span>
              <div class="tv-video-prog-rail"><div id="tvVideoProgFill" class="tv-video-prog-fill"></div></div>
            </div>
          </div>
        ` : `
          <div class="tv-center-state">
            <div class="tv-center-title">🎬 Özel Tebrik Videosu</div>
            <div class="tv-center-desc">Yönetici → Aylık İçerik menüsünden MP4 video yükleyebilir veya bağlantı ekleyebilirsiniz.${IS_DEMO_MODE ? "<br/>Demo modunda bilgisayarınızdan anında yerel bir MP4 seçerek oynatıcıyı test edebilirsiniz:" : ""}</div>
            ${IS_DEMO_MODE ? `<label class="tv-demo-vid-pick" for="tvDemoLocalVideoInp">📁 Test MP4 Seç (Yerel)<input id="tvDemoLocalVideoInp" type="file" accept="video/mp4,video/webm,video/*" style="display:none;" /></label>` : ""}
          </div>
        `}
      </div>
    </div>`
  };
}

function attachCinemaVideoController52() {
  clearTimeout(tvVideoFallbackTimer52);
  cancelAnimationFrame(tvProgressRaf);
  if (window._tvProgIv75) { clearInterval(window._tvProgIv75); window._tvProgIv75 = null; }
  const vid = $("tvSpecialVideoEl");
  if (!vid) return;

  const advanceNext = () => {
    clearTimeout(tvVideoFallbackTimer52);
    if (tvPaused) return;
    const nextIdx = (tvSlideIdx + 1) % tvSlides.length;
    if (nextIdx === 0) tvTourCount++;
    tvSlideIdx = nextIdx;
    showCurrentSlide(true, true);
  };

  vid.addEventListener("timeupdate", () => {
    const cur = vid.currentTime || 0;
    const dur = vid.duration || 0;
    const ratio = dur > 0 ? Math.max(0, Math.min(1, cur / dur)) : 0;
    const pct = ratio * 100;
    if ($("tvVideoProgFill")) $("tvVideoProgFill").style.width = `${pct.toFixed(1)}%`;
    if ($("tvProgressFill")) {
      $("tvProgressFill").style.width = "100%";
      $("tvProgressFill").style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    // Keep Slide Watchdog alive for videos longer than 5 minutes!
    if (!vid.paused && !vid.ended) {
      tvSlideStartMs = Date.now();
      if (typeof _lastSlideHeartbeat73 !== "undefined") _lastSlideHeartbeat73 = Date.now();
    }
    const txt = `${fmtVideoMmSs52(cur)} / ${dur > 0 ? fmtVideoMmSs52(dur) : "--:--"}`;
    if ($("tvVideoTimeLbl")) $("tvVideoTimeLbl").textContent = txt;
    if ($("tvVideoLivePill")) $("tvVideoLivePill").textContent = `🎬 ${(typeof getActiveTvLang87 === "function" && getActiveTvLang87() === "bn") ? "ভিডিও চলছে" : "VIDEO PLAYING"} • ${txt}`;
  });

  vid.addEventListener("ended", () => {
    setTimeout(advanceNext, 600);
  });

  vid.addEventListener("error", () => {
    if ($("tvVideoLivePill")) $("tvVideoLivePill").textContent = "⚠️ Video yüklenemedi, geçiliyor...";
    tvVideoFallbackTimer52 = setTimeout(advanceNext, 4500);
  });

  // Autoplay block fallback: retry muted if browser blocked unmuted autoplay
  const p = vid.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
      vid.muted = true;
      vid.play().catch(() => { tvVideoFallbackTimer52 = setTimeout(advanceNext, 8000); });
    });
  }
}

// Wrap renderSlideHtml to serve the new Full-Screen Hadis, Opsi 2 Gallery Collage & Cinema Video
const _origRenderSlide52 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "hadis" || key === "hadis_gallery") return renderHadisFullSlide52(an);
  if (key === "gallery") return renderGalleryCollageSlide52();
  if (key === "video") return renderVideoCinemaSlide52();
  return _origRenderSlide52(key, an, subPage);
};

// Wrap showCurrentSlide to attach Dark Glass canvas filter, Gallery Collage 5s rotation, and Video auto-end
const _origShowSlide52 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearTimeout(tvVideoFallbackTimer52);
  _origShowSlide52(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  const initPost = () => {
    if (key === "hadis" || key === "hadis_gallery") {
      const img = $("tvHadisFullImg");
      if (img && img.getAttribute("data-hadis-style") === "dark") {
        applyDarkGlassCanvasToHadisImg52(img, img.getAttribute("data-raw-hadis"));
      }
    } else if (key === "gallery") {
      startGalleryCollageRotation52();
    } else if (key === "video") {
      clearTimeout(tvSlideTimer);
      attachCinemaVideoController52();
    }
  };
  // Stinger midpoint is at 280ms; call both right away (when no stinger) and at 340ms (after stinger commits stage)
  if (!useStinger || tvConfig.animMode === "sabit") initPost();
  else setTimeout(initPost, 340);
};

// Adab Namaz & Gece Uyku: auto-pause/mute video while Namaz or Sleep overlay is open
const _origUpdateOverlays52 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origUpdateOverlays52();
  const vid = $("tvSpecialVideoEl");
  if (!vid) return;
  const blocked = ($("tvNamazOverlay") && !$("tvNamazOverlay").classList.contains("hidden"))
    || ($("tvSleepOverlay") && !$("tvSleepOverlay").classList.contains("hidden"))
    || ($("tvNoticeOverlay") && !$("tvNoticeOverlay").classList.contains("hidden"));
  if (blocked) {
    if (!vid.paused) vid.pause();
  } else if (!tvPaused && vid.paused && !vid.ended && !(window._tvVideoHoldPause91)) {
    vid.play().catch(() => {});
  }
};

// Instant Misafir Modu slide switch if currently showing redzone/weekly
let tvPrevGuestMode53 = null;
const _origRefresh53 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  await _origRefresh53(isFirst, checkBreaking);
  const nowGuest = Boolean(tvConfig.guestMode);
  if (!isFirst && tvPrevGuestMode53 !== null && nowGuest !== tvPrevGuestMode53) {
    const curKey = tvSlides[tvSlideIdx] || "";
    if (nowGuest && (curKey.startsWith("redzone") || curKey.startsWith("weekly"))) {
      tvSlideIdx = 0;
      showCurrentSlide(true, true);
    }
  }
  tvPrevGuestMode53 = nowGuest;
};

// Demo Bar quick buttons for Hadis (cycles Ivory <-> Dark), Gallery Collage, and Video Theater
if (IS_DEMO_MODE) {
  $("demoHadisBtn")?.addEventListener("click", () => {
    if (tvSlides[tvSlideIdx] === "hadis") {
      tvConfig.hadisStyle = resolveEffectiveHadisStyle52(getBdtNow()) === "ivory" ? "dark" : "ivory";
    }
    demoJumpToSlide51("hadis");
  });
  $("demoGalleryBtn")?.addEventListener("click", () => demoJumpToSlide51("gallery"));
  let tvDemoForceVideo53 = false;
  const _origBuildDemo53 = buildActiveSlidesList;
  buildActiveSlidesList = function (an) {
    const list = _origBuildDemo53(an);
    if (tvDemoForceVideo53 && !list.includes("video")) list.push("video");
    return list;
  };
  $("demoVideoBtn")?.addEventListener("click", () => {
    tvDemoForceMorning50 = false;
    tvDemoForceVideo53 = true;
    $("demoMorningBtn")?.classList.remove("is-on");
    $("demoVideoBtn")?.classList.add("is-on");
    tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
    tvSlideIdx = tvSlides.indexOf("video");
    showCurrentSlide(true, true);
  });
  document.addEventListener("change", (e) => {
    const inp = e.target;
    if (!inp || inp.id !== "tvDemoLocalVideoInp") return;
    const f = inp.files && inp.files[0];
    if (!f) return;
    try {
      tvConfig.specialVideoUrl = URL.createObjectURL(f);
      tvConfig.specialVideoTitle = `🎬 Demo Test • ${f.name}`;
      tvDemoForceVideo53 = true;
      tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
      tvSlideIdx = tvSlides.indexOf("video");
      showCurrentSlide(true, false);
    } catch (_) {}
  });
}


// ============================================================================
// v=ist54 TV ENGINE UPGRADE:
// 1) Sabahın İlkleri: Milisaniye/Saniye Hassas Sıralama + SVG Madalya/Saat + Sayfa X/Y + 11:45 Otomatik Çıkış
// 2) Kırmızı Bölge (5 Stil) & Yarış (6 Mod): Her Gösterimde Sıralı Değişim (localStorage kalıcı)
// 3) Canlı Ayar Değişikliği Anında Ekrana Yansır
// ============================================================================
const SVG_ICO_54 = {
  dawn: `<svg class="tv-svg-ico is-lg" viewBox="0 0 24 24" fill="none"><path d="M12 3v3M4.9 7.9l2.1 2.1M19.1 7.9l-2.1 2.1M3 16h18M6 16a6 6 0 0 1 12 0" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/><path d="M5 20h14" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  clock: `<svg class="tv-svg-ico is-sm" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5l3.5 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  medal: (fill1, fill2, num) => `<svg class="tv-svg-ico" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="15" r="10" fill="${fill1}" stroke="${fill2}" stroke-width="2"/><path d="M9 3l3 5h4l3-5" stroke="${fill2}" stroke-width="2" stroke-linejoin="round"/><text x="14" y="19" text-anchor="middle" fill="#0b1528" font-size="12" font-weight="900" font-family="Outfit,sans-serif">${num}</text></svg>`
};

function parseIsoToBdtTimeObj54(isoStr) {
  if (!isoStr) return null;
  const s = String(isoStr).trim();
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(s)) {
    return { hhmm: s.slice(0, 5), sec: parseHhMmToSec(s), ms: 0 };
  }
  try {
    const dt = new Date(s);
    if (isNaN(dt.getTime())) return null;
    const bdt = new Date(dt.getTime() + 6 * 3600000);
    const hh = String(bdt.getUTCHours()).padStart(2, "0");
    const mm = String(bdt.getUTCMinutes()).padStart(2, "0");
    const ss = String(bdt.getUTCSeconds()).padStart(2, "0");
    const hms = `${hh}:${mm}:${ss}`;
    return { hhmm: `${hh}:${mm}`, sec: parseHhMmToSec(hms), ms: dt.getTime() };
  } catch (_) { return null; }
}

// Override computeMorningAndStreaks50 with rock-solid ms + seconds + created_at sorting (ZERO jumping!)
computeMorningAndStreaks50 = function (an) {
  const bdt = an.bdt, todayISO = bdt.iso;
  const tapMap = (tvConfig.morningTaps && tvConfig.morningTaps.dateISO === todayISO && tvConfig.morningTaps.entries) ? tvConfig.morningTaps.entries : {};
  const fastestGroup = (tvConfig.morningTaps && tvConfig.morningTaps.dateISO === todayISO && tvConfig.morningTaps.fastestGroup) ? tvConfig.morningTaps.fastestGroup : null;

  const stLookup = new Map();
  tvStudents.forEach(s => { const g = tvGroups.find(x => x.id === s.group); stLookup.set(s.id, { name: formatName(s.name), groupTitle: g ? g.title : s.group, neviLabel: g ? getNeviLabel(g.nevi) : "Hafızlık", photoUrl: s.photoUrl }); });
  tvHzStudents.forEach(h => { const g = tvGroups.find(x => x.id === h.group); stLookup.set(h.id, { name: formatName(h.name), groupTitle: g ? g.title : "Hazırlık", neviLabel: "Hazırlık", photoUrl: h.photoUrl }); });

  const earlyList = [];
  const allTodayLogs = tvLogs.concat(tvHzLogs).filter(l => l.date === todayISO && isVerdi(l.status));
  const seen = new Set();
  allTodayLogs.forEach((l, idx) => {
    if (seen.has(l.studentId)) return;
    seen.add(l.studentId);
    const info = stLookup.get(l.studentId);
    if (!info) return;

    let timeStr = "", sortSec = 999999, sortMs = Number.MAX_SAFE_INTEGER;
    const rawEntry = tapMap[l.studentId];
    if (rawEntry && typeof rawEntry === "object" && rawEntry.t) {
      timeStr = String(rawEntry.t).slice(0, 5);
      sortSec = parseHhMmToSec(rawEntry.t);
      if (Number(rawEntry.ms) > 0) sortMs = Number(rawEntry.ms);
    } else if (typeof rawEntry === "string" && rawEntry) {
      timeStr = rawEntry.slice(0, 5);
      sortSec = parseHhMmToSec(rawEntry);
    } else {
      const parsed = parseIsoToBdtTimeObj54(l.updatedAt);
      if (parsed) {
        timeStr = parsed.hhmm;
        sortSec = parsed.sec;
        if (parsed.ms > 0) sortMs = parsed.ms;
      } else if (IS_DEMO_MODE) {
        const dm = `06:${String(22 + idx * 5).padStart(2, "0")}:00`;
        timeStr = dm.slice(0, 5);
        sortSec = parseHhMmToSec(dm);
      }
    }

    earlyList.push({
      id: l.studentId, ...info,
      timeStr: timeStr || "--:--",
      sortSec, sortMs
    });
  });

  earlyList.sort((a, b) => {
    const aHasMs = a.sortMs < Number.MAX_SAFE_INTEGER;
    const bHasMs = b.sortMs < Number.MAX_SAFE_INTEGER;
    if (aHasMs && bHasMs && a.sortMs !== b.sortMs) return a.sortMs - b.sortMs;
    if (a.sortSec !== b.sortSec) return a.sortSec - b.sortSec;
    return a.id.localeCompare(b.id);
  });

  // Positive 30-day Consecutive Setor Streak
  const logBySt = new Map();
  tvLogs.forEach(l => logBySt.set(`${l.date}__${l.studentId}`, l.status));
  tvHzLogs.forEach(l => logBySt.set(`${l.date}__${l.studentId}`, l.status));
  const streaks = [];
  const allStudents = tvStudents.map(s => ({ ...s, isHz: false })).concat(tvHzStudents.map(h => ({ ...h, isHz: true })));
  allStudents.forEach(st => {
    let cur = todayISO, count = 0;
    for (let step = 0; step < 30; step++) {
      if (!isHolidayForGroup(st.group, cur)) {
        const val = logBySt.get(`${cur}__${st.id}`) || "";
        if (isVerdi(val)) count++;
        else if (isVermedi(val)) break;
        else if (step > 0 && !val) break;
      }
      cur = addDaysISO(cur, -1);
    }
    if (IS_DEMO_MODE && count >= 1) count = Math.max(count, 10 + (st.name.length % 12));
    if (count >= 2) {
      const g = tvGroups.find(x => x.id === st.group);
      streaks.push({ id: st.id, name: formatName(st.name), groupTitle: g ? g.title : st.group, neviLabel: st.isHz ? "Hazırlık" : (g ? getNeviLabel(g.nevi) : "Hafızlık"), photoUrl: st.photoUrl, streak: count });
    }
  });
  streaks.sort((a, b) => b.streak - a.streak || a.name.localeCompare(b.name, "tr"));

  let fastGrp = fastestGroup;
  if (!fastGrp && an.groupStatuses.length) {
    const donePerfect = an.groupStatuses.find(g => !g.waiting && g.vermedi === 0 && g.verdi > 0);
    if (donePerfect) fastGrp = { title: donePerfect.title, time: earlyList[earlyList.length - 1]?.timeStr || `${bdt.hh}:${bdt.mm}` };
  }
  return { earlyList, streaks: streaks.slice(0, 16), fastestGroup: fastGrp };
};

// Override renderMorningSlide50 with crisp SVG icons, Sayfa X/Y badge, and wider 1-2 item cards
renderMorningSlide50 = function (an, subPage) {
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));
  const curPage = subPage % totalPages;
  const restSlice = rest.slice(curPage * 6, (curPage + 1) * 6);
  const gridCls = restSlice.length <= 3
    ? `is-single-row ${restSlice.length <= 2 ? "is-count-12" : ""}`
    : "is-two-rows";
  const orderedTop = [];
  if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
  if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
  if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

  const medalFor = (r) => r === 1 ? SVG_ICO_54.medal("#fde047", "#ca8a04", "1") : (r === 2 ? SVG_ICO_54.medal("#e2e8f0", "#94a3b8", "2") : SVG_ICO_54.medal("#fdba74", "#c2410c", "3"));

  return {
    totalPages, durMs: 12000, slideMode: "morning", confetti: false, redzone: false, stinger: "SABAHIN İLKLERİ",
    html: `<div class="tv-slide-wrap"><div class="tv-morning-stage">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${SVG_ICO_54.dawn}</span><span>SABAHIN İLKLERİ • İLK DERS VERENLER</span></div>
        <span class="tv-slide-pill">${list.length} Talebe Verdi${totalPages > 1 ? ` • Sayfa ${curPage + 1}/${totalPages}` : " • Canlı Sıralama"}</span>
      </div>
      ${ms.fastestGroup ? `<div class="tv-fastest-banner">⚡ GÜNÜN EN HIZLI GRUBU: ${esc(ms.fastestGroup.title)} • ${esc(ms.fastestGroup.time)}</div>` : ""}
      ${list.length ? `
        <div class="tv-morning-podium">${orderedTop.map(({ rank, st }) => `
          <div class="tv-mp-card ${rank === 1 ? "is-first" : ""}">
            <div class="tv-mp-rank">${medalFor(rank)}<span>${rank}. İLK VEREN</span></div>
            <div class="tv-mp-avatar">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
            <div class="tv-mp-name">${esc(st.name)}</div>
            <div class="tv-mp-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
            <span class="tv-mp-time">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
          </div>`).join("")}
        </div>
        ${restSlice.length ? `<div class="tv-morning-grid ${gridCls}">${restSlice.map((st, idx) => `
          <div class="tv-mg-row">
            <div class="tv-mg-left">
              <span class="tv-mg-num">#${curPage * 6 + idx + 4}</span>
              <div class="tv-mg-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
              <div style="min-width:0;flex:1;"><div class="tv-mg-name">${esc(st.name)}</div><div class="tv-mg-grp">${esc(st.groupTitle)}</div></div>
            </div>
            <span class="tv-mg-time">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
          </div>`).join("")}</div>` : ""}
      ` : `<div class="tv-center-state"><div class="tv-center-title">Hayırlı Sabahlar • Ders Başladı!</div><div class="tv-center-desc">İlk dersini veren talebeler anında bu podyumda sıralanacaktır.</div></div>`}
    </div></div>`
  };
};

// Persistent per-appearance rotation for 5 RedZone concepts & 6 Race modes!
function nextRotatedIndex54(lsKey, len) {
  let idx = 0;
  try { idx = (Number(localStorage.getItem(lsKey)) || 0) % len; localStorage.setItem(lsKey, String((idx + 1) % len)); } catch (_) {}
  return idx;
}

let tvLastShownSlideKey54 = "";
const _origShowSlide54 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const anPreview = computeAllTvAnalytics();
  const upcomingSlides = buildActiveSlidesList(anPreview);
  const nextIdx = tvSlideIdx >= upcomingSlides.length ? 0 : tvSlideIdx;
  const nextKey = upcomingSlides[nextIdx] || "today";

  // Rotate 5 Kırmızı Bölge concepts & 6 Race modes EVERY appearance when set to "rotate"
  if (resetSub && (nextKey === "redzone_1" || nextKey === "redzone_2") && tvConfig.vermediStyle !== "classic" && tvConfig.redConcept === "rotate") {
    tvActiveConceptKey = RED_CONCEPTS[nextRotatedIndex54("farukiye_tv_red_rot_v1", RED_CONCEPTS.length)];
  }
  if (resetSub && nextKey === "race" && tvConfig.raceMode === "rotate") {
    tvActiveRaceMode = RACE_MODES[nextRotatedIndex54("farukiye_tv_race_rot_v1", RACE_MODES.length)];
  }

  // Calm Morning mode: never flash stinger repeatedly if staying on the single morning slide
  const effectiveStinger = (nextKey === "morning" && tvLastShownSlideKey54 === "morning") ? false : useStinger;
  tvLastShownSlideKey54 = nextKey;
  return _origShowSlide54(resetSub, effectiveStinger);
};

// Auto-transition OUT of Morning Mode immediately at 11:45 (and INTO Morning Mode at 05:30)
let tvWasMorningWindow54 = null;
const _origUpdateOverlays54 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origUpdateOverlays54();
  if (!tvUnlocked) return;
  const nowMorn = isMorningWindowNow50(getBdtNow());
  if (tvWasMorningWindow54 !== null && nowMorn !== tvWasMorningWindow54) {
    tvWasMorningWindow54 = nowMorn;
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  } else if (tvWasMorningWindow54 === null) {
    tvWasMorningWindow54 = nowMorn;
  }
};

// Instant live re-render when TV settings or morning list changes via Realtime
let tvConfigSig54 = "";
function getTvConfigSig54() {
  return [
    tvConfig.hadisStyle, tvConfig.redConcept, tvConfig.vermediStyle, tvConfig.raceMode,
    tvConfig.guestMode, tvConfig.morningEnabled, tvConfig.morningStart, tvConfig.morningEnd,
    tvConfig.specialVideoUrl, JSON.stringify(tvConfig.slideOrder || []), JSON.stringify(tvConfig.enabledSlides || {})
  ].join("|");
}
const _origRefresh54 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  await _origRefresh54(isFirst, checkBreaking);
  const sig = getTvConfigSig54();
  if (isFirst) {
    tvConfigSig54 = sig;
  } else if (sig !== tvConfigSig54) {
    tvConfigSig54 = sig;
    if (tvConfig.vermediStyle === "classic" || ALL_RED_CONCEPTS_52.includes(tvConfig.redConcept)) {
      tvActiveConceptKey = getActiveConceptForTour();
    }
    if (RACE_MODES.includes(tvConfig.raceMode)) tvActiveRaceMode = tvConfig.raceMode;
    if (typeof safeBackgroundSlideSync93 === "function") safeBackgroundSlideSync93("refresh54");
    else showCurrentSlide(false, false);
  } else if (isMorningWindowNow50(getBdtNow())) {
    // Zero-flicker in-place Morning Podium live sync!
    if (typeof patchMorningStageInPlace55 === "function") patchMorningStageInPlace55(computeAllTvAnalytics()); else showCurrentSlide(false, false);
  }
};


// ============================================================================
// v=ist55 TV SİNEMA & CANLI MOTOR:
// 1) Kırmızı Bölge: Sadece Hafızlık & Hafızlık B bitince açılır + Hazırlık geçmişi dahil
//    + Sıkı Filtre (>=3x hafta veya >=2x aktif seri) + 0 kişide gizle (Öneri B)
//    + 4 Perdeli Tekrarlayan "KURTULDU / TELAFİ" Sinema Sahnesi + Demo `🔓 Kurtuldu`
// 2) Sabahın İlkleri: 11:45 sonrası normal rotasyonda kalır + Pola 1 In-Place Canlı Giriş (0% Kırpma)
// ============================================================================
let tvDemoFreedList55 = [];
let tvFreedTimers55 = [];
let tvRenderedMorningIds55 = new Set();
let tvRenderedMorningTop55 = [];
let tvRenderedMorningCount55 = -1;

function clearFreedStageTimers55() {
  tvFreedTimers55.forEach(t => clearTimeout(t));
  tvFreedTimers55 = [];
}

function loadLocalFreedCache55(todayISO) {
  try {
    const raw = JSON.parse(localStorage.getItem("farukiye_tv_freed_v55") || "null");
    if (raw && raw.dateISO === todayISO && Array.isArray(raw.entries)) return raw.entries;
  } catch (_) {}
  return [];
}
function saveLocalFreedCache55(todayISO, entries) {
  try { localStorage.setItem("farukiye_tv_freed_v55", JSON.stringify({ dateISO: todayISO, entries: entries.slice(0, 12) })); } catch (_) {}
}
function loadKnownRedSnapshot55(todayISO) {
  try {
    const raw = JSON.parse(localStorage.getItem("farukiye_tv_known_red_v55") || "null");
    if (raw && raw.dateISO === todayISO && raw.map && typeof raw.map === "object") return raw.map;
  } catch (_) {}
  return {};
}
function saveKnownRedSnapshot55(todayISO, mapObj) {
  try { localStorage.setItem("farukiye_tv_known_red_v55", JSON.stringify({ dateISO: todayISO, map: mapObj })); } catch (_) {}
}

function getEffectiveFreedToday55(an) {
  const todayISO = an.bdt.iso;
  const activeRedIds = new Set((an.todayVermeyenler || []).map(x => x.id));
  const merged = new Map();

  if (IS_DEMO_MODE) {
    tvDemoFreedList55.forEach(e => { if (e && e.id) merged.set(e.id, e); });
  } else {
    // 1) Server-recorded freed students (from HP Auto-Save / Telafi)
    if (tvConfig.freedToday && tvConfig.freedToday.dateISO === todayISO && Array.isArray(tvConfig.freedToday.entries)) {
      tvConfig.freedToday.entries.forEach(e => { if (e && e.id && !activeRedIds.has(e.id)) merged.set(e.id, e); });
    }
    // 2) TV local fallback detection (in case edited elsewhere)
    loadLocalFreedCache55(todayISO).forEach(e => { if (e && e.id && !activeRedIds.has(e.id) && !merged.has(e.id)) merged.set(e.id, e); });
  }
  return Array.from(merged.values()).sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
}

function syncTvLocalFreedDetector55(an) {
  if (IS_DEMO_MODE) return;
  const todayISO = an.bdt.iso;
  const prevRed = loadKnownRedSnapshot55(todayISO);
  const curRedMap = {};
  (an.todayVermeyenler || []).forEach(st => {
    curRedMap[st.id] = { id: st.id, name: st.name, groupTitle: st.groupTitle, neviLabel: st.neviLabel, photoUrl: st.photoUrl || "", weeklyVermedi: st.weeklyVermedi, streak: st.streak };
  });

  // Detect any student who was in RedZone earlier today and is no longer in RedZone!
  const localFreed = loadLocalFreedCache55(todayISO).filter(e => !curRedMap[e.id]);
  const existingIds = new Set(localFreed.map(e => e.id));
  Object.keys(prevRed).forEach(sid => {
    if (!curRedMap[sid] && !existingIds.has(sid)) {
      const p = prevRed[sid];
      const wRow = (an.weeklyFlagged || []).find(x => x.id === sid);
      const nowV = wRow ? wRow.weeklyVermedi : 0;
      const isTelafi = nowV < (p.weeklyVermedi || 0);
      localFreed.push({
        id: sid, name: p.name, groupTitle: p.groupTitle, neviLabel: p.neviLabel, photoUrl: p.photoUrl || "",
        prevVermedi: p.weeklyVermedi || 2, nowVermedi: nowV,
        label: isTelafi ? `Telafi ile Kurtuldu (${p.weeklyVermedi} → ${nowV} Vermedi)` : "Bugün Dersini Verdi • Serbest!",
        ts: Date.now()
      });
    }
  });

  // Merge union of known red students today so we don't lose track across refreshes
  saveKnownRedSnapshot55(todayISO, { ...prevRed, ...curRedMap });
  saveLocalFreedCache55(todayISO, localFreed);
}

// Inject data-freed-id + ✅ KURTULDU! stamp + Front-Stage Hero Overlay into RedZone Page 1
function buildFreedHeroOverlayHtml55(freedShow) {
  if (!freedShow.length) return "";
  const isSingle = freedShow.length === 1;
  return `<div id="tvFreedHeroOverlay" class="tv-freed-hero-overlay hidden" aria-live="polite">
    <div class="tv-freed-card-shell">
      <div class="tv-freed-top-kicker">✨ KIRMIZI BÖLGEDEN KURTULDU! ✨</div>
      <div class="tv-freed-shield-pill">✅ TEMİZE ÇIKTI • SERBEST</div>
      <div class="tv-freed-roster ${isSingle ? "is-single" : ""}">
        ${freedShow.map(st => `
          <div class="tv-freed-person">
            <div class="tv-freed-avatar">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="background:linear-gradient(135deg,#10b981,#047857);">${esc(getInitials(st.name))}</div>`}</div>
            <div class="tv-freed-name">MAŞALLAH! ${esc(st.name)}</div>
            <div class="tv-freed-meta">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
            <div class="tv-freed-reason-pill">🎉 ${esc(st._freedLabel || st.label || "Kırmızı Bölgeden Çıktı!")}</div>
          </div>
        `).join("")}
      </div>
    </div>
  </div>`;
}

function renderRedZoneWithFreed55(key, an, subPage) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isS2 = key === "redzone_2";
  const cKey = tvActiveConceptKey;
  const cm = RED_CONCEPT_META[cKey] || RED_CONCEPT_META.storm;

  if (!IS_DEMO_MODE && !an.hafGroupsDone) {
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: false, redzone: false, isRed: false, stinger: "YOKLAMA BEKLENİYOR",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:var(--tv-gold);"><div class="tv-center-title" style="color:var(--tv-gold-bright);">YOKLAMA BEKLENİYOR</div><div class="tv-center-desc">Tüm Hafızlık &amp; Hafızlık B grupları tamamlandığında Kırmızı Bölge otomatik açılır.</div><div class="tv-wait-chips">${(an.waitingHafGroups || an.waitingGroups).map(g => `<span class="tv-status-pill is-wait">${esc(g.title)}</span>`).join("")}</div></div></div>`
    };
  }

  const activeRed = (an.todayVermeyenler || []).slice();
  const freedAll = getEffectiveFreedToday55(an);
  const freedIds = new Set(freedAll.map(f => f.id));

  // Page 1 blends freed students (up to 4) into the red lineup so the audience watches them transform & fly up!
  const freedForScene = freedAll.slice(0, 4).map(f => ({
    id: f.id, name: f.name, groupTitle: f.groupTitle, neviLabel: f.neviLabel, photoUrl: f.photoUrl || "",
    streak: Math.max(2, Number(f.prevStreak) || 2), weeklyVermedi: Math.max(2, Number(f.prevVermedi) || 3),
    missedDays: [], _isFreedToday: true, _freedLabel: f.label || "Kırmızı Bölgeden Çıktı!"
  }));
  // Avoid duplicate if demo student is also in activeRed
  const filteredActive = activeRed.filter(x => !freedIds.has(x.id));
  const combined = freedForScene.concat(filteredActive);

  if (!combined.length) {
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: true, redzone: false, isRed: false, stinger: "TEMİZ LİSTE",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:#34d399;"><div class="tv-center-title" style="color:#a7f3d0;">ELHAMDÜLİLLAH • KIRMIZI BÖLGE BOŞ!</div></div></div>`
    };
  }

  const totalPages = Math.max(1, Math.ceil(combined.length / 8));
  const pageIdx = subPage % totalPages;
  const slice = combined.slice(pageIdx * 8, (pageIdx + 1) * 8);
  const hasFreedOnPage = pageIdx === 0 && freedForScene.length > 0;
  const title = isS2 ? cm.s2Title : `${cm.s1Title}${cm.s1Stamp ? ` • ${cm.s1Stamp}` : ""}`;
  const stamp = isS2 ? cm.s2Stamp : cm.s1Stamp;

  // Render cards with data-freed-id & kurtuldu stamp injected
  const startRank = pageIdx * 8 + 1;
  let bodyHtml = "";
  const makeHeroCard = (st, rank, is1, showStamp) => {
    const b = getBadge(st, false);
    const fAttr = st._isFreedToday ? ` data-freed-id="${esc(st.id)}"` : "";
    return `<div class="tv-podium-hero ${is1 ? "is-rank1" : ""}"${fAttr}>
      <span class="tv-rank-badge">#${rank}</span>
      ${st._isFreedToday ? `<div class="tv-kurtuldu-stamp">✅ KURTULDU!</div>` : ""}
      <div class="tv-hero-photo">
        <div class="tv-hero-photo-in">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        ${showStamp && stamp ? `<span class="tv-photo-stamp">${esc(stamp)}</span>` : ""}
      </div>
      <div class="tv-hero-name">${esc(st.name)}</div>
      <div class="tv-hero-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
      <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
    </div>`;
  };
  const makeBaseCard = (st, rank) => {
    const b = getBadge(st, false);
    const fAttr = st._isFreedToday ? ` data-freed-id="${esc(st.id)}"` : "";
    return `<div class="tv-podium-base"${fAttr}>
      ${st._isFreedToday ? `<div class="tv-kurtuldu-stamp" style="font-size:19px;padding:7px 14px;">✅ KURTULDU!</div>` : ""}
      <div class="tv-base-rank">#${rank}</div>
      <div class="tv-base-photo">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
      <div class="tv-base-name">${esc(st.name)}</div>
      <div class="tv-base-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
      <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
    </div>`;
  };

  if (pageIdx === 0) {
    const top3 = slice.slice(0, 3), bot5 = slice.slice(3, 8);
    const orderedTop = [];
    if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
    if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
    if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });
    const topHtml = `<div class="tv-pyramid-top">${orderedTop.map(({ rank, st }) => makeHeroCard(st, rank, rank === 1, rank === 1)).join("")}</div>`;
    const botHtml = bot5.length ? `<div class="tv-pyramid-bot">${bot5.map((st, i) => makeBaseCard(st, i + 4)).join("")}</div>` : "";
    bodyHtml = `<div class="tv-pyramid-stage ${bot5.length ? "" : "is-top-only"}">${topHtml}${botHtml}</div>`;
  } else if (slice.length <= 4) {
    bodyHtml = `<div class="tv-red-row-few">${slice.map((st, i) => makeHeroCard(st, startRank + i, false, true)).join("")}</div>`;
  } else {
    bodyHtml = `<div class="tv-red-grid-8">${slice.map((st, i) => makeBaseCard(st, startRank + i)).join("")}</div>`;
  }

  const allClearedAfter = filteredActive.length === 0;
  const pillStr = `${filteredActive.length} Talebe${freedForScene.length ? ` • ${freedForScene.length} Kurtuldu` : ""}${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""} • ${isS2 ? "2/2" : "1/2"}`;
  const durMs = hasFreedOnPage ? Math.max(Math.round(baseDur * 1.5), 18500) : Math.round(baseDur * 1.5);

  return {
    totalPages, durMs, slideMode: "redzone", concept: cKey, confetti: false,
    redzone: cKey === "storm" || cKey === "lava" || cKey === "radar", isRed: true,
    stinger: isS2 ? cm.stinger2 : cm.stinger1,
    hasFreedScene: hasFreedOnPage,
    allClearedAfter,
    html: `<div class="tv-slide-wrap"><div class="tv-redzone-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.bolt}</span><span>${esc(title)}</span></div>
        <span class="tv-slide-pill">${esc(pillStr)}</span>
      </div>
      ${bodyHtml}
      <div id="tvAllFreedBanner" class="tv-all-freed-banner hidden">
        <div style="font-size:44px;font-weight:900;color:#fef08a;">ELHAMDÜLİLLAH!</div>
        <div style="font-size:26px;font-weight:700;margin-top:8px;">Bugün Kırmızı Bölgedeki Herkes Kurtuldu!</div>
      </div>
      ${hasFreedOnPage ? buildFreedHeroOverlayHtml55(freedForScene) : ""}
    </div></div>`
  };
}

function startFreedFourActScene55(allClearedAfter) {
  clearFreedStageTimers55();
  const freedCards = Array.from(document.querySelectorAll("[data-freed-id]"));
  const heroOv = $("tvFreedHeroOverlay");
  if (!freedCards.length || !heroOv) return;

  // Perde 2A (3.2s): Kartlar yeşile döner & ✅ KURTULDU! damgası basılır
  tvFreedTimers55.push(setTimeout(() => {
    freedCards.forEach(c => {
      c.classList.add("is-freed-green");
      const chip = c.querySelector(".tv-alert-chip");
      if (chip) chip.textContent = "✅ KURTULDU!";
    });
    playSoftChime50("podium");
  }, 3200));

  // Perde 2B (4.3s): Yeşil kartlar yukarı doğru kayıp kaybolur
  tvFreedTimers55.push(setTimeout(() => {
    freedCards.forEach(c => c.classList.add("is-freed-flyup"));
  }, 4300));

  // Perde 3 (5.0s): Ön plan büyük "MAŞALLAH • KURTULDU" kartı + altın konfeti + zil
  tvFreedTimers55.push(setTimeout(() => {
    heroOv.classList.remove("hidden");
    fx.confetti = true;
    playSoftChime50("celebrate");
  }, 5000));

  // Perde 4 (11.4s): Ön plan kapanır, temizlenmiş liste (veya "Herkes Kurtuldu!") görünür
  tvFreedTimers55.push(setTimeout(() => {
    heroOv.classList.add("is-closing");
    freedCards.forEach(c => c.classList.add("is-freed-gone"));
    if (allClearedAfter && $("tvAllFreedBanner")) {
      const pyr = document.querySelector(".tv-pyramid-stage");
      if (pyr) pyr.style.display = "none";
      $("tvAllFreedBanner").classList.remove("hidden");
    }
  }, 11400));

  tvFreedTimers55.push(setTimeout(() => {
    heroOv.classList.add("hidden");
    heroOv.classList.remove("is-closing");
    fx.confetti = false;
  }, 11900));
}

// ============================================================================
// SABAHIN İLKLERİ: IN-PLACE LIVE PATCHING (POLA 1 • 0% KIRPMA) + 11:45 SONRASI ROTASYON
// ============================================================================
function buildMorningPodiumCardInner55(rank, st) {
  const medalFor = (r) => r === 1 ? SVG_ICO_54.medal("#fde047", "#ca8a04", "1") : (r === 2 ? SVG_ICO_54.medal("#e2e8f0", "#94a3b8", "2") : SVG_ICO_54.medal("#fdba74", "#c2410c", "3"));
  return `<div class="tv-mp-rank">${medalFor(rank)}<span>${rank}. İLK VEREN</span></div>
    <div class="tv-mp-avatar">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
    <div class="tv-mp-name">${esc(st.name)}</div>
    <div class="tv-mp-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
    <span class="tv-mp-time">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>`;
}

function buildMorningGridRowHtml55(absRank, st, isNew) {
  return `<div class="tv-mg-row ${isNew ? "is-live-enter" : ""}" data-morn-id="${esc(st.id)}">
    <div class="tv-mg-left">
      <span class="tv-mg-num">#${absRank}</span>
      <div class="tv-mg-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
      <div style="min-width:0;flex:1;"><div class="tv-mg-name">${esc(st.name)}</div><div class="tv-mg-grp">${esc(st.groupTitle)}</div></div>
    </div>
    <span class="tv-mg-time">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
  </div>`;
}

// Override renderMorningSlide50 to tag root/podium/grid IDs for zero-flicker in-place patching!
renderMorningSlide50 = function (an, subPage) {
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));
  const curPage = subPage % totalPages;
  const restSlice = rest.slice(curPage * 6, (curPage + 1) * 6);
  const gridCls = restSlice.length <= 3
    ? `is-single-row ${restSlice.length <= 2 ? "is-count-12" : ""}`
    : "is-two-rows";
  const orderedTop = [];
  if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
  if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
  if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

  tvRenderedMorningIds55 = new Set(list.map(x => x.id));
  tvRenderedMorningTop55 = top3.map(x => x.id);
  tvRenderedMorningCount55 = list.length;

  return {
    totalPages, durMs: 12000, slideMode: "morning", confetti: false, redzone: false, stinger: "SABAHIN İLKLERİ",
    html: `<div class="tv-slide-wrap"><div id="tvMorningStageRoot" class="tv-morning-stage">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${SVG_ICO_54.dawn}</span><span>SABAHIN İLKLERİ • İLK DERS VERENLER</span></div>
        <span id="tvMorningPill" class="tv-slide-pill">${list.length} Talebe Verdi${totalPages > 1 ? ` • Sayfa ${curPage + 1}/${totalPages}` : " • Canlı Sıralama"}</span>
      </div>
      <div id="tvMorningFastestBanner" class="tv-fastest-banner ${ms.fastestGroup ? "" : "hidden"}">${ms.fastestGroup ? `⚡ GÜNÜN EN HIZLI GRUBU: ${esc(ms.fastestGroup.title)} • ${esc(ms.fastestGroup.time)}` : ""}</div>
      ${list.length ? `
        <div id="tvMorningPodium" class="tv-morning-podium">${orderedTop.map(({ rank, st }) => `
          <div class="tv-mp-card ${rank === 1 ? "is-first" : ""}" data-morn-rank="${rank}" data-morn-id="${esc(st.id)}">
            ${buildMorningPodiumCardInner55(rank, st)}
          </div>`).join("")}
        </div>
        <div id="tvMorningGrid" class="tv-morning-grid ${gridCls} ${restSlice.length ? "" : "hidden"}">${restSlice.map((st, idx) => buildMorningGridRowHtml55(curPage * 6 + idx + 4, st, false)).join("")}</div>
      ` : `<div class="tv-center-state"><div class="tv-center-title">Hayırlı Sabahlar • Ders Başladı!</div><div class="tv-center-desc">İlk dersini veren talebeler anında bu podyumda sıralanacaktır.</div></div>`}
    </div></div>`
  };
};

function patchMorningStageInPlace55(an) {
  const root = $("tvMorningStageRoot");
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  // If empty state was shown and now we have students (or root missing), render once cleanly
  if (!root || (tvRenderedMorningCount55 <= 0 && list.length > 0) || (list.length === 0 && tvRenderedMorningCount55 > 0)) {
    showCurrentSlide(false, false);
    return;
  }
  if (!list.length) return;

  const newIds = new Set(list.filter(x => !tvRenderedMorningIds55.has(x.id)).map(x => x.id));
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));

  // Pola 1: If a newly entered student is in the bottom list, jump ONLY the bottom grid to their page!
  let targetPage = tvSubPage % totalPages;
  if (newIds.size > 0 && rest.length > 0) {
    for (let i = rest.length - 1; i >= 0; i--) {
      if (newIds.has(rest[i].id)) { targetPage = Math.floor(i / 6); break; }
    }
    tvSubPage = targetPage;
  }

  // 1) Update header pill & fastest group banner in place
  if ($("tvMorningPill")) {
    $("tvMorningPill").textContent = `${list.length} Talebe Verdi${totalPages > 1 ? ` • Sayfa ${targetPage + 1}/${totalPages}` : " • Canlı Sıralama"}`;
  }
  if ($("tvMorningFastestBanner")) {
    if (ms.fastestGroup) {
      $("tvMorningFastestBanner").textContent = `⚡ GÜNÜN EN HIZLI GRUBU: ${ms.fastestGroup.title} • ${ms.fastestGroup.time}`;
      $("tvMorningFastestBanner").classList.remove("hidden");
    } else $("tvMorningFastestBanner").classList.add("hidden");
  }

  // 2) Patch Top 3 Podium in place (existing unchanged cards NEVER flicker!)
  const pod = $("tvMorningPodium");
  if (pod) {
    const orderedTop = [];
    if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
    if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
    if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

    const topIdsNow = top3.map(x => x.id).join(",");
    const topIdsPrev = tvRenderedMorningTop55.join(",");
    if (topIdsNow !== topIdsPrev) {
      pod.innerHTML = orderedTop.map(({ rank, st }) => `
        <div class="tv-mp-card ${rank === 1 ? "is-first" : ""} ${newIds.has(st.id) ? "is-live-enter" : ""}" data-morn-rank="${rank}" data-morn-id="${esc(st.id)}">
          ${buildMorningPodiumCardInner55(rank, st)}
        </div>`).join("");
    } else {
      // Only update time text silently if timestamp refined
      orderedTop.forEach(({ rank, st }) => {
        const card = pod.querySelector(`[data-morn-rank="${rank}"]`);
        const tSpan = card && card.querySelector(".tv-mp-time span");
        if (tSpan && tSpan.textContent !== st.timeStr) tSpan.textContent = st.timeStr;
      });
    }
  }

  // 3) Patch Bottom Grid in place (Pola 1: only new cards animate in!)
  const grid = $("tvMorningGrid");
  if (grid) {
    const restSlice = rest.slice(targetPage * 6, (targetPage + 1) * 6);
    if (!restSlice.length) {
      grid.classList.add("hidden");
      grid.innerHTML = "";
    } else {
      const gridCls = restSlice.length <= 3
        ? `is-single-row ${restSlice.length <= 2 ? "is-count-12" : ""}`
        : "is-two-rows";
      grid.className = `tv-morning-grid ${gridCls}`;
      const existingDomIds = Array.from(grid.querySelectorAll("[data-morn-id]")).map(el => el.getAttribute("data-morn-id")).join(",");
      const nextDomIds = restSlice.map(x => x.id).join(",");
      if (existingDomIds !== nextDomIds) {
        grid.innerHTML = restSlice.map((st, idx) => buildMorningGridRowHtml55(targetPage * 6 + idx + 4, st, newIds.has(st.id))).join("");
      } else {
        restSlice.forEach((st) => {
          const row = grid.querySelector(`[data-morn-id="${CSS.escape(st.id)}"]`);
          const tSpan = row && row.querySelector(".tv-mg-time span");
          if (tSpan && tSpan.textContent !== st.timeStr) tSpan.textContent = st.timeStr;
        });
      }
    }
  }

  tvRenderedMorningIds55 = new Set(list.map(x => x.id));
  tvRenderedMorningTop55 = top3.map(x => x.id);
  tvRenderedMorningCount55 = list.length;

  // Keep pagination timer smoothly alive if >1 page in Morning Window
  if (!tvPaused && totalPages > 1 && isMorningWindowNow50(an.bdt) && newIds.size > 0) {
    clearTimeout(tvSubPageTimer);
    clearTimeout(tvSlideTimer);
    tvSubPageTimer = setTimeout(() => { tvSubPage = (tvSubPage + 1) % totalPages; showCurrentSlide(false, false); }, 12000);
  }
}

// Wrap buildActiveSlidesList: after 11:45 keep `morning` in regular rotation ONLY if >=1 student setored today!
const _origBuildSlides55 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  let list = _origBuildSlides55(an);
  if (!isMorningWindowNow50(an.bdt)) {
    const ms = computeMorningAndStreaks50(an);
    if (ms.earlyList.length === 0) {
      list = list.filter(k => k !== "morning");
    } else if (tvConfig.enabledSlides.morning !== false && !list.includes("morning")) {
      list.splice(Math.min(1, list.length), 0, "morning");
    }
  }
  return list.length ? list : ["today"];
};

// Wrap renderSlideHtml to use the new 4-Act RedZone renderer
const _origRenderSlide55 = renderSlideHtml;
let _lastRedRendered55 = null;
renderSlideHtml = function (key, an, subPage) {
  if (key === "redzone_1" || key === "redzone_2") {
    const r = renderRedZoneWithFreed55(key, an, subPage);
    _lastRedRendered55 = r;
    return r;
  }
  _lastRedRendered55 = null;
  return _origRenderSlide55(key, an, subPage);
};

// Wrap showCurrentSlide to trigger 4-Act Freed animation & prevent Morning flickering
const _origShowSlide55 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearFreedStageTimers55();
  const res = _origShowSlide55(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if ((key === "redzone_1" || key === "redzone_2") && _lastRedRendered55 && _lastRedRendered55.hasFreedScene) {
    const allCleared = Boolean(_lastRedRendered55.allClearedAfter);
    const delay = (!useStinger || tvConfig.animMode === "sabit") ? 60 : 340;
    tvFreedTimers55.push(setTimeout(() => startFreedFourActScene55(allCleared), delay));
  }
  return res;
};

// Wrap refreshLoop:
// 1) Sync local Freed detector
// 2) On Morning slide, use ZERO-FLICKER patchMorningStageInPlace55 instead of showCurrentSlide!
const _origRefresh55 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  const prevMorningActive = !isFirst && tvSlides[tvSlideIdx] === "morning" && Boolean($("tvMorningStageRoot"));
  // Temporarily avoid double full-rerender during morning by handling it in-place below
  await _origRefresh55(isFirst, checkBreaking);
  const an = computeAllTvAnalytics();
  syncTvLocalFreedDetector55(an);
  if (prevMorningActive && tvSlides[tvSlideIdx] === "morning") {
    patchMorningStageInPlace55(an);
  }
};

// Prevent _origRefresh50 and _origRefresh54 from doing harsh innerHTML wipe when Morning slide is already mounted!
// Patch the two raw calls inside tv.js directly below via clean Python replace.

// Demo button: 🔓 Kurtuldu -> triggers repeating 4-Act cinematic simulation on Kırmızı Bölge!
if (IS_DEMO_MODE) {
  $("demoFreedBtn")?.addEventListener("click", () => {
    if (tvDemoFreedList55.length) {
      tvDemoFreedList55 = [];
      $("demoFreedBtn")?.classList.remove("is-on");
      demoJumpToSlide51("redzone_1");
    } else {
      tvDemoFreedList55 = [
        { id: "d7", name: "Abdullah Faruk", groupTitle: "Agus He", neviLabel: "Hafızlık", photoUrl: "", prevVermedi: 4, nowVermedi: 1, prevStreak: 4, label: "Telafi ile Kurtuldu (4 → 1 Vermedi)", ts: Date.now() },
        { id: "h2", name: "Süleyman Emre", groupTitle: "Hazırlık A", neviLabel: "Hazırlık", photoUrl: "", prevVermedi: 2, nowVermedi: 2, prevStreak: 2, label: "Bugün Dersini Verdi • Serbest!", ts: Date.now() - 1000 }
      ];
      $("demoFreedBtn")?.classList.add("is-on");
      demoJumpToSlide51("redzone_1");
    }
  });
}


// ============================================================================
// v=ist56 BROADCAST MASTER MODULE:
// 1) Slide 1: Futuristik Telemetri HUD (7 Mevsim Uyumlu • Rotating Gyro + 20-Seg LED)
// 2) Slide: Haftalık Gelişim Arenası (6 Dikey Düello Kartı + Twin-Arc Skorbord)
// 3) Slide: Ayın Özeti (1–7. Gün Özel Yayın + Sıfır Zayiat 5s Dönen Yıldızlar)
// ============================================================================
let tvDemoForceMonthly56 = false;
let tvMonthlyStarTimer56 = null;
let tvMonthlyStarTick56 = 0;
let tvLastMonthlySifir56 = [];

// Enrich demo dataset with rich last-week & last-month history so Demo shows realistic Weekly Arena + Monthly Recap!
const _origLoadDemo56 = loadDemoDataset;
loadDemoDataset = function () {
  _origLoadDemo56();
  const bdt = getBdtNow();
  const curMon = getMondayISO(bdt.iso);
  const prevMon = addDaysISO(curMon, -7);
  // Seed 6 days of previous week + earlier days of current week + full previous month for vibrant Demo preview
  const existingKeys = new Set(tvLogs.map(l => `${l.date}__${l.studentId}`));
  const addDemoLog = (dt, sid, st) => {
    const k = `${dt}__${sid}`;
    if (!existingKeys.has(k)) { existingKeys.add(k); tvLogs.push({ date: dt, studentId: sid, status: st }); }
  };
  const allDemoIds = tvStudents.map(s => s.id);
  // Current week Mon..Sat up to today
  for (let off = 0; off < 6; off++) {
    const dt = addDaysISO(curMon, off);
    if (dt > bdt.iso) break;
    allDemoIds.forEach((sid, idx) => {
      const st = (idx < 7 || (idx === 7 && off % 2 === 0) || (idx === 8)) ? "Setor" : (off === 4 ? "Setor" : "Tidak Setor");
      addDemoLog(dt, sid, st);
    });
  }
  // Previous week Mon..Sat (slightly lower so we see positive +6%..+12% growth!)
  for (let off = 0; off < 6; off++) {
    const dt = addDaysISO(prevMon, off);
    allDemoIds.forEach((sid, idx) => {
      const st = (idx < 6 || (idx === 8 && off % 2 === 0)) ? "Setor" : "Tidak Setor";
      addDemoLog(dt, sid, st);
    });
  }
  // Previous calendar month + 2 months ago for Monthly Recap + Sıfır Zayiat rotation (7 students with 0 misses!)
  const pmStart = new Date(Date.UTC(bdt.y, bdt.m - 1, 1));
  const pmDays = new Date(Date.UTC(bdt.y, bdt.m, 0)).getUTCDate();
  for (let d = 1; d <= pmDays; d++) {
    const cur = new Date(Date.UTC(pmStart.getUTCFullYear(), pmStart.getUTCMonth(), d));
    if (cur.getUTCDay() === 0) continue;
    const iso = `${cur.getUTCFullYear()}-${String(cur.getUTCMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    allDemoIds.forEach((sid, idx) => {
      // d1,d2,d3,d4,d9,d10,d11 => 0 misses (Sıfır Zayiat!)
      const isClean = ["d1", "d2", "d3", "d4", "d9", "d10", "d11"].includes(sid);
      const st = isClean ? "Setor" : ((d + idx) % 4 === 0 ? "Tidak Setor" : "Setor");
      addDemoLog(iso, sid, st);
    });
  }
  const p2Start = new Date(Date.UTC(bdt.y, bdt.m - 2, 1));
  const p2Days = new Date(Date.UTC(bdt.y, bdt.m - 1, 0)).getUTCDate();
  for (let d = 1; d <= p2Days; d += 2) {
    const cur = new Date(Date.UTC(p2Start.getUTCFullYear(), p2Start.getUTCMonth(), d));
    if (cur.getUTCDay() === 0) continue;
    const iso = `${cur.getUTCFullYear()}-${String(cur.getUTCMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    allDemoIds.forEach((sid, idx) => {
      addDemoLog(iso, sid, (idx < 7 && (d + idx) % 5 !== 0) ? "Setor" : "Tidak Setor");
    });
  }
};

// ----------------------------------------------------------------------------
// 1) SLAYT 1: FUTURİSTİK TELEMETRİ HUD (BUGÜN CANLI DERS DURUMU)
// ----------------------------------------------------------------------------
function buildGyroSvg56(pct, gradId, c1, c2, centerVal, centerLbl, subCount) {
  const R = 84, C = 2 * Math.PI * R;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const dashOff = (C * (1 - clamped / 100)).toFixed(1);
  // Generate 36 precision tick marks around outer gyro ring
  let ticks = "";
  for (let i = 0; i < 36; i++) {
    const ang = i * 10;
    const major = i % 3 === 0;
    const r1 = major ? 102 : 107;
    const r2 = 114;
    const rad = (ang - 90) * Math.PI / 180;
    const x1 = (126 + r1 * Math.cos(rad)).toFixed(1);
    const y1 = (126 + r1 * Math.sin(rad)).toFixed(1);
    const x2 = (126 + r2 * Math.cos(rad)).toFixed(1);
    const y2 = (126 + r2 * Math.sin(rad)).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? c2 : "rgba(186,230,253,0.42)"}" stroke-width="${major ? 2.2 : 1.3}" />`;
  }
  return `<div class="tv-gyro-wrap">
    <svg class="tv-gyro-svg" viewBox="0 0 252 252">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <g class="tv-gyro-outer-spin">
        <circle cx="126" cy="126" r="118" fill="none" stroke="rgba(148,197,240,0.22)" stroke-width="1.5" stroke-dasharray="14 8" />
        ${ticks}
      </g>
      <g class="tv-gyro-inner-spin">
        <circle cx="126" cy="126" r="68" fill="none" stroke="rgba(253,224,71,0.34)" stroke-width="1.5" stroke-dasharray="6 6" />
      </g>
      <circle cx="126" cy="126" r="${R}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="15" />
      <circle cx="126" cy="126" r="${R}" fill="none" stroke="url(#${gradId})" stroke-width="15" stroke-linecap="round"
        transform="rotate(-90 126 126)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${dashOff}"
        style="filter:drop-shadow(0 0 10px ${c2});" />
    </svg>
    <div class="tv-gyro-center">
      <div class="tv-gyro-pct">%${clamped}</div>
      <div class="tv-gyro-lbl">${esc(centerLbl)}</div>
      <div class="tv-gyro-cnt">${esc(subCount)}</div>
      <div class="tv-gyro-sub">TALEBE</div>
    </div>
  </div>`;
}

function buildLedBarHtml56(g) {
  const totalSegs = 20;
  if (g.waiting) {
    return `<div class="tv-hud-led-rail">
      ${Array.from({ length: totalSegs }, () => `<span class="tv-hud-led is-wait-dim"></span>`).join("")}
      <div class="tv-hud-scan-beam"></div>
    </div>`;
  }
  const denom = Math.max(1, g.total);
  const litOk = Math.round((g.verdi / denom) * totalSegs);
  const litBad = g.vermedi > 0 ? Math.max(1, Math.round((g.vermedi / denom) * totalSegs)) : 0;
  const cells = [];
  for (let i = 0; i < totalSegs; i++) {
    if (i < litOk) cells.push(`<span class="tv-hud-led ${g.isHz ? "is-lit-em" : "is-lit"}"></span>`);
    else if (i < litOk + litBad) cells.push(`<span class="tv-hud-led is-lit-red"></span>`);
    else cells.push(`<span class="tv-hud-led"></span>`);
  }
  return `<div class="tv-hud-led-rail">${cells.join("")}</div>`;
}

function renderTodayHudSlide56(an, subPage) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const perPage = 4;
  const totalPages = Math.max(1, Math.ceil(an.groupStatuses.length / perPage));
  const curPage = subPage % totalPages;
  const slice = an.groupStatuses.slice(curPage * perPage, (curPage + 1) * perPage);
  const restFooter = an.groupStatuses.filter(g => !slice.includes(g));

  // Separate Hafızlık A vs Hafızlık B counts cleanly for telemetry breakdown
  let hafAV = 0, hafAT = 0, hafBV = 0, hafBT = 0;
  an.groupStatuses.forEach(g => {
    if (g.isHz) return;
    if (g.neviLabel === "Hafızlık B") { hafBV += g.verdi; hafBT += g.total; }
    else { hafAV += g.verdi; hafAT += g.total; }
  });
  const hafTotAct = an.haf.verdi + an.haf.vermedi;
  const hzTotAct = an.hz.verdi + an.hz.vermedi;
  const gearSvg = `<svg class="tv-hud-gear" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/></svg>`;
  const ecgSvg = `<svg width="44" height="22" viewBox="0 0 44 22" fill="none"><path d="M1 11h11l4-8 5 16 4-10 3 2h15" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  return {
    totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false, stinger: "DAİMİ • TELEMETRİ",
    html: `<div class="tv-slide-wrap">
      <div class="tv-hud-head">
        <div class="tv-hud-title-box">
          ${gearSvg}
          <div>
            <div class="tv-hud-title-main">BUGÜN CANLI DERS DURUMU <span>• SLAYT ${tvSlideIdx + 1}/${tvSlides.length || 1}</span></div>
            <div class="tv-hud-title-sub">MEDRESE GENEL DURUMU • GERÇEK ZAMANLI TELEMETRİ AKIŞI</div>
          </div>
        </div>
        <div class="tv-hud-sig-pill">
          <span class="tv-hud-sig-dot"></span>
          <span>${an.allGroupsDone ? `TÜM YOKLAMALAR TAMAM • ${an.groupStatuses.length} GRUP` : `SİNYAL AKTİF • ${an.waitingGroups.length} GRUP BEKLENİYOR`}</span>
        </div>
      </div>

      <div class="tv-hud-grid">
        <div class="tv-hud-left">
          <div class="tv-hud-panel tv-stagger" style="--d:0ms;">
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAFIZLIK &amp; HAFIZLIK B <span>• %${an.haf.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HAF</span>
            </div>
            <div class="tv-hud-gauge-body">
              <div class="tv-hud-side-label">
                <div class="tv-hud-side-title">Hafızlık &amp; Hafızlık B</div>
                <div class="tv-hud-side-code">CANLI DURUM</div>
              </div>
              ${buildGyroSvg56(an.haf.pct, "hudHafGrad56", "#fef08a", "#eab308", an.haf.pct, "VERDİ", `${an.haf.verdi}/${hafTotAct || 0}`)}
              <div class="tv-hud-metrics">
                <div class="tv-hud-m-row is-ok"><span>Hafızlık:</span><strong>${hafAV}/${hafAT}</strong></div>
                <div class="tv-hud-m-row is-gold"><span>Hafızlık B:</span><strong>${hafBV}/${hafBT}</strong></div>
                <div class="tv-hud-m-row ${an.haf.vermedi > 0 ? "is-bad" : "is-ok"}"><span>Vermedi / İzin:</span><strong>${an.haf.vermedi} / ${an.haf.izin}</strong></div>
              </div>
            </div>
          </div>

          <div class="tv-hud-panel tv-stagger" style="--d:120ms;">
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAZIRLIK EZBER <span>• %${an.hz.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HZR</span>
            </div>
            <div class="tv-hud-gauge-body">
              <div class="tv-hud-side-label">
                <div class="tv-hud-side-title">Hazırlık Ezber</div>
                <div class="tv-hud-side-code">HEDEF: %100</div>
              </div>
              ${buildGyroSvg56(an.hz.pct, "hudHzGrad56", "#a7f3d0", "#10b981", an.hz.pct, "VERDİ", `${an.hz.verdi}/${hzTotAct || 0}`)}
              <div class="tv-hud-metrics">
                <div class="tv-hud-m-row is-ok"><span>Verdi:</span><strong>${an.hz.verdi}</strong></div>
                <div class="tv-hud-m-row ${an.hz.vermedi > 0 ? "is-bad" : "is-ok"}"><span>Vermedi:</span><strong>${an.hz.vermedi}</strong></div>
                <div class="tv-hud-m-row is-gold"><span>İzin / Hasta:</span><strong>${an.hz.izin}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div class="tv-hud-panel tv-stagger" style="--d:180ms;">
          <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
          <div class="tv-hud-panel-bar">
            <div class="tv-hud-panel-title">${ICONS.chart} <span>GRUP YOKLAMA TELEMETRİSİ</span></div>
            <span class="tv-hud-panel-tag">${totalPages > 1 ? `SAYFA ${curPage + 1}/${totalPages}` : `${an.groupStatuses.length} AKTİF GRUP`}</span>
          </div>
          <div class="tv-hud-grp-body">
            <div class="tv-hud-grp-list">
              ${slice.map((g, idx) => {
                const stCls = g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad");
                const gPct = (g.verdi + g.vermedi) > 0 ? Math.round((g.verdi / (g.verdi + g.vermedi)) * 100) : 0;
                const pillTxt = g.waiting ? "⏳ YOKLAMA BEKLENİYOR" : (g.vermedi === 0 ? `✅ SIFIR ZAYİAT • %100` : `⚠️ ${g.vermedi} VERMEDİ • %${gPct}`);
                return `<div class="tv-hud-grp-mod ${stCls} tv-stagger-left" style="--d:${idx * 95}ms;">
                  <div class="tv-hud-gm-top">
                    <div class="tv-hud-gm-name"><span>${esc(g.title)}</span><span class="tv-hud-gm-nevi">${esc(g.neviLabel)}</span></div>
                    <span class="tv-hud-gm-pill ${stCls}">${pillTxt}</span>
                  </div>
                  <div class="tv-hud-gm-bot">
                    ${buildLedBarHtml56(g)}
                    <div class="tv-hud-node">${g.waiting ? ecgSvg : `<span class="tv-hud-pulse-dot ${stCls}"></span>`}</div>
                    <div class="tv-hud-gm-count"><strong>${g.verdi}/${g.total}</strong><span>TALEBE</span></div>
                  </div>
                </div>`;
              }).join("")}
            </div>
            <div class="tv-hud-foot-strip">
              <span>${restFooter.length
                ? restFooter.map(g => `${esc(g.title)}: <strong>${g.waiting ? "Bekleniyor" : `${g.verdi}/${g.total}`}</strong>`).join(" &nbsp;•&nbsp; ")
                : `⚡ Realtime Aktif • Hocalar işaretlediği anda telemetri anında güncellenir`}</span>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
}

// ----------------------------------------------------------------------------
// 2) SLAYT: HAFTALIK GELİŞİM ARENASI (BU HAFTA vs GEÇEN HAFTA)
// ----------------------------------------------------------------------------
function computeWeeklyArena56(an) {
  const todayISO = an.bdt.iso;
  const curMon = an.weekMon;
  const prevMon = addDaysISO(curMon, -7);
  const allLogs = tvLogs.concat(tvHzLogs);

  const dayNames = ["PAZARTESİ", "SALI", "ÇARŞAMBA", "PERŞEMBE", "CUMA", "CUMARTESİ"];
  const byDate = new Map();
  allLogs.forEach(l => {
    if (!l.date) return;
    let b = byDate.get(l.date);
    if (!b) { b = { v: 0, n: 0 }; byDate.set(l.date, b); }
    if (isVerdi(l.status)) b.v++;
    else if (isVermedi(l.status)) b.n++;
  });

  const days = [];
  let curSumV = 0, curSumA = 0, prevSumV = 0, prevSumA = 0;
  let bestDay = null;

  for (let i = 0; i < 6; i++) {
    const cIso = addDaysISO(curMon, i);
    const pIso = addDaysISO(prevMon, i);
    const isFuture = cIso > todayISO;
    const cStat = byDate.get(cIso) || { v: 0, n: 0 };
    const pStat = byDate.get(pIso) || { v: 0, n: 0 };
    const cTot = cStat.v + cStat.n;
    const pTot = pStat.v + pStat.n;
    const cPct = (!isFuture && cTot > 0) ? Math.round((cStat.v / cTot) * 100) : null;
    const pPct = pTot > 0 ? Math.round((pStat.v / pTot) * 100) : null;

    if (!isFuture && cTot > 0) {
      curSumV += cStat.v; curSumA += cTot;
      if (pTot > 0) { prevSumV += pStat.v; prevSumA += pTot; }
    }
    const diff = (cPct !== null && pPct !== null) ? (cPct - pPct) : null;
    const obj = { idx: i, name: dayNames[i], cIso, isFuture, cPct, pPct, diff, cVerdi: cStat.v, cTot };
    days.push(obj);
    if (cPct !== null && (!bestDay || cPct > bestDay.cPct || (cPct === bestDay.cPct && cStat.v > bestDay.cVerdi))) {
      bestDay = obj;
    }
  }

  // Fallback prev week total across all 6 days if matched days had 0 logs
  if (prevSumA === 0) {
    for (let i = 0; i < 6; i++) {
      const pStat = byDate.get(addDaysISO(prevMon, i)) || { v: 0, n: 0 };
      prevSumV += pStat.v; prevSumA += (pStat.v + pStat.n);
    }
  }

  const curAvg = curSumA > 0 ? Number(((curSumV / curSumA) * 100).toFixed(1)) : 0;
  const prevAvg = prevSumA > 0 ? Number(((prevSumV / prevSumA) * 100).toFixed(1)) : 0;
  const totalDelta = prevSumA > 0 ? Number((curAvg - prevAvg).toFixed(1)) : 0;

  // Most Improved Group vs Previous Week
  const stGroup = new Map();
  tvStudents.forEach(s => stGroup.set(s.id, s.group));
  tvHzStudents.forEach(h => stGroup.set(h.id, h.group || "HAZIRLIK"));

  const grpMap = new Map();
  tvGroups.forEach(g => grpMap.set(g.id, { title: g.title, neviLabel: getNeviLabel(g.nevi), cv: 0, ca: 0, pv: 0, pa: 0 }));
  const curSat = addDaysISO(curMon, 5);
  const prevSat = addDaysISO(prevMon, 5);
  allLogs.forEach(l => {
    const gid = stGroup.get(l.studentId);
    const gm = grpMap.get(gid);
    if (!gm) return;
    const v = isVerdi(l.status) ? 1 : 0, n = isVermedi(l.status) ? 1 : 0;
    if (!v && !n) return;
    if (l.date >= curMon && l.date <= curSat && l.date <= todayISO) { gm.cv += v; gm.ca += (v + n); }
    else if (l.date >= prevMon && l.date <= prevSat) { gm.pv += v; gm.pa += (v + n); }
  });

  let topRiser = null;
  grpMap.forEach(gm => {
    if (gm.ca === 0) return;
    const cp = Math.round((gm.cv / gm.ca) * 100);
    const pp = gm.pa > 0 ? Math.round((gm.pv / gm.pa) * 100) : cp;
    const delta = cp - pp;
    if (!topRiser || delta > topRiser.delta || (delta === topRiser.delta && cp > topRiser.cp)) {
      topRiser = { title: gm.title, neviLabel: gm.neviLabel, cp, pp, delta };
    }
  });

  return { days, bestDay, curAvg, prevAvg, totalDelta, hasPrev: prevSumA > 0, topRiser };
}

function buildDuelArcSvg56(pct, gradId, c1, c2, lbl, isPrev) {
  const R = 74;
  // 240-degree sweep gauge arc
  const circ = 2 * Math.PI * R;
  const arcLen = circ * (240 / 360);
  const fillLen = arcLen * (Math.max(0, Math.min(100, Number(pct) || 0)) / 100);
  return `<div class="tv-arc-col ${isPrev ? "is-prev" : ""}">
    <svg class="tv-arc-svg" viewBox="0 0 184 166">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <circle cx="92" cy="94" r="${R}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${arcLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(150 92 94)" />
      <circle cx="92" cy="94" r="${R}" fill="none" stroke="url(#${gradId})" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${fillLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(150 92 94)"
        style="filter:drop-shadow(0 0 8px ${c2});" />
    </svg>
    <div class="tv-arc-center">
      <span class="tv-arc-lbl">${esc(lbl)}</span>
      <span class="tv-arc-val">%${pct}</span>
    </div>
  </div>`;
}

function renderWeeklyArenaSlide56(an) {
  const ar = computeWeeklyArena56(an);
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isUp = ar.totalDelta >= 0;
  const scoreTxt = ar.hasPrev
    ? (ar.totalDelta > 0 ? `+${ar.totalDelta}% ÖNDEYİZ` : (ar.totalDelta < 0 ? `${ar.totalDelta}% GERİDE` : "GEÇEN HAFTA İLE EŞİT"))
    : `BU HAFTA ORTALAMA %${ar.curAvg}`;

  const ticksHtml = `<div class="tv-meter-ticks">${Array.from({ length: 13 }, () => "<i></i>").join("")}</div>`;

  return {
    totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "normal", confetti: false, redzone: false, stinger: "HAFTALIK GELİŞİM ARENASI",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.bolt}</span><span>HAFTALIK GELİŞİM ARENASI • BU HAFTA vs GEÇEN HAFTA</span></div>
        <span class="tv-arena-head-pill ${!isUp ? "is-down" : ""}">⚡ HAFTALIK SKOR: ${esc(scoreTxt)}</span>
      </div>

      <div class="tv-arena-layout">
        <div class="tv-arena-days">
          ${ar.days.map((d, di) => {
            const isBest = ar.bestDay && ar.bestDay.idx === d.idx;
            const litSegs = d.cPct !== null ? Math.max(1, Math.round((d.cPct / 100) * 12)) : 0;
            const segs = Array.from({ length: 12 }, (_, si) => {
              const on = si < litSegs;
              return `<span class="tv-meter-seg ${on ? "is-on" : ""}" style="--sd:${(di * 60 + si * 38)}ms;"></span>`;
            }).join("");
            const vsCls = d.diff === null ? "is-flat" : (d.diff > 0 ? "is-up" : (d.diff < 0 ? "is-down" : "is-flat"));
            const diffTxt = d.isFuture ? "Bekleniyor" : (d.diff === null ? (d.cPct !== null ? "İlk Kayıt" : "—") : (d.diff > 0 ? `▲ +${d.diff}%` : (d.diff < 0 ? `▼ ${d.diff}%` : "• %0")));
            return `<div class="tv-day-duel-card ${isBest ? "is-best-day" : ""} ${d.isFuture ? "is-future" : ""} tv-stagger" style="--d:${di * 70}ms;">
              ${isBest ? `<span class="tv-best-day-crown">🔥 EN İYİ GÜN</span>` : ""}
              <div class="tv-day-lbl">${esc(d.name)}</div>
              <div class="tv-meter-shell">
                <div class="tv-meter-tube">${segs}</div>
                ${ticksHtml}
              </div>
              <div class="tv-day-pct">${d.cPct !== null ? `%${d.cPct}` : "—"}</div>
              <div class="tv-day-vs-pill ${vsCls}">
                <span class="tv-day-vs-prev">${d.pPct !== null ? `Geçen %${d.pPct}` : "Geçen —"}</span>
                <span class="tv-day-vs-diff">${diffTxt}</span>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div class="tv-arena-side">
          <div class="tv-duel-board tv-stagger" style="--d:160ms;">
            <div class="tv-duel-kicker">DUEL SKORBORD</div>
            <div class="tv-duel-arcs">
              ${buildDuelArcSvg56(ar.curAvg, "duelCur56", "#a7f3d0", "#10b981", "BU HAFTA", false)}
              ${buildDuelArcSvg56(ar.prevAvg, "duelPrev56", "#fed7aa", "#f97316", "GEÇEN HAFTA", true)}
            </div>
            <div class="tv-duel-delta-hex ${!isUp ? "is-down" : ""}">${ar.totalDelta >= 0 ? "▲" : "▼"} ${esc(scoreTxt)}</div>
          </div>

          <div class="tv-arena-kpi tv-stagger" style="--d:240ms;">
            <div class="tv-arena-kpi-ico">🔥</div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">EN İYİ GÜN</div>
              <div class="tv-arena-kpi-big">${ar.bestDay ? `${esc(ar.bestDay.name)} (%${ar.bestDay.cPct})` : "Hazırlanıyor"}</div>
              <div class="tv-arena-kpi-sub">${ar.bestDay ? `${ar.bestDay.cVerdi}/${ar.bestDay.cTot} Talebe Dersini Verdi` : "Bu haftanın verileri toplanıyor"}</div>
            </div>
          </div>

          <div class="tv-arena-kpi is-rise tv-stagger" style="--d:320ms;">
            <div class="tv-arena-kpi-ico">🚀</div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">EN HIZLI YÜKSELEN</div>
              <div class="tv-arena-kpi-big">${ar.topRiser ? `${esc(ar.topRiser.title)} (${ar.topRiser.delta >= 0 ? "+" : ""}${ar.topRiser.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-arena-kpi-sub">${ar.topRiser ? `%${ar.topRiser.pp} → %${ar.topRiser.cp} • ${esc(ar.topRiser.neviLabel)}` : "Grup karşılaştırması bekleniyor"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
}

// ----------------------------------------------------------------------------
// 3) SLAYT: AYIN ÖZETİ (1–7. GÜN ÖZEL YAYIN • SIFIR ZAYİAT 5s ROTASYON)
// ----------------------------------------------------------------------------
function computeMonthlyRecap56(an) {
  const bdt = an.bdt;
  // Target = Previous Calendar Month
  const pmDt = new Date(Date.UTC(bdt.y, bdt.m - 1, 1));
  const pmY = pmDt.getUTCFullYear(), pmM = pmDt.getUTCMonth();
  const pmYm = `${pmY}-${String(pmM + 1).padStart(2, "0")}`;
  const pmName = `${MONTHS_TR[pmM].toUpperCase()} ${pmY}`;

  // Previous-Previous Month (for MoM improvement delta!)
  const p2Dt = new Date(Date.UTC(bdt.y, bdt.m - 2, 1));
  const p2Ym = `${p2Dt.getUTCFullYear()}-${String(p2Dt.getUTCMonth() + 1).padStart(2, "0")}`;

  const allLogs = tvLogs.concat(tvHzLogs);
  const pmLogs = allLogs.filter(l => l.date.startsWith(pmYm));
  const p2Logs = allLogs.filter(l => l.date.startsWith(p2Ym));

  const stInfo = new Map();
  tvStudents.forEach(s => { const g = tvGroups.find(x => x.id === s.group); stInfo.set(s.id, { id: s.id, name: formatName(s.name), groupId: s.group, groupTitle: g ? g.title : s.group, neviLabel: g ? getNeviLabel(g.nevi) : "Hafızlık", juz: s.juz || 1, photoUrl: s.photoUrl || "" }); });
  tvHzStudents.forEach(h => { const g = tvGroups.find(x => x.id === h.group); stInfo.set(h.id, { id: h.id, name: formatName(h.name), groupId: h.group || "HAZIRLIK", groupTitle: g ? g.title : "Hazırlık", neviLabel: "Hazırlık", juz: 0, photoUrl: h.photoUrl || "" }); });

  // Group stats for pmYm & p2Ym
  const grpPM = new Map(), grpP2 = new Map();
  tvGroups.forEach(g => {
    grpPM.set(g.id, { id: g.id, title: g.title, leader: g.leader || g.title, neviLabel: getNeviLabel(g.nevi), v: 0, n: 0, days: new Set() });
    grpP2.set(g.id, { v: 0, n: 0 });
  });

  // Per-student monthly stats for Sıfır Zayiat
  const stPM = new Map();
  const activeDates = new Set();
  let totalVerdi = 0, totalVermedi = 0;

  pmLogs.forEach(l => {
    const info = stInfo.get(l.studentId);
    if (!info) return;
    activeDates.add(l.date);
    let sm = stPM.get(l.studentId);
    if (!sm) { sm = { ...info, v: 0, n: 0, curStreak: 0, maxStreak: 0, byDate: new Map() }; stPM.set(l.studentId, sm); }
    sm.byDate.set(l.date, l.status);
    const gm = grpPM.get(info.groupId);
    if (isVerdi(l.status)) {
      totalVerdi++; sm.v++;
      if (gm) { gm.v++; gm.days.add(l.date); }
    } else if (isVermedi(l.status)) {
      totalVermedi++; sm.n++;
      if (gm) { gm.n++; gm.days.add(l.date); }
    }
  });

  p2Logs.forEach(l => {
    const info = stInfo.get(l.studentId);
    if (!info) return;
    const gm = grpP2.get(info.groupId);
    if (!gm) return;
    if (isVerdi(l.status)) gm.v++;
    else if (isVermedi(l.status)) gm.n++;
  });

  // Compute max consecutive streak in pmYm per student & filter Sıfır Zayiat!
  const sortedActiveDates = Array.from(activeDates).sort();
  const totalActiveDays = Math.max(1, sortedActiveDates.length);
  const minVerdiForSifir = Math.max(1, Math.ceil(totalActiveDays * 0.80));
  const sifirList = [];

  stPM.forEach(sm => {
    let run = 0, best = 0;
    sortedActiveDates.forEach(dt => {
      const st = sm.byDate.get(dt) || "";
      if (isVerdi(st)) { run++; if (run > best) best = run; }
      else if (isVermedi(st)) { run = 0; }
    });
    sm.maxStreak = best;
    if (sm.n === 0 && sm.v >= minVerdiForSifir) {
      sifirList.push(sm);
    }
  });

  // Ranking Criteria: 1) Most Verdi days -> 2) Longest Streak -> 3) Highest Juz -> 4) Alphabetical
  sifirList.sort((a, b) => (b.v - a.v) || (b.maxStreak - a.maxStreak) || (b.juz - a.juz) || a.name.localeCompare(b.name, "tr"));

  // Champion Group & Most Improved Group
  let champGroup = null, riserGroup = null;
  grpPM.forEach(gm => {
    const tot = gm.v + gm.n;
    if (tot === 0) return;
    const pct = Number(((gm.v / tot) * 100).toFixed(1));
    const p2 = grpP2.get(gm.id);
    const p2Tot = p2 ? (p2.v + p2.n) : 0;
    const p2Pct = p2Tot > 0 ? Number(((p2.v / p2Tot) * 100).toFixed(1)) : pct;
    const delta = Number((pct - p2Pct).toFixed(1));
    const entry = { ...gm, pct, p2Pct, delta, activeDays: gm.days.size };
    if (!champGroup || entry.pct > champGroup.pct || (entry.pct === champGroup.pct && entry.v > champGroup.v)) {
      champGroup = entry;
    }
    if (!riserGroup || entry.delta > riserGroup.delta || (entry.delta === riserGroup.delta && entry.pct > riserGroup.pct)) {
      riserGroup = entry;
    }
  });

  const overallPct = (totalVerdi + totalVermedi) > 0 ? Number(((totalVerdi / (totalVerdi + totalVermedi)) * 100).toFixed(1)) : 0;
  return { pmName, totalVerdi, overallPct, totalActiveDays: sortedActiveDates.length, champGroup, riserGroup, sifirList };
}

function buildSifirTrioHtml56(list, offset) {
  if (!list.length) {
    return `<div style="font-size:24px;font-weight:800;color:#94a3b8;">Sıfır Zayiat listesi hazırlanıyor...</div>`;
  }
  const n = list.length;
  const pick = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const absIdx = (offset + i) % n;
    pick.push({ rank: absIdx + 1, st: list[absIdx] });
  }
  // Visual order: #2 left, #1 center (bigger), #3 right
  const visual = pick.length === 3 ? [pick[1], pick[0], pick[2]] : pick;
  return visual.map((item, vi) => {
    const isCenter = (pick.length === 3 && vi === 1) || (pick.length === 1);
    return `<div class="tv-m-star-item ${isCenter ? "is-center" : ""}">
      <div class="tv-m-star-av">
        ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(item.st.name))}</div>`}
        <span class="tv-m-star-rk">#${item.rank}</span>
      </div>
      <div class="tv-m-star-nm">${esc(item.st.name)}</div>
      <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} Gün</div>
    </div>`;
  }).join("");
}

function startMonthlySifirRotation56() {
  clearInterval(tvMonthlyStarTimer56);
  if (!tvLastMonthlySifir56 || tvLastMonthlySifir56.length <= 3 || tvPaused) return;
  tvMonthlyStarTick56 = 0;
  tvMonthlyStarTimer56 = setInterval(() => {
    const box = $("tvMonthlySifirTrio");
    const cnt = $("tvMonthlySifirPage");
    if (!box) { clearInterval(tvMonthlyStarTimer56); return; }
    const n = tvLastMonthlySifir56.length;
    const pages = Math.ceil(n / 3);
    tvMonthlyStarTick56 = (tvMonthlyStarTick56 + 1) % pages;
    const offset = tvMonthlyStarTick56 * 3;
    box.classList.add("is-fading");
    setTimeout(() => {
      if ($("tvMonthlySifirTrio")) {
        $("tvMonthlySifirTrio").innerHTML = buildSifirTrioHtml56(tvLastMonthlySifir56, offset);
        $("tvMonthlySifirTrio").classList.remove("is-fading");
      }
      if (cnt) cnt.textContent = `${n} Talebe • Sıfır Zayiat (${tvMonthlyStarTick56 + 1}/${pages})`;
    }, 240);
  }, 5000);
}

function renderMonthlyRecapSlide56(an) {
  const mr = computeMonthlyRecap56(an);
  tvLastMonthlySifir56 = mr.sifirList;
  const nSifir = mr.sifirList.length;
  const pages = Math.max(1, Math.ceil(nSifir / 3));
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const durMs = nSifir > 3 ? Math.max(baseDur, Math.min(35000, pages * 5000)) : Math.max(baseDur, 18000);
  const topStudent = mr.sifirList[0] || null;
  const trophySvg = `<svg viewBox="0 0 200 180" width="215" height="194" fill="none">
    <defs>
      <linearGradient id="trGold56" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fffbeb" /><stop offset="45%" stop-color="#fde047" /><stop offset="100%" stop-color="#b45309" />
      </linearGradient>
    </defs>
    <path d="M52 142 C24 116 20 70 46 38 M148 142 C176 116 180 70 154 38" stroke="url(#trGold56)" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/>
    <path d="M62 34 H138 V78 C138 106 121 124 100 124 C79 124 62 106 62 78 Z" fill="url(#trGold56)" stroke="#fffbeb" stroke-width="2.5"/>
    <path d="M62 46 H44 C44 74 52 88 64 90 M138 46 H156 C156 74 148 88 136 90" stroke="url(#trGold56)" stroke-width="7" stroke-linecap="round"/>
    <rect x="92" y="122" width="16" height="26" fill="url(#trGold56)"/>
    <rect x="66" y="146" width="68" height="14" rx="5" fill="url(#trGold56)" stroke="#fffbeb" stroke-width="1.5"/>
    <rect x="56" y="158" width="88" height="12" rx="5" fill="#78350f" stroke="#fde047" stroke-width="1.5"/>
    <polygon points="100,56 105,70 120,70 108,79 112,93 100,84 88,93 92,79 80,70 95,70" fill="#78350f" opacity="0.42"/>
  </svg>`;

  return {
    totalPages: 1, durMs, slideMode: "stars", confetti: true, redzone: false, stinger: "AYIN ÖZETİ • REKORLAR",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">🏆</span><span>AYIN ÖZETİ • ${esc(mr.pmName)} REKORLARI</span></div>
        <span class="tv-slide-pill">🗓️ Ayın İlk 7 Günü • Özel Yayın</span>
      </div>

      <div class="tv-month-grid">
        <div class="tv-m-card tv-m-hero tv-stagger" style="--d:0ms;">
          <div>
            <div class="tv-m-kicker">🏆 AYIN ŞAMPİYON GRUBU</div>
            <div class="tv-m-grp-big">${mr.champGroup ? esc(mr.champGroup.title) : "Hazırlanıyor"}</div>
          </div>
          <div class="tv-m-trophy-wrap">${trophySvg}</div>
          <div>
            <div class="tv-m-pct-big">${mr.champGroup ? `%${mr.champGroup.pct}` : "%0"}</div>
            <div class="tv-m-delta-pill">${mr.champGroup ? (mr.champGroup.delta >= 0 ? `+${mr.champGroup.delta}% Rekor Artış` : `${mr.champGroup.delta}% Değişim`) : "Aylık Şampiyon"}</div>
            <div class="tv-m-hero-foot">${mr.champGroup ? `${mr.champGroup.activeDays} Gün Aktif • Hocası: ${esc(mr.champGroup.leader)}` : "Veriler ay sonunda otomatik hesaplanır"}</div>
          </div>
        </div>

        <div class="tv-m-card tv-m-sifir tv-stagger" style="--d:110ms;">
          <div>
            <div class="tv-m-kicker">🌟 AYIN SIFIR ZAYİAT YILDIZLARI</div>
            <div class="tv-m-sub">Ay Boyunca Hiç Kaçırmayanlar (0 Vermedi)</div>
          </div>
          <div id="tvMonthlySifirTrio" class="tv-m-sifir-trio">${buildSifirTrioHtml56(mr.sifirList, 0)}</div>
          <span id="tvMonthlySifirPage" class="tv-m-sifir-pill">${nSifir} Talebe • Sıfır Zayiat${pages > 1 ? ` (1/${pages})` : ""}</span>
        </div>

        <div class="tv-m-card tv-m-total tv-stagger" style="--d:190ms;">
          <div>
            <div class="tv-m-kicker">📖 AYLIK TOPLAM SETORAN</div>
            <div class="tv-m-sub">Ay Boyunca Kaydedilen Dersler</div>
          </div>
          <div class="tv-m-giant-num">${mr.totalVerdi.toLocaleString("tr-TR")}</div>
          <div class="tv-m-sub-pills">
            <span class="tv-m-sub-pill">%${mr.overallPct} Genel Başarı</span>
            <span class="tv-m-sub-pill is-gold">${mr.totalActiveDays} Ders Günü</span>
          </div>
        </div>

        <div class="tv-m-card tv-m-bottom tv-stagger" style="--d:270ms;">
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico">🌅</div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">AYIN SIFIR ZAYİAT BİRİNCİSİ</div>
              <div class="tv-m-bot-val">${topStudent ? esc(topStudent.name) : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${topStudent ? `${esc(topStudent.groupTitle)} • ${topStudent.v} Gün Kesintisiz (%100)` : "0 Vermedi • %80+ Katılım"}</div>
            </div>
          </div>
          <div class="tv-m-bot-div"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico">🚀</div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">EN ÇOK YÜKSELEN GRUP</div>
              <div class="tv-m-bot-val">${mr.riserGroup ? `${esc(mr.riserGroup.title)} (${mr.riserGroup.delta >= 0 ? "+" : ""}${mr.riserGroup.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${mr.riserGroup ? `%${mr.riserGroup.p2Pct} → %${mr.riserGroup.pct} • ${esc(mr.riserGroup.neviLabel)}` : "Aylık gelişim karşılaştırması"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
}

// Hook new slides into renderSlideHtml, showCurrentSlide, getTvConfigSig54 & Demo Bar
const _origRenderSlide56 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "today" && tvConfig.s1HudMode !== "classic") return renderTodayHudSlide56(an, subPage);
  if (key === "weekly_arena") return renderWeeklyArenaSlide56(an);
  if (key === "monthly_recap") return renderMonthlyRecapSlide56(an);
  return _origRenderSlide56(key, an, subPage);
};

const _origShowSlide56 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearInterval(tvMonthlyStarTimer56);
  const res = _origShowSlide56(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if (key === "monthly_recap") {
    const delay = (!useStinger || tvConfig.animMode === "sabit") ? 60 : 340;
    setTimeout(startMonthlySifirRotation56, delay);
  }
  return res;
};

const _origGetSig56 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig56() + "|" + (tvConfig.s1HudMode || "hud");
};

if (IS_DEMO_MODE) {
  $("demoHudBtn")?.classList.add("is-on");
  $("demoHudBtn")?.addEventListener("click", () => {
    tvConfig.s1HudMode = tvConfig.s1HudMode === "classic" ? "hud" : "classic";
    $("demoHudBtn")?.classList.toggle("is-on", tvConfig.s1HudMode !== "classic");
    demoJumpToSlide51("today");
  });
  $("demoArenaBtn")?.addEventListener("click", () => demoJumpToSlide51("weekly_arena"));
  $("demoMonthlyBtn")?.addEventListener("click", () => {
    tvDemoForceMonthly56 = true;
    $("demoMonthlyBtn")?.classList.add("is-on");
    demoJumpToSlide51("monthly_recap");
  });
}


// ============================================================================
// v=ist57 3D BROADCAST UPGRADE MODULE:
// 1) Slide 1 HUD: 3D Gyro Bezel + 3D Radar Orb + 3D Kapsül LED + Adaptif Sayfalama (<=6 grup tek sayfa!)
// 2) Slide 3 Gelişim Arenası: 3D Cam Silindir Enerji Tüpleri + 3D Ateş Tacı + 3D VS Kalkanı + 3D İkonlar
// 3) Slide 4 Kırmızı Bölge: TÜM kartlarda ARANIYOR/MOST WANTED damgası + #1 Süper Dramatik Taht
// 4) Slide 5 Ayın Özeti: 3D Kupa + 3D Çelenk + 3D Kitap + 3D Madalya/Roket + "AYLIK TOPLAM DERS VEREN"
// ============================================================================

function buildGyro3dHtml57(pct, gradId, c1, c2, centerLbl, subCount, isEm) {
  const R = 76, C = 2 * Math.PI * R;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const dashOff = (C * (1 - clamped / 100)).toFixed(1);
  return `<div class="tv-gyro-wrap is-3d">
    <div class="tv-gyro-3d-aura ${isEm ? "is-em" : ""}"></div>
    <div class="tv-gyro-3d-core"></div>
    <img src="tv-assets/tv-hud-gyro-3d.png?v=57" alt="" class="tv-gyro-3d-bezel" />
    <svg class="tv-gyro-3d-svg" viewBox="0 0 204 204">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <circle cx="102" cy="102" r="${R}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="13" />
      <circle cx="102" cy="102" r="${R}" fill="none" stroke="url(#${gradId})" stroke-width="13" stroke-linecap="round"
        transform="rotate(-90 102 102)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${dashOff}"
        style="filter:drop-shadow(0 0 11px ${c2});" />
    </svg>
    <div class="tv-gyro-center">
      <div class="tv-gyro-pct">%${clamped}</div>
      <div class="tv-gyro-lbl">${esc(centerLbl)}</div>
      <div class="tv-gyro-cnt">${esc(subCount)}</div>
      <div class="tv-gyro-sub">TALEBE</div>
    </div>
  </div>`;
}

// 1) Override Slide 1 HUD with Adaptive Pagination (<=6 groups -> 1 page; >=7 -> balanced split, never 1 alone!) & 3D Assets
renderTodayHudSlide56 = function (an, subPage) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const totalGrps = an.groupStatuses.length;
  // Adaptive balanced pagination: <=6 groups ALL fit cleanly on 1 single page; >=7 split evenly (e.g. 7 -> 4+3, 8 -> 4+4)
  const totalPages = totalGrps <= 6 ? 1 : Math.ceil(totalGrps / 6);
  const perPage = totalPages === 1 ? Math.max(1, totalGrps) : Math.ceil(totalGrps / totalPages);
  const curPage = subPage % totalPages;
  const slice = an.groupStatuses.slice(curPage * perPage, (curPage + 1) * perPage);
  const restFooter = an.groupStatuses.filter(g => !slice.includes(g));
  const isDense56 = slice.length >= 5;

  let hafAV = 0, hafAT = 0, hafBV = 0, hafBT = 0;
  an.groupStatuses.forEach(g => {
    if (g.isHz) return;
    if (g.neviLabel === "Hafızlık B") { hafBV += g.verdi; hafBT += g.total; }
    else { hafAV += g.verdi; hafAT += g.total; }
  });
  const hafTotAct = an.haf.verdi + an.haf.vermedi;
  const hzTotAct = an.hz.verdi + an.hz.vermedi;
  const gearSvg = `<svg class="tv-hud-gear" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/></svg>`;

  return {
    totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false, stinger: "DAİMİ • TELEMETRİ",
    html: `<div class="tv-slide-wrap">
      <div class="tv-hud-head">
        <div class="tv-hud-title-box">
          ${gearSvg}
          <div>
            <div class="tv-hud-title-main">BUGÜN CANLI DERS DURUMU <span>• SLAYT ${tvSlideIdx + 1}/${tvSlides.length || 1}</span></div>
            <div class="tv-hud-title-sub">MEDRESE GENEL DURUMU • GERÇEK ZAMANLI 3D TELEMETRİ AKIŞI</div>
          </div>
        </div>
        <div class="tv-hud-sig-pill">
          <span class="tv-hud-sig-dot"></span>
          <span>${an.allGroupsDone ? `TÜM YOKLAMALAR TAMAM • ${totalGrps} GRUP` : `SİNYAL AKTİF • ${an.waitingGroups.length} GRUP BEKLENİYOR`}</span>
        </div>
      </div>

      <div class="tv-hud-grid">
        <div class="tv-hud-left">
          <div class="tv-hud-panel tv-stagger" style="--d:0ms;">
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAFIZLIK &amp; HAFIZLIK B <span>• %${an.haf.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HAF</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.haf.pct, "hudHafGrad57", "#fef08a", "#eab308", "VERDİ", `${an.haf.verdi}/${hafTotAct || 0}`, false)}
              <div class="tv-hud-metrics">
                <div class="tv-hud-m-row is-ok"><span>Hafızlık:</span><strong>${hafAV}/${hafAT}</strong></div>
                <div class="tv-hud-m-row is-gold"><span>Hafızlık B:</span><strong>${hafBV}/${hafBT}</strong></div>
                <div class="tv-hud-m-row ${an.haf.vermedi > 0 ? "is-bad" : "is-ok"}"><span>Vermedi / İzin:</span><strong>${an.haf.vermedi} / ${an.haf.izin}</strong></div>
              </div>
            </div>
          </div>

          <div class="tv-hud-panel tv-stagger" style="--d:120ms;">
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAZIRLIK EZBER <span>• %${an.hz.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HZR</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.hz.pct, "hudHzGrad57", "#a7f3d0", "#10b981", "VERDİ", `${an.hz.verdi}/${hzTotAct || 0}`, true)}
              <div class="tv-hud-metrics">
                <div class="tv-hud-m-row is-ok"><span>Verdi:</span><strong>${an.hz.verdi}</strong></div>
                <div class="tv-hud-m-row ${an.hz.vermedi > 0 ? "is-bad" : "is-ok"}"><span>Vermedi:</span><strong>${an.hz.vermedi}</strong></div>
                <div class="tv-hud-m-row is-gold"><span>İzin / Hasta:</span><strong>${an.hz.izin}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div class="tv-hud-panel tv-stagger" style="--d:180ms;">
          <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
          <div class="tv-hud-panel-bar">
            <div class="tv-hud-panel-title">${ICONS.chart} <span>GRUP YOKLAMA TELEMETRİSİ</span></div>
            <span class="tv-hud-panel-tag">SAYFA ${curPage + 1}/${totalPages} • ${totalGrps} GRUP</span>
          </div>
          <div class="tv-hud-grp-body">
            <div class="tv-hud-grp-list ${isDense56 ? "is-dense-56" : ""}">
              ${slice.map((g, idx) => {
                const stCls = g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad");
                const gPct = (g.verdi + g.vermedi) > 0 ? Math.round((g.verdi / (g.verdi + g.vermedi)) * 100) : 0;
                const pillTxt = g.waiting ? "⏳ YOKLAMA BEKLENİYOR" : (g.vermedi === 0 ? `✅ SIFIR ZAYİAT • %100` : `⚠️ ${g.vermedi} VERMEDİ • %${gPct}`);
                return `<div class="tv-hud-grp-mod ${stCls} tv-stagger-left" style="--d:${idx * 85}ms;">
                  <div class="tv-hud-gm-top">
                    <div class="tv-hud-gm-name"><span>${esc(g.title)}</span><span class="tv-hud-gm-nevi">${esc(g.neviLabel)}</span></div>
                    <span class="tv-hud-gm-pill ${stCls}">${pillTxt}</span>
                  </div>
                  <div class="tv-hud-gm-bot">
                    ${buildLedBarHtml56(g)}
                    <img src="tv-assets/tv-hud-radar-3d.png?v=57" alt="" class="tv-hud-radar-3d ${stCls}" />
                    <div class="tv-hud-gm-count"><strong>${g.verdi}/${g.total}</strong><span>TALEBE</span></div>
                  </div>
                </div>`;
              }).join("")}
            </div>
            ${restFooter.length ? `<div class="tv-hud-foot-strip"><span>${restFooter.map(g => `${esc(g.title)}: <strong>${g.waiting ? "Bekleniyor" : `${g.verdi}/${g.total}`}</strong>`).join(" &nbsp;•&nbsp; ")}</span></div>` : ""}
          </div>
        </div>
      </div>
    </div>`
  };
};

// 2) Override Slide 3 Weekly Arena with 3D Glass Cylinders + 3D Flame Crown + 3D VS Shield + 3D Flame/Rocket Icons
renderWeeklyArenaSlide56 = function (an) {
  const ar = computeWeeklyArena56(an);
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isUp = ar.totalDelta >= 0;
  const scoreTxt = ar.hasPrev
    ? (ar.totalDelta > 0 ? `+${ar.totalDelta}% ÖNDEYİZ` : (ar.totalDelta < 0 ? `${ar.totalDelta}% GERİDE` : "GEÇEN HAFTA İLE EŞİT"))
    : `BU HAFTA ORTALAMA %${ar.curAvg}`;

  return {
    totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "normal", confetti: false, redzone: false, stinger: "HAFTALIK GELİŞİM ARENASI",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.bolt}</span><span>HAFTALIK GELİŞİM ARENASI • BU HAFTA vs GEÇEN HAFTA</span></div>
        <span class="tv-arena-head-pill ${!isUp ? "is-down" : ""}">⚡ HAFTALIK SKOR: ${esc(scoreTxt)}</span>
      </div>

      <div class="tv-arena-layout" style="padding-top:26px;">
        <div class="tv-arena-days">
          ${ar.days.map((d, di) => {
            const isBest = ar.bestDay && ar.bestDay.idx === d.idx;
            const isDownDay = d.diff !== null && d.diff < 0;
            const litSegs = d.cPct !== null ? Math.max(1, Math.round((d.cPct / 100) * 12)) : 0;
            const segs = Array.from({ length: 12 }, (_, si) => {
              const on = si < litSegs;
              return `<span class="tv-cyl-disc ${on ? "is-on" : ""} ${on && isDownDay && !isBest ? "is-down-disc" : ""}" style="--sd:${(di * 60 + si * 36)}ms;"></span>`;
            }).join("");
            const vsCls = d.diff === null ? "is-flat" : (d.diff > 0 ? "is-up" : (d.diff < 0 ? "is-down" : "is-flat"));
            const diffTxt = d.isFuture ? "Bekleniyor" : (d.diff === null ? (d.cPct !== null ? "İlk Kayıt" : "—") : (d.diff > 0 ? `▲ +${d.diff}%` : (d.diff < 0 ? `▼ ${d.diff}%` : "• %0")));
            return `<div class="tv-day-duel-card ${isBest ? "is-best-day" : ""} ${d.isFuture ? "is-future" : ""} tv-stagger" style="--d:${di * 70}ms;">
              ${isBest ? `<img src="tv-assets/tv-3d-crown-flame.png?v=57" alt="" class="tv-3d-crown-img" />` : ""}
              <div class="tv-day-lbl">${esc(d.name)}</div>
              <div class="tv-cyl-wrap">
                <div class="tv-cyl-cap is-top"></div>
                <div class="tv-cyl-glass">${segs}</div>
                <div class="tv-cyl-cap is-bot"></div>
              </div>
              ${isBest ? `<span class="tv-best-day-pill-in">🔥 EN İYİ GÜN</span>` : ""}
              <div class="tv-day-pct">${d.cPct !== null ? `%${d.cPct}` : "—"}</div>
              <div class="tv-day-vs-pill ${vsCls}">
                <span class="tv-day-vs-prev">${d.pPct !== null ? `Geçen %${d.pPct}` : "Geçen —"}</span>
                <span class="tv-day-vs-diff">${diffTxt}</span>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div class="tv-arena-side">
          <div class="tv-duel-board tv-stagger" style="--d:160ms;">
            <div class="tv-duel-kicker">DUEL SKORBORD</div>
            <div class="tv-duel-arcs">
              ${buildDuelArcSvg56(ar.curAvg, "duelCur57", "#a7f3d0", "#10b981", "BU HAFTA", false)}
              <img src="tv-assets/tv-3d-vs-shield.png?v=57" alt="VS" class="tv-3d-vs-img" />
              ${buildDuelArcSvg56(ar.prevAvg, "duelPrev57", "#fed7aa", "#f97316", "GEÇEN HAFTA", true)}
            </div>
            <div class="tv-duel-delta-hex ${!isUp ? "is-down" : ""}">${ar.totalDelta >= 0 ? "▲" : "▼"} ${esc(scoreTxt)}</div>
          </div>

          <div class="tv-arena-kpi tv-stagger" style="--d:240ms;">
            <div class="tv-arena-kpi-ico is-3d"><img src="tv-assets/tv-3d-flame-ico.png?v=57" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">EN İYİ GÜN</div>
              <div class="tv-arena-kpi-big">${ar.bestDay ? `${esc(ar.bestDay.name)} (%${ar.bestDay.cPct})` : "Hazırlanıyor"}</div>
              <div class="tv-arena-kpi-sub">${ar.bestDay ? `${ar.bestDay.cVerdi}/${ar.bestDay.cTot} Talebe Dersini Verdi` : "Bu haftanın verileri toplanıyor"}</div>
            </div>
          </div>

          <div class="tv-arena-kpi is-rise tv-stagger" style="--d:320ms;">
            <div class="tv-arena-kpi-ico is-3d"><img src="tv-assets/tv-3d-rocket-ico.png?v=57" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">EN HIZLI YÜKSELEN</div>
              <div class="tv-arena-kpi-big">${ar.topRiser ? `${esc(ar.topRiser.title)} (${ar.topRiser.delta >= 0 ? "+" : ""}${ar.topRiser.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-arena-kpi-sub">${ar.topRiser ? `%${ar.topRiser.pp} → %${ar.topRiser.cp} • ${esc(ar.topRiser.neviLabel)}` : "Grup karşılaştırması bekleniyor"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 3) Override Slide 4 Kırmızı Bölge: Stamp on ALL Cards (#1..#8+) + Ultra-Dramatic #1 Throne!
renderRedZoneWithFreed55 = function (key, an, subPage) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isS2 = key === "redzone_2";
  const cKey = tvActiveConceptKey;
  const cm = RED_CONCEPT_META[cKey] || RED_CONCEPT_META.storm;

  if (!IS_DEMO_MODE && !an.hafGroupsDone) {
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: false, redzone: false, isRed: false, stinger: "YOKLAMA BEKLENİYOR",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:var(--tv-gold);"><div class="tv-center-title" style="color:var(--tv-gold-bright);">YOKLAMA BEKLENİYOR</div><div class="tv-center-desc">Tüm Hafızlık &amp; Hafızlık B grupları tamamlandığında Kırmızı Bölge otomatik açılır.</div><div class="tv-wait-chips">${(an.waitingHafGroups || an.waitingGroups).map(g => `<span class="tv-status-pill is-wait">${esc(g.title)}</span>`).join("")}</div></div></div>`
    };
  }

  const activeRed = (an.todayVermeyenler || []).slice();
  const freedAll = getEffectiveFreedToday55(an);
  const freedIds = new Set(freedAll.map(f => f.id));

  const freedForScene = freedAll.slice(0, 4).map(f => ({
    id: f.id, name: f.name, groupTitle: f.groupTitle, neviLabel: f.neviLabel, photoUrl: f.photoUrl || "",
    streak: Math.max(2, Number(f.prevStreak) || 2), weeklyVermedi: Math.max(2, Number(f.prevVermedi) || 3),
    missedDays: [], _isFreedToday: true, _freedLabel: f.label || "Kırmızı Bölgeden Çıktı!"
  }));
  const filteredActive = activeRed.filter(x => !freedIds.has(x.id));
  const combined = freedForScene.concat(filteredActive);

  if (!combined.length) {
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: true, redzone: false, isRed: false, stinger: "TEMİZ LİSTE",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:#34d399;"><div class="tv-center-title" style="color:#a7f3d0;">ELHAMDÜLİLLAH • KIRMIZI BÖLGE BOŞ!</div></div></div>`
    };
  }

  const totalPages = Math.max(1, Math.ceil(combined.length / 8));
  const pageIdx = subPage % totalPages;
  const slice = combined.slice(pageIdx * 8, (pageIdx + 1) * 8);
  const hasFreedOnPage = pageIdx === 0 && freedForScene.length > 0;
  const title = isS2 ? cm.s2Title : `${cm.s1Title}${cm.s1Stamp ? ` • ${cm.s1Stamp}` : ""}`;
  const stamp = isS2 ? cm.s2Stamp : cm.s1Stamp;

  const startRank = pageIdx * 8 + 1;
  let bodyHtml = "";
  const makeHeroCard = (st, rank, is1) => {
    const b = getBadge(st, false);
    const fAttr = st._isFreedToday ? ` data-freed-id="${esc(st.id)}"` : "";
    const rankLabel = is1 ? (isS2 ? "🚨 #1 TOP MOST WANTED" : "🚨 #1 BAŞ ARANAN • EN KRİTİK") : `#${rank}`;
    return `<div class="tv-podium-hero ${is1 ? "is-rank1" : ""}"${fAttr}>
      <span class="tv-rank-badge">${rankLabel}</span>
      ${st._isFreedToday ? `<div class="tv-kurtuldu-stamp">✅ KURTULDU!</div>` : ""}
      <div class="tv-hero-photo">
        ${is1 ? `<div class="tv-rank1-hazard-ring"></div>` : ""}
        <div class="tv-hero-photo-in">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        ${stamp ? `<span class="tv-photo-stamp">${esc(stamp)}</span>` : ""}
      </div>
      <div class="tv-hero-name">${esc(st.name)}</div>
      <div class="tv-hero-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
      <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
    </div>`;
  };
  const makeBaseCard = (st, rank) => {
    const b = getBadge(st, false);
    const fAttr = st._isFreedToday ? ` data-freed-id="${esc(st.id)}"` : "";
    return `<div class="tv-podium-base"${fAttr}>
      ${st._isFreedToday ? `<div class="tv-kurtuldu-stamp" style="font-size:19px;padding:7px 14px;">✅ KURTULDU!</div>` : ""}
      <div class="tv-base-rank">#${rank}</div>
      <div class="tv-base-photo-wrap">
        <div class="tv-base-photo">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        ${stamp ? `<span class="tv-base-stamp">${esc(stamp)}</span>` : ""}
      </div>
      <div class="tv-base-name">${esc(st.name)}</div>
      <div class="tv-base-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
      <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
    </div>`;
  };

  if (pageIdx === 0) {
    const top3 = slice.slice(0, 3), bot5 = slice.slice(3, 8);
    const orderedTop = [];
    if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
    if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
    if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });
    const topHtml = `<div class="tv-pyramid-top">${orderedTop.map(({ rank, st }) => makeHeroCard(st, rank, rank === 1)).join("")}</div>`;
    const botHtml = bot5.length ? `<div class="tv-pyramid-bot">${bot5.map((st, i) => makeBaseCard(st, i + 4)).join("")}</div>` : "";
    bodyHtml = `<div class="tv-pyramid-stage ${bot5.length ? "" : "is-top-only"}">${topHtml}${botHtml}</div>`;
  } else if (slice.length <= 4) {
    bodyHtml = `<div class="tv-red-row-few">${slice.map((st, i) => makeHeroCard(st, startRank + i, false)).join("")}</div>`;
  } else {
    bodyHtml = `<div class="tv-red-grid-8">${slice.map((st, i) => makeBaseCard(st, startRank + i)).join("")}</div>`;
  }

  const allClearedAfter = filteredActive.length === 0;
  const pillStr = `${filteredActive.length} Talebe${freedForScene.length ? ` • ${freedForScene.length} Kurtuldu` : ""}${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""} • ${isS2 ? "2/2" : "1/2"}`;
  const durMs = hasFreedOnPage ? Math.max(Math.round(baseDur * 1.5), 18500) : Math.round(baseDur * 1.5);

  return {
    totalPages, durMs, slideMode: "redzone", concept: cKey, confetti: false,
    redzone: cKey === "storm" || cKey === "lava" || cKey === "radar", isRed: true,
    stinger: isS2 ? cm.stinger2 : cm.stinger1,
    hasFreedScene: hasFreedOnPage,
    allClearedAfter,
    html: `<div class="tv-slide-wrap"><div class="tv-redzone-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.bolt}</span><span>${esc(title)}</span></div>
        <span class="tv-slide-pill">${esc(pillStr)}</span>
      </div>
      ${bodyHtml}
      <div id="tvAllFreedBanner" class="tv-all-freed-banner hidden">
        <div style="font-size:44px;font-weight:900;color:#fef08a;">ELHAMDÜLİLLAH!</div>
        <div style="font-size:26px;font-weight:700;margin-top:8px;">Bugün Kırmızı Bölgedeki Herkes Kurtuldu!</div>
      </div>
      ${hasFreedOnPage ? buildFreedHeroOverlayHtml55(freedForScene) : ""}
    </div></div>`
  };
};

// 4) Override Slide 5 Monthly Recap with Full 3D Trophy, 3D Laurel Wreath Frames, 3D Book Shield, 3D Sun Medal/Rocket + "AYLIK TOPLAM DERS VEREN"
buildSifirTrioHtml56 = function (list, offset) {
  if (!list.length) {
    return `<div style="font-size:24px;font-weight:800;color:#94a3b8;">Sıfır Zayiat listesi hazırlanıyor...</div>`;
  }
  const n = list.length;
  const pick = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const absIdx = (offset + i) % n;
    pick.push({ rank: absIdx + 1, st: list[absIdx] });
  }
  const visual = pick.length === 3 ? [pick[1], pick[0], pick[2]] : pick;
  return visual.map((item, vi) => {
    const isCenter = (pick.length === 3 && vi === 1) || (pick.length === 1);
    return `<div class="tv-m-star-item ${isCenter ? "is-center" : ""}">
      <div class="tv-m-star-wreath">
        <div class="tv-m-star-av">
          ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="font-size:${isCenter ? 42 : 34}px;">${esc(getInitials(item.st.name))}</div>`}
        </div>
        <img src="tv-assets/tv-frame-gold.png" alt="" class="tv-gold-frame-img" />
        <span class="tv-m-star-rk">#${item.rank}</span>
      </div>
      <div class="tv-m-star-nm">${esc(item.st.name)}</div>
      <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} Gün</div>
    </div>`;
  }).join("");
};

function buildMonthlyDotsHtml57(curIdx, pages) {
  if (pages <= 1) return "";
  return `<span class="tv-m-star-dots">${Array.from({ length: pages }, (_, i) => `<i class="${i === curIdx ? "is-on" : ""}"></i>`).join("")}</span>`;
}

startMonthlySifirRotation56 = function () {
  clearInterval(tvMonthlyStarTimer56);
  if (!tvLastMonthlySifir56 || tvLastMonthlySifir56.length <= 3 || tvPaused) return;
  tvMonthlyStarTick56 = 0;
  tvMonthlyStarTimer56 = setInterval(() => {
    const box = $("tvMonthlySifirTrio");
    const cnt = $("tvMonthlySifirPage");
    if (!box) { clearInterval(tvMonthlyStarTimer56); return; }
    const n = tvLastMonthlySifir56.length;
    const pages = Math.ceil(n / 3);
    tvMonthlyStarTick56 = (tvMonthlyStarTick56 + 1) % pages;
    const offset = tvMonthlyStarTick56 * 3;
    box.classList.add("is-fading");
    setTimeout(() => {
      if ($("tvMonthlySifirTrio")) {
        $("tvMonthlySifirTrio").innerHTML = buildSifirTrioHtml56(tvLastMonthlySifir56, offset);
        $("tvMonthlySifirTrio").classList.remove("is-fading");
      }
      if (cnt) cnt.innerHTML = `${n} Talebe • Sıfır Zayiat (${tvMonthlyStarTick56 + 1}/${pages})${buildMonthlyDotsHtml57(tvMonthlyStarTick56, pages)}`;
    }, 240);
  }, 5000);
};

renderMonthlyRecapSlide56 = function (an) {
  const mr = computeMonthlyRecap56(an);
  tvLastMonthlySifir56 = mr.sifirList;
  const nSifir = mr.sifirList.length;
  const pages = Math.max(1, Math.ceil(nSifir / 3));
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const durMs = nSifir > 3 ? Math.max(baseDur, Math.min(35000, pages * 5000)) : Math.max(baseDur, 18000);
  const topStudent = mr.sifirList[0] || null;

  return {
    totalPages: 1, durMs, slideMode: "stars", confetti: true, redzone: false, stinger: "AYIN ÖZETİ • REKORLAR",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">🏆</span><span>AYIN ÖZETİ • ${esc(mr.pmName)} REKORLARI</span></div>
        <span class="tv-slide-pill">🗓️ Ayın İlk 7 Günü • Özel Yayın</span>
      </div>

      <div class="tv-month-grid">
        <div class="tv-m-card tv-m-hero tv-stagger" style="--d:0ms;">
          <div>
            <div class="tv-m-kicker">🏆 AYIN ŞAMPİYON GRUBU</div>
            <div class="tv-m-grp-big">${mr.champGroup ? esc(mr.champGroup.title) : "Hazırlanıyor"}</div>
          </div>
          <div class="tv-m-trophy-wrap">
            <div class="tv-m-rays"></div>
            <img src="tv-assets/tv-3d-trophy-podium.png?v=57" alt="" class="tv-m-trophy-img" />
          </div>
          <div>
            <div class="tv-m-pct-big">${mr.champGroup ? `%${mr.champGroup.pct}` : "%0"}</div>
            <div class="tv-m-delta-pill">${mr.champGroup ? (mr.champGroup.delta >= 0 ? `+${mr.champGroup.delta}% Rekor Artış` : `${mr.champGroup.delta}% Değişim`) : "Aylık Şampiyon"}</div>
            <div class="tv-m-hero-foot">${mr.champGroup ? `${mr.champGroup.activeDays} Gün Aktif • Hocası: ${esc(mr.champGroup.leader)}` : "Veriler ay sonunda otomatik hesaplanır"}</div>
          </div>
        </div>

        <div class="tv-m-card tv-m-sifir tv-stagger" style="--d:110ms;">
          <div>
            <div class="tv-m-kicker">🌟 AYIN SIFIR ZAYİAT YILDIZLARI</div>
            <div class="tv-m-sub">Ay Boyunca Hiç Kaçırmayanlar (0 Vermedi)</div>
          </div>
          <div id="tvMonthlySifirTrio" class="tv-m-sifir-trio">${buildSifirTrioHtml56(mr.sifirList, 0)}</div>
          <span id="tvMonthlySifirPage" class="tv-m-sifir-pill">${nSifir} Talebe • Sıfır Zayiat${pages > 1 ? ` (1/${pages})` : ""}${buildMonthlyDotsHtml57(0, pages)}</span>
        </div>

        <div class="tv-m-card tv-m-total tv-stagger" style="--d:190ms;">
          <div>
            <div class="tv-m-kicker">📖 AYLIK TOPLAM DERS VEREN</div>
            <div class="tv-m-sub">Ay Boyunca Kaydedilen Dersler</div>
          </div>
          <div class="tv-m-book-wrap">
            <div class="tv-m-book-glow"></div>
            <img src="tv-assets/tv-3d-book-emblem.png?v=57" alt="" class="tv-m-book-img" />
          </div>
          <div class="tv-m-giant-num">${mr.totalVerdi.toLocaleString("tr-TR")}</div>
          <div class="tv-m-sub-pills">
            <span class="tv-m-sub-pill">%${mr.overallPct} Genel Başarı</span>
            <span class="tv-m-sub-pill is-gold">${mr.totalActiveDays} Ders Günü</span>
          </div>
        </div>

        <div class="tv-m-card tv-m-bottom tv-stagger" style="--d:270ms;">
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d"><img src="tv-assets/tv-3d-sun-medal.png?v=57" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">AYIN SIFIR ZAYİAT BİRİNCİSİ</div>
              <div class="tv-m-bot-val">${topStudent ? esc(topStudent.name) : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${topStudent ? `${esc(topStudent.groupTitle)} • ${topStudent.v} Gün Kesintisiz (%100)` : "0 Vermedi • %80+ Katılım"}</div>
            </div>
          </div>
          <div class="tv-m-bot-div"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d"><img src="tv-assets/tv-3d-rocket-ico.png?v=57" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">EN ÇOK YÜKSELEN GRUP</div>
              <div class="tv-m-bot-val">${mr.riserGroup ? `${esc(mr.riserGroup.title)} (${mr.riserGroup.delta >= 0 ? "+" : ""}${mr.riserGroup.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${mr.riserGroup ? `%${mr.riserGroup.p2Pct} → %${mr.riserGroup.pct} • ${esc(mr.riserGroup.neviLabel)}` : "Aylık gelişim karşılaştırması"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};


// ============================================================================
// v=ist58 3D BROADCAST & DERS DEVAM EDİYOR STUDIO MODULE
// ============================================================================
const DERS_THEMES_58 = ["cyber", "goku", "gojo", "natsu", "naruto", "spongebob", "tanjiro", "luffy"];
const DERS_THEME_META_58 = {
  cyber:     { label: "🤖 CYBER KAHRAMAN • ODAK MODU",        motto: "Sessizliği koruyalım • Tam odakla ezber ve ders zamanı!", pMode: "cyber",   c1: "#38bdf8", c2: "#fde047" },
  goku:      { label: "⚡ GOKU & VEGETA • MAKSİMUM GÜÇ",       motto: "Azimle çalışan hedefe ulaşır • Lütfen sessizce dersimize odaklanalım", pMode: "ki",      c1: "#38bdf8", c2: "#fb923c" },
  gojo:      { label: "🔮 GOJO & YUJİ • SONSUZ KONSANTRASYON", motto: "Dikkatini topla, her ayeti kalbine nakşet • Ders devam ediyor", pMode: "cursed",  c1: "#c084fc", c2: "#22d3ee" },
  natsu:     { label: "🔥 NATSU & GRAY • ATEŞ VE BUZ AZMİ",   motto: "Gayret ateşiyle çalış, serin zihinle ezberle • Sessizlik zamanı", pMode: "fireice", c1: "#fb923c", c2: "#7dd3fc" },
  naruto:    { label: "🦊 NARUTO & SASUKE • ASLA PES ETME",   motto: "Sabır ve tekrar hafızlığın anahtarıdır • Ders vaktine hürmet edelim", pMode: "chakra",  c1: "#f59e0b", c2: "#c084fc" },
  spongebob: { label: "🧽 SPONGEBOB • NEŞELİ İLİM SAATİ",     motto: "Kitabını aç, dikkatle oku • Şimdi verimli ders ve ezber vakti!", pMode: "bubbles", c1: "#fde047", c2: "#22d3ee" },
  tanjiro:   { label: "⚔️ TANJİRO & ZENİTSU • TAM NEFES ODAK", motto: "Derin nefes al ve ezberine yoğunlaş • Ders tüm hızıyla sürüyor", pMode: "hinokami",c1: "#f97316", c2: "#fde047" },
  luffy:     { label: "🏴‍☠️ LUFFY & ZORO • ZİRVEYE YOLCULUK",   motto: "Büyük hedefler disiplin ister • Sessizce dersimize devam edelim", pMode: "gear5",   c1: "#fef08a", c2: "#34d399" }
};

let tvDemoForceDers58 = false;
let tvDemoDersTheme58 = "rotate";
let tvActiveDersThemeIdx58 = 0;
let tvLastDersRotMs58 = 0;
let tvWasDersWindow58 = null;

DEFAULT_TV_CONFIG.dersScreenEnabled = true;
DEFAULT_TV_CONFIG.dersTheme = "rotate";
DEFAULT_TV_CONFIG.dersRotSec = 45;
DEFAULT_TV_CONFIG.dersCustomSlots = null;
DEFAULT_TV_CONFIG.dersOverride = null;

const _origNormalizeTvConfig58 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormalizeTvConfig58(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};

  out.dersScreenEnabled = meta.ders_screen_enabled !== false;
  const dtRaw = String(meta.ders_theme || "rotate").trim().toLowerCase();
  out.dersTheme = (dtRaw === "rotate" || DERS_THEMES_58.includes(dtRaw)) ? dtRaw : "rotate";
  out.dersRotSec = Math.min(300, Math.max(15, Number(meta.ders_rot_sec) || 45));
  out.dersCustomSlots = Array.isArray(meta.ders_custom_slots) && meta.ders_custom_slots.length ? meta.ders_custom_slots : null;
  out.dersOverride = (meta.ders_override && typeof meta.ders_override === "object") ? meta.ders_override : null;
  out.sleepStart = String(meta.sleep_start || "21:45");
  out.sleepEnd = String(meta.sleep_end || "04:45");
  return out;
};

function getConfiguredWeekdayDersSlots58() {
  if (Array.isArray(tvConfig.dersCustomSlots) && tvConfig.dersCustomSlots.length) {
    const parsed = tvConfig.dersCustomSlots
      .map(sl => ({
        start: String(sl.start || "").trim().replace(".", ":"),
        end: String(sl.end || "").trim().replace(".", ":"),
        title: String(sl.title || "").trim()
      }))
      .filter(sl => /^\d{1,2}:\d{2}$/.test(sl.start) && /^\d{1,2}:\d{2}$/.test(sl.end));
    if (parsed.length) return parsed;
  }
  return WEEKDAY_GENERIC_DERS_SLOTS;
}

function computeDersScheduleState58(bdt) {
  const isSatMorning = (bdt.dow === 6 && bdt.mins < 780);
  const isWeekend = (bdt.dow === 0) || (bdt.dow === 6 && !isSatMorning);
  const overrides = (tvSchedule.overrides && tvSchedule.overrides[bdt.iso]) || {};

  const specials = (Array.isArray(tvSchedule.specials) && tvSchedule.specials.length ? tvSchedule.specials : DEFAULT_SPECIAL_SCHEDULE.specials)
    .filter(sp => Array.isArray(sp.days) && sp.days.includes(bdt.dow))
    .map(sp => {
      const ov = overrides[sp.id] || {};
      if (ov.cancelled) return null;
      const startSec = parseHhMmToSec(sp.start || "14:30") + (Number(ov.shiftMin) || 0) * 60;
      return { isSpecial: true, title: sp.title, startSec, endSec: startSec + (Number(sp.durMin) || 45) * 60, started: Boolean(ov.started) };
    }).filter(Boolean);

  if (bdt.dow === 6 && tvSchedule.saturday && tvSchedule.saturday.enabled) {
    const ov = overrides["sp_sat"] || {};
    if (!ov.cancelled) {
      const startSec = parseHhMmToSec(tvSchedule.saturday.start || "14:30") + (Number(ov.shiftMin) || 0) * 60;
      const durSec = (Number(tvSchedule.saturday.durMin) || 45) * 60;
      specials.push({ isSpecial: true, title: tvSchedule.saturday.title || "Hafta Sonu Dersi", startSec, endSec: startSec + durSec, started: Boolean(ov.started) });
    }
  }

  const allSlots = specials.slice();
  if (!isWeekend) {
    const baseSlots = getConfiguredWeekdayDersSlots58();
    baseSlots.forEach((sl, idx) => {
      const sSec = parseHhMmToSec(String(sl.start || "").replace(".", ":"));
      const eSec = parseHhMmToSec(String(sl.end || "").replace(".", ":"));
      if (eSec <= sSec) return;
      if (isSatMorning && sSec >= 13 * 3600) return;
      // [ist103] Subtract overlapping Special Class intervals instead of discarding the entire user slot!
      // e.g. User slot 14:30-16:00 + Mon Türkçe 14:30-15:15 => Türkçe (14:30-15:15) + Ders (15:15-16:00)!
      let slices = [[sSec, eSec]];
      for (let si = 0; si < specials.length; si++) {
        const sp = specials[si];
        if (!(sp.endSec > sp.startSec)) continue;
        const nextSlices = [];
        for (let sj = 0; sj < slices.length; sj++) {
          const [a, b] = slices[sj];
          if (b <= sp.startSec || a >= sp.endSec) {
            nextSlices.push([a, b]);
          } else {
            if (a < sp.startSec) nextSlices.push([a, sp.startSec]);
            if (b > sp.endSec) nextSlices.push([sp.endSec, b]);
          }
        }
        slices = nextSlices;
        if (!slices.length) break;
      }
      slices.forEach(([rs, re]) => {
        if (re > rs) {
          allSlots.push({ isSpecial: Boolean(sl.title), title: sl.title || `${idx + 1}. Ders Oturumu`, startSec: rs, endSec: re, started: false, slotIdx: idx + 1 });
        }
      });
    });
  }
  allSlots.sort((a, b) => a.startSec - b.startSec);

  const activeSlot = allSlots.find(s => s.started || (bdt.secs >= s.startSec && bdt.secs < s.endSec)) || null;
  const nextSlot = allSlots.find(s => s.startSec > bdt.secs) || null;
  return { isWeekend, allSlots, activeSlot, nextSlot };
}

const _origUpdateProgramStrip58 = updateProgramAndNamazStrip;
updateProgramAndNamazStrip = function () {
  _origUpdateProgramStrip58();
  if (Array.isArray(tvConfig.dersCustomSlots) && tvConfig.dersCustomSlots.length) {
    const bdt = getBdtNow();
    const st = computeDersScheduleState58(bdt);
    const strip = $("tvProgramStrip"), dersEl = $("tvDersText");
    let dersMode = "normal";
    let dersMsg = st.isWeekend ? "Hafta Sonu • Serbest Program" : "Bugünkü ders programı tamamlandı";
    if (st.activeSlot) {
      dersMode = "active";
      dersMsg = `DERS DEVAM EDİYOR: ${st.activeSlot.title} • Bitişe ${fmtSec(Math.max(0, st.activeSlot.endSec - bdt.secs))}`;
    } else if (st.nextSlot) {
      const rem = st.nextSlot.startSec - bdt.secs;
      if (rem <= 600) dersMode = "soon";
      dersMsg = `SIRADAKİ DERS: ${st.nextSlot.title} • ${fmtSecHhMm(st.nextSlot.startSec)} • ${fmtSec(rem)} kaldı`;
    }
    if (dersEl) dersEl.textContent = dersMsg;
    if (strip) { strip.classList.toggle("is-soon", dersMode === "soon"); strip.classList.toggle("is-active", dersMode === "active"); }
  }
};

function isDersActiveNow58(bdt) {
  if (tvDemoForceDers58) return true;
  if (IS_DEMO_MODE) return false;

  const ov = tvConfig.dersOverride;
  if (ov && ov.mode === "force_on") {
    if (!ov.expiresAt || Date.now() < Number(ov.expiresAt)) return true;
  }
  if (ov && ov.mode === "force_off") {
    if (ov.expiresAt && Date.now() < Number(ov.expiresAt)) return false;
    if (!ov.expiresAt && ov.dateISO === bdt.iso) return false;
  }
  if (!tvConfig.dersScreenEnabled) return false;
  const st = computeDersScheduleState58(bdt);
  return Boolean(st.activeSlot);
}

function resolveCurrentDersTheme58() {
  const pref = IS_DEMO_MODE ? tvDemoDersTheme58 : (tvConfig.dersTheme || "rotate");
  if (pref !== "rotate" && DERS_THEMES_58.includes(pref)) return pref;
  const rotMs = (IS_DEMO_MODE ? 14 : (tvConfig.dersRotSec || 45)) * 1000;
  const now = Date.now();
  if (!tvLastDersRotMs58) tvLastDersRotMs58 = now;
  if (now - tvLastDersRotMs58 >= rotMs) {
    tvActiveDersThemeIdx58 = (tvActiveDersThemeIdx58 + 1) % DERS_THEMES_58.length;
    tvLastDersRotMs58 = now;
  }
  return DERS_THEMES_58[tvActiveDersThemeIdx58 % DERS_THEMES_58.length];
}

// 1) SLIDE 1 HUD 3D UPGRADE
buildGyro3dHtml57 = function (pct, gradId, c1, c2, centerLbl, subCount, isEm) {
  const R = 76, C = 2 * Math.PI * R;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const dashOff = (C * (1 - clamped / 100)).toFixed(1);
  const rad = ((clamped / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = (102 + R * Math.cos(rad)).toFixed(1);
  const tipY = (102 + R * Math.sin(rad)).toFixed(1);
  const showTip = clamped > 0;
  return `<div class="tv-gyro-wrap is-3d">
    <div class="tv-gyro-3d-aura ${isEm ? "is-em" : ""}"></div>
    <div class="tv-gyro-3d-core"></div>
    <img src="tv-assets/tv-hud-gyro-3d.png?v=58" alt="" class="tv-gyro-3d-bezel" />
    <svg class="tv-gyro-3d-svg" viewBox="0 0 204 204">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <circle cx="102" cy="102" r="${R}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="13" />
      <circle cx="102" cy="102" r="${R}" fill="none" stroke="url(#${gradId})" stroke-width="13" stroke-linecap="round"
        transform="rotate(-90 102 102)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${dashOff}"
        style="filter:drop-shadow(0 0 11px ${c2});" />
      ${showTip ? `
        <circle cx="${tipX}" cy="${tipY}" r="11" fill="${c1}" opacity="0.38" class="tv-gyro-tip-halo" />
        <circle cx="${tipX}" cy="${tipY}" r="5.5" fill="#ffffff" style="filter:drop-shadow(0 0 9px ${c1});" />
      ` : ""}
    </svg>
    <div class="tv-gyro-center">
      <div class="tv-gyro-pct">%${clamped}</div>
      <div class="tv-gyro-lbl">${esc(centerLbl)}</div>
      <div class="tv-gyro-cnt">${esc(subCount)}</div>
      <div class="tv-gyro-sub">TALEBE</div>
    </div>
  </div>`;
};

function resolveHudLeaderGroupId58(an) {
  const perfect = (an.groupStatuses || []).filter(g => !g.waiting && g.vermedi === 0 && g.verdi > 0);
  if (!perfect.length) return null;
  const fg = (tvConfig.morningTaps && tvConfig.morningTaps.dateISO === an.bdt.iso && tvConfig.morningTaps.fastestGroup) ? tvConfig.morningTaps.fastestGroup : null;
  if (fg) {
    const match = perfect.find(g => g.id === fg.id || g.title === fg.title);
    if (match) return match.id;
  }
  const sorted = perfect.slice().sort((a, b) => (b.verdi - a.verdi) || (b.total - a.total));
  return sorted[0] ? sorted[0].id : null;
}

renderTodayHudSlide56 = function (an, subPage) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const totalGrps = an.groupStatuses.length;
  const totalPages = totalGrps <= 6 ? 1 : Math.ceil(totalGrps / 6);
  const perPage = totalPages === 1 ? Math.max(1, totalGrps) : Math.ceil(totalGrps / totalPages);
  const curPage = subPage % totalPages;
  const slice = an.groupStatuses.slice(curPage * perPage, (curPage + 1) * perPage);
  const restFooter = an.groupStatuses.filter(g => !slice.includes(g));
  const isDense56 = slice.length >= 5;
  const leaderGroupId = resolveHudLeaderGroupId58(an);

  let hafAV = 0, hafAT = 0, hafBV = 0, hafBT = 0;
  an.groupStatuses.forEach(g => {
    if (g.isHz) return;
    if (g.neviLabel === "Hafızlık B") { hafBV += g.verdi; hafBT += g.total; }
    else { hafAV += g.verdi; hafAT += g.total; }
  });
  const hafTotAct = an.haf.verdi + an.haf.vermedi;
  const hzTotAct = an.hz.verdi + an.hz.vermedi;
  const gearSvg = `<svg class="tv-hud-gear" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/></svg>`;

  return {
    totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false, stinger: "DAİMİ • TELEMETRİ",
    html: `<div class="tv-slide-wrap">
      <div class="tv-hud-head">
        <div class="tv-hud-title-box">
          ${gearSvg}
          <div>
            <div class="tv-hud-title-main">BUGÜN CANLI DERS DURUMU <span>• SLAYT ${tvSlideIdx + 1}/${tvSlides.length || 1}</span></div>
            <div class="tv-hud-title-sub">MEDRESE GENEL DURUMU • GERÇEK ZAMANLI 3D TELEMETRİ AKIŞI</div>
          </div>
        </div>
        <div class="tv-hud-sig-pill">
          <span class="tv-hud-sig-dot"></span>
          <span>${an.allGroupsDone ? `TÜM YOKLAMALAR TAMAM • ${totalGrps} GRUP` : `SİNYAL AKTİF • ${an.waitingGroups.length} GRUP BEKLENİYOR`}</span>
        </div>
      </div>

      <div class="tv-hud-grid">
        <div class="tv-hud-left">
          <div class="tv-hud-panel tv-stagger" style="--d:0ms;">
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAFIZLIK &amp; HAFIZLIK B <span>• %${an.haf.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HAF</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.haf.pct, "hudHafGrad58", "#fef08a", "#eab308", "VERDİ", `${an.haf.verdi}/${hafTotAct || 0}`, false)}
              <div class="tv-hud-metrics">
                <div class="tv-hud-m-row is-ok"><span>Hafızlık:</span><strong>${hafAV}/${hafAT}</strong></div>
                <div class="tv-hud-m-row is-gold"><span>Hafızlık B:</span><strong>${hafBV}/${hafBT}</strong></div>
                <div class="tv-hud-m-row ${an.haf.vermedi > 0 ? "is-bad" : "is-ok"}"><span>Vermedi / İzin:</span><strong>${an.haf.vermedi} / ${an.haf.izin}</strong></div>
              </div>
            </div>
          </div>

          <div class="tv-hud-panel tv-stagger" style="--d:120ms;">
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAZIRLIK EZBER <span>• %${an.hz.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HZR</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.hz.pct, "hudHzGrad58", "#a7f3d0", "#10b981", "VERDİ", `${an.hz.verdi}/${hzTotAct || 0}`, true)}
              <div class="tv-hud-metrics">
                <div class="tv-hud-m-row is-ok"><span>Verdi:</span><strong>${an.hz.verdi}</strong></div>
                <div class="tv-hud-m-row ${an.hz.vermedi > 0 ? "is-bad" : "is-ok"}"><span>Vermedi:</span><strong>${an.hz.vermedi}</strong></div>
                <div class="tv-hud-m-row is-gold"><span>İzin / Hasta:</span><strong>${an.hz.izin}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div class="tv-hud-panel tv-stagger" style="--d:180ms;">
          <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
          <div class="tv-hud-panel-bar">
            <div class="tv-hud-panel-title">${ICONS.chart} <span>GRUP YOKLAMA TELEMETRİSİ</span></div>
            <span class="tv-hud-panel-tag">SAYFA ${curPage + 1}/${totalPages} • ${totalGrps} GRUP</span>
          </div>
          <div class="tv-hud-grp-body">
            <div class="tv-hud-grp-list ${isDense56 ? "is-dense-56" : ""}">
              ${slice.map((g, idx) => {
                const stCls = g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad");
                const isLeader = leaderGroupId && g.id === leaderGroupId;
                const gPct = (g.verdi + g.vermedi) > 0 ? Math.round((g.verdi / (g.verdi + g.vermedi)) * 100) : 0;
                const pillTxt = g.waiting ? "⏳ YOKLAMA BEKLENİYOR" : (g.vermedi === 0 ? `✅ SIFIR ZAYİAT • %100` : `⚠️ ${g.vermedi} VERMEDİ • %${gPct}`);
                return `<div class="tv-hud-grp-mod ${stCls} ${isLeader ? "is-leader" : ""} tv-stagger-left" style="--d:${idx * 85}ms;">
                  <div class="tv-hud-gm-top">
                    <div class="tv-hud-gm-name">
                      <span>${esc(g.title)}</span>
                      <span class="tv-hud-gm-nevi">${esc(g.neviLabel)}</span>
                      ${isLeader ? `<span class="tv-hud-leader-badge">🏆 LİDER</span>` : ""}
                    </div>
                    <span class="tv-hud-gm-pill ${stCls}">${pillTxt}</span>
                  </div>
                  <div class="tv-hud-gm-bot">
                    ${buildLedBarHtml56(g)}
                    <div class="tv-hud-radar-wrap ${stCls}">
                      <span class="tv-hud-radar-pulse"></span>
                      <img src="tv-assets/tv-hud-radar-3d.png?v=58" alt="" class="tv-hud-radar-3d ${stCls}" />
                    </div>
                    <div class="tv-hud-gm-count"><strong>${g.verdi}/${g.total}</strong><span>TALEBE</span></div>
                  </div>
                </div>`;
              }).join("")}
            </div>
            ${restFooter.length ? `<div class="tv-hud-foot-strip"><span>${restFooter.map(g => `${esc(g.title)}: <strong>${g.waiting ? "Bekleniyor" : `${g.verdi}/${g.total}`}</strong>`).join(" &nbsp;•&nbsp; ")}</span></div>` : ""}
          </div>
        </div>
      </div>
    </div>`
  };
};

// 2) SLIDE 3 HAFTALIK GELİŞİM ARENASI UPGRADE
renderWeeklyArenaSlide56 = function (an) {
  const ar = computeWeeklyArena56(an);
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isUp = ar.totalDelta >= 0;
  const scoreTxt = ar.hasPrev
    ? (ar.totalDelta > 0 ? `+${ar.totalDelta}% ÖNDEYİZ` : (ar.totalDelta < 0 ? `${ar.totalDelta}% GERİDE` : "GEÇEN HAFTA İLE EŞİT"))
    : `BU HAFTA ORTALAMA %${ar.curAvg}`;

  const ticksHtml = `<div class="tv-cyl-ticks" aria-hidden="true">
    <div class="tv-cyl-tick is-major"><span>100</span></div>
    <div class="tv-cyl-tick"><span>75</span></div>
    <div class="tv-cyl-tick is-major"><span>50</span></div>
    <div class="tv-cyl-tick"><span>25</span></div>
  </div>`;

  return {
    totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "normal", confetti: false, redzone: false, stinger: "HAFTALIK GELİŞİM ARENASI",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.bolt}</span><span>HAFTALIK GELİŞİM ARENASI • BU HAFTA vs GEÇEN HAFTA</span></div>
        <span class="tv-arena-head-pill ${!isUp ? "is-down" : ""}">⚡ HAFTALIK SKOR: ${esc(scoreTxt)}</span>
      </div>

      <div class="tv-arena-layout is-58">
        <div class="tv-arena-days">
          ${ar.days.map((d, di) => {
            const isBest = ar.bestDay && ar.bestDay.idx === d.idx;
            const isDownDay = d.diff !== null && d.diff < 0;
            const litSegs = d.cPct !== null ? Math.max(1, Math.round((d.cPct / 100) * 12)) : 0;
            const segs = Array.from({ length: 12 }, (_, si) => {
              const on = si < litSegs;
              return `<span class="tv-cyl-disc ${on ? "is-on" : ""} ${on && isDownDay && !isBest ? "is-down-disc" : ""}" style="--sd:${(di * 60 + si * 36)}ms;"></span>`;
            }).join("");
            const vsCls = d.diff === null ? "is-flat" : (d.diff > 0 ? "is-up" : (d.diff < 0 ? "is-down" : "is-flat"));
            const diffTxt = d.isFuture ? "Bekleniyor" : (d.diff === null ? (d.cPct !== null ? "İlk Kayıt" : "—") : (d.diff > 0 ? `▲ +${d.diff}%` : (d.diff < 0 ? `▼ ${d.diff}%` : "• %0")));
            return `<div class="tv-day-duel-card is-58 ${isBest ? "is-best-day" : ""} ${d.isFuture ? "is-future" : ""} tv-stagger" style="--d:${di * 70}ms;">
              ${isBest ? `<div class="tv-best-day-beam" aria-hidden="true"></div>` : ""}
              <div class="tv-day-lbl">${esc(d.name)}</div>
              <div class="tv-cyl-wrap">
                ${isBest ? `<img src="tv-assets/tv-3d-crown-flame.png?v=58" alt="" class="tv-3d-crown-img" />` : ""}
                <div class="tv-cyl-cap is-top"></div>
                <div class="tv-cyl-glass">${segs}</div>
                <div class="tv-cyl-cap is-bot"></div>
                ${ticksHtml}
              </div>
              ${isBest ? `<span class="tv-best-day-pill-in">🔥 EN İYİ GÜN</span>` : ""}
              <div class="tv-day-pct">${d.cPct !== null ? `%${d.cPct}` : "—"}</div>
              <div class="tv-day-vs-pill ${vsCls}">
                <span class="tv-day-vs-prev">${d.pPct !== null ? `Geçen %${d.pPct}` : "Geçen —"}</span>
                <span class="tv-day-vs-diff">${diffTxt}</span>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div class="tv-arena-side">
          <div class="tv-duel-board tv-stagger" style="--d:160ms;">
            <div class="tv-duel-kicker">DUEL SKORBORD</div>
            <div class="tv-duel-arcs">
              ${buildDuelArcSvg56(ar.curAvg, "duelCur58", "#a7f3d0", "#10b981", "BU HAFTA", false)}
              <img src="tv-assets/tv-3d-vs-shield.png?v=58" alt="VS" class="tv-3d-vs-img" />
              ${buildDuelArcSvg56(ar.prevAvg, "duelPrev58", "#fed7aa", "#f97316", "GEÇEN HAFTA", true)}
            </div>
            <div class="tv-duel-delta-hex ${!isUp ? "is-down" : ""}">${ar.totalDelta >= 0 ? "▲" : "▼"} ${esc(scoreTxt)}</div>
          </div>

          <div class="tv-arena-kpi tv-stagger" style="--d:240ms;">
            <div class="tv-arena-kpi-ico is-3d"><img src="tv-assets/tv-3d-flame-ico.png?v=58" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">EN İYİ GÜN</div>
              <div class="tv-arena-kpi-big">${ar.bestDay ? `${esc(ar.bestDay.name)} (%${ar.bestDay.cPct})` : "Hazırlanıyor"}</div>
              <div class="tv-arena-kpi-sub">${ar.bestDay ? `${ar.bestDay.cVerdi}/${ar.bestDay.cTot} Talebe Dersini Verdi` : "Bu haftanın verileri toplanıyor"}</div>
            </div>
          </div>

          <div class="tv-arena-kpi is-rise tv-stagger" style="--d:320ms;">
            <div class="tv-arena-kpi-ico is-3d"><img src="tv-assets/tv-3d-rocket-ico.png?v=58" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">EN HIZLI YÜKSELEN</div>
              <div class="tv-arena-kpi-big">${ar.topRiser ? `${esc(ar.topRiser.title)} (${ar.topRiser.delta >= 0 ? "+" : ""}${ar.topRiser.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-arena-kpi-sub">${ar.topRiser ? `%${ar.topRiser.pp} → %${ar.topRiser.cp} • ${esc(ar.topRiser.neviLabel)}` : "Grup karşılaştırması bekleniyor"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 3) SLIDE 2 SABAHIN İLKLERİ 3D PODYUM + MADALYA + ÇUKUR CAM
function getMorningMedalAsset58(rank) {
  if (rank === 1) return "tv-assets/tv-3d-sun-medal.png?v=58";
  if (rank === 2) return "tv-assets/tv-3d-medal-silver.png?v=58";
  return "tv-assets/tv-3d-medal-bronze.png?v=58";
}
function getMorningPedestalAsset58(rank) {
  if (rank === 1) return "tv-assets/tv-3d-podium-gold.png?v=58";
  if (rank === 2) return "tv-assets/tv-3d-podium-silver.png?v=58";
  return "tv-assets/tv-3d-podium-bronze.png?v=58";
}

function buildMorning3dSlotHtml58(rank, st, isNew) {
  return `<div class="tv-mp-slot-58 is-slot-${rank}" data-morn-slot="${rank}">
    ${rank === 1 ? `<div class="tv-mp-dawn-rays" aria-hidden="true"></div>` : ""}
    <div class="tv-mp-card is-rank-${rank} ${rank === 1 ? "is-first" : ""} ${isNew ? "is-live-enter" : ""}" data-morn-rank="${rank}" data-morn-id="${esc(st.id)}">
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <div class="tv-mp-top-row-58">
        <img src="${getMorningMedalAsset58(rank)}" alt="" class="tv-mp-medal-3d" />
        <div class="tv-mp-rank"><span>${rank}. İLK VEREN</span></div>
      </div>
      <div class="tv-mp-avatar">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
      <div class="tv-mp-name">${esc(st.name)}</div>
      <div class="tv-mp-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
      <span class="tv-mp-time">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
    </div>
    <div class="tv-mp-pedestal-wrap">
      <img src="${getMorningPedestalAsset58(rank)}" alt="" class="tv-mp-pedestal-img" />
    </div>
  </div>`;
}

renderMorningSlide50 = function (an, subPage) {
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));
  const curPage = subPage % totalPages;
  const restSlice = rest.slice(curPage * 6, (curPage + 1) * 6);
  const gridCls = restSlice.length <= 3
    ? `is-single-row ${restSlice.length <= 2 ? "is-count-12" : ""}`
    : "is-two-rows";
  const orderedTop = [];
  if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
  if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
  if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

  tvRenderedMorningIds55 = new Set(list.map(x => x.id));
  tvRenderedMorningTop55 = top3.map(x => x.id);
  tvRenderedMorningCount55 = list.length;

  return {
    totalPages, durMs: 12000, slideMode: "morning", confetti: false, redzone: false, stinger: "SABAHIN İLKLERİ",
    html: `<div class="tv-slide-wrap"><div id="tvMorningStageRoot" class="tv-morning-stage is-3d-58">
      <div class="tv-slide-head tv-morning-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">${SVG_ICO_54.dawn}</span><span>SABAHIN İLKLERİ • İLK DERS VERENLER</span></div>
        <span id="tvMorningPill" class="tv-slide-pill">${list.length} Talebe Verdi${totalPages > 1 ? ` • Sayfa ${curPage + 1}/${totalPages}` : " • Canlı Sıralama"}</span>
      </div>
      <div id="tvMorningFastestBanner" class="tv-fastest-banner ${ms.fastestGroup ? "" : "hidden"}">${ms.fastestGroup ? `⚡ GÜNÜN EN HIZLI GRUBU: ${esc(ms.fastestGroup.title)} • ${esc(ms.fastestGroup.time)}` : ""}</div>
      ${list.length ? `
        <div id="tvMorningPodium" class="tv-morning-podium is-3d-58">${orderedTop.map(({ rank, st }) => buildMorning3dSlotHtml58(rank, st, false)).join("")}</div>
        <div id="tvMorningGrid" class="tv-morning-grid ${gridCls} ${restSlice.length ? "" : "hidden"}">${restSlice.map((st, idx) => buildMorningGridRowHtml55(curPage * 6 + idx + 4, st, false)).join("")}</div>
      ` : `<div class="tv-center-state"><div class="tv-center-title">🌅 Hayırlı Sabahlar • İlk Ders Verenler Bekleniyor!</div><div class="tv-center-desc">İlk dersini veren talebeler 3D altın, gümüş ve bronz podyumda anında sıralanacaktır.</div></div>`}
    </div></div>`
  };
};

patchMorningStageInPlace55 = function (an) {
  const root = $("tvMorningStageRoot");
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  if (!root || (tvRenderedMorningCount55 <= 0 && list.length > 0) || (list.length === 0 && tvRenderedMorningCount55 > 0)) {
    showCurrentSlide(false, false);
    return;
  }
  if (!list.length) return;

  const newIds = new Set(list.filter(x => !tvRenderedMorningIds55.has(x.id)).map(x => x.id));
  if (newIds.size > 0) triggerMorningGoldSparkBurst58(list.slice(0, 3).some(x => newIds.has(x.id)));

  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));

  let targetPage = tvSubPage % totalPages;
  if (newIds.size > 0 && rest.length > 0) {
    for (let i = rest.length - 1; i >= 0; i--) {
      if (newIds.has(rest[i].id)) { targetPage = Math.floor(i / 6); break; }
    }
    tvSubPage = targetPage;
  }

  if ($("tvMorningPill")) {
    $("tvMorningPill").textContent = `${list.length} Talebe Verdi${totalPages > 1 ? ` • Sayfa ${targetPage + 1}/${totalPages}` : " • Canlı Sıralama"}`;
  }
  if ($("tvMorningFastestBanner")) {
    if (ms.fastestGroup) {
      $("tvMorningFastestBanner").textContent = `⚡ GÜNÜN EN HIZLI GRUBU: ${ms.fastestGroup.title} • ${ms.fastestGroup.time}`;
      $("tvMorningFastestBanner").classList.remove("hidden");
    } else $("tvMorningFastestBanner").classList.add("hidden");
  }

  const pod = $("tvMorningPodium");
  if (pod) {
    const orderedTop = [];
    if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
    if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
    if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

    const topIdsNow = top3.map(x => x.id).join(",");
    const topIdsPrev = tvRenderedMorningTop55.join(",");
    if (topIdsNow !== topIdsPrev) {
      pod.innerHTML = orderedTop.map(({ rank, st }) => buildMorning3dSlotHtml58(rank, st, newIds.has(st.id))).join("");
    } else {
      orderedTop.forEach(({ rank, st }) => {
        const card = pod.querySelector(`[data-morn-rank="${rank}"]`);
        const tSpan = card && card.querySelector(".tv-mp-time span");
        if (tSpan && tSpan.textContent !== st.timeStr) tSpan.textContent = st.timeStr;
      });
    }
  }

  const grid = $("tvMorningGrid");
  if (grid) {
    const restSlice = rest.slice(targetPage * 6, (targetPage + 1) * 6);
    if (!restSlice.length) {
      grid.classList.add("hidden");
      grid.innerHTML = "";
    } else {
      const gridCls = restSlice.length <= 3
        ? `is-single-row ${restSlice.length <= 2 ? "is-count-12" : ""}`
        : "is-two-rows";
      grid.className = `tv-morning-grid ${gridCls}`;
      const existingDomIds = Array.from(grid.querySelectorAll("[data-morn-id]")).map(el => el.getAttribute("data-morn-id")).join(",");
      const nextDomIds = restSlice.map(x => x.id).join(",");
      if (existingDomIds !== nextDomIds) {
        grid.innerHTML = restSlice.map((st, idx) => buildMorningGridRowHtml55(targetPage * 6 + idx + 4, st, newIds.has(st.id))).join("");
      } else {
        restSlice.forEach((st) => {
          const row = grid.querySelector(`[data-morn-id="${CSS.escape(st.id)}"]`);
          const tSpan = row && row.querySelector(".tv-mg-time span");
          if (tSpan && tSpan.textContent !== st.timeStr) tSpan.textContent = st.timeStr;
        });
      }
    }
  }

  tvRenderedMorningIds55 = new Set(list.map(x => x.id));
  tvRenderedMorningTop55 = top3.map(x => x.id);
  tvRenderedMorningCount55 = list.length;

  if (!tvPaused && totalPages > 1 && isMorningWindowNow50(an.bdt) && newIds.size > 0) {
    clearTimeout(tvSubPageTimer);
    clearTimeout(tvSlideTimer);
    tvSubPageTimer = setTimeout(() => { tvSubPage = (tvSubPage + 1) % totalPages; showCurrentSlide(false, false); }, 12000);
  }
};

// 4) ÖZEL SLAYT: 🚨 DERS DEVAM EDİYOR! (Pilihan A + 8 Karakter + Canlı Sayaç)
function getDersLiveMetrics58(bdt) {
  const st = computeDersScheduleState58(bdt);
  if (st.activeSlot) {
    const dur = Math.max(60, st.activeSlot.endSec - st.activeSlot.startSec);
    const elapsed = Math.max(0, Math.min(dur, bdt.secs - st.activeSlot.startSec));
    const rem = Math.max(0, st.activeSlot.endSec - bdt.secs);
    const pct = Math.max(2, Math.min(100, Math.round((elapsed / dur) * 100)));
    return {
      sessionLabel: `${st.activeSlot.title} • ${fmtSecHhMm(st.activeSlot.startSec)} – ${fmtSecHhMm(st.activeSlot.endSec)}`,
      cdLabel: "TENEFFÜSE KALAN",
      cdDigits: fmtSec(rem),
      pct,
      pctText: `%${pct} Tamamlandı`
    };
  }
  const ov = tvConfig.dersOverride;
  if (ov && ov.mode === "force_on" && ov.expiresAt && Number(ov.expiresAt) > Date.now()) {
    const rem = Math.max(0, Math.floor((Number(ov.expiresAt) - Date.now()) / 1000));
    return {
      sessionLabel: "Özel Etüt & Ders Oturumu • Kumanda Kilidi Aktif",
      cdLabel: "BİTİŞE KALAN",
      cdDigits: fmtSec(rem),
      pct: 68,
      pctText: "Canlı Ders Aktif"
    };
  }
  if (IS_DEMO_MODE) {
    const demoRem = 2700 - (bdt.secs % 2700);
    const demoPct = Math.max(8, Math.min(98, Math.round(((2700 - demoRem) / 2700) * 100)));
    return {
      sessionLabel: "Sabah Hafızlık & Ezber Oturumu • 08:20 – 09:50",
      cdLabel: "TENEFFÜSE KALAN",
      cdDigits: fmtSec(demoRem),
      pct: demoPct,
      pctText: `%${demoPct} Tamamlandı`
    };
  }
  return {
    sessionLabel: `Canlı Ders & Ezber Oturumu • Saat ${bdt.hh}:${bdt.mm}`,
    cdLabel: "CANLI YAYIN",
    cdDigits: `${bdt.hh}:${bdt.mm}`,
    pct: 100,
    pctText: "Ders Modu Açık"
  };
}

function renderDersActiveSlide58(an) {
  const thKey = resolveCurrentDersTheme58();
  document.body.setAttribute("data-ders-theme", thKey);
  const meta = DERS_THEME_META_58[thKey] || DERS_THEME_META_58.cyber;
  const dm = getDersLiveMetrics58(an.bdt);
  const totVerdi = (an.haf.verdi || 0) + (an.hz.verdi || 0);
  const totAct = totVerdi + (an.haf.vermedi || 0) + (an.hz.vermedi || 0);

  return {
    totalPages: 1,
    durMs: 16000,
    slideMode: "ders",
    confetti: false,
    redzone: false,
    stinger: "DERS DEVAM EDİYOR",
    html: `<div class="tv-slide-wrap">
      <div id="tvDersStageRoot58" class="tv-ders-stage-58">
        <div class="tv-ders-top-bar">
          <div class="tv-ders-siren-pill">
            <span class="tv-ders-siren-dot"></span>
            <span id="tvDersSirenTxt61">${thKey === "santri" ? "🕌 DERS VAKTİ • MEDRESEMİZE HOŞ GELDİNİZ" : "🚨 DERS VAKTİ • LÜTFEN SESSİZLİĞİ KORUYALIM"}</span>
          </div>
          <div id="tvDersThemePill58" class="tv-ders-theme-pill">${esc(meta.label)}</div>
        </div>

        <div class="tv-ders-hud-console">
          <div class="tv-ders-main-title">🚨 DERS DEVAM EDİYOR!</div>
          <div id="tvDersSessionLine58" class="tv-ders-session-line">${esc(dm.sessionLabel)}</div>
          <div id="tvDersMottoLine58" class="tv-ders-motto-line">${esc(meta.motto)}</div>

          <div class="tv-ders-timer-row">
            <div class="tv-ders-countdown-box">
              <span id="tvDersCdLbl58" class="tv-ders-cd-lbl">${esc(dm.cdLabel)}</span>
              <span id="tvDersCdDigits58" class="tv-ders-cd-digits">${esc(dm.cdDigits)}</span>
            </div>
            <div id="tvDersLiveStat58" class="tv-ders-live-stat">📖 Bugün Ders Veren: ${totVerdi}/${totAct || totVerdi} Talebe</div>
          </div>

          <div class="tv-ders-prog-wrap">
            <div class="tv-ders-prog-rail">
              <div id="tvDersProgFill58" class="tv-ders-prog-fill" style="width:${dm.pct}%;"></div>
            </div>
            <div id="tvDersProgPct58" class="tv-ders-prog-pct">${esc(dm.pctText)}</div>
          </div>
        </div>
      </div>
    </div>`
  };
}

function tickDersStageInPlace58() {
  if (!$("tvDersStageRoot58")) return;
  const bdt = getBdtNow();
  const thKey = resolveCurrentDersTheme58();
  if (document.body.getAttribute("data-ders-theme") !== thKey) {
    document.body.setAttribute("data-ders-theme", thKey);
    const meta = DERS_THEME_META_58[thKey] || DERS_THEME_META_58.cyber;
    if ($("tvDersThemePill58")) $("tvDersThemePill58").textContent = meta.label;
    if ($("tvDersMottoLine58")) $("tvDersMottoLine58").textContent = meta.motto;
  }
  const dm = getDersLiveMetrics58(bdt);
  if ($("tvDersSessionLine58")) $("tvDersSessionLine58").textContent = dm.sessionLabel;
  if ($("tvDersCdLbl58")) $("tvDersCdLbl58").textContent = dm.cdLabel;
  if ($("tvDersCdDigits58")) $("tvDersCdDigits58").textContent = dm.cdDigits;
  if ($("tvDersProgFill58")) $("tvDersProgFill58").style.width = `${dm.pct}%`;
  if ($("tvDersProgPct58")) $("tvDersProgPct58").textContent = dm.pctText;
}

const _origBuildSlides58 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  if (isDersActiveNow58(an.bdt)) return ["ders_active"];
  return _origBuildSlides58(an);
};

const _origRenderSlide58 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "ders_active") return renderDersActiveSlide58(an);
  return _origRenderSlide58(key, an, subPage);
};

const _origShowSlide58 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const an = computeAllTvAnalytics();
  const nextList = buildActiveSlidesList(an);
  const nextKey = nextList[tvSlideIdx >= nextList.length ? 0 : tvSlideIdx];
  if (nextKey === "ders_active" && $("tvDersStageRoot58")) {
    tickDersStageInPlace58();
    const totVerdi = (an.haf.verdi || 0) + (an.hz.verdi || 0);
    const totAct = totVerdi + (an.haf.vermedi || 0) + (an.hz.vermedi || 0);
    if ($("tvDersLiveStat58")) $("tvDersLiveStat58").textContent = `📖 Bugün Ders Veren: ${totVerdi}/${totAct || totVerdi} Talebe`;
    tvSlideStartMs = Date.now();
    clearTimeout(tvSlideTimer);
    if (!tvPaused) tvSlideTimer = setTimeout(() => showCurrentSlide(false, false), 16000);
    return;
  }
  const stayingSingle = (nextKey === "morning" && $("tvMorningStageRoot") && nextList.length === 1);
  return _origShowSlide58(resetSub, stayingSingle ? false : useStinger);
};

const _origUpdateOverlays58 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origUpdateOverlays58();
  const bdt = getBdtNow();
  const nowDers = isDersActiveNow58(bdt);
  if (nowDers) tickDersStageInPlace58();
  if (!tvUnlocked) return;
  if (tvWasDersWindow58 !== null && nowDers !== tvWasDersWindow58) {
    tvWasDersWindow58 = nowDers;
    if (typeof isHaftaSonuActiveNow74 === "function" && isHaftaSonuActiveNow74(bdt)) return;
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  } else if (tvWasDersWindow58 === null) {
    tvWasDersWindow58 = nowDers;
  }
};

const _origGetSig58 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return [
    _origGetSig58(),
    tvConfig.dersScreenEnabled,
    tvConfig.dersTheme,
    tvConfig.dersRotSec,
    tvConfig.sleepStart,
    tvConfig.sleepEnd,
    JSON.stringify(tvConfig.dersOverride || null),
    JSON.stringify(tvConfig.dersCustomSlots || null)
  ].join("|");
};

const _origShowBreaking58 = showBreakingNews;
showBreakingNews = function (msg, isConfetti = false, pillLabel = "CANLI KAYIT") {
  if (String(pillLabel || "").includes("SABAH") || isConfetti) {
    triggerMorningGoldSparkBurst58(true);
  }
  return _origShowBreaking58(msg, isConfetti, pillLabel);
};

// 5) 60FPS SPECIAL FX CANVAS ENGINE
const spFx58 = {
  mornMotes: Array.from({ length: 52 }, () => ({
    x: 160 + Math.random() * 1600,
    y: 160 + Math.random() * 860,
    r: 1.8 + Math.random() * 3.6,
    vy: -(0.45 + Math.random() * 0.85),
    vx: (Math.random() - 0.5) * 0.5,
    phase: Math.random() * 6.28,
    gold: Math.random() < 0.75
  })),
  sparks: [],
  dersPts: Array.from({ length: 68 }, (_, i) => ({
    idx: i,
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    r: 2 + Math.random() * 5.5,
    vx: (Math.random() - 0.5) * 1.8,
    vy: -(0.9 + Math.random() * 2.2),
    phase: Math.random() * 6.28
  }))
};

function triggerMorningGoldSparkBurst58(bigBurst = true) {
  if (tvConfig.animMode === "sabit") return;
  const count = bigBurst ? 78 : 42;
  const origins = bigBurst ? [960, 520, 1400] : [960];
  const palette = ["#fffbeb", "#fde047", "#f59e0b", "#34d399", "#fbcfe8"];
  for (let i = 0; i < count; i++) {
    const ox = origins[i % origins.length] + (Math.random() - 0.5) * 220;
    const oy = 320 + (Math.random() - 0.5) * 140;
    const ang = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
    const spd = 3.2 + Math.random() * 7.8;
    spFx58.sparks.push({
      x: ox, y: oy,
      vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 2.4,
      vy: Math.sin(ang) * spd - 1.5,
      g: 0.14 + Math.random() * 0.06,
      w: 5 + Math.random() * 7, h: 8 + Math.random() * 10,
      rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.22,
      life: 1.0, decay: 0.011 + Math.random() * 0.009,
      isStar: i % 3 === 0, color: palette[i % palette.length]
    });
  }
}

function startSpecialFxCanvas58() {
  const cv = $("tvSpecialFxCanvas58");
  if (!cv) return;
  const ctx = cv.getContext("2d");

  let _lastSp73 = 0;
  const step = (now) => {
    requestAnimationFrame(step);
    if (now - _lastSp73 < 50) return;
    _lastSp73 = now;
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    ctx.clearRect(0, 0, 1920, 1080);
    const _sm75 = document.body.getAttribute("data-slide-mode") || "";
    if ((typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) || tvConfig.animMode === "sabit" || _sm75 === "ders" || _sm75 === "hafta_sonu" || _sm75 === "holiday" || _sm75 === "vocab" || _sm75 === "vocab_quiz" || _sm75 === "dense") return;

    const mode = document.body.getAttribute("data-slide-mode") || "normal";

    if (mode === "morning") {
      for (const m of spFx58.mornMotes) {
        m.phase += 0.03;
        m.y += m.vy;
        m.x += m.vx + Math.sin(m.phase) * 0.45;
        if (m.y < 115) { m.y = 1040; m.x = 140 + Math.random() * 1640; }
        const alpha = (0.28 + 0.52 * Math.abs(Math.sin(m.phase))).toFixed(3);
        ctx.save();
        ctx.fillStyle = m.gold ? `rgba(254, 240, 138, ${alpha})` : `rgba(167, 243, 208, ${alpha})`;
        ctx.shadowColor = m.gold ? "#fde047" : "#34d399";
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(m.x, p_safe(m.y), m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (mode === "ders") {
      if (typeof renderDersVfx61 === "function") renderDersVfx61(ctx, now || performance.now());
    }
    if (mode === "holiday") {
      if (typeof renderHolidayVfx62 === "function") renderHolidayVfx62(ctx, now || performance.now());
    }
    if (mode === "vocab" || mode === "vocab_quiz") {
      if (typeof renderVocabVfx63 === "function") renderVocabVfx63(ctx, now || performance.now());
    }

    for (let i = spFx58.sparks.length - 1; i >= 0; i--) {
      const s = spFx58.sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += s.g; s.rot += s.vrot; s.life -= s.decay;
      if (s.life <= 0 || s.y > 1100) { spFx58.sparks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 1.15));
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 0;
      if (s.isStar) { ctx.beginPath(); ctx.arc(0, 0, s.w * 0.62, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); }
      ctx.restore();
    }
  };
  requestAnimationFrame(step);
}
function p_safe(v) { return Number.isFinite(v) ? v : 500; }

// 6) DEMO CONTROLS (?demo=1)
const _origDemoJump58 = demoJumpToSlide51;
demoJumpToSlide51 = function (slideKey) {
  tvDemoForceDers58 = false;
  $("demoDersBtn")?.classList.remove("is-on");
  return _origDemoJump58(slideKey);
};

if (IS_DEMO_MODE) {
  $("demoDersBtn")?.addEventListener("click", () => {
    tvDemoForceDers58 = !tvDemoForceDers58;
    if (tvDemoForceDers58) {
      tvDemoForceMorning50 = false;
      $("demoMorningBtn")?.classList.remove("is-on");
    }
    $("demoDersBtn")?.classList.toggle("is-on", tvDemoForceDers58);
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  });

  $("demoDersThemeSel")?.addEventListener("change", (e) => {
    tvDemoDersTheme58 = e.target.value || "rotate";
    tvLastDersRotMs58 = Date.now();
    if (!tvDemoForceDers58) {
      tvDemoForceDers58 = true;
      tvDemoForceMorning50 = false;
      $("demoMorningBtn")?.classList.remove("is-on");
      $("demoDersBtn")?.classList.add("is-on");
      tvSlideIdx = 0;
      showCurrentSlide(true, true);
    } else {
      tickDersStageInPlace58();
    }
  });

  $("demoMorningBtn")?.addEventListener("click", () => {
    if (tvDemoForceMorning50) {
      tvDemoForceDers58 = false;
      $("demoDersBtn")?.classList.remove("is-on");
      tvSlideIdx = 0;
      showCurrentSlide(true, false);
      setTimeout(() => triggerMorningGoldSparkBurst58(true), 220);
    }
  });
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", startSpecialFxCanvas58);
} else {
  startSpecialFxCanvas58();
}


// ============================================================================
// v=ist59 MASTER 3D BROADCAST OVERHAUL & FULL BUGFIX MODULE:
// 1) Foto 1 Fix: Demo Sunday/Weekend full data + Vivid Futuristik 3D HUD (Micro Bars, Rotating Rings, 🏆 LİDER)
// 2) Foto 2 Fix: Sabahın İlkleri 3D Integrated Trophy Pedestal Stage (Zero Box-on-Disc Awkwardness!)
// 3) Foto 3 Upgrade: En Uzun Seri 3D "Hall of Flame" Arena (Top 3 Flame Shields + 3D Energy Bars)
// 4) Foto 4 Fix: Hicri Takvim Pixel-Perfect 3D Moon Alignment + Photorealistic Terminator Clip + Cosmic Stars
// 5) Foto 5 Upgrade: Ayın Özeti 3D Gala Stage (Trophy on Gold Podium + Tiered Star Stage + Orbital Book Core)
// 6) Foto 6 Upgrade: Haftalık Grup Yarışı 3D Stadium Track + 3D Broadcast Leaderboard Tower (All 6 Modes)
// 7) Bug 7 Fix: Kurtuldu 4-Act Reliable Animation (Works on #1 Throne, Works while Paused, Zero Stuck Timers)
// 8) Bug 8 Fix: Clean Auto-Hide Demo Bar without ugly white scrollbar
// ============================================================================

// --- A) ENRICH DEMO DATASET SO ALL 5 GROUPS & LEADER BADGE SHINE EVEN ON SUNDAY ---
const _origLoadDemo59 = loadDemoDataset;
loadDemoDataset = function () {
  _origLoadDemo59();
  const bdt = getBdtNow(), today = bdt.iso;
  // Make Raşit He 100% complete today so 🏆 LİDER gold badge illuminates vividly on Slide 1!
  tvLogs = tvLogs.map(l => (l.date === today && l.studentId === "d10") ? { ...l, status: "Setor" } : l);
  // Ensure Hazırlık A also has weekly history so Race & Arena are rich on Sunday
  const curMon = getMondayISO(today);
  const hzKeys = new Set(tvHzLogs.map(l => `${l.date}__${l.studentId}`));
  for (let off = 0; off < 6; off++) {
    const dt = addDaysISO(curMon, off);
    if (dt > today) break;
    if (!hzKeys.has(`${dt}__h1`)) { hzKeys.add(`${dt}__h1`); tvHzLogs.push({ date: dt, studentId: "h1", status: "Setor" }); }
    if (!hzKeys.has(`${dt}__h2`)) { hzKeys.add(`${dt}__h2`); tvHzLogs.push({ date: dt, studentId: "h2", status: off % 2 === 0 ? "Setor" : "Tidak Setor" }); }
  }
  if (!tvConfig.morningTaps || tvConfig.morningTaps.dateISO !== today) {
    tvConfig.morningTaps = {
      dateISO: today,
      fastestGroup: { id: "Raşit He", title: "Raşit He", time: "07:18" },
      entries: { d1: "06:22", d2: "06:27", d3: "06:32", d4: "06:37", d9: "06:42", d10: "06:45", h1: "06:48" }
    };
  }
};

// --- B) FOTO 1 UPGRADE: SLIDE 1 FUTURİSTİK 3D HUD TELEMETRİ (MICRO BARS + VIVID GLOW + ZERO 0/0) ---
function buildHudMetricRow59(label, valText, pct, cls) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  return `<div class="tv-hud-m-row is-59 ${cls}">
    <div class="tv-hud-m-top"><span>${esc(label)}</span><strong>${esc(valText)}</strong></div>
    <div class="tv-hud-m-bar"><i style="width:${clamped}%;"></i></div>
  </div>`;
}

renderTodayHudSlide56 = function (an, subPage) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const totalGrps = an.groupStatuses.length;
  const totalPages = totalGrps <= 6 ? 1 : Math.ceil(totalGrps / 6);
  const perPage = totalPages === 1 ? Math.max(1, totalGrps) : Math.ceil(totalGrps / totalPages);
  const curPage = subPage % totalPages;
  const slice = an.groupStatuses.slice(curPage * perPage, (curPage + 1) * perPage);
  const restFooter = an.groupStatuses.filter(g => !slice.includes(g));
  const isDense56 = slice.length >= 5;
  const leaderGroupId = resolveHudLeaderGroupId58(an);

  let hafAV = 0, hafAT = 0, hafBV = 0, hafBT = 0;
  an.groupStatuses.forEach(g => {
    if (g.isHz) return;
    if (g.neviLabel === "Hafızlık B") { hafBV += g.verdi; hafBT += g.total; }
    else { hafAV += g.verdi; hafAT += g.total; }
  });
  const hafTotAct = an.haf.verdi + an.haf.vermedi;
  const hzTotAct = an.hz.verdi + an.hz.vermedi;
  const hafAPct = hafAT > 0 ? Math.round((hafAV / hafAT) * 100) : 0;
  const hafBPct = hafBT > 0 ? Math.round((hafBV / hafBT) * 100) : 0;
  const hafMissPct = hafTotAct > 0 ? Math.round((an.haf.vermedi / hafTotAct) * 100) : 0;
  const hzVerdiPct = hzTotAct > 0 ? Math.round((an.hz.verdi / hzTotAct) * 100) : 0;
  const hzMissPct = hzTotAct > 0 ? Math.round((an.hz.vermedi / hzTotAct) * 100) : 0;
  const hzIzinPct = (hzTotAct + an.hz.izin) > 0 ? Math.round((an.hz.izin / (hzTotAct + an.hz.izin)) * 100) : 0;
  const gearSvg = `<svg class="tv-hud-gear" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/></svg>`;
  const sigText = an.isWeekendFallback
    ? `HAFTA SONU ÖZETİ • SON DERS GÜNÜ (${totalGrps} GRUP)`
    : (an.allGroupsDone ? `TÜM YOKLAMALAR TAMAM • ${totalGrps} GRUP` : `SİNYAL AKTİF • ${an.waitingGroups.length} GRUP BEKLENİYOR`);

  return {
    totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false, stinger: "DAİMİ • 3D TELEMETRİ",
    html: `<div class="tv-slide-wrap">
      <div class="tv-hud-head">
        <div class="tv-hud-title-box">
          ${gearSvg}
          <div>
            <div class="tv-hud-title-main">BUGÜN CANLI DERS DURUMU <span>• SLAYT ${tvSlideIdx + 1}/${tvSlides.length || 1}</span></div>
            <div class="tv-hud-title-sub">MEDRESE GENEL DURUMU • GERÇEK ZAMANLI 3D TELEMETRİ AKIŞI</div>
          </div>
        </div>
        <div class="tv-hud-sig-pill">
          <span class="tv-hud-sig-dot"></span>
          <span>${esc(sigText)}</span>
        </div>
      </div>

      <div class="tv-hud-grid is-59">
        <div class="tv-hud-left">
          <div class="tv-hud-panel is-59 tv-stagger" style="--d:0ms;">
            <span class="tv-hud-scanline" aria-hidden="true"></span>
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAFIZLIK &amp; HAFIZLIK B <span>• %${an.haf.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HAF</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.haf.pct, "hudHafGrad59", "#fef08a", "#eab308", "VERDİ", `${an.haf.verdi}/${hafTotAct || 0}`, false)}
              <div class="tv-hud-metrics">
                ${buildHudMetricRow59("Hafızlık", `${hafAV}/${hafAT} (%${hafAPct})`, hafAPct, "is-ok")}
                ${buildHudMetricRow59("Hafızlık B", `${hafBV}/${hafBT} (%${hafBPct})`, hafBPct, "is-gold")}
                ${buildHudMetricRow59("Vermedi / İzin", `${an.haf.vermedi} / ${an.haf.izin}`, Math.max(an.haf.vermedi > 0 ? 18 : 0, hafMissPct), an.haf.vermedi > 0 ? "is-bad" : "is-ok")}
              </div>
            </div>
          </div>

          <div class="tv-hud-panel is-59 tv-stagger" style="--d:120ms;">
            <span class="tv-hud-scanline" aria-hidden="true"></span>
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">HAZIRLIK EZBER <span>• %${an.hz.pct}</span></div>
              <span class="tv-hud-panel-tag">TELEMETRİ // HZR</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.hz.pct, "hudHzGrad59", "#a7f3d0", "#10b981", "VERDİ", `${an.hz.verdi}/${hzTotAct || 0}`, true)}
              <div class="tv-hud-metrics">
                ${buildHudMetricRow59("Verdi", `${an.hz.verdi} Talebe (%${hzVerdiPct})`, hzVerdiPct, "is-ok")}
                ${buildHudMetricRow59("Vermedi", `${an.hz.vermedi} Talebe`, Math.max(an.hz.vermedi > 0 ? 20 : 0, hzMissPct), an.hz.vermedi > 0 ? "is-bad" : "is-ok")}
                ${buildHudMetricRow59("İzin / Hasta", `${an.hz.izin} Talebe`, hzIzinPct, "is-gold")}
              </div>
            </div>
          </div>
        </div>

        <div class="tv-hud-panel is-59 tv-stagger" style="--d:180ms;">
          <span class="tv-hud-scanline" aria-hidden="true"></span>
          <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
          <div class="tv-hud-panel-bar">
            <div class="tv-hud-panel-title">${ICONS.chart} <span>GRUP YOKLAMA TELEMETRİSİ</span></div>
            <span class="tv-hud-panel-tag">SAYFA ${curPage + 1}/${totalPages} • ${totalGrps} GRUP</span>
          </div>
          <div class="tv-hud-grp-body">
            <div class="tv-hud-grp-list ${isDense56 ? "is-dense-56" : ""}">
              ${slice.length ? slice.map((g, idx) => {
                const stCls = g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad");
                const isLeader = leaderGroupId && g.id === leaderGroupId;
                const gPct = (g.verdi + g.vermedi) > 0 ? Math.round((g.verdi / (g.verdi + g.vermedi)) * 100) : 0;
                const pillTxt = g.waiting ? "⏳ YOKLAMA BEKLENİYOR" : (g.vermedi === 0 ? `✅ SIFIR ZAYİAT • %100` : `⚠️ ${g.vermedi} VERMEDİ • %${gPct}`);
                return `<div class="tv-hud-grp-mod is-59 ${stCls} ${isLeader ? "is-leader" : ""} tv-stagger-left" style="--d:${idx * 85}ms;">
                  <div class="tv-hud-gm-top">
                    <div class="tv-hud-gm-name">
                      <span>${esc(g.title)}</span>
                      <span class="tv-hud-gm-nevi">${esc(g.neviLabel)}</span>
                      ${isLeader ? `<span class="tv-hud-leader-badge">🏆 LİDER</span>` : ""}
                    </div>
                    <span class="tv-hud-gm-pill ${stCls}">${pillTxt}</span>
                  </div>
                  <div class="tv-hud-gm-bot">
                    ${buildLedBarHtml56(g)}
                    <div class="tv-hud-radar-wrap ${stCls}">
                      <span class="tv-hud-radar-pulse"></span>
                      <img src="tv-assets/tv-hud-radar-3d.png?v=59" alt="" class="tv-hud-radar-3d ${stCls}" />
                    </div>
                    <div class="tv-hud-gm-count"><strong>${g.verdi}/${g.total}</strong><span>TALEBE</span></div>
                  </div>
                </div>`;
              }).join("") : `<div class="tv-center-state"><div class="tv-center-title">Tatil / Serbest Gün</div><div class="tv-center-desc">Yeni ders günü başladığında canlı grup telemetrisi otomatik açılacaktır.</div></div>`}
            </div>
            <div class="tv-hud-foot-strip">
              <span>${restFooter.length
                ? restFooter.map(g => `${esc(g.title)}: <strong>${g.waiting ? "Bekleniyor" : `${g.verdi}/${g.total}`}</strong>`).join(" &nbsp;•&nbsp; ")
                : `⚡ Realtime 3D Telemetri Aktif • Hocalar işaretlediği anda anında güncellenir`}</span>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// --- C) FOTO 2 FIX: SABAHIN İLKLERİ — 3D INTEGRATED TROPHY PEDESTAL STAGE (NO BOX ON DISC!) ---
buildMorning3dSlotHtml58 = function (rank, st, isNew) {
  const isFirst = rank === 1;
  const rankTitle = rank === 1 ? "1. İLK VEREN" : (rank === 2 ? "2. İLK VEREN" : "3. İLK VEREN");
  return `<div class="tv-mp-trophy-stage-59 is-rank-${rank} ${isNew ? "is-live-enter" : ""}" data-morn-rank="${rank}" data-morn-id="${esc(st.id)}">
    ${isFirst ? `<div class="tv-mp-dawn-rays-59" aria-hidden="true"></div>` : ""}
    <div class="tv-mp-emblem-head">
      ${isFirst ? `<img src="tv-assets/tv-3d-crown-flame.png?v=59" alt="" class="tv-mp-crown-59" />` : ""}
      <div class="tv-mp-ring-59 is-rank-${rank}">
        <div class="tv-mp-av-59">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
        ${isFirst ? `<img src="tv-assets/tv-frame-gold.png?v=59" alt="" class="tv-mp-wreath-59" />` : `<span class="tv-mp-metal-ring-59"></span>`}
        <img src="${getMorningMedalAsset58(rank)}" alt="" class="tv-mp-medal-pin-59" />
      </div>
    </div>
    <div class="tv-mp-plaque-59 is-rank-${rank}">
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <div class="tv-mp-rank-tag-59">${rankTitle}</div>
      <div class="tv-mp-name-59">${esc(st.name)}</div>
      <div class="tv-mp-sub-row-59">
        <span class="tv-mp-grp-59">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</span>
        <span class="tv-mp-time-59">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
      </div>
    </div>
    <div class="tv-mp-pedestal-base-59">
      <img src="${getMorningPedestalAsset58(rank)}" alt="" class="tv-mp-pedestal-59" />
    </div>
  </div>`;
};

// --- D) FOTO 3 UPGRADE: EN UZUN SERİ — 3D "HALL OF FLAME" ARENA ---
renderStreakSlide50 = function (an, subPage) {
  const ms = computeMorningAndStreaks50(an);
  const list = ms.streaks;
  const maxStreak = Math.max(30, list[0] ? list[0].streak : 30);

  if (!list.length) {
    return {
      totalPages: 1, durMs: (tvConfig.slideSec || 16) * 1000, slideMode: "stars", confetti: false, redzone: false, stinger: "EN UZUN SERİ",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">🔥 Seri Şampiyonları Hazırlanıyor</div></div></div>`
    };
  }

  // Page 1 shows Top 3 3D Flame Shields + #4..#7 (4 cards below = 7 total); Page 2+ shows 8 per page
  const page1Top = list.slice(0, 3);
  const page1Bot = list.slice(3, 7);
  const overflow = list.slice(7);
  const totalPages = 1 + Math.ceil(overflow.length / 8);
  const curPage = subPage % totalPages;

  let bodyHtml = "";
  if (curPage === 0) {
    const orderedTop = [];
    if (page1Top[1]) orderedTop.push({ rk: 2, st: page1Top[1] });
    if (page1Top[0]) orderedTop.push({ rk: 1, st: page1Top[0] });
    if (page1Top[2]) orderedTop.push({ rk: 3, st: page1Top[2] });

    const topHtml = `<div class="tv-streak-3d-podium">${orderedTop.map(({ rk, st }) => {
      const pct = Math.max(18, Math.min(100, Math.round((st.streak / maxStreak) * 100)));
      const medalSrc = rk === 1 ? "tv-assets/tv-3d-sun-medal.png?v=59" : (rk === 2 ? "tv-assets/tv-3d-medal-silver.png?v=59" : "tv-assets/tv-3d-medal-bronze.png?v=59");
      return `<div class="tv-st3d-hero is-rk-${rk} tv-stagger" style="--d:${rk === 1 ? 60 : rk * 90}ms;">
        <div class="tv-mp-sheen" aria-hidden="true"></div>
        ${rk === 1 ? `<div class="tv-st3d-rays" aria-hidden="true"></div><img src="tv-assets/tv-3d-crown-flame.png?v=59" alt="" class="tv-st3d-crown" />` : ""}
        <div class="tv-st3d-top-meta">
          <img src="${medalSrc}" alt="" class="tv-st3d-medal" />
          <span class="tv-st3d-rk-pill">#${rk} SERİ LİDERİ</span>
        </div>
        <div class="tv-st3d-av-wrap">
          <div class="tv-st3d-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
          ${rk === 1 ? `<img src="tv-assets/tv-frame-gold.png?v=59" alt="" class="tv-gold-frame-img" />` : ""}
        </div>
        <div class="tv-st3d-name">${esc(st.name)}</div>
        <div class="tv-st3d-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <div class="tv-st3d-score-box">
          <img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" class="tv-st3d-flame-ico" />
          <span class="tv-st3d-days">${st.streak} GÜN</span>
          <span class="tv-st3d-sub-lbl">ÜST ÜSTE</span>
        </div>
        <div class="tv-st3d-bar-rail"><div class="tv-st3d-bar-fill" style="width:${pct}%;"></div></div>
      </div>`;
    }).join("")}</div>`;

    const botHtml = page1Bot.length ? `<div class="tv-streak-3d-grid ${page1Bot.length <= 2 ? "is-2" : ""}">${page1Bot.map((st, idx) => {
      const rk = idx + 4;
      const pct = Math.max(15, Math.min(100, Math.round((st.streak / maxStreak) * 100)));
      return `<div class="tv-st3d-row tv-stagger-left" style="--d:${240 + idx * 75}ms;">
        <div class="tv-st3d-row-left">
          <span class="tv-st3d-num">#${rk}</span>
          <div class="tv-st3d-row-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
          <div style="min-width:0;flex:1;">
            <div class="tv-st3d-row-nm">${esc(st.name)}</div>
            <div class="tv-st3d-row-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
            <div class="tv-st3d-mini-bar"><i style="width:${pct}%;"></i></div>
          </div>
        </div>
        <div class="tv-st3d-row-badge">
          <img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" />
          <span>${st.streak} GÜN</span>
        </div>
      </div>`;
    }).join("")}</div>` : "";

    bodyHtml = `<div class="tv-streak-3d-stage">${topHtml}${botHtml}</div>`;
  } else {
    const startIdx = (curPage - 1) * 8;
    const slice = overflow.slice(startIdx, startIdx + 8);
    bodyHtml = `<div class="tv-streak-3d-grid is-full">${slice.map((st, idx) => {
      const rk = 8 + startIdx + idx;
      const pct = Math.max(15, Math.min(100, Math.round((st.streak / maxStreak) * 100)));
      return `<div class="tv-st3d-row tv-stagger-left" style="--d:${idx * 70}ms;">
        <div class="tv-st3d-row-left">
          <span class="tv-st3d-num">#${rk}</span>
          <div class="tv-st3d-row-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
          <div style="min-width:0;flex:1;">
            <div class="tv-st3d-row-nm">${esc(st.name)}</div>
            <div class="tv-st3d-row-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
            <div class="tv-st3d-mini-bar"><i style="width:${pct}%;"></i></div>
          </div>
        </div>
        <div class="tv-st3d-row-badge">
          <img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" />
          <span>${st.streak} GÜN</span>
        </div>
      </div>`;
    }).join("")}</div>`;
  }

  return {
    totalPages, durMs: Math.max((tvConfig.slideSec || 16) * 1000, 17000), slideMode: "stars", confetti: true, redzone: false, stinger: "EN UZUN SERİ • ARENA",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico is-3d-flame-head"><img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" /></span><span>EN UZUN SERİ • DÜZENLİ EZBER ŞAMPİYONLARI</span></div>
        <span class="tv-slide-pill">Son 30 Gün • Kesintisiz Seri${totalPages > 1 ? ` • Sayfa ${curPage + 1}/${totalPages}` : ""}</span>
      </div>
      ${bodyHtml}
    </div>`
  };
};

// --- E) FOTO 4 FIX: HİCRİ TAKVİM — PIXEL-PERFECT 3D MOON CLIP + COSMIC 3D CARDS ---
renderMoonPhaseShadowSvg50 = function (hd) {
  const phase = Math.max(0, Math.min(1, (hd - 1) / 29.53));
  const illum = 0.5 * (1 - Math.cos(phase * 2 * Math.PI));
  if (illum > 0.94) return "";
  const waxing = phase <= 0.5;
  const rx = Math.max(0.5, Math.abs(Math.cos(phase * 2 * Math.PI)) * 100);
  let path = "";
  if (waxing) {
    const sweepInner = phase < 0.25 ? 1 : 0;
    path = `M 100 -4 A 104 104 0 0 0 100 204 A ${rx.toFixed(1)} 104 0 0 ${sweepInner} 100 -4 Z`;
  } else {
    const sweepInner = phase < 0.75 ? 0 : 1;
    path = `M 100 -4 A 104 104 0 0 1 100 204 A ${rx.toFixed(1)} 104 0 0 ${sweepInner} 100 -4 Z`;
  }
  return `<svg class="tv-moon-phase-svg" viewBox="0 0 200 200" aria-hidden="true">
    <defs>
      <clipPath id="tvMoonClip59"><circle cx="100" cy="100" r="99.5" /></clipPath>
      <filter id="mBlur59" x="-12%" y="-12%" width="124%" height="124%"><feGaussianBlur stdDeviation="4.5" /></filter>
    </defs>
    <g clip-path="url(#tvMoonClip59)">
      <path d="${path}" fill="rgba(3, 7, 18, 0.91)" filter="url(#mBlur59)" />
    </g>
  </svg>`;
};

const _origRenderHijri59 = renderHijriSlide50;
renderHijriSlide50 = function (bdt) {
  const out = _origRenderHijri59(bdt);
  if (out && out.html) {
    out.html = out.html.replace("tv-assets/tv-hijri-moon-3d.png?v=50", "tv-assets/tv-hijri-moon-3d.png?v=59");
  }
  return out;
};

// --- F) FOTO 5 UPGRADE: AYIN ÖZETİ — 3D GALA AWARD STAGE (TROPHY ON GOLD PODIUM + TIERED STARS + ORBITAL BOOK) ---
buildSifirTrioHtml56 = function (list, offset) {
  if (!list.length) {
    return `<div style="font-size:24px;font-weight:800;color:#94a3b8;">Sıfır Zayiat listesi hazırlanıyor...</div>`;
  }
  const n = list.length;
  const pick = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const absIdx = (offset + i) % n;
    pick.push({ rank: absIdx + 1, st: list[absIdx] });
  }
  const visual = pick.length === 3 ? [pick[1], pick[0], pick[2]] : pick;
  return visual.map((item, vi) => {
    const isCenter = (pick.length === 3 && vi === 1) || (pick.length === 1);
    const podAsset = isCenter ? "tv-assets/tv-3d-podium-gold.png?v=59" : (vi === 0 ? "tv-assets/tv-3d-podium-silver.png?v=59" : "tv-assets/tv-3d-podium-bronze.png?v=59");
    return `<div class="tv-m-star-item is-59 ${isCenter ? "is-center" : ""}">
      ${isCenter ? `<img src="tv-assets/tv-3d-crown-flame.png?v=59" alt="" class="tv-m-star-crown-59" />` : ""}
      <div class="tv-m-star-wreath">
        <div class="tv-m-star-av">
          ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="font-size:${isCenter ? 46 : 36}px;">${esc(getInitials(item.st.name))}</div>`}
        </div>
        <img src="tv-assets/tv-frame-gold.png?v=59" alt="" class="tv-gold-frame-img" />
        <span class="tv-m-star-rk">#${item.rank}</span>
      </div>
      <div class="tv-m-star-nm">${esc(item.st.name)}</div>
      <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} Gün</div>
      <img src="${podAsset}" alt="" class="tv-m-star-ped-59" />
    </div>`;
  }).join("");
};

renderMonthlyRecapSlide56 = function (an) {
  const mr = computeMonthlyRecap56(an);
  tvLastMonthlySifir56 = mr.sifirList;
  const nSifir = mr.sifirList.length;
  const pages = Math.max(1, Math.ceil(nSifir / 3));
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const durMs = nSifir > 3 ? Math.max(baseDur, Math.min(35000, pages * 5000)) : Math.max(baseDur, 18000);
  const topStudent = mr.sifirList[0] || null;

  return {
    totalPages: 1, durMs, slideMode: "stars", confetti: true, redzone: false, stinger: "AYIN ÖZETİ • 3D GALA",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">🏆</span><span>AYIN ÖZETİ • ${esc(mr.pmName)} REKORLARI</span></div>
        <span class="tv-slide-pill">🗓️ Ayın İlk 7 Günü • Özel Gala Yayını</span>
      </div>

      <div class="tv-month-grid is-59">
        <div class="tv-m-card tv-m-hero is-59 tv-stagger" style="--d:0ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div class="tv-m-spot-beam" aria-hidden="true"></div>
          <div class="tv-m-hero-head">
            <div class="tv-m-kicker">🏆 AYIN ŞAMPİYON GRUBU</div>
            <div class="tv-m-grp-big">${mr.champGroup ? esc(mr.champGroup.title) : "Hazırlanıyor"}</div>
          </div>
          <div class="tv-m-trophy-stage-59">
            <div class="tv-m-rays"></div>
            <div class="tv-m-holo-ring"></div>
            <img src="tv-assets/tv-3d-trophy-podium.png?v=59" alt="" class="tv-m-trophy-img is-59" />
            <img src="tv-assets/tv-3d-podium-gold.png?v=59" alt="" class="tv-m-trophy-base-59" />
          </div>
          <div class="tv-m-hero-stats">
            <div class="tv-m-pct-big">${mr.champGroup ? `%${mr.champGroup.pct}` : "%0"}</div>
            <div class="tv-m-delta-pill">${mr.champGroup ? (mr.champGroup.delta >= 0 ? `+${mr.champGroup.delta}% Rekor Artış` : `${mr.champGroup.delta}% Değişim`) : "Aylık Şampiyon"}</div>
            <div class="tv-m-hero-foot">${mr.champGroup ? `${mr.champGroup.activeDays} Gün Aktif • Hocası: ${esc(mr.champGroup.leader)}` : "Veriler ay sonunda otomatik hesaplanır"}</div>
          </div>
        </div>

        <div class="tv-m-card tv-m-sifir is-59 tv-stagger" style="--d:110ms;">
          <div class="tv-m-spot-beam" aria-hidden="true"></div>
          <div>
            <div class="tv-m-kicker">🌟 AYIN SIFIR ZAYİAT YILDIZLARI</div>
            <div class="tv-m-sub">Ay Boyunca Hiç Kaçırmayanlar (0 Vermedi)</div>
          </div>
          <div id="tvMonthlySifirTrio" class="tv-m-sifir-trio is-59">${buildSifirTrioHtml56(mr.sifirList, 0)}</div>
          <span id="tvMonthlySifirPage" class="tv-m-sifir-pill">${nSifir} Talebe • Sıfır Zayiat${pages > 1 ? ` (1/${pages})` : ""}${buildMonthlyDotsHtml57(0, pages)}</span>
        </div>

        <div class="tv-m-card tv-m-total is-59 tv-stagger" style="--d:190ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div>
            <div class="tv-m-kicker">📖 AYLIK TOPLAM DERS VEREN</div>
            <div class="tv-m-sub">Ay Boyunca Kaydedilen Dersler</div>
          </div>
          <div class="tv-m-book-wrap is-59">
            <div class="tv-m-book-orbit"></div>
            <div class="tv-m-book-glow"></div>
            <img src="tv-assets/tv-3d-book-emblem.png?v=59" alt="" class="tv-m-book-img is-59" />
          </div>
          <div class="tv-m-giant-num is-59">${mr.totalVerdi.toLocaleString("tr-TR")}</div>
          <div class="tv-m-total-bar-59"><i style="width:${Math.max(12, Math.min(100, mr.overallPct))}%;"></i></div>
          <div class="tv-m-sub-pills">
            <span class="tv-m-sub-pill">%${mr.overallPct} Genel Başarı</span>
            <span class="tv-m-sub-pill is-gold">${mr.totalActiveDays} Ders Günü</span>
          </div>
        </div>

        <div class="tv-m-card tv-m-bottom is-59 tv-stagger" style="--d:270ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d"><img src="tv-assets/tv-3d-sun-medal.png?v=59" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">AYIN SIFIR ZAYİAT BİRİNCİSİ</div>
              <div class="tv-m-bot-val">${topStudent ? esc(topStudent.name) : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${topStudent ? `${esc(topStudent.groupTitle)} • ${topStudent.v} Gün Kesintisiz (%100)` : "0 Vermedi • %80+ Katılım"}</div>
            </div>
          </div>
          <div class="tv-m-bot-div"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d"><img src="tv-assets/tv-3d-rocket-ico.png?v=59" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">EN ÇOK YÜKSELEN GRUP</div>
              <div class="tv-m-bot-val">${mr.riserGroup ? `${esc(mr.riserGroup.title)} (${mr.riserGroup.delta >= 0 ? "+" : ""}${mr.riserGroup.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${mr.riserGroup ? `%${mr.riserGroup.p2Pct} → %${mr.riserGroup.pct} • ${esc(mr.riserGroup.neviLabel)}` : "Aylık gelişim karşılaştırması"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// --- G) FOTO 6 UPGRADE: HAFTALIK GRUP YARIŞI — 3D STADIUM TRACK + 3D BROADCAST LEADERBOARD TOWER ---
function renderRaceSlide3d59(an) {
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const mode = tvActiveRaceMode;
  const rm = RACE_META[mode] || RACE_META.f1;
  const racers = an.raceStandings.slice(0, 6);
  tvLastRaceList = racers;
  const leaderPct = racers[0] ? racers[0].pct : 0;
  const gap = racers.length > 1 ? Math.max(0, racers[0].pct - racers[1].pct) : 0;
  const isTrain = mode === "train";

  return {
    totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "race", raceMode: mode, confetti: false, redzone: false, stinger: rm.stinger,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.flag}</span><span>${esc(rm.title)}</span></div>
        <span class="tv-slide-pill">${esc(an.weekRange)} • Sadece Setor Edenler Pilot!</span>
      </div>
      <div class="tv-race-layout is-59">
        <div class="tv-track-panel is-59 mode-${mode}">
          <div class="tv-track-floodlights" aria-hidden="true"></div>
          <div class="tv-kerb-track tv-kerb-top"><div class="tv-kerb-strip"></div></div>
          <div class="tv-kerb-track tv-kerb-bot"><div class="tv-kerb-strip"></div></div>
          <div class="tv-start-gantry is-59">
            <span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span>
            <span class="tv-start-label">3D TELEMETRİ • ${mode.toUpperCase()}</span>
          </div>
          <div class="tv-finish-line is-59"></div>
          <div class="tv-lanes-wrap is-59">${racers.map((r, i) => {
            const st = RACER_STYLE[i % RACER_STYLE.length];
            const pct = Math.max(24, Math.min(100, r.pct || 24));
            const bubble = getComicBubbleForRacer(racers, i);
            const vehSrc = getVehicleImgForMode(mode, i);
            const firstPilot = r.pilots && r.pilots.length ? r.pilots[0] : null;
            const filterCss = (mode !== "f1" && mode !== "motogp" && i > 0) ? `filter:hue-rotate(${st.hue});` : "";
            return `<div class="tv-lane is-59 ${i === 0 ? "is-leader-lane" : ""}">
              <div class="tv-lane-num-59" style="--racer-accent:${st.accent};">0${i + 1}</div>
              <div class="tv-lane-road-clip"><div class="tv-lane-mover"></div></div>
              <div class="tv-lane-energy-line" style="width:${pct}%;--racer-accent:${st.accent};"></div>
              <div class="tv-racer-carrier" style="--race-pct:${pct}%;--racer-accent:${st.accent};">
                <div class="tv-racer-alive" style="--surge-dur:${(2.4 + i * 0.35).toFixed(2)}s;">
                  <div class="tv-racer-head-row">
                    <span class="tv-racer-tag is-59">#${i + 1} • ${esc(r.title)} • %${r.pct}</span>
                    <span class="tv-comic-bubble ${bubble.cls}">${bubble.text}</span>
                  </div>
                  <div class="tv-racer-veh-wrap is-59 ${bubble.turbo ? "is-turbo" : ""}">
                    <div class="tv-speed-trail is-59"></div>
                    <img src="${vehSrc}" alt="" class="tv-racer-img is-59 ${rm.vehCls}" style="${filterCss}" />
                    ${isTrain
                      ? `<div class="tv-train-passengers" data-train-slot="${i}">${renderTrainWindowsHtml(r.pilots, 0)}</div>`
                      : `<div class="tv-pilot-pod is-59" data-pilot-slot="${i}">${renderPilotInner(firstPilot, i === 0)}</div>`
                    }
                  </div>
                </div>
              </div>
            </div>`;
          }).join("")}</div>
          <div class="tv-track-scale is-59"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>${esc(rm.finish)}</span></div>
        </div>

        <div class="tv-panel tv-podium-panel is-59">
          <div class="tv-panel-kicker"><span>🏆 3D LİDERLİK KULESİ</span></div>
          <div class="tv-race-tower-list">${racers.map((r, i) => {
            const st = RACER_STYLE[i % RACER_STYLE.length];
            const diff = i === 0 ? "👑 LİDER" : `-${Math.max(0, leaderPct - r.pct)}%`;
            const barW = Math.max(6, Math.min(100, r.pct || 0));
            return `<div class="tv-podium-row is-59 ${i < 3 ? `rank-${i + 1}` : ""}" style="--racer-accent:${st.accent};">
              <div class="tv-pod59-top">
                <div class="tv-pod59-left">
                  <span class="tv-pod59-rk">${i === 0 ? "🥇" : (i === 1 ? "🥈" : (i === 2 ? "🥉" : `#${i + 1}`))}</span>
                  <span class="tv-podium-name">${esc(r.title)}</span>
                </div>
                <div class="tv-pod59-right">
                  <span class="tv-pod59-gap ${i === 0 ? "is-lead" : ""}">${diff}</span>
                  <span class="tv-podium-pct">%${r.pct}</span>
                </div>
              </div>
              <div class="tv-pod59-bar"><i style="width:${barW}%;"></i></div>
            </div>`;
          }).join("")}</div>
          <div class="tv-telemetry-box is-59">
            <div class="tv-tel59-row"><span>🏁 LİDER: <strong>${esc(racers[0]?.title || "-")}</strong></span><span>FARK: <strong>+${gap}%</strong></span></div>
            <div class="tv-tel59-sub">Pilotlar <strong>Setor</strong> eden talebelerden otomatik döner!</div>
          </div>
        </div>
      </div>
    </div>`
  };
}

const _origRenderSlide59 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "race") return renderRaceSlide3d59(an);
  return _origRenderSlide59(key, an, subPage);
};

// --- H) BUG 7 FIX: KURTULDU 4-ACT RELIABLE TRIGGER (WORKS ON #1 THRONE + WORKS WHILE PAUSED!) ---
startFreedFourActScene55 = function (allClearedAfter) {
  clearFreedStageTimers55();
  const freedCards = Array.from(document.querySelectorAll("[data-freed-id]"));
  const heroOv = $("tvFreedHeroOverlay");
  if (!freedCards.length || !heroOv) return;

  // Reset classes cleanly in case re-triggered
  freedCards.forEach(c => c.classList.remove("is-freed-green", "is-freed-flyup", "is-freed-gone"));
  heroOv.classList.add("hidden");
  heroOv.classList.remove("is-closing");

  // Perde 2A (2.6s): Kartlar yeşile döner (#1 dahil!) & ✅ KURTULDU! damgası basılır
  tvFreedTimers55.push(setTimeout(() => {
    freedCards.forEach(c => {
      c.classList.add("is-freed-green");
      const rkBadge = c.querySelector(".tv-rank-badge");
      if (rkBadge) rkBadge.textContent = "✅ KURTULDU • SERBEST";
      const chip = c.querySelector(".tv-alert-chip");
      if (chip) chip.textContent = "✅ KURTULDU!";
    });
    playSoftChime50("podium");
  }, 2600));

  // Perde 2B (4.1s): Yeşil kartlar yukarı doğru kayıp kaybolur
  tvFreedTimers55.push(setTimeout(() => {
    freedCards.forEach(c => c.classList.add("is-freed-flyup"));
  }, 4100));

  // Perde 3 (4.9s): Ön plan büyük "MAŞALLAH • KURTULDU" kartı + altın konfeti + zil
  tvFreedTimers55.push(setTimeout(() => {
    heroOv.classList.remove("hidden");
    fx.confetti = true;
    triggerMorningGoldSparkBurst58(true);
    playSoftChime50("celebrate");
  }, 4900));

  // Perde 4 (11.2s): Ön plan kapanır, kurtulan kartlar silinmiş temiz liste görünür
  tvFreedTimers55.push(setTimeout(() => {
    heroOv.classList.add("is-closing");
    freedCards.forEach(c => c.classList.add("is-freed-gone"));
    if (allClearedAfter && $("tvAllFreedBanner")) {
      const pyr = document.querySelector(".tv-pyramid-stage");
      if (pyr) pyr.style.display = "none";
      $("tvAllFreedBanner").classList.remove("hidden");
    }
  }, 11200));

  tvFreedTimers55.push(setTimeout(() => {
    heroOv.classList.add("hidden");
    heroOv.classList.remove("is-closing");
    fx.confetti = false;
  }, 11750));
};

// Ensure Kurtuldu 4-Act ALWAYS starts cleanly after stinger midpoint even when demo is paused!
const _origShowSlide59 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const res = _origShowSlide59(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if ((key === "redzone_1" || key === "redzone_2") && _lastRedRendered55 && _lastRedRendered55.hasFreedScene) {
    const allCleared = Boolean(_lastRedRendered55.allClearedAfter);
    const delay = (!useStinger || tvConfig.animMode === "sabit") ? 80 : 380;
    clearFreedStageTimers55();
    tvFreedTimers55.push(setTimeout(() => startFreedFourActScene55(allCleared), delay));
  }
  return res;
};

// --- I) DEMO BAR CLEAN COLLAPSE TOGGLE (NO UGLY WHITE SCROLLBAR) ---
if (IS_DEMO_MODE) {
  const hideBtn = $("demoBarHideBtn");
  const showBtn = $("demoBarShowBtn");
  if (hideBtn && $("tvDemoBar")) {
    hideBtn.addEventListener("click", () => {
      $("tvDemoBar").classList.add("hidden");
      showBtn?.classList.remove("hidden");
    });
  }
  if (showBtn && $("tvDemoBar")) {
    showBtn.addEventListener("click", () => {
      $("tvDemoBar").classList.remove("hidden");
      showBtn.classList.add("hidden");
    });
  }
}


// ============================================================================
// v=ist60 LIVING 3D GALA, REACTOR ARENA & PERFECT PODIUM PROPORTIONS MODULE:
// 1) Foto 1 (Sabahın İlkleri): Compact Balanced 3D Podium + Matching 3D Gold/Silver/Bronze Wreaths + Spacious #4-#9 Grid
// 2) Foto 2 (Haftalık Gelişim Arenası): 60fps Living Reactor Wave + Laser Duel Arc Tips + Pulsing VS Shield + Flame/Rocket Motion + Count-Up
// 3) Foto 3 (Ayın Özeti): Grounded Trophy Contact Shadow + Dual Orbital Book + Configurable Middle Panel (Spotlight / 3D Podyum / Auto) + Gala Sparkles + Count-Up
// 4) Clean Bottom-Ornament Hiding on Dense 3D Slides + Compact Demo Bar with Monthly Style Switcher
// ============================================================================

DEFAULT_TV_CONFIG.monthlyStarStyle = "spotlight";

const _origNormalizeTvConfig60 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormalizeTvConfig60(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const ms = String(meta.monthly_star_style || "spotlight").trim().toLowerCase();
  out.monthlyStarStyle = ["spotlight", "podium", "auto"].includes(ms) ? ms : "spotlight";
  return out;
};

const _origGetSig60 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return [_origGetSig60(), tvConfig.monthlyStarStyle].join("|");
};

// --- 1) FOTO 1 FIX: SABAHIN İLKLERİ — MATCHING 3D GOLD/SILVER/BRONZE WREATHS & PERFECT VERTICAL BUDGET ---
function getMorningWreathAsset60(rank) {
  if (rank === 1) return "tv-assets/tv-frame-gold.png?v=60";
  if (rank === 2) return "tv-assets/tv-frame-silver.png?v=60";
  return "tv-assets/tv-frame-bronze.png?v=60";
}

buildMorning3dSlotHtml58 = function (rank, st, isNew) {
  const isFirst = rank === 1;
  const rankTitle = rank === 1 ? "1. İLK VEREN" : (rank === 2 ? "2. İLK VEREN" : "3. İLK VEREN");
  return `<div class="tv-mp-trophy-stage-59 is-60 is-rank-${rank} ${isNew ? "is-live-enter" : ""}" data-morn-rank="${rank}" data-morn-id="${esc(st.id)}">
    ${isFirst ? `<div class="tv-mp-dawn-rays-59 is-60" aria-hidden="true"></div>` : ""}
    <div class="tv-mp-emblem-head is-60">
      ${isFirst ? `<img src="tv-assets/tv-3d-crown-flame.png?v=60" alt="" class="tv-mp-crown-59 is-60" />` : ""}
      <div class="tv-mp-ring-59 is-60 is-rank-${rank}">
        <div class="tv-mp-av-59 is-60">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
        <img src="${getMorningWreathAsset60(rank)}" alt="" class="tv-mp-wreath-59 is-60" />
        <img src="${getMorningMedalAsset58(rank)}" alt="" class="tv-mp-medal-pin-59 is-60" />
      </div>
    </div>
    <div class="tv-mp-plaque-59 is-60 is-rank-${rank}">
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <div class="tv-mp-rank-tag-59 is-60">${rankTitle}</div>
      <div class="tv-mp-name-59 is-60">${esc(st.name)}</div>
      <div class="tv-mp-sub-row-59 is-60">
        <span class="tv-mp-grp-59">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</span>
        <span class="tv-mp-time-59 is-60">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
      </div>
    </div>
    <div class="tv-mp-pedestal-base-59 is-60">
      <img src="${getMorningPedestalAsset58(rank)}" alt="" class="tv-mp-pedestal-59 is-60" />
    </div>
  </div>`;
};

// --- 2) FOTO 2 UPGRADE: DUEL SKORBORD LASER ARC TIPS + LIVING REACTOR TUBES + KPI MOTION ---
buildDuelArcSvg56 = function (pct, gradId, c1, c2, lbl, isPrev) {
  const R = 74;
  const circ = 2 * Math.PI * R;
  const arcLen = circ * (240 / 360);
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const fillLen = arcLen * (clamped / 100);
  const angDeg = 150 + (clamped / 100) * 240;
  const rad = angDeg * (Math.PI / 180);
  const tipX = (92 + R * Math.cos(rad)).toFixed(1);
  const tipY = (94 + R * Math.sin(rad)).toFixed(1);
  const showTip = clamped > 0;
  return `<div class="tv-arc-col is-60 ${isPrev ? "is-prev" : ""}">
    <svg class="tv-arc-svg" viewBox="0 0 184 166">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <circle cx="92" cy="94" r="${R}" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${arcLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(150 92 94)" />
      <circle cx="92" cy="94" r="${R}" fill="none" stroke="url(#${gradId})" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${fillLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(150 92 94)"
        style="filter:drop-shadow(0 0 10px ${c2});" />
      ${showTip ? `
        <circle cx="${tipX}" cy="${tipY}" r="11.5" fill="${c1}" opacity="0.42" class="tv-gyro-tip-halo" />
        <circle cx="${tipX}" cy="${tipY}" r="5.5" fill="#ffffff" style="filter:drop-shadow(0 0 9px ${c1});" />
      ` : ""}
    </svg>
    <div class="tv-arc-center">
      <span class="tv-arc-lbl">${esc(lbl)}</span>
      <span class="tv-arc-val" data-countup-num="${clamped}" data-countup-prefix="%" data-countup-dec="${String(pct).includes(".") ? 1 : 0}">%${pct}</span>
    </div>
  </div>`;
};

const _origRenderArena60 = renderWeeklyArenaSlide56;
renderWeeklyArenaSlide56 = function (an) {
  const out = _origRenderArena60(an);
  if (out && out.html) {
    // Wrap VS shield with electric pulse glow + add metallic sheen to delta hex + flame/rocket live wrappers
    out.html = out.html
      .replace(
        '<img src="tv-assets/tv-3d-vs-shield.png?v=58" alt="VS" class="tv-3d-vs-img" />',
        '<div class="tv-vs-wrap-60"><span class="tv-vs-aura-60"></span><img src="tv-assets/tv-3d-vs-shield.png?v=60" alt="VS" class="tv-3d-vs-img is-60" /></div>'
      )
      .replace(
        '<div class="tv-duel-delta-hex ',
        '<div class="tv-duel-delta-hex is-60 '
      )
      .replace(
        '<div class="tv-arena-kpi-ico is-3d"><img src="tv-assets/tv-3d-flame-ico.png?v=58" alt="" /></div>',
        '<div class="tv-arena-kpi-ico is-3d is-flame-live-60"><img src="tv-assets/tv-3d-flame-ico.png?v=60" alt="" /></div>'
      )
      .replace(
        '<div class="tv-arena-kpi-ico is-3d"><img src="tv-assets/tv-3d-rocket-ico.png?v=58" alt="" /></div>',
        '<div class="tv-arena-kpi-ico is-3d is-rocket-live-60"><span class="tv-rocket-exhaust-60"></span><img src="tv-assets/tv-3d-rocket-ico.png?v=60" alt="" /></div>'
      );
  }
  return out;
};

// --- 3) FOTO 3 UPGRADE: AYIN ÖZETİ — CONFIGURABLE MIDDLE PANEL (SPOTLIGHT / 3D PODIUM / AUTO) + LIVING GALA ---
function resolveEffectiveMonthlyStarStyle60(cycleTick = 0) {
  const pref = tvConfig.monthlyStarStyle || "spotlight";
  if (pref === "podium") return "podium";
  if (pref === "auto") return ((cycleTick + tvTourCount) % 2 === 0) ? "spotlight" : "podium";
  return "spotlight";
}

buildSifirTrioHtml56 = function (list, offset, styleOverride) {
  if (!list.length) {
    return `<div style="font-size:24px;font-weight:800;color:#94a3b8;">Sıfır Zayiat listesi hazırlanıyor...</div>`;
  }
  const effStyle = styleOverride || resolveEffectiveMonthlyStarStyle60(tvMonthlyStarTick56 || 0);
  const n = list.length;
  const pick = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const absIdx = (offset + i) % n;
    pick.push({ rank: absIdx + 1, st: list[absIdx] });
  }
  const visual = pick.length === 3 ? [pick[1], pick[0], pick[2]] : pick;

  return visual.map((item, vi) => {
    const isCenter = (pick.length === 3 && vi === 1) || (pick.length === 1);
    const tierCls = isCenter ? "is-center is-tier-1" : (vi === 0 ? "is-tier-2" : "is-tier-3");
    const wreathAsset = isCenter
      ? "tv-assets/tv-frame-gold.png?v=60"
      : (vi === 0 ? "tv-assets/tv-frame-silver.png?v=60" : "tv-assets/tv-frame-bronze.png?v=60");
    const podAsset = isCenter
      ? "tv-assets/tv-3d-podium-gold.png?v=60"
      : (vi === 0 ? "tv-assets/tv-3d-podium-silver.png?v=60" : "tv-assets/tv-3d-podium-bronze.png?v=60");

    if (effStyle === "podium") {
      return `<div class="tv-m-star-item is-60 is-style-podium ${tierCls}" style="--popd:${vi * 90}ms;">
        ${isCenter ? `<img src="tv-assets/tv-3d-crown-flame.png?v=60" alt="" class="tv-m-star-crown-60" />` : ""}
        <div class="tv-m-star-wreath is-60-pod">
          <div class="tv-m-star-av">
            ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="font-size:${isCenter ? 42 : 34}px;">${esc(getInitials(item.st.name))}</div>`}
          </div>
          <img src="${wreathAsset}" alt="" class="tv-gold-frame-img" />
          <span class="tv-m-star-rk">#${item.rank}</span>
        </div>
        <div class="tv-m-pod60-plaque">
          <div class="tv-m-star-nm">${esc(item.st.name)}</div>
          <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} Gün</div>
        </div>
        <div class="tv-m-pod60-base-wrap">
          <span class="tv-m-pod60-shadow"></span>
          <img src="${podAsset}" alt="" class="tv-m-pod60-img" />
        </div>
      </div>`;
    }

    // Default: "spotlight" (✨ Sahne Işığı • Ferah Gala)
    return `<div class="tv-m-star-item is-60 is-style-spotlight ${tierCls}" style="--popd:${vi * 90}ms;">
      ${isCenter ? `<img src="tv-assets/tv-3d-crown-flame.png?v=60" alt="" class="tv-m-star-crown-60" />` : ""}
      <div class="tv-m-star-wreath is-60-spot">
        <span class="tv-m-spot-aura"></span>
        <div class="tv-m-star-av">
          ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="font-size:${isCenter ? 46 : 36}px;">${esc(getInitials(item.st.name))}</div>`}
        </div>
        <img src="${wreathAsset}" alt="" class="tv-gold-frame-img" />
        <span class="tv-m-star-rk">#${item.rank}</span>
      </div>
      <div class="tv-m-star-nm">${esc(item.st.name)}</div>
      <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} Gün</div>
      <div class="tv-m-spot-floor" aria-hidden="true"></div>
    </div>`;
  }).join("");
};

startMonthlySifirRotation56 = function () {
  clearInterval(tvMonthlyStarTimer56);
  if (!tvLastMonthlySifir56 || !tvLastMonthlySifir56.length || tvPaused) return;
  const n = tvLastMonthlySifir56.length;
  const shouldRotate = n > 3 || tvConfig.monthlyStarStyle === "auto";
  if (!shouldRotate) return;
  tvMonthlyStarTick56 = 0;
  tvMonthlyStarTimer56 = setInterval(() => {
    const box = $("tvMonthlySifirTrio");
    const cnt = $("tvMonthlySifirPage");
    if (!box) { clearInterval(tvMonthlyStarTimer56); return; }
    const pages = Math.max(1, Math.ceil(n / 3));
    tvMonthlyStarTick56++;
    const pageIdx = tvMonthlyStarTick56 % pages;
    const offset = pageIdx * 3;
    const effStyle = resolveEffectiveMonthlyStarStyle60(tvMonthlyStarTick56);
    box.classList.add("is-fading");
    setTimeout(() => {
      if ($("tvMonthlySifirTrio")) {
        $("tvMonthlySifirTrio").setAttribute("data-mstar-style", effStyle);
        $("tvMonthlySifirTrio").innerHTML = buildSifirTrioHtml56(tvLastMonthlySifir56, offset, effStyle);
        $("tvMonthlySifirTrio").classList.remove("is-fading");
      }
      if (cnt) {
        const styleTag = tvConfig.monthlyStarStyle === "auto" ? (effStyle === "podium" ? " • 🏛️ Podyum" : " • ✨ Sahne") : "";
        cnt.innerHTML = `${n} Talebe • Sıfır Zayiat${pages > 1 ? ` (${pageIdx + 1}/${pages})` : ""}${styleTag}${buildMonthlyDotsHtml57(pageIdx, pages)}`;
      }
    }, 240);
  }, 5000);
};

renderMonthlyRecapSlide56 = function (an) {
  const mr = computeMonthlyRecap56(an);
  tvLastMonthlySifir56 = mr.sifirList;
  const nSifir = mr.sifirList.length;
  const pages = Math.max(1, Math.ceil(nSifir / 3));
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const durMs = nSifir > 3 ? Math.max(baseDur, Math.min(35000, pages * 5000)) : Math.max(baseDur, 18000);
  const topStudent = mr.sifirList[0] || null;
  const effStyle = resolveEffectiveMonthlyStarStyle60(0);
  const champPct = mr.champGroup ? mr.champGroup.pct : 0;

  return {
    totalPages: 1, durMs, slideMode: "stars", confetti: true, redzone: false, stinger: "AYIN ÖZETİ • 3D GALA",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">🏆</span><span>AYIN ÖZETİ • ${esc(mr.pmName)} REKORLARI</span></div>
        <span class="tv-slide-pill">🗓️ Ayın İlk 7 Günü • Özel Gala Yayını</span>
      </div>

      <div class="tv-month-grid is-59 is-60">
        <div class="tv-m-card tv-m-hero is-59 is-60 tv-stagger" style="--d:0ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div class="tv-m-spot-beam" aria-hidden="true"></div>
          <div class="tv-m-hero-head">
            <div class="tv-m-kicker">🏆 AYIN ŞAMPİYON GRUBU</div>
            <div class="tv-m-grp-big">${mr.champGroup ? esc(mr.champGroup.title) : "Hazırlanıyor"}</div>
          </div>
          <div class="tv-m-trophy-stage-59 is-60">
            <div class="tv-m-rays"></div>
            <div class="tv-m-holo-ring is-60"></div>
            <span class="tv-m-sparkle s1">✦</span><span class="tv-m-sparkle s2">✧</span><span class="tv-m-sparkle s3">✦</span>
            <img src="tv-assets/tv-3d-trophy-podium.png?v=60" alt="" class="tv-m-trophy-img is-59 is-60" />
            <div class="tv-m-trophy-shadow-60" aria-hidden="true"></div>
            <img src="tv-assets/tv-3d-podium-gold.png?v=60" alt="" class="tv-m-trophy-base-59 is-60" />
          </div>
          <div class="tv-m-hero-stats">
            <div class="tv-m-pct-big" data-countup-num="${champPct}" data-countup-prefix="%" data-countup-dec="0">%${champPct}</div>
            <div class="tv-m-delta-pill">${mr.champGroup ? (mr.champGroup.delta >= 0 ? `+${mr.champGroup.delta}% Rekor Artış` : `${mr.champGroup.delta}% Değişim`) : "Aylık Şampiyon"}</div>
            <div class="tv-m-hero-foot">${mr.champGroup ? `${mr.champGroup.activeDays} Gün Aktif • Hocası: ${esc(mr.champGroup.leader)}` : "Veriler ay sonunda otomatik hesaplanır"}</div>
          </div>
        </div>

        <div class="tv-m-card tv-m-sifir is-59 is-60 tv-stagger" style="--d:110ms;">
          <div class="tv-m-spot-beam" aria-hidden="true"></div>
          <div class="tv-m-sifir-head-60">
            <div class="tv-m-kicker">🌟 AYIN SIFIR ZAYİAT YILDIZLARI</div>
            <div class="tv-m-sub">Ay Boyunca Hiç Kaçırmayanlar (0 Vermedi)</div>
          </div>
          <div id="tvMonthlySifirTrio" class="tv-m-sifir-trio is-59 is-60" data-mstar-style="${effStyle}">${buildSifirTrioHtml56(mr.sifirList, 0, effStyle)}</div>
          <span id="tvMonthlySifirPage" class="tv-m-sifir-pill">${nSifir} Talebe • Sıfır Zayiat${pages > 1 ? ` (1/${pages})` : ""}${buildMonthlyDotsHtml57(0, pages)}</span>
        </div>

        <div class="tv-m-card tv-m-total is-59 is-60 tv-stagger" style="--d:190ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div>
            <div class="tv-m-kicker">📖 AYLIK TOPLAM DERS VEREN</div>
            <div class="tv-m-sub">Ay Boyunca Kaydedilen Dersler</div>
          </div>
          <div class="tv-m-book-wrap is-59 is-60">
            <div class="tv-m-book-orbit-outer"><i class="tv-orbit-dot"></i></div>
            <div class="tv-m-book-orbit-inner"><i class="tv-orbit-dot"></i></div>
            <div class="tv-m-book-glow"></div>
            <img src="tv-assets/tv-3d-book-emblem.png?v=60" alt="" class="tv-m-book-img is-59 is-60" />
          </div>
          <div class="tv-m-giant-num is-59 is-60" data-countup-num="${mr.totalVerdi}" data-countup-prefix="" data-countup-dec="0" data-countup-locale="1">${mr.totalVerdi.toLocaleString("tr-TR")}</div>
          <div class="tv-m-total-bar-59"><i style="width:${Math.max(12, Math.min(100, mr.overallPct))}%;"></i></div>
          <div class="tv-m-sub-pills">
            <span class="tv-m-sub-pill">%${mr.overallPct} Genel Başarı</span>
            <span class="tv-m-sub-pill is-gold">${mr.totalActiveDays} Ders Günü</span>
          </div>
        </div>

        <div class="tv-m-card tv-m-bottom is-59 is-60 tv-stagger" style="--d:270ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d is-medal-live-60"><img src="tv-assets/tv-3d-sun-medal.png?v=60" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">AYIN SIFIR ZAYİAT BİRİNCİSİ</div>
              <div class="tv-m-bot-val">${topStudent ? esc(topStudent.name) : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${topStudent ? `${esc(topStudent.groupTitle)} • ${topStudent.v} Gün Kesintisiz (%100)` : "0 Vermedi • %80+ Katılım"}</div>
            </div>
          </div>
          <div class="tv-m-bot-div"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d is-rocket-live-60"><span class="tv-rocket-exhaust-60"></span><img src="tv-assets/tv-3d-rocket-ico.png?v=60" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">EN ÇOK YÜKSELEN GRUP</div>
              <div class="tv-m-bot-val">${mr.riserGroup ? `${esc(mr.riserGroup.title)} (${mr.riserGroup.delta >= 0 ? "+" : ""}${mr.riserGroup.delta}%)` : "Hazırlanıyor"}</div>
              <div class="tv-m-bot-sub">${mr.riserGroup ? `%${mr.riserGroup.p2Pct} → %${mr.riserGroup.pct} • ${esc(mr.riserGroup.neviLabel)}` : "Aylık gelişim karşılaştırması"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// --- 4) SMOOTH COUNT-UP ENGINE ON SLIDE COMMIT (ARENA + MONTHLY GALA) ---
function runStageCountUps60() {
  if (tvConfig.animMode === "sabit") return;
  const els = Array.from(document.querySelectorAll("[data-countup-num]"));
  if (!els.length) return;
  const start = performance.now();
  const dur = 950;
  const items = els.map(el => ({
    el,
    target: Number(el.getAttribute("data-countup-num")) || 0,
    prefix: el.getAttribute("data-countup-prefix") || "",
    dec: Number(el.getAttribute("data-countup-dec")) || 0,
    useLocale: el.getAttribute("data-countup-locale") === "1"
  }));
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const ease = 1 - Math.pow(1 - t, 3);
    items.forEach(it => {
      if (!document.body.contains(it.el)) return;
      const val = it.target * ease;
      const fmt = it.dec > 0
        ? val.toFixed(it.dec)
        : (it.useLocale ? Math.round(val).toLocaleString("tr-TR") : String(Math.round(val)));
      it.el.textContent = it.prefix + fmt;
    });
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const _origShowSlide60 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const res = _origShowSlide60(resetSub, useStinger);
  const delay = (!useStinger || tvConfig.animMode === "sabit") ? 40 : 340;
  setTimeout(runStageCountUps60, delay);
  return res;
};

// --- 5) 60FPS EXTRA LIVING STAGE PARTICLES FOR ARENA & MONTHLY GALA ---
const stageDust60 = Array.from({ length: 44 }, (_, i) => ({
  x: Math.random() * 1920,
  y: 160 + Math.random() * 880,
  r: 1.6 + Math.random() * 3.4,
  vy: -(0.35 + Math.random() * 0.85),
  vx: (Math.random() - 0.5) * 0.45,
  phase: Math.random() * 6.28,
  isEmber: i < 20
}));

function startExtraStageFx60() {
  return; // v=ist98 TV Bro GPU optimization: disabled redundant 3rd rAF loop
  const cv = $("tvSpecialFxCanvas58");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  let _lastEx73 = 0;
  const loop60 = (now) => {
    requestAnimationFrame(loop60);
    if ((now || 0) - _lastEx73 < 55) return;
    _lastEx73 = now || 0;
    if (tvConfig.animMode === "sabit") return;
    const skey = document.body.getAttribute("data-slide-key") || "";
    if (skey !== "weekly_arena" && skey !== "monthly_recap") return;
    for (const p of stageDust60) {
      p.phase += 0.032;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.5;
      if (p.y < 140) {
        p.y = 1010;
        p.x = (skey === "weekly_arena" && p.isEmber) ? (60 + Math.random() * 360) : (60 + Math.random() * 1800);
      }
      const al = 0.25 + 0.55 * Math.abs(Math.sin(p.phase));
      ctx.save();
      ctx.globalAlpha = al;
      const col = (skey === "weekly_arena" && p.isEmber) ? "#fb923c" : "#fde047";
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };
  requestAnimationFrame(loop60);
}
if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", startExtraStageFx60);
else startExtraStageFx60();

// --- 6) DEMO BAR: MONTHLY MIDDLE STYLE SWITCHER ---
if (IS_DEMO_MODE) {
  $("demoMonthlyStyleSel")?.addEventListener("change", (e) => {
    tvConfig.monthlyStarStyle = e.target.value || "spotlight";
    tvDemoForceMonthly56 = true;
    $("demoMonthlyBtn")?.classList.add("is-on");
    demoJumpToSlide51("monthly_recap");
  });
}


// ============================================================================
// v=ist61 DERS DEVAM EDİYOR: 9. TEMA (AYASOFYA SANTRİ • MİSAFİR ÖZEL) + 60FPS PER-CHARACTER LIVE VFX
// ============================================================================
const ALL_DERS_THEMES_61 = DERS_THEMES_58.concat(["santri"]);

DERS_THEME_META_58.santri = {
  label: "🕌 AYASOFYA • MİSAFİR & İLİM SAATİ",
  motto: "Medresemize hoş geldiniz • Hafızlarımız huzur ve edeple Kur'an dersine devam ediyor",
  pMode: "santri",
  c1: "#fde047",
  c2: "#38bdf8"
};

// Allow "santri" to be preserved in normalizeTvConfig (while daily "rotate" remains strictly the 8 anime themes!)
const _origNormalizeTvConfig61 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormalizeTvConfig61(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const dtRaw = String(meta.ders_theme || "rotate").trim().toLowerCase();
  if (dtRaw === "santri") out.dersTheme = "santri";
  return out;
};

// Smart Guest-Mode Resolver:
// - When Misafir Modu (guestMode) is ON -> automatically shows "santri" (Ayasofya Donghua)!
// - When Misafir Modu is OFF -> "rotate" cycles ONLY the 8 daily anime themes; "santri" only appears if explicitly chosen!
resolveCurrentDersTheme58 = function () {
  const pref = IS_DEMO_MODE ? tvDemoDersTheme58 : (tvConfig.dersTheme || "rotate");
  if (tvConfig.guestMode) {
    if (!IS_DEMO_MODE || pref === "rotate" || pref === "santri") return "santri";
  }
  if (pref !== "rotate" && ALL_DERS_THEMES_61.includes(pref)) return pref;
  const rotMs = (IS_DEMO_MODE ? 14 : (tvConfig.dersRotSec || 45)) * 1000;
  const now = Date.now();
  if (!tvLastDersRotMs58) tvLastDersRotMs58 = now;
  if (now - tvLastDersRotMs58 >= rotMs) {
    tvActiveDersThemeIdx58 = (tvActiveDersThemeIdx58 + 1) % DERS_THEMES_58.length;
    tvLastDersRotMs58 = now;
  }
  return DERS_THEMES_58[tvActiveDersThemeIdx58 % DERS_THEMES_58.length];
};

// Keep siren pill text synced whenever theme changes (including Misafir Modu live toggle!)
const _origTickDers61 = tickDersStageInPlace58;
tickDersStageInPlace58 = function () {
  _origTickDers61();
  if (!$("tvDersStageRoot58")) return;
  const thKey = document.body.getAttribute("data-ders-theme") || "cyber";
  if ($("tvDersSirenTxt61")) {
    $("tvDersSirenTxt61").textContent = thKey === "santri"
      ? "🕌 DERS VAKTİ • MEDRESEMİZE HOŞ GELDİNİZ"
      : "🚨 DERS VAKTİ • LÜTFEN SESSİZLİĞİ KORUYALIM";
  }
};

// ============================================================================
// 60FPS PER-CHARACTER LIVE-WALLPAPER VFX ENGINE (ZERO ALLOCATION HOT-LOOP)
// ============================================================================
const vfx61 = {
  lastTheme: "",
  bolts: [],
  nextBoltAt: 0,
  // Pre-allocated pools reused across all 9 themes
  flames: Array.from({ length: 48 }, (_, i) => ({
    side: i < 24 ? 0 : 1,
    x: 0, y: 0, vx: 0, vy: 0, r: 10, life: Math.random(), decay: 0.012, phase: Math.random() * 6.28
  })),
  motes: Array.from({ length: 64 }, (_, i) => ({
    idx: i,
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    r: 1.6 + Math.random() * 4.4,
    vx: (Math.random() - 0.5) * 1.4,
    vy: -(0.6 + Math.random() * 2.1),
    rot: Math.random() * 6.28,
    vrot: (Math.random() - 0.5) * 0.05,
    phase: Math.random() * 6.28
  })),
  pebbles: Array.from({ length: 18 }, (_, i) => ({
    side: i < 9 ? 0 : 1,
    x: (i < 9 ? 420 : 1120) + Math.random() * 420,
    y: 450 + Math.random() * 580,
    w: 5 + Math.random() * 8,
    h: 4 + Math.random() * 6,
    vy: -(0.7 + Math.random() * 1.4),
    rot: Math.random() * 6.28,
    vrot: (Math.random() - 0.5) * 0.06
  }))
};

function spawnVfxBolt61(x1, y1, x2, y2, disp, color, glow, width, lifeMs, now) {
  const pts = subdivideBolt(x1, y1, x2, y2, disp, 4);
  const branch = [];
  if (pts.length > 5) {
    const mid = pts[Math.floor(pts.length * 0.45)];
    branch.push(subdivideBolt(mid.x, mid.y, mid.x + (Math.random() - 0.5) * 190, mid.y + 70 + Math.random() * 120, disp * 0.5, 3));
  }
  vfx61.bolts.push({ pts, branch, color, glow, width, born: now, life: lifeMs });
}

function drawVfxBolts61(ctx, now) {
  if (!vfx61.bolts.length) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = vfx61.bolts.length - 1; i >= 0; i--) {
    const b = vfx61.bolts[i];
    const age = now - b.born;
    if (age >= b.life) { vfx61.bolts.splice(i, 1); continue; }
    const alpha = Math.max(0, 1 - age / b.life);
    const drawLine = (pts, w) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
      ctx.strokeStyle = b.glow;
      ctx.globalAlpha = alpha * 0.48;
      ctx.lineWidth = w * 5.2;
      ctx.stroke();
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = Math.min(1, alpha * 1.05);
      ctx.lineWidth = w;
      ctx.stroke();
    };
    drawLine(b.pts, b.width);
    for (const br of b.branch) drawLine(br, b.width * 0.62);
  }
  ctx.restore();
}

function drawAuraPlume61(ctx, cx, cy, rx, ry, innerCol, midCol, t, seed) {
  const pulse = 1 + Math.sin(t * 0.0055 + seed) * 0.11 + Math.sin(t * 0.013 + seed * 2) * 0.05;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx * pulse);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.45, midCol);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSunbeam61(ctx, topX, topW, botX, botW, alpha, rgbStr) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const g = ctx.createLinearGradient(topX, 0, botX, 1020);
  g.addColorStop(0, `rgba(${rgbStr}, ${alpha.toFixed(3)})`);
  g.addColorStop(0.58, `rgba(${rgbStr}, ${(alpha * 0.42).toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgbStr}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(topX - topW * 0.5, 0);
  ctx.lineTo(topX + topW * 0.5, 0);
  ctx.lineTo(botX + botW * 0.5, 1080);
  ctx.lineTo(botX - botW * 0.5, 1080);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSnowCrystal61(ctx, x, y, r, rot, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
  ctx.lineWidth = 1.6;
  for (let a = 0; a < 3; a++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function resetFlameRibbon61(f, xCenter, spreadX, yBase) {
  f.x = xCenter + (Math.random() - 0.5) * spreadX;
  f.y = yBase + Math.random() * 140;
  f.vx = (Math.random() - 0.5) * 1.1;
  f.vy = -(2.4 + Math.random() * 3.8);
  f.r = 16 + Math.random() * 28;
  f.life = 1.0;
  f.decay = 0.015 + Math.random() * 0.015;
  f.phase = Math.random() * 6.28;
}

function renderDersVfx61(ctx, now) {
  const th = document.body.getAttribute("data-ders-theme") || "cyber";
  if (vfx61.lastTheme !== th) {
    vfx61.lastTheme = th;
    vfx61.bolts = [];
    vfx61.nextBoltAt = now + 180;
    vfx61.flames.forEach(f => { f.life = 0; });
  }

  // 1) 🕌 SANTRI / MİSAFİR (AYASOFYA GOLDEN SUNBEAMS + NUR SHIMMER AROUND MUSHAFS)
  if (th === "santri") {
    const sway = Math.sin(now * 0.0007) * 55;
    drawSunbeam61(ctx, 180 + sway * 0.4, 210, 560 + sway, 460, 0.14, "254, 240, 138");
    drawSunbeam61(ctx, 480 + sway * 0.3, 170, 960 + sway * 0.7, 390, 0.10, "253, 224, 71");
    drawSunbeam61(ctx, 1680 - sway * 0.4, 180, 1340 - sway * 0.8, 360, 0.09, "251, 191, 36");

    // Soft sacred Nur halos pulsing gently over the three Al-Qur'an mushafs
    drawAuraPlume61(ctx, 435, 730, 145, 165, "rgba(255, 251, 235, 0.16)", "rgba(253, 224, 71, 0.06)", now, 0);
    drawAuraPlume61(ctx, 960, 715, 170, 195, "rgba(255, 251, 235, 0.20)", "rgba(253, 224, 71, 0.08)", now, 1.8);
    drawAuraPlume61(ctx, 1485, 730, 145, 165, "rgba(255, 251, 235, 0.16)", "rgba(253, 224, 71, 0.06)", now, 3.6);

    for (const p of vfx61.motes) {
      p.phase += 0.024;
      p.y += p.vy * 0.52;
      p.x += Math.sin(p.phase) * 0.45;
      if (p.y < 105) { p.y = 1040; p.x = 120 + Math.random() * 1680; }
      const al = 0.24 + 0.58 * Math.abs(Math.sin(p.phase));
      ctx.save();
      ctx.fillStyle = p.idx % 4 === 0 ? `rgba(255, 251, 235, ${al.toFixed(2)})` : `rgba(253, 224, 71, ${al.toFixed(2)})`;
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // 2) ⚡ GOKU & VEGETA BLUE (SURGING BLUE KI AURAS + CRACKLING KI LIGHTNING + FLOATING ROCKS)
  if (th === "goku") {
    // Surging twin Super Saiyan Blue Ki auras behind Goku (left) & Vegeta (right)
    drawAuraPlume61(ctx, 625, 570, 310, 440, "rgba(186, 230, 253, 0.34)", "rgba(14, 165, 233, 0.18)", now, 0);
    drawAuraPlume61(ctx, 1335, 560, 300, 430, "rgba(186, 230, 253, 0.34)", "rgba(2, 132, 199, 0.18)", now, 2.1);

    // Rising translucent cyan Ki flame tongues around both warriors
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const f of vfx61.flames) {
      if (f.life <= 0) resetFlameRibbon61(f, f.side === 0 ? 625 : 1335, 310, 820);
      f.phase += 0.08;
      f.y += f.vy * 1.35;
      f.x += Math.sin(f.phase) * 1.8;
      f.life -= f.decay;
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * 1.45);
      g.addColorStop(0, `rgba(224, 242, 254, ${(f.life * 0.42).toFixed(2)})`);
      g.addColorStop(0.45, `rgba(56, 189, 248, ${(f.life * 0.28).toFixed(2)})`);
      g.addColorStop(1, "rgba(2, 132, 199, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.r * 0.72, f.r * 1.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Anti-gravity levitating pebbles driven by Ki pressure
    ctx.save();
    for (const rk of vfx61.pebbles) {
      rk.y += rk.vy;
      rk.rot += rk.vrot;
      if (rk.y < 180) { rk.y = 920 + Math.random() * 120; rk.x = (rk.side === 0 ? 410 : 1120) + Math.random() * 440; }
      ctx.save();
      ctx.translate(rk.x, rk.y);
      ctx.rotate(rk.rot);
      ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
      ctx.lineWidth = 1.2;
      ctx.fillRect(-rk.w / 2, -rk.h / 2, rk.w, rk.h);
      ctx.strokeRect(-rk.w / 2, -rk.h / 2, rk.w, rk.h);
      ctx.restore();
    }
    ctx.restore();

    // Crackling Super Saiyan Blue lightning arcs around Goku & Vegeta
    if (now > vfx61.nextBoltAt) {
      const cx = Math.random() < 0.5 ? 625 : 1335;
      const sx = cx + (Math.random() - 0.5) * 320, sy = 210 + Math.random() * 240;
      const ex = cx + (Math.random() - 0.5) * 360, ey = sy + 180 + Math.random() * 260;
      spawnVfxBolt61(sx, sy, ex, ey, 58, "#e0f2fe", "#38bdf8", 2.3, 190 + Math.random() * 120, now);
      vfx61.nextBoltAt = now + 220 + Math.random() * 340;
    }
    drawVfxBolts61(ctx, now);

    // Rising high-energy cyan & white Ki sparks
    for (const p of vfx61.motes) {
      p.phase += 0.06;
      p.y += p.vy * 1.75;
      p.x += Math.sin(p.phase) * 1.1;
      if (p.y < 100) { p.y = 1040; p.x = (p.idx % 2 === 0 ? 625 : 1335) + (Math.random() - 0.5) * 520; }
      ctx.save();
      ctx.fillStyle = p.idx % 3 === 0 ? "#ffffff" : "#38bdf8";
      ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(p.phase));
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // 3) 🦊 NARUTO & SASUKE (KURAMA ORANGE FLAME AURA LEFT + PURPLE CHIDORI LIGHTNING RIGHT)
  if (th === "naruto") {
    drawAuraPlume61(ctx, 430, 560, 310, 420, "rgba(254, 240, 138, 0.30)", "rgba(249, 115, 22, 0.18)", now, 0);
    drawAuraPlume61(ctx, 1460, 550, 290, 390, "rgba(233, 213, 255, 0.28)", "rgba(168, 85, 247, 0.16)", now, 1.7);

    // Left: Kurama fiery chakra tongues
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const f of vfx61.flames) {
      if (f.side !== 0) continue;
      if (f.life <= 0) resetFlameRibbon61(f, 430, 360, 840);
      f.phase += 0.07; f.y += f.vy * 1.25; f.x += Math.sin(f.phase) * 1.6; f.life -= f.decay;
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * 1.5);
      g.addColorStop(0, `rgba(255, 251, 235, ${(f.life * 0.38).toFixed(2)})`);
      g.addColorStop(0.4, `rgba(249, 115, 22, ${(f.life * 0.30).toFixed(2)})`);
      g.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.r * 0.8, f.r * 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Right: Crackling purple Chidori bolts
    if (now > vfx61.nextBoltAt) {
      const sx = 1430 + (Math.random() - 0.5) * 120, sy = 500 + (Math.random() - 0.5) * 100;
      const ang = Math.random() * Math.PI * 2;
      const dist = 170 + Math.random() * 210;
      spawnVfxBolt61(sx, sy, sx + Math.cos(ang) * dist, sy + Math.sin(ang) * dist, 52, "#f3e8ff", "#a855f7", 2.4, 175 + Math.random() * 110, now);
      vfx61.nextBoltAt = now + 180 + Math.random() * 280;
    }
    drawVfxBolts61(ctx, now);

    for (const p of vfx61.motes) {
      p.phase += 0.05; p.y += p.vy * 1.3; p.x += Math.sin(p.phase) * 1.1;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const isLeft = p.x < 960;
      const col = isLeft ? "#fb923c" : "#c084fc";
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(p.phase));
      ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 4) ⚔️ TANJIRO & ZENITSU (HINOKAMI FIRE DRAGON LEFT + THUNDER BREATHING LIGHTNING RIGHT)
  if (th === "tanjiro") {
    drawAuraPlume61(ctx, 410, 560, 330, 380, "rgba(254, 215, 170, 0.30)", "rgba(239, 68, 68, 0.18)", now, 0);
    drawAuraPlume61(ctx, 1470, 560, 300, 360, "rgba(254, 249, 195, 0.30)", "rgba(234, 179, 8, 0.16)", now, 2.3);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const f of vfx61.flames) {
      if (f.side !== 0) continue;
      if (f.life <= 0) resetFlameRibbon61(f, 380, 420, 820);
      f.phase += 0.08; f.y += f.vy * 1.25; f.x += Math.cos(f.phase) * 2.4; f.life -= f.decay;
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * 1.5);
      g.addColorStop(0, `rgba(254, 240, 138, ${(f.life * 0.42).toFixed(2)})`);
      g.addColorStop(0.42, `rgba(239, 68, 68, ${(f.life * 0.30).toFixed(2)})`);
      g.addColorStop(1, "rgba(185, 28, 28, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (now > vfx61.nextBoltAt) {
      const sx = 1240 + Math.random() * 520, sy = 220 + Math.random() * 200;
      const ex = 1180 + Math.random() * 620, ey = sy + 240 + Math.random() * 240;
      spawnVfxBolt61(sx, sy, ex, ey, 64, "#fef9c3", "#facc15", 2.6, 170 + Math.random() * 100, now);
      vfx61.nextBoltAt = now + 170 + Math.random() * 260;
    }
    drawVfxBolts61(ctx, now);

    for (const p of vfx61.motes) {
      p.phase += 0.055; p.y += p.vy * 1.45; p.x += (p.x < 960 ? 0.7 : -0.7) + Math.sin(p.phase) * 1.2;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const col = p.x < 960 ? "#f97316" : "#fde047";
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.42 + 0.52 * Math.abs(Math.sin(p.phase));
      ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 5) 🔥 NATSU & GRAY (FIRE DRAGON FLAMES LEFT + GLITTERING ICE CRYSTALS & FROST RIGHT)
  if (th === "natsu") {
    drawAuraPlume61(ctx, 430, 560, 330, 410, "rgba(254, 240, 138, 0.30)", "rgba(249, 115, 22, 0.18)", now, 0);
    drawAuraPlume61(ctx, 1480, 560, 320, 400, "rgba(224, 242, 254, 0.28)", "rgba(56, 189, 248, 0.16)", now, 1.5);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const f of vfx61.flames) {
      if (f.side !== 0) continue;
      if (f.life <= 0) resetFlameRibbon61(f, 410, 400, 840);
      f.phase += 0.075; f.y += f.vy * 1.3; f.x += Math.sin(f.phase) * 1.9; f.life -= f.decay;
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * 1.45);
      g.addColorStop(0, `rgba(255, 247, 237, ${(f.life * 0.36).toFixed(2)})`);
      g.addColorStop(0.45, `rgba(251, 146, 60, ${(f.life * 0.28).toFixed(2)})`);
      g.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * 0.78, f.r * 1.65, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    for (const p of vfx61.motes) {
      p.phase += 0.04; p.rot += p.vrot;
      if (p.idx < 32) {
        // Left side hot rising embers
        p.y += p.vy * 1.35; p.x += Math.sin(p.phase) * 1.1;
        if (p.y < 110 || p.x > 960) { p.y = 1040; p.x = 60 + Math.random() * 820; }
        ctx.save(); ctx.fillStyle = "#fb923c"; ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(p.phase));
        ctx.shadowColor = "#f97316"; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else {
        // Right side drifting rotating 6-point ice crystals!
        p.y += Math.abs(p.vy) * 0.55; p.x -= 0.7 + Math.sin(p.phase) * 0.5;
        if (p.y > 1050 || p.x < 980) { p.y = 110 + Math.random() * 140; p.x = 1120 + Math.random() * 780; }
        drawSnowCrystal61(ctx, p.x, p.y, 4.5 + p.r * 1.4, p.rot, 0.42 + 0.45 * Math.abs(Math.sin(p.phase)));
      }
    }
    return;
  }

  // 6) 🔮 GOJO & YUJI (ROTATING HOLLOW PURPLE ORB LEFT + CURSED CYAN FLAMES RIGHT)
  if (th === "gojo") {
    const gx = 560, gy = 545;
    drawAuraPlume61(ctx, gx, gy, 240, 240, "rgba(243, 232, 255, 0.42)", "rgba(168, 85, 247, 0.22)", now, 0);
    // Spinning Hollow Purple distortion rings
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.translate(gx, gy);
    ctx.rotate(now * 0.0022);
    ctx.strokeStyle = "rgba(216, 180, 254, 0.65)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([28, 18]);
    ctx.beginPath(); ctx.arc(0, 0, 86 + Math.sin(now * 0.006) * 8, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(-now * 0.0048);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.48)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([18, 22]);
    ctx.beginPath(); ctx.arc(0, 0, 128 + Math.cos(now * 0.005) * 10, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Right: Yuji cyan-teal cursed energy aura + flames
    drawAuraPlume61(ctx, 1380, 560, 290, 380, "rgba(207, 250, 254, 0.30)", "rgba(34, 211, 238, 0.18)", now, 2.2);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const f of vfx61.flames) {
      if (f.side !== 1) continue;
      if (f.life <= 0) resetFlameRibbon61(f, 1380, 320, 760);
      f.phase += 0.075; f.y += f.vy * 1.15; f.x += Math.sin(f.phase) * 1.5; f.life -= f.decay;
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * 1.35);
      g.addColorStop(0, `rgba(207, 250, 254, ${(f.life * 0.36).toFixed(2)})`);
      g.addColorStop(0.45, `rgba(34, 211, 238, ${(f.life * 0.28).toFixed(2)})`);
      g.addColorStop(1, "rgba(8, 145, 178, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * 0.72, f.r * 1.55, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    for (const p of vfx61.motes) {
      p.phase += 0.045; p.y += p.vy * 1.1; p.x += Math.sin(p.phase) * 0.9;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const col = p.x < 960 ? "#c084fc" : "#22d3ee";
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.38 + 0.52 * Math.abs(Math.sin(p.phase));
      ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 7) 🏴‍☠️ LUFFY GEAR 5 & ZORO (WHITE-GOLD STEAM WISPS LEFT + GREEN ENMA CONQUEROR LIGHTNING RIGHT)
  if (th === "luffy") {
    drawAuraPlume61(ctx, 515, 500, 310, 370, "rgba(255, 255, 255, 0.28)", "rgba(254, 240, 138, 0.14)", now, 0);
    drawAuraPlume61(ctx, 1460, 540, 300, 390, "rgba(167, 243, 208, 0.30)", "rgba(16, 185, 129, 0.18)", now, 1.9);

    // Gear 5 drifting glowing cloud wisps around Luffy
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const f of vfx61.flames) {
      if (f.side !== 0) continue;
      if (f.life <= 0) resetFlameRibbon61(f, 515, 360, 740);
      f.phase += 0.045; f.y += f.vy * 0.65; f.x += Math.sin(f.phase) * 1.8; f.life -= f.decay * 0.72;
      const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r * 1.7);
      g.addColorStop(0, `rgba(255, 255, 255, ${(f.life * 0.28).toFixed(2)})`);
      g.addColorStop(0.55, `rgba(254, 249, 195, ${(f.life * 0.14).toFixed(2)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Right: Zoro green Conqueror's Haki lightning flashes
    if (now > vfx61.nextBoltAt) {
      const sx = 1280 + Math.random() * 440, sy = 260 + Math.random() * 240;
      const ex = sx + (Math.random() - 0.5) * 280, ey = sy + 180 + Math.random() * 220;
      spawnVfxBolt61(sx, sy, ex, ey, 54, "#d1fae5", "#10b981", 2.5, 185 + Math.random() * 110, now);
      vfx61.nextBoltAt = now + 210 + Math.random() * 320;
    }
    drawVfxBolts61(ctx, now);

    for (const p of vfx61.motes) {
      p.phase += 0.048; p.y += p.vy * 1.15; p.x += Math.sin(p.phase) * 1.0;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const col = p.x < 960 ? "#fef08a" : "#34d399";
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(p.phase));
      ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 8) 🤖 CYBER HERO (SWEEPING HANGAR SPOTLIGHTS + CHEST ARC-REACTOR HUD RINGS + SCANLINE)
  if (th === "cyber") {
    const sw = Math.sin(now * 0.0009) * 140;
    drawSunbeam61(ctx, 320, 120, 620 + sw, 360, 0.12, "56, 189, 248");
    drawSunbeam61(ctx, 1600, 120, 1300 - sw, 360, 0.12, "56, 189, 248");

    // Rotating holographic cyan HUD rings centered at chest reactor
    const rx = 960, ry = 430;
    drawAuraPlume61(ctx, rx, ry, 180, 180, "rgba(224, 242, 254, 0.30)", "rgba(56, 189, 248, 0.14)", now, 0);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.translate(rx, ry);
    ctx.rotate(now * 0.0009);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.44)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([42, 24, 14, 24]);
    ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(-now * 0.0017);
    ctx.strokeStyle = "rgba(253, 224, 71, 0.36)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([22, 34]);
    ctx.beginPath(); ctx.arc(0, 0, 265, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Smooth horizontal telemetry scan beam
    const scanY = 120 + ((now * 0.14) % 860);
    const sg = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 22);
    sg.addColorStop(0, "rgba(56,189,248,0)");
    sg.addColorStop(0.5, "rgba(56,189,248,0.16)");
    sg.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, scanY - 22, 1920, 44);

    for (const p of vfx61.motes) {
      p.phase += 0.04; p.y += p.vy * 0.9;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const col = p.idx % 3 === 0 ? "#fde047" : "#38bdf8";
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(p.phase));
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 9) 🧽 SPONGEBOB (UNDERWATER SWAYING GOD RAYS + GLOSSY TRANSLUCENT BUBBLES)
  const wv = Math.sin(now * 0.0008) * 90;
  drawSunbeam61(ctx, 420 + wv * 0.3, 180, 320 + wv, 380, 0.13, "186, 230, 253");
  drawSunbeam61(ctx, 980 + wv * 0.2, 220, 960 + wv * 0.7, 440, 0.15, "224, 242, 254");
  drawSunbeam61(ctx, 1520 - wv * 0.3, 190, 1620 - wv, 390, 0.13, "186, 230, 253");

  for (const p of vfx61.motes) {
    if (p.idx >= 44) continue;
    p.phase += 0.032;
    p.y += p.vy * 0.78;
    p.x += Math.sin(p.phase) * 0.95;
    if (p.y < 80) { p.y = 1080; p.x = 60 + Math.random() * 1800; }
    const br = 5 + p.r * 2.4;
    const al = 0.36 + 0.38 * Math.abs(Math.sin(p.phase));
    ctx.save();
    ctx.strokeStyle = `rgba(224, 242, 254, ${al.toFixed(2)})`;
    ctx.fillStyle = `rgba(186, 230, 253, ${(al * 0.18).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(p.x, p.y, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Crisp specular glint inside bubble
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.9, al + 0.25).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(p.x - br * 0.32, p.y - br * 0.32, Math.max(1.4, br * 0.22), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}


// ============================================================================
// v=ist62 PAZAR & RESMİ TATİL GÜNÜ ÖZEL YAYIN MODÜLÜ (OPSİ A + ÜSTTE HADİS + 00:00 GERİ SAYIM)
// ============================================================================
let tvDemoForceHoliday62 = false;
let tvWasHoliday62 = null;

DEFAULT_TV_CONFIG.holidayScreenEnabled = true;
DEFAULT_TV_CONFIG.holidayOverride = null;

const _origNormalizeTvConfig62 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormalizeTvConfig62(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  out.holidayScreenEnabled = meta.holiday_screen_enabled !== false;
  out.holidayOverride = (meta.holiday_override && typeof meta.holiday_override === "object") ? meta.holiday_override : null;
  return out;
};

const _origGetSig62 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return [
    _origGetSig62(),
    tvConfig.holidayScreenEnabled,
    JSON.stringify(tvConfig.holidayOverride || null)
  ].join("|");
};

function isOfficialMadrasahTatil62(iso) {
  if (!Array.isArray(tvHolidays) || !tvHolidays.length) return false;
  const activeHols = tvHolidays.filter(h => h && h.type !== "KONTROL_3AY" && h.start <= iso && iso <= h.end);
  if (!activeHols.length) return false;
  if (activeHols.some(h => !h.groupId || h.groupId === "ALL")) return true;
  if (Array.isArray(tvGroups) && tvGroups.length) {
    return tvGroups.every(g => activeHols.some(h => h.groupId === g.id));
  }
  return false;
}

function isFullDayOffDate62(iso) {
  if (parseISO(iso).getUTCDay() === 0) return true;
  return isOfficialMadrasahTatil62(iso);
}

function fmtHolidayCountdown62(sec) {
  const s = Math.max(0, Math.floor(sec));
  const days = Math.floor(s / 86400);
  const rem = s % 86400;
  const hhmmss = fmtSec(rem);
  return days > 0 ? `${days} Gün ${hhmmss}` : hhmmss;
}

function getActiveHolidayInfo62(bdt) {
  const isSunday = (bdt.dow === 0);
  const isOfficial = !IS_DEMO_MODE && isOfficialMadrasahTatil62(bdt.iso);

  let active = false;
  if (tvDemoForceHoliday62) {
    active = true;
  } else if (!IS_DEMO_MODE) {
    const ov = tvConfig.holidayOverride;
    if (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
      active = true;
    } else if (ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
      active = false;
    } else if (tvConfig.holidayScreenEnabled) {
      active = isSunday || isOfficial;
    }
  }

  // Find next active non-holiday day starting at 00:00 BDT (default Monday 00:00 for Sunday)
  let daysAhead = 1;
  let nextISO = addDaysISO(bdt.iso, 1);
  if (!IS_DEMO_MODE) {
    while (daysAhead < 14 && isFullDayOffDate62(nextISO)) {
      daysAhead++;
      nextISO = addDaysISO(bdt.iso, daysAhead);
    }
  } else if (isSunday) {
    daysAhead = 1;
    nextISO = addDaysISO(bdt.iso, 1);
  }

  const nextDt = parseISO(nextISO);
  const nextDayName = (IS_DEMO_MODE && !isSunday) ? "Pazartesi" : (DAYS_TR[nextDt.getUTCDay()] || "Pazartesi");
  const nextDateLabel = `${nextDt.getUTCDate()} ${MONTHS_TR[nextDt.getUTCMonth()]} ${nextDt.getUTCFullYear()}`;
  const remSec = Math.max(0, daysAhead * 86400 - bdt.secs);
  const pct = Math.max(2, Math.min(100, Math.round((bdt.secs / 86400) * 100)));

  const showSundayTitle = isSunday || (IS_DEMO_MODE && tvDemoForceHoliday62);
  return {
    active,
    isSunday: showSundayTitle,
    isOfficial,
    title: showSundayTitle ? "PAZAR • TATİL GÜNÜ" : "RESMİ TATİL GÜNÜ",
    subtitle: "BUGÜN DERS YOKTUR",
    nextLine: `Yeni Bilgiler ${nextDayName} Günü`,
    countdownText: fmtHolidayCountdown62(remSec),
    pct,
    footNote: showSundayTitle
      ? `Hayırlı Pazarlar • Canlı ders akışı ${nextDayName} günü (${nextDateLabel}) 00:00 itibarıyla yenilenecektir.`
      : `Hayırlı Tatiller • Yeni ders programı ${nextDayName} günü (${nextDateLabel}) 00:00 itibarıyla başlayacaktır.`
  };
}

function renderHolidaySlide62(an) {
  const hi = getActiveHolidayInfo62(an.bdt);
  const had = resolveMonthlyHadithForToday(an.bdt);
  const isImg = Boolean(had && had.text && isTvHadisImage105(had.text));
  const hStyle = typeof resolveEffectiveHadisStyle52 === "function" ? resolveEffectiveHadisStyle52(an.bdt) : "dark";
  const barCls = isImg && hStyle === "ivory" ? "is-pdf-ivory" : "";

  let hadisInnerHtml = "";
  if (isImg) {
    const rawSrc = had.text.slice(4);
    hadisInnerHtml = `
      <div class="tv-hol-hadis-kicker">${esc(had.badge || "۞ HAFTANIN HADİS-İ ŞERİFİ ۞")}</div>
      <div class="tv-hol-hadis-img-wrap">
        <img id="tvHolHadisPdfImg62" crossorigin="anonymous" src="${esc(rawSrc)}" data-raw-src="${esc(rawSrc)}" data-hstyle="${esc(hStyle)}" alt="Haftanın Hadisi" class="tv-hol-hadis-img" />
      </div>`;
  } else {
    hadisInnerHtml = `
      <div class="tv-hol-hadis-kicker">${esc(had.badge || "۞ HAFTANIN HADİS-İ ŞERİFİ ۞")}</div>
      <div class="tv-hol-hadis-ar">${esc((had && had.text) || tvConfig.hadisAr || "")}</div>
      ${tvConfig.hadisTr ? `<div class="tv-hol-hadis-tr">“${esc(tvConfig.hadisTr)}”</div>` : ""}`;
  }

  return {
    totalPages: 1,
    durMs: 20000,
    slideMode: "holiday",
    confetti: false,
    redzone: false,
    stinger: hi.isSunday ? "PAZAR • TATİL GÜNÜ" : "RESMİ TATİL GÜNÜ",
    html: `<div class="tv-slide-wrap">
      <div id="tvHolidayStageRoot62" class="tv-hol-stage-62">
        <div class="tv-hol-hadis-bar ${barCls} tv-stagger" style="--d:0ms;">
          ${hadisInnerHtml}
        </div>

        <div class="tv-hol-card-wrap">
          <div class="tv-hol-card tv-stagger" style="--d:110ms;">
            <div class="tv-mp-sheen" aria-hidden="true"></div>
            <div class="tv-hol-emblem-wrap">
              <div class="tv-hol-emblem-glow"></div>
              <img src="tv-assets/tv-3d-pazar-emblem.png?v=62" alt="" class="tv-hol-emblem-img" />
            </div>

            <div id="tvHolTitle62" class="tv-hol-title">${esc(hi.title)}</div>
            <div class="tv-hol-sub">${esc(hi.subtitle)}</div>
            <div class="tv-hol-orn-divider" aria-hidden="true">❖ ۞ ❖</div>

            <div class="tv-hol-cd-pill">
              <div class="tv-hol-cd-row">
                <div id="tvHolNextLine62" class="tv-hol-next-txt">${esc(hi.nextLine)}</div>
                <div class="tv-hol-cd-right">
                  <span class="tv-hol-cd-lbl">KALAN SÜRE:</span>
                  <span id="tvHolCountdown62" class="tv-hol-cd-val">${esc(hi.countdownText)}</span>
                </div>
              </div>
              <div class="tv-hol-prog-rail">
                <div id="tvHolProgFill62" class="tv-hol-prog-fill" style="width:${hi.pct}%;"></div>
              </div>
            </div>

            <div id="tvHolFootNote62" class="tv-hol-foot-note">${esc(hi.footNote)}</div>
          </div>
        </div>
      </div>
    </div>`
  };
}

function hydrateHolidayHadisPdfImg62() {
  const img = $("tvHolHadisPdfImg62");
  if (!img) return;
  const st = img.getAttribute("data-hstyle");
  const rawSrc = img.getAttribute("data-raw-src");
  if (st === "dark" && rawSrc && typeof applyDarkGlassCanvasToHadisImg52 === "function") {
    applyDarkGlassCanvasToHadisImg52(img, rawSrc);
  }
}

function tickHolidayStageInPlace62() {
  if (!$("tvHolidayStageRoot62")) return;
  const hi = getActiveHolidayInfo62(getBdtNow());
  if ($("tvHolTitle62")) $("tvHolTitle62").textContent = hi.title;
  if ($("tvHolNextLine62")) $("tvHolNextLine62").textContent = hi.nextLine;
  if ($("tvHolCountdown62")) $("tvHolCountdown62").textContent = hi.countdownText;
  if ($("tvHolProgFill62")) $("tvHolProgFill62").style.width = `${hi.pct}%`;
  if ($("tvHolFootNote62")) $("tvHolFootNote62").textContent = hi.footNote;
}

// Opsi A Exclusive Slide Priority:
// On Sunday or full-madrasah Tatil -> lock exclusively to ["holiday_day"]
const _origBuildSlides62 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  if (getActiveHolidayInfo62(an.bdt).active) return ["holiday_day"];
  return _origBuildSlides62(an);
};

const _origRenderSlide62 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "holiday_day") return renderHolidaySlide62(an);
  return _origRenderSlide62(key, an, subPage);
};

// Keep Holiday screen calm (no repeated stinger flashes every 20s) + hydrate PDF Hadith image
const _origShowSlide62 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const an = computeAllTvAnalytics();
  const nextList = buildActiveSlidesList(an);
  const nextKey = nextList[tvSlideIdx >= nextList.length ? 0 : tvSlideIdx];
  if (nextKey === "holiday_day" && $("tvHolidayStageRoot62")) {
    tickHolidayStageInPlace62();
    tvSlideStartMs = Date.now();
    clearTimeout(tvSlideTimer);
    if (!tvPaused) tvSlideTimer = setTimeout(() => showCurrentSlide(false, false), 20000);
    return;
  }
  const res = _origShowSlide62(resetSub, useStinger);
  if (nextKey === "holiday_day") {
    const delay = (!useStinger || tvConfig.animMode === "sabit") ? 40 : 340;
    setTimeout(hydrateHolidayHadisPdfImg62, delay);
  }
  return res;
};

// Live 1-second countdown tick + instant midnight/override transition in/out of Holiday Mode
const _origUpdateOverlays62 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origUpdateOverlays62();
  const bdt = getBdtNow();
  const nowHol = getActiveHolidayInfo62(bdt).active;
  if (nowHol) tickHolidayStageInPlace62();
  if (!tvUnlocked) return;
  if (tvWasHoliday62 !== null && nowHol !== tvWasHoliday62) {
    tvWasHoliday62 = nowHol;
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  } else if (tvWasHoliday62 === null) {
    tvWasHoliday62 = nowHol;
  }
};

// 60fps Serene Dawn Sunbeams + Floating Golden Light Motes for Pazar / Tatil Mode
function renderHolidayVfx62(ctx, now) {
  const sway = Math.sin(now * 0.0006) * 65;
  drawSunbeam61(ctx, 260 + sway * 0.4, 240, 620 + sway, 480, 0.14, "254, 240, 138");
  drawSunbeam61(ctx, 960 + sway * 0.25, 220, 960 + sway * 0.6, 520, 0.10, "253, 224, 71");
  drawSunbeam61(ctx, 1660 - sway * 0.4, 220, 1320 - sway, 440, 0.11, "251, 191, 36");

  // Warm lantern glow pulsing softly near center-top emblem
  drawAuraPlume61(ctx, 960, 440, 260, 180, "rgba(255, 251, 235, 0.15)", "rgba(253, 224, 71, 0.06)", now, 1.1);

  for (const p of vfx61.motes) {
    p.phase += 0.022;
    p.y += p.vy * 0.48;
    p.x += Math.sin(p.phase) * 0.45;
    if (p.y < 105) { p.y = 1040; p.x = 100 + Math.random() * 1720; }
    const al = 0.22 + 0.56 * Math.abs(Math.sin(p.phase));
    ctx.save();
    ctx.fillStyle = p.idx % 3 === 0 ? `rgba(255, 251, 235, ${al.toFixed(2)})` : `rgba(253, 224, 71, ${al.toFixed(2)})`;
    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Demo Bar Controls: 🏖️ Tatil toggle + clean reset on demoJumpToSlide51 / demoDersBtn / demoMorningBtn
const _origDemoJump62 = demoJumpToSlide51;
demoJumpToSlide51 = function (slideKey) {
  tvDemoForceHoliday62 = false;
  $("demoHolidayBtn")?.classList.remove("is-on");
  return _origDemoJump62(slideKey);
};

if (IS_DEMO_MODE) {
  $("demoHolidayBtn")?.addEventListener("click", () => {
    tvDemoForceHoliday62 = !tvDemoForceHoliday62;
    if (tvDemoForceHoliday62) {
      tvDemoForceDers58 = false;
      tvDemoForceMorning50 = false;
      $("demoDersBtn")?.classList.remove("is-on");
      $("demoMorningBtn")?.classList.remove("is-on");
    }
    $("demoHolidayBtn")?.classList.toggle("is-on", tvDemoForceHoliday62);
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  });

  $("demoDersBtn")?.addEventListener("click", () => {
    if (tvDemoForceDers58) {
      tvDemoForceHoliday62 = false;
      $("demoHolidayBtn")?.classList.remove("is-on");
      tvSlideIdx = 0;
      showCurrentSlide(true, true);
    }
  });

  $("demoMorningBtn")?.addEventListener("click", () => {
    if (tvDemoForceMorning50) {
      tvDemoForceHoliday62 = false;
      $("demoHolidayBtn")?.classList.remove("is-on");
      tvSlideIdx = 0;
      showCurrentSlide(true, false);
    }
  });
}


// ============================================================================
// v=ist63 MASTER UPGRADE MODULE:
// 1) HADİS-İ ŞERİF FIX (0% Beyaz Kutu!): Luminous Altın Kaligrafi Camı + Pazar/Tatil 2-Sütun Lüks Tasarım
// 2) HAFTANIN 5 KELİMESİ: 12 Özel 3D Konsept (Varsayılan: iznik • Sabit!) + 60fps Özel VFX Motoru
// 3) 2-SLAYT AKIŞI: Slayt A (5 Kelime Tam Görünüm ~23s) -> Slayt B (🎯 Haydi Tahmin Edelim! 3D Flip ~23.5s)
// 4) Günlük Kelimeler.xlsx Matris Verisi (Aralık 1-4. Hafta × 5 Kelime Gerçek Varsayılan + Otomatik Ay/Hafta)
// ============================================================================

// --- 1. HADİS-İ ŞERİF FIX: ALWAYS LUMINOUS DARK MUSHAF GLASS (NO UGLY WHITE RECTANGLE!) ---
resolveEffectiveHadisStyle52 = function () {
  // Explicitly honor "ivory" ONLY if user deliberately forces ivory; "auto" and "dark" ALWAYS render luminous dark Mushaf calligraphy!
  return (tvConfig.hadisStyle === "ivory") ? "ivory" : "dark";
};

// Upgrade pixel converter: cleaner white-paper removal + brighter gold/ivory calligraphy contrast!
applyDarkGlassCanvasToHadisImg52 = function (imgEl, rawSrc) {
  if (!imgEl || !rawSrc) return;
  const cacheKey = "v63_" + rawSrc;
  if (tvHadisDarkCache52.has(cacheKey)) {
    imgEl.src = tvHadisDarkCache52.get(cacheKey);
    imgEl.classList.add("is-converted-63");
    return;
  }
  const tmp = new Image();
  tmp.crossOrigin = "anonymous";
  tmp.onload = () => {
    try {
      const cv = document.createElement("canvas");
      cv.width = tmp.naturalWidth || tmp.width;
      cv.height = tmp.naturalHeight || tmp.height;
      const ctx = cv.getContext("2d");
      ctx.drawImage(tmp, 0, 0);
      const idata = ctx.getImageData(0, 0, cv.width, cv.height);
      const d = idata.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
        const sat = maxC - minC;
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        // Strip white & light cream paper completely to transparent
        if (luma > 224 && sat < 28) {
          d[i + 3] = 0;
          continue;
        }
        const darkness = Math.max(0, Math.min(1, (236 - luma) / 115));
        const alpha = Math.min(255, Math.round(Math.pow(Math.max(darkness, sat / 82), 0.82) * 255));
        d[i + 3] = alpha;
        if (r - b > 24 && r > 85) {
          // Red / burgundy ink -> Luminous Champagne Gold
          d[i] = 254; d[i + 1] = 228; d[i + 2] = 138;
        } else if (b - r > 18 && b > 80) {
          // Blue ink -> Bright Soft Ivory-Cyan
          d[i] = 236; d[i + 1] = 248; d[i + 2] = 255;
        } else {
          // Dark / black ink -> Luminous Warm Pearl Ivory
          d[i] = 255; d[i + 1] = 252; d[i + 2] = 240;
        }
      }
      ctx.putImageData(idata, 0, 0);
      const outUrl = cv.toDataURL("image/png");
      tvHadisDarkCache52.set(cacheKey, outUrl);
      if (document.body.contains(imgEl)) {
        imgEl.src = outUrl;
        imgEl.classList.add("is-converted-63");
      }
    } catch (_) {}
  };
  tmp.src = rawSrc;
};

// Upgrade Regular Full-Screen Hadis Slide with Ornate Gold Mushaf Frame (No Ugly White Sheet!)
renderHadisFullSlide52 = function (an) {
  const had = resolveMonthlyHadithForToday(an.bdt);
  const isImg = Boolean(had && had.text && isTvHadisImage105(had.text));
  const style = resolveEffectiveHadisStyle52(an.bdt);
  const isIvory = style === "ivory";

  let innerHtml = "";
  if (isImg) {
    const rawSrc = had.text.slice(4);
    const cacheKey = "v63_" + rawSrc;
    const cachedSrc = (!isIvory && tvHadisDarkCache52.has(cacheKey)) ? tvHadisDarkCache52.get(cacheKey) : rawSrc;
    innerHtml = `<img id="tvHadisFullImg" crossorigin="anonymous" src="${esc(cachedSrc)}" data-raw-hadis="${esc(rawSrc)}" data-hadis-style="${style}" alt="Hadis-i Şerif" class="tv-hadis-full-img is-mushaf-63 ${!isIvory ? "is-dark-pending-63" : ""}" />`;
  } else {
    innerHtml = `
      <div class="tv-hadis-ar-full">${esc((had && had.text) || tvConfig.hadisAr || "")}</div>
      <div class="tv-hadis-sep">❖ ۞ ❖</div>
      ${tvConfig.hadisTr ? `<div class="tv-hadis-tr-full">${esc(tvConfig.hadisTr)}</div>` : ""}
      ${tvConfig.hadisBn ? `<div class="tv-hadis-bn-full">${esc(tvConfig.hadisBn)}</div>` : ""}
    `;
  }

  return {
    totalPages: 1,
    durMs: Math.max((tvConfig.slideSec || 16) * 1000, 18000),
    slideMode: "dense",
    confetti: false,
    redzone: false,
    stinger: "HADİS-İ ŞERİF",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>HAFTANIN HADİS-İ ŞERİFİ</span></div>
        <span class="tv-slide-pill">${esc((had && had.badge) || "۞ Haftanın Hadisi ۞")}</span>
      </div>
      <div class="tv-hadis-full-stage is-63">
        <div class="tv-hadis-sheet is-63 ${isIvory ? "is-ivory" : "is-dark-mushaf"}">
          <span class="tv-mushaf-cor tl"></span><span class="tv-mushaf-cor tr"></span>
          <span class="tv-mushaf-cor bl"></span><span class="tv-mushaf-cor br"></span>
          ${innerHtml}
        </div>
      </div>
    </div>`
  };
};

// Upgrade PAZAR • TATİL GÜNÜ to 2-Column Luxury Layout (Left: Holiday Card + 3D Emblem + Live Countdown | Right: Tall Dark-Sapphire Gold Mushaf Hadith Frame — 0% White Box!)
renderHolidaySlide62 = function (an) {
  const hi = getActiveHolidayInfo62(an.bdt);
  const had = resolveMonthlyHadithForToday(an.bdt);
  const isImg = Boolean(had && had.text && isTvHadisImage105(had.text));

  let hadisInnerHtml = "";
  if (isImg) {
    const rawSrc = had.text.slice(4);
    const cacheKey = "v63_" + rawSrc;
    const cachedSrc = tvHadisDarkCache52.has(cacheKey) ? tvHadisDarkCache52.get(cacheKey) : rawSrc;
    hadisInnerHtml = `
      <div class="tv-hol63-pdf-wrap">
        <img id="tvHolHadisPdfImg62" crossorigin="anonymous" src="${esc(cachedSrc)}" data-raw-src="${esc(rawSrc)}" data-hstyle="dark" alt="Haftanın Hadisi" class="tv-hol63-pdf-img ${tvHadisDarkCache52.has(cacheKey) ? "is-converted-63" : "is-dark-pending-63"}" />
      </div>`;
  } else {
    hadisInnerHtml = `
      <div class="tv-hol63-ar">${esc((had && had.text) || tvConfig.hadisAr || "")}</div>
      <div class="tv-hol63-sep" aria-hidden="true">❖ ۞ ❖</div>
      ${tvConfig.hadisTr ? `<div class="tv-hol63-tr">${esc(tvConfig.hadisTr)}</div>` : ""}
      ${tvConfig.hadisBn ? `<div class="tv-hol63-sep is-sm" aria-hidden="true">• ❖ •</div><div class="tv-hol63-bn">${esc(tvConfig.hadisBn)}</div>` : ""}`;
  }

  return {
    totalPages: 1,
    durMs: 20000,
    slideMode: "holiday",
    confetti: false,
    redzone: false,
    stinger: hi.isSunday ? "PAZAR • TATİL GÜNÜ" : "RESMİ TATİL GÜNÜ",
    html: `<div class="tv-slide-wrap">
      <div id="tvHolidayStageRoot62" class="tv-hol63-split">
        <!-- SOL SÜTUN: PAZAR / TATİL KARTI + 3D HİLAL EMBLEMİ + CANLI GERİ SAYIM -->
        <div class="tv-hol63-left tv-stagger" style="--d:0ms;">
          <div class="tv-hol63-card">
            <div class="tv-mp-sheen" aria-hidden="true"></div>
            <span class="tv-mushaf-cor tl"></span><span class="tv-mushaf-cor tr"></span>
            <span class="tv-mushaf-cor bl"></span><span class="tv-mushaf-cor br"></span>
            <div class="tv-hol63-emblem-wrap">
              <div class="tv-hol-emblem-glow"></div>
              <img src="tv-assets/tv-3d-pazar-emblem.png?v=63" alt="" class="tv-hol63-emblem-img" />
            </div>

            <div id="tvHolTitle62" class="tv-hol63-title">${esc(hi.title)}</div>
            <div class="tv-hol63-sub">${esc(hi.subtitle)}</div>
            <div class="tv-hol-orn-divider" aria-hidden="true">❖ ۞ ❖</div>

            <div class="tv-hol63-cd-pill">
              <div class="tv-hol63-cd-row">
                <div id="tvHolNextLine62" class="tv-hol63-next-txt">${esc(hi.nextLine)}</div>
                <div class="tv-hol63-cd-right">
                  <span class="tv-hol63-cd-lbl">KALAN SÜRE:</span>
                  <span id="tvHolCountdown62" class="tv-hol63-cd-val">${esc(hi.countdownText)}</span>
                </div>
              </div>
              <div class="tv-hol-prog-rail">
                <div id="tvHolProgFill62" class="tv-hol-prog-fill" style="width:${hi.pct}%;"></div>
              </div>
            </div>

            <div id="tvHolFootNote62" class="tv-hol63-foot">${esc(hi.footNote)}</div>
          </div>
        </div>

        <!-- SAĞ SÜTUN: KOYU SAFİR & ALTIN MUSHAF HADİS-İ ŞERİF ÇERÇEVESİ (0% BEYAZ KUTU!) -->
        <div class="tv-hol63-right tv-stagger" style="--d:110ms;">
          <div class="tv-hol63-mushaf">
            <span class="tv-mushaf-cor tl"></span><span class="tv-mushaf-cor tr"></span>
            <span class="tv-mushaf-cor bl"></span><span class="tv-mushaf-cor br"></span>
            <div class="tv-hol63-hadis-ribbon">۞ HAFTANIN HADİS-İ ŞERİFİ ۞</div>
            <div class="tv-hol63-hadis-badge">${esc((had && had.badge) || "HAFTALIK HADİS")}</div>
            <div class="tv-hol63-hadis-body">${hadisInnerHtml}</div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// Always convert holiday PDF image to luminous dark calligraphy (never white!)
hydrateHolidayHadisPdfImg62 = function () {
  const img = $("tvHolHadisPdfImg62");
  if (!img) return;
  const rawSrc = img.getAttribute("data-raw-src");
  if (rawSrc && typeof applyDarkGlassCanvasToHadisImg52 === "function") {
    applyDarkGlassCanvasToHadisImg52(img, rawSrc);
  }
};

// ============================================================================
// 2. HAFTANIN 5 KELİMESİ — GERÇEK GÜNLÜK KELİMELER.XLSX VARSAYILAN VERİLERİ
// ============================================================================
const REAL_DEFAULT_VOCAB_63 = [
  // ARALIK • 1. HAFTA
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 1, tr: "Bol", bn: "প্রচুর", ex: "Bol su içmek lazım." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 1, tr: "Bolluk", bn: "প্রাচুর্য", ex: "Bu yıl bolluk içinde yaşadık." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 1, tr: "Boş", bn: "খালি", ex: "Boş sandalyeye oturabilirsin." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 1, tr: "Büyük", bn: "বড়", ex: "Büyük ayakkabılar bana olmaz." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 1, tr: "Cesur", bn: "সাহসী", ex: "Cesur insanlar kolay pes etmez." },
  // ARALIK • 2. HAFTA
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 2, tr: "Yağmur", bn: "বৃষ্টি", ex: "Dün çok yağmur yağdı." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 2, tr: "Bulut", bn: "মেঘলা", ex: "Gökyüzünde bembeyaz bulutlar var." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 2, tr: "Rüzgar", bn: "বাতাস", ex: "Bugün hava çok rüzgarlı." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 2, tr: "Küçük", bn: "ছোট", ex: "Küçük çocuklar oyun oynuyor." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 2, tr: "Tembel", bn: "অলস", ex: "Tembel insanlar az çalışır." },
  // ARALIK • 3. HAFTA
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 3, tr: "Cömert", bn: "উদার", ex: "Peygamber Efendimiz çok cömertti." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 3, tr: "Çalışkan", bn: "পরিশ্রমী", ex: "Çalışkan insanlar başarılı olur." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 3, tr: "Çarpmak", bn: "আঘাত করা", ex: "Araba duvara çarptı." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 3, tr: "Dert", bn: "সমস্যা", ex: "Dert anlatmak bazen rahatlatır." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 3, tr: "Dik", bn: "সোজা", ex: "Dik ağaçlar sağlam olur." },
  // ARALIK • 4. HAFTA
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 4, tr: "Erken", bn: "আগেভাগে বা সময়ের আগেই", ex: "Bugün çok erken uyandım." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 4, tr: "Evcil hayvan", bn: "পোষা প্রাণী", ex: "Evcil hayvanlar evde beslenir." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 4, tr: "Fazla", bn: "আরও", ex: "Fazla şeker zararlıdır." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 4, tr: "Gündüz", bn: "দিনের বেলা", ex: "Gündüzde insanlar çalışır." },
  { month: "2026-12", monthLabel: "ARALIK 2026", week: 4, tr: "Gece", bn: "রাত", ex: "Gece yıldızlar parlıyor." }
];

DEFAULT_TV_CONFIG.vocabItems = REAL_DEFAULT_VOCAB_63;
DEFAULT_TV_CONFIG.vocabConcept = "iznik"; // FIXED DEFAULT (NOT rotate!)
DEFAULT_TV_CONFIG.vocabQuizEnabled = true;

const VOCAB_CONCEPTS_LIST_63 = [
  "iznik", "cyber", "rpg", "cosmic", "flip",
  "dojo", "library", "stadium", "ocean", "aurora", "forge", "garden"
];

const VOCAB_CONCEPT_META_63 = {
  iznik:   { name: "İZNİK SARAYI 3D",        badge: "TÜRKÇE KÖŞESİ",      layout: "hero4", vfx: "iznik",   acc: "#f0c257" },
  cyber:   { name: "CYBER HOLOGRAFİK ARENA", badge: "KELİME ARENASI",     layout: "grid32", vfx: "cyber",   acc: "#38bdf8" },
  rpg:     { name: "RPG KELİME GÖREVİ",      badge: "KELİME GÖREVİ",      layout: "grid32", vfx: "rpg",     acc: "#34d399" },
  cosmic:  { name: "KOZMİK KELİME GALAKSİSİ",badge: "KOZMİK ÖĞRENİM",     layout: "hero4", vfx: "cosmic",  acc: "#fde047" },
  flip:    { name: "3D FLİP-CARD STUDİO",    badge: "3D KART STÜDYOSU",   layout: "grid32", vfx: "flip",    acc: "#f59e0b" },
  dojo:    { name: "ANİME DOJO 3D",          badge: "DOJO KELİME",        layout: "grid32", vfx: "dojo",    acc: "#f87171" },
  library: { name: "OSMANLI KÜTÜPHANESİ 3D", badge: "İLİM KÜTÜPHANESİ",   layout: "hero4", vfx: "library", acc: "#f59e0b" },
  stadium: { name: "ŞAMPİYONLAR ARENASI 3D", badge: "ŞAMPİYON KELİMELER", layout: "grid32", vfx: "stadium", acc: "#34d399" },
  ocean:   { name: "DERİN OKYANUS KRİSTALİ", badge: "OKYANUS KÖŞESİ",     layout: "hero4", vfx: "ocean",   acc: "#22d3ee" },
  aurora:  { name: "AURORA BUZ SARAYI 3D",   badge: "AURORA KRİSTAL",     layout: "grid32", vfx: "aurora",  acc: "#67e8f9" },
  forge:   { name: "MOLTEN FORGE OBSİDYEN",  badge: "VOLKANİK ARENA",     layout: "grid32", vfx: "forge",   acc: "#fb923c" },
  garden:  { name: "ZÜMRÜT BAHÇE 3D",        badge: "ZÜMRÜT KÖŞESİ",      layout: "hero4", vfx: "garden",  acc: "#4ade80" }
};

let tvActiveVocabConcept63 = "iznik";
let tvVocabHeroTimer63 = null;
let tvVocabQuizTimers63 = [];
let tvVocabLastItems63 = [];
let tvVocabActiveIdx63 = 0;

function clearVocabTimers63() {
  clearInterval(tvVocabHeroTimer63);
  tvVocabHeroTimer63 = null;
  tvVocabQuizTimers63.forEach(t => clearTimeout(t));
  tvVocabQuizTimers63 = [];
}

// Normalize vocab_concept & vocab_quiz_enabled + smart upgrade from old 10-word default to real 20-word 5/week default
const _origNormalizeTvConfig63 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormalizeTvConfig63(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};

  const vcRaw = String(meta.vocab_concept || "iznik").trim().toLowerCase();
  out.vocabConcept = (vcRaw === "rotate" || VOCAB_CONCEPTS_LIST_63.includes(vcRaw)) ? vcRaw : "iznik";
  out.vocabQuizEnabled = meta.vocab_quiz_enabled !== false;

  // If no custom vocab was uploaded (still old DEFAULT_VOCAB_ITEMS), upgrade smoothly to REAL_DEFAULT_VOCAB_63
  if (!Array.isArray(c.vocab_items) || !c.vocab_items.length) {
    if (!Array.isArray(meta.vocab_items) || !meta.vocab_items.length) {
      out.vocabItems = REAL_DEFAULT_VOCAB_63;
    }
  }
  return out;
};

const _origGetSig63 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return [_origGetSig63(), tvConfig.vocabConcept, tvConfig.vocabQuizEnabled].join("|");
};

function resolveActiveVocabConcept63() {
  const pref = tvConfig.vocabConcept || "iznik";
  if (VOCAB_CONCEPTS_LIST_63.includes(pref)) {
    tvActiveVocabConcept63 = pref;
    return pref;
  }
  // Only rotates if user explicitly chose "rotate"
  return VOCAB_CONCEPTS_LIST_63[tvTourCount % VOCAB_CONCEPTS_LIST_63.length];
}

// Pick the 5 words for the current month & week cleanly (supports Günlük Kelimeler.xlsx multi-month arrays!)
function getWeekly5VocabBundle63(bdt) {
  const all = (Array.isArray(tvConfig.vocabItems) && tvConfig.vocabItems.length) ? tvConfig.vocabItems : REAL_DEFAULT_VOCAB_63;
  const wk = Math.min(4, Math.max(1, Math.ceil(bdt.d / 7)));
  const ym = bdt.ym; // e.g., "2026-12"
  const mm = ym.slice(5, 7);

  // Filter by month if items carry month metadata
  const withMonth = all.filter(v => v && v.month);
  let monthPool = all;
  let monthLabel = `${MONTHS_TR[bdt.m].toUpperCase()} ${bdt.y}`;
  if (withMonth.length) {
    let matched = withMonth.filter(v => String(v.month) === ym);
    if (!matched.length) matched = withMonth.filter(v => String(v.month).endsWith("-" + mm) || String(v.month) === mm);
    if (!matched.length) {
      // Fallback to first month that has Bengali translations (or very first month in file)
      const firstM = (withMonth.find(v => v.bn) || withMonth[0]).month;
      matched = withMonth.filter(v => v.month === firstM);
    }
    if (matched.length) {
      monthPool = matched;
      if (matched[0].monthLabel) monthLabel = matched[0].monthLabel;
    }
  }

  let weekPool = monthPool.filter(v => Number(v.week || 1) === wk);
  if (!weekPool.length) weekPool = monthPool.slice(0, 5);
  const items = weekPool.slice(0, 5).map((it, idx) => ({
    idx,
    num: `#${String(idx + 1).padStart(2, "0")}`,
    tr: String(it.tr || "").trim(),
    bn: String(it.bn || "").trim(),
    ex: String(it.ex || "").trim()
  }));
  return { wk, monthLabel, items };
}

// Highlight the target Turkish vocabulary keyword inside its example sentence in glowing gold!
function highlightVocabExample63(exText, trWord) {
  const safeEx = esc(exText || "");
  if (!safeEx || !trWord) return safeEx;
  const baseWord = String(trWord).trim().split(/\s+/)[0];
  if (!baseWord || baseWord.length < 2) return safeEx;
  // Match root (first 4+ chars if verb like "çarpmak" -> "çarp") for Turkish suffixes
  const stem = (baseWord.length >= 5 && /m[ae]k$/i.test(baseWord))
    ? baseWord.slice(0, -3)
    : baseWord;
  const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try {
    const re = new RegExp(`(${escaped}[a-zA-ZçğıöşüÇĞİÖŞÜ']*)`, "i");
    return safeEx.replace(re, '<mark class="tv-v63-hl">$1</mark>');
  } catch (_) {
    return safeEx;
  }
}

function buildVocabHeroInner63(it, conceptKey) {
  const isLib = conceptKey === "library";
  return `
    <div class="tv-mp-sheen" aria-hidden="true"></div>
    <span class="tv-v63-cor tl"></span><span class="tv-v63-cor tr"></span>
    <span class="tv-v63-cor bl"></span><span class="tv-v63-cor br"></span>
    <div class="tv-v63-hero-kicker">★ HAFTANIN KELİMESİ • ${esc(it.num)}</div>
    <div class="tv-v63-hero-tr">${esc(it.tr)}</div>
    ${it.bn ? `<div class="tv-v63-hero-bn-pill">${esc(it.bn)}</div>` : `<div class="tv-v63-hero-bn-pill is-empty">Türkçe Kelime</div>`}
    ${isLib ? `<div class="tv-v63-lib-orn" aria-hidden="true">❖ ۞ ❖</div>` : ""}
    ${it.ex ? `<div class="tv-v63-hero-ex">“${highlightVocabExample63(it.ex, it.tr)}”</div>` : ""}
    <div class="tv-v63-hero-dots">
      ${tvVocabLastItems63.map((_, i) => `<i class="${i === it.idx ? "is-on" : ""}"></i>`).join("")}
    </div>
  `;
}

// --- SLIDE A: 📚 HAFTANIN 5 TÜRKÇE KELİMESİ (ALL 5 WORDS IN FULL • 12 3D CONCEPTS!) ---
function renderVocabSlide63(an) {
  const concept = resolveActiveVocabConcept63();
  const cm = VOCAB_CONCEPT_META_63[concept] || VOCAB_CONCEPT_META_63.iznik;
  const bundle = getWeekly5VocabBundle63(an.bdt);
  const items = bundle.items;
  tvVocabLastItems63 = items;
  tvVocabActiveIdx63 = 0;

  let stageBody = "";
  if (cm.layout === "hero4") {
    // 1 Giant 3D Hero Card on Left + 4 Stacked / 2x2 Cards on Right (iznik, cosmic, library, ocean, garden)
    const is2x2Right = (concept === "cosmic" || concept === "ocean");
    const first = items[0] || { idx: 0, num: "#01", tr: "—", bn: "", ex: "" };
    stageBody = `<div class="tv-v63-hero4-wrap ${is2x2Right ? "is-right-2x2" : "is-right-stack"}">
      <div id="tvVocabHeroCard63" class="tv-v63-hero-card">
        ${buildVocabHeroInner63(first, concept)}
      </div>
      ${concept === "cosmic" ? `<svg class="tv-v63-constellation-svg" viewBox="0 0 120 600" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="300" x2="120" y2="140" class="tv-v63-const-line" />
        <line x1="0" y1="300" x2="120" y2="460" class="tv-v63-const-line" />
        <circle cx="58" cy="300" r="7" class="tv-v63-const-star" />
      </svg>` : ""}
      <div id="tvVocabSideList63" class="tv-v63-side-list ${is2x2Right ? "is-2x2" : "is-stack"}">
        ${items.map((it, i) => `
          <div class="tv-v63-side-card ${i === 0 ? "is-active" : ""} tv-stagger-left" data-v63-idx="${i}" style="--d:${i * 75}ms;">
            <span class="tv-v63-badge">${esc(it.num)}</span>
            <div class="tv-v63-side-main">
              <div class="tv-v63-side-tr">${esc(it.tr)}</div>
              ${it.bn ? `<div class="tv-v63-side-bn">${esc(it.bn)}</div>` : ""}
            </div>
            ${!is2x2Right && it.bn ? `<span class="tv-v63-side-pill">${esc(it.bn)}</span>` : ""}
          </div>
        `).join("")}
      </div>
    </div>`;
  } else {
    // 3 Top + 2 Bottom 3D Perspective Arena (cyber, rpg, flip, dojo, stadium, aurora, forge)
    const top3 = items.slice(0, 3);
    const bot2 = items.slice(3, 5);
    const renderCard32 = (it, posIdx) => `
      <div class="tv-v63-card32 ${it.idx === 0 ? "is-active" : ""} pos-${posIdx} tv-stagger" data-v63-idx="${it.idx}" style="--d:${it.idx * 75}ms;">
        <div class="tv-mp-sheen" aria-hidden="true"></div>
        <span class="tv-v63-cor tl"></span><span class="tv-v63-cor tr"></span>
        <span class="tv-v63-cor bl"></span><span class="tv-v63-cor br"></span>
        <span class="tv-v63-num32">${esc(it.num)}</span>
        <div class="tv-v63-tr32">${esc(it.tr)}</div>
        ${it.bn ? `<div class="tv-v63-bn32">${esc(it.bn)}</div>` : ""}
        ${it.ex ? `<div class="tv-v63-ex32">“${highlightVocabExample63(it.ex, it.tr)}”</div>` : ""}
      </div>`;
    stageBody = `<div class="tv-v63-grid32-wrap">
      <div class="tv-v63-row-top3">${top3.map((it, i) => renderCard32(it, i)).join("")}</div>
      <div class="tv-v63-row-bot2">${bot2.map((it, i) => renderCard32(it, i + 3)).join("")}</div>
    </div>`;
  }

  return {
    totalPages: 1,
    durMs: 23000,
    slideMode: "vocab",
    vocabConcept: concept,
    confetti: false,
    redzone: false,
    stinger: `TÜRKÇE KÖŞESİ • ${cm.name}`,
    html: `<div class="tv-slide-wrap">
      <div class="tv-v63-stage is-concept-${concept}">
        <div class="tv-v63-head">
          <div class="tv-v63-head-title">
            <span class="tv-v63-head-ico">📚</span>
            <div>
              <div class="tv-v63-title-main">HAFTANIN 5 TÜRKÇE KELİMESİ</div>
              <div class="tv-v63-title-sub">${esc(cm.name)} • TÜRKÇE &amp; BENGALCE HAFIZA KÖŞESİ</div>
            </div>
          </div>
          <span class="tv-v63-head-pill">${esc(bundle.monthLabel)} • ${bundle.wk}. HAFTA • 5 KELİME</span>
        </div>
        ${stageBody}
      </div>
    </div>`
  };
}

function startVocabSpotlight63() {
  clearVocabTimers63();
  const items = tvVocabLastItems63;
  if (!items || items.length < 2) return;
  const concept = document.body.getAttribute("data-vocab-concept") || "iznik";
  const cm = VOCAB_CONCEPT_META_63[concept] || VOCAB_CONCEPT_META_63.iznik;
  tvVocabActiveIdx63 = 0;

  tvVocabHeroTimer63 = setInterval(() => {
    if (tvPaused) return;
    if (document.body.getAttribute("data-slide-mode") !== "vocab") {
      clearVocabTimers63();
      return;
    }
    tvVocabActiveIdx63 = (tvVocabActiveIdx63 + 1) % items.length;
    const cur = items[tvVocabActiveIdx63];

    document.querySelectorAll("[data-v63-idx]").forEach(el => {
      el.classList.toggle("is-active", Number(el.getAttribute("data-v63-idx")) === tvVocabActiveIdx63);
    });

    if (cm.layout === "hero4") {
      const hero = $("tvVocabHeroCard63");
      if (hero && cur) {
        hero.classList.remove("is-pop-in");
        void hero.offsetWidth;
        hero.innerHTML = buildVocabHeroInner63(cur, concept);
        hero.classList.add("is-pop-in");
      }
    }
  }, 4400);
}

// --- SLIDE B: 🎯 HAYDİ TAHMİN EDELİM! • এসো অনুমান করি! (BILINGUAL 3D FLIP QUIZ!) ---
function renderVocabQuizSlide63(an) {
  const concept = resolveActiveVocabConcept63();
  const cm = VOCAB_CONCEPT_META_63[concept] || VOCAB_CONCEPT_META_63.iznik;
  const bundle = getWeekly5VocabBundle63(an.bdt);
  const items = bundle.items;
  tvVocabLastItems63 = items;
  const first = items[0] || { idx: 0, num: "#01", tr: "—", bn: "—", ex: "" };

  return {
    totalPages: 1,
    durMs: 24000,
    slideMode: "vocab_quiz",
    vocabConcept: concept,
    confetti: false,
    redzone: false,
    stinger: "🎯 HAYDİ TAHMİN EDELİM!",
    html: `<div class="tv-slide-wrap">
      <div id="tvVocabQuizRoot63" class="tv-vq63-stage is-concept-${concept}">
        <!-- ÇİFT DİLLİ TALİMAT BANTI (TÜRKÇE + BENGALCE) -->
        <div class="tv-vq63-instr-bar tv-stagger" style="--d:0ms;">
          <div class="tv-vq63-instr-tr">🎯 HAYDİ BU KELİMEYİ VE CÜMLEYİ TAHMİN EDELİM!</div>
          <div class="tv-vq63-instr-bn">এসো এই শব্দ ও বাক্যটির অর্থ অনুমান করি!</div>
        </div>

        <!-- ORTA 3D KUİZ SAHNESİ: SOLDA SORU (TÜRKÇE + CÜMLE) • SAĞDA 3D FLİP CEVAP (BENGALCE) -->
        <div class="tv-vq63-arena">
          <div id="tvVqPromptCard63" class="tv-vq63-prompt-card">
            <div class="tv-mp-sheen" aria-hidden="true"></div>
            <span class="tv-v63-cor tl"></span><span class="tv-v63-cor tr"></span>
            <span class="tv-v63-cor bl"></span><span class="tv-v63-cor br"></span>
            <div id="tvVqNumBadge63" class="tv-vq63-num-badge">SORU 1 / ${items.length} • ${esc(first.num)}</div>
            <div id="tvVqTrWord63" class="tv-vq63-tr-big">${esc(first.tr)}</div>
            <div id="tvVqExBox63" class="tv-vq63-ex-box">${first.ex ? `“${highlightVocabExample63(first.ex, first.tr)}”` : "Bu kelimenin Bengalce anlamı nedir?"}</div>
            <div class="tv-vq63-timer-rail"><div id="tvVqTimerFill63" class="tv-vq63-timer-fill"></div></div>
          </div>

          <div class="tv-vq63-flip-scene">
            <div id="tvVqFlipCard63" class="tv-vq63-flip-card">
              <div class="tv-vq63-face is-front">
                <div class="tv-vq63-q-orb">?</div>
                <div class="tv-vq63-ask-tr">ANLAMI NEDİR?</div>
                <div class="tv-vq63-ask-bn">এর বাংলা অর্থ কী?</div>
                <div class="tv-vq63-ask-hint">⏳ Düşün ve Tahmin Et • ভেবে উত্তর দাও...</div>
              </div>
              <div class="tv-vq63-face is-back">
                <div class="tv-mp-sheen" aria-hidden="true"></div>
                <div class="tv-vq63-ans-kicker">✅ DOĞRU CEVAP • সঠিক উত্তর</div>
                <div id="tvVqBnAns63" class="tv-vq63-ans-bn">${esc(first.bn || "—")}</div>
                <div id="tvVqTrEcho63" class="tv-vq63-ans-tr">${esc(first.tr)}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- ALT 5 KELİME İLERLEME ÇUBUĞU -->
        <div id="tvVqPills63" class="tv-vq63-pills">
          ${items.map((it, i) => `
            <div class="tv-vq63-pill ${i === 0 ? "is-now" : ""}" data-vq-pill="${i}">
              <span class="tv-vq63-p-num">${esc(it.num)}</span>
              <span class="tv-vq63-p-tr">${esc(it.tr)}</span>
              <span class="tv-vq63-p-bn">${esc(it.bn || "—")}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>`
  };
}

function startVocabQuizSequence63() {
  clearVocabTimers63();
  const items = tvVocabLastItems63;
  if (!items || !items.length || !$("tvVocabQuizRoot63")) return;

  const perWordMs = 4650; // 2500ms Guess + 2150ms 3D Flip Reveal
  const revealAtMs = 2500;

  const showWordStep = (idx) => {
    const it = items[idx];
    if (!it || !$("tvVocabQuizRoot63")) return;
    const flipCard = $("tvVqFlipCard63");
    const promptCard = $("tvVqPromptCard63");
    const fill = $("tvVqTimerFill63");

    if (flipCard) flipCard.classList.remove("is-flipped");
    if ($("tvVqNumBadge63")) $("tvVqNumBadge63").textContent = `SORU ${idx + 1} / ${items.length} • ${it.num}`;
    if ($("tvVqTrWord63")) $("tvVqTrWord63").textContent = it.tr;
    if ($("tvVqExBox63")) $("tvVqExBox63").innerHTML = it.ex ? `“${highlightVocabExample63(it.ex, it.tr)}”` : "Bu kelimenin Bengalce anlamı nedir?";
    if ($("tvVqBnAns63")) $("tvVqBnAns63").textContent = it.bn || "—";
    if ($("tvVqTrEcho63")) $("tvVqTrEcho63").textContent = it.tr;

    if (promptCard) {
      promptCard.classList.remove("is-pop-in");
      void promptCard.offsetWidth;
      promptCard.classList.add("is-pop-in");
    }
    if (fill) {
      fill.classList.remove("is-running");
      void fill.offsetWidth;
      fill.classList.add("is-running");
    }

    document.querySelectorAll("[data-vq-pill]").forEach(el => {
      const pi = Number(el.getAttribute("data-vq-pill"));
      el.classList.toggle("is-now", pi === idx);
      if (pi < idx) el.classList.add("is-done");
    });

    // Flip 3D Reveal + Golden Spark Burst!
    tvVocabQuizTimers63.push(setTimeout(() => {
      if (!$("tvVocabQuizRoot63")) return;
      if (flipCard) flipCard.classList.add("is-flipped");
      const pill = document.querySelector(`[data-vq-pill="${idx}"]`);
      if (pill) pill.classList.add("is-done");
      /* v=ist98 TV Bro smooth flip: no canvas burst */
    }, revealAtMs));
  };

  items.forEach((_, idx) => {
    tvVocabQuizTimers63.push(setTimeout(() => showWordStep(idx), idx * perWordMs));
  });
}

// --- 3. WIRE 2-SLIDE VOCAB SEQUENCE INTO buildActiveSlidesList, renderSlideHtml & showCurrentSlide ---
const _origBuildSlides63 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  const list = _origBuildSlides63(an);
  // Insert vocab_quiz immediately after vocab (only when not locked to Holiday / Ders / Morning single-slide modes)
  if (tvConfig.vocabQuizEnabled !== false && list.includes("vocab") && !list.includes("vocab_quiz")) {
    const vIdx = list.indexOf("vocab");
    list.splice(vIdx + 1, 0, "vocab_quiz");
  }
  return list;
};

const _origRenderSlide63 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "vocab") return renderVocabSlide63(an);
  if (key === "vocab_quiz") return renderVocabQuizSlide63(an);
  return _origRenderSlide63(key, an, subPage);
};

const _origShowSlide63 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearVocabTimers63();
  const res = _origShowSlide63(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  const delay = (!useStinger || tvConfig.animMode === "sabit") ? 45 : 340;
  if (key === "vocab" || key === "vocab_quiz") {
    const cKey = resolveActiveVocabConcept63();
    document.body.setAttribute("data-vocab-concept", cKey);
    if (key === "vocab") {
      tvVocabQuizTimers63.push(setTimeout(startVocabSpotlight63, delay));
    } else {
      tvVocabQuizTimers63.push(setTimeout(startVocabQuizSequence63, delay));
    }
  } else if (key === "hadis" || key === "hadis_gallery") {
    setTimeout(() => {
      const img = $("tvHadisFullImg");
      if (img && img.getAttribute("data-hadis-style") === "dark") {
        applyDarkGlassCanvasToHadisImg52(img, img.getAttribute("data-raw-hadis"));
      }
    }, delay);
  }
  return res;
};

// --- 4. 60FPS VOCABULARY VFX ENGINE FOR ALL 12 3D CONCEPTS (`renderVocabVfx63`) ---
const vocabVfx63 = {
  motes: Array.from({ length: 58 }, (_, i) => ({
    idx: i,
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    r: 1.8 + Math.random() * 4.5,
    vx: (Math.random() - 0.5) * 1.4,
    vy: -(0.5 + Math.random() * 1.8),
    rot: Math.random() * 6.28,
    vrot: (Math.random() - 0.5) * 0.05,
    phase: Math.random() * 6.28
  })),
  meteors: [],
  nextMeteor: 0
};

function renderVocabVfx63(ctx, now) {
  const c = document.body.getAttribute("data-vocab-concept") || "iznik";

  // 1) 🏛️ IZNIK / 📖 LIBRARY / 🌿 GARDEN: Volumetric Sunbeams + Golden/Emerald Fireflies
  if (c === "iznik" || c === "library" || c === "garden") {
    const sway = Math.sin(now * 0.0007) * 65;
    const rgb = c === "garden" ? "167, 243, 208" : "254, 240, 138";
    drawSunbeam61(ctx, 210 + sway * 0.3, 220, 560 + sway, 460, 0.12, rgb);
    drawSunbeam61(ctx, 1620 - sway * 0.3, 200, 1280 - sway, 420, 0.09, "253, 224, 71");
    for (const p of vocabVfx63.motes) {
      p.phase += 0.025; p.y += p.vy * 0.55; p.x += Math.sin(p.phase) * 0.55;
      if (p.y < 100) { p.y = 1040; p.x = 80 + Math.random() * 1760; }
      const al = 0.25 + 0.58 * Math.abs(Math.sin(p.phase));
      const col = (c === "garden" && p.idx % 2 === 0) ? "#4ade80" : "#fde047";
      ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 2) 🛸 CYBER HOLOGRAFIK: Floor Projector Beams + Scanline + Cyan-Gold Data Sparks
  if (c === "cyber") {
    const sw = Math.sin(now * 0.001) * 40;
    [320, 960, 1600].forEach((bx, bi) => {
      drawSunbeam61(ctx, bx + sw * (bi - 1) * 0.3, 280, bx, 120, 0.11, bi === 1 ? "253, 224, 71" : "56, 189, 248");
    });
    const scanY = 120 + ((now * 0.16) % 860);
    const sg = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
    sg.addColorStop(0, "rgba(56,189,248,0)"); sg.addColorStop(0.5, "rgba(56,189,248,0.18)"); sg.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, scanY - 18, 1920, 36);
    for (const p of vocabVfx63.motes) {
      p.phase += 0.045; p.y += p.vy * 1.1;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const col = p.idx % 3 === 0 ? "#fde047" : "#38bdf8";
      ctx.save(); ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(p.phase)); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.78, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 3) 🎮 RPG QUEST / 🌋 MOLTEN FORGE / 🔄 FLIP STUDIO: Rising Golden/Fiery Embers + Spotlights
  if (c === "rpg" || c === "forge" || c === "flip") {
    const sway = Math.sin(now * 0.0008) * 90;
    drawSunbeam61(ctx, 300, 180, 720 + sway, 460, 0.11, c === "forge" ? "251, 146, 60" : "253, 224, 71");
    drawSunbeam61(ctx, 1620, 180, 1200 - sway, 460, 0.11, c === "rpg" ? "52, 211, 153" : "245, 158, 11");
    for (const p of vocabVfx63.motes) {
      p.phase += 0.045; p.y += p.vy * 1.35; p.x += Math.sin(p.phase) * 1.1;
      if (p.y < 100) { p.y = 1050; p.x = Math.random() * 1920; }
      const col = c === "forge" ? (p.idx % 2 === 0 ? "#fb923c" : "#fde047") : (c === "rpg" && p.idx % 3 === 0 ? "#34d399" : "#fde047");
      ctx.save(); ctx.globalAlpha = 0.38 + 0.55 * Math.abs(Math.sin(p.phase)); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 4) 🌌 KOZMİK GALAKSİ: Twinkling Stars + Shooting Meteors
  if (c === "cosmic") {
    if (now > vocabVfx63.nextMeteor) {
      vocabVfx63.meteors.push({ x: 350 + Math.random() * 1400, y: 120 + Math.random() * 200, vx: -12 - Math.random() * 5, vy: 4.5 + Math.random() * 3, life: 1.0 });
      vocabVfx63.nextMeteor = now + 3400 + Math.random() * 3600;
    }
    for (let i = vocabVfx63.meteors.length - 1; i >= 0; i--) {
      const m = vocabVfx63.meteors[i];
      m.x += m.vx; m.y += m.vy; m.life -= 0.025;
      if (m.life <= 0) { vocabVfx63.meteors.splice(i, 1); continue; }
      ctx.save(); ctx.strokeStyle = `rgba(255, 248, 220, ${m.life.toFixed(2)})`; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 7, m.y - m.vy * 7); ctx.stroke(); ctx.restore();
    }
    for (const p of vocabVfx63.motes) {
      p.phase += 0.03;
      const al = 0.25 + 0.65 * Math.abs(Math.sin(p.phase));
      ctx.save(); ctx.fillStyle = p.idx % 3 === 0 ? `rgba(253,224,71,${al.toFixed(2)})` : `rgba(224,242,254,${al.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.min(2.8, p.r * 0.55), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 5) 🏯 ANİME DOJO: Drifting Sakura Petals + Warm Lantern Fireflies
  if (c === "dojo") {
    for (const p of vocabVfx63.motes) {
      p.phase += 0.03; p.rot += p.vrot;
      if (p.idx < 28) {
        p.x -= 1.1 + Math.sin(p.phase) * 0.6; p.y += 0.9 + Math.cos(p.phase) * 0.3;
        if (p.y > 1070 || p.x < -30) { p.x = 1450 + Math.random() * 520; p.y = 80 + Math.random() * 240; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.idx % 2 === 0 ? "rgba(251, 207, 232, 0.72)" : "rgba(249, 168, 212, 0.66)";
        ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else {
        p.y += p.vy * 0.45; p.x += Math.sin(p.phase) * 0.5;
        if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
        ctx.save(); ctx.fillStyle = "#fde047"; ctx.globalAlpha = 0.28 + 0.5 * Math.abs(Math.sin(p.phase));
        ctx.shadowColor = "#f59e0b"; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.75, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    return;
  }

  // 6) 🏟️ STADIUM: Sweeping Diagonal Floodlights + Stadium Sparkles
  if (c === "stadium") {
    const sw = Math.sin(now * 0.0011) * 160;
    drawSunbeam61(ctx, 220, 150, 760 + sw, 460, 0.14, "224, 242, 254");
    drawSunbeam61(ctx, 1700, 150, 1160 - sw, 460, 0.14, "167, 243, 208");
    for (const p of vocabVfx63.motes) {
      p.phase += 0.04; p.y += p.vy * 0.85;
      if (p.y < 100) { p.y = 1040; p.x = Math.random() * 1920; }
      const col = p.idx % 2 === 0 ? "#34d399" : "#ffffff";
      ctx.save(); ctx.globalAlpha = 0.3 + 0.55 * Math.abs(Math.sin(p.phase)); ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    return;
  }

  // 7) 🌊 DEEP OCEAN: Underwater God Rays + Glossy Rising Bubbles
  if (c === "ocean") {
    const wv = Math.sin(now * 0.0008) * 85;
    drawSunbeam61(ctx, 460 + wv * 0.3, 190, 360 + wv, 420, 0.13, "186, 230, 253");
    drawSunbeam61(ctx, 1120 - wv * 0.2, 240, 1180 - wv, 480, 0.14, "103, 232, 249");
    for (const p of vocabVfx63.motes) {
      if (p.idx >= 40) continue;
      p.phase += 0.03; p.y += p.vy * 0.72; p.x += Math.sin(p.phase) * 0.9;
      if (p.y < 90) { p.y = 1070; p.x = 60 + Math.random() * 1800; }
      const br = 4.5 + p.r * 2.2;
      const al = 0.32 + 0.38 * Math.abs(Math.sin(p.phase));
      ctx.save(); ctx.strokeStyle = `rgba(224,242,254,${al.toFixed(2)})`; ctx.fillStyle = `rgba(103,232,249,${(al*0.16).toFixed(2)})`;
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.beginPath(); ctx.arc(p.x - br * 0.3, p.y - br * 0.3, Math.max(1.2, br * 0.2), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return;
  }

  // 8) ❄️ AURORA GLACIER: Breathing Aurora Curtain + Falling 6-Point Snow Crystals
  const sway = Math.sin(now * 0.0006) * 110;
  drawSunbeam61(ctx, 520 + sway, 320, 680 + sway * 0.5, 580, 0.11, "52, 211, 153");
  drawSunbeam61(ctx, 1340 - sway, 300, 1220 - sway * 0.5, 560, 0.11, "103, 232, 249");
  for (const p of vocabVfx63.motes) {
    p.phase += 0.028; p.rot += p.vrot;
    p.y += Math.abs(p.vy) * 0.55; p.x += Math.sin(p.phase) * 0.65;
    if (p.y > 1070) { p.y = 90; p.x = Math.random() * 1920; }
    if (p.idx % 2 === 0) drawSnowCrystal61(ctx, p.x, p.y, 4 + p.r * 1.25, p.rot, 0.38 + 0.45 * Math.abs(Math.sin(p.phase)));
    else { ctx.save(); ctx.fillStyle = `rgba(224,242,254,${(0.35 + 0.45 * Math.abs(Math.sin(p.phase))).toFixed(2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
}

// --- 5. DEMO CONTROLS (?demo=1): 12-Concept Switcher + 5 Kelime + 🎯 Tahmin ---
if (IS_DEMO_MODE) {
  $("demoVocabConceptSel")?.addEventListener("change", (e) => {
    const val = e.target.value || "iznik";
    tvConfig.vocabConcept = val;
    const curKey = tvSlides[tvSlideIdx];
    demoJumpToSlide51(curKey === "vocab_quiz" ? "vocab_quiz" : "vocab");
  });
  $("demoVocabQuizBtn")?.addEventListener("click", () => {
    demoJumpToSlide51("vocab_quiz");
  });
}


// ============================================================================
// v=ist98 MASTER 3D VOCAB ARCHITECTURE & HADIS FIX MODULE:
// 1) Hadis Text Size Fix: Guaranteed crisp large Arabic/TR/BN typography on Dark Mushaf Glass
// 2) 12 Truly Distinct 3D Vocab Layouts matching previews:
//    - 1+4 Hero-Left + 4-Other-Right (iznik, library, garden -> stack | cosmic, ocean -> 2x2)
//      showing FULL Turkish + Bengali + Example Sentence on ALL 5 cards (0 duplicates!)
//    - 3+2 Elevated Center 3D Arena (cyber, rpg, dojo, stadium, aurora, forge) with bespoke
//      concept hardware (chamfered cyber HUD, RPG rank shields/icons/ribbons, Dojo gold-rod scrolls,
//      Champions club shields, Aurora faceted ice prisms, Forge riveted obsidian slabs)
//    - 5-Card Curved 3D Perspective Fan Stage (flip)
// ============================================================================

const RPG_ICONS_64 = [
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM9 4h2v5l-1-.75L9 9V4zm9 16H6V4h1v9l3-2.25L13 13V4h5v16z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 0.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'
];

function buildVocabCardHtml64(it, concept, role, slotPos, isActive) {
  const trSafe = esc(it.tr);
  const bnSafe = esc(it.bn || "");
  const exHtml = it.ex ? `“${highlightVocabExample63(it.ex, it.tr)}”` : "";
  const exBnHtml = it.exBn ? `<div class="tv-v64-ex-bn">${esc(it.exBn)}</div>` : "";
  const numSafe = esc(it.num);

  // 1) HERO CARD for 1+4 concepts (iznik, cosmic, library, ocean, garden)
  if (role === "hero") {
    if (concept === "library") {
      return `
        <div class="tv-v64-book-shell is-pop-in">
          <div class="tv-v64-book-spine"></div>
          <div class="tv-v64-book-page">
            <span class="tv-v64-bk-cor tl"></span><span class="tv-v64-bk-cor tr"></span>
            <span class="tv-v64-bk-cor bl"></span><span class="tv-v64-bk-cor br"></span>
            <div class="tv-v64-lib-kicker">★ HAFTANIN KELİMESİ • ${numSafe}</div>
            <div class="tv-v64-lib-tr">${trSafe}</div>
            ${bnSafe ? `<div class="tv-v64-lib-bn">${bnSafe}</div>` : ""}
            <div class="tv-v64-lib-divider">❖ ۞ ❖</div>
            ${exHtml ? `<div class="tv-v64-lib-ex">${exHtml}${exBnHtml}</div>` : ""}
            <div class="tv-v63-hero-dots">${tvVocabLastItems63.map((_, di) => `<i class="${di === it.idx ? "is-on" : ""}"></i>`).join("")}</div>
          </div>
          <div class="tv-v64-book-stand"></div>
        </div>`;
    }
    return `
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <span class="tv-v64-filigree tl"></span><span class="tv-v64-filigree tr"></span>
      <span class="tv-v64-filigree bl"></span><span class="tv-v64-filigree br"></span>
      ${concept === "ocean" ? `<span class="tv-v64-bub b1"></span><span class="tv-v64-bub b2"></span><span class="tv-v64-bub b3"></span>` : ""}
      <div class="tv-v64-hero-kicker">★ HAFTANIN KELİMESİ • ${numSafe}</div>
      <div class="tv-v64-hero-tr">${trSafe}</div>
      ${bnSafe ? `<div class="tv-v64-hero-bn-pill">${bnSafe}</div>` : `<div class="tv-v64-hero-bn-pill is-empty">Türkçe Kelime</div>`}
      <div class="tv-v64-hero-divider" aria-hidden="true">❖ ۞ ❖</div>
      ${exHtml ? `<div class="tv-v64-hero-ex-box"><div class="tv-v64-hero-ex-tr">${exHtml}</div>${exBnHtml}</div>` : ""}
      <div class="tv-v63-hero-dots">${tvVocabLastItems63.map((_, di) => `<i class="${di === it.idx ? "is-on" : ""}"></i>`).join("")}</div>`;
  }

  // 2) SIDE CARD for 1+4 concepts (shows ALL details: Turkish + Bengali + Full Example Sentence!)
  if (role === "side_stack") {
    return `<div class="tv-v64-side-bar tv-stagger-left" data-v64-idx="${it.idx}" style="--d:${slotPos * 75}ms;">
      <div class="tv-v64-sb-top">
        <div class="tv-v64-sb-left">
          <span class="tv-v64-sb-num">${numSafe}</span>
          <span class="tv-v64-sb-tr">${trSafe}</span>
        </div>
        ${bnSafe ? `<span class="tv-v64-sb-bn-pill">${bnSafe}</span>` : ""}
      </div>
      ${exHtml ? `<div class="tv-v64-sb-ex">${exHtml}</div>` : ""}
    </div>`;
  }

  if (role === "side_2x2") {
    return `<div class="tv-v64-side-tile tv-stagger" data-v64-idx="${it.idx}" style="--d:${slotPos * 85}ms;">
      <span class="tv-v64-tile-num">${numSafe}</span>
      ${concept === "ocean" ? `<span class="tv-v64-bub b1"></span><span class="tv-v64-bub b2"></span>` : ""}
      <div class="tv-v64-tile-tr">${trSafe}</div>
      ${bnSafe ? `<div class="tv-v64-tile-bn">${bnSafe}</div>` : ""}
      ${exHtml ? `<div class="tv-v64-tile-ex">${exHtml}</div>` : ""}
    </div>`;
  }

  // 3) BESPOKE 3+2 ARENA CARDS (cyber, rpg, dojo, stadium, aurora, forge)
  if (concept === "rpg") {
    const tierCls = `tier-${(it.idx % 5) + 1}`;
    const icoSvg = RPG_ICONS_64[it.idx % RPG_ICONS_64.length];
    return `<div class="tv-v64-rpg-card ${tierCls} ${isActive ? "is-active" : ""} pos-${slotPos}" data-v64-idx="${it.idx}">
      <div class="tv-v64-rpg-aura" aria-hidden="true"></div>
      <div class="tv-v64-rpg-crest"><span>${numSafe}</span></div>
      <div class="tv-v64-rpg-inner">
        <div class="tv-v64-rpg-ico">${icoSvg}</div>
        <div class="tv-v64-rpg-tr">${trSafe}</div>
        ${bnSafe ? `<div class="tv-v64-rpg-bn">${bnSafe}</div>` : ""}
      </div>
      <div class="tv-v64-rpg-ribbon"><span>${exHtml || trSafe}</span></div>
    </div>`;
  }

  if (concept === "dojo") {
    return `<div class="tv-v64-dojo-scroll ${isActive ? "is-active" : ""} pos-${slotPos}" data-v64-idx="${it.idx}">
      <span class="tv-v64-rod is-left" aria-hidden="true"></span>
      <span class="tv-v64-rod is-right" aria-hidden="true"></span>
      <div class="tv-v64-dojo-seal">${numSafe}</div>
      <div class="tv-v64-dojo-body">
        <div class="tv-v64-dojo-tr">${trSafe}</div>
        ${bnSafe ? `<div class="tv-v64-dojo-bn">${bnSafe}</div>` : ""}
        ${exHtml ? `<div class="tv-v64-dojo-ex">${exHtml}</div>` : ""}
      </div>
    </div>`;
  }

  if (concept === "stadium") {
    return `<div class="tv-v64-stad-card ${isActive ? "is-active" : ""} pos-${slotPos}" data-v64-idx="${it.idx}">
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <div class="tv-v64-stad-shield"><strong>${numSafe}</strong></div>
      ${isActive ? `<div class="tv-v64-stad-crown">★ ŞAMPİYON KELİME</div>` : ""}
      <div class="tv-v64-stad-tr">${trSafe}</div>
      ${bnSafe ? `<div class="tv-v64-stad-bn">${bnSafe}</div>` : ""}
      ${exHtml ? `<div class="tv-v64-stad-ex">${exHtml}</div>` : ""}
      ${isActive ? `<div class="tv-v64-stad-tag">AKTİF KELİME</div>` : ""}
    </div>`;
  }

  if (concept === "aurora") {
    return `<div class="tv-v64-aurora-prism ${isActive ? "is-active" : ""} pos-${slotPos}" data-v64-idx="${it.idx}">
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <div class="tv-v64-ice-hex">${numSafe}</div>
      <div class="tv-v64-ice-tr">${trSafe}</div>
      ${bnSafe ? `<div class="tv-v64-ice-bn">${bnSafe}</div>` : ""}
      ${exHtml ? `<div class="tv-v64-ice-ex">${exHtml}</div>` : ""}
    </div>`;
  }

  if (concept === "forge") {
    return `<div class="tv-v64-forge-slab ${isActive ? "is-active" : ""} pos-${slotPos}" data-v64-idx="${it.idx}">
      <span class="tv-v64-rivet tl"></span><span class="tv-v64-rivet tr"></span>
      <span class="tv-v64-rivet bl"></span><span class="tv-v64-rivet br"></span>
      <div class="tv-v64-forge-crest">${isActive ? `${numSafe} • HAFTANIN KELİMESİ` : numSafe}</div>
      <div class="tv-v64-forge-tr">${trSafe}</div>
      ${bnSafe ? `<div class="tv-v64-forge-bn">${bnSafe}</div>` : ""}
      ${exHtml ? `<div class="tv-v64-forge-ex">${exHtml}</div>` : ""}
    </div>`;
  }

  if (concept === "cyber") {
    return `<div class="tv-v64-cyber-card ${isActive ? "is-active" : ""} pos-${slotPos}" data-v64-idx="${it.idx}">
      <div class="tv-v64-cyber-beam" aria-hidden="true"></div>
      <div class="tv-v64-cyber-num">${numSafe}</div>
      <div class="tv-v64-cyber-tr">${trSafe}</div>
      ${bnSafe ? `<div class="tv-v64-cyber-bn">${bnSafe}</div>` : ""}
      ${exHtml ? `<div class="tv-v64-cyber-ex">${exHtml}</div>` : ""}
    </div>`;
  }

  // 4) CONCEPT 5: 3D FLIP-CARD CURVED 5-CARD FAN STAGE
  return `<div class="tv-v64-fan-card ${isActive ? "is-active" : ""} fan-pos-${slotPos}" data-v64-idx="${it.idx}">
    <div class="tv-mp-sheen" aria-hidden="true"></div>
    <div class="tv-v64-fan-num">${numSafe}</div>
    <div class="tv-v64-fan-tr">${trSafe}</div>
    ${bnSafe ? `<div class="tv-v64-fan-bn">${bnSafe}</div>` : ""}
    <div class="tv-v64-fan-div">❖</div>
    ${exHtml ? `<div class="tv-v64-fan-ex">${exHtml}</div>` : ""}
  </div>`;
}

function buildVocabStageInner64(items, concept, activeIdx) {
  const safeIdx = Math.max(0, Math.min(items.length - 1, activeIdx || 0));
  const heroItem = items[safeIdx] || items[0];
  const others = items.filter((_, i) => i !== safeIdx);

  // A) 1 Hero Left + 4 Stacked Right (iznik, library, garden)
  if (concept === "iznik" || concept === "library" || concept === "garden") {
    return `<div class="tv-v64-layout-hero4 is-stack-mode">
      <div id="tvVocabHeroCard63" class="tv-v64-hero-panel is-pop-in">
        ${buildVocabCardHtml64(heroItem, concept, "hero", 0, true)}
      </div>
      <div class="tv-v64-side-stack">
        ${others.map((it, idx) => buildVocabCardHtml64(it, concept, "side_stack", idx, false)).join("")}
      </div>
    </div>`;
  }

  // B) 1 Hero Left + 2x2 Grid Right (cosmic, ocean)
  if (concept === "cosmic" || concept === "ocean") {
    return `<div class="tv-v64-layout-hero4 is-2x2-mode">
      <div id="tvVocabHeroCard63" class="tv-v64-hero-panel is-pop-in">
        ${buildVocabCardHtml64(heroItem, concept, "hero", 0, true)}
      </div>
      ${concept === "cosmic" ? `<svg class="tv-v64-const-svg" viewBox="0 0 110 620" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="310" x2="110" y2="155" class="tv-v63-const-line" />
        <line x1="0" y1="310" x2="110" y2="465" class="tv-v63-const-line" />
        <circle cx="52" cy="310" r="8" class="tv-v63-const-star" />
      </svg>` : ""}
      <div class="tv-v64-side-2x2">
        ${others.map((it, idx) => buildVocabCardHtml64(it, concept, "side_2x2", idx, false)).join("")}
      </div>
    </div>`;
  }

  // C) 5-Card Curved 3D Fan Stage (flip) — active card ALWAYS rides center slot (pos 2)!
  if (concept === "flip") {
    const ordered = [];
    const n = items.length;
    for (let offset = -2; offset <= 2; offset++) {
      const idx = ((safeIdx + offset) % n + n) % n;
      ordered.push(items[idx]);
    }
    return `<div class="tv-v64-layout-fan">
      ${ordered.map((it, pos) => buildVocabCardHtml64(it, concept, "fan", pos, pos === 2)).join("")}
    </div>`;
  }

  // D) 3-Top + 2-Bottom Elevated Center Arena (cyber, rpg, dojo, stadium, aurora, forge)
  // Place active card prominently in Top-Center slot (slotPos 1) while rotating smoothly!
  const arranged = items.length >= 5
    ? [others[0], heroItem, others[1], others[2], others[3]]
    : items;
  const top3 = arranged.slice(0, 3);
  const bot2 = arranged.slice(3, 5);
  return `<div class="tv-v64-layout-32">
    <div class="tv-v64-row-top3">
      ${top3.map((it, pos) => buildVocabCardHtml64(it, concept, "arena32", pos, it.idx === safeIdx)).join("")}
    </div>
    <div class="tv-v64-row-bot2">
      ${bot2.map((it, pos) => buildVocabCardHtml64(it, concept, "arena32", pos + 3, it.idx === safeIdx)).join("")}
    </div>
  </div>`;
}

// Override Slide A Renderer (`renderVocabSlide63`) with 12 Preview-Faithful 3D Architectures!
renderVocabSlide63 = function (an) {
  const concept = resolveActiveVocabConcept63();
  const cm = VOCAB_CONCEPT_META_63[concept] || VOCAB_CONCEPT_META_63.iznik;
  const bundle = getWeekly5VocabBundle63(an.bdt);
  const items = bundle.items;
  tvVocabLastItems63 = items;
  tvVocabActiveIdx63 = 0;

  return {
    totalPages: 1,
    durMs: 23000,
    slideMode: "vocab",
    vocabConcept: concept,
    confetti: false,
    redzone: false,
    stinger: `TÜRKÇE KÖŞESİ • ${cm.name}`,
    html: `<div class="tv-slide-wrap">
      <div class="tv-v64-stage is-concept-${concept}">
        <div class="tv-v64-top-ribbon-bar">
          <div class="tv-v64-ribbon-banner">
            <span class="tv-v64-rb-main">📚 HAFTANIN 5 TÜRKÇE KELİMESİ</span>
            <span class="tv-v64-rb-sep">•</span>
            <span class="tv-v64-rb-sub">${esc(bundle.monthLabel)} • ${bundle.wk}. HAFTA</span>
          </div>
          <span class="tv-v64-concept-chip">${esc(cm.name)}</span>
        </div>
        <div id="tvVocabDynamicStage64" class="tv-v64-stage-body">
          ${buildVocabStageInner64(items, concept, 0)}
        </div>
      </div>
    </div>`
  };
};

// Smooth 4.4s Active Word Rotation across ALL 12 Layouts!
startVocabSpotlight63 = function () {
  clearVocabTimers63();
  const items = tvVocabLastItems63;
  if (!items || items.length < 2) return;
  const concept = document.body.getAttribute("data-vocab-concept") || "iznik";
  tvVocabActiveIdx63 = 0;

  tvVocabHeroTimer63 = setInterval(() => {
    if (tvPaused) return;
    if (document.body.getAttribute("data-slide-mode") !== "vocab") {
      clearVocabTimers63();
      return;
    }
    tvVocabActiveIdx63 = (tvVocabActiveIdx63 + 1) % items.length;
    const host = $("tvVocabDynamicStage64");
    if (host) {
      host.innerHTML = buildVocabStageInner64(items, concept, tvVocabActiveIdx63);
    }
  }, 4400);
};


// ============================================================================
// v=ist98 TV MASTER STABILITY, FULL DUYURU TICKER & ZERO-FLICKER ENGINE:
// 1) Eliminates 1-second double-write flicker on Header & Program/Namaz Strip
// 2) Full DUYURU Footer Ticker: Özel Duyuru + Çarşamba Sohbet + Salı Aşır +
//    Perşembe Bürde + Cuma Aşır + Günlük Özet (Seamless continuous loop!)
// 3) Separated Ders Live Stat: `📖 Hafızlık: X/Y • 🌱 Hazırlık: A/B` (NEVER 0/0!)
// 4) Exact 1-second synchronized countdown between Top Strip & Ders Console
// 5) Self-Healing Slide Watchdog + Safe Error Guard (TV NEVER gets stuck!)
// ============================================================================

if (typeof CSS === "undefined" || typeof CSS.escape !== "function") {
  window.CSS = window.CSS || {};
  window.CSS.escape = function (val) { return String(val || "").replace(/[^a-zA-Z0-9_-]/g, "\\$&"); };
}

function formatDersSeparatedStat73(an) {
  const hafV = Number(an?.haf?.verdi) || 0;
  const hafTot = Number(an?.haf?.activeTarget ?? an?.haf?.total) || Math.max(hafV, (tvStudents || []).length);
  const hzV = Number(an?.hz?.verdi) || 0;
  const hzTot = Number(an?.hz?.activeTarget ?? an?.hz?.total) || Math.max(hzV, (tvHzStudents || []).length);
  if (hzTot > 0) {
    return `📖 Hafızlık: ${hafV}/${hafTot}  •  🌱 Hazırlık: ${hzV}/${hzTot}`;
  }
  return `📖 Hafızlık: ${hafV}/${hafTot} Talebe`;
}

function buildFullDuyuruTickerLine73(an) {
  const parts = [];
  const sn = tvConfig.specialNotice;
  if (sn && sn.active && String(sn.message || "").trim() && (!sn.expiresAt || Date.now() < Number(sn.expiresAt))) {
    parts.push(`📢 ${sn.title ? `${sn.title}: ` : ""}${String(sn.message).trim()}`);
  }
  if (tvConfig.tickerText && String(tvConfig.tickerText).trim()) {
    parts.push(`✨ ${String(tvConfig.tickerText).trim()}`);
  }
  if (an && an.manevi) {
    const m = an.manevi;
    if (m.mevzu) parts.push(`🎙️ Çarşamba Manevi Sohbet: ${m.mevzu} (${m.sohbetHoca || "Hoca"})`);
    if (m.saliHoca) parts.push(`📖 Salı Aşır-ı Şerif: ${m.saliHoca}`);
    if (m.burdeHoca) parts.push(`🕌 Perşembe Kaside-i Bürde: ${m.burdeHoca}`);
    if (m.cumaStudent) parts.push(`🌙 Cuma Aşır-ı Şerif: ${m.cumaStudent}${m.cumaGroup ? ` (${m.cumaGroup})` : ""}`);
  }
  if (an) {
    const hafV = Number(an.haf?.verdi) || 0;
    const hafT = Number(an.haf?.activeTarget ?? an.haf?.total) || (tvStudents || []).length;
    const hzV = Number(an.hz?.verdi) || 0;
    const hzT = Number(an.hz?.activeTarget ?? an.hz?.total) || (tvHzStudents || []).length;
    if (hafT > 0 || hzT > 0) {
      parts.push(`📊 Günlük Durum — Hafızlık: ${hafV}/${hafT}${hzT > 0 ? ` • Hazırlık: ${hzV}/${hzT}` : ""}`);
    }
  }
  return parts.length ? parts.join("   ❖   ") : "Jhenaidah Farukiye • Canlı Takip Panosu";
}

const _domTextCache73 = new Map();
function setTextIfChanged73(id, val) {
  const s = String(val ?? "");
  if (_domTextCache73.get(id) === s) return;
  const el = $(id);
  if (el) {
    el.textContent = s;
    _domTextCache73.set(id, s);
  }
}

updateProgramAndNamazStrip = function () {
  const bdt = getBdtNow();
  const strip = $("tvProgramStrip");
  const st = computeDersScheduleState58(bdt);

  let dersMode = "normal";
  let dersMsg = st.isWeekend ? "Hafta Sonu • Serbest Program" : "Bugünkü ders programı tamamlandı";
  if (st.activeSlot) {
    dersMode = "active";
    const remSec = Math.max(0, st.activeSlot.endSec - bdt.secs);
    dersMsg = `DERS DEVAM EDİYOR: ${st.activeSlot.title} • Bitişe ${fmtSec(remSec)}`;
  } else if (st.nextSlot) {
    const rem = Math.max(0, st.nextSlot.startSec - bdt.secs);
    if (rem <= 600) dersMode = "soon";
    dersMsg = `SIRADAKİ DERS: ${st.nextSlot.title} • ${fmtSecHhMm(st.nextSlot.startSec)} • ${fmtSec(rem)} kaldı`;
  }
  setTextIfChanged73("tvDersText", dersMsg);
  if (strip && strip.dataset.lastMode73 !== dersMode) {
    strip.dataset.lastMode73 = dersMode;
    strip.classList.toggle("is-soon", dersMode === "soon");
    strip.classList.toggle("is-active", dersMode === "active");
  }

  const namazSource = st.isWeekend ? calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d) : WEEKDAY_MADRASAH_NAMAZ;
  const namazList = namazSource.map(n => ({ ...n, sec: parseHhMmToSec(n.time), endSec: n.end ? parseHhMmToSec(n.end) : parseHhMmToSec(n.time) + 1200 })).sort((a, b) => a.sec - b.sec);
  const curN = namazList.find(n => bdt.secs >= n.sec && bdt.secs < n.endSec);
  const nextN = namazList.find(n => n.sec > bdt.secs) || namazList[0];
  let namazMsg = "";
  if (curN) {
    namazMsg = `DEVAM EDİYOR: ${curN.name}${st.isWeekend ? " Vakti" : ""}`;
  } else if (nextN) {
    const diff = nextN.sec > bdt.secs ? (nextN.sec - bdt.secs) : (86400 - bdt.secs + nextN.sec);
    namazMsg = `${st.isWeekend ? "GENEL VAKİT" : "SIRADAKİ NAMAZ"}: ${nextN.name} • ${nextN.time} • ${fmtSec(diff)} kaldı`;
  }
  setTextIfChanged73("tvNamazText", namazMsg);

  const wantDayScrim = bdt.mins >= 660 && bdt.mins < 1080;
  if (document.body.classList.contains("is-daytime-scrim") !== wantDayScrim) {
    document.body.classList.toggle("is-daytime-scrim", wantDayScrim);
  }
  const nextTh = resolveAutoTheme(bdt);
  if (tvConfig.theme !== nextTh) {
    tvConfig.theme = nextTh;
    applyThemeAttributes();
  }
};

updateHeaderClockAndTicker = function (an) {
  const bdt = getBdtNow();
  setTextIfChanged73("tvDateDisplay", bdt.dateText);
  setTextIfChanged73("tvClockDisplay", `${bdt.hh}:${bdt.mm}`);
  updateProgramAndNamazStrip();

  if (an) {
    const line = buildFullDuyuruTickerLine73(an);
    const tr = $("tvTickerTrack");
    if (tr && tr.dataset.last !== line) {
      tr.dataset.last = line;
      const durSec = Math.max(26, Math.min(75, Math.round(line.length * 0.24)));
      tr.style.animationDuration = `${durSec}s`;
      tr.innerHTML = `<span class="tv-tick-seg">${esc(line)}</span><span class="tv-tick-seg" aria-hidden="true">${esc(line)}</span>`;
    }
  }
};

const _origRenderDers73 = renderDersActiveSlide58;
renderDersActiveSlide58 = function (an) {
  const out = _origRenderDers73(an);
  const sepStat = formatDersSeparatedStat73(an);
  if (out && typeof out.html === "string") {
    out.html = out.html.replace(
      /(<div id="tvDersLiveStat58" class="tv-ders-live-stat">)[^<]*(<\/div>)/,
      `$1${esc(sepStat)}$2`
    );
  }
  return out;
};

const _origTickDers73 = tickDersStageInPlace58;
tickDersStageInPlace58 = function () {
  _origTickDers73();
  if (!$("tvDersStageRoot58")) return;
  try {
    const an = computeAllTvAnalytics();
    setTextIfChanged73("tvDersLiveStat58", formatDersSeparatedStat73(an));
  } catch (_) {}
};

let _lastSlideHeartbeat73 = Date.now();
const _origShowSlide73 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  _lastSlideHeartbeat73 = Date.now();
  try {
    const res = _origShowSlide73(resetSub, useStinger);
    if ($("tvDersLiveStat58")) {
      setTextIfChanged73("tvDersLiveStat58", formatDersSeparatedStat73(computeAllTvAnalytics()));
    }
    return res;
  } catch (err) {
    console.warn("TV slide recovery:", err);
    clearTimeout(tvSlideTimer);
    if (!tvPaused) {
      tvSlideTimer = setTimeout(() => {
        tvSlideIdx = (tvSlideIdx + 1) % Math.max(1, tvSlides.length);
        showCurrentSlide(true, false);
      }, 4000);
    }
  }
};

// [ist98] Replaced by unified page-aware Anti-Stuck Watchdog (`_slideAnchorPageKey93`)


// ============================================================================
// v=ist98 HAFTA SONU (CUMARTESİ 14:00 – YEREL YATSI -> UYKU) + 3 DİL (TR/BN/EN)
// + 4+1 HEYECANLI BABAK (HOCA FOTO PODİUM • AI HEROİK • AI REFLEKTİF • HS VİDEO)
// + DERS DEVAM EDİYOR: 15 GERÇEK SANTRİ POSTERİ (3 SANTRİ / OTURUM ROTASYONU)
// ============================================================================

const HS74_LANG_ORDER = ["tr", "bn", "en"];
let tvDemoForceHaftaSonu74 = false;
let tvDemoHsLangPref74 = "auto"; // "auto" | "tr" | "bn" | "en"
let tvHsLangCycleIdx74 = 0;
let tvWasHaftaSonu74 = null;
let tvHsRevealTimers74 = [];

DEFAULT_TV_CONFIG.hsAiMedia = { hero: {}, sad: {}, hoca: {}, dersSlots: [] };
DEFAULT_TV_CONFIG.hsConfig = {
  enabled: true,
  startTime: "14:00",
  videoEnabled: false,
  videoTitle: "🏆 Haftanın Büyük Finali • Özel Video",
  videoUrl: "",
  videoMuted: false,
  previewUntil: 0,
  countdownSec: 15,
  muhLayout: "auto",
  audio: {}
};

const _origNormalizeTvConfig74 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormalizeTvConfig74(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};

  const mRaw = (meta.hs_ai_media && typeof meta.hs_ai_media === "object") ? meta.hs_ai_media : {};
  out.hsAiMedia = {
    hero: (mRaw.hero && typeof mRaw.hero === "object") ? mRaw.hero : {},
    sad: (mRaw.sad && typeof mRaw.sad === "object") ? mRaw.sad : {},
    hoca: (mRaw.hoca && typeof mRaw.hoca === "object") ? mRaw.hoca : {},
    dersSlots: Array.isArray(mRaw.dersSlots) ? mRaw.dersSlots : []
  };

  const hc = (meta.hs_config && typeof meta.hs_config === "object") ? meta.hs_config : {};
  out.hsConfig = {
    enabled: hc.enabled !== false,
    startTime: /^\d{1,2}:\d{2}$/.test(String(hc.startTime || "")) ? String(hc.startTime) : "14:00",
    videoEnabled: Boolean(hc.videoEnabled),
    videoTitle: String(hc.videoTitle || "🏆 Haftanın Büyük Finali • Özel Video").trim(),
    videoUrl: String(hc.videoUrl || "").trim(),
    videoMuted: Boolean(hc.videoMuted),
    previewUntil: Number(hc.previewUntil) || 0
  };
  return out;
};

// Local Saturday Isha (Yatsı) time in seconds from calcJhenaidahWeekendPrayers
function getSaturdayLocalIshaSec74(bdt) {
  try {
    const list = calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d);
    const yatsi = list.find(x => x.name === "Yatsı") || list[list.length - 1];
    if (yatsi && yatsi.time) return parseHhMmToSec(yatsi.time);
  } catch (_) {}
  return 19 * 3600 + 30 * 60;
}

function isHaftaSonuActiveNow74(bdt) {
  if (tvDemoForceHaftaSonu74) return true;
  if (IS_DEMO_MODE) return false;
  const hc = tvConfig.hsConfig || DEFAULT_TV_CONFIG.hsConfig;
  if (hc.previewUntil && Date.now() < hc.previewUntil) return true;
  if (hc.enabled === false) return false;
  if (bdt.dow !== 6) return false; // Strictly Saturday!
  const startSec = parseHhMmToSec(hc.startTime || "14:00");
  const ishaSec = getSaturdayLocalIshaSec74(bdt);
  return bdt.secs >= startSec && bdt.secs < ishaSec;
}

// Saturday after local Isha (+ 15 min Namaz screen) -> immediately enter Sleep / Rest Screen!
const _origIsSleep74 = isSleepWindowNow50;
isSleepWindowNow50 = function (bdt) {
  if (tvDemoForceHaftaSonu74) return false;
  if (!IS_DEMO_MODE && bdt.dow === 6 && tvConfig.hsConfig && tvConfig.hsConfig.enabled !== false) {
    const hc = tvConfig.hsConfig;
    if (!(hc.previewUntil && Date.now() < hc.previewUntil)) {
      const ishaEndSec = getSaturdayLocalIshaSec74(bdt) + 900; // 15 min after Isha adhan
      if (bdt.secs >= ishaEndSec) return true;
    }
  }
  return _origIsSleep74(bdt);
};

// 3-Language Dictionary (TR • BN • EN) — Rotates cleanly per complete cycle!
const HS74_I18N = {
  tr: {
    badge: "🇹🇷 TÜRKÇE • HAFTA SONU FİNALİ",
    modePill: "HAFTA SONU ÖZEL",
    b1Kicker: "BABAK 1 • HAFTANIN BÜYÜK FİNALİ",
    b1Title: "BU HAFTANIN GENEL PERFORMANS SONUÇLARI",
    b1Sub: "Pazartesi – Cumartesi tüm derslerin heyecan verici haftalık bilançosu",
    hafLabel: "HAFIZLIK BÖLÜMÜ",
    hzLabel: "HAZIRLIK EZBER",
    vsPrev: "Geçen Haftaya Göre",
    verdi: "Verdi",
    vermedi: "Vermedi",
    zeroStars: "%100 Sıfır Zayiat Yıldız",
    b2Kicker: "BABAK 2 • ŞAMPİYONLUK PODYUMU",
    b2Title: "HAFTANIN EN BAŞARILI GRUPLARI VE HOCALARI",
    b2Sub: "3. sıradan şampiyonluğa doğru nefes kesen grup sıralaması",
    rank3: "🥉 3. SIRA",
    rank2: "🥈 2. SIRA",
    rank1: "👑 HAFTANIN ŞAMPİYONU",
    hocaLbl: "Grup Hocası",
    b3Kicker: "BABAK 3 • ŞEREF KÜRSÜSÜ",
    b3Title: "%100 SIFIR ZAYİAT • HAFTANIN KAHRAMANLARI",
    b3Sub: "Hafta boyunca tek bir ders bile kaçırmayan azimli hafızlarımız",
    b3Empty: "Bu hafta sıfır zayiat yıldızları hazırlanıyor",
    mileRibbon: "🎉 BU HAFTA CÜZ / TUR ATLAYANLAR:",
    b4Kicker: "BABAK 4 • HAFTANIN MUHASEBESİ VE DİRİLİŞ",
    b4Title: "PAZARTESİ DAHA GÜÇLÜ DÖNME VAKTİ!",
    b4Sub: "Bu hafta eksik kalan derslerimizi telafi edip yeni haftaya zirveden başlayalım",
    b4Quote: "“Her yeni hafta, Allah’ın izniyle yeniden ayağa kalkmak ve Kur’an’a daha sıkı sarılmak için bir fırsattır.”",
    b4Miss: "Eksik Ders",
    b4AllOk: "ELHAMDÜLİLLAH • BU HAFTA EKSİK VEREN YOK!",
    b5Title: "HAFTA SONU ÖZEL KAPANIŞ VİDEOSU"
  },
  bn: {
    badge: "🇧🇩 বাংলা • সাপ্তাহিক মহা-ফাইনাল",
    modePill: "সাপ্তাহিক বিশেষ পর্ব",
    b1Kicker: "পর্ব ১ • সাপ্তাহিক ফলাফল ঘোষণা",
    b1Title: "এই সপ্তাহের সার্বিক পড়া ও অগ্রগতির ফলাফল",
    b1Sub: "সোমবার থেকে শনিবার পর্যন্ত সারা সপ্তাহের সবকের চূড়ান্ত হিসাব",
    hafLabel: "হিফজ বিভাগ",
    hzLabel: "হাজিরলিক (ইজবার)",
    vsPrev: "গত সপ্তাহের তুলনায়",
    verdi: "সবক দিয়েছে",
    vermedi: "সবক দেয়নি",
    zeroStars: "১০০% শতভাগ সফল তারকা",
    b2Kicker: "পর্ব ২ • চ্যাম্পিয়ন গ্রুপ ও উস্তাদ পডিয়াম",
    b2Title: "সপ্তাহের সেরা গ্রুপ এবং সম্মানিত শ্রেণি শিক্ষকবৃন্দ",
    b2Sub: "তৃতীয় স্থান থেকে চ্যাম্পিয়নশিপ পর্যন্ত রোমাঞ্চকর ফলাফল",
    rank3: "🥉 ৩য় স্থান",
    rank2: "🥈 ২য় স্থান",
    rank1: "👑 সপ্তাহের চ্যাম্পিয়ন",
    hocaLbl: "গ্রুপ উস্তাদ",
    b3Kicker: "পর্ব ৩ • গৌরবময় তারকা মঞ্চ",
    b3Title: "১০০% শতভাগ সফল • সপ্তাহের সেরা হিফজ বীরগণ",
    b3Sub: "যারা পুরো সপ্তাহে একটি সবকও মিস করেনি — মাশাআল্লাহ!",
    b3Empty: "এই সপ্তাহের তারকা তালিকা প্রস্তুত হচ্ছে",
    mileRibbon: "🎉 এই সপ্তাহে নতুন পারা / তুর অর্জনকারী:",
    b4Kicker: "পর্ব ৪ • আত্মসমালোচনা ও ঘুরে দাঁড়ানোর আহ্বান",
    b4Title: "আগামী সোমবার নতুন উদ্যমে ফিরে আসার পালা!",
    b4Sub: "এই সপ্তাহের ঘাটতি কাটিয়ে নতুন সপ্তাহে আরও দৃঢ় মনোযোগ দিয়ে শুরু করি",
    b4Quote: "“প্রতিটি নতুন সপ্তাহ আল্লাহর রহমতে আবার ঘুরে দাঁড়ানোর এবং কুরআনকে আরও দৃঢ়ভাবে আঁকড়ে ধরার সুবর্ণ সুযোগ।”",
    b4Miss: "সবক বাকি",
    b4AllOk: "আলহামদুলিল্লাহ • এই সপ্তাহে কারও সবক বাকি নেই!",
    b5Title: "সাপ্তাহিক ফাইনাল বিশেষ ভিডিও"
  },
  en: {
    badge: "🇬🇧 ENGLISH • WEEKEND GRAND FINALE",
    modePill: "WEEKEND SPECIAL",
    b1Kicker: "ACT 1 • WEEKLY GRAND FINALE",
    b1Title: "THIS WEEK'S OVERALL ACHIEVEMENT REPORT",
    b1Sub: "Full Monday–Saturday thrilling wrap-up of Hifz & Hazırlık progress",
    hafLabel: "HAFIZLIK DIVISION",
    hzLabel: "HAZIRLIK EZBER",
    vsPrev: "vs Last Week",
    verdi: "Completed",
    vermedi: "Missed",
    zeroStars: "100% Zero-Miss Stars",
    b2Kicker: "ACT 2 • CHAMPIONSHIP PODIUM",
    b2Title: "TOP PERFORMING GROUPS & RESPECTED TEACHERS",
    b2Sub: "Suspenseful countdown from 3rd place to our Weekly Champions",
    rank3: "🥉 3RD PLACE",
    rank2: "🥈 2ND PLACE",
    rank1: "👑 WEEKLY CHAMPIONS",
    hocaLbl: "Group Teacher",
    b3Kicker: "ACT 3 • HALL OF HEROES",
    b3Title: "100% ZERO-MISS • HEROES OF THE WEEK",
    b3Sub: "Dedicated students who completed every single lesson without a miss",
    b3Empty: "Preparing this week's zero-miss heroes",
    mileRibbon: "🎉 WEEKLY JUZ / TUR MILESTONES:",
    b4Kicker: "ACT 4 • REFLECTION & MONDAY COMEBACK",
    b4Title: "TIME TO RISE STRONGER THIS MONDAY!",
    b4Sub: "Let us turn this week's missed lessons into determination for the new week",
    b4Quote: "“Every new week is a fresh gift from Allah to rise stronger and hold closer to the Noble Qur'an.”",
    b4Miss: "Missed",
    b4AllOk: "ALHAMDULILLAH • ZERO MISSED LESSONS THIS WEEK!",
    b5Title: "WEEKEND FINALE SPECIAL VIDEO"
  }
};

function getActiveHsLang74() {
  if (IS_DEMO_MODE && tvDemoHsLangPref74 !== "auto" && HS74_I18N[tvDemoHsLangPref74]) {
    return tvDemoHsLangPref74;
  }
  return HS74_LANG_ORDER[tvHsLangCycleIdx74 % HS74_LANG_ORDER.length];
}

// Compute Weekly Grand Finale analytics (this week vs previous week, group rankings with Hoca info, stars & muhasabah!)
function computeHaftaSonuAnalytics74(an) {
  const curMon = an.weekMon;
  const curEnd = addDaysISO(curMon, 5); // Mon..Sat
  const prevMon = addDaysISO(curMon, -7);
  const prevEnd = addDaysISO(prevMon, 5);

  const hafMap = new Map();
  (tvLogs || []).forEach(l => { const k = l.studentId || l.sid; if (l.date && k) hafMap.set(`${l.date}__${k}`, l.status); });
  const hzMap = new Map();
  (tvHzLogs || []).forEach(l => { const k = l.studentId || l.sid; if (l.date && k) hzMap.set(`${l.date}__${k}`, l.status); });

  function sumRange(list, map, monISO, endISO, isHz) {
    let v = 0, n = 0;
    list.forEach(st => {
      const gid = isHz ? (st.group || "HAZIRLIK") : st.group;
      let d = monISO;
      while (d <= endISO) {
        if (!isHolidayForGroup(gid, d)) {
          const status = map.get(`${d}__${st.id}`) || "";
          if (isVerdi(status)) v++;
          else if (isVermedi(status)) n++;
        }
        d = addDaysISO(d, 1);
      }
    });
    const tot = v + n;
    return { v, n, tot, pct: tot > 0 ? Math.round((v / tot) * 100) : 0 };
  }

  const curHaf = sumRange(tvStudents || [], hafMap, curMon, curEnd, false);
  const prevHaf = sumRange(tvStudents || [], hafMap, prevMon, prevEnd, false);
  const curHz = sumRange(tvHzStudents || [], hzMap, curMon, curEnd, true);
  const prevHz = sumRange(tvHzStudents || [], hzMap, prevMon, prevEnd, true);

  const hafDelta = (curHaf.tot > 0 && prevHaf.tot > 0) ? (curHaf.pct - prevHaf.pct) : null;
  const hzDelta = (curHz.tot > 0 && prevHz.tot > 0) ? (curHz.pct - prevHz.pct) : null;

  const media = tvConfig.hsAiMedia || DEFAULT_TV_CONFIG.hsAiMedia;
  const grpBoard = (an.raceStandings || []).map(r => {
    const gObj = (tvGroups || []).find(g => g.id === r.id) || {};
    return {
      id: r.id,
      title: r.title || gObj.title || r.id,
      leader: gObj.leader || "Hoca",
      pct: Number(r.pct) || 0,
      verdi: Number(r.verdi) || 0,
      hocaPhoto: (media.hoca && media.hoca[r.id]) || ""
    };
  }).sort((a, b) => (b.pct - a.pct) || (b.verdi - a.verdi));

  const stars = (an.weeklyStars || []).map(st => ({
    ...st,
    aiHeroUrl: (media.hero && media.hero[st.id]) || st.photoUrl || ""
  }));

  const muhasabah = (an.weeklyFlagged || []).map(st => ({
    ...st,
    aiSadUrl: (media.sad && media.sad[st.id]) || st.photoUrl || ""
  })).sort((a, b) => (b.weeklyVermedi - a.weeklyVermedi) || (b.streak - a.streak));

  const weekMilestones = (Array.isArray(tvConfig.juzMilestones) ? tvConfig.juzMilestones : [])
    .filter(m => m && m.dateISO && m.dateISO >= curMon)
    .slice(-6);

  return { curHaf, prevHaf, hafDelta, curHz, prevHz, hzDelta, grpBoard, stars, muhasabah, weekMilestones };
}

function clearHs74RevealTimers() {
  tvHsRevealTimers74.forEach(t => clearTimeout(t));
  tvHsRevealTimers74 = [];
}

// --- ACT 1: WEEKLY SCORE & PREVIOUS-WEEK COMPARISON ---
function renderHsAct1Score74(an, hs, L) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "▲ +" : "▼ "}${d}%`;
  const renderDivCard = (title, cur, prev, delta, isHz) => {
    const circ = 2 * Math.PI * 66;
    const off = (circ * (1 - cur.pct / 100)).toFixed(1);
    const dCls = delta === null ? "" : (delta >= 0 ? "is-up" : "is-down");
    return `<div class="hs74-div-card ${isHz ? "is-hz" : ""}">
      <div class="hs74-div-kicker">${esc(title)}</div>
      <div class="hs74-div-body">
        <div class="hs74-ring-wrap">
          <svg viewBox="0 0 160 160" class="hs74-ring-svg">
            <circle cx="80" cy="80" r="66" class="hs74-ring-bg"></circle>
            <circle cx="80" cy="80" r="66" class="hs74-ring-fg ${isHz ? "is-hz" : ""}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off}"></circle>
          </svg>
          <div class="hs74-ring-val" data-countup="${cur.pct}" data-prefix="%">%${cur.pct}</div>
        </div>
        <div class="hs74-div-metrics">
          <div class="hs74-delta-pill ${dCls}">${esc(L.vsPrev)}: <strong>${esc(fmtD(delta))}</strong> ${prev.tot > 0 ? `(%${prev.pct})` : ""}</div>
          <div class="hs74-stat-grid">
            <div class="hs74-stat-box is-ok"><span>${esc(L.verdi)}</span><strong data-countup="${cur.v}">${cur.v}</strong></div>
            <div class="hs74-stat-box is-no"><span>${esc(L.vermedi)}</span><strong data-countup="${cur.n}">${cur.n}</strong></div>
          </div>
        </div>
      </div>
    </div>`;
  };

  return {
    totalPages: 1,
    durMs: 17000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    stinger: L.modePill,
    html: `<div class="tv-slide-wrap hs74-stage">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker">${esc(L.b1Kicker)}</div>
          <div class="hs74-title">${esc(L.b1Title)}</div>
          <div class="hs74-sub">${esc(L.b1Sub)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>

      <div class="hs74-act1-grid">
        ${renderDivCard(L.hafLabel, hs.curHaf, hs.prevHaf, hs.hafDelta, false)}
        ${renderDivCard(L.hzLabel, hs.curHz, hs.prevHz, hs.hzDelta, true)}
      </div>

      <div class="hs74-act1-footer-strip">
        <div class="hs74-foot-chip">🌟 <strong>${hs.stars.length}</strong> ${esc(L.zeroStars)}</div>
        <div class="hs74-foot-chip">📅 ${esc(an.weekRange || "")}</div>
        <div class="hs74-foot-chip">🏆 ${esc(hs.grpBoard[0] ? `${hs.grpBoard[0].title} (%${hs.grpBoard[0].pct})` : "—")}</div>
      </div>
    </div>`
  };
}

// --- ACT 2: SUSPENSEFUL GROUP CHAMPION REVEAL + HOCA PHOTOS + GRAND PODIUM ---
function renderHsAct2Groups74(an, hs, L) {
  const top3 = hs.grpBoard.slice(0, 3);
  const rest = hs.grpBoard.slice(3);
  const ordered = [];
  if (top3[1]) ordered.push({ g: top3[1], rank: 2, cls: "is-r2", lbl: L.rank2, step: "2" });
  if (top3[0]) ordered.push({ g: top3[0], rank: 1, cls: "is-r1", lbl: L.rank1, step: "1" });
  if (top3[2]) ordered.push({ g: top3[2], rank: 3, cls: "is-r3", lbl: L.rank3, step: "3" });

  return {
    totalPages: 1,
    durMs: 21000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    stinger: L.b2Kicker,
    html: `<div class="tv-slide-wrap hs74-stage">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker">${esc(L.b2Kicker)}</div>
          <div class="hs74-title">${esc(L.b2Title)}</div>
          <div class="hs74-sub">${esc(L.b2Sub)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>

      <div id="hs74PodiumArena" class="hs74-podium-arena">
        ${ordered.map(({ g, cls, lbl, step }) => `
          <div class="hs74-pod-col ${cls} is-await" data-hs-reveal="${step}">
            <div class="hs74-pod-badge">${esc(lbl)}</div>
            <div class="hs74-hoca-frame">
              ${g.hocaPhoto
                ? `<img src="${esc(g.hocaPhoto)}" alt="${esc(g.leader)}" />`
                : `<div class="tv-coin-avatar">${esc(getInitials(g.leader || g.title))}</div>`}
            </div>
            <div class="hs74-pod-grp">${esc(g.title)}</div>
            <div class="hs74-pod-hoca">${esc(L.hocaLbl)}: ${esc(g.leader)}</div>
            <div class="hs74-pod-score">%${g.pct}</div>
            <div class="hs74-pod-sub">✅ ${g.verdi} ${esc(L.verdi)}</div>
            <div class="hs74-pod-pedestal">${step}</div>
          </div>
        `).join("")}
      </div>

      ${rest.length ? `<div class="hs74-other-grps">
        ${rest.map((g, i) => `<span class="hs74-other-chip">#${i + 4} <strong>${esc(g.title)}</strong> (${esc(g.leader)}) • %${g.pct}</span>`).join("")}
      </div>` : ""}
    </div>`
  };
}

function startHs74PodiumSuspenseReveal() {
  clearHs74RevealTimers();
  const arena = $("hs74PodiumArena");
  if (!arena) return;
  const reveal = (stepNum, chimeKind) => {
    const el = arena.querySelector(`[data-hs-reveal="${stepNum}"]`);
    if (el) {
      el.classList.remove("is-await");
      el.classList.add("is-revealed");
      if (chimeKind) playSoftChime50(chimeKind);
    }
  };
  // Suspenseful cadence: #3 at 0.7s -> #2 at 3.2s -> #1 GRAND CHAMPION at 6.4s!
  tvHsRevealTimers74.push(setTimeout(() => reveal("3", "gentle"), 700));
  tvHsRevealTimers74.push(setTimeout(() => reveal("2", "podium"), 3200));
  tvHsRevealTimers74.push(setTimeout(() => {
    reveal("1", "celebrate");
    if (typeof triggerMorningGoldSparkBurst58 === "function") triggerMorningGoldSparkBurst58(true);
  }, 6400));
}

// --- ACT 3: %100 ZERO-MISS HEROES (AI HEROIC PORTRAITS + CÜZ/TUR MILESTONES) ---
function renderHsAct3Stars74(an, hs, L, subPage) {
  const list = hs.stars;
  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const slice = list.slice((subPage % totalPages) * perPage, ((subPage % totalPages) + 1) * perPage);

  return {
    totalPages,
    durMs: 16000,
    slideMode: "stars",
    confetti: list.length > 0,
    redzone: false,
    stinger: L.b3Kicker,
    html: `<div class="tv-slide-wrap hs74-stage">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker">${esc(L.b3Kicker)}</div>
          <div class="hs74-title">${esc(L.b3Title)}</div>
          <div class="hs74-sub">${esc(L.b3Sub)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}${totalPages > 1 ? ` • ${(subPage % totalPages) + 1}/${totalPages}` : ""}</span>
      </div>

      ${slice.length ? `<div class="hs74-hero-grid">
        ${slice.map((st, idx) => `<div class="hs74-hero-card tv-stagger-left" style="--d:${idx * 90}ms;">
          <div class="hs74-hero-photo">
            ${st.aiHeroUrl
              ? `<img src="${esc(st.aiHeroUrl)}" alt="${esc(st.name)}" />`
              : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}
            <span class="hs74-hero-star-tag">★ %100</span>
          </div>
          <div class="hs74-hero-meta">
            <div class="hs74-hero-name">${esc(st.name)}</div>
            <div class="hs74-hero-grp">${esc(st.groupTitle)} • ${st.daysVerdi} ${esc(L.verdi)}</div>
          </div>
        </div>`).join("")}
      </div>` : `<div class="tv-center-state"><div class="tv-center-title">🌟 ${esc(L.b3Empty)}</div></div>`}

      ${hs.weekMilestones.length ? `<div class="hs74-mile-ribbon">
        <strong>${esc(L.mileRibbon)}</strong>
        ${hs.weekMilestones.map(m => `<span class="hs74-mile-chip">${esc(m.name)} • ${esc(m.label)}</span>`).join("")}
      </div>` : ""}
    </div>`
  };
}

// --- ACT 4: CINEMATIC MUHASABAH & COMEBACK STAGE (AI REFLECTIVE PORTRAITS • HIDDEN IN GUEST MODE!) ---
function renderHsAct4Muhasabah74(an, hs, L, subPage) {
  const list = hs.muhasabah;
  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const slice = list.slice((subPage % totalPages) * perPage, ((subPage % totalPages) + 1) * perPage);

  return {
    totalPages,
    durMs: 17000,
    slideMode: "redzone",
    concept: "storm",
    confetti: false,
    redzone: list.length > 0,
    isRed: true,
    stinger: L.b4Kicker,
    html: `<div class="tv-slide-wrap hs74-stage hs74-muhasabah-stage">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker is-muh">${esc(L.b4Kicker)}</div>
          <div class="hs74-title is-muh">${esc(L.b4Title)}</div>
          <div class="hs74-sub">${esc(L.b4Sub)}</div>
        </div>
        <span class="hs74-lang-pill is-muh">${esc(L.badge)}${totalPages > 1 ? ` • ${(subPage % totalPages) + 1}/${totalPages}` : ""}</span>
      </div>

      ${slice.length ? `<div class="hs74-muh-grid">
        ${slice.map((st, idx) => `<div class="hs74-muh-card tv-stagger-left" style="--d:${idx * 95}ms;">
          <div class="hs74-muh-photo">
            ${st.aiSadUrl
              ? `<img src="${esc(st.aiSadUrl)}" alt="${esc(st.name)}" />`
              : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}
            <span class="hs74-muh-miss-tag">${st.weeklyVermedi}x ${esc(L.b4Miss)}</span>
          </div>
          <div class="hs74-muh-info">
            <div class="hs74-muh-name">${esc(st.name)}</div>
            <div class="hs74-muh-grp">${esc(st.groupTitle)}</div>
            ${st.missedDays && st.missedDays.length ? `<div class="hs74-muh-days">${esc(st.missedDays.join(" • "))}</div>` : ""}
          </div>
        </div>`).join("")}
      </div>` : `<div class="tv-center-state" style="border-color:#34d399;"><div class="tv-center-title" style="color:#6ee7b7;">${esc(L.b4AllOk)}</div></div>`}

      <div class="hs74-muh-quote">${esc(L.b4Quote)}</div>
    </div>`
  };
}

// --- ACT 5: DEDICATED HAFTA SONU SPECIAL VIDEO (OPTIONAL ON/OFF) ---
function renderHsAct5Video74(L) {
  const hc = tvConfig.hsConfig || DEFAULT_TV_CONFIG.hsConfig;
  const url = String(hc.videoUrl || "").trim();
  const title = hc.videoTitle || L.b5Title;
  const muted = Boolean(hc.videoMuted);
  return {
    totalPages: 1,
    durMs: 300000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    isVideo: true,
    stinger: L.b5Title,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(title)}</span></div>
        <span id="tvVideoLivePill" class="tv-slide-pill">${esc(L.badge)}</span>
      </div>
      <div class="tv-video-theater">
        <div class="tv-video-frame-52">
          <video id="tvSpecialVideoEl" src="${esc(url)}" autoplay playsinline ${muted ? "muted" : ""}></video>
          <span class="tv-video-sound-pill">${muted ? "🔇 Sessiz" : "🔊 Sesli"}</span>
          <div class="tv-video-bar-wrap">
            <span id="tvVideoTimeLbl" class="tv-video-time-lbl">00:00 / --:--</span>
            <div class="tv-video-prog-rail"><div id="tvVideoProgFill" class="tv-video-prog-fill"></div></div>
          </div>
        </div>
      </div>
    </div>`
  };
}

// --- WIRE HAFTA SONU EXCLUSIVE PLAYLIST INTO buildActiveSlidesList, renderSlideHtml & showCurrentSlide ---
const _origBuildSlides74 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  if (getActiveHolidayInfo62(an.bdt).active) return ["holiday_day"];
  if (isHaftaSonuActiveNow74(an.bdt)) {
    const seq = ["hs_score", "hs_groups", "hs_stars"];
    if (!tvConfig.guestMode) seq.push("hs_muhasabah");
    const hc = tvConfig.hsConfig || DEFAULT_TV_CONFIG.hsConfig;
    if (hc.videoEnabled && hc.videoUrl) seq.push("hs_video");
    return seq;
  }
  return _origBuildSlides74(an);
};

const _origRenderSlide74 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key && key.startsWith("hs_")) {
    const langKey = getActiveHsLang74();
    const L = HS74_I18N[langKey] || HS74_I18N.tr;
    const hs = computeHaftaSonuAnalytics74(an);
    if (key === "hs_score") return renderHsAct1Score74(an, hs, L);
    if (key === "hs_groups") return renderHsAct2Groups74(an, hs, L);
    if (key === "hs_stars") return renderHsAct3Stars74(an, hs, L, subPage);
    if (key === "hs_muhasabah") return renderHsAct4Muhasabah74(an, hs, L, subPage);
    if (key === "hs_video") return renderHsAct5Video74(L);
  }
  return _origRenderSlide74(key, an, subPage);
};

let _lastHsTourCount74 = -1;
const _origShowSlide74 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearHs74RevealTimers();
  // Rotate language cleanly every full Hafta Sonu cycle (TR -> BN -> EN)
  if (tvSlides && tvSlides[0] === "hs_score" && tvTourCount !== _lastHsTourCount74) {
    if (_lastHsTourCount74 >= 0) tvHsLangCycleIdx74 = (tvHsLangCycleIdx74 + 1) % HS74_LANG_ORDER.length;
    _lastHsTourCount74 = tvTourCount;
  }
  const res = _origShowSlide74(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  const delay = (!useStinger || tvConfig.animMode === "sabit") ? 60 : 350;
  if (key === "hs_groups") {
    tvHsRevealTimers74.push(setTimeout(startHs74PodiumSuspenseReveal, delay));
  } else if (key === "hs_video") {
    clearTimeout(tvSlideTimer);
    setTimeout(attachCinemaVideoController52, delay);
  }
  return res;
};

// Transition automatically into/out of Hafta Sonu at 14:00 & at Local Isha!
const _origUpdateOverlays74 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origUpdateOverlays74();
  const bdt = getBdtNow();
  const nowHs = isHaftaSonuActiveNow74(bdt);
  if (!tvUnlocked) return;
  if (tvWasHaftaSonu74 !== null && nowHs !== tvWasHaftaSonu74) {
    tvWasHaftaSonu74 = nowHs;
    tvSlideIdx = 0;
    tvHsLangCycleIdx74 = 0;
    showCurrentSlide(true, true);
  } else if (tvWasHaftaSonu74 === null) {
    tvWasHaftaSonu74 = nowHs;
  }
};

// ============================================================================
// PART 2: DERS DEVAM EDİYOR — 15 REAL SANTRI POSTERS (ROTATING PER CLASS SESSION!)
// ============================================================================
function resolveActiveDersSantriPoster74(bdt) {
  const media = tvConfig.hsAiMedia || DEFAULT_TV_CONFIG.hsAiMedia;
  const uploaded = (media.dersSlots || [])
    .map((sl, idx) => ({ slotNum: idx + 1, url: String(sl?.url || "").trim(), names: Array.isArray(sl?.names) ? sl.names.filter(Boolean) : [] }))
    .filter(x => Boolean(x.url));
  if (!uploaded.length) return null;

  // Deterministic session index across days: 8 sessions/day -> 15 posters rotate evenly every ~2 active days!
  const daySeed = Math.floor(Date.UTC(bdt.y, bdt.m, bdt.d) / 86400000);
  const st = computeDersScheduleState58(bdt);
  const slotIdx = (st.activeSlot && Number(st.activeSlot.slotIdx)) ? (Number(st.activeSlot.slotIdx) - 1) : 0;
  const pickIdx = ((daySeed * 8 + slotIdx) % uploaded.length + uploaded.length) % uploaded.length;
  return { ...uploaded[pickIdx], pos: pickIdx + 1, totalUploaded: uploaded.length };
}

function applyDersSantriPosterBg74(bdt) {
  const thKey = document.body.getAttribute("data-ders-theme") || "";
  const isDers = document.body.getAttribute("data-slide-mode") === "ders";
  const poster = (isDers && thKey === "santri") ? resolveActiveDersSantriPoster74(bdt) : null;
  if (poster) {
    document.body.style.setProperty("--tv-ders-custom-poster-74", `url("${poster.url}")`);
    document.body.classList.add("has-ders-custom-poster-74");
    const pill = $("tvDersThemePill58");
    if (pill) {
      const lbl = poster.names.length
        ? `🕌 ${poster.names.join(" • ")} (${poster.pos}/${poster.totalUploaded})`
        : `🕌 SANTRİ POSTERİ ${poster.pos}/${poster.totalUploaded}`;
      setTextIfChanged73("tvDersThemePill58", lbl);
    }
  } else {
    document.body.classList.remove("has-ders-custom-poster-74");
    document.body.style.removeProperty("--tv-ders-custom-poster-74");
  }
}

const _origRenderDers74 = renderDersActiveSlide58;
renderDersActiveSlide58 = function (an) {
  const out = _origRenderDers74(an);
  setTimeout(() => applyDersSantriPosterBg74(an.bdt || getBdtNow()), 30);
  return out;
};

const _origTickDers74 = tickDersStageInPlace58;
tickDersStageInPlace58 = function () {
  _origTickDers74();
  applyDersSantriPosterBg74(getBdtNow());
};

// Include hsConfig & hsAiMedia in config signature so Realtime updates from Yönetici reflect instantly!
const _origGetSig74 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig74() + "|" + JSON.stringify(tvConfig.hsConfig || {}) + "|" + JSON.stringify((tvConfig.hsAiMedia && tvConfig.hsAiMedia.dersSlots) || []);
};

// Demo Bar Controls for 🏆 Hafta Sonu + Language Preview
if (IS_DEMO_MODE) {
  $("demoHaftaSonuBtn74")?.addEventListener("click", () => {
    tvDemoForceHaftaSonu74 = !tvDemoForceHaftaSonu74;
    tvDemoForceDers58 = false;
    tvDemoForceHoliday62 = false;
    tvDemoForceMorning50 = false;
    $("demoHaftaSonuBtn74")?.classList.toggle("is-on", tvDemoForceHaftaSonu74);
    $("demoDersBtn")?.classList.remove("is-on");
    $("demoHolidayBtn")?.classList.remove("is-on");
    $("demoMorningBtn")?.classList.remove("is-on");
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  });
  $("demoHsLangSel74")?.addEventListener("change", (e) => {
    tvDemoHsLangPref74 = e.target.value || "auto";
    if (tvDemoForceHaftaSonu74) showCurrentSlide(false, false);
  });
}


// ============================================================================
// v=ist98 SMART TV ANTI-MACET ENGINE (TV BRO / ANDROID WEBVIEW)
// + CUSTOM WEEKDAY NAMAZ SCHEDULE + HAFTA SONU GALA v3 (EXACT LOCKED DEMO v3)
// + 4 EMBEDDED 3D STAGE BACKDROPS + WEBAUDIO/MP3 AUDIO + AUTO MUHASABAH (3x+)
// ============================================================================

// --- 1. TV BRO / ANDROID WEBVIEW MEMORY & PERFORMANCE OPTIMIZATIONS ---
function optimizeTvCanvases75() {
  ["tvAmbientCanvas", "tvSpecialFxCanvas58"].forEach(id => {
    const cv = $(id);
    if (cv && (cv.width !== 960 || cv.height !== 540)) {
      cv.width = 960;
      cv.height = 540;
    }
  });
}
if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", optimizeTvCanvases75);
else optimizeTvCanvases75();

// Analytics Cache: NEVER recompute full student logs inside 1-second ticks!
let _tvAnCache75 = null;
let _tvAnCacheTs75 = 0;
function invalidateTvAnalyticsCache75() { _tvAnCache75 = null; _tvAnCacheTs75 = 0; }
const _origComputeAn75 = computeAllTvAnalytics;
computeAllTvAnalytics = function () {
  const now = Date.now();
  if (_tvAnCache75 && (now - _tvAnCacheTs75) < 12000) return _tvAnCache75;
  _tvAnCache75 = _origComputeAn75();
  _tvAnCacheTs75 = now;
  return _tvAnCache75;
};
const _origFetchLive75 = fetchLiveTvData;
fetchLiveTvData = async function () {
  const res = await _origFetchLive75();
  invalidateTvAnalyticsCache75();
  preloadHs75MediaAssets();
  return res;
};

// Silent Daily 04:40 BDT Auto-Reload (keeps TV Bro WebView RAM 100% spotless every morning!)
setInterval(() => {
  if (IS_DEMO_MODE) return;
  const bdt = getBdtNow();
  if (bdt.hh === "04" && bdt.mm === "40") {
    const key = "farukiye_tv_daily_reload_" + bdt.iso;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
      }
    } catch (_) {}
  }
}, 20000);

// Slow-WiFi Background Media Preloader (populates browser & SW `farukiye-tv-media-v1` cache silently)
const _preloadedUrls75 = new Set();
function preloadHs75MediaAssets() {
  const urls = [
    "tv-assets/tv-hs-stage-verdict.jpg",
    "tv-assets/tv-hs-stage-podium.jpg",
    "tv-assets/tv-hs-stage-legends.jpg",
    "tv-assets/tv-hs-stage-muhasabah.jpg"
  ];
  const m = tvConfig.hsAiMedia || {};
  Object.values(m.hoca || {}).forEach(u => { if (u) urls.push(u); });
  (m.dersSlots || []).forEach(sl => { if (sl && sl.url) urls.push(sl.url); });
  Object.values(m.hero || {}).slice(0, 24).forEach(u => { if (u) urls.push(u); });
  Object.values(m.sad || {}).slice(0, 16).forEach(u => { if (u) urls.push(u); });

  let idx = 0;
  const loadNext = () => {
    if (idx >= urls.length) return;
    const u = urls[idx++];
    if (!u || _preloadedUrls75.has(u)) { loadNext(); return; }
    _preloadedUrls75.add(u);
    const img = new Image();
    img.onload = img.onerror = () => setTimeout(loadNext, 180);
    img.src = u;
  };
  setTimeout(loadNext, 1500);
}

// --- 2. CUSTOM WEEKDAY NAMAZ SCHEDULE + DURATION + OVERRIDE (WEEKEND STAYS ASTRONOMICAL!) ---
DEFAULT_TV_CONFIG.namazCustomSlots = null;
DEFAULT_TV_CONFIG.namazDurMin = 15;
DEFAULT_TV_CONFIG.namazOverride = null;

const _origNormCfg75 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg75(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};

  out.namazCustomSlots = (Array.isArray(meta.namaz_custom_slots) && meta.namaz_custom_slots.length === 5)
    ? meta.namaz_custom_slots.map((x, i) => ({
        name: (WEEKDAY_MADRASAH_NAMAZ[i] && WEEKDAY_MADRASAH_NAMAZ[i].name) || (x.name + " Namazı"),
        time: /^\d{1,2}:\d{2}$/.test(String(x.time || "")) ? String(x.time).trim() : WEEKDAY_MADRASAH_NAMAZ[i].time
      }))
    : null;
  out.namazDurMin = Math.min(45, Math.max(5, Number(meta.namaz_dur_min) || 15));
  out.namazOverride = (meta.namaz_override && typeof meta.namaz_override === "object") ? meta.namaz_override : null;

  const hc = (meta.hs_config && typeof meta.hs_config === "object") ? meta.hs_config : {};
  out.hsConfig = {
    ...(out.hsConfig || DEFAULT_TV_CONFIG.hsConfig),
    countdownSec: hc.countdownSec !== undefined ? Number(hc.countdownSec) : 15,
    muhLayout: String(hc.muhLayout || "auto"),
    audio: (hc.audio && typeof hc.audio === "object") ? hc.audio : {}
  };
  return out;
};

function getEffectiveWeekdayNamaz75() {
  const durSec = (Number(tvConfig.namazDurMin) || 15) * 60;
  const base = Array.isArray(tvConfig.namazCustomSlots) && tvConfig.namazCustomSlots.length === 5
    ? tvConfig.namazCustomSlots
    : WEEKDAY_MADRASAH_NAMAZ;
  return base.map(n => {
    const s = parseHhMmToSec(n.time);
    return { name: n.name, time: n.time, sec: s, endSec: s + durSec };
  });
}

// Single-pass zero-flicker strip using custom weekday Namaz & astronomical weekend Namaz
updateProgramAndNamazStrip = function () {
  const bdt = getBdtNow();
  const strip = $("tvProgramStrip");
  const st = computeDersScheduleState58(bdt);

  let dersMode = "normal";
  let dersMsg = st.isWeekend ? "Hafta Sonu • Serbest Program" : "Bugünkü ders programı tamamlandı";
  if (st.activeSlot) {
    dersMode = "active";
    const remSec = Math.max(0, st.activeSlot.endSec - bdt.secs);
    dersMsg = `DERS DEVAM EDİYOR: ${st.activeSlot.title} • Bitişe ${fmtSec(remSec)}`;
  } else if (st.nextSlot) {
    const rem = Math.max(0, st.nextSlot.startSec - bdt.secs);
    if (rem <= 600) dersMode = "soon";
    dersMsg = `SIRADAKİ DERS: ${st.nextSlot.title} • ${fmtSecHhMm(st.nextSlot.startSec)} • ${fmtSec(rem)} kaldı`;
  }
  setTextIfChanged73("tvDersText", dersMsg);
  if (strip && strip.dataset.lastMode73 !== dersMode) {
    strip.dataset.lastMode73 = dersMode;
    strip.classList.toggle("is-soon", dersMode === "soon");
    strip.classList.toggle("is-active", dersMode === "active");
  }

  const durSec = (Number(tvConfig.namazDurMin) || 15) * 60;
  const namazList = st.isWeekend
    ? calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d).map(n => ({ ...n, sec: parseHhMmToSec(n.time), endSec: parseHhMmToSec(n.time) + durSec }))
    : getEffectiveWeekdayNamaz75();
  namazList.sort((a, b) => a.sec - b.sec);
  const curN = namazList.find(n => bdt.secs >= n.sec && bdt.secs < n.endSec);
  const nextN = namazList.find(n => n.sec > bdt.secs) || namazList[0];
  let namazMsg = "";
  if (curN) {
    namazMsg = `DEVAM EDİYOR: ${curN.name}${st.isWeekend ? " Vakti" : ""}`;
  } else if (nextN) {
    const diff = nextN.sec > bdt.secs ? (nextN.sec - bdt.secs) : (86400 - bdt.secs + nextN.sec);
    namazMsg = `${st.isWeekend ? "GENEL VAKİT" : "SIRADAKİ NAMAZ"}: ${nextN.name} • ${nextN.time} • ${fmtSec(diff)} kaldı`;
  }
  setTextIfChanged73("tvNamazText", namazMsg);

  const wantDayScrim = bdt.mins >= 660 && bdt.mins < 1080;
  if (document.body.classList.contains("is-daytime-scrim") !== wantDayScrim) {
    document.body.classList.toggle("is-daytime-scrim", wantDayScrim);
  }
  const nextTh = resolveAutoTheme(bdt);
  if (tvConfig.theme !== nextTh) {
    tvConfig.theme = nextTh;
    applyThemeAttributes();
  }
};

// v=ist98 Deduplicated Overlay Hook (Namaz Huşu is already computed single-pass in base updateIst50OverlaysAndModes!)
const _origOverlays75 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origOverlays75();
  const blocked = ($("tvNamazOverlay") && !$("tvNamazOverlay").classList.contains("hidden"))
    || ($("tvSleepOverlay") && !$("tvSleepOverlay").classList.contains("hidden"))
    || ($("tvNoticeOverlay") && !$("tvNoticeOverlay").classList.contains("hidden"));
  if (blocked && typeof hsAudio75 !== "undefined") hsAudio75.stopAll();
};

// ============================================================================
// --- 3. HAFTA SONU GALA v3 AUDIO ENGINE (CUSTOM MP3 PER BABAK + WEBAUDIO) ---
// ============================================================================
const hsAudio75 = {
  ctx: null,
  mp3El: null,
  activeNodes: [],
  activeTimers: [],
  ensureCtx() {
    if (!tvConfig.soundChime) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!this.ctx) this.ctx = new Ctx();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch (_) { return null; }
  },
  stopAll() {
    this.activeTimers.forEach(t => { clearTimeout(t); clearInterval(t); });
    this.activeTimers = [];
    this.activeNodes.forEach(n => { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (_) {} });
    this.activeNodes = [];
    if (this.mp3El) {
      try { this.mp3El.pause(); this.mp3El.currentTime = 0; } catch (_) {}
      this.mp3El = null;
    }
  },
  tryPlayMp3(babakKey, loop = true) {
    if (!tvConfig.soundChime) return false;
    const url = (tvConfig.hsConfig && tvConfig.hsConfig.audio && tvConfig.hsConfig.audio[babakKey]) || "";
    if (!url) return false;
    try {
      const a = new Audio(url);
      a.loop = loop;
      a.volume = 0.65;
      this.mp3El = a;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
      return true;
    } catch (_) { return false; }
  },
  tone(freq, startOff, dur, type = "sine", vol = 0.08, endFreq = null) {
    const c = this.ensureCtx();
    if (!c) return;
    try {
      const t0 = c.currentTime + startOff;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.06, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(c.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
      this.activeNodes.push(osc, g);
    } catch (_) {}
  },
  playTick(urgent = false) {
    this.tone(urgent ? 1050 : 780, 0, 0.07, "triangle", urgent ? 0.09 : 0.045);
    this.tone(urgent ? 68 : 54, 0.02, 0.22, "sine", urgent ? 0.14 : 0.075, 36);
  },
  playVerdict() {
    this.stopAll();
    if (this.tryPlayMp3("b1", false)) return;
    this.tone(180, 0, 1.4, "sine", 0.06, 440);
    this.tone(270, 0.2, 1.2, "triangle", 0.04, 660);
    this.activeTimers.push(setTimeout(() => {
      this.tone(95, 0, 0.45, "sine", 0.16, 42);
      [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, i * 0.04, 0.9, "triangle", 0.06));
    }, 1550));
  },
  playRouletteTick(step) {
    if (this.mp3El) return;
    this.tone(420 + (step % 5) * 95, 0, 0.06, "triangle", 0.055);
  },
  playPodiumBronzeSilver(isSilver) {
    if (this.mp3El) return;
    const notes = isSilver ? [440, 554.37, 659.25] : [392, 493.88, 587.33];
    notes.forEach((f, i) => this.tone(f, i * 0.1, 0.65, "triangle", 0.07));
  },
  playChampionFanfare() {
    if (this.mp3El) return;
    this.tone(92, 0, 0.55, "sine", 0.18, 46);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, i * 0.08, 1.35, "triangle", 0.085));
  },
  playLegendsPad() {
    this.stopAll();
    if (this.tryPlayMp3("b3", true)) return;
    const playChord = () => {
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => this.tone(f, i * 0.09, 3.4, "sine", 0.036));
    };
    playChord();
    this.activeTimers.push(setInterval(playChord, 3800));
  },
  playMuhasabahRainNey() {
    this.stopAll();
    if (this.tryPlayMp3("b4", true)) return;
    const c = this.ensureCtx();
    if (!c) return;
    try {
      // Soft filtered rain noise
      const len = c.sampleRate * 2;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.35;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const flt = c.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1100; flt.Q.value = 0.7;
      const g = c.createGain(); g.gain.value = 0.032;
      src.connect(flt); flt.connect(g); g.connect(c.destination);
      src.start();
      this.activeNodes.push(src, flt, g);
    } catch (_) {}
    // Deep contemplative Ney / Cello motif
    const melody = [[220, 0, 2.2], [246.94, 2.1, 1.8], [196, 3.9, 2.6], [174.61, 6.4, 2.8], [164.81, 9.1, 3.2]];
    const runMotif = () => melody.forEach(([f, st, du]) => this.tone(f, st, du, "sine", 0.045));
    runMotif();
    this.activeTimers.push(setInterval(runMotif, 12600));
  },
  playDawnChord() {
    if (this.mp3El) return;
    [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => this.tone(f, i * 0.12, 2.8, "sine", 0.055));
  }
};

// ============================================================================
// --- 4. HAFTA SONU GALA v3 EXTENDED I18N (TR • BN • EN) ---
// ============================================================================
Object.assign(HS74_I18N.tr, {
  b0Kicker: "HAFTA SONU ÖZEL YAYINI BAŞLIYOR",
  b0Title: "HAFTANIN BÜYÜK FİNALİNE HAZIR MISINIZ?",
  b0Sub: "Tüm talebelerimizi ekran başına davet ediyoruz — sonuçlar az sonra açıklanıyor!",
  verdictRecord: "🔥 YENİ REKOR!",
  verdictUp: "▲ YÜKSELİŞ",
  verdictFocus: "⚠️ DAHA FAZLA GAYRET",
  rouletteQ: "HAFTANIN ŞAMPİYONU KİM?",
  rouletteSub: "Pazartesi – Cumartesi tüm grupların sonuçları hesaplandı...",
  mvpCuzUp: "⭐ BU HAFTA CÜZ ATLADI!",
  mvpStreak: "GÜN SERİ",
  blackoutLine: "“6 gün geçti… Mushafın seni beklerken, sen neyle meşguldün?”",
  blackoutSub: "Haftalık Muhasebe Oturumu • 3 ve Üzeri Eksik Ders",
  tier3: "⚠️ CİDDİ UYARI",
  tier4: "🔴 KRİTİK MUHASEBE",
  tier6: "⛔ ACİL DİRİLİŞ",
  missedLbl: "GÜN VERİLMEDİ",
  dawnKicker: "🌅 PAZARTESİ YENİDEN DOĞUŞ",
  dawnTitle: "Pazartesi yeni bir sayfa. Bu listeden çıkmak senin elinde.",
  daysShort: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"]
});
Object.assign(HS74_I18N.bn, {
  b0Kicker: "সাপ্তাহিক বিশেষ পর্ব শুরু হচ্ছে",
  b0Title: "সপ্তাহের মহা-ফাইনালের জন্য প্রস্তুত তো?",
  b0Sub: "সকল ছাত্রদের টিভির সামনে আসার আহ্বান জানানো হচ্ছে — ফলাফল ঘোষণা হচ্ছে!",
  verdictRecord: "🔥 নতুন রেকর্ড!",
  verdictUp: "▲ দুর্দান্ত উন্নতি",
  verdictFocus: "⚠️ আরও মনোযোগ প্রয়োজন",
  rouletteQ: "এই সপ্তাহের চ্যাম্পিয়ন কারা?",
  rouletteSub: "সোমবার থেকে শনিবার পর্যন্ত সব গ্রুপের ফলাফল প্রস্তুত...",
  mvpCuzUp: "⭐ এই সপ্তাহে নতুন পারা!",
  mvpStreak: "দিন টানা",
  blackoutLine: "“৬টি দিন কেটে গেল… কুরআন তোমার অপেক্ষায় ছিল, তুমি কিসে ব্যস্ত ছিলে?”",
  blackoutSub: "সাপ্তাহিক আত্মসমালোচনা • ৩ বা ততোধিক সবক বাকি",
  tier3: "⚠️ গুরুতর সতর্কতা",
  tier4: "🔴 জরুরি আত্মসমালোচনা",
  tier6: "⛔ অবিলম্বে ঘুরে দাঁড়াও",
  missedLbl: "দিন সবক বাকি",
  dawnKicker: "🌅 সোমবার নতুন সূচনা",
  dawnTitle: "সোমবার একটি নতুন অধ্যায়। এই তালিকা থেকে বেরিয়ে আসা তোমার হাতেই।",
  daysShort: ["সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"]
});
Object.assign(HS74_I18N.en, {
  b0Kicker: "WEEKEND SPECIAL BROADCAST STARTING",
  b0Title: "ARE YOU READY FOR THE WEEKLY GRAND FINALE?",
  b0Sub: "Calling all students to gather in front of the screen — results are moments away!",
  verdictRecord: "🔥 NEW RECORD!",
  verdictUp: "▲ RISING STRONG",
  verdictFocus: "⚠️ TIME TO PUSH HARDER",
  rouletteQ: "WHO ARE THIS WEEK'S CHAMPIONS?",
  rouletteSub: "Monday–Saturday scores across all groups have been tallied...",
  mvpCuzUp: "⭐ JUZ MILESTONE THIS WEEK!",
  mvpStreak: "DAY STREAK",
  blackoutLine: "“6 days have passed… while your Mushaf waited for you, what kept you busy?”",
  blackoutSub: "Weekly Muhasabah Session • 3+ Missed Lessons",
  tier3: "⚠️ SERIOUS WARNING",
  tier4: "🔴 CRITICAL REFLECTION",
  tier6: "⛔ URGENT COMEBACK",
  missedLbl: "DAYS MISSED",
  dawnKicker: "🌅 MONDAY NEW DAWN",
  dawnTitle: "Monday is a brand-new page. Stepping off this list is in your hands.",
  daysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
});

// Enrich computeHaftaSonuAnalytics74 with:
// - Strict `muhasabah3Plus` (weeklyVermedi >= 3) + 6-day status map [Mon..Sat]
// - Live MVP student metadata (juz, dersMode, streak, jumpedJuzThisWeek)
const _origComputeHs75 = computeHaftaSonuAnalytics74;
computeHaftaSonuAnalytics74 = function (an) {
  const hs = _origComputeHs75(an);
  const curMon = an.weekMon;
  const days6 = [0, 1, 2, 3, 4, 5].map(i => addDaysISO(curMon, i));

  const hafMap = new Map();
  (tvLogs || []).forEach(l => { if (l.date && l.studentId) hafMap.set(`${l.date}__${l.studentId}`, l.status); });
  const hzMap = new Map();
  (tvHzLogs || []).forEach(l => { if (l.date && l.studentId) hzMap.set(`${l.date}__${l.studentId}`, l.status); });

  const ms = computeMorningAndStreaks50(an);
  const streakById = new Map((ms.streaks || []).map(x => [x.id, x.streak]));
  const stObjById = new Map();
  (tvStudents || []).forEach(s => stObjById.set(s.id, { ...s, isHz: false }));
  (tvHzStudents || []).forEach(h => stObjById.set(h.id, { ...h, isHz: true }));
  const mileNames = new Set((hs.weekMilestones || []).map(m => String(m.name || "").toLowerCase()));

  hs.stars = (hs.stars || []).map(st => {
    const raw = stObjById.get(st.id) || {};
    const juzLbl = raw.isHz
      ? "🌱 HAZIRLIK"
      : (raw.dersMode === "HAFIZ" ? "👑 HAFIZ" : `📖 ${raw.juz || 1}. CÜZ`);
    const jumped = mileNames.has(String(st.name || "").toLowerCase());
    return {
      ...st,
      juzLbl,
      streak: streakById.get(st.id) || st.daysVerdi || 6,
      jumped
    };
  });

  // STRICT FILTER: Only students with >= 3 missed lessons this week enter Muhasabah!
  hs.muhasabah3Plus = (hs.muhasabah || [])
    .filter(st => (Number(st.weeklyVermedi) || 0) >= 3)
    .map(st => {
      const raw = stObjById.get(st.id) || {};
      const m = raw.isHz ? hzMap : hafMap;
      const gid = raw.isHz ? (raw.group || "HAZIRLIK") : (raw.group || "Grup 1");
      const dayStates = days6.map(dISO => {
        if (isHolidayForGroup(gid, dISO)) return "hol";
        const v = m.get(`${dISO}__${st.id}`) || "";
        if (isVerdi(v)) return "ok";
        if (isVermedi(v)) return "no";
        return "wait";
      });
      return { ...st, dayStates };
    });

  return hs;
};

let _tvHsDidCountdown75 = false;
let _tvHsExtraTimers75 = [];
function clearHs75AllTimers() {
  clearHs74RevealTimers();
  _tvHsExtraTimers75.forEach(t => { clearTimeout(t); clearInterval(t); });
  _tvHsExtraTimers75 = [];
  document.body.classList.remove("hs75-blackout");
}

// --- ACT 0: GERİ SAYIM (CALL TO SCREEN!) ---
function renderHsAct0Countdown75(L) {
  const sec = Math.max(5, Number(tvConfig.hsConfig?.countdownSec) || 15);
  return {
    totalPages: 1,
    durMs: (sec + 1) * 1000,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.modePill,
    html: `<div class="tv-slide-wrap hs75-stage hs75-bg-verdict">
      <div class="hs75-cd-shell">
        <div class="hs75-cd-kicker">${esc(L.b0Kicker)}</div>
        <div class="hs75-cd-title">${esc(L.b0Title)}</div>
        <div class="hs75-cd-ring">
          <div id="hs75CdNum" class="hs75-cd-num">${sec}</div>
        </div>
        <div class="hs75-cd-sub">${esc(L.b0Sub)}</div>
        <span class="hs74-lang-pill" style="margin-top:8px;">${esc(L.badge)}</span>
      </div>
    </div>`
  };
}

function startHs75CountdownLoop() {
  const numEl = $("hs75CdNum");
  if (!numEl) return;
  let rem = Math.max(5, Number(numEl.textContent) || 15);
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b0", true);
  if (!hasMp3) hsAudio75.playTick(rem <= 5);
  const iv = setInterval(() => {
    rem--;
    if (!$("hs75CdNum")) { clearInterval(iv); return; }
    if (rem <= 0) {
      $("hs75CdNum").textContent = "0";
      clearInterval(iv);
      return;
    }
    $("hs75CdNum").textContent = String(rem);
    $("hs75CdNum").classList.toggle("is-urgent", rem <= 5);
    if (!hasMp3) hsAudio75.playTick(rem <= 5);
  }, 1000);
  _tvHsExtraTimers75.push(iv);
}

// --- ACT 1: THE VERDICT (3D STAGE + COUNT-UP + SLAM STAMP) ---
renderHsAct1Score74 = function (an, hs, L) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "▲ +" : "▼ "}${d}%`;
  const overall = Math.round(((hs.curHaf.pct || 0) + (hs.curHz.tot > 0 ? hs.curHz.pct : hs.curHaf.pct)) / 2);
  const overallDelta = hs.hafDelta !== null ? hs.hafDelta : 0;
  const stampText = overall >= 90 ? L.verdictRecord : (overallDelta >= 0 ? L.verdictUp : L.verdictFocus);
  const stampCls = overall >= 90 ? "is-record" : (overallDelta >= 0 ? "is-up" : "is-warn");

  const renderCard = (title, cur, prev, delta, isHz) => {
    const circ = 2 * Math.PI * 66;
    const off = (circ * (1 - cur.pct / 100)).toFixed(1);
    const dCls = delta === null ? "" : (delta >= 0 ? "is-up" : "is-down");
    return `<div class="hs75-verdict-card ${isHz ? "is-hz" : ""}">
      <div class="hs75-vc-kicker">${isHz ? "🌱" : "🏆"} ${esc(title)}</div>
      <div class="hs75-vc-body">
        <div class="hs74-ring-wrap">
          <svg viewBox="0 0 160 160" class="hs74-ring-svg">
            <circle cx="80" cy="80" r="66" class="hs74-ring-bg"></circle>
            <circle cx="80" cy="80" r="66" class="hs74-ring-fg ${isHz ? "is-hz" : ""}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off}"></circle>
          </svg>
          <div class="hs74-ring-val" data-countup="${cur.pct}" data-prefix="%">%${cur.pct}</div>
        </div>
        <div class="hs74-div-metrics">
          <div class="hs74-delta-pill ${dCls}">${esc(L.vsPrev)}: <strong>${esc(fmtD(delta))}</strong> ${prev.tot > 0 ? `(%${prev.pct})` : ""}</div>
          <div class="hs74-stat-grid">
            <div class="hs74-stat-box is-ok"><span>${esc(L.verdi)}</span><strong data-countup="${cur.v}">${cur.v}</strong></div>
            <div class="hs74-stat-box is-no"><span>${esc(L.vermedi)}</span><strong data-countup="${cur.n}">${cur.n}</strong></div>
          </div>
        </div>
      </div>
    </div>`;
  };

  return {
    totalPages: 1,
    durMs: 17000,
    slideMode: "hafta_sonu",
    confetti: overall >= 85,
    redzone: false,
    stinger: L.b1Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs75-bg-verdict">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker">${esc(L.b1Kicker)}</div>
          <div class="hs74-title">${esc(L.b1Title)}</div>
          <div class="hs74-sub">${esc(L.b1Sub)}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
          <span class="hs74-lang-pill">${esc(L.badge)}</span>
          <span id="hs75VerdictStamp" class="hs75-verdict-stamp ${stampCls}">${esc(stampText)}</span>
        </div>
      </div>

      <div class="hs74-act1-grid">
        ${renderCard(L.hafLabel, hs.curHaf, hs.prevHaf, hs.hafDelta, false)}
        ${renderCard(L.hzLabel, hs.curHz, hs.prevHz, hs.hzDelta, true)}
      </div>

      <div class="hs74-act1-footer-strip">
        <div class="hs74-foot-chip">🌟 <strong>${hs.stars.length}</strong> ${esc(L.zeroStars)}</div>
        <div class="hs74-foot-chip">📅 ${esc(an.weekRange || "")}</div>
        <div class="hs74-foot-chip">🏆 ${esc(hs.grpBoard[0] ? `${hs.grpBoard[0].title} (%${hs.grpBoard[0].pct})` : "—")}</div>
      </div>
    </div>`
  };
};

// --- ACT 2: BALLON D'OR CHAMPION REVEAL (4 SEQUENTIAL PHASES + HOCA PHOTOS + GRAND PODIUM) ---
renderHsAct2Groups74 = function (an, hs, L) {
  const board = hs.grpBoard || [];
  const g1 = board[0] || { title: "Grup 1", leader: "Hoca", pct: 0, verdi: 0, hocaPhoto: "" };
  const g2 = board[1] || null;
  const g3 = board[2] || null;
  const rest = board.slice(3);

  const ordered = [];
  if (g2) ordered.push({ g: g2, cls: "is-r2", lbl: L.rank2, step: "2" });
  ordered.push({ g: g1, cls: "is-r1", lbl: L.rank1, step: "1" });
  if (g3) ordered.push({ g: g3, cls: "is-r3", lbl: L.rank3, step: "3" });

  const renderSoloReveal = (id, g, badgeTxt, themeCls) => !g ? "" : `
    <div id="${id}" class="hs75-p2-phase hidden ${themeCls}">
      <div class="hs75-solo-badge">${esc(badgeTxt)}</div>
      <div class="hs75-solo-avatar">
        ${g.hocaPhoto ? `<img src="${esc(g.hocaPhoto)}" alt="${esc(g.leader)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(g.leader || g.title))}</div>`}
      </div>
      <div class="hs75-solo-grp">${esc(g.title)}</div>
      <div class="hs75-solo-hoca">${esc(L.hocaLbl)}: ${esc(g.leader)}</div>
      <div class="hs75-solo-pct">%${g.pct}</div>
      <div class="hs75-solo-sub">✅ ${g.verdi} ${esc(L.verdi)}</div>
    </div>`;

  return {
    totalPages: 1,
    durMs: 25000,
    slideMode: "hafta_sonu",
    confetti: true,
    redzone: false,
    stinger: L.b2Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs75-bg-podium">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker">${esc(L.b2Kicker)}</div>
          <div class="hs74-title">${esc(L.b2Title)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>

      <!-- PHASE 1: SPOTLIGHT ROULETTE -->
      <div id="hs75PhaseRoulette" class="hs75-p2-phase">
        <div class="hs75-roulette-q">${esc(L.rouletteQ)}</div>
        <div class="hs75-roulette-sub">${esc(L.rouletteSub)}</div>
        <div class="hs75-roulette-chips">
          ${board.map((g, idx) => `<div class="hs75-r-chip" data-r-idx="${idx}">${esc(g.title)} • ${esc(g.leader)}</div>`).join("")}
        </div>
      </div>

      <!-- PHASE 2A: FULL-SCREEN #3 & PHASE 2B: FULL-SCREEN #2 -->
      ${renderSoloReveal("hs75PhaseRank3", g3, L.rank3, "is-bronze")}
      ${renderSoloReveal("hs75PhaseRank2", g2, L.rank2, "is-silver")}

      <!-- PHASE 3: FULL-SCREEN #1 GRAND CHAMPION EXPLOSION -->
      ${renderSoloReveal("hs75PhaseRank1", g1, L.rank1, "is-champion")}

      <!-- PHASE 4: GRAND 3D PODIUM COMBINING ALL 3 HOCAS -->
      <div id="hs75PhaseGrandPodium" class="hs75-p2-phase hidden hs75-p2-podium-wrap">
        <div class="hs74-podium-arena" style="width:100%;">
          ${ordered.map(({ g, cls, lbl, step }) => `
            <div class="hs74-pod-col ${cls} is-revealed">
              <div class="hs74-pod-badge">${esc(lbl)}</div>
              <div class="hs74-hoca-frame">
                ${g.hocaPhoto ? `<img src="${esc(g.hocaPhoto)}" alt="${esc(g.leader)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(g.leader || g.title))}</div>`}
              </div>
              <div class="hs74-pod-grp">${esc(g.title)}</div>
              <div class="hs74-pod-hoca">${esc(L.hocaLbl)}: ${esc(g.leader)}</div>
              <div class="hs74-pod-score">%${g.pct}</div>
              <div class="hs74-pod-sub">✅ ${g.verdi} ${esc(L.verdi)}</div>
              <div class="hs74-pod-pedestal">${step}</div>
            </div>`).join("")}
        </div>
        ${rest.length ? `<div class="hs74-other-grps" style="margin-top:8px;">
          ${rest.map((g, i) => `<span class="hs74-other-chip">#${i + 4} <strong>${esc(g.title)}</strong> (${esc(g.leader)}) • %${g.pct}</span>`).join("")}
        </div>` : ""}
      </div>
    </div>`
  };
};

startHs74PodiumSuspenseReveal = function () {
  clearHs75AllTimers();
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b2", true);

  const showOnly = (id) => {
    ["hs75PhaseRoulette", "hs75PhaseRank3", "hs75PhaseRank2", "hs75PhaseRank1", "hs75PhaseGrandPodium"].forEach(pid => {
      const el = $(pid);
      if (el) el.classList.toggle("hidden", pid !== id);
    });
  };

  showOnly("hs75PhaseRoulette");
  const chips = Array.from(document.querySelectorAll(".hs75-r-chip"));
  let step = 0;
  const rIv = setInterval(() => {
    if (!chips.length) return;
    chips.forEach((c, i) => c.classList.toggle("is-lit", i === (step % chips.length)));
    if (!hasMp3) hsAudio75.playRouletteTick(step);
    step++;
  }, 190);
  _tvHsExtraTimers75.push(rIv);

  let cursor = 3400;
  _tvHsExtraTimers75.push(setTimeout(() => clearInterval(rIv), cursor));

  if ($("hs75PhaseRank3")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      showOnly("hs75PhaseRank3");
      hsAudio75.playPodiumBronzeSilver(false);
    }, cursor));
    cursor += 3600;
  }
  if ($("hs75PhaseRank2")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      showOnly("hs75PhaseRank2");
      hsAudio75.playPodiumBronzeSilver(true);
    }, cursor));
    cursor += 3800;
  }
  // Dramatic pause + Champion Explosion!
  _tvHsExtraTimers75.push(setTimeout(() => {
    showOnly("hs75PhaseRank1");
    hsAudio75.playChampionFanfare();
  }, cursor + 400));
  cursor += 6400;

  // Grand 3D Podium combining all 3 Hocas!
  _tvHsExtraTimers75.push(setTimeout(() => {
    showOnly("hs75PhaseGrandPodium");
  }, cursor));
};

// --- ACT 3: HALL OF LEGENDS v3 — 3x1 RAKSASA TEGAK HOLOGRAPHIC MVP CARDS + DYNAMIC SPOTLIGHT WALK ---
renderHsAct3Stars74 = function (an, hs, L, subPage) {
  const list = hs.stars || [];
  const perPage = 3; // Locked: 3x1 Raksasa Tegak!
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const pageIdx = subPage % totalPages;
  const slice = list.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

  return {
    totalPages,
    durMs: 13000,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.b3Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs75-bg-legends">
      <div class="hs74-head">
        <div>
          <div class="hs74-kicker">${esc(L.b3Kicker)}</div>
          <div class="hs74-title">${esc(L.b3Title)}</div>
          <div class="hs74-sub">${esc(L.b3Sub)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}${totalPages > 1 ? ` • ${pageIdx + 1}/${totalPages}` : ""}</span>
      </div>

      ${slice.length ? `<div id="hs75LegendsRow" class="hs75-mvp-row count-${slice.length}">
        ${slice.map((st, idx) => `<div class="hs75-mvp-card ${idx === 0 ? "is-spot" : ""}" style="--d:${idx * 140}ms;">
          <div class="hs75-holo-sheen"></div>
          <div class="hs75-mvp-top-badges">
            <span class="hs75-mvp-pill-100">★ %100</span>
            <span class="hs75-mvp-pill-juz">${esc(st.juzLbl)}</span>
          </div>
          <div class="hs75-mvp-portrait">
            ${st.aiHeroUrl
              ? `<img src="${esc(st.aiHeroUrl)}" alt="${esc(st.name)}" />`
              : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}
          </div>
          <div class="hs75-mvp-bottom">
            <div class="hs75-mvp-name">${esc(st.name)}</div>
            <div class="hs75-mvp-grp">${esc(st.groupTitle)}</div>
            <div class="hs75-mvp-stats">
              <span class="hs75-mvp-streak">🔥 ${st.streak} ${esc(L.mvpStreak)}</span>
              ${st.jumped ? `<span class="hs75-mvp-cuz-up">${esc(L.mvpCuzUp)}</span>` : ""}
            </div>
          </div>
        </div>`).join("")}
      </div>` : `<div class="tv-center-state"><div class="tv-center-title">🌟 ${esc(L.b3Empty)}</div></div>`}

      ${hs.weekMilestones.length ? `<div class="hs74-mile-ribbon">
        <strong>${esc(L.mileRibbon)}</strong>
        ${hs.weekMilestones.map(m => `<span class="hs74-mile-chip">${esc(m.name)} • ${esc(m.label)}</span>`).join("")}
      </div>` : ""}
    </div>`
  };
};

function startHs75LegendsSpotlight() {
  hsAudio75.playLegendsPad();
  const row = $("hs75LegendsRow");
  if (!row) return;
  const cards = Array.from(row.querySelectorAll(".hs75-mvp-card"));
  if (cards.length < 2) return;
  let active = 0;
  const iv = setInterval(() => {
    if (!$("hs75LegendsRow")) { clearInterval(iv); return; }
    active = (active + 1) % cards.length;
    cards.forEach((c, i) => {
      c.classList.toggle("is-spot", i === active);
      c.classList.toggle("is-dim", i !== active);
    });
  }, 3200);
  _tvHsExtraTimers75.push(iv);
}

// --- ACT 4: CINEMA BLACKOUT MUHASABAH v3 (STRICTLY >= 3x MISSED • AUTO 1-FOKUS / 2-SPLIT -> FAJAR SENİN) ---
renderHsAct4Muhasabah74 = function (an, hs, L, subPage) {
  const list = hs.muhasabah3Plus || [];
  if (!list.length) {
    return {
      totalPages: 1,
      durMs: 11000,
      slideMode: "hafta_sonu",
      confetti: true,
      redzone: false,
      stinger: L.b4Kicker,
      html: `<div class="tv-slide-wrap hs75-stage hs75-bg-muhasabah">
        <div class="hs75-dawn-panel" style="opacity:1;">
          <div class="hs75-dawn-kicker">✨ ${esc(L.b4Kicker)}</div>
          <div class="hs75-dawn-title" style="color:#6ee7b7;">${esc(L.b4AllOk)}</div>
          <div class="hs74-sub" style="margin-top:10px;">${esc(L.b4Quote)}</div>
        </div>
      </div>`
    };
  }

  const pref = (tvConfig.hsConfig && tvConfig.hsConfig.muhLayout) || "auto";
  const isSplit = pref === "split" || (pref === "auto" && list.length >= 4);
  const perPage = isSplit ? 2 : 1;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const pageIdx = subPage % totalPages;
  const isFirstPage = pageIdx === 0;
  const isLastPage = pageIdx === totalPages - 1;
  const slice = list.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

  const tierOf = (n) => n >= 6 ? { txt: L.tier6, cls: "is-t6" } : (n >= 4 ? { txt: L.tier4, cls: "is-t4" } : { txt: L.tier3, cls: "is-t3" });

  const renderMuhPortrait = (st) => {
    const tier = tierOf(st.weeklyVermedi);
    return `<div class="hs75-muh-person ${isSplit ? "is-split" : "is-solo"}">
      <div class="hs75-vignette-wrap">
        ${st.aiSadUrl
          ? `<img src="${esc(st.aiSadUrl)}" alt="${esc(st.name)}" />`
          : `<div class="tv-coin-avatar is-crimson" style="font-size:84px;">${esc(getInitials(st.name))}</div>`}
        <div class="hs75-vignette-mask"></div>
      </div>
      <div class="hs75-muh-copy">
        <span class="hs75-muh-tier ${tier.cls}">${esc(tier.txt)}</span>
        <div class="hs75-muh-pname">${esc(st.name)}</div>
        <div class="hs75-muh-pgrp">${esc(st.groupTitle)}</div>
        <div class="hs75-muh-bigmiss"><strong>${st.weeklyVermedi}</strong> <span>${esc(L.missedLbl)}</span></div>
        <div class="hs75-day-lamps">
          ${(st.dayStates || []).map((ds, i) => `<div class="hs75-lamp is-${ds}"><span>${esc((L.daysShort && L.daysShort[i]) || "")}</span><i></i></div>`).join("")}
        </div>
      </div>
    </div>`;
  };

  const durMs = (isFirstPage ? 4000 : 0) + (isSplit ? 9500 : 7500) + (isLastPage ? 4500 : 0);

  return {
    totalPages,
    durMs,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.b4Kicker,
    html: `<div id="hs75MuhRoot" class="tv-slide-wrap hs75-stage hs75-bg-muhasabah" data-first="${isFirstPage ? "1" : "0"}" data-last="${isLastPage ? "1" : "0"}" data-focus-ms="${isSplit ? 9500 : 7500}">
      <!-- PHASE 1: CINEMA BLACKOUT (ONLY ON PAGE 1) -->
      ${isFirstPage ? `<div id="hs75MuhBlackout" class="hs75-muh-phase hs75-blackout-box">
        <div class="hs75-bo-sub">${esc(L.blackoutSub)}</div>
        <div class="hs75-bo-line">${esc(L.blackoutLine)}</div>
      </div>` : ""}

      <!-- PHASE 2: SEAMLESS VIGNETTE PORTRAIT FOCUS -->
      <div id="hs75MuhFocus" class="hs75-muh-phase ${isFirstPage ? "hidden" : ""}">
        <div class="hs75-muh-topbar">
          <span>${esc(L.b4Kicker)}</span>
          <span>${esc(L.badge)} • ${pageIdx + 1}/${totalPages}</span>
        </div>
        <div class="hs75-muh-stage-grid ${isSplit ? "is-two" : "is-one"}">
          ${slice.map(renderMuhPortrait).join("")}
        </div>
      </div>

      <!-- PHASE 3: FAJAR SENİN (ONLY AT END OF LAST PAGE) -->
      ${isLastPage ? `<div id="hs75MuhDawn" class="hs75-muh-phase hs75-dawn-panel hidden">
        <div class="hs75-dawn-kicker">${esc(L.dawnKicker)}</div>
        <div class="hs75-dawn-title">${esc(L.dawnTitle)}</div>
        <div class="hs75-dawn-names">
          ${list.map(st => `<span class="hs75-dawn-chip">${esc(st.name)}</span>`).join("")}
        </div>
        <div class="hs75-dawn-quote">${esc(L.b4Quote)}</div>
      </div>` : ""}
    </div>`
  };
};

function startHs75MuhasabahDirector() {
  const root = $("hs75MuhRoot");
  if (!root) return;
  const isFirst = root.getAttribute("data-first") === "1";
  const isLast = root.getAttribute("data-last") === "1";
  const focusMs = Number(root.getAttribute("data-focus-ms")) || 8000;

  if (isFirst) hsAudio75.playMuhasabahRainNey();
  let tCursor = 0;

  if (isFirst && $("hs75MuhBlackout")) {
    document.body.classList.add("hs75-blackout");
    tCursor = 3900;
    _tvHsExtraTimers75.push(setTimeout(() => {
      document.body.classList.remove("hs75-blackout");
      if ($("hs75MuhBlackout")) $("hs75MuhBlackout").classList.add("hidden");
      if ($("hs75MuhFocus")) $("hs75MuhFocus").classList.remove("hidden");
    }, tCursor));
  }

  if (isLast && $("hs75MuhDawn")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      if ($("hs75MuhFocus")) $("hs75MuhFocus").classList.add("hidden");
      if ($("hs75MuhDawn")) $("hs75MuhDawn").classList.remove("hidden");
      hsAudio75.playDawnChord();
    }, tCursor + focusMs));
  }
}

// Wire Babak 0 Countdown + Gala v3 sequence into buildActiveSlidesList, renderSlideHtml & showCurrentSlide!
const _origBuildSlides75 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  if (getActiveHolidayInfo62(an.bdt).active) return ["holiday_day"];
  if (isHaftaSonuActiveNow74(an.bdt)) {
    const seq = [];
    const cdSec = Number(tvConfig.hsConfig?.countdownSec ?? 15);
    if (cdSec > 0 && !_tvHsDidCountdown75) seq.push("hs_countdown");
    seq.push("hs_score", "hs_groups", "hs_stars");
    if (!tvConfig.guestMode) seq.push("hs_muhasabah");
    const hc = tvConfig.hsConfig || DEFAULT_TV_CONFIG.hsConfig;
    if (hc.videoEnabled && hc.videoUrl) seq.push("hs_video");
    return seq;
  }
  _tvHsDidCountdown75 = false;
  return _origBuildSlides75(an);
};

const _origRenderSlide75 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "hs_countdown") {
    const langKey = getActiveHsLang74();
    return renderHsAct0Countdown75(HS74_I18N[langKey] || HS74_I18N.tr);
  }
  return _origRenderSlide75(key, an, subPage);
};

const _origShowSlide75 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearHs75AllTimers();
  const res = _origShowSlide75(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  const delay = (!useStinger || tvConfig.animMode === "sabit") ? 60 : 350;

  if (!key || !key.startsWith("hs_")) {
    hsAudio75.stopAll();
    return res;
  }
  if (key === "hs_countdown") {
    _tvHsDidCountdown75 = true;
    _tvHsExtraTimers75.push(setTimeout(startHs75CountdownLoop, delay));
  } else if (key === "hs_score") {
    _tvHsExtraTimers75.push(setTimeout(() => {
      hsAudio75.playVerdict();
      const st = $("hs75VerdictStamp");
      if (st) st.classList.add("is-slammed");
    }, delay));
  } else if (key === "hs_stars") {
    _tvHsExtraTimers75.push(setTimeout(startHs75LegendsSpotlight, delay));
  } else if (key === "hs_muhasabah") {
    _tvHsExtraTimers75.push(setTimeout(startHs75MuhasabahDirector, delay));
  } else if (key === "hs_video") {
    hsAudio75.stopAll();
  }
  return res;
};

// Include custom Namaz & Gala v3 audio/countdown in Realtime config signature!
const _origGetSig75 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig75()
    + "|" + JSON.stringify(tvConfig.namazCustomSlots || null)
    + "|" + String(tvConfig.namazDurMin || 15)
    + "|" + JSON.stringify(tvConfig.namazOverride || null);
};

// Also reset countdown flag when Demo Hafta Sonu is toggled ON
if (IS_DEMO_MODE) {
  $("demoHaftaSonuBtn74")?.addEventListener("click", () => {
    _tvHsDidCountdown75 = false;
    invalidateTvAnalyticsCache75();
  }, true);
}


// ============================================================================
// v=ist98 HAFTA SONU GALA v3 — 1:1 CINEMA BROADCAST PARITY + BUGFIXES
// 1) Rich full Mon–Sat + Previous-Week Demo Dataset so Babak 0, 1, 2, 3, 4
//    ALL showcase live scores (+6%), Stars, & 3x+ Muhasabah in ?demo=1!
// 2) Bulletproof Babak 0 Countdown (15s -> 0 -> auto-advance to Babak 1!)
// 3) Luxury Studio Medallion Portrait Fallback (zero stretched giant circles!)
// 4) Full-Bleed 3D Cinema Theater for Babak 0–4 matching Demo v3 1:1!
// ============================================================================

// Enrich Demo Dataset with full Mon–Sat week + previous-week baseline so Demo shows ALL 5 Acts richly!
const _origLoadDemo76 = loadDemoDataset;
loadDemoDataset = function () {
  _origLoadDemo76();
  const bdt = getBdtNow();
  const mon = getMondayISO(bdt.iso);
  const prevMon = addDaysISO(mon, -7);
  const d = (offset) => addDaysISO(mon, offset);
  const p = (offset) => addDaysISO(prevMon, offset);

  // Build realistic Mon..Sat logs for Demo so:
  // - d1, d2, d3, d4, d9, h1 are 100% Zero-Miss Stars (6/6 Verdi)
  // - d7 (4x Vermedi), d8 (3x Vermedi), d5 (3x Vermedi) qualify for >=3x Muhasabah!
  // - Agus He (~94%), Şerif He (~85%), Raşit He (~83%), Masud He (~78%)
  const demoWeekLogs = [];
  const push6 = (sid, pattern) => {
    pattern.forEach((st, i) => {
      if (!st) return;
      demoWeekLogs.push({ date: d(i), studentId: sid, status: st, updatedAt: new Date(Date.now() - (6 - i) * 3600000).toISOString() });
    });
  };
  const S = "Setor", N = "Tidak Setor";
  push6("d1",  [S, S, S, S, S, S]); // Agus He - 100%
  push6("d4",  [S, S, S, S, S, S]); // Agus He - 100%
  push6("d2",  [S, S, S, S, S, S]); // Şerif He - 100%
  push6("d3",  [S, S, S, S, S, S]); // Masud He - 100%
  push6("d9",  [S, S, S, S, S, S]); // Raşit He - 100%
  push6("d6",  [S, S, S, N, S, S]); // Masud He - 1x miss
  push6("d10", [S, S, N, S, S, N]); // Raşit He - 2x miss
  push6("d11", [S, N, S, S, N, S]); // Masud He - 2x miss
  push6("d7",  [N, S, N, N, S, N]); // Agus He  - 4x Vermedi (KRİTİK MUHASEBE!)
  push6("d8",  [S, N, S, N, N, S]); // Şerif He - 3x Vermedi (CİDDİ UYARI!)
  push6("d5",  [N, S, N, S, N, S]); // Şerif He - 3x Vermedi (CİDDİ UYARI!)

  // Previous week baseline (~76% Hafızlık so this week shows strong positive trend!)
  ["d1","d2","d3","d4","d5","d6","d7","d8","d9","d10","d11"].forEach((sid, sIdx) => {
    for (let i = 0; i < 6; i++) {
      const missed = (sIdx % 3 === 0 && i === 2) || (sIdx >= 6 && (i === 1 || i === 4));
      demoWeekLogs.push({ date: p(i), studentId: sid, status: missed ? N : S });
    }
  });
  tvLogs = demoWeekLogs;

  const demoHz = [];
  for (let i = 0; i < 6; i++) {
    demoHz.push({ date: d(i), studentId: "h1", status: S });
    demoHz.push({ date: d(i), studentId: "h2", status: i === 2 ? N : S });
    demoHz.push({ date: p(i), studentId: "h1", status: i === 4 ? N : S });
    demoHz.push({ date: p(i), studentId: "h2", status: (i === 1 || i === 3) ? N : S });
  }
  tvHzLogs = demoHz;

  tvConfig.juzMilestones = [
    { name: "Muhammed Yusuf", groupTitle: "Agus He", label: "14. Cüz'e Geçti!", dateISO: d(2), ts: Date.now() - 86400000 },
    { name: "Ahmet Bilal", groupTitle: "Şerif He", label: "22. Cüz'e Geçti!", dateISO: d(4), ts: Date.now() - 3600000 }
  ];
};

// Helper: Luxury studio portrait OR framed monogram crest (NEVER a giant stretched circle!)
function renderHs76PortraitInner(photoUrl, name, theme = "gold") {
  if (photoUrl) {
    return `<img src="${esc(photoUrl)}" alt="${esc(name)}" class="hs76-real-photo" />`;
  }
  return `<div class="hs76-crest-fallback is-${theme}">
    <div class="hs76-crest-aura"></div>
    <div class="hs76-crest-medallion">
      <span>${esc(getInitials(name))}</span>
    </div>
    <div class="hs76-crest-sub">${theme === "muh" ? "AI REFLEKTİF" : (theme === "hoca" ? "GRUP HOCASI" : "AI HEROİK")}</div>
  </div>`;
}

// --- BABAK 0: GERİ SAYIM (CINEMATIC CALL TO SCREEN + AUTO-ADVANCE AT 0) ---
renderHsAct0Countdown75 = function (L) {
  const sec = IS_DEMO_MODE ? 10 : Math.max(5, Number(tvConfig.hsConfig?.countdownSec) || 15);
  return {
    totalPages: 1,
    durMs: (sec + 2) * 1000,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.modePill,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-verdict">
      <div class="hs76-stage-topbar">
        <span class="hs76-top-kicker">✦ ${esc(L.modePill)}</span>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>
      <div class="hs75-cd-shell">
        <div class="hs75-cd-kicker">${esc(L.b0Kicker)}</div>
        <div class="hs75-cd-title">${esc(L.b0Title)}</div>
        <div class="hs76-cd-orb-wrap">
          <div class="hs76-cd-spin-ring"></div>
          <div class="hs75-cd-ring">
            <div id="hs75CdNum" class="hs75-cd-num">${sec}</div>
          </div>
        </div>
        <div class="hs75-cd-sub">${esc(L.b0Sub)}</div>
      </div>
    </div>`
  };
};

startHs75CountdownLoop = function () {
  const numEl = $("hs75CdNum");
  if (!numEl) return;
  let rem = Math.max(3, Number(numEl.textContent) || 10);
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b0", true);
  if (!hasMp3) hsAudio75.playTick(rem <= 5);
  const iv = setInterval(() => {
    rem--;
    const el = $("hs75CdNum");
    if (!el) { clearInterval(iv); return; }
    if (rem <= 0) {
      el.textContent = "0";
      el.classList.add("is-urgent");
      clearInterval(iv);
      _tvHsDidCountdown75 = true;
      _tvHsExtraTimers75.push(setTimeout(() => {
        if (tvPaused) return;
        tvSlideIdx = 0; // Now buildActiveSlidesList drops hs_countdown so index 0 is hs_score!
        showCurrentSlide(true, true);
      }, 650));
      return;
    }
    el.textContent = String(rem);
    el.classList.toggle("is-urgent", rem <= 5);
    if (!hasMp3) hsAudio75.playTick(rem <= 5);
  }, 1000);
  _tvHsExtraTimers75.push(iv);
};

// --- BABAK 1: THE VERDICT (DEMO v3 GALA LUXURY CARDS) ---
renderHsAct1Score74 = function (an, hs, L) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "▲ +" : "▼ "}${d}%`;
  const overall = Math.round(((hs.curHaf.pct || 0) + (hs.curHz.tot > 0 ? hs.curHz.pct : hs.curHaf.pct)) / 2);
  const overallDelta = hs.hafDelta !== null ? hs.hafDelta : 0;
  const stampText = overall >= 88 ? L.verdictRecord : (overallDelta >= 0 ? L.verdictUp : L.verdictFocus);
  const stampCls = overall >= 88 ? "is-record" : (overallDelta >= 0 ? "is-up" : "is-warn");

  const renderCard = (title, cur, prev, delta, isHz) => {
    const circ = 2 * Math.PI * 72;
    const off = (circ * (1 - cur.pct / 100)).toFixed(1);
    const dCls = delta === null ? "" : (delta >= 0 ? "is-up" : "is-down");
    return `<div class="hs76-v-card ${isHz ? "is-hz" : ""}">
      <div class="hs76-corner tl"></div><div class="hs76-corner tr"></div>
      <div class="hs76-corner bl"></div><div class="hs76-corner br"></div>
      <div class="hs76-v-head">${isHz ? "🌱" : "🏆"} ${esc(title)}</div>
      <div class="hs76-v-ring-box">
        <svg viewBox="0 0 180 180" class="hs76-v-svg">
          <circle cx="90" cy="90" r="72" class="hs76-v-rbg"></circle>
          <circle cx="90" cy="90" r="72" class="hs76-v-rfg ${isHz ? "is-hz" : ""}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off}"></circle>
        </svg>
        <div class="hs76-v-pct" data-countup="${cur.pct}" data-prefix="%">%${cur.pct}</div>
      </div>
      <div class="hs76-v-delta ${dCls}">${esc(L.vsPrev)}: <strong>${esc(fmtD(delta))}</strong> ${prev.tot > 0 ? `(%${prev.pct})` : ""}</div>
      <div class="hs76-v-counts">
        <div class="hs76-v-cnt is-ok"><span>${esc(L.verdi)}</span><strong data-countup="${cur.v}">${cur.v}</strong></div>
        <div class="hs76-v-cnt is-no"><span>${esc(L.vermedi)}</span><strong data-countup="${cur.n}">${cur.n}</strong></div>
      </div>
    </div>`;
  };

  const starNames = (hs.stars || []).slice(0, 10).map(s => s.name).join("  ★  ");

  return {
    totalPages: 1,
    durMs: 17000,
    slideMode: "hafta_sonu",
    confetti: overall >= 85,
    redzone: false,
    stinger: L.b1Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-verdict">
      <div class="hs76-gala-header">
        <div class="hs76-gh-left">
          <div class="hs74-kicker">${esc(L.b1Kicker)}</div>
          <div class="hs76-gh-title">${esc(L.b1Title)}</div>
        </div>
        <div class="hs76-gh-right">
          <span class="hs74-lang-pill">${esc(L.badge)}</span>
          <span id="hs75VerdictStamp" class="hs75-verdict-stamp ${stampCls}">${esc(stampText)}</span>
        </div>
      </div>

      <div class="hs76-verdict-grid">
        ${renderCard(L.hafLabel, hs.curHaf, hs.prevHaf, hs.hafDelta, false)}
        ${renderCard(L.hzLabel, hs.curHz, hs.prevHz, hs.hzDelta, true)}
      </div>

      <div class="hs76-stars-bar">
        <span class="hs76-sb-badge">🌟 ${hs.stars.length} ${esc(L.zeroStars)}</span>
        <span class="hs76-sb-names">${esc(starNames || an.weekRange || "")}</span>
        <span class="hs76-sb-champ">👑 ${esc(hs.grpBoard[0] ? `${hs.grpBoard[0].title} • %${hs.grpBoard[0].pct}` : "—")}</span>
      </div>
    </div>`
  };
};

// --- BABAK 2: BALLON D'OR CHAMPION REVEAL + 3D CROWN & GRAND PODIUM ---
renderHsAct2Groups74 = function (an, hs, L) {
  const board = hs.grpBoard || [];
  const g1 = board[0] || { title: "Grup 1", leader: "Hoca", pct: 0, verdi: 0, hocaPhoto: "" };
  const g2 = board[1] || null;
  const g3 = board[2] || null;
  const rest = board.slice(3);

  const ordered = [];
  if (g2) ordered.push({ g: g2, cls: "is-r2", lbl: L.rank2, step: "2", cup: "🥈" });
  ordered.push({ g: g1, cls: "is-r1", lbl: L.rank1, step: "1", cup: "🏆" });
  if (g3) ordered.push({ g: g3, cls: "is-r3", lbl: L.rank3, step: "3", cup: "🥉" });

  const renderSoloReveal = (id, g, badgeTxt, themeCls, isChamp) => !g ? "" : `
    <div id="${id}" class="hs75-p2-phase hidden ${themeCls}">
      ${isChamp ? `<div class="hs76-sunburst"></div><div class="hs76-crown-float">👑</div>` : ""}
      <div class="hs75-solo-badge">${esc(badgeTxt)}</div>
      <div class="hs76-laurel-ring ${themeCls}">
        <div class="hs75-solo-avatar">
          ${renderHs76PortraitInner(g.hocaPhoto, g.leader || g.title, "hoca")}
        </div>
      </div>
      <div class="hs75-solo-grp">${esc(g.title)}</div>
      <div class="hs75-solo-hoca">${esc(L.hocaLbl)}: ${esc(g.leader)}</div>
      <div class="hs76-solo-score-row">
        <span class="hs75-solo-pct">%${g.pct}</span>
        <span class="hs76-solo-verdi-pill">✅ ${g.verdi} ${esc(L.verdi)}</span>
      </div>
    </div>`;

  return {
    totalPages: 1,
    durMs: 25000,
    slideMode: "hafta_sonu",
    confetti: true,
    redzone: false,
    stinger: L.b2Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-podium">
      <div class="hs76-gala-header">
        <div class="hs76-gh-left">
          <div class="hs74-kicker">${esc(L.b2Kicker)}</div>
          <div class="hs76-gh-title">${esc(L.b2Title)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>

      <div id="hs75PhaseRoulette" class="hs75-p2-phase">
        <div class="hs75-roulette-q">✨ ${esc(L.rouletteQ)} ✨</div>
        <div class="hs75-roulette-sub">${esc(L.rouletteSub)}</div>
        <div class="hs75-roulette-chips">
          ${board.map((g, idx) => `<div class="hs75-r-chip" data-r-idx="${idx}">
            <span class="hs76-rc-grp">${esc(g.title)}</span>
            <span class="hs76-rc-hoca">${esc(g.leader)}</span>
          </div>`).join("")}
        </div>
      </div>

      ${renderSoloReveal("hs75PhaseRank3", g3, L.rank3, "is-bronze", false)}
      ${renderSoloReveal("hs75PhaseRank2", g2, L.rank2, "is-silver", false)}
      ${renderSoloReveal("hs75PhaseRank1", g1, L.rank1, "is-champion", true)}

      <div id="hs75PhaseGrandPodium" class="hs75-p2-phase hidden hs75-p2-podium-wrap">
        <div class="hs76-3d-podium-arena">
          ${ordered.map(({ g, cls, lbl, step, cup }) => `
            <div class="hs76-3d-pod ${cls}">
              ${step === "1" ? `<div class="hs76-pod-crown">👑</div>` : ""}
              <div class="hs76-pod-ribbon">${esc(lbl)}</div>
              <div class="hs76-pod-avatar">
                ${renderHs76PortraitInner(g.hocaPhoto, g.leader || g.title, "hoca")}
              </div>
              <div class="hs76-pod-gname">${esc(g.title)}</div>
              <div class="hs76-pod-hname">${esc(g.leader)}</div>
              <div class="hs76-pod-pct">%${g.pct}</div>
              <div class="hs76-pod-step">
                <span class="hs76-step-cup">${cup}</span>
                <span class="hs76-step-num">${step}</span>
              </div>
            </div>`).join("")}
        </div>
        ${rest.length ? `<div class="hs74-other-grps" style="margin-top:8px;">
          ${rest.map((g, i) => `<span class="hs74-other-chip">#${i + 4} <strong>${esc(g.title)}</strong> (${esc(g.leader)}) • %${g.pct}</span>`).join("")}
        </div>` : ""}
      </div>
    </div>`
  };
};

// --- BABAK 3: HALL OF LEGENDS v3 — 3x1 RAKSASA TEGAK HOLOGRAPHIC MVP ---
renderHsAct3Stars74 = function (an, hs, L, subPage) {
  const list = hs.stars || [];
  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const pageIdx = subPage % totalPages;
  const slice = list.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

  return {
    totalPages,
    durMs: 13000,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.b3Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-legends">
      <div class="hs76-gala-header">
        <div class="hs76-gh-left">
          <div class="hs74-kicker">${esc(L.b3Kicker)}</div>
          <div class="hs76-gh-title">${esc(L.b3Title)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}${totalPages > 1 ? ` • ${pageIdx + 1}/${totalPages}` : ""}</span>
      </div>

      ${slice.length ? `<div id="hs75LegendsRow" class="hs75-mvp-row count-${slice.length}">
        ${slice.map((st, idx) => `<div class="hs75-mvp-card hs76-mvp-deluxe ${idx === 0 ? "is-spot" : "is-dim"}" style="--d:${idx * 130}ms;">
          <div class="hs76-corner tl"></div><div class="hs76-corner tr"></div>
          <div class="hs75-holo-sheen"></div>
          <div class="hs75-mvp-top-badges">
            <span class="hs75-mvp-pill-100">★ %100</span>
            <span class="hs75-mvp-pill-juz">${esc(st.juzLbl)}</span>
          </div>
          <div class="hs75-mvp-portrait">
            ${renderHs76PortraitInner(st.aiHeroUrl, st.name, "gold")}
            <div class="hs76-mvp-fade"></div>
          </div>
          <div class="hs75-mvp-bottom">
            <div class="hs75-mvp-name">${esc(st.name)}</div>
            <div class="hs75-mvp-grp">${esc(st.groupTitle)}</div>
            <div class="hs75-mvp-stats">
              <span class="hs75-mvp-streak">🔥 ${st.streak} ${esc(L.mvpStreak)}</span>
              ${st.jumped ? `<span class="hs75-mvp-cuz-up">${esc(L.mvpCuzUp)}</span>` : ""}
            </div>
          </div>
        </div>`).join("")}
      </div>` : `<div class="tv-center-state"><div class="tv-center-title">🌟 ${esc(L.b3Empty)}</div></div>`}

      ${hs.weekMilestones.length ? `<div class="hs74-mile-ribbon">
        <strong>${esc(L.mileRibbon)}</strong>
        ${hs.weekMilestones.map(m => `<span class="hs74-mile-chip">${esc(m.name)} • ${esc(m.label)}</span>`).join("")}
      </div>` : ""}
    </div>`
  };
};

// --- BABAK 4: CINEMA BLACKOUT MUHASABAH v3 (SEAMLESS VIGNETTE -> FAJAR SENİN) ---
renderHsAct4Muhasabah74 = function (an, hs, L, subPage) {
  const list = hs.muhasabah3Plus || [];
  if (!list.length) {
    return {
      totalPages: 1,
      durMs: 11000,
      slideMode: "hafta_sonu",
      confetti: true,
      redzone: false,
      stinger: L.b4Kicker,
      html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-muhasabah">
        <div class="hs75-muh-phase hs75-dawn-panel">
          <div class="hs75-dawn-kicker">✨ ${esc(L.b4Kicker)}</div>
          <div class="hs75-dawn-title" style="color:#6ee7b7;">${esc(L.b4AllOk)}</div>
          <div class="hs75-dawn-quote">${esc(L.b4Quote)}</div>
        </div>
      </div>`
    };
  }

  const pref = (tvConfig.hsConfig && tvConfig.hsConfig.muhLayout) || "auto";
  const isSplit = pref === "split" || (pref === "auto" && list.length >= 4);
  const perPage = isSplit ? 2 : 1;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const pageIdx = subPage % totalPages;
  const isFirstPage = pageIdx === 0;
  const isLastPage = pageIdx === totalPages - 1;
  const slice = list.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

  const tierOf = (n) => n >= 6 ? { txt: L.tier6, cls: "is-t6" } : (n >= 4 ? { txt: L.tier4, cls: "is-t4" } : { txt: L.tier3, cls: "is-t3" });

  const renderMuhPortrait = (st) => {
    const tier = tierOf(st.weeklyVermedi);
    return `<div class="hs75-muh-person ${isSplit ? "is-split" : "is-solo"}">
      <div class="hs75-vignette-wrap">
        ${renderHs76PortraitInner(st.aiSadUrl, st.name, "muh")}
        <div class="hs75-vignette-mask"></div>
      </div>
      <div class="hs75-muh-copy">
        <span class="hs75-muh-tier ${tier.cls}">${esc(tier.txt)}</span>
        <div class="hs75-muh-pname">${esc(st.name)}</div>
        <div class="hs75-muh-pgrp">${esc(st.groupTitle)}</div>
        <div class="hs75-muh-bigmiss"><strong>${st.weeklyVermedi}</strong> <span>${esc(L.missedLbl)}</span></div>
        <div class="hs75-day-lamps">
          ${(st.dayStates || []).map((ds, i) => `<div class="hs75-lamp is-${ds}"><span>${esc((L.daysShort && L.daysShort[i]) || "")}</span><i></i></div>`).join("")}
        </div>
      </div>
    </div>`;
  };

  const durMs = (isFirstPage ? 4200 : 0) + (isSplit ? 9500 : 7500) + (isLastPage ? 5000 : 0);

  return {
    totalPages,
    durMs,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.b4Kicker,
    html: `<div id="hs75MuhRoot" class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-muhasabah" data-first="${isFirstPage ? "1" : "0"}" data-last="${isLastPage ? "1" : "0"}" data-focus-ms="${isSplit ? 9500 : 7500}">
      <div class="hs76-rain-overlay" aria-hidden="true"></div>

      ${isFirstPage ? `<div id="hs75MuhBlackout" class="hs75-muh-phase hs75-blackout-box">
        <div class="hs75-bo-sub">${esc(L.blackoutSub)}</div>
        <div class="hs75-bo-line">${esc(L.blackoutLine)}</div>
      </div>` : ""}

      <div id="hs75MuhFocus" class="hs75-muh-phase ${isFirstPage ? "hidden" : ""}">
        <div class="hs75-muh-topbar">
          <span>🌧️ ${esc(L.b4Kicker)}</span>
          <span>${esc(L.badge)} • ${pageIdx + 1}/${totalPages}</span>
        </div>
        <div class="hs75-muh-stage-grid ${isSplit ? "is-two" : "is-one"}">
          ${slice.map(renderMuhPortrait).join("")}
        </div>
      </div>

      ${isLastPage ? `<div id="hs75MuhDawn" class="hs75-muh-phase hs75-dawn-panel hidden">
        <div class="hs75-dawn-kicker">${esc(L.dawnKicker)}</div>
        <div class="hs75-dawn-title">${esc(L.dawnTitle)}</div>
        <div class="hs75-dawn-names">
          ${list.map(st => `<span class="hs75-dawn-chip">${esc(st.name)}</span>`).join("")}
        </div>
        <div class="hs75-dawn-quote">${esc(L.b4Quote)}</div>
      </div>` : ""}
    </div>`
  };
};

// Fix Babak 0 Countdown flag bug: NEVER mark _tvHsDidCountdown75 = true before countdown finishes!
const _origShowSlide76 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const wasCd = _tvHsDidCountdown75;
  const res = _origShowSlide76(resetSub, useStinger);
  if (tvSlides[tvSlideIdx] === "hs_countdown") {
    _tvHsDidCountdown75 = wasCd; // Keep false while countdown is actively ticking so it NEVER vanishes prematurely!
  }
  return res;
};

// Cleanly replace demoHaftaSonuBtn74 listener so clicking 🏆 Hafta Sonu ALWAYS starts from Babak 0 Countdown!
if (IS_DEMO_MODE && $("demoHaftaSonuBtn74")) {
  const oldBtn = $("demoHaftaSonuBtn74");
  const freshBtn = oldBtn.cloneNode(true);
  oldBtn.parentNode.replaceChild(freshBtn, oldBtn);
  freshBtn.addEventListener("click", () => {
    tvDemoForceHaftaSonu74 = !tvDemoForceHaftaSonu74;
    tvDemoForceDers58 = false;
    tvDemoForceHoliday62 = false;
    tvDemoForceMorning50 = false;
    _tvHsDidCountdown75 = false;
    invalidateTvAnalyticsCache75();
    freshBtn.classList.toggle("is-on", tvDemoForceHaftaSonu74);
    $("demoDersBtn")?.classList.remove("is-on");
    $("demoHolidayBtn")?.classList.remove("is-on");
    $("demoMorningBtn")?.classList.remove("is-on");
    tvSlideIdx = 0;
    showCurrentSlide(true, true);
  });
}


// ============================================================================
// v=ist98 GALA v3 CINEMA CHOREOGRAPHY UPGRADE (SMOOTH + ZERO TV BRO PENALTY)
// Fixes awkward static pop-in after Countdown:
// 1) Babak 0: Punchy tick pulse + shockwave on 3-2-1 + "✨ BAŞLIYOR!" climax + smooth dissolve
// 2) Babak 1: 3-Beat Reveal: Opening Verdict Curtain -> Cards Glide + SVG Ring Sweep + Real Count-Up -> Stamp Slam!
// 3) Babak 2: Smooth phase cross-fades + staggered 3D Podium rise (#3 -> #2 -> #1)
// 4) Babak 3: Clean staggered entrance -> smooth Dynamic Spotlight Walk handoff
// 5) Babak 4: Smooth Blackout -> Vignette fade + sequential 6-day lamp reveal -> Fajar Senin
// ============================================================================

Object.assign(HS74_I18N.tr, {
  cdGo: "✨ BAŞLIYOR!",
  vCurtainEyebrow: "✦ BABAK 1 • HAFTANIN BÜYÜK FİNALİ",
  vCurtainTitle: "HAFTANIN KARARI AÇIKLANIYOR..."
});
Object.assign(HS74_I18N.bn, {
  cdGo: "✨ শুরু হচ্ছে!",
  vCurtainEyebrow: "✦ পর্ব ১ • সাপ্তাহিক মহা-ফাইনাল",
  vCurtainTitle: "সপ্তাহের ফলাফল ঘোষণা হচ্ছে..."
});
Object.assign(HS74_I18N.en, {
  cdGo: "✨ SHOWTIME!",
  vCurtainEyebrow: "✦ ACT 1 • WEEKLY GRAND FINALE",
  vCurtainTitle: "THE WEEKLY VERDICT IS IN..."
});

// --- 1. BABAK 0: PUNCHY TICK + SHOCKWAVE + "BAŞLIYOR!" CLIMAX + SMOOTH DISSOLVE ---
renderHsAct0Countdown75 = function (L) {
  const sec = IS_DEMO_MODE ? 8 : Math.max(5, Number(tvConfig.hsConfig?.countdownSec) || 15);
  return {
    totalPages: 1,
    durMs: (sec + 3) * 1000,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.modePill,
    html: `<div id="hs77CdStage" class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-verdict" data-go-lbl="${esc(L.cdGo)}">
      <div class="hs76-stage-topbar">
        <span class="hs76-top-kicker">✦ ${esc(L.modePill)}</span>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>
      <div class="hs75-cd-shell">
        <div class="hs75-cd-kicker">${esc(L.b0Kicker)}</div>
        <div class="hs75-cd-title">${esc(L.b0Title)}</div>
        <div class="hs76-cd-orb-wrap">
          <div id="hs77CdPulse" class="hs77-cd-pulse-ring"></div>
          <div class="hs76-cd-spin-ring"></div>
          <div class="hs75-cd-ring">
            <div id="hs75CdNum" class="hs75-cd-num">${sec}</div>
          </div>
        </div>
        <div class="hs75-cd-sub">${esc(L.b0Sub)}</div>
      </div>
    </div>`
  };
};

startHs75CountdownLoop = function () {
  const numEl = $("hs75CdNum");
  if (!numEl) return;
  let rem = Math.max(3, Number(numEl.textContent) || 8);
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b0", true);
  const pulseTick = (urgent) => {
    const n = $("hs75CdNum");
    if (n) {
      n.classList.remove("is-tick-pop");
      void n.offsetWidth;
      n.classList.add("is-tick-pop");
      _tvHsExtraTimers75.push(setTimeout(() => n.classList.remove("is-tick-pop"), 220));
    }
    const pr = $("hs77CdPulse");
    if (pr && urgent) {
      pr.classList.remove("is-ping");
      void pr.offsetWidth;
      pr.classList.add("is-ping");
    }
  };
  if (!hasMp3) hsAudio75.playTick(rem <= 3);
  pulseTick(rem <= 3);

  const iv = setInterval(() => {
    rem--;
    const el = $("hs75CdNum");
    if (!el) { clearInterval(iv); return; }
    if (rem <= 0) {
      clearInterval(iv);
      const stage = $("hs77CdStage");
      const goLbl = (stage && stage.getAttribute("data-go-lbl")) || "✨ BAŞLIYOR!";
      el.textContent = goLbl;
      el.classList.add("is-go-burst");
      pulseTick(true);
      if (!hasMp3) {
        [392, 523.25, 659.25, 783.99].forEach((f, i) => hsAudio75.tone(f, i * 0.06, 0.95, "triangle", 0.08));
      }
      _tvHsDidCountdown75 = true;
      _tvHsExtraTimers75.push(setTimeout(() => {
        if ($("hs77CdStage")) $("hs77CdStage").classList.add("hs77-stage-out");
      }, 650));
      _tvHsExtraTimers75.push(setTimeout(() => {
        if (tvPaused) return;
        tvSlideIdx = 0; // Index 0 is now hs_score; dissolve smoothly with NO jarring stinger cut!
        showCurrentSlide(true, false);
      }, 1050));
      return;
    }
    el.textContent = String(rem);
    el.classList.toggle("is-urgent", rem <= 3);
    pulseTick(rem <= 3);
    if (!hasMp3) hsAudio75.playTick(rem <= 3);
  }, 1000);
  _tvHsExtraTimers75.push(iv);
};

// --- 2. BABAK 1: 3-BEAT VERDICT CURTAIN -> GLIDE CARDS + RING SWEEP + REAL COUNT-UP -> STAMP SLAM ---
renderHsAct1Score74 = function (an, hs, L) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "▲ +" : "▼ "}${d}%`;
  const overall = Math.round(((hs.curHaf.pct || 0) + (hs.curHz.tot > 0 ? hs.curHz.pct : hs.curHaf.pct)) / 2);
  const overallDelta = hs.hafDelta !== null ? hs.hafDelta : 0;
  const stampText = overall >= 88 ? L.verdictRecord : (overallDelta >= 0 ? L.verdictUp : L.verdictFocus);
  const stampCls = overall >= 88 ? "is-record" : (overallDelta >= 0 ? "is-up" : "is-warn");

  const renderCard = (title, cur, prev, delta, isHz) => {
    const circ = 2 * Math.PI * 72;
    const targetOff = (circ * (1 - cur.pct / 100)).toFixed(1);
    const dCls = delta === null ? "" : (delta >= 0 ? "is-up" : "is-down");
    return `<div class="hs76-v-card ${isHz ? "is-hz" : ""}">
      <div class="hs76-corner tl"></div><div class="hs76-corner tr"></div>
      <div class="hs76-corner bl"></div><div class="hs76-corner br"></div>
      <div class="hs76-v-head">${isHz ? "🌱" : "🏆"} ${esc(title)}</div>
      <div class="hs76-v-ring-box">
        <svg viewBox="0 0 180 180" class="hs76-v-svg">
          <circle cx="90" cy="90" r="72" class="hs76-v-rbg"></circle>
          <circle cx="90" cy="90" r="72" class="hs76-v-rfg ${isHz ? "is-hz" : ""}" data-hs77-ring-off="${targetOff}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${circ.toFixed(1)}"></circle>
        </svg>
        <div class="hs76-v-pct" data-hs77-cu="${cur.pct}" data-hs77-pre="%">%0</div>
      </div>
      <div class="hs76-v-delta ${dCls}">${esc(L.vsPrev)}: <strong>${esc(fmtD(delta))}</strong> ${prev.tot > 0 ? `(%${prev.pct})` : ""}</div>
      <div class="hs76-v-counts">
        <div class="hs76-v-cnt is-ok"><span>${esc(L.verdi)}</span><strong data-hs77-cu="${cur.v}">0</strong></div>
        <div class="hs76-v-cnt is-no"><span>${esc(L.vermedi)}</span><strong data-hs77-cu="${cur.n}">0</strong></div>
      </div>
    </div>`;
  };

  const starNames = (hs.stars || []).slice(0, 10).map(s => s.name).join("  ★  ");

  return {
    totalPages: 1,
    durMs: 18500,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.b1Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-verdict">
      <!-- BEAT 1: OPENING VERDICT CURTAIN -->
      <div id="hs77VerdictCurtain" class="hs77-verdict-curtain">
        <div class="hs77-vc-eyebrow">${esc(L.vCurtainEyebrow)}</div>
        <div class="hs77-vc-headline">${esc(L.vCurtainTitle)}</div>
        <div class="hs77-vc-line"></div>
      </div>

      <!-- BEAT 2 & 3: CARDS GLIDE -> RINGS SWEEP -> COUNT-UP -> STAMP SLAM -->
      <div id="hs77VerdictContent" class="hs77-verdict-content is-waiting">
        <div class="hs76-gala-header">
          <div class="hs76-gh-left">
            <div class="hs74-kicker">${esc(L.b1Kicker)}</div>
            <div class="hs76-gh-title">${esc(L.b1Title)}</div>
          </div>
          <div class="hs76-gh-right">
            <span class="hs74-lang-pill">${esc(L.badge)}</span>
            <span id="hs75VerdictStamp" class="hs75-verdict-stamp ${stampCls}">${esc(stampText)}</span>
          </div>
        </div>

        <div class="hs76-verdict-grid">
          ${renderCard(L.hafLabel, hs.curHaf, hs.prevHaf, hs.hafDelta, false)}
          ${renderCard(L.hzLabel, hs.curHz, hs.prevHz, hs.hzDelta, true)}
        </div>

        <div class="hs76-stars-bar">
          <span class="hs76-sb-badge">🌟 ${hs.stars.length} ${esc(L.zeroStars)}</span>
          <span class="hs76-sb-names">${esc(starNames || an.weekRange || "")}</span>
          <span class="hs76-sb-champ">👑 ${esc(hs.grpBoard[0] ? `${hs.grpBoard[0].title} • %${hs.grpBoard[0].pct}` : "—")}</span>
        </div>
      </div>
    </div>`
  };
};

// Lightweight 25fps interval count-up (zero 60fps CPU overhead on TV Bro!)
function runHs77VerdictChoreography() {
  const curtain = $("hs77VerdictCurtain");
  const content = $("hs77VerdictContent");
  if (!content) return;

  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b1", false);
  if (!hasMp3) {
    // Rising swell during curtain intro
    hsAudio75.tone(165, 0, 1.65, "sine", 0.055, 392);
    hsAudio75.tone(247, 0.25, 1.4, "triangle", 0.035, 587);
  }

  // Beat 2 (at 1.55s): Lift curtain -> glide cards in -> sweep rings -> count up numbers!
  _tvHsExtraTimers75.push(setTimeout(() => {
    if (curtain) curtain.classList.add("is-lifted");
    content.classList.remove("is-waiting");

    // Sweep SVG progress rings smoothly
    _tvHsExtraTimers75.push(setTimeout(() => {
      document.querySelectorAll("[data-hs77-ring-off]").forEach(c => {
        c.style.strokeDashoffset = c.getAttribute("data-hs77-ring-off");
      });
      // Smooth lightweight count-up (~25fps interval = 40ms step, 1300ms total)
      const items = Array.from(document.querySelectorAll("[data-hs77-cu]")).map(el => ({
        el,
        target: Number(el.getAttribute("data-hs77-cu")) || 0,
        pre: el.getAttribute("data-hs77-pre") || ""
      }));
      const tStart = Date.now();
      const dur = 1300;
      const cuIv = setInterval(() => {
        const p = Math.min(1, (Date.now() - tStart) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        items.forEach(it => {
          if (document.body.contains(it.el)) {
            it.el.textContent = it.pre + String(Math.round(it.target * ease));
          }
        });
        if (p >= 1) clearInterval(cuIv);
      }, 40);
      _tvHsExtraTimers75.push(cuIv);
    }, 180));
  }, 1550));

  // Beat 3 (at 3.15s): Synchronized Stamp Slam + Victory Impact!
  _tvHsExtraTimers75.push(setTimeout(() => {
    const st = $("hs75VerdictStamp");
    if (st) st.classList.add("is-slammed");
    if (!hasMp3) {
      hsAudio75.tone(92, 0, 0.45, "sine", 0.16, 42);
      [523.25, 659.25, 783.99].forEach((f, i) => hsAudio75.tone(f, i * 0.05, 0.9, "triangle", 0.065));
    }
  }, 3150));
}

// --- 3. BABAK 2: SMOOTH PHASE CROSS-FADES + STAGGERED 3D PODIUM RISE ---
startHs74PodiumSuspenseReveal = function () {
  clearHs75AllTimers();
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b2", true);
  const allIds = ["hs75PhaseRoulette", "hs75PhaseRank3", "hs75PhaseRank2", "hs75PhaseRank1", "hs75PhaseGrandPodium"];

  const transitionTo = (nextId, onShown) => {
    const activeEl = allIds.map(id => $(id)).find(el => el && !el.classList.contains("hidden") && el.id !== nextId);
    const commit = () => {
      allIds.forEach(pid => {
        const el = $(pid);
        if (!el) return;
        el.classList.remove("is-leaving");
        el.classList.toggle("hidden", pid !== nextId);
      });
      if (typeof onShown === "function") onShown();
    };
    if (activeEl) {
      activeEl.classList.add("is-leaving");
      _tvHsExtraTimers75.push(setTimeout(commit, 260));
    } else {
      commit();
    }
  };

  transitionTo("hs75PhaseRoulette");
  const chips = Array.from(document.querySelectorAll(".hs75-r-chip"));
  let step = 0;
  const rIv = setInterval(() => {
    if (!chips.length) return;
    chips.forEach((c, i) => c.classList.toggle("is-lit", i === (step % chips.length)));
    if (!hasMp3) hsAudio75.playRouletteTick(step);
    step++;
  }, 190);
  _tvHsExtraTimers75.push(rIv);

  let cursor = 3400;
  _tvHsExtraTimers75.push(setTimeout(() => clearInterval(rIv), cursor));

  if ($("hs75PhaseRank3")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      transitionTo("hs75PhaseRank3", () => hsAudio75.playPodiumBronzeSilver(false));
    }, cursor));
    cursor += 3700;
  }
  if ($("hs75PhaseRank2")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      transitionTo("hs75PhaseRank2", () => hsAudio75.playPodiumBronzeSilver(true));
    }, cursor));
    cursor += 3900;
  }
  _tvHsExtraTimers75.push(setTimeout(() => {
    transitionTo("hs75PhaseRank1", () => hsAudio75.playChampionFanfare());
  }, cursor + 350));
  cursor += 6400;

  _tvHsExtraTimers75.push(setTimeout(() => {
    transitionTo("hs75PhaseGrandPodium", () => {
      // Staggered 3D Podium Rise: #3 -> #2 -> #1 Champion!
      const p3 = document.querySelector(".hs76-3d-pod.is-r3");
      const p2 = document.querySelector(".hs76-3d-pod.is-r2");
      const p1 = document.querySelector(".hs76-3d-pod.is-r1");
      if (p3) _tvHsExtraTimers75.push(setTimeout(() => p3.classList.add("is-risen"), 80));
      if (p2) _tvHsExtraTimers75.push(setTimeout(() => p2.classList.add("is-risen"), 320));
      if (p1) _tvHsExtraTimers75.push(setTimeout(() => p1.classList.add("is-risen"), 620));
    });
  }, cursor));
};

// --- 4. BABAK 3: SMOOTH STAGGERED ENTRANCE -> SEAMLESS SPOTLIGHT HANDOFF ---
startHs75LegendsSpotlight = function () {
  hsAudio75.playLegendsPad();
  const row = $("hs75LegendsRow");
  if (!row) return;
  const cards = Array.from(row.querySelectorAll(".hs75-mvp-card"));
  cards.forEach(c => c.classList.remove("is-spot", "is-dim", "is-entered"));

  // Stagger cards smoothly onto the stage
  cards.forEach((c, i) => {
    _tvHsExtraTimers75.push(setTimeout(() => c.classList.add("is-entered"), 90 + i * 160));
  });

  if (cards.length < 2) return;
  let active = 0;
  // Activate Spotlight #1 cleanly after entrance finishes
  _tvHsExtraTimers75.push(setTimeout(() => {
    cards.forEach((c, i) => {
      c.classList.toggle("is-spot", i === 0);
      c.classList.toggle("is-dim", i !== 0);
    });
    const iv = setInterval(() => {
      if (!$("hs75LegendsRow")) { clearInterval(iv); return; }
      active = (active + 1) % cards.length;
      cards.forEach((c, i) => {
        c.classList.toggle("is-spot", i === active);
        c.classList.toggle("is-dim", i !== active);
      });
    }, 3200);
    _tvHsExtraTimers75.push(iv);
  }, 950));
};

// --- 5. BABAK 4: SMOOTH CROSS-FADE + SEQUENTIAL 6-DAY LAMPS -> FAJAR SENİN ---
startHs75MuhasabahDirector = function () {
  const root = $("hs75MuhRoot");
  if (!root) return;
  const isFirst = root.getAttribute("data-first") === "1";
  const isLast = root.getAttribute("data-last") === "1";
  const focusMs = Number(root.getAttribute("data-focus-ms")) || 8000;

  const animateLamps = () => {
    const lamps = Array.from(root.querySelectorAll(".hs75-lamp"));
    lamps.forEach((lm, idx) => {
      _tvHsExtraTimers75.push(setTimeout(() => lm.classList.add("is-lit-in"), 260 + (idx % 6) * 115));
    });
  };

  if (isFirst) hsAudio75.playMuhasabahRainNey();
  let tCursor = 0;

  if (isFirst && $("hs75MuhBlackout")) {
    document.body.classList.add("hs75-blackout");
    tCursor = 3900;
    _tvHsExtraTimers75.push(setTimeout(() => {
      if ($("hs75MuhBlackout")) $("hs75MuhBlackout").classList.add("is-fading-out");
    }, tCursor - 450));
    _tvHsExtraTimers75.push(setTimeout(() => {
      document.body.classList.remove("hs75-blackout");
      if ($("hs75MuhBlackout")) $("hs75MuhBlackout").classList.add("hidden");
      if ($("hs75MuhFocus")) $("hs75MuhFocus").classList.remove("hidden");
      animateLamps();
    }, tCursor));
  } else {
    animateLamps();
  }

  if (isLast && $("hs75MuhDawn")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      if ($("hs75MuhFocus")) $("hs75MuhFocus").classList.add("is-fading-out");
    }, tCursor + focusMs - 450));
    _tvHsExtraTimers75.push(setTimeout(() => {
      if ($("hs75MuhFocus")) $("hs75MuhFocus").classList.add("hidden");
      if ($("hs75MuhDawn")) $("hs75MuhDawn").classList.remove("hidden");
      hsAudio75.playDawnChord();
    }, tCursor + focusMs));
  }
};

// Re-wire Babak 1 (`hs_score`) to launch runHs77VerdictChoreography() instead of instant static slam!
const _origShowSlide77 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const res = _origShowSlide77(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if (key === "hs_score") {
    // Cancel the old instant 350ms stamp slam from ist75 and run full 3-Beat Verdict Choreography!
    clearHs75AllTimers();
    const delay = (!useStinger || tvConfig.animMode === "sabit") ? 40 : 320;
    _tvHsExtraTimers75.push(setTimeout(runHs77VerdictChoreography, delay));
  }
  return res;
};


// ============================================================================
// v=ist98 SMART TV BRO RELIABILITY, REMOTE SYNC ANTI-PUTUS & SAFE SEGMENT DUYURU
// 1) Fast Supabase Credential Cache (localStorage + 2KB Range fetch -> zero 1MB stall!)
// 2) 10s AbortController timeout on tvSbFetch (never freezes in BEKLENİYOR!)
// 3) WebSocket Activity Watchdog + 8s Lightweight tv_config Remote Poller
//    (Remote Ders Devam Ediyor, Namaz, Duyuru, Misafir Modu ALWAYS respond in <=8s!)
// 4) Safe Segment DUYURU Glider (< 2400px texture -> ZERO mobile GPU 4096px blanking!)
// 5) Hadis Dark Glass Single-Pass Cache (zero double-processing RAM spike!)
// ============================================================================

// --- 1. FAST CREDENTIAL LOADER + 10s TIMEOUT FETCH ---
const _SB_CRED_CACHE_KEY_78 = "farukiye_tv_sb_creds_v1";

resolveSupabaseCredentials = async function () {
  if (TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY) return true;
  // Try cached credentials first for instant 0ms boot on TV Bro!
  try {
    const raw = localStorage.getItem(_SB_CRED_CACHE_KEY_78);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.url && parsed.key) {
        TV_SUPABASE_URL = parsed.url;
        TV_SUPABASE_ANON_KEY = parsed.key;
        // Silently verify/refresh in background via 2KB Range request
        void refreshCredsFromAppJs78(true);
        return true;
      }
    }
  } catch (_) {}
  await refreshCredsFromAppJs78(false);
  return Boolean(TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY);
};

async function refreshCredsFromAppJs78(silent = false) {
  const tryParse = (txt) => {
    const u = txt.match(/const\s+SUPABASE_URL\s*=\s*["']([^"']+)["']/);
    const k = txt.match(/const\s+SUPABASE_ANON_KEY\s*=\s*["']([^"']+)["']/);
    if (u && u[1] && k && k[1]) {
      TV_SUPABASE_URL = u[1].trim();
      TV_SUPABASE_ANON_KEY = k[1].trim();
      try { localStorage.setItem(_SB_CRED_CACHE_KEY_78, JSON.stringify({ url: TV_SUPABASE_URL, key: TV_SUPABASE_ANON_KEY })); } catch (_) {}
      return true;
    }
    return false;
  };
  try {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const to = setTimeout(() => { try { ctrl && ctrl.abort(); } catch (_) {} }, 8000);
    // Try 2 KB Range header first (GitHub Pages supports Range -> 500x smaller than 1 MB!)
    const r = await fetch("app.js?v=ist106", {
      cache: "no-store",
      headers: { Range: "bytes=0-2048" },
      signal: ctrl ? ctrl.signal : undefined
    });
    clearTimeout(to);
    if (r.ok) {
      const t = await r.text();
      if (tryParse(t)) return true;
    }
  } catch (_) {}
  if (silent && TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY) return true;
  try {
    const ctrl2 = typeof AbortController !== "undefined" ? new AbortController() : null;
    const to2 = setTimeout(() => { try { ctrl2 && ctrl2.abort(); } catch (_) {} }, 12000);
    const r2 = await fetch("app.js?v=ist106", { cache: "no-store", signal: ctrl2 ? ctrl2.signal : undefined });
    clearTimeout(to2);
    if (r2.ok) return tryParse(await r2.text());
  } catch (_) {}
  return false;
}

tvSbFetch = async function (path, timeoutMs = 10000) {
  const root = TV_SUPABASE_URL.replace(/\/+$/, "");
  const base = root.endsWith("/rest/v1") ? root : `${root}/rest/v1`;
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const to = setTimeout(() => { try { ctrl && ctrl.abort(); } catch (_) {} }, timeoutMs);
  try {
    const r = await fetch(`${base}${path}`, {
      cache: "no-store",
      headers: { apikey: TV_SUPABASE_ANON_KEY, Authorization: `Bearer ${TV_SUPABASE_ANON_KEY}` },
      signal: ctrl ? ctrl.signal : undefined
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(to);
  }
};

// --- 2. WEBSOCKET ACTIVITY WATCHDOG + 8-SECOND FAST REMOTE CONFIG POLLER ---
let _rtLastActivityMs78 = Date.now();
let _fastCfgPolling78 = false;

connectRealtimeSocket = function () {
  if (IS_DEMO_MODE || !TV_SUPABASE_URL || !TV_SUPABASE_ANON_KEY) return;
  if (rtSocket && (rtSocket.readyState === 0 || rtSocket.readyState === 1)) return;
  try {
    const wsUrl = TV_SUPABASE_URL.replace(/^http/, "ws").replace(/\/rest\/v1\/?$/, "") + `/realtime/v1/websocket?apikey=${encodeURIComponent(TV_SUPABASE_ANON_KEY)}&vsn=1.0.0`;
    const ws = new WebSocket(wsUrl);
    rtSocket = ws;
    _rtLastActivityMs78 = Date.now();
    ws.onopen = () => {
      _rtLastActivityMs78 = Date.now();
      ["attendance_logs", "hazirlik_ezber_logs", "tv_config", "hadith_schedules"].forEach((tbl, idx) => {
        try {
          ws.send(JSON.stringify({
            topic: `realtime:public:${tbl}`,
            event: "phx_join",
            payload: { config: { broadcast: { self: false }, postgres_changes: [{ event: "*", schema: "public", table: tbl }] } },
            ref: `r${idx + 1}`
          }));
        } catch (_) {}
      });
      clearInterval(rtHeartbeatTimer);
      rtHeartbeatTimer = setInterval(() => {
        try {
          if (ws.readyState === 1) {
            ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" }));
          }
        } catch (_) {}
      }, 20000);
    };
    ws.onmessage = (ev) => {
      _rtLastActivityMs78 = Date.now();
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event === "postgres_changes") {
          const tbl = msg.payload?.data?.table || msg.payload?.table || String(msg.topic || "").split(":").pop() || "";
          if (tbl === "tv_config") {
            void pollTvConfigFast78(true);
          } else if (tbl === "hadith_schedules") {
            if (typeof refreshHadithOnly80 === "function") void refreshHadithOnly80();
          } else if (tbl === "attendance_logs" || tbl === "hazirlik_ezber_logs") {
            if (typeof scheduleRealtimeLogRefresh99 === "function") scheduleRealtimeLogRefresh99(true, false);
            else void refreshLoop(false, true);
          } else if (tbl) {
            if (typeof scheduleRealtimeLogRefresh99 === "function") scheduleRealtimeLogRefresh99(false, true);
            else void refreshLoop(false, false);
          }
        }
      } catch (_) {}
    };
    ws.onerror = () => {
      try { ws.close(); } catch (_) {}
    };
    ws.onclose = () => {
      if (rtSocket === ws) rtSocket = null;
      clearInterval(rtHeartbeatTimer);
      clearTimeout(rtRetryTimer);
      rtRetryTimer = setTimeout(connectRealtimeSocket, 6000);
    };
  } catch (_) {}
};

// Detect zombie/half-open WebSocket on TV Bro every 15s -> force reconnect!
setInterval(() => {
  if (IS_DEMO_MODE || !tvUnlocked) return;
  if (!rtSocket) {
    connectRealtimeSocket();
    return;
  }
  if (Date.now() - _rtLastActivityMs78 > 45000) {
    try { rtSocket.close(); } catch (_) {}
    rtSocket = null;
    connectRealtimeSocket();
  }
}, 15000);

window.addEventListener("online", () => {
  if (IS_DEMO_MODE) return;
  if (rtSocket) { try { rtSocket.close(); } catch (_) {} rtSocket = null; }
  connectRealtimeSocket();
  void pollTvConfigFast78();
});

// Lightweight 8-second `tv_config` poller (~2 KB): guarantees Remote Ders/Namaz/Duyuru/Misafir ALWAYS apply on TV Bro!
async function pollTvConfigFast78() {
  if (IS_DEMO_MODE || !tvUnlocked || _fastCfgPolling78) return;
  if (!(await resolveSupabaseCredentials())) return;
  _fastCfgPolling78 = true;
  try {
    const rows = await tvSbFetch("/tv_config?id=eq.main&select=*", 6500);
    if (!Array.isArray(rows) || !rows[0]) return;
    const badge = $("tvLiveBadge");
    if (badge) { badge.innerHTML = `<i class="tv-live-dot"></i> ${(typeof getActiveTvLang87 === "function" && getActiveTvLang87() === "bn") ? "লাইভ" : "LIVE"}`; badge.classList.remove("is-offline"); }

    const prevSig = getTvConfigSig54();
    const prevRemoteTs = tvLastRemoteTs50;
    tvConfig = normalizeTvConfig(rows[0]);
    const nextSig = getTvConfigSig54();

    // Process immediate remote action commands (Next/Prev/Pause/Refresh/Video)
    if (tvConfig.remoteCmd && tvConfig.remoteCmd.ts) {
      const rts = Number(tvConfig.remoteCmd.ts) || 0;
      if (rts > prevRemoteTs) {
        tvLastRemoteTs50 = rts;
        const act = tvConfig.remoteCmd.action;
        if (act === "next") $("tvNextSlideBtn")?.click();
        else if (act === "prev") $("tvPrevSlideBtn")?.click();
        else if (act === "toggle_pause") $("tvPauseBtn")?.click();
        else if (act === "refresh") showCurrentSlide(false, false);
        else if (act === "jump_video" && tvConfig.specialVideoUrl) {
          tvDemoForceMorning50 = false;
          tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
          const vIdx = tvSlides.indexOf("video");
          if (vIdx >= 0) { tvSlideIdx = vIdx; showCurrentSlide(true, true); }
        }
      }
    }

    if (nextSig !== prevSig) {
      tvConfigSig54 = nextSig;
      invalidateTvAnalyticsCache75();
      applyThemeAttributes();
      updateIst50OverlaysAndModes();
      updateHeaderClockAndTicker(computeAllTvAnalytics());
      if (tvConfig.vermediStyle === "classic" || ALL_RED_CONCEPTS_52.includes(tvConfig.redConcept)) {
        tvActiveConceptKey = getActiveConceptForTour();
      }
      if (RACE_MODES.includes(tvConfig.raceMode)) tvActiveRaceMode = tvConfig.raceMode;
      const curKey = tvSlides[tvSlideIdx] || "";
      const wantDers = isDersActiveNow58(getBdtNow());
      const wantHs = isHaftaSonuActiveNow74(getBdtNow());
      if (wantDers && curKey !== "ders_active") {
        tvSlideIdx = 0; showCurrentSlide(true, false);
      } else if (!wantDers && curKey === "ders_active") {
        tvSlideIdx = 0; showCurrentSlide(true, false);
      } else if (wantHs && !curKey.startsWith("hs_")) {
        tvSlideIdx = 0; showCurrentSlide(true, false);
      } else if (!wantHs && curKey.startsWith("hs_")) {
        tvSlideIdx = 0; showCurrentSlide(true, false);
      } else {
        showCurrentSlide(false, false);
      }
    }
  } catch (_) {
    // Silent retry next 8s tick
  } finally {
    _fastCfgPolling78 = false;
  }
}

// [ist98] Consolidated into single 10s fallback poller (WS Broadcast handles instant <1s)

// --- 3. SAFE SEGMENT DUYURU ENGINE (ZERO 4096px GPU BLANKING ON HP & TV BRO!) ---
DEFAULT_TV_CONFIG.tickerCfg = { enabled: true, speed: "normal", includeManevi: true, includeDaily: true };

const _origNormCfg78 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg78(raw);
  const en = (raw && raw.enabled_slides && typeof raw.enabled_slides === "object") ? raw.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const tc = (meta.ticker_cfg && typeof meta.ticker_cfg === "object") ? meta.ticker_cfg : {};
  out.tickerCfg = {
    enabled: tc.enabled !== false,
    speed: ["yavas", "normal", "hizli"].includes(String(tc.speed || "")) ? String(tc.speed) : "normal",
    includeManevi: tc.includeManevi !== false,
    includeDaily: tc.includeDaily !== false
  };
  return out;
};

const _origGetSig78 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig78()
    + "|" + String(tvConfig.tickerText || "")
    + "|" + JSON.stringify(tvConfig.tickerCfg || {});
};

let _tickerItems78 = [];
let _tickerIdx78 = 0;
let _tickerTimer78 = null;
let _tickerRunning78 = false;
let _tickerSpeedKey78 = "normal";

function buildDuyuruSegments78(an) {
  const tc = tvConfig.tickerCfg || DEFAULT_TV_CONFIG.tickerCfg;
  if (tc.enabled === false) return [];
  const items = [];
  const sn = tvConfig.specialNotice;
  if (sn && sn.active && String(sn.message || "").trim() && (!sn.expiresAt || Date.now() < Number(sn.expiresAt))) {
    items.push(`📢 ${sn.title ? `${sn.title}: ` : ""}${String(sn.message).trim()}`);
  }
  if (tvConfig.tickerText && String(tvConfig.tickerText).trim()) {
    // Split multi-line custom Duyuru into clean individual segments
    String(tvConfig.tickerText).split(/\r?\n|\s*\|\s*/).map(s => s.trim()).filter(Boolean).forEach(s => {
      items.push(`✨ ${s}`);
    });
  }
  if (tc.includeManevi !== false && an && an.manevi) {
    const m = an.manevi;
    if (m.mevzu) items.push(`🎙️ Çarşamba Manevi Sohbet: ${m.mevzu} (${m.sohbetHoca || "Hoca"})`);
    if (m.saliHoca) items.push(`📖 Salı Aşır-ı Şerif: ${m.saliHoca}`);
    if (m.burdeHoca) items.push(`🕌 Perşembe Kaside-i Bürde: ${m.burdeHoca}`);
    if (m.cumaStudent) items.push(`🌙 Cuma Aşır-ı Şerif: ${m.cumaStudent}${m.cumaGroup ? ` (${m.cumaGroup})` : ""}`);
  }
  if (tc.includeDaily !== false && an) {
    const hafV = Number(an.haf?.verdi) || 0;
    const hafT = Number(an.haf?.activeTarget ?? an.haf?.total) || (tvStudents || []).length;
    const hzV = Number(an.hz?.verdi) || 0;
    const hzT = Number(an.hz?.activeTarget ?? an.hz?.total) || (tvHzStudents || []).length;
    if (hafT > 0 || hzT > 0) {
      items.push(`📊 Günlük Durum — Hafızlık: ${hafV}/${hafT}${hzT > 0 ? ` • Hazırlık: ${hzV}/${hzT}` : ""}`);
    }
  }
  if (!items.length) items.push("✨ Jhenaidah Farukiye • Canlı Takip Panosu");
  return items;
}

function runNextTickerSegment78() {
  clearTimeout(_tickerTimer78);
  const tr = $("tvTickerTrack");
  const vp = tr ? tr.parentElement : null;
  const tc = tvConfig.tickerCfg || DEFAULT_TV_CONFIG.tickerCfg;
  document.body.classList.toggle("tv-ticker-off-78", tc.enabled === false);

  if (!tr || !vp || tc.enabled === false || !_tickerItems78.length) {
    _tickerRunning78 = false;
    if (tr) tr.innerHTML = "";
    return;
  }

  _tickerRunning78 = true;
  const txt = _tickerItems78[_tickerIdx78 % _tickerItems78.length];
  _tickerIdx78 = (_tickerIdx78 + 1) % _tickerItems78.length;

  tr.innerHTML = "";
  const el = document.createElement("span");
  el.className = "tv-ticker-item-78";
  el.textContent = txt;
  tr.appendChild(el);

  const vpW = Math.max(800, vp.clientWidth || 1380);
  const elW = Math.min(2400, Math.max(260, el.offsetWidth || (txt.length * 14)));
  const pxPerSec = tc.speed === "hizli" ? 165 : (tc.speed === "yavas" ? 78 : 118);
  const totalDist = vpW + elW + 80;
  const durSec = Math.max(6.5, Math.min(26, totalDist / pxPerSec));

  el.style.setProperty("--tk-dur", `${durSec.toFixed(2)}s`);
  el.style.transition = "none";
  el.style.transform = `translate3d(${vpW + 24}px, -50%, 0)`;
  void el.offsetWidth; // Single clean paint commit for this segment only!
  el.style.transition = `transform ${durSec.toFixed(2)}s linear`;
  el.style.transform = `translate3d(${-(elW + 56)}px, -50%, 0)`;

  _tickerTimer78 = setTimeout(runNextTickerSegment78, Math.round(durSec * 1000) + 120);
}

updateHeaderClockAndTicker = function (an) {
  const bdt = getBdtNow();
  setTextIfChanged73("tvDateDisplay", bdt.dateText);
  setTextIfChanged73("tvClockDisplay", `${bdt.hh}:${bdt.mm}`);
  updateProgramAndNamazStrip();

  if (an) {
    const tc = tvConfig.tickerCfg || DEFAULT_TV_CONFIG.tickerCfg;
    document.body.classList.toggle("tv-ticker-off-78", tc.enabled === false);
    const nextItems = buildDuyuruSegments78(an);
    const speedChanged = tc.speed !== _tickerSpeedKey78;
    _tickerSpeedKey78 = tc.speed;
    _tickerItems78 = nextItems;
    // Update queue silently WITHOUT jarring mid-scroll reset unless stopped or speed/visibility changed!
    if (tc.enabled === false) {
      clearTimeout(_tickerTimer78);
      _tickerRunning78 = false;
      if ($("tvTickerTrack")) $("tvTickerTrack").innerHTML = "";
    } else if (!_tickerRunning78 || speedChanged) {
      _tickerIdx78 = 0;
      runNextTickerSegment78();
    }
  }
};

// --- 4. DEDUPLICATE HADIS DARK GLASS CANVAS PROCESSING (ZERO DOUBLE RAM SPIKE!) ---
if (typeof applyDarkGlassCanvasToHadisImg52 === "function") {
  const _origHadisDark78 = applyDarkGlassCanvasToHadisImg52;
  const _hadisDarkCache78 = new Map();
  applyDarkGlassCanvasToHadisImg52 = function (imgEl, rawSrc) {
    if (!imgEl || !rawSrc) return;
    if (imgEl.dataset.darkDone78 === rawSrc) return;
    if (_hadisDarkCache78.has(rawSrc)) {
      imgEl.dataset.darkDone78 = rawSrc;
      imgEl.src = _hadisDarkCache78.get(rawSrc);
      return;
    }
    imgEl.dataset.darkDone78 = rawSrc;
    _origHadisDark78(imgEl, rawSrc);
    setTimeout(() => {
      if (imgEl && imgEl.src && imgEl.src.startsWith("data:image/")) {
        _hadisDarkCache78.set(rawSrc, imgEl.src);
      }
    }, 600);
  };
}


// ============================================================================
// v=ist98 MASTER TV BRO ENGINE:
// 1) Streaming Credential Loader (Zero broken gzip `Range` header + fast abort!)
// 2) Instant First-Wave `tv_config` Boot (<1s) + Decoupled `tvUnlocked`
//    (Prevents `tvUnlocked=false` deadlock & premature 21:45 Gece Modu trap!)
// 3) Full `sleep_override` (`force_on` / `force_off` / `auto`) + `sleepEnabled` in sig
// 4) 100% Background Stage Freeze during Sleep & Namaz (Zero edge flicker / zero ghost screen!)
// 5) Remote `hard_reload` Command + `sw.js?v=ist103` Registration & Auto-Update on TV Bro!
// ============================================================================
window._tvServerConfigLoaded79 = Boolean(IS_DEMO_MODE);
let _tvWasSuspended79 = false;
let _lastPreviewNonce79 = 0;

DEFAULT_TV_CONFIG.sleepOverride = null;

// 1) STREAMING CREDENTIAL LOADER (Gzip-safe on GitHub Pages + aborts after first ~8KB!)
refreshCredsFromAppJs78 = async function (silent = false) {
  const tryParse = (txt) => {
    const u = txt.match(/const\s+SUPABASE_URL\s*=\s*["']([^"']+)["']/);
    const k = txt.match(/const\s+SUPABASE_ANON_KEY\s*=\s*["']([^"']+)["']/);
    if (u && u[1] && k && k[1]) {
      TV_SUPABASE_URL = u[1].trim();
      TV_SUPABASE_ANON_KEY = k[1].trim();
      try { localStorage.setItem(_SB_CRED_CACHE_KEY_78, JSON.stringify({ url: TV_SUPABASE_URL, key: TV_SUPABASE_ANON_KEY })); } catch (_) {}
      return true;
    }
    return false;
  };
  try {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const to = setTimeout(() => { try { ctrl && ctrl.abort(); } catch (_) {} }, 22000);
    const r = await fetch(`app.js?v=ist106&_cb=${silent ? "0" : Date.now()}`, {
      cache: "no-store",
      signal: ctrl ? ctrl.signal : undefined
    });
    if (r.ok && r.body && typeof r.body.getReader === "function" && typeof TextDecoder !== "undefined") {
      const reader = r.body.getReader();
      const dec = new TextDecoder("utf-8");
      let acc = "";
      while (acc.length < 32768) {
        const { done, value } = await reader.read();
        if (value) acc += dec.decode(value, { stream: !done });
        if (tryParse(acc)) {
          clearTimeout(to);
          try { await reader.cancel(); } catch (_) {}
          return true;
        }
        if (done) break;
      }
      clearTimeout(to);
      if (tryParse(acc)) return true;
    } else if (r.ok) {
      const fullTxt = await r.text();
      clearTimeout(to);
      if (tryParse(fullTxt)) return true;
    } else {
      clearTimeout(to);
    }
  } catch (_) {}
  return Boolean(TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY);
};

// 2) NORMALIZE `sleep_override` + `previewNonce` & TRACK `sleepEnabled` IN CONFIG SIGNATURE
const _origNormCfg79 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg79(raw);
  const en = (raw && raw.enabled_slides && typeof raw.enabled_slides === "object") ? raw.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  out.sleepOverride = (meta.sleep_override && typeof meta.sleep_override === "object") ? meta.sleep_override : null;
  if (meta.hs_config && typeof meta.hs_config === "object" && out.hsConfig) {
    out.hsConfig.previewNonce = Number(meta.hs_config.previewNonce) || 0;
  }
  return out;
};

const _origGetSig79 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig79()
    + "|slp:" + String(Boolean(tvConfig.sleepEnabled))
    + "|" + String(tvConfig.sleepStart || "21:45")
    + "|" + String(tvConfig.sleepEnd || "04:45")
    + "|" + JSON.stringify(tvConfig.sleepOverride || null);
};

// 3) SMART `isSleepWindowNow50`:
//    - NEVER locks screen into Gece Modu before `_tvServerConfigLoaded79` is true!
//    - Respects `sleepOverride` (`force_on` / `force_off`) & Hafta Sonu 10-min live preview!
const _origIsSleep79 = isSleepWindowNow50;
isSleepWindowNow50 = function (bdt) {
  if (tvDemoForceSleep50) return true;
  if (tvDemoForceHaftaSonu74 || IS_DEMO_MODE) return false;

  // If Hafta Sonu 10-min Live Preview is active from HP, NEVER sleep!
  const hc = tvConfig.hsConfig;
  if (hc && hc.previewUntil && Date.now() < Number(hc.previewUntil)) return false;

  // Do NOT drop black sleep curtain using hardcoded 21:45 defaults before server config is loaded!
  if (!window._tvServerConfigLoaded79) return false;

  // Respect instant Remote Sleep Override (`🌙 Şimdi Uyku` / `☀️ Uykuyu Kapat`)
  const ov = tvConfig.sleepOverride;
  if (ov && (ov.mode === "force_on" || ov.mode === "force_off")) {
    if (!ov.expiresAt || Date.now() < Number(ov.expiresAt)) {
      return ov.mode === "force_on";
    }
  }

  if (!tvConfig.sleepEnabled) return false;
  return _origIsSleep79(bdt);
};

// 4) COMPLETE BACKGROUND FREEZE DURING SLEEP & NAMAZ (ZERO EDGE FLICKER & ZERO GHOST SCREEN!)
function isTvScreenSuspended79() {
  const slp = $("tvSleepOverlay");
  const nmz = $("tvNamazOverlay");
  return Boolean((slp && !slp.classList.contains("hidden")) || (nmz && !nmz.classList.contains("hidden")));
}

function freezeBackgroundBroadcast79() {
  clearTimeout(tvSlideTimer);
  clearTimeout(tvSubPageTimer);
  clearInterval(tvGalleryInterval);
  clearInterval(tvPilotInterval);
  clearInterval(tvSpotlightTimer);
  if (window._tvProgIv75) clearInterval(window._tvProgIv75);
  clearTimeout(_tickerTimer78);
  _tickerRunning78 = false;
  if (typeof clearHs75AllTimers === "function") clearHs75AllTimers();
  if (typeof hsAudio75 !== "undefined") hsAudio75.stopAll();
  const stOv = $("tvStingerOverlay");
  if (stOv) stOv.classList.remove("is-playing");
}

// Suppress Stinger & Background Slide advancement while suspended
const _origPlayStinger79 = playStinger;
playStinger = function (label, isRed = false, onMidpoint = null) {
  if (isTvScreenSuspended79()) {
    if (onMidpoint) onMidpoint();
    return;
  }
  return _origPlayStinger79(label, isRed, onMidpoint);
};

const _origShowSlide79 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  if (isTvScreenSuspended79()) {
    freezeBackgroundBroadcast79();
    return;
  }
  return _origShowSlide79(resetSub, useStinger);
};

const _origUpdateClock79 = updateHeaderClockAndTicker;
updateHeaderClockAndTicker = function (an) {
  if (isTvScreenSuspended79()) return;
  return _origUpdateClock79(an);
};

const _origOverlays79 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  _origOverlays79();
  const slp = $("tvSleepOverlay");
  const nmz = $("tvNamazOverlay");
  const showSleep = Boolean(slp && !slp.classList.contains("hidden"));
  const showNamaz = Boolean(nmz && !nmz.classList.contains("hidden"));

  document.body.classList.toggle("is-tv-sleeping-79", showSleep);
  document.body.classList.toggle("is-tv-namaz-79", showNamaz);

  if (showSleep && $("tvSleepStatusLine79")) {
    const isOff = $("tvLiveBadge")?.classList.contains("is-offline");
    const ov = tvConfig.sleepOverride;
    const modeTxt = (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt)))
      ? "Kumanda ile Açık"
      : `${tvConfig.sleepStart || "21:45"}–${tvConfig.sleepEnd || "04:45"}`;
    const stTxt = `${isOff ? "○ BEKLENİYOR" : "● CANLI"} • v.ist106 • Uyku: ${modeTxt}`;
    setTextIfChanged73("tvSleepStatusLine79", stTxt);
    $("tvSleepStatusLine79").classList.toggle("is-offline", Boolean(isOff));
  }

  const nowSusp = showSleep || showNamaz;
  if (nowSusp && !_tvWasSuspended79) {
    _tvWasSuspended79 = true;
    freezeBackgroundBroadcast79();
  } else if (!nowSusp && _tvWasSuspended79) {
    _tvWasSuspended79 = false;
    tvSlideStartMs = Date.now();
    _lastSlideHeartbeat73 = Date.now();
    if (tvUnlocked) {
      updateHeaderClockAndTicker(computeAllTvAnalytics());
      showCurrentSlide(true, false);
    }
  }
};

// 5) REMOTE `hard_reload` EXECUTOR + INSTANT FIRST-WAVE `tv_config` BOOT (DECOUPLED FROM `attendance_logs`!)
async function executeRemoteHardReload79() {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== "farukiye-tv-media-v1").map(k => caches.delete(k)));
    }
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.update().catch(() => {})));
    }
  } catch (_) {}
  const u = new URL(window.location.href);
  u.searchParams.set("_r", String(Date.now()));
  window.location.replace(u.toString());
}

// Upgrade `pollTvConfigFast78` so it NEVER deadlocks on `!tvUnlocked`, uses anti-cache URL,
// handles `hard_reload`, and restarts Babak 0 Countdown whenever Hafta Sonu preview is triggered!
pollTvConfigFast78 = async function () {
  if (IS_DEMO_MODE || _fastCfgPolling78) return;
  if (!(await resolveSupabaseCredentials())) return;
  _fastCfgPolling78 = true;
  try {
    const rows = await tvSbFetch(`/tv_config?id=eq.main&theme=neq.__cb_${Date.now()}&select=*`, 7500);
    if (!Array.isArray(rows) || !rows[0]) return;

    const wasLoaded = window._tvServerConfigLoaded79;
    window._tvServerConfigLoaded79 = true;

    const badge = $("tvLiveBadge");
    if (badge) { badge.innerHTML = `<i class="tv-live-dot"></i> ${(typeof getActiveTvLang87 === "function" && getActiveTvLang87() === "bn") ? "লাইভ" : "LIVE"}`; badge.classList.remove("is-offline"); }

    const prevSig = getTvConfigSig54();
    const prevRemoteTs = tvLastRemoteTs50;
    tvConfig = normalizeTvConfig(rows[0]);
    if (!tvUnlocked) checkAccessKeyLock();
    const nextSig = getTvConfigSig54();

    // Reset Babak 0 Countdown if user just clicked `🏆 Hafta Sonu Önizle` from HP!
    const pNonce = Number(tvConfig.hsConfig?.previewNonce) || 0;
    if (pNonce && pNonce !== _lastPreviewNonce79) {
      if (_lastPreviewNonce79 !== 0) _tvHsDidCountdown75 = false;
      _lastPreviewNonce79 = pNonce;
    }

    // Handle Remote Commands (including `hard_reload` even if locked or sleeping!)
    if (tvConfig.remoteCmd && tvConfig.remoteCmd.ts) {
      const rts = Number(tvConfig.remoteCmd.ts) || 0;
      if (!wasLoaded && prevRemoteTs === 0) {
        tvLastRemoteTs50 = rts;
      } else if (rts > prevRemoteTs) {
        tvLastRemoteTs50 = rts;
        const act = tvConfig.remoteCmd.action;
        if (act === "hard_reload") {
          await executeRemoteHardReload79();
          return;
        }
        if (tvUnlocked) {
          if (act === "next") $("tvNextSlideBtn")?.click();
          else if (act === "prev") $("tvPrevSlideBtn")?.click();
          else if (act === "toggle_pause") $("tvPauseBtn")?.click();
          else if (act === "refresh") showCurrentSlide(false, false);
          else if (act === "jump_video" && tvConfig.specialVideoUrl) {
            tvDemoForceMorning50 = false;
            tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
            const vIdx = tvSlides.indexOf("video");
            if (vIdx >= 0) { tvSlideIdx = vIdx; showCurrentSlide(true, true); }
          }
        }
      }
    }

    // Always re-evaluate overlays immediately (wakes/sleeps TV right away!)
    updateIst50OverlaysAndModes();

    if (!tvUnlocked) return;

    if (!wasLoaded || nextSig !== prevSig) {
      tvConfigSig54 = nextSig;
      invalidateTvAnalyticsCache75();
      applyThemeAttributes();
      if (!isTvScreenSuspended79()) {
        updateHeaderClockAndTicker(computeAllTvAnalytics());
        if (tvConfig.vermediStyle === "classic" || ALL_RED_CONCEPTS_52.includes(tvConfig.redConcept)) {
          tvActiveConceptKey = getActiveConceptForTour();
        }
        if (RACE_MODES.includes(tvConfig.raceMode)) tvActiveRaceMode = tvConfig.raceMode;
        const curKey = tvSlides[tvSlideIdx] || "";
        const wantHs = isHaftaSonuActiveNow74(getBdtNow());
        const wantDers = !wantHs && isDersActiveNow58(getBdtNow());
        if (wantHs && !curKey.startsWith("hs_")) {
          _tvHsDidCountdown75 = false;
          tvSlideIdx = 0; showCurrentSlide(true, false);
        } else if (!wantHs && curKey.startsWith("hs_")) {
          tvSlideIdx = 0; showCurrentSlide(true, false);
        } else if (wantDers && curKey !== "ders_active") {
          tvSlideIdx = 0; showCurrentSlide(true, false);
        } else if (!wantDers && curKey === "ders_active") {
          tvSlideIdx = 0; showCurrentSlide(true, false);
        } else {
          showCurrentSlide(false, false);
        }
      }
    }
  } catch (_) {
    // Silent retry next 8s tick
  } finally {
    _fastCfgPolling78 = false;
  }
};

// Immediate First-Wave Config Boot (<1s on startup, before heavy logs finish!)
if (!IS_DEMO_MODE) {
  checkAccessKeyLock();
  setTimeout(() => {
    void pollTvConfigFast78().then(() => { connectRealtimeSocket(); });
  }, 120);
}

// 6) REGISTER `sw.js?v=ist103` DIRECTLY ON TV BRO + SILENT AUTO-UPDATE ON NEW DEPLOY!
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js?v=ist106", { updateViaCache: "none" })
      .then((reg) => {
        setInterval(() => { reg.update().catch(() => {}); }, 5 * 60 * 1000);
      })
      .catch(() => {});
  });
  let _tvSwReloading79 = false;
  navigator.serviceWorker.addEventListener("message", (ev) => {
    const d = ev && ev.data;
    if (d && d.type === "FARUKIYE_SW_UPDATED" && d.version && d.version !== "ist106" && !_tvSwReloading79) {
      _tvSwReloading79 = true;
      setTimeout(() => window.location.reload(), 600);
    }
  });
}


// ============================================================================
// v=ist98 SMART TV BRO COMPLETE SYNC & PHOTO ENGINE:
// 1) Lightweight 4KB `tv_config` Remote Poller (`TV_CONFIG_LIGHT_COLS_80` — NO `gallery`!)
//    -> Every Remote button from HP reaches TV Bro in 1-6s without 7.5s timeout!
// 2) Non-Destructive Core `fetchLiveTvData()` (25s timeouts, failed calls NEVER wipe data!)
// 3) Chunked 6-Student Photo Loader + Separate 45s Gallery Loader + IndexedDB Cache
//    -> Student photos & Gallery NEVER vanish on slow Smart TV Wi-Fi!
// 4) Global `tv-media` Image Error Auto-Retry (up to 3x backoff)
// ============================================================================
const TV_CONFIG_LIGHT_COLS_80 = "id,access_key,theme,anim_mode,slide_sec,race_mode,vermedi_style,ticker_text,hadis_ar,hadis_tr,hadis_bn,special_video_url,special_video_title,special_video_muted,enabled_slides,updated_at";

window._tvCoreDataLoaded80 = Boolean(IS_DEMO_MODE);
const _studentPhotoMap80 = new Map();
const _hzPhotoMap80 = new Map();
let _tvGalleryCache80 = [];
let _tvGalleryVer80 = 0;
let _tvGalleryFetchedOnce80 = false;
let _tvPhotoSyncing80 = false;
let _tvGallerySyncing80 = false;
let _tvLastHadithSyncMs80 = 0;
let _tvLastHadithYm80 = "";

// --- A. TINY INDEXEDDB HELPER FOR INSTANT PHOTO & GALLERY PERSISTENCE ON TV BRO ---
const _IDB_NAME_80 = "farukiye_tv_media_idb_v80";
const _IDB_STORE_80 = "kv";

function openTvPhotoIdb80() {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") { resolve(null); return; }
    try {
      const req = indexedDB.open(_IDB_NAME_80, 1);
      req.onupgradeneeded = () => {
        try {
          if (!req.result.objectStoreNames.contains(_IDB_STORE_80)) {
            req.result.createObjectStore(_IDB_STORE_80);
          }
        } catch (_) {}
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) { resolve(null); }
  });
}

async function idbGet80(key) {
  const db = await openTvPhotoIdb80();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(_IDB_STORE_80, "readonly");
      const req = tx.objectStore(_IDB_STORE_80).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch (_) { resolve(null); }
  });
}

async function idbSet80(key, val) {
  const db = await openTvPhotoIdb80();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(_IDB_STORE_80, "readwrite");
      tx.objectStore(_IDB_STORE_80).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (_) { resolve(); }
  });
}

function applyPhotoMapsToLiveLists80() {
  let changed = false;
  (tvStudents || []).forEach(s => {
    const cached = _studentPhotoMap80.get(s.id);
    if (cached && s.photoUrl !== cached) {
      s.photoUrl = cached;
      changed = true;
    }
  });
  (tvHzStudents || []).forEach(h => {
    const cached = _hzPhotoMap80.get(h.id);
    if (cached && h.photoUrl !== cached) {
      h.photoUrl = cached;
      changed = true;
    }
  });
  if (Array.isArray(_tvGalleryCache80) && _tvGalleryCache80.length && (!tvConfig.gallery || !tvConfig.gallery.length)) {
    tvConfig.gallery = _tvGalleryCache80.slice();
    changed = true;
  }
  return changed;
}

function softRefreshSlideAfterPhotos80() {
  invalidateTvAnalyticsCache75();
  if (!tvUnlocked || !window._tvCoreDataLoaded80) return;
  if (typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) return;
  const curKey = tvSlides[tvSlideIdx] || "";
  // Do NOT interrupt Ders, Holiday, Video, or active Hafta Sonu countdown/podium choreography!
  if (curKey === "ders_active" || curKey === "holiday_day" || curKey === "video" || curKey === "morning_top5" || curKey.startsWith("hs_")) return;
  if (curKey === "morning" && typeof patchMorningStageInPlace55 === "function") {
    patchMorningStageInPlace55(computeAllTvAnalytics());
    return;
  }
  showCurrentSlide(false, false);
}

// Hydrate cached photos & gallery from IndexedDB immediately at boot (~50ms)
async function hydrateTvMediaFromIdb80() {
  if (IS_DEMO_MODE) return;
  try {
    const [stObj, hzObj, galObj] = await Promise.all([
      idbGet80("st_photos"),
      idbGet80("hz_photos"),
      idbGet80("tv_gallery")
    ]);
    if (stObj && typeof stObj === "object") {
      Object.entries(stObj).forEach(([k, v]) => { if (k && v) _studentPhotoMap80.set(k, v); });
    }
    if (hzObj && typeof hzObj === "object") {
      Object.entries(hzObj).forEach(([k, v]) => { if (k && v) _hzPhotoMap80.set(k, v); });
    }
    if (Array.isArray(galObj) && galObj.length) {
      _tvGalleryCache80 = galObj.filter(g => g && g.img);
      if (!tvConfig.gallery || !tvConfig.gallery.length) tvConfig.gallery = _tvGalleryCache80.slice();
    }
    if (applyPhotoMapsToLiveLists80()) softRefreshSlideAfterPhotos80();
  } catch (_) {}
}

// --- B. HELPER: NORMALIZE LIGHT `tv_config` WITHOUT EVER WIPING `gallery` ---
function applyLightTvConfigRow80(row) {
  if (!row || typeof row !== "object") return;
  const prevGal = (Array.isArray(tvConfig.gallery) && tvConfig.gallery.length)
    ? tvConfig.gallery
    : _tvGalleryCache80;
  const nextCfg = normalizeTvConfig(row);
  if (Array.isArray(row.gallery) && row.gallery.length) {
    _tvGalleryCache80 = nextCfg.gallery.slice();
    void idbSet80("tv_gallery", _tvGalleryCache80);
  } else if (Array.isArray(prevGal) && prevGal.length) {
    nextCfg.gallery = prevGal.slice();
  }
  tvConfig = nextCfg;
  window._tvServerConfigLoaded79 = true;

  // Check if gallery_ver changed on server -> trigger background gallery re-fetch!
  const meta = (row.enabled_slides && row.enabled_slides._meta) || {};
  const srvGalVer = Number(meta.gallery_ver) || 0;
  if (srvGalVer && srvGalVer !== _tvGalleryVer80) {
    const hadVer = _tvGalleryVer80 !== 0;
    _tvGalleryVer80 = srvGalVer;
    if (hadVer) void syncTvGallery80(true);
  }
}

// --- C. CHUNKED STUDENT PHOTO SYNC (6 STUDENTS PER TINY REQUEST, 25s TIMEOUT, 2 RETRIES) ---
async function fetchTablePhotosChunked80(tableName, targetMap, idbKey) {
  let chunkSize = 60;
  let offset = 0;
  let updatedAny = false;

  while (offset < 400) {
    let rows = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        rows = await tvSbFetch(`/${tableName}?select=id,photo_url&order=id.asc&limit=${chunkSize}&offset=${offset}`, 25000);
        break;
      } catch (_) {
        chunkSize = 8;
        await new Promise(r => setTimeout(r, 1200));
      }
    }
    if (!Array.isArray(rows) || !rows.length) break;

    rows.forEach(r => {
      const sid = String(r.id || "").trim();
      const ph = String(r.photo_url || "").trim();
      if (!sid) return;
      if (ph) {
        if (targetMap.get(sid) !== ph) {
          targetMap.set(sid, ph);
          updatedAny = true;
        }
      } else if (targetMap.has(sid)) {
        targetMap.delete(sid);
        updatedAny = true;
      }
    });

    if (updatedAny) {
      applyPhotoMapsToLiveLists80();
    }
    if (rows.length < chunkSize) break;
    offset += chunkSize;
    // Gentle 160ms breather so TV Bro stays 100% smooth while downloading
    await new Promise(r => setTimeout(r, 160));
  }

  if (updatedAny) {
    const obj = {};
    targetMap.forEach((v, k) => { obj[k] = v; });
    void idbSet80(idbKey, obj);
  }
  return updatedAny;
}

async function syncTvGallery80(force = false) {
  if (IS_DEMO_MODE || _tvGallerySyncing80) return false;
  if (!force && _tvGalleryFetchedOnce80 && _tvGalleryCache80.length) return false;
  if (!(await resolveSupabaseCredentials())) return false;
  _tvGallerySyncing80 = true;
  try {
    let rows = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        rows = await tvSbFetch(`/tv_config?id=eq.main&theme=neq.__gal_${Date.now()}&select=gallery`, 45000);
        break;
      } catch (_) {
        await new Promise(r => setTimeout(r, 1500));
      }
    }
    if (Array.isArray(rows) && rows[0] && Array.isArray(rows[0].gallery)) {
      _tvGalleryFetchedOnce80 = true;
      const cleanGal = rows[0].gallery.filter(g => g && g.img);
      _tvGalleryCache80 = cleanGal;
      tvConfig.gallery = cleanGal.slice();
      void idbSet80("tv_gallery", cleanGal);
      if (tvSlides[tvSlideIdx] === "gallery") softRefreshSlideAfterPhotos80();
      return true;
    }
  } catch (_) {}
  finally {
    _tvGallerySyncing80 = false;
  }
  return false;
}

async function syncTvPhotosChunked80(includeGallery = true) {
  if (IS_DEMO_MODE || _tvPhotoSyncing80) return;
  if (!(await resolveSupabaseCredentials())) return;
  _tvPhotoSyncing80 = true;
  try {
    const ch1 = await fetchTablePhotosChunked80("students", _studentPhotoMap80, "st_photos");
    const ch2 = await fetchTablePhotosChunked80("hazirlik_students", _hzPhotoMap80, "hz_photos");
    if (ch1 || ch2) {
      applyPhotoMapsToLiveLists80();
      softRefreshSlideAfterPhotos80();
    }
    if (includeGallery) {
      await syncTvGallery80(false);
    }
  } finally {
    _tvPhotoSyncing80 = false;
  }
}

async function refreshHadithOnly80() {
  if (IS_DEMO_MODE) return;
  if (!(await resolveSupabaseCredentials())) return;
  try {
    const bdt = getBdtNow();
    const rows = await tvSbFetch(`/hadith_schedules?month_ym=eq.${bdt.ym}&select=month_ym,week_no,hadith_text&order=week_no.asc`, 30000);
    if (Array.isArray(rows)) {
      tvHadithScheds = rows.map(h => ({ monthYm: String(h.month_ym || ""), weekNo: Number(h.week_no) || 1, text: String(h.hadith_text || "").trim() }));
      _tvLastHadithSyncMs80 = Date.now();
      _tvLastHadithYm80 = bdt.ym;
      invalidateTvAnalyticsCache75();
      if (tvSlides[tvSlideIdx] === "hadis") softRefreshSlideAfterPhotos80();
    }
  } catch (_) {}
}

// --- D. NON-DESTRUCTIVE FAST CORE `fetchLiveTvData()` (ZERO PHOTO/GALLERY BLOAT!) ---
fetchLiveTvData = async function () {
  if (IS_DEMO_MODE) { loadDemoDataset(); return; }
  if (!(await resolveSupabaseCredentials())) throw new Error("Supabase bilgisi eksik.");

  const bdt = getBdtNow();
  const weekMon = getMondayISO(bdt.iso);
  const weekSun = addDaysISO(weekMon, 6);
  const prev2Mo = new Date(Date.UTC(bdt.y, bdt.m - 2, 1));
  const prev2Start = `${prev2Mo.getUTCFullYear()}-${String(prev2Mo.getUTCMonth() + 1).padStart(2, "0")}-01`;
  const streakStart = (bdt.d <= 7) ? prev2Start : addDaysISO(bdt.iso, -36);

  const needHadith = (!tvHadithScheds.length || _tvLastHadithYm80 !== bdt.ym || (Date.now() - _tvLastHadithSyncMs80) > 15 * 60 * 1000);

  const [cfgRows, grpRows, stRows, hzRows, holRows, logRows, hzLogRows, manPlans, manCfg, hadRows] = await Promise.all([
    tvSbFetch(`/tv_config?id=eq.main&theme=neq.__cb_${Date.now()}&select=${TV_CONFIG_LIGHT_COLS_80}`, 14000).catch(() => null),
    tvSbFetch("/groups?select=id,title,leader,flower,nevi&order=sort_order.asc,id.asc", 15000).catch(() => null),
    tvSbFetch("/students?select=id,name,group_id,juz,tur,ders_mode&order=id.asc", 15000).catch(() => null),
    tvSbFetch("/hazirlik_students?select=id,name,group_id&order=id.asc", 15000).catch(() => null),
    tvSbFetch("/holidays?select=group_id,type,start_date,end_date", 15000).catch(() => null),
    tvSbFetch(`/attendance_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status,created_at&order=id.asc&limit=15000`, 25000)
      .catch(() => tvSbFetch(`/attendance_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status&order=id.asc&limit=15000`, 25000).catch(() => null)),
    tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status,updated_at&order=id.asc&limit=15000`, 25000)
      .catch(() => tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${streakStart}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status&order=id.asc&limit=15000`, 25000).catch(() => null)),
    tvSbFetch("/manevi_sohbet_plans?select=week_no,start_date,end_date,mevzu,hoca_name&order=start_date.asc", 15000).catch(() => null),
    tvSbFetch("/manevi_program_config?id=eq.main&select=sali_hocas,burde_hocas,sali_offset,burde_offset,cuma_offset", 15000).catch(() => null),
    needHadith
      ? tvSbFetch(`/hadith_schedules?month_ym=eq.${bdt.ym}&select=month_ym,week_no,hadith_text&order=week_no.asc`, 30000).catch(() => null)
      : Promise.resolve(null)
  ]);

  // Only throw on initial boot if ALL core tables failed completely
  if (!window._tvCoreDataLoaded80 && !Array.isArray(grpRows) && !Array.isArray(stRows) && !Array.isArray(cfgRows)) {
    throw new Error((typeof isBn87 === "function" && isBn87()) ? "সার্ভারের সাথে সংযোগ স্থাপন করা যাচ্ছে না, পুনরায় চেষ্টা করা হচ্ছে..." : "Unable to reach server, retrying automatically...");
  }

  if (Array.isArray(cfgRows) && cfgRows[0]) {
    applyLightTvConfigRow80(cfgRows[0]);
  }
  if (Array.isArray(grpRows)) {
    tvGroups = grpRows.map(g => ({ id: String(g.id).trim(), title: String(g.title || g.id).trim(), leader: String(g.leader || "").trim(), nevi: normalizeNevi(g.nevi) }));
  }
  if (Array.isArray(stRows)) {
    tvStudents = stRows.map(s => {
      const sid = String(s.id).trim();
      return {
        id: sid,
        name: String(s.name || "").trim(),
        group: String(s.group_id || "").trim(),
        juz: Number(s.juz) || 1,
        dersMode: String(s.ders_mode || "YENI").toUpperCase(),
        photoUrl: _studentPhotoMap80.get(sid) || ""
      };
    }).filter(s => s.name);
  }
  if (Array.isArray(hzRows)) {
    tvHzStudents = hzRows.map(h => {
      const sid = String(h.id).trim();
      return {
        id: sid,
        name: String(h.name || "").trim(),
        group: String(h.group_id || "").trim(),
        photoUrl: _hzPhotoMap80.get(sid) || ""
      };
    }).filter(h => h.name);
  }
  if (Array.isArray(holRows)) {
    tvHolidays = holRows.map(h => ({ groupId: String(h.group_id || "ALL").trim(), type: String(h.type || "TATIL").trim(), start: String(h.start_date || "").slice(0, 10), end: String(h.end_date || h.start_date || "").slice(0, 10) }));
  }
  if (Array.isArray(logRows)) {
    tvLogs = logRows.map(l => ({ date: String(l.log_date || "").slice(0, 10), studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim(), updatedAt: String(l.created_at || l.updated_at || "") }));
  }
  if (Array.isArray(hzLogRows)) {
    tvHzLogs = hzLogRows.map(l => ({ date: String(l.log_date || "").slice(0, 10), studentId: String(l.student_id || "").trim(), status: String(l.status || "").trim(), updatedAt: String(l.updated_at || "") }));
  }
  if (Array.isArray(manPlans) && manPlans.length) {
    tvManeviPlans = manPlans.map(p => ({ weekNo: Number(p.week_no) || 1, startDate: String(p.start_date || "").slice(0, 10), endDate: String(p.end_date || "").slice(0, 10), mevzu: String(p.mevzu || "").trim(), hoca: String(p.hoca_name || "").trim() }));
  }
  if (Array.isArray(manCfg) && manCfg[0]) {
    tvManeviCfg = { ...tvManeviCfg, saliHocas: manCfg[0].sali_hocas || tvManeviCfg.saliHocas, burdeHocas: manCfg[0].burde_hocas || tvManeviCfg.burdeHocas, saliOffset: Number(manCfg[0].sali_offset) || 0, burdeOffset: Number(manCfg[0].burde_offset) || 0, cumaOffset: Number(manCfg[0].cuma_offset) || 0 };
  }
  if (Array.isArray(hadRows)) {
    tvHadithScheds = hadRows.map(h => ({ monthYm: String(h.month_ym || ""), weekNo: Number(h.week_no) || 1, text: String(h.hadith_text || "").trim() }));
    _tvLastHadithSyncMs80 = Date.now();
    _tvLastHadithYm80 = bdt.ym;
  }

  const firstCoreDone = !window._tvCoreDataLoaded80 && (tvGroups.length > 0 || tvStudents.length > 0);
  if (tvGroups.length > 0 || tvStudents.length > 0) {
    window._tvCoreDataLoaded80 = true;
  }

  invalidateTvAnalyticsCache75();
  preloadHs75MediaAssets();

  if (firstCoreDone) {
    setTimeout(() => { void syncTvPhotosChunked80(true); }, 600);
  }
};

// --- E. ULTRA-LIGHT 4KB REMOTE POLLER (NO `gallery`, 12s TIMEOUT, EVERY 6s!) ---
pollTvConfigFast78 = async function () {
  if (IS_DEMO_MODE || _fastCfgPolling78) return;
  if (!(await resolveSupabaseCredentials())) return;
  _fastCfgPolling78 = true;
  try {
    const rows = await tvSbFetch(`/tv_config?id=eq.main&theme=neq.__cb_${Date.now()}&select=${TV_CONFIG_LIGHT_COLS_80}`, 12000);
    if (!Array.isArray(rows) || !rows[0]) return;

    const wasLoaded = window._tvServerConfigLoaded79;
    const prevSig = getTvConfigSig54();
    const prevRemoteTs = tvLastRemoteTs50;

    applyLightTvConfigRow80(rows[0]);

    const badge = $("tvLiveBadge");
    if (badge) { badge.innerHTML = `<i class="tv-live-dot"></i> ${(typeof getActiveTvLang87 === "function" && getActiveTvLang87() === "bn") ? "লাইভ" : "LIVE"}`; badge.classList.remove("is-offline"); }

    if (!tvUnlocked) checkAccessKeyLock();
    const nextSig = getTvConfigSig54();

    // Reset Babak 0 Countdown if user just triggered `🏆 Hafta Sonu Önizle` from HP!
    const pNonce = Number(tvConfig.hsConfig?.previewNonce) || 0;
    if (pNonce && pNonce !== _lastPreviewNonce79) {
      if (_lastPreviewNonce79 !== 0) _tvHsDidCountdown75 = false;
      _lastPreviewNonce79 = pNonce;
    }

    // Handle Remote Action Commands (`hard_reload`, `next`, `prev`, `toggle_pause`, `refresh`, `jump_video`)
    if (tvConfig.remoteCmd && tvConfig.remoteCmd.ts) {
      const rts = Number(tvConfig.remoteCmd.ts) || 0;
      if (!wasLoaded && prevRemoteTs === 0) {
        tvLastRemoteTs50 = rts;
      } else if (rts > prevRemoteTs) {
        tvLastRemoteTs50 = rts;
        const act = tvConfig.remoteCmd.action;
        if (act === "hard_reload") {
          await executeRemoteHardReload79();
          return;
        }
        if (tvUnlocked && window._tvCoreDataLoaded80) {
          if (act === "next") $("tvNextSlideBtn")?.click();
          else if (act === "prev") $("tvPrevSlideBtn")?.click();
          else if (act === "toggle_pause") $("tvPauseBtn")?.click();
          else if (act === "refresh") showCurrentSlide(false, false);
          else if (act === "jump_video" && tvConfig.specialVideoUrl) {
            tvDemoForceMorning50 = false;
            tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
            const vIdx = tvSlides.indexOf("video");
            if (vIdx >= 0) { tvSlideIdx = vIdx; showCurrentSlide(true, true); }
          }
        }
      }
    }

    // Always update Sleep / Namaz / Notice / Misafir / Mode transitions immediately!
    const seqBeforeOv93 = window._tvRenderSeq93 || 0;
    updateIst50OverlaysAndModes();
    const ovTriggeredRender93 = (window._tvRenderSeq93 || 0) !== seqBeforeOv93;

    if (!tvUnlocked || !window._tvCoreDataLoaded80) return;

    const prevSigNoSnd92 = String(prevSig).replace(/\|snd91:(true|false)/, "");
    const nextSigNoSnd92 = String(nextSig).replace(/\|snd91:(true|false)/, "");
    if (!wasLoaded || nextSigNoSnd92 !== prevSigNoSnd92) {
      tvConfigSig54 = nextSig;
      invalidateTvAnalyticsCache75();
      applyThemeAttributes();
      if (!isTvScreenSuspended79()) {
        updateHeaderClockAndTicker(computeAllTvAnalytics());
        if (tvConfig.vermediStyle === "classic" || ALL_RED_CONCEPTS_52.includes(tvConfig.redConcept)) {
          tvActiveConceptKey = getActiveConceptForTour();
        }
        if (RACE_MODES.includes(tvConfig.raceMode)) tvActiveRaceMode = tvConfig.raceMode;
        if (!ovTriggeredRender93) {
          if (typeof syncSlideOnConfigChange93 === "function") syncSlideOnConfigChange93(!wasLoaded);
          else showCurrentSlide(false, false);
        }
      }
    }
  } catch (_) {
    // Silent retry next 6s tick
  } finally {
    _fastCfgPolling78 = false;
  }
};

// --- F. GLOBAL AUTO-RETRY FOR SUPABASE STORAGE (`tv-media`) IMAGES ON SLOW TV WI-FI ---
document.addEventListener("error", (ev) => {
  const img = ev && ev.target;
  if (!img || img.tagName !== "IMG") return;
  const rawSrc = img.getAttribute("src") || "";
  if (!rawSrc || rawSrc.startsWith("data:") || !rawSrc.includes("/tv-media/")) return;
  const tries = Number(img.dataset.retry80 || 0);
  if (tries >= 3) return;
  img.dataset.retry80 = String(tries + 1);
  const delay = tries === 0 ? 2000 : (tries === 1 ? 5000 : 10000);
  setTimeout(() => {
    if (!document.body.contains(img)) return;
    try {
      const u = new URL(rawSrc, window.location.href);
      u.searchParams.set("_rt", String(Date.now()));
      img.src = u.toString();
    } catch (_) {}
  }, delay);
}, true);

// Kick off instant IndexedDB photo hydration on startup + silent 10-minute photo sync!
if (!IS_DEMO_MODE) {
  void hydrateTvMediaFromIdb80();
  setInterval(() => {
    if (tvUnlocked && !isTvScreenSuspended79()) {
      void syncTvPhotosChunked80(false);
    }
  }, 10 * 60 * 1000);
}


// ============================================================================
// v=ist98 OPTION B: ⚡ GÜNÜN EN HIZLI GRUBU (RATA-RATA JAM SETOR TERCEPAT)
// - Evaluates ALL non-holiday groups (Hafızlık & Hazırlık) that completed today
//   with 0 Vermedi and >=1 Verdi (İzin / Hasta / 3 Aylık Kontrol tolerated).
// - Picks the group with the LOWEST average Verdi time (`Ort. HH:MM`).
// - Zero extra network requests, <0.2ms CPU, 0% impact on Smart TV GPU/RAM!
// ============================================================================
function computeFastestGroupOptionB81(an, earlyList) {
  if (!an || !Array.isArray(an.groupStatuses) || !an.groupStatuses.length) return null;
  const earlySecMap = new Map();
  (earlyList || []).forEach(it => {
    if (it && it.id && Number.isFinite(it.sortSec) && it.sortSec >= 0 && it.sortSec < 86400) {
      earlySecMap.set(it.id, it.sortSec);
    }
  });

  const hzGroups = tvGroups.filter(g => g.nevi === "HAZIRLIK");
  const candidates = [];

  an.groupStatuses.forEach(g => {
    if (!g || g.waiting || g.vermedi > 0 || g.verdi <= 0) return;
    const sts = g.isHz
      ? (hzGroups.length ? tvHzStudents.filter(h => (h.group || g.id) === g.id) : tvHzStudents)
      : tvStudents.filter(s => s.group === g.id);
    if (!sts.length) return;

    let sumSec = 0, timeCnt = 0, maxSec = 0;
    for (let i = 0; i < sts.length; i++) {
      const sec = earlySecMap.get(sts[i].id);
      if (Number.isFinite(sec)) {
        sumSec += sec;
        timeCnt++;
        if (sec > maxSec) maxSec = sec;
      }
    }
    if (timeCnt <= 0) return;
    const avgSec = Math.round(sumSec / timeCnt);
    candidates.push({
      id: g.id,
      title: g.title,
      avgSec,
      maxSec,
      verdi: g.verdi,
      time: `Ort. ${fmtSecHhMm(avgSec)}`
    });
  });

  if (!candidates.length) return null;
  candidates.sort((a, b) => (a.avgSec - b.avgSec) || (b.verdi - a.verdi) || (a.maxSec - b.maxSec));
  return candidates[0];
}

const _origComputeMorning81 = computeMorningAndStreaks50;
computeMorningAndStreaks50 = function (an) {
  const res = _origComputeMorning81(an);
  if (!res) return res;
  const optB = computeFastestGroupOptionB81(an, res.earlyList);
  if (optB) {
    res.fastestGroup = optB;
  } else if (IS_DEMO_MODE && res.fastestGroup && res.fastestGroup.time && !String(res.fastestGroup.time).startsWith("Ort.")) {
    res.fastestGroup = { ...res.fastestGroup, time: `Ort. ${res.fastestGroup.time}` };
  } else if (!IS_DEMO_MODE) {
    res.fastestGroup = null;
  }
  return res;
};

if (typeof resolveHudLeaderGroupId58 === "function") {
  resolveHudLeaderGroupId58 = function (an) {
    const ms = computeMorningAndStreaks50(an);
    if (ms && ms.fastestGroup && ms.fastestGroup.id) return ms.fastestGroup.id;
    const perfect = (an.groupStatuses || []).filter(g => !g.waiting && g.vermedi === 0 && g.verdi > 0);
    if (!perfect.length) return null;
    const sorted = perfect.slice().sort((a, b) => (b.verdi - a.verdi) || (b.total - a.total));
    return sorted[0] ? sorted[0].id : null;
  };
}


// ============================================================================
// v=ist98 DETERMINISTIC CROSS-DEVICE `KURTULDU` SYNC (HP === LAPTOP === TV BRO)
// 1) Derives today's freed students directly from attendance logs (`tvLogs` / `tvHzLogs`):
//    Any student who entered today with an active >=2 consecutive `Vermedi` streak,
//    gave `Verdi` today, and now has <3 weekly `Vermedi` (out of RedZone) is ALWAYS
//    detected identically on Laptop, HP, and TV Bro — even after Clear Data or late boot!
// 2) Unions with `tvConfig.freedToday` (server-recorded Telafi & same-day saves) +
//    hydrates `photoUrl` from live IndexedDB/memory student maps (`_studentPhotoMap80`).
// 3) Tracks `freedToday` in `getTvConfigSig54()` so 6-second poller refreshes immediately!
// ============================================================================
function resolveLiveStudentPhoto82(sid, fallbackUrl) {
  const idStr = String(sid || "").trim();
  if (!idStr) return fallbackUrl || "";
  if (typeof _studentPhotoMap80 !== "undefined" && _studentPhotoMap80.has(idStr)) {
    return _studentPhotoMap80.get(idStr) || fallbackUrl || "";
  }
  if (typeof _hzPhotoMap80 !== "undefined" && _hzPhotoMap80.has(idStr)) {
    return _hzPhotoMap80.get(idStr) || fallbackUrl || "";
  }
  const st = (tvStudents || []).find(s => s.id === idStr) || (tvHzStudents || []).find(h => h.id === idStr);
  return (st && st.photoUrl) || fallbackUrl || "";
}

function computeLogDerivedFreedToday82(an) {
  if (!an || !an.bdt || IS_DEMO_MODE) return [];
  const todayISO = an.bdt.iso;
  const weekMon = getMondayISO(todayISO);
  const weekSat = addDaysISO(weekMon, 5);
  if (todayISO > weekSat) return []; // Sunday: no new weekday session today

  const activeRedIds = new Set((an.todayVermeyenler || []).map(x => x.id));
  const hafMap = new Map(), hzMap = new Map(), tsMap = new Map();
  (tvLogs || []).forEach(l => {
    const k = `${l.date}__${l.studentId}`;
    hafMap.set(k, l.status);
    if (l.date === todayISO && l.updatedAt) tsMap.set(l.studentId, Date.parse(l.updatedAt) || 0);
  });
  (tvHzLogs || []).forEach(l => {
    const k = `${l.date}__${l.studentId}`;
    hzMap.set(k, l.status);
    if (l.date === todayISO && l.updatedAt) tsMap.set(l.studentId, Date.parse(l.updatedAt) || 0);
  });

  const tapEntries = (tvConfig.morningTaps && tvConfig.morningTaps.dateISO === todayISO && tvConfig.morningTaps.entries)
    ? tvConfig.morningTaps.entries : {};
  const lookbackMin = addDaysISO(weekMon, -7);
  const yesterdayISO = addDaysISO(todayISO, -1);
  const derived = [];

  const checkList = (list, grpIdFn, grpObjFn, isHz) => {
    const m = isHz ? hzMap : hafMap;
    (list || []).forEach(st => {
      const sid = st.id;
      if (!sid || activeRedIds.has(sid)) return;
      const gid = grpIdFn(st);
      if (isHolidayForGroup(gid, todayISO)) return;

      const todaySt = m.get(`${todayISO}__${sid}`) || "";
      if (!isVerdi(todaySt)) return;

      // Count weekly Vermedi up to today (must be < 3, otherwise they'd still be in activeRedIds)
      let wVermedi = 0, d = weekMon;
      while (d <= todayISO) {
        if (!isHolidayForGroup(gid, d)) {
          const sVal = m.get(`${d}__${sid}`) || "";
          if (isVermedi(sVal)) wVermedi++;
        }
        d = addDaysISO(d, 1);
      }
      if (wVermedi >= 3) return;

      // Count consecutive Vermedi streak strictly BEFORE today (ending yesterday or latest non-holiday day)
      let priorStreak = 0, foundLatest = false, cur = yesterdayISO;
      while (cur >= lookbackMin) {
        if (!isHolidayForGroup(gid, cur)) {
          const sVal = m.get(`${cur}__${sid}`) || "";
          if (!foundLatest) {
            if (sVal) {
              foundLatest = true;
              if (isVermedi(sVal)) priorStreak = 1;
              else if (isVerdi(sVal)) { priorStreak = 0; break; }
              else foundLatest = false; // Izin/Hasta: keep looking back
            }
          } else {
            if (isVermedi(sVal)) priorStreak++;
            else if (isVerdi(sVal)) break;
          }
        }
        cur = addDaysISO(cur, -1);
      }

      if (priorStreak >= 2) {
        const g = grpObjFn(gid);
        const tap = tapEntries[sid];
        const tapMs = (tap && typeof tap === "object" && Number(tap.ms) > 0) ? Number(tap.ms) : (tsMap.get(sid) || 1);
        derived.push({
          id: sid,
          name: formatName(st.name),
          groupTitle: g ? g.title : (isHz ? "Hazırlık" : gid),
          neviLabel: isHz ? "Hazırlık" : (g ? getNeviLabel(g.nevi) : "Hafızlık"),
          photoUrl: resolveLiveStudentPhoto82(sid, st.photoUrl),
          prevVermedi: Math.max(wVermedi, priorStreak),
          nowVermedi: wVermedi,
          prevStreak: priorStreak,
          label: "Bugün Dersini Verdi • Serbest!",
          ts: tapMs
        });
      }
    });
  };

  const hafGroups = (tvGroups || []).filter(g => g.nevi !== "HAZIRLIK");
  const hzGroups = (tvGroups || []).filter(g => g.nevi === "HAZIRLIK");
  checkList(
    tvStudents,
    s => s.group,
    gid => hafGroups.find(x => x.id === gid) || (tvGroups || []).find(x => x.id === gid),
    false
  );
  const defHzGid = (hzGroups[0] && hzGroups[0].id) || "HAZIRLIK";
  checkList(
    tvHzStudents,
    h => h.group || defHzGid,
    gid => hzGroups.find(x => x.id === gid) || { id: gid, title: "Hazırlık", nevi: "HAZIRLIK" },
    true
  );

  return derived;
}

getEffectiveFreedToday55 = function (an) {
  const todayISO = an.bdt.iso;
  const activeRedIds = new Set((an.todayVermeyenler || []).map(x => x.id));
  const merged = new Map();

  if (IS_DEMO_MODE) {
    tvDemoFreedList55.forEach(e => { if (e && e.id) merged.set(e.id, e); });
    return Array.from(merged.values());
  }

  // 1) Server-recorded freed & Telafi students (`tv_config.enabled_slides._meta.freed_today`)
  if (tvConfig.freedToday && tvConfig.freedToday.dateISO === todayISO && Array.isArray(tvConfig.freedToday.entries)) {
    tvConfig.freedToday.entries.forEach(e => {
      if (e && e.id && !activeRedIds.has(e.id)) {
        merged.set(e.id, {
          ...e,
          name: formatName(e.name),
          photoUrl: resolveLiveStudentPhoto82(e.id, e.photoUrl)
        });
      }
    });
  }

  // 2) Deterministic Log-Derived freed students (100% identical on HP, Laptop & TV Bro!)
  computeLogDerivedFreedToday82(an).forEach(e => {
    if (e && e.id && !activeRedIds.has(e.id)) {
      if (!merged.has(e.id)) {
        merged.set(e.id, e);
      } else {
        const cur = merged.get(e.id);
        if (!cur.photoUrl && e.photoUrl) cur.photoUrl = e.photoUrl;
      }
    }
  });

  // 3) Local snapshot fallback (for instant Telafi detected on this screen)
  loadLocalFreedCache55(todayISO).forEach(e => {
    if (e && e.id && !activeRedIds.has(e.id) && !merged.has(e.id)) {
      merged.set(e.id, {
        ...e,
        name: formatName(e.name),
        photoUrl: resolveLiveStudentPhoto82(e.id, e.photoUrl)
      });
    }
  });

  return Array.from(merged.values()).sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
};

// Track `freedToday` inside `getTvConfigSig54` so 6s poller immediately updates RedZone / Kurtuldu slide!
const _origGetSig82 = getTvConfigSig54;
getTvConfigSig54 = function () {
  const ft = tvConfig.freedToday;
  const ftSig = (ft && ft.dateISO && Array.isArray(ft.entries))
    ? `${ft.dateISO}:${ft.entries.map(x => `${x?.id || ""}_${x?.nowVermedi ?? ""}`).join(",")}`
    : "";
  return `${_origGetSig82()}|ft82:${ftSig}`;
};


// ============================================================================
// v=ist98 ZERO-RELOAD LIVE MEDIA, PHOTO, GALLERY, HADIS & ROSTER WATCHER
// Piggybacks on the existing 6-second 4KB poller (0 extra timers, 0 GPU load!)
// ============================================================================
let _tvInitialPhotoSyncDone83 = false;
let _tvPhotoNeedsResync83 = false;
let _tvGalleryNeedsResync83 = false;
let _activeSyncGalVer83 = 0;
const _verState83 = {
  init: false,
  gallery: 0,
  photos: 0,
  roster: 0,
  hadis: 0,
  manevi: 0,
  ai: 0,
  vocab: 0
};

// Clear deleted student photos cleanly once first photo sync has completed
const _origApplyPhotoMaps83 = applyPhotoMapsToLiveLists80;
applyPhotoMapsToLiveLists80 = function () {
  let changed = _origApplyPhotoMaps83();
  if (_tvInitialPhotoSyncDone83) {
    (tvStudents || []).forEach(s => {
      if (!_studentPhotoMap80.has(s.id) && s.photoUrl) {
        s.photoUrl = "";
        changed = true;
      }
    });
    (tvHzStudents || []).forEach(h => {
      if (!_hzPhotoMap80.has(h.id) && h.photoUrl) {
        h.photoUrl = "";
        changed = true;
      }
    });
  }
  return changed;
};

// Queued wrappers so concurrent uploads during an active sync are never dropped
// (and identical gallery_ver triggers from base applyLightTvConfigRow80 coalesce cleanly!)
const _origSyncGallery83 = syncTvGallery80;
syncTvGallery80 = async function (force = false) {
  if (_tvGallerySyncing80) {
    if (force && _tvGalleryVer80 !== _activeSyncGalVer83) {
      _tvGalleryNeedsResync83 = true;
    }
    return false;
  }
  _activeSyncGalVer83 = _tvGalleryVer80;
  const ok = await _origSyncGallery83(force);
  if (force && ok) softRefreshSlideAfterPhotos80();
  if (_tvGalleryNeedsResync83) {
    _tvGalleryNeedsResync83 = false;
    setTimeout(() => { void syncTvGallery80(true); }, 300);
  }
  return ok;
};

const _origSyncPhotos83 = syncTvPhotosChunked80;
syncTvPhotosChunked80 = async function (includeGallery = true) {
  if (_tvPhotoSyncing80) {
    _tvPhotoNeedsResync83 = true;
    return;
  }
  await _origSyncPhotos83(includeGallery);
  _tvInitialPhotoSyncDone83 = true;
  if (applyPhotoMapsToLiveLists80()) {
    softRefreshSlideAfterPhotos80();
  }
  if (_tvPhotoNeedsResync83) {
    _tvPhotoNeedsResync83 = false;
    setTimeout(() => { void syncTvPhotosChunked80(false); }, 350);
  }
};

// Watch server version stamps inside applyLightTvConfigRow80 (runs every 6s)
const _origApplyLightCfg83 = applyLightTvConfigRow80;
applyLightTvConfigRow80 = function (row) {
  _origApplyLightCfg83(row);
  const meta = (row && row.enabled_slides && row.enabled_slides._meta) || {};
  const nextV = {
    gallery: Number(meta.gallery_ver) || 0,
    photos: Number(meta.photos_ver) || 0,
    roster: Number(meta.roster_ver) || 0,
    hadis: Number(meta.hadis_ver) || 0,
    manevi: Number(meta.manevi_ver) || 0,
    ai: Number(meta.ai_media_ver) || 0,
    vocab: Number(meta.vocab_ver) || 0
  };

  if (!_verState83.init) {
    Object.assign(_verState83, nextV, { init: true });
    return;
  }

  if (nextV.gallery !== _verState83.gallery) {
    _verState83.gallery = nextV.gallery;
    _tvGalleryVer80 = nextV.gallery;
    void syncTvGallery80(true);
  }
  if (nextV.photos !== _verState83.photos) {
    _verState83.photos = nextV.photos;
    void syncTvPhotosChunked80(false);
  }
  if (nextV.hadis !== _verState83.hadis) {
    _verState83.hadis = nextV.hadis;
    void refreshHadithOnly80();
  }
  if (nextV.roster !== _verState83.roster || nextV.manevi !== _verState83.manevi) {
    _verState83.roster = nextV.roster;
    _verState83.manevi = nextV.manevi;
    void refreshLoop(false, false);
  }
  if (nextV.ai !== _verState83.ai) {
    _verState83.ai = nextV.ai;
    preloadHs75MediaAssets();
  }
  if (nextV.vocab !== _verState83.vocab) {
    _verState83.vocab = nextV.vocab;
  }
};

// v=ist98 FIX: Preserve server `rawTheme` separately from runtime Auto-Theme (`tvConfig.theme`)
// so the 1-second clock resolver NEVER causes a false config-signature mismatch on the 6-second poller!
DEFAULT_TV_CONFIG.rawTheme = DEFAULT_TV_CONFIG.theme;

const _origNormTheme84 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormTheme84(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  out.rawTheme = normalizeSignatureTheme(c.theme || DEFAULT_TV_CONFIG.theme);
  out.aiMediaVer = Number(meta.ai_media_ver) || 0;
  out.vocabVer = Number(meta.vocab_ver) || 0;
  if (out.autoTheme && !IS_DEMO_MODE) {
    const prevCfg = tvConfig;
    tvConfig = out;
    try {
      out.theme = resolveAutoTheme(getBdtNow());
    } finally {
      tvConfig = prevCfg;
    }
  }
  return out;
};

// Complete config signature coverage using immutable `rawTheme` (zero 6-second slide reset!)
const _origGetSig83 = getTvConfigSig54;
getTvConfigSig54 = function () {
  const ai = tvConfig.hsAiMedia || {};
  const voc = Array.isArray(tvConfig.vocabItems) ? tvConfig.vocabItems : [];
  const vocSig = `${tvConfig.vocabMonth || ""}:${voc.length}:${voc[0]?.tr || ""}:${voc[voc.length - 1]?.tr || ""}:${tvConfig.vocabVer || 0}`;
  return [
    _origGetSig83(),
    tvConfig.rawTheme || DEFAULT_TV_CONFIG.theme,
    tvConfig.autoTheme,
    tvConfig.autoThemePattern,
    tvConfig.animMode,
    tvConfig.slideSec,
    tvConfig.hijriOffset,
    tvConfig.redRepeatMode,
    tvConfig.hadisAr,
    tvConfig.hadisTr,
    tvConfig.hadisBn,
    tvConfig.specialVideoTitle,
    tvConfig.specialVideoMuted,
    vocSig,
    tvConfig.aiMediaVer || 0,
    JSON.stringify(ai.hero || {}),
    JSON.stringify(ai.sad || {}),
    JSON.stringify(ai.hoca || {})
  ].join("|");
};


// ============================================================================
// v=ist98 HAFTA SONU GALA MASTER UPGRADE:
// 1) All 8 reliability fixes across HP, Laptop & TV Bro (Babak 0-5 + Audio + Video >5m + Ders Priority)
// 2) Revisi 1: Dynamic 3-Column Broadcast Championship Scoreboard for Babak 1
// 3) Revisi 2: Deluxe Nominee Plaques (with Hoca Portraits) + Live Scanner HUD + Decelerating Roulette
// ============================================================================
Object.assign(HS74_I18N.tr, {
  overallLbl: "GENEL ORTALAMA",
  overallSub: "HAFTALIK SKOR",
  starsShort: "Sıfır Zayiat",
  champShort: "Lider Grup",
  nomineeTag: "ADAY",
  scanningLbl: "TARANIYOR",
  lockedLbl: "SONUÇ HAZIR!"
});
Object.assign(HS74_I18N.bn, {
  overallLbl: "সার্বিক গড়",
  overallSub: "সাপ্তাহিক স্কোর",
  starsShort: "শতভাগ তারকা",
  champShort: "শীর্ষ গ্রুপ",
  nomineeTag: "মনোনীত",
  scanningLbl: "যাচাই চলছে",
  lockedLbl: "ফলাফল প্রস্তুত!"
});
Object.assign(HS74_I18N.en, {
  overallLbl: "OVERALL SCORE",
  overallSub: "WEEKLY AVERAGE",
  starsShort: "Zero-Miss Stars",
  champShort: "Top Group",
  nomineeTag: "NOMINEE",
  scanningLbl: "SCANNING",
  lockedLbl: "LOCKED IN!"
});

// --- 1. AUDIO RELIABILITY: SEAMLESS MULTI-PAGE STARS + AUTO-UNLOCK ON FIRST INTERACTION ---
hsAudio75.activeTrackKey = "";
const _origHsStopAll85 = hsAudio75.stopAll.bind(hsAudio75);
hsAudio75.stopAll = function () {
  this.activeTrackKey = "";
  _origHsStopAll85();
};

const _origHsPlayLegends85 = hsAudio75.playLegendsPad.bind(hsAudio75);
hsAudio75.playLegendsPad = function () {
  if (this.activeTrackKey === "b3") return; // Continue seamlessly across Babak 3 subPages!
  _origHsPlayLegends85();
  this.activeTrackKey = "b3";
};

const _origHsPlayMuh85 = hsAudio75.playMuhasabahRainNey.bind(hsAudio75);
hsAudio75.playMuhasabahRainNey = function () {
  if (this.activeTrackKey === "b4") return;
  _origHsPlayMuh85();
  this.activeTrackKey = "b4";
};

// One-time passive gesture unlock so Chrome/Safari (HP/Laptop) & TV Bro unlock WebAudio cleanly
(function bindAudioAutoUnlock85() {
  const unlock = () => {
    try {
      if (hsAudio75 && hsAudio75.ctx && hsAudio75.ctx.state === "suspended") {
        hsAudio75.ctx.resume().catch(() => {});
      }
      if (tvAudioCtx50 && tvAudioCtx50.state === "suspended") {
        tvAudioCtx50.resume().catch(() => {});
      }
    } catch (_) {}
  };
  ["pointerdown", "keydown", "click"].forEach(evt => {
    window.addEventListener(evt, unlock, { passive: true });
  });
})();

// --- 2. BULLETPROOF BABAK 0 COUNTDOWN (NEVER SKIPS BABAK 1 OR REPEATS) ---
startHs75CountdownLoop = function () {
  const numEl = $("hs75CdNum");
  if (!numEl) return;
  clearTimeout(tvSlideTimer); // Countdown owns transition so tvSlideTimer NEVER races ahead!

  const totalSec = Math.max(3, Number(numEl.textContent) || 8);
  let rem = totalSec;
  let finished = false;
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b0", true);

  const finishCountdown = () => {
    if (finished) return;
    finished = true;
    clearInterval(iv);
    clearTimeout(safetyTimer);
    const el = $("hs75CdNum");
    const stage = $("hs77CdStage");
    if (el) {
      const goLbl = (stage && stage.getAttribute("data-go-lbl")) || "✨ BAŞLIYOR!";
      el.textContent = goLbl;
      el.classList.add("is-go-burst");
    }
    pulseTick(true);
    if (!hasMp3) {
      [392, 523.25, 659.25, 783.99].forEach((f, i) => hsAudio75.tone(f, i * 0.06, 0.95, "triangle", 0.08));
    }
    _tvHsDidCountdown75 = true;
    _tvHsExtraTimers75.push(setTimeout(() => {
      if ($("hs77CdStage")) $("hs77CdStage").classList.add("hs77-stage-out");
    }, 620));
    _tvHsExtraTimers75.push(setTimeout(() => {
      if (tvPaused) return;
      tvSlideIdx = 0; // Index 0 is now hs_score (Babak 1)!
      showCurrentSlide(true, false);
    }, 1020));
  };

  const pulseTick = (urgent) => {
    const n = $("hs75CdNum");
    if (n) {
      n.classList.remove("is-tick-pop");
      void n.offsetWidth;
      n.classList.add("is-tick-pop");
      _tvHsExtraTimers75.push(setTimeout(() => n.classList.remove("is-tick-pop"), 220));
    }
    const pr = $("hs77CdPulse");
    if (pr && urgent) {
      pr.classList.remove("is-ping");
      void pr.offsetWidth;
      pr.classList.add("is-ping");
    }
  };

  if (!hasMp3) hsAudio75.playTick(rem <= 3);
  pulseTick(rem <= 3);

  const iv = setInterval(() => {
    if (tvPaused) return;
    tvSlideStartMs = Date.now();
    _lastSlideHeartbeat73 = Date.now();
    rem--;
    const el = $("hs75CdNum");
    if (!el) { clearInterval(iv); return; }
    if (rem <= 0) {
      finishCountdown();
      return;
    }
    el.textContent = String(rem);
    el.classList.toggle("is-urgent", rem <= 3);
    pulseTick(rem <= 3);
    if (!hasMp3) hsAudio75.playTick(rem <= 3);
  }, 1000);

  // Safety fallback in case a backgrounded tab throttled setInterval
  const safetyTimer = setTimeout(() => {
    if (!finished && !tvPaused && tvSlides[tvSlideIdx] === "hs_countdown") {
      finishCountdown();
    }
  }, (totalSec + 8) * 1000);

  _tvHsExtraTimers75.push(iv, safetyTimer);
};

// --- 3. REVISI 1: BABAK 1 DYNAMIC 3-COLUMN BROADCAST CHAMPIONSHIP ARENA ---
renderHsAct1Score74 = function (an, hs, L) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "▲ +" : "▼ "}${d}%`;
  const overall = Math.round(((hs.curHaf.pct || 0) + (hs.curHz.tot > 0 ? hs.curHz.pct : hs.curHaf.pct)) / 2);
  const overallDelta = hs.hafDelta !== null ? hs.hafDelta : 0;
  const stampText = overall >= 88 ? L.verdictRecord : (overallDelta >= 0 ? L.verdictUp : L.verdictFocus);
  const stampCls = overall >= 88 ? "is-record" : (overallDelta >= 0 ? "is-up" : "is-warn");
  const topGrp = hs.grpBoard && hs.grpBoard[0] ? hs.grpBoard[0] : null;

  const renderWing = (title, cur, prev, delta, isHz) => {
    const circ = 2 * Math.PI * 72;
    const targetOff = (circ * (1 - cur.pct / 100)).toFixed(1);
    const dCls = delta === null ? "" : (delta >= 0 ? "is-up" : "is-down");
    const ratio = Math.max(0.02, Math.min(1, cur.pct / 100)).toFixed(4);
    return `<div class="hs85-wing-card ${isHz ? "is-hz" : "is-haf"}">
      <div class="hs85-wing-topbar"></div>
      <div class="hs85-wing-head">
        <div class="hs85-wing-title">${isHz ? "🌱" : "🏆"} ${esc(title)}</div>
        <div class="hs85-wing-delta ${dCls}">${esc(fmtD(delta))}</div>
      </div>

      <div class="hs85-wing-body">
        <div class="hs85-ring-shell">
          <svg viewBox="0 0 180 180" class="hs76-v-svg">
            <circle cx="90" cy="90" r="72" class="hs76-v-rbg"></circle>
            <circle cx="90" cy="90" r="72" class="hs76-v-rfg ${isHz ? "is-hz" : ""}" data-hs77-ring-off="${targetOff}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${circ.toFixed(1)}"></circle>
          </svg>
          <div class="hs85-ring-center">
            <div class="hs85-ring-pct" data-hs77-cu="${cur.pct}" data-hs77-pre="%">%0</div>
            <div class="hs85-ring-prev">${prev.tot > 0 ? `${esc(L.vsPrev)}: %${prev.pct}` : esc(an.weekRange || "")}</div>
          </div>
        </div>

        <div class="hs85-kpi-stack">
          <div class="hs85-kpi-tile is-ok">
            <span class="hs85-kpi-lbl">✅ ${esc(L.verdi)}</span>
            <strong class="hs85-kpi-val" data-hs77-cu="${cur.v}">0</strong>
          </div>
          <div class="hs85-kpi-tile is-no">
            <span class="hs85-kpi-lbl">⚠️ ${esc(L.vermedi)}</span>
            <strong class="hs85-kpi-val" data-hs77-cu="${cur.n}">0</strong>
          </div>
        </div>
      </div>

      <div class="hs85-ratio-wrap">
        <div class="hs85-ratio-labels">
          <span>${esc(L.verdi)} %${cur.pct}</span>
          <span>${cur.v} / ${cur.tot}</span>
        </div>
        <div class="hs85-ratio-rail">
          <div class="hs85-ratio-fill" data-hs85-bar="${ratio}"></div>
        </div>
      </div>
    </div>`;
  };

  const starNames = (hs.stars || []).slice(0, 10).map(s => s.name).join("  ★  ");

  return {
    totalPages: 1,
    durMs: 18500,
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: L.b1Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-verdict">
      <!-- BEAT 1: OPENING VERDICT CURTAIN -->
      <div id="hs77VerdictCurtain" class="hs77-verdict-curtain">
        <div class="hs77-vc-eyebrow">${esc(L.vCurtainEyebrow)}</div>
        <div class="hs77-vc-headline">${esc(L.vCurtainTitle)}</div>
        <div class="hs77-vc-line"></div>
      </div>

      <!-- BEAT 2 & 3: DYNAMIC 3-COLUMN CHAMPIONSHIP ARENA -->
      <div id="hs77VerdictContent" class="hs77-verdict-content is-waiting">
        <div class="hs76-gala-header">
          <div class="hs76-gh-left">
            <div class="hs74-kicker">${esc(L.b1Kicker)}</div>
            <div class="hs76-gh-title">${esc(L.b1Title)}</div>
          </div>
          <div class="hs76-gh-right">
            <span class="hs74-lang-pill">${esc(L.badge)}</span>
          </div>
        </div>

        <div class="hs85-arena-grid">
          ${renderWing(L.hafLabel, hs.curHaf, hs.prevHaf, hs.hafDelta, false)}

          <div class="hs85-core-hub">
            <div class="hs85-core-eyebrow">✦ ${esc(L.overallLbl)} ✦</div>
            <div class="hs85-core-crest">
              <div class="hs85-core-pct" data-hs77-cu="${overall}" data-hs77-pre="%">%0</div>
              <div class="hs85-core-sub">${esc(L.overallSub)}</div>
            </div>
            <div class="hs85-core-stamp-slot">
              <span id="hs75VerdictStamp" class="hs75-verdict-stamp ${stampCls}">${esc(stampText)}</span>
            </div>
            <div class="hs85-core-mini-grid">
              <div class="hs85-core-mini">
                <strong>🌟 ${hs.stars.length}</strong>
                <span>${esc(L.starsShort)}</span>
              </div>
              <div class="hs85-core-mini">
                <strong>👑 ${topGrp ? `%${topGrp.pct}` : "—"}</strong>
                <span>${esc(topGrp ? topGrp.title : L.champShort)}</span>
              </div>
            </div>
          </div>

          ${renderWing(L.hzLabel, hs.curHz, hs.prevHz, hs.hzDelta, true)}
        </div>

        <div class="hs76-stars-bar">
          <span class="hs76-sb-badge">🌟 ${hs.stars.length} ${esc(L.zeroStars)}</span>
          <span class="hs76-sb-names">${esc(starNames || an.weekRange || "")}</span>
          <span class="hs76-sb-champ">👑 ${esc(topGrp ? `${topGrp.title} • %${topGrp.pct}` : "—")}</span>
        </div>
      </div>
    </div>`
  };
};

// Upgrade Babak 1 choreography to also animate the GPU `scaleX` ratio bars!
const _origRunVerdict85 = runHs77VerdictChoreography;
runHs77VerdictChoreography = function () {
  _origRunVerdict85();
  _tvHsExtraTimers75.push(setTimeout(() => {
    document.querySelectorAll("[data-hs85-bar]").forEach(bar => {
      bar.style.transform = `scaleX(${bar.getAttribute("data-hs85-bar") || "0"})`;
    });
  }, 1730));
};

// --- 4. REVISI 2: BABAK 2 DELUXE NOMINEE PLAQUES + LIVE SCANNER HUD + DECELERATING ROULETTE ---
renderHsAct2Groups74 = function (an, hs, L) {
  const board = hs.grpBoard || [];
  const g1 = board[0] || { title: "Grup 1", leader: "Hoca", pct: 0, verdi: 0, hocaPhoto: "" };
  const g2 = board[1] || null;
  const g3 = board[2] || null;
  const rest = board.slice(3);

  const ordered = [];
  if (g2) ordered.push({ g: g2, cls: "is-r2", lbl: L.rank2, step: "2", cup: "🥈" });
  ordered.push({ g: g1, cls: "is-r1", lbl: L.rank1, step: "1", cup: "🏆" });
  if (g3) ordered.push({ g: g3, cls: "is-r3", lbl: L.rank3, step: "3", cup: "🥉" });

  // Deterministic visual shuffle for Roulette nominees so the #1 champion isn't always sitting in slot 1!
  const nominees = board.slice().sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "tr"));
  const nCount = nominees.length;
  const colsCls = nCount <= 2 ? "cols-2" : (nCount === 3 || nCount === 5 || nCount === 6 ? "cols-3" : "cols-4");
  const rowsCls = nCount > 4 ? "is-two-rows" : "";

  const renderSoloReveal = (id, g, badgeTxt, themeCls, isChamp) => !g ? "" : `
    <div id="${id}" class="hs75-p2-phase hidden ${themeCls}">
      ${isChamp ? `<div class="hs76-sunburst"></div><div class="hs76-crown-float">👑</div>` : ""}
      <div class="hs75-solo-badge">${esc(badgeTxt)}</div>
      <div class="hs76-laurel-ring ${themeCls}">
        <div class="hs75-solo-avatar">
          ${renderHs76PortraitInner(g.hocaPhoto, g.leader || g.title, "hoca")}
        </div>
      </div>
      <div class="hs75-solo-grp">${esc(g.title)}</div>
      <div class="hs75-solo-hoca">${esc(L.hocaLbl)}: ${esc(g.leader)}</div>
      <div class="hs76-solo-score-row">
        <span class="hs75-solo-pct">%${g.pct}</span>
        <span class="hs76-solo-verdi-pill">✅ ${g.verdi} ${esc(L.verdi)}</span>
      </div>
    </div>`;

  return {
    totalPages: 1,
    durMs: 26000,
    slideMode: "hafta_sonu",
    confetti: true,
    redzone: false,
    stinger: L.b2Kicker,
    html: `<div class="tv-slide-wrap hs75-stage hs76-full-stage hs75-bg-podium">
      <div class="hs76-gala-header">
        <div class="hs76-gh-left">
          <div class="hs74-kicker">${esc(L.b2Kicker)}</div>
          <div class="hs76-gh-title">${esc(L.b2Title)}</div>
        </div>
        <span class="hs74-lang-pill">${esc(L.badge)}</span>
      </div>

      <div id="hs75PhaseRoulette" class="hs75-p2-phase">
        <div class="hs85-r-head">
          <div class="hs75-roulette-q">✨ ${esc(L.rouletteQ)} ✨</div>
          <div class="hs85-r-scanner-pill" data-lock-lbl="${esc(L.lockedLbl)}">
            <span class="hs85-r-scan-dot"></span>
            <span class="hs85-r-scan-lbl">${esc(L.scanningLbl)}:</span>
            <span id="hs85ScanTarget" class="hs85-r-scan-target">${esc(nominees[0] ? nominees[0].title : "...")}</span>
          </div>
        </div>
        <div class="hs85-r-grid ${colsCls} ${rowsCls}">
          ${nominees.map((g, idx) => `<div class="hs85-r-card" data-r-idx="${idx}" data-r-title="${esc(g.title)}" data-r-hoca="${esc(g.leader)}">
            <div class="hs85-r-accent"></div>
            <div class="hs85-r-toprow">
              <span class="hs85-r-tag">${esc(L.nomineeTag)} #${idx + 1}</span>
              <span class="hs85-r-mystery">?</span>
            </div>
            <div class="hs85-r-avatar">
              ${renderHs76PortraitInner(g.hocaPhoto, g.leader || g.title, "hoca")}
            </div>
            <div class="hs85-r-gname">${esc(g.title)}</div>
            <div class="hs85-r-hname">${esc(g.leader)}</div>
          </div>`).join("")}
        </div>
      </div>

      ${renderSoloReveal("hs75PhaseRank3", g3, L.rank3, "is-bronze", false)}
      ${renderSoloReveal("hs75PhaseRank2", g2, L.rank2, "is-silver", false)}
      ${renderSoloReveal("hs75PhaseRank1", g1, L.rank1, "is-champion", true)}

      <div id="hs75PhaseGrandPodium" class="hs75-p2-phase hidden hs75-p2-podium-wrap">
        <div class="hs76-3d-podium-arena">
          ${ordered.map(({ g, cls, lbl, step, cup }) => `
            <div class="hs76-3d-pod ${cls}">
              ${step === "1" ? `<div class="hs76-pod-crown">👑</div>` : ""}
              <div class="hs76-pod-ribbon">${esc(lbl)}</div>
              <div class="hs76-pod-avatar">
                ${renderHs76PortraitInner(g.hocaPhoto, g.leader || g.title, "hoca")}
              </div>
              <div class="hs76-pod-gname">${esc(g.title)}</div>
              <div class="hs76-pod-hname">${esc(g.leader)}</div>
              <div class="hs76-pod-pct">%${g.pct}</div>
              <div class="hs76-pod-step">
                <span class="hs76-step-cup">${cup}</span>
                <span class="hs76-step-num">${step}</span>
              </div>
            </div>`).join("")}
        </div>
        ${rest.length ? `<div class="hs74-other-grps" style="margin-top:8px;">
          ${rest.map((g, i) => `<span class="hs74-other-chip">#${i + 4} <strong>${esc(g.title)}</strong> (${esc(g.leader)}) • %${g.pct}</span>`).join("")}
        </div>` : ""}
      </div>
    </div>`
  };
};

// Upgrade Babak 2 Roulette to a Dramatic Decelerating Spotlight Sweep (fast -> suspense slow-down -> lock!)
startHs74PodiumSuspenseReveal = function () {
  clearHs75AllTimers();
  hsAudio75.stopAll();
  const hasMp3 = hsAudio75.tryPlayMp3("b2", true);
  hsAudio75.activeTrackKey = "b2";
  const allIds = ["hs75PhaseRoulette", "hs75PhaseRank3", "hs75PhaseRank2", "hs75PhaseRank1", "hs75PhaseGrandPodium"];

  const transitionTo = (nextId, onShown) => {
    const activeEl = allIds.map(id => $(id)).find(el => el && !el.classList.contains("hidden") && el.id !== nextId);
    const commit = () => {
      allIds.forEach(pid => {
        const el = $(pid);
        if (!el) return;
        el.classList.remove("is-leaving");
        el.classList.toggle("hidden", pid !== nextId);
      });
      if (typeof onShown === "function") onShown();
    };
    if (activeEl) {
      activeEl.classList.add("is-leaving");
      _tvHsExtraTimers75.push(setTimeout(commit, 260));
    } else {
      commit();
    }
  };

  transitionTo("hs75PhaseRoulette");
  const cards = Array.from(document.querySelectorAll(".hs85-r-card"));
  const scanTargetEl = $("hs85ScanTarget");
  const scanPill = document.querySelector(".hs85-r-scanner-pill");

  // Decelerating tick schedule (~3.4s total): fast energy -> dramatic slow-down -> emerald lock!
  const delays = [0, 115, 115, 120, 125, 130, 140, 150, 165, 180, 200, 225, 255, 290, 330, 380];
  let accMs = 0;
  delays.forEach((dMs, stepIdx) => {
    accMs += dMs;
    _tvHsExtraTimers75.push(setTimeout(() => {
      if (!cards.length) return;
      const activeIdx = stepIdx % cards.length;
      cards.forEach((c, i) => {
        c.classList.toggle("is-lit", i === activeIdx);
        c.classList.remove("is-locked");
      });
      if (scanTargetEl && cards[activeIdx]) {
        scanTargetEl.textContent = cards[activeIdx].getAttribute("data-r-title") || "...";
      }
      if (!hasMp3) hsAudio75.playRouletteTick(stepIdx);
    }, accMs));
  });

  // Final suspense lock flash before Rank #3 reveal
  const lockMs = accMs + 340;
  _tvHsExtraTimers75.push(setTimeout(() => {
    cards.forEach(c => {
      if (c.classList.contains("is-lit")) c.classList.add("is-locked");
    });
    if (scanTargetEl && scanPill) {
      scanTargetEl.textContent = scanPill.getAttribute("data-lock-lbl") || ((typeof isBn87 === "function" && isBn87()) ? "ফলাফল প্রস্তুত!" : "LOCKED IN!");
    }
  }, lockMs));

  let cursor = lockMs + 620;
  if ($("hs75PhaseRank3")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      transitionTo("hs75PhaseRank3", () => hsAudio75.playPodiumBronzeSilver(false));
    }, cursor));
    cursor += 3700;
  }
  if ($("hs75PhaseRank2")) {
    _tvHsExtraTimers75.push(setTimeout(() => {
      transitionTo("hs75PhaseRank2", () => hsAudio75.playPodiumBronzeSilver(true));
    }, cursor));
    cursor += 3900;
  }
  _tvHsExtraTimers75.push(setTimeout(() => {
    transitionTo("hs75PhaseRank1", () => hsAudio75.playChampionFanfare());
  }, cursor + 350));
  cursor += 6200;

  _tvHsExtraTimers75.push(setTimeout(() => {
    transitionTo("hs75PhaseGrandPodium", () => {
      const p3 = document.querySelector(".hs76-3d-pod.is-r3");
      const p2 = document.querySelector(".hs76-3d-pod.is-r2");
      const p1 = document.querySelector(".hs76-3d-pod.is-r1");
      if (p3) _tvHsExtraTimers75.push(setTimeout(() => p3.classList.add("is-risen"), 80));
      if (p2) _tvHsExtraTimers75.push(setTimeout(() => p2.classList.add("is-risen"), 320));
      if (p1) _tvHsExtraTimers75.push(setTimeout(() => p1.classList.add("is-risen"), 620));
    });
  }, cursor));
};

// --- 5. BABAK 4 EMPTY MUHASABAH AUDIO CLEANUP ---
const _origMuhDir85 = startHs75MuhasabahDirector;
startHs75MuhasabahDirector = function () {
  const root = $("hs75MuhRoot");
  if (!root) {
    // 0 students in Muhasabah ("ELHAMDÜLİLLAH" celebratory screen): stop Babak 3 pad & play calm dawn chord!
    hsAudio75.stopAll();
    hsAudio75.playDawnChord();
    return;
  }
  _origMuhDir85();
};

// --- 6. ENSURE `hs_countdown` & `hs_video` CLEAR COMPETING PROGRESS/SLIDE TIMERS ---
const _origShowSlide85 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  const res = _origShowSlide85(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if (key === "hs_countdown") {
    clearTimeout(tvSlideTimer);
  } else if (key === "video" || key === "hs_video") {
    if (window._tvProgIv75) { clearInterval(window._tvProgIv75); window._tvProgIv75 = null; }
  }
  return res;
};


// ============================================================================
// v=ist98 SABAHIN İLKLERİ • EN HIZLI İLK 5 (POST-MORNING ROTATION + 2s GPU FLIP)
// 1) Appears in regular slide rotation IMMEDIATELY AFTER `morning` once the
//    Sabahın İlkleri window has ended AND >= 5 students have given `Verdi` today!
// 2) Ordered #1 -> #5 left-to-right with Gold/Crown (#1), Silver (#2), Bronze (#3)
//    podium differentiation and clean Rank + Time + Name + Group info (no nicknames).
// 3) Sequential left-to-right reveal: Front = Normal Profile Photo -> 2s later
//    pure-GPU `scaleX + opacity` flip -> Back = Monthly Custom Vertical Portrait!
// ============================================================================
DEFAULT_TV_CONFIG.hsAiMedia.morningTop5 = {};

const _origNormCfg86 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg86(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const mRaw = (meta.hs_ai_media && typeof meta.hs_ai_media === "object") ? meta.hs_ai_media : {};
  if (!out.hsAiMedia || typeof out.hsAiMedia !== "object") out.hsAiMedia = {};
  out.hsAiMedia.morningTop5 = (mRaw.morningTop5 && typeof mRaw.morningTop5 === "object") ? mRaw.morningTop5 : {};
  return out;
};

// Include `morningTop5` in background preloader & config signature
const _origPreload86 = preloadHs75MediaAssets;
preloadHs75MediaAssets = function () {
  _origPreload86();
  const m5 = (tvConfig.hsAiMedia && tvConfig.hsAiMedia.morningTop5) || {};
  const urls = Object.values(m5).filter(Boolean).slice(0, 30);
  let i = 0;
  const next = () => {
    if (i >= urls.length) return;
    const u = urls[i++];
    if (!u || _preloadedUrls75.has(u)) { next(); return; }
    _preloadedUrls75.add(u);
    const im = new Image();
    im.onload = im.onerror = () => setTimeout(next, 180);
    im.src = u;
  };
  if (urls.length) setTimeout(next, 900);
};

const _origGetSig86 = getTvConfigSig54;
getTvConfigSig54 = function () {
  const m5 = (tvConfig.hsAiMedia && tvConfig.hsAiMedia.morningTop5) || {};
  return _origGetSig86() + "|m5:" + JSON.stringify(m5);
};

// Ensure Demo Mode ALWAYS has >=5 today Verdi logs + rich character art for `morningTop5` even on Sunday!
const _origLoadDemo86 = loadDemoDataset;
loadDemoDataset = function () {
  _origLoadDemo86();
  const bdt = getBdtNow(), today = bdt.iso;
  const demoTopIds = ["d1", "d2", "d3", "d4", "d9"];
  const hasTodayVerdi = new Set(
    (tvLogs || []).filter(l => l.date === today && isVerdi(l.status)).map(l => l.studentId)
  );
  demoTopIds.forEach(sid => {
    if (!hasTodayVerdi.has(sid)) {
      tvLogs.push({ date: today, studentId: sid, status: "Setor", updatedAt: new Date().toISOString() });
    }
  });
  if (!tvConfig.morningTaps || tvConfig.morningTaps.dateISO !== today) {
    tvConfig.morningTaps = {
      dateISO: today,
      fastestGroup: { id: "Agus He", title: "Agus He", time: "Ort. 05:24" },
      entries: { d1: "05:12", d2: "05:15", d3: "05:19", d4: "05:22", d9: "05:26", h1: "05:31" }
    };
  }
  if (!tvConfig.hsAiMedia) tvConfig.hsAiMedia = { hero: {}, sad: {}, hoca: {}, dersSlots: [], morningTop5: {} };
  if (!tvConfig.hsAiMedia.morningTop5 || !Object.keys(tvConfig.hsAiMedia.morningTop5).length) {
    tvConfig.hsAiMedia.morningTop5 = {
      d1: "tv-assets/tv-ders-santri.jpg",
      d2: "tv-assets/tv-ders-tanjiro.jpg",
      d3: "tv-assets/tv-ders-gojo.jpg",
      d4: "tv-assets/tv-ders-cyber.jpg",
      d9: "tv-assets/tv-ders-naruto.jpg"
    };
  }
};

let _mtop86Timers = [];
function clearMorningTop5Timers86() {
  _mtop86Timers.forEach(t => clearTimeout(t));
  _mtop86Timers = [];
}

function resolveMorningTop5HeroUrl86(sid) {
  const idStr = String(sid || "").trim();
  const ai = tvConfig.hsAiMedia || {};
  if (ai.morningTop5 && ai.morningTop5[idStr]) return ai.morningTop5[idStr];
  if (ai.hero && ai.hero[idStr]) return ai.hero[idStr];
  return "";
}

function renderMorningTop5Slide86(an) {
  const ms = computeMorningAndStreaks50(an);
  const top5 = (ms.earlyList || []).slice(0, 5);
  const media = tvConfig.hsAiMedia || {};

  if (top5.length < 5) {
    return renderMorningSlide50(an, 0);
  }

  const firstTime = top5[0] ? top5[0].timeStr : "--:--";
  const cardsHtml = top5.map((st, idx) => {
    const rank = idx + 1;
    const normPhoto = resolveLiveStudentPhoto82(st.id, st.photoUrl);
    const heroPhoto = resolveMorningTop5HeroUrl86(st.id);
    const rankTimeTxt = `${rank}. • ${st.timeStr}`;
    const frontKicker = rank === 1 ? "👑 1. SIRA" : (rank === 2 ? "🥈 2. SIRA" : (rank === 3 ? "🥉 3. SIRA" : `⚡ ${rank}. SIRA`));

    const frontAvatarHtml = normPhoto
      ? `<img src="${esc(normPhoto)}" alt="${esc(st.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="mtop86-norm-initials" style="display:none;">${esc(getInitials(st.name))}</span>`
      : `<span class="mtop86-norm-initials">${esc(getInitials(st.name))}</span>`;

    const backMediaHtml = heroPhoto
      ? `<img src="${esc(heroPhoto)}" alt="${esc(st.name)}" class="mtop86-hero-img" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="hs76-crest-fallback is-gold" style="display:none;"><div class="hs76-crest-aura"></div><div class="hs76-crest-medallion"><span>${esc(getInitials(st.name))}</span></div></div>`
      : (normPhoto
          ? `<img src="${esc(normPhoto)}" alt="${esc(st.name)}" class="mtop86-hero-img" />`
          : `<div class="hs76-crest-fallback is-gold"><div class="hs76-crest-aura"></div><div class="hs76-crest-medallion"><span>${esc(getInitials(st.name))}</span></div></div>`);

    const infoHtml = `
      <div class="mtop86-info">
        <div class="mtop86-rank-pill">${esc(rankTimeTxt)}</div>
        <div class="mtop86-name">${esc(st.name)}</div>
        <div class="mtop86-grp">${esc(st.groupTitle)}</div>
      </div>`;

    return `<div class="mtop86-slot is-r${rank}" data-mtop86-slot="${idx}">
      ${rank === 1 ? `<div class="mtop86-crown" aria-hidden="true">👑</div>` : ""}
      <div class="mtop86-card" data-mtop86-card="${idx}">
        <div class="mtop86-topbar"></div>

        <!-- SISI DEPAN (TERTUTUP): FOTO PROFIL NORMAL -->
        <div class="mtop86-face is-front">
          <div class="mtop86-front-kicker">${esc(frontKicker)}</div>
          <div class="mtop86-norm-ring">
            <div class="mtop86-norm-inner">${frontAvatarHtml}</div>
          </div>
          ${infoHtml}
        </div>

        <!-- SISI BELAKANG (SETELAH FLIP 2 DETIK): POSTER BULANAN 9:16 -->
        <div class="mtop86-face is-back">
          <div class="mtop86-hero-media">${backMediaHtml}</div>
          <div class="mtop86-scrim"></div>
          ${infoHtml}
        </div>
      </div>
    </div>`;
  }).join("");

  return {
    totalPages: 1,
    durMs: 20000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    stinger: "SABAHIN İLK 5'İ",
    html: `<div class="tv-slide-wrap mtop86-stage-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title">
          <span class="tv-title-ico">⚡</span>
          <span>SABAHIN İLKLERİ • EN HIZLI İLK 5</span>
        </div>
        <span class="tv-slide-pill">⚡ İlk 5 Tamamlandı • 1. Kayıt: ${esc(firstTime)} • Toplam ${ms.earlyList.length} Verdi</span>
      </div>
      <div id="tvMorningTop5Row86" class="mtop86-row">
        ${cardsHtml}
      </div>
    </div>`
  };
}

function startMorningTop5FlipSequence86() {
  clearMorningTop5Timers86();
  const row = $("tvMorningTop5Row86");
  if (!row) return;
  const slots = Array.from(row.querySelectorAll("[data-mtop86-slot]"));
  if (!slots.length) return;

  // If Animasyon Modu is "sabit", show all 5 flipped immediately without waiting
  if (tvConfig.animMode === "sabit") {
    slots.forEach(sl => {
      sl.classList.add("is-visible");
      const card = sl.querySelector("[data-mtop86-card]");
      if (card) card.classList.add("is-flipped");
    });
    return;
  }

  // Sequential left-to-right entrance (normal photo) -> 2.0s later flip to monthly portrait!
  slots.forEach((sl, idx) => {
    const enterMs = 120 + idx * 2000;
    const flipMs = enterMs + 2000;

    _mtop86Timers.push(setTimeout(() => {
      if (!document.body.contains(sl)) return;
      sl.classList.add("is-visible");
    }, enterMs));

    _mtop86Timers.push(setTimeout(() => {
      if (!document.body.contains(sl)) return;
      const card = sl.querySelector("[data-mtop86-card]");
      if (card) card.classList.add("is-flipped");
      if (tvConfig.soundChime && typeof hsAudio75 !== "undefined") {
        const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
        hsAudio75.tone(notes[idx % notes.length], 0, 0.28, "triangle", idx === 0 ? 0.065 : 0.045);
      }
    }, flipMs));
  });
}

// Wire `morning_top5` into `buildActiveSlidesList`:
// - NEVER during live Morning Window (`isMorningWindowNow50(an.bdt)`), Holiday, Ders, or Hafta Sonu!
// - ONLY when regular slides rotate together AND `ms.earlyList.length >= 5` AND `morning` is enabled,
//   placed IMMEDIATELY AFTER `"morning"`!
const _origBuildSlides86 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  const list = _origBuildSlides86(an);
  if (!Array.isArray(list) || !list.length) return list;
  // Single-mode locks (`morning` window, `ders_active`, `holiday_day`, `hs_*`) stay untouched
  if (isMorningWindowNow50(an.bdt)) return list;
  if (list.length === 1 && (list[0] === "ders_active" || list[0] === "holiday_day")) return list;
  if (list[0] && String(list[0]).startsWith("hs_")) return list;

  if (tvConfig.enabledSlides && tvConfig.enabledSlides.morning !== false) {
    const ms = computeMorningAndStreaks50(an);
    if (ms && Array.isArray(ms.earlyList) && ms.earlyList.length >= 5 && !list.includes("morning_top5")) {
      const mIdx = list.indexOf("morning");
      if (mIdx >= 0) {
        list.splice(mIdx + 1, 0, "morning_top5");
      } else {
        list.splice(Math.min(1, list.length), 0, "morning_top5");
      }
    }
  }
  return list;
};

const _origRenderSlide86 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "morning_top5") return renderMorningTop5Slide86(an);
  return _origRenderSlide86(key, an, subPage);
};

const _origShowSlide86 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearMorningTop5Timers86();
  const res = _origShowSlide86(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if (key === "morning_top5") {
    const delay = (!useStinger || tvConfig.animMode === "sabit") ? 50 : 340;
    _mtop86Timers.push(setTimeout(startMorningTop5FlipSequence86, delay));
  }
  return res;
};

if (IS_DEMO_MODE) {
  $("demoMorningTop5Btn86")?.addEventListener("click", () => {
    tvDemoForceHaftaSonu74 = false;
    $("demoHaftaSonuBtn74")?.classList.remove("is-on");
    demoJumpToSlide51("morning_top5");
  });
}


// ============================================================================
// v=ist98 MASTER BILINGUAL TV ENGINE (ALTERNATING ENGLISH <-> BANGLA • ZERO TURKISH)
// + SUB-SECOND REMOTE HP -> TV WEBSOCKET BROADCAST RECEIVER + ANTI-DROP POLLER
// - Alternates 100% English <-> 100% Bangla per full tour (and every 45s in
//   locked single-screen modes: Morning Live, Class in Session, Holiday, Prayer, Sleep).
// - Exception honored: `5 Kelime` (`vocab`) & `Tahmin` (`vocab_quiz`) preserve
//   Turkish words + Turkish example sentences + Bengali meanings for Turkish learning!
// - 100% TV Bro GPU Safe (0 backdrop-filter: blur, 0 filter: blur, 0 drop-shadow).
// ============================================================================

// Remove Turkish from Hafta Sonu rotation -> strictly English <-> Bangla!
HS74_LANG_ORDER.splice(0, HS74_LANG_ORDER.length, "en", "bn");
DEFAULT_TV_CONFIG.tvLangMode = "auto";
if (!TV_CONFIG_LIGHT_COLS_80.includes("enabled_slides")) {
  // Already included in TV_CONFIG_LIGHT_COLS_80, safe guard
}

const MONTHS_EN_87 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_BN_87 = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const DAYS_EN_87 = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_BN_87 = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const SHORT_DAYS_EN_87 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_DAYS_BN_87 = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];

const HIJRI_MONTHS_EN_87 = ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'dah", "Dhul Hijjah"];
const HIJRI_MONTHS_BN_87 = ["মহররম", "সফর", "রবিউল আউয়াল", "রবিউস সানি", "জমাদিউল আউয়াল", "জমাদিউস সানি", "রজব", "শাবান", "রমজান", "শাওয়াল", "জিলকদ", "জিলহজ"];

const THEME_LABELS_87 = {
  en: {
    gece: "Night / Lantern", kis: "Winter / Snow", yayla: "Misty Highlands",
    yaz: "Summer & Plane Tree", gunesli: "Sunny Day", ilkbahar: "Spring Blossom", cuma: "Blessed Jumu'ah"
  },
  bn: {
    gece: "রাতের ফানুস", kis: "শীত ও তুষার", yayla: "কুয়াশাচ্ছন্ন উপত্যকা",
    yaz: "গ্রীষ্ম ও চিনার পাতা", gunesli: "রৌদ্রোজ্জ্বল দিন", ilkbahar: "বসন্তের ছোঁয়া", cuma: "জুমুআ মোবারক"
  }
};

const TR_MONTH_LOOKUP_87 = {
  "OCAK": 0, "ŞUBAT": 1, "SUBAT": 1, "MART": 2, "NİSAN": 3, "NISAN": 3,
  "MAYIS": 4, "HAZİRAN": 5, "HAZIRAN": 5, "TEMMUZ": 6, "AĞUSTOS": 7, "AGUSTOS": 7,
  "EYLÜL": 8, "EYLUL": 8, "EKİM": 9, "EKIM": 9, "KASIM": 10, "ARALIK": 11
};
const TR_SHORT_DAY_MAP_87 = {
  "Paz": 0, "Pzt": 1, "Sal": 2, "Çar": 3, "Prş": 4, "Cum": 5, "Cmt": 6
};

const _origNormCfg87 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg87(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const lm = String(meta.tv_lang_mode || "auto").trim().toLowerCase();
  out.tvLangMode = (lm === "en" || lm === "bn") ? lm : "auto";
  return out;
};

const _origGetSig87 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig87() + "|lang87:" + String(tvConfig.tvLangMode || "auto");
};

function isSingleLockedModeNow87() {
  if (typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) return true;
  const bdt = _origGetBdtNow87();
  if (typeof isMorningWindowNow50 === "function" && isMorningWindowNow50(bdt)) return true;
  if (typeof isDersActiveNow58 === "function" && isDersActiveNow58(bdt)) return true;
  const k0 = (tvSlides && tvSlides[0]) || "";
  if (tvSlides && tvSlides.length === 1 && (k0 === "holiday_day" || k0 === "ders_active" || k0 === "morning")) return true;
  return false;
}

function getActiveTvLang87() {
  if (IS_DEMO_MODE && (tvDemoHsLangPref74 === "en" || tvDemoHsLangPref74 === "bn")) {
    return tvDemoHsLangPref74;
  }
  if (tvConfig && (tvConfig.tvLangMode === "en" || tvConfig.tvLangMode === "bn")) {
    return tvConfig.tvLangMode;
  }
  const curFirst = (tvSlides && tvSlides[0]) || "";
  if (curFirst.startsWith("hs_") && typeof getActiveHsLang74 === "function") {
    const hl = getActiveHsLang74();
    return hl === "bn" ? "bn" : "en";
  }
  if (isSingleLockedModeNow87()) {
    return (Math.floor(Date.now() / 45000) % 2 === 0) ? "en" : "bn";
  }
  return (tvTourCount % 2 === 0) ? "en" : "bn";
}

function isBn87() { return getActiveTvLang87() === "bn"; }

function trNevi87(neviLabel, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  const s = String(neviLabel || "").trim();
  if (s === "Hafızlık B") return bn ? "হিফয বি" : "Hifz B";
  if (s === "Hazırlık") return bn ? "নাযেরা (হাযিরলিক)" : "Nazera";
  return bn ? "হিফয" : "Hifz";
}

function trStarMeta87(metaStr, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  return String(metaStr || "")
    .replace(/\bHafız\b/g, bn ? "হাফেজ" : "Hafiz")
    .replace(/(\d+)\.\s*Cüz/g, (_, n) => bn ? `${n} পারা` : `Juz ${n}`);
}

function trMonthNameUpper87(trUpper, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  const key = String(trUpper || "").trim().toUpperCase();
  const idx = TR_MONTH_LOOKUP_87[key];
  if (idx === undefined) return trUpper || "";
  return bn ? MONTHS_BN_87[idx] : MONTHS_EN_87[idx].toUpperCase();
}

function trMissedDays87(arr, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  return (arr || []).map(d => {
    const idx = TR_SHORT_DAY_MAP_87[d];
    if (idx === undefined) return d;
    return bn ? SHORT_DAYS_BN_87[idx] : SHORT_DAYS_EN_87[idx];
  });
}

function trPrayerName87(rawName, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  const s = String(rawName || "").trim();
  if (/Sabah/i.test(s)) return bn ? "ফজর নামাজ" : "Fajr Prayer";
  if (/Öğlen|Oglen/i.test(s)) return bn ? "যোহর নামাজ" : "Dhuhr Prayer";
  if (/İkindi|Ikindi/i.test(s)) return bn ? "আসর নামাজ" : "Asr Prayer";
  if (/Akşam|Aksam/i.test(s)) return bn ? "মাগরিব নামাজ" : "Maghrib Prayer";
  if (/Yatsı|Yatsi/i.test(s)) return bn ? "এশা নামাজ" : "Isha Prayer";
  return bn ? "নামাজের সময়" : "Prayer Time";
}

function trClassTitle87(rawTitle, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  const s = String(rawTitle || "").trim();
  const m = s.match(/^(\d+)\.\s*Ders Oturumu$/i);
  if (m) return bn ? `${m[1]}নং দরস অধিবেশন` : `Class Session ${m[1]}`;
  if (/^Türkçe Dersi$/i.test(s)) return bn ? "তুর্কি ভাষা ক্লাস" : "Turkish Language Class";
  if (/^İlmihal Dersi$/i.test(s)) return bn ? "ইলমিহাল ও ফিকহ ক্লাস" : "Islamic Studies (Ilmihal)";
  if (/^Kıraat Dersi$/i.test(s)) return bn ? "কিরাআত ও তাজবীদ ক্লাস" : "Qira'at & Tajweed Class";
  if (/^Hafta Sonu Dersi$/i.test(s)) return bn ? "সাপ্তাহিক বিশেষ দরস" : "Weekend Special Class";
  return s;
}

function trFastestTime87(rawTime, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  return String(rawTime || "").replace(/\bOrt\.\s*/gi, bn ? "গড় " : "Avg. ");
}

// Localize `getBdtNow().dateText` & `formatShortDateRange` dynamically
let _inBdtLangResolve88 = false;
const _origGetBdtNow87 = getBdtNow;
getBdtNow = function () {
  const b = _origGetBdtNow87();
  let bn = (document.body?.getAttribute("data-tv-lang") === "bn");
  if (!_inBdtLangResolve88 && typeof getActiveTvLang87 === "function") {
    _inBdtLangResolve88 = true;
    try { bn = (getActiveTvLang87() === "bn"); } catch (_) {}
    _inBdtLangResolve88 = false;
  }
  b.dateText = bn
    ? `${b.d} ${MONTHS_BN_87[b.m]} ${b.y} • ${DAYS_BN_87[b.dow]}`
    : `${b.d} ${MONTHS_EN_87[b.m]} ${b.y} • ${DAYS_EN_87[b.dow]}`;
  return b;
};

formatShortDateRange = function (s, e) {
  const d1 = parseISO(s), d2 = parseISO(e);
  const mArr = isBn87() ? MONTHS_BN_87 : MONTHS_EN_87;
  return d1.getUTCMonth() === d2.getUTCMonth()
    ? `${d1.getUTCDate()}–${d2.getUTCDate()} ${mArr[d1.getUTCMonth()]}`
    : `${d1.getUTCDate()} ${mArr[d1.getUTCMonth()]} – ${d2.getUTCDate()} ${mArr[d2.getUTCMonth()]}`;
};

// Keep Static Shell Chrome (`tv.html`) synchronized with active `EN` or `BN`
let _lastShellLang87 = "";
function syncStaticTvShellLang87(force = false) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  if (document.body.getAttribute("data-tv-lang") !== lang) {
    document.body.setAttribute("data-tv-lang", lang);
    document.documentElement.lang = lang;
  }
  const th = normalizeSignatureTheme(tvConfig.theme);
  const thMap = THEME_LABELS_87[lang] || THEME_LABELS_87.en;
  if ($("tvThemeTag")) $("tvThemeTag").textContent = thMap[th] || thMap.gece;

  const badge = $("tvLiveBadge");
  if (badge) {
    const isOff = badge.classList.contains("is-offline");
    const wantTxt = isOff ? (bn ? "অপেক্ষমাণ" : "WAITING") : (bn ? "লাইভ" : "LIVE");
    if (!badge.textContent.includes(wantTxt)) {
      badge.innerHTML = `<i class="tv-live-dot"></i> ${wantTxt}`;
    }
  }

  if (!force && _lastShellLang87 === lang) return;
  _lastShellLang87 = lang;

  if ($("tvBrandTitle87")) {
    $("tvBrandTitle87").innerHTML = bn
      ? `ঝিনাইদহ ফারুকিয়া <span>• লাইভ ট্র্যাকিং বোর্ড</span>`
      : `JHENAIDAH FARUKIYE <span>• LIVE TRACKING BOARD</span>`;
  }
  setTextIfChanged73("tvSubMeta", bn
    ? "হিফয • হিফয বি • নাযেরা • তুর্কি কর্নার • v.ist106"
    : "Hifz • Hifz B • Nazera • Turkish Corner • v.ist106");
  setTextIfChanged73("tvGuestWelcomeBadge", bn
    ? "🎓 আমাদের মাদ্রাসায় স্বাগতম"
    : "🎓 Welcome to Our Madrasah");
  setTextIfChanged73("tvStripDersTag87", bn ? "দরস" : "CLASS");
  setTextIfChanged73("tvStripNamazTag87", bn ? "নামাজ" : "PRAYER");
  setTextIfChanged73("tvFooterTickerLbl87", bn ? "ঘোষণা" : "NOTICE");
  setTextIfChanged73("tvBreakingPill", bn ? "লাইভ আপডেট" : "LIVE UPDATE");
  setTextIfChanged73("tvNoticeKicker87", bn
    ? "📢 বিশেষ ঘোষণা • ঝিনাইদহ ফারুকিয়া"
    : "📢 SPECIAL ANNOUNCEMENT • JHENAIDAH FARUKIYE");
  setTextIfChanged73("tvNamazKicker87", bn
    ? "নামাজের সময় • জামাতে শরিক হোন"
    : "PRAYER TIME • JOIN CONGREGATION");
  setTextIfChanged73("tvNamazSub87", bn
    ? "নামাজ মুমিনের মেরাজ • অনুগ্রহপূর্বক নীরবে কাতারবদ্ধ হোন"
    : "Prayer is the believer's ascension • Please line up quietly for congregation");
  setTextIfChanged73("tvSleepSub87", bn
    ? "ঝিনাইদহ ফারুকিয়া • রাতের বিশ্রাম মোড (স্ক্রিন সুরক্ষা)"
    : "Jhenaidah Farukiye • Night Rest Mode (Anti Burn-in)");
}

const _origApplyTheme87 = applyThemeAttributes;
applyThemeAttributes = function () {
  _origApplyTheme87();
  syncStaticTvShellLang87(false);
};

// Localize Top Program & Prayer Strip (`updateProgramAndNamazStrip`)
updateProgramAndNamazStrip = function () {
  syncStaticTvShellLang87(false);
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const bdt = getBdtNow();
  const strip = $("tvProgramStrip");
  const st = computeDersScheduleState58(bdt);

  let dersMode = "normal";
  let dersMsg = st.isWeekend
    ? (bn ? "সাপ্তাহিক বিরতি • উন্মুক্ত সময়সূচি" : "Weekend • Open Schedule")
    : (bn ? "আজকের নির্ধারিত দরস সম্পন্ন হয়েছে" : "Today's scheduled classes completed");
  if (st.activeSlot) {
    dersMode = "active";
    const remSec = Math.max(0, st.activeSlot.endSec - bdt.secs);
    const cTitle = trClassTitle87(st.activeSlot.title, lang);
    dersMsg = bn
      ? `দরস চলছে: ${cTitle} • বিরতির বাকি ${fmtSec(remSec)}`
      : `CLASS IN SESSION: ${cTitle} • Ends in ${fmtSec(remSec)}`;
  } else if (st.nextSlot) {
    const rem = Math.max(0, st.nextSlot.startSec - bdt.secs);
    if (rem <= 600) dersMode = "soon";
    const cTitle = trClassTitle87(st.nextSlot.title, lang);
    dersMsg = bn
      ? `পরবর্তী দরস: ${cTitle} • ${fmtSecHhMm(st.nextSlot.startSec)} • বাকি ${fmtSec(rem)}`
      : `NEXT CLASS: ${cTitle} • ${fmtSecHhMm(st.nextSlot.startSec)} • in ${fmtSec(rem)}`;
  }
  setTextIfChanged73("tvDersText", dersMsg);
  if (strip && strip.dataset.lastMode73 !== dersMode) {
    strip.dataset.lastMode73 = dersMode;
    strip.classList.toggle("is-soon", dersMode === "soon");
    strip.classList.toggle("is-active", dersMode === "active");
  }

  const durSec = (Number(tvConfig.namazDurMin) || 15) * 60;
  const namazList = st.isWeekend
    ? calcJhenaidahWeekendPrayers(bdt.y, bdt.m + 1, bdt.d).map(n => ({ ...n, sec: parseHhMmToSec(n.time), endSec: parseHhMmToSec(n.time) + durSec }))
    : getEffectiveWeekdayNamaz75();
  namazList.sort((a, b) => a.sec - b.sec);
  const curN = namazList.find(n => bdt.secs >= n.sec && bdt.secs < n.endSec);
  const nextN = namazList.find(n => n.sec > bdt.secs) || namazList[0];
  let namazMsg = "";
  if (curN) {
    const pName = trPrayerName87(curN.name, lang);
    namazMsg = bn ? `জামাত চলছে: ${pName}` : `IN PROGRESS: ${pName}`;
  } else if (nextN) {
    const diff = nextN.sec > bdt.secs ? (nextN.sec - bdt.secs) : (86400 - bdt.secs + nextN.sec);
    const pName = trPrayerName87(nextN.name, lang);
    namazMsg = bn
      ? `পরবর্তী নামাজ: ${pName} • ${nextN.time} • বাকি ${fmtSec(diff)}`
      : `NEXT PRAYER: ${pName} • ${nextN.time} • in ${fmtSec(diff)}`;
  }
  setTextIfChanged73("tvNamazText", namazMsg);

  const wantDayScrim = bdt.mins >= 660 && bdt.mins < 1080;
  if (document.body.classList.contains("is-daytime-scrim") !== wantDayScrim) {
    document.body.classList.toggle("is-daytime-scrim", wantDayScrim);
  }
  const nextTh = resolveAutoTheme(bdt);
  if (tvConfig.theme !== nextTh) {
    tvConfig.theme = nextTh;
    applyThemeAttributes();
  }
};

// Localize Footer Ticker Segments (`buildDuyuruSegments78`)
buildDuyuruSegments78 = function (an) {
  const tc = tvConfig.tickerCfg || DEFAULT_TV_CONFIG.tickerCfg;
  if (tc.enabled === false) return [];
  const bn = isBn87();
  const items = [];
  const sn = tvConfig.specialNotice;
  if (sn && sn.active && String(sn.message || "").trim() && (!sn.expiresAt || Date.now() < Number(sn.expiresAt))) {
    items.push(`📢 ${sn.title ? `${sn.title}: ` : ""}${String(sn.message).trim()}`);
  }
  if (tvConfig.tickerText && String(tvConfig.tickerText).trim()) {
    String(tvConfig.tickerText).split(/\r?\n|\s*\|\s*/).map(s => s.trim()).filter(Boolean).forEach(s => {
      items.push(`✨ ${s}`);
    });
  }
  if (tc.includeManevi !== false && an && an.manevi) {
    const m = an.manevi;
    const rawMevzu = (m.mevzu === "Haftalık Manevi Sohbet" || m.mevzu === "İtaat, Teslimiyet ve Büyüklere Muhabbetin Ehemmiyeti")
      ? (m.mevzu === "Haftalık Manevi Sohbet"
          ? (bn ? "সাপ্তাহিক তরবিয়তি বয়ান" : "Weekly Spiritual Discourse")
          : (bn ? "আনুগত্য, আত্মসমর্পণ ও বড়দের প্রতি শ্রদ্ধার গুরুত্ব" : "Obedience, Sincerity & Reverence for Elders"))
      : m.mevzu;
    if (rawMevzu) items.push(bn ? `🎙️ বুধবারের তরবিয়তি বয়ান: ${rawMevzu} (${m.sohbetHoca || "উস্তায"})` : `🎙️ Wednesday Spiritual Talk: ${rawMevzu} (${m.sohbetHoca || "Ustadz"})`);
    if (m.saliHoca) items.push(bn ? `📖 মঙ্গলবার কুরআন তিলাওয়াত: ${m.saliHoca}` : `📖 Tuesday Qur'an Recitation: ${m.saliHoca}`);
    if (m.burdeHoca) items.push(bn ? `🕌 বৃহস্পতিবার কাসিদাতুল বুরদাহ: ${m.burdeHoca}` : `🕌 Thursday Qasidah Burdah: ${m.burdeHoca}`);
    if (m.cumaStudent) {
      const cName = m.cumaStudent === "Görevli Talebe" ? (bn ? "মনোনীত ছাত্র" : "Assigned Student") : m.cumaStudent;
      items.push(bn ? `🌙 শুক্রবার কুরআন তিলাওয়াত: ${cName}` : `🌙 Friday Qur'an Recitation: ${cName}`);
    }
  }
  if (tc.includeDaily !== false && an) {
    const hafV = Number(an.haf?.verdi) || 0;
    const hafT = Number(an.haf?.activeTarget ?? an.haf?.total) || (tvStudents || []).length;
    const hzV = Number(an.hz?.verdi) || 0;
    const hzT = Number(an.hz?.activeTarget ?? an.hz?.total) || (tvHzStudents || []).length;
    if (hafT > 0 || hzT > 0) {
      items.push(bn
        ? `📊 আজকের অগ্রগতি — হিফয: ${hafV}/${hafT}${hzT > 0 ? ` • নাযেরা: ${hzV}/${hzT}` : ""}`
        : `📊 Today's Progress — Hifz: ${hafV}/${hafT}${hzT > 0 ? ` • Nazera: ${hzV}/${hzT}` : ""}`);
    }
  }
  if (!items.length) items.push(bn ? "✨ ঝিনাইদহ ফারুকিয়া • লাইভ ট্র্যাকিং বোর্ড" : "✨ Jhenaidah Farukiye • Live Tracking Board");
  return items;
};

// Localize Breaking News Flashes (`showBreakingNews`)
const _origShowBreaking87 = showBreakingNews;
showBreakingNews = function (msg, isConfetti = false, pillText = "") {
  const bn = isBn87();
  let m = String(msg || "");
  let p = String(pillText || "");

  m = m
    .replace(/Grubu yoklamasını kaydetti/g, bn ? "গ্রুপের হাজিরা সম্পন্ন হয়েছে" : "Group attendance recorded")
    .replace(/Tam Kadro!/g, bn ? "শতভাগ উপস্থিত!" : "100% Complete!")
    .replace(/(\d+)\s*Vermedi/g, (_, n) => bn ? `${n} জন বাকি` : `${n} Pending`)
    .replace(/Maşallah!\s*(.+?)\s*#(\d+)\s*olarak dersini verdi/g, (_, nm, rk) => bn ? `মাশাআল্লাহ! ${nm} #${rk} হিসেবে সবক সম্পন্ন করেছে` : `MashaAllah! ${nm} completed recitation at #${rk}`)
    .replace(/Maşallah!/g, bn ? "মাশাআল্লাহ!" : "MashaAllah!")
    .replace(/(\d+)\.\s*Cüz'e Geçti!/g, (_, j) => bn ? `${j} নং পারায় উন্নীত হয়েছে!` : `Advanced to Juz ${j}!`);

  if (!p || /CANLI KAYIT/i.test(p)) p = bn ? "লাইভ আপডেট" : "LIVE UPDATE";
  else if (/SABAH PODYUMU/i.test(p)) p = bn ? "🌅 ভোরের পডিয়াম" : "🌅 EARLY BIRDS";
  else if (/CÜZ|KUTLAMA/i.test(p)) p = bn ? "🎉 পারা উদযাপন" : "🎉 JUZ MILESTONE";

  return _origShowBreaking87(m, isConfetti, p);
};

// Localize Hijri Bundle (`getHijriBundle50`) + Overlays (`updateIst50OverlaysAndModes`)
getHijriBundle50 = function (bdt) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const hMonths = bn ? HIJRI_MONTHS_BN_87 : HIJRI_MONTHS_EN_87;
  const gMonths = bn ? MONTHS_BN_87 : MONTHS_EN_87;

  const off = Number(tvConfig.hijriOffset) || 0;
  const todayJd = gregToJd50(bdt.y, bdt.m + 1, bdt.d) + off;
  const { hy, hm, hd } = jdToHijri50(todayJd);

  const jdToLocGreg = (jd) => {
    const z = jd;
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    const A = z + 1 + alpha - Math.floor(alpha / 4);
    const B = A + 1524;
    const C = Math.floor((B - 122.1) / 365.25);
    const D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E);
    const month = E < 14 ? E - 1 : E - 13;
    const year = month > 2 ? C - 4716 : C - 4715;
    return `${day} ${gMonths[Math.max(0, Math.min(11, month - 1))]} ${year}`;
  };

  function nextHijriEvent(titleEn, titleBn, targetM, targetD) {
    let ty = hy;
    let tjd = hijriToJd50(ty, targetM, targetD);
    if (tjd < todayJd) { ty++; tjd = hijriToJd50(ty, targetM, targetD); }
    const days = Math.max(0, tjd - todayJd);
    return {
      title: bn ? titleBn : titleEn,
      days,
      hijriLabel: `${targetD} ${hMonths[targetM - 1]} ${ty}`,
      gregLabel: jdToLocGreg(tjd - off)
    };
  }

  const ramazan = hm === 9
    ? {
        title: bn ? "পবিত্র মাহে রমজান" : "HOLY RAMADAN",
        days: 0,
        inMonth: true,
        hijriLabel: bn ? `${hd}তম দিন • বরকতময় মাস` : `Day ${hd} • Blessed Month`,
        gregLabel: bn ? `ঈদের বাকি ${Math.max(0, 30 - hd)} দিন` : `${Math.max(0, 30 - hd)} days to Eid`
      }
    : nextHijriEvent("HOLY RAMADAN", "পবিত্র মাহে রমজান", 9, 1);

  const kandils = [
    nextHijriEvent("LAYLAT AL-RAGHAIB", "লাইলাতুল রাগাইব", 7, 4),
    nextHijriEvent("SHAB-E-MIRAJ", "পবিত্র শবে মেরাজ", 7, 27),
    nextHijriEvent("SHAB-E-BARAT", "পবিত্র শবে বরাত", 8, 15),
    nextHijriEvent("LAYLAT AL-QADR", "পবিত্র লাইলাতুল কদর", 9, 27),
    nextHijriEvent("EID-E-MILADUNNABI", "পবিত্র ঈদে মিলাদুন্নবী", 3, 12)
  ].sort((a, b) => a.days - b.days);

  const kurban = nextHijriEvent("EID-UL-ADHA", "পবিত্র ঈদুল আযহা", 12, 10);

  return {
    hy, hm, hd,
    trText: `${hd} ${hMonths[hm - 1] || ""} ${hy}`,
    arText: `${toArNum50(hd)} ${HIJRI_MONTHS_AR[hm - 1] || ""} ${toArNum50(hy)}`,
    monthName: hMonths[hm - 1] || "",
    ramazan, kandil: kandils[0], kurban
  };
};

// Localize Overlays & 45-second single-screen language auto-alternation!
let _lastSingleModeLang87 = "";
const _origOverlays87 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  syncStaticTvShellLang87(false);
  _origOverlays87();

  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const bdt = getBdtNow();

  // Translate Namaz Overlay dynamic prayer name
  const nmzOv = $("tvNamazOverlay");
  if (nmzOv && !nmzOv.classList.contains("hidden") && $("tvNamazOverlayName")) {
    const curRaw = $("tvNamazOverlayName").textContent || "";
    $("tvNamazOverlayName").textContent = trPrayerName87(curRaw, lang);
  }

  // Translate Notice Overlay fallback title & auto-close timer
  const notOv = $("tvNoticeOverlay");
  if (notOv && !notOv.classList.contains("hidden")) {
    const sn = tvConfig.specialNotice;
    if ($("tvNoticeTitle") && (!sn || !sn.title)) {
      $("tvNoticeTitle").textContent = bn ? "বিশেষ ঘোষণা" : "Important Announcement";
    }
    if ($("tvNoticeBody") && tvDemoForceNotice50 && (!sn || !sn.message)) {
      $("tvNoticeBody").textContent = bn
        ? "আজ বিকাল ৩:০০টায় সাধারণ পরিচ্ছন্নতা ও পরিদর্শন অনুষ্ঠিত হবে।"
        : "General inspection and cleanliness check will take place today at 15:00.";
    }
    if ($("tvNoticeTimer") && sn && sn.expiresAt) {
      const remM = Math.max(1, Math.ceil((Number(sn.expiresAt) - Date.now()) / 60000));
      $("tvNoticeTimer").textContent = bn ? `স্বয়ংক্রিয়ভাবে বন্ধ হবে ~${remM} মিনিটে` : `Auto-closes in ~${remM} min`;
    }
  }

  // Translate Sleep Overlay date & status line
  const slpOv = $("tvSleepOverlay");
  if (slpOv && !slpOv.classList.contains("hidden")) {
    const hb = getHijriBundle50(bdt);
    if ($("tvSleepDate")) $("tvSleepDate").textContent = `${bdt.dateText} • ${hb.trText}`;
    if ($("tvSleepStatusLine79")) {
      const isOff = $("tvLiveBadge")?.classList.contains("is-offline");
      const ov = tvConfig.sleepOverride;
      const modeTxt = (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt)))
        ? (bn ? "রিমোট লক" : "Remote Active")
        : `${tvConfig.sleepStart || "21:45"}–${tvConfig.sleepEnd || "04:45"}`;
      setTextIfChanged73("tvSleepStatusLine79", `${isOff ? (bn ? "○ অপেক্ষমাণ" : "○ WAITING") : (bn ? "● লাইভ" : "● LIVE")} • v.ist106 • ${bn ? "বিশ্রাম" : "Rest"}: ${modeTxt}`);
    }
  }

  // Smooth 45-second EN <-> BN refresh when locked on a single active slide (Morning / Ders / Holiday)
  if (tvUnlocked && !isTvScreenSuspended79() && isSingleLockedModeNow87()) {
    if (_lastSingleModeLang87 && _lastSingleModeLang87 !== lang) {
      _lastSingleModeLang87 = lang;
      syncStaticTvShellLang87(true);
      showCurrentSlide(false, false);
    } else {
      _lastSingleModeLang87 = lang;
    }
  } else {
    _lastSingleModeLang87 = lang;
  }
};


// --- BILINGUAL BADGE, RACE, REDZONE & DERS DICTIONARIES ---
getBadge = function (item, isWeekly = false) {
  const bn = isBn87();
  if (item.streak >= 4) return { cls: "sev-emg", emg: true, text: bn ? `জরুরি • টানা ${item.streak} দিন` : `URGENT • ${item.streak} DAYS` };
  if (item.weeklyVermedi >= 4) return { cls: "sev-emg", emg: true, text: bn ? `জরুরি • সপ্তাহে ${item.weeklyVermedi} বার` : `URGENT • ${item.weeklyVermedi}x WEEK` };
  if (item.streak === 3) return { cls: "sev-high", emg: false, text: bn ? "টানা ৩ দিন বাকি" : "3 DAYS IN A ROW" };
  if (item.weeklyVermedi === 3) return { cls: "sev-high", emg: false, text: bn ? "এই সপ্তাহে ৩ বার" : "THIS WEEK 3x" };
  if (item.streak === 2) return { cls: "sev-high", emg: false, text: bn ? "টানা ২ দিন বাকি" : "2 DAYS IN A ROW" };
  if (item.weeklyVermedi === 2) return { cls: "sev-med", emg: false, text: bn ? "এই সপ্তাহে ২ বার" : "THIS WEEK 2x" };
  if (isWeekly) return { cls: "sev-med", emg: false, text: bn ? "এই সপ্তাহে ১ বার" : "THIS WEEK 1x" };
  return { cls: "sev-med", emg: false, text: bn ? "আজ বাকি" : "PENDING TODAY" };
};

getComicBubbleForRacer = function (racers, i) {
  const bn = isBn87();
  const r = racers[i];
  if (i === 0) return { cls: "is-leader", text: r.pct >= 100 ? (bn ? "🏆 চ্যাম্পিয়ন!" : "🏆 CHAMPION!") : (bn ? "👑 শীর্ষে" : "👑 LEADER"), turbo: false };
  const gapAbove = Math.max(0, racers[i - 1].pct - r.pct);
  if (gapAbove <= 3 && r.pct > 0) return { cls: "is-fire", text: bn ? "🔥 দারুণ গতি!" : "🔥 CLOSING IN!", turbo: true };
  if (i === racers.length - 1 && racers.length >= 3 && r.pct < 90) return { cls: "is-funny", text: bn ? "😅 এগিয়ে চলো!" : "😅 KEEP PUSHING!", turbo: false };
  return { cls: "", text: i % 2 === 1 ? (bn ? "🚀 ধাওয়া করছে" : "🚀 CHASING") : (bn ? "💨 পূর্ণ গতিতে" : "💨 FULL SPEED"), turbo: false };
};

const RACE_META_87 = {
  en: {
    f1:     { title: "WEEKLY GROUP RACE • FORMULA 1",    stinger: "FORMULA 1 • CIRCUIT", finish: "100% FINISH",  vehCls: "" },
    motogp: { title: "WEEKLY GROUP RACE • MOTOGP",       stinger: "MOTOGP • CIRCUIT",    finish: "100% FINISH",  vehCls: "is-moto" },
    rocket: { title: "WEEKLY GROUP RACE • SPACE RACE",   stinger: "SPACE RACE",          finish: "100% LUNAR GATE", vehCls: "is-rocket" },
    train:  { title: "WEEKLY GROUP RACE • BULLET TRAIN", stinger: "EXPRESS TRAIN",       finish: "100% STATION", vehCls: "is-train" },
    horse:  { title: "WEEKLY GROUP RACE • CAVALRY",      stinger: "ROYAL CAVALRY",       finish: "100% VICTORY", vehCls: "is-horse" },
    boat:   { title: "WEEKLY GROUP RACE • REGATTA",      stinger: "BOSPHORUS REGATTA",   finish: "100% HARBOR",  vehCls: "is-boat" }
  },
  bn: {
    f1:     { title: "সাপ্তাহিক গ্রুপ রেস • ফর্মুলা ওয়ান", stinger: "ফর্মুলা ওয়ান • ট্র্যাক", finish: "১০০% ফিনিশ", vehCls: "" },
    motogp: { title: "সাপ্তাহিক গ্রুপ রেস • মোটোজিপি",     stinger: "মোটোজিপি • ট্র্যাক",    finish: "১০০% ফিনিশ", vehCls: "is-moto" },
    rocket: { title: "সাপ্তাহিক গ্রুপ রেস • মহাকাশ অভিযান", stinger: "মহাকাশ রেস",           finish: "১০০% গন্তব্য", vehCls: "is-rocket" },
    train:  { title: "সাপ্তাহিক গ্রুপ রেস • বুলেট ট্রেন",   stinger: "দ্রুতগামী ট্রেন",       finish: "১০০% স্টেশন", vehCls: "is-train" },
    horse:  { title: "সাপ্তাহিক গ্রুপ রেস • অশ্বারোহী দল",  stinger: "অশ্বারোহী রেস",         finish: "১০০% বিজয়",  vehCls: "is-horse" },
    boat:   { title: "সাপ্তাহিক গ্রুপ রেস • নৌকা বাইচ",     stinger: "নৌকা বাইচ",            finish: "১০০% বন্দর",  vehCls: "is-boat" }
  }
};

const RED_CONCEPT_META_87 = {
  en: {
    storm:   { s1Title: "RED ZONE • PRIORITY ALERT",   s1Stamp: "ALERT",       s2Title: "RED ZONE • HIGH PRIORITY",    s2Stamp: "PRIORITY",      stinger1: "ALERT • RED ZONE",       stinger2: "RED ZONE • PRIORITY" },
    radar:   { s1Title: "CODE RED • RADAR LOCK",       s1Stamp: "ON RADAR",    s2Title: "CODE RED • ACTIVE TRACKING",  s2Stamp: "TRACKED",       stinger1: "RADAR TRACKING",         stinger2: "CODE RED • RADAR" },
    dossier: { s1Title: "SPECIAL FOLLOW-UP FILE",      s1Stamp: "CASE OPEN",   s2Title: "PRIORITY CASE • FOLLOW-UP",   s2Stamp: "URGENT FILE",   stinger1: "FOLLOW-UP DOSSIER",      stinger2: "PRIORITY CASE" },
    lava:    { s1Title: "CRITICAL LINE",               s1Stamp: "CRITICAL",    s2Title: "DANGER ZONE • HOT SEAT",      s2Stamp: "HOT SEAT",      stinger1: "CRITICAL LINE",          stinger2: "HOT SEAT ALERT" },
    pitstop: { s1Title: "PIT STOP • MAKE-UP NEEDED",   s1Stamp: "PIT STOP",    s2Title: "RECOVERY LANE • CATCH UP",    s2Stamp: "CATCH UP",      stinger1: "PIT STOP • RECOVERY",    stinger2: "RECOVERY LANE" },
    classic: { s1Title: "PENDING RECITATIONS TODAY",   s1Stamp: "",            s2Title: "DAILY FOLLOW-UP ROSTER",      s2Stamp: "",              stinger1: "DAILY FOLLOW-UP",        stinger2: "DAILY FOLLOW-UP" }
  },
  bn: {
    storm:   { s1Title: "রেড জোন • বিশেষ সতর্কতা",      s1Stamp: "সতর্কতা",      s2Title: "রেড জোন • জরুরি তদারকি",      s2Stamp: "জরুরি",        stinger1: "সতর্কতা • রেড জোন",      stinger2: "রেড জোন • তদারকি" },
    radar:   { s1Title: "কোড রেড • রাডার পর্যবেক্ষণ",    s1Stamp: "রাডারে",       s2Title: "কোড রেড • সক্রিয় তদারকি",     s2Stamp: "পর্যবেক্ষণে",   stinger1: "রাডার পর্যবেক্ষণ",       stinger2: "কোড রেড • রাডার" },
    dossier: { s1Title: "বিশেষ তদারকি নথি",             s1Stamp: "নথিভুক্ত",     s2Title: "অগ্রাধিকার ফলো-আপ তালিকা",    s2Stamp: "বিশেষ নথি",    stinger1: "তদারকি নথি",             stinger2: "বিশেষ ফলো-আপ" },
    lava:    { s1Title: "জরুরি সতর্ক সীমা",             s1Stamp: "গুরুতর",       s2Title: "সতর্ক জোন • বিশেষ মনোযোগ",    s2Stamp: "সতর্কতা",      stinger1: "জরুরি সতর্ক সীমা",       stinger2: "বিশেষ সতর্কতা" },
    pitstop: { s1Title: "পিট স্টপ • ঘাটতি পূরণ",         s1Stamp: "পিট স্টপ",    s2Title: "ঘাটতি পূরণ ও প্রত্যাবর্তন",     s2Stamp: "প্রত্যাবর্তন",  stinger1: "পিট স্টপ • প্রস্তুতি",   stinger2: "ঘাটতি পূরণ" },
    classic: { s1Title: "আজ যাদের সবক বাকি রয়েছে",      s1Stamp: "",            s2Title: "দৈনিক ফলো-আপ তালিকা",          s2Stamp: "",             stinger1: "দৈনিক ফলো-আপ",          stinger2: "দৈনিক ফলো-আপ" }
  }
};

const DERS_THEME_META_87 = {
  en: {
    santri:    { label: "🕌 MADRASAH SCHOLARS • FOCUS MODE",   motto: "Let us preserve calmness • Every verse memorized with sincerity illuminates the heart." },
    cyber:     { label: "🤖 CYBER GUARDIAN • DEEP FOCUS",      motto: "Please maintain silence • Full concentration for Hifz and revision!" },
    goku:      { label: "⚡ MAXIMUM ENERGY • STUDY FOCUS",      motto: "Steady effort reaches every goal • Please focus quietly on your lesson." },
    gojo:      { label: "🔮 INFINITE CONCENTRATION",            motto: "Gather your focus and engrave every verse in your heart • Class is in session." },
    natsu:     { label: "🔥 PASSION & CALM DETERMINATION",      motto: "Work with warm dedication and memorize with a clear, peaceful mind." },
    naruto:    { label: "🦊 NEVER GIVE UP • STEADY REVISION",   motto: "Patience and daily repetition are the keys to strong Hifz." },
    spongebob: { label: "🧽 JOYFUL LEARNING SESSION",           motto: "Open your Mushaf and read attentively • Blessed study time in progress!" },
    tanjiro:   { label: "⚔️ FULL BREATH CONCENTRATION",         motto: "Take a calm breath and immerse yourself in recitation • Class in full swing." },
    luffy:     { label: "🏴‍☠️ JOURNEY TO EXCELLENCE",            motto: "High goals require daily discipline • Let us continue our lesson quietly." }
  },
  bn: {
    santri:    { label: "🕌 মাদ্রাসা শিক্ষার্থী • একাগ্রতা মোড", motto: "নীরবতা বজায় রাখুন • ইখলাসের সাথে মুখস্থ করা প্রতিটি আয়াত হৃদয় আলোকিত করে।" },
    cyber:     { label: "🤖 সাইবার গার্ডিয়ান • পূর্ণ মনোযোগ",   motto: "অনুগ্রহপূর্বক নীরবতা বজায় রাখুন • পূর্ণ মনোযোগে হিফয ও দোহর করার সময়!" },
    goku:      { label: "⚡ সর্বোচ্চ উদ্যম • দরসে মনোযোগ",       motto: "নিয়মিত পরিশ্রমেই সাফল্য আসে • শান্তভাবে নিজের সবকে মনোযোগ দিন।" },
    gojo:      { label: "🔮 গভীর একাগ্রতা ও মনোযোগ",            motto: "মনোযোগ স্থির রাখুন, প্রতিটি আয়াত হৃদয়ে গেঁথে নিন • দরস চলছে।" },
    natsu:     { label: "🔥 অদম্য উৎসাহ ও স্থির মস্তিষ্ক",       motto: "উদ্যমের সাথে চেষ্টা করুন এবং প্রশান্ত মনে সবক মুখস্থ করুন।" },
    naruto:    { label: "🦊 ধৈর্য ও নিয়মিত তিলাওয়াত",           motto: "ধৈর্য এবং বারবার দোহর করাই মজবুত হিফযের মূল চাবিকাঠি।" },
    spongebob: { label: "🧽 আনন্দময় ইলম শিক্ষার প্রহর",         motto: "কিতাব খুলুন এবং মনোযোগ দিয়ে পড়ুন • এখন ফলপ্রসূ দরস ও মুখস্থের সময়!" },
    tanjiro:   { label: "⚔️ প্রশান্ত শ্বাস ও পূর্ণ মনোযোগ",       motto: "স্থির মনে নিজ তিলাওয়াত ও হিফযে মগ্ন হোন • দরস পুরোদমে চলছে।" },
    luffy:     { label: "🏴‍☠️ সাফল্যের পথে অবিচল যাত্রা",          motto: "বড় লক্ষ্য অর্জনে চাই নিয়মিত শৃঙ্খলা • নীরবে দরস চালিয়ে যান।" }
  }
};


// --- BILINGUAL OVERRIDES FOR ALL 18 SLIDES ---

// 1) SLIDE 1: 3D TELEMETRY HUD (`renderTodayHudSlide56`)
renderTodayHudSlide56 = function (an, subPage) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const totalGrps = an.groupStatuses.length;
  const totalPages = totalGrps <= 6 ? 1 : Math.ceil(totalGrps / 6);
  const perPage = totalPages === 1 ? Math.max(1, totalGrps) : Math.ceil(totalGrps / totalPages);
  const curPage = subPage % totalPages;
  const slice = an.groupStatuses.slice(curPage * perPage, (curPage + 1) * perPage);
  const restFooter = an.groupStatuses.filter(g => !slice.includes(g));
  const isDense56 = slice.length >= 5;
  const leaderGroupId = resolveHudLeaderGroupId58(an);

  let hafAV = 0, hafAT = 0, hafBV = 0, hafBT = 0;
  an.groupStatuses.forEach(g => {
    if (g.isHz) return;
    if (g.neviLabel === "Hafızlık B") { hafBV += g.verdi; hafBT += g.total; }
    else { hafAV += g.verdi; hafAT += g.total; }
  });
  const hafTotAct = an.haf.verdi + an.haf.vermedi;
  const hzTotAct = an.hz.verdi + an.hz.vermedi;
  const hafAPct = hafAT > 0 ? Math.round((hafAV / hafAT) * 100) : 0;
  const hafBPct = hafBT > 0 ? Math.round((hafBV / hafBT) * 100) : 0;
  const hafMissPct = hafTotAct > 0 ? Math.round((an.haf.vermedi / hafTotAct) * 100) : 0;
  const hzVerdiPct = hzTotAct > 0 ? Math.round((an.hz.verdi / hzTotAct) * 100) : 0;
  const hzMissPct = hzTotAct > 0 ? Math.round((an.hz.vermedi / hzTotAct) * 100) : 0;
  const hzIzinPct = (hzTotAct + an.hz.izin) > 0 ? Math.round((an.hz.izin / (hzTotAct + an.hz.izin)) * 100) : 0;
  const gearSvg = `<svg class="tv-hud-gear" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/></svg>`;

  const sigText = an.isWeekendFallback
    ? (bn ? `সাপ্তাহিক সারসংক্ষেপ • সর্বশেষ কার্যদিবস (${totalGrps}টি গ্রুপ)` : `WEEKEND SUMMARY • LATEST CLASS DAY (${totalGrps} GROUPS)`)
    : (an.allGroupsDone
        ? (bn ? `সকল হাজিরা সম্পন্ন • ${totalGrps}টি গ্রুপ` : `ALL ATTENDANCE COMPLETE • ${totalGrps} GROUPS`)
        : (bn ? `লাইভ সিগন্যাল • ${an.waitingGroups.length}টি গ্রুপ অপেক্ষমাণ` : `SIGNAL ACTIVE • ${an.waitingGroups.length} GROUPS PENDING`));

  const verdiCenterLbl = bn ? "সম্পন্ন" : "DONE";

  return {
    totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false,
    stinger: bn ? "লাইভ টেলিমেট্রি" : "LIVE 3D TELEMETRY",
    html: `<div class="tv-slide-wrap">
      <div class="tv-hud-head">
        <div class="tv-hud-title-box">
          ${gearSvg}
          <div>
            <div class="tv-hud-title-main">${bn ? "আজকের লাইভ সবক পরিস্থিতি" : "TODAY'S LIVE RECITATION STATUS"} <span>• ${bn ? `স্লাইড ${tvSlideIdx + 1}/${tvSlides.length || 1}` : `SLIDE ${tvSlideIdx + 1}/${tvSlides.length || 1}`}</span></div>
            <div class="tv-hud-title-sub">${bn ? "মাদ্রাসার সার্বিক অগ্রগতি • রিয়েল-টাইম ৩ডি টেলিমেট্রি" : "MADRASAH OVERVIEW • REAL-TIME 3D TELEMETRY STREAM"}</div>
          </div>
        </div>
        <div class="tv-hud-sig-pill">
          <span class="tv-hud-sig-dot"></span>
          <span>${esc(sigText)}</span>
        </div>
      </div>

      <div class="tv-hud-grid is-59">
        <div class="tv-hud-left">
          <div class="tv-hud-panel is-59 tv-stagger" style="--d:0ms;">
            <span class="tv-hud-scanline" aria-hidden="true"></span>
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">${bn ? "হিফয ও হিফয বি বিভাগ" : "HIFZ &amp; HIFZ B DEPARTMENT"} <span>• %${an.haf.pct}</span></div>
              <span class="tv-hud-panel-tag">${bn ? "টেলিমেট্রি // হিফয" : "TELEMETRY // HIFZ"}</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.haf.pct, "hudHafGrad59", "#fef08a", "#eab308", verdiCenterLbl, `${an.haf.verdi}/${hafTotAct || 0}`, false)}
              <div class="tv-hud-metrics">
                ${buildHudMetricRow59(bn ? "হিফয" : "Hifz", `${hafAV}/${hafAT} (%${hafAPct})`, hafAPct, "is-ok")}
                ${buildHudMetricRow59(bn ? "হিফয বি" : "Hifz B", `${hafBV}/${hafBT} (%${hafBPct})`, hafBPct, "is-gold")}
                ${buildHudMetricRow59(bn ? "বাকি / ছুটি" : "Pending / Leave", `${an.haf.vermedi} / ${an.haf.izin}`, Math.max(an.haf.vermedi > 0 ? 18 : 0, hafMissPct), an.haf.vermedi > 0 ? "is-bad" : "is-ok")}
              </div>
            </div>
          </div>

          <div class="tv-hud-panel is-59 tv-stagger" style="--d:120ms;">
            <span class="tv-hud-scanline" aria-hidden="true"></span>
            <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
            <div class="tv-hud-panel-bar">
              <div class="tv-hud-panel-title">${bn ? "নাযেরা (হাযিরলিক) বিভাগ" : "NAZERA (PREP) RECITATION"} <span>• %${an.hz.pct}</span></div>
              <span class="tv-hud-panel-tag">${bn ? "টেলিমেট্রি // নাযেরা" : "TELEMETRY // NAZERA"}</span>
            </div>
            <div class="tv-hud-gauge-body">
              ${buildGyro3dHtml57(an.hz.pct, "hudHzGrad59", "#a7f3d0", "#10b981", verdiCenterLbl, `${an.hz.verdi}/${hzTotAct || 0}`, true)}
              <div class="tv-hud-metrics">
                ${buildHudMetricRow59(bn ? "সম্পন্ন" : "Completed", bn ? `${an.hz.verdi} জন (%${hzVerdiPct})` : `${an.hz.verdi} Students (%${hzVerdiPct})`, hzVerdiPct, "is-ok")}
                ${buildHudMetricRow59(bn ? "বাকি" : "Pending", bn ? `${an.hz.vermedi} জন` : `${an.hz.vermedi} Students`, Math.max(an.hz.vermedi > 0 ? 20 : 0, hzMissPct), an.hz.vermedi > 0 ? "is-bad" : "is-ok")}
                ${buildHudMetricRow59(bn ? "ছুটি / অসুস্থ" : "Leave / Sick", bn ? `${an.hz.izin} জন` : `${an.hz.izin} Students`, hzIzinPct, "is-gold")}
              </div>
            </div>
          </div>
        </div>

        <div class="tv-hud-panel is-59 tv-stagger" style="--d:180ms;">
          <span class="tv-hud-scanline" aria-hidden="true"></span>
          <span class="tv-hud-brk tl"></span><span class="tv-hud-brk tr"></span><span class="tv-hud-brk bl"></span><span class="tv-hud-brk br"></span>
          <div class="tv-hud-panel-bar">
            <div class="tv-hud-panel-title">${ICONS.chart} <span>${bn ? "গ্রুপভিত্তিক হাজিরা টেলিমেট্রি" : "GROUP ATTENDANCE TELEMETRY"}</span></div>
            <span class="tv-hud-panel-tag">${bn ? `পৃষ্ঠা ${curPage + 1}/${totalPages} • ${totalGrps}টি গ্রুপ` : `PAGE ${curPage + 1}/${totalPages} • ${totalGrps} GROUPS`}</span>
          </div>
          <div class="tv-hud-grp-body">
            <div class="tv-hud-grp-list ${isDense56 ? "is-dense-56" : ""}">
              ${slice.length ? slice.map((g, idx) => {
                const stCls = g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad");
                const isLeader = leaderGroupId && g.id === leaderGroupId;
                const gPct = (g.verdi + g.vermedi) > 0 ? Math.round((g.verdi / (g.verdi + g.vermedi)) * 100) : 0;
                const pillTxt = g.waiting
                  ? (bn ? "⏳ হাজিরা অপেক্ষমাণ" : "⏳ AWAITING ATTENDANCE")
                  : (g.vermedi === 0
                      ? (bn ? "✅ শতভাগ সম্পন্ন • %100" : "✅ 100% COMPLETE • ZERO MISS")
                      : (bn ? `⚠️ ${g.vermedi} জন বাকি • %${gPct}` : `⚠️ ${g.vermedi} PENDING • %${gPct}`));
                return `<div class="tv-hud-grp-mod is-59 ${stCls} ${isLeader ? "is-leader" : ""} tv-stagger-left" style="--d:${idx * 85}ms;">
                  <div class="tv-hud-gm-top">
                    <div class="tv-hud-gm-name">
                      <span>${esc(g.title)}</span>
                      <span class="tv-hud-gm-nevi">${esc(trNevi87(g.neviLabel, lang))}</span>
                      ${isLeader ? `<span class="tv-hud-leader-badge">${bn ? "🏆 শীর্ষ" : "🏆 LEADER"}</span>` : ""}
                    </div>
                    <span class="tv-hud-gm-pill ${stCls}">${pillTxt}</span>
                  </div>
                  <div class="tv-hud-gm-bot">
                    ${buildLedBarHtml56(g)}
                    <div class="tv-hud-radar-wrap ${stCls}">
                      <span class="tv-hud-radar-pulse"></span>
                      <img src="tv-assets/tv-hud-radar-3d.png?v=59" alt="" class="tv-hud-radar-3d ${stCls}" />
                    </div>
                    <div class="tv-hud-gm-count"><strong>${g.verdi}/${g.total}</strong><span>${bn ? "ছাত্র" : "STUDENTS"}</span></div>
                  </div>
                </div>`;
              }).join("") : `<div class="tv-center-state"><div class="tv-center-title">${bn ? "ছুটির দিন" : "Holiday / Rest Day"}</div><div class="tv-center-desc">${bn ? "নতুন কার্যদিবস শুরু হলে গ্রুপ টেলিমেট্রি চালু হবে।" : "Live group telemetry will resume on the next class day."}</div></div>`}
            </div>
            <div class="tv-hud-foot-strip">
              <span>${restFooter.length
                ? restFooter.map(g => `${esc(g.title)}: <strong>${g.waiting ? (bn ? "অপেক্ষমাণ" : "Pending") : `${g.verdi}/${g.total}`}</strong>`).join(" &nbsp;•&nbsp; ")
                : (bn ? "⚡ রিয়েল-টাইম আপডেট সক্রিয় • উস্তাযগণ হাজিরা দিলেই তাৎক্ষণিক আপডেট হয়" : "⚡ Live Realtime Telemetry Active • Updates the moment teachers submit attendance")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 2) SLIDE 2: EARLY BIRDS (`morning` & `morning_top5`)
buildMorning3dSlotHtml58 = function (rank, st, isNew) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const isFirst = rank === 1;
  const rankTitle = rank === 1
    ? (bn ? "১ম অগ্রগামী" : "1ST EARLY BIRD")
    : (rank === 2 ? (bn ? "২য় অগ্রগামী" : "2ND EARLY BIRD") : (bn ? "৩য় অগ্রগামী" : "3RD EARLY BIRD"));
  return `<div class="tv-mp-trophy-stage-59 is-rank-${rank} ${isNew ? "is-live-enter" : ""}" data-morn-rank="${rank}" data-morn-id="${esc(st.id)}">
    ${isFirst ? `<div class="tv-mp-dawn-rays-59" aria-hidden="true"></div>` : ""}
    <div class="tv-mp-emblem-head">
      ${isFirst ? `<img src="tv-assets/tv-3d-crown-flame.png?v=59" alt="" class="tv-mp-crown-59" />` : ""}
      <div class="tv-mp-ring-59 is-rank-${rank}">
        <div class="tv-mp-av-59">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
        ${isFirst ? `<img src="tv-assets/tv-frame-gold.png?v=59" alt="" class="tv-mp-wreath-59" />` : `<span class="tv-mp-metal-ring-59"></span>`}
        <img src="${getMorningMedalAsset58(rank)}" alt="" class="tv-mp-medal-pin-59" />
      </div>
    </div>
    <div class="tv-mp-plaque-59 is-rank-${rank}">
      <div class="tv-mp-sheen" aria-hidden="true"></div>
      <div class="tv-mp-rank-tag-59">${rankTitle}</div>
      <div class="tv-mp-name-59">${esc(st.name)}</div>
      <div class="tv-mp-sub-row-59">
        <span class="tv-mp-grp-59">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</span>
        <span class="tv-mp-time-59">${SVG_ICO_54.clock}<span>${esc(st.timeStr)}</span></span>
      </div>
    </div>
    <div class="tv-mp-pedestal-base-59">
      <img src="${getMorningPedestalAsset58(rank)}" alt="" class="tv-mp-pedestal-59" />
    </div>
  </div>`;
};

renderMorningSlide50 = function (an, subPage) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  const top3 = list.slice(0, 3);
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));
  const curPage = subPage % totalPages;
  const restSlice = rest.slice(curPage * 6, (curPage + 1) * 6);
  const gridCls = restSlice.length <= 3
    ? `is-single-row ${restSlice.length <= 2 ? "is-count-12" : ""}`
    : "is-two-rows";
  const orderedTop = [];
  if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
  if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
  if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });

  tvRenderedMorningIds55 = new Set(list.map(x => x.id));
  tvRenderedMorningTop55 = top3.map(x => x.id);
  tvRenderedMorningCount55 = list.length;

  const pillTxt = bn
    ? `${list.length} জন সম্পন্ন${totalPages > 1 ? ` • পৃষ্ঠা ${curPage + 1}/${totalPages}` : " • লাইভ ক্রম"}`
    : `${list.length} Completed${totalPages > 1 ? ` • Page ${curPage + 1}/${totalPages}` : " • Live Ranking"}`;

  const fastTxt = ms.fastestGroup
    ? (bn
        ? `⚡ আজকের দ্রুততম গ্রুপ: ${esc(ms.fastestGroup.title)} • ${esc(trFastestTime87(ms.fastestGroup.time, lang))}`
        : `⚡ FASTEST GROUP TODAY: ${esc(ms.fastestGroup.title)} • ${esc(trFastestTime87(ms.fastestGroup.time, lang))}`)
    : "";

  return {
    totalPages, durMs: 12000, slideMode: "morning", confetti: false, redzone: false,
    stinger: bn ? "ভোরের অগ্রগামী" : "EARLY BIRDS",
    html: `<div class="tv-slide-wrap"><div id="tvMorningStageRoot" class="tv-morning-stage is-3d-58">
      <div class="tv-slide-head tv-morning-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">${SVG_ICO_54.dawn}</span><span>${bn ? "ভোরের অগ্রগামী • সর্বপ্রথম সবকদাতা" : "EARLY BIRDS • FIRST RECITATIONS TODAY"}</span></div>
        <span id="tvMorningPill" class="tv-slide-pill">${esc(pillTxt)}</span>
      </div>
      <div id="tvMorningFastestBanner" class="tv-fastest-banner ${ms.fastestGroup ? "" : "hidden"}">${fastTxt}</div>
      ${list.length ? `
        <div id="tvMorningPodium" class="tv-morning-podium is-3d-58">${orderedTop.map(({ rank, st }) => buildMorning3dSlotHtml58(rank, st, false)).join("")}</div>
        <div id="tvMorningGrid" class="tv-morning-grid ${gridCls} ${restSlice.length ? "" : "hidden"}">${restSlice.map((st, idx) => buildMorningGridRowHtml55(curPage * 6 + idx + 4, st, false)).join("")}</div>
      ` : `<div class="tv-center-state"><div class="tv-center-title">${bn ? "🌅 শুভ সকাল • আজকের প্রথম সবকদাতাদের অপেক্ষায়!" : "🌅 Good Morning • Waiting for Today's First Recitations!"}</div><div class="tv-center-desc">${bn ? "সর্বপ্রথম সবক প্রদানকারী ছাত্ররা তাৎক্ষণিকভাবে স্বর্ণ, রৌপ্য ও ব্রোঞ্জ পডিয়ামে স্থান পাবে।" : "Students who complete their recitation earliest will appear live on the 3D gold, silver, and bronze podium."}</div></div>`}
    </div></div>`
  };
};

const _origPatchMorn87 = patchMorningStageInPlace55;
patchMorningStageInPlace55 = function (an) {
  _origPatchMorn87(an);
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const ms = computeMorningAndStreaks50(an);
  const list = ms.earlyList;
  const rest = list.slice(3);
  const totalPages = Math.max(1, Math.ceil(rest.length / 6));
  const targetPage = tvSubPage % totalPages;
  if ($("tvMorningPill")) {
    $("tvMorningPill").textContent = bn
      ? `${list.length} জন সম্পন্ন${totalPages > 1 ? ` • পৃষ্ঠা ${targetPage + 1}/${totalPages}` : " • লাইভ ক্রম"}`
      : `${list.length} Completed${totalPages > 1 ? ` • Page ${targetPage + 1}/${totalPages}` : " • Live Ranking"}`;
  }
  if ($("tvMorningFastestBanner") && ms.fastestGroup) {
    $("tvMorningFastestBanner").textContent = bn
      ? `⚡ আজকের দ্রুততম গ্রুপ: ${ms.fastestGroup.title} • ${trFastestTime87(ms.fastestGroup.time, lang)}`
      : `⚡ FASTEST GROUP TODAY: ${ms.fastestGroup.title} • ${trFastestTime87(ms.fastestGroup.time, lang)}`;
  }
};

// Localize `morning_top5` (`renderMorningTop5Slide86`)
renderMorningTop5Slide86 = function (an) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const ms = computeMorningAndStreaks50(an);
  const top5 = (ms.earlyList || []).slice(0, 5);
  if (top5.length < 5) return renderMorningSlide50(an, 0);

  const firstTime = top5[0] ? top5[0].timeStr : "--:--";
  const ordEn = ["1st", "2nd", "3rd", "4th", "5th"];
  const ordBn = ["১ম", "২য়", "৩য়", "৪র্থ", "৫ম"];

  const cardsHtml = top5.map((st, idx) => {
    const rank = idx + 1;
    const normPhoto = resolveLiveStudentPhoto82(st.id, st.photoUrl);
    const heroPhoto = resolveMorningTop5HeroUrl86(st.id);
    const rankTimeTxt = `${bn ? ordBn[idx] : ordEn[idx]} • ${st.timeStr}`;
    const frontKicker = rank === 1
      ? (bn ? "👑 ১ম স্থান" : "👑 RANK #1")
      : (rank === 2
          ? (bn ? "🥈 ২য় স্থান" : "🥈 RANK #2")
          : (rank === 3 ? (bn ? "🥉 ৩য় স্থান" : "🥉 RANK #3") : (bn ? `⚡ ${ordBn[idx]} স্থান` : `⚡ RANK #${rank}`)));

    const frontAvatarHtml = normPhoto
      ? `<img src="${esc(normPhoto)}" alt="${esc(st.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="mtop86-norm-initials" style="display:none;">${esc(getInitials(st.name))}</span>`
      : `<span class="mtop86-norm-initials">${esc(getInitials(st.name))}</span>`;

    const backMediaHtml = heroPhoto
      ? `<img src="${esc(heroPhoto)}" alt="${esc(st.name)}" class="mtop86-hero-img" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="hs76-crest-fallback is-gold" style="display:none;"><div class="hs76-crest-aura"></div><div class="hs76-crest-medallion"><span>${esc(getInitials(st.name))}</span></div></div>`
      : (normPhoto
          ? `<img src="${esc(normPhoto)}" alt="${esc(st.name)}" class="mtop86-hero-img" />`
          : `<div class="hs76-crest-fallback is-gold"><div class="hs76-crest-aura"></div><div class="hs76-crest-medallion"><span>${esc(getInitials(st.name))}</span></div></div>`);

    const infoHtml = `
      <div class="mtop86-info">
        <div class="mtop86-rank-pill">${esc(rankTimeTxt)}</div>
        <div class="mtop86-name">${esc(st.name)}</div>
        <div class="mtop86-grp">${esc(st.groupTitle)}</div>
      </div>`;

    return `<div class="mtop86-slot is-r${rank}" data-mtop86-slot="${idx}">
      ${rank === 1 ? `<div class="mtop86-crown" aria-hidden="true">👑</div>` : ""}
      <div class="mtop86-card" data-mtop86-card="${idx}">
        <div class="mtop86-topbar"></div>
        <div class="mtop86-face is-front">
          <div class="mtop86-front-kicker">${esc(frontKicker)}</div>
          <div class="mtop86-norm-ring">
            <div class="mtop86-norm-inner">${frontAvatarHtml}</div>
          </div>
          ${infoHtml}
        </div>
        <div class="mtop86-face is-back">
          <div class="mtop86-hero-media">${backMediaHtml}</div>
          <div class="mtop86-scrim"></div>
          ${infoHtml}
        </div>
      </div>
    </div>`;
  }).join("");

  return {
    totalPages: 1,
    durMs: 20000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    stinger: bn ? "দ্রুততম শীর্ষ ৫" : "TOP 5 EARLY BIRDS",
    html: `<div class="tv-slide-wrap mtop86-stage-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title">
          <span class="tv-title-ico">⚡</span>
          <span>${bn ? "ভোরের অগ্রগামী • দ্রুততম শীর্ষ ৫" : "EARLY BIRDS • TOP 5 FASTEST HEROES"}</span>
        </div>
        <span class="tv-slide-pill">${bn ? `⚡ শীর্ষ ৫ পূর্ণ • ১ম সবক: ${esc(firstTime)} • মোট ${ms.earlyList.length} জন` : `⚡ Top 5 Complete • 1st Entry: ${esc(firstTime)} • Total ${ms.earlyList.length} Done`}</span>
      </div>
      <div id="tvMorningTop5Row86" class="mtop86-row">
        ${cardsHtml}
      </div>
    </div>`
  };
};

// 3) SLIDE 3: WEEKLY PROGRESS ARENA (`renderWeeklyArenaSlide56`)
// Note: ZERO `filter:drop-shadow` in SVG so TV Bro stays 100% GPU safe!
buildDuelArcSvg56 = function (pct, gradId, c1, c2, lbl, isPrev) {
  const R = 74;
  const circ = 2 * Math.PI * R;
  const arcLen = circ * (240 / 360);
  const fillLen = arcLen * (Math.max(0, Math.min(100, Number(pct) || 0)) / 100);
  return `<div class="tv-arc-col ${isPrev ? "is-prev" : ""}">
    <svg class="tv-arc-svg" viewBox="0 0 184 166">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <circle cx="92" cy="94" r="${R}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${arcLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(150 92 94)" />
      <circle cx="92" cy="94" r="${R}" fill="none" stroke="url(#${gradId})" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${fillLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(150 92 94)" />
    </svg>
    <div class="tv-arc-center">
      <span class="tv-arc-lbl">${esc(lbl)}</span>
      <span class="tv-arc-val">%${pct}</span>
    </div>
  </div>`;
};

renderWeeklyArenaSlide56 = function (an) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const ar = computeWeeklyArena56(an);
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isUp = ar.totalDelta >= 0;
  const monSatNames = bn
    ? ["সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"]
    : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const scoreTxt = ar.hasPrev
    ? (ar.totalDelta > 0
        ? (bn ? `+${ar.totalDelta}% এগিয়ে` : `+${ar.totalDelta}% AHEAD`)
        : (ar.totalDelta < 0
            ? (bn ? `${ar.totalDelta}% পিছিয়ে` : `${ar.totalDelta}% BEHIND`)
            : (bn ? "গত সপ্তাহের সমান" : "TIED WITH LAST WEEK")))
    : (bn ? `এই সপ্তাহের গড় %${ar.curAvg}` : `THIS WEEK AVG %${ar.curAvg}`);

  const ticksHtml = `<div class="tv-cyl-ticks" aria-hidden="true">
    <div class="tv-cyl-tick is-major"><span>100</span></div>
    <div class="tv-cyl-tick"><span>75</span></div>
    <div class="tv-cyl-tick is-major"><span>50</span></div>
    <div class="tv-cyl-tick"><span>25</span></div>
  </div>`;

  const bestDayName = ar.bestDay ? (monSatNames[ar.bestDay.idx] || ar.bestDay.name) : "";

  return {
    totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "normal", confetti: false, redzone: false,
    stinger: bn ? "সাপ্তাহিক অগ্রগতি এরিনা" : "WEEKLY PROGRESS ARENA",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.bolt}</span><span>${bn ? "সাপ্তাহিক অগ্রগতি এরিনা • এই সপ্তাহ বনাম গত সপ্তাহ" : "WEEKLY PROGRESS ARENA • THIS WEEK vs LAST WEEK"}</span></div>
        <span class="tv-arena-head-pill ${!isUp ? "is-down" : ""}">⚡ ${bn ? "সাপ্তাহিক স্কোর" : "WEEKLY SCORE"}: ${esc(scoreTxt)}</span>
      </div>

      <div class="tv-arena-layout is-58">
        <div class="tv-arena-days">
          ${ar.days.map((d, di) => {
            const isBest = ar.bestDay && ar.bestDay.idx === d.idx;
            const isDownDay = d.diff !== null && d.diff < 0;
            const litSegs = d.cPct !== null ? Math.max(1, Math.round((d.cPct / 100) * 12)) : 0;
            const segs = Array.from({ length: 12 }, (_, si) => {
              const on = si < litSegs;
              return `<span class="tv-cyl-disc ${on ? "is-on" : ""} ${on && isDownDay && !isBest ? "is-down-disc" : ""}" style="--sd:${(di * 60 + si * 36)}ms;"></span>`;
            }).join("");
            const vsCls = d.diff === null ? "is-flat" : (d.diff > 0 ? "is-up" : (d.diff < 0 ? "is-down" : "is-flat"));
            const diffTxt = d.isFuture
              ? (bn ? "অপেক্ষমাণ" : "Upcoming")
              : (d.diff === null
                  ? (d.cPct !== null ? (bn ? "নতুন রেকর্ড" : "First Log") : "—")
                  : (d.diff > 0 ? `▲ +${d.diff}%` : (d.diff < 0 ? `▼ ${d.diff}%` : "• 0%")));
            const dayLbl = monSatNames[d.idx] || d.name;
            return `<div class="tv-day-duel-card is-58 ${isBest ? "is-best-day" : ""} ${d.isFuture ? "is-future" : ""} tv-stagger" style="--d:${di * 70}ms;">
              ${isBest ? `<div class="tv-best-day-beam" aria-hidden="true"></div>` : ""}
              <div class="tv-day-lbl">${esc(dayLbl)}</div>
              <div class="tv-cyl-wrap">
                ${isBest ? `<img src="tv-assets/tv-3d-crown-flame.png?v=58" alt="" class="tv-3d-crown-img" />` : ""}
                <div class="tv-cyl-cap is-top"></div>
                <div class="tv-cyl-glass">${segs}</div>
                <div class="tv-cyl-cap is-bot"></div>
                ${ticksHtml}
              </div>
              ${isBest ? `<span class="tv-best-day-pill-in">${bn ? "🔥 সেরা দিন" : "🔥 BEST DAY"}</span>` : ""}
              <div class="tv-day-pct">${d.cPct !== null ? `%${d.cPct}` : "—"}</div>
              <div class="tv-day-vs-pill ${vsCls}">
                <span class="tv-day-vs-prev">${d.pPct !== null ? (bn ? `গত %${d.pPct}` : `Prev %${d.pPct}`) : (bn ? "গত —" : "Prev —")}</span>
                <span class="tv-day-vs-diff">${diffTxt}</span>
              </div>
            </div>`;
          }).join("")}
        </div>

        <div class="tv-arena-side">
          <div class="tv-duel-board tv-stagger" style="--d:160ms;">
            <div class="tv-duel-kicker">${bn ? "তুলনামূলক স্কোরবোর্ড" : "DUEL SCOREBOARD"}</div>
            <div class="tv-duel-arcs">
              ${buildDuelArcSvg56(ar.curAvg, "duelCur58", "#a7f3d0", "#10b981", bn ? "এই সপ্তাহ" : "THIS WEEK", false)}
              <div class="tv-vs-wrap-60"><span class="tv-vs-aura-60"></span><img src="tv-assets/tv-3d-vs-shield.png?v=60" alt="VS" class="tv-3d-vs-img is-60" /></div>
              ${buildDuelArcSvg56(ar.prevAvg, "duelPrev58", "#fed7aa", "#f97316", bn ? "গত সপ্তাহ" : "LAST WEEK", true)}
            </div>
            <div class="tv-duel-delta-hex is-60 ${!isUp ? "is-down" : ""}">${ar.totalDelta >= 0 ? "▲" : "▼"} ${esc(scoreTxt)}</div>
          </div>

          <div class="tv-arena-kpi tv-stagger" style="--d:240ms;">
            <div class="tv-arena-kpi-ico is-3d is-flame-live-60"><img src="tv-assets/tv-3d-flame-ico.png?v=60" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">${bn ? "সপ্তাহের সেরা দিন" : "BEST DAY OF THE WEEK"}</div>
              <div class="tv-arena-kpi-big">${ar.bestDay ? `${esc(bestDayName)} (%${ar.bestDay.cPct})` : (bn ? "প্রস্তুত হচ্ছে" : "Preparing")}</div>
              <div class="tv-arena-kpi-sub">${ar.bestDay ? (bn ? `${ar.bestDay.cVerdi}/${ar.bestDay.cTot} জন সবক সম্পন্ন করেছে` : `${ar.bestDay.cVerdi}/${ar.bestDay.cTot} Students Completed`) : (bn ? "এই সপ্তাহের তথ্য সংগৃহীত হচ্ছে" : "Collecting weekly attendance")}</div>
            </div>
          </div>

          <div class="tv-arena-kpi is-rise tv-stagger" style="--d:320ms;">
            <div class="tv-arena-kpi-ico is-3d is-rocket-live-60"><span class="tv-rocket-exhaust-60"></span><img src="tv-assets/tv-3d-rocket-ico.png?v=60" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-arena-kpi-kicker">${bn ? "সবচেয়ে উন্নতিশীল গ্রুপ" : "MOST IMPROVED GROUP"}</div>
              <div class="tv-arena-kpi-big">${ar.topRiser ? `${esc(ar.topRiser.title)} (${ar.topRiser.delta >= 0 ? "+" : ""}${ar.topRiser.delta}%)` : (bn ? "প্রস্তুত হচ্ছে" : "Preparing")}</div>
              <div class="tv-arena-kpi-sub">${ar.topRiser ? `%${ar.topRiser.pp} → %${ar.topRiser.cp} • ${esc(trNevi87(ar.topRiser.neviLabel, lang))}` : (bn ? "গ্রুপ তুলনা অপেক্ষমাণ" : "Awaiting group comparison")}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 4) SLIDE 4: MONTHLY RECAP (`renderMonthlyRecapSlide56`)
buildSifirTrioHtml56 = function (list, offset, styleOverride) {
  const bn = isBn87();
  if (!list.length) {
    return `<div style="font-size:24px;font-weight:800;color:#94a3b8;">${bn ? "শতভাগ উপস্থিতির তালিকা প্রস্তুত হচ্ছে..." : "Preparing zero-miss stars list..."}</div>`;
  }
  const effStyle = styleOverride || resolveEffectiveMonthlyStarStyle60(tvMonthlyStarTick56 || 0);
  const n = list.length;
  const pick = [];
  for (let i = 0; i < Math.min(3, n); i++) {
    const absIdx = (offset + i) % n;
    pick.push({ rank: absIdx + 1, st: list[absIdx] });
  }
  const visual = pick.length === 3 ? [pick[1], pick[0], pick[2]] : pick;
  const dayUnit = bn ? "দিন" : "Days";

  return visual.map((item, vi) => {
    const isCenter = (pick.length === 3 && vi === 1) || (pick.length === 1);
    const tierCls = isCenter ? "is-center is-tier-1" : (vi === 0 ? "is-tier-2" : "is-tier-3");
    const wreathAsset = isCenter
      ? "tv-assets/tv-frame-gold.png?v=60"
      : (vi === 0 ? "tv-assets/tv-frame-silver.png?v=60" : "tv-assets/tv-frame-bronze.png?v=60");
    const podAsset = isCenter
      ? "tv-assets/tv-3d-podium-gold.png?v=60"
      : (vi === 0 ? "tv-assets/tv-3d-podium-silver.png?v=60" : "tv-assets/tv-3d-podium-bronze.png?v=60");

    if (effStyle === "podium") {
      return `<div class="tv-m-star-item is-60 is-style-podium ${tierCls}" style="--popd:${vi * 90}ms;">
        ${isCenter ? `<img src="tv-assets/tv-3d-crown-flame.png?v=60" alt="" class="tv-m-star-crown-60" />` : ""}
        <div class="tv-m-star-wreath is-60-pod">
          <div class="tv-m-star-av">
            ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="font-size:${isCenter ? 42 : 34}px;">${esc(getInitials(item.st.name))}</div>`}
          </div>
          <img src="${wreathAsset}" alt="" class="tv-gold-frame-img" />
          <span class="tv-m-star-rk">#${item.rank}</span>
        </div>
        <div class="tv-m-pod60-plaque">
          <div class="tv-m-star-nm">${esc(item.st.name)}</div>
          <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} ${dayUnit}</div>
        </div>
        <div class="tv-m-pod60-base-wrap">
          <span class="tv-m-pod60-shadow"></span>
          <img src="${podAsset}" alt="" class="tv-m-pod60-img" />
        </div>
      </div>`;
    }

    return `<div class="tv-m-star-item is-60 is-style-spotlight ${tierCls}" style="--popd:${vi * 90}ms;">
      ${isCenter ? `<img src="tv-assets/tv-3d-crown-flame.png?v=60" alt="" class="tv-m-star-crown-60" />` : ""}
      <div class="tv-m-star-wreath is-60-spot">
        <span class="tv-m-spot-aura"></span>
        <div class="tv-m-star-av">
          ${item.st.photoUrl ? `<img src="${esc(item.st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="font-size:${isCenter ? 46 : 36}px;">${esc(getInitials(item.st.name))}</div>`}
        </div>
        <img src="${wreathAsset}" alt="" class="tv-gold-frame-img" />
        <span class="tv-m-star-rk">#${item.rank}</span>
      </div>
      <div class="tv-m-star-nm">${esc(item.st.name)}</div>
      <div class="tv-m-star-meta">${esc(item.st.groupTitle)} • ${item.st.v} ${dayUnit}</div>
      <div class="tv-m-spot-floor" aria-hidden="true"></div>
    </div>`;
  }).join("");
};

startMonthlySifirRotation56 = function () {
  clearInterval(tvMonthlyStarTimer56);
  if (!tvLastMonthlySifir56 || !tvLastMonthlySifir56.length || tvPaused) return;
  const n = tvLastMonthlySifir56.length;
  const shouldRotate = n > 3 || tvConfig.monthlyStarStyle === "auto";
  if (!shouldRotate) return;
  tvMonthlyStarTick56 = 0;
  tvMonthlyStarTimer56 = setInterval(() => {
    const box = $("tvMonthlySifirTrio");
    const cnt = $("tvMonthlySifirPage");
    if (!box) { clearInterval(tvMonthlyStarTimer56); return; }
    const bn = isBn87();
    const pages = Math.max(1, Math.ceil(n / 3));
    tvMonthlyStarTick56++;
    const pageIdx = tvMonthlyStarTick56 % pages;
    const offset = pageIdx * 3;
    const effStyle = resolveEffectiveMonthlyStarStyle60(tvMonthlyStarTick56);
    box.classList.add("is-fading");
    setTimeout(() => {
      if ($("tvMonthlySifirTrio")) {
        $("tvMonthlySifirTrio").setAttribute("data-mstar-style", effStyle);
        $("tvMonthlySifirTrio").innerHTML = buildSifirTrioHtml56(tvLastMonthlySifir56, offset, effStyle);
        $("tvMonthlySifirTrio").classList.remove("is-fading");
      }
      if (cnt) {
        const styleTag = tvConfig.monthlyStarStyle === "auto"
          ? (effStyle === "podium" ? (bn ? " • 🏛️ পডিয়াম" : " • 🏛️ Podium") : (bn ? " • ✨ মঞ্চ" : " • ✨ Stage"))
          : "";
        cnt.innerHTML = `${n} ${bn ? "জন • শতভাগ উপস্থিতি" : "Students • Zero-Miss"}${pages > 1 ? ` (${pageIdx + 1}/${pages})` : ""}${styleTag}${buildMonthlyDotsHtml57(pageIdx, pages)}`;
      }
    }, 240);
  }, 5000);
};

renderMonthlyRecapSlide56 = function (an) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const mr = computeMonthlyRecap56(an);
  tvLastMonthlySifir56 = mr.sifirList;
  const nSifir = mr.sifirList.length;
  const pages = Math.max(1, Math.ceil(nSifir / 3));
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const durMs = nSifir > 3 ? Math.max(baseDur, Math.min(35000, pages * 5000)) : Math.max(baseDur, 18000);
  const topStudent = mr.sifirList[0] || null;
  const effStyle = resolveEffectiveMonthlyStarStyle60(0);
  const champPct = mr.champGroup ? mr.champGroup.pct : 0;
  const locMonth = trMonthNameUpper87(mr.pmName, lang);

  return {
    totalPages: 1, durMs, slideMode: "stars", confetti: true, redzone: false,
    stinger: bn ? "মাসিক গালা সম্মাননা" : "MONTHLY GALA RECAP",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico">🏆</span><span>${bn ? `মাসিক সারসংক্ষেপ • ${esc(locMonth)} মাসের রেকর্ড` : `MONTHLY RECAP • ${esc(locMonth)} RECORDS`}</span></div>
        <span class="tv-slide-pill">${bn ? "🗓️ মাসের প্রথম ৭ দিন • বিশেষ সম্মাননা" : "🗓️ First 7 Days of Month • Special Gala"}</span>
      </div>

      <div class="tv-month-grid is-59 is-60">
        <div class="tv-m-card tv-m-hero is-59 is-60 tv-stagger" style="--d:0ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div class="tv-m-spot-beam" aria-hidden="true"></div>
          <div class="tv-m-hero-head">
            <div class="tv-m-kicker">${bn ? "🏆 মাসের সেরা চ্যাম্পিয়ন গ্রুপ" : "🏆 CHAMPION GROUP OF THE MONTH"}</div>
            <div class="tv-m-grp-big">${mr.champGroup ? esc(mr.champGroup.title) : (bn ? "প্রস্তুত হচ্ছে" : "Preparing")}</div>
          </div>
          <div class="tv-m-trophy-stage-59 is-60">
            <div class="tv-m-rays"></div>
            <div class="tv-m-holo-ring is-60"></div>
            <span class="tv-m-sparkle s1">✦</span><span class="tv-m-sparkle s2">✧</span><span class="tv-m-sparkle s3">✦</span>
            <img src="tv-assets/tv-3d-trophy-podium.png?v=60" alt="" class="tv-m-trophy-img is-59 is-60" />
            <div class="tv-m-trophy-shadow-60" aria-hidden="true"></div>
            <img src="tv-assets/tv-3d-podium-gold.png?v=60" alt="" class="tv-m-trophy-base-59 is-60" />
          </div>
          <div class="tv-m-hero-stats">
            <div class="tv-m-pct-big" data-countup-num="${champPct}" data-countup-prefix="%" data-countup-dec="0">%${champPct}</div>
            <div class="tv-m-delta-pill">${mr.champGroup ? (mr.champGroup.delta >= 0 ? (bn ? `+${mr.champGroup.delta}% প্রবৃদ্ধি` : `+${mr.champGroup.delta}% Growth`) : (bn ? `${mr.champGroup.delta}% পরিবর্তন` : `${mr.champGroup.delta}% Change`)) : (bn ? "মাসিক চ্যাম্পিয়ন" : "Monthly Champion")}</div>
            <div class="tv-m-hero-foot">${mr.champGroup ? (bn ? `${mr.champGroup.activeDays} কার্যদিবস • উস্তায: ${esc(mr.champGroup.leader)}` : `${mr.champGroup.activeDays} Active Days • Ustadz: ${esc(mr.champGroup.leader)}`) : (bn ? "মাস শেষে স্বয়ংক্রিয়ভাবে হিসাব হয়" : "Calculated automatically at month end")}</div>
          </div>
        </div>

        <div class="tv-m-card tv-m-sifir is-59 is-60 tv-stagger" style="--d:110ms;">
          <div class="tv-m-spot-beam" aria-hidden="true"></div>
          <div class="tv-m-sifir-head-60">
            <div class="tv-m-kicker">${bn ? "🌟 মাসের শতভাগ উপস্থিত তারকা" : "🌟 MONTHLY ZERO-MISS STARS"}</div>
            <div class="tv-m-sub">${bn ? "পুরো মাসে একদিনও সবক কাজা করেনি (০ বাকি)" : "Zero Missed Recitations All Month"}</div>
          </div>
          <div id="tvMonthlySifirTrio" class="tv-m-sifir-trio is-59 is-60" data-mstar-style="${effStyle}">${buildSifirTrioHtml56(mr.sifirList, 0, effStyle)}</div>
          <span id="tvMonthlySifirPage" class="tv-m-sifir-pill">${nSifir} ${bn ? "জন • শতভাগ উপস্থিতি" : "Students • Zero-Miss"}${pages > 1 ? ` (1/${pages})` : ""}${buildMonthlyDotsHtml57(0, pages)}</span>
        </div>

        <div class="tv-m-card tv-m-total is-59 is-60 tv-stagger" style="--d:190ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div>
            <div class="tv-m-kicker">${bn ? "📖 মাসিক মোট সম্পন্ন সবক" : "📖 TOTAL MONTHLY RECITATIONS"}</div>
            <div class="tv-m-sub">${bn ? "পুরো মাসে রেকর্ডকৃত মোট সবক" : "Completed Recitations Logged All Month"}</div>
          </div>
          <div class="tv-m-book-wrap is-59 is-60">
            <div class="tv-m-book-orbit-outer"><i class="tv-orbit-dot"></i></div>
            <div class="tv-m-book-orbit-inner"><i class="tv-orbit-dot"></i></div>
            <div class="tv-m-book-glow"></div>
            <img src="tv-assets/tv-3d-book-emblem.png?v=60" alt="" class="tv-m-book-img is-59 is-60" />
          </div>
          <div class="tv-m-giant-num is-59 is-60" data-countup-num="${mr.totalVerdi}" data-countup-prefix="" data-countup-dec="0" data-countup-locale="1">${mr.totalVerdi.toLocaleString("en-US")}</div>
          <div class="tv-m-total-bar-59"><i style="width:${Math.max(12, Math.min(100, mr.overallPct))}%;"></i></div>
          <div class="tv-m-sub-pills">
            <span class="tv-m-sub-pill">%${mr.overallPct} ${bn ? "সার্বিক সাফল্য" : "Overall Success"}</span>
            <span class="tv-m-sub-pill is-gold">${mr.totalActiveDays} ${bn ? "কার্যদিবস" : "Class Days"}</span>
          </div>
        </div>

        <div class="tv-m-card tv-m-bottom is-59 is-60 tv-stagger" style="--d:270ms;">
          <div class="tv-mp-sheen" aria-hidden="true"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d is-medal-live-60"><img src="tv-assets/tv-3d-sun-medal.png?v=60" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">${bn ? "মাসের সেরা নিয়মিত ছাত্র" : "TOP CONSISTENCY CHAMPION"}</div>
              <div class="tv-m-bot-val">${topStudent ? esc(topStudent.name) : (bn ? "প্রস্তুত হচ্ছে" : "Preparing")}</div>
              <div class="tv-m-bot-sub">${topStudent ? (bn ? `${esc(topStudent.groupTitle)} • টানা ${topStudent.v} দিন (%100)` : `${esc(topStudent.groupTitle)} • ${topStudent.v} Days Unbroken (100%)`) : (bn ? "০ বাকি • ৮০%+ উপস্থিতি" : "0 Missed • 80%+ Attendance")}</div>
            </div>
          </div>
          <div class="tv-m-bot-div"></div>
          <div class="tv-m-bot-half">
            <div class="tv-m-bot-ico is-3d is-rocket-live-60"><span class="tv-rocket-exhaust-60"></span><img src="tv-assets/tv-3d-rocket-ico.png?v=60" alt="" /></div>
            <div style="min-width:0;">
              <div class="tv-m-bot-kicker">${bn ? "সবচেয়ে উন্নতিশীল গ্রুপ" : "MOST IMPROVED GROUP"}</div>
              <div class="tv-m-bot-val">${mr.riserGroup ? `${esc(mr.riserGroup.title)} (${mr.riserGroup.delta >= 0 ? "+" : ""}${mr.riserGroup.delta}%)` : (bn ? "প্রস্তুত হচ্ছে" : "Preparing")}</div>
              <div class="tv-m-bot-sub">${mr.riserGroup ? `%${mr.riserGroup.p2Pct} → %${mr.riserGroup.pct} • ${esc(trNevi87(mr.riserGroup.neviLabel, lang))}` : (bn ? "মাসিক অগ্রগতির তুলনা" : "Month-over-month progress")}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 5) SLIDE 5: 3D WEEKLY GROUP RACE (`renderRaceSlide3d59`)
renderRaceSlide3d59 = function (an) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const mode = tvActiveRaceMode;
  const rDict = RACE_META_87[lang] || RACE_META_87.en;
  const rm = rDict[mode] || rDict.f1;
  const racers = an.raceStandings.slice(0, 6);
  tvLastRaceList = racers;
  const leaderPct = racers[0] ? racers[0].pct : 0;
  const gap = racers.length > 1 ? Math.max(0, racers[0].pct - racers[1].pct) : 0;
  const isTrain = mode === "train";

  return {
    totalPages: 1, durMs: Math.max(baseDur, 18000), slideMode: "race", raceMode: mode, confetti: false, redzone: false, stinger: rm.stinger,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.flag}</span><span>${esc(rm.title)}</span></div>
        <span class="tv-slide-pill">${esc(an.weekRange)} • ${bn ? "শুধু সবক সম্পন্নকারীরাই পাইলট!" : "Only Completed Students Ride as Pilots!"}</span>
      </div>
      <div class="tv-race-layout is-59">
        <div class="tv-track-panel is-59 mode-${mode}">
          <div class="tv-track-floodlights" aria-hidden="true"></div>
          <div class="tv-kerb-track tv-kerb-top"><div class="tv-kerb-strip"></div></div>
          <div class="tv-kerb-track tv-kerb-bot"><div class="tv-kerb-strip"></div></div>
          <div class="tv-start-gantry is-59">
            <span class="tv-start-bulb"></span><span class="tv-start-bulb"></span><span class="tv-start-bulb"></span>
            <span class="tv-start-label">${bn ? `৩ডি টেলিমেট্রি • ${mode.toUpperCase()}` : `3D TELEMETRY • ${mode.toUpperCase()}`}</span>
          </div>
          <div class="tv-finish-line is-59"></div>
          <div class="tv-lanes-wrap is-59">${racers.map((r, i) => {
            const st = RACER_STYLE[i % RACER_STYLE.length];
            const pct = Math.max(24, Math.min(100, r.pct || 24));
            const bubble = getComicBubbleForRacer(racers, i);
            const vehSrc = getVehicleImgForMode(mode, i);
            const firstPilot = r.pilots && r.pilots.length ? r.pilots[0] : null;
            const filterCss = (mode !== "f1" && mode !== "motogp" && i > 0) ? `filter:hue-rotate(${st.hue});` : "";
            return `<div class="tv-lane is-59 ${i === 0 ? "is-leader-lane" : ""}">
              <div class="tv-lane-num-59" style="--racer-accent:${st.accent};">0${i + 1}</div>
              <div class="tv-lane-road-clip"><div class="tv-lane-mover"></div></div>
              <div class="tv-lane-energy-line" style="width:${pct}%;--racer-accent:${st.accent};"></div>
              <div class="tv-racer-carrier" style="--race-pct:${pct}%;--racer-accent:${st.accent};">
                <div class="tv-racer-alive" style="--surge-dur:${(2.4 + i * 0.35).toFixed(2)}s;">
                  <div class="tv-racer-head-row">
                    <span class="tv-racer-tag is-59">#${i + 1} • ${esc(r.title)} • %${r.pct}</span>
                    <span class="tv-comic-bubble ${bubble.cls}">${bubble.text}</span>
                  </div>
                  <div class="tv-racer-veh-wrap is-59 ${bubble.turbo ? "is-turbo" : ""}">
                    <div class="tv-speed-trail is-59"></div>
                    <img src="${vehSrc}" alt="" class="tv-racer-img is-59 ${rm.vehCls}" style="${filterCss}" />
                    ${isTrain
                      ? `<div class="tv-train-passengers" data-train-slot="${i}">${renderTrainWindowsHtml(r.pilots, 0)}</div>`
                      : `<div class="tv-pilot-pod is-59" data-pilot-slot="${i}">${renderPilotInner(firstPilot, i === 0)}</div>`
                    }
                  </div>
                </div>
              </div>
            </div>`;
          }).join("")}</div>
          <div class="tv-track-scale is-59"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>${esc(rm.finish)}</span></div>
        </div>

        <div class="tv-panel tv-podium-panel is-59">
          <div class="tv-panel-kicker"><span>${bn ? "🏆 ৩ডি লিডারবোর্ড" : "🏆 3D LEADERBOARD"}</span></div>
          <div class="tv-race-tower-list">${racers.map((r, i) => {
            const st = RACER_STYLE[i % RACER_STYLE.length];
            const diff = i === 0 ? (bn ? "👑 শীর্ষে" : "👑 LEADER") : `-${Math.max(0, leaderPct - r.pct)}%`;
            const barW = Math.max(6, Math.min(100, r.pct || 0));
            return `<div class="tv-podium-row is-59 ${i < 3 ? `rank-${i + 1}` : ""}" style="--racer-accent:${st.accent};">
              <div class="tv-pod59-top">
                <div class="tv-pod59-left">
                  <span class="tv-pod59-rk">${i === 0 ? "🥇" : (i === 1 ? "🥈" : (i === 2 ? "🥉" : `#${i + 1}`))}</span>
                  <span class="tv-podium-name">${esc(r.title)}</span>
                </div>
                <div class="tv-pod59-right">
                  <span class="tv-pod59-gap ${i === 0 ? "is-lead" : ""}">${diff}</span>
                  <span class="tv-podium-pct">%${r.pct}</span>
                </div>
              </div>
              <div class="tv-pod59-bar"><i style="width:${barW}%;"></i></div>
            </div>`;
          }).join("")}</div>
          <div class="tv-telemetry-box is-59">
            <div class="tv-tel59-row"><span>🏁 ${bn ? "শীর্ষে" : "LEADER"}: <strong>${esc(racers[0]?.title || "-")}</strong></span><span>${bn ? "ব্যবধান" : "GAP"}: <strong>+${gap}%</strong></span></div>
            <div class="tv-tel59-sub">${bn ? "সবক সম্পন্নকারী ছাত্রদের ছবি পাইলট হিসেবে স্বয়ংক্রিয়ভাবে পরিবর্তিত হয়!" : "Pilots rotate automatically from students who completed their lesson!"}</div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 6) SLIDE 7: 3D HALL OF FLAME STREAKS (`renderStreakSlide50`)
renderStreakSlide50 = function (an, subPage) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const ms = computeMorningAndStreaks50(an);
  const list = ms.streaks;
  const maxStreak = Math.max(30, list[0] ? list[0].streak : 30);

  if (!list.length) {
    return {
      totalPages: 1, durMs: (tvConfig.slideSec || 16) * 1000, slideMode: "stars", confetti: false, redzone: false,
      stinger: bn ? "ধারাবাহিকতার চ্যাম্পিয়ন" : "CONSISTENCY STREAKS",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">${bn ? "🔥 ধারাবাহিক সবক চ্যাম্পিয়নদের তালিকা প্রস্তুত হচ্ছে" : "🔥 Preparing Consistency Streak Champions"}</div></div></div>`
    };
  }

  const page1Top = list.slice(0, 3);
  const page1Bot = list.slice(3, 7);
  const overflow = list.slice(7);
  const totalPages = 1 + Math.ceil(overflow.length / 8);
  const curPage = subPage % totalPages;

  let bodyHtml = "";
  if (curPage === 0) {
    const orderedTop = [];
    if (page1Top[1]) orderedTop.push({ rk: 2, st: page1Top[1] });
    if (page1Top[0]) orderedTop.push({ rk: 1, st: page1Top[0] });
    if (page1Top[2]) orderedTop.push({ rk: 3, st: page1Top[2] });

    const topHtml = `<div class="tv-streak-3d-podium">${orderedTop.map(({ rk, st }) => {
      const pct = Math.max(18, Math.min(100, Math.round((st.streak / maxStreak) * 100)));
      const medalSrc = rk === 1 ? "tv-assets/tv-3d-sun-medal.png?v=59" : (rk === 2 ? "tv-assets/tv-3d-medal-silver.png?v=59" : "tv-assets/tv-3d-medal-bronze.png?v=59");
      return `<div class="tv-st3d-hero is-rk-${rk} tv-stagger" style="--d:${rk === 1 ? 60 : rk * 90}ms;">
        <div class="tv-mp-sheen" aria-hidden="true"></div>
        ${rk === 1 ? `<div class="tv-st3d-rays" aria-hidden="true"></div><img src="tv-assets/tv-3d-crown-flame.png?v=59" alt="" class="tv-st3d-crown" />` : ""}
        <div class="tv-st3d-top-meta">
          <img src="${medalSrc}" alt="" class="tv-st3d-medal" />
          <span class="tv-st3d-rk-pill">${bn ? `#${rk} ধারাবাহিক শীর্ষ` : `#${rk} STREAK LEADER`}</span>
        </div>
        <div class="tv-st3d-av-wrap">
          <div class="tv-st3d-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div>
          ${rk === 1 ? `<img src="tv-assets/tv-frame-gold.png?v=59" alt="" class="tv-gold-frame-img" />` : ""}
        </div>
        <div class="tv-st3d-name">${esc(st.name)}</div>
        <div class="tv-st3d-grp">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>
        <div class="tv-st3d-score-box">
          <img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" class="tv-st3d-flame-ico" />
          <span class="tv-st3d-days">${bn ? `${st.streak} দিন` : `${st.streak} DAYS`}</span>
          <span class="tv-st3d-sub-lbl">${bn ? "একটানা" : "IN A ROW"}</span>
        </div>
        <div class="tv-st3d-bar-rail"><div class="tv-st3d-bar-fill" style="width:${pct}%;"></div></div>
      </div>`;
    }).join("")}</div>`;

    const botHtml = page1Bot.length ? `<div class="tv-streak-3d-grid ${page1Bot.length <= 2 ? "is-2" : ""}">${page1Bot.map((st, idx) => {
      const rk = idx + 4;
      const pct = Math.max(15, Math.min(100, Math.round((st.streak / maxStreak) * 100)));
      return `<div class="tv-st3d-row tv-stagger-left" style="--d:${240 + idx * 75}ms;">
        <div class="tv-st3d-row-left">
          <span class="tv-st3d-num">#${rk}</span>
          <div class="tv-st3d-row-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
          <div style="min-width:0;flex:1;">
            <div class="tv-st3d-row-nm">${esc(st.name)}</div>
            <div class="tv-st3d-row-grp">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>
            <div class="tv-st3d-mini-bar"><i style="width:${pct}%;"></i></div>
          </div>
        </div>
        <div class="tv-st3d-row-badge">
          <img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" />
          <span>${bn ? `${st.streak} দিন` : `${st.streak} DAYS`}</span>
        </div>
      </div>`;
    }).join("")}</div>` : "";

    bodyHtml = `<div class="tv-streak-3d-stage">${topHtml}${botHtml}</div>`;
  } else {
    const startIdx = (curPage - 1) * 8;
    const slice = overflow.slice(startIdx, startIdx + 8);
    bodyHtml = `<div class="tv-streak-3d-grid is-full">${slice.map((st, idx) => {
      const rk = 8 + startIdx + idx;
      const pct = Math.max(15, Math.min(100, Math.round((st.streak / maxStreak) * 100)));
      return `<div class="tv-st3d-row tv-stagger-left" style="--d:${idx * 70}ms;">
        <div class="tv-st3d-row-left">
          <span class="tv-st3d-num">#${rk}</span>
          <div class="tv-st3d-row-av">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : esc(getInitials(st.name))}</div>
          <div style="min-width:0;flex:1;">
            <div class="tv-st3d-row-nm">${esc(st.name)}</div>
            <div class="tv-st3d-row-grp">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>
            <div class="tv-st3d-mini-bar"><i style="width:${pct}%;"></i></div>
          </div>
        </div>
        <div class="tv-st3d-row-badge">
          <img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" />
          <span>${bn ? `${st.streak} দিন` : `${st.streak} DAYS`}</span>
        </div>
      </div>`;
    }).join("")}</div>`;
  }

  return {
    totalPages, durMs: Math.max((tvConfig.slideSec || 16) * 1000, 17000), slideMode: "stars", confetti: true, redzone: false,
    stinger: bn ? "ধারাবাহিকতার চ্যাম্পিয়ন" : "HALL OF CONSISTENCY",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head tv-arena-head-safe">
        <div class="tv-slide-title"><span class="tv-title-ico is-3d-flame-head"><img src="tv-assets/tv-3d-flame-ico.png?v=59" alt="" /></span><span>${bn ? "দীর্ঘতম ধারাবাহিকতা • নিয়মিত সবক চ্যাম্পিয়ন" : "LONGEST STREAK • CONSISTENCY CHAMPIONS"}</span></div>
        <span class="tv-slide-pill">${bn ? `গত ৩০ দিন • একটানা ধারা${totalPages > 1 ? ` • পৃষ্ঠা ${curPage + 1}/${totalPages}` : ""}` : `Last 30 Days • Unbroken Streak${totalPages > 1 ? ` • Page ${curPage + 1}/${totalPages}` : ""}`}</span>
      </div>
      ${bodyHtml}
    </div>`
  };
};

// 7) SLIDE 8: 3D HIJRI CALENDAR (`renderHijriSlide50`)
renderHijriSlide50 = function (bdt) {
  const bn = isBn87();
  const hb = getHijriBundle50(bdt);
  const remSecToday = Math.max(0, 86400 - bdt.secs);
  const liveRem = fmtSec(remSecToday);
  const R = 46, C = 2 * Math.PI * R;
  const cards = [
    { ...hb.ramazan, pct: Math.max(8, Math.min(100, Math.round(100 - (hb.ramazan.days / 354) * 100))), extra: hb.ramazan.gregLabel, liveClock: !hb.ramazan.inMonth ? liveRem : "" },
    { ...hb.kandil,  pct: Math.max(12, Math.min(100, Math.round(100 - (hb.kandil.days / 120) * 100))), extra: `${hb.kandil.hijriLabel} • ${hb.kandil.gregLabel}` },
    { ...hb.kurban,  pct: Math.max(8, Math.min(100, Math.round(100 - (hb.kurban.days / 354) * 100))),  extra: `${hb.kurban.hijriLabel} • ${hb.kurban.gregLabel}` }
  ];
  return {
    totalPages: 1, durMs: Math.max((tvConfig.slideSec || 16) * 1000, 18000), slideMode: "hijri", confetti: false, redzone: false,
    stinger: bn ? "হিজরি ক্যালেন্ডার" : "HIJRI CALENDAR",
    html: `<div class="tv-slide-wrap"><div class="tv-hijri-stage">
      <div class="tv-hijri-hero">
        <div class="tv-moon-box">
          <div class="tv-moon-aura"></div>
          <div class="tv-moon-sphere">
            <img src="tv-assets/tv-hijri-moon-3d.png?v=59" alt="" class="tv-moon-img" />
            ${renderMoonPhaseShadowSvg50(hb.hd)}
          </div>
        </div>
        <div class="tv-hijri-date-col">
          <div class="tv-hijri-ar">${esc(hb.arText)}</div>
          <div class="tv-hijri-tr">${esc(hb.trText)}</div>
          <div class="tv-hijri-greg">${esc(bdt.dateText)}</div>
          <div class="tv-hijri-rule"></div>
          <div class="tv-hijri-sub">${bn ? `হিজরি ক্যালেন্ডার • ${esc(hb.monthName)} মাস • ঝিনাইদহ ফারুকিয়া` : `HIJRI CALENDAR • MONTH OF ${esc(hb.monthName.toUpperCase())} • JHENAIDAH FARUKIYE`}</div>
        </div>
      </div>
      <div class="tv-hijri-cards">${cards.map((c, idx) => `
        <div class="tv-hijri-card tv-stagger" style="--d:${idx * 120}ms;">
          <div class="tv-hijri-ring-wrap">
            <svg class="tv-hijri-ring-svg" viewBox="0 0 112 112">
              <defs><linearGradient id="tvHijriGold_${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs>
              <circle class="tv-hijri-ring-bg" cx="56" cy="56" r="${R}"/>
              <circle class="tv-hijri-ring-fg" style="stroke:url(#tvHijriGold_${idx});" cx="56" cy="56" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - c.pct / 100)).toFixed(1)}"/>
            </svg>
            <div class="tv-hijri-ring-lbl">${c.days === 0 ? "★" : c.days}</div>
          </div>
          <div>
            <div class="tv-hijri-card-kicker">${esc(c.title)}</div>
            <div class="tv-hijri-card-big">${c.inMonth ? (bn ? "বরকতময় মাস" : "BLESSED MONTH") : (c.days === 0 ? (bn ? "আজ!" : "TODAY!") : (bn ? `${c.days} দিন বাকি` : `${c.days} DAYS`))}</div>
            <div class="tv-hijri-card-meta">${c.liveClock ? `<span id="tvHijriLiveClock" style="color:#fde047;font-weight:800;">${esc(c.liveClock)}</span> • ` : ""}${esc(c.extra)}</div>
          </div>
        </div>`).join("")}
      </div>
    </div></div>`
  };
};

// 8) SLIDE 9 & 10: HADITH OF THE WEEK & PHOTO GALLERY COLLAGE (ZERO TURKISH)
resolveMonthlyHadithForToday = function (bdt) {
  const bn = isBn87();
  const mArr = bn ? MONTHS_BN_87 : MONTHS_EN_87;
  const list = tvHadithScheds.filter(x => x.monthYm === bdt.ym && x.text).sort((a, b) => a.weekNo - b.weekNo);
  if (list.length) {
    const wk = Math.ceil(bdt.d / 7);
    let picked = list[0];
    let badge = bn ? `۞ ${mArr[bdt.m]} • সপ্তাহ ${wk} ۞` : `۞ ${mArr[bdt.m]} • Week ${wk} ۞`;
    if (wk <= list.length) picked = list[wk - 1];
    else {
      const idx = (bdt.d - 1) % list.length;
      picked = list[idx];
      badge = bn ? `۞ ${mArr[bdt.m]} • সপ্তাহ ৫ (${idx + 1}/${list.length}) ۞` : `۞ ${mArr[bdt.m]} • Week 5 (${idx + 1}/${list.length}) ۞`;
    }
    return { text: picked.text, badge };
  }
  return { text: tvConfig.hadisAr, badge: bn ? "۞ সাপ্তাহিক হাদিস শরীফ ۞" : "۞ Hadith of the Week ۞" };
};

renderHadisFullSlide52 = function (an) {
  const bn = isBn87();
  const had = resolveMonthlyHadithForToday(an.bdt);
  const isImg = Boolean(had && had.text && isTvHadisImage105(had.text));
  const style = resolveEffectiveHadisStyle52(an.bdt);
  const isIvory = style === "ivory";

  let innerHtml = "";
  if (isImg) {
    const rawSrc = had.text.slice(4);
    const cacheKey = "v63_" + rawSrc;
    const cachedSrc = (!isIvory && tvHadisDarkCache52.has(cacheKey)) ? tvHadisDarkCache52.get(cacheKey) : rawSrc;
    innerHtml = `<img id="tvHadisFullImg" crossorigin="anonymous" src="${esc(cachedSrc)}" data-raw-hadis="${esc(rawSrc)}" data-hadis-style="${style}" alt="Hadith" class="tv-hadis-full-img is-mushaf-63 ${!isIvory ? "is-dark-pending-63" : ""}" />`;
  } else {
    innerHtml = `
      <div class="tv-hadis-ar-full">${esc((had && had.text) || tvConfig.hadisAr || "")}</div>
      ${tvConfig.hadisBn ? `<div class="tv-hadis-sep">❖ ۞ ❖</div><div class="tv-hadis-bn-full">${esc(tvConfig.hadisBn)}</div>` : ""}
    `;
  }

  return {
    totalPages: 1,
    durMs: Math.max((tvConfig.slideSec || 16) * 1000, 18000),
    slideMode: "dense",
    confetti: false,
    redzone: false,
    stinger: bn ? "সাপ্তাহিক হাদিস শরীফ" : "HADITH OF THE WEEK",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>${bn ? "সাপ্তাহিক হাদিস শরীফ" : "HADITH OF THE WEEK"}</span></div>
        <span class="tv-slide-pill">${esc((had && had.badge) || (bn ? "۞ সাপ্তাহিক হাদিস ۞" : "۞ Weekly Hadith ۞"))}</span>
      </div>
      <div class="tv-hadis-full-stage is-63">
        <div class="tv-hadis-sheet is-63 ${isIvory ? "is-ivory" : "is-dark-mushaf"}">
          <span class="tv-mushaf-cor tl"></span><span class="tv-mushaf-cor tr"></span>
          <span class="tv-mushaf-cor bl"></span><span class="tv-mushaf-cor br"></span>
          ${innerHtml}
        </div>
      </div>
    </div>`
  };
};

function cleanGalleryCaption87(cap) {
  const bn = isBn87();
  const s = String(cap || "").trim();
  if (!s || s === "Medrese Anıları" || s === "Jhenaidah Farukiye Medresesi • Hayırlı Dersler") {
    return bn ? "ঝিনাইদহ ফারুকিয়া মাদ্রাসা • স্মৃতির অ্যালবাম" : "Jhenaidah Farukiye Madrasah • Campus Memories";
  }
  return s;
}

buildGalleryCardHtml52 = function (item, slotIdx, absIdx, total, isHero) {
  return `<div class="tv-gal-card ${isHero ? "is-hero" : ""}" data-gal-slot="${slotIdx}">
    <img src="${esc(item.img)}" alt="" class="tv-gal-blur-bg" />
    <img src="${esc(item.img)}" alt="" class="tv-gal-main-img" onload="if(this.naturalHeight>this.naturalWidth*1.08)this.classList.add('is-portrait');else this.classList.remove('is-portrait');" />
    <span class="tv-gal-num-badge">${absIdx + 1}/${total}</span>
    <div class="tv-gal-cap-bar">${esc(cleanGalleryCaption87(item.caption))}</div>
  </div>`;
};

renderGalleryCollageSlide52 = function () {
  const bn = isBn87();
  const gal = getEffectiveGalleryList52();
  const n = gal.length;
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const durMs = n > 1 ? Math.max(baseDur, n * 5000) : baseDur;
  const start = tvGalleryIdx % n;

  let gridHtml = "";
  if (n >= 3) {
    const i0 = start, i1 = (start + 1) % n, i2 = (start + 2) % n;
    gridHtml = `<div class="tv-gal-collage-3">
      ${buildGalleryCardHtml52(gal[i0], 0, i0, n, true)}
      ${buildGalleryCardHtml52(gal[i1], 1, i1, n, false)}
      ${buildGalleryCardHtml52(gal[i2], 2, i2, n, false)}
    </div>`;
  } else if (n === 2) {
    const i0 = start, i1 = (start + 1) % n;
    gridHtml = `<div class="tv-gal-collage-2">
      ${buildGalleryCardHtml52(gal[i0], 0, i0, n, true)}
      ${buildGalleryCardHtml52(gal[i1], 1, i1, n, false)}
    </div>`;
  } else {
    gridHtml = `<div class="tv-gal-collage-1">
      ${buildGalleryCardHtml52(gal[0], 0, 0, 1, true)}
    </div>`;
  }

  return {
    totalPages: 1,
    durMs,
    slideMode: "dense",
    confetti: false,
    redzone: false,
    stinger: bn ? "মাদ্রাসার স্মৃতি" : "MADRASAH MEMORIES",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">📸</span><span>${bn ? "মাদ্রাসার স্মৃতি • ফটো অ্যালবাম" : "MADRASAH MEMORIES • PHOTO ALBUM"}</span></div>
        <span id="tvGallerySlidePill" class="tv-slide-pill">${bn ? `${n}টি ছবি • ${n > 1 ? "৫ সে. অটো স্লাইড" : "বিশেষ স্মৃতি"}` : `${n} Photos • ${n > 1 ? "5s Auto Showcase" : "Featured Memory"}`}</span>
      </div>
      <div class="tv-gal-stage">${gridHtml}</div>
    </div>`
  };
};

startGalleryCollageRotation52 = function () {
  clearInterval(tvGalleryInterval);
  const gal = getEffectiveGalleryList52();
  if (gal.length <= 1 || tvPaused) return;
  const n = gal.length;
  tvGalleryInterval = setInterval(() => {
    tvGalleryIdx = (tvGalleryIdx + 1) % n;
    const slots = document.querySelectorAll("[data-gal-slot]");
    slots.forEach(card => {
      const slotIdx = Number(card.getAttribute("data-gal-slot"));
      const itemIdx = (tvGalleryIdx + slotIdx) % n;
      const item = gal[itemIdx];
      if (!item) return;
      card.classList.add("is-fading");
      setTimeout(() => {
        const bg = card.querySelector(".tv-gal-blur-bg");
        const im = card.querySelector(".tv-gal-main-img");
        const nb = card.querySelector(".tv-gal-num-badge");
        const cp = card.querySelector(".tv-gal-cap-bar");
        if (bg) bg.src = item.img;
        if (im) im.src = item.img;
        if (nb) nb.textContent = `${itemIdx + 1}/${n}`;
        if (cp) cp.textContent = cleanGalleryCaption87(item.caption);
        card.classList.remove("is-fading");
      }, 220);
    });
  }, 5000);
};

// 9) SLIDE 11A & 11B: `5 Kelime` & `Tahmin` — PRESERVE TURKISH <-> BANGLA LEARNING CONTENT,
//    LOCALIZE ONLY SLIDE CHROME / INSTRUCTIONS INTO EN <-> BN!
const VOCAB_CONCEPT_NAMES_EN_87 = {
  iznik: "IZNIK PALACE 3D", cyber: "CYBER HOLOGRAM ARENA", rpg: "RPG WORD QUEST",
  cosmic: "COSMIC GALAXY 3D", flip: "3D FLIP-CARD STUDIO", dojo: "ANIME DOJO 3D",
  library: "ROYAL LIBRARY 3D", stadium: "CHAMPIONS ARENA 3D", ocean: "DEEP OCEAN CRYSTAL",
  aurora: "AURORA ICE PALACE", forge: "MOLTEN OBSIDIAN FORGE", garden: "EMERALD GARDEN 3D"
};
const VOCAB_CONCEPT_NAMES_BN_87 = {
  iznik: "ইযনিক প্রাসাদ ৩ডি", cyber: "সাইবার হলোগ্রাম এরিনা", rpg: "আরপিজি শব্দ অভিযান",
  cosmic: "মহাজাগতিক গ্যালাক্সি", flip: "৩ডি ফ্লিপ স্টুডিও", dojo: "অ্যানিমে দোজো ৩ডি",
  library: "ঐতিহ্যবাহী গ্রন্থাগার", stadium: "চ্যাম্পিয়নস এরিনা", ocean: "গভীর সমুদ্র স্ফটিক",
  aurora: "অরোরা বরফ প্রাসাদ", forge: "অবসিডিয়ান ফোর্জ", garden: "পান্না বাগান ৩ডি"
};

const _origBuildVocabStage64_87 = buildVocabStageInner64;
buildVocabStageInner64 = function (items, concept, activeIdx) {
  const bn = isBn87();
  let html = _origBuildVocabStage64_87(items, concept, activeIdx);
  html = html
    .replace(/★ HAFTANIN KELİMESİ/g, bn ? "★ সপ্তাহের নির্বাচিত শব্দ" : "★ WORD OF THE WEEK")
    .replace(/• HAFTANIN KELİMESİ/g, bn ? "• নির্বাচিত শব্দ" : "• FEATURED WORD")
    .replace(/★ ŞAMPİYON KELİME/g, bn ? "★ সেরা শব্দ" : "★ FEATURED WORD")
    .replace(/AKTİF KELİME/g, bn ? "সক্রিয় শব্দ" : "ACTIVE WORD")
    .replace(/Türkçe Kelime/g, bn ? "তুর্কি শব্দ" : "Turkish Word");
  return html;
};

renderVocabSlide63 = function (an) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const concept = resolveActiveVocabConcept63();
  const cName = bn ? (VOCAB_CONCEPT_NAMES_BN_87[concept] || "তুর্কি কর্নার") : (VOCAB_CONCEPT_NAMES_EN_87[concept] || "TURKISH CORNER");
  const bundle = getWeekly5VocabBundle63(an.bdt);
  const items = bundle.items;
  tvVocabLastItems63 = items;
  tvVocabActiveIdx63 = 0;
  const mArr = bn ? MONTHS_BN_87 : MONTHS_EN_87;
  const mLbl = `${mArr[an.bdt.m].toUpperCase()} ${an.bdt.y}`;

  return {
    totalPages: 1,
    durMs: 23000,
    slideMode: "vocab",
    vocabConcept: concept,
    confetti: false,
    redzone: false,
    stinger: bn ? `তুর্কি শিক্ষা কর্নার • ${cName}` : `TURKISH CORNER • ${cName}`,
    html: `<div class="tv-slide-wrap">
      <div class="tv-v64-stage is-concept-${concept}">
        <div class="tv-v64-top-ribbon-bar">
          <div class="tv-v64-ribbon-banner">
            <span class="tv-v64-rb-main">${bn ? "📚 সপ্তাহের ৫টি তুর্কি শব্দ (তুর্কি – বাংলা)" : "📚 5 TURKISH WORDS OF THE WEEK (TR – BN)"}</span>
            <span class="tv-v64-rb-sep">•</span>
            <span class="tv-v64-rb-sub">${esc(mLbl)} • ${bn ? `সপ্তাহ ${bundle.wk}` : `WEEK ${bundle.wk}`}</span>
          </div>
          <span class="tv-v64-concept-chip">${esc(cName)}</span>
        </div>
        <div id="tvVocabDynamicStage64" class="tv-v64-stage-body">
          ${buildVocabStageInner64(items, concept, 0)}
        </div>
      </div>
    </div>`
  };
};

renderVocabQuizSlide63 = function (an) {
  const bn = isBn87();
  const concept = resolveActiveVocabConcept63();
  const bundle = getWeekly5VocabBundle63(an.bdt);
  const items = bundle.items;
  tvVocabLastItems63 = items;
  const first = items[0] || { idx: 0, num: "#01", tr: "—", bn: "—", ex: "" };

  return {
    totalPages: 1,
    durMs: 24000,
    slideMode: "vocab_quiz",
    vocabConcept: concept,
    confetti: false,
    redzone: false,
    stinger: bn ? "🎯 এসো অর্থ অনুমান করি!" : "🎯 LET'S GUESS THE MEANING!",
    html: `<div class="tv-slide-wrap">
      <div id="tvVocabQuizRoot63" class="tv-vq63-stage is-concept-${concept}">
        <div class="tv-vq63-instr-bar tv-stagger" style="--d:0ms;">
          <div class="tv-vq63-instr-tr">🎯 LET'S GUESS THIS TURKISH WORD &amp; SENTENCE!</div>
          <div class="tv-vq63-instr-bn">এসো এই তুর্কি শব্দ ও বাক্যটির বাংলা অর্থ অনুমান করি!</div>
        </div>

        <div class="tv-vq63-arena">
          <div id="tvVqPromptCard63" class="tv-vq63-prompt-card">
            <div class="tv-mp-sheen" aria-hidden="true"></div>
            <span class="tv-v63-cor tl"></span><span class="tv-v63-cor tr"></span>
            <span class="tv-v63-cor bl"></span><span class="tv-v63-cor br"></span>
            <div id="tvVqNumBadge63" class="tv-vq63-num-badge">${bn ? `প্রশ্ন ১ / ${items.length}` : `QUESTION 1 / ${items.length}`} • ${esc(first.num)}</div>
            <div id="tvVqTrWord63" class="tv-vq63-tr-big">${esc(first.tr)}</div>
            <div id="tvVqExBox63" class="tv-vq63-ex-box">${first.ex ? `“${highlightVocabExample63(first.ex, first.tr)}”` : (bn ? "এই তুর্কি শব্দটির বাংলা অর্থ কী?" : "What is the Bengali meaning of this Turkish word?")}</div>
            <div class="tv-vq63-timer-rail"><div id="tvVqTimerFill63" class="tv-vq63-timer-fill"></div></div>
          </div>

          <div class="tv-vq63-flip-scene">
            <div id="tvVqFlipCard63" class="tv-vq63-flip-card">
              <div class="tv-vq63-face is-front">
                <div class="tv-vq63-q-orb">?</div>
                <div class="tv-vq63-ask-tr">WHAT IS THE MEANING?</div>
                <div class="tv-vq63-ask-bn">এর বাংলা অর্থ কী?</div>
                <div class="tv-vq63-ask-hint">⏳ Think &amp; Guess • ভেবে উত্তর দাও...</div>
              </div>
              <div class="tv-vq63-face is-back">
                <div class="tv-mp-sheen" aria-hidden="true"></div>
                <div class="tv-vq63-ans-kicker">✅ CORRECT ANSWER • সঠিক উত্তর</div>
                <div id="tvVqBnAns63" class="tv-vq63-ans-bn">${esc(first.bn || "—")}</div>
                <div id="tvVqTrEcho63" class="tv-vq63-ans-tr">${esc(first.tr)}</div>
              </div>
            </div>
          </div>
        </div>

        <div id="tvVqPills63" class="tv-vq63-pills">
          ${items.map((it, i) => `
            <div class="tv-vq63-pill ${i === 0 ? "is-now" : ""}" data-vq-pill="${i}">
              <span class="tv-vq63-p-num">${esc(it.num)}</span>
              <span class="tv-vq63-p-tr">${esc(it.tr)}</span>
              <span class="tv-vq63-p-bn">${esc(it.bn || "—")}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>`
  };
};

const _origStartVqSeq87 = startVocabQuizSequence63;
startVocabQuizSequence63 = function () {
  clearVocabTimers63();
  const items = tvVocabLastItems63;
  if (!items || !items.length || !$("tvVocabQuizRoot63")) return;
  const perWordMs = 4650;
  const revealAtMs = 2500;

  const showWordStep = (idx) => {
    const it = items[idx];
    if (!it || !$("tvVocabQuizRoot63")) return;
    const bn = isBn87();
    const flipCard = $("tvVqFlipCard63");
    const promptCard = $("tvVqPromptCard63");
    const fill = $("tvVqTimerFill63");

    if (flipCard) flipCard.classList.remove("is-flipped");
    if ($("tvVqNumBadge63")) $("tvVqNumBadge63").textContent = `${bn ? `প্রশ্ন ${idx + 1} / ${items.length}` : `QUESTION ${idx + 1} / ${items.length}`} • ${it.num}`;
    if ($("tvVqTrWord63")) $("tvVqTrWord63").textContent = it.tr;
    if ($("tvVqExBox63")) $("tvVqExBox63").innerHTML = it.ex ? `“${highlightVocabExample63(it.ex, it.tr)}”` : (bn ? "এই তুর্কি শব্দটির বাংলা অর্থ কী?" : "What is the Bengali meaning of this Turkish word?");
    if ($("tvVqBnAns63")) $("tvVqBnAns63").textContent = it.bn || "—";
    if ($("tvVqTrEcho63")) $("tvVqTrEcho63").textContent = it.tr;

    if (promptCard) { promptCard.classList.remove("is-pop-in"); void promptCard.offsetWidth; promptCard.classList.add("is-pop-in"); }
    if (fill) { fill.classList.remove("is-running"); void fill.offsetWidth; fill.classList.add("is-running"); }

    document.querySelectorAll("[data-vq-pill]").forEach(el => {
      const pi = Number(el.getAttribute("data-vq-pill"));
      el.classList.toggle("is-now", pi === idx);
      if (pi < idx) el.classList.add("is-done");
    });

    tvVocabQuizTimers63.push(setTimeout(() => {
      if (!$("tvVocabQuizRoot63")) return;
      if (flipCard) flipCard.classList.add("is-flipped");
      const pill = document.querySelector(`[data-vq-pill="${idx}"]`);
      if (pill) pill.classList.add("is-done");
      if (typeof triggerMorningGoldSparkBurst58 === "function") triggerMorningGoldSparkBurst58(false);
    }, revealAtMs));
  };

  showWordStep(0);
  for (let i = 1; i < items.length; i++) {
    tvVocabQuizTimers63.push(setTimeout(() => {
      if (!tvPaused) showWordStep(i);
    }, i * perWordMs));
  }
};

// 10) SLIDE 13: RED ZONE + 4-ACT `CLEARED!` SCENE (`renderRedZoneWithFreed55`)
function trFreedReason87(rawLbl, lang) {
  const bn = (lang || getActiveTvLang87()) === "bn";
  const s = String(rawLbl || "").trim();
  const m = s.match(/Telafi ile Kurtuldu\s*\((\d+)\s*→\s*(\d+)/i);
  if (m) return bn ? `ঘাটতি পূরণের মাধ্যমে মুক্ত (${m[1]} → ${m[2]} বাকি)` : `Cleared via Make-Up (${m[1]} → ${m[2]} Missed)`;
  if (!s || /Bugün Dersini Verdi|Kırmızı Bölgeden Çıktı|Serbest/i.test(s)) {
    return bn ? "আজ সবক সম্পন্ন করে রেড জোন থেকে মুক্ত!" : "Completed Today's Lesson • Cleared!";
  }
  return s;
}

buildFreedHeroOverlayHtml55 = function (freedShow) {
  if (!freedShow.length) return "";
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const isSingle = freedShow.length === 1;
  return `<div id="tvFreedHeroOverlay" class="tv-freed-hero-overlay hidden" aria-live="polite">
    <div class="tv-freed-card-shell">
      <div class="tv-freed-top-kicker">${bn ? "✨ রেড জোন থেকে মুক্ত! ✨" : "✨ CLEARED FROM THE RED ZONE! ✨"}</div>
      <div class="tv-freed-shield-pill">${bn ? "✅ সবক সম্পন্ন • তালিকা থেকে মুক্ত" : "✅ LESSON COMPLETED • ALL CLEAR"}</div>
      <div class="tv-freed-roster ${isSingle ? "is-single" : ""}">
        ${freedShow.map(st => `
          <div class="tv-freed-person">
            <div class="tv-freed-avatar">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar" style="background:linear-gradient(135deg,#10b981,#047857);">${esc(getInitials(st.name))}</div>`}</div>
            <div class="tv-freed-name">${bn ? "মাশাআল্লাহ!" : "MASHA'ALLAH!"} ${esc(st.name)}</div>
            <div class="tv-freed-meta">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>
            <div class="tv-freed-reason-pill">🎉 ${esc(trFreedReason87(st._freedLabel || st.label, lang))}</div>
          </div>
        `).join("")}
      </div>
    </div>
  </div>`;
};

renderRedZoneWithFreed55 = function (key, an, subPage) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const baseDur = (tvConfig.slideSec || 16) * 1000;
  const isS2 = key === "redzone_2";
  const cKey = tvActiveConceptKey;
  const cDict = RED_CONCEPT_META_87[lang] || RED_CONCEPT_META_87.en;
  const cm = cDict[cKey] || cDict.storm;

  if (!IS_DEMO_MODE && !an.hafGroupsDone) {
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: false, redzone: false, isRed: false,
      stinger: bn ? "হাজিরা অপেক্ষমাণ" : "AWAITING ATTENDANCE",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:var(--tv-gold);"><div class="tv-center-title" style="color:var(--tv-gold-bright);">${bn ? "হাজিরা অপেক্ষমাণ" : "AWAITING ATTENDANCE"}</div><div class="tv-center-desc">${bn ? "হিফয ও হিফয বি গ্রুপগুলোর হাজিরা সম্পন্ন হলেই এই তালিকা স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।" : "Red Zone opens automatically once all Hifz & Hifz B groups complete today's attendance."}</div><div class="tv-wait-chips">${(an.waitingHafGroups || an.waitingGroups).map(g => `<span class="tv-status-pill is-wait">${esc(g.title)}</span>`).join("")}</div></div></div>`
    };
  }

  const activeRed = (an.todayVermeyenler || []).slice();
  const freedAll = getEffectiveFreedToday55(an);
  const freedIds = new Set(freedAll.map(f => f.id));

  const freedForScene = freedAll.slice(0, 4).map(f => ({
    id: f.id, name: f.name, groupTitle: f.groupTitle, neviLabel: f.neviLabel, photoUrl: f.photoUrl || "",
    streak: Math.max(2, Number(f.prevStreak) || 2), weeklyVermedi: Math.max(2, Number(f.prevVermedi) || 3),
    missedDays: [], _isFreedToday: true, _freedLabel: trFreedReason87(f.label, lang)
  }));
  const filteredActive = activeRed.filter(x => !freedIds.has(x.id));
  const combined = freedForScene.concat(filteredActive);

  if (!combined.length) {
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", concept: cKey, confetti: true, redzone: false, isRed: false,
      stinger: bn ? "সম্পূর্ণ পরিষ্কার তালিকা" : "ALL CLEAR",
      html: `<div class="tv-slide-wrap"><div class="tv-center-state" style="border-color:#34d399;"><div class="tv-center-title" style="color:#a7f3d0;">${bn ? "আলহামদুলিল্লাহ • রেড জোন সম্পূর্ণ ফাঁকা!" : "ALHAMDULILLAH • RED ZONE IS COMPLETELY CLEAR!"}</div></div></div>`
    };
  }

  const totalPages = Math.max(1, Math.ceil(combined.length / 8));
  const pageIdx = subPage % totalPages;
  const slice = combined.slice(pageIdx * 8, (pageIdx + 1) * 8);
  const hasFreedOnPage = pageIdx === 0 && freedForScene.length > 0;
  const title = isS2 ? cm.s2Title : `${cm.s1Title}${cm.s1Stamp ? ` • ${cm.s1Stamp}` : ""}`;
  const stamp = isS2 ? cm.s2Stamp : cm.s1Stamp;
  const clearedStampTxt = bn ? "✅ মুক্ত!" : "✅ CLEARED!";

  const startRank = pageIdx * 8 + 1;
  let bodyHtml = "";
  const makeHeroCard = (st, rank, is1) => {
    const b = getBadge(st, false);
    const fAttr = st._isFreedToday ? ` data-freed-id="${esc(st.id)}"` : "";
    const rankLabel = is1 ? (bn ? "🚨 #১ সর্বোচ্চ অগ্রাধিকার" : "🚨 #1 HIGHEST PRIORITY") : `#${rank}`;
    return `<div class="tv-podium-hero ${is1 ? "is-rank1" : ""}"${fAttr}>
      <span class="tv-rank-badge">${rankLabel}</span>
      ${st._isFreedToday ? `<div class="tv-kurtuldu-stamp">${clearedStampTxt}</div>` : ""}
      <div class="tv-hero-photo">
        ${is1 ? `<div class="tv-rank1-hazard-ring"></div>` : ""}
        <div class="tv-hero-photo-in">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        ${stamp ? `<span class="tv-photo-stamp">${esc(stamp)}</span>` : ""}
      </div>
      <div class="tv-hero-name">${esc(st.name)}</div>
      <div class="tv-hero-grp">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>
      <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
    </div>`;
  };
  const makeBaseCard = (st, rank) => {
    const b = getBadge(st, false);
    const fAttr = st._isFreedToday ? ` data-freed-id="${esc(st.id)}"` : "";
    return `<div class="tv-podium-base"${fAttr}>
      ${st._isFreedToday ? `<div class="tv-kurtuldu-stamp" style="font-size:19px;padding:7px 14px;">${clearedStampTxt}</div>` : ""}
      <div class="tv-base-rank">#${rank}</div>
      <div class="tv-base-photo-wrap">
        <div class="tv-base-photo">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" />` : `<div class="tv-coin-avatar is-crimson">${esc(getInitials(st.name))}</div>`}</div>
        ${stamp ? `<span class="tv-base-stamp">${esc(stamp)}</span>` : ""}
      </div>
      <div class="tv-base-name">${esc(st.name)}</div>
      <div class="tv-base-grp">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>
      <span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span>
    </div>`;
  };

  if (pageIdx === 0) {
    const top3 = slice.slice(0, 3), bot5 = slice.slice(3, 8);
    const orderedTop = [];
    if (top3[1]) orderedTop.push({ rank: 2, st: top3[1] });
    if (top3[0]) orderedTop.push({ rank: 1, st: top3[0] });
    if (top3[2]) orderedTop.push({ rank: 3, st: top3[2] });
    const topHtml = `<div class="tv-pyramid-top">${orderedTop.map(({ rank, st }) => makeHeroCard(st, rank, rank === 1)).join("")}</div>`;
    const botHtml = bot5.length ? `<div class="tv-pyramid-bot">${bot5.map((st, i) => makeBaseCard(st, i + 4)).join("")}</div>` : "";
    bodyHtml = `<div class="tv-pyramid-stage ${bot5.length ? "" : "is-top-only"}">${topHtml}${botHtml}</div>`;
  } else if (slice.length <= 4) {
    bodyHtml = `<div class="tv-red-row-few">${slice.map((st, i) => makeHeroCard(st, startRank + i, false)).join("")}</div>`;
  } else {
    bodyHtml = `<div class="tv-red-grid-8">${slice.map((st, i) => makeBaseCard(st, startRank + i)).join("")}</div>`;
  }

  const allClearedAfter = filteredActive.length === 0;
  const pillStr = bn
    ? `${filteredActive.length} জন${freedForScene.length ? ` • ${freedForScene.length} জন মুক্ত` : ""}${totalPages > 1 ? ` • পৃষ্ঠা ${pageIdx + 1}/${totalPages}` : ""} • ${isS2 ? "২/২" : "১/২"}`
    : `${filteredActive.length} Students${freedForScene.length ? ` • ${freedForScene.length} Cleared` : ""}${totalPages > 1 ? ` • Page ${pageIdx + 1}/${totalPages}` : ""} • ${isS2 ? "2/2" : "1/2"}`;
  const durMs = hasFreedOnPage ? Math.max(Math.round(baseDur * 1.5), 18500) : Math.round(baseDur * 1.5);

  return {
    totalPages, durMs, slideMode: "redzone", concept: cKey, confetti: false,
    redzone: cKey === "storm" || cKey === "lava" || cKey === "radar", isRed: true,
    stinger: isS2 ? cm.stinger2 : cm.stinger1,
    hasFreedScene: hasFreedOnPage,
    allClearedAfter,
    html: `<div class="tv-slide-wrap"><div class="tv-redzone-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.bolt}</span><span>${esc(title)}</span></div>
        <span class="tv-slide-pill">${esc(pillStr)}</span>
      </div>
      ${bodyHtml}
      <div id="tvAllFreedBanner" class="tv-all-freed-banner hidden">
        <div style="font-size:44px;font-weight:900;color:#fef08a;">${bn ? "আলহামদুলিল্লাহ!" : "ALHAMDULILLAH!"}</div>
        <div style="font-size:26px;font-weight:700;margin-top:8px;">${bn ? "আজ রেড জোনের সবাই সবক সম্পন্ন করে মুক্ত হয়েছে!" : "Everyone in the Red Zone Has Cleared Their Lesson Today!"}</div>
      </div>
      ${hasFreedOnPage ? buildFreedHeroOverlayHtml55(freedForScene) : ""}
    </div></div>`
  };
};

const _origStartFreedScene87 = startFreedFourActScene55;
startFreedFourActScene55 = function (allClearedAfter) {
  _origStartFreedScene87(allClearedAfter);
  tvFreedTimers55.push(setTimeout(() => {
    const bn = isBn87();
    document.querySelectorAll("[data-freed-id] .tv-alert-chip").forEach(chip => {
      chip.textContent = bn ? "✅ মুক্ত!" : "✅ CLEARED!";
    });
  }, 3240));
};

// 11) SLIDE 15: CINEMA VIDEO (`renderVideoCinemaSlide52`)
renderVideoCinemaSlide52 = function () {
  const bn = isBn87();
  const url = String(tvConfig.specialVideoUrl || "").trim();
  const rawTitle = String(tvConfig.specialVideoTitle || "").trim();
  const title = (!rawTitle || /Haftanın Özel Tebrik Videosu|Ayın Birincisi/i.test(rawTitle))
    ? (bn ? "বিশেষ অভিনন্দন ও সম্মাননা ভিডিও" : "Special Congratulations & Tribute Video")
    : rawTitle;
  const muted = tvConfig.specialVideoMuted !== false;
  return {
    totalPages: 1,
    durMs: 300000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    isVideo: true,
    stinger: bn ? "বিশেষ ভিডিও সম্প্রচার" : "SPECIAL VIDEO BROADCAST",
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(title)}</span></div>
        <span id="tvVideoLivePill" class="tv-slide-pill">${bn ? "🎬 ভিডিও চলছে" : "🎬 VIDEO PLAYING"}</span>
      </div>
      <div class="tv-video-theater">
        ${url ? `
          <div class="tv-video-frame-52">
            <video id="tvSpecialVideoEl" src="${esc(url)}" autoplay playsinline ${muted ? "muted" : ""}></video>
            <span class="tv-video-sound-pill">${muted ? (bn ? "🔇 নিঃশব্দ" : "🔇 Muted") : (bn ? "🔊 সশব্দ" : "🔊 Sound On")}</span>
            <div class="tv-video-bar-wrap">
              <span id="tvVideoTimeLbl" class="tv-video-time-lbl">00:00 / --:--</span>
              <div class="tv-video-prog-rail"><div id="tvVideoProgFill" class="tv-video-prog-fill"></div></div>
            </div>
          </div>
        ` : `
          <div class="tv-center-state">
            <div class="tv-center-title">${bn ? "🎬 বিশেষ সম্মাননা ভিডিও" : "🎬 Special Feature Video"}</div>
            <div class="tv-center-desc">${bn ? "অ্যাডমিন প্যানেল থেকে MP4 ভিডিও আপলোড করলে এখানে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।" : "Upload an MP4 video from the Admin Studio to broadcast it here."}</div>
            ${IS_DEMO_MODE ? `<label class="tv-demo-vid-pick" for="tvDemoLocalVideoInp">📁 Select Test MP4<input id="tvDemoLocalVideoInp" type="file" accept="video/mp4,video/webm,video/*" style="display:none;" /></label>` : ""}
          </div>
        `}
      </div>
    </div>`
  };
};

// 12) DERS ACTIVE MODE (`getDersLiveMetrics58`, `formatDersSeparatedStat73`, `renderDersActiveSlide58`, `tickDersStageInPlace58`)
formatDersSeparatedStat73 = function (an) {
  const bn = isBn87();
  const hafV = Number(an?.haf?.verdi) || 0;
  const hafTot = Number(an?.haf?.activeTarget ?? an?.haf?.total) || Math.max(hafV, (tvStudents || []).length);
  const hzV = Number(an?.hz?.verdi) || 0;
  const hzTot = Number(an?.hz?.activeTarget ?? an?.hz?.total) || Math.max(hzV, (tvHzStudents || []).length);
  if (hzTot > 0) {
    return bn
      ? `📖 হিফয: ${hafV}/${hafTot}  •  🌱 নাযেরা: ${hzV}/${hzTot}`
      : `📖 Hifz: ${hafV}/${hafTot}  •  🌱 Nazera: ${hzV}/${hzTot}`;
  }
  return bn ? `📖 হিফয: ${hafV}/${hafTot} জন` : `📖 Hifz: ${hafV}/${hafTot} Students`;
};

getDersLiveMetrics58 = function (bdt) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const st = computeDersScheduleState58(bdt);
  if (st.activeSlot) {
    const dur = Math.max(60, st.activeSlot.endSec - st.activeSlot.startSec);
    const elapsed = Math.max(0, Math.min(dur, bdt.secs - st.activeSlot.startSec));
    const rem = Math.max(0, st.activeSlot.endSec - bdt.secs);
    const pct = Math.max(2, Math.min(100, Math.round((elapsed / dur) * 100)));
    const cTitle = trClassTitle87(st.activeSlot.title, lang);
    return {
      sessionLabel: `${cTitle} • ${fmtSecHhMm(st.activeSlot.startSec)} – ${fmtSecHhMm(st.activeSlot.endSec)}`,
      cdLabel: bn ? "বিরতির বাকি সময়" : "TIME UNTIL BREAK",
      cdDigits: fmtSec(rem),
      pct,
      pctText: bn ? `%${pct} সম্পন্ন` : `${pct}% Completed`
    };
  }
  const ov = tvConfig.dersOverride;
  if (ov && ov.mode === "force_on" && ov.expiresAt && Number(ov.expiresAt) > Date.now()) {
    const rem = Math.max(0, Math.floor((Number(ov.expiresAt) - Date.now()) / 1000));
    return {
      sessionLabel: bn ? "বিশেষ দরস ও মুতালাআ অধিবেশন • রিমোট মোড সক্রিয়" : "Special Study & Revision Session • Remote Lock Active",
      cdLabel: bn ? "সমাপ্তির বাকি" : "TIME REMAINING",
      cdDigits: fmtSec(rem),
      pct: 68,
      pctText: bn ? "লাইভ দরস সক্রিয়" : "Live Class Active"
    };
  }
  if (IS_DEMO_MODE) {
    const demoRem = 2700 - (bdt.secs % 2700);
    const demoPct = Math.max(8, Math.min(98, Math.round(((2700 - demoRem) / 2700) * 100)));
    return {
      sessionLabel: bn ? "সকালের হিফয ও দোহর অধিবেশন • 08:20 – 09:50" : "Morning Hifz & Revision Session • 08:20 – 09:50",
      cdLabel: bn ? "বিরতির বাকি সময়" : "TIME UNTIL BREAK",
      cdDigits: fmtSec(demoRem),
      pct: demoPct,
      pctText: bn ? `%${demoPct} সম্পন্ন` : `${demoPct}% Completed`
    };
  }
  return {
    sessionLabel: bn ? `লাইভ দরস ও মুখস্থ অধিবেশন • সময় ${bdt.hh}:${bdt.mm}` : `Live Study & Memorization Session • ${bdt.hh}:${bdt.mm}`,
    cdLabel: bn ? "লাইভ সেশন" : "LIVE SESSION",
    cdDigits: `${bdt.hh}:${bdt.mm}`,
    pct: 100,
    pctText: bn ? "দরস মোড চালু" : "Class Mode Active"
  };
};

renderDersActiveSlide58 = function (an) {
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const thKey = resolveCurrentDersTheme58();
  document.body.setAttribute("data-ders-theme", thKey);
  const dDict = DERS_THEME_META_87[lang] || DERS_THEME_META_87.en;
  const meta = dDict[thKey] || dDict.cyber;
  const dm = getDersLiveMetrics58(an.bdt);
  const sepStat = formatDersSeparatedStat73(an);

  setTimeout(() => { if (typeof applyDersSantriPosterBg74 === "function") applyDersSantriPosterBg74(an.bdt || getBdtNow()); }, 30);

  return {
    totalPages: 1,
    durMs: 16000,
    slideMode: "ders",
    confetti: false,
    redzone: false,
    stinger: bn ? "দরস চলছে" : "CLASS IN SESSION",
    html: `<div class="tv-slide-wrap">
      <div id="tvDersStageRoot58" class="tv-ders-stage-58">
        <div class="tv-ders-top-bar">
          <div class="tv-ders-siren-pill">
            <span class="tv-ders-siren-dot"></span>
            <span id="tvDersSirenTxt61">${thKey === "santri"
              ? (bn ? "🕌 দরসের সময় • আমাদের মাদ্রাসায় স্বাগতম" : "🕌 CLASS TIME • WELCOME TO OUR MADRASAH")
              : (bn ? "🚨 দরসের সময় • অনুগ্রহপূর্বক নীরবতা বজায় রাখুন" : "🚨 CLASS TIME • PLEASE MAINTAIN SILENCE")}</span>
          </div>
          <div id="tvDersThemePill58" class="tv-ders-theme-pill">${esc(meta.label)}</div>
        </div>

        <div class="tv-ders-hud-console">
          <div class="tv-ders-main-title">${bn ? "🚨 দরস চলছে!" : "🚨 CLASS IN SESSION!"}</div>
          <div id="tvDersSessionLine58" class="tv-ders-session-line">${esc(dm.sessionLabel)}</div>
          <div id="tvDersMottoLine58" class="tv-ders-motto-line">${esc(meta.motto)}</div>

          <div class="tv-ders-timer-row">
            <div class="tv-ders-countdown-box">
              <span id="tvDersCdLbl58" class="tv-ders-cd-lbl">${esc(dm.cdLabel)}</span>
              <span id="tvDersCdDigits58" class="tv-ders-cd-digits">${esc(dm.cdDigits)}</span>
            </div>
            <div id="tvDersLiveStat58" class="tv-ders-live-stat">${esc(sepStat)}</div>
          </div>

          <div class="tv-ders-prog-wrap">
            <div class="tv-ders-prog-rail">
              <div id="tvDersProgFill58" class="tv-ders-prog-fill" style="width:${dm.pct}%;"></div>
            </div>
            <div id="tvDersProgPct58" class="tv-ders-prog-pct">${esc(dm.pctText)}</div>
          </div>
        </div>
      </div>
    </div>`
  };
};

tickDersStageInPlace58 = function () {
  if (!$("tvDersStageRoot58")) return;
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const bdt = getBdtNow();
  const thKey = resolveCurrentDersTheme58();
  const dDict = DERS_THEME_META_87[lang] || DERS_THEME_META_87.en;
  const meta = dDict[thKey] || dDict.cyber;

  if (document.body.getAttribute("data-ders-theme") !== thKey) {
    document.body.setAttribute("data-ders-theme", thKey);
  }
  setTextIfChanged73("tvDersThemePill58", meta.label);
  setTextIfChanged73("tvDersMottoLine58", meta.motto);
  setTextIfChanged73("tvDersSirenTxt61", thKey === "santri"
    ? (bn ? "🕌 দরসের সময় • আমাদের মাদ্রাসায় স্বাগতম" : "🕌 CLASS TIME • WELCOME TO OUR MADRASAH")
    : (bn ? "🚨 দরসের সময় • অনুগ্রহপূর্বক নীরবতা বজায় রাখুন" : "🚨 CLASS TIME • PLEASE MAINTAIN SILENCE"));

  const dm = getDersLiveMetrics58(bdt);
  setTextIfChanged73("tvDersSessionLine58", dm.sessionLabel);
  setTextIfChanged73("tvDersCdLbl58", dm.cdLabel);
  setTextIfChanged73("tvDersCdDigits58", dm.cdDigits);
  if ($("tvDersProgFill58")) $("tvDersProgFill58").style.width = `${dm.pct}%`;
  setTextIfChanged73("tvDersProgPct58", dm.pctText);
  try {
    setTextIfChanged73("tvDersLiveStat58", formatDersSeparatedStat73(computeAllTvAnalytics()));
  } catch (_) {}
  if (typeof applyDersSantriPosterBg74 === "function") applyDersSantriPosterBg74(bdt);
};

// 13) SUNDAY & OFFICIAL HOLIDAY SLIDE (`getActiveHolidayInfo62` & `renderHolidaySlide62`)
const _origGetHolInfo87 = getActiveHolidayInfo62;
getActiveHolidayInfo62 = function (bdt) {
  const base = _origGetHolInfo87(bdt);
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const dArr = bn ? DAYS_BN_87 : DAYS_EN_87;
  const mArr = bn ? MONTHS_BN_87 : MONTHS_EN_87;

  let daysAhead = 1;
  let nextISO = addDaysISO(bdt.iso, 1);
  if (!IS_DEMO_MODE) {
    while (daysAhead < 14 && isFullDayOffDate62(nextISO)) {
      daysAhead++;
      nextISO = addDaysISO(bdt.iso, daysAhead);
    }
  }
  const nextDt = parseISO(nextISO);
  const nextDayName = (IS_DEMO_MODE && !base.isSunday) ? dArr[1] : (dArr[nextDt.getUTCDay()] || dArr[1]);
  const nextDateLabel = `${nextDt.getUTCDate()} ${mArr[nextDt.getUTCMonth()]} ${nextDt.getUTCFullYear()}`;

  return {
    ...base,
    title: base.isSunday
      ? (bn ? "রবিবার • সাপ্তাহিক ছুটির দিন" : "SUNDAY • WEEKLY HOLIDAY")
      : (bn ? "সরকারি / মাদ্রাসা ছুটির দিন" : "OFFICIAL MADRASAH HOLIDAY"),
    subtitle: bn ? "আজ নির্ধারিত দরস বন্ধ রয়েছে" : "NO SCHEDULED CLASSES TODAY",
    nextLine: bn ? `পরবর্তী দরস শুরু: ${nextDayName}` : `Classes Resume on ${nextDayName}`,
    footNote: base.isSunday
      ? (bn ? `শুভ রবিবার • আগামী ${nextDayName} (${nextDateLabel}) রাত ০০:০০ থেকে পুনরায় লাইভ দরস ট্র্যাকিং শুরু হবে।` : `Blessed Sunday • Live class tracking will refresh on ${nextDayName} (${nextDateLabel}) at 00:00.`)
      : (bn ? `ছুটির শুভেচ্ছা • আগামী ${nextDayName} (${nextDateLabel}) রাত ০০:০০ থেকে নতুন দরস সূচি শুরু হবে।` : `Happy Holiday • Regular class schedule resumes on ${nextDayName} (${nextDateLabel}) at 00:00.`)
  };
};

renderHolidaySlide62 = function (an) {
  const bn = isBn87();
  const hi = getActiveHolidayInfo62(an.bdt);
  const had = resolveMonthlyHadithForToday(an.bdt);
  const isImg = Boolean(had && had.text && isTvHadisImage105(had.text));

  let hadisInnerHtml = "";
  if (isImg) {
    const rawSrc = had.text.slice(4);
    const cacheKey = "v63_" + rawSrc;
    const cachedSrc = tvHadisDarkCache52.has(cacheKey) ? tvHadisDarkCache52.get(cacheKey) : rawSrc;
    hadisInnerHtml = `
      <div class="tv-hol63-pdf-wrap">
        <img id="tvHolHadisPdfImg62" crossorigin="anonymous" src="${esc(cachedSrc)}" data-raw-src="${esc(rawSrc)}" data-hstyle="dark" alt="Weekly Hadith" class="tv-hol63-pdf-img ${tvHadisDarkCache52.has(cacheKey) ? "is-converted-63" : "is-dark-pending-63"}" />
      </div>`;
  } else {
    hadisInnerHtml = `
      <div class="tv-hol63-ar">${esc((had && had.text) || tvConfig.hadisAr || "")}</div>
      ${tvConfig.hadisBn ? `<div class="tv-hol63-sep" aria-hidden="true">❖ ۞ ❖</div><div class="tv-hol63-bn">${esc(tvConfig.hadisBn)}</div>` : ""}`;
  }

  return {
    totalPages: 1,
    durMs: 20000,
    slideMode: "holiday",
    confetti: false,
    redzone: false,
    stinger: hi.isSunday ? (bn ? "রবিবার • ছুটির দিন" : "SUNDAY • HOLIDAY") : (bn ? "মাদ্রাসা ছুটির দিন" : "OFFICIAL HOLIDAY"),
    html: `<div class="tv-slide-wrap">
      <div id="tvHolidayStageRoot62" class="tv-hol63-split">
        <div class="tv-hol63-left tv-stagger" style="--d:0ms;">
          <div class="tv-hol63-card">
            <div class="tv-mp-sheen" aria-hidden="true"></div>
            <span class="tv-mushaf-cor tl"></span><span class="tv-mushaf-cor tr"></span>
            <span class="tv-mushaf-cor bl"></span><span class="tv-mushaf-cor br"></span>
            <div class="tv-hol63-emblem-wrap">
              <div class="tv-hol-emblem-glow"></div>
              <img src="tv-assets/tv-3d-pazar-emblem.png?v=63" alt="" class="tv-hol63-emblem-img" />
            </div>

            <div id="tvHolTitle62" class="tv-hol63-title">${esc(hi.title)}</div>
            <div class="tv-hol63-sub">${esc(hi.subtitle)}</div>
            <div class="tv-hol-orn-divider" aria-hidden="true">❖ ۞ ❖</div>

            <div class="tv-hol63-cd-pill">
              <div class="tv-hol63-cd-row">
                <div id="tvHolNextLine62" class="tv-hol63-next-txt">${esc(hi.nextLine)}</div>
                <div class="tv-hol63-cd-right">
                  <span class="tv-hol63-cd-lbl">${bn ? "বাকি সময়:" : "TIME REMAINING:"}</span>
                  <span id="tvHolCountdown62" class="tv-hol63-cd-val">${esc(hi.countdownText)}</span>
                </div>
              </div>
              <div class="tv-hol-prog-rail">
                <div id="tvHolProgFill62" class="tv-hol-prog-fill" style="width:${hi.pct}%;"></div>
              </div>
            </div>

            <div id="tvHolFootNote62" class="tv-hol63-foot">${esc(hi.footNote)}</div>
          </div>
        </div>

        <div class="tv-hol63-right tv-stagger" style="--d:110ms;">
          <div class="tv-hol63-mushaf">
            <span class="tv-mushaf-cor tl"></span><span class="tv-mushaf-cor tr"></span>
            <span class="tv-mushaf-cor bl"></span><span class="tv-mushaf-cor br"></span>
            <div class="tv-hol63-hadis-ribbon">${bn ? "۞ সাপ্তাহিক হাদিস শরীফ ۞" : "۞ HADITH OF THE WEEK ۞"}</div>
            <div class="tv-hol63-hadis-badge">${esc((had && had.badge) || (bn ? "সাপ্তাহিক হাদিস" : "WEEKLY HADITH"))}</div>
            <div class="tv-hol63-hadis-body">${hadisInnerHtml}</div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// 14) BASE `renderSlideHtml` OVERRIDE FOR `stars`, `weekly_1`, `weekly_2`, `manevi`, `hadis_gallery`, AND CLASSIC `today`
const _origRenderSlide87 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  syncStaticTvShellLang87(false);
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const baseDur = (tvConfig.slideSec || 16) * 1000;

  if (key === "today" && tvConfig.s1HudMode === "classic") {
    const R = 54, C = 2 * Math.PI * R;
    const totalPages = Math.max(1, Math.ceil(an.groupStatuses.length / 6));
    const slice = an.groupStatuses.slice((subPage % totalPages) * 6, ((subPage % totalPages) + 1) * 6);
    return {
      totalPages, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false,
      stinger: bn ? "আজকের লাইভ পরিস্থিতি" : "LIVE DAILY STATUS",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.chart}</span><span>${bn ? "আজকের লাইভ সবক পরিস্থিতি" : "TODAY'S LIVE RECITATION STATUS"}</span></div><span class="tv-slide-pill">${an.allGroupsDone ? (bn ? "সকল হাজিরা সম্পন্ন" : "All Attendance Complete") : (bn ? `${an.waitingGroups.length}টি গ্রুপ অপেক্ষমাণ` : `${an.waitingGroups.length} Groups Pending`)}</span></div><div class="tv-s1-grid"><div class="tv-s1-left"><div class="tv-panel tv-ring-card tv-stagger" style="--d:0ms;"><div class="tv-ring-wrap"><svg class="tv-ring-svg" viewBox="0 0 136 136"><defs><linearGradient id="tvGoldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="100%" stop-color="#e5b94c"/></linearGradient></defs><circle class="tv-ring-bg" cx="68" cy="68" r="${R}"/><circle class="tv-ring-fg" cx="68" cy="68" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - an.haf.pct / 100)).toFixed(1)}"/></svg><div class="tv-ring-center-val">%${an.haf.pct}</div></div><div><div class="tv-ring-title">${bn ? "হিফয ও হিফয বি" : "HIFZ &amp; HIFZ B"}</div><div class="tv-ring-pct">%${an.haf.pct} ${bn ? "সম্পন্ন" : "Completed"}</div><div class="tv-ring-meta"><span class="is-green">${bn ? "সম্পন্ন" : "Done"}: <strong>${an.haf.verdi}</strong></span><span class="is-red">${bn ? "বাকি" : "Pending"}: <strong>${an.haf.vermedi}</strong></span><span>${bn ? "ছুটি" : "Leave"}: <strong>${an.haf.izin}</strong></span></div></div></div><div class="tv-panel tv-ring-card tv-stagger" style="--d:140ms;"><div class="tv-ring-wrap"><svg class="tv-ring-svg" viewBox="0 0 136 136"><defs><linearGradient id="tvEmeraldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><circle class="tv-ring-bg" cx="68" cy="68" r="${R}"/><circle class="tv-ring-fg is-hz" cx="68" cy="68" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - an.hz.pct / 100)).toFixed(1)}"/></svg><div class="tv-ring-center-val">%${an.hz.pct}</div></div><div><div class="tv-ring-title">${bn ? "নাযেরা বিভাগ" : "NAZERA DEPARTMENT"}</div><div class="tv-ring-pct">%${an.hz.pct} ${bn ? "সম্পন্ন" : "Completed"}</div><div class="tv-ring-meta"><span class="is-green">${bn ? "সম্পন্ন" : "Done"}: <strong>${an.hz.verdi}</strong></span><span class="is-red">${bn ? "বাকি" : "Pending"}: <strong>${an.hz.vermedi}</strong></span><span>${bn ? "ছুটি" : "Leave"}: <strong>${an.hz.izin}</strong></span></div></div></div><div class="tv-panel tv-s1-banner tv-stagger" style="--d:280ms;"><div class="tv-s1-sum-big">${esc(an.allGroupsDone ? (bn ? "আজ সকল গ্রুপের হাজিরা সম্পন্ন হয়েছে!" : "All groups have completed today's attendance!") : (bn ? `${an.waitingGroups.length}টি গ্রুপের হাজিরা এখনো বাকি রয়েছে।` : `${an.waitingGroups.length} groups have not submitted attendance yet.`))}</div><div class="tv-s1-sum-sub">${bn ? "উস্তাযগণ হাজিরা চিহ্নিত করার সাথে সাথেই স্ক্রিন আপডেট হয়।" : "Broadcast updates in real time as teachers submit attendance."}</div></div></div><div class="tv-panel" style="display:flex;flex-direction:column;"><div class="tv-panel-kicker"><span>${bn ? "গ্রুপভিত্তিক হাজিরা পরিস্থিতি" : "GROUP ATTENDANCE STATUS"}</span></div><div class="tv-group-status-list">${slice.map((g, i) => `<div class="tv-grp-row ${g.waiting ? "is-waiting" : (g.vermedi === 0 ? "is-perfect" : "")} tv-stagger-left" style="--d:${i * 120}ms;"><div class="tv-grp-name"><span>${esc(g.title)}</span><span class="tv-grp-nevi">${esc(trNevi87(g.neviLabel, lang))}</span></div><span class="tv-status-pill ${g.waiting ? "is-wait" : (g.vermedi === 0 ? "is-ok" : "is-bad")}">${g.waiting ? (bn ? "অপেক্ষমাণ" : "Awaiting") : (g.vermedi === 0 ? (bn ? `শতভাগ (${g.verdi}/${g.total})` : `Full Roster (${g.verdi}/${g.total})`) : (bn ? `${g.vermedi} জন বাকি` : `${g.vermedi} Pending`))}</span></div>`).join("")}</div></div></div></div>`
    };
  }

  if (key === "stars") {
    const totalPages = Math.max(1, Math.ceil(an.weeklyStars.length / 10));
    const slice = an.weeklyStars.slice((subPage % totalPages) * 10, ((subPage % totalPages) + 1) * 10);
    return {
      totalPages, durMs: baseDur, slideMode: "stars", confetti: slice.length > 0, redzone: false,
      stinger: bn ? "সাপ্তাহিক তারকা" : "STARS OF THE WEEK",
      html: `<div class="tv-slide-wrap"><div class="tv-stars-stage"><div class="tv-stars-hero"><div class="tv-stars-title">${bn ? "সাপ্তাহিক তারকা • শতভাগ সফল" : "STARS OF THE WEEK • 100% PERFECT"}</div><div class="tv-stars-sub">${bn ? `মাশাআল্লাহ! ${an.weeklyStars.length} জন ছাত্র${totalPages > 1 ? ` • পৃষ্ঠা ${(subPage % totalPages) + 1}/${totalPages}` : ""}` : `MashaAllah! ${an.weeklyStars.length} Students${totalPages > 1 ? ` • Page ${(subPage % totalPages) + 1}/${totalPages}` : ""}`}</div></div>${slice.length ? `<div class="tv-stars-grid-10">${slice.map((st, i) => `<div class="tv-star-card is-compact tv-stagger" data-spot="${i}" style="--d:${i * 70}ms;"><div class="tv-star-wreath-sm"><div class="tv-star-avatar-sm">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" onerror="this.style.display='none';"/>` : `<div class="tv-coin-avatar">${esc(getInitials(st.name))}</div>`}</div><img src="tv-assets/tv-frame-gold.png" alt="" class="tv-gold-frame-img"/></div><div class="tv-star-name-sm">${esc(st.name)}</div><div class="tv-star-meta-sm">${esc(trStarMeta87(st.meta, lang))}</div></div>`).join("")}</div>` : `<div class="tv-center-state"><div class="tv-center-title">${bn ? "সাপ্তাহিক তারকা তালিকা প্রস্তুত হচ্ছে" : "Preparing Stars of the Week"}</div></div>`}</div></div>`
    };
  }

  if (key === "weekly_1" || key === "weekly_2") {
    const isS2 = key === "weekly_2";
    const srcList = isS2 ? an.weeklyFlagged.slice().sort((a, b) => b.weeklyVermedi - a.weeklyVermedi || b.streak - a.streak) : an.weeklyFlagged;
    const totalPages = Math.max(1, Math.ceil(srcList.length / 8));
    const slice = srcList.slice((subPage % totalPages) * 8, ((subPage % totalPages) + 1) * 8);
    const title = isS2
      ? (bn ? "সাপ্তাহিক সতর্ক তালিকা • বিশেষ তদারকি" : "WEEKLY WATCHLIST • PRIORITY FOLLOW-UP")
      : (bn ? "এই সপ্তাহে যাদের সবক বাকি • ফলো-আপ বোর্ড" : "WEEKLY FOLLOW-UP • MISSED RECITATIONS");
    if (!slice.length) {
      return {
        totalPages: 1, durMs: Math.round(baseDur * 1.5), slideMode: "normal", confetti: true, redzone: false,
        stinger: bn ? "সাপ্তাহিক ফলো-আপ" : "WEEKLY FOLLOW-UP",
        html: `<div class="tv-slide-wrap"><div class="tv-center-state"><div class="tv-center-title">${bn ? "মাশাআল্লাহ • এই সপ্তাহে কারো সবক বাকি নেই!" : "MASHA'ALLAH • ZERO MISSED LESSONS THIS WEEK!"}</div></div></div>`
      };
    }
    return {
      totalPages, durMs: Math.round(baseDur * 1.5), slideMode: "normal", confetti: false, redzone: false,
      stinger: isS2 ? (bn ? "সতর্ক তালিকা" : "WEEKLY WATCHLIST") : (bn ? "সাপ্তাহিক ফলো-আপ" : "WEEKLY FOLLOW-UP"),
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico is-red">${ICONS.alert}</span><span>${esc(title)}</span></div><span class="tv-slide-pill">${bn ? `${srcList.length} জন${totalPages > 1 ? ` • পৃষ্ঠা ${(subPage % totalPages) + 1}/${totalPages}` : ""} • ${isS2 ? "২/২" : "১/২"}` : `${srcList.length} Students${totalPages > 1 ? ` • Page ${(subPage % totalPages) + 1}/${totalPages}` : ""} • ${isS2 ? "2/2" : "1/2"}`}</span></div><div class="tv-weekly-grid">${slice.map((st, i) => {
        const b = getBadge(st, true);
        const locDays = trMissedDays87(st.missedDays, lang);
        return `<div class="tv-weekly-row ${b.cls} tv-stagger-left" style="--d:${i * 90}ms;"><div class="tv-weekly-left">${st.photoUrl ? `<img src="${esc(st.photoUrl)}" class="tv-mini-avatar" onerror="this.style.display='none';"/>` : `<div class="tv-mini-avatar">${esc(getInitials(st.name))}</div>`}<div><div class="tv-weekly-name">${esc(st.name)}</div><div class="tv-weekly-grp">${esc(st.groupTitle)} • ${esc(trNevi87(st.neviLabel, lang))}</div>${locDays.length ? `<div class="tv-weekly-days">${bn ? "দিন:" : "Days:"} ${esc(locDays.join(", "))}</div>` : ""}</div></div><span class="tv-alert-chip ${b.cls}">${esc(b.text)}</span></div>`;
      }).join("")}</div></div>`
    };
  }

  if (key === "manevi") {
    const m = an.manevi;
    const rawMevzu = (m.mevzu === "Haftalık Manevi Sohbet" || m.mevzu === "İtaat, Teslimiyet ve Büyüklere Muhabbetin Ehemmiyeti")
      ? (m.mevzu === "Haftalık Manevi Sohbet"
          ? (bn ? "সাপ্তাহিক তরবিয়তি বয়ান ও নসিহত" : "Weekly Spiritual Discourse & Guidance")
          : (bn ? "আনুগত্য, আত্মসমর্পণ ও বড়দের প্রতি শ্রদ্ধার গুরুত্ব" : "The Importance of Obedience, Sincerity & Respect for Elders"))
      : m.mevzu;
    const cStudent = m.cumaStudent === "Görevli Talebe" ? (bn ? "মনোনীত ছাত্র" : "Assigned Student") : m.cumaStudent;
    const cGrp = String(m.cumaGroup || "")
      .replace(/\bHafızlık B\b/g, bn ? "হিফয বি" : "Hifz B")
      .replace(/\bHafızlık\b/g, bn ? "হিফয" : "Hifz")
      .replace(/\bHazırlık\b/g, bn ? "নাযেরা" : "Nazera");
    return {
      totalPages: 1, durMs: baseDur, slideMode: "normal", confetti: false, redzone: false,
      stinger: bn ? "তরবিয়তি প্রোগ্রাম" : "SPIRITUAL PROGRAM",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.mic}</span><span>${bn ? "সাপ্তাহিক আমলি ও তরবিয়তি প্রোগ্রাম" : "WEEKLY SPIRITUAL & TARBIYAH PROGRAM"}</span></div><span class="tv-slide-pill">${bn ? `সপ্তাহ ${m.weekNo}` : `WEEK ${m.weekNo}`}</span></div><div class="tv-manevi-layout"><div class="tv-panel tv-manevi-hero"><div class="tv-manevi-kicker">${bn ? "বুধবারের তরবিয়তি বয়ান" : "SPIRITUAL DISCOURSE (SOHBET)"}</div><div class="tv-manevi-mevzu">${esc(rawMevzu)}</div><div class="tv-manevi-speaker">${bn ? "আলোচক উস্তায:" : "Speaker:"} ${esc(m.sohbetHoca)}</div></div><div class="tv-manevi-duties"><div class="tv-panel tv-manevi-duty-card"><div class="tv-duty-lbl">${bn ? "মঙ্গলবার • কুরআন তিলাওয়াত" : "TUESDAY • QUR'AN RECITATION"}</div><div class="tv-duty-person">${esc(m.saliHoca)}</div></div><div class="tv-panel tv-manevi-duty-card is-highlight"><div class="tv-duty-lbl">${bn ? "বৃহস্পতিবার • কাসিদাতুল বুরদাহ" : "THURSDAY • QASIDAH BURDAH"}</div><div class="tv-duty-person">${esc(m.burdeHoca)}</div></div><div class="tv-panel tv-manevi-duty-card"><div class="tv-duty-lbl">${bn ? "শুক্রবার • কুরআন তিলাওয়াত" : "FRIDAY • QUR'AN RECITATION"}</div><div class="tv-duty-person">${esc(cStudent)}</div><div class="tv-duty-sub">${esc(cGrp)}</div></div></div></div></div>`
    };
  }

  if (key === "hadis_gallery") {
    const had = resolveMonthlyHadithForToday(an.bdt);
    const isImg = isTvHadisImage105(had.text);
    const gal = tvConfig.gallery.length ? tvConfig.gallery : [{ img: "medrese.jpg", caption: "" }];
    const g = gal[tvGalleryIdx % gal.length];
    return {
      totalPages: 1, durMs: Math.max(baseDur, gal.length > 1 ? 15000 : baseDur), slideMode: "normal", confetti: false, redzone: false,
      stinger: bn ? "হাদিস ও স্মৃতি" : "HADITH & MEMORIES",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">${ICONS.book}</span><span>${bn ? "সাপ্তাহিক হাদিস শরীফ ও মাদ্রাসার স্মৃতি" : "HADITH OF THE WEEK &amp; MADRASAH MEMORIES"}</span></div><span class="tv-slide-pill">${esc(had.badge)}</span></div><div class="tv-hg-grid"><div class="tv-panel tv-hadis-card">${isImg ? `<div class="tv-hadis-img-wrap"><img src="${esc(had.text.slice(4))}" class="tv-hadis-img"/></div>` : `<div class="tv-hadis-ar">${esc(had.text)}</div>`}<div class="tv-hadis-ornament-line">❖ ۞ ❖</div>${tvConfig.hadisBn ? `<div class="tv-hadis-bn-box"><div class="tv-hadis-lang">বাংলা অর্থ</div><div class="tv-hadis-bn">${esc(tvConfig.hadisBn)}</div></div>` : ""}</div><div class="tv-panel tv-gallery-card"><div class="tv-gallery-photo-wrap"><img id="tvGallerySlideImg" src="${esc(g.img)}" class="tv-gallery-img"/><span id="tvGalleryCounter" class="tv-gallery-counter">${(tvGalleryIdx % gal.length) + 1}/${gal.length}</span><div id="tvGalleryCaption" class="tv-gallery-caption">${esc(cleanGalleryCaption87(g.caption))}</div></div></div></div></div>`
    };
  }

  return _origRenderSlide87(key, an, subPage);
};

// Demo language selector (`#demoHsLangSel74`) now switches the ENTIRE TV (Auto / English / বাংলা) immediately!
if (IS_DEMO_MODE && $("demoHsLangSel74")) {
  $("demoHsLangSel74").addEventListener("change", (e) => {
    tvDemoHsLangPref74 = e.target.value || "auto";
    syncStaticTvShellLang87(true);
    updateHeaderClockAndTicker(computeAllTvAnalytics());
    updateIst50OverlaysAndModes();
    showCurrentSlide(false, false);
  });
}


// ============================================================================
// SUB-SECOND REMOTE HP -> TV BROADCAST RECEIVER + ANTI-DROP `pollTvConfigFast78`
// ============================================================================
const TV_FAST_REMOTE_TOPIC_87 = "realtime:farukiye_tv_remote";
let _lastFastPacketTs87 = 0;
let _fastCfgNeedsRepoll87 = false;

async function applyFastRemotePacket87(packet) {
  if (!packet || typeof packet !== "object") return;
  const pts = Number(packet.ts) || 0;
  if (pts && pts <= _lastFastPacketTs87) return;
  if (pts) _lastFastPacketTs87 = pts;

  const dm = (packet.deltaMeta && typeof packet.deltaMeta === "object") ? packet.deltaMeta : {};
  if (packet.tickerText !== undefined) {
    tvConfig.tickerText = String(packet.tickerText || "").trim();
  }

  // Merge lightweight `_meta` delta straight into active `tvConfig` in 0ms!
  if ("guest_mode" in dm) tvConfig.guestMode = Boolean(dm.guest_mode);
  if ("special_notice" in dm) tvConfig.specialNotice = (dm.special_notice && typeof dm.special_notice === "object") ? dm.special_notice : null;
  if ("namaz_override" in dm) tvConfig.namazOverride = (dm.namaz_override && typeof dm.namaz_override === "object") ? dm.namaz_override : null;
  if ("ders_override" in dm) tvConfig.dersOverride = (dm.ders_override && typeof dm.ders_override === "object") ? dm.ders_override : null;
  if ("holiday_override" in dm) tvConfig.holidayOverride = (dm.holiday_override && typeof dm.holiday_override === "object") ? dm.holiday_override : null;
  if ("sleep_override" in dm) tvConfig.sleepOverride = (dm.sleep_override && typeof dm.sleep_override === "object") ? dm.sleep_override : null;
  if ("ders_theme" in dm) tvConfig.dersTheme = String(dm.ders_theme || "rotate");
  if ("vocab_concept" in dm) tvConfig.vocabConcept = String(dm.vocab_concept || "iznik");
  if ("tv_lang_mode" in dm) {
    const lm = String(dm.tv_lang_mode || "auto").toLowerCase();
    tvConfig.tvLangMode = (lm === "en" || lm === "bn") ? lm : "auto";
    syncStaticTvShellLang87(true);
  }
  if ("morning_start" in dm) tvConfig.morningStart = String(dm.morning_start || "05:30");
  if ("morning_end" in dm) tvConfig.morningEnd = String(dm.morning_end || "11:45");
  if ("morning_enabled" in dm) tvConfig.morningEnabled = dm.morning_enabled !== false;
  if ("sleep_start" in dm) tvConfig.sleepStart = String(dm.sleep_start || "21:45");
  if ("sleep_end" in dm) tvConfig.sleepEnd = String(dm.sleep_end || "04:45");
  if ("sleep_enabled" in dm) tvConfig.sleepEnabled = dm.sleep_enabled !== false;
  if (dm.hs_config && typeof dm.hs_config === "object") {
    tvConfig.hsConfig = { ...(tvConfig.hsConfig || {}), ...dm.hs_config };
    const pNonce = Number(tvConfig.hsConfig.previewNonce) || 0;
    if (pNonce && pNonce !== _lastPreviewNonce79) {
      _tvHsDidCountdown75 = false;
      _lastPreviewNonce79 = pNonce;
    }
  }

  // Execute instant `remote_cmd` (`prev`, `next`, `toggle_pause`, `hard_reload`, `refresh`, `jump_video`)!
  if (dm.remote_cmd && dm.remote_cmd.ts) {
    const rts = Number(dm.remote_cmd.ts) || 0;
    if (rts > tvLastRemoteTs50) {
      tvLastRemoteTs50 = rts;
      tvConfig.remoteCmd = dm.remote_cmd;
      const act = dm.remote_cmd.action;
      if (act === "hard_reload") {
        await executeRemoteHardReload79();
        return;
      }
      if (tvUnlocked && window._tvCoreDataLoaded80) {
        if (act === "next") { $("tvNextSlideBtn")?.click(); return; }
        if (act === "prev") { $("tvPrevSlideBtn")?.click(); return; }
        if (act === "toggle_pause") { $("tvPauseBtn")?.click(); return; }
        if (act === "refresh") { showCurrentSlide(false, false); return; }
        if (act === "jump_video" && tvConfig.specialVideoUrl) {
          tvDemoForceMorning50 = false;
          tvSlides = buildActiveSlidesList(computeAllTvAnalytics());
          const vIdx = tvSlides.indexOf("video");
          if (vIdx >= 0) { tvSlideIdx = vIdx; showCurrentSlide(true, true); return; }
        }
      }
    }
  }

  // Immediately update Sleep / Namaz / Notice / Guest overlays!
  const prevLang93 = document.body.getAttribute("data-tv-lang") || "";
  tvConfigSig54 = getTvConfigSig54();
  invalidateTvAnalyticsCache75();
  const seqBeforeOv93 = window._tvRenderSeq93 || 0;
  updateIst50OverlaysAndModes();
  const ovTriggeredRender93 = (window._tvRenderSeq93 || 0) !== seqBeforeOv93;

  if (!tvUnlocked || !window._tvCoreDataLoaded80) return;
  if (!isTvScreenSuspended79()) {
    updateHeaderClockAndTicker(computeAllTvAnalytics());
    if (!ovTriggeredRender93) {
      const forceImmediate93 = Boolean(
        ("tv_lang_mode" in dm && (document.body.getAttribute("data-tv-lang") || "") !== prevLang93) ||
        ("ders_theme" in dm) ||
        ("vocab_concept" in dm) ||
        ("video_bonus_cfg" in dm) ||
        ("special_video_patch" in dm) ||
        ("hs_config" in dm) ||
        ("guest_mode" in dm)
      );
      if (typeof syncSlideOnConfigChange93 === "function") syncSlideOnConfigChange93(forceImmediate93);
      else showCurrentSlide(false, false);
    }
  }
}

// Upgrade `connectRealtimeSocket` to ALSO subscribe to `realtime:farukiye_tv_remote` broadcast topic!
connectRealtimeSocket = function () {
  if (IS_DEMO_MODE || !TV_SUPABASE_URL || !TV_SUPABASE_ANON_KEY) return;
  if (rtSocket && (rtSocket.readyState === 0 || rtSocket.readyState === 1)) return;
  try {
    const wsUrl = TV_SUPABASE_URL.replace(/^http/, "ws").replace(/\/rest\/v1\/?$/, "")
      + `/realtime/v1/websocket?apikey=${encodeURIComponent(TV_SUPABASE_ANON_KEY)}&vsn=1.0.0`;
    const ws = new WebSocket(wsUrl);
    rtSocket = ws;
    _rtLastActivityMs78 = Date.now();
    ws.onopen = () => {
      _rtLastActivityMs78 = Date.now();
      ["attendance_logs", "hazirlik_ezber_logs", "tv_config", "hadith_schedules"].forEach((tbl, idx) => {
        try {
          ws.send(JSON.stringify({
            topic: `realtime:public:${tbl}`,
            event: "phx_join",
            payload: { config: { broadcast: { self: false }, postgres_changes: [{ event: "*", schema: "public", table: tbl }] } },
            ref: `r${idx + 1}`
          }));
        } catch (_) {}
      });
      // Join direct sub-second Remote HP -> TV broadcast channel (no SQL publication needed!)
      try {
        ws.send(JSON.stringify({
          topic: TV_FAST_REMOTE_TOPIC_87,
          event: "phx_join",
          payload: { config: { broadcast: { self: false, ack: false } } },
          ref: "r_fast_87"
        }));
      } catch (_) {}

      clearInterval(rtHeartbeatTimer);
      rtHeartbeatTimer = setInterval(() => {
        try {
          if (ws.readyState === 1) {
            ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" }));
          }
        } catch (_) {}
      }, 20000);
    };
    ws.onmessage = (ev) => {
      _rtLastActivityMs78 = Date.now();
      try {
        const msg = JSON.parse(ev.data);
        if (msg.topic === TV_FAST_REMOTE_TOPIC_87 && msg.event === "broadcast") {
          const inner = (msg.payload && msg.payload.payload) ? msg.payload.payload : msg.payload;
          void applyFastRemotePacket87(inner);
          return;
        }
        if (msg.event === "postgres_changes") {
          const tbl = msg.payload?.data?.table || msg.payload?.table || String(msg.topic || "").split(":").pop() || "";
          if (tbl === "tv_config") {
            void pollTvConfigFast78(true);
          } else if (tbl === "hadith_schedules") {
            if (typeof refreshHadithOnly80 === "function") void refreshHadithOnly80(true);
          } else if (tbl === "attendance_logs" || tbl === "hazirlik_ezber_logs") {
            if (typeof scheduleRealtimeLogRefresh99 === "function") scheduleRealtimeLogRefresh99(true, false);
            else void refreshLoop(false, true);
          } else if (tbl) {
            if (typeof scheduleRealtimeLogRefresh99 === "function") scheduleRealtimeLogRefresh99(false, true);
            else void refreshLoop(false, false);
          }
        }
      } catch (_) {}
    };
    ws.onerror = () => {
      try { ws.close(); } catch (_) {}
    };
    ws.onclose = () => {
      if (rtSocket === ws) rtSocket = null;
      clearInterval(rtHeartbeatTimer);
      clearTimeout(rtRetryTimer);
      rtRetryTimer = setTimeout(connectRealtimeSocket, 4500);
    };
  } catch (_) {}
};

// Re-connect once so an already-created socket immediately upgrades to join `TV_FAST_REMOTE_TOPIC_87`
if (!IS_DEMO_MODE && rtSocket) {
  try { rtSocket.close(); } catch (_) {}
  rtSocket = null;
  setTimeout(() => { connectRealtimeSocket(); }, 120);
}

// Anti-Drop Wrapper on `pollTvConfigFast78`: if a signal arrives while a poll is already in-flight,
// queue an immediate follow-up poll instead of dropping the update!
const _origPollFast87 = pollTvConfigFast78;
let _fastCfgRepollForce99 = false;
pollTvConfigFast78 = async function (forceFull = false) {
  if (_fastCfgPolling78) {
    _fastCfgNeedsRepoll87 = true;
    if (forceFull) _fastCfgRepollForce99 = true;
    return;
  }
  try {
    await _origPollFast87(forceFull);
  } finally {
    if (_fastCfgNeedsRepoll87) {
      const nextForce = _fastCfgRepollForce99;
      _fastCfgNeedsRepoll87 = false;
      _fastCfgRepollForce99 = false;
      setTimeout(() => { void pollTvConfigFast78(nextForce); }, 1500);
    }
  }
};

// [ist98] Single clean 10s fallback heartbeat (WS + REST Broadcast handles instant <1s commands)
setInterval(() => {
  if (!IS_DEMO_MODE) void pollTvConfigFast78();
}, 10000);

// Initialize static shell language immediately
syncStaticTvShellLang87(true);


// ============================================================================
// v=ist78 / ist98 DEEP-AUDIT BILINGUAL & REMOTE ANTI-DOUBLE-JUMP PATCHES (TV):
// - Fix #1A: `getActiveHsLang74()` honors `tvConfig.tvLangMode` (`en` / `bn` / `auto`)
// - Fix #1B: Hafta Sonu English dictionary removes Turkish `HAFIZLIK / HAZIRLIK` terms
// - Fix #1C: Hafta Sonu Babak 3 `juzLbl` & `weekMilestones` localized to EN / BN
// - Fix #1D: Hafta Sonu Babak 5 Video sound pill & default video title localized to EN / BN
// - Fix #5: Anti-double-jump remote command deduplicator (350ms action debounce + ts lock)
// ============================================================================

// Fix #1B: Polish Hafta Sonu English dictionary so zero Turkish terms remain
Object.assign(HS74_I18N.en, {
  b1Sub: "Full Monday–Saturday wrap-up of Hifz & Nazera recitation progress",
  hafLabel: "HIFZ DEPARTMENT",
  hzLabel: "NAZERA RECITATION",
  overallSub: "Hifz + Nazera Combined Score"
});
Object.assign(HS74_I18N.bn, {
  hafLabel: "হিফয বিভাগ",
  hzLabel: "নাযেরা বিভাগ",
  overallSub: "হিফয ও নাযেরা সম্মিলিত ফলাফল"
});

// Fix #1A: Make Hafta Sonu obey Remote HP `🌐 TV Dili` lock (`en` / `bn`) as well as Demo selector!
getActiveHsLang74 = function () {
  if (IS_DEMO_MODE && (tvDemoHsLangPref74 === "en" || tvDemoHsLangPref74 === "bn")) {
    return tvDemoHsLangPref74;
  }
  if (tvConfig && (tvConfig.tvLangMode === "en" || tvConfig.tvLangMode === "bn")) {
    return tvConfig.tvLangMode;
  }
  return HS74_LANG_ORDER[tvHsLangCycleIdx74 % HS74_LANG_ORDER.length];
};

// Fix #1C: Translate Babak 3 `juzLbl` & `weekMilestones` labels cleanly into active EN / BN!
function trMilestoneLabel88(rawLbl, lang) {
  const bn = lang === "bn";
  return String(rawLbl || "")
    .replace(/(\d+)\.\s*Cüz'e Geçti!?/gi, (_, j) => bn ? `${j} নং পারায় উন্নীত!` : `Advanced to Juz ${j}!`)
    .replace(/(\d+)\.\s*Cüz/gi, (_, j) => bn ? `${j} পারা` : `Juz ${j}`)
    .replace(/(\d+)\.\s*Tur'a Geçti!?/gi, (_, t) => bn ? `${t} নং খতম-তুরে উন্নীত!` : `Entered Round ${t}!`)
    .replace(/(\d+)\.\s*Tur/gi, (_, t) => bn ? `${t} নং তুর` : `Round ${t}`)
    .replace(/\bHafız Oldu!?\b/gi, bn ? "হিফয সম্পন্ন!" : "Completed Hifz!")
    .replace(/\bHatim\b/gi, bn ? "খতম" : "Khatm");
}

const _origComputeHs88 = computeHaftaSonuAnalytics74;
computeHaftaSonuAnalytics74 = function (an) {
  const hs = _origComputeHs88(an);
  const lang = getActiveHsLang74();
  const bn = lang === "bn";
  if (Array.isArray(hs.stars)) {
    hs.stars = hs.stars.map(st => {
      let jLbl = String(st.juzLbl || "");
      if (/HAZIRLIK/i.test(jLbl)) jLbl = bn ? "🌱 নাযেরা" : "🌱 NAZERA";
      else if (/HAFIZ/i.test(jLbl)) jLbl = bn ? "👑 হাফেজ" : "👑 HAFIZ";
      else {
        const m = jLbl.match(/(\d+)/);
        if (m) jLbl = bn ? `📖 ${m[1]} পারা` : `📖 JUZ ${m[1]}`;
      }
      return { ...st, juzLbl: jLbl };
    });
  }
  if (Array.isArray(hs.weekMilestones)) {
    hs.weekMilestones = hs.weekMilestones.map(m => ({
      ...m,
      label: trMilestoneLabel88(m.label, lang)
    }));
  }
  return hs;
};

// Fix #1D: Localize Hafta Sonu Act 5 Video (`renderHsAct5Video74`) sound pill & default Turkish video title!
renderHsAct5Video74 = function (L) {
  const lang = getActiveHsLang74();
  const bn = lang === "bn";
  const hc = tvConfig.hsConfig || DEFAULT_TV_CONFIG.hsConfig;
  const url = String(hc.videoUrl || "").trim();
  const rawTitle = String(hc.videoTitle || "").trim();
  const title = (!rawTitle || /Haftanın Büyük Finali|Özel Video|Hafta Sonu/i.test(rawTitle))
    ? (L && L.b5Title ? L.b5Title : (bn ? "সাপ্তাহিক ফাইনাল বিশেষ ভিডিও" : "WEEKEND FINALE SPECIAL VIDEO"))
    : rawTitle;
  const muted = Boolean(hc.videoMuted);
  return {
    totalPages: 1,
    durMs: 300000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    isVideo: true,
    stinger: title,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(title)}</span></div>
        <span id="tvVideoLivePill" class="tv-slide-pill">${esc((L && L.badge) || (bn ? "🎬 ভিডিও চলছে" : "🎬 VIDEO PLAYING"))}</span>
      </div>
      <div class="tv-video-theater">
        <div class="tv-video-frame-52">
          <video id="tvSpecialVideoEl" src="${esc(url)}" autoplay playsinline ${muted ? "muted" : ""}></video>
          <span class="tv-video-sound-pill">${muted ? (bn ? "🔇 নিঃশব্দ" : "🔇 Muted") : (bn ? "🔊 সশব্দ" : "🔊 Sound On")}</span>
          <div class="tv-video-bar-wrap">
            <span id="tvVideoTimeLbl" class="tv-video-time-lbl">00:00 / --:--</span>
            <div class="tv-video-prog-rail"><div id="tvVideoProgFill" class="tv-video-prog-fill"></div></div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// Fix #5: Anti-double-jump guard on `tvPrevSlideBtn`, `tvNextSlideBtn`, and `tvPauseBtn`
// when both Instant Broadcast + DB PATCH arrive within milliseconds, plus clean Demo button reset!
let _lastRemoteExecAct88 = "";
let _lastRemoteExecMs88 = 0;

const _origApplyFastPacket88 = applyFastRemotePacket87;
applyFastRemotePacket87 = async function (packet) {
  if (packet && packet.deltaMeta && packet.deltaMeta.remote_cmd) {
    const rc = packet.deltaMeta.remote_cmd;
    const now = Date.now();
    if (rc.action && rc.action === _lastRemoteExecAct88 && (now - _lastRemoteExecMs88) < 350) {
      tvLastRemoteTs50 = Math.max(tvLastRemoteTs50, Number(rc.ts) || 0);
      return;
    }
    _lastRemoteExecAct88 = String(rc.action || "");
    _lastRemoteExecMs88 = now;
  }
  return await _origApplyFastPacket88(packet);
};


// ============================================================================
// v=ist81 / ist98 MASTER TV ENGINE UPGRADE:
// 1) Sabahın İlkleri (`morning`, `morning_top5`, Fastest Group, Morning Flashes)
//    strictly exclusive to `Hafızlık` & `Hafızlık B` (excludes `Hazırlık`, while
//    preserving 30-Day `En Uzun Seri` streaks across all students)
// 2) Instant Non-Disruptive Mute / Unmute Controller (`applyTvLiveMuteState91`)
//    from Remote HP (`🔊 Ses Açık` <-> `🔇 Sessiz`) — mutes/unmutes active video,
//    Hafta Sonu audio & chimes in <1s WITHOUT restarting the active slide/video!
// 3) Video Bonus Lock Mode (`bonus_lock` vs `normal`):
//    - Always placed as the VERY LAST SLIDE in normal slide rotation
//    - Outside window (default 16:15–17:30) or when target unmet: plays 5s silent
//      teaser -> pauses & displays Bilingual 3D Padlock Vault Screen (🔒)
//    - Inside window (16:15–17:30) when ALL Hifz & Hifz B groups completed attendance
//      AND missed count is 0..maxMiss (default 0–6, i.e. < 7): displays Bilingual
//      Golden Bonus Intro (🔓) -> plays FULL VIDEO WITH SOUND until ended!
// ============================================================================

DEFAULT_TV_CONFIG.videoBonusCfg = {
  mode: "bonus_lock",
  startTime: "16:15",
  endTime: "17:30",
  maxMiss: 6
};

function normalizeVideoBonusCfgTv91(raw) {
  const r = (raw && typeof raw === "object") ? raw : {};
  const mode = r.mode === "normal" ? "normal" : "bonus_lock";
  const startTime = /^\d{1,2}:\d{2}$/.test(String(r.startTime || "").trim()) ? String(r.startTime).trim() : "16:15";
  const endTime = /^\d{1,2}:\d{2}$/.test(String(r.endTime || "").trim()) ? String(r.endTime).trim() : "17:30";
  const parsedMax = Number(r.maxMiss);
  const maxMiss = (r.maxMiss !== undefined && r.maxMiss !== "" && Number.isFinite(parsedMax))
    ? Math.min(50, Math.max(0, Math.round(parsedMax)))
    : 6;
  return { mode, startTime, endTime, maxMiss };
}

const _origNormCfg91 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg91(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  out.videoBonusCfg = normalizeVideoBonusCfgTv91(meta.video_bonus_cfg);
  return out;
};

const _origGetSig91 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig91()
    + "|snd91:" + String(tvConfig.soundChime !== false)
    + "|vbc91:" + JSON.stringify(tvConfig.videoBonusCfg || DEFAULT_TV_CONFIG.videoBonusCfg);
};


// --- 1. SABAHIN İLKLERİ STRICTLY FOR HAFIZLIK & HAFIZLIK B ONLY ---
function isTvGroupHafizlik91(gid) {
  const idStr = String(gid || "").trim();
  if (!idStr || idStr.toUpperCase() === "HAZIRLIK") return false;
  const g = (tvGroups || []).find(x => x && x.id === idStr);
  return g ? (normalizeNevi(g.nevi) !== "HAZIRLIK") : true;
}

computeFastestGroupOptionB81 = function (an, earlyList) {
  if (!an || !Array.isArray(an.groupStatuses) || !an.groupStatuses.length) return null;
  const earlySecMap = new Map();
  (earlyList || []).forEach(it => {
    if (it && it.id && Number.isFinite(it.sortSec) && it.sortSec >= 0 && it.sortSec < 86400) {
      earlySecMap.set(it.id, it.sortSec);
    }
  });

  const candidates = [];
  an.groupStatuses.forEach(g => {
    if (!g || g.isHz || !isTvGroupHafizlik91(g.id)) return;
    if (g.waiting || g.vermedi > 0 || g.verdi <= 0) return;
    const sts = (tvStudents || []).filter(s => s && s.group === g.id);
    if (!sts.length) return;

    let sumSec = 0, timeCnt = 0, maxSec = 0;
    for (let i = 0; i < sts.length; i++) {
      const sec = earlySecMap.get(sts[i].id);
      if (Number.isFinite(sec)) {
        sumSec += sec;
        timeCnt++;
        if (sec > maxSec) maxSec = sec;
      }
    }
    if (timeCnt <= 0) return;
    const avgSec = Math.round(sumSec / timeCnt);
    candidates.push({
      id: g.id,
      title: g.title,
      avgSec,
      maxSec,
      verdi: g.verdi,
      time: `Ort. ${fmtSecHhMm(avgSec)}`
    });
  });

  if (!candidates.length) return null;
  candidates.sort((a, b) => (a.avgSec - b.avgSec) || (b.verdi - a.verdi) || (a.maxSec - b.maxSec));
  return candidates[0];
};

const _origComputeMorning91 = computeMorningAndStreaks50;
computeMorningAndStreaks50 = function (an) {
  const res = _origComputeMorning91(an);
  if (!res) return res;

  // Keep ONLY Hafızlık & Hafızlık B students in `earlyList` (Sabahın İlkleri & Morning Top 5)
  const hafStudentIds = new Set(
    (tvStudents || [])
      .filter(s => s && s.id && isTvGroupHafizlik91(s.group))
      .map(s => s.id)
  );
  res.earlyList = (res.earlyList || []).filter(it => it && hafStudentIds.has(it.id));

  // Re-evaluate Fastest Group strictly from Hafızlık & Hafızlık B groups
  const optB = computeFastestGroupOptionB81(an, res.earlyList);
  if (optB) {
    res.fastestGroup = optB;
  } else if (IS_DEMO_MODE && res.fastestGroup && isTvGroupHafizlik91(res.fastestGroup.id || res.fastestGroup.title)) {
    if (res.fastestGroup.time && !String(res.fastestGroup.time).startsWith("Ort.")) {
      res.fastestGroup = { ...res.fastestGroup, time: `Ort. ${res.fastestGroup.time}` };
    }
  } else {
    res.fastestGroup = null;
  }

  return res;
};


// --- 2. LIVE NON-DISRUPTIVE MUTE / UNMUTE ENGINE (`applyTvLiveMuteState91`) ---
const _tvVideoRuntime91 = {
  phase: "none", // "none" | "teaser" | "locked" | "intro" | "unlocked_playing" | "normal_playing"
  timers: []
};

function clearVideoLockTimers91() {
  _tvVideoRuntime91.timers.forEach(t => { clearTimeout(t); clearInterval(t); });
  _tvVideoRuntime91.timers = [];
  _tvVideoRuntime91.phase = "none";
  window._tvVideoHoldPause91 = false;
}

function shouldCurrentVideoOutputSound91() {
  if (tvConfig.soundChime === false) return false;
  const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
  if (curKey === "hs_video") {
    return !Boolean(tvConfig.hsConfig && tvConfig.hsConfig.videoMuted);
  }
  if (curKey === "video") {
    const vbc = normalizeVideoBonusCfgTv91(tvConfig.videoBonusCfg);
    if (vbc.mode === "bonus_lock") {
      // Teaser is ALWAYS silent; Unlocked Bonus Full playback is ALWAYS with sound!
      return _tvVideoRuntime91.phase === "unlocked_playing";
    }
    return tvConfig.specialVideoMuted === false;
  }
  return false;
}

function updateVideoSoundPillDom91(isMutedNow) {
  const pill = document.querySelector(".tv-video-sound-pill");
  if (!pill) return;
  const frameEl = $("tvVideoFrame91");
  const vModeNow = frameEl ? (frameEl.getAttribute("data-vmode91") || "") : "";
  const isBonusLockSlide = vModeNow === "bonus_teaser" || vModeNow === "bonus_unlocked"
    || _tvVideoRuntime91.phase === "teaser" || _tvVideoRuntime91.phase === "locked"
    || _tvVideoRuntime91.phase === "intro" || _tvVideoRuntime91.phase === "unlocked_playing";
  const bn = isBonusLockSlide ? true : isBn87();
  if (_tvVideoRuntime91.phase === "teaser") {
    pill.textContent = bn ? "🔇 ৫ সে. প্রিভিউ (নিঃশব্দ)" : "🔇 5s Teaser (Muted)";
  } else {
    pill.textContent = isMutedNow
      ? (bn ? "🔇 নিঃশব্দ" : "🔇 Muted")
      : (bn ? "🔊 সশব্দ" : "🔊 Sound On");
  }
}

function applyTvLiveMuteState91() {
  const soundOn = tvConfig.soundChime !== false;
  if ($("tvSoundBtn")) $("tvSoundBtn").textContent = soundOn ? "🔔" : "🔕";

  if (!soundOn) {
    if (typeof hsAudio75 !== "undefined") hsAudio75.stopAll();
    if (tvAudioCtx50 && tvAudioCtx50.state === "running") {
      try { tvAudioCtx50.suspend().catch(() => {}); } catch (_) {}
    }
  } else if (tvAudioCtx50 && tvAudioCtx50.state === "suspended") {
    try { tvAudioCtx50.resume().catch(() => {}); } catch (_) {}
  }

  const vid = $("tvSpecialVideoEl");
  if (vid) {
    const wantSound = shouldCurrentVideoOutputSound91();
    vid.muted = !wantSound;
    if (wantSound) {
      vid.volume = 1.0;
      if (!vid.paused && !vid.ended) {
        const p = vid.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            vid.muted = true;
            updateVideoSoundPillDom91(true);
          });
        }
      }
    }
    updateVideoSoundPillDom91(vid.muted);
  }
}

// Keep TV header `#tvSoundBtn` synchronized with `applyTvLiveMuteState91`
$("tvSoundBtn")?.addEventListener("click", () => {
  setTimeout(applyTvLiveMuteState91, 0);
});


// --- 3. VIDEO SLIDE ALWAYS LAST + BONUS LOCK ENGINE (`bonus_lock` vs `normal`) ---
const _origBuildSlides91 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  const list = _origBuildSlides91(an);
  if (!Array.isArray(list) || list.length <= 1) return list;
  if (list[0] && String(list[0]).startsWith("hs_")) return list;

  // Ensure `"video"` is ALWAYS placed at the very end of the regular slide rotation!
  if (list.includes("video")) {
    const filtered = list.filter(k => k !== "video");
    filtered.push("video");
    return filtered;
  }
  return list;
};

function isOverlayBlockingVideo91() {
  return Boolean(
    ($("tvNamazOverlay") && !$("tvNamazOverlay").classList.contains("hidden")) ||
    ($("tvSleepOverlay") && !$("tvSleepOverlay").classList.contains("hidden")) ||
    ($("tvNoticeOverlay") && !$("tvNoticeOverlay").classList.contains("hidden"))
  );
}

function evaluateVideoBonusState91(an) {
  const vbc = normalizeVideoBonusCfgTv91(tvConfig.videoBonusCfg);
  const bdt = (an && an.bdt) || getBdtNow();
  const sSec = parseHhMmToSec(vbc.startTime);
  const eSec = parseHhMmToSec(vbc.endTime);
  const inWindow = (sSec <= eSec)
    ? (bdt.secs >= sSec && bdt.secs < eSec)
    : (bdt.secs >= sSec || bdt.secs < eSec);
  const beforeWindow = (sSec <= eSec) && (bdt.secs < sSec);
  const afterWindow = (sSec <= eSec) && (bdt.secs >= eSec);

  const hafList = ((an && an.groupStatuses) || []).filter(g => g && !g.isHz && isTvGroupHafizlik91(g.id));
  const waitingHaf = hafList.filter(g => g.waiting);
  const hafAllDone = IS_DEMO_MODE
    ? (an ? an.hafGroupsDone !== false : true)
    : (hafList.length > 0 && waitingHaf.length === 0);

  const missCount = Number(an && an.haf ? an.haf.vermedi : 0) || 0;
  const verdiCount = Number(an && an.haf ? an.haf.verdi : 0) || 0;
  const maxMiss = vbc.maxMiss;
  const limitLessThan = maxMiss + 1; // e.g. maxMiss = 6 -> "less than 7 students (0–6)"
  const targetMet = hafAllDone && (missCount <= maxMiss);
  const unlocked = (vbc.mode === "bonus_lock") && inWindow && targetMet;

  return {
    mode: vbc.mode,
    startTime: vbc.startTime,
    endTime: vbc.endTime,
    maxMiss,
    limitLessThan,
    missCount,
    verdiCount,
    hafAllDone,
    waitingHaf,
    inWindow,
    beforeWindow,
    afterWindow,
    targetMet,
    unlocked
  };
}

function buildVideoBonusOverlayCopy91(st, _bnIgnored) {
  const bn = true; // [ist100] Video Bonus Lock slide is strictly Bangla-only!
  if (st.unlocked) {
    return {
      overlayCls: "is-unlocked-intro",
      emblem: "🔓",
      kicker: bn ? "🔓 বোনাস আনলক হয়েছে • লক্ষ্য অর্জিত!" : "🔓 BONUS VIDEO UNLOCKED • TARGET ACHIEVED!",
      title: bn ? "আলহামদুলিল্লাহ! আজকের বিশেষ বোনাস ভিডিও" : "ALHAMDULILLAH! TODAY'S SPECIAL BONUS VIDEO",
      descHtml: bn
        ? `আজ হিফয ও হিফয বি বিভাগে সবক বাকি থাকা ছাত্রের সংখ্যা <strong>${st.limitLessThan} জনের কম</strong> হওয়ায় (মাত্র <strong>${st.missCount} জন</strong> বাকি • লক্ষ্য: ০–${st.maxMiss} জন), পুরস্কার হিসেবে সম্পূর্ণ ভিডিওটি শব্দসহ উপভোগ করুন!`
        : `Because fewer than <strong>${st.limitLessThan} students</strong> missed recitation today (only <strong>${st.missCount} missed</strong> • target: 0–${st.maxMiss}), enjoy this full video with sound as today's bonus!`,
      pillCls: "is-ok",
      pillTxt: bn
        ? `✅ হিফয ও হিফয বি: ${st.verdiCount} জন সম্পন্ন • ${st.missCount} জন বাকি (${st.startTime}–${st.endTime})`
        : `✅ Hifz & Hifz B: ${st.verdiCount} Completed • ${st.missCount} Missed (${st.startTime}–${st.endTime})`
    };
  }

  // Case 1: Inside window (16:15–17:30), waiting for remaining Hifz groups to submit attendance
  if (st.inWindow && !st.hafAllDone) {
    const waitNames = st.waitingHaf.map(g => g.title).slice(0, 4).join(", ");
    return {
      overlayCls: "is-locked-mode",
      emblem: "🔒",
      kicker: bn ? "🔒 সম্পূর্ণ হাজিরার অপেক্ষায় লক করা আছে" : "🔒 LOCKED • AWAITING COMPLETE ATTENDANCE",
      title: bn ? "সকল হিফয গ্রুপের হাজিরা সম্পন্ন হলেই আনলক হবে!" : "COMPLETE ALL HIFZ ATTENDANCE TO UNLOCK!",
      descHtml: bn
        ? `বোনাস সময় (<strong>${st.startTime} – ${st.endTime}</strong>) চলছে! হিফয ও হিফয বি বিভাগের সকল হাজিরা সম্পন্ন হলে এবং সবক না দেওয়া ছাত্র <strong>${st.limitLessThan} জনের কম (০–${st.maxMiss} জন)</strong> হলে সম্পূর্ণ ভিডিওটি শব্দসহ চালু হবে।`
        : `Bonus time (<strong>${st.startTime} – ${st.endTime}</strong>) is active! Once all Hifz &amp; Hifz B groups finish attendance with fewer than <strong>${st.limitLessThan} missed students (0–${st.maxMiss})</strong>, the full video unlocks.`,
      pillCls: "is-warn",
      pillTxt: bn
        ? `⏳ হাজিরা বাকি (${st.waitingHaf.length}টি গ্রুপ): ${waitNames || "অপেক্ষমাণ"}`
        : `⏳ Pending Attendance (${st.waitingHaf.length} Group${st.waitingHaf.length > 1 ? "s" : ""}): ${waitNames || "Waiting"}`
    };
  }

  // Case 2: Inside window (16:15–17:30), all Hifz attendance done, but missed >= 7 (missCount > maxMiss)
  if (st.inWindow && st.hafAllDone && !st.targetMet) {
    return {
      overlayCls: "is-locked-mode",
      emblem: "🔒",
      kicker: bn ? "🔒 আজকের বোনাস লক্ষ্যমাত্রা পূরণ হয়নি" : "🔒 BONUS TARGET NOT REACHED TODAY",
      title: bn ? `ভিডিওটি আজ লক থাকবে (আজ ${st.missCount} জন সবক দেয়নি)` : `VIDEO REMAINS LOCKED (${st.missCount} MISSED TODAY)`,
      descHtml: bn
        ? `সম্পূর্ণ ভিডিওটি দেখতে হলে একদিনে হিফয ও হিফয বি বিভাগে সবক না দেওয়া ছাত্র <strong>${st.limitLessThan} জনের কম (০–${st.maxMiss} জন)</strong> হতে হবে। এসো আগামীকাল সবাই মিলে লক্ষ্য পূরণ করে লক খুলি!`
        : `To watch the full video, fewer than <strong>${st.limitLessThan} students (0–${st.maxMiss})</strong> in Hifz &amp; Hifz B may miss recitation in a day. Let's work together and unlock it tomorrow!`,
      pillCls: "is-bad",
      pillTxt: bn
        ? `📊 আজকের ফলাফল: ${st.missCount} জন বাকি • শর্ত: সর্বোচ্চ ${st.maxMiss} জন`
        : `📊 Today's Result: ${st.missCount} Missed • Required: 0–${st.maxMiss} Missed`
    };
  }

  // Case 3: After bonus window (after 17:30)
  if (st.afterWindow) {
    return {
      overlayCls: "is-locked-mode",
      emblem: "🔒",
      kicker: bn ? `🔒 বোনাস সম্প্রচারের সময় সমাপ্ত (${st.startTime}–${st.endTime})` : `🔒 BONUS WINDOW ENDED (${st.startTime}–${st.endTime})`,
      title: bn ? `সম্পূর্ণ ভিডিওটি প্রচারিত হয় ${st.startTime} – ${st.endTime} ঘটিকায়!` : `FULL VIDEO UNLOCKS AT ${st.startTime} – ${st.endTime}!`,
      descHtml: bn
        ? `প্রতিদিন হিফয ও হিফয বি বিভাগে সবক না দেওয়া ছাত্র <strong>${st.limitLessThan} জনের কম (০–${st.maxMiss} জন)</strong> থাকলে বিকাল <strong>${st.startTime} – ${st.endTime}</strong> ঘটিকায় সম্পূর্ণ ভিডিওটি শব্দসহ প্রদর্শিত হয়!`
        : `Whenever fewer than <strong>${st.limitLessThan} students (0–${st.maxMiss})</strong> in Hifz &amp; Hifz B miss recitation in a day, the full video with sound unlocks at <strong>${st.startTime} – ${st.endTime}</strong>!`,
      pillCls: "is-warn",
      pillTxt: bn
        ? `🕒 পরবর্তী বোনাস সময়: আগামীকাল ${st.startTime} – ${st.endTime}`
        : `🕒 Next Bonus Window: Tomorrow ${st.startTime} – ${st.endTime}`
    };
  }

  // Case 4: Before bonus window (e.g. Morning / Noon Teaser before 16:15)
  let prePillCls = "is-warn";
  let prePillTxt = "";
  if (!st.hafAllDone) {
    prePillTxt = bn
      ? `⏳ হাজিরা চলছে (${st.waitingHaf.length}টি গ্রুপ বাকি) • আনলক সময়: ${st.startTime}`
      : `⏳ Attendance in progress (${st.waitingHaf.length} group${st.waitingHaf.length > 1 ? "s" : ""} left) • Unlocks at ${st.startTime}`;
  } else if (st.targetMet) {
    prePillCls = "is-ok";
    prePillTxt = bn
      ? `✅ লক্ষ্যমাত্রা অর্জিত (${st.missCount} জন বাকি) • ইনশাআল্লাহ খুলবে ${st.startTime}-এ!`
      : `✅ Target on track (${st.missCount} missed) • Unlocks at ${st.startTime}!`;
  } else {
    prePillCls = "is-bad";
    prePillTxt = bn
      ? `⚠️ বর্তমানে ${st.missCount} জন বাকি (লক্ষ্য: ০–${st.maxMiss} জন)`
      : `⚠️ Currently ${st.missCount} missed today (Target: 0–${st.maxMiss})`;
  }

  return {
    overlayCls: "is-locked-mode",
    emblem: "🔒",
    kicker: bn ? "🔒 ৫ সেকেন্ডের প্রিভিউ শেষ • ভিডিও লক করা আছে" : "🔒 5-SECOND PREVIEW ENDED • VIDEO LOCKED",
    title: bn ? `সম্পূর্ণ ভিডিওটি খুলবে বিকাল ${st.startTime} – ${st.endTime} ঘটিকায়!` : `WATCH THE FULL VIDEO AT ${st.startTime} – ${st.endTime}!`,
    descHtml: bn
      ? `যদি একদিনে হিফয ও হিফয বি বিভাগে সবক না দেওয়া ছাত্র <strong>${st.limitLessThan} জনের কম (০–${st.maxMiss} জন)</strong> হয়, তবে বিকাল <strong>${st.startTime} – ${st.endTime}</strong> ঘটিকায় সম্পূর্ণ ভিডিওটি শব্দসহ দেখানো হবে!`
      : `If fewer than <strong>${st.limitLessThan} students (0–${st.maxMiss})</strong> in Hifz &amp; Hifz B miss recitation today, you can watch the full video with sound at <strong>${st.startTime} – ${st.endTime}</strong>!`,
    pillCls: prePillCls,
    pillTxt: prePillTxt
  };
}

renderVideoCinemaSlide52 = function () {
  const an = computeAllTvAnalytics();
  const st = evaluateVideoBonusState91(an);
  const url = String(tvConfig.specialVideoUrl || "").trim();
  const isLockMode = (st.mode === "bonus_lock") && Boolean(url);
  // [ist100] Video Bonus Lock slide is strictly Bangla-only regardless of TV EN/BN cycle!
  const bn = (st.mode === "bonus_lock") ? true : isBn87();
  const rawTitle = String(tvConfig.specialVideoTitle || "").trim();
  const title = (!rawTitle || /Haftanın Özel Tebrik Videosu|Ayın Birincisi|Günün Ödül/i.test(rawTitle))
    ? (st.mode === "bonus_lock"
        ? "বিশেষ বোনাস ও সম্মাননা ভিডিও"
        : (bn ? "বিশেষ অভিনন্দন ও সম্মাননা ভিডিও" : "Special Congratulations & Tribute Video"))
    : rawTitle;

  const copy = isLockMode ? buildVideoBonusOverlayCopy91(st, true) : null;

  const normalMuted = (tvConfig.soundChime === false) || (tvConfig.specialVideoMuted !== false);
  const initAutoplay = isLockMode ? (!st.unlocked) : true;
  const initMuted = isLockMode ? true : normalMuted;

  const topPillInit = !isLockMode
    ? (bn ? "🎬 ভিডিও চলছে" : "🎬 VIDEO PLAYING")
    : (st.unlocked ? "🔓 বোনাস আনলক হয়েছে!" : "🔒 ৫ সে. প্রিভিউ চলছে...");

  const soundPillInit = isLockMode
    ? (st.unlocked
        ? ((tvConfig.soundChime !== false) ? "🔊 সশব্দ বোনাস" : "🔇 নিঃশব্দ")
        : "🔇 ৫ সে. প্রিভিউ (নিঃশব্দ)")
    : (initMuted ? (bn ? "🔇 নিঃশব্দ" : "🔇 Muted") : (bn ? "🔊 সশব্দ" : "🔊 Sound On"));

  return {
    totalPages: 1,
    durMs: 300000,
    slideMode: "stars",
    confetti: !isLockMode || st.unlocked,
    redzone: false,
    isVideo: true,
    stinger: isLockMode
      ? (st.unlocked ? "🔓 বোনাস ভিডিও আনলক!" : "🔒 বোনাস ভিডিও প্রিভিউ")
      : (bn ? "বিশেষ ভিডিও সম্প্রচার" : "SPECIAL VIDEO BROADCAST"),
    html: `<div class="tv-slide-wrap ${st.mode === "bonus_lock" ? "is-bn-vlock-100" : ""}" ${st.mode === "bonus_lock" ? 'lang="bn"' : ""}>
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(title)}</span></div>
        <span id="tvVideoLivePill" class="tv-slide-pill">${esc(topPillInit)}</span>
      </div>
      <div class="tv-video-theater">
        ${url ? `
          <div id="tvVideoFrame91" class="tv-video-frame-52" data-vmode91="${isLockMode ? (st.unlocked ? "bonus_unlocked" : "bonus_teaser") : "normal"}">
            <video id="tvSpecialVideoEl" src="${esc((isLockMode && !st.unlocked && !url.includes("#")) ? (url + "#t=0,6") : url)}" preload="${isLockMode && !st.unlocked ? "metadata" : "auto"}" ${initAutoplay ? "autoplay" : ""} playsinline ${initMuted ? "muted" : ""}></video>

            ${isLockMode && !st.unlocked ? `
              <div id="tvVlockTeaserBadge91" class="tv-vlock91-teaser-badge">
                <span>🔒</span>
                <span id="tvVlockTeaserSec91">${bn ? "প্রিভিউ: ৫ সে." : "Preview: 5s"}</span>
              </div>
            ` : ""}

            ${isLockMode && copy ? `
              <div id="tvVideoLockOverlay91" class="tv-vlock91-overlay ${copy.overlayCls} ${st.unlocked ? "" : "hidden"}">
                <div class="tv-vlock91-card">
                  <div class="tv-vlock91-emblem">${copy.emblem}</div>
                  <div class="tv-vlock91-kicker">${esc(copy.kicker)}</div>
                  <div class="tv-vlock91-title">${esc(copy.title)}</div>
                  <div class="tv-vlock91-desc">${copy.descHtml}</div>
                  <div class="tv-vlock91-status-pill ${copy.pillCls}">${esc(copy.pillTxt)}</div>
                  <div class="tv-vlock91-rail"><div id="tvVlockFill91" class="tv-vlock91-fill"></div></div>
                </div>
              </div>
            ` : ""}

            <span class="tv-video-sound-pill">${esc(soundPillInit)}</span>
            <div class="tv-video-bar-wrap">
              <span id="tvVideoTimeLbl" class="tv-video-time-lbl">00:00 / --:--</span>
              <div class="tv-video-prog-rail"><div id="tvVideoProgFill" class="tv-video-prog-fill"></div></div>
            </div>
          </div>
        ` : `
          <div class="tv-center-state">
            <div class="tv-center-title">${bn ? "🎬 বিশেষ সম্মাননা ভিডিও" : "🎬 Special Feature Video"}</div>
            <div class="tv-center-desc">${bn ? "অ্যাডমিন প্যানেল থেকে MP4 ভিডিও আপলোড করলে এখানে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।" : "Upload an MP4 video from the Admin Studio to broadcast it here."}</div>
            ${IS_DEMO_MODE ? `<label class="tv-demo-vid-pick" for="tvDemoLocalVideoInp">📁 Select Test MP4<input id="tvDemoLocalVideoInp" type="file" accept="video/mp4,video/webm,video/*" style="display:none;" /></label>` : ""}
          </div>
        `}
      </div>
    </div>`
  };
};

attachCinemaVideoController52 = function () {
  clearTimeout(tvVideoFallbackTimer52);
  clearVideoLockTimers91();
  cancelAnimationFrame(tvProgressRaf);
  if (window._tvProgIv75) { clearInterval(window._tvProgIv75); window._tvProgIv75 = null; }

  const vid = $("tvSpecialVideoEl");
  const frame = $("tvVideoFrame91");
  if (!vid) return;

  const vMode = frame ? (frame.getAttribute("data-vmode91") || "normal") : "normal";
  let advanced = false;

  const keepWatchdogAlive = () => {
    tvSlideStartMs = Date.now();
    if (typeof _lastSlideHeartbeat73 !== "undefined") _lastSlideHeartbeat73 = Date.now();
  };

  const advanceNext = () => {
    if (advanced) return;
    clearTimeout(tvVideoFallbackTimer52);
    clearVideoLockTimers91();
    if (tvPaused) return;
    advanced = true;
    const nextIdx = (tvSlideIdx + 1) % Math.max(1, tvSlides.length);
    if (nextIdx === 0) tvTourCount++;
    tvSlideIdx = nextIdx;
    showCurrentSlide(true, true);
  };

  const attachStandardTimeUpdate = () => {
    vid.addEventListener("timeupdate", () => {
      if (_tvVideoRuntime91.phase === "locked" || _tvVideoRuntime91.phase === "intro") return;
      const cur = vid.currentTime || 0;
      const dur = vid.duration || 0;

      // In 5s Teaser Mode, lock immediately once currentTime reaches 5.0s!
      if (_tvVideoRuntime91.phase === "teaser") {
        const rem = Math.max(1, Math.ceil(5 - cur));
        if ($("tvVlockTeaserSec91")) {
          $("tvVlockTeaserSec91").textContent = `প্রিভিউ: ${rem} সে.`;
        }
        const tRatio = Math.max(0, Math.min(1, cur / 5));
        if ($("tvVideoProgFill")) $("tvVideoProgFill").style.width = `${(tRatio * 100).toFixed(1)}%`;
        if ($("tvProgressFill")) {
          $("tvProgressFill").style.width = "100%";
          $("tvProgressFill").style.transform = `scaleX(${(tRatio * 0.36).toFixed(4)})`;
        }
        keepWatchdogAlive();
        if (cur >= 5.0) {
          enterPadlockVaultPhase();
        }
        return;
      }

      const ratio = dur > 0 ? Math.max(0, Math.min(1, cur / dur)) : 0;
      const pct = ratio * 100;
      if ($("tvVideoProgFill")) $("tvVideoProgFill").style.width = `${pct.toFixed(1)}%`;
      if ($("tvProgressFill")) {
        $("tvProgressFill").style.width = "100%";
        $("tvProgressFill").style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (!vid.paused && !vid.ended) keepWatchdogAlive();
      const txt = `${fmtVideoMmSs52(cur)} / ${dur > 0 ? fmtVideoMmSs52(dur) : "--:--"}`;
      if ($("tvVideoTimeLbl")) $("tvVideoTimeLbl").textContent = txt;
      if ($("tvVideoLivePill")) {
        const bn = (vMode === "bonus_unlocked" || vMode === "bonus_teaser") ? true : isBn87();
        const tag = vMode === "bonus_unlocked"
          ? "🔓 বোনাস ভিডিও চলছে"
          : (bn ? "🎬 ভিডিও চলছে" : "🎬 VIDEO PLAYING");
        $("tvVideoLivePill").textContent = `${tag} • ${txt}`;
      }
    });
  };

  // --- MODE A: BONUS LOCK -> TEASER (5s SILENT) -> PADLOCK VAULT (9s) ---
  let enteredLock = false;
  const enterPadlockVaultPhase = () => {
    if (enteredLock || advanced) return;
    enteredLock = true;
    _tvVideoRuntime91.phase = "locked";
    window._tvVideoHoldPause91 = true;
    try { vid.muted = true; vid.pause(); } catch (_) {}

    $("tvVlockTeaserBadge91")?.classList.add("hidden");
    const ov = $("tvVideoLockOverlay91");
    if (ov) ov.classList.remove("hidden");
    if ($("tvVideoLivePill")) {
      $("tvVideoLivePill").textContent = "🔒 ভিডিও লক করা আছে";
    }

    const lockHoldMs = 9000;
    let accMs = 0;
    const fill = $("tvVlockFill91");
    const iv = setInterval(() => {
      if (!$("tvVideoFrame91")) { clearInterval(iv); return; }
      keepWatchdogAlive();
      if (tvPaused || isOverlayBlockingVideo91()) return;
      accMs += 100;
      const r = Math.min(1, accMs / lockHoldMs);
      if (fill) fill.style.transform = `scaleX(${r.toFixed(3)})`;
      if ($("tvProgressFill")) {
        $("tvProgressFill").style.width = "100%";
        $("tvProgressFill").style.transform = `scaleX(${(0.36 + r * 0.64).toFixed(4)})`;
      }
      if (accMs >= lockHoldMs) {
        clearInterval(iv);
        advanceNext();
      }
    }, 100);
    _tvVideoRuntime91.timers.push(iv);
  };

  if (vMode === "bonus_teaser") {
    _tvVideoRuntime91.phase = "teaser";
    window._tvVideoHoldPause91 = false;
    vid.muted = true;
    updateVideoSoundPillDom91(true);
    attachStandardTimeUpdate();

    // If video happens to be shorter than 5s or errors out, enter Padlock Vault smoothly!
    vid.addEventListener("ended", enterPadlockVaultPhase);
    vid.addEventListener("error", enterPadlockVaultPhase);

    // Wall-clock backup timer (5.3s of active non-paused time) in case video buffers slowly
    let teaserAccMs = 0;
    const tIv = setInterval(() => {
      if (!$("tvVideoFrame91") || enteredLock) { clearInterval(tIv); return; }
      keepWatchdogAlive();
      if (tvPaused || isOverlayBlockingVideo91()) return;
      teaserAccMs += 150;
      if (teaserAccMs >= 5300) {
        clearInterval(tIv);
        enterPadlockVaultPhase();
      }
    }, 150);
    _tvVideoRuntime91.timers.push(tIv);

    const p = vid.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => { enterPadlockVaultPhase(); });
    }
    return;
  }

  // --- MODE B: BONUS UNLOCKED -> 4.8s BONUS INTRO -> FULL VIDEO WITH SOUND ---
  if (vMode === "bonus_unlocked") {
    _tvVideoRuntime91.phase = "intro";
    window._tvVideoHoldPause91 = true;
    try { vid.pause(); vid.currentTime = 0; vid.muted = true; } catch (_) {}
    playSoftChime50("celebrate");
    attachStandardTimeUpdate();

    vid.addEventListener("ended", () => { setTimeout(advanceNext, 600); });
    vid.addEventListener("error", () => {
      if ($("tvVideoLivePill")) $("tvVideoLivePill").textContent = "⚠️ ভিডিও লোড হয়নি";
      tvVideoFallbackTimer52 = setTimeout(advanceNext, 4500);
    });

    const introDurMs = 4800;
    let introAccMs = 0;
    const fill = $("tvVlockFill91");
    const introIv = setInterval(() => {
      if (!$("tvVideoFrame91")) { clearInterval(introIv); return; }
      keepWatchdogAlive();
      if (tvPaused || isOverlayBlockingVideo91()) return;
      introAccMs += 100;
      const r = Math.min(1, introAccMs / introDurMs);
      if (fill) fill.style.transform = `scaleX(${r.toFixed(3)})`;
      if (introAccMs >= introDurMs) {
        clearInterval(introIv);
        _tvVideoRuntime91.phase = "unlocked_playing";
        window._tvVideoHoldPause91 = false;
        const ov = $("tvVideoLockOverlay91");
        if (ov) {
          ov.classList.add("is-fading-out");
          _tvVideoRuntime91.timers.push(setTimeout(() => { ov.classList.add("hidden"); }, 420));
        }

        const wantSound = tvConfig.soundChime !== false;
        vid.currentTime = 0;
        vid.muted = !wantSound;
        if (wantSound) vid.volume = 1.0;
        updateVideoSoundPillDom91(vid.muted);

        const playP = vid.play();
        if (playP && typeof playP.catch === "function") {
          playP.catch(() => {
            vid.muted = true;
            updateVideoSoundPillDom91(true);
            vid.play().catch(() => { tvVideoFallbackTimer52 = setTimeout(advanceNext, 6000); });
          });
        }
      }
    }, 100);
    _tvVideoRuntime91.timers.push(introIv);
    return;
  }

  // --- MODE C: NORMAL FULL PLAYBACK ---
  _tvVideoRuntime91.phase = "normal_playing";
  window._tvVideoHoldPause91 = false;
  const wantNormalSound = (tvConfig.soundChime !== false) && (tvConfig.specialVideoMuted === false);
  vid.muted = !wantNormalSound;
  if (wantNormalSound) vid.volume = 1.0;
  updateVideoSoundPillDom91(vid.muted);

  attachStandardTimeUpdate();
  vid.addEventListener("ended", () => { setTimeout(advanceNext, 600); });
  vid.addEventListener("error", () => {
    if ($("tvVideoLivePill")) $("tvVideoLivePill").textContent = isBn87() ? "⚠️ ভিডিও লোড হয়নি" : "⚠️ Unable to load video";
    tvVideoFallbackTimer52 = setTimeout(advanceNext, 4500);
  });

  const p = vid.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
      vid.muted = true;
      updateVideoSoundPillDom91(true);
      vid.play().catch(() => { tvVideoFallbackTimer52 = setTimeout(advanceNext, 8000); });
    });
  }
};

// Clean up video lock timers whenever changing slides or freezing background broadcast
const _origShowSlide91 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearVideoLockTimers91();
  return _origShowSlide91(resetSub, useStinger);
};

const _origFreezeBg91 = freezeBackgroundBroadcast79;
freezeBackgroundBroadcast79 = function () {
  clearVideoLockTimers91();
  return _origFreezeBg91();
};


// --- 4. UPGRADE FAST REMOTE RECEIVER & POLLER FOR INSTANT MUTE & VIDEO LOCK CONFIG ---
const _origApplyFastPacket91 = applyFastRemotePacket87;
applyFastRemotePacket87 = async function (packet) {
  if (!packet || typeof packet !== "object") return;
  const dm = (packet.deltaMeta && typeof packet.deltaMeta === "object") ? packet.deltaMeta : {};

  if ("video_bonus_cfg" in dm) {
    tvConfig.videoBonusCfg = normalizeVideoBonusCfgTv91(dm.video_bonus_cfg);
  }
  if (dm.special_video_patch && typeof dm.special_video_patch === "object") {
    const sv = dm.special_video_patch;
    if (sv.url !== undefined) tvConfig.specialVideoUrl = String(sv.url || "").trim();
    if (sv.title !== undefined) tvConfig.specialVideoTitle = String(sv.title || "").trim();
    if (sv.muted !== undefined) tvConfig.specialVideoMuted = Boolean(sv.muted);
    if (sv.enabled !== undefined && tvConfig.enabledSlides) tvConfig.enabledSlides.video = Boolean(sv.enabled);
  }

  // If ONLY `sound_chime` was toggled on Remote HP, apply live mute/unmute in 0ms
  // WITHOUT calling `showCurrentSlide()` so active videos & Hafta Sonu never restart!
  const dmKeys = Object.keys(dm);
  if (dmKeys.length === 1 && dmKeys[0] === "sound_chime" && packet.tickerText === undefined) {
    const pts = Number(packet.ts) || 0;
    if (pts && pts <= _lastFastPacketTs87) return;
    if (pts) _lastFastPacketTs87 = pts;
    tvConfig.soundChime = dm.sound_chime !== false;
    applyTvLiveMuteState91();
    tvConfigSig54 = getTvConfigSig54();
    return;
  }

  if ("sound_chime" in dm) {
    tvConfig.soundChime = dm.sound_chime !== false;
    applyTvLiveMuteState91();
  }

  return await _origApplyFastPacket91(packet);
};

// Also guard fallback 4s poller so if only `soundChime` changed, it applies mute in-place without restarting video!
const _origApplyLightRow91 = applyLightTvConfigRow80;
applyLightTvConfigRow80 = function (row) {
  const prevSound = tvConfig.soundChime !== false;
  const prevSigNoSound = String(getTvConfigSig54()).replace(/\|snd91:(true|false)/, "");
  _origApplyLightRow91(row);
  const nextSound = tvConfig.soundChime !== false;
  const nextSigNoSound = String(getTvConfigSig54()).replace(/\|snd91:(true|false)/, "");
  if (prevSound !== nextSound) {
    applyTvLiveMuteState91();
    if (prevSigNoSound === nextSigNoSound) {
      // Prevent `pollTvConfigFast78` from re-rendering `#tvStage` when only sound mute changed!
      tvConfigSig54 = getTvConfigSig54();
    }
  }
};




// ============================================================================
// v=ist83 / ist98 MASTER STABILITY, AUDIO, PRE-HS ANNOUNCEMENT & HS->TATİL ENGINE
// (INCLUDES ALL 7 DEEP-AUDIT EDGE-CASE & ANTI-STUCK FIXES):
// 1) Page-Aware (`key::subPage`) Slide Timer Preservation & Single Unified Watchdog
//    (Multi-page slides NEVER get truncated to 2.5s or prematurely cut by Watchdog!)
// 2) Clean `"pre_hs_announce"` Key (Zero `.startsWith("hs_")` collision, 45s EN<->BN works!)
// 3) Zero-Stinger In-Place Refresh during Final 10-Min Lock (`13:50–13:59`)
// 4) Saturday Schedule Harmony (`14:30–15:15` default Saturday class suppressed during
//    Pre-HS Lock, 14:00–15:00 Hafta Sonu, and 15:00+ Post-HS Slide Tatil!)
// 5) Active Video & Choreography Protection (Background polls NEVER restart active
//    videos, Hafta Sonu acts, Morning Top 5 flips, or Vocab Quiz mid-play!)
// 6) Stinger Timer Deduplication + Tracked Video Unmute Timers + Single Watchdog
// 7) Complete Background Timer Freeze during Namaz & Night Sleep Overlays
// ============================================================================

window._tvRenderSeq93 = 0;
let tvDemoForcePreHs93 = false;

// --- 1. HAFTA SONU `endTime` (`14:00 – 15:00`) & AUTO SLIDE TATİL AFTER END TIME ---
DEFAULT_TV_CONFIG.hsConfig.endTime = "15:00";

const _origNormCfg93 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg93(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const hc = (meta.hs_config && typeof meta.hs_config === "object") ? meta.hs_config : {};
  if (!out.hsConfig || typeof out.hsConfig !== "object") out.hsConfig = { ...DEFAULT_TV_CONFIG.hsConfig };
  out.hsConfig.endTime = /^\d{1,2}:\d{2}$/.test(String(hc.endTime || "").trim())
    ? String(hc.endTime).trim()
    : "15:00";
  return out;
};

function getHsWindowSecs93() {
  const hc = (tvConfig && tvConfig.hsConfig) || DEFAULT_TV_CONFIG.hsConfig;
  const startStr = /^\d{1,2}:\d{2}$/.test(String(hc.startTime || "").trim()) ? String(hc.startTime).trim() : "14:00";
  const endStr = /^\d{1,2}:\d{2}$/.test(String(hc.endTime || "").trim()) ? String(hc.endTime).trim() : "15:00";
  let startSec = parseHhMmToSec(startStr);
  let endSec = parseHhMmToSec(endStr);
  if (endSec <= startSec) endSec = Math.min(86340, startSec + 3600);
  return { startStr, endStr, startSec, endSec, hc };
}

function isHsPreviewActiveNow93() {
  if (tvDemoForceHaftaSonu74) return true;
  const hc = (tvConfig && tvConfig.hsConfig) || DEFAULT_TV_CONFIG.hsConfig;
  return Boolean(hc.previewUntil && Date.now() < Number(hc.previewUntil));
}

// Hafta Sonu runs strictly during `[startTime, endTime)` on Saturday (default 14:00–15:00), or during Preview/Demo!
isHaftaSonuActiveNow74 = function (bdt) {
  if (tvDemoForceHaftaSonu74) return true;
  if (IS_DEMO_MODE) return false;
  const { startSec, endSec, hc } = getHsWindowSecs93();
  if (hc.previewUntil && Date.now() < Number(hc.previewUntil)) return true;
  if (hc.enabled === false) return false;
  if (bdt.dow !== 6) return false;
  return bdt.secs >= startSec && bdt.secs < endSec;
};

// Saturday evening follows the normal configured Sleep schedule (e.g. 21:45–04:45)
isSleepWindowNow50 = function (bdt) {
  if (tvDemoForceHaftaSonu74 || tvDemoForcePreHs93) return false;
  return _origIsSleep74(bdt);
};

// Reset `_tvHsDidCountdown75 = false` whenever Hafta Sonu starts so Babak 0 ALWAYS plays!
let _lastKnownHsState93 = null;
function syncHsEntryCountdownFlag93(bdt) {
  const active = isHaftaSonuActiveNow74(bdt);
  if (_lastKnownHsState93 === false && active === true) {
    _tvHsDidCountdown75 = false;
  }
  _lastKnownHsState93 = active;
  return active;
}

// Pre-Hafta Sonu Countdown Announcement (`pre_hs_announce`, Pola A: 60 min before start -> 10 min final lock!)
function getHsPreAnnounceState93(bdt) {
  const { startStr, endStr, startSec, hc } = getHsWindowSecs93();
  if (tvDemoForcePreHs93) {
    return { active: true, isLocked: false, remSec: 1845, pct: 49, startStr, endStr, startSec };
  }
  if (IS_DEMO_MODE || hc.enabled === false || bdt.dow !== 6) {
    return { active: false, isLocked: false, remSec: 0, pct: 0, startStr, endStr, startSec };
  }
  if (hc.previewUntil && Date.now() < Number(hc.previewUntil)) {
    return { active: false, isLocked: false, remSec: 0, pct: 0, startStr, endStr, startSec };
  }
  const preStartSec = Math.max(0, startSec - 3600); // 1 hour before start (e.g. 13:00 for 14:00)
  if (bdt.secs >= preStartSec && bdt.secs < startSec) {
    const remSec = Math.max(0, startSec - bdt.secs);
    const totalPre = Math.max(60, startSec - preStartSec);
    const pct = Math.max(2, Math.min(100, Math.round(((totalPre - remSec) / totalPre) * 100)));
    return {
      active: true,
      isLocked: remSec <= 600, // Final 10 minutes (e.g. 13:50–13:59) -> full-screen lock!
      remSec,
      pct,
      startStr,
      endStr,
      startSec
    };
  }
  return { active: false, isLocked: false, remSec: 0, pct: 0, startStr, endStr, startSec };
}

// Localize multi-day Holiday countdown cleanly into EN / BN (`1 Day HH:MM:SS` / `১ দিন HH:MM:SS`)
fmtHolidayCountdown62 = function (sec) {
  const s = Math.max(0, Math.floor(sec));
  const days = Math.floor(s / 86400);
  const rem = s % 86400;
  const hhmmss = fmtSec(rem);
  if (days <= 0) return hhmmss;
  const bn = isBn87();
  return bn ? `${days} দিন ${hhmmss}` : `${days} ${days === 1 ? "Day" : "Days"} ${hhmmss}`;
};

// Saturday after Hafta Sonu `endTime` (default `15:00`) automatically transitions to Slide Tatil!
const _origGetHolInfo93 = getActiveHolidayInfo62;
getActiveHolidayInfo62 = function (bdt) {
  const base = _origGetHolInfo93(bdt);
  if (tvDemoForcePreHs93 || tvDemoForceHaftaSonu74) {
    return { ...base, active: false };
  }
  const { endSec, hc } = getHsWindowSecs93();
  const ov = tvConfig.holidayOverride;
  const forcedOff = Boolean(ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt)));
  const isSatPostHs = !IS_DEMO_MODE
    && bdt.dow === 6
    && hc.enabled !== false
    && bdt.secs >= endSec
    && !isHsPreviewActiveNow93()
    && !forcedOff
    && tvConfig.holidayScreenEnabled !== false;

  if (!isSatPostHs) {
    return base;
  }

  const bn = isBn87();
  const dArr = bn ? DAYS_BN_87 : DAYS_EN_87;
  const mArr = bn ? MONTHS_BN_87 : MONTHS_EN_87;

  let daysAhead = 1;
  let nextISO = addDaysISO(bdt.iso, 1);
  while (daysAhead < 14 && isFullDayOffDate62(nextISO)) {
    daysAhead++;
    nextISO = addDaysISO(bdt.iso, daysAhead);
  }
  const nextDt = parseISO(nextISO);
  const nextDayName = dArr[nextDt.getUTCDay()] || dArr[1];
  const nextDateLabel = `${nextDt.getUTCDate()} ${mArr[nextDt.getUTCMonth()]} ${nextDt.getUTCFullYear()}`;
  const remSec = Math.max(0, daysAhead * 86400 - bdt.secs);
  const totalSpan = Math.max(3600, daysAhead * 86400 - endSec);
  const pct = Math.max(2, Math.min(100, Math.round(((bdt.secs - endSec) / totalSpan) * 100)));

  return {
    ...base,
    active: true,
    isSunday: false,
    isSatPostHs: true,
    title: bn ? "সাপ্তাহিক ছুটি • বিশ্রামের সময়" : "WEEKEND • HOLIDAY TIME",
    subtitle: bn ? "সাপ্তাহিক ফাইনাল সম্পন্ন • ছুটির সময় চলছে" : "WEEKEND FINALE COMPLETED • HOLIDAY IN PROGRESS",
    nextLine: bn ? `পরবর্তী দরস শুরু: ${nextDayName}` : `Classes Resume on ${nextDayName}`,
    countdownText: fmtHolidayCountdown62(remSec),
    pct,
    footNote: bn
      ? `শুভ সাপ্তাহিক ছুটি • আগামী ${nextDayName} (${nextDateLabel}) রাত ০০:০০ থেকে পুনরায় লাইভ দরস ট্র্যাকিং শুরু হবে।`
      : `Blessed Weekend • Live class tracking will refresh on ${nextDayName} (${nextDateLabel}) at 00:00.`
  };
};


// Pure language-independent boolean holiday checker (`isHolidayActivePure94`)
// — NEVER calls `getActiveTvLang87()`, `isBn87()`, or `getActiveHolidayInfo62()`,
//   breaking the boot-time call cycle between `getActiveTvLang87` <-> `isDersActiveNow58`!
function isHolidayActivePure94(bdtArg) {
  if (tvDemoForcePreHs93 || tvDemoForceHaftaSonu74) return false;
  if (tvDemoForceHoliday62) return true;
  if (IS_DEMO_MODE) return false;

  const b = bdtArg || _origGetBdtNow87();
  const ov = tvConfig && tvConfig.holidayOverride;
  if (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
    return true;
  }
  if (ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
    return false;
  }
  if (!tvConfig || tvConfig.holidayScreenEnabled === false) return false;

  if (b.dow === 0 || isOfficialMadrasahTatil62(b.iso)) return true;

  const { endSec, hc } = getHsWindowSecs93();
  if (b.dow === 6 && hc.enabled !== false && b.secs >= endSec && !isHsPreviewActiveNow93()) {
    return true;
  }
  return false;
}

// Re-entrancy guard on `getActiveTvLang87()` so mutual recursion can never overflow the stack
let _inTvLangResolve94 = false;
const _origGetActiveTvLang94 = getActiveTvLang87;
getActiveTvLang87 = function () {
  if (_inTvLangResolve94) {
    return (document.body?.getAttribute("data-tv-lang") === "bn") ? "bn" : "en";
  }
  _inTvLangResolve94 = true;
  try {
    return _origGetActiveTvLang94();
  } finally {
    _inTvLangResolve94 = false;
  }
};

// --- 2. FIX #4: SATURDAY AFTERNOON SCHEDULE HARMONY (NO `14:30–15:15` DERS CLASH!) ---
const _origComputeDersSched93 = computeDersScheduleState58;
computeDersScheduleState58 = function (bdt) {
  const res = _origComputeDersSched93(bdt);
  if (!IS_DEMO_MODE && bdt && bdt.dow === 6) {
    const { startSec, hc } = getHsWindowSecs93();
    const lockStartSec = Math.max(0, startSec - 600); // From 13:50 onwards on Saturday
    if (hc.enabled !== false && bdt.secs >= lockStartSec) {
      return { isWeekend: true, allSlots: [], activeSlot: null, nextSlot: null };
    }
  }
  return res;
};

const _origIsDersActive93 = isDersActiveNow58;
isDersActiveNow58 = function (bdt) {
  if (tvDemoForceDers58) return true;
  if (tvDemoForcePreHs93 || tvDemoForceHaftaSonu74 || tvDemoForceHoliday62) return false;
  if (IS_DEMO_MODE) return false;

  // Explicit manual Force-On from Remote HP still works if Admin intentionally opens Ders Screen
  const ov = tvConfig.dersOverride;
  if (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
    return true;
  }

  // Never interrupt Holiday/Tatil, active Hafta Sonu Gala, or Final 10-min Pre-HS Lock!
  if (isHolidayActivePure94(bdt)) return false;
  if (isHaftaSonuActiveNow74(bdt)) return false;
  const ps = getHsPreAnnounceState93(bdt);
  if (ps.active && ps.isLocked) return false;

  return _origIsDersActive93(bdt);
};

// Keep top Program Strip informative & accurate during Saturday Pre-HS, Hafta Sonu, and Post-HS Tatil
const _origUpdateStrip93 = updateProgramAndNamazStrip;
updateProgramAndNamazStrip = function () {
  _origUpdateStrip93();
  const bdt = getBdtNow();
  if (!IS_DEMO_MODE && bdt.dow === 6) {
    const bn = isBn87();
    const { startStr, endStr, hc } = getHsWindowSecs93();
    if (hc.enabled !== false) {
      const ps = getHsPreAnnounceState93(bdt);
      if (ps.active) {
        setTextIfChanged73("tvDersText", bn
          ? `সাপ্তাহিক মহা-ফাইনাল শুরু হবে ${startStr} ঘটিকায় • বাকি ${fmtSec(ps.remSec)}`
          : `WEEKEND GRAND FINALE AT ${startStr} • Starts in ${fmtSec(ps.remSec)}`);
      } else if (isHaftaSonuActiveNow74(bdt)) {
        setTextIfChanged73("tvDersText", bn
          ? `সাপ্তাহিক মহা-ফাইনাল চলছে (${startStr} – ${endStr})`
          : `WEEKEND GRAND FINALE LIVE (${startStr} – ${endStr})`);
      } else if (isHolidayActivePure94(bdt)) {
        setTextIfChanged73("tvDersText", bn
          ? "সাপ্তাহিক ছুটি চলছে • সোমবার দরস শুরু হবে"
          : "WEEKEND HOLIDAY • Classes Resume on Monday");
      }
    }
  }
};


// --- 3. FIX #2 & #3: `"pre_hs_announce"` RENDERER, IN-PLACE LOCK & POLA A ROUTING ---
function fmtSplitHhMmSs93(sec) {
  const s = Math.max(0, Math.floor(sec));
  return {
    hh: String(Math.floor(s / 3600)).padStart(2, "0"),
    mm: String(Math.floor((s % 3600) / 60)).padStart(2, "0"),
    ss: String(s % 60).padStart(2, "0")
  };
}

function renderHsPreAnnounceSlide93(an) {
  const bdt = (an && an.bdt) || getBdtNow();
  const ps = getHsPreAnnounceState93(bdt);
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const hc = (tvConfig && tvConfig.hsConfig) || DEFAULT_TV_CONFIG.hsConfig;
  const hasFinaleVideo = Boolean(hc.videoEnabled && String(hc.videoUrl || "").trim());
  const parts = fmtSplitHhMmSs93(ps.remSec);

  const kickerTxt = ps.isLocked
    ? (bn ? "🔔 শেষ ১০ মিনিট • টিভির সামনে একত্রিত হোন!" : "🔔 FINAL 10 MINUTES • PLEASE GATHER IN FRONT OF THE TV!")
    : (bn ? `📣 বিশেষ ঘোষণা • আজ বিকাল ${ps.startStr} ঘটিকায়` : `📣 SPECIAL ANNOUNCEMENT • TODAY AT ${ps.startStr}`);

  const titleTxt = bn
    ? "সাপ্তাহিক মহা-ফাইনাল বিশেষ পর্ব"
    : "WEEKEND GRAND FINALE • SPECIAL BROADCAST";

  const subTxt = ps.isLocked
    ? (bn
        ? "আর মাত্র কয়েক মিনিট বাকি! সকল ছাত্রকে নীরবে টিভির সামনে উপস্থিত হওয়ার আহ্বান জানানো হচ্ছে।"
        : "Just moments away! All students are invited to gather quietly in front of the TV.")
    : (bn
        ? `বিকাল ${ps.startStr} – ${ps.endStr} ঘটিকায় সপ্তাহের চূড়ান্ত ফলাফল, চ্যাম্পিয়ন গ্রুপ ও সেরা তারকাদের নাম ঘোষণা হবে!`
        : `At ${ps.startStr} – ${ps.endStr}, this week's champion group, 100% zero-miss heroes, and full weekly results will be revealed!`);

  const agendaPills = [
    `<span class="hs92-agenda-pill is-gold">🏆 ${bn ? "সপ্তাহের চ্যাম্পিয়ন গ্রুপ" : "Weekly Champion Group"}</span>`,
    `<span class="hs92-agenda-pill">🌟 ${bn ? "১০০% শতভাগ সফল তারকা" : "100% Zero-Miss Heroes"}</span>`
  ];
  if (!tvConfig.guestMode) {
    agendaPills.push(`<span class="hs92-agenda-pill">🌧️ ${bn ? "সাপ্তাহিক মুহাসাবা" : "Weekly Muhasabah"}</span>`);
  }
  if (hasFinaleVideo) {
    agendaPills.push(`<span class="hs92-agenda-pill is-gold">🎬 ${bn ? "সাপ্তাহিক ফাইনাল বিশেষ ভিডিও" : "Grand Finale Video"}</span>`);
  }

  const stateSig = `${lang}|${ps.isLocked ? 1 : 0}|${tvConfig.guestMode ? 1 : 0}|${hasFinaleVideo ? 1 : 0}|${ps.startStr}|${ps.endStr}`;

  return {
    totalPages: 1,
    durMs: ps.isLocked ? 20000 : Math.max((tvConfig.slideSec || 16) * 1000, 16000),
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: bn ? "📣 সাপ্তাহিক ফাইনাল ঘোষণা" : "📣 WEEKEND FINALE COMING SOON",
    html: `<div class="tv-slide-wrap">
      <div id="tvHsPreStageRoot92" class="hs92-pre-stage" data-prehs-sig="${esc(stateSig)}">
        <div id="tvHsPreCard92" class="hs92-pre-card ${ps.isLocked ? "is-final10" : ""}">
          <div class="hs92-pre-top">
            <div id="tvHsPreKicker92" class="hs92-pre-kicker">${esc(kickerTxt)}</div>
            <div class="hs92-pre-title">${esc(titleTxt)}</div>
            <div id="tvHsPreSub92" class="hs92-pre-sub">${esc(subTxt)}</div>
          </div>

          <div class="hs92-pre-cd-shell">
            <div class="hs92-pre-cd-boxes">
              <div class="hs92-cd-unit">
                <span id="hs92CdHh" class="hs92-cd-num">${parts.hh}</span>
                <span class="hs92-cd-lbl">${bn ? "ঘণ্টা" : "HOURS"}</span>
              </div>
              <span class="hs92-cd-colon">:</span>
              <div class="hs92-cd-unit">
                <span id="hs92CdMm" class="hs92-cd-num">${parts.mm}</span>
                <span class="hs92-cd-lbl">${bn ? "মিনিট" : "MINUTES"}</span>
              </div>
              <span class="hs92-cd-colon">:</span>
              <div class="hs92-cd-unit">
                <span id="hs92CdSs" class="hs92-cd-num">${parts.ss}</span>
                <span class="hs92-cd-lbl">${bn ? "সেকেন্ড" : "SECONDS"}</span>
              </div>
            </div>
            <div class="hs92-pre-prog-rail">
              <div id="hs92PreProgFill" class="hs92-pre-prog-fill" style="transform:scaleX(${(ps.pct / 100).toFixed(3)});"></div>
            </div>
          </div>

          <div class="hs92-pre-agenda">
            ${agendaPills.join("")}
          </div>

          <div class="hs92-pre-foot">
            <span>✨ ${bn ? `বিকাল ${ps.startStr}-এর আগেই আজকের সবক সম্পন্ন করে সেরা তারকাদের তালিকায় স্থান করে নাও!` : `Complete your lesson before ${ps.startStr} to claim your spot among this week's heroes!`}</span>
            <span class="hs92-pre-time-chip">⏰ ${esc(ps.startStr)} – ${esc(ps.endStr)}</span>
          </div>
        </div>
      </div>
    </div>`
  };
}

function tickHsPreAnnounceInPlace93() {
  if (!$("tvHsPreStageRoot92")) return;
  const ps = getHsPreAnnounceState93(getBdtNow());
  if (!ps.active) return;
  const parts = fmtSplitHhMmSs93(ps.remSec);
  setTextIfChanged73("hs92CdHh", parts.hh);
  setTextIfChanged73("hs92CdMm", parts.mm);
  setTextIfChanged73("hs92CdSs", parts.ss);
  if ($("hs92PreProgFill")) {
    $("hs92PreProgFill").style.transform = `scaleX(${(ps.pct / 100).toFixed(3)})`;
  }
}

// Include locked `pre_hs_announce` & `isHolidayActivePure94` in 45-second single-screen EN <-> BN auto-alternation!
const _origSingleLocked93 = isSingleLockedModeNow87;
isSingleLockedModeNow87 = function () {
  const bPure = _origGetBdtNow87();
  if (isHolidayActivePure94(bPure)) return true;
  const psPure = getHsPreAnnounceState93(bPure);
  if (psPure.active && psPure.isLocked) return true;
  if (_origSingleLocked93()) return true;
  const k0 = (tvSlides && tvSlides[0]) || "";
  if (tvSlides && tvSlides.length === 1 && k0 === "pre_hs_announce") return true;
  return false;
};

// Wire `pre_hs_announce` (Pola A) + Preview-Over-Holiday priority into `buildActiveSlidesList` & `renderSlideHtml`
const _origBuildSlides93 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  if (isHsPreviewActiveNow93()) {
    const seq = [];
    const cdSec = Number(tvConfig.hsConfig?.countdownSec ?? 15);
    if (cdSec > 0 && !_tvHsDidCountdown75) seq.push("hs_countdown");
    seq.push("hs_score", "hs_groups", "hs_stars");
    if (!tvConfig.guestMode) seq.push("hs_muhasabah");
    const hc = tvConfig.hsConfig || DEFAULT_TV_CONFIG.hsConfig;
    if (hc.videoEnabled && hc.videoUrl) seq.push("hs_video");
    return seq;
  }

  const list = _origBuildSlides93(an);
  if (!Array.isArray(list) || !list.length) return list;
  const k0 = list[0] || "";
  if (k0 === "holiday_day" || k0 === "ders_active" || String(k0).startsWith("hs_")) return list;
  if (isMorningWindowNow50(an.bdt)) return list;

  const ps = getHsPreAnnounceState93(an.bdt);
  if (ps.active) {
    if (ps.isLocked) return ["pre_hs_announce"];
    if (!list.includes("pre_hs_announce")) {
      list.splice(Math.min(1, list.length), 0, "pre_hs_announce");
    }
  }
  return list;
};

const _origRenderSlide93 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "pre_hs_announce") return renderHsPreAnnounceSlide93(an);
  return _origRenderSlide93(key, an, subPage);
};

// Demo Bar `📣 Ön Duyuru` toggle (`?demo=1`)
if (IS_DEMO_MODE) {
  $("demoPreHsBtn93")?.addEventListener("click", () => {
    tvDemoForcePreHs93 = !tvDemoForcePreHs93;
    if (tvDemoForcePreHs93) {
      tvDemoForceHaftaSonu74 = false;
      tvDemoForceDers58 = false;
      tvDemoForceHoliday62 = false;
      tvDemoForceMorning50 = false;
      $("demoHaftaSonuBtn74")?.classList.remove("is-on");
      $("demoDersBtn")?.classList.remove("is-on");
      $("demoHolidayBtn")?.classList.remove("is-on");
      $("demoMorningBtn")?.classList.remove("is-on");
    }
    $("demoPreHsBtn93")?.classList.toggle("is-on", tvDemoForcePreHs93);
    if (tvDemoForcePreHs93) {
      demoJumpToSlide51("pre_hs_announce");
    } else {
      tvSlideIdx = 0;
      showCurrentSlide(true, true);
    }
  });
  ["demoHaftaSonuBtn74", "demoDersBtn", "demoHolidayBtn", "demoMorningBtn", "demoMorningTop5Btn86"].forEach((btnId) => {
    $(btnId)?.addEventListener("click", () => {
      tvDemoForcePreHs93 = false;
      $("demoPreHsBtn93")?.classList.remove("is-on");
    }, true);
  });
}

// Smooth transitions at 13:50 (Final 10-Min Lock), 14:00 (Babak 0 Countdown), and 15:00 (Slide Tatil)
let _tvWasPreHsLock93 = null;
const _origOverlays93 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  const bdtPre = getBdtNow();
  syncHsEntryCountdownFlag93(bdtPre);
  _origOverlays93();
  if (!tvUnlocked || isTvScreenSuspended79()) return;

  const bdt = getBdtNow();
  const ps = getHsPreAnnounceState93(bdt);
  if (ps.active) tickHsPreAnnounceInPlace93();

  const nowLocked = Boolean(ps.active && ps.isLocked);
  if (_tvWasPreHsLock93 !== null && nowLocked !== _tvWasPreHsLock93) {
    _tvWasPreHsLock93 = nowLocked;
    if (nowLocked) {
      playSoftChime50("gentle");
      tvSlideIdx = 0;
      showCurrentSlide(true, true);
    } else if (!isHaftaSonuActiveNow74(bdt) && !isHolidayActivePure94(bdt)) {
      tvSlideIdx = 0;
      showCurrentSlide(true, false);
    }
  } else if (_tvWasPreHsLock93 === null) {
    _tvWasPreHsLock93 = nowLocked;
  }
};


// --- 4. VIDEO AUDIO FIX (`hs_video` + TRACKED AUTOPLAY-BLOCKED UNMUTE TIMERS) ---
let _tvAudioBlockedByBrowser93 = false;

function showOrHideVideoUnmuteAlert92(show) {
  _tvAudioBlockedByBrowser93 = Boolean(show);
  const frame = document.querySelector(".tv-video-frame-52");
  if (!frame) return;
  let btn = $("tvVideoUnmuteAlert92");
  if (!show) {
    if (btn) btn.classList.add("hidden");
    return;
  }
  const bn = isBn87();
  const label = bn
    ? "🔇 ব্রাউজার শব্দ আটকে দিয়েছে — শব্দ চালু করতে ক্লিক / OK চাপুন"
    : "🔇 Sound Blocked by Browser — Click / Press OK to Unmute";
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "tvVideoUnmuteAlert92";
    btn.type = "button";
    btn.className = "tv-vunmute92-btn";
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      unlockTvBrowserAudioNow93();
    });
    frame.appendChild(btn);
  }
  btn.textContent = label;
  btn.classList.remove("hidden");
}

function unlockTvBrowserAudioNow93() {
  try {
    if (tvAudioCtx50 && tvAudioCtx50.state === "suspended") tvAudioCtx50.resume().catch(() => {});
    if (typeof hsAudio75 !== "undefined" && hsAudio75.ctx && hsAudio75.ctx.state === "suspended") {
      hsAudio75.ctx.resume().catch(() => {});
    }
  } catch (_) {}

  const vid = $("tvSpecialVideoEl");
  if (vid && shouldCurrentVideoOutputSound91()) {
    vid.muted = false;
    vid.volume = 1.0;
    const p = vid.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        showOrHideVideoUnmuteAlert92(false);
        updateVideoSoundPillDom91(false);
      }).catch(() => {});
    } else {
      showOrHideVideoUnmuteAlert92(false);
      updateVideoSoundPillDom91(false);
    }
  } else {
    showOrHideVideoUnmuteAlert92(false);
  }
}

["click", "pointerdown", "keydown"].forEach((evtName) => {
  document.addEventListener(evtName, () => {
    if (_tvAudioBlockedByBrowser93 || (tvAudioCtx50 && tvAudioCtx50.state === "suspended")) {
      unlockTvBrowserAudioNow93();
    }
  }, { passive: true });
});

const _origAttachVid93 = attachCinemaVideoController52;
attachCinemaVideoController52 = function () {
  showOrHideVideoUnmuteAlert92(false);
  const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";

  if (curKey === "hs_video") {
    clearTimeout(tvVideoFallbackTimer52);
    clearVideoLockTimers91();
    cancelAnimationFrame(tvProgressRaf);
    if (window._tvProgIv75) { clearInterval(window._tvProgIv75); window._tvProgIv75 = null; }
    const vid = $("tvSpecialVideoEl");
    if (!vid) return;

    _tvVideoRuntime91.phase = "normal_playing";
    window._tvVideoHoldPause91 = false;
    const wantHsSound = (tvConfig.soundChime !== false) && !Boolean(tvConfig.hsConfig && tvConfig.hsConfig.videoMuted);
    vid.muted = !wantHsSound;
    if (wantHsSound) vid.volume = 1.0;
    updateVideoSoundPillDom91(vid.muted);

    let advanced = false;
    const advanceNext = () => {
      if (advanced) return;
      clearTimeout(tvVideoFallbackTimer52);
      clearVideoLockTimers91();
      if (tvPaused) return;
      advanced = true;
      const nextIdx = (tvSlideIdx + 1) % Math.max(1, tvSlides.length);
      if (nextIdx === 0) tvTourCount++;
      tvSlideIdx = nextIdx;
      showCurrentSlide(true, true);
    };

    vid.addEventListener("timeupdate", () => {
      const cur = vid.currentTime || 0;
      const dur = vid.duration || 0;
      const ratio = dur > 0 ? Math.max(0, Math.min(1, cur / dur)) : 0;
      if ($("tvVideoProgFill")) $("tvVideoProgFill").style.width = `${(ratio * 100).toFixed(1)}%`;
      if ($("tvProgressFill")) {
        $("tvProgressFill").style.width = "100%";
        $("tvProgressFill").style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (!vid.paused && !vid.ended) {
        tvSlideStartMs = Date.now();
        if (typeof _lastSlideHeartbeat73 !== "undefined") _lastSlideHeartbeat73 = Date.now();
      }
      const txt = `${fmtVideoMmSs52(cur)} / ${dur > 0 ? fmtVideoMmSs52(dur) : "--:--"}`;
      if ($("tvVideoTimeLbl")) $("tvVideoTimeLbl").textContent = txt;
    });
    vid.addEventListener("ended", () => { setTimeout(advanceNext, 600); });
    vid.addEventListener("error", () => {
      if ($("tvVideoLivePill")) $("tvVideoLivePill").textContent = isBn87() ? "⚠️ ভিডিও লোড হয়নি" : "⚠️ Unable to load video";
      tvVideoFallbackTimer52 = setTimeout(advanceNext, 4500);
    });

    const p = vid.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (wantHsSound) showOrHideVideoUnmuteAlert92(true);
        vid.muted = true;
        updateVideoSoundPillDom91(true);
        vid.play().catch(() => { tvVideoFallbackTimer52 = setTimeout(advanceNext, 8000); });
      });
    }
    return;
  }

  _origAttachVid93();

  // Fix #6: Store unmute checks inside `_tvVideoRuntime91.timers` so skipping slides clears them cleanly!
  _tvVideoRuntime91.timers.push(setTimeout(() => {
    const vid = $("tvSpecialVideoEl");
    if (vid && shouldCurrentVideoOutputSound91() && vid.muted) {
      showOrHideVideoUnmuteAlert92(true);
    }
  }, 550));
  _tvVideoRuntime91.timers.push(setTimeout(() => {
    const vid = $("tvSpecialVideoEl");
    if (vid && shouldCurrentVideoOutputSound91() && vid.muted) {
      showOrHideVideoUnmuteAlert92(true);
    }
  }, 5600));
};


// --- 5. FIX #7: COMPLETE BACKGROUND TIMER CLEANUP ON NAMAZ / SLEEP FREEZE ---
const _origFreezeBg93 = freezeBackgroundBroadcast79;
freezeBackgroundBroadcast79 = function () {
  clearTimeout(_stingerMidTimer93); _stingerMidTimer93 = null;
  clearTimeout(_stingerEndTimer93); _stingerEndTimer93 = null;
  clearTimeout(tvVideoFallbackTimer52);
  if (typeof clearVocabTimers63 === "function") clearVocabTimers63();
  if (typeof clearMorningTop5Timers86 === "function") clearMorningTop5Timers86();
  if (typeof clearFreedStageTimers55 === "function") clearFreedStageTimers55();
  if (typeof tvMonthlyStarTimer56 !== "undefined") clearInterval(tvMonthlyStarTimer56);
  showOrHideVideoUnmuteAlert92(false);
  return _origFreezeBg93();
};


// --- 6. FIX #5: PROTECT ACTIVE VIDEOS & CHOREOGRAPHIES FROM MID-PLAY RESTART ---
const PROTECTED_CHOREO_SLIDES_93 = new Set([
  "video", "hs_video", "hs_countdown", "hs_score", "hs_groups", "hs_stars", "hs_muhasabah",
  "morning_top5", "vocab_quiz"
]);

function safeBackgroundSlideSync93(reason = "") {
  if (!tvUnlocked || isTvScreenSuspended79()) return;
  const an = computeAllTvAnalytics();
  const nextList = buildActiveSlidesList(an);
  const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";

  // If the current slide was removed by config change (e.g. Guest Mode hid redzone), advance cleanly!
  if (curKey && !nextList.includes(curKey)) {
    tvSlides = nextList;
    tvSlideIdx = 0;
    showCurrentSlide(true, false);
    return;
  }

  if (curKey === "morning" && typeof patchMorningStageInPlace55 === "function" && $("tvMorningStageRoot")) {
    patchMorningStageInPlace55(an);
    return;
  }

  // Never restart an active video, Hafta Sonu roulette/countdown, Morning Top 5 flip, or Vocab Quiz mid-play!
  if (PROTECTED_CHOREO_SLIDES_93.has(curKey)) {
    tvSlides = nextList;
    const newIdx = nextList.indexOf(curKey);
    if (newIdx >= 0) tvSlideIdx = newIdx;
    return;
  }

  showCurrentSlide(false, false);
}

function syncSlideOnConfigChange93(forceImmediate = false) {
  if (!tvUnlocked || isTvScreenSuspended79()) return;
  const bdt = getBdtNow();
  const an = computeAllTvAnalytics();
  const nextList = buildActiveSlidesList(an);
  const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";

  const wantHol = (nextList.length === 1 && nextList[0] === "holiday_day");
  const wantHs = isHaftaSonuActiveNow74(bdt);
  const wantPreLock = (nextList.length === 1 && nextList[0] === "pre_hs_announce");
  const wantDers = (nextList.length === 1 && nextList[0] === "ders_active");

  if (wantHol && curKey !== "holiday_day") {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (!wantHol && curKey === "holiday_day") {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (wantHs && !curKey.startsWith("hs_")) {
    _tvHsDidCountdown75 = false;
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (!wantHs && curKey.startsWith("hs_")) {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (wantPreLock && curKey !== "pre_hs_announce") {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (!wantPreLock && curKey === "pre_hs_announce" && !nextList.includes("pre_hs_announce")) {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (wantDers && curKey !== "ders_active") {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }
  if (!wantDers && curKey === "ders_active") {
    tvSlideIdx = 0; showCurrentSlide(true, false); return;
  }

  if (forceImmediate) {
    showCurrentSlide(false, false);
  } else {
    safeBackgroundSlideSync93("cfg_poll");
  }
}


// --- 7. FIX #1 & #3: ZERO-STINGER LOCK FOR `pre_hs_announce` + PAGE-AWARE (`key::subPage`) TIMER & WATCHDOG ---
let _slideAnchorPageKey93 = "";
let _slideAnchorStartMs93 = 0;

const _origShowSlide93 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  window._tvRenderSeq93 = (window._tvRenderSeq93 || 0) + 1;

  // Fix #3: Zero-Stinger In-Place Refresh when locked on `"pre_hs_announce"` (13:50–13:59)!
  if (!isTvScreenSuspended79()) {
    const anCheck = computeAllTvAnalytics();
    const nextList = buildActiveSlidesList(anCheck);
    if (nextList.length === 1 && nextList[0] === "pre_hs_announce" && $("tvHsPreStageRoot92")) {
      const ps = getHsPreAnnounceState93(anCheck.bdt);
      const w95 = typeof getHsEffectiveWindowSecs95 === "function" ? getHsEffectiveWindowSecs95() : { populatedVideos: [] };
      const lVids95 = w95.populatedVideos || [];
      const hasVid = lVids95.length > 0;
      const lSig95 = lVids95.map(v => `${v.slot}:${v.startTime}-${v.endTime}:${v.title}`).join(",");
      const wantSig = `${getActiveTvLang87()}|${ps.isLocked ? 1 : 0}|${tvConfig.guestMode ? 1 : 0}|${hasVid ? 1 : 0}|${ps.startStr}|${ps.endStr}|${lSig95}`;
      const curSig = $("tvHsPreStageRoot92").getAttribute("data-prehs-sig") || "";

      if (curSig === wantSig) {
        tvSlides = nextList;
        tvSlideIdx = 0;
        syncStaticTvShellLang87(false);
        tickHsPreAnnounceInPlace93();
        tvSlideStartMs = Date.now();
        _slideAnchorPageKey93 = "pre_hs_announce::0";
        _slideAnchorStartMs93 = Date.now();
        clearTimeout(tvSlideTimer);
        clearTimeout(tvSubPageTimer);
        if (!tvPaused) tvSlideTimer = setTimeout(() => showCurrentSlide(false, false), 20000);
        return;
      }
      // Language (45s EN <-> BN) or config changed while locked -> update cleanly WITHOUT stinger curtain!
      useStinger = false;
    }
  }

  const prevPageKey = _slideAnchorPageKey93;
  const prevStart = _slideAnchorStartMs93;
  const isBgSoftRefresh = (!resetSub && !useStinger);

  const res = _origShowSlide93(resetSub, useStinger);
  const newKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
  const newPageKey = `${newKey}::${tvSubPage}`;
  const now = Date.now();

  if (isBgSoftRefresh && newKey && newPageKey === prevPageKey && prevStart > 0) {
    // Same slide AND same subPage: preserve original remaining time so background refreshes never cause stuck loops!
    _slideAnchorStartMs93 = prevStart;
    const isSingleLocked = (tvSlides && tvSlides.length === 1);
    const isMediaOwned = (newKey === "video" || newKey === "hs_video" || newKey === "hs_countdown");
    if (!tvPaused && !isSingleLocked && !isMediaOwned) {
      const targetDur = tvCurrentDurationMs || ((tvConfig.slideSec || 16) * 1000);
      const elapsed = now - prevStart;
      const remMs = Math.max(2500, targetDur - elapsed);
      const totPages = Number(window._tvLastRenderedTotalPages93) || 1;
      const hasMoreSubPages = (totPages > 1 && (tvSubPage + 1) < totPages);
      tvSlideStartMs = prevStart;
      clearTimeout(tvSlideTimer);
      clearTimeout(tvSubPageTimer);
      if (hasMoreSubPages) {
        tvSubPageTimer = setTimeout(() => {
          tvSubPage++;
          showCurrentSlide(false, false);
        }, remMs);
      } else {
        tvSlideTimer = setTimeout(() => {
          const nextIdx = (tvSlideIdx + 1) % Math.max(1, tvSlides.length);
          if (nextIdx === 0) tvTourCount++;
          tvSlideIdx = nextIdx;
          showCurrentSlide(true, true);
        }, remMs);
      }
    }
  } else {
    // Fresh slide OR fresh subPage (e.g. Page 1 -> Page 2): grant full duration!
    _slideAnchorPageKey93 = newPageKey;
    _slideAnchorStartMs93 = now;
  }
  return res;
};

// Unified Page-Aware Anti-Stuck Watchdog (every 5s):
setInterval(() => {
  if (!tvUnlocked || tvPaused || !window._tvCoreDataLoaded80) return;
  if (typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) return;
  if (!Array.isArray(tvSlides) || tvSlides.length <= 1) return;

  const curKey = tvSlides[tvSlideIdx] || "";
  if (curKey === "video" || curKey === "hs_video" || curKey === "hs_countdown" || curKey === "ders_active" || curKey === "holiday_day" || curKey === "pre_hs_announce") {
    return;
  }

  const dur = tvCurrentDurationMs || ((tvConfig.slideSec || 16) * 1000);
  const maxAllowedMs = Math.max(28000, dur + 12000);
  if (_slideAnchorStartMs93 > 0 && (Date.now() - _slideAnchorStartMs93) > maxAllowedMs) {
    const totPages = Number(window._tvLastRenderedTotalPages93) || 1;
    if (totPages > 1 && (tvSubPage + 1) < totPages) {
      tvSubPage++;
      _slideAnchorPageKey93 = "";
      _slideAnchorStartMs93 = Date.now();
      showCurrentSlide(false, false);
    } else {
      const nextIdx = (tvSlideIdx + 1) % tvSlides.length;
      if (nextIdx === 0) tvTourCount++;
      tvSlideIdx = nextIdx;
      _slideAnchorPageKey93 = "";
      _slideAnchorStartMs93 = Date.now();
      showCurrentSlide(true, false);
    }
  }
}, 5000);


// ============================================================================
// v=ist86 / ist98 HAFTA SONU 3 SCHEDULED VIDEOS + POST-END MODE (`tatil` vs `normal`)
// + FINAL 10-MINUTE LOCK VIDEO LINEUP + TV BOOT & TRANSITION HARDENING
// - 100% Language-Independent Pure Helpers (ZERO boot recursion cycles!)
// - Active `hs_video` Grace Completion (NEVER cut off mid-video at end time!)
// - Single-Shot Mode Boundary Sync (ZERO double-stinger at 15:00/16:15!)
// - Boot Self-Recovery Guard (NEVER stuck on "Preparing live broadcast board...")
// ============================================================================

const DEFAULT_HS_VIDEOS_TV95 = [
  { slot: 1, title: "", url: "", startTime: "15:00", endTime: "15:30" },
  { slot: 2, title: "", url: "", startTime: "15:30", endTime: "16:00" },
  { slot: 3, title: "", url: "", startTime: "16:00", endTime: "16:15" }
];

DEFAULT_TV_CONFIG.hsConfig.postEndMode = "tatil";
DEFAULT_TV_CONFIG.hsConfig.videosMigrated96 = false;
DEFAULT_TV_CONFIG.hsConfig.videos = DEFAULT_HS_VIDEOS_TV95.map(v => ({ ...v }));

function normalizeHsVideosTv95(hcObj) {
  const hc = (hcObj && typeof hcObj === "object") ? hcObj : {};
  const hasExplicitArray = Array.isArray(hc.videos) && hc.videos.length > 0;
  const raw = hasExplicitArray ? hc.videos : [];
  const out = DEFAULT_HS_VIDEOS_TV95.map((def, idx) => {
    const it = (raw[idx] && typeof raw[idx] === "object") ? raw[idx] : {};
    const st = /^\d{1,2}:\d{2}$/.test(String(it.startTime || "").trim()) ? String(it.startTime).trim() : def.startTime;
    const et = /^\d{1,2}:\d{2}$/.test(String(it.endTime || "").trim()) ? String(it.endTime).trim() : def.endTime;
    const sSec = parseHhMmToSec(st);
    let eSec = parseHhMmToSec(et);
    if (eSec <= sSec) eSec = Math.min(86340, sSec + 1800);
    return {
      slot: idx + 1,
      title: String(it.title || "").trim(),
      url: String(it.url || "").trim(),
      startTime: st,
      endTime: fmtSecHhMm(eSec),
      startSec: sSec,
      endSec: eSec
    };
  });
  // Legacy fallback ONLY if `hc.videos` has never been migrated to 3-slot array yet!
  if (!hc.videosMigrated96 && !hasExplicitArray && !out.some(v => v.url) && hc.videoUrl && String(hc.videoUrl).trim()) {
    out[0].url = String(hc.videoUrl).trim();
    if (!out[0].title && hc.videoTitle) out[0].title = String(hc.videoTitle).trim();
    const hsStart = /^\d{1,2}:\d{2}$/.test(String(hc.startTime || "").trim()) ? String(hc.startTime).trim() : "14:00";
    const hsEnd = /^\d{1,2}:\d{2}$/.test(String(hc.endTime || "").trim()) ? String(hc.endTime).trim() : "15:00";
    out[0].startTime = hsStart;
    out[0].endTime = hsEnd;
    out[0].startSec = parseHhMmToSec(hsStart);
    out[0].endSec = Math.max(out[0].startSec + 600, parseHhMmToSec(hsEnd));
  }
  return out;
}

function normalizeHsConfigObjectTv96(baseHc, patchHc) {
  const merged = { ...(DEFAULT_TV_CONFIG.hsConfig || {}), ...(baseHc || {}), ...(patchHc || {}) };
  merged.enabled = merged.enabled !== false;
  merged.startTime = /^\d{1,2}:\d{2}$/.test(String(merged.startTime || "").trim()) ? String(merged.startTime).trim() : "14:00";
  merged.endTime = /^\d{1,2}:\d{2}$/.test(String(merged.endTime || "").trim()) ? String(merged.endTime).trim() : "15:00";
  merged.postEndMode = (merged.postEndMode === "normal") ? "normal" : "tatil";
  merged.videosMigrated96 = Boolean(merged.videosMigrated96 || Array.isArray((patchHc && patchHc.videos) || (baseHc && baseHc.videos)));
  merged.videos = normalizeHsVideosTv95(merged);
  return merged;
}

const _origNormCfg95 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg95(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const hc = (meta.hs_config && typeof meta.hs_config === "object") ? meta.hs_config : {};
  out.hsConfig = normalizeHsConfigObjectTv96(out.hsConfig, hc);
  return out;
};

// Ensure `applyFastRemotePacket87` normalizes `dm.hs_config` identically to `normalizeTvConfig`
// so the 10-second fallback poller sees an identical signature (ZERO double re-render!)
const _origApplyFastPacket96 = applyFastRemotePacket87;
applyFastRemotePacket87 = async function (packet) {
  if (packet && packet.deltaMeta && packet.deltaMeta.hs_config && typeof packet.deltaMeta.hs_config === "object") {
    packet.deltaMeta.hs_config = normalizeHsConfigObjectTv96(tvConfig.hsConfig, packet.deltaMeta.hs_config);
  }
  return await _origApplyFastPacket96(packet);
};

// Pure effective window helper: extends Hafta Sonu end time to latest populated video end time if later!
function getHsEffectiveWindowSecs95() {
  const base = getHsWindowSecs93();
  const hc = base.hc || DEFAULT_TV_CONFIG.hsConfig;
  const allSlots = normalizeHsVideosTv95(hc);
  const populatedVideos = hc.videoEnabled ? allSlots.filter(v => Boolean(v.url)) : [];
  let effectiveEndSec = base.endSec;
  populatedVideos.forEach(v => {
    if (v.endSec > effectiveEndSec) effectiveEndSec = v.endSec;
  });
  const effectiveEndStr = fmtSecHhMm(effectiveEndSec);
  const postEndMode = (hc.postEndMode === "normal") ? "normal" : "tatil";
  return {
    ...base,
    effectiveEndSec,
    effectiveEndStr,
    postEndMode,
    allSlots,
    populatedVideos
  };
}

// Grace check: true ONLY while `hs_video` is actively playing on `<video id="tvSpecialVideoEl">`
// so a video that started at 16:13 is allowed to finish completely instead of being cut off at 16:15:00!
let _activeHsVideoSlotObj96 = null;
function isHsVideoActivelyFinishing96() {
  if (tvPaused) return false;
  const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
  if (curKey !== "hs_video") return false;
  const vid = $("tvSpecialVideoEl");
  if (!vid || vid.ended || vid.error) return false;
  return !vid.paused || Boolean(_tvAudioBlockedByBrowser93);
}

// Resolve which scheduled video slot should play in Babak 5 right now (Pola 1)
function resolveActiveHsVideoSlot95(bdtArg, allowFallback = false) {
  const w = getHsEffectiveWindowSecs95();
  if (!w.populatedVideos.length) return null;
  const b = bdtArg || _origGetBdtNow87();
  const matched = w.populatedVideos.find(v => b.secs >= v.startSec && b.secs < v.endSec);
  if (matched) return matched;
  if (isHsVideoActivelyFinishing96() && _activeHsVideoSlotObj96 && _activeHsVideoSlotObj96.url) {
    return _activeHsVideoSlotObj96;
  }
  if (allowFallback) return w.populatedVideos[0];
  return null;
}

// Update `isHaftaSonuActiveNow74` to honor `effectiveEndSec` + 15-minute grace while final `hs_video` finishes!
isHaftaSonuActiveNow74 = function (bdt) {
  if (tvDemoForceHaftaSonu74) return true;
  if (IS_DEMO_MODE) return false;
  const w = getHsEffectiveWindowSecs95();
  if (w.hc.previewUntil && Date.now() < Number(w.hc.previewUntil)) return true;
  if (w.hc.enabled === false) return false;
  if (bdt.dow !== 6) return false;
  if (bdt.secs >= w.startSec && bdt.secs < w.effectiveEndSec) return true;
  if (bdt.secs >= w.effectiveEndSec && bdt.secs < (w.effectiveEndSec + 900) && isHsVideoActivelyFinishing96()) {
    return true;
  }
  return false;
};

// Update pure boolean holiday check to respect `postEndMode` (`tatil` vs `normal`), `effectiveEndSec`, & active video grace!
isHolidayActivePure94 = function (bdtArg) {
  if (tvDemoForcePreHs93 || tvDemoForceHaftaSonu74) return false;
  if (tvDemoForceHoliday62) return true;
  if (IS_DEMO_MODE) return false;

  const b = bdtArg || _origGetBdtNow87();
  const ov = tvConfig && tvConfig.holidayOverride;
  if (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
    return true;
  }
  if (ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) {
    return false;
  }
  if (!tvConfig || tvConfig.holidayScreenEnabled === false) return false;

  if (b.dow === 0 || isOfficialMadrasahTatil62(b.iso)) return true;

  const w = getHsEffectiveWindowSecs95();
  if (
    b.dow === 6
    && w.hc.enabled !== false
    && w.postEndMode !== "normal"
    && b.secs >= w.effectiveEndSec
    && !isHsPreviewActiveNow93()
    && !isHsVideoActivelyFinishing96()
  ) {
    return true;
  }
  return false;
};

// Update `getActiveHolidayInfo62` so Saturday post-HS respects `postEndMode === "normal"`, `effectiveEndSec`, & active video grace!
const _origGetHolInfo95 = _origGetHolInfo93;
getActiveHolidayInfo62 = function (bdt) {
  const base = _origGetHolInfo95(bdt);
  if (tvDemoForcePreHs93 || tvDemoForceHaftaSonu74) {
    return { ...base, active: false };
  }
  const w = getHsEffectiveWindowSecs95();
  const ov = tvConfig.holidayOverride;
  const forcedOff = Boolean(ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt)));
  const isSatPostHsTatil = !IS_DEMO_MODE
    && bdt.dow === 6
    && w.hc.enabled !== false
    && w.postEndMode !== "normal"
    && bdt.secs >= w.effectiveEndSec
    && !isHsPreviewActiveNow93()
    && !isHsVideoActivelyFinishing96()
    && !forcedOff
    && tvConfig.holidayScreenEnabled !== false;

  if (!isSatPostHsTatil) {
    return base;
  }

  const bn = isBn87();
  const dArr = bn ? DAYS_BN_87 : DAYS_EN_87;
  const mArr = bn ? MONTHS_BN_87 : MONTHS_EN_87;

  let daysAhead = 1;
  let nextISO = addDaysISO(bdt.iso, 1);
  while (daysAhead < 14 && isFullDayOffDate62(nextISO)) {
    daysAhead++;
    nextISO = addDaysISO(bdt.iso, daysAhead);
  }
  const nextDt = parseISO(nextISO);
  const nextDayName = dArr[nextDt.getUTCDay()] || dArr[1];
  const nextDateLabel = `${nextDt.getUTCDate()} ${mArr[nextDt.getUTCMonth()]} ${nextDt.getUTCFullYear()}`;
  const remSec = Math.max(0, daysAhead * 86400 - bdt.secs);
  const totalSpan = Math.max(3600, daysAhead * 86400 - w.effectiveEndSec);
  const pct = Math.max(2, Math.min(100, Math.round(((bdt.secs - w.effectiveEndSec) / totalSpan) * 100)));

  return {
    ...base,
    active: true,
    isSunday: false,
    isSatPostHs: true,
    title: bn ? "সাপ্তাহিক ছুটি • বিশ্রামের সময়" : "WEEKEND • HOLIDAY TIME",
    subtitle: bn ? "সাপ্তাহিক ফাইনাল সম্পন্ন • ছুটির সময় চলছে" : "WEEKEND FINALE COMPLETED • HOLIDAY IN PROGRESS",
    nextLine: bn ? `পরবর্তী দরস শুরু: ${nextDayName}` : `Classes Resume on ${nextDayName}`,
    countdownText: fmtHolidayCountdown62(remSec),
    pct,
    footNote: bn
      ? `শুভ সাপ্তাহিক ছুটি • আগামী ${nextDayName} (${nextDateLabel}) রাত ০০:০০ থেকে পুনরায় লাইভ দরস ট্র্যাকিং শুরু হবে।`
      : `Blessed Weekend • Live class tracking will refresh on ${nextDayName} (${nextDateLabel}) at 00:00.`
  };
};

// Prevent double `showCurrentSlide(true, true)` when `tvWasHaftaSonu74` and `tvWasHoliday62` flip in the exact same 1-second tick!
const _origOverlays96 = updateIst50OverlaysAndModes;
updateIst50OverlaysAndModes = function () {
  if (tvUnlocked) {
    const bNow = _origGetBdtNow87();
    const nextHol = isHolidayActivePure94(bNow);
    const nextHs = isHaftaSonuActiveNow74(bNow);
    if (tvWasHoliday62 !== null && tvWasHaftaSonu74 !== null && nextHol !== tvWasHoliday62 && nextHs !== tvWasHaftaSonu74) {
      // Pre-sync `tvWasHaftaSonu74` so `tvWasHoliday62` performs the single clean transition!
      tvWasHaftaSonu74 = nextHs;
      tvHsLangCycleIdx74 = 0;
    }
  }
  return _origOverlays96();
};

// Update top program strip for `effectiveEndStr` & `postEndMode === "normal"`
const _origUpdateStrip95 = updateProgramAndNamazStrip;
updateProgramAndNamazStrip = function () {
  _origUpdateStrip95();
  const bdt = getBdtNow();
  if (!IS_DEMO_MODE && bdt.dow === 6) {
    const w = getHsEffectiveWindowSecs95();
    if (w.hc.enabled !== false) {
      const bn = isBn87();
      if (isHaftaSonuActiveNow74(bdt)) {
        setTextIfChanged73("tvDersText", bn
          ? `সাপ্তাহিক মহা-ফাইনাল চলছে (${w.startStr} – ${w.effectiveEndStr})`
          : `WEEKEND GRAND FINALE LIVE (${w.startStr} – ${w.effectiveEndStr})`);
      } else if (w.postEndMode === "normal" && bdt.secs >= w.effectiveEndSec && !isHolidayActivePure94(bdt)) {
        setTextIfChanged73("tvDersText", bn
          ? "সাপ্তাহিক ফাইনাল সমাপ্ত • সাধারণ সম্প্রচার চলছে"
          : "Weekend Finale Completed • Normal Broadcast Active");
      }
    }
  }
};

// Upgrade `buildActiveSlidesList` for Pola 1 (Babak 1–4 + Active Scheduled Video in Babak 5!)
const _origBuildSlides95 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  const bdt = (an && an.bdt) || getBdtNow();
  const isPreview = isHsPreviewActiveNow93();
  const isLiveHs = !isPreview && !isHolidayActivePure94(bdt) && isHaftaSonuActiveNow74(bdt);

  if (isPreview || isLiveHs) {
    const seq = [];
    const cdSec = Number(tvConfig.hsConfig?.countdownSec ?? 15);
    if (cdSec > 0 && !_tvHsDidCountdown75) seq.push("hs_countdown");
    seq.push("hs_score", "hs_groups", "hs_stars");
    if (!tvConfig.guestMode) seq.push("hs_muhasabah");
    const activeSlot = resolveActiveHsVideoSlot95(bdt, isPreview || IS_DEMO_MODE);
    if (activeSlot && activeSlot.url) seq.push("hs_video");
    return seq;
  }

  return _origBuildSlides95(an);
};

// Upgrade Babak 5 Video Renderer (`renderHsAct5Video74`) to play the active scheduled slot (Video 1, 2, or 3!)
renderHsAct5Video74 = function (L) {
  const lang = getActiveHsLang74();
  const bn = lang === "bn";
  const bdt = getBdtNow();
  const w = getHsEffectiveWindowSecs95();
  const slot = resolveActiveHsVideoSlot95(bdt, true);
  _activeHsVideoSlotObj96 = slot ? { ...slot } : null;
  const url = String((slot && slot.url) || w.hc.videoUrl || "").trim();
  const rawTitle = String((slot && slot.title) || "").trim();
  const slotNum = (slot && slot.slot) || 1;
  const totVids = Math.max(1, w.populatedVideos.length);
  const title = (!rawTitle || /Haftanın Büyük Finali|Özel Video|Hafta Sonu/i.test(rawTitle))
    ? (bn ? `সাপ্তাহিক বিশেষ ভিডিও ${slotNum}` : `WEEKEND SPECIAL VIDEO #${slotNum}`)
    : rawTitle;
  const timeTag = slot ? `${slot.startTime}–${slot.endTime}` : `${w.startStr}–${w.effectiveEndStr}`;
  const muted = (tvConfig.soundChime === false) || Boolean(w.hc.videoMuted);

  return {
    totalPages: 1,
    durMs: 300000,
    slideMode: "stars",
    confetti: true,
    redzone: false,
    isVideo: true,
    stinger: title,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title"><span class="tv-title-ico">${ICONS.play}</span><span>${esc(title)}</span></div>
        <span id="tvVideoLivePill" class="tv-slide-pill">🎬 ${bn ? `ভিডিও ${slotNum}/${totVids}` : `VIDEO ${slotNum}/${totVids}`} • ${esc(timeTag)}</span>
      </div>
      <div class="tv-video-theater">
        <div class="tv-video-frame-52">
          <video id="tvSpecialVideoEl" src="${esc(url)}" autoplay playsinline ${muted ? "muted" : ""}></video>
          <span class="tv-video-sound-pill">${muted ? (bn ? "🔇 নিঃশব্দ" : "🔇 Muted") : (bn ? "🔊 সশব্দ" : "🔊 Sound On")}</span>
          <div class="tv-video-bar-wrap">
            <span id="tvVideoTimeLbl" class="tv-video-time-lbl">00:00 / --:--</span>
            <div class="tv-video-prog-rail"><div id="tvVideoProgFill" class="tv-video-prog-fill"></div></div>
          </div>
        </div>
      </div>
    </div>`
  };
};

// Upgrade Pre-Hafta Sonu Countdown Announcement Slide (`renderHsPreAnnounceSlide93`):
const _origGetPreState95 = getHsPreAnnounceState93;
getHsPreAnnounceState93 = function (bdt) {
  const st = _origGetPreState95(bdt);
  const w = getHsEffectiveWindowSecs95();
  if (tvDemoForcePreHs93) {
    return { ...st, isLocked: true, remSec: 485, pct: 86, startStr: w.startStr, endStr: w.effectiveEndStr };
  }
  return { ...st, endStr: w.effectiveEndStr };
};

renderHsPreAnnounceSlide93 = function (an) {
  const bdt = (an && an.bdt) || getBdtNow();
  const ps = getHsPreAnnounceState93(bdt);
  const w = getHsEffectiveWindowSecs95();
  const lang = getActiveTvLang87();
  const bn = lang === "bn";
  const parts = fmtSplitHhMmSs93(ps.remSec);

  const lineupVids = w.populatedVideos.length
    ? w.populatedVideos
    : (tvDemoForcePreHs93
        ? [
            { slot: 1, startTime: "15:00", endTime: "15:30", title: bn ? "সাপ্তাহিক অনুপ্রেরণা ভিডিও" : "Weekly Motivation Video" },
            { slot: 2, startTime: "15:30", endTime: "16:00", title: bn ? "মাদ্রাসা বিশেষ আয়োজন" : "Madrasah Special Highlights" },
            { slot: 3, startTime: "16:00", endTime: "16:15", title: bn ? "মহা-ফাইনাল সমাপনী ভিডিও" : "Grand Finale Closing Video" }
          ]
        : []);
  const hasFinaleVideo = lineupVids.length > 0;
  const showLineup = Boolean(ps.isLocked && hasFinaleVideo);

  const kickerTxt = ps.isLocked
    ? (bn ? "🔔 শেষ ১০ মিনিট • টিভির সামনে একত্রিত হোন!" : "🔔 FINAL 10 MINUTES • PLEASE GATHER IN FRONT OF THE TV!")
    : (bn ? `📣 বিশেষ ঘোষণা • আজ বিকাল ${ps.startStr} ঘটিকায়` : `📣 SPECIAL ANNOUNCEMENT • TODAY AT ${ps.startStr}`);

  const titleTxt = bn
    ? "সাপ্তাহিক মহা-ফাইনাল বিশেষ পর্ব"
    : "WEEKEND GRAND FINALE • SPECIAL BROADCAST";

  const subTxt = ps.isLocked
    ? (bn
        ? "আর মাত্র কয়েক মিনিট বাকি! সকল ছাত্রকে নীরবে টিভির সামনে উপস্থিত হওয়ার আহ্বান জানানো হচ্ছে।"
        : "Just moments away! All students are invited to gather quietly in front of the TV.")
    : (bn
        ? `বিকাল ${ps.startStr} – ${ps.endStr} ঘটিকায় সপ্তাহের চূড়ান্ত ফলাফল, চ্যাম্পিয়ন গ্রুপ ও সেরা তারকাদের নাম ঘোষণা হবে!`
        : `At ${ps.startStr} – ${ps.endStr}, this week's champion group, 100% zero-miss heroes, and full weekly results will be revealed!`);

  const agendaPills = [
    `<span class="hs92-agenda-pill is-gold">🏆 ${bn ? "সপ্তাহের চ্যাম্পিয়ন গ্রুপ" : "Weekly Champion Group"}</span>`,
    `<span class="hs92-agenda-pill">🌟 ${bn ? "১০০% শতভাগ সফল তারকা" : "100% Zero-Miss Heroes"}</span>`
  ];
  if (!tvConfig.guestMode) {
    agendaPills.push(`<span class="hs92-agenda-pill">🌧️ ${bn ? "সাপ্তাহিক মুহাসাবা" : "Weekly Muhasabah"}</span>`);
  }
  if (hasFinaleVideo && !showLineup) {
    agendaPills.push(`<span class="hs92-agenda-pill is-gold">🎬 ${bn ? "সাপ্তাহিক ফাইনাল বিশেষ ভিডিও" : "Grand Finale Video"}</span>`);
  }

  const lineupHtml = showLineup ? `
    <div class="hs95-lineup-box">
      <div class="hs95-lineup-head">🎬 ${bn ? "আজকের বিশেষ ভিডিও সূচি" : "TODAY'S SPECIAL VIDEO LINEUP"}</div>
      <div class="hs95-lineup-list">
        ${lineupVids.map(v => {
          const vTitle = v.title || (bn ? `বিশেষ ভিডিও ${v.slot}` : `Special Video #${v.slot}`);
          return `<div class="hs95-lineup-item">
            <span class="hs95-lineup-time">${esc(v.startTime)}–${esc(v.endTime)}</span>
            <span class="hs95-lineup-title">${esc(vTitle)}</span>
          </div>`;
        }).join("")}
      </div>
    </div>` : "";

  const lineupSig = lineupVids.map(v => `${v.slot}:${v.startTime}-${v.endTime}:${v.title}`).join(",");
  const stateSig = `${lang}|${ps.isLocked ? 1 : 0}|${tvConfig.guestMode ? 1 : 0}|${hasFinaleVideo ? 1 : 0}|${ps.startStr}|${ps.endStr}|${lineupSig}`;

  return {
    totalPages: 1,
    durMs: ps.isLocked ? 20000 : Math.max((tvConfig.slideSec || 16) * 1000, 16000),
    slideMode: "hafta_sonu",
    confetti: false,
    redzone: false,
    stinger: bn ? "📣 সাপ্তাহিক ফাইনাল ঘোষণা" : "📣 WEEKEND FINALE COMING SOON",
    html: `<div class="tv-slide-wrap">
      <div id="tvHsPreStageRoot92" class="hs92-pre-stage" data-prehs-sig="${esc(stateSig)}">
        <div id="tvHsPreCard92" class="hs92-pre-card ${ps.isLocked ? "is-final10" : ""} ${showLineup ? "has-lineup-95" : ""}">
          <div class="hs92-pre-top">
            <div id="tvHsPreKicker92" class="hs92-pre-kicker">${esc(kickerTxt)}</div>
            <div class="hs92-pre-title">${esc(titleTxt)}</div>
            <div id="tvHsPreSub92" class="hs92-pre-sub">${esc(subTxt)}</div>
          </div>

          <div class="hs92-pre-cd-shell">
            <div class="hs92-pre-cd-boxes">
              <div class="hs92-cd-unit">
                <span id="hs92CdHh" class="hs92-cd-num">${parts.hh}</span>
                <span class="hs92-cd-lbl">${bn ? "ঘণ্টা" : "HOURS"}</span>
              </div>
              <span class="hs92-cd-colon">:</span>
              <div class="hs92-cd-unit">
                <span id="hs92CdMm" class="hs92-cd-num">${parts.mm}</span>
                <span class="hs92-cd-lbl">${bn ? "মিনিট" : "MINUTES"}</span>
              </div>
              <span class="hs92-cd-colon">:</span>
              <div class="hs92-cd-unit">
                <span id="hs92CdSs" class="hs92-cd-num">${parts.ss}</span>
                <span class="hs92-cd-lbl">${bn ? "সেকেন্ড" : "SECONDS"}</span>
              </div>
            </div>
            <div class="hs92-pre-prog-rail">
              <div id="hs92PreProgFill" class="hs92-pre-prog-fill" style="transform:scaleX(${(ps.pct / 100).toFixed(3)});"></div>
            </div>
          </div>

          <div class="hs92-pre-agenda">
            ${agendaPills.join("")}
          </div>

          ${lineupHtml}

          <div class="hs92-pre-foot">
            <span>✨ ${bn ? `বিকাল ${ps.startStr}-এর আগেই আজকের সবক সম্পন্ন করে সেরা তারকাদের তালিকায় স্থান করে নাও!` : `Complete your lesson before ${ps.startStr} to claim your spot among this week's heroes!`}</span>
            <span class="hs92-pre-time-chip">⏰ ${esc(ps.startStr)} – ${esc(ps.endStr)}</span>
          </div>
        </div>
      </div>
    </div>`
  };
};

// --- BOOT & FIRST-RENDER SELF-RECOVERY GUARD (`v=ist98`) ---
// Ensures Smart TV Bro NEVER remains stuck on "Preparing live broadcast board..."
// even if router Wi-Fi comes online late or initial `groups`/`students` query times out!
let _bootRetryInFlight96 = false;
const _origRefresh96 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  const hadCoreBefore = Boolean(window._tvCoreDataLoaded80);
  await _origRefresh96(isFirst, checkBreaking);
  const hasCoreNow = Boolean(window._tvCoreDataLoaded80);

  // If initial boot got `tv_config` but `groups`/`students` timed out, retry quickly in 6s instead of 45s!
  if (!IS_DEMO_MODE && !hasCoreNow && !_bootRetryInFlight96) {
    _bootRetryInFlight96 = true;
    setTimeout(() => {
      _bootRetryInFlight96 = false;
      if (!window._tvCoreDataLoaded80) void refreshLoop(true, false);
    }, 6500);
  }

  // If core roster just arrived on a non-first refresh, or `.tv-boot-loader` is still mounted, paint `#tvStage` immediately!
  if (tvUnlocked && !isTvScreenSuspended79()) {
    const stillBootSpinner = Boolean(document.querySelector("#tvStage .tv-boot-loader"));
    if (stillBootSpinner || (!hadCoreBefore && hasCoreNow && !isFirst)) {
      showCurrentSlide(true, false);
    }
  }
};

// Independent 10-second Boot Spinner Watchdog
setInterval(() => {
  if (_bootRetryInFlight96) return;
  const lockHidden = !$("tvLockOverlay") || $("tvLockOverlay").classList.contains("hidden");
  if (!lockHidden) return;
  if (typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) return;
  const stillBootSpinner = Boolean(document.querySelector("#tvStage .tv-boot-loader"));
  if (stillBootSpinner) {
    _bootRetryInFlight96 = true;
    void refreshLoop(true, false).finally(() => { _bootRetryInFlight96 = false; });
  }
}, 10000);


// ============================================================================
// v=ist88 / ist98 SIFIR ZAYİAT AI SQUAD + COMEBACK HEROES + LIVE CELEBRATION POP-UP
// + STRICT SABAH İLK 5 ISOLATION + SUB-SECOND AI MEDIA CACHE EVICTION & DEMO SUPPORT
// ============================================================================

DEFAULT_TV_CONFIG.enabledSlides.zero_miss_squad = true;
DEFAULT_TV_CONFIG.enabledSlides.comeback_heroes = true;
DEFAULT_TV_CONFIG.livePopupEnabled = true;
DEFAULT_TV_CONFIG.hsAiMedia.heroDaily1 = {};
DEFAULT_TV_CONFIG.hsAiMedia.heroDaily2 = {};
DEFAULT_TV_CONFIG.hsAiMedia.heroDaily3 = {};
if (!DEFAULT_SLIDE_ORDER.includes("zero_miss_squad")) DEFAULT_SLIDE_ORDER.push("zero_miss_squad");
if (!DEFAULT_SLIDE_ORDER.includes("comeback_heroes")) DEFAULT_SLIDE_ORDER.push("comeback_heroes");

const _origNormCfg98 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg98(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const mRaw = (meta.hs_ai_media && typeof meta.hs_ai_media === "object") ? meta.hs_ai_media : {};
  const ai = out.hsAiMedia || { hero: {}, sad: {}, hoca: {}, dersSlots: [], morningTop5: {} };
  ["heroDaily1", "heroDaily2", "heroDaily3"].forEach(k => {
    ai[k] = (mRaw[k] && typeof mRaw[k] === "object") ? mRaw[k] : {};
  });
  out.hsAiMedia = ai;
  out.livePopupEnabled = (meta.live_popup_enabled !== false);
  if (!out.enabledSlides || typeof out.enabledSlides !== "object") out.enabledSlides = {};
  out.enabledSlides.zero_miss_squad = en.zero_miss_squad !== false;
  out.enabledSlides.comeback_heroes = en.comeback_heroes !== false;

  if (Array.isArray(out.slideOrder)) {
    if (!out.slideOrder.includes("zero_miss_squad")) {
      const idxAfterMorning = out.slideOrder.indexOf("morning");
      out.slideOrder.splice(idxAfterMorning >= 0 ? idxAfterMorning + 1 : Math.min(2, out.slideOrder.length), 0, "zero_miss_squad");
    }
    if (!out.slideOrder.includes("comeback_heroes")) {
      const idxAfterZm = out.slideOrder.indexOf("zero_miss_squad");
      out.slideOrder.splice(idxAfterZm >= 0 ? idxAfterZm + 1 : Math.min(3, out.slideOrder.length), 0, "comeback_heroes");
    }
  }
  return out;
};

// Include `heroDaily1..3`, `zero_miss_squad`, `comeback_heroes`, and `livePopupEnabled` in config signature!
const _origGetSig98 = getTvConfigSig54;
getTvConfigSig54 = function () {
  const ai = (tvConfig && tvConfig.hsAiMedia) || {};
  const en = (tvConfig && tvConfig.enabledSlides) || {};
  return _origGetSig98()
    + "|zm98:" + String(en.zero_miss_squad !== false)
    + "|cb98:" + String(en.comeback_heroes !== false)
    + "|lp98:" + String(tvConfig && tvConfig.livePopupEnabled !== false)
    + "|hd1:" + JSON.stringify(ai.heroDaily1 || {})
    + "|hd2:" + JSON.stringify(ai.heroDaily2 || {})
    + "|hd3:" + JSON.stringify(ai.heroDaily3 || {});
};

// Fix #4: Strict `Sabah İlk 5` Isolation — NEVER fall back to `ai.hero` (Hafta Sonu Heroik) when `İlk 5` is deleted!
resolveMorningTop5HeroUrl86 = function (sid) {
  const idStr = String(sid || "").trim();
  if (!idStr) return "";
  const ai = (tvConfig && tvConfig.hsAiMedia) || {};
  if (ai.morningTop5 && ai.morningTop5[idStr]) return String(ai.morningTop5[idStr]).trim();
  return "";
};

// Evict removed `tv-media` URLs from Smart TV's local Service Worker `farukiye-tv-media-v1` cache
function collectAllAiMediaUrlsTv98(aiObj) {
  const urls = new Set();
  if (!aiObj || typeof aiObj !== "object") return urls;
  ["morningTop5", "heroDaily1", "heroDaily2", "heroDaily3", "hero", "sad", "hoca"].forEach(cat => {
    const m = aiObj[cat];
    if (m && typeof m === "object") {
      Object.values(m).forEach(u => { if (u && typeof u === "string") urls.add(u.split("?")[0]); });
    }
  });
  if (Array.isArray(aiObj.dersSlots)) {
    aiObj.dersSlots.forEach(sl => { if (sl && sl.url) urls.add(String(sl.url).split("?")[0]); });
  }
  return urls;
}

async function evictRemovedTvMediaUrls98(prevAi, nextAi) {
  if (typeof caches === "undefined" || !caches || typeof caches.open !== "function") return;
  const oldSet = collectAllAiMediaUrlsTv98(prevAi);
  const newSet = collectAllAiMediaUrlsTv98(nextAi);
  const removed = [];
  oldSet.forEach(u => { if (!newSet.has(u)) removed.push(u); });
  if (!removed.length) return;
  try {
    const cache = await caches.open("farukiye-tv-media-v1");
    const keys = await cache.keys();
    await Promise.all(keys.map(req => {
      const cleanReq = String(req.url || "").split("?")[0];
      if (removed.includes(cleanReq)) return cache.delete(req);
      return false;
    }));
  } catch (_) {}
}

// Sub-second Fast Broadcast reception for `hs_ai_media` uploads & deletes!
const _origApplyFast98 = applyFastRemotePacket87;
applyFastRemotePacket87 = async function (packet) {
  let aiPatched = false;
  if (packet && packet.deltaMeta && typeof packet.deltaMeta === "object") {
    const dm = packet.deltaMeta;
    if (dm.hs_ai_media && typeof dm.hs_ai_media === "object") {
      const prevAi = tvConfig.hsAiMedia ? JSON.parse(JSON.stringify(tvConfig.hsAiMedia)) : {};
      const nextAi = {
        morningTop5: (dm.hs_ai_media.morningTop5 && typeof dm.hs_ai_media.morningTop5 === "object") ? dm.hs_ai_media.morningTop5 : {},
        heroDaily1:  (dm.hs_ai_media.heroDaily1 && typeof dm.hs_ai_media.heroDaily1 === "object") ? dm.hs_ai_media.heroDaily1 : {},
        heroDaily2:  (dm.hs_ai_media.heroDaily2 && typeof dm.hs_ai_media.heroDaily2 === "object") ? dm.hs_ai_media.heroDaily2 : {},
        heroDaily3:  (dm.hs_ai_media.heroDaily3 && typeof dm.hs_ai_media.heroDaily3 === "object") ? dm.hs_ai_media.heroDaily3 : {},
        hero:        (dm.hs_ai_media.hero && typeof dm.hs_ai_media.hero === "object") ? dm.hs_ai_media.hero : {},
        sad:         (dm.hs_ai_media.sad && typeof dm.hs_ai_media.sad === "object") ? dm.hs_ai_media.sad : {},
        hoca:        (dm.hs_ai_media.hoca && typeof dm.hs_ai_media.hoca === "object") ? dm.hs_ai_media.hoca : {},
        dersSlots:   Array.isArray(dm.hs_ai_media.dersSlots) ? dm.hs_ai_media.dersSlots : (prevAi.dersSlots || [])
      };
      void evictRemovedTvMediaUrls98(prevAi, nextAi);
      tvConfig.hsAiMedia = nextAi;
      if (dm.ai_media_ver) tvConfig.aiMediaVer = Number(dm.ai_media_ver) || Date.now();
      aiPatched = true;
    }
  }
  const res = await _origApplyFast98(packet);
  if (aiPatched && tvUnlocked && window._tvCoreDataLoaded80 && !isTvScreenSuspended79()) {
    preloadHs75MediaAssets();
    const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
    if (["morning_top5", "zero_miss_squad", "comeback_heroes", "hs_stars", "hs_muhasabah", "hs_groups", "ders_active"].includes(curKey)) {
      showCurrentSlide(false, false);
    }
  }
  return res;
};

// Also evict removed URLs when the 10s fallback poller applies a new `tv_config` row
const _origApplyLightRow98 = applyLightTvConfigRow80;
applyLightTvConfigRow80 = function (row) {
  const prevAi = tvConfig && tvConfig.hsAiMedia ? JSON.parse(JSON.stringify(tvConfig.hsAiMedia)) : null;
  const prevVer = (tvConfig && tvConfig.aiMediaVer) || 0;
  _origApplyLightRow98(row);
  const nextVer = (tvConfig && tvConfig.aiMediaVer) || 0;
  if (prevAi && nextVer !== prevVer) {
    void evictRemovedTvMediaUrls98(prevAi, tvConfig.hsAiMedia);
  }
};

// Preload today's active `heroDaily` set gently in background alongside `morningTop5` & Hafta Sonu media
const _origPreload98 = preloadHs75MediaAssets;
preloadHs75MediaAssets = function () {
  _origPreload98();
  const ai = (tvConfig && tvConfig.hsAiMedia) || {};
  const setKey = ["heroDaily1", "heroDaily2", "heroDaily3"][getDailyAiSetIndex97(_origGetBdtNow87())] || "heroDaily1";
  const urls = Object.values(ai[setKey] || {}).filter(Boolean).slice(0, 40);
  let idx = 0;
  const step = () => {
    if (idx >= urls.length) return;
    const u = urls[idx++];
    if (!u || _preloadedUrls75.has(u)) { step(); return; }
    _preloadedUrls75.add(u);
    const im = new Image();
    im.onload = im.onerror = () => setTimeout(step, 180);
    im.src = u;
  };
  if (urls.length) setTimeout(step, 1400);
};

// Seed Rich Demo Dataset (`tv.html?demo=1`) for `zero_miss_squad`, `comeback_heroes`, and `Live Celebration Pop-Up`!
const _origLoadDemo98 = loadDemoDataset;
loadDemoDataset = function () {
  _origLoadDemo98();
  const bdt = _origGetBdtNow87();
  const today = bdt.iso;
  const curMon = getMondayISO(today);
  const prevMon = addDaysISO(curMon, -7);
  const prev2Mon = addDaysISO(curMon, -14);

  tvLogs = (tvLogs || []).filter(l => !(l.date === today && l.studentId === "d7"));
  tvLogs.push({ date: today, studentId: "d7", status: "İzin", updatedAt: new Date(Date.now() - 1800000).toISOString() });

  const comebackSeeds = [
    { sid: "d1", prev2Miss: 4, prevMiss: 3 },
    { sid: "d2", prev2Miss: 3, prevMiss: 4 },
    { sid: "d3", prev2Miss: 4, prevMiss: 3 },
    { sid: "d9", prev2Miss: 3, prevMiss: 3 }
  ];
  comebackSeeds.forEach(cs => {
    for (let k = 0; k < 6; k++) {
      const dPrev2 = addDaysISO(prev2Mon, k);
      const dPrev1 = addDaysISO(prevMon, k);
      tvLogs.push({ date: dPrev2, studentId: cs.sid, status: k < cs.prev2Miss ? "Tidak Setor" : "Setor" });
      tvLogs.push({ date: dPrev1, studentId: cs.sid, status: k < cs.prevMiss ? "Tidak Setor" : "Setor" });
    }
    for (let k = 0; k < 4; k++) {
      const dCur = addDaysISO(curMon, k);
      if (dCur <= today && !tvLogs.some(l => l.date === dCur && l.studentId === cs.sid)) {
        tvLogs.push({ date: dCur, studentId: cs.sid, status: "Setor" });
      }
    }
  });

  if (!tvConfig.hsAiMedia) tvConfig.hsAiMedia = { hero: {}, sad: {}, hoca: {}, dersSlots: [], morningTop5: {}, heroDaily1: {}, heroDaily2: {}, heroDaily3: {} };
  const demoArts = {
    d1: "tv-assets/tv-ders-santri.jpg",
    d2: "tv-assets/tv-ders-tanjiro.jpg",
    d3: "tv-assets/tv-ders-gojo.jpg",
    d4: "tv-assets/tv-ders-cyber.jpg",
    d7: "tv-assets/tv-ders-luffy.jpg",
    d9: "tv-assets/tv-ders-naruto.jpg"
  };
  ["heroDaily1", "heroDaily2", "heroDaily3"].forEach(k => {
    if (!tvConfig.hsAiMedia[k] || !Object.keys(tvConfig.hsAiMedia[k]).length) {
      tvConfig.hsAiMedia[k] = { ...demoArts };
    }
  });
  if (!tvConfig.hsAiMedia.hoca || !Object.keys(tvConfig.hsAiMedia.hoca).length) {
    tvConfig.hsAiMedia.hoca = { "Agus He": "logo.png?v=2" };
  }
};

function getDailyAiSetIndex97(bdt) {
  const d = (bdt && bdt.dow !== undefined) ? bdt.dow : _origGetBdtNow87().dow;
  if (d === 1 || d === 4) return 0; // Mon / Thu -> heroDaily1
  if (d === 2 || d === 5) return 1; // Tue / Fri -> heroDaily2
  return 2; // Wed / Sat / Sun -> heroDaily3
}

// Daily AI photo resolver: rotating `heroDaily1..3` -> other filled `heroDaily` -> `morningTop5` fallback -> null (normal photo)
function resolveDailySquadAiPhoto97(sid, bdt) {
  const idStr = String(sid || "").trim();
  if (!idStr) return null;
  const ai = tvConfig.hsAiMedia || {};
  const sets = [ai.heroDaily1 || {}, ai.heroDaily2 || {}, ai.heroDaily3 || {}];
  const primaryIdx = getDailyAiSetIndex97(bdt);
  const order = [primaryIdx, (primaryIdx + 1) % 3, (primaryIdx + 2) % 3];
  for (let i = 0; i < order.length; i++) {
    const u = sets[order[i]][idStr];
    if (u) return { url: String(u).trim(), setNum: order[i] + 1, isFallback: i > 0 };
  }
  if (ai.morningTop5 && ai.morningTop5[idStr]) {
    return { url: String(ai.morningTop5[idStr]).trim(), setNum: 0, isFallback: true };
  }
  return null;
}

function computeZeroMissGroups97(an) {
  const bdt = (an && an.bdt) || getBdtNow();
  const todayISO = (an && an.effectiveTodayISO) || bdt.iso;
  const hafMap = new Map(), hzMap = new Map();
  (tvLogs || []).forEach(l => {
    const key = `${l.date}__${l.studentId}`;
    const prev = hafMap.get(key);
    if (!prev || String(l.updatedAt || "") >= String(prev.updatedAt || "")) hafMap.set(key, l);
  });
  (tvHzLogs || []).forEach(l => {
    const key = `${l.date}__${l.studentId}`;
    const prev = hzMap.get(key);
    if (!prev || String(l.updatedAt || "") >= String(prev.updatedAt || "")) hzMap.set(key, l);
  });

  const qualified = [], nearMiss = [], failedOther = [], pendingGroups = [];
  (tvGroups || []).filter(g => g && g.id).forEach(g => {
    const isHz = normalizeNevi(g.nevi) === "HAZIRLIK";
    const sts = isHz
      ? (tvHzStudents || []).filter(s => (s.group || "HAZIRLIK") === g.id)
      : (tvStudents || []).filter(s => s.group === g.id);
    if (!sts.length) return;
    if (!IS_DEMO_MODE && isHolidayForGroup(g.id, todayISO)) return;

    const m = isHz ? hzMap : hafMap;
    let verdiCnt = 0, vermediCnt = 0, leaveCnt = 0, missingCnt = 0, latestTs = 0;
    const members = [];

    sts.forEach(st => {
      const rec = m.get(`${todayISO}__${st.id}`);
      const status = rec ? String(rec.status || "") : "";
      const ts = rec && rec.updatedAt ? Date.parse(rec.updatedAt) : 0;
      if (Number.isFinite(ts) && ts > latestTs) latestTs = ts;
      let kind = "pending";
      if (isVerdi(status)) { verdiCnt++; kind = "verdi"; }
      else if (isVermedi(status)) { vermediCnt++; kind = "vermedi"; }
      else if (status) { leaveCnt++; kind = "leave"; }
      else { missingCnt++; kind = "pending"; }
      members.push({
        id: st.id,
        name: formatName(st.name),
        juz: isHz ? 0 : (Number(st.juz) || 1),
        dersMode: isHz ? "HZ" : String(st.dersMode || "YENI").toUpperCase(),
        photoUrl: resolveLiveStudentPhoto82(st.id, st.photoUrl),
        kind
      });
    });

    const hocaPhoto = (tvConfig.hsAiMedia && tvConfig.hsAiMedia.hoca && tvConfig.hsAiMedia.hoca[g.id]) || "";
    const row = {
      id: g.id,
      title: g.title || g.id,
      leader: formatName(g.leader || ""),
      hocaPhoto,
      total: sts.length,
      verdi: verdiCnt,
      vermedi: vermediCnt,
      leave: leaveCnt,
      missing: missingCnt,
      latestTs: latestTs || Number.MAX_SAFE_INTEGER,
      hasRealTs: latestTs > 0,
      members
    };
    if (missingCnt > 0) pendingGroups.push(row);
    else if (vermediCnt === 0 && verdiCnt > 0) qualified.push(row);
    else if (vermediCnt > 0 && vermediCnt <= 2) nearMiss.push(row);
    else failedOther.push(row);
  });

  qualified.sort((a, b) => (a.latestTs - b.latestTs) || (b.verdi - a.verdi) || a.title.localeCompare(b.title, "tr"));
  nearMiss.sort((a, b) => (a.vermedi - b.vermedi) || a.title.localeCompare(b.title, "tr"));
  return { qualified, nearMiss, failedOther, pendingGroups };
}

let _zm97Timers = [];
function clearZeroMissTimers97() {
  _zm97Timers.forEach(t => clearTimeout(t));
  _zm97Timers = [];
}

function startZeroMissFlipSequence97(rootId) {
  clearZeroMissTimers97();
  const root = $(rootId);
  if (!root) return;
  const slots = Array.from(root.querySelectorAll("[data-zm97-slot]"));
  if (!slots.length) return;
  if (tvConfig.animMode === "sabit") {
    slots.forEach(sl => {
      sl.classList.add("is-visible");
      const c = sl.querySelector("[data-zm97-card]");
      if (c) c.classList.add("is-flipped");
    });
    return;
  }
  slots.forEach((sl, idx) => {
    _zm97Timers.push(setTimeout(() => {
      if (document.body.contains(sl)) sl.classList.add("is-visible");
    }, 100 + idx * 170));
    _zm97Timers.push(setTimeout(() => {
      if (!document.body.contains(sl)) return;
      const c = sl.querySelector("[data-zm97-card]");
      if (c) c.classList.add("is-flipped");
    }, 2150 + idx * 150));
  });
}

function renderFlipFacesHtml98(name, normPhotoUrl, backPhotoUrl, metaTxt) {
  const initTxt = esc(getInitials(name));
  const frontAv = normPhotoUrl
    ? `<div class="zm97-front-av"><img src="${esc(normPhotoUrl)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span style="display:none;align-items:center;justify-content:center;width:100%;height:100%;">${initTxt}</span></div>`
    : `<div class="zm97-front-av">${initTxt}</div>`;

  const backMedia = backPhotoUrl
    ? `<img class="zm97-back-img" src="${esc(backPhotoUrl)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="zm97-back-fallback-98" style="display:none;"><div class="zm97-front-av">${initTxt}</div></div>`
    : `<div class="zm97-back-fallback-98"><div class="zm97-front-av">${initTxt}</div></div>`;

  return `
    <div class="zm97-face is-front">
      ${frontAv}
      <div class="zm97-info"><div class="zm97-name">${esc(name)}</div><div class="zm97-meta">${esc(metaTxt)}</div></div>
    </div>
    <div class="zm97-face is-back">
      ${backMedia}
      <div class="zm97-scrim"></div>
      <div class="zm97-info"><div class="zm97-name">${esc(name)}</div><div class="zm97-meta">${esc(metaTxt)}</div></div>
    </div>`;
}

function renderZeroMissSquadSlide97(an, subPage) {
  const bn = isBn87();
  const bdt = (an && an.bdt) || getBdtNow();
  const info = computeZeroMissGroups97(an);
  const qList = info.qualified;

  const pages = [];
  qList.forEach((grp, gIdx) => {
    const totM = grp.members.length;
    const chunks = Math.max(1, Math.ceil(totM / 10));
    for (let c = 0; c < chunks; c++) {
      pages.push({
        type: "group",
        grp,
        rank: gIdx + 1,
        members: grp.members.slice(c * 10, (c + 1) * 10),
        partIdx: c + 1,
        partTot: chunks
      });
    }
  });
  pages.push({ type: "recap" });

  const totalPages = pages.length;
  const curPage = pages[Math.max(0, Math.min(totalPages - 1, subPage || 0))];

  if (curPage.type === "recap") {
    const failedAll = [...info.nearMiss, ...info.failedOther];
    const showFailed = !tvConfig.guestMode;
    return {
      totalPages,
      durMs: Math.max((tvConfig.slideSec || 16) * 1000, 15000),
      slideMode: "zero_miss",
      confetti: qList.length > 0 && failedAll.length === 0 && info.pendingGroups.length === 0,
      redzone: false,
      stinger: bn ? "🎯 জিরো-মিস চ্যালেঞ্জ" : "🎯 ZERO-MISS CHALLENGE",
      html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">🎯</span><span>${bn ? "জিরো-মিস এআই স্কোয়াড • চ্যালেঞ্জ বোর্ড" : "ZERO-MISS AI SQUAD • CHALLENGE RECAP"}</span></div><span class="tv-slide-pill">${bn ? `${qList.length} গ্রুপ সফল • ${info.pendingGroups.length} অপেক্ষমাণ` : `${qList.length} Qualified • ${info.pendingGroups.length} Pending`}</span></div><div class="zm97-recap-cols"><div class="zm97-recap-panel is-amber"><div class="zm97-recap-head">${showFailed ? (bn ? "⚡ খুব কাছাকাছি! (আজকের মিস তালিকা)" : "⚡ SO CLOSE! (MISSED TODAY)") : (bn ? "🏆 আজকের শতভাগ সফল গ্রুপ" : "🏆 TODAY'S 100% ZERO-MISS GROUPS")}</div>${showFailed ? (failedAll.length ? failedAll.slice(0, 8).map(g => `<div class="zm97-recap-item ${g.vermedi <= 2 ? "is-close" : ""}"><span>${g.vermedi <= 2 ? "🔥" : "•"} ${esc(g.title)}</span><span class="zm97-recap-tag">${bn ? `${g.vermedi} জন বাকি — আজ লকড 🔒` : `${g.vermedi} Missed — Locked 🔒`}</span></div>`).join("") : `<div class="zm97-recap-item is-close"><span>🎉 ${bn ? "আলহামদুলিল্লাহ! কোনো গ্রুপেই মিস নেই!" : "Alhamdulillah! Zero missed students across completed groups!"}</span></div>`) : (qList.length ? qList.slice(0, 8).map((g, i) => `<div class="zm97-recap-item is-close"><span>#${i + 1} ${esc(g.title)}</span><span class="zm97-recap-tag">🏆 100%</span></div>`).join("") : `<div class="zm97-recap-item"><span>⏳ ${bn ? "ফলাফল প্রস্তুত হচ্ছে..." : "Attendance in progress..."}</span></div>`)}</div><div class="zm97-recap-panel"><div class="zm97-recap-head">${bn ? "⏳ হাজিরা অপেক্ষমাণ গ্রুপ (স্থগিত)" : "⏳ ATTENDANCE IN PROGRESS (DEFERRED)"}</div>${info.pendingGroups.length ? info.pendingGroups.slice(0, 8).map(g => `<div class="zm97-recap-item"><span>${esc(g.title)}</span><span class="zm97-recap-tag">${g.total - g.missing}/${g.total}</span></div>`).join("") : `<div class="zm97-recap-item is-close"><span>✅ ${bn ? "সকল গ্রুপের আজকের হাজিরা সম্পন্ন হয়েছে" : "All groups have completed today's attendance"}</span></div>`}</div></div></div>`
    };
  }

  const grp = curPage.grp;
  const members = curPage.members;
  const colsCls = members.length <= 4 ? "cols-2" : (members.length <= 6 ? "cols-3" : (members.length <= 8 ? "cols-4" : "cols-5"));
  const setNum = getDailyAiSetIndex97(bdt) + 1;
  const doneClock = grp.hasRealTs ? fmtSecHhMm(Math.floor(((grp.latestTs + 6 * 3600000) % 86400000) / 1000)) : "";
  const partSuffix = curPage.partTot > 1 ? ` (${curPage.partIdx}/${curPage.partTot})` : "";

  const hocaAvHtml = grp.hocaPhoto
    ? `<img src="${esc(grp.hocaPhoto)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="zm97-hoca-init" style="display:none;">${esc(getInitials(grp.leader || grp.title))}</div>`
    : `<div class="zm97-hoca-init">${esc(getInitials(grp.leader || grp.title))}</div>`;

  const cardsHtml = members.map((m, idx) => {
    const aiPick = resolveDailySquadAiPhoto97(m.id, bdt);
    const backSrc = (aiPick && aiPick.url) || m.photoUrl || "";
    const metaTxt = m.juz > 0
      ? (m.dersMode === "HAFIZ" ? (bn ? "হাফেজ" : "Hafiz") : (bn ? `${m.juz} পারা` : `Juz ${m.juz}`))
      : (bn ? "নাযেরা" : "Nazera");
    return `<div class="zm97-slot" data-zm97-slot="${idx}">
      <div class="zm97-card" data-zm97-card="${idx}">
        ${m.kind === "leave" ? `<span class="zm97-leave-badge">${bn ? "ছুটি/অসুস্থ" : "Leave/Sick"}</span>` : ""}
        ${renderFlipFacesHtml98(m.name, m.photoUrl, backSrc, metaTxt)}
      </div>
    </div>`;
  }).join("");

  return {
    totalPages,
    durMs: 16500,
    slideMode: "zero_miss",
    confetti: true,
    redzone: false,
    stinger: bn ? `🏆 জিরো-মিস • ${grp.title}` : `🏆 ZERO-MISS • ${grp.title}`,
    html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">🏆</span><span>${bn ? "জিরো-মিস এআই স্কোয়াড" : "ZERO-MISS AI SQUAD"} • ${esc(grp.title)}${esc(partSuffix)}</span></div><span class="tv-slide-pill">#${curPage.rank} ${bn ? "দ্রুততম সম্পন্ন" : "Fastest"} ${doneClock ? `• ${doneClock}` : ""}</span></div><div id="tvZeroMissStage97" class="zm97-stage"><div class="zm97-left"><span class="zm97-rank-chip">🏆 100% ZERO MISS</span><div class="zm97-hoca-ring">${hocaAvHtml}</div><div><div class="zm97-grp-title">${esc(grp.title)}</div><div class="zm97-hoca-name">${esc(grp.leader || "")}</div></div><div class="zm97-stats-row"><div class="zm97-stat-box"><div class="zm97-stat-val">${grp.verdi}/${grp.total}</div><div class="zm97-stat-lbl">${bn ? "সম্পন্ন" : "Completed"}</div></div><div class="zm97-stat-box"><div class="zm97-stat-val">0</div><div class="zm97-stat-lbl">${bn ? "বাকি" : "Missed"}</div></div></div><div class="zm97-set-tag">✨ AI Set ${setNum}/3</div></div><div class="zm97-grid ${colsCls}">${cardsHtml}</div></div></div>`
  };
}

function computeComebackHeroes97(bdt) {
  const curMon = getMondayISO(bdt.iso);
  const prevMon = addDaysISO(curMon, -7);
  const prev2Mon = addDaysISO(curMon, -14);

  const hafMap = new Map(), hzMap = new Map();
  const curLoggedDates = new Set();
  (tvLogs || []).forEach(l => {
    hafMap.set(`${l.date}__${l.studentId}`, l.status);
    if (l.date >= curMon && l.date <= bdt.iso && (isVerdi(l.status) || isVermedi(l.status))) curLoggedDates.add(l.date);
  });
  (tvHzLogs || []).forEach(l => {
    hzMap.set(`${l.date}__${l.studentId}`, l.status);
    if (l.date >= curMon && l.date <= bdt.iso && (isVerdi(l.status) || isVermedi(l.status))) curLoggedDates.add(l.date);
  });

  const usePrevWeek = (bdt.dow === 1 || bdt.dow === 2 || curLoggedDates.size < 3);
  const baseMon = usePrevWeek ? prev2Mon : prevMon;
  const evalMon = usePrevWeek ? prevMon : curMon;
  const baseEnd = addDaysISO(baseMon, 6);
  const evalEnd = usePrevWeek ? addDaysISO(evalMon, 6) : bdt.iso;

  const evalSpan = (sid, gid, isHz, sISO, eISO) => {
    const m = isHz ? hzMap : hafMap;
    let verdi = 0, miss = 0, d = sISO;
    while (d <= eISO) {
      if (IS_DEMO_MODE || !isHolidayForGroup(gid, d)) {
        const st = m.get(`${d}__${sid}`) || "";
        if (isVerdi(st)) verdi++;
        else if (isVermedi(st)) miss++;
      }
      d = addDaysISO(d, 1);
    }
    return { verdi, miss, activeDays: verdi + miss };
  };

  const roster = [
    ...(tvStudents || []).map(s => ({ id: s.id, name: s.name, group: s.group, isHz: false, photoUrl: s.photoUrl })),
    ...(tvHzStudents || []).map(s => ({ id: s.id, name: s.name, group: s.group || "HAZIRLIK", isHz: true, photoUrl: s.photoUrl }))
  ];
  const grpById = new Map((tvGroups || []).map(g => [g.id, g]));
  const heroes = [];

  roster.forEach(st => {
    const baseSt = evalSpan(st.id, st.group, st.isHz, baseMon, baseEnd);
    const nowSt = evalSpan(st.id, st.group, st.isHz, evalMon, evalEnd);
    if (baseSt.miss >= 3 && nowSt.activeDays >= 3 && nowSt.verdi >= 1 && nowSt.miss < baseSt.miss) {
      const baseRate = baseSt.activeDays > 0 ? (baseSt.verdi / baseSt.activeDays) : 0;
      const nowRate = nowSt.activeDays > 0 ? (nowSt.verdi / nowSt.activeDays) : 0;
      if (nowRate > baseRate) {
        const g = grpById.get(st.group);
        heroes.push({
          id: st.id,
          name: formatName(st.name),
          groupTitle: (g && g.title) || st.group,
          photoUrl: resolveLiveStudentPhoto82(st.id, st.photoUrl),
          delta: baseSt.miss - nowSt.miss,
          isZeroNow: nowSt.miss === 0
        });
      }
    }
  });

  heroes.sort((a, b) => (b.delta - a.delta) || (Number(b.isZeroNow) - Number(a.isZeroNow)) || a.name.localeCompare(b.name, "tr"));
  return { heroes, usePrevWeek };
}

function renderComebackHeroesSlide97(an, subPage = 0) {
  const bn = isBn87();
  const bdt = (an && an.bdt) || getBdtNow();
  const cb = computeComebackHeroes97(bdt);
  const allHeroes = cb.heroes || [];
  const totalPages = Math.max(1, Math.ceil(allHeroes.length / 8));
  const pg = Math.max(0, Math.min(totalPages - 1, subPage || 0));
  const slice = allHeroes.slice(pg * 8, (pg + 1) * 8);
  const colsCls = slice.length <= 1 ? "cols-1" : (slice.length <= 4 ? "cols-2" : (slice.length <= 6 ? "cols-3" : "cols-4"));

  const cards = slice.map((h, idx) => {
    const aiPick = resolveDailySquadAiPhoto97(h.id, bdt);
    const backSrc = (aiPick && aiPick.url) || h.photoUrl || "";
    const tagTxt = h.isZeroNow
      ? (bn ? "🔥 ১০০% প্রত্যাবর্তন" : "🔥 100% COMEBACK")
      : (bn ? `↑ +${h.delta} ধাপ উন্নতি` : `↑ +${h.delta} STRONGER`);
    return `<div class="zm97-slot" data-zm97-slot="${idx}">
      <div class="zm97-card" data-zm97-card="${idx}">
        <span class="cb97-badge">${esc(tagTxt)}</span>
        ${renderFlipFacesHtml98(h.name, h.photoUrl, backSrc, h.groupTitle)}
      </div>
    </div>`;
  }).join("");

  return {
    totalPages,
    durMs: 16000,
    slideMode: "zero_miss",
    confetti: true,
    redzone: false,
    stinger: bn ? "🔥 কামব্যাক হিরোস" : "🔥 COMEBACK HEROES",
    html: `<div class="tv-slide-wrap"><div class="tv-slide-head"><div class="tv-slide-title"><span class="tv-title-ico">🔥</span><span>${bn ? "কামব্যাক হিরোস • ঘুরে দাঁড়ানো তারকা" : "COMEBACK HEROES • RISING STARS"}</span></div><span class="tv-slide-pill">${cb.usePrevWeek ? (bn ? "গত সপ্তাহের সাফল্য" : "Last Week Champions") : (bn ? "এই সপ্তাহের উন্নতি" : "This Week Surge")}${totalPages > 1 ? ` • ${pg + 1}/${totalPages}` : ""}</span></div><div id="tvComebackStage97" class="cb97-grid ${colsCls}">${cards}</div></div>`
  };
}

// Wire `zero_miss_squad` & `comeback_heroes` into `buildActiveSlidesList` respecting user's `tvConfig.slideOrder` & `"video"` last!
const _origBuildSlides98 = buildActiveSlidesList;
buildActiveSlidesList = function (an) {
  const list = _origBuildSlides98(an);
  if (!Array.isArray(list) || !list.length) return list;
  const k0 = list[0] || "";
  if (k0 === "holiday_day" || k0 === "ders_active" || k0 === "morning" || k0 === "pre_hs_announce" || String(k0).startsWith("hs_")) {
    return list;
  }
  if (isMorningWindowNow50((an && an.bdt) || getBdtNow())) return list;

  const en = tvConfig.enabledSlides || {};
  const cb = computeComebackHeroes97((an && an.bdt) || getBdtNow());
  const wantZm = en.zero_miss_squad !== false;
  const wantCb = (en.comeback_heroes !== false) && (cb.heroes.length > 0);

  const out = list.filter(k => k !== "zero_miss_squad" && k !== "comeback_heroes");
  const order = Array.isArray(tvConfig.slideOrder) ? tvConfig.slideOrder : [];

  const insertByOrder = (targetKey) => {
    if (out.includes(targetKey)) return;
    const ordIdx = order.indexOf(targetKey);
    if (ordIdx >= 0) {
      for (let i = ordIdx - 1; i >= 0; i--) {
        const prevKey = order[i] === "weekly" ? "weekly_1" : (order[i] === "redzone" ? "redzone_1" : order[i]);
        let hitIdx = out.indexOf(prevKey);
        if (prevKey === "morning" && out.includes("morning_top5")) hitIdx = out.indexOf("morning_top5");
        if (prevKey === "vocab" && out.includes("vocab_quiz")) hitIdx = out.indexOf("vocab_quiz");
        if (hitIdx >= 0) {
          out.splice(hitIdx + 1, 0, targetKey);
          return;
        }
      }
    }
    out.splice(Math.min(2, out.length), 0, targetKey);
  };

  if (wantZm) insertByOrder("zero_miss_squad");
  if (wantCb) insertByOrder("comeback_heroes");

  if (out.includes("video")) {
    const noVid = out.filter(k => k !== "video");
    noVid.push("video");
    return noVid;
  }
  return out;
};

const _origRenderSlide98 = renderSlideHtml;
renderSlideHtml = function (key, an, subPage) {
  if (key === "zero_miss_squad") return renderZeroMissSquadSlide97(an, subPage);
  if (key === "comeback_heroes") return renderComebackHeroesSlide97(an, subPage);
  return _origRenderSlide98(key, an, subPage);
};

PROTECTED_CHOREO_SLIDES_93.add("zero_miss_squad");
PROTECTED_CHOREO_SLIDES_93.add("comeback_heroes");

const _origShowSlide98 = showCurrentSlide;
showCurrentSlide = function (resetSub = true, useStinger = true) {
  clearZeroMissTimers97();
  const res = _origShowSlide98(resetSub, useStinger);
  const key = tvSlides[tvSlideIdx];
  if (key === "zero_miss_squad") {
    _zm97Timers.push(setTimeout(() => startZeroMissFlipSequence97("tvZeroMissStage97"), useStinger ? 320 : 60));
  } else if (key === "comeback_heroes") {
    _zm97Timers.push(setTimeout(() => startZeroMissFlipSequence97("tvComebackStage97"), useStinger ? 320 : 60));
  }
  return res;
};

// --- TOP-CENTER LIVE CELEBRATION POP-UP ENGINE (ANTI-SPAM ON BOOT, QUEUED, OVERLAY-AWARE) ---
const _celebQueue97 = [];
let _celebActive97 = false;
let _celebHideTimer97 = null;
let _celebSeededDateISO98 = "";
let _prevBonusUnlocked97 = false;
let _prevMorningTop1Id97 = "";
const _celebSeenKeys97 = new Set();

function hideLiveCelebrationNow98() {
  clearTimeout(_celebHideTimer97);
  _celebHideTimer97 = null;
  _celebActive97 = false;
  const pop = $("tvLiveCelebrationPopup97");
  if (pop) {
    pop.classList.remove("is-open");
    pop.classList.add("hidden");
  }
}

const _origFreezeBg98 = freezeBackgroundBroadcast79;
freezeBackgroundBroadcast79 = function () {
  clearZeroMissTimers97();
  hideLiveCelebrationNow98();
  return _origFreezeBg98();
};

function isPopupBlocked97() {
  if (tvConfig.livePopupEnabled === false) return true;
  if (!tvUnlocked || isTvScreenSuspended79()) return true;
  const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
  if (curKey === "video" || curKey === "hs_video" || curKey === "ders_active" || curKey === "holiday_day" || curKey === "pre_hs_announce" || String(curKey).startsWith("hs_")) {
    return true;
  }
  if ($("tvNoticeOverlay") && !$("tvNoticeOverlay").classList.contains("hidden")) return true;
  return false;
}

function enqueueLiveCelebration97(dedupKey, item) {
  if (tvConfig.livePopupEnabled === false) return;
  if (dedupKey) {
    if (_celebSeenKeys97.has(dedupKey)) return;
    _celebSeenKeys97.add(dedupKey);
  }
  if (_celebQueue97.length >= 6) _celebQueue97.shift();
  _celebQueue97.push(item);
  drainLiveCelebrationQueue97();
}

function drainLiveCelebrationQueue97() {
  if (_celebActive97 || !_celebQueue97.length) return;
  if (isPopupBlocked97()) {
    clearTimeout(_celebHideTimer97);
    _celebHideTimer97 = setTimeout(drainLiveCelebrationQueue97, 2500);
    return;
  }
  const pop = $("tvLiveCelebrationPopup97");
  if (!pop) return;
  const it = _celebQueue97.shift();
  _celebActive97 = true;

  const br = $("tvBreakingBanner");
  if (br) br.classList.add("hidden");

  const av = $("tvCelebAvatar97");
  if (av) {
    const emo = esc(it.emoji || "🏆");
    av.innerHTML = it.photoUrl
      ? `<img src="${esc(it.photoUrl)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span style="display:none;align-items:center;justify-content:center;width:100%;height:100%;">${emo}</span>`
      : emo;
  }
  if ($("tvCelebKicker97")) $("tvCelebKicker97").textContent = it.kicker || "LIVE CELEBRATION";
  if ($("tvCelebTitle97")) $("tvCelebTitle97").textContent = it.title || "";
  if ($("tvCelebSub97")) $("tvCelebSub97").textContent = it.sub || "";
  if ($("tvCelebBadge97")) $("tvCelebBadge97").textContent = it.badge || "⚡ LIVE";

  pop.classList.remove("hidden");
  requestAnimationFrame(() => pop.classList.add("is-open"));
  if (tvConfig.soundChime !== false && typeof playSoftChime50 === "function") {
    try { playSoftChime50("gentle"); } catch (_) {}
  }

  clearTimeout(_celebHideTimer97);
  _celebHideTimer97 = setTimeout(() => {
    pop.classList.remove("is-open");
    _celebHideTimer97 = setTimeout(() => {
      pop.classList.add("hidden");
      _celebActive97 = false;
      drainLiveCelebrationQueue97();
    }, 320);
  }, 5600);
}

if (IS_DEMO_MODE) {
  $("demoZeroMissBtn98")?.addEventListener("click", () => {
    tvDemoForcePreHs93 = false; tvDemoForceHaftaSonu74 = false; tvDemoForceDers58 = false; tvDemoForceHoliday62 = false;
    $("demoPreHsBtn93")?.classList.remove("is-on"); $("demoHaftaSonuBtn74")?.classList.remove("is-on");
    $("demoDersBtn")?.classList.remove("is-on"); $("demoHolidayBtn")?.classList.remove("is-on");
    demoJumpToSlide51("zero_miss_squad");
  });
  $("demoComebackBtn98")?.addEventListener("click", () => {
    tvDemoForcePreHs93 = false; tvDemoForceHaftaSonu74 = false; tvDemoForceDers58 = false; tvDemoForceHoliday62 = false;
    $("demoPreHsBtn93")?.classList.remove("is-on"); $("demoHaftaSonuBtn74")?.classList.remove("is-on");
    $("demoDersBtn")?.classList.remove("is-on"); $("demoHolidayBtn")?.classList.remove("is-on");
    demoJumpToSlide51("comeback_heroes");
  });
  $("demoBreakingBtn")?.addEventListener("click", () => {
    const bn = isBn87();
    enqueueLiveCelebration97("", {
      photoUrl: "logo.png?v=2",
      emoji: "🏆",
      kicker: bn ? "জিরো-মিস লকড • লাইভ" : "ZERO-MISS LOCKED • LIVE",
      title: "Agus He",
      sub: bn ? "আজ ১০০% সম্পন্ন (০ জন বাকি)" : "100% Completed Today (0 Missed)",
      badge: "🏆 0 MISS"
    });
  });
}

const _origRefresh98 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  await _origRefresh98(isFirst, checkBreaking);
  if (IS_DEMO_MODE || !window._tvCoreDataLoaded80) return;

  const an = computeAllTvAnalytics();
  if (!an || an.isWeekendFallback) return;

  const todayISO = an.effectiveTodayISO || getBdtNow().iso;
  const zm = computeZeroMissGroups97(an);
  const ms = (typeof computeMorningAndStreaks50 === "function") ? computeMorningAndStreaks50(an) : null;
  const top1 = ms && ms.earlyList && ms.earlyList[0];
  const vb = (typeof evaluateVideoBonusState91 === "function") ? evaluateVideoBonusState91(an) : null;

  if (_celebSeededDateISO98 !== todayISO) {
    const isDateRollover = Boolean(_celebSeededDateISO98);
    _celebSeededDateISO98 = todayISO;
    _celebSeenKeys97.clear();
    if (!isDateRollover) {
      const nowMs = Date.now();
      zm.qualified.forEach(g => {
        if (!g.hasRealTs || (nowMs - g.latestTs) > 90000) {
          _celebSeenKeys97.add(`zm_${todayISO}_${g.id}`);
        }
      });
      _prevMorningTop1Id97 = (top1 && top1.id) ? top1.id : "";
      if (_prevMorningTop1Id97) _celebSeenKeys97.add(`m1_${todayISO}_${_prevMorningTop1Id97}`);
      _prevBonusUnlocked97 = Boolean(vb && vb.unlocked);
      if (_prevBonusUnlocked97) _celebSeenKeys97.add(`vb_${todayISO}`);
    } else {
      _prevMorningTop1Id97 = "";
      _prevBonusUnlocked97 = false;
    }
  }

  const bn = isBn87();

  zm.qualified.forEach(g => {
    enqueueLiveCelebration97(`zm_${todayISO}_${g.id}`, {
      photoUrl: g.hocaPhoto,
      emoji: "🏆",
      kicker: bn ? "জিরো-মিস লকড" : "ZERO-MISS LOCKED",
      title: g.title,
      sub: bn ? `আজ ১০০% সম্পন্ন (${g.verdi}/${g.total})` : `100% Completed Today (${g.verdi}/${g.total})`,
      badge: "🏆 0 MISS"
    });
  });

  if (top1 && top1.id && top1.id !== _prevMorningTop1Id97) {
    _prevMorningTop1Id97 = top1.id;
    enqueueLiveCelebration97(`m1_${todayISO}_${top1.id}`, {
      photoUrl: resolveLiveStudentPhoto82(top1.id, top1.photoUrl),
      emoji: "🌅",
      kicker: bn ? "আজকের ১ম দ্রুততম" : "MORNING #1 FASTEST",
      title: top1.name,
      sub: `${top1.groupTitle} • ${top1.timeStr}`,
      badge: "⚡ #1"
    });
  }

  if (vb) {
    if (!_prevBonusUnlocked97 && vb.unlocked === true) {
      enqueueLiveCelebration97(`vb_${todayISO}`, {
        emoji: "🔓",
        kicker: "🔓 বোনাস ভিডিও আনলক",
        title: "আজকের বোনাস ভিডিও সক্রিয় হয়েছে!",
        sub: `আজ মাত্র ${vb.missCount} জন বাকি`,
        badge: "🔓 আনলকড"
      });
    }
    _prevBonusUnlocked97 = Boolean(vb.unlocked);
  }
};


// ============================================================================
// v=ist89 / ist99 SUPABASE EGRESS SAVER ENGINE (SMART TV)
// - 60-byte `updated_at` stamp check before downloading `tv_config` (20s awake / 60s sleep)
// - Explicit instant bypass (`pollTvConfigFast78(true)`) on WebSocket `tv_config` events & online recovery
// - Two-Tier `fetchLiveTvData`: Full 10-table load on boot / date rollover / 45-min / roster change;
//   ~2–4 KB 3-day Delta Log sync on live attendance & 5-min fallback checks!
// - 900ms Realtime burst coalescing (`scheduleRealtimeLogRefresh99`) + full pause during Sleep/Namaz
// - IndexedDB version-gated Student Photos & Gallery (eliminates blind 10-min base64 re-downloads)
// ============================================================================

let _tvLastCfgUpdatedAt99 = "";
let _lastCfgCheckMs99 = 0;
let _lastPeriodicRefreshMs99 = Date.now();
let _lastFullBootDateISO99 = "";
let _lastFullRosterSyncMs99 = 0;
let _forceFullTvDataNext99 = false;
let _rtLogDebounceTimer99 = null;
let _rtPendingBreaking99 = false;
let _rtDirectExec99 = false;
let _wasSuspended99 = false;

window.addEventListener("online", () => {
  if (!IS_DEMO_MODE) {
    _forceFullTvDataNext99 = true;
    void pollTvConfigFast78(true);
  }
});

// Track `updated_at` & detect `roster_ver` / `manevi_ver` bumps whenever full light config is applied
const _origApplyLightRow99 = applyLightTvConfigRow80;
applyLightTvConfigRow80 = function (row) {
  if (row && row.updated_at) {
    _tvLastCfgUpdatedAt99 = String(row.updated_at);
  }
  const prevRosterVer = (typeof _verState83 === "object" && _verState83.roster) || 0;
  const prevManeviVer = (typeof _verState83 === "object" && _verState83.manevi) || 0;
  const meta = (row && row.enabled_slides && row.enabled_slides._meta) || {};
  if (_verState83 && _verState83.init) {
    if ((Number(meta.roster_ver) || 0) !== prevRosterVer || (Number(meta.manevi_ver) || 0) !== prevManeviVer) {
      _forceFullTvDataNext99 = true;
    }
  }
  return _origApplyLightRow99(row);
};

// 1) 60-Byte Stamp-Gated Config Poller (throttles 10s interval -> 20s awake / 60s sleeping; instant on `forceFull = true`)
const _origPollFast99 = pollTvConfigFast78;
pollTvConfigFast78 = async function (forceFull = false) {
  if (IS_DEMO_MODE) return;
  const now = Date.now();
  const bdt = _origGetBdtNow87();
  const sleeping = (typeof isSleepWindowNow50 === "function") && isSleepWindowNow50(bdt);

  if (!forceFull && window._tvServerConfigLoaded79) {
    const wsAlive104 = Boolean(rtSocket && rtSocket.readyState === 1);
    const minGapMs = sleeping ? (wsAlive104 ? 175000 : 58000) : (wsAlive104 ? 44000 : 19000);
    if (now - _lastCfgCheckMs99 < minGapMs) return;
  }
  _lastCfgCheckMs99 = now;

  if (!forceFull && window._tvServerConfigLoaded79 && _tvLastCfgUpdatedAt99) {
    if (_fastCfgPolling78) return;
    if (!(await resolveSupabaseCredentials())) return;
    try {
      const stRows = await tvSbFetch("/tv_config?id=eq.main&select=updated_at", 8000);
      if (Array.isArray(stRows) && stRows[0] && stRows[0].updated_at) {
        if (String(stRows[0].updated_at) === _tvLastCfgUpdatedAt99) {
          return; // Unchanged on server -> ~60 bytes total, 0 KB config download!
        }
      }
    } catch (_) {
      return;
    }
  }
  return await _origPollFast99(true);
};

// 2) IndexedDB Version-Gated Photo & Gallery Sync (skips blind 10-min base64 re-downloads when version unchanged)
const _origSyncGallery99 = syncTvGallery80;
syncTvGallery80 = async function (force = false) {
  if (IS_DEMO_MODE) return false;
  const srvVer = Number(_tvGalleryVer80) || 0;
  if (!force && _tvGalleryCache80.length > 0) {
    try {
      const cachedMeta = await idbGet80("gallery_ver_meta_99");
      if (cachedMeta && Number(cachedMeta.ver) === srvVer && (srvVer > 0 || (Date.now() - Number(cachedMeta.ts || 0)) < 24 * 3600000)) {
        _tvGalleryFetchedOnce80 = true;
        if (!tvConfig.gallery || !tvConfig.gallery.length) tvConfig.gallery = _tvGalleryCache80.slice();
        return false;
      }
    } catch (_) {}
  }
  const ok = await _origSyncGallery99(force);
  if (ok) {
    void idbSet80("gallery_ver_meta_99", { ver: Number(_tvGalleryVer80) || 0, ts: Date.now() });
  }
  return ok;
};

let _lastKnownPhotosVer99 = -1;
const _origSyncPhotos99 = syncTvPhotosChunked80;
syncTvPhotosChunked80 = async function (includeGallery = true) {
  if (IS_DEMO_MODE) return;
  const curPhotosVer = Number((typeof _verState83 === "object" && _verState83.photos) || 0);

  if (_studentPhotoMap80.size > 0) {
    try {
      const cachedMeta = await idbGet80("photos_ver_meta_99");
      const sameVer = Boolean(cachedMeta && Number(cachedMeta.ver) === curPhotosVer);
      const freshEnough = curPhotosVer > 0 || Boolean(cachedMeta && (Date.now() - Number(cachedMeta.ts || 0)) < 18 * 3600000);
      if (sameVer && freshEnough) {
        _lastKnownPhotosVer99 = curPhotosVer;
        applyPhotoMapsToLiveLists80();
        if (includeGallery) await syncTvGallery80(false);
        return;
      }
    } catch (_) {}
  }

  await _origSyncPhotos99(includeGallery);
  _lastKnownPhotosVer99 = curPhotosVer;
  void idbSet80("photos_ver_meta_99", { ver: curPhotosVer, ts: Date.now() });
};

// 3) Two-Tier `fetchLiveTvData`: Full 10-table load on boot/rollover/45m; ~2–4 KB 3-day Delta Log sync otherwise!
const _origFetchLiveTv99 = fetchLiveTvData;
fetchLiveTvData = async function () {
  if (IS_DEMO_MODE) return await _origFetchLiveTv99();
  const bdt = getBdtNow();
  const needFull = !window._tvCoreDataLoaded80
    || _forceFullTvDataNext99
    || (_lastFullBootDateISO99 !== bdt.iso)
    || ((Date.now() - _lastFullRosterSyncMs99) > 180 * 60 * 1000);

  if (needFull) {
    _forceFullTvDataNext99 = false;
    const res = await _origFetchLiveTv99();
    if (window._tvCoreDataLoaded80) {
      _lastFullBootDateISO99 = bdt.iso;
      _lastFullRosterSyncMs99 = Date.now();
    }
    return res;
  }

  // Tier 2: Ultra-light 3-day Delta Logs + tiny student juz/mode metadata (NO photos, NO 36-day logs, NO hadis!)
  if (!(await resolveSupabaseCredentials())) return;
  const twoDaysAgoISO = addDaysISO(bdt.iso, -2);
  const weekSun = addDaysISO(getMondayISO(bdt.iso), 6);

  const [logRows, hzLogRows, stRows] = await Promise.all([
    tvSbFetch(`/attendance_logs?log_date=gte.${twoDaysAgoISO}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status,created_at&order=id.asc&limit=1800`, 15000).catch(() => null),
    tvSbFetch(`/hazirlik_ezber_logs?log_date=gte.${twoDaysAgoISO}&log_date=lte.${weekSun}&select=id,log_date,group_id,student_id,status,updated_at&order=id.asc&limit=1800`, 15000).catch(() => null),
    tvSbFetch("/students?select=id,name,group_id,juz,tur,ders_mode&order=id.asc", 12000).catch(() => null)
  ]);

  if (Array.isArray(logRows)) {
    const older = (tvLogs || []).filter(l => l.date < twoDaysAgoISO || l.date > weekSun);
    const recent = logRows.map(l => ({
      date: String(l.log_date || "").slice(0, 10),
      studentId: String(l.student_id || "").trim(),
      status: String(l.status || "").trim(),
      updatedAt: String(l.created_at || l.updated_at || "")
    }));
    tvLogs = older.concat(recent);
  }
  if (Array.isArray(hzLogRows)) {
    const olderHz = (tvHzLogs || []).filter(l => l.date < twoDaysAgoISO || l.date > weekSun);
    const recentHz = hzLogRows.map(l => ({
      date: String(l.log_date || "").slice(0, 10),
      studentId: String(l.student_id || "").trim(),
      status: String(l.status || "").trim(),
      updatedAt: String(l.updated_at || "")
    }));
    tvHzLogs = olderHz.concat(recentHz);
  }
  if (Array.isArray(stRows) && stRows.length) {
    tvStudents = stRows.map(s => {
      const sid = String(s.id).trim();
      return {
        id: sid,
        name: String(s.name || "").trim(),
        group: String(s.group_id || "").trim(),
        juz: Number(s.juz) || 1,
        dersMode: String(s.ders_mode || "YENI").toUpperCase(),
        photoUrl: _studentPhotoMap80.get(sid) || ""
      };
    }).filter(s => s.name);
  }
  invalidateTvAnalyticsCache75();
};

// 4) Explicit Realtime Burst Coalescer (900ms) + 5-Minute Active Fallback Interval (0 KB during Night Sleep!)
function scheduleRealtimeLogRefresh99(checkBreaking = true, forceFullTables = false) {
  if (IS_DEMO_MODE) return;
  if (forceFullTables) _forceFullTvDataNext99 = true;
  if (checkBreaking) _rtPendingBreaking99 = true;
  if (typeof isTvScreenSuspended79 === "function" && isTvScreenSuspended79()) {
    _wasSuspended99 = true;
    return;
  }
  clearTimeout(_rtLogDebounceTimer99);
  _rtLogDebounceTimer99 = setTimeout(() => {
    const wantBrk = _rtPendingBreaking99;
    _rtPendingBreaking99 = false;
    _rtDirectExec99 = true;
    void refreshLoop(false, wantBrk).finally(() => { _rtDirectExec99 = false; });
  }, 2000);
}

const _origRefresh99 = refreshLoop;
refreshLoop = async function (isFirst = false, checkBreaking = false) {
  if (!isFirst && !IS_DEMO_MODE) {
    const suspended = (typeof isTvScreenSuspended79 === "function") && isTvScreenSuspended79();
    if (suspended) {
      _wasSuspended99 = true;
      return;
    }
    // Allow immediate execution if triggered by debounced Realtime event, roster/manevi version bump, or waking from Sleep/Namaz!
    const immediateReason = _rtDirectExec99 || _forceFullTvDataNext99 || _wasSuspended99;
    if (!immediateReason) {
      const wsAlive104 = Boolean(rtSocket && rtSocket.readyState === 1);
      const periodicGap104 = wsAlive104 ? 595000 : 295000;
      if ((Date.now() - _lastPeriodicRefreshMs99) < periodicGap104) return;
    }
    _wasSuspended99 = false;
    _lastPeriodicRefreshMs99 = Date.now();
  }
  const res = await _origRefresh99(isFirst, checkBreaking);
  // If Realtime just updated attendance logs, gently refresh non-protected slide in place so live counts update in ~1s!
  if (_rtDirectExec99 && tvUnlocked && !isTvScreenSuspended79() && typeof safeBackgroundSlideSync93 === "function") {
    safeBackgroundSlideSync93("rt_log");
  }
  return res;
};


// ============================================================================
// v=ist92 / ist102 TATİL & TV HADITH LIVE SYNC + EXACT MONDAY-SUNDAY WEEK MATCH
// + STAGE-2 EGRESS SAVER (INDEXEDDB HADITH CACHE & 3-HOUR TIER-1 INTERVAL)
// ============================================================================

DEFAULT_TV_CONFIG.hadisSourceMode = "auto";

const _origNormCfg102 = normalizeTvConfig;
normalizeTvConfig = function (raw) {
  const out = _origNormCfg102(raw);
  const c = raw || {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  out.hadisSourceMode = (meta.hadis_source_mode === "manual") ? "manual" : "auto";
  return out;
};

const _origGetSig102 = getTvConfigSig54;
getTvConfigSig54 = function () {
  return _origGetSig102()
    + "|hsrc102:" + String((tvConfig && tvConfig.hadisSourceMode) || "auto");
};

// 1) Exact Monday–Sunday Thursday-Majority Hadith Week Calculator (100% identical to `app.js`!)
function getTvHadithWeekMeta102(isoStr) {
  const dt = parseISO(isoStr || _origGetBdtNow87().iso);
  const dow = dt.getUTCDay(); // Sun=0, Mon=1..Sat=6
  const dayOffset = dow === 0 ? 6 : (dow - 1); // Mon=0..Sun=6
  const monMs = dt.getTime() - dayOffset * 86400000;
  const thu = new Date(monMs + 3 * 86400000);

  const ownerYear = thu.getUTCFullYear();
  const ownerMonthIdx = thu.getUTCMonth();
  const ownerYM = `${ownerYear}-${String(ownerMonthIdx + 1).padStart(2, "0")}`;

  const firstOfMonth = new Date(Date.UTC(ownerYear, ownerMonthIdx, 1));
  const firstDow = firstOfMonth.getUTCDay();
  const daysToFirstThu = (4 - firstDow + 7) % 7;
  const firstThuMs = Date.UTC(ownerYear, ownerMonthIdx, 1 + daysToFirstThu);
  const firstMonMs = firstThuMs - 3 * 86400000;

  const weekNo = Math.max(1, Math.round((monMs - firstMonMs) / (7 * 86400000)) + 1);
  return { ownerYM, ownerYear, ownerMonthIdx, weekNo, dayOffset };
}

// Upgrade `resolveMonthlyHadithForToday` to respect `hadisSourceMode` (`auto` vs `manual`) + exact `ownerYM` & `weekNo`!
resolveMonthlyHadithForToday = function (bdt) {
  const bn = isBn87();
  const mArr = bn ? MONTHS_BN_87 : MONTHS_EN_87;
  const curBdt = bdt || getBdtNow();

  if (tvConfig && tvConfig.hadisSourceMode === "manual") {
    return {
      text: tvConfig.hadisAr || DEFAULT_TV_CONFIG.hadisAr,
      badge: bn ? "۞ সাপ্তাহিক হাদিস শরীফ ۞" : "۞ Hadith of the Week ۞",
      isManual: true
    };
  }

  const wkMeta = getTvHadithWeekMeta102(curBdt.iso);
  let list = (tvHadithScheds || [])
    .filter(x => x.monthYm === wkMeta.ownerYM && x.text)
    .sort((a, b) => a.weekNo - b.weekNo);
  let activeMonthIdx = wkMeta.ownerMonthIdx;

  // Fallback to calendar month `curBdt.ym` if cross-month `ownerYM` hasn't been uploaded yet
  if (!list.length && wkMeta.ownerYM !== curBdt.ym) {
    list = (tvHadithScheds || [])
      .filter(x => x.monthYm === curBdt.ym && x.text)
      .sort((a, b) => a.weekNo - b.weekNo);
    activeMonthIdx = curBdt.m;
  }

  if (list.length) {
    const mName = mArr[activeMonthIdx] || "";
    if (wkMeta.weekNo <= list.length) {
      const picked = list[wkMeta.weekNo - 1];
      return {
        text: picked.text,
        badge: bn ? `۞ ${mName} • সপ্তাহ ${wkMeta.weekNo} ۞` : `۞ ${mName} • Week ${wkMeta.weekNo} ۞`
      };
    }
    const rotIdx = wkMeta.dayOffset % list.length;
    const picked = list[rotIdx];
    return {
      text: picked.text,
      badge: bn
        ? `۞ ${mName} • সপ্তাহ ${wkMeta.weekNo} (${rotIdx + 1}/${list.length}) ۞`
        : `۞ ${mName} • Week ${wkMeta.weekNo} (${rotIdx + 1}/${list.length}) ۞`
    };
  }

  return {
    text: (tvConfig && tvConfig.hadisAr) || DEFAULT_TV_CONFIG.hadisAr,
    badge: bn ? "۞ সাপ্তাহিক হাদিস শরীফ ۞" : "۞ Hadith of the Week ۞"
  };
};

// 2) Live In-Place Tatil (`holiday_day`) Hadith & Language Updater (`tickHolidayStageInPlace62`)
let _lastHolDomSig102 = "";

function buildHolidayHadisInnerHtml102(had, bdt) {
  const isImg = Boolean(had && had.text && isTvHadisImage105(had.text));
  if (isImg) {
    const style = (typeof resolveEffectiveHadisStyle52 === "function") ? resolveEffectiveHadisStyle52(bdt) : "dark";
    const isIvory = style === "ivory";
    const rawSrc = had.text.slice(4);
    const cacheKey = "v63_" + rawSrc;
    const cachedSrc = (!isIvory && tvHadisDarkCache52.has(cacheKey)) ? tvHadisDarkCache52.get(cacheKey) : rawSrc;
    const cls = isIvory
      ? "tv-hol63-pdf-img is-ivory-102"
      : `tv-hol63-pdf-img ${tvHadisDarkCache52.has(cacheKey) ? "is-converted-63" : "is-dark-pending-63"}`;
    return {
      isImg: true,
      isIvory,
      html: `<div class="tv-hol63-pdf-wrap"${isIvory ? ' style="background:#fdfaf2;border-radius:14px;padding:10px;"' : ""}>
        <img id="tvHolHadisPdfImg62" crossorigin="anonymous" src="${esc(cachedSrc)}" data-raw-src="${esc(rawSrc)}" data-hstyle="${isIvory ? "ivory" : "dark"}" alt="Weekly Hadith" class="${cls}" />
      </div>`
    };
  }
  const arTxt = (had && had.text) || (tvConfig && tvConfig.hadisAr) || "";
  const bnTxt = (tvConfig && tvConfig.hadisBn) || "";
  const trTxt = (!bnTxt && tvConfig && tvConfig.hadisTr) ? tvConfig.hadisTr : "";
  const subTxt = bnTxt || trTxt;
  return {
    isImg: false,
    isIvory: false,
    html: `<div class="tv-hol63-ar">${esc(arTxt)}</div>
      ${subTxt ? `<div class="tv-hol63-sep" aria-hidden="true">❖ ۞ ❖</div><div class="tv-hol63-bn">${esc(subTxt)}</div>` : ""}`
  };
}

// Upgrade `hydrateHolidayHadisPdfImg62` so it only dark-converts when `data-hstyle !== "ivory"`
const _origHydrateHolPdf102 = hydrateHolidayHadisPdfImg62;
hydrateHolidayHadisPdfImg62 = function () {
  const img = $("tvHolHadisPdfImg62");
  if (!img) return;
  if (img.getAttribute("data-hstyle") === "ivory") return;
  _origHydrateHolPdf102();
};

// Upgrade `renderHolidaySlide62` to use `buildHolidayHadisInnerHtml102` and stamp `_lastHolDomSig102`
const _origRenderHol102 = renderHolidaySlide62;
renderHolidaySlide62 = function (an) {
  const res = _origRenderHol102(an);
  const bdt = (an && an.bdt) || getBdtNow();
  const bn = isBn87();
  const had = resolveMonthlyHadithForToday(bdt);
  const style = (typeof resolveEffectiveHadisStyle52 === "function") ? resolveEffectiveHadisStyle52(bdt) : "dark";
  _lastHolDomSig102 = [
    bn ? "bn" : "en",
    tvConfig.hadisSourceMode || "auto",
    style,
    (had && had.badge) || "",
    (had && had.text) || "",
    tvConfig.hadisAr || "",
    tvConfig.hadisBn || "",
    tvConfig.hadisTr || ""
  ].join("||");

  // Ensure Ivory style or Turkish fallback renders consistently on first paint too
  const built = buildHolidayHadisInnerHtml102(had, bdt);
  res.html = res.html.replace(
    /<div class="tv-hol63-hadis-body">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>$/,
    `<div class="tv-hol63-hadis-body">${built.html}</div></div></div></div></div>`
  );
  return res;
};

const _origTickHol102 = tickHolidayStageInPlace62;
tickHolidayStageInPlace62 = function () {
  const root = $("tvHolidayStageRoot62");
  if (!root) return;
  _origTickHol102();

  const bdt = getBdtNow();
  const bn = isBn87();
  const hi = getActiveHolidayInfo62(bdt);
  const subEl = root.querySelector(".tv-hol63-sub");
  if (subEl && subEl.textContent !== hi.subtitle) subEl.textContent = hi.subtitle;
  const cdLblEl = root.querySelector(".tv-hol63-cd-lbl");
  const wantCdLbl = bn ? "বাকি সময়:" : "TIME REMAINING:";
  if (cdLblEl && cdLblEl.textContent !== wantCdLbl) cdLblEl.textContent = wantCdLbl;

  const had = resolveMonthlyHadithForToday(bdt);
  const style = (typeof resolveEffectiveHadisStyle52 === "function") ? resolveEffectiveHadisStyle52(bdt) : "dark";
  const nextSig = [
    bn ? "bn" : "en",
    tvConfig.hadisSourceMode || "auto",
    style,
    (had && had.badge) || "",
    (had && had.text) || "",
    tvConfig.hadisAr || "",
    tvConfig.hadisBn || "",
    tvConfig.hadisTr || ""
  ].join("||");

  if (nextSig !== _lastHolDomSig102) {
    _lastHolDomSig102 = nextSig;
    const ribEl = root.querySelector(".tv-hol63-hadis-ribbon");
    if (ribEl) ribEl.textContent = bn ? "۞ সাপ্তাহিক হাদিস শরীফ ۞" : "۞ HADITH OF THE WEEK ۞";
    const bdgEl = root.querySelector(".tv-hol63-hadis-badge");
    if (bdgEl) bdgEl.textContent = (had && had.badge) || (bn ? "সাপ্তাহিক হাদিস" : "WEEKLY HADITH");
    const bodyEl = root.querySelector(".tv-hol63-hadis-body");
    if (bodyEl) {
      const built = buildHolidayHadisInnerHtml102(had, bdt);
      bodyEl.innerHTML = built.html;
      if (built.isImg && !built.isIvory) {
        setTimeout(hydrateHolidayHadisPdfImg62, 40);
      }
    }
  }
};

// 3) Stage-2 Egress Saver: IndexedDB Version-Gated Cache for `hadith_schedules` on Smart TV!
let _tvHadithCacheYmList102 = "";
let _tvHadithCacheVer102 = -1;
let _tvHadithCacheTs102 = 0;

function getRequiredTvHadithYmList102(bdt) {
  const cur = bdt || _origGetBdtNow87();
  const wk = getTvHadithWeekMeta102(cur.iso);
  return (wk.ownerYM && wk.ownerYM !== cur.ym) ? `${cur.ym},${wk.ownerYM}` : cur.ym;
}

async function hydrateTvHadithFromIdb102() {
  if (IS_DEMO_MODE) return false;
  try {
    const cached = await idbGet80("tv_hadith_scheds_102");
    if (!cached || typeof cached !== "object" || !Array.isArray(cached.rows)) return false;
    const bdt = _origGetBdtNow87();
    const wantList = getRequiredTvHadithYmList102(bdt);
    if (cached.ymList !== wantList) return false;
    if ((Date.now() - Number(cached.ts || 0)) > 48 * 3600000) return false;

    tvHadithScheds = cached.rows;
    _tvHadithCacheYmList102 = cached.ymList;
    _tvHadithCacheVer102 = Number(cached.ver) || 0;
    _tvHadithCacheTs102 = Number(cached.ts) || Date.now();
    _tvLastHadithYm80 = bdt.ym;
    _tvLastHadithSyncMs80 = Date.now();
    if ($("tvHolidayStageRoot62")) tickHolidayStageInPlace62();
    return true;
  } catch (_) {
    return false;
  }
}

if (!IS_DEMO_MODE) {
  void hydrateTvHadithFromIdb102();
}

// Upgrade `refreshHadithOnly80` to fetch both `ym` & `ownerYM`, persist to IndexedDB, and immediately update Tatil or Hadith slide!
refreshHadithOnly80 = async function (force = true) {
  if (IS_DEMO_MODE) return;
  if (!(await resolveSupabaseCredentials())) return;
  const bdt = _origGetBdtNow87();
  const wantList = getRequiredTvHadithYmList102(bdt);
  const curVer = Number((typeof _verState83 === "object" && _verState83.hadis) || 0);

  if (!force && _tvHadithCacheYmList102 === wantList && _tvHadithCacheVer102 === curVer && (Date.now() - _tvHadithCacheTs102) < 12 * 3600000) {
    _tvLastHadithYm80 = bdt.ym;
    _tvLastHadithSyncMs80 = Date.now();
    return;
  }

  try {
    const rows = await tvSbFetch(`/hadith_schedules?month_ym=in.(${wantList})&select=month_ym,week_no,hadith_text&order=month_ym.asc,week_no.asc`, 30000);
    if (Array.isArray(rows)) {
      tvHadithScheds = rows.map(h => ({
        monthYm: String(h.month_ym || ""),
        weekNo: Number(h.week_no) || 1,
        text: String(h.hadith_text || "").trim()
      }));
      _tvHadithCacheYmList102 = wantList;
      _tvHadithCacheVer102 = curVer;
      _tvHadithCacheTs102 = Date.now();
      _tvLastHadithSyncMs80 = Date.now();
      _tvLastHadithYm80 = bdt.ym;
      void idbSet80("tv_hadith_scheds_102", {
        ymList: wantList,
        ver: curVer,
        ts: _tvHadithCacheTs102,
        rows: tvHadithScheds
      });
      invalidateTvAnalyticsCache75();
      if ($("tvHolidayStageRoot62")) {
        tickHolidayStageInPlace62();
      } else {
        const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
        if (curKey === "hadis" || curKey === "hadis_gallery") {
          showCurrentSlide(false, false);
        }
      }
    }
  } catch (_) {}
};

// Before `fetchLiveTvData` runs Tier-1 full sync, hydrate/keep `_tvLastHadithSyncMs80` fresh if IndexedDB cache matches `hadis_ver`,
// preventing `fetchLiveTvData` from re-downloading ~1 MB base64 PDF Hadith images every periodic sync or morning reload!
const _origFetchLiveTv102 = fetchLiveTvData;
fetchLiveTvData = async function () {
  if (!IS_DEMO_MODE) {
    const bdt = _origGetBdtNow87();
    const wantList = getRequiredTvHadithYmList102(bdt);
    const curVer = Number((typeof _verState83 === "object" && _verState83.hadis) || 0);
    if (_tvHadithCacheYmList102 !== wantList) {
      await hydrateTvHadithFromIdb102();
    }
    const cacheValid = (_tvHadithCacheYmList102 === wantList)
      && (curVer === 0 || _tvHadithCacheVer102 === curVer)
      && ((Date.now() - _tvHadithCacheTs102) < 24 * 3600000);

    if (cacheValid && tvHadithScheds.length > 0) {
      // Keep `_origFetchLiveTv99`'s `needHadith` false -> 0 bytes downloaded for `hadith_schedules`!
      _tvLastHadithYm80 = bdt.ym;
      _tvLastHadithSyncMs80 = Date.now();
    } else if (!cacheValid) {
      // Fetch multi-month `in.(ym,ownerYM)` cleanly via `refreshHadithOnly80(true)` and mark fresh
      await refreshHadithOnly80(true);
      if (_tvHadithCacheYmList102 === wantList && tvHadithScheds.length > 0) {
        _tvLastHadithYm80 = bdt.ym;
        _tvLastHadithSyncMs80 = Date.now();
      } else if (_tvHadithCacheYmList102 === wantList && tvHadithScheds.length === 0) {
        // Legitimately empty PDF schedule for this month -> still suppress redundant query inside `_origFetchLiveTv99`!
        const dummyHadithGuard = [{ monthYm: "__empty__", weekNo: 1, text: "" }];
        tvHadithScheds = dummyHadithGuard;
        _tvLastHadithYm80 = bdt.ym;
        _tvLastHadithSyncMs80 = Date.now();
        try {
          const res = await _origFetchLiveTv102();
          if (tvHadithScheds === dummyHadithGuard) tvHadithScheds = [];
          if ($("tvHolidayStageRoot62")) tickHolidayStageInPlace62();
          return res;
        } catch (e) {
          if (tvHadithScheds === dummyHadithGuard) tvHadithScheds = [];
          throw e;
        }
      }
    }
  }
  const res = await _origFetchLiveTv102();
  if ($("tvHolidayStageRoot62")) tickHolidayStageInPlace62();
  return res;
};

// Instant `<1s` Fast Broadcast reception for Hadith source mode, manual Hadith text, style & `hadis_ver`!
const _origApplyFast102 = applyFastRemotePacket87;
applyFastRemotePacket87 = async function (packet) {
  let hadisTouched = false;
  if (packet && packet.deltaMeta && typeof packet.deltaMeta === "object") {
    const dm = packet.deltaMeta;
    if (dm.hadis_source_mode !== undefined) {
      tvConfig.hadisSourceMode = dm.hadis_source_mode === "manual" ? "manual" : "auto";
      hadisTouched = true;
    }
    if (dm.hadis_style !== undefined) {
      tvConfig.hadisStyle = dm.hadis_style;
      hadisTouched = true;
    }
    if (dm._topCols102 && typeof dm._topCols102 === "object") {
      if (dm._topCols102.hadis_ar !== undefined) tvConfig.hadisAr = String(dm._topCols102.hadis_ar || DEFAULT_TV_CONFIG.hadisAr).trim();
      if (dm._topCols102.hadis_tr !== undefined) tvConfig.hadisTr = String(dm._topCols102.hadis_tr || "").trim();
      if (dm._topCols102.hadis_bn !== undefined) tvConfig.hadisBn = String(dm._topCols102.hadis_bn || "").trim();
      hadisTouched = true;
    }
    if (dm.hadis_ver && Number(dm.hadis_ver) !== _tvHadithCacheVer102) {
      if (typeof _verState83 === "object") _verState83.hadis = Number(dm.hadis_ver) || 0;
      void refreshHadithOnly80(true);
    }
  }
  const res = await _origApplyFast102(packet);
  if (hadisTouched && tvUnlocked) {
    if ($("tvHolidayStageRoot62")) {
      tickHolidayStageInPlace62();
    } else {
      const curKey = (tvSlides && tvSlides[tvSlideIdx]) || "";
      if (curKey === "hadis" || curKey === "hadis_gallery") {
        showCurrentSlide(false, false);
      }
    }
  }
  return res;
};


// ============================================================================
// v=ist93 / ist103 INSTANT `<1s` FAST BROADCAST FOR CUSTOM DERS SLOTS & SETTINGS
// ============================================================================
const _origApplyFast103 = applyFastRemotePacket87;
applyFastRemotePacket87 = async function (packet) {
  let dersCfgTouched = false;
  if (packet && packet.deltaMeta && typeof packet.deltaMeta === "object") {
    const dm = packet.deltaMeta;
    if ("ders_custom_slots" in dm) {
      tvConfig.dersCustomSlots = (Array.isArray(dm.ders_custom_slots) && dm.ders_custom_slots.length) ? dm.ders_custom_slots : null;
      dersCfgTouched = true;
    }
    if ("ders_screen_enabled" in dm) {
      tvConfig.dersScreenEnabled = dm.ders_screen_enabled !== false;
      dersCfgTouched = true;
    }
    if ("ders_theme" in dm) {
      const dtRaw = String(dm.ders_theme || "rotate").trim().toLowerCase();
      tvConfig.dersTheme = (dtRaw === "rotate" || dtRaw === "santri" || DERS_THEMES_58.includes(dtRaw)) ? dtRaw : "rotate";
      dersCfgTouched = true;
    }
    if ("ders_rot_sec" in dm) {
      tvConfig.dersRotSec = Math.min(300, Math.max(15, Number(dm.ders_rot_sec) || 45));
      dersCfgTouched = true;
    }
  }
  const res = await _origApplyFast103(packet);
  if (dersCfgTouched && tvUnlocked) {
    invalidateTvAnalyticsCache75();
    updateProgramAndNamazStrip();
    if (typeof syncSlideOnConfigChange93 === "function") syncSlideOnConfigChange93(false);
  }
  return res;
};
