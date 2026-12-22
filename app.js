// Jhenaidah Farukiye - Ultra-Fast Modular Engine (app.js)
// PENTING: Tempel Project URL dan Anon/Publishable Key Supabase Anda di bawah ini
const SUPABASE_URL = "https://wcthhbemwdnmzvmsxdwm.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_IJEy3EKn5SSkVz73Qp3z2w_jP1-R1O4";
const HADIS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzpkA4-ttXX_oVacZzaTNewWuYdjFpcV0IlZnDrjT1C2T_wJawKdOwWzMTEPO4dsBG_/exec?kurs=Jhenaidah%20Farukiye";
// Opsional (untuk Web Push layar kunci HP): Tempel VAPID Public Key Anda (lihat PANDUAN_PASANG_PUSH_NOTIFIKASI.md)
const VAPID_PUBLIC_KEY = "BBSYKmbJN-T8N8wWaKdlttakFeZVzBpgAZNwZmEbIp-lHrkdeDC7BTmlYAOBGPmzQ_gy7bY4o9W8lNh-YfrHT24";

let APP_PIN = "1234";
let YONETICI_PIN = "1888";

const STORAGE_KEYS = {
  bootSnapshot: "farukiye_sb_boot_snap_v14",
  notifPrefs: "farukiye_notif_prefs_v2",
  maneviPlansLocal: "farukiye_manevi_plans_v1",
  maneviCfgLocal: "farukiye_manevi_cfg_v1",
  offlineQueue: "farukiye_offline_queue_v1",
  notifLastSeen: "farukiye_notif_last_seen_v1",
  deviceTheme: "farukiye_device_theme_v1",
  deviceAnim: "farukiye_device_anim_v1"
};

const EMOJI = {
  teacher: "\u{1F468}\u{1F3FB}\u200D\u{1F4BC}",
  setor: "\u2705",
  vermeyen: "\u274C",
  izin: "\u{1F4CC}",
  hasta: "\u{1F912}",
  flowers: ["\u{1FAB7}", "\u{1F339}", "\u{1F337}", "\u{1F33A}", "\u{1F338}", "\u{1F33C}", "\u{1F33B}", "\u{1F490}"]
};

const DEFAULT_GROUPS = [
  { id: "Agus He", title: "Agus He", leader: "Agus arya", flower: EMOJI.flowers[0], nevi: "HAFIZLIK" },
  { id: "Masud He", title: "Masud He", leader: "Masudurrahman", flower: EMOJI.flowers[1], nevi: "HAFIZLIK" },
  { id: "Raşit He", title: "Raşit He", leader: "Abdul Raşit", flower: EMOJI.flowers[2], nevi: "HAFIZLIK" },
  { id: "Şerif He", title: "Şerif He", leader: "Ahmet Şerif", flower: EMOJI.flowers[3], nevi: "HAFIZLIK" }
];

function normalizeGroupNevi(raw) {
  const v = String(raw || "HAFIZLIK").trim().toUpperCase()
    .replace(/İ/g, "I").replace(/İ/g, "I").replace(/ı/g, "I")
    .replace(/\s+/g, "_");
  if (v === "HAFIZLIK_B" || v === "HAFIZLIKB") return "HAFIZLIK_B";
  if (v === "HAZIRLIK" || v === "YENI_HAZIRLIK") return "HAZIRLIK";
  return "HAFIZLIK";
}

function getGroupNeviLabel(nevi) {
  const nv = normalizeGroupNevi(nevi);
  if (nv === "HAFIZLIK_B") return "Hafızlık B";
  if (nv === "HAZIRLIK") return "Hazırlık";
  return "Hafızlık";
}

function getHafizlikGroups() {
  return groups.filter(g => normalizeGroupNevi(g.nevi) !== "HAZIRLIK");
}

function getHazirlikGroups() {
  return groups.filter(g => normalizeGroupNevi(g.nevi) === "HAZIRLIK");
}

const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MONTHS_BN = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

const STATUS_OPTIONS = [
  { key: "Setor", label: `${EMOJI.setor} Verdi`, icon: EMOJI.setor, cls: "active-setor" },
  { key: "Tidak Setor", label: `${EMOJI.vermeyen} Vermedi`, icon: EMOJI.vermeyen, cls: "active-vermeyen" },
  { key: "Izin", label: `${EMOJI.izin} İzinli`, icon: EMOJI.izin, cls: "active-izin" },
  { key: "Sakit", label: `${EMOJI.hasta} Hasta`, icon: EMOJI.hasta, cls: "active-hasta" }
];

const VAKIT_LIST = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"];
const SYNC_COOLDOWN_MS = 5000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

let currentPin = "";
let currentDate = getTodayISO();
let currentHadithText = "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ";
let hadithSchedules = [];
let notificationsLog = [];
let activeYoneticiTab = "genel";
let excelMufredatDraftPlans = [];
let hadisDraftMonthYm = getTodayISO().slice(0, 7);
let hadisDraftItems = [];
let currentDesign = { theme: "iznik", corner: "standart", anim: "acik" };
let groups = DEFAULT_GROUPS.map(g => ({ ...g }));
let students = [];
let holidays = [];
let allLogs = [];
let monthlyHistory = [];
let dailyEntries = {};
let namazEntries = {};
let sinavNotes = {};

let hazirlikStudents = [];
let namazExtraStudents = [];
let hazirlikEntries = {};
let deletedHazirlikStudentIds = [];
let deletedStudentIds = [];
let deletedGroupIds = [];

const loadedMonthsSet = new Set();
const loadedNamazDates = new Set();
let lastSyncTimeStr = "";
let lastSyncEpoch = 0;
let isSyncingNow = false;
let inFlightWrites = 0;
let lastSavedGunlukHash = "";
let prewarmBootPromise = null;

let selectedGunlukGroupId = "";
let selectedTalebeGroupId = "";
let selectedRaporMonth = currentDate.slice(0, 7);
let selectedRaporGroupId = "";
let selectedRaporStudentId = "";
let yoneticiUnlocked = false;
let hasFetchedInitialData = false;
let historyLoaded = false;
let currentHomeFilter = "bugun";
let currentHzHomeFilter = "bugun";
let currentHubSection = "hafizlik";
let homeHubExpanded = false;
let currentEzberDate = getTodayISO();
let allHazirlikEzberLogs = [];
let hazirlikEzberEntries = {};
const loadedHzEzberMonthsSet = new Set();
let hazirlikEzberReturnTarget = "home";
let lastSavedHzEzberHash = "";
let _hzEzberLogByDateSid = new Map();
let _hzEzberLoggedDatesByStudent = new Map();

let _logByDateSid = new Map();
let _loggedDatesByStudent = new Map();
let _maxLogDateByStudent = new Map();
let _logsByStudentSorted = new Map();
let _studentsByGroup = new Map();
let _groupById = new Map();
const _statsCache = new Map();
const _missingCache = new Map();

const $ = (id) => document.getElementById(id);

const blessingOverlay = $("blessingOverlay");
const pinScreen = $("pinScreen");
const pinCard = $("pinCard");
const appScreen = $("appScreen");
const pinInput = $("pinInput");
const pinSubmitBtn = $("pinSubmitBtn");
const pinError = $("pinError");
const turkishDateDisplay = $("turkishDateDisplay");
function getHadithWeekMetaForDate(isoStr) {
  const dt = parseISO(isoStr || getTodayISO());
  dt.setHours(0, 0, 0, 0);
  const dow = dt.getDay();
  const dayOffset = dow === 0 ? 6 : (dow - 1); // Pzt=0 ... Paz=6
  const mon = new Date(dt);
  mon.setDate(dt.getDate() - dayOffset);
  const thu = new Date(mon);
  thu.setDate(mon.getDate() + 3); // 7 günlük haftada çoğunluk ayı = Perşembe'nin ayı

  const ownerYear = thu.getFullYear();
  const ownerMonthIdx = thu.getMonth();
  const ownerYM = `${ownerYear}-${String(ownerMonthIdx + 1).padStart(2, "0")}`;

  // Bu ayın ilk Perşembesi -> ondan 3 gün öncesi o ayın 1. Hafta Pazartesi günüdür
  const firstOfMonth = new Date(ownerYear, ownerMonthIdx, 1);
  const firstDow = firstOfMonth.getDay();
  const daysToFirstThu = (4 - firstDow + 7) % 7;
  const firstThu = new Date(ownerYear, ownerMonthIdx, 1 + daysToFirstThu);
  const firstMon = new Date(firstThu);
  firstMon.setDate(firstThu.getDate() - 3);

  const weekNo = Math.round((mon.getTime() - firstMon.getTime()) / (7 * 86400000)) + 1;
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);

  return {
    ownerYM,
    ownerYear,
    ownerMonthName: MONTHS_TR[ownerMonthIdx] || "",
    weekNo: Math.max(1, weekNo),
    dayOffset,
    mondayISO: toISO(mon),
    sundayISO: toISO(sun)
  };
}

function resolveActiveHadithForDate(isoStr) {
  const meta = getHadithWeekMetaForDate(isoStr || getTodayISO());
  const monthItems = (hadithSchedules || [])
    .filter(h => h.monthYm === meta.ownerYM && String(h.hadithText || "").trim() !== "")
    .sort((a, b) => (Number(a.weekNo) || 0) - (Number(b.weekNo) || 0));

  if (monthItems.length > 0) {
    if (meta.weekNo <= monthItems.length) {
      const picked = monthItems[meta.weekNo - 1];
      return {
        text: picked.hadithText,
        badge: `۞ ${meta.ownerMonthName} ${meta.ownerYear} • ${meta.weekNo}. Hafta ۞`,
        source: "schedule",
        mode: "weekly",
        meta,
        pickedIndex: meta.weekNo,
        totalInMonth: monthItems.length
      };
    }
    // 5. Hafta (hadis sayısını aşan ekstra hafta): ay bitene kadar her gün 1..N sırayla döner
    const rotIdx = meta.dayOffset % monthItems.length;
    const picked = monthItems[rotIdx];
    return {
      text: picked.hadithText,
      badge: `۞ ${meta.ownerMonthName} • ${meta.weekNo}. Hafta (Günlük Dönüşüm ${rotIdx + 1}/${monthItems.length}) ۞`,
      source: "schedule",
      mode: "daily_rotate",
      meta,
      pickedIndex: rotIdx + 1,
      totalInMonth: monthItems.length
    };
  }

  return {
    text: String(currentHadithText || "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ").trim(),
    badge: "۞ Haftalık Hadis-i Şerif ۞",
    source: "manual",
    mode: "manual",
    meta,
    pickedIndex: 0,
    totalInMonth: 0
  };
}

function getEffectiveHadithText() {
  return resolveActiveHadithForDate(getTodayISO()).text;
}

function isHadithImageValue(val) {
  return String(val || "").trim().startsWith("img:data:image/");
}

function getHadithImageSrc(val) {
  return isHadithImageValue(val) ? String(val).trim().slice(4) : "";
}

function dataUrlToBlob(dataUrl) {
  const parts = String(dataUrl || "").split(",");
  if (parts.length < 2) return null;
  const mimeM = parts[0].match(/:(.*?);/);
  const mime = mimeM ? mimeM[1] : "image/png";
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

async function copyActiveHadithAction() {
  const txt = (getEffectiveHadithText() || "").trim();
  if (!txt) return;
  if (isHadithImageValue(txt)) {
    const src = getHadithImageSrc(txt);
    const blob = dataUrlToBlob(src);
    if (blob && navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([new window.ClipboardItem({ [blob.type]: blob })]);
        showToast("🖼️ Hadis-i Şerif görseli kopyalandı");
        return;
      } catch (_) {}
    }
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Haftalik_Hadis_i_Serif.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast("⬇️ Hadis görseli indirildi");
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(txt);
    showToast("📋 Hadis-i Şerif kopyalandı");
  } catch (_) {
    showToast("Kopyalama desteklenmiyor");
  }
}

async function shareActiveHadithWaAction() {
  const txt = (getEffectiveHadithText() || "").trim();
  if (!txt) return;
  if (isHadithImageValue(txt)) {
    const blob = dataUrlToBlob(getHadithImageSrc(txt));
    if (blob) {
      const file = new File([blob], "Haftalik_Hadis_i_Serif.png", { type: "image/png" });
      try {
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "Jhenaidah Farukiye • Haftalık Hadis-i Şerif",
            files: [file]
          });
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Haftalik_Hadis_i_Serif.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast("🖼️ Hadis görseli indirildi — WhatsApp'tan paylaşabilirsiniz.");
    }
    return;
  }
  const msg = `*Jhenaidah Farukiye*\n*۞ Haftalık Hadis-i Şerif ۞*\n\n${txt}`;
  openWhatsAppWithMessage(msg, "");
}

function setHadithDisplayText(rawText, badgeOverride = null) {
  const resolved = resolveActiveHadithForDate(getTodayISO());
  const txt = String(rawText || resolved.text || "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ").trim();
  const badgeText = badgeOverride !== null ? badgeOverride : resolved.badge;
  const isImg = isHadithImageValue(txt);

  const baseLen = isImg ? 0 : txt
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/\s+/g, " ")
    .trim().length;
  const sizeCls = baseLen > 155
    ? "hadith-len-xl"
    : (baseLen > 95 ? "hadith-len-lg" : (baseLen > 45 ? "hadith-len-md" : ""));

  ["daimiHadithText"].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.classList.remove("hadith-len-md", "hadith-len-lg", "hadith-len-xl");
    if (isImg) {
      el.innerHTML = `<img src="${escHtml(getHadithImageSrc(txt))}" alt="Haftalık Hadis-i Şerif" class="hadith-img-render" />`;
    } else {
      el.textContent = txt;
      if (sizeCls) el.classList.add(sizeCls);
    }
  });

  ["daimiHadisBadge"].forEach(id => {
    const el = $(id);
    if (el) el.textContent = badgeText;
  });
}

function setHeaderDateText(isoStr) {
  const txt = formatTurkishDate(isoStr);
  if (turkishDateDisplay) turkishDateDisplay.textContent = txt;
  const subDt = $("subpageDateDisplay");
  if (subDt) subDt.textContent = txt;
}

const pageHome = $("pageHome");
const pageGunlukGroups = $("pageGunlukGroups");
const pageGunlukDetail = $("pageGunlukDetail");
const pageTalebeGroups = $("pageTalebeGroups");
const pageTalebeDetail = $("pageTalebeDetail");
const pageRaporGroups = $("pageRaporGroups");
const pageRaporStudents = $("pageRaporStudents");
const pageRaporDetail = $("pageRaporDetail");
const pageDashboard = $("pageDashboard");
const pageHazirlik = $("pageHazirlik");
const pageHadis = $("pageHadis");
const pageNamaz = $("pageNamaz");
const pageYoneticiAuth = $("pageYoneticiAuth");
const pageYoneticiPanel = $("pageYoneticiPanel");
const pageSettings = $("pageSettings");

const ALL_PAGES = [
  pageHome, pageGunlukGroups, pageGunlukDetail,
  pageTalebeGroups, pageTalebeDetail,
  pageRaporGroups, pageRaporStudents, pageRaporDetail,
  pageDashboard, pageHazirlik, pageHadis, pageNamaz,
  pageYoneticiAuth, pageYoneticiPanel, pageSettings
];

const datePicker = $("datePicker");
const raporMonthInput = $("raporMonthInput");
const dashMonthInput = $("dashMonthInput");
const dashGroupFilter = $("dashGroupFilter");
const namazDateInput = $("namazDateInput");
const namazGroupFilter = $("namazGroupFilter");
const holidayGroupSelect = $("holidayGroupSelect");
const hazirlikDateInput = $("hazirlikDateInput");

raporMonthInput.value = selectedRaporMonth;
dashMonthInput.value = selectedRaporMonth;
namazDateInput.value = currentDate;
hazirlikDateInput.value = currentDate;

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getNowTimeHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function parseISO(isoStr) {
  const p = isoStr.split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

function formatTurkishDate(isoStr) {
  const dt = parseISO(isoStr);
  return `${DAYS_TR[dt.getDay()]} ${dt.getDate()} ${MONTHS_TR[dt.getMonth()]} ${dt.getFullYear()}`;
}

function toBengaliDigits(num) {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

function formatBengaliMonthYear(ym) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS_BN[(m || 1) - 1]} ${toBengaliDigits(y || new Date().getFullYear())}`;
}

const BENGALI_NAME_DICT = {
  muhammad: "মুহাম্মদ", mohammad: "মোহাম্মদ", mohammed: "মোহাম্মদ", muhammod: "মুহাম্মদ", mohammod: "মোহাম্মদ",
  ahmad: "আহমদ", ahmed: "আহমেদ", abdullah: "আব্দুল্লাহ", abdul: "আব্দুল", abdur: "আব্দুর", abdus: "আব্দুস",
  rahman: "রহমান", rahim: "রহিম", karim: "করিম", kareem: "করিম", rahima: "রহিমা", karima: "করিমা",
  fatima: "ফাতিমা", fatema: "ফাতেমা", fatma: "ফাতমা", ayesha: "আয়েশা", aisha: "আয়েশা", aysha: "আয়েশা",
  khadija: "খাদিজা", khadijah: "খাদিজা", hasan: "হাসান", hassan: "হাসান", hossain: "হোসেন", hussain: "হুসাইন",
  husain: "হুসাইন", hosen: "হোসেন", ali: "আলী", omar: "ওমর", umar: "ওমর", usman: "উসমান", othman: "ওসমান",
  osman: "ওসমান", ibrahim: "ইব্রাহিম", ismail: "ইসমাইল", yusuf: "ইউসুফ", musa: "মুসা", isa: "ঈসা", essa: "ঈসা",
  sulaiman: "সুলাইমান", suleiman: "সুলাইমান", solaiman: "সোলাইমান", dawud: "দাউদ", daud: "দাউদ",
  zakaria: "জাকারিয়া", zakariya: "জাকারিয়া", yahya: "ইয়াহিয়া", amin: "আমিন", ameen: "আমিন", aminul: "আমিনুল",
  islam: "ইসলাম", islamul: "ইসলামুল", haque: "হক", haq: "হক", huq: "হক", khan: "খান", khatun: "খাতুন",
  begum: "বেগম", siddique: "সিদ্দিক", siddiq: "সিদ্দিক", siddiqui: "সিদ্দিকী", akhtar: "আখতার", akter: "আক্তার",
  jahan: "জাহান", nur: "নূর", noor: "নূর", nurul: "নুরুল", hafiz: "হাফিজ", hafez: "হাফেজ",
  ahmet: "আহমেত", mehmet: "মেহমেত", mustafa: "মুস্তফা", ayse: "আয়শে", emine: "এমিনে", huseyin: "হুসেইন", hussein: "হুসেইন"
};

function transliterateLatinToBengali(input) {
  if (!input || typeof input !== "string") return "";
  if (/[\u0980-\u09FF]/.test(input)) return input;
  const digitMap = { 0:"০",1:"১",2:"২",3:"৩",4:"৪",5:"৫",6:"৬",7:"৭",8:"৮",9:"৯" };
  const C = { kh:"খ",gh:"ঘ",chh:"ছ",ch:"চ",jh:"ঝ",th:"থ",dh:"ধ",ph:"ফ",bh:"ভ",sh:"শ",ss:"ষ",ng:"ঙ",ny:"ঞ",k:"ক",g:"গ",j:"জ",z:"জ",t:"ত",d:"দ",n:"ন",p:"প",f:"ফ",b:"ব",v:"ভ",m:"ম",y:"য",r:"র",l:"ল",s:"স",h:"হ",q:"ক",x:"ক্স",w:"ও" };
  const VI = { aa:"আ",a:"আ",ee:"ঈ",ii:"ঈ",i:"ই",oo:"ঊ",uu:"ঊ",u:"উ",ai:"ঐ",e:"এ",au:"ঔ",ou:"ঔ",o:"ও" };
  const VK = { aa:"া",a:"",ee:"ী",ii:"ী",i:"ি",oo:"ূ",uu:"ূ",u:"ু",ai:"ৈ",e:"ে",au:"ৌ",ou:"ৌ",o:"ো" };

  function translitWord(w) {
    const lower = w.toLowerCase();
    if (BENGALI_NAME_DICT[lower]) return BENGALI_NAME_DICT[lower];
    let out = "", i = 0;
    while (i < lower.length) {
      let matched = false;
      for (let len = 3; len >= 1; len--) {
        const s = lower.substr(i, len);
        if (C[s]) {
          out += C[s]; i += len; matched = true;
          for (let vlen = 2; vlen >= 1; vlen--) {
            const vs = lower.substr(i, vlen);
            if (VK[vs] !== undefined) { out += VK[vs]; i += vlen; break; }
          }
          break;
        }
      }
      if (!matched) {
        for (let vlen = 2; vlen >= 1; vlen--) {
          const vs = lower.substr(i, vlen);
          if (VI[vs]) { out += VI[vs]; i += vlen; matched = true; break; }
        }
      }
      if (!matched) { out += w[i]; i++; }
    }
    return out;
  }
  return input.split(/(\s+)/).map(part => {
    if (/^\s+$/.test(part)) return part;
    if (/[a-zA-Z]/.test(part)) return translitWord(part);
    return part.replace(/[0-9]/g, d => digitMap[d]);
  }).join("");
}

function normName(s) {
  return String(s || "").trim()
    .replace(/[İIı]/g, "i").toLowerCase()
    .replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/\s+/g, " ");
}

function escHtml(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// --- SUPABASE FAST CLIENT ---
const BASE_REST_URL = (() => {
  const clean = String(SUPABASE_URL).trim().replace(/\/+$/, "");
  return clean.endsWith("/rest/v1") ? clean : `${clean}/rest/v1`;
})();

const PUSH_FUNCTION_URL = (() => {
  const clean = String(SUPABASE_URL || "").trim().replace(/\/+$/, "");
  if (!clean) return "";
  const originRoot = clean.replace(/\/rest\/v1$/, "");
  return `${originRoot}/functions/v1/farukiye-push`;
})();

function isSupabaseConfigured() {
  const u = String(SUPABASE_URL || "").trim();
  const k = String(SUPABASE_ANON_KEY || "").trim();
  return Boolean(u && k && !u.startsWith("BURAYA_") && !u.startsWith("TEMPEL_") && !k.startsWith("BURAYA_") && !k.startsWith("TEMPEL_"));
}

async function sbFetch(path, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_REST_URL}${path}`, {
      cache: "no-store",
      ...options,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      signal: controller.signal
    });
    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (_) { data = { message: text.slice(0, 140) }; }
    }
    if (!res.ok) throw new Error((data && (data.message || data.error)) || `HTTP ${res.status}`);
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Bağlantı zaman aşımına uğradı.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function sbRpc(fnName, payload = {}, timeoutMs = 15000) {
  return sbFetch(`/rpc/${fnName}`, { method: "POST", body: JSON.stringify(payload) }, timeoutMs);
}

function getMonthRange(ym) {
  const [y, m] = ym.split("-").map(Number);
  return { start: `${ym}-01`, end: `${ym}-${String(new Date(y, m, 0).getDate()).padStart(2, "0")}` };
}

function normalizeDersMode(raw) {
  const m = String(raw || "YENI_SAYFA").trim().toUpperCase();
  if (m === "HAFIZ") return "HAFIZ";
  if (m === "HASLAMA") return "HASLAMA";
  return "YENI_SAYFA";
}

function normalizeHafizPages(val, fallback = 20) {
  const n = Number(val);
  if (n === 5 || n === 10 || n === 20) return n;
  return fallback;
}

function normalizeHaslamaPages(val, fallback = 20) {
  const n = Number(val);
  if (n === 10 || n === 20) return n;
  return fallback;
}

function isHaslamaHalf(mode, hPages) {
  return normalizeDersMode(mode) === "HASLAMA" && Number(hPages) === 10;
}

function snapSayfaForTarget(sayfa, targetPages) {
  const p = normalizeHafizPages(targetPages, 20);
  if (p >= 20) return 1;
  const s = Math.min(20, Math.max(1, Number(sayfa) || 1));
  return Math.floor((s - 1) / p) * p + 1;
}

function snapHaslamaSayfa(sayfa, targetPages) {
  const p = normalizeHaslamaPages(targetPages, 20);
  if (p >= 20) return 1;
  return Number(sayfa) >= 11 ? 11 : 1;
}

function formatHaslamaYari(sayfa) {
  return Number(sayfa) >= 11 ? "2. Yarı" : "1. Yarı";
}

function advanceHaslamaPosition(juz, sayfa, stepPages) {
  const step = normalizeHaslamaPages(stepPages, 20);
  const j = Math.min(30, Math.max(1, Number(juz) || 1));
  const s = snapHaslamaSayfa(sayfa, step);
  if (step === 10) {
    if (s < 11) return { juz: j, sayfa: 11, finishedTur: false };
    if (j < 30) return { juz: j + 1, sayfa: 1, finishedTur: false };
    return { juz: 30, sayfa: 11, finishedTur: true };
  }
  if (j < 30) return { juz: j + 1, sayfa: 1, finishedTur: false };
  return { juz: 30, sayfa: 1, finishedTur: true };
}

function rewindHaslamaPosition(juz, sayfa, stepPages) {
  const step = normalizeHaslamaPages(stepPages, 20);
  const j = Math.min(30, Math.max(1, Number(juz) || 1));
  const s = snapHaslamaSayfa(sayfa, step);
  if (step === 10) {
    if (s >= 11) return { juz: j, sayfa: 1 };
    if (j > 1) return { juz: j - 1, sayfa: 11 };
    return { juz: 30, sayfa: 11 };
  }
  if (j > 1) return { juz: j - 1, sayfa: 1 };
  return { juz: 30, sayfa: 1 };
}

function formatHaslamaPillBase(juz, sayfa, stepPages, tur) {
  if (Number(stepPages) === 10) {
    return `Cüz ${juz} (${formatHaslamaYari(sayfa)}) • Tur ${tur}`;
  }
  return `Cüz ${juz} • Tur ${tur}`;
}

function formatHaslamaNextTag(juz, sayfa, stepPages, statusKey) {
  const step = normalizeHaslamaPages(stepPages, 20);
  if (step === 10) {
    const s = snapHaslamaSayfa(sayfa, 10);
    if (statusKey === "Setor") {
      const nxt = advanceHaslamaPosition(juz, s, 10);
      if (nxt.finishedTur) return " • 🎉 Tur Bitti";
      return ` • Yarın: Cüz ${nxt.juz} (${formatHaslamaYari(nxt.sayfa)})`;
    }
    if (statusKey) return ` • Yarın: Cüz ${juz} (${formatHaslamaYari(s)})`;
    return "";
  }
  if (statusKey === "Setor") {
    return juz >= 30 ? " • 🎉 Tur Bitti" : ` • Yarın: Cüz ${juz + 1}`;
  }
  if (statusKey) return ` • Yarın: Cüz ${juz}`;
  return "";
}

function advanceHafizPosition(juz, sayfa, stepPages) {
  const step = normalizeHafizPages(stepPages, 20);
  const j = Math.min(30, Math.max(1, Number(juz) || 1));
  const s = Math.min(20, Math.max(1, Number(sayfa) || 1));
  const pos = ((j - 1) * 20 + (s - 1) + step) % 600;
  return { juz: Math.floor(pos / 20) + 1, sayfa: (pos % 20) + 1 };
}

function rewindHafizPosition(juz, sayfa, stepPages) {
  const step = normalizeHafizPages(stepPages, 20);
  const j = Math.min(30, Math.max(1, Number(juz) || 1));
  const s = Math.min(20, Math.max(1, Number(sayfa) || 1));
  const pos = (((j - 1) * 20 + (s - 1) - step) % 600 + 600) % 600;
  return { juz: Math.floor(pos / 20) + 1, sayfa: (pos % 20) + 1 };
}

function formatHafizRange(sayfa, stepPages) {
  const step = normalizeHafizPages(stepPages, 20);
  if (step >= 20) return "1 Cüz";
  const start = Math.min(20, Math.max(1, Number(sayfa) || 1));
  const end = Math.min(20, start + step - 1);
  return `Syf ${start}–${end}`;
}

function formatHafizPillBase(juz, sayfa, stepPages) {
  return `Cüz ${juz} • ${formatHafizRange(sayfa, stepPages)}`;
}

function formatHafizNextTag(juz, sayfa, stepPages, statusKey) {
  const step = normalizeHafizPages(stepPages, 20);
  if (statusKey === "Setor") {
    const nxt = advanceHafizPosition(juz, sayfa, step);
    if (step >= 20) return ` • Yarın: Cüz ${nxt.juz}`;
    if (nxt.juz === juz) return ` • Yarın: ${formatHafizRange(nxt.sayfa, step)}`;
    return ` • Yarın: Cüz ${nxt.juz} (${formatHafizRange(nxt.sayfa, step)})`;
  }
  if (statusKey) {
    if (step >= 20) return ` • Yarın: Cüz ${juz}`;
    return ` • Yarın: ${formatHafizRange(sayfa, step)}`;
  }
  return "";
}

function normalizeStudentRow(s, fallbackGroup = "Agus He") {
  const mode = normalizeDersMode(s.ders_mode || s.dersMode);
  const hPages = mode === "HAFIZ"
    ? normalizeHafizPages(s.hafiz_pages ?? s.hafizPages, 5)
    : (mode === "HASLAMA" ? normalizeHaslamaPages(s.hafiz_pages ?? s.hafizPages, 20) : 20);
  const syf = mode === "HAFIZ"
    ? snapSayfaForTarget(s.sayfa ?? 1, hPages)
    : (mode === "HASLAMA" ? snapHaslamaSayfa(s.sayfa ?? 1, hPages) : 1);
  return {
    id: String(s.id).trim(),
    name: String(s.name || "").trim(),
    group: String(s.group_id || s.group || fallbackGroup).trim(),
    waPhone: String(s.wa_phone ?? s.waPhone ?? "").trim(),
    juz: Math.min(30, Math.max(1, Number(s.juz) || 1)),
    tur: Math.max(1, Number(s.tur) || 1),
    sayfa: syf,
    hafizPages: hPages,
    dersMode: mode,
    awaitingTurChoice: mode === "HAFIZ" ? false : Boolean(s.awaiting_tur_choice ?? s.awaitingTurChoice ?? false),
    photoUrl: String(s.photo_url ?? s.photoUrl ?? "").trim()
  };
}

function sortStudentsList(arr) {
  return arr.sort((a, b) => {
    const na = /^\d+$/.test(a.id) ? Number(a.id) : Number.MAX_SAFE_INTEGER;
    const nb = /^\d+$/.test(b.id) ? Number(b.id) : Number.MAX_SAFE_INTEGER;
    return (na - nb) || a.id.localeCompare(b.id);
  });
}

function normalizeLogRow(l) {
  const mode = normalizeDersMode(l.ders_mode || l.dersMode);
  const hPages = mode === "HAFIZ"
    ? normalizeHafizPages(l.hafiz_pages ?? l.hafizPages, 5)
    : (mode === "HASLAMA" ? normalizeHaslamaPages(l.hafiz_pages ?? l.hafizPages, 20) : 20);
  const syf = mode === "HAFIZ"
    ? Math.min(20, Math.max(1, Number(l.sayfa) || 1))
    : (mode === "HASLAMA" ? snapHaslamaSayfa(l.sayfa ?? 1, hPages) : 1);
  return {
    date: String(l.log_date || l.date || "").trim().slice(0, 10),
    group: String(l.group_id || l.group || "").trim(),
    studentId: String(l.student_id || l.studentId || "").trim(),
    studentName: String(l.student_name || l.studentName || "").trim(),
    status: String(l.status || "").trim(),
    juz: Math.min(30, Math.max(1, Number(l.juz) || 1)),
    tur: Math.max(1, Number(l.tur) || 1),
    sayfa: syf,
    hafizPages: hPages,
    dersMode: mode,
    turChoiceAction: (mode === "HAFIZ" && String(l.tur_choice_action ?? l.turChoiceAction ?? "").trim() !== "TOPLU_TAKRIR") ? "" : String(l.tur_choice_action ?? l.turChoiceAction ?? "").trim()
  };
}

function mergeLogsForMonth(ym, newMonthLogs) {
  const filtered = allLogs.filter(l => String(l.date || "").slice(0, 7) !== ym);
  allLogs = filtered.concat(newMonthLogs.map(normalizeLogRow));
  loadedMonthsSet.add(ym);
  rebuildIndexes();
}

async function ensureMonthLogsLoaded(ym, force = false) {
  if (!force && loadedMonthsSet.has(ym)) return;
  if (!isSupabaseConfigured()) return;
  const range = getMonthRange(ym);
  const [logRows, noteRows] = await Promise.all([
    sbFetch(`/attendance_logs?log_date=gte.${range.start}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status,juz,tur,sayfa,hafiz_pages,ders_mode,tur_choice_action&order=id.asc&limit=5000`)
      .catch(() => sbFetch(`/attendance_logs?log_date=gte.${range.start}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status,juz,tur,ders_mode,tur_choice_action&order=id.asc&limit=5000`)),
    sbFetch(`/exam_notes?log_date=gte.${range.start}&log_date=lte.${range.end}&select=log_date,group_id,note_text`).catch(() => [])
  ]);
  mergeLogsForMonth(ym, logRows || []);
  Object.keys(sinavNotes).forEach(k => { if (k.includes(`__${ym}-`)) delete sinavNotes[k]; });
  (noteRows || []).forEach(n => {
    const dt = String(n.log_date || "").slice(0, 10);
    const gid = String(n.group_id || "").trim();
    if (dt && gid && n.note_text) sinavNotes[`${gid}__${dt}`] = String(n.note_text).trim();
  });
}

function normalizeHazirlikEzberLogRow(l) {
  return {
    date: String(l.log_date || l.date || "").trim().slice(0, 10),
    groupId: String(l.group_id ?? l.groupId ?? "").trim(),
    studentId: String(l.student_id || l.studentId || "").trim(),
    studentName: String(l.student_name || l.studentName || "").trim(),
    status: String(l.status || "").trim()
  };
}

function rebuildHazirlikEzberIndexes() {
  _hzEzberLogByDateSid = new Map();
  _hzEzberLoggedDatesByStudent = new Map();
  for (let i = 0; i < allHazirlikEzberLogs.length; i++) {
    const l = allHazirlikEzberLogs[i];
    if (!l.studentId || !l.date) continue;
    _hzEzberLogByDateSid.set(`${l.date}__${l.studentId}`, l);
    let dSet = _hzEzberLoggedDatesByStudent.get(l.studentId);
    if (!dSet) { dSet = new Set(); _hzEzberLoggedDatesByStudent.set(l.studentId, dSet); }
    dSet.add(l.date);
  }
}

function mergeHazirlikEzberLogsForMonth(ym, newMonthLogs) {
  const filtered = allHazirlikEzberLogs.filter(l => String(l.date || "").slice(0, 7) !== ym);
  allHazirlikEzberLogs = filtered.concat((newMonthLogs || []).map(normalizeHazirlikEzberLogRow));
  loadedHzEzberMonthsSet.add(ym);
  rebuildHazirlikEzberIndexes();
}

async function ensureHazirlikEzberMonthLoaded(ym, force = false) {
  if (!force && loadedHzEzberMonthsSet.has(ym)) return;
  if (!isSupabaseConfigured()) return;
  const range = getMonthRange(ym);
  const rows = await sbFetch(`/hazirlik_ezber_logs?log_date=gte.${range.start}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status&order=id.asc&limit=5000`).catch(() => []);
  mergeHazirlikEzberLogsForMonth(ym, rows || []);
}

function buildHazirlikEzberEntriesForDate(dateStr) {
  const next = {};
  for (let i = 0; i < hazirlikStudents.length; i++) {
    const hs = hazirlikStudents[i];
    const ex = _hzEzberLogByDateSid.get(`${dateStr}__${hs.id}`);
    next[hs.id] = { status: ex ? ex.status : "" };
  }
  hazirlikEzberEntries = next;
}

function getHazirlikEffectiveGroupIdForStudent(hs) {
  const hzGroups = getHazirlikGroups();
  const gid = String(hs && hs.groupId ? hs.groupId : "").trim();
  if (gid) return gid;
  return (hzGroups[0] && hzGroups[0].id) ? hzGroups[0].id : "";
}

function getScheduleMatchForHazirlikStudentOnDate(hs, isoStr) {
  if (parseISO(isoStr).getDay() === 0) return { type: "PAZAR", note: "Pazar" };
  const studentGrp = getHazirlikEffectiveGroupIdForStudent(hs);
  for (let i = 0; i < holidays.length; i++) {
    const h = holidays[i];
    if (!h.start) continue;
    const end = h.end || h.start;
    if (isoStr >= h.start && isoStr <= end) {
      const tg = h.groupId || "ALL";
      if (tg === "ALL" || (studentGrp && tg === studentGrp)) {
        return { type: h.type || "TATIL", note: h.note || "" };
      }
    }
  }
  return null;
}

function getMissingDatesForHazirlikEzber(groupFilter, ym) {
  const todayISO = getTodayISO();
  if (ym !== todayISO.slice(0, 7)) return [];
  const list = getFilteredHazirlikStudents(groupFilter);
  if (!list.length) return [];

  const [y, m] = ym.split("-").map(Number);
  const maxDay = Math.min(new Date(y, m, 0).getDate(), Number(todayISO.slice(8, 10)));
  const loggedByDate = new Set();
  list.forEach(hs => {
    const dSet = _hzEzberLoggedDatesByStudent.get(hs.id);
    if (dSet) dSet.forEach(dt => loggedByDate.add(dt));
  });

  const missing = [];
  for (let d = 1; d <= maxDay; d++) {
    const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const allHoliday = list.every(hs => {
      const sc = getScheduleMatchForHazirlikStudentOnDate(hs, iso);
      return sc && (sc.type === "PAZAR" || sc.type === "TATIL");
    });
    if (!allHoliday && !loggedByDate.has(iso)) missing.push(iso);
  }
  return missing;
}

// Full server sync (8 lightweight parallel HTTP/2 requests: settings+design, groups, students, holidays, logs, exam_notes, hazirlik_students, hazirlik_ezber_logs)
async function fetchCoreBootData(dateStr) {
  if (!isSupabaseConfigured()) throw new Error("Supabase URL veya Anon Key ayarlanmamış.");
  const ym = dateStr.slice(0, 7);
  const range = getMonthRange(ym);
  const firstMon = (typeof getMondayISOForDate === "function") ? getMondayISOForDate(range.start) : range.start;
  const firstPrevSat = (typeof addDaysToISO === "function") ? addDaysToISO(firstMon, -2) : firstMon;
  const logStart = firstPrevSat < range.start ? firstPrevSat : range.start;

  const [settingsRows, groupRows, studentRows, holidayRows, logRows, examNoteRows, hzStudentRows, hzEzberLogRows, hadithSchedRows, notifLogRows, maneviPlanRows, maneviCfgRows] = await Promise.all([
    sbFetch("/app_settings?id=eq.main&select=hadith_text,app_pin,yonetici_pin,ui_theme,ui_corner,ui_anim")
      .catch(() => sbFetch("/app_settings?id=eq.main&select=hadith_text,app_pin,yonetici_pin").catch(() => [])),
    sbFetch("/groups?select=id,title,leader,flower,nevi&order=sort_order.asc,id.asc")
      .catch(() => sbFetch("/groups?select=id,title,leader,flower&order=sort_order.asc,id.asc")),
    sbFetch("/students?select=id,name,group_id,wa_phone,juz,tur,sayfa,hafiz_pages,ders_mode,awaiting_tur_choice,photo_url&order=id.asc")
      .catch(() => sbFetch("/students?select=id,name,group_id,wa_phone,juz,tur,sayfa,hafiz_pages,ders_mode,awaiting_tur_choice&order=id.asc"))
      .catch(() => sbFetch("/students?select=id,name,group_id,wa_phone,juz,tur,ders_mode,awaiting_tur_choice&order=id.asc")),
    sbFetch("/holidays?select=id,group_id,type,start_date,end_date,note&order=start_date.asc").catch(() => []),
    sbFetch(`/attendance_logs?log_date=gte.${logStart}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status,juz,tur,sayfa,hafiz_pages,ders_mode,tur_choice_action&order=id.asc&limit=5000`)
      .catch(() => sbFetch(`/attendance_logs?log_date=gte.${logStart}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status,juz,tur,ders_mode,tur_choice_action&order=id.asc&limit=5000`)),
    sbFetch(`/exam_notes?log_date=gte.${range.start}&log_date=lte.${range.end}&select=log_date,group_id,note_text`).catch(() => []),
    sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note,group_id,photo_url&order=id.asc")
      .catch(() => sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note,group_id&order=id.asc"))
      .catch(() => sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note&order=id.asc").catch(() => [])),
    sbFetch(`/hazirlik_ezber_logs?log_date=gte.${logStart}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status&order=id.asc&limit=5000`).catch(() => []),
    sbFetch("/hadith_schedules?select=id,month_ym,week_no,hadith_text&order=month_ym.asc,week_no.asc").catch(() => []),
    sbFetch("/notifications_log?notif_type=neq.weekly_miss_marker&select=id,notif_type,notif_date,severity,title,body,trend_text,meta,created_at&order=created_at.desc&limit=25").catch(() => []),
    sbFetch("/manevi_sohbet_plans?select=week_no,month_label,start_date,end_date,mevzu,hoca_name&order=start_date.asc,week_no.asc").catch(() => null),
    sbFetch("/manevi_program_config?id=eq.main&select=sali_hocas,burde_hocas,sali_offset,burde_offset,cuma_offset,overrides").catch(() => null)
  ]);

  const setRow = (settingsRows && settingsRows[0]) || null;
  if (setRow) {
    if (setRow.app_pin) APP_PIN = String(setRow.app_pin).trim();
    if (setRow.yonetici_pin) YONETICI_PIN = String(setRow.yonetici_pin).trim();
  }

  const mappedDesign = setRow ? {
    theme: String(setRow.ui_theme || currentDesign.theme || "iznik").trim(),
    corner: String(setRow.ui_corner || currentDesign.corner || "standart").trim(),
    anim: String(setRow.ui_anim || currentDesign.anim || "acik").trim()
  } : null;

  const mappedGroups = (groupRows || []).map((g, idx) => ({
    id: String(g.id).trim(),
    title: String(g.title || g.id).trim(),
    leader: String(g.leader || `Hoca ${idx + 1}`).trim(),
    flower: String(g.flower || EMOJI.flowers[idx % EMOJI.flowers.length]).trim(),
    nevi: normalizeGroupNevi(g.nevi)
  }));

  const defGrp = (mappedGroups[0] && mappedGroups[0].id) || "Agus He";
  const mappedStudents = sortStudentsList((studentRows || []).map(s => normalizeStudentRow(s, defGrp)));

  const mappedHolidays = (holidayRows || []).map(h => ({
    id: String(h.id).trim(),
    groupId: String(h.group_id || "ALL").trim() || "ALL",
    type: String(h.type || "TATIL").trim() || "TATIL",
    start: String(h.start_date || "").slice(0, 10),
    end: String(h.end_date || h.start_date || "").slice(0, 10),
    note: String(h.note || "").trim()
  }));

  const mappedExamNotes = {};
  (examNoteRows || []).forEach(n => {
    const dt = String(n.log_date || "").slice(0, 10);
    const gid = String(n.group_id || "").trim();
    if (dt && gid && n.note_text) mappedExamNotes[`${gid}__${dt}`] = String(n.note_text).trim();
  });

  lastSyncTimeStr = getNowTimeHHMM();
  lastSyncEpoch = Date.now();

  return {
    ok: true,
    ym,
    groups: mappedGroups,
    students: mappedStudents,
    holidays: mappedHolidays,
    logs: (logRows || []).map(normalizeLogRow),
    hazirlikStudents: (hzStudentRows || []).map(normalizeHazirlikStudentRow),
    hazirlikEzberLogs: (hzEzberLogRows || []).map(normalizeHazirlikEzberLogRow),
    examNotes: mappedExamNotes,
    hadithText: (setRow && setRow.hadith_text) || currentHadithText,
    hadithSchedules: (hadithSchedRows || []).map(h => ({
      id: String(h.id || "").trim(),
      monthYm: String(h.month_ym || h.monthYm || "").trim(),
      weekNo: Math.max(1, Number(h.week_no ?? h.weekNo) || 1),
      hadithText: String(h.hadith_text ?? h.hadithText ?? "").trim()
    })).filter(h => h.monthYm && h.hadithText),
    appPin: (setRow && setRow.app_pin) ? String(setRow.app_pin).trim() : APP_PIN,
    yoneticiPin: (setRow && setRow.yonetici_pin) ? String(setRow.yonetici_pin).trim() : YONETICI_PIN,
    maneviPlans: Array.isArray(maneviPlanRows) && maneviPlanRows.length ? maneviPlanRows : null,
    maneviConfig: (Array.isArray(maneviCfgRows) && maneviCfgRows[0]) ? maneviCfgRows[0] : null,
    notificationsLog: (notifLogRows || []).map(n => ({
      id: String(n.id || "").trim(),
      notifType: String(n.notif_type || n.notifType || "info").trim(),
      notifDate: String(n.notif_date || n.notifDate || "").slice(0, 10),
      severity: String(n.severity || "info").trim(),
      title: String(n.title || "").trim(),
      body: String(n.body || "").trim(),
      trendText: String(n.trend_text ?? n.trendText ?? "").trim(),
      meta: (n.meta && typeof n.meta === "object") ? n.meta : {},
      createdAt: String(n.created_at || n.createdAt || "")
    })).filter(n => n.id && n.title),
    design: mappedDesign
  };
}

function rebuildIndexes() {
  _groupById = new Map();
  _studentsByGroup = new Map();
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    _groupById.set(g.id, g);
    _studentsByGroup.set(g.id, []);
  }
  const fallbackGid = (groups[0] && groups[0].id) || "Agus He";
  for (let i = 0; i < students.length; i++) {
    const st = students[i];
    const gid = String(st.group || fallbackGid).trim();
    if (!_studentsByGroup.has(gid)) _studentsByGroup.set(gid, []);
    _studentsByGroup.get(gid).push(st);
  }

  _logByDateSid = new Map();
  _loggedDatesByStudent = new Map();
  _maxLogDateByStudent = new Map();
  _logsByStudentSorted = new Map();

  for (let i = 0; i < allLogs.length; i++) {
    const l = allLogs[i];
    const sid = l.studentId;
    const dt = l.date;
    if (!sid || !dt) continue;
    _logByDateSid.set(`${dt}__${sid}`, l);
    let dSet = _loggedDatesByStudent.get(sid);
    if (!dSet) { dSet = new Set(); _loggedDatesByStudent.set(sid, dSet); }
    dSet.add(dt);

    if (String(l.turChoiceAction || "").trim() !== "TOPLU_TAKRIR") {
      const prevMax = _maxLogDateByStudent.get(sid);
      if (!prevMax || dt > prevMax) _maxLogDateByStudent.set(sid, dt);
    }

    let sArr = _logsByStudentSorted.get(sid);
    if (!sArr) { sArr = []; _logsByStudentSorted.set(sid, sArr); }
    sArr.push(l);
  }
  _logsByStudentSorted.forEach(arr => arr.sort((a, b) => a.date.localeCompare(b.date)));
  _statsCache.clear();
  _missingCache.clear();
}

// Deferred non-blocking localStorage snapshot
function scheduleSaveBootSnapshot() {
  if (!currentPin) return;
  clearTimeout(scheduleSaveBootSnapshot._t);
  scheduleSaveBootSnapshot._t = setTimeout(() => {
    try {
      const todayYm = getTodayISO().slice(0, 7);
      const snap = {
        pin: String(currentPin),
        savedAt: Date.now(),
        ym: todayYm,
        groups,
        students,
        holidays,
        logs: allLogs.filter(l => l.date.slice(0, 7) === todayYm),
        hazirlikStudents,
        hazirlikEzberLogs: allHazirlikEzberLogs.filter(l => l.date.slice(0, 7) === todayYm),
        examNotes: sinavNotes,
        hadithText: currentHadithText,
        hadithSchedules,
        maneviPlans: maneviSohbetPlans,
        maneviConfig: maneviProgramConfig,
        appPin: APP_PIN,
        yoneticiPin: YONETICI_PIN,
        design: currentDesign
      };
      localStorage.setItem(STORAGE_KEYS.bootSnapshot, JSON.stringify(snap));
    } catch (_) {}
  }, 80);
}

function loadBootSnapshot(pin) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bootSnapshot);
    if (!raw) return null;
    const snap = JSON.parse(raw);
    if (!snap || (pin && String(snap.pin) !== String(pin))) return null;
    if ((Date.now() - Number(snap.savedAt || 0)) > 14 * 24 * 60 * 60 * 1000) return null;
    return snap;
  } catch (_) {
    return null;
  }
}

async function syncLatestLogsFromServer(forceFull = false) {
  if (!isSupabaseConfigured() || !currentPin || isSyncingNow || inFlightWrites > 0) return;
  if (!navigator.onLine) {
    if (forceFull) showToast("📡 İnternet bağlantısı yok (çevrimdışı mod)");
    updateOfflineSyncBanner();
    return;
  }
  if (getOfflineSyncQueue().length > 0) {
    await flushOfflineSyncQueue(!forceFull);
  }
  if (!forceFull && (Date.now() - lastSyncEpoch) < SYNC_COOLDOWN_MS) return;

  isSyncingNow = true;
  const syncBtn = $("syncHomeBtn");
  if (forceFull && syncBtn) syncBtn.classList.add("is-syncing");
  try {
    const targetDate = !pageGunlukDetail.classList.contains("hidden") ? currentDate : getTodayISO();
    const data = await fetchCoreBootData(targetDate);

    hasFetchedInitialData = true;
    const editingDetail = !pageGunlukDetail.classList.contains("hidden")
      || !pageTalebeDetail.classList.contains("hidden")
      || !pageYoneticiPanel.classList.contains("hidden")
      || (!pageHazirlik.classList.contains("hidden") && hazirlikActiveView === "takibat-detail" && selectedHazirlikSubjectKey === "ezber");
    applyServerPayload(data, currentDate, { skipDailyRebuild: editingDetail });

    if (!pageHome.classList.contains("hidden")) {
      renderMissingStudentsHome();
      renderMissingHazirlikEzberHome();
    }
    if (!pageGunlukGroups.classList.contains("hidden") || !pageTalebeGroups.classList.contains("hidden") || !pageRaporGroups.classList.contains("hidden")) {
      renderGroupSelectionPages();
    }
    if (forceFull && !pageYoneticiPanel.classList.contains("hidden")) {
      populateYoneticiPanelFields();
    }
    if (forceFull) showToast(`✅ Senkronize edildi (${lastSyncTimeStr})`);
  } catch (err) {
    if (forceFull) showToast("Senkronizasyon hatası: " + err.message);
  } finally {
    isSyncingNow = false;
    if (syncBtn) syncBtn.classList.remove("is-syncing");
  }
}

function openIslemlerSheet() {
  const sheet = $("islemlerSheetOverlay");
  if (!sheet) return;
  sheet.classList.remove("hidden");
  sheet.setAttribute("aria-hidden", "false");
  const strip = $("sheetSeasonStrip");
  if (strip) {
    const activeChip = strip.querySelector(".season-chip.active");
    if (activeChip && typeof activeChip.scrollIntoView === "function") {
      setTimeout(() => {
        try { activeChip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch (_) {}
      }, 60);
    }
  }
}

function closeIslemlerSheet() {
  const sheet = $("islemlerSheetOverlay");
  if (!sheet) return;
  sheet.classList.add("hidden");
  sheet.setAttribute("aria-hidden", "true");
}

function navigateTo(targetPage) {
  closeIslemlerSheet();
  closeNotifSheet();
  if (typeof closeManeviDetailSheet === "function") closeManeviDetailSheet();
  const subBanner = $("appSubpageBanner");
  if (subBanner) subBanner.classList.toggle("hidden", targetPage === pageHome);

  for (let i = 0; i < ALL_PAGES.length; i++) {
    const p = ALL_PAGES[i];
    if (p === targetPage) {
      p.classList.remove("hidden");
      p.classList.add("page-transition");
    } else {
      p.classList.add("hidden");
      p.classList.remove("page-transition");
    }
  }
  window.scrollTo(0, 0);
  if (typeof closeHocaDersSheet === "function") closeHocaDersSheet();
  if (targetPage === pageHome) {
    renderHomeDashboard();
    syncLatestLogsFromServer(false);
  }
  if (typeof onAppNavigateUpdateBackUi === "function") onAppNavigateUpdateBackUi(targetPage);
}

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add("hidden"), 2200);
}

function playAllahRaziOlsun() {
  blessingOverlay.classList.remove("hidden");
  clearTimeout(playAllahRaziOlsun._timer);
  playAllahRaziOlsun._timer = setTimeout(() => blessingOverlay.classList.add("hidden"), 800);
}

const THEME_BAR_COLORS = {
  iznik: "#0a2640",
  suleymaniye: "#042b24",
  bogaz: "#162436",
  kis: "#0c2b4b",
  yagmur: "#11323d",
  yaz: "#4e240b",
  gece: "#091326",
  seher: "#2e264d",
  deniz: "#073854",
  ayaz: "#103354",
  firtina: "#152230",
  yayla: "#103322",
  gunesli: "#0b3a63"
};

const SEASON_THEMES = [
  "kis",
  "yagmur",
  "yaz",
  "gece",
  "seher",
  "deniz",
  "ayaz",
  "firtina",
  "yayla",
  "gunesli"
];

function getSavedDeviceTheme() {
  try {
    const v = String(localStorage.getItem(STORAGE_KEYS.deviceTheme) || "varsayilan").trim();
    return SEASON_THEMES.includes(v) ? v : "varsayilan";
  } catch (_) {
    return "varsayilan";
  }
}

function getSavedDeviceAnim() {
  try {
    return localStorage.getItem(STORAGE_KEYS.deviceAnim) === "sabit" ? "sabit" : "acik";
  } catch (_) {
    return "acik";
  }
}

let localDeviceTheme = getSavedDeviceTheme();
let localDeviceAnim = getSavedDeviceAnim();
let _renderedSeasonFxKey = "";

function syncSeasonalAtmosphere(effectiveTheme) {
  const layer = $("seasonFxLayer");
  const isSeason = SEASON_THEMES.includes(effectiveTheme);
  document.body.setAttribute("data-season", isSeason ? effectiveTheme : "none");
  document.body.classList.toggle("no-season-anim", localDeviceAnim === "sabit");
  if (!layer) return;

  if (!isSeason || localDeviceAnim === "sabit" || document.body.classList.contains("no-anim")) {
    layer.classList.add("hidden");
    if (_renderedSeasonFxKey !== "off") {
      layer.innerHTML = "";
      _renderedSeasonFxKey = "off";
    }
    return;
  }

  layer.classList.remove("hidden");
  if (_renderedSeasonFxKey === effectiveTheme) return;
  _renderedSeasonFxKey = effectiveTheme;

  const pieces = [];
  if (effectiveTheme === "kis") {
    for (let i = 0; i < 14; i++) {
      const left = ((i * 7.3) + 3) % 97;
      const sz = 4 + (i % 4) * 2;
      const dur = 8 + (i % 5) * 2.1;
      const delay = -(i * 1.35);
      const op = (0.45 + (i % 4) * 0.14).toFixed(2);
      pieces.push(`<span class="sfx-item sfx-snow" style="left:${left.toFixed(1)}%;width:${sz}px;height:${sz}px;opacity:${op};animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "yagmur") {
    for (let i = 0; i < 14; i++) {
      const left = ((i * 7.1) + 4) % 98;
      const h = 16 + (i % 4) * 6;
      const dur = 1.15 + (i % 4) * 0.22;
      const delay = -(i * 0.27);
      pieces.push(`<span class="sfx-item sfx-rain" style="left:${left.toFixed(1)}%;height:${h}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "yaz") {
    pieces.push(`<div class="sfx-sun-glow"></div>`);
    for (let i = 0; i < 7; i++) {
      const left = ((i * 14.2) + 8) % 94;
      const dur = 11 + (i % 4) * 2.4;
      const delay = -(i * 2.1);
      pieces.push(`<span class="sfx-item sfx-leaf" style="left:${left.toFixed(1)}%;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "gece") {
    for (let i = 0; i < 14; i++) {
      const left = ((i * 7.4) + 5) % 95;
      const top = ((i * 11.7) + 4) % 58;
      const sz = 2 + (i % 3) * 1.3;
      const dur = 2.8 + (i % 4) * 1.1;
      const delay = -(i * 0.65);
      pieces.push(`<span class="sfx-item sfx-star" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "seher") {
    pieces.push(`<div class="sfx-dawn-glow"></div>`);
    for (let i = 0; i < 9; i++) {
      const left = ((i * 11.1) + 6) % 94;
      const sz = 5 + (i % 3) * 3;
      const dur = 10 + (i % 4) * 2.3;
      const delay = -(i * 1.6);
      pieces.push(`<span class="sfx-item sfx-mote" style="left:${left.toFixed(1)}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "deniz") {
    for (let i = 0; i < 10; i++) {
      const left = ((i * 9.8) + 5) % 95;
      const sz = 4 + (i % 4) * 2;
      const dur = 9 + (i % 4) * 2.2;
      const delay = -(i * 1.4);
      pieces.push(`<span class="sfx-item sfx-bubble" style="left:${left.toFixed(1)}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "ayaz") {
    for (let i = 0; i < 12; i++) {
      const left = ((i * 8.3) + 4) % 96;
      const dur = 9 + (i % 5) * 1.9;
      const delay = -(i * 1.25);
      const op = (0.5 + (i % 3) * 0.16).toFixed(2);
      pieces.push(`<span class="sfx-item sfx-ice-diamond" style="left:${left.toFixed(1)}%;opacity:${op};animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "firtina") {
    pieces.push(`<div class="sfx-storm-flash"></div>`);
    for (let i = 0; i < 16; i++) {
      const left = ((i * 6.4) + 3) % 98;
      const h = 20 + (i % 4) * 7;
      const dur = 0.82 + (i % 4) * 0.16;
      const delay = -(i * 0.21);
      pieces.push(`<span class="sfx-item sfx-storm-rain" style="left:${left.toFixed(1)}%;height:${h}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "yayla") {
    pieces.push(`<div class="sfx-mist-band" style="top:4vh;"></div>`);
    pieces.push(`<div class="sfx-mist-band" style="top:26vh;animation-delay:-5.2s;"></div>`);
    for (let i = 0; i < 8; i++) {
      const left = ((i * 12.2) + 7) % 94;
      const sz = 4 + (i % 3) * 2;
      const dur = 11 + (i % 3) * 2.5;
      const delay = -(i * 1.8);
      pieces.push(`<span class="sfx-item sfx-mote" style="left:${left.toFixed(1)}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  } else if (effectiveTheme === "gunesli") {
    pieces.push(`<div class="sfx-sun-glow"></div>`);
    for (let i = 0; i < 9; i++) {
      const left = ((i * 10.9) + 6) % 94;
      const sz = 5 + (i % 4) * 2.5;
      const dur = 9.5 + (i % 4) * 2.2;
      const delay = -(i * 1.5);
      pieces.push(`<span class="sfx-item sfx-mote" style="left:${left.toFixed(1)}%;width:${sz}px;height:${sz}px;animation-duration:${dur}s;animation-delay:${delay}s;"></span>`);
    }
  }
  layer.innerHTML = pieces.join("");
}

function updatePersonalThemeUiControls() {
  document.querySelectorAll("[data-device-theme]").forEach(btn => {
    const k = btn.getAttribute("data-device-theme");
    btn.classList.toggle("active", k === localDeviceTheme);
  });
  if ($("setDeviceAnimSelect")) $("setDeviceAnimSelect").value = localDeviceAnim;
  if ($("sheetSeasonAnimBtn")) {
    $("sheetSeasonAnimBtn").textContent = localDeviceAnim === "sabit" ? "🖼️ Sabit 3D" : "✨ Hareketli";
  }
}

function loadInitialDesignPreview() {
  // Hanya pratinjau cepat sebelum data server masuk; sumber kebenaran 100% dari Supabase (+ override lokal HP bila dipilih)
  const snap = loadBootSnapshot("");
  if (snap && snap.design) applyDesign(snap.design);
  else applyDesign(currentDesign);
}

function applyDesign(cfg) {
  if (!cfg) return;
  const nextCfg = {
    theme: String(cfg.theme || "iznik").trim(),
    corner: String(cfg.corner || "standart").trim(),
    anim: String(cfg.anim || "acik").trim()
  };
  currentDesign = nextCfg;

  const effectiveTheme = SEASON_THEMES.includes(localDeviceTheme) ? localDeviceTheme : nextCfg.theme;
  document.body.setAttribute("data-theme", effectiveTheme);
  document.body.setAttribute("data-corner", nextCfg.corner);
  document.body.classList.toggle("no-anim", nextCfg.anim === "kapali");

  if ($("setThemeSelect")) $("setThemeSelect").value = nextCfg.theme;
  if ($("setCornerSelect")) $("setCornerSelect").value = nextCfg.corner;
  if ($("setAnimSelect")) $("setAnimSelect").value = nextCfg.anim;

  const metaTh = $("metaThemeColor");
  if (metaTh) metaTh.setAttribute("content", THEME_BAR_COLORS[effectiveTheme] || "#0a2640");

  updatePersonalThemeUiControls();
  syncSeasonalAtmosphere(effectiveTheme);
}

function setLocalDeviceTheme(themeKey, silent = false) {
  localDeviceTheme = SEASON_THEMES.includes(themeKey) ? themeKey : "varsayilan";
  try { localStorage.setItem(STORAGE_KEYS.deviceTheme, localDeviceTheme); } catch (_) {}
  applyDesign(currentDesign);
  if (!silent) {
    const labels = {
      varsayilan: "🕌 Klasik medrese teması aktif",
      kis: "❄️ Kış / Kar teması bu telefonda aktif edildi",
      yagmur: "🌧️ Yağmur teması bu telefonda aktif edildi",
      yaz: "🍂 Yaz & Çınar teması bu telefonda aktif edildi",
      gece: "🌙 Gece / Kandil teması bu telefonda aktif edildi",
      seher: "🌅 Seher / Şafak teması bu telefonda aktif edildi",
      deniz: "🌊 Boğaz / Deniz teması bu telefonda aktif edildi",
      ayaz: "🧊 Ayaz / Buz Kristali teması bu telefonda aktif edildi",
      firtina: "⛈️ Fırtına & Şimşek teması bu telefonda aktif edildi",
      yayla: "🌫️ Sisli Yayla / Çam teması bu telefonda aktif edildi",
      gunesli: "☀️ Güneşli Yaz teması bu telefonda aktif edildi"
    };
    showToast(labels[localDeviceTheme] || labels.varsayilan);
  }
}

function setLocalDeviceAnim(mode) {
  localDeviceAnim = mode === "sabit" ? "sabit" : "acik";
  try { localStorage.setItem(STORAGE_KEYS.deviceAnim, localDeviceAnim); } catch (_) {}
  applyDesign(currentDesign);
  showToast(localDeviceAnim === "sabit" ? "🖼️ Sabit 3D modu (pil tasarrufu) aktif" : "✨ Mevsim hareketleri açıldı");
}

async function saveCurrentDesignChoice() {
  const nextCfg = {
    theme: $("setThemeSelect") ? $("setThemeSelect").value : "iznik",
    corner: $("setCornerSelect").value,
    anim: $("setAnimSelect").value
  };
  applyDesign(nextCfg);
  if (!isSupabaseConfigured()) {
    showToast("⚠️ Supabase ayarlanmamış.");
    return;
  }
  inFlightWrites++;
  try {
    try {
      const res = await sbRpc("save_ui_settings", {
        p_theme: nextCfg.theme,
        p_corner: nextCfg.corner,
        p_anim: nextCfg.anim
      });
      if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
    } catch (_) {
      await sbFetch("/app_settings?on_conflict=id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([{
          id: "main",
          ui_theme: nextCfg.theme,
          ui_corner: nextCfg.corner,
          ui_anim: nextCfg.anim,
          updated_at: new Date().toISOString()
        }])
      });
    }
    scheduleSaveBootSnapshot();
    showToast("✅ Ayarlar sunucuya kaydedildi (tüm cihazlara uygulandı)");
  } catch (err) {
    showToast("⚠️ Ayar sunucuya kaydedilemedi: " + err.message);
  } finally {
    inFlightWrites--;
  }
}

if ($("setThemeSelect")) {
  $("setThemeSelect").addEventListener("change", () => {
    if (localDeviceTheme !== "varsayilan") {
      localDeviceTheme = "varsayilan";
      try { localStorage.setItem(STORAGE_KEYS.deviceTheme, "varsayilan"); } catch (_) {}
    }
    void saveCurrentDesignChoice();
  });
}
$("setCornerSelect").addEventListener("change", saveCurrentDesignChoice);
$("setAnimSelect").addEventListener("change", saveCurrentDesignChoice);

function getScheduleMatchForStudentOnDate(student, isoStr) {
  if (parseISO(isoStr).getDay() === 0) return { type: "PAZAR", note: "Pazar" };
  for (let i = 0; i < holidays.length; i++) {
    const h = holidays[i];
    if (!h.start) continue;
    const end = h.end || h.start;
    if (isoStr >= h.start && isoStr <= end) {
      const tg = h.groupId || "ALL";
      if (tg === "ALL" || tg === student.group) return { type: h.type || "TATIL", note: h.note || "" };
    }
  }
  return null;
}

function isHolidayISO(isoStr) {
  if (parseISO(isoStr).getDay() === 0) return true;
  return holidays.some(h => h.start && isoStr >= h.start && isoStr <= (h.end || h.start) && (h.groupId || "ALL") === "ALL");
}

function syncGroups() {
  if (!groups.length) groups = DEFAULT_GROUPS.map(g => ({ ...g }));
  const ids = new Set(groups.map(g => g.id));
  students.forEach((st, i) => {
    const gid = String(st.group || groups[0].id).trim();
    st.group = gid;
    if (!ids.has(gid)) {
      ids.add(gid);
      groups.push({ id: gid, title: gid, leader: `Hoca ${groups.length + 1}`, flower: EMOJI.flowers[(groups.length + i) % EMOJI.flowers.length] });
    }
  });

  const prevDash = dashGroupFilter.value;
  const prevNamaz = namazGroupFilter.value;
  let dashHtml = `<option value="ALL">Tüm Gruplar</option>`;
  let namazHtml = `<option value="ALL">Tüm Gruplar</option>`;
  let holHtml = `<option value="ALL">Tüm Gruplar</option>`;

  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const eid = escHtml(g.id);
    const isHz = normalizeGroupNevi(g.nevi) === "HAZIRLIK";
    if (!isHz) {
      dashHtml += `<option value="${eid}">${escHtml(g.flower || "🌸")} ${escHtml(g.title)} (${escHtml(g.leader || "-")})</option>`;
      namazHtml += `<option value="${eid}">${escHtml(g.flower || "🌸")} ${escHtml(g.title)}</option>`;
    }
    holHtml += `<option value="${eid}">${escHtml(g.title)}${isHz ? " [Hazırlık]" : ""} • ${escHtml(g.leader || "-")}</option>`;
  }

  namazHtml += `<option value="HAZIRLIK">🌱 Hazırlık</option>`;
  namazHtml += `<option value="EXTRA">🕌 Grupsuz / Diğer</option>`;

  dashGroupFilter.innerHTML = dashHtml;
  namazGroupFilter.innerHTML = namazHtml;
  holidayGroupSelect.innerHTML = holHtml;

  if (ids.has(prevDash)) dashGroupFilter.value = prevDash;
  if (ids.has(prevNamaz) || prevNamaz === "HAZIRLIK" || prevNamaz === "EXTRA") namazGroupFilter.value = prevNamaz;
  rebuildIndexes();
}

function getGroupObj(gid) { return _groupById.get(gid) || groups[0]; }
function getGroupFlower(gid) {
  const g = getGroupObj(gid);
  return (g && g.flower) ? g.flower : EMOJI.flowers[0];
}
function getStudentsByGroup(gid) { return _studentsByGroup.get(gid) || []; }

function applyServerPayload(data, targetDate, opts = {}) {
  if (!data || typeof data !== "object") return;
  if (data.appPin) APP_PIN = String(data.appPin);
  if (data.yoneticiPin) YONETICI_PIN = String(data.yoneticiPin);

  if (Array.isArray(data.groups) && data.groups.length) {
    groups = data.groups.map((g, idx) => ({
      id: String(g.id || `Grup ${idx + 1}`).trim(),
      title: String(g.title || g.id || `Grup ${idx + 1}`).trim(),
      leader: String(g.leader || `Hoca ${idx + 1}`).trim(),
      flower: String(g.flower || EMOJI.flowers[idx % EMOJI.flowers.length]).trim(),
      nevi: normalizeGroupNevi(g.nevi)
    }));
  }

  if (Array.isArray(data.students)) {
    const defGrp = (groups[0] && groups[0].id) || "Agus He";
    students = sortStudentsList(data.students.map(s => normalizeStudentRow(s, defGrp)));
  }

  if (Array.isArray(data.holidays)) holidays = data.holidays;
  if (Array.isArray(data.logs)) mergeLogsForMonth(data.ym || targetDate.slice(0, 7), data.logs);
  if (Array.isArray(data.hazirlikStudents)) {
    hazirlikStudents = data.hazirlikStudents.map(normalizeHazirlikStudentRow);
  }
  if (Array.isArray(data.hazirlikEzberLogs)) {
    mergeHazirlikEzberLogsForMonth(data.ym || targetDate.slice(0, 7), data.hazirlikEzberLogs);
  }
  if (Array.isArray(data.monthlyHistory)) monthlyHistory = data.monthlyHistory;
  if (data.examNotes && typeof data.examNotes === "object") {
    const ymKey = data.ym || targetDate.slice(0, 7);
    Object.keys(sinavNotes).forEach(k => {
      if (k.endsWith(`__${ymKey}`) || k.includes(`__${ymKey}-`)) delete sinavNotes[k];
    });
    Object.assign(sinavNotes, data.examNotes);
  }
  if (data.design) applyDesign(data.design);

  if (Array.isArray(data.hadithSchedules)) {
    hadithSchedules = data.hadithSchedules.map(h => ({
      id: String(h.id || `hs_${h.monthYm || h.month_ym}_w${h.weekNo || h.week_no}`).trim(),
      monthYm: String(h.monthYm ?? h.month_ym ?? "").trim(),
      weekNo: Math.max(1, Number(h.weekNo ?? h.week_no) || 1),
      hadithText: String(h.hadithText ?? h.hadith_text ?? "").trim()
    })).filter(h => h.monthYm && h.hadithText);
  }
  if (Array.isArray(data.notificationsLog)) {
    notificationsLog = data.notificationsLog.map(n => ({
      id: String(n.id || "").trim(),
      notifType: String(n.notifType || n.notif_type || "info").trim(),
      notifDate: String(n.notifDate || n.notif_date || "").slice(0, 10),
      severity: String(n.severity || "info").trim(),
      title: String(n.title || "").trim(),
      body: String(n.body || "").trim(),
      trendText: String(n.trendText ?? n.trend_text ?? "").trim(),
      meta: (n.meta && typeof n.meta === "object") ? n.meta : {},
      createdAt: String(n.createdAt || n.created_at || "")
    })).filter(n => n.id && n.title && n.notifType !== "weekly_miss_marker");
  }
  if (data.hadithText) {
    currentHadithText = data.hadithText;
  }
  if (Array.isArray(data.maneviPlans) && data.maneviPlans.length) {
    applyIncomingManeviPlans(data.maneviPlans);
  }
  if (data.maneviConfig && typeof data.maneviConfig === "object") {
    applyIncomingManeviConfig(data.maneviConfig);
  }
  setHadithDisplayText(getEffectiveHadithText());
  updateHomeNotifBadge();
  if (typeof renderHomeDersQuickCard === "function") renderHomeDersQuickCard();

  syncGroups();
  if (typeof renderHomeManeviCard === "function") renderHomeManeviCard();
  if (!opts.skipDailyRebuild) {
    buildDailyEntriesForDate(targetDate);
    buildHazirlikEzberEntriesForDate(currentEzberDate);
  }
  if (!opts.skipSnapshot) scheduleSaveBootSnapshot();
}

function applySavePayload(data, dateStr, records, groupId) {
  if (Array.isArray(data.students)) {
    const defGrp = (groups[0] && groups[0].id) || "Agus He";
    students = sortStudentsList(data.students.map(s => normalizeStudentRow(s, defGrp)));
  }
  if (Array.isArray(data.monthLogs)) {
    mergeLogsForMonth(data.ym || dateStr.slice(0, 7), data.monthLogs);
  } else if (records && records.length && dateStr) {
    const updatedMap = new Map();
    records.forEach(r => {
      const sid = String(r.id).trim();
      const mode = normalizeDersMode(r.dersMode);
      const hPages = mode === "HAFIZ"
        ? normalizeHafizPages(r.hafizPages, 5)
        : (mode === "HASLAMA" ? normalizeHaslamaPages(r.hafizPages, 20) : 20);
      const syf = mode === "HAFIZ"
        ? Math.min(20, Math.max(1, Number(r.sayfa) || 1))
        : (mode === "HASLAMA" ? snapHaslamaSayfa(r.sayfa, hPages) : 1);
      updatedMap.set(`${dateStr}__${sid}`, {
        date: dateStr,
        group: groupId,
        studentId: sid,
        studentName: r.name,
        status: r.status,
        juz: Math.min(30, Math.max(1, Number(r.juz) || 1)),
        tur: Math.max(1, Number(r.tur) || 1),
        sayfa: syf,
        hafizPages: hPages,
        dersMode: mode,
        turChoiceAction: (mode === "HAFIZ" && r.turChoice !== "TOPLU_TAKRIR") ? "" : (r.turChoice || "")
      });
    });
    const nextLogs = allLogs.filter(l => !updatedMap.has(`${l.date}__${l.studentId}`));
    updatedMap.forEach(v => nextLogs.push(v));
    allLogs = nextLogs;
  }

  lastSyncTimeStr = getNowTimeHHMM();
  lastSyncEpoch = Date.now();
  syncGroups();
  buildDailyEntriesForDate(dateStr);
  scheduleSaveBootSnapshot();
}

// Local optimistic updater for 0ms perceived save latency
function applyOptimisticAttendance(dateStr, records, groupId) {
  const updatedMap = new Map();
  records.forEach(r => {
    const sid = String(r.id).trim();
    const mode = normalizeDersMode(r.dersMode);
    const hPages = mode === "HAFIZ"
      ? normalizeHafizPages(r.hafizPages, 5)
      : (mode === "HASLAMA" ? normalizeHaslamaPages(r.hafizPages, 20) : 20);
    const syf = mode === "HAFIZ"
      ? Math.min(20, Math.max(1, Number(r.sayfa) || 1))
      : (mode === "HASLAMA" ? snapHaslamaSayfa(r.sayfa, hPages) : 1);

    updatedMap.set(`${dateStr}__${sid}`, {
      date: dateStr,
      group: groupId,
      studentId: sid,
      studentName: r.name,
      status: r.status,
      juz: r.juz,
      tur: r.tur,
      sayfa: syf,
      hafizPages: hPages,
      dersMode: mode,
      turChoiceAction: (mode === "HAFIZ" && r.turChoice !== "TOPLU_TAKRIR") ? "" : (r.turChoice || "")
    });

    const maxDt = _maxLogDateByStudent.get(sid) || "";
    if (!maxDt || dateStr >= maxDt) {
      const st = students.find(s => s.id === sid);
      if (st) {
        if (r.turChoice === "TOPLU_TAKRIR") {
          // Toplu Takrir günü: cüz/tur/sayfa ilerlemez, Pazartesi kaldığı yerden devam eder
        } else if (mode === "HAFIZ") {
          if (r.status === "Setor") {
            const nxt = advanceHafizPosition(r.juz, syf, hPages);
            st.juz = nxt.juz; st.sayfa = nxt.sayfa;
          } else {
            st.juz = r.juz; st.sayfa = syf;
          }
          st.hafizPages = hPages;
          st.dersMode = "HAFIZ";
          st.awaitingTurChoice = false;
        } else if ((r.turChoice || "").startsWith("POSTPONE")) {
          st.juz = 30; st.tur = r.tur; st.sayfa = isHaslamaHalf(mode, hPages) ? 11 : 1; st.hafizPages = hPages; st.dersMode = mode; st.awaitingTurChoice = true;
        } else if (mode === "HASLAMA" && hPages === 10) {
          if (r.status === "Setor") {
            const nxt = advanceHaslamaPosition(r.juz, syf, 10);
            st.juz = nxt.juz; st.sayfa = nxt.sayfa; st.tur = r.tur; st.hafizPages = 10; st.dersMode = "HASLAMA";
            st.awaitingTurChoice = Boolean(nxt.finishedTur);
          } else {
            st.juz = r.juz; st.sayfa = syf; st.tur = r.tur; st.hafizPages = 10; st.dersMode = "HASLAMA"; st.awaitingTurChoice = false;
          }
        } else if (r.status === "Setor") {
          if (r.juz < 30) {
            st.juz = r.juz + 1; st.tur = r.tur; st.sayfa = 1; st.hafizPages = 20; st.dersMode = mode; st.awaitingTurChoice = false;
          } else {
            st.juz = 30; st.tur = r.tur; st.sayfa = 1; st.hafizPages = 20; st.dersMode = mode; st.awaitingTurChoice = true;
          }
        } else {
          st.juz = r.juz; st.tur = r.tur; st.sayfa = 1; st.hafizPages = 20; st.dersMode = mode; st.awaitingTurChoice = false;
        }
      }
    }
  });

  const nextLogs = allLogs.filter(l => !updatedMap.has(`${l.date}__${l.studentId}`));
  updatedMap.forEach(v => nextLogs.push(v));
  allLogs = nextLogs;
  rebuildIndexes();
  buildDailyEntriesForDate(dateStr);
}

function applyOptimisticStudentRealign(editedStudents) {
  const ymCur = getTodayISO().slice(0, 7);
  editedStudents.forEach(st => {
    if (!st._realignLogs) return;
    const stLogs = (_logsByStudentSorted.get(st.id) || [])
      .filter(l => l.date.slice(0, 7) === ymCur)
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date));
    let afterJ = st.juz;
    let afterT = st.tur;
    const modeVal = normalizeDersMode(st.dersMode);
    const hPages = modeVal === "HAFIZ"
      ? normalizeHafizPages(st.hafizPages, 5)
      : (modeVal === "HASLAMA" ? normalizeHaslamaPages(st.hafizPages, 20) : 20);
    let afterS = modeVal === "HAFIZ"
      ? snapSayfaForTarget(st.sayfa, hPages)
      : (modeVal === "HASLAMA" ? snapHaslamaSayfa(st.sayfa, hPages) : 1);

    for (let i = 0; i < stLogs.length; i++) {
      const lg = stLogs[i];
      if (String(lg.turChoiceAction || "").trim() === "TOPLU_TAKRIR") {
        lg.juz = afterJ; lg.tur = afterT; lg.sayfa = afterS; lg.hafizPages = hPages; lg.dersMode = modeVal;
        continue;
      }
      if (modeVal === "HAFIZ") {
        if (lg.status === "Setor") {
          const prev = rewindHafizPosition(afterJ, afterS, hPages);
          lg.juz = prev.juz; lg.sayfa = prev.sayfa;
        } else {
          lg.juz = afterJ; lg.sayfa = afterS;
        }
        lg.hafizPages = hPages;
        lg.dersMode = "HAFIZ";
        lg.turChoiceAction = "";
        afterJ = lg.juz;
        afterS = lg.sayfa;
      } else if (modeVal === "HASLAMA" && hPages === 10) {
        if (lg.status === "Setor") {
          const prev = rewindHaslamaPosition(afterJ, afterS, 10);
          lg.juz = prev.juz; lg.sayfa = prev.sayfa; lg.tur = afterT;
        } else {
          lg.juz = afterJ; lg.sayfa = afterS; lg.tur = afterT;
        }
        lg.hafizPages = 10;
        lg.dersMode = "HASLAMA";
        afterJ = lg.juz;
        afterS = lg.sayfa;
        afterT = lg.tur;
      } else {
        if (lg.status === "Setor") {
          if (afterJ > 1) { lg.juz = afterJ - 1; lg.tur = afterT; }
          else if (modeVal === "HASLAMA") { lg.juz = 30; lg.tur = afterT; }
          else if (afterT > 1) { lg.juz = 30; lg.tur = afterT - 1; }
          else { lg.juz = 1; lg.tur = 1; }
        } else {
          lg.juz = afterJ; lg.tur = afterT;
        }
        lg.sayfa = 1;
        lg.hafizPages = 20;
        lg.dersMode = modeVal;
        afterJ = lg.juz;
        afterT = lg.tur;
      }
    }
  });
  rebuildIndexes();
  buildDailyEntriesForDate(currentDate);
}

function parseTurChoiceTag(tag, fallbackTur) {
  const raw = String(tag || "").trim();
  if (!raw) return { kind: "", baseTur: fallbackTur };
  const parts = raw.split(":");
  const parsedBase = Number(parts[1]);
  return { kind: parts[0] || "", baseTur: parsedBase >= 1 ? parsedBase : fallbackTur };
}

function computeBackfillJuzTur(anchor, statusKey) {
  const aJuz = Math.min(30, Math.max(1, Number(anchor.juz) || 1));
  const aTur = Math.max(1, Number(anchor.tur) || 1);
  const aMode = normalizeDersMode(anchor.dersMode);
  if (aMode === "HAFIZ") {
    const aPages = normalizeHafizPages(anchor.hafizPages, 5);
    const aSayfa = Math.min(20, Math.max(1, Number(anchor.sayfa) || 1));
    if (statusKey === "Setor") {
      const prev = rewindHafizPosition(aJuz, aSayfa, aPages);
      return { juz: prev.juz, tur: aTur, sayfa: prev.sayfa, hafizPages: aPages, dersMode: "HAFIZ" };
    }
    return { juz: aJuz, tur: aTur, sayfa: aSayfa, hafizPages: aPages, dersMode: "HAFIZ" };
  }
  if (aMode === "HASLAMA" && Number(anchor.hafizPages) === 10) {
    const aSayfa = snapHaslamaSayfa(anchor.sayfa, 10);
    if (statusKey === "Setor") {
      const prev = rewindHaslamaPosition(aJuz, aSayfa, 10);
      return { juz: prev.juz, tur: aTur, sayfa: prev.sayfa, hafizPages: 10, dersMode: "HASLAMA" };
    }
    return { juz: aJuz, tur: aTur, sayfa: aSayfa, hafizPages: 10, dersMode: "HASLAMA" };
  }
  if (statusKey === "Setor") {
    if (aJuz > 1) return { juz: aJuz - 1, tur: aTur, sayfa: 1, hafizPages: 20, dersMode: aMode };
    if (aMode === "HASLAMA") return { juz: 30, tur: aTur, sayfa: 1, hafizPages: 20, dersMode: aMode };
    if (aTur > 1) return { juz: 30, tur: aTur - 1, sayfa: 1, hafizPages: 20, dersMode: aMode };
    return { juz: 1, tur: 1, sayfa: 1, hafizPages: 20, dersMode: aMode };
  }
  return { juz: aJuz, tur: aTur, sayfa: 1, hafizPages: 20, dersMode: aMode };
}

function computeStudentExpectedStateOnDate(st, dateStr) {
  const sid = st.id;
  const stMode = normalizeDersMode(st.dersMode);
  const stJuz = st.juz;
  const stTur = st.tur;
  const stPages = stMode === "HAFIZ"
    ? normalizeHafizPages(st.hafizPages, 5)
    : (stMode === "HASLAMA" ? normalizeHaslamaPages(st.hafizPages, 20) : 20);
  const stSayfa = stMode === "HAFIZ"
    ? snapSayfaForTarget(st.sayfa, stPages)
    : (stMode === "HASLAMA" ? snapHaslamaSayfa(st.sayfa, stPages) : 1);

  // Sadece normal ders kayıtlarını dikkate al; TOPLU_TAKRIR günleri cüz/tur ilerlemesini asla etkilemez!
  const normalLogs = (_logsByStudentSorted.get(sid) || [])
    .filter(l => String(l.turChoiceAction || "").trim() !== "TOPLU_TAKRIR");

  let prevLog = null, nextLog = null;
  for (let i = 0; i < normalLogs.length; i++) {
    const l = normalLogs[i];
    if (l.date < dateStr) prevLog = l;
    else if (l.date > dateStr) { nextLog = l; break; }
  }

  if (prevLog) {
    const pMode = normalizeDersMode(prevLog.dersMode || stMode);
    if (pMode === "HAFIZ") {
      const pPages = normalizeHafizPages(prevLog.hafizPages || stPages, stPages);
      const pSayfa = Math.min(20, Math.max(1, Number(prevLog.sayfa) || 1));
      const pos = prevLog.status === "Setor"
        ? advanceHafizPosition(prevLog.juz || 1, pSayfa, pPages)
        : { juz: prevLog.juz || 1, sayfa: pSayfa };
      return { juz: pos.juz, tur: stTur, sayfa: pos.sayfa, hafizPages: pPages, dersMode: "HAFIZ", needsTurChoice: false, baseTur: stTur, backfillAnchor: null };
    }
    if (pMode === "HASLAMA" && Number(prevLog.hafizPages) === 10) {
      const pJuz = prevLog.juz || 1;
      const pTur = prevLog.tur || 1;
      const pSayfa = snapHaslamaSayfa(prevLog.sayfa, 10);
      const wasPostpone = String(prevLog.turChoiceAction || "").startsWith("POSTPONE");
      if (wasPostpone) {
        return { juz: 30, tur: pTur, sayfa: 11, hafizPages: 10, dersMode: "HASLAMA", needsTurChoice: true, baseTur: pTur, backfillAnchor: null };
      }
      if (prevLog.status === "Setor") {
        const nxt = advanceHaslamaPosition(pJuz, pSayfa, 10);
        return { juz: nxt.juz, tur: pTur, sayfa: nxt.sayfa, hafizPages: 10, dersMode: "HASLAMA", needsTurChoice: Boolean(nxt.finishedTur), baseTur: pTur, backfillAnchor: null };
      }
      return { juz: pJuz, tur: pTur, sayfa: pSayfa, hafizPages: 10, dersMode: "HASLAMA", needsTurChoice: false, baseTur: pTur, backfillAnchor: null };
    }
    const pJuz = prevLog.juz || 1;
    const pTur = prevLog.tur || 1;
    const promptChoice = (prevLog.status === "Setor" && pJuz >= 30) || String(prevLog.turChoiceAction || "").startsWith("POSTPONE");
    const nextJuz = (prevLog.status === "Setor" && pJuz < 30) ? (pJuz + 1) : pJuz;
    return { juz: promptChoice ? 30 : nextJuz, tur: pTur, sayfa: 1, hafizPages: 20, dersMode: pMode, needsTurChoice: promptChoice, baseTur: pTur, backfillAnchor: null };
  }

  if (nextLog) {
    const nMode = normalizeDersMode(nextLog.dersMode || stMode);
    const nPages = nMode === "HAFIZ"
      ? normalizeHafizPages(nextLog.hafizPages || stPages, stPages)
      : (nMode === "HASLAMA" ? normalizeHaslamaPages(nextLog.hafizPages ?? stPages, 20) : 20);
    const nSayfa = nMode === "HAFIZ"
      ? Math.min(20, Math.max(1, Number(nextLog.sayfa) || stSayfa))
      : (nMode === "HASLAMA" ? snapHaslamaSayfa(nextLog.sayfa ?? stSayfa, nPages) : 1);
    const anchor = { juz: nextLog.juz || stJuz, tur: nextLog.tur || stTur, sayfa: nSayfa, hafizPages: nPages, dersMode: nMode };
    return { juz: anchor.juz, tur: anchor.tur, sayfa: anchor.sayfa, hafizPages: anchor.hafizPages, dersMode: anchor.dersMode, needsTurChoice: false, baseTur: anchor.tur, backfillAnchor: anchor };
  }

  const maxLogDt = _maxLogDateByStudent.get(sid) || "";
  const shouldPromptChoice = stMode !== "HAFIZ" && Boolean(st.awaitingTurChoice) && (!maxLogDt || dateStr > maxLogDt);
  return { juz: shouldPromptChoice ? 30 : stJuz, tur: stTur, sayfa: stSayfa, hafizPages: stPages, dersMode: stMode, needsTurChoice: shouldPromptChoice, baseTur: stTur, backfillAnchor: null };
}

function buildDailyEntriesForDate(dateStr) {
  const next = {};
  for (let s = 0; s < students.length; s++) {
    const st = students[s];
    const sid = st.id;
    const stMode = normalizeDersMode(st.dersMode);
    const stJuz = st.juz;
    const stTur = st.tur;
    const stPages = stMode === "HAFIZ"
      ? normalizeHafizPages(st.hafizPages, 5)
      : (stMode === "HASLAMA" ? normalizeHaslamaPages(st.hafizPages, 20) : 20);
    const stSayfa = stMode === "HAFIZ"
      ? snapSayfaForTarget(st.sayfa, stPages)
      : (stMode === "HASLAMA" ? snapHaslamaSayfa(st.sayfa, stPages) : 1);
    const existingLog = _logByDateSid.get(`${dateStr}__${sid}`);

    if (existingLog) {
      const isTakrirLog = String(existingLog.turChoiceAction || "").trim() === "TOPLU_TAKRIR";
      if (isTakrirLog) {
        // Toplu Takrir gününde Sıradaki Hedef her zaman o tarihin gerçek tarihsel hedefidir (Pazartesi sonrası kaymaz!)
        const expected = computeStudentExpectedStateOnDate(st, dateStr);
        next[sid] = {
          status: existingLog.status || "",
          juz: expected.juz,
          tur: expected.tur,
          sayfa: expected.sayfa,
          hafizPages: expected.hafizPages,
          dersMode: expected.dersMode,
          needsTurChoice: false,
          baseTur: expected.tur,
          turChoice: "TOPLU_TAKRIR",
          showYeniSubmenu: false,
          showHaslamaSubmenu: false,
          backfillAnchor: null
        };
        continue;
      }

      const logMode = normalizeDersMode(existingLog.dersMode || stMode);
      const logTur = existingLog.tur || stTur;
      const logPages = logMode === "HAFIZ"
        ? normalizeHafizPages(existingLog.hafizPages || stPages, stPages)
        : (logMode === "HASLAMA" ? normalizeHaslamaPages(existingLog.hafizPages ?? stPages, 20) : 20);
      const logSayfa = logMode === "HAFIZ"
        ? Math.min(20, Math.max(1, Number(existingLog.sayfa) || stSayfa))
        : (logMode === "HASLAMA" ? snapHaslamaSayfa(existingLog.sayfa ?? stSayfa, logPages) : 1);
      const parsed = logMode === "HAFIZ" ? { kind: "", baseTur: logTur } : parseTurChoiceTag(existingLog.turChoiceAction, logTur);
      next[sid] = {
        status: existingLog.status || "",
        juz: existingLog.juz || stJuz,
        tur: logTur,
        sayfa: logSayfa,
        hafizPages: logPages,
        dersMode: logMode,
        needsTurChoice: Boolean(parsed.kind),
        baseTur: parsed.baseTur,
        turChoice: logMode === "HAFIZ" ? "" : (existingLog.turChoiceAction || ""),
        showYeniSubmenu: false,
        showHaslamaSubmenu: false,
        backfillAnchor: null
      };
      continue;
    }

    const expected = computeStudentExpectedStateOnDate(st, dateStr);
    next[sid] = {
      status: "",
      juz: expected.juz,
      tur: expected.tur,
      sayfa: expected.sayfa,
      hafizPages: expected.hafizPages,
      dersMode: expected.dersMode,
      needsTurChoice: expected.needsTurChoice,
      baseTur: expected.baseTur,
      turChoice: "",
      showYeniSubmenu: false,
      showHaslamaSubmenu: false,
      backfillAnchor: expected.backfillAnchor
    };
  }
  dailyEntries = next;
}

// Instant date switch if month is already cached in memory!
async function loadData(dateStr, forceServer = false) {
  currentDate = dateStr;
  datePicker.value = currentDate;
  setHeaderDateText(currentDate);

  const targetMonth = currentDate.slice(0, 7);
  if (!forceServer && hasFetchedInitialData) {
    if (!loadedMonthsSet.has(targetMonth)) {
      await ensureMonthLogsLoaded(targetMonth, false);
    }
    buildDailyEntriesForDate(currentDate);
    return;
  }

  const data = await fetchCoreBootData(currentDate);
  hasFetchedInitialData = true;
  applyServerPayload(data, currentDate);
}

async function loadHistoryIfNeeded(force = false) {
  if (historyLoaded && !force) return true;
  if (!isSupabaseConfigured()) return false;
  try {
    const rows = await sbFetch("/monthly_history?select=month_ym,group_id,student_id,student_name,verdi,vermedi,hususi,rate&order=month_ym.desc&limit=5000");
    monthlyHistory = (rows || []).map(r => ({
      month: String(r.month_ym || "").trim(),
      group: String(r.group_id || "").trim(),
      studentId: String(r.student_id || "").trim(),
      studentName: String(r.student_name || "").trim(),
      verdi: Number(r.verdi) || 0,
      vermedi: Number(r.vermedi) || 0,
      hususi: Number(r.hususi) || 0,
      rate: Number(r.rate) || 0
    }));
    _statsCache.clear();
    historyLoaded = true;
    return true;
  } catch (err) {
    showToast("Geçmiş veri hatası: " + err.message);
    return false;
  }
}

function getMissingDatesForGroup(groupId, ym) {
  const cacheKey = `${groupId}__${ym}__${allLogs.length}__${holidays.length}`;
  if (_missingCache.has(cacheKey)) return _missingCache.get(cacheKey);

  const todayISO = getTodayISO();
  if (ym !== todayISO.slice(0, 7)) {
    _missingCache.set(cacheKey, []);
    return [];
  }

  const [y, m] = ym.split("-").map(Number);
  const maxDay = Math.min(new Date(y, m, 0).getDate(), Number(todayISO.slice(8, 10)));
  const grpStudents = getStudentsByGroup(groupId);
  if (!grpStudents.length) { _missingCache.set(cacheKey, []); return []; }

  const loggedByDate = new Set();
  grpStudents.forEach(s => {
    const dSet = _loggedDatesByStudent.get(s.id);
    if (dSet) dSet.forEach(dt => loggedByDate.add(dt));
  });

  const missing = [];
  for (let d = 1; d <= maxDay; d++) {
    const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if (!isHolidayISO(iso) && !loggedByDate.has(iso)) missing.push(iso);
  }
  _missingCache.set(cacheKey, missing);
  return missing;
}

// Fast event-delegated Home Missing Students box + Weekly Mading PDF Generator
const DAYS_TR_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
let _pdfLibsPromise = null;
let _lastGeneratedPdfBlob = null;
let _lastGeneratedPdfName = "";
let _lastGeneratedImageBlobs = [];
let _lastGeneratedImageBaseName = "";

function getCurrentWeekContext() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dow = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() + (dow === 0 ? -6 : 1 - dow));

  const saturday = new Date(monday);
  saturday.setDate(monday.getDate() + 5);

  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const days = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    if (d > today) break;
    days.push({ iso: toISO(d), shortDay: DAYS_TR_SHORT[d.getDay()] });
  }

  const mStr = `${monday.getDate()} ${MONTHS_TR[monday.getMonth()]}`;
  const sStr = `${saturday.getDate()} ${MONTHS_TR[saturday.getMonth()]} ${saturday.getFullYear()}`;
  const rangeText = `${mStr} – ${sStr}`;

  return {
    mondayISO: toISO(monday),
    saturdayISO: toISO(saturday),
    todayISO: toISO(today),
    rangeText,
    days
  };
}

function getWeeklyVermediList() {
  const week = getCurrentWeekContext();
  const map = new Map();

  for (let i = 0; i < week.days.length; i++) {
    const dayObj = week.days[i];
    if (isHolidayISO(dayObj.iso)) continue;

    for (let s = 0; s < students.length; s++) {
      const st = students[s];
      const sched = getScheduleMatchForStudentOnDate(st, dayObj.iso);
      if (sched && (sched.type === "PAZAR" || sched.type === "TATIL" || sched.type === "KONTROL_3AY")) continue;

      const log = _logByDateSid.get(`${dayObj.iso}__${st.id}`);
      // Sadece "Vermedi" (Tidak Setor) olarak kaydedilenler sayılır
      if (log && log.status === "Tidak Setor") {
        const cur = map.get(st.id) || { student: st, count: 0, missedDays: [] };
        cur.count++;
        cur.missedDays.push(dayObj.shortDay);
        map.set(st.id, cur);
      }
    }
  }

  const list = Array.from(map.values());
  list.sort((a, b) => (b.count - a.count) || a.student.name.localeCompare(b.student.name, "tr"));
  return { week, list };
}

function getMissLevelClass(count) {
  if (count >= 4) return "lvl-4";
  if (count === 3) return "lvl-3";
  if (count === 2) return "lvl-2";
  return "lvl-1";
}

function getPdfBadgeStyle(count) {
  if (count >= 4) {
    return "background:#ff0000;color:#ffffff;border:2px solid #ffffff;box-shadow:0 0 0 3px rgba(255,0,0,0.38),0 4px 12px rgba(255,0,0,0.62);";
  }
  if (count === 3) {
    return "background:#b91c1c;color:#ffffff;border:1.5px solid #7f1d1d;box-shadow:0 2px 5px rgba(185,28,28,0.3);";
  }
  if (count === 2) {
    return "background:#ea580c;color:#ffffff;border:1.5px solid #c2410c;box-shadow:0 2px 5px rgba(234,88,12,0.26);";
  }
  return "background:#f59e0b;color:#ffffff;border:1.5px solid #d97706;box-shadow:0 2px 4px rgba(245,158,11,0.24);";
}

function getTurkishGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return "Hayırlı Sabahlar, Hocam!";
  if (h >= 11 && h < 17) return "Hayırlı Günler, Hocam!";
  if (h >= 17 && h < 22) return "Hayırlı Akşamlar, Hocam!";
  return "Hayırlı Geceler, Hocam!";
}

function getCurrentNamazVakitHint() {
  const h = new Date().getHours();
  if (h >= 4 && h < 12) return "Sabah • 5 Vakit Takip";
  if (h >= 12 && h < 15) return "Öğle • 5 Vakit Takip";
  if (h >= 15 && h < 18) return "İkindi • 5 Vakit Takip";
  if (h >= 18 && h < 20) return "Akşam • 5 Vakit Takip";
  return "Yatsı • 5 Vakit Takip";
}

function computeTodayHafizlikSummary(todayStr) {
  let eligible = 0, verdi = 0, vermedi = 0, pending = 0, excused = 0;
  const missingList = [];
  for (let i = 0; i < students.length; i++) {
    const st = students[i];
    const sched = getScheduleMatchForStudentOnDate(st, todayStr);
    if (sched && (sched.type === "PAZAR" || sched.type === "TATIL" || sched.type === "KONTROL_3AY")) continue;
    eligible++;
    const log = _logByDateSid.get(`${todayStr}__${st.id}`);
    if (!log) {
      pending++;
      missingList.push({ student: st, isPending: true, icon: "⏳" });
    } else if (log.status === "Setor") {
      verdi++;
    } else if (log.status === "Tidak Setor") {
      vermedi++;
      missingList.push({ student: st, isPending: false, icon: "❌" });
    } else {
      excused++;
    }
  }
  const activeTarget = Math.max(0, eligible - excused);
  const pct = eligible === 0 ? 100 : (activeTarget > 0 ? Math.round((verdi / activeTarget) * 100) : 100);
  return { eligible, activeTarget, verdi, vermedi, pending, excused, pct, missingList };
}

function computeTodayHazirlikEzberSummary(todayStr) {
  let eligible = 0, verdi = 0, vermedi = 0, pending = 0, excused = 0;
  const missingList = [];
  for (let i = 0; i < hazirlikStudents.length; i++) {
    const hs = hazirlikStudents[i];
    const sched = getScheduleMatchForHazirlikStudentOnDate(hs, todayStr);
    if (sched && (sched.type === "PAZAR" || sched.type === "TATIL" || sched.type === "KONTROL_3AY")) continue;
    eligible++;
    const log = _hzEzberLogByDateSid.get(`${todayStr}__${hs.id}`);
    if (!log) {
      pending++;
      missingList.push({ student: hs, isPending: true, icon: "⏳" });
    } else if (log.status === "Setor") {
      verdi++;
    } else if (log.status === "Tidak Setor") {
      vermedi++;
      missingList.push({ student: hs, isPending: false, icon: "❌" });
    } else {
      excused++;
    }
  }
  const activeTarget = Math.max(0, eligible - excused);
  const pct = eligible === 0 ? (hazirlikStudents.length ? 100 : 0) : (activeTarget > 0 ? Math.round((verdi / activeTarget) * 100) : 100);
  return { eligible, activeTarget, verdi, vermedi, pending, excused, pct, missingList };
}

function getWeeklyHazirlikEzberVermediList() {
  const week = getCurrentWeekContext();
  const map = new Map();

  for (let i = 0; i < week.days.length; i++) {
    const dayObj = week.days[i];
    if (isHolidayISO(dayObj.iso)) continue;

    for (let s = 0; s < hazirlikStudents.length; s++) {
      const hs = hazirlikStudents[s];
      const sched = getScheduleMatchForHazirlikStudentOnDate(hs, dayObj.iso);
      if (sched && (sched.type === "PAZAR" || sched.type === "TATIL" || sched.type === "KONTROL_3AY")) continue;

      const log = _hzEzberLogByDateSid.get(`${dayObj.iso}__${hs.id}`);
      if (log && log.status === "Tidak Setor") {
        const grpLabel = getHazirlikEffectiveGroupIdForStudent(hs) || "Hazırlık";
        const cur = map.get(hs.id) || {
          student: { id: hs.id, name: hs.name, group: grpLabel },
          rawStudent: hs,
          count: 0,
          missedDays: []
        };
        cur.count++;
        cur.missedDays.push(dayObj.shortDay);
        map.set(hs.id, cur);
      }
    }
  }

  const list = Array.from(map.values());
  list.sort((a, b) => (b.count - a.count) || a.student.name.localeCompare(b.student.name, "tr"));
  return { week, list };
}

function setProgressRingValue(ringId, pct) {
  const el = $(ringId);
  if (!el) return;
  const circ = 119.38;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  el.style.strokeDashoffset = String(circ * (1 - clamped / 100));
}

function renderHomeDashboard() {
  const todayStr = getTodayISO();
  const isPazar = parseISO(todayStr).getDay() === 0;
  const isAllHol = isHolidayISO(todayStr);

  // 0) Ensure Hadith auto-scale matches active weekly/daily rotated hadith & update bell badge
  setHadithDisplayText(getEffectiveHadithText());
  updateHomeNotifBadge();

  // 1) Greeting & sync meta
  if ($("homeGreetingTitle")) $("homeGreetingTitle").textContent = getTurkishGreeting();
  if ($("homeSyncMeta")) {
    $("homeSyncMeta").textContent = lastSyncTimeStr
      ? `Jhenaidah Farukiye • v.ist73 • Son senkron: ${lastSyncTimeStr}`
      : "Jhenaidah Farukiye • v.ist73";
  }

  // 2) Live Progress Rings & Bento Subtitles
  const hafSum = computeTodayHafizlikSummary(todayStr);
  const hzSum = computeTodayHazirlikEzberSummary(todayStr);

  if ($("progHafPct")) {
    $("progHafPct").textContent = hafSum.eligible === 0
      ? (isPazar ? "Pazar" : "Tatil")
      : `%${hafSum.pct}`;
  }
  if ($("progHafSub")) {
    $("progHafSub").textContent = hafSum.eligible === 0
      ? (isAllHol ? "Resmi Tatil / İzin" : "Aktif ders yok")
      : `${hafSum.verdi}/${hafSum.activeTarget} Verdi`;
  }
  setProgressRingValue("progHafRing", hafSum.pct);

  if ($("progHzPct")) {
    $("progHzPct").textContent = !hazirlikStudents.length
      ? "—"
      : (hzSum.eligible === 0 ? (isPazar ? "Pazar" : "Tatil") : `%${hzSum.pct}`);
  }
  if ($("progHzSub")) {
    $("progHzSub").textContent = !hazirlikStudents.length
      ? "Talebe eklenmedi"
      : (hzSum.eligible === 0 ? "Tatil / İzin" : `${hzSum.verdi}/${hzSum.activeTarget} Verdi`);
  }
  setProgressRingValue("progHzRing", hzSum.pct);

  if ($("bentoHafSub")) {
    if (hafSum.eligible === 0) {
      $("bentoHafSub").textContent = isPazar ? "Pazar günü • Dinlenme" : "Bugün tatil / izinli";
    } else if (hafSum.missingList.length === 0) {
      $("bentoHafSub").textContent = `🌟 Tümü tamamlandı (${hafSum.verdi}/${hafSum.activeTarget} Verdi)`;
    } else {
      $("bentoHafSub").textContent = `${hafSum.verdi}/${hafSum.activeTarget} Verdi • ${hafSum.missingList.length} Bekleyen`;
    }
  }
  if ($("bentoHzSub")) {
    if (!hazirlikStudents.length) {
      $("bentoHzSub").textContent = "Talebe ekleyin";
    } else if (hzSum.eligible === 0) {
      $("bentoHzSub").textContent = isPazar ? "Pazar günü" : "Tatil / İzin";
    } else {
      $("bentoHzSub").textContent = `${hzSum.verdi}/${hzSum.activeTarget} Verdi`;
    }
  }
  if ($("bentoNamazSub")) {
    $("bentoNamazSub").textContent = getCurrentNamazVakitHint();
  }

  // 3) Akıllı Takip Hub (Bugün / Bu Hafta + Hafızlık / Hazırlık)
  const isWeekly = currentHomeFilter === "buhafta";
  if ($("filterBtnBugun")) $("filterBtnBugun").classList.toggle("active", !isWeekly);
  if ($("filterBtnBuHafta")) $("filterBtnBuHafta").classList.toggle("active", isWeekly);
  if ($("hubSegHafizlik")) $("hubSegHafizlik").classList.toggle("active", currentHubSection === "hafizlik");
  if ($("hubSegHazirlik")) $("hubSegHazirlik").classList.toggle("active", currentHubSection === "hazirlik");

  const hafWeekly = isWeekly ? getWeeklyVermediList() : null;
  const hzWeekly = isWeekly ? getWeeklyHazirlikEzberVermediList() : null;

  const hafCount = isWeekly ? hafWeekly.list.length : hafSum.missingList.length;
  const hzCount = isWeekly ? hzWeekly.list.length : hzSum.missingList.length;
  if ($("hubCountHaf")) $("hubCountHaf").textContent = String(hafCount);
  if ($("hubCountHz")) $("hubCountHz").textContent = String(hzCount);

  const pdfBtn = $("hubPdfBtn");
  const activeWeeklyCount = currentHubSection === "hafizlik" ? hafCount : hzCount;
  if (pdfBtn) {
    pdfBtn.classList.toggle("hidden", !isWeekly);
  }

  const box = $("hubListContainer");
  if (!box) return;

  const COLLAPSE_LIMIT = 8;

  if (currentHubSection === "hafizlik") {
    if (!isWeekly) {
      const list = hafSum.missingList;
      if (!list.length) {
        box.innerHTML = `<div class="hub-success-bar">🌟 Harika! Bugün tüm Hafızlık talebeleri dersini verdi (veya izinli).</div>`;
        return;
      }
      const visible = homeHubExpanded ? list : list.slice(0, COLLAPSE_LIMIT);
      const chipsHtml = visible.map(m =>
        `<button type="button" class="missing-chip${m.isPending ? " chip-pending" : ""}" data-goto-group="${escHtml(m.student.group)}">${m.icon} ${escHtml(m.student.name)} <small style="opacity:0.75">(${escHtml(m.student.group)})</small></button>`
      ).join("");
      const toggleBtn = list.length > COLLAPSE_LIMIT
        ? `<button type="button" class="hub-expand-btn" data-toggle-hub-expand="1">${homeHubExpanded ? "Daralt ▴" : `+${list.length - COLLAPSE_LIMIT} Talebeyi Daha Göster (Tümü: ${list.length}) ▾`}</button>`
        : "";
      box.innerHTML = `<div class="hub-status-line"><span>⏳ Bekleyen / Vermeyenler (${list.length})</span><span>❌ Vermedi • ⏳ Girilmedi</span></div><div class="missing-list">${chipsHtml}</div>${toggleBtn}`;
      return;
    }

    const list = hafWeekly.list;
    if (!list.length) {
      box.innerHTML = `<div class="hub-success-bar">🌟 Harika! Bu Hafta dersini vermeyen Hafızlık talebesi bulunmuyor.</div>`;
      return;
    }
    const visible = homeHubExpanded ? list : list.slice(0, COLLAPSE_LIMIT);
    const chipsHtml = visible.map(m => {
      const lvlCls = getMissLevelClass(m.count);
      return `<button type="button" class="missing-chip" data-goto-group="${escHtml(m.student.group)}">${escHtml(m.student.name)} <small style="opacity:0.75">(${escHtml(m.student.group)})</small> <span class="badge ${lvlCls}">${m.count}x</span></button>`;
    }).join("");
    const toggleBtn = list.length > COLLAPSE_LIMIT
      ? `<button type="button" class="hub-expand-btn" data-toggle-hub-expand="1">${homeHubExpanded ? "Daralt ▴" : `+${list.length - COLLAPSE_LIMIT} Talebeyi Daha Göster (Tümü: ${list.length}) ▾`}</button>`
      : "";
    box.innerHTML = `<div class="hub-status-line"><span>⚠️ Bu Hafta Ders Vermeyenler (${list.length})</span><span>Çoktan aza sıralı</span></div><div class="missing-list">${chipsHtml}</div>${toggleBtn}`;
    return;
  }

  // HAZIRLIK EZBER TAB INSIDE HUB
  if (!hazirlikStudents.length) {
    box.innerHTML = `<div class="hub-success-bar" style="background:var(--gold-soft); border-color:var(--border); border-left-color:var(--emerald-light); color:var(--muted);">📗 Henüz Hazırlık talebesi eklenmemiş. Alt menüden <strong>İşlemler → Hazırlık → Talebeler</strong> bölümünden ekleyebilirsiniz.</div>`;
    return;
  }

  const multiHz = getHazirlikGroups().length > 1;

  if (!isWeekly) {
    const list = hzSum.missingList;
    if (!list.length) {
      box.innerHTML = `<div class="hub-success-bar">🌟 Harika! Bugün tüm Hazırlık talebeleri ezberini verdi (veya izinli).</div>`;
      return;
    }
    const visible = homeHubExpanded ? list : list.slice(0, COLLAPSE_LIMIT);
    const chipsHtml = visible.map(m => {
      const grpId = getHazirlikEffectiveGroupIdForStudent(m.student);
      const grpTag = (multiHz && grpId) ? ` <small style="opacity:0.75">(${escHtml(grpId)})</small>` : "";
      return `<button type="button" class="missing-chip${m.isPending ? " chip-pending" : ""}" data-goto-hz-ezber="${escHtml(grpId)}">${m.icon} ${escHtml(m.student.name)}${grpTag}</button>`;
    }).join("");
    const toggleBtn = list.length > COLLAPSE_LIMIT
      ? `<button type="button" class="hub-expand-btn" data-toggle-hub-expand="1">${homeHubExpanded ? "Daralt ▴" : `+${list.length - COLLAPSE_LIMIT} Talebeyi Daha Göster (Tümü: ${list.length}) ▾`}</button>`
      : "";
    box.innerHTML = `<div class="hub-status-line"><span>⏳ Ezberi Bekleyenler (${list.length})</span><span>❌ Vermedi • ⏳ Girilmedi</span></div><div class="missing-list">${chipsHtml}</div>${toggleBtn}`;
    return;
  }

  const list = hzWeekly.list;
  if (!list.length) {
    box.innerHTML = `<div class="hub-success-bar">🌟 Harika! Bu Hafta ezberini vermeyen Hazırlık talebesi bulunmuyor.</div>`;
    return;
  }
  const visible = homeHubExpanded ? list : list.slice(0, COLLAPSE_LIMIT);
  const chipsHtml = visible.map(m => {
    const lvlCls = getMissLevelClass(m.count);
    const grpId = getHazirlikEffectiveGroupIdForStudent(m.rawStudent);
    const grpTag = (multiHz && grpId) ? ` <small style="opacity:0.75">(${escHtml(grpId)})</small>` : "";
    return `<button type="button" class="missing-chip" data-goto-hz-ezber="${escHtml(grpId)}">${escHtml(m.student.name)}${grpTag} <span class="badge ${lvlCls}">${m.count}x</span></button>`;
  }).join("");
  const toggleBtn = list.length > COLLAPSE_LIMIT
    ? `<button type="button" class="hub-expand-btn" data-toggle-hub-expand="1">${homeHubExpanded ? "Daralt ▴" : `+${list.length - COLLAPSE_LIMIT} Talebeyi Daha Göster (Tümü: ${list.length}) ▾`}</button>`
    : "";
  box.innerHTML = `<div class="hub-status-line"><span>⚠️ Bu Hafta Ezber Vermeyenler (${list.length})</span><span>Çoktan aza sıralı</span></div><div class="missing-list">${chipsHtml}</div>${toggleBtn}`;
}

function renderMissingStudentsHome() {
  renderHomeDashboard();
}

function renderMissingHazirlikEzberHome() {
  // Unified inside renderHomeDashboard()
}

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("PDF kütüphanesi yüklenemedi."));
    document.head.appendChild(s);
  });
}

function ensurePdfLibsLoaded() {
  if (window.html2canvas && window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
  if (!_pdfLibsPromise) {
    _pdfLibsPromise = Promise.all([
      loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"),
      loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js")
    ]).catch(err => {
      _pdfLibsPromise = null;
      throw err;
    });
  }
  return _pdfLibsPromise;
}

function loadLogoDataUrl() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(""), 1500);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || 160;
        c.height = img.naturalHeight || 160;
        c.getContext("2d").drawImage(img, 0, 0);
        resolve(c.toDataURL("image/png"));
      } catch (_) { resolve(""); }
    };
    img.onerror = () => { clearTimeout(timer); resolve(""); };
    img.src = "logo.png?v=2";
  });
}

const WEEKLY_ZONES_META = [
  { level: 4, title: "KRİTİK SEVİYE • 4x ve Üzeri", accent: "#ff0000", border: "#fca5a5", headBg: "#fff5f5", titleColor: "#cc0000", pillBg: "#ff0000" },
  { level: 3, title: "DİKKAT • 3x Vermeyenler", accent: "#b91c1c", border: "#fecaca", headBg: "#fef2f2", titleColor: "#991b1b", pillBg: "#b91c1c" },
  { level: 2, title: "UYARI • 2x Vermeyenler", accent: "#ea580c", border: "#fed7aa", headBg: "#fff7ed", titleColor: "#c2410c", pillBg: "#ea580c" },
  { level: 1, title: "TAKİP • 1x Vermeyenler", accent: "#f59e0b", border: "#fde68a", headBg: "#fffbeb", titleColor: "#b45309", pillBg: "#f59e0b" }
];

const PDF_DENSITY_PRESETS = {
  normal: {
    name: "normal",
    padTop: 18, padSide: 24, padBottom: 14,
    headerPad: "12px 18px 28px", headerMb: 8,
    kpiPad: "6px 8px", kpiValSize: "19px", kpiMb: 8,
    zoneMb: 7, zoneHeadPad: "4px 10px", zoneHeadFont: "11px", zoneBodyPad: 6,
    rowGap: 5, cardPad: "5.5px 9px", nameSize: "13.5px", subSize: "10.5px",
    badgeFont: "12px", badgePad: "2.5px 8px",
    hadithPad: "7px 12px", hadithSize: "20px", hadithSubSize: "11px",
    getCols: (lvl, total) => (total > 24 && lvl <= 2) ? 3 : 2
  },
  compact: {
    name: "compact",
    padTop: 14, padSide: 20, padBottom: 12,
    headerPad: "10px 16px 22px", headerMb: 6,
    kpiPad: "5px 7px", kpiValSize: "17.5px", kpiMb: 6,
    zoneMb: 5, zoneHeadPad: "3px 9px", zoneHeadFont: "10.5px", zoneBodyPad: 5,
    rowGap: 4, cardPad: "4.5px 8px", nameSize: "12.8px", subSize: "10px",
    badgeFont: "11.5px", badgePad: "2px 7px",
    hadithPad: "6px 12px", hadithSize: "18.5px", hadithSubSize: "10.5px",
    getCols: (lvl, total) => (total > 24 && lvl <= 2) ? 3 : 2
  },
  tight: {
    name: "tight",
    padTop: 12, padSide: 18, padBottom: 10,
    headerPad: "9px 14px 18px", headerMb: 5,
    kpiPad: "4px 6px", kpiValSize: "16.5px", kpiMb: 5,
    zoneMb: 4, zoneHeadPad: "2.5px 8px", zoneHeadFont: "10px", zoneBodyPad: 4,
    rowGap: 3.5, cardPad: "3.5px 7px", nameSize: "11.8px", subSize: "9.5px",
    badgeFont: "11px", badgePad: "1.5px 6px",
    hadithPad: "5px 10px", hadithSize: "17px", hadithSubSize: "10px",
    getCols: (lvl) => (lvl <= 2) ? 3 : 2
  }
};

function groupStudentsIntoZones(list) {
  const buckets = { 4: [], 3: [], 2: [], 1: [] };
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const lvl = item.count >= 4 ? 4 : (item.count === 3 ? 3 : (item.count === 2 ? 2 : 1));
    buckets[lvl].push({ ...item, rank: i + 1 });
  }
  const activeZones = [];
  for (let i = 0; i < WEEKLY_ZONES_META.length; i++) {
    const zm = WEEKLY_ZONES_META[i];
    if (buckets[zm.level].length > 0) {
      activeZones.push({ ...zm, items: buckets[zm.level], totalInZone: buckets[zm.level].length });
    }
  }
  return activeZones;
}

function splitIntoRows(items, cols) {
  const rows = [];
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols));
  }
  return rows;
}

function renderPdfHeaderHtml(isFirst, pageNum, totalPages, meta, d) {
  const logoSize = d.name === "tight" ? 44 : (d.name === "compact" ? 48 : 52);
  const titleSize = d.name === "tight" ? "22px" : (d.name === "compact" ? "24px" : "26px");
  const logoBlock = meta.logoDataUrl
    ? `<img src="${meta.logoDataUrl}" alt="Logo" style="width:${logoSize}px;height:${logoSize}px;object-fit:contain;border-radius:50%;background:#fffdf7;padding:4px;border:2px solid #c7993b;box-shadow:0 3px 10px rgba(0,0,0,0.24);" />`
    : `<div style="width:${logoSize}px;height:${logoSize}px;border-radius:50%;background:#fffdf7;border:2px solid #c7993b;display:flex;align-items:center;justify-content:center;font-size:24px;color:#0a2640;font-weight:700;">☪</div>`;

  const skylineSvg = `
    <svg viewBox="0 0 1200 110" width="746" height="28" preserveAspectRatio="none" style="position:absolute;left:0;right:0;bottom:-1px;width:100%;height:28px;pointer-events:none;">
      <path fill="#fffdf7" opacity="0.22" d="M0,110 L0,86 L38,86 Q54,68 70,86 L96,86 L98,26 L101,10 L104,26 L106,86 L132,86 Q152,60 176,60 Q196,34 240,32 L240,20 L243,20 L243,32 Q287,34 307,60 Q331,60 351,86 L374,86 L376,22 L379,8 L382,22 L384,86 L425,86 L427,36 L430,22 L433,36 L435,86 L490,90 L630,90 L638,82 L644,82 L646,60 L651,52 L656,60 L658,82 L666,82 L674,90 L835,88 Q865,70 898,82 L938,82 L938,44 L935,44 L954,18 L973,44 L970,44 L970,82 L1018,82 Q1048,60 1082,82 L1132,82 L1134,32 L1137,16 L1140,32 L1142,82 L1200,86 L1200,110 Z" />
      <path fill="#fffdf7" opacity="0.28" d="M0,100 Q150,92 300,100 T600,100 T900,100 T1200,100 L1200,110 L0,110 Z" />
    </svg>`;

  if (!isFirst) {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#0a2640,#12436b);color:#fffdf7;border:2px solid #c7993b;border-radius:11px;padding:9px 15px;margin-bottom:${d.headerMb}px;">
        <div style="font-family:'Playfair Display',Georgia,serif;font-size:18px;font-weight:700;">Jhenaidah Farukiye • Haftalık Pano (Devam)</div>
        <div style="font-size:11.5px;font-weight:700;color:#e5ce9a;">${escHtml(meta.rangeText)} • Sayfa ${pageNum}/${totalPages}</div>
      </div>`;
  }

  return `
    <div style="position:relative;overflow:hidden;background:linear-gradient(155deg,#0a2640 0%,#12436b 58%,#167284 100%);color:#fffdf7;border:2px solid #c7993b;border-radius:13px;padding:${d.headerPad};margin-bottom:${d.headerMb}px;">
      <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#c7993b,#fff4d2,#c7993b,#b83b2b,#c7993b);"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:11px;">
          ${logoBlock}
          <div>
            <div style="font-size:10px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#e5ce9a;margin-bottom:2px;">${escHtml(meta.kicker || "HAFIZLIK BÖLÜMÜ • HAFTALIK PANO")}</div>
            <div style="font-family:'Playfair Display',Georgia,serif;font-size:${titleSize};font-weight:700;line-height:1.06;color:#ffffff;">Jhenaidah Farukiye</div>
            <div style="font-size:12.5px;font-weight:600;color:#e5ce9a;margin-top:2px;">${escHtml(meta.subtitle || "Haftalık Ders Vermeyen Talebeler Listesi")}</div>
          </div>
        </div>
        <div style="text-align:right;background:rgba(255,255,255,0.1);border:1px solid rgba(229,206,154,0.45);border-radius:8px;padding:6px 11px;">
          <div style="font-size:9.5px;font-weight:700;letter-spacing:0.8px;color:#e5ce9a;text-transform:uppercase;">Hafta Aralığı</div>
          <div style="font-size:12.5px;font-weight:700;color:#ffffff;margin-top:1px;">${escHtml(meta.rangeText)}</div>
          <div style="font-size:10px;color:#e5ce9a;margin-top:1px;">Pazartesi – Cumartesi</div>
        </div>
      </div>
      ${skylineSvg}
    </div>
    <div style="display:flex;gap:8px;margin-bottom:${d.kpiMb}px;">
      <div style="flex:1;background:#ffffff;border:1px solid #d7d2c4;border-top:3px solid #12436b;border-radius:9px;padding:${d.kpiPad};text-align:center;">
        <div style="font-size:10px;font-weight:700;color:#5f6c78;text-transform:uppercase;letter-spacing:0.4px;">${escHtml(meta.kpiStudentsLabel || "Ders Vermeyen Talebe")}</div>
        <div style="font-size:${d.kpiValSize};font-weight:800;color:#0a2640;margin-top:1px;">${meta.totalStudents} <span style="font-size:11.5px;font-weight:600;color:#5f6c78;">Kişi</span></div>
      </div>
      <div style="flex:1;background:#ffffff;border:1px solid #d7d2c4;border-top:3px solid #ea580c;border-radius:9px;padding:${d.kpiPad};text-align:center;">
        <div style="font-size:10px;font-weight:700;color:#5f6c78;text-transform:uppercase;letter-spacing:0.4px;">${escHtml(meta.kpiMissesLabel || "Toplam Eksik Ders")}</div>
        <div style="font-size:${d.kpiValSize};font-weight:800;color:#c2410c;margin-top:1px;">${meta.totalMisses} <span style="font-size:11.5px;font-weight:600;color:#5f6c78;">Kez</span></div>
      </div>
      <div style="flex:1;background:#ffffff;border:1px solid #fca5a5;border-top:3px solid #ff0000;border-radius:9px;padding:${d.kpiPad};text-align:center;">
        <div style="font-size:10px;font-weight:700;color:#991b1b;text-transform:uppercase;letter-spacing:0.4px;">Kritik (3x ve Üzeri)</div>
        <div style="font-size:${d.kpiValSize};font-weight:800;color:#cc0000;margin-top:1px;">${meta.criticalCount} <span style="font-size:11.5px;font-weight:600;color:#991b1b;">Kişi</span></div>
      </div>
    </div>`;
}

function renderPdfCardRowHtml(rowItems, cols, d, isLastRowInSection) {
  const cards = [];
  for (let c = 0; c < cols; c++) {
    const item = rowItems[c];
    if (!item) {
      cards.push(`<div style="flex:1 1 0;min-width:0;"></div>`);
      continue;
    }
    const isCritical4 = item.count >= 4;
    const badgeStyle = getPdfBadgeStyle(item.count);
    const daysText = item.missedDays.join(", ");
    cards.push(`
      <div style="flex:1 1 0;min-width:0;box-sizing:border-box;background:#ffffff;border:1px solid ${isCritical4 ? "#fca5a5" : "#e2dfd5"};${isCritical4 ? "border-left:3px solid #ff0000;" : ""}border-radius:7px;padding:${d.cardPad};display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <div style="min-width:0;flex:1;">
          <div style="font-weight:700;font-size:${d.nameSize};line-height:1.18;color:${isCritical4 ? "#7f1d1d" : "#18232e"};word-break:break-word;">
            <span style="color:#64748b;font-weight:800;margin-right:3px;">${item.rank}.</span>${escHtml(item.student.name)}
          </div>
          <div style="font-size:${d.subSize};font-weight:600;color:#5f6c78;margin-top:1.5px;line-height:1.15;word-break:break-word;">
            ${escHtml(item.student.group)} <span style="color:#c7993b;">•</span> ${escHtml(daysText)}
          </div>
        </div>
        <span style="flex-shrink:0;display:inline-block;min-width:38px;text-align:center;padding:${d.badgePad};border-radius:999px;font-weight:800;font-size:${d.badgeFont};letter-spacing:0.2px;${badgeStyle}">${item.count}x</span>
      </div>`);
  }
  return `<div class="pdf-card-row" style="display:flex;align-items:stretch;gap:${d.rowGap}px;margin-bottom:${isLastRowInSection ? 0 : d.rowGap}px;">${cards.join("")}</div>`;
}

function renderPdfZoneSectionHtml(section, d) {
  const z = section.zone;
  const rowsHtml = section.rows.map((r, idx) =>
    renderPdfCardRowHtml(r, section.cols, d, idx === section.rows.length - 1)
  ).join("");

  return `
    <div style="background:#ffffff;border:1px solid ${z.border};border-left:5px solid ${z.accent};border-radius:9px;margin-bottom:${d.zoneMb}px;overflow:hidden;">
      <div style="background:${z.headBg};border-bottom:1px solid ${z.border};padding:${d.zoneHeadPad};display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="display:flex;align-items:center;gap:6px;font-size:${d.zoneHeadFont};font-weight:800;letter-spacing:0.4px;color:${z.titleColor};">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${z.accent};${z.level === 4 ? "box-shadow:0 0 6px #ff0000;" : ""}"></span>
          <span>${escHtml(z.title)}${section.isCont ? " (Devam)" : ""}</span>
        </div>
        <span style="background:${z.pillBg};color:#ffffff;font-size:10px;font-weight:800;padding:1.5px 7px;border-radius:999px;">${z.totalInZone} Kişi</span>
      </div>
      <div style="padding:${d.zoneBodyPad}px;background:#ffffff;">
        ${rowsHtml}
      </div>
    </div>`;
}

function renderPdfFooterHtml(isLast, pageNum, totalPages, meta, d) {
  if (!isLast) {
    return `
      <div style="margin-top:auto;padding-top:6px;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:700;color:#64748b;border-top:1px dashed #d7d2c4;">
        <span>Jhenaidah Farukiye • Haftalık Takip</span>
        <span>Devamı sonraki sayfada • Sayfa ${pageNum}/${totalPages}</span>
      </div>`;
  }
  return `
    <div style="margin-top:auto;padding-top:6px;">
      <div style="background:#ffffff;border:2px solid #c7993b;border-radius:10px;padding:${d.hadithPad};text-align:center;margin-bottom:6px;box-shadow:inset 0 0 0 2.5px #ffffff,inset 0 0 0 3.5px #e5ce9a;">
        <div style="display:inline-block;font-size:10px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;color:#12436b;background:#faf5e8;border:1px solid #e5ce9a;padding:1px 10px;border-radius:99px;margin-bottom:3px;">۞ Haftalık Hadis-i Şerif ۞</div>
        ${isHadithImageValue(meta.hadithText)
          ? `<img src="${escHtml(getHadithImageSrc(meta.hadithText))}" alt="Hadis" style="max-width:94%;max-height:74px;height:auto;object-fit:contain;display:block;margin:4px auto 2px;" />`
          : `<div style="font-family:'Amiri',serif;font-size:${d.hadithSize};line-height:1.45;color:#0a2640;direction:rtl;letter-spacing:0;word-spacing:normal;">${escHtml(meta.hadithText)}</div>`}
        <div style="font-size:${d.hadithSubSize};font-weight:600;color:#475569;margin-top:3px;">İstikrarlı olalım; günlük dersimizi vaktinde ve eksiksiz verelim.</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding:5px 10px;background:#ffffff;border:1px solid #d7d2c4;border-radius:8px;font-size:10px;font-weight:700;color:#475569;">
        <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
          <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#f59e0b;vertical-align:middle;margin-right:3px;"></span>1x Turuncu</span>
          <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#ea580c;vertical-align:middle;margin-right:3px;"></span>2x Kırmızı-Turuncu</span>
          <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#b91c1c;vertical-align:middle;margin-right:3px;"></span>3x Kırmızı</span>
          <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff0000;box-shadow:0 0 5px #ff0000;vertical-align:middle;margin-right:3px;"></span>4x+ Parlak Kırmızı</span>
        </div>
        <div style="color:#64748b;">Tarih: ${escHtml(meta.printDateTr)}${totalPages > 1 ? ` • Sayfa ${pageNum}/${totalPages}` : ""}</div>
      </div>
    </div>`;
}

function buildWeeklyPosterPageHtml(sections, pageNum, totalPages, meta, d, forMeasure = false) {
  const isFirst = pageNum === 1;
  const isLast = pageNum === totalPages;
  const heightRule = forMeasure ? "min-height:1123px;height:auto;" : "height:1123px;overflow:hidden;";
  const sectionsHtml = sections.map(sec => renderPdfZoneSectionHtml(sec, d)).join("");

  return `
    <div style="width:794px;${heightRule}box-sizing:border-box;padding:${d.padTop}px ${d.padSide}px ${d.padBottom}px;background-color:#ffffff;color:#18232e;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;position:relative;">
      ${renderPdfHeaderHtml(isFirst, pageNum, totalPages, meta, d)}
      <div style="display:flex;flex-direction:column;">
        ${sectionsHtml}
      </div>
      ${renderPdfFooterHtml(isLast, pageNum, totalPages, meta, d)}
    </div>`;
}

function countRowsInSections(sections) {
  let n = 0;
  for (let i = 0; i < sections.length; i++) n += sections[i].rows.length;
  return n;
}

function planWeeklyPdfPages(host, activeZones, meta) {
  const PAGE_H = 1123;
  const totalStudents = meta.totalStudents;
  const candidates = totalStudents > 24
    ? [PDF_DENSITY_PRESETS.normal, PDF_DENSITY_PRESETS.compact, PDF_DENSITY_PRESETS.tight]
    : [PDF_DENSITY_PRESETS.normal, PDF_DENSITY_PRESETS.compact];

  // 1) Tek A4 sayfaya sığıyor mu gerçek DOM yüksekliğiyle ölç
  for (let i = 0; i < candidates.length; i++) {
    const d = candidates[i];
    const sections = activeZones.map(z => {
      const cols = d.getCols(z.level, totalStudents);
      return { zone: z, cols, rows: splitIntoRows(z.items, cols), isCont: false };
    });
    host.innerHTML = buildWeeklyPosterPageHtml(sections, 1, 1, meta, d, true);
    const measuredH = Math.ceil(host.firstElementChild.scrollHeight);
    if (measuredH <= PAGE_H) {
      return { density: d, pages: [sections] };
    }
  }

  // 2) Tek sayfaya sığmıyorsa (ör. 35+ talebe), gerçek satır yüksekliğini ölçerek sıfır taşmalı çoklu sayfa oluştur
  const d = PDF_DENSITY_PRESETS.compact;
  const innerW = 794 - d.padSide * 2;
  const SAFETY = 14;

  const measureBox = (innerHtml) => {
    host.innerHTML = `<div style="width:${innerW}px;box-sizing:border-box;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;">${innerHtml}</div>`;
    return Math.ceil(host.firstElementChild.getBoundingClientRect().height);
  };

  const hFirst = measureBox(renderPdfHeaderHtml(true, 1, 2, meta, d));
  const hCont = measureBox(renderPdfHeaderHtml(false, 2, 2, meta, d));
  const fLast = measureBox(renderPdfFooterHtml(true, 2, 2, meta, d));
  const fCont = measureBox(renderPdfFooterHtml(false, 1, 2, meta, d));
  const padV = d.padTop + d.padBottom;

  const measuredZones = activeZones.map(z => {
    const cols = d.getCols(z.level, totalStudents);
    const rows = splitIntoRows(z.items, cols);
    const sampleSec = { zone: z, cols, rows, isCont: false };
    host.innerHTML = `<div style="width:${innerW}px;box-sizing:border-box;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;">${renderPdfZoneSectionHtml(sampleSec, d)}</div>`;
    const secEl = host.firstElementChild.firstElementChild;
    const headEl = secEl.firstElementChild;
    const rowEls = Array.from(secEl.querySelectorAll(".pdf-card-row"));
    const zoneChromeH = Math.ceil(headEl.getBoundingClientRect().height) + d.zoneBodyPad * 2 + 4 + d.zoneMb;
    const rowHeights = rowEls.map(el => Math.ceil(el.getBoundingClientRect().height) + d.rowGap);
    return { zone: z, cols, rows, zoneChromeH, rowHeights };
  });

  const pages = [];
  let curSections = [];
  let curUsedH = 0;

  const getPageCap = (pageIdx, reserveLastFooter) => {
    const hdr = pageIdx === 0 ? hFirst : hCont;
    const ftr = reserveLastFooter ? fLast : fCont;
    return PAGE_H - padV - hdr - ftr - SAFETY;
  };

  const pushPage = () => {
    if (curSections.length) pages.push(curSections);
    curSections = [];
    curUsedH = 0;
  };

  for (let zi = 0; zi < measuredZones.length; zi++) {
    const mz = measuredZones[zi];
    let activeSec = null;
    let isCont = false;

    for (let ri = 0; ri < mz.rows.length; ri++) {
      const rH = mz.rowHeights[ri];
      const cap = getPageCap(pages.length, false);
      const needed = activeSec ? rH : (mz.zoneChromeH + rH);

      if (curUsedH + needed > cap && curSections.length > 0) {
        pushPage();
        activeSec = null;
      }

      if (!activeSec) {
        activeSec = { zone: mz.zone, cols: mz.cols, rows: [], isCont };
        curSections.push(activeSec);
        curUsedH += mz.zoneChromeH;
        isCont = true;
      }
      activeSec.rows.push(mz.rows[ri]);
      curUsedH += rH;
    }
  }
  if (curSections.length) pages.push(curSections);

  // Son sayfada hadis kutusu + renk açıklaması taşma yapıyorsa son satırları güvenli yeni son sayfaya aktar
  const lastIdx = pages.length - 1;
  host.innerHTML = buildWeeklyPosterPageHtml(pages[lastIdx], pages.length, pages.length, meta, d, true);
  if (Math.ceil(host.firstElementChild.scrollHeight) > PAGE_H) {
    const overflowSections = [];
    const lastPage = pages[lastIdx];

    const moveTailRowToOverflow = () => {
      if (!lastPage.length) return false;
      const tailSec = lastPage[lastPage.length - 1];
      const poppedRow = tailSec.rows.pop();
      let targetOv = overflowSections.find(s => s.zone.level === tailSec.zone.level);
      if (!targetOv) {
        targetOv = { zone: tailSec.zone, cols: tailSec.cols, rows: [], isCont: tailSec.rows.length > 0 };
        overflowSections.unshift(targetOv);
      } else {
        targetOv.isCont = tailSec.rows.length > 0;
      }
      targetOv.rows.unshift(poppedRow);
      if (tailSec.rows.length === 0) lastPage.pop();
      return true;
    };

    // En az 1 satır aktar (böylece yeni son sayfada hadis tek başına kalmaz), ardından önceki sayfa ara-sayfa olarak sığana kadar devam et
    if (countRowsInSections(lastPage) > 1) {
      moveTailRowToOverflow();
    }
    while (countRowsInSections(lastPage) > 1) {
      host.innerHTML = buildWeeklyPosterPageHtml(lastPage, pages.length, pages.length + 1, meta, d, true);
      if (Math.ceil(host.firstElementChild.scrollHeight) <= PAGE_H) break;
      moveTailRowToOverflow();
    }

    if (overflowSections.length > 0) {
      pages.push(overflowSections);
    }
  }

  return { density: d, pages };
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve) => {
    if (canvas.toBlob) {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } else {
      const dataUrl = canvas.toDataURL("image/png");
      const bin = atob(dataUrl.split(",")[1]);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      resolve(new Blob([arr], { type: "image/png" }));
    }
  });
}

async function openWeeklyVermediPdfModal(triggerBtn, mode = "hafizlik") {
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = "⏳ Hazırlanıyor...";
  }
  const isHzEzber = mode === "hazirlik_ezber";
  try {
    const weekCheck = getCurrentWeekContext();
    const monYm = weekCheck.mondayISO.slice(0, 7);
    const todYm = weekCheck.todayISO.slice(0, 7);
    if (monYm !== todYm) {
      if (isHzEzber) await ensureHazirlikEzberMonthLoaded(monYm, false).catch(() => {});
      else await ensureMonthLogsLoaded(monYm, false).catch(() => {});
    }

    const { week, list } = isHzEzber ? getWeeklyHazirlikEzberVermediList() : getWeeklyVermediList();
    if (!list.length) {
      showToast(isHzEzber ? "Bu hafta ezber vermeyen hazırlık talebesi bulunmuyor." : "Bu hafta ders vermeyen talebe bulunmuyor.");
      return;
    }

    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const logoDataUrl = await loadLogoDataUrl();

    const meta = {
      kicker: isHzEzber ? "HAZIRLIK BÖLÜMÜ • EZBER HAFTALIK PANO" : "HAFIZLIK BÖLÜMÜ • HAFTALIK PANO",
      subtitle: isHzEzber ? "Haftalık Ezber Vermeyen Talebeler Listesi" : "Haftalık Ders Vermeyen Talebeler Listesi",
      kpiStudentsLabel: isHzEzber ? "Ezber Vermeyen Talebe" : "Ders Vermeyen Talebe",
      kpiMissesLabel: isHzEzber ? "Toplam Eksik Ezber" : "Toplam Eksik Ders",
      rangeText: week.rangeText,
      printDateTr: formatTurkishDate(week.todayISO),
      hadithText: getEffectiveHadithText() || "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
      logoDataUrl,
      totalStudents: list.length,
      totalMisses: list.reduce((sum, x) => sum + x.count, 0),
      criticalCount: list.filter(x => x.count >= 3).length
    };

    const activeZones = groupStudentsIntoZones(list);

    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    const previewImgs = [];
    const pngBlobs = [];

    try {
      const plan = planWeeklyPdfPages(host, activeZones, meta);
      const totalPages = plan.pages.length;

      for (let i = 0; i < totalPages; i++) {
        host.innerHTML = buildWeeklyPosterPageHtml(plan.pages[i], i + 1, totalPages, meta, plan.density, false);
        const pageEl = host.firstElementChild;
        const canvas = await window.html2canvas(pageEl, {
          scale: 2.2,
          useCORS: true,
          backgroundColor: "#ffffff",
          width: 794,
          height: 1123
        });
        const imgData = canvas.toDataURL("image/jpeg", 0.94);
        previewImgs.push(imgData);
        const pngBlob = await canvasToPngBlob(canvas);
        if (pngBlob) pngBlobs.push(pngBlob);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }
    } finally {
      host.remove();
    }

    const filePrefix = isHzEzber ? "Jhenaidah_Farukiye_Hazirlik_Ezber" : "Jhenaidah_Farukiye_Haftalik";
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `${filePrefix}_${week.todayISO}.pdf`;
    _lastGeneratedImageBlobs = pngBlobs;
    _lastGeneratedImageBaseName = `${filePrefix}_${week.todayISO}`;

    const wrap = $("weeklyPdfPreviewWrap");
    wrap.innerHTML = previewImgs.map((src, i) =>
      `<img src="${src}" alt="Pano Sayfa ${i + 1}" class="pdf-preview-img" />`
    ).join("");

    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("Pano oluşturma hatası: " + (err.message || err));
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = "🖼️ Pano / PDF";
    }
  }
}

function triggerWeeklyPdfDownload() {
  if (!_lastGeneratedPdfBlob) return;
  const url = URL.createObjectURL(_lastGeneratedPdfBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = _lastGeneratedPdfName || "Jhenaidah_Farukiye_Haftalik.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast("⬇️ PDF indirildi");
}

function triggerWeeklyImageDownload() {
  if (!_lastGeneratedImageBlobs || !_lastGeneratedImageBlobs.length) return;
  const total = _lastGeneratedImageBlobs.length;
  const base = _lastGeneratedImageBaseName || "Jhenaidah_Farukiye_Haftalik";
  _lastGeneratedImageBlobs.forEach((blob, idx) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = total > 1 ? `${base}_Sayfa${idx + 1}.png` : `${base}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
}

$("closeWeeklyPdfBtn").addEventListener("click", () => {
  $("weeklyPdfModal").classList.add("hidden");
});
$("weeklyPdfModal").addEventListener("click", (e) => {
  if (e.target === $("weeklyPdfModal")) $("weeklyPdfModal").classList.add("hidden");
});
$("downloadWeeklyPdfBtn").addEventListener("click", triggerWeeklyPdfDownload);
$("shareWeeklyPdfBtn").addEventListener("click", async () => {
  if (!_lastGeneratedImageBlobs || !_lastGeneratedImageBlobs.length) return;
  const total = _lastGeneratedImageBlobs.length;
  const base = _lastGeneratedImageBaseName || "Jhenaidah_Farukiye_Pano";
  const waText = ($("weeklyWaCaptionInput") && $("weeklyWaCaptionInput").value.trim()) || "Jhenaidah Farukiye • Takip Panosu";
  const modalTitle = ($("weeklyPdfModalTitle") && $("weeklyPdfModalTitle").textContent.trim()) || "Jhenaidah Farukiye • Pano";

  // Detect Laptop/Desktop (Windows/Mac/Linux) vs Mobile (Android/iOS)
  const ua = navigator.userAgent || "";
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);

  // Always copy WA caption to clipboard cleanly so it's 1 Ctrl+V away for image caption!
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(waText);
    }
  } catch (_) {}

  const files = _lastGeneratedImageBlobs.map((blob, idx) =>
    new File([blob], total > 1 ? `${base}_Sayfa${idx + 1}.png` : `${base}.png`, { type: "image/png" })
  );

  try {
    if (navigator.share && navigator.canShare && navigator.canShare({ files })) {
      if (!isMobile) {
        // ON LAPTOP/DESKTOP: Share ONLY { files } first!
        // Windows Share + WhatsApp Desktop sends `text` BEFORE `files` as a separate chat if passed together.
        // Sending { files } guarantees IMAGE FIRST; user simply hits Ctrl+V in WA's caption box (text is already in clipboard)!
        showToast("🖼️ Önce fotoğraf gönderiliyor • 📋 Metin kopyalandı (WA'da Ctrl+V yapıştırın)!");
        await navigator.share({ files });
        return;
      }
      // ON MOBILE (Android/iOS): WhatsApp attaches `text` directly as caption under the photo!
      try {
        await navigator.share({ title: modalTitle, text: waText, files });
        return;
      } catch (innerErr) {
        if (innerErr && innerErr.name === "AbortError") return;
        await navigator.share({ files });
        showToast("📋 WA metni panoya kopyalandı — fotoğraf açıklamasına yapıştırabilirsiniz.");
        return;
      }
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }

  // Fallback for Desktop browsers without Web Share Files (e.g. Firefox / Chrome WA Web):
  // Copy the image itself to clipboard first if single image, or download PNG!
  if (!isMobile && total === 1 && navigator.clipboard && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ "image/png": _lastGeneratedImageBlobs[0] })]);
      showToast("🖼️ Fotoğraf panoya kopyalandı! WA'da Ctrl+V ile önce resmi yapıştırın, sonra '📋 Metni Kopyala' yapın.");
      return;
    } catch (_) {}
  }

  triggerWeeklyImageDownload();
  showToast("🖼️ Fotoğraf indirildi (önce resmi gönderin) • 📋 Metin panoya kopyalandı!");
});

if ($("hubListContainer")) {
  $("hubListContainer").addEventListener("click", async (e) => {
    const expBtn = e.target.closest("[data-toggle-hub-expand]");
    if (expBtn) {
      homeHubExpanded = !homeHubExpanded;
      renderHomeDashboard();
      return;
    }
    const hafChip = e.target.closest("[data-goto-group]");
    if (hafChip) {
      selectedGunlukGroupId = hafChip.getAttribute("data-goto-group");
      await loadData(getTodayISO(), false);
      renderGunlukDetailPage();
      navigateTo(pageGunlukDetail);
      return;
    }
    const hzChip = e.target.closest("[data-goto-hz-ezber]");
    if (hzChip) {
      const gid = hzChip.getAttribute("data-goto-hz-ezber") || "";
      const filterVal = (getHazirlikGroups().length > 1 && gid) ? gid : "ALL";
      await openHazirlikEzberDaily("home", getTodayISO(), filterVal);
    }
  });
}

if ($("hubPdfBtn")) {
  $("hubPdfBtn").addEventListener("click", () => {
    openWeeklyVermediPdfModal($("hubPdfBtn"), currentHubSection === "hazirlik" ? "hazirlik_ezber" : "hafizlik");
  });
}

if ($("filterBtnBugun")) {
  $("filterBtnBugun").addEventListener("click", () => {
    currentHomeFilter = "bugun";
    homeHubExpanded = false;
    renderHomeDashboard();
  });
}

if ($("filterBtnBuHafta")) {
  $("filterBtnBuHafta").addEventListener("click", async () => {
    currentHomeFilter = "buhafta";
    homeHubExpanded = false;
    const week = getCurrentWeekContext();
    if (week.mondayISO.slice(0, 7) !== week.todayISO.slice(0, 7)) {
      await Promise.all([
        ensureMonthLogsLoaded(week.mondayISO.slice(0, 7), false).catch(() => {}),
        ensureHazirlikEzberMonthLoaded(week.mondayISO.slice(0, 7), false).catch(() => {})
      ]);
    }
    ensurePdfLibsLoaded().catch(() => {});
    renderHomeDashboard();
  });
}

if ($("hubSegHafizlik")) {
  $("hubSegHafizlik").addEventListener("click", () => {
    currentHubSection = "hafizlik";
    homeHubExpanded = false;
    renderHomeDashboard();
  });
}

if ($("hubSegHazirlik")) {
  $("hubSegHazirlik").addEventListener("click", () => {
    currentHubSection = "hazirlik";
    homeHubExpanded = false;
    renderHomeDashboard();
  });
}

if ($("progCardHafizlik")) {
  $("progCardHafizlik").addEventListener("click", () => {
    currentHubSection = "hafizlik";
    homeHubExpanded = false;
    renderHomeDashboard();
    const hub = document.querySelector(".takip-hub-card");
    if (hub) hub.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

if ($("progCardHazirlik")) {
  $("progCardHazirlik").addEventListener("click", () => {
    currentHubSection = "hazirlik";
    homeHubExpanded = false;
    renderHomeDashboard();
    const hub = document.querySelector(".takip-hub-card");
    if (hub) hub.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

// Ana sayfa kartı artık Haftalık Manevi Program Kartı (#homeManeviCard) tarafından yönetilir

if ($("openIslemlerBtn")) {
  $("openIslemlerBtn").addEventListener("click", openIslemlerSheet);
}
if ($("closeIslemlerBtn")) {
  $("closeIslemlerBtn").addEventListener("click", closeIslemlerSheet);
}
if ($("islemlerSheetOverlay")) {
  $("islemlerSheetOverlay").addEventListener("click", (e) => {
    if (e.target === $("islemlerSheetOverlay")) closeIslemlerSheet();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("islemlerSheetOverlay") && !$("islemlerSheetOverlay").classList.contains("hidden")) {
    closeIslemlerSheet();
  }
});

if ($("syncHomeBtn")) {
  $("syncHomeBtn").addEventListener("click", () => syncLatestLogsFromServer(true));
}

// 0ms Group Card Rendering & Instant Navigation (No Blocking Fetch!)
const takrirDayOverrides = {};

function getWeekBoundsForDate(isoStr) {
  const dt = parseISO(isoStr || getTodayISO());
  const dow = dt.getDay();
  const mon = new Date(dt);
  mon.setDate(dt.getDate() + (dow === 0 ? -6 : 1 - dow));
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fri = new Date(mon); fri.setDate(mon.getDate() + 4);
  const sat = new Date(mon); sat.setDate(mon.getDate() + 5);
  return { dow, monISO: toISO(mon), friISO: toISO(fri), satISO: toISO(sat) };
}

function isGroupHafizlikB(groupId) {
  const g = getGroupObj(groupId);
  return Boolean(g && normalizeGroupNevi(g.nevi) === "HAFIZLIK_B");
}

function isSaturdayBlockedForGroup(groupId, satISO) {
  for (let i = 0; i < holidays.length; i++) {
    const h = holidays[i];
    if (!h.start) continue;
    const end = h.end || h.start;
    if (satISO >= h.start && satISO <= end) {
      const tg = h.groupId || "ALL";
      if (tg === "ALL" || tg === groupId) return true;
    }
  }
  const examNote = (sinavNotes[`${groupId}__${satISO}`] || "").trim();
  return examNote.length > 0;
}

function hasSavedTopluTakrirOnDate(groupId, dateISO) {
  const list = getStudentsByGroup(groupId);
  for (let i = 0; i < list.length; i++) {
    const lg = _logByDateSid.get(`${dateISO}__${list[i].id}`);
    if (lg && String(lg.turChoiceAction || "").trim() === "TOPLU_TAKRIR") return true;
  }
  return false;
}

function getSavedTakrirDateInWeek(groupId, dateStr, excludeDateISO = "") {
  const wb = getWeekBoundsForDate(dateStr);
  const monDt = parseISO(wb.monISO);
  const satDt = parseISO(wb.satISO);
  for (let d = new Date(monDt); d <= satDt; d.setDate(d.getDate() + 1)) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (iso === excludeDateISO) continue;
    if (hasSavedTopluTakrirOnDate(groupId, iso)) return iso;
  }
  return "";
}

function isTopluTakrirActiveFor(groupId, dateStr) {
  if (!isGroupHafizlikB(groupId)) return false;
  const ovKey = `${groupId}__${dateStr}`;
  if (takrirDayOverrides[ovKey] !== undefined) return Boolean(takrirDayOverrides[ovKey]);
  if (hasSavedTopluTakrirOnDate(groupId, dateStr)) return true;

  const wb = getWeekBoundsForDate(dateStr);
  if (wb.dow === 5) {
    return isSaturdayBlockedForGroup(groupId, wb.satISO);
  }
  if (wb.dow === 6) {
    const earlierTakrir = getSavedTakrirDateInWeek(groupId, dateStr, dateStr);
    if (earlierTakrir) return false;
    return true;
  }
  return false;
}

function formatJuzRangeList(juzArr) {
  if (!juzArr.length) return "";
  const ranges = [];
  let start = juzArr[0];
  let prev = juzArr[0];
  for (let i = 1; i < juzArr.length; i++) {
    const cur = juzArr[i];
    if (cur === prev + 1) {
      prev = cur;
    } else if (cur !== prev) {
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = cur;
      prev = cur;
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
  return `Cüz ${ranges.join(", ")}`;
}

function getStudentWeeklyTakrirInfo(student, groupId, dateStr) {
  const wb = getWeekBoundsForDate(dateStr);
  const monDt = parseISO(wb.monISO);
  const endDt = parseISO(dateStr);
  const juzList = [];
  const dayTags = [];

  for (let d = new Date(monDt); d < endDt; d.setDate(d.getDate() + 1)) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const lg = _logByDateSid.get(`${iso}__${student.id}`);
    if (lg && lg.status === "Setor" && String(lg.turChoiceAction || "").trim() !== "TOPLU_TAKRIR") {
      const j = Math.min(30, Math.max(1, Number(lg.juz) || 1));
      juzList.push(j);
      dayTags.push(`${DAYS_TR_SHORT[d.getDay()]}:${j}`);
    }
  }

  if (!juzList.length) {
    return { count: 0, juzList: [], rangeLabel: "Bu hafta ders vermedi", dayTags: [] };
  }
  return {
    count: juzList.length,
    juzList,
    rangeLabel: formatJuzRangeList(juzList),
    dayTags
  };
}

async function ensureWeekStartMonthLoadedForDate(dateStr) {
  const wb = getWeekBoundsForDate(dateStr);
  const monYm = wb.monISO.slice(0, 7);
  const curYm = dateStr.slice(0, 7);
  if (monYm !== curYm && !loadedMonthsSet.has(monYm)) {
    await ensureMonthLogsLoaded(monYm, false).catch(() => {});
  }
}

function renderGroupSelectionPages() {
  const todayStr = getTodayISO();
  let gHtml = "", tHtml = "", rHtml = "";

  getHafizlikGroups().forEach(grp => {
    const flower = getGroupFlower(grp.id);
    const gStudents = getStudentsByGroup(grp.id);
    const count = gStudents.length;
    let enteredToday = 0;
    for (let i = 0; i < count; i++) {
      if (_logByDateSid.has(`${todayStr}__${gStudents[i].id}`)) enteredToday++;
    }
    const statusBadge = count > 0
      ? `<div class="group-pick-status ${enteredToday >= count ? "st-done" : "st-wait"}">${enteredToday >= count ? "✅" : "⏳"} Bugün: ${enteredToday}/${count} Kayıtlı</div>`
      : "";
    const neviBadge = normalizeGroupNevi(grp.nevi) === "HAFIZLIK_B"
      ? `<span class="group-nevi-pill">Hafızlık B</span>`
      : "";
    const baseInner = `<div class="group-pick-top"><span>${escHtml(flower)}</span><span class="group-pick-count">${count} Talebe</span></div><div class="group-pick-title">${escHtml(grp.title)}${neviBadge}</div><div class="group-pick-hoca">${EMOJI.teacher} Hoca: ${escHtml(grp.leader || "-")}</div>`;
    const eg = escHtml(grp.id);
    gHtml += `<button type="button" class="group-pick-btn" data-pick-gunluk="${eg}">${baseInner}${statusBadge}</button>`;
    tHtml += `<button type="button" class="group-pick-btn" data-pick-talebe="${eg}">${baseInner}</button>`;
    rHtml += `<button type="button" class="group-pick-btn" data-pick-rapor="${eg}">${baseInner}</button>`;
  });

  $("gunlukGroupsGrid").innerHTML = gHtml;
  $("talebeGroupsGrid").innerHTML = tHtml;
  $("raporGroupsGrid").innerHTML = rHtml;
}

$("gunlukGroupsGrid").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-pick-gunluk]");
  if (!btn) return;
  selectedGunlukGroupId = btn.getAttribute("data-pick-gunluk");
  if (isGroupHafizlikB(selectedGunlukGroupId)) {
    await ensureWeekStartMonthLoadedForDate(currentDate);
  }
  buildDailyEntriesForDate(currentDate);
  renderGunlukDetailPage();
  navigateTo(pageGunlukDetail);
});

$("talebeGroupsGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pick-talebe]");
  if (!btn) return;
  selectedTalebeGroupId = btn.getAttribute("data-pick-talebe");
  renderTalebeDetailPage();
  navigateTo(pageTalebeDetail);
});

$("raporGroupsGrid").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-pick-rapor]");
  if (!btn) return;
  selectedRaporGroupId = btn.getAttribute("data-pick-rapor");
  await ensureMonthLogsLoaded(selectedRaporMonth, false).catch(() => {});
  renderRaporStudentsPage();
  navigateTo(pageRaporStudents);
});

function renderGunlukDetailPage() {
  if (!selectedGunlukGroupId) return;
  const grp = getGroupObj(selectedGunlukGroupId);
  const flower = getGroupFlower(selectedGunlukGroupId);
  const list = getStudentsByGroup(selectedGunlukGroupId);
  const isHafB = isGroupHafizlikB(selectedGunlukGroupId);
  const wb = getWeekBoundsForDate(currentDate);
  const isTakrirToday = isTopluTakrirActiveFor(selectedGunlukGroupId, currentDate);

  $("gunlukDetailTitle").textContent = `📖 ${flower} ${grp.title}${isHafB ? " • Hafızlık B" : ""}`;
  $("gunlukHocaBadge").textContent = `${EMOJI.teacher} Hoca: ${grp.leader || "-"}`;
  $("waPreviewTitle").textContent = `📜 ${flower} ${grp.title} WhatsApp Önizlemesi`;
  $("sinavNoteInput").value = sinavNotes[`${selectedGunlukGroupId}__${currentDate}`] || "";

  const delDateBtn = $("deleteGunlukDateBtn");
  if (delDateBtn) {
    delDateBtn.classList.toggle("hidden", !list.some(st => _logByDateSid.has(`${currentDate}__${st.id}`)));
  }

  const takrirBanner = $("takrirDayBanner");
  if (takrirBanner) {
    if (!isHafB || wb.dow === 0) {
      takrirBanner.classList.add("hidden");
      takrirBanner.innerHTML = "";
    } else {
      const dayName = DAYS_TR[wb.dow] || "";
      const satBlocked = wb.dow === 5 && isSaturdayBlockedForGroup(selectedGunlukGroupId, wb.satISO);
      const otherTakrirISO = getSavedTakrirDateInWeek(selectedGunlukGroupId, currentDate, currentDate);
      const otherTakrirDay = otherTakrirISO ? DAYS_TR[parseISO(otherTakrirISO).getDay()] : "";

      takrirBanner.classList.remove("hidden");
      takrirBanner.classList.toggle("is-info", !isTakrirToday);

      if (isTakrirToday) {
        let desc = "Bu hafta verilen cüzlerin toplu tekrarı yapılır (Sıradaki cüz ilerlemez).";
        if (wb.dow === 6) {
          desc = "Pazartesi–Cuma verilen cüzlerin tekrarı yapılır (Sıradaki cüz ilerlemez).";
        } else if (wb.dow === 5 && satBlocked) {
          desc = "Cumartesi tatil/sınav olduğu için bugüne alındı (Sıradaki cüz ilerlemez).";
        }
        takrirBanner.innerHTML = `
          <span>🔁 <strong>Toplu Takrir (${escHtml(dayName)}):</strong> ${escHtml(desc)}</span>
          <button type="button" class="takrir-toggle-btn is-secondary" data-act="toggle-day-takrir">↩️ Normal Derse Dön</button>`;
      } else {
        let infoMsg = "İsteğe bağlı olarak bugünü Toplu Takrir yapabilirsiniz.";
        if (wb.dow === 5) {
          infoMsg = "Cumartesi sınav/tatil varsa Toplu Takrir'i bugüne (Cuma) alabilirsiniz.";
        } else if (wb.dow === 6 && otherTakrirDay) {
          infoMsg = `Bu haftanın Toplu Takrir'i ${otherTakrirDay} günü yapıldığı için normal ders açık.`;
        } else if (wb.dow === 6) {
          infoMsg = "Bugün normal ders moduna geçildi. İsterseniz tekrar Toplu Takrir'e dönebilirsiniz.";
        }
        takrirBanner.innerHTML = `
          <span>📅 <strong>Hafızlık B:</strong> ${escHtml(infoMsg)}</span>
          <button type="button" class="takrir-toggle-btn" data-act="toggle-day-takrir">🔁 Bugün Toplu Takrir Yap</button>`;
      }

      const tBtn = takrirBanner.querySelector('[data-act="toggle-day-takrir"]');
      if (tBtn) {
        tBtn.addEventListener("click", () => {
          takrirDayOverrides[`${selectedGunlukGroupId}__${currentDate}`] = !isTakrirToday;
          renderGunlukDetailPage();
        });
      }
    }
  }

  const missingBox = $("missingDatesBox");
  const missing = getMissingDatesForGroup(selectedGunlukGroupId, currentDate.slice(0, 7));
  if (missing.length > 0) {
    missingBox.classList.remove("hidden");
    missingBox.innerHTML = `<div>⚠️ Uyarı: Bu grupta şu tarihlerde ders kaydı eksik:</div><div class="missing-chips">${missing.map(m => `<button type="button" class="missing-date-btn" data-fill-date="${m}">📅 ${formatTurkishDate(m)} Doldur</button>`).join("")}</div>`;
  } else {
    missingBox.classList.add("hidden");
    missingBox.innerHTML = "";
  }

  const listEl = $("gunlukStudentList");
  listEl.innerHTML = "";

  if (!list.length) {
    listEl.innerHTML = `<div class="student-card">Bu grupta henüz talebe bulunmuyor.</div>`;
    $("waPreview").textContent = buildWhatsAppMessage();
    return;
  }

  const frag = document.createDocumentFragment();
  const holidayToday = isHolidayISO(currentDate);

  list.forEach((st, idx) => {
    const sid = st.id;
    if (!dailyEntries[sid]) {
      const m = normalizeDersMode(st.dersMode);
      dailyEntries[sid] = { status: "", juz: st.juz || 1, tur: st.tur || 1, sayfa: st.sayfa || 1, hafizPages: st.hafizPages || 20, dersMode: m, needsTurChoice: false, baseTur: st.tur || 1, turChoice: "", showYeniSubmenu: false, showHaslamaSubmenu: false, backfillAnchor: null };
    }
    const entry = dailyEntries[sid];
    const sched = getScheduleMatchForStudentOnDate(st, currentDate);
    const isControl = sched && sched.type === "KONTROL_3AY";

    if (isControl && !entry.status) {
      entry.status = "Izin";
      if (!isTakrirToday && entry.needsTurChoice && !entry.turChoice) entry.turChoice = `POSTPONE:${entry.baseTur || entry.tur || 1}`;
    }

    if (isTakrirToday) {
      const takrirInfo = getStudentWeeklyTakrirInfo(st, selectedGunlukGroupId, currentDate);
      const activeStatus = isControl ? "Izin" : entry.status;
      const tagExtra = isControl ? " • 3 Aylık Kontrolü (İzin)" : (sched ? ` • ${sched.note || "Tatil"}` : "");

      const card = document.createElement("div");
      card.className = "student-card card-takrir";

      const top = document.createElement("div");
      top.className = "student-top";

      const leftWrap = document.createElement("div");
      leftWrap.style.cssText = "display:flex; align-items:center; gap:8px; flex-wrap:wrap;";
      leftWrap.innerHTML = `<span class="student-name">${idx + 1}. ${escHtml(st.name)}</span><span class="takrir-badge">🔁 TOPLU TAKRİR</span>`;

      const rightWrap = document.createElement("div");
      rightWrap.style.cssText = "display:flex; align-items:center; gap:6px; flex-wrap:wrap;";
      const pillText = takrirInfo.count > 0
        ? `${takrirInfo.rangeLabel} • ${takrirInfo.count} Cüz${tagExtra}`
        : `Bu hafta setoran yok (0 Cüz)${tagExtra}`;
      rightWrap.innerHTML = `<span class="juz-tur-pill pill-takrir">${escHtml(pillText)}</span>`;

      top.appendChild(leftWrap);
      top.appendChild(rightWrap);
      card.appendChild(top);

      const subNote = document.createElement("div");
      subNote.className = "takrir-sub-note";
      const daysDetail = takrirInfo.count > 0 ? `Verilenler: ${takrirInfo.dayTags.join(" • ")}` : "Hafta içi (Verdi) kaydı bulunmuyor";
      const targetJuz = entry.juz || st.juz || 1;
      const targetTur = entry.tur || st.tur || 1;
      const targetTxt = entry.dersMode === "HAFIZ" ? formatHafizPillBase(targetJuz, entry.sayfa, entry.hafizPages) : `Cüz ${targetJuz} • Tur ${targetTur}`;
      subNote.innerHTML = `<span>${escHtml(daysDetail)}</span><span>Sıradaki Hedef: ${escHtml(targetTxt)}</span>`;
      card.appendChild(subNote);

      const grpRow = document.createElement("div");
      grpRow.className = "status-group";
      const btnRefs = [];

      STATUS_OPTIONS.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "st-btn" + (!holidayToday && activeStatus === opt.key ? ` ${opt.cls}` : "");
        btn.textContent = opt.label;
        btn.dataset.statusKey = opt.key;
        btn.addEventListener("click", () => {
          entry.status = opt.key;
          entry.turChoice = "TOPLU_TAKRIR";
          if (!holidayToday) {
            btnRefs.forEach(b => {
              b.classList.remove("active-setor", "active-vermeyen", "active-izin", "active-hasta");
              if (b.dataset.statusKey === opt.key) b.classList.add(opt.cls);
            });
          }
          $("waPreview").textContent = buildWhatsAppMessage();
          if (typeof onGunlukStatusTapAutoSave50 === "function") onGunlukStatusTapAutoSave50(st, opt);
        });
        btnRefs.push(btn);
        grpRow.appendChild(btn);
      });

      card.appendChild(grpRow);
      frag.appendChild(card);
      return;
    }

    const isHafizCard = entry.dersMode === "HAFIZ";
    const isAwaitingSelectionScreen = !isHafizCard && entry.needsTurChoice && (!entry.turChoice || entry.turChoice.startsWith("POSTPONE"));
    const isHaslamaCard = !isAwaitingSelectionScreen && !isHafizCard && entry.dersMode === "HASLAMA";
    const isHalfHaslama = isHaslamaCard && Number(entry.hafizPages) === 10;

    const card = document.createElement("div");
    card.className = "student-card" + (isHafizCard ? " card-hafiz" : (isAwaitingSelectionScreen ? " card-tur-choice" : (isHaslamaCard ? " card-haslama" : "")));

    if (isAwaitingSelectionScreen) {
      const baseTurVal = Math.max(1, Number(entry.baseTur) || Number(st.tur) || 1);
      const top = document.createElement("div");
      top.className = "student-top";
      top.innerHTML = `<span class="student-name">${idx + 1}. ${escHtml(st.name)}</span><span class="juz-tur-pill" style="background:#dcfce7; border-color:#4ade80; color:#14532d;">🎉 Tur ${baseTurVal} (Cüz 30) Tamamlandı!</span>`;
      card.appendChild(top);

      const choiceBox = document.createElement("div");
      choiceBox.className = "tur-choice-box";

      if (entry.showHaslamaSubmenu) {
        choiceBox.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center;"><span class="tur-choice-title">♨️ Haşlama setoran hızı seçin:</span><button type="button" class="tur-change-mini-btn" data-act="back-choice">← Geri</button></div><div class="tur-choice-grid"><button type="button" class="tur-choice-btn btn-pick-haslama" data-act="haslama-yarim"><span>Yarım (1. Yarı / 2. Yarı)</span><small>2 Gün / 1 Cüz • Tur ${baseTurVal}</small></button><button type="button" class="tur-choice-btn btn-pick-haslama" data-act="haslama-tam"><span>Tam (Full)</span><small>1 Gün / 1 Cüz • Tur ${baseTurVal}</small></button></div>`;
        choiceBox.querySelector('[data-act="back-choice"]').addEventListener("click", () => {
          entry.showHaslamaSubmenu = false; renderGunlukDetailPage();
        });
        choiceBox.querySelector('[data-act="haslama-yarim"]').addEventListener("click", () => {
          entry.turChoice = `HASLAMA_YARIM:${baseTurVal}`; entry.dersMode = "HASLAMA"; entry.juz = 1; entry.sayfa = 1; entry.hafizPages = 10; entry.tur = baseTurVal; entry.status = isControl ? "Izin" : ""; entry.showHaslamaSubmenu = false; entry.showYeniSubmenu = false;
          renderGunlukDetailPage();
        });
        choiceBox.querySelector('[data-act="haslama-tam"]').addEventListener("click", () => {
          entry.turChoice = `HASLAMA_TAM:${baseTurVal}`; entry.dersMode = "HASLAMA"; entry.juz = 1; entry.sayfa = 1; entry.hafizPages = 20; entry.tur = baseTurVal; entry.status = isControl ? "Izin" : ""; entry.showHaslamaSubmenu = false; entry.showYeniSubmenu = false;
          renderGunlukDetailPage();
        });
      } else if (entry.showYeniSubmenu) {
        choiceBox.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center;"><span class="tur-choice-title">📖 Kaç yeni sayfa eklenecek?</span><button type="button" class="tur-change-mini-btn" data-act="back-choice">← Geri</button></div><div class="tur-choice-grid"><button type="button" class="tur-choice-btn btn-pick-yeni" data-act="yeni-1"><span>1 Yeni Sayfa</span><small>Cüz 1 • Tur ${baseTurVal + 1}</small></button><button type="button" class="tur-choice-btn btn-pick-yeni" data-act="yeni-2"><span>2 Yeni Sayfa</span><small>Cüz 1 • Tur ${baseTurVal + 2}</small></button></div>`;
        choiceBox.querySelector('[data-act="back-choice"]').addEventListener("click", () => { entry.showYeniSubmenu = false; renderGunlukDetailPage(); });
        choiceBox.querySelector('[data-act="yeni-1"]').addEventListener("click", () => {
          entry.turChoice = `YENI_1:${baseTurVal}`; entry.dersMode = "YENI_SAYFA"; entry.juz = 1; entry.sayfa = 1; entry.hafizPages = 20; entry.tur = baseTurVal + 1; entry.status = isControl ? "Izin" : ""; entry.showYeniSubmenu = false;
          renderGunlukDetailPage();
        });
        choiceBox.querySelector('[data-act="yeni-2"]').addEventListener("click", () => {
          entry.turChoice = `YENI_2:${baseTurVal}`; entry.dersMode = "YENI_SAYFA"; entry.juz = 1; entry.sayfa = 1; entry.hafizPages = 20; entry.tur = baseTurVal + 2; entry.status = isControl ? "Izin" : ""; entry.showYeniSubmenu = false;
          renderGunlukDetailPage();
        });
      } else {
        choiceBox.innerHTML = `<div class="tur-choice-title">📌 Yeni tur için program seçin:</div><div class="tur-choice-grid"><button type="button" class="tur-choice-btn btn-pick-haslama" data-act="open-haslama"><span>♨️ Haşlama</span><small>Yarım (2 Gün) veya Tam</small></button><button type="button" class="tur-choice-btn btn-pick-yeni" data-act="open-yeni"><span>📖 Yeni Sayfa</span><small>1 veya 2 Yeni Sayfa</small></button></div>`;
        choiceBox.querySelector('[data-act="open-haslama"]').addEventListener("click", () => {
          entry.showHaslamaSubmenu = true; entry.showYeniSubmenu = false; renderGunlukDetailPage();
        });
        choiceBox.querySelector('[data-act="open-yeni"]').addEventListener("click", () => {
          entry.showYeniSubmenu = true; entry.showHaslamaSubmenu = false; renderGunlukDetailPage();
        });
      }

      const postponeWrap = document.createElement("div");
      postponeWrap.className = "tur-postpone-wrap";
      postponeWrap.innerHTML = `<span class="tur-postpone-lbl">Bugün ders vermediyse (seçimi yarına bırak):</span>`;
      const pGrid = document.createElement("div");
      pGrid.className = "tur-postpone-grid";

      STATUS_OPTIONS.filter(o => o.key !== "Setor").forEach(opt => {
        const pBtn = document.createElement("button");
        pBtn.type = "button";
        const isAct = !holidayToday && entry.turChoice.startsWith("POSTPONE") && entry.status === opt.key;
        pBtn.className = "st-btn" + (isAct ? ` ${opt.cls}` : "");
        pBtn.textContent = opt.label;
        pBtn.addEventListener("click", () => {
          entry.turChoice = `POSTPONE:${baseTurVal}`; entry.status = opt.key; entry.juz = 30; entry.tur = baseTurVal;
          renderGunlukDetailPage();
          if (typeof onGunlukStatusTapAutoSave50 === "function") onGunlukStatusTapAutoSave50(st, opt);
        });
        pGrid.appendChild(pBtn);
      });
      postponeWrap.appendChild(pGrid);
      choiceBox.appendChild(postponeWrap);
      card.appendChild(choiceBox);
      frag.appendChild(card);
      return;
    }

    const activeStatus = isControl ? "Izin" : entry.status;
    const hasSavedLogToday = _logByDateSid.has(`${currentDate}__${sid}`);
    let nextInfoTag = "";
    if (hasSavedLogToday) {
      if (isHafizCard) {
        nextInfoTag = formatHafizNextTag(entry.juz, entry.sayfa, entry.hafizPages, activeStatus);
      } else if (isHaslamaCard) {
        nextInfoTag = formatHaslamaNextTag(entry.juz, entry.sayfa, entry.hafizPages, activeStatus);
      } else if (activeStatus === "Setor") {
        nextInfoTag = entry.juz >= 30 ? " • 🎉 Tur Bitti" : ` • Yarın: Cüz ${entry.juz + 1}`;
      } else if (activeStatus) {
        nextInfoTag = ` • Yarın: Cüz ${entry.juz}`;
      }
    }
    const tagExtra = isControl ? " • 3 Aylık Kontrolü (İzin)" : (sched ? ` • ${sched.note || "Tatil"}` : "");
    let choiceModeLabel = "";
    if (!isHafizCard) {
      if (entry.turChoice && entry.turChoice.startsWith("YENI_1")) choiceModeLabel = "1 Yeni Sayfa • ";
      else if (entry.turChoice && entry.turChoice.startsWith("YENI_2")) choiceModeLabel = "2 Yeni Sayfa • ";
    }

    const top = document.createElement("div");
    top.className = "student-top";

    const leftNameWrap = document.createElement("div");
    leftNameWrap.style.cssText = "display:flex; align-items:center; gap:8px; flex-wrap:wrap;";
    const modeBadgeHtml = isHafizCard
      ? `<span class="hafiz-badge">👑 HAFIZ</span>`
      : (isHaslamaCard ? `<span class="haslama-badge">${isHalfHaslama ? "♨️ HAŞLAMA • YARIM" : "♨️ HAŞLAMA"}</span>` : "");
    leftNameWrap.innerHTML = `<span class="student-name">${idx + 1}. ${escHtml(st.name)}</span>` + modeBadgeHtml;

    const rightPillWrap = document.createElement("div");
    rightPillWrap.style.cssText = "display:flex; align-items:center; gap:6px; flex-wrap:wrap;";
    const pillSpan = document.createElement("span");
    pillSpan.className = "juz-tur-pill" + (isHafizCard ? " pill-hafiz" : (isHaslamaCard ? " pill-haslama" : ""));
    pillSpan.textContent = isHafizCard
      ? `${formatHafizPillBase(entry.juz, entry.sayfa, entry.hafizPages)}${nextInfoTag}${tagExtra}`
      : (isHaslamaCard
        ? `${formatHaslamaPillBase(entry.juz, entry.sayfa, entry.hafizPages, entry.tur)}${nextInfoTag}${tagExtra}`
        : `${choiceModeLabel}Cüz ${entry.juz} • Tur ${entry.tur}${nextInfoTag}${tagExtra}`);
    rightPillWrap.appendChild(pillSpan);

    if (entry.needsTurChoice) {
      const changeBtn = document.createElement("button");
      changeBtn.type = "button";
      changeBtn.className = "tur-change-mini-btn";
      changeBtn.textContent = "↺ Değiştir";
      changeBtn.addEventListener("click", () => {
        entry.turChoice = ""; entry.status = ""; entry.juz = 30;
        entry.tur = Math.max(1, Number(entry.baseTur) || Number(st.tur) || 1);
        entry.showYeniSubmenu = false;
        entry.showHaslamaSubmenu = false;
        renderGunlukDetailPage();
      });
      rightPillWrap.appendChild(changeBtn);
    }

    top.appendChild(leftNameWrap);
    top.appendChild(rightPillWrap);

    const grpRow = document.createElement("div");
    grpRow.className = "status-group";
    const btnRefs = [];

    STATUS_OPTIONS.forEach(opt => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "st-btn" + (!holidayToday && activeStatus === opt.key ? ` ${opt.cls}` : "");
      btn.textContent = opt.label;
      btn.dataset.statusKey = opt.key;
      btn.addEventListener("click", () => {
        entry.status = opt.key;
        if (entry.turChoice === "TOPLU_TAKRIR") entry.turChoice = "";
        if (entry.backfillAnchor) {
          const bf = computeBackfillJuzTur(entry.backfillAnchor, opt.key);
          entry.juz = bf.juz; entry.tur = bf.tur; entry.sayfa = bf.sayfa; entry.hafizPages = bf.hafizPages; entry.dersMode = bf.dersMode;
          if (entry.dersMode === "HAFIZ") {
            const nxtLbl = entry.backfillAnchor.hafizPages >= 20
              ? `Cüz ${entry.backfillAnchor.juz}`
              : `Cüz ${entry.backfillAnchor.juz} (${formatHafizRange(entry.backfillAnchor.sayfa, entry.backfillAnchor.hafizPages)})`;
            pillSpan.textContent = `${formatHafizPillBase(entry.juz, entry.sayfa, entry.hafizPages)} • Sonraki: ${nxtLbl}${tagExtra}`;
          } else if (entry.dersMode === "HASLAMA" && entry.hafizPages === 10) {
            const nxtLbl = `Cüz ${entry.backfillAnchor.juz} (${formatHaslamaYari(entry.backfillAnchor.sayfa)})`;
            pillSpan.textContent = `${formatHaslamaPillBase(entry.juz, entry.sayfa, 10, entry.tur)} • Sonraki: ${nxtLbl}${tagExtra}`;
          } else {
            pillSpan.textContent = `${choiceModeLabel}Cüz ${entry.juz} • Tur ${entry.tur} • Sonraki: Cüz ${entry.backfillAnchor.juz}${tagExtra}`;
          }
        }
        if (!holidayToday) {
          btnRefs.forEach(b => {
            b.classList.remove("active-setor", "active-vermeyen", "active-izin", "active-hasta");
            if (b.dataset.statusKey === opt.key) b.classList.add(opt.cls);
          });
        }
        $("waPreview").textContent = buildWhatsAppMessage();
        if (typeof onGunlukStatusTapAutoSave50 === "function") onGunlukStatusTapAutoSave50(st, opt);
      });
      btnRefs.push(btn);
      grpRow.appendChild(btn);
    });

    card.appendChild(top);
    card.appendChild(grpRow);
    frag.appendChild(card);
  });

  listEl.appendChild(frag);
  $("waPreview").textContent = buildWhatsAppMessage();
}

$("missingDatesBox").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-fill-date]");
  if (!btn) return;
  try {
    const dt = btn.getAttribute("data-fill-date");
    await loadData(dt, false);
    if (isGroupHafizlikB(selectedGunlukGroupId)) await ensureWeekStartMonthLoadedForDate(dt);
    renderGunlukDetailPage();
  } catch (err) { showToast(err.message); }
});

function buildWhatsAppMessage() {
  const grp = getGroupObj(selectedGunlukGroupId);
  const flower = getGroupFlower(selectedGunlukGroupId);
  const list = getStudentsByGroup(selectedGunlukGroupId);
  const noteVal = (sinavNotes[`${selectedGunlukGroupId}__${currentDate}`] || "").trim();
  const isTakrirToday = isTopluTakrirActiveFor(selectedGunlukGroupId, currentDate);

  const lines = [
    `${flower}${formatTurkishDate(currentDate)}${flower}`,
    `${EMOJI.teacher}: ${grp.leader || "Hoca"}`,
    isTakrirToday ? `🔁 Toplu Takrir (Hafızlık B) :` : `ders veren :`
  ];
  list.forEach((st, idx) => {
    const entry = dailyEntries[st.id] || { status: "" };
    const sched = getScheduleMatchForStudentOnDate(st, currentDate);
    const effKey = (sched && sched.type === "KONTROL_3AY") ? "Izin" : entry.status;
    let statusStr = "⏳";
    if (effKey === "Setor") statusStr = EMOJI.setor;
    else if (effKey === "Tidak Setor") statusStr = EMOJI.vermeyen;
    else if (effKey === "Izin") statusStr = EMOJI.izin;
    else if (effKey === "Sakit") statusStr = EMOJI.hasta;

    let extraTakrir = "";
    if (isTakrirToday) {
      const ti = getStudentWeeklyTakrirInfo(st, selectedGunlukGroupId, currentDate);
      if (ti.count > 0) extraTakrir = ` (${ti.rangeLabel})`;
    }
    lines.push(`${idx + 1}. ${st.name}${extraTakrir}${statusStr}`);
  });
  if (noteVal) lines.push("", `📝 Not: ${noteVal}`);
  return lines.join("\n");
}

function collectSelectedGunlukRecords() {
  const list = getStudentsByGroup(selectedGunlukGroupId);
  const isTakrirToday = isTopluTakrirActiveFor(selectedGunlukGroupId, currentDate);
  const records = [];
  list.forEach(st => {
    const sid = st.id;
    const fallbackMode = normalizeDersMode(st.dersMode);
    const entry = dailyEntries[sid] || { status: "", juz: st.juz || 1, tur: st.tur || 1, sayfa: st.sayfa || 1, hafizPages: st.hafizPages || 20, dersMode: fallbackMode, needsTurChoice: false, baseTur: st.tur || 1, turChoice: "" };
    const sched = getScheduleMatchForStudentOnDate(st, currentDate);
    const isControl = sched && sched.type === "KONTROL_3AY";
    const finalStatus = isControl ? "Izin" : (entry.status || "");
    if (finalStatus) {
      const mode = normalizeDersMode(entry.dersMode);
      const hPages = mode === "HAFIZ"
        ? normalizeHafizPages(entry.hafizPages, 5)
        : (mode === "HASLAMA" ? normalizeHaslamaPages(entry.hafizPages, 20) : 20);
      const syf = mode === "HAFIZ"
        ? Math.min(20, Math.max(1, Number(entry.sayfa) || 1))
        : (mode === "HASLAMA" ? snapHaslamaSayfa(entry.sayfa, hPages) : 1);
      let turChoiceVal = isTakrirToday ? "TOPLU_TAKRIR" : (mode === "HAFIZ" ? "" : (entry.turChoice || ""));
      if (!isTakrirToday && turChoiceVal === "TOPLU_TAKRIR") turChoiceVal = "";
      if (!isTakrirToday && mode !== "HAFIZ" && isControl && entry.needsTurChoice && !turChoiceVal) {
        turChoiceVal = `POSTPONE:${entry.baseTur || st.tur || 1}`;
      }
      records.push({
        id: sid,
        name: st.name,
        status: finalStatus,
        juz: Math.min(30, Math.max(1, Number(entry.juz || st.juz) || 1)),
        tur: Math.max(1, Number(entry.tur || st.tur) || 1),
        sayfa: syf,
        hafizPages: hPages,
        dersMode: mode,
        turChoice: turChoiceVal
      });
    }
  });
  return { records, totalCount: list.length };
}

function renderTalebeDetailPage() {
  if (!selectedTalebeGroupId) return;
  const grp = getGroupObj(selectedTalebeGroupId);
  const flower = getGroupFlower(selectedTalebeGroupId);

  $("talebeDetailTitle").textContent = `👥 ${flower} ${grp.title}`;
  $("talebeGroupLabel").textContent = `${flower} ${grp.title} Talebe Listesi`;
  const hocaInp = $("talebeHocaInput");
  hocaInp.value = grp.leader || "";
  hocaInp.oninput = () => { grp.leader = hocaInp.value; grp._dirty = true; _statsCache.clear(); };

  const list = getStudentsByGroup(selectedTalebeGroupId);
  const tList = $("talebeList");
  tList.innerHTML = "";

  if (!list.length) {
    tList.innerHTML = `<div class="student-card">Bu grupta talebe yok. '+ Talebe Ekle' butonuna basın.</div>`;
    return;
  }

  const todayStr = getTodayISO();
  function describeHint(st) {
    const tLog = _logByDateSid.get(`${todayStr}__${st.id}`);
    const curJ = Math.min(30, Math.max(1, Number(st.juz) || 1));
    const mode = normalizeDersMode(st.dersMode);

    if (mode === "HAFIZ") {
      const hPages = normalizeHafizPages(st.hafizPages, 5);
      const curS = snapSayfaForTarget(st.sayfa, hPages);
      const targetLbl = formatHafizPillBase(curJ, curS, hPages);
      if (tLog) {
        if (st._realignLogs) {
          if (tLog.status === "Setor") {
            const prev = rewindHafizPosition(curJ, curS, hPages);
            return `🔄 Kaydedince ➔ Bugün (Verdi): ${formatHafizPillBase(prev.juz, prev.sayfa, hPages)} • Yarın: ${targetLbl}`;
          }
          const stLbl = tLog.status === "Tidak Setor" ? "Vermedi" : (tLog.status === "Izin" ? "İzinli" : "Hasta");
          return `🔄 Kaydedince ➔ Bugün (${stLbl}): ${targetLbl} • Yarın: ${targetLbl}`;
        }
        const actualJ = Math.min(30, Math.max(1, Number(tLog.juz) || curJ));
        const actualP = normalizeHafizPages(tLog.hafizPages || hPages, hPages);
        const actualS = Math.min(20, Math.max(1, Number(tLog.sayfa) || curS));
        const actualLbl = formatHafizPillBase(actualJ, actualS, actualP);
        if (tLog.status === "Setor") return `✅ Bugün verildi: ${actualLbl} ➔ Yarınki Hedef: ${targetLbl}`;
        const stLbl = tLog.status === "Tidak Setor" ? "Vermedi" : (tLog.status === "Izin" ? "İzinli" : "Hasta");
        return `📌 Bugün (${stLbl}): ${actualLbl} ➔ Sıradaki Hedef: ${targetLbl}`;
      }
      return `👑 Bugün okunacak hedef: ${targetLbl}`;
    }

    const curT = Math.max(1, Number(st.tur) || 1);
    if (st.awaitingTurChoice) return `🎉 Tur ${curT} (Cüz 30) tamamlandı • Sıradaki derste Haşlama / Yeni Sayfa seçilecek`;

    if (mode === "HASLAMA" && Number(st.hafizPages) === 10) {
      const curS = snapHaslamaSayfa(st.sayfa, 10);
      const targetLbl = formatHaslamaPillBase(curJ, curS, 10, curT);
      if (tLog) {
        if (st._realignLogs) {
          if (tLog.status === "Setor") {
            const prev = rewindHaslamaPosition(curJ, curS, 10);
            return `🔄 Kaydedince ➔ Bugün (Verdi): Cüz ${prev.juz} (${formatHaslamaYari(prev.sayfa)}) • Yarın: ${targetLbl}`;
          }
          const stLbl = tLog.status === "Tidak Setor" ? "Vermedi" : (tLog.status === "Izin" ? "İzinli" : "Hasta");
          return `🔄 Kaydedince ➔ Bugün (${stLbl}): ${targetLbl} • Yarın: ${targetLbl}`;
        }
        const actualJ = Math.min(30, Math.max(1, Number(tLog.juz) || curJ));
        const actualP = normalizeHaslamaPages(tLog.hafizPages ?? 10, 10);
        const actualS = snapHaslamaSayfa(tLog.sayfa ?? curS, actualP);
        const actualLbl = actualP === 10 ? `Cüz ${actualJ} (${formatHaslamaYari(actualS)})` : `Cüz ${actualJ}`;
        if (tLog.status === "Setor") return `✅ Bugün verildi: ${actualLbl} ➔ Yarınki Hedef: ${targetLbl}`;
        const stLbl = tLog.status === "Tidak Setor" ? "Vermedi" : (tLog.status === "Izin" ? "İzinli" : "Hasta");
        return `📌 Bugün (${stLbl}): ${actualLbl} ➔ Sıradaki Hedef: ${targetLbl}`;
      }
      return `♨️ Bugün okunacak hedef (Yarım): ${targetLbl}`;
    }

    if (tLog) {
      if (st._realignLogs) {
        if (tLog.status === "Setor") return `🔄 Kaydedince ➔ Bugün (Verdi): Cüz ${curJ > 1 ? curJ - 1 : 30} • Yarın: Cüz ${curJ} • Tur ${curT}`;
        const stLbl = tLog.status === "Tidak Setor" ? "Vermedi" : (tLog.status === "Izin" ? "İzinli" : "Hasta");
        return `🔄 Kaydedince ➔ Bugün (${stLbl}): Cüz ${curJ} • Yarın: Cüz ${curJ} • Tur ${curT}`;
      }
      const actualJ = Math.min(30, Math.max(1, Number(tLog.juz) || curJ));
      if (tLog.status === "Setor") return `✅ Bugün verildi: Cüz ${actualJ} ➔ Yarınki Hedef: Cüz ${curJ} • Tur ${curT}`;
      const stLbl = tLog.status === "Tidak Setor" ? "Vermedi" : (tLog.status === "Izin" ? "İzinli" : "Hasta");
      return `📌 Bugün (${stLbl}): Cüz ${actualJ} ➔ Sıradaki Hedef: Cüz ${curJ} • Tur ${curT}`;
    }
    return `${mode === "HASLAMA" ? "♨️" : "📖"} Bugün okunacak hedef: Cüz ${curJ} • Tur ${curT}`;
  }

  const frag = document.createDocumentFragment();
  list.forEach(st => {
    st.dersMode = normalizeDersMode(st.dersMode);
    const isHafiz = st.dersMode === "HAFIZ";
    const isHaslama = st.dersMode === "HASLAMA";
    const hPages = isHafiz
      ? normalizeHafizPages(st.hafizPages, 5)
      : (isHaslama ? normalizeHaslamaPages(st.hafizPages, 20) : 20);
    const curSayfa = isHafiz
      ? snapSayfaForTarget(st.sayfa, hPages)
      : (isHaslama ? snapHaslamaSayfa(st.sayfa, hPages) : 1);

    let sayfaSlotsHtml = "";
    if (isHafiz) {
      if (hPages === 5) {
        sayfaSlotsHtml = [1, 6, 11, 16].map(s => `<button type="button" class="hafiz-chip-btn btn-h-sayfa ${curSayfa === s ? "active" : ""}" data-sayfa="${s}">${s}–${s + 4}</button>`).join("");
      } else if (hPages === 10) {
        sayfaSlotsHtml = [1, 11].map(s => `<button type="button" class="hafiz-chip-btn btn-h-sayfa ${curSayfa === s ? "active" : ""}" data-sayfa="${s}">${s}–${s + 9}</button>`).join("");
      } else {
        sayfaSlotsHtml = `<span class="juz-tur-pill pill-hafiz">Tam Cüz (20 Sayfa)</span>`;
      }
    }

    const card = document.createElement("div");
    card.className = "student-card" + (isHafiz ? " card-hafiz" : (isHaslama ? " card-haslama" : ""));
    card.innerHTML = `
      <div class="talebe-edit-row ${isHafiz ? "talebe-edit-row-hafiz" : ""}">
        <div><span class="field-lbl">Ad Soyad</span><input type="text" class="t-name" style="width:100%;" value="${escHtml(st.name)}" placeholder="Ad Soyad" /></div>
        <div><span class="field-lbl">Veli WA No</span><input type="tel" class="t-wa" style="width:100%;" value="${escHtml(st.waPhone || "")}" placeholder="88017..." /></div>
        <div><span class="field-lbl">Sıradaki Cüz</span><input type="number" min="1" max="30" class="t-juz" style="width:100%;" value="${st.juz || 1}" /></div>
        ${isHafiz ? "" : `<div><span class="field-lbl">Tur</span><input type="number" min="1" max="99" class="t-tur" style="width:100%;" value="${st.tur || 1}" /></div>`}
        <div><button type="button" class="btn-del" title="Talebe Sil">🗑️</button></div>
      </div>
      <div class="t-hint-line" style="font-size:0.76rem; font-weight:700; color:${isHafiz ? "#8c5a08" : (isHaslama ? "#9a3412" : "var(--emerald)")}; padding-top:2px;">${describeHint(st)}</div>
      <div class="t-photo-bar">
        <div class="t-photo-left">
          ${st.photoUrl
            ? `<img src="${escHtml(st.photoUrl)}" alt="" class="t-photo-thumb" />`
            : `<span class="t-photo-placeholder">📷</span>`}
          <span class="t-photo-label">${st.photoUrl ? "TV Profil Fotoğrafı Hazır" : "TV Panosu Fotoğrafı (İsteğe Bağlı)"}</span>
        </div>
        <div class="t-photo-actions">
          <label class="t-photo-btn">📷 ${st.photoUrl ? "Değiştir" : "Ekle"}<input type="file" accept="image/*" class="t-photo-inp sr-only" /></label>
          ${st.photoUrl ? `<button type="button" class="t-photo-del-btn" title="Fotoğrafı Kaldır">✕</button>` : ""}
        </div>
      </div>
      ${isHafiz ? `
        <div class="hafiz-config-row">
          <div class="hafiz-config-group">
            <span class="field-lbl" style="margin:0;">Günlük Hedef:</span>
            <div class="hafiz-chip-group">
              <button type="button" class="hafiz-chip-btn btn-h-pages ${hPages === 5 ? "active" : ""}" data-pages="5">5 Sayfa</button>
              <button type="button" class="hafiz-chip-btn btn-h-pages ${hPages === 10 ? "active" : ""}" data-pages="10">10 Sayfa</button>
              <button type="button" class="hafiz-chip-btn btn-h-pages ${hPages === 20 ? "active" : ""}" data-pages="20">1 Cüz</button>
            </div>
          </div>
          <div class="hafiz-config-group">
            <span class="field-lbl" style="margin:0;">Sıradaki Sayfa:</span>
            <div class="hafiz-chip-group">${sayfaSlotsHtml}</div>
          </div>
        </div>
      ` : ""}
      ${isHaslama ? `
        <div class="haslama-config-row">
          <div class="hafiz-config-group">
            <span class="field-lbl" style="margin:0; color:#9a3412;">Haşlama Hızı:</span>
            <div class="hafiz-chip-group">
              <button type="button" class="haslama-chip-btn btn-hs-pages ${hPages === 10 ? "active" : ""}" data-hs-pages="10">Yarım (2 Gün / Cüz)</button>
              <button type="button" class="haslama-chip-btn btn-hs-pages ${hPages === 20 ? "active" : ""}" data-hs-pages="20">Tam (Full)</button>
            </div>
          </div>
          ${hPages === 10 ? `
          <div class="hafiz-config-group">
            <span class="field-lbl" style="margin:0; color:#9a3412;">Sıradaki Yarı:</span>
            <div class="hafiz-chip-group">
              <button type="button" class="haslama-chip-btn btn-hs-sayfa ${curSayfa === 1 ? "active" : ""}" data-hs-sayfa="1">1. Yarı</button>
              <button type="button" class="haslama-chip-btn btn-hs-sayfa ${curSayfa === 11 ? "active" : ""}" data-hs-sayfa="11">2. Yarı</button>
            </div>
          </div>` : ""}
        </div>
      ` : ""}
      <div class="talebe-mode-row">
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="field-lbl" style="margin:0;">Program Durumu:</span>
          ${!isHafiz && st.awaitingTurChoice ? `<span class="juz-tur-pill" style="background:#dcfce7; border-color:#4ade80; color:#14532d;">🎉 Tur Seçimi Bekliyor</span>` : ""}
        </div>
        <div class="talebe-mode-btns">
          <button type="button" class="mode-toggle-btn btn-mode-yeni ${!isHaslama && !isHafiz ? "active-mode-yeni" : ""}">📖 Yeni Sayfa</button>
          <button type="button" class="mode-toggle-btn btn-mode-haslama ${isHaslama ? "active-mode-haslama" : ""}">♨️ Haşlama</button>
          <button type="button" class="mode-toggle-btn btn-mode-hafiz ${isHafiz ? "active-mode-hafiz" : ""}">👑 Hafız</button>
        </div>
      </div>
    `;
    const hintEl = card.querySelector(".t-hint-line");
    card.querySelector(".t-name").addEventListener("input", e => { st.name = e.target.value; st._dirty = true; _statsCache.clear(); });
    const phInp = card.querySelector(".t-photo-inp");
    if (phInp) {
      phInp.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        try {
          st.photoUrl = await compressImageFileToDataUrl(f, 240, 240, 0.78, true);
          st._dirty = true;
          renderTalebeDetailPage();
          showToast("📷 Fotoğraf eklendi — kaydetmeyi unutmayın!");
        } catch (err) {
          showToast("⚠️ Fotoğraf okunamadı: " + (err.message || err));
        }
      });
    }
    const phDel = card.querySelector(".t-photo-del-btn");
    if (phDel) {
      phDel.addEventListener("click", () => {
        st.photoUrl = "";
        st._dirty = true;
        renderTalebeDetailPage();
      });
    }
    card.querySelector(".t-wa").addEventListener("input", e => { st.waPhone = e.target.value; st._dirty = true; });
    card.querySelector(".t-juz").addEventListener("input", e => {
      st.juz = Math.min(30, Math.max(1, Number(e.target.value) || 1));
      st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
      hintEl.textContent = describeHint(st);
    });
    const turInp = card.querySelector(".t-tur");
    if (turInp) {
      turInp.addEventListener("input", e => {
        st.tur = Math.max(1, Number(e.target.value) || 1);
        st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
        hintEl.textContent = describeHint(st);
      });
    }
    card.querySelectorAll(".btn-h-pages").forEach(btn => {
      btn.addEventListener("click", () => {
        const nextP = normalizeHafizPages(btn.getAttribute("data-pages"), 5);
        st.hafizPages = nextP;
        st.sayfa = snapSayfaForTarget(st.sayfa, nextP);
        st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
        renderTalebeDetailPage();
      });
    });
    card.querySelectorAll(".btn-h-sayfa").forEach(btn => {
      btn.addEventListener("click", () => {
        st.sayfa = snapSayfaForTarget(btn.getAttribute("data-sayfa"), st.hafizPages);
        st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
        renderTalebeDetailPage();
      });
    });
    card.querySelectorAll(".btn-hs-pages").forEach(btn => {
      btn.addEventListener("click", () => {
        const nextP = normalizeHaslamaPages(btn.getAttribute("data-hs-pages"), 20);
        st.hafizPages = nextP;
        st.sayfa = snapHaslamaSayfa(st.sayfa, nextP);
        st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
        renderTalebeDetailPage();
      });
    });
    card.querySelectorAll(".btn-hs-sayfa").forEach(btn => {
      btn.addEventListener("click", () => {
        st.sayfa = snapHaslamaSayfa(btn.getAttribute("data-hs-sayfa"), 10);
        st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
        renderTalebeDetailPage();
      });
    });
    card.querySelector(".btn-mode-yeni").addEventListener("click", () => {
      st.dersMode = "YENI_SAYFA"; st.sayfa = 1; st.hafizPages = 20; st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
      renderTalebeDetailPage();
    });
    card.querySelector(".btn-mode-haslama").addEventListener("click", () => {
      const nextP = (st.dersMode === "HASLAMA") ? normalizeHaslamaPages(st.hafizPages, 20) : 20;
      st.dersMode = "HASLAMA"; st.hafizPages = nextP; st.sayfa = snapHaslamaSayfa(st.sayfa, nextP); st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
      renderTalebeDetailPage();
    });
    card.querySelector(".btn-mode-hafiz").addEventListener("click", () => {
      const nextP = (st.dersMode === "HAFIZ") ? normalizeHafizPages(st.hafizPages, 5) : 5;
      st.dersMode = "HAFIZ"; st.hafizPages = nextP; st.sayfa = snapSayfaForTarget(st.sayfa, nextP); st.awaitingTurChoice = false; st._realignLogs = true; st._dirty = true;
      renderTalebeDetailPage();
    });
    card.querySelector(".btn-del").addEventListener("click", () => {
      deletedStudentIds.push(st.id);
      students = students.filter(x => x.id !== st.id);
      rebuildIndexes();
      renderTalebeDetailPage();
      showToast("Talebe listeden çıkarıldı (Kaydet'e basın)");
    });
    frag.appendChild(card);
  });
  tList.appendChild(frag);
}

function computeMonthlyStatsForStudent(student, ym) {
  const cacheKey = `${student.id}__${ym}__${student.group}__${allLogs.length}__${holidays.length}__${monthlyHistory.length}`;
  if (_statsCache.has(cacheKey)) return _statsCache.get(cacheKey);

  const stLogs = _logsByStudentSorted.get(student.id) || [];
  let hasLogsForMonth = false, verdi = 0, vermedi = 0, hususi = 0;
  for (let i = 0; i < stLogs.length; i++) {
    const l = stLogs[i];
    if (l.date.slice(0, 7) !== ym) continue;
    hasLogsForMonth = true;
    if (parseISO(l.date).getDay() === 0) continue;
    const sched = getScheduleMatchForStudentOnDate(student, l.date);
    if (sched && sched.type === "KONTROL_3AY") { hususi++; continue; }
    if (sched && sched.type === "TATIL") continue;
    if (l.status === "Setor" || l.status === "Verdi") verdi++;
    else if (l.status === "Tidak Setor" || l.status === "Vermedi") vermedi++;
    else if (l.status === "Izin" || l.status === "Sakit" || l.status === "Hususi") hususi++;
  }

  if (hasLogsForMonth) {
    const res = { verdi, vermedi, hususi, totalWorkDays: verdi + vermedi + hususi };
    _statsCache.set(cacheKey, res);
    return res;
  }

  const targetNorm = normName(student.name);
  const mh = monthlyHistory.find(m => m.month === ym && !String(m.group || "").startsWith("HZ::") && ((m.studentId && m.studentId === student.id) || (targetNorm && normName(m.studentName) === targetNorm)));
  const res = mh
    ? { verdi: mh.verdi || 0, vermedi: mh.vermedi || 0, hususi: mh.hususi || 0, totalWorkDays: (mh.verdi || 0) + (mh.vermedi || 0) + (mh.hususi || 0) }
    : { verdi: 0, vermedi: 0, hususi: 0, totalWorkDays: 0 };
  _statsCache.set(cacheKey, res);
  return res;
}

function buildBengaliParentReport(student, ym) {
  const grp = getGroupObj(student.group);
  const stats = computeMonthlyStatsForStudent(student, ym);
  return [
    `*ঝিনাইদহ ফারুকিয়া*`,
    `*হিফজ বিভাগ*`,
    `মাসিক পড়া মূল্যায়ন প্রতিবেদন ${formatBengaliMonthYear(ym)}`,
    ``,
    `শিক্ষার্থীর নাম: *${transliterateLatinToBengali(student.name || "")}*`,
    ``,
    `*মোট কার্যদিবস: ${toBengaliDigits(stats.totalWorkDays)} দিন*`,
    `*নিয়মিত পড়া দিয়েছে: ${toBengaliDigits(stats.verdi)} দিন*`,
    `*পড়া দিতে পারেনি: ${toBengaliDigits(stats.vermedi)} দিন*`,
    `*বিশেষ কারণে ক্লাসে অনুপস্থিত: ${toBengaliDigits(stats.hususi)} দিন*`,
    ``,
    `বিশেষ অনুরোধ: পড়াশোনায় মনোযোগ ও নিয়মিত পড়ার অভ্যাস ফেরাতে বেশি বেশি আল্লাহর সাহায্য চাওয়া, ব্যক্তিগত আমল বৃদ্ধি, প্রতিদিনের পড়া প্রতিদিন শেষ না করে ঘুমাতে না যাওয়া। অভিভাবক তদারকি ও সহযোগিতা প্রয়োজন।`,
    ``,
    `ধন্যবাদ,`,
    `_${grp && grp.leader ? grp.leader : "Hoca"}_`
  ].join("\n");
}

function openWhatsAppWithMessage(msg, rawPhone) {
  if (!msg || !msg.trim()) return;
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg); } catch (_) {}
  const cleanPhone = String(rawPhone || "").replace(/[^\d]/g, "");
  const url = cleanPhone
    ? `https://api.whatsapp.com/send?phone=${encodeURIComponent(cleanPhone)}&text=${encodeURIComponent(msg)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

function renderRaporStudentsPage() {
  if (!selectedRaporGroupId) return;
  const grp = getGroupObj(selectedRaporGroupId);
  const flower = getGroupFlower(selectedRaporGroupId);
  const list = getStudentsByGroup(selectedRaporGroupId);

  $("raporStudentsTitle").textContent = `📊 ${flower} ${grp.title} • Talebe Listesi`;
  const rList = $("raporStudentList");
  if (!list.length) {
    rList.innerHTML = `<div class="student-card">Bu grupta talebe bulunmuyor.</div>`;
    return;
  }

  rList.innerHTML = list.map((st, idx) => {
    const s = computeMonthlyStatsForStudent(st, selectedRaporMonth);
    const esid = escHtml(st.id);
    return `<div class="rapor-student-card"><div class="student-top"><span class="student-name">${idx + 1}. ${escHtml(st.name)}</span><span class="juz-tur-pill">${st.waPhone ? `WA: ${escHtml(st.waPhone)}` : "WA No Yok"}</span></div><div class="rapor-stats-row"><div class="rapor-stat-chip">✅ Verdi: ${s.verdi}</div><div class="rapor-stat-chip">❌ Vermedi: ${s.vermedi}</div><div class="rapor-stat-chip">📌 Hususi Durum: ${s.hususi}</div></div><div class="rapor-actions-row"><button type="button" class="st-btn" data-open-rapor="${esid}">📄 Raporu Aç</button><button type="button" class="btn btn-wa btn-sm" data-wa-rapor="${esid}">📲 WA Gönder</button></div></div>`;
  }).join("");
}

$("raporStudentList").addEventListener("click", (e) => {
  const openBtn = e.target.closest("[data-open-rapor]");
  if (openBtn) {
    selectedRaporStudentId = openBtn.getAttribute("data-open-rapor");
    renderRaporDetailPage();
    navigateTo(pageRaporDetail);
    return;
  }
  const waBtn = e.target.closest("[data-wa-rapor]");
  if (waBtn) {
    const st = students.find(s => s.id === waBtn.getAttribute("data-wa-rapor"));
    if (st) openWhatsAppWithMessage(buildBengaliParentReport(st, selectedRaporMonth), st.waPhone);
  }
});

function renderRaporDetailPage() {
  const st = students.find(s => s.id === String(selectedRaporStudentId));
  if (!st) return;
  $("raporDetailTitle").textContent = `📊 ${st.name}`;
  $("raporWaPhoneInput").value = st.waPhone || "";
  $("bengaliReportPreview").textContent = buildBengaliParentReport(st, selectedRaporMonth);
}

async function renderDashboardPage() {
  const ym = dashMonthInput.value || getTodayISO().slice(0, 7);
  if (!loadedMonthsSet.has(ym)) {
    await ensureMonthLogsLoaded(ym, false).catch(() => {});
  }

  const filterG = dashGroupFilter.value || "ALL";
  const hafGroups = getHafizlikGroups();
  const targetGroups = filterG === "ALL" ? hafGroups : hafGroups.filter(g => g.id === filterG);

  let sumVerdi = 0, sumVermedi = 0, barsHtml = "";
  targetGroups.forEach(grp => {
    const gStudents = getStudentsByGroup(grp.id);
    let gVerdi = 0, gVermedi = 0;
    gStudents.forEach(st => {
      const c = computeMonthlyStatsForStudent(st, ym);
      gVerdi += c.verdi; gVermedi += c.vermedi;
    });
    sumVerdi += gVerdi; sumVermedi += gVermedi;
    const tot = gVerdi + gVermedi;
    const pct = tot > 0 ? Math.round((gVerdi / tot) * 100) : 0;

    const prevMonths = [...new Set(monthlyHistory.filter(m => m.group === grp.id && m.month < ym).map(m => m.month))]
      .sort().slice(-2).map(mKey => {
        const rowsM = monthlyHistory.filter(r => r.group === grp.id && r.month === mKey);
        const sM = rowsM.reduce((a, b) => a + (b.verdi || 0), 0);
        const vM = rowsM.reduce((a, b) => a + (b.vermedi || 0), 0);
        return `${mKey}: %${(sM + vM) > 0 ? Math.round((sM / (sM + vM)) * 100) : 0}`;
      });

    barsHtml += `<div class="bar-row"><div class="bar-meta"><span>${escHtml(getGroupFlower(grp.id))} ${escHtml(grp.title)} (%${pct} • Verdi ${gVerdi} / Vermedi ${gVermedi})</span><span>${prevMonths.length ? prevMonths.join(" • ") : ym}</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div></div>`;
  });
  $("groupChartBars").innerHTML = barsHtml;

  const totalAll = sumVerdi + sumVermedi;
  $("kpiSetorVal").textContent = String(sumVerdi);
  $("kpiVermeyenVal").textContent = String(sumVermedi);
  $("kpiRateVal").textContent = `%${totalAll > 0 ? Math.round((sumVerdi / totalAll) * 100) : 0}`;

  const poolStudents = filterG === "ALL" ? students : getStudentsByGroup(filterG);
  const ranked = poolStudents
    .map(st => {
      const c = computeMonthlyStatsForStudent(st, ym);
      const denom = c.verdi + c.vermedi;
      return { student: st, ...c, consistency: denom > 0 ? c.verdi / denom : 0 };
    })
    .sort((a, b) => (b.verdi - a.verdi) || (b.consistency - a.consistency) || (a.vermedi - b.vermedi));

  $("rankListBox").innerHTML = ranked.length
    ? ranked.map((item, idx) => {
        const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`;
        return `<div class="rank-item"><span>${medal} ${escHtml(item.student.name)} <small style="opacity:0.75;">(${escHtml(item.student.group)})</small></span><span>✅ ${item.verdi} • ❌ ${item.vermedi} • %${Math.round(item.consistency * 100)}</span></div>`;
      }).join("")
    : `<div class="rank-item">Veri bulunamadı.</div>`;
}

// --- HAZIRLIK (DERS TAKİBİ • TAKİBAT DERS MENÜSÜ & EZBER • TALEBELER) ---
let selectedHazirlikGroupId = "";
let hazirlikActiveView = "yoklama"; // "groups-yoklama" | "groups-talebeler" | "yoklama" | "takibat-menu" | "takibat-detail" | "talebeler"
let selectedHazirlikSubjectKey = "";
let selectedEzberGroupFilter = "ALL";

function normalizeHazirlikStudentRow(hs) {
  return {
    id: String(hs.id).trim(),
    name: String(hs.name || "").trim(),
    waPhone: String(hs.wa_phone ?? hs.waPhone ?? "").trim(),
    level: String(hs.level || "").trim(),
    pageNote: String(hs.page_note ?? hs.pageNote ?? "").trim(),
    groupId: String(hs.group_id ?? hs.groupId ?? "").trim(),
    photoUrl: String(hs.photo_url ?? hs.photoUrl ?? "").trim()
  };
}

function getEffectiveHazirlikGroupId() {
  const hzGroups = getHazirlikGroups();
  if (!hzGroups.length) {
    selectedHazirlikGroupId = "";
    return "";
  }
  if (selectedHazirlikGroupId === "ALL") return "ALL";
  if (selectedHazirlikGroupId && hzGroups.some(g => g.id === selectedHazirlikGroupId)) {
    return selectedHazirlikGroupId;
  }
  selectedHazirlikGroupId = hzGroups[0].id;
  return selectedHazirlikGroupId;
}

function getFilteredHazirlikStudents(overrideGroupId = null) {
  const hzGroups = getHazirlikGroups();
  const activeGid = overrideGroupId !== null ? overrideGroupId : getEffectiveHazirlikGroupId();
  if (!hzGroups.length || !activeGid || activeGid === "ALL") return hazirlikStudents;
  const firstGid = hzGroups[0].id;
  return hazirlikStudents.filter(hs => {
    const gid = (hs.groupId || "").trim();
    if (!gid) return activeGid === firstGid;
    return gid === activeGid;
  });
}

function renderHazirlikGroupSwitcher(barEl, activeVal, includeAll = true) {
  if (!barEl) return;
  const hzGroups = getHazirlikGroups();
  if (hzGroups.length <= 1) {
    barEl.classList.add("hidden");
    barEl.innerHTML = "";
    return;
  }
  barEl.classList.remove("hidden");
  let htmlStr = "";
  if (includeAll) {
    htmlStr += `<button type="button" class="hz-grp-btn${activeVal === "ALL" ? " active" : ""}" data-hz-grp="ALL">Tümü (${hazirlikStudents.length})</button>`;
  }
  htmlStr += hzGroups.map(g => {
    const cnt = hazirlikStudents.filter(hs => ((hs.groupId || "").trim() || hzGroups[0].id) === g.id).length;
    return `<button type="button" class="hz-grp-btn${activeVal === g.id ? " active" : ""}" data-hz-grp="${escHtml(g.id)}">${escHtml(g.flower || "🌱")} ${escHtml(g.title)} <small style="opacity:0.75;">(${cnt})</small></button>`;
  }).join("");
  barEl.innerHTML = htmlStr;
}

async function loadHazirlikForDate(hDate) {
  if (!isSupabaseConfigured()) return;
  try {
    const [stRows, logRows] = await Promise.all([
      sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note,group_id&order=id.asc")
        .catch(() => sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note&order=id.asc")),
      sbFetch(`/hazirlik_logs?log_date=eq.${hDate}&select=student_id,status,lesson_note`)
    ]);
    hazirlikStudents = (stRows || []).map(normalizeHazirlikStudentRow);
    const logMap = new Map();
    (logRows || []).forEach(l => logMap.set(String(l.student_id), l));
    hazirlikEntries = {};
    hazirlikStudents.forEach(hs => {
      const ex = logMap.get(hs.id);
      hazirlikEntries[hs.id] = { status: ex ? ex.status : "", lessonNote: (ex && ex.lesson_note) ? ex.lesson_note : "" };
    });
  } catch (_) {}
}

function setHazirlikView(viewName) {
  hazirlikActiveView = viewName;
  const viewIds = [
    "hazirlikGroupsPickView",
    "hazirlikYoklamaView",
    "hazirlikTakibatMenuView",
    "hazirlikTakibatDetailView",
    "hazirlikTalebelerView"
  ];
  const activeIdMap = {
    "groups-yoklama": "hazirlikGroupsPickView",
    "groups-talebeler": "hazirlikGroupsPickView",
    "yoklama": "hazirlikYoklamaView",
    "takibat-menu": "hazirlikTakibatMenuView",
    "takibat-detail": "hazirlikTakibatDetailView",
    "talebeler": "hazirlikTalebelerView"
  };
  const showId = activeIdMap[viewName] || "hazirlikYoklamaView";
  viewIds.forEach(id => {
    const el = $(id);
    if (el) el.classList.toggle("hidden", id !== showId);
  });

  const hzGroups = getHazirlikGroups();
  const multiGrp = hzGroups.length > 1;
  const titleEl = $("hazirlikPageTitle");
  const backBtn = $("backFromHazirlikBtn");

  if (viewName === "groups-yoklama") {
    if (titleEl) titleEl.textContent = "📖 Hazırlık • Ders Takibi (Grup Seçin)";
    if (backBtn) backBtn.textContent = "← Ana Sayfa";
    renderHazirlikGroupsPickGrid("yoklama");
  } else if (viewName === "groups-talebeler") {
    if (titleEl) titleEl.textContent = "👥 Hazırlık • Talebeler (Grup Seçin)";
    if (backBtn) backBtn.textContent = "← Ana Sayfa";
    renderHazirlikGroupsPickGrid("talebeler");
  } else if (viewName === "yoklama") {
    const grpObj = hzGroups.find(g => g.id === getEffectiveHazirlikGroupId());
    if (titleEl) titleEl.textContent = grpObj ? `📖 ${grpObj.flower || "🌱"} ${grpObj.title}` : "📖 Hazırlık • Ders Takibi";
    if (backBtn) backBtn.textContent = multiGrp ? "← Gruplar" : "← Ana Sayfa";
    renderHazirlikPage();
  } else if (viewName === "talebeler") {
    const grpObj = hzGroups.find(g => g.id === getEffectiveHazirlikGroupId());
    if (titleEl) titleEl.textContent = grpObj ? `👥 ${grpObj.flower || "🌱"} ${grpObj.title}` : "👥 Hazırlık • Talebeler";
    if (backBtn) backBtn.textContent = multiGrp ? "← Gruplar" : "← Ana Sayfa";
    renderHazirlikPage();
  } else if (viewName === "takibat-menu") {
    if (titleEl) titleEl.textContent = "📋 Hazırlık • Takibat Ders";
    if (backBtn) backBtn.textContent = "← Ana Sayfa";
    renderHazirlikTakibatMenu();
  } else if (viewName === "takibat-detail") {
    const subj = YENI_HAZIRLIK_SUBJECTS.find(s => s.key === selectedHazirlikSubjectKey) || YENI_HAZIRLIK_SUBJECTS[0];
    if (subj.key === "ezber") {
      if (titleEl) titleEl.textContent = "📗 Hazırlık Ezber";
      if (backBtn) backBtn.textContent = hazirlikEzberReturnTarget === "home" ? "← Ana Sayfa" : "← Dersler";
    } else {
      if (titleEl) titleEl.textContent = `${subj.icon} ${subj.title}`;
      if (backBtn) backBtn.textContent = "← Dersler";
    }
    renderHazirlikTakibatDetail();
  }
}

function renderHazirlikGroupsPickGrid(targetMode) {
  const grid = $("hazirlikGroupsPickGrid");
  if (!grid) return;
  const hzGroups = getHazirlikGroups();
  if (!hzGroups.length) {
    grid.innerHTML = `<div class="student-card">Henüz Hazırlık grubu eklenmemiş.</div>`;
    return;
  }
  grid.innerHTML = hzGroups.map(g => {
    const gList = hazirlikStudents.filter(hs => ((hs.groupId || "").trim() || hzGroups[0].id) === g.id);
    const cnt = gList.length;
    return `<button type="button" class="group-pick-btn" data-pick-hz-grp="${escHtml(g.id)}" data-pick-hz-mode="${targetMode}">
      <div class="group-pick-top"><span>${escHtml(g.flower || "🌱")}</span><span class="group-pick-count">${cnt} Talebe</span></div>
      <div class="group-pick-title">${escHtml(g.title)} <span class="group-nevi-pill nevi-hazirlik">Hazırlık</span></div>
      <div class="group-pick-hoca">${EMOJI.teacher} Hoca: ${escHtml(g.leader || "-")}</div>
    </button>`;
  }).join("");
}

if ($("hazirlikGroupsPickGrid")) {
  $("hazirlikGroupsPickGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-hz-grp]");
    if (!btn) return;
    selectedHazirlikGroupId = btn.getAttribute("data-pick-hz-grp") || "";
    const mode = btn.getAttribute("data-pick-hz-mode") || "yoklama";
    setHazirlikView(mode);
  });
}

function renderHazirlikPage() {
  const hzGroups = getHazirlikGroups();
  const activeGid = getEffectiveHazirlikGroupId();
  const activeGrpObj = (activeGid && activeGid !== "ALL") ? hzGroups.find(g => g.id === activeGid) : null;
  const visibleList = getFilteredHazirlikStudents();

  renderHazirlikGroupSwitcher($("hazirlikYoklamaGroupBar"), activeGid, false);
  renderHazirlikGroupSwitcher($("hazirlikManageGroupBar"), activeGid, false);

  const hocaPill = $("hazirlikYoklamaHocaPill");
  if (hocaPill) {
    if (activeGrpObj) {
      hocaPill.textContent = `${EMOJI.teacher} Hoca: ${activeGrpObj.leader || "-"}`;
    } else {
      hocaPill.textContent = "🌱 Hazırlık";
    }
  }

  // View 1: Ders Takibi (Temiz: sadece Ad Soyad + 4 durum butonu)
  const yList = $("hazirlikYoklamaList");
  if (yList) {
    yList.innerHTML = "";
    if (!visibleList.length) {
      yList.innerHTML = `<div class="student-card">Bu grupta henüz hazırlık talebesi eklenmemiş. 'Hazırlık İşlemleri → Talebeler' menüsünden talebe ekleyin.</div>`;
    } else {
      const frag = document.createDocumentFragment();
      visibleList.forEach((hs, idx) => {
        if (!hazirlikEntries[hs.id]) hazirlikEntries[hs.id] = { status: "", lessonNote: "" };
        const entry = hazirlikEntries[hs.id];
        const card = document.createElement("div");
        card.className = "student-card";
        card.innerHTML = `<div class="student-top"><span class="student-name">${idx + 1}. ${escHtml(hs.name)}</span></div>`;

        const grpRow = document.createElement("div");
        grpRow.className = "status-group";
        const btnRefs = [];
        STATUS_OPTIONS.forEach(opt => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "st-btn" + (entry.status === opt.key ? ` ${opt.cls}` : "");
          btn.textContent = opt.label;
          btn.dataset.statusKey = opt.key;
          btn.addEventListener("click", () => {
            entry.status = opt.key;
            btnRefs.forEach(b => {
              b.classList.remove("active-setor", "active-vermeyen", "active-izin", "active-hasta");
              if (b.dataset.statusKey === opt.key) b.classList.add(opt.cls);
            });
            if (typeof onHazirlikStatusTapAutoSave50 === "function") onHazirlikStatusTapAutoSave50(hs, opt);
          });
          btnRefs.push(btn);
          grpRow.appendChild(btn);
        });
        card.appendChild(grpRow);
        frag.appendChild(card);
      });
      yList.appendChild(frag);
    }
  }

  // View 3: Talebeler Yönetimi (SADECE Ad Soyad + Veli WA No + Sil)
  const hocaBox = $("hazirlikManageHocaBox");
  const noGrpHint = $("hazirlikNoGroupHint");
  const manageTitle = $("hazirlikManageTitle");
  if (activeGrpObj) {
    if (hocaBox) hocaBox.classList.remove("hidden");
    if (noGrpHint) noGrpHint.classList.add("hidden");
    if ($("hazirlikManageHocaLabel")) $("hazirlikManageHocaLabel").textContent = `${activeGrpObj.flower || "🌱"} ${activeGrpObj.title} • Grup Hocası`;
    const hInp = $("hazirlikManageHocaInput");
    if (hInp) {
      hInp.value = activeGrpObj.leader || "";
      hInp.oninput = () => { activeGrpObj.leader = hInp.value; activeGrpObj._dirty = true; };
    }
    if (manageTitle) manageTitle.textContent = `${activeGrpObj.flower || "🌱"} ${activeGrpObj.title} Talebeleri`;
  } else {
    if (hocaBox) hocaBox.classList.add("hidden");
    if (noGrpHint) noGrpHint.classList.toggle("hidden", hzGroups.length > 0);
    if (manageTitle) manageTitle.textContent = "🌱 Hazırlık Talebe Listesi";
  }

  const mList = $("hazirlikStudentsManageList");
  if (!mList) return;
  mList.innerHTML = "";
  if (!visibleList.length) {
    mList.innerHTML = `<div class="student-card">Liste boş. '+ Talebe Ekle' veya 'Toplu Talebe Ekle' ile isim ekleyin.</div>`;
    return;
  }

  const mFrag = document.createDocumentFragment();
  visibleList.forEach(hs => {
    const grpSelectHtml = hzGroups.length > 1
      ? `<div style="margin-top:6px;"><span class="field-lbl">Hazırlık Grubu</span><select class="hz-grp-sel" style="width:100%;">${hzGroups.map(g => `<option value="${escHtml(g.id)}" ${((hs.groupId || hzGroups[0].id) === g.id) ? "selected" : ""}>${escHtml(g.flower || "🌱")} ${escHtml(g.title)} (${escHtml(g.leader || "-")})</option>`).join("")}</select></div>`
      : "";

    const card = document.createElement("div");
    card.className = "student-card";
    card.innerHTML = `<div class="hazirlik-edit-row">
      <div><span class="field-lbl">Ad Soyad</span><input type="text" class="hz-name" style="width:100%;" value="${escHtml(hs.name)}" placeholder="Ad Soyad" /></div>
      <div><span class="field-lbl">Veli WA No</span><input type="tel" class="hz-wa" style="width:100%;" value="${escHtml(hs.waPhone || "")}" placeholder="88017..." /></div>
      <div><button type="button" class="btn-del" title="Sil">🗑️</button></div>
    </div>${grpSelectHtml}
    <div class="t-photo-bar">
      <div class="t-photo-left">
        ${hs.photoUrl
          ? `<img src="${escHtml(hs.photoUrl)}" alt="" class="t-photo-thumb" />`
          : `<span class="t-photo-placeholder">📷</span>`}
        <span class="t-photo-label">${hs.photoUrl ? "TV Profil Fotoğrafı Hazır" : "TV Panosu Fotoğrafı (İsteğe Bağlı)"}</span>
      </div>
      <div class="t-photo-actions">
        <label class="t-photo-btn">📷 ${hs.photoUrl ? "Değiştir" : "Ekle"}<input type="file" accept="image/*" class="hz-photo-inp sr-only" /></label>
        ${hs.photoUrl ? `<button type="button" class="t-photo-del-btn" title="Fotoğrafı Kaldır">✕</button>` : ""}
      </div>
    </div>`;
    card.querySelector(".hz-name").addEventListener("input", e => { hs.name = e.target.value; });
    const hzPhInp = card.querySelector(".hz-photo-inp");
    if (hzPhInp) {
      hzPhInp.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        try {
          hs.photoUrl = await compressImageFileToDataUrl(f, 240, 240, 0.78, true);
          renderHazirlikPage();
          showToast("📷 Fotoğraf eklendi — Talebeleri Kaydet butonuna basın!");
        } catch (err) {
          showToast("⚠️ Fotoğraf okunamadı: " + (err.message || err));
        }
      });
    }
    const hzPhDel = card.querySelector(".t-photo-del-btn");
    if (hzPhDel) {
      hzPhDel.addEventListener("click", () => {
        hs.photoUrl = "";
        renderHazirlikPage();
      });
    }
    card.querySelector(".hz-wa").addEventListener("input", e => { hs.waPhone = e.target.value; });
    const gSel = card.querySelector(".hz-grp-sel");
    if (gSel) gSel.addEventListener("change", e => { hs.groupId = e.target.value; });
    card.querySelector(".btn-del").addEventListener("click", () => {
      deletedHazirlikStudentIds.push(hs.id);
      hazirlikStudents = hazirlikStudents.filter(x => x.id !== hs.id);
      renderHazirlikPage();
      showToast("Talebe listeden çıkarıldı (Kaydet'e basın)");
    });
    mFrag.appendChild(card);
  });
  mList.appendChild(mFrag);
}

function buildHazirlikWhatsAppMessage() {
  const hDate = hazirlikDateInput.value || getTodayISO();
  const hzGroups = getHazirlikGroups();
  const activeGid = getEffectiveHazirlikGroupId();
  const activeGrpObj = (activeGid && activeGid !== "ALL") ? hzGroups.find(g => g.id === activeGid) : null;
  const list = getFilteredHazirlikStudents();

  const headerLine = activeGrpObj
    ? `${activeGrpObj.flower || "🌱"} *${activeGrpObj.title} (Hazırlık)*`
    : `🌱 *Hazırlık Ders Takibi*`;
  const lines = [headerLine, `📅 ${formatTurkishDate(hDate)}`];
  if (activeGrpObj && activeGrpObj.leader) lines.push(`${EMOJI.teacher}: ${activeGrpObj.leader}`);
  lines.push(``);

  list.forEach((hs, idx) => {
    const entry = hazirlikEntries[hs.id] || { status: "" };
    let stEmoji = "⏳";
    if (entry.status === "Setor") stEmoji = EMOJI.setor;
    else if (entry.status === "Tidak Setor") stEmoji = EMOJI.vermeyen;
    else if (entry.status === "Izin") stEmoji = EMOJI.izin;
    else if (entry.status === "Sakit") stEmoji = EMOJI.hasta;
    lines.push(`${idx + 1}. ${hs.name} ${stEmoji}`);
  });
  return lines.join("\n");
}

function bindHazirlikGroupBarClick(barEl) {
  if (!barEl) return;
  barEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-hz-grp]");
    if (!btn) return;
    selectedHazirlikGroupId = btn.getAttribute("data-hz-grp") || "";
    setHazirlikView(hazirlikActiveView);
  });
}
bindHazirlikGroupBarClick($("hazirlikYoklamaGroupBar"));
bindHazirlikGroupBarClick($("hazirlikManageGroupBar"));

if ($("hzEzberGroupBar")) {
  $("hzEzberGroupBar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-hz-grp]");
    if (!btn) return;
    selectedEzberGroupFilter = btn.getAttribute("data-hz-grp") || "ALL";
    renderHazirlikTakibatDetail();
  });
}

hazirlikDateInput.addEventListener("change", async () => {
  await loadHazirlikForDate(hazirlikDateInput.value || getTodayISO());
  renderHazirlikPage();
});

$("addHazirlikStudentBtn").addEventListener("click", () => {
  const hzGroups = getHazirlikGroups();
  const activeGid = getEffectiveHazirlikGroupId();
  const assignGid = (activeGid && activeGid !== "ALL") ? activeGid : ((hzGroups[0] && hzGroups[0].id) || "");
  hazirlikStudents.push({ id: "HZ_" + Date.now(), name: "", waPhone: "", level: "", pageNote: "", groupId: assignGid });
  renderHazirlikPage();
});

if ($("addHazirlikBulkBtn")) {
  $("addHazirlikBulkBtn").addEventListener("click", () => {
    const raw = ($("hazirlikBulkNamesInput").value || "");
    const names = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!names.length) { showToast("⚠️ Lütfen en az bir isim yazın!"); return; }
    const hzGroups = getHazirlikGroups();
    const activeGid = getEffectiveHazirlikGroupId();
    const assignGid = (activeGid && activeGid !== "ALL") ? activeGid : ((hzGroups[0] && hzGroups[0].id) || "");
    const baseTs = Date.now();
    names.forEach((nm, idx) => {
      hazirlikStudents.push({ id: `HZ_${baseTs}_${idx + 1}`, name: nm, waPhone: "", level: "", pageNote: "", groupId: assignGid });
    });
    $("hazirlikBulkNamesInput").value = "";
    renderHazirlikPage();
    showToast(`✅ ${names.length} talebe eklendi (Kaydet'e basın)`);
  });
}

$("saveHazirlikStudentsBtn").addEventListener("click", async () => {
  const hzGroups = getHazirlikGroups();
  const defaultHzGid = (hzGroups[0] && hzGroups[0].id) || "";
  const clean = hazirlikStudents.filter(s => s.name.trim() !== "").map(s => ({
    id: s.id,
    name: s.name.trim(),
    waPhone: (s.waPhone || "").trim(),
    level: (s.level || "Hazırlık").trim(),
    pageNote: (s.pageNote || "").trim(),
    groupId: (s.groupId || defaultHzGid || "").trim(),
    photoUrl: String(s.photoUrl || "").trim()
  }));
  const delIds = deletedHazirlikStudentIds.slice();
  deletedHazirlikStudentIds = [];
  hazirlikStudents = clean;

  const dirtyHzGroups = hzGroups.filter(g => g._dirty).map(g => ({
    id: g.id, title: g.title, leader: (g.leader || "").trim(), flower: g.flower || "🌱", nevi: "HAZIRLIK"
  }));
  hzGroups.forEach(g => { delete g._dirty; });

  renderHazirlikPage();
  playAllahRaziOlsun();

  if (!isSupabaseConfigured()) return;
  inFlightWrites++;
  try {
    if (dirtyHzGroups.length > 0) {
      await sbRpc("save_config_and_students", {
        p_groups: dirtyHzGroups, p_students: [], p_holidays: null, p_hadith_text: null,
        p_app_pin: null, p_yonetici_pin: null, p_deleted_student_ids: [], p_deleted_group_ids: [], p_today: getTodayISO()
      }).catch(() => {});
    }

    try {
      const res = await sbRpc("save_hazirlik_students", { p_students: clean, p_deleted_ids: delIds });
      if (!res || !res.ok) throw new Error((res && res.error) || "Kaydedilemedi.");
      if (Array.isArray(res.students)) hazirlikStudents = res.students.map(normalizeHazirlikStudentRow);
    } catch (_) {
      for (const did of delIds) {
        if (!did) continue;
        await sbFetch(`/hazirlik_students?id=eq.${encodeURIComponent(did)}`, { method: "DELETE" }).catch(() => {});
      }
      if (clean.length > 0) {
        const rowsWithGrp = clean.map(s => ({
          id: s.id, name: s.name, wa_phone: s.waPhone, level: s.level, page_note: s.pageNote, group_id: s.groupId, photo_url: s.photoUrl || ""
        }));
        try {
          await sbFetch("/hazirlik_students?on_conflict=id", {
            method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify(rowsWithGrp)
          });
        } catch (__) {
          await sbFetch("/hazirlik_students?on_conflict=id", {
            method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify(rowsWithGrp.map(({ group_id, ...rest }) => rest))
          });
        }
      }
    }
    if (!pageHazirlik.classList.contains("hidden") && hazirlikActiveView === "talebeler") renderHazirlikPage();
  } catch (err) {
    showToast("Hata: " + err.message);
  } finally {
    inFlightWrites--;
  }
});

$("saveHazirlikYoklamaBtn").addEventListener("click", async () => {
  const visible = getFilteredHazirlikStudents();
  if (!visible.length) return;
  const filled = visible.filter(hs => hazirlikEntries[hs.id] && hazirlikEntries[hs.id].status);
  if (!filled.length) { showToast("⚠️ Lütfen en az bir hazırlık talebesi için durum seçin!"); return; }

  const hDate = hazirlikDateInput.value || getTodayISO();
  const records = filled.map(hs => ({
    id: hs.id, name: hs.name, status: hazirlikEntries[hs.id].status, lessonNote: ""
  }));
  playAllahRaziOlsun();

  inFlightWrites++;
  try {
    const res = await sbRpc("save_hazirlik_attendance", { p_date: hDate, p_records: records });
    if (!res || !res.ok) throw new Error((res && res.error) || "Kaydedilemedi.");
    if (Array.isArray(res.students)) hazirlikStudents = res.students.map(normalizeHazirlikStudentRow);
  } catch (err) {
    showToast("Hata: " + err.message);
  } finally {
    inFlightWrites--;
  }
});

$("waHazirlikBtn").addEventListener("click", () => {
  const visible = getFilteredHazirlikStudents();
  const filled = visible.filter(hs => hazirlikEntries[hs.id] && hazirlikEntries[hs.id].status);
  if (filled.length > 0 && isSupabaseConfigured()) {
    const hDate = hazirlikDateInput.value || getTodayISO();
    const records = filled.map(hs => ({ id: hs.id, name: hs.name, status: hazirlikEntries[hs.id].status, lessonNote: "" }));
    sbFetch("/rpc/save_hazirlik_attendance", { method: "POST", keepalive: true, body: JSON.stringify({ p_date: hDate, p_records: records }) }).catch(() => {});
  }
  openWhatsAppWithMessage(buildHazirlikWhatsAppMessage(), "");
});

// --- DAİMİ & HAZIRLIK: MÜFREDAT TAKİBİ (7 DERS YENİ HAZIRLIK SENKRON), MÜFREDAT LİSTESİ & HAFTALIK HADİS ---
const MUFREDAT_GROUPS = ["Yeni Hazırlık", "Hafızlık", "Hafızlık B"];
const MUFREDAT_MIN_DATE = "2025-01-01";
const MUFREDAT_LOCAL_PLANS_KEY = "farukiye_mufredat_plans_v3";
const MUFREDAT_LOCAL_REPORTS_KEY = "farukiye_mufredat_reports_v3";

const YENI_HAZIRLIK_SUBJECTS = [
  { key: "topluOkuma", title: "Toplu Okuma", waHeader: "*Toplu Okuma*", icon: "📖", placeholder: "Örn: Sayfa - 220" },
  { key: "talim", title: "Talim", waHeader: "*Talim*", icon: "🎙️", placeholder: "Örn: Amantu ve kunut duaları" },
  { key: "ezber", title: "Ezber", waHeader: "*Ezber*", icon: "📗", placeholder: "Örn: Sayyidul İstiğfar" },
  { key: "turkce", title: "Türkçe", waHeader: "*Türkçe*", icon: "🇹🇷", placeholder: "Örn: Saatler" },
  { key: "ilmihal", title: "İlmihal Dersi", waHeader: "*İlmihal Dersi:*", icon: "📘", placeholder: "Örn: Sayfa 227" },
  { key: "siyerNebi", title: "Siyer Nebi", waHeader: "*Siyer Nebi*", icon: "🕌", placeholder: "Örn: Hicretin 3. Yılı Hadiseler" },
  { key: "rika", title: "Rika", waHeader: "*Rika*", icon: "✍️", placeholder: "Örn: Yavrumun Elif Ba - 20" }
];

const STANDARD_MUFREDAT_SUBJECTS = [
  { key: "kirat", title: "Kırat", waHeader: "*Kırat:*", icon: "📖", placeholder: "Kırat / Talim mevzu ve sayfa..." },
  { key: "ilmihal", title: "İlmihal", waHeader: "*İlmihal:*", icon: "📘", placeholder: "Gelinen Mevzu – Sayfa..." },
  { key: "rika", title: "Rika", waHeader: "*Rika:*", icon: "✍️", placeholder: "Karabaş Tecvid / Rık'a sayfa..." }
];

const DEFAULT_MUFREDAT_PLANS = [
  { id: "yh_2026-11-07", groupName: "Yeni Hazırlık", saturdayDate: "2026-11-07", weekLabel: "Kasım 2026 • 1. Hafta", kirat: "Talim: Sübhaneke, Tahiyyat", ilmihal: "Sayfa 101 - 115", rika: "Yavrumun Elifbası S. 1 - 10", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Hadr S. 161 - 175", "talim": "Talim: Sübhaneke, Tahiyyat", "ezber": "Naziat ve İnfitar Sureleri Arası Tekrarı", "turkce": "Resimli Türkçe Sözlük: Ulaşım - Hayvanlar", "ilmihal": "Sayfa 101 - 115", "siyerNebi": "Uhud Gazası", "rika": "Yavrumun Elifbası S. 1 - 10"} },
  { id: "yh_2026-11-14", groupName: "Yeni Hazırlık", saturdayDate: "2026-11-14", weekLabel: "Kasım 2026 • 2. Hafta", kirat: "Talim: Salli - Barik ve Rabbena Duaları", ilmihal: "Sayfa 115 - 127", rika: "Yavrumun Elifbası S. 1 - 10", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Hadr S. 176 - 190", "talim": "Talim: Salli - Barik ve Rabbena Duaları", "ezber": "Naziat ve Tarık Sureleri Arası Tekrarı", "turkce": "Resimli Türkçe Sözlük: Sebze - Yiyecek", "ilmihal": "Sayfa 115 - 127", "siyerNebi": "Hicretin 3., 4. ve 5. Yılı Hadiseleri", "rika": "Yavrumun Elifbası S. 1 - 10"} },
  { id: "yh_2026-11-21", groupName: "Yeni Hazırlık", saturdayDate: "2026-11-21", weekLabel: "Kasım 2026 • 3. Hafta", kirat: "Talim: Kunut ve Amentü Duaları", ilmihal: "Sayfa 115 - 127", rika: "Yavrumun Elifbası S. 11 - 20", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Hadr S. 191 - 205", "talim": "Talim: Kunut ve Amentü Duaları", "ezber": "Seyyidül İstiğfar, Salavat-ı Şerife, Salat-ı Münciye, Salat-ı Nariye", "turkce": "Resimli Türkçe Sözlük: Saatler", "ilmihal": "Sayfa 115 - 127", "siyerNebi": "Hicretin 3., 4. ve 5. Yılı Hadiseleri", "rika": "Yavrumun Elifbası S. 11 - 20"} },
  { id: "yh_2026-11-28", groupName: "Yeni Hazırlık", saturdayDate: "2026-11-28", weekLabel: "Kasım 2026 • 4. Hafta", kirat: "Talim: Fatiha-i Şerife Suresi", ilmihal: "Sayfa 115 - 127", rika: "Yavrumun Elifbası S. 11 - 20", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Hadr S. 206 - 220", "talim": "Talim: Fatiha-i Şerife Suresi", "ezber": "Hz. Sıddık'ın Salatı, Salat-ı Fethiye, Kudretten Taş Üzerine Yazılan Salavat", "turkce": "Resimli Türkçe Sözlük: Mevsimler - Meslekler", "ilmihal": "Sayfa 115 - 127", "siyerNebi": "Hicretin 3., 4. ve 5. Yılı Hadiseleri", "rika": "Yavrumun Elifbası S. 11 - 20"} },
  { id: "yh_2026-12-05", groupName: "Yeni Hazırlık", saturdayDate: "2026-12-05", weekLabel: "Kasım 2026 • 5. Hafta", kirat: "Talim: Nas - Nasr Sureleri Arası", ilmihal: "Sayfa 127 - 159", rika: "Yavrumun Elifbası S. 11 - 20", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Tahkik - Hadr S. 221 - 230", "talim": "Talim: Nas - Nasr Sureleri Arası", "ezber": "Ezber Tekrarı", "turkce": "Resimli Türkçe Sözlük: Mekanlar - Baharatlar", "ilmihal": "Sayfa 127 - 159", "siyerNebi": "Hendek Muharebesi", "rika": "Yavrumun Elifbası S. 11 - 20"} },
  { id: "yh_2026-12-12", groupName: "Yeni Hazırlık", saturdayDate: "2026-12-12", weekLabel: "Aralık 2026 • 1. Hafta", kirat: "Talim: Kafirun - Fil Sureleri Arası", ilmihal: "Sayfa 127 - 159", rika: "Yavrumun Elifbası S. 21 - 30", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Tahkik - Hadr S. 231 - 240", "talim": "Talim: Kafirun - Fil Sureleri Arası", "ezber": "Ezber Tekrarı", "turkce": "Resimli Türkçe Sözlük: Hastalıklar - Duygular", "ilmihal": "Sayfa 127 - 159", "siyerNebi": "Hendek Muharebesi", "rika": "Yavrumun Elifbası S. 21 - 30"} },
  { id: "yh_2026-12-19", groupName: "Yeni Hazırlık", saturdayDate: "2026-12-19", weekLabel: "Aralık 2026 • 2. Hafta", kirat: "Talim: Hümeze - Karia Sureleri Arası", ilmihal: "Sayfa 127 - 159", rika: "Yavrumun Elifbası S. 21 - 30", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Tahkik - Hadr S. 241 - 250", "talim": "Talim: Hümeze - Karia Sureleri Arası", "ezber": "Fil - Nas Sureleri, Ayetel Kürsi, Amenerrasulü, Hüvallahüllezi Tekrarı", "turkce": "Resimli Türkçe Sözlük: Genel Testler", "ilmihal": "Sayfa 127 - 159", "siyerNebi": "Hendek Muharebesi", "rika": "Yavrumun Elifbası S. 21 - 30"} },
  { id: "yh_2026-12-26", groupName: "Yeni Hazırlık", saturdayDate: "2026-12-26", weekLabel: "Aralık 2026 • 3. Hafta", kirat: "Talim: Adiyat - Kadir Sureleri Arası", ilmihal: "Sayfa 159 - 176", rika: "Yavrumun Elifbası S. 21 - 30", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Tahkik - Hadr S. 251 - 260", "talim": "Talim: Adiyat - Kadir Sureleri Arası", "ezber": "Yasin-i Şerif Tekrarı", "turkce": "Resimli Türkçe Sözlük: Türkçe İmtihanı", "ilmihal": "Sayfa 159 - 176", "siyerNebi": "Hayber'in Fethi", "rika": "Yavrumun Elifbası S. 21 - 30"} },
  { id: "yh_2027-01-02", groupName: "Yeni Hazırlık", saturdayDate: "2027-01-02", weekLabel: "Aralık 2026 • 4. Hafta", kirat: "Talim: Alak - Duha Sureleri Arası", ilmihal: "Sayfa 159 - 176", rika: "Yavrumun Elifbası S. 31 - 40", isHoliday: false, holidayNote: "", extraSubjects: {"topluOkuma": "Tahkik - Hadr S. 261 - 270", "talim": "Talim: Alak - Duha Sureleri Arası", "ezber": "Mülk ve Nebe Suresi Tekrarı", "turkce": "İlk Adım: Tanışma 1 & 2 - Günler Aylar", "ilmihal": "Sayfa 159 - 176", "siyerNebi": "Hayber'in Fethi", "rika": "Yavrumun Elifbası S. 31 - 40"} },

  { id: "hf_2026-12-12", groupName: "Hafızlık", saturdayDate: "2026-12-12", weekLabel: "Aralık 1. Hafta", kirat: "Talim: Sübhaneke Duası", ilmihal: "Cuma Namazı", rika: "Karabaş Tecvidi 7. Sayfa", isHoliday: false, holidayNote: "", extraSubjects: {} },
  { id: "hf_2026-12-19", groupName: "Hafızlık", saturdayDate: "2026-12-19", weekLabel: "Aralık 2. Hafta", kirat: "Talim: Sübhaneke Duası", ilmihal: "Bayram Namazları", rika: "Karabaş Tecvidi 5. Sayfa", isHoliday: false, holidayNote: "", extraSubjects: {} },
  { id: "hf_2026-12-26", groupName: "Hafızlık", saturdayDate: "2026-12-26", weekLabel: "Aralık 3. Hafta", kirat: "", ilmihal: "", rika: "", isHoliday: true, holidayNote: "21 Aralık Pazar - 28 Aralık Pazar Arası Ara İzin", extraSubjects: {} },
  { id: "hf_2027-01-02", groupName: "Hafızlık", saturdayDate: "2027-01-02", weekLabel: "Aralık 4. Hafta", kirat: "Talim: Tahiyyat Duası", ilmihal: "Cem ve Kasr Namazları", rika: "Karabaş Tecvidi 6. Sayfa", isHoliday: false, holidayNote: "", extraSubjects: {} },

  { id: "hfb_2026-12-05", groupName: "Hafızlık B", saturdayDate: "2026-12-05", weekLabel: "Aralık 2026 • 1. Hafta", kirat: "Tahkik - Tedvir - Hadr S. 481 - 540", ilmihal: "Sargı, Mestler üzerine mesh ve Kadınlara mahsus kanlar", rika: "Rık'a Yazı Defteri S. 5", isHoliday: false, holidayNote: "", extraSubjects: {} },
  { id: "hfb_2026-12-12", groupName: "Hafızlık B", saturdayDate: "2026-12-12", weekLabel: "Aralık 2026 • 2. Hafta", kirat: "Tahkik - Tedvir - Hadr S. 541 - 600", ilmihal: "Suyun çeşitleri ve Farz Namazının vakitleri", rika: "Rık'a Yazı Defteri S. 6", isHoliday: false, holidayNote: "", extraSubjects: {} },
  { id: "hfb_2026-12-19", groupName: "Hafızlık B", saturdayDate: "2026-12-19", weekLabel: "Aralık 2026 • 3. Hafta", kirat: "Tahkik - Tedvir - Hadr S. 1 - 60", ilmihal: "Ezan ve İkamet", rika: "Rık'a Yazı Defteri S. 6", isHoliday: false, holidayNote: "", extraSubjects: {} },
  { id: "hfb_2026-12-26", groupName: "Hafızlık B", saturdayDate: "2026-12-26", weekLabel: "Aralık 2026 • 4. Hafta", kirat: "Tahkik - Tedvir - Hadr S. 61 - 120", ilmihal: "Sehiv secdesi ve Tilavet secdesi", rika: "Rık'a Yazı Defteri S. 7", isHoliday: false, holidayNote: "", extraSubjects: {} },
  { id: "hfb_2027-01-02", groupName: "Hafızlık B", saturdayDate: "2027-01-02", weekLabel: "Aralık 2026 • 5. Hafta", kirat: "Tahkik - Tedvir - Hadr S. 121 - 180", ilmihal: "Şükür secdesi ve Hasta namazı", rika: "Rık'a Yazı Defteri S. 7", isHoliday: false, holidayNote: "", extraSubjects: {} }
];

let mufredatPlans = [];
let mufredatReports = {};
let mufredatDrafts = {};
let deletedMufredatPlanIds = [];
let selectedMufredatGroup = "Hafızlık";
let selectedMufredatPlanGroup = "Hafızlık";
let selectedMufredatSaturday = "";
let mufredatLoadedOnce = false;

function getSubjectsForMufredatGroup(groupName) {
  return groupName === "Yeni Hazırlık" ? YENI_HAZIRLIK_SUBJECTS : STANDARD_MUFREDAT_SUBJECTS;
}

function snapToSaturdayISO(isoStr) {
  const dt = parseISO(isoStr || getTodayISO());
  const dow = dt.getDay();
  const diff = dow === 0 ? -1 : (6 - dow);
  dt.setDate(dt.getDate() + diff);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function shiftISOByDays(isoStr, days) {
  const dt = parseISO(isoStr || getTodayISO());
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function formatDDMMYYYY(isoStr) {
  const parts = String(isoStr || "").slice(0, 10).split("-");
  if (parts.length !== 3) return isoStr || "";
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatDDMM(isoStr) {
  const parts = String(isoStr || "").slice(0, 10).split("-");
  if (parts.length !== 3) return isoStr || "";
  return `${parts[2]}.${parts[1]}`;
}

function getPlanSubjectValue(plan, subjKey) {
  if (!plan || plan.isHoliday) return "";
  if (plan.groupName === "Yeni Hazırlık") {
    const ex = plan.extraSubjects || {};
    if (ex[subjKey] !== undefined && String(ex[subjKey]).trim() !== "") return String(ex[subjKey]).trim();
    if (subjKey === "talim") return String(plan.kirat || "").trim();
    if (subjKey === "ilmihal") return String(plan.ilmihal || "").trim();
    if (subjKey === "rika") return String(plan.rika || "").trim();
    return "";
  }
  return String(plan[subjKey] || "").trim();
}

function setPlanSubjectValue(plan, subjKey, val) {
  if (plan.groupName === "Yeni Hazırlık") {
    if (!plan.extraSubjects || typeof plan.extraSubjects !== "object") plan.extraSubjects = {};
    plan.extraSubjects[subjKey] = val;
    if (subjKey === "talim") plan.kirat = val;
    if (subjKey === "ilmihal") plan.ilmihal = val;
    if (subjKey === "rika") plan.rika = val;
  } else {
    plan[subjKey] = val;
  }
}

function normalizeMufredatPlanRow(p) {
  const grp = MUFREDAT_GROUPS.includes(p.group_name || p.groupName) ? (p.group_name || p.groupName) : "Hafızlık";
  const sat = snapToSaturdayISO(String(p.saturday_date || p.saturdayDate || getTodayISO()).slice(0, 10));
  const rawEx = p.extra_subjects ?? p.extraSubjects ?? {};
  const extraSubjects = (rawEx && typeof rawEx === "object") ? { ...rawEx } : {};
  const kirat = String(p.kirat || extraSubjects.talim || "").trim();
  const ilmihal = String(p.ilmihal || extraSubjects.ilmihal || "").trim();
  const rika = String(p.rika || extraSubjects.rika || "").trim();
  if (grp === "Yeni Hazırlık") {
    if (!extraSubjects.talim && kirat) extraSubjects.talim = kirat;
    if (!extraSubjects.ilmihal && ilmihal) extraSubjects.ilmihal = ilmihal;
    if (!extraSubjects.rika && rika) extraSubjects.rika = rika;
  }
  return {
    id: String(p.id || `mp_${grp.replace(/\s+/g, "_")}_${sat}`).trim(),
    groupName: grp,
    saturdayDate: sat,
    weekLabel: String(p.week_label ?? p.weekLabel ?? "").trim(),
    kirat,
    ilmihal,
    rika,
    isHoliday: Boolean(p.is_holiday ?? p.isHoliday ?? false),
    holidayNote: String(p.holiday_note ?? p.holidayNote ?? "").trim(),
    extraSubjects
  };
}

function normalizeMufredatReportObj(groupName, raw) {
  const subjects = getSubjectsForMufredatGroup(groupName);
  const out = {};
  const ex = (raw && raw.extra_data && typeof raw.extra_data === "object")
    ? raw.extra_data
    : ((raw && raw.extraData && typeof raw.extraData === "object") ? raw.extraData : null);

  if (groupName === "Yeni Hazırlık") {
    subjects.forEach(s => {
      if (ex && ex[s.key]) {
        out[s.key] = {
          text: String(ex[s.key].text || ""),
          mutabik: ex[s.key].mutabik !== false,
          checks: Array.isArray(ex[s.key].checks) ? ex[s.key].checks.map(Boolean) : null,
          studentStatus: (ex[s.key].studentStatus && typeof ex[s.key].studentStatus === "object") ? { ...ex[s.key].studentStatus } : null
        };
      } else if (raw && raw[s.key] && typeof raw[s.key] === "object") {
        out[s.key] = {
          text: String(raw[s.key].text || ""),
          mutabik: raw[s.key].mutabik !== false,
          checks: Array.isArray(raw[s.key].checks) ? raw[s.key].checks.map(Boolean) : null,
          studentStatus: (raw[s.key].studentStatus && typeof raw[s.key].studentStatus === "object") ? { ...raw[s.key].studentStatus } : null
        };
      } else if (s.key === "talim" && raw) {
        out[s.key] = { text: String(raw.kirat_text ?? raw.kiratText ?? ""), mutabik: (raw.kirat_mutabik ?? raw.kiratMutabik) !== false, checks: null, studentStatus: null };
      } else if (s.key === "ilmihal" && raw) {
        out[s.key] = { text: String(raw.ilmihal_text ?? raw.ilmihalText ?? ""), mutabik: (raw.ilmihal_mutabik ?? raw.ilmihalMutabik) !== false, checks: null, studentStatus: null };
      } else if (s.key === "rika" && raw) {
        out[s.key] = { text: String(raw.rika_text ?? raw.rikaText ?? ""), mutabik: (raw.rika_mutabik ?? raw.rikaMutabik) !== false, checks: null, studentStatus: null };
      } else {
        out[s.key] = { text: "", mutabik: true, checks: null, studentStatus: null };
      }
    });
    return out;
  }

  out.kirat = {
    text: String((raw && (raw.kirat?.text ?? raw.kirat_text ?? raw.kiratText)) || ""),
    mutabik: (raw && (raw.kirat?.mutabik ?? raw.kirat_mutabik ?? raw.kiratMutabik)) !== false
  };
  out.ilmihal = {
    text: String((raw && (raw.ilmihal?.text ?? raw.ilmihal_text ?? raw.ilmihalText)) || ""),
    mutabik: (raw && (raw.ilmihal?.mutabik ?? raw.ilmihal_mutabik ?? raw.ilmihalMutabik)) !== false
  };
  out.rika = {
    text: String((raw && (raw.rika?.text ?? raw.rika_text ?? raw.rikaText)) || ""),
    mutabik: (raw && (raw.rika?.mutabik ?? raw.rika_mutabik ?? raw.rikaMutabik)) !== false
  };
  return out;
}

function saveMufredatLocalCache() {
  try {
    localStorage.setItem(MUFREDAT_LOCAL_PLANS_KEY, JSON.stringify(mufredatPlans));
    localStorage.setItem(MUFREDAT_LOCAL_REPORTS_KEY, JSON.stringify(mufredatReports));
  } catch (_) {}
}

function loadMufredatLocalCache() {
  try {
    const rawP = localStorage.getItem(MUFREDAT_LOCAL_PLANS_KEY);
    if (rawP) {
      const parsed = JSON.parse(rawP);
      if (Array.isArray(parsed) && parsed.length) mufredatPlans = parsed.map(normalizeMufredatPlanRow);
    }
    const rawR = localStorage.getItem(MUFREDAT_LOCAL_REPORTS_KEY);
    if (rawR) {
      const parsedR = JSON.parse(rawR);
      if (parsedR && typeof parsedR === "object") mufredatReports = parsedR;
    }
  } catch (_) {}
  if (!mufredatPlans.length) {
    mufredatPlans = DEFAULT_MUFREDAT_PLANS.map(normalizeMufredatPlanRow);
  }
}

async function loadMufredatDataFromServer(force = false) {
  if (!mufredatPlans.length) loadMufredatLocalCache();
  if (!isSupabaseConfigured()) return;
  if (mufredatLoadedOnce && !force) return;
  try {
    const [planRows, repRows] = await Promise.all([
      sbFetch("/mufredat_plans?select=id,group_name,saturday_date,week_label,kirat,ilmihal,rika,is_holiday,holiday_note,extra_subjects&order=saturday_date.asc")
        .catch(() => sbFetch("/mufredat_plans?select=id,group_name,saturday_date,week_label,kirat,ilmihal,rika,is_holiday,holiday_note&order=saturday_date.asc").catch(() => null)),
      sbFetch("/mufredat_reports?select=id,group_name,saturday_date,kirat_text,kirat_mutabik,ilmihal_text,ilmihal_mutabik,rika_text,rika_mutabik,extra_data&order=saturday_date.desc&limit=500")
        .catch(() => sbFetch("/mufredat_reports?select=id,group_name,saturday_date,kirat_text,kirat_mutabik,ilmihal_text,ilmihal_mutabik,rika_text,rika_mutabik&order=saturday_date.desc&limit=500").catch(() => null))
    ]);
    if (Array.isArray(planRows) && planRows.length > 0) {
      mufredatPlans = planRows.map(normalizeMufredatPlanRow);
    }
    if (Array.isArray(repRows)) {
      repRows.forEach(r => {
        const grp = String(r.group_name || "").trim();
        const sat = String(r.saturday_date || "").slice(0, 10);
        if (!grp || !sat) return;
        mufredatReports[`${grp}__${sat}`] = normalizeMufredatReportObj(grp, r);
      });
    }
    mufredatLoadedOnce = true;
    mufredatDrafts = {};
    saveMufredatLocalCache();
  } catch (_) {}
}

function getPlansForMufredatGroup(groupName) {
  return mufredatPlans
    .filter(p => p.groupName === groupName && p.saturdayDate >= MUFREDAT_MIN_DATE)
    .sort((a, b) => a.saturdayDate.localeCompare(b.saturdayDate));
}

function getPlanForGroupOnSaturday(groupName, satISO) {
  return mufredatPlans.find(p => p.groupName === groupName && p.saturdayDate === satISO) || null;
}

function getPreviousNonHolidayPlans(groupName, satISO, limit = 4) {
  return mufredatPlans
    .filter(p => p.groupName === groupName && p.saturdayDate < satISO && p.saturdayDate >= MUFREDAT_MIN_DATE && !p.isHoliday)
    .sort((a, b) => b.saturdayDate.localeCompare(a.saturdayDate))
    .slice(0, limit);
}

function getOrCreateMufredatDraft(groupName, satISO) {
  const key = `${groupName}__${satISO}`;
  if (mufredatDrafts[key]) return mufredatDrafts[key];

  const subjects = getSubjectsForMufredatGroup(groupName);
  const saved = mufredatReports[key];
  const plan = getPlanForGroupOnSaturday(groupName, satISO);

  if (saved) {
    const norm = normalizeMufredatReportObj(groupName, saved);
    if (groupName === "Yeni Hazırlık" && plan && !plan.isHoliday) {
      subjects.forEach(s => {
        if (!norm[s.key].text) {
          const pv = getPlanSubjectValue(plan, s.key);
          if (pv) norm[s.key].text = pv;
        }
      });
    }
    mufredatDrafts[key] = norm;
    return norm;
  }

  const fresh = {};
  subjects.forEach(s => {
    fresh[s.key] = { text: getPlanSubjectValue(plan, s.key), mutabik: true };
  });
  mufredatDrafts[key] = fresh;
  return fresh;
}

function buildMufredatWhatsAppMessageFor(groupName, satISO) {
  const d = getOrCreateMufredatDraft(groupName, satISO);
  const satStr = formatDDMMYYYY(satISO || snapToSaturdayISO(getTodayISO()));
  const fmtLine = (txt) => (String(txt || "").trim() || "-");
  const fmtMut = (ok) => ok ? "Mutabık" : "Mutabık Değil";
  const subjects = getSubjectsForMufredatGroup(groupName);

  const lines = [
    `*${satStr}*`,
    `*Jhenaidah Farukiye*`,
    `*${groupName}*`
  ];

  subjects.forEach(s => {
    const entry = d[s.key] || { text: "", mutabik: true };
    lines.push(
      ``,
      s.waHeader,
      `- ${fmtLine(entry.text)}`,
      `Mutabakat Durumu: ${fmtMut(entry.mutabik !== false)}`
    );
  });

  return lines.join("\n");
}

function renderMufredatEditor(groupName, ids) {
  if (!selectedMufredatSaturday) selectedMufredatSaturday = snapToSaturdayISO(getTodayISO());
  const satISO = selectedMufredatSaturday;

  const dateInp = $(ids.dateInput);
  if (dateInp) dateInp.value = satISO;

  const plan = getPlanForGroupOnSaturday(groupName, satISO);
  const weekBadge = $(ids.weekBadge);
  if (weekBadge) {
    weekBadge.textContent = plan && plan.weekLabel
      ? `${plan.weekLabel} (${formatDDMMYYYY(satISO)})`
      : `${formatDDMMYYYY(satISO)}`;
  }

  const holBanner = $(ids.holidayBanner);
  if (holBanner) {
    if (plan && plan.isHoliday) {
      holBanner.classList.remove("hidden");
      holBanner.textContent = `🏖️ Bu hafta müfredatta izin / tatil olarak işaretlenmiş: ${plan.holidayNote || "Ara İzin"}`;
    } else if (!plan) {
      holBanner.classList.remove("hidden");
      holBanner.textContent = `ℹ️ ${formatDDMMYYYY(satISO)} tarihi için ${groupName} müfredat planı henüz eklenmemiş. 'Daimi → Müfredat Listesi' sekmesinden ekleyebilir veya aşağıya manuel yazabilirsiniz.`;
    } else {
      holBanner.classList.add("hidden");
    }
  }

  const draft = getOrCreateMufredatDraft(groupName, satISO);
  const subjects = getSubjectsForMufredatGroup(groupName);
  const prevPlans = getPreviousNonHolidayPlans(groupName, satISO, 4);
  const box = $(ids.subjectsBox);
  if (!box) return;
  box.innerHTML = "";

  const reRender = () => renderMufredatEditor(groupName, ids);
  const updatePreview = () => {
    const pv = $(ids.waPreview);
    if (pv) pv.textContent = buildMufredatWhatsAppMessageFor(groupName, satISO);
  };

  const frag = document.createDocumentFragment();
  subjects.forEach(subj => {
    const targetVal = getPlanSubjectValue(plan, subj.key);
    if (!draft[subj.key]) draft[subj.key] = { text: targetVal, mutabik: true };
    const curText = draft[subj.key].text || "";
    const isMut = draft[subj.key].mutabik !== false;

    const card = document.createElement("div");
    card.className = "mufredat-subject-card" + (isMut ? "" : " is-degil");

    let prevHtml = "";
    if (!isMut) {
      const validPrevs = prevPlans
        .map(pp => ({ pp, val: getPlanSubjectValue(pp, subj.key) }))
        .filter(x => x.val !== "");
      if (validPrevs.length > 0) {
        const chips = validPrevs.map((item, idx) => {
          const isPicked = curText.trim() === item.val.trim();
          const agoLbl = idx === 0 ? "Geçen Hafta" : `${idx + 1} Hafta Önce`;
          const wLbl = item.pp.weekLabel ? ` • ${item.pp.weekLabel}` : "";
          return `<button type="button" class="prev-week-chip${isPicked ? " active-pick" : ""}" data-prev-val="${escHtml(item.val)}">⏪ ${agoLbl} (${formatDDMM(item.pp.saturdayDate)}${escHtml(wLbl)}): ${escHtml(item.val)}</button>`;
        }).join("");
        prevHtml = `<div class="prev-week-box"><div class="prev-week-title">⏪ Hangi haftanın mevzusunda kalındı? (Seçin veya aşağıya yazın):</div><div class="prev-week-chips">${chips}</div></div>`;
      } else {
        prevHtml = `<div class="prev-week-box"><div class="prev-week-title">ℹ️ Daha önceki hafta müfredatı bulunamadı. Gelinen yeri aşağıya manuel yazabilirsiniz.</div></div>`;
      }
    }

    card.innerHTML = `
      <div class="student-top">
        <span class="student-name">${subj.icon} ${subj.title}</span>
        <span class="juz-tur-pill">${isMut ? "✅ Mutabık" : "❌ Mutabık Değil"}</span>
      </div>
      ${targetVal ? `<div class="mufredat-target-box">🎯 Bu Hafta Müfredatı: ${escHtml(targetVal)}</div>` : ""}
      <div class="mutabik-group">
        <button type="button" class="mutabik-btn btn-set-mutabik${isMut ? " active-mutabik" : ""}">✅ Mutabık</button>
        <button type="button" class="mutabik-btn btn-set-degil${!isMut ? " active-degil" : ""}">❌ Mutabık Değil</button>
      </div>
      ${prevHtml}
      <div>
        <span class="field-lbl">Raporda Görünecek Metin:</span>
        <input type="text" class="muf-subj-input" style="width:100%;" value="${escHtml(curText)}" placeholder="${escHtml(subj.placeholder)}" />
      </div>
    `;

    card.querySelector(".btn-set-mutabik").addEventListener("click", () => {
      draft[subj.key].mutabik = true;
      if (targetVal) draft[subj.key].text = targetVal;
      if (groupName === "Yeni Hazırlık") {
        if (subj.key === "ezber") {
          const stMap = ensureEzberStudentStatus(draft[subj.key], false);
          hazirlikStudents.forEach(hs => { stMap[hs.id] = true; });
        } else {
          const slots = buildTakibatDailySlots(subj.key, targetVal);
          draft[subj.key].checks = slots.map(() => true);
        }
      }
      reRender();
    });

    card.querySelector(".btn-set-degil").addEventListener("click", () => {
      draft[subj.key].mutabik = false;
      if (groupName === "Yeni Hazırlık" && Array.isArray(draft[subj.key].checks) && draft[subj.key].checks.every(Boolean)) {
        draft[subj.key].checks[draft[subj.key].checks.length - 1] = false;
      }
      const firstPrev = prevPlans.map(pp => getPlanSubjectValue(pp, subj.key)).find(Boolean);
      if (firstPrev && (!draft[subj.key].text || draft[subj.key].text.trim() === targetVal.trim())) {
        draft[subj.key].text = firstPrev;
      }
      reRender();
    });

    card.querySelectorAll(".prev-week-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        draft[subj.key].text = chip.getAttribute("data-prev-val") || "";
        reRender();
      });
    });

    card.querySelector(".muf-subj-input").addEventListener("input", (e) => {
      draft[subj.key].text = e.target.value;
      updatePreview();
    });

    frag.appendChild(card);
  });

  box.appendChild(frag);
  updatePreview();
}

function renderMufredatReportTab() {
  renderMufredatEditor(selectedMufredatGroup, {
    dateInput: "mufredatDateInput",
    weekBadge: "mufredatWeekBadge",
    holidayBanner: "mufredatHolidayBanner",
    subjectsBox: "mufredatSubjectsBox",
    waPreview: "mufredatWaPreview"
  });
}

const TAKIBAT_WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum"];
const TAKIBAT_PAGE_RANGE_RE = /(\d+)\s*[-–]\s*(\d+)(?!\s*(?:Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık))/;

function buildTakibatDailySlots(subjKey, targetVal) {
  const txt = String(targetVal || "").trim();
  if (subjKey === "siyerNebi") {
    return [{ day: "Haftalık", sub: "1 Gün / Hafta", isRange: false, startPage: null, endPage: null }];
  }

  const m = txt.match(TAKIBAT_PAGE_RANGE_RE);
  if (m) {
    const start = Number(m[1]);
    const end = Number(m[2]);
    if (end > start && (end - start) <= 200) {
      const total = end - start + 1;
      const slots = [];
      if (total >= 5) {
        const base = Math.floor(total / 5);
        const rem = total % 5;
        let cur = start;
        for (let i = 0; i < 5; i++) {
          const cnt = base + (i < rem ? 1 : 0);
          const sp = cur;
          const ep = cur + cnt - 1;
          cur = ep + 1;
          slots.push({
            day: TAKIBAT_WEEKDAYS[i],
            sub: sp === ep ? `S. ${sp}` : `${sp}–${ep}`,
            isRange: true,
            startPage: sp,
            endPage: ep,
            origStart: start,
            origEnd: end
          });
        }
      } else {
        for (let i = 0; i < 5; i++) {
          if (i < total) {
            const p = start + i;
            slots.push({ day: TAKIBAT_WEEKDAYS[i], sub: `S. ${p}`, isRange: true, startPage: p, endPage: p, origStart: start, origEnd: end });
          } else {
            slots.push({ day: TAKIBAT_WEEKDAYS[i], sub: "Tekrar", isRange: true, startPage: end, endPage: end, origStart: start, origEnd: end });
          }
        }
      }
      return slots;
    }
  }

  return TAKIBAT_WEEKDAYS.map(d => ({ day: d, sub: "", isRange: false, startPage: null, endPage: null }));
}

function ensureChecksForSubject(entry, slots, hasSavedReport) {
  if (Array.isArray(entry.checks) && entry.checks.length === slots.length) {
    return entry.checks;
  }
  // Eğer Daimi'de önceden kaydedilmiş ve Mutabık ise tüm günleri işaretli başlat; yoksa boş başlat
  const initVal = Boolean(hasSavedReport && entry.mutabik !== false);
  entry.checks = slots.map(() => initVal);
  return entry.checks;
}

function syncYeniHazirlikSubjectFromChecks(subjKey, entry, slots, targetVal) {
  const checks = Array.isArray(entry.checks) ? entry.checks : [];
  const total = slots.length;
  const doneCount = checks.filter(Boolean).length;
  const cleanTarget = String(targetVal || "").trim();

  if (doneCount === total && total > 0) {
    entry.mutabik = true;
    entry.text = cleanTarget || entry.text || "";
    return;
  }

  entry.mutabik = false;
  if (doneCount === 0) {
    entry.text = cleanTarget ? `${cleanTarget} (Başlanmadı)` : "";
    return;
  }

  const checkedSlots = slots.filter((_, idx) => checks[idx]);
  if (slots[0] && slots[0].isRange && checkedSlots.length > 0) {
    const firstPage = slots[0].origStart;
    const maxReached = Math.max(...checkedSlots.map(s => s.endPage || firstPage));
    const replaced = cleanTarget.replace(TAKIBAT_PAGE_RANGE_RE, `${firstPage} - ${maxReached}`);
    entry.text = `${replaced} (${doneCount}/${total})`;
  } else {
    entry.text = cleanTarget ? `${cleanTarget} (${doneCount}/${total} gün)` : `${doneCount}/${total} gün`;
  }
}

function ensureEzberStudentStatus(entry, hasSavedReport) {
  if (!entry.studentStatus || typeof entry.studentStatus !== "object") {
    entry.studentStatus = {};
    if (hasSavedReport && entry.mutabik !== false) {
      hazirlikStudents.forEach(hs => { entry.studentStatus[hs.id] = true; });
    }
  }
  return entry.studentStatus;
}

function syncEzberSubjectFromStudents(entry, targetVal) {
  const stMap = (entry.studentStatus && typeof entry.studentStatus === "object") ? entry.studentStatus : {};
  const total = hazirlikStudents.length;
  const done = hazirlikStudents.filter(hs => stMap[hs.id] === true).length;
  const cleanTarget = String(targetVal || "").trim();

  if (total > 0 && done === total) {
    entry.mutabik = true;
    entry.text = cleanTarget || "Tüm talebeler ezberledi";
  } else if (total > 0) {
    entry.mutabik = false;
    entry.text = cleanTarget ? `${cleanTarget} (${done}/${total} Ezberledi)` : `${done}/${total} Ezberledi`;
  }
}

function computeWeeklyEzberDailySummary(satISO) {
  const monISO = shiftISOByDays(satISO, -5);
  const totalStudents = hazirlikStudents.length;
  const datesMap = new Map();

  for (let i = 0; i < allHazirlikEzberLogs.length; i++) {
    const l = allHazirlikEzberLogs[i];
    if (!l.date || l.date < monISO || l.date > satISO) continue;
    let bucket = datesMap.get(l.date);
    if (!bucket) { bucket = { verdi: 0, vermedi: 0, total: 0 }; datesMap.set(l.date, bucket); }
    if (l.status === "Setor") bucket.verdi++;
    else if (l.status === "Tidak Setor") bucket.vermedi++;
    if (l.status) bucket.total++;
  }

  const sortedDates = Array.from(datesMap.keys()).sort();
  const latestDate = sortedDates.length ? sortedDates[sortedDates.length - 1] : "";
  const latest = latestDate ? datesMap.get(latestDate) : { verdi: 0, vermedi: 0, total: 0 };
  let totalVerdi = 0, totalVermedi = 0;
  datesMap.forEach(b => { totalVerdi += b.verdi; totalVermedi += b.vermedi; });

  return {
    activeDays: sortedDates.length,
    latestDate,
    latestVerdi: latest.verdi,
    latestVermedi: latest.vermedi,
    latestTotal: latest.total,
    totalVerdi,
    totalVermedi,
    totalStudents
  };
}

function syncDailyEzberToDaimi(dateStr) {
  const satISO = snapToSaturdayISO(dateStr || currentEzberDate || getTodayISO());
  const plan = getPlanForGroupOnSaturday("Yeni Hazırlık", satISO);
  const targetVal = getPlanSubjectValue(plan, "ezber");
  const draft = getOrCreateMufredatDraft("Yeni Hazırlık", satISO);
  if (!draft.ezber) draft.ezber = { text: targetVal, mutabik: true, checks: null, studentStatus: null };

  const sum = computeWeeklyEzberDailySummary(satISO);
  const cleanTarget = String(targetVal || "").trim();
  const stMap = {};
  if (sum.latestDate) {
    hazirlikStudents.forEach(hs => {
      const lg = _hzEzberLogByDateSid.get(`${sum.latestDate}__${hs.id}`);
      if (lg && lg.status === "Setor") stMap[hs.id] = true;
      else if (lg && lg.status === "Tidak Setor") stMap[hs.id] = false;
    });
  }
  draft.ezber.studentStatus = stMap;

  if (sum.activeDays > 0 && sum.totalStudents > 0) {
    const isAllGood = sum.latestVermedi === 0 && sum.latestVerdi > 0 && sum.latestTotal >= sum.totalStudents;
    draft.ezber.mutabik = isAllGood;
    if (isAllGood) {
      draft.ezber.text = cleanTarget || `${sum.latestVerdi}/${sum.totalStudents} Verdi`;
    } else {
      const statTxt = `${sum.latestVerdi}/${sum.totalStudents} Verdi`;
      draft.ezber.text = cleanTarget ? `${cleanTarget} (${statTxt})` : statTxt;
    }
  }
  const prevSat = selectedMufredatSaturday;
  selectedMufredatSaturday = satISO;
  saveMufredatReportFor("Yeni Hazırlık", false);
  selectedMufredatSaturday = prevSat || satISO;
}

function getActiveHazirlikGroupObjForEzber() {
  const hzGroups = getHazirlikGroups();
  if (!hzGroups.length) return null;
  if (selectedEzberGroupFilter && selectedEzberGroupFilter !== "ALL") {
    return hzGroups.find(g => g.id === selectedEzberGroupFilter) || null;
  }
  return hzGroups.length === 1 ? hzGroups[0] : null;
}

function buildHazirlikEzberWhatsAppMessage() {
  const dateStr = currentEzberDate || getTodayISO();
  const satISO = snapToSaturdayISO(dateStr);
  const plan = getPlanForGroupOnSaturday("Yeni Hazırlık", satISO);
  const targetVal = getPlanSubjectValue(plan, "ezber");
  const list = getFilteredHazirlikStudents(selectedEzberGroupFilter);
  const grpObj = getActiveHazirlikGroupObjForEzber();
  const flower = (grpObj && grpObj.flower) ? grpObj.flower : "📗";

  const lines = [`${flower}${formatTurkishDate(dateStr)}${flower}`];
  if (grpObj && grpObj.leader) lines.push(`${EMOJI.teacher}: ${grpObj.leader}`);
  const titleSuffix = grpObj ? ` (${grpObj.title})` : "";
  lines.push(`Hazırlık Ezber${titleSuffix} :`);
  if (targetVal) lines.push(`🎯 ${targetVal}`);

  list.forEach((hs, idx) => {
    const entry = hazirlikEzberEntries[hs.id] || { status: "" };
    const sched = getScheduleMatchForHazirlikStudentOnDate(hs, dateStr);
    const effKey = (sched && sched.type === "KONTROL_3AY") ? "Izin" : entry.status;
    let statusStr = "⏳";
    if (effKey === "Setor") statusStr = EMOJI.setor;
    else if (effKey === "Tidak Setor") statusStr = EMOJI.vermeyen;
    else if (effKey === "Izin") statusStr = EMOJI.izin;
    else if (effKey === "Sakit") statusStr = EMOJI.hasta;
    lines.push(`${idx + 1}. ${hs.name}${statusStr}`);
  });
  return lines.join("\n");
}

function collectHazirlikEzberRecords() {
  const dateStr = currentEzberDate || getTodayISO();
  const list = getFilteredHazirlikStudents(selectedEzberGroupFilter);
  const records = [];
  list.forEach(hs => {
    const entry = hazirlikEzberEntries[hs.id] || { status: "" };
    const sched = getScheduleMatchForHazirlikStudentOnDate(hs, dateStr);
    const finalStatus = (sched && sched.type === "KONTROL_3AY") ? "Izin" : (entry.status || "");
    if (finalStatus) {
      records.push({
        id: hs.id,
        groupId: getHazirlikEffectiveGroupIdForStudent(hs),
        name: hs.name,
        status: finalStatus
      });
    }
  });
  return { records, totalCount: list.length };
}

function applyOptimisticHazirlikEzber(dateStr, records) {
  const updatedMap = new Map();
  records.forEach(r => {
    updatedMap.set(`${dateStr}__${r.id}`, {
      date: dateStr,
      groupId: r.groupId || "",
      studentId: String(r.id).trim(),
      studentName: r.name || "",
      status: r.status || ""
    });
  });
  const nextLogs = allHazirlikEzberLogs.filter(l => !updatedMap.has(`${l.date}__${l.studentId}`));
  updatedMap.forEach(v => nextLogs.push(v));
  allHazirlikEzberLogs = nextLogs;
  rebuildHazirlikEzberIndexes();
  buildHazirlikEzberEntriesForDate(dateStr);
}

async function executeHazirlikEzberSave(records, totalCount, showBlessing = true) {
  const saveDate = currentEzberDate || getTodayISO();
  const hash = `${saveDate}|${selectedEzberGroupFilter}|${JSON.stringify(records)}`;
  const backupLogs = JSON.stringify(allHazirlikEzberLogs);

  lastSavedHzEzberHash = hash;
  applyOptimisticHazirlikEzber(saveDate, records);
  if (!pageHazirlik.classList.contains("hidden") && hazirlikActiveView === "takibat-detail" && selectedHazirlikSubjectKey === "ezber") {
    renderHazirlikTakibatDetail();
  }
  if (showBlessing) {
    playAllahRaziOlsun();
    if (records.length < totalCount) showToast(`✅ ${records.length}/${totalCount} talebe kaydedildi`);
  }

  if (!isSupabaseConfigured()) {
    syncDailyEzberToDaimi(saveDate);
    return;
  }

  if (!navigator.onLine) {
    scheduleSaveBootSnapshot();
    syncDailyEzberToDaimi(saveDate);
    enqueueOfflineWrite({ type: "hazirlik_ezber", date: saveDate, groupId: selectedEzberGroupFilter || "ALL", records });
    showToast("📡 İnternet yok — ezber kaydı telefona alındı, bağlantı gelince otomatik gönderilecek!");
    return;
  }

  inFlightWrites++;
  try {
    let data = null;
    try {
      data = await sbRpc("save_hazirlik_ezber_batch", { p_date: saveDate, p_records: records });
      if (!data || !data.ok) throw new Error((data && data.error) || "RPC hatası");
    } catch (rpcErr) {
      if (isLikelyNetworkError(rpcErr)) throw rpcErr;
      const restRows = records.map(r => ({
        log_date: saveDate,
        group_id: r.groupId || "",
        student_id: r.id,
        student_name: r.name || "",
        status: r.status || "",
        updated_at: new Date().toISOString()
      }));
      await sbFetch("/hazirlik_ezber_logs?on_conflict=log_date,student_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(restRows)
      });
      const ymCur = saveDate.slice(0, 7);
      const range = getMonthRange(ymCur);
      const firstMon = (typeof getMondayISOForDate === "function") ? getMondayISOForDate(range.start) : range.start;
      const fetchStart = firstMon < range.start ? firstMon : range.start;
      const freshRows = await sbFetch(`/hazirlik_ezber_logs?log_date=gte.${fetchStart}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status&order=id.asc&limit=5000`);
      data = { ok: true, ym: ymCur, monthLogs: freshRows || [] };
    }

    if (Array.isArray(data.monthLogs)) {
      mergeHazirlikEzberLogsForMonth(data.ym || saveDate.slice(0, 7), data.monthLogs);
    }
    buildHazirlikEzberEntriesForDate(currentEzberDate);
    lastSyncTimeStr = getNowTimeHHMM();
    lastSyncEpoch = Date.now();
    scheduleSaveBootSnapshot();
    syncDailyEzberToDaimi(saveDate);

    if (!pageHazirlik.classList.contains("hidden") && hazirlikActiveView === "takibat-detail" && selectedHazirlikSubjectKey === "ezber") {
      renderHazirlikTakibatDetail();
    }
    // Arka planda (0ms gecikme): Haftalık 2x / 3x / 4x+ ezber vermeyen anlık Push + Günlük Özet
    void maybeTriggerWeeklyMissNotification("hazirlik", saveDate, selectedEzberGroupFilter || "ALL", records);
    if (saveDate === getTodayISO()) {
      void maybeTriggerDailyCompletionNotification("hazirlik", saveDate);
    }
  } catch (err) {
    if (isLikelyNetworkError(err)) {
      scheduleSaveBootSnapshot();
      syncDailyEzberToDaimi(saveDate);
      enqueueOfflineWrite({ type: "hazirlik_ezber", date: saveDate, groupId: selectedEzberGroupFilter || "ALL", records });
      showToast("📡 Bağlantı koptu — ezber kaydı telefonda güvende, internet gelince otomatik gönderilecek!");
    } else {
      lastSavedHzEzberHash = "";
      allHazirlikEzberLogs = JSON.parse(backupLogs);
      rebuildHazirlikEzberIndexes();
      buildHazirlikEzberEntriesForDate(currentEzberDate);
      if (!pageHazirlik.classList.contains("hidden") && hazirlikActiveView === "takibat-detail" && selectedHazirlikSubjectKey === "ezber") {
        renderHazirlikTakibatDetail();
      }
      showToast("⚠️ Ezber kaydı başarısız (SQL çalıştırıldı mı?): " + err.message);
    }
  } finally {
    inFlightWrites--;
  }
}

async function deleteHazirlikEzberForCurrentDate() {
  const dateStr = currentEzberDate || getTodayISO();
  const list = getFilteredHazirlikStudents(selectedEzberGroupFilter);
  const sids = list.map(hs => hs.id);
  const grpLbl = selectedEzberGroupFilter !== "ALL" ? selectedEzberGroupFilter : "Hazırlık";
  if (!confirm(`${formatTurkishDate(dateStr)} tarihindeki ${grpLbl} ezber kaydı silinsin mi?`)) return;

  const btn = $("deleteHzEzberDateBtn");
  if (btn) btn.disabled = true;
  inFlightWrites++;
  try {
    let data = null;
    try {
      data = await sbRpc("delete_hazirlik_ezber_for_date", { p_date: dateStr, p_student_ids: sids });
      if (!data || !data.ok) throw new Error((data && data.error) || "RPC hatası");
    } catch (_) {
      for (const sid of sids) {
        await sbFetch(`/hazirlik_ezber_logs?log_date=eq.${encodeURIComponent(dateStr)}&student_id=eq.${encodeURIComponent(sid)}`, { method: "DELETE" });
      }
      const ymCur = dateStr.slice(0, 7);
      const range = getMonthRange(ymCur);
      const freshRows = await sbFetch(`/hazirlik_ezber_logs?log_date=gte.${range.start}&log_date=lte.${range.end}&select=log_date,group_id,student_id,student_name,status&order=id.asc&limit=5000`);
      data = { ok: true, ym: ymCur, monthLogs: freshRows || [] };
    }

    lastSavedHzEzberHash = "";
    if (Array.isArray(data.monthLogs)) {
      mergeHazirlikEzberLogsForMonth(data.ym || dateStr.slice(0, 7), data.monthLogs);
    }
    buildHazirlikEzberEntriesForDate(dateStr);
    scheduleSaveBootSnapshot();
    syncDailyEzberToDaimi(dateStr);
    renderHazirlikTakibatDetail();
    showToast("🗑️ Seçili günün ezber kaydı silindi");
  } catch (err) {
    showToast("Hata: " + err.message);
  } finally {
    inFlightWrites--;
    if (btn) btn.disabled = false;
  }
}

async function openHazirlikEzberDaily(returnTarget = "home", dateOverride = null, groupFilterOverride = null) {
  hazirlikEzberReturnTarget = returnTarget || "home";
  selectedHazirlikSubjectKey = "ezber";

  if (groupFilterOverride !== null) {
    selectedEzberGroupFilter = groupFilterOverride;
  } else if (getHazirlikGroups().length <= 1) {
    selectedEzberGroupFilter = "ALL";
  }

  if (dateOverride) {
    currentEzberDate = dateOverride;
  } else if (returnTarget === "takibat-menu" && selectedMufredatSaturday) {
    const todayISO = getTodayISO();
    const monISO = shiftISOByDays(selectedMufredatSaturday, -5);
    currentEzberDate = (todayISO >= monISO && todayISO <= selectedMufredatSaturday) ? todayISO : selectedMufredatSaturday;
  } else {
    currentEzberDate = getTodayISO();
  }

  selectedMufredatSaturday = snapToSaturdayISO(currentEzberDate);
  if (!mufredatPlans.length) loadMufredatLocalCache();

  buildHazirlikEzberEntriesForDate(currentEzberDate);
  setHazirlikView("takibat-detail");
  navigateTo(pageHazirlik);

  const ym = currentEzberDate.slice(0, 7);
  await Promise.all([
    loadMufredatDataFromServer(false).catch(() => {}),
    (!hazirlikStudents.length ? loadHazirlikForDate(currentEzberDate).catch(() => {}) : Promise.resolve()),
    ensureHazirlikEzberMonthLoaded(ym, false).catch(() => {})
  ]);

  if (!pageHazirlik.classList.contains("hidden") && hazirlikActiveView === "takibat-detail" && selectedHazirlikSubjectKey === "ezber") {
    buildHazirlikEzberEntriesForDate(currentEzberDate);
    renderHazirlikTakibatDetail();
  }
}

function renderHazirlikTakibatMenu() {
  if (!selectedMufredatSaturday) selectedMufredatSaturday = snapToSaturdayISO(getTodayISO());
  const satISO = selectedMufredatSaturday;

  const dateInp = $("hzTakibatDateInput");
  if (dateInp) dateInp.value = satISO;

  const plan = getPlanForGroupOnSaturday("Yeni Hazırlık", satISO);
  const weekBadge = $("hzTakibatWeekBadge");
  if (weekBadge) {
    weekBadge.textContent = plan && plan.weekLabel
      ? `${plan.weekLabel} (${formatDDMMYYYY(satISO)})`
      : formatDDMMYYYY(satISO);
  }

  const holBanner = $("hzTakibatHolidayBanner");
  const progBox = $("hzTakibatProgressBox");
  const grid = $("hzTakibatMenuGrid");
  if (!grid) return;
  grid.innerHTML = "";

  if (plan && plan.isHoliday) {
    if (holBanner) {
      holBanner.classList.remove("hidden");
      holBanner.textContent = `🏖️ Bu hafta müfredatta izin / tatil olarak işaretlenmiş: ${plan.holidayNote || "Ara İzin"}`;
    }
    if (progBox) progBox.classList.add("hidden");
    grid.innerHTML = `<div class="student-card" style="grid-column:1/-1; text-align:center; color:var(--muted);">İzin haftasında takibat dersi bulunmuyor.</div>`;
    return;
  }

  if (holBanner) {
    if (!plan) {
      holBanner.classList.remove("hidden");
      holBanner.textContent = `ℹ️ ${formatDDMMYYYY(satISO)} tarihi için Yeni Hazırlık müfredat planı bulunamadı. 'Daimi → Müfredat Listesi' sekmesinden ekleyebilirsiniz.`;
    } else {
      holBanner.classList.add("hidden");
    }
  }

  const repKey = `Yeni Hazırlık__${satISO}`;
  const hasSavedReport = Boolean(mufredatReports[repKey]);
  const draft = getOrCreateMufredatDraft("Yeni Hazırlık", satISO);

  let completedSubjects = 0;
  const totalSubjects = YENI_HAZIRLIK_SUBJECTS.length;

  const cardsHtml = YENI_HAZIRLIK_SUBJECTS.map(subj => {
    const targetVal = getPlanSubjectValue(plan, subj.key);
    if (!draft[subj.key]) draft[subj.key] = { text: targetVal, mutabik: true, checks: null, studentStatus: null };
    const entry = draft[subj.key];

    let badgeText = "";
    let isDone = false;

    if (subj.key === "ezber") {
      const sum = computeWeeklyEzberDailySummary(satISO);
      const totalSt = hazirlikStudents.length;
      if (totalSt === 0) {
        isDone = false;
        badgeText = "Talebe Yok";
      } else if (sum.activeDays > 0) {
        isDone = sum.latestVermedi === 0 && sum.latestVerdi > 0 && sum.latestTotal >= totalSt;
        badgeText = `${isDone ? "✅ " : ""}${sum.latestVerdi}/${totalSt} • ${sum.activeDays} Gün`;
      } else {
        isDone = false;
        badgeText = `0/${totalSt} Günlük`;
      }
    } else {
      const slots = buildTakibatDailySlots(subj.key, targetVal);
      const checks = ensureChecksForSubject(entry, slots, hasSavedReport);
      const doneCnt = checks.filter(Boolean).length;
      isDone = doneCnt === slots.length && slots.length > 0;
      badgeText = `${isDone ? "✅ " : ""}${doneCnt}/${slots.length}`;
    }

    if (isDone) completedSubjects++;
    const extraCls = isDone ? " is-done" : (subj.key === "ezber" ? " is-ezber" : "");

    return `<button type="button" class="hz-subject-pick-btn${extraCls}" data-open-hz-subj="${subj.key}">
      <div class="hz-subject-pick-top">
        <span class="hz-subject-pick-icon">${subj.icon}</span>
        <span class="hz-chk-badge${isDone ? " is-done" : ""}">${escHtml(badgeText)}</span>
      </div>
      <div class="hz-subject-pick-title">${escHtml(subj.title)}</div>
      <div class="hz-subject-pick-sub">${escHtml(targetVal || "Müfredat hedefi yok")}</div>
    </button>`;
  }).join("");

  grid.innerHTML = cardsHtml;

  if (progBox) {
    const pct = totalSubjects > 0 ? Math.round((completedSubjects / totalSubjects) * 100) : 0;
    progBox.classList.remove("hidden");
    progBox.innerHTML = `
      <div class="hz-progress-top">
        <span>📊 Haftalık Takibat Ders Durumu</span>
        <span>${completedSubjects}/${totalSubjects} Ders Tamamlandı (%${pct})</span>
      </div>
      <div class="hz-progress-track"><div class="hz-progress-fill" style="width:${pct}%;"></div></div>
    `;
  }
}

function renderHazirlikTakibatDetail() {
  if (!selectedMufredatSaturday) selectedMufredatSaturday = snapToSaturdayISO(getTodayISO());
  const satISO = selectedMufredatSaturday;
  const subj = YENI_HAZIRLIK_SUBJECTS.find(s => s.key === selectedHazirlikSubjectKey) || YENI_HAZIRLIK_SUBJECTS[0];
  const plan = getPlanForGroupOnSaturday("Yeni Hazırlık", satISO);
  const targetVal = getPlanSubjectValue(plan, subj.key);
  const repKey = `Yeni Hazırlık__${satISO}`;
  const hasSavedReport = Boolean(mufredatReports[repKey]);
  const draft = getOrCreateMufredatDraft("Yeni Hazırlık", satISO);
  if (!draft[subj.key]) draft[subj.key] = { text: targetVal, mutabik: true, checks: null, studentStatus: null };
  const entry = draft[subj.key];

  const headCard = $("hzTakibatDetailHeadCard");
  if (headCard) {
    const weekStr = (plan && plan.weekLabel) ? `${plan.weekLabel} (${formatDDMMYYYY(satISO)})` : formatDDMMYYYY(satISO);
    headCard.innerHTML = `
      <div class="hz-detail-head-top">
        <span class="hz-detail-head-title">${subj.icon} ${escHtml(subj.title)}</span>
        <span class="juz-tur-pill">${escHtml(weekStr)}</span>
      </div>
      <div class="hz-detail-head-target">🎯 ${escHtml(targetVal || "Bu hafta için müfredat hedefi girilmemiş")}</div>
    `;
  }

  const ezberBar = $("hzEzberGroupBar");
  const body = $("hzTakibatDetailBody");
  const waBtn = $("waHzTakibatDetailBtn");
  if (!body) return;
  body.innerHTML = "";

  const waPrevCard = $("hzEzberWaPreviewCard");
  const waPrevEl = $("hzEzberWaPreview");

  // --- ÖZEL GÖRÜNÜM: EZBER (GÜNLÜK YOKLAMA — HAFIZLIK İLE BİREBİR AYNI) ---
  if (subj.key === "ezber") {
    const dateStr = currentEzberDate || getTodayISO();
    const ezSatISO = snapToSaturdayISO(dateStr);
    const ezPlan = getPlanForGroupOnSaturday("Yeni Hazırlık", ezSatISO);
    const ezTarget = getPlanSubjectValue(ezPlan, "ezber");

    if (headCard) {
      const weekStr = (ezPlan && ezPlan.weekLabel) ? `${ezPlan.weekLabel} (${formatDDMMYYYY(ezSatISO)})` : formatDDMMYYYY(ezSatISO);
      headCard.innerHTML = `
        <div class="hz-detail-head-top">
          <span class="hz-detail-head-title">📗 Hazırlık Ezber • Günlük Takip</span>
          <span class="juz-tur-pill">${escHtml(weekStr)}</span>
        </div>
        <div class="hz-detail-head-target">🎯 ${escHtml(ezTarget || "Bu hafta için ezber hedefi girilmemiş")}</div>
      `;
    }

    if (waBtn) waBtn.textContent = "📲 WhatsApp'a Gönder";
    if ($("saveHzTakibatBtn")) {
      $("saveHzTakibatBtn").classList.add("hidden");
      if ($("saveHzTakibatBtn").parentElement) $("saveHzTakibatBtn").parentElement.style.gridTemplateColumns = "1fr";
    }
    renderHazirlikGroupSwitcher(ezberBar, selectedEzberGroupFilter, true);

    const list = getFilteredHazirlikStudents(selectedEzberGroupFilter);
    const grpObj = getActiveHazirlikGroupObjForEzber();
    const hasSavedForDate = list.some(hs => _hzEzberLogByDateSid.has(`${dateStr}__${hs.id}`));

    // Eksik günler uyarısı (Hafızlık ile aynı)
    const missingDates = getMissingDatesForHazirlikEzber(selectedEzberGroupFilter, dateStr.slice(0, 7));
    if (missingDates.length > 0) {
      const missDiv = document.createElement("div");
      missDiv.className = "missing-banner";
      missDiv.innerHTML = `<div>⚠️ Uyarı: Şu tarihlerde ezber kaydı eksik:</div><div class="missing-chips">${missingDates.map(m => `<button type="button" class="missing-date-btn" data-fill-ezber-date="${m}">📅 ${formatTurkishDate(m)} Doldur</button>`).join("")}</div>`;
      missDiv.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-fill-ezber-date]");
        if (!b) return;
        const dt = b.getAttribute("data-fill-ezber-date");
        currentEzberDate = dt;
        selectedMufredatSaturday = snapToSaturdayISO(dt);
        await ensureHazirlikEzberMonthLoaded(dt.slice(0, 7), false).catch(() => {});
        buildHazirlikEzberEntriesForDate(dt);
        renderHazirlikTakibatDetail();
      });
      body.appendChild(missDiv);
    }

    // Tarih seçici + Hoca rozeti + Günü Sil butonu
    const ctrlBar = document.createElement("div");
    ctrlBar.className = "controls-bar controls-bar-daily";
    const hocaTxt = grpObj ? `${EMOJI.teacher} Hoca: ${grpObj.leader || "-"}` : "📗 Hazırlık Ezber";
    ctrlBar.innerHTML = `
      <div class="date-box daily-date-row">
        <label for="hzEzberDateInput">📅 Tarih:</label>
        <input type="date" id="hzEzberDateInput" value="${escHtml(dateStr)}" />
      </div>
      <div class="daily-meta-row">
        <div class="juz-tur-pill">${escHtml(hocaTxt)}</div>
        <button id="deleteHzEzberDateBtn" class="btn-del btn-del-compact${hasSavedForDate ? "" : " hidden"}" type="button" title="Seçili tarihin ezber kaydını sil">🗑️ Günü Sil</button>
      </div>
    `;
    ctrlBar.querySelector("#hzEzberDateInput").addEventListener("change", async (e) => {
      if (!e.target.value) return;
      currentEzberDate = e.target.value;
      selectedMufredatSaturday = snapToSaturdayISO(currentEzberDate);
      await ensureHazirlikEzberMonthLoaded(currentEzberDate.slice(0, 7), false).catch(() => {});
      buildHazirlikEzberEntriesForDate(currentEzberDate);
      renderHazirlikTakibatDetail();
    });
    ctrlBar.querySelector("#deleteHzEzberDateBtn").addEventListener("click", deleteHazirlikEzberForCurrentDate);
    body.appendChild(ctrlBar);

    if (!list.length) {
      const emptyCard = document.createElement("div");
      emptyCard.className = "student-card";
      emptyCard.style.marginBottom = "12px";
      emptyCard.innerHTML = `Henüz Hazırlık talebesi eklenmemiş. Önce <strong>Hazırlık İşlemleri → Talebeler</strong> bölümünden talebe ekleyin.`;
      body.appendChild(emptyCard);
      if (waPrevCard) waPrevCard.classList.add("hidden");
      return;
    }

    const listWrap = document.createElement("div");
    listWrap.className = "student-list";
    const multiHz = getHazirlikGroups().length > 1;
    const holidayToday = isHolidayISO(dateStr);

    list.forEach((hs, idx) => {
      if (!hazirlikEzberEntries[hs.id]) {
        const ex = _hzEzberLogByDateSid.get(`${dateStr}__${hs.id}`);
        hazirlikEzberEntries[hs.id] = { status: ex ? ex.status : "" };
      }
      const ezEntry = hazirlikEzberEntries[hs.id];
      const sched = getScheduleMatchForHazirlikStudentOnDate(hs, dateStr);
      const isControl = sched && sched.type === "KONTROL_3AY";
      if (isControl && !ezEntry.status) ezEntry.status = "Izin";

      const activeStatus = isControl ? "Izin" : ezEntry.status;
      const grpId = getHazirlikEffectiveGroupIdForStudent(hs);
      const pillParts = [];
      if (multiHz && selectedEzberGroupFilter === "ALL" && grpId) pillParts.push(grpId);
      if (isControl) pillParts.push("3 Aylık Kontrolü (İzin)");
      else if (sched) pillParts.push(sched.note || "Tatil");

      const card = document.createElement("div");
      card.className = "student-card";
      card.innerHTML = `
        <div class="student-top">
          <span class="student-name">${idx + 1}. ${escHtml(hs.name)}</span>
          ${pillParts.length ? `<span class="juz-tur-pill">${escHtml(pillParts.join(" • "))}</span>` : ""}
        </div>
      `;

      const grpRow = document.createElement("div");
      grpRow.className = "status-group";
      const btnRefs = [];

      STATUS_OPTIONS.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "st-btn" + (!holidayToday && activeStatus === opt.key ? ` ${opt.cls}` : "");
        btn.textContent = opt.label;
        btn.dataset.statusKey = opt.key;
        btn.addEventListener("click", () => {
          ezEntry.status = opt.key;
          if (!holidayToday) {
            btnRefs.forEach(b => {
              b.classList.remove("active-setor", "active-vermeyen", "active-izin", "active-hasta");
              if (b.dataset.statusKey === opt.key) b.classList.add(opt.cls);
            });
          }
          if (waPrevEl) waPrevEl.textContent = buildHazirlikEzberWhatsAppMessage();
          if (typeof onHazirlikEzberTapAutoSave54 === "function") onHazirlikEzberTapAutoSave54(hs, opt);
        });
        btnRefs.push(btn);
        grpRow.appendChild(btn);
      });

      card.appendChild(grpRow);
      listWrap.appendChild(card);
    });

    body.appendChild(listWrap);
    if (waPrevCard && waPrevEl) {
      waPrevCard.classList.remove("hidden");
      waPrevEl.textContent = buildHazirlikEzberWhatsAppMessage();
    }
    return;
  }

  // --- DİĞER 6 DERS: PZT–CUM GÜNLÜK CENTANG ÇİZELGESİ ---
  if (waPrevCard) waPrevCard.classList.add("hidden");
  if (ezberBar) { ezberBar.classList.add("hidden"); ezberBar.innerHTML = ""; }
  if (waBtn) waBtn.textContent = "📜 Daimi Raporu & WA";
  if ($("saveHzTakibatBtn")) {
    $("saveHzTakibatBtn").classList.remove("hidden");
    if ($("saveHzTakibatBtn").parentElement) $("saveHzTakibatBtn").parentElement.style.gridTemplateColumns = "";
  }

  const slots = buildTakibatDailySlots(subj.key, targetVal);
  const checks = ensureChecksForSubject(entry, slots, hasSavedReport);
  const doneCnt = checks.filter(Boolean).length;
  const isAllDone = doneCnt === slots.length && slots.length > 0;
  const isSingle = slots.length === 1;

  const card = document.createElement("div");
  card.className = "hz-chk-card" + (isAllDone ? " is-done" : "");
  card.style.marginBottom = "12px";

  let gridHtml = "";
  if (isSingle) {
    const ck = Boolean(checks[0]);
    gridHtml = `<button type="button" class="hz-chk-single${ck ? " checked" : ""}" data-slot-idx="0">${ck ? "✅ Haftalık Siyer Dersi İşlendi" : "○ Haftalık Siyer Dersi (İşaretleyin)"}</button>`;
  } else {
    const btns = slots.map((sl, i) => {
      const ck = Boolean(checks[i]);
      return `<button type="button" class="hz-chk-btn${ck ? " checked" : ""}" data-slot-idx="${i}"><span class="hz-chk-day">${ck ? "✓" : "○"} ${escHtml(sl.day)}</span>${sl.sub ? `<span class="hz-chk-sub">${escHtml(sl.sub)}</span>` : ""}</button>`;
    }).join("");
    gridHtml = `<div class="hz-chk-grid">${btns}</div>`;
  }

  card.innerHTML = `
    <div class="hz-chk-head">
      <div class="hz-chk-title-wrap">
        <div class="hz-chk-title">📅 Haftalık İlerleme (Pazartesi – Cuma)</div>
        <div class="hz-chk-target">${isAllDone ? "✅ Bu haftanın hedefi tamamlandı (Daimi: Mutabık)" : `İşaretlenen: ${doneCnt}/${slots.length}`}</div>
      </div>
      <div class="hz-chk-right">
        <span class="hz-chk-badge${isAllDone ? " is-done" : ""}">${isAllDone ? "✅ " : ""}${doneCnt}/${slots.length}</span>
        ${isSingle ? "" : `<button type="button" class="hz-chk-all-btn">⚡ Tümü</button>`}
      </div>
    </div>
    ${gridHtml}
  `;

  card.querySelectorAll("[data-slot-idx]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-slot-idx"));
      checks[idx] = !checks[idx];
      syncYeniHazirlikSubjectFromChecks(subj.key, entry, slots, targetVal);
      renderHazirlikTakibatDetail();
    });
  });

  const allBtn = card.querySelector(".hz-chk-all-btn");
  if (allBtn) {
    allBtn.addEventListener("click", () => {
      const targetState = !checks.every(Boolean);
      for (let i = 0; i < checks.length; i++) checks[i] = targetState;
      syncYeniHazirlikSubjectFromChecks(subj.key, entry, slots, targetVal);
      renderHazirlikTakibatDetail();
    });
  }

  body.appendChild(card);
}

function renderMufredatPlanTab() {
  const titleEl = $("mufredatPlanTitle");
  if (titleEl) titleEl.textContent = `📅 ${selectedMufredatPlanGroup} Müfredat Haftaları`;

  const list = getPlansForMufredatGroup(selectedMufredatPlanGroup);
  const subjects = getSubjectsForMufredatGroup(selectedMufredatPlanGroup);
  const box = $("mufredatPlanList");
  box.innerHTML = "";

  if (!list.length) {
    box.innerHTML = `<div class="student-card">Bu grup için henüz müfredat haftası yok. '+ Yeni Hafta Ekle' butonuna basın.</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "student-card" + (p.isHoliday ? " card-haslama" : "");

    const subjectInputsHtml = p.isHoliday
      ? `<div><span class="field-lbl">İzin / Tatil Notu</span><input type="text" class="mp-hol-note" style="width:100%;" value="${escHtml(p.holidayNote)}" placeholder="Örn: Ara İzin" /></div>`
      : subjects.map(s => `<div><span class="field-lbl">${s.icon} ${s.title}</span><input type="text" class="mp-subj" data-subj-key="${s.key}" style="width:100%;" value="${escHtml(getPlanSubjectValue(p, s.key))}" placeholder="${escHtml(s.placeholder)}" /></div>`).join("");

    card.innerHTML = `
      <div class="mufredat-plan-grid">
        <div>
          <span class="field-lbl">Cumartesi Tarihi</span>
          <input type="date" class="mp-date" style="width:100%;" value="${escHtml(p.saturdayDate)}" />
        </div>
        <div>
          <span class="field-lbl">Hafta Adı</span>
          <input type="text" class="mp-label" style="width:100%;" value="${escHtml(p.weekLabel)}" placeholder="Örn: 1. Hafta" />
        </div>
        <div style="display:flex; gap:6px; align-items:center;">
          <button type="button" class="st-btn mp-toggle-hol" style="min-height:38px; padding:6px 9px; font-size:0.75rem; ${p.isHoliday ? "background:var(--warn-bg); color:var(--warn-tx); border-color:#f59e0b;" : ""}">${p.isHoliday ? "🏖️ İzinli" : "📖 Ders"}</button>
          <button type="button" class="btn-del mp-del" title="Haftayı Sil">🗑️</button>
        </div>
      </div>
      ${subjectInputsHtml}
    `;

    card.querySelector(".mp-date").addEventListener("change", (e) => {
      if (!e.target.value) return;
      p.saturdayDate = snapToSaturdayISO(e.target.value);
      e.target.value = p.saturdayDate;
    });
    card.querySelector(".mp-label").addEventListener("input", (e) => { p.weekLabel = e.target.value; });
    card.querySelector(".mp-toggle-hol").addEventListener("click", () => {
      p.isHoliday = !p.isHoliday;
      if (p.isHoliday && !p.holidayNote) p.holidayNote = "Ara İzin";
      renderMufredatPlanTab();
    });
    const holInp = card.querySelector(".mp-hol-note");
    if (holInp) holInp.addEventListener("input", (e) => { p.holidayNote = e.target.value; });
    card.querySelectorAll(".mp-subj").forEach(inp => {
      inp.addEventListener("input", (e) => {
        setPlanSubjectValue(p, inp.getAttribute("data-subj-key"), e.target.value);
      });
    });

    card.querySelector(".mp-del").addEventListener("click", () => {
      deletedMufredatPlanIds.push(p.id);
      mufredatPlans = mufredatPlans.filter(x => x.id !== p.id);
      renderMufredatPlanTab();
      showToast("Hafta listeden çıkarıldı (Kaydet'e basın)");
    });
    frag.appendChild(card);
  });

  box.appendChild(frag);
}

async function saveMufredatReportFor(groupName, showBlessing = true) {
  const sat = selectedMufredatSaturday || snapToSaturdayISO(getTodayISO());
  const key = `${groupName}__${sat}`;
  const d = getOrCreateMufredatDraft(groupName, sat);

  const savedCopy = JSON.parse(JSON.stringify(d));
  mufredatReports[key] = savedCopy;
  mufredatDrafts[key] = JSON.parse(JSON.stringify(d));
  saveMufredatLocalCache();
  if (showBlessing) playAllahRaziOlsun();

  if (!isSupabaseConfigured()) return;

  const isYH = groupName === "Yeni Hazırlık";
  const kiratObj = isYH ? (d.talim || { text: "", mutabik: true }) : (d.kirat || { text: "", mutabik: true });
  const ilmihalObj = d.ilmihal || { text: "", mutabik: true };
  const rikaObj = d.rika || { text: "", mutabik: true };

  const baseRow = {
    id: `mr_${groupName.replace(/\s+/g, "_")}_${sat}`,
    group_name: groupName,
    saturday_date: sat,
    kirat_text: kiratObj.text || "",
    kirat_mutabik: kiratObj.mutabik !== false,
    ilmihal_text: ilmihalObj.text || "",
    ilmihal_mutabik: ilmihalObj.mutabik !== false,
    rika_text: rikaObj.text || "",
    rika_mutabik: rikaObj.mutabik !== false,
    updated_at: new Date().toISOString()
  };

  inFlightWrites++;
  try {
    try {
      await sbFetch("/mufredat_reports?on_conflict=group_name,saturday_date", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([{ ...baseRow, extra_data: isYH ? d : {} }])
      });
    } catch (_) {
      await sbFetch("/mufredat_reports?on_conflict=group_name,saturday_date", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([baseRow])
      });
    }
  } catch (err) {
    if (showBlessing) showToast("⚠️ Sunucuya yazılamadı (yerel kaydedildi): " + err.message);
  } finally {
    inFlightWrites--;
  }
}

let daimiActiveView = "groups-mufredat"; // "groups-mufredat" | "groups-plan" | "mufredat" | "plan" | "hadis"

const DAIMI_GROUP_CARDS_META = [
  { name: "Yeni Hazırlık", icon: "🌱", sub: "7 Ders • Takibat & Cumartesi Raporu", neviCls: "nevi-hazirlik", badge: "Yeni Hazırlık" },
  { name: "Hafızlık", icon: "📖", sub: "Kırat • İlmihal • Rika", neviCls: "", badge: "" },
  { name: "Hafızlık B", icon: "🔁", sub: "Kırat • İlmihal • Rika", neviCls: "", badge: "Hafızlık B" }
];

function renderDaimiGroupsPickGrid(targetMode) {
  const grid = $("daimiGroupsPickGrid");
  if (!grid) return;
  if (!selectedMufredatSaturday) selectedMufredatSaturday = snapToSaturdayISO(getTodayISO());
  const satISO = selectedMufredatSaturday;

  grid.innerHTML = DAIMI_GROUP_CARDS_META.map(meta => {
    const grpPlans = getPlansForMufredatGroup(meta.name);
    const repSaved = Boolean(mufredatReports[`${meta.name}__${satISO}`]);
    const countLabel = targetMode === "plan"
      ? `${grpPlans.length} Hafta`
      : `${getSubjectsForMufredatGroup(meta.name).length} Ders`;
    const statusBadge = targetMode === "mufredat"
      ? `<div class="group-pick-status ${repSaved ? "st-done" : "st-wait"}">${repSaved ? "✅ Kayıtlı" : "⏳ Bekliyor"} (${formatDDMM(satISO)})</div>`
      : `<div class="group-pick-status st-done">📅 Kasım 2026+</div>`;
    const pillHtml = meta.badge
      ? ` <span class="group-nevi-pill${meta.neviCls ? ` ${meta.neviCls}` : ""}">${escHtml(meta.badge)}</span>`
      : "";

    return `<button type="button" class="group-pick-btn" data-pick-daimi-grp="${escHtml(meta.name)}" data-pick-daimi-mode="${targetMode}">
      <div class="group-pick-top"><span>${meta.icon}</span><span class="group-pick-count">${escHtml(countLabel)}</span></div>
      <div class="group-pick-title">${escHtml(meta.name)}${pillHtml}</div>
      <div class="group-pick-hoca">${escHtml(meta.sub)}</div>
      ${statusBadge}
    </button>`;
  }).join("");
}

function setDaimiView(viewName) {
  daimiActiveView = viewName;
  const viewIds = ["daimiGroupsPickView", "daimiMufredatView", "daimiPlanView", "daimiHadisView"];
  const activeIdMap = {
    "groups-mufredat": "daimiGroupsPickView",
    "groups-plan": "daimiGroupsPickView",
    "mufredat": "daimiMufredatView",
    "plan": "daimiPlanView",
    "hadis": "daimiHadisView"
  };
  const showId = activeIdMap[viewName] || "daimiGroupsPickView";
  viewIds.forEach(id => {
    const el = $(id);
    if (el) el.classList.toggle("hidden", id !== showId);
  });

  const titleEl = $("daimiPageTitle");
  const backBtn = $("backFromHadisBtn");

  if (viewName === "groups-mufredat") {
    if (titleEl) titleEl.textContent = "📋 Müfredat Takibi • Grup Seçin";
    if (backBtn) backBtn.textContent = "← Ana Sayfa";
    renderDaimiGroupsPickGrid("mufredat");
  } else if (viewName === "groups-plan") {
    if (titleEl) titleEl.textContent = "📅 Müfredat Listesi • Grup Seçin";
    if (backBtn) backBtn.textContent = "← Ana Sayfa";
    renderDaimiGroupsPickGrid("plan");
  } else if (viewName === "mufredat") {
    const meta = DAIMI_GROUP_CARDS_META.find(m => m.name === selectedMufredatGroup);
    if (titleEl) titleEl.textContent = `${meta ? meta.icon : "📋"} ${selectedMufredatGroup} • Müfredat Takibi`;
    if (backBtn) backBtn.textContent = "← Gruplar";
    renderMufredatReportTab();
  } else if (viewName === "plan") {
    const meta = DAIMI_GROUP_CARDS_META.find(m => m.name === selectedMufredatPlanGroup);
    if (titleEl) titleEl.textContent = `${meta ? meta.icon : "📅"} ${selectedMufredatPlanGroup} • Müfredat Listesi`;
    if (backBtn) backBtn.textContent = "← Gruplar";
    renderMufredatPlanTab();
  } else if (viewName === "hadis") {
    if (titleEl) titleEl.textContent = "🕌 Haftalık Hadis-i Şerif";
    if (backBtn) backBtn.textContent = "← Ana Sayfa";
    renderHadisIframeOnly();
  }
}

if ($("daimiGroupsPickGrid")) {
  $("daimiGroupsPickGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pick-daimi-grp]");
    if (!btn) return;
    const grpName = btn.getAttribute("data-pick-daimi-grp") || "Hafızlık";
    const mode = btn.getAttribute("data-pick-daimi-mode") || "mufredat";
    if (mode === "plan") {
      selectedMufredatPlanGroup = grpName;
      setDaimiView("plan");
    } else {
      selectedMufredatGroup = grpName;
      setDaimiView("mufredat");
    }
  });
}

function renderHadisIframeOnly() {
  setHadithDisplayText(getEffectiveHadithText());
  const iframe = $("hadisIframe");
  const warn = $("hadisUrlWarning");
  const tabLink = $("openHadisTabLink");
  const loader = $("hadisFrameLoader");
  const cleanHadis = (HADIS_SCRIPT_URL || "").trim();
  if (!cleanHadis || cleanHadis.startsWith("BURAYA_")) {
    warn.classList.remove("hidden");
    tabLink.href = "#";
    iframe.src = "about:blank";
    if (loader) loader.classList.add("hidden");
    return;
  }
  warn.classList.add("hidden");
  tabLink.href = cleanHadis;
  if (iframe.getAttribute("src") !== cleanHadis) {
    if (loader) loader.classList.remove("hidden");
    iframe.src = cleanHadis;
  }
}

if ($("hadisIframe")) {
  $("hadisIframe").addEventListener("load", () => {
    if ($("hadisFrameLoader")) $("hadisFrameLoader").classList.add("hidden");
  });
}

if ($("copyHadisBtn")) {
  $("copyHadisBtn").addEventListener("click", copyActiveHadithAction);
}

if ($("shareHadisWaBtn")) {
  $("shareHadisWaBtn").addEventListener("click", shareActiveHadithWaAction);
}

async function openDaimiSection(sectionMode) {
  if (!selectedMufredatSaturday) selectedMufredatSaturday = snapToSaturdayISO(getTodayISO());
  if (!mufredatPlans.length) loadMufredatLocalCache();

  if (sectionMode === "hadis") {
    setDaimiView("hadis");
    navigateTo(pageHadis);
    return;
  }

  const targetView = sectionMode === "plan" ? "groups-plan" : "groups-mufredat";
  setDaimiView(targetView);
  navigateTo(pageHadis);
  await loadMufredatDataFromServer(false).catch(() => {});
  if (!pageHadis.classList.contains("hidden")) {
    setDaimiView(daimiActiveView);
  }
}

$("mufredatDateInput").addEventListener("change", (e) => {
  if (!e.target.value) return;
  selectedMufredatSaturday = snapToSaturdayISO(e.target.value);
  e.target.value = selectedMufredatSaturday;
  renderMufredatReportTab();
});
$("mufredatPrevSatBtn").addEventListener("click", () => {
  selectedMufredatSaturday = shiftISOByDays(selectedMufredatSaturday || snapToSaturdayISO(getTodayISO()), -7);
  renderMufredatReportTab();
});
$("mufredatNextSatBtn").addEventListener("click", () => {
  selectedMufredatSaturday = shiftISOByDays(selectedMufredatSaturday || snapToSaturdayISO(getTodayISO()), 7);
  renderMufredatReportTab();
});
$("saveMufredatReportBtn").addEventListener("click", () => saveMufredatReportFor(selectedMufredatGroup, true));
$("waMufredatReportBtn").addEventListener("click", () => {
  const sat = selectedMufredatSaturday || snapToSaturdayISO(getTodayISO());
  const msg = buildMufredatWhatsAppMessageFor(selectedMufredatGroup, sat);
  saveMufredatReportFor(selectedMufredatGroup, false);
  openWhatsAppWithMessage(msg, "");
});

async function refreshTakibatWeekMenu() {
  const sat = selectedMufredatSaturday || snapToSaturdayISO(getTodayISO());
  const mon = shiftISOByDays(sat, -5);
  await Promise.all([
    ensureHazirlikEzberMonthLoaded(sat.slice(0, 7), false).catch(() => {}),
    mon.slice(0, 7) !== sat.slice(0, 7) ? ensureHazirlikEzberMonthLoaded(mon.slice(0, 7), false).catch(() => {}) : Promise.resolve()
  ]);
  renderHazirlikTakibatMenu();
}
$("hzTakibatDateInput").addEventListener("change", (e) => {
  if (!e.target.value) return;
  selectedMufredatSaturday = snapToSaturdayISO(e.target.value);
  e.target.value = selectedMufredatSaturday;
  refreshTakibatWeekMenu();
});
$("hzTakibatPrevSatBtn").addEventListener("click", () => {
  selectedMufredatSaturday = shiftISOByDays(selectedMufredatSaturday || snapToSaturdayISO(getTodayISO()), -7);
  refreshTakibatWeekMenu();
});
$("hzTakibatNextSatBtn").addEventListener("click", () => {
  selectedMufredatSaturday = shiftISOByDays(selectedMufredatSaturday || snapToSaturdayISO(getTodayISO()), 7);
  refreshTakibatWeekMenu();
});
$("hzTakibatMenuGrid").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-open-hz-subj]");
  if (!btn) return;
  const key = btn.getAttribute("data-open-hz-subj") || "topluOkuma";
  if (key === "ezber") {
    await openHazirlikEzberDaily("takibat-menu");
    return;
  }
  selectedHazirlikSubjectKey = key;
  setHazirlikView("takibat-detail");
});
$("saveHzTakibatBtn").addEventListener("click", () => {
  if (selectedHazirlikSubjectKey === "ezber") {
    const { records, totalCount } = collectHazirlikEzberRecords();
    if (!records.length) { showToast("⚠️ Lütfen en az bir hazırlık talebesi için durum seçin!"); return; }
    executeHazirlikEzberSave(records, totalCount, true);
    return;
  }
  saveMufredatReportFor("Yeni Hazırlık", true);
});
$("waHzTakibatDetailBtn").addEventListener("click", () => {
  if (selectedHazirlikSubjectKey === "ezber") {
    const { records, totalCount } = collectHazirlikEzberRecords();
    const dateStr = currentEzberDate || getTodayISO();
    const hash = `${dateStr}|${selectedEzberGroupFilter}|${JSON.stringify(records)}`;
    const msg = buildHazirlikEzberWhatsAppMessage();
    if (records.length > 0 && isSupabaseConfigured() && hash !== lastSavedHzEzberHash) {
      executeHazirlikEzberSave(records, totalCount, false);
    }
    openWhatsAppWithMessage(msg, "");
    return;
  }
  saveMufredatReportFor("Yeni Hazırlık", false);
  selectedMufredatGroup = "Yeni Hazırlık";
  navigateTo(pageHadis);
  setDaimiView("mufredat");
  showToast("📜 Yeni Hazırlık haftalık raporu Daimi ile senkronlandı");
});
$("openDaimiFromHzTakibatBtn").addEventListener("click", async () => {
  saveMufredatReportFor("Yeni Hazırlık", false);
  selectedMufredatGroup = "Yeni Hazırlık";
  navigateTo(pageHadis);
  setDaimiView("mufredat");
  showToast("📜 Yeni Hazırlık haftalık raporu Daimi ile senkronlandı");
});

$("addMufredatPlanBtn").addEventListener("click", () => {
  const existing = getPlansForMufredatGroup(selectedMufredatPlanGroup);
  const lastSat = existing.length ? existing[existing.length - 1].saturdayDate : snapToSaturdayISO(getTodayISO());
  const nextSat = existing.length ? shiftISOByDays(lastSat, 7) : lastSat;
  const nextNum = existing.length + 1;
  mufredatPlans.push({
    id: `mp_${selectedMufredatPlanGroup.replace(/\s+/g, "_")}_${nextSat}_${Date.now()}`,
    groupName: selectedMufredatPlanGroup,
    saturdayDate: nextSat,
    weekLabel: `${nextNum}. Hafta`,
    kirat: "",
    ilmihal: "",
    rika: "",
    isHoliday: false,
    holidayNote: "",
    extraSubjects: {}
  });
  renderMufredatPlanTab();
});

$("saveMufredatPlanBtn").addEventListener("click", async () => {
  const grpPlans = getPlansForMufredatGroup(selectedMufredatPlanGroup);
  const dedupMap = new Map();
  grpPlans.forEach(p => {
    p.saturdayDate = snapToSaturdayISO(p.saturdayDate);
    dedupMap.set(p.saturdayDate, p);
  });
  const otherPlans = mufredatPlans.filter(p => p.groupName !== selectedMufredatPlanGroup);
  const cleanGrpPlans = Array.from(dedupMap.values()).sort((a, b) => a.saturdayDate.localeCompare(b.saturdayDate));
  mufredatPlans = otherPlans.concat(cleanGrpPlans);
  mufredatDrafts = {};
  saveMufredatLocalCache();

  const delIds = deletedMufredatPlanIds.slice();
  deletedMufredatPlanIds = [];
  renderMufredatPlanTab();
  playAllahRaziOlsun();

  if (!isSupabaseConfigured()) return;
  inFlightWrites++;
  try {
    for (const did of delIds) {
      if (!did) continue;
      await sbFetch(`/mufredat_plans?id=eq.${encodeURIComponent(did)}`, { method: "DELETE" }).catch(() => {});
    }
    if (cleanGrpPlans.length > 0) {
      const payloadWithExtra = cleanGrpPlans.map(p => ({
        id: p.id,
        group_name: p.groupName,
        saturday_date: p.saturdayDate,
        week_label: p.weekLabel || "",
        kirat: p.kirat || "",
        ilmihal: p.ilmihal || "",
        rika: p.rika || "",
        is_holiday: Boolean(p.isHoliday),
        holiday_note: p.holidayNote || "",
        extra_subjects: p.groupName === "Yeni Hazırlık" ? (p.extraSubjects || {}) : {},
        updated_at: new Date().toISOString()
      }));
      try {
        await sbFetch("/mufredat_plans?on_conflict=group_name,saturday_date", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify(payloadWithExtra)
        });
      } catch (_) {
        const legacyPayload = payloadWithExtra.map(({ extra_subjects, ...rest }) => rest);
        await sbFetch("/mufredat_plans?on_conflict=group_name,saturday_date", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify(legacyPayload)
        });
      }
    }
    showToast(`✅ ${selectedMufredatPlanGroup} müfredatı sunucuya kaydedildi`);
  } catch (err) {
    showToast("⚠️ Sunucuya kaydedilemedi (SQL çalıştırıldı mı?): " + err.message);
  } finally {
    inFlightWrites--;
  }
});

// --- NAMAZ YOKLAMASI (TAHFIDZ + HAZIRLIK + GRUPSUZ/EK TALEBELER) ---
function getAllNamazStudents() {
  const out = [];
  const seen = new Set();

  for (let i = 0; i < students.length; i++) {
    const st = students[i];
    if (!st.id || seen.has(st.id)) continue;
    seen.add(st.id);
    out.push({ id: st.id, name: st.name, group: st.group, source: "TAHFIDZ" });
  }

  for (let i = 0; i < hazirlikStudents.length; i++) {
    const hs = hazirlikStudents[i];
    if (!hs.id || !hs.name || seen.has(hs.id)) continue;
    seen.add(hs.id);
    out.push({ id: hs.id, name: hs.name, group: hs.groupId ? `🌱 ${hs.groupId}` : "🌱 Hazırlık", source: "HAZIRLIK" });
  }

  for (let i = 0; i < namazExtraStudents.length; i++) {
    const ne = namazExtraStudents[i];
    if (!ne.id || !ne.name || seen.has(ne.id)) continue;
    seen.add(ne.id);
    out.push({ id: ne.id, name: ne.name, group: ne.label || "Grupsuz", source: "EXTRA" });
  }

  return out;
}

function getFilteredNamazStudents(filterG) {
  const all = getAllNamazStudents();
  if (!filterG || filterG === "ALL") return all;
  if (filterG === "HAZIRLIK") return all.filter(s => s.source === "HAZIRLIK");
  if (filterG === "EXTRA") return all.filter(s => s.source === "EXTRA");
  return all.filter(s => s.source === "TAHFIDZ" && s.group === filterG);
}

async function loadNamazFromServer(nDate, force = false) {
  if (!isSupabaseConfigured()) return;
  try {
    const [prayerRows, hzRows, extraRows] = await Promise.all([
      (force || !loadedNamazDates.has(nDate))
        ? sbFetch(`/prayer_logs?log_date=eq.${nDate}&select=student_id,sabah,ogle,ikindi,aksam,yatsi`)
        : Promise.resolve(null),
      sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note,group_id&order=id.asc")
        .catch(() => sbFetch("/hazirlik_students?select=id,name,wa_phone,level,page_note&order=id.asc").catch(() => null)),
      sbFetch("/namaz_extra_students?select=id,name,label,sort_order&order=sort_order.asc,id.asc").catch(() => null)
    ]);

    if (Array.isArray(prayerRows)) {
      if (!namazEntries[nDate]) namazEntries[nDate] = {};
      prayerRows.forEach(r => {
        namazEntries[nDate][String(r.student_id)] = { Sabah: !!r.sabah, "Öğle": !!r.ogle, "İkindi": !!r.ikindi, "Akşam": !!r.aksam, "Yatsı": !!r.yatsi };
      });
      loadedNamazDates.add(nDate);
    }

    if (Array.isArray(hzRows)) {
      hazirlikStudents = hzRows.map(normalizeHazirlikStudentRow);
    }

    if (Array.isArray(extraRows)) {
      namazExtraStudents = extraRows.map(ne => ({
        id: String(ne.id).trim(),
        name: String(ne.name || "").trim(),
        label: String(ne.label || "Grupsuz").trim() || "Grupsuz",
        sortOrder: Number(ne.sort_order) || 0
      }));
    }
  } catch (_) {}
}

function renderNamazExtraManageList() {
  const box = $("namazExtraManageList");
  if (!box) return;
  if (!namazExtraStudents.length) {
    box.innerHTML = `<div class="field-lbl" style="margin:0;">Henüz grupsuz / ek talebe eklenmedi.</div>`;
    return;
  }
  box.innerHTML = namazExtraStudents.map((ne, idx) =>
    `<div class="rank-item" style="margin-bottom:5px; padding:7px 10px;">
      <span>${idx + 1}. <strong>${escHtml(ne.name)}</strong> <small style="opacity:0.75;">(${escHtml(ne.label)})</small></span>
      <button type="button" class="btn-del" style="min-height:30px; padding:4px 8px; font-size:0.72rem;" data-del-namaz-extra="${escHtml(ne.id)}">🗑️ Sil</button>
    </div>`
  ).join("");
}

function renderNamazPage() {
  const nDate = namazDateInput.value || getTodayISO();
  const filterG = namazGroupFilter.value || "ALL";
  if (!namazEntries[nDate]) namazEntries[nDate] = {};
  renderNamazExtraManageList();

  const box = $("namazStudentList");
  const list = getFilteredNamazStudents(filterG);

  if (!list.length) {
    box.innerHTML = `<div class="student-card">Bu filtrede talebe bulunmuyor.</div>`;
    return;
  }

  box.innerHTML = list.map((st, idx) => {
    if (!namazEntries[nDate][st.id]) namazEntries[nDate][st.id] = {};
    const stPray = namazEntries[nDate][st.id];
    const esid = escHtml(st.id);
    const vBtns = VAKIT_LIST.map(v => {
      const act = !!stPray[v];
      return `<button type="button" class="st-btn${act ? " active-pray" : ""}" data-pray-sid="${esid}" data-pray-vakit="${v}">${act ? "✅" : "○"} ${v}</button>`;
    }).join("");
    return `<div class="student-card" data-namaz-card="${esid}"><div class="student-top"><span class="student-name">${idx + 1}. ${escHtml(st.name)}</span><span class="juz-tur-pill">${escHtml(st.group)}</span></div><div class="prayer-group">${vBtns}<button type="button" class="st-btn" style="background:var(--card);" data-pray-all="${esid}">⚡ Tümü</button></div></div>`;
  }).join("");
}

$("namazStudentList").addEventListener("click", (e) => {
  const nDate = namazDateInput.value || getTodayISO();
  if (!namazEntries[nDate]) namazEntries[nDate] = {};

  const vBtn = e.target.closest("[data-pray-vakit]");
  if (vBtn) {
    const sid = vBtn.getAttribute("data-pray-sid");
    const vakit = vBtn.getAttribute("data-pray-vakit");
    if (!namazEntries[nDate][sid]) namazEntries[nDate][sid] = {};
    const next = !namazEntries[nDate][sid][vakit];
    namazEntries[nDate][sid][vakit] = next;
    vBtn.classList.toggle("active-pray", next);
    vBtn.textContent = `${next ? "✅" : "○"} ${vakit}`;
    return;
  }

  const allBtn = e.target.closest("[data-pray-all]");
  if (allBtn) {
    const sid = allBtn.getAttribute("data-pray-all");
    if (!namazEntries[nDate][sid]) namazEntries[nDate][sid] = {};
    const stPray = namazEntries[nDate][sid];
    const targetVal = !VAKIT_LIST.every(v => !!stPray[v]);
    VAKIT_LIST.forEach(v => { stPray[v] = targetVal; });
    const card = allBtn.closest("[data-namaz-card]");
    if (card) {
      card.querySelectorAll("[data-pray-vakit]").forEach(b => {
        const vk = b.getAttribute("data-pray-vakit");
        b.classList.toggle("active-pray", targetVal);
        b.textContent = `${targetVal ? "✅" : "○"} ${vk}`;
      });
    }
  }
});

if ($("addNamazExtraBulkBtn")) {
  $("addNamazExtraBulkBtn").addEventListener("click", async () => {
    if (!isSupabaseConfigured()) { showToast("Supabase ayarlanmamış."); return; }
    const rawText = $("namazBulkNamesInput").value || "";
    const names = rawText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!names.length) {
      showToast("⚠️ Lütfen en az bir isim yapıştırın!");
      return;
    }
    const label = ($("namazExtraLabelInput").value || "").trim() || "Grupsuz";
    const btn = $("addNamazExtraBulkBtn");
    btn.disabled = true;
    const origText = btn.textContent;
    btn.textContent = "⏳ Sunucuya ekleniyor...";
    inFlightWrites++;

    try {
      let res = null;
      try {
        res = await sbRpc("add_namaz_extra_bulk", { p_names: names, p_label: label });
        if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
      } catch (_) {
        const existingLower = new Set(namazExtraStudents.map(x => x.name.toLowerCase()));
        let sortMax = namazExtraStudents.reduce((m, x) => Math.max(m, x.sortOrder || 0), 0);
        const rowsToInsert = [];
        names.forEach((nm, idx) => {
          if (existingLower.has(nm.toLowerCase())) return;
          existingLower.add(nm.toLowerCase());
          sortMax++;
          rowsToInsert.push({ id: `NMZ_${Date.now()}_${idx + 1}`, name: nm, label, sort_order: sortMax });
        });
        if (rowsToInsert.length) {
          await sbFetch("/namaz_extra_students", { method: "POST", body: JSON.stringify(rowsToInsert) });
        }
        const freshRows = await sbFetch("/namaz_extra_students?select=id,name,label,sort_order&order=sort_order.asc,id.asc");
        res = {
          ok: true,
          added: rowsToInsert.length,
          extraStudents: (freshRows || []).map(ne => ({
            id: String(ne.id).trim(), name: String(ne.name || "").trim(), label: String(ne.label || "Grupsuz").trim(), sortOrder: Number(ne.sort_order) || 0
          }))
        };
      }

      if (Array.isArray(res.extraStudents)) {
        namazExtraStudents = res.extraStudents.map(ne => ({
          id: String(ne.id).trim(), name: String(ne.name || "").trim(), label: String(ne.label || "Grupsuz").trim(), sortOrder: Number(ne.sortOrder ?? ne.sort_order ?? 0)
        }));
      }
      $("namazBulkNamesInput").value = "";
      renderNamazPage();
      showToast(`✅ ${res.added ?? names.length} isim sunucuya eklendi`);
    } catch (err) {
      showToast("⚠️ Eklenemedi (SQL çalıştırıldı mı?): " + err.message);
    } finally {
      inFlightWrites--;
      btn.disabled = false;
      btn.textContent = origText;
    }
  });
}

if ($("namazExtraManageList")) {
  $("namazExtraManageList").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-del-namaz-extra]");
    if (!btn) return;
    const delId = btn.getAttribute("data-del-namaz-extra");
    const item = namazExtraStudents.find(x => x.id === delId);
    if (!confirm(`"${item ? item.name : delId}" namaz listesinden silinsin mi?`)) return;

    btn.disabled = true;
    inFlightWrites++;
    try {
      let res = null;
      try {
        res = await sbRpc("delete_namaz_extra_student", { p_id: delId });
        if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
      } catch (_) {
        await sbFetch(`/prayer_logs?student_id=eq.${encodeURIComponent(delId)}`, { method: "DELETE" }).catch(() => {});
        await sbFetch(`/namaz_extra_students?id=eq.${encodeURIComponent(delId)}`, { method: "DELETE" });
        res = { ok: true, extraStudents: namazExtraStudents.filter(x => x.id !== delId) };
      }

      if (Array.isArray(res.extraStudents)) {
        namazExtraStudents = res.extraStudents.map(ne => ({
          id: String(ne.id).trim(), name: String(ne.name || "").trim(), label: String(ne.label || "Grupsuz").trim(), sortOrder: Number(ne.sortOrder ?? ne.sort_order ?? 0)
        }));
      } else {
        namazExtraStudents = namazExtraStudents.filter(x => x.id !== delId);
      }
      renderNamazPage();
      showToast("🗑️ Talebe namaz listesinden silindi");
    } catch (err) {
      showToast("Hata: " + err.message);
      btn.disabled = false;
    } finally {
      inFlightWrites--;
    }
  });
}

function buildNamazWhatsAppMessage() {
  const nDate = namazDateInput.value || getTodayISO();
  const filterG = namazGroupFilter.value || "ALL";
  const list = getFilteredNamazStudents(filterG);
  const filterTitle = filterG === "ALL" ? "Tüm Gruplar" : (filterG === "HAZIRLIK" ? "Hazırlık" : (filterG === "EXTRA" ? "Grupsuz / Diğer" : filterG));
  const dayData = namazEntries[nDate] || {};
  const lines = [`🕌 *5 Vakit Namaz Yoklaması*`, `📅 ${formatTurkishDate(nDate)} (${filterTitle})`, ``];
  list.forEach((st, idx) => {
    const p = dayData[st.id] || {};
    const count = VAKIT_LIST.filter(v => !!p[v]).length;
    const missingVakit = VAKIT_LIST.filter(v => !p[v]);
    lines.push(`${idx + 1}. ${st.name}: ${count === 5 ? "✅ Tam (5/5)" : `⚠️ ${count}/5 (Eksik: ${missingVakit.join(", ")})`}`);
  });
  return lines.join("\n");
}

function buildNamazBatchPayload(nDate) {
  const dayData = namazEntries[nDate] || {};
  return getAllNamazStudents().map(st => {
    const p = dayData[st.id] || {};
    return { studentId: st.id, sabah: !!p.Sabah, ogle: !!p["Öğle"], ikindi: !!p["İkindi"], aksam: !!p["Akşam"], yatsi: !!p["Yatsı"] };
  });
}

// --- YÖNETİCİ PANELİ ---
function getGroupStudentCountForYonetici(g) {
  const nv = normalizeGroupNevi(g.nevi);
  if (nv === "HAZIRLIK") {
    const hzGroups = getHazirlikGroups();
    const firstId = hzGroups[0] ? hzGroups[0].id : "";
    return hazirlikStudents.filter(hs => ((hs.groupId || "").trim() || firstId) === g.id).length;
  }
  return getStudentsByGroup(g.id).length;
}

function renderYoneticiGroupsList() {
  const box = $("yoneticiGroupsListBox");
  box.innerHTML = groups.map((g, idx) => {
    const count = getGroupStudentCountForYonetici(g);
    const nv = normalizeGroupNevi(g.nevi);
    const neviTag = nv === "HAZIRLIK" ? ` <span class="group-nevi-pill nevi-hazirlik">Hazırlık</span>` : (nv === "HAFIZLIK_B" ? ` <span class="group-nevi-pill">Hafızlık B</span>` : "");
    return `<div class="rank-item">
      <span>${escHtml(g.flower || "🌸")} <strong>${escHtml(g.title)}</strong>${neviTag} • Hoca: ${escHtml(g.leader || "-")} <small>(${count} Talebe)</small></span>
      <div class="yonetici-grp-controls">
        <select class="yonetici-nevi-select" data-nevi-grp="${idx}" title="Grup Nevi">
          <option value="HAFIZLIK" ${nv === "HAFIZLIK" ? "selected" : ""}>Hafızlık</option>
          <option value="HAFIZLIK_B" ${nv === "HAFIZLIK_B" ? "selected" : ""}>Hafızlık B</option>
          <option value="HAZIRLIK" ${nv === "HAZIRLIK" ? "selected" : ""}>Hazırlık</option>
        </select>
        <button type="button" class="btn-del" data-del-grp="${idx}" ${groups.length <= 1 ? "disabled" : ""}>Sil</button>
      </div>
    </div>`;
  }).join("");
}

$("yoneticiGroupsListBox").addEventListener("change", (e) => {
  const sel = e.target.closest("[data-nevi-grp]");
  if (!sel) return;
  const idx = Number(sel.getAttribute("data-nevi-grp"));
  const g = groups[idx];
  if (!g) return;
  g.nevi = normalizeGroupNevi(sel.value);
  g._dirty = true;
  showToast(`${g.title} → ${getGroupNeviLabel(g.nevi)} (Kaydet'e basın)`);
});

$("yoneticiGroupsListBox").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-del-grp]");
  if (!btn) return;
  const idx = Number(btn.getAttribute("data-del-grp"));
  const g = groups[idx];
  if (!g) return;
  if (getGroupStudentCountForYonetici(g) > 0) {
    showToast("⚠️ Önce bu gruptaki talebeleri silin veya taşıyın!");
    return;
  }
  deletedGroupIds.push(g.id);
  groups.splice(idx, 1);
  syncGroups();
  renderYoneticiGroupsList();
  showToast("Grup silindi (Kaydet'e basın)");
});

function renderHolidayList() {
  const hBox = $("holidayListBox");
  if (!holidays.length) {
    hBox.innerHTML = `<div class="field-lbl">Henüz tatil / kontrol planı eklenmedi.</div>`;
    return;
  }
  hBox.innerHTML = holidays.map((h, i) => {
    const gLabel = (h.groupId || "ALL") === "ALL" ? "Tüm Gruplar" : h.groupId;
    const tLabel = h.type === "KONTROL_3AY" ? "3 Aylık Kontrolü (İzin)" : "Tatil";
    return `<div class="rank-item"><span>📌 <strong>${escHtml(gLabel)}</strong> • ${tLabel} • ${h.start}${h.end && h.end !== h.start ? ` → ${h.end}` : ""} (${escHtml(h.note || "-")})</span><button type="button" class="st-btn" data-del-hol="${i}">Sil</button></div>`;
  }).join("");
}

$("holidayListBox").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-del-hol]");
  if (!btn) return;
  holidays.splice(Number(btn.getAttribute("data-del-hol")), 1);
  rebuildIndexes();
  renderHolidayList();
});

// --- NAVIGATION BINDINGS (0ms INSTANT) ---
$("menuGunlukBtn").addEventListener("click", () => {
  renderGroupSelectionPages();
  navigateTo(pageGunlukGroups);
  syncLatestLogsFromServer(false);
});
$("menuTalebeBtn").addEventListener("click", () => {
  renderGroupSelectionPages();
  navigateTo(pageTalebeGroups);
  syncLatestLogsFromServer(false);
});
$("menuRaporBtn").addEventListener("click", async () => {
  renderGroupSelectionPages();
  navigateTo(pageRaporGroups);
  await Promise.all([loadHistoryIfNeeded(false), ensureMonthLogsLoaded(selectedRaporMonth, false)]).catch(() => {});
});
$("menuDashboardBtn").addEventListener("click", async () => {
  navigateTo(pageDashboard);
  await loadHistoryIfNeeded(false);
  await renderDashboardPage();
});
async function openHazirlikSection(sectionMode) {
  const hzGroups = getHazirlikGroups();
  if (sectionMode === "takibat") {
    if (!selectedMufredatSaturday) selectedMufredatSaturday = snapToSaturdayISO(getTodayISO());
    if (!mufredatPlans.length) loadMufredatLocalCache();
    setHazirlikView("takibat-menu");
    navigateTo(pageHazirlik);
    const satCur = selectedMufredatSaturday || snapToSaturdayISO(getTodayISO());
    await Promise.all([
      loadMufredatDataFromServer(false).catch(() => {}),
      loadHazirlikForDate(getTodayISO()).catch(() => {}),
      ensureHazirlikEzberMonthLoaded(satCur.slice(0, 7), false).catch(() => {})
    ]);
    if (!pageHazirlik.classList.contains("hidden")) {
      if (hazirlikActiveView === "takibat-menu") renderHazirlikTakibatMenu();
      else if (hazirlikActiveView === "takibat-detail") renderHazirlikTakibatDetail();
    }
    return;
  }

  const targetView = hzGroups.length > 1
    ? (sectionMode === "talebeler" ? "groups-talebeler" : "groups-yoklama")
    : (sectionMode === "talebeler" ? "talebeler" : "yoklama");

  setHazirlikView(targetView);
  navigateTo(pageHazirlik);
  await loadHazirlikForDate(hazirlikDateInput.value || getTodayISO());
  if (!pageHazirlik.classList.contains("hidden")) {
    setHazirlikView(hazirlikActiveView);
  }
}

if ($("menuHazirlikEzberBtn")) {
  $("menuHazirlikEzberBtn").addEventListener("click", () => openHazirlikEzberDaily("home", getTodayISO(), "ALL"));
}
// Ders Takibi kaldırıldı (Hazırlık İşlemleri artık 2 seçenekli: Takibat Ders & Talebeler)
$("menuHazirlikTakibatBtn").addEventListener("click", () => openHazirlikSection("takibat"));
$("menuHazirlikTalebelerBtn").addEventListener("click", () => openHazirlikSection("talebeler"));
$("menuDaimiMufredatBtn").addEventListener("click", () => openDaimiSection("mufredat"));
$("menuDaimiPlanBtn").addEventListener("click", () => openDaimiSection("plan"));
$("menuDaimiHadisBtn").addEventListener("click", () => openDaimiSection("hadis"));
$("menuNamazBtn").addEventListener("click", async () => {
  renderNamazPage();
  navigateTo(pageNamaz);
  await loadNamazFromServer(namazDateInput.value || getTodayISO(), true);
  if (!pageNamaz.classList.contains("hidden")) renderNamazPage();
});

$("applySinavNoteBtn").addEventListener("click", async () => {
  if (!selectedGunlukGroupId) return;
  const noteVal = $("sinavNoteInput").value.trim();
  const key = `${selectedGunlukGroupId}__${currentDate}`;
  if (noteVal) sinavNotes[key] = noteVal;
  else delete sinavNotes[key];
  $("waPreview").textContent = buildWhatsAppMessage();

  if (!isSupabaseConfigured()) { showToast("Supabase ayarlanmamış."); return; }
  const btn = $("applySinavNoteBtn");
  btn.disabled = true;
  inFlightWrites++;
  try {
    try {
      const res = await sbRpc("save_exam_note", {
        p_date: currentDate,
        p_group_id: selectedGunlukGroupId,
        p_note: noteVal
      });
      if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
    } catch (_) {
      if (!noteVal) {
        await sbFetch(`/exam_notes?log_date=eq.${encodeURIComponent(currentDate)}&group_id=eq.${encodeURIComponent(selectedGunlukGroupId)}`, { method: "DELETE" });
      } else {
        await sbFetch("/exam_notes?on_conflict=log_date,group_id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify([{ log_date: currentDate, group_id: selectedGunlukGroupId, note_text: noteVal, updated_at: new Date().toISOString() }])
        });
      }
    }
    scheduleSaveBootSnapshot();
    showToast("✅ Sınav notu sunucuya kaydedildi");
  } catch (err) {
    showToast("⚠️ Sınav notu kaydedilemedi: " + err.message);
  } finally {
    inFlightWrites--;
    btn.disabled = false;
  }
});

$("reloadHadisFrameBtn").addEventListener("click", () => {
  const iframe = $("hadisIframe");
  const cleanHadis = (HADIS_SCRIPT_URL || "").trim();
  if (cleanHadis && !cleanHadis.startsWith("BURAYA_")) {
    if ($("hadisFrameLoader")) $("hadisFrameLoader").classList.remove("hidden");
    iframe.src = "about:blank";
    setTimeout(() => { iframe.src = cleanHadis; }, 40);
    showToast("Hadis sayfası yenileniyor...");
  }
});

function setYoneticiTab(tabKey) {
  activeYoneticiTab = tabKey || "genel";
  const panes = {
    genel: "yoneticiTabGenel",
    gruplar: "yoneticiTabGruplar",
    mufredat: "yoneticiTabMufredat",
    manevi: "yoneticiTabManevi",
    tatil: "yoneticiTabTatil",
    tv: "yoneticiTabTv",
    donem: "yoneticiTabDonem"
  };
  Object.keys(panes).forEach(k => {
    const el = $(panes[k]);
    if (el) el.classList.toggle("hidden", k !== activeYoneticiTab);
  });
  const tabsBar = $("yoneticiTabsBar");
  if (tabsBar) {
    tabsBar.querySelectorAll("[data-ytab]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-ytab") === activeYoneticiTab);
    });
  }
  const mainSaveBar = $("yoneticiMainSaveBar");
  if (mainSaveBar) {
    mainSaveBar.classList.toggle("hidden", activeYoneticiTab === "mufredat" || activeYoneticiTab === "manevi" || activeYoneticiTab === "tv" || activeYoneticiTab === "donem");
  }
  if (activeYoneticiTab === "manevi") {
    renderYoneticiManeviTab();
  }
  if (activeYoneticiTab === "tv") {
    void openAndLoadYoneticiTvTab();
  }
  if (activeYoneticiTab === "donem") {
    populateYeniDonemQuickTransferSelects();
  }
}

function populateYoneticiPanelFields() {
  syncGroups();
  renderYoneticiGroupsList();
  renderHolidayList();
  $("editAppPinInput").value = APP_PIN;
  $("editYoneticiPinInput").value = YONETICI_PIN;
  setYoneticiTab(activeYoneticiTab);
  renderYoneticiManeviTab();
  renderHomeManeviCard();
}

$("openYoneticiBtn").addEventListener("click", async () => {
  if (yoneticiUnlocked) {
    populateYoneticiPanelFields();
    navigateTo(pageYoneticiPanel);
  } else {
    resetYoneticiPinEntry(true);
    navigateTo(pageYoneticiAuth);
  }
  if (isSupabaseConfigured()) {
    try {
      const [fresh] = await Promise.all([
        fetchCoreBootData(getTodayISO()),
        loadHazirlikForDate(getTodayISO()).catch(() => {})
      ]);
      hasFetchedInitialData = true;
      applyServerPayload(fresh, currentDate, { skipDailyRebuild: true });
      if (!pageYoneticiPanel.classList.contains("hidden")) populateYoneticiPanelFields();
      else if (!pageYoneticiAuth.classList.contains("hidden")) renderYoneticiPinDots();
    } catch (_) {}
  }
});

$("openSettingsBtn").addEventListener("click", async () => {
  applyDesign(currentDesign);
  navigateTo(pageSettings);
  if (isSupabaseConfigured()) {
    try {
      const fresh = await fetchCoreBootData(getTodayISO());
      applyServerPayload(fresh, currentDate, { skipDailyRebuild: true });
    } catch (_) {}
  }
});

$("backFromGunlukGroupsBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromGunlukDetailBtn").addEventListener("click", () => { renderGroupSelectionPages(); navigateTo(pageGunlukGroups); });
$("backFromTalebeGroupsBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromTalebeDetailBtn").addEventListener("click", () => { renderGroupSelectionPages(); navigateTo(pageTalebeGroups); });
$("backFromRaporGroupsBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromRaporStudentsBtn").addEventListener("click", () => { renderGroupSelectionPages(); navigateTo(pageRaporGroups); });
$("backFromRaporDetailBtn").addEventListener("click", () => { renderRaporStudentsPage(); navigateTo(pageRaporStudents); });
$("backFromDashboardBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromHazirlikBtn").addEventListener("click", () => {
  if (hazirlikActiveView === "takibat-detail") {
    if (selectedHazirlikSubjectKey === "ezber" && hazirlikEzberReturnTarget === "home") {
      navigateTo(pageHome);
      return;
    }
    setHazirlikView("takibat-menu");
    return;
  }
  if ((hazirlikActiveView === "yoklama" || hazirlikActiveView === "talebeler") && getHazirlikGroups().length > 1) {
    setHazirlikView(hazirlikActiveView === "talebeler" ? "groups-talebeler" : "groups-yoklama");
    return;
  }
  navigateTo(pageHome);
});
$("backFromHadisBtn").addEventListener("click", () => {
  if (daimiActiveView === "mufredat") {
    setDaimiView("groups-mufredat");
    return;
  }
  if (daimiActiveView === "plan") {
    setDaimiView("groups-plan");
    return;
  }
  navigateTo(pageHome);
});
$("backFromNamazBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromYoneticiAuthBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromYoneticiPanelBtn").addEventListener("click", () => navigateTo(pageHome));
$("backFromSettingsBtn").addEventListener("click", () => navigateTo(pageHome));

raporMonthInput.addEventListener("change", async () => {
  selectedRaporMonth = raporMonthInput.value || getTodayISO().slice(0, 7);
  await ensureMonthLogsLoaded(selectedRaporMonth, false).catch(() => {});
  if (selectedRaporGroupId && !pageRaporStudents.classList.contains("hidden")) renderRaporStudentsPage();
});

$("raporWaPhoneInput").addEventListener("input", (e) => {
  const st = students.find(s => s.id === String(selectedRaporStudentId));
  if (!st) return;
  st.waPhone = e.target.value.trim();
  clearTimeout($("raporWaPhoneInput")._syncT);
  $("raporWaPhoneInput")._syncT = setTimeout(() => {
    if (!isSupabaseConfigured()) return;
    sbFetch(`/students?id=eq.${encodeURIComponent(st.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ wa_phone: st.waPhone, updated_at: new Date().toISOString() })
    }).then(() => scheduleSaveBootSnapshot()).catch(() => {});
  }, 500);
});

dashMonthInput.addEventListener("change", renderDashboardPage);
dashGroupFilter.addEventListener("change", renderDashboardPage);

namazDateInput.addEventListener("change", async () => {
  renderNamazPage();
  await loadNamazFromServer(namazDateInput.value || getTodayISO(), true);
  renderNamazPage();
});
namazGroupFilter.addEventListener("change", renderNamazPage);

// --- OPTIMISTIC INSTANT SAVES ---
$("saveNamazBtn").addEventListener("click", async () => {
  const nDate = namazDateInput.value || getTodayISO();
  const records = buildNamazBatchPayload(nDate);
  playAllahRaziOlsun();

  if (!isSupabaseConfigured()) return;
  if (!navigator.onLine) {
    enqueueOfflineWrite({ type: "namaz", date: nDate, groupId: "ALL", records });
    showToast("📡 İnternet yok — namaz kaydı telefona alındı, bağlantı gelince otomatik gönderilecek!");
    return;
  }
  inFlightWrites++;
  try {
    const res = await sbRpc("save_prayer_batch", { p_date: nDate, p_records: records });
    if (!res || !res.ok) throw new Error((res && res.error) || "Namaz kaydı sunucuya yazılamadı.");
  } catch (err) {
    if (isLikelyNetworkError(err)) {
      enqueueOfflineWrite({ type: "namaz", date: nDate, groupId: "ALL", records });
      showToast("📡 Bağlantı koptu — namaz kaydı telefonda güvende, internet gelince otomatik gönderilecek!");
    } else {
      showToast("Hata: " + err.message);
    }
  } finally {
    inFlightWrites--;
  }
});

$("waNamazBtn").addEventListener("click", () => {
  const nDate = namazDateInput.value || getTodayISO();
  
  if (isSupabaseConfigured()) {
    sbFetch("/rpc/save_prayer_batch", { method: "POST", keepalive: true, body: JSON.stringify({ p_date: nDate, p_records: buildNamazBatchPayload(nDate) }) }).catch(() => {});
  }
  openWhatsAppWithMessage(buildNamazWhatsAppMessage(), "");
});

$("waBengaliBtn").addEventListener("click", () => {
  openWhatsAppWithMessage($("bengaliReportPreview").textContent || "", $("raporWaPhoneInput").value.trim());
});

let yoneticiPinBusy = false;

function getYoneticiExpectedPinLen() {
  return Math.min(6, Math.max(4, String(YONETICI_PIN || "1888").trim().length));
}

function renderYoneticiPinDots() {
  const dotsWrap = $("yoneticiPinDots");
  const yPin = $("yoneticiPinInput");
  if (!dotsWrap || !yPin) return;
  const val = yPin.value || "";
  const targetLen = getYoneticiExpectedPinLen();
  if (dotsWrap.children.length !== targetLen) {
    dotsWrap.innerHTML = Array.from({ length: targetLen }, () => `<span class="y-pin-dot"></span>`).join("");
  }
  const dots = dotsWrap.querySelectorAll(".y-pin-dot");
  dots.forEach((dot, idx) => {
    dot.classList.toggle("filled", idx < val.length);
    dot.classList.toggle("active", idx === val.length && val.length < targetLen);
  });
}

function resetYoneticiPinEntry(clearErr = false) {
  const yPin = $("yoneticiPinInput");
  if (yPin) yPin.value = "";
  renderYoneticiPinDots();
  if (clearErr && $("yoneticiAuthError")) $("yoneticiAuthError").classList.add("hidden");
  if ($("yoneticiAuthStatus")) $("yoneticiAuthStatus").innerHTML = "";
}

function triggerYoneticiPinShake(msg) {
  const errEl = $("yoneticiAuthError");
  if (errEl) {
    errEl.textContent = msg;
    errEl.classList.remove("hidden");
  } else {
    showToast(msg);
  }
  const target = $("yoneticiPinDots") || $("yoneticiGateCard") || pageYoneticiAuth;
  target.classList.remove("anim-shake");
  void target.offsetWidth;
  target.classList.add("anim-shake");
  setTimeout(() => {
    if (!pageYoneticiAuth.classList.contains("hidden") && !yoneticiPinBusy) {
      resetYoneticiPinEntry(false);
    }
  }, 420);
}

function handleYoneticiKeyInput(key) {
  if (yoneticiPinBusy) return;
  const yPin = $("yoneticiPinInput");
  if (!yPin) return;
  if (key === "clear") {
    resetYoneticiPinEntry(true);
    return;
  }
  if (key === "back") {
    yPin.value = yPin.value.slice(0, -1);
    if ($("yoneticiAuthError")) $("yoneticiAuthError").classList.add("hidden");
    renderYoneticiPinDots();
    return;
  }
  const maxLen = getYoneticiExpectedPinLen();
  if (/^[0-9]$/.test(key) && yPin.value.length < maxLen) {
    if ($("yoneticiAuthError")) $("yoneticiAuthError").classList.add("hidden");
    yPin.value += key;
    renderYoneticiPinDots();
    if (yPin.value.length === maxLen) {
      setTimeout(() => $("yoneticiUnlockBtn").click(), 90);
    }
  }
}

if ($("yoneticiPinKeypad")) {
  $("yoneticiPinKeypad").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ykey]");
    if (!btn) return;
    handleYoneticiKeyInput(btn.getAttribute("data-ykey"));
  });
}

document.addEventListener("keydown", (e) => {
  if (pageYoneticiAuth.classList.contains("hidden") || yoneticiPinBusy) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    handleYoneticiKeyInput(e.key);
  } else if (e.key === "Backspace") {
    e.preventDefault();
    handleYoneticiKeyInput("back");
  } else if (e.key === "Escape") {
    e.preventDefault();
    handleYoneticiKeyInput("clear");
  } else if (e.key === "Enter" && $("yoneticiPinInput").value.length >= 4) {
    e.preventDefault();
    $("yoneticiUnlockBtn").click();
  }
});

$("yoneticiUnlockBtn").addEventListener("click", async () => {
  if (yoneticiPinBusy) return;
  const yPin = $("yoneticiPinInput");
  const enteredY = (yPin ? yPin.value : "").trim();
  if (enteredY.length < 4) {
    triggerYoneticiPinShake("Yönetici PIN kodu en az 4 haneli olmalıdır!");
    return;
  }
  const btn = $("yoneticiUnlockBtn");
  yoneticiPinBusy = true;
  btn.disabled = true;
  if ($("yoneticiAuthStatus")) $("yoneticiAuthStatus").innerHTML = `<span class="spinner"></span> Doğrulanıyor...`;
  try {
    if (isSupabaseConfigured()) {
      const fresh = await fetchCoreBootData(getTodayISO()).catch(() => null);
      if (fresh) {
        hasFetchedInitialData = true;
        applyServerPayload(fresh, currentDate, { skipDailyRebuild: true });
      }
    }
    if (enteredY === String(YONETICI_PIN).trim()) {
      yoneticiUnlocked = true;
      resetYoneticiPinEntry(true);
      populateYoneticiPanelFields();
      navigateTo(pageYoneticiPanel);
      showToast("🛡️ Yönetici paneli açıldı");
    } else {
      triggerYoneticiPinShake("Hatalı Yönetici PIN kodu!");
    }
  } finally {
    yoneticiPinBusy = false;
    btn.disabled = false;
    if ($("yoneticiAuthStatus")) $("yoneticiAuthStatus").innerHTML = "";
  }
});

if ($("yoneticiTabsBar")) {
  $("yoneticiTabsBar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ytab]");
    if (!btn) return;
    setYoneticiTab(btn.getAttribute("data-ytab") || "genel");
  });
}

function commitPendingGroupInput(silent = false) {
  const tInp = $("newGroupTitleInput");
  const lInp = $("newGroupLeaderInput");
  const fSel = $("newGroupFlowerSelect");
  const nSel = $("newGroupNeviSelect");
  const rawTitle = tInp.value.trim();
  if (silent && !rawTitle) return false;

  const nextIdx = groups.length;
  const title = rawTitle || `Grup ${nextIdx + 1}`;
  const leader = lInp.value.trim() || `Hoca ${nextIdx + 1}`;
  const flower = fSel.value || EMOJI.flowers[nextIdx % EMOJI.flowers.length];
  const nevi = normalizeGroupNevi(nSel ? nSel.value : "HAFIZLIK");
  if (groups.some(g => g.id === title)) {
    if (!silent) showToast("Bu grup zaten var!");
    return false;
  }
  groups.push({ id: title, title, leader, flower, nevi, _dirty: true });
  tInp.value = ""; lInp.value = "";
  if (nSel) nSel.value = "HAFIZLIK";
  syncGroups();
  renderYoneticiGroupsList();
  if (!silent) showToast(`${flower} ${title} (${getGroupNeviLabel(nevi)}) eklendi`);
  return true;
}

function commitPendingHolidayInput(silent = false) {
  const sInp = $("holidayStartInput");
  const start = sInp.value;
  if (!start) {
    if (!silent) showToast("Başlangıç tarihi seçin");
    return false;
  }
  const groupId = $("holidayGroupSelect").value || "ALL";
  const type = $("holidayTypeSelect").value || "TATIL";
  const end = $("holidayEndInput").value || start;
  const note = $("holidayNoteInput").value.trim() || (type === "KONTROL_3AY" ? "3 Aylık Kontrolü" : "Tatil");

  holidays.push({ id: "H" + Date.now(), groupId, type, start, end: end < start ? start : end, note });
  sInp.value = ""; $("holidayEndInput").value = ""; $("holidayNoteInput").value = "";
  rebuildIndexes();
  renderHolidayList();
  if (!silent) showToast("Plan eklendi");
  return true;
}

$("addGroupActionBtn").addEventListener("click", () => commitPendingGroupInput(false));
$("addHolidayBtn").addEventListener("click", () => commitPendingHolidayInput(false));

// Delta Save for Talebe Verileri (only modified group/students, zero holiday wipe!)
$("saveTalebeBtn").addEventListener("click", async () => {
  if (!isSupabaseConfigured()) { showToast("Supabase ayarlanmamış."); return; }
  const grp = getGroupObj(selectedTalebeGroupId);
  const groupStudents = getStudentsByGroup(selectedTalebeGroupId).filter(s => s.name.trim() !== "");
  const dirtyStudents = groupStudents.filter(s => s._dirty || s._realignLogs);
  const delSids = deletedStudentIds.slice();

  if (!grp._dirty && !dirtyStudents.length && !delSids.length) {
    playAllahRaziOlsun();
    return;
  }

  const payloadGroups = grp._dirty ? [{ id: grp.id, title: grp.title, leader: grp.leader.trim(), flower: grp.flower, nevi: normalizeGroupNevi(grp.nevi) }] : [];
  const payloadStudents = dirtyStudents.map(s => {
    const mode = normalizeDersMode(s.dersMode);
    const hPages = mode === "HAFIZ"
      ? normalizeHafizPages(s.hafizPages, 5)
      : (mode === "HASLAMA" ? normalizeHaslamaPages(s.hafizPages, 20) : 20);
    const syf = mode === "HAFIZ"
      ? snapSayfaForTarget(s.sayfa, hPages)
      : (mode === "HASLAMA" ? snapHaslamaSayfa(s.sayfa, hPages) : 1);
    return {
      id: s.id,
      name: s.name.trim(),
      group: s.group,
      waPhone: (s.waPhone || "").trim(),
      juz: Math.min(30, Math.max(1, Number(s.juz) || 1)),
      tur: Math.max(1, Number(s.tur) || 1),
      sayfa: syf,
      hafizPages: hPages,
      dersMode: mode,
      awaitingTurChoice: mode === "HAFIZ" ? false : Boolean(s.awaitingTurChoice),
      photoUrl: String(s.photoUrl || "").trim(),
      realignLogs: Boolean(s._realignLogs)
    };
  });

  // Instant optimistic UI update
  applyOptimisticStudentRealign(dirtyStudents);
  delete grp._dirty;
  dirtyStudents.forEach(s => { delete s._dirty; delete s._realignLogs; });
  deletedStudentIds = [];
  renderTalebeDetailPage();
  playAllahRaziOlsun();

  inFlightWrites++;
  try {
    const data = await sbRpc("save_config_and_students", {
      p_groups: payloadGroups,
      p_students: payloadStudents,
      p_holidays: null,
      p_hadith_text: null,
      p_app_pin: null,
      p_yonetici_pin: null,
      p_deleted_student_ids: delSids,
      p_deleted_group_ids: [],
      p_today: getTodayISO()
    });
    if (!data || !data.ok) throw new Error((data && data.error) || "Kaydedilemedi.");
    applyServerPayload({
      ym: data.ym || getTodayISO().slice(0, 7),
      groups: data.groups,
      students: data.students,
      logs: Array.isArray(data.monthLogs) ? data.monthLogs : undefined
    }, currentDate, { skipDailyRebuild: false });
    if (!pageTalebeDetail.classList.contains("hidden")) renderTalebeDetailPage();
  } catch (err) {
    showToast("Kayıt hatası: " + err.message);
  } finally {
    inFlightWrites--;
  }
});

// Direct REST fallback for Yönetici Paneli so settings NEVER fail silently to save on server
async function saveYoneticiDirectRestFallback(cleanGroups, delGids, nextHadith, nextAppPin, nextYoneticiPin) {
  await sbFetch("/app_settings?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify([{
      id: "main",
      hadith_text: nextHadith,
      app_pin: nextAppPin,
      yonetici_pin: nextYoneticiPin,
      updated_at: new Date().toISOString()
    }])
  });

  if (cleanGroups.length > 0) {
    const withNevi = cleanGroups.map((g, i) => ({
      id: g.id, title: g.title, leader: g.leader, flower: g.flower, nevi: normalizeGroupNevi(g.nevi), sort_order: i + 1
    }));
    try {
      await sbFetch("/groups?on_conflict=id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(withNevi)
      });
    } catch (_) {
      await sbFetch("/groups?on_conflict=id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(withNevi.map(({ nevi, ...rest }) => rest))
      });
    }
  }

  for (const delGid of delGids) {
    if (!delGid) continue;
    await sbFetch(`/groups?id=eq.${encodeURIComponent(delGid)}`, { method: "DELETE" }).catch(() => {});
  }

  await sbFetch("/holidays?id=neq.__none__", { method: "DELETE" }).catch(() => {});
  const validHolidays = holidays.filter(h => h && h.start);
  if (validHolidays.length > 0) {
    await sbFetch("/holidays", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(validHolidays.map((h, i) => ({
        id: String(h.id || `H_${Date.now()}_${i}`),
        group_id: h.groupId || "ALL",
        type: h.type || "TATIL",
        start_date: h.start,
        end_date: h.end || h.start,
        note: h.note || ""
      })))
    });
  }
  return { ok: true, groups: cleanGroups, holidays: validHolidays };
}

// Guaranteed Server-Synced Save for Yönetici Paneli (confirms server write + automatic REST fallback)
$("saveYoneticiBtn").addEventListener("click", async () => {
  if (!isSupabaseConfigured()) { showToast("Supabase ayarlanmamış."); return; }
  commitPendingGroupInput(true);
  commitPendingHolidayInput(true);

  const nextAppPin = $("editAppPinInput").value.trim() || APP_PIN;
  const nextYoneticiPin = $("editYoneticiPinInput").value.trim() || YONETICI_PIN;
  if (nextAppPin.length !== 4) { showToast("Giriş PIN kodu 4 haneli olmalıdır!"); return; }
  if (nextYoneticiPin.length < 4) { showToast("Yönetici PIN kodu en az 4 haneli olmalıdır!"); return; }

  const nextHadith = currentHadithText || "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ";
  const cleanGroups = groups.map((g, i) => ({
    id: String(g.id).trim(),
    title: String(g.title || g.id).trim(),
    leader: String(g.leader || `Hoca ${i + 1}`).trim(),
    flower: String(g.flower || EMOJI.flowers[i % EMOJI.flowers.length]).trim(),
    nevi: normalizeGroupNevi(g.nevi)
  }));
  const delGids = deletedGroupIds.slice();

  const btn = $("saveYoneticiBtn");
  btn.disabled = true;
  const origLabel = btn.textContent;
  btn.textContent = "⏳ Sunucuya kaydediliyor...";
  inFlightWrites++;

  try {
    let data = null;
    try {
      data = await sbRpc("save_config_and_students", {
        p_groups: cleanGroups,
        p_students: [],
        p_holidays: holidays,
        p_hadith_text: nextHadith,
        p_app_pin: nextAppPin,
        p_yonetici_pin: nextYoneticiPin,
        p_deleted_student_ids: [],
        p_deleted_group_ids: delGids,
        p_today: getTodayISO()
      });
      if (!data || !data.ok) throw new Error((data && data.error) || "RPC hatası");
    } catch (rpcErr) {
      console.warn("save_config_and_students fallback:", rpcErr);
      data = await saveYoneticiDirectRestFallback(cleanGroups, delGids, nextHadith, nextAppPin, nextYoneticiPin);
    }

    deletedGroupIds = [];
    APP_PIN = nextAppPin;
    YONETICI_PIN = nextYoneticiPin;
    currentHadithText = nextHadith;
    setHadithDisplayText(getEffectiveHadithText());

    applyServerPayload({
      groups: data.groups || cleanGroups,
      holidays: data.holidays || holidays,
      hadithText: nextHadith,
      appPin: APP_PIN,
      yoneticiPin: YONETICI_PIN
    }, currentDate, { skipDailyRebuild: false });

    populateYoneticiPanelFields();
    renderMissingStudentsHome();
    playAllahRaziOlsun();
    showToast("✅ Yönetici ayarları sunucuya kaydedildi (tüm cihazlara uygulandı)");
  } catch (err) {
    showToast("⚠️ Sunucuya kaydedilemedi: " + err.message);
  } finally {
    inFlightWrites--;
    btn.disabled = false;
    btn.textContent = origLabel;
  }
});

$("addTalebeBtn").addEventListener("click", () => {
  if (!selectedTalebeGroupId) return;
  const newId = String(Date.now());
  students.push({ id: newId, name: "", waPhone: "", group: selectedTalebeGroupId, juz: 1, tur: 1, sayfa: 1, hafizPages: 20, dersMode: "YENI_SAYFA", awaitingTurChoice: false, _dirty: true });
  dailyEntries[newId] = { status: "", juz: 1, tur: 1, sayfa: 1, hafizPages: 20, dersMode: "YENI_SAYFA", needsTurChoice: false, baseTur: 1, turChoice: "", showYeniSubmenu: false, backfillAnchor: null };
  rebuildIndexes();
  renderTalebeDetailPage();
});

if ($("addTalebeBulkBtn")) {
  $("addTalebeBulkBtn").addEventListener("click", () => {
    if (!selectedTalebeGroupId) return;
    const raw = ($("talebeBulkNamesInput").value || "");
    const names = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!names.length) { showToast("⚠️ Lütfen en az bir isim yazın!"); return; }
    const baseTs = Date.now();
    names.forEach((nm, idx) => {
      const newId = String(baseTs + idx + 1);
      students.push({ id: newId, name: nm, waPhone: "", group: selectedTalebeGroupId, juz: 1, tur: 1, sayfa: 1, hafizPages: 20, dersMode: "YENI_SAYFA", awaitingTurChoice: false, _dirty: true });
      dailyEntries[newId] = { status: "", juz: 1, tur: 1, sayfa: 1, hafizPages: 20, dersMode: "YENI_SAYFA", needsTurChoice: false, baseTur: 1, turChoice: "", showYeniSubmenu: false, backfillAnchor: null };
    });
    $("talebeBulkNamesInput").value = "";
    rebuildIndexes();
    renderTalebeDetailPage();
    showToast(`✅ ${names.length} talebe eklendi (Kaydet'e basın)`);
  });
}

$("deleteGunlukDateBtn").addEventListener("click", async () => {
  if (!selectedGunlukGroupId || !currentDate) return;
  if (!confirm(`${formatTurkishDate(currentDate)} tarihindeki ${selectedGunlukGroupId} yoklama kaydı silinsin mi?`)) return;

  const btn = $("deleteGunlukDateBtn");
  btn.disabled = true;
  inFlightWrites++;
  try {
    const data = await sbRpc("delete_attendance_for_date", { p_date: currentDate, p_group_id: selectedGunlukGroupId });
    if (!data || !data.ok) throw new Error((data && data.error) || "Kayıt silinemedi.");
    lastSavedGunlukHash = "";
    applySavePayload({ ym: data.ym || currentDate.slice(0, 7), students: data.students || students, monthLogs: data.monthLogs }, currentDate, [], selectedGunlukGroupId);
    renderGunlukDetailPage();
    showToast("🗑️ Seçili günün kaydı silindi ve cüzler güncellendi");
  } catch (err) {
    showToast("Hata: " + err.message);
  } finally {
    inFlightWrites--;
    btn.disabled = false;
  }
});

datePicker.addEventListener("change", async () => {
  if (!datePicker.value) return;
  try {
    await loadData(datePicker.value, false);
    if (selectedGunlukGroupId && isGroupHafizlikB(selectedGunlukGroupId)) {
      await ensureWeekStartMonthLoadedForDate(datePicker.value);
    }
    if (selectedGunlukGroupId) renderGunlukDetailPage();
  } catch (err) { showToast(err.message); }
});

// Optimistic Instant Günlük Ders Save + Deduplication
async function executeGunlukSave(records, totalCount, showBlessing = true) {
  const saveDate = currentDate;
  const saveGroup = selectedGunlukGroupId;
  const hash = `${saveDate}|${saveGroup}|${JSON.stringify(records)}`;

  const backupStudents = JSON.stringify(students);
  const backupLogs = JSON.stringify(allLogs);

  lastSavedGunlukHash = hash;
  applyOptimisticAttendance(saveDate, records, saveGroup);
  renderGunlukDetailPage();
  if (showBlessing) {
    playAllahRaziOlsun();
    if (records.length < totalCount) showToast(`✅ ${records.length}/${totalCount} talebe kaydedildi`);
  }

  if (!navigator.onLine) {
    scheduleSaveBootSnapshot();
    enqueueOfflineWrite({ type: "hafizlik", date: saveDate, groupId: saveGroup, records });
    showToast("📡 İnternet yok — kayıt telefona alındı, bağlantı gelince otomatik gönderilecek!");
    return;
  }

  inFlightWrites++;
  try {
    const data = await sbRpc("save_attendance_batch", { p_date: saveDate, p_group_id: saveGroup, p_records: records });
    if (!data || !data.ok) throw new Error((data && data.error) || "Kaydedilemedi.");
    historyLoaded = false;
    applySavePayload({ ym: data.ym || saveDate.slice(0, 7), students: data.students || students, monthLogs: data.monthLogs }, saveDate, records, saveGroup);
    if (!pageGunlukDetail.classList.contains("hidden") && selectedGunlukGroupId === saveGroup && currentDate === saveDate) {
      renderGunlukDetailPage();
    }
    // Arka planda (0ms gecikme): Haftalık 2x / 3x / 4x+ ders vermeyen anlık Push + Günlük Özet
    void maybeTriggerWeeklyMissNotification("hafizlik", saveDate, saveGroup, records);
    if (saveDate === getTodayISO()) {
      void maybeTriggerDailyCompletionNotification("hafizlik", saveDate);
    }
  } catch (err) {
    if (isLikelyNetworkError(err)) {
      scheduleSaveBootSnapshot();
      enqueueOfflineWrite({ type: "hafizlik", date: saveDate, groupId: saveGroup, records });
      showToast("📡 Bağlantı koptu — kayıt telefonda güvende, internet gelince otomatik gönderilecek!");
    } else {
      lastSavedGunlukHash = "";
      students = JSON.parse(backupStudents);
      allLogs = JSON.parse(backupLogs);
      rebuildIndexes();
      buildDailyEntriesForDate(currentDate);
      if (!pageGunlukDetail.classList.contains("hidden")) renderGunlukDetailPage();
      showToast("⚠️ Kayıt başarısız: " + err.message);
    }
  } finally {
    inFlightWrites--;
  }
}

$("saveGunlukBtn").addEventListener("click", () => {
  if (!selectedGunlukGroupId) return;
  if (!isSupabaseConfigured()) { showToast("Supabase ayarlanmamış."); return; }
  const { records, totalCount } = collectSelectedGunlukRecords();
  if (!records.length) { showToast("⚠️ Lütfen en az bir talebe için durum seçin!"); return; }
  executeGunlukSave(records, totalCount, true);
});

$("waGunlukBtn").addEventListener("click", () => {
  if (!selectedGunlukGroupId) return;
  const { records, totalCount } = collectSelectedGunlukRecords();
  const hash = `${currentDate}|${selectedGunlukGroupId}|${JSON.stringify(records)}`;
  const msg = buildWhatsAppMessage();

  if (records.length > 0 && isSupabaseConfigured() && hash !== lastSavedGunlukHash) {
    executeGunlukSave(records, totalCount, false);
  }
  openWhatsAppWithMessage(msg, "");
});

// Gentle background sync (60s when tab visible on Home, 25s cooldown)
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && currentPin && !pageHome.classList.contains("hidden")) {
    syncLatestLogsFromServer(false);
  }
});

setInterval(() => {
  if (document.visibilityState === "visible" && currentPin && !pageHome.classList.contains("hidden")) {
    syncLatestLogsFromServer(false);
  }
}, 20000);

// --- INSTANT PRE-WARMED LOGIN, TACTILE KEYPAD & SNAPSHOT BOOT ---
const pinDotsEl = $("pinDots");
const pinKeypadEl = $("pinKeypad");
const pinStatusLine = $("pinStatusLine");
let pinEntryBusy = false;

function renderPinDots() {
  if (!pinDotsEl) return;
  const val = pinInput.value;
  const dots = pinDotsEl.querySelectorAll(".pin-dot");
  dots.forEach((dot, idx) => {
    dot.classList.toggle("filled", idx < val.length);
    dot.classList.toggle("active", idx === val.length && val.length < 4);
  });
}

function resetPinEntry(clearError = false) {
  pinInput.value = "";
  renderPinDots();
  if (clearError) pinError.classList.add("hidden");
}

function triggerPinShake(msg) {
  pinError.textContent = msg;
  pinError.classList.remove("hidden");
  const target = pinDotsEl || pinCard;
  target.classList.remove("anim-shake");
  void target.offsetWidth;
  target.classList.add("anim-shake");
  setTimeout(() => {
    if (!pinScreen.classList.contains("hidden") && !pinEntryBusy) {
      resetPinEntry(false);
    }
  }, 380);
}

function handlePinKeyInput(key) {
  if (pinEntryBusy) return;
  if (key === "clear") {
    resetPinEntry(true);
    return;
  }
  if (key === "back") {
    pinInput.value = pinInput.value.slice(0, -1);
    pinError.classList.add("hidden");
    renderPinDots();
    return;
  }
  if (/^[0-9]$/.test(key) && pinInput.value.length < 4) {
    pinError.classList.add("hidden");
    pinInput.value += key;
    renderPinDots();
    if (pinInput.value.length === 4) {
      setTimeout(() => pinSubmitBtn.click(), 90);
    }
  }
}

if (pinKeypadEl) {
  pinKeypadEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-key]");
    if (!btn) return;
    handlePinKeyInput(btn.getAttribute("data-key"));
  });
}

document.addEventListener("keydown", (e) => {
  if (pinScreen.classList.contains("hidden") || pinEntryBusy) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    handlePinKeyInput(e.key);
  } else if (e.key === "Backspace") {
    e.preventDefault();
    handlePinKeyInput("back");
  } else if (e.key === "Escape") {
    e.preventDefault();
    handlePinKeyInput("clear");
  } else if (e.key === "Enter" && pinInput.value.length === 4) {
    e.preventDefault();
    pinSubmitBtn.click();
  }
});

function playTheaterGateReveal() {
  const gate = $("theaterGateOverlay");
  const animOff = document.body.classList.contains("no-anim");

  if (!gate || animOff) {
    pinScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
    resetPinEntry(true);
    navigateTo(pageHome);
    setTimeout(() => { void checkMandatoryPwaPushPrompt(); }, 180);
    return;
  }

  clearTimeout(playTheaterGateReveal._t1);
  clearTimeout(playTheaterGateReveal._t2);

  gate.classList.remove("is-opening", "hidden");
  appScreen.classList.remove("hidden", "app-gate-reveal");
  navigateTo(pageHome);
  pinScreen.classList.add("hidden");
  resetPinEntry(true);

  void gate.offsetWidth;

  playTheaterGateReveal._t1 = setTimeout(() => {
    gate.classList.add("is-opening");
    appScreen.classList.add("app-gate-reveal");
  }, 140);

  playTheaterGateReveal._t2 = setTimeout(() => {
    gate.classList.add("hidden");
    gate.classList.remove("is-opening");
    appScreen.classList.remove("app-gate-reveal");
    void checkMandatoryPwaPushPrompt();
  }, 1000);
}

pinSubmitBtn.addEventListener("click", async () => {
  if (pinEntryBusy) return;
  const entered = pinInput.value.trim();
  pinError.classList.add("hidden");

  if (entered.length !== 4) {
    triggerPinShake("PIN kodu 4 haneli olmalıdır!");
    return;
  }

  if (!isSupabaseConfigured()) {
    triggerPinShake("Lütfen app.js içinde SUPABASE_URL ve SUPABASE_ANON_KEY değerlerini girin.");
    return;
  }

  // Selalu verifikasi PIN terhadap data server terbaru (sudah di-prewarm saat mengetik PIN -> tetap sangat cepat!)
  pinEntryBusy = true;
  if (pinDotsEl) pinDotsEl.classList.add("is-loading");
  if (pinStatusLine) pinStatusLine.innerHTML = `<span class="spinner"></span> Kontrol ediliyor...`;

  try {
    const todayISO = getTodayISO();
    let data = null;
    if (prewarmBootPromise) {
      data = await prewarmBootPromise;
      prewarmBootPromise = null;
    }
    if (!data || !data.ok) {
      data = await fetchCoreBootData(todayISO);
    }
    if (!data || !data.ok) {
      throw new Error("Sunucudan veri alınamadı. İnternet bağlantınızı ve Supabase ayarlarınızı kontrol edin.");
    }

    if (entered !== APP_PIN && entered !== YONETICI_PIN) {
      pinEntryBusy = false;
      triggerPinShake("Hatalı PIN kodu!");
      return;
    }

    currentPin = entered;
    currentDate = todayISO;
    datePicker.value = currentDate;
    setHeaderDateText(currentDate);

    try {
      sessionStorage.setItem("farukiye_sb_pin", currentPin);
      sessionStorage.setItem("farukiye_sb_pin_ts", String(Date.now()));
    } catch (_) {}

    hasFetchedInitialData = true;
    applyServerPayload(data, currentDate);
    playTheaterGateReveal();
  } catch (err) {
    // Çevrimdışı Giriş Desteği: İnternet yoksa cihazdaki kayıtlı snapshot ile güvenli giriş yap
    const offlineSnap = loadBootSnapshot("");
    const snapOkPin = offlineSnap && (
      entered === String(offlineSnap.appPin || "") ||
      entered === String(offlineSnap.yoneticiPin || "") ||
      entered === String(offlineSnap.pin || "")
    );
    if (isLikelyNetworkError(err) && snapOkPin) {
      currentPin = entered;
      currentDate = getTodayISO();
      datePicker.value = currentDate;
      setHeaderDateText(currentDate);
      try {
        sessionStorage.setItem("farukiye_sb_pin", currentPin);
        sessionStorage.setItem("farukiye_sb_pin_ts", String(Date.now()));
      } catch (_) {}
      hasFetchedInitialData = true;
      applyServerPayload(offlineSnap, currentDate, { skipSnapshot: true });
      playTheaterGateReveal();
      updateOfflineSyncBanner();
      showToast("📡 Çevrimdışı modda açıldı — bağlantı gelince otomatik senkronize olur");
    } else {
      pinEntryBusy = false;
      triggerPinShake(err.message || "Bağlantı hatası!");
    }
  } finally {
    pinEntryBusy = false;
    if (pinDotsEl) pinDotsEl.classList.remove("is-loading");
    if (pinStatusLine) pinStatusLine.innerHTML = "";
  }
});

$("logoutBtn").addEventListener("click", () => {
  currentPin = "";
  yoneticiUnlocked = false;
  hasFetchedInitialData = false;
  historyLoaded = false;
  loadedMonthsSet.clear();
  loadedHzEzberMonthsSet.clear();
  loadedNamazDates.clear();
  lastSavedHzEzberHash = "";
  _statsCache.clear();
  _missingCache.clear();
  try {
    sessionStorage.removeItem("farukiye_sb_pin");
    sessionStorage.removeItem("farukiye_sb_pin_ts");
  } catch (_) {}
  resetPinEntry(true);
  appScreen.classList.add("hidden");
  pinScreen.classList.remove("hidden");
});

// Boot Sequence
window.addEventListener("DOMContentLoaded", async () => {
  loadInitialDesignPreview();
  if (!isSupabaseConfigured()) return;

  let savedPin = null, savedTs = 0;
  try {
    savedPin = sessionStorage.getItem("farukiye_sb_pin");
    savedTs = Number(sessionStorage.getItem("farukiye_sb_pin_ts")) || 0;
  } catch (_) {}

  const todayISO = getTodayISO();
  const sessionValid = savedPin && savedTs && (Date.now() - savedTs) < SESSION_TTL_MS;

  if (!sessionValid) {
    try {
      sessionStorage.removeItem("farukiye_sb_pin");
      sessionStorage.removeItem("farukiye_sb_pin_ts");
    } catch (_) {}
    // Pre-warm fresh server data & apply latest global theme on Lock Screen while user enters PIN
    prewarmBootPromise = fetchCoreBootData(todayISO).then(fresh => {
      if (fresh && fresh.design) applyDesign(fresh.design);
      return fresh;
    }).catch(() => null);
    return;
  }

  currentPin = savedPin;
  currentDate = todayISO;
  datePicker.value = currentDate;
  setHeaderDateText(currentDate);

  // Instant 0ms Snapshot Boot + Silent Background Sync
  const snap = loadBootSnapshot(currentPin);
  if (snap) {
    hasFetchedInitialData = true;
    applyServerPayload(snap, currentDate, { skipSnapshot: true });
    pinScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
    navigateTo(pageHome);
    setTimeout(() => { void checkMandatoryPwaPushPrompt(); }, 300);
    (async () => {
      try {
        if (navigator.onLine && getOfflineSyncQueue().length > 0) {
          await flushOfflineSyncQueue(true);
        }
        const fresh = await fetchCoreBootData(todayISO);
        if (!fresh) return;
        applyServerPayload(fresh, currentDate);
        if (!pageHome.classList.contains("hidden")) {
          renderMissingStudentsHome();
          renderMissingHazirlikEzberHome();
        }
      } catch (_) {}
      updateOfflineSyncBanner();
    })();
    return;
  }

  try {
    const data = await fetchCoreBootData(todayISO);
    hasFetchedInitialData = true;
    applyServerPayload(data, currentDate);
    pinScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
    navigateTo(pageHome);
    setTimeout(() => { void checkMandatoryPwaPushPrompt(); }, 300);
  } catch (_) {}
});



// ============================================================================
// SMART LOCAL PARSER #1: EXCEL MÜFREDAT (3 NEVİ) + OSMANLICA -> LATİN TÜRKÇE
// %100 Yerel (Tarayıcıda Çalışır, Dosya Dış Sunucuya Gönderilmez)
// ============================================================================
let _xlsxLibPromise = null;
let _pdfJsLibPromise = null;

function ensureXlsxLibLoaded() {
  if (window.XLSX) return Promise.resolve();
  if (!_xlsxLibPromise) {
    _xlsxLibPromise = loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js")
      .catch(err => { _xlsxLibPromise = null; throw new Error("Excel okuyucu kütüphanesi yüklenemedi: " + err.message); });
  }
  return _xlsxLibPromise;
}

function ensurePdfJsLibLoaded() {
  if (window.pdfjsLib) return Promise.resolve();
  if (!_pdfJsLibPromise) {
    _pdfJsLibPromise = loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js")
      .then(() => {
        if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        }
      })
      .catch(err => { _pdfJsLibPromise = null; throw new Error("PDF okuyucu kütüphanesi yüklenemedi: " + err.message); });
  }
  return _pdfJsLibPromise;
}

function toAsciiDigits(str) {
  return String(str || "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[০-৯]/g, d => String(d.charCodeAt(0) - 0x09E6));
}

function normalizeOttomanForLookup(str) {
  return toAsciiDigits(str)
    .replace(/[\u200c-\u200f\ufeff\u064b-\u065f\u0670\u0654\u0640]/g, "")
    .replace(/[يیى]/g, "ی")
    .replace(/[كک]/g, "ک")
    .replace(/[ەهةۃۀ]/g, "ه")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ی")
    .replace(/\s+/g, " ")
    .trim();
}

const OTTOMAN_PHRASE_RAW = [
  ["حافظلق درسی", "Hafızlık Dersi"],
  ["علم حال (پراتيك)", "İlmihal (Pratik)"],
  ["علم حال", "İlmihal"],
  ["قرائت", "Kırat"],
  ["کتابت", "Kitabet"],
  ["سیر نبی", "Siyer-i Nebi"],
  ["پراتیک تورکجه", "Pratik Türkçe"],
  ["طوپلی اوقومه", "Toplu Okuma"],
  ["طوپلو اوقومه", "Toplu Okuma"],
  ["ختم اوقومه", "Hatim Okuma"],
  ["شخصی ختم", "Şahsi Hatim"],
  ["قرآن کریم", "Kur'an-ı Kerim"],
  ["بتون درسلر", "Bütün Dersler"],
  ["كوندريلن پراتيك توركجه مفرداتنك تطبيق ايديلمەسى", "Gönderilen Pratik Türkçe Müfredatının Tatbik Edilmesi"],
  ["انتباق پرغراملری", "İntibak Programları"],
  ["رقعه يازى دفترى يازديرما اصولى", "Rık'a Yazı Defteri Yazdırma Usulü"],
  ["رقعه يازى دفترى كنترولى و أكسيكلرك تماملانماسى", "Rık'a Yazı Defteri Kontrolü ve Eksiklerin Tamamlanması"],
  ["رقعه يازى دفترى قونترولى و امتحان چالیشماسی وامتحان", "Rık'a Yazı Defteri Kontrolü, İmtihan Çalışması ve İmtihan"],
  ["رقعه يازى دفترى", "Rık'a Yazı Defteri"],
  ["رقعه یازی دفتری", "Rık'a Yazı Defteri"],
  ["یاورومک الف باسی", "Yavrumun Elifbası"],
  ["یاورومک الفباسی", "Yavrumun Elifbası"],
  ["الف جزئی ایلک", "Elif Cüzü İlk"],
  ["الف جزئی ایکنجی", "Elif Cüzü İkinci"],
  ["الف جزئی صوک", "Elif Cüzü Son"],
  ["الف جزئی", "Elif Cüzü"],
  ["قراباش تجویدی", "Karabaş Tecvidi"],
  ["رسیملی تورکجه سوزلوک", "Resimli Türkçe Sözlük"],
  ["حرفلرك تلفظی ا-ب-ت-ث-ج", "Harflerin Telaffuzu: ا-ب-ت-ث-ج"],
  ["حرفلرك تلفظی ح-خ-د-ذ-ر-ز-س-ش", "Harflerin Telaffuzu: ح-خ-د-ذ-ر-ز-س-ش"],
  ["حرفلرك تلفظی ص-ض-ط-ظ-ع-غ-ف-ق-ك-ل", "Harflerin Telaffuzu: ص-ض-ط-ظ-ع-غ-ف-ق-ك-ل"],
  ["حرفلرك تلفظی ك-ل-م-ن-و-ه-ی", "Harflerin Telaffuzu: ك-ل-م-ن-و-ه-ی"],
  ["حرفلرك تلفظی", "Harflerin Telaffuzu"],
  ["حرفلرك یازیلمسی", "Harflerin Yazılması"],
  ["تجوید و محارج الحروف تكراری", "Tecvid ve Meharic-i Huruf Tekrarı"],
  ["تجوید وصفات حروف تكراری", "Tecvid ve Sıfat-ı Huruf Tekrarı"],
  ["تجوید و تعلیم", "Tecvid ve Talim"],
  ["تجوید مقدمە (مد طبيعی)", "Tecvid Mukaddime (Medd-i Tabii)"],
  ["پراتيك تجوید (مد بحثی)", "Pratik Tecvid (Med Bahsi)"],
  ["پراتيك تجوید (ادغام بحثی)", "Pratik Tecvid (İdğam Bahsi)"],
  ["پراتيك تجوید (ديگر بابلر)", "Pratik Tecvid (Diğer Bablar)"],
  ["تجوید تكراری (مد بحثی)", "Tecvid Tekrarı (Med Bahsi)"],
  ["تجوید تكراری (ادغام بحثی)", "Tecvid Tekrarı (İdğam Bahsi)"],
  ["تجوید تكراری (ديكر بابلر)", "Tecvid Tekrarı (Diğer Bablar)"],
  ["تجوید تكراری", "Tecvid Tekrarı"],
  ["مد لازم مد عارض مد لین", "Medd-i Lazım, Medd-i Arız, Medd-i Lin"],
  ["مد متصل مد منفصل", "Medd-i Muttasıl, Medd-i Munfasıl"],
  ["تنوین و نون ساكن اخفا، اظهار و اقلاب", "Tenvin ve Nun-u Sakin: İhfa, İzhar ve İklab"],
  ["ادغام مع الغنە ادغام بلا غنە ادغام مثلین", "İdğam-ı Meal Gunne, İdğam-ı Bila Gunne, İdğam-ı Misleyn"],
  ["ادغام متجانثین- متقاربین ادغام شمسيە اظهار قمریە", "İdğam-ı Mütecaniseyn - Mütekaribeyn, İdğam-ı Şemsiye, İzhar-ı Kameriye"],
  ["قلقلە حكم الراء", "Kalkale ve Hükmü'r-Ra"],
  ["باب لفظة اللە باب الضمیر باب السكتە", "Bab-ı Lafzatullah, Babü'z-Zamir, Babü's-Sekte"],
  ["صفات لازمە صفات عارضە", "Sıfat-ı Lazıme ve Sıfat-ı Arıza"],
  ["اسماء الحروف مسميات الحروف", "Esmaü'l-Huruf ve Müsemmeyatü'l-Huruf"],
  ["اسماء الحروف", "Esmaü'l-Huruf"],
  ["مسمیات الحروف", "Müsemmeyatü'l-Huruf"],
  ["صفات حروف", "Sıfat-ı Huruf"],
  ["مخارج حروف", "Meharic-i Huruf"],
  ["یزونه تكرار و تلافيسی", "Yüzüne Tekrar ve Telafisi"],
  ["حضرت صدیقك صلاتی، صلات فتحیە، قدرتدن طاش اوزرینە یازیلان صلوات", "Hz. Sıddık'ın Salatı, Salat-ı Fethiye, Kudretten Taş Üzerine Yazılan Salavat"],
  ["سید الاستغفار، صلوات شریفە، صلات منجیە، صلات ناریە", "Seyyidül İstiğfar, Salavat-ı Şerife, Salat-ı Münciye, Salat-ı Nariye"],
  ["فیل و ناس سورەلری آراسی و آیة الكرسی، اٰمن الرسول و هواللە الذی آیت جليلەلری، تكراری", "Fil - Nas Sureleri, Ayetel Kürsi, Amenerrasulü, Hüvallahüllezi Tekrarı"],
  ["آیة الكرسی، اٰمن الرسول و هواللە الذی آیت جليلەلری،", "Ayetel Kürsi, Amenerrasulü ve Hüvallahüllezi Ayet-i Celileleri"],
  ["آیة الكرسی، اٰمن الرسول و هواللە الذی آیت جليلەلری", "Ayetel Kürsi, Amenerrasulü ve Hüvallahüllezi Ayet-i Celileleri"],
  ["سبحانك، فاتحۀ شریفە ،اخلاص وكوثر سورەلری", "Sübhaneke, Fatiha-i Şerife, İhlas ve Kevser Sureleri"],
  ["سبحانك، تحیات", "Sübhaneke, Tahiyyat"],
  ["تحيات ، صل، بارك و ربنا دعالری", "Tahiyyat, Salli - Barik ve Rabbena Duaları"],
  ["صل-بارك و ربنا دعالری", "Salli - Barik ve Rabbena Duaları"],
  ["قنوت و اٰمنت دعالری و بعضی دعالر", "Kunut ve Amentü Duaları ve Bazı Dualar"],
  ["قنوت و آمنت دعالری", "Kunut ve Amentü Duaları"],
  ["سبحانک دعاسی", "Sübhaneke Duası"],
  ["تحیات دعاسی", "Tahiyyat Duası"],
  ["صل، بارک دعالری", "Salli - Barik Duaları"],
  ["صل بارک دعالری", "Salli - Barik Duaları"],
  ["ربنا دعالری", "Rabbena Duaları"],
  ["قنوت دعالری", "Kunut Duaları"],
  ["امنت دعاسی", "Amentü Duası"],
  ["فاتحه شریفه سورهسی", "Fatiha-i Şerife Suresi"],
  ["فاتحه شریفه", "Fatiha-i Şerife"],
  ["ناس نصر سورەلری آراسی", "Nas - Nasr Sureleri Arası"],
  ["كافرون فیل سورەلری آراسی", "Kafirun - Fil Sureleri Arası"],
  ["همزه و قارعە سوره لرى آراسى", "Hümeze - Karia Sureleri Arası"],
  ["عاديات و قدر سوره لرى آراسى", "Adiyat - Kadir Sureleri Arası"],
  ["علق و ضحى سوره لرى آراسى", "Alak - Duha Sureleri Arası"],
  ["فيل و ناس سورەلری آراسی", "Fil ve Nas Sureleri Arası"],
  ["همزة و بینە سورەلری آراسی", "Hümeze ve Beyyine Sureleri Arası"],
  ["قدر و ضحی سورەلری آراسی", "Kadir ve Duha Sureleri Arası"],
  ["لیل ایلە فجر سورەلری آراسی", "Leyl ile Fecr Sureleri Arası"],
  ["نازعات و انفطار سورەلری آراسی تكراری", "Naziat ve İnfitar Sureleri Arası Tekrarı"],
  ["نازعات و انفطار سورەلرى تكراری", "Naziat ve İnfitar Sureleri Tekrarı"],
  ["نازعات و طارق سورەلری آراسی تكراری", "Naziat ve Tarık Sureleri Arası Tekrarı"],
  ["انشقاق و مطففین سورەلرى تكراری", "İnşikak ve Mutaffifin Sureleri Tekrarı"],
  ["انشقاق و مطففین سورەلرى", "İnşikak ve Mutaffifin Sureleri"],
  ["مطففین و غاشیه سورلری تكراری", "Mutaffifin ve Gaşiye Sureleri Tekrarı"],
  ["غاشیه و اعلی سورەلرى", "Gaşiye ve A'la Sureleri"],
  ["بروج وطارق سورەلرى", "Buruc ve Tarık Sureleri"],
  ["بلد وفجر سورەلرى", "Beled ve Fecr Sureleri"],
  ["لیل و شمس سورەلری", "Leyl ve Şems Sureleri"],
  ["انفطار و تكویر سورەلرى", "İnfitar ve Tekvir Sureleri"],
  ["عبس و نازعات سورەلرى", "Abese ve Naziat Sureleri"],
  ["ملك و نبأ سورەلەری تكراری", "Mülk ve Nebe Sureleri Tekrarı"],
  ["ملك و نبا سورسی تكراری", "Mülk ve Nebe Suresi Tekrarı"],
  ["ملك سورەسی", "Mülk Suresi"],
  ["نبأ سورەسی", "Nebe Suresi"],
  ["یس شریف تكراری", "Yasin-i Şerif Tekrarı"],
  ["یس شریف", "Yasin-i Şerif"],
  ["ضحی و اشا غیسی", "Duha ve Aşağısı"],
  ["ازبر تكراری تمامی", "Ezber Tekrarı Tamamı"],
  ["ازبرلرك تكرار و تلافيسی", "Ezberlerin Tekrar ve Telafisi"],
  ["ازبر تكراری", "Ezber Tekrarı"],
  ["ناس و فلق سوره لری", "Nas ve Felak Sureleri"],
  ["ناس و فلق سورهلری", "Nas ve Felak Sureleri"],
  ["اخلاص ولهب سورهلری", "İhlas ve Leheb Sureleri"],
  ["اخلاص و لهب سورهلری", "İhlas ve Leheb Sureleri"],
  ["نصر، کافرون سورهلری", "Nasr ve Kafirun Sureleri"],
  ["نصر و کافرون سورهلری", "Nasr ve Kafirun Sureleri"],
  ["کوثر و ماعون سورهلری", "Kevser ve Maun Sureleri"],
  ["قریش و فیل سورهلری", "Kureyş ve Fil Sureleri"],
  ["همزه و عصر سورهلری", "Hümeze ve Asr Sureleri"],
  ["تکاثر و قارعه سورهلری", "Tekasür ve Karia Sureleri"],
  ["عادیات و زلزال سورهلهری", "Adiyat ve Zelzele Sureleri"],
  ["عادیات و زلزال سورهلری", "Adiyat ve Zelzele Sureleri"],
  ["بینه سورهسی", "Beyyine Suresi"],
  ["بینه سوره سی", "Beyyine Suresi"],
  ["قدر و علق سورهلری", "Kadir ve Alak Sureleri"],
  ["علق و تین سورهلری", "Alak ve Tin Sureleri"],
  ["تین سوره", "Tin Suresi"],
  ["انشراح سوره", "İnşirah Suresi"],
  ["ضحی سوره", "Duha Suresi"],
  ["اسلامدن اول دنيانك احوالی (عربستان)", "İslam'dan Önce Dünyanın Ahvali (Arabistan)"],
  ["پيغمبر افندیمزك ولادتی چوجوقلق و كنجلك یيللری", "Peygamber Efendimizin Veladeti, Çocukluk ve Gençlik Yılları"],
  ["ایلك وحی و رسالتك باشلاماسی", "İlk Vahiy ve Risaletin Başlaması"],
  ["حبشستانە هجرت", "Habeşistan'a Hicret"],
  ["پيغمبر افندیمزك اكبویوك معجزەسی قرآن كریم", "Peygamber Efendimizin En Büyük Mucizesi Kur'an-ı Kerim"],
  ["مدینۀ منورە دوری", "Medine-i Münevvere Devri"],
  ["بدر غزاسی", "Bedir Gazası"],
  ["احد غزاسی", "Uhud Gazası"],
  ["هجرتك اوچنجی، دوردنجی و بشنجی یيلی حادثەلری", "Hicretin 3., 4. ve 5. Yılı Hadiseleri"],
  ["هجرتك اوچنجی، دوردنجی و بشنجی یيلی حادثه لری", "Hicretin 3., 4. ve 5. Yılı Hadiseleri"],
  ["خندق محاربهسی", "Hendek Muharebesi"],
  ["خندق محاربه سی", "Hendek Muharebesi"],
  ["خيبرك فتحی", "Hayber'in Fethi"],
  ["كعبۀ معظمەیی زیارت و عمرە حجی", "Kabe-i Muazzama'yı Ziyaret ve Umre Haccı"],
  ["مكۀ مكرمەنك فتحی", "Mekke-i Mükerreme'nin Fethi"],
  ["حنین غزاسی", "Huneyn Gazası"],
  ["تبوك غزاسی", "Tebük Gazası"],
  ["وداع حجی و پيغمبر افندیمزك ارتحالی", "Veda Haccı ve Peygamber Efendimizin İrtihali"],
  ["وداع حجی", "Veda Haccı"],
  ["حضرت ابو بكرافندیمز", "Hz. Ebu Bekir Efendimiz"],
  ["حضرت عمر افندیمز", "Hz. Ömer Efendimiz"],
  ["حضرت عثمان افندیمز", "Hz. Osman Efendimiz"],
  ["حضرت علی افندیمز", "Hz. Ali Efendimiz"],
  ["اصحاب كرامك فضيلتی واصحاب كرامە حرمت - مذهبلر", "Ashab-ı Kiramın Fazileti, Hürmet ve Mezhepler"],
  ["إسلام دولتلرى(بني بنی امیۃ - عثمانلي دولتى)", "İslam Devletleri (Emevi - Osmanlı Devleti)"],
  ["بيرينجى دونم صوكى امتحان چالیشماسی", "1. Dönem Sonu İmtihan Çalışması"],
  ["برينجى دونم صوكى اذنى", "1. Dönem Sonu İzni"],
  ["امتحان چالشماسی و علم حال شفاهی امتحانی", "İmtihan Çalışması ve İlmihal Şifahi İmtihanı"],
  ["تاريخلری آراسی قرائت شفاهی امتحانی", "Kırat Şifahi İmtihanı"],
  ["تاريخلری آراسی معادله درسلری امتحانى", "Muadele Dersleri İmtihanı"],
  ["تاريخلری آراسی حافظليغه کجيش امتحان", "Hafızlığa Geçiş İmtihanı"],
  ["امتحان چالیشماسی", "İmtihan Çalışması"],
  ["امتحان چالشماسی", "İmtihan Çalışması"],
  ["رمضان شریف بایرامی اذنی", "Ramazan Şerif Bayramı İzni"],
  ["قربان شریف بایرامی اذنی", "Kurban Şerif Bayramı İzni"],
  ["اراسی ارا اذن", "Arası Ara İzin"],
  ["اراسی یاز اذنی", "Arası Yaz İzni"],
  ["ارا اذن", "Ara İzin"],
  ["کتابک صوکنده کی سوال و جوابلرک ازبرلنمسی", "Kitabın Sonundaki Sual ve Cevapların Ezberlenmesi"],
  ["دین و ایمان", "Din ve İman"],
  ["پیغمبره ایمان", "Peygambere İman"],
  ["قدر و قضایه ایمان", "Kader ve Kazaya İman"],
  ["افعال مکلفین", "Ef'al-ı Mükellefin"],
  ["غسل و تیمم", "Gusül ve Teyemmüm"],
  ["صارغی، مستلر اوزرینه مسح", "Sargı, Mestler Üzerine Mesh"],
  ["صویک چشیتلری و فرض نمازینک وقتلری", "Suyun Çeşitleri ve Farz Namazının Vakitleri"],
  ["اذان و اقامت", "Ezan ve İkamet"],
  ["سهو و تلاوت سجده سی", "Sehiv ve Tilavet Secdesi"],
  ["شکر سجده سی و خسته نمازی", "Şükür Secdesi ve Hasta Namazı"],
  ["نمازک قیلینیشی", "Namazın Kılınışı"],
  ["قیصه سوره لر", "Kısa Sureler"],
  ["برنجی قعده و ایکنجی قعده ده کی دعالر", "Birinci Kade ve İkinci Kadedeki Dualar"],
  ["قنوت و تشهددن صوکره کی دعالر", "Kunut ve Teşehhüdden Sonraki Dualar"],
  ["جماعتله نماز", "Cemaatle Namaz"],
  ["جمعه نمازی", "Cuma Namazı"],
  ["بایرام نمازلری", "Bayram Namazları"],
  ["جمع و قصر نمازلری", "Cem ve Kasr Namazları"],
  ["رواتب و وتر نمازلری", "Revatib ve Vitir Namazları"],
  ["اوابین و دحی نمازلری", "Evvabin ve Duha Namazları"],
  ["تهجد و تراویح نمازلری", "Teheccüd ve Teravih Namazları"],
  ["تحیه المسجد و توبه نمازلری", "Tahiyyetü'l-Mescid ve Tövbe Namazları"],
  ["استخاره و احرام نمازلری", "İstihare ve İhram Namazları"],
  ["تسبیح نمازی", "Tesbih Namazı"],
  ["کونش و ای طوتولمه نمازلری", "Güneş ve Ay Tutulması Namazları"],
  ["جنازه نمازینک قیلینیشی", "Cenaze Namazının Kılınışı"],
  ["جنازه نمازی", "Cenaze Namazı"],
  ["فطر صدقهسی", "Fıtır Sadakası"],
  ["فطر صدقه سی", "Fıtır Sadakası"],
  ["حج و عمره", "Hac ve Umre"],
  ["قربان و عقیقه", "Kurban ve Akika"],
  ["بعض ادابلر", "Bazı Adablar"],
  ["صلوات شریفه لر", "Salavat-ı Şerifeler"],
  ["ابو بکر صدیقک صلواتی", "Ebu Bekir Sıddık'ın Salavatı"],
  ["احزاب دعاسی", "Ahzab Duası"],
  ["ختم دعاسی", "Hatim Duası"],
  ["ییمک دعاسی", "Yemek Duası"],
  ["بعض دعالر", "Bazı Dualar"],
  ["دعالر و سوره لر", "Dualar ve Sureler"],
  ["دها صکره", "Daha Sonra"],
  ["طور تکراری", "Tur Tekrarı"],
  ["جزء تکراری", "Cüz Tekrarı"],
  ["پازارایرتهسی", "Pazartesi"],
  ["پازار ایرتهسی", "Pazartesi"],
  ["پازارتهسی", "Pazartesi"],
  ["پازارته سی", "Pazartesi"],
  ["جمعه ایرتهسی", "Cumartesi"],
  ["جمعه ایرته سی", "Cumartesi"]
];

const OTTOMAN_PHRASES_SORTED = OTTOMAN_PHRASE_RAW
  .map(([k, v]) => [normalizeOttomanForLookup(k), v])
  .sort((a, b) => b[0].length - a[0].length);

const OTTOMAN_WORDS_RAW = {
  "تموز": "Temmuz", "اغستوس": "Ağustos", "ایلول": "Eylül", "اکیم": "Ekim",
  "قاسم": "Kasım", "ارالق": "Aralık", "اوجاق": "Ocak", "شباط": "Şubat",
  "مارت": "Mart", "نیسان": "Nisan", "مایس": "Mayıs", "حزیران": "Haziran", "خزیران": "Haziran",
  "پازار": "Pazar", "صالی": "Salı", "چهارشنبه": "Çarşamba", "پرشنبه": "Perşembe", "جمعه": "Cuma",
  "صحیفه": "Sayfa", "صحیفهلر": "Sayfalar", "سطر": "Satır", "طور": "Tur", "جزء": "Cüz", "هفته": "Hafta",
  "ختم": "Hatim", "تلافی": "Telafi", "هجرت": "Hicret",
  "و": "ve", "اراسی": "Arası", "ارا": "Ara", "اذن": "İzin", "اذنی": "İzni",
  "یاز": "Yaz", "بایرامی": "Bayramı", "رمضان": "Ramazan", "شریف": "Şerif", "قربان": "Kurban",
  "تکرار": "Tekrar", "تکراری": "Tekrarı", "امتحان": "İmtihan", "امتحانی": "İmtihanı",
  "درسی": "Dersi", "درسلر": "Dersler", "ازبر": "Ezber", "قرائت": "Kırat", "تعلیم": "Talim",
  "علم": "İlmi", "حال": "Hal", "کتابت": "Kitabet", "سیر": "Siyer", "نبی": "Nebi",
  "پراتیک": "Pratik", "تورکجه": "Türkçe", "سوره": "Suresi", "سورهسی": "Suresi", "سورهلری": "Sureleri", "سورهلهری": "Sureleri",
  "دعا": "Dua", "دعاسی": "Duası", "دعالری": "Duaları", "دعالر": "Dualar",
  "نماز": "Namaz", "نمازی": "Namazı", "نمازلری": "Namazları", "تجوید": "Tecvid", "تجویدی": "Tecvidi",
  "نجاست": "Necaset", "زکات": "Zekat", "کناه": "Günah", "جهاد": "Cihad", "نکاح": "Nikah", "بکاح": "Nikah",
  "تحقیق": "Tahkik", "تدویر": "Tedvir", "حدر": "Hadr", "طوپلو": "Toplu", "طوپلی": "Toplu", "اوقومه": "Okuma",
  "یوزینه": "Yüzüne", "رقعه": "Rık'a", "فاتحه": "Fatiha", "ناس": "Nas", "فلق": "Felak", "اخلاص": "İhlas",
  "لهب": "Leheb", "نصر": "Nasr", "کافرون": "Kafirun", "کوثر": "Kevser", "ماعون": "Maun",
  "قریش": "Kureyş", "فیل": "Fil", "همزه": "Hümeze", "عصر": "Asr", "تکاثر": "Tekasür", "قارعه": "Karia",
  "عادیات": "Adiyat", "زلزال": "Zelzele", "بینه": "Beyyine", "قدر": "Kadir", "علق": "Alak",
  "تین": "Tin", "انشراح": "İnşirah", "ضحی": "Duha", "یاسین": "Yasin", "ملک": "Mülk", "نبا": "Nebe"
};

const OTTOMAN_WORDS = (() => {
  const map = {};
  Object.keys(OTTOMAN_WORDS_RAW).forEach(k => {
    map[normalizeOttomanForLookup(k)] = OTTOMAN_WORDS_RAW[k];
  });
  return map;
})();

const OTTOMAN_CHAR_FALLBACK = {
  "ا": "a", "ب": "b", "پ": "p", "ت": "t", "ث": "s", "ج": "c", "چ": "ç",
  "ح": "h", "خ": "h", "د": "d", "ذ": "z", "ر": "r", "ز": "z", "ژ": "j",
  "س": "s", "ش": "ş", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "",
  "غ": "ğ", "ف": "f", "ق": "k", "ک": "k", "گ": "g", "ڭ": "n", "ل": "l",
  "م": "m", "ن": "n", "و": "u", "ه": "e", "ی": "i"
};

function transliterateOttomanFallbackWord(w) {
  if (!/[\u0600-\u06FF]/.test(w)) return w;
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    out += OTTOMAN_CHAR_FALLBACK[ch] !== undefined ? OTTOMAN_CHAR_FALLBACK[ch] : ch;
  }
  return out ? (out.charAt(0).toUpperCase() + out.slice(1)) : w;
}

function convertOttomanToTurkishLatin(raw) {
  const rawStr = String(raw || "").trim();
  if (!rawStr) return "";
  if (!/[\u0600-\u06FF]/.test(rawStr)) {
    return toAsciiDigits(rawStr).replace(/\s+/g, " ").trim();
  }

  const lines = rawStr.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (lines.length >= 2 && normalizeOttomanForLookup(lines[0]) === "تعلیم") {
    return "Talim: " + convertOttomanToTurkishLatin(lines.slice(1).join(" "));
  }

  let txt = normalizeOttomanForLookup(lines.join(" "));
  for (let i = 0; i < OTTOMAN_PHRASES_SORTED.length; i++) {
    const [k, v] = OTTOMAN_PHRASES_SORTED[i];
    if (txt.includes(k)) txt = txt.split(k).join(v);
  }

  if (txt.startsWith("Harflerin Telaffuzu:")) {
    return txt;
  }

  const tokens = txt.split(" ").filter(Boolean);
  const mapped = tokens.map(tok => {
    const normPunct = tok.replace(/،/g, ",").replace(/؛/g, ";");
    const m = normPunct.match(/^([^\u0600-\u06FF]*)([\u0600-\u06FF]+)([^\u0600-\u06FF]*)$/);
    if (!m) return normPunct;
    const [, pre, core, post] = m;
    if (OTTOMAN_WORDS[core]) return `${pre}${OTTOMAN_WORDS[core]}${post}`;
    return `${pre}${transliterateOttomanFallbackWord(core)}${post}`;
  });

  return mapped.join(" ")
    .replace(/^(\d+\s*-\s*\d+)\s+Sayfalar$/, "Sayfa $1")
    .replace(/\s+,/g, ",")
    .replace(/\s+\./g, ".")
    .replace(/,\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const SHEET_MONTH_MAP = {
  OCAK: 1, SUBAT: 2, MART: 3, NISAN: 4, MAYIS: 5, HAZIRAN: 6,
  TEMMUZ: 7, AGUSTOS: 8, EYLUL: 9, EKIM: 10, KASIM: 11, ARALIK: 12
};

function normTurkishAsciiKey(s) {
  return String(s || "").trim().toUpperCase()
    .replace(/İ/g, "I").replace(/İ/g, "I").replace(/ı/g, "I")
    .replace(/Ş/g, "S").replace(/Ğ/g, "G").replace(/Ü/g, "U").replace(/Ö/g, "O").replace(/Ç/g, "C")
    .replace(/\s+/g, " ");
}

function extractSheetMonthAndYear(sheetName) {
  const up = normTurkishAsciiKey(sheetName);
  let monthNum = 0;
  const keys = Object.keys(SHEET_MONTH_MAP);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (new RegExp(`(?:^|\\s)${k}(?:\\s|$|\\d)`).test(up)) {
      monthNum = SHEET_MONTH_MAP[k];
      break;
    }
  }
  const ym = toAsciiDigits(sheetName).match(/\b(202\d|203\d)\b/);
  return { monthNum, tabYear: ym ? Number(ym[1]) : 0 };
}

function getMonthNumberFromText(raw) {
  const lat = convertOttomanToTurkishLatin(raw);
  const up = normTurkishAsciiKey(lat);
  const keys = Object.keys(SHEET_MONTH_MAP);
  for (let i = 0; i < keys.length; i++) {
    if (up.includes(keys[i])) return SHEET_MONTH_MAP[keys[i]];
  }
  return 0;
}

function classifySubjectKeyFromLabel(labelRaw, groupName) {
  // Öncelikle ilk satıra bak (Siyer Nebi satırındaki "Haftada 1 gün İlmihal ve Kitabet yerine" alt başlığıyla çakışmayı önler!)
  const rawLines = String(labelRaw || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const firstLine = rawLines[0] || String(labelRaw || "");
  const ott1 = normalizeOttomanForLookup(firstLine);
  const ottAll = normalizeOttomanForLookup(labelRaw);
  const lat1 = normTurkishAsciiKey(convertOttomanToTurkishLatin(firstLine));
  const latAll = normTurkishAsciiKey(convertOttomanToTurkishLatin(labelRaw));
  if (!latAll && !ottAll) return "";

  if (groupName === "Yeni Hazırlık") {
    if (ott1.includes("سیر") || lat1.includes("SIYER")) return "siyerNebi";
    if (ott1.includes("قران") || ottAll.includes("طوپلو") || ottAll.includes("طوپلی") || latAll.includes("TOPLU") || latAll.includes("YUZUNE") || latAll.includes("HADR")) return "topluOkuma";
    if (ott1.includes("تعلیم") || ott1.includes("تجوید") || ott1.includes("قرایت") || lat1.includes("TALIM") || lat1.includes("TECVI") || lat1.includes("KIRAT") || lat1.includes("KIRAAT")) return "talim";
    if (ott1.includes("ازبر") || lat1.includes("EZBER")) return "ezber";
    if (ott1.includes("تورکجه") || ott1.includes("پراتیک") || lat1.includes("TURKCE") || lat1.includes("PRATIK")) return "turkce";
    if (ott1.includes("علم حال") || lat1.includes("ILMIHAL") || lat1.includes("ILMI HAL") || lat1.includes("ILIM HAL")) return "ilmihal";
    if (ott1.includes("کتابت") || ott1.includes("رقعه") || lat1.includes("RIKA") || lat1.includes("RIK") || lat1.includes("KITABET") || lat1.includes("ELIFBA") || lat1.includes("YAZI")) return "rika";
    if (ott1.includes("بتون درسلر") || lat1.includes("BUTUN DERSLER")) return "__ALL_EXAM__";
    return "";
  }

  // Hafızlık & Hafızlık B ("HATİM OKUMA" satırı Hafızlık B için Kırat alanıdır!)
  if (ott1.includes("قرایت") || ott1.includes("تعلیم") || ott1.includes("ختم") || lat1.includes("KIRAT") || lat1.includes("KIRAAT") || lat1.includes("TALIM") || lat1.includes("HATIM")) return "kirat";
  if (ott1.includes("علم حال") || lat1.includes("ILMIHAL") || lat1.includes("ILMI HAL") || lat1.includes("ILIM HAL")) return "ilmihal";
  if (ott1.includes("کتابت") || ott1.includes("رقعه") || ott1.includes("تجوید") || lat1.includes("RIKA") || lat1.includes("RIK") || lat1.includes("KITABET") || lat1.includes("TECVI") || lat1.includes("YAZI")) return "rika";
  return "";
}

function isHolidayCellText(textLat) {
  const up = normTurkishAsciiKey(textLat);
  return up.includes("ARA IZIN") || up.includes("YAZ IZNI") || up.includes("BAYRAMI IZNI") || up.includes("SONU IZNI") || up.includes("RESMI TATIL") || up.includes("TATIL");
}

function buildResolvedSheetGrid(ws) {
  const ref = ws["!ref"];
  if (!ref) return { rows: 0, cols: 0, grid: [] };
  const range = window.XLSX.utils.decode_range(ref);
  const maxR = Math.min(range.e.r, 60);
  const maxC = Math.min(range.e.c, 35);
  const grid = Array.from({ length: maxR + 1 }, () => Array(maxC + 1).fill(""));

  for (let r = range.s.r; r <= maxR; r++) {
    for (let c = range.s.c; c <= maxC; c++) {
      const addr = window.XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (!cell || cell.v === undefined || cell.v === null) continue;
      if (cell.t === "e") continue;
      if (cell.t === "d" && cell.v instanceof Date) {
        const dt = cell.v;
        grid[r][c] = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      } else {
        grid[r][c] = String(cell.w || cell.v || "").trim();
      }
    }
  }

  const merges = ws["!merges"] || [];
  for (let i = 0; i < merges.length; i++) {
    const m = merges[i];
    if (m.s.r > maxR || m.s.c > maxC) continue;
    const val = grid[m.s.r][m.s.c];
    if (!val) continue;
    const er = Math.min(m.e.r, maxR);
    const ec = Math.min(m.e.c, maxC);
    for (let r = m.s.r; r <= er; r++) {
      for (let c = m.s.c; c <= ec; c++) {
        if (!grid[r][c]) grid[r][c] = val;
      }
    }
  }

  return { rows: maxR + 1, cols: maxC + 1, grid };
}

function parseExcelDateCellToISO(rawVal, defaultMonth, defaultYear, requireMonthInText = false) {
  const s = toAsciiDigits(String(rawVal || "").trim());
  if (!s) return "";
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${String(m[2]).padStart(2, "0")}-${String(m[3]).padStart(2, "0")}`;
  m = s.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (m) return `${m[3]}-${String(m[2]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
  if (/^\d{5}$/.test(s)) {
    const serial = Number(s);
    if (serial > 40000 && serial < 60000) {
      const dt = new Date(Math.round((serial - 25569) * 86400 * 1000));
      return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    }
  }
  // Aralık formatları: "30 Kasım - 5 Aralık", "4 - 9 Ocak", "28 Aralık - 2 Ocak", "7 Aralık"
  const lat = convertOttomanToTurkishLatin(s);
  const parts = lat.split(/\s*[-–—]\s*/);
  const firstPart = parts[0] || lat;
  const firstMonth = getMonthNumberFromText(firstPart);
  const anyMonth = firstMonth || getMonthNumberFromText(lat);
  if (requireMonthInText && !anyMonth) return "";
  const dayM = firstPart.match(/\b(\d{1,2})\b/);
  if (dayM) {
    const dayNum = Number(dayM[1]);
    const mo = firstMonth || anyMonth || defaultMonth;
    const yrM = lat.match(/\b(202\d|203\d)\b/);
    let yr = yrM ? Number(yrM[1]) : defaultYear;
    if (!yrM) {
      if (defaultMonth === 1 && mo === 12) yr = defaultYear - 1;
      else if (defaultMonth === 12 && mo === 1) yr = defaultYear + 1;
    }
    if (dayNum >= 1 && dayNum <= 31 && mo >= 1 && mo <= 12 && yr >= 2020) {
      return `${yr}-${String(mo).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    }
  }
  return "";
}

function parseMonthlyMatrixSheet(ws, sheetName, targetGroupName, resolvedYearHint, sheetMonthNumOverride = 0) {
  const { rows, cols, grid } = buildResolvedSheetGrid(ws);
  if (!rows) return [];

  const tabMeta = extractSheetMonthAndYear(sheetName);
  const sheetMonthNum = sheetMonthNumOverride || tabMeta.monthNum || 0;
  let sheetYilCell = 0;

  // 1) YIL etiketi (Osmanlıca sayfalardaki M3/N3 gibi) ara
  for (let r = 0; r < Math.min(rows, 12); r++) {
    for (let c = 0; c < cols; c++) {
      const v = toAsciiDigits(grid[r][c]);
      if (normTurkishAsciiKey(v) === "YIL") {
        for (let k = c + 1; k < Math.min(cols, c + 4); k++) {
          const ym = toAsciiDigits(grid[r][k]).match(/(202\d|203\d)/);
          if (ym) { sheetYilCell = Number(ym[1]); break; }
        }
      }
    }
  }
  const detectedYear = sheetYilCell || resolvedYearHint || tabMeta.tabYear || new Date().getFullYear();

  // 2) "Dersler / درسلر" sütununu bul
  let dersCol = -1;
  let dersRow = -1;
  for (let r = 0; r < Math.min(rows, 10); r++) {
    for (let c = 0; c < Math.min(cols, 16); c++) {
      const lat = normTurkishAsciiKey(convertOttomanToTurkishLatin(grid[r][c]));
      if (lat === "DERSLER" || lat.includes("DERSLER")) {
        dersCol = c;
        dersRow = r;
        break;
      }
    }
    if (dersCol >= 0) break;
  }
  if (dersCol < 0) return [];

  // RTL (Osmanlıca sağdan sola -> sadece dersCol'un SOLU)
  // LTR (Latin soldan sağa, ör. Hafızlık B -> dersCol'un SAĞI, birleşik 2 sütunlu 5 hafta dahil +14 sütun)
  const isRtlTable = /[\u0600-\u06FF]/.test(grid[dersRow][dersCol]) || dersCol >= 5;
  const candidateCols = [];
  if (isRtlTable) {
    for (let c = 0; c < dersCol; c++) candidateCols.push(c);
  } else {
    for (let c = dersCol + 1; c < Math.min(cols, dersCol + 14); c++) candidateCols.push(c);
  }

  const weekCols = [];
  const seenDates = new Set();
  for (let idxC = 0; idxC < candidateCols.length; idxC++) {
    const c = candidateCols[idxC];
    const topMeta = normTurkishAsciiKey((grid[0][c] || "") + " " + (grid[1] ? (grid[1][c] || "") : ""));
    if (topMeta.includes("LATINCE") || topMeta.includes("ARAPCA") || topMeta.includes("DOLDURULMASI")) {
      if (!isRtlTable) break;
      continue;
    }

    let wkNum = 0;
    let dateISO = "";
    let hasWeekMarker = false;

    for (let r = Math.max(0, dersRow - 1); r < Math.min(rows, dersRow + 5); r++) {
      const rawCell = grid[r][c];
      if (!rawCell) continue;
      const lat = convertOttomanToTurkishLatin(rawCell);
      const up = normTurkishAsciiKey(lat);
      if (up.includes("HAFTA") || up.includes("PAZARTESI") || up.includes("CUMARTESI")) {
        hasWeekMarker = true;
      }
      const mWk = lat.match(/^(\d)\s*\.?(?:\s*HAFTA)?$/i);
      if (mWk && Number(mWk[1]) >= 1 && Number(mWk[1]) <= 5) {
        wkNum = Number(mWk[1]);
      }
      if (!dateISO) {
        const parsedDt = parseExcelDateCellToISO(rawCell, sheetMonthNum, detectedYear, true);
        if (parsedDt) dateISO = parsedDt;
      }
    }
    if (hasWeekMarker && dateISO && !seenDates.has(dateISO)) {
      seenDates.add(dateISO);
      weekCols.push({ col: c, weekNo: wkNum, mondayISO: dateISO });
    }
  }

  if (!weekCols.length) return [];
  weekCols.sort((a, b) => a.mondayISO.localeCompare(b.mondayISO));

  // 3) Ders satırlarını bul
  const subjectRows = {};
  let allExamRow = -1;
  for (let r = dersRow + 1; r < rows; r++) {
    const lbl = grid[r][dersCol];
    if (!lbl) continue;
    const key = classifySubjectKeyFromLabel(lbl, targetGroupName);
    if (key === "__ALL_EXAM__") {
      if (allExamRow < 0) allExamRow = r;
    } else if (key && subjectRows[key] === undefined) {
      subjectRows[key] = r;
    }
  }
  // Yeni Hazırlık Nisan/Mayıs (J7:J9 birleşik Kur'an-ı Kerim + 9. satır Harflerin Telaffuzu = Talim)
  const talimFallbackRow = (targetGroupName === "Yeni Hazırlık" && subjectRows.talim === undefined && subjectRows.topluOkuma === 6) ? 8 : -1;

  const monthNameTr = MONTHS_TR[(sheetMonthNum || 1) - 1] || sheetName;
  const results = [];

  weekCols.forEach((wc, idx) => {
    const satISO = snapToSaturdayISO(wc.mondayISO);
    const wkNo = wc.weekNo || (idx + 1);
    const weekLabel = `${monthNameTr} ${detectedYear} • ${wkNo}. Hafta`;

    let holidayNote = "";
    for (let r = dersRow + 2; r < Math.min(rows, dersRow + 13); r++) {
      const rawCell = grid[r][wc.col];
      if (!rawCell) continue;
      const lat = convertOttomanToTurkishLatin(rawCell);
      if (isHolidayCellText(lat)) {
        holidayNote = lat;
        break;
      }
    }

    if (holidayNote) {
      results.push(normalizeMufredatPlanRow({
        id: `mp_${targetGroupName.replace(/\s+/g, "_")}_${satISO}`,
        groupName: targetGroupName,
        saturdayDate: satISO,
        weekLabel,
        kirat: "",
        ilmihal: "",
        rika: "",
        isHoliday: true,
        holidayNote,
        extraSubjects: {}
      }));
      return;
    }

    const extraSubjects = {};
    let kirat = "", ilmihal = "", rika = "";

    if (targetGroupName === "Yeni Hazırlık") {
      YENI_HAZIRLIK_SUBJECTS.forEach(s => {
        const rIdx = subjectRows[s.key];
        let rawVal = "";
        if (rIdx !== undefined) {
          rawVal = grid[rIdx][wc.col];
        } else if (s.key === "talim" && talimFallbackRow >= 0) {
          rawVal = grid[talimFallbackRow][wc.col];
        } else if (allExamRow >= 0 && ["rika", "ilmihal", "siyerNebi", "turkce"].includes(s.key)) {
          rawVal = grid[allExamRow][wc.col];
        }
        extraSubjects[s.key] = convertOttomanToTurkishLatin(rawVal);
      });
      kirat = extraSubjects.talim || "";
      ilmihal = extraSubjects.ilmihal || "";
      rika = extraSubjects.rika || "";
    } else {
      kirat = subjectRows.kirat !== undefined ? convertOttomanToTurkishLatin(grid[subjectRows.kirat][wc.col]) : "";
      ilmihal = subjectRows.ilmihal !== undefined ? convertOttomanToTurkishLatin(grid[subjectRows.ilmihal][wc.col]) : "";
      rika = subjectRows.rika !== undefined ? convertOttomanToTurkishLatin(grid[subjectRows.rika][wc.col]) : "";
    }

    const hasAnyContent = Boolean(kirat || ilmihal || rika || Object.values(extraSubjects).some(Boolean));
    if (!hasAnyContent) return;

    results.push(normalizeMufredatPlanRow({
      id: `mp_${targetGroupName.replace(/\s+/g, "_")}_${satISO}`,
      groupName: targetGroupName,
      saturdayDate: satISO,
      weekLabel,
      kirat,
      ilmihal,
      rika,
      isHoliday: false,
      holidayNote: "",
      extraSubjects
    }));
  });

  return results;
}

// Alternatif LTR dikey tablo okuyucu (Satır = Hafta, Sütun = Tarih | Kırat | İlmihal | Rika ...)
function parseFlatRowTableSheet(ws, targetGroupName) {
  const { rows, cols, grid } = buildResolvedSheetGrid(ws);
  if (rows < 2) return [];
  let headerRow = -1;
  const colMap = {};

  for (let r = 0; r < Math.min(rows, 8); r++) {
    const temp = {};
    for (let c = 0; c < cols; c++) {
      const up = normTurkishAsciiKey(convertOttomanToTurkishLatin(grid[r][c]));
      if (!up) continue;
      if (up.includes("TARIH") || up.includes("CUMARTESI") || up.includes("PAZARTESI") || up.includes("DATE")) temp.date = c;
      else if (up.includes("HAFTA")) temp.weekLabel = c;
      else {
        const sKey = classifySubjectKeyFromLabel(up, targetGroupName);
        if (sKey && sKey !== "__ALL_EXAM__" && temp[sKey] === undefined) temp[sKey] = c;
      }
    }
    if (temp.date !== undefined && (temp.kirat !== undefined || temp.ilmihal !== undefined || temp.talim !== undefined || temp.topluOkuma !== undefined)) {
      headerRow = r;
      Object.assign(colMap, temp);
      break;
    }
  }
  if (headerRow < 0) return [];

  const curY = new Date().getFullYear();
  const out = [];
  for (let r = headerRow + 1; r < rows; r++) {
    const dtISO = parseExcelDateCellToISO(grid[r][colMap.date], 0, curY, false);
    if (!dtISO) continue;
    const satISO = snapToSaturdayISO(dtISO);
    const weekLabel = colMap.weekLabel !== undefined ? convertOttomanToTurkishLatin(grid[r][colMap.weekLabel]) : `${formatDDMMYYYY(satISO)}`;
    const rowJoined = grid[r].map(convertOttomanToTurkishLatin).join(" ");
    const isHol = isHolidayCellText(rowJoined);

    const extraSubjects = {};
    if (targetGroupName === "Yeni Hazırlık") {
      YENI_HAZIRLIK_SUBJECTS.forEach(s => {
        extraSubjects[s.key] = colMap[s.key] !== undefined ? convertOttomanToTurkishLatin(grid[r][colMap[s.key]]) : "";
      });
    }
    const kirat = targetGroupName === "Yeni Hazırlık"
      ? (extraSubjects.talim || "")
      : (colMap.kirat !== undefined ? convertOttomanToTurkishLatin(grid[r][colMap.kirat]) : "");
    const ilmihal = colMap.ilmihal !== undefined ? convertOttomanToTurkishLatin(grid[r][colMap.ilmihal]) : "";
    const rika = colMap.rika !== undefined ? convertOttomanToTurkishLatin(grid[r][colMap.rika]) : "";

    out.push(normalizeMufredatPlanRow({
      id: `mp_${targetGroupName.replace(/\s+/g, "_")}_${satISO}`,
      groupName: targetGroupName,
      saturdayDate: satISO,
      weekLabel,
      kirat: isHol ? "" : kirat,
      ilmihal: isHol ? "" : ilmihal,
      rika: isHol ? "" : rika,
      isHoliday: isHol,
      holidayNote: isHol ? rowJoined.slice(0, 120) : "",
      extraSubjects: isHol ? {} : extraSubjects
    }));
  }
  return out;
}

function parseMufredatWorkbook(workbook, targetGroupName, fileNameHint = "") {
  const allFound = [];
  let baseYear = new Date().getFullYear();

  // Dosya adındaki başlangıç yılını yakala (ör. "2026-2027" veya "2026")
  const fnRange = toAsciiDigits(fileNameHint).match(/(202\d)\s*[-–/]\s*(202\d)/);
  const fnSingle = toAsciiDigits(fileNameHint).match(/\b(202\d|203\d)\b/);
  if (fnRange) baseYear = Number(fnRange[1]);
  else if (fnSingle) baseYear = Number(fnSingle[1]);
  else if (workbook.SheetNames.length) {
    const firstWs = workbook.Sheets[workbook.SheetNames[0]];
    const firstTxt = JSON.stringify(window.XLSX.utils.sheet_to_json(firstWs, { header: 1 }).slice(0, 10));
    const ym = toAsciiDigits(firstTxt).match(/(202\d)\s*[-–/]\s*(202\d)/);
    if (ym) baseYear = Number(ym[1]);
  }

  // 1) Aylık sayfaları sırayla tara ("NİSAN", "OCAK 2027", "Ekim 2026", "Ocak 2026" dahil!)
  // Aralık -> Ocak geçişinde yıl otomatik +1 artar (ör. Hafızlık B'de sekme adında "Ocak 2026" yazsa bile 2027 olur)
  let lastMonthSeen = 0;
  let runningYear = baseYear;

  workbook.SheetNames.forEach(sname => {
    const { monthNum, tabYear } = extractSheetMonthAndYear(sname);
    if (!monthNum) return;
    if (lastMonthSeen > 0 && monthNum < lastMonthSeen) {
      runningYear += 1;
    }
    let resolvedYear = runningYear;
    if (tabYear > 0) {
      resolvedYear = tabYear < runningYear ? runningYear : tabYear;
      runningYear = resolvedYear;
    }
    lastMonthSeen = monthNum;

    const plans = parseMonthlyMatrixSheet(workbook.Sheets[sname], sname, targetGroupName, resolvedYear, monthNum);
    allFound.push(...plans);
  });

  // 2) Eğer aylık sayfa bulunmadıysa tüm sayfalarda matris veya düz tablo dene
  if (!allFound.length) {
    workbook.SheetNames.forEach(sname => {
      const ws = workbook.Sheets[sname];
      const mat = parseMonthlyMatrixSheet(ws, sname, targetGroupName, baseYear, 0);
      if (mat.length) allFound.push(...mat);
      else allFound.push(...parseFlatRowTableSheet(ws, targetGroupName));
    });
  }

  // Aynı Cumartesi tarihine denk gelenleri tekilleştir ve tarihe göre sırala
  const dedup = new Map();
  allFound.forEach(p => dedup.set(p.saturdayDate, p));
  return Array.from(dedup.values()).sort((a, b) => a.saturdayDate.localeCompare(b.saturdayDate));
}

function setImportStatus(elId, msg, type = "info") {
  const el = $(elId);
  if (!el) return;
  if (!msg) { el.classList.add("hidden"); el.textContent = ""; return; }
  el.textContent = msg;
  el.classList.remove("hidden", "is-ok", "is-err");
  if (type === "ok") el.classList.add("is-ok");
  if (type === "err") el.classList.add("is-err");
}

function renderExcelMufredatPreview() {
  const sec = $("excelMufredatPreviewSection");
  const listEl = $("excelMufredatPreviewList");
  const sumEl = $("excelMufredatSummaryText");
  if (!sec || !listEl) return;

  if (!excelMufredatDraftPlans.length) {
    sec.classList.add("hidden");
    listEl.innerHTML = "";
    return;
  }

  const grpName = excelMufredatDraftPlans[0].groupName;
  const subjects = getSubjectsForMufredatGroup(grpName);
  sec.classList.remove("hidden");
  if (sumEl) sumEl.textContent = `📋 ${grpName} • ${excelMufredatDraftPlans.length} Hafta Hazır (Düzenlenebilir)`;

  listEl.innerHTML = "";
  const frag = document.createDocumentFragment();
  excelMufredatDraftPlans.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "student-card" + (p.isHoliday ? " card-haslama" : "");
    const subjHtml = p.isHoliday
      ? `<div><span class="field-lbl">İzin / Tatil Notu</span><input type="text" class="ex-hol" style="width:100%;" value="${escHtml(p.holidayNote)}" /></div>`
      : subjects.map(s => `<div><span class="field-lbl">${s.icon} ${s.title}</span><input type="text" class="ex-subj" data-skey="${s.key}" style="width:100%;" value="${escHtml(getPlanSubjectValue(p, s.key))}" /></div>`).join("");

    card.innerHTML = `
      <div class="mufredat-plan-grid">
        <div><span class="field-lbl">Cumartesi</span><input type="date" class="ex-date" style="width:100%;" value="${escHtml(p.saturdayDate)}" /></div>
        <div><span class="field-lbl">Hafta Etiketi</span><input type="text" class="ex-label" style="width:100%;" value="${escHtml(p.weekLabel)}" /></div>
        <div style="display:flex; gap:5px;">
          <button type="button" class="st-btn ex-toggle-hol" style="min-height:36px; padding:4px 8px; font-size:0.72rem;">${p.isHoliday ? "🏖️ İzin" : "📖 Ders"}</button>
          <button type="button" class="btn-del ex-del" style="min-height:36px; padding:4px 8px;">🗑️</button>
        </div>
      </div>
      ${subjHtml}
    `;
    card.querySelector(".ex-date").addEventListener("change", e => {
      if (!e.target.value) return;
      p.saturdayDate = snapToSaturdayISO(e.target.value);
      e.target.value = p.saturdayDate;
    });
    card.querySelector(".ex-label").addEventListener("input", e => { p.weekLabel = e.target.value; });
    card.querySelector(".ex-toggle-hol").addEventListener("click", () => {
      p.isHoliday = !p.isHoliday;
      if (p.isHoliday && !p.holidayNote) p.holidayNote = "Ara İzin";
      renderExcelMufredatPreview();
    });
    const holInp = card.querySelector(".ex-hol");
    if (holInp) holInp.addEventListener("input", e => { p.holidayNote = e.target.value; });
    card.querySelectorAll(".ex-subj").forEach(inp => {
      inp.addEventListener("input", e => setPlanSubjectValue(p, inp.getAttribute("data-skey"), e.target.value));
    });
    card.querySelector(".ex-del").addEventListener("click", () => {
      excelMufredatDraftPlans.splice(idx, 1);
      renderExcelMufredatPreview();
    });
    frag.appendChild(card);
  });
  listEl.appendChild(frag);
}

if ($("excelMufredatFileInput")) {
  $("excelMufredatFileInput").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if ($("excelMufredatFileName")) $("excelMufredatFileName").textContent = `📎 ${file.name}`;
    setImportStatus("excelMufredatStatus", "⏳ Excel dosyası cihazınızda okunuyor ve Türkçe Latin'e çevriliyor...", "info");

    try {
      await ensureXlsxLibLoaded();
      const buf = await file.arrayBuffer();
      const wb = window.XLSX.read(buf, { type: "array", cellDates: true });
      const targetGroup = ($("excelMufredatNeviSelect") && $("excelMufredatNeviSelect").value) || "Hafızlık";
      const parsed = parseMufredatWorkbook(wb, targetGroup, file.name || "");
      if (!parsed.length) {
        setImportStatus("excelMufredatStatus", "⚠️ Excel içinde müfredat haftası algılanamadı. Doğru Nevi seçtiğinizden emin olun.", "err");
        excelMufredatDraftPlans = [];
        renderExcelMufredatPreview();
        return;
      }
      excelMufredatDraftPlans = parsed;
      setImportStatus("excelMufredatStatus", `✅ ${parsed.length} hafta başarıyla okundu (${targetGroup}). Kontrol edip 'Sunucuya Kaydet' butonuna basın.`, "ok");
      renderExcelMufredatPreview();
    } catch (err) {
      setImportStatus("excelMufredatStatus", "⚠️ Excel okuma hatası: " + (err.message || err), "err");
    } finally {
      e.target.value = "";
    }
  });
}

if ($("clearExcelPreviewBtn")) {
  $("clearExcelPreviewBtn").addEventListener("click", () => {
    excelMufredatDraftPlans = [];
    setImportStatus("excelMufredatStatus", "");
    renderExcelMufredatPreview();
  });
}

if ($("saveExcelMufredatBtn")) {
  $("saveExcelMufredatBtn").addEventListener("click", async () => {
    if (!excelMufredatDraftPlans.length) return;
    const grpName = excelMufredatDraftPlans[0].groupName;
    const saveMode = ($("excelMufredatModeSelect") && $("excelMufredatModeSelect").value) || "merge";
    const btn = $("saveExcelMufredatBtn");
    btn.disabled = true;
    const origTxt = btn.textContent;
    btn.textContent = "⏳ Kaydediliyor...";

    const cleanNew = excelMufredatDraftPlans.map(p => {
      const sat = snapToSaturdayISO(p.saturdayDate);
      return normalizeMufredatPlanRow({
        ...p,
        id: `mp_${grpName.replace(/\s+/g, "_")}_${sat}`,
        saturdayDate: sat
      });
    });

    const otherGroups = mufredatPlans.filter(p => p.groupName !== grpName);
    let mergedGrp = [];
    if (saveMode === "replace") {
      mergedGrp = cleanNew;
    } else {
      const map = new Map();
      mufredatPlans.filter(p => p.groupName === grpName).forEach(p => map.set(p.saturdayDate, p));
      cleanNew.forEach(p => map.set(p.saturdayDate, p));
      mergedGrp = Array.from(map.values()).sort((a, b) => a.saturdayDate.localeCompare(b.saturdayDate));
    }

    mufredatPlans = otherGroups.concat(mergedGrp);
    mufredatDrafts = {};
    saveMufredatLocalCache();

    inFlightWrites++;
    try {
      if (isSupabaseConfigured()) {
        if (saveMode === "replace") {
          await sbFetch(`/mufredat_plans?group_name=eq.${encodeURIComponent(grpName)}`, { method: "DELETE" }).catch(() => {});
        }
        const payload = cleanNew.map(p => ({
          id: p.id,
          group_name: p.groupName,
          saturday_date: p.saturdayDate,
          week_label: p.weekLabel || "",
          kirat: p.kirat || "",
          ilmihal: p.ilmihal || "",
          rika: p.rika || "",
          is_holiday: Boolean(p.isHoliday),
          holiday_note: p.holidayNote || "",
          extra_subjects: p.groupName === "Yeni Hazırlık" ? (p.extraSubjects || {}) : {},
          updated_at: new Date().toISOString()
        }));
        try {
          await sbFetch("/mufredat_plans?on_conflict=group_name,saturday_date", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify(payload)
          });
        } catch (_) {
          await sbFetch("/mufredat_plans?on_conflict=group_name,saturday_date", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify(payload.map(({ extra_subjects, ...rest }) => rest))
          });
        }
      }
      playAllahRaziOlsun();
      setImportStatus("excelMufredatStatus", `✅ ${cleanNew.length} hafta (${grpName}) sunucuya kaydedildi ve tüm cihazlara aktarıldı!`, "ok");
      showToast(`✅ ${grpName} müfredatı kaydedildi (${cleanNew.length} hafta)`);
      excelMufredatDraftPlans = [];
      renderExcelMufredatPreview();
    } catch (err) {
      setImportStatus("excelMufredatStatus", "⚠️ Sunucu kayıt hatası: " + err.message, "err");
    } finally {
      inFlightWrites--;
      btn.disabled = false;
      btn.textContent = origTxt;
    }
  });
}

// ============================================================================
// HAFTALIK MANEVİ PROGRAM MOTORU (v=ist36 — %100 Yerel Excel + Otomatik Nöbet)
// 1) Çarşamba Akşam Manevi Sohbet (51 Haftalık Excel Takvimi + Yerel SheetJS Yükleyici)
// 2) Salı Aşır-ı Şerif (2 Hoca Dönüşümlü — Yönetici'den İsim & Sıra Değiştirilebilir)
// 3) Perşembe İkindi Sonrası Kaside-i Bürde (2 Hoca Dönüşümlü — Yönetici'den Düzenlenebilir)
// 4) Cuma Aşır-ı Şerif (Tüm Hafızlık + Hafızlık B + Hazırlık Gruplarından Sırayla 1'er Talebe!)
// ============================================================================
const MANEVI_EPOCH_MONDAY_ISO = "2026-07-20"; // 1. Hafta Pazartesi Başlangıcı

const DEFAULT_SOHBET_WEEKS = [
  {
    "weekNo": 1,
    "monthLabel": "Temmuz 2026",
    "startDate": "2026-07-20",
    "endDate": "2026-07-26",
    "mevzu": "Hoca - Talebe Münesebetlerin Ehemmiyeti",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 2,
    "monthLabel": "Temmuz 2026",
    "startDate": "2026-07-27",
    "endDate": "2026-08-02",
    "mevzu": "Talebede Bulunması İcap eden Vasıflar",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 3,
    "monthLabel": "Ağustos",
    "startDate": "2026-08-03",
    "endDate": "2026-08-09",
    "mevzu": "Ilmin Fazileti ve Hakiki İlim Ehlinin Vasifları",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 4,
    "monthLabel": "Ağustos",
    "startDate": "2026-08-10",
    "endDate": "2026-08-16",
    "mevzu": "Ehl-i Sünnet Vel-Cemaat Itikadının Ehemmiyeti Ve Alametleri",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 5,
    "monthLabel": "Ağustos",
    "startDate": "2026-08-17",
    "endDate": "2026-08-23",
    "mevzu": "Peygamber Efendimizin S.A.V Talim ve Terbiye Uslubu",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 6,
    "monthLabel": "Ağustos",
    "startDate": "2026-08-24",
    "endDate": "2026-08-30",
    "mevzu": "Peygamber Efendimizin Veladeti",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 7,
    "monthLabel": "Eylül",
    "startDate": "2026-08-31",
    "endDate": "2026-09-06",
    "mevzu": "Helal, Haram Ve Şüpheli Şeylere Dikkat Etmek",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 8,
    "monthLabel": "Eylül",
    "startDate": "2026-09-07",
    "endDate": "2026-09-13",
    "mevzu": "Ashab-ı Kiram'ın Allah Yolundaki Fedakarlığı ve Onlara Hürmet",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 9,
    "monthLabel": "Eylül",
    "startDate": "2026-09-14",
    "endDate": "2026-09-20",
    "mevzu": "Hz. Üstazımızın Hayatı Ve Gayreti Diniyyesi",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 10,
    "monthLabel": "Eylül",
    "startDate": "2026-09-21",
    "endDate": "2026-09-27",
    "mevzu": "Tesettür Ve Mahremiyet (Fetva ve Takva Ciheti)",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 11,
    "monthLabel": "Eylül",
    "startDate": "2026-09-28",
    "endDate": "2026-10-04",
    "mevzu": "Sigara Beliyyesi-Fetva ve Takva Ciheti",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 12,
    "monthLabel": "Ekim",
    "startDate": "2026-10-05",
    "endDate": "2026-10-11",
    "mevzu": "Namazda Ta’dil-i Erkan Ve Huşu Cemaatle Namaz Kılmanın Fazileti, Fıkhi ve İctimai Ciheti",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 13,
    "monthLabel": "Ekim",
    "startDate": "2026-10-12",
    "endDate": "2026-10-18",
    "mevzu": "İtikadi ve Ameli Mezhepler, Mezhepsizlik Tuzağı ve Tehlikesi",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 14,
    "monthLabel": "Ekim",
    "startDate": "2026-10-19",
    "endDate": "2026-10-25",
    "mevzu": "Nafile Ibadetlerin Faziletleri (Teheccüd, Duhâ, Evvabin Ve Tesbih Namazı)",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 15,
    "monthLabel": "Ekim",
    "startDate": "2026-10-26",
    "endDate": "2026-11-01",
    "mevzu": "Müziğin Fetva, Takva Ciheti-Müzikli İlahi Zararları",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 16,
    "monthLabel": "Kasım",
    "startDate": "2026-11-02",
    "endDate": "2026-11-08",
    "mevzu": "Ihlasin Lüzumu, Riya Ve Nifaktan Kaçınmak",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 17,
    "monthLabel": "Kasım",
    "startDate": "2026-11-09",
    "endDate": "2026-11-15",
    "mevzu": "Ergenlik Dönemi, İslamda Numune Alınacak Zatlar, Yanlış Numunelerin Zararları",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 18,
    "monthLabel": "Kasım",
    "startDate": "2026-11-16",
    "endDate": "2026-11-22",
    "mevzu": "İslâm Kardeşliği-Kardeşlik Hakları-Veda Hutbesi",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 19,
    "monthLabel": "Kasım",
    "startDate": "2026-11-23",
    "endDate": "2026-11-29",
    "mevzu": "Nefis Muhabesebesi Ve Nefsin Mertebeleri",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 20,
    "monthLabel": "Aralık",
    "startDate": "2026-11-30",
    "endDate": "2026-12-06",
    "mevzu": "Kalbî Birlik, Rûhî Âhenk ve Kul Hakkına Riayet",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 21,
    "monthLabel": "Aralık",
    "startDate": "2026-12-07",
    "endDate": "2026-12-13",
    "mevzu": "Üç Aylar (Recebi Şerif), Regaib Kandili Fazileti Ve Yapılacak Ibadetler",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 22,
    "monthLabel": "Aralık",
    "startDate": "2026-12-14",
    "endDate": "2026-12-20",
    "mevzu": "Itaat, Teslimiyet Ve Büyüklere Muhabbetin Ehemmiyeti",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 23,
    "monthLabel": "Aralık",
    "startDate": "2026-12-21",
    "endDate": "2026-12-27",
    "mevzu": "Hak İle Batıl Mücadelesi",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 24,
    "monthLabel": "Aralık",
    "startDate": "2026-12-28",
    "endDate": "2027-01-03",
    "mevzu": "Kafirlerin Örf Ve Adetlerinden Kaçınmak",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 25,
    "monthLabel": "Ocak",
    "startDate": "2027-01-04",
    "endDate": "2027-01-10",
    "mevzu": "Miraç Kandili - Peygamber Efendimizin Isra Mirac Yolculuğu Ve Yapılacak Ibadetler",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 26,
    "monthLabel": "Ocak",
    "startDate": "2027-01-11",
    "endDate": "2027-01-17",
    "mevzu": "Takvâ, Verâ Ve Zühd",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 27,
    "monthLabel": "Ocak",
    "startDate": "2027-01-18",
    "endDate": "2027-01-24",
    "mevzu": "Beraat Kandili Fazileti Ve Yapılacak Ibadetler",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 28,
    "monthLabel": "Ocak",
    "startDate": "2027-01-25",
    "endDate": "2027-01-31",
    "mevzu": "Ramazani Şerif Fazileti, Manevi Ahvalin Tashih ve Muhafazası",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 29,
    "monthLabel": "Şubat",
    "startDate": "2027-02-01",
    "endDate": "2027-02-07",
    "mevzu": "Ramazani Şerif Orucu Fazilet Ve Fıkhi Hukumleri-Teravih Namazı",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 30,
    "monthLabel": "Şubat",
    "startDate": "2027-02-08",
    "endDate": "2027-02-14",
    "mevzu": "Ramazani Şerif",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 31,
    "monthLabel": "Şubat",
    "startDate": "2027-02-15",
    "endDate": "2027-02-21",
    "mevzu": "Ramazani Şerif",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 32,
    "monthLabel": "Şubat",
    "startDate": "2027-02-22",
    "endDate": "2027-02-28",
    "mevzu": "Ramazani Şerif",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 33,
    "monthLabel": "Mart",
    "startDate": "2027-03-01",
    "endDate": "2027-03-07",
    "mevzu": "Ramazani Şerif",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 34,
    "monthLabel": "Mart",
    "startDate": "2027-03-08",
    "endDate": "2027-03-14",
    "mevzu": "Ramazanı Bayramı",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 35,
    "monthLabel": "Mart",
    "startDate": "2027-03-15",
    "endDate": "2027-03-21",
    "mevzu": "Ramazan Bayram-ı İzni",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 36,
    "monthLabel": "Mart",
    "startDate": "2027-03-22",
    "endDate": "2027-03-28",
    "mevzu": "Tasavvuf Ve Maneviyat (Şeriat, Tarikat, Hakikat)",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 37,
    "monthLabel": "Mart",
    "startDate": "2027-03-29",
    "endDate": "2027-04-04",
    "mevzu": "Sohbet Ve Hatimlerin Ehemmiyeti ve Manevi Ahvalimize Tesiri",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 38,
    "monthLabel": "Nisan",
    "startDate": "2027-04-05",
    "endDate": "2027-04-11",
    "mevzu": "Şeair-i İslam ve Mukaddesata Hürmet",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 39,
    "monthLabel": "Nisan",
    "startDate": "2027-04-12",
    "endDate": "2027-04-18",
    "mevzu": "Rabitai Şerife, Zikri Kalbi ve Lüzumu",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 40,
    "monthLabel": "Nisan",
    "startDate": "2027-04-19",
    "endDate": "2027-04-25",
    "mevzu": "Vaktin Kiymeti, Malayani Ile Meşguliyetin Zararlari Ve Manevi Tahribatı",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 41,
    "monthLabel": "Nisan",
    "startDate": "2027-04-26",
    "endDate": "2027-05-02",
    "mevzu": "Allah Yolunda Hizmetin Kiymeti, Mukafatı ve Hzimetten Mahrumiyete Sebep Olacak Hallerden İctinap",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 42,
    "monthLabel": "Mayıs",
    "startDate": "2027-05-03",
    "endDate": "2027-05-09",
    "mevzu": "Haram Aylar Ve Zilhiccenin Ilk 10 Gecesi",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 43,
    "monthLabel": "Mayıs",
    "startDate": "2027-05-10",
    "endDate": "2027-05-16",
    "mevzu": "Kurbanın Fazileti Ve Fikhi Hukmu",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 44,
    "monthLabel": "Mayıs",
    "startDate": "2027-05-17",
    "endDate": "2027-05-23",
    "mevzu": "Hac Ibadetin Fazileti Ve Fikhi Hükümleri",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 45,
    "monthLabel": "Mayıs",
    "startDate": "2027-05-24",
    "endDate": "2027-05-30",
    "mevzu": "Âdâb-I Muâşeret - İslamı Doğru Temsilin Ehemmiyeti Ve Güzel Ahlâk",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 46,
    "monthLabel": "Haziran",
    "startDate": "2027-05-31",
    "endDate": "2027-06-06",
    "mevzu": "Doğru Sözlü Olmak Ve Yalanın Kötülüğü",
    "hoca": "İSRAFİL BHUYYA HE"
  },
  {
    "weekNo": 47,
    "monthLabel": "Haziran",
    "startDate": "2027-06-07",
    "endDate": "2027-06-13",
    "mevzu": "Ahde Vefa ve Veda Hutbesi",
    "hoca": "ŞERİF PRODHANİA HE"
  },
  {
    "weekNo": 48,
    "monthLabel": "Haziran",
    "startDate": "2027-06-14",
    "endDate": "2027-06-20",
    "mevzu": "Aşure Günü Fazileti Ve Aşure Gününde Yapılacak Ibadetler",
    "hoca": "MASUDURRAHMAN HE"
  },
  {
    "weekNo": 49,
    "monthLabel": "Haziran",
    "startDate": "2027-06-21",
    "endDate": "2027-06-27",
    "mevzu": "Anne Babaya Hürmet-Aile Hakkı",
    "hoca": "HASİB MOLLAH HE"
  },
  {
    "weekNo": 50,
    "monthLabel": "Haziran",
    "startDate": "2027-06-28",
    "endDate": "2027-07-04",
    "mevzu": "Beytü’l-Mâle Riayet, Hassas Davranmak, Israftan Kaçınmak",
    "hoca": "MUSTAFA REAZ HE"
  },
  {
    "weekNo": 51,
    "monthLabel": "Temmuz 2027",
    "startDate": "2027-07-05",
    "endDate": "2027-07-11",
    "mevzu": "Gençlikte Hizmet Nimeti-Allah Yolunda Sabır Ehli Olmak",
    "hoca": "İSRAFİL BHUYYA HE"
  }
];

const DEFAULT_MANEVI_CONFIG = {
  saliHocas: ["İsrafil Bhuyya He", "Ahmet Şerif He"],
  burdeHocas: ["Agus Arya He", "Abdul Rasyid He"],
  saliOffset: 0,
  burdeOffset: 0,
  cumaOffset: 0,
  overrides: {}
};

function loadLocalManeviPlans() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.maneviPlansLocal);
    if (!raw) return null;
    const arr = JSON.parse(raw);
    return Array.isArray(arr) && arr.length ? arr : null;
  } catch (_) {
    return null;
  }
}

function loadLocalManeviConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.maneviCfgLocal);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return (obj && typeof obj === "object") ? obj : null;
  } catch (_) {
    return null;
  }
}

let maneviSohbetPlans = (loadLocalManeviPlans() || DEFAULT_SOHBET_WEEKS).map(normalizeSohbetPlanRow);
let maneviProgramConfig = normalizeManeviConfigObj(loadLocalManeviConfig() || DEFAULT_MANEVI_CONFIG);
let _maneviDetailWeekOffset = 0;

function trLowerClean(str) {
  const s = String(str || "").replace(/i\u0307/g, "i").replace(/I\u0307/g, "i");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "İ") out += "i";
    else if (ch === "I") out += "ı";
    else out += ch.toLowerCase();
  }
  return out;
}

function trUpperFirst(word) {
  if (!word) return "";
  const f = word[0];
  const rest = word.slice(1);
  if (f === "i") return "İ" + rest;
  if (f === "ı") return "I" + rest;
  return f.toUpperCase() + rest;
}

function formatTrPersonName(raw) {
  const clean = String(raw || "").replace(/i\u0307/g, "i").trim().replace(/\s+/g, " ");
  if (!clean) return "—";
  return clean.split(" ").map(w => trUpperFirst(trLowerClean(w))).join(" ");
}

function formatShortHocaForTile(raw) {
  const full = formatTrPersonName(raw);
  const parts = full.split(" ").filter(Boolean);
  if (parts.length <= 2) return full;
  const lastLow = trLowerClean(parts[parts.length - 1]);
  const hasHe = (lastLow === "he" || lastLow === "hoca" || lastLow === "hc");
  const core = hasHe ? parts.slice(0, -1) : parts;
  const suffix = hasHe ? ` ${parts[parts.length - 1]}` : "";
  if (core.length >= 2) {
    const firstLow = trLowerClean(core[0]);
    if (["abdul", "abdül", "muhammed", "muhammad", "ahmet", "ahmed", "md", "md."].includes(firstLow)) {
      return `${core[0][0]}. ${core[core.length - 1]}${suffix}`;
    }
    return `${core[0]}${suffix}`;
  }
  return full;
}

function formatShortStudentForTile(studentName, neviLabel) {
  const full = formatTrPersonName(studentName);
  const parts = full.split(" ").filter(Boolean);
  let shortName = full;
  if (parts.length >= 2 && full.length > 13) {
    const firstLow = trLowerClean(parts[0]);
    if (["muhammed", "muhammad", "abdul", "abdül", "abdullah", "md", "md."].includes(firstLow)) {
      shortName = `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
    } else {
      shortName = `${parts[0]} ${parts[parts.length - 1][0]}.`;
    }
  }
  const nvTag = neviLabel === "Hazırlık" ? "Haz." : (neviLabel === "Hafızlık B" ? "Haf.B" : "Haf.");
  return `${shortName} (${nvTag})`;
}

function normalizeSohbetPlanRow(r, idx = 0) {
  const wNo = Math.max(1, Number(r.weekNo ?? r.week_no ?? (idx + 1)) || (idx + 1));
  const sDate = String(r.startDate ?? r.start_date ?? "").slice(0, 10);
  const eDate = String(r.endDate ?? r.end_date ?? sDate).slice(0, 10);
  const mLbl = String(r.monthLabel ?? r.month_label ?? "").trim();
  const mevzu = String(r.mevzu ?? "").replace(/i\u0307/g, "i").trim().replace(/\s+/g, " ");
  const hoca = String(r.hoca ?? r.hoca_name ?? r.hocaName ?? "").replace(/i\u0307/g, "i").trim().replace(/\s+/g, " ");
  return {
    weekNo: wNo,
    monthLabel: mLbl,
    startDate: sDate,
    endDate: eDate,
    mevzu,
    hoca
  };
}

function normalizeManeviConfigObj(raw) {
  const c = (raw && typeof raw === "object") ? raw : {};
  const sArr = Array.isArray(c.saliHocas ?? c.sali_hocas) ? (c.saliHocas ?? c.sali_hocas) : DEFAULT_MANEVI_CONFIG.saliHocas;
  const bArr = Array.isArray(c.burdeHocas ?? c.burde_hocas) ? (c.burdeHocas ?? c.burde_hocas) : DEFAULT_MANEVI_CONFIG.burdeHocas;
  const cleanSali = sArr.map(x => String(x || "").trim()).filter(Boolean);
  const cleanBurde = bArr.map(x => String(x || "").trim()).filter(Boolean);
  return {
    saliHocas: cleanSali.length >= 2 ? cleanSali.slice(0, 2) : [cleanSali[0] || "İsrafil Bhuyya He", "Ahmet Şerif He"],
    burdeHocas: cleanBurde.length >= 2 ? cleanBurde.slice(0, 2) : [cleanBurde[0] || "Agus Arya He", "Abdul Rasyid He"],
    saliOffset: Number(c.saliOffset ?? c.sali_offset) || 0,
    burdeOffset: Number(c.burdeOffset ?? c.burde_offset) || 0,
    cumaOffset: Number(c.cumaOffset ?? c.cuma_offset) || 0,
    overrides: (c.overrides && typeof c.overrides === "object") ? c.overrides : {}
  };
}

function applyIncomingManeviPlans(rows) {
  const cleaned = (rows || []).map(normalizeSohbetPlanRow).filter(r => r.startDate && r.mevzu);
  if (cleaned.length > 0) {
    cleaned.sort((a, b) => a.startDate.localeCompare(b.startDate) || (a.weekNo - b.weekNo));
    maneviSohbetPlans = cleaned;
    try { localStorage.setItem(STORAGE_KEYS.maneviPlansLocal, JSON.stringify(maneviSohbetPlans)); } catch (_) {}
  }
}

function applyIncomingManeviConfig(cfg) {
  maneviProgramConfig = normalizeManeviConfigObj(cfg);
  try { localStorage.setItem(STORAGE_KEYS.maneviCfgLocal, JSON.stringify(maneviProgramConfig)); } catch (_) {}
}

function getMondayISOForDate(isoStr) {
  const dt = parseISO(isoStr || getTodayISO());
  dt.setHours(0, 0, 0, 0);
  const dow = dt.getDay();
  const diffToMon = dow === 0 ? 6 : (dow - 1);
  const mon = new Date(dt);
  mon.setDate(dt.getDate() - diffToMon);
  return `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, "0")}-${String(mon.getDate()).padStart(2, "0")}`;
}

function addDaysToISO(isoStr, addDays) {
  const dt = parseISO(isoStr);
  dt.setDate(dt.getDate() + addDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function getWeekIndexFromEpoch(mondayISO) {
  const [y1, m1, d1] = MANEVI_EPOCH_MONDAY_ISO.split("-").map(Number);
  const [y2, m2, d2] = mondayISO.split("-").map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / (7 * 86400000));
}

function formatShortDateRangeTr(startISO, endISO) {
  if (!startISO || !endISO) return "";
  const d1 = parseISO(startISO);
  const d2 = parseISO(endISO);
  const m1 = MONTHS_TR[d1.getMonth()] || "";
  const m2 = MONTHS_TR[d2.getMonth()] || "";
  if (d1.getMonth() === d2.getMonth()) {
    return `${d1.getDate()}–${d2.getDate()} ${m1}`;
  }
  return `${d1.getDate()} ${m1} – ${d2.getDate()} ${m2}`;
}

// Tüm Aktif Gruplardan (Hafızlık + Hafızlık B + Hazırlık) Sırayla 1'er Talebe Alan Round-Robin Listesi
function buildCumaStudentRoundRobinQueue() {
  const activeGroups = (groups && groups.length) ? groups : DEFAULT_GROUPS;
  const buckets = [];
  const assignedHzIds = new Set();

  activeGroups.forEach(g => {
    const nv = normalizeGroupNevi(g.nevi);
    const nvLbl = getGroupNeviLabel(nv);
    const gTitle = String(g.title || g.id).trim();
    const gLeader = String(g.leader || "").trim();

    if (nv === "HAZIRLIK") {
      const list = (hazirlikStudents || [])
        .filter(hs => String(hs.groupId || "").trim() === g.id)
        .slice()
        .sort((a, b) => String(a.id).localeCompare(String(b.id)));
      list.forEach(hs => assignedHzIds.add(hs.id));
      if (list.length > 0) {
        buckets.push({ groupId: g.id, groupTitle: gTitle, groupLeader: gLeader, neviLabel: nvLbl, list });
      }
    } else {
      const list = sortStudentsList((students || []).filter(s => String(s.group || "").trim() === g.id).slice());
      if (list.length > 0) {
        buckets.push({ groupId: g.id, groupTitle: gTitle, groupLeader: gLeader, neviLabel: nvLbl, list });
      }
    }
  });

  const leftoverHz = (hazirlikStudents || [])
    .filter(hs => !assignedHzIds.has(hs.id) && String(hs.name || "").trim() !== "")
    .slice()
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));

  if (leftoverHz.length > 0) {
    const firstHzBucket = buckets.find(b => b.neviLabel === "Hazırlık");
    if (firstHzBucket) {
      firstHzBucket.list.push(...leftoverHz);
    } else {
      const hzGrp = activeGroups.find(g => normalizeGroupNevi(g.nevi) === "HAZIRLIK");
      buckets.push({
        groupId: hzGrp ? hzGrp.id : "HAZIRLIK",
        groupTitle: hzGrp ? String(hzGrp.title || hzGrp.id).trim() : "Hazırlık Grubu",
        groupLeader: hzGrp ? String(hzGrp.leader || "").trim() : "",
        neviLabel: "Hazırlık",
        list: leftoverHz
      });
    }
  }

  if (!buckets.length) return [];

  const maxLen = Math.max(...buckets.map(b => b.list.length));
  const queue = [];
  for (let round = 0; round < maxLen; round++) {
    for (let gi = 0; gi < buckets.length; gi++) {
      const b = buckets[gi];
      if (round < b.list.length) {
        const st = b.list[round];
        const groupDesc = b.groupLeader && !trLowerClean(b.groupTitle).includes(trLowerClean(b.groupLeader))
          ? `${b.neviLabel} • ${b.groupTitle} (${b.groupLeader})`
          : `${b.neviLabel} • ${b.groupTitle}`;
        queue.push({
          seqIndex: queue.length,
          studentId: st.id,
          studentName: st.name,
          groupId: b.groupId,
          groupTitle: b.groupTitle,
          groupLeader: b.groupLeader,
          neviLabel: b.neviLabel,
          groupDesc
        });
      }
    }
  }
  return queue;
}

function resolveWeeklyManeviProgram(targetDateISO) {
  const baseISO = targetDateISO || getTodayISO();
  const mondayISO = getMondayISOForDate(baseISO);
  const sundayISO = addDaysToISO(mondayISO, 6);
  const weekIdx = getWeekIndexFromEpoch(mondayISO);

  const plans = (maneviSohbetPlans && maneviSohbetPlans.length) ? maneviSohbetPlans : DEFAULT_SOHBET_WEEKS;
  let sohbet = plans.find(p => p.startDate <= baseISO && baseISO <= p.endDate)
    || plans.find(p => p.startDate === mondayISO);

  if (!sohbet && plans.length > 0) {
    const modIdx = ((weekIdx % plans.length) + plans.length) % plans.length;
    sohbet = plans[modIdx];
  }

  const weekNo = sohbet ? sohbet.weekNo : Math.max(1, weekIdx + 1);
  const startISO = (sohbet && sohbet.startDate && sohbet.startDate <= baseISO && baseISO <= sohbet.endDate)
    ? sohbet.startDate
    : mondayISO;
  const endISO = (sohbet && sohbet.endDate && sohbet.startDate <= baseISO && baseISO <= sohbet.endDate)
    ? sohbet.endDate
    : sundayISO;

  const sList = maneviProgramConfig.saliHocas.length ? maneviProgramConfig.saliHocas : DEFAULT_MANEVI_CONFIG.saliHocas;
  const sIdx = (((weekIdx + maneviProgramConfig.saliOffset) % sList.length) + sList.length) % sList.length;
  const saliHocaFull = formatTrPersonName(sList[sIdx]);

  const bList = maneviProgramConfig.burdeHocas.length ? maneviProgramConfig.burdeHocas : DEFAULT_MANEVI_CONFIG.burdeHocas;
  const bIdx = (((weekIdx + maneviProgramConfig.burdeOffset) % bList.length) + bList.length) % bList.length;
  const burdeHocaFull = formatTrPersonName(bList[bIdx]);

  const queue = buildCumaStudentRoundRobinQueue();
  let cumaEntry = null;
  let cumaIdx = 0;
  if (queue.length > 0) {
    cumaIdx = (((weekIdx + maneviProgramConfig.cumaOffset) % queue.length) + queue.length) % queue.length;
    cumaEntry = queue[cumaIdx];
  }

  return {
    mondayISO,
    sundayISO,
    weekIdx,
    weekNo,
    dateRangeLabel: formatShortDateRangeTr(startISO, endISO),
    sohbetMevzu: sohbet ? sohbet.mevzu : "Manevi Sohbet Programı",
    sohbetHocaFull: sohbet ? formatTrPersonName(sohbet.hoca) : "—",
    sohbetHocaRaw: sohbet ? sohbet.hoca : "",
    saliHocaFull,
    saliHocaShort: formatShortHocaForTile(saliHocaFull),
    burdeHocaFull,
    burdeHocaShort: formatShortHocaForTile(burdeHocaFull),
    cumaStudentFull: cumaEntry ? formatTrPersonName(cumaEntry.studentName) : "Talebe Bekleniyor",
    cumaStudentShort: cumaEntry ? formatShortStudentForTile(cumaEntry.studentName, cumaEntry.neviLabel) : "—",
    cumaGroupDesc: cumaEntry ? cumaEntry.groupDesc : "Grup listesi boş",
    cumaQueueLen: queue.length,
    cumaQueueIdx: cumaIdx
  };
}

function renderHomeManeviCard() {
  const card = $("homeManeviCard");
  if (!card) return;
  const bdt = getBangladeshNowInfo();
  const info = resolveWeeklyManeviProgram(bdt.iso);
  const dow = bdt.dow; // 0=Paz, 1=Pzt, 2=Sal, 3=Çar, 4=Prş, 5=Cum, 6=Cmt

  const weekBadge = $("hmvWeekBadge");
  if (weekBadge) {
    const isWed = dow === 3;
    weekBadge.classList.toggle("is-today-sohbet", isWed);
    weekBadge.textContent = isWed
      ? `BUGÜN AKŞAM • ${info.weekNo}. HAFTA SOHBET`
      : `${info.weekNo}. HAFTA • ÇARŞAMBA SOHBET`;
  }
  if ($("hmvSpeakerBadge")) {
    $("hmvSpeakerBadge").textContent = `🎙️ ${info.sohbetHocaFull}`;
    $("hmvSpeakerBadge").title = info.sohbetHocaFull;
  }
  if ($("hmvMevzuTitle")) {
    $("hmvMevzuTitle").textContent = info.sohbetMevzu;
    $("hmvMevzuTitle").title = info.sohbetMevzu;
  }
  if ($("hmvSaliName")) {
    $("hmvSaliName").textContent = info.saliHocaShort;
    $("hmvSaliName").title = `Salı Aşır-ı Şerif: ${info.saliHocaFull}`;
  }
  if ($("hmvBurdeName")) {
    $("hmvBurdeName").textContent = info.burdeHocaShort;
    $("hmvBurdeName").title = `Perşembe Kaside-i Bürde: ${info.burdeHocaFull}`;
  }
  if ($("hmvCumaName")) {
    $("hmvCumaName").textContent = info.cumaStudentShort;
    $("hmvCumaName").title = `Cuma Aşır-ı Şerif: ${info.cumaStudentFull} (${info.cumaGroupDesc})`;
  }

  const highlightSali = (dow === 0 || dow === 1 || dow === 2 || dow === 6);
  const highlightBurde = (dow === 3 || dow === 4);
  const highlightCuma = (dow === 5);

  if ($("hmvTileSali")) $("hmvTileSali").classList.toggle("is-next-duty", highlightSali);
  if ($("hmvTileBurde")) $("hmvTileBurde").classList.toggle("is-next-duty", highlightBurde);
  if ($("hmvTileCuma")) $("hmvTileCuma").classList.toggle("is-next-duty", highlightCuma);
}

function buildManeviWhatsAppMessage(info, isNextWeek = false) {
  const headTag = isNextWeek ? "GELECEK HAFTA MANEVİ PROGRAMI" : "BU HAFTA MANEVİ PROGRAMI";
  return [
    `*🕌 JHENAİDAH FARUKİYE • ${headTag}*`,
    `📅 *${info.weekNo}. Hafta (${info.dateRangeLabel})*`,
    ``,
    `🎙️ *Manevi Sohbet (Çarşamba Akşam Namazı Sonrası):*`,
    `• Mevzu: _${info.sohbetMevzu}_`,
    `• Hoca: *${info.sohbetHocaFull}*`,
    ``,
    `📖 *Salı • Aşır-ı Şerif:* ${info.saliHocaFull}`,
    `🕌 *Perşembe • Kaside-i Bürde (İkindi Sonrası):* ${info.burdeHocaFull}`,
    `🎓 *Cuma • Aşır-ı Şerif:* ${info.cumaStudentFull} _(${info.cumaGroupDesc})_`
  ].join("\n");
}

function renderManeviDetailSheet() {
  const bdt = getBangladeshNowInfo();
  const targetISO = addDaysToISO(bdt.iso, _maneviDetailWeekOffset * 7);
  const info = resolveWeeklyManeviProgram(targetISO);

  if ($("mdSheetSub")) {
    const prefix = _maneviDetailWeekOffset === 0
      ? "Bu Hafta"
      : (_maneviDetailWeekOffset === 1 ? "Gelecek Hafta" : `${_maneviDetailWeekOffset > 0 ? "+" : ""}${_maneviDetailWeekOffset} Hafta`);
    $("mdSheetSub").textContent = `${prefix} • ${info.weekNo}. Hafta (${info.dateRangeLabel})`;
  }
  if ($("mdThisWeekBtn")) {
    $("mdThisWeekBtn").classList.toggle("active", _maneviDetailWeekOffset === 0);
    $("mdThisWeekBtn").textContent = _maneviDetailWeekOffset === 0
      ? "📅 Bu Hafta"
      : (_maneviDetailWeekOffset === 1 ? "⏭️ Gelecek Hafta (Bu Haftaya Dön)" : "📅 Bu Haftaya Dön");
  }
  if ($("mdSohbetWeekTag")) $("mdSohbetWeekTag").textContent = `${info.weekNo}. HAFTA`;
  if ($("mdSohbetDates")) $("mdSohbetDates").textContent = info.dateRangeLabel;
  if ($("mdSohbetMevzu")) $("mdSohbetMevzu").textContent = info.sohbetMevzu;
  if ($("mdSohbetHoca")) $("mdSohbetHoca").textContent = `🎙️ ${info.sohbetHocaFull}`;
  if ($("mdSaliHoca")) $("mdSaliHoca").textContent = info.saliHocaFull;
  if ($("mdBurdeHoca")) $("mdBurdeHoca").textContent = info.burdeHocaFull;
  if ($("mdCumaStudent")) $("mdCumaStudent").textContent = info.cumaStudentFull;
  if ($("mdCumaGroup")) $("mdCumaGroup").textContent = info.cumaGroupDesc;
  if ($("mdHadithBadge") || $("mdHadithBody")) {
    const hr = resolveActiveHadithForDate(info.mondayISO || getTodayISO());
    if ($("mdHadithBadge")) $("mdHadithBadge").textContent = hr.badge || "۞ Haftalık Hadis-i Şerif ۞";
    if ($("mdHadithBody")) {
      if (isHadithImageValue(hr.text)) {
        $("mdHadithBody").style.direction = "ltr";
        $("mdHadithBody").innerHTML = `<img src="${escHtml(getHadithImageSrc(hr.text))}" class="tv-hadis-crop-thumb" alt="Hadis" />`;
      } else {
        $("mdHadithBody").style.direction = "rtl";
        $("mdHadithBody").textContent = hr.text || "";
      }
    }
  }

  const dow = bdt.dow;
  const isCurrent = _maneviDetailWeekOffset === 0;
  if ($("mdRowSali")) $("mdRowSali").classList.toggle("is-active-duty", isCurrent && (dow === 1 || dow === 2));
  if ($("mdRowBurde")) $("mdRowBurde").classList.toggle("is-active-duty", isCurrent && (dow === 3 || dow === 4));
  if ($("mdRowCuma")) $("mdRowCuma").classList.toggle("is-active-duty", isCurrent && dow === 5);
}

function openManeviDetailSheet(weekOffset = 0) {
  _maneviDetailWeekOffset = weekOffset;
  const ov = $("maneviDetailSheetOverlay");
  if (!ov) return;
  renderManeviDetailSheet();
  ov.classList.remove("hidden");
  ov.setAttribute("aria-hidden", "false");
}

function closeManeviDetailSheet() {
  const ov = $("maneviDetailSheetOverlay");
  if (!ov) return;
  ov.classList.add("hidden");
  ov.setAttribute("aria-hidden", "true");
}

if ($("homeManeviCard")) {
  $("homeManeviCard").addEventListener("click", () => openManeviDetailSheet(0));
  $("homeManeviCard").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openManeviDetailSheet(0);
    }
  });
}
if ($("closeManeviDetailBtn")) $("closeManeviDetailBtn").addEventListener("click", closeManeviDetailSheet);
if ($("maneviDetailSheetOverlay")) {
  $("maneviDetailSheetOverlay").addEventListener("click", (e) => {
    if (e.target === $("maneviDetailSheetOverlay")) closeManeviDetailSheet();
  });
}
if ($("mdPrevWeekBtn")) {
  $("mdPrevWeekBtn").addEventListener("click", () => {
    _maneviDetailWeekOffset -= 1;
    renderManeviDetailSheet();
  });
}
if ($("mdNextWeekBtn")) {
  $("mdNextWeekBtn").addEventListener("click", () => {
    _maneviDetailWeekOffset += 1;
    renderManeviDetailSheet();
  });
}
if ($("mdThisWeekBtn")) {
  $("mdThisWeekBtn").addEventListener("click", () => {
    _maneviDetailWeekOffset = 0;
    renderManeviDetailSheet();
  });
}
if ($("mdShareWaBtn")) {
  $("mdShareWaBtn").addEventListener("click", () => {
    const targetISO = addDaysToISO(getBangladeshNowInfo().iso, _maneviDetailWeekOffset * 7);
    const info = resolveWeeklyManeviProgram(targetISO);
    openWhatsAppWithMessage(buildManeviWhatsAppMessage(info, _maneviDetailWeekOffset === 1), "");
  });
}
if ($("mdCopyTextBtn")) {
  $("mdCopyTextBtn").addEventListener("click", async () => {
    const targetISO = addDaysToISO(getBangladeshNowInfo().iso, _maneviDetailWeekOffset * 7);
    const info = resolveWeeklyManeviProgram(targetISO);
    const msg = buildManeviWhatsAppMessage(info, _maneviDetailWeekOffset === 1);
    try {
      await navigator.clipboard.writeText(msg);
      showToast("📋 Haftalık Manevi Program kopyalandı");
    } catch (_) {
      showToast("Kopyalama desteklenmiyor");
    }
  });
}

// ============================================================================
// YÖNETİCİ PANELİ: 🎙️ MANEVİ PROGRAM SEKMESİ & %100 YEREL SOHBET EXCEL PARSER
// ============================================================================
function setManeviAdminHint(elId, msg, tone = "info") {
  const el = $(elId);
  if (!el) return;
  el.classList.remove("hidden", "is-ok", "is-err", "is-info");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  if (tone === "ok") el.classList.add("is-ok");
  else if (tone === "err") el.classList.add("is-err");
  else el.classList.add("is-info");
  el.textContent = msg;
}

function renderYoneticiManeviLivePreviews() {
  const todayISO = getTodayISO();
  const nextWeekISO = addDaysToISO(todayISO, 7);
  const cur = resolveWeeklyManeviProgram(todayISO);
  const nxt = resolveWeeklyManeviProgram(nextWeekISO);

  const liveBox = $("maneviActiveNowBanner");
  if (liveBox) {
    liveBox.innerHTML = `
      <div style="font-size:0.72rem; font-weight:800; letter-spacing:0.6px; color:var(--gold-light); text-transform:uppercase;">
        🟢 AKTİF HAFTA • ${cur.weekNo}. HAFTA (${escHtml(cur.dateRangeLabel)})
      </div>
      <div style="font-family:var(--font-display); font-size:1.08rem; font-weight:700; margin:3px 0 6px; color:#ffffff;">
        🎙️ ${escHtml(cur.sohbetMevzu)} <span style="font-size:0.82rem; font-weight:700; color:var(--gold-light);">— ${escHtml(cur.sohbetHocaFull)}</span>
      </div>
      <div style="font-size:0.76rem; font-weight:700; color:rgba(255,253,247,0.92); display:flex; flex-wrap:wrap; gap:6px 14px;">
        <span>📖 Salı Aşır: <strong>${escHtml(cur.saliHocaFull)}</strong></span>
        <span>🕌 Prş Bürde: <strong>${escHtml(cur.burdeHocaFull)}</strong></span>
        <span>🎓 Cuma Aşır: <strong>${escHtml(cur.cumaStudentFull)}</strong> (${escHtml(cur.cumaGroupDesc)})</span>
      </div>
    `;
  }

  if ($("saliOrderPreview")) {
    $("saliOrderPreview").textContent = `👉 Bu Hafta Salı: ${cur.saliHocaFull}  •  Gelecek Hafta: ${nxt.saliHocaFull}`;
  }
  if ($("burdeOrderPreview")) {
    $("burdeOrderPreview").textContent = `👉 Bu Hafta Perşembe: ${cur.burdeHocaFull}  •  Gelecek Hafta: ${nxt.burdeHocaFull}`;
  }

  const queue = buildCumaStudentRoundRobinQueue();
  const sel = $("maneviCumaPickSelect");
  if (sel) {
    if (!queue.length) {
      sel.innerHTML = `<option value="0">Henüz kayıtlı talebe yok</option>`;
    } else {
      sel.innerHTML = queue.map((q, idx) => {
        const selected = idx === cur.cumaQueueIdx ? "selected" : "";
        return `<option value="${idx}" ${selected}>#${idx + 1} — ${escHtml(formatTrPersonName(q.studentName))} (${escHtml(q.groupDesc)})</option>`;
      }).join("");
    }
  }

  const chipsBox = $("cumaQueuePreviewBox");
  if (chipsBox) {
    if (!queue.length) {
      chipsBox.innerHTML = `<span class="privacy-mini-note">Gruplara talebe eklendiğinde Cuma sırası otomatik oluşur.</span>`;
    } else {
      const maxPreview = Math.min(6, queue.length);
      const chips = [];
      for (let step = 0; step < maxPreview; step++) {
        const qIdx = (cur.cumaQueueIdx + step) % queue.length;
        const q = queue[qIdx];
        const tag = step === 0 ? "Bu Cuma" : (step === 1 ? "Gelecek Cuma" : `+${step}. Hafta`);
        chips.push(`<span class="manevi-q-chip ${step === 0 ? "is-current" : ""}">${tag}: ${escHtml(formatTrPersonName(q.studentName))} (${escHtml(q.groupTitle)})</span>`);
      }
      chipsBox.innerHTML = chips.join("");
    }
  }
}

function renderSohbetScheduleEditorList() {
  const wrap = $("sohbetPlansListWrap");
  const countLbl = $("sohbetScheduleCountLbl");
  if (!wrap) return;

  const todayISO = getTodayISO();
  if (countLbl) {
    countLbl.textContent = `🗓️ Kayıtlı Yıllık Sohbet Takvimi (${maneviSohbetPlans.length} Hafta • İncele / Düzenle)`;
  }

  wrap.innerHTML = maneviSohbetPlans.map((p, idx) => {
    const isNow = p.startDate <= todayISO && todayISO <= p.endDate;
    return `
      <div class="sohbet-edit-row ${isNow ? "is-active-week" : ""}" data-sohbet-idx="${idx}">
        <div class="sohbet-edit-top">
          <span>${isNow ? "🟢 " : ""}#${p.weekNo} • ${escHtml(formatShortDateRangeTr(p.startDate, p.endDate))} (${escHtml(p.startDate.slice(0, 4))})</span>
          <div style="display:flex; gap:5px; align-items:center;">
            <input type="date" class="sh-start-inp" value="${escHtml(p.startDate)}" title="Başlangıç (Pazartesi)" style="padding:2px 5px; font-size:0.7rem; min-height:26px; height:26px;" />
            <input type="date" class="sh-end-inp" value="${escHtml(p.endDate)}" title="Bitiş (Pazar)" style="padding:2px 5px; font-size:0.7rem; min-height:26px; height:26px;" />
            <button type="button" class="hadis-mini-btn sh-del-btn" title="Bu haftayı sil">🗑️</button>
          </div>
        </div>
        <div class="sohbet-edit-inputs">
          <input type="text" class="sh-mevzu-inp" value="${escHtml(p.mevzu)}" placeholder="Sohbet Mevzusu" />
          <input type="text" class="sh-hoca-inp" value="${escHtml(p.hoca)}" placeholder="Hoca İsmi" />
        </div>
      </div>
    `;
  }).join("");
}

function renderYoneticiManeviTab() {
  if ($("maneviSaliHoca1")) $("maneviSaliHoca1").value = maneviProgramConfig.saliHocas[0] || "İsrafil Bhuyya He";
  if ($("maneviSaliHoca2")) $("maneviSaliHoca2").value = maneviProgramConfig.saliHocas[1] || "Ahmet Şerif He";
  if ($("maneviBurdeHoca1")) $("maneviBurdeHoca1").value = maneviProgramConfig.burdeHocas[0] || "Agus Arya He";
  if ($("maneviBurdeHoca2")) $("maneviBurdeHoca2").value = maneviProgramConfig.burdeHocas[1] || "Abdul Rasyid He";
  renderYoneticiManeviLivePreviews();
  renderSohbetScheduleEditorList();
}

function syncDraftHocaInputsIntoConfig() {
  if ($("maneviSaliHoca1") && $("maneviSaliHoca2")) {
    const h1 = $("maneviSaliHoca1").value.trim() || "İsrafil Bhuyya He";
    const h2 = $("maneviSaliHoca2").value.trim() || "Ahmet Şerif He";
    maneviProgramConfig.saliHocas = [h1, h2];
  }
  if ($("maneviBurdeHoca1") && $("maneviBurdeHoca2")) {
    const b1 = $("maneviBurdeHoca1").value.trim() || "Agus Arya He";
    const b2 = $("maneviBurdeHoca2").value.trim() || "Abdul Rasyid He";
    maneviProgramConfig.burdeHocas = [b1, b2];
  }
}

["maneviSaliHoca1", "maneviSaliHoca2", "maneviBurdeHoca1", "maneviBurdeHoca2"].forEach(id => {
  const el = $(id);
  if (el) {
    el.addEventListener("input", () => {
      syncDraftHocaInputsIntoConfig();
      renderYoneticiManeviLivePreviews();
      renderHomeManeviCard();
    });
  }
});

if ($("swapSaliOrderBtn")) {
  $("swapSaliOrderBtn").addEventListener("click", () => {
    syncDraftHocaInputsIntoConfig();
    maneviProgramConfig.saliOffset = (maneviProgramConfig.saliOffset + 1) % 2;
    renderYoneticiManeviLivePreviews();
    renderHomeManeviCard();
  });
}

if ($("swapBurdeOrderBtn")) {
  $("swapBurdeOrderBtn").addEventListener("click", () => {
    syncDraftHocaInputsIntoConfig();
    maneviProgramConfig.burdeOffset = (maneviProgramConfig.burdeOffset + 1) % 2;
    renderYoneticiManeviLivePreviews();
    renderHomeManeviCard();
  });
}

if ($("maneviCumaPickSelect")) {
  $("maneviCumaPickSelect").addEventListener("change", (e) => {
    const desiredIdx = Number(e.target.value);
    const queue = buildCumaStudentRoundRobinQueue();
    if (!queue.length || !Number.isFinite(desiredIdx)) return;
    const weekIdx = getWeekIndexFromEpoch(getMondayISOForDate(getTodayISO()));
    maneviProgramConfig.cumaOffset = (((desiredIdx - weekIdx) % queue.length) + queue.length) % queue.length;
    renderYoneticiManeviLivePreviews();
    renderHomeManeviCard();
  });
}

if ($("cumaPrevStepBtn")) {
  $("cumaPrevStepBtn").addEventListener("click", () => {
    const queue = buildCumaStudentRoundRobinQueue();
    if (!queue.length) return;
    maneviProgramConfig.cumaOffset = (((maneviProgramConfig.cumaOffset - 1) % queue.length) + queue.length) % queue.length;
    renderYoneticiManeviLivePreviews();
    renderHomeManeviCard();
  });
}

if ($("cumaNextStepBtn")) {
  $("cumaNextStepBtn").addEventListener("click", () => {
    const queue = buildCumaStudentRoundRobinQueue();
    if (!queue.length) return;
    maneviProgramConfig.cumaOffset = (maneviProgramConfig.cumaOffset + 1) % queue.length;
    renderYoneticiManeviLivePreviews();
    renderHomeManeviCard();
  });
}

async function persistManeviConfigToServer() {
  syncDraftHocaInputsIntoConfig();
  applyIncomingManeviConfig(maneviProgramConfig);
  scheduleSaveBootSnapshot();
  renderHomeManeviCard();

  if (!isSupabaseConfigured()) {
    showToast("✅ Yerel olarak kaydedildi");
    return;
  }

  const btn = $("saveManeviConfigBtn");
  if (btn) btn.disabled = true;
  setManeviAdminHint("maneviConfigStatus", "⏳ Hoca ve talebe nöbet sırası sunucuya kaydediliyor...", "info");
  inFlightWrites++;
  try {
    const payloadRow = {
      id: "main",
      sali_hocas: maneviProgramConfig.saliHocas,
      burde_hocas: maneviProgramConfig.burdeHocas,
      sali_offset: maneviProgramConfig.saliOffset,
      burde_offset: maneviProgramConfig.burdeOffset,
      cuma_offset: maneviProgramConfig.cumaOffset,
      overrides: maneviProgramConfig.overrides || {},
      updated_at: new Date().toISOString()
    };
    try {
      const res = await sbRpc("save_manevi_program_config", { p_config: payloadRow });
      if (!res || !res.ok) throw new Error((res && res.error) || "RPC yok");
    } catch (_) {
      await sbFetch("/manevi_program_config?on_conflict=id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([payloadRow])
      });
    }
    setManeviAdminHint("maneviConfigStatus", "✅ Görevli isimleri ve nöbet sırası sunucuya kaydedildi (tüm cihazlara ve otomatik Push sistemine uygulandı).", "ok");
    playAllahRaziOlsun();
    showToast("✅ Manevi nöbet sırası kaydedildi");
  } catch (err) {
    setManeviAdminHint("maneviConfigStatus", "⚠️ Sunucuya kaydedilemedi (SQL patch ist36 çalıştırıldı mı?): " + (err.message || err), "err");
  } finally {
    inFlightWrites--;
    if (btn) btn.disabled = false;
  }
}

if ($("saveManeviConfigBtn")) {
  $("saveManeviConfigBtn").addEventListener("click", () => { void persistManeviConfigToServer(); });
}

function parseExcelCellToISO(val) {
  if (!val && val !== 0) return "";
  if (val instanceof Date && !isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, "0");
    const d = String(val.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  if (typeof val === "number" && val > 35000 && val < 80000) {
    const utcDays = Math.floor(val - 25569);
    const dt = new Date(utcDays * 86400 * 1000);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
  }
  const s = String(val).trim();
  const isoM = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (isoM) {
    return `${isoM[1]}-${String(isoM[2]).padStart(2, "0")}-${String(isoM[3]).padStart(2, "0")}`;
  }
  const dmyM = s.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})/);
  if (dmyM) {
    return `${dmyM[3]}-${String(dmyM[2]).padStart(2, "0")}-${String(dmyM[1]).padStart(2, "0")}`;
  }
  return "";
}

async function handleSohbetExcelFileUpload(file) {
  if (!file) return;
  if ($("sohbetExcelFileName")) $("sohbetExcelFileName").textContent = `📎 ${file.name}`;
  setManeviAdminHint("sohbetExcelStatus", "⏳ Sohbet Excel dosyası yerelde okunuyor...", "info");
  try {
    await ensureXlsxLibLoaded();
    const buf = await file.arrayBuffer();
    const wb = window.XLSX.read(buf, { type: "array", cellDates: true });
    if (!wb.SheetNames || !wb.SheetNames.length) throw new Error("Excel sayfası bulunamadı.");

    const sheetName = wb.SheetNames.find(n => /sohbet|mevzu|manevi/i.test(n)) || wb.SheetNames[0];
    const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "", raw: true });
    if (!rows.length) throw new Error("Excel sayfası boş.");

    let headerIdx = -1;
    let colNo = 0, colAy = 1, colStart = 2, colEnd = 3, colMevzu = 4, colHoca = 5;
    for (let r = 0; r < Math.min(12, rows.length); r++) {
      const normRow = (rows[r] || []).map(c => trLowerClean(String(c || "")).trim());
      const mIdx = normRow.findIndex(c => c.includes("mevzu") || c.includes("konu"));
      const hIdx = normRow.findIndex(c => c.includes("hoca") || c.includes("hatip") || c.includes("konusmaci"));
      if (mIdx !== -1) {
        headerIdx = r;
        colMevzu = mIdx;
        if (hIdx !== -1) colHoca = hIdx;
        const tIdx = normRow.findIndex(c => c.includes("tarih") || c.includes("baslangic"));
        const aIdx = normRow.findIndex(c => c === "ay" || c.includes("ay "));
        const nIdx = normRow.findIndex(c => c === "no" || c.includes("hafta"));
        if (nIdx !== -1) colNo = nIdx;
        if (aIdx !== -1) colAy = aIdx;
        if (tIdx !== -1) {
          colStart = tIdx;
          colEnd = (mIdx > tIdx + 1) ? (tIdx + 1) : tIdx;
        }
        break;
      }
    }

    const parsed = [];
    const startRow = headerIdx !== -1 ? headerIdx + 1 : 0;
    for (let r = startRow; r < rows.length; r++) {
      const row = rows[r] || [];
      const mevzuRaw = String(row[colMevzu] || "").replace(/i\u0307/g, "i").trim().replace(/\s+/g, " ");
      if (!mevzuRaw || trLowerClean(mevzuRaw) === "mevzu") continue;

      let sISO = parseExcelCellToISO(row[colStart]);
      let eISO = colEnd !== colStart ? parseExcelCellToISO(row[colEnd]) : "";

      if (!sISO && typeof row[colStart] === "string" && row[colStart].includes("-")) {
        const parts = row[colStart].split(/\s*-\s*/);
        sISO = parseExcelCellToISO(parts[0]);
        eISO = parseExcelCellToISO(parts[1] || "");
      }
      if (!sISO) continue;
      if (!eISO) eISO = addDaysToISO(sISO, 6);

      const wNo = parseInt(row[colNo], 10) || (parsed.length + 1);
      const ayLbl = colAy >= 0 ? String(row[colAy] || "").trim() : "";
      const hocaRaw = String(row[colHoca] || "").replace(/i\u0307/g, "i").trim().replace(/\s+/g, " ");

      parsed.push(normalizeSohbetPlanRow({
        weekNo: wNo,
        monthLabel: ayLbl,
        startDate: sISO,
        endDate: eISO,
        mevzu: mevzuRaw,
        hoca: hocaRaw
      }, parsed.length));
    }

    if (!parsed.length) {
      throw new Error("Geçerli tarih ve mevzu satırı bulunamadı. Lütfen şablon formatını kontrol edin.");
    }

    applyIncomingManeviPlans(parsed);
    renderYoneticiManeviTab();
    renderHomeManeviCard();
    if ($("sohbetScheduleCollapse")) $("sohbetScheduleCollapse").open = true;
    setManeviAdminHint("sohbetExcelStatus", `✅ ${parsed.length} haftalık Manevi Sohbet programı başarıyla okundu! Şimdi '💾 Sohbet Takvimini Sunucuya Kaydet' butonuna basın.`, "ok");
    showToast(`📊 ${parsed.length} haftalık sohbet okundu`);
  } catch (err) {
    setManeviAdminHint("sohbetExcelStatus", "⚠️ Excel okuma hatası: " + (err.message || err), "err");
  }
}

async function exportCurrentSohbetScheduleExcel() {
  try {
    await ensureXlsxLibLoaded();
    const aoa = [
      ["JHENAİDAH FARUKİYE • YILLIK MANEVİ SOHBET MEVZULARI"],
      ["NO", "AY", "BAŞLANGIÇ TARİHİ", "BİTİŞ TARİHİ", "MEVZU", "Hoca İsmi"]
    ];
    maneviSohbetPlans.forEach((p, i) => {
      aoa.push([
        p.weekNo || (i + 1),
        p.monthLabel || "",
        p.startDate,
        p.endDate,
        p.mevzu,
        p.hoca
      ]);
    });
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [{ wch: 6 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 58 }, { wch: 24 }];
    window.XLSX.utils.book_append_sheet(wb, ws, "Sohbet Mevzulari");
    const fname = `Farukiye_Manevi_Sohbet_Takvimi_${getTodayISO()}.xlsx`;
    window.XLSX.writeFile(wb, fname);
    showToast("📥 Sohbet Excel takvimi indirildi");
  } catch (err) {
    showToast("⚠️ Excel indirilemedi: " + (err.message || err));
  }
}

function collectEditedSohbetRowsFromDom() {
  const wrap = $("sohbetPlansListWrap");
  if (!wrap) return maneviSohbetPlans;
  const rowEls = wrap.querySelectorAll(".sohbet-edit-row");
  if (!rowEls.length) return maneviSohbetPlans;
  const next = [];
  rowEls.forEach((el, idx) => {
    const orig = maneviSohbetPlans[idx] || {};
    const sDate = (el.querySelector(".sh-start-inp") && el.querySelector(".sh-start-inp").value) || orig.startDate || "";
    const eDate = (el.querySelector(".sh-end-inp") && el.querySelector(".sh-end-inp").value) || orig.endDate || sDate;
    const mevzu = (el.querySelector(".sh-mevzu-inp") && el.querySelector(".sh-mevzu-inp").value.trim()) || "";
    const hoca = (el.querySelector(".sh-hoca-inp") && el.querySelector(".sh-hoca-inp").value.trim()) || "";
    if (sDate && mevzu) {
      next.push(normalizeSohbetPlanRow({
        weekNo: idx + 1,
        monthLabel: orig.monthLabel || "",
        startDate: sDate,
        endDate: eDate || addDaysToISO(sDate, 6),
        mevzu,
        hoca
      }, idx));
    }
  });
  return next;
}

async function persistSohbetPlansToServer() {
  const cleaned = collectEditedSohbetRowsFromDom();
  if (!cleaned.length) {
    showToast("⚠️ Kaydedilecek en az 1 sohbet haftası olmalıdır.");
    return;
  }
  applyIncomingManeviPlans(cleaned);
  scheduleSaveBootSnapshot();
  renderYoneticiManeviTab();
  renderHomeManeviCard();

  if (!isSupabaseConfigured()) {
    showToast("✅ Sohbet takvimi yerelde kaydedildi");
    return;
  }

  const btn = $("saveSohbetPlansBtn");
  if (btn) btn.disabled = true;
  setManeviAdminHint("sohbetExcelStatus", `⏳ ${cleaned.length} haftalık sohbet takvimi sunucuya kaydediliyor...`, "info");
  inFlightWrites++;
  try {
    const dbRows = cleaned.map((p, i) => ({
      week_no: i + 1,
      month_label: p.monthLabel || "",
      start_date: p.startDate,
      end_date: p.endDate,
      mevzu: p.mevzu,
      hoca_name: p.hoca,
      updated_at: new Date().toISOString()
    }));
    try {
      const res = await sbRpc("save_manevi_sohbet_plans", { p_plans: dbRows }, 25000);
      if (!res || !res.ok) throw new Error((res && res.error) || "RPC yok");
    } catch (_) {
      await sbFetch("/manevi_sohbet_plans?week_no=gte.0", { method: "DELETE" }).catch(() => {});
      await sbFetch("/manevi_sohbet_plans?on_conflict=week_no", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(dbRows)
      });
    }
    setManeviAdminHint("sohbetExcelStatus", `✅ ${cleaned.length} haftalık Manevi Sohbet takvimi sunucuya kaydedildi! Tüm cihazlar ve otomatik Pazartesi/Çarşamba 09:00 bildirimleri güncellendi.`, "ok");
    playAllahRaziOlsun();
    showToast("✅ Sohbet takvimi sunucuya kaydedildi");
  } catch (err) {
    setManeviAdminHint("sohbetExcelStatus", "⚠️ Sunucuya kaydedilemedi (SQL patch ist36 çalıştırıldı mı?): " + (err.message || err), "err");
  } finally {
    inFlightWrites--;
    if (btn) btn.disabled = false;
  }
}

if ($("sohbetExcelInput")) {
  $("sohbetExcelInput").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) void handleSohbetExcelFileUpload(f);
  });
}
if ($("exportSohbetExcelBtn")) {
  $("exportSohbetExcelBtn").addEventListener("click", () => { void exportCurrentSohbetScheduleExcel(); });
}
if ($("addSohbetRowBtn")) {
  $("addSohbetRowBtn").addEventListener("click", () => {
    maneviSohbetPlans = collectEditedSohbetRowsFromDom();
    const last = maneviSohbetPlans[maneviSohbetPlans.length - 1];
    const nextStart = last ? addDaysToISO(last.endDate, 1) : getMondayISOForDate(getTodayISO());
    const nextEnd = addDaysToISO(nextStart, 6);
    maneviSohbetPlans.push({
      weekNo: maneviSohbetPlans.length + 1,
      monthLabel: "",
      startDate: nextStart,
      endDate: nextEnd,
      mevzu: "Yeni Sohbet Mevzusu",
      hoca: "İsrafil Bhuyya He"
    });
    renderSohbetScheduleEditorList();
    if ($("sohbetScheduleCollapse")) $("sohbetScheduleCollapse").open = true;
  });
}
if ($("sohbetPlansListWrap")) {
  $("sohbetPlansListWrap").addEventListener("click", (e) => {
    const delBtn = e.target.closest(".sh-del-btn");
    if (!delBtn) return;
    const rowEl = delBtn.closest(".sohbet-edit-row");
    if (!rowEl) return;
    maneviSohbetPlans = collectEditedSohbetRowsFromDom();
    const idx = Number(rowEl.getAttribute("data-sohbet-idx"));
    if (Number.isFinite(idx) && maneviSohbetPlans.length > 1) {
      maneviSohbetPlans.splice(idx, 1);
      maneviSohbetPlans.forEach((p, i) => { p.weekNo = i + 1; });
      renderSohbetScheduleEditorList();
    }
  });
}
if ($("saveSohbetPlansBtn")) {
  $("saveSohbetPlansBtn").addEventListener("click", () => { void persistSohbetPlansToServer(); });
}

setTimeout(() => { try { renderHomeManeviCard(); } catch (_) {} }, 0);


// ============================================================================
// BİLDİRİM SİSTEMİ (OPSİ 1 WEB PUSH + OPSİ 2 UYGULAMA İÇİ ÇAN) — v=ist29
// 0ms Kayıt Hızı • 3 Seviyeli Vermedi Uyarısı • Dünkü Gelişim Kıyası • Cmt 14:00 BDT
// ============================================================================
const DEFAULT_NOTIF_PREFS = {
  manevi: true,
  hafizlik: true,
  hazirlik: true,
  mufredat: true,
  hadis: true
};

let notifPrefs = loadNotifPrefs();
let _swRegCache = null;

function loadNotifPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.notifPrefs);
    if (!raw) return { ...DEFAULT_NOTIF_PREFS };
    const p = JSON.parse(raw);
    return {
      manevi: p.manevi !== false,
      hafizlik: p.hafizlik !== false,
      hazirlik: p.hazirlik !== false,
      mufredat: p.mufredat !== false,
      hadis: p.hadis !== false
    };
  } catch (_) {
    return { ...DEFAULT_NOTIF_PREFS };
  }
}

function saveNotifPrefsLocal() {
  try {
    localStorage.setItem(STORAGE_KEYS.notifPrefs, JSON.stringify(notifPrefs));
  } catch (_) {}
}

function getBangladeshNowInfo() {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
      weekday: "short"
    }).formatToParts(now);
    const map = {};
    parts.forEach(p => { map[p.type] = p.value; });
    const y = Number(map.year) || now.getFullYear();
    const m = Number(map.month) || (now.getMonth() + 1);
    const d = Number(map.day) || now.getDate();
    const hr = Number(map.hour) || 0;
    const wdMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dow = wdMap[map.weekday] !== undefined ? wdMap[map.weekday] : now.getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const nextMoDt = new Date(y, m, 1);
    const nextYm = `${nextMoDt.getFullYear()}-${String(nextMoDt.getMonth() + 1).padStart(2, "0")}`;
    return {
      iso: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      ym: `${y}-${String(m).padStart(2, "0")}`,
      nextYm,
      day: d,
      daysInMonth,
      hour: hr,
      dow
    };
  } catch (_) {
    const now = new Date();
    const bdt = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    const y = bdt.getUTCFullYear();
    const m = bdt.getUTCMonth() + 1;
    const d = bdt.getUTCDate();
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const nextMoDt = new Date(Date.UTC(y, m, 1));
    const nextYm = `${nextMoDt.getUTCFullYear()}-${String(nextMoDt.getUTCMonth() + 1).padStart(2, "0")}`;
    return {
      iso: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      ym: `${y}-${String(m).padStart(2, "0")}`,
      nextYm,
      day: d,
      daysInMonth,
      hour: bdt.getUTCHours(),
      dow: bdt.getUTCDay()
    };
  }
}

function classifyVermediAlert(vermediCount, verdiCount, activeTarget, sectionLabel = "Hafızlık") {
  const secTag = sectionLabel === "Hazırlık Ezber" ? "Hazırlık Ezber" : "Hafızlık";
  const noun = sectionLabel === "Hazırlık Ezber" ? "ezber" : "ders";

  if (vermediCount > 10) {
    return {
      severity: "high",
      levelBadge: "🚨 Yüksek Uyarı",
      title: `🚨 Yüksek Uyarı • ${secTag} (${vermediCount} Vermedi)`,
      body: `Bugün tüm ${secTag} yoklamaları tamamlandı. ${activeTarget} talebeden ${vermediCount} kişi ${noun} vermedi (${verdiCount} Verdi).`
    };
  }
  if (vermediCount >= 5) {
    return {
      severity: "medium",
      levelBadge: "⚠️ Orta Uyarı",
      title: `⚠️ Orta Uyarı • ${secTag} (${vermediCount} Vermedi)`,
      body: `Bugün tüm ${secTag} yoklamaları tamamlandı. ${activeTarget} talebeden ${vermediCount} kişi ${noun} vermedi (${verdiCount} Verdi).`
    };
  }
  if (vermediCount === 0) {
    return {
      severity: "low",
      levelBadge: "🌟 Elhamdülillah",
      title: `🌟 Elhamdülillah! ${secTag} Tam Kadro Verdi`,
      body: `Maşallah! Bugün tüm ${secTag} talebeleri (${verdiCount}/${activeTarget}) ${noun}ini eksiksiz verdi.`
    };
  }
  return {
    severity: "low",
    levelBadge: "🤲 Elhamdülillah",
    title: `🤲 Elhamdülillah • ${secTag} (${vermediCount} Vermedi)`,
    body: `Bugün tüm ${secTag} yoklamaları tamamlandı. ${activeTarget} talebeden sadece ${vermediCount} kişi ${noun} vermedi (${verdiCount} Verdi).`
  };
}

function findPreviousActiveDateFor(section, targetISO) {
  for (let back = 1; back <= 14; back++) {
    const dt = shiftISOByDays(targetISO, -back);
    if (isHolidayISO(dt)) continue;
    if (section === "hafizlik") {
      const hasAny = students.some(st => _logByDateSid.has(`${dt}__${st.id}`));
      if (hasAny) return dt;
    } else {
      const hasAny = hazirlikStudents.some(hs => _hzEzberLogByDateSid.has(`${dt}__${hs.id}`));
      if (hasAny) return dt;
    }
  }
  return "";
}

function buildTrendText(curVermedi, prevSum, prevDateISO) {
  if (!prevSum || !prevDateISO || prevSum.eligible === 0) {
    return "ℹ️ Önceki gün kaydı bulunmadığı için kıyaslama yapılamadı.";
  }
  const prevV = prevSum.vermedi;
  const diff = curVermedi - prevV;
  const prevDayLbl = DAYS_TR[parseISO(prevDateISO).getDay()] || formatDDMM(prevDateISO);

  if (diff < 0) {
    return `📈 Önceki güne (${prevDayLbl}) göre gelişme: Vermeyen ${prevV}'den ${curVermedi}'e düştü (${diff} kişi).`;
  }
  if (diff > 0) {
    return `📉 Önceki güne (${prevDayLbl}) göre artış: Vermeyen ${prevV}'den ${curVermedi}'e çıktı (+${diff} kişi).`;
  }
  return `➖ Önceki günle (${prevDayLbl}) aynı: ${curVermedi} kişi vermedi.`;
}

function evaluateDailySectionNotification(section, dateStr) {
  const isHz = section === "hazirlik";
  const sum = isHz ? computeTodayHazirlikEzberSummary(dateStr) : computeTodayHafizlikSummary(dateStr);
  if (!sum || sum.eligible === 0 || sum.pending > 0) {
    return { complete: false, summary: sum };
  }

  const prevISO = findPreviousActiveDateFor(section, dateStr);
  const prevSum = prevISO
    ? (isHz ? computeTodayHazirlikEzberSummary(prevISO) : computeTodayHafizlikSummary(prevISO))
    : null;

  const alertInfo = classifyVermediAlert(
    sum.vermedi,
    sum.verdi,
    sum.activeTarget,
    isHz ? "Hazırlık Ezber" : "Hafızlık"
  );
  const trendText = buildTrendText(sum.vermedi, prevSum, prevISO);

  return {
    complete: true,
    id: `${isHz ? "hazirlik" : "hafizlik"}_daily_${dateStr}`,
    notifType: isHz ? "hazirlik_daily" : "hafizlik_daily",
    notifDate: dateStr,
    severity: alertInfo.severity,
    levelBadge: alertInfo.levelBadge,
    title: alertInfo.title,
    body: alertInfo.body,
    trendText,
    summary: sum,
    prevISO,
    prevSum
  };
}

function getSaturdayReminderAlerts() {
  const bdt = getBangladeshNowInfo();
  const alerts = [];
  if (bdt.dow !== 6 || bdt.hour < 14) return alerts;

  const satISO = bdt.iso;

  // 1) Cumartesi Müfredat Hatırlatması (sadece henüz girilmeyen ve izinli olmayan bölümler için)
  if (notifPrefs.mufredat) {
    const pendingGroups = MUFREDAT_GROUPS.filter(grp => {
      const plan = getPlanForGroupOnSaturday(grp, satISO);
      if (plan && plan.isHoliday) return false;
      return !Boolean(mufredatReports[`${grp}__${satISO}`]);
    });
    if (pendingGroups.length > 0) {
      alerts.push({
        id: `mufredat_sat_${satISO}`,
        severity: "info",
        title: "📋 Cumartesi Müfredat Hatırlatması (14:00)",
        body: `Bugün henüz müfredat raporu girilmeyen bölümler: ${pendingGroups.join(", ")}.`,
        trendText: "Daimi → Müfredat Takibi bölümünden hızlıca doldurabilirsiniz.",
        actionType: "goto_mufredat"
      });
    }
  }

  // 2) Cumartesi Haftalık Hadis Ezber Takibi Hatırlatması
  if (notifPrefs.hadis) {
    alerts.push({
      id: `hadis_sat_${satISO}`,
      severity: "info",
      title: "🕌 Cumartesi Haftalık Hadis Hatırlatması (14:00)",
      body: "Bu haftanın Hadis-i Şerif ezber takibini (kimler verdi / vermedi) doldurmayı unutmayın.",
      trendText: "Daimi → Haftalık Hadis sayfasından tabloyu güncelleyebilirsiniz.",
      actionType: "goto_hadis"
    });
  }

  return alerts;
}

function getLatestRelevantNotifStamp() {
  const stamps = [];
  const todayISO = getTodayISO();

  const hafEval = evaluateDailySectionNotification("hafizlik", todayISO);
  if (hafEval.complete && notifPrefs.hafizlik) stamps.push(hafEval.id);

  if (notifPrefs.hazirlik) {
    const hzEval = evaluateDailySectionNotification("hazirlik", todayISO);
    if (hzEval.complete) stamps.push(hzEval.id);
  }

  const satAlerts = getSaturdayReminderAlerts();
  satAlerts.forEach(a => stamps.push(a.id));

  if (notificationsLog.length > 0 && notificationsLog[0].id) {
    stamps.push(notificationsLog[0].id);
  }
  return stamps.join("|");
}

function updateHomeNotifBadge() {
  const dot = $("homeNotifDot");
  if (!dot) return;
  const stamp = getLatestRelevantNotifStamp();
  if (!stamp) {
    dot.classList.add("hidden");
    return;
  }
  let lastSeen = "";
  try { lastSeen = localStorage.getItem(STORAGE_KEYS.notifLastSeen) || ""; } catch (_) {}
  dot.classList.toggle("hidden", lastSeen === stamp);
}

function markNotificationsSeen() {
  const stamp = getLatestRelevantNotifStamp();
  try {
    if (stamp) localStorage.setItem(STORAGE_KEYS.notifLastSeen, stamp);
  } catch (_) {}
  const dot = $("homeNotifDot");
  if (dot) dot.classList.add("hidden");
}

async function maybeTriggerDailyCompletionNotification(section, dateStr) {
  try {
    // Önceki ay sınırında (ör. ayın 1'i) önceki gün kıyası için geçen ayı sessizce yükle
    const prevCheckDay = shiftISOByDays(dateStr, -3);
    const prevYm = prevCheckDay.slice(0, 7);
    if (prevYm !== dateStr.slice(0, 7)) {
      if (section === "hafizlik" && !loadedMonthsSet.has(prevYm)) {
        await ensureMonthLogsLoaded(prevYm, false).catch(() => {});
      } else if (section === "hazirlik" && !loadedHzEzberMonthsSet.has(prevYm)) {
        await ensureHazirlikEzberMonthLoaded(prevYm, false).catch(() => {});
      }
    }

    const ev = evaluateDailySectionNotification(section, dateStr);
    if (!ev.complete) return;

    // Aynı gün için zaten sunucu kaydı varsa tekrar gönderme
    if (notificationsLog.some(n => n.id === ev.id)) {
      updateHomeNotifBadge();
      return;
    }

    let inserted = false;
    if (isSupabaseConfigured()) {
      try {
        const res = await sbRpc("record_daily_notification", {
          p_id: ev.id,
          p_type: ev.notifType,
          p_date: ev.notifDate,
          p_severity: ev.severity,
          p_title: ev.title,
          p_body: ev.body,
          p_trend: ev.trendText,
          p_meta: {
            verdi: ev.summary.verdi,
            vermedi: ev.summary.vermedi,
            activeTarget: ev.summary.activeTarget,
            prevVermedi: ev.prevSum ? ev.prevSum.vermedi : null,
            prevDate: ev.prevISO || ""
          }
        });
        inserted = Boolean(res && res.ok && res.inserted);
      } catch (_) {
        // RPC henüz kurulmadıysa REST fallback (ignore-duplicates)
        try {
          await sbFetch("/notifications_log?on_conflict=id", {
            method: "POST",
            headers: { Prefer: "resolution=ignore-duplicates" },
            body: JSON.stringify([{
              id: ev.id,
              notif_type: ev.notifType,
              notif_date: ev.notifDate,
              severity: ev.severity,
              title: ev.title,
              body: ev.body,
              trend_text: ev.trendText,
              meta: {
                verdi: ev.summary.verdi,
                vermedi: ev.summary.vermedi,
                activeTarget: ev.summary.activeTarget
              }
            }])
          });
          inserted = true;
        } catch (__) {}
      }
    } else {
      inserted = true;
    }

    // Yerel listeye ekle & çan noktasını yak
    notificationsLog = [
      {
        id: ev.id,
        notifType: ev.notifType,
        notifDate: ev.notifDate,
        severity: ev.severity,
        title: ev.title,
        body: ev.body,
        trendText: ev.trendText,
        meta: { verdi: ev.summary.verdi, vermedi: ev.summary.vermedi, activeTarget: ev.summary.activeTarget },
        createdAt: new Date().toISOString()
      },
      ...notificationsLog.filter(n => n.id !== ev.id)
    ].slice(0, 25);
    scheduleSaveBootSnapshot();
    updateHomeNotifBadge();

    if (inserted) {
      showToast(`🔔 ${ev.title}`);
      // Web Push (Opsi 1): VAPID + Edge Function yapılandırılmışsa arka planda tüm abonelere gönder
      if (isSupabaseConfigured() && VAPID_PUBLIC_KEY && PUSH_FUNCTION_URL) {
        fetch(PUSH_FUNCTION_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify({ action: "dispatch_daily", notifId: ev.id })
        }).catch(() => {});
      }
    }
  } catch (_) {}
}

// --- WEB PUSH (SERVICE WORKER + VAPID) ---
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

function isIosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandalonePwa() {
  return window.matchMedia("(display-mode: standalone)").matches || Boolean(window.navigator.standalone);
}

async function ensurePushServiceWorker(forceUpdate = false) {
  if (!("serviceWorker" in navigator)) return null;
  if (_swRegCache && !forceUpdate) return _swRegCache;
  try {
    const reg = await navigator.serviceWorker.register("sw.js?v=ist73", { updateViaCache: "none" });
    _swRegCache = reg;
    try { await reg.update(); } catch (_) {}
    if (reg.waiting) {
      try { reg.waiting.postMessage({ type: "SKIP_WAITING" }); } catch (_) {}
    }
    await navigator.serviceWorker.ready;
    return _swRegCache;
  } catch (_) {
    return null;
  }
}

async function getCurrentPushSubscription() {
  const reg = await ensurePushServiceWorker();
  if (!reg || !reg.pushManager) return null;
  try {
    return await reg.pushManager.getSubscription();
  } catch (_) {
    return null;
  }
}

function getDeviceLabelShort() {
  const ua = navigator.userAgent || "";
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  if (/Android/i.test(ua)) return "Android";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Mac/i.test(ua)) return "Mac";
  return "Cihaz";
}

function setPushInlineStatus(msg, tone = "warn") {
  const hint = $("pushHintLine");
  if (!hint) return;
  hint.classList.remove("hidden", "is-ok", "is-err", "is-info");
  if (!msg) {
    hint.classList.add("hidden");
    hint.textContent = "";
    return;
  }
  if (tone === "ok") hint.classList.add("is-ok");
  else if (tone === "err") hint.classList.add("is-err");
  else if (tone === "info") hint.classList.add("is-info");
  hint.textContent = msg;
}

async function syncPushSubscriptionToServer(sub, throwOnFail = false) {
  if (!sub || !isSupabaseConfigured()) return false;
  const subJson = typeof sub.toJSON === "function" ? sub.toJSON() : {};
  const endpoint = sub.endpoint || subJson.endpoint || "";
  const p256dh = (subJson.keys && subJson.keys.p256dh) || "";
  const auth = (subJson.keys && subJson.keys.auth) || "";
  if (!endpoint) return false;

  try {
    const res = await sbRpc("upsert_push_subscription", {
      p_endpoint: endpoint,
      p_p256dh: p256dh,
      p_auth: auth,
      p_device_label: getDeviceLabelShort(),
      p_topics: notifPrefs
    });
    if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
    return true;
  } catch (rpcErr) {
    if (!p256dh || !auth) {
      if (throwOnFail) throw rpcErr;
      return false;
    }
    try {
      await sbFetch("/push_subscriptions?on_conflict=endpoint", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([{
          endpoint,
          p256dh,
          auth,
          device_label: getDeviceLabelShort(),
          topic_manevi: notifPrefs.manevi !== false,
          topic_hafizlik: notifPrefs.hafizlik !== false,
          topic_hazirlik: notifPrefs.hazirlik !== false,
          topic_mufredat: notifPrefs.mufredat !== false,
          topic_hadis: notifPrefs.hadis !== false,
          updated_at: new Date().toISOString()
        }])
      });
      return true;
    } catch (restErr) {
      if (throwOnFail) throw new Error(`push_subscriptions kaydedilemedi (SQL patch çalıştırıldı mı?): ${restErr.message || restErr}`);
      return false;
    }
  }
}

async function updatePushUiState() {
  const pill = $("pushStatusPill");
  const toggleBtn = $("togglePushBtn");
  const testBtn = $("testPushBtn");
  const hint = $("pushHintLine");
  if (!pill || !toggleBtn) return;

  if ($("topicManeviChk")) $("topicManeviChk").checked = notifPrefs.manevi !== false;
  if ($("topicHafizlikChk")) $("topicHafizlikChk").checked = notifPrefs.hafizlik !== false;
  if ($("topicHazirlikChk")) $("topicHazirlikChk").checked = notifPrefs.hazirlik !== false;
  if ($("topicMufredatChk")) $("topicMufredatChk").checked = notifPrefs.mufredat !== false;
  if ($("topicHadisChk")) $("topicHadisChk").checked = notifPrefs.hadis !== false;

  pill.classList.remove("is-on", "is-warn");
  if (hint) { hint.classList.add("hidden"); hint.textContent = ""; }
  if (testBtn) testBtn.classList.add("hidden");

  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    if (isIosDevice() && !isStandalonePwa()) {
      pill.textContent = "📱 Ana Ekran Gerekli";
      pill.classList.add("is-warn");
      toggleBtn.textContent = "ℹ️ Nasıl Açılır?";
      if (hint) {
        hint.classList.remove("hidden");
        hint.textContent = "🍏 iPhone/iPad'de kilit ekranı bildirimleri için önce Safari'den Paylaş → Ana Ekrana Ekle yapıp uygulamayı ana ekrandan açmalısınız.";
      }
      return;
    }
    pill.textContent = "ℹ️ Sadece Uygulama İçi";
    toggleBtn.disabled = true;
    toggleBtn.textContent = "Push Desteklenmiyor";
    return;
  }

  toggleBtn.disabled = false;
  if (!VAPID_PUBLIC_KEY) {
    pill.textContent = "⚙️ Uygulama İçi Aktif";
    pill.classList.add("is-warn");
    toggleBtn.textContent = "🔔 Push Kurulumu";
    if (hint) {
      hint.classList.remove("hidden");
      hint.textContent = "ℹ️ Uygulama içi bildirimler aktif. Kilit ekranı (Web Push) için app.js içindeki VAPID_PUBLIC_KEY değerini doldurun (PANDUAN_PASANG_PUSH_NOTIFIKASI.md).";
    }
    return;
  }

  const sub = await getCurrentPushSubscription();
  if (sub && Notification.permission === "granted") {
    pill.textContent = "🔔 Push Aktif";
    pill.classList.add("is-on");
    toggleBtn.textContent = "🔕 Bildirimleri Kapat";
    if (testBtn) testBtn.classList.remove("hidden");
  } else if (Notification.permission === "denied") {
    pill.textContent = "🚫 İzin Engelli";
    pill.classList.add("is-warn");
    toggleBtn.textContent = "İzin Gerekli";
    if (hint) {
      hint.classList.remove("hidden");
      hint.textContent = "⚠️ Tarayıcı bildirim izni engellenmiş. Telefon Ayarları → Bildirimler bölümünden bu siteye izin verin.";
    }
  } else {
    pill.textContent = "🔕 Kapalı";
    toggleBtn.textContent = "🔔 Bildirimleri Aç";
  }
}

function buildDailySummaryWhatsAppMsg(ev) {
  const lines = [
    `*Jhenaidah Farukiye*`,
    `${ev.title}`,
    `📅 ${formatTurkishDate(ev.notifDate)}`,
    ``,
    ev.body,
    ev.trendText
  ];
  return lines.join("\n");
}

function renderNotifSheetContent() {
  const todayISO = getTodayISO();
  const liveBox = $("notifLiveCardsBox");
  const histBox = $("notifHistoryList");

  if (liveBox) {
    const cards = [];

    // 1) Bugünkü Hafızlık canlı durumu
    const hafEval = evaluateDailySectionNotification("hafizlik", todayISO);
    if (hafEval.complete) {
      cards.push(`
        <div class="notif-alert-card sev-${hafEval.severity}">
          <div class="notif-alert-head">
            <span class="notif-alert-title">${escHtml(hafEval.title)}</span>
            <span class="juz-tur-pill">${escHtml(hafEval.levelBadge)}</span>
          </div>
          <div class="notif-alert-body">${escHtml(hafEval.body)}</div>
          <div class="notif-trend-pill">${escHtml(hafEval.trendText)}</div>
          <div class="notif-alert-actions">
            <button type="button" class="btn btn-wa btn-sm" data-wa-daily-notif="hafizlik">📲 Özeti WhatsApp'a Gönder</button>
          </div>
        </div>`);
    } else if (hafEval.summary && hafEval.summary.eligible > 0) {
      cards.push(`
        <div class="notif-alert-card sev-info">
          <div class="notif-alert-head">
            <span class="notif-alert-title">⏳ Bugünkü Hafızlık Yoklaması Devam Ediyor</span>
            <span class="juz-tur-pill">${hafEval.summary.eligible - hafEval.summary.pending}/${hafEval.summary.eligible} Girildi</span>
          </div>
          <div class="notif-alert-body">Tüm gruplar girişini tamamladığında (${hafEval.summary.pending} talebe kaldı) günlük uyarı seviyesi ve dünkü gelişim kıyası otomatik hazırlanacaktır.</div>
        </div>`);
    }

    // 2) İsteğe bağlı: Bugünkü Hazırlık Ezber canlı durumu
    if (notifPrefs.hazirlik) {
      const hzEval = evaluateDailySectionNotification("hazirlik", todayISO);
      if (hzEval.complete) {
        cards.push(`
          <div class="notif-alert-card sev-${hzEval.severity}">
            <div class="notif-alert-head">
              <span class="notif-alert-title">${escHtml(hzEval.title)}</span>
              <span class="juz-tur-pill">${escHtml(hzEval.levelBadge)}</span>
            </div>
            <div class="notif-alert-body">${escHtml(hzEval.body)}</div>
            <div class="notif-trend-pill">${escHtml(hzEval.trendText)}</div>
            <div class="notif-alert-actions">
              <button type="button" class="btn btn-wa btn-sm" data-wa-daily-notif="hazirlik">📲 Hazırlık Özetini WA'ya Gönder</button>
            </div>
          </div>`);
      }
    }

    // 3) Cumartesi 14:00 BDT Hatırlatmaları (Müfredat & Hadis)
    const satAlerts = getSaturdayReminderAlerts();
    satAlerts.forEach(sa => {
      const btnLbl = sa.actionType === "goto_mufredat"
        ? "📋 Müfredat Takibine Git →"
        : ("🕌 Haftalık Hadis'e Git →");
      cards.push(`
        <div class="notif-alert-card sev-info">
          <div class="notif-alert-head">
            <span class="notif-alert-title">${escHtml(sa.title)}</span>
            <span class="juz-tur-pill">Cumartesi 14:00</span>
          </div>
          <div class="notif-alert-body">${escHtml(sa.body)}</div>
          <div class="notif-trend-pill">${escHtml(sa.trendText)}</div>
          <div class="notif-alert-actions">
            <button type="button" class="st-btn" style="min-height:36px; padding:5px 11px; font-size:0.76rem;" data-notif-jump="${sa.actionType}">${btnLbl}</button>
          </div>
        </div>`);
    });

    liveBox.innerHTML = cards.join("");
  }

  if (histBox) {
    if (!notificationsLog.length) {
      histBox.innerHTML = `<div class="field-lbl" style="margin:0;">Henüz kaydedilmiş bildirim geçmişi yok. Tüm Hafızlık grupları bugünkü dersi kaydettiğinde burada otomatik görünecektir.</div>`;
    } else {
      histBox.innerHTML = notificationsLog.slice(0, 12).map(n => {
        const sevCls = ["high", "medium", "low"].includes(n.severity) ? ` sev-${n.severity}` : "";
        return `<div class="notif-hist-item${sevCls}">
          <div class="notif-hist-top">
            <span>${escHtml(n.title)}</span>
            <span class="notif-hist-date">${escHtml(formatDDMMYYYY(n.notifDate))}</span>
          </div>
          <div class="notif-hist-body">${escHtml(n.body)}</div>
          ${n.trendText ? `<div class="notif-hist-trend">${escHtml(n.trendText)}</div>` : ""}
        </div>`;
      }).join("");
    }
  }
}

async function openNotifSheet() {
  const sheet = $("notifSheetOverlay");
  if (!sheet) return;
  sheet.classList.remove("hidden");
  sheet.setAttribute("aria-hidden", "false");
  markNotificationsSeen();
  renderNotifSheetContent();
  void updatePushUiState();

  // Arka planda Müfredat/Hadis ve son bildirim listesini tazele (Cumartesi kontrolü için)
  if (isSupabaseConfigured()) {
    Promise.all([
      sbFetch("/notifications_log?notif_type=neq.weekly_miss_marker&select=id,notif_type,notif_date,severity,title,body,trend_text,meta,created_at&order=created_at.desc&limit=25").catch(() => null),
      loadMufredatDataFromServer(false).catch(() => {})
    ]).then(([rows]) => {
      if (Array.isArray(rows)) {
        notificationsLog = rows.map(n => ({
          id: String(n.id || "").trim(),
          notifType: String(n.notif_type || "info").trim(),
          notifDate: String(n.notif_date || "").slice(0, 10),
          severity: String(n.severity || "info").trim(),
          title: String(n.title || "").trim(),
          body: String(n.body || "").trim(),
          trendText: String(n.trend_text || "").trim(),
          meta: (n.meta && typeof n.meta === "object") ? n.meta : {},
          createdAt: String(n.created_at || "")
        })).filter(n => n.id && n.title && n.notifType !== "weekly_miss_marker");
      }
      if (!sheet.classList.contains("hidden")) {
        renderNotifSheetContent();
        markNotificationsSeen();
      }
    }).catch(() => {});
  }
}

function closeNotifSheet() {
  const sheet = $("notifSheetOverlay");
  if (!sheet) return;
  sheet.classList.add("hidden");
  sheet.setAttribute("aria-hidden", "true");
}

if ($("openNotifBtn")) $("openNotifBtn").addEventListener("click", openNotifSheet);
if ($("closeNotifBtn")) $("closeNotifBtn").addEventListener("click", closeNotifSheet);
if ($("notifSheetOverlay")) {
  $("notifSheetOverlay").addEventListener("click", (e) => {
    if (e.target === $("notifSheetOverlay")) closeNotifSheet();
  });
}

if ($("refreshNotifBtn")) {
  $("refreshNotifBtn").addEventListener("click", async () => {
    if (!isSupabaseConfigured()) return;
    const rows = await sbFetch("/notifications_log?notif_type=neq.weekly_miss_marker&select=id,notif_type,notif_date,severity,title,body,trend_text,meta,created_at&order=created_at.desc&limit=25").catch(() => null);
    if (Array.isArray(rows)) {
      notificationsLog = rows.map(n => ({
        id: String(n.id || "").trim(),
        notifType: String(n.notif_type || "info").trim(),
        notifDate: String(n.notif_date || "").slice(0, 10),
        severity: String(n.severity || "info").trim(),
        title: String(n.title || "").trim(),
        body: String(n.body || "").trim(),
        trendText: String(n.trend_text || "").trim(),
        meta: (n.meta && typeof n.meta === "object") ? n.meta : {},
        createdAt: String(n.created_at || "")
      })).filter(n => n.id && n.title && n.notifType !== "weekly_miss_marker");
      renderNotifSheetContent();
      showToast("🔄 Bildirimler güncellendi");
    }
  });
}

// Topic preference switches
[
  ["topicManeviChk", "manevi"],
  ["topicHafizlikChk", "hafizlik"],
  ["topicHazirlikChk", "hazirlik"],
  ["topicMufredatChk", "mufredat"],
  ["topicHadisChk", "hadis"]
].forEach(([elId, key]) => {
  const el = $(elId);
  if (!el) return;
  el.addEventListener("change", async () => {
    notifPrefs[key] = Boolean(el.checked);
    saveNotifPrefsLocal();
    renderNotifSheetContent();
    updateHomeNotifBadge();
    const sub = await getCurrentPushSubscription();
    if (sub) {
      await syncPushSubscriptionToServer(sub);
      showToast("✅ Bildirim tercihleri güncellendi");
    }
  });
});

// Enable / Disable Web Push button
if ($("togglePushBtn")) {
  $("togglePushBtn").addEventListener("click", async () => {
    if (isIosDevice() && !isStandalonePwa()) {
      setPushInlineStatus("🍏 Önce Safari → Paylaş → Ana Ekrana Ekle yapıp uygulamayı ana ekrandan açın.", "warn");
      showToast("🍏 Önce Safari → Paylaş → Ana Ekrana Ekle yapın!");
      return;
    }
    if (!VAPID_PUBLIC_KEY) {
      setPushInlineStatus("⚙️ Kilit ekranı push için app.js içindeki VAPID_PUBLIC_KEY doldurulmalıdır.", "warn");
      showToast("⚙️ app.js'de VAPID_PUBLIC_KEY boş.");
      return;
    }
    const btn = $("togglePushBtn");
    btn.disabled = true;
    setPushInlineStatus("⏳ Bildirim ayarı güncelleniyor...", "info");
    try {
      const existing = await getCurrentPushSubscription();
      if (existing) {
        const ep = existing.endpoint;
        await existing.unsubscribe().catch(() => {});
        if (ep && isSupabaseConfigured()) {
          await sbFetch(`/push_subscriptions?endpoint=eq.${encodeURIComponent(ep)}`, { method: "DELETE" }).catch(() => {});
        }
        await updatePushUiState();
        setPushInlineStatus("🔕 Bu cihazda bildirimler kapatıldı.", "info");
        _manualPushOptOutThisSession = true;
        showToast("🔕 Bu cihazda bildirimler kapatıldı");
      } else {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          await updatePushUiState();
          setPushInlineStatus("⚠️ Bildirim izni verilmedi. Tarayıcı/Telefon ayarlarından izin verin.", "err");
          showToast("⚠️ Bildirim izni verilmedi.");
          return;
        }
        const reg = await ensurePushServiceWorker();
        if (!reg || !reg.pushManager) throw new Error("Service Worker başlatılamadı (sw.js yüklü mü?).");
        const sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
        await syncPushSubscriptionToServer(sub, true);
        await updatePushUiState();
        setPushInlineStatus("✅ Bildirimler açıldı ve sunucuya kaydedildi! Şimdi 🧪 Test butonuna basabilirsiniz.", "ok");
        showToast("🔔 Bildirimler başarıyla açıldı!");
      }
    } catch (err) {
      setPushInlineStatus("⚠️ Bildirim hatası: " + (err.message || err), "err");
      showToast("⚠️ Bildirim hatası: " + (err.message || err));
    } finally {
      btn.disabled = false;
    }
  });
}

// Test Web Push on this device only (self-healing DB sync + explicit inline diagnostics)
if ($("testPushBtn")) {
  $("testPushBtn").addEventListener("click", async () => {
    const btn = $("testPushBtn");
    btn.disabled = true;
    setPushInlineStatus("⏳ Test bildirimi sunucudan gönderiliyor...", "info");
    try {
      const sub = await getCurrentPushSubscription();
      if (!sub || !PUSH_FUNCTION_URL) {
        throw new Error("Aktif push aboneliği yok. Önce 'Bildirimleri Aç' yapın.");
      }
      // Aboneliğin veritabanında güncel olduğundan emin ol
      await syncPushSubscriptionToServer(sub, true);

      const res = await fetch(PUSH_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ action: "test_single", endpoint: sub.endpoint })
      });
      const rawTxt = await res.text().catch(() => "");
      let json = {};
      try { json = rawTxt ? JSON.parse(rawTxt) : {}; } catch (_) {}

      if (!res.ok || !json.ok) {
        const detail = json.error || json.message || rawTxt.slice(0, 160) || `HTTP ${res.status}`;
        throw new Error(detail);
      }
      if (Number(json.sent || 0) <= 0) {
        const errDetail = (Array.isArray(json.errors) && json.errors[0]) || "Sunucu bildirimi iletemedi (sent=0).";
        throw new Error(errDetail);
      }
      const stCode = (Array.isArray(json.statuses) && json.statuses[0]) ? ` (HTTP ${json.statuses[0]})` : "";
      setPushInlineStatus(`✅ Push sunucuya iletildi${stCode}! Ekranda görünmüyorsa telefonun Bildirim / Rahatsız Etme ayarını kontrol edin.`, "ok");
      showToast("✅ Test bildirimi gönderildi!");
    } catch (err) {
      setPushInlineStatus("⚠️ Test hatası: " + (err.message || err), "err");
      showToast("⚠️ Test hatası: " + (err.message || err));
    } finally {
      btn.disabled = false;
    }
  });
}

// Delegate clicks inside live cards (WhatsApp share & quick navigation to Müfredat / Hadis)
if ($("notifLiveCardsBox")) {
  $("notifLiveCardsBox").addEventListener("click", async (e) => {
    const waBtn = e.target.closest("[data-wa-daily-notif]");
    if (waBtn) {
      const sec = waBtn.getAttribute("data-wa-daily-notif") || "hafizlik";
      const ev = evaluateDailySectionNotification(sec, getTodayISO());
      if (ev.complete) openWhatsAppWithMessage(buildDailySummaryWhatsAppMsg(ev), "");
      return;
    }
    const jumpBtn = e.target.closest("[data-notif-jump]");
    if (jumpBtn) {
      const act = jumpBtn.getAttribute("data-notif-jump");
      closeNotifSheet();
      if (act === "goto_mufredat") {
        await openDaimiSection("mufredat");
      } else if (act === "goto_hadis") {
        await openDaimiSection("hadis");
      } else if (act === "goto_yonetici_manevi") {
        activeYoneticiTab = "manevi";
        if (yoneticiUnlocked) {
          populateYoneticiPanelFields();
          navigateTo(pageYoneticiPanel);
        } else {
          resetYoneticiPinEntry(true);
          navigateTo(pageYoneticiAuth);
        }
      }
    }
  });
}

// Escape key closes Notif Sheet too
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if ($("notifSheetOverlay") && !$("notifSheetOverlay").classList.contains("hidden")) closeNotifSheet();
    if ($("maneviDetailSheetOverlay") && !$("maneviDetailSheetOverlay").classList.contains("hidden")) closeManeviDetailSheet();
  }
});

// Silent non-blocking Service Worker registration & auto-topic sync on load (0ms startup impact)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    setTimeout(async () => {
      try {
        await ensurePushServiceWorker();
        if (VAPID_PUBLIC_KEY && isSupabaseConfigured() && "Notification" in window && Notification.permission === "granted") {
          const existingSub = await getCurrentPushSubscription();
          if (existingSub) await syncPushSubscriptionToServer(existingSub, false);
        }
      } catch (_) {}
    }, 1200);
  });
}



// ============================================================================
// ANA EKRAN ZORUNLU BİLDİRİM KAPISI (v=ist31 — Yalnızca Standalone PWA Modu)
// 1) Sadece Ana Ekrandan (PWA) açıldığında çalışır; normal tarayıcıda görünmez.
// 2) İzin zaten 'granted' ise sessizce arka planda aboneliği yeniler (0ms gecikme).
// 3) İzin henüz verilmemişse 'Daha Sonra' butonu olmadan tek dokunuşla açtırır.
// 4) İzin 'denied' ise engeli kaldırma rehberi + kilitlenmeyi önleyen güvenli devam butonu sunar.
// ============================================================================
let _manualPushOptOutThisSession = false;
let _deniedBypassThisSession = false;
let _mandatoryPushCheckBusy = false;

function setMandatoryPushStatus(msg, tone = "info") {
  const el = $("mpStatusLine");
  if (!el) return;
  el.classList.remove("hidden", "is-ok", "is-err", "is-info");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  if (tone === "ok") el.classList.add("is-ok");
  else if (tone === "err") el.classList.add("is-err");
  else if (tone === "info") el.classList.add("is-info");
  el.textContent = msg;
}

function closeMandatoryPushOverlay() {
  const ov = $("mandatoryPushOverlay");
  if (!ov) return;
  ov.classList.add("hidden");
  ov.setAttribute("aria-hidden", "true");
  setMandatoryPushStatus("");
}

function showMandatoryPushOverlay(isDeniedMode = false) {
  const ov = $("mandatoryPushOverlay");
  if (!ov) return;
  const defBox = $("mpDefaultActions");
  const denBox = $("mpDeniedBox");
  const denGuide = $("mpDeniedGuide");
  const titleEl = $("mpTitle");
  const descEl = $("mpDesc");

  if (isDeniedMode) {
    if (titleEl) titleEl.textContent = "Bildirim İzni Engellenmiş";
    if (descEl) descEl.textContent = "Bu cihazda bildirim izni kapatıldığı için günlük özetler ve Cumartesi hatırlatmaları ulaşamıyor.";
    if (defBox) defBox.classList.add("hidden");
    if (denBox) denBox.classList.remove("hidden");
    if (denGuide) {
      denGuide.innerHTML = isIosDevice()
        ? "<strong>🍏 iPhone / iPad için:</strong><br/>Ayarlar → Bildirimler → <strong>Jhenaidah Farukiye</strong> → <strong>Bildirimlere İzin Ver</strong> seçeneğini açın, ardından aşağıdan <em>Tekrar Kontrol Et</em>'e dokunun."
        : "<strong>🤖 Android için:</strong><br/>Telefon Ayarları → Uygulamalar → <strong>Chrome / Farukiye</strong> → Bildirimler → <strong>İzin Ver</strong> seçeneğini açın, ardından <em>Tekrar Kontrol Et</em>'e dokunun.";
    }
  } else {
    if (titleEl) titleEl.textContent = "Bildirimleri Etkinleştirin";
    if (descEl) descEl.textContent = "Günlük Hafızlık özetleri, dünkü gelişim kıyası ve Cumartesi 14:00 hatırlatmalarının telefonunuza anında ulaşması için bildirimleri açın.";
    if (defBox) defBox.classList.remove("hidden");
    if (denBox) denBox.classList.add("hidden");
  }

  setMandatoryPushStatus("");
  ov.classList.remove("hidden");
  ov.setAttribute("aria-hidden", "false");
}

async function subscribeAndSyncCurrentDevice() {
  const reg = await ensurePushServiceWorker();
  if (!reg || !reg.pushManager) {
    throw new Error("Service Worker başlatılamadı (sw.js yüklü mü?).");
  }
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
  }
  notifPrefs = { ...DEFAULT_NOTIF_PREFS, ...notifPrefs };
  saveNotifPrefsLocal();
  await syncPushSubscriptionToServer(sub, true);
  return sub;
}

async function checkMandatoryPwaPushPrompt() {
  if (_mandatoryPushCheckBusy) return;
  if (_manualPushOptOutThisSession) return;
  // Sadece Ana Ekran (Standalone PWA) modunda & uygulama kilidi açılmışken çalışır!
  if (!isStandalonePwa()) return;
  if (appScreen && appScreen.classList.contains("hidden")) return;
  if (!VAPID_PUBLIC_KEY || !isSupabaseConfigured()) return;
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return;

  _mandatoryPushCheckBusy = true;
  try {
    const perm = Notification.permission;

    // 1) İzin zaten verilmişse (granted): sıfır kesintiyle sessizce aboneliği doğrula / yenile!
    if (perm === "granted") {
      closeMandatoryPushOverlay();
      try {
        await subscribeAndSyncCurrentDevice();
        void updatePushUiState();
      } catch (_) {}
      return;
    }

    // 2) İzin daha önce engellenmişse (denied): bu oturumda atlanmadıysa rehberi göster
    if (perm === "denied") {
      if (!_deniedBypassThisSession) {
        showMandatoryPushOverlay(true);
      }
      return;
    }

    // 3) İzin henüz sorulmamışsa (default): Zorunlu 1-dokunuş bildirim kapısını aç!
    showMandatoryPushOverlay(false);
  } finally {
    _mandatoryPushCheckBusy = false;
  }
}

if ($("mpEnableBtn")) {
  $("mpEnableBtn").addEventListener("click", async () => {
    const btn = $("mpEnableBtn");
    btn.disabled = true;
    setMandatoryPushStatus("⏳ Bildirim izni isteniyor ve sunucuya bağlanıyor...", "info");
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        await subscribeAndSyncCurrentDevice();
        await updatePushUiState();
        closeMandatoryPushOverlay();
        showToast("🔔 Bildirimler başarıyla aktif edildi!");
      } else if (perm === "denied") {
        showMandatoryPushOverlay(true);
        setMandatoryPushStatus("⚠️ Bildirim izni reddedildi. Yukarıdaki ayarlardan açabilirsiniz.", "err");
      } else {
        setMandatoryPushStatus("ℹ️ Devam etmek için lütfen 'İzin Ver' (Allow) seçeneğine dokunun.", "warn");
      }
    } catch (err) {
      setMandatoryPushStatus("⚠️ Bağlantı hatası: " + (err.message || err), "err");
    } finally {
      btn.disabled = false;
    }
  });
}

if ($("mpRetryBtn")) {
  $("mpRetryBtn").addEventListener("click", async () => {
    const btn = $("mpRetryBtn");
    btn.disabled = true;
    setMandatoryPushStatus("⏳ İzin durumu yeniden kontrol ediliyor...", "info");
    try {
      if (Notification.permission === "granted") {
        await subscribeAndSyncCurrentDevice();
        await updatePushUiState();
        closeMandatoryPushOverlay();
        showToast("🔔 Bildirimler aktif edildi!");
      } else if (Notification.permission === "default") {
        showMandatoryPushOverlay(false);
      } else {
        setMandatoryPushStatus("⚠️ İzin hâlâ kapalı görünüyor. Telefon Ayarlarından açıp uygulamayı yeniden başlatın.", "err");
      }
    } catch (err) {
      setMandatoryPushStatus("⚠️ Hata: " + (err.message || err), "err");
    } finally {
      btn.disabled = false;
    }
  });
}

if ($("mpDeniedContinueBtn")) {
  $("mpDeniedContinueBtn").addEventListener("click", () => {
    _deniedBypassThisSession = true;
    closeMandatoryPushOverlay();
  });
}


// ============================================================================
// KİŞİSEL MEVSİM TEMALARI ETKİLEŞİMİ (v=ist33 — %100 Cihaz Yerel, %0 Sunucu Yükü)
// ============================================================================
document.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-device-theme]");
  if (chip) {
    setLocalDeviceTheme(chip.getAttribute("data-device-theme") || "varsayilan");
    return;
  }
  if (e.target.closest("#sheetSeasonAnimBtn")) {
    setLocalDeviceAnim(localDeviceAnim === "acik" ? "sabit" : "acik");
  }
});

if ($("setDeviceAnimSelect")) {
  $("setDeviceAnimSelect").addEventListener("change", (e) => {
    setLocalDeviceAnim(e.target.value);
  });
}



// ============================================================================
// YENİ DÖNEM / EĞİTİM YILI GEÇİŞ SİHİRBAZI (v=ist35 — %100 Yerel Excel + Güvenli Reset)
// 1) Tek tıkla tam JSON arşivi indirme (tüm dönem kayıtları)
// 2) 2 sayfalık (Gruplar + Talebeler) mevcut liste veya boş Excel şablonu oluşturma
// 3) Akıllı Eşleştirme (Smart Merge): Mevcut talebelerin Cüz, Tur, Sayfa & Modu KİLİTLİ KORUNUR!
//    Excel'de bulunmayan eski talebeler varsayılan olarak "çıkarılacak" (checked) işaretlenir.
// 4) Tekil hızlı nakil / Hazırlık -> Hafızlık terfi aracı
// 5) Eski dönem günlük loglarını seçmeli temizleme (Push abonelikleri & PIN %100 korunur!)
// ============================================================================
let _donemPreviewState = null;

function setDonemHint(elId, msg, tone = "info") {
  const el = $(elId);
  if (!el) return;
  el.classList.remove("hidden", "is-ok", "is-err", "is-info");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  if (tone === "ok") el.classList.add("is-ok");
  else if (tone === "err") el.classList.add("is-err");
  else el.classList.add("is-info");
  el.textContent = msg;
}

function normMatchKey(str) {
  return String(str || "")
    .trim()
    .replace(/İ/g, "i").replace(/I/g, "i").replace(/ı/g, "i")
    .replace(/Ş/g, "s").replace(/ş/g, "s")
    .replace(/Ğ/g, "g").replace(/ğ/g, "g")
    .replace(/Ü/g, "u").replace(/ü/g, "u")
    .replace(/Ö/g, "o").replace(/ö/g, "o")
    .replace(/Ç/g, "c").replace(/ç/g, "c")
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function normPhoneDigits(str) {
  return String(str || "").replace(/\D+/g, "");
}

function triggerLocalFileDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    try { document.body.removeChild(a); } catch (_) {}
    URL.revokeObjectURL(url);
  }, 500);
}

// 1) TAM ARŞİV YEDEĞİ İNDİR (JSON)
async function downloadFullSemesterArchiveJson() {
  const btn = $("donemBackupJsonBtn");
  if (btn) btn.disabled = true;
  setDonemHint("donemStep1Status", "⏳ Sunucudan tüm dönem kayıtları arşive hazırlanıyor...", "info");
  try {
    const tables = [
      "app_settings", "groups", "students", "holidays",
      "attendance_logs", "exam_notes", "monthly_history",
      "hazirlik_students", "hazirlik_logs", "hazirlik_ezber_logs",
      "namaz_extra_students", "prayer_logs",
      "mufredat_plans", "mufredat_reports", "hadith_schedules",
      "manevi_sohbet_plans", "manevi_program_config", "tv_config", "notifications_log"
    ];
    const archive = {
      app: "Jhenaidah Farukiye",
      version: "ist27-ist35",
      exportedAt: new Date().toISOString(),
      exportDateBDT: getTodayISO(),
      tables: {}
    };

    if (isSupabaseConfigured()) {
      const results = await Promise.all(
        tables.map(t => sbFetch(`/${t}?select=*&limit=20000`).catch(() => null))
      );
      tables.forEach((t, i) => {
        archive.tables[t] = Array.isArray(results[i]) ? results[i] : [];
      });
      // Push aboneliklerinin gizli anahtarlarını dışa aktarma; sadece cihaz sayısı özeti kaydet
      const subsMeta = await sbFetch("/push_subscriptions?select=device_label,topic_hafizlik,topic_hazirlik,topic_mufredat,topic_hadis,updated_at").catch(() => []);
      archive.pushSubscribersCount = Array.isArray(subsMeta) ? subsMeta.length : 0;
    } else {
      archive.tables.groups = groups;
      archive.tables.students = students;
      archive.tables.hazirlik_students = hazirlikStudents;
      archive.tables.holidays = holidays;
    }

    const totalRows = Object.values(archive.tables).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
    const jsonBlob = new Blob([JSON.stringify(archive, null, 2)], { type: "application/json;charset=utf-8" });
    const fname = `Farukiye_Tam_Arsiv_${getTodayISO()}.json`;
    triggerLocalFileDownload(jsonBlob, fname);
    setDonemHint("donemStep1Status", `✅ Arşiv indirildi: ${fname} (${totalRows} kayıt güvenle yedeklendi)`, "ok");
    showToast("📦 Dönem arşivi indirildi");
  } catch (err) {
    setDonemHint("donemStep1Status", "⚠️ Arşiv indirilemedi: " + (err.message || err), "err");
  } finally {
    if (btn) btn.disabled = false;
  }
}

// 2) EXCEL ŞABLONU İNDİR (MEVCUT LİSTE veya BOŞ ŞABLON — 100% Yerel SheetJS)
async function exportYeniDonemExcel(mode = "current") {
  setDonemHint("donemStep1Status", "⏳ Excel dosyası tarayıcıda hazırlanıyor...", "info");
  try {
    await ensureXlsxLibLoaded();
    if (mode === "current" && isSupabaseConfigured() && !hazirlikStudents.length) {
      await loadHazirlikForDate(getTodayISO()).catch(() => {});
    }

    const grpRows = [
      ["Grup Adı", "Hoca Adı", "Nevi (HAFIZLIK / HAFIZLIK_B / HAZIRLIK)", "Simge", "Sistem Grup ID"]
    ];
    const stRows = [
      ["Talebe Adı", "Grup Adı", "Veli WA No", "Başlangıç Cüz (Sadece Yeni)", "Başlangıç Tur (Sadece Yeni)", "Hazırlık Seviye / Not", "Sistem ID (Dokunmayın)"]
    ];

    if (mode === "blank") {
      grpRows.push(["Grup 1 (Örnek)", "Ahmet Hoca", "HAFIZLIK", "🌸", ""]);
      grpRows.push(["Grup B (Örnek)", "Mehmet Hoca", "HAFIZLIK_B", "🌺", ""]);
      grpRows.push(["Hazırlık 1 (Örnek)", "Yusuf Hoca", "HAZIRLIK", "🌱", ""]);

      stRows.push(["Abdullah Yılmaz", "Grup 1 (Örnek)", "8801700000001", 1, 1, "", ""]);
      stRows.push(["Ömer Faruk", "Grup B (Örnek)", "8801700000002", 5, 2, "", ""]);
      stRows.push(["Bilal Kaya", "Hazırlık 1 (Örnek)", "8801700000003", "", "", "Elif-Ba • Ders 1", ""]);
    } else {
      syncGroups();
      const grpTitleById = {};
      groups.forEach((g, idx) => {
        const title = String(g.title || g.id).trim();
        grpTitleById[g.id] = title;
        grpRows.push([
          title,
          String(g.leader || "").trim(),
          normalizeGroupNevi(g.nevi),
          String(g.flower || EMOJI.flowers[idx % EMOJI.flowers.length]).trim(),
          String(g.id).trim()
        ]);
      });

      const hafGrps = getHafizlikGroups();
      const hzGrps = getHazirlikGroups();

      // Hafızlık & Hafızlık B talebeleri (grup sırasına göre)
      hafGrps.forEach(g => {
        getStudentsByGroup(g.id).forEach(st => {
          stRows.push([
            st.name,
            grpTitleById[st.group] || st.group,
            st.waPhone || "",
            st.juz || 1,
            st.tur || 1,
            "",
            st.id
          ]);
        });
      });

      // Hazırlık talebeleri
      const hzGidSet = new Set(hzGrps.map(g => g.id));
      const defaultHzTitle = hzGrps.length ? String(hzGrps[0].title || hzGrps[0].id).trim() : "Hazırlık";
      hazirlikStudents.forEach(hs => {
        const gTitle = (hs.groupId && grpTitleById[hs.groupId])
          ? grpTitleById[hs.groupId]
          : (hzGidSet.has(hs.groupId) ? hs.groupId : defaultHzTitle);
        const noteStr = [hs.level, hs.pageNote].filter(Boolean).join(" • ");
        stRows.push([
          hs.name,
          gTitle,
          hs.waPhone || "",
          "",
          "",
          noteStr,
          hs.id
        ]);
      });
    }

    const guideRows = [
      ["JHENAİDAH FARUKİYE • YENİ DÖNEM EXCEL KULLANIM REHBERİ"],
      [""],
      ["1. Gruplar Sayfası:", "Yeni dönemin tüm gruplarını, hocalarını ve Nevi türünü (HAFIZLIK, HAFIZLIK_B veya HAZIRLIK) yazın."],
      ["2. Talebeler Sayfası:", "Her talebenin adını ve yeni dönemdeki Grup Adını yazın. Grup Adı, Gruplar sayfasındaki ile aynı olmalıdır."],
      ["3. Mevcut Talebelerin Cüz & Tur Kilidi:", "Veritabanında zaten kayıtlı olan talebelerin Cüz, Tur, Sayfa ve Mod (Hafız/Haşlama) bilgileri ASLA değişmez."],
      ["4. Grup Değişikliği / Nakil:", "Mevcut bir talebenin sadece 'Grup Adı' sütununu yeni grubuyla değiştirin; Cüz ve Turu otomatik taşınır."],
      ["5. Hazırlık → Hafızlık Terfi:", "Hazırlık talebesinin Grup Adını bir Hafızlık grubu yapın; WA numarasıyla birlikte Hafızlık listesine terfi eder."],
      ["6. Yeni Talebe Ekleme:", "En alta yeni satır ekleyin, 'Sistem ID' sütununu BOŞ bırakın, Başlangıç Cüz ve Turunu yazın."],
      ["7. Mezun / Ayrılan Talebeler:", "Satırını Excel'den silmeniz yeterlidir; yükleme önizlemesinde otomatik olarak 'çıkarılacak' işaretlenir."]
    ];

    const wb = window.XLSX.utils.book_new();
    const wsGrp = window.XLSX.utils.aoa_to_sheet(grpRows);
    wsGrp["!cols"] = [{ wch: 24 }, { wch: 22 }, { wch: 28 }, { wch: 8 }, { wch: 22 }];
    const wsSt = window.XLSX.utils.aoa_to_sheet(stRows);
    wsSt["!cols"] = [{ wch: 26 }, { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 22 }, { wch: 24 }, { wch: 22 }];
    const wsGuide = window.XLSX.utils.aoa_to_sheet(guideRows);
    wsGuide["!cols"] = [{ wch: 36 }, { wch: 84 }];

    window.XLSX.utils.book_append_sheet(wb, wsGrp, "Gruplar");
    window.XLSX.utils.book_append_sheet(wb, wsSt, "Talebeler");
    window.XLSX.utils.book_append_sheet(wb, wsGuide, "Kullanim Rehberi");

    const fname = mode === "blank"
      ? "Farukiye_Yeni_Donem_Bos_Sablon.xlsx"
      : `Farukiye_Yeni_Donem_Mevcut_${getTodayISO()}.xlsx`;
    window.XLSX.writeFile(wb, fname);

    const msg = mode === "blank"
      ? `✅ Boş Excel şablonu indirildi: ${fname}`
      : `✅ Mevcut aktif liste indirildi: ${fname} (${grpRows.length - 1} grup, ${stRows.length - 1} talebe)`;
    setDonemHint("donemStep1Status", msg, "ok");
    showToast("📥 Excel şablonu indirildi");
  } catch (err) {
    setDonemHint("donemStep1Status", "⚠️ Excel oluşturulamadı: " + (err.message || err), "err");
  }
}

// 3) AKILLI EXCEL OKUYUCU & EŞLEŞTİRME MOTORU (100% YEREL)
function findColIndexByAliases(headers, aliases) {
  const normHeaders = headers.map(h => normMatchKey(h));
  for (let a = 0; a < aliases.length; a++) {
    const key = normMatchKey(aliases[a]);
    const exact = normHeaders.findIndex(h => h === key);
    if (exact !== -1) return exact;
  }
  for (let a = 0; a < aliases.length; a++) {
    const key = normMatchKey(aliases[a]);
    const partial = normHeaders.findIndex(h => h.includes(key));
    if (partial !== -1) return partial;
  }
  return -1;
}

function parseExcelNeviFlexible(raw) {
  const v = normMatchKey(raw).replace(/[\s-]+/g, "_");
  if (!v) return "HAFIZLIK";
  if (v.includes("hazirlik") || v.includes("elif") || v.includes("persiapan")) return "HAZIRLIK";
  if (v.includes("hafizlik_b") || v.includes("hafizlikb") || v === "b" || v.endsWith("_b")) return "HAFIZLIK_B";
  return "HAFIZLIK";
}

function splitHazirlikNote(noteStr) {
  const raw = String(noteStr || "").trim();
  if (!raw) return { level: "", pageNote: "" };
  const parts = raw.split(/\s*[•|—-]\s*/).filter(Boolean);
  if (parts.length >= 2) return { level: parts[0], pageNote: parts.slice(1).join(" • ") };
  return { level: raw, pageNote: "" };
}

async function handleYeniDonemExcelUpload(file) {
  if (!file) return;
  setDonemHint("donemParseStatus", "⏳ Excel dosyası yerelde analiz ediliyor...", "info");
  try {
    await ensureXlsxLibLoaded();
    if (isSupabaseConfigured()) {
      await loadHazirlikForDate(getTodayISO()).catch(() => {});
    }

    const buf = await file.arrayBuffer();
    const wb = window.XLSX.read(buf, { type: "array" });
    if (!wb.SheetNames || !wb.SheetNames.length) {
      throw new Error("Excel dosyasında okunabilir sayfa bulunamadı.");
    }

    const sheetsData = wb.SheetNames.map(name => ({
      name,
      norm: normMatchKey(name),
      rows: window.XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: "" })
    })).filter(s => s.rows.length > 0 && !s.norm.includes("rehber") && !s.norm.includes("panduan"));

    let grpSheet = sheetsData.find(s => /grup|group|sinif|kelas/.test(s.norm));
    let stSheet = sheetsData.find(s => /talebe|ogrenci|santri|student|liste/.test(s.norm));

    if (!stSheet) {
      // Sütun başlığına göre Talebe sayfasını bul
      stSheet = sheetsData.find(s => {
        const hdr = (s.rows[0] || []).map(normMatchKey).join(" ");
        return /talebe|ogrenci|santri|student|ad soyad/.test(hdr);
      }) || sheetsData[sheetsData.length - 1];
    }
    if (!grpSheet && sheetsData.length >= 2) {
      grpSheet = sheetsData.find(s => s !== stSheet);
    }

    // 3A. Grupları Oku
    const parsedGroups = [];
    const parsedGrpByNormTitle = new Map();
    const existingGrpById = new Map(groups.map(g => [String(g.id).trim(), g]));
    const existingGrpByNorm = new Map();
    groups.forEach(g => {
      existingGrpByNorm.set(normMatchKey(g.title || g.id), g);
      existingGrpByNorm.set(normMatchKey(g.id), g);
    });
    const usedGroupIds = new Set();

    function registerParsedGroup(rawTitle, rawLeader, rawNevi, rawFlower, rawSysId) {
      const title = String(rawTitle || "").trim();
      if (!title) return null;
      const nTitle = normMatchKey(title);
      if (parsedGrpByNormTitle.has(nTitle)) return parsedGrpByNormTitle.get(nTitle);

      let matched = null;
      const sysId = String(rawSysId || "").trim();
      if (sysId && existingGrpById.has(sysId) && !usedGroupIds.has(sysId)) {
        matched = existingGrpById.get(sysId);
      } else if (existingGrpByNorm.has(nTitle)) {
        const cand = existingGrpByNorm.get(nTitle);
        if (!usedGroupIds.has(cand.id)) matched = cand;
      }

      let finalId = matched ? matched.id : title;
      let suf = 2;
      while (usedGroupIds.has(finalId)) {
        finalId = `${title} ${suf++}`;
      }
      usedGroupIds.add(finalId);

      const idx = parsedGroups.length;
      const nevi = rawNevi ? parseExcelNeviFlexible(rawNevi) : (matched ? normalizeGroupNevi(matched.nevi) : "HAFIZLIK");
      const leader = String(rawLeader || "").trim() || (matched ? String(matched.leader || "").trim() : `Hoca ${idx + 1}`);
      const flower = String(rawFlower || "").trim() || (matched ? String(matched.flower || "").trim() : EMOJI.flowers[idx % EMOJI.flowers.length]);

      const obj = {
        id: finalId,
        title,
        leader,
        nevi,
        flower,
        isNew: !matched,
        oldNevi: matched ? normalizeGroupNevi(matched.nevi) : null
      };
      parsedGroups.push(obj);
      parsedGrpByNormTitle.set(nTitle, obj);
      parsedGrpByNormTitle.set(normMatchKey(finalId), obj);
      return obj;
    }

    if (grpSheet && grpSheet.rows.length > 1) {
      const hdr = grpSheet.rows[0];
      const cTitle = findColIndexByAliases(hdr, ["grup adi", "grup", "group", "nama grup", "sinif"]);
      const cLeader = findColIndexByAliases(hdr, ["hoca adi", "hoca", "ustadz", "guru", "leader"]);
      const cNevi = findColIndexByAliases(hdr, ["nevi", "program", "tur", "jenis"]);
      const cFlower = findColIndexByAliases(hdr, ["simge", "ikon", "emoji", "flower"]);
      const cId = findColIndexByAliases(hdr, ["sistem grup id", "grup id", "id"]);

      for (let r = 1; r < grpSheet.rows.length; r++) {
        const row = grpSheet.rows[r] || [];
        const tVal = cTitle !== -1 ? row[cTitle] : row[0];
        if (!String(tVal || "").trim()) continue;
        registerParsedGroup(
          tVal,
          cLeader !== -1 ? row[cLeader] : "",
          cNevi !== -1 ? row[cNevi] : "",
          cFlower !== -1 ? row[cFlower] : "",
          cId !== -1 ? row[cId] : ""
        );
      }
    }

    // 3B. Talebeleri Oku & 2 Katmanlı Akıllı Eşleştirme Yap
    if (!stSheet || stSheet.rows.length < 2) {
      throw new Error("Talebeler sayfasında en az 1 talebe satırı bulunmalıdır.");
    }
    const sHdr = stSheet.rows[0];
    const scName = findColIndexByAliases(sHdr, ["talebe adi", "ad soyad", "talebe", "ogrenci", "nama santri", "santri", "name"]);
    const scGrp = findColIndexByAliases(sHdr, ["grup adi", "grup", "group", "nama grup", "sinif"]);
    const scWa = findColIndexByAliases(sHdr, ["veli wa", "wa no", "whatsapp", "telefon", "phone", "no wa"]);
    const scJuz = findColIndexByAliases(sHdr, ["baslangic cuz", "cuz", "juz"]);
    const scTur = findColIndexByAliases(sHdr, ["baslangic tur", "tur"]);
    const scNote = findColIndexByAliases(sHdr, ["hazirlik seviye", "seviye", "not", "ders notu", "level"]);
    const scId = findColIndexByAliases(sHdr, ["sistem id", "talebe id", "id"]);
    const scInlineNevi = findColIndexByAliases(sHdr, ["nevi", "program"]);
    const scInlineLeader = findColIndexByAliases(sHdr, ["hoca adi", "hoca", "leader"]);

    if (scName === -1) {
      throw new Error("Excel'de 'Talebe Adı' sütunu bulunamadı. Lütfen yukarıdaki şablonu kullanın.");
    }

    const usedHafIds = new Set();
    const usedHzIds = new Set();
    const hafById = new Map(students.map(s => [String(s.id).trim(), s]));
    const hzById = new Map(hazirlikStudents.map(s => [String(s.id).trim(), s]));

    function findExistingStudent(rawSysId, rawName, rawWa, targetGrpId) {
      const sid = String(rawSysId || "").trim();
      if (sid) {
        if (hafById.has(sid) && !usedHafIds.has(sid)) {
          usedHafIds.add(sid);
          return { kind: "HAFIZLIK", rec: hafById.get(sid) };
        }
        if (hzById.has(sid) && !usedHzIds.has(sid)) {
          usedHzIds.add(sid);
          return { kind: "HAZIRLIK", rec: hzById.get(sid) };
        }
      }

      const nName = normMatchKey(rawName);
      const nWa = normPhoneDigits(rawWa);
      if (!nName) return null;

      const cands = [];
      students.forEach(s => {
        if (!usedHafIds.has(s.id) && normMatchKey(s.name) === nName) {
          cands.push({ kind: "HAFIZLIK", rec: s });
        }
      });
      hazirlikStudents.forEach(s => {
        if (!usedHzIds.has(s.id) && normMatchKey(s.name) === nName) {
          cands.push({ kind: "HAZIRLIK", rec: s });
        }
      });
      if (!cands.length) return null;

      let chosen = cands[0];
      if (cands.length > 1) {
        if (nWa) {
          const waHit = cands.find(c => normPhoneDigits(c.rec.waPhone) === nWa);
          if (waHit) chosen = waHit;
        }
        if (chosen === cands[0] && targetGrpId) {
          const gHit = cands.find(c => (c.kind === "HAFIZLIK" ? c.rec.group : c.rec.groupId) === targetGrpId);
          if (gHit) chosen = gHit;
        }
      }
      if (chosen.kind === "HAFIZLIK") usedHafIds.add(chosen.rec.id);
      else usedHzIds.add(chosen.rec.id);
      return chosen;
    }

    const newStudents = [];
    const keptOrMoved = [];
    const promotedOrSwitched = [];
    const nowStamp = Date.now();
    let seqCounter = 1;

    for (let r = 1; r < stSheet.rows.length; r++) {
      const row = stSheet.rows[r] || [];
      const stName = String(row[scName] || "").trim();
      if (!stName) continue;

      const rawGrpName = scGrp !== -1 ? String(row[scGrp] || "").trim() : "";
      const inlineNevi = scInlineNevi !== -1 ? row[scInlineNevi] : "";
      const inlineLeader = scInlineLeader !== -1 ? row[scInlineLeader] : "";
      let grpObj = rawGrpName
        ? (parsedGrpByNormTitle.get(normMatchKey(rawGrpName)) || registerParsedGroup(rawGrpName, inlineLeader, inlineNevi, "", ""))
        : (parsedGroups[0] || registerParsedGroup("Grup 1", "Hoca 1", "HAFIZLIK", "🌸", ""));

      const targetIsHz = normalizeGroupNevi(grpObj.nevi) === "HAZIRLIK";
      const excelWa = scWa !== -1 ? String(row[scWa] || "").trim() : "";
      const excelJuzRaw = scJuz !== -1 ? parseInt(row[scJuz], 10) : NaN;
      const excelTurRaw = scTur !== -1 ? parseInt(row[scTur], 10) : NaN;
      const initJuz = Number.isFinite(excelJuzRaw) ? Math.min(30, Math.max(1, excelJuzRaw)) : 1;
      const initTur = Number.isFinite(excelTurRaw) ? Math.max(1, excelTurRaw) : 1;
      const excelNote = scNote !== -1 ? String(row[scNote] || "").trim() : "";
      const excelId = scId !== -1 ? String(row[scId] || "").trim() : "";

      const match = findExistingStudent(excelId, stName, excelWa, grpObj.id);

      if (!match) {
        // YENİ TALEBE
        if (targetIsHz) {
          const sp = splitHazirlikNote(excelNote);
          newStudents.push({
            targetKind: "HAZIRLIK",
            groupTitle: grpObj.title,
            payload: {
              id: `HS_${nowStamp}_${seqCounter++}`,
              name: stName,
              waPhone: excelWa,
              level: sp.level || "Elif-Ba",
              pageNote: sp.pageNote || "Ders 1",
              groupId: grpObj.id
            }
          });
        } else {
          newStudents.push({
            targetKind: "HAFIZLIK",
            groupTitle: grpObj.title,
            payload: {
              id: `S_${nowStamp}_${seqCounter++}`,
              name: stName,
              group: grpObj.id,
              waPhone: excelWa,
              juz: initJuz,
              tur: initTur,
              sayfa: 1,
              hafizPages: 20,
              dersMode: "YENI_SAYFA",
              awaitingTurChoice: false
            }
          });
        }
      } else if (match.kind === "HAFIZLIK" && !targetIsHz) {
        // MEVCUT HAFIZLIK -> HAFIZLIK / HAFIZLIK B: CÜZ, TUR, SAYFA & MOD %100 KİLİTLİ KORUNUR!
        const old = match.rec;
        const moved = old.group !== grpObj.id;
        keptOrMoved.push({
          targetKind: "HAFIZLIK",
          moved,
          oldGroup: old.group,
          groupTitle: grpObj.title,
          payload: {
            id: old.id,
            name: stName,
            group: grpObj.id,
            waPhone: excelWa || old.waPhone || "",
            juz: old.juz || 1,
            tur: old.tur || 1,
            sayfa: old.sayfa || 1,
            hafizPages: old.hafizPages || 20,
            dersMode: old.dersMode || "YENI_SAYFA",
            awaitingTurChoice: Boolean(old.awaitingTurChoice)
          }
        });
      } else if (match.kind === "HAZIRLIK" && targetIsHz) {
        // MEVCUT HAZIRLIK -> HAZIRLIK: SEVİYE & NOT KORUNUR!
        const old = match.rec;
        const moved = old.groupId !== grpObj.id;
        const sp = splitHazirlikNote(excelNote);
        keptOrMoved.push({
          targetKind: "HAZIRLIK",
          moved,
          oldGroup: old.groupId || "Hazırlık",
          groupTitle: grpObj.title,
          payload: {
            id: old.id,
            name: stName,
            waPhone: excelWa || old.waPhone || "",
            level: sp.level || old.level || "Elif-Ba",
            pageNote: sp.pageNote || old.pageNote || "Ders 1",
            groupId: grpObj.id
          }
        });
      } else if (match.kind === "HAZIRLIK" && !targetIsHz) {
        // TERFİ: HAZIRLIK -> HAFIZLIK / HAFIZLIK B!
        const old = match.rec;
        promotedOrSwitched.push({
          direction: "HZ_TO_HAF",
          targetKind: "HAFIZLIK",
          deleteOldHzId: old.id,
          oldGroup: old.groupId || "Hazırlık",
          groupTitle: grpObj.title,
          payload: {
            id: `S_${nowStamp}_${seqCounter++}`,
            name: stName,
            group: grpObj.id,
            waPhone: excelWa || old.waPhone || "",
            juz: initJuz,
            tur: initTur,
            sayfa: 1,
            hafizPages: 20,
            dersMode: "YENI_SAYFA",
            awaitingTurChoice: false
          }
        });
      } else {
        // BÖLÜM DEĞİŞİMİ: HAFIZLIK -> HAZIRLIK
        const old = match.rec;
        const sp = splitHazirlikNote(excelNote);
        promotedOrSwitched.push({
          direction: "HAF_TO_HZ",
          targetKind: "HAZIRLIK",
          deleteOldHafId: old.id,
          oldGroup: old.group,
          groupTitle: grpObj.title,
          payload: {
            id: `HS_${nowStamp}_${seqCounter++}`,
            name: stName,
            waPhone: excelWa || old.waPhone || "",
            level: sp.level || "Elif-Ba",
            pageNote: sp.pageNote || "Ders 1",
            groupId: grpObj.id
          }
        });
      }
    }

    if (!parsedGroups.length) {
      throw new Error("Excel dosyasında geçerli bir grup bulunamadı.");
    }

    // Excel'de bulunmayan mevcut talebeler -> VARSAYILAN OTOMATİK ÇIKARILACAK (remove: true)!
    const missingFromExcel = [];
    students.forEach(s => {
      if (!usedHafIds.has(s.id)) {
        missingFromExcel.push({
          kind: "HAFIZLIK",
          id: s.id,
          name: s.name,
          group: s.group,
          meta: `Cüz ${s.juz || 1} • Tur ${s.tur || 1}`,
          remove: true
        });
      }
    });
    hazirlikStudents.forEach(s => {
      if (!usedHzIds.has(s.id)) {
        missingFromExcel.push({
          kind: "HAZIRLIK",
          id: s.id,
          name: s.name,
          group: s.groupId || "Hazırlık",
          meta: "Hazırlık",
          remove: true
        });
      }
    });

    // Excel'de bulunmayan eski gruplar
    const newGrpIdSet = new Set(parsedGroups.map(g => g.id));
    const removedGroups = groups.filter(g => !newGrpIdSet.has(g.id));

    _donemPreviewState = {
      fileName: file.name,
      parsedGroups,
      newStudents,
      keptOrMoved,
      promotedOrSwitched,
      missingFromExcel,
      removedGroups
    };

    renderYeniDonemPreview();
    setDonemHint("donemParseStatus", `✅ '${file.name}' yerelde analiz edildi. Aşağıdaki özeti kontrol edip onaylayın.`, "ok");
  } catch (err) {
    _donemPreviewState = null;
    if ($("donemPreviewPanel")) $("donemPreviewPanel").classList.add("hidden");
    setDonemHint("donemParseStatus", "⚠️ Excel okunamadı: " + (err.message || err), "err");
  }
}

function renderYeniDonemPreview() {
  const panel = $("donemPreviewPanel");
  const st = _donemPreviewState;
  if (!panel || !st) return;
  panel.classList.remove("hidden");

  const remCheckedCount = st.missingFromExcel.filter(m => m.remove).length;
  $("donemPreviewKpis").innerHTML = `
    <div class="donem-kpi-chip k-new"><strong>+${st.newStudents.length}</strong><small>Yeni Talebe</small></div>
    <div class="donem-kpi-chip k-kept"><strong>${st.keptOrMoved.length}</strong><small>Mevcut (🔒 Korunur)</small></div>
    <div class="donem-kpi-chip k-prom"><strong>${st.promotedOrSwitched.length}</strong><small>Terfi / Geçiş</small></div>
    <div class="donem-kpi-chip k-rem"><strong>-${remCheckedCount}</strong><small>Çıkarılacak</small></div>
  `;

  // Gruplar listesi
  $("donemPreviewGroups").innerHTML = st.parsedGroups.map(g => {
    const nv = normalizeGroupNevi(g.nevi);
    const nvCls = nv === "HAZIRLIK" ? "nevi-hazirlik" : "";
    const tag = g.isNew ? `<span class="group-nevi-pill" style="background:#dcfce7;color:#14532d;border-color:#4ade80;">Yeni</span>` : "";
    return `<div class="donem-row-item">
      <div class="donem-row-main"><span>${escHtml(g.flower || "🌸")}</span><strong>${escHtml(g.title)}</strong> ${tag}</div>
      <div class="donem-row-meta">${escHtml(g.leader)} • <span class="group-nevi-pill ${nvCls}">${escHtml(getGroupNeviLabel(nv))}</span></div>
    </div>`;
  }).join("");

  // Yeni Talebeler
  $("donemSecNewWrap").classList.toggle("hidden", !st.newStudents.length);
  $("donemPreviewNew").innerHTML = st.newStudents.map(item => {
    const p = item.payload;
    const meta = item.targetKind === "HAZIRLIK"
      ? `${item.groupTitle} • Hazırlık`
      : `${item.groupTitle} • Başlangıç: Cüz ${p.juz}, Tur ${p.tur}`;
    return `<div class="donem-row-item">
      <div class="donem-row-main"><span>🟢</span><strong>${escHtml(p.name)}</strong></div>
      <div class="donem-row-meta">${escHtml(meta)}</div>
    </div>`;
  }).join("");

  // Mevcut / Grup Değiştirenler
  $("donemSecKeptWrap").classList.toggle("hidden", !st.keptOrMoved.length);
  $("donemPreviewKept").innerHTML = st.keptOrMoved.map(item => {
    const p = item.payload;
    const grpInfo = item.moved ? `${item.oldGroup} → ${item.groupTitle}` : item.groupTitle;
    const lockInfo = item.targetKind === "HAFIZLIK"
      ? `🔒 Cüz ${p.juz}, Tur ${p.tur}${p.dersMode === "HAFIZ" ? " (Hafız)" : (p.dersMode === "HASLAMA" ? " (Haşlama)" : "")}`
      : `🔒 Hazırlık`;
    return `<div class="donem-row-item">
      <div class="donem-row-main"><span>${item.moved ? "🔄" : "🔵"}</span><strong>${escHtml(p.name)}</strong></div>
      <div class="donem-row-meta">${escHtml(grpInfo)} • ${escHtml(lockInfo)}</div>
    </div>`;
  }).join("");

  // Terfi / Bölüm Değişimi
  $("donemSecPromWrap").classList.toggle("hidden", !st.promotedOrSwitched.length);
  $("donemPreviewProm").innerHTML = st.promotedOrSwitched.map(item => {
    const p = item.payload;
    const lbl = item.direction === "HZ_TO_HAF"
      ? `Hazırlık → ${item.groupTitle} (Cüz ${p.juz}, Tur ${p.tur})`
      : `${item.oldGroup} → ${item.groupTitle} (Hazırlık)`;
    return `<div class="donem-row-item">
      <div class="donem-row-main"><span>🎓</span><strong>${escHtml(p.name)}</strong></div>
      <div class="donem-row-meta">${escHtml(lbl)}</div>
    </div>`;
  }).join("");

  // Listede Olmayanlar (Varsayılan Otomatik Seçili!)
  $("donemSecRemWrap").classList.toggle("hidden", !st.missingFromExcel.length);
  if ($("donemToggleAllRemoveChk")) {
    $("donemToggleAllRemoveChk").checked = st.missingFromExcel.length > 0 && st.missingFromExcel.every(m => m.remove);
  }
  $("donemPreviewRem").innerHTML = st.missingFromExcel.map((m, idx) => `
    <label class="donem-row-item is-rem-row" style="cursor:pointer;">
      <div class="donem-row-main">
        <input type="checkbox" class="donem-rem-chk" data-rem-idx="${idx}" ${m.remove ? "checked" : ""} />
        <strong>${escHtml(m.name)}</strong>
      </div>
      <div class="donem-row-meta">${escHtml(m.group)} • ${escHtml(m.meta)}</div>
    </label>
  `).join("");

  // Eski gruplar
  const hasOldGrps = st.removedGroups.length > 0;
  $("donemSecRemGrpWrap").classList.toggle("hidden", !hasOldGrps);
  if (hasOldGrps && $("donemRemoveOldGroupsLabel")) {
    const names = st.removedGroups.map(g => g.title || g.id).join(", ");
    $("donemRemoveOldGroupsLabel").textContent = `Excel'de olmayan eski grupları da kaldır (${st.removedGroups.length} grup: ${names})`;
  }
}

// 4) ÖNİZLEMEYİ SUNUCUYA UYGULA (RPC + REST FALLBACK)
async function applyYeniDonemMergeToServer() {
  const st = _donemPreviewState;
  if (!st) return;
  if (!isSupabaseConfigured()) {
    showToast("⚠️ Supabase ayarlanmamış.");
    return;
  }

  const removeOldGrps = $("donemRemoveOldGroupsChk") ? $("donemRemoveOldGroupsChk").checked : true;
  const delHafIds = [];
  const delHzIds = [];

  const finalHafStudents = [];
  const finalHzStudents = [];

  st.newStudents.forEach(item => {
    if (item.targetKind === "HAFIZLIK") finalHafStudents.push(item.payload);
    else finalHzStudents.push(item.payload);
  });
  st.keptOrMoved.forEach(item => {
    if (item.targetKind === "HAFIZLIK") finalHafStudents.push(item.payload);
    else finalHzStudents.push(item.payload);
  });
  st.promotedOrSwitched.forEach(item => {
    if (item.deleteOldHzId) delHzIds.push(item.deleteOldHzId);
    if (item.deleteOldHafId) delHafIds.push(item.deleteOldHafId);
    if (item.targetKind === "HAFIZLIK") finalHafStudents.push(item.payload);
    else finalHzStudents.push(item.payload);
  });

  // Çıkarılacak işaretlenenler silinir; işareti kaldırılanlar korunur
  const keptOldGrpIds = new Set();
  st.missingFromExcel.forEach(m => {
    if (m.remove) {
      if (m.kind === "HAFIZLIK") delHafIds.push(m.id);
      else delHzIds.push(m.id);
    } else if (m.group) {
      keptOldGrpIds.add(m.group);
    }
  });

  // Hâlâ talebesi korunan eski grup varsa silme listesine ekleme
  const delGroupIds = removeOldGrps
    ? st.removedGroups.filter(g => !keptOldGrpIds.has(g.id)).map(g => g.id)
    : [];

  const cleanGroups = st.parsedGroups.map((g, idx) => ({
    id: g.id,
    title: g.title,
    leader: g.leader,
    flower: g.flower || EMOJI.flowers[idx % EMOJI.flowers.length],
    nevi: normalizeGroupNevi(g.nevi)
  }));

  const btn = $("donemApplyMergeBtn");
  const origTxt = btn ? btn.textContent : "";
  if (btn) {
    btn.disabled = true;
    btn.textContent = "⏳ Sunucuya uygulanıyor...";
  }
  setDonemHint("donemParseStatus", "⏳ Gruplar ve talebeler Supabase'e kaydediliyor...", "info");
  inFlightWrites++;

  try {
    // 4A. Gruplar + Hafızlık/Hafızlık B Talebeleri
    try {
      const res = await sbRpc("save_config_and_students", {
        p_groups: cleanGroups,
        p_students: finalHafStudents,
        p_holidays: null,
        p_hadith_text: null,
        p_app_pin: null,
        p_yonetici_pin: null,
        p_deleted_student_ids: delHafIds,
        p_deleted_group_ids: delGroupIds,
        p_today: getTodayISO()
      }, 25000);
      if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
    } catch (rpcErr) {
      console.warn("Yeni Dönem save_config_and_students fallback:", rpcErr);
      if (cleanGroups.length) {
        await sbFetch("/groups?on_conflict=id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify(cleanGroups.map((g, i) => ({
            id: g.id, title: g.title, leader: g.leader, flower: g.flower, nevi: g.nevi, sort_order: i + 1
          })))
        });
      }
      for (const did of delHafIds) {
        await sbFetch(`/students?id=eq.${encodeURIComponent(did)}`, { method: "DELETE" }).catch(() => {});
      }
      for (const gid of delGroupIds) {
        await sbFetch(`/groups?id=eq.${encodeURIComponent(gid)}`, { method: "DELETE" }).catch(() => {});
      }
      if (finalHafStudents.length) {
        await sbFetch("/students?on_conflict=id", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify(finalHafStudents.map(s => ({
            id: s.id, name: s.name, group_id: s.group, wa_phone: s.waPhone || "",
            juz: s.juz || 1, tur: s.tur || 1, sayfa: s.sayfa || 1,
            hafiz_pages: s.hafizPages || 20, ders_mode: s.dersMode || "YENI_SAYFA",
            awaiting_tur_choice: Boolean(s.awaitingTurChoice),
            updated_at: new Date().toISOString()
          })))
        });
      }
    }

    // 4B. Hazırlık Talebeleri (varsa ekleme/güncelleme veya silme)
    if (finalHzStudents.length || delHzIds.length) {
      try {
        const resHz = await sbRpc("save_hazirlik_students", {
          p_students: finalHzStudents,
          p_deleted_ids: delHzIds
        }, 25000);
        if (!resHz || !resHz.ok) throw new Error((resHz && resHz.error) || "Hazırlık RPC hatası");
      } catch (_) {
        for (const did of delHzIds) {
          await sbFetch(`/hazirlik_students?id=eq.${encodeURIComponent(did)}`, { method: "DELETE" }).catch(() => {});
        }
        if (finalHzStudents.length) {
          await sbFetch("/hazirlik_students?on_conflict=id", {
            method: "POST",
            headers: { Prefer: "resolution=merge-duplicates" },
            body: JSON.stringify(finalHzStudents.map(s => ({
              id: s.id, name: s.name, wa_phone: s.waPhone || "",
              level: s.level || "Elif-Ba", page_note: s.pageNote || "Ders 1",
              group_id: s.groupId || ""
            })))
          });
        }
      }
    }

    // 4C. Sunucudan taze veriyi çek ve ekranı güncelle
    const [fresh] = await Promise.all([
      fetchCoreBootData(getTodayISO()),
      loadHazirlikForDate(getTodayISO()).catch(() => {})
    ]);
    if (fresh && fresh.ok) {
      applyServerPayload(fresh, currentDate, { skipDailyRebuild: false });
    }
    _donemPreviewState = null;
    if ($("donemPreviewPanel")) $("donemPreviewPanel").classList.add("hidden");
    if ($("donemExcelInput")) $("donemExcelInput").value = "";
    populateYoneticiPanelFields();
    populateYeniDonemQuickTransferSelects();
    renderMissingStudentsHome();
    playAllahRaziOlsun();
    setDonemHint("donemParseStatus", "✅ Yeni dönem grup ve talebe listesi başarıyla uygulandı! Mevcut talebelerin Cüz ve Turları korundu.", "ok");
    showToast("🎓 Yeni dönem listesi uygulandı!");
  } catch (err) {
    setDonemHint("donemParseStatus", "⚠️ Sunucuya kaydedilemedi: " + (err.message || err), "err");
    showToast("⚠️ Kayıt hatası: " + (err.message || err));
  } finally {
    inFlightWrites--;
    if (btn) {
      btn.disabled = false;
      btn.textContent = origTxt || "✅ Yeni Dönem Listesini Sunucuya Uygula";
    }
  }
}

// 5) HIZLI TEKİL NAKİL / HAZIRLIK -> HAFIZLIK TERFİ
function populateYeniDonemQuickTransferSelects() {
  const stSel = $("donemQuickStudentSelect");
  const grpSel = $("donemQuickTargetGroupSelect");
  if (!stSel || !grpSel) return;
  syncGroups();

  let stHtml = "";
  const hafGrps = getHafizlikGroups();
  hafGrps.forEach(g => {
    const list = getStudentsByGroup(g.id);
    if (!list.length) return;
    stHtml += `<optgroup label="${escHtml(g.title)} (${escHtml(getGroupNeviLabel(g.nevi))})">`;
    list.forEach(s => {
      stHtml += `<option value="HAF::${escHtml(s.id)}">${escHtml(s.name)} (Cüz ${s.juz || 1} • Tur ${s.tur || 1})</option>`;
    });
    stHtml += `</optgroup>`;
  });
  if (hazirlikStudents.length) {
    stHtml += `<optgroup label="🌱 Hazırlık Talebeleri">`;
    hazirlikStudents.forEach(hs => {
      stHtml += `<option value="HZ::${escHtml(hs.id)}">${escHtml(hs.name)} (${escHtml(hs.groupId || "Hazırlık")})</option>`;
    });
    stHtml += `</optgroup>`;
  }
  stSel.innerHTML = stHtml || `<option value="">Talebe bulunamadı</option>`;

  grpSel.innerHTML = groups.map(g =>
    `<option value="${escHtml(g.id)}">${escHtml(g.title)} — ${escHtml(getGroupNeviLabel(g.nevi))}</option>`
  ).join("");
}

async function runQuickSingleTransfer() {
  const stVal = $("donemQuickStudentSelect") ? $("donemQuickStudentSelect").value : "";
  const targetGid = $("donemQuickTargetGroupSelect") ? $("donemQuickTargetGroupSelect").value : "";
  if (!stVal || !targetGid) return;
  if (!isSupabaseConfigured()) { showToast("⚠️ Supabase ayarlanmamış."); return; }

  const [srcKind, srcId] = stVal.split("::");
  const targetGrp = groups.find(g => g.id === targetGid);
  if (!targetGrp) return;
  const targetIsHz = normalizeGroupNevi(targetGrp.nevi) === "HAZIRLIK";

  const btn = $("donemQuickTransferBtn");
  if (btn) btn.disabled = true;
  inFlightWrites++;
  try {
    if (srcKind === "HAF" && !targetIsHz) {
      const old = students.find(s => s.id === srcId);
      if (!old) throw new Error("Talebe bulunamadı.");
      if (old.group === targetGid) { showToast("ℹ️ Talebe zaten bu grupta."); return; }
      const updated = { ...old, group: targetGid };
      try {
        const res = await sbRpc("save_config_and_students", {
          p_groups: [], p_students: [updated], p_holidays: null, p_hadith_text: null,
          p_app_pin: null, p_yonetici_pin: null, p_deleted_student_ids: [], p_deleted_group_ids: [], p_today: getTodayISO()
        });
        if (!res || !res.ok) throw new Error((res && res.error) || "RPC hatası");
      } catch (_) {
        await sbFetch(`/students?id=eq.${encodeURIComponent(old.id)}`, {
          method: "PATCH",
          body: JSON.stringify({ group_id: targetGid, updated_at: new Date().toISOString() })
        });
      }
      showToast(`🔄 ${old.name} → ${targetGrp.title} grubuna taşındı (Cüz & Tur korundu)`);
    } else if (srcKind === "HZ" && targetIsHz) {
      const old = hazirlikStudents.find(s => s.id === srcId);
      if (!old) throw new Error("Talebe bulunamadı.");
      const updated = { ...old, groupId: targetGid };
      await sbRpc("save_hazirlik_students", { p_students: [updated], p_deleted_ids: [] }).catch(async () => {
        await sbFetch(`/hazirlik_students?id=eq.${encodeURIComponent(old.id)}`, {
          method: "PATCH", body: JSON.stringify({ group_id: targetGid })
        });
      });
      showToast(`🔄 ${old.name} → ${targetGrp.title} grubuna taşındı`);
    } else if (srcKind === "HZ" && !targetIsHz) {
      // Terfi: Hazırlık -> Hafızlık
      const old = hazirlikStudents.find(s => s.id === srcId);
      if (!old) throw new Error("Talebe bulunamadı.");
      const promoted = {
        id: `S_${Date.now()}_1`, name: old.name, group: targetGid, waPhone: old.waPhone || "",
        juz: 1, tur: 1, sayfa: 1, hafizPages: 20, dersMode: "YENI_SAYFA", awaitingTurChoice: false
      };
      await sbRpc("save_config_and_students", {
        p_groups: [], p_students: [promoted], p_holidays: null, p_hadith_text: null,
        p_app_pin: null, p_yonetici_pin: null, p_deleted_student_ids: [], p_deleted_group_ids: [], p_today: getTodayISO()
      });
      await sbRpc("save_hazirlik_students", { p_students: [], p_deleted_ids: [old.id] }).catch(async () => {
        await sbFetch(`/hazirlik_students?id=eq.${encodeURIComponent(old.id)}`, { method: "DELETE" });
      });
      showToast(`🎓 ${old.name} → ${targetGrp.title} (${getGroupNeviLabel(targetGrp.nevi)}) bölümüne terfi etti!`);
    } else {
      // Hafızlık -> Hazırlık
      const old = students.find(s => s.id === srcId);
      if (!old) throw new Error("Talebe bulunamadı.");
      const movedHz = {
        id: `HS_${Date.now()}_1`, name: old.name, waPhone: old.waPhone || "",
        level: "Elif-Ba", pageNote: "Ders 1", groupId: targetGid
      };
      await sbRpc("save_hazirlik_students", { p_students: [movedHz], p_deleted_ids: [] });
      await sbRpc("save_config_and_students", {
        p_groups: [], p_students: [], p_holidays: null, p_hadith_text: null,
        p_app_pin: null, p_yonetici_pin: null, p_deleted_student_ids: [old.id], p_deleted_group_ids: [], p_today: getTodayISO()
      });
      showToast(`🔄 ${old.name} → ${targetGrp.title} (Hazırlık) grubuna aktarıldı`);
    }

    const [fresh] = await Promise.all([
      fetchCoreBootData(getTodayISO()),
      loadHazirlikForDate(getTodayISO()).catch(() => {})
    ]);
    if (fresh && fresh.ok) applyServerPayload(fresh, currentDate, { skipDailyRebuild: false });
    populateYoneticiPanelFields();
    populateYeniDonemQuickTransferSelects();
  } catch (err) {
    showToast("⚠️ Nakil başarısız: " + (err.message || err));
  } finally {
    inFlightWrites--;
    if (btn) btn.disabled = false;
  }
}

// 6) ESKİ DÖNEM GÜNLÜK KAYITLARINI SEÇMELİ TEMİZLE (PUSH & PIN %100 KORUNUR)
async function executeSemesterLogsReset() {
  const inp = $("donemResetConfirmInput");
  if (!inp || inp.value.trim().toUpperCase() !== "SIFIRLA") {
    showToast("⚠️ Onay için SIFIRLA yazmalısınız.");
    return;
  }
  if (!isSupabaseConfigured()) {
    showToast("⚠️ Supabase ayarlanmamış.");
    return;
  }

  const opts = {
    hafizlik_logs: Boolean($("rstChkHafizlikLogs") && $("rstChkHafizlikLogs").checked),
    hazirlik_logs: Boolean($("rstChkHazirlikLogs") && $("rstChkHazirlikLogs").checked),
    prayer_logs: Boolean($("rstChkPrayerLogs") && $("rstChkPrayerLogs").checked),
    mufredat: Boolean($("rstChkMufredat") && $("rstChkMufredat").checked),
    holidays: Boolean($("rstChkHolidays") && $("rstChkHolidays").checked),
    notif_logs: Boolean($("rstChkNotifLogs") && $("rstChkNotifLogs").checked),
    namaz_extra: Boolean($("rstChkNamazExtra") && $("rstChkNamazExtra").checked),
    hadis_sched: Boolean($("rstChkHadisSched") && $("rstChkHadisSched").checked)
  };
  if (!Object.values(opts).some(Boolean)) {
    showToast("ℹ️ Temizlenecek en az 1 kalem seçin.");
    return;
  }

  const btn = $("donemExecuteResetBtn");
  if (btn) btn.disabled = true;
  setDonemHint("donemResetStatus", "⏳ Seçili eski dönem günlük kayıtları temizleniyor (Push abonelikleri korunuyor)...", "info");
  inFlightWrites++;

  try {
    try {
      const res = await sbRpc("reset_semester_logs", { p_opts: opts }, 25000);
      if (!res || !res.ok) throw new Error((res && res.error) || "RPC yok");
    } catch (rpcErr) {
      console.warn("reset_semester_logs REST fallback:", rpcErr);
      const delTasks = [];
      if (opts.hafizlik_logs) {
        delTasks.push(sbFetch("/attendance_logs?log_date=gte.1900-01-01", { method: "DELETE" }));
        delTasks.push(sbFetch("/monthly_history?month_ym=neq.__none__", { method: "DELETE" }));
        delTasks.push(sbFetch("/exam_notes?log_date=gte.1900-01-01", { method: "DELETE" }));
      }
      if (opts.hazirlik_logs) {
        delTasks.push(sbFetch("/hazirlik_logs?log_date=gte.1900-01-01", { method: "DELETE" }));
        delTasks.push(sbFetch("/hazirlik_ezber_logs?log_date=gte.1900-01-01", { method: "DELETE" }));
      }
      if (opts.prayer_logs) {
        delTasks.push(sbFetch("/prayer_logs?log_date=gte.1900-01-01", { method: "DELETE" }));
      }
      if (opts.mufredat) {
        delTasks.push(sbFetch("/mufredat_plans?id=neq.__none__", { method: "DELETE" }));
        delTasks.push(sbFetch("/mufredat_reports?id=neq.__none__", { method: "DELETE" }));
      }
      if (opts.holidays) {
        delTasks.push(sbFetch("/holidays?id=neq.__none__", { method: "DELETE" }));
      }
      if (opts.notif_logs) {
        delTasks.push(sbFetch("/notifications_log?id=neq.__none__", { method: "DELETE" }));
      }
      if (opts.namaz_extra) {
        delTasks.push(sbFetch("/namaz_extra_students?id=neq.__none__", { method: "DELETE" }));
      }
      if (opts.hadis_sched) {
        delTasks.push(sbFetch("/hadith_schedules?id=neq.__none__", { method: "DELETE" }));
      }
      await Promise.all(delTasks);
    }

    // Yerel önbellekleri tazele
    try {
      if (opts.mufredat) {
        mufredatPlans = [];
        mufredatReports = [];
        localStorage.removeItem(MUFREDAT_LOCAL_PLANS_KEY);
        localStorage.removeItem(MUFREDAT_LOCAL_REPORTS_KEY);
      }
      localStorage.removeItem(STORAGE_KEYS.bootSnapshot);
    } catch (_) {}

    const [fresh] = await Promise.all([
      fetchCoreBootData(getTodayISO()),
      loadHazirlikForDate(getTodayISO()).catch(() => {})
    ]);
    if (fresh && fresh.ok) applyServerPayload(fresh, currentDate, { skipDailyRebuild: false });
    populateYoneticiPanelFields();
    renderMissingStudentsHome();

    inp.value = "";
    setDonemHint("donemResetStatus", "✅ Seçili eski kayıtlar tertemiz sıfırlandı! Hocaların Push bildirimleri, PIN kodları ve talebe listeleri korundu.", "ok");
    playAllahRaziOlsun();
    showToast("🧹 Yeni dönem için kayıtlar temizlendi!");
  } catch (err) {
    setDonemHint("donemResetStatus", "⚠️ Temizleme hatası: " + (err.message || err), "err");
  } finally {
    inFlightWrites--;
    if (btn) btn.disabled = !inp || inp.value.trim().toUpperCase() !== "SIFIRLA";
  }
}

// Event Listeners — Yeni Dönem
if ($("donemBackupJsonBtn")) {
  $("donemBackupJsonBtn").addEventListener("click", () => { void downloadFullSemesterArchiveJson(); });
}
if ($("donemExportActiveXlsxBtn")) {
  $("donemExportActiveXlsxBtn").addEventListener("click", () => { void exportYeniDonemExcel("current"); });
}
if ($("donemExportBlankXlsxBtn")) {
  $("donemExportBlankXlsxBtn").addEventListener("click", () => { void exportYeniDonemExcel("blank"); });
}
if ($("donemExcelInput")) {
  $("donemExcelInput").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) void handleYeniDonemExcelUpload(f);
  });
}
if ($("donemToggleAllRemoveChk")) {
  $("donemToggleAllRemoveChk").addEventListener("change", (e) => {
    if (!_donemPreviewState) return;
    const checked = Boolean(e.target.checked);
    _donemPreviewState.missingFromExcel.forEach(m => { m.remove = checked; });
    renderYeniDonemPreview();
  });
}
if ($("donemPreviewRem")) {
  $("donemPreviewRem").addEventListener("change", (e) => {
    const chk = e.target.closest(".donem-rem-chk");
    if (!chk || !_donemPreviewState) return;
    const idx = Number(chk.getAttribute("data-rem-idx"));
    if (Number.isFinite(idx) && _donemPreviewState.missingFromExcel[idx]) {
      _donemPreviewState.missingFromExcel[idx].remove = Boolean(chk.checked);
      renderYeniDonemPreview();
    }
  });
}
if ($("donemCancelPreviewBtn")) {
  $("donemCancelPreviewBtn").addEventListener("click", () => {
    _donemPreviewState = null;
    if ($("donemPreviewPanel")) $("donemPreviewPanel").classList.add("hidden");
    if ($("donemExcelInput")) $("donemExcelInput").value = "";
    setDonemHint("donemParseStatus", "");
  });
}
if ($("donemApplyMergeBtn")) {
  $("donemApplyMergeBtn").addEventListener("click", () => { void applyYeniDonemMergeToServer(); });
}
if ($("donemQuickTransferBtn")) {
  $("donemQuickTransferBtn").addEventListener("click", () => { void runQuickSingleTransfer(); });
}
if ($("donemResetConfirmInput")) {
  $("donemResetConfirmInput").addEventListener("input", (e) => {
    const ok = String(e.target.value || "").trim().toUpperCase() === "SIFIRLA";
    if ($("donemExecuteResetBtn")) $("donemExecuteResetBtn").disabled = !ok;
  });
}
if ($("donemExecuteResetBtn")) {
  $("donemExecuteResetBtn").addEventListener("click", () => { void executeSemesterLogsReset(); });
}



// ============================================================================
// ÇEVRİMDIŞI KUYRUK & OTOMATİK SENKRONİZASYON MOTORU (v=ist37)
// İnternet yokken yapılan Hafızlık, Hazırlık Ezber ve Namaz kayıtlarını telefonda
// güvende tutar; internet geldiğinde sırasıyla Supabase'e otomatik gönderir.
// ============================================================================
let _offlineFlushBusy = false;

function isLikelyNetworkError(err) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  if (!err) return false;
  if (err.name === "TypeError" || err.name === "AbortError") return true;
  const msg = String(err.message || err || "").toLowerCase();
  return /failed to fetch|networkerror|load failed|network request failed|zaman aşım|offline|internet|err_internet/i.test(msg);
}

function getOfflineSyncQueue() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.offlineQueue);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function saveOfflineSyncQueue(queue) {
  try {
    localStorage.setItem(STORAGE_KEYS.offlineQueue, JSON.stringify(queue || []));
  } catch (_) {}
  updateOfflineSyncBanner();
}

function enqueueOfflineWrite(item) {
  const q = getOfflineSyncQueue();
  const key = `${item.type}|${item.date}|${item.groupId || "ALL"}`;
  const entry = { ...item, key, queuedAt: Date.now() };
  const idx = q.findIndex(x => x.key === key);
  if (idx !== -1) q[idx] = entry;
  else q.push(entry);
  saveOfflineSyncQueue(q);
}

function updateOfflineSyncBanner(syncingNow = false) {
  const bar = $("offlineSyncBanner");
  const ico = $("offlineSyncIcon");
  const txt = $("offlineSyncText");
  const btn = $("offlineSyncNowBtn");
  if (!bar || !txt) return;

  const q = getOfflineSyncQueue();
  const isOnline = typeof navigator === "undefined" ? true : navigator.onLine !== false;

  if (isOnline && q.length === 0 && !syncingNow) {
    bar.classList.add("hidden");
    bar.classList.remove("is-syncing");
    return;
  }

  bar.classList.remove("hidden");
  bar.classList.toggle("is-syncing", syncingNow);

  if (syncingNow) {
    if (ico) ico.textContent = "🔄";
    txt.textContent = `Çevrimdışı kayıtlar sunucuya gönderiliyor (${q.length} kaldı)...`;
    if (btn) { btn.classList.add("hidden"); btn.disabled = true; }
  } else if (!isOnline) {
    if (ico) ico.textContent = "📡";
    txt.textContent = q.length > 0
      ? `Çevrimdışı mod • ${q.length} kayıt bekliyor (internet gelince otomatik gönderilir)`
      : "Çevrimdışı mod • Yoklama alabilirsiniz, internet gelince otomatik gönderilir";
    if (btn) btn.classList.add("hidden");
  } else {
    if (ico) ico.textContent = "⏳";
    txt.textContent = `İnternet geldi • ${q.length} bekleyen kayıt gönderilmeyi bekliyor`;
    if (btn) { btn.classList.remove("hidden"); btn.disabled = false; }
  }
}

async function flushOfflineSyncQueue(silent = false) {
  if (_offlineFlushBusy) return;
  if (!isSupabaseConfigured()) return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    updateOfflineSyncBanner(false);
    return;
  }

  const queue = getOfflineSyncQueue();
  if (!queue.length) {
    updateOfflineSyncBanner(false);
    return;
  }

  _offlineFlushBusy = true;
  updateOfflineSyncBanner(true);
  inFlightWrites++;
  let syncedCount = 0;

  try {
    const remaining = queue.slice();
    while (remaining.length > 0) {
      if (typeof navigator !== "undefined" && navigator.onLine === false) break;
      const job = remaining[0];
      try {
        if (job.type === "hafizlik") {
          const data = await sbRpc("save_attendance_batch", {
            p_date: job.date,
            p_group_id: job.groupId,
            p_records: job.records || []
          });
          if (!data || !data.ok) throw new Error((data && data.error) || "Hafızlık senkron hatası");
          applySavePayload({
            ym: data.ym || job.date.slice(0, 7),
            students: data.students || students,
            monthLogs: data.monthLogs
          }, job.date, job.records || [], job.groupId);
          void maybeTriggerWeeklyMissNotification("hafizlik", job.date, job.groupId, job.records || []);
          if (job.date === getTodayISO()) {
            void maybeTriggerDailyCompletionNotification("hafizlik", job.date);
          }
        } else if (job.type === "hazirlik_ezber") {
          const data = await sbRpc("save_hazirlik_ezber_batch", {
            p_date: job.date,
            p_records: job.records || []
          });
          if (!data || !data.ok) throw new Error((data && data.error) || "Hazırlık ezber senkron hatası");
          if (Array.isArray(data.monthLogs)) {
            mergeHazirlikEzberLogsForMonth(data.ym || job.date.slice(0, 7), data.monthLogs);
          }
          void maybeTriggerWeeklyMissNotification("hazirlik", job.date, job.groupId || "ALL", job.records || []);
          if (job.date === getTodayISO()) {
            void maybeTriggerDailyCompletionNotification("hazirlik", job.date);
          }
        } else if (job.type === "namaz") {
          const res = await sbRpc("save_prayer_batch", {
            p_date: job.date,
            p_records: job.records || []
          });
          if (!res || !res.ok) throw new Error((res && res.error) || "Namaz senkron hatası");
        }
        remaining.shift();
        syncedCount++;
        saveOfflineSyncQueue(remaining);
      } catch (err) {
        if (isLikelyNetworkError(err)) {
          break;
        } else {
          remaining.shift();
          saveOfflineSyncQueue(remaining);
        }
      }
    }

    if (syncedCount > 0) {
      historyLoaded = false;
      scheduleSaveBootSnapshot();
      if (!pageHome.classList.contains("hidden")) {
        renderMissingStudentsHome();
        renderMissingHazirlikEzberHome();
      }
      if (!silent) showToast(`✅ ${syncedCount} çevrimdışı kayıt sunucuya aktarıldı!`);
      else showToast(`☁️ ${syncedCount} çevrimdışı kayıt otomatik senkronize edildi`);
    }
  } finally {
    inFlightWrites--;
    _offlineFlushBusy = false;
    updateOfflineSyncBanner(false);
  }
}

if ($("offlineSyncNowBtn")) {
  $("offlineSyncNowBtn").addEventListener("click", () => { void flushOfflineSyncQueue(false); });
}
window.addEventListener("online", () => {
  updateOfflineSyncBanner(false);
  setTimeout(() => { void flushOfflineSyncQueue(false); }, 600);
});
window.addEventListener("offline", () => {
  updateOfflineSyncBanner(false);
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && navigator.onLine && getOfflineSyncQueue().length > 0) {
    void flushOfflineSyncQueue(true);
  }
});
setTimeout(() => { updateOfflineSyncBanner(false); }, 150);

// ============================================================================
// HAFTALIK 2x / 3x / 4x+ VERMEDİ ANLIK PUSH UYARISI (HAFIZLIK & HAZIRLIK EZBER)
// Hoca 'Kaydet'e bastığında o hafta (Pzt–Cmt) toplam Vermedi sayısı 2x, 3x veya 4x+'ya
// ulaşan talebeler için tüm cihazlara atomik (spamsız) toplu bildirim gönderir.
// ============================================================================
async function recordWeeklyMissMarkerAtomic(markerId, saveDate, meta) {
  try {
    const res = await sbRpc("record_daily_notification", {
      p_id: markerId,
      p_type: "weekly_miss_marker",
      p_date: saveDate,
      p_severity: "info",
      p_title: "",
      p_body: "",
      p_trend: "",
      p_meta: meta || {}
    });
    if (res && res.ok) return Boolean(res.inserted);
  } catch (_) {
    try {
      const ex = await sbFetch(`/notifications_log?id=eq.${encodeURIComponent(markerId)}&select=id`);
      if (Array.isArray(ex) && ex.length > 0) return false;
      await sbFetch("/notifications_log", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify([{
          id: markerId,
          notif_type: "weekly_miss_marker",
          notif_date: saveDate,
          severity: "info",
          title: "",
          body: "",
          trend_text: "",
          meta: meta || {}
        }])
      });
      return true;
    } catch (__) {
      return false;
    }
  }
  return false;
}

function isStatusVermedi(st) {
  const v = String(st || "").trim();
  return v === "Tidak Setor" || v === "Vermedi" || v === "Vermeyen";
}

function isStatusVerdi(st) {
  const v = String(st || "").trim();
  return v === "Setor" || v === "Verdi";
}

async function maybeTriggerWeeklyMissNotification(section, saveDate, groupId, records) {
  try {
    if (!isSupabaseConfigured() || !Array.isArray(records) || !records.length) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;

    const isHz = section === "hazirlik";
    const weekMon = getMondayISOForDate(saveDate);
    const weekSat = addDaysToISO(weekMon, 5);
    const prevSat = addDaysToISO(weekMon, -2);
    const curWeekMon = getMondayISOForDate(getTodayISO());
    // Yalnızca aktif haftanın kayıtları için anlık uyarı gönder
    if (weekMon !== curWeekMon) return;

    // DÜZELTME (v=ist73): Gerçek durum anahtarı "Tidak Setor" (eski sürümler için "Vermedi"/"Vermeyen" de desteklenir)
    const vermeyenRecs = records.filter(r => r && isStatusVermedi(r.status));
    if (!vermeyenRecs.length) return;

    // Ay başı haftalarında geçen Cumartesi (prevSat) önceki aya düşüyorsa o ayı da sessizce yükle
    const prevSatYm = prevSat.slice(0, 7);
    if (prevSatYm !== saveDate.slice(0, 7)) {
      if (!isHz && !loadedMonthsSet.has(prevSatYm)) {
        await ensureMonthLogsLoaded(prevSatYm, false).catch(() => {});
      } else if (isHz && !loadedHzEzberMonthsSet.has(prevSatYm)) {
        await ensureHazirlikEzberMonthLoaded(prevSatYm, false).catch(() => {});
      }
    }

    const logsSrc = isHz ? allHazirlikEzberLogs : allLogs;
    const newlyTriggered = [];

    for (const rec of vermeyenRecs) {
      const sid = String(rec.id || "").trim();
      if (!sid) continue;

      // Bu talebenin [prevSat .. weekSat] tarihlerindeki kayıtlarını haritala
      const statusByDate = {};
      for (let i = 0; i < logsSrc.length; i++) {
        const lg = logsSrc[i];
        if (!lg || String(lg.studentId) !== sid) continue;
        if (lg.date >= prevSat && lg.date <= weekSat && lg.status) {
          statusByDate[lg.date] = lg.status;
        }
      }
      statusByDate[saveDate] = rec.status || "Tidak Setor";

      // 1) Haftalık toplam Vermedi sayısı (SADECE Pzt..Cmt — her Pazartesi sıfırlanır)
      let weeklyTotal = 0;
      let dScan = weekMon;
      while (dScan <= weekSat) {
        if (isStatusVermedi(statusByDate[dScan])) weeklyTotal++;
        dScan = addDaysToISO(dScan, 1);
      }

      // 2) Kesintisiz üst üste Vermedi sayısı (saveDate'ten geriye weekMon'a VE ileriye weekSat'a)
      //    - Setor (Verdi): zinciri KIRAR
      //    - Izin / Sakit (Hasta) / tatil / Pazar / boş gün: GEÇİLİR (dilewati saja)
      let streak = 0;
      let brokenBack = false;
      let curIso = saveDate;
      while (curIso >= weekMon) {
        const st = statusByDate[curIso];
        if (isStatusVermedi(st)) {
          streak++;
        } else if (isStatusVerdi(st)) {
          brokenBack = true;
          break;
        }
        curIso = addDaysToISO(curIso, -1);
      }

      // Geriye dönük düzeltmelerde (ör. Perşembe girildikten sonra Çarşamba girilirse) ileri zinciri de say
      let fwdIso = addDaysToISO(saveDate, 1);
      while (fwdIso <= weekSat) {
        const st = statusByDate[fwdIso];
        if (isStatusVermedi(st)) {
          streak++;
        } else if (isStatusVerdi(st)) {
          break;
        }
        fwdIso = addDaysToISO(fwdIso, 1);
      }

      // 3) Haftalar arası geçiş KURALI:
      //    Yalnızca geçen Cumartesi (prevSat) VE bu Pazartesi (weekMon) İKİSİ BİRDEN Vermedi ise
      //    Cumartesi 1 gün köprü olarak eklenir; Cuma ve öncesi her hafta sıfırlanır.
      if (!brokenBack && isStatusVermedi(statusByDate[weekMon]) && isStatusVermedi(statusByDate[prevSat])) {
        streak += 1;
      }

      // 4) Hangi seviye tetiklenecek?
      //    - 4+ gün üst üste          -> 🆘 ACİL DURUM (E4, E5, ...)
      //    - 3 gün üst üste           -> 🚨 3 Gün Üst Üste (S3)
      //    - Haftada toplam 3x+       -> 🚨 Bu Hafta 3x/4x+ Vermedi (W3, W4, ...)
      //    - 2 gün üst üste           -> ⚠️ 2 Gün Üst Üste (S2)
      //    - (Aralıklı 2x -> BİLDİRİM YOK)
      let trigKind = null;
      let trigVal = 0;
      if (streak >= 4) {
        trigKind = "E";
        trigVal = streak;
      } else if (streak === 3) {
        trigKind = "S";
        trigVal = 3;
      } else if (weeklyTotal >= 3) {
        trigKind = "W";
        trigVal = weeklyTotal;
      } else if (streak === 2) {
        trigKind = "S";
        trigVal = 2;
      } else {
        continue;
      }

      const prefix = `wmiss_m_${isHz ? "hz" : "haf"}_${weekMon}_${sid}`;
      const markerId = `${prefix}_${trigKind}${trigVal}`;
      const isFresh = await recordWeeklyMissMarkerAtomic(markerId, saveDate, {
        section, weekMon, studentId: sid, streak, weeklyTotal, trigKind, trigVal
      });

      if (isFresh) {
        if ((trigKind === "S" || trigKind === "E") && weeklyTotal >= 3) {
          void recordWeeklyMissMarkerAtomic(`${prefix}_W${weeklyTotal}`, saveDate, {
            section, weekMon, studentId: sid, syncedWith: markerId
          });
        }

        const gId = isHz ? (rec.groupId || groupId || "Hazırlık") : (groupId || "");
        const gObj = groups.find(g => g.id === gId);
        const gTitle = gObj ? (gObj.title || gObj.id) : (isHz ? "Hazırlık" : gId);
        newlyTriggered.push({
          id: sid,
          name: String(rec.name || sid).trim(),
          groupTitle: gTitle,
          streak,
          weeklyTotal,
          trigKind,
          trigVal
        });
      }
    }

    if (!newlyTriggered.length) return;

    const prio = (x) => (x.trigKind === "E" ? 400 + x.trigVal : (x.trigKind === "S" && x.trigVal >= 3 ? 300 : (x.trigKind === "W" ? 200 + x.trigVal : 100)));
    newlyTriggered.sort((a, b) => prio(b) - prio(a) || a.name.localeCompare(b.name));

    const top = newlyTriggered[0];
    const isEmergency = top.trigKind === "E";
    const noun = isHz ? "ezber" : "ders";
    const nounCap = isHz ? "Ezber" : "Ders";
    const secLabel = isHz ? "Hazırlık Ezber" : "Hafızlık";
    const grpSet = Array.from(new Set(newlyTriggered.map(x => x.groupTitle).filter(Boolean)));
    const grpLabel = grpSet.length === 1 ? grpSet[0] : secLabel;

    let sev = "medium";
    let title = "";
    let body = "";
    let trendText = "";

    const fmtOneItem = (x) => {
      if (x.trigKind === "E") return `${x.name} (${x.streak} gün üst üste - ACİL)`;
      if (x.trigKind === "S") return `${x.name} (${x.streak} gün üst üste)`;
      return `${x.name} (bu hafta ${x.weeklyTotal}x)`;
    };

    if (isEmergency) {
      sev = "high";
      title = newlyTriggered.length === 1
        ? `🆘 ACİL DURUM • ${top.streak} Gün Üst Üste ${nounCap} Vermedi (${grpLabel})`
        : `🆘 ACİL DURUM • Üst Üste ${nounCap} Vermeyenler (${newlyTriggered.length} Kişi • ${grpLabel})`;
      body = newlyTriggered.length === 1
        ? `ACİL TAKİP: ${top.name} tam ${top.streak} gündür üst üste ${noun} vermedi! (${grpLabel})`
        : `ACİL TAKİP (${grpLabel}): ${newlyTriggered.map(fmtOneItem).join(", ")}.`;
      trendText = `🆘 Acil durum uyarısı • ${formatShortDateRangeTr(weekMon, addDaysToISO(weekMon, 6))}`;
    } else if (top.trigKind === "S" && top.trigVal === 3) {
      sev = "high";
      title = newlyTriggered.length === 1
        ? `🚨 3 Gün Üst Üste ${nounCap} Vermedi • ${grpLabel}`
        : `🚨 3 Gün Üst Üste ${nounCap} Vermeyenler (${newlyTriggered.length} Kişi) • ${grpLabel}`;
      body = newlyTriggered.length === 1
        ? `${top.name} 3 gün üst üste ${noun} vermedi! (${grpLabel})`
        : `Üst üste ${noun} vermeyenler (${grpLabel}): ${newlyTriggered.map(fmtOneItem).join(", ")}.`;
      trendText = `Haftalık yüksek uyarı • ${formatShortDateRangeTr(weekMon, addDaysToISO(weekMon, 6))}`;
    } else if (top.trigKind === "W") {
      sev = "high";
      title = newlyTriggered.length === 1
        ? `🚨 Bu Hafta ${top.weeklyTotal}x ${nounCap} Vermedi • ${grpLabel}`
        : `🚨 Bu Hafta ${top.weeklyTotal}x+ ${nounCap} Vermeyenler (${newlyTriggered.length} Kişi) • ${grpLabel}`;
      body = newlyTriggered.length === 1
        ? `${top.name} bu hafta toplam ${top.weeklyTotal} kez ${noun} vermedi! (${grpLabel})`
        : `Bu hafta ${noun} vermeyenler (${grpLabel}): ${newlyTriggered.map(fmtOneItem).join(", ")}.`;
      trendText = `Haftalık takip • ${formatShortDateRangeTr(weekMon, addDaysToISO(weekMon, 6))}`;
    } else {
      sev = "medium";
      title = newlyTriggered.length === 1
        ? `⚠️ 2 Gün Üst Üste ${nounCap} Vermedi • ${grpLabel}`
        : `⚠️ 2 Gün Üst Üste ${nounCap} Vermeyenler (${newlyTriggered.length} Kişi) • ${grpLabel}`;
      body = newlyTriggered.length === 1
        ? `${top.name} 2 gün üst üste ${noun} vermedi! (${grpLabel})`
        : `2 gün üst üste ${noun} vermeyenler (${grpLabel}): ${newlyTriggered.map(fmtOneItem).join(", ")}.`;
      trendText = `Üst üste erken uyarı • ${formatShortDateRangeTr(weekMon, addDaysToISO(weekMon, 6))}`;
    }

    const notifType = isHz ? "hazirlik_weekly_miss" : "hafizlik_weekly_miss";
    const pushId = `wmiss_p_${isHz ? "hz" : "haf"}_${saveDate}_${String(groupId || "ALL").replace(/[^a-zA-Z0-9_-]/g, "")}_${Date.now()}`;
    const metaPayload = { weekMon, groupLabel: grpLabel, urgent: isEmergency, students: newlyTriggered };

    await sbRpc("record_daily_notification", {
      p_id: pushId,
      p_type: notifType,
      p_date: saveDate,
      p_severity: sev,
      p_title: title,
      p_body: body,
      p_trend: trendText,
      p_meta: metaPayload
    }).catch(async () => {
      await sbFetch("/notifications_log", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify([{
          id: pushId,
          notif_type: notifType,
          notif_date: saveDate,
          severity: sev,
          title,
          body,
          trend_text: trendText,
          meta: metaPayload
        }])
      }).catch(() => {});
    });

    notificationsLog = [
      {
        id: pushId,
        notifType,
        notifDate: saveDate,
        severity: sev,
        title,
        body,
        trendText,
        meta: metaPayload,
        createdAt: new Date().toISOString()
      },
      ...notificationsLog
    ].slice(0, 25);
    scheduleSaveBootSnapshot();
    updateHomeNotifBadge();
    showForegroundPushBanner(title, body, isEmergency);

    if (VAPID_PUBLIC_KEY && PUSH_FUNCTION_URL) {
      fetch(PUSH_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ action: "dispatch_daily", notifId: pushId })
      }).catch(err => {
        console.warn("Weekly miss push dispatch error:", err);
      });
    }
  } catch (err) {
    console.warn("maybeTriggerWeeklyMissNotification error:", err);
  }
}

// ============================================================================
// ÖN PLAN KAYAN BİLDİRİM BANNERI & TEK DOKUNUŞ SW YENİLEYİCİ (v=ist73)
// ============================================================================
let _pfbHideTimer = null;

function hideForegroundPushBanner() {
  const b = $("pushFloatBanner");
  if (b) b.classList.add("hidden");
  clearTimeout(_pfbHideTimer);
}

function showForegroundPushBanner(title, body, isUrgent = false) {
  const b = $("pushFloatBanner");
  if (!b) return;
  if ($("pfbTitle")) $("pfbTitle").textContent = title || "Jhenaidah Farukiye";
  if ($("pfbText")) $("pfbText").textContent = body || "";
  b.classList.toggle("is-urgent", Boolean(isUrgent));
  b.classList.remove("hidden");
  clearTimeout(_pfbHideTimer);
  _pfbHideTimer = setTimeout(() => { hideForegroundPushBanner(); }, isUrgent ? 9500 : 6000);
}

if ($("pfbCloseBtn")) {
  $("pfbCloseBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    hideForegroundPushBanner();
  });
}
if ($("pushFloatBanner")) {
  $("pushFloatBanner").addEventListener("click", () => {
    hideForegroundPushBanner();
    openNotifSheet();
  });
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (event) => {
    const d = event.data;
    if (d && d.type === "FARUKIYE_PUSH_RECEIVED" && d.payload) {
      showForegroundPushBanner(d.payload.title, d.payload.body, Boolean(d.payload.urgent));
      updateHomeNotifBadge();
    } else if (d && d.type === "FARUKIYE_SW_UPDATED" && d.version) {
      try {
        const key = "farukiye_reloaded_" + d.version;
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          window.location.reload();
        }
      } catch (_) {}
    }
  });
}

if ($("refreshSwBtn")) {
  $("refreshSwBtn").addEventListener("click", async () => {
    const btn = $("refreshSwBtn");
    btn.disabled = true;
    setPushInlineStatus("⏳ Bildirim motoru ve ikon önbelleği güncelleniyor...", "info");
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k).catch(() => {})));
      }
      _swRegCache = null;
      const reg = await ensurePushServiceWorker(true);
      const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
      if (sub) await syncPushSubscriptionToServer(sub, false);
      setPushInlineStatus("✅ Bildirim motoru (v=ist73) ve DAİMİ ikonu yenilendi! Şimdi 🧪 Test butonuna basabilirsiniz.", "ok");
      showToast("✅ Bildirim motoru yenilendi!");
    } catch (err) {
      setPushInlineStatus("⚠️ Yenileme hatası: " + (err.message || err), "err");
    } finally {
      btn.disabled = false;
    }
  });
}



// ============================================================================
// ÇİFT GÜVENCELİ OTOMATİK PLANLI BİLDİRİM KORUMASI (v=ist39 — Catch-Up Fail-Safe)
// GitHub Actions cron gecikse veya devre dışı kalsa bile, ilgili saat (09:00 / 14:00 / 15:00 BDT)
// geçtikten sonra herhangi bir hoca uygulamayı açtığında, o günün henüz gönderilmemiş
// planlı bildirimi atomik olarak (yalnızca 1 kez, spamsız) tüm cihazlara gönderilir!
// ============================================================================
let _lastScheduledCatchupCheckMs = 0;

function getExpectedDueScheduledIdsNow() {
  const bdt = getBangladeshNowInfo();
  const ids = [];
  if (bdt.dow === 1) {
    if (bdt.hour >= 9) ids.push(`sohbet_mon_${bdt.iso}`);
    if (bdt.hour >= 14) ids.push(`asir_mon_${bdt.iso}`);
  } else if (bdt.dow === 2) {
    if (bdt.hour >= 14) ids.push(`asir_tue_${bdt.iso}`);
  } else if (bdt.dow === 3) {
    if (bdt.hour >= 9) ids.push(`sohbet_wed_${bdt.iso}`);
  } else if (bdt.dow === 4) {
    if (bdt.hour >= 14) ids.push(`asir_thu_${bdt.iso}`);
    if (bdt.hour >= 15) ids.push(`burde_thu_${bdt.iso}`);
  } else if (bdt.dow === 5) {
    if (bdt.hour >= 14) ids.push(`asir_fri_${bdt.iso}`);
  } else if (bdt.dow === 6) {
    if (bdt.hour >= 14) ids.push(`hadis_sat_${bdt.iso}`);
  }
  return ids;
}

async function checkAndDispatchDueScheduledReminders() {
  try {
    if (!isSupabaseConfigured() || !VAPID_PUBLIC_KEY || !PUSH_FUNCTION_URL) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    if (Date.now() - _lastScheduledCatchupCheckMs < 4 * 60 * 1000) return;

    const dueIds = getExpectedDueScheduledIdsNow();
    if (!dueIds.length) return;

    const knownIds = new Set((notificationsLog || []).map(n => n.id));
    const missingAny = dueIds.some(id => !knownIds.has(id));
    if (!missingAny) return;

    _lastScheduledCatchupCheckMs = Date.now();
    const res = await fetch(PUSH_FUNCTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({ action: "scheduled_catchup" })
    });
    if (res.ok) {
      const rows = await sbFetch("/notifications_log?notif_type=neq.weekly_miss_marker&select=id,notif_type,notif_date,severity,title,body,trend_text,meta,created_at&order=created_at.desc&limit=25").catch(() => null);
      if (Array.isArray(rows)) {
        notificationsLog = rows.map(n => ({
          id: String(n.id || "").trim(),
          notifType: String(n.notif_type || "info").trim(),
          notifDate: String(n.notif_date || "").slice(0, 10),
          severity: String(n.severity || "info").trim(),
          title: String(n.title || "").trim(),
          body: String(n.body || "").trim(),
          trendText: String(n.trend_text || "").trim(),
          meta: (n.meta && typeof n.meta === "object") ? n.meta : {},
          createdAt: String(n.created_at || "")
        })).filter(n => n.id && n.title && n.notifType !== "weekly_miss_marker");
        updateHomeNotifBadge();
      }
    }
  } catch (_) {}
}

// Uygulama açıldığında ve ön plana geldiğinde 0ms gecikmesiz arka plan kontrolü
window.addEventListener("load", () => {
  setTimeout(() => { void checkAndDispatchDueScheduledReminders(); }, 2500);
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    setTimeout(() => { void checkAndDispatchDueScheduledReminders(); }, 1500);
  }
});

// Yönetici -> Manevi sekmesindeki "🧪 Manevi Test" butonu (sadece bu cihaza gönderir)
if ($("testManeviPushBtn")) {
  $("testManeviPushBtn").addEventListener("click", async () => {
    const btn = $("testManeviPushBtn");
    btn.disabled = true;
    setManeviAdminHint("maneviConfigStatus", "⏳ Bu cihaza Manevi Program test bildirimi gönderiliyor...", "info");
    try {
      const sub = await getCurrentPushSubscription();
      if (!sub || !PUSH_FUNCTION_URL) {
        throw new Error("Önce sağ üstteki 🔔 menüsünden bildirimleri açmalısınız.");
      }
      await syncPushSubscriptionToServer(sub, false);
      const bdt = getBangladeshNowInfo();
      const slotHint = bdt.dow === 4 ? "burde_thu" : (bdt.dow === 1 || bdt.dow === 3 ? "sohbet" : (bdt.dow === 2 ? "asir_sali" : (bdt.dow === 5 ? "asir_cuma" : "")));
      const res = await fetch(PUSH_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ action: "test_manevi_single", endpoint: sub.endpoint, slot: slotHint })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setManeviAdminHint("maneviConfigStatus", "✅ Manevi Program test bildirimi başarıyla bu cihaza gönderildi!", "ok");
      showToast("🔔 Manevi test bildirimi gönderildi!");
    } catch (err) {
      setManeviAdminHint("maneviConfigStatus", "⚠️ Test hatası: " + (err.message || err), "err");
    } finally {
      btn.disabled = false;
    }
  });
}



// ============================================================================
// %100 YEREL FOTOĞRAF SIKIŞTIRICI & YÖNETİCİ 📺 TV PANOSU KONTROL MOTORU (v=ist73)
// Profil fotoğraflarını 240x240 kare (~18 KB), TV galeri fotoğraflarını 960px (~55 KB)
// olarak telefonun tarayıcısında sıkıştırır; dış sunucuya asla göndermez.
// ============================================================================
function compressImageFileToDataUrl(file, maxW = 240, maxH = 240, quality = 0.78, squareCrop = true) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Geçersiz görsel dosyası"));
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          let dw = maxW, dh = maxH;
          if (squareCrop) {
            const side = Math.min(img.width, img.height);
            sx = Math.round((img.width - side) / 2);
            sy = Math.round((img.height - side) * 0.25);
            sw = side;
            sh = side;
          } else {
            const scale = Math.min(1, maxW / img.width, maxH / img.height);
            dw = Math.max(1, Math.round(img.width * scale));
            dh = Math.max(1, Math.round(img.height * scale));
          }
          canvas.width = dw;
          canvas.height = dh;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#0a2640";
          ctx.fillRect(0, 0, dw, dh);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

let tvAdminConfig = {
  access_key: "farukiye",
  theme: "gece",
  anim_mode: "acik",
  slide_sec: 16,
  race_mode: "f1",
  vermedi_style: "dramatic",
  ticker_text: "",
  hadis_ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
  hadis_tr: "Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.",
  hadis_bn: "তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে কুরআন শিখে এবং অন্যকে শিখায়।",
  gallery: [],
  special_video_url: "",
  special_video_title: "🏆 Haftanın Özel Tebrik Videosu",
  special_video_muted: true,
  enabled_slides: {
    today: true, race: true, stars: true, redzone: true,
    weekly: true, hadis_gallery: true, manevi: true, video: true
  }
};
let _tvAdminLoaded = false;

function buildTvShareUrl(key) {
  const base = new URL("tv.html", window.location.href).href.split("?")[0];
  const k = String(key || "").trim();
  return k ? `${base}?k=${encodeURIComponent(k)}` : base;
}

function renderTvGalleryAdminList() {
  const box = $("tvGalleryAdminList");
  if (!box) return;
  const list = Array.isArray(tvAdminConfig.gallery) ? tvAdminConfig.gallery : [];
  if (!list.length) {
    box.innerHTML = `<div class="privacy-mini-note" style="grid-column:1/-1;">Henüz galeri fotoğrafı eklenmedi. TV varsayılan olarak medrese fotoğrafını gösterir.</div>`;
    return;
  }
  box.innerHTML = list.map((g, idx) => `
    <div class="tv-gal-item" data-gal-idx="${idx}">
      <img src="${escHtml(g.img)}" alt="" />
      <div class="tv-gal-item-foot">
        <input type="text" class="tv-gal-cap" value="${escHtml(g.caption || "")}" placeholder="Fotoğraf açıklaması..." />
        <button type="button" class="t-photo-del-btn tv-gal-del" title="Sil">🗑️</button>
      </div>
    </div>
  `).join("");
}

function populateYoneticiTvFields() {
  const c = tvAdminConfig;
  if ($("tvAccessKeyInput")) $("tvAccessKeyInput").value = c.access_key || "";
  if ($("tvShareUrlInput")) $("tvShareUrlInput").value = buildTvShareUrl(c.access_key);
  if ($("tvSlideSecSelect")) $("tvSlideSecSelect").value = String(c.slide_sec || 16);
  if ($("tvThemeSelect")) $("tvThemeSelect").value = c.theme || "gece";
  if ($("tvAnimModeSelect")) $("tvAnimModeSelect").value = c.anim_mode || "acik";
  if ($("tvRaceModeSelect")) $("tvRaceModeSelect").value = c.race_mode || "f1";
  if ($("tvVermediStyleSelect")) $("tvVermediStyleSelect").value = c.vermedi_style || "dramatic";
  if ($("tvTickerInput")) $("tvTickerInput").value = c.ticker_text || "";
  if ($("tvHadisArInput")) $("tvHadisArInput").value = c.hadis_ar || "";
  if ($("tvHadisTrInput")) $("tvHadisTrInput").value = c.hadis_tr || "";
  if ($("tvHadisBnInput")) $("tvHadisBnInput").value = c.hadis_bn || "";
  if ($("tvVideoTitleInput")) $("tvVideoTitleInput").value = c.special_video_title || "";
  if ($("tvVideoUrlInput")) $("tvVideoUrlInput").value = c.special_video_url || "";
  if ($("tvVideoMutedChk")) $("tvVideoMutedChk").checked = c.special_video_muted !== false;

  const en = c.enabled_slides || {};
  if ($("tvSlideTodayChk")) $("tvSlideTodayChk").checked = en.today !== false;
  if ($("tvSlideRaceChk")) $("tvSlideRaceChk").checked = en.race !== false;
  if ($("tvSlideStarsChk")) $("tvSlideStarsChk").checked = en.stars !== false;
  if ($("tvSlideRedzoneChk")) $("tvSlideRedzoneChk").checked = en.redzone !== false;
  if ($("tvSlideWeeklyChk")) $("tvSlideWeeklyChk").checked = en.weekly !== false;
  if ($("tvSlideHadisChk")) $("tvSlideHadisChk").checked = en.hadis !== undefined ? en.hadis !== false : (en.hadis_gallery !== false);
  if ($("tvSlideGalleryChk")) $("tvSlideGalleryChk").checked = en.gallery !== undefined ? en.gallery !== false : (en.hadis_gallery !== false);
  if ($("tvSlideManeviChk")) $("tvSlideManeviChk").checked = en.manevi !== false;
  if ($("tvSlideVideoChk")) $("tvSlideVideoChk").checked = en.video !== false;

  renderTvGalleryAdminList();
}

async function openAndLoadYoneticiTvTab() {
  populateYoneticiTvFields();
  if (!isSupabaseConfigured() || _tvAdminLoaded) return;
  try {
    const rows = await sbFetch("/tv_config?id=eq.main&select=*");
    if (Array.isArray(rows) && rows[0]) {
      tvAdminConfig = { ...tvAdminConfig, ...rows[0] };
      if (!Array.isArray(tvAdminConfig.gallery)) tvAdminConfig.gallery = [];
      if (!tvAdminConfig.enabled_slides || typeof tvAdminConfig.enabled_slides !== "object") {
        tvAdminConfig.enabled_slides = { today: true, race: true, stars: true, redzone: true, weekly: true, hadis_gallery: true, manevi: true, video: true };
      }
      _tvAdminLoaded = true;
      populateYoneticiTvFields();
    }
  } catch (_) {}
}

function collectTvConfigFromDom() {
  const galBox = $("tvGalleryAdminList");
  if (galBox) {
    galBox.querySelectorAll(".tv-gal-item").forEach((el) => {
      const idx = Number(el.getAttribute("data-gal-idx"));
      const cap = el.querySelector(".tv-gal-cap");
      if (Number.isFinite(idx) && tvAdminConfig.gallery[idx] && cap) {
        tvAdminConfig.gallery[idx].caption = cap.value.trim();
      }
    });
  }
  const _prevMetaKeep53 = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta && typeof tvAdminConfig.enabled_slides._meta === "object")
    ? { ...tvAdminConfig.enabled_slides._meta } : {};
  tvAdminConfig = {
    id: "main",
    access_key: ($("tvAccessKeyInput") && $("tvAccessKeyInput").value.trim()) || "",
    theme: ($("tvThemeSelect") && $("tvThemeSelect").value) || "gece",
    anim_mode: ($("tvAnimModeSelect") && $("tvAnimModeSelect").value) || "acik",
    slide_sec: Number(($("tvSlideSecSelect") && $("tvSlideSecSelect").value) || 16) || 16,
    race_mode: ($("tvRaceModeSelect") && $("tvRaceModeSelect").value) || "f1",
    vermedi_style: ($("tvVermediStyleSelect") && $("tvVermediStyleSelect").value) || "dramatic",
    ticker_text: ($("tvTickerInput") && $("tvTickerInput").value.trim()) || "",
    hadis_ar: ($("tvHadisArInput") && $("tvHadisArInput").value.trim()) || "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    hadis_tr: ($("tvHadisTrInput") && $("tvHadisTrInput").value.trim()) || "",
    hadis_bn: ($("tvHadisBnInput") && $("tvHadisBnInput").value.trim()) || "",
    gallery: (tvAdminConfig.gallery || []).slice(0, 8),
    special_video_title: ($("tvVideoTitleInput") && $("tvVideoTitleInput").value.trim()) || "🏆 Haftanın Özel Tebrik Videosu",
    special_video_url: ($("tvVideoUrlInput") && $("tvVideoUrlInput").value.trim()) || "",
    special_video_muted: $("tvVideoMutedChk") ? Boolean($("tvVideoMutedChk").checked) : true,
    enabled_slides: {
      today: $("tvSlideTodayChk") ? Boolean($("tvSlideTodayChk").checked) : true,
      race: $("tvSlideRaceChk") ? Boolean($("tvSlideRaceChk").checked) : true,
      stars: $("tvSlideStarsChk") ? Boolean($("tvSlideStarsChk").checked) : true,
      redzone: $("tvSlideRedzoneChk") ? Boolean($("tvSlideRedzoneChk").checked) : true,
      weekly: $("tvSlideWeeklyChk") ? Boolean($("tvSlideWeeklyChk").checked) : true,
      hadis: $("tvSlideHadisChk") ? Boolean($("tvSlideHadisChk").checked) : true,
      gallery: $("tvSlideGalleryChk") ? Boolean($("tvSlideGalleryChk").checked) : true,
      manevi: $("tvSlideManeviChk") ? Boolean($("tvSlideManeviChk").checked) : true,
      video: $("tvSlideVideoChk") ? Boolean($("tvSlideVideoChk").checked) : true,
      _meta: _prevMetaKeep53
    }
  };
  return tvAdminConfig;
}

if ($("tvAccessKeyInput")) {
  $("tvAccessKeyInput").addEventListener("input", (e) => {
    if ($("tvShareUrlInput")) $("tvShareUrlInput").value = buildTvShareUrl(e.target.value);
  });
}
if ($("copyTvUrlBtn")) {
  $("copyTvUrlBtn").addEventListener("click", async () => {
    const u = ($("tvShareUrlInput") && $("tvShareUrlInput").value) || buildTvShareUrl(tvAdminConfig.access_key);
    try {
      await navigator.clipboard.writeText(u);
      showToast("📋 Smart TV linki kopyalandı!");
    } catch (_) {
      showToast("Link kopyalanamadı");
    }
  });
}
if ($("openTvPreviewBtn")) {
  $("openTvPreviewBtn").addEventListener("click", () => {
    const u = ($("tvShareUrlInput") && $("tvShareUrlInput").value) || buildTvShareUrl(tvAdminConfig.access_key);
    window.open(u, "_blank", "noopener,noreferrer");
  });
}
if ($("tvGalleryFileInput")) {
  $("tvGalleryFileInput").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    collectTvConfigFromDom();
    const remain = Math.max(0, 8 - tvAdminConfig.gallery.length);
    if (remain <= 0) {
      showToast("⚠️ Galeri en fazla 8 fotoğraf alabilir. Önce birini silin.");
      return;
    }
    for (const f of files.slice(0, remain)) {
      try {
        const dataUrl = await compressImageFileToDataUrl(f, 960, 640, 0.78, false);
        tvAdminConfig.gallery.push({
          id: `gal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          img: dataUrl,
          caption: "Jhenaidah Farukiye • Medrese Anısı"
        });
      } catch (_) {}
    }
    e.target.value = "";
    renderTvGalleryAdminList();
    showToast("📸 Fotoğraf eklendi — kaydetmeyi unutmayın!");
  });
}
if ($("tvGalleryAdminList")) {
  $("tvGalleryAdminList").addEventListener("click", (e) => {
    const del = e.target.closest(".tv-gal-del");
    if (!del) return;
    const item = del.closest(".tv-gal-item");
    if (!item) return;
    collectTvConfigFromDom();
    const idx = Number(item.getAttribute("data-gal-idx"));
    if (Number.isFinite(idx)) {
      tvAdminConfig.gallery.splice(idx, 1);
      renderTvGalleryAdminList();
    }
  });
}
if ($("saveTvConfigBtn")) {
  $("saveTvConfigBtn").addEventListener("click", async () => {
    const cfg = collectTvConfigFromDom();
    if (!isSupabaseConfigured()) {
      showToast("Supabase ayarlanmamış.");
      return;
    }
    const btn = $("saveTvConfigBtn");
    btn.disabled = true;
    setManeviAdminHint("tvConfigStatus", "⏳ Smart TV ayarları sunucuya kaydediliyor...", "info");
    inFlightWrites++;
    try {
      await persistTvConfigSafe45(cfg);
      _tvAdminLoaded = true;
      setManeviAdminHint("tvConfigStatus", "✅ Smart TV ayarları kaydedildi! TV ekranı 45 saniye içinde otomatik güncellenecektir.", "ok");
      playAllahRaziOlsun();
      showToast("✅ TV Panosu ayarları kaydedildi");
    } catch (err) {
      setManeviAdminHint("tvConfigStatus", "⚠️ Kaydedilemedi (SQL patch ist31->ist41 çalıştırıldı mı?): " + (err.message || err), "err");
    } finally {
      inFlightWrites--;
      btn.disabled = false;
    }
  });
}


// ============================================================================
// v=ist46 MODÜLÜ:
// 1) Android Geri Tuşu (History API + Çift Bas Çık) & iPhone Yüzen Akıllı Geri + Sol Kenar Kaydırma
// 2) Sade Hızlı Özel Dersler Kartı (Türkçe Pzt / İlmihal Çar / Kıraat Prş-Cum • 14:30 + Cmt)
//    + Otomatik Namaz (Hafta İçi: Medrese Programı | Hafta Sonu: Jhenaidah Genel Vakitleri)
// 3) Yönetici -> TV Panosu: Auto-Tema, Slayt Sırası (↑/↓), Aylık 10 Türkçe Kelime Excel/CSV
// ============================================================================
const TV_DEFAULT_ORDER_45 = ["today", "morning", "weekly_arena", "monthly_recap", "race", "stars", "streak", "hijri", "hadis", "gallery", "vocab", "weekly", "redzone", "manevi", "video"];
const TV_SLIDE_LABELS_45 = {
  today: "📊 Bugün Canlı Durum",
  morning: "🌅 Sabahın İlkleri (İlk Verenler)",
  weekly_arena: "⚡ Haftalık Gelişim Arenası",
  monthly_recap: "🏆 Ayın Özeti (1–7. Gün Özel)",
  race: "🏎️ Haftalık Grup Yarışı",
  stars: "🏆 Haftanın Yıldızları",
  streak: "🔥 En Uzun Seri (30 Gün)",
  hijri: "🌙 Hicri Takvim (Cosmic Lunar 3D)",
  hadis: "۞ Haftalık Hadis-i Şerif",
  gallery: "📸 Medrese Anıları (Kolaj)",
  vocab: "🔤 Haftanın 10 Türkçe Kelimesi",
  weekly: "🚨 Bu Hafta Vermeyenler",
  redzone: "⚡ Kırmızı Bölge (ARANIYOR)",
  manevi: "🎙️ Haftalık Manevi Program",
  video: "🎬 Özel Tebrik / AI Videosu"
};
const WEEKDAY_NAMAZ_46 = [
  { name: "Sabah", time: "05:30" },
  { name: "Öğlen", time: "13:50" },
  { name: "İkindi", time: "16:15" },
  { name: "Akşam", time: "17:35" },
  { name: "Yatsı", time: "19:55" }
];
const WEEKDAY_SLOTS_46 = [
  { start: "06:10", end: "07:25" }, { start: "08:20", end: "09:50" },
  { start: "10:20", end: "10:50" }, { start: "10:50", end: "12:20" },
  { start: "14:55", end: "15:40" }, { start: "15:40", end: "16:15" },
  { start: "16:35", end: "17:05" }, { start: "18:15", end: "19:55" }
];
const TV_DEFAULT_SCHEDULE_46 = {
  specials: [
    { id: "sp_turkce", title: "Türkçe Dersi", days: [1], start: "14:30", durMin: 45 },
    { id: "sp_ilmihal", title: "İlmihal Dersi", days: [3], start: "14:30", durMin: 45 },
    { id: "sp_kiraat", title: "Kıraat Dersi", days: [4, 5], start: "14:30", durMin: 45 }
  ],
  saturday: { enabled: true, title: "Hafta Sonu Dersi", start: "14:30", durMin: 45 },
  overrides: {}
};
const DAY_CHIPS_46 = [
  { dow: 1, lbl: "Pzt" }, { dow: 2, lbl: "Sal" }, { dow: 3, lbl: "Çar" },
  { dow: 4, lbl: "Prş" }, { dow: 5, lbl: "Cum" }, { dow: 6, lbl: "Cmt" }
];

let tvScheduleState45 = JSON.parse(JSON.stringify(TV_DEFAULT_SCHEDULE_46));
let tvVocabItems45 = [];
let tvVocabMonth45 = "";
let tvSlideOrder45 = TV_DEFAULT_ORDER_45.slice();
let _tvMetaBootLoaded45 = false;

function calcWeekendPrayersLocal46(y, m1, d) {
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

function ensureTvMetaHydrated45() {
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides && typeof tvAdminConfig.enabled_slides === "object") ? tvAdminConfig.enabled_slides : {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};

  const ps = (tvAdminConfig.program_schedule && typeof tvAdminConfig.program_schedule === "object")
    ? tvAdminConfig.program_schedule
    : ((meta.program_schedule && typeof meta.program_schedule === "object") ? meta.program_schedule : null);
  if (ps && Array.isArray(ps.specials) && ps.specials.length) {
    tvScheduleState45 = {
      specials: ps.specials,
      saturday: ps.saturday && typeof ps.saturday === "object" ? ps.saturday : JSON.parse(JSON.stringify(TV_DEFAULT_SCHEDULE_46.saturday)),
      overrides: (ps.overrides && typeof ps.overrides === "object") ? ps.overrides : {}
    };
  }

  const vi = Array.isArray(tvAdminConfig.vocab_items) && tvAdminConfig.vocab_items.length
    ? tvAdminConfig.vocab_items : (Array.isArray(meta.vocab_items) ? meta.vocab_items : []);
  if (vi.length) tvVocabItems45 = vi;
  tvVocabMonth45 = String(tvAdminConfig.vocab_month || meta.vocab_month || "");

  const so = Array.isArray(tvAdminConfig.slide_order) && tvAdminConfig.slide_order.length
    ? tvAdminConfig.slide_order : (Array.isArray(meta.slide_order) && meta.slide_order.length ? meta.slide_order : TV_DEFAULT_ORDER_45);
  tvSlideOrder45 = so.filter(k => TV_SLIDE_LABELS_45[k]);
  TV_DEFAULT_ORDER_45.forEach(k => { if (!tvSlideOrder45.includes(k)) tvSlideOrder45.push(k); });
}

function packTvMetaIntoConfig45(cfg, readDom = false) {
  const out = { ...cfg };
  const en = { ...(out.enabled_slides || {}) };
  const keepMeta = (en._meta && typeof en._meta === "object") ? { ...en._meta } : {};
  if (readDom && $("tvSlideVocabChk")) en.vocab = Boolean($("tvSlideVocabChk").checked);
  else if (en.vocab === undefined) en.vocab = true;
  const autoTheme = (readDom && $("tvAutoThemeChk")) ? Boolean($("tvAutoThemeChk").checked) : Boolean(out.auto_theme !== undefined ? out.auto_theme : keepMeta.auto_theme);
  en._meta = {
    ...keepMeta,
    auto_theme: autoTheme,
    slide_order: tvSlideOrder45.slice(),
    vocab_month: tvVocabMonth45,
    vocab_items: tvVocabItems45.slice(0, 60),
    program_schedule: tvScheduleState45
  };
  out.enabled_slides = en;
  out.auto_theme = autoTheme;
  out.slide_order = tvSlideOrder45.slice();
  out.vocab_month = tvVocabMonth45;
  out.vocab_items = tvVocabItems45.slice(0, 60);
  out.program_schedule = tvScheduleState45;
  return out;
}

async function persistTvConfigSafe45(cfgObj) {
  const fullCfg = packTvMetaIntoConfig45(cfgObj);
  tvAdminConfig = fullCfg;
  try {
    const res = await sbRpc("save_tv_config", { p_config: fullCfg }, 25000);
    if (!res || !res.ok) throw new Error((res && res.error) || "RPC yok");
  } catch (_) {
    const baseRow = {
      id: "main",
      access_key: fullCfg.access_key || "farukiye",
      theme: fullCfg.theme || "gece",
      anim_mode: fullCfg.anim_mode || "acik",
      slide_sec: fullCfg.slide_sec || 16,
      race_mode: fullCfg.race_mode || "f1",
      vermedi_style: fullCfg.vermedi_style || "dramatic",
      ticker_text: fullCfg.ticker_text || "",
      hadis_ar: fullCfg.hadis_ar || "",
      hadis_tr: fullCfg.hadis_tr || "",
      hadis_bn: fullCfg.hadis_bn || "",
      gallery: fullCfg.gallery || [],
      special_video_url: fullCfg.special_video_url || "",
      special_video_title: fullCfg.special_video_title || "",
      special_video_muted: fullCfg.special_video_muted !== false,
      enabled_slides: fullCfg.enabled_slides,
      updated_at: new Date().toISOString()
    };
    await sbFetch("/tv_config?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify([baseRow])
    });
  }
}

// 1) YÖNETİCİ TV PANOSU EK ALANLARI
function renderTvSlideOrderAdmin45() {
  const box = $("tvSlideOrderList");
  if (!box) return;
  box.innerHTML = tvSlideOrder45.map((k, idx) => `
    <div class="tv-order-row" data-ord-idx="${idx}">
      <span>${idx + 1}. ${TV_SLIDE_LABELS_45[k] || k}</span>
      <div class="tv-order-btns">
        <button type="button" data-ord-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Yukarı">↑</button>
        <button type="button" data-ord-dir="1" ${idx === tvSlideOrder45.length - 1 ? "disabled" : ""} aria-label="Aşağı">↓</button>
      </div>
    </div>
  `).join("");
}

function updateTvVocabStatus45() {
  const el = $("tvVocabStatus");
  if (!el) return;
  if (tvVocabItems45.length) {
    const weeks = new Set(tvVocabItems45.map(v => Number(v.week || 1))).size;
    el.textContent = `✅ ${tvVocabItems45.length} kelime yüklü (${weeks} hafta)${tvVocabMonth45 ? ` • ${tvVocabMonth45}` : ""} — TV'ye göndermek için Kaydet'e basın.`;
  } else {
    el.textContent = "Varsayılan 10 kelime aktif (Aylık Excel/CSV yükleyebilirsiniz).";
  }
}

const _origPopulateTvFields45 = typeof populateYoneticiTvFields === "function" ? populateYoneticiTvFields : null;
populateYoneticiTvFields = function () {
  if (_origPopulateTvFields45) _origPopulateTvFields45();
  ensureTvMetaHydrated45();
  const en = tvAdminConfig.enabled_slides || {};
  const meta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  if ($("tvSlideVocabChk")) $("tvSlideVocabChk").checked = en.vocab !== false;
  if ($("tvAutoThemeChk")) $("tvAutoThemeChk").checked = Boolean(tvAdminConfig.auto_theme !== undefined ? tvAdminConfig.auto_theme : meta.auto_theme);
  renderTvSlideOrderAdmin45();
  updateTvVocabStatus45();
};

const _origCollectTvDom45 = typeof collectTvConfigFromDom === "function" ? collectTvConfigFromDom : null;
collectTvConfigFromDom = function () {
  const base = _origCollectTvDom45 ? _origCollectTvDom45() : tvAdminConfig;
  tvAdminConfig = packTvMetaIntoConfig45(base, true);
  return tvAdminConfig;
};

if ($("tvSlideOrderList")) {
  $("tvSlideOrderList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-ord-dir]");
    if (!btn) return;
    const row = btn.closest(".tv-order-row");
    const idx = Number(row && row.getAttribute("data-ord-idx"));
    const dir = Number(btn.getAttribute("data-ord-dir"));
    const next = idx + dir;
    if (Number.isFinite(idx) && next >= 0 && next < tvSlideOrder45.length) {
      const tmp = tvSlideOrder45[idx]; tvSlideOrder45[idx] = tvSlideOrder45[next]; tvSlideOrder45[next] = tmp;
      renderTvSlideOrderAdmin45();
    }
  });
}

if ($("tvVocabTemplateBtn")) {
  $("tvVocabTemplateBtn").addEventListener("click", () => {
    const rows = [
      "Hafta,Türkçe,Anlam_Bengali,Örnek_Cümle",
      "1,Sabır,ধৈর্য,Sabır ile her zorluk aşılır.",
      "1,İlim,জ্ঞান,İlim nurdur.",
      "2,Edep,আদব,Edep ilmin başıdır.",
      "2,Niyet,নিয়ত,Ameller niyetlere göredir.",
      "3,Bereket,বরকত,Sabah vaktinde bereket vardır.",
      "4,Şükür,শুকরিয়া,Her nimete şükür edelim."
    ];
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "farukiye_aylik_turkce_kelimeler_sablon.csv";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    showToast("📥 Şablon indirildi");
  });
}

function parseVocabRows45(matrix) {
  const out = [];
  for (let i = 0; i < matrix.length; i++) {
    const r = matrix[i]; if (!Array.isArray(r) || r.length < 2) continue;
    const c0 = String(r[0] ?? "").trim(), c1 = String(r[1] ?? "").trim(), c2 = String(r[2] ?? "").trim(), c3 = String(r[3] ?? "").trim();
    if (!c0 && !c1) continue;
    const low0 = c0.toLowerCase(), low1 = c1.toLowerCase();
    if (low0.includes("hafta") || low1.includes("türkçe") || low1.includes("turkce") || low0.includes("week")) continue;
    const wkMatch = c0.match(/\d+/);
    let week = 1, tr = "", bn = "", ex = "";
    if (wkMatch && c1 && c2) { week = Math.min(5, Math.max(1, Number(wkMatch[0]) || 1)); tr = c1; bn = c2; ex = c3; }
    else { week = Math.min(5, Math.floor(out.length / 10) + 1); tr = c0; bn = c1; ex = c2; }
    if (tr) out.push({ week, tr, bn, ex });
  }
  return out;
}

if ($("tvVocabFileInput")) {
  $("tvVocabFileInput").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    try {
      let matrix = [];
      if (/\.csv$/i.test(file.name)) {
        const text = await file.text();
        matrix = text.split(/\r?\n/).filter(Boolean).map(line => {
          const sep = line.includes(";") && !line.includes(",") ? ";" : ",";
          return line.split(sep).map(c => c.replace(/^"|"$/g, "").trim());
        });
      } else {
        await ensureXlsxLibLoaded();
        const wb = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
        matrix = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
      }
      const parsed = parseVocabRows45(matrix);
      if (!parsed.length) throw new Error("Dosyada geçerli kelime satırı bulunamadı.");
      tvVocabItems45 = parsed.slice(0, 240); tvVocabMonth45 = getTodayISO().slice(0, 7);
      updateTvVocabStatus45(); showToast(`✅ ${tvVocabItems45.length} kelime yüklendi! Kaydet'e basın.`);
    } catch (err) {
      showToast("⚠️ Okunamadı: " + (err.message || err));
    } finally { e.target.value = ""; }
  });
}

// 2) SADE BERANDA HIZLI DERS & NAMAZ KARTI + ÖZEL DERSLER ÇEKMECESİ
function _parseHhMm45(hhmm) { const [h, m] = String(hhmm || "00:00").split(":").map(Number); return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m); }
function _fmtMin45(mins) { const m = ((mins % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }

function renderHomeDersQuickCard() {
  const dersOut = $("homeNextDersVal"), namazOut = $("homeNextNamazVal"), namazLbl = $("homeNextNamazLbl");
  if (!dersOut && !namazOut) return;
  const bdtDt = new Date(Date.now() + 6 * 3600 * 1000);
  const y = bdtDt.getUTCFullYear(), m1 = bdtDt.getUTCMonth() + 1, d = bdtDt.getUTCDate(), dow = bdtDt.getUTCDay();
  const iso = `${y}-${String(m1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const nowMin = bdtDt.getUTCHours() * 60 + bdtDt.getUTCMinutes();
  const isSatMorning = (dow === 6 && nowMin < 780);
  const isWeekend = (dow === 0) || (dow === 6 && !isSatMorning);
  const ovMap = (tvScheduleState45.overrides && tvScheduleState45.overrides[iso]) || {};

  const specials = (tvScheduleState45.specials || TV_DEFAULT_SCHEDULE_46.specials)
    .filter(sp => Array.isArray(sp.days) && sp.days.includes(dow))
    .map(sp => {
      const ov = ovMap[sp.id] || {};
      if (ov.cancelled) return null;
      const stM = _parseHhMm45(sp.start || "14:30") + (Number(ov.shiftMin) || 0);
      return { isSpecial: true, title: sp.title, stM, enM: stM + (Number(sp.durMin) || 45), started: Boolean(ov.started) };
    }).filter(Boolean);

  if (dow === 6 && tvScheduleState45.saturday && tvScheduleState45.saturday.enabled) {
    const ov = ovMap["sp_sat"] || {};
    if (!ov.cancelled) {
      const stM = _parseHhMm45(tvScheduleState45.saturday.start || "14:30") + (Number(ov.shiftMin) || 0);
      specials.push({ isSpecial: true, title: tvScheduleState45.saturday.title || "Hafta Sonu Dersi", stM, enM: stM + 45, started: Boolean(ov.started) });
    }
  }

  const allSlots = specials.slice();
  if (!isWeekend) {
    WEEKDAY_SLOTS_46.forEach(sl => {
      const sM = _parseHhMm45(sl.start), eM = _parseHhMm45(sl.end);
      if (isSatMorning && sM >= 780) return;
      if (!specials.some(sp => !(eM <= sp.stM || sM >= sp.enM))) allSlots.push({ isSpecial: false, title: "", stM: sM, enM: eM, started: false });
    });
  }
  allSlots.sort((a, b) => a.stM - b.stM);

  const actD = allSlots.find(s => s.started || (nowMin >= s.stM && nowMin < s.enM));
  const nxtD = allSlots.find(s => s.stM > nowMin);
  if (dersOut) {
    if (actD) dersOut.textContent = actD.isSpecial ? `🟢 ${actD.title} (${_fmtMin45(actD.stM)})` : `🟢 Ders Devam Ediyor`;
    else if (nxtD) dersOut.textContent = nxtD.isSpecial ? `${nxtD.title} • ${_fmtMin45(nxtD.stM)}` : `Sonraki Ders • ${_fmtMin45(nxtD.stM)}`;
    else dersOut.textContent = isWeekend ? "Hafta Sonu Programı" : "Dersler tamamlandı";
  }

  const namazSrc = isWeekend ? calcWeekendPrayersLocal46(y, m1, d) : WEEKDAY_NAMAZ_46;
  const nList = namazSrc.map(n => ({ ...n, m: _parseHhMm45(n.time) })).sort((a, b) => a.m - b.m);
  const nxtN = nList.find(n => n.m >= nowMin) || nList[0];
  if (namazLbl) namazLbl.textContent = isWeekend ? "GENEL NAMAZ (HAFTA SONU)" : "MEDRESE NAMAZI";
  if (namazOut && nxtN) namazOut.textContent = `${nxtN.name} • ${nxtN.time}`;
}

function renderHocaDersSheetLists45() {
  const todayISO = getTodayISO();
  if (!tvScheduleState45.overrides || typeof tvScheduleState45.overrides !== "object") tvScheduleState45.overrides = {};
  const ovMap = tvScheduleState45.overrides[todayISO] || {};
  const box = $("hdSpecialList");
  if (box) {
    box.innerHTML = (tvScheduleState45.specials || []).map((sp, idx) => {
      const ov = ovMap[sp.id] || {};
      const shift = Number(ov.shiftMin) || 0;
      const effStart = _fmtMin45(_parseHhMm45(sp.start || "14:30") + shift);
      const dayChips = DAY_CHIPS_46.map(dc => {
        const on = Array.isArray(sp.days) && sp.days.includes(dc.dow);
        return `<button type="button" class="hd-day-chip ${on ? "is-on" : ""}" data-sp-day="${dc.dow}">${dc.lbl}</button>`;
      }).join("");
      return `<div class="hd-row" data-sp-idx="${idx}">
        <div class="hd-row-top">
          <div>
            <div class="hd-row-name">📘 ${escHtml(sp.title)}${ov.cancelled ? " (İPTAL)" : ""}${ov.started ? " • 🟢" : ""}</div>
            <div class="hd-row-meta">Bugün: ${effStart}${shift ? ` (${shift > 0 ? "+" : ""}${shift} dk)` : ""}</div>
          </div>
          <input type="time" class="hd-time-inline" data-sp-time="1" value="${escHtml(sp.start || "14:30")}" />
        </div>
        <div class="hd-days-row">${dayChips}</div>
        <div class="hd-row-acts">
          <button type="button" class="hd-chip-btn" data-hd-act="shift" data-min="15">+15 Dk</button>
          <button type="button" class="hd-chip-btn" data-hd-act="shift" data-min="30">+30 Dk</button>
          <button type="button" class="hd-chip-btn ${ov.started ? "is-active" : ""}" data-hd-act="start">Başladı</button>
          <button type="button" class="hd-chip-btn ${ov.cancelled ? "is-danger" : ""}" data-hd-act="cancel">İptal</button>
          <button type="button" class="hd-chip-btn" data-hd-act="reset">Sıfırla</button>
        </div>
      </div>`;
    }).join("");
  }
  const sat = tvScheduleState45.saturday || TV_DEFAULT_SCHEDULE_46.saturday;
  if ($("hdSatEnabledChk")) $("hdSatEnabledChk").checked = Boolean(sat.enabled);
  if ($("hdSatTitleInput")) $("hdSatTitleInput").value = sat.title || "Hafta Sonu Dersi";
  if ($("hdSatStartInput")) $("hdSatStartInput").value = sat.start || "14:30";
}

function openHocaDersSheet() {
  const ov = $("hocaDersSheetOverlay"); if (!ov) return;
  renderHocaDersSheetLists45();
  ov.classList.remove("hidden"); ov.setAttribute("aria-hidden", "false");
  pushNavHistoryState45("sheet_ders");
}
function closeHocaDersSheet() {
  const ov = $("hocaDersSheetOverlay"); if (!ov) return;
  ov.classList.add("hidden"); ov.setAttribute("aria-hidden", "true");
}

if ($("homeDersProgramCard")) {
  $("homeDersProgramCard").addEventListener("click", openHocaDersSheet);
  $("homeDersProgramCard").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openHocaDersSheet(); } });
}
if ($("closeHocaDersSheetBtn")) $("closeHocaDersSheetBtn").addEventListener("click", closeHocaDersSheet);
if ($("hocaDersSheetOverlay")) $("hocaDersSheetOverlay").addEventListener("click", (e) => { if (e.target === $("hocaDersSheetOverlay")) closeHocaDersSheet(); });

if ($("hdSpecialList")) {
  $("hdSpecialList").addEventListener("click", (e) => {
    const row = e.target.closest(".hd-row"); if (!row) return;
    const idx = Number(row.getAttribute("data-sp-idx"));
    const sp = tvScheduleState45.specials[idx]; if (!sp) return;

    const dayBtn = e.target.closest("button[data-sp-day]");
    if (dayBtn) {
      const dow = Number(dayBtn.getAttribute("data-sp-day"));
      if (!Array.isArray(sp.days)) sp.days = [];
      if (sp.days.includes(dow)) sp.days = sp.days.filter(x => x !== dow);
      else sp.days.push(dow);
      sp.days.sort((a, b) => a - b);
      renderHocaDersSheetLists45(); renderHomeDersQuickCard();
      return;
    }

    const actBtn = e.target.closest("button[data-hd-act]");
    if (!actBtn) return;
    const todayISO = getTodayISO();
    if (!tvScheduleState45.overrides[todayISO]) tvScheduleState45.overrides[todayISO] = {};
    const cur = tvScheduleState45.overrides[todayISO][sp.id] || {};
    const act = actBtn.getAttribute("data-hd-act");
    if (act === "shift") { cur.shiftMin = (Number(cur.shiftMin) || 0) + (Number(actBtn.getAttribute("data-min")) || 0); cur.cancelled = false; tvScheduleState45.overrides[todayISO][sp.id] = cur; }
    else if (act === "start") { cur.started = !cur.started; cur.cancelled = false; tvScheduleState45.overrides[todayISO][sp.id] = cur; }
    else if (act === "cancel") { cur.cancelled = !cur.cancelled; cur.started = false; tvScheduleState45.overrides[todayISO][sp.id] = cur; }
    else if (act === "reset") { delete tvScheduleState45.overrides[todayISO][sp.id]; }
    renderHocaDersSheetLists45(); renderHomeDersQuickCard();
  });

  $("hdSpecialList").addEventListener("change", (e) => {
    const inp = e.target.closest("input[data-sp-time]"); if (!inp) return;
    const row = inp.closest(".hd-row");
    const idx = Number(row && row.getAttribute("data-sp-idx"));
    if (tvScheduleState45.specials[idx] && inp.value) {
      tvScheduleState45.specials[idx].start = inp.value;
      renderHocaDersSheetLists45(); renderHomeDersQuickCard();
    }
  });
}

if ($("hdSaveScheduleBtn")) {
  $("hdSaveScheduleBtn").addEventListener("click", async () => {
    const btn = $("hdSaveScheduleBtn");
    tvScheduleState45.saturday = {
      enabled: Boolean($("hdSatEnabledChk")?.checked),
      title: ($("hdSatTitleInput")?.value || "").trim() || "Hafta Sonu Dersi",
      start: ($("hdSatStartInput")?.value || "").trim() || "14:30",
      durMin: 45
    };
    if (!isSupabaseConfigured()) { showToast("Supabase ayarlı değil."); return; }
    btn.disabled = true;
    setManeviAdminHint("hdSaveStatus", "⏳ TV programı sunucuya gönderiliyor...", "info");
    try {
      if (!_tvAdminLoaded) {
        const rows = await sbFetch("/tv_config?id=eq.main&select=*").catch(() => []);
        if (Array.isArray(rows) && rows[0]) { tvAdminConfig = { ...tvAdminConfig, ...rows[0] }; _tvAdminLoaded = true; }
      }
      await persistTvConfigSafe45(tvAdminConfig);
      renderHomeDersQuickCard();
      setManeviAdminHint("hdSaveStatus", "✅ Kaydedildi! TV geri sayım bandı güncellendi.", "ok");
      playAllahRaziOlsun();
      showToast("✅ Ders programı TV'ye gönderildi");
    } catch (err) {
      setManeviAdminHint("hdSaveStatus", "⚠️ Hata: " + (err.message || err), "err");
    } finally { btn.disabled = false; }
  });
}

async function bootLoadTvScheduleForHome45() {
  if (_tvMetaBootLoaded45 || !isSupabaseConfigured()) { renderHomeDersQuickCard(); return; }
  _tvMetaBootLoaded45 = true;
  try {
    const rows = await sbFetch("/tv_config?id=eq.main&select=*");
    if (Array.isArray(rows) && rows[0]) {
      tvAdminConfig = { ...tvAdminConfig, ...rows[0] }; _tvAdminLoaded = true;
      ensureTvMetaHydrated45(); renderHomeDersQuickCard();
    }
  } catch (_) {}
}
setTimeout(() => { void bootLoadTvScheduleForHome45(); }, 1000);
setInterval(renderHomeDersQuickCard, 30000);

// 3) ANDROID GERİ TUŞU (HISTORY API) + iPHONE AKILLI YÜZEN GERİ PİLİ + SOL KENAR KAYDIRMA
let _handlingPop45 = false, _lastHomeBackPressMs45 = 0, _lastScrollY45 = 0, _scrollIdleTimer45 = null;

function pushNavHistoryState45(tag) {
  if (_handlingPop45) return;
  try { window.history.pushState({ farukiyeNav: tag, ts: Date.now() }, ""); } catch (_) {}
}
function getActivePage45() {
  for (let i = 0; i < ALL_PAGES.length; i++) {
    if (ALL_PAGES[i] && !ALL_PAGES[i].classList.contains("hidden")) return ALL_PAGES[i];
  }
  return pageHome;
}
function getVisibleBackBtnForPage45(pg) {
  if (!pg || pg === pageHome) return null;
  const map = new Map([
    [pageGunlukGroups, $("backFromGunlukGroupsBtn")], [pageGunlukDetail, $("backFromGunlukDetailBtn")],
    [pageTalebeGroups, $("backFromTalebeGroupsBtn")], [pageTalebeDetail, $("backFromTalebeDetailBtn")],
    [pageRaporGroups, $("backFromRaporGroupsBtn")], [pageRaporStudents, $("backFromRaporStudentsBtn")],
    [pageRaporDetail, $("backFromRaporDetailBtn")], [pageDashboard, $("backFromDashboardBtn")],
    [pageHazirlik, $("backFromHazirlikBtn")], [pageHadis, $("backFromHadisBtn")],
    [pageNamaz, $("backFromNamazBtn")], [pageYoneticiAuth, $("backFromYoneticiAuthBtn")],
    [pageYoneticiPanel, $("backFromYoneticiPanelBtn")], [pageSettings, $("backFromSettingsBtn")]
  ]);
  return map.get(pg) || null;
}
function closeTopOpenOverlay45() {
  const overlays = [
    ["weeklyPdfModal", () => $("closeWeeklyPdfBtn")?.click()],
    ["hocaDersSheetOverlay", closeHocaDersSheet],
    ["maneviDetailSheetOverlay", () => { if (typeof closeManeviDetailSheet === "function") closeManeviDetailSheet(); }],
    ["islemlerSheetOverlay", () => { if (typeof closeIslemlerSheet === "function") closeIslemlerSheet(); }],
    ["notifSheetOverlay", () => { if (typeof closeNotifSheet === "function") closeNotifSheet(); }]
  ];
  for (const [id, fn] of overlays) {
    const el = $(id);
    if (el && !el.classList.contains("hidden")) { fn(); return true; }
  }
  return false;
}
function performSmartBack45(fromPopstate = false) {
  if (closeTopOpenOverlay45()) return true;
  const cur = getActivePage45();
  if (cur && cur !== pageHome) {
    const btn = getVisibleBackBtnForPage45(cur);
    _handlingPop45 = fromPopstate;
    try { if (btn) btn.click(); else navigateTo(pageHome); }
    finally { _handlingPop45 = false; }
    return true;
  }
  return false;
}
function onAppNavigateUpdateBackUi(targetPage) {
  const pill = $("floatingBackPill"), lbl = $("floatingBackLabel");
  if (targetPage && targetPage !== pageHome) {
    pushNavHistoryState45(targetPage.id || "subpage");
    if (pill) {
      pill.classList.remove("hidden", "is-dim");
      const btn = getVisibleBackBtnForPage45(targetPage);
      if (lbl) lbl.textContent = btn ? btn.textContent.replace(/^←\s*/, "").trim() || "Geri" : "Geri";
    }
  } else if (pill) { pill.classList.add("hidden"); }
}

["openIslemlerSheet", "openNotifSheet", "openManeviDetailSheet"].forEach((fnName) => {
  if (typeof window[fnName] === "function") {
    const orig = window[fnName];
    window[fnName] = function (...args) { const r = orig.apply(this, args); pushNavHistoryState45(fnName); return r; };
  }
});

try {
  window.history.replaceState({ farukiyeBase: true }, "");
  window.history.pushState({ farukiyeGuard: true }, "");
} catch (_) {}

window.addEventListener("popstate", () => {
  if (performSmartBack45(true)) {
    if (getActivePage45() === pageHome) { try { window.history.pushState({ farukiyeGuard: true }, ""); } catch (_) {} }
    return;
  }
  const now = Date.now();
  if (now - _lastHomeBackPressMs45 < 2000) { try { window.history.back(); } catch (_) {} }
  else {
    _lastHomeBackPressMs45 = now;
    showToast("Çıkmak için tekrar geri basın");
    try { window.history.pushState({ farukiyeGuard: true }, ""); } catch (_) {}
  }
});

if ($("floatingBackPill")) $("floatingBackPill").addEventListener("click", () => { performSmartBack45(false); });
window.addEventListener("scroll", () => {
  const pill = $("floatingBackPill");
  if (!pill || pill.classList.contains("hidden")) return;
  const y = window.scrollY || document.documentElement.scrollTop || 0;
  if (y > _lastScrollY45 + 10 && y > 40) pill.classList.add("is-dim");
  else if (y < _lastScrollY45 - 6 || y <= 40) pill.classList.remove("is-dim");
  _lastScrollY45 = y;
  clearTimeout(_scrollIdleTimer45);
  _scrollIdleTimer45 = setTimeout(() => { pill.classList.remove("is-dim"); }, 650);
}, { passive: true });

let _edgeTouchX45 = 0, _edgeTouchY45 = 0, _edgeActive45 = false;
document.addEventListener("touchstart", (e) => {
  if (!e.touches || e.touches.length !== 1) return;
  const t = e.touches[0];
  if (t.clientX <= 26 && getActivePage45() !== pageHome) { _edgeTouchX45 = t.clientX; _edgeTouchY45 = t.clientY; _edgeActive45 = true; }
  else { _edgeActive45 = false; }
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (!_edgeActive45 || !e.changedTouches || !e.changedTouches.length) return;
  _edgeActive45 = false;
  const t = e.changedTouches[0];
  if ((t.clientX - _edgeTouchX45) >= 75 && Math.abs(t.clientY - _edgeTouchY45) <= 55) performSmartBack45(false);
}, { passive: true });


// ============================================================================
// v=ist48 MODÜLÜ:
// 1) 7 Tema + Auto-Tema Pola A/B + 6 Yarış Modu + 5 Vermeyen Konsepti & 2× Deseni
// 2) Aylık PDF Hadis Auto-Crop Matan (100% Yerel Tarayıcı + hadith_schedules)
// ============================================================================
let tvHadisDraft48 = [];

const _origPack45_48 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack45_48(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const pat = (readDom && $("tvAutoPatternSel")) ? $("tvAutoPatternSel").value : (prevMeta.auto_theme_pattern || "A");
  const rc = (readDom && $("tvVermediStyleSelect")) ? $("tvVermediStyleSelect").value : (prevMeta.red_concept || "rotate");
  const rm = (readDom && $("tvRedRepeatSel")) ? $("tvRedRepeatSel").value : (prevMeta.red_repeat_mode || "A");
  const raceFull = (readDom && $("tvRaceModeSelect")) ? $("tvRaceModeSelect").value : (prevMeta.race_mode_full || out.race_mode || "rotate");
  en._meta = { ...prevMeta, auto_theme_pattern: pat, red_concept: rc, red_repeat_mode: rm, race_mode_full: raceFull };
  out.enabled_slides = en;
  out.race_mode = (raceFull === "motogp") ? "motogp" : "f1";
  return out;
};

const _origPop45_48 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop45_48();
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  if ($("tvAutoPatternSel")) $("tvAutoPatternSel").value = meta.auto_theme_pattern || "A";
  if ($("tvVermediStyleSelect")) $("tvVermediStyleSelect").value = (tvAdminConfig.vermedi_style === "classic" ? "classic" : (meta.red_concept || "rotate"));
  if ($("tvRedRepeatSel")) $("tvRedRepeatSel").value = meta.red_repeat_mode || "A";
  if ($("tvRaceModeSelect")) $("tvRaceModeSelect").value = meta.race_mode_full || tvAdminConfig.race_mode || "rotate";
  const stEl = $("tvHadisPdfStatus");
  if (stEl && Array.isArray(hadithSchedules)) {
    const ym = getTodayISO().slice(0, 7);
    const cnt = hadithSchedules.filter(h => h.monthYm === ym).length;
    if (cnt > 0 && !tvHadisDraft48.length) {
      stEl.textContent = `✅ Bu ay (${ym}) için ${cnt} haftalık Hadis planı aktif (Yeni PDF yükleyerek güncelleyebilirsiniz).`;
    }
  }
};

function smartCropHadithMatnCanvas48(srcCanvas, weekNo) {
  const w = srcCanvas.width, h = srcCanvas.height;
  const yStart = Math.floor(h * 0.16), yEnd = Math.floor(h * 0.88);
  const ctx = srcCanvas.getContext("2d");
  const imgData = ctx.getImageData(0, yStart, w, Math.max(10, yEnd - yStart));
  const d = imgData.data;
  const bh = imgData.height;
  let minX = w, maxX = 0, minY = bh, maxY = 0, found = false;
  for (let y = 0; y < bh; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const idx = (y * w + x) * 4;
      if (d[idx + 3] > 20 && (d[idx] < 215 || d[idx + 1] < 215 || d[idx + 2] < 215)) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        found = true;
      }
    }
  }
  const pad = 18;
  const cx0 = found ? Math.max(0, minX - pad) : 0;
  const cy0 = found ? (yStart + Math.max(0, minY - pad)) : yStart;
  const cw = found ? Math.min(w - cx0, (maxX - minX) + pad * 2) : w;
  const ch = found ? Math.min(h - cy0, (maxY - minY) + pad * 2) : (yEnd - yStart);
  const out = document.createElement("canvas");
  out.width = Math.min(960, Math.max(320, cw));
  out.height = Math.max(60, Math.round((out.width / cw) * ch));
  const octx = out.getContext("2d");
  octx.fillStyle = "#ffffff";
  octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(srcCanvas, cx0, cy0, cw, ch, 0, 0, out.width, out.height);
  return { weekNo, dataUrl: "img:" + out.toDataURL("image/jpeg", 0.80) };
}

function cropRectToDataUrl52(srcCanvas, y0, y1) {
  const w = srcCanvas.width, h = srcCanvas.height;
  const ctx = srcCanvas.getContext("2d");
  const bh = Math.max(8, y1 - y0 + 1);
  const d = ctx.getImageData(0, y0, w, bh).data;
  let minX = w, maxX = 0, minY = bh, maxY = 0, found = false;
  for (let y = 0; y < bh; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 20 && (d[i] < 232 || d[i + 1] < 232 || d[i + 2] < 232)) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        found = true;
      }
    }
  }
  const padX = Math.round(w * 0.025), padY = Math.max(14, Math.round(h * 0.014));
  const cx0 = found ? Math.max(0, minX - padX) : 0;
  const cy0 = found ? Math.max(0, y0 + minY - padY) : y0;
  const cw = found ? Math.min(w - cx0, (maxX - minX) + padX * 2) : w;
  const ch = found ? Math.min(h - cy0, (maxY - minY) + padY * 2) : bh;
  const out = document.createElement("canvas");
  const targetW = Math.min(1240, Math.max(480, cw));
  out.width = targetW;
  out.height = Math.max(80, Math.round((targetW / cw) * ch));
  const octx = out.getContext("2d");
  octx.fillStyle = "#ffffff";
  octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(srcCanvas, cx0, cy0, cw, ch, 0, 0, out.width, out.height);
  return "img:" + out.toDataURL("image/jpeg", 0.86);
}

function smartSplitSinglePageHadith52(srcCanvas) {
  const w = srcCanvas.width, h = srcCanvas.height;
  const ctx = srcCanvas.getContext("2d");
  const d = ctx.getImageData(0, 0, w, h).data;

  // 1) Alt dipnot ayırıcı siyah çizgiyi tespit et (alt %30 içinde)
  let footCut = h;
  const footScanStart = Math.floor(h * 0.70);
  for (let y = footScanStart; y < h; y++) {
    let darkCnt = 0;
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      if (d[i] < 75 && d[i + 1] < 75 && d[i + 2] < 75) darkCnt++;
    }
    if (darkCnt > (w / 2) * 0.14) { footCut = Math.max(100, y - 6); break; }
  }

  // 2) Mürekkep içeren dikey satır bantlarını çıkar
  const bands = [];
  let inB = false, st = 0;
  for (let y = 0; y < footCut; y++) {
    let inkCnt = 0;
    for (let x = 0; x < w; x += 3) {
      const i = (y * w + x) * 4;
      if (d[i] < 232 || d[i + 1] < 232 || d[i + 2] < 232) inkCnt++;
    }
    const hasInk = inkCnt > 2;
    if (hasInk && !inB) { inB = true; st = y; }
    else if (!hasInk && inB) { inB = false; bands.push([st, y - 1]); }
  }
  if (inB) bands.push([st, footCut - 1]);
  if (!bands.length) return [{ weekNo: 1, dataUrl: cropRectToDataUrl52(srcCanvas, 0, footCut - 1) }];

  // 3) En üstte tek renkli ay başlığı (ör. ডিসেম্বর ২০২৬) varsa kesip çıkar
  if (bands.length >= 2) {
    const [b0s, b0e] = bands[0];
    let blueCnt = 0;
    for (let y = b0s; y <= b0e; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        if (d[i + 2] > 110 && (d[i + 2] - d[i]) > 38) blueCnt++;
      }
    }
    if (b0e < h * 0.11 && (b0e - b0s) < h * 0.06 && blueCnt < 20) {
      bands.shift();
    }
  }

  // 4) Bantlar arasındaki en büyük 3 beyaz boşluğu bularak 4 haftaya böl
  const gaps = [];
  for (let i = 0; i < bands.length - 1; i++) {
    gaps.push({ size: bands[i + 1][0] - bands[i][1], idx: i });
  }
  const sortedBySize = gaps.slice().sort((a, b) => b.size - a.size);
  const medGap = sortedBySize.length ? sortedBySize[Math.floor(sortedBySize.length * 0.65)].size : 0;
  const minSplitGap = Math.max(Math.round(h * 0.018), Math.round(medGap * 1.45));
  const chosen = sortedBySize.filter(g => g.size >= minSplitGap).slice(0, 3).map(g => g.idx).sort((a, b) => a - b);

  const blocks = [];
  let prev = 0;
  for (const si of chosen) {
    blocks.push([bands[prev][0], bands[si][1]]);
    prev = si + 1;
  }
  blocks.push([bands[prev][0], bands[bands.length - 1][1]]);

  return blocks.slice(0, 4).map((blk, i) => ({
    weekNo: i + 1,
    dataUrl: cropRectToDataUrl52(srcCanvas, blk[0], blk[1])
  }));
}

function renderHadisPdfPreview48() {
  const box = $("tvHadisPdfPreviewList");
  if (!box) return;
  if (!tvHadisDraft48.length) { box.innerHTML = ""; return; }
  box.innerHTML = tvHadisDraft48.map(it => `
    <div class="tv-hadis-preview-card">
      <div class="tv-hadis-preview-head">
        <span>📜 ${it.weekNo}. Hafta Hadis-i Şerif</span>
        <span style="color:#059669;">✓ Hazır</span>
      </div>
      <img src="${escHtml(getHadithImageSrc(it.dataUrl))}" class="tv-hadis-preview-img" alt="Hadis ${it.weekNo}" />
    </div>
  `).join("");
}

if ($("tvHadisPdfInput")) {
  $("tvHadisPdfInput").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const stEl = $("tvHadisPdfStatus");
    try {
      if (stEl) stEl.textContent = "⏳ PDF taranıyor, dipnot temizlenip 1–4. haftaya bölünüyor...";
      await ensurePdfJsLibLoaded();
      const pdfjs = window.pdfjsLib || window["pdfjs-dist/build/pdf"];
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      let crops = [];
      if (doc.numPages === 1) {
        const page = await doc.getPage(1);
        const vp = page.getViewport({ scale: 2.5 });
        const cv = document.createElement("canvas");
        cv.width = vp.width; cv.height = vp.height;
        await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
        crops = smartSplitSinglePageHadith52(cv);
      } else {
        const pages = Math.min(4, doc.numPages);
        for (let p = 1; p <= pages; p++) {
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale: 2.2 });
          const cv = document.createElement("canvas");
          cv.width = vp.width; cv.height = vp.height;
          await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
          const parts = smartSplitSinglePageHadith52(cv);
          crops.push({ weekNo: p, dataUrl: parts[0] ? parts[0].dataUrl : cropRectToDataUrl52(cv, 0, cv.height - 1) });
        }
      }
      tvHadisDraft48 = crops;
      renderHadisPdfPreview48();
      if (stEl) stEl.textContent = `✅ ${crops.length} hafta otomatik bölündü! Aşağıdan kontrol edip Kaydet butonuna basın.`;
    } catch (err) {
      if (stEl) stEl.textContent = "⚠️ PDF okunamadı: " + (err.message || err);
    } finally { e.target.value = ""; }
  });
}

if ($("tvSaveHadisSchedBtn")) {
  $("tvSaveHadisSchedBtn").addEventListener("click", async () => {
    if (!tvHadisDraft48.length) { showToast("Önce PDF dosyası seçin."); return; }
    if (!isSupabaseConfigured()) { showToast("Supabase ayarlı değil."); return; }
    const btn = $("tvSaveHadisSchedBtn"), stEl = $("tvHadisPdfStatus");
    btn.disabled = true;
    const ym = getTodayISO().slice(0, 7);
    const rows = tvHadisDraft48.map(it => ({
      id: `${ym}_w${it.weekNo}`,
      month_ym: ym,
      week_no: it.weekNo,
      hadith_text: it.dataUrl,
      updated_at: new Date().toISOString()
    }));
    try {
      await sbFetch("/hadith_schedules?on_conflict=month_ym,week_no", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(rows)
      });
      hadithSchedules = (hadithSchedules || []).filter(h => h.monthYm !== ym).concat(rows.map(r => ({ monthYm: r.month_ym, weekNo: r.week_no, hadithText: r.hadith_text })));
      setHadithDisplayText(getEffectiveHadithText());
      if (stEl) stEl.textContent = `✅ ${rows.length} haftalık Hadis planı (${ym}) kaydedildi ve TV/Daimi'ye gönderildi!`;
      playAllahRaziOlsun();
      showToast(`✅ ${rows.length} haftalık Hadis kaydedildi`);
    } catch (err) {
      if (stEl) stEl.textContent = "⚠️ Kaydedilemedi: " + (err.message || err);
      showToast("⚠️ Kaydedilemedi");
    } finally { btn.disabled = false; }
  });
}


// ============================================================================
// v=ist50 MODÜLÜ:
// 1) Spatial Aurora Orb (Allah Razı Olsun & Cüz/Tur Kutlama • Opsi 2)
// 2) Dokununca Anında Auto-Save (1.5s Buffer • Kaydet Butonsuz • Sabah Saat Kaydı)
// 3) Ana Sayfa Header 📺 Uzaktan Kumanda Mini Çekmecesi (Opsi A)
// 4) Yönetici Paneli Bento 2x3 Hub (Opsi 1) + Yeni TV Ayarları (Hicri/Sabah/Uyku/Namaz/Zil)
// ============================================================================
let _gunlukAutoSaveTimer50 = null, _hzAutoSaveTimer50 = null, _tvMetaFlushTimer50 = null;
let _groupDoneCelebrated50 = new Set();
let _yonBentoActive50 = null;

// 1) SPATİAL AURORA ORB (OPSİ 2)
playAllahRaziOlsun = function (opts = {}) {
  const ov = $("blessingOverlay"), card = $("blessingCard");
  if (!ov) return;
  const isMilestone = opts && opts.mode === "milestone";
  if (card) card.classList.toggle("is-milestone", Boolean(isMilestone));
  if ($("blessingArabic")) $("blessingArabic").textContent = isMilestone ? "مَاشَاءَ اللهُ تَبَارَكَ اللهُ" : "جزاكم الله خيراً";
  if ($("blessingTitle")) $("blessingTitle").textContent = (opts && opts.title) || "Allah Razı Olsun, Hocam!";
  if ($("blessingSub")) $("blessingSub").textContent = (opts && opts.subtitle) || "İşlem başarıyla kaydedildi";
  if ($("blessingBadge")) $("blessingBadge").textContent = (opts && opts.badge) || "⚡ TV Canlı Yayınlandı";

  // Retrigger check stroke animation
  const path = ov.querySelector(".aurora-check-path");
  if (path) { path.style.animation = "none"; void path.getBoundingClientRect(); path.style.animation = ""; }

  ov.classList.remove("hidden");
  ov.setAttribute("aria-hidden", "false");
  clearTimeout(playAllahRaziOlsun._timer);
  playAllahRaziOlsun._timer = setTimeout(() => {
    ov.classList.add("hidden");
    ov.setAttribute("aria-hidden", "true");
  }, isMilestone ? 3200 : 2500);
};

if ($("closeBlessingBtn")) {
  $("closeBlessingBtn").addEventListener("click", () => {
    clearTimeout(playAllahRaziOlsun._timer);
    if ($("blessingOverlay")) { $("blessingOverlay").classList.add("hidden"); $("blessingOverlay").setAttribute("aria-hidden", "true"); }
  });
}
if ($("blessingOverlay")) {
  $("blessingOverlay").addEventListener("click", (e) => {
    if (e.target === $("blessingOverlay")) {
      clearTimeout(playAllahRaziOlsun._timer);
      $("blessingOverlay").classList.add("hidden");
    }
  });
}

// 2) ANLIK AUTO-SAVE (1.5s GERİ ALINABİLİR BUFFER + SABAH SAATİ + %100 GRUP KUTLAMA + CÜZ/TUR KUTLAMA)
function getNowBdtHhMm50() {
  const bdt = new Date(Date.now() + 6 * 3600000);
  const hh = String(bdt.getUTCHours()).padStart(2, "0");
  const mm = String(bdt.getUTCMinutes()).padStart(2, "0");
  const ss = String(bdt.getUTCSeconds()).padStart(2, "0");
  return { hhmm: `${hh}:${mm}`, hhmmss: `${hh}:${mm}:${ss}` };
}

function recordMorningTapAndMilestone50(studentId, isSetor, fastestGrpObj = null, milestoneObj = null) {
  const todayISO = getTodayISO();
  if (!tvAdminConfig.enabled_slides || typeof tvAdminConfig.enabled_slides !== "object") tvAdminConfig.enabled_slides = {};
  if (!tvAdminConfig.enabled_slides._meta || typeof tvAdminConfig.enabled_slides._meta !== "object") tvAdminConfig.enabled_slides._meta = {};
  const meta = tvAdminConfig.enabled_slides._meta;
  if (!meta.morning_taps || meta.morning_taps.dateISO !== todayISO) {
    meta.morning_taps = { dateISO: todayISO, entries: {}, fastestGroup: null };
  }
  const nowT = getNowBdtHhMm50();
  if (studentId) {
    if (isSetor && !meta.morning_taps.entries[studentId]) meta.morning_taps.entries[studentId] = nowT.hhmmss;
    else if (!isSetor) delete meta.morning_taps.entries[studentId];
  }
  if (fastestGrpObj && !meta.morning_taps.fastestGroup) {
    meta.morning_taps.fastestGroup = { ...fastestGrpObj, time: nowT.hhmm };
  }
  if (milestoneObj) {
    if (!Array.isArray(meta.juz_milestones)) meta.juz_milestones = [];
    meta.juz_milestones.push({ ...milestoneObj, dateISO: todayISO, ts: Date.now() });
    meta.juz_milestones = meta.juz_milestones.slice(-15);
  }
  clearTimeout(_tvMetaFlushTimer50);
  _tvMetaFlushTimer50 = setTimeout(async () => {
    if (!isSupabaseConfigured() || !navigator.onLine) return;
    try {
      if (!_tvAdminLoaded) {
        const rows = await sbFetch("/tv_config?id=eq.main&select=*").catch(() => []);
        if (Array.isArray(rows) && rows[0]) {
          const srv = rows[0];
          const srvMeta = (srv.enabled_slides && srv.enabled_slides._meta) || {};
          const mergedTaps = (srvMeta.morning_taps && srvMeta.morning_taps.dateISO === todayISO)
            ? { dateISO: todayISO, entries: { ...(srvMeta.morning_taps.entries || {}), ...(meta.morning_taps.entries || {}) }, fastestGroup: srvMeta.morning_taps.fastestGroup || meta.morning_taps.fastestGroup }
            : meta.morning_taps;
          const mergedMiles = Array.isArray(srvMeta.juz_milestones)
            ? srvMeta.juz_milestones.concat(meta.juz_milestones || []).filter((v, i, a) => a.findIndex(x => x.ts === v.ts) === i).slice(-15)
            : (meta.juz_milestones || []);
          tvAdminConfig = { ...tvAdminConfig, ...srv };
          if (!tvAdminConfig.enabled_slides) tvAdminConfig.enabled_slides = {};
          tvAdminConfig.enabled_slides._meta = { ...srvMeta, ...meta, morning_taps: mergedTaps, juz_milestones: mergedMiles };
          _tvAdminLoaded = true;
        }
      }
      await persistTvConfigSafe45(tvAdminConfig);
    } catch (_) {}
  }, 1800);
}

let _pendingGunlukSnap51 = null, _pendingGunlukSetorIds51 = new Set(), _pendingGunlukMeta51 = null;

async function flushPendingGunlukAutoSave51() {
  if (!_gunlukAutoSaveTimer50) return;
  clearTimeout(_gunlukAutoSaveTimer50);
  _gunlukAutoSaveTimer50 = null;
  const meta = _pendingGunlukMeta51;
  const beforeSnap = _pendingGunlukSnap51;
  const setorIds = new Set(_pendingGunlukSetorIds51);
  _pendingGunlukSnap51 = null;
  _pendingGunlukSetorIds51.clear();
  _pendingGunlukMeta51 = null;
  if (!meta || !isSupabaseConfigured()) return;
  if (selectedGunlukGroupId !== meta.saveGroup || currentDate !== meta.saveDate) return;

  const { records, totalCount } = collectSelectedGunlukRecords();
  if (!records.length) return;
  await executeGunlukSave(records, totalCount, false);

  const grp = getGroupObj(meta.saveGroup);
  const grpTitle = (grp && grp.title) || meta.saveGroup;

  // Check ALL newly-Setor students in this rapid tap batch for Cüz / Tur / Hatim milestones
  let hitSt = null, milestoneHit = null;
  if (beforeSnap) {
    for (const sid of setorIds) {
      const updated = (students || []).find(x => x.id === sid);
      const prev = beforeSnap.get(sid);
      if (updated && prev) {
        const nJuz = Number(updated.juz) || 1, nTur = Number(updated.tur) || 1, nMode = String(updated.dersMode || "YENI");
        let lbl = null;
        if (nMode === "HAFIZ" && prev.mode !== "HAFIZ") lbl = "👑 HAFIZLIK TAMAMLANDI!";
        else if (nTur > prev.tur) lbl = `🎉 ${nTur}. Tur'a Geçti!`;
        else if (nJuz > prev.juz) lbl = `🎉 ${nJuz}. Cüz'e Geçti!`;
        if (lbl) {
          recordMorningTapAndMilestone50(null, false, null, { studentId: updated.id, name: updated.name, groupTitle: grpTitle, photoUrl: updated.photoUrl || "", label: lbl });
          hitSt = updated; milestoneHit = lbl;
        }
      }
    }
  }

  const doneKey = `${meta.saveDate}__${meta.saveGroup}`;
  const isNowComplete = totalCount > 0 && records.length >= totalCount;
  if (milestoneHit && hitSt) {
    playAllahRaziOlsun({ mode: "milestone", title: `Maşallah! ${hitSt.name}`, subtitle: `${grpTitle} • ${milestoneHit}`, badge: "🎉 TV'ye Kutlama Gönderildi" });
  } else if (isNowComplete && !_groupDoneCelebrated50.has(doneKey)) {
    _groupDoneCelebrated50.add(doneKey);
    const allVerdi = records.every(r => r.status === "Setor");
    if (meta.saveDate === getTodayISO() && allVerdi) recordMorningTapAndMilestone50(null, false, { id: meta.saveGroup, title: grpTitle }, null);
    playAllahRaziOlsun({ mode: "group_done", title: "Allah Razı Olsun, Hocam!", subtitle: `${grpTitle} • Bugünkü yoklama %100 tamamlandı`, badge: "⚡ TV Canlı Yayınlandı" });
  }
}

function onGunlukStatusTapAutoSave50(st, opt) {
  if (!selectedGunlukGroupId || !st) return;

  const saveDate = currentDate;
  const saveGroup = selectedGunlukGroupId;
  if (!_pendingGunlukSnap51 || !_pendingGunlukMeta51 || _pendingGunlukMeta51.saveGroup !== saveGroup || _pendingGunlukMeta51.saveDate !== saveDate) {
    _pendingGunlukSnap51 = new Map((students || []).filter(x => x.group === saveGroup).map(x => [x.id, { juz: Number(x.juz) || 1, tur: Number(x.tur) || 1, mode: String(x.dersMode || "YENI") }]));
    _pendingGunlukSetorIds51.clear();
  }
  _pendingGunlukMeta51 = { saveDate, saveGroup };
  if (opt.key === "Setor") _pendingGunlukSetorIds51.add(st.id);
  else _pendingGunlukSetorIds51.delete(st.id);

  if (saveDate === getTodayISO()) {
    recordMorningTapAndMilestone50(st.id, opt.key === "Setor", null, null);
  }

  clearTimeout(_gunlukAutoSaveTimer50);
  _gunlukAutoSaveTimer50 = setTimeout(() => { void flushPendingGunlukAutoSave51(); }, 1500);
}

// Flush pending Auto-Save immediately if Hoca clicks Back or WhatsApp before 1.5s completes
$("backFromGunlukDetailBtn")?.addEventListener("click", () => { void flushPendingGunlukAutoSave51(); }, true);
$("waGunlukBtn")?.addEventListener("click", () => { if (_gunlukAutoSaveTimer50) { clearTimeout(_gunlukAutoSaveTimer50); _gunlukAutoSaveTimer50 = null; } }, true);

function onHazirlikStatusTapAutoSave50(hs, opt) {
  if (!hs) return;
  const hDate = (hazirlikDateInput && hazirlikDateInput.value) || getTodayISO();
  if (hDate === getTodayISO()) recordMorningTapAndMilestone50(hs.id, opt.key === "Setor", null, null);

  clearTimeout(_hzAutoSaveTimer50);
  _hzAutoSaveTimer50 = setTimeout(async () => {
    const visible = getFilteredHazirlikStudents();
    const filled = visible.filter(x => hazirlikEntries[x.id] && hazirlikEntries[x.id].status);
    if (!filled.length || !isSupabaseConfigured()) return;
    const records = filled.map(x => ({ id: x.id, name: x.name, status: hazirlikEntries[x.id].status, lessonNote: "" }));
    inFlightWrites++;
    try {
      const res = await sbRpc("save_hazirlik_attendance", { p_date: hDate, p_records: records });
      if (res && res.ok && Array.isArray(res.students)) hazirlikStudents = res.students.map(normalizeHazirlikStudentRow);
      const gid = getEffectiveHazirlikGroupId() || "HAZIRLIK";
      const doneKey = `hz__${hDate}__${gid}`;
      if (visible.length > 0 && filled.length >= visible.length && !_groupDoneCelebrated50.has(doneKey)) {
        _groupDoneCelebrated50.add(doneKey);
        if (hDate === getTodayISO() && filled.every(x => hazirlikEntries[x.id].status === "Setor")) {
          recordMorningTapAndMilestone50(null, false, { id: gid, title: "Hazırlık" }, null);
        }
        playAllahRaziOlsun({ mode: "group_done", title: "Allah Razı Olsun, Hocam!", subtitle: "Hazırlık • Bugünkü yoklama %100 tamamlandı", badge: "⚡ TV Canlı Yayınlandı" });
      }
    } catch (err) {
      if (!navigator.onLine) showToast("📡 Çevrimdışı — bağlantı gelince kaydedilecek");
    } finally { inFlightWrites--; }
  }, 1500);
}

// 3) ANA SAYFA HEADER 📺 UZAKTAN KUMANDA MİNİ ÇEKMECESİ (OPSİ A)
async function sendTvRemotePatch50(mutatorFn, okMsg) {
  if (!isSupabaseConfigured()) { showToast("Supabase ayarlı değil."); return; }
  try {
    if (!_tvAdminLoaded) {
      const rows = await sbFetch("/tv_config?id=eq.main&select=*").catch(() => []);
      if (Array.isArray(rows) && rows[0]) { tvAdminConfig = { ...tvAdminConfig, ...rows[0] }; _tvAdminLoaded = true; ensureTvMetaHydrated45(); }
    }
    if (!tvAdminConfig.enabled_slides || typeof tvAdminConfig.enabled_slides !== "object") tvAdminConfig.enabled_slides = {};
    if (!tvAdminConfig.enabled_slides._meta || typeof tvAdminConfig.enabled_slides._meta !== "object") tvAdminConfig.enabled_slides._meta = {};
    mutatorFn(tvAdminConfig.enabled_slides._meta);
    await persistTvConfigSafe45(tvAdminConfig);
    if (okMsg) showToast(okMsg);
  } catch (err) {
    showToast("⚠️ TV'ye gönderilemedi: " + (err.message || err));
  }
}

async function openTvRemoteSheet50() {
  const ov = $("tvRemoteSheetOverlay"); if (!ov) return;
  if (!_tvAdminLoaded && isSupabaseConfigured()) {
    try {
      const rows = await sbFetch("/tv_config?id=eq.main&select=*");
      if (Array.isArray(rows) && rows[0]) { tvAdminConfig = { ...tvAdminConfig, ...rows[0] }; _tvAdminLoaded = true; ensureTvMetaHydrated45(); }
    } catch (_) {}
  }
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  if ($("remGuestModeChk")) $("remGuestModeChk").checked = Boolean(meta.guest_mode);
  const sn = meta.special_notice || {};
  if ($("remNoticeTitleInput")) $("remNoticeTitleInput").value = sn.active ? (sn.title || "") : "";
  if ($("remNoticeBodyInput")) $("remNoticeBodyInput").value = sn.active ? (sn.message || "") : "";
  ov.classList.remove("hidden"); ov.setAttribute("aria-hidden", "false");
  pushNavHistoryState45("sheet_tv_remote");
}
function closeTvRemoteSheet50() {
  const ov = $("tvRemoteSheetOverlay"); if (!ov) return;
  ov.classList.add("hidden"); ov.setAttribute("aria-hidden", "true");
}

if ($("openTvRemoteBtn")) $("openTvRemoteBtn").addEventListener("click", () => { void openTvRemoteSheet50(); });
if ($("closeTvRemoteBtn")) $("closeTvRemoteBtn").addEventListener("click", closeTvRemoteSheet50);
if ($("tvRemoteSheetOverlay")) $("tvRemoteSheetOverlay").addEventListener("click", (e) => { if (e.target === $("tvRemoteSheetOverlay")) closeTvRemoteSheet50(); });

if ($("remTvPrevBtn")) $("remTvPrevBtn").addEventListener("click", () => void sendTvRemotePatch50(m => { m.remote_cmd = { action: "prev", ts: Date.now() }; }, "⏮ TV: Önceki slayt"));
if ($("remTvPauseBtn")) $("remTvPauseBtn").addEventListener("click", () => void sendTvRemotePatch50(m => { m.remote_cmd = { action: "toggle_pause", ts: Date.now() }; }, "⏸ TV: Duraklat / Devam"));
if ($("remTvNextBtn")) $("remTvNextBtn").addEventListener("click", () => void sendTvRemotePatch50(m => { m.remote_cmd = { action: "next", ts: Date.now() }; }, "⏭ TV: Sonraki slayt"));
if ($("remGuestModeChk")) {
  $("remGuestModeChk").addEventListener("change", (e) => {
    const on = Boolean(e.target.checked);
    void sendTvRemotePatch50(m => { m.guest_mode = on; }, on ? "🎓 Misafir Modu AÇILDI" : "🎓 Misafir Modu kapatıldı");
  });
}
if ($("remSendNoticeBtn")) {
  $("remSendNoticeBtn").addEventListener("click", () => {
    const title = ($("remNoticeTitleInput")?.value || "").trim() || "Özel Duyuru";
    const message = ($("remNoticeBodyInput")?.value || "").trim();
    if (!message) { showToast("Lütfen duyuru mesajı yazın."); return; }
    const durMin = Number($("remNoticeDurSel")?.value || 30);
    const expiresAt = durMin > 0 ? (Date.now() + durMin * 60000) : 0;
    void sendTvRemotePatch50(m => { m.special_notice = { active: true, title, message, expiresAt, ts: Date.now() }; }, "📢 Duyuru TV'ye yayınlandı!");
  });
}
if ($("remClearNoticeBtn")) {
  $("remClearNoticeBtn").addEventListener("click", () => {
    if ($("remNoticeTitleInput")) $("remNoticeTitleInput").value = "";
    if ($("remNoticeBodyInput")) $("remNoticeBodyInput").value = "";
    void sendTvRemotePatch50(m => { m.special_notice = { active: false, title: "", message: "", expiresAt: 0, ts: Date.now() }; }, "✓ Duyuru TV'den kaldırıldı");
  });
}

// 4) YÖNETİCİ PANELİ BENTO 2x3 HUB (OPSİ 1)
function showYoneticiBentoHub50() {
  _yonBentoActive50 = null;
  if ($("yoneticiBentoHub")) $("yoneticiBentoHub").classList.remove("hidden");
  if ($("yoneticiSubHeadBar")) $("yoneticiSubHeadBar").classList.add("hidden");
  if ($("yonSubSwitchPills")) {
    $("yonSubSwitchPills").classList.add("hidden");
    $("yonSubSwitchPills").innerHTML = "";
  }
  if ($("yoneticiMainSaveBar")) $("yoneticiMainSaveBar").classList.add("hidden");
  document.querySelectorAll("#pageYoneticiPanel .yonetici-tab-pane").forEach(el => {
    el.classList.add("hidden");
  });
}

function openYoneticiBentoSection50(secKey) {
  _yonBentoActive50 = secKey;
  if ($("yoneticiBentoHub")) $("yoneticiBentoHub").classList.add("hidden");
  if ($("yoneticiSubHeadBar")) $("yoneticiSubHeadBar").classList.remove("hidden");
  const pills = $("yonSubSwitchPills");
  if (pills) { pills.classList.add("hidden"); pills.innerHTML = ""; }

  const titles = {
    tv_look: "📺 TV & Görünüm",
    tv_content: "📜 Aylık İçerik",
    groups_holiday: "👥 Gruplar & Tatil",
    manevi_muf: "🎙️ Manevi & Müfredat",
    security: "🔐 Güvenlik & PIN",
    donem: "🎓 Yeni Dönem"
  };
  if ($("yonSubTitleLbl")) $("yonSubTitleLbl").textContent = titles[secKey] || "Yönetim";

  if (secKey === "tv_look") {
    if ($("yoneticiTabTv")) $("yoneticiTabTv").setAttribute("data-tv-section", "look");
    setYoneticiTab("tv");
  } else if (secKey === "tv_content") {
    if ($("yoneticiTabTv")) $("yoneticiTabTv").setAttribute("data-tv-section", "content");
    setYoneticiTab("tv");
  } else if (secKey === "groups_holiday") {
    setYoneticiTab("gruplar");
    if (pills) {
      pills.classList.remove("hidden");
      pills.innerHTML = `<button type="button" class="yon-sub-pill-btn active" data-ysub="gruplar">👥 Gruplar</button><button type="button" class="yon-sub-pill-btn" data-ysub="tatil">🏖️ Tatil Planı</button>`;
    }
  } else if (secKey === "manevi_muf") {
    setYoneticiTab("manevi");
    if (pills) {
      pills.classList.remove("hidden");
      pills.innerHTML = `<button type="button" class="yon-sub-pill-btn active" data-ysub="manevi">🎙️ Manevi Program</button><button type="button" class="yon-sub-pill-btn" data-ysub="mufredat">📊 Müfredat Excel</button>`;
    }
  } else if (secKey === "security") {
    setYoneticiTab("genel");
  } else if (secKey === "donem") {
    setYoneticiTab("donem");
  }
  pushNavHistoryState45("yon_bento_" + secKey);
}

if ($("yoneticiBentoHub")) {
  $("yoneticiBentoHub").addEventListener("click", (e) => {
    const card = e.target.closest("[data-ybento]");
    if (card) openYoneticiBentoSection50(card.getAttribute("data-ybento"));
  });
}
if ($("yonBackToHubBtn")) $("yonBackToHubBtn").addEventListener("click", () => showYoneticiBentoHub50());
if ($("yonSubSwitchPills")) {
  $("yonSubSwitchPills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ysub]"); if (!btn) return;
    $("yonSubSwitchPills").querySelectorAll(".yon-sub-pill-btn").forEach(b => b.classList.toggle("active", b === btn));
    setYoneticiTab(btn.getAttribute("data-ysub"));
  });
}

// Reset Yönetici to Bento Hub whenever opened
const _origPopulateYon50 = populateYoneticiPanelFields;
populateYoneticiPanelFields = function () {
  _origPopulateYon50();
  showYoneticiBentoHub50();
};

// Integrate TV Remote Sheet & Yönetici Bento Back into Android/iPhone Smart Back
const _origCloseOverlay50 = closeTopOpenOverlay45;
closeTopOpenOverlay45 = function () {
  if ($("tvRemoteSheetOverlay") && !$("tvRemoteSheetOverlay").classList.contains("hidden")) {
    closeTvRemoteSheet50();
    return true;
  }
  if (getActivePage45() === pageYoneticiPanel && _yonBentoActive50) {
    showYoneticiBentoHub50();
    return true;
  }
  return _origCloseOverlay50();
};

// Pack & Populate new ist50 TV Config fields (Hijri, Streak, Morning, Sleep, Namaz, Chime)
const _origPack48_50 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack48_50(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  en.hijri = (readDom && $("tvSlideHijriChk")) ? Boolean($("tvSlideHijriChk").checked) : (en.hijri !== false);
  en.streak = (readDom && $("tvSlideStreakChk")) ? Boolean($("tvSlideStreakChk").checked) : (en.streak !== false);
  en._meta = {
    ...prevMeta,
    hijri_offset: (readDom && $("tvHijriOffsetSel")) ? Number($("tvHijriOffsetSel").value) : (Number(prevMeta.hijri_offset) || 0),
    morning_enabled: (readDom && $("tvMorningEnabledChk")) ? Boolean($("tvMorningEnabledChk").checked) : (prevMeta.morning_enabled !== false),
    morning_start: (readDom && $("tvMorningStartInp") && $("tvMorningStartInp").value) || prevMeta.morning_start || "05:30",
    morning_end: (readDom && $("tvMorningEndInp") && $("tvMorningEndInp").value) || prevMeta.morning_end || "11:45",
    namaz_screen_enabled: (readDom && $("tvNamazScreenChk")) ? Boolean($("tvNamazScreenChk").checked) : (prevMeta.namaz_screen_enabled !== false),
    sleep_enabled: (readDom && $("tvSleepEnabledChk")) ? Boolean($("tvSleepEnabledChk").checked) : (prevMeta.sleep_enabled !== false),
    sound_chime: (readDom && $("tvSoundChimeChk")) ? Boolean($("tvSoundChimeChk").checked) : (prevMeta.sound_chime !== false)
  };
  out.enabled_slides = en;
  return out;
};

const _origPop48_50 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop48_50();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvSlideHijriChk")) $("tvSlideHijriChk").checked = en.hijri !== false;
  if ($("tvSlideStreakChk")) $("tvSlideStreakChk").checked = en.streak !== false;
  if ($("tvHijriOffsetSel")) $("tvHijriOffsetSel").value = String(Number(meta.hijri_offset) || 0);
  if ($("tvMorningEnabledChk")) $("tvMorningEnabledChk").checked = meta.morning_enabled !== false;
  if ($("tvMorningStartInp")) $("tvMorningStartInp").value = meta.morning_start || "05:30";
  if ($("tvMorningEndInp")) $("tvMorningEndInp").value = meta.morning_end || "11:45";
  if ($("tvNamazScreenChk")) $("tvNamazScreenChk").checked = meta.namaz_screen_enabled !== false;
  if ($("tvSleepEnabledChk")) $("tvSleepEnabledChk").checked = meta.sleep_enabled !== false;
  if ($("tvSoundChimeChk")) $("tvSoundChimeChk").checked = meta.sound_chime !== false;
};


// ============================================================================
// v=ist52 HP WIRING:
// 1) Birleştirilmiş Vermeyenler Stili + Hadis TV Görünümü (Auto / Ivory / Dark)
// 2) Ayrı Hadis & Galeri Slaytları (eski hadis_gallery otomatik bölünür)
// 3) Video Direkt Yükleme (Supabase Storage) + ▶ Şimdi TV'de Oynat
// ============================================================================
const _origHydrate52 = ensureTvMetaHydrated45;
ensureTvMetaHydrated45 = function () {
  _origHydrate52();
  // Eski hadis_gallery sırasını otomatik hadis + gallery olarak ayır
  if (tvSlideOrder45.includes("hadis_gallery")) {
    const i = tvSlideOrder45.indexOf("hadis_gallery");
    tvSlideOrder45.splice(i, 1, "hadis", "gallery");
  }
  TV_DEFAULT_ORDER_45.forEach(k => { if (!tvSlideOrder45.includes(k)) tvSlideOrder45.push(k); });
  tvSlideOrder45 = tvSlideOrder45.filter((v, idx, arr) => TV_SLIDE_LABELS_45[v] && arr.indexOf(v) === idx);
};

const _origPack50_52 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack50_52(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const vSel = (readDom && $("tvVermediStyleSelect")) ? $("tvVermediStyleSelect").value : (out.vermedi_style === "classic" ? "classic" : (prevMeta.red_concept || "rotate"));
  const hStyle = (readDom && $("tvHadisStyleSel")) ? $("tvHadisStyleSel").value : (prevMeta.hadis_style || "auto");
  en.hadis = (readDom && $("tvSlideHadisChk")) ? Boolean($("tvSlideHadisChk").checked) : (en.hadis !== false);
  en.gallery = (readDom && $("tvSlideGalleryChk")) ? Boolean($("tvSlideGalleryChk").checked) : (en.gallery !== false);
  en.hadis_gallery = en.hadis || en.gallery;
  en._meta = { ...prevMeta, red_concept: vSel, hadis_style: hStyle };
  out.enabled_slides = en;
  out.vermedi_style = (vSel === "classic") ? "classic" : "dramatic";
  return out;
};

const _origPop50_52 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop50_52();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvVermediStyleSelect")) {
    $("tvVermediStyleSelect").value = (tvAdminConfig.vermedi_style === "classic") ? "classic" : (meta.red_concept || "rotate");
  }
  if ($("tvHadisStyleSel")) $("tvHadisStyleSel").value = meta.hadis_style || "auto";
  if ($("tvSlideHadisChk")) $("tvSlideHadisChk").checked = en.hadis !== undefined ? en.hadis !== false : (en.hadis_gallery !== false);
  if ($("tvSlideGalleryChk")) $("tvSlideGalleryChk").checked = en.gallery !== undefined ? en.gallery !== false : (en.hadis_gallery !== false);
};

// Also save selected Hadis TV Görünümü immediately when clicking Hadis Save button
if ($("tvHadisStyleSel")) {
  $("tvHadisStyleSel").addEventListener("change", () => {
    const val = $("tvHadisStyleSel").value || "auto";
    void sendTvRemotePatch50(m => { m.hadis_style = val; }, "✅ Hadis TV görünümü güncellendi");
  });
}

// Direct MP4 upload to Supabase Storage (bucket: tv-media)
if ($("tvVideoFileInput")) {
  $("tvVideoFileInput").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const hint = $("tvVideoUploadHint");
    if (!isSupabaseConfigured()) { showToast("Supabase ayarlı değil."); return; }
    if (f.size > 48 * 1024 * 1024) {
      if (hint) hint.textContent = "⚠️ Video 48 MB'dan büyük. Lütfen sıkıştırıp tekrar yükleyin veya harici MP4 linki yapıştırın.";
      e.target.value = "";
      return;
    }
    try {
      if (hint) hint.textContent = "⏳ Video Supabase Storage'a yükleniyor...";
      const ext = (f.name.split(".").pop() || "mp4").replace(/[^a-z0-9]/gi, "").toLowerCase() || "mp4";
      const objPath = `tebrik_${Date.now()}.${ext}`;
      const baseRoot = SUPABASE_URL.replace(/\/+$/, "").replace(/\/rest\/v1\/?$/, "");
      const upUrl = `${baseRoot}/storage/v1/object/tv-media/${objPath}`;
      const resp = await fetch(upUrl, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": f.type || "video/mp4",
          "x-upsert": "true"
        },
        body: f
      });
      if (!resp.ok) {
        throw new Error(`Storage 'tv-media' bucket hazır değil (HTTP ${resp.status}). Supabase Storage'da 'tv-media' (Public) bucket açın veya doğrudan MP4 URL yapıştırın.`);
      }
      const pubUrl = `${baseRoot}/storage/v1/object/public/tv-media/${objPath}`;
      if ($("tvVideoUrlInput")) $("tvVideoUrlInput").value = pubUrl;
      if (hint) hint.textContent = "✅ Video yüklendi! Kaydet veya 'Şimdi TV'de Oynat' butonuna basın.";
      showToast("✅ Video başarıyla yüklendi");
    } catch (err) {
      if (hint) hint.textContent = "⚠️ " + (err.message || err);
      showToast("⚠️ Video yüklenemedi");
    } finally { e.target.value = ""; }
  });
}

if ($("tvPlayVideoNowBtn")) {
  $("tvPlayVideoNowBtn").addEventListener("click", async () => {
    const url = ($("tvVideoUrlInput")?.value || "").trim();
    if (!url) { showToast("Önce MP4 video yükleyin veya URL girin."); return; }
    const cfg = collectTvConfigFromDom();
    if (!cfg.enabled_slides._meta) cfg.enabled_slides._meta = {};
    cfg.enabled_slides.video = true;
    cfg.enabled_slides._meta.remote_cmd = { action: "jump_video", ts: Date.now() };
    try {
      await persistTvConfigSafe45(cfg);
      showToast("🎬 Video kaydedildi — TV anında oynatmaya geçiyor!");
    } catch (err) {
      showToast("⚠️ Hata: " + (err.message || err));
    }
  });
}

if ($("tvClearVideoBtn")) {
  $("tvClearVideoBtn").addEventListener("click", async () => {
    if ($("tvVideoUrlInput")) $("tvVideoUrlInput").value = "";
    const cfg = collectTvConfigFromDom();
    try {
      await persistTvConfigSafe45(cfg);
      if ($("tvVideoUploadHint")) $("tvVideoUploadHint").textContent = "✓ Video kaldırıldı — slayt TV'de otomatik gizlenir.";
      showToast("✓ Video kaldırıldı");
    } catch (_) {}
  });
}


// ============================================================================
// v=ist53 GARANTİ AUTO-SAVE & ANINDA SENKRONİZASYON FİKSİ:
// - Hızlı art arda dokunuşlarda yarış durumunu (race condition) önler
// - Hazırlık Ezber ve Günlük Ders'ten Geri/WA/Swipe ile çıkarken bekleyen kaydı anında gönderir
// ============================================================================
let _gunlukSavingInFlight53 = false, _gunlukNeedsResave53 = false;
const _origFlushGunluk53 = flushPendingGunlukAutoSave51;
flushPendingGunlukAutoSave51 = async function () {
  if (_gunlukSavingInFlight53) {
    _gunlukNeedsResave53 = true;
    return;
  }
  _gunlukSavingInFlight53 = true;
  try {
    await _origFlushGunluk53();
  } finally {
    _gunlukSavingInFlight53 = false;
    if (_gunlukNeedsResave53) {
      _gunlukNeedsResave53 = false;
      _gunlukAutoSaveTimer50 = setTimeout(() => { void flushPendingGunlukAutoSave51(); }, 250);
    }
  }
};

async function flushPendingHazirlikAutoSave53() {
  if (!_hzAutoSaveTimer50) return;
  clearTimeout(_hzAutoSaveTimer50);
  _hzAutoSaveTimer50 = null;
  const visible = getFilteredHazirlikStudents();
  const filled = visible.filter(x => hazirlikEntries[x.id] && hazirlikEntries[x.id].status);
  if (!filled.length || !isSupabaseConfigured()) return;
  const hDate = (hazirlikDateInput && hazirlikDateInput.value) || getTodayISO();
  const records = filled.map(x => ({ id: x.id, name: x.name, status: hazirlikEntries[x.id].status, lessonNote: "" }));
  inFlightWrites++;
  try {
    const res = await sbRpc("save_hazirlik_attendance", { p_date: hDate, p_records: records });
    if (res && res.ok && Array.isArray(res.students)) hazirlikStudents = res.students.map(normalizeHazirlikStudentRow);
  } catch (_) {} finally { inFlightWrites--; }
}

$("backFromHazirlikBtn")?.addEventListener("click", () => { void flushPendingHazirlikAutoSave53(); }, true);
$("waHazirlikBtn")?.addEventListener("click", () => { void flushPendingHazirlikAutoSave53(); }, true);

const _origSmartBack53 = performSmartBack45;
performSmartBack45 = function (fromPopstate = false) {
  void flushPendingGunlukAutoSave51();
  void flushPendingHazirlikAutoSave53();
  return _origSmartBack53(fromPopstate);
};


// ============================================================================
// v=ist54 HP ENGINE UPGRADE:
// 1) Dynamic Island Allah Razı Olsun (Opsi A: Ekranı Kapatmaz • Opsi B: Sadece Grup %100 / Cüz-Tur + Ayarlar Anahtarı)
// 2) Çoklu Telefon Güvenli Sabah Saat Senkronu (Her kayıtta sunucu ile birleştirir + milisaniye hassasiyet)
// 3) Hazırlık Ezber Tek Dokunuş Auto-Save (Kaydet butonsuz)
// 4) Bildirim Saatleri Yönetimi (Yönetici -> Manevi • Tüm Bildirimler Dakika Hassasiyetli)
// ============================================================================
const BLESSING_ANIM_KEY_54 = "farukiye_blessing_anim_v1";
function isBlessingAnimEnabled54() {
  try { return localStorage.getItem(BLESSING_ANIM_KEY_54) !== "kapali"; } catch (_) { return true; }
}


// Override playAllahRaziOlsun -> Opsi A Dynamic Island Pill + Opsi B (Only group_done / milestone!)
playAllahRaziOlsun = function (opts = {}) {
  const mode = opts && opts.mode;
  // Opsi B: Sıradan ayar kayıtlarında rahatsız etme; yalnızca grup %100 bitince veya Cüz/Tur kutlamasında göster
  if (mode !== "group_done" && mode !== "milestone") return;
  if (!isBlessingAnimEnabled54()) return;

  const ov = $("blessingOverlay"), card = $("blessingCard");
  if (!ov) return;
  const isMilestone = mode === "milestone";
  if (card) card.classList.toggle("is-milestone", isMilestone);
  if ($("blessingTitle")) $("blessingTitle").textContent = (opts && opts.title) || "Allah Razı Olsun, Hocam!";
  if ($("blessingSub")) $("blessingSub").textContent = (opts && opts.subtitle) || "Bugünkü yoklama %100 tamamlandı";
  if ($("blessingRingBadge")) $("blessingRingBadge").textContent = isMilestone ? "🎉" : "100%";

  const path = ov.querySelector(".aurora-check-path");
  if (path) { path.style.animation = "none"; void path.getBoundingClientRect(); path.style.animation = ""; }

  ov.classList.remove("hidden");
  ov.setAttribute("aria-hidden", "false");
  clearTimeout(playAllahRaziOlsun._timer);
  playAllahRaziOlsun._timer = setTimeout(() => {
    ov.classList.add("hidden");
    ov.setAttribute("aria-hidden", "true");
  }, isMilestone ? 3000 : 2400);
};
if ($("blessingCard")) {
  $("blessingCard").addEventListener("click", () => {
    clearTimeout(playAllahRaziOlsun._timer);
    if ($("blessingOverlay")) { $("blessingOverlay").classList.add("hidden"); $("blessingOverlay").setAttribute("aria-hidden", "true"); }
  });
}

// 2) BULLETPROOF MULTI-PHONE MORNING_TAPS MERGE (Millisecond Epoch + Always Fetch Latest Server State!)
let _pendingTapAdds54 = {}, _pendingTapRemoves54 = new Set(), _pendingFastGrp54 = null, _pendingMilestones54 = [];
let _tapFlushInFlight54 = false, _tapNeedsReflush54 = false;

async function flushMorningTapsToServer54() {
  if (!isSupabaseConfigured() || !navigator.onLine) return;
  if (_tapFlushInFlight54) { _tapNeedsReflush54 = true; return; }
  _tapFlushInFlight54 = true;
  const todayISO = getTodayISO();
  const adds = { ..._pendingTapAdds54 };
  const removes = new Set(_pendingTapRemoves54);
  const fastGrp = _pendingFastGrp54;
  const miles = _pendingMilestones54.slice();
  _pendingTapAdds54 = {};
  _pendingTapRemoves54.clear();
  _pendingFastGrp54 = null;
  _pendingMilestones54 = [];

  try {
    // ALWAYS fetch latest server tv_config so Hoca A & Hoca B NEVER overwrite each other's timestamps!
    const rows = await sbFetch("/tv_config?id=eq.main&select=*").catch(() => []);
    if (Array.isArray(rows) && rows[0]) {
      tvAdminConfig = { ...tvAdminConfig, ...rows[0] };
      _tvAdminLoaded = true;
      ensureTvMetaHydrated45();
    }
    if (!tvAdminConfig.enabled_slides || typeof tvAdminConfig.enabled_slides !== "object") tvAdminConfig.enabled_slides = {};
    if (!tvAdminConfig.enabled_slides._meta || typeof tvAdminConfig.enabled_slides._meta !== "object") tvAdminConfig.enabled_slides._meta = {};
    const meta = tvAdminConfig.enabled_slides._meta;
    const srvTaps = (meta.morning_taps && meta.morning_taps.dateISO === todayISO)
      ? { dateISO: todayISO, entries: { ...(meta.morning_taps.entries || {}) }, fastestGroup: meta.morning_taps.fastestGroup || null }
      : { dateISO: todayISO, entries: {}, fastestGroup: null };

    // Remove students explicitly changed away from Setor
    removes.forEach(sid => { delete srvTaps.entries[sid]; });

    // Merge additions: ALWAYS preserve the EARLIEST timestamp so a student NEVER drops from #2 to #4!
    Object.keys(adds).forEach(sid => {
      const incoming = adds[sid];
      const existing = srvTaps.entries[sid];
      if (!existing) {
        srvTaps.entries[sid] = incoming;
      } else {
        const exMs = (typeof existing === "object" && Number(existing.ms) > 0) ? Number(existing.ms) : Number.MAX_SAFE_INTEGER;
        const inMs = (typeof incoming === "object" && Number(incoming.ms) > 0) ? Number(incoming.ms) : Number.MAX_SAFE_INTEGER;
        if (inMs < exMs) srvTaps.entries[sid] = incoming;
      }
    });

    if (fastGrp && !srvTaps.fastestGroup) srvTaps.fastestGroup = fastGrp;
    meta.morning_taps = srvTaps;

    if (miles.length) {
      const prevM = Array.isArray(meta.juz_milestones) ? meta.juz_milestones : [];
      meta.juz_milestones = prevM.concat(miles).filter((v, i, a) => a.findIndex(x => x.ts === v.ts) === i).slice(-15);
    }

    await persistTvConfigSafe45(tvAdminConfig);
  } catch (_) {
    // Re-queue on transient failure
    Object.assign(_pendingTapAdds54, adds);
    removes.forEach(r => _pendingTapRemoves54.add(r));
    if (fastGrp && !_pendingFastGrp54) _pendingFastGrp54 = fastGrp;
    if (miles.length) _pendingMilestones54 = miles.concat(_pendingMilestones54);
  } finally {
    _tapFlushInFlight54 = false;
    if (_tapNeedsReflush54) {
      _tapNeedsReflush54 = false;
      setTimeout(() => { void flushMorningTapsToServer54(); }, 300);
    }
  }
}

recordMorningTapAndMilestone50 = function (studentId, isSetor, fastestGrpObj = null, milestoneObj = null) {
  const todayISO = getTodayISO();
  const nowMs = Date.now();
  const nowT = getNowBdtHhMm50();
  if (studentId) {
    if (isSetor) {
      _pendingTapRemoves54.delete(studentId);
      if (!_pendingTapAdds54[studentId]) {
        _pendingTapAdds54[studentId] = { t: nowT.hhmmss, ms: nowMs };
      }
    } else {
      delete _pendingTapAdds54[studentId];
      _pendingTapRemoves54.add(studentId);
    }
  }
  if (fastestGrpObj && !_pendingFastGrp54) {
    _pendingFastGrp54 = { ...fastestGrpObj, time: nowT.hhmm };
  }
  if (milestoneObj) {
    _pendingMilestones54.push({ ...milestoneObj, dateISO: todayISO, ts: nowMs });
  }
  clearTimeout(_tvMetaFlushTimer50);
  _tvMetaFlushTimer50 = setTimeout(() => { void flushMorningTapsToServer54(); }, 900);
};

// 3) HAZIRLIK EZBER TEK DOKUNUŞ AUTO-SAVE (Home -> Hazırlık Ezber)
let _hzEzberAutoTimer54 = null, _hzEzberInFlight54 = false, _hzEzberNeedsResave54 = false;

async function flushPendingHazirlikEzberAutoSave54() {
  if (!_hzEzberAutoTimer54) return;
  clearTimeout(_hzEzberAutoTimer54);
  _hzEzberAutoTimer54 = null;
  if (_hzEzberInFlight54) { _hzEzberNeedsResave54 = true; return; }
  const { records, totalCount } = collectHazirlikEzberRecords();
  if (!records.length) return;
  const saveDate = currentEzberDate || getTodayISO();
  const gid = selectedEzberGroupFilter || "HAZIRLIK";
  _hzEzberInFlight54 = true;
  try {
    await executeHazirlikEzberSave(records, totalCount, false);
    const doneKey = `hzez__${saveDate}__${gid}`;
    if (totalCount > 0 && records.length >= totalCount && !_groupDoneCelebrated50.has(doneKey)) {
      _groupDoneCelebrated50.add(doneKey);
      const grpObj = getActiveHazirlikGroupObjForEzber();
      const grpTitle = (grpObj && grpObj.title) || "Hazırlık Ezber";
      if (saveDate === getTodayISO() && records.every(r => r.status === "Setor")) {
        recordMorningTapAndMilestone50(null, false, { id: gid, title: grpTitle }, null);
      }
      playAllahRaziOlsun({ mode: "group_done", title: "Allah Razı Olsun, Hocam!", subtitle: `${grpTitle} • %100 tamamlandı • TV Yayında` });
    }
  } finally {
    _hzEzberInFlight54 = false;
    if (_hzEzberNeedsResave54) {
      _hzEzberNeedsResave54 = false;
      _hzEzberAutoTimer54 = setTimeout(() => { void flushPendingHazirlikEzberAutoSave54(); }, 250);
    }
  }
}

function onHazirlikEzberTapAutoSave54(hs, opt) {
  if (!hs) return;
  const saveDate = currentEzberDate || getTodayISO();
  if (saveDate === getTodayISO()) {
    recordMorningTapAndMilestone50(hs.id, opt.key === "Setor", null, null);
  }
  clearTimeout(_hzEzberAutoTimer54);
  _hzEzberAutoTimer54 = setTimeout(() => { void flushPendingHazirlikEzberAutoSave54(); }, 1400);
}

$("waHzTakibatDetailBtn")?.addEventListener("click", () => { void flushPendingHazirlikEzberAutoSave54(); }, true);
$("backFromHazirlikBtn")?.addEventListener("click", () => { void flushPendingHazirlikEzberAutoSave54(); }, true);

const _origSmartBack54 = performSmartBack45;
performSmartBack45 = function (fromPopstate = false) {
  void flushPendingHazirlikEzberAutoSave54();
  return _origSmartBack54(fromPopstate);
};

// 4) BİLDİRİM SAATLERİ YÖNETİMİ (Yönetici -> Manevi • Tüm 9 Slot + 2 Anlık Anahtar)
const NOTIF_SLOT_DEFAULTS_54 = {
  sohbet_mon: "09:00", asir_mon: "14:00", asir_tue: "14:00",
  sohbet_wed: "09:00", asir_thu: "14:00", burde_thu: "15:00",
  asir_fri: "14:00", saturday_mufredat: "14:00", saturday_hadis: "14:00"
};

async function populateNotifScheduleAdmin54() {
  if (!_tvAdminLoaded && isSupabaseConfigured()) {
    try {
      const rows = await sbFetch("/tv_config?id=eq.main&select=*");
      if (Array.isArray(rows) && rows[0]) { tvAdminConfig = { ...tvAdminConfig, ...rows[0] }; _tvAdminLoaded = true; ensureTvMetaHydrated45(); }
    } catch (_) {}
  }
  const ns = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta && tvAdminConfig.enabled_slides._meta.notif_schedules) || {};
  Object.keys(NOTIF_SLOT_DEFAULTS_54).forEach(k => {
    const cfg = ns[k] || {};
    const chk = $(`nsChk_${k}`), inp = $(`nsTime_${k}`);
    if (chk) chk.checked = cfg.enabled !== false;
    if (inp) inp.value = (cfg.time && /^\d{2}:\d{2}$/.test(cfg.time)) ? cfg.time : NOTIF_SLOT_DEFAULTS_54[k];
  });
  if ($("nsChk_instant_daily")) $("nsChk_instant_daily").checked = ns.instant_daily !== false;
  if ($("nsChk_instant_weekly_miss")) $("nsChk_instant_weekly_miss").checked = ns.instant_weekly_miss !== false;
}

const _origRenderManevi54 = renderYoneticiManeviTab;
renderYoneticiManeviTab = function () {
  _origRenderManevi54();
  void populateNotifScheduleAdmin54();
};

if ($("saveNotifSchedBtn")) {
  $("saveNotifSchedBtn").addEventListener("click", async () => {
    const nextNs = {
      instant_daily: $("nsChk_instant_daily") ? Boolean($("nsChk_instant_daily").checked) : true,
      instant_weekly_miss: $("nsChk_instant_weekly_miss") ? Boolean($("nsChk_instant_weekly_miss").checked) : true
    };
    Object.keys(NOTIF_SLOT_DEFAULTS_54).forEach(k => {
      const chk = $(`nsChk_${k}`), inp = $(`nsTime_${k}`);
      nextNs[k] = {
        enabled: chk ? Boolean(chk.checked) : true,
        time: (inp && /^\d{2}:\d{2}$/.test(inp.value)) ? inp.value : NOTIF_SLOT_DEFAULTS_54[k]
      };
    });
    const btn = $("saveNotifSchedBtn");
    btn.disabled = true;
    setManeviAdminHint("notifSchedStatus", "⏳ Bildirim saatleri kaydediliyor...", "info");
    try {
      await sendTvRemotePatch50(m => { m.notif_schedules = nextNs; }, "");
      setManeviAdminHint("notifSchedStatus", "✅ Tüm bildirim saatleri kaydedildi! Yeni saatler hemen aktif oldu.", "ok");
    } catch (err) {
      setManeviAdminHint("notifSchedStatus", "⚠️ Kaydedilemedi: " + (err.message || err), "err");
    } finally {
      btn.disabled = false;
    }
  });
}


// ============================================================================
// v=ist55 HP ENGINE UPGRADE:
// 1) Merkezi "✨ Allah Razı Olsun" Anahtarı (Yönetici -> Güvenlik & PIN • Tüm Hocalara Anında Senkron)
// 2) Sabahın İlkleri Slayt Sırası & Anahtarı (#tvSlideMorningChk)
// 3) Kırmızı Bölgeden Kurtulan / Telafi Yapan Talebeleri Otomatik Algıla -> tv_config._meta.freed_today
// ============================================================================

// 1) Centralized Allah Razı Olsun setting (synced across ALL Hocas via tv_config._meta.blessing_anim_enabled)
isBlessingAnimEnabled54 = function () {
  const meta = tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta;
  if (meta && typeof meta.blessing_anim_enabled === "boolean") {
    return meta.blessing_anim_enabled;
  }
  try { return localStorage.getItem(BLESSING_ANIM_KEY_54) !== "kapali"; } catch (_) { return true; }
};

function syncCentralBlessingSettingCache55() {
  const meta = tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta;
  if (meta && typeof meta.blessing_anim_enabled === "boolean") {
    try { localStorage.setItem(BLESSING_ANIM_KEY_54, meta.blessing_anim_enabled ? "acik" : "kapali"); } catch (_) {}
    if ($("yonBlessingAnimSelect")) {
      $("yonBlessingAnimSelect").value = meta.blessing_anim_enabled ? "acik" : "kapali";
    }
  }
}

const _origHydrate55 = ensureTvMetaHydrated45;
ensureTvMetaHydrated45 = function () {
  _origHydrate55();
  syncCentralBlessingSettingCache55();
};

const _origPopulateYon55 = populateYoneticiPanelFields;
populateYoneticiPanelFields = function () {
  _origPopulateYon55();
  if ($("yonBlessingAnimSelect")) {
    $("yonBlessingAnimSelect").value = isBlessingAnimEnabled54() ? "acik" : "kapali";
  }
};

if ($("yonBlessingAnimSelect")) {
  $("yonBlessingAnimSelect").addEventListener("change", (e) => {
    const enabled = e.target.value !== "kapali";
    try { localStorage.setItem(BLESSING_ANIM_KEY_54, enabled ? "acik" : "kapali"); } catch (_) {}
    void sendTvRemotePatch50(
      m => { m.blessing_anim_enabled = enabled; },
      enabled ? "✨ Allah Razı Olsun kapsülü tüm hocalarda AÇILDI" : "✨ Allah Razı Olsun kapsülü tüm hocalarda kapatıldı"
    );
  });
}

// 2) Morning Slide checkbox pack/pop
const _origPack52_55 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack52_55(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  en.morning = (readDom && $("tvSlideMorningChk")) ? Boolean($("tvSlideMorningChk").checked) : (en.morning !== false);
  out.enabled_slides = en;
  return out;
};

const _origPop52_55 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop52_55();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  if ($("tvSlideMorningChk")) $("tvSlideMorningChk").checked = en.morning !== false;
};

// 3) KIRMIZI BÖLGEDEN KURTULAN / TELAFİ YAPAN TALEBE OTOMATİK ALGILAMA
function addDaysIsoLocal55(iso, delta) {
  const dt = new Date(`${iso}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}
function getMondayIsoLocal55(iso) {
  const dt = new Date(`${iso}T00:00:00Z`);
  const dow = dt.getUTCDay();
  const diff = dow === 0 ? -6 : (1 - dow);
  dt.setUTCDate(dt.getUTCDate() + diff);
  return dt.toISOString().slice(0, 10);
}
function isGroupHolLocal55(gid, iso) {
  if (!Array.isArray(holidays)) return false;
  return holidays.some(h => {
    const hg = String(h.groupId || h.group || "ALL").trim();
    const s = String(h.start || h.startDate || "").slice(0, 10);
    const e = String(h.end || h.endDate || s).slice(0, 10);
    return (hg === "ALL" || hg === gid) && s && iso >= s && iso <= e;
  });
}

function evalStudentRedZoneStatus55(sid, gid, isHz) {
  const todayISO = getTodayISO();
  const weekMon = getMondayIsoLocal55(todayISO);
  const weekSat = addDaysIsoLocal55(weekMon, 5);
  const todayCap = todayISO <= weekSat ? todayISO : weekSat;
  const logMap = isHz ? _hzEzberLogByDateSid : _logByDateSid;

  let wVermedi = 0;
  let d = weekMon;
  while (d <= todayCap) {
    if (!isGroupHolLocal55(gid, d)) {
      const row = logMap && logMap.get(`${d}__${sid}`);
      const st = row ? String(row.status || "") : "";
      if (st === "Tidak Setor") wVermedi++;
    }
    d = addDaysIsoLocal55(d, 1);
  }

  let activeStreak = 0, foundLatest = false, cur = todayCap;
  const lookbackMin = addDaysIsoLocal55(weekMon, -7);
  while (cur >= lookbackMin) {
    if (!isGroupHolLocal55(gid, cur)) {
      const row = logMap && logMap.get(`${cur}__${sid}`);
      const st = row ? String(row.status || "") : "";
      if (!foundLatest) {
        if (st) {
          foundLatest = true;
          if (st === "Tidak Setor") activeStreak = 1;
          else if (st === "Setor") { activeStreak = 0; break; }
          else foundLatest = false;
        }
      } else {
        if (st === "Tidak Setor") activeStreak++;
        else if (st === "Setor") break;
      }
    }
    cur = addDaysIsoLocal55(cur, -1);
  }
  return { wVermedi, activeStreak, inRed: (wVermedi >= 3) || (activeStreak >= 2) };
}

let _pendingFreedAdds55 = {}, _pendingFreedRemoves55 = new Set(), _freedFlushTimer55 = null;
async function flushFreedTodayToServer55() {
  if (!isSupabaseConfigured() || !navigator.onLine) return;
  const todayISO = getTodayISO();
  const adds = { ..._pendingFreedAdds55 };
  const removes = new Set(_pendingFreedRemoves55);
  _pendingFreedAdds55 = {};
  _pendingFreedRemoves55.clear();
  if (!Object.keys(adds).length && !removes.size) return;

  try {
    const rows = await sbFetch("/tv_config?id=eq.main&select=*").catch(() => []);
    if (Array.isArray(rows) && rows[0]) {
      tvAdminConfig = { ...tvAdminConfig, ...rows[0] };
      _tvAdminLoaded = true;
      ensureTvMetaHydrated45();
    }
    if (!tvAdminConfig.enabled_slides || typeof tvAdminConfig.enabled_slides !== "object") tvAdminConfig.enabled_slides = {};
    if (!tvAdminConfig.enabled_slides._meta || typeof tvAdminConfig.enabled_slides._meta !== "object") tvAdminConfig.enabled_slides._meta = {};
    const meta = tvAdminConfig.enabled_slides._meta;
    const prev = (meta.freed_today && meta.freed_today.dateISO === todayISO && Array.isArray(meta.freed_today.entries))
      ? meta.freed_today.entries : [];

    const byId = new Map();
    prev.forEach(e => { if (e && e.id && !removes.has(e.id)) byId.set(e.id, e); });
    Object.values(adds).forEach(e => { if (e && e.id) byId.set(e.id, e); });
    meta.freed_today = { dateISO: todayISO, entries: Array.from(byId.values()).slice(-15) };
    await persistTvConfigSafe45(tvAdminConfig);
  } catch (_) {}
}

function queueFreedDiffCheck55(saveDate, records, isHz, beforeMap) {
  const todayISO = getTodayISO();
  const weekMon = getMondayIsoLocal55(todayISO);
  if (!saveDate || saveDate < weekMon || saveDate > todayISO) return;

  let changed = false;
  records.forEach(r => {
    const sid = String(r.id).trim();
    const prev = beforeMap.get(sid);
    if (!prev) return;
    const after = evalStudentRedZoneStatus55(sid, prev.gid, isHz);
    if (prev.inRed && !after.inRed) {
      const isTelafi = (saveDate < todayISO) || (after.wVermedi < prev.wVermedi);
      const label = isTelafi
        ? `Telafi ile Kurtuldu (${prev.wVermedi} → ${after.wVermedi} Vermedi)`
        : "Bugün Dersini Verdi • Serbest!";
      _pendingFreedRemoves55.delete(sid);
      _pendingFreedAdds55[sid] = {
        id: sid, name: prev.name, groupTitle: prev.groupTitle, neviLabel: prev.neviLabel,
        photoUrl: prev.photoUrl || "", prevVermedi: prev.wVermedi, nowVermedi: after.wVermedi,
        prevStreak: prev.activeStreak, label, ts: Date.now()
      };
      changed = true;
    } else if (!prev.inRed && after.inRed) {
      delete _pendingFreedAdds55[sid];
      _pendingFreedRemoves55.add(sid);
      changed = true;
    }
  });
  if (changed) {
    clearTimeout(_freedFlushTimer55);
    _freedFlushTimer55 = setTimeout(() => { void flushFreedTodayToServer55(); }, 1100);
  }
}

// Wrap executeGunlukSave & executeHazirlikEzberSave to detect Freed / Telafi automatically!
const _origExecGunluk55 = executeGunlukSave;
executeGunlukSave = async function (records, totalCount, showBlessing = true) {
  const saveDate = currentDate;
  const saveGroup = selectedGunlukGroupId;
  const grp = getGroupObj(saveGroup);
  const grpTitle = (grp && grp.title) || saveGroup;
  const neviLabel = (grp && String(grp.nevi || "").toUpperCase() === "HAFIZLIK_B") ? "Hafızlık B" : "Hafızlık";
  const beforeMap = new Map();
  (records || []).forEach(r => {
    const sid = String(r.id).trim();
    const stObj = (students || []).find(s => s.id === sid);
    const ev = evalStudentRedZoneStatus55(sid, saveGroup, false);
    beforeMap.set(sid, { ...ev, gid: saveGroup, name: (stObj && stObj.name) || r.name || "", groupTitle: grpTitle, neviLabel, photoUrl: (stObj && stObj.photoUrl) || "" });
  });
  const res = await _origExecGunluk55(records, totalCount, showBlessing);
  queueFreedDiffCheck55(saveDate, records || [], false, beforeMap);
  return res;
};

const _origExecHzEzber55 = executeHazirlikEzberSave;
executeHazirlikEzberSave = async function (records, totalCount, showBlessing = true) {
  const saveDate = currentEzberDate || getTodayISO();
  const beforeMap = new Map();
  (records || []).forEach(r => {
    const sid = String(r.id).trim();
    const hsObj = (hazirlikStudents || []).find(s => s.id === sid);
    const gid = r.groupId || (hsObj && hsObj.groupId) || "HAZIRLIK";
    const grp = getGroupObj(gid);
    const ev = evalStudentRedZoneStatus55(sid, gid, true);
    beforeMap.set(sid, { ...ev, gid, name: (hsObj && hsObj.name) || r.name || "", groupTitle: (grp && grp.title) || "Hazırlık", neviLabel: "Hazırlık", photoUrl: (hsObj && hsObj.photoUrl) || "" });
  });
  const res = await _origExecHzEzber55(records, totalCount, showBlessing);
  queueFreedDiffCheck55(saveDate, records || [], true, beforeMap);
  return res;
};


// ============================================================================
// v=ist56 HP ENGINE UPGRADE:
// 1) Yeni Slaytlar (⚡ Haftalık Gelişim Arenası, 🏆 Ayın Özeti 1-7) & Slayt 1 HUD Modu (#tvS1HudModeSel)
// 2) Birleştirilmiş Tek Satır Slayt Sırası + Aç/Kapat Anahtarı (0 Karmaşa)
// 3) Yönetici İçi Tam Segmented Sub-Pill Düzeni (TV Görünüm, İçerik, Manevi & Müfredat, Gruplar & Tatil)
// ============================================================================
const SLIDE_KEY_TO_CHK_56 = {
  today: "tvSlideTodayChk",
  morning: "tvSlideMorningChk",
  weekly_arena: "tvSlideArenaChk",
  monthly_recap: "tvSlideMonthlyChk",
  race: "tvSlideRaceChk",
  stars: "tvSlideStarsChk",
  streak: "tvSlideStreakChk",
  hijri: "tvSlideHijriChk",
  hadis: "tvSlideHadisChk",
  gallery: "tvSlideGalleryChk",
  vocab: "tvSlideVocabChk",
  weekly: "tvSlideWeeklyChk",
  redzone: "tvSlideRedzoneChk",
  manevi: "tvSlideManeviChk",
  video: "tvSlideVideoChk"
};

// Override renderTvSlideOrderAdmin45 with unified sleek rows (Name + ▲/▼ + Switch!)
renderTvSlideOrderAdmin45 = function () {
  const box = $("tvSlideOrderList");
  if (!box) return;
  let activeCnt = 0;
  box.innerHTML = tvSlideOrder45.map((k, idx) => {
    const chkId = SLIDE_KEY_TO_CHK_56[k];
    const isOn = chkId && $(chkId) ? Boolean($(chkId).checked) : true;
    if (isOn) activeCnt++;
    return `<div class="tv-order-row ${isOn ? "" : "is-off"}" data-ord-idx="${idx}" data-ord-key="${k}">
      <span class="tv-ord-lbl">${idx + 1}. ${TV_SLIDE_LABELS_45[k] || k}</span>
      <div class="tv-ord-right">
        <div class="tv-order-btns">
          <button type="button" data-ord-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Yukarı">▲</button>
          <button type="button" data-ord-dir="1" ${idx === tvSlideOrder45.length - 1 ? "disabled" : ""} aria-label="Aşağı">▼</button>
        </div>
        <label class="tv-ord-mini-sw" title="Slaytı Aç/Kapat">
          <input type="checkbox" data-ord-toggle="${k}" ${isOn ? "checked" : ""} />
          <span class="tv-ord-mini-sl"></span>
        </label>
      </div>
    </div>`;
  }).join("");
  if ($("tvActiveSlideCountBadge")) {
    $("tvActiveSlideCountBadge").textContent = `${activeCnt}/${tvSlideOrder45.length} Aktif`;
  }
};

if ($("tvSlideOrderList")) {
  $("tvSlideOrderList").addEventListener("change", (e) => {
    const inp = e.target.closest("input[data-ord-toggle]");
    if (!inp) return;
    const key = inp.getAttribute("data-ord-toggle");
    const chkId = SLIDE_KEY_TO_CHK_56[key];
    if (chkId && $(chkId)) $(chkId).checked = Boolean(inp.checked);
    const row = inp.closest(".tv-order-row");
    if (row) row.classList.toggle("is-off", !inp.checked);
    const activeCnt = $("tvSlideOrderList").querySelectorAll("input[data-ord-toggle]:checked").length;
    if ($("tvActiveSlideCountBadge")) $("tvActiveSlideCountBadge").textContent = `${activeCnt}/${tvSlideOrder45.length} Aktif`;
  });
}

// Pack & Populate new ist56 TV Config fields (weekly_arena, monthly_recap, s1_hud_mode)
const _origPack55_56 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack55_56(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  en.weekly_arena = (readDom && $("tvSlideArenaChk")) ? Boolean($("tvSlideArenaChk").checked) : (en.weekly_arena !== false);
  en.monthly_recap = (readDom && $("tvSlideMonthlyChk")) ? Boolean($("tvSlideMonthlyChk").checked) : (en.monthly_recap !== false);
  const hudMode = (readDom && $("tvS1HudModeSel")) ? $("tvS1HudModeSel").value : (prevMeta.s1_hud_mode || "hud");
  en._meta = { ...prevMeta, s1_hud_mode: hudMode === "classic" ? "classic" : "hud" };
  out.enabled_slides = en;
  return out;
};

const _origPop55_56 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop55_56();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvSlideArenaChk")) $("tvSlideArenaChk").checked = en.weekly_arena !== false;
  if ($("tvSlideMonthlyChk")) $("tvSlideMonthlyChk").checked = en.monthly_recap !== false;
  if ($("tvS1HudModeSel")) $("tvS1HudModeSel").value = meta.s1_hud_mode === "classic" ? "classic" : "hud";
  renderTvSlideOrderAdmin45();
};

// Upgrade Yönetici Bento Hub with clean segmented sub-pills inside EVERY dense section!
function updateScopedMainSaveLabel56(tabKey) {
  const btn = $("saveYoneticiBtn");
  if (!btn) return;
  if (tabKey === "genel") btn.textContent = "💾 PIN Kodlarını Kaydet";
  else if (tabKey === "gruplar") btn.textContent = "💾 Grupları Sunucuya Kaydet";
  else if (tabKey === "tatil") btn.textContent = "💾 Tatil & Kontrol Planını Kaydet";
  else btn.textContent = "💾 Ayarları Sunucuya Kaydet";
}

const _origSetYonTab56 = setYoneticiTab;
setYoneticiTab = function (tabKey) {
  _origSetYonTab56(tabKey);
  updateScopedMainSaveLabel56(tabKey);
};

openYoneticiBentoSection50 = function (secKey) {
  _yonBentoActive50 = secKey;
  if ($("yoneticiBentoHub")) $("yoneticiBentoHub").classList.add("hidden");
  if ($("yoneticiSubHeadBar")) $("yoneticiSubHeadBar").classList.remove("hidden");
  const pills = $("yonSubSwitchPills");
  if (pills) { pills.classList.add("hidden"); pills.innerHTML = ""; }

  const titles = {
    tv_look: "📺 TV & Görünüm",
    tv_content: "📜 Aylık İçerik",
    groups_holiday: "👥 Gruplar & Tatil",
    manevi_muf: "🎙️ Manevi & Müfredat",
    security: "🔐 Güvenlik & PIN",
    donem: "🎓 Yeni Dönem"
  };
  if ($("yonSubTitleLbl")) $("yonSubTitleLbl").textContent = titles[secKey] || "Yönetim";

  if (secKey === "tv_look") {
    if ($("yoneticiTabTv")) {
      $("yoneticiTabTv").setAttribute("data-tv-section", "look");
      $("yoneticiTabTv").setAttribute("data-tv-sub", "theme");
    }
    setYoneticiTab("tv");
    if (pills) {
      pills.classList.remove("hidden");
      pills.innerHTML = `<button type="button" class="yon-sub-pill-btn active" data-tvsub="theme">🎨 Tema &amp; HUD</button><button type="button" class="yon-sub-pill-btn" data-tvsub="slides">🔀 Slayt &amp; Sıra</button><button type="button" class="yon-sub-pill-btn" data-tvsub="time">⏰ Saat &amp; Link</button>`;
    }
  } else if (secKey === "tv_content") {
    if ($("yoneticiTabTv")) {
      $("yoneticiTabTv").setAttribute("data-tv-section", "content");
      $("yoneticiTabTv").setAttribute("data-tv-sub", "hadis");
    }
    setYoneticiTab("tv");
    if (pills) {
      pills.classList.remove("hidden");
      pills.innerHTML = `<button type="button" class="yon-sub-pill-btn active" data-tvsub="hadis">📜 Hadis</button><button type="button" class="yon-sub-pill-btn" data-tvsub="vocab">🔤 Kelime</button><button type="button" class="yon-sub-pill-btn" data-tvsub="gal">📸 Galeri</button><button type="button" class="yon-sub-pill-btn" data-tvsub="video">🎬 Video</button>`;
    }
  } else if (secKey === "groups_holiday") {
    setYoneticiTab("gruplar");
    if (pills) {
      pills.classList.remove("hidden");
      pills.innerHTML = `<button type="button" class="yon-sub-pill-btn active" data-ysub="gruplar">👥 Gruplar</button><button type="button" class="yon-sub-pill-btn" data-ysub="tatil">🏖️ Tatil Planı</button>`;
    }
  } else if (secKey === "manevi_muf") {
    if ($("yoneticiTabManevi")) $("yoneticiTabManevi").setAttribute("data-man-sub", "nobet");
    setYoneticiTab("manevi");
    if (pills) {
      pills.classList.remove("hidden");
      pills.innerHTML = `<button type="button" class="yon-sub-pill-btn active" data-mansub="nobet">📖 Nöbet</button><button type="button" class="yon-sub-pill-btn" data-mansub="sohbet">🎙️ Sohbet</button><button type="button" class="yon-sub-pill-btn" data-mansub="notif">🔔 Bildirim</button><button type="button" class="yon-sub-pill-btn" data-ysub="mufredat">📊 Müfredat</button>`;
    }
  } else if (secKey === "security") {
    setYoneticiTab("genel");
  } else if (secKey === "donem") {
    setYoneticiTab("donem");
  }
  pushNavHistoryState45("yon_bento_" + secKey);
};

// Handle new data-tvsub and data-mansub segmented pills cleanly
if ($("yonSubSwitchPills")) {
  $("yonSubSwitchPills").addEventListener("click", (e) => {
    const tvBtn = e.target.closest("[data-tvsub]");
    if (tvBtn) {
      $("yonSubSwitchPills").querySelectorAll(".yon-sub-pill-btn").forEach(b => b.classList.toggle("active", b === tvBtn));
      if ($("yoneticiTabTv")) $("yoneticiTabTv").setAttribute("data-tv-sub", tvBtn.getAttribute("data-tvsub"));
      if (tvBtn.getAttribute("data-tvsub") === "slides") renderTvSlideOrderAdmin45();
      return;
    }
    const manBtn = e.target.closest("[data-mansub]");
    if (manBtn) {
      $("yonSubSwitchPills").querySelectorAll(".yon-sub-pill-btn").forEach(b => b.classList.toggle("active", b === manBtn));
      if ($("yoneticiTabManevi")) $("yoneticiTabManevi").setAttribute("data-man-sub", manBtn.getAttribute("data-mansub"));
      setYoneticiTab("manevi");
      return;
    }
  });
}


// ============================================================================
// v=ist57 HP ENGINE UPGRADE:
// 1) ⏰ 20:00 Otomatik Vermedi Ayarı (Yönetici -> Bildirim Saatleri) + Güvenli İstemci Yakalama
// 2) 🖼️ Pano / PDF Bu Hafta — 2. Sayfa: Haftalık Gelişim (Bu Hafta vs Geçen Hafta • PDF 2 Sayfa / WA Ayrı Foto!)
// 3) 🌅 Sabahın İlkleri Canlı TV Podyumu (Ana Sayfa Akıllı Takip Hub 3. Sekme • Opsi A)
// ============================================================================

// --- 1. OTOMATİK VERMEDİ 20:00 AYARI ---
const _origPopNotif57 = typeof populateNotifSchedulesUi54 === "function" ? populateNotifSchedulesUi54 : null;
populateNotifSchedulesUi54 = function () {
  if (_origPopNotif57) _origPopNotif57();
  const ns = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta && tvAdminConfig.enabled_slides._meta.notif_schedules) || {};
  const av = (ns.auto_vermedi && typeof ns.auto_vermedi === "object") ? ns.auto_vermedi : { enabled: true, time: "20:00" };
  if ($("nsChk_auto_vermedi")) $("nsChk_auto_vermedi").checked = av.enabled !== false;
  if ($("nsTime_auto_vermedi")) $("nsTime_auto_vermedi").value = /^\d{1,2}:\d{2}$/.test(String(av.time || "")) ? av.time : "20:00";
};

// Capture auto_vermedi inside sendTvRemotePatch50 when #saveNotifSchedBtn saves notif_schedules
if ($("saveNotifSchedBtn")) {
  const _origSaveNsPatch57 = sendTvRemotePatch50;
  sendTvRemotePatch50 = function (mutatorFn, toastMsg) {
    return _origSaveNsPatch57((m) => {
      mutatorFn(m);
      if (m && m.notif_schedules && $("nsChk_auto_vermedi")) {
        m.notif_schedules.auto_vermedi = {
          enabled: Boolean($("nsChk_auto_vermedi").checked),
          time: ($("nsTime_auto_vermedi") && $("nsTime_auto_vermedi").value) || "20:00"
        };
      }
    }, toastMsg);
  };
}

// --- 2. PANO / PDF BU HAFTA — 2. SAYFA: HAFTALIK GELİŞİM (BU HAFTA vs GEÇEN HAFTA) ---
function computeWeeklyComparisonForPoster57(mode) {
  const isHz = mode === "hazirlik_ezber";
  const week = getCurrentWeekContext();
  const curMon = week.mondayISO;
  const prevMon = addDaysIsoLocal55(curMon, -7);
  const todayISO = week.todayISO;
  const dayNames = ["PAZARTESİ", "SALI", "ÇARŞAMBA", "PERŞEMBE", "CUMA", "CUMARTESİ"];

  const srcLogs = isHz ? allHazirlikEzberLogs : allLogs;
  const byDate = new Map();
  for (let i = 0; i < srcLogs.length; i++) {
    const l = srcLogs[i];
    if (!l || !l.date) continue;
    let b = byDate.get(l.date);
    if (!b) { b = { v: 0, n: 0 }; byDate.set(l.date, b); }
    if (l.status === "Setor" || l.status === "Verdi") b.v++;
    else if (l.status === "Tidak Setor" || l.status === "Vermedi") b.n++;
  }

  const days = [];
  let curV = 0, curA = 0, prevV = 0, prevA = 0;
  let bestDay = null;
  for (let i = 0; i < 6; i++) {
    const cIso = addDaysIsoLocal55(curMon, i);
    const pIso = addDaysIsoLocal55(prevMon, i);
    const isFuture = cIso > todayISO;
    const cs = byDate.get(cIso) || { v: 0, n: 0 };
    const ps = byDate.get(pIso) || { v: 0, n: 0 };
    const cTot = cs.v + cs.n, pTot = ps.v + ps.n;
    const cPct = (!isFuture && cTot > 0) ? Math.round((cs.v / cTot) * 100) : null;
    const pPct = pTot > 0 ? Math.round((ps.v / pTot) * 100) : null;
    if (!isFuture && cTot > 0) {
      curV += cs.v; curA += cTot;
      if (pTot > 0) { prevV += ps.v; prevA += pTot; }
    }
    const diff = (cPct !== null && pPct !== null) ? (cPct - pPct) : null;
    const obj = { idx: i, name: dayNames[i], cPct, pPct, diff, cVerdi: cs.v, cTot, isFuture };
    days.push(obj);
    if (cPct !== null && (!bestDay || cPct > bestDay.cPct || (cPct === bestDay.cPct && cs.v > bestDay.cVerdi))) {
      bestDay = obj;
    }
  }
  if (prevA === 0) {
    for (let i = 0; i < 6; i++) {
      const ps = byDate.get(addDaysIsoLocal55(prevMon, i)) || { v: 0, n: 0 };
      prevV += ps.v; prevA += (ps.v + ps.n);
    }
  }

  const curAvg = curA > 0 ? Number(((curV / curA) * 100).toFixed(1)) : 0;
  const prevAvg = prevA > 0 ? Number(((prevV / prevA) * 100).toFixed(1)) : 0;
  const totalDelta = prevA > 0 ? Number((curAvg - prevAvg).toFixed(1)) : 0;

  // Group breakdown
  const grpRows = [];
  const targetGroups = isHz
    ? (getHazirlikGroups().length ? getHazirlikGroups() : [{ id: "HAZIRLIK", title: "Hazırlık Ezber", nevi: "HAZIRLIK" }])
    : getHafizlikGroups();

  const stToGrp = new Map();
  if (isHz) {
    hazirlikStudents.forEach(h => stToGrp.set(h.id, getHazirlikEffectiveGroupIdForStudent(h) || "HAZIRLIK"));
  } else {
    students.forEach(s => stToGrp.set(s.id, s.group));
  }
  const grpMap = new Map();
  targetGroups.forEach(g => grpMap.set(g.id, { title: g.title || g.id, neviLbl: getGroupNeviLabel(g.nevi), cv: 0, ca: 0, pv: 0, pa: 0 }));

  const curSat = addDaysIsoLocal55(curMon, 5);
  const prevSat = addDaysIsoLocal55(prevMon, 5);
  for (let i = 0; i < srcLogs.length; i++) {
    const l = srcLogs[i];
    if (!l || !l.date) continue;
    const gid = stToGrp.get(l.studentId);
    const gm = grpMap.get(gid);
    if (!gm) continue;
    const v = (l.status === "Setor" || l.status === "Verdi") ? 1 : 0;
    const n = (l.status === "Tidak Setor" || l.status === "Vermedi") ? 1 : 0;
    if (!v && !n) continue;
    if (l.date >= curMon && l.date <= curSat && l.date <= todayISO) { gm.cv += v; gm.ca += (v + n); }
    else if (l.date >= prevMon && l.date <= prevSat) { gm.pv += v; gm.pa += (v + n); }
  }

  let topRiser = null;
  grpMap.forEach(gm => {
    const cp = gm.ca > 0 ? Number(((gm.cv / gm.ca) * 100).toFixed(1)) : 0;
    const pp = gm.pa > 0 ? Number(((gm.pv / gm.pa) * 100).toFixed(1)) : cp;
    const delta = gm.pa > 0 ? Number((cp - pp).toFixed(1)) : 0;
    const row = { title: gm.title, neviLbl: gm.neviLbl, cp, pp, delta, hasCur: gm.ca > 0, hasPrev: gm.pa > 0 };
    grpRows.push(row);
    if (gm.ca > 0 && (!topRiser || delta > topRiser.delta || (delta === topRiser.delta && cp > topRiser.cp))) {
      topRiser = row;
    }
  });

  return { week, days, curAvg, prevAvg, totalDelta, curV, curA, prevV, prevA, hasPrev: prevA > 0, bestDay, topRiser, grpRows };
}

function buildWeeklyGrowthPosterPageHtml57(comp, pageNum, totalPages, meta) {
  const isUp = comp.totalDelta >= 0;
  const deltaStr = comp.hasPrev
    ? `${comp.totalDelta >= 0 ? "+" : ""}${comp.totalDelta}% ${comp.totalDelta >= 0 ? "▲" : "▼"}`
    : `%${comp.curAvg}`;
  const logoBlock = meta.logoDataUrl
    ? `<img src="${meta.logoDataUrl}" alt="Logo" style="width:54px;height:54px;object-fit:contain;border-radius:50%;background:#fffdf7;padding:4px;border:2px solid #c7993b;box-shadow:0 3px 10px rgba(0,0,0,0.24);" />`
    : `<div style="width:54px;height:54px;border-radius:50%;background:#fffdf7;border:2px solid #c7993b;display:flex;align-items:center;justify-content:center;font-size:24px;color:#0a2640;font-weight:700;">☪</div>`;

  const skylineSvg = `<svg viewBox="0 0 1200 110" width="746" height="28" preserveAspectRatio="none" style="position:absolute;left:0;right:0;bottom:-1px;width:100%;height:28px;pointer-events:none;"><path fill="#fffdf7" opacity="0.22" d="M0,110 L0,86 L38,86 Q54,68 70,86 L96,86 L98,26 L101,10 L104,26 L106,86 L132,86 Q152,60 176,60 Q196,34 240,32 L240,20 L243,20 L243,32 Q287,34 307,60 Q331,60 351,86 L374,86 L376,22 L379,8 L382,22 L384,86 L425,86 L427,36 L430,22 L433,36 L435,86 L490,90 L630,90 L638,82 L644,82 L646,60 L651,52 L656,60 L658,82 L666,82 L674,90 L835,88 Q865,70 898,82 L938,82 L938,44 L935,44 L954,18 L973,44 L970,44 L970,82 L1018,82 Q1048,60 1082,82 L1132,82 L1134,32 L1137,16 L1140,32 L1142,82 L1200,86 L1200,110 Z" /></svg>`;

  const barsHtml = comp.days.map(d => {
    const isBest = comp.bestDay && comp.bestDay.idx === d.idx;
    const pH = d.pPct !== null ? Math.max(12, Math.round((d.pPct / 100) * 168)) : 6;
    const cH = d.cPct !== null ? Math.max(12, Math.round((d.cPct / 100) * 168)) : 6;
    const curBg = isBest
      ? "linear-gradient(180deg,#facc15 0%,#d97706 100%)"
      : (d.diff !== null && d.diff < 0 ? "linear-gradient(180deg,#fb923c 0%,#ea580c 100%)" : "linear-gradient(180deg,#10b981 0%,#047857 100%)");
    const pillBg = d.diff === null ? "#f1f5f9" : (d.diff > 0 ? "#dcfce7" : (d.diff < 0 ? "#ffedd5" : "#f1f5f9"));
    const pillCol = d.diff === null ? "#475569" : (d.diff > 0 ? "#166534" : (d.diff < 0 ? "#9a3412" : "#475569"));
    const pillTxt = d.isFuture ? "—" : (d.diff === null ? (d.cPct !== null ? "Yeni" : "—") : (d.diff > 0 ? `+${d.diff}% ▲` : (d.diff < 0 ? `${d.diff}% ▼` : "%0")));
    return `<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;padding:8px 4px 8px;border-radius:11px;${isBest ? "background:#fffbeb;border:2px solid #eab308;box-shadow:0 4px 12px rgba(234,179,8,0.22);" : "border:1px solid #ece8dc;background:#ffffff;"}">
      <div style="font-size:11px;font-weight:900;color:${isBest ? "#92400e" : "#0f2b46"};letter-spacing:0.3px;">${escHtml(d.name)}</div>
      <div style="height:17px;margin-top:2px;display:flex;align-items:center;justify-content:center;">
        ${isBest ? `<span style="background:linear-gradient(135deg,#f59e0b,#b45309);color:#fff;font-size:9px;font-weight:900;padding:1.5px 7px;border-radius:999px;">🔥 EN İYİ GÜN</span>` : ""}
      </div>
      <div style="height:186px;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:7px;padding:6px 4px 4px;border-bottom:1.5px solid #e2dfd5;">
        <div style="display:flex;flex-direction:column;align-items:center;width:30px;">
          <div style="font-size:10px;font-weight:700;color:#64748b;margin-bottom:2px;">${d.pPct !== null ? `%${d.pPct}` : "—"}</div>
          <div style="width:24px;height:${pH}px;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#94a3b8 0%,#64748b 100%);"></div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;width:30px;">
          <div style="font-size:11px;font-weight:900;color:${isBest ? "#92400e" : "#0a2640"};margin-bottom:2px;">${d.cPct !== null ? `%${d.cPct}` : "—"}</div>
          <div style="width:26px;height:${cH}px;border-radius:5px 5px 2px 2px;background:${curBg};"></div>
        </div>
      </div>
      <div style="display:flex;justify-content:center;gap:8px;font-size:9px;font-weight:700;color:#64748b;margin-top:4px;">
        <span>Geçen</span><span style="color:#0a2640;">Bu Hafta</span>
      </div>
      <div style="margin-top:5px;padding:2px 8px;border-radius:999px;background:${pillBg};color:${pillCol};font-size:10.5px;font-weight:900;">${escHtml(pillTxt)}</div>
    </div>`;
  }).join("");

  const grpHtml = comp.grpRows.map(g => {
    const dCol = g.delta > 0 ? "#15803d" : (g.delta < 0 ? "#c2410c" : "#475569");
    const dStr = g.hasPrev ? `(${g.delta >= 0 ? "+" : ""}${g.delta}% ${g.delta > 0 ? "▲" : (g.delta < 0 ? "▼" : "•")})` : "(Yeni)";
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;border-radius:8px;background:#faf8f2;border:1px solid #e5dec9;font-size:11.5px;font-weight:700;">
      <span style="color:#0a2640;font-weight:800;">• ${escHtml(g.title)}</span>
      <span><strong style="color:#0f2b46;">%${g.cp}</strong> <span style="color:#64748b;font-weight:600;">(Geçen %${g.pp})</span> <strong style="color:${dCol};">${escHtml(dStr)}</strong></span>
    </div>`;
  }).join("");

  return `<div style="width:794px;height:1123px;overflow:hidden;box-sizing:border-box;padding:18px 24px 14px;background-color:#ffffff;color:#18232e;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;">
    <div style="position:relative;overflow:hidden;background:linear-gradient(155deg,#0a2640 0%,#12436b 58%,#167284 100%);color:#fffdf7;border:2px solid #c7993b;border-radius:13px;padding:14px 18px 30px;margin-bottom:12px;">
      <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#c7993b,#fff4d2,#c7993b,#b83b2b,#c7993b);"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${logoBlock}
          <div>
            <div style="font-size:10px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;color:#e5ce9a;">${escHtml(meta.kicker || "HAFTALIK GELİŞİM PANOSU")}</div>
            <div style="font-family:'Playfair Display',Georgia,serif;font-size:26px;font-weight:700;line-height:1.06;color:#ffffff;">Jhenaidah Farukiye</div>
            <div style="font-size:13px;font-weight:700;color:#fde68a;margin-top:2px;">📈 Haftalık Gelişim • Bu Hafta vs Geçen Hafta</div>
          </div>
        </div>
        <div style="text-align:right;background:rgba(255,255,255,0.12);border:1px solid rgba(229,206,154,0.48);border-radius:8px;padding:6px 12px;">
          <div style="font-size:9.5px;font-weight:700;color:#e5ce9a;text-transform:uppercase;">Sayfa ${pageNum}/${totalPages}</div>
          <div style="font-size:12.5px;font-weight:800;color:#ffffff;margin-top:1px;">${escHtml(meta.rangeText)}</div>
          <div style="font-size:10px;color:#e5ce9a;margin-top:1px;">Mading &amp; WhatsApp Panosu</div>
        </div>
      </div>
      ${skylineSvg}
    </div>

    <div style="display:flex;gap:10px;margin-bottom:12px;">
      <div style="flex:1;background:#ffffff;border:1.5px solid #a7f3d0;border-top:4px solid #10b981;border-radius:11px;padding:10px 8px;text-align:center;">
        <div style="font-size:10.5px;font-weight:800;color:#065f46;letter-spacing:0.6px;">BU HAFTA</div>
        <div style="font-size:28px;font-weight:900;color:#047857;line-height:1.1;margin-top:2px;">%${comp.curAvg}</div>
        <div style="font-size:10.5px;font-weight:600;color:#475569;margin-top:2px;">${comp.curV}/${comp.curA} Ders Verdi</div>
      </div>
      <div style="flex:1;background:#ffffff;border:1.5px solid #cbd5e1;border-top:4px solid #64748b;border-radius:11px;padding:10px 8px;text-align:center;">
        <div style="font-size:10.5px;font-weight:800;color:#475569;letter-spacing:0.6px;">GEÇEN HAFTA</div>
        <div style="font-size:28px;font-weight:900;color:#334155;line-height:1.1;margin-top:2px;">${comp.hasPrev ? `%${comp.prevAvg}` : "—"}</div>
        <div style="font-size:10.5px;font-weight:600;color:#64748b;margin-top:2px;">${comp.hasPrev ? `${comp.prevV}/${comp.prevA} Ders Verdi` : "Kayıt bekleniyor"}</div>
      </div>
      <div style="flex:1;background:${isUp ? "#f0fdf4" : "#fff7ed"};border:1.5px solid ${isUp ? "#4ade80" : "#fb923c"};border-top:4px solid ${isUp ? "#16a34a" : "#ea580c"};border-radius:11px;padding:10px 8px;text-align:center;">
        <div style="font-size:10.5px;font-weight:800;color:${isUp ? "#166534" : "#9a3412"};letter-spacing:0.6px;">HAFTALIK GELİŞİM</div>
        <div style="font-size:28px;font-weight:900;color:${isUp ? "#15803d" : "#c2410c"};line-height:1.1;margin-top:2px;">${escHtml(deltaStr)}</div>
        <div style="font-size:10.5px;font-weight:700;color:${isUp ? "#166534" : "#9a3412"};margin-top:2px;">${comp.hasPrev ? (isUp ? "Geçen haftaya göre artış" : "Geçen haftaya göre değişim") : "İlk hafta ortalaması"}</div>
      </div>
    </div>

    <div style="background:#ffffff;border:1.5px solid #d7c79e;border-radius:12px;padding:11px 12px 12px;margin-bottom:12px;">
      <div style="text-align:center;font-size:13px;font-weight:900;color:#0a2640;letter-spacing:0.6px;margin-bottom:9px;padding-bottom:6px;border-bottom:1.5px dashed #e2d5b2;">
        📊 GÜNLÜK KARŞILAŞTIRMA (PAZARTESİ – CUMARTESİ)
      </div>
      <div style="display:flex;gap:7px;align-items:stretch;">
        ${barsHtml}
      </div>
    </div>

    <div style="display:flex;gap:10px;margin-bottom:12px;">
      <div style="flex:1;display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:11px;background:#fffbeb;border:1.5px solid #f59e0b;">
        <div style="font-size:26px;">🔥</div>
        <div>
          <div style="font-size:10px;font-weight:800;color:#b45309;letter-spacing:0.6px;">EN İYİ GÜN</div>
          <div style="font-size:15px;font-weight:900;color:#0a2640;">${comp.bestDay ? `${escHtml(comp.bestDay.name)} (%${comp.bestDay.cPct})` : "Henüz kayıt yok"}</div>
          <div style="font-size:11px;font-weight:600;color:#64748b;">${comp.bestDay ? `${comp.bestDay.cVerdi}/${comp.bestDay.cTot} Talebe dersini verdi` : ""}</div>
        </div>
      </div>
      <div style="flex:1;display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:11px;background:#f0f9ff;border:1.5px solid #38bdf8;">
        <div style="font-size:26px;">🚀</div>
        <div>
          <div style="font-size:10px;font-weight:800;color:#0369a1;letter-spacing:0.6px;">EN HIZLI YÜKSELEN GRUP</div>
          <div style="font-size:15px;font-weight:900;color:#0a2640;">${comp.topRiser ? `${escHtml(comp.topRiser.title)} (${comp.topRiser.delta >= 0 ? "+" : ""}${comp.topRiser.delta}%)` : "Hazırlanıyor"}</div>
          <div style="font-size:11px;font-weight:600;color:#64748b;">${comp.topRiser ? `%${comp.topRiser.pp} → %${comp.topRiser.cp} • ${escHtml(comp.topRiser.neviLbl)}` : ""}</div>
        </div>
      </div>
    </div>

    <div style="background:#ffffff;border:1.5px solid #d7c79e;border-radius:12px;padding:10px 12px;margin-bottom:10px;">
      <div style="text-align:center;font-size:12.5px;font-weight:900;color:#0a2640;letter-spacing:0.6px;margin-bottom:8px;">
        🏅 GRUP BAZLI GELİŞİM ÖZETİ
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;">
        ${grpHtml || `<div style="grid-column:1/-1;text-align:center;color:#64748b;font-size:11.5px;">Grup verisi bekleniyor.</div>`}
      </div>
    </div>

    <div style="margin-top:auto;padding-top:6px;">
      <div style="background:#faf6ea;border:1.5px solid #c7993b;border-radius:10px;padding:9px 14px;text-align:center;margin-bottom:6px;">
        <div style="font-size:12px;font-weight:800;color:#0a2640;">Hadis-i Şerif: “Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.” (Buhârî)</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:700;color:#64748b;">
        <span>Sayfa ${pageNum}/${totalPages} • Mading &amp; WhatsApp Panosu</span>
        <span>Tarih: ${escHtml(meta.printDateTr)} • Jhenaidah Farukiye</span>
      </div>
    </div>
  </div>`;
}

// Override openWeeklyVermediPdfModal to bundle Page 2 Comparison (PDF 2 pages, PNG separate images!)
openWeeklyVermediPdfModal = async function (triggerBtn, mode = "hafizlik") {
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = "⏳ Hazırlanıyor...";
  }
  const isHzEzber = mode === "hazirlik_ezber";
  try {
    const weekCheck = getCurrentWeekContext();
    const monYm = weekCheck.mondayISO.slice(0, 7);
    const prevMonYm = addDaysIsoLocal55(weekCheck.mondayISO, -7).slice(0, 7);
    const todYm = weekCheck.todayISO.slice(0, 7);
    const needYms = new Set([monYm, prevMonYm].filter(ym => ym && ym !== todYm));
    for (const ym of needYms) {
      if (isHzEzber) await ensureHazirlikEzberMonthLoaded(ym, false).catch(() => {});
      else await ensureMonthLogsLoaded(ym, false).catch(() => {});
    }

    const { week, list } = isHzEzber ? getWeeklyHazirlikEzberVermediList() : getWeeklyVermediList();
    const comp = computeWeeklyComparisonForPoster57(mode);

    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const logoDataUrl = await loadLogoDataUrl();

    const meta = {
      kicker: isHzEzber ? "HAZIRLIK BÖLÜMÜ • EZBER HAFTALIK PANO" : "HAFIZLIK BÖLÜMÜ • HAFTALIK PANO",
      subtitle: isHzEzber ? "Haftalık Ezber Vermeyen Talebeler Listesi" : "Haftalık Ders Vermeyen Talebeler Listesi",
      kpiStudentsLabel: isHzEzber ? "Ezber Vermeyen Talebe" : "Ders Vermeyen Talebe",
      kpiMissesLabel: isHzEzber ? "Toplam Eksik Ezber" : "Toplam Eksik Ders",
      rangeText: week.rangeText,
      printDateTr: formatTurkishDate(week.todayISO),
      hadithText: getEffectiveHadithText() || "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
      logoDataUrl,
      totalStudents: list.length,
      totalMisses: list.reduce((sum, x) => sum + x.count, 0),
      criticalCount: list.filter(x => x.count >= 3).length
    };

    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    const previewImgs = [];
    const pngBlobs = [];

    try {
      let vermediPages = [];
      let density = PDF_DENSITY_PRESETS.normal;
      if (list.length > 0) {
        const activeZones = groupStudentsIntoZones(list);
        const plan = planWeeklyPdfPages(host, activeZones, meta);
        vermediPages = plan.pages;
        density = plan.density;
      }
      const totalPages = vermediPages.length + 1;

      // Render Page 1..N (Vermeyenler list)
      for (let i = 0; i < vermediPages.length; i++) {
        host.innerHTML = buildWeeklyPosterPageHtml(vermediPages[i], i + 1, totalPages, meta, density, false);
        const pageEl = host.firstElementChild;
        const canvas = await window.html2canvas(pageEl, { scale: 2.2, useCORS: true, backgroundColor: "#ffffff", width: 794, height: 1123 });
        const imgData = canvas.toDataURL("image/jpeg", 0.94);
        previewImgs.push(imgData);
        const pngBlob = await canvasToPngBlob(canvas);
        if (pngBlob) pngBlobs.push(pngBlob);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }

      // Render Last Page (Haftalık Gelişim • Bu Hafta vs Geçen Hafta — always included!)
      host.innerHTML = buildWeeklyGrowthPosterPageHtml57(comp, totalPages, totalPages, meta);
      const compEl = host.firstElementChild;
      const compCanvas = await window.html2canvas(compEl, { scale: 2.2, useCORS: true, backgroundColor: "#ffffff", width: 794, height: 1123 });
      const compImgData = compCanvas.toDataURL("image/jpeg", 0.94);
      previewImgs.push(compImgData);
      const compPngBlob = await canvasToPngBlob(compCanvas);
      if (compPngBlob) pngBlobs.push(compPngBlob);
      if (vermediPages.length > 0) pdf.addPage("a4", "portrait");
      pdf.addImage(compImgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
    } finally {
      host.remove();
    }

    const filePrefix = isHzEzber ? "Jhenaidah_Farukiye_Hazirlik_Ezber" : "Jhenaidah_Farukiye_Haftalik";
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `${filePrefix}_${week.todayISO}.pdf`;
    _lastGeneratedImageBlobs = pngBlobs;
    _lastGeneratedImageBaseName = `${filePrefix}_${week.todayISO}`;

    const wrap = $("weeklyPdfPreviewWrap");
    wrap.innerHTML = previewImgs.map((src, i) =>
      `<img src="${src}" alt="Pano Sayfa ${i + 1}" class="pdf-preview-img" />`
    ).join("");

    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("Pano oluşturma hatası: " + (err.message || err));
  } finally {
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = "🖼️ Pano / PDF";
    }
  }
};

// --- 3. 🌅 SABAHIN İLKLERİ CANLI TV PODYUMU (ANA SAYFA 3. SEKME • OPSİ A) ---
function getInitialsShort57(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function parseHhMmToSec57(s) {
  const p = String(s || "").split(":").map(Number);
  return ((p[0] || 0) * 3600) + ((p[1] || 0) * 60) + (p[2] || 0);
}

function renderSabahPodiumModal57() {
  const todayISO = getTodayISO();
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  const mt = (meta.morning_taps && meta.morning_taps.dateISO === todayISO) ? meta.morning_taps : null;
  const tapMap = (mt && mt.entries) || {};
  const fastestGrp = (mt && mt.fastestGroup) || null;

  const stLookup = new Map();
  students.forEach(s => {
    const g = groups.find(x => x.id === s.group);
    stLookup.set(s.id, { name: s.name, groupTitle: g ? g.title : s.group, photoUrl: s.photoUrl || "" });
  });
  hazirlikStudents.forEach(h => {
    const gid = getHazirlikEffectiveGroupIdForStudent(h);
    const g = groups.find(x => x.id === gid);
    stLookup.set(h.id, { name: h.name, groupTitle: g ? g.title : "Hazırlık", photoUrl: h.photoUrl || "" });
  });

  const earlyList = [];
  const seen = new Set();
  const pushFromLog = (l) => {
    if (!l || l.date !== todayISO) return;
    if (l.status !== "Setor" && l.status !== "Verdi") return;
    if (seen.has(l.studentId)) return;
    seen.add(l.studentId);
    const info = stLookup.get(l.studentId);
    if (!info) return;
    const raw = tapMap[l.studentId];
    let timeStr = "Verdi", sortSec = 999999, sortMs = Number.MAX_SAFE_INTEGER;
    if (raw && typeof raw === "object" && raw.t) {
      timeStr = String(raw.t).slice(0, 5);
      sortSec = parseHhMmToSec57(raw.t);
      if (Number(raw.ms) > 0) sortMs = Number(raw.ms);
    } else if (typeof raw === "string" && raw) {
      timeStr = raw.slice(0, 5);
      sortSec = parseHhMmToSec57(raw);
    }
    earlyList.push({ id: l.studentId, ...info, timeStr, sortSec, sortMs });
  };
  allLogs.forEach(pushFromLog);
  allHazirlikEzberLogs.forEach(pushFromLog);

  earlyList.sort((a, b) => {
    const am = a.sortMs < Number.MAX_SAFE_INTEGER, bm = b.sortMs < Number.MAX_SAFE_INTEGER;
    if (am && bm && a.sortMs !== b.sortMs) return a.sortMs - b.sortMs;
    if (a.sortSec !== b.sortSec) return a.sortSec - b.sortSec;
    return a.name.localeCompare(b.name, "tr");
  });

  if ($("sabahPodiumCountBadge")) $("sabahPodiumCountBadge").textContent = `${earlyList.length} Talebe`;
  const fBan = $("sabahPodiumFastestBanner");
  if (fBan) {
    if (fastestGrp && fastestGrp.title) {
      fBan.textContent = `⚡ GÜNÜN EN HIZLI GRUBU: ${fastestGrp.title} • ${fastestGrp.time || ""}`;
      fBan.classList.remove("hidden");
    } else {
      fBan.classList.add("hidden");
    }
  }

  const podBox = $("sabahPodiumTop3");
  const listBox = $("sabahPodiumList");
  if (!podBox || !listBox) return;

  if (!earlyList.length) {
    podBox.className = "sabah-tv-podium is-empty";
    podBox.innerHTML = `<div class="sabah-tv-empty">🌅 Hayırlı Sabahlar Hocam!<br/>Bugün ilk dersini veren talebeler anında burada Smart TV podyumunda sıralanacaktır.</div>`;
    listBox.innerHTML = "";
    return;
  }

  const top3 = earlyList.slice(0, 3);
  const rest = earlyList.slice(3);
  const ordered = [];
  if (top3[1]) ordered.push({ rank: 2, st: top3[1] });
  if (top3[0]) ordered.push({ rank: 1, st: top3[0] });
  if (top3[2]) ordered.push({ rank: 3, st: top3[2] });

  podBox.className = "sabah-tv-podium";
  if (ordered.length === 1) podBox.style.gridTemplateColumns = "1fr";
  else if (ordered.length === 2) podBox.style.gridTemplateColumns = "1fr 1.15fr";
  else podBox.style.gridTemplateColumns = "1fr 1.16fr 1fr";

  podBox.innerHTML = ordered.map(({ rank, st }) => {
    const medal = rank === 1 ? "🥇 #1" : (rank === 2 ? "🥈 #2" : "🥉 #3");
    return `<div class="sabah-pod-card ${rank === 1 ? "is-first" : ""}">
      <div class="sabah-pod-rank">${medal}</div>
      <div class="sabah-pod-av">${st.photoUrl ? `<img src="${escHtml(st.photoUrl)}" />` : escHtml(getInitialsShort57(st.name))}</div>
      <div class="sabah-pod-name">${escHtml(st.name)}</div>
      <div class="sabah-pod-grp">${escHtml(st.groupTitle)}</div>
      <span class="sabah-pod-time">⏰ ${escHtml(st.timeStr)}</span>
    </div>`;
  }).join("");

  listBox.innerHTML = rest.map((st, idx) => `
    <div class="sabah-row-item">
      <div class="sabah-row-left">
        <span class="sabah-row-num">#${idx + 4}</span>
        <div class="sabah-row-av">${st.photoUrl ? `<img src="${escHtml(st.photoUrl)}" />` : escHtml(getInitialsShort57(st.name))}</div>
        <div style="min-width:0;flex:1;">
          <div class="sabah-row-nm">${escHtml(st.name)}</div>
          <div class="sabah-row-grp">${escHtml(st.groupTitle)}</div>
        </div>
      </div>
      <span class="sabah-row-time">⏰ ${escHtml(st.timeStr)}</span>
    </div>
  `).join("");
}

async function openSabahPodiumModal57() {
  const ov = $("sabahPodiumOverlay");
  if (!ov) return;
  ov.classList.remove("hidden");
  ov.setAttribute("aria-hidden", "false");
  renderSabahPodiumModal57();
  pushNavHistoryState45("sabah_podium_57");
  // Silent live sync so mobile shows latest morning_taps & logs
  if (isSupabaseConfigured() && navigator.onLine) {
    try {
      await Promise.all([
        typeof fetchTvConfigSilent50 === "function" ? fetchTvConfigSilent50().catch(() => {}) : Promise.resolve(),
        syncLatestLogsFromServer(false).catch(() => {})
      ]);
      if (!ov.classList.contains("hidden")) renderSabahPodiumModal57();
    } catch (_) {}
  }
}

function closeSabahPodiumModal57() {
  const ov = $("sabahPodiumOverlay");
  if (!ov) return;
  ov.classList.add("hidden");
  ov.setAttribute("aria-hidden", "true");
}

if ($("filterBtnSabah")) {
  $("filterBtnSabah").addEventListener("click", () => { void openSabahPodiumModal57(); });
}
if ($("closeSabahPodiumBtn")) {
  $("closeSabahPodiumBtn").addEventListener("click", closeSabahPodiumModal57);
}
if ($("sabahPodiumOverlay")) {
  $("sabahPodiumOverlay").addEventListener("click", (e) => {
    if (e.target === $("sabahPodiumOverlay")) closeSabahPodiumModal57();
  });
}
if ($("refreshSabahPodiumBtn")) {
  $("refreshSabahPodiumBtn").addEventListener("click", async () => {
    const btn = $("refreshSabahPodiumBtn");
    if (btn) btn.style.opacity = "0.5";
    try {
      if (typeof fetchTvConfigSilent50 === "function") await fetchTvConfigSilent50().catch(() => {});
      await syncLatestLogsFromServer(true).catch(() => {});
      renderSabahPodiumModal57();
    } finally {
      if (btn) btn.style.opacity = "1";
    }
  });
}

// Integrate Sabah Podium Sheet into Android/iPhone Smart Back
const _origCloseOverlay57 = closeTopOpenOverlay45;
closeTopOpenOverlay45 = function () {
  if ($("sabahPodiumOverlay") && !$("sabahPodiumOverlay").classList.contains("hidden")) {
    closeSabahPodiumModal57();
    return true;
  }
  return _origCloseOverlay57();
};


// ============================================================================
// v=ist58 HP ENGINE UPGRADE:
// 1) 📺 Smart TV Kumandası: 🚨 Ders Devam Ediyor 1-Dokunuş Kontrol (🔒 Şimdi Aç / 🤖 Otomatik / ✅ Geçici Kapat) + 8 Karakter Seçici
// 2) 🛡️ Yönetici -> 📺 TV & Görünüm -> ⏰ Saat & Link: Serbest Ders Saatleri, Karakter Döngüsü ve Uyku Saati Ayarları
// ============================================================================

const DEFAULT_DERS_SLOTS_TEXT_58 = "06:10-07:25, 08:20-09:50, 10:20-10:50, 10:50-12:20, 14:55-15:40, 15:40-16:15, 16:35-17:05, 18:15-19:55";

function parseDersSlotsText58(rawText) {
  const txt = String(rawText || "").trim();
  if (!txt) return null;
  const parts = txt.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
  const out = [];
  parts.forEach((p, idx) => {
    const m = p.match(/^(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})(?:\s*\(([^)]+)\))?$/);
    if (m) {
      const padT = (hm) => hm.split(":").map(x => x.padStart(2, "0")).join(":");
      const st = padT(m[1]), en = padT(m[2]);
      if (en > st) out.push({ start: st, end: en, title: (m[3] || "").trim() || `${idx + 1}. Ders Oturumu` });
    }
  });
  return out.length ? out : null;
}

function formatDersSlotsToText58(slots) {
  if (!Array.isArray(slots) || !slots.length) return DEFAULT_DERS_SLOTS_TEXT_58;
  return slots
    .filter(s => s && s.start && s.end)
    .map(s => `${s.start}-${s.end}`)
    .join(", ") || DEFAULT_DERS_SLOTS_TEXT_58;
}

function syncRemoteDersUi58(meta) {
  const m = meta || {};
  const ov = (m.ders_override && typeof m.ders_override === "object") ? m.ders_override : null;
  let activeMode = "auto";
  if (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) activeMode = "force_on";
  else if (ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) activeMode = "force_off";

  if ($("remDersForceOnBtn")) $("remDersForceOnBtn").classList.toggle("is-active", activeMode === "force_on");
  if ($("remDersAutoBtn")) $("remDersAutoBtn").classList.toggle("is-active", activeMode === "auto");
  if ($("remDersForceOffBtn")) $("remDersForceOffBtn").classList.toggle("is-active", activeMode === "force_off");

  const badge = $("remDersModeBadge");
  if (badge) {
    badge.classList.remove("is-force-on", "is-force-off");
    if (activeMode === "force_on") {
      badge.textContent = "🔒 Şimdi Açık";
      badge.classList.add("is-force-on");
    } else if (activeMode === "force_off") {
      badge.textContent = "✅ Geçici Kapalı";
      badge.classList.add("is-force-off");
    } else {
      badge.textContent = "🤖 Otomatik";
    }
  }
  if ($("remDersThemeSel")) {
    $("remDersThemeSel").value = String(m.ders_theme || "rotate");
  }
}

const _origOpenTvRemote58 = openTvRemoteSheet50;
openTvRemoteSheet50 = async function () {
  await _origOpenTvRemote58();
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  syncRemoteDersUi58(meta);
};

if ($("remDersForceOnBtn")) {
  $("remDersForceOnBtn").addEventListener("click", async () => {
    const exp = Date.now() + 3 * 3600 * 1000; // 3 saat veya Otomatik/Kapat seçilene kadar
    await sendTvRemotePatch50(m => {
      m.ders_override = { mode: "force_on", expiresAt: exp, ts: Date.now() };
    }, "🚨 TV: DERS DEVAM EDİYOR ekranı açıldı!");
    syncRemoteDersUi58((tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {});
  });
}
if ($("remDersAutoBtn")) {
  $("remDersAutoBtn").addEventListener("click", async () => {
    await sendTvRemotePatch50(m => {
      m.ders_override = { mode: "auto", expiresAt: 0, ts: Date.now() };
    }, "🤖 TV: Ders ekranı Otomatik Programa alındı");
    syncRemoteDersUi58((tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {});
  });
}
if ($("remDersForceOffBtn")) {
  $("remDersForceOffBtn").addEventListener("click", async () => {
    const exp = Date.now() + 95 * 60 * 1000; // Mevcut ders oturumu boyunca (~95 dk) geçici kapat
    await sendTvRemotePatch50(m => {
      m.ders_override = { mode: "force_off", expiresAt: exp, ts: Date.now() };
    }, "✅ TV: Ders ekranı geçici kapatıldı (Slayt / Sabah Podyumu aktif)");
    syncRemoteDersUi58((tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {});
  });
}
if ($("remDersThemeSel")) {
  $("remDersThemeSel").addEventListener("change", async (e) => {
    const th = e.target.value || "rotate";
    if ($("tvDersThemeSel")) $("tvDersThemeSel").value = th;
    await sendTvRemotePatch50(m => {
      m.ders_theme = th;
    }, "🎭 TV Ders Karakter Teması güncellendi!");
  });
}
if ($("tvResetDersSlotsBtn")) {
  $("tvResetDersSlotsBtn").addEventListener("click", () => {
    if ($("tvDersSlotsInput")) $("tvDersSlotsInput").value = DEFAULT_DERS_SLOTS_TEXT_58;
    showToast("↺ Varsayılan ders saatleri yüklendi (Kaydet'e basın)");
  });
}

const _origPack57_58 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack57_58(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};

  const dersScreenOn = (readDom && $("tvDersScreenChk")) ? Boolean($("tvDersScreenChk").checked) : (prevMeta.ders_screen_enabled !== false);
  const dersTheme = (readDom && $("tvDersThemeSel")) ? ($("tvDersThemeSel").value || "rotate") : (prevMeta.ders_theme || "rotate");
  const dersRotSec = (readDom && $("tvDersRotSecInp")) ? Math.min(300, Math.max(15, Number($("tvDersRotSecInp").value) || 45)) : (Number(prevMeta.ders_rot_sec) || 45);
  const sleepStart = (readDom && $("tvSleepStartInp") && $("tvSleepStartInp").value) || prevMeta.sleep_start || "21:45";
  const sleepEnd = (readDom && $("tvSleepEndInp") && $("tvSleepEndInp").value) || prevMeta.sleep_end || "04:45";
  const customSlots = (readDom && $("tvDersSlotsInput"))
    ? parseDersSlotsText58($("tvDersSlotsInput").value)
    : (Array.isArray(prevMeta.ders_custom_slots) ? prevMeta.ders_custom_slots : null);

  en._meta = {
    ...prevMeta,
    ders_screen_enabled: dersScreenOn,
    ders_theme: dersTheme,
    ders_rot_sec: dersRotSec,
    ders_custom_slots: customSlots,
    sleep_start: sleepStart,
    sleep_end: sleepEnd
  };
  out.enabled_slides = en;
  return out;
};

const _origPop57_58 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop57_58();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvDersScreenChk")) $("tvDersScreenChk").checked = meta.ders_screen_enabled !== false;
  if ($("tvDersThemeSel")) $("tvDersThemeSel").value = meta.ders_theme || "rotate";
  if ($("tvDersRotSecInp")) $("tvDersRotSecInp").value = String(Number(meta.ders_rot_sec) || 45);
  if ($("tvSleepStartInp")) $("tvSleepStartInp").value = meta.sleep_start || "21:45";
  if ($("tvSleepEndInp")) $("tvSleepEndInp").value = meta.sleep_end || "04:45";
  if ($("tvDersSlotsInput")) $("tvDersSlotsInput").value = formatDersSlotsToText58(meta.ders_custom_slots);
};


// ============================================================================
// v=ist60 HP ENGINE UPGRADE:
// - 🛡️ Yönetici -> 📺 TV & Görünüm -> 🎨 Tema & HUD: 🏆 Ayın Özeti Orta Panel Stili (Spotlight / 3D Podyum / Otomatik)
// ============================================================================
const _origPack58_60 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack58_60(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const mStyleRaw = (readDom && $("tvMonthlyStarStyleSel"))
    ? $("tvMonthlyStarStyleSel").value
    : (prevMeta.monthly_star_style || "spotlight");
  const mStyle = (["spotlight", "podium", "auto"].includes(mStyleRaw)) ? mStyleRaw : "spotlight";
  en._meta = { ...prevMeta, monthly_star_style: mStyle };
  out.enabled_slides = en;
  return out;
};

const _origPop58_60 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop58_60();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvMonthlyStarStyleSel")) {
    const val = ["spotlight", "podium", "auto"].includes(meta.monthly_star_style) ? meta.monthly_star_style : "spotlight";
    $("tvMonthlyStarStyleSel").value = val;
  }
};


// ============================================================================
// v=ist62 HP ENGINE UPGRADE:
// - 🏖️ Pazar & Resmi Tatil Özel Ekranı (Yönetici Onay Kutusu + Smart TV Kumandası 1-Dokunuş Kontrol)
// ============================================================================
function syncRemoteHolUi62(meta) {
  const m = meta || {};
  const ov = (m.holiday_override && typeof m.holiday_override === "object") ? m.holiday_override : null;
  let activeMode = "auto";
  if (ov && ov.mode === "force_on" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) activeMode = "force_on";
  else if (ov && ov.mode === "force_off" && (!ov.expiresAt || Date.now() < Number(ov.expiresAt))) activeMode = "force_off";

  if ($("remHolForceOnBtn")) $("remHolForceOnBtn").classList.toggle("is-active", activeMode === "force_on");
  if ($("remHolAutoBtn")) $("remHolAutoBtn").classList.toggle("is-active", activeMode === "auto");
  if ($("remHolForceOffBtn")) $("remHolForceOffBtn").classList.toggle("is-active", activeMode === "force_off");

  const badge = $("remHolModeBadge");
  if (badge) {
    badge.classList.remove("is-force-on", "is-force-off");
    if (activeMode === "force_on") {
      badge.textContent = "🔒 Şimdi Açık";
      badge.classList.add("is-force-on");
    } else if (activeMode === "force_off") {
      badge.textContent = "✅ Geçici Kapalı";
      badge.classList.add("is-force-off");
    } else {
      badge.textContent = "🤖 Otomatik";
    }
  }
}

const _origOpenTvRemote62 = openTvRemoteSheet50;
openTvRemoteSheet50 = async function () {
  await _origOpenTvRemote62();
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  syncRemoteHolUi62(meta);
};

if ($("remHolForceOnBtn")) {
  $("remHolForceOnBtn").addEventListener("click", async () => {
    const exp = Date.now() + 12 * 3600 * 1000;
    await sendTvRemotePatch50(m => {
      m.holiday_override = { mode: "force_on", expiresAt: exp, ts: Date.now() };
    }, "🏖️ TV: Pazar / Tatil Özel Ekranı açıldı!");
    syncRemoteHolUi62((tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {});
  });
}
if ($("remHolAutoBtn")) {
  $("remHolAutoBtn").addEventListener("click", async () => {
    await sendTvRemotePatch50(m => {
      m.holiday_override = { mode: "auto", expiresAt: 0, ts: Date.now() };
    }, "🤖 TV: Pazar / Tatil ekranı Otomatik Moda alındı");
    syncRemoteHolUi62((tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {});
  });
}
if ($("remHolForceOffBtn")) {
  $("remHolForceOffBtn").addEventListener("click", async () => {
    const exp = Date.now() + 12 * 3600 * 1000;
    await sendTvRemotePatch50(m => {
      m.holiday_override = { mode: "force_off", expiresAt: exp, ts: Date.now() };
    }, "✅ TV: Tatil ekranı geçici kapatıldı (Normal Slaytlar aktif)");
    syncRemoteHolUi62((tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {});
  });
}

const _origPack60_62 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack60_62(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const holOn = (readDom && $("tvHolidayScreenChk"))
    ? Boolean($("tvHolidayScreenChk").checked)
    : (prevMeta.holiday_screen_enabled !== false);
  en._meta = { ...prevMeta, holiday_screen_enabled: holOn };
  out.enabled_slides = en;
  return out;
};

const _origPop60_62 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop60_62();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvHolidayScreenChk")) $("tvHolidayScreenChk").checked = meta.holiday_screen_enabled !== false;
};


// ============================================================================
// v=ist63 HP ENGINE UPGRADE:
// 1) Günlük Kelimeler.xlsx Matris Parser (Aylık × 4 Hafta × 5 Kelime + Örnek Cümle • Dikey CSV de desteklenir!)
// 2) 📚 5 Kelime 12 Konsept 3D Seçici (Varsayılan: iznik • Sabit!) + 🎯 Tahmin Slaytı Onayı
// 3) 📺 Smart TV Kumandası'ndan Anlık 12 Konsept Değiştirme
// ============================================================================
const VOCAB_CONCEPTS_63 = ["iznik", "cyber", "rpg", "cosmic", "flip", "dojo", "library", "stadium", "ocean", "aurora", "forge", "garden", "rotate"];

const TR_MONTH_MAP_63 = {
  ocak: "01", subat: "02", mart: "03", nisan: "04", mayis: "05", haziran: "06",
  temmuz: "07", agustos: "08", eylul: "09", ekim: "10", kasim: "11", aralik: "12"
};

function normTrAscii63(s) {
  return String(s || "")
    .replace(/İ/g, "i").replace(/I/g, "i").replace(/ı/g, "i")
    .replace(/Ş/g, "s").replace(/ş/g, "s").replace(/Ğ/g, "g").replace(/ğ/g, "g")
    .replace(/Ü/g, "u").replace(/ü/g, "u").replace(/Ö/g, "o").replace(/ö/g, "o")
    .replace(/Ç/g, "c").replace(/ç/g, "c")
    .toLowerCase().trim();
}

function parseTrMonthHeader63(raw) {
  const norm = normTrAscii63(raw);
  if (!norm) return "";
  for (const [mKey, mNum] of Object.entries(TR_MONTH_MAP_63)) {
    if (norm.includes(mKey)) {
      const yM = norm.match(/(20\d{2})/);
      return yM ? `${yM[1]}-${mNum}` : mNum;
    }
  }
  const isoM = norm.match(/(20\d{2})[-./](\d{1,2})/);
  if (isoM) return `${isoM[1]}-${isoM[2].padStart(2, "0")}`;
  return "";
}

// Override parseVocabRows45 to natively support BOTH Günlük Kelimeler.xlsx horizontal matrix AND legacy vertical CSV/Excel!
const _origParseVocab45_63 = parseVocabRows45;
parseVocabRows45 = function (matrix) {
  if (!Array.isArray(matrix) || !matrix.length) return [];

  // Detect horizontal matrix layout ("1.HAFTA", "2.HAFTA", ... across rows with 5 TR/BN pairs in cols 1..10)
  let hasMatrixHafta = false;
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) continue;
    const c1 = normTrAscii63(row[1] || row[0] || "");
    if (/^\d+\s*\.?\s*hafta/.test(c1)) {
      hasMatrixHafta = true;
      break;
    }
  }

  if (hasMatrixHafta) {
    const out = [];
    let currentMonth = "";
    let currentMonthLabel = "";
    for (let r = 0; r < matrix.length; r++) {
      const row = matrix[r];
      if (!Array.isArray(row)) continue;
      // Check if col 0 has a month header on this row or next row
      const mHere = parseTrMonthHeader63(row[0]);
      if (mHere) {
        currentMonth = mHere;
        currentMonthLabel = String(row[0] || "").trim();
      }
      const c1 = normTrAscii63(row[1] || row[0] || "");
      const hm = c1.match(/^(\d+)\s*\.?\s*hafta/);
      if (!hm) continue;

      const week = Math.min(5, Math.max(1, Number(hm[1]) || 1));
      const wordRow = matrix[r + 1];
      const exRow = matrix[r + 2];
      if (!Array.isArray(wordRow)) continue;

      const mNext = parseTrMonthHeader63(wordRow[0]);
      if (mNext) {
        currentMonth = mNext;
        currentMonthLabel = String(wordRow[0] || "").trim();
      }
      // Check if exRow is actually a sentence row (not another HAFTA header)
      const exIsValid = Array.isArray(exRow) && !/^\d+\s*\.?\s*hafta/.test(normTrAscii63(exRow[1] || exRow[0] || ""));

      // Scan pairs across columns (1,2), (3,4), (5,6), (7,8), (9,10) — also supports 0-indexed if no col A month
      const startCol = (String(wordRow[1] || "").trim() || mNext) ? 1 : 0;
      for (let c = startCol; c < wordRow.length; c += 2) {
        const tr = String(wordRow[c] ?? "").trim();
        if (!tr) continue;
        const bn = String(wordRow[c + 1] ?? "").trim();
        let ex = "";
        if (exIsValid) {
          ex = String(exRow[c] ?? "").trim() || String(exRow[c + 1] ?? "").trim();
        }
        out.push({
          month: currentMonth,
          monthLabel: currentMonthLabel,
          week,
          tr,
          bn,
          ex
        });
      }
      r += exIsValid ? 2 : 1;
    }
    if (out.length) return out;
  }

  // Fallback to legacy vertical table parser (week, tr, bn, ex)
  return _origParseVocab45_63(matrix);
};

// Update status label for 5-word weekly matrix
const _origUpdateVocabStatus63 = typeof updateTvVocabStatus45 === "function" ? updateTvVocabStatus45 : null;
if (typeof updateTvVocabStatus45 === "function") {
  updateTvVocabStatus45 = function () {
    const el = $("tvVocabStatus");
    if (!el) return;
    if (Array.isArray(tvVocabItems45) && tvVocabItems45.length) {
      const months = Array.from(new Set(tvVocabItems45.map(v => v.monthLabel || v.month).filter(Boolean)));
      const mInfo = months.length ? ` (${months.join(", ")})` : "";
      el.textContent = `✅ ${tvVocabItems45.length} kelime yüklendi${mInfo} • Haftada 5 kelime + Tahmin slaytı hazır!`;
    } else if (_origUpdateVocabStatus63) {
      _origUpdateVocabStatus63();
    }
  };
}

// Remote HP instant switcher for 12 Vocab 3D Concepts
const _origOpenTvRemote63 = openTvRemoteSheet50;
openTvRemoteSheet50 = async function () {
  await _origOpenTvRemote63();
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  const vc = VOCAB_CONCEPTS_63.includes(meta.vocab_concept) ? meta.vocab_concept : "iznik";
  if ($("remVocabConceptSel")) $("remVocabConceptSel").value = vc;
};

if ($("remVocabConceptSel")) {
  $("remVocabConceptSel").addEventListener("change", async (e) => {
    const val = VOCAB_CONCEPTS_63.includes(e.target.value) ? e.target.value : "iznik";
    if ($("tvVocabConceptSel")) $("tvVocabConceptSel").value = val;
    await sendTvRemotePatch50(m => {
      m.vocab_concept = val;
    }, "📚 TV 5 Kelime 3D Konsepti güncellendi!");
  });
}

// Pack & Populate vocab_concept & vocab_quiz_enabled
const _origPack62_63 = packTvMetaIntoConfig45;
packTvMetaIntoConfig45 = function (cfg, readDom = false) {
  const out = _origPack62_63(cfg, readDom);
  const en = { ...(out.enabled_slides || {}) };
  const prevMeta = (en._meta && typeof en._meta === "object") ? en._meta : {};
  const rawC = (readDom && $("tvVocabConceptSel"))
    ? $("tvVocabConceptSel").value
    : (prevMeta.vocab_concept || "iznik");
  const vocabConcept = VOCAB_CONCEPTS_63.includes(rawC) ? rawC : "iznik";
  const vocabQuizOn = (readDom && $("tvVocabQuizChk"))
    ? Boolean($("tvVocabQuizChk").checked)
    : (prevMeta.vocab_quiz_enabled !== false);
  en._meta = {
    ...prevMeta,
    vocab_concept: vocabConcept,
    vocab_quiz_enabled: vocabQuizOn
  };
  out.enabled_slides = en;
  return out;
};

const _origPop62_63 = populateYoneticiTvFields;
populateYoneticiTvFields = function () {
  _origPop62_63();
  const en = (tvAdminConfig && tvAdminConfig.enabled_slides) || {};
  const meta = en._meta || {};
  if ($("tvVocabConceptSel")) {
    $("tvVocabConceptSel").value = VOCAB_CONCEPTS_63.includes(meta.vocab_concept) ? meta.vocab_concept : "iznik";
  }
  if ($("tvVocabQuizChk")) {
    $("tvVocabQuizChk").checked = meta.vocab_quiz_enabled !== false;
  }
};


// ============================================================================
// v=ist64 HP ENGINE UPGRADE:
// 1) Bu Hafta Pano / PDF: Otomatik Hazır WhatsApp Metni + Foto İndir (PNG) + Metin Kopyala
// 2) 🛡️ Yönetici -> 📊 Aylık Rapor & 3 Aylık Karşılaştırma (Bu Ay vs Geçen Ay vs 2 Ay Önce)
//    + Açık Fildişi–Altın–Lacivert A4 Mading Panosu (PDF + HD PNG + Otomatik WA Metni!)
// ============================================================================

const TR_MONTHS_64 = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

function shiftYearMonth64(ym, deltaMonths) {
  const parts = String(ym || getTodayISO().slice(0, 7)).split("-").map(Number);
  const dt = new Date(Date.UTC(parts[0] || 2026, (parts[1] || 1) - 1 + deltaMonths, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
}

function formatYearMonthTr64(ym) {
  const [y, m] = String(ym || "").split("-").map(Number);
  if (!y || !m) return ym || "";
  return `${TR_MONTHS_64[(m - 1) % 12]} ${y}`;
}

// Wire new PNG Download & Copy WA Caption buttons in #weeklyPdfModal
if ($("downloadWeeklyPngBtn")) {
  $("downloadWeeklyPngBtn").addEventListener("click", () => {
    triggerWeeklyImageDownload();
    showToast("📸 HD Fotoğraf (PNG) indirildi!");
  });
}
if ($("copyWeeklyWaCaptionBtn")) {
  $("copyWeeklyWaCaptionBtn").addEventListener("click", async () => {
    const txt = ($("weeklyWaCaptionInput") && $("weeklyWaCaptionInput").value.trim()) || "";
    if (!txt) { showToast("Kopyalanacak metin boş."); return; }
    try {
      await navigator.clipboard.writeText(txt);
      showToast("📋 WhatsApp metni panoya kopyalandı!");
    } catch (_) {
      $("weeklyWaCaptionInput").select();
      document.execCommand("copy");
      showToast("📋 WhatsApp metni kopyalandı!");
    }
  });
}

// --- 1. BUILD AUTO WHATSAPP CAPTION FOR BU HAFTA PANO / PDF ---
function buildWeeklyWaCaption64(comp, meta, list, mode) {
  const isHz = mode === "hazirlik_ezber";
  const secTitle = isHz ? "Hazırlık Ezber" : "Hafızlık & Hafızlık B";
  const deltaIcon = !comp.hasPrev ? "📊" : (comp.totalDelta > 0 ? "📈" : (comp.totalDelta < 0 ? "📉" : "➖"));
  const deltaTxt = comp.hasPrev
    ? `${comp.totalDelta >= 0 ? "+" : ""}${comp.totalDelta}% (Geçen Hafta: %${comp.prevAvg})`
    : "İlk Hafta Ortalaması";
  const perfectGrps = (comp.grpRows || []).filter(g => g.hasCur && g.cp >= 100).map(g => g.title);
  const lines = [
    `🕌 *JHENAİDAH FARUKİYE • HAFTALIK TAKİP RAPORU*`,
    `📚 *Bölüm:* ${secTitle}`,
    `🗓️ *Dönem:* ${meta.rangeText}`,
    ``,
    `✅ *Bu Hafta Genel Başarı:* %${comp.curAvg} (${comp.curV}/${comp.curA} ders)`,
    `${deltaIcon} *Haftalık Gelişim:* ${deltaTxt}`
  ];
  if (comp.bestDay) {
    lines.push(`🔥 *En İyi Gün:* ${comp.bestDay.name} (%${comp.bestDay.cPct} • ${comp.bestDay.cVerdi}/${comp.bestDay.cTot})`);
  }
  if (comp.topRiser) {
    lines.push(`🚀 *En Hızlı Yükselen Grup:* ${comp.topRiser.title} (${comp.topRiser.delta >= 0 ? "+" : ""}${comp.topRiser.delta}%)`);
  }
  if (perfectGrps.length) {
    lines.push(`🌟 *%100 Tam Kadro Gruplar:* ${perfectGrps.join(", ")}`);
  }
  lines.push(``);
  if (list.length === 0) {
    lines.push(`🎉 *Elhamdülillah!* Bu hafta hiç ders vermeyen talebe bulunmamaktadır.`);
  } else {
    lines.push(`⚠️ *Takip Edilen Talebe:* ${list.length} kişi (${meta.totalMisses} eksik ders${meta.criticalCount ? ` • ${meta.criticalCount} kritik` : ""})`);
  }
  lines.push(``, `🖼️ _Detaylı liste ve gelişim grafiği ekteki görsellerde yer almaktadır._`);
  return lines.join("\n");
}

// Wrap openWeeklyVermediPdfModal to automatically set Modal Title + populate #weeklyWaCaptionInput!
const _origOpenWeeklyPdf64 = openWeeklyVermediPdfModal;
openWeeklyVermediPdfModal = async function (triggerBtn, mode = "hafizlik") {
  await _origOpenWeeklyPdf64(triggerBtn, mode);
  if ($("weeklyPdfModalTitle")) {
    $("weeklyPdfModalTitle").textContent = mode === "hazirlik_ezber"
      ? "🖼️ Hazırlık Ezber • Haftalık Pano & WA"
      : "🖼️ Haftalık Pano Önizleme & WA";
  }
  try {
    const isHz = mode === "hazirlik_ezber";
    const { week, list } = isHz ? getWeeklyHazirlikEzberVermediList() : getWeeklyVermediList();
    const comp = computeWeeklyComparisonForPoster57(mode);
    const meta = {
      rangeText: week.rangeText,
      totalMisses: list.reduce((sum, x) => sum + x.count, 0),
      criticalCount: list.filter(x => x.count >= 3).length
    };
    if ($("weeklyWaCaptionInput")) {
      $("weeklyWaCaptionInput").value = buildWeeklyWaCaption64(comp, meta, list, mode);
    }
  } catch (_) {}
};

// --- 2. YÖNETİCİ -> 📊 AYLIK RAPOR & 3 AYLIK KARŞILAŞTIRMA MOTORU ---
const _origSetYonTab64 = setYoneticiTab;
setYoneticiTab = function (tabKey) {
  _origSetYonTab64(tabKey);
  const el = $("yoneticiTabAylikRapor");
  if (el) el.classList.toggle("hidden", tabKey !== "aylik_rapor");
  if (tabKey === "aylik_rapor" && $("yoneticiMainSaveBar")) {
    $("yoneticiMainSaveBar").classList.add("hidden");
  }
};

const _origShowBento64 = showYoneticiBentoHub50;
showYoneticiBentoHub50 = function () {
  _origShowBento64();
  if ($("yoneticiTabAylikRapor")) $("yoneticiTabAylikRapor").classList.add("hidden");
};

const _origOpenBento64 = openYoneticiBentoSection50;
openYoneticiBentoSection50 = function (secKey) {
  if (secKey === "monthly_report") {
    _yonBentoActive50 = secKey;
    if ($("yoneticiBentoHub")) $("yoneticiBentoHub").classList.add("hidden");
    if ($("yoneticiSubHeadBar")) $("yoneticiSubHeadBar").classList.remove("hidden");
    if ($("yonSubSwitchPills")) { $("yonSubSwitchPills").classList.add("hidden"); $("yonSubSwitchPills").innerHTML = ""; }
    if ($("yonSubTitleLbl")) $("yonSubTitleLbl").textContent = "📊 Aylık Rapor & 3 Aylık Karşılaştırma";
    setYoneticiTab("aylik_rapor");
    if ($("aylikRaporMonthInp") && !$("aylikRaporMonthInp").value) {
      $("aylikRaporMonthInp").value = getTodayISO().slice(0, 7);
    }
    void refreshAylikRaporDashboard64();
    pushNavHistoryState45("yon_bento_monthly_report");
    return;
  }
  return _origOpenBento64(secKey);
};

async function computeMonthly3MoReport64(targetYm, sectionMode = "all") {
  const ym0 = targetYm || getTodayISO().slice(0, 7);
  const ym1 = shiftYearMonth64(ym0, -1); // Geçen Ay
  const ym2 = shiftYearMonth64(ym0, -2); // 2 Ay Önce
  const yms = [ym2, ym1, ym0];

  // Ensure all 3 months of attendance logs are loaded from Supabase
  for (const ym of yms) {
    if (sectionMode !== "hazirlik") await ensureMonthLogsLoaded(ym, false).catch(() => {});
    if (sectionMode !== "hafizlik") await ensureHazirlikEzberMonthLoaded(ym, false).catch(() => {});
  }

  const hafGroups = getHafizlikGroups();
  const hzGroups = getHazirlikGroups().length ? getHazirlikGroups() : (hazirlikStudents.length ? [{ id: "HAZIRLIK", title: "Hazırlık Ezber", leader: "", nevi: "HAZIRLIK" }] : []);
  const activeGroups = sectionMode === "hafizlik" ? hafGroups : (sectionMode === "hazirlik" ? hzGroups : hafGroups.concat(hzGroups));

  const stInfo = new Map();
  if (sectionMode !== "hazirlik") {
    students.forEach(s => {
      const g = hafGroups.find(x => x.id === s.group);
      stInfo.set("H:" + s.id, { id: s.id, name: s.name, groupId: s.group, groupTitle: g ? g.title : s.group, neviLbl: g ? getGroupNeviLabel(g.nevi) : "Hafızlık" });
    });
  }
  if (sectionMode !== "hafizlik") {
    hazirlikStudents.forEach(h => {
      const gid = getHazirlikEffectiveGroupIdForStudent(h) || "HAZIRLIK";
      const g = hzGroups.find(x => x.id === gid);
      stInfo.set("Z:" + h.id, { id: h.id, name: h.name, groupId: gid, groupTitle: g ? g.title : "Hazırlık", neviLbl: "Hazırlık" });
    });
  }

  const combinedLogs = [];
  if (sectionMode !== "hazirlik") {
    allLogs.forEach(l => {
      if (l && l.date) combinedLogs.push({ key: "H:" + l.studentId, date: l.date, status: l.status });
    });
  }
  if (sectionMode !== "hafizlik") {
    allHazirlikEzberLogs.forEach(l => {
      if (l && l.date) combinedLogs.push({ key: "Z:" + l.studentId, date: l.date, status: l.status });
    });
  }

  // Monthly aggregate buckets
  const moStats = {};
  yms.forEach(ym => { moStats[ym] = { ym, label: formatYearMonthTr64(ym), v: 0, n: 0, iz: 0, days: new Set() }; });

  // Group 3-month map
  const grpMap = new Map();
  activeGroups.forEach(g => {
    grpMap.set(g.id, {
      id: g.id, title: g.title || g.id, leader: g.leader || "", neviLbl: getGroupNeviLabel(g.nevi),
      m: { [ym2]: { v: 0, n: 0 }, [ym1]: { v: 0, n: 0 }, [ym0]: { v: 0, n: 0 } }
    });
  });

  // Target-month student stats (for Sıfır Zayiat Stars & Needs Attention count)
  const curStMap = new Map();

  for (let i = 0; i < combinedLogs.length; i++) {
    const l = combinedLogs[i];
    const ym = l.date.slice(0, 7);
    if (!moStats[ym]) continue;
    const info = stInfo.get(l.key);
    const isV = (l.status === "Setor" || l.status === "Verdi");
    const isN = (l.status === "Tidak Setor" || l.status === "Vermedi");
    const isIz = !isV && !isN && Boolean(l.status);

    if (isV) { moStats[ym].v++; moStats[ym].days.add(l.date); }
    else if (isN) { moStats[ym].n++; moStats[ym].days.add(l.date); }
    else if (isIz) { moStats[ym].iz++; }

    if (info && grpMap.has(info.groupId) && (isV || isN)) {
      const gm = grpMap.get(info.groupId).m[ym];
      if (isV) gm.v++; else gm.n++;
    }

    if (ym === ym0 && info) {
      let cs = curStMap.get(l.key);
      if (!cs) { cs = { ...info, v: 0, n: 0 }; curStMap.set(l.key, cs); }
      if (isV) cs.v++;
      else if (isN) cs.n++;
    }
  }

  const finalizeMo = (ym) => {
    const s = moStats[ym];
    const tot = s.v + s.n;
    return {
      ym, label: s.label, v: s.v, n: s.n, iz: s.iz, tot,
      activeDays: s.days.size,
      pct: tot > 0 ? Number(((s.v / tot) * 100).toFixed(1)) : 0
    };
  };

  const m2 = finalizeMo(ym2);
  const m1 = finalizeMo(ym1);
  const m0 = finalizeMo(ym0);

  const deltaVs1 = (m1.tot > 0 && m0.tot > 0) ? Number((m0.pct - m1.pct).toFixed(1)) : null;
  const deltaVs2 = (m2.tot > 0 && m0.tot > 0) ? Number((m0.pct - m2.pct).toFixed(1)) : null;

  const grpRows = [];
  let champGroup = null;
  let riserVs2 = null;
  let riserVs1 = null;

  grpMap.forEach(g => {
    const p2 = (g.m[ym2].v + g.m[ym2].n) > 0 ? Number(((g.m[ym2].v / (g.m[ym2].v + g.m[ym2].n)) * 100).toFixed(1)) : null;
    const p1 = (g.m[ym1].v + g.m[ym1].n) > 0 ? Number(((g.m[ym1].v / (g.m[ym1].v + g.m[ym1].n)) * 100).toFixed(1)) : null;
    const p0 = (g.m[ym0].v + g.m[ym0].n) > 0 ? Number(((g.m[ym0].v / (g.m[ym0].v + g.m[ym0].n)) * 100).toFixed(1)) : null;
    const d1 = (p0 !== null && p1 !== null) ? Number((p0 - p1).toFixed(1)) : null;
    const d2 = (p0 !== null && p2 !== null) ? Number((p0 - p2).toFixed(1)) : null;
    const row = { ...g, p2, p1, p0, d1, d2, curV: g.m[ym0].v, curN: g.m[ym0].n };
    grpRows.push(row);
    if (p0 !== null && (!champGroup || p0 > champGroup.p0 || (p0 === champGroup.p0 && row.curV > champGroup.curV))) champGroup = row;
    if (d2 !== null && (!riserVs2 || d2 > riserVs2.d2 || (d2 === riserVs2.d2 && p0 > riserVs2.p0))) riserVs2 = row;
    if (d1 !== null && (!riserVs1 || d1 > riserVs1.d1 || (d1 === riserVs1.d1 && p0 > riserVs1.p0))) riserVs1 = row;
  });
  grpRows.sort((a, b) => ((b.p0 ?? -1) - (a.p0 ?? -1)) || (b.curV - a.curV));

  // Sıfır Zayiat Stars (0 Vermedi, >= 60% of active days or >= 5 days)
  const minStarDays = Math.max(3, Math.floor(m0.activeDays * 0.55));
  const sifirStars = [];
  const attentionList = [];
  curStMap.forEach(st => {
    if (st.n === 0 && st.v >= minStarDays) sifirStars.push(st);
    else if (st.n >= 4) attentionList.push(st);
  });
  sifirStars.sort((a, b) => (b.v - a.v) || a.name.localeCompare(b.name, "tr"));
  attentionList.sort((a, b) => (b.n - a.n) || a.name.localeCompare(b.name, "tr"));

  const secLabel = sectionMode === "hafizlik" ? "Hafızlık & Hafızlık B" : (sectionMode === "hazirlik" ? "Hazırlık Ezber" : "Tüm Bölümler (Hafızlık + Hazırlık)");
  return {
    sectionMode, secLabel, m2, m1, m0, deltaVs1, deltaVs2,
    grpRows, champGroup, topRiser: riserVs2 || riserVs1, riserBasis: riserVs2 ? "2 Ay Önceye Göre" : "Geçen Aya Göre",
    sifirStars, attentionList, printDateTr: formatTurkishDate(getTodayISO())
  };
}

async function refreshAylikRaporDashboard64() {
  const box = $("aylikRaporDashboardBox");
  if (!box) return;
  const targetYm = ($("aylikRaporMonthInp") && $("aylikRaporMonthInp").value) || getTodayISO().slice(0, 7);
  const sec = ($("aylikRaporSectionSel") && $("aylikRaporSectionSel").value) || "all";
  box.innerHTML = `<div class="privacy-mini-note" style="text-align:center;padding:18px;">⏳ 3 aylık veriler hesaplanıyor (${escHtml(formatYearMonthTr64(targetYm))})...</div>`;
  try {
    const rep = await computeMonthly3MoReport64(targetYm, sec);
    const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "+" : ""}${d}% ${d > 0 ? "▲" : (d < 0 ? "▼" : "•")}`;
    box.innerHTML = `
      <div class="aylik-kpi-grid-64">
        <div class="aylik-kpi-card-64">
          <div class="aylik-kpi-mo-64">2 AY ÖNCE • ${escHtml(rep.m2.label)}</div>
          <div class="aylik-kpi-pct-64">${rep.m2.tot > 0 ? `%${rep.m2.pct}` : "—"}</div>
          <div class="aylik-kpi-sub-64">${rep.m2.v} Verdi • ${rep.m2.activeDays} Gün</div>
        </div>
        <div class="aylik-kpi-card-64">
          <div class="aylik-kpi-mo-64">GEÇEN AY • ${escHtml(rep.m1.label)}</div>
          <div class="aylik-kpi-pct-64">${rep.m1.tot > 0 ? `%${rep.m1.pct}` : "—"}</div>
          <div class="aylik-kpi-sub-64">${rep.m1.v} Verdi • ${rep.m1.activeDays} Gün</div>
        </div>
        <div class="aylik-kpi-card-64 is-cur">
          <div class="aylik-kpi-mo-64">SEÇİLİ AY • ${escHtml(rep.m0.label)}</div>
          <div class="aylik-kpi-pct-64">${rep.m0.tot > 0 ? `%${rep.m0.pct}` : "—"}</div>
          <div class="aylik-kpi-sub-64">${rep.m0.v} Verdi • ${rep.m0.activeDays} Gün</div>
        </div>
      </div>

      <div class="aylik-delta-row-64">
        <div class="aylik-delta-pill-64 ${rep.deltaVs1 !== null && rep.deltaVs1 < 0 ? "is-down" : ""}">Geçen Aya Göre: ${escHtml(fmtD(rep.deltaVs1))}</div>
        <div class="aylik-delta-pill-64 ${rep.deltaVs2 !== null && rep.deltaVs2 < 0 ? "is-down" : ""}">2 Ay Önceye Göre: ${escHtml(fmtD(rep.deltaVs2))}</div>
      </div>

      <div class="student-card" style="padding:10px 12px;">
        <div style="font-weight:900;color:#0a2640;font-size:0.86rem;margin-bottom:7px;">🏅 Grup Bazlı 3 Aylık Karşılaştırma</div>
        <table class="aylik-grp-tbl-64">
          <thead>
            <tr>
              <th>Grup</th>
              <th>${escHtml(rep.m2.label.split(" ")[0])}</th>
              <th>${escHtml(rep.m1.label.split(" ")[0])}</th>
              <th>${escHtml(rep.m0.label.split(" ")[0])}</th>
              <th>2 Ay Fark</th>
            </tr>
          </thead>
          <tbody>
            ${rep.grpRows.map(g => `<tr>
              <td>${escHtml(g.title)}</td>
              <td>${g.p2 !== null ? `%${g.p2}` : "—"}</td>
              <td>${g.p1 !== null ? `%${g.p1}` : "—"}</td>
              <td style="color:#0a2640;font-weight:900;">${g.p0 !== null ? `%${g.p0}` : "—"}</td>
              <td style="color:${g.d2 !== null && g.d2 < 0 ? "#c2410c" : "#15803d"};">${escHtml(fmtD(g.d2 !== null ? g.d2 : g.d1))}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>

      <div class="student-card" style="padding:10px 12px;">
        <div style="font-weight:900;color:#0a2640;font-size:0.86rem;margin-bottom:4px;">🌟 Sıfır Zayiat Yıldızları (${rep.sifirStars.length} Talebe)</div>
        <div class="privacy-mini-note">${rep.sifirStars.length ? rep.sifirStars.slice(0, 14).map(s => `<strong>${escHtml(s.name)}</strong> (${escHtml(s.groupTitle)} • ${s.v}g)`).join(" • ") : "Bu ay henüz sıfır zayiat kaydı oluşmadı."}</div>
      </div>
    `;
  } catch (err) {
    box.innerHTML = `<div class="privacy-mini-note" style="color:#b91c1c;padding:12px;">⚠️ Rapor yüklenemedi: ${escHtml(err.message || err)}</div>`;
  }
}

// --- 3. LIGHT IVORY–GOLD–NAVY A4 MADING POSTER GENERATOR (PDF + HD PNG + WA CAPTION) ---
function buildMonthlyWaCaption64(rep) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "+" : ""}${d}% ${d > 0 ? "📈" : (d < 0 ? "📉" : "➖")}`;
  const lines = [
    `🏛️ *JHENAİDAH FARUKİYE • AYLIK BAŞARI & GELİŞİM RAPORU*`,
    `🗓️ *Ay:* ${rep.m0.label} (${rep.secLabel})`,
    ``,
    `📊 *3 Aylık Karşılaştırma:*`,
    `• ${rep.m2.label} (2 Ay Önce): *%${rep.m2.pct}* (${rep.m2.v} ders)`,
    `• ${rep.m1.label} (Geçen Ay): *%${rep.m1.pct}* (${rep.m1.v} ders)`,
    `• *${rep.m0.label} (Bu Ay): %${rep.m0.pct}* (${rep.m0.v} ders • ${rep.m0.activeDays} gün)`,
    ``,
    `📌 *Trend:* Geçen aya göre ${fmtD(rep.deltaVs1)} | 2 ay önceye göre ${fmtD(rep.deltaVs2)}`
  ];
  if (rep.champGroup) {
    lines.push(`🏆 *Ayın Şampiyon Grubu:* ${rep.champGroup.title} (%${rep.champGroup.p0})`);
  }
  if (rep.topRiser) {
    const val = rep.topRiser.d2 !== null ? rep.topRiser.d2 : rep.topRiser.d1;
    lines.push(`🚀 *En Çok Yükselen Grup:* ${rep.topRiser.title} (${val >= 0 ? "+" : ""}${val}% • ${rep.riserBasis})`);
  }
  if (rep.sifirStars.length) {
    const topNames = rep.sifirStars.slice(0, 8).map(s => s.name).join(", ");
    lines.push(`🌟 *Sıfır Zayiat Yıldızları (${rep.sifirStars.length} Talebe):* ${topNames}${rep.sifirStars.length > 8 ? " ve diğerleri" : ""}`);
  }
  lines.push(``, `🖼️ _Mading panosu ve detaylı 3 aylık tablo ekteki görseldedir. Gayret gösteren tüm hocalarımıza ve talebelerimize teşekkür ederiz._`);
  return lines.join("\n");
}

function buildMonthlyMadingPosterPageHtml64(rep, logoDataUrl) {
  const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "+" : ""}${d}% ${d > 0 ? "▲" : (d < 0 ? "▼" : "•")}`;
  const logoHtml = logoDataUrl
    ? `<img src="${logoDataUrl}" alt="DAİMİ" style="width:62px;height:62px;border-radius:14px;border:2.5px solid #c7993b;background:#fffdf7;object-fit:contain;padding:2px;" />`
    : `<div style="width:62px;height:62px;border-radius:14px;border:2.5px solid #c7993b;background:#fffdf7;color:#0a2640;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;">DAİMİ</div>`;

  const bars = [
    { tag: "2 AY ÖNCE", mo: rep.m2, col: "#64748b", bg: "#f1f5f9", brd: "#cbd5e1" },
    { tag: "GEÇEN AY", mo: rep.m1, col: "#12436b", bg: "#eff6ff", brd: "#93c5fd" },
    { tag: "SEÇİLİ AY", mo: rep.m0, col: "#b47b19", bg: "#fffbeb", brd: "#d9a944" }
  ].map(b => {
    const hPx = b.mo.tot > 0 ? Math.max(14, Math.round((b.mo.pct / 100) * 116)) : 6;
    return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;background:${b.bg};border:1.5px solid ${b.brd};border-radius:11px;padding:9px 8px 8px;">
      <div style="font-size:9.5px;font-weight:800;color:#64748b;letter-spacing:0.7px;">${b.tag}</div>
      <div style="font-size:12px;font-weight:900;color:#0a2640;margin-bottom:6px;">${escHtml(b.mo.label)}</div>
      <div style="width:54px;height:122px;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,38,64,0.06);border-radius:8px;padding:3px;">
        <div style="width:100%;height:${hPx}px;border-radius:6px;background:linear-gradient(180deg,${b.col},#0a2640);"></div>
      </div>
      <div style="font-size:22px;font-weight:900;color:#0a2640;margin-top:5px;line-height:1.1;">${b.mo.tot > 0 ? `%${b.mo.pct}` : "—"}</div>
      <div style="font-size:10px;font-weight:700;color:#475569;margin-top:2px;">${b.mo.v}/${b.mo.tot || 0} Verdi • ${b.mo.activeDays} Gün</div>
    </div>`;
  }).join("");

  const tblRows = rep.grpRows.slice(0, 9).map((g, i) => {
    const dVal = g.d2 !== null ? g.d2 : g.d1;
    const dCol = dVal === null ? "#64748b" : (dVal >= 0 ? "#15803d" : "#c2410c");
    const rowBg = i % 2 === 0 ? "#fffdf7" : "#f7f2e4";
    return `<tr style="background:${rowBg};">
      <td style="padding:7px 10px;font-weight:800;color:#0a2640;border-bottom:1px solid #e5d8b8;text-align:left;">${i === 0 ? "🏆 " : ""}${escHtml(g.title)} <span style="font-size:9.5px;color:#64748b;font-weight:700;">(${escHtml(g.neviLbl)})</span></td>
      <td style="padding:7px 8px;text-align:center;font-weight:700;color:#475569;border-bottom:1px solid #e5d8b8;">${g.p2 !== null ? `%${g.p2}` : "—"}</td>
      <td style="padding:7px 8px;text-align:center;font-weight:700;color:#12436b;border-bottom:1px solid #e5d8b8;">${g.p1 !== null ? `%${g.p1}` : "—"}</td>
      <td style="padding:7px 8px;text-align:center;font-weight:900;color:#0a2640;font-size:13px;border-bottom:1px solid #e5d8b8;">${g.p0 !== null ? `%${g.p0}` : "—"}</td>
      <td style="padding:7px 8px;text-align:center;font-weight:900;color:${dCol};border-bottom:1px solid #e5d8b8;">${escHtml(fmtD(dVal))}</td>
    </tr>`;
  }).join("");

  const starsHtml = rep.sifirStars.length
    ? rep.sifirStars.slice(0, 12).map((s, idx) => `<div style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:99px;background:#fffdf7;border:1.2px solid #c7993b;font-size:10.5px;font-weight:800;color:#0a2640;">
        <span style="color:#b47b19;">★</span> ${escHtml(s.name)} <span style="color:#64748b;font-weight:700;">(${escHtml(s.groupTitle)} • ${s.v}g)</span>
      </div>`).join("")
    : `<div style="font-size:11px;color:#64748b;font-weight:700;">Bu ay için sıfır zayiat listesi oluşturuluyor.</div>`;

  const d1Up = rep.deltaVs1 === null || rep.deltaVs1 >= 0;
  const d2Up = rep.deltaVs2 === null || rep.deltaVs2 >= 0;

  return `<div style="width:794px;height:1123px;overflow:hidden;box-sizing:border-box;padding:18px 22px 14px;background:linear-gradient(180deg,#fffdf7 0%,#f9f4e6 100%);color:#18232e;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;border:6px double #c7993b;">
    <!-- HEADER: LUXURY IVORY–GOLD–NAVY CERTIFICATE BANNER -->
    <div style="position:relative;overflow:hidden;background:linear-gradient(145deg,#0a2640 0%,#12436b 65%,#0a2640 100%);color:#fffdf7;border:2.5px solid #c7993b;border-radius:14px;padding:14px 18px;margin-bottom:12px;">
      <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#c7993b,#fff4d2,#c7993b);"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:13px;">
          ${logoHtml}
          <div>
            <div style="font-size:10px;font-weight:800;letter-spacing:1.8px;color:#e5ce9a;text-transform:uppercase;">JHENAİDAH FARUKİYE • MADİNG RESMİ PANOSU</div>
            <div style="font-family:'Playfair Display',Georgia,serif;font-size:25px;font-weight:800;color:#ffffff;line-height:1.1;">Aylık Başarı &amp; 3 Aylık Gelişim Raporu</div>
            <div style="font-size:12px;font-weight:700;color:#fde68a;margin-top:2px;">${escHtml(rep.m0.label)} • ${escHtml(rep.secLabel)}</div>
          </div>
        </div>
        <div style="text-align:right;background:rgba(255,255,255,0.12);border:1.5px solid rgba(229,206,154,0.62);border-radius:10px;padding:7px 13px;">
          <div style="font-size:9.5px;font-weight:800;color:#e5ce9a;letter-spacing:1px;">KARŞILAŞTIRMA</div>
          <div style="font-size:12px;font-weight:900;color:#ffffff;margin-top:2px;">${escHtml(rep.m2.label.split(" ")[0])} → ${escHtml(rep.m1.label.split(" ")[0])} → ${escHtml(rep.m0.label.split(" ")[0])}</div>
          <div style="font-size:9.5px;color:#e5ce9a;margin-top:1px;">Tarih: ${escHtml(rep.printDateTr)}</div>
        </div>
      </div>
    </div>

    <!-- 3-MONTH VISUAL BAR CHART + TREND PILLS -->
    <div style="background:#ffffff;border:1.8px solid #d9c593;border-radius:13px;padding:11px 13px;margin-bottom:11px;box-shadow:0 4px 12px rgba(10,38,64,0.06);">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;padding-bottom:6px;border-bottom:1.5px dashed #e2d5b2;">
        <span style="font-size:12.5px;font-weight:900;color:#0a2640;letter-spacing:0.6px;">📊 3 AYLIK GENEL BAŞARI GRAFİĞİ (2 AY ÖNCE → GEÇEN AY → BU AY)</span>
        <div style="display:flex;gap:6px;">
          <span style="padding:3px 9px;border-radius:99px;font-size:10.5px;font-weight:900;background:${d1Up ? "#dcfce7" : "#ffedd5"};color:${d1Up ? "#166534" : "#9a3412"};border:1px solid ${d1Up ? "#86efac" : "#fdba74"};">Geçen Ay: ${escHtml(fmtD(rep.deltaVs1))}</span>
          <span style="padding:3px 9px;border-radius:99px;font-size:10.5px;font-weight:900;background:${d2Up ? "#dcfce7" : "#ffedd5"};color:${d2Up ? "#166534" : "#9a3412"};border:1px solid ${d2Up ? "#86efac" : "#fdba74"};">2 Ay Önce: ${escHtml(fmtD(rep.deltaVs2))}</span>
        </div>
      </div>
      <div style="display:flex;gap:11px;align-items:stretch;">
        ${bars}
      </div>
    </div>

    <!-- AWARD BANNERS: CHAMPION GROUP & MOST IMPROVED -->
    <div style="display:flex;gap:11px;margin-bottom:11px;">
      <div style="flex:1;display:flex;align-items:center;gap:11px;padding:11px 14px;border-radius:12px;background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.8px solid #d99b26;">
        <div style="font-size:28px;">🏆</div>
        <div>
          <div style="font-size:9.5px;font-weight:900;color:#92400e;letter-spacing:0.8px;">AYIN ŞAMPİYON GRUBU</div>
          <div style="font-size:16px;font-weight:900;color:#0a2640;">${rep.champGroup ? `${escHtml(rep.champGroup.title)} (%${rep.champGroup.p0})` : "Hazırlanıyor"}</div>
          <div style="font-size:10.5px;font-weight:700;color:#78350f;">${rep.champGroup ? `${rep.champGroup.curV} Ders Verdi • ${escHtml(rep.champGroup.neviLbl)}` : ""}</div>
        </div>
      </div>
      <div style="flex:1;display:flex;align-items:center;gap:11px;padding:11px 14px;border-radius:12px;background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1.8px solid #0284c7;">
        <div style="font-size:28px;">🚀</div>
        <div>
          <div style="font-size:9.5px;font-weight:900;color:#0369a1;letter-spacing:0.8px;">EN ÇOK YÜKSELEN GRUP (${escHtml(rep.riserBasis.toUpperCase())})</div>
          <div style="font-size:16px;font-weight:900;color:#0a2640;">${rep.topRiser ? `${escHtml(rep.topRiser.title)} (${escHtml(fmtD(rep.topRiser.d2 !== null ? rep.topRiser.d2 : rep.topRiser.d1))})` : "Hazırlanıyor"}</div>
          <div style="font-size:10.5px;font-weight:700;color:#0c4a6e;">${rep.topRiser ? `%${rep.topRiser.p2 !== null ? rep.topRiser.p2 : (rep.topRiser.p1 ?? 0)} → %${rep.topRiser.p0}` : ""}</div>
        </div>
      </div>
    </div>

    <!-- GROUP-BY-GROUP 3-MONTH TABLE -->
    <div style="background:#ffffff;border:1.8px solid #d9c593;border-radius:13px;padding:10px 12px;margin-bottom:11px;">
      <div style="font-size:12px;font-weight:900;color:#0a2640;letter-spacing:0.6px;margin-bottom:7px;text-align:center;">
        🏅 GRUP BAZLI 3 AYLIK PERFORMANS TABLOSU
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
        <thead>
          <tr style="background:#0a2640;color:#fffdf7;">
            <th style="padding:7px 10px;text-align:left;border-radius:7px 0 0 0;">Grup Adı</th>
            <th style="padding:7px 8px;text-align:center;">${escHtml(rep.m2.label)}</th>
            <th style="padding:7px 8px;text-align:center;">${escHtml(rep.m1.label)}</th>
            <th style="padding:7px 8px;text-align:center;">${escHtml(rep.m0.label)}</th>
            <th style="padding:7px 8px;text-align:center;border-radius:0 7px 0 0;">Gelişim</th>
          </tr>
        </thead>
        <tbody>
          ${tblRows || `<tr><td colspan="5" style="padding:12px;text-align:center;color:#64748b;">Grup verisi bulunamadı.</td></tr>`}
        </tbody>
      </table>
    </div>

    <!-- SIFIR ZAYİAT STARS RIBBON -->
    <div style="background:#fffbeb;border:1.8px solid #c7993b;border-radius:13px;padding:10px 12px;margin-bottom:10px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;">
        <span style="font-size:12px;font-weight:900;color:#0a2640;">🌟 ${escHtml(rep.m0.label.toUpperCase())} • SIFIR ZAYİAT YILDIZLARI (0 VERMEDİ)</span>
        <span style="font-size:10.5px;font-weight:900;color:#92400e;">Toplam ${rep.sifirStars.length} Talebe</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;">
        ${starsHtml}
      </div>
    </div>

    <!-- FOOTER CERTIFICATE BAR -->
    <div style="margin-top:auto;padding-top:4px;">
      <div style="background:#0a2640;color:#fde68a;border:1.5px solid #c7993b;border-radius:10px;padding:8px 14px;text-align:center;margin-bottom:5px;font-size:11.5px;font-weight:700;">
        Hadis-i Şerif: “Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.” (Buhârî)
      </div>
      <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:700;color:#64748b;">
        <span>Jhenaidah Farukiye Medresesi • Aylık Mading Panosu (A4)</span>
        <span>Oluşturma: ${escHtml(rep.printDateTr)} • v.ist73</span>
      </div>
    </div>
  </div>`;
}

async function openMonthlyMadingPosterModal64(triggerBtn) {
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = "⏳ Mading Panosu Hazırlanıyor..."; }
  try {
    const targetYm = ($("aylikRaporMonthInp") && $("aylikRaporMonthInp").value) || getTodayISO().slice(0, 7);
    const sec = ($("aylikRaporSectionSel") && $("aylikRaporSectionSel").value) || "all";
    const rep = await computeMonthly3MoReport64(targetYm, sec);

    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const logoDataUrl = await loadLogoDataUrl();

    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    let imgData = "";
    let pngBlob = null;

    try {
      host.innerHTML = buildMonthlyMadingPosterPageHtml64(rep, logoDataUrl);
      const pageEl = host.firstElementChild;
      const canvas = await window.html2canvas(pageEl, { scale: 2.3, useCORS: true, backgroundColor: "#fffdf7", width: 794, height: 1123 });
      imgData = canvas.toDataURL("image/jpeg", 0.95);
      pngBlob = await canvasToPngBlob(canvas);
      pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
    } finally {
      host.remove();
    }

    const baseName = `Jhenaidah_Farukiye_Aylik_Mading_${targetYm}`;
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `${baseName}.pdf`;
    _lastGeneratedImageBlobs = pngBlob ? [pngBlob] : [];
    _lastGeneratedImageBaseName = baseName;

    if ($("weeklyPdfModalTitle")) $("weeklyPdfModalTitle").textContent = `📊 ${rep.m0.label} • Aylık Mading Panosu`;
    if ($("weeklyPdfPreviewWrap")) {
      $("weeklyPdfPreviewWrap").innerHTML = `<img src="${imgData}" alt="Aylık Mading Panosu" class="pdf-preview-img" />`;
    }
    if ($("weeklyWaCaptionInput")) {
      $("weeklyWaCaptionInput").value = buildMonthlyWaCaption64(rep);
    }
    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("⚠️ Aylık pano oluşturulamadı: " + (err.message || err));
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = "🖼️ Mading Panosu (PDF / Foto / WA)"; }
  }
}

// Wire Aylık Rapor UI controls
if ($("aylikRaporMonthInp")) {
  $("aylikRaporMonthInp").addEventListener("change", () => void refreshAylikRaporDashboard64());
}
if ($("aylikRaporSectionSel")) {
  $("aylikRaporSectionSel").addEventListener("change", () => void refreshAylikRaporDashboard64());
}
if ($("aylikQuickCurBtn")) {
  $("aylikQuickCurBtn").addEventListener("click", () => {
    if ($("aylikRaporMonthInp")) $("aylikRaporMonthInp").value = getTodayISO().slice(0, 7);
    void refreshAylikRaporDashboard64();
  });
}
if ($("aylikQuickPrevBtn")) {
  $("aylikQuickPrevBtn").addEventListener("click", () => {
    if ($("aylikRaporMonthInp")) $("aylikRaporMonthInp").value = shiftYearMonth64(getTodayISO().slice(0, 7), -1);
    void refreshAylikRaporDashboard64();
  });
}
if ($("aylikRaporRefreshBtn")) {
  $("aylikRaporRefreshBtn").addEventListener("click", () => void refreshAylikRaporDashboard64());
}
if ($("aylikRaporPosterBtn")) {
  $("aylikRaporPosterBtn").addEventListener("click", () => void openMonthlyMadingPosterModal64($("aylikRaporPosterBtn")));
}


// ============================================================================
// v=ist65 MASTER ENGINE UPGRADE:
// 1) AYLIK RAPOR 3-AYLIK KARŞILAŞTIRMA FİX (attendance_logs + monthly_history)
//    + Ayrı Hafızlık / Hazırlık Sekmeleri + Yeni Fildişi–Altın–Lacivert Tasarım + Dengeli Bento
// 2) DAİMİ İŞLEMLERİ -> 🏅 AYLIK KONTROL & SINAV BELGESİ (Excel Yükle + Smart Foundation PDF/WA Foto)
// 3) DAİMİ İŞLEMLERİ -> 📜 DÖNEM KARNESİ (Google Sheets 2-Yönlü + Excel Yedek +
//    Grup Bazlı İlerleme & PDF Kilidi + Kategori Bazlı Tek Tık Otomatik Kayıt & Otomatik Geçiş +
//    "🔄 Uygulamadan Hıfz Verilerini Çek" + Word 1 & Word 2 A4 PDF)
// ============================================================================

// Register new subpages into ALL_PAGES
if ($("pageSinavBelgesi65") && !ALL_PAGES.includes($("pageSinavBelgesi65"))) ALL_PAGES.push($("pageSinavBelgesi65"));
if ($("pageKarneStudio65") && !ALL_PAGES.includes($("pageKarneStudio65"))) ALL_PAGES.push($("pageKarneStudio65"));

// Smart Foundation Logo DataURL Cache (extracted from official Word template)
let _sfLogoCache65 = "";
function loadSmartFoundationLogoDataUrl65() {
  if (_sfLogoCache65) return Promise.resolve(_sfLogoCache65);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(""), 1800);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || 305;
        c.height = img.naturalHeight || 198;
        c.getContext("2d").drawImage(img, 0, 0);
        _sfLogoCache65 = c.toDataURL("image/png");
        resolve(_sfLogoCache65);
      } catch (_) { resolve(""); }
    };
    img.onerror = () => { clearTimeout(timer); resolve(""); };
    img.src = "smart-foundation-logo.png?v=65";
  });
}

// ============================================================================
// PART A: REDESIGNED AYLIK RAPOR (MONTHLY_HISTORY + SEPARATE HAFIZLIK / HAZIRLIK)
// ============================================================================
let aylikActiveSection65 = "hafizlik"; // Strictly separated: "hafizlik" or "hazirlik"

function getKarneCfg65() {
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  let local = {};
  try { local = JSON.parse(localStorage.getItem("farukiye_karne_cfg_65") || "{}"); } catch (_) {}
  return {
    sheetUrl: String(meta.karne_sheet_url || local.sheetUrl || "").trim(),
    titleBn: String(meta.karne_title_bn || local.titleBn || "১ম সেমিস্টারের ফলাফল ২০২৬").trim(),
    dateBn: String(meta.karne_date_bn || local.dateBn || "৩০ আগস্ট ২০২৬").trim(),
    inst: String(meta.karne_inst || local.inst || "JHENAIDAH FARUKIYE").trim(),
    schoolBn: String(meta.karne_school_bn || local.schoolBn || "শৈলকূপা ফাযিল মাদরাসা").trim()
  };
}

function populateKarneCfgFields65() {
  const cfg = getKarneCfg65();
  if ($("karneSheetUrlInp65")) $("karneSheetUrlInp65").value = cfg.sheetUrl;
  if ($("karneTitleBnInp65")) $("karneTitleBnInp65").value = cfg.titleBn;
  if ($("karneDateBnInp65")) $("karneDateBnInp65").value = cfg.dateBn;
  if ($("karneInstInp65")) $("karneInstInp65").value = cfg.inst;
  if ($("karneSchoolBnInp65")) $("karneSchoolBnInp65").value = cfg.schoolBn;
  if ($("karneLiveTitleInp65")) $("karneLiveTitleInp65").value = cfg.titleBn;
  if ($("karneLiveDateInp65")) $("karneLiveDateInp65").value = cfg.dateBn;
}

// Wire new Yönetici tab `karne_cfg` & keep Bento Hub symmetrical
const _origSetYonTab65 = setYoneticiTab;
setYoneticiTab = function (tabKey) {
  _origSetYonTab65(tabKey);
  const el = $("yoneticiTabKarneCfg");
  if (el) el.classList.toggle("hidden", tabKey !== "karne_cfg");
  if (tabKey === "karne_cfg" && $("yoneticiMainSaveBar")) {
    $("yoneticiMainSaveBar").classList.add("hidden");
  }
};

const _origShowBento65 = showYoneticiBentoHub50;
showYoneticiBentoHub50 = function () {
  _origShowBento65();
  if ($("yoneticiTabKarneCfg")) $("yoneticiTabKarneCfg").classList.add("hidden");
};

const _origOpenBento65 = openYoneticiBentoSection50;
openYoneticiBentoSection50 = function (secKey) {
  if (secKey === "karne_cfg") {
    _yonBentoActive50 = secKey;
    if ($("yoneticiBentoHub")) $("yoneticiBentoHub").classList.add("hidden");
    if ($("yoneticiSubHeadBar")) $("yoneticiSubHeadBar").classList.remove("hidden");
    if ($("yonSubSwitchPills")) { $("yonSubSwitchPills").classList.add("hidden"); $("yonSubSwitchPills").innerHTML = ""; }
    if ($("yonSubTitleLbl")) $("yonSubTitleLbl").textContent = "📋 Karne & Sınav Ayarı";
    setYoneticiTab("karne_cfg");
    populateKarneCfgFields65();
    pushNavHistoryState45("yon_bento_karne_cfg");
    return;
  }
  return _origOpenBento65(secKey);
};

if ($("saveKarneCfgBtn65")) {
  $("saveKarneCfgBtn65").addEventListener("click", async () => {
    const cfg = {
      sheetUrl: ($("karneSheetUrlInp65")?.value || "").trim(),
      titleBn: ($("karneTitleBnInp65")?.value || "১ম সেমিস্টারের ফলাফল ২০২৬").trim(),
      dateBn: ($("karneDateBnInp65")?.value || "৩০ আগস্ট ২০২৬").trim(),
      inst: ($("karneInstInp65")?.value || "JHENAIDAH FARUKIYE").trim(),
      schoolBn: ($("karneSchoolBnInp65")?.value || "শৈলকূপা ফাযিল মাদরাসা").trim()
    };
    try { localStorage.setItem("farukiye_karne_cfg_65", JSON.stringify(cfg)); } catch (_) {}
    if (typeof sendTvRemotePatch50 === "function" && isSupabaseConfigured()) {
      await sendTvRemotePatch50(m => {
        m.karne_sheet_url = cfg.sheetUrl;
        m.karne_title_bn = cfg.titleBn;
        m.karne_date_bn = cfg.dateBn;
        m.karne_inst = cfg.inst;
        m.karne_school_bn = cfg.schoolBn;
      }, "💾 Karne & Google Sheets ayarları sunucuya kaydedildi!");
    } else {
      showToast("💾 Karne ayarları kaydedildi!");
    }
    if ($("karneCfgStatus65")) $("karneCfgStatus65").textContent = "✅ Ayarlar kaydedildi.";
  });
}

if ($("testKarneSheetBtn65")) {
  $("testKarneSheetBtn65").addEventListener("click", async () => {
    const url = ($("karneSheetUrlInp65")?.value || "").trim();
    const st = $("karneCfgStatus65");
    if (!url) { if (st) st.textContent = "⚠️ Lütfen önce Google Apps Script Web App URL'sini yapıştırın."; return; }
    if (st) st.textContent = "⏳ Google Sheets bağlantısı test ediliyor...";
    try {
      const r = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
      const data = await r.json();
      if (!data || !data.ok) throw new Error(data?.error || "Geçersiz yanıt");
      const cnts = Object.entries(data.sheets || {}).map(([k, v]) => `${k}: ${(v.rows || []).length} talebe`).join(" • ");
      if (st) st.textContent = `✅ Bağlantı başarılı! (${data.spreadsheetName || "Sheet"}) — ${cnts}`;
      showToast("✅ Google Sheets bağlantısı başarılı!");
    } catch (err) {
      if (st) st.textContent = "❌ Bağlantı hatası: " + (err.message || err);
    }
  });
}

// Wire separated Hafızlık / Hazırlık tabs in Aylık Rapor
[$("aylikTabHafBtn65"), $("aylikTabHzBtn65")].forEach(btn => {
  if (!btn) return;
  btn.addEventListener("click", () => {
    aylikActiveSection65 = btn.getAttribute("data-aylik-sec") || "hafizlik";
    if ($("aylikTabHafBtn65")) $("aylikTabHafBtn65").classList.toggle("active", aylikActiveSection65 === "hafizlik");
    if ($("aylikTabHzBtn65")) $("aylikTabHzBtn65").classList.toggle("active", aylikActiveSection65 === "hazirlik");
    void refreshAylikRaporDashboard64();
  });
});

// Override computeMonthly3MoReport64 -> pulls BOTH attendance_logs AND monthly_history (so Ekim/Kasım/Eylül ALWAYS work!)
computeMonthly3MoReport64 = async function (targetYm, sectionMode) {
  const sec = (sectionMode === "hazirlik") ? "hazirlik" : "hafizlik";
  const ym0 = targetYm || getTodayISO().slice(0, 7);
  const ym1 = shiftYearMonth64(ym0, -1);
  const ym2 = shiftYearMonth64(ym0, -2);
  const yms = [ym2, ym1, ym0];

  if (sec === "hafizlik") {
    await loadHistoryIfNeeded(false).catch(() => {});
    for (const ym of yms) {
      await ensureMonthLogsLoaded(ym, false).catch(() => {});
    }
  } else {
    for (const ym of yms) {
      await ensureHazirlikEzberMonthLoaded(ym, false).catch(() => {});
    }
  }

  const activeGroups = (sec === "hafizlik")
    ? getHafizlikGroups()
    : (getHazirlikGroups().length ? getHazirlikGroups() : (hazirlikStudents.length ? [{ id: "HAZIRLIK", title: "Hazırlık Ezber", leader: "", nevi: "HAZIRLIK" }] : []));

  const grpMap = new Map();
  activeGroups.forEach(g => {
    grpMap.set(g.id, {
      id: g.id, title: g.title || g.id, leader: g.leader || "", neviLbl: getGroupNeviLabel(g.nevi),
      m: { [ym2]: { v: 0, n: 0 }, [ym1]: { v: 0, n: 0 }, [ym0]: { v: 0, n: 0 } }
    });
  });

  const moStats = {};
  yms.forEach(ym => { moStats[ym] = { ym, label: formatYearMonthTr64(ym), v: 0, n: 0, iz: 0, activeDays: 0, source: "log" }; });

  const curStMap = new Map();

  if (sec === "hafizlik") {
    const hafStById = new Map();
    const hafStByNorm = new Map();
    students.forEach(s => {
      const g = activeGroups.find(x => x.id === s.group);
      const info = { id: s.id, name: s.name, groupId: s.group, groupTitle: g ? g.title : s.group, neviLbl: g ? getGroupNeviLabel(g.nevi) : "Hafızlık" };
      hafStById.set(s.id, info);
      hafStByNorm.set(normName(s.name), info);
    });

    for (const ym of yms) {
      const monthLogs = allLogs.filter(l => l && l.date && l.date.slice(0, 7) === ym);
      const daySet = new Set();

      if (monthLogs.length > 0) {
        moStats[ym].source = "canli";
        for (let i = 0; i < monthLogs.length; i++) {
          const l = monthLogs[i];
          if (parseISO(l.date).getDay() === 0) continue;
          const info = hafStById.get(l.studentId);
          const gid = info ? info.groupId : l.group;
          const stObj = info ? students.find(s => s.id === info.id) : null;
          if (stObj) {
            const sched = getScheduleMatchForStudentOnDate(stObj, l.date);
            if (sched && sched.type === "TATIL") continue;
            if (sched && sched.type === "KONTROL_3AY") { moStats[ym].iz++; continue; }
          }
          const isV = (l.status === "Setor" || l.status === "Verdi");
          const isN = (l.status === "Tidak Setor" || l.status === "Vermedi");
          const isIz = !isV && !isN && Boolean(l.status);
          if (isV) { moStats[ym].v++; daySet.add(l.date); }
          else if (isN) { moStats[ym].n++; daySet.add(l.date); }
          else if (isIz) { moStats[ym].iz++; }

          if (grpMap.has(gid) && (isV || isN)) {
            if (isV) grpMap.get(gid).m[ym].v++;
            else grpMap.get(gid).m[ym].n++;
          }
          if (ym === ym0 && info && (isV || isN)) {
            let cs = curStMap.get(info.id);
            if (!cs) { cs = { ...info, v: 0, n: 0 }; curStMap.set(info.id, cs); }
            if (isV) cs.v++; else cs.n++;
          }
        }
        moStats[ym].activeDays = daySet.size;
      } else {
        // Pull directly from monthly_history archive (Eylül, Ekim, Kasım, etc.!)
        const mhRows = monthlyHistory.filter(m => m && m.month === ym && !String(m.group || "").startsWith("HZ::"));
        moStats[ym].source = mhRows.length ? "arsiv" : "bos";
        let maxWorkDays = 0;
        for (let i = 0; i < mhRows.length; i++) {
          const mh = mhRows[i];
          const v = Number(mh.verdi) || 0;
          const n = Number(mh.vermedi) || 0;
          const iz = Number(mh.hususi) || 0;
          if (v + n + iz <= 0) continue;
          moStats[ym].v += v;
          moStats[ym].n += n;
          moStats[ym].iz += iz;
          if (v + n + iz > maxWorkDays) maxWorkDays = v + n + iz;

          const matchedInfo = (mh.studentId && hafStById.get(mh.studentId)) || (mh.studentName && hafStByNorm.get(normName(mh.studentName))) || null;
          let gid = mh.group || (matchedInfo ? matchedInfo.groupId : "");
          if (!grpMap.has(gid) && gid) {
            // Try matching group title case-insensitively
            const foundG = activeGroups.find(g => normName(g.title) === normName(gid) || normName(g.id) === normName(gid));
            if (foundG) gid = foundG.id;
          }
          if (grpMap.has(gid)) {
            grpMap.get(gid).m[ym].v += v;
            grpMap.get(gid).m[ym].n += n;
          }
          if (ym === ym0) {
            const stKey = matchedInfo ? matchedInfo.id : ("mh_" + i);
            const gTitle = (grpMap.get(gid) && grpMap.get(gid).title) || (matchedInfo && matchedInfo.groupTitle) || gid || "—";
            curStMap.set(stKey, {
              id: stKey,
              name: (matchedInfo && matchedInfo.name) || mh.studentName || "Talebe",
              groupId: gid,
              groupTitle: gTitle,
              v, n
            });
          }
        }
        moStats[ym].activeDays = maxWorkDays;
      }
    }
  } else {
    // Hazırlık Ezber (strictly separate!)
    const hzById = new Map();
    hazirlikStudents.forEach(h => {
      const gid = getHazirlikEffectiveGroupIdForStudent(h) || "HAZIRLIK";
      const g = activeGroups.find(x => x.id === gid);
      hzById.set(h.id, { id: h.id, name: h.name, groupId: gid, groupTitle: g ? g.title : "Hazırlık", neviLbl: "Hazırlık" });
    });

    await loadHistoryIfNeeded(false).catch(() => {});
    for (const ym of yms) {
      const mLogs = allHazirlikEzberLogs.filter(l => l && l.date && l.date.slice(0, 7) === ym);
      const daySet = new Set();
      if (mLogs.length === 0) {
        const hzMhRows = monthlyHistory.filter(m => m && m.month === ym && String(m.group || "").startsWith("HZ::"));
        let maxWork = 0;
        hzMhRows.forEach((mh, idx) => {
          const v = Number(mh.verdi) || 0, n = Number(mh.vermedi) || 0, iz = Number(mh.hususi) || 0;
          if (v + n + iz <= 0) return;
          moStats[ym].v += v; moStats[ym].n += n; moStats[ym].iz += iz;
          if (v + n + iz > maxWork) maxWork = v + n + iz;
          let gid = String(mh.group || "").replace(/^HZ::/, "") || "HAZIRLIK";
          if (!grpMap.has(gid) && activeGroups.length) {
            const fg = activeGroups.find(g => normName(g.title) === normName(gid) || normName(g.id) === normName(gid));
            gid = fg ? fg.id : activeGroups[0].id;
          }
          if (grpMap.has(gid)) { grpMap.get(gid).m[ym].v += v; grpMap.get(gid).m[ym].n += n; }
          if (ym === ym0) {
            const gTitle = (grpMap.get(gid) && grpMap.get(gid).title) || gid;
            curStMap.set("hzmh_" + idx, { id: "hzmh_" + idx, name: mh.studentName || "Talebe", groupId: gid, groupTitle: gTitle, v, n });
          }
        });
        moStats[ym].activeDays = maxWork;
        continue;
      }
      for (let i = 0; i < mLogs.length; i++) {
        const l = mLogs[i];
        const info = hzById.get(l.studentId);
        const gid = info ? info.groupId : (l.groupId || "HAZIRLIK");
        const isV = (l.status === "Setor" || l.status === "Verdi");
        const isN = (l.status === "Tidak Setor" || l.status === "Vermedi");
        const isIz = !isV && !isN && Boolean(l.status);
        if (isV) { moStats[ym].v++; daySet.add(l.date); }
        else if (isN) { moStats[ym].n++; daySet.add(l.date); }
        else if (isIz) { moStats[ym].iz++; }
        if (grpMap.has(gid) && (isV || isN)) {
          if (isV) grpMap.get(gid).m[ym].v++; else grpMap.get(gid).m[ym].n++;
        }
        if (ym === ym0 && info && (isV || isN)) {
          let cs = curStMap.get(info.id);
          if (!cs) { cs = { ...info, v: 0, n: 0 }; curStMap.set(info.id, cs); }
          if (isV) cs.v++; else cs.n++;
        }
      }
      moStats[ym].activeDays = daySet.size;
    }
  }

  const finalizeMo = (ym) => {
    const s = moStats[ym];
    const tot = s.v + s.n;
    return {
      ym, label: s.label, v: s.v, n: s.n, iz: s.iz, tot,
      activeDays: s.activeDays, source: s.source,
      pct: tot > 0 ? Number(((s.v / tot) * 100).toFixed(1)) : 0
    };
  };

  const m2 = finalizeMo(ym2), m1 = finalizeMo(ym1), m0 = finalizeMo(ym0);
  const deltaVs1 = (m1.tot > 0 && m0.tot > 0) ? Number((m0.pct - m1.pct).toFixed(1)) : null;
  const deltaVs2 = (m2.tot > 0 && m0.tot > 0) ? Number((m0.pct - m2.pct).toFixed(1)) : null;

  const grpRows = [];
  let champGroup = null, riserVs2 = null, riserVs1 = null;
  grpMap.forEach(g => {
    const t2 = g.m[ym2].v + g.m[ym2].n, t1 = g.m[ym1].v + g.m[ym1].n, t0 = g.m[ym0].v + g.m[ym0].n;
    const p2 = t2 > 0 ? Number(((g.m[ym2].v / t2) * 100).toFixed(1)) : null;
    const p1 = t1 > 0 ? Number(((g.m[ym1].v / t1) * 100).toFixed(1)) : null;
    const p0 = t0 > 0 ? Number(((g.m[ym0].v / t0) * 100).toFixed(1)) : null;
    const d1 = (p0 !== null && p1 !== null) ? Number((p0 - p1).toFixed(1)) : null;
    const d2 = (p0 !== null && p2 !== null) ? Number((p0 - p2).toFixed(1)) : null;
    const row = { ...g, p2, p1, p0, d1, d2, curV: g.m[ym0].v, curN: g.m[ym0].n };
    grpRows.push(row);
    if (p0 !== null && (!champGroup || p0 > champGroup.p0 || (p0 === champGroup.p0 && row.curV > champGroup.curV))) champGroup = row;
    if (d2 !== null && (!riserVs2 || d2 > riserVs2.d2 || (d2 === riserVs2.d2 && p0 > riserVs2.p0))) riserVs2 = row;
    if (d1 !== null && (!riserVs1 || d1 > riserVs1.d1 || (d1 === riserVs1.d1 && p0 > riserVs1.p0))) riserVs1 = row;
  });
  grpRows.sort((a, b) => ((b.p0 ?? -1) - (a.p0 ?? -1)) || (b.curV - a.curV));

  const minStarDays = Math.max(3, Math.floor((m0.activeDays || 10) * 0.55));
  const sifirStars = [];
  curStMap.forEach(st => {
    if (st.n === 0 && st.v >= minStarDays) sifirStars.push(st);
  });
  sifirStars.sort((a, b) => (b.v - a.v) || a.name.localeCompare(b.name, "tr"));

  return {
    sectionMode: sec,
    secLabel: sec === "hafizlik" ? "Hafızlık & Hafızlık B Bölümü" : "Hazırlık Ezber Bölümü",
    m2, m1, m0, deltaVs1, deltaVs2,
    grpRows, champGroup, topRiser: riserVs2 || riserVs1,
    riserBasis: riserVs2 ? "2 Ay Önceye Göre" : "Geçen Aya Göre",
    sifirStars, printDateTr: formatTurkishDate(getTodayISO())
  };
};

// Redesigned Executive Mobile Dashboard for Aylık Rapor
refreshAylikRaporDashboard64 = async function () {
  const box = $("aylikRaporDashboardBox");
  if (!box) return;
  const targetYm = ($("aylikRaporMonthInp") && $("aylikRaporMonthInp").value) || getTodayISO().slice(0, 7);
  box.innerHTML = `<div class="privacy-mini-note" style="text-align:center;padding:20px;">⏳ ${escHtml(formatYearMonthTr64(targetYm))} ve önceki 2 ay verileri yükleniyor...</div>`;
  try {
    const rep = await computeMonthly3MoReport64(targetYm, aylikActiveSection65);
    const fmtD = (d) => d === null ? "—" : `${d >= 0 ? "+" : ""}${d}% ${d > 0 ? "▲" : (d < 0 ? "▼" : "•")}`;
    const moCard = (tag, mo, isCur) => `<div class="aylik65-mo-box ${isCur ? "is-cur" : ""}">
      <div class="aylik65-mo-tag">${tag}</div>
      <div class="aylik65-mo-name">${escHtml(mo.label)}</div>
      <div class="aylik65-mo-pct">${mo.tot > 0 ? `%${mo.pct}` : "—"}</div>
      <div class="aylik65-mo-bar"><i style="width:${mo.tot > 0 ? Math.min(100, mo.pct) : 0}%;"></i></div>
      <div class="aylik65-mo-sub">${mo.v}/${mo.tot || 0} Verdi</div>
    </div>`;

    box.innerHTML = `
      <div class="aylik65-hero-banner">
        <div class="aylik65-hero-top">
          <div>
            <div class="aylik65-hero-kicker">3 AYLIK GELİŞİM KARŞILAŞTIRMASI</div>
            <div class="aylik65-hero-title">${escHtml(rep.secLabel)}</div>
          </div>
          <span class="aylik65-hero-pill">${escHtml(rep.m0.label)}</span>
        </div>
        <div class="aylik65-3mo-grid">
          ${moCard("2 AY ÖNCE", rep.m2, false)}
          ${moCard("GEÇEN AY", rep.m1, false)}
          ${moCard("SEÇİLİ AY", rep.m0, true)}
        </div>
        <div class="aylik65-delta-strip">
          <div class="aylik65-delta-chip ${rep.deltaVs1 !== null && rep.deltaVs1 < 0 ? "is-down" : ""}">Geçen Aya Göre: ${escHtml(fmtD(rep.deltaVs1))}</div>
          <div class="aylik65-delta-chip ${rep.deltaVs2 !== null && rep.deltaVs2 < 0 ? "is-down" : ""}">2 Ay Önceye Göre: ${escHtml(fmtD(rep.deltaVs2))}</div>
        </div>
      </div>

      <div class="aylik65-awards">
        <div class="aylik65-award-box">
          <div class="aylik65-aw-k">🏆 Ayın Şampiyon Grubu</div>
          <div class="aylik65-aw-v">${rep.champGroup ? `${escHtml(rep.champGroup.title)} (%${rep.champGroup.p0})` : "Kayıt yok"}</div>
          <div class="aylik65-aw-s">${rep.champGroup ? `${rep.champGroup.curV} Ders Verdi` : "Seçili ayda veri yok"}</div>
        </div>
        <div class="aylik65-award-box is-blue">
          <div class="aylik65-aw-k">🚀 En Çok Yükselen</div>
          <div class="aylik65-aw-v">${rep.topRiser ? `${escHtml(rep.topRiser.title)} (${escHtml(fmtD(rep.topRiser.d2 !== null ? rep.topRiser.d2 : rep.topRiser.d1))})` : "Hazırlanıyor"}</div>
          <div class="aylik65-aw-s">${escHtml(rep.riserBasis)}</div>
        </div>
      </div>

      <div class="aylik65-panel">
        <div class="aylik65-panel-head">
          <span>🏅 Grup Bazlı 3 Aylık Tablo</span>
          <span style="font-size:0.7rem;color:#64748b;">${escHtml(rep.m2.label.split(" ")[0])} → ${escHtml(rep.m1.label.split(" ")[0])} → ${escHtml(rep.m0.label.split(" ")[0])}</span>
        </div>
        <table class="aylik-grp-tbl-64">
          <thead>
            <tr>
              <th>Grup</th>
              <th>${escHtml(rep.m2.label.split(" ")[0])}</th>
              <th>${escHtml(rep.m1.label.split(" ")[0])}</th>
              <th>${escHtml(rep.m0.label.split(" ")[0])}</th>
              <th>Fark</th>
            </tr>
          </thead>
          <tbody>
            ${rep.grpRows.map((g, idx) => {
              const dVal = g.d2 !== null ? g.d2 : g.d1;
              return `<tr>
                <td>${idx === 0 && g.p0 !== null ? "🏆 " : ""}${escHtml(g.title)}</td>
                <td>${g.p2 !== null ? `%${g.p2}` : "—"}</td>
                <td>${g.p1 !== null ? `%${g.p1}` : "—"}</td>
                <td style="color:#0a2640;font-weight:900;">${g.p0 !== null ? `%${g.p0}` : "—"}</td>
                <td style="color:${dVal !== null && dVal < 0 ? "#c2410c" : "#15803d"};">${escHtml(fmtD(dVal))}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>

      <div class="aylik65-panel">
        <div class="aylik65-panel-head">
          <span>🌟 Sıfır Zayiat Yıldızları</span>
          <span style="font-size:0.74rem;color:#92400e;">${rep.sifirStars.length} Talebe</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">
          ${rep.sifirStars.length
            ? rep.sifirStars.slice(0, 18).map(s => `<span style="padding:4px 9px;border-radius:99px;background:#fffbeb;border:1px solid #d9b55c;font-size:0.72rem;font-weight:800;color:#0a2640;">★ ${escHtml(s.name)} <small style="color:#64748b;">(${escHtml(s.groupTitle)} • ${s.v}g)</small></span>`).join("")
            : `<div class="privacy-mini-note">Bu ay sıfır zayiat kaydı bulunamadı.</div>`}
        </div>
      </div>
    `;
  } catch (err) {
    box.innerHTML = `<div class="privacy-mini-note" style="color:#b91c1c;padding:12px;">⚠️ Rapor yüklenemedi: ${escHtml(err.message || err)}</div>`;
  }
};

// Update openMonthlyMadingPosterModal64 to pass aylikActiveSection65 (separated Hafızlık vs Hazırlık!)
openMonthlyMadingPosterModal64 = async function (triggerBtn) {
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = "⏳ Mading Panosu Hazırlanıyor..."; }
  try {
    const targetYm = ($("aylikRaporMonthInp") && $("aylikRaporMonthInp").value) || getTodayISO().slice(0, 7);
    const rep = await computeMonthly3MoReport64(targetYm, aylikActiveSection65);

    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const logoDataUrl = await loadLogoDataUrl();

    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    let imgData = "", pngBlob = null;
    try {
      host.innerHTML = buildMonthlyMadingPosterPageHtml64(rep, logoDataUrl);
      const pageEl = host.firstElementChild;
      const canvas = await window.html2canvas(pageEl, { scale: 2.3, useCORS: true, backgroundColor: "#fffdf7", width: 794, height: 1123 });
      imgData = canvas.toDataURL("image/jpeg", 0.95);
      pngBlob = await canvasToPngBlob(canvas);
      pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
    } finally {
      host.remove();
    }

    const secTag = aylikActiveSection65 === "hazirlik" ? "Hazirlik" : "Hafizlik";
    const baseName = `Jhenaidah_Farukiye_${secTag}_Mading_${targetYm}`;
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `${baseName}.pdf`;
    _lastGeneratedImageBlobs = pngBlob ? [pngBlob] : [];
    _lastGeneratedImageBaseName = baseName;

    if ($("weeklyPdfModalTitle")) $("weeklyPdfModalTitle").textContent = `📊 ${rep.m0.label} • ${secTag} Mading Panosu`;
    if ($("weeklyPdfPreviewWrap")) $("weeklyPdfPreviewWrap").innerHTML = `<img src="${imgData}" alt="Aylık Mading Panosu" class="pdf-preview-img" />`;
    if ($("weeklyWaCaptionInput")) $("weeklyWaCaptionInput").value = buildMonthlyWaCaption64(rep);
    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("⚠️ Aylık pano oluşturulamadı: " + (err.message || err));
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = "🖼️ Mading Panosu Oluştur (A4 PDF • HD Foto • WA Metni)"; }
  }
};


// ============================================================================
// PART B: DAİMİ İŞLEMLERİ -> 🏅 AYLIK KONTROL & SINAV BELGESİ (WA FOTO + SERTİFİKA PDF)
// ============================================================================
let sinavRecords65 = [];

function mapSinavDurumBn65(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "—";
  if (s.includes("çok iyi") || s.includes("cok iyi") || s.includes("pekiyi") || s.includes("mükemmel")) return "খুব ভালো";
  if (s.includes("iyi") || s.includes("başarılı") || s.includes("muvaffak") && !s.includes("değil") && !s.includes("degil")) return "ভালো";
  if (s.includes("orta") || s.includes("idare")) return "মাঝামাঝি";
  if (s.includes("zayıf") || s.includes("zayif") || s.includes("değil") || s.includes("degil") || s.includes("başarısız")) return "দুর্বল";
  return raw;
}

function fmtExcelDateSimple65(val) {
  if (val === null || val === undefined || val === "") return "—";
  if (typeof val === "number" && val > 20000 && val < 80000) {
    const dt = new Date(Math.round((val - 25569) * 86400 * 1000));
    const months = ["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"];
    return `${dt.getUTCDate()} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
  }
  return String(val).trim();
}

function parseSinavExcelMatrix65(matrix) {
  if (!Array.isArray(matrix) || !matrix.length) return [];
  // Locate header row containing "Adı Soyadı" or "Soru-1"
  let hdrRow = 1;
  for (let r = 0; r < Math.min(8, matrix.length); r++) {
    const joined = (matrix[r] || []).map(x => String(x || "").toLowerCase()).join("|");
    if (joined.includes("adı soyadı") || joined.includes("adi soyadi") || joined.includes("soru-1")) {
      hdrRow = r;
      break;
    }
  }
  const startRow = hdrRow + 2; // Row after sub-header (EZBER PUANI / KIRAAT PUANI)
  const out = [];

  for (let r = startRow; r < matrix.length; r++) {
    const row = matrix[r] || [];
    const sn = String(row[1] ?? "").trim();
    const hoca = String(row[2] ?? "").trim();
    const name = String(row[3] ?? "").trim();
    const katilma = String(row[7] ?? "").trim();
    const q1e = row[12], q1k = row[13], q2e = row[14], q2k = row[15], q3e = row[16], q3k = row[17], q4e = row[18], q4k = row[19], q5e = row[20], q5k = row[21];
    const hasScores = [q1e, q1k, q2e, q2k, q3e, q3k, q4e, q4k, q5e, q5k].some(v => v !== "" && v !== null && v !== undefined && !isNaN(Number(v)));
    if (!name && !hasScores) continue;

    const toN = (v) => (v === "" || v === null || v === undefined || isNaN(Number(v))) ? "" : Number(v);
    const qs = [
      { e: toN(q1e), k: toN(q1k) },
      { e: toN(q2e), k: toN(q2k) },
      { e: toN(q3e), k: toN(q3k) },
      { e: toN(q4e), k: toN(q4k) },
      { e: toN(q5e), k: toN(q5k) }
    ];
    const sumE = qs.reduce((a, q) => a + (Number(q.e) || 0), 0);
    const sumK = qs.reduce((a, q) => a + (Number(q.k) || 0), 0);
    const totE = toN(row[22]) !== "" ? Number(row[22]) : sumE;
    const totK = toN(row[23]) !== "" ? Number(row[23]) : sumK;
    const totP = toN(row[24]) !== "" ? Number(row[24]) : (totE + totK);

    // Match phone/group from app database if available
    const matchedSt = name ? students.find(s => normName(s.name) === normName(name)) : null;
    const matchedGrp = matchedSt ? groups.find(g => g.id === matchedSt.group) : null;

    out.push({
      uid: "sv_" + r + "_" + out.length,
      sn: sn || String(out.length + 1),
      hoca: hoca || (matchedGrp && matchedGrp.leader) || "",
      name: name || `Talebe #${sn || (out.length + 1)}`,
      startDate: fmtExcelDateSimple65(row[4]),
      duration: String(row[5] ?? "").trim() || "—",
      prevResult: String(row[6] ?? "").trim() || "—",
      katilma: katilma || "KATILDI",
      cuz: String(row[8] ?? "").trim() || (matchedSt ? String(matchedSt.juz) : "—"),
      tur: String(row[9] ?? "").trim() || (matchedSt ? String(matchedSt.tur) : "—"),
      yeni: String(row[10] ?? "").trim() || "—",
      eski: String(row[11] ?? "").trim() || "—",
      qs, totE, totK, totP,
      durum: String(row[25] ?? "").trim(),
      note: String(row[26] ?? "").trim(),
      idNo: (matchedSt && matchedSt.id) ? String(matchedSt.id) : "",
      waPhone: (matchedSt && matchedSt.waPhone) ? String(matchedSt.waPhone) : ""
    });
  }
  return out;
}

function buildSinavCertHtml65(rec, sfLogoUrl) {
  const cfg = getKarneCfg65();
  const examDate = ($("sinavExamDateInp65")?.value || "০৯ নভেম্বর ২০২৬").trim();
  const division = ($("sinavDivSel65")?.value || "HAFIZLIK").trim();
  const prevBn = mapSinavDurumBn65(rec.prevResult);
  const durumBn = mapSinavDurumBn65(rec.durum) || (rec.totP >= 90 ? "খুব ভালো" : (rec.totP >= 80 ? "ভালো" : (rec.totP >= 65 ? "মাঝামাঝি" : "দুর্বল")));

  const logoBlock = sfLogoUrl
    ? `<img src="${sfLogoUrl}" alt="Smart Foundation" style="height:68px;width:auto;object-fit:contain;display:block;margin:0 auto 4px;" />`
    : "";

  const qCellsTop = rec.qs.map((q) => `
    <td style="border:1.4px solid #1e3a5f;padding:9px 4px;text-align:center;font-size:15px;font-weight:800;color:#0a2640;">${q.e !== "" ? escHtml(String(q.e)) : "—"}</td>
    <td style="border:1.4px solid #1e3a5f;padding:9px 4px;text-align:center;font-size:15px;font-weight:800;color:#0f766e;">${q.k !== "" ? escHtml(String(q.k)) : "—"}</td>
  `).join("");

  return `<div style="width:794px;height:1123px;overflow:hidden;box-sizing:border-box;padding:28px 34px 24px;background:linear-gradient(180deg,#fffdf8 0%,#fbf7ec 100%);color:#18232e;font-family:'Hind Siliguri','Outfit',sans-serif;display:flex;flex-direction:column;border:8px double #0a2640;position:relative;">
    <div style="position:absolute;inset:10px;border:1.5px solid #c7993b;pointer-events:none;"></div>

    <!-- HEADER: SMART FOUNDATION + JHENAIDAH FARUKIYA -->
    <div style="text-align:center;padding-bottom:12px;border-bottom:2.5px solid #c7993b;margin-bottom:16px;">
      ${logoBlock}
      <div style="font-family:'Outfit',sans-serif;font-size:25px;font-weight:900;color:#0a2640;letter-spacing:1.4px;">${escHtml(cfg.inst)}</div>
      <div style="font-family:'Outfit',sans-serif;font-size:12px;font-weight:700;color:#64748b;letter-spacing:0.8px;margin-top:1px;">Towards A Wise And Faithful Generation</div>
      <div style="display:inline-block;margin-top:9px;padding:6px 28px;border-radius:99px;background:linear-gradient(135deg,#0a2640,#12436b);border:1.8px solid #c7993b;color:#fef08a;font-size:19px;font-weight:800;">মাসিক মূল্যায়ন প্রতিবেদন</div>
    </div>

    <!-- STUDENT INFO TABLE -->
    <div style="background:#ffffff;border:1.6px solid #d9c593;border-radius:12px;padding:12px 18px;margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;font-size:14.5px;">
        <tr>
          <td style="width:34%;padding:5px 4px;font-weight:700;color:#475569;">শিক্ষার্থীর নাম</td>
          <td style="padding:5px 4px;font-weight:900;color:#0a2640;font-size:16px;">: ${escHtml(rec.name)}</td>
          <td style="width:28%;padding:5px 4px;text-align:right;font-weight:700;color:#0f766e;">${rec.idNo ? `আইডি নম্বর: ${escHtml(rec.idNo)}` : ""}</td>
        </tr>
        <tr>
          <td style="padding:5px 4px;font-weight:700;color:#475569;">প্রতিষ্ঠানের নাম</td>
          <td colspan="2" style="padding:5px 4px;font-weight:800;color:#0a2640;">: ${escHtml(cfg.inst)}</td>
        </tr>
        <tr>
          <td style="padding:5px 4px;font-weight:700;color:#475569;">বিভাগ</td>
          <td colspan="2" style="padding:5px 4px;font-weight:800;color:#0a2640;">: ${escHtml(division)}</td>
        </tr>
        <tr>
          <td style="padding:5px 4px;font-weight:700;color:#475569;">শ্রেণি শিক্ষক</td>
          <td colspan="2" style="padding:5px 4px;font-weight:800;color:#0a2640;">: ${escHtml(rec.hoca || "—")}</td>
        </tr>
        <tr>
          <td style="padding:5px 4px;font-weight:700;color:#475569;">হিফজ শুরুর তারিখ</td>
          <td colspan="2" style="padding:5px 4px;font-weight:700;color:#1e293b;">: ${escHtml(rec.startDate)}</td>
        </tr>
        <tr>
          <td style="padding:5px 4px;font-weight:700;color:#475569;">হিফজের সময়কাল</td>
          <td colspan="2" style="padding:5px 4px;font-weight:700;color:#1e293b;">: ${escHtml(rec.duration)}</td>
        </tr>
      </table>
    </div>

    <!-- EXAM DETAILS SECTION -->
    <div style="background:#ffffff;border:1.6px solid #d9c593;border-radius:12px;padding:12px 18px;margin-bottom:16px;">
      <div style="font-size:16px;font-weight:800;color:#0a2640;padding-bottom:6px;border-bottom:1.5px dashed #d9c593;margin-bottom:8px;">
        ❖ পরীক্ষা সংক্রান্ত বিবরণ (${escHtml(examDate)})
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14.5px;">
        <tr>
          <td style="width:36%;padding:4px 4px;font-weight:700;color:#475569;">পারা</td>
          <td style="width:16%;padding:4px 4px;font-weight:800;color:#0a2640;">: ${escHtml(rec.cuz)}</td>
          <td style="width:32%;padding:4px 4px;font-weight:700;color:#475569;">তুর</td>
          <td style="padding:4px 4px;font-weight:800;color:#0a2640;">: ${escHtml(rec.tur)}</td>
        </tr>
        <tr>
          <td style="padding:4px 4px;font-weight:700;color:#475569;">নতুন পৃষ্ঠা</td>
          <td style="padding:4px 4px;font-weight:800;color:#0a2640;">: ${escHtml(rec.yeni)}</td>
          <td style="padding:4px 4px;font-weight:700;color:#475569;">পুরান পৃষ্ঠা</td>
          <td style="padding:4px 4px;font-weight:800;color:#0a2640;">: ${escHtml(rec.eski)}</td>
        </tr>
        <tr>
          <td style="padding:4px 4px;font-weight:700;color:#475569;">পূর্ববর্তী সেমিস্টারের গড় ফলাফল</td>
          <td colspan="3" style="padding:4px 4px;font-weight:800;color:#0f766e;">: ${escHtml(prevBn)}</td>
        </tr>
      </table>
    </div>

    <!-- 5-QUESTION SCORE TABLE (FIXED: প্রশ্ন-১, প্রশ্ন-২, প্রশ্ন-৩, প্রশ্ন-৪, প্রশ্ন-৫!) -->
    <div style="margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;background:#ffffff;">
        <thead>
          <tr style="background:#0a2640;color:#fef08a;font-size:13.5px;">
            <th colspan="2" style="border:1.4px solid #0a2640;padding:8px 4px;">প্রশ্ন-১ (১০)</th>
            <th colspan="2" style="border:1.4px solid #0a2640;padding:8px 4px;">প্রশ্ন-২ (১০)</th>
            <th colspan="2" style="border:1.4px solid #0a2640;padding:8px 4px;">প্রশ্ন-৩ (১০)</th>
            <th colspan="2" style="border:1.4px solid #0a2640;padding:8px 4px;">প্রশ্ন-৪ (১০)</th>
            <th colspan="2" style="border:1.4px solid #0a2640;padding:8px 4px;">প্রশ্ন-৫ (১০)</th>
            <th rowspan="2" style="border:1.4px solid #0a2640;padding:8px 6px;background:#12436b;color:#ffffff;">মোট<br/>(১০০)</th>
          </tr>
          <tr style="background:#f3ebd6;color:#0a2640;font-size:12px;">
            <th style="border:1.4px solid #1e3a5f;padding:6px 2px;">মুখস্ত</th><th style="border:1.4px solid #1e3a5f;padding:6px 2px;">কেরাত</th>
            <th style="border:1.4px solid #1e3a5f;padding:6px 2px;">মুখস্ত</th><th style="border:1.4px solid #1e3a5f;padding:6px 2px;">কেরাত</th>
            <th style="border:1.4px solid #1e3a5f;padding:6px 2px;">মুখস্ত</th><th style="border:1.4px solid #1e3a5f;padding:6px 2px;">কেরাত</th>
            <th style="border:1.4px solid #1e3a5f;padding:6px 2px;">মুখস্ত</th><th style="border:1.4px solid #1e3a5f;padding:6px 2px;">কেরাত</th>
            <th style="border:1.4px solid #1e3a5f;padding:6px 2px;">মুখস্ত</th><th style="border:1.4px solid #1e3a5f;padding:6px 2px;">কেরাত</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            ${qCellsTop}
            <td style="border:1.4px solid #1e3a5f;padding:9px 6px;text-align:center;font-size:19px;font-weight:900;color:#0a2640;background:#fffbeb;">${escHtml(String(rec.totP))}</td>
          </tr>
          <tr>
            <td colspan="5" style="border:1.4px solid #1e3a5f;padding:9px 10px;background:#faf6ea;font-size:14px;font-weight:800;color:#0a2640;text-align:center;">মুখস্ত মোট: ${escHtml(String(rec.totE))}/50 &nbsp;|&nbsp; কেরাত মোট: ${escHtml(String(rec.totK))}/50</td>
            <td colspan="3" style="border:1.4px solid #1e3a5f;padding:9px 10px;background:#0a2640;color:#fde68a;font-size:14.5px;font-weight:800;text-align:center;">সামগ্রিক অগ্রগতি</td>
            <td colspan="3" style="border:1.4px solid #1e3a5f;padding:9px 10px;background:#f0fdf4;color:#166534;font-size:16px;font-weight:900;text-align:center;">${escHtml(durumBn)}</td>
          </tr>
        </tbody>
      </table>
      ${rec.note ? `<div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:#fffdf4;border:1.4px solid #d9b55c;font-size:13.5px;color:#334155;"><strong>শিক্ষকের মন্তব্য (Açıklama):</strong> ${escHtml(rec.note)}</div>` : ""}
    </div>

    <!-- CLOSING DUA & SIGNATURES -->
    <div style="margin-top:auto;">
      <div style="background:#faf6ea;border:1.6px solid #c7993b;border-radius:12px;padding:13px 20px;text-align:center;font-size:15px;font-weight:700;color:#0a2640;line-height:1.6;margin-bottom:44px;">
        মহান আল্লাহ তা'য়ালা পবিত্র কুরআনুল কারিমকে শিক্ষা করার, মুখস্ত করার এবং উম্মতে মোহাম্মাদকে শিক্ষা দেওয়ার জন্য তৌফিক দান করুন আমিন, আমিন ইয়া রাব্বাল 'আলামিন।
      </div>

      <div style="display:flex;justify-content:space-between;align-items:flex-end;padding:0 26px;">
        <div style="text-align:center;min-width:190px;">
          <div style="border-top:1.8px solid #0a2640;padding-top:6px;font-size:15px;font-weight:800;color:#0a2640;">গ্রুপ শিক্ষক</div>
          <div style="font-size:13px;font-weight:700;color:#475569;">ফারুকিয়া স্মার্ট মাদরাসা</div>
        </div>
        <div style="text-align:center;min-width:190px;">
          <div style="border-top:1.8px solid #0a2640;padding-top:6px;font-size:15px;font-weight:800;color:#0a2640;">প্রধান শিক্ষক</div>
          <div style="font-size:13px;font-weight:700;color:#475569;">ফারুকিয়া স্মার্ট মাদরাসা</div>
        </div>
      </div>
    </div>
  </div>`;
}

function buildSinavWaCaption65(rec) {
  const examDate = ($("sinavExamDateInp65")?.value || "০৯ নভেম্বর ২০২৬").trim();
  const durumBn = mapSinavDurumBn65(rec.durum);
  return [
    `🏅 *ঝিনাইদহ ফারুকিয়া স্মার্ট মাদরাসা*`,
    `📜 *মাসিক মূল্যায়ন প্রতিবেদন (${examDate})*`,
    ``,
    `👤 *শিক্ষার্থী:* ${rec.name}`,
    `👨‍🏫 *শ্রেণি শিক্ষক:* ${rec.hoca || "—"}`,
    `📖 *পারা / তুর:* পারা ${rec.cuz} • তুর ${rec.tur}`,
    `📊 *ফলাফল:* মুখস্ত ${rec.totE}/50 • কেরাত ${rec.totK}/50 • *মোট ${rec.totP}/100*`,
    `⭐ *সামগ্রিক অগ্রগতি:* ${durumBn}`,
    rec.note ? `📝 *মন্তব্য:* ${rec.note}` : "",
    ``,
    `🤲 _মহান আল্লাহ তা'য়ালা পবিত্র কুরআনুল কারিম মুখস্ত করার তৌফিক দান করুন, আমিন।_`
  ].filter(Boolean).join("\n");
}

function getFilteredSinavRecords65() {
  const gf = $("sinavGrpFilterSel65")?.value || "ALL";
  const q = normName($("sinavSearchInp65")?.value || "");
  return sinavRecords65.filter(r => {
    if (gf !== "ALL" && r.hoca !== gf) return false;
    if (q && !normName(r.name).includes(q) && !normName(r.hoca).includes(q)) return false;
    return true;
  });
}

function renderSinavList65() {
  const box = $("sinavStudentsList65");
  if (!box) return;
  const list = getFilteredSinavRecords65();
  if ($("sinavDownloadAllPdfBtn65")) $("sinavDownloadAllPdfBtn65").disabled = !list.length;
  if (!list.length) {
    box.innerHTML = `<div class="privacy-mini-note" style="text-align:center;padding:18px;">Listelenecek sınav kaydı yok. Excel yükleyin veya manuel ekleyin.</div>`;
    return;
  }
  box.innerHTML = list.map(r => `
    <div class="sinav65-card">
      <div class="sinav65-card-top">
        <div>
          <div class="sinav65-st-name">${escHtml(r.sn)}. ${escHtml(r.name)}</div>
          <div class="sinav65-st-meta">👨‍🏫 ${escHtml(r.hoca || "—")} • Cüz ${escHtml(r.cuz)} / Tur ${escHtml(r.tur)} • ${escHtml(r.durum || mapSinavDurumBn65(r.durum))}</div>
        </div>
        <span class="sinav65-score-badge">${escHtml(String(r.totP))}/100</span>
      </div>
      <div class="sinav65-q-strip">
        ${r.qs.map((q, qi) => `<div class="sinav65-q-cell"><small>S-${qi + 1}</small>${q.e === "" ? "-" : q.e}/${q.k === "" ? "-" : q.k}</div>`).join("")}
      </div>
      ${r.note ? `<div class="privacy-mini-note" style="margin-bottom:7px;">📝 ${escHtml(r.note)}</div>` : ""}
      <div class="sinav65-actions">
        <button type="button" class="st-btn" data-sinav-edit="${escHtml(r.uid)}">✏️ Düzenle</button>
        <button type="button" class="btn btn-wa btn-sm" data-sinav-share="${escHtml(r.uid)}">🖼️ Önizle / WA / PDF</button>
      </div>
    </div>
  `).join("");
}

async function openSinavSinglePreview65(rec) {
  showToast("⏳ Sertifika hazırlanıyor...");
  try {
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const sfLogo = await loadSmartFoundationLogoDataUrl65();
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    let imgData = "", pngBlob = null;
    try {
      host.innerHTML = buildSinavCertHtml65(rec, sfLogo);
      const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.2, useCORS: true, backgroundColor: "#fffdf8", width: 794, height: 1123 });
      imgData = canvas.toDataURL("image/jpeg", 0.95);
      pngBlob = await canvasToPngBlob(canvas);
      pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
    } finally { host.remove(); }

    const safeNm = rec.name.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]+/g, "_").slice(0, 32) || "Talebe";
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `Sinav_Belgesi_${safeNm}.pdf`;
    _lastGeneratedImageBlobs = pngBlob ? [pngBlob] : [];
    _lastGeneratedImageBaseName = `Sinav_Belgesi_${safeNm}`;

    if ($("weeklyPdfModalTitle")) $("weeklyPdfModalTitle").textContent = `🏅 ${rec.name} • Sınav Sertifikası`;
    if ($("weeklyPdfPreviewWrap")) $("weeklyPdfPreviewWrap").innerHTML = `<img src="${imgData}" alt="Sınav Belgesi" class="pdf-preview-img" />`;
    if ($("weeklyWaCaptionInput")) $("weeklyWaCaptionInput").value = buildSinavWaCaption65(rec);
    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("⚠️ Sertifika oluşturulamadı: " + (err.message || err));
  }
}

async function downloadAllSinavCertPdf65() {
  const list = getFilteredSinavRecords65();
  if (!list.length) return;
  const btn = $("sinavDownloadAllPdfBtn65");
  if (btn) { btn.disabled = true; btn.textContent = `⏳ 0/${list.length} Hazırlanıyor...`; }
  try {
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const sfLogo = await loadSmartFoundationLogoDataUrl65();
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    try {
      for (let i = 0; i < list.length; i++) {
        if (btn) btn.textContent = `⏳ ${i + 1}/${list.length} Sertifika...`;
        host.innerHTML = buildSinavCertHtml65(list[i], sfLogo);
        const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.0, useCORS: true, backgroundColor: "#fffdf8", width: 794, height: 1123 });
        const imgData = canvas.toDataURL("image/jpeg", 0.93);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }
    } finally { host.remove(); }

    const blob = pdf.output("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Jhenaidah_Farukiye_Aylik_Sinav_Sertifikalari_${getTodayISO()}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`✅ ${list.length} talebenin sertifika PDF'i indirildi!`);
  } catch (err) {
    showToast("⚠️ Toplu PDF hatası: " + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "🖨️ Tümünü Sertifika PDF İndir"; }
  }
}

if ($("menuDaimiSinavBtn")) {
  $("menuDaimiSinavBtn").addEventListener("click", () => {
    navigateTo($("pageSinavBelgesi65"));
    renderSinavList65();
  });
}
if ($("backFromSinavBelgesiBtn65")) {
  $("backFromSinavBelgesiBtn65").addEventListener("click", () => navigateTo(pageHome));
}
if ($("sinavExcelFileInp65")) {
  $("sinavExcelFileInp65").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      let matrix = [];
      if (/\.csv$/i.test(file.name)) {
        const text = await file.text();
        matrix = text.split(/\r?\n/).map(l => l.split(l.includes(";") && !l.includes(",") ? ";" : ",").map(c => c.replace(/^"|"$/g, "").trim()));
      } else {
        await ensureXlsxLibLoaded();
        const wb = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
        matrix = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
      }
      sinavRecords65 = parseSinavExcelMatrix65(matrix);
      const hocas = Array.from(new Set(sinavRecords65.map(r => r.hoca).filter(Boolean)));
      if ($("sinavGrpFilterSel65")) {
        $("sinavGrpFilterSel65").innerHTML = `<option value="ALL">Tüm Gruplar (${sinavRecords65.length})</option>` + hocas.map(h => `<option value="${escHtml(h)}">${escHtml(h)}</option>`).join("");
      }
      if ($("sinavStatusNote65")) $("sinavStatusNote65").textContent = `✅ ${sinavRecords65.length} talebe kaydı yüklendi (${file.name}).`;
      renderSinavList65();
      showToast(`✅ ${sinavRecords65.length} sınav kaydı okundu!`);
    } catch (err) {
      showToast("⚠️ Excel okunamadı: " + (err.message || err));
    } finally { e.target.value = ""; }
  });
}
if ($("sinavAddManualBtn65")) {
  $("sinavAddManualBtn65").addEventListener("click", () => {
    const nm = prompt("Talebe Adı Soyadı:", "");
    if (!nm || !nm.trim()) return;
    const hc = prompt("Grup Hocası:", "") || "";
    const cz = prompt("Son Verdiği Cüz / Tur (Örn: 12 / 10):", "12 / 10") || "";
    const cp = cz.split("/").map(x => x.trim());
    const sc = prompt("5 Soru Ezber+Kıraat puanları (10 sayı, virgülle: Örn 8,8,8,8,8,8,8,8,8,8):", "8,8,8,8,8,8,8,8,8,8") || "";
    const nums = sc.split(",").map(x => Number(x.trim()) || 0);
    const qs = [0, 1, 2, 3, 4].map(i => ({ e: nums[i * 2] ?? 8, k: nums[i * 2 + 1] ?? 8 }));
    const totE = qs.reduce((a, q) => a + q.e, 0), totK = qs.reduce((a, q) => a + q.k, 0);
    const note = prompt("Açıklama / Not (İsteğe bağlı):", "") || "";
    sinavRecords65.unshift({
      uid: "sv_m_" + Date.now(), sn: String(sinavRecords65.length + 1),
      name: nm.trim(), hoca: hc.trim(), startDate: "—", duration: "—", prevResult: "—", katilma: "KATILDI",
      cuz: cp[0] || "—", tur: cp[1] || "—", yeni: "—", eski: "—",
      qs, totE, totK, totP: totE + totK, durum: (totE + totK >= 80 ? "İyi" : "Zayıf"), note: note.trim(), idNo: "", waPhone: ""
    });
    renderSinavList65();
    showToast("✅ Talebe eklendi!");
  });
}
if ($("sinavGrpFilterSel65")) $("sinavGrpFilterSel65").addEventListener("change", renderSinavList65);
if ($("sinavSearchInp65")) $("sinavSearchInp65").addEventListener("input", renderSinavList65);
if ($("sinavDownloadAllPdfBtn65")) $("sinavDownloadAllPdfBtn65").addEventListener("click", downloadAllSinavCertPdf65);
if ($("sinavStudentsList65")) {
  $("sinavStudentsList65").addEventListener("click", (e) => {
    const shareBtn = e.target.closest("[data-sinav-share]");
    if (shareBtn) {
      const rec = sinavRecords65.find(x => x.uid === shareBtn.getAttribute("data-sinav-share"));
      if (rec) void openSinavSinglePreview65(rec);
      return;
    }
    const editBtn = e.target.closest("[data-sinav-edit]");
    if (editBtn) {
      const rec = sinavRecords65.find(x => x.uid === editBtn.getAttribute("data-sinav-edit"));
      if (!rec) return;
      const newName = prompt("Talebe Adı Soyadı:", rec.name);
      if (newName === null) return;
      rec.name = newName.trim() || rec.name;
      const newHoca = prompt("Grup Hocası:", rec.hoca);
      if (newHoca !== null) rec.hoca = newHoca.trim();
      const newNote = prompt("Açıklama / Not:", rec.note);
      if (newNote !== null) rec.note = newNote.trim();
      renderSinavList65();
      showToast("✅ Güncellendi");
    }
  });
}


// ============================================================================
// PART C: DAİMİ İŞLEMLERİ -> 📜 DÖNEM KARNESİ (GRUP BAZLI + KATEGORİ OTOMATİK KAYIT + PDF KİLİDİ)
// ============================================================================
const KARNE_OPT_DAIMI_65 = ["علي الأعلى", "علي", "جيد", "ضعيف"]; // Synced with Word: uses علي!
const KARNE_OPT_KANAAT_65 = ["খুব ভালো", "ভালো", "মাঝামাঝি", "দুর্বল"];
const KARNE_OPT_SURAH_65 = ["✅ভালো", "🟡আংশিক", "❌দুর্বল"];

const KARNE_CATS_HAF_65 = [
  { key: "qiraat",    col: 9,  label: "1. Kıraat",       group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "fikah",     col: 10, label: "2. Fıkıh",        group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "rika",      col: 11, label: "3. Rika Yazı",    group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "turkce",    col: 12, label: "4. Türkçe",       group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "temsil",    col: 42, label: "5. Temsil",       group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "takva",     col: 43, label: "6. Takva",        group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "itaat",     col: 44, label: "7. İtaat",        group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "temizlik",  col: 45, label: "8. Temizlik",     group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "kardeslik", col: 46, label: "9. Kardeşlik",    group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "gayret",    col: 47, label: "10. Gayret",      group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "hizmet",    col: 48, label: "11. Hizmet",      group: "Kanaat", opts: KARNE_OPT_KANAAT_65 }
];

const KARNE_CATS_HZ_65 = [
  { key: "qiraat",    col: 9,  label: "1. Kıraat",       group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "fikah",     col: 10, label: "2. Fıkıh",        group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "rika",      col: 11, label: "3. Rika Yazı",    group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "turkce",    col: 12, label: "4. Türkçe",       group: "Daimi",  opts: KARNE_OPT_DAIMI_65 },
  { key: "tahkik",    col: 32, label: "5. Tahkik",       group: "Ezber",  opts: KARNE_OPT_KANAAT_65 },
  { key: "cuz30",     col: 33, label: "6. 30. Cüz",      group: "Ezber",  opts: KARNE_OPT_SURAH_65 },
  { key: "yasin",     col: 34, label: "7. Yasin",        group: "Ezber",  opts: KARNE_OPT_SURAH_65 },
  { key: "mulk",      col: 35, label: "8. Mülk",         group: "Ezber",  opts: KARNE_OPT_SURAH_65 },
  { key: "rahman",    col: 36, label: "9. Rahman-Vakıa", group: "Ezber",  opts: KARNE_OPT_SURAH_65 },
  { key: "fatir",     col: 37, label: "10. Fatır",       group: "Ezber",  opts: KARNE_OPT_SURAH_65 },
  { key: "secde",     col: 38, label: "11. Secde",       group: "Ezber",  opts: KARNE_OPT_SURAH_65 },
  { key: "temsil",    col: 40, label: "12. Temsil",      group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "takva",     col: 41, label: "13. Takva",       group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "itaat",     col: 42, label: "14. İtaat",       group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "temizlik",  col: 43, label: "15. Temizlik",    group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "kardeslik", col: 44, label: "16. Kardeşlik",   group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "gayret",    col: 45, label: "17. Gayret",      group: "Kanaat", opts: KARNE_OPT_KANAAT_65 },
  { key: "hizmet",    col: 46, label: "18. Hizmet",      group: "Kanaat", opts: KARNE_OPT_KANAAT_65 }
];

const KARNE_SCHOOL_MAP_HAF_65 = [
  { col: 15, bn: "কুরআন" },
  { col: 17, bn: "আকাইদ ও ফিকহ" },
  { col: 18, bn: "আরবি ১ম পত্র" },
  { col: 19, bn: "আরবি ২য় পত্র" },
  { col: 16, bn: "হাদিস" },
  { col: 20, bn: "বাংলা ১ম পত্র" },
  { col: 21, bn: "বাংলা ২য় পত্র" },
  { col: 22, bn: "ইংরেজি ১ম পত্র" },
  { col: 23, bn: "ইংরেজি ২য় পত্র" },
  { col: 24, bn: "গণিত" },
  { col: 27, bn: "বাংলাদেশ ও বিশ্ব পরিচয়/ বালাগাত" },
  { col: 26, bn: "বিজ্ঞান" },
  { col: 28, bn: "ইতিহাস" },
  { col: 25, bn: "তথ্য ও যোগাযোগ প্রযুক্তি" },
  { col: 29, bn: "কৃষিশিক্ষা" },
  { col: 30, bn: "পৌরনীতি ১ম ও ২য় পত্র" }
];

const KARNE_SCHOOL_MAP_HZ_65 = [
  { col: 15, bn: "কুরআন" },
  { col: 16, bn: "আকাইদ ও ফিকহ" },
  { col: 17, bn: "আরবি ১ম পত্র" },
  { col: 18, bn: "আরবি ২য় পত্র" },
  { col: 19, bn: "হাদিস" },
  { col: 20, bn: "বাংলা ১ম পত্র" },
  { col: 21, bn: "বাংলা ২য় পত্র" },
  { col: 22, bn: "ইংরেজি ১ম পত্র" },
  { col: 23, bn: "ইংরেজি ২য় পত্র" },
  { col: 24, bn: "গণিত" },
  { col: 25, bn: "বাংলাদেশ ও বিশ্ব পরিচয়" },
  { col: 26, bn: "বিজ্ঞান" },
  { col: 27, bn: "ইসলামের ইতিহাস" },
  { col: 28, bn: "তথ্য ও যোগাযোগ প্রযুক্তি" }
];

const karneState65 = {
  source: "none", // "sheets" | "excel"
  students: [],   // normalized student rows across HAFIZLIK, HAFIZLIK B, YENI HAZIRLIK
  activeGroupKey: "",
  activeCatIdx: 0,
  pendingWrites: new Map(), // key: "sheet|row|col" -> { sheet, row, col, value }
  writeTimer: null,
  autoAdvanceTimer: null
};

function cleanKarneVal65(v) {
  if (v === null || v === undefined) return "";
  const s = String(v).trim();
  if (/^#(NAME|REF|VALUE|N\/A|DIV\/0|ERROR)[?!]?$/i.test(s)) return "";
  return s;
}

function normDaimiWord65(v) {
  const s = cleanKarneVal65(v);
  if (s === "أعلى") return "علي";
  return s;
}

function getKarneCatsForSheet65(sheet) {
  return sheet === "YENI HAZIRLIK" ? KARNE_CATS_HZ_65 : KARNE_CATS_HAF_65;
}

function parseKarneRow65(sheet, rowNum, cells, rawStart = "") {
  const get = (c1) => cleanKarneVal65(cells[c1 - 1]);
  const isHz = sheet === "YENI HAZIRLIK";
  const isHafB = sheet === "HAFIZLIK B";
  const cfg = getKarneCfg65();

  const rec = {
    uid: `${sheet}__${rowNum}`,
    sheet, rowNum, isHz, isHafB,
    kurs: get(2) || cfg.inst,
    seviye: isHz ? "HAZIRLIK" : (isHafB ? "HAFIZLIK B" : (get(3) || "HAFIZLIK")),
    hoca: get(4) || "Grup Hocası",
    name: get(5),
    glodemyNo: get(6).replace(/\.0$/, ""),
    startDate: isHafB ? "" : (rawStart || get(7)),
    duration: isHafB ? "" : get(8),
    qiraat: normDaimiWord65(get(9)),
    fikah: normDaimiWord65(get(10)),
    rika: normDaimiWord65(get(11)),
    turkce: normDaimiWord65(get(12)),
    okulSinif: get(14),
    schoolScores: {},
    schoolMaxMark: Number(get(isHz ? 30 : 32)) || 0,
    // Hifz (HAFIZLIK / HAFIZLIK B)
    tur: isHz ? "" : get(36).replace(/\.0$/, ""),
    cuz: isHz ? "" : get(37).replace(/\.0$/, ""),
    vermesiGereken: isHz ? "" : get(38).replace(/\.0$/, ""),
    verdigi: isHz ? "" : get(39).replace(/\.0$/, ""),
    vermedigi: isHz ? "" : get(40).replace(/\.0$/, ""),
    // Ezber (YENI HAZIRLIK)
    tahkik: isHz ? get(32) : "",
    cuz30: isHz ? get(33) : "",
    yasin: isHz ? get(34) : "",
    mulk: isHz ? get(35) : "",
    rahman: isHz ? get(36) : "",
    fatir: isHz ? get(37) : "",
    secde: isHz ? get(38) : "",
    // Kanaat 7
    temsil: get(isHz ? 40 : 42),
    takva: get(isHz ? 41 : 43),
    itaat: get(isHz ? 42 : 44),
    temizlik: get(isHz ? 43 : 45),
    kardeslik: get(isHz ? 44 : 46),
    gayret: get(isHz ? 45 : 47),
    hizmet: get(isHz ? 46 : 48)
  };

  const sMap = isHz ? KARNE_SCHOOL_MAP_HZ_65 : KARNE_SCHOOL_MAP_HAF_65;
  sMap.forEach(item => {
    rec.schoolScores[item.col] = get(item.col);
  });
  return rec;
}

function loadKarneFromSheetsPayload65(payload) {
  const list = [];
  ["HAFIZLIK", "HAFIZLIK B", "YENI HAZIRLIK"].forEach(sh => {
    const shObj = payload.sheets && payload.sheets[sh];
    if (!shObj || !Array.isArray(shObj.rows)) return;
    shObj.rows.forEach(r => {
      if (!r || !Array.isArray(r.cells)) return;
      const rec = parseKarneRow65(sh, r.rowNum, r.cells, r.rawStart || "");
      if (rec.name) list.push(rec);
    });
  });
  karneState65.students = list;
  karneState65.source = "sheets";
  if ($("karneSyncSourceBadge65")) $("karneSyncSourceBadge65").textContent = `☁️ Google Sheets (${list.length} Talebe)`;
  if ($("karneExportXlsxBtn65")) $("karneExportXlsxBtn65").classList.remove("hidden");
  renderKarneGroupsScreen65();
}

function loadKarneFromWorkbook65(wb) {
  const list = [];
  ["HAFIZLIK", "HAFIZLIK B", "YENI HAZIRLIK"].forEach(sh => {
    if (!wb.Sheets[sh]) return;
    const matrix = window.XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "", raw: false });
    if (!matrix || matrix.length < 3) return;
    // Detect whether header row is row 0 or row 1
    let hdrIdx = 1;
    if ((matrix[0] || []).some(v => String(v || "").toUpperCase().includes("TALEBE İSMİ"))) hdrIdx = 0;
    for (let r = hdrIdx + 1; r < matrix.length; r++) {
      const cells = matrix[r] || [];
      const name = cleanKarneVal65(cells[4]);
      if (!name) continue;
      const kurs = cleanKarneVal65(cells[1]).toUpperCase();
      const hoca = cleanKarneVal65(cells[3]).toUpperCase();
      const isDummy = (r === hdrIdx + 1) && (kurs.includes("RAMGANJ") || (name.toUpperCase().includes("MUSTAFA REAZ") && hoca.includes("MUSTAFA REAZ")));
      if (isDummy) continue;
      list.push(parseKarneRow65(sh, r + 1, cells));
    }
  });
  karneState65.students = list;
  karneState65.source = "excel";
  if ($("karneSyncSourceBadge65")) $("karneSyncSourceBadge65").textContent = `📂 Excel (${list.length} Talebe)`;
  if ($("karneExportXlsxBtn65")) $("karneExportXlsxBtn65").classList.remove("hidden");
  renderKarneGroupsScreen65();
}

// Compute all derived grades cleanly (respects 0 = valid/exempt -> displays '-', fixes علي/أعلى & SUM O..AD!)
function computeKarneDerived65(rec) {
  const daimiVals = [rec.qiraat, rec.fikah, rec.rika, rec.turkce].map(normDaimiWord65).filter(Boolean);
  let daimiAvg = "";
  if (daimiVals.length === 4) {
    const cTop = daimiVals.filter(x => x === "علي الأعلى").length;
    const cAli = daimiVals.filter(x => x === "علي").length;
    const cJyd = daimiVals.filter(x => x === "جيد").length;
    const cZaf = daimiVals.filter(x => x === "ضعيف").length;
    if (cTop === 4 || (cTop === 3 && cAli === 1)) daimiAvg = "علي الأعلى";
    else if (cZaf >= 2) daimiAvg = "ضعيف";
    else if (cJyd >= 2) daimiAvg = "جيد";
    else if (cTop + cAli >= 3) daimiAvg = "علي";
    else daimiAvg = "جيد";
  }

  let hifzResult = "";
  if (rec.isHz) {
    const surahs = [rec.cuz30, rec.yasin, rec.mulk, rec.rahman, rec.fatir, rec.secde];
    if (surahs.some(Boolean)) {
      const s = surahs.reduce((acc, v) => acc + (v.includes("ভালো") ? 2 : (v.includes("আংশিক") ? 1 : 0)), 0);
      hifzResult = s >= 11 ? "খুব ভালো" : (s >= 8 ? "ভালো" : (s >= 5 ? "মাঝামাঝি" : "দুর্বল"));
    }
  } else {
    const req = Number(rec.vermesiGereken) || 0;
    const ver = Number(rec.verdigi) || 0;
    if (req > 0) {
      const ratio = ver / req;
      hifzResult = ratio >= 0.95 ? "খুব ভালো" : (ratio >= 0.85 ? "ভালো" : (ratio >= 0.75 ? "মাঝামাঝি" : "দুর্বল"));
    }
  }

  const kanVals = [rec.temsil, rec.takva, rec.itaat, rec.temizlik, rec.kardeslik, rec.gayret, rec.hizmet].filter(Boolean);
  let kanaatTot = "";
  if (kanVals.length === 7) {
    const cZ = kanVals.filter(x => x === "দুর্বল").length;
    const cM = kanVals.filter(x => x === "মাঝামাঝি").length;
    const cKV = kanVals.filter(x => x === "খুব ভালো").length;
    const cV = kanVals.filter(x => x === "ভালো").length;
    if (cZ >= 2) kanaatTot = "দুর্বল";
    else if (cM >= 3) kanaatTot = "মাঝামাঝি";
    else if (cKV === 7 || (cKV === 6 && cV === 1)) kanaatTot = "খুব ভালো";
    else if (cKV + cV >= 4) kanaatTot = "ভালো";
    else kanaatTot = "মাঝামাঝি";
  }

  // School scores evaluation (0 counts as FILLED/VALID, rendered as '-' on PDF!)
  const sMap = rec.isHz ? KARNE_SCHOOL_MAP_HZ_65 : KARNE_SCHOOL_MAP_HAF_65;
  let filledSchoolCells = 0;
  let positiveSchoolSum = 0;
  let positiveSubjectCount = 0;
  const displaySubjects = sMap.map(item => {
    const raw = cleanKarneVal65(rec.schoolScores[item.col]);
    if (raw !== "") filledSchoolCells++;
    const num = Number(raw);
    const isZero = raw === "0" || raw === "0.0" || (!isNaN(num) && num === 0 && raw !== "");
    if (raw !== "" && raw !== "-" && !isZero && !isNaN(num) && num > 0) {
      positiveSchoolSum += num;
      positiveSubjectCount++;
      return { bn: item.bn, disp: String(Math.round(num * 10) / 10) };
    }
    return { bn: item.bn, disp: "-" };
  });

  const schoolHasAnyEntry = filledSchoolCells > 0;
  const schoolExempt = schoolHasAnyEntry && positiveSubjectCount === 0; // All entered as 0 or '-'
  let schoolPassFail = "-";
  if (!schoolExempt && positiveSubjectCount > 0) {
    const denom = rec.schoolMaxMark > 0 ? rec.schoolMaxMark : (positiveSubjectCount * 100);
    schoolPassFail = (positiveSchoolSum / denom >= 0.33) ? "PASS" : "FAIL";
  }

  // Overall Result + Automatic Bengali Teacher Comment
  const scoreMapAr = { "علي الأعلى": 4, "علي": 3, "أعلى": 3, "جيد": 2, "ضعيف": 1 };
  const scoreMapBn = { "খুব ভালো": 4, "ভালো": 3, "মাঝামাঝি": 2, "দুর্বল": 1 };
  const aS = scoreMapAr[daimiAvg] || 2;
  const hS = scoreMapBn[hifzResult] || 2;
  const tS = scoreMapBn[kanaatTot] || 2;
  const sS = schoolPassFail === "PASS" ? 3 : (schoolPassFail === "FAIL" ? 1 : 0);
  const w = sS > 0 ? (aS * 0.25 + hS * 0.40 + sS * 0.15 + tS * 0.20) : ((aS * 0.25 + hS * 0.40 + tS * 0.20) / 0.85);

  let overallGrade = "";
  let commentBn = "";
  if (rec.isHz) {
    if (w >= 3.5) {
      overallGrade = "খুব ভালো";
      commentBn = "আপনার ফলাফল অত্যন্ত প্রশংসনীয়। এই সাফল্যের ধারা অব্যাহত রাখতে নিয়মিত অধ্যবসায় ও আত্মবিশ্বাসের সঙ্গে এগিয়ে যাওয়ার আহ্বান জানাচ্ছি।";
    } else if (w >= 2.6) {
      overallGrade = "ভালো";
      commentBn = "আপনার ফলাফল সন্তোষজনক ও প্রশংসনীয়। আরও ভালো ফলাফল অর্জনের জন্য নিয়মিত মনোযোগ ও প্রচেষ্টা অব্যাহত রাখার আহ্বান জানাচ্ছি।";
    } else if (w >= 1.8) {
      overallGrade = "মাঝামাঝি";
      commentBn = "আপনার ফলাফল মোটামুটি সন্তোষজনক। আরও ভালো করার যথেষ্ট সুযোগ রয়েছে। তাই মনোযোগ, অধ্যবসায় ও নিয়মিত অনুশীলন বাড়ানোর আহ্বান জানাচ্ছি।";
    } else {
      overallGrade = "দুর্বল";
      commentBn = "আপনি আরও ভালো করতে সক্ষম। কাঙ্ক্ষিত সাফল্যের জন্য মনোযোগ, অধ্যবসায় ও নিয়মিত অনুশীলন আরও বাড়ানো প্রয়োজন। আত্মবিশ্বাসের সঙ্গে এগিয়ে যান।";
    }
  } else {
    if (w >= 3.5) {
      overallGrade = "علي الأعلى";
      commentBn = "আপনার ফলাফল অত্যন্ত প্রশংসনীয়। এই সাফল্যের ধারা অব্যাহত রাখতে নিয়মিত অধ্যবসায় ও আত্মবিশ্বাসের সঙ্গে এগিয়ে যাওয়ার আহ্বান জানাচ্ছি।";
    } else if (w >= 2.6) {
      overallGrade = "علي";
      commentBn = "আপনার ফলাফল প্রশংসনীয়। আরও ভালো ফলাফল অর্জনের জন্য নিয়মিত মনোযোগ, অধ্যবসায় ও প্রচেষ্টা অব্যাহত রাখার আহ্বান জানাচ্ছি।";
    } else if (w >= 1.8) {
      overallGrade = "جيد";
      commentBn = "আপনার ফলাফল মোটামুটি সন্তোষজনক। আরও উন্নতির যথেষ্ট সুযোগ রয়েছে। তাই মনোযোগ, অধ্যবসায় ও নিয়মিত অনুশীলন বাড়ানোর আহ্বান জানাচ্ছি।";
    } else {
      overallGrade = "ضعيف";
      commentBn = "আপনি আরও ভালো করতে সক্ষম। কাঙ্ক্ষিত সাফল্যের জন্য মনোযোগ, অধ্যবসায় ও নিয়মিত অনুশীলন আরও বাড়ানো প্রয়োজন। আত্মবিশ্বাসের সঙ্গে এগিয়ে যান।";
    }
  }

  return {
    daimiAvg, hifzResult, kanaatTot,
    displaySubjects, schoolHasAnyEntry, schoolExempt,
    schoolTotalDisp: schoolExempt || positiveSubjectCount === 0 ? "-" : String(Math.round(positiveSchoolSum)),
    schoolPassFail, overallGrade, commentBn
  };
}

function evaluateKarneStudent65(rec) {
  const cats = getKarneCatsForSheet65(rec.sheet);
  const missing = [];
  let filled = 0;
  let total = cats.length + 1; // +1 for School grades presence check

  cats.forEach(c => {
    if (cleanKarneVal65(rec[c.key])) filled++;
    else missing.push(c.label.replace(/^\d+\.\s*/, ""));
  });

  if (!rec.isHz) {
    total += 3; // tur, verdigi, vermedigi (startDate NOT required for HAFIZLIK B!)
    if (cleanKarneVal65(rec.tur)) filled++; else missing.push("Tur");
    if (cleanKarneVal65(rec.verdigi)) filled++; else missing.push("Verdiği Ders");
    if (cleanKarneVal65(rec.vermedigi)) filled++; else missing.push("Vermediği Ders");
  }

  const drv = computeKarneDerived65(rec);
  if (drv.schoolHasAnyEntry) filled++;
  else missing.push("Okul Notları (Sheet)");

  return { filled, total, missing, isComplete: missing.length === 0, schoolOk: drv.schoolHasAnyEntry };
}

function getKarneGroupsSummary65() {
  const map = new Map();
  karneState65.students.forEach(st => {
    const gKey = `${st.sheet}||${st.hoca}`;
    if (!map.has(gKey)) {
      map.set(gKey, { key: gKey, sheet: st.sheet, hoca: st.hoca, students: [] });
    }
    map.get(gKey).students.push(st);
  });

  const out = [];
  map.forEach(g => {
    let sumFilled = 0, sumTotal = 0, missDaimi = 0, missKanaat = 0, missHifz = 0, missOkul = 0;
    const missingDetails = [];
    g.students.forEach(st => {
      const ev = evaluateKarneStudent65(st);
      sumFilled += ev.filled;
      sumTotal += ev.total;
      if (!ev.isComplete) {
        missingDetails.push({ name: st.name, missing: ev.missing });
        if (ev.missing.some(m => ["Kıraat", "Fıkıh", "Rika Yazı", "Türkçe"].includes(m))) missDaimi++;
        if (ev.missing.some(m => ["Temsil", "Takva", "İtaat", "Temizlik", "Kardeşlik", "Gayret", "Hizmet"].includes(m))) missKanaat++;
        if (ev.missing.some(m => ["Tur", "Verdiği Ders", "Vermediği Ders", "Tahkik", "30. Cüz", "Yasin", "Mülk", "Rahman-Vakıa", "Fatır", "Secde"].includes(m))) missHifz++;
        if (!ev.schoolOk) missOkul++;
      }
    });
    const pct = sumTotal > 0 ? Math.round((sumFilled / sumTotal) * 100) : 0;
    out.push({
      ...g, pct, isComplete: missingDetails.length === 0 && g.students.length > 0,
      completeCount: g.students.length - missingDetails.length,
      missDaimi, missKanaat, missHifz, missOkul, missingDetails
    });
  });
  return out;
}

function renderKarneGroupsScreen65() {
  const grid = $("karneGroupsGrid65");
  if (!grid) return;
  const groupsList = getKarneGroupsSummary65();
  if (!groupsList.length) {
    grid.innerHTML = `<div class="privacy-mini-note" style="text-align:center;padding:20px;">📜 Google Sheet'ten çekin veya <strong>Karne Excel (.xlsx)</strong> dosyasını yükleyin.</div>`;
    return;
  }

  grid.innerHTML = groupsList.map(g => {
    const missParts = [];
    if (g.missDaimi) missParts.push(`Daimi: ${g.missDaimi}`);
    if (g.missHifz) missParts.push(`Hıfz/Ezber: ${g.missHifz}`);
    if (g.missKanaat) missParts.push(`Kanaat: ${g.missKanaat}`);
    if (g.missOkul) missParts.push(`Okul (Sheet): ${g.missOkul}`);
    const missTxt = g.isComplete
      ? `✅ Tüm notlar eksiksiz (${g.students.length}/${g.students.length} talebe) — PDF yazdırmaya hazır!`
      : `⚠️ Eksik var (${g.completeCount}/${g.students.length} hazır): ${missParts.join(" • ")}`;

    return `<div class="karne65-grp-card ${g.isComplete ? "is-ready" : ""}">
      <div class="karne65-grp-head">
        <div>
          <div class="karne65-grp-name">👨‍🏫 ${escHtml(g.hoca)}</div>
          <div style="font-size:0.74rem;font-weight:700;color:#64748b;margin-top:2px;">${g.students.length} Talebe</div>
        </div>
        <span class="karne65-grp-pill ${g.sheet === "YENI HAZIRLIK" ? "is-hz" : ""}">${escHtml(g.sheet)}</span>
      </div>
      <div class="karne65-prog-row">
        <div class="karne65-prog-track"><div class="karne65-prog-fill" style="width:${g.pct}%;"></div></div>
        <span class="karne65-prog-pct">%${g.pct}</span>
      </div>
      <div class="karne65-miss-note ${g.isComplete ? "is-ok" : ""}">${escHtml(missTxt)}</div>
      <div class="karne65-grp-actions">
        <button type="button" class="st-btn" data-karne-open-grp="${escHtml(g.key)}">✏️ Notları Doldur</button>
        <button type="button" class="btn btn-primary btn-sm ${g.isComplete ? "" : "karne65-pdf-locked"}" data-karne-print-grp="${escHtml(g.key)}">${g.isComplete ? "🖨️ Karne PDF İndir" : "🔒 PDF Kilitli"}</button>
      </div>
    </div>`;
  }).join("");
}

function getActiveKarneGroupObj65() {
  return getKarneGroupsSummary65().find(g => g.key === karneState65.activeGroupKey) || null;
}

function openKarneGroupFillScreen65(groupKey) {
  karneState65.activeGroupKey = groupKey;
  const g = getActiveKarneGroupObj65();
  if (!g) return;
  // Jump automatically to first incomplete category (or 0 if all done)
  const cats = getKarneCatsForSheet65(g.sheet);
  let firstIncomplete = cats.findIndex(c => g.students.some(st => !cleanKarneVal65(st[c.key])));
  if (firstIncomplete < 0) firstIncomplete = 0;
  karneState65.activeCatIdx = firstIncomplete;

  if ($("karneStepGroups65")) $("karneStepGroups65").classList.add("hidden");
  if ($("karneStepFill65")) $("karneStepFill65").classList.remove("hidden");

  // Default Hifz sync month inputs (last 3 months up to current month)
  const curYm = getTodayISO().slice(0, 7);
  if ($("karneHifzEndMo65") && !$("karneHifzEndMo65").value) $("karneHifzEndMo65").value = curYm;
  if ($("karneHifzStartMo65") && !$("karneHifzStartMo65").value) $("karneHifzStartMo65").value = shiftYearMonth64(curYm, -2);

  renderKarneCategoryView65();
}

function renderKarneCategoryView65() {
  const g = getActiveKarneGroupObj65();
  if (!g) return;
  const cats = getKarneCatsForSheet65(g.sheet);
  const cat = cats[karneState65.activeCatIdx] || cats[0];

  if ($("karneActiveGrpTitle65")) $("karneActiveGrpTitle65").textContent = g.hoca;
  if ($("karneActiveGrpSub65")) $("karneActiveGrpSub65").textContent = `${g.sheet} • ${g.students.length} Talebe • %${g.pct}`;
  if ($("karneHifzSyncBar65")) $("karneHifzSyncBar65").classList.toggle("hidden", g.sheet === "YENI HAZIRLIK");

  // Render Category Stepper Pills
  const stepper = $("karneCatStepper65");
  if (stepper) {
    stepper.innerHTML = cats.map((c, idx) => {
      const doneCnt = g.students.filter(st => Boolean(cleanKarneVal65(st[c.key]))).length;
      const isDone = doneCnt === g.students.length && g.students.length > 0;
      return `<button type="button" class="karne65-cat-pill ${isDone ? "is-done" : ""} ${idx === karneState65.activeCatIdx ? "is-active" : ""}" data-karne-cat="${idx}">${isDone ? "✓ " : ""}${escHtml(c.label)} (${doneCnt}/${g.students.length})</button>`;
    }).join("");
    const activePill = stepper.querySelector(".karne65-cat-pill.is-active");
    if (activePill && activePill.scrollIntoView) {
      activePill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  const curDone = g.students.filter(st => Boolean(cleanKarneVal65(st[cat.key]))).length;
  if ($("karneCurCatTitle65")) $("karneCurCatTitle65").textContent = `${cat.label} (${cat.group})`;
  if ($("karneCurCatCount65")) $("karneCurCatCount65").textContent = `${curDone}/${g.students.length}`;

  // Render 1-Tap Student List for Active Category (ZERO Kaydet Button!)
  const listEl = $("karneCatStudentsList65");
  if (listEl) {
    const is3 = cat.opts.length === 3;
    listEl.innerHTML = g.students.map((st, idx) => {
      const curVal = cleanKarneVal65(st[cat.key]);
      return `<div class="karne65-st-row ${curVal ? "is-filled" : ""}">
        <div class="karne65-st-row-head">
          <span class="karne65-st-row-name">${idx + 1}. ${escHtml(st.name)}</span>
          <span class="karne65-st-row-val">${curVal ? `✓ ${escHtml(curVal)}` : "Seçilmedi"}</span>
        </div>
        <div class="karne65-opt-grid ${is3 ? "is-3" : ""}">
          ${cat.opts.map(opt => `<button type="button" class="karne65-opt-btn ${curVal === opt ? "is-sel" : ""}" data-karne-tap-st="${escHtml(st.uid)}" data-karne-tap-val="${escHtml(opt)}">${escHtml(opt)}</button>`).join("")}
        </div>
      </div>`;
    }).join("");
  }

  // Footer School Status & Print Lock
  const okulBar = $("karneOkulStatusBar65");
  if (okulBar) {
    okulBar.textContent = g.missOkul === 0
      ? `✅ Okul Notları (Google Sheet): Tüm talebeler hazır (${g.students.length}/${g.students.length})`
      : `⚠️ Okul Notları (Google Sheet): ${g.missOkul} talebenin okul notu Sheet'te boş (girmeyenler için 0 yazın)`;
  }
  const printBtn = $("karnePrintActiveGrpPdfBtn65");
  if (printBtn) {
    printBtn.classList.toggle("karne65-pdf-locked", !g.isComplete);
    printBtn.textContent = g.isComplete ? "🖨️ Grup Karne PDF İndir" : `🔒 Eksik Var (%${g.pct}) — PDF Kilitli`;
  }
}

function queueKarneAutoSave65(sheet, rowNum, col, value) {
  const pill = $("karneAutoSavePill65");
  const cfg = getKarneCfg65();
  if (karneState65.source !== "sheets" || !cfg.sheetUrl) {
    if (pill) { pill.className = "karne65-autosave-pill"; pill.textContent = "✅ Yerel Kaydedildi"; }
    return;
  }

  karneState65.pendingWrites.set(`${sheet}|${rowNum}|${col}`, { sheet, row: rowNum, col, value });
  if (pill) { pill.className = "karne65-autosave-pill is-saving"; pill.textContent = "⏳ Kaydediliyor..."; }

  clearTimeout(karneState65.writeTimer);
  karneState65.writeTimer = setTimeout(async () => {
    const batch = Array.from(karneState65.pendingWrites.values());
    karneState65.pendingWrites.clear();
    if (!batch.length) return;
    try {
      const resp = await fetch(cfg.sheetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "batch_update", updates: batch })
      });
      const res = await resp.json().catch(() => ({ ok: resp.ok }));
      if (!res || !res.ok) throw new Error(res?.error || "Kayıt hatası");
      if ($("karneAutoSavePill65")) {
        $("karneAutoSavePill65").className = "karne65-autosave-pill";
        $("karneAutoSavePill65").textContent = "✅ Sheet'e Kaydedildi";
      }
    } catch (err) {
      if ($("karneAutoSavePill65")) {
        $("karneAutoSavePill65").className = "karne65-autosave-pill is-err";
        $("karneAutoSavePill65").textContent = "⚠️ Senkron Hatası";
      }
      showToast("⚠️ Google Sheet kayıt hatası: " + (err.message || err));
    }
  }, 450);
}

// Pull Hifz attendance stats & Tur/Cüz from App Database (`🔄 Uygulamadan Hıfz Verilerini Çek`)
async function pullHifzFromAppDatabase65() {
  const g = getActiveKarneGroupObj65();
  if (!g || g.sheet === "YENI HAZIRLIK") return;
  const startYm = $("karneHifzStartMo65")?.value || shiftYearMonth64(getTodayISO().slice(0, 7), -2);
  const endYm = $("karneHifzEndMo65")?.value || getTodayISO().slice(0, 7);
  const btn = $("karnePullHifzDbBtn65");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Veritabanından Çekiliyor..."; }

  try {
    await loadHistoryIfNeeded(false).catch(() => {});
    // Build list of YYYY-MM between startYm and endYm (max 12 months)
    const months = [];
    let cur = startYm <= endYm ? startYm : endYm;
    const stop = startYm <= endYm ? endYm : startYm;
    while (cur <= stop && months.length < 12) {
      months.push(cur);
      await ensureMonthLogsLoaded(cur, false).catch(() => {});
      cur = shiftYearMonth64(cur, 1);
    }

    let matchedCnt = 0;
    g.students.forEach(st => {
      const dbSt = students.find(s => normName(s.name) === normName(st.name));
      if (!dbSt) return;
      matchedCnt++;
      let sumV = 0, sumN = 0, sumTot = 0;
      months.forEach(ym => {
        const ms = computeMonthlyStatsForStudent(dbSt, ym);
        sumV += (ms.verdi || 0);
        sumN += (ms.vermedi || 0);
        sumTot += (ms.totalWorkDays || (ms.verdi + ms.vermedi));
      });
      st.tur = String(dbSt.tur || st.tur || 1);
      st.cuz = String(dbSt.juz || st.cuz || 1);
      st.vermesiGereken = String(sumTot || (sumV + sumN));
      st.verdigi = String(sumV);
      st.vermedigi = String(sumN);

      queueKarneAutoSave65(st.sheet, st.rowNum, 36, Number(st.tur));
      queueKarneAutoSave65(st.sheet, st.rowNum, 37, Number(st.cuz));
      queueKarneAutoSave65(st.sheet, st.rowNum, 38, Number(st.vermesiGereken));
      queueKarneAutoSave65(st.sheet, st.rowNum, 39, Number(st.verdigi));
      queueKarneAutoSave65(st.sheet, st.rowNum, 40, Number(st.vermedigi));
    });

    renderKarneCategoryView65();
    renderKarneGroupsScreen65();
    showToast(`✅ ${matchedCnt}/${g.students.length} talebenin Hıfz verileri çekildi (${months.length} ay)!`);
  } catch (err) {
    showToast("⚠️ Hıfz verileri çekilemedi: " + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "🔄 Uygulamadan Hıfz Verilerini Çek"; }
  }
}

// Word 1 (Hafızlık & Hafızlık B) & Word 2 (Yeni Hazırlık) Faithful A4 Karne Page HTML!
function buildKarnePageHtml65(rec, sfLogoUrl) {
  const cfg = getKarneCfg65();
  const titleBn = ($("karneLiveTitleInp65")?.value || cfg.titleBn || "১ম সেমিস্টারের ফলাফল ২০২৬").trim();
  const dateBn = ($("karneLiveDateInp65")?.value || cfg.dateBn || "৩০ আগস্ট ২০২৬").trim();
  const drv = computeKarneDerived65(rec);

  const logoBlock = sfLogoUrl
    ? `<img src="${sfLogoUrl}" alt="Smart Foundation" style="height:64px;width:auto;object-fit:contain;display:block;margin:0 auto 2px;" />`
    : `<div style="font-size:18px;font-weight:900;color:#0a2640;">SMART FOUNDATION</div>`;

  // Section 1: Hifz Evaluation Table (Word 1 for HAFIZLIK/HAFIZLIK B vs Word 2 for YENI HAZIRLIK)
  let hifzSectionHtml = "";
  if (rec.isHz) {
    hifzSectionHtml = `
      <div style="font-size:13.5px;font-weight:800;color:#0a2640;background:#ece6d4;padding:4px 10px;border-radius:6px;margin-bottom:5px;border-left:4px solid #0f766e;">হিফজ মূল্যায়ন</div>
      <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:9px;background:#ffffff;">
        <thead>
          <tr style="background:#0a2640;color:#ffffff;">
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">তাহকীক পড়া</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">৩০ নং পারা (পারা আম্মা)</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">সুরা ইয়াসিন (يس)</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">সুরা মুলক (الملك)</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">সুরা আর-রহমান (الرحمن)</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">হিফযের ফলাফল</th>
          </tr>
        </thead>
        <tbody>
          <tr style="text-align:center;font-weight:800;color:#0a2640;">
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(rec.tahkik || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(rec.cuz30 || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(rec.yasin || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(rec.mulk || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(rec.rahman || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;background:#f0fdf4;color:#166534;">${escHtml(drv.hifzResult || "-")}</td>
          </tr>
        </tbody>
      </table>`;
  } else {
    const startDisp = rec.isHafB ? "-" : (rec.startDate || "-");
    const durDisp = rec.isHafB ? "-" : (rec.duration || "-");
    hifzSectionHtml = `
      <div style="font-size:13.5px;font-weight:800;color:#0a2640;background:#ece6d4;padding:4px 10px;border-radius:6px;margin-bottom:5px;border-left:4px solid #c7993b;">হিফজ মূল্যায়ন (মোট সবক - ${escHtml(rec.vermesiGereken || "-")})</div>
      <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:9px;background:#ffffff;">
        <thead>
          <tr style="background:#0a2640;color:#ffffff;">
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">পড়া দিতে পেরেছে</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">পড়া দিতে পারেনি</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">হেফজ শুরু</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">হেফজের সময়কাল</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">তুর</th>
            <th style="border:1px solid #1e3a5f;padding:5px 4px;">হিফযের ফলাফল</th>
          </tr>
        </thead>
        <tbody>
          <tr style="text-align:center;font-weight:800;color:#0a2640;">
            <td style="border:1px solid #cbd5e1;padding:6px 4px;color:#15803d;">${escHtml(rec.verdigi || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;color:#b91c1c;">${escHtml(rec.vermedigi || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(startDisp)}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(durDisp)}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;">${escHtml(rec.tur || "-")}</td>
            <td style="border:1px solid #cbd5e1;padding:6px 4px;background:#fffbeb;color:#92400e;">${escHtml(drv.hifzResult || "-")}</td>
          </tr>
        </tbody>
      </table>`;
  }

  // Academic 2-column compact table (16 subjects cleanly aligned so everything fits 1 crisp A4 page!)
  const half = Math.ceil(drv.displaySubjects.length / 2);
  let acadRowsHtml = "";
  for (let i = 0; i < half; i++) {
    const left = drv.displaySubjects[i];
    const right = drv.displaySubjects[i + half];
    acadRowsHtml += `<tr>
      <td style="border:1px solid #cbd5e1;padding:3px 7px;font-weight:600;color:#334155;">${escHtml(left.bn)}</td>
      <td style="border:1px solid #cbd5e1;padding:3px 6px;text-align:center;font-weight:800;color:#0a2640;width:58px;">${escHtml(left.disp)}</td>
      <td style="border:1px solid #cbd5e1;padding:3px 7px;font-weight:600;color:#334155;">${right ? escHtml(right.bn) : ""}</td>
      <td style="border:1px solid #cbd5e1;padding:3px 6px;text-align:center;font-weight:800;color:#0a2640;width:58px;">${right ? escHtml(right.disp) : ""}</td>
    </tr>`;
  }

  return `<div style="width:794px;height:1123px;overflow:hidden;box-sizing:border-box;padding:20px 28px 18px;background:#fffdf9;color:#18232e;font-family:'Hind Siliguri','Outfit',sans-serif;display:flex;flex-direction:column;border:6px double #0a2640;position:relative;">
    <div style="position:absolute;inset:8px;border:1.2px solid #c7993b;pointer-events:none;"></div>

    <!-- HEADER: OFFICIAL SMART FOUNDATION LOGO & SEMESTER TITLE -->
    <div style="text-align:center;padding-bottom:7px;border-bottom:2px solid #c7993b;margin-bottom:8px;">
      ${logoBlock}
      <div style="font-size:17px;font-weight:800;color:#0a2640;margin-top:2px;">${escHtml(titleBn)}</div>
    </div>

    <!-- STUDENT IDENTITY STRIP -->
    <div style="background:#faf6ea;border:1.3px solid #d9c593;border-radius:9px;padding:7px 14px;margin-bottom:8px;font-size:12.5px;">
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="width:58%;padding:2px 0;"><strong>শিক্ষার্থীর নাম:</strong> <span style="font-weight:900;color:#0a2640;font-size:13.5px;">${escHtml(rec.name)}</span></td>
          <td style="padding:2px 0;"><strong>আইডি নম্বর:</strong> ${escHtml(rec.glodemyNo || "-")}</td>
        </tr>
        <tr>
          <td style="padding:2px 0;"><strong>প্রতিষ্ঠানের নাম:</strong> ${escHtml(rec.kurs || cfg.inst)}</td>
          <td style="padding:2px 0;"><strong>বিভাগ:</strong> ${escHtml(rec.seviye)}</td>
        </tr>
        <tr>
          <td colspan="2" style="padding:2px 0;"><strong>শ্রেণি শিক্ষক:</strong> ${escHtml(rec.hoca)}</td>
        </tr>
      </table>
    </div>

    <!-- HIFZ EVALUATION -->
    ${hifzSectionHtml}

    <!-- DAIMI DERS EVALUATION -->
    <div style="background:#ffffff;border:1.3px solid #cbd5e1;border-radius:9px;padding:7px 12px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;border-bottom:1px dashed #cbd5e1;padding-bottom:3px;">
        <strong style="font-size:13px;color:#0a2640;">দায়িমী দরসের মূল্যায়ন</strong>
        <span style="font-size:10.5px;color:#475569;font-weight:700;">علي الأعلى = খুব ভালো &nbsp;|&nbsp; علي = ভালো &nbsp;|&nbsp; جيد = মধ্যম &nbsp;|&nbsp; ضعيف = দুর্বল</span>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
        <tr>
          <td style="width:28%;padding:3px 4px;font-weight:700;color:#475569;">কেরাত এবং মশক</td>
          <td style="width:22%;padding:3px 4px;font-family:'Amiri',serif;font-size:15px;font-weight:700;color:#0a2640;">: ${escHtml(rec.qiraat || "-")}</td>
          <td style="width:28%;padding:3px 4px;font-weight:700;color:#475569;">জরুরী মাসআলা/ফিক্বহ</td>
          <td style="padding:3px 4px;font-family:'Amiri',serif;font-size:15px;font-weight:700;color:#0a2640;">: ${escHtml(rec.fikah || "-")}</td>
        </tr>
        <tr>
          <td style="padding:3px 4px;font-weight:700;color:#475569;">আরবি হাতের লেখা</td>
          <td style="padding:3px 4px;font-family:'Amiri',serif;font-size:15px;font-weight:700;color:#0a2640;">: ${escHtml(rec.rika || "-")}</td>
          <td style="padding:3px 4px;font-weight:700;color:#475569;">তুর্কীশ ভাষা</td>
          <td style="padding:3px 4px;font-family:'Amiri',serif;font-size:15px;font-weight:700;color:#0a2640;">: ${escHtml(rec.turkce || "-")}</td>
        </tr>
      </table>
    </div>

    <!-- PERSONALITY (7 TRAITS) -->
    <div style="background:#ffffff;border:1.3px solid #cbd5e1;border-radius:9px;padding:7px 12px;margin-bottom:8px;">
      <div style="font-size:13px;font-weight:800;color:#0a2640;border-bottom:1px dashed #cbd5e1;padding-bottom:3px;margin-bottom:5px;">শিক্ষার্থীর ব্যক্তিত্বের বিবরণ</div>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <tr>
          <td style="width:29%;padding:2.5px 4px;">1. ব্যক্তিত্ব</td><td style="width:21%;padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.temsil || "-")}</td>
          <td style="width:29%;padding:2.5px 4px;">5. ভ্রাতৃত্ব</td><td style="padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.kardeslik || "-")}</td>
        </tr>
        <tr>
          <td style="padding:2.5px 4px;">2. তাকওয়া ও আল্লাহর ভয়</td><td style="padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.takva || "-")}</td>
          <td style="padding:2.5px 4px;">6. নৈপুণ্য/শিক্ষার চেতন</td><td style="padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.gayret || "-")}</td>
        </tr>
        <tr>
          <td style="padding:2.5px 4px;">3. আনুগত্য</td><td style="padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.itaat || "-")}</td>
          <td style="padding:2.5px 4px;">7. শৃঙ্খলা/কর্তব্য</td><td style="padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.hizmet || "-")}</td>
        </tr>
        <tr>
          <td style="padding:2.5px 4px;">4. পরিচ্ছন্নতা</td><td style="padding:2.5px 4px;font-weight:800;">: ${escHtml(rec.temizlik || "-")}</td>
          <td style="padding:2.5px 4px;font-weight:800;color:#0a2640;">ফলাফল</td><td style="padding:2.5px 4px;font-weight:900;color:#15803d;">: ${escHtml(drv.kanaatTot || "-")}</td>
        </tr>
      </table>
    </div>

    <!-- KANAAT NOTE DUA -->
    <div style="background:#faf6ea;border:1.3px solid #d9c593;border-radius:8px;padding:6px 12px;margin-bottom:8px;font-size:11.8px;text-align:center;color:#0a2640;">
      <strong>শিক্ষকের সামগ্রিক মূল্যায়ন (কানাআত নোট):</strong> মহান আল্লাহ তা'য়ালা পবিত্র কুরআনুল কারিমকে শিক্ষা করার, মুখস্ত করার এবং উম্মতে মোহাম্মাদকে শিক্ষা দেওয়ার জন্য তৌফিক দান করুন আমিন, আমিন ইয়া রাব্বাল ‘আলামিন।
    </div>

    <!-- ACADEMIC EVALUATION (0 DISPLAYS AS '-') -->
    <div style="margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:800;color:#0a2640;background:#ece6d4;padding:4px 10px;border-radius:6px;margin-bottom:4px;">
        <span>একাডেমিক মূল্যায়ন • মাদরাসা: ${escHtml(cfg.schoolBn)}</span>
        <span>শ্রেণি: ${escHtml(rec.okulSinif && rec.okulSinif !== "0" ? rec.okulSinif : "-")}</span>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:11.5px;background:#ffffff;">
        <tbody>${acadRowsHtml}</tbody>
      </table>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:5px;padding:5px 12px;background:#0a2640;color:#ffffff;border-radius:7px;font-size:12.5px;font-weight:800;">
        <span>সর্বমোট প্রাপ্ত নম্বর: <strong style="color:#fde68a;">${escHtml(drv.schoolTotalDisp)}</strong></span>
        <span>মোট ফলাফল: <strong style="color:#86efac;">${escHtml(drv.schoolPassFail)}</strong></span>
        <span>সামগ্রিক ফলাফল: <strong style="color:#fde047;font-family:'Amiri','Hind Siliguri',sans-serif;font-size:15px;">${escHtml(drv.overallGrade)}</strong></span>
      </div>
    </div>

    <!-- TEACHER COMMENT + DATE & SIGNATURE -->
    <div style="margin-top:auto;">
      <div style="background:#ffffff;border:1.3px solid #d9c593;border-radius:8px;padding:7px 12px;margin-bottom:24px;font-size:12px;line-height:1.45;color:#1e293b;">
        <strong style="color:#0a2640;">শ্রেণি শিক্ষকের মতামত:</strong> ${escHtml(drv.commentBn)}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;padding:0 18px;font-size:12.5px;">
        <div style="font-weight:700;color:#334155;">তারিখ: ${escHtml(dateBn)}</div>
        <div style="text-align:center;min-width:170px;">
          <div style="border-top:1.5px solid #0a2640;padding-top:4px;font-weight:800;color:#0a2640;">প্রধান শিক্ষক</div>
          <div style="font-size:11.5px;font-weight:700;color:#475569;">ফারুকিয়া স্মার্ট মাদরাসা</div>
        </div>
      </div>
    </div>
  </div>`;
}

async function printKarneGroupPdf65(groupKey, triggerBtn) {
  const g = getKarneGroupsSummary65().find(x => x.key === groupKey);
  if (!g) return;
  if (!g.isComplete) {
    const previewMiss = g.missingDetails.slice(0, 6).map(m => `• ${m.name}: ${m.missing.join(", ")}`).join("\n");
    alert(`🔒 PDF Yazdırma Kilitli!\n\n"${g.hoca}" grubunda henüz tamamlanmamış ${g.missingDetails.length} talebe var:\n\n${previewMiss}${g.missingDetails.length > 6 ? "\n...ve diğerleri" : ""}\n\nLütfen tüm eksik notları (okul sınavına girmeyenler için Sheet'te 0) tamamladıktan sonra tekrar deneyin.`);
    return;
  }

  const origTxt = triggerBtn ? triggerBtn.textContent : "";
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = `⏳ 0/${g.students.length} PDF...`; }
  try {
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const sfLogo = await loadSmartFoundationLogoDataUrl65();
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    try {
      for (let i = 0; i < g.students.length; i++) {
        if (triggerBtn) triggerBtn.textContent = `⏳ ${i + 1}/${g.students.length} Karne...`;
        host.innerHTML = buildKarnePageHtml65(g.students[i], sfLogo);
        const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.0, useCORS: true, backgroundColor: "#fffdf9", width: 794, height: 1123 });
        const imgData = canvas.toDataURL("image/jpeg", 0.94);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }
    } finally { host.remove(); }

    const safeG = g.hoca.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]+/g, "_");
    const blob = pdf.output("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Karne_${g.sheet.replace(/\s+/g, "_")}_${safeG}_${getTodayISO()}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`✅ ${g.students.length} talebenin Dönem Karnesi PDF indirildi!`);
  } catch (err) {
    showToast("⚠️ Karne PDF hatası: " + (err.message || err));
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = origTxt || "🖨️ Karne PDF İndir"; }
  }
}

async function fetchKarneFromGoogleSheets65(silent = false) {
  const cfg = getKarneCfg65();
  if (!cfg.sheetUrl) {
    if (!silent) showToast("⚠️ Önce 🛡️ Yönetici → 📋 Karne & Sınav Ayarı bölümüne Google Sheets Web App URL'sini girin (veya Excel yükleyin).");
    return;
  }
  const btn = $("karneFetchSheetBtn65");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Sheet'ten Çekiliyor..."; }
  try {
    const r = await fetch(cfg.sheetUrl + (cfg.sheetUrl.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
    const data = await r.json();
    if (!data || !data.ok) throw new Error(data?.error || "Geçersiz Google Sheet yanıtı");
    loadKarneFromSheetsPayload65(data);
    if (karneState65.activeGroupKey && !$("karneStepFill65")?.classList.contains("hidden")) {
      renderKarneCategoryView65();
    }
    if (!silent) showToast(`✅ Google Sheets'ten ${karneState65.students.length} talebe güncellendi!`);
  } catch (err) {
    if (!silent) showToast("⚠️ Sheet okunamadı: " + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "🔄 Google Sheet'ten Çek"; }
  }
}

// Export offline-edited Karne back to .xlsx
async function exportKarneXlsx65() {
  if (!karneState65.students.length) return;
  try {
    await ensureXlsxLibLoaded();
    const wb = window.XLSX.utils.book_new();
    ["HAFIZLIK", "HAFIZLIK B", "YENI HAZIRLIK"].forEach(sh => {
      const list = karneState65.students.filter(s => s.sheet === sh);
      if (!list.length) return;
      const rows = list.map((s, idx) => {
        const drv = computeKarneDerived65(s);
        const base = {
          Sn: idx + 1, "GRUP HOCASI": s.hoca, "TALEBE İSMİ": s.name, "GLODEMY NO": s.glodemyNo,
          QIRAAT: s.qiraat, FIKAH: s.fikah, "RIKA YAZI": s.rika, TURKCE: s.turkce, "NOT ORTALAMASI": drv.daimiAvg
        };
        if (sh === "YENI HAZIRLIK") {
          Object.assign(base, { TAHKIK: s.tahkik, "30.CUZ": s.cuz30, YASIN: s.yasin, MULK: s.mulk, "RAHMAN VAKIA": s.rahman, FATIR: s.fatir, SECDE: s.secde, "HAFIZLIK DURUMU": drv.hifzResult });
        } else {
          Object.assign(base, { TUR: s.tur, CUZ: s.cuz, "VERMESİ GEREKEN": s.vermesiGereken, "VERDİĞİ": s.verdigi, "VERMEDİĞİ": s.vermedigi, "HAFIZLIK DURUMU": drv.hifzResult });
        }
        Object.assign(base, {
          Temsil: s.temsil, Takva: s.takva, İtaat: s.itaat, Temizlik: s.temizlik, Kardeşlik: s.kardeslik, Gayret: s.gayret, Hizmet: s.hizmet,
          "TOPLU KANAT": drv.kanaatTot, "GENEL SONUÇ": drv.overallGrade
        });
        return base;
      });
      window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(rows), sh);
    });
    window.XLSX.writeFile(wb, `Jhenaidah_Farukiye_Karne_Notlar_${getTodayISO()}.xlsx`);
    showToast("⬇️ Güncel Karne Excel indirildi!");
  } catch (err) {
    showToast("⚠️ Excel indirme hatası: " + (err.message || err));
  }
}

// Wire Dönem Karnesi Navigation & Interactions
if ($("menuDaimiKarneBtn")) {
  $("menuDaimiKarneBtn").addEventListener("click", () => {
    populateKarneCfgFields65();
    if ($("karneStepGroups65")) $("karneStepGroups65").classList.remove("hidden");
    if ($("karneStepFill65")) $("karneStepFill65").classList.add("hidden");
    navigateTo($("pageKarneStudio65"));
    renderKarneGroupsScreen65();
    if (!karneState65.students.length && getKarneCfg65().sheetUrl) {
      void fetchKarneFromGoogleSheets65(false);
    }
  });
}
if ($("backFromKarneStudioBtn65")) {
  $("backFromKarneStudioBtn65").addEventListener("click", () => navigateTo(pageHome));
}
if ($("karneFetchSheetBtn65")) {
  $("karneFetchSheetBtn65").addEventListener("click", () => void fetchKarneFromGoogleSheets65(false));
}
if ($("karneRefreshFromSheetBtn65")) {
  $("karneRefreshFromSheetBtn65").addEventListener("click", () => void fetchKarneFromGoogleSheets65(false));
}
if ($("karneExportXlsxBtn65")) {
  $("karneExportXlsxBtn65").addEventListener("click", () => void exportKarneXlsx65());
}
if ($("karneUploadXlsxInp65")) {
  $("karneUploadXlsxInp65").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      await ensureXlsxLibLoaded();
      const wb = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
      loadKarneFromWorkbook65(wb);
      showToast(`✅ Excel'den ${karneState65.students.length} talebe yüklendi!`);
    } catch (err) {
      showToast("⚠️ Excel okunamadı: " + (err.message || err));
    } finally { e.target.value = ""; }
  });
}
if ($("karneGroupsGrid65")) {
  $("karneGroupsGrid65").addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-karne-open-grp]");
    if (openBtn) {
      openKarneGroupFillScreen65(openBtn.getAttribute("data-karne-open-grp"));
      return;
    }
    const prBtn = e.target.closest("[data-karne-print-grp]");
    if (prBtn) {
      void printKarneGroupPdf65(prBtn.getAttribute("data-karne-print-grp"), prBtn);
    }
  });
}
if ($("karneBackToGroupsBtn65")) {
  $("karneBackToGroupsBtn65").addEventListener("click", () => {
    if ($("karneStepFill65")) $("karneStepFill65").classList.add("hidden");
    if ($("karneStepGroups65")) $("karneStepGroups65").classList.remove("hidden");
    renderKarneGroupsScreen65();
  });
}
if ($("karnePullHifzDbBtn65")) {
  $("karnePullHifzDbBtn65").addEventListener("click", () => void pullHifzFromAppDatabase65());
}
if ($("karnePrintActiveGrpPdfBtn65")) {
  $("karnePrintActiveGrpPdfBtn65").addEventListener("click", () => {
    void printKarneGroupPdf65(karneState65.activeGroupKey, $("karnePrintActiveGrpPdfBtn65"));
  });
}
if ($("karneCatStepper65")) {
  $("karneCatStepper65").addEventListener("click", (e) => {
    const pill = e.target.closest("[data-karne-cat]");
    if (!pill) return;
    clearTimeout(karneState65.autoAdvanceTimer);
    karneState65.activeCatIdx = Number(pill.getAttribute("data-karne-cat")) || 0;
    renderKarneCategoryView65();
  });
}
if ($("karneCatStudentsList65")) {
  $("karneCatStudentsList65").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-karne-tap-st]");
    if (!btn) return;
    const uid = btn.getAttribute("data-karne-tap-st");
    const val = btn.getAttribute("data-karne-tap-val");
    const g = getActiveKarneGroupObj65();
    if (!g) return;
    const cats = getKarneCatsForSheet65(g.sheet);
    const cat = cats[karneState65.activeCatIdx];
    const st = g.students.find(x => x.uid === uid);
    if (!st || !cat) return;

    const wasAllFilled = g.students.every(x => Boolean(cleanKarneVal65(x[cat.key])));
    st[cat.key] = val;
    queueKarneAutoSave65(st.sheet, st.rowNum, cat.col, val);
    renderKarneCategoryView65();

    // Auto-advance to the next incomplete category as soon as the last student in this category is filled!
    const nowAllFilled = g.students.every(x => Boolean(cleanKarneVal65(x[cat.key])));
    if (!wasAllFilled && nowAllFilled) {
      const nextIdx = cats.findIndex((c, i) => i > karneState65.activeCatIdx && g.students.some(x => !cleanKarneVal65(x[c.key])));
      const fallbackIdx = nextIdx >= 0 ? nextIdx : cats.findIndex(c => g.students.some(x => !cleanKarneVal65(x[c.key])));
      clearTimeout(karneState65.autoAdvanceTimer);
      if (fallbackIdx >= 0 && fallbackIdx !== karneState65.activeCatIdx) {
        showToast(`✅ ${cat.label} tamamlandı → ${cats[fallbackIdx].label}`);
        karneState65.autoAdvanceTimer = setTimeout(() => {
          karneState65.activeCatIdx = fallbackIdx;
          renderKarneCategoryView65();
          window.scrollTo(0, 0);
        }, 550);
      } else {
        showToast(`🎉 Tüm kategoriler tamamlandı!`);
      }
    }
  });
}


// ============================================================================
// v=ist66 ULTRA-SHARP OFFICIAL DUPLICATE ENGINE (SINAV BELGESİ + 2-SAYFA KARNE + DİJİTAL İMZA):
// 1) Inline Official Smart Foundation Logo + Official Rotated Gold Ornamental Border (0% Missing!)
// 2) Auto-Translate Turkish Açıklama -> Formal Polite Bengali (Local Tajwid/Hifz Engine + Online Fallback)
// 3) Auto-Fill Missing Student Info in Sınav Belgesi from Karne/DB + Full Edit Support
// 4) Digital Signatures Manager (Principal + Per-Teacher • Auto-Transparent White Removal)
// 5) Exact 2-Page A4 Karne Duplicate (Word 1 & Word 2 • Zero Shifting • Fixed RTL Arabic Isolation)
// 6) Ultra-Sharp 2.8x High-DPI PDF Download (JPEG 0.98 / NONE) + 100% Vector Native Print Option!
// ============================================================================

function getSmartFoundationLogoUrl66() {
  if (typeof window.SMART_FOUNDATION_LOGO_B64_66 === "string" && window.SMART_FOUNDATION_LOGO_B64_66.startsWith("data:image/")) {
    return window.SMART_FOUNDATION_LOGO_B64_66;
  }
  return _sfLogoCache65 || "smart-foundation-logo.png?v=66";
}

function getOfficialGoldFrameUrl66() {
  if (typeof window.OFFICIAL_GOLD_FRAME_B64_66 === "string" && window.OFFICIAL_GOLD_FRAME_B64_66.startsWith("data:image/")) {
    return window.OFFICIAL_GOLD_FRAME_B64_66;
  }
  return "official-gold-frame.jpg?v=66";
}

// Override loadSmartFoundationLogoDataUrl65 so it returns inline Base64 instantly!
loadSmartFoundationLogoDataUrl65 = function () {
  return Promise.resolve(getSmartFoundationLogoUrl66());
};

// Extend Karne Config to include `periodBn` (e.g. অক্টোবর-ডিসেম্বর) + Digital Signatures
const _origGetKarneCfg66 = getKarneCfg65;
getKarneCfg65 = function () {
  const base = _origGetKarneCfg66();
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  let local = {};
  try { local = JSON.parse(localStorage.getItem("farukiye_karne_cfg_65") || "{}"); } catch (_) {}
  base.periodBn = String(meta.karne_period_bn || local.periodBn || "অক্টোবর-ডিসেম্বর").trim();
  return base;
};

const _origPopKarneCfg66 = populateKarneCfgFields65;
populateKarneCfgFields65 = function () {
  _origPopKarneCfg66();
  const cfg = getKarneCfg65();
  if ($("karnePeriodBnInp66")) $("karnePeriodBnInp66").value = cfg.periodBn;
  if ($("karneLivePeriodInp66")) $("karneLivePeriodInp66").value = cfg.periodBn;
  renderDigitalSignaturesUi66();
};

// Update save button to also persist `periodBn` & signatures
if ($("saveKarneCfgBtn65")) {
  $("saveKarneCfgBtn65").addEventListener("click", async () => {
    const periodBn = ($("karnePeriodBnInp66")?.value || "অক্টোবর-ডিসেম্বর").trim();
    if ($("karneLivePeriodInp66")) $("karneLivePeriodInp66").value = periodBn;
    let local = {};
    try { local = JSON.parse(localStorage.getItem("farukiye_karne_cfg_65") || "{}"); } catch (_) {}
    local.periodBn = periodBn;
    try { localStorage.setItem("farukiye_karne_cfg_65", JSON.stringify(local)); } catch (_) {}
    const sigStore = loadSigStore66();
    if (typeof sendTvRemotePatch50 === "function" && isSupabaseConfigured()) {
      await sendTvRemotePatch50(m => {
        m.karne_period_bn = periodBn;
        m.karne_principal_sig = sigStore.principal || "";
        m.karne_teacher_sigs = sigStore.teachers || {};
      }, "💾 Karne ayarları ve dijital imzalar kaydedildi!");
    }
  });
}

// ============================================================================
// 1. DIGITAL SIGNATURE MANAGER (AUTO-REMOVE WHITE PAPER -> TRANSPARENT INK PNG)
// ============================================================================
function loadSigStore66() {
  const meta = (tvAdminConfig && tvAdminConfig.enabled_slides && tvAdminConfig.enabled_slides._meta) || {};
  let local = { principal: "", teachers: {} };
  try {
    const raw = JSON.parse(localStorage.getItem("farukiye_karne_sigs_66") || "{}");
    if (raw && typeof raw === "object") {
      local.principal = String(raw.principal || "");
      local.teachers = (raw.teachers && typeof raw.teachers === "object") ? raw.teachers : {};
    }
  } catch (_) {}
  const principal = local.principal || String(meta.karne_principal_sig || "");
  const teachers = { ...(meta.karne_teacher_sigs || {}), ...(local.teachers || {}) };
  return { principal, teachers };
}

function saveSigStore66(store, syncServer = true) {
  try { localStorage.setItem("farukiye_karne_sigs_66", JSON.stringify(store)); } catch (_) {}
  if (syncServer && typeof sendTvRemotePatch50 === "function" && isSupabaseConfigured()) {
    void sendTvRemotePatch50(m => {
      m.karne_principal_sig = store.principal || "";
      m.karne_teacher_sigs = store.teachers || {};
    }, "✍️ Dijital imza sunucuya kaydedildi!");
  }
}

function getPrincipalSig66() {
  return loadSigStore66().principal || "";
}

function getTeacherSig66(hocaName) {
  const key = normName(hocaName || "");
  if (!key) return "";
  const tMap = loadSigStore66().teachers || {};
  for (const [k, v] of Object.entries(tMap)) {
    if (!v) continue;
    const nk = normName(k);
    if (nk === key || nk.includes(key) || key.includes(nk)) return v;
  }
  return "";
}

// Clean white paper -> crisp transparent dark-ink signature PNG (auto-cropped!)
function processSignatureImageToTransparent66(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Dosya okunamadı"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Görsel çözümlenemedi"));
      img.onload = () => {
        try {
          const maxDim = 700;
          const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(20, Math.round((img.naturalWidth || 300) * ratio));
          const h = Math.max(20, Math.round((img.naturalHeight || 120) * ratio));
          const cv = document.createElement("canvas");
          cv.width = w; cv.height = h;
          const ctx = cv.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const id = ctx.getImageData(0, 0, w, h);
          const d = id.data;
          let minX = w, minY = h, maxX = 0, maxY = 0;

          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const i = (y * w + x) * 4;
              const a0 = d[i + 3];
              if (a0 < 20) { d[i + 3] = 0; continue; }
              const r = d[i], g = d[i + 1], b = d[i + 2];
              const luma = 0.299 * r + 0.587 * g + 0.114 * b;
              if (luma > 212) {
                d[i + 3] = 0;
              } else {
                const alpha = Math.min(255, Math.round(((222 - luma) / 145) * 255));
                if (alpha > 24) {
                  // Crisp dark navy-black ink
                  d[i] = 10; d[i + 1] = 28; d[i + 2] = 62;
                  d[i + 3] = alpha;
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                } else {
                  d[i + 3] = 0;
                }
              }
            }
          }
          ctx.putImageData(id, 0, 0);

          if (maxX <= minX || maxY <= minY) {
            minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
          }
          const pad = 8;
          const cx0 = Math.max(0, minX - pad), cy0 = Math.max(0, minY - pad);
          const cw = Math.min(w - cx0, (maxX - minX) + pad * 2);
          const ch = Math.min(h - cy0, (maxY - minY) + pad * 2);

          const scaleOut = Math.min(1, 340 / Math.max(1, cw), 125 / Math.max(1, ch));
          const outW = Math.max(20, Math.round(cw * scaleOut));
          const outH = Math.max(20, Math.round(ch * scaleOut));
          const outCv = document.createElement("canvas");
          outCv.width = outW; outCv.height = outH;
          outCv.getContext("2d").drawImage(cv, cx0, cy0, cw, ch, 0, 0, outW, outH);
          resolve(outCv.toDataURL("image/png"));
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderDigitalSignaturesUi66() {
  const store = loadSigStore66();
  const pPrev = $("principalSigPreview66");
  if (pPrev) {
    pPrev.innerHTML = store.principal
      ? `<img src="${store.principal}" alt="Baş Hoca İmzası" />`
      : `Henüz imza yüklenmedi`;
  }
  const dl = $("karneTeacherSigDatalist66");
  if (dl) {
    const knownHocas = new Set();
    groups.forEach(g => { if (g.leader) knownHocas.add(g.leader.trim()); });
    karneState65.students.forEach(s => { if (s.hoca) knownHocas.add(s.hoca.trim()); });
    sinavRecords65.forEach(r => { if (r.hoca) knownHocas.add(r.hoca.trim()); });
    dl.innerHTML = Array.from(knownHocas).sort().map(h => `<option value="${escHtml(h)}"></option>`).join("");
  }
  const listEl = $("teacherSigsList66");
  if (listEl) {
    const entries = Object.entries(store.teachers || {}).filter(([, v]) => Boolean(v));
    if (!entries.length) {
      listEl.innerHTML = `<div class="privacy-mini-note">Henüz grup hocası imzası eklenmedi.</div>`;
    } else {
      listEl.innerHTML = entries.map(([name, src]) => `
        <div class="sig66-row">
          <span class="sig66-row-name">👨‍🏫 ${escHtml(name)}</span>
          <img src="${src}" alt="${escHtml(name)}" />
          <button type="button" class="hadis-mini-btn" data-del-teacher-sig="${escHtml(name)}">🗑️</button>
        </div>
      `).join("");
    }
  }
}

if ($("karnePrincipalSigInp66")) {
  $("karnePrincipalSigInp66").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const pngUrl = await processSignatureImageToTransparent66(file);
      const st = loadSigStore66();
      st.principal = pngUrl;
      saveSigStore66(st, true);
      renderDigitalSignaturesUi66();
      showToast("✅ Baş Hoca dijital imzası şeffaf olarak kaydedildi!");
    } catch (err) {
      showToast("⚠️ İmza işlenemedi: " + (err.message || err));
    } finally { e.target.value = ""; }
  });
}
if ($("clearPrincipalSigBtn66")) {
  $("clearPrincipalSigBtn66").addEventListener("click", () => {
    const st = loadSigStore66();
    st.principal = "";
    saveSigStore66(st, true);
    renderDigitalSignaturesUi66();
    showToast("🗑️ Baş Hoca imzası silindi");
  });
}
if ($("karneTeacherSigFileInp66")) {
  $("karneTeacherSigFileInp66").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const hoca = ($("karneTeacherSigNameInp66")?.value || "").trim();
    if (!hoca) {
      showToast("⚠️ Lütfen önce Hoca Adını yazın veya seçin.");
      e.target.value = "";
      return;
    }
    try {
      const pngUrl = await processSignatureImageToTransparent66(file);
      const st = loadSigStore66();
      st.teachers[hoca] = pngUrl;
      saveSigStore66(st, true);
      renderDigitalSignaturesUi66();
      showToast(`✅ ${hoca} imzası kaydedildi!`);
    } catch (err) {
      showToast("⚠️ İmza işlenemedi: " + (err.message || err));
    } finally { e.target.value = ""; }
  });
}
if ($("teacherSigsList66")) {
  $("teacherSigsList66").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-teacher-sig]");
    if (!btn) return;
    const nm = btn.getAttribute("data-del-teacher-sig");
    const st = loadSigStore66();
    delete st.teachers[nm];
    saveSigStore66(st, true);
    renderDigitalSignaturesUi66();
    showToast(`🗑️ ${nm} imzası silindi`);
  });
}

// ============================================================================
// 2. TURKISH -> FORMAL POLITE BENGALI TAJWID / HIFZ AUTO-TRANSLATOR
// ============================================================================
const TAJWID_DICT_66 = [
  { re: /medd?i\s*tabi+i?/i,          bn: "মাদ্দে তাবীঈ" },
  { re: /medd?i\s*muttas[ıi]l/i,      bn: "মাদ্দে মুত্তাসিল" },
  { re: /medd?i\s*munfas[ıi]l/i,      bn: "মাদ্দে মুনফাসিল" },
  { re: /medd?i\s*ar[ıi]z/i,          bn: "মাদ্দে আরিয" },
  { re: /medd?i\s*laz[ıi]m/i,         bn: "মাদ্দে লাযিম" },
  { re: /medd?i\s*lin/i,              bn: "মাদ্দে লীন" },
  { re: /med(ler|lere|de|e)?\b/i,     bn: "মাদের নিয়ম" },
  { re: /vak[ıi]f\s*(ve\s*)?ibtida/i, bn: "ওয়াকফ ও ইবতিদা" },
  { re: /vak[ıi]f(lar|lara)?\b/i,     bn: "ওয়াকফের নিয়ম" },
  { re: /[şs]edde(ler|lere|ye|de)?/i, bn: "তাশদীদের উচ্চারণ" },
  { re: /gunne(ler|lere|ye|de)?/i,    bn: "গুন্নাহর প্রয়োগ" },
  { re: /ihfa(ya|lar|lara)?/i,        bn: "ইখফার নিয়ম" },
  { re: /idgam/i,                     bn: "ইদগামের নিয়ম" },
  { re: /izhar/i,                     bn: "ইযহারের নিয়ম" },
  { re: /iklab/i,                     bn: "ইকলাবের নিয়ম" },
  { re: /kalkale/i,                   bn: "কলকলার উচ্চারণ" },
  { re: /mahre[çc](ler|lere)?/i,      bn: "হরফের মাখরাজ" },
  { re: /kal[ıi]n\s*harf(ler|lere)?/i,bn: "মোটা হরফের উচ্চারণ" },
  { re: /ince\s*harf(ler|lere)?/i,    bn: "বারিক হরফের উচ্চারণ" },
  { re: /peltek\s*harf(ler|lere)?/i,  bn: "নরম হরফের (ث، ذ، ظ) উচ্চারণ" },
  { re: /ra\s*harf/i,                 bn: "‘রা’ হরফের হুকুম" },
  { re: /burun\s*sesi|geniz/i,        bn: "তিলাওয়াতের সময় নাকিস্বর (খাইশুম) নিয়ন্ত্রণ" },
  { re: /tecvid/i,                    bn: "তাজবীদের নিয়মাবলি" },
  { re: /hareke(ler|lere)?/i,         bn: "হরকতের সঠিক উচ্চারণ" },
  { re: /h[ıi]zl[ıi]\s*okuy|acele/i,  bn: "তাড়াহুড়ো না করে ধীরস্থিরভাবে তিলাওয়াত করা" },
  { re: /yava[şs]\s*okuy/i,           bn: "সাবলীল গতিতে তিলাওয়াত করা" },
  { re: /sesi?\s*(k[ıi]s[ıi]k|az)/i,  bn: "স্পষ্ট ও উচ্চস্বরে তিলাওয়াত করা" },
  { re: /nefes/i,                     bn: "শ্বাস নিয়ন্ত্রণের অনুশীলন" },
  { re: /eski\s*(sayfa|ezber|ders)/i, bn: "পুরাতন সবক নিয়মিত পুনরাবৃত্তি" },
  { re: /yeni\s*(sayfa|ezber|ders)/i, bn: "নতুন সবক আরও মজবুতভাবে মুখস্থ করা" },
  { re: /tekrar\s*(laz[ıi]m|etmeli|gerek)?/i, bn: "নিয়মিত পুনরাবৃত্তি (দোহরানো)" },
  { re: /ezber(i|de)?\s*(zay[ıi]f|eksik)/i, bn: "মুখস্থ আরও দৃঢ় ও মজবুত করা" },
  { re: /k[ıi]raat(i|ı|ta)?\s*(zay[ıi]f|eksik)/i, bn: "কিরাত ও তিলাওয়াতের মানোন্নয়ন" },
  { re: /t[ıi]kan|tak[ıi]l/i,         bn: "আটকে না গিয়ে সাবলীলভাবে মুখস্থ বলা" }
];

function joinBengaliList66(items) {
  if (!items.length) return "";
  if (items.length === 1) return items[0];
  return items.slice(0, -1).join(", ") + " এবং " + items[items.length - 1];
}

function translateSinavNoteToBengali66(rawTr) {
  const txt = String(rawTr || "").trim();
  if (!txt) return "";
  // If already written in Bengali script, keep as is!
  if (/[\u0980-\u09FF]/.test(txt)) return txt;

  const low = txt.toLowerCase();
  if (/^(ma[şs]allah|çok güzel|cok guzel|mükemmel|mukemmel|harika|başarılı|basarili|gayet iyi)$/i.test(low)) {
    return "মাশাআল্লাহ, শিক্ষার্থীর তিলাওয়াত ও মুখস্থ অত্যন্ত প্রশংসনীয়। এই ধারাবাহিকতা বজায় রাখার আহ্বান রইল।";
  }

  const matched = [];
  TAJWID_DICT_66.forEach(item => {
    if (item.re.test(txt) && !matched.includes(item.bn)) {
      matched.push(item.bn);
    }
  });

  if (matched.length > 0) {
    const joined = joinBengaliList66(matched);
    if (/g[üu]zel|iyi|ma[şs]allah/i.test(low) && !/zay[ıi]f|dikkat|eksik|burun/i.test(low)) {
      return `মাশাআল্লাহ, ${joined} সন্তোষজনক। আরও উন্নতির জন্য নিয়মিত অনুশীলন অব্যাহত রাখতে হবে।`;
    }
    return `${joined}-এর প্রতি বিশেষ মনোযোগ দিতে হবে এবং নিয়মিত অনুশীলন করতে হবে।`;
  }

  return ""; // Unmatched freeform Turkish -> trigger online translation helper!
}

async function ensureSinavBengaliTranslations66(records) {
  for (const rec of records) {
    if (!rec.note) { rec.noteBn = ""; continue; }
    if (rec.noteBn) continue;
    const localBn = translateSinavNoteToBengali66(rec.note);
    if (localBn) {
      rec.noteBn = localBn;
      continue;
    }
    // Online fallback for custom freeform Turkish sentences
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=bn&dt=t&q=${encodeURIComponent(rec.note)}`;
      const resp = await fetch(url);
      if (resp.ok) {
        const data = await resp.json();
        const bn = Array.isArray(data && data[0]) ? data[0].map(p => (p && p[0]) || "").join("").trim() : "";
        if (bn) { rec.noteBn = bn; continue; }
      }
    } catch (_) {}
    rec.noteBn = rec.note;
  }
}

// Auto-enrich Sınav Belgesi rows from Karne Sheet data + App DB (fills missing Start Date, Duration, ID No!)
const _origParseSinav66 = parseSinavExcelMatrix65;
parseSinavExcelMatrix65 = function (matrix) {
  const out = _origParseSinav66(matrix);
  out.forEach(rec => {
    const kMatch = karneState65.students.find(k => normName(k.name) === normName(rec.name));
    if (kMatch) {
      if (!rec.idNo && kMatch.glodemyNo) rec.idNo = kMatch.glodemyNo;
      if ((!rec.startDate || rec.startDate === "—") && kMatch.startDate) rec.startDate = kMatch.startDate;
      if ((!rec.duration || rec.duration === "—") && kMatch.duration) rec.duration = kMatch.duration;
      if (!rec.hoca && kMatch.hoca) rec.hoca = kMatch.hoca;
      if ((!rec.cuz || rec.cuz === "—") && kMatch.cuz) rec.cuz = kMatch.cuz;
      if ((!rec.tur || rec.tur === "—") && kMatch.tur) rec.tur = kMatch.tur;
    }
    rec.noteBn = translateSinavNoteToBengali66(rec.note);
  });
  // Trigger async online translation for any freeform notes
  void ensureSinavBengaliTranslations66(out).then(() => renderSinavList65());
  return out;
};

// Upgrade Sınav list rendering to show Bengali translation preview & enable Vector Print button
const _origRenderSinavList66 = renderSinavList65;
renderSinavList65 = function () {
  _origRenderSinavList66();
  const list = getFilteredSinavRecords65();
  if ($("sinavVectorPrintBtn66")) $("sinavVectorPrintBtn66").disabled = !list.length;
  // Also display Bengali translated comment nicely inside each card
  const box = $("sinavStudentsList65");
  if (!box || !list.length) return;
  box.querySelectorAll(".sinav65-card").forEach((card, idx) => {
    const r = list[idx];
    if (!r || !r.noteBn) return;
    if (!card.querySelector(".sinav66-bn-note")) {
      const noteEl = document.createElement("div");
      noteEl.className = "privacy-mini-note sinav66-bn-note";
      noteEl.style.cssText = "margin-bottom:7px;color:#0f766e;font-weight:700;";
      noteEl.textContent = `🇧🇩 ${r.noteBn}`;
      const acts = card.querySelector(".sinav65-actions");
      if (acts) card.insertBefore(noteEl, acts);
    }
  });
};

// ============================================================================
// 3. EXACT PIXEL-FAITHFUL DUPLICATE OF `মাসিক মূল্যায়ন.pdf` (SINAV BELGESİ)
// ============================================================================
buildSinavCertHtml65 = function (rec) {
  const cfg = getKarneCfg65();
  const frameUrl = getOfficialGoldFrameUrl66();
  const sfLogoUrl = getSmartFoundationLogoUrl66();
  const examDate = ($("sinavExamDateInp65")?.value || "০৯ নভেম্বর ২০২৬").trim();
  const division = ($("sinavDivSel65")?.value || "HAFIZLIK").trim();
  const prevBn = mapSinavDurumBn65(rec.prevResult);
  const durumBn = mapSinavDurumBn65(rec.durum) || (rec.totP >= 90 ? "খুব ভালো" : (rec.totP >= 80 ? "ভালো" : (rec.totP >= 65 ? "মাঝামাঝি" : "দুর্বল")));
  const bnNote = rec.noteBn || translateSinavNoteToBengali66(rec.note) || "";
  const principalSig = getPrincipalSig66();
  const teacherSig = getTeacherSig66(rec.hoca);

  const qCells = rec.qs.map(q => `
    <td style="border:1.3px solid #1e293b;padding:8px 3px;text-align:center;font-size:15px;font-weight:800;color:#000000;">${q.e !== "" ? escHtml(String(q.e)) : "—"}</td>
    <td style="border:1.3px solid #1e293b;padding:8px 3px;text-align:center;font-size:15px;font-weight:800;color:#000000;">${q.k !== "" ? escHtml(String(q.k)) : "—"}</td>
  `).join("");

  return `<div class="doc66-a4-page" style="position:relative;width:794px;height:1123px;overflow:hidden;box-sizing:border-box;background:#ffffff;color:#000000;font-family:'Hind Siliguri','Outfit',sans-serif;-webkit-font-smoothing:antialiased;">
    <!-- OFFICIAL ROTATED GOLD ORNAMENTAL FRAME (100% INLINE BASE64) -->
    <img src="${frameUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;z-index:0;pointer-events:none;" />

    <!-- INNER SAFE CONTENT AREA MATCHING OFFICIAL PDF MARGINS -->
    <div style="position:relative;z-index:2;width:100%;height:100%;box-sizing:border-box;padding:54px 92px 66px 92px;display:flex;flex-direction:column;">

      <!-- TOP CENTER: OFFICIAL SMART FOUNDATION LOGO -->
      <div style="text-align:center;margin-bottom:10px;">
        <img src="${sfLogoUrl}" alt="Smart Foundation" style="height:98px;width:auto;object-fit:contain;display:block;margin:0 auto;" />
      </div>

      <!-- UNDERLINED TITLE (EXACT PDF MATCH) -->
      <div style="text-align:center;margin-bottom:18px;">
        <span style="display:inline-block;font-size:23px;font-weight:800;color:#000000;border-bottom:2px solid #000000;padding:0 10px 2px;line-height:1.25;">মাসিক মূল্যায়ন প্রতিবেদন</span>
      </div>

      <!-- STUDENT IDENTITY BLOCK (FIXED COLUMN ALIGNMENT - ZERO SHIFTING) -->
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;line-height:1.58;margin-bottom:16px;">
        <colgroup>
          <col style="width:170px;" />
          <col style="width:16px;" />
          <col style="width:240px;" />
          <col style="width:184px;" />
        </colgroup>
        <tr>
          <td style="font-weight:700;padding:2px 0;">শিক্ষার্থীর নাম</td>
          <td style="font-weight:700;padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:800;padding:2px 0;color:#000000;">${escHtml(rec.name)}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">প্রতিষ্ঠানের নাম</td>
          <td style="font-weight:600;padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:700;padding:2px 0;">${escHtml(cfg.inst)}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">বিভাগ</td>
          <td style="font-weight:600;padding:2px 0;">:</td>
          <td style="font-weight:700;padding:2px 0;">${escHtml(division)}</td>
          <td style="font-weight:700;padding:2px 0;text-align:right;">${rec.idNo ? `আইডি নম্বর: ${escHtml(rec.idNo)}` : ""}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">শ্রেণি শিক্ষক</td>
          <td style="font-weight:600;padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:700;padding:2px 0;">${escHtml(rec.hoca || "—")}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">হিফজ শুরুর তারিখ</td>
          <td style="font-weight:600;padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:700;padding:2px 0;">${escHtml(rec.startDate || "—")}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">হিফজের সময়কাল</td>
          <td style="font-weight:600;padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:700;padding:2px 0;">${escHtml(rec.duration || "—")}</td>
        </tr>
      </table>

      <!-- EXAM DETAILS BULLET LIST (EXACT PDF MATCH) -->
      <div style="margin-bottom:18px;padding-left:28px;">
        <div style="font-size:19.5px;font-weight:800;color:#000000;margin-bottom:8px;">❖ পরীক্ষা সংক্রান্ত বিবরণ (${escHtml(examDate)})</div>
        <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;line-height:1.6;">
          <colgroup>
            <col style="width:248px;" />
            <col style="width:16px;" />
            <col />
          </colgroup>
          <tr><td style="padding:1.5px 0;font-weight:600;">• পারা</td><td style="padding:1.5px 0;">:</td><td style="padding:1.5px 0;font-weight:700;">${escHtml(rec.cuz || "—")}</td></tr>
          <tr><td style="padding:1.5px 0;font-weight:600;">• তুর</td><td style="padding:1.5px 0;">:</td><td style="padding:1.5px 0;font-weight:700;">${escHtml(rec.tur || "—")}</td></tr>
          <tr><td style="padding:1.5px 0;font-weight:600;">• নতুন পৃষ্ঠা</td><td style="padding:1.5px 0;">:</td><td style="padding:1.5px 0;font-weight:700;">${escHtml(rec.yeni || "—")}</td></tr>
          <tr><td style="padding:1.5px 0;font-weight:600;">• পুরান পৃষ্ঠা</td><td style="padding:1.5px 0;">:</td><td style="padding:1.5px 0;font-weight:700;">${escHtml(rec.eski || "—")}</td></tr>
          <tr><td style="padding:1.5px 0;font-weight:600;">• পূর্ববর্তী সেমিস্টারের গড় ফলাফল</td><td style="padding:1.5px 0;">:</td><td style="padding:1.5px 0;font-weight:700;">${escHtml(prevBn || "—")}</td></tr>
        </table>
      </div>

      <!-- 5-QUESTION OFFICIAL PEACH-GOLD TABLE (#fabf8f HEADER + #002859 BOLD TEXT) -->
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;background:#ffffff;margin-bottom:14px;">
        <thead>
          <tr style="background:#fabf8f;color:#002859;font-size:13.5px;font-weight:800;">
            <th colspan="2" style="border:1.3px solid #1e293b;padding:7px 2px;">প্রশ্ন-১ (১০)</th>
            <th colspan="2" style="border:1.3px solid #1e293b;padding:7px 2px;">প্রশ্ন-২ (১০)</th>
            <th colspan="2" style="border:1.3px solid #1e293b;padding:7px 2px;">প্রশ্ন-৩ (১০)</th>
            <th colspan="2" style="border:1.3px solid #1e293b;padding:7px 2px;">প্রশ্ন-৪ (১০)</th>
            <th colspan="2" style="border:1.3px solid #1e293b;padding:7px 2px;">প্রশ্ন-৫ (১০)</th>
            <th rowspan="2" style="border:1.3px solid #1e293b;padding:7px 4px;width:72px;">মোট</th>
          </tr>
          <tr style="background:#fff7ed;color:#000000;font-size:12px;font-weight:700;">
            <th style="border:1.3px solid #1e293b;padding:5px 2px;">মুখস্ত</th><th style="border:1.3px solid #1e293b;padding:5px 2px;">কেরাত</th>
            <th style="border:1.3px solid #1e293b;padding:5px 2px;">মুখস্ত</th><th style="border:1.3px solid #1e293b;padding:5px 2px;">কেরাত</th>
            <th style="border:1.3px solid #1e293b;padding:5px 2px;">মুখস্ত</th><th style="border:1.3px solid #1e293b;padding:5px 2px;">কেরাত</th>
            <th style="border:1.3px solid #1e293b;padding:5px 2px;">মুখস্ত</th><th style="border:1.3px solid #1e293b;padding:5px 2px;">কেরাত</th>
            <th style="border:1.3px solid #1e293b;padding:5px 2px;">মুখস্ত</th><th style="border:1.3px solid #1e293b;padding:5px 2px;">কেরাত</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            ${qCells}
            <td style="border:1.3px solid #1e293b;padding:8px 4px;text-align:center;font-size:18px;font-weight:900;color:#002859;">${escHtml(String(rec.totP))}</td>
          </tr>
          <tr>
            <td colspan="4" style="border:1.3px solid #1e293b;padding:8px 6px;text-align:center;font-size:13px;font-weight:700;background:#fffdf8;">মুখস্ত: ${escHtml(String(rec.totE))}/50 &nbsp;|&nbsp; কেরাত: ${escHtml(String(rec.totK))}/50</td>
            <td colspan="4" style="border:1.3px solid #1e293b;padding:8px 6px;text-align:center;font-size:17px;font-weight:800;color:#000000;background:#fabf8f;">সামগ্রিক অগ্রগতি</td>
            <td colspan="3" style="border:1.3px solid #1e293b;padding:8px 6px;text-align:center;font-size:16.5px;font-weight:900;color:#002859;">${escHtml(durumBn)}</td>
          </tr>
        </tbody>
      </table>

      <!-- AUTO-TRANSLATED BENGALI TEACHER COMMENT -->
      ${bnNote ? `<div style="margin-bottom:14px;padding:9px 14px;border:1.3px solid #d9b55c;border-radius:8px;background:rgba(255,253,245,0.92);font-size:14px;line-height:1.5;color:#111827;">
        <strong style="color:#002859;">শিক্ষকের মন্তব্য:</strong> ${escHtml(bnNote)}
      </div>` : ""}

      <!-- CLOSING DUA & DIGITAL SIGNATURES -->
      <div style="margin-top:auto;">
        <div style="font-size:14.5px;font-weight:700;color:#000000;line-height:1.65;text-align:left;margin-bottom:26px;">
          মহান আল্লাহ তা'য়ালা পবিত্র কুরআনুল কারিমকে শিক্ষা করার, মুখস্ত করার এবং উম্মতে মোহাম্মাদকে শিক্ষা দেওয়ার জন্য তৌফিক দান করুন আমিন, আমিন ইয়া রাব্বাল 'আলামিন।
        </div>

        <div style="display:flex;justify-content:space-between;align-items:flex-end;padding:0 16px;">
          <div style="text-align:center;width:210px;">
            <div style="height:56px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:3px;">
              ${teacherSig ? `<img src="${teacherSig}" alt="" style="max-height:54px;max-width:170px;object-fit:contain;" />` : ""}
            </div>
            <div style="border-top:1.4px solid #000000;padding-top:4px;font-size:14.5px;font-weight:800;color:#000000;">গ্রুপ শিক্ষক</div>
            <div style="font-size:13.5px;font-weight:600;color:#111827;">ফারুকিয়া স্মার্ট মাদরাসা</div>
          </div>

          <div style="text-align:center;width:210px;">
            <div style="height:56px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:3px;">
              ${principalSig ? `<img src="${principalSig}" alt="" style="max-height:54px;max-width:170px;object-fit:contain;" />` : ""}
            </div>
            <div style="border-top:1.4px solid #000000;padding-top:4px;font-size:14.5px;font-weight:800;color:#000000;">প্রধান শিক্ষক</div>
            <div style="font-size:13.5px;font-weight:600;color:#111827;">ফারুকিয়া স্মার্ট মাদরাসা</div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
};

// Update WA caption for Sınav Belgesi to also use formal Bengali note!
buildSinavWaCaption65 = function (rec) {
  const examDate = ($("sinavExamDateInp65")?.value || "০৯ নভেম্বর ২০২৬").trim();
  const durumBn = mapSinavDurumBn65(rec.durum);
  const bnNote = rec.noteBn || translateSinavNoteToBengali66(rec.note) || "";
  return [
    `🏅 *ঝিনাইদহ ফারুকিয়া স্মার্ট মাদরাসা*`,
    `📜 *মাসিক মূল্যায়ন প্রতিবেদন (${examDate})*`,
    ``,
    `👤 *শিক্ষার্থী:* ${rec.name}`,
    `👨‍🏫 *শ্রেণি শিক্ষক:* ${rec.hoca || "—"}`,
    `📖 *পারা / তুর:* পারা ${rec.cuz} • তুর ${rec.tur}`,
    `📊 *ফলাফল:* মুখস্ত ${rec.totE}/50 • কেরাত ${rec.totK}/50 • *মোট ${rec.totP}/100*`,
    `⭐ *সামগ্রিক অগ্রগতি:* ${durumBn}`,
    bnNote ? `📝 *শিক্ষকের মন্তব্য:* ${bnNote}` : "",
    ``,
    `🤲 _মহান আল্লাহ তা'য়ালা পবিত্র কুরআনুল কারিম মুখস্ত করার তৌফিক দান করুন, আমিন।_`
  ].filter(Boolean).join("\n");
};

// Upgrade Sınav single preview & bulk PDF to ULTRA-SHARP 2.8x DPI (zero blur!)
openSinavSinglePreview65 = async function (rec) {
  showToast("⏳ Ultra Net Sertifika hazırlanıyor...");
  try {
    await ensureSinavBengaliTranslations66([rec]);
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    let imgData = "", pngBlob = null;
    try {
      host.innerHTML = buildSinavCertHtml65(rec);
      const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.8, useCORS: true, backgroundColor: "#ffffff", width: 794, height: 1123 });
      imgData = canvas.toDataURL("image/jpeg", 0.98);
      pngBlob = await canvasToPngBlob(canvas);
      pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "NONE");
    } finally { host.remove(); }

    const safeNm = rec.name.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]+/g, "_").slice(0, 32) || "Talebe";
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `Sinav_Belgesi_${safeNm}.pdf`;
    _lastGeneratedImageBlobs = pngBlob ? [pngBlob] : [];
    _lastGeneratedImageBaseName = `Sinav_Belgesi_${safeNm}`;

    if ($("weeklyPdfModalTitle")) $("weeklyPdfModalTitle").textContent = `🏅 ${rec.name} • Sınav Sertifikası (HD)`;
    if ($("weeklyPdfPreviewWrap")) $("weeklyPdfPreviewWrap").innerHTML = `<img src="${imgData}" alt="Sınav Belgesi" class="pdf-preview-img" />`;
    if ($("weeklyWaCaptionInput")) $("weeklyWaCaptionInput").value = buildSinavWaCaption65(rec);
    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("⚠️ Sertifika oluşturulamadı: " + (err.message || err));
  }
};

downloadAllSinavCertPdf65 = async function () {
  const list = getFilteredSinavRecords65();
  if (!list.length) return;
  const btn = $("sinavDownloadAllPdfBtn65");
  if (btn) { btn.disabled = true; btn.textContent = `⏳ 0/${list.length} HD PDF...`; }
  try {
    await ensureSinavBengaliTranslations66(list);
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    try {
      for (let i = 0; i < list.length; i++) {
        if (btn) btn.textContent = `⏳ ${i + 1}/${list.length} HD...`;
        host.innerHTML = buildSinavCertHtml65(list[i]);
        const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.7, useCORS: true, backgroundColor: "#ffffff", width: 794, height: 1123 });
        const imgData = canvas.toDataURL("image/jpeg", 0.98);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "NONE");
      }
    } finally { host.remove(); }

    const blob = pdf.output("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Jhenaidah_Farukiye_Aylik_Sinav_Sertifikalari_HD_${getTodayISO()}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`✅ ${list.length} talebenin Ultra Net Sertifika PDF'i indirildi!`);
  } catch (err) {
    showToast("⚠️ Toplu PDF hatası: " + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "⬇️ Tümünü HD PDF İndir"; }
  }
};

// ============================================================================
// 4. EXACT 2-PAGE A4 KARNE DUPLICATE (MATCHING WORD 1 & WORD 2 • ZERO SHIFTING!)
// ============================================================================
function rtlAr66(txt) {
  return `<span dir="rtl" style="unicode-bidi:isolate;display:inline-block;font-family:'Amiri',serif;font-weight:700;">${escHtml(txt || "-")}</span>`;
}

function buildKarneTwoPagesHtml66(rec) {
  const cfg = getKarneCfg65();
  const frameUrl = getOfficialGoldFrameUrl66();
  const sfLogoUrl = getSmartFoundationLogoUrl66();
  const titleBn = ($("karneLiveTitleInp65")?.value || cfg.titleBn || "১ম সেমিস্টারের ফলাফল ২০২৬").trim();
  const dateBn = ($("karneLiveDateInp65")?.value || cfg.dateBn || "৩০ আগস্ট ২০২৬").trim();
  const periodBn = ($("karneLivePeriodInp66")?.value || cfg.periodBn || "অক্টোবর-ডিসেম্বর").trim();
  const principalSig = getPrincipalSig66();
  const drv = computeKarneDerived65(rec);

  // ---- PAGE 1: HIFZ + DAIMI + PERSONALITY + KANAAT NOTE (EXACT WORD 1 / WORD 2) ----
  let hifzBlockHtml = "";
  if (rec.isHz) {
    const hzHeadTitle = periodBn ? `হিফজ মূল্যায়ন (${escHtml(periodBn)})` : `হিফজ মূল্যায়ন`;
    hifzBlockHtml = `
      <div style="font-size:17px;font-weight:800;color:#000000;margin-bottom:7px;">${hzHeadTitle}</div>
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;background:#ffffff;margin-bottom:16px;font-size:12.5px;">
        <thead>
          <tr style="background:#fffdf7;color:#c00000;font-weight:800;text-align:center;">
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:15%;">তাহকীক পড়া</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:18%;">৩০ নং পারা<br/>(পারা আম্মা)</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:17%;">সুরা ইয়াসিন<br/>(سورة يس)</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:16%;">সুরা মুলক<br/>(سورة الملك)</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:18%;">সুরা আর-রহমান<br/>(سورة الرحمن)</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:16%;">হিফযের ফলাফল</th>
          </tr>
        </thead>
        <tbody>
          <tr style="text-align:center;font-weight:800;font-size:13.5px;color:#000000;">
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.tahkik || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.cuz30 || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.yasin || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.mulk || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.rahman || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;color:#00377f;">${escHtml(drv.hifzResult || "-")}</td>
          </tr>
        </tbody>
      </table>`;
  } else {
    const startDisp = rec.isHafB ? "-" : (rec.startDate || "-");
    const durDisp = rec.isHafB ? "-" : (rec.duration || "-");
    const subMeta = periodBn
      ? `${escHtml(periodBn)}, মোট সবক - ${escHtml(rec.vermesiGereken || "-")}`
      : `মোট সবক - ${escHtml(rec.vermesiGereken || "-")}`;
    hifzBlockHtml = `
      <div style="font-size:17px;font-weight:800;color:#000000;margin-bottom:7px;">হিফজ মূল্যায়ন (${subMeta})</div>
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;background:#ffffff;margin-bottom:16px;font-size:12.5px;">
        <thead>
          <tr style="background:#fffdf7;color:#c00000;font-weight:800;text-align:center;">
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:16%;">পড়া দিতে পেরেছে</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:16%;">পড়া দিতে পারেনি</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:17%;">হেফজ শুরু</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:23%;">হেফজের সময়কাল</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:11%;">তুর</th>
            <th style="border:1.3px solid #1e293b;padding:7px 4px;width:17%;">হিফযের ফলাফল</th>
          </tr>
        </thead>
        <tbody>
          <tr style="text-align:center;font-weight:800;font-size:14px;color:#000000;">
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.verdigi || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.vermedigi || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;font-size:13px;">${escHtml(startDisp)}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;font-size:12.5px;">${escHtml(durDisp)}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;">${escHtml(rec.tur || "-")}</td>
            <td style="border:1.3px solid #1e293b;padding:9px 4px;color:#00377f;">${escHtml(drv.hifzResult || "-")}</td>
          </tr>
        </tbody>
      </table>`;
  }

  const page1Html = `<div class="doc66-a4-page" style="position:relative;width:794px;height:1123px;overflow:hidden;box-sizing:border-box;background:#ffffff;color:#000000;font-family:'Hind Siliguri','Outfit',sans-serif;-webkit-font-smoothing:antialiased;">
    <img src="${frameUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;z-index:0;pointer-events:none;" />

    <div style="position:relative;z-index:2;width:100%;height:100%;box-sizing:border-box;padding:52px 92px 64px 92px;display:flex;flex-direction:column;">
      <!-- OFFICIAL SMART FOUNDATION LOGO -->
      <div style="text-align:center;margin-bottom:6px;">
        <img src="${sfLogoUrl}" alt="Smart Foundation" style="height:92px;width:auto;object-fit:contain;display:block;margin:0 auto;" />
      </div>

      <!-- SEMESTER TITLE -->
      <div style="text-align:center;margin-bottom:16px;">
        <span style="display:inline-block;font-size:23px;font-weight:800;color:#000000;border-bottom:2px solid #000000;padding:0 12px 2px;line-height:1.25;">${escHtml(titleBn)}</span>
      </div>

      <!-- STUDENT IDENTITY (FIXED COLUMNS - ZERO SHIFT) -->
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;line-height:1.62;margin-bottom:18px;">
        <colgroup>
          <col style="width:142px;" />
          <col style="width:14px;" />
          <col style="width:248px;" />
          <col style="width:206px;" />
        </colgroup>
        <tr>
          <td style="font-weight:800;padding:2px 0;">শিক্ষার্থীর নাম</td>
          <td style="font-weight:800;padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:900;padding:2px 0;color:#000000;">${escHtml(rec.name)}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">প্রতিষ্ঠানের নাম</td>
          <td style="padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:700;padding:2px 0;">${escHtml(rec.kurs || cfg.inst)}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">বিভাগ</td>
          <td style="padding:2px 0;">:</td>
          <td style="font-weight:700;padding:2px 0;">${escHtml(rec.seviye)}</td>
          <td style="font-weight:700;padding:2px 0;text-align:right;">আইডি নম্বর: ${escHtml(rec.glodemyNo || "-")}</td>
        </tr>
        <tr>
          <td style="font-weight:600;padding:2px 0;">শ্রেণি শিক্ষক</td>
          <td style="padding:2px 0;">:</td>
          <td colspan="2" style="font-weight:700;padding:2px 0;">${escHtml(rec.hoca)}</td>
        </tr>
      </table>

      <!-- HIFZ EVALUATION TABLE -->
      ${hifzBlockHtml}

      <!-- DAIMI EVALUATION BOX (WORD-FAITHFUL NAVY BORDER + ISOLATED RTL ARABIC!) -->
      <div style="border:1.6px solid #1f497d;border-radius:10px;background:rgba(248,251,255,0.92);padding:12px 18px 13px;margin-bottom:8px;">
        <div style="font-size:17px;font-weight:800;color:#00377f;text-align:center;border-bottom:1.4px solid #cbd5e1;padding-bottom:6px;margin-bottom:10px;">দায়িমী দরসের মূল্যায়ন</div>
        <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;">
          <colgroup>
            <col style="width:31%;" />
            <col style="width:4%;" />
            <col style="width:15%;" />
            <col style="width:31%;" />
            <col style="width:4%;" />
            <col style="width:15%;" />
          </colgroup>
          <tr>
            <td style="padding:5px 2px;font-weight:700;color:#111827;">কেরাত এবং মশক</td>
            <td style="padding:5px 2px;font-weight:700;">:</td>
            <td style="padding:5px 4px;font-size:18px;color:#00377f;">${rtlAr66(rec.qiraat)}</td>
            <td style="padding:5px 2px;font-weight:700;color:#111827;">জরুরী মাসআলা/ফিক্বহ</td>
            <td style="padding:5px 2px;font-weight:700;">:</td>
            <td style="padding:5px 4px;font-size:18px;color:#00377f;">${rtlAr66(rec.fikah)}</td>
          </tr>
          <tr>
            <td style="padding:5px 2px;font-weight:700;color:#111827;">আরবি হাতের লেখা</td>
            <td style="padding:5px 2px;font-weight:700;">:</td>
            <td style="padding:5px 4px;font-size:18px;color:#00377f;">${rtlAr66(rec.rika)}</td>
            <td style="padding:5px 2px;font-weight:700;color:#111827;">তুর্কীশ ভাষা</td>
            <td style="padding:5px 2px;font-weight:700;">:</td>
            <td style="padding:5px 4px;font-size:18px;color:#00377f;">${rtlAr66(rec.turkce)}</td>
          </tr>
        </table>
      </div>

      <!-- ARABIC GRADE LEGEND (EXACT WORD LINE) -->
      <div style="text-align:center;font-size:13px;font-weight:700;color:#1e293b;margin-bottom:18px;">
        ${rtlAr66("علي الأعلى")} = খুব ভালো &nbsp;&nbsp;&nbsp;&nbsp; ${rtlAr66("علي")} = ভালো &nbsp;&nbsp;&nbsp;&nbsp; ${rtlAr66("جيد")} = মধ্যম &nbsp;&nbsp;&nbsp;&nbsp; ${rtlAr66("ضعيف")} = দুর্বল
      </div>

      <!-- PERSONALITY BOX (7 TRAITS + RESULT • EXACT WORD LAYOUT) -->
      <div style="border:1.6px solid #1f497d;border-radius:10px;background:rgba(255,255,255,0.94);padding:12px 18px 14px;margin-bottom:18px;">
        <div style="font-size:17px;font-weight:800;color:#1f497d;text-align:center;border-bottom:1.4px solid #cbd5e1;padding-bottom:6px;margin-bottom:10px;">শিক্ষার্থীর ব্যক্তিত্বের বিবরণ</div>
        <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:14px;">
          <colgroup>
            <col style="width:33%;" />
            <col style="width:3%;" />
            <col style="width:14%;" />
            <col style="width:33%;" />
            <col style="width:3%;" />
            <col style="width:14%;" />
          </colgroup>
          <tr>
            <td style="padding:5px 2px;font-weight:600;">1. ব্যক্তিত্ব</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.temsil || "-")}</td>
            <td style="padding:5px 2px;font-weight:600;">5. ভ্রাতৃত্ব</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.kardeslik || "-")}</td>
          </tr>
          <tr>
            <td style="padding:5px 2px;font-weight:600;">2. তাকওয়া ও আল্লাহর ভয়</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.takva || "-")}</td>
            <td style="padding:5px 2px;font-weight:600;">6. নৈপুণ্য/শিক্ষার চেতন</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.gayret || "-")}</td>
          </tr>
          <tr>
            <td style="padding:5px 2px;font-weight:600;">3. আনুগত্য</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.itaat || "-")}</td>
            <td style="padding:5px 2px;font-weight:600;">7. শৃঙ্খলা/কর্তব্য</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.hizmet || "-")}</td>
          </tr>
          <tr>
            <td style="padding:5px 2px;font-weight:600;">4. পরিচ্ছন্নতা</td><td>:</td><td style="font-weight:800;color:#00377f;">${escHtml(rec.temizlik || "-")}</td>
            <td style="padding:5px 2px;font-weight:800;color:#000000;">ফলাফল</td><td style="font-weight:800;">:</td><td style="font-weight:900;color:#15803d;">${escHtml(drv.kanaatTot || "-")}</td>
          </tr>
        </table>
      </div>

      <!-- KANAAT NOTE DUA AT BOTTOM OF PAGE 1 -->
      <div style="margin-top:auto;text-align:center;padding:8px 10px;">
        <div style="font-size:15.5px;font-weight:800;color:#00377f;margin-bottom:6px;">শিক্ষকের সামগ্রিক মূল্যায়ন (কানাআত নোট)</div>
        <div style="font-size:14.5px;font-weight:700;color:#000000;line-height:1.65;">
          মহান আল্লাহ তা'য়ালা পবিত্র কুরআনুল কারিমকে শিক্ষা করার, মুখস্ত করার এবং উম্মতে মোহাম্মাদকে শিক্ষা দেওয়ার জন্য তৌফিক দান করুন আমিন, আমিন ইয়া রাব্বাল ‘আলামিন।
        </div>
      </div>
    </div>
  </div>`;

  // ---- PAGE 2: ACADEMIC 1-COLUMN TABLE (16 SUBJECTS) + OVERALL GRADE + COMMENT + PRINCIPAL SIGNATURE ----
  const subjRowsHtml = drv.displaySubjects.map((s, idx) => `
    <tr style="background:${idx % 2 === 0 ? "rgba(255,255,255,0.92)" : "rgba(248,250,252,0.92)"};">
      <td style="padding:5.5px 12px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#111827;">${escHtml(s.bn)}</td>
      <td style="padding:5.5px 4px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:700;width:24px;">:</td>
      <td style="padding:5.5px 12px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:800;color:#00377f;width:130px;font-size:15.5px;">${escHtml(s.disp)}</td>
    </tr>
  `).join("");

  const overallDisp = rec.isHz
    ? `<span style="font-weight:900;color:#00377f;">${escHtml(drv.overallGrade)}</span>`
    : `<span style="font-size:22px;color:#00377f;">${rtlAr66(drv.overallGrade)}</span>`;

  const page2Html = `<div class="doc66-a4-page" style="position:relative;width:794px;height:1123px;overflow:hidden;box-sizing:border-box;background:#ffffff;color:#000000;font-family:'Hind Siliguri','Outfit',sans-serif;-webkit-font-smoothing:antialiased;">
    <img src="${frameUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;z-index:0;pointer-events:none;" />

    <div style="position:relative;z-index:2;width:100%;height:100%;box-sizing:border-box;padding:64px 96px 64px 96px;display:flex;flex-direction:column;">
      <!-- PAGE 2 TITLE -->
      <div style="text-align:center;margin-bottom:12px;">
        <span style="display:inline-block;font-size:22px;font-weight:800;color:#000000;border-bottom:2px solid #000000;padding:0 12px 2px;">একাডেমিক মূল্যায়ন</span>
      </div>

      <!-- SCHOOL / CLASS / ROLL BAR -->
      <div style="border:1.5px solid #1f497d;border-radius:8px;background:rgba(248,251,255,0.94);padding:8px 14px;margin-bottom:12px;font-size:14.5px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <span><strong>মাদরাসা :</strong> ${escHtml(cfg.schoolBn)}</span>
        <span><strong>শ্রেণি :</strong> ${escHtml(rec.okulSinif && rec.okulSinif !== "0" ? rec.okulSinif : "-")}</span>
        <span><strong>রোল :</strong> -</span>
      </div>

      <!-- 1-COLUMN VERTICAL LIST OF ALL 16 (OR 14) SUBJECTS (EXACT WORD FORMAT!) -->
      <div style="border:1.4px solid #cbd5e1;border-radius:8px;overflow:hidden;background:rgba(255,255,255,0.94);margin-bottom:12px;">
        <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:14.5px;">
          <tbody>${subjRowsHtml}</tbody>
        </table>
      </div>

      <!-- TOTAL OBTAINED MARKS & PASS/FAIL BOX -->
      <div style="border:1.6px solid #17365d;border-radius:8px;background:#eef4fb;padding:9px 18px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;font-size:15.5px;font-weight:800;color:#17365d;">
        <span>সর্বমোট প্রাপ্ত নম্বর : <strong style="color:#000000;font-size:17px;">${escHtml(drv.schoolTotalDisp)}</strong></span>
        <span>মোট ফলাফল : <strong style="color:${drv.schoolPassFail === "PASS" ? "#15803d" : "#17365d"};font-size:17px;">${escHtml(drv.schoolPassFail)}</strong></span>
      </div>

      <!-- OVERALL GRADE LINE -->
      <div style="text-align:center;font-size:18px;font-weight:800;color:#000000;margin-bottom:12px;">
        সামগ্রিক ফলাফল : &nbsp;${overallDisp}
      </div>

      <!-- CLASS TEACHER COMMENT BOX -->
      <div style="border:1.6px solid #1f497d;border-radius:10px;background:rgba(255,255,255,0.95);padding:11px 16px;margin-bottom:16px;">
        <div style="font-size:15.5px;font-weight:800;color:#00377f;margin-bottom:4px;">শ্রেণি শিক্ষকের মতামত</div>
        <div style="font-size:14.5px;font-weight:600;color:#111827;line-height:1.55;">${escHtml(drv.commentBn)}</div>
      </div>

      <!-- FOOTER: DATE LEFT + PRINCIPAL DIGITAL SIGNATURE RIGHT -->
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;padding:0 10px;">
        <div style="font-size:15px;font-weight:800;color:#000000;padding-bottom:8px;">${escHtml(dateBn)}</div>
        <div style="text-align:center;width:215px;">
          <div style="height:56px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:3px;">
            ${principalSig ? `<img src="${principalSig}" alt="" style="max-height:54px;max-width:175px;object-fit:contain;" />` : ""}
          </div>
          <div style="border-top:1.5px solid #000000;padding-top:4px;font-size:15px;font-weight:800;color:#000000;">প্রধান শিক্ষক</div>
          <div style="font-size:13.5px;font-weight:600;color:#111827;">ফারুকিয়া স্মার্ট মাদরাসা</div>
        </div>
      </div>
    </div>
  </div>`;

  return [page1Html, page2Html];
}

// ============================================================================
// 5. ULTRA-SHARP 2-PAGE PDF GENERATOR + 100% NATIVE VECTOR PRINT ENGINE
// ============================================================================
async function openVectorPrintSheet66(pagesHtmlArray) {
  const host = $("nativePrintSheetHost66");
  if (!host || !Array.isArray(pagesHtmlArray) || !pagesHtmlArray.length) return;
  if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
  host.innerHTML = pagesHtmlArray.join("");
  document.body.classList.add("is-printing-doc-66");
  const cleanup = () => {
    document.body.classList.remove("is-printing-doc-66");
    host.innerHTML = "";
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  setTimeout(() => {
    window.print();
    // Fallback cleanup for mobile browsers that don't fire afterprint reliably
    setTimeout(() => {
      if (document.body.classList.contains("is-printing-doc-66")) cleanup();
    }, 8000);
  }, 220);
}

// Override printKarneGroupPdf65 -> 2 FULL PAGES PER STUDENT + ULTRA-SHARP 2.8x DPI (0% BLUR!)
printKarneGroupPdf65 = async function (groupKey, triggerBtn) {
  const g = getKarneGroupsSummary65().find(x => x.key === groupKey);
  if (!g) return;
  if (!g.isComplete) {
    const previewMiss = g.missingDetails.slice(0, 6).map(m => `• ${m.name}: ${m.missing.join(", ")}`).join("\n");
    alert(`🔒 PDF Yazdırma Kilitli!\n\n"${g.hoca}" grubunda henüz tamamlanmamış ${g.missingDetails.length} talebe var:\n\n${previewMiss}${g.missingDetails.length > 6 ? "\n...ve diğerleri" : ""}\n\nLütfen tüm eksik notları (okul sınavına girmeyenler için Sheet'te 0) tamamladıktan sonra tekrar deneyin.`);
    return;
  }

  const origTxt = triggerBtn ? triggerBtn.textContent : "";
  const totalPages = g.students.length * 2;
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = `⏳ 0/${totalPages} HD Sayfa...`; }
  try {
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    let pageCounter = 0;
    try {
      for (let i = 0; i < g.students.length; i++) {
        const twoPages = buildKarneTwoPagesHtml66(g.students[i]);
        for (let p = 0; p < twoPages.length; p++) {
          pageCounter++;
          if (triggerBtn) triggerBtn.textContent = `⏳ ${pageCounter}/${totalPages} HD...`;
          host.innerHTML = twoPages[p];
          const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.7, useCORS: true, backgroundColor: "#ffffff", width: 794, height: 1123 });
          const imgData = canvas.toDataURL("image/jpeg", 0.98);
          if (pageCounter > 1) pdf.addPage("a4", "portrait");
          pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "NONE");
        }
      }
    } finally { host.remove(); }

    const safeG = g.hoca.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]+/g, "_");
    const blob = pdf.output("blob");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Karne_HD_${g.sheet.replace(/\s+/g, "_")}_${safeG}_${getTodayISO()}.pdf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`✅ ${g.students.length} talebe (${totalPages} sayfa) Ultra Net Karne PDF indirildi!`);
  } catch (err) {
    showToast("⚠️ Karne PDF hatası: " + (err.message || err));
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = origTxt || "🖨️ Karne PDF İndir"; }
  }
};

function printKarneGroupVector66(groupKey) {
  const g = getKarneGroupsSummary65().find(x => x.key === groupKey);
  if (!g) return;
  if (!g.isComplete) {
    const previewMiss = g.missingDetails.slice(0, 6).map(m => `• ${m.name}: ${m.missing.join(", ")}`).join("\n");
    alert(`🔒 Vektör Yazdırma Kilitli!\n\n"${g.hoca}" grubunda eksik ${g.missingDetails.length} talebe var:\n\n${previewMiss}`);
    return;
  }
  const pages = [];
  g.students.forEach(st => {
    const [p1, p2] = buildKarneTwoPagesHtml66(st);
    pages.push(p1, p2);
  });
  void openVectorPrintSheet66(pages);
}

// Add 1-click Vector Print button directly onto each Group Card in Karne Step 1
const _origRenderKarneGroups66 = renderKarneGroupsScreen65;
renderKarneGroupsScreen65 = function () {
  _origRenderKarneGroups66();
  const grid = $("karneGroupsGrid65");
  if (!grid) return;
  const groupsList = getKarneGroupsSummary65();
  grid.querySelectorAll(".karne65-grp-card").forEach((card, idx) => {
    const g = groupsList[idx];
    const acts = card.querySelector(".karne65-grp-actions");
    if (!g || !acts || acts.querySelector("[data-karne-vec-grp]")) return;
    if (g.isComplete) {
      acts.classList.add("is-tri-66");
      const vecBtn = document.createElement("button");
      vecBtn.type = "button";
      vecBtn.className = "st-btn is-vec-btn";
      vecBtn.setAttribute("data-karne-vec-grp", g.key);
      vecBtn.textContent = "🖨️ Vektör Yazdır / PDF Kaydet (Sonsuz Netlik • 2 Sayfa)";
      acts.appendChild(vecBtn);
    }
  });
};

if ($("karneGroupsGrid65")) {
  $("karneGroupsGrid65").addEventListener("click", (e) => {
    const vecBtn = e.target.closest("[data-karne-vec-grp]");
    if (vecBtn) printKarneGroupVector66(vecBtn.getAttribute("data-karne-vec-grp"));
  });
}
if ($("karneVectorPrintActiveBtn66")) {
  $("karneVectorPrintActiveBtn66").addEventListener("click", () => {
    if (karneState65.activeGroupKey) printKarneGroupVector66(karneState65.activeGroupKey);
  });
}
if ($("sinavVectorPrintBtn66")) {
  $("sinavVectorPrintBtn66").addEventListener("click", async () => {
    const list = getFilteredSinavRecords65();
    if (!list.length) return;
    await ensureSinavBengaliTranslations66(list);
    const pages = list.map(r => buildSinavCertHtml65(r));
    void openVectorPrintSheet66(pages);
  });
}

// Upgrade Sınav "✏️ Düzenle" button so teacher can also fill Start Date, Duration, Prev Result, ID & Bengali Note!
if ($("sinavStudentsList65")) {
  $("sinavStudentsList65").addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-sinav-edit]");
    if (!editBtn) return;
    e.stopImmediatePropagation();
    const rec = sinavRecords65.find(x => x.uid === editBtn.getAttribute("data-sinav-edit"));
    if (!rec) return;
    const nName = prompt("1/6 Talebe Adı Soyadı:", rec.name);
    if (nName === null) return;
    rec.name = nName.trim() || rec.name;
    const nHoca = prompt("2/6 Grup Hocası:", rec.hoca);
    if (nHoca !== null) rec.hoca = nHoca.trim();
    const nStart = prompt("3/6 Hıfz Başlama Tarihi (Örn: 28 NOVEMBER 2026):", rec.startDate === "—" ? "" : rec.startDate);
    if (nStart !== null) rec.startDate = nStart.trim() || "—";
    const nDur = prompt("4/6 Hıfz Müddeti (Örn: 2 YEARS 2 MONTH):", rec.duration === "—" ? "" : rec.duration);
    if (nDur !== null) rec.duration = nDur.trim() || "—";
    const nPrev = prompt("5/6 Önceki Dönem Sonucu (Örn: İyi / Orta / Zayıf):", rec.prevResult === "—" ? "" : rec.prevResult);
    if (nPrev !== null) rec.prevResult = nPrev.trim() || "—";
    const nNoteTr = prompt("6/6 Açıklama (Türkçe — otomatik Bengalce'ye çevrilir):", rec.note);
    if (nNoteTr !== null) {
      rec.note = nNoteTr.trim();
      rec.noteBn = translateSinavNoteToBengali66(rec.note);
      if (rec.note && !rec.noteBn) void ensureSinavBengaliTranslations66([rec]).then(() => renderSinavList65());
    }
    renderSinavList65();
    showToast("✅ Sınav kaydı güncellendi!");
  }, true);
}


// ============================================================================
// v=ist67 MANUEL GEÇMİŞ AY ARŞİVİ YÜKLEYİCİ & DÜZENLEYİCİ (EKİM / KASIM / EYLÜL VB.)
// - Hafızlık & Hafızlık B -> Supabase `monthly_history` (standart)
// - Hazırlık Ezber        -> Supabase `monthly_history` (`HZ::` önekiyle, 0 SQL Patch!)
// ============================================================================
let _aylikArchDraftRows67 = []; // [{ month, groupId, groupTitle, studentId, studentName, verdi, vermedi, hususi }]

function getActiveArchSection67() {
  return (aylikActiveSection65 === "hazirlik") ? "hazirlik" : "hafizlik";
}

function syncArchMonthDefault67() {
  const inp = $("aylikArchMonthInp67");
  if (!inp) return;
  if (!inp.value) {
    inp.value = ($("aylikRaporMonthInp") && $("aylikRaporMonthInp").value) || shiftYearMonth64(getTodayISO().slice(0, 7), -1);
  }
}

function buildManualArchRowsFromCurrentRoster67(targetYm, sec) {
  const isHz = sec === "hazirlik";
  const rows = [];
  if (!isHz) {
    const hafGrps = getHafizlikGroups();
    hafGrps.forEach(g => {
      getStudentsByGroup(g.id).forEach(st => {
        const ex = monthlyHistory.find(m => m.month === targetYm && !String(m.group || "").startsWith("HZ::") && ((m.studentId && m.studentId === st.id) || normName(m.studentName) === normName(st.name)));
        rows.push({
          month: targetYm, groupId: g.id, groupTitle: g.title || g.id,
          studentId: st.id, studentName: st.name,
          verdi: ex ? (Number(ex.verdi) || 0) : 0,
          vermedi: ex ? (Number(ex.vermedi) || 0) : 0,
          hususi: ex ? (Number(ex.hususi) || 0) : 0
        });
      });
    });
  } else {
    const hzGrps = getHazirlikGroups().length ? getHazirlikGroups() : [{ id: "HAZIRLIK", title: "Hazırlık Ezber" }];
    hazirlikStudents.forEach(h => {
      const gid = getHazirlikEffectiveGroupIdForStudent(h) || hzGrps[0].id;
      const g = hzGrps.find(x => x.id === gid) || hzGrps[0];
      const ex = monthlyHistory.find(m => m.month === targetYm && String(m.group || "").startsWith("HZ::") && ((m.studentId && m.studentId === ("HZ::" + h.id)) || normName(m.studentName) === normName(h.name)));
      rows.push({
        month: targetYm, groupId: gid, groupTitle: g ? g.title : gid,
        studentId: h.id, studentName: h.name,
        verdi: ex ? (Number(ex.verdi) || 0) : 0,
        vermedi: ex ? (Number(ex.vermedi) || 0) : 0,
        hususi: ex ? (Number(ex.hususi) || 0) : 0
      });
    });
  }
  return rows;
}

function renderAylikArchEditor67() {
  const wrap = $("aylikArchEditorWrap67");
  const box = $("aylikArchEditorTableBox67");
  if (!wrap || !box) return;
  if (!_aylikArchDraftRows67.length) {
    wrap.classList.add("hidden");
    return;
  }
  wrap.classList.remove("hidden");
  box.innerHTML = `<table class="aylik67-editor-tbl">
    <thead>
      <tr>
        <th>Talebe (Grup)</th>
        <th>Ay</th>
        <th>Verdi</th>
        <th>Vermedi</th>
        <th>İzin</th>
      </tr>
    </thead>
    <tbody>
      ${_aylikArchDraftRows67.map((r, i) => `<tr>
        <td><strong style="color:#0a2640;">${escHtml(r.studentName)}</strong><div style="font-size:0.65rem;color:#64748b;">${escHtml(r.groupTitle || r.groupId)}</div></td>
        <td style="font-size:0.7rem;font-weight:800;color:#475569;white-space:nowrap;">${escHtml(r.month)}</td>
        <td><input type="number" min="0" max="31" class="aylik67-num-inp" data-arch-idx="${i}" data-arch-f="verdi" value="${r.verdi}" /></td>
        <td><input type="number" min="0" max="31" class="aylik67-num-inp" data-arch-idx="${i}" data-arch-f="vermedi" value="${r.vermedi}" /></td>
        <td><input type="number" min="0" max="31" class="aylik67-num-inp" data-arch-idx="${i}" data-arch-f="hususi" value="${r.hususi}" /></td>
      </tr>`).join("")}
    </tbody>
  </table>`;
}

function parseArchMonthCell67(raw, fallbackYm) {
  const s = String(raw || "").trim();
  if (!s) return fallbackYm;
  const iso = s.match(/(20\d{2})[-./](\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}`;
  if (typeof parseTrMonthHeader63 === "function") {
    const tr = parseTrMonthHeader63(s);
    if (tr && /^\d{4}-\d{2}$/.test(tr)) return tr;
    if (tr && /^\d{2}$/.test(tr)) return `${fallbackYm.slice(0, 4)}-${tr}`;
  }
  return fallbackYm;
}

function parseMonthlyArchiveMatrix67(matrix, fallbackYm, sec) {
  if (!Array.isArray(matrix) || matrix.length < 2) return [];
  const isHz = sec === "hazirlik";
  const hdr = (matrix[0] || []).map(x => String(x || "").toLowerCase().trim());

  const findCol = (kws, defIdx) => {
    const idx = hdr.findIndex(h => kws.some(k => h.includes(k)));
    return idx >= 0 ? idx : defIdx;
  };
  const cMonth = findCol(["ay", "month", "dönem", "donem"], -1);
  const cGrp = findCol(["grup", "group", "hoca"], 0);
  const cName = findCol(["talebe", "isim", "name", "öğrenci", "ogrenci", "ad"], 1);
  const cVerdi = findCol(["verdi", "setor", "okudu", "tam"], 2);
  const cVermedi = findCol(["vermedi", "vermeyen", "tidak", "eksik"], 3);
  const cIzin = findCol(["izin", "hususi", "mazeret", "sakit"], 4);

  const activeGrps = isHz
    ? (getHazirlikGroups().length ? getHazirlikGroups() : [{ id: "HAZIRLIK", title: "Hazırlık Ezber" }])
    : getHafizlikGroups();

  const out = [];
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r] || [];
    const name = String(row[cName] ?? "").trim();
    if (!name) continue;
    const rawGrp = String(row[cGrp] ?? "").trim();
    const ym = cMonth >= 0 ? parseArchMonthCell67(row[cMonth], fallbackYm) : fallbackYm;
    const verdi = Math.max(0, Number(row[cVerdi]) || 0);
    const vermedi = Math.max(0, Number(row[cVermedi]) || 0);
    const hususi = cIzin >= 0 ? Math.max(0, Number(row[cIzin]) || 0) : 0;

    let matchedSt = null, matchedGrp = null;
    if (!isHz) {
      matchedSt = students.find(s => normName(s.name) === normName(name));
      matchedGrp = activeGrps.find(g => (matchedSt && g.id === matchedSt.group) || (rawGrp && (normName(g.title) === normName(rawGrp) || normName(g.id) === normName(rawGrp))));
    } else {
      matchedSt = hazirlikStudents.find(h => normName(h.name) === normName(name));
      const egid = matchedSt ? getHazirlikEffectiveGroupIdForStudent(matchedSt) : "";
      matchedGrp = activeGrps.find(g => (egid && g.id === egid) || (rawGrp && (normName(g.title) === normName(rawGrp) || normName(g.id) === normName(rawGrp)))) || activeGrps[0];
    }

    out.push({
      month: ym,
      groupId: matchedGrp ? matchedGrp.id : (rawGrp || (isHz ? "HAZIRLIK" : "")),
      groupTitle: matchedGrp ? matchedGrp.title : (rawGrp || "—"),
      studentId: matchedSt ? matchedSt.id : "",
      studentName: matchedSt ? matchedSt.name : name,
      verdi, vermedi, hususi
    });
  }
  return out;
}

async function saveAylikArchiveDraft67() {
  if (!_aylikArchDraftRows67.length) return;
  if (!isSupabaseConfigured()) { showToast("⚠️ Supabase yapılandırılmamış."); return; }
  const btn = $("aylikArchSaveBtn67");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Sunucuya Kaydediliyor..."; }
  const isHz = getActiveArchSection67() === "hazirlik";

  try {
    const monthsSet = Array.from(new Set(_aylikArchDraftRows67.map(r => r.month).filter(Boolean)));
    for (const ym of monthsSet) {
      const delPath = isHz
        ? `/monthly_history?month_ym=eq.${encodeURIComponent(ym)}&group_id=like.HZ::*`
        : `/monthly_history?month_ym=eq.${encodeURIComponent(ym)}&group_id=not.like.HZ::*`;
      await sbFetch(delPath, { method: "DELETE" });

      const payload = _aylikArchDraftRows67
        .filter(r => r.month === ym && (r.verdi + r.vermedi + r.hususi > 0))
        .map(r => {
          const tot = r.verdi + r.vermedi;
          return {
            month_ym: ym,
            group_id: isHz ? ("HZ::" + (r.groupId || "HAZIRLIK")) : (r.groupId || ""),
            student_id: r.studentId ? (isHz ? ("HZ::" + r.studentId) : r.studentId) : "",
            student_name: r.studentName,
            verdi: r.verdi,
            vermedi: r.vermedi,
            hususi: r.hususi,
            rate: tot > 0 ? Math.round((r.verdi / tot) * 100) : 0
          };
        });

      if (payload.length) {
        await sbFetch("/monthly_history", {
          method: "POST",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify(payload)
        });
      }
    }

    await loadHistoryIfNeeded(true);
    _aylikArchDraftRows67 = [];
    if ($("aylikArchEditorWrap67")) $("aylikArchEditorWrap67").classList.add("hidden");
    if ($("aylikArchStatus67")) $("aylikArchStatus67").textContent = `✅ ${monthsSet.map(formatYearMonthTr64).join(", ")} arşivi sunucuya kaydedildi!`;
    showToast(`✅ Aylık arşiv kaydedildi (${monthsSet.join(", ")})!`);
    await refreshAylikRaporDashboard64();
  } catch (err) {
    showToast("⚠️ Arşiv kaydedilemedi: " + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "💾 Sunucuya Kaydet (Arşive İşle)"; }
  }
}

// Wire Manual Monthly Archive UI controls
if ($("aylikManualToggleHead67")) {
  $("aylikManualToggleHead67").addEventListener("click", () => {
    const body = $("aylikManualBody67");
    if (!body) return;
    const isHidden = body.classList.toggle("hidden");
    if ($("aylikManualToggleBtn67")) $("aylikManualToggleBtn67").textContent = isHidden ? "➕ Aç" : "▲ Gizle";
    if (!isHidden) syncArchMonthDefault67();
  });
}

if ($("aylikArchTemplateBtn67")) {
  $("aylikArchTemplateBtn67").addEventListener("click", async () => {
    syncArchMonthDefault67();
    const ym = $("aylikArchMonthInp67")?.value || getTodayISO().slice(0, 7);
    const sec = getActiveArchSection67();
    try {
      await loadHistoryIfNeeded(false).catch(() => {});
      await ensureXlsxLibLoaded();
      const rows = buildManualArchRowsFromCurrentRoster67(ym, sec).map(r => ({
        Ay: r.month,
        Grup: r.groupTitle,
        "Talebe İsmi": r.studentName,
        Verdi: r.verdi,
        Vermedi: r.vermedi,
        "İzin": r.hususi
      }));
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(rows), sec === "hazirlik" ? "Hazirlik_Arsiv" : "Hafizlik_Arsiv");
      window.XLSX.writeFile(wb, `Aylik_Arsiv_Sablon_${sec}_${ym}.xlsx`);
      showToast("📥 Şablon Excel indirildi! Doldurup tekrar yükleyin.");
    } catch (err) {
      showToast("⚠️ Şablon oluşturulamadı: " + (err.message || err));
    }
  });
}

if ($("aylikArchManualGridBtn67")) {
  $("aylikArchManualGridBtn67").addEventListener("click", async () => {
    syncArchMonthDefault67();
    const ym = $("aylikArchMonthInp67")?.value || getTodayISO().slice(0, 7);
    const sec = getActiveArchSection67();
    await loadHistoryIfNeeded(false).catch(() => {});
    _aylikArchDraftRows67 = buildManualArchRowsFromCurrentRoster67(ym, sec);
    if ($("aylikArchStatus67")) $("aylikArchStatus67").textContent = `✏️ ${formatYearMonthTr64(ym)} (${sec === "hazirlik" ? "Hazırlık" : "Hafızlık"}) için ${_aylikArchDraftRows67.length} talebe yüklendi. Sayıları girip Kaydet'e basın.`;
    renderAylikArchEditor67();
  });
}

if ($("aylikArchFileInp67")) {
  $("aylikArchFileInp67").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    syncArchMonthDefault67();
    const ym = $("aylikArchMonthInp67")?.value || getTodayISO().slice(0, 7);
    const sec = getActiveArchSection67();
    try {
      let matrix = [];
      if (/\.csv$/i.test(file.name)) {
        const text = await file.text();
        matrix = text.split(/\r?\n/).filter(Boolean).map(l => l.split(l.includes(";") && !l.includes(",") ? ";" : ",").map(c => c.replace(/^"|"$/g, "").trim()));
      } else {
        await ensureXlsxLibLoaded();
        const wb = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
        matrix = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
      }
      const parsed = parseMonthlyArchiveMatrix67(matrix, ym, sec);
      if (!parsed.length) throw new Error("Geçerli talebe satırı bulunamadı (Grup, Talebe İsmi, Verdi, Vermedi).");
      _aylikArchDraftRows67 = parsed;
      const ms = Array.from(new Set(parsed.map(r => r.month)));
      if ($("aylikArchStatus67")) $("aylikArchStatus67").textContent = `✅ Dosyadan ${parsed.length} kayıt okundu (${ms.map(formatYearMonthTr64).join(", ")}). Kontrol edip Kaydet'e basın.`;
      renderAylikArchEditor67();
    } catch (err) {
      showToast("⚠️ Okunamadı: " + (err.message || err));
    } finally { e.target.value = ""; }
  });
}

if ($("aylikArchEditorTableBox67")) {
  $("aylikArchEditorTableBox67").addEventListener("input", (e) => {
    const inp = e.target.closest("[data-arch-idx]");
    if (!inp) return;
    const idx = Number(inp.getAttribute("data-arch-idx"));
    const f = inp.getAttribute("data-arch-f");
    if (_aylikArchDraftRows67[idx] && f) {
      _aylikArchDraftRows67[idx][f] = Math.max(0, Number(inp.value) || 0);
    }
  });
}
if ($("aylikArchCancelBtn67")) {
  $("aylikArchCancelBtn67").addEventListener("click", () => {
    _aylikArchDraftRows67 = [];
    if ($("aylikArchEditorWrap67")) $("aylikArchEditorWrap67").classList.add("hidden");
  });
}
if ($("aylikArchSaveBtn67")) {
  $("aylikArchSaveBtn67").addEventListener("click", () => void saveAylikArchiveDraft67());
}
if ($("aylikArchDeleteBtn67")) {
  $("aylikArchDeleteBtn67").addEventListener("click", async () => {
    syncArchMonthDefault67();
    const ym = $("aylikArchMonthInp67")?.value || "";
    if (!ym || !isSupabaseConfigured()) return;
    const isHz = getActiveArchSection67() === "hazirlik";
    if (!confirm(`⚠️ ${formatYearMonthTr64(ym)} (${isHz ? "Hazırlık" : "Hafızlık"}) manuel arşiv kayıtları silinsin mi?`)) return;
    try {
      const delPath = isHz
        ? `/monthly_history?month_ym=eq.${encodeURIComponent(ym)}&group_id=like.HZ::*`
        : `/monthly_history?month_ym=eq.${encodeURIComponent(ym)}&group_id=not.like.HZ::*`;
      await sbFetch(delPath, { method: "DELETE" });
      await loadHistoryIfNeeded(true);
      showToast(`🗑️ ${formatYearMonthTr64(ym)} arşivi silindi.`);
      await refreshAylikRaporDashboard64();
    } catch (err) {
      showToast("⚠️ Silinemedi: " + (err.message || err));
    }
  });
}


// ============================================================================
// v=ist68 LUXURY GRUP GRAFİK & SIRALAMA STUDIO + LAPTOP WA COPY-IMAGE HELPER
// ============================================================================
if ($("copyWeeklyImageBtn68")) {
  $("copyWeeklyImageBtn68").addEventListener("click", async () => {
    if (!_lastGeneratedImageBlobs || !_lastGeneratedImageBlobs.length) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new window.ClipboardItem({ "image/png": _lastGeneratedImageBlobs[0] })]);
        showToast("🖼️ Fotoğraf panoya kopyalandı! WhatsApp'ta doğrudan Ctrl+V yapabilirsiniz.");
        return;
      }
    } catch (_) {}
    triggerWeeklyImageDownload();
    showToast("📸 Tarayıcı doğrudan kopyalamayı desteklemiyor — PNG indirildi.");
  });
}

// Upgrade renderDashboardPage to Luxury Ottoman Executive Analytics Studio!
renderDashboardPage = async function () {
  const ym = dashMonthInput.value || getTodayISO().slice(0, 7);
  await loadHistoryIfNeeded(false).catch(() => {});
  if (!loadedMonthsSet.has(ym)) {
    await ensureMonthLogsLoaded(ym, false).catch(() => {});
  }
  const prevYm = shiftYearMonth64(ym, -1);
  if (!loadedMonthsSet.has(prevYm)) {
    await ensureMonthLogsLoaded(prevYm, false).catch(() => {});
  }

  const filterG = dashGroupFilter.value || "ALL";
  const hafGroups = getHafizlikGroups();
  const targetGroups = filterG === "ALL" ? hafGroups : hafGroups.filter(g => g.id === filterG);

  const SHORT_TR_MO_68 = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const fmtShortMo = (mStr) => {
    const mNum = Number(String(mStr || "").split("-")[1]) || 1;
    return SHORT_TR_MO_68[(mNum - 1) % 12] || mStr;
  };

  let sumVerdi = 0, sumVermedi = 0, prevSumV = 0, prevSumN = 0;
  const grpStatsList = [];

  targetGroups.forEach(grp => {
    const gStudents = getStudentsByGroup(grp.id);
    let gVerdi = 0, gVermedi = 0, gPrevV = 0, gPrevN = 0;
    gStudents.forEach(st => {
      const c = computeMonthlyStatsForStudent(st, ym);
      gVerdi += c.verdi; gVermedi += c.vermedi;
      const pc = computeMonthlyStatsForStudent(st, prevYm);
      gPrevV += pc.verdi; gPrevN += pc.vermedi;
    });
    sumVerdi += gVerdi; sumVermedi += gVermedi;
    prevSumV += gPrevV; prevSumN += gPrevN;

    const tot = gVerdi + gVermedi;
    const pct = tot > 0 ? Math.round((gVerdi / tot) * 100) : 0;
    const pTot = gPrevV + gPrevN;
    const pPct = pTot > 0 ? Math.round((gPrevV / pTot) * 100) : null;
    const deltaPrev = (tot > 0 && pPct !== null) ? (pct - pPct) : null;

    // Collect valid previous archive months (skip empty 0-total months and HZ:: rows!)
    const prevMoSet = [...new Set(
      monthlyHistory
        .filter(m => !String(m.group || "").startsWith("HZ::") && (m.group === grp.id || normName(m.group) === normName(grp.title)) && m.month < ym)
        .map(m => m.month)
    )].sort().slice(-2);

    const prevChips = [];
    prevMoSet.forEach(mKey => {
      const rowsM = monthlyHistory.filter(r => !String(r.group || "").startsWith("HZ::") && (r.group === grp.id || normName(r.group) === normName(grp.title)) && r.month === mKey);
      const sM = rowsM.reduce((a, b) => a + (b.verdi || 0), 0);
      const vM = rowsM.reduce((a, b) => a + (b.vermedi || 0), 0);
      if (sM + vM > 0) {
        prevChips.push(`${fmtShortMo(mKey)} %${Math.round((sM / (sM + vM)) * 100)}`);
      }
    });

    grpStatsList.push({
      grp, gVerdi, gVermedi, tot, pct, deltaPrev, prevChips, stCount: gStudents.length
    });
  });

  // Sort groups from highest performance % to lowest!
  grpStatsList.sort((a, b) => (b.pct - a.pct) || (b.gVerdi - a.gVerdi));

  const totalAll = sumVerdi + sumVermedi;
  const overallPct = totalAll > 0 ? Math.round((sumVerdi / totalAll) * 100) : 0;
  const prevTotalAll = prevSumV + prevSumN;
  const prevOverallPct = prevTotalAll > 0 ? Math.round((prevSumV / prevTotalAll) * 100) : null;
  const overallDelta = (totalAll > 0 && prevOverallPct !== null) ? (overallPct - prevOverallPct) : null;

  // Update Luxury Hero Card + Animated SVG Circular Ring
  const circ = 2 * Math.PI * 48; // 301.59
  const arc = $("dash68GaugeArc");
  if (arc) {
    arc.setAttribute("stroke-dasharray", circ.toFixed(1));
    arc.setAttribute("stroke-dashoffset", (circ * (1 - overallPct / 100)).toFixed(1));
  }
  if ($("kpiRateVal")) $("kpiRateVal").textContent = `%${overallPct}`;
  if ($("kpiSetorVal")) $("kpiSetorVal").textContent = String(sumVerdi);
  if ($("kpiVermeyenVal")) $("kpiVermeyenVal").textContent = String(sumVermedi);

  const selectedGrpObj = filterG === "ALL" ? null : hafGroups.find(g => g.id === filterG);
  if ($("dash68HeroKicker")) $("dash68HeroKicker").textContent = `${formatYearMonthTr64(ym).toUpperCase()} • HAFIZLIK ANALİZİ`;
  if ($("dash68HeroTitle")) $("dash68HeroTitle").textContent = selectedGrpObj ? `${selectedGrpObj.title} Performansı` : "Tüm Hafızlık Grupları";
  const dBadge = $("dash68HeroDelta");
  if (dBadge) {
    dBadge.classList.remove("is-up", "is-down");
    if (overallDelta !== null) {
      dBadge.classList.add(overallDelta >= 0 ? "is-up" : "is-down");
      dBadge.textContent = `${overallDelta >= 0 ? "▲ +" : "▼ "}${overallDelta}% • Geçen Ay (%${prevOverallPct})`;
    } else {
      dBadge.textContent = `📊 ${targetGroups.length} Aktif Grup • ${totalAll} Toplam Ders`;
    }
  }
  if ($("dash68GrpCountPill")) $("dash68GrpCountPill").textContent = `${grpStatsList.length} Grup`;

  // Render Sculpted Group Leaderboard Cards
  const grpBox = $("groupChartBars");
  if (grpBox) {
    grpBox.innerHTML = grpStatsList.length
      ? grpStatsList.map((g, idx) => {
          const rankIcon = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : `${idx + 1}.`));
          const pctCls = g.pct >= 85 ? "is-high" : (g.pct < 70 && g.tot > 0 ? "is-low" : "");
          const deltaHtml = g.deltaPrev !== null
            ? `<span class="dash68-trend-chip ${g.deltaPrev >= 0 ? "is-delta-up" : "is-delta-down"}">${g.deltaPrev >= 0 ? "▲ +" : "▼ "}${g.deltaPrev}%</span>`
            : "";
          return `<div class="dash68-grp-card is-rank-${idx + 1}">
            <div class="dash68-grp-top">
              <div class="dash68-grp-left">
                <div class="dash68-grp-rank">${rankIcon}</div>
                <div style="min-width:0;">
                  <div class="dash68-grp-name">${escHtml(getGroupFlower(g.grp.id))} ${escHtml(g.grp.title)}</div>
                  <div class="dash68-grp-hoca">👨‍🏫 ${escHtml(g.grp.leader || "Hoca")} • ${g.stCount} Talebe</div>
                </div>
              </div>
              <span class="dash68-grp-pct-pill ${pctCls}">%${g.pct}</span>
            </div>
            <div class="dash68-bar-track"><div class="dash68-bar-fill" style="width:${g.pct}%;"></div></div>
            <div class="dash68-grp-foot">
              <div class="dash68-grp-counts">
                <span>✅ ${g.gVerdi} Verdi</span>
                <span>❌ ${g.gVermedi} Vermedi</span>
              </div>
              <div class="dash68-grp-trends">
                ${g.prevChips.map(ch => `<span class="dash68-trend-chip">${escHtml(ch)}</span>`).join("")}
                ${deltaHtml}
              </div>
            </div>
          </div>`;
        }).join("")
      : `<div class="privacy-mini-note" style="text-align:center;padding:14px;">Grup verisi bulunamadı.</div>`;
  }

  // Compute Student Leaderboard
  const poolStudents = filterG === "ALL" ? students : getStudentsByGroup(filterG);
  const ranked = poolStudents
    .map(st => {
      const c = computeMonthlyStatsForStudent(st, ym);
      const denom = c.verdi + c.vermedi;
      const pct = denom > 0 ? Math.round((c.verdi / denom) * 100) : 0;
      return { student: st, ...c, denom, pct, consistency: denom > 0 ? c.verdi / denom : 0 };
    })
    .sort((a, b) => (b.verdi - a.verdi) || (b.consistency - a.consistency) || (a.vermedi - b.vermedi));

  const fullStarsCount = ranked.filter(r => r.verdi > 0 && r.vermedi === 0).length;
  if ($("kpiFullStarsVal68")) $("kpiFullStarsVal68").textContent = String(fullStarsCount);
  if ($("dash68StCountPill")) $("dash68StCountPill").textContent = `${ranked.length} Talebe`;

  // Render Top-3 Gala Podium (#2 Left, #1 Center Elevated, #3 Right)
  const podEl = $("dash68PodiumStage");
  if (podEl) {
    const top3 = ranked.slice(0, 3).filter(x => x.verdi > 0);
    if (top3.length >= 2) {
      podEl.classList.remove("hidden");
      const order = [];
      if (top3[1]) order.push({ item: top3[1], rank: 2, cls: "is-p2", medal: "🥈" });
      if (top3[0]) order.push({ item: top3[0], rank: 1, cls: "is-p1", medal: "👑" });
      if (top3[2]) order.push({ item: top3[2], rank: 3, cls: "is-p3", medal: "🥉" });
      podEl.innerHTML = order.map(({ item, cls, medal }) => {
        const avHtml = item.student.photoUrl
          ? `<img src="${escHtml(item.student.photoUrl)}" alt="" />`
          : escHtml(getInitialsShort57(item.student.name));
        return `<div class="dash68-pod-slot ${cls}">
          <div class="dash68-pod-crown">${medal}</div>
          <div class="dash68-pod-av">${avHtml}</div>
          <div class="dash68-pod-name">${escHtml(item.student.name)}</div>
          <div class="dash68-pod-grp">${escHtml(item.student.group)}</div>
          <div class="dash68-pod-stat">✅ ${item.verdi} • %${item.pct}</div>
        </div>`;
      }).join("");
    } else {
      podEl.classList.add("hidden");
      podEl.innerHTML = "";
    }
  }

  // Render Remaining Ranked Students (start from #4 if podium is shown, else from #1)
  const startIdx = (podEl && !podEl.classList.contains("hidden")) ? 3 : 0;
  const listSlice = ranked.slice(startIdx);
  const rankBox = $("rankListBox");
  if (rankBox) {
    rankBox.innerHTML = listSlice.length
      ? listSlice.map((item, i) => {
          const rankNum = startIdx + i + 1;
          const isFull = item.verdi > 0 && item.vermedi === 0;
          const pctCls = isFull ? "is-full" : (item.pct < 70 && item.denom > 0 ? "is-warn" : "");
          return `<div class="dash68-rank-row ${isFull ? "is-perfect" : ""}">
            <div class="dash68-rr-left">
              <span class="dash68-rr-num">${rankNum}</span>
              <div class="dash68-rr-info">
                <div class="dash68-rr-name">${escHtml(item.student.name)}</div>
                <div class="dash68-rr-grp">${escHtml(item.student.group)}</div>
              </div>
            </div>
            <div class="dash68-rr-right">
              <span class="dash68-rr-counts">✅ ${item.verdi} &nbsp;❌ ${item.vermedi}</span>
              <span class="dash68-rr-pct ${pctCls}">%${item.pct}</span>
            </div>
          </div>`;
        }).join("")
      : (!ranked.length ? `<div class="privacy-mini-note" style="text-align:center;padding:12px;">Veri bulunamadı.</div>` : "");
  }
};


// ============================================================================
// v=ist69 MASTER UPGRADE:
// 1) PAZAR, RESMİ TATİL & 3 AYLIK KONTROL ERİŞİM KAPATMA (TAM KORUMA)
//    - Hafızlık Günlük, Hazırlık Ders Takibi, Hazırlık Ezber, Grup Kartları & Kayıt Kalkanı
//    - Tarih seçici açık kalır + "📅 Son Ders Gününe Git" hızlı geçiş butonu
// 2) 🏆 GRUP GRAFİK & SIRALAMA MADİNG PANOSU (A4 PDF • HD PNG • HAZIR WA METNİ)
// ============================================================================

// --- PART 1: UNIFIED SUNDAY / TATİL / KONTROL ACCESS CLOSURE ENGINE ---
function getClosedDayInfo69(groupId, isoStr) {
  const dtStr = String(isoStr || getTodayISO()).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dtStr)) return null;
  const dObj = parseISO(dtStr);
  if (dObj.getDay() === 0) {
    return {
      closed: true,
      type: "PAZAR",
      icon: "🕌",
      kicker: "PAZAR GÜNÜ • TATİL",
      badge: "🔒 Pazar • Ders Kapalı",
      title: "Bugün Pazar • Ders Girişi Kapalıdır",
      desc: "Pazar günleri medresemizde ders yapılmamaktadır. Yeni hafta ders girişi Pazartesi günü açılacaktır.",
      dateTr: formatTurkishDate(dtStr)
    };
  }
  const gid = String(groupId || "ALL").trim();
  for (let i = 0; i < holidays.length; i++) {
    const h = holidays[i];
    if (!h || !h.start) continue;
    const end = h.end || h.start;
    if (dtStr >= h.start && dtStr <= end) {
      const tg = String(h.groupId || "ALL").trim();
      const matches = (tg === "ALL") || (gid !== "ALL" && (tg === gid || normName(tg) === normName(gid)));
      if (!matches) continue;
      const isCtrl = h.type === "KONTROL_3AY";
      const noteTxt = String(h.note || "").trim();
      return {
        closed: true,
        type: isCtrl ? "KONTROL_3AY" : "TATIL",
        icon: isCtrl ? "📋" : "🏖️",
        kicker: isCtrl ? "3 AYLIK KONTROLÜ" : "RESMİ TATİL / İZİN",
        badge: isCtrl ? "🔒 3 Aylık Kontrol • Kapalı" : "🔒 Tatil • Ders Kapalı",
        title: isCtrl ? "3 Aylık Kontrolü • Normal Ders Kapalı" : "Tatil / İzin Günü • Ders Girişi Kapalı",
        desc: isCtrl
          ? `${noteTxt ? `(${noteTxt}) ` : ""}3 Aylık Kontrolü nedeniyle normal günlük ders girişi kapalıdır. Tüm talebeler sistemde otomatik izinli sayılır.`
          : `${noteTxt ? `"${noteTxt}" ` : "Planlı tatil "}nedeniyle bu tarihte ders ve yoklama girişi kapatılmıştır.`,
        note: noteTxt,
        dateTr: formatTurkishDate(dtStr)
      };
    }
  }
  return null;
}

function findLastOpenDersDate69(groupId, fromISO) {
  let cur = String(fromISO || getTodayISO()).slice(0, 10);
  for (let i = 1; i <= 30; i++) {
    const prev = shiftISOByDays(cur, -i);
    if (!getClosedDayInfo69(groupId, prev)) return prev;
  }
  return shiftISOByDays(cur, -1);
}

function buildClosedDayLockCardHtml69(info, lastOpenISO, jumpDataAttr) {
  return `<div class="closed69-lock-card">
    <div class="closed69-lock-ico">${info.icon}</div>
    <div class="closed69-lock-kicker">🔒 ${escHtml(info.kicker)} • ${escHtml(info.dateTr)}</div>
    <div class="closed69-lock-title">${escHtml(info.title)}</div>
    <div class="closed69-lock-desc">${escHtml(info.desc)}</div>
    <div class="closed69-lock-note">💡 Geçmiş bir ders gününü doldurmak veya kontrol etmek için yukarıdaki <strong>📅 Tarih</strong> kutusundan başka bir gün seçebilirsiniz.</div>
    <button type="button" class="closed69-jump-btn" ${jumpDataAttr}="${escHtml(lastOpenISO)}">📅 Son Ders Gününe Git (${escHtml(formatTurkishDate(lastOpenISO))})</button>
  </div>`;
}

// 1A) Group Selection Cards: Show 🔒 Pazar / Tatil • Kapalı cleanly instead of misleading 0/X!
const _origRenderGroupSel69 = renderGroupSelectionPages;
renderGroupSelectionPages = function () {
  _origRenderGroupSel69();
  const todayStr = getTodayISO();
  const allClosed = getClosedDayInfo69("ALL", todayStr);
  const topBanner = $("gunlukGroupsClosedNote69");
  if (topBanner) {
    if (allClosed) {
      topBanner.classList.remove("hidden");
      topBanner.innerHTML = `<span>${allClosed.icon} <strong>${escHtml(allClosed.title)}</strong> (${escHtml(allClosed.dateTr)}) — Geçmiş bir günü doldurmak için gruba girip tarih seçebilirsiniz.</span>`;
    } else {
      topBanner.classList.add("hidden");
      topBanner.innerHTML = "";
    }
  }
  const grid = $("gunlukGroupsGrid");
  if (!grid) return;
  grid.querySelectorAll("[data-pick-gunluk]").forEach(btn => {
    const gid = btn.getAttribute("data-pick-gunluk");
    const cl = getClosedDayInfo69(gid, todayStr);
    if (cl) {
      const stEl = btn.querySelector(".group-pick-status");
      if (stEl) {
        stEl.className = "group-pick-status st-closed-69";
        stEl.textContent = cl.badge;
      }
    }
  });
};

// 1B) Hafızlık Günlük Detail Page: Lock UI completely on Pazar / Tatil / 3 Aylık Kontrol
const _origRenderGunlukDetail69 = renderGunlukDetailPage;
renderGunlukDetailPage = function () {
  _origRenderGunlukDetail69();
  if (!selectedGunlukGroupId) return;
  const closedInfo = getClosedDayInfo69(selectedGunlukGroupId, currentDate);
  const listEl = $("gunlukStudentList");
  const waBtn = $("waGunlukBtn");
  const saveBtn = $("saveGunlukBtn");
  const takrirBanner = $("takrirDayBanner");
  const waCard = $("waPreview") ? $("waPreview").closest(".student-card") : null;
  const noteDetails = pageGunlukDetail ? pageGunlukDetail.querySelector("details.subtle-slip") : null;

  if (closedInfo) {
    const lastOpen = findLastOpenDersDate69(selectedGunlukGroupId, currentDate);
    if (takrirBanner) takrirBanner.classList.add("hidden");
    if (noteDetails) noteDetails.classList.add("hidden");
    if (waBtn) waBtn.classList.add("hidden");
    if (saveBtn) saveBtn.classList.add("hidden");
    if (waCard) waCard.classList.add("hidden");
    if (listEl) {
      listEl.innerHTML = buildClosedDayLockCardHtml69(closedInfo, lastOpen, "data-jump-gunluk-open");
      const jBtn = listEl.querySelector("[data-jump-gunluk-open]");
      if (jBtn) {
        jBtn.addEventListener("click", async () => {
          const targetDate = jBtn.getAttribute("data-jump-gunluk-open");
          if (!targetDate) return;
          currentDate = targetDate;
          if (datePicker) datePicker.value = targetDate;
          await loadData(targetDate, false);
          renderGunlukDetailPage();
        });
      }
    }
  } else {
    if (noteDetails) noteDetails.classList.remove("hidden");
    if (waBtn) waBtn.classList.remove("hidden");
    if (waCard) waCard.classList.remove("hidden");
  }
};

// Hard write-guards for Hafızlık Günlük
const _origExecGunlukSave69 = executeGunlukSave;
executeGunlukSave = async function (records, totalCount, isManual) {
  const cl = getClosedDayInfo69(selectedGunlukGroupId, currentDate);
  if (cl) {
    if (isManual) showToast(`${cl.badge} — Bu tarihte kayıt yapılamaz.`);
    return;
  }
  return _origExecGunlukSave69(records, totalCount, isManual);
};

const _origTapGunluk69 = onGunlukStatusTapAutoSave50;
onGunlukStatusTapAutoSave50 = function (st, opt) {
  const cl = getClosedDayInfo69(selectedGunlukGroupId, currentDate);
  if (cl) {
    showToast(`${cl.badge} — Bu tarihte giriş kapalıdır.`);
    return;
  }
  return _origTapGunluk69(st, opt);
};

// 1C) Hazırlık Ders Takibi (View 1): Lock UI & Guard Auto-Save on Pazar / Tatil / 3 Aylık Kontrol
const _origRenderHazirlikPage69 = renderHazirlikPage;
renderHazirlikPage = function () {
  _origRenderHazirlikPage69();
  const hDate = (hazirlikDateInput && hazirlikDateInput.value) || getTodayISO();
  const gid = getEffectiveHazirlikGroupId() || "ALL";
  const closedInfo = getClosedDayInfo69(gid, hDate);
  const yList = $("hazirlikYoklamaList");
  const waBtn = $("waHazirlikBtn");
  const saveBtn = $("saveHazirlikYoklamaBtn");

  if (closedInfo && yList) {
    const lastOpen = findLastOpenDersDate69(gid, hDate);
    if (waBtn) waBtn.classList.add("hidden");
    if (saveBtn) saveBtn.classList.add("hidden");
    yList.innerHTML = buildClosedDayLockCardHtml69(closedInfo, lastOpen, "data-jump-hz-open");
    const jBtn = yList.querySelector("[data-jump-hz-open]");
    if (jBtn) {
      jBtn.addEventListener("click", async () => {
        const dt = jBtn.getAttribute("data-jump-hz-open");
        if (!dt) return;
        if (hazirlikDateInput) hazirlikDateInput.value = dt;
        await loadHazirlikFromServer(dt, false).catch(() => {});
        renderHazirlikPage();
      });
    }
  } else {
    if (waBtn) waBtn.classList.remove("hidden");
  }
};

const _origTapHz69 = onHazirlikStatusTapAutoSave50;
onHazirlikStatusTapAutoSave50 = function (hs, opt) {
  const hDate = (hazirlikDateInput && hazirlikDateInput.value) || getTodayISO();
  const gid = getEffectiveHazirlikGroupId() || "ALL";
  const cl = getClosedDayInfo69(gid, hDate);
  if (cl) {
    showToast(`${cl.badge} — Bu tarihte giriş kapalıdır.`);
    return;
  }
  return _origTapHz69(hs, opt);
};

// 1D) Hazırlık Ezber (Takibat Detail): Lock UI & Guard Auto-Save on Pazar / Tatil / 3 Aylık Kontrol
const _origRenderHzTakibat69 = renderHazirlikTakibatDetail;
renderHazirlikTakibatDetail = function () {
  _origRenderHzTakibat69();
  if (selectedHazirlikSubjectKey !== "ezber") return;
  const dateStr = currentEzberDate || getTodayISO();
  const gid = selectedEzberGroupFilter || "ALL";
  const closedInfo = getClosedDayInfo69(gid, dateStr);
  const body = $("hazirlikTakibatDetailBody");
  const waCard = $("hzEzberWaPreviewCard");
  const waBtn = $("waHzTakibatDetailBtn");
  const saveBtn = $("saveHzTakibatBtn");

  if (closedInfo && body) {
    const listWrap = body.querySelector(".student-list");
    const lastOpen = findLastOpenDersDate69(gid, dateStr);
    if (waCard) waCard.classList.add("hidden");
    if (waBtn) waBtn.classList.add("hidden");
    if (saveBtn) saveBtn.classList.add("hidden");
    const lockHtml = buildClosedDayLockCardHtml69(closedInfo, lastOpen, "data-jump-hzez-open");
    if (listWrap) {
      listWrap.outerHTML = lockHtml;
    } else {
      const div = document.createElement("div");
      div.innerHTML = lockHtml;
      body.appendChild(div.firstElementChild);
    }
    const jBtn = body.querySelector("[data-jump-hzez-open]");
    if (jBtn) {
      jBtn.addEventListener("click", async () => {
        const dt = jBtn.getAttribute("data-jump-hzez-open");
        if (!dt) return;
        currentEzberDate = dt;
        selectedMufredatSaturday = snapToSaturdayISO(dt);
        await ensureHazirlikEzberMonthLoaded(dt.slice(0, 7), false).catch(() => {});
        buildHazirlikEzberEntriesForDate(dt);
        renderHazirlikTakibatDetail();
      });
    }
  } else {
    if (waBtn) waBtn.classList.remove("hidden");
  }
};

const _origTapHzEzber69 = onHazirlikEzberTapAutoSave54;
onHazirlikEzberTapAutoSave54 = function (hs, opt) {
  const dateStr = currentEzberDate || getTodayISO();
  const cl = getClosedDayInfo69(selectedEzberGroupFilter || "ALL", dateStr);
  if (cl) {
    showToast(`${cl.badge} — Bu tarihte giriş kapalıdır.`);
    return;
  }
  return _origTapHzEzber69(hs, opt);
};

const _origExecHzEzberSave69 = executeHazirlikEzberSave;
executeHazirlikEzberSave = async function (records, totalCount, isManual) {
  const dateStr = currentEzberDate || getTodayISO();
  const cl = getClosedDayInfo69(selectedEzberGroupFilter || "ALL", dateStr);
  if (cl) {
    if (isManual) showToast(`${cl.badge} — Bu tarihte kayıt yapılamaz.`);
    return;
  }
  return _origExecHzEzberSave69(records, totalCount, isManual);
};

// 1E) Namaz Page: Gentle Holiday/Pazar Notice Banner (non-blocking in case students stay at dorm)
const _origRenderNamaz69 = renderNamazPage;
renderNamazPage = function () {
  _origRenderNamaz69();
  const nDate = (namazDateInput && namazDateInput.value) || getTodayISO();
  const cl = getClosedDayInfo69(namazGroupFilter?.value || "ALL", nDate);
  const noteEl = $("namazHolidayNote69");
  if (!noteEl) return;
  if (cl) {
    noteEl.classList.remove("hidden");
    noteEl.innerHTML = `<span>${cl.icon} <strong>${escHtml(cl.kicker)} (${escHtml(cl.dateTr)})</strong> — Dersler kapalıdır; medresede kalan talebeler için namaz takibi isteğe bağlı açıktır.</span>`;
  } else {
    noteEl.classList.add("hidden");
    noteEl.innerHTML = "";
  }
};


// ============================================================================
// PART 2: 🏆 GRUP GRAFİK & SIRALAMA — MADİNG A4 PANOSU (PDF + HD FOTO + WA METNİ)
// ============================================================================
async function collectDashboardMadingData69() {
  const ym = (dashMonthInput && dashMonthInput.value) || getTodayISO().slice(0, 7);
  await loadHistoryIfNeeded(false).catch(() => {});
  if (!loadedMonthsSet.has(ym)) await ensureMonthLogsLoaded(ym, false).catch(() => {});
  const prevYm = shiftYearMonth64(ym, -1);
  if (!loadedMonthsSet.has(prevYm)) await ensureMonthLogsLoaded(prevYm, false).catch(() => {});

  const filterG = (dashGroupFilter && dashGroupFilter.value) || "ALL";
  const hafGroups = getHafizlikGroups();
  const targetGroups = filterG === "ALL" ? hafGroups : hafGroups.filter(g => g.id === filterG);

  const SHORT_MO = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const fmtSh = (mStr) => SHORT_MO[(Number(String(mStr || "").split("-")[1]) || 1) - 1] || mStr;

  let sumVerdi = 0, sumVermedi = 0, prevSumV = 0, prevSumN = 0;
  const grpRows = [];

  targetGroups.forEach(grp => {
    const gStudents = getStudentsByGroup(grp.id);
    let gVerdi = 0, gVermedi = 0, gPrevV = 0, gPrevN = 0;
    gStudents.forEach(st => {
      const c = computeMonthlyStatsForStudent(st, ym);
      gVerdi += c.verdi; gVermedi += c.vermedi;
      const pc = computeMonthlyStatsForStudent(st, prevYm);
      gPrevV += pc.verdi; gPrevN += pc.vermedi;
    });
    sumVerdi += gVerdi; sumVermedi += gVermedi;
    prevSumV += gPrevV; prevSumN += gPrevN;

    const tot = gVerdi + gVermedi;
    const pct = tot > 0 ? Math.round((gVerdi / tot) * 100) : 0;
    const pTot = gPrevV + gPrevN;
    const pPct = pTot > 0 ? Math.round((gPrevV / pTot) * 100) : null;
    const deltaPrev = (tot > 0 && pPct !== null) ? (pct - pPct) : null;

    const prevMoSet = [...new Set(
      monthlyHistory
        .filter(m => !String(m.group || "").startsWith("HZ::") && (m.group === grp.id || normName(m.group) === normName(grp.title)) && m.month < ym)
        .map(m => m.month)
    )].sort().slice(-2);

    const prevChips = [];
    prevMoSet.forEach(mKey => {
      const rowsM = monthlyHistory.filter(r => !String(r.group || "").startsWith("HZ::") && (r.group === grp.id || normName(r.group) === normName(grp.title)) && r.month === mKey);
      const sM = rowsM.reduce((a, b) => a + (b.verdi || 0), 0);
      const vM = rowsM.reduce((a, b) => a + (b.vermedi || 0), 0);
      if (sM + vM > 0) prevChips.push(`${fmtSh(mKey)} %${Math.round((sM / (sM + vM)) * 100)}`);
    });

    grpRows.push({
      id: grp.id, title: grp.title || grp.id, leader: grp.leader || "", flower: getGroupFlower(grp.id),
      stCount: gStudents.length, gVerdi, gVermedi, tot, pct, deltaPrev, prevChips
    });
  });
  grpRows.sort((a, b) => (b.pct - a.pct) || (b.gVerdi - a.gVerdi));

  const poolStudents = filterG === "ALL" ? students : getStudentsByGroup(filterG);
  const ranked = poolStudents
    .map(st => {
      const c = computeMonthlyStatsForStudent(st, ym);
      const denom = c.verdi + c.vermedi;
      const pct = denom > 0 ? Math.round((c.verdi / denom) * 100) : 0;
      return {
        id: st.id, name: st.name, group: st.group, photoUrl: st.photoUrl || "",
        verdi: c.verdi, vermedi: c.vermedi, denom, pct,
        consistency: denom > 0 ? c.verdi / denom : 0,
        isFull: c.verdi > 0 && c.vermedi === 0
      };
    })
    .sort((a, b) => (b.verdi - a.verdi) || (b.consistency - a.consistency) || (a.vermedi - b.vermedi));

  const totalAll = sumVerdi + sumVermedi;
  const overallPct = totalAll > 0 ? Math.round((sumVerdi / totalAll) * 100) : 0;
  const prevTotalAll = prevSumV + prevSumN;
  const prevOverallPct = prevTotalAll > 0 ? Math.round((prevSumV / prevTotalAll) * 100) : null;
  const overallDelta = (totalAll > 0 && prevOverallPct !== null) ? (overallPct - prevOverallPct) : null;
  const fullStarsCount = ranked.filter(r => r.isFull).length;
  const selectedGrpObj = filterG === "ALL" ? null : hafGroups.find(g => g.id === filterG);

  return {
    ym,
    monthLabel: formatYearMonthTr64(ym),
    prevMonthLabel: formatYearMonthTr64(prevYm),
    filterG,
    scopeTitle: selectedGrpObj ? `${selectedGrpObj.title} Grubu` : "Tüm Hafızlık Grupları",
    sumVerdi, sumVermedi, totalAll, overallPct, prevOverallPct, overallDelta,
    fullStarsCount, grpRows, ranked,
    printDateTr: formatTurkishDate(getTodayISO())
  };
}

function buildDashboardWaCaption69(d) {
  const deltaLine = d.overallDelta !== null
    ? `${d.overallDelta >= 0 ? "📈 +" : "📉 "}${d.overallDelta}% (${d.prevMonthLabel}: %${d.prevOverallPct})`
    : "📊 Aylık Özet";

  const lines = [
    `🏆 *JHENAİDAH FARUKİYE • GRUP GRAFİK & İSTİKAMET SIRALAMASI*`,
    `🗓️ *Dönem:* ${d.monthLabel} (${d.scopeTitle})`,
    ``,
    `✅ *Genel Başarı:* *%${d.overallPct}* (${d.sumVerdi} Verdi • ${d.sumVermedi} Vermedi)`,
    `${deltaLine}`,
    `🌟 *%100 Tam Kadro Yıldızlar:* ${d.fullStarsCount} Talebe`,
    ``,
    `📈 *Grup Sıralaması:*`
  ];
  d.grpRows.forEach((g, idx) => {
    const medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : `${idx + 1}.`));
    const dStr = g.deltaPrev !== null ? ` (${g.deltaPrev >= 0 ? "+" : ""}${g.deltaPrev}%)` : "";
    lines.push(`${medal} *${g.title}:* %${g.pct}${dStr} — ${g.gVerdi}/${g.tot} Verdi`);
  });

  const top3 = d.ranked.slice(0, 3).filter(x => x.verdi > 0);
  if (top3.length) {
    lines.push(``, `👑 *En İstiqomah İlk 3 Talebe:*`);
    top3.forEach((st, i) => {
      const m = i === 0 ? "🥇" : (i === 1 ? "🥈" : "🥉");
      lines.push(`${m} *${st.name}* (${st.group}) — ✅ ${st.verdi} • %${st.pct}`);
    });
  }
  lines.push(``, `🖼️ _Detaylı grafik ve tam talebe sıralaması ekteki mading panosundadır._`);
  return lines.join("\n");
}

function buildDashboardMadingPagesHtml69(d, logoDataUrl) {
  const logoHtml = logoDataUrl
    ? `<img src="${logoDataUrl}" alt="DAİMİ" style="width:58px;height:58px;border-radius:13px;border:2.2px solid #c7993b;background:#fffdf7;object-fit:contain;padding:2px;" />`
    : `<div style="width:58px;height:58px;border-radius:13px;border:2.2px solid #c7993b;background:#fffdf7;color:#0a2640;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;">DAİMİ</div>`;

  // Dynamically calculate how many ranked rows fit cleanly on Page 1 after Top-3 podium
  // (4 groups = ~215px, so 12-14 rows in 2 columns = 6-7 rows tall fits comfortably with generous breathing room!)
  const page1RankLimit = d.grpRows.length <= 4 ? 14 : (d.grpRows.length <= 6 ? 10 : 8);
  const top3 = d.ranked.slice(0, 3).filter(x => x.verdi > 0);
  const hasPodium = top3.length >= 2;
  const startAfterPod = hasPodium ? 3 : 0;
  const page1Rest = d.ranked.slice(startAfterPod, startAfterPod + page1RankLimit);
  const page2Rest = d.ranked.slice(startAfterPod + page1RankLimit);
  const totalPages = page2Rest.length > 0 ? 2 : 1;

  // Mini SVG Ring for Hero
  const circ = 2 * Math.PI * 30; // 188.5
  const dashOff = (circ * (1 - d.overallPct / 100)).toFixed(1);
  const deltaBadge = d.overallDelta !== null
    ? `<span style="display:inline-block;margin-top:3px;padding:2px 8px;border-radius:99px;font-size:9.5px;font-weight:900;background:${d.overallDelta >= 0 ? "#dcfce7" : "#ffedd5"};color:${d.overallDelta >= 0 ? "#166534" : "#9a3412"};border:1px solid ${d.overallDelta >= 0 ? "#86efac" : "#fdba74"};">${d.overallDelta >= 0 ? "▲ +" : "▼ "}${d.overallDelta}% (${escHtml(d.prevMonthLabel.split(" ")[0])})</span>`
    : "";

  // Group Horizontal Bars HTML
  const grpBarsHtml = d.grpRows.map((g, idx) => {
    const medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : `${idx + 1}.`));
    const isTop = idx === 0;
    const barGrad = isTop
      ? "linear-gradient(90deg,#065f46 0%,#10b981 55%,#d99b26 100%)"
      : "linear-gradient(90deg,#0a2640 0%,#14638c 58%,#c7993b 100%)";
    const pctBg = g.pct >= 85 ? "#065f46" : (g.pct < 70 && g.tot > 0 ? "#9a3412" : "#0a2640");
    const trendTxt = [
      ...g.prevChips,
      g.deltaPrev !== null ? `${g.deltaPrev >= 0 ? "▲ +" : "▼ "}${g.deltaPrev}%` : ""
    ].filter(Boolean).join(" • ");

    return `<div style="padding:7px 11px;border-radius:10px;background:${isTop ? "linear-gradient(135deg,#fffef6,#fbf3dc)" : "#ffffff"};border:${isTop ? "1.6px solid #c7993b" : "1.2px solid #e5d8b8"};margin-bottom:6px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
        <div style="display:flex;align-items:center;gap:7px;">
          <span style="font-size:15px;">${medal}</span>
          <strong style="font-size:12.5px;color:#0a2640;">${escHtml(g.flower)} ${escHtml(g.title)}</strong>
          <span style="font-size:10px;font-weight:700;color:#64748b;">(${escHtml(g.leader || "Hoca")} • ${g.stCount} Talebe)</span>
        </div>
        <div style="display:flex;align-items:center;gap:7px;">
          <span style="font-size:10px;font-weight:700;color:#475569;">✅ ${g.gVerdi} • ❌ ${g.gVermedi}${trendTxt ? ` &nbsp;|&nbsp; ${escHtml(trendTxt)}` : ""}</span>
          <span style="padding:2px 9px;border-radius:99px;background:${pctBg};color:#fffdf7;font-size:11.5px;font-weight:900;">%${g.pct}</span>
        </div>
      </div>
      <div style="height:9px;border-radius:99px;background:#ece4cf;overflow:hidden;">
        <div style="height:100%;width:${g.pct}%;border-radius:99px;background:${barGrad};"></div>
      </div>
    </div>`;
  }).join("");

  // Top-3 Gala Podium HTML
  let podiumHtml = "";
  if (hasPodium) {
    const order = [];
    if (top3[1]) order.push({ item: top3[1], medal: "🥈 2. SIRA", isFirst: false, brd: "#cbd5e1" });
    if (top3[0]) order.push({ item: top3[0], medal: "👑 1. ŞAMPİYON", isFirst: true, brd: "#fde047" });
    if (top3[2]) order.push({ item: top3[2], medal: "🥉 3. SIRA", isFirst: false, brd: "#fb923c" });
    podiumHtml = `<div style="display:flex;align-items:flex-end;gap:10px;padding:10px 12px;border-radius:13px;background:linear-gradient(155deg,#081e36 0%,#10385e 60%,#081e36 100%);border:1.8px solid #c7993b;margin-bottom:9px;">
      ${order.map(({ item, medal, isFirst, brd }) => `
        <div style="flex:${isFirst ? "1.18" : "1"};text-align:center;padding:${isFirst ? "10px 8px" : "8px 6px"};border-radius:11px;background:${isFirst ? "linear-gradient(180deg,rgba(253,224,71,0.22),rgba(199,153,59,0.10))" : "rgba(255,255,255,0.09)"};border:1.5px solid ${brd};color:#fffdf7;">
          <div style="font-size:10px;font-weight:900;color:${isFirst ? "#fde047" : "#e2e8f0"};letter-spacing:0.6px;">${medal}</div>
          <div style="font-size:${isFirst ? "14px" : "12.5px"};font-weight:900;color:#ffffff;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(item.name)}</div>
          <div style="font-size:10px;font-weight:700;color:#fde68a;margin-top:1px;">${escHtml(item.group)}</div>
          <div style="display:inline-block;margin-top:5px;padding:2px 9px;border-radius:99px;background:rgba(16,185,129,0.28);border:1px solid #6ee7b7;color:#d1fae5;font-size:10.5px;font-weight:900;">✅ ${item.verdi} • ❌ ${item.vermedi} • %${item.pct}</div>
        </div>
      `).join("")}
    </div>`;
  }

  const renderRankChipRow = (item, rankNum) => {
    const pctBg = item.isFull ? "#065f46" : (item.pct < 70 && item.denom > 0 ? "#c2410c" : "#0a2640");
    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5.5px 9px;border-radius:8px;background:${item.isFull ? "#f6fdf8" : "#ffffff"};border:1px solid ${item.isFull ? "#a7f3d0" : "#e5d8b8"};">
      <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
        <span style="min-width:22px;height:22px;border-radius:6px;background:#0a2640;color:#fde68a;font-size:10px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${rankNum}</span>
        <div style="min-width:0;flex:1;">
          <div style="font-size:11px;font-weight:900;color:#0a2640;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(item.name)}</div>
          <div style="font-size:9px;font-weight:700;color:#64748b;">${escHtml(item.group)}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
        <span style="font-size:9.5px;font-weight:800;color:#334155;">✅${item.verdi} ❌${item.vermedi}</span>
        <span style="padding:2px 7px;border-radius:99px;background:${pctBg};color:#ffffff;font-size:9.5px;font-weight:900;">%${item.pct}</span>
      </div>
    </div>`;
  };

  const footerHtml = (pg) => `<div style="margin-top:auto;padding-top:6px;">
    <div style="background:#0a2640;color:#fde68a;border:1.5px solid #c7993b;border-radius:9px;padding:7px 12px;text-align:center;margin-bottom:5px;font-size:11px;font-weight:700;">
      Hadis-i Şerif: “Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir.” (Buhârî)
    </div>
    <div style="display:flex;justify-content:space-between;font-size:9.8px;font-weight:700;color:#64748b;">
      <span>Jhenaidah Farukiye Medresesi • Grafik &amp; Sıralama Mading Panosu (A4)</span>
      <span>Sayfa ${pg}/${totalPages} • ${escHtml(d.printDateTr)}</span>
    </div>
  </div>`;

  // PAGE 1 HTML
  const page1Html = `<div style="width:794px;height:1123px;overflow:hidden;box-sizing:border-box;padding:18px 22px 14px;background:linear-gradient(180deg,#fffdf7 0%,#f9f4e6 100%);color:#18232e;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;border:6px double #c7993b;">
    <!-- HEADER -->
    <div style="position:relative;overflow:hidden;background:linear-gradient(145deg,#0a2640 0%,#12436b 65%,#0a2640 100%);color:#fffdf7;border:2.2px solid #c7993b;border-radius:14px;padding:12px 16px;margin-bottom:10px;">
      <div style="position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#c7993b,#fff4d2,#c7993b);"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${logoHtml}
          <div>
            <div style="font-size:9.5px;font-weight:800;letter-spacing:1.8px;color:#e5ce9a;">JHENAİDAH FARUKİYE • MADİNG RESMİ PANOSU</div>
            <div style="font-family:'Playfair Display',Georgia,serif;font-size:24px;font-weight:800;color:#ffffff;line-height:1.1;">Grup Grafik &amp; İstikamet Sıralaması</div>
            <div style="font-size:11.5px;font-weight:700;color:#fde68a;margin-top:2px;">${escHtml(d.monthLabel)} • ${escHtml(d.scopeTitle)}</div>
          </div>
        </div>
        <div style="text-align:right;background:rgba(255,255,255,0.12);border:1.4px solid rgba(229,206,154,0.6);border-radius:9px;padding:6px 11px;">
          <div style="font-size:9px;font-weight:800;color:#e5ce9a;">SAYFA 1/${totalPages}</div>
          <div style="font-size:12px;font-weight:900;color:#ffffff;margin-top:1px;">${escHtml(d.monthLabel)}</div>
          <div style="font-size:9.5px;color:#e5ce9a;">${escHtml(d.printDateTr)}</div>
        </div>
      </div>
    </div>

    <!-- 4-KPI EXECUTIVE STRIP -->
    <div style="display:grid;grid-template-columns:1.25fr 1fr 1fr 1fr;gap:9px;margin-bottom:10px;">
      <div style="display:flex;align-items:center;gap:10px;background:#ffffff;border:1.6px solid #c7993b;border-radius:12px;padding:8px 11px;">
        <div style="position:relative;width:64px;height:64px;flex-shrink:0;">
          <svg width="64" height="64" viewBox="0 0 72 72" style="transform:rotate(-90deg);">
            <circle cx="36" cy="36" r="30" fill="none" stroke="#e5dec9" stroke-width="7"></circle>
            <circle cx="36" cy="36" r="30" fill="none" stroke="#0a2640" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff}"></circle>
          </svg>
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;color:#0a2640;">%${d.overallPct}</div>
        </div>
        <div>
          <div style="font-size:9.5px;font-weight:900;color:#64748b;">GENEL BAŞARI</div>
          <div style="font-size:13px;font-weight:900;color:#0a2640;">${d.sumVerdi}/${d.totalAll} Ders</div>
          ${deltaBadge}
        </div>
      </div>
      <div style="background:#ffffff;border:1.4px solid #a7f3d0;border-top:4px solid #10b981;border-radius:12px;padding:9px 8px;text-align:center;">
        <div style="font-size:9.5px;font-weight:800;color:#065f46;">TOPLAM VERDİ</div>
        <div style="font-size:25px;font-weight:900;color:#047857;line-height:1.15;margin-top:2px;">${d.sumVerdi}</div>
        <div style="font-size:9.5px;font-weight:700;color:#64748b;">Başarılı Ders</div>
      </div>
      <div style="background:#ffffff;border:1.4px solid #fecdd3;border-top:4px solid #e11d48;border-radius:12px;padding:9px 8px;text-align:center;">
        <div style="font-size:9.5px;font-weight:800;color:#9f1239;">TOPLAM VERMEDİ</div>
        <div style="font-size:25px;font-weight:900;color:#be123c;line-height:1.15;margin-top:2px;">${d.sumVermedi}</div>
        <div style="font-size:9.5px;font-weight:700;color:#64748b;">Eksik Ders</div>
      </div>
      <div style="background:#fffbeb;border:1.4px solid #fcd34d;border-top:4px solid #d99b26;border-radius:12px;padding:9px 8px;text-align:center;">
        <div style="font-size:9.5px;font-weight:800;color:#92400e;">%100 TAM KADRO</div>
        <div style="font-size:25px;font-weight:900;color:#b45309;line-height:1.15;margin-top:2px;">${d.fullStarsCount}</div>
        <div style="font-size:9.5px;font-weight:700;color:#78350f;">Sıfır Zayiat Yıldız</div>
      </div>
    </div>

    <!-- GROUP CHART SECTION -->
    <div style="background:#ffffff;border:1.6px solid #d9c593;border-radius:13px;padding:9px 12px 5px;margin-bottom:10px;">
      <div style="font-size:12px;font-weight:900;color:#0a2640;letter-spacing:0.5px;margin-bottom:7px;padding-bottom:5px;border-bottom:1.4px dashed #e2d5b2;display:flex;justify-content:space-between;">
        <span>📈 GRUP GELİŞİM GRAFİĞİ &amp; SIRALAMASI</span>
        <span style="color:#64748b;font-size:10.5px;">${d.grpRows.length} Grup • Başarı Sıralı</span>
      </div>
      ${grpBarsHtml || `<div style="text-align:center;color:#64748b;padding:10px;font-size:11.5px;">Grup verisi yok.</div>`}
    </div>

    <!-- TOP-3 PODIUM + LEADERBOARD GRID -->
    <div style="background:#ffffff;border:1.6px solid #d9c593;border-radius:13px;padding:9px 12px 10px;margin-bottom:8px;">
      <div style="font-size:12px;font-weight:900;color:#0a2640;letter-spacing:0.5px;margin-bottom:7px;display:flex;justify-content:space-between;">
        <span>🥇 EN İSTİQOMAH &amp; FULL TALEBE SIRALAMASI</span>
        <span style="color:#64748b;font-size:10.5px;">Toplam ${d.ranked.length} Talebe</span>
      </div>
      ${podiumHtml}
      ${page1Rest.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        ${page1Rest.map((it, idx) => renderRankChipRow(it, startAfterPod + idx + 1)).join("")}
      </div>` : ""}
    </div>

    ${footerHtml(1)}
  </div>`;

  const pages = [page1Html];

  // PAGE 2 HTML (only if > 17 students, renders remaining students cleanly in 2 columns!)
  if (page2Rest.length > 0) {
    const startRank2 = startAfterPod + page1RankLimit + 1;
    const page2Html = `<div style="width:794px;height:1123px;overflow:hidden;box-sizing:border-box;padding:18px 22px 14px;background:linear-gradient(180deg,#fffdf7 0%,#f9f4e6 100%);color:#18232e;font-family:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;border:6px double #c7993b;">
      <div style="background:linear-gradient(145deg,#0a2640 0%,#12436b 65%,#0a2640 100%);color:#fffdf7;border:2px solid #c7993b;border-radius:13px;padding:11px 16px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:11px;">
          ${logoHtml}
          <div>
            <div style="font-size:9.5px;font-weight:800;letter-spacing:1.6px;color:#e5ce9a;">JHENAİDAH FARUKİYE • İSTİKAMET SIRALAMASI (DEVAMI)</div>
            <div style="font-family:'Playfair Display',Georgia,serif;font-size:21px;font-weight:800;color:#ffffff;">${escHtml(d.monthLabel)} • ${escHtml(d.scopeTitle)}</div>
          </div>
        </div>
        <span style="padding:5px 11px;border-radius:8px;background:rgba(255,255,255,0.14);border:1px solid #e5ce9a;font-size:11px;font-weight:800;color:#fde68a;">Sayfa 2/2</span>
      </div>

      <div style="background:#ffffff;border:1.6px solid #d9c593;border-radius:13px;padding:12px;margin-bottom:10px;">
        <div style="font-size:12px;font-weight:900;color:#0a2640;margin-bottom:9px;padding-bottom:6px;border-bottom:1.4px dashed #e2d5b2;">
          🏅 TALEBE SIRALAMASI (#${startRank2} – #${d.ranked.length})
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
          ${page2Rest.map((it, idx) => renderRankChipRow(it, startRank2 + idx)).join("")}
        </div>
      </div>

      ${footerHtml(2)}
    </div>`;
    pages.push(page2Html);
  }

  return pages;
}

async function openDashboardMadingModal69(triggerBtn) {
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = "⏳ Mading Panosu Hazırlanıyor..."; }
  try {
    const d = await collectDashboardMadingData69();
    await ensurePdfLibsLoaded();
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
    const logoDataUrl = await loadLogoDataUrl();
    const pagesHtml = buildDashboardMadingPagesHtml69(d, logoDataUrl);

    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
    document.body.appendChild(host);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    const previewImgs = [];
    const pngBlobs = [];

    try {
      for (let i = 0; i < pagesHtml.length; i++) {
        host.innerHTML = pagesHtml[i];
        const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.6, useCORS: true, backgroundColor: "#fffdf7", width: 794, height: 1123 });
        const imgData = canvas.toDataURL("image/jpeg", 0.98);
        previewImgs.push(imgData);
        const pngBlob = await canvasToPngBlob(canvas);
        if (pngBlob) pngBlobs.push(pngBlob);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "NONE");
      }
    } finally {
      host.remove();
    }

    const scopeSlug = d.filterG === "ALL" ? "Tum_Gruplar" : d.filterG.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]+/g, "_");
    const baseName = `Jhenaidah_Farukiye_Grafik_Siralama_${scopeSlug}_${d.ym}`;
    _lastGeneratedPdfBlob = pdf.output("blob");
    _lastGeneratedPdfName = `${baseName}.pdf`;
    _lastGeneratedImageBlobs = pngBlobs;
    _lastGeneratedImageBaseName = baseName;

    if ($("weeklyPdfModalTitle")) $("weeklyPdfModalTitle").textContent = `🏆 ${d.monthLabel} • Grafik & Sıralama Mading Panosu`;
    if ($("weeklyPdfPreviewWrap")) {
      $("weeklyPdfPreviewWrap").innerHTML = previewImgs.map((src, i) => `<img src="${src}" alt="Grafik Pano Sayfa ${i + 1}" class="pdf-preview-img" />`).join("");
    }
    if ($("weeklyWaCaptionInput")) $("weeklyWaCaptionInput").value = buildDashboardWaCaption69(d);
    $("weeklyPdfModal").classList.remove("hidden");
  } catch (err) {
    showToast("⚠️ Mading panosu oluşturulamadı: " + (err.message || err));
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = "🖼️ Grafik & Sıralama Mading Panosu (A4 PDF • HD Foto • WA)"; }
  }
}

if ($("dashMadingPosterBtn69")) {
  $("dashMadingPosterBtn69").addEventListener("click", () => void openDashboardMadingModal69($("dashMadingPosterBtn69")));
}


// ============================================================================
// v=ist70 MASTER STABILITY & WORKFLOW UPGRADE:
// 1) 2-STAGE 20:00 AUTO-VERMEDİ REMINDER (ALL NEVİ: Hafızlık, Hazırlık, Daimi)
// 2) SINGLE-FLIGHT AUTO-SAVE QUEUE (Anti-race, retry + backoff, flush on exit)
// 3) HAFIZLIK ÖZETİ 4:5 LUXURY POSTER (PNG HD + WA Text + Laptop Image-First)
// 4) İŞLEMLER LIVE QUEUE STATUS & FLUSH CONTROL
// ============================================================================

const _autoSaveQueue70 = { busy: false, retryCount: 0, lastStatus: "ok", lastText: "⚡ Auto-Save Queue: ✓ Senkron" };

function updateQueueBadge70(state, text) {
  _autoSaveQueue70.lastStatus = state;
  _autoSaveQueue70.lastText = text;
  const el = $("isl70QueueBadge");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("is-busy", state === "busy");
  el.classList.toggle("is-err", state === "err");
}

const _origFlushGunluk70 = flushPendingGunlukAutoSave51;
flushPendingGunlukAutoSave51 = async function () {
  if (_autoSaveQueue70.busy) {
    clearTimeout(_gunlukAutoSaveTimer50);
    _gunlukAutoSaveTimer50 = setTimeout(() => { void flushPendingGunlukAutoSave51(); }, 650);
    return;
  }
  _autoSaveQueue70.busy = true;
  updateQueueBadge70("busy", "⚡ Auto-Save Queue: Kaydediliyor...");
  try {
    await _origFlushGunluk70();
    _autoSaveQueue70.retryCount = 0;
    updateQueueBadge70("ok", "⚡ Auto-Save Queue: ✓ Senkron");
  } catch (err) {
    _autoSaveQueue70.retryCount++;
    const delay = Math.min(8000, 1200 * Math.pow(2, Math.min(3, _autoSaveQueue70.retryCount - 1)));
    updateQueueBadge70("err", `⚠️ Auto-Save Retry (${_autoSaveQueue70.retryCount})...`);
    clearTimeout(_gunlukAutoSaveTimer50);
    _gunlukAutoSaveTimer50 = setTimeout(() => { void flushPendingGunlukAutoSave51(); }, delay);
  } finally {
    _autoSaveQueue70.busy = false;
  }
};

const _origOnTapGunluk70 = onGunlukStatusTapAutoSave50;
onGunlukStatusTapAutoSave50 = function (st, opt) {
  updateQueueBadge70("busy", "⚡ Auto-Save Queue: Beklemede...");
  _origOnTapGunluk70(st, opt);
  if (_gunlukAutoSaveTimer50) {
    clearTimeout(_gunlukAutoSaveTimer50);
    _gunlukAutoSaveTimer50 = setTimeout(() => { void flushPendingGunlukAutoSave51(); }, 650);
  }
};

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    if (_gunlukAutoSaveTimer50) void flushPendingGunlukAutoSave51();
    if (_hzEzberAutoTimer54) void flushPendingHazirlikEzberAutoSave54();
  }
});

if ($("isl70FlushNowBtn")) {
  $("isl70FlushNowBtn").addEventListener("click", () => {
    if (!_gunlukAutoSaveTimer50 && _pendingGunlukMeta51) {
      _gunlukAutoSaveTimer50 = setTimeout(() => {}, 10);
    }
    void flushPendingGunlukAutoSave51();
    void flushPendingHazirlikEzberAutoSave54();
    showToast("↺ Senkronizasyon tetiklendi");
  });
}

let _lastReminderStage70 = "";
function checkTwoStageCutoffReminder70() {
  const now = new Date();
  const todayStr = getTodayISO();
  if (getClosedDayInfo69("ALL", todayStr)) {
    const b = $("islemlerReminderBanner70");
    if (b) b.classList.add("hidden");
    return;
  }
  const minsNow = now.getHours() * 60 + now.getMinutes();
  let stage = "";
  if (minsNow >= 1190 && minsNow <= 1205) stage = "stage2";
  else if (minsNow >= 1155 && minsNow < 1190) stage = "stage1";

  const hafSum = computeTodayHafizlikSummary(todayStr);
  const hzSum = computeTodayHazirlikEzberSummary(todayStr);
  const pendingHaf = Math.max(0, (hafSum.eligible || 0) - (hafSum.verdi || 0) - (hafSum.vermedi || 0));
  const pendingHz = Math.max(0, (hzSum.eligible || 0) - (hzSum.verdi || 0) - (hzSum.vermedi || 0));
  const hasPending = (pendingHaf + pendingHz) > 0;

  const banner = $("islemlerReminderBanner70");
  if (banner) {
    if (stage && hasPending) {
      banner.classList.remove("hidden");
      banner.classList.toggle("is-urgent", stage === "stage2");
      banner.textContent = stage === "stage2"
        ? `🚨 SON 10 DAKİKA (20:00 Auto-Vermedi)! Eksik: Hafızlık ${pendingHaf} • Hazırlık ${pendingHz} — Hemen tamamlayın!`
        : `⏰ HATIRLATMA (20:00 Auto-Vermedi): Tüm bölümlerde eksik dersleri girin (Hafızlık: ${pendingHaf}, Hazırlık: ${pendingHz}).`;
    } else {
      banner.classList.add("hidden");
    }
  }

  const key = `${todayStr}__${stage}`;
  if (stage && hasPending && _lastReminderStage70 !== key && currentPin) {
    _lastReminderStage70 = key;
    const msg = stage === "stage2"
      ? `🚨 20:00 Auto-Vermedi'ye 10 dk! Hafızlık (${pendingHaf}) & Hazırlık (${pendingHz}) eksik.`
      : `⏰ 20:00 Auto-Vermedi hatırlatması: Tüm nevi ders girişlerini kontrol edin.`;
    showToast(msg);
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification("Jhenaidah Farukiye • 20:00 Hatırlatma", { body: msg });
      }
    } catch (_) {}
  }
}
setInterval(checkTwoStageCutoffReminder70, 45000);
setTimeout(checkTwoStageCutoffReminder70, 2500);

function buildHafizlikOzetPosterHtml70(st, ym, logoDataUrl) {
  const grp = getGroupObj(st.group);
  const stats = computeMonthlyStatsForStudent(st, ym);
  const tot = Math.max(1, (stats.verdi || 0) + (stats.vermedi || 0));
  const pct = Math.min(100, Math.round(((stats.verdi || 0) / tot) * 100));
  const circ = 2 * Math.PI * 66;
  const off = (circ * (1 - pct / 100)).toFixed(1);
  const logoImg = logoDataUrl
    ? `<img src="${logoDataUrl}" alt="DAİMİ" style="width:52px;height:52px;border-radius:50%;border:2px solid #c7993b;background:#fffdf7;object-fit:contain;padding:2px;" />`
    : "";

  return `<div style="width:880px;height:1100px;box-sizing:border-box;padding:34px;background:linear-gradient(180deg,#0a2640 0%,#0f3558 100%);font-family:'Hind Siliguri','Outfit',sans-serif;display:flex;">
    <div style="flex:1;border-radius:28px;background:linear-gradient(180deg,#fffdf7 0%,#f7f0dc 100%);border:4px solid #c7993b;padding:32px 36px;display:flex;flex-direction:column;justify-content:space-between;position:relative;">
      <div style="text-align:center;border-bottom:2px solid #e2d4ae;padding-bottom:18px;">
        <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px;">
          ${logoImg}
          <div style="text-align:left;">
            <div style="font-family:'Outfit',sans-serif;font-size:26px;font-weight:900;color:#0a2640;letter-spacing:1px;">JHENAİDAH FARUKİYE</div>
            <div style="font-size:13px;font-weight:800;color:#92400e;">HAFIZLIK ÖZETİ • ${escHtml(formatYearMonthTr64(ym))}</div>
          </div>
        </div>
        <div style="display:inline-block;padding:6px 22px;border-radius:99px;background:#0a2640;color:#fde68a;font-size:16px;font-weight:800;">মাসিক পড়া মূল্যায়ন প্রতিবেদন</div>
      </div>

      <div style="text-align:center;margin:14px 0;">
        <div style="font-size:32px;font-weight:900;color:#0a2640;">${escHtml(st.name)}</div>
        <div style="font-size:16px;font-weight:700;color:#475569;margin-top:4px;">${escHtml((grp && grp.title) || st.group)} • Cüz ${escHtml(String(st.juz || 1))} • Tur ${escHtml(String(st.tur || 1))}</div>
      </div>

      <div style="display:flex;justify-content:center;margin:8px 0;">
        <div style="position:relative;width:176px;height:176px;">
          <svg width="176" height="176" viewBox="0 0 160 160" style="transform:rotate(-90deg);">
            <circle cx="80" cy="80" r="66" fill="none" stroke="#e5dec9" stroke-width="14"></circle>
            <circle cx="80" cy="80" r="66" fill="none" stroke="#0f766e" stroke-width="14" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off}"></circle>
          </svg>
          <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <div style="font-size:42px;font-weight:900;color:#0a2640;line-height:1;">%${pct}</div>
            <div style="font-size:13px;font-weight:800;color:#64748b;margin-top:4px;">Verdi Oranı</div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:12px 0;">
        <div style="background:#ffffff;border:2px solid #86efac;border-radius:18px;padding:16px 10px;text-align:center;">
          <div style="font-size:13px;font-weight:800;color:#166534;">VERDİ</div>
          <div style="font-size:36px;font-weight:900;color:#047857;line-height:1.15;">${stats.verdi || 0}</div>
        </div>
        <div style="background:#ffffff;border:2px solid #fca5a5;border-radius:18px;padding:16px 10px;text-align:center;">
          <div style="font-size:13px;font-weight:800;color:#991b1b;">VERMEDİ</div>
          <div style="font-size:36px;font-weight:900;color:#b91c1c;line-height:1.15;">${stats.vermedi || 0}</div>
        </div>
        <div style="background:#ffffff;border:2px solid #fde68a;border-radius:18px;padding:16px 10px;text-align:center;">
          <div style="font-size:13px;font-weight:800;color:#92400e;">İZİN / HUSUSİ</div>
          <div style="font-size:36px;font-weight:900;color:#b45309;line-height:1.15;">${stats.hususi || 0}</div>
        </div>
      </div>

      <div style="background:#0a2640;color:#fde68a;border-radius:16px;padding:14px 20px;text-align:center;font-size:15px;font-weight:700;">
        ঝিনাইদহ ফারুকিয়া • সম্মানিত অভিভাবকের প্রতি শ্রদ্ধাভরে নিবেদিত
      </div>
    </div>
  </div>`;
}

if ($("hafizlikOzetPosterBtn70")) {
  $("hafizlikOzetPosterBtn70").addEventListener("click", async () => {
    const st = students.find(s => String(s.id) === String(selectedRaporStudentId));
    if (!st) { showToast("⚠️ Önce bir talebe seçin."); return; }
    const ym = selectedRaporMonth || getTodayISO().slice(0, 7);
    const btn = $("hafizlikOzetPosterBtn70");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Hazırlanıyor..."; }
    try {
      await ensurePdfLibsLoaded();
      const logoUrl = await loadLogoDataUrl();
      const host = document.createElement("div");
      host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;pointer-events:none;";
      document.body.appendChild(host);
      host.innerHTML = buildHafizlikOzetPosterHtml70(st, ym, logoUrl);
      const canvas = await window.html2canvas(host.firstElementChild, { scale: 2.0, useCORS: true, backgroundColor: "#0a2640", width: 880, height: 1100 });
      host.remove();
      const imgData = canvas.toDataURL("image/jpeg", 0.96);
      const pngBlob = await canvasToPngBlob(canvas);

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      pdf.addImage(imgData, "JPEG", 12, 22, 186, 232.5, undefined, "NONE");

      const safeNm = st.name.replace(/[^a-zA-Z0-9ğüşöçıİĞÜŞÖÇ]+/g, "_").slice(0, 28) || "Talebe";
      _lastGeneratedPdfBlob = pdf.output("blob");
      _lastGeneratedPdfName = `Hafizlik_Ozeti_${safeNm}_${ym}.pdf`;
      _lastGeneratedImageBlobs = pngBlob ? [pngBlob] : [];
      _lastGeneratedImageBaseName = `Hafizlik_Ozeti_${safeNm}_${ym}`;

      if ($("weeklyPdfModalTitle")) $("weeklyPdfModalTitle").textContent = `🖼️ ${st.name} • Hafızlık Özeti (4:5)`;
      if ($("weeklyPdfPreviewWrap")) $("weeklyPdfPreviewWrap").innerHTML = `<img src="${imgData}" alt="Hafızlık Özeti" class="pdf-preview-img" />`;
      if ($("weeklyWaCaptionInput")) $("weeklyWaCaptionInput").value = buildBengaliParentReport(st, ym);
      $("weeklyPdfModal").classList.remove("hidden");
    } catch (err) {
      showToast("⚠️ Özet posteri oluşturulamadı: " + (err.message || err));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🖼️ Özet Foto & WA (4:5)"; }
    }
  });
}
