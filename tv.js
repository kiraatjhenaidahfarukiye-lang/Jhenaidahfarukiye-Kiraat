// ============================================================================
// JHENAİDAH FARUKİYE • SMART TV CANLI TAKİP & YAYIN MOTORU (tv.js?v=ist41)
// - Sıfır Çift Ayar: SUPABASE_URL ve SUPABASE_ANON_KEY boşsa app.js'den otomatik okur!
// - 100% Salt Okunur (Read-Only) ve Gizli: Veli WA numaralarını veya PIN'leri asla çekmez.
// - 45 Saniyede Bir Sessiz Canlı Senkronizasyon • 11 Tema 3D • F1/MotoGP • Tek Tek Belirme
// ============================================================================
let TV_SUPABASE_URL = "";
let TV_SUPABASE_ANON_KEY = "";

const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MANEVI_EPOCH_MONDAY_ISO = "2026-07-20";

const THEME_LABELS = {
  varsayilan: "🕌 Klasik Medrese",
  gece: "🌙 Gece / Kandil",
  kis: "❄️ Kış / Kar",
  yagmur: "🌧️ Yağmur",
  yaz: "🍂 Yaz & Çınar",
  seher: "🌅 Seher / Şafak",
  deniz: "🌊 Boğaz / Deniz",
  ayaz: "🧊 Ayaz / Buz",
  firtina: "⛈️ Fırtına",
  yayla: "🌫️ Sisli Yayla",
  gunesli: "☀️ Güneşli Yaz"
};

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
  specialVideoTitle: "🏆 Haftanın Özel Tebrik Videosu",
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

const RACER_PALETTE = [
  { main: "#f0c257", dark: "#9a6b12", glow: "#fef08a" },
  { main: "#10b981", dark: "#065f46", glow: "#6ee7b7" },
  { main: "#3b82f6", dark: "#1e3a8a", glow: "#93c5fd" },
  { main: "#14b8a6", dark: "#115e59", glow: "#5eead4" },
  { main: "#f43f5e", dark: "#881337", glow: "#fda4af" },
  { main: "#a855f7", dark: "#581c87", glow: "#d8b4fe" }
];

const $ = (id) => document.getElementById(id);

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
let _appliedThemeKey = "";

// ============================================================================
// 1. HELPER & TARİH / DURUM FONKSİYONLARI (BDT UTC+6)
// ============================================================================
function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getBdtNow() {
  const now = new Date();
  const bdt = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  const y = bdt.getUTCFullYear();
  const m = bdt.getUTCMonth();
  const d = bdt.getUTCDate();
  const dow = bdt.getUTCDay();
  const hh = String(bdt.getUTCHours()).padStart(2, "0");
  const mm = String(bdt.getUTCMinutes()).padStart(2, "0");
  const ss = String(bdt.getUTCSeconds()).padStart(2, "0");
  const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return {
    iso,
    y,
    m,
    d,
    dow,
    hh,
    mm,
    ss,
    dateText: `${d} ${MONTHS_TR[m]} ${y} • ${DAYS_TR[dow]}`
  };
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
  const diff = dow === 0 ? 6 : (dow - 1);
  dt.setUTCDate(dt.getUTCDate() - diff);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

function getWeekIndexFromEpoch(mondayISO) {
  const a = parseISO(MANEVI_EPOCH_MONDAY_ISO).getTime();
  const b = parseISO(mondayISO).getTime();
  return Math.round((b - a) / (7 * 86400000));
}

function normalizeNevi(raw) {
  const v = String(raw || "HAFIZLIK").trim().toUpperCase().replace(/İ/g, "I").replace(/ı/g, "I").replace(/\s+/g, "_");
  if (v === "HAFIZLIK_B" || v === "HAFIZLIKB") return "HAFIZLIK_B";
  if (v === "HAZIRLIK" || v === "YENI_HAZIRLIK") return "HAZIRLIK";
  return "HAFIZLIK";
}

function getNeviLabel(nv) {
  const n = normalizeNevi(nv);
  if (n === "HAFIZLIK_B") return "Hafızlık B";
  if (n === "HAZIRLIK") return "Hazırlık";
  return "Hafızlık";
}

function isVerdi(st) {
  const v = String(st || "").trim();
  return v === "Setor" || v === "Verdi";
}

function isVermedi(st) {
  const v = String(st || "").trim();
  return v === "Tidak Setor" || v === "Vermedi" || v === "Vermeyen";
}

function isHolidayForGroup(groupId, dateISO) {
  const dt = parseISO(dateISO);
  if (dt.getUTCDay() === 0) return true; // Pazar
  for (let i = 0; i < tvHolidays.length; i++) {
    const h = tvHolidays[i];
    if (h.type === "KONTROL_3AY") continue;
    const gMatch = (h.groupId === "ALL" || h.groupId === groupId);
    if (gMatch && h.start <= dateISO && dateISO <= h.end) return true;
  }
  return false;
}

function trLower(str) {
  const s = String(str || "").replace(/i\u0307/g, "i").replace(/I\u0307/g, "i");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "İ") out += "i";
    else if (c === "I") out += "ı";
    else out += c.toLowerCase();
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
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatShortDateRange(startISO, endISO) {
  const d1 = parseISO(startISO);
  const d2 = parseISO(endISO);
  const m1 = MONTHS_TR[d1.getUTCMonth()] || "";
  const m2 = MONTHS_TR[d2.getUTCMonth()] || "";
  if (d1.getUTCMonth() === d2.getUTCMonth()) return `${d1.getUTCDate()}–${d2.getUTCDate()} ${m1}`;
  return `${d1.getUTCDate()} ${m1} – ${d2.getUTCDate()} ${m2}`;
}

// ============================================================================
// 2. OTOMATİK SUPABASE ANAHTARI OKUMA & SALT OKUNUR VERİ ÇEKME
// ============================================================================
async function resolveSupabaseCredentials() {
  if (TV_SUPABASE_URL && TV_SUPABASE_ANON_KEY) return true;
  try {
    const resp = await fetch("app.js?v=ist41", { cache: "no-store" });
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
    headers: {
      apikey: TV_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${TV_SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json"
    }
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return await resp.json();
}

function normalizeTvConfig(raw) {
  const c = (raw && typeof raw === "object") ? raw : {};
  const en = (c.enabled_slides && typeof c.enabled_slides === "object") ? c.enabled_slides : {};
  return {
    accessKey: String(c.access_key ?? DEFAULT_TV_CONFIG.accessKey).trim(),
    theme: String(c.theme || DEFAULT_TV_CONFIG.theme).trim(),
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
      today: en.today !== false,
      race: en.race !== false,
      stars: en.stars !== false,
      redzone: en.redzone !== false,
      weekly: en.weekly !== false,
      hadis_gallery: en.hadis_gallery !== false,
      manevi: en.manevi !== false,
      video: en.video !== false
    }
  };
}

async function fetchLiveTvData() {
  const okCreds = await resolveSupabaseCredentials();
  if (!okCreds) {
    throw new Error("app.js içinde SUPABASE_URL ve SUPABASE_ANON_KEY henüz ayarlanmamış.");
  }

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

  if (Array.isArray(cfgRows) && cfgRows[0]) {
    tvConfig = normalizeTvConfig(cfgRows[0]);
  }
  tvGroups = (grpRows || []).map((g, i) => ({
    id: String(g.id).trim(),
    title: String(g.title || g.id).trim(),
    leader: String(g.leader || "").trim(),
    flower: String(g.flower || "📖").trim(),
    nevi: normalizeNevi(g.nevi),
    idx: i
  }));
  tvStudents = (stRows || []).map(s => ({
    id: String(s.id).trim(),
    name: String(s.name || "").trim(),
    group: String(s.group_id || "").trim(),
    juz: Math.min(30, Math.max(1, Number(s.juz) || 1)),
    tur: Math.max(1, Number(s.tur) || 1),
    dersMode: String(s.ders_mode || "YENI").trim().toUpperCase(),
    photoUrl: String(s.photo_url || "").trim()
  })).filter(s => s.name);

  tvHzStudents = (hzRows || []).map(h => ({
    id: String(h.id).trim(),
    name: String(h.name || "").trim(),
    group: String(h.group_id || "").trim(),
    photoUrl: String(h.photo_url || "").trim()
  })).filter(h => h.name);

  tvHolidays = (holRows || []).map(h => ({
    groupId: String(h.group_id || "ALL").trim(),
    type: String(h.type || "TATIL").trim(),
    start: String(h.start_date || "").slice(0, 10),
    end: String(h.end_date || h.start_date || "").slice(0, 10)
  }));

  tvLogs = (logRows || []).map(l => ({
    date: String(l.log_date || "").slice(0, 10),
    group: String(l.group_id || "").trim(),
    studentId: String(l.student_id || "").trim(),
    status: String(l.status || "").trim()
  }));

  tvHzLogs = (hzLogRows || []).map(l => ({
    date: String(l.log_date || "").slice(0, 10),
    group: String(l.group_id || "").trim(),
    studentId: String(l.student_id || "").trim(),
    status: String(l.status || "").trim()
  }));

  if (Array.isArray(manPlans) && manPlans.length) {
    tvManeviPlans = manPlans.map(p => ({
      weekNo: Number(p.week_no) || 1,
      startDate: String(p.start_date || "").slice(0, 10),
      endDate: String(p.end_date || "").slice(0, 10),
      mevzu: String(p.mevzu || "").trim(),
      hoca: String(p.hoca_name || "").trim()
    }));
  }
  if (Array.isArray(manCfg) && manCfg[0]) {
    const mc = manCfg[0];
    tvManeviCfg = {
      saliHocas: Array.isArray(mc.sali_hocas) && mc.sali_hocas.length >= 2 ? mc.sali_hocas : tvManeviCfg.saliHocas,
      burdeHocas: Array.isArray(mc.burde_hocas) && mc.burde_hocas.length >= 2 ? mc.burde_hocas : tvManeviCfg.burdeHocas,
      saliOffset: Number(mc.sali_offset) || 0,
      burdeOffset: Number(mc.burde_offset) || 0,
      cumaOffset: Number(mc.cuma_offset) || 0
    };
  }
}

// ============================================================================
// 3. CANLI İSTATİSTİK & ANALİZ MOTORU (Hafızlık + Hafızlık B + Hazırlık Ezber)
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

  // Helper: evaluate a single student's streak & weekly totals (exact same rules as app.js v=ist40!)
  function evalStudentStats(sid, isHz) {
    const lMap = isHz ? hzLogMap : hafLogMap;
    let weeklyVerdi = 0;
    let weeklyVermedi = 0;
    let weeklyOther = 0;
    let dScan = weekMon;
    while (dScan <= todayCap) {
      const st = lMap.get(`${dScan}__${sid}`) || "";
      if (isVerdi(st)) weeklyVerdi++;
      else if (isVermedi(st)) weeklyVermedi++;
      else if (st) weeklyOther++;
      dScan = addDaysISO(dScan, 1);
    }

    // Streak walking backward from most recent Vermedi <= todayCap
    const todaySt = lMap.get(`${todayISO}__${sid}`) || "";
    let anchor = todayISO;
    if (!isVermedi(todaySt)) {
      // Find latest Vermedi in current week up to todayCap
      let scan = todayCap;
      anchor = "";
      while (scan >= weekMon) {
        if (isVermedi(lMap.get(`${scan}__${sid}`))) { anchor = scan; break; }
        scan = addDaysISO(scan, -1);
      }
    }

    let streak = 0;
    if (anchor) {
      let broken = false;
      let cur = anchor;
      while (cur >= weekMon) {
        const st = lMap.get(`${cur}__${sid}`) || "";
        if (isVermedi(st)) streak++;
        else if (isVerdi(st)) { broken = true; break; }
        cur = addDaysISO(cur, -1);
      }
      if (!broken && isVermedi(lMap.get(`${weekMon}__${sid}`)) && isVermedi(lMap.get(`${prevSat}__${sid}`))) {
        streak += 1;
      }
    }
    return { todaySt, weeklyVerdi, weeklyVermedi, weeklyOther, streak };
  }

  let hafVerdi = 0, hafVermedi = 0, hafIzin = 0, hafPending = 0;
  let hzVerdi = 0, hzVermedi = 0, hzIzin = 0, hzPending = 0;
  const groupStatuses = [];
  const todayVermeyenler = [];
  const weeklyFlagged = [];
  const weeklyStars = [];
  const raceStandings = [];

  // Process Hafızlık & Hafızlık B groups
  hafGroups.forEach(g => {
    const sts = tvStudents.filter(s => s.group === g.id);
    if (!sts.length) return;
    const isHolToday = isHolidayForGroup(g.id, todayISO);
    let gVerdi = 0, gVermedi = 0, gIzin = 0, gPend = 0;
    let wVerdiTot = 0, wActiveTot = 0;

    sts.forEach(st => {
      const ev = evalStudentStats(st.id, false);
      wVerdiTot += ev.weeklyVerdi;
      wActiveTot += (ev.weeklyVerdi + ev.weeklyVermedi);

      if (!isHolToday) {
        if (isVerdi(ev.todaySt)) { gVerdi++; hafVerdi++; }
        else if (isVermedi(ev.todaySt)) {
          gVermedi++; hafVermedi++;
          todayVermeyenler.push({
            id: st.id,
            name: formatName(st.name),
            groupTitle: g.title,
            neviLabel: getNeviLabel(g.nevi),
            photoUrl: st.photoUrl,
            streak: ev.streak,
            weeklyVermedi: ev.weeklyVermedi
          });
        } else if (ev.todaySt) { gIzin++; hafIzin++; }
        else { gPend++; hafPending++; }
      }

      if (ev.streak >= 2 || ev.weeklyVermedi >= 3) {
        weeklyFlagged.push({
          id: st.id,
          name: formatName(st.name),
          groupTitle: g.title,
          neviLabel: getNeviLabel(g.nevi),
          photoUrl: st.photoUrl,
          streak: ev.streak,
          weeklyVermedi: ev.weeklyVermedi
        });
      } else if (ev.weeklyVerdi >= 1 && ev.weeklyVermedi === 0) {
        const progTag = st.dersMode === "HAFIZ" ? "Hafız" : `${st.juz}. Cüz`;
        weeklyStars.push({
          id: st.id,
          name: formatName(st.name),
          groupTitle: g.title,
          meta: `${g.title} • ${progTag}`,
          photoUrl: st.photoUrl,
          daysVerdi: ev.weeklyVerdi
        });
      }
    });

    if (!isHolToday) {
      const waiting = gPend > 0 && (gVerdi + gVermedi + gIzin) < sts.length;
      groupStatuses.push({
        id: g.id,
        title: g.title,
        flower: g.flower,
        neviLabel: getNeviLabel(g.nevi),
        total: sts.length,
        verdi: gVerdi,
        vermedi: gVermedi,
        pending: gPend,
        waiting
      });
    }

    const pct = wActiveTot > 0 ? Math.round((wVerdiTot / wActiveTot) * 100) : 0;
    raceStandings.push({
      id: g.id,
      title: g.title,
      neviLabel: getNeviLabel(g.nevi),
      pct,
      verdi: wVerdiTot,
      total: wActiveTot
    });
  });

  // Process Hazırlık groups (or single pooled Hazırlık bucket if no Hazırlık group defined)
  const effectiveHzGroups = hzGroups.length
    ? hzGroups
    : (tvHzStudents.length ? [{ id: "HAZIRLIK", title: "Hazırlık", flower: "🌱", nevi: "HAZIRLIK" }] : []);

  effectiveHzGroups.forEach((g, idx) => {
    const sts = hzGroups.length
      ? tvHzStudents.filter(hs => (hs.group || defaultHzGid) === g.id)
      : tvHzStudents;
    if (!sts.length) return;
    const isHolToday = isHolidayForGroup(g.id, todayISO);
    let gVerdi = 0, gVermedi = 0, gIzin = 0, gPend = 0;
    let wVerdiTot = 0, wActiveTot = 0;

    sts.forEach(hs => {
      const ev = evalStudentStats(hs.id, true);
      wVerdiTot += ev.weeklyVerdi;
      wActiveTot += (ev.weeklyVerdi + ev.weeklyVermedi);

      if (!isHolToday) {
        if (isVerdi(ev.todaySt)) { gVerdi++; hzVerdi++; }
        else if (isVermedi(ev.todaySt)) {
          gVermedi++; hzVermedi++;
          todayVermeyenler.push({
            id: hs.id,
            name: formatName(hs.name),
            groupTitle: g.title,
            neviLabel: "Hazırlık",
            photoUrl: hs.photoUrl,
            streak: ev.streak,
            weeklyVermedi: ev.weeklyVermedi
          });
        } else if (ev.todaySt) { gIzin++; hzIzin++; }
        else { gPend++; hzPending++; }
      }

      if (ev.streak >= 2 || ev.weeklyVermedi >= 3) {
        weeklyFlagged.push({
          id: hs.id,
          name: formatName(hs.name),
          groupTitle: g.title,
          neviLabel: "Hazırlık",
          photoUrl: hs.photoUrl,
          streak: ev.streak,
          weeklyVermedi: ev.weeklyVermedi
        });
      } else if (ev.weeklyVerdi >= 1 && ev.weeklyVermedi === 0) {
        weeklyStars.push({
          id: hs.id,
          name: formatName(hs.name),
          groupTitle: g.title,
          meta: `${g.title} • %100`,
          photoUrl: hs.photoUrl,
          daysVerdi: ev.weeklyVerdi
        });
      }
    });

    if (!isHolToday) {
      const waiting = gPend > 0 && (gVerdi + gVermedi + gIzin) < sts.length;
      groupStatuses.push({
        id: g.id,
        title: g.title,
        flower: g.flower || "🌱",
        neviLabel: "Hazırlık",
        total: sts.length,
        verdi: gVerdi,
        vermedi: gVermedi,
        pending: gPend,
        waiting
      });
    }

    const pct = wActiveTot > 0 ? Math.round((wVerdiTot / wActiveTot) * 100) : 0;
    raceStandings.push({
      id: g.id,
      title: g.title,
      neviLabel: "Hazırlık",
      pct,
      verdi: wVerdiTot,
      total: wActiveTot
    });
  });

  // Sort severity: Emergency 4+ > 3x+ > 2x consecutive > 1x
  const sevScore = (x) => (x.streak >= 4 ? 400 + x.streak : (x.streak === 3 ? 300 : (x.weeklyVermedi >= 3 ? 200 + x.weeklyVermedi : (x.streak === 2 ? 100 : 10))));
  todayVermeyenler.sort((a, b) => sevScore(b) - sevScore(a) || a.name.localeCompare(b.name));
  weeklyFlagged.sort((a, b) => sevScore(b) - sevScore(a) || a.name.localeCompare(b.name));
  weeklyStars.sort((a, b) => (Boolean(b.photoUrl) - Boolean(a.photoUrl)) || (b.daysVerdi - a.daysVerdi) || a.name.localeCompare(b.name));
  raceStandings.sort((a, b) => b.pct - a.pct || b.verdi - a.verdi);

  const waitingGroups = groupStatuses.filter(g => g.waiting);
  const allGroupsDone = groupStatuses.length > 0 && waitingGroups.length === 0;

  // Manevi Program for active week
  const weekIdx = getWeekIndexFromEpoch(weekMon);
  let sohbet = tvManeviPlans.find(p => p.startDate <= todayISO && todayISO <= p.endDate)
    || tvManeviPlans.find(p => p.startDate === weekMon);
  if (!sohbet && tvManeviPlans.length) {
    sohbet = tvManeviPlans[((weekIdx % tvManeviPlans.length) + tvManeviPlans.length) % tvManeviPlans.length];
  }
  const sHocas = tvManeviCfg.saliHocas;
  const bHocas = tvManeviCfg.burdeHocas;
  const saliHoca = formatName(sHocas[(((weekIdx + tvManeviCfg.saliOffset) % sHocas.length) + sHocas.length) % sHocas.length]);
  const burdeHoca = formatName(bHocas[(((weekIdx + tvManeviCfg.burdeOffset) % bHocas.length) + bHocas.length) % bHocas.length]);

  // Round-robin Cuma student
  const buckets = [];
  const usedHz = new Set();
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
        if (r < b.list.length) {
          qCuma.push({ name: formatName(b.list[r].name), group: `${b.nevi} • ${b.title}` });
        }
      }
    }
  }
  const cumaPick = qCuma.length
    ? qCuma[(((weekIdx + tvManeviCfg.cumaOffset) % qCuma.length) + qCuma.length) % qCuma.length]
    : { name: "Görevli Talebe", group: "Hafızlık" };

  return {
    bdt,
    weekMon,
    weekRange: formatShortDateRange(weekMon, addDaysISO(weekMon, 6)),
    haf: {
      verdi: hafVerdi,
      vermedi: hafVermedi,
      izin: hafIzin,
      pending: hafPending,
      pct: (hafVerdi + hafVermedi) > 0 ? Math.round((hafVerdi / (hafVerdi + hafVermedi)) * 100) : 0
    },
    hz: {
      verdi: hzVerdi,
      vermedi: hzVermedi,
      izin: hzIzin,
      pending: hzPending,
      pct: (hzVerdi + hzVermedi) > 0 ? Math.round((hzVerdi / (hzVerdi + hzVermedi)) * 100) : 0
    },
    groupStatuses,
    waitingGroups,
    allGroupsDone,
    todayVermeyenler,
    weeklyFlagged,
    weeklyStars,
    raceStandings,
    manevi: {
      weekNo: sohbet ? sohbet.weekNo : Math.max(1, weekIdx + 1),
      mevzu: sohbet ? sohbet.mevzu : "Haftalık Manevi Sohbet Programı",
      sohbetHoca: sohbet ? formatName(sohbet.hoca) : "—",
      saliHoca,
      burdeHoca,
      cumaStudent: cumaPick.name,
      cumaGroup: cumaPick.group
    }
  };
}

// ============================================================================
// 4. YÜKSEK DETAYLI YAYIN GRAFİKLERİ (F1, MotoGP & 3D Tema Köşe Süslemeleri)
// ============================================================================
function buildF1CarSvg(pal) {
  return `<svg class="tv-racer-svg" viewBox="0 0 220 74" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f1b_${pal.main.slice(1)}" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stop-color="${pal.dark}" />
        <stop offset="45%" stop-color="${pal.main}" />
        <stop offset="100%" stop-color="${pal.glow}" />
      </linearGradient>
      <linearGradient id="f1ex_${pal.main.slice(1)}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${pal.glow}" stop-opacity="0" />
        <stop offset="100%" stop-color="${pal.glow}" stop-opacity="0.8" />
      </linearGradient>
    </defs>
    <path d="M2 42 L42 36 L42 48 Z" fill="url(#f1ex_${pal.main.slice(1)})" />
    <ellipse cx="122" cy="65" rx="76" ry="6" fill="rgba(0,0,0,0.55)" />
    <path d="M40 24 L54 24 L58 46 L42 46 Z" fill="${pal.dark}" stroke="${pal.glow}" stroke-width="1.2" />
    <path d="M52 44 L80 28 L128 28 L168 41 L202 46 L206 53 L166 56 L58 55 Z" fill="url(#f1b_${pal.main.slice(1)})" stroke="${pal.glow}" stroke-width="1.3" />
    <path d="M102 31 C112 20 132 20 142 31 L136 37 L104 37 Z" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.4" />
    <circle cx="122" cy="29" r="5.5" fill="#fffdf7" stroke="${pal.main}" stroke-width="1.5" />
    <path d="M188 45 L214 48 L212 56 L186 55 Z" fill="${pal.dark}" stroke="${pal.glow}" stroke-width="1.2" />
    <circle cx="74" cy="52" r="14" fill="#111827" stroke="#475569" stroke-width="3" />
    <circle cx="74" cy="52" r="6" fill="${pal.glow}" />
    <circle cx="174" cy="52" r="13" fill="#111827" stroke="#475569" stroke-width="3" />
    <circle cx="174" cy="52" r="5.5" fill="${pal.glow}" />
    <path d="M206 49 L220 45 L220 53 Z" fill="#fef08a" opacity="0.7" />
  </svg>`;
}

function buildMotoGpSvg(pal) {
  return `<svg class="tv-racer-svg" viewBox="0 0 210 78" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mgp_${pal.main.slice(1)}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.glow}" />
        <stop offset="55%" stop-color="${pal.main}" />
        <stop offset="100%" stop-color="${pal.dark}" />
      </linearGradient>
    </defs>
    <ellipse cx="116" cy="69" rx="68" ry="6" fill="rgba(0,0,0,0.55)" />
    <path d="M8 46 L52 40 L52 50 Z" fill="${pal.glow}" opacity="0.55" />
    <circle cx="66" cy="54" r="15" fill="#111827" stroke="#64748b" stroke-width="3.2" />
    <circle cx="66" cy="54" r="6.5" fill="${pal.main}" />
    <circle cx="164" cy="54" r="15" fill="#111827" stroke="#64748b" stroke-width="3.2" />
    <circle cx="164" cy="54" r="6.5" fill="${pal.main}" />
    <path d="M58 46 L94 34 L144 30 L176 42 L156 54 L84 54 Z" fill="url(#mgp_${pal.main.slice(1)})" stroke="${pal.glow}" stroke-width="1.3" />
    <path d="M98 30 C110 14 134 15 148 26 L136 34 L102 35 Z" fill="#0f172a" stroke="${pal.glow}" stroke-width="1.3" />
    <circle cx="142" cy="18" r="8.5" fill="#fffdf7" stroke="${pal.main}" stroke-width="2" />
    <path d="M145 15 L151 17 L149 21 L143 20 Z" fill="#0f172a" />
    <path d="M174 40 L204 34 L204 46 Z" fill="#fef08a" opacity="0.65" />
  </svg>`;
}

function renderCornerDecorForTheme(theme) {
  const box = $("tvCornerDecor");
  const fx = $("tvFxLayer");
  if (!box || !fx) return;
  if (_appliedThemeKey === `${theme}_${tvConfig.animMode}`) return;
  _appliedThemeKey = `${theme}_${tvConfig.animMode}`;

  // Corner 3D Ornament SVG matched to active theme
  let svg = "";
  if (theme === "kis" || theme === "ayaz") {
    svg = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#e0f2fe" stroke-width="3.5" stroke-linecap="round" fill="none">
        <line x1="60" y1="12" x2="60" y2="108"/><line x1="12" y1="60" x2="108" y2="60"/>
        <line x1="26" y1="26" x2="94" y2="94"/><line x1="94" y1="26" x2="26" y2="94"/>
        <circle cx="60" cy="60" r="16" fill="rgba(186,230,253,0.3)"/>
      </g>
    </svg>`;
  } else if (theme === "gunesli" || theme === "seher") {
    svg = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="28" fill="#fbbf24" opacity="0.9"/>
      <circle cx="60" cy="60" r="42" fill="#fef08a" opacity="0.22"/>
    </svg>`;
  } else if (theme === "yagmur" || theme === "firtina") {
    svg = `<svg viewBox="0 0 130 110" xmlns="http://www.w3.org/2000/svg">
      <path d="M32 62 C20 62 14 52 18 42 C22 32 34 30 42 34 C48 20 68 18 78 28 C92 26 106 36 104 50 C103 60 94 64 84 64 Z" fill="#94a3b8" opacity="0.85"/>
      ${theme === "firtina" ? '<path d="M64 56 L52 82 L64 82 L56 104 L78 74 L66 74 L74 56 Z" fill="#facc15"/>' : '<line x1="42" y1="72" x2="36" y2="92" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/><line x1="64" y1="74" x2="58" y2="94" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/><line x1="84" y1="72" x2="78" y2="92" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>'}
    </svg>`;
  } else {
    // Classic Ottoman Golden Hanging Lantern + Crescent (Gece / Klasik / Yaz / Deniz / Yayla)
    svg = `<svg viewBox="0 0 130 175" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="lGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="#fff8d6" stop-opacity="0.95"/>
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path d="M28 42 A18 18 0 1 0 48 64 A14 14 0 1 1 28 42 Z" fill="#f6dca0" opacity="0.92"/>
      <line x1="82" y1="0" x2="82" y2="42" stroke="#e5b94c" stroke-width="2.5"/>
      <circle cx="82" cy="108" r="44" fill="url(#lGlow)"/>
      <path d="M66 54 Q82 36 98 54 Z" fill="#d97706" stroke="#f6dca0" stroke-width="1.8"/>
      <rect x="64" y="54" width="36" height="8" rx="3" fill="#e5b94c"/>
      <path d="M66 62 L62 128 L102 128 L98 62 Z" fill="rgba(255,244,199,0.28)" stroke="#f6dca0" stroke-width="2.2"/>
      <path d="M74 62 L73 128 M90 62 L91 128" stroke="#e5b94c" stroke-width="1.5"/>
      <ellipse cx="82" cy="102" rx="7" ry="12" fill="#fffbeb"/>
      <path d="M60 128 L104 128 L94 142 L70 142 Z" fill="#b45309" stroke="#f6dca0" stroke-width="1.8"/>
      <path d="M82 142 L82 158" stroke="#f6dca0" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }
  box.innerHTML = `<div class="tv-corner-svg-wrap">${svg}</div>`;

  // Lightweight GPU atmospheric particles (14 particles max for silky 60fps on Vision TV)
  const parts = [];
  const count = tvConfig.animMode === "sabit" ? 0 : 14;
  for (let i = 0; i < count; i++) {
    const left = (i * 7.3 + (i % 3) * 2.1) % 98;
    const dur = 5.5 + (i % 5) * 1.4;
    const delay = -(i * 0.9);
    const sz = 4 + (i % 4) * 2.2;
    let cls = "tv-fx-particle";
    if (theme === "yagmur" || theme === "firtina") cls += " is-rain";
    else if (theme === "yaz") cls += " is-leaf";
    else if (theme === "gece" || theme === "varsayilan") cls += " is-star";
    const topStyle = cls.includes("is-star") ? `top:${8 + (i * 19) % 78}%;` : "";
    parts.push(`<span class="${cls}" style="left:${left}%;${topStyle}width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
  }
  fx.innerHTML = parts.join("");
}

function toggleConfetti(show) {
  const el = $("tvConfettiLayer");
  if (!el) return;
  if (!show || tvConfig.animMode === "sabit") {
    el.classList.add("hidden");
    el.innerHTML = "";
    return;
  }
  el.classList.remove("hidden");
  if (!el.childElementCount) {
    const colors = ["#f6dca0", "#e5b94c", "#34d399", "#fbbf24", "#ffffff"];
    const bits = [];
    for (let i = 0; i < 20; i++) {
      const left = (i * 5.1) % 98;
      const delay = -(i * 0.35);
      const dur = 3.8 + (i % 4) * 0.7;
      bits.push(`<span class="tv-confetti-piece" style="left:${left}%;background:${colors[i % colors.length]};animation-delay:${delay}s;animation-duration:${dur}s;"></span>`);
    }
    el.innerHTML = bits.join("");
  }
}

// ============================================================================
// 5. SLAYT RENDER MOTORU (TEK TEK BELİRME + OTOMATİK SAYFALAMA)
// ============================================================================
function getSeverityBadge(item) {
  if (item.streak >= 4) return { cls: "sev-emg", text: `🆘 ACİL DURUM • ${item.streak} GÜN` };
  if (item.streak === 3) return { cls: "sev-high", text: "🚨 3 GÜN ÜST ÜSTE" };
  if (item.weeklyVermedi >= 3) return { cls: "sev-high", text: `🚨 BU HAFTA ${item.weeklyVermedi}x` };
  if (item.streak === 2) return { cls: "sev-med", text: "⚠️ 2 GÜN ÜST ÜSTE" };
  return { cls: "sev-med", text: "⚠️ BUGÜN VERMEDİ" };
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
  if (!list.length) list.push("today");
  return list;
}

function renderAvatarHtml(photoUrl, name, boxClass, imgClass) {
  if (photoUrl) {
    return `<div class="${boxClass}"><img src="${esc(photoUrl)}" alt="${esc(name)}" class="${imgClass}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="tv-avatar-initials" style="display:none;">${esc(getInitials(name))}</div></div>`;
  }
  return `<div class="${boxClass}"><div class="tv-avatar-initials">${esc(getInitials(name))}</div></div>`;
}

function renderSlideHtml(slideKey, an, subPage) {
  const R = 36;
  const C = 2 * Math.PI * R;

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
            ? `<span class="tv-status-pill is-wait">⏳ Yoklama Bekleniyor</span>`
            : (g.vermedi === 0
              ? `<span class="tv-status-pill is-ok">✅ Tam Kadro (${g.verdi}/${g.total})</span>`
              : `<span class="tv-status-pill is-bad">⚠️ ${g.vermedi} Vermedi</span>`);
          return `<div class="tv-grp-row ${rowCls} tv-stagger-item" style="--stagger-delay:${i * 180}ms;">
            <div class="tv-grp-name"><span>${esc(g.flower)}</span><span>${esc(g.title)}</span><span class="tv-grp-nevi">${esc(g.neviLabel)}</span></div>
            ${pillHtml}
          </div>`;
        }).join("")
      : `<div class="tv-center-desc">Bugün tatil veya aktif ders kaydı bulunmuyor.</div>`;

    const summaryMsg = an.allGroupsDone
      ? `✅ Tüm gruplar bugünkü yoklamasını tamamladı! (${an.todayVermeyenler.length === 0 ? "Elhamdülillah tam kadro!" : `${an.todayVermeyenler.length} talebe vermedi`})`
      : `⏳ ${an.waitingGroups.length} grup henüz yoklama girmedi — lütfen Kaydet butonuna basmayı unutmayın.`;

    return {
      totalPages,
      confetti: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title">📊 BUGÜN CANLI DERS DURUMU</div>
          <span class="tv-slide-pill">${an.allGroupsDone ? "✅ Tüm Yoklamalar Tamam" : `⏳ ${an.waitingGroups.length} Grup Bekleniyor`}</span>
        </div>
        <div class="tv-s1-grid">
          <div class="tv-s1-left">
            <div class="tv-panel tv-ring-card tv-stagger-item" style="--stagger-delay:0ms;">
              <svg class="tv-ring-svg" viewBox="0 0 88 88"><circle class="tv-ring-bg" cx="44" cy="44" r="${R}"/><circle class="tv-ring-fg" cx="44" cy="44" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${hafOff.toFixed(1)}"/></svg>
              <div>
                <div class="tv-ring-title">📖 HAFIZLIK &amp; HAFIZLIK B</div>
                <div class="tv-ring-pct">%${an.haf.pct} Verdi</div>
                <div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.haf.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.haf.vermedi}</strong></span><span>İzin/Hasta: <strong>${an.haf.izin}</strong></span></div>
              </div>
            </div>
            <div class="tv-panel tv-ring-card tv-stagger-item" style="--stagger-delay:140ms;">
              <svg class="tv-ring-svg" viewBox="0 0 88 88"><circle class="tv-ring-bg" cx="44" cy="44" r="${R}"/><circle class="tv-ring-fg is-hz" cx="44" cy="44" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${hzOff.toFixed(1)}"/></svg>
              <div>
                <div class="tv-ring-title">📗 HAZIRLIK EZBER</div>
                <div class="tv-ring-pct">%${an.hz.pct} Verdi</div>
                <div class="tv-ring-meta"><span class="is-green">Verdi: <strong>${an.hz.verdi}</strong></span><span class="is-red">Vermedi: <strong>${an.hz.vermedi}</strong></span><span>İzin/Hasta: <strong>${an.hz.izin}</strong></span></div>
              </div>
            </div>
            <div class="tv-panel tv-s1-summary-banner tv-stagger-item" style="--stagger-delay:260ms;">
              <div class="tv-s1-sum-big">${esc(summaryMsg)}</div>
              <div class="tv-s1-sum-sub">Her hoca telefonundan <strong>Kaydet</strong> tuşuna bastığında bu pano anında otomatik güncellenir.</div>
            </div>
          </div>
          <div class="tv-panel tv-s1-groups-panel">
            <div class="tv-panel-kicker">
              <span>📋 GRUP YOKLAMA DURUMU</span>
              ${totalPages > 1 ? `<span>Sayfa ${pageIdx + 1}/${totalPages}</span>` : ""}
            </div>
            <div class="tv-group-status-list">${rowsHtml}</div>
          </div>
        </div>
      </div>`
    };
  }

  // SLAYT 2: HAFTALIK GRUP YARIŞI (F1 / MOTOGP)
  if (slideKey === "race") {
    const isMoto = tvConfig.raceMode === "motogp";
    const racers = an.raceStandings.slice(0, 6);
    const lanesHtml = racers.map((r, i) => {
      const pal = RACER_PALETTE[i % RACER_PALETTE.length];
      const clamped = Math.max(14, Math.min(100, r.pct || 14));
      const medal = i === 0 ? "🥇" : (i === 1 ? "🥈" : (i === 2 ? "🥉" : `${i + 1}.`));
      const vehSvg = isMoto ? buildMotoGpSvg(pal) : buildF1CarSvg(pal);
      return `<div class="tv-lane">
        <div class="tv-lane-road-fx"></div>
        <div class="tv-racer-carrier" style="--race-pct:${clamped}%;--racer-accent:${pal.main};">
          <div class="tv-racer-tag">${medal} ${esc(r.title)} • %${r.pct}</div>
          ${vehSvg}
        </div>
      </div>`;
    }).join("");

    const podiumHtml = racers.map((r, i) => {
      const rankCls = i === 0 ? "rank-1" : (i === 1 ? "rank-2" : (i === 2 ? "rank-3" : ""));
      const medal = i === 0 ? "🥇" : (i === 1 ? "🥈" : (i === 2 ? "🥉" : `${i + 1}.`));
      return `<div class="tv-podium-row ${rankCls} tv-stagger-item" style="--stagger-delay:${i * 170}ms;">
        <div class="tv-podium-name">${medal} ${esc(r.title)}</div>
        <div class="tv-podium-pct">%${r.pct}</div>
      </div>`;
    }).join("");

    return {
      totalPages: 1,
      confetti: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title">${isMoto ? "🏍️ HAFTALIK GRUP YARIŞI (MOTOGP)" : "🏎️ HAFTALIK GRUP YARIŞI (FORMULA 1)"}</div>
          <span class="tv-slide-pill">📅 ${esc(an.weekRange)}</span>
        </div>
        <div class="tv-race-layout">
          <div class="tv-track-panel">
            <div class="tv-track-gridlines"></div>
            <div class="tv-finish-line"></div>
            <div class="tv-lanes-wrap">${lanesHtml}</div>
            <div class="tv-track-scale"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>🏁 100%</span></div>
          </div>
          <div class="tv-panel tv-podium-panel">
            <div class="tv-panel-kicker"><span>🏆 LİDERLİK TABLOSU</span></div>
            ${podiumHtml}
          </div>
        </div>
      </div>`
    };
  }

  // SLAYT 3: HAFTANIN YILDIZLARI (%100 FULL SETORAN)
  if (slideKey === "stars") {
    const perPage = 5;
    const totalPages = Math.max(1, Math.ceil(an.weeklyStars.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.weeklyStars.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

    if (!slice.length) {
      return {
        totalPages: 1,
        confetti: false,
        html: `<div class="tv-slide-wrap">
          <div class="tv-center-state">
            <div class="tv-center-ico">🏆</div>
            <div class="tv-center-title">HAFTANIN YILDIZLARI</div>
            <div class="tv-center-desc">Bu hafta eksiksiz ders veren talebeler yoklama girildikçe burada altın madalya ile sergilenecektir.</div>
          </div>
        </div>`
      };
    }

    const cardsHtml = slice.map((st, i) => `
      <div class="tv-star-card tv-stagger-item" style="--stagger-delay:${i * 220}ms;">
        <div class="tv-star-avatar-wrap">
          ${st.photoUrl
            ? `<img src="${esc(st.photoUrl)}" alt="${esc(st.name)}" class="tv-star-avatar" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div class="tv-avatar-initials" style="display:none;">${esc(getInitials(st.name))}</div>`
            : `<div class="tv-avatar-initials">${esc(getInitials(st.name))}</div>`}
          <span class="tv-medal-ribbon">🥇 FULL HAFTA</span>
        </div>
        <div class="tv-star-name">${esc(st.name)}</div>
        <div class="tv-star-meta">${esc(st.meta)}</div>
      </div>
    `).join("");

    return {
      totalPages,
      confetti: true,
      html: `<div class="tv-slide-wrap">
        <div class="tv-stars-hero">
          <div class="tv-slide-title" style="justify-content:center;">🏆 HAFTANIN YILDIZLARI • %100 EKSİKSİZ VERENLER</div>
          <div class="tv-stars-sub">Maşallah! Bu hafta tüm derslerini tam veren talebelerimiz (${an.weeklyStars.length} Kişi${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""})</div>
        </div>
        <div class="tv-stars-grid" style="--cols:${Math.min(5, Math.max(3, slice.length))};">${cardsHtml}</div>
      </div>`
    };
  }

  // SLAYT 4: KIRMIZI BÖLGE — BUGÜN VERMEYENLER (SADECE TÜM GRUPLAR KAYDETTİKTEN SONRA!)
  if (slideKey === "redzone") {
    if (!an.allGroupsDone) {
      const chips = an.waitingGroups.map((g, i) => `<span class="tv-status-pill is-wait tv-stagger-item" style="--stagger-delay:${i * 150}ms;">⏳ ${esc(g.title)} (${esc(g.neviLabel)})</span>`).join("");
      return {
        totalPages: 1,
        confetti: false,
        html: `<div class="tv-slide-wrap">
          <div class="tv-center-state">
            <div class="tv-center-ico">⏳</div>
            <div class="tv-center-title">BUGÜNÜN YOKLAMALARI BEKLENİYOR</div>
            <div class="tv-center-desc">Adil görünüm için <strong>Bugün Ders Vermeyenler</strong> listesi tüm gruplar <strong>Kaydet</strong> yaptıktan sonra otomatik açılacaktır.</div>
            <div class="tv-wait-chips">${chips || '<span class="tv-status-pill is-wait">Bugün henüz yoklama başlamadı</span>'}</div>
          </div>
        </div>`
      };
    }

    if (!an.todayVermeyenler.length) {
      return {
        totalPages: 1,
        confetti: true,
        html: `<div class="tv-slide-wrap">
          <div class="tv-center-state" style="border-color:#34d399;">
            <div class="tv-center-ico">🌟</div>
            <div class="tv-center-title">ELHAMDÜLİLLAH • BUGÜN TAM KADRO!</div>
            <div class="tv-center-desc">Maşallah! Bugün tüm Hafızlık ve Hazırlık talebelerimiz derslerini eksiksiz verdi.</div>
          </div>
        </div>`
      };
    }

    const perPage = 4;
    const totalPages = Math.max(1, Math.ceil(an.todayVermeyenler.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.todayVermeyenler.slice(pageIdx * perPage, (pageIdx + 1) * perPage);
    const isDramatic = tvConfig.vermediStyle !== "classic";

    const cardsHtml = slice.map((st, i) => {
      const badge = getSeverityBadge(st);
      return `<div class="tv-wanted-card tv-stagger-item" style="--stagger-delay:${i * 420}ms;">
        ${isDramatic ? `<div class="tv-wanted-stamp">ARANIYOR</div>` : ""}
        ${renderAvatarHtml(st.photoUrl, st.name, "tv-wanted-photo-box", "tv-wanted-photo")}
        <div class="tv-wanted-name">${esc(st.name)}</div>
        <div class="tv-wanted-grp">${esc(st.groupTitle)} • ${esc(st.neviLabel)}</div>
        <span class="tv-alert-chip ${badge.cls}">${esc(badge.text)}</span>
      </div>`;
    }).join("");

    const lightningSvg = isDramatic
      ? `<svg class="tv-redzone-lightning" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><path d="M145 0 L108 68 L138 68 L94 152 L116 152 L78 200 L156 112 L126 112 L168 38 L145 38 Z" fill="none" stroke="#f87171" stroke-width="2.5" opacity="0.65"/></svg>`
      : "";

    return {
      totalPages,
      confetti: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-redzone-wrap ${isDramatic ? "style-dramatic" : "style-classic"}">
          ${lightningSvg}
          <div class="tv-slide-head">
            <div class="tv-slide-title" style="color:#fecaca;">${isDramatic ? "🌫️ KIRMIZI BÖLGE • BUGÜN DERS VERMEYENLER" : "📋 BUGÜN DERS VERMEYENLER"}</div>
            <span class="tv-slide-pill" style="border-color:#f87171;color:#fecaca;">⚡ ${an.todayVermeyenler.length} Talebe${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""}</span>
          </div>
          <div class="tv-redzone-cards" style="--cols:${Math.min(4, Math.max(2, slice.length))};">${cardsHtml}</div>
        </div>
      </div>`
    };
  }

  // SLAYT 5: BU HAFTA TAKİP PANOSU (HAFTALIK 2x ÜST ÜSTE / 3x+ / 4+ ACİL DURUM — TEK TEK BELİRME)
  if (slideKey === "weekly") {
    const perPage = 8;
    const totalPages = Math.max(1, Math.ceil(an.weeklyFlagged.length / perPage));
    const pageIdx = subPage % totalPages;
    const slice = an.weeklyFlagged.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

    if (!slice.length) {
      return {
        totalPages: 1,
        confetti: false,
        html: `<div class="tv-slide-wrap">
          <div class="tv-center-state" style="border-color:#34d399;">
            <div class="tv-center-ico">✅</div>
            <div class="tv-center-title">HAFTALIK RİSKLİ TAKİP LİSTESİ TEMİZ</div>
            <div class="tv-center-desc">Elhamdülillah! Bu hafta 2 gün üst üste veya 3x üzeri ders vermeyen talebe bulunmuyor.</div>
          </div>
        </div>`
      };
    }

    const rowsHtml = slice.map((st, i) => {
      const badge = getSeverityBadge(st);
      const avHtml = st.photoUrl
        ? `<img src="${esc(st.photoUrl)}" alt="${esc(st.name)}" class="tv-mini-avatar" onerror="this.style.display='none';" />`
        : `<div class="tv-mini-avatar">${esc(getInitials(st.name))}</div>`;
      return `<div class="tv-weekly-row ${badge.cls} tv-stagger-item" style="--stagger-delay:${i * 300}ms;">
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
      totalPages,
      confetti: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title">🚨 BU HAFTA TAKİP PANOSU (ÜST ÜSTE &amp; 3x+)</div>
          <span class="tv-slide-pill">📅 ${esc(an.weekRange)} • ${an.weeklyFlagged.length} Kişi${totalPages > 1 ? ` • Sayfa ${pageIdx + 1}/${totalPages}` : ""}</span>
        </div>
        <div class="tv-weekly-grid">${rowsHtml}</div>
      </div>`
    };
  }

  // SLAYT 6: HAFTALIK HADİS (3 DİL) & MEDRESE ANILARI
  if (slideKey === "hadis_gallery") {
    const gal = tvConfig.gallery && tvConfig.gallery.length
      ? tvConfig.gallery
      : [{ img: "medrese.jpg", caption: "🕌 Jhenaidah Farukiye Medresesi • Hayırlı Dersler" }];
    const gItem = gal[tvGalleryIdx % gal.length];
    tvGalleryIdx = (tvGalleryIdx + 1) % gal.length;

    return {
      totalPages: 1,
      confetti: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title">۞ HAFTALIK HADİS-İ ŞERİF &amp; 📸 MEDRESE ANILARI</div>
          <span class="tv-slide-pill">3 Dil • Arapça • Türkçe • বাংলা</span>
        </div>
        <div class="tv-hg-grid">
          <div class="tv-panel tv-hadis-card tv-stagger-item" style="--stagger-delay:0ms;">
            <div class="tv-hadis-ar">${esc(tvConfig.hadisAr)}</div>
            <div class="tv-hadis-tr-box">
              <div class="tv-hadis-lang">🇹🇷 TÜRKÇE MEALİ</div>
              <div class="tv-hadis-tr">${esc(tvConfig.hadisTr)}</div>
            </div>
            <div class="tv-hadis-bn-box">
              <div class="tv-hadis-lang">🇧🇩 বাংলা অর্থ</div>
              <div class="tv-hadis-bn">${esc(tvConfig.hadisBn)}</div>
            </div>
          </div>
          <div class="tv-panel tv-gallery-card tv-stagger-item" style="--stagger-delay:180ms;">
            <div class="tv-gallery-photo-wrap">
              <img src="${esc(gItem.img)}" alt="${esc(gItem.caption || "Medrese Anısı")}" class="tv-gallery-img" />
              <div class="tv-gallery-caption">📸 ${esc(gItem.caption || "Medrese Anıları")}</div>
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
      totalPages: 1,
      confetti: false,
      html: `<div class="tv-slide-wrap">
        <div class="tv-slide-head">
          <div class="tv-slide-title">🎙️ HAFTALIK MANEVİ PROGRAM</div>
          <span class="tv-slide-pill">${m.weekNo}. HAFTA • ${esc(an.weekRange)}</span>
        </div>
        <div class="tv-manevi-layout">
          <div class="tv-panel tv-manevi-hero tv-stagger-item" style="--stagger-delay:0ms;">
            <div class="tv-manevi-kicker">🎙️ MANEVİ SOHBET • ÇARŞAMBA AKŞAM NAMAZI SONRASI</div>
            <div class="tv-manevi-mevzu">${esc(m.mevzu)}</div>
            <div class="tv-manevi-speaker">Görevli Hoca: ${esc(m.sohbetHoca)}</div>
          </div>
          <div class="tv-manevi-duties">
            <div class="tv-panel tv-manevi-duty-card ${hiSali ? "is-highlight" : ""} tv-stagger-item" style="--stagger-delay:160ms;">
              <div class="tv-duty-ico">📖</div>
              <div class="tv-duty-lbl">SALI • AŞIR-I ŞERİF</div>
              <div class="tv-duty-person">${esc(m.saliHoca)}</div>
              <div class="tv-duty-sub">Hoca Nöbeti</div>
            </div>
            <div class="tv-panel tv-manevi-duty-card ${hiBurde ? "is-highlight" : ""} tv-stagger-item" style="--stagger-delay:320ms;">
              <div class="tv-duty-ico">🕌</div>
              <div class="tv-duty-lbl">PERŞEMBE • KASİDE-İ BÜRDE</div>
              <div class="tv-duty-person">${esc(m.burdeHoca)}</div>
              <div class="tv-duty-sub">İkindi Namazı Sonrası</div>
            </div>
            <div class="tv-panel tv-manevi-duty-card ${hiCuma ? "is-highlight" : ""} tv-stagger-item" style="--stagger-delay:480ms;">
              <div class="tv-duty-ico">🎓</div>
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
    totalPages: 1,
    confetti: true,
    isVideo: true,
    html: `<div class="tv-slide-wrap">
      <div class="tv-slide-head">
        <div class="tv-slide-title">${esc(tvConfig.specialVideoTitle || "🎬 ÖZEL TEBRİK VİDEOSU")}</div>
        <span class="tv-slide-pill">🎬 Özel Yayın</span>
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
// 6. ZAMANLAYICI, İLERLEME ÇUBUĞU, DÜĞMELER & EKRAN UYANIK TUTMA (WAKE LOCK)
// ============================================================================
function updateHeaderClockAndTicker(an) {
  const bdt = getBdtNow();
  if ($("tvDateDisplay")) $("tvDateDisplay").textContent = bdt.dateText;
  if ($("tvClockDisplay")) $("tvClockDisplay").textContent = `${bdt.hh}:${bdt.mm}`;
  if ($("tvThemeTag")) $("tvThemeTag").textContent = THEME_LABELS[tvConfig.theme] || "🌙 Gece / Kandil";

  if (an) {
    const autoLine = `🎙️ Çarşamba Akşam Manevi Sohbet: ${an.manevi.mevzu} (${an.manevi.sohbetHoca})   •   📖 Salı Aşır-ı Şerif: ${an.manevi.saliHoca}   •   🕌 Perşembe Kaside-i Bürde: ${an.manevi.burdeHoca}   •   🎓 Cuma Aşır-ı Şerif: ${an.manevi.cumaStudent} (${an.manevi.cumaGroup})`;
    const fullTicker = tvConfig.tickerText ? `${tvConfig.tickerText}   •   ${autoLine}` : autoLine;
    const track = $("tvTickerTrack");
    if (track && track.dataset.lastTxt !== fullTicker) {
      track.dataset.lastTxt = fullTicker;
      track.textContent = fullTicker;
      const dur = Math.max(22, Math.min(58, Math.round(fullTicker.length * 0.19)));
      track.style.animationDuration = `${dur}s`;
    }
  }
}

function applyThemeAttributes() {
  document.body.setAttribute("data-tv-theme", tvConfig.theme || "gece");
  document.body.setAttribute("data-tv-anim", tvConfig.animMode === "sabit" ? "sabit" : "acik");
  renderCornerDecorForTheme(tvConfig.theme || "gece");
}

function updateSlideDots() {
  const dotsEl = $("tvSlideDots");
  const cntEl = $("tvSlideCounter");
  if (cntEl) cntEl.textContent = `${tvSlideIdx + 1}/${tvSlides.length}`;
  if (dotsEl) {
    dotsEl.innerHTML = tvSlides.map((_, i) => `<span class="tv-dot ${i === tvSlideIdx ? "active" : ""}"></span>`).join("");
  }
}

function animateProgressBar() {
  cancelAnimationFrame(tvProgressRaf);
  const fill = $("tvProgressFill");
  if (!fill) return;
  const tick = () => {
    if (!tvPaused) {
      const elapsed = Date.now() - tvSlideStartMs;
      const pct = Math.min(100, (elapsed / Math.max(1000, tvCurrentDurationMs)) * 100);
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
  const stage = $("tvStage");
  if (stage) stage.innerHTML = rendered.html;
  toggleConfetti(Boolean(rendered.confetti));

  const baseMs = (tvConfig.slideSec || 16) * 1000;
  const pageDurMs = rendered.totalPages > 1 ? Math.max(8000, Math.round(baseMs * 0.72)) : baseMs;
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
      tvSubPageTimer = setTimeout(() => {
        tvSubPage++;
        showCurrentSlide(false);
      }, pageDurMs);
    } else {
      tvSlideTimer = setTimeout(() => {
        nextSlide();
      }, tvCurrentDurationMs);
    }
  }
}

function nextSlide() {
  if (!tvSlides.length) return;
  tvSlideIdx = (tvSlideIdx + 1) % tvSlides.length;
  showCurrentSlide(true);
}

function prevSlide() {
  if (!tvSlides.length) return;
  tvSlideIdx = (tvSlideIdx - 1 + tvSlides.length) % tvSlides.length;
  showCurrentSlide(true);
}

function togglePause() {
  tvPaused = !tvPaused;
  const btn = $("tvPauseBtn");
  if (btn) btn.textContent = tvPaused ? "▶" : "⏸";
  if (tvPaused) {
    clearTimeout(tvSlideTimer);
    clearTimeout(tvSubPageTimer);
  } else {
    showCurrentSlide(false);
  }
}

function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else document.exitFullscreen();
  } catch (_) {}
}

// Access key gate (read ?k= from URL or saved localStorage)
function checkAccessKeyLock() {
  const reqKey = String(tvConfig.accessKey || "").trim();
  if (!reqKey) {
    tvUnlocked = true;
    return true;
  }
  const params = new URLSearchParams(window.location.search);
  const urlKey = (params.get("k") || "").trim();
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
  try {
    if ("wakeLock" in navigator) {
      await navigator.wakeLock.request("screen");
    }
  } catch (_) {}
}

// ============================================================================
// 7. BAŞLATMA & 45 SANİYELİK CANLI SENKRONİZASYON
// ============================================================================
async function refreshLoop(isFirst = false) {
  const badge = $("tvLiveBadge");
  try {
    await fetchLiveTvData();
    if (badge) {
      badge.textContent = "● CANLI";
      badge.classList.remove("is-offline");
    }
    if (!checkAccessKeyLock()) return;
    if (isFirst) {
      showCurrentSlide(true);
    } else {
      applyThemeAttributes();
      updateHeaderClockAndTicker(computeAllTvAnalytics());
    }
  } catch (err) {
    if (badge) {
      badge.textContent = "● BAĞLANTI BEKLENİYOR";
      badge.classList.add("is-offline");
    }
    if (isFirst && $("tvStage")) {
      $("tvStage").innerHTML = `<div class="tv-center-state">
        <div class="tv-center-ico">📡</div>
        <div class="tv-center-title">Sunucuya Bağlanılamadı</div>
        <div class="tv-center-desc">${esc(err.message || err)}<br/>15 saniye içinde otomatik tekrar denenecektir.</div>
      </div>`;
      setTimeout(() => { void refreshLoop(true); }, 15000);
    }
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
      $("tvLockError").textContent = "⚠️ Hatalı erişim anahtarı!";
      $("tvLockError").classList.remove("hidden");
    }
  });
}

// TV Remote / Keyboard navigation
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
setInterval(() => { if (tvUnlocked) void refreshLoop(false); }, 45000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void requestWakeLockSafe();
});

window.addEventListener("DOMContentLoaded", () => {
  updateHeaderClockAndTicker(null);
  void requestWakeLockSafe();
  void refreshLoop(true);
});
