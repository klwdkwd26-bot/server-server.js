/* RV_BUILD 39 — Smooth all-gift combo rain */
/* REAL VOICE \u2014 v38 (Firebase + Agora + Lucky Gifts Atomic Engine + Auto-Room) */
(function (global) {
  "use strict";

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyDyx4MBxvRM0L5FrrjVOfVePlKRSxGpMg4",
    authDomain: "real-voice-aec71.firebaseapp.com",
    databaseURL: "https://real-voice-aec71-default-rtdb.firebaseio.com",
    projectId: "real-voice-aec71",
    storageBucket: "real-voice-aec71.firebasestorage.app",
    messagingSenderId: "1051527775983",
    appId: "1:1051527775983:web:ae3794c162184fd56b7d1a"
  };

  var RTC_TOKEN_ENDPOINT = "https://real-voice-vercel-production.up.railway.app/rtc-token";
  var FALLBACK_TOKEN_URL = "https://real-voice-vercel-production.up.railway.app/rtc-token";
  var ECONOMY_API_BASE = "https://real-voice-vercel-production.up.railway.app";
  var AGORA_APP_ID = "6f2c4b10f8ef4c66934a76345b4579df"; /* App ID عام (ليس سر) — بيمنع مشكلة رجوع Certificate بدله من السيرفر */
  var FUNCTIONS_BASE = "https://us-central1-real-voice-aec71.cloudfunctions.net";

  var CONFIG = {
    storageKeyPrefix: "rv_state_v27_",
    guestStorageKey: "rv_guest_state_v27",
    guestSessionIdKey: "rv_guest_uid_v27",
    guestModeKey: "rv_guest_mode_v27",
    onboardDoneKeyPrefix: "rv_onboard_done_v27_",
    maxLevel: 100,
    xpPerLevel: 100,
    initialSpecialIdNumber: 1000001,
    maxSpecialIdNumber: 99999999,
    dmInitialLimit: 25,
    dmPageStep: 20,
    socialPageSize: 15,
    rateLimitWindowMs: 10000,
    rateLimitMaxActions: 15,
    badWords: ["\u0634\u062a\u064a\u0645\u0629", "\u0642\u0630\u0631", "\u062d\u0642\u064a\u0631", "\u063a\u0628\u064a", "\u0643\u0644\u0628", "\u062d\u0645\u0627\u0631"]
  };

  var VOICE_STATES = {
    DISCONNECTED: "DISCONNECTED",
    CONNECTING: "CONNECTING",
    CONNECTED: "CONNECTED",
    RECONNECTING: "RECONNECTING",
    FAILED: "FAILED"
  };

  var GIFT_COIN_PRICES = { heart: 10, rose: 25, crown: 150, car: 300, rocket: 500, diamond: 800, vip: 1500, castle: 3000 };
  var DEFAULT_GIFTS = [];
  /* تنسيق العملات: أرقام كاملة */
  function fmtCoins(n) {
    /* أرقام كاملة بدون اختصار (1000 تفضل 1000 ليس 1k) */
    n = Number(n) || 0; var sign = n < 0 ? "-" : "";
    return sign + String(Math.floor(Math.abs(n)));
  }

  /* \u0643\u062a\u0627\u0644\u0648\u062c \u0647\u062f\u0627\u064a\u0627 \u0627\u0644\u062d\u0638 \u0627\u0644\u0640 10 \u0627\u0644\u062b\u0627\u0628\u062a\u0629 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0645\u0639\u062a\u0645\u062f \u0648\u0623\u0635\u0648\u0644 SVG \u0645\u062d\u0644\u064a\u0629 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0627\u0633\u062a\u0628\u062f\u0627\u0644 */
  var LUCKY_GIFT_ASSETS = {
    lucky_star: '<svg viewBox="0 0 64 64" width="38" height="38"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><polygon points="32,6 39,23 58,24 43,36 48,55 32,45 16,55 21,36 6,24 25,23" fill="url(#lg1)" stroke="#fff7ed" stroke-width="2"/></svg>',
    lucky_rose: '<svg viewBox="0 0 64 64" width="38" height="38"><circle cx="32" cy="26" r="16" fill="#e11d48"/><circle cx="32" cy="24" r="10" fill="#fb7185"/><path d="M32 42 V58 M32 50 C22 46 18 40 24 38 M32 48 C42 44 46 38 40 36" stroke="#22c55e" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    lucky_gem: '<svg viewBox="0 0 64 64" width="38" height="38"><polygon points="20,10 44,10 56,26 32,56 8,26" fill="#06b6d4" stroke="#cffafe" stroke-width="2"/><polygon points="20,10 32,26 44,10" fill="#67e8f9"/><polygon points="8,26 32,26 32,56" fill="#0891b2"/></svg>',
    lucky_crown: '<svg viewBox="0 0 64 64" width="38" height="38"><path d="M10 46 L14 20 L26 32 L32 14 L38 32 L50 20 L54 46 Z" fill="#f59e0b" stroke="#fef3c7" stroke-width="2"/><rect x="10" y="46" width="44" height="8" rx="3" fill="#d97706"/></svg>',
    lucky_chest: '<svg viewBox="0 0 64 64" width="38" height="38"><rect x="10" y="24" width="44" height="28" rx="6" fill="#92400e" stroke="#fbbf24" stroke-width="2"/><path d="M10 26 C10 14 54 14 54 26 Z" fill="#b45309" stroke="#fbbf24" stroke-width="2"/><rect x="28" y="22" width="8" height="14" rx="2" fill="#fde047"/></svg>',
    lucky_rocket: '<svg viewBox="0 0 64 64" width="38" height="38"><path d="M32 8 C42 18 44 34 40 46 L24 46 C20 34 22 18 32 8 Z" fill="#f43f5e"/><circle cx="32" cy="26" r="5" fill="#e0f2fe"/><path d="M24 40 L14 50 L24 46 Z M40 40 L50 50 L40 46 Z" fill="#f59e0b"/></svg>',
    lucky_planet: '<svg viewBox="0 0 64 64" width="38" height="38"><circle cx="32" cy="32" r="16" fill="#8b5cf6"/><ellipse cx="32" cy="32" rx="28" ry="8" transform="rotate(-22 32 32)" fill="none" stroke="#38bdf8" stroke-width="4"/></svg>',
    lucky_palace: '<svg viewBox="0 0 64 64" width="38" height="38"><path d="M16 28 C16 16 48 16 48 28 Z" fill="#f59e0b"/><rect x="12" y="28" width="40" height="26" rx="3" fill="#7c3aed" stroke="#fde68a" stroke-width="2"/><rect x="27" y="38" width="10" height="16" rx="5" fill="#fde047"/></svg>',
    lucky_galaxy: '<svg viewBox="0 0 64 64" width="38" height="38"><circle cx="32" cy="32" r="22" fill="#1e1b4b"/><path d="M32 14 C46 14 50 32 38 42 C26 52 14 40 20 26 C24 18 36 20 36 30" fill="none" stroke="#e879f9" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="32" r="4" fill="#fef08a"/></svg>',
    lucky_diamond: '<svg viewBox="0 0 64 64" width="38" height="38"><polygon points="18,8 46,8 58,24 32,58 6,24" fill="#38bdf8" stroke="#ffffff" stroke-width="2"/><polygon points="18,8 32,24 46,8" fill="#bae6fd"/><polygon points="32,24 58,24 32,58" fill="#0284c7"/></svg>'
  };

  var DEFAULT_LUCKY_CATALOG = [
    { id: "lucky_star", nameAr: "\u0646\u062c\u0645\u0629 \u0627\u0644\u062d\u0638", price: 100, recipientReward: 10, maxSenderReward: 1000, sortOrder: 1, active: true },
    { id: "lucky_rose", nameAr: "\u0648\u0631\u062f\u0629 \u0627\u0644\u062d\u0638", price: 200, recipientReward: 20, maxSenderReward: 2000, sortOrder: 2, active: true },
    { id: "lucky_gem", nameAr: "\u062c\u0648\u0647\u0631\u0629 \u0627\u0644\u062d\u0638", price: 300, recipientReward: 30, maxSenderReward: 3000, sortOrder: 3, active: true },
    { id: "lucky_crown", nameAr: "\u062a\u0627\u062c \u0627\u0644\u062d\u0638", price: 500, recipientReward: 50, maxSenderReward: 5000, sortOrder: 4, active: true },
    { id: "lucky_chest", nameAr: "\u0635\u0646\u062f\u0648\u0642 \u0627\u0644\u062d\u0638", price: 1000, recipientReward: 100, maxSenderReward: 10000, sortOrder: 5, active: true },
    { id: "lucky_rocket", nameAr: "\u0635\u0627\u0631\u0648\u062e \u0627\u0644\u062d\u0638", price: 2000, recipientReward: 200, maxSenderReward: 20000, sortOrder: 6, active: true },
    { id: "lucky_planet", nameAr: "\u0643\u0648\u0643\u0628 \u0627\u0644\u062d\u0638", price: 3000, recipientReward: 300, maxSenderReward: 30000, sortOrder: 7, active: true },
    { id: "lucky_palace", nameAr: "\u0642\u0635\u0631 \u0627\u0644\u062d\u0638", price: 5000, recipientReward: 500, maxSenderReward: 50000, sortOrder: 8, active: true },
    { id: "lucky_galaxy", nameAr: "\u0645\u062c\u0631\u0629 \u0627\u0644\u062d\u0638", price: 7500, recipientReward: 750, maxSenderReward: 75000, sortOrder: 9, active: true },
    { id: "lucky_diamond", nameAr: "\u0623\u0644\u0645\u0627\u0633\u0629 \u0627\u0644\u062d\u0638", price: 10000, recipientReward: 1000, maxSenderReward: 100000, sortOrder: 10, active: true }
  ];

  var DEFAULT_LUCKY_ODDS = [
    { label: "0×", multiplierBps: 0, weight: 3604.6, pct: "36.046%" },
    { label: "0.3×", multiplierBps: 3000, weight: 2000, pct: "20%" },
    { label: "0.5×", multiplierBps: 5000, weight: 1800, pct: "18%" },
    { label: "1×", multiplierBps: 10000, weight: 1400, pct: "14%" },
    { label: "2×", multiplierBps: 20000, weight: 650, pct: "6.5%" },
    { label: "3×", multiplierBps: 30000, weight: 300, pct: "3%" },
    { label: "5×", multiplierBps: 50000, weight: 160, pct: "1.6%" },
    { label: "10×", multiplierBps: 100000, weight: 70, pct: "0.7%" },
    { label: "50×", multiplierBps: 500000, weight: 12, pct: "0.12%" },
    { label: "100×", multiplierBps: 1000000, weight: 3, pct: "0.03%" },
    { label: "500×", multiplierBps: 5000000, weight: 0.4, pct: "0.004%" }
  ];

  var VIP_TIERS = [
    { level: 1, name: "VIP \u0641\u0636\u064a", badge: "\ud83e\udd48 VIP 1", perks: ["\u0634\u0627\u0631\u0629 VIP 1", "\u0625\u0637\u0627\u0631 \u0645\u0645\u064a\u0632", "\u0647\u062f\u0627\u064a\u0627 VIP 1+"] },
    { level: 2, name: "VIP \u0630\u0647\u0628\u064a", badge: "\ud83e\udd47 VIP 2", perks: ["\u0634\u0627\u0631\u0629 VIP 2", "\u0644\u0648\u0646 \u0627\u0633\u0645 \u0630\u0647\u0628\u064a", "\u0647\u062f\u0627\u064a\u0627 VIP 1-2"] },
    { level: 3, name: "VIP \u0645\u0644\u0643\u064a", badge: "\ud83d\udc51 VIP 3", perks: ["\u0634\u0627\u0631\u0629 VIP 3", "\u062f\u062e\u0648\u0644 \u0645\u0644\u0643\u064a \u0645\u0645\u064a\u0632", "\u062c\u0645\u064a\u0639 \u0647\u062f\u0627\u064a\u0627 VIP"] }
  ];

  var EMOJIS = ["\ud83d\ude00", "\ud83d\ude02", "\ud83d\ude0d", "\ud83d\udd25", "\ud83d\udc4f", "\u2764\ufe0f", "\ud83d\ude0e", "\ud83c\udf89", "\ud83d\ude4f", "\ud83d\ude22", "\ud83d\udc4d", "\ud83d\udc8e"];
  var CATEGORIES = { chat: "\u062f\u0631\u062f\u0634\u0629", games: "\u0623\u0644\u0639\u0627\u0628", vip: "VIP", music: "\u0645\u0648\u0633\u064a\u0642\u0649", friends: "\u0623\u0635\u062f\u0642\u0627\u0621" };
  var COVERS = ["#7c3aed", "#2563eb", "#db2777", "#0891b2", "#ea580c", "#16a34a"];
  var COVER_ICONS = ["\ud83c\udf99\ufe0f", "\ud83c\udfae", "\ud83c\udfb5", "\ud83d\udc51", "\u2615", "\ud83c\udf19"];

  var DEFAULT_TRACKS = [
    { id: "t1", title: "Night Chill Beat", artist: "\u0645\u0648\u0633\u064a\u0642\u0649 \u0647\u0627\u062f\u0626\u0629", cover: "\ud83c\udfb5", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
    { id: "t2", title: "Acoustic Vibes", artist: "\u062c\u064a\u062a\u0627\u0631 \u0644\u064a\u0644\u064a", cover: "\ud83c\udfb8", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
    { id: "t3", title: "Midnight Lounge", artist: "\u0633\u0647\u0631\u0629 \u0631\u0627\u064a\u0642\u0629", cover: "\ud83c\udf19", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
  ];

  var STICKERS = [
    { id: "s1", e: "\ud83e\udd73", n: "\u062d\u0641\u0644\u0629" }, { id: "s2", e: "\ud83c\udfa4", n: "\u063a\u0646\u0627\u0621" }, { id: "s3", e: "\ud83d\udc51", n: "\u0645\u0644\u0643\u064a" },
    { id: "s4", e: "\ud83d\udd25", n: "\u0646\u0627\u0631" }, { id: "s5", e: "\ud83d\udc96", n: "\u062d\u0628" }, { id: "s6", e: "\ud83d\ude02", n: "\u0636\u062d\u0643" }
  ];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* ===== ضبط الإطار تلقائياً: بنقيس "الفتحة" الشفافة جوه الإطار ونظبط حجم الصورة عليها (الإطار ما يغطيش الصورة) ===== */
  var FRAME_FIT = {}, FRAME_FIT_DEFAULT = { h: 0.58, cx: 0.5, cy: 0.5 };
  global.rvFrameFit = function (img) {
    try {
      var par = img && img.parentNode, url = img && (img.currentSrc || img.src);
      if (!par || !url) return;
      function apply(m) { par.style.setProperty("--fh", m.h); par.style.setProperty("--fcx", m.cx); par.style.setProperty("--fcy", m.cy); }
      if (FRAME_FIT[url]) { apply(FRAME_FIT[url]); return; }
      if (FRAME_FIT[url] === 0) { apply(FRAME_FIT_DEFAULT); return; }
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () {
        var m = null;
        try {
          var N = 160, c = document.createElement("canvas"); c.width = N; c.height = N;
          var x = c.getContext("2d"); x.drawImage(im, 0, 0, N, N);
          var d = x.getImageData(0, 0, N, N).data;
          var open = function (k) { return d[k * 4 + 3] < 40; };
          var start = (N >> 1) * N + (N >> 1);
          if (open(start)) {
            var seen = new Uint8Array(N * N), st = [start], minx = N, maxx = 0, miny = N, maxy = 0; seen[start] = 1;
            while (st.length) {
              var k = st.pop(), px = k % N, py = (k / N) | 0;
              if (px < minx) minx = px; if (px > maxx) maxx = px; if (py < miny) miny = py; if (py > maxy) maxy = py;
              var nb = [px > 0 ? k - 1 : -1, px < N - 1 ? k + 1 : -1, py > 0 ? k - N : -1, py < N - 1 ? k + N : -1];
              for (var q = 0; q < 4; q++) { var t = nb[q]; if (t >= 0 && !seen[t] && open(t)) { seen[t] = 1; st.push(t); } }
            }
            var enclosed = minx > 0 && miny > 0 && maxx < N - 1 && maxy < N - 1; /* لو الفتحة بتوصل لحرف الصورة يبقى ليس فتحة حقيقية */
            if (enclosed) {
              var w = (maxx - minx + 1) / N, h = (maxy - miny + 1) / N;
              m = { h: Math.max(0.3, Math.min(0.95, Math.min(w, h))), cx: (minx + maxx + 1) / 2 / N, cy: (miny + maxy + 1) / 2 / N };
            }
          }
        } catch (e) { m = null; }
        FRAME_FIT[url] = m || 0; apply(m || FRAME_FIT_DEFAULT);
      };
      im.onerror = function () { FRAME_FIT[url] = 0; apply(FRAME_FIT_DEFAULT); };
      im.src = url;
    } catch (e) { /* */ }
  };
  function initials(n) { n = String(n || "").trim(); return n ? n.slice(0, 2) : "RV"; }
  function now() { return Date.now(); }
  function serverTs() {
    if (global.firebase && firebase.database && firebase.database.ServerValue && firebase.database.ServerValue.TIMESTAMP) {
      return firebase.database.ServerValue.TIMESTAMP;
    }
    return Date.now();
  }
  function timeStr(t) {
    var d = new Date(typeof t === "number" ? t : Date.now());
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }
  function dateTimeStr(t) {
    var d = new Date(typeof t === "number" ? t : Date.now());
    return d.toLocaleDateString("ar-EG") + " " + timeStr(t);
  }
  function uid() { return "u" + Math.random().toString(36).slice(2, 9); }
  function formatSpecialId(numVal) {
    var n = Math.max(CONFIG.initialSpecialIdNumber, Math.min(CONFIG.maxSpecialIdNumber, Math.floor(Number(numVal || CONFIG.initialSpecialIdNumber))));
    return String(n).padStart(7, "0");
  }
  function normalizeSpecialId(val, fallbackNum) {
    if (typeof val === "string" && /^\d{7,8}$/.test(val.trim())) {
      var parsed = Number(val.trim());
      if (parsed < CONFIG.initialSpecialIdNumber) return formatSpecialId(CONFIG.initialSpecialIdNumber);
      return val.trim();
    }
    if (typeof val === "string" && /^\d+$/.test(val.trim())) return formatSpecialId(Number(val.trim()));
    if (typeof val === "number" && isFinite(val) && val >= CONFIG.initialSpecialIdNumber) return formatSpecialId(val);
    if (typeof fallbackNum === "number" && isFinite(fallbackNum) && fallbackNum >= CONFIG.initialSpecialIdNumber) return formatSpecialId(fallbackNum);
    return formatSpecialId(CONFIG.initialSpecialIdNumber);
  }
  function displayUserId(u) {
    if (!u) return "\u2014";
    var v = String(u.specialId || (u.publicProfile && u.publicProfile.specialId) || "").trim();
    return /^\d{3,10}$/.test(v) ? v : "\u2014";
  }
  function uidToAgoraNum(str) {
    var s = String(str || "rv"), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (Math.abs(h) % 2147483646) + 1;
  }
  function dmThreadId(a, b) { return [String(a), String(b)].sort().join("__"); }

  function mapLuckyErrorArabic(rawMsg) {
    var s = String(rawMsg || "").toLowerCase();
    if (s.indexOf("feature_disabled") >= 0 || s.indexOf("\u0645\u0639\u0637\u0644\u0629") >= 0) return "\u0645\u064a\u0632\u0629 \u0647\u062f\u0627\u064a\u0627 \u0627\u0644\u062d\u0638 \u0645\u062a\u0648\u0642\u0641\u0629 \u0645\u0624\u0642\u062a\u0627\u064b \u0645\u0646 \u0627\u0644\u0625\u062f\u0627\u0631\u0629.";
    if (s.indexOf("insufficient") >= 0 || s.indexOf("\u0631\u0635\u064a\u062f") >= 0) return "\u0631\u0635\u064a\u062f\u0643 \u0627\u0644\u062d\u0627\u0644\u064a \u063a\u064a\u0631 \u0643\u0627\u0641\u064d \u0644\u0625\u0631\u0633\u0627\u0644 \u0647\u0630\u0647 \u0627\u0644\u0647\u062f\u064a\u0629.";
    if (s.indexOf("daily_limit") >= 0 || s.indexOf("\u0627\u0644\u062d\u062f \u0627\u0644\u064a\u0648\u0645\u064a") >= 0) return "\u062a\u062c\u0627\u0648\u0632\u062a \u0627\u0644\u062d\u062f \u0627\u0644\u064a\u0648\u0645\u064a \u0644\u0644\u0625\u0646\u0641\u0627\u0642 (20,000 \u0639\u0645\u0644\u0629 \u0628\u062a\u0648\u0642\u064a\u062a UTC).";
    if (s.indexOf("quote") >= 0 || s.indexOf("\u062a\u063a\u064a\u0631") >= 0) return "\u062a\u063a\u064a\u0651\u0631 \u0633\u0639\u0631 \u0627\u0644\u0647\u062f\u064a\u0629 \u0623\u0648 \u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0647\u0627\u060c \u064a\u0631\u062c\u0649 \u0645\u0631\u0627\u062c\u0639\u0629 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u062c\u062f\u064a\u062f \u0648\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u0625\u0631\u0633\u0627\u0644.";
    if (s.indexOf("recipient") >= 0 || s.indexOf("\u0627\u0644\u0645\u0633\u062a\u0644\u0645") >= 0) return "\u0627\u0644\u0645\u0633\u062a\u0644\u0645 \u063a\u064a\u0631 \u0645\u062a\u0648\u0627\u062c\u062f \u062f\u0627\u062e\u0644 \u0627\u0644\u063a\u0631\u0641\u0629 \u062d\u0627\u0644\u064a\u0627\u064b \u0623\u0648 \u063a\u064a\u0631 \u0645\u0624\u0647\u0644.";
    if (s.indexOf("self") >= 0) return "\u0647\u062f\u0627\u064a\u0627 \u0627\u0644\u062d\u0638 \u0644\u0646\u0641\u0633\u0643 \u062a\u064f\u0631\u0633\u0644 \u0643\u0647\u062f\u064a\u0629 \u0639\u0627\u062f\u064a\u0629.";
    if (s.indexOf("auth") >= 0 || s.indexOf("token") >= 0 || s.indexOf("401") >= 0) return "\u0627\u0646\u062a\u0647\u062a \u062c\u0644\u0633\u062a\u0643\u060c \u064a\u0631\u062c\u0649 \u0625\u0639\u0627\u062f\u0629 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644.";
    if (s.indexOf("conflict") >= 0) return "\u062d\u062f\u062b \u062a\u0639\u0627\u0631\u0636 \u0641\u064a \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0637\u0644\u0628\u060c \u064a\u0631\u062c\u0649 \u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629.";
    if (s.indexOf("rate") >= 0 || s.indexOf("429") >= 0) return "\u0637\u0644\u0628\u0627\u062a \u0645\u062a\u0643\u0631\u0631\u0629 \u0628\u0633\u0631\u0639\u0629 \u0643\u0628\u064a\u0631\u0629\u060c \u0627\u0646\u062a\u0638\u0631 \u062b\u0648\u0627\u0646\u064d \u062b\u0645 \u062d\u0627\u0648\u0644 \u0645\u062c\u062f\u062f\u0627\u064b.";
    return rawMsg || "\u062a\u0639\u0630\u0631 \u0625\u062a\u0645\u0627\u0645 \u0627\u0644\u0639\u0645\u0644\u064a\u0629 \u0628\u0633\u0628\u0628 \u0645\u0634\u0643\u0644\u0629 \u0641\u064a \u0627\u0644\u0627\u062a\u0635\u0627\u0644\u060c \u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u0633\u062c\u0644 \u0642\u0628\u0644 \u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629.";
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = String(msg || "");
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2700);
  }

  function hideSplash() {
    var sp = $("splash-screen");
    if (!sp) return;
    sp.style.opacity = "0";
    setTimeout(function () {
      sp.classList.add("hidden");
      sp.style.display = "none";
    }, 180);
  }

  function updateOverlayLock() {
    var roomOpen = $("room-view") && $("room-view").classList.contains("open");
    var dmOpen = $("chat-view") && $("chat-view").classList.contains("open");
    var lock = !!(roomOpen || dmOpen);
    document.body.classList.toggle("overlay-open", lock);
    var appEl = $("app"), navEl = document.querySelector(".bottom-nav");
    if (appEl) appEl.style.display = lock ? "none" : "";
    if (navEl) navEl.style.display = lock ? "none" : "";
  }

  function normWord(w) {
    return String(w).replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[\u0623\u0625\u0622]/g, "\u0627").toLowerCase();
  }
  var BAD_SET = {};
  CONFIG.badWords.forEach(function (w) { BAD_SET[normWord(w)] = true; });
  function clean(text) {
    return String(text == null ? "" : text).replace(
      /(https?:\/\/\S+|www\.\S+)|([\u0600-\u06FFA-Za-z0-9_]+)/g,
      function (m, url, word) { return url ? m : (BAD_SET[normWord(word)] ? "***" : m); }
    );
  }

  var actionTimestamps = [];
  function allowActionRateLimit() {
    var t = now();
    actionTimestamps = actionTimestamps.filter(function (x) { return t - x < CONFIG.rateLimitWindowMs; });
    if (actionTimestamps.length >= CONFIG.rateLimitMaxActions) {
      toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628\u0627\u062a \u0643\u062b\u064a\u0631\u0629 \u062e\u0644\u0627\u0644 \u0648\u0642\u062a \u0642\u0635\u064a\u0631\u060c \u0627\u0646\u062a\u0638\u0631 \u062b\u0648\u0627\u0646\u064d \u23f3");
      return false;
    }
    actionTimestamps.push(t);
    return true;
  }

  /* ✂️ محرر قص صورة البروفايل (1:1): تحريك بالإصبع + تكبير/تصغير + "ملء الإطار" أو "الصورة كاملة" */
  function cropPhotoFile(file, outSize, quality) {
    /* بعض الموبايلات بترجع ملف مبيتقريش من أول مرة: ننسخه في الذاكرة الأول ونعيد المحاولة */
    return copyPickedFile(file, 2).then(function (copy) { return cropPhotoBlob(copy, outSize, quality); });
  }
  /* 🎞️ صورة بروفايل متحركة: VIP6 وأعلى بس، مربعة 1:1 وحجمها لحد 1.1 ميجا */
  function readGifAvatar(f) {
    if (getEffectiveVip(S.me) < 6) return Promise.reject(new Error("الصورة المتحركة لأعضاء VIP6 وأعلى بس"));
    if (f.size > 1.1 * 1024 * 1024) return Promise.reject(new Error("حجم الصورة المتحركة لازم يكون 1.1 ميجا أو أقل"));
    return new Promise(function (resolve, reject) {
      var fr = new FileReader(), fail = function () { reject(new Error("تعذر قراءة الصورة")); };
      fr.onerror = fail;
      fr.onload = function () {
        var d = String(fr.result), im = new Image();
        im.onerror = fail;
        im.onload = function () { if (im.naturalWidth !== im.naturalHeight) reject(new Error("الصورة المتحركة لازم تكون مربعة 1:1")); else resolve(d); };
        im.src = d;
      };
      fr.readAsDataURL(f);
    });
  }
  function copyPickedFile(file, retries) {
    if (!file) return Promise.resolve(file);
    if (file.size > 12 * 1024 * 1024) return Promise.resolve(file); /* رسالة الحجم بتطلع بعدها */
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(new Blob([fr.result], { type: file.type || "image/jpeg" })); };
      fr.onerror = function () {
        if (retries > 0) { setTimeout(function () { copyPickedFile(file, retries - 1).then(resolve, reject); }, 700); return; }
        reject(new Error("تعذر قراءة الصورة — نزّلها على الموبايل أو خد لها سكرين شوت واختارها آخر"));
      };
      fr.readAsArrayBuffer(file);
    });
  }
  function cropPhotoBlob(file, outSize, quality) {
    outSize = outSize || 320; quality = quality || 0.75;
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf("image/") !== 0) { reject(new Error("اختر ملف صورة صحيح")); return; }
      if (file.size > 12 * 1024 * 1024) { reject(new Error("حجم الصورة كبير جداً (الحد الأقصى 12 ميجا)")); return; }
      var url = URL.createObjectURL(file), img = new Image();
      img.onerror = function () { URL.revokeObjectURL(url); readImageFileAsDataUrl(file, outSize, quality).then(resolve, reject); };
      img.onload = function () {
        var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
        var old = $("rv-crop"); if (old) old.remove();
        var o = document.createElement("div"); o.id = "rv-crop";
        o.style.cssText = "position:fixed;inset:0;z-index:100001;background:#0d0820;display:flex;flex-direction:column;color:#fff;direction:rtl;font-family:inherit;touch-action:none";
        var btn = "border:0;border-radius:20px;padding:9px 16px;font-weight:700;color:#fff;background:rgba(255,255,255,.14);font-family:inherit";
        o.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 10px">' +
          '<button id="rvc-x" type="button" style="background:none;border:0;color:#fff;font-size:26px;width:40px">✕</button><b style="font-size:17px">تعديل الصورة</b>' +
          '<button id="rvc-ok" type="button" style="border:0;border-radius:20px;padding:9px 22px;font-weight:800;color:#fff;background:linear-gradient(135deg,#a855f7,#ec4899);font-family:inherit">تأكيد</button></div>' +
          '<div id="rvc-stage" style="flex:1;position:relative;overflow:hidden;touch-action:none">' +
          '<img id="rvc-img" alt="" draggable="false" style="position:absolute;left:50%;top:50%;max-width:none;user-select:none;-webkit-user-drag:none;transform-origin:center;will-change:transform">' +
          '<div id="rvc-frame" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2000px rgba(8,4,20,.72);outline:2px solid rgba(255,255,255,.9);pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.35) 1px,transparent 1px);background-size:33.333% 33.333%"></div></div>' +
          '<div style="padding:12px 18px calc(env(safe-area-inset-bottom,0px) + 16px);background:#140c2e">' +
          '<div style="text-align:center;font-size:12px;opacity:.8;margin-bottom:8px">حرّك الصورة بصباعك لفوق وتحت ويمين وشمال، وكبّر أو صغّر بصباعين أو بالشريط</div>' +
          '<input id="rvc-zoom" type="range" min="0" max="100" value="0" style="width:100%;accent-color:#ec4899">' +
          '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px"><button id="rvc-fill" type="button" style="' + btn + '">ملء الإطار</button><button id="rvc-fit" type="button" style="' + btn + '">الصورة كاملة</button></div></div>';
        document.body.appendChild(o);
        var stage = $("rvc-stage"), im = $("rvc-img"), fr = $("rvc-frame"), zoom = $("rvc-zoom");
        im.src = url; im.style.width = iw + "px"; im.style.height = ih + "px";
        var F = 0, sMin = 1, sMax = 8, st = { x: 0, y: 0, s: 1 };
        function layout() {
          var r = stage.getBoundingClientRect(); F = Math.floor(Math.min(r.width - 28, r.height - 28, 460)); if (F < 120) F = 120;
          fr.style.width = F + "px"; fr.style.height = F + "px";
          sMin = Math.min(F / iw, F / ih); sMax = Math.max(F / iw, F / ih) * 8;
        }
        function clamp() {
          st.s = Math.max(sMin, Math.min(sMax, st.s));
          var hx = Math.abs(iw * st.s - F) / 2, hy = Math.abs(ih * st.s - F) / 2;
          st.x = Math.max(-hx, Math.min(hx, st.x)); st.y = Math.max(-hy, Math.min(hy, st.y));
        }
        function paint() {
          clamp();
          im.style.transform = "translate(-50%,-50%) translate(" + st.x + "px," + st.y + "px) scale(" + st.s + ")";
          var cover = Math.max(F / iw, F / ih);
          zoom.value = Math.round(Math.max(0, Math.min(100, (Math.log(st.s / sMin) / Math.log(sMax / sMin)) * 100)));
          void cover;
        }
        function setFill() { st.s = Math.max(F / iw, F / ih); st.x = 0; st.y = 0; paint(); }
        function setFit() { st.s = sMin; st.x = 0; st.y = 0; paint(); }
        layout(); setFill();
        zoom.oninput = function () { st.s = sMin * Math.pow(sMax / sMin, Number(zoom.value) / 100); paint(); };
        $("rvc-fill").onclick = setFill; $("rvc-fit").onclick = setFit;
        var ptrs = {}, lastD = 0, lastX = 0, lastY = 0;
        function dist() { var k = Object.keys(ptrs); if (k.length < 2) return 0; var a = ptrs[k[0]], b = ptrs[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
        stage.addEventListener("pointerdown", function (e) { try { stage.setPointerCapture(e.pointerId); } catch (x) { /* */ } ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; lastD = dist(); lastX = e.clientX; lastY = e.clientY; });
        stage.addEventListener("pointermove", function (e) {
          if (!ptrs[e.pointerId]) return;
          ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
          var n = Object.keys(ptrs).length;
          if (n >= 2) { var d = dist(); if (lastD > 0 && d > 0) { st.s *= d / lastD; paint(); } lastD = d; }
          else { st.x += e.clientX - lastX; st.y += e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; paint(); }
        });
        function up(e) { delete ptrs[e.pointerId]; lastD = 0; var k = Object.keys(ptrs); if (k.length === 1) { lastX = ptrs[k[0]].x; lastY = ptrs[k[0]].y; } }
        stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
        stage.addEventListener("wheel", function (e) { e.preventDefault(); st.s *= e.deltaY < 0 ? 1.08 : 0.92; paint(); }, { passive: false });
        function close() { o.remove(); URL.revokeObjectURL(url); }
        $("rvc-x").onclick = function () { close(); reject(new Error("")); };
        $("rvc-ok").onclick = function () {
          try {
            var cv = document.createElement("canvas"); cv.width = outSize; cv.height = outSize;
            var cx = cv.getContext("2d"), k = outSize / F;
            cx.fillStyle = "#140c28"; cx.fillRect(0, 0, outSize, outSize);
            cx.imageSmoothingQuality = "high";
            cx.drawImage(img, outSize / 2 + st.x * k - iw * st.s * k / 2, outSize / 2 + st.y * k - ih * st.s * k / 2, iw * st.s * k, ih * st.s * k);
            var data = cv.toDataURL("image/jpeg", quality); close(); resolve(data);
          } catch (e) { close(); readImageFileAsDataUrl(file, outSize, quality).then(resolve, reject); }
        };
      };
      img.src = url;
    });
  }
  function readImageFileAsDataUrl(file, maxSize, quality) {
    maxSize = maxSize || 180; quality = quality || 0.55;
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf("image/") !== 0) { reject(new Error("\u0627\u062e\u062a\u0631 \u0645\u0644\u0641 \u0635\u0648\u0631\u0629 \u0635\u062d\u064a\u062d")); return; }
      if (file.size > 6 * 1024 * 1024) { reject(new Error("\u062d\u062c\u0645 \u0627\u0644\u0635\u0648\u0631\u0629 \u0643\u0628\u064a\u0631 \u062c\u062f\u0627\u064b (\u0627\u0644\u062d\u062f \u0627\u0644\u0623\u0642\u0635\u0649 6 \u0645\u064a\u062c\u0627\u0628\u0627\u064a\u062a)")); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var w = img.width || maxSize, h = img.height || maxSize;
          if (w > h) { if (w > maxSize) { h = Math.round((h * maxSize) / w); w = maxSize; } }
          else { if (h > maxSize) { w = Math.round((w * maxSize) / h); h = maxSize; } }
          var canvas = document.createElement("canvas");
          canvas.width = Math.max(1, w); canvas.height = Math.max(1, h);
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try { resolve(canvas.toDataURL("image/jpeg", quality)); } catch (e) { resolve(String(reader.result || "")); }
        };
        img.onerror = function () { resolve(String(reader.result || "")); };
        img.src = String(reader.result || "");
      };
      reader.onerror = function () { reject(new Error("\u062a\u0639\u0630\u0631 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0635\u0648\u0631\u0629")); };
      reader.readAsDataURL(file);
    });
  }

  /* ===== REAL VOICE dual progression: 100 levels, quadratic long-term curve =====
     Wealth: 50,000 × level² (Lv.10 = 5M; Lv.100 = 500M).
     Attraction: 40,000 × level² (Lv.10 = 4M; Lv.100 = 400M). */
  var WEALTH_LV = (function () { var v = [0]; for (var k = 1; k <= 100; k++) v[k] = 50000 * k * k; return v; })();
  var CHARM_LV = (function () { var v = [0]; for (var k = 1; k <= 100; k++) v[k] = 40000 * k * k; return v; })();
  function levelFromThreshold(xp, thresholds) {
    xp = Math.max(0, Number(xp || 0));
    var lo = 1, hi = 100;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (thresholds[mid] <= xp) lo = mid; else hi = mid - 1; }
    return thresholds[lo] <= xp ? lo : 1;
  }
  function computeLevelFromXp(xp) { return levelFromThreshold(xp, WEALTH_LV); }
  function getCharmLevel(charm) { return levelFromThreshold(charm, CHARM_LV); }

  function getActiveGifts() {
    if (S && Array.isArray(S.customGifts)) return S.customGifts;
    return DEFAULT_GIFTS;
  }
  function getGiftMaps() {
    var byId = {}, byEmoji = {};
    getActiveGifts().forEach(function (g) { byId[g.id] = g; byEmoji[g.e] = g; });
    return { byId: byId, byEmoji: byEmoji };
  }
  /* إطارات VIP تتحمل من نفس موقع التطبيق أياً كان الرابط المحفوظ */
  function vipSrc(url) { return String(url || "").replace(/^https?:\/\/.*\/vip\/(frame[1-4]\.gif)$/, "vip/$1"); }

  function getEffectiveVip(u) {
    if (!u) return 0;
    var lv = Number(u.vip || 0);
    var exp = Number(u.vipExpiresAt || 0);
    if (lv > 0 && exp > 0 && now() > exp) return 0;
    return lv;
  }

  async function getIdTokenOrNull() {
    if (!cloud.on || !cloud.auth || !cloud.auth.currentUser || UI.isGuest) return null;
    try { return await cloud.auth.currentUser.getIdToken(false); } catch (e) { return null; }
  }

  window.RV = { api: callEconomyApi, roomId: function () { return UI.roomId; }, open: function (id) { return openRoom(id); }, db: function () { return cloud.on && !UI.isGuest ? cloud.db : null; } };

  async function callEconomyApi(endpoint, payload) {
    var token = await getIdTokenOrNull();
    if (!token || !ECONOMY_API_BASE) return { ok: false, error: "ابدأ التطبيق أولاً بحساب مسجل" };
    var response = null, lastErr = null;
    for (var attempt = 0; attempt < 2 && !response; attempt++) {
      try {
        var ac = endpoint === "luckySend" && global.AbortController ? new AbortController() : null;
        var acTm = ac ? setTimeout(function () { ac.abort(); }, 15000) : 0;
        response = await fetch(ECONOMY_API_BASE + "/" + endpoint, {
          signal: ac ? ac.signal : undefined,
          method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
          body: JSON.stringify(payload || {})
        });
        clearTimeout(acTm);
      } catch (err) { clearTimeout(acTm); lastErr = err; if (err && err.name === "AbortError") break; if (attempt === 0) await new Promise(function (ok) { setTimeout(ok, 700); }); }
    }
    if (!response) {
      try { console.error("[economy] network/CORS error on /" + endpoint, lastErr); } catch (e) { /* */ }
      return { ok: false, network: true, error: "تعذر الاتصال بخادم المحفظة (" + endpoint + ") — تحقق من السيرفر أو CORS" };
    }
    var data = null;
    try { data = await response.json(); } catch (e) { data = null; }
    if (!data) {
      try { console.error("[economy] non-JSON reply from /" + endpoint + " HTTP " + response.status); } catch (e) { /* */ }
      if (response.status === 404) return { ok: false, error: "السيرفر على Vercel نسخته قديمة وما فيهوش /" + endpoint + " — اعمل Redeploy لآخر نسخة" };
      return { ok: false, error: "رد غير صالح من خادم المحفظة (HTTP " + response.status + " على /" + endpoint + ")" };
    }
    if (!response.ok || !data.ok) return { ok: false, code: data.code, error: (data.error ? data.error : "تعذر تنفيذ العملية") + " [Vercel /" + endpoint + " HTTP " + response.status + "]" };
    return data;
  }

  function applyRawGifts(rawGifts) {
    rawGifts = rawGifts || {};
      var remoteGifts = Object.keys(rawGifts).map(function (key) {
        var g = rawGifts[key] || {};
        return {
          id: String(g.id || key), e: String(g.e || g.emoji || "\ud83c\udf81"), n: String(g.n || g.name || "\u0647\u062f\u064a\u0629"),
          p: Math.max(0, Number(g.p != null ? g.p : g.price || 0)), vipMin: Math.max(0, Number(g.vipMin || 0)),
          image: String(g.gifUrl || g.image || ""), active: g.active !== false, category: String(g.cat || g.category || "\u0639\u0627\u0645"), order: Number(g.order || 0), luck: (g.luck && typeof g.luck === "object") ? g.luck : null,
          sound: String(g.sound || ""), full: g.full !== false,
          type: String(g.type || ((g.luck && g.luck.enabled) ? "lucky" : "normal")),
          recvPct: Math.min(100, Math.max(0, Number(g.recvPct != null ? g.recvPct : 100)))
        };
      }).filter(function (g) { return g.active; });
      if (S) { S.customGifts = remoteGifts; saveLocal(); }
      if (S) S.boxGifts = remoteGifts.slice().sort(function (a, b) { return a.order - b.order; });
  }
  function pullGiftsFromServer(cb) {
    return callEconomyApi("gifts", {}).then(function (r) { if (r && r.ok && r.gifts) applyRawGifts(r.gifts); if (cb) cb(r); }).catch(function () { if (cb) cb(null); });
  }

  async function initializeMyWallet() {
    if (UI.isGuest || !S || !S.me || !S.me.id) return;
    var result = await callEconomyApi("initWallet", {});
    if (result.ok) {
      S.me.coins = Math.max(0, Number(result.balance || 0));
      saveLocal(); renderTop();
      if (UI.page === "profile") renderProfile();
      if (UI.roomId) renderRoom();
    }
  }

  function getTotalSpendableCoins() {
    var paid = Math.max(0, Number(S && S.me && S.me.coins || 0));
    var bonus = Math.max(0, Number(S && S.me && S.me.senderBonusBalance || 0));
    return paid + bonus;
  }

  function isStandaloneApp() {
    return (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) || !!global.navigator.standalone;
  }
  var deferredInstallPrompt = null;
  var waitingServiceWorker = null;

  function updateInstallBarVisibility() {
    var bar = $("install-app-bar");
    if (!bar) return;
    if (isStandaloneApp()) bar.classList.add("hidden");
    else bar.classList.remove("hidden");
  }

  async function triggerAutoInstall() {
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        var choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") toast("\u062a\u0645 \u0628\u062f\u0621 \u062a\u062b\u0628\u064a\u062a REAL VOICE \u0639\u0644\u0649 \u062c\u0648\u0627\u0644\u0643 \u2705");
        else toast("\u062a\u0645 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062a\u062b\u0628\u064a\u062a");
      } catch (e) { toast("\u062a\u0639\u0630\u0631 \u062a\u0634\u063a\u064a\u0644 \u0646\u0627\u0641\u0630\u0629 \u0627\u0644\u062a\u062b\u0628\u064a\u062a"); }
      deferredInstallPrompt = null;
      updateInstallBarVisibility();
      return;
    }
    openSheet(
      "<h3>\ud83d\udcf2 \u062a\u062b\u0628\u064a\u062a \u062a\u0637\u0628\u064a\u0642 REAL VOICE</h3>" +
      "<div class='actlist'>" +
        "<button type='button'><b>\u0623\u0646\u062f\u0631\u0648\u064a\u062f (Chrome):</b> \u0627\u0641\u062a\u062d \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u062a\u0635\u0641\u062d (\u22ee) \u0648\u0627\u062e\u062a\u0631 <b>\u00ab\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642\u00bb</b> \u0623\u0648 <b>\u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb</b>.</button>" +
        "<button type='button'><b>\u0622\u064a\u0641\u0648\u0646 (Safari):</b> \u0627\u0636\u063a\u0637 \u0632\u0631 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 (\u2b06\ufe0f) \u062b\u0645 <b>\u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb</b>.</button>" +
      "</div>" +
      "<button class='btn block' id='ins-close' type='button'>\u062d\u0633\u0646\u0627\u064b</button>"
    );
    if ($("ins-close")) $("ins-close").onclick = closeSheet;
  }

  function initPwaInstall() {
    try {
      updateInstallBarVisibility();
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault();
        deferredInstallPrompt = e;
        updateInstallBarVisibility();
      });
      window.addEventListener("appinstalled", function () {
        deferredInstallPrompt = null;
        updateInstallBarVisibility();
        toast("\u062a\u0645 \u062a\u062b\u0628\u064a\u062a REAL VOICE \u0628\u0646\u062c\u0627\u062d \u2705");
      });
      if ($("install-app-btn")) $("install-app-btn").onclick = triggerAutoInstall;
      if ($("update-app-btn")) {
        $("update-app-btn").onclick = function () {
          if (waitingServiceWorker) waitingServiceWorker.postMessage({ type: "SKIP_WAITING" });
          else location.reload();
        };
      }
    } catch (e) { /* */ }
  }

  /* ========= \u0627\u0644\u0635\u0648\u062a (Agora RTC) + \u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649 \u0627\u0644\u0645\u062a\u0632\u0627\u0645\u0646\u0629 ========= */
  var voice = {
    client: null, localTrack: null, channel: null, role: null, uidNum: 0,
    joining: false, connectionState: VOICE_STATES.DISCONNECTED,
    speakingNums: {}, localSpeaking: false, localLevelTimer: null
  };
  var musicState = { roomAudio: null, currentUrl: "", currentTitle: "", playing: false };

  /* شريط حالة الصوت الأصلي مخفي في تصميم الغرفة الجديد، فبنعرض شارة صغيرة فوق الأزرار تبيّن الحالة (اتصال / فشل + السبب) */
  var rvBadgeT = null;
  function rvVoiceBadge(st) {
    try {
      if (typeof UI === "undefined" || !UI || (!UI.roomId && !UI.floatingRoomId)) return;
      var b = document.getElementById("rv-voice-badge");
      if (!b) {
        b = document.createElement("div"); b.id = "rv-voice-badge";
        b.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(170px + env(safe-area-inset-bottom));z-index:9990;padding:6px 14px;border-radius:999px;font:700 12px RVFancy,system-ui,sans-serif;color:#fff;background:rgba(15,15,30,.92);border:1px solid #f59e0b;pointer-events:none;max-width:88vw;text-align:center;direction:rtl";
        document.body.appendChild(b);
      }
      var t = document.getElementById("voice-status-text");
      var ok = st === VOICE_STATES.CONNECTED, bad = st === VOICE_STATES.FAILED;
      b.style.borderColor = ok ? "#22c55e" : (bad ? "#ef4444" : "#f59e0b");
      b.textContent = (ok ? "\ud83d\udfe2 " : (bad ? "\ud83d\udd34 " : "\ud83d\udfe1 ")) + (t ? t.textContent : "");
      b.style.display = "block"; clearTimeout(rvBadgeT);
      if (ok || st === VOICE_STATES.DISCONNECTED) rvBadgeT = setTimeout(function () { b.style.display = "none"; }, 3500);
    } catch (e) { /* */ }
  }
  function setVoiceConnectionState(stateVal, customLabel) {
    setVoiceConnectionStateCore(stateVal, customLabel);
    rvVoiceBadge(stateVal);
  }
  function setVoiceConnectionStateCore(stateVal, customLabel) {
    voice.connectionState = stateVal;
    var dot = $("voice-status-dot"), txt = $("voice-status-text");
    if (!dot || !txt) return;
    dot.classList.remove("live", "warn", "bad");
    if (stateVal === VOICE_STATES.CONNECTED) {
      dot.classList.add("live");
      txt.textContent = customLabel || "\u0645\u062a\u0635\u0644 \u0628\u0627\u0644\u0635\u0648\u062a \u2014 \u0627\u0644\u062c\u0645\u064a\u0639 \u064a\u0633\u0645\u0639 \u0628\u0639\u0636\u0647 \ud83d\udd0a";
    } else if (stateVal === VOICE_STATES.CONNECTING) {
      dot.classList.add("warn");
      txt.textContent = customLabel || "\u062c\u0627\u0631\u064a \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u0635\u0648\u062a...";
    } else if (stateVal === VOICE_STATES.RECONNECTING) {
      dot.classList.add("warn");
      txt.textContent = customLabel || "\u0627\u0646\u0642\u0637\u0639 \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0645\u0624\u0642\u062a\u0627\u064b \u2014 \u062c\u0627\u0631\u064a \u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0627\u062a\u0635\u0627\u0644...";
    } else if (stateVal === VOICE_STATES.FAILED) {
      dot.classList.add("bad");
      txt.textContent = customLabel || "\u0641\u0634\u0644 \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0627\u0644\u0635\u0648\u062a\u064a";
    } else {
      txt.textContent = customLabel || "\u063a\u064a\u0631 \u0645\u062a\u0635\u0644 \u0628\u0627\u0644\u0635\u0648\u062a";
    }
  }

  function computeMusicPositionSec(mObj) {
    if (!mObj || !mObj.url) return 0;
    var basePos = Math.max(0, Number(mObj.positionSec || 0));
    if (!mObj.playing) return basePos;
    var refTs = Number(mObj.updatedAt || now());
    var elapsedSec = Math.max(0, (now() - refTs) / 1000);
    return basePos + elapsedSec;
  }

  function syncRoomMusicPlayer(room) {
    var mm = $("music-mini");
    if (!room || !room.music || !room.music.url || !room.music.playing) {
      if (musicState.roomAudio) { try { musicState.roomAudio.pause(); } catch (e) { /* */ } }
      musicState.playing = false;
      if (mm) {
        var pm = room && room.music && room.music.url ? room.music : null;
        mm.classList.toggle("hidden", !pm);
        if (pm && $("music-mini-title")) $("music-mini-title").textContent = "⏸ " + (pm.title || "أغنية");
      }
      return;
    }
    var mObj = room.music;
    if (!musicState.roomAudio) {
      musicState.roomAudio = new Audio();
      musicState.roomAudio.addEventListener("ended", function () {
        var curR = getRoom(UI.roomId || UI.floatingRoomId);
        if (!curR) return;
        var pl = Array.isArray(curR.playlist) && curR.playlist.length ? curR.playlist : DEFAULT_TRACKS;
        var curIdx = pl.findIndex(function (t) { return t.url === curR.music.url; });
        var nextTrack = curIdx >= 0 && curIdx + 1 < pl.length ? pl[curIdx + 1] : null;
        if (canControlRoomMusic(curR)) {
          if (nextTrack) {
            setRoomMusicRemote(curR.id, { url: nextTrack.url, title: nextTrack.title, artist: nextTrack.artist || "", playing: true, positionSec: 0, updatedAt: now() });
          } else {
            setRoomMusicRemote(curR.id, { url: "", title: "", artist: "", playing: false, positionSec: 0, updatedAt: now() });
          }
        }
      });
    }
    var vol = typeof UI.musicVolume === "number" ? UI.musicVolume : 0.7;
    try { musicState.roomAudio.volume = Math.max(0, Math.min(1, vol)); } catch (e) { /* */ }

    if (musicState.currentUrl !== mObj.url) {
      musicState.roomAudio.src = mObj.url;
      musicState.currentUrl = mObj.url;
      musicState.roomAudio.onerror = function () { toast("\u062a\u0639\u0630\u0631 \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0645\u0642\u0637\u0639 \u0627\u0644\u0635\u0648\u062a\u064a \u2014 \u062a\u062d\u0642\u0642 \u0645\u0646 \u0635\u062d\u0629 \u0627\u0644\u0631\u0627\u0628\u0637"); };
    }

    var targetPos = computeMusicPositionSec(mObj);
    try {
      if (musicState.roomAudio.readyState >= 1 && Math.abs((musicState.roomAudio.currentTime || 0) - targetPos) > 2.2) {
        musicState.roomAudio.currentTime = targetPos;
      }
    } catch (e) { /* */ }

    musicState.roomAudio.muted = !!UI.roomSpeakerMuted;
    musicState.currentTitle = (mObj.title || "\u0623\u063a\u0646\u064a\u0629") + (mObj.artist ? " \u2014 " + mObj.artist : "");
    musicState.playing = true;
    if (mm) {
      mm.classList.remove("hidden");
      $("music-mini-title").textContent = "\ud83c\udfb5 " + musicState.currentTitle;
    }
    if (musicState.roomAudio.paused) musicState.roomAudio.play().catch(function () { /* */ });
  }

  function canControlRoomMusic(room) {
    if (!room) return false;
    if (room.owner === S.me.id) return true;
    return Array.isArray(room.mods) && room.mods.indexOf(S.me.id) >= 0;
  }

  function setRoomMusicRemote(roomId, musicObj) {
    if (!roomId) return;
    var r = getRoom(roomId);
    if (!canControlRoomMusic(r)) { toast("\u062a\u0634\u063a\u064a\u0644 \u0648\u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649 \u0645\u062a\u0627\u062d \u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u063a\u0631\u0641\u0629 \u0648\u0627\u0644\u0645\u0634\u0631\u0641\u064a\u0646 \u0641\u0642\u0637"); return; }
    if (r) r.music = musicObj;
    if (cloud.on && cloud.db && !UI.isGuest) cloud.db.ref("rooms/" + roomId + "/music").set(musicObj).catch(function () { /* */ });
    if (r && (UI.roomId === roomId || UI.floatingRoomId === roomId)) syncRoomMusicPlayer(r);
  }

  function showAudioUnlockBar(show) { var bar = $("audio-unlock-bar"); if (bar) bar.classList.toggle("hidden", !show); }
  function roomVol() { var v = Number(UI.roomVolume); return isFinite(v) ? Math.max(0, Math.min(400, v)) : 100; }
  function applyMicVolume() {
    var v = Number(UI.micVolume); if (!isFinite(v)) v = 100;
    if (voice.localTrack) { try { voice.localTrack.setVolume(Math.max(0, Math.min(400, v))); } catch (e) { /* */ } }
  }
  function applyRoomSpeakerMuteState() {
    var muted = !!UI.roomSpeakerMuted;
    if (voice.client && Array.isArray(voice.client.remoteUsers)) {
      voice.client.remoteUsers.forEach(function (u) {
        if (u && u.audioTrack) { try { u.audioTrack.setVolume(muted ? 0 : roomVol()); } catch (e) { /* */ } }
      });
    }
    if (musicState.roomAudio) { try { musicState.roomAudio.muted = muted; } catch (e) { /* */ } }
    var spkDock = $("room-speaker-dock"); if (spkDock) spkDock.textContent = muted ? "\ud83d\udd07" : "\ud83d\udd0a"; if (spkDock) spkDock.classList.toggle("is-muted", !!muted);
    var spkBtn = $("room-speaker-btn");
    if (spkBtn) {
      spkBtn.classList.toggle("spk-muted", muted);
      spkBtn.textContent = muted ? "\ud83d\udd07 \u0645\u0643\u062a\u0648\u0645" : "\ud83d\udd0a \u0627\u0644\u0633\u0645\u0627\u0639\u0629";
    }
  }
  /* الصوت يتسمع فقط من الذي قاعد على مقعد (وغير مكتوم). أي حد اتشال من المقعد صوته يتقطع عند الكل */
  function seatedAgoraMap(room) {
    var m = {};
    if (room && Array.isArray(room.seats)) room.seats.forEach(function (s) { if (s && s.uid && !s.muted) m[uidToAgoraNum(s.uid)] = true; });
    return m;
  }
  function isRemoteAllowedToSpeak(user) {
    var room = getRoom(UI.roomId || UI.floatingRoomId);
    if (!room || !Array.isArray(room.seats)) return true; /* بعد البيانات ماوصلتش: reconcile هيصلحها بعدين */
    return !!seatedAgoraMap(room)[user.uid];
  }
  function reconcileRemoteAudio() {
    if (!voice.client || !Array.isArray(voice.client.remoteUsers)) return;
    var room = getRoom(UI.roomId || UI.floatingRoomId);
    if (!room || !Array.isArray(room.seats)) return;
    var ok = seatedAgoraMap(room);
    voice.client.remoteUsers.forEach(function (u) {
      if (!u) return;
      if (ok[u.uid]) {
        if (u.hasAudio) {
          if (u.audioTrack) { try { u.audioTrack.setVolume(UI.roomSpeakerMuted ? 0 : roomVol()); u.audioTrack.play(); } catch (e) { /* */ } }
          else subscribeAndPlayRemoteUser(u, "audio");
        }
      } else if (u.audioTrack) {
        try { u.audioTrack.stop(); } catch (e) { /* */ }
        try { var pr = voice.client.unsubscribe(u, "audio"); if (pr && pr.catch) pr.catch(function () { /* */ }); } catch (e) { /* */ }
        if (voice.speakingNums) delete voice.speakingNums[u.uid];
      }
    });
  }
  async function subscribeAndPlayRemoteUser(user, mediaType) {
    if (!voice.client || !user || (!UI.roomId && !UI.floatingRoomId)) return;
    if (mediaType === "audio" && !isRemoteAllowedToSpeak(user)) return;
    for (var attempt = 0; attempt < 3; attempt++) {
      try {
        await voice.client.subscribe(user, mediaType);
        if (mediaType === "audio" && user.audioTrack) {
          user.audioTrack.setVolume(UI.roomSpeakerMuted ? 0 : roomVol());
          try { user.audioTrack.play(); showAudioUnlockBar(false); } catch (e) { showAudioUnlockBar(true); }
        }
        return;
      } catch (e) {
        try { console.warn("[voice] subscribe فشل (محاولة " + (attempt + 1) + ")", e); } catch (x) { /* */ }
        await new Promise(function (ok) { setTimeout(ok, 500 * (attempt + 1)); });
      }
    }
  }
  /* المتصفح/الـ WebView بيمنع تشغيل الصوت قبل أول لمسة — أول لمسة بتفك الحظر */
  (function () {
    var lastUnlock = 0;
    function unlock() { if (Date.now() - lastUnlock < 1500) return; lastUnlock = Date.now(); try { resumeAllRemoteAudioTracks(); if (musicState && musicState.roomAudio && musicState.roomAudio.paused && musicState.playing) musicState.roomAudio.play().catch(function () { /* */ }); } catch (e) { /* */ } }
    ["touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) unlock(); });
  })();
  function resumeAllRemoteAudioTracks() {
    if (!voice.client || !Array.isArray(voice.client.remoteUsers)) return;
    voice.client.remoteUsers.forEach(function (u) {
      if (u && u.hasAudio) {
        if (u.audioTrack) {
          try { u.audioTrack.setVolume(UI.roomSpeakerMuted ? 0 : roomVol()); u.audioTrack.play(); showAudioUnlockBar(false); } catch (e) { showAudioUnlockBar(true); }
        } else { subscribeAndPlayRemoteUser(u, "audio"); }
      }
    });
  }
  function startLocalVoiceMeter() {
    stopLocalVoiceMeter();
    voice.localLevelTimer = setInterval(function () {
      var active = false;
      if (voice.localTrack && !UI.micMuted && !voice.localTrack.muted && voice.client && voice.client.connectionState === "CONNECTED") {
        try {
          var lvl = typeof voice.localTrack.getVolumeLevel === "function" ? voice.localTrack.getVolumeLevel() : 0;
          active = lvl > 0.025;
        } catch (e) { active = false; }
      }
      if (active !== voice.localSpeaking) { voice.localSpeaking = active; updateSpeakingIndicators(); }
    }, 150);
  }
  function stopLocalVoiceMeter() {
    if (voice.localLevelTimer) { clearInterval(voice.localLevelTimer); voice.localLevelTimer = null; }
    voice.localSpeaking = false;
  }
  function setupAgoraClient() {
    if (voice.client || !global.AgoraRTC) return;
    try {
      AgoraRTC.onAutoplayFailed = function () { showAudioUnlockBar(true); };
      voice.client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      voice.client.enableAudioVolumeIndicator();
      voice.client.on("connection-state-change", function (curState) {
        if (curState === "CONNECTING") setVoiceConnectionState(VOICE_STATES.CONNECTING);
        else if (curState === "CONNECTED") {
          setVoiceConnectionState(VOICE_STATES.CONNECTED);
          syncMicHardwareState();
        }
        else if (curState === "RECONNECTING") setVoiceConnectionState(VOICE_STATES.RECONNECTING);
        else if (curState === "DISCONNECTED") setVoiceConnectionState(VOICE_STATES.DISCONNECTED);
      });
      voice.client.on("token-privilege-will-expire", async function () {
        try { RTC_CACHE = {}; var t = await fetchRtcToken(voice.channel, voice.uidNum, "publisher"); await voice.client.renewToken(t.token); } catch (e) { try { console.error("[voice] renewToken", e); } catch (x) { /* */ } }
      });
      voice.client.on("token-privilege-did-expire", function () { if (voice.channel) { var ch = voice.channel; leaveVoiceChannel(true).then(function () { RTC_CACHE = {}; joinVoiceChannel(ch, voice.role); }); } });
      voice.client.on("user-published", async function (user, mediaType) { await subscribeAndPlayRemoteUser(user, mediaType); updateSpeakingIndicators(); });
      voice.client.on("user-unpublished", function (user) {
        if (user && user.audioTrack) { try { user.audioTrack.stop(); } catch (e) { /* */ } }
        if (user) delete voice.speakingNums[user.uid];
        updateSpeakingIndicators();
      });
      voice.client.on("user-left", function (user) { if (user) delete voice.speakingNums[user.uid]; updateSpeakingIndicators(); });
      voice.client.on("volume-indicator", function (volumes) {
        var active = {};
        (volumes || []).forEach(function (v) { if (v.level > 1.5) active[v.uid === 0 ? voice.uidNum : v.uid] = true; });
        voice.speakingNums = active;
        updateSpeakingIndicators();
      });
    } catch (e) { setVoiceConnectionState(VOICE_STATES.FAILED, "\u062a\u0639\u0630\u0631 \u062a\u0647\u064a\u0626\u0629 \u0645\u062d\u0631\u0643 \u0627\u0644\u0635\u0648\u062a"); }
  }
  var RTC_CACHE = {};
  function fetchRtcToken(channelName, uidNum, roleName) {
    var k = channelName + "|" + uidNum + "|" + (roleName || "publisher"), c = RTC_CACHE[k];
    if (c && c.exp > Date.now()) return c.p;
    var p = fetchRtcTokenRaw(channelName, uidNum, roleName);
    RTC_CACHE[k] = { p: p, exp: Date.now() + 4 * 3600 * 1000 }; /* التصريح صالح 6 ساعات */
    p.catch(function () { if (RTC_CACHE[k] && RTC_CACHE[k].p === p) delete RTC_CACHE[k]; });
    return p;
  }
  /* تسخين السيرفر + تجهيز التصريح قبل الدخول لكي الصوت يتصل فوراً */
  var rtcWarmed = 0;
  function rvWarmApi() {
    if (Date.now() - rtcWarmed < 240000) return; rtcWarmed = Date.now();
    try { fetch(ECONOMY_API_BASE + "/health", { method: "GET", cache: "no-store" }).catch(function () { /* */ }); } catch (e) { /* */ }
  }
  function rvPrefetchRtc(roomId) {
    try { if (S && S.me && roomId) fetchRtcToken(roomId, uidToAgoraNum(S.me.id), "publisher").catch(function () { /* */ }); } catch (e) { /* */ }
  }
  async function fetchRtcTokenRaw(channelName, uidNum, roleName) {
    var idToken = await getIdTokenOrNull();
    var headers = { "Content-Type": "application/json" };
    if (idToken) headers["Authorization"] = "Bearer " + idToken;

    if (RTC_TOKEN_ENDPOINT && !UI.isGuest && idToken) {
      try {
        var cRes = await fetch(RTC_TOKEN_ENDPOINT, {
          method: "POST",
          headers: headers,
          body: JSON.stringify({ channelName: channelName, uid: uidNum, role: roleName || "publisher" })
        });
        var cData = await cRes.json();
        if (cRes.ok && cData.token && cData.appId) return cData;
        try { console.error("[voice] /rtc-token رفض:", cRes.status, cData); } catch (x) { /* */ }
        voice.lastError = (cData && cData.error) || ("HTTP " + cRes.status);
      } catch (e) { voice.lastError = "تعذر الوصول للسيرفر [" + String((e && e.message) || e).slice(0, 40) + "]"; try { console.error("[voice] /rtc-token network", e); } catch (x) { /* */ } }
    }

    var url = new URL(FALLBACK_TOKEN_URL);
    url.searchParams.set("channelName", channelName);
    url.searchParams.set("uid", String(uidNum));
    url.searchParams.set("role", roleName || "publisher");
    var res = await fetch(url.toString(), { method: "GET", headers: idToken ? { "Authorization": "Bearer " + idToken } : {} });
    var data = await res.json();
    if (!res.ok || !data.token || !data.appId) throw new Error(data.error || "\u0641\u0634\u0644 \u062c\u0644\u0628 \u062a\u0635\u0631\u064a\u062d \u0627\u0644\u0635\u0648\u062a \u0645\u0646 \u0627\u0644\u062e\u0627\u062f\u0645");
    return data;
  }

  /* ===== 💼 لوحة وكيل الشحن: يرسل عملات من رصيد الوكالة لأي مستخدم بالـ ID ===== */
  async function openAgentPanel() {
    var old = $("agent-sheet"); if (old) old.remove();
    var o = document.createElement("div"); o.id = "agent-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.7);display:flex;align-items:flex-end;justify-content:center";
    o.innerHTML = '<div style="width:100%;max-width:480px;max-height:90vh;overflow:auto;background:#1a1a24;color:#fff;border-radius:20px 20px 0 0;padding:18px;direction:rtl;font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">💼 وكيل الشحن</b><button id="ag-x" type="button" style="background:none;border:0;color:#fff;font-size:22px">✕</button></div>' +
      '<div style="margin:12px 0;padding:14px;border-radius:14px;background:linear-gradient(135deg,#3b2a6b,#6b3fa0);text-align:center"><div style="opacity:.8;font-size:13px">رصيد الوكالة</div><div id="ag-bal" style="font-size:28px;font-weight:800">...</div></div>' +
      '<input id="ag-to" inputmode="numeric" placeholder="ID المستخدم" style="width:100%;padding:12px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;margin-bottom:8px;box-sizing:border-box">' +
      '<div id="ag-who" style="min-height:20px;font-size:13px;opacity:.85;margin-bottom:8px"></div>' +
      '<input id="ag-n" type="text" inputmode="numeric" placeholder="كمية العملات" style="width:100%;padding:12px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;margin-bottom:10px;box-sizing:border-box">' +
      '<button id="ag-go" type="button" style="width:100%;padding:13px;border:0;border-radius:12px;background:#f5b700;color:#222;font-weight:800;font-size:16px">إرسال العملات</button>' +
      '<div style="margin-top:14px;font-weight:700">آخر العمليات</div><div id="ag-log" style="font-size:13px;opacity:.9"></div></div>';
    document.body.appendChild(o);
    var close = function () { o.remove(); };
    o.onclick = function (e) { if (e.target === o) close(); };
    $("ag-x").onclick = close;
    function fillLog(d) {
      $("ag-bal").textContent = fmtCoins(d.balance) + " 🪙";
      $("ag-log").innerHTML = (d.logs || []).filter(function (l) { return l.type === "send" || l.by === "hostCashout"; }).map(function (l) {
        if (l.by === "hostCashout") return '<div style="padding:7px 0;border-bottom:1px solid #333;color:#5be39a">⬇️ تحويل تارجت من ' + esc(l.fromName || "مضيف") + (l.fromSid ? ' (' + esc(l.fromSid) + ')' : '') + ' — <b>+' + fmtCoins(l.amount) + '</b> 🪙 <span style="opacity:.6">' + new Date(l.t).toLocaleString("ar-EG") + '</span></div>';
        return '<div style="padding:7px 0;border-bottom:1px solid #333">' + esc(l.toName || l.toSid || "") + ' (' + esc(l.toSid || "") + ') — <b>' + fmtCoins(l.amount) + '</b> 🪙 <span style="opacity:.6">' + new Date(l.t).toLocaleString("ar-EG") + '</span></div>';
      }).join("") || '<div style="opacity:.6;padding:6px 0">لا يوجد عمليات بعد</div>';
    }
    var me = await callEconomyApi("agent/me", {});
    if (!me.ok) { toast(me.error || "تعذر تحميل لوحة الوكيل"); close(); return; }
    fillLog(me);
    var tmr = null;
    /* الأرقام العربي (١٢٣) تتحول لإنجليزي */
    function enNum(v) { return String(v).replace(/[٠-٩۰-۹]/g, function (c) { var k = c.charCodeAt(0); return k - (k >= 1776 ? 1776 : 1632); }).trim(); }
    $("ag-n").oninput = function () { this.value = enNum(this.value).replace(/\D/g, ""); };
    $("ag-to").oninput = function () {
      clearTimeout(tmr); $("ag-who").textContent = "";
      var v = enNum(this.value); if (!v) return;
      tmr = setTimeout(async function () {
        var r = await callEconomyApi("agent/lookup", { to: v });
        $("ag-who").textContent = r.ok ? ("✅ " + (r.user.name || "مستخدم") + " — " + r.user.specialId) : ("❌ " + (r.error || "ليس لاقيه"));
      }, 400);
    };
    $("ag-go").onclick = async function () {
      var to = enNum($("ag-to").value), n = Math.floor(Number(enNum($("ag-n").value)) || 0);
      if (!to || n < 1) { toast("اكتب ID وكمية صحيحة"); return; }
      if (!global.confirm("إرسال " + fmtCoins(n) + " عملة إلى " + ($("ag-who").textContent || to) + " ؟")) return;
      var btn = this; btn.disabled = true;
      var r = await callEconomyApi("agent/send", { to: to, amount: n });
      btn.disabled = false;
      if (!r.ok) { toast(r.error || "تعذر الإرسال"); return; }
      toast("تم الإرسال ✅"); $("ag-n").value = "";
      var m2 = await callEconomyApi("agent/me", {}); if (m2.ok) fillLog(m2);
    };
  }
  /* ===== 🎙️ مهمة المضيف اليومية: نبضة كل دقيقة طول ما هو على المايك (حتى لو الغرفة متصغّرة) ===== */
  var hostTask = { uid: "", host: false, skip: 0, asked: 0 };
  function hoursText(sec) { var h = Math.round(sec / 36) / 100; return h === 1 ? "ساعة" : h === 2 ? "ساعتين" : h + " ساعات"; }
  function hostTaskBtn() {
    var b = $("pf-hosttasks-btn"), own = $("pf-hostcenter-btn");
    /* أول ما يفتح حسابه نسأل على طول، من غير ما يستنى الدورة الجاية */
    if (own && !own.classList.contains("hidden") && !hostTask.host && Date.now() - hostTask.asked > 30000) { hostTask.skip = 0; hostTask.asked = 0; setTimeout(hostTaskTick, 0); }
    if (b) b.classList.toggle("hidden", !(own && !own.classList.contains("hidden") && hostTask.host && S.me && hostTask.uid === S.me.id));
  }
  function hostTaskTick() {
    if (!cloud.on || UI.isGuest || !UI.authReady || !S || !S.me) return;
    var uid = S.me.id;
    if (hostTask.uid !== uid) hostTask = { uid: uid, host: false, skip: 0, asked: 0 };
    var box = hostTask;
    if (Date.now() < box.skip) return;
    var r = (S.rooms || []).filter(function (x) { return x && x.seats && x.seats.some(function (s) { return s && s.uid === uid; }); })[0];
    if (!r && Date.now() - box.asked < 290000) return; /* ليس على المايك: كل 5 دقايق كفاية */
    box.asked = Date.now();
    callEconomyApi("hostTask", r ? { roomId: r.id } : {}).then(function (res) {
      if (!res || !res.ok) return;
      box.host = !!res.host; hostTaskBtn();
      if (!res.host) { box.skip = Date.now() + 120000; return; }
      if (res.justPaid) toast("🎉 خلصت مهمة المايك! +" + fmtCoins(res.coins) + " عملة");
      if (res.week.justPaid) toast("🏆 مكافأة الأسبوع! +" + fmtCoins(res.week.coins) + " عملة");
      if (res.send.justGranted) toast("👑 تهانينا! خدت VIP1 لمدة " + res.send.days + " أيام");
    }).catch(function () { /* */ });
  }
  setTimeout(hostTaskTick, 8000); setInterval(hostTaskTick, 60000);

  function openHostTasks() {
    var old = $("ht-sheet"); if (old) old.remove();
    var o = document.createElement("div"); o.id = "ht-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:#150a2b;color:#fff;direction:rtl;font-family:inherit;display:flex;flex-direction:column";
    o.innerHTML = '<div style="padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 12px;display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">🎯 مهام المضيف</b><button id="ht-back" type="button" style="background:none;border:0;color:#fff;font-size:34px;width:44px">‹</button></div>' +
      '<div id="ht-body" style="flex:1;overflow:auto;padding:4px 14px 20px">جاري التحميل...</div>';
    document.body.appendChild(o);
    $("ht-back").onclick = function () { o.remove(); };
    var body = $("ht-body");
    var card = function (title, text, pct, state, done) {
      return '<div style="background:#24124a;border:1px solid rgba(255,215,106,.4);border-radius:18px;padding:14px;margin-bottom:12px"><b style="font-size:16px;color:#ffd76a">' + title + '</b><div style="margin:8px 0">' + text + '</div>' +
        '<div style="height:10px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden"><div style="height:100%;width:' + Math.min(100, pct) + '%;background:linear-gradient(90deg,#ffe58a,#ffb800)"></div></div>' +
        '<div style="margin-top:8px;font-weight:700;color:' + (done ? "#5be39a" : "#c9b8ee") + '">' + state + '</div></div>';
    };
    callEconomyApi("hostTask", {}).then(function (t) {
      if (!t || !t.ok || !t.host) { body.textContent = (t && t.error) || "المهام للمضيفين بس"; return; }
      var w = t.week, v = t.send, m = Math.floor(t.seconds / 60), h = "";
      if (t.dailyOn) h += card("🎙️ المايك اليومية", hoursText(t.goal) + " والمايك مفتوح = " + fmtCoins(t.coins) + " 🪙", t.seconds / t.goal * 100, t.done ? "✅ استلمت مكافأة اليوم" : m + " من " + Math.round(t.goal / 60) + " دقيقة", t.done);
      if (w.on) h += card("🏆 الأسبوعية", hoursText(w.goal) + " كل يوم من الاثنين للأحد = " + fmtCoins(w.coins) + " 🪙 يوم الاثنين", w.days / 7 * 100,
        "اليوم " + Math.floor(w.todaySeconds / 60) + " من " + Math.round(w.goal / 60) + " دقيقة · أيام مكتملة " + w.days + " من 7" + (w.justPaid ? "<br>✅ استلمت مكافأة الأسبوع الذي فات" : ""), w.justPaid);
      if (v.on) h += card("👑 هدايا اليوم", "أرسل هدايا بـ " + fmtCoins(v.goal) + " 🪙 وخد VIP1 لمدة " + v.days + " أيام", v.sent / v.goal * 100,
        v.done ? "✅ استلمت VIP1 اليوم" : v.blocked ? "لديك VIP أعلى بالفعل" : fmtCoins(v.sent) + " من " + fmtCoins(v.goal), v.done);
      body.innerHTML = h || "لا يوجد مهام متاحة الآن";
    }).catch(function () { body.textContent = "تعذر تحميل المهام"; });
  }

  /* ===== 🎯 مركز المضيف: التارجت الشهري + تحويل لوكيل شحن ===== */
  async function openHostCenter() {
    var old = $("hc-sheet"); if (old) old.remove();
    var ICON = "data:image/webp;base64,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";
    var GOLD = "#ffd978";
    var CARD = "background:linear-gradient(160deg,#261b08,#0c0904);border:1px solid rgba(255,217,120,.38);border-radius:18px;padding:14px;margin-bottom:12px;box-shadow:0 0 18px rgba(255,200,80,.08)";
    var o = document.createElement("div"); o.id = "hc-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:radial-gradient(120% 60% at 50% 0%,#2a1d07 0%,#000 55%);color:#f6e3b0;direction:rtl;font-family:inherit;display:flex;flex-direction:column";
    o.innerHTML = '<div style="padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 12px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(#1a1305,transparent)">' +
      '<div style="display:flex;align-items:center;gap:12px"><img src="' + ICON + '" alt="" style="width:50px;height:50px;border-radius:12px;box-shadow:0 0 0 1.5px ' + GOLD + ',0 0 14px rgba(255,200,80,.45)"><b style="font-size:20px;color:' + GOLD + '">مركز المضيف</b></div>' +
      '<button id="hc-back" type="button" style="background:none;border:0;font-size:34px;line-height:1;width:44px;color:' + GOLD + '">‹</button></div>' +
      '<div id="hc-body" style="flex:1;overflow:auto;padding:4px 14px calc(env(safe-area-inset-bottom,0px) + 20px)"><div style="text-align:center;padding:60px 0;color:#c9b27a">جاري التحميل...</div></div>';
    document.body.appendChild(o);
    var body = $("hc-body"), D = null, agents = null;
    var money = function (n) { return "$" + (Math.round((Number(n) || 0) * 100) / 100); };
    function close() { o.remove(); }
    $("hc-back").onclick = close;
    async function load() {
      var r = await callEconomyApi("hostAgency/me", {});
      if (!r || !r.ok) { toast((r && r.error) || "تعذر تحميل مركز المضيف"); return false; }
      D = r; return true;
    }
    function render() {
      var T = D.target || { d: 0, claimable: 0 }, cfg = D.config || { salary: [], rate: 100000 };
      var sal = (cfg.salary || []).slice().sort(function (a, b) { return a.target - b.target; });
      var d = Number(T.d) || 0, cur = null, nxt = null;
      var lv = Math.floor(d / 1000000); if (lv) cur = { level: lv, target: lv * 1000000, usd: lv * 10 }; nxt = { level: lv + 1, target: (lv + 1) * 1000000, usd: (lv + 1) * 10 };
      var member = D.role === "owner" || D.role === "host";
      var base = cur ? cur.target : 0, pct = nxt ? Math.max(0, Math.min(100, (d - base) / (nxt.target - base) * 100)) : 100;
      var claim = Number(T.claimable) || 0, coins = Math.floor(claim * (cfg.rate || 100000));
      var me = S.me || {}, h = "";
      h += '<div style="' + CARD + ';display:flex;align-items:center;gap:12px"><div style="width:62px;height:62px;border-radius:16px;overflow:hidden;background:#222 center/cover no-repeat' + (me.photo ? ';background-image:url(' + esc(me.photo) + ')' : '') + ';box-shadow:0 0 0 2px ' + GOLD + '"></div>' +
        '<div style="flex:1;min-width:0"><b style="display:block;font-size:18px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(me.name || "مضيف") + '</b><span style="color:#c9b27a;font-size:13px">ID: ' + esc(String(me.specialId || "")) + '</span></div>' +
        '<span style="font-size:12px;padding:5px 10px;border-radius:12px;background:' + (member ? "rgba(46,174,114,.2);color:#5be39a" : "rgba(255,255,255,.08);color:#c9b27a") + '">' + (member ? (D.role === "owner" ? "وكيل مضيفين" : "مضيف") : "غير منضم") + '</span></div>';
      if (!member) {
        h += '<div style="' + CARD + ';text-align:center"><div style="font-size:15px;line-height:1.8;margin-bottom:10px">التارجت بيتحسب للمضيفين المنضمين لوكالة بس.<br>انضم لوكالة وابدأ أغلق التارجت واكسب شهريًا 💰</div>' +
          '<button id="hc-agency" type="button" style="border:0;border-radius:24px;padding:12px 26px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#fff0a8,#ffd400);color:#4a2c00">🏢 مركز الوكالة</button></div>';
      }
      h += '<div style="' + CARD + '"><div style="font-size:17px;font-weight:800;color:' + GOLD + ';margin-bottom:12px">🎯 تارجت الشهر</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span style="color:#c9b27a">قفلت</span><b style="font-size:20px;color:#fff">' + fmtCoins(d) + ' 🪙</b></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span style="color:#c9b27a">المستوى</span><b style="color:#fff">' + (cur ? "المستوى " + cur.level + " (" + money(cur.usd) + ")" : "بعد") + '</b></div>' +
        '<div style="height:12px;border-radius:8px;background:rgba(255,255,255,.12);margin:12px 0;overflow:hidden;box-shadow:inset 0 2px 4px rgba(0,0,0,.5)"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#ffe58a,#ffb800);border-radius:8px"></div></div>' +
        (T.capped ? '<div style="text-align:center;color:#5be39a;margin:6px 0">استلمت أقصى راتب للشهر 👑</div>' : nxt ? '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span style="color:#c9b27a">باقي على مستوى ' + nxt.level + ' (' + money(nxt.usd) + ')</span><b style="color:' + GOLD + '">' + fmtCoins(nxt.target - d) + ' 🪙</b></div>'
          : '<div style="text-align:center;color:#5be39a;margin:6px 0">وصلت لأعلى مستوى 👑</div>') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span style="color:#c9b27a">متاح للتحويل</span><b style="font-size:20px;color:#5be39a">' + money(claim) + '</b></div>' +
        '<button id="hc-cash" type="button"' + (claim > 0 ? "" : " disabled") + ' style="width:100%;margin-top:10px;border:0;border-radius:26px;padding:14px;font-weight:800;font-size:16px;background:' + (claim > 0 ? "linear-gradient(180deg,#fff0a8,#ffd400)" : "rgba(255,255,255,.12)") + ';color:' + (claim > 0 ? "#4a2c00" : "#8a7a52") + '">تحويل ' + money(claim) + ' لوكيل شحن</button>' +
        (claim > 0 ? '<div style="text-align:center;color:#c9b27a;font-size:12px;margin-top:8px">= ' + fmtCoins(coins) + ' عملة بتوصل لرصيد الوكيل الذي تختاره</div>' : '<div style="text-align:center;color:#c9b27a;font-size:12px;margin-top:8px">أغلق ' + fmtCoins((sal[0] || { target: 1000000 }).target) + ' لكي تقدر تحوّل</div>') + '</div>';
      h += '<div style="' + CARD + ';padding:12px"><div style="text-align:center;font-size:17px;font-weight:800;color:' + GOLD + ';margin-bottom:10px">📊 جدول المضيفين</div>' +
        '<div style="display:grid;grid-template-columns:.8fr 1.4fr 1.2fr;gap:6px;text-align:center;font-size:13px;font-weight:800;margin-bottom:6px"><div style="background:#d9607a;border-radius:8px;padding:6px;color:#fff">المستوى</div><div style="background:#2aa7a0;border-radius:8px;padding:6px;color:#fff">التارجت</div><div style="background:#e8708a;border-radius:8px;padding:6px;color:#fff">راتب المضيف</div></div>' +
        sal.map(function (s) {
          var ok = d >= s.target;
          return '<div style="display:grid;grid-template-columns:.8fr 1.4fr 1.2fr;gap:6px;text-align:center;margin:5px 0;font-weight:700;color:#fff">' +
            '<div style="border-radius:8px;padding:9px 4px;background:' + (ok ? "linear-gradient(180deg,#ffd978,#b9761a)" : "#5b3a14") + '">' + (ok ? "✓ " : "") + s.level + '</div>' +
            '<div style="border-radius:8px;padding:9px 4px;background:' + (ok ? "linear-gradient(180deg,#34c9c0,#1c7f7a)" : "#14504d") + '">' + fmtCoins(s.target) + ' 🪙</div>' +
            '<div style="border-radius:8px;padding:9px 4px;background:' + (ok ? "linear-gradient(180deg,#ffd978,#b9761a)" : "#5b3a14") + '">' + money(s.usd) + '</div></div>';
        }).join("") + '</div>';
      body.innerHTML = h;
      if ($("hc-cash")) $("hc-cash").insertAdjacentHTML("afterend", '<button id="hc-break" type="button" style="width:100%;margin-top:10px;border:1px solid ' + GOLD + ';border-radius:26px;padding:13px;font-weight:800;font-size:16px;background:none;color:' + GOLD + '">💱 فك التارجت لكوينز</button>');
      if ($("hc-break")) $("hc-break").onclick = function () { rvBreakTarget(T.breakable, async function () { if (await load()) render(); }); };
      if ($("hc-agency")) $("hc-agency").onclick = function () { close(); openHostAgency(); };
      if ($("hc-cash")) $("hc-cash").onclick = function () { if (claim > 0) pickAgent(claim, coins); };
    }
    async function pickAgent(usd, coins) {
      var p = document.createElement("div");
      p.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;direction:rtl";
      p.innerHTML = '<div style="width:100%;max-height:82vh;display:flex;flex-direction:column;background:linear-gradient(#1d1405,#080602);border-radius:24px 24px 0 0;border-top:1px solid rgba(255,217,120,.5);padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 14px);color:#f6e3b0">' +
        '<div style="width:46px;height:5px;border-radius:9px;background:rgba(255,255,255,.3);margin:0 auto 10px"></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center"><button id="hc-pk-x" type="button" style="background:none;border:0;color:' + GOLD + ';font-size:20px">✕</button><b style="font-size:18px;color:' + GOLD + '">اختار وكيل الشحن</b><span style="width:24px"></span></div>' +
        '<div style="text-align:center;color:#c9b27a;font-size:13px;margin:6px 0 8px">هيوصل للوكيل ' + fmtCoins(coins) + ' عملة (' + money(usd) + ')</div>' +
        '<input id="hc-pk-q" placeholder="🔍 ابحث بالاسم أو ID" style="width:100%;box-sizing:border-box;padding:11px 14px;border-radius:22px;border:1px solid rgba(255,217,120,.35);background:#120d03;color:#fff;font-family:inherit;margin-bottom:8px">' +
        '<div id="hc-pk-list" style="flex:1;overflow:auto"><div style="text-align:center;padding:30px;color:#c9b27a">جاري تحميل الوكلاء...</div></div></div>';
      document.body.appendChild(p);
      var list = $("hc-pk-list"), q = $("hc-pk-q");
      $("hc-pk-x").onclick = function () { p.remove(); };
      p.addEventListener("click", function (e) { if (e.target === p) p.remove(); });
      if (!agents) { var r = await callEconomyApi("hostAgency/agents", {}); agents = (r && r.ok && r.agents) || []; if (!(r && r.ok)) toast((r && r.error) || "تعذر تحميل الوكلاء"); }
      function draw() {
        var t = String(q.value || "").trim().toLowerCase();
        var arr = agents.filter(function (a) { return !t || (a.name + " " + a.specialId).toLowerCase().indexOf(t) >= 0; });
        list.innerHTML = arr.length ? arr.map(function (a, i) {
          return '<div data-i="' + agents.indexOf(a) + '" style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:16px;margin:6px 0;cursor:pointer;background:rgba(255,255,255,.06);border:1px solid rgba(255,217,120,.18)">' +
            '<div style="width:46px;height:46px;border-radius:50%;background:#222 center/cover no-repeat' + (a.photo ? ';background-image:url(' + esc(a.photo) + ')' : '') + ';box-shadow:0 0 0 1.5px ' + GOLD + '"></div>' +
            '<div style="flex:1;min-width:0"><b style="display:block;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(a.name || "وكيل") + '</b><span style="color:#c9b27a;font-size:12px">ID: ' + esc(a.specialId) + '</span></div>' +
            '<span style="font-size:12px;color:#4a2c00;background:linear-gradient(180deg,#fff0a8,#ffd400);padding:5px 12px;border-radius:14px;font-weight:800">اختيار</span></div>';
        }).join("") : '<div style="text-align:center;padding:30px;color:#c9b27a">' + (agents.length ? "لا يوجد نتايج" : "لا يوجد وكلاء شحن متاحين حاليًا") + '</div>';
      }
      draw(); q.oninput = draw;
      list.onclick = function (e) {
        var it = e.target.closest("[data-i]"); if (!it) return;
        var a = agents[Number(it.getAttribute("data-i"))]; if (!a) return;
        confirmSend(a, usd, coins, p);
      };
    }
    function confirmSend(a, usd, coins, picker) {
      var c = document.createElement("div");
      c.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:22px;direction:rtl";
      c.innerHTML = '<div style="background:#150f04;border:1px solid rgba(255,217,120,.5);border-radius:20px;padding:20px;max-width:340px;width:100%;text-align:center;color:#f6e3b0">' +
        '<div style="font-size:18px;font-weight:800;color:' + GOLD + ';margin-bottom:10px">تأكيد التحويل</div>' +
        '<div style="line-height:1.9">هتحوّل <b style="color:#5be39a">' + money(usd) + '</b> (' + fmtCoins(coins) + ' عملة)<br>للوكيل <b style="color:#fff">' + esc(a.name || "وكيل") + '</b> (ID: ' + esc(a.specialId) + ')</div>' +
        '<div style="display:flex;gap:10px;margin-top:16px"><button id="hc-cf-no" type="button" style="flex:1;border:1px solid rgba(255,217,120,.4);background:none;color:' + GOLD + ';border-radius:22px;padding:12px;font-size:15px">إلغاء</button>' +
        '<button id="hc-cf-ok" type="button" style="flex:1;border:0;border-radius:22px;padding:12px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#fff0a8,#ffd400);color:#4a2c00">تأكيد</button></div></div>';
      document.body.appendChild(c);
      $("hc-cf-no").onclick = function () { c.remove(); };
      $("hc-cf-ok").onclick = async function () {
        var wa = await rvAskWhatsapp(a, usd); if (!wa) return;
        var b = $("hc-cf-ok"); b.disabled = true; b.textContent = "جاري التحويل...";
        var r = await callEconomyApi("hostAgency/cashout", { agent: a.uid, whatsapp: wa });
        c.remove();
        if (!r || !r.ok) { toast((r && r.error) || "تعذر التحويل"); return; }
        picker.remove();
        toast("تم تحويل " + money(r.usd) + " (" + fmtCoins(r.coins) + " عملة) للوكيل ✅");
        if (await load()) render();
      };
    }
    if (await load()) render(); else close();
  }

  /* 💱 فك التارجت لكوينز (نص القيمة) */
  function rvBreakTarget(available, done) {
    var MIN = 1000, avail = Math.floor(Number(available) || 0);
    if (avail < MIN) { toast("أقل تارجت للفك 1,000"); return; }
    var fm = function (n) { return Number(n).toLocaleString("en-US"); };
    var m = document.createElement("div");
    m.style.cssText = "position:fixed;inset:0;z-index:10003;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl";
    var chip = "border:0;border-radius:18px;padding:9px 6px;flex:1;background:#e4e6eb;color:#222;font-family:inherit;font-weight:800";
    m.innerHTML = '<div style="background:#fff;color:#222;border-radius:20px;padding:18px;width:100%;max-width:380px">' +
      '<b style="font-size:17px">💱 فك التارجت</b><div style="font-size:13px;color:#666;margin:6px 0 10px">المتاح: ' + fm(avail) + ' • أقل كمية 1,000</div>' +
      '<input data-i="1" type="text" inputmode="numeric" placeholder="اكتب كمية التارجت" style="width:100%;box-sizing:border-box;padding:12px 14px;border:0;border-radius:22px;background:#e4e6eb;color:#222;font-family:inherit">' +
      '<div style="display:flex;gap:6px;margin-top:8px"><button type="button" data-v="1000" style="' + chip + '">ألف</button><button type="button" data-v="10000" style="' + chip + '">10 آلاف</button><button type="button" data-v="100000" style="' + chip + '">100 ألف</button><button type="button" data-v="1000000" style="' + chip + '">مليون</button><button type="button" data-v="' + avail + '" style="' + chip + '">الكل</button></div>' +
      '<div data-o="1" style="text-align:center;font-weight:800;color:#1a9d5c;margin:12px 0;min-height:22px"></div>' +
      '<div style="display:flex;gap:8px"><button type="button" data-ok="1" style="flex:1;border:0;border-radius:20px;padding:12px;background:#5b9bff;color:#fff;font-weight:800;font-family:inherit">فك الآن</button><button type="button" data-no="1" style="flex:1;border:0;border-radius:20px;padding:12px;background:#e4e6eb;color:#222;font-weight:800;font-family:inherit">إلغاء</button></div></div>';
    document.body.appendChild(m);
    var inp = m.querySelector("[data-i]"), out = m.querySelector("[data-o]"), busy = false;
    function val() { return Number(String(inp.value).replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/[^0-9]/g, "")) || 0; }
    function show() { var n = val(); out.textContent = n ? "هيوصل محفظتك " + fm(Math.floor(n / 2)) + " 🪙" : ""; }
    inp.oninput = show;
    m.onclick = async function (e) {
      var b = e.target.closest("button");
      if (!b || busy) return;
      if (b.hasAttribute("data-no")) { m.remove(); return; }
      if (b.hasAttribute("data-v")) { inp.value = b.getAttribute("data-v"); show(); return; }
      var n = val();
      if (n < MIN) { toast("أقل كمية 1,000"); return; }
      if (n > avail) { toast("التارجت المتاح " + fm(avail) + " بس"); return; }
      if (!global.confirm("فك " + fm(n) + " من التارجت وتاخد " + fm(Math.floor(n / 2)) + " كوينز؟")) return;
      busy = true; b.textContent = "جاري الفك...";
      var r = await callEconomyApi("hostAgency/breakTarget", { amount: n });
      busy = false;
      if (!r || !r.ok) { b.textContent = "فك الآن"; toast((r && r.error) || "تعذر فك التارجت"); return; }
      m.remove(); toast("تم ✅ وصل محفظتك " + fm(r.coins) + " كوينز");
      if (done) done();
    };
  }

  /* ===== تصميم وكلاء الشحن ونافذة الواتساب ===== */
  var RVW_TICK = '<svg viewBox="0 0 24 24" aria-label="موثق"><path fill="#1488f5" d="M12 1l2.6 2.1 3.3-.2.9 3.2 2.8 1.8-1.2 3.1 1.2 3.1-2.8 1.8-.9 3.2-3.3-.2L12 23l-2.6-2.1-3.3.2-.9-3.2-2.8-1.8L3.600 13 2.400 9.900l2.800-1.800.9-3.200 3.300.2z"/><path fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M7.5 12.3l3 3 6-6"/></svg>';
  function rvwStyle() {
    if (document.getElementById("rvw-css")) return;
    var st = document.createElement("style"); st.id = "rvw-css";
    st.textContent = [
      '.rvw{position:fixed;inset:0;display:flex;direction:rtl;font-family:inherit;color:#24124a;background:rgba(22,8,48,.72)}',
      '.rvw *{box-sizing:border-box;font-family:inherit}.rvw button{cursor:pointer}',
      '.rvw-x{width:42px;height:42px;flex:none;border:0;border-radius:50%;background:#ece9f4;color:#24124a;font-size:20px;font-weight:800}',
      '.rvw-sheet{margin-top:auto;width:100%;max-height:84vh;display:flex;flex-direction:column;background:#fff;border-radius:28px 28px 0 0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 10px);animation:rvw-up .25s ease-out}',
      '.rvw-head{display:flex;align-items:center;gap:6px;text-align:center}.rvw-head h3{margin:0;font-size:20px;display:flex;justify-content:center;align-items:center;gap:6px}',
      '.rvw-head h3 svg{width:22px;height:22px}.rvw-head small{display:block;font-size:12.5px;margin-top:3px}',
      '.rvw-amt{display:flex;justify-content:space-between;align-items:center;margin:10px 0;padding:10px 20px;border-radius:22px;background:#24124a;border:3px solid #e8b32e;color:#fff;font-weight:800}',
      '.rvw-amt strong{font-size:30px;color:#ffd451;direction:ltr}',
      '.rvw-search{width:100%;flex:none;padding:12px 16px;border:0;border-radius:24px;background:#ecebf2;color:#24124a;font-size:15px}',
      '.rvw-list{overflow:auto;min-height:170px;padding:4px 0;text-align:center}',
      '.rvw-ag{width:100%;display:flex;align-items:center;gap:12px;margin:8px 0;padding:8px 10px;border:1.5px solid #e8b32e;border-radius:20px;background:#fff;color:#24124a;text-align:right}',
      '.rvw-ag:active{background:#fff6dc}',
      '.rvw-av{position:relative;width:56px;height:56px;flex:none;border-radius:50%;border:3px solid #e8b32e;background:#ddd center/cover no-repeat}',
      '.rvw-av svg{position:absolute;width:21px;height:21px;left:-5px;bottom:-4px}',
      '.rvw-who{flex:1;min-width:0}.rvw-who b{display:block;font-size:16px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
      '.rvw-id{display:inline-block;margin-top:3px;padding:1px 14px;border-radius:12px;background:#e4dcfa;font-size:12px;font-weight:700}',
      '.rvw-go{width:36px;height:36px;flex:none;border-radius:50%;background:#24124a;color:#fff;font-size:24px;line-height:32px;text-align:center}',
      '.rvw-wrap{overflow:auto;padding:16px}.rvw-card{position:relative;margin:auto;width:100%;max-width:400px;padding-top:44px;animation:rvw-up .25s ease-out}',
      '.rvw-wa{position:absolute;top:0;left:50%;margin-left:-45px;width:90px;height:90px;border-radius:50%;background:#16b72f;border:5px solid #f2bd30;box-shadow:0 0 22px #f2bd30aa;display:flex;align-items:center;justify-content:center}',
      '.rvw-box{background:#fff;border-radius:28px;padding:52px 16px 16px;text-align:center}',
      '.rvw-box>.rvw-x{position:absolute;top:56px;left:10px;width:34px;height:34px;font-size:16px}',
      '.rvw-title{display:inline-block;margin:4px 0 0;padding:7px 24px;border-radius:24px;background:#24124a;border:3px solid #e8b32e;color:#fff;font-size:19px}',
      '.rvw-box p{margin:10px 0;font-size:14px;font-weight:700;line-height:1.7}',
      '.rvw-sel{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1.5px solid #e8b32e;border-radius:20px;text-align:right}',
      '.rvw-price{flex:none;padding:8px 14px;border-radius:16px;background:#24124a;border:2px solid #e8b32e;color:#ffd451;font-size:22px;font-weight:800;direction:ltr}',
      '.rvw-num{width:100%;margin-top:10px;padding:13px;border:2.5px solid #e8b32e;border-radius:22px;background:#fff;color:#24124a;font-size:20px;text-align:center;direction:ltr;outline:0}',
      '.rvw-num:focus{box-shadow:0 0 0 3px #e8b32e55}.rvw-err{min-height:20px;color:#d32f2f;font-size:13px;font-weight:700}',
      '.rvw-note{font-size:13px;margin:2px 0 10px}',
      '.rvw-ok,.rvw-no{width:100%;padding:13px;border-radius:26px;font-size:17px;font-weight:800}',
      '.rvw-ok{background:linear-gradient(#1bcb36,#0b8a22);border:3px solid #e8b32e;color:#fff}',
      '.rvw-no{margin-top:8px;background:#fff;border:2px solid #3a1680;color:#24124a}',
      '@keyframes rvw-up{from{transform:translateY(40px);opacity:0}}',
      '@media (prefers-reduced-motion:reduce){.rvw-sheet,.rvw-card{animation:none}}'
    ].join("");
    document.head.appendChild(st);
  }
  function rvwAvatar(a) {
    return '<div class="rvw-av"' + (a.photo ? ' style="background-image:url(' + esc(a.photo) + ')"' : '') + '>' + RVW_TICK + '</div>';
  }

  /* نافذة رقم الواتساب: بترجع الرقم أو "" لو اتلغت */
  function rvAskWhatsapp(a, usd) {
    rvwStyle();
    if (document.getElementById("rvw-ask")) return Promise.resolve("");
    return new Promise(function (resolve) {
      var m = document.createElement("div"); m.id = "rvw-ask"; m.className = "rvw rvw-wrap"; m.style.zIndex = "10004";
      m.innerHTML = '<div class="rvw-card" role="dialog" aria-modal="true">' +
        '<div class="rvw-box"><button type="button" class="rvw-x" data-no="1" aria-label="إغلاق">✕</button>' +
        '<h3 class="rvw-title">👑 رقم الواتساب الخاص بك</h3>' +
        '<p>اكتب رقم الواتساب الخاص بك لكي وكيل الشحن يبعتلك الفلوس عليه</p>' +
        '<div class="rvw-sel">' + rvwAvatar(a) + '<div class="rvw-who"><b>' + esc(a.name || "وكيل") + '</b><span class="rvw-id">ID: ' + esc(a.specialId) + '</span></div>' +
        '<span class="rvw-price">$' + (Math.round((Number(usd) || 0) * 100) / 100) + '</span></div>' +
        '<input class="rvw-num" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="+201012345678" aria-label="رقم الواتساب">' +
        '<div class="rvw-err" role="alert"></div><div class="rvw-note">⚠️ راجع الرقم كويس قبل التأكيد</div>' +
        '<button type="button" class="rvw-ok" data-ok="1">✓ تأكيد التحويل</button>' +
        '<button type="button" class="rvw-no" data-no="1">إلغاء</button></div>' +
        '<div class="rvw-wa"><svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.600z"/><path fill="#fff" stroke="none" d="M8.800 7.500c.4-.3 1-.2 1.200.2l.9 2.100-.8 1c.8 1.600 1.900 2.600 3.500 3.400l.8-1 2.100 1c.2 1.2-.9 2.300-2.200 2.300-3.3 0-7.100-3.900-7.100-7 0-.8.7-1.600 1.600-2z"/></svg></div></div>';
      document.body.appendChild(m);
      var input = m.querySelector("input"), err = m.querySelector(".rvw-err");
      function done(v) { m.remove(); resolve(v); }
      function submit() {
        var v = String(input.value || "")
          .replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); })
          .replace(/[^0-9+]/g, "");
        if (v.length < 8) { err.textContent = "اكتب رقم واتساب صحيح (8 أرقام على الأقل)"; input.focus(); return; }
        done(v);
      }
      m.onclick = function (e) {
        e.stopPropagation();
        if (e.target.closest("[data-no]")) return done("");
        if (e.target.closest("[data-ok]")) submit();
      };
      input.oninput = function () { err.textContent = ""; };
      input.onkeydown = function (e) { if (e.key === "Enter") submit(); };
    });
  }

  /* ===== 🏢 وكالتي: مركز وكالة المضيفين ===== */
  async function openHostAgency() {
    var old = $("ha-sheet"); if (old) old.remove();
    var o = document.createElement("div"); o.id = "ha-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:#f3f4f7;color:#222;direction:rtl;font-family:inherit;display:flex;flex-direction:column";
    var BTN = "border:0;border-radius:26px;padding:14px;font-weight:800;font-size:16px;width:100%;margin-top:10px;";
    var INP = "width:100%;box-sizing:border-box;padding:12px 14px;border-radius:22px;border:0;background:#e4e6eb;font-size:14px;color:#222;font-family:inherit";
    var CARD = "background:#fff;border-radius:18px;padding:14px;margin-bottom:12px";
    o.innerHTML = '<div style="background:linear-gradient(#5b9bff,#f3f4f7);padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 14px;display:flex;align-items:center;justify-content:space-between">' +
      '<button id="ha-back" type="button" style="background:none;border:0;font-size:30px;line-height:1;width:40px;color:#222">›</button><b id="ha-title" style="font-size:18px">مركز الوكالة</b>' +
      '<button id="ha-help" type="button" style="width:40px;height:30px;background:none;border:0;font-size:22px;font-weight:800;color:#222">؟</button></div>' +
      '<div id="ha-body" style="flex:1;overflow:auto;padding:0 12px calc(env(safe-area-inset-bottom,0px) + 18px)"></div>';
    document.body.appendChild(o);
    var D = null, stack = [{ p: "home" }], tab = { manage: "hosts", flow: "in" }, sel = 0, found = null;
    var body = $("ha-body"), money = function (n) { return "$" + (Math.round((Number(n) || 0) * 100) / 100); };
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    var when = function (t) { if (!t) return "-"; var d = new Date(t); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()); };
    var day = function (t) { return when(t).slice(0, 10); };
    var ava = function (u) { return u.photo ? '<img src="' + esc(u.photo) + '" style="width:44px;height:44px;border-radius:50%;object-fit:cover" alt="">' : '<span style="width:44px;height:44px;border-radius:50%;background:#c9d6ff;display:inline-flex;align-items:center;justify-content:center;font-size:20px">👤</span>'; };
    var urow = function (u, extra) { return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eee">' + '<span data-prof="' + esc(u.uid || "") + '" style="cursor:pointer;display:inline-flex">' + ava(u) + '</span>' + '<div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(u.name || "مستخدم") + '</b><span style="color:#777;font-size:13px">' + esc(u.specialId || "") + '</span></div>' + (extra || "") + '</div>'; };
    var pill = function (a, v, txt, bg) { return '<button type="button" data-a="' + a + '" data-v="' + esc(v || "") + '" style="border:0;border-radius:20px;padding:9px 20px;background:' + (bg || "#5b9bff") + ';color:#fff;font-weight:700">' + txt + '</button>'; };
    var flag = function (c) { try { return c ? flagEmoji(c) : ""; } catch (e) { return ""; } };
    var agPhoto = function (x, s) { return x && x.photo ? '<img src="' + esc(x.photo) + '" style="width:' + s + 'px;height:' + s + 'px;border-radius:16px;object-fit:cover;background:#fff" alt="">' : '<span style="width:' + s + 'px;height:' + s + 'px;border-radius:16px;background:#c9d6ff;display:inline-flex;align-items:center;justify-content:center;font-size:' + Math.floor(s / 2) + 'px">🏢</span>'; };
    var hostsCard = function () {
      var hs = D.hosts || [], items = hs.slice(0, 8).map(function (u) {
        return '<button type="button" data-prof="' + esc(u.uid || "") + '" style="background:none;border:0;padding:0;text-align:center;color:inherit;font-family:inherit;min-width:0">' +
          (u.photo ? '<img src="' + esc(u.photo) + '" alt="" style="width:58px;height:58px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #5b9bff">' : '<span style="width:58px;height:58px;border-radius:50%;background:#c9d6ff;display:inline-flex;align-items:center;justify-content:center;font-size:24px">👤</span>') +
          '<span style="display:block;font-size:12px;margin-top:5px;color:#444;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(u.name || "مضيف") + '</span></button>';
      }).join("");
      /* 👑 الوكيل أولاً: صورته بإطار ذهبي + شارة Agency + "الوكيل"، والمضيفين تحته */
      var me = S.me || {}, mePhoto = me.photo ? '<img src="' + esc(me.photo) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">' : '<span style="font-size:34px">👤</span>';
      var agentBlock = '<div data-prof="' + esc(me.id || "") + '" style="display:flex;align-items:center;gap:14px;padding:14px;margin-bottom:14px;border-radius:16px;cursor:pointer;background:linear-gradient(135deg,#2a1a5e,#4c2a9a);box-shadow:inset 0 0 0 1.5px rgba(255,214,102,.65),0 6px 18px rgba(76,42,154,.28);position:relative;overflow:hidden">' +
        '<span style="position:relative;flex:none;width:78px;height:78px"><span style="display:flex;align-items:center;justify-content:center;width:78px;height:78px;border-radius:50%;padding:3px;box-sizing:border-box;background:linear-gradient(135deg,#ffe38a,#d99a1c,#fff0b3);box-shadow:0 0 14px rgba(255,205,80,.55)"><span style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:#3a2680">' + mePhoto + '</span></span>' +
        '<span style="position:absolute;top:-13px;left:50%;transform:translateX(-50%);font-size:22px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))">👑</span></span>' +
        '<span style="flex:1;min-width:0"><span style="display:inline-block;font-size:11px;font-weight:800;letter-spacing:.3px;padding:2px 10px;border-radius:20px;color:#3b2500;background:linear-gradient(135deg,#ffe38a,#f2b632)">الوكيل</span>' +
        '<b style="display:block;margin-top:5px;font-size:17px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(me.name || "الوكيل") + '</b>' +
        '<span style="display:block;font-size:12px;color:rgba(255,255,255,.72);margin-top:2px">ID: ' + esc(me.specialId || "-") + '</span></span>' +
        '<span style="flex:none;display:flex;align-items:center">' + (function () { try { return RVB.role("ag", "l"); } catch (e) { return ""; } })() + '</span></div>';
      return '<div style="' + CARD + '">' + agentBlock + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:17px">👥 مضيفيني (' + hs.length + ')</b>' +
        (hs.length ? '<button type="button" data-a="go" data-v="manage" style="background:none;border:0;color:#5b9bff;font-weight:700">عرض الكل ›</button>' : '') + '</div>' +
        (hs.length ? '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px 8px">' + items + '</div>' : '<div style="text-align:center;color:#888;padding:10px 0">لا يوجد مضيفين مسجلين لديك بعد</div>') + '</div>';
    };
    var agRow = function (c, extra) { return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0">' + agPhoto(c, 52) + '<div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(c.name || "وكالة") + ' ' + flag(c.country) + '</b><span style="color:#777;font-size:13px">ID: ' + (c.agencyId || "-") + ' — المضيفين: ' + (c.hosts || 0) + '</span></div>' + (extra || "") + '</div>'; };
    var setup = { photo: "", name: "", phone: "", country: "" }, fres = null;
    function shrink(file) { return new Promise(function (ok, no) { var fr = new FileReader(); fr.onerror = no; fr.onload = function () { var im = new Image(); im.onerror = no; im.onload = function () { var s = Math.min(im.width, im.height), cv = document.createElement("canvas"); cv.width = cv.height = 320; cv.getContext("2d").drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 320, 320); ok(cv.toDataURL("image/jpeg", 0.82)); }; im.src = fr.result; }; fr.readAsDataURL(file); }); }
    var empty = function (t) { return '<div style="text-align:center;color:#888;padding:34px 0"><div style="font-size:54px">📦</div>' + esc(t || "لا توجد بيانات") + '</div>'; };
    var th = function (cols) { return '<div style="display:flex;background:#fff3d6;border-radius:14px 14px 0 0;padding:12px 6px;font-size:13px;color:#333">' + cols.map(function (c) { return '<div style="flex:1;text-align:center">' + c + '</div>'; }).join("") + '</div>'; };
    var td = function (cols) { return '<div style="display:flex;align-items:center;padding:10px 6px;border-bottom:1px solid #f0f0f0;font-size:13px;color:#555">' + cols.map(function (c) { return '<div style="flex:1;text-align:center;min-width:0">' + c + '</div>'; }).join("") + '</div>'; };
    var tabs = function (key, list) { return '<div style="display:flex;margin:4px 0 12px">' + list.map(function (t) { var on = tab[key] === t[0]; return '<button type="button" data-a="tab" data-v="' + key + ':' + t[0] + '" style="flex:1;background:none;border:0;padding:10px 2px;font-size:15px;font-weight:' + (on ? 800 : 500) + ';color:' + (on ? "#111" : "#888") + ';border-bottom:3px solid ' + (on ? "#2fae7a" : "transparent") + '">' + t[1] + '</button>'; }).join("") + '</div>'; };
    var salaryTable = function (dia) {
      var cfg = D.config, rows = cfg.salary.map(function (s) {
        var hit = dia != null && dia >= s.target;
        return '<div style="display:flex;text-align:center;margin-top:5px;border-radius:10px;background:' + (hit ? "linear-gradient(#ffe08a,#f0a830)" : "linear-gradient(#e6b35c,#b9792a)") + ';color:#fff;font-weight:800;padding:9px 4px"><div style="flex:1">' + s.level + '</div><div style="flex:1.4">' + s.target.toLocaleString("en-US") + ' 🪙</div><div style="flex:1">' + s.usd + ' دولار</div></div>';
      }).join("");
      return '<div style="background:linear-gradient(#2b1a5e,#4b2a9a);border-radius:18px;padding:12px;color:#fff;margin-bottom:12px"><div style="text-align:center;font-weight:800;font-size:17px;color:#ffd979;margin-bottom:8px">❄️ جدول المضيفين ❄️</div><div style="text-align:center;font-size:12px;margin-bottom:8px">كل مليون = $10 من غير حد أقصى</div>' +
        '<div style="display:flex;text-align:center;font-size:13px;gap:4px"><div style="flex:1;background:#d9607a;border-radius:8px;padding:6px">المستوى</div><div style="flex:1.4;background:#2aa6a0;border-radius:8px;padding:6px">التارجت</div><div style="flex:1;background:#d9607a;border-radius:8px;padding:6px">راتب المضيف</div></div>' + rows + '<div style="text-align:center;font-size:12px;opacity:.85;margin-top:10px">الهدايا بتتحسب في التارجت: هدية عادية ' + (cfg.giftPct != null ? cfg.giftPct : 100) + '% — هدية الحظ ' + (cfg.luckyPct != null ? cfg.luckyPct : 5) + '%</div></div>';
    };
    var POLICY = ["الارتباط الحصري: يُسمح لكل مضيف بالانضمام إلى وكالة واحدة فقط في نفس الوقت. وفي حال مخالفة هذه القاعدة، سيتم خصم كامل راتب المخالف.",
      "حيادية المنصة: يُمنع مناقشة أو الترويج لسياسات أي منصة أخرى داخل منصة REAL VOICE. وفي حال المخالفة، سيتم خصم كامل الراتب وجميع المكافآت.",
      "الحصول على العملات بطرق مشروعة: يُمنع منعًا باتًا الحصول على العملات بطرق غير قانونية، بما في ذلك على سبيل المثال لا الحصر عمليات استرداد الأموال. وفي حال المخالفة، سيتم خصم كامل الراتب وحظر الحساب.",
      "منع استقطاب المضيفين: يُمنع على أي وكالة استقطاب مضيفين تابعين لوكالات أخرى، سواء في الأماكن العامة أو الخاصة. وفي حال حدوث مخالفة، يمكن تقديم الأدلة إلى الإدارة، وسيقوم المسؤولون، وفقًا للحالة، باتخاذ الإجراءات المناسبة، بما في ذلك التحذير أو حظر الحساب أو خصم ما بين 10% و50% من راتب الجهة التي قامت باستقطاب المضيفين."];
    function ask(title, fields) {
      return new Promise(function (ok) {
        var m = document.createElement("div");
        m.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px";
        m.innerHTML = '<div style="background:#fff;color:#222;border-radius:20px;padding:18px;width:100%;max-width:380px"><b style="font-size:16px;color:#222">' + esc(title) + '</b>' + fields.map(function (f, i) { return '<input id="ha-f' + i + '" type="' + (f.type || "text") + '" inputmode="' + (f.mode || "text") + '" placeholder="' + esc(f.ph) + '" value="' + esc(f.val || "") + '" style="' + INP + ';margin-top:10px">'; }).join("") +
          '<div style="display:flex;gap:8px;margin-top:14px"><button id="ha-ok" type="button" style="flex:1;border:0;border-radius:20px;padding:12px;background:#5b9bff;color:#fff;font-weight:800">تأكيد</button><button id="ha-no" type="button" style="flex:1;border:0;border-radius:20px;padding:12px;background:#e4e6eb;font-weight:700">إلغاء</button></div></div>';
        document.body.appendChild(m);
        m.querySelector("#ha-ok").onclick = function () { var v = fields.map(function (f, i) { return m.querySelector("#ha-f" + i).value.trim(); }); m.remove(); ok(v); };
        m.querySelector("#ha-no").onclick = function () { m.remove(); ok(null); };
      });
    }
    async function load() {
      var r = await callEconomyApi("hostAgency/me", {});
      if (!r.ok) { toast(r.error || "تعذر تحميل الوكالة"); return false; }
      D = r; return true;
    }
    var TITLES = { home: "مركز الوكالة", manage: "مركز الوكالة", flow: "مركز الوكالة", hostacc: "حساب المضيف وسحب المضيف", withdraw: "مبلغ وطريقة السحب", exchange: "مبلغ وطريقة السحب", ledger: "سجل التغييرات", policy: "سياسة الوكالة", hhome: "وكالتي", find: "انضمام لوكالة", setup: "إنشاء وكالة" };
    /* قفلت قد ماذا وباقي قد ماذا في تارجت الشهر */
    var targetCard = function () {
      var T = D.target; if (!T) return "";
      var list = D.config.salary, done = null, next = null;
      var lv = Math.floor(T.d / 1000000); if (lv) done = { level: lv, target: lv * 1000000, usd: lv * 10 }; next = { level: lv + 1, target: (lv + 1) * 1000000, usd: (lv + 1) * 10 };
      var from = done ? done.target : 0, pct = next ? Math.max(0, Math.min(100, Math.floor((T.d - from) / (next.target - from) * 100))) : 100;
      var line = function (a, b, c) { return '<div style="display:flex;justify-content:space-between;margin-top:8px"><span style="color:#cfc4f5">' + a + '</span><b style="color:' + (c || "#fff") + '">' + b + '</b></div>'; };
      return '<div style="background:linear-gradient(#2b1a5e,#4b2a9a);border-radius:18px;padding:16px;color:#fff;margin-bottom:12px"><b style="font-size:16px;color:#ffd979">🎯 تارجت الشهر</b>' +
        line("قفلت", "🪙 " + T.d.toLocaleString("en-US")) +
        line("المستوى", done ? done.level + " ($" + done.usd + ")" : "بعد") +
        '<div style="height:14px;border-radius:9px;background:rgba(255,255,255,.18);margin-top:12px;overflow:hidden;direction:rtl"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#f0a830,#ffe08a)"></div></div>' +
        (T.capped ? line("استلمت أقصى راتب للشهر", "👑") : next ? line("باقي على مستوى " + next.level + " ($" + next.usd + ")", "🪙 " + (next.target - T.d).toLocaleString("en-US"), "#ffe08a") : line("قفلت أعلى مستوى", "🎉")) +
        line("متاح للتحويل", money(T.claimable), "#7df0b0") + (T.paid ? line("اتحول الشهر هذا", money(T.paid)) : "") + (T.lastDue ? line("منه باقي الشهر الذي فات", money(T.lastDue)) : "") +
        '<button type="button" data-a="cashout"' + (T.claimable > 0 ? "" : " disabled") + ' style="' + BTN + 'background:#2eae72;color:#fff;opacity:' + (T.claimable > 0 ? 1 : .45) + '">تحويل ' + money(T.claimable) + ' لوكيل شحن</button>' +
        '<button type="button" data-a="break" style="' + BTN + 'background:#ffd979;color:#4a2c00">💱 فك التارجت لكوينز</button></div>';
    };
    function termsCard() {
      var t = (D.agency || {}).terms || {};
      return '<div style="' + CARD + '"><b style="font-size:17px">📜 شروط الوكالة</b><p style="color:#888;font-size:13px;margin:6px 0 10px">الشروط هذه بتظهر للسوبر أدمن مع بيانات الوكالة.</p>' +
        '<textarea id="ha-terms" maxlength="600" rows="4" placeholder="اكتب شروط الوكالة للمضيفين" style="' + INP + ';resize:none;font-family:inherit">' + esc(t.text || "") + '</textarea>' +
        '<input id="ha-tmin" type="number" inputmode="numeric" min="0" placeholder="الحد الأدنى للتارجت لكل مضيف في الشهر (ماس)" value="' + (t.minTarget ? esc(String(t.minTarget)) : "") + '" style="' + INP + ';margin-top:8px">' +
        '<button type="button" data-a="terms" style="' + BTN + 'background:#2eae72;color:#fff;margin-top:10px">حفظ الشروط</button></div>';
    }
    function view() {
      var pg = stack[stack.length - 1].p, a = D.agency || {}, h = "";
      $("ha-title").textContent = TITLES[pg] || "مركز الوكالة";
      $("ha-help").style.visibility = (pg === "home" || pg === "manage" || pg === "flow") ? "visible" : "hidden";
      if (pg === "policy") {
        /* 📘 شرح مركز الوكالة */
        var box = function (icon, title, color, lines) { return '<div style="background:#fff;border-radius:18px;margin-bottom:12px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.07)"><div style="background:' + color + ';color:#fff;padding:12px 16px;font-weight:800;font-size:16px">' + icon + ' ' + title + '</div><div style="padding:6px 16px">' + lines.map(function (l) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #f0f0f4;color:#444;line-height:1.7"><span>' + l[0] + '</span>' + (l[1] ? '<b style="white-space:nowrap;color:#222">' + l[1] + '</b>' : '') + '</div>'; }).join("") + '</div></div>'; };
        h = '<div style="border-radius:20px;padding:20px;margin-bottom:12px;text-align:center;color:#fff;background:linear-gradient(135deg,#2b1a5e,#6a35c8)"><div style="font-size:40px">🏢</div><b style="font-size:20px;color:#ffd979">دليل وكالة المضيفين</b><div style="margin-top:6px;opacity:.9">كل الذي محتاج تعرفه في مكان واحد</div></div>' +
          box("🎯", "تارجت المضيف", "#6a35c8", [["كل مليون يتقفل", "10$"], ["الهدية العادية بتتحسب", "100%"], ["هدية الحظ بتتحسب", "5%"], ["التارجت بيفضل محفوظ ويتجمع", "3 شهور"]]) +
          box("🤝", "عمولة الوكيل", "#2fae7a", [["على كل مليون يقفله مضيف لديك أو تقفله أنت", "2$"], ["العمولة بتنزل تلقائي في الرصيد المتاح"], ["أقصى عدد مضيفين", String(D.config.maxHosts)]]) +
          box("🏆", "مكافأة كاس روم (لوكيل المضيفين)", "#e59b12", [["غرفتك توصل 7 مليون في الأسبوع", "مليون"], ["غرفتك توصل 14 مليون (الإجمالي)", "2 مليون"]]) +
          box("💵", "السحب والتحويل", "#3b82f6", [["تحويل التارجت أو الرصيد لوكيل شحن مفعّل"], ["السحب إلى حسابك أو استبدال الرصيد بعملات"], ["فك التارجت لكوينز (أقل كمية 1,000)", "50%"]]) +
          box("⚠️", "القوانين", "#ef4444", POLICY.map(function (p) { return [esc(p)]; }));
      } else if (pg === "home") {
        h = '<div style="border-radius:20px;padding:18px;color:#fff;background:linear-gradient(135deg,#0a3fd8,#25b9ff);display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div style="display:flex;align-items:center;gap:12px">' + agPhoto(a, 60) + '<div><b style="font-size:22px">' + esc(a.name || "الوكالة") + '</b> ' + flag(a.country) + '<div style="margin-top:6px;opacity:.95">ID: ' + (a.agencyId || "-") + '</div><div>عدد المضيفين: ' + (D.hosts || []).length + '/' + D.config.maxHosts + '</div></div></div>' +
          '<button type="button" data-a="go" data-v="manage" style="border:0;border-radius:24px;padding:12px 26px;background:#ffa726;color:#fff;font-weight:800">إدارة</button></div>' + targetCard() + hostsCard() + termsCard() +
          '<div style="' + CARD + '"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">الرصيد المتاح</b><button type="button" data-a="go" data-v="ledger" style="background:none;border:0;color:#ef4444;text-decoration:underline">سجل التغييرات</button></div>' +
          '<div style="font-size:34px;font-weight:900;margin:8px 0 14px">' + money(a.balance) + '</div><div style="color:#888;font-size:13px;margin:-8px 0 12px">عمولتك $2 على كل مليون يقفله أي مضيف لديك أو تقفله أنت، وبتنزل هنا تلقائي.</div>' +
          [["دخل الوكيل لهذا الشهر", money(a.monthIn)], ["إجمالي السحوبات لهذا الشهر", money(a.monthOut)], ["المبلغ بانتظار التأكيد", money(a.pending)]].map(function (r) { return '<div style="display:flex;justify-content:space-between;padding:13px 0;border-top:1px solid #eee;color:#666"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join("") +
          [["دخل المضيف وسحب المضيف", "flow"], ["حساب المضيف وسحب المضيف", "hostacc"]].map(function (r) { return '<button type="button" data-a="go" data-v="' + r[1] + '" style="display:flex;justify-content:space-between;width:100%;background:none;border:0;border-top:1px solid #eee;padding:13px 0;color:#666;font-size:inherit"><span>' + r[0] + '</span><span>‹</span></button>'; }).join("") + '</div>' +
          '<button type="button" data-a="toagent" style="' + BTN + 'background:#5b9bff;color:#fff">تحويل لوكيل شحن</button>' +
          '<button type="button" data-a="go" data-v="withdraw" style="' + BTN + 'background:#ffa726;color:#fff">السحب إلى حسابي</button>' +
          '<button type="button" data-a="go" data-v="exchange" style="' + BTN + 'background:#fff;color:#f59e0b;border:1.5px solid #ffa726">استبدال العملات</button>';
      } else if (pg === "manage") {
        h = tabs("manage", [["hosts", "إدارة المضيفين"], ["req", "مراجعة الطلبات"], ["invite", "دعوة مضيف"]]);
        if (tab.manage === "hosts") h += '<div style="' + CARD + '">' + ((D.hosts || []).map(function (u) { return urow(u, pill("remove", u.uid, "إزالة")); }).join("") || empty()) + '</div>';
        else if (tab.manage === "req") h += '<div style="' + CARD + '">' + ((D.requests || []).map(function (u) { return urow(u, u.dir === "apply" ? pill("approve", u.uid, "قبول", "#2fae7a") + ' ' + pill("cancel", u.uid, "رفض", "#9aa3b2") : '<span style="color:#f59e0b;font-size:12px">دعوة بانتظار موافقته</span> ' + pill("cancel", u.uid, "إلغاء", "#9aa3b2")); }).join("") || empty("لا توجد بيانات أخرى~")) + '</div>';
        else h += '<input id="ha-q" inputmode="numeric" placeholder="أدخل UID للبحث ودعوة المضيف للانضمام إلى الوكالة" style="' + INP + '"><div id="ha-found" style="' + (found ? CARD + ";margin-top:12px" : "") + '">' + (found ? urow(found, pill("invite", found.uid, "دعوة")) : "") + '</div>';
      } else if (pg === "flow") {
        var ds = (D.hosts || []).reduce(function (s, u) { return s + u.diamonds; }, 0), now = Date.now();
        h = tabs("flow", [["in", "دخول المضيف"], ["out", "خروج المضيف من الوكالة"]]) +
          '<div style="background:#e9ebf0;border-radius:14px;padding:12px;margin-bottom:10px;display:flex;justify-content:space-between"><span>اختيار الوقت:</span><span style="color:#666">' + day(now - 6 * 864e5) + '~' + day(now) + '</span></div>';
        if (tab.flow === "in") h += '<div style="background:#e9ebf0;border-radius:14px;padding:12px;margin-bottom:10px">الألماس المتبقي: <b style="color:#f59e0b">💎 ' + ds + '</b></div><div style="background:#fff;border-radius:14px;overflow:hidden">' + th(["المضيف", "ألماس المضيف", "التاريخ الصالح", "المدة الصالحة"]) +
          ((D.hosts || []).map(function (u) { return td(["<div>" + ava(u) + "</div><small>ID: " + esc(u.specialId) + "</small>", u.diamonds, day(u.joinedAt), Math.max(0, Math.floor((now - u.joinedAt) / 864e5)) + " يوم"]); }).join("") || empty()) + '<div style="text-align:center;color:#999;padding:14px">تم تحميل الكل</div></div>';
        else h += '<div style="background:#fff;border-radius:14px;overflow:hidden">' + th(["المضيف", "حالة المضيف", "وقت الخروج"]) +
          ((D.logs || []).filter(function (l) { return l.type === "exit"; }).map(function (l) { return td(["<div>" + ava(l.user) + "</div><small>ID: " + esc(l.user.specialId) + "</small>", esc(l.state || "طبيعي"), when(l.t)]); }).join("") || empty()) + '<div style="text-align:center;color:#999;padding:14px">تم تحميل الكل</div></div>';
      } else if (pg === "hostacc") {
        h = '<div style="' + CARD + '">' + ((D.hosts || []).map(function (u) { return urow(u, '<b style="color:#f59e0b">💎 ' + u.diamonds + '</b>'); }).join("") || empty()) + '</div>';
      } else if (pg === "ledger") {
        h = (D.ledger || []).map(function (l) { return '<div style="' + CARD + '"><div style="display:flex;justify-content:space-between"><b>' + esc(l.note || l.type) + '</b></div><div style="font-size:28px;font-weight:900;margin:6px 0">' + (l.amount >= 0 ? "+" : "-") + money(Math.abs(l.amount)) + '</div><div style="color:#888;font-size:13px">الرصيد بعد: ' + money(l.after) + '<br>' + when(l.t) + '</div></div>'; }).join("") || '<div style="text-align:center;color:#999;padding:40px">لا يوجد المزيد</div>';
      } else if (pg === "withdraw") {
        h = '<div style="' + CARD + '"><div style="color:#666;font-size:13px">الرصيد المتاح</div><b style="font-size:26px">' + money(a.balance) + '</b><input id="ha-wamt" type="number" inputmode="decimal" min="' + D.config.minWithdraw + '" placeholder="المبلغ بالدولار" style="' + INP + ';margin-top:10px"><button type="button" data-a="withdraw" style="' + BTN + 'background:#ffa726;color:#fff">اسحب إلى الطريقة الافتراضية</button></div>' +
          D.config.methods.map(function (m) {
            var bound = a.payout && a.payout[m.id], def = a.defaultMethod === m.id;
            return '<div style="' + CARD + ';display:flex;align-items:center;justify-content:space-between"><div><b style="font-size:18px">' + esc(m.name) + '</b>' + (def ? ' <span style="color:#2fae7a;font-size:12px">✓ افتراضية</span>' : '') + '<div style="color:#666;font-size:13px;margin-top:6px">رسوم المعالجة: ' + esc(m.fee) + '</div>' + (bound ? '<div style="color:#999;font-size:12px;margin-top:4px">' + esc(bound.account) + '</div>' : '') + '</div><div style="display:flex;flex-direction:column;gap:6px">' + pill("bind", m.id, bound ? "تعديل" : "ربط") + (bound && !def ? pill("default", m.id, "افتراضي", "#ffa726") : "") + '</div></div>';
          }).join("");
      } else if (pg === "exchange") {
        var c = D.config, opts = c.exchange.map(function (u, i) { var on = sel === i; return '<button type="button" data-a="pick" data-v="' + i + '" style="display:flex;justify-content:space-between;width:100%;border:2px solid ' + (on ? "#f59e0b" : "transparent") + ';background:#f3f4f7;border-radius:14px;padding:16px 14px;margin-bottom:10px;font-size:16px;font-weight:700"><span style="color:#f59e0b">🪙 ' + Math.floor(u * c.rate) + '</span><span>القيمة $' + u + '</span></button>'; }).join("");
        h = '<div style="border-radius:20px;padding:20px;color:#fff;background:linear-gradient(135deg,#0a3fd8,#25b9ff);margin-bottom:12px"><div>المبلغ القابل للاستبدال</div><div style="font-size:34px;font-weight:900;margin-top:6px">' + money(a.balance) + '</div></div>' +
          '<div style="' + CARD + '"><b style="font-size:17px;display:block;text-align:center">اختر عدد العملات التي تريد استبدالها</b><p style="text-align:center;color:#888;font-size:13px;margin:6px 0 14px">بعد نجاح عملية الاستبدال، ستتم إضافة العملات الذهبية مباشرة إلى محفظتك الشخصية.</p>' + opts +
          '<button type="button" data-a="custom" style="display:flex;align-items:center;gap:8px;width:100%;border:2px solid ' + (sel < 0 ? "#f59e0b" : "transparent") + ';background:#f3f4f7;border-radius:14px;padding:16px 14px;color:#f59e0b;font-weight:700"><span style="width:30px;height:30px;border-radius:50%;background:#ffb300;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:20px">+</span>' + (sel < 0 ? "$" + (-sel) + " = " + Math.floor(-sel * c.rate) + " عملة" : "تخصيص عدد العملات") + '</button></div>' +
          '<button type="button" data-a="exchange" style="' + BTN + 'background:#5b9bff;color:#fff;margin-bottom:14px">استبدل الآن</button>' + targetCard() + salaryTable(null);
      } else if (pg === "hhome") {
        var my = D.myAgency || {}, d = (D.target || {}).d || 0;
        h = '<div style="border-radius:20px;padding:18px;color:#fff;background:linear-gradient(135deg,#0a3fd8,#25b9ff);margin-bottom:12px"><div style="opacity:.9">وكالتك</div><div style="display:flex;align-items:center;gap:12px;margin-top:8px">' + agPhoto(my, 56) + '<div><b style="font-size:22px">' + esc(my.name || "") + '</b> ' + flag(my.country) + '<div style="margin-top:6px">ID: ' + (my.agencyId || "-") + '</div></div></div></div>' +
          targetCard() + '<div style="' + CARD + '"><div style="display:flex;justify-content:space-between"><span style="color:#666">تاريخ الانضمام</span><span>' + day((D.me || {}).joinedAt) + '</span></div></div>' + salaryTable(d) +
          (D.leaveReq ? '<div style="' + CARD + ';text-align:center;color:#f59e0b;font-weight:700">⏳ طلب الخروج بانتظار موافقة الإدارة</div>' : '<button type="button" data-a="leave" style="' + BTN + 'background:#fff;color:#ef4444;border:1.5px solid #ef4444">طلب الخروج من الوكالة</button>');
      } else if (pg === "setup") {
        var opts2 = '<option value="">اختر بلد الوكالة</option>' + COUNTRIES.filter(function (c) { return c[0] !== "WW"; }).map(function (c) { return '<option value="' + c[0] + '"' + (setup.country === c[0] ? " selected" : "") + '>' + flagEmoji(c[0]) + "  " + esc(c[1]) + '</option>'; }).join("");
        h = '<div style="' + CARD + '"><b style="font-size:18px">املأ معلومات وكالتك</b><hr style="border:0;border-top:1px solid #eee;margin:12px 0">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><span style="color:#666">صورة الوكالة:</span><button type="button" data-a="pickphoto" id="ha-prev" style="border:0;background:none;padding:0">' + (setup.photo ? agPhoto(setup, 84) : '<span style="width:84px;height:84px;border-radius:16px;background:#e4e6eb;display:inline-flex;align-items:center;justify-content:center;font-size:30px">📷</span>') + '</button><input id="ha-file" type="file" accept="image/*" style="display:none"></div>' +
          '<label style="display:block;color:#666;margin-bottom:6px">اسم الوكالة:</label><input id="ha-sname" maxlength="40" value="' + esc(setup.name) + '" placeholder="اسم الوكالة" style="' + INP + ';margin-bottom:12px">' +
          '<label style="display:block;color:#666;margin-bottom:6px">بلد الوكالة:</label><select id="ha-scountry" style="' + INP + ';margin-bottom:12px">' + opts2 + '</select>' +
          '<label style="display:block;color:#666;margin-bottom:6px">رقم الهاتف:</label><input id="ha-sphone" inputmode="tel" value="' + esc(setup.phone) + '" placeholder="رقم الهاتف" style="' + INP + '">' +
          '<p style="color:#ef4444;font-size:12px;margin:10px 0 0">*البيانات هذه بتظهر للمضيفين الذي بيدوروا على وكالتك، ورقم الهاتف للإدارة بس.</p>' +
          '<button type="button" data-a="savesetup" style="' + BTN + 'background:#5b9bff;color:#fff">حفظ ومتابعة</button></div>';
      } else if (pg === "find") {
        h = ((D.ownerInvites || []).length ? '<div style="' + CARD + '"><b>🏢 دعوة لفتح وكالة مضيفين</b>' + D.ownerInvites.map(function (c) { return '<div style="padding:8px 0;color:#555">من ' + esc(c.roleLabel || "BD") + ': ' + esc(c.name || "") + ' — ' + esc(c.specialId || "") + '</div><div style="display:flex;gap:8px;margin-bottom:8px">' + pill("oaccept", c.uid, "قبول وفتح الوكالة", "#2fae7a") + pill("odecline", c.uid, "رفض", "#9aa3b2") + '</div>'; }).join("") + '</div>' : '') + ((D.invites || []).length ? '<div style="' + CARD + '"><b>دعوات انضمام</b>' + D.invites.map(function (c) { return agRow(c, "") + '<div style="display:flex;gap:8px;margin-bottom:8px">' + pill("accept", c.uid, "قبول", "#2fae7a") + pill("decline", c.uid, "رفض", "#9aa3b2") + '</div>'; }).join("") + '</div>' : '') +
          '<div style="' + CARD + '"><b style="font-size:17px">ابحث عن وكالة</b><p style="color:#888;font-size:13px;margin:6px 0 10px">اكتب ID الوكالة وأرسل طلب انضمام، والوكيل بيوافق عليه.</p><input id="ha-fid" inputmode="numeric" placeholder="ID الوكالة (مثال: 100)" style="' + INP + '"><div id="ha-fres">' + (fres ? agRow(fres.agency, fres.applied ? '<span style="color:#f59e0b;font-size:12px">تم إرسال الطلب</span>' : pill("apply", String(fres.agency.agencyId), "طلب انضمام")) : "") + '</div></div>' +
          ((D.applications || []).length ? '<div style="' + CARD + '"><b>طلباتك المرسلة</b>' + D.applications.map(function (c) { return agRow(c, '<span style="color:#f59e0b;font-size:12px">بانتظار الموافقة</span> ' + pill("cancelapply", c.uid, "إلغاء", "#9aa3b2")); }).join("") + '</div>' : '');
      }
      body.innerHTML = h; body.scrollTop = 0;
    }
    function go(p) { stack.push({ p: p }); view(); }
    var close = function () { o.remove(); var upg = $("up-page"); if (upg) upg.style.zIndex = ""; };
    $("ha-back").onclick = function () { if (stack.length > 1) { stack.pop(); view(); } else close(); };
    $("ha-help").onclick = function () { go("policy"); };
    async function call(ep, payload, okMsg) {
      var r = await callEconomyApi(ep, payload || {});
      if (!r.ok) { toast(r.error || "تعذر التنفيذ"); return null; }
      if (okMsg) toast(okMsg); await load(); view(); return r;
    }
    /* قايمة وكلاء الشحن المعتمدين من لوحة التحكم */
    async function chargeAgentList(usd, commission) {
      rvwStyle();
      var m = document.createElement("div");
      m.className = "rvw"; m.style.zIndex = "10002";
      m.innerHTML = '<div class="rvw-sheet">' +
        '<div class="rvw-head"><span style="width:42px;flex:none"></span><div style="flex:1"><h3>' + RVW_TICK + 'اختار وكيل الشحن</h3><small>👑 وكلاء معتمدين من الإدارة</small></div>' +
        '<button type="button" class="rvw-x" data-x="1" aria-label="إغلاق">✕</button></div>' +
        '<div class="rvw-amt"><span>المبلغ المحول</span><strong>' + money(usd) + '</strong><span style="font-size:28px">💰</span></div>' +
        '<input class="rvw-search" data-q="1" placeholder="🔍 ابحث بالاسم أو ID">' +
        '<div class="rvw-list" data-l="1">جاري تحميل الوكلاء...</div></div>';
      document.body.appendChild(m);
      var box = m.querySelector("[data-l]"), q = m.querySelector("[data-q]"), agents = [], busy = false;
      m.onclick = async function (ev) {
        if (ev.target === m || ev.target.closest("[data-x]")) { if (!busy) m.remove(); return; }
        var it = ev.target.closest("[data-uid]"); if (!it || busy) return;
        var a = agents.filter(function (x) { return x.uid === it.getAttribute("data-uid"); })[0];
        if (!a) return;
        var wa = await rvAskWhatsapp(a, usd); if (!wa) return;
        busy = true;
        var rc = await call(commission ? "hostAgency/toAgent" : "hostAgency/cashout", { agent: a.uid, whatsapp: wa, usd: usd });
        busy = false;
        if (rc) { m.remove(); toast("تم تحويل " + money(rc.usd) + " لوكيل الشحن ✅"); }
      };
      var r = await callEconomyApi("hostAgency/agents", {});
      if (!r || !r.ok) { box.textContent = (r && r.error) || "تعذر تحميل الوكلاء"; return; }
      agents = r.agents || [];
      function draw() {
        var t = String(q.value || "").trim().toLowerCase();
        box.innerHTML = agents.filter(function (a) { return !t || (a.name + " " + a.specialId).toLowerCase().indexOf(t) >= 0; }).map(function (a) {
          return '<button type="button" class="rvw-ag" data-uid="' + esc(a.uid) + '">' + rvwAvatar(a) +
            '<span class="rvw-who"><b>' + esc(a.name || "وكيل") + '</b><span class="rvw-id">ID: ' + esc(a.specialId) + '</span></span><span class="rvw-go">‹</span></button>';
        }).join("") || (agents.length ? "لا يوجد نتايج" : "لا يوجد وكلاء شحن متاحين حاليًا");
      }
      draw(); q.oninput = draw;
    }
    body.onclick = async function (e) {
      var pf = e.target.closest && e.target.closest("[data-prof]");
      if (pf) { var pu = pf.getAttribute("data-prof"); if (pu) { openUserProfile(pu); var upg = $("up-page"); if (upg) upg.style.zIndex = "10001"; } return; }
      var b = e.target.closest("[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), v = b.getAttribute("data-v"), a0 = D.agency || {};
      if (a === "go") return go(v);
      if (a === "terms") { return call("hostAgency/setTerms", { text: ($("ha-terms") || {}).value || "", minTarget: ($("ha-tmin") || {}).value || 0 }, "تم حفظ الشروط ✅"); }
      if (a === "tab") { var kv = v.split(":"); tab[kv[0]] = kv[1]; found = null; return view(); }
      if (a === "remove") { if (global.confirm("إزالة هذا المضيف من الوكالة؟")) call("hostAgency/removeHost", { host: v }, "تمت الإزالة"); return; }
      if (a === "cancel") return call("hostAgency/cancelInvite", { host: v }, "تم التنفيذ");
      if (a === "approve") return call("hostAgency/approve", { host: v }, "تمت الموافقة ✅ — المضيف انضم لوكالتك");
      if (a === "apply") { var rA = await callEconomyApi("hostAgency/apply", { id: v }); if (!rA.ok) return toast(rA.error || "تعذر إرسال الطلب"); toast("تم إرسال طلب الانضمام ✅"); fres = null; await load(); return view(); }
      if (a === "cancelapply") return call("hostAgency/cancelApply", { agency: v }, "تم إلغاء الطلب");
      if (a === "pickphoto") { var fi = $("ha-file"); if (fi) fi.click(); return; }
      if (a === "savesetup") {
        setup.name = $("ha-sname").value.trim(); setup.country = $("ha-scountry").value; setup.phone = $("ha-sphone").value.trim();
        if (!setup.photo && !(D.agency || {}).photo) return toast("اختر صورة الوكالة");
        if (setup.name.length < 2) return toast("اكتب اسم الوكالة");
        if (!setup.country) return toast("اختر بلد الوكالة");
        if (!/^\+?[\d\s\-()]{7,20}$/.test(setup.phone)) return toast("اكتب رقم هاتف صحيح");
        var cn = (COUNTRIES.filter(function (c) { return c[0] === setup.country; })[0] || [])[1] || "";
        var rS = await callEconomyApi("hostAgency/setup", { name: setup.name, phone: setup.phone, country: setup.country, countryName: cn, photo: setup.photo }); if (!rS.ok) return toast(rS.error || "تعذر الحفظ");
        toast("تم حفظ بيانات الوكالة ✅"); await load(); stack = [{ p: "home" }]; return view();
      }
      if (a === "invite") { var r1 = await call("hostAgency/invite", { to: v }, "تم إرسال الدعوة ✅"); if (r1) { found = null; tab.manage = "req"; view(); } return; }
      if (a === "pick") { sel = Number(v); return view(); }
      if (a === "custom") { var f = await ask("المبلغ بالدولار", [{ ph: "مثال: 35", type: "number", mode: "decimal" }]); if (!f || !(Number(f[0]) > 0)) return; sel = -Math.round(Number(f[0]) * 100) / 100; return view(); }
      if (a === "exchange") {
        var usd = sel < 0 ? -sel : D.config.exchange[sel]; if (!usd) return toast("اختر مبلغ");
        if (!global.confirm("استبدال $" + usd + " بـ " + Math.floor(usd * D.config.rate) + " عملة؟")) return;
        var r2 = await call("hostAgency/exchange", { usd: usd }); if (r2) toast("تم الاستبدال ✅ وصلك " + fmtCoins(r2.coins) + " عملة"); return;
      }
      if (a === "break") return rvBreakTarget((D.target || {}).breakable, async function () { await load(); view(); });
      if (a === "cashout") {
        return chargeAgentList(D.target.claimable);
      }
      if (a === "toagent") {
        var f2 = await ask("المبلغ الذي هتحوله لوكيل الشحن", [{ ph: "المبلغ بالدولار", type: "number", mode: "decimal" }]); if (!f2) return;
        var amt = Math.round(Number(f2[0]) * 100) / 100;
        if (!(amt > 0)) return toast("اكتب مبلغ صحيح");
        if (amt > a0.balance) return toast("المبلغ أكبر من الرصيد المتاح");
        return chargeAgentList(amt, true);
      }
      if (a === "bind") {
        var m = D.config.methods.filter(function (x) { return x.id === v; })[0], cur = (a0.payout || {})[v] || {};
        var f3 = await ask("ربط " + m.name, [{ ph: "رقم الحساب / المحفظة / العنوان", val: cur.account }, { ph: "اسم صاحب الحساب", val: cur.holder }]); if (!f3) return;
        return call("hostAgency/bind", { method: v, account: f3[0], holder: f3[1], makeDefault: !a0.defaultMethod }, "تم الربط ✅");
      }
      if (a === "default") return call("hostAgency/bind", { method: v, account: ((a0.payout || {})[v] || {}).account, holder: ((a0.payout || {})[v] || {}).holder, makeDefault: true }, "تم التعيين كطريقة افتراضية");
      if (a === "withdraw") {
        var n = Number(($("ha-wamt") || {}).value); if (!(n > 0)) return toast("اكتب المبلغ");
        if (!a0.defaultMethod) return toast("اربط طريقة سحب وعيّنها افتراضية أولاً");
        if (!global.confirm("سحب $" + n + " إلى طريقتك الافتراضية؟")) return;
        return call("hostAgency/withdraw", { usd: n, method: a0.defaultMethod }, "تم إرسال طلب السحب ✅");
      }
      if (a === "oaccept" || a === "odecline") { var rO = await call("hostAgency/respondOwner", { from: v, accept: a === "oaccept" }, a === "oaccept" ? "تم فتح وكالتك 🎉 كمّل البيانات" : "تم الرفض"); if (rO) { stack = [{ p: D.role === "owner" ? (D.agency.setupDone ? "home" : "setup") : "find" }]; view(); } return; }
      if (a === "accept" || a === "decline") { var r4 = await call("hostAgency/respond", { agency: v, accept: a === "accept" }, a === "accept" ? "تم انضمامك للوكالة 🎉" : "تم الرفض"); if (r4) { stack = [{ p: D.role === "host" ? "hhome" : "find" }]; await load(); view(); } return; }
      if (a === "leave") { if (global.confirm("إرسال طلب الخروج من الوكالة؟ الخروج بيتم بعد موافقة الإدارة.")) { await call("hostAgency/leave", {}, "تم إرسال طلب الخروج — بانتظار موافقة الإدارة"); } return; }
    };
    body.onchange = async function (e) {
      if (e.target.id !== "ha-file" || !e.target.files[0]) return;
      try { setup.photo = await shrink(e.target.files[0]); $("ha-prev").innerHTML = agPhoto(setup, 84); } catch (x) { toast("تعذر قراءة الصورة"); }
    };
    body.oninput = function (e) {
      if (e.target.id === "ha-fid") {
        var q = e.target.value.trim(); fres = null; $("ha-fres").innerHTML = ""; clearTimeout(body._t2); if (q.length < 3) return;
        body._t2 = setTimeout(async function () {
          var r = await callEconomyApi("hostAgency/find", { id: q }), box = $("ha-fres"); if (!box) return;
          if (!r.ok) { box.innerHTML = '<div style="color:#ef4444;padding:12px 0">' + esc(r.error || "ليس لاقيها") + '</div>'; return; }
          fres = r; box.innerHTML = agRow(r.agency, r.applied ? '<span style="color:#f59e0b;font-size:12px">تم إرسال الطلب</span>' : pill("apply", String(r.agency.agencyId), "طلب انضمام"));
        }, 400); return;
      }
      if (e.target.id !== "ha-q") return;
      var v = e.target.value.trim(); found = null; $("ha-found").innerHTML = ""; $("ha-found").style.cssText = "";
      clearTimeout(body._t); if (v.length < 5) return;
      body._t = setTimeout(async function () {
        var r = await callEconomyApi("hostAgency/lookup", { to: v }), box = $("ha-found"); if (!box) return;
        if (!r.ok) { box.innerHTML = '<div style="color:#ef4444;padding:12px">' + esc(r.error || "ليس لاقيه") + '</div>'; return; }
        found = r.user; box.style.cssText = CARD + ";margin-top:12px"; box.innerHTML = urow(found, pill("invite", found.uid, "دعوة"));
      }, 400);
    };
    if (!(await load())) { close(); return; }
    stack = [{ p: D.role === "owner" ? (D.agency.setupDone ? "home" : "setup") : (D.role === "host" ? "hhome" : "find") }];
    if (stack[0].p === "setup") { setup.name = D.agency.name || ""; setup.phone = D.agency.phone || ""; setup.country = D.agency.country || ""; }
    view();
  }
  /* ===== 🏛️ لوحة المدير العام: إطارات ودخوليات بالـ ID + طلب فتح وكالة (مضيفين / شحن) بموافقة المالك ===== */
  /* 🔢 تغيير ID مميز (للأدمن بس) — من حسابي */
  function openSidPanel() {
    var old = $("sid-sheet"); if (old) old.remove();
    var o = document.createElement("div"); o.id = "sid-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center";
    var inp = "width:100%;padding:12px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;box-sizing:border-box;margin-top:8px";
    o.innerHTML = '<div style="width:100%;max-width:480px;box-sizing:border-box;background:#1a1a24;color:#fff;border-radius:20px 20px 0 0;padding:18px 16px calc(env(safe-area-inset-bottom,0px) + 18px);direction:rtl">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">🔢 تغيير ID مميز</b><button id="sid-x" type="button" style="background:none;border:0;color:#fff;font-size:22px">✕</button></div>' +
      '<input id="sid-u" inputmode="numeric" placeholder="ID المستخدم الحالي" style="' + inp + '">' +
      '<input id="sid-n" inputmode="numeric" maxlength="10" placeholder="الـ ID الجديد (3–10 أرقام)" style="' + inp + '">' +
      '<div id="sid-msg" style="min-height:20px;font-size:13px;margin:8px 0;opacity:.9"></div>' +
      '<button id="sid-go" type="button" style="width:100%;padding:13px;border:0;border-radius:12px;font-weight:800;color:#fff;background:linear-gradient(135deg,#a855f7,#ec4899)">تغيير الـ ID</button></div>';
    document.body.appendChild(o);
    var msg = function (t, bad) { var m = $("sid-msg"); if (m) { m.textContent = t; m.style.color = bad ? "#fca5a5" : "#86efac"; } };
    $("sid-x").onclick = function () { o.remove(); };
    o.addEventListener("click", function (e) { if (e.target === o) o.remove(); });
    $("sid-go").onclick = async function () {
      var u = $("sid-u").value.trim(), n = $("sid-n").value.trim();
      if (!u || !/^\d{3,10}$/.test(n)) return msg("اكتب ID المستخدم وID جديد (3–10 أرقام)", true);
      if (!confirm("تغيير الـ ID إلى " + n + "؟")) return;
      var btn = $("sid-go"); btn.disabled = true;
      var r = await callEconomyApi("admin/specialIdSet", { user: u, newId: n });
      btn.disabled = false;
      if (r && r.ok) { msg("تم ✅ " + (r.old || "—") + " ← " + r.id); $("sid-u").value = r.id; $("sid-n").value = ""; }
      else msg((r && r.error) || "تعذر التنفيذ", true);
    };
  }
  async function openGmPanel() {
    var old = $("gm-sheet"); if (old) old.remove();
    var o = document.createElement("div"); o.id = "gm-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:#1a1a24;display:flex;justify-content:center";
    var inp = "width:100%;padding:12px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;box-sizing:border-box";
    var tabCss = "flex:1 1 30%;padding:10px 2px;border:0;border-radius:10px;font-weight:800;font-size:12px;";
    o.innerHTML = '<div style="width:100%;max-width:480px;height:100%;overflow:auto;box-sizing:border-box;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);direction:rtl;font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">🏛️ المدير العام</b><button id="gm-x" type="button" style="background:none;border:0;color:#fff;font-size:22px">✕</button></div>' +
      '<input id="gm-to" inputmode="numeric" placeholder="ID المستخدم" style="' + inp + ';margin:12px 0 8px">' +
      '<div id="gm-who" style="min-height:20px;font-size:13px;opacity:.85;margin-bottom:10px"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px"><button id="gm-t-frame" type="button" style="' + tabCss + '">🖼️ إطارات</button><button id="gm-t-ent" type="button" style="' + tabCss + '">🚗 دخوليات</button><button id="gm-t-host" type="button" style="' + tabCss + '">🏢 وكالة مضيفين</button><button id="gm-t-agent" type="button" style="' + tabCss + '">💳 وكالة شحن</button><button id="gm-t-team" type="button" style="' + tabCss + '">🛡️ تعيين فريق</button><button id="gm-t-req" type="button" style="' + tabCss + '">📋 طلباتي</button></div>' +
      '<div style="display:flex;gap:6px;margin-bottom:12px"><button id="gm-t-lv" type="button" style="' + tabCss + '">⬆️ المستويات</button><button id="gm-t-vip" type="button" style="' + tabCss + '">👑 VIP</button></div>' +
      '<div id="gm-body"><div style="opacity:.7;text-align:center;padding:14px">جاري التحميل...</div></div></div>';
    document.body.appendChild(o);
    var close = function () { o.remove(); };
    $("gm-x").onclick = close;

    var me = await callEconomyApi("gm/me", {});
    if (!me.ok) { toast(me.error || "تعذر تحميل لوحة المدير العام"); close(); return; }

    var tab = "frame", picked = "", days = 7, badge = "seller", hostName = "", busy = false, lt = 0;
    var BADGE_NAMES = { seller: "Coins Seller", agent: "Charge Agent", royal: "Royal Agent", diamond: "Diamond Agent", legend: "Legend Agent" };
    var ST = { pending: ["⏳ بانتظار موافقة المالك", "#f5b700"], approved: ["✅ تمت الموافقة", "#34d399"], rejected: ["❌ مرفوض", "#f87171"], cancelled: ["↩️ ملغي", "#9ca3af"], processing: ["⏳ جاري التنفيذ", "#f5b700"] };
    function paintTabs() {
      [["frame", "gm-t-frame"], ["ent", "gm-t-ent"], ["host", "gm-t-host"], ["agent", "gm-t-agent"], ["team", "gm-t-team"], ["lv", "gm-t-lv"], ["vip", "gm-t-vip"], ["req", "gm-t-req"]].forEach(function (t) {
        var b = $(t[1]); b.style.background = tab === t[0] ? "#f5b700" : "#2a2a38"; b.style.color = tab === t[0] ? "#222" : "#fff";
      });
    }
    function gridHtml(list, empty) {
      if (!list.length) return '<div style="opacity:.6;text-align:center;padding:14px">' + empty + '</div>';
      return '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px">' + list.map(function (it) {
        var on = picked === it.id;
        return '<button type="button" data-pick="' + esc(it.id) + '" style="border:2px solid ' + (on ? "#f5b700" : "#333") + ';background:#111;border-radius:12px;padding:6px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px">' +
          '<img src="' + esc(it.imageUrl) + '" alt="" style="width:100%;height:95px;object-fit:contain"><span style="font-size:11px;line-height:1.2;word-break:break-word">' + esc(it.name) + '</span></button>';
      }).join("") + '</div>';
    }
    var btnCss = "width:100%;padding:13px;border:0;border-radius:12px;background:#f5b700;color:#222;font-weight:800;font-size:15px;margin-top:12px";
    function paint() {
      paintTabs();
      var b = $("gm-body"), h = "";
      if (tab === "frame" || tab === "ent") {
        var list = tab === "frame" ? me.frames : me.entrances;
        h = '<label style="font-size:12px;opacity:.8">مدة الصلاحية بالأيام (0 = دائم، الحد الأقصى 365)</label><input id="gm-days" type="number" min="0" max="365" value="' + days + '" style="' + inp + ';margin:6px 0 0">' +
          gridHtml(list, tab === "frame" ? "لا يوجد إطارات في المكتبة" : "لا يوجد دخوليات في المكتبة") +
          '<button id="gm-send" type="button" style="' + btnCss + '">إرسال ' + (tab === "frame" ? "الإطار" : "الدخولية") + '</button>';
      } else if (tab === "host") {
        h = '<div style="font-size:13px;opacity:.85;line-height:1.7;margin-bottom:8px">افتح وكالة مضيفين للمستخدم (اكتب الـ ID فوق). الدعوة بتوصله على طول، والوكالة بتتفتح لما يقبلها.</div>' +
          '<input id="gm-hname" maxlength="40" placeholder="اسم الوكالة (اختياري)" value="' + esc(hostName) + '" style="' + inp + '">' +
          '<button id="gm-req-host" type="button" style="' + btnCss + '">📨 إرسال الدعوة</button>';
      } else if (tab === "lv") {
        h = '<input id="gm-w" type="number" min="1" max="30" placeholder="مستوى الثروة (1-30)" style="' + inp + ';margin-bottom:8px">' +
          '<input id="gm-c" type="number" min="1" max="30" placeholder="مستوى الجاذبية (1-30)" style="' + inp + '">' +
          '<button id="gm-lv" type="button" style="' + btnCss + '">⬆️ رفع المستوى</button>';
      } else if (tab === "vip") {
        h = '<select id="gm-vl" style="' + inp + '">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<option value="' + n + '">VIP' + n + '</option>'; }).join("") + '</select>' +
          '<button id="gm-vip" type="button" style="' + btnCss + '">👑 إرسال VIP لمدة 30 يوم</button>';
      } else if (tab === "team") {
        var bt = "flex:1;padding:12px;border:0;border-radius:12px;font-weight:800;font-size:14px;color:#fff;background:";
        h = '<div style="font-size:13px;opacity:.85;line-height:1.7;margin-bottom:8px">اكتب الـ ID فوق، وبعدين اختار الإجراء.</div>' +
          '<b style="font-size:14px">🛡️ سوبر أدمن</b><div style="display:flex;gap:8px;margin:8px 0 18px"><button id="gm-sa-on" type="button" style="' + bt + '#2eae72">➕ تعيين</button><button id="gm-sa-off" type="button" style="' + bt + '#e5484d">🚫 إزالة</button></div>' +
          '<b style="font-size:14px">👤 موظف BD</b><input id="gm-bd-sa" inputmode="numeric" placeholder="ID السوبر أدمن التابع له" style="' + inp + ';margin:8px 0">' +
          '<div style="display:flex;gap:8px"><button id="gm-bd-on" type="button" style="' + bt + '#2eae72">➕ تعيين BD</button><button id="gm-bd-off" type="button" style="' + bt + '#e5484d">🚫 إزالة BD</button></div>';
      } else if (tab === "agent") {
        h = '<div style="font-size:13px;opacity:.85;line-height:1.7;margin-bottom:8px">اطلب تفعيل وكيل شحن للمستخدم (اكتب الـ ID فوق). المالك بيراجع الطلب، ولو وافق هو الذي بينزّل العملات للوكيل.</div>' +
          '<label style="font-size:12px;opacity:.8">شارة الوكيل</label><select id="gm-badge" style="' + inp + ';margin-top:6px">' + (me.badges || ["seller"]).map(function (k) { return '<option value="' + esc(k) + '"' + (k === badge ? " selected" : "") + '>' + esc(BADGE_NAMES[k] || k) + '</option>'; }).join("") + '</select>' +
          '<button id="gm-req-agent" type="button" style="' + btnCss + '">📨 إرسال الطلب للمالك</button>';
      } else {
        h = (me.requests || []).length ? (me.requests || []).map(function (r) {
          var st = ST[r.status] || [esc(r.status), "#9ca3af"], t = r.target || {};
          return '<div style="background:#111;border:1px solid #333;border-radius:12px;padding:10px 12px;margin-bottom:8px">' +
            '<div style="display:flex;justify-content:space-between;gap:8px"><b>' + (r.kind === "agent" ? "💳 وكالة شحن" : "🏢 وكالة مضيفين") + '</b><span style="color:' + st[1] + ';font-size:12px;font-weight:800">' + st[0] + '</span></div>' +
            '<div style="font-size:13px;opacity:.85;margin-top:4px">' + esc(t.name || "—") + ' · ' + esc(t.specialId || t.uid || "") + '</div>' +
            (r.reason ? '<div style="font-size:12px;opacity:.7;margin-top:4px">السبب: ' + esc(r.reason) + '</div>' : "") +
            (r.status === "approved" && Number(r.coins) > 0 ? '<div style="font-size:12px;color:#34d399;margin-top:4px">اتنزّل ' + esc(String(r.coins)) + ' عملة</div>' : "") +
            (r.status === "pending" ? '<button type="button" data-cancel="' + esc(r.id) + '" style="margin-top:8px;padding:7px 12px;border:0;border-radius:9px;background:#3a2a2a;color:#fff;font-size:12px">إلغاء الطلب</button>' : "") +
            '</div>';
        }).join("") : '<div style="opacity:.6;text-align:center;padding:14px">بعد لا يوجد طلبات</div>';
      }
      b.innerHTML = h;
    }
    async function refresh() { var m2 = await callEconomyApi("gm/me", {}); if (m2.ok) me = m2; }
    function toValue() { return ($("gm-to").value || "").trim(); }
    $("gm-to").oninput = function () {
      var v = toValue(), my = ++lt; $("gm-who").textContent = "";
      if (v.length < 4) return;
      setTimeout(async function () {
        if (my !== lt) return;
        var r = await callEconomyApi("gm/lookup", { to: v });
        if (my !== lt) return;
        if (!r.ok) { $("gm-who").textContent = r.error || "ليس لاقي المستخدم"; return; }
        var u = r.user, tags = [];
        if (u.isSuperAdmin) tags.push("سوبر أدمن"); if (u.isBD) tags.push("BD"); if (u.isAgent) tags.push("وكيل شحن"); if (u.hasAgency) tags.push("وكالة مضيفين"); if (u.isHost) tags.push("مضيف");
        $("gm-who").textContent = "✅ " + (u.name || "مستخدم") + " · " + (u.specialId || "") + (tags.length ? " — " + tags.join("، ") : "");
      }, 350);
    };
    [["gm-t-frame", "frame"], ["gm-t-ent", "ent"], ["gm-t-host", "host"], ["gm-t-agent", "agent"], ["gm-t-team", "team"], ["gm-t-req", "req"]].forEach(function (t) {
      $(t[0]).onclick = async function () { tab = t[1]; picked = ""; if (tab === "req") await refresh(); paint(); };
    });
    $("gm-t-lv").onclick = function () { tab = "lv"; paint(); };
    $("gm-t-vip").onclick = function () { tab = "vip"; paint(); };
    $("gm-body").onclick = async function (e) {
      var pk = e.target.closest("[data-pick]");
      if (pk) { var d = $("gm-days"); if (d) days = Math.max(0, Math.min(365, Number(d.value) || 0)); picked = pk.getAttribute("data-pick"); paint(); return; }
      var cn = e.target.closest("[data-cancel]");
      if (cn) {
        if (!confirm("إلغاء الطلب؟")) return;
        var rc = await callEconomyApi("gm/cancelRequest", { id: cn.getAttribute("data-cancel") });
        toast(rc.ok ? "تم إلغاء الطلب" : (rc.error || "تعذر الإلغاء")); await refresh(); paint(); return;
      }
      if (busy) return;
      var to = toValue(), id = e.target.id;
      if (id === "gm-lv" || id === "gm-vip") {
        if (!to) return toast("اكتب ID المستخدم");
        var lvl = id === "gm-lv", body = lvl ? { user: to, wealth: $("gm-w").value, charm: $("gm-c").value } : { user: to, level: Number($("gm-vl").value) };
        if (!confirm("تأكيد التنفيذ للمستخدم " + to + "؟")) return;
        var btn = e.target; busy = true; btn.disabled = true;
        var r3 = await callEconomyApi(lvl ? "gm/levelSet" : "gm/vipSet", body);
        busy = false; btn.disabled = false;
        toast(r3.ok ? "تم ✅" : (r3.error || "تعذر التنفيذ"));
        return;
      }
      if (id === "gm-send") {
        if (!to) return toast("اكتب ID المستخدم"); if (!picked) return toast("اختار عنصر");
        var dd = $("gm-days"); if (dd) days = Math.max(0, Math.min(365, Number(dd.value) || 0));
        busy = true; e.target.disabled = true;
        var r = await callEconomyApi(tab === "frame" ? "gm/sendFrame" : "gm/sendEntrance", { to: to, itemId: picked, days: days });
        busy = false; e.target.disabled = false;
        toast(r.ok ? "تم الإرسال إلى " + ((r.to && r.to.name) || "المستخدم") + " ✅" : (r.error || "تعذر الإرسال"));
      } else if (id === "gm-sa-on" || id === "gm-sa-off" || id === "gm-bd-on" || id === "gm-bd-off") {
        if (!to) return toast("اكتب ID المستخدم");
        var on = id.slice(-2) === "on", isSA = id.indexOf("sa") === 3, saId = isSA ? "" : ($("gm-bd-sa").value || "").trim();
        if (!isSA && on && !saId) return toast("اكتب ID السوبر أدمن التابع له");
        if (!confirm((on ? "تعيين" : "إزالة") + (isSA ? " سوبر أدمن؟" : " موظف BD؟"))) return;
        busy = true; e.target.disabled = true;
        var r3 = await callEconomyApi(isSA ? "gm/setSuperAdmin" : "gm/setBD", isSA ? { user: to, active: on } : { user: to, sa: saId, active: on });
        busy = false; e.target.disabled = false;
        toast(r3.ok ? (on ? "تم التعيين ✅ " : "تمت الإزالة ✅ ") + ((r3.to && r3.to.name) || "") : (r3.error || "تعذر التنفيذ"));
      } else if (id === "gm-req-host" || id === "gm-req-agent") {
        if (!to) return toast("اكتب ID المستخدم");
        var isHost = id === "gm-req-host";
        if (isHost) hostName = ($("gm-hname").value || "").trim(); else badge = $("gm-badge").value;
        if (!confirm(isHost ? "إرسال دعوة فتح الوكالة للمستخدم؟" : "إرسال الطلب للمالك؟ ليس هيتفعّل إلا بعد موافقته.")) return;
        busy = true; e.target.disabled = true;
        var r2 = await callEconomyApi(isHost ? "gm/requestHostAgency" : "gm/requestAgent", isHost ? { user: to, name: hostName } : { user: to, badge: badge });
        busy = false; e.target.disabled = false;
        if (r2.ok) { toast(isHost ? "اتبعتت الدعوة للمستخدم ✅" : "أُرسل الطلب للمالك 📨"); await refresh(); if (!isHost) tab = "req"; paint(); } else toast(r2.error || "تعذر إرسال الطلب");
      }
    };
    paint();
  }
  /* ===== 🛡️ لوحة السوبر أدمن: إرسال إطار / دخولية بالـ ID + تفعيل شارة BD ===== */
  async function openSuperAdminPanel() {
    var old = $("sa-sheet"); if (old) old.remove();
    var o = document.createElement("div"); o.id = "sa-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:#1a1a24;display:flex;justify-content:center";
    var inp = "width:100%;padding:12px;border-radius:12px;border:1px solid #444;background:#111;color:#fff;box-sizing:border-box";
    var tabCss = "flex:1;padding:10px 2px;border:0;border-radius:10px;font-weight:800;font-size:12px;";
    o.innerHTML = '<div style="width:100%;max-width:480px;height:100%;overflow:auto;box-sizing:border-box;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);direction:rtl;font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px">' + (S.me.isSuperAdmin ? "🛡️ سوبر أدمن" : "🏪 متجر BD") + '</b><button id="sa-x" type="button" style="background:none;border:0;color:#fff;font-size:22px">✕</button></div>' +
      '<input id="sa-to" inputmode="numeric" placeholder="ID المستخدم" style="' + inp + ';margin:12px 0 8px">' +
      '<div id="sa-who" style="min-height:20px;font-size:13px;opacity:.85;margin-bottom:10px"></div>' +
      '<div style="display:flex;gap:6px;margin-bottom:12px"><button id="sa-t-frame" type="button" style="' + tabCss + '">🖼️ متجر الإطارات</button><button id="sa-t-ent" type="button" style="' + tabCss + '">🚗 متجر الدخوليات</button><button id="sa-t-bd" type="button" style="' + tabCss + '">متجر BD</button><button id="sa-t-ag" type="button" style="' + tabCss + '">🏢 الوكالات</button><button id="sa-t-vip" type="button" style="' + tabCss + '">👑 VIP</button></div>' +
      '<div id="sa-body"><div style="opacity:.7;text-align:center;padding:14px">جاري التحميل...</div></div></div>';
    document.body.appendChild(o);
    var close = function () { o.remove(); };
    $("sa-x").onclick = close;

    var me = await callEconomyApi("superadmin/me", {});
    if (!me.ok) { toast(me.error || "تعذر تحميل لوحة السوبر أدمن"); close(); return; }

    var tab = "frame", picked = "", whoBd = null;
    if (!S.me.isSuperAdmin) { $("sa-t-bd").style.display = "none"; $("sa-t-vip").style.display = "none"; }
    var vipLv = 1, vipDays = 7;
    /* عدّاد الوكالات الذي فتحها الموظف — ظاهر دايماً فوق اللوحة */
    var cntBar = document.createElement("div");
    cntBar.style.cssText = "margin:10px 0 0;padding:8px 10px;border-radius:12px;background:#111;border:1px solid #f5b700;font-size:13px;font-weight:800;color:#ffe08a;text-align:center";
    function setCnt(st, mine) {
      st = st || {};
      cntBar.textContent = S.me.isSuperAdmin ? "🏢 فتحت " + (st.own || 0) + " وكالة • فريق BD: " + (st.team || 0) + " • الإجمالي: " + (st.total || 0) : "🏢 فتحت " + (mine != null ? mine : (st.opened || 0)) + " وكالة";
    }
    setCnt(me.agStats, me.myAgencies);
    $("sa-to").parentNode.insertBefore(cntBar, $("sa-to"));
    function paintTabs() {
      [["frame", "sa-t-frame"], ["ent", "sa-t-ent"], ["bd", "sa-t-bd"], ["ag", "sa-t-ag"], ["vip", "sa-t-vip"]].forEach(function (t) {
        var b = $(t[1]); b.style.background = tab === t[0] ? "#f5b700" : "#2a2a38"; b.style.color = tab === t[0] ? "#222" : "#fff";
      });
    }
    function gridHtml(list, empty) {
      if (!list.length) return '<div style="opacity:.6;text-align:center;padding:14px">' + empty + '</div>';
      return '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' + list.map(function (it) {
        var on = picked === it.id;
        return '<button type="button" data-pick="' + esc(it.id) + '" style="border:2px solid ' + (on ? "#f5b700" : "#333") + ';background:#111;border-radius:12px;padding:6px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px">' +
          '<img src="' + esc(it.imageUrl) + '" alt="" style="width:100%;height:95px;object-fit:contain"><span style="font-size:11px;line-height:1.2;word-break:break-word">' + esc(it.name) + '</span><span style="font-size:10px;opacity:.65">' + (Number(it.days) > 0 ? esc(String(it.days)) + " يوم" : "دائم") + '</span></button>';
      }).join("") + '</div>';
    }
    var agData = null, agSel = "", agDet = null, agBase = function () { return S.me.isSuperAdmin ? "superadmin" : "bd"; };
    var fmtD = function (n) { return fmtCoins(Number(n) || 0); }, usdF = function (n) { return "$" + (Number(n) || 0).toFixed(2); };
    var dayF = function (t) { return t ? new Date(t).toLocaleDateString("ar-EG") : "-"; };
    async function loadAg() {
      var r = await callEconomyApi(agBase() + "/agencies", {});
      if (!r.ok) { toast(r.error || "تعذر تحميل الوكالات"); if (!agData) agData = { agencies: [], summary: {} }; }
      else { agData = r; if (r.stats) setCnt(r.stats, r.stats.opened); }
      if (tab === "ag") paint();
    }
    function paintAg(box) {
      if (!agData) { box.innerHTML = '<div style="opacity:.7;text-align:center;padding:14px">جاري التحميل...</div>'; return; }
      var sm = agData.summary || {}, box1 = function (t, v) { return '<div style="flex:1;background:#111;border:1px solid #333;border-radius:12px;padding:8px 4px;text-align:center"><div style="font-size:11px;opacity:.7">' + t + '</div><b style="font-size:15px">' + v + '</b></div>'; };
      var stt = agData.stats, sH = "";
      if (stt && S.me.isSuperAdmin) {
        sH = '<div style="background:#111;border:1px solid #f5b700;border-radius:14px;padding:10px;margin-bottom:10px"><div style="font-weight:800;margin-bottom:8px">📊 الوكالات الذي أنت مسؤول عنها</div>' +
          '<div style="display:flex;gap:6px;margin-bottom:6px">' + box1("فتحتها أنت", stt.own || 0) + box1("فريق BD", stt.team || 0) + box1("الإجمالي", stt.total || 0) + '</div>' +
          ((stt.bds || []).map(function (m) { return '<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid #333;font-size:12px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">👤 BD: ' + esc(m.name || "مستخدم") + ' — ' + esc(m.specialId || "") + '</span><b style="white-space:nowrap">فتح ' + (m.agencies || 0) + ' وكالة</b></div>'; }).join("") || '<div style="opacity:.6;font-size:12px;border-top:1px solid #333;padding-top:6px">لا يوجد BD في فريقك بعد</div>') + '</div>';
      } else if (stt) {
        sH = '<div style="background:#111;border:1px solid #f5b700;border-radius:14px;padding:10px;margin-bottom:10px;text-align:center"><div style="font-weight:800;font-size:16px">🏢 فتحت ' + (stt.opened || 0) + ' وكالة</div>' +
          ((stt.openedAll || 0) > (stt.opened || 0) ? '<div style="font-size:12px;opacity:.7;margin-top:3px">+ ' + ((stt.openedAll || 0) - (stt.opened || 0)) + ' موقوفة</div>' : '') +
          (stt.pending ? '<div style="font-size:12px;opacity:.7;margin-top:3px">دعوات بانتظار الرد: ' + stt.pending + '</div>' : '') + '</div>';
      }
      var h = '<div style="display:flex;gap:6px;margin-bottom:10px">' + box1("وكالات", sm.agencies || 0) + box1("مضيفين", sm.hosts || 0) + box1("الدخل", usdF(sm.income)) + box1("تارجت الشهر", fmtD(sm.targetMonth)) + '</div>' + sH +
        '<button id="sa-ag-open" type="button" style="width:100%;padding:13px;border:0;border-radius:12px;background:#f5b700;color:#222;font-weight:800;font-size:15px;margin-bottom:12px">' + (S.me.isSuperAdmin ? "🏢 فتح وكالة وإرسال دعوة للـ ID" : "📨 إرسال دعوة فتح وكالة للـ ID") + '</button>' +
        ((agData.pending || []).length ? '<div style="background:#111;border:1px solid #333;border-radius:12px;padding:8px 10px;margin-bottom:10px;font-size:12px"><b>دعوات بانتظار الرد (' + agData.pending.length + ')</b>' + agData.pending.map(function (q) { return '<div style="padding:4px 0;opacity:.85">' + esc(q.name || "مستخدم") + ' — ' + esc(q.specialId || "") + '</div>'; }).join("") + '</div>' : '');
      var list = agData.agencies || [];
      h += list.length ? list.map(function (g) {
        var st = !g.active ? ["موقوفة", "#ef4444"] : (g.setupDone ? ["مفعّلة", "#22c55e"] : ["بانتظار الإعداد", "#f59e0b"]), tm = g.terms;
        var det = "";
        if (agSel === g.uid) {
          if (!agDet) det = '<div style="opacity:.7;padding:8px;text-align:center">جاري التحميل...</div>';
          else det = '<div style="margin-top:8px;font-size:12px;opacity:.85">دخل الشهر: <b>' + usdF(agDet.monthIn) + '</b></div>' + ((agDet.hosts || []).map(function (m) {
            return '<div style="display:flex;justify-content:space-between;gap:6px;padding:6px 0;border-top:1px solid #333;font-size:12px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(m.name || "مضيف") + ' — ' + esc(m.specialId || "") + '</span><span style="white-space:nowrap">💎 ' + fmtD(m.month) + ' / ' + fmtD(m.diamonds) + '</span></div>';
          }).join("") || '<div style="opacity:.6;padding:6px 0;font-size:12px">لا يوجد مضيفين بعد</div>');
        }
        return '<div style="background:#111;border:1px solid #333;border-radius:14px;padding:12px;margin-bottom:10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:15px">' + esc(g.agencyName || g.name || "وكالة") + (g.agencyId ? ' <span style="opacity:.6;font-size:12px">#' + g.agencyId + '</span>' : '') + '</b><span style="font-size:11px;font-weight:800;color:' + st[1] + '">' + st[0] + '</span></div>' +
          '<div style="font-size:12px;opacity:.75;margin:3px 0 2px">المالك: ' + esc(g.name || "مستخدم") + ' — ' + esc(g.specialId || "") + (g.countryName ? ' • ' + esc(g.countryName) : '') + '</div>' +
          '<div style="font-size:12px;color:#ffe08a;margin:0 0 8px">فتحها: ' + (g.openedByRole === "bd" ? "BD " : g.openedByRole === "sa" ? "سوبر أدمن " : "الإدارة ") + esc(g.openedByName || "") + (g.openedBySid ? " — " + esc(g.openedBySid) : "") + '</div>' +
          '<div style="display:flex;gap:6px;text-align:center">' +
          '<div style="flex:1;background:#1c1c28;border-radius:10px;padding:6px 2px"><div style="font-size:10px;opacity:.65">المضيفين</div><b>' + g.hosts + '</b></div>' +
          '<div style="flex:1;background:#1c1c28;border-radius:10px;padding:6px 2px"><div style="font-size:10px;opacity:.65">الدخل</div><b>' + usdF(g.totalIn) + '</b></div>' +
          '<div style="flex:1;background:#1c1c28;border-radius:10px;padding:6px 2px"><div style="font-size:10px;opacity:.65">تارجت الشهر</div><b>' + fmtD(g.targetMonth) + '</b></div>' +
          '<div style="flex:1;background:#1c1c28;border-radius:10px;padding:6px 2px"><div style="font-size:10px;opacity:.65">إجمالي التارجت</div><b>' + fmtD(g.targetTotal) + '</b></div></div>' +
          '<div style="margin-top:8px;font-size:12px;background:#1c1c28;border-radius:10px;padding:8px"><b>📜 الشروط:</b> ' + (tm ? (esc(tm.text || "—") + (tm.minTarget ? '<div style="margin-top:4px;color:#ffe08a">الحد الأدنى للمضيف: 💎 ' + fmtD(tm.minTarget) + ' / شهر</div>' : '')) : '<span style="opacity:.6">بعد ما كتبتش شروط</span>') + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:8px"><button type="button" data-ag-d="' + esc(g.uid) + '" style="flex:1;padding:9px;border:0;border-radius:10px;background:#2a2a38;color:#fff;font-weight:700;font-size:12px">' + (agSel === g.uid ? "إخفاء المضيفين" : "المضيفين والتفاصيل") + '</button>' +
          '' + (S.me.isSuperAdmin ? '<button type="button" data-ag-t="' + esc(g.uid) + '" data-on="' + (g.active ? "0" : "1") + '" style="flex:1;padding:9px;border:0;border-radius:10px;background:' + (g.active ? "#3a2a2a" : "#1f3a2a") + ';color:#fff;font-weight:700;font-size:12px">' + (g.active ? "إيقاف الوكالة" : "تفعيل الوكالة") + '</button>' : '') + '</div>' + det + '</div>';
      }).join("") : '<div style="opacity:.6;text-align:center;padding:14px">لا يوجد وكالات بعد — اكتب ID المستخدم فوق وابعتله دعوة</div>';
      box.innerHTML = h;
      $("sa-ag-open").onclick = async function () {
        var to = $("sa-to").value.trim(); if (!to) { toast("اكتب ID المستخدم فوق"); return; }
        var sa = !!S.me.isSuperAdmin;
        if (!global.confirm("إرسال دعوة فتح وكالة مضيفين إلى " + ($("sa-who").textContent || to) + " ؟")) return;
        var r = await callEconomyApi(sa ? "superadmin/agencyOpen" : "bd/agencyInvite", sa ? { user: to, active: true } : { user: to });
        if (!r.ok) { toast(r.error || "تعذر التنفيذ"); return; }
        toast("تم إرسال الدعوة ✅ — الوكالة بتتفتح لما المستخدم يقبلها"); loadAg();
      };
      box.onclick = async function (e) {
        var d = e.target.closest && e.target.closest("[data-ag-d]"), t = e.target.closest && e.target.closest("[data-ag-t]");
        if (d) {
          var u = d.getAttribute("data-ag-d"); if (agSel === u) { agSel = ""; agDet = null; paint(); return; }
          agSel = u; agDet = null; paint();
          var r = await callEconomyApi(agBase() + "/agencyDetail", { uid: u });
          if (agSel === u) { agDet = r.ok ? r : { hosts: [], monthIn: 0 }; if (!r.ok) toast(r.error || "تعذر التحميل"); paint(); }
        } else if (t) {
          var on = t.getAttribute("data-on") === "1";
          if (!global.confirm(on ? "تفعيل الوكالة؟" : "إيقاف الوكالة؟")) return;
          var r2 = await callEconomyApi("superadmin/agencyOpen", { user: t.getAttribute("data-ag-t"), active: on });
          if (!r2.ok) { toast(r2.error || "تعذر التنفيذ"); return; }
          toast("تم ✅"); loadAg();
        }
      };
    }
    function paint() {
      paintTabs();
      var box = $("sa-body");
      if (tab === "ag") { paintAg(box); return; }
      box.onclick = null;
      if (tab === "vip") { paintVip(box); return; }
      if (tab === "bd") {
        box.innerHTML = '<div style="text-align:center;margin-bottom:10px;background:#111;border:2px solid #333;border-radius:12px;padding:10px">' + (me.bdFrame ? '<img src="' + esc(me.bdFrame.imageUrl) + '" alt="" style="width:100%;height:130px;object-fit:contain">' : '') + '<div>' + RVB.bd() + '</div><div style="font-size:11px;opacity:.65;margin-top:4px">شارة + إطار BD — ' + esc(String(me.bdDays || 15)) + ' يوم</div></div>' +
          '<div style="display:flex;gap:8px"><button id="sa-bd-on" type="button" style="flex:1;padding:13px;border:0;border-radius:12px;background:#f5b700;color:#222;font-weight:800;font-size:15px">تفعيل BD</button>' +
          '<button id="sa-bd-off" type="button" style="flex:1;padding:13px;border:0;border-radius:12px;background:#3a2a2a;color:#fff;font-weight:800;font-size:15px">إلغاء BD</button></div>' +
          '<div style="margin-top:14px;font-weight:700">فريقي (' + ((me.team || []).length) + ')</div>' +
          '<div style="font-size:13px">' + ((me.team || []).map(function (m) { return '<div style="padding:7px 0;border-bottom:1px solid #333;display:flex;justify-content:space-between;gap:8px"><span>' + esc(m.name || "مستخدم") + ' — ' + esc(m.specialId || "") + '</span><b style="color:#ffe08a;white-space:nowrap">🏢 فتح ' + (m.agencies || 0) + ' وكالة</b></div>'; }).join("") || '<div style="opacity:.6;padding:6px 0">لا يوجد BD في فريقك بعد</div>') + '</div>';
        $("sa-bd-on").onclick = function () { setBd(true); };
        $("sa-bd-off").onclick = function () { setBd(false); };
        return;
      }
      var list = tab === "frame" ? me.frames : me.entrances;
      box.innerHTML = gridHtml(list || [], tab === "frame" ? "متجر الإطارات فاضي — اطلبها من الإدارة" : "متجر الدخوليات فاضي — اطلبها من الإدارة") +
        '<button id="sa-send" type="button" style="position:sticky;bottom:0;width:100%;margin-top:12px;padding:13px;border:0;border-radius:12px;background:#f5b700;color:#222;font-weight:800;font-size:16px">' + (tab === "frame" ? "إرسال الإطار" : "إرسال الدخولية") + '</button>';
      var items = box.querySelectorAll("[data-pick]");
      for (var i = 0; i < items.length; i++) items[i].onclick = function () { picked = this.getAttribute("data-pick"); paint(); };
      $("sa-send").onclick = send;
    }
    function paintVip(box) {
      var chips = function (n, sel, attr, label) {
        var h = "";
        for (var i = 1; i <= n; i++) h += '<button type="button" ' + attr + '="' + i + '" style="padding:11px 4px;border:0;border-radius:10px;font-weight:800;background:' + (i === sel ? "#f5b700" : "#2a2a38") + ';color:' + (i === sel ? "#222" : "#fff") + '">' + label(i) + '</button>';
        return '<div style="display:grid;grid-template-columns:repeat(' + Math.min(n, 5) + ',minmax(0,1fr));gap:6px;margin:6px 0 12px">' + h + '</div>';
      };
      box.innerHTML = '<b>المستوى</b>' + chips(4, vipLv, "data-vl", function (i) { return "VIP" + i; }) +
        '<b>المدة (أيام)</b>' + chips(7, vipDays, "data-vd", function (i) { return i; }) +
        '<button id="sa-vip-send" type="button" style="width:100%;padding:13px;border:0;border-radius:12px;background:#f5b700;color:#222;font-weight:800;font-size:16px">إرسال VIP' + vipLv + '</button>';
      box.onclick = function (e) {
        var l = e.target.closest("[data-vl]"), d = e.target.closest("[data-vd]");
        if (l) { vipLv = Number(l.getAttribute("data-vl")); paint(); }
        else if (d) { vipDays = Number(d.getAttribute("data-vd")); paint(); }
      };
      $("sa-vip-send").onclick = async function () {
        var to = $("sa-to").value.trim(), btn = this;
        if (!to) { toast("اكتب ID المستخدم"); return; }
        if (!global.confirm("إرسال VIP" + vipLv + " لمدة " + vipDays + " يوم إلى " + ($("sa-who").textContent || to) + " ؟")) return;
        btn.disabled = true;
        var r = await callEconomyApi("superadmin/sendVip", { user: to, level: vipLv, days: vipDays });
        btn.disabled = false;
        toast(r.ok ? "تم إرسال VIP ✅" : (r.error || "تعذر الإرسال"));
      };
    }
    $("sa-t-frame").onclick = function () { tab = "frame"; picked = ""; paint(); };
    $("sa-t-ent").onclick = function () { tab = "ent"; picked = ""; paint(); };
    $("sa-t-bd").onclick = function () { tab = "bd"; picked = ""; paint(); };
    $("sa-t-ag").onclick = function () { tab = "ag"; picked = ""; paint(); loadAg(); };
    $("sa-t-vip").onclick = function () { tab = "vip"; picked = ""; paint(); };

    var tmr = null;
    $("sa-to").oninput = function () {
      clearTimeout(tmr); $("sa-who").textContent = ""; whoBd = null;
      var v = this.value.trim(); if (v.length < 5) return;
      tmr = setTimeout(async function () {
        var r = await callEconomyApi("superadmin/lookup", { to: v });
        if (r.ok) { whoBd = !!r.user.bd; $("sa-who").textContent = "✅ " + (r.user.name || "مستخدم") + " — " + r.user.specialId + (whoBd ? " • BD مفعّل" : ""); }
        else $("sa-who").textContent = "❌ " + (r.error || "ليس لاقيه");
      }, 400);
    };
    async function send() {
      var to = $("sa-to").value.trim();
      if (!to) { toast("اكتب ID المستخدم"); return; }
      if (!picked) { toast(tab === "frame" ? "اختار إطار" : "اختار دخولية"); return; }
      if (!global.confirm((tab === "frame" ? "إرسال الإطار إلى " : "إرسال الدخولية إلى ") + ($("sa-who").textContent || to) + " ؟")) return;
      var btn = $("sa-send"); btn.disabled = true;
      var r = await callEconomyApi(tab === "frame" ? "superadmin/sendFrame" : "superadmin/sendEntrance", tab === "frame" ? { to: to, frameId: picked } : { to: to, entranceId: picked });
      btn.disabled = false;
      if (!r.ok) { toast(r.error || "تعذر الإرسال"); return; }
      toast("تم الإرسال ✅");
    }
    async function setBd(active) {
      var to = $("sa-to").value.trim();
      if (!to) { toast("اكتب ID المستخدم"); return; }
      var r = await callEconomyApi("superadmin/setBD", { to: to, active: active });
      if (!r.ok) { toast(r.error || "تعذر التنفيذ"); return; }
      toast(active ? "تم تفعيل BD ✅" : "تم إلغاء BD");
      $("sa-to").oninput && $("sa-to").oninput.call($("sa-to"));
      var m2 = await callEconomyApi("superadmin/me", {}); if (m2.ok) { me = m2; paint(); }
    }
    paint();
  }
  async function stopLocalMic() {
    stopLocalVoiceMeter();
    await unpublishAllMics();
    if (voice.localTrack) {
      try { if (voice.client && voice.client.connectionState === "CONNECTED") await voice.client.unpublish([voice.localTrack]); } catch (e) { /* */ }
      try { voice.localTrack.stop(); voice.localTrack.close(); } catch (e) { /* */ }
      voice.localTrack = null;
    }
  }
  /* إذن المايك: بيطلب صلاحية الميكروفون من أندرويد/المتصفح (وبيقفل المايك فوراً) قبل الجلوس على المقعد */
  var micPermOk = false;
  async function ensureMicPermission(silent) {
    if (micPermOk) return true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return true;
      var st = await navigator.mediaDevices.getUserMedia({ audio: true });
      try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* */ }
      micPermOk = true;
      try { localStorage.setItem("rv_mic_asked", "1"); } catch (e) { /* */ }
      return true;
    } catch (e) {
      try { localStorage.setItem("rv_mic_asked", "1"); } catch (x) { /* */ }
      if (!silent) toast("لازم تسمح باستخدام المايك: افتح إعدادات الموبايل ← التطبيقات ← REAL VOICE ← الأذونات ← الميكروفون ← سماح");
      return false;
    }
  }
  /* أول فتح للتطبيق: نطلب إذن المايك ثم الإشعارات (قبل ما أي مستخدم ينزل على المايك) */
  async function rvAskStartupPermissions() {
    try {
      var C = window.Capacitor, native = !!(C && C.isNativePlatform && C.isNativePlatform());
      var asked = ""; try { asked = localStorage.getItem("rv_mic_asked") || ""; } catch (e) { /* */ }
      if (!asked) {
        var yes = await rvmAsk("السماح باستخدام المايك", "اسمح للتطبيق باستخدام الميكروفون لكي تتكلم وتسمع الناس في الغرف الصوتية 🎙️");
        if (yes) await ensureMicPermission(true); else { try { localStorage.setItem("rv_mic_asked", "1"); } catch (e) { /* */ } }
      }
      if (native) await rvNotifGranted();
    } catch (e) { /* */ }
  }
  /* مايك واحد بس: لو طلبين جم مع بعض ياخدوا نفس التراك */
  var micCreating = null;
  function createMicOnce() {
    if (!micCreating) micCreating = AgoraRTC.createMicrophoneAudioTrack({ AEC: true, ANS: true, AGC: true, encoderConfig: "music_standard" })
      .finally(function () { micCreating = null; });
    return micCreating;
  }
  /* يشيل من النشر أي تراك مايك (ما عدا تراك الموسيقى) */
  async function unpublishAllMics() {
    if (!voice.client) return;
    var list = (voice.client.localTracks || []).filter(function (t) { return !(RVM && RVM.t === t); });
    for (var i = 0; i < list.length; i++) {
      try { await list[i].setMuted(true); } catch (e) { /* */ }
      try { if (voice.client.connectionState === "CONNECTED") await voice.client.unpublish([list[i]]); } catch (e) { /* */ }
      if (list[i] !== voice.localTrack) { try { list[i].stop(); list[i].close(); } catch (e) { /* */ } }
    }
  }
  function isMyMicMutedNow(room, idx) {
    return !!UI.micMuted || !!(room && room.seats && room.seats[idx] && room.seats[idx].muted);
  }
  /* كتم حقيقي: نوقف إرسال الصوت للسيرفر (unpublish) فلا أحد يسمعك */
  async function muteLocalMic() {
    voice.localSpeaking = false;
    await unpublishAllMics();
    if (!voice.localTrack) return;
    try { await voice.localTrack.setMuted(true); } catch (e) { /* */ }
    try {
      if (voice.client && voice.client.connectionState === "CONNECTED" && (voice.client.localTracks || []).indexOf(voice.localTrack) >= 0) {
        await voice.client.unpublish([voice.localTrack]);
      }
    } catch (e) { /* */ }
  }
  /* فك الكتم: نفعّل التراك ونعيد نشره فيسمعك الجميع */
  async function publishLocalMic() {
    if (!voice.client || voice.client.connectionState !== "CONNECTED") return false;
    var room = getRoom(UI.roomId || UI.floatingRoomId);
    var mySeatIdx = room ? seatIndexOf(room, S.me.id) : -1;
    if (mySeatIdx < 0) { await stopLocalMic(); return false; }
    if (isMyMicMutedNow(room, mySeatIdx)) { await muteLocalMic(); return false; }
    try {
      if (!voice.localTrack && !(await ensureMicPermission(false))) return false;
      if (!voice.localTrack) voice.localTrack = await createMicOnce();
      try { await voice.localTrack.setEnabled(true); } catch (e) { /* */ }
      try { await voice.localTrack.setMuted(false); } catch (e) { /* */ }
      applyMicVolume();
      if ((voice.client.localTracks || []).indexOf(voice.localTrack) < 0) await voice.client.publish([voice.localTrack]);
      /* لو عمل ميوت والمايك بعد بيفتح: اقفله فورًا */
      room = getRoom(UI.roomId || UI.floatingRoomId);
      if (isMyMicMutedNow(room, room ? seatIndexOf(room, S.me.id) : -1)) { await muteLocalMic(); return false; }
      startLocalVoiceMeter();
      resumeAllRemoteAudioTracks();
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0645\u064a\u0643\u0631\u0648\u0641\u0648\u0646 \u2014 \u062a\u0623\u0643\u062f \u0645\u0646 \u0625\u0639\u0637\u0627\u0621 \u0635\u0644\u0627\u062d\u064a\u0629 \u0627\u0644\u0645\u064a\u0643\u0631\u0648\u0641\u0648\u0646" + " (" + String((e && (e.code || e.name || e.message)) || e).slice(0, 60) + ")"); return false; }
  }
  /* يُنفَّذ بالتسلسل (قفل) كي لا تتداخل ضغطات الكتم/فك الكتم السريعة */
  var micSyncBusy = false, micSyncAgain = false;
  /* ===== 🎙️ إشعار "أنت على المايك" (خدمة أندرويد دايمة) — بيظهر طول ما أنت قاعد على مقعد ويختفي لما تنزل أو تخرج ===== */
  var RVMN = { on: false, rid: "", st: 0 };
  function rvMicNotifSync() {
    try {
      var C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
      var P = C.Plugins && C.Plugins.MicService; if (!P) return;
      var room = (S && S.me) ? getRoom(UI.roomId || UI.floatingRoomId) : null;
      /* الخدمة شغالة طول ما أنت جوه أي غرفة (مستمع أو على مقعد) لكي الأندرويد ميوقفش التطبيق/الصوت لما تطلع بره */
      var on = !!room, seated = !!(room && seatIndexOf(room, S.me.id) >= 0), st = seated ? 1 : 0;
      var rid = on ? room.id : "";
      if (on === RVMN.on && rid === RVMN.rid && st === RVMN.st) return;
      RVMN.on = on; RVMN.rid = rid; RVMN.st = st;
      if (on) P.start({ title: seated ? "\ud83c\udf99\ufe0f \u0623\u0646\u062a \u0639\u0644\u0649 \u0627\u0644\u0645\u0627\u064a\u0643" : "\ud83c\udfa7 \u0623\u0646\u062a \u0641\u064a \u063a\u0631\u0641\u0629 \u0635\u0648\u062a\u064a\u0629", text: "\u063a\u0631\u0641\u0629 \u00ab" + String(room.name || "").slice(0, 40) + "\u00bb \u2014 \u0627\u0636\u063a\u0637 \u0644\u0644\u0631\u062c\u0648\u0639 \u0644\u0644\u063a\u0631\u0641\u0629" }).catch(function () { RVMN.on = false; RVMN.rid = ""; RVMN.st = 0; });
      else P.stop().catch(function () { /* */ });
    } catch (e) { /* */ }
  }

  async function syncMicHardwareState() {
    if (micSyncBusy) { micSyncAgain = true; return; }
    micSyncBusy = true;
    try {
      do {
        micSyncAgain = false;
        var room = getRoom(UI.roomId || UI.floatingRoomId);
        if (!room) break;
        var mySeatIdx = seatIndexOf(room, S.me.id);
        if (mySeatIdx < 0) { await stopLocalMic(); }
        else if (isMyMicMutedNow(room, mySeatIdx)) { await muteLocalMic(); }
        else { await publishLocalMic(); }
        updateSpeakingIndicators();
      } while (micSyncAgain);
    } finally { micSyncBusy = false; rvMicNotifSync(); }
  }
  async function waitForAgora(ms) {
    var t0 = Date.now();
    while (!global.AgoraRTC && Date.now() - t0 < ms) await new Promise(function (ok) { setTimeout(ok, 200); });
    return !!global.AgoraRTC;
  }
  /* يجرّب كل احتمالات (App ID + توكن) الذي السيرفر رجّعها، وبعدها دخول من غير توكن (لو مشروع Agora في وضع الاختبار) */
  async function rvJoinWithFallbacks(tokenData, channelName, targetUid) {
    var uid = tokenData.uid || targetUid;
    var cands = [{ appId: tokenData.appId || AGORA_APP_ID, token: tokenData.token }].concat(Array.isArray(tokenData.alts) ? tokenData.alts : []);
    var good = ""; try { good = localStorage.getItem("rv_agora_ok") || ""; } catch (e) { /* */ }
    if (good) cands.sort(function (a, b) { return (b.appId === good ? 1 : 0) - (a.appId === good ? 1 : 0); });
    var tries = cands.slice();
    var seen = {}; cands.forEach(function (c) { if (c.appId && !seen[c.appId]) { seen[c.appId] = 1; tries.push({ appId: c.appId, token: null }); } });
    var lastErr = null; voice.joinErrs = [];
    for (var i = 0; i < tries.length; i++) {
      try {
        await voice.client.join(tries[i].appId, channelName, tries[i].token, uid);
        try { localStorage.setItem("rv_agora_ok", tries[i].appId); } catch (e) { /* */ }
        return;
      } catch (e) {
        lastErr = e;
        try { voice.joinErrs.push(String(tries[i].appId).slice(0, 4) + (tries[i].token ? "+tk" : "+null") + ": " + String((e && (e.message || e.code)) || e).replace(/^AgoraRTCError\s*/, "").replace(/CAN_NOT_GET_GATEWAY_SERVER:?\s*/, "GW:").slice(0, 110)); } catch (x) { /* */ }
        try { console.error("[voice] join try " + i + " فشل:", e); } catch (x) { /* */ }
        try { if (voice.client.connectionState !== "DISCONNECTED") await voice.client.leave(); } catch (x) { /* */ }
      }
    }
    throw lastErr || new Error("join_failed");
  }
  async function joinVoiceChannel(channelName, desiredRole, attemptNo) {
    attemptNo = attemptNo || 0;
    if (voice.joining) { /* دخلت غرفة تانية بسرعة: نستنى المحاولة الذي شغالة بدل ما الصوت يضيع */
      setTimeout(function () { if (UI.roomId === channelName || UI.floatingRoomId === channelName) joinVoiceChannel(channelName, desiredRole, attemptNo); }, 300);
      return false;
    }
    if (voice.channel === channelName && voice.client && voice.client.connectionState === "CONNECTED") return true;
    if (!(await waitForAgora(4000))) { setVoiceConnectionState(VOICE_STATES.FAILED, "مكتبة الصوت (Agora) لم تتحمل — تأكد من الإنترنت"); return false; }
    setupAgoraClient();
    if (!voice.client) { setVoiceConnectionState(VOICE_STATES.FAILED, "تعذر تهيئة الصوت"); return false; }
    voice.joining = true; voice.lastError = "";
    setVoiceConnectionState(VOICE_STATES.CONNECTING, "جاري الاتصال بالصوت...");
    var failed = false;
    try {
      try { AgoraRTC.setLogLevel(2); } catch (e) { /* */ }
      var targetUid = uidToAgoraNum(S.me.id);
      voice.uidNum = targetUid;
      if (voice.client.connectionState !== "DISCONNECTED") await leaveVoiceChannel(true);
      if (!UI.roomId && !UI.floatingRoomId) { voice.joining = false; return false; }
      var tokenData = await fetchRtcToken(channelName, targetUid, "publisher");
      await rvJoinWithFallbacks(tokenData, channelName, targetUid);
      voice.channel = channelName;
      voice.role = desiredRole || "publisher";
      if (Array.isArray(voice.client.remoteUsers)) {
        voice.client.remoteUsers.forEach(function (ru) { if (ru && ru.hasAudio) subscribeAndPlayRemoteUser(ru, "audio"); }); /* كلهم مع بعض */
      }
      var room = getRoom(channelName);
      if (room && seatIndexOf(room, S.me.id) >= 0) await syncMicHardwareState();
      applyRoomSpeakerMuteState();
      setVoiceConnectionState(VOICE_STATES.CONNECTED, "متصل بالصوت — الجميع يسمع بعضه 🔊");
      return true;
    } catch (e) {
      failed = true; RTC_CACHE = {}; /* لو فشل نمسح التصريح المحفوظ ونجيب واحد جديد في المحاولة الجاية */
      try { console.error("[voice] join فشل:", e); } catch (x) { /* */ }
      var why = voice.lastError || (e && (e.code || e.message)) || ""; why = String(why).slice(0, 90);
      if (voice.joinErrs && voice.joinErrs.length) { var seenE = {}; why = voice.joinErrs.filter(function (m) { var k = m.split(": ").slice(1).join(": "); if (seenE[k]) return false; seenE[k] = 1; return true; }).join(" | ").slice(0, 330); try { localStorage.setItem("rv_last_voice_err", why); } catch (x) { /* */ } }
      setVoiceConnectionState(VOICE_STATES.FAILED, "فشل الاتصال الصوتي" + (why ? " (" + why + ")" : "") + " — بنعيد المحاولة");
      return false;
    } finally {
      voice.joining = false;
      /* إعادة محاولة تلقائية (3 مرات) طالما بعد في الغرفة */
      if (failed && attemptNo < 5 && (UI.roomId === channelName || UI.floatingRoomId === channelName)) {
        setTimeout(function () { if (UI.roomId === channelName || UI.floatingRoomId === channelName) joinVoiceChannel(channelName, desiredRole, attemptNo + 1); }, 1500 * (attemptNo + 1));
      }
    }
  }
  async function leaveVoiceChannel(keepMusic) {
    showAudioUnlockBar(false);
    try { await rvMusicHalt(); } catch (e) { /* */ }
    stopLocalVoiceMeter();
    if (!keepMusic) {
      if (musicState.roomAudio) {
        try { musicState.roomAudio.pause(); musicState.roomAudio.src = ""; } catch (e) { /* */ }
        musicState.roomAudio = null;
      }
      musicState.currentUrl = "";
      musicState.playing = false;
      var mm = $("music-mini");
      if (mm) mm.classList.add("hidden");
    }
    await stopLocalMic();
    if (voice.client) {
      try {
        (voice.client.remoteUsers || []).forEach(function (u) {
          if (u && u.audioTrack) { try { u.audioTrack.stop(); } catch (e) { /* */ } }
        });
      } catch (e) { /* */ }
      try { if (voice.client.connectionState !== "DISCONNECTED") await voice.client.leave(); } catch (e) { /* */ }
    }
    voice.channel = null;
    voice.role = null;
    voice.speakingNums = {};
    var spkEl = $("room-active-speaker");
    if (spkEl) spkEl.textContent = "";
    setVoiceConnectionState(VOICE_STATES.DISCONNECTED, "\u063a\u064a\u0631 \u0645\u062a\u0635\u0644 \u0628\u0627\u0644\u0635\u0648\u062a");
  }
  /* 🔊 موجة الصوت حول المايك: لأصحاب VIP فقط، ولكل مستوى لونه */
  var VIP_WAVE = ["", "#27c24c", "#3ea2ff", "#ff7a00", "#ffd08a", "#ff2b2b", "#b23cd8", "#ffc21a", "#22e6d6"];
  function vipWave(seat, lv) {
    var w = seat.querySelector(".vip-wave"), orb = seat.querySelector(".seat-orb"), color = VIP_WAVE[lv];
    seat.classList.toggle("vw", !!color);
    if (!color || !orb) { if (w) w.remove(); return; }
    if (!w) {
      w = document.createElement("span"); w.className = "vip-wave"; w.innerHTML = "<i></i><i></i><i></i>";
      if (getComputedStyle(seat).position === "static") seat.style.position = "relative";
      seat.appendChild(w);
    }
    seat.style.setProperty("--vw", color);
    w.style.cssText = "left:" + orb.offsetLeft + "px;top:" + orb.offsetTop + "px;width:" + orb.offsetWidth + "px;height:" + orb.offsetHeight + "px";
  }

  function updateSpeakingIndicators() {
    var room = getRoom(UI.roomId);
    if (!room) return;
    var activeNames = [];
    var seatEls = document.querySelectorAll("#room-seats .seat");
    room.seats.forEach(function (s, idx) {
      var el = seatEls[idx];
      if (!el) return;
      if (!s.uid) { el.classList.remove("speak"); return; }
      var muted = s.muted || s.selfMuted || (s.uid === S.me.id && UI.micMuted);
      var isSelfSpeaking = (s.uid === S.me.id && !muted && voice.localSpeaking);
      var isRemoteSpeaking = (!muted && !!voice.speakingNums[uidToAgoraNum(s.uid)]);
      var isSpk = !muted && (isSelfSpeaking || isRemoteSpeaking);
      el.classList.toggle("speak", isSpk);
      var u = isSpk ? resolveLiveUser(s.uid) : null; /* ⚡ بنجيب البيانات للي بيتكلم بس */
      vipWave(el, isSpk ? getEffectiveVip(u) : 0);
      if (isSpk) activeNames.push(u.name || "\u0645\u0633\u062a\u062e\u062f\u0645");
    });
    var spkEl = $("room-active-speaker");
    if (spkEl) spkEl.textContent = activeNames.length ? ("\ud83c\udfa4 \u064a\u062a\u062d\u062f\u062b \u0627\u0644\u0622\u0646: " + activeNames.slice(0, 2).join("\u060c ")) : "";
  }

  /* ========= \u0627\u0644\u062d\u0627\u0644\u0629 \u0648\u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 ========= */
  var cloud = { on: false, db: null, auth: null, usersMap: {}, roomMsgs: {}, synced: false, connected: true, lastInitError: "" };
  var S = null;
  var UI = {
    page: "home", filter: "all", rfilter: "public", ftab: "chats", pftab: "overview",
    query: "", findQ: "", pfSocialQ: "", roomId: null, roomSessionStart: 0, floatingRoomId: null, dmId: null,
    micMuted: false, roomSpeakerMuted: false, musicVolume: 0.7, micVolume: 100, roomVolume: 100, giftSel: "heart", giftTarget: "",
    authReady: false, authSigningIn: false, isGuest: false, googleUser: null,
    onboardPhoto: "", onboardGender: "\u0630\u0643\u0631", loadingRooms: false,
    pfSocialLimit: CONFIG.socialPageSize,
    dmLimits: {},
    activeDmListenerLimits: {},
    inFlightActions: {},
    pendingSeatActionAt: 0
  };
  global.S = null;
  global.UI = UI;

  var listenersMap = {};
  var seenGiftEventIds = {};
  var giftRankEvents = {};
  var giftRankListeners = {};
  var dmRecorder = null, dmChunks = [], isRecordingDm = false;
  var renderRafId = null;

  function isActionLocked(key) { return !!UI.inFlightActions[key]; }
  function setActionLock(key, locked) {
    if (locked) UI.inFlightActions[key] = true;
    else delete UI.inFlightActions[key];
  }

  function scheduleRenderAll() {
    if (renderRafId) return;
    renderRafId = requestAnimationFrame(function () {
      renderRafId = null;
      renderTop();
      renderCurrentPage();
    });
  }

  function setAuthError(msg) {
    var box = $("auth-error-box");
    if (!box) return;
    if (msg) { box.textContent = msg; box.classList.remove("hidden"); }
    else { box.textContent = ""; box.classList.add("hidden"); }
  }
  function setOnboardError(msg) {
    var box = $("onboard-error-box");
    if (!box) return;
    if (msg) { box.textContent = msg; box.classList.remove("hidden"); }
    else { box.textContent = ""; box.classList.add("hidden"); }
  }
  function onDb(key, ref, ev, fn, errFn) {
    if (errFn) ref.on(ev, fn, errFn); else ref.on(ev, fn);
    (listenersMap[key] = listenersMap[key] || []).push({ ref: ref, ev: ev, fn: fn });
  }
  function offDb(key) {
    (listenersMap[key] || []).forEach(function (x) { try { x.ref.off(x.ev, x.fn); } catch (e) { /* */ } });
    listenersMap[key] = [];
  }
  function cleanupAllListeners() {
    Object.keys(listenersMap).forEach(function (k) { offDb(k); });
    UI.activeDmListenerLimits = {};
    cloud.synced = false;
    cloud.usersMap = {};
    cloud.roomMsgs = {};
    giftRankListeners = {}; giftRankEvents = {};
  }

  /* 100000 → 100K ، 1000000 → 1M */
  function shortNum(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    var m = n >= 1e6, v = Math.floor(n / (m ? 1e5 : 100)) / 10;
    return v + (m ? "M" : "K");
  }

  function makeSeats(n) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push({ uid: null, locked: false, muted: false, vip: i === 0 });
    return arr;
  }

  function baseEmptyState(userId, isGuestVal) {
    var id = userId || "guest_session";
    return {
      isGuest: !!isGuestVal,
      me: {
        id: id, num: uidToAgoraNum(id), specialId: "", name: "", gender: "\u0630\u0643\u0631", age: "", email: "",
        photo: "", coverPhoto: "", bio: "\u0645\u0631\u062d\u0628\u0627\u064b \u0628\u0643 \u0641\u064a REAL VOICE",
        xp: 0, level: 1, charm: 0, charmLevel: 1,
        coins: 0, senderBonusBalance: 0, recipientRewardBalance: 0,
        vip: 0, vipExpiresAt: 0,
        verified: false, isAdmin: false, followersCount: 0, followingCount: 0, friendsCount: 0,
        gifts: 0, receivedGifts: {}, receivedGiftLog: {}, joined: now()
      },
      users: [], rooms: [], customGifts: DEFAULT_GIFTS.slice(),
      luckyCatalog: DEFAULT_LUCKY_CATALOG.slice(),
      luckyOdds: DEFAULT_LUCKY_ODDS.slice(),
      appSettings: { luckyGiftsEnabled: false, allowCreateRoom: true, giftsEnabled: true },
      reports: [],
      friends: [], requests: [], sentReq: [], blocked: [], blockedBy: [], follows: [], followersList: [],
      relMeta: { friends: {}, followers: {}, following: {}, received: {}, sent: {}, blocked: {} },
      dms: {}, unread: {}, notifs: [], banners: [],
      settings: { notif: true, sound: true, lightTheme: false, hideFromSearch: false, privateAccount: false, stopMusicOnLeave: true }
    };
  }

  function resetInMemoryStateForSession(userId, isGuestVal) {
    S = baseEmptyState(userId, isGuestVal);
    global.S = S;
    UI.profileSynced = false;
    UI.dmId = null; UI.roomId = null; UI.floatingRoomId = null; UI.dmLimits = {}; UI.activeDmListenerLimits = {};
    UI.pfSocialQ = ""; UI.pfSocialLimit = CONFIG.socialPageSize; UI.pendingSeatActionAt = 0;
    if ($("chat-view")) $("chat-view").classList.remove("open");
    if ($("room-view")) $("room-view").classList.remove("open");
    updateOverlayLock();
    renderFloatingOrb();
    applyThemeMode();
  }

  function applyThemeMode() { document.body.classList.remove("light-theme"); if (S && S.settings) S.settings.lightTheme = false; }

  function getUserStorageKey(userId, isGuestVal) {
    if (isGuestVal) return CONFIG.guestStorageKey + "_" + String(userId || "anon");
    return CONFIG.storageKeyPrefix + String(userId || "anon");
  }

  function loadUserLocalCache(userId, isGuestVal) {
    resetInMemoryStateForSession(userId, isGuestVal);
    try {
      var raw = localStorage.getItem(getUserStorageKey(userId, isGuestVal));
      if (!raw) return;
      var p = JSON.parse(raw);
      if (p && p.me && p.me.id === userId) {
        S = Object.assign({}, baseEmptyState(userId, isGuestVal), p, {
          me: Object.assign({}, baseEmptyState(userId, isGuestVal).me, p.me, { id: userId, num: uidToAgoraNum(userId) }),
          settings: Object.assign({}, baseEmptyState(userId, isGuestVal).settings, p.settings || {})
        });
        global.S = S;
        applyThemeMode();
      }
    } catch (e) { /* */ }
  }

  /* ⚡ كاش الغرف: أول ما التطبيق يفتح الغرف تظهر فوراً من آخر مرة، وبعدها تتحدّث من السيرفر */
  var ROOMS_CACHE_KEY = "rv_rooms_cache_v1", roomsCacheAt = 0;
  /* 🖼️ نسخ مصغّرة لصور الغرف: تُحفظ على الجهاز بدل الصور الكبيرة التي تسبب التهنيج */
  var TH_KEY = "rv_room_thumbs_v1", thumbs = {}, thQueue = [], thBusy = false;
  try { thumbs = JSON.parse(localStorage.getItem(TH_KEY) || "{}") || {}; } catch (e) { thumbs = {}; }
  function thSig(p) { return p.length + ":" + p.slice(-24); }
  function roomThumb(r) {
    var p = String((r && r.roomPhoto) || "");
    if (p.indexOf("data:") !== 0 || p.length <= 30000) return p;
    var t = thumbs[r.id];
    if (t && t.s === thSig(p)) return t.d;
    if (thQueue.length < 60 && !thQueue.some(function (q) { return q.id === r.id; })) { thQueue.push({ id: r.id, p: p }); thNext(); }
    return "";
  }
  function thNext() {
    if (thBusy || !thQueue.length) return;
    thBusy = true;
    var q = thQueue[0], img = new Image();
    function done() { thQueue.shift(); thBusy = false; setTimeout(thNext, 120); }
    img.onload = function () {
      try {
        var k = Math.min(1, 300 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        thumbs[q.id] = { s: thSig(q.p), d: c.toDataURL("image/jpeg", 0.65) };
        var ids = Object.keys(thumbs); if (ids.length > 60) delete thumbs[ids[0]];
        localStorage.setItem(TH_KEY, JSON.stringify(thumbs));
      } catch (e) { /* */ }
      done();
    };
    img.onerror = done; img.src = q.p;
  }
  function saveRoomsCache(list) {
    var t = Date.now(); if (t - roomsCacheAt < 4000) return; roomsCacheAt = t;
    try {
      var slim = (list || []).filter(function (r) { return r && !r.priv; }).slice(0, 60).map(function (r) {
        var o = {}, small = roomThumb(r); Object.keys(r).forEach(function (k) { var v = k === "roomPhoto" ? small : r[k]; try { if (typeof v !== "function" && JSON.stringify(v).length <= (k === "roomPhoto" ? 60000 : 1500)) o[k] = v; } catch (e) { /* */ } }); return o;
      });
      localStorage.setItem(ROOMS_CACHE_KEY, JSON.stringify(slim));
    } catch (e) { /* */ }
  }
  function seedRoomsFromCache() {
    try {
      if (S.rooms && S.rooms.length) return;
      var c = JSON.parse(localStorage.getItem(ROOMS_CACHE_KEY) || "[]");
      if (!Array.isArray(c) || !c.length) return;
      S.rooms = dedupeRoomsList(c.filter(function (r) { return r && r.id; }).map(function (r) { return normalizeRoom(r.id, r); }));
      scheduleRenderAll();
    } catch (e) { /* */ }
  }
  function saveLocal() {
    if (!S || !S.me || !S.me.id) return;
    try {
      localStorage.setItem(getUserStorageKey(S.me.id, UI.isGuest), JSON.stringify(S, function (k, v) {
        return (k === "users" || k === "rooms" || k === "boxGifts" || k === "dms") ? undefined : v;
      }));
    } catch (e) { /* */ }
  }

  function isValidOtherUid(otherId) { return !!(otherId && typeof otherId === "string" && S && S.me && otherId !== S.me.id); }
  function isFriendWith(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.friends) && S.friends.indexOf(otherId) >= 0; }
  function isFollowingUser(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.follows) && S.follows.indexOf(otherId) >= 0; }
  function isFollowedByUser(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.followersList) && S.followersList.indexOf(otherId) >= 0; }
  function hasBlockedUser(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.blocked) && S.blocked.indexOf(otherId) >= 0; }
  function isBlockedByUser(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.blockedBy) && S.blockedBy.indexOf(otherId) >= 0; }
  function isBlockedEitherWay(otherId) { return hasBlockedUser(otherId) || isBlockedByUser(otherId); }
  function hasSentFriendReq(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.sentReq) && S.sentReq.indexOf(otherId) >= 0; }
  function hasReceivedFriendReq(otherId) { return isValidOtherUid(otherId) && Array.isArray(S.requests) && S.requests.indexOf(otherId) >= 0; }

  /* 👑 VIP7 لحد VIP10 يقدر يراسل أي حد من غير طلب صداقة */
  function isDmVip(u) { var v = getEffectiveVip(u); return v >= 7 && v <= 10; }
  function canDm(otherId) {
    if (!isValidOtherUid(otherId) || isBlockedEitherWay(otherId)) return false;
    if (isFriendWith(otherId) || isDmVip(S.me)) return true;
    /* الطرف التاني يقدر يرد بس لو الـ VIP هو الذي بعتله */
    return (S.dms[otherId] || []).some(function (m) { return m.from === otherId; }) && isDmVip(resolveLiveUser(otherId));
  }

  function getRelationshipStatus(otherId) {
    if (!otherId || otherId === S.me.id) return { state: "self", following: false, followedBy: false, label: "\u0623\u0646\u062a" };
    if (hasBlockedUser(otherId)) return { state: "blocked_by_me", following: false, followedBy: false, label: "\u0645\u062d\u0638\u0648\u0631" };
    if (isBlockedByUser(otherId)) return { state: "blocked_by_them", following: false, followedBy: false, label: "\u063a\u064a\u0631 \u0645\u062a\u0627\u062d" };
    var following = isFollowingUser(otherId), followedBy = isFollowedByUser(otherId), state = "none", label = "\u0644\u0627 \u062a\u0648\u062c\u062f \u0639\u0644\u0627\u0642\u0629";
    if (isFriendWith(otherId)) { state = "friends"; label = "\u0635\u062f\u064a\u0642"; }
    else if (hasSentFriendReq(otherId)) { state = "request_sent"; label = "\u0637\u0644\u0628 \u0635\u062f\u0627\u0642\u0629 \u0645\u0631\u0633\u0644"; }
    else if (hasReceivedFriendReq(otherId)) { state = "request_received"; label = "\u0637\u0644\u0628 \u0635\u062f\u0627\u0642\u0629 \u0648\u0627\u0631\u062f"; }
    else if (following && followedBy) label = "\u0645\u062a\u0627\u0628\u0639\u0629 \u0645\u062a\u0628\u0627\u062f\u0644\u0629";
    else if (following) label = "\u0623\u0646\u062a \u062a\u062a\u0627\u0628\u0639\u0647";
    else if (followedBy) label = "\u064a\u062a\u0627\u0628\u0639\u0643";
    return { state: state, following: following, followedBy: followedBy, label: label };
  }

  function getMyFollowersCount() { return Array.isArray(S.followersList) ? S.followersList.filter(function (id) { return !isBlockedEitherWay(id); }).length : 0; }
  function getMyFollowingCount() { return Array.isArray(S.follows) ? S.follows.filter(function (id) { return !isBlockedEitherWay(id); }).length : 0; }
  function getMyFriendsCount() { return Array.isArray(S.friends) ? S.friends.filter(function (id) { return !isBlockedEitherWay(id); }).length : 0; }

  function updateProfileRelationshipCounts() {
    var fCount = getMyFollowersCount(), ingCount = getMyFollowingCount(), frCount = getMyFriendsCount(), blkCount = Array.isArray(S.blocked) ? S.blocked.length : 0;
    S.me.followersCount = fCount; S.me.followingCount = ingCount; S.me.friendsCount = frCount;
    if ($("pf-followers-count")) $("pf-followers-count").textContent = String(fCount);
    if ($("pf-following-count")) $("pf-following-count").textContent = String(ingCount);
    if ($("pf-friends-count")) $("pf-friends-count").textContent = String(frCount);
    if ($("pf-blocked-count")) $("pf-blocked-count").textContent = String(blkCount);
    if ($("req-count")) $("req-count").textContent = S.requests.length ? "(" + S.requests.length + ")" : "";
    if ($("sent-count")) $("sent-count").textContent = S.sentReq.length ? "(" + S.sentReq.length + ")" : "";
  }

  function pushNotification(item) {
    if (!S || !S.settings || S.settings.notif === false) return;
    if (item && item.actorId && isBlockedEitherWay(item.actorId)) return;
    var entry = { id: uid(), type: item.type || "info", text: item.text || "\u0625\u0634\u0639\u0627\u0631 \u062c\u062f\u064a\u062f", t: now(), read: false };
    S.notifs.unshift(entry);
    if (S.notifs.length > 50) S.notifs = S.notifs.slice(0, 50);
    if (S.settings.sound !== false) toast("\ud83d\udd14 " + entry.text);
    if (cloud.on && cloud.db && !UI.isGuest && S.me && S.me.id) {
      cloud.db.ref("notifications/" + S.me.id).push(entry).catch(function () { /* */ });
    }
  }

  function save() {
    saveLocal();
    if (!S || !S.me || !S.me.id || UI.isGuest || !UI.profileSynced) return;
    var xpVal = Math.max(Number(S.me.xp || 0), Number(((cloud.usersMap || {})[S.me.id] || {}).xp || 0)), charmVal = Number(S.me.charm || 0);
    S.me.xp = xpVal;
    var lv = computeLevelFromXp(xpVal), cLv = getCharmLevel(charmVal);
    var followersTotal = getMyFollowersCount(), followingTotal = getMyFollowingCount(), friendsTotal = getMyFriendsCount();
    var activeVip = getEffectiveVip(S.me);

    S.me.level = lv; S.me.charmLevel = cLv;
    S.me.followersCount = followersTotal; S.me.followingCount = followingTotal; S.me.friendsCount = friendsTotal;
    if (!S.me.receivedGifts || typeof S.me.receivedGifts !== "object") S.me.receivedGifts = {};

    var publicProfilePayload = {
      id: S.me.id, num: S.me.num, specialId: S.me.specialId || "",
      name: S.me.name || "\u0645\u0633\u062a\u062e\u062f\u0645", username: S.me.name || "\u0645\u0633\u062a\u062e\u062f\u0645",
      gender: S.me.gender || "\u0630\u0643\u0631", age: S.me.age || "",
      photo: S.me.photo || "", coverPhoto: S.me.coverPhoto || "", bio: S.me.bio || "", country: S.me.country || "WW",
      xp: xpVal, level: lv, charm: charmVal, charmLevel: cLv,
      vip: activeVip, vipExpiresAt: Number(S.me.vipExpiresAt || 0), verified: !!S.me.verified,
      followersCount: followersTotal, followingCount: followingTotal, friendsCount: friendsTotal,
      receivedGifts: S.me.receivedGifts, receivedGiftLog: S.me.receivedGiftLog || {}, gifts: Number(S.me.gifts || 0),
      activeProfileFrame: (cloud.usersMap[S.me.id] || {}).activeProfileFrame || S.me.activeProfileFrame || null,
      activeEntrance: (cloud.usersMap[S.me.id] || {}).activeEntrance || S.me.activeEntrance || null,
      hideFromSearch: !!(S.settings && S.settings.hideFromSearch),
      online: true, updatedAt: serverTs()
    };

    cloud.usersMap[S.me.id] = Object.assign({}, cloud.usersMap[S.me.id] || {}, publicProfilePayload);

    if (cloud.on && cloud.db) {
      var updates = {};
      var _pp = Object.assign({}, publicProfilePayload); if (!_pp.specialId) delete _pp.specialId;
      Object.keys(_pp).forEach(function (k) { updates["publicProfiles/" + S.me.id + "/" + k] = _pp[k]; });
      updates["users/" + S.me.id + "/name"] = publicProfilePayload.name;
      updates["users/" + S.me.id + "/photo"] = publicProfilePayload.photo;
      updates["users/" + S.me.id + "/bio"] = publicProfilePayload.bio;
      updates["users/" + S.me.id + "/gender"] = publicProfilePayload.gender;
      updates["users/" + S.me.id + "/age"] = publicProfilePayload.age;
      if (S.me.birth) updates["users/" + S.me.id + "/birth"] = String(S.me.birth);
      if (S.me.country) updates["users/" + S.me.id + "/country"] = String(S.me.country);
      if (S.me.specialId) updates["users/" + S.me.id + "/specialId"] = S.me.specialId;
      updates["users/" + S.me.id + "/online"] = true;
      updates["users/" + S.me.id + "/updatedAt"] = serverTs();
      cloud.db.ref().update(updates).catch(function () { /* */ });
    }
  }

  /* ⚡ بيانات الأصدقاء: نجيب كل صديق لوحده فوراً بدل ما نستنى تحميل كل المستخدمين */
  var profAsked = {}, profPending = {}, profMissing = {}, profPaintT = 0;
  function profCacheKey() { return "rv_fr_prof_" + (S && S.me ? S.me.id : ""); }
  /* ⚡ الكاش بيتقرا كتير جداً: نفك الـ JSON مرة واحدة بس لما المحتوى يتغير */
  var profRaw = null, profParsed = {};
  function rvProfCache() { try { var raw = localStorage.getItem(profCacheKey()) || "{}"; if (raw !== profRaw) { profParsed = JSON.parse(raw) || {}; profRaw = raw; } return profParsed; } catch (e) { return {}; } }
  /* ⚡ بحث سريع عن المستخدم بدل ما نلف على القائمة كلها كل مرة */
  var usersIdx = null, usersIdxSrc = null, usersIdxLen = -1, profFails = {};
  function rvUserById(id) {
    var list = (S && S.users) || [];
    if (usersIdxSrc !== list || usersIdxLen !== list.length) {
      usersIdx = Object.create(null); usersIdxSrc = list; usersIdxLen = list.length;
      for (var i = list.length - 1; i >= 0; i--) if (list[i]) usersIdx[list[i].id] = list[i];
    }
    return usersIdx[id] || null;
  }
  function rvRepaintRoom() { try { if (UI.roomId && getRoom(UI.roomId)) renderRoom(); } catch (e) { /* */ } }
  function rvPaintProfiles() {
    if (profPaintT) return;
    profPaintT = setTimeout(function () {
      profPaintT = 0;
      try {
        var c = rvProfCache();
        (S.friends || []).map(relId).forEach(function (id) {
          var v = cloud.usersMap && cloud.usersMap[id]; if (!v) return;
          c[id] = { name: v.name || "", specialId: v.specialId || "", photo: String(v.photo || "").length < 30000 ? v.photo || "" : "" };
        });
        localStorage.setItem(profCacheKey(), JSON.stringify(c));
      } catch (e) { /* */ }
      try { renderInbox(); scheduleRenderAll(); } catch (e2) { /* */ }
      rvRepaintRoom(); /* من غيرها المقاعد بتفضل "جاري التحميل" لحد ما تخرج وتدخل */
    }, 250);
  }
  function rvNeedProfiles(ids) {
    if (!cloud.on || !cloud.db || UI.isGuest) return;
    var cache = null;
    ids.map(relId).forEach(function (id) {
      if (!id || profAsked[id]) return;
      profAsked[id] = profPending[id] = true;
      cloud.usersMap = cloud.usersMap || {};
      cache = cache || rvProfCache();
      if (!cloud.usersMap[id] && cache[id]) cloud.usersMap[id] = cache[id];
      cloud.db.ref("publicProfiles/" + id).once("value").then(function (sn) {
        delete profPending[id];
        var v = sn.val(); if (v) cloud.usersMap[id] = v; else profMissing[id] = true;
        rvPaintProfiles();
      }, function () {
        delete profPending[id];
        profFails[id] = (profFails[id] || 0) + 1;
        if (profFails[id] <= 3) setTimeout(function () { delete profAsked[id]; rvNeedProfiles([id]); }, 2000 * profFails[id]);
      });
    });
  }
  function resolveLiveUser(id) {
    if (!id) return { id: "", num: 0, specialId: "", name: "\u0645\u0633\u062a\u062e\u062f\u0645", gender: "", age: "", photo: "", coverPhoto: "", bio: "", online: false, level: 1, vip: 0, verified: false, followersCount: 0, followingCount: 0, friendsCount: 0, receivedGifts: {}, exists: false };
    if (id === S.me.id) {
      return Object.assign({}, cloud.usersMap[id] || {}, S.me, {
        level: computeLevelFromXp(S.me.xp || 0), vip: getEffectiveVip(S.me),
        followersCount: getMyFollowersCount(), followingCount: getMyFollowingCount(), friendsCount: getMyFriendsCount(),
        me: true, exists: true
      });
    }
    /* ⚡ اعرض الاسم والصورة المحفوظين فوراً إلى أن يصل الرد من السيرفر */
    var fromCloud = cloud.usersMap[id], fromLocal = fromCloud ? null : (rvProfCache()[id] || null);
    if (!fromCloud) rvNeedProfiles([id]);
    fromCloud = cloud.usersMap[id];
    var listed = rvUserById(id);
    if (listed) fromLocal = Object.assign({}, fromLocal || {}, listed);
    var exists = !!(fromCloud || fromLocal);
    var base = Object.assign({
      id: id, num: uidToAgoraNum(id), specialId: "", name: exists ? "\u0645\u0633\u062a\u062e\u062f\u0645" : (profMissing[id] ? "\u062d\u0633\u0627\u0628 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d" : "جاري التحميل…"),
      gender: "", age: "", photo: "", coverPhoto: "", bio: "", online: false, level: 1, vip: 0, verified: false,
      followersCount: 0, followingCount: 0, friendsCount: 0, receivedGifts: {}
    }, fromLocal || {}, fromCloud || {});
    base.vip = getEffectiveVip(base);
    base.exists = exists;
    if (!base.name) base.name = exists ? "\u0645\u0633\u062a\u062e\u062f\u0645" : "\u062d\u0633\u0627\u0628 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d";
    return base;
  }

  function ensureCloudReadyForWrite() {
    if (UI.isGuest) { toast("\u0647\u0630\u0647 \u0627\u0644\u0645\u064a\u0632\u0629 \u062a\u062a\u0637\u0644\u0628 \u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0628\u062d\u0633\u0627\u0628 \u0627\u0644\u062a\u0637\u0628\u064a\u0642"); return false; }
    if (!cloud.on || !cloud.db) { toast("\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u063a\u064a\u0631 \u0645\u062a\u0635\u0644\u0629 \u062d\u0627\u0644\u064a\u0627\u064b"); return false; }
    if (!cloud.connected) { toast("\u0644\u0627 \u064a\u0648\u062c\u062f \u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a \u2014 \u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u0634\u0628\u0643\u0629"); return false; }
    return true;
  }

  function getOrCreateGuestId() {
    try {
      var existing = localStorage.getItem(CONFIG.guestSessionIdKey);
      if (existing && /^guest_[A-Za-z0-9_]+$/.test(existing)) return existing;
      var created = "guest_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
      localStorage.setItem(CONFIG.guestSessionIdKey, created);
      return created;
    } catch (e) {
      return "guest_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
    }
  }

  function isGuestSession() {
    try { return !UI.googleUser && localStorage.getItem(CONFIG.guestModeKey) === "1"; } catch (e) { return false; }
  }
  function setGuestSession(enabled) {
    UI.isGuest = !!enabled;
    try {
      if (enabled) localStorage.setItem(CONFIG.guestModeKey, "1");
      else localStorage.removeItem(CONFIG.guestModeKey);
    } catch (e) { /* */ }
  }
  function isOnboardDoneForUser(userId, isGuestVal) {
    if (!userId) return false;
    try {
      var flag = localStorage.getItem(CONFIG.onboardDoneKeyPrefix + (isGuestVal ? "guest_" : "") + userId) === "1";
      return flag || !!(S && S.me && S.me.id === userId && S.me.name && String(S.me.name).trim());
    } catch (e) { return false; }
  }
  function setOnboardDoneForUser(userId, isGuestVal, v) {
    if (!userId) return;
    try {
      var k = CONFIG.onboardDoneKeyPrefix + (isGuestVal ? "guest_" : "") + userId;
      if (v) localStorage.setItem(k, "1");
      else localStorage.removeItem(k);
    } catch (e) { /* */ }
  }

  function showAuthGate(show, step) {
    var g = $("auth-gate");
    if (!g) return;
    g.classList.toggle("hidden", !show);
    if (!show) return;
    var loginBox = $("auth-step-login");
    var obBox = $("auth-step-onboard");
    var hasActiveSession = !!UI.googleUser || isGuestSession();
    var targetStep = step || (hasActiveSession ? "onboard" : "login");
    if (loginBox) loginBox.classList.toggle("hidden", targetStep !== "login");
    if (obBox) obBox.classList.toggle("hidden", targetStep !== "onboard");
    if (targetStep === "onboard") {
      setOnboardError("");
      if ($("ob-name")) $("ob-name").value = (S && S.me && S.me.name) || "";
      fillObCountries();
      if ($("ob-birth")) { $("ob-birth").max = new Date().toISOString().slice(0, 10); $("ob-birth").value = (S && S.me && S.me.birth) || ""; }
      obAgeWarn();
      UI.onboardPhoto = (S && S.me && S.me.photo) || "";
      UI.onboardGender = (S && S.me && S.me.birth && S.me.gender) || ""; /* مستخدم جديد لازم يختار بنفسه */
      renderOnboardPreview();
      document.querySelectorAll(".gender-pill").forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-gender") === UI.onboardGender);
      });
    }
  }

  function fillObCountries() {
    var sel = $("ob-country"); if (!sel) return;
    if (!sel.options.length) {
      sel.innerHTML = '<option value="">اختر البلد</option>' + COUNTRIES.filter(function (c) { return c[0] !== "WW"; }).map(function (c) { return '<option value="' + c[0] + '">' + flagEmoji(c[0]) + "  " + esc(c[1]) + "</option>"; }).join("");
    }
    var cur = (S && S.me && S.me.country && S.me.country !== "WW") ? S.me.country : "";
    if (!cur) { try { var m = String(navigator.language || "").match(/[-_]([A-Za-z]{2})$/); if (m) cur = m[1].toUpperCase(); } catch (e) { /* */ } }
    if (!cur || !COUNTRIES.some(function (c) { return c[0] === cur; })) cur = "EG";
    sel.value = cur;
  }
  function calcAgeFrom(ymd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || "")); if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], t = new Date();
    var age = t.getFullYear() - y; if (t.getMonth() + 1 < mo || (t.getMonth() + 1 === mo && t.getDate() < d)) age--;
    return (y < 1900 || age < 0) ? null : age;
  }
  function obAgeWarn() {
    var w = $("ob-age-warn"), b = $("ob-birth"); if (!w || !b) return;
    var a = calcAgeFrom(b.value); w.classList.toggle("hidden", !(a !== null && a < 18));
  }
  function renderOnboardPreview() {
    var prev = $("ob-av-preview");
    if (!prev) return;
    var nm = ($("ob-name") && $("ob-name").value.trim()) || (S && S.me && S.me.name) || "RV";
    if (UI.onboardPhoto) prev.innerHTML = '<img src="' + esc(UI.onboardPhoto) + '" alt="" />';
    else prev.textContent = initials(nm);
  }

  function initCloud() {
    cloud.lastInitError = "";
    if (!global.firebase || !FIREBASE_CONFIG.apiKey) {
      cloud.on = false;
      cloud.lastInitError = "\u0645\u0643\u062a\u0628\u0629 Firebase \u063a\u064a\u0631 \u0645\u062a\u0648\u0641\u0631\u0629";
      return false;
    }
    try {
      var app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
      cloud.db = firebase.database(app);
      cloud.auth = firebase.auth(app);
      cloud.on = true;
      cloud.db.ref(".info/connected").on("value", function (snap) {
        cloud.connected = !!snap.val();
      });
      return true;
    } catch (e) {
      cloud.on = false;
      cloud.lastInitError = e && e.message ? e.message : "\u062e\u0637\u0623 \u0641\u064a \u062a\u0647\u064a\u0626\u0629 Firebase";
      return false;
    }
  }

  var _sidBusy = {};
  async function ensureSequentialSpecialId(userId) {
    if (!userId) return "";
    if (!cloud.on || !cloud.db || UI.isGuest) return S.me.specialId || "";
    if (_sidBusy[userId]) return _sidBusy[userId];
    _sidBusy[userId] = (async function () {
      try {
        var mine = String((await cloud.db.ref("users/" + userId + "/specialId").once("value")).val() || "").trim();
        var seq = /^\d{7,8}$/.test(mine);
        var special = /^\d{3,10}$/.test(mine) && !seq; /* IDs مميزة من الأدمن */
        var dup = false;
        if (seq || special) {
          /* تأكد إن لا يوجد حد آخر بنفس الـ ID */
          var hit = (await cloud.db.ref("publicProfiles").orderByChild("specialId").equalTo(mine).limitToFirst(3).once("value")).val() || {};
          Object.keys(hit).forEach(function (k) { if (k !== userId) dup = true; });
          if (!dup) {
            S.me.specialId = mine;
            await cloud.db.ref("publicProfiles/" + userId + "/specialId").set(mine);
            return mine;
          }
        }
        /* ID جديد: السيرفر هو الذي بيعيّنه (من 15899806 وبيزيد) — بنحاول كذا مرة لكي يظهر لكل مستخدم جديد */
        var assigned = null;
        for (var tries = 0; tries < 4 && !assigned; tries++) {
          var r = await callEconomyApi("ensureId", {});
          if (r && r.ok && /^\d{3,10}$/.test(String(r.id || ""))) assigned = String(r.id);
          else await new Promise(function (ok) { setTimeout(ok, 800 * (tries + 1)); });
        }
        if (assigned) {
          S.me.specialId = assigned;
          try { await cloud.db.ref("publicProfiles/" + userId + "/specialId").set(assigned); } catch (e) { /* السيرفر كتبه انتهى */ }
          return assigned;
        }
      } catch (e) { /* هنحاول آخر في المرة الجاية، بدون كتابة ID احتياطي */ }
      finally { delete _sidBusy[userId]; }
      return S.me.specialId || "";
    })();
    return _sidBusy[userId];
  }

  /* \u0625\u0646\u0634\u0627\u0621 \u063a\u0631\u0641\u0629 \u062a\u0644\u0642\u0627\u0626\u064a\u0629 \u0644\u0643\u0644 \u0645\u0633\u062a\u062e\u062f\u0645 \u062c\u062f\u064a\u062f \u0648\u062a\u0638\u0647\u0631 \u0644\u062c\u0645\u064a\u0639 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u064a\u0646 */
  async function ensureAutoPersonalRoom(userId, userName) {
    if (!userId || UI.isGuest || !cloud.on || !cloud.db) return null;
    try {
      var idxSnap = await cloud.db.ref("userRoomIndex/" + userId).once("value");
      var existingRoomId = idxSnap.val();
      if (existingRoomId) {
        var rmSnap = await cloud.db.ref("rooms/" + existingRoomId).once("value");
        if (rmSnap.exists()) return existingRoomId;
      }

      var myRoomsSnap = await cloud.db.ref("rooms").orderByChild("owner").equalTo(userId).limitToFirst(1).once("value");
      var myRoomsVal = myRoomsSnap.val();
      if (myRoomsVal) {
        var foundId = Object.keys(myRoomsVal)[0];
        if (foundId) {
          await cloud.db.ref("userRoomIndex/" + userId).set(foundId).catch(function () { /* */ });
          return foundId;
        }
      }

      /* لا يوجد إنشاء تلقائي: المستخدم الجديد لازم يعمل "إنشاء غرفة" بنفسه (اسم + صورة) */
      return null;
      /* eslint-disable no-unreachable */
      var roomId = "room_" + userId;
      var reservation = await cloud.db.ref("userRoomIndex/" + userId).transaction(function (curr) {
        return curr == null ? roomId : undefined;
      });
      if (!reservation.committed) return reservation.snapshot.val();

      var cleanName = clean(userName || S.me.name || "\u0639\u0636\u0648 \u062c\u062f\u064a\u062f").trim();
      var roomPayload = {
        name: "\u063a\u0631\u0641\u0629 " + cleanName,
        desc: "\u0623\u0647\u0644\u0627\u064b \u0628\u0643\u0645 \u0641\u064a \u063a\u0631\u0641\u0629 " + cleanName + " \u0627\u0644\u0635\u0648\u062a\u064a\u0629 \ud83c\udf99\ufe0f",
        cat: "chat",
        owner: userId,
        seatCount: 10,
        seats: makeSeats(10),
        micApprovalMode: false,
        priv: false,
        passcode: "",
        locked: false,
        adminOrder: 1000,
        created: serverTs(),
        color: uidToAgoraNum(userId) % COVERS.length,
        icon: uidToAgoraNum(userId) % COVER_ICONS.length,
        roomPhoto: S.me.photo || ""
      };
      await cloud.db.ref("rooms/" + roomId).set(roomPayload);
      await cloud.db.ref("users/" + userId + "/autoRoomCreated").set(true).catch(function () { /* */ });
      var norm = normalizeRoom(roomId, Object.assign({}, roomPayload, { created: now() }));
      S.rooms = dedupeRoomsList([norm].concat(S.rooms || []));
      saveLocal();
      return roomId;
    } catch (e) {
      return null;
    }
  }

  function normalizeRoom(id, r) {
    r = r || {};
    var existing = getRoom(id);
    var n = Number(r.seatCount) || (Array.isArray(r.seats) ? r.seats.length : (existing && existing.seats ? existing.seats.length : 9)) || 9;
    var seats = [];
    for (var i = 0; i < n; i++) {
      var s = (r.seats && r.seats[i]) || {};
      var prevS = (existing && existing.seats && existing.seats[i]) || {};
      seats.push({
        uid: s.uid != null ? s.uid : null,
        locked: s.locked != null ? !!s.locked : !!prevS.locked,
        muted: s.muted != null ? !!s.muted : !!prevS.muted,
        selfMuted: !!s.selfMuted,
        vip: s.vip != null ? !!s.vip : (prevS.vip != null ? !!prevS.vip : i === 0)
      });
    }

    var myId = S && S.me ? S.me.id : null;
    var isCurrentActiveRoom = myId && (UI.roomId === id || UI.floatingRoomId === id);
    if (isCurrentActiveRoom && existing && Array.isArray(existing.seats)) {
      var localMySeatIdx = -1;
      for (var k = 0; k < existing.seats.length; k++) {
        if (existing.seats[k] && existing.seats[k].uid === myId) { localMySeatIdx = k; break; }
      }
      var cloudHasMe = seats.some(function (x) { return x && x.uid === myId; });
      if (localMySeatIdx >= 0 && localMySeatIdx < seats.length && !cloudHasMe) {
        var recentLocalAction = (now() - (UI.pendingSeatActionAt || 0)) < 2500;
        var slotFreeInCloud = !seats[localMySeatIdx].uid && !seats[localMySeatIdx].locked;
        /* لو اتشال من المقعد من حد آخر: لا نرجّعه محلياً (كان هذا سبب استمرار الصوت بعد الإزالة) */
        if (recentLocalAction) {
          seats[localMySeatIdx].uid = myId;
          seats[localMySeatIdx].muted = !!existing.seats[localMySeatIdx].muted;
        }
      }
    }

    var seenSeatUids = {};
    for (var j = 0; j < seats.length; j++) {
      var uOnSeat = seats[j].uid;
      if (uOnSeat) {
        if (seenSeatUids[uOnSeat]) { seats[j].uid = null; seats[j].muted = false; }
        else seenSeatUids[uOnSeat] = true;
      }
    }

    var listenersArr = Array.isArray(r.listeners) ? r.listeners : Object.keys(r.listeners || {}).filter(function (k) { return r.listeners[k]; });
    listenersArr = listenersArr.filter(function (lid) { return !seenSeatUids[lid]; });
    var handArr = Array.isArray(r.handRequests) ? r.handRequests : Object.keys(r.handRequests || {}).filter(function (k) { return r.handRequests[k]; });
    var modsArr = Array.isArray(r.mods) ? r.mods : Object.keys(r.mods || {}).filter(function (k) { return r.mods[k]; });
    var bansArr = Array.isArray(r.bans) ? r.bans : Object.keys(r.bans || {}).filter(function (k) { return r.bans[k]; });

    return {
      id: id, name: r.name || (existing && existing.name) || "\u063a\u0631\u0641\u0629",
      adminOrder: Number(r.adminOrder != null ? r.adminOrder : (existing && existing.adminOrder != null ? existing.adminOrder : 1000)),
      desc: r.desc != null ? r.desc : ((existing && existing.desc) || ""),
      cat: r.cat || "chat", owner: r.owner || "", mods: modsArr, seats: seats,
      listeners: listenersArr, handRequests: handArr,
      micApprovalMode: r.micApprovalMode != null ? !!r.micApprovalMode : !!(existing && existing.micApprovalMode),
      bans: bansArr, kicks: (r.kicks && typeof r.kicks === "object") ? r.kicks : {}, priv: !!r.priv, passcode: r.passcode || (existing && existing.passcode) || "",
      locked: !!r.locked, pinned: r.pinned != null ? r.pinned : ((existing && existing.pinned) || ""),
      created: typeof r.created === "number" ? r.created : ((existing && existing.created) || now()),
      color: r.color != null ? r.color : 0, icon: r.icon != null ? r.icon : 0,
      roomPhoto: r.roomPhoto || (existing && existing.roomPhoto) || "",
      music: r.music || null,
      yt: (r.yt && typeof r.yt === "object") ? r.yt : null, ytPrevSeatCount: Number(r.ytPrevSeatCount) || 0,
      playlist: Array.isArray(r.playlist) ? r.playlist : ((existing && existing.playlist) || DEFAULT_TRACKS.slice()),
      seatHearts: r.seatHearts || {}, giftTotal: Number(r.giftTotal || 0), giftSenders: (r.giftSenders && typeof r.giftSenders === "object") ? r.giftSenders : {},
      msgs: (r.msgs ? (Array.isArray(r.msgs) ? r.msgs : Object.keys(r.msgs).map(function (k) { return r.msgs[k]; })).filter(Boolean) : null) || cloud.roomMsgs[id] || (existing && existing.msgs) || []
    };
  }

  function dedupeRoomsList(roomArr) {
    var seen = {}, out = [];
    (roomArr || []).forEach(function (rm) {
      if (!rm || !rm.id || seen[rm.id]) return;
      seen[rm.id] = true;
      out.push(rm);
    });
    return out;
  }

  function attachDmThreadListener(myId, peerId, customLimit) {
    if (!cloud.on || !cloud.db || !peerId || isBlockedEitherWay(peerId) || UI.isGuest) return;
    var limit = customLimit || UI.dmLimits[peerId] || CONFIG.dmInitialLimit;
    UI.dmLimits[peerId] = limit;
    var tid = dmThreadId(myId, peerId);
    if (UI.activeDmListenerLimits[tid] === limit) return;
    UI.activeDmListenerLimits[tid] = limit;
    var key = "dm_" + tid;
    offDb(key);
    onDb(key, cloud.db.ref("dms/" + tid).limitToLast(limit), "value", function (ms) {
      if (isBlockedEitherWay(peerId)) return;
      var v = ms.val() || {};
      var arr = Object.keys(v).map(function (k) { return Object.assign({ key: k }, v[k]); });
      arr.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
      var prevN = Number((S.unread || {})[peerId]) || 0;
      S.dms[peerId] = arr;
      S.dmRead = S.dmRead || {};
      var theirs = arr.filter(function (m) { return m.from !== myId; });
      if (S.dmRead[peerId] === undefined && (S.unread || {})[peerId] === 0) S.dmRead[peerId] = lastDmKey(peerId);
      var unreadN = theirs.filter(function (m) { return m.key > (S.dmRead[peerId] || ""); }).length;
      if (UI.dmId !== peerId) S.unread[peerId] = unreadN;
      var fresh = unreadN > prevN;
      if (fresh && UI.dmId !== peerId) {
        var last = arr[arr.length - 1];
        if (last && last.from !== myId && !isBlockedEitherWay(last.from)) {
                    var senderU = resolveLiveUser(last.from);
          pushNotification({ type: "dm", actorId: last.from, text: "\u0631\u0633\u0627\u0644\u0629 \u062c\u062f\u064a\u062f\u0629 \u0645\u0646 " + senderU.name });
          if (document.visibilityState === "visible") toast("\ud83d\udcac \u0631\u0633\u0627\u0644\u0629 \u062e\u0627\u0635\u0629 \u062c\u062f\u064a\u062f\u0629 \u0645\u0646 " + senderU.name);
        }
      }
      if (UI.dmId === peerId) markThreadMessagesRead(peerId);
      saveLocal();
      if (UI.page === "messages") renderMessages();
      if (UI.dmId === peerId) renderDM();
      renderTop();
    });
  }

  function extractRelationKeys(obj) {
    if (!obj || typeof obj !== "object") return [];
    return Object.keys(obj).filter(function (k) { return !!obj[k]; });
  }

  /* ⚡ تحميل سريع للغرف من السيرفر لحد ما Firebase يخلص المزامنة الكاملة */
  /* طلب واحد بس للقائمة السريعة، بيبدأ أول ما الحساب يتعرف من غير ما يستنى تحميل البروفايل */
  var roomsLite = null;
  function rvFetchRoomsLite() {
    if (!roomsLite || Date.now() - roomsLite.t > 15000) {
      var p = getIdTokenOrNull().then(function (t) {
        if (!t) return null;
        return fetch(ECONOMY_API_BASE + "/rooms-lite", { headers: { "Authorization": "Bearer " + t }, cache: "no-store" })
          .then(function (res) { return res.ok ? res.json() : null; });
      }).catch(function () { return null; });
      roomsLite = { t: Date.now(), p: p };
    }
    return roomsLite.p;
  }
  async function rvQuickRooms() {
    try {
      var d = await rvFetchRoomsLite();
      if (UI.roomsSynced || !d || !d.ok || !Array.isArray(d.rooms) || !d.rooms.length) return;
      S.rooms = dedupeRoomsList(d.rooms.map(function (r) { return normalizeRoom(r.id, r); }));
      scheduleRenderAll();
    } catch (e) { /* نكمل بالطريقة العادية */ }
  }

  function attachRealtimeListeners(myId) {
    UI.profileSynced = true;
    if (!cloud.on || !cloud.db || cloud.synced || UI.isGuest) return;
    cloud.synced = true;
    UI.loadingRooms = true;
    initializeMyWallet();
    try { rvWarmApi(); } catch (e) { /* */ }
    rvQuickRooms();

    onDb("wallet_balance", cloud.db.ref("economy/wallets/" + myId), "value", function (snap) {
      var w = snap.val() || {};
      var bal = typeof w === "object" ? Number(w.balance != null ? w.balance : (w.coins != null ? w.coins : 0)) : Number(w || 0);
      var sBonus = typeof w === "object" ? Number(w.senderBonusBalance || 0) : 0;
      var rReward = typeof w === "object" ? Number(w.recipientRewardBalance || 0) : 0;
      if (w && (typeof w !== "object" || w.balance != null || w.coins != null) && Number.isFinite(bal)) S.me.coins = Math.max(0, bal);
      S.me.senderBonusBalance = Math.max(0, Number.isFinite(sBonus) ? sBonus : 0);
      S.me.recipientRewardBalance = Math.max(0, Number.isFinite(rReward) ? rReward : 0);
      var dm = typeof w === "object" ? Number(w.diamonds || 0) : 0;
      S.me.diamonds = Math.max(0, Number.isFinite(dm) ? dm : 0);
      if ($("pf-wallet-diamonds")) $("pf-wallet-diamonds").textContent = fmtCoins(S.me.diamonds);
      saveLocal();
      renderTop();
      var totalSpendable = getTotalSpendableCoins();
      if ($("pf-wallet-coins")) $("pf-wallet-coins").textContent = fmtCoins(totalSpendable);
      if ($("pf-lucky-reward-bal")) $("pf-lucky-reward-bal").textContent = fmtCoins(S.me.recipientRewardBalance);
      if ($("room-wallet-balance")) $("room-wallet-balance").textContent = fmtCoins(totalSpendable);
      if (UI.page === "profile") renderProfile();
    });

    var topupLoaded = false;
    onDb("topups", cloud.db.ref("userTopups/" + myId), "value", function (snap) {
      var v = snap.val() || {};
      if (topupLoaded) Object.keys(v).forEach(function (id) {
        var was = S.topups && S.topups[id], now2 = v[id] || {};
        if (was && was.status === "pending" && now2.status === "approved") toast("✅ تم شحن " + fmtCoins(now2.coins) + " عملة في محفظتك");
        if (was && was.status === "pending" && now2.status === "rejected") toast("❌ تم رفض طلب الشحن — راجع الإدارة");
      });
      S.topups = v; topupLoaded = true;
    });
    onDb("frames", cloud.db.ref("profileFrames/catalog"), "value", function (snap) {
      S.frameCatalog = snap.val() || {};
      if (UI.page === "profile") renderFrameStore();
    });

    onDb("app", cloud.db.ref("app_settings"), "value", function (snap) {
      var st = snap.val() || {};
      S.appSettings = Object.assign({ luckyGiftsEnabled: false, allowCreateRoom: true, giftsEnabled: true }, st);
      try { sysMaybeWelcome(); } catch (e) { /* */ }
      var mBanner = $("maintenance-banner");
      if (mBanner) {
        if (st.maintenanceMode) {
          mBanner.textContent = st.maintenanceMessage || "\u0627\u0644\u062a\u0637\u0628\u064a\u0642 \u0642\u064a\u062f \u0627\u0644\u0635\u064a\u0627\u0646\u0629 \u062d\u0627\u0644\u064a\u0627\u064b";
          mBanner.classList.remove("hidden");
        } else {
          mBanner.classList.add("hidden");
        }
      }
      saveLocal();
      if (UI.page === "profile") { try { renderEntranceStore(); renderEntranceBag(); } catch (e) { /* */ } }
    });

    startAdminConfigListeners();

    onDb("app", cloud.db.ref("luckyGifts/catalog"), "value", function (snap) {
      var val = snap.val();
      if (val && typeof val === "object") {
        var arr = Object.keys(val).map(function (k) { return Object.assign({ id: k }, val[k]); })
          .filter(function (x) { return x && x.active !== false; })
          .sort(function (a, b) { return Number(a.sortOrder || 99) - Number(b.sortOrder || 99); });
        if (arr.length) {
          S.luckyCatalog = arr;
          saveLocal();
        }
      }
    });

    try {
      var pubRef = cloud.db.ref("publicProfiles/" + myId);
      pubRef.child("online").onDisconnect().set(false);
      pubRef.update({ online: true }).catch(function () { /* */ });
      /* مانكتبش ID قديم من الكاش فوق ID مميز غيّره الأدمن: بنكتبه بس لو فاضي */
      pubRef.child("specialId").once("value").then(function (sv) { if (!sv.val() && S.me.specialId) pubRef.child("specialId").set(S.me.specialId); }).catch(function () { /* */ });
      var uRef = cloud.db.ref("users/" + myId);
      uRef.child("online").onDisconnect().set(false);
      uRef.update({ online: true }).catch(function () { /* */ });
    } catch (e) { /* */ }

    var giftsHandler = function (giftSnap) { applyRawGifts(giftSnap.val() || {}); };
    try {
      cloud.db.ref("gifts").on("value", giftsHandler, function () { pullGiftsFromServer(); });
      (listenersMap["app"] = listenersMap["app"] || []).push({ ref: cloud.db.ref("gifts"), ev: "value", fn: giftsHandler });
    } catch (e) { pullGiftsFromServer(); }
    setTimeout(function () { if (S && !(S.customGifts && S.customGifts.length)) pullGiftsFromServer(); }, 3500);
    try { attachGiftBanner(); } catch (e) { /* */ }

    /* ⚡ تجميع الرسم: بدل رسم الصفحة/الغرفة مع كل تحديث صغير (كان بيحصل ~10 مرات عند الفتح)، بنرسم مرة واحدة كل نص ثانية */
    function rvDebounce(fn, ms) { var t = 0; return function () { if (t) return; t = setTimeout(function () { t = 0; try { fn(); } catch (e) { /* */ } }, ms); }; }
    var dRenderProfile = rvDebounce(function () { if (UI.page === "profile") renderProfile(); }, 600);
    var dRenderRoom = rvDebounce(function () { if (UI && UI.roomId) renderRoom(); }, 500);
    var dRoomIdx = rvDebounce(function () { socialRefresh(); if (UI.page === "messages") renderMessages(); else if (UI.page === "search") renderFriends(); }, 1500);
    onDb("app", cloud.db.ref("bdBadges"), "value", function (bs) { cloud.bdBadges = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("agentBadges"), "value", function (bs) { cloud.agentBadges = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("gmBadges"), "value", function (bs) { cloud.gmBadges = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("roleBadges"), "value", function (bs) { cloud.roleBadges = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("app_settings/badgeTypes"), "value", function (bs) { cloud.badgeTypes = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("userBadges"), "value", function (bs) { cloud.userBadges = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("app_settings/seatSkins"), "value", function (bs) { cloud.seatSkinsCfg = bs.val() || {}; dRenderRoom(); });
    onDb("app", cloud.db.ref("cbLive"), "value", function (bs) { cloud.cbPairsMap = bs.val() || {}; dRenderRoom(); }); /* القلب على المايك بيظهر بس بعد هدية CB (cbLive) */
    onDb("app", cloud.db.ref("userBadgeHide"), "value", function (bs) { cloud.badgeHideMap = bs.val() || {}; dRenderProfile(); });
    onDb("app", cloud.db.ref("userRoomIndex"), "value", function (bs) { cloud.roomIdxMap = bs.val() || {}; dRoomIdx(); });
    /* كل هدية بتغير xp/charm، فبنجمّع تحديثات البروفايلات بدل معالجة القائمة كلها مع كل كتابة */
    /* ⚡ البروفايلات: تحديث تدريجي (child) بدل إعادة معالجة كل المستخدمين مع كل تغيير، ولا يوجد إعادة رسم لو اتغيّرت حالة الاتصال بس */
    var profTimer = null, profLast = 0, profDirty = false, profInit = false;
    var PRES_KEYS = { online: 1, lastSeen: 1, lastActive: 1, lastSeenAt: 1 };
    cloud.usersMap = {};
    function profDiff(a, b) {
      var k;
      for (k in b) { if (PRES_KEYS[k]) continue; var x = a[k], y = b[k]; if (x === y) continue; if (x && y && typeof x === "object" && typeof y === "object") { try { if (JSON.stringify(x) === JSON.stringify(y)) continue; } catch (e) { /* */ } } return true; }
      for (k in a) { if (!PRES_KEYS[k] && !(k in b)) return true; }
      return false;
    }
    function applyProfiles() {
      profTimer = null; profLast = Date.now();
      if (!profDirty || !(cloud.on && S && S.me)) return;
      profDirty = false;
      var val = cloud.usersMap;
      S.users = Object.keys(val).filter(function (k) { return k !== S.me.id; }).map(function (k) {
        return Object.assign({ id: k }, val[k]);
      });
      saveLocal();
      if (UI.roomId) { renderTop(); rvRepaintRoom(); } /* الصفحة الذي ورا الغرفة هتترسم عند الخروج */
      else scheduleRenderAll();
    }
    function profChanged(snap, removed) {
      var k = snap.key, v = removed ? null : (snap.val() || {}), prev = cloud.usersMap[k];
      if (removed) { delete cloud.usersMap[k]; profDirty = true; }
      else { cloud.usersMap[k] = v; if (!prev || profDiff(prev, v)) profDirty = true; }
      if (!profDirty || profTimer) return;
      var wait = profInit ? 2500 - (Date.now() - profLast) : 400; /* أول تحميل: بسرعة، بعدها كل 2.5 ثانية بحد أقصى */
      profTimer = setTimeout(applyProfiles, Math.max(0, wait));
    }
    var profStarted = false;
    function startProfiles() {
      if (profStarted || !cloud.synced) return; profStarted = true;
      var map = cloud.usersMap, since = "", fails = 0;
      function live() {
      var profRef = cloud.db.ref("publicProfiles");
    onDb("app", profRef, "child_added", function (sn) { profChanged(sn, false); });
    onDb("app", profRef, "child_changed", function (sn) { profChanged(sn, false); });
    onDb("app", profRef, "child_removed", function (sn) { profChanged(sn, true); });
    profRef.once("value").then(function () { profInit = true; profDirty = true; if (profTimer) { clearTimeout(profTimer); profTimer = null; } applyProfiles(); }, function () { profInit = true; });
      }
      function pull() {
        if (!cloud.synced || cloud.usersMap !== map) return; /* خرج من الحساب */
        if (document.hidden && since) { setTimeout(pull, 30000); return; }
        var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 60000); /* النت البطيء ياخد وقته */
        firebase.auth().currentUser.getIdToken().then(function (tok) {
          return fetch(ECONOMY_API_BASE + "/profiles-lite?since=" + since, { headers: { Authorization: "Bearer " + tok }, signal: ctl.signal });
        }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
          clearTimeout(t);
          if (cloud.usersMap !== map) return;
          Object.keys(j.list).forEach(function (k) { profChanged({ key: k, val: function () { return j.list[k]; } }, !j.list[k]); });
          since = j.next;
          if (!profInit) { profInit = true; if (profTimer) { clearTimeout(profTimer); profTimer = null; } applyProfiles(); }
          setTimeout(pull, 30000);
        }).catch(function () {
          clearTimeout(t);
          if (since) setTimeout(pull, 30000);
          else if (++fails < 3) setTimeout(pull, 2000); /* نعيد المحاولة قبل التحميل التقيل */
          else live(); /* السيرفر غير متاح: الطريقة القديمة */
        });
      }
      pull();
    }
    setTimeout(startProfiles, 1500);

    var myUserBase = cloud.db.ref("users/" + myId);

    onDb("app", myUserBase, "value", function (us) {
      var priv = us.val() || {};
      if (typeof priv.vip === "number") S.me.vip = priv.vip;
      if (typeof priv.vipExpiresAt === "number") S.me.vipExpiresAt = priv.vipExpiresAt;
      if (Number(priv.levelAdj) > 0 && Number(priv.levelAdj) !== Number(S.me.levelAdj || 0)) {
        /* الإدارة عدّلت/صفّرت المستوى: نقبل قيمة السيرفر حتى لو أقل من المحفوظ على الجهاز */
        S.me.levelAdj = Number(priv.levelAdj); S.me.xp = Number(priv.xp) || 0; S.me.charm = Number(priv.charm) || 0;
        S.me.level = computeLevelFromXp(S.me.xp); S.me.charmLevel = getCharmLevel(S.me.charm);
      } else {
        if (typeof priv.charm === "number") S.me.charm = Math.max(Number(S.me.charm || 0), priv.charm);
        if (typeof priv.xp === "number") S.me.xp = Math.max(Number(S.me.xp || 0), priv.xp);
      }
      if (typeof priv.isAdmin === "boolean") S.me.isAdmin = priv.isAdmin;
      S.me.isAgent = priv.isAgent === true;
      S.me.hostRole = typeof priv.hostRole === "string" ? priv.hostRole : "";
      S.me.isSuperAdmin = priv.isSuperAdmin === true;
      S.me.isGM = priv.isGM === true;
      if (typeof priv.verified === "boolean") S.me.verified = priv.verified;
      if (typeof priv.specialId === "string" && /^\d{3,10}$/.test(priv.specialId.trim())) {
        S.me.specialId = priv.specialId.trim();
      }
      if (priv.receivedGifts && typeof priv.receivedGifts === "object") S.me.receivedGifts = Object.assign({}, priv.receivedGifts);
      if (priv.receivedGiftLog && typeof priv.receivedGiftLog === "object") S.me.receivedGiftLog = Object.assign({}, priv.receivedGiftLog);
      saveLocal();
      scheduleRenderAll();
    });

    onDb("my_badge_own", cloud.db.ref("userBadgeOwn/" + myId), "value", function (bs) { S.me.badgeOwn = bs.val() || {}; try { if (UI.page === "profile") { renderBadgeBag(); renderBadgeStore(); } } catch (e) { /* */ } });
    onDb("my_profile_frames", myUserBase.child("profileFrames"), "value", function (snap) {
      S.me.profileFrames = snap.val() || {};
      saveLocal();
      if (UI.page === "profile") renderProfile();
    });
    onDb("my_active_profile_frame", myUserBase.child("activeProfileFrame"), "value", function (snap) {
      S.me.activeProfileFrame = snap.val() || null;
      cloud.usersMap[myId] = Object.assign({}, cloud.usersMap[myId] || {}, { activeProfileFrame: S.me.activeProfileFrame });
      saveLocal(); scheduleRenderAll();
    });
    onDb("my_entrances", myUserBase.child("entrances"), "value", function (snap) {
      S.me.entrances = snap.val() || {};
      saveLocal();
      if (UI.page === "profile") renderProfile();
    });
    onDb("my_active_entrance", myUserBase.child("activeEntrance"), "value", function (snap) {
      S.me.activeEntrance = snap.val() || null;
      cloud.usersMap[myId] = Object.assign({}, cloud.usersMap[myId] || {}, { activeEntrance: S.me.activeEntrance });
      saveLocal();
      if (UI.page === "profile") renderProfile();
    });

    onDb("rel_followers", myUserBase.child("followers"), "value", function (snap) {
      var data = snap.val() || {};
      var prevFollowers = S.followersList || [];
      var newFollowers = extractRelationKeys(data);
      newFollowers.forEach(function (fId) {
        if (prevFollowers.indexOf(fId) < 0 && !isBlockedEitherWay(fId)) {
          pushNotification({ type: "follow", actorId: fId, text: "\u0628\u062f\u0623 " + resolveLiveUser(fId).name + " \u0628\u0645\u062a\u0627\u0628\u0639\u062a\u0643 \u2728" });
        }
      });
      S.relMeta.followers = data; S.followersList = newFollowers;
      updateProfileRelationshipCounts(); saveLocal(); scheduleRenderAll();
    });

    onDb("rel_following", myUserBase.child("following"), "value", function (snap) {
      var data = snap.val() || {};
      S.relMeta.following = data; S.follows = extractRelationKeys(data);
      updateProfileRelationshipCounts(); saveLocal(); scheduleRenderAll();
    });

    onDb("rel_friends", myUserBase.child("friends"), "value", function (snap) {
      var data = snap.val() || {};
      S.relMeta.friends = data; S.friends = extractRelationKeys(data);
      S.friends.forEach(function (fid) {
        if (!isBlockedEitherWay(fid)) {
          if (!S.dms[fid]) S.dms[fid] = [];
          attachDmThreadListener(myId, fid);
        }
      });
      if (UI.dmId && !canDm(UI.dmId)) closeDM();
      updateProfileRelationshipCounts(); rvNeedProfiles(S.friends || []); saveLocal(); scheduleRenderAll();
    });

    onDb("rel_req_in", myUserBase.child("friendRequestsReceived"), "value", function (snap) {
      var data = snap.val() || {};
      var prevReqs = S.requests || [];
      var newReqs = extractRelationKeys(data);
      newReqs.forEach(function (reqId) {
        if (prevReqs.indexOf(reqId) < 0 && !isBlockedEitherWay(reqId)) {
          pushNotification({ type: "friend_req", actorId: reqId, text: "\u0637\u0644\u0628 \u0635\u062f\u0627\u0642\u0629 \u062c\u062f\u064a\u062f \u0645\u0646 " + resolveLiveUser(reqId).name });
        }
      });
      S.relMeta.received = data; S.requests = newReqs;
      updateProfileRelationshipCounts(); saveLocal(); scheduleRenderAll();
    });

    onDb("rel_req_out", myUserBase.child("friendRequestsSent"), "value", function (snap) {
      var data = snap.val() || {};
      S.relMeta.sent = data; S.sentReq = extractRelationKeys(data);
      updateProfileRelationshipCounts(); saveLocal(); scheduleRenderAll();
    });

    onDb("rel_blocked", myUserBase.child("blockedUsers"), "value", function (snap) {
      var data = snap.val() || {};
      S.relMeta.blocked = data; S.blocked = extractRelationKeys(data);
      if (UI.dmId && isBlockedEitherWay(UI.dmId)) closeDM();
      updateProfileRelationshipCounts(); saveLocal(); scheduleRenderAll();
    });

    onDb("rel_blocked_by", myUserBase.child("blockedBy"), "value", function (snap) {
      var data = snap.val() || {};
      S.blockedBy = extractRelationKeys(data);
      if (UI.dmId && isBlockedEitherWay(UI.dmId)) closeDM();
      updateProfileRelationshipCounts(); saveLocal(); scheduleRenderAll();
    });

    /* تجميع تحديثات الغرف: رسم واحد كل 300ms بدل رسم مع كل كتابة (سبب التهنيج مع الكومبو) */
    var roomsRaw = {}, roomsNorm = {}, roomsDirty = {}, roomsInit = false, roomsTimer = null, roomsLast = 0, pagesLast = 0;
    function applyRooms() {
      UI.loadingRooms = false; UI.roomsSynced = true;
      /* تحديث تدريجي: بنعيد معالجة الغرف الذي اتغيرت بس بدل كل الغرف مع كل دخول/خروج (هذا كان سبب التهنيج) */
      Object.keys(roomsDirty).forEach(function (rid) {
        var raw = roomsRaw[rid];
        if (raw && typeof raw === "object") roomsNorm[rid] = normalizeRoom(rid, raw); else delete roomsNorm[rid];
      });
      roomsDirty = {};
      var list = Object.keys(roomsNorm).sort().map(function (rid) { return roomsNorm[rid]; });
      S.rooms = dedupeRoomsList(list);
      saveRoomsCache(S.rooms);
      syncGiftRankListeners(S.rooms);
      if (UI.roomId) {
        var cur = getRoom(UI.roomId);
        var kk = cur && cur.kicks ? Number(cur.kicks[S.me.id]) || 0 : 0, kicked = false;
        if (cur) {
          if (UI.kickSeenRoom !== cur.id) { UI.kickSeenRoom = cur.id; UI.kickSeen = kk; }   /* أول لقطة بعد الدخول = الأساس، أي قيمة جديدة بعدها = طرد */
          else if (kk && kk !== UI.kickSeen) kicked = true;
        }
        if (kicked) toast("تم طردك من الغرفة");
        /* لو الغرفة اختفت من لقطة واحدة (شبكة/تحديث ضخم) ما نطلعش اليوزر — لازم تغيب 3 لقطات ورا بعض (+ مرور 6 ثواني) */
        if (cur) UI.roomMiss = 0;
        var gone = false;
        if (!cur && !kicked) {
          UI.roomMiss = (UI.roomMiss || 0) + 1; UI.roomMissAt = UI.roomMissAt || Date.now();
          gone = UI.roomMiss >= 3 && Date.now() - UI.roomMissAt > 6000;
          if (!gone) return;
        } else { UI.roomMissAt = 0; }
        if (gone || kicked || (cur && ((Array.isArray(cur.bans) && cur.bans.indexOf(S.me.id) >= 0) || isBlockedEitherWay(cur.owner)))) {
          UI.roomMiss = 0; UI.roomMissAt = 0;
          leaveRoom(true);
        } else {
          syncMicHardwareState();
          reconcileRemoteAudio();
          syncRoomMusicPlayer(cur);
          renderRoom();
        }
      } else if (UI.floatingRoomId) {
        var fRoom = getRoom(UI.floatingRoomId);
        if (!fRoom) { UI.floatingRoomId = null; renderFloatingOrb(); }
        else { syncMicHardwareState(); reconcileRemoteAudio(); syncRoomMusicPlayer(fRoom); }
      }
      renderFloatingOrb();
      /* الصفحة الذي ورا الغرفة ليس ظاهرة، فمش محتاجة تترسم مع كل هدية */
      if (UI.roomId && Date.now() - pagesLast < 5000) return;
      pagesLast = Date.now();
      if (UI.page === "home") renderHome();
      else if (UI.page === "rooms") renderRooms();
      else if (UI.page === "messages") renderMessages();
    }
    function scheduleRooms() {
      if (!roomsInit || roomsTimer) return;
      var wait = (CB && CB.job ? 800 : 400) - (Date.now() - roomsLast); /* أثناء الكومبو: رسم الغرف كل 0.8ث */
      var run = function () { roomsTimer = null; roomsLast = Date.now(); if (cloud.on && S && S.me) applyRooms(); };
      if (wait <= 0) run(); else roomsTimer = setTimeout(run, wait);
    }
    var roomsRef = cloud.db.ref("rooms");
    function roomChanged(snap) { roomsRaw[snap.key] = snap.val(); roomsDirty[snap.key] = true; scheduleRooms(); }
    onDb("app", roomsRef, "child_added", roomChanged);
    onDb("app", roomsRef, "child_changed", roomChanged);
    onDb("app", roomsRef, "child_removed", function (snap) { delete roomsRaw[snap.key]; roomsDirty[snap.key] = true; scheduleRooms(); });
    /* أول تحميل: نستنى كل الغرف توصل ونرسمهم مرة واحدة (نفس الاتصال، لا يوجد تحميل آخر) */
    roomsRef.once("value").then(function () { roomsInit = true; scheduleRooms(); startProfiles(); }, function () { roomsInit = true; scheduleRooms(); startProfiles(); });

    onDb("app", cloud.db.ref("userDms/" + myId), "value", function (ds) {
      var threads = ds.val() || {};
      Object.keys(threads).forEach(function (peerId) {
        if (!threads[peerId]) return;
        if (!isBlockedEitherWay(peerId) && isFriendWith(peerId)) {
          if (!S.dms[peerId]) S.dms[peerId] = [];
          attachDmThreadListener(myId, peerId);
        } else if (!isBlockedEitherWay(peerId)) {
          /* ليس صديق: نعرض المحادثة لو أنا VIP7+ أو الطرف التاني VIP7+ */
          cloud.db.ref("publicProfiles/" + peerId).once("value").then(function (sn) {
            var p = sn.val();
            if (!p || isBlockedEitherWay(peerId) || !(isDmVip(S.me) || isDmVip(p))) return;
            cloud.usersMap = cloud.usersMap || {};
            cloud.usersMap[peerId] = p;
            if (!S.dms[peerId]) S.dms[peerId] = [];
            attachDmThreadListener(myId, peerId);
          }).catch(function () { /* */ });
        }
      });
    });

    try { sysAttach(myId); } catch (e) { /* */ }

    onDb("app", cloud.db.ref("banners"), "value", function (bs) {
      var bv = bs.val();
      if (Array.isArray(bv)) S.banners = bv.filter(Boolean);
      else if (bv && typeof bv === "object") S.banners = Object.keys(bv).map(function (k) { return bv[k]; }).filter(Boolean);
      saveLocal();
      renderHomeBanners();
    });
  }

  var profilePrefetch = null;
  function rvPrefetchProfile(uid) {
    if (!cloud.on || !cloud.db) return null;
    if (!profilePrefetch || profilePrefetch.uid !== uid || Date.now() - profilePrefetch.t > 15000) {
      var p = Promise.all([cloud.db.ref("users/" + uid).once("value"), cloud.db.ref("publicProfiles/" + uid).once("value")]);
      p.catch(function () { profilePrefetch = null; });
      profilePrefetch = { uid: uid, t: Date.now(), p: p };
    }
    return profilePrefetch.p;
  }
  async function syncUserCloudProfile(targetId) {
    var myId = targetId;
    if (!myId) return;
    S.me.id = myId; S.me.num = uidToAgoraNum(myId);
    if (cloud.on && !UI.isGuest) seedRoomsFromCache();
    if (!cloud.on || !cloud.db || UI.isGuest) {
      await ensureSequentialSpecialId(myId);
      return;
    }
    try {
      var results = await rvPrefetchProfile(myId);
      profilePrefetch = null;
      var priv = results[0].val() || {}, pub = results[1].val() || {};
      S.me = Object.assign({}, S.me, pub, priv, {
        id: myId, num: uidToAgoraNum(myId),
        name: (pub.name || priv.name || S.me.name || ""),
        email: (priv.email || S.me.email || ""),
        photo: (pub.photo || priv.photo || S.me.photo || ""),
        coverPhoto: (pub.coverPhoto || priv.coverPhoto || S.me.coverPhoto || ""),
        bio: (pub.bio || priv.bio || S.me.bio || ""),
        receivedGifts: Object.assign({}, priv.receivedGifts || pub.receivedGifts || {})
      });
      /* 🐱 الحساب الجديد يأخذ الصورة الافتراضية، ويمكن تغييرها من تعديل الملف الشخصي */
      if (!pub.name && !priv.name && !pub.photo && !priv.photo) S.me.photo = "https://klwdkwd26-bot.github.io/server-server.js/login-cover.webp";
      if (S.me.name && String(S.me.name).trim()) setOnboardDoneForUser(myId, false, true);
    } catch (e) { /* */ }
    /* سرعة الفتح: نشغّل مستمعي الغرف فوراً، وتخصيص الـ ID يتم في الخلفية */
    attachRealtimeListeners(myId);
    ensureSequentialSpecialId(myId).then(function () { try { saveLocal(); scheduleRenderAll(); } catch (e) { /* */ } }).catch(function () { /* */ });
  }


  /* ===== 🚫 نظام الحظر (حساب Google + إيميل + جهاز) ===== */
  var RVBAN = { ref: null, shown: false };
  function rvEmailKey(e) { return String(e || "").toLowerCase().trim().replace(/[.#$\[\]\/]/g, ","); }
  async function rvDeviceId() {
    try {
      var D = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Device;
      if (D && D.getId) {
        var r = await D.getId();
        var id = r && (r.identifier || r.uuid);
        if (id) return "a_" + String(id).replace(/[.#$\[\]\/]/g, "_");
      }
    } catch (e) { /* */ }
    try {
      var k = localStorage.getItem("rv_dev");
      if (!k) { k = "w_" + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("rv_dev", k); }
      return k;
    } catch (e) { return ""; }
  }
  function rvShowBan(rec) {
    var old = document.getElementById("rv-ban-screen"); if (old) old.remove();
    var reason = (rec && (rec.reason || rec.reasonType)) || "مخالفة شروط الاستخدام";
    if (rec && rec.until > 0) reason += "\n(ينتهي الحظر: " + new Date(rec.until).toLocaleString("ar-EG") + ")";
    var o = document.createElement("div");
    o.id = "rv-ban-screen";
    o.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#0d0d1a;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;direction:rtl;font-family:RVFancy,sans-serif;text-align:center";
    var box = document.createElement("div");
    box.style.cssText = "max-width:340px;width:100%";
    var h = document.createElement("div"); h.style.cssText = "font-size:56px;margin-bottom:8px"; h.textContent = "🚫";
    var t = document.createElement("h2"); t.style.cssText = "margin:0 0 12px"; t.textContent = "تم حظر حسابك";
    var p = document.createElement("p"); p.style.cssText = "margin:0 0 6px;color:#bbb"; p.textContent = "سبب الحظر:";
    var r = document.createElement("div"); r.style.cssText = "background:#1b1b2f;border-radius:12px;padding:14px;line-height:1.7;margin-bottom:18px;white-space:pre-line"; r.textContent = reason;
    var b = document.createElement("button"); b.textContent = "حسناً";
    b.style.cssText = "width:100%;padding:12px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font-size:16px";
    b.onclick = function () { o.remove(); };
    box.appendChild(h); box.appendChild(t); box.appendChild(p); box.appendChild(r); box.appendChild(b);
    o.appendChild(box); document.body.appendChild(o);
  }
  /* يرجّع true لو المستخدم محظور (وبيسجّله خروج ويعرض السبب) */
  function rvSafeGet(ref) { return ref.once("value").catch(function () { return null; }); }
  function rvActive(v) { return !(v && v.until > 0 && v.until <= Date.now()); }
  /* الحساب المحظور بيربط جهازه تلقائي: أي حساب آخر على نفس الجهاز يتحظر */
  function rvBindDevice(uid, dev, rec) {
    try {
      if (!dev || !cloud.db) return Promise.resolve();
      return cloud.db.ref("bannedDevices/" + dev).set({ uid: uid, reasonType: rec.reasonType || "", reason: rec.reason || "", at: rec.at || Date.now(), until: rec.until || 0 }).catch(function () { /* */ });
    } catch (e) { return Promise.resolve(); }
  }
  /* التليفون مربوط بحساب واحد: يرجّع true لو هذا حساب آخر */
  async function rvDeviceLocked(gUser, dev) {
    var j = null, ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 8000);
    try {
      if (!dev || dev.indexOf("a_") !== 0) return false;
      var tok = await gUser.getIdToken();
      var r = await fetch(ECONOMY_API_BASE + "/device-lock", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ dev: dev }), signal: ctl.signal });
      j = await r.json();
    } catch (e) { return false; /* السيرفر غير متاح: ما نقفلش على الناس */ }
    finally { clearTimeout(t); }
    if (!j || !j.locked) return false;
    try { cleanupAllListeners(); } catch (e) { /* */ }
    try { await cloud.auth.signOut(); } catch (e) { /* */ }
    try { var FA = window.Capacitor.Plugins.FirebaseAuthentication; if (FA) await FA.signOut(); } catch (e) { /* */ }
    UI.googleUser = null; UI.authReady = false;
    try { showAuthGate(true, "login"); } catch (e) { /* */ }
    alert("الجهاز هذا مربوط بحساب آخر" + (j.email ? " (" + j.email + ")" : "") + ".\nادخل بنفس الحساب.");
    return true;
  }
  async function rvBanCheck(gUser) {
    try {
      if (!cloud.on || !cloud.db || !gUser || !gUser.uid) return false;
      var uid = gUser.uid, dev = await rvDeviceId(), em = gUser.email ? rvEmailKey(gUser.email) : "";
      var res = await Promise.all([
        rvSafeGet(cloud.db.ref("bans/" + uid)),
        em ? rvSafeGet(cloud.db.ref("bannedEmails/" + em)) : Promise.resolve(null),
        dev ? rvSafeGet(cloud.db.ref("bannedDevices/" + dev)) : Promise.resolve(null)
      ]);
      var rec = null, byUid = false;
      for (var i = 0; i < res.length; i++) {
        if (res[i] && res[i].exists()) {
          var cand = res[i].val() || {};
          if (!rvActive(cand)) continue; /* الحظر انتهى */
          rec = cand; byUid = (i === 0); break;
        }
      }
      if (rec) {
        if (RVBAN.ref) { try { RVBAN.ref.off(); } catch (e) { /* */ } RVBAN.ref = null; }
        if (byUid) await rvBindDevice(uid, dev, rec); /* اربط الجهاز بالحظر */
        rvShowBan(rec);
        try { cleanupAllListeners(); } catch (e) { /* */ }
        try { await cloud.auth.signOut(); } catch (e) { /* */ }
        UI.googleUser = null; UI.authReady = false;
        try { showAuthGate(true, "login"); } catch (e) { /* */ }
        return true;
      }
      if (await rvDeviceLocked(gUser, dev)) return true;
      /* ليس محظور: سجّل الجهاز والإيميل لكي الأدمن يقدر يحظرهم، وراقب الحظر لحظيًا */
      if (dev) {
        cloud.db.ref("users/" + uid + "/deviceId").set(dev).catch(function () { /* */ });
        cloud.db.ref("userDevices/" + uid + "/" + dev).set(Date.now()).catch(function () { /* */ });
        cloud.db.ref("deviceUsers/" + dev + "/" + uid).set(Date.now()).catch(function () { /* */ });
      }
      if (gUser.email) cloud.db.ref("users/" + uid + "/email").set(String(gUser.email).toLowerCase()).catch(function () { /* */ });
      setTimeout(function () { try { rvInitPush(); } catch (e) { /* */ } }, 5000);
      if (RVBAN.ref) { try { RVBAN.ref.off(); } catch (e) { /* */ } }
      RVBAN.ref = cloud.db.ref("bans/" + uid);
      RVBAN.ref.on("value", function (snap) {
        if (!snap.exists()) return;
        var v = snap.val() || {};
        if (!rvActive(v)) return;
        try { RVBAN.ref.off(); } catch (e) { /* */ } RVBAN.ref = null;
        rvBindDevice(uid, dev, v);
        rvShowBan(v);
        Promise.resolve().then(function () { return signOutApp(); }).catch(function () { /* */ });
      }, function () { /* */ });
      return false;
    } catch (e) { return false; }
  }

  async function handleAuthenticatedUser(gUser) {
    try {
      await handleAuthenticatedUserInner(gUser);
    } catch (err) {
      if (global.console) console.error("auth flow error:", err);
      try { UI.authReady = true; showAuthGate(false); scheduleRenderAll(); } catch (e2) { /* */ }
    } finally {
      hideSplash();
    }
  }

  async function handleAuthenticatedUserInner(gUser) {
    if (!gUser || !gUser.uid) return;
    rvPrefetchProfile(gUser.uid);
    rvPrefetchRoom(UI.pendingRoom);
    rvFetchRoomsLite();
    if (await rvBanCheck(gUser)) { rvForgetLast(); UI.pendingRoom = ""; return; }
    setAuthError(""); setGuestSession(false); UI.googleUser = gUser;
    var uidVal = gUser.uid;
    loadUserLocalCache(uidVal, false);
    S.me.id = uidVal; S.me.num = uidToAgoraNum(uidVal);
    if (gUser.email) S.me.email = gUser.email;
    if (gUser.displayName && !S.me.name) S.me.name = clean(gUser.displayName);
    if (gUser.photoURL && !S.me.photo) S.me.photo = gUser.photoURL;

    rvQuickRooms(); /* من غير await: الغرف تظهر والبروفايل بعد بيتحمّل */
    await syncUserCloudProfile(uidVal);
    if (gUser.isAnonymous && (!S.me.name || !String(S.me.name).trim())) {
      UI.authReady = false;
      showAuthGate(true, "onboard");
      return;
    }
    if (!S.me.name || !String(S.me.name).trim()) {
      S.me.name = clean(gUser.displayName || (gUser.email ? gUser.email.split("@")[0] : "\u0645\u0633\u062a\u062e\u062f\u0645"));
    }
    setOnboardDoneForUser(uidVal, false, true);
    UI.authReady = true;
    showAuthGate(false);
    save();
    /* \u0625\u0646\u0634\u0627\u0621 \u063a\u0631\u0641\u0629 \u062a\u0644\u0642\u0627\u0626\u064a\u0629 \u0644\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u062c\u062f\u064a\u062f \u0648\u062a\u0638\u0647\u0631 \u0644\u062c\u0645\u064a\u0639 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u064a\u0646 */
    ensureAutoPersonalRoom(uidVal, S.me.name);
    scheduleRenderAll();
    hideSplash();
    try { localStorage.setItem(LAST_UID_KEY, uidVal); } catch (e) { /* */ }
    if (global.rvAd) global.rvAd.afterLogin();
    rvFlushPendingRoom();
    ckAutoOpen();
  }

  async function signInWithGoogleApp() {
    setAuthError("");
    if (UI.authSigningIn) return;
    if (!cloud.on || !cloud.auth) initCloud();
    if (!cloud.on || !cloud.auth) {
      setAuthError("\u062a\u0639\u0630\u0631 \u062a\u0647\u064a\u0626\u0629 Firebase \u0641\u064a \u0627\u0644\u0635\u0641\u062d\u0629: " + (cloud.lastInitError || "\u062a\u062d\u0642\u0642 \u0645\u0646 \u062a\u062d\u0645\u064a\u0644 \u0633\u0643\u0631\u0628\u062a\u0627\u062a Firebase"));
      return;
    }

    UI.authSigningIn = true;
    var btn = $("google-login-btn");
    if (btn) { btn.disabled = true; btn.style.opacity = ".55"; }
    try {
      var provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      var res;
      var isNativeApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
      if (isNativeApp) {
        var FA = window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
        if (!FA) throw { code: "native/no-plugin", message: "FirebaseAuthentication plugin missing" };
        /* نمسح اختيار جوجل المحفوظ لكي قايمة الإيميلات تظهر كل مرة */
        try { await FA.signOut(); } catch (soErr) { /* */ }
        var nres = await FA.signInWithGoogle({ skipNativeAuth: true, useCredentialManager: false });
        var idToken = nres && nres.credential && nres.credential.idToken;
        if (!idToken) throw { code: "native/no-token", message: "no idToken" };
        res = await cloud.auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(idToken));
      } else {
        res = await cloud.auth.signInWithPopup(provider);
      }
      if (res && res.user && UI.pendingFbCred) {
        try { await res.user.linkWithCredential(UI.pendingFbCred); } catch (linkErr) { console.warn("facebook link failed", linkErr); }
        UI.pendingFbCred = null;
      }
      if (res && res.user) await handleAuthenticatedUser(res.user);
    } catch (e) {
      var code = e && e.code ? e.code : "";
      if (code === "auth/popup-blocked" || code === "auth/popup-closed-by-user" || code === "auth/operation-not-supported-in-this-environment") {
        try {
          var providerRedir = new firebase.auth.GoogleAuthProvider();
          providerRedir.setCustomParameters({ prompt: "select_account" });
          await cloud.auth.signInWithRedirect(providerRedir);
          return;
        } catch (redirErr) { e = redirErr; code = redirErr && redirErr.code ? redirErr.code : code; }
      }
      setAuthError("\u062a\u0639\u0630\u0631 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0628\u062d\u0633\u0627\u0628 Google (" + (code || "error") + "): " + (e && e.message ? e.message : "\u062e\u0637\u0623"));
    } finally {
      UI.authSigningIn = false;
      if (btn) { btn.disabled = false; btn.style.opacity = ""; }
    }
  }

  async function signInWithFacebookApp() {
    setAuthError("");
    if (UI.authSigningIn) return;
    if (!cloud.on || !cloud.auth) initCloud();
    if (!cloud.auth) { setAuthError("تعذر تهيئة Firebase في الصفحة"); return; }
    UI.authSigningIn = true;
    var btn = $("facebook-login-btn");
    if (btn) { btn.disabled = true; btn.style.opacity = ".55"; }
    try {
      var mk = function () { var p = new firebase.auth.FacebookAuthProvider(); p.addScope("email"); p.addScope("public_profile"); return p; };
      var res, fbCred = null, FA = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
      var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && FA && FA.signInWithFacebook);
      if (native) {
        var nres = await FA.signInWithFacebook({ skipNativeAuth: true });
        var tok = nres && nres.credential && nres.credential.accessToken;
        if (!tok) throw { code: "native/no-token", message: "no accessToken" };
        fbCred = firebase.auth.FacebookAuthProvider.credential(tok);
        res = await cloud.auth.signInWithCredential(fbCred);
      } else {
        res = await cloud.auth.signInWithPopup(mk());
      }
      UI.pendingFbCred = null;
      if (res && res.user) await handleAuthenticatedUser(res.user);
    } catch (e) {
      var code = e && e.code ? e.code : "";
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        try { await cloud.auth.signInWithRedirect(new firebase.auth.FacebookAuthProvider()); return; } catch (r) { e = r; code = (r && r.code) || code; }
      }
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") { /* المستخدم قفل النافذة */ }
      else if (code === "auth/account-exists-with-different-credential") {
        UI.pendingFbCred = (e && e.credential) || fbCred || null;
        setAuthError("الإيميل هذا مسجل بحساب Google. اضغط تسجيل دخول Google مرة واحدة وهنربط فيسبوك بحسابك تلقائياً، وبعدها تدخل بفيسبوك عادي.");
      }
      else setAuthError("تعذر تسجيل الدخول بحساب Facebook (" + (code || "error") + "): " + (e && e.message ? e.message : "خطأ"));
    } finally {
      UI.authSigningIn = false;
      if (btn) { btn.disabled = false; btn.style.opacity = ""; }
    }
  }

  async function startWithoutGoogle() {
    setAuthError("");
    if (UI.authSigningIn) return;
    if (!cloud.on || !cloud.auth) initCloud();
    UI.authSigningIn = true;
    var btn = $("guest-login-btn");
    if (btn) { btn.disabled = true; btn.textContent = "\u062c\u0627\u0631\u064a \u0628\u062f\u0621 \u0627\u0644\u062a\u0637\u0628\u064a\u0642..."; }
    try {
      if (cloud.on && cloud.auth) {
        var current = cloud.auth.currentUser;
        if (!current) await cloud.auth.signInAnonymously();
        else await handleAuthenticatedUser(current);
      } else {
        await signInAsGuest();
      }
    } catch (e) {
      await signInAsGuest();
    } finally {
      UI.authSigningIn = false;
      if (btn) { btn.disabled = false; btn.textContent = "\u0627\u0644\u062f\u062e\u0648\u0644 \u0643\u0632\u0627\u0626\u0631"; }
    }
  }

  async function signInAsGuest() {
    setAuthError(""); UI.googleUser = null; setGuestSession(true);
    var guestId = getOrCreateGuestId();
    loadUserLocalCache(guestId, true);
    S.me.id = guestId; S.me.num = uidToAgoraNum(guestId); S.me.specialId = formatSpecialId(CONFIG.initialSpecialIdNumber);
    hideSplash();
    if (isOnboardDoneForUser(guestId, true)) {
      UI.authReady = true; showAuthGate(false); saveLocal(); scheduleRenderAll(); rvFlushPendingRoom();
      toast("\u062a\u0645 \u0627\u0644\u062f\u062e\u0648\u0644 \u0643\u0632\u0627\u0626\u0631");
    } else {
      showAuthGate(true, "onboard");
    }
  }

  async function signOutApp() {
    closeSheet();
    if (UI.roomId || UI.floatingRoomId) await leaveRoom(true);
    if (UI.dmId) closeDM();
    if (cloud.on && cloud.db && !UI.isGuest && S && S.me && S.me.id) {
      try {
        await cloud.db.ref("publicProfiles/" + S.me.id + "/online").set(false);
        await cloud.db.ref("users/" + S.me.id + "/online").set(false);
      } catch (e) { /* */ }
    }
    cleanupAllListeners();
    var prevId = S && S.me ? S.me.id : null, wasGuest = UI.isGuest;
    try {
      if (prevId) localStorage.removeItem(getUserStorageKey(prevId, wasGuest));
      if (wasGuest) localStorage.removeItem(CONFIG.guestSessionIdKey);
    } catch (e) { /* */ }
    UI.googleUser = null; UI.authReady = false; setGuestSession(false);
    resetInMemoryStateForSession("guest_session", false); renderAll();
    if (cloud.on && cloud.auth && cloud.auth.currentUser) {
      try { await cloud.auth.signOut(); } catch (e) { /* */ }
    }
    showAuthGate(true, "login");
    toast("\u062a\u0645 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c \u0628\u0646\u062c\u0627\u062d");
  }

  function completeOnboarding() {
    var nm = clean(($("ob-name") && $("ob-name").value) || "").trim();
    var cc = ($("ob-country") && $("ob-country").value) || "";
    var bd = ($("ob-birth") && $("ob-birth").value) || "";
    function bad(msg) { setOnboardError(msg); toast(msg); return; }
    if (!nm) return bad("اكتب اسمك أولاً");
    if (!cc) return bad("اختر بلدك");
    if (!bd) return bad("اختر تاريخ ميلادك");
    var age = calcAgeFrom(bd);
    if (age === null || age > 99) return bad("تاريخ الميلاد غير صحيح");
    if (age < 18) { obAgeWarn(); return bad("التسجيل غير مسموح به لمن هم دون سن 18 عامًا"); }
    if (!UI.onboardGender) return bad("اختر الجنس");
    setOnboardError("");
    S.me.name = nm; S.me.age = String(age); S.me.birth = bd; S.me.country = cc; S.me.gender = UI.onboardGender;
    if (UI.onboardPhoto) S.me.photo = UI.onboardPhoto;
    setOnboardDoneForUser(S.me.id, UI.isGuest, true);
    UI.authReady = true; showAuthGate(false);
    if (UI.isGuest) saveLocal();
    else {
      attachRealtimeListeners(S.me.id);
      save();
      ckAutoOpen();
    }
    scheduleRenderAll(); toast("تم حفظ بياناتك ✅ — أنشئ غرفتك من الصفحة الرئيسية");
  }

  function getRoom(id) {
    if (!id || !S || !Array.isArray(S.rooms)) return null;
    for (var i = 0; i < S.rooms.length; i++) if (S.rooms[i].id === id) return S.rooms[i];
    return null;
  }

  function findUserCurrentRoom(userId) {
    if (!userId || isBlockedEitherWay(userId) || !S || !Array.isArray(S.rooms)) return null;
    for (var i = 0; i < S.rooms.length; i++) if (inRoom(S.rooms[i], userId)) return S.rooms[i];
    return null;
  }

  async function verifyTargetAccountExists(otherId) {
    if (!isValidOtherUid(otherId)) return false;
    if (cloud.usersMap && cloud.usersMap[otherId]) return true;
    if (!cloud.on || !cloud.db) return (S.users || []).some(function (u) { return u.id === otherId; });
    try {
      var snap = await cloud.db.ref("publicProfiles/" + otherId + "/id").once("value");
      return !!snap.val();
    } catch (e) { return false; }
  }

  async function sendFriendRequest(otherId) {
    if (!isValidOtherUid(otherId)) { toast("\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0635\u062f\u0627\u0642\u0629 \u0644\u0646\u0641\u0633\u0643"); return false; }
    if (isBlockedEitherWay(otherId)) { toast("\u0644\u0627 \u064a\u0645\u0643\u0646 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0635\u062f\u0627\u0642\u0629 \u0628\u0633\u0628\u0628 \u0648\u062c\u0648\u062f \u062d\u0638\u0631"); return false; }
    if (!allowActionRateLimit()) return false;
    var lockKey = "freq_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (isFriendWith(otherId)) { toast("\u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u0635\u062f\u064a\u0642\u0643 \u0628\u0627\u0644\u0641\u0639\u0644"); return false; }
      if (hasSentFriendReq(otherId)) { toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629 \u0645\u0633\u0628\u0642\u0627\u064b"); return false; }
      if (hasReceivedFriendReq(otherId)) return await acceptFriendRequest(otherId);
      if (!ensureCloudReadyForWrite()) return false;
      var exists = await verifyTargetAccountExists(otherId);
      if (!exists) { toast("\u0647\u0630\u0627 \u0627\u0644\u062d\u0633\u0627\u0628 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f"); return false; }
      var checks = await Promise.all([
        cloud.db.ref("users/" + otherId + "/blockedUsers/" + S.me.id).once("value"),
        cloud.db.ref("users/" + S.me.id + "/blockedUsers/" + otherId).once("value")
      ]);
      if (checks[0].val() || checks[1].val()) { toast("\u062a\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629 \u0644\u0648\u062c\u0648\u062f \u062d\u0638\u0631"); return false; }
      var ts = serverTs(), ups = {};
      ups["users/" + S.me.id + "/friendRequestsSent/" + otherId] = { uid: otherId, status: "pending", createdAt: ts };
      ups["users/" + otherId + "/friendRequestsReceived/" + S.me.id] = { uid: S.me.id, status: "pending", createdAt: ts };
      await cloud.db.ref().update(ups);
      callEconomyApi("notifyFriendReq", { to: otherId }).catch(function () { /* */ });
      if (S.sentReq.indexOf(otherId) < 0) S.sentReq.push(otherId);
      saveLocal(); scheduleRenderAll(); toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629 \u0628\u0646\u062c\u0627\u062d \u2705");
      return true;
    } catch (e) { toast("\u0641\u0634\u0644 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function cancelFriendRequest(otherId) {
    if (!isValidOtherUid(otherId)) return false;
    var lockKey = "freq_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ups = {};
      ups["users/" + S.me.id + "/friendRequestsSent/" + otherId] = null;
      ups["users/" + otherId + "/friendRequestsReceived/" + S.me.id] = null;
      await cloud.db.ref().update(ups);
      S.sentReq = (S.sentReq || []).filter(function (x) { return x !== otherId; });
      saveLocal(); scheduleRenderAll(); toast("\u062a\u0645 \u0625\u0644\u063a\u0627\u0621 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629");
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u0625\u0644\u063a\u0627\u0621 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function rejectFriendRequest(otherId) {
    if (!isValidOtherUid(otherId)) return false;
    var lockKey = "freq_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ups = {};
      ups["users/" + S.me.id + "/friendRequestsReceived/" + otherId] = null;
      ups["users/" + otherId + "/friendRequestsSent/" + S.me.id] = null;
      await cloud.db.ref().update(ups);
      S.requests = (S.requests || []).filter(function (x) { return x !== otherId; });
      saveLocal(); scheduleRenderAll(); toast("\u062a\u0645 \u0631\u0641\u0636 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629");
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u0631\u0641\u0636 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function acceptFriendRequest(otherId) {
    if (!isValidOtherUid(otherId)) return false;
    if (isBlockedEitherWay(otherId)) { toast("\u0644\u0627 \u064a\u0645\u0643\u0646 \u0642\u0628\u0648\u0644 \u0627\u0644\u0637\u0644\u0628 \u0644\u0648\u062c\u0648\u062f \u062d\u0638\u0631"); return false; }
    var lockKey = "freq_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var wasFriend = isFriendWith(otherId), ts = serverTs(), ups = {};
      ups["users/" + S.me.id + "/friends/" + otherId] = { uid: otherId, createdAt: ts };
      ups["users/" + otherId + "/friends/" + S.me.id] = { uid: S.me.id, createdAt: ts };
      ups["users/" + S.me.id + "/friendRequestsReceived/" + otherId] = null;
            ups["users/" + otherId + "/friendRequestsSent/" + S.me.id] = null;
      ups["users/" + otherId + "/friendRequestsReceived/" + S.me.id] = null;
      ups["userDms/" + S.me.id + "/" + otherId] = true;
      ups["userDms/" + otherId + "/" + S.me.id] = true;
      await cloud.db.ref().update(ups);
      if (S.friends.indexOf(otherId) < 0) S.friends.push(otherId);
      S.requests = (S.requests || []).filter(function (x) { return x !== otherId; });
      S.sentReq = (S.sentReq || []).filter(function (x) { return x !== otherId; });
      if (!Array.isArray(S.dms[otherId])) S.dms[otherId] = [];
      if (!wasFriend) {
        cloud.db.ref("dms/" + dmThreadId(S.me.id, otherId)).push({
          from: S.me.id, to: otherId, text: "\u0645\u0631\u062d\u0628\u0627\u064b \ud83d\udc4b \u062a\u0645 \u0642\u0628\u0648\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629.", status: "sent", read: false, t: now()
        }).catch(function () { /* */ });
      }
      attachDmThreadListener(S.me.id, otherId);
      updateProfileRelationshipCounts(); save(); scheduleRenderAll(); toast("\u062a\u0645 \u0642\u0628\u0648\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629 \u2705");
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u0642\u0628\u0648\u0644 \u0637\u0644\u0628 \u0627\u0644\u0635\u062f\u0627\u0642\u0629"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function removeFriend(otherId) {
    if (!isValidOtherUid(otherId)) return false;
    var lockKey = "freq_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ups = {};
      ups["users/" + S.me.id + "/friends/" + otherId] = null;
      ups["users/" + otherId + "/friends/" + S.me.id] = null;
      await cloud.db.ref().update(ups);
      S.friends = (S.friends || []).filter(function (x) { return x !== otherId; });
      if (UI.dmId === otherId) closeDM();
      updateProfileRelationshipCounts(); save(); scheduleRenderAll(); toast("\u062a\u0645\u062a \u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0635\u062f\u064a\u0642");
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0635\u062f\u064a\u0642"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function followUser(otherId) {
    if (!isValidOtherUid(otherId)) { toast("\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u0645\u062a\u0627\u0628\u0639\u0629 \u062d\u0633\u0627\u0628\u0643"); return false; }
    if (isBlockedEitherWay(otherId)) { toast("\u0644\u0627 \u064a\u0645\u0643\u0646 \u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0644\u0648\u062c\u0648\u062f \u062d\u0638\u0631"); return false; }
    if (isFollowingUser(otherId)) { toast("\u0623\u0646\u062a \u062a\u062a\u0627\u0628\u0639 \u0647\u0630\u0627 \u0627\u0644\u062d\u0633\u0627\u0628 \u0628\u0627\u0644\u0641\u0639\u0644"); return true; }
    if (!allowActionRateLimit()) return false;
    var lockKey = "fol_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ts = serverTs(), ups = {};
      ups["users/" + S.me.id + "/following/" + otherId] = { uid: otherId, createdAt: ts };
      ups["users/" + otherId + "/followers/" + S.me.id] = { uid: S.me.id, createdAt: ts };
      await cloud.db.ref().update(ups);
      if (S.follows.indexOf(otherId) < 0) S.follows.push(otherId);
      updateProfileRelationshipCounts(); save(); scheduleRenderAll(); toast("\u062a\u0645\u062a \u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0628\u0646\u062c\u0627\u062d \u2705");
      return true;
    } catch (e) { toast("\u0641\u0634\u0644 \u062a\u0646\u0641\u064a\u0630 \u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function unfollowUser(otherId) {
    if (!isValidOtherUid(otherId) || !isFollowingUser(otherId)) return true;
    var lockKey = "fol_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ups = {};
      ups["users/" + S.me.id + "/following/" + otherId] = null;
      ups["users/" + otherId + "/followers/" + S.me.id] = null;
      await cloud.db.ref().update(ups);
      S.follows = (S.follows || []).filter(function (x) { return x !== otherId; });
      updateProfileRelationshipCounts(); save(); scheduleRenderAll(); toast("\u062a\u0645 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629");
      return true;
    } catch (e) { toast("\u0641\u0634\u0644 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function toggleFollowUser(otherId) {
    return isFollowingUser(otherId) ? await unfollowUser(otherId) : await followUser(otherId);
  }

  async function blockUser(otherId) {
    if (!isValidOtherUid(otherId)) return false;
    if (hasBlockedUser(otherId)) return true;
    var lockKey = "blk_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ts = serverTs(), ups = {};
      ups["users/" + S.me.id + "/blockedUsers/" + otherId] = { uid: otherId, createdAt: ts };
      ups["users/" + otherId + "/blockedBy/" + S.me.id] = { uid: S.me.id, createdAt: ts };
      ups["users/" + S.me.id + "/friends/" + otherId] = null;
      ups["users/" + otherId + "/friends/" + S.me.id] = null;
      ups["users/" + S.me.id + "/following/" + otherId] = null;
      ups["users/" + otherId + "/followers/" + S.me.id] = null;
      ups["users/" + otherId + "/following/" + S.me.id] = null;
      ups["users/" + S.me.id + "/followers/" + otherId] = null;
      ups["users/" + S.me.id + "/friendRequestsSent/" + otherId] = null;
      ups["users/" + otherId + "/friendRequestsReceived/" + S.me.id] = null;
      ups["users/" + otherId + "/friendRequestsSent/" + S.me.id] = null;
      ups["users/" + S.me.id + "/friendRequestsReceived/" + otherId] = null;
      await cloud.db.ref().update(ups);
      if (S.blocked.indexOf(otherId) < 0) S.blocked.push(otherId);
      S.friends = (S.friends || []).filter(function (x) { return x !== otherId; });
      S.follows = (S.follows || []).filter(function (x) { return x !== otherId; });
      S.followersList = (S.followersList || []).filter(function (x) { return x !== otherId; });
      S.requests = (S.requests || []).filter(function (x) { return x !== otherId; });
      S.sentReq = (S.sentReq || []).filter(function (x) { return x !== otherId; });
      delete S.dms[otherId]; delete S.unread[otherId];
      var tid = dmThreadId(S.me.id, otherId);
      offDb("dm_" + tid);
      delete UI.activeDmListenerLimits[tid];
      if (UI.dmId === otherId) closeDM();
      updateProfileRelationshipCounts(); save(); scheduleRenderAll(); toast("\u062a\u0645 \u062d\u0638\u0631 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \ud83d\udeab");
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u062a\u0646\u0641\u064a\u0630 \u0627\u0644\u062d\u0638\u0631"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  async function unblockUser(otherId) {
    if (!isValidOtherUid(otherId) || !hasBlockedUser(otherId)) return true;
    var lockKey = "blk_" + otherId;
    if (isActionLocked(lockKey)) return false;
    setActionLock(lockKey, true);
    try {
      if (!ensureCloudReadyForWrite()) return false;
      var ups = {};
      ups["users/" + S.me.id + "/blockedUsers/" + otherId] = null;
      ups["users/" + otherId + "/blockedBy/" + S.me.id] = null;
      await cloud.db.ref().update(ups);
      S.blocked = (S.blocked || []).filter(function (x) { return x !== otherId; });
      updateProfileRelationshipCounts(); save(); scheduleRenderAll(); toast("\u062a\u0645 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062d\u0638\u0631 \u2705");
      return true;
    } catch (e) { toast("\u062a\u0639\u0630\u0631 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062d\u0638\u0631"); return false; }
    finally { setActionLock(lockKey, false); }
  }

  function confirmBlockUserSheet(otherId, onDone) {
    var u = resolveLiveUser(otherId);
    openSheet(
      "<h3>\ud83d\udeab \u062a\u0623\u0643\u064a\u062f \u062d\u0638\u0631 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645</h3>" +
      "<div class='confirm-box'>\u0647\u0644 \u0623\u0646\u062a \u0645\u062a\u0623\u0643\u062f \u0645\u0646 \u062d\u0638\u0631 <b>" + esc(u.name) + "</b>\u061f \u0633\u064a\u062a\u0645 \u0625\u0646\u0647\u0627\u0621 \u0627\u0644\u0635\u062f\u0627\u0642\u0629 \u0648\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0629 \u0648\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0628\u064a\u0646\u0643\u0645\u0627.</div>" +
      "<div style='display:flex;gap:8px'>" +
        "<button class='btn red' style='flex:1' id='confirm-blk-yes' type='button'>\u0646\u0639\u0645\u060c \u062d\u0638\u0631</button>" +
        "<button class='btn ghost' style='flex:1' id='confirm-blk-no' type='button'>\u0625\u0644\u063a\u0627\u0621</button>" +
      "</div>"
    );
    $("confirm-blk-yes").onclick = async function () {
      this.disabled = true;
      var ok = await blockUser(otherId);
      closeSheet();
      if (ok && typeof onDone === "function") onDone();
    };
    $("confirm-blk-no").onclick = closeSheet;
  }

  function confirmUnblockUserSheet(otherId, onDone) {
    var u = resolveLiveUser(otherId);
    openSheet(
      "<h3>\ud83d\udd13 \u062a\u0623\u0643\u064a\u062f \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062d\u0638\u0631</h3>" +
      "<div class='confirm-box' style='background:rgba(34,197,94,.12);border-color:rgba(34,197,94,.35)'>\u0647\u0644 \u0623\u0646\u062a \u0645\u062a\u0623\u0643\u062f \u0645\u0646 \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062d\u0638\u0631 \u0639\u0646 <b>" + esc(u.name) + "</b>\u061f</div>" +
      "<div style='display:flex;gap:8px'>" +
        "<button class='btn ok' style='flex:1' id='confirm-unblk-yes' type='button'>\u0646\u0639\u0645\u060c \u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u062d\u0638\u0631</button>" +
        "<button class='btn ghost' style='flex:1' id='confirm-unblk-no' type='button'>\u062a\u0631\u0627\u062c\u0639</button>" +
      "</div>"
    );
    $("confirm-unblk-yes").onclick = async function () {
      this.disabled = true;
      var ok = await unblockUser(otherId);
      closeSheet();
      if (ok && typeof onDone === "function") onDone();
    };
    $("confirm-unblk-no").onclick = closeSheet;
  }

  function submitUserReport(targetId, reason) {
    if (!targetId || targetId === S.me.id) return;
    var u = resolveLiveUser(targetId);
    var rep = {
      id: uid(), reporterId: S.me.id, reporterName: S.me.name || "\u0645\u0633\u062a\u062e\u062f\u0645",
      targetId: targetId, targetName: u.name || "\u0645\u0633\u062a\u062e\u062f\u0645",
      reason: clean(reason || "\u0645\u062e\u0627\u0644\u0641\u0629 \u0642\u0648\u0627\u0639\u062f \u0627\u0644\u063a\u0631\u0641\u0629").trim(), status: "open", t: now()
    };
    S.reports.unshift(rep);
    if (cloud.on && cloud.db && !UI.isGuest) cloud.db.ref("reports/" + rep.id).set(rep).catch(function () { /* */ });
    saveLocal(); toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0628\u0644\u0627\u063a \u0644\u0644\u0645\u0631\u0627\u062c\u0639\u0629 \u2705");
  }

  function inviteFriendToRoom(friendId, targetRoomId) {
    var room = getRoom(targetRoomId || UI.roomId || UI.floatingRoomId);
    if (!room) { toast("\u0627\u062f\u062e\u0644 \u063a\u0631\u0641\u0629 \u0623\u0648\u0644\u0627\u064b \u0644\u0625\u0631\u0633\u0627\u0644 \u062f\u0639\u0648\u0629"); return; }
    var u = resolveLiveUser(friendId);
    if (isBlockedEitherWay(friendId) || !isFriendWith(friendId)) { toast("\u0627\u0644\u062f\u0639\u0648\u0629 \u0645\u062a\u0627\u062d\u0629 \u0644\u0644\u0623\u0635\u062f\u0642\u0627\u0621 \u0641\u0642\u0637"); return; }
    var payload = {
      from: S.me.id, to: friendId,
      text: "\ud83c\udf99\ufe0f \u064a\u062f\u0639\u0648\u0643 " + (S.me.name || "\u0635\u062f\u064a\u0642\u0643") + " \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0625\u0644\u0649 \u063a\u0631\u0641\u0629 \u00ab" + room.name + "\u00bb",
      inviteRoomId: room.id, inviteRoomName: room.name, status: "sent", read: false, t: now()
    };
    if (!S.dms[friendId]) S.dms[friendId] = [];
    S.dms[friendId].push(payload);
    if (cloud.on && cloud.db && !UI.isGuest) {
      cloud.db.ref("dms/" + dmThreadId(S.me.id, friendId)).push(payload).catch(function () { /* */ });
      cloud.db.ref("userDms/" + S.me.id + "/" + friendId).set(true).catch(function () { /* */ });
      cloud.db.ref("userDms/" + friendId + "/" + S.me.id).set(true).catch(function () { /* */ });
    }
    pushRoomMsg(room, { sys: true, text: "\ud83d\udce9 \u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u062f\u0639\u0648\u0629 \u063a\u0631\u0641\u0629 \u0625\u0644\u0649 " + u.name });
    saveLocal(); toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u062f\u0639\u0648\u0629 \u0627\u0644\u063a\u0631\u0641\u0629 \u0625\u0644\u0649 " + u.name + " \u2705");
  }

  function avatarInnerHTML(u) {
    var photo = u && u.photo ? '<img class="avatar-photo" src="' + esc(u.photo) + '" alt="' + esc(u.name || "avatar") + '" loading="lazy" onerror="this.style.display=\'none\';" />' : '<span>' + esc(initials(u && u.name)) + '</span>';
    var f = u && u.activeProfileFrame;
    var validFrame = f && f.imageUrl && (!Number(f.expiresAt) || Number(f.expiresAt) > Date.now());
    return photo + (validFrame ? '<img class="profile-frame-overlay" src="' + esc(vipSrc(f.imageUrl)) + '" alt="" aria-hidden="true" onload="rvFrameFit(this)" />' : '');
  }
  function avatarHTML(u, cls) {
    var vipCls = getEffectiveVip(u) > 0 ? " vip-ring" : "";
    var f = u && u.activeProfileFrame, hasFrame = !!(f && f.imageUrl && (!Number(f.expiresAt) || Number(f.expiresAt) > Date.now()));
    return '<div class="avatar ' + (cls || "") + vipCls + (hasFrame ? " has-profile-frame" : "") + '">' + avatarInnerHTML(u) + "</div>";
  }
  function setAvatarEl(el, u) {
    if (!el) return;
    el.classList.toggle("vip-ring", getEffectiveVip(u) > 0);
    var f = u && u.activeProfileFrame;
    el.classList.toggle("has-profile-frame", !!(f && f.imageUrl && (!Number(f.expiresAt) || Number(f.expiresAt) > Date.now())));
    el.innerHTML = avatarInnerHTML(u);
  }

  /* ===== الدول والأعلام ===== */
  var COUNTRIES = [
    ["WW","جميع العالم"],["EG","مصر"],["SA","السعودية"],["AE","الإمارات"],["KW","الكويت"],["QA","قطر"],["BH","البحرين"],["OM","عُمان"],
    ["JO","الأردن"],["LB","لبنان"],["SY","سوريا"],["IQ","العراق"],["PS","فلسطين"],["YE","اليمن"],["LY","ليبيا"],["TN","تونس"],
    ["DZ","الجزائر"],["MA","المغرب"],["SD","السودان"],["SO","الصومال"],["MR","موريتانيا"],["DJ","جيبوتي"],["KM","جزر القمر"],
    ["TR","تركيا"],["IR","إيران"],["PK","باكستان"],["IN","الهند"],["BD","بنغلاديش"],["AF","أفغانستان"],["ID","إندونيسيا"],["MY","ماليزيا"],
    ["US","أمريكا"],["CA","كندا"],["MX","المكسيك"],["BR","البرازيل"],["AR","الأرجنتين"],["CO","كولومبيا"],["CL","تشيلي"],
    ["GB","بريطانيا"],["FR","فرنسا"],["DE","ألمانيا"],["IT","إيطاليا"],["ES","إسبانيا"],["PT","البرتغال"],["NL","هولندا"],["BE","بلجيكا"],
    ["CH","سويسرا"],["AT","النمسا"],["SE","السويد"],["NO","النرويج"],["DK","الدنمارك"],["FI","فنلندا"],["IE","أيرلندا"],["GR","اليونان"],
    ["PL","بولندا"],["RO","رومانيا"],["UA","أوكرانيا"],["RU","روسيا"],["AL","ألبانيا"],["BA","البوسنة والهرسك"],
    ["CN","الصين"],["JP","اليابان"],["KR","كوريا الجنوبية"],["TH","تايلاند"],["VN","فيتنام"],["PH","الفلبين"],["SG","سنغافورة"],
    ["AU","أستراليا"],["NZ","نيوزيلندا"],["ZA","جنوب أفريقيا"],["NG","نيجيريا"],["KE","كينيا"],["ET","إثيوبيا"],["SN","السنغال"],
    ["GH","غانا"],["TZ","تنزانيا"],["UG","أوغندا"],["CM","الكاميرون"],["ML","مالي"],["NE","النيجر"],["TD","تشاد"],["CY","قبرص"]
  ];
  function countryName(code) {
    code = String(code || "WW").toUpperCase();
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i][0] === code) return COUNTRIES[i][1];
    return "جميع العالم";
  }
  function flagEmoji(code) {
    code = String(code || "WW").toUpperCase();
    if (code === "WW" || !/^[A-Z]{2}$/.test(code)) return "\ud83c\udf0d";
    return String.fromCodePoint(0x1F1E6 + code.charCodeAt(0) - 65, 0x1F1E6 + code.charCodeAt(1) - 65);
  }
  function roomCountryCode(r) {
    var o = r && r.owner ? resolveLiveUser(r.owner) : null;
    return (o && o.country) || "WW";
  }

  function roomSqMediaHTML(r, insideCount) {
    var bg = COVERS[(r.color || 0) % COVERS.length], ic = COVER_ICONS[(r.icon || 0) % COVER_ICONS.length];
    var inner = r.roomPhoto ? '<img src="' + esc(r.roomPhoto) + '" alt="' + esc(r.name || "") + '" loading="lazy" />' : "<span>" + ic + "</span>";
    return '<div class="room-sq-media" style="background:' + bg + '">' +
      '<span class="room-sq-flag" title="' + esc(countryName(roomCountryCode(r))) + '">' + flagEmoji(roomCountryCode(r)) + '</span>' +
      '<span class="room-sq-live-pill">\ud83c\udfa7 ' + insideCount + "</span>" +
      (r.micApprovalMode ? '<span class="room-sq-mode-pill">\u270b \u0628\u0637\u0644\u0628</span>' : "") +
      (r.priv ? '<span class="room-sq-priv-pill">\ud83d\udd12 \u062e\u0627\u0635\u0629</span>' : "") + inner + "</div>";
  }

  function getRoomParticipantIds(room) {
    var seen = {}, ids = [];
    if (!room) return ids;
    (room.seats || []).forEach(function (s) { if (s && s.uid && !seen[s.uid]) { seen[s.uid] = true; ids.push(s.uid); } });
    (room.listeners || []).forEach(function (uidItem) { if (uidItem && !seen[uidItem]) { seen[uidItem] = true; ids.push(uidItem); } });
    return ids;
  }
  function count(room) { return getRoomParticipantIds(room).length; }
  function seatIndexOf(room, id) {
    if (!room || !Array.isArray(room.seats)) return -1;
    for (var i = 0; i < room.seats.length; i++) if (room.seats[i] && room.seats[i].uid === id) return i;
    return -1;
  }
  function inRoom(room, id) { return !!room && (seatIndexOf(room, id) >= 0 || (room.listeners || []).indexOf(id) >= 0); }
  function isRoomModOrOwner(room, userId) {
    if (!room || !userId) return false;
    if (room.owner === userId) return true;
    return Array.isArray(room.mods) && room.mods.indexOf(userId) >= 0;
  }

  function pushRoomMsg(room, msgObj) {
    if (!room) return;
    var m = Object.assign({ key: uid() }, msgObj, { t: now() });
    if (!cloud.on || !cloud.db || UI.isGuest) {
      if (!Array.isArray(room.msgs)) room.msgs = [];
      room.msgs.push(m); if (UI.roomId === room.id) renderRoomChat(); saveLocal(); return;
    }
    cloud.db.ref("rooms/" + room.id + "/msgs").transaction(function (cur) {
      var a = Array.isArray(cur) ? cur : (cur ? Object.keys(cur).map(function (k) { return cur[k]; }) : []);
      a.push(m); return a.slice(-100);
    }).catch(function () { toast("\u062a\u0639\u0630\u0631 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629"); });
    if (!Array.isArray(room.msgs)) room.msgs = [];
    room.msgs = room.msgs.concat([m]).slice(-100);
    if (UI.roomId === room.id) renderRoomChat();
  }
  /* لو عنصر النافذة السفلية غير موجود في الصفحة لأي سبب، بنعمله من جديد بدل ما صندوق الهدايا يقع */
  function ensureSheetNodes() {
    var sc = $("scrim"), sh = $("sheet");
    if (!sc) { console.warn("[sheet] scrim was missing"); sc = document.createElement("div"); sc.id = "scrim"; sc.addEventListener("click", closeSheet); document.body.appendChild(sc); }
    if (!sh) { console.warn("[sheet] sheet was missing"); sh = document.createElement("div"); sh.id = "sheet"; document.body.appendChild(sh); }
    return [sh, sc];
  }
  function openSheet(html) {
    var nodes = ensureSheetNodes(), sh = nodes[0], sc = nodes[1];
    sh.classList.remove("gift-sheet", "prof-sheet", "room-info-sheet", "rvp-sheet");
    sh.innerHTML = '<div class="sheet-handle"></div>' + html;
    sh.classList.add("open"); sc.classList.add("open");
  }
  function closeSheet() {
    try { sheetClosedAt = Date.now(); } catch (e) { /* */ }
    if ($("sheet")) $("sheet").classList.remove("open");
    if ($("scrim")) $("scrim").classList.remove("open");
  }

  /* ===== زر الرجوع: يقفل أعلى شاشة مفتوحة، ولا يخرج من التطبيق إلا من الرئيسية (ضغطتين) ===== */
  var pageStack = [], backNav = false;
  /* كل الطبقات المفتوحة الآن (نوافذ/صفحات/ألعاب) — الأعلى في الـ z-index يتقفل الأول */
  function backLayers() {
    var L = [], e;
    function push(el, close) { if (el) L.push({ el: el, close: close }); }
    function shown(el) { if (!el || !el.isConnected) return false; var cs = global.getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden"; }
    function clickIn(el, sel) { var b = el.querySelector(sel); if (b) b.click(); else el.remove(); return true; }
    function isOpen(id) { var x = $(id); return x && x.classList.contains("open") ? x : null; }
    if ((e = $("rv-exit-dlg"))) push(e, function () { rvExitClose(); return true; });
    if ((e = $("cr")) && shown(e)) push(e, function () { return !!(global.RVCrash && global.RVCrash.close()); });
    if ((e = $("agent-sheet"))) push(e, function () { return clickIn(e, "#ag-x"); });
    if ((e = $("adm-sheet"))) push(e, function () { return clickIn(e, "#adm-close"); });
    if ((e = $("ht-sheet"))) push(e, function () { return clickIn(e, "#ht-back"); });
    if ((e = $("ha-sheet"))) push(e, function () { return clickIn(e, "#ha-back"); });
    if ((e = $("sa-sheet"))) push(e, function () { return clickIn(e, "#sa-x"); });
    if ((e = $("rc-page"))) push(e, function () { closeRoomCreatePage(); return true; });
    if ((e = $("rbg-prev"))) push(e, function () { return clickIn(e, ".rbgp-x"); });
    if ((e = $("rbg-page"))) push(e, function () { return clickIn(e, ".rbgg-back"); });
    if ((e = $("rbg-sheet"))) push(e, function () { rbgCloseSheet(); return true; });
    if ((e = $("sys-page"))) push(e, function () { return clickIn(e, ".sysp-back"); });
    ["rvdom", "rvg-list", "rvg-game", "rvg-menu", "rvg-res", "rvg-wait", "gdl-game", "gdl-wait", "tp-game", "tp-res", "tp-menu"].forEach(function (id) {
      var g = $(id);
      if (g && (g.classList.contains("on") || (/wait/.test(id) && shown(g)))) push(g, function () { return !!(global.RVGames && global.RVGames.close()); });
    });
    if ((e = isOpen("up-page"))) push(e, function () { closeUserProfile(); return true; });
    if ((e = isOpen("us-page"))) push(e, function () { closeUserSearch(); return true; });
    if ((e = isOpen("rc-sheet"))) push(e, function () { e.classList.remove("open"); return true; });
    if ((e = isOpen("rk-page"))) push(e, function () { closeRank(); return true; });
    if ((e = isOpen("gift-cup-page"))) push(e, function () { e.classList.remove("open"); return true; });
    if ((e = isOpen("pgx"))) push(e, function () { closePgx(); return true; });
    if ((e = isOpen("checkin-overlay"))) push(e, function () { return ckClose(true); });
    if ((e = $("rvm"))) push(e, function () { rvMusicBack(); return true; });
    if ((e = isOpen("sheet"))) push(e, function () { closeSheet(); return true; });
    L.forEach(function (x, i) { x.z = parseInt(global.getComputedStyle(x.el).zIndex, 10) || 0; x.i = i; });
    /* الأعلى z-index الأول؛ ولو متساويين الأحدث في الصفحة الأول */
    L.sort(function (p, q) {
      if (q.z !== p.z) return q.z - p.z;
      var pos = p.el.compareDocumentPosition(q.el);
      return (pos & 4) ? 1 : (pos & 2) ? -1 : p.i - q.i;
    });
    return L;
  }
  /* زر الرجوع: خطوة واحدة لورا كل مرة — أعلى نافذة ← شاشة الشات ← الغرفة ← الصفحة السابقة ← (الرئيسية: ضغطتين للخروج) */
  function handleBack() {
    if (global.rvAd && global.rvAd.close()) return true;
    if (global.RVPromo && global.RVPromo.back()) return true;
    var L = backLayers();
    for (var i = 0; i < L.length; i++) { var r; try { r = L[i].close(); } catch (er) { r = false; } if (r !== false) return true; }
    try { if (global.RVGames && global.RVGames.close && global.RVGames.close()) return true; } catch (e) { /* */ }
    if (UI.dmId) { closeDM(); return true; }
    if ($("rv-inbox")) { closeInbox(); return true; }
    if (UI.roomId) { rvExitAsk(); return true; }
    var guard = 0;
    while (pageStack.length && guard++ < 40) {
      var prev = pageStack.pop();
      if (prev && prev !== UI.page) { backNav = true; try { showPage(prev); } finally { backNav = false; } return true; }
    }
    if (UI.page && UI.page !== "home") { backNav = true; try { showPage("home"); } finally { backNav = false; } return true; }
    return false;
  }
  /* نافذة زر الرجوع داخل الغرفة: خروج نهائي أو تصغير */
  function rvExitClose() { var d = $("rv-exit-dlg"); if (!d) return; d.classList.add("out"); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 180); }
  function rvExitAsk() {
    if ($("rv-exit-dlg")) return;
    var d = document.createElement("div"); d.id = "rv-exit-dlg";
    d.innerHTML = "<div class='rvx-card'><div class='rvx-title'>ماذا الذي تحب تعمله؟</div><div class='rvx-row'>" +
      "<button type='button' class='rvx-btn rvx-leave' data-a='leave'><span class='rvx-ring'><span class='rvx-ic'>✕</span></span><span class='rvx-lb'>خروج من الغرفة</span></button>" +
      "<button type='button' class='rvx-btn rvx-min' data-a='min'><span class='rvx-ring'><span class='rvx-ic'>⧉</span></span><span class='rvx-lb'>تصغير الغرفة</span></button>" +
      "</div><button type='button' class='rvx-cancel' data-a='no'>إلغاء</button></div>";
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"), act = b ? b.getAttribute("data-a") : (e.target === d ? "no" : "");
      if (!act) return;
      rvExitClose();
      if (act === "leave") leaveRoom(true); else if (act === "min") minimizeRoom();
    });
    document.body.appendChild(d);
  }
  var backInit = false, exitArmed = false, exitTimer = null;
  /* لوحة التحكم بتتفتح فوق التطبيق (ليس بتسيب الصفحة) لكي الغرفة والصوت يفضلوا شغالين وتقدر ترجع */
  function openAdminPanel() {
    if ($("adm-sheet")) return;
    var o = document.createElement("div"); o.id = "adm-sheet";
    o.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#141220;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
    o.innerHTML = '<button type="button" id="adm-close" dir="rtl" style="flex:none;border:0;background:#2d2b55;color:#fff;font:inherit;font-weight:800;font-size:16px;padding:12px 16px;text-align:right;cursor:pointer">✕ رجوع للتطبيق</button>' +
      '<iframe src="admin.html?v=2" title="لوحة التحكم" style="flex:1;width:100%;border:0;min-height:0"></iframe>';
    document.body.appendChild(o);
    $("adm-close").onclick = function () { o.remove(); };
  }

  function initBackButton() {
    if (backInit) return; backInit = true;
    function armExit() {
      exitArmed = true; toast("اضغط رجوع مرة أخرى للخروج");
      clearTimeout(exitTimer); exitTimer = setTimeout(function () { exitArmed = false; if (!capApp) armSentinel(); }, 2200);
    }
    var capApp = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.App;
    if (capApp && capApp.addListener) {
      capApp.addListener("backButton", function () {
        if (handleBack()) return;
        if (exitArmed) { try { capApp.exitApp(); } catch (e) { /* */ } return; }
        armExit();
      });
      return;
    }
    /* بدون إضافة App: نحتفظ بخطوة تاريخ احتياطية دايمًا قدام المستخدم */
    function armSentinel() { try { history.pushState({ rv: "back" }, ""); } catch (e) { /* */ } }
    armSentinel();
    global.addEventListener("popstate", function () {
      if (handleBack()) { armSentinel(); return; }
      if (exitArmed) return;      /* الضغطة التانية: المتصفح بيخرج من التطبيق */
      armExit();
    });
    global.__armSentinel = armSentinel;
  }

  function showPage(p) {
    if (p === "friends") p = "messages";
    if (!backNav && UI.page && UI.page !== p) {
      var ix = pageStack.lastIndexOf(p);
      if (ix >= 0) pageStack.length = ix; else { pageStack.push(UI.page); if (pageStack.length > 30) pageStack.shift(); }
    }
    UI.page = p;
    var pages = document.querySelectorAll(".page");
    for (var i = 0; i < pages.length; i++) pages[i].classList.toggle("active", pages[i].id === "page-" + p);
    var nb = document.querySelectorAll(".navbtn");
    for (var j = 0; j < nb.length; j++) nb[j].classList.toggle("active", nb[j].getAttribute("data-page") === p);
    var appEl = $("app"); if (appEl) { appEl.classList.toggle("home-bg", p === "home"); appEl.classList.toggle("profile-bg", p === "profile"); }
    window.scrollTo(0, 0);
    pfScrollUntil = 0;
    renderCurrentPage();
  }

  function setTabs(boxId, attr, val) {
    var t = document.querySelectorAll("#" + boxId + " .tab");
    for (var i = 0; i < t.length; i++) t[i].classList.toggle("active", t[i].getAttribute(attr) === val);
  }

  var rtLast = 0, rtTimer = 0;
  function renderTop() {
    if (!S) return;
    /* رصيد صندوق الهدايا يتحدث فوراً مع كل ربح أو خصم */
    var cbBal = document.querySelector("#rv-combo .bal");
    if (cbBal) cbBal.textContent = "رصيدك: " + fmtCoins(Math.max(0, getTotalSpendableCoins() - (cbPending || 0) * ((CB && CB.unit) || 0))) + " 🪙";
    var gxBal = $("gx-bal");
    if (gxBal) gxBal.innerHTML = "<span>" + fmtCoins(getTotalSpendableCoins()) + "</span> <i class='cn'></i>";
    /* أثناء ضغطات الكومبو: التحديث الكامل (أفاتار/شارات/اجتماعي) مرة كل 400ms بدل كل ضغطة — الرصيد فوق بيتحدث فوراً */
    var rtNow = Date.now();
    if (CB && CB.job && rtNow - rtLast < 400) { if (!rtTimer) rtTimer = setTimeout(function () { rtTimer = 0; renderTop(); }, 400); return; }
    rtLast = rtNow;
    setAvatarEl($("avatar-top"), S.me);
    var pill = $("session-mode-pill");
    if (pill) { var isG = !!(UI.isGuest || (UI.googleUser && UI.googleUser.isAnonymous)); pill.textContent = isG ? "زائر" : "عضو"; pill.classList.toggle("guest", isG); }
    var unread = (S.notifs || []).filter(function (n) { return n && !n.read; }).length;
    var b = $("notif-badge");
    if (b) { b.textContent = unread; b.classList.toggle("hidden", !unread); }
    var mb = $("msg-badge"), tot = 0;
    Object.keys(S.unread || {}).forEach(function (k) { tot += Number(S.unread[k]) || 0; });
    try { tot += sysUnread(); } catch (e) { /* */ }
    tot += (S.requests || []).length;
    if (mb) { mb.textContent = tot; mb.classList.toggle("hidden", !tot); }
    socialRefresh();
    var fb = $("friends-badge");
    if (fb) { fb.textContent = (S.requests || []).length; fb.classList.toggle("hidden", !(S.requests || []).length); }
  }

  function roomCardHTML(r) {
    var oid = r.ownerId || r.owner || r.createdBy, vip = oid ? getEffectiveVip(resolveLiveUser(oid)) : 0;
    return '<div class="room-sq" data-room="' + esc(r.id) + '">' + roomSqMediaHTML(r, count(r)) +
      '<div class="room-sq-name">' + (vip >= 6 && vip <= 10 ? '<span class="rv-vnm vipn' + vip + '">' + esc(r.name || "\u063a\u0631\u0641\u0629") + "</span>" : esc(r.name || "\u063a\u0631\u0641\u0629")) + "</div></div>";
  }
  function bindRoomCards(box) {
    var cs = box.querySelectorAll("[data-room]");
    for (var i = 0; i < cs.length; i++) cs[i].onclick = function () { openRoom(this.getAttribute("data-room")); };
  }
  function fillRooms(boxId, list) {
    var box = $(boxId);
    if (!box) return;
    var html = list.length ? list.map(roomCardHTML).join("") : (cloud && cloud.on && !UI.isGuest && !UI.roomsSynced ? '<div class="gift-showcase-empty">\u062c\u0627\u0631\u064a \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u063a\u0631\u0641\u2026</div>' : '<div class="gift-showcase-empty">\u0644\u0627 \u062a\u0648\u062c\u062f \u063a\u0631\u0641 \u062d\u0627\u0644\u064a\u0627\u064b</div>');
    if (box.__rvHtml === html && box.querySelector("[data-room]")) return;
    box.__rvHtml = html; box.innerHTML = html.replace(/<img /g, '<img decoding="async" ');
    bindRoomCards(box);
    if (boxId === "home-rooms") rvSaveHomeSnap(box, list);
    if ((boxId === "home-rooms" || (boxId === "rooms-list" && UI.rfilter !== "mine")) && global.RVRoomFrames) global.RVRoomFrames.apply(box, list.map(function (r) { return { id: String(r.id), owner: String(r.owner || ""), uid: roomDisplayId(r), n: count(r) }; }), cloud && cloud.db);
  }

  var homeSnapTimer = null;
  function rvSaveHomeSnap(box, list) {
    if (!UI.roomsSynced || UI.country || UI.query || (UI.htab && UI.htab !== "all") || !list.length) return;
    clearTimeout(homeSnapTimer);
    homeSnapTimer = setTimeout(function () {
      try { var h = box.innerHTML; list.forEach(function (r) { var p = String(r.roomPhoto || ""); if (p.indexOf("data:") === 0) h = h.split(p).join(roomThumb(r)); }); if (h.length < 400000) localStorage.setItem("rv_home_snap_v1", h); } catch (e) { /* */ }
    }, 1500); /* بعد ما إطارات الغرف تترسم */
  }

  var bannerTimer = null;
  function renderHomeBanners() {
    var box = $("top-banners");
    if (!box) return;
    var list = ((S && S.banners) || []).map(function (b) {
      if (typeof b === "string") return { img: b, link: "", title: "" };
      return { img: b.image || b.img || b.url || "", link: b.link || b.href || "", title: b.title || "", wa: String(b.wa || "").replace(/\D/g, ""), uid: String(b.uid || "") };
    }).filter(function (b) { return /^https?:\/\//i.test(b.img) || /^data:image\//i.test(b.img); });
    if (bannerTimer) { clearInterval(bannerTimer); bannerTimer = null; }
    if (!list.length) { box.classList.add("hidden"); box.innerHTML = ""; return; }
    box.classList.remove("hidden");
    box.innerHTML = '<div class="tb-track">' + list.map(function (b, i) {
      return '<div class="tb-slide" data-i="' + i + '"><img src="' + esc(b.img) + '" alt="' + esc(b.title) + '" /></div>';
    }).join("") + '</div>' +
      (list.length > 1 ? '<div class="tb-dots">' + list.map(function (_, i) { return "<i" + (i === 0 ? ' class="on"' : "") + "></i>"; }).join("") + "</div>" : "");
    var track = box.querySelector(".tb-track"), dots = box.querySelectorAll(".tb-dots i");
    function sign() { return global.getComputedStyle(track).direction === "rtl" ? -1 : 1; }
    function cur() { return Math.max(0, Math.min(list.length - 1, Math.round(Math.abs(track.scrollLeft) / ((track.clientWidth + 10) || 1)))); }
    track.onscroll = function () { var c = cur(); for (var k = 0; k < dots.length; k++) dots[k].classList.toggle("on", k === c); };
    track.onclick = function (e) {
      var sl = e.target.closest(".tb-slide"); if (!sl) return;
      var b = list[Number(sl.getAttribute("data-i"))];
      if (!b) return;
      if (b.wa) return void global.open("https://wa.me/" + b.wa, "_blank", "noopener"); /* واتساب وكيل الشحن */
      if (b.uid) return openUserProfile(b.uid);
      if (/^https?:\/\//i.test(b.link)) global.open(b.link, "_blank", "noopener");
    };
    if (list.length > 1) bannerTimer = setInterval(function () {
      if (UI.roomId || document.hidden) return;
      var n = (cur() + 1) % list.length;
      try { track.scrollTo({ left: sign() * n * (track.clientWidth + 10), behavior: "smooth" }); } catch (e) { /* */ }
    }, 4500);
  }

  /* ===== 🏠 الانضمام للغرف + تبويبات "الأخير" و"تم الانضمام" ===== */
  var MEM = { uid: "", ids: null, at: 0, busy: false };
  function memKey(k) { return "rv_" + k + "_" + ((S && S.me && S.me.id) || ""); }
  function memRead(k) { try { var a = JSON.parse(global.localStorage.getItem(memKey(k))); return Array.isArray(a) ? a : null; } catch (e) { return null; } }
  function memWrite(k, a) { try { global.localStorage.setItem(memKey(k), JSON.stringify(a)); } catch (e) { /* */ } }
  function memSignedIn() { return !!(cloud.on && !UI.isGuest && UI.authReady && S && S.me); }
  function memRefreshUI() { if (UI.roomId) renderJoinBtn(getRoom(UI.roomId)); else if (UI.page === "home") renderHome(); }
  function memLoad() {
    if (!S || !S.me) return;
    if (MEM.uid !== S.me.id) MEM = { uid: S.me.id, ids: memRead("joined"), at: 0, busy: false };
    if (!memSignedIn() || MEM.busy || Date.now() - MEM.at < 60000) return;
    var box = MEM; box.busy = true; box.at = Date.now();
    callEconomyApi("roomMember", { action: "list" }).then(function (res) {
      box.busy = false;
      if (box !== MEM || !res || !res.ok) return;
      MEM.ids = res.ids || []; memWrite("joined", MEM.ids); memRefreshUI();
    }).catch(function () { box.busy = false; });
  }
  function isRoomMember(id) { return !!(MEM.ids && MEM.ids.indexOf(id) >= 0); }
  function rememberRecentRoom(id) {
    var a = (memRead("recent") || []).filter(function (x) { return x !== id; });
    a.unshift(id); memWrite("recent", a.slice(0, 30));
  }
  function renderJoinBtn(r) {
    var b = $("room-join-btn"); if (!b) return;
    memLoad();
    b.classList.toggle("hidden", !r || !S.me || r.owner === S.me.id || (memSignedIn() && !MEM.ids) || isRoomMember(r.id));
  }
  function setRoomMember(rid, join) {
    return callEconomyApi("roomMember", { action: join ? "join" : "leave", roomId: rid }).then(function (res) {
      if (!res || !res.ok) { toast((res && res.error) || "تعذر تنفيذ العملية"); return false; }
      var a = (MEM.ids || []).filter(function (x) { return x !== rid; });
      if (join) a.unshift(rid);
      MEM.ids = a; MEM.at = Date.now(); memWrite("joined", a);
      toast(join ? "تم الانضمام إلى الغرفة ✅" : "تم مغادرة عضوية الغرفة");
      memRefreshUI(); return true;
    });
  }
  function openJoinSheet() {
    var r = getRoom(UI.roomId); if (!r) return;
    if (!memSignedIn()) { toast("سجّل الدخول الأول لكي تنضم للغرفة"); return; }
    openSheet('<div class="rv-join-sheet"><h3>انضم إلى غرفة</h3><div class="rv-join-photo">' +
      (r.roomPhoto ? '<img src="' + esc(r.roomPhoto) + '" alt="">' : "🎙️") + '</div><b>' + esc(r.name || "REAL VOICE") + '</b>' +
      '<p>بعد الانضمام ستجد الغرفة في تبويب «تم الانضمام» في الرئيسية.</p>' +
      '<button type="button" class="rv-join-go" id="rv-join-go">انضم</button></div>');
    var go = $("rv-join-go");
    go.onclick = function () {
      go.disabled = true;
      setRoomMember(r.id, true).then(function (ok) { if (ok) closeSheet(); else go.disabled = false; });
    };
  }

  function renderHome() {
    if (!S) return;
    memLoad();
    rkCards();
    var htab = UI.htab || "all", flags = $("home-flags");
    if (flags) flags.style.display = htab === "all" ? "" : "none";
    if (htab !== "all") {
      var ids = htab === "recent" ? (memRead("recent") || []) : (MEM.ids || []);
      var mineList = ids.map(function (id) { return getRoom(id); }).filter(Boolean);
      var info = $("home-flag-info"); if (info) info.style.display = "none";
      fillRooms("home-rooms", mineList);
      var box = $("home-rooms");
      if (box && !mineList.length && UI.roomsSynced) { box.__rvHtml = ""; box.innerHTML = '<div class="gift-showcase-empty">' + (htab === "recent" ? "الغرف الذي هتدخلها ستظهر هنا" : (memSignedIn() ? "بعد ما انضمتش لأي غرفة. ادخل غرفة واضغط على علامة البيت 🏠" : "سجّل الدخول لكي تنضم للغرف")) + '</div>'; }
      updateMyRoomCard();
      renderHomeBanners();
      return;
    }
    var q = (UI.query || "").trim().toLowerCase();
    var list = (S.rooms || []).filter(function (r) { return !r.priv; });
    if (q) list = list.filter(function (r) { return String(r.name || "").toLowerCase().indexOf(q) >= 0 || String(r.id).toLowerCase().indexOf(q) >= 0; });
    if (UI.filter === "popular") list = list.slice().sort(function (a, b) { return count(b) - count(a); });
    else if (UI.filter === "new") list = list.slice().sort(function (a, b) { return (b.created || b.t || 0) - (a.created || a.t || 0); });
    else if (UI.filter === "friends") list = list.filter(function (r) { return isFriendWith(r.owner) || getRoomParticipantIds(r).some(isFriendWith); });
    else if (UI.filter === "vip") list = list.filter(function (r) { return r.vip || r.cat === "vip"; });
    else if (UI.filter === "games") list = list.filter(function (r) { return r.cat === "games"; });
    /* الترتيب الافتراضي: الغرفة الأكتر مستخدمين فوق، ولو متساويين الأحدث الأول (فلتر "جديد" بيفضل بالأحدث) */
    if (UI.filter !== "new") list = list.slice().sort(function (a, b) { return (count(b) - count(a)) || ((b.created || b.t || 0) - (a.created || a.t || 0)); });
    renderFlagStrip(list);
    if (UI.country) list = list.filter(function (r) { return roomCountryCode(r) === UI.country; });
    var fi = $("home-flag-info");
    if (fi) {
      if (UI.country) { fi.style.display = ""; fi.innerHTML = "<span>" + flagEmoji(UI.country) + " غرف " + esc(countryName(UI.country)) + " <b>" + list.length + "</b></span><button type='button' id='hf-clear'>✕ عرض الكل</button>"; var hc = $("hf-clear"); if (hc) hc.onclick = function () { UI.country = ""; renderHome(); }; }
      else fi.style.display = "none";
    }
    fillRooms("home-rooms", list);
    if (UI.country && !list.length) { var hr = $("home-rooms"); if (hr) hr.innerHTML = "<div class='hf-empty'><div>" + flagEmoji(UI.country) + "</div>لا يوجد غرف من " + esc(countryName(UI.country)) + " الآن</div>"; }
    updateMyRoomCard();
    renderHomeBanners();
  }

  /* شريط الأعلام: بيعرض الدول الذي فيها غرف (بعددها) ثم الدول الشائعة، والضغط على علم بيفلتر الغرف */
  var FLAG_DEFAULTS = ["EG", "SA", "IQ", "JO", "KW", "AE", "QA", "BH", "OM", "LB", "SY", "PS", "MA", "DZ", "TN", "LY", "SD", "YE"];
  function renderFlagStrip(list) {
    var box = $("home-flags"); if (!box) return;
    var cnt = {};
    (S.rooms || []).forEach(function (r) { if (r.priv) return; var c = roomCountryCode(r); if (c && c !== "WW") cnt[c] = (cnt[c] || 0) + 1; });
    var codes = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
    FLAG_DEFAULTS.forEach(function (c) { if (codes.indexOf(c) < 0) codes.push(c); });
    if (UI.country && codes.indexOf(UI.country) < 0) codes.unshift(UI.country);
    var total = 0; Object.keys(cnt).forEach(function (k) { total += cnt[k]; });
    var h = "<button type='button' class='hf-chip hf-all" + (!UI.country ? " on" : "") + "' data-cc=''><span class='hf-fl'>🌍</span><span class='hf-n'>" + total + "</span></button>";
    codes.forEach(function (c) {
      h += "<button type='button' class='hf-chip" + (UI.country === c ? " on" : "") + (cnt[c] ? "" : " dim") + "' data-cc='" + c + "' title='" + esc(countryName(c)) + "'><span class='hf-fl'>" + flagEmoji(c) + "</span>" + (cnt[c] ? "<span class='hf-n'>" + cnt[c] + "</span>" : "") + "</button>";
    });
    var sc = box.scrollLeft; box.innerHTML = h; box.scrollLeft = sc;
    if (!box._hf) {
      box._hf = 1;
      box.addEventListener("click", function (e) {
        var b = e.target.closest(".hf-chip"); if (!b) return;
        var c = b.getAttribute("data-cc") || "";
        UI.country = (UI.country === c) ? "" : c;
        renderHome();
      });
    }
  }

  var rkcAt = 0, rkcPaint = {};
  function rkCards() { /* أول 3 في كل كارت (ترتيب اليوم) */
    Object.keys(rkcPaint).forEach(function (k) { rkcPaint[k](); });
    if (Date.now() - rkcAt < 60000 || !cloud.on || !UI.authReady || !$("rkc-wealth")) return;
    rkcAt = Date.now();
    ["wealth", "charm", "room"].forEach(function (k) {
      function load(p) { return callEconomyApi("rankings", { kind: k, period: p }).then(function (res) {
        if (res && res.ok && !(res.rows || []).length && p !== "m") return load(p === "d" ? "w" : "m");
        return res;
      }); }
      load("d").then(function (res) {
        if (!res || !res.ok) { rkcAt = Date.now() - 45000; return; }
        var top = (res.rows || []).slice(0, 3);
        function paintTop() {
          $("rkc-" + k).innerHTML = [0, 1, 2].map(function (i) {
            var x = top[i]; if (!x) return "<span></span>";
            if (k !== "room") return "<span>" + avatarHTML(resolveLiveUser(x.id), "") + "</span>";
            var r = getRoom(x.id) || {};
            return "<span>" + (r.roomPhoto ? '<img src="' + esc(r.roomPhoto) + '" alt="">' : "🎙️") + "</span>";
          }).join("");
        }
        rkcPaint[k] = paintTop; paintTop(); setTimeout(paintTop, 2500); /* بعد ما الأسماء والصور توصل */
      });
    });
  }
  function renderRooms() {
    if (!S) return;
    rkCards();
    var me = S.me.id;
    var list = (S.rooms || []).filter(function (r) {
      return UI.rfilter === "mine" ? (r.owner === me || (r.mods || []).indexOf(me) >= 0) : !r.priv;
    });
    fillRooms("rooms-list", list);
    updateMyRoomCard();
  }

  function personRow(id, extra) {
    var u = resolveLiveUser(id);
    return '<div class="glass" data-user="' + esc(id) + '" style="display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:8px;cursor:pointer">' +
      avatarHTML(u, "") + '<div style="flex:1;min-width:0"><b>' + esc(u.name) + '</b><div class="meta">' + (extra || "") + "</div></div></div>";
  }
  function relId(x) { return x && typeof x === "object" ? x.id || x.uid : x; }

  /* 📍 الغرفة الذي اليوزر قاعد فيها (لو موجود فعلاً جوه الغرفة) */
  function userRoomOf(id) {
    try {
      var rid = (cloud.roomIdxMap || {})[id]; if (!rid) return "";
      var r = getRoom(rid); return (r && inRoom(r, id)) ? rid : "";
    } catch (e) { return ""; }
  }
  /* ===== 📍 تتبع + نظام الأصدقاء والرسائل ===== */
  function roomNameOf(rid) { var r = getRoom(rid); return r ? String(r.name || r.title || "غرفة") : ""; }
  function followChip(id) {
    var rid = userRoomOf(id); if (!rid) return "";
    return '<button type="button" class="rv-follow" data-follow="' + esc(id) + '"><i></i><span>تتبع · ' + esc(roomNameOf(rid)) + '</span></button>';
  }
  function goFollow(id) {
    var rid = userRoomOf(id); if (!rid) { toast("غير موجود في غرفة الآن"); return; }
    closeInbox(); closeUserProfile(); if (UI.dmId) closeDM(); closeSheet();
    if (UI.roomId !== rid) openRoom(rid);
  }
  function qaBtn(act, id, label, cls) { return '<button type="button" class="rv-fr-btn ' + (cls || "") + '" data-qa="' + act + '" data-qid="' + esc(id) + '">' + label + '</button>'; }
  function friendCard(id, kind) {
    rvNeedProfiles([id]);
    var u = resolveLiveUser(id), h = "";
    if (kind === "req") h = qaBtn("acc", id, "✅ قبول") + qaBtn("rej", id, "رفض", "ghost");
    else if (kind === "sent" || hasSentFriendReq(id)) h = qaBtn("cancel", id, "إلغاء الطلب", "ghost");
    else if (isFriendWith(id)) h = qaBtn("dm", id, "💬 محادثة");
    else if (hasReceivedFriendReq(id)) h = qaBtn("acc", id, "✅ قبول");
    else h = qaBtn("add", id, "➕ إضافة");
    return '<div class="rv-fr" data-user="' + esc(id) + '"><span class="rv-fr-av" data-prof="' + esc(id) + '">' + avatarHTML(u, "") + (u.online ? "<em></em>" : "") + '</span>' +
      '<span class="rv-fr-main"><b>' + esc(u.name) + '</b><small>' + (u.online ? "متصل الآن" : "غير متصل") + '</small>' + followChip(id) + '</span><span class="rv-fr-acts">' + h + '</span></div>';
  }
  function bindQuickActs(box) {
    if (!box || box.__qaBound) return; box.__qaBound = true;
    box.addEventListener("click", function (e) {
      var t = e.target; if (!t.closest) return;
      if (t.closest("[data-sys]")) return sysOpenPage();
      var f = t.closest("[data-follow]"), b = t.closest("[data-qa]"), p = t.closest("[data-prof]"), row = t.closest("[data-user]");
      if (f) return goFollow(f.getAttribute("data-follow"));
      if (b) {
        var act = b.getAttribute("data-qa"), id = b.getAttribute("data-qid");
        if (act === "acc") acceptFriendRequest(id);
        else if (act === "rej") rejectFriendRequest(id);
        else if (act === "cancel") cancelFriendRequest(id);
        else if (act === "add") sendFriendRequest(id);
        else if (act === "dm") openDM(id);
        return;
      }
      if (p) return openUserProfile(p.getAttribute("data-prof"));
      if (row) { var uid2 = row.getAttribute("data-user"); if (isFriendWith(uid2)) openDM(uid2); else showUserSheet(uid2); }
    });
  }
  function byPresence(a, b) {
    function w(id) { return userRoomOf(id) ? 2 : (resolveLiveUser(id).online ? 1 : 0); }
    return w(b) - w(a) || String(resolveLiveUser(a).name || "").localeCompare(String(resolveLiveUser(b).name || ""), "ar");
  }
  function renderFriends() {
    if (!S) return;
    var box = $("friends-list"); if (!box) return;
    if (chatPageParts()) return renderMessages();
    var ids = [];
    if (UI.ftab === "friends") ids = (S.friends || []).map(relId).filter(function (k) { return !isBlockedEitherWay(k); }).sort(byPresence);
    else if (UI.ftab === "requests") ids = (S.requests || []).map(relId);
    else if (UI.ftab === "sent") ids = (S.sentReq || []).map(relId);
    else {
      var q = (UI.findQ || "").trim().toLowerCase();
      var all = Object.keys(cloud.usersMap || {}).filter(function (k) { return k !== S.me.id; });
      ids = q ? all.filter(function (k) { var u = resolveLiveUser(k); return String(u.name || "").toLowerCase().indexOf(q) >= 0 || String(u.specialId || "") === q; }).slice(0, 30) : [];
    }
    var kind = UI.ftab === "requests" ? "req" : UI.ftab === "sent" ? "sent" : "";
    box.innerHTML = ids.length ? ids.map(function (id) { return friendCard(id, kind); }).join("") : '<div class="gift-showcase-empty">لا يوجد شيء هنا بعد</div>';
    bindQuickActs(box);
  }

  var INBOX = { tab: "msg", html: "" };
  function unreadTotal() { var t = 0; Object.keys(S.unread || {}).forEach(function (k) { if (!isBlockedEitherWay(k)) t += Number(S.unread[k]) || 0; }); return t; }
  function closeInbox() { var el = $("rv-inbox"); if (el) el.remove(); INBOX.html = ""; }
  function openInbox() {
    if (!S || !S.me) return;
    closeInbox();
    var o = document.createElement("div"); o.id = "rv-inbox";
    o.innerHTML = '<div class="rvi-card"><div class="rvi-top"><b>الرسائل</b><button type="button" data-x="close">✕</button></div><div class="rvi-tabs"></div><div class="rvi-list"></div></div>';
    document.body.appendChild(o);
    o.addEventListener("click", function (e) {
      if (e.target === o || e.target.closest("[data-x]")) return closeInbox();
      var t = e.target.closest("[data-itab]"); if (t) { INBOX.tab = t.getAttribute("data-itab"); INBOX.html = ""; return renderInbox(); }
    });
    bindQuickActs(o.querySelector(".rvi-list"));
    INBOX.tab = "msg"; renderInbox();
  }
  function renderInbox() {
    var o = $("rv-inbox"); if (!o || !S) return;
    var n = unreadTotal() + sysUnread(), nr = (S.requests || []).length;
    var tabs = [["msg", "المحادثات", n], ["fr", "الأصدقاء", 0], ["req", "الطلبات", nr]].map(function (t) { return '<button type="button" data-itab="' + t[0] + '" class="' + (INBOX.tab === t[0] ? "on" : "") + '">' + t[1] + (t[2] ? "<i>" + t[2] + "</i>" : "") + "</button>"; }).join("");
    var h = "";
    if (INBOX.tab === "msg") {
      h = sysCardHTML() + (chatRows() || '<div class="rvi-empty">لا توجد رسائل بعد</div>');
    } else {
      var list = INBOX.tab === "fr" ? (S.friends || []).map(relId).filter(function (k) { return !isBlockedEitherWay(k); }).sort(byPresence) : (S.requests || []).map(relId);
      h = list.map(function (id) { return friendCard(id, INBOX.tab === "req" ? "req" : ""); }).join("") || '<div class="rvi-empty">' + (INBOX.tab === "fr" ? "لا يوجد أصدقاء بعد" : "لا توجد طلبات") + "</div>";
    }
    if (tabs + h === INBOX.html) return;
    INBOX.html = tabs + h;
    o.querySelector(".rvi-tabs").innerHTML = tabs; o.querySelector(".rvi-list").innerHTML = h;
  }
  function chatFollow() {
    var el = $("chat-follow"); if (!el) return;
    var h = UI.dmId ? followChip(UI.dmId) : "";
    if (el.getAttribute("data-h") !== h) { el.setAttribute("data-h", h); el.innerHTML = h; }
  }
  function socialRefresh() {
    if (!S || !S.me) return;
    var b = $("room-mail-n");
    if (b) { var n = unreadTotal() + sysUnread(); b.textContent = n > 99 ? "99+" : n; b.classList.toggle("hidden", !n); }
    renderInbox(); chatFollow();
  }

  /* ===== الملف الشخصي لأي مستخدم + حائط الهدايا ===== */
/* ===== 🏅 REAL VOICE badges: وكلاء الشحن + مستوى الثروة + الجاذبية (SVG/CSS بدون صور) ===== */
var RVB = (function () {
  var uid = 0;
  var CSS = ".rvb{--a:#1d4ed8;--b:#0b1f5c;--c:#7dd3fc;--t:#fff;display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 11px 0 4px;border-radius:999px;font:800 12px/1 RVFancy,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.2px;color:var(--t);background:linear-gradient(135deg,var(--a),var(--b));border:1.5px solid var(--c);box-shadow:0 2px 8px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.45);position:relative;overflow:hidden;white-space:nowrap;direction:ltr;vertical-align:middle;text-shadow:0 1px 2px rgba(0,0,0,.45)}" +
    ".rvb svg{width:19px;height:19px;flex:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.55))}" +
    ".rvb:after{content:'';position:absolute;top:0;bottom:0;left:0;width:38%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent);transform:translateX(-130%);animation:rvbShine 3.4s ease-in-out infinite}" +
    "@keyframes rvbShine{0%{transform:translateX(-130%)}55%,100%{transform:translateX(330%)}}" +
    ".rvb.ag{height:27px;padding:0 13px 0 5px;font-size:12.5px}.rvb.ag svg{width:22px;height:22px}" +
    ".rvb.lv,.rvb.ch{height:23px;padding:0 10px 0 3px;font-size:12.5px}" +
    ".pf2 .pf2-b.rvh,.up-badges .rvh{background:none!important;box-shadow:none!important;padding:0!important;border:0!important}" +
    ".rvb-bd{height:30px;width:auto;flex:none;vertical-align:middle}.pv-hb:has(>.rvb-bd){background:none!important;border:0!important;box-shadow:none!important;padding:0!important}" +
    ".rvb-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}" +
    ".rvb-img{height:var(--h,38px);width:auto;flex:none;vertical-align:middle}.rvb-img.s{--h:26px}.rvb-img.h{--h:38px}.rvb-img.l{--h:48px}.pv-hb:has(>.rvb-img){background:none!important;border:0!important;box-shadow:none!important;padding:0!important}";
  function ensure() {
    try {
      if (document.getElementById("rvb-css")) return;
      var s = document.createElement("style"); s.id = "rvb-css"; s.textContent = CSS; document.head.appendChild(s);
    } catch (e) { /* */ }
  }
  function g(id, c1, c2) { return "<linearGradient id='" + id + "' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + c1 + "'/><stop offset='1' stop-color='" + c2 + "'/></linearGradient>"; }
  /* أيقونات 24x24 */
  function icoCoin() { var i = "rc" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, "#fff3a3", "#f59e0b") + "</defs><circle cx='12' cy='12' r='10.5' fill='url(#" + i + ")' stroke='#b45309' stroke-width='1.2'/><circle cx='12' cy='12' r='7.4' fill='none' stroke='#b45309' stroke-width='1' opacity='.7'/><path d='M12 6.6v10.8M14.6 9.2c-.5-.9-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2 0 2.8 5.4 1.3 5.4 4.1 0 1.2-1.2 2-2.8 2-1.2 0-2.3-.5-2.8-1.5' fill='none' stroke='#92400e' stroke-width='1.5' stroke-linecap='round'/></svg>"; }
  function icoShieldCoin() { var i = "rs" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, "#fde68a", "#d97706") + "</defs><path d='M12 1.8l8.6 3v6.2c0 5.2-3.6 9.3-8.6 11.2C7 20.3 3.4 16.2 3.4 11V4.8z' fill='url(#" + i + ")' stroke='#92400e' stroke-width='1.2'/><path d='M12 6l1.7 3.5 3.8.5-2.8 2.6.7 3.8L12 14.6 8.6 16.4l.7-3.8-2.8-2.6 3.8-.5z' fill='#fff7d6' stroke='#b45309' stroke-width='.8'/></svg>"; }
  function icoCrown() { var i = "rk" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, "#fff3a3", "#eab308") + "</defs><path d='M2.5 8l4.6 4 4.9-7 4.9 7 4.6-4-1.8 11H4.3z' fill='url(#" + i + ")' stroke='#a16207' stroke-width='1.2' stroke-linejoin='round'/><circle cx='12' cy='4.6' r='1.5' fill='#fff7d6' stroke='#a16207' stroke-width='.8'/><circle cx='2.5' cy='8' r='1.3' fill='#fff7d6' stroke='#a16207' stroke-width='.8'/><circle cx='21.5' cy='8' r='1.3' fill='#fff7d6' stroke='#a16207' stroke-width='.8'/></svg>"; }
  function icoGem(c1, c2) { var i = "rg" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, c1, c2) + "</defs><path d='M6.5 3h11l4.5 6L12 22 2 9z' fill='url(#" + i + ")' stroke='rgba(255,255,255,.85)' stroke-width='1.1' stroke-linejoin='round'/><path d='M2 9h20M9 3l-2 6 5 13M15 3l2 6-5 13' fill='none' stroke='rgba(255,255,255,.7)' stroke-width='.8'/></svg>"; }
  function icoFlame() { var i = "rf" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, "#fde047", "#dc2626") + "</defs><path d='M12 1.5c.6 3.3 3.2 4.8 4.9 7.4 2.2 3.3 1.5 8.1-1.7 10.7-2 1.6-5 1.8-7.2.4-3-1.9-3.7-6-1.5-9 .5 1.5 1.3 2.3 2.2 2.6C8.3 9.2 9.7 4.7 12 1.5z' fill='url(#" + i + ")' stroke='#7f1d1d' stroke-width='1'/><path d='M12 12.5c1.7 1.6 2.4 3 1.6 4.6-.8 1.5-3.2 1.5-3.9 0-.6-1.3.1-2.6 1.1-3.5.2.7.6 1 1.2 1 0-.7 0-1.4 0-2.1z' fill='#fff7c2'/></svg>"; }
  function icoShield(c1, c2, gem) { var i = "rv" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, c1, c2) + "</defs><path d='M12 1.6l8.8 3.2v6.4c0 5.3-3.7 9.4-8.8 11.2-5.1-1.8-8.8-5.9-8.8-11.2V4.8z' fill='url(#" + i + ")' stroke='rgba(255,255,255,.9)' stroke-width='1.3'/><path d='M12 5.2l5.6 2v3.9c0 3.4-2.3 6.1-5.6 7.4-3.3-1.3-5.6-4-5.6-7.4V7.2z' fill='rgba(0,0,0,.28)'/><path d='M12 7.8l2.4 3.4L12 15.6 9.6 11.2z' fill='" + gem + "' stroke='rgba(255,255,255,.9)' stroke-width='.7'/></svg>"; }
  function icoHeart(c1, c2) { var i = "rh" + (++uid); return "<svg viewBox='0 0 24 24'><defs>" + g(i, c1, c2) + "</defs><path d='M12 21.5C5 16.4 2 12.9 2 8.9 2 6 4.2 3.8 7 3.8c1.9 0 3.7 1 5 2.8 1.3-1.8 3.1-2.8 5-2.8 2.8 0 5 2.2 5 5.1 0 4-3 7.5-10 12.6z' fill='url(#" + i + ")' stroke='rgba(255,255,255,.9)' stroke-width='1.3'/><path d='M7 8.2c.4-1.1 1.3-1.7 2.3-1.7' fill='none' stroke='rgba(255,255,255,.85)' stroke-width='1.4' stroke-linecap='round'/></svg>"; }
  function pill(cls, vars, icon, text) {
    var st = ""; for (var k in vars) st += "--" + k + ":" + vars[k] + ";";
    return "<span class='rvb " + cls + "' style='" + st + "'>" + icon + "<span>" + text + "</span></span>";
  }
  /* 5 أشكال لوكيل الشحن/بايع العملات */
  var AGENTS = [
    { key: "seller", name: "Coins Seller" },
    { key: "agent", name: "Charge Agent" },
    { key: "royal", name: "Royal Agent" },
    { key: "diamond", name: "Diamond Agent" },
    { key: "legend", name: "Legend Agent" }
  ];
  function agent(key) {
    ensure();
    switch (key) {
      case "agent": return pill("ag", { a: "#fde68a", b: "#d97706", c: "#fff3a3", t: "#3b2200" }, icoShieldCoin(), "Charge Agent");
      case "royal": return pill("ag", { a: "#7e22ce", b: "#2e0a55", c: "#f5d060", t: "#fff" }, icoCrown(), "Royal Agent");
      case "diamond": return pill("ag", { a: "#22d3ee", b: "#0b4f7a", c: "#e0f9ff", t: "#fff" }, icoGem("#ffffff", "#38bdf8"), "Diamond Agent");
      case "legend": return pill("ag", { a: "#dc2626", b: "#1a0505", c: "#fbbf24", t: "#ffe9a8" }, icoFlame(), "Legend Agent");
      default: return pill("ag", { a: "#2563eb", b: "#0b1f5c", c: "#7dd3fc", t: "#fff" }, icoCoin(), "Coins Seller");
    }
  }
  var BD_IMG = "https://res.cloudinary.com/plxoihz0/image/upload/v1797394506/file_00000000b25c8210abe87022a46cfbaa.png";
  function bd() { ensure(); return "<img class='rvb-bd' src='" + BD_IMG + "' alt='BD'>"; }
  function gm() { ensure(); return pill("ag", { a: "#f59e0b", b: "#78350f", c: "#fde68a", t: "#fff" }, icoCrown(), "مدير عام"); }
  var ROLE_IMG = { sa: ["https://klwdkwd26-bot.github.io/server-server.js/rv-629f58d344.gif", "Super Admin"], ag: ["https://klwdkwd26-bot.github.io/server-server.js/rv-04981153a4.gif", "Agency"], host: ["https://klwdkwd26-bot.github.io/server-server.js/rv-3333a41746.gif", "Host"] };
  function role(k, size) { ensure(); var r = ROLE_IMG[k]; return "<img class='rvb-img " + (size || "m") + "' src='" + r[0] + "' alt='" + r[1] + "'>"; }
  function admin() { ensure(); return pill("ag", { a: "#3b82f6", b: "#1e3a8a", c: "#bfdbfe", t: "#fff" }, icoShield("#60a5fa", "#1d4ed8", "#e0f2fe"), "Admin"); }
  /* مستوى الثروة: درع بجوهرة، اللون يتغير حسب المدى */
  var LV = [[95, "#fff1a8", "#f59e0b", "#e11d48", "#ffd7e0"], [80, "#fb7185", "#9f1239", "#ef4444", "#ffe4e6"], [60, "#c084fc", "#581c87", "#a855f7", "#f3e8ff"],
    [45, "#60a5fa", "#1e3a8a", "#38bdf8", "#e0f2fe"], [30, "#34d399", "#065f46", "#10b981", "#d1fae5"], [20, "#fde047", "#a16207", "#f59e0b", "#fef9c3"],
    [10, "#e5e7eb", "#6b7280", "#9ca3af", "#ffffff"], [0, "#f0a35e", "#7a3f12", "#cd7f32", "#ffedd5"]];
  function tier(list, n) { for (var i = 0; i < list.length; i++) if (n >= list[i][0]) return list[i]; return list[list.length - 1]; }
  function level(n) {
    ensure(); n = Math.max(0, Math.floor(Number(n) || 0)); var t = tier(LV, n);
    return pill("lv", { a: t[3], b: t[2], c: t[1], t: "#fff" }, icoShield(t[1], t[2], t[4]), n);
  }
  /* الجاذبية: قلب بجوهرة */
  var CH = [[80, "#fff1a8", "#f59e0b", "#fbbf24"], [60, "#f0abfc", "#a21caf", "#d946ef"], [40, "#fb7185", "#be123c", "#e11d48"], [20, "#f9a8d4", "#be185d", "#ec4899"], [0, "#fbcfe8", "#db2777", "#f472b6"]];
  function charm(n) {
    ensure(); n = Math.max(0, Math.floor(Number(n) || 0)); var t = tier(CH, n);
    return pill("ch", { a: t[3], b: t[2], c: t[1], t: "#fff" }, icoHeart(t[1], t[2]), n);
  }
  return { role: role, agent: agent, bd: bd, gm: gm, admin: admin, level: level, charm: charm, AGENTS: AGENTS, ensure: ensure };
})();
function bdBadgeOf(id) { try { var v = ((cloud && cloud.bdBadges) || {})[id]; return v === true || Number(v) > Date.now(); } catch (e) { return false; } }
function roleBadgeOf(id, k) { try { var v = ((cloud && cloud.roleBadges) || {})[id]; return !!(v && v[k] === true); } catch (e) { return false; } }
/* شارات Super Admin / Agency / Host (صور متحركة) — بمقاسات s و m و l حسب المكان */
function roleBadgesHTML(id, size, wrap) {
  var o = "";
  ["sa", "ag", "host"].forEach(function (k) { if (roleBadgeOf(id, k) && !badgeHidden(id, k)) { var h = RVB.role(k, size); o += wrap ? "<span class='pv-hb'>" + h + "</span>" : h; } });
  return o;
}
function gmBadgeOf(id) { try { return ((cloud && cloud.gmBadges) || {})[id] === true; } catch (e) { return false; } }
function agentBadgeOf(id) { try { return ((cloud && cloud.agentBadges) || {})[id] || ""; } catch (e) { return ""; } }
  /* 🏅 الشارة المخصصة (من لوحة التحكم): صورة صغيرة بالحجم الذي اتحدد للنوع */
  /* إخفاء الشارات من البروفايل (الشارة نفسها تفضل عند الإدارة) */
  function badgeHidden(id, key) { var h = ((cloud && cloud.badgeHideMap) || {})[id] || {}; return !!h[key]; }
  async function setBadgeHide(key, hide) {
    if (!S || !S.me || !cloud.on || !cloud.db || UI.isGuest) { toast('سجّل الدخول لتعديل الشارات'); return; }
    try {
      await cloud.db.ref("userBadgeHide/" + S.me.id + "/" + key).set(hide ? true : null);
      cloud.badgeHideMap = Object.assign({}, cloud.badgeHideMap || {});
      var mine = Object.assign({}, cloud.badgeHideMap[S.me.id] || {});
      if (hide) mine[key] = true; else delete mine[key];
      cloud.badgeHideMap[S.me.id] = mine;
      renderBadgeBag(); renderProfile();
      toast(hide ? 'اتخفت الشارة من البروفايل' : 'الشارة ظهرت في البروفايل آخر');
    } catch (e) { toast('تعذر تحديث الشارة'); }
  }
  function vipBadgeHTML(id) {
    var lv = getEffectiveVip(resolveLiveUser(id));
    return lv >= 1 && lv <= 8 ? "<img class='rv-ub' src='vip/badge" + lv + ".webp' alt='VIP" + lv + "' style='height:30px;width:auto'>" : "";
  }
  function ubBadgeHTML(id) { return vipBadgeHTML(id) + customBadgeHTML(id); }
  function customBadgeHTML(id) {
    try {
      var ty = ((cloud && cloud.userBadges) || {})[id]; if (!ty) return "";
      var b = (cloud.badgeTypes || {})[ty]; if (!b || !b.url) return "";
      var sz = Math.max(12, Math.min(64, Number(b.size) || 22));
      return "<img class='rv-ub' src='" + esc(b.url) + "' alt='" + esc(b.name || "") + "' style='height:" + sz + "px;width:auto' onerror=\"this.style.display='none'\">";
    } catch (e) { return ""; }
  }

  function ensureUserPageStyle() {
    if ($("up-style")) return;
    var st = document.createElement("style"); st.id = "up-style";
    st.textContent =
      "#up-page{position:fixed;inset:0;z-index:245;background:var(--bg,#070910);color:var(--text,#fff);display:none;flex-direction:column;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(24px + var(--safe-bot,0px))}" +
      "#up-page.open{display:flex}" +
      ".up-hero{position:relative;padding:calc(14px + var(--safe-top,0px)) 16px 18px;background:linear-gradient(160deg,var(--brand,#7c3aed),var(--brand-2,#db2777));background-size:cover;background-position:center}" +
      ".up-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.15),rgba(0,0,0,.55));pointer-events:none}" +
      ".up-hero>*{position:relative;z-index:1}" +
      ".up-bar{display:flex;align-items:center;justify-content:space-between}" +
      ".up-x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.35);color:#fff;font-size:18px;font-weight:800}" +
      ".up-who{display:flex;align-items:center;gap:14px;margin-top:14px}" +
      ".up-who .avatar{width:84px;height:84px;border-radius:50%;font-size:26px;flex:0 0 auto}" +
      ".up-nm{font-size:21px;font-weight:900;display:flex;align-items:center;gap:6px;flex-wrap:wrap}" +
      ".up-id{display:inline-flex;align-items:center;gap:5px;margin-top:6px;border:0;border-radius:999px;padding:4px 10px;background:rgba(0,0,0,.35);color:#fff;font:inherit;font-size:12.5px;font-weight:700}" +
      ".up-badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}" +
      ".up-b{border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800;background:rgba(255,255,255,.2);color:#fff;backdrop-filter:blur(4px)}" +
      ".up-b.ad{background:#2563eb}.up-b.vip{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#3b2300}.up-b.vf{background:#10b981}" +
      ".up-bio{margin:14px 16px 0;font-size:14px;line-height:1.7;color:var(--muted,#9aa3b5)}" +
      ".up-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 16px 0}" +
      ".up-st{border-radius:14px;background:var(--card-2,#192034);border:1px solid var(--line,rgba(255,255,255,.08));padding:11px 4px;text-align:center}" +
      ".up-st b{display:block;font-size:18px}.up-st span{font-size:12px;color:var(--muted,#9aa3b5)}" +
      ".up-wal{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 16px 0}" +
      ".up-wc{border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:4px;font-weight:800}" +
      ".up-wc b{font-size:26px}.up-wc span{font-size:13px;opacity:.85}" +
      ".up-wc.c{background:linear-gradient(135deg,#fde68a,#f59e0b);color:#3b2300}.up-wc.d{background:linear-gradient(135deg,#a7f3d0,#38bdf8);color:#04283a}" +
      ".up-act{display:flex;gap:8px;margin:14px 16px 0}" +
      ".up-act button{flex:1;border:0;border-radius:14px;padding:12px 6px;font:inherit;font-size:14px;font-weight:800;color:#fff;background:var(--card-2,#192034)}" +
      ".up-act button.pri{background:linear-gradient(135deg,var(--brand,#7c3aed),var(--brand-2,#db2777))}" +
      ".up-sec{display:flex;align-items:center;justify-content:space-between;margin:20px 16px 10px}" +
      ".up-sec h3{margin:0;font-size:17px}.up-cnt{border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;background:rgba(251,191,36,.18);color:#fbbf24}" +
      ".up-wall{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 12px}" +
      ".up-g{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px 8px;border-radius:14px;background:var(--card-2,#192034);border:1px solid var(--line,rgba(255,255,255,.08));text-align:center}" +
      ".up-g .q{position:absolute;top:5px;left:5px;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:900;background:#ef4444;color:#fff}" +
      ".up-g .e{height:54px;display:flex;align-items:center;justify-content:center;font-size:38px;line-height:1}.up-g .e img{max-width:58px;max-height:54px;object-fit:contain}" +
      ".up-g .n{font-size:12px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".up-empty{grid-column:1/-1;text-align:center;color:var(--muted,#9aa3b5);padding:30px 0;font-size:14px}";
    document.head.appendChild(st);
  }

  function getGiftWallItems(u) {
    var rg = u && u.receivedGifts && typeof u.receivedGifts === "object" ? u.receivedGifts : {}, maps = getGiftMaps();
    return Object.keys(rg).map(function (k) {
      var v = rg[k], isObj = v && typeof v === "object";
      var cnt = isObj ? Number(v.count || v.qty || v.n || 0) : Number(v || 0);
      var g = maps.byId[k] || maps.byEmoji[k] || (isObj ? v : null) || {};
      return { e: g.e || g.emoji || "🎁", n: g.n || g.name || "", image: g.image || "", c: cnt, p: Number(g.p) || 0 };
    }).filter(function (x) { return x.c > 0; }).sort(function (a, b) { return (b.p * b.c) - (a.p * a.c) || b.c - a.c; });
  }

  function closeUserProfile() {
    var pg = $("up-page"); if (pg) pg.classList.remove("open");
    UI.upId = null; if (UI.upTimer) { clearInterval(UI.upTimer); UI.upTimer = null; }
  }

  /* ===== بروفايل المستخدم — تصميم بنفسجي 3D + تتبع الغرفة ===== */
  function pvShort(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return String(Math.floor(n));
  }
  function roomOfUser(id) {
    var l = (S && S.rooms) || [];
    for (var i = 0; i < l.length; i++) if (inRoom(l[i], id)) return l[i];
    return null;
  }
  function pvRoomChip(id, u) {
    var r = roomOfUser(id);
    if (!r) return "";
    var fem = u && u.gender === "\u0623\u0646\u062b\u0649";
    var thumb = r.roomPhoto ? "<img src='" + esc(r.roomPhoto) + "' alt=''>" : "<span>\ud83c\udf99\ufe0f</span>";
    var priv = !!r.priv;
    return "<button type='button' class='pv-room' id='pv-room' data-rid='" + esc(r.id) + "'>" +
      "<span class='pv-room-th'>" + thumb + "</span>" +
      "<span class='pv-room-tx'><b>" + (priv ? "\u063a\u0631\u0641\u0629 \u062e\u0627\u0635\u0629" : esc(r.name || "REAL VOICE")) + "</b>" +
      "<small>" + (fem ? "\u0647\u064a \u0641\u064a \u0627\u0644\u063a\u0631\u0641\u0629" : "\u0647\u0648 \u0641\u064a \u0627\u0644\u063a\u0631\u0641\u0629") + " \u2022 \u0627\u0636\u063a\u0637 \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645</small></span>" +
      "<span class='pv-eq'><i></i><i></i><i></i></span></button>";
  }
  function pvUpdateRoomChip() {
    var id = UI.upId, pg = $("up-page"); if (!id || !pg || !pg.classList.contains("open")) return;
    var box = $("pv-room-box"); if (!box) return;
    var html = pvRoomChip(id, resolveLiveUser(id));
    if (box.__h !== html) { box.innerHTML = html; box.__h = html; pvBindRoom(); }
  }
  function pvBindRoom() {
    var b = $("pv-room"); if (!b) return;
    b.onclick = function () {
      var rid = b.getAttribute("data-rid"), r = getRoom(rid); if (!r) return;
      if (r.priv && !isRoomModOrOwner(r, S.me.id)) { toast("\u0647\u0630\u0647 \u063a\u0631\u0641\u0629 \u062e\u0627\u0635\u0629"); return; }
      closeUserProfile(); openRoom(rid);
    };
  }
  function ensurePvStyle() {
    if ($("pv-style")) return;
    var st = document.createElement("style"); st.id = "pv-style";
    st.textContent = [
      "#up-page{background:#0b0519!important;padding-bottom:0!important}",
      ".pv-hero{position:relative;height:52vh;min-height:360px;max-height:520px;background:linear-gradient(160deg,#5b21b6,#2e1065 60%,#0b0519);background-size:cover;background-position:center top;flex:0 0 auto}",
      ".pv-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,6,50,.35) 0%,rgba(20,6,50,0) 30%,rgba(20,6,50,.15) 55%,rgba(14,6,36,.92) 100%);pointer-events:none}",
      ".pv-hero>*{position:absolute;z-index:2}",
      ".pv-top{left:0;right:0;top:calc(10px + var(--safe-top,0px));display:flex;justify-content:space-between;padding:0 12px}",
      ".pv-ib{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(40,16,90,.55);backdrop-filter:blur(8px);color:#fff;font-size:18px;font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35)}",
      "#pv-room-box{left:0;top:30%;max-width:78%}",
      ".pv-room{display:flex;align-items:center;gap:9px;border:0;color:#fff;font:inherit;padding:7px 12px 7px 8px;border-radius:0 999px 999px 0;background:linear-gradient(135deg,rgba(124,58,237,.92),rgba(59,18,140,.92));box-shadow:0 8px 22px rgba(80,30,200,.55),inset 0 1px 0 rgba(255,255,255,.4);backdrop-filter:blur(6px);animation:pvSlide .45s ease-out}",
      "@keyframes pvSlide{from{transform:translateX(-60%);opacity:0}to{transform:none;opacity:1}}",
      ".pv-room-th{width:40px;height:40px;border-radius:12px;overflow:hidden;flex:0 0 auto;background:#1e0b4a;display:flex;align-items:center;justify-content:center;border:1.5px solid rgba(255,255,255,.55)}",
      ".pv-room-th img{width:100%;height:100%;object-fit:cover}",
      ".pv-room-tx{display:flex;flex-direction:column;text-align:right;min-width:0}.pv-room-tx b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}.pv-room-tx small{font-size:10.5px;opacity:.85}",
      ".pv-eq{display:flex;align-items:flex-end;gap:2px;height:16px}.pv-eq i{width:3px;background:#a5f3fc;border-radius:2px;animation:pvEq .8s ease-in-out infinite}.pv-eq i:nth-child(1){height:60%}.pv-eq i:nth-child(2){height:100%;animation-delay:.2s}.pv-eq i:nth-child(3){height:45%;animation-delay:.4s}",
      "@keyframes pvEq{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}",
      ".pv-av{right:18px;top:36%}",
      ".pv-av .avatar{width:96px!important;height:96px!important;min-width:96px!important;border-radius:50%!important;border:3px solid #fff!important;box-shadow:0 0 0 3px #8b5cf6,0 10px 26px rgba(124,58,237,.7),0 0 30px rgba(168,85,247,.6)!important;overflow:visible}",
      ".pv-av .avatar>.avatar-photo{width:100%;height:100%;border-radius:50%;object-fit:cover}",
      ".pv-on{position:absolute;left:4px;bottom:4px;width:18px;height:18px;border-radius:50%;background:#22c55e;border:3px solid #fff;box-shadow:0 0 10px #22c55e;z-index:7}.pv-on.off{background:#94a3b8;box-shadow:none}",
      ".pv-info{right:16px;left:16px;bottom:14px;text-align:right}",
      ".pv-nm{font-size:25px;font-weight:900;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.7);line-height:1.2;word-break:break-word}",
      ".pv-row{display:flex;align-items:center;gap:7px;justify-content:flex-start;flex-wrap:wrap;margin-top:8px;direction:rtl}",
      ".pv-pill{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:800;color:#fff;background:rgba(255,255,255,.18);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.22)}",
      ".pv-pill.f{background:linear-gradient(135deg,#ec4899,#f472b6)}.pv-pill.m{background:linear-gradient(135deg,#3b82f6,#60a5fa)}",
      ".pv-id{border:0;font:inherit;cursor:pointer;background:rgba(0,0,0,.35)}",
      ".pv-lv{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap;direction:rtl}.pv-lv .rvb{transform:scale(.9);transform-origin:right center}",
      ".pv-sheet{position:relative;z-index:3;margin-top:-22px;border-radius:28px 28px 0 0;padding:16px 14px calc(104px + var(--safe-bot,0px));background:linear-gradient(180deg,#2b1166 0%,#170a3a 38%,#0b0519 100%);border-top:1.5px solid rgba(196,160,255,.55);box-shadow:0 -10px 34px rgba(124,58,237,.45)}",
      ".pv-stats{display:grid;grid-template-columns:repeat(4,1fr);border-radius:20px;padding:12px 4px;background:linear-gradient(160deg,rgba(139,92,246,.5),rgba(76,29,149,.55));border:1px solid rgba(196,160,255,.45);box-shadow:0 10px 22px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.35),inset 0 -8px 16px rgba(30,8,80,.5)}",
      ".pv-st{text-align:center;border-left:1px solid rgba(255,255,255,.14)}.pv-st:last-child{border-left:0}.pv-st b{display:block;color:#fff;font-size:20px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.45)}.pv-st span{font-size:11.5px;color:#d8c8ff}",
      ".pv-bio{margin:14px 4px 0;font-size:13.5px;line-height:1.7;color:#cdbdf2;text-align:right}",
      ".pv-cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;perspective:700px}",
      ".pv-card{position:relative;height:92px;border-radius:18px;padding:10px 12px;overflow:hidden;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;color:#fff;transform:rotateX(5deg);box-shadow:0 14px 22px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -10px 18px rgba(0,0,0,.3);border:1.5px solid rgba(255,255,255,.35)}",
      ".pv-card.vip{background:linear-gradient(135deg,#7e22ce,#3b0764 70%,#a855f7)}.pv-card.rich{background:linear-gradient(135deg,#2563eb,#1e3a8a 70%,#60a5fa)}",
      ".pv-card::before{content:'';position:absolute;left:8px;top:50%;transform:translateY(-50%);font-size:50px;line-height:1;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}",
      ".pv-card.vip::before{content:'\\1F451'}.pv-card.rich::before{content:'\\1F48E'}",
      ".pv-card::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.25) 48%,transparent 62%);transform:translateX(-120%);animation:pvShine 4s ease-in-out infinite}",
      "@keyframes pvShine{0%{transform:translateX(-120%)}50%,100%{transform:translateX(120%)}}",
      ".pv-card small{font-size:12.5px;font-weight:800;color:#f3e8ff}.pv-card b{font-size:30px;font-weight:900;line-height:1.1;text-shadow:0 3px 8px rgba(0,0,0,.5)}",
      ".pv-h{display:flex;justify-content:space-between;align-items:center;margin:20px 4px 10px;color:#fff;font-size:16px;font-weight:900}.pv-h span{font-size:12px;font-weight:700;color:#c4b5fd}",
      ".pv-hon{display:flex;gap:8px;flex-wrap:wrap;direction:rtl;margin:0 4px}",
      ".pv-hb{display:flex;align-items:center;justify-content:center;min-width:38px;height:38px;padding:0 8px;border-radius:12px;font-size:12px;font-weight:800;color:#fff;background:linear-gradient(160deg,rgba(139,92,246,.6),rgba(59,18,140,.7));border:1px solid rgba(196,160,255,.5);box-shadow:0 5px 10px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.4)}",
      ".pv-car{display:flex;align-items:center;gap:12px;margin:0 4px;padding:10px;border-radius:18px;background:linear-gradient(160deg,rgba(139,92,246,.35),rgba(30,8,80,.6));border:1px solid rgba(196,160,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}",
      ".pv-car img,.pv-car video{width:112px;height:72px;object-fit:cover;border-radius:12px;box-shadow:0 8px 16px rgba(0,0,0,.45)}.pv-car b{color:#fff;font-size:14px}",
      ".pv-empty{text-align:center;color:#a99bd0;padding:18px 0;font-size:13px}",
      ".pv-wall{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}",
      "#up-page .up-g{background:linear-gradient(160deg,rgba(139,92,246,.35),rgba(30,8,80,.6));border:1px solid rgba(196,160,255,.3)}#up-page .up-g .n{color:#ede9fe}",
      ".pv-bar{position:fixed;left:0;right:0;bottom:0;z-index:5;display:flex;gap:10px;padding:12px 14px calc(14px + var(--safe-bot,0px));background:linear-gradient(180deg,rgba(11,5,25,0),rgba(11,5,25,.96) 40%)}",
      ".pv-btn{flex:1;height:52px;border:0;border-radius:26px;font:inherit;font-size:16px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:8px;color:#fff;box-shadow:0 10px 20px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.4),inset 0 -5px 10px rgba(0,0,0,.25);transition:transform .12s}.pv-btn:active{transform:translateY(2px) scale(.98)}",
      ".pv-badges{display:flex;gap:6px;flex-wrap:wrap;align-items:center;min-height:40px;margin-top:6px;direction:rtl}.pv-badges .rv-ub-w{margin-inline-start:auto}.pv-badges .rv-ub{zoom:.78}",
      "#up-page{background:#fff!important}.pv-sheet{background:#fff;border-top:0;box-shadow:0 -8px 24px rgba(91,33,182,.2)}",
      ".pv-stats{background:linear-gradient(160deg,#f6f1ff,#e9deff);border:1px solid #d6c2ff;box-shadow:none}.pv-st{border-left-color:#d6c2ff}.pv-st b{color:#2e1065;text-shadow:none}.pv-st span{color:#7c6aa6}",
      ".pv-bio{color:#5b4b80}.pv-h{color:#2e1065}.pv-h span{color:#7c3aed}.pv-empty{color:#8b76b8}.pv-car{background:#f6f1ff;border-color:#d6c2ff;box-shadow:none}.pv-car b{color:#2e1065}",
      "#up-page .up-g{background:#f6f1ff;border-color:#d6c2ff}#up-page .up-g .n{color:#2e1065}#up-page .up-g .q{color:#6d28d9}.pv-bar{background:linear-gradient(180deg,rgba(255,255,255,0),#fff 40%)}",
      ".pv-btn.fol{background:linear-gradient(135deg,#a855f7,#6d28d9)}.pv-btn.fol.on{background:linear-gradient(135deg,#475569,#1e293b)}.pv-btn.msg{background:linear-gradient(135deg,#c4b5fd,#8b5cf6);color:#2e1065}.pv-btn.gift{background:linear-gradient(135deg,#f472b6,#a855f7)}",
      "#up-page .pv-cards{grid-template-columns:repeat(2,minmax(0,1fr))}#up-page .pv-card.charm-level{background:linear-gradient(135deg,#711b78,#260d3c);border:1px solid #f0a5ef;color:#fff}#up-page .pv-card em{display:block;font-size:11px;font-style:normal;opacity:.8;margin-top:4px}.rv-level-intro{padding:14px;border-radius:16px;background:#24133b;color:#f5e8ff;line-height:1.8;margin-bottom:14px}.rv-level-card{padding:17px;border-radius:20px;margin:12px 0;color:#fff;border:1px solid rgba(255,215,120,.55);box-shadow:0 8px 22px #0005}.rv-level-card.wealth{background:linear-gradient(135deg,#173e83,#071a45)}.rv-level-card.charm{background:linear-gradient(135deg,#711b78,#260d3c)}.rv-level-head{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:17px}.rv-level-card strong{display:block;font-size:27px;margin-top:12px}.rv-level-card small{display:block;opacity:.85;margin-top:5px}.rv-level-track{height:10px;border-radius:99px;background:#ffffff30;overflow:hidden;margin-top:12px}.rv-level-track i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#e4b84c,#fff1a7)}.rv-level-card.charm .rv-level-track i{background:linear-gradient(90deg,#f472d0,#ffd6f6)}.wl-wrap.charm{border-color:#a94aa5}"
    ].join("");
    document.head.appendChild(st);
  }

  /* قوايم المتابعة/المعجبين/الأصدقاء: الضغط على أي شخص يفتح بروفايله */
  document.addEventListener("click", function (e) {
    var row = e.target.closest && e.target.closest("#pf-social-tab-list [data-user]");
    if (!row) return;
    openUserProfile(row.getAttribute("data-user"));
    var up = document.getElementById("up-page"); if (up) up.style.zIndex = "10001";
  });
  (function () { var st = document.createElement("style"); st.textContent = "#pf-social-tab-list b{color:#fff}"; document.head.appendChild(st); })();
  function openUserProfile(id) {
    setTimeout(function () { try { if (window.RVCB) window.RVCB.banner(id); } catch (e) { /* */ } }, 120);
    if (!S || !S.me || !id) return;
    ensureUserPageStyle(); ensurePvStyle(); try { RVB.ensure(); } catch (e) { /* */ }
    var pg = $("up-page");
    if (!pg) { pg = document.createElement("div"); pg.id = "up-page"; document.body.appendChild(pg); }
    var me = S.me.id, mine = id === me, u = resolveLiveUser(id), r = UI.roomId ? getRoom(UI.roomId) : null;
    UI.upId = id;
    var img = /^(https?:|data:image\/)/.test(String(u.coverPhoto || "")) ? u.coverPhoto : (/^(https?:|data:image\/)/.test(String(u.photo || "")) ? u.photo : "");
    var cov = img ? " style='background-image:url(\"" + esc(img) + "\")'" : "";
    var lvl = computeLevelFromXp(u.xp || 0), ch = getCharmLevel(u.charm || 0), vip = getEffectiveVip(u);
    var agb = agentBadgeOf(id), fem = u.gender === "\u0623\u0646\u062b\u0649";
    pvLayoutStyle();
    var hon = "";
    var ubh = badgeHidden(id, "custom") ? "" : ubBadgeHTML(id); if (ubh) hon += "<span class='pv-hb rv-ub-w'>" + ubh + "</span>";
    if (agb && !badgeHidden(id, "agent")) hon += "<span class='pv-hb'>" + RVB.agent(agb) + "</span>";
    if (gmBadgeOf(id) && !badgeHidden(id, "gm")) hon += "<span class='pv-hb'>" + RVB.gm() + "</span>";
    if (bdBadgeOf(id) && !badgeHidden(id, "bd")) hon += "<span class='pv-hb'>" + RVB.bd() + "</span>";
    hon += roleBadgesHTML(id, "m", true);
    if (u.isAdmin && !badgeHidden(id, "admin")) hon += "<span class='pv-hb'>" + RVB.admin() + "</span>";
    if (u.verified) hon += "<span class='pv-hb'>\u2705 \u0645\u0648\u062b\u0642</span>";
    var items = getGiftWallItems(u), total = 0; items.forEach(function (x) { total += x.c; });
    var canGift = !!(r && inRoom(r, id) && (mine || !isBlockedEitherWay(id)));
    var ae = u.activeEntrance && typeof u.activeEntrance === "object" ? u.activeEntrance : null;
    var following = !mine && isFollowingUser(id);
    var genderPill = (u.gender || u.age) ? "<span class='pv-pill " + (fem ? "f" : "m") + "'>" + (u.age ? esc(u.age) + " " : "") + (fem ? "\u2640" : "\u2642") + "</span>" : "";
    var bdg = "";
    if (agb && !badgeHidden(id, "agent")) bdg += RVB.agent(agb);
    if (gmBadgeOf(id) && !badgeHidden(id, "gm")) bdg += RVB.gm();
    if (bdBadgeOf(id) && !badgeHidden(id, "bd")) bdg += RVB.bd();
    bdg += roleBadgesHTML(id, "h", false);
    if (u.isAdmin && !badgeHidden(id, "admin")) bdg += RVB.admin();
    if (ubh) bdg += "<span class='rv-ub-w'>" + ubh + "</span>";
    var flag = u.country && u.country !== "WW" ? "<span class='pv-pill'>" + flagEmoji(u.country) + "</span>" : "";
    var html =
      "<div class='pv-hero'" + cov + ">" +
        "<div class='pv-top'><button type='button' class='pv-ib' id='up-close'>\u2192</button>" + (mine ? "<button type='button' class='pv-ib' id='up-edit' title='تعديل الملف'>\u270f\ufe0f</button>" : "<button type='button' class='pv-ib' id='up-more'>\u22ee</button>") + "</div>" +
        "<div id='pv-room-box'></div>" +
        "<div class='pv-av'>" + avatarHTML(u, "") + "<span class='pv-on" + (u.online ? "" : " off") + "'></span></div>" +
        "<div class='pv-info'><div class='pv-nm'>" + (getEffectiveVip(u) > 0 ? "<span class='rv-vnm vipn" + Math.min(10, getEffectiveVip(u)) + "'>" + esc(u.name) + "</span>" : esc(u.name)) + (mine ? " <small style='font-size:13px;opacity:.8'>(\u0623\u0646\u0627)</small>" : "") + "</div>" +
          "<div class='pv-row'>" + genderPill + flag + "<button type='button' class='pv-pill pv-id' id='up-copy'>ID " + esc(u.specialId || "\u2014") + " \ud83d\udccb</button></div>" +
          "<div class='pv-badges'>" + bdg + "<span data-habadge='" + esc(id) + "'></span></div>" +
        "</div>" +
      "</div>" +
      "<div class='pv-sheet'>" +
        "<div class='pv-stats'>" +
          "<div class='pv-st'><b id='pv-fc'>" + Number(u.followersCount || 0) + "</b><span>\u0627\u0644\u0645\u062a\u0627\u0628\u0639\u0648\u0646</span></div>" +
          "<div class='pv-st'><b>" + Number(u.followingCount || 0) + "</b><span>\u0645\u062a\u0627\u0628\u0639\u0648\u0646</span></div>" +
          "<div class='pv-st'><b>" + pvShort(u.charm || 0) + "</b><span>\u0627\u0644\u062c\u0627\u0630\u0628\u064a\u0629</span></div>" +
          "<div class='pv-st'><b>" + Number(u.friendsCount || 0) + "</b><span>\u0627\u0644\u0623\u0635\u062f\u0642\u0627\u0621</span></div>" +
        "</div>" +
        "<div class='pv-bio'>" + (u.bio ? esc(u.bio) : "\u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u063a\u0627\u0645\u0636 \u0648 \u0644\u0645 \u064a\u0643\u062a\u0628 \u0627\u064a \u062a\u0628\u064a\u0627\u0646\u0627\u062a.") + "</div>" +
        "<div class='pv-cards'>" +
        "<div class='pv-card vip'><small>مستوى VIP</small><b>LV." + vip + "</b></div>" +
        pvLevelCard("rich", "wealth", "مستوى الثروة", lvl, u.xp) +
        pvLevelCard("charm-level", "charm", "مستوى الجاذبية", ch, u.charm) +
      "</div>" +
      (mine ? "<div class='up-wal'><div class='up-wc c'><span>\ud83e\ude99 \u0639\u0645\u0644\u0627\u062a\u064a</span><b>" + fmtCoins(getTotalSpendableCoins()) + "</b></div></div>" : "") +
        "<div class='pv-h'>\u0634\u0631\u0641</div><div class='pv-hon'>" + hon + "</div>" +
        "<div class='pv-h'>\u0627\u0644\u0633\u064a\u0627\u0631\u0629</div>" +
        (ae && (ae.imageUrl || ae.name) ? "<div class='pv-car'>" + (ae.imageUrl ? (efIsVid(ae.imageUrl) ? (efThumbUrl(ae.imageUrl) ? "<img src='" + esc(efThumbUrl(ae.imageUrl)) + "' alt='' decoding='async'>" : "<span style='font-size:34px'>\ud83c\udfac</span>") : "<img src='" + esc(ae.imageUrl) + "' alt=''>") : "") + "<b>" + esc(ae.name || "\u062f\u062e\u0648\u0644\u064a\u0629") + "</b></div>" : "<div class='pv-empty'>\u0644\u0627 \u062a\u0648\u062c\u062f \u0633\u064a\u0627\u0631\u0629 \u0645\u0641\u0639\u0651\u0644\u0629</div>") +
        "<div class='pv-h'>\ud83c\udf81 \u062d\u0627\u0626\u0637 \u0627\u0644\u0647\u062f\u0627\u064a\u0627<span>" + total + " \u0647\u062f\u064a\u0629</span></div>" +
        "<div class='pv-wall'>" + (items.length ? items.map(function (x) {
          return "<div class='up-g'><span class='q'>x" + x.c + "</span><div class='e'>" + (gImg(x.image) ? "<img src='" + esc(gImg(x.image)) + "' alt=''>" : esc(x.e)) + "</div><div class='n'>" + esc(x.n) + "</div></div>";
        }).join("") : "<div class='pv-empty' style='grid-column:1/-1'>" + (mine ? "\u0644\u0645 \u062a\u0633\u062a\u0644\u0645 \u0647\u062f\u0627\u064a\u0627 \u0628\u0639\u062f" : "\u0644\u0645 \u064a\u0633\u062a\u0644\u0645 \u0647\u062f\u0627\u064a\u0627 \u0628\u0639\u062f") + "</div>") + "</div>" +
      "</div>" +
      "<div class='pv-bar'>" +
        (mine ? (canGift ? "<button type='button' class='pv-btn gift' id='up-gift'>\ud83c\udf81 \u0647\u062f\u064a\u0629 \u0644\u0646\u0641\u0633\u064a</button>" : "") :
          "<button type='button' class='pv-btn fol" + (following ? " on" : "") + "' id='up-follow'>" + (following ? "\u062a\u062a\u0627\u0628\u0639\u0647 \u2713" : "\u0645\u062a\u0627\u0628\u0639\u0629 +") + "</button>" +
          "<button type='button' class='pv-btn msg' id='up-dm'>\ud83d\udcac \u0631\u0633\u0627\u0644\u0629</button>" +
          (canGift ? "<button type='button' class='pv-btn gift' id='up-gift' style='flex:0 0 56px'>\ud83c\udf81</button>" : "")) +
      "</div>";
    pg.innerHTML = html; pg.scrollTop = 0; pg.classList.add("open");
    var bx = $("pv-room-box"); if (bx) { var ch0 = pvRoomChip(id, u); bx.innerHTML = ch0; bx.__h = ch0; pvBindRoom(); }
    if (UI.upTimer) clearInterval(UI.upTimer);
    UI.upTimer = setInterval(pvUpdateRoomChip, 3000);

    function h(bid, fn) { var el = $(bid); if (el) el.onclick = fn; }
    h("up-close", closeUserProfile);
    haProfileCard(id);
    h("up-copy", function () { try { navigator.clipboard.writeText(String(u.specialId || "")); toast("\u062a\u0645 \u0646\u0633\u062e \u0627\u0644\u0640 ID"); } catch (e) { /* */ } });
    h("up-gift", function () { UI.giftTarget = id; setTimeout(giftSheet, 30); });
    h("up-dm", function () { closeUserProfile(); openDM(id); });
    h("up-more", function () { showUserSheet(id); });
    h("up-edit", function () { editProfileSheet(); });
    h("up-follow", async function () {
      var btn = this, was = isFollowingUser(id);
      btn.disabled = true;
      try { await toggleFollowUser(id); } catch (e) { /* */ }
      btn.disabled = false;
      var now2 = isFollowingUser(id);
      btn.classList.toggle("on", now2); btn.textContent = now2 ? "\u062a\u062a\u0627\u0628\u0639\u0647 \u2713" : "\u0645\u062a\u0627\u0628\u0639\u0629 +";
      var fc = $("pv-fc"); if (fc && now2 !== was) fc.textContent = Math.max(0, Number(fc.textContent || 0) + (now2 ? 1 : -1));
    });
  }

  /* تصميم الـ ID (إطار ملكي) — بيظهر لكل المستخدمين في حسابي وفي بروفايل الغرفة */
  var ID_FRAME_URL = "https://res.cloudinary.com/plxoihz0/image/upload/v1796013486/royal-frame-512.png";
  function idFrameHTML(btnId, specialId) {
    return "<button type='button' class='idf' id='" + btnId + "' title='نسخ ID'><img class='idf-img' src='" + ID_FRAME_URL + "' alt='' onerror=\"this.style.display='none';this.parentNode.classList.add('noimg')\">" +
      "<span class='idf-tx'>ID: " + esc(specialId || "—") + " 📋</span></button>";
  }
  /* ===== 🎴 بطاقة البروفايل داخل الغرفة ===== */
  function rvpStyle() {
    if (document.getElementById("rvp-css")) return;
    var st = document.createElement("style"); st.id = "rvp-css";
    st.textContent = [
      '#sheet.rvp-sheet{background:linear-gradient(#fff,#f2ebfc)!important;color:#24124a!important;border-top:3px solid #e8b32e}',
      '.rvp{direction:rtl;padding:0 12px;color:#24124a;text-align:right}.rvp button{font-family:inherit;cursor:pointer}',
      '.rvp-top{display:flex;justify-content:space-between;align-items:flex-start;min-height:104px}',
      '.rvp-more{width:34px;height:34px;border:0;border-radius:50%;background:#e9e2f8;color:#24124a;font-size:20px;font-weight:900}',
      '.rvp-menu{display:none;position:absolute;left:12px;top:56px;z-index:30;min-width:170px;max-height:60vh;overflow:auto;background:#1d0f3d;border:2px solid #e8b32e;border-radius:16px;padding:6px}',
      '.rvp-menu.on{display:block}.rvp-menu button{display:block;width:100%;text-align:right;margin:0;padding:10px 12px;border:0;border-radius:10px;background:none;color:#fff;font-size:13.5px}.rvp-menu button.danger{color:#ff8a9d}',
      '.rvp-av{position:relative;min-width:96px;min-height:96px;display:flex;justify-content:center;align-items:center;margin:4px 6px}',
      '.rvp-av.plain .avatar{width:88px!important;height:88px!important;margin:0!important;position:static!important;transform:none!important;border-radius:50%}',
      '.rvp-av .pic{position:absolute;border-radius:50%;overflow:hidden;background:#d8d0ea}.rvp-av .pic .avatar{width:100%!important;height:100%!important;margin:0!important}',
      '.rvp-av>img{position:absolute;left:0;top:0;width:100%;pointer-events:none}',
      '.rvp-name{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:18px;font-weight:900}',
      '.rvp-id{display:flex;align-items:center;justify-content:space-between;gap:8px;width:168px;max-width:100%;margin:5px 0;padding:4px 10px;border-radius:14px;border:2px solid #e8b32e;background:#1d0f3d;color:#fff;font-weight:800;font-size:11.5px;direction:ltr}',
      '.rvp-ag{display:flex;align-items:center;gap:8px;margin:6px 0}',
      '.rvp-ribbon{position:relative;overflow:hidden;flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 14px;border:0;border-radius:20px;background:linear-gradient(90deg,#6a24c9,#1d0f3d);color:#fff;font-size:13px;direction:rtl}',
      '.rvp-ribbon b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rvp-ribbon span{flex:none;direction:ltr}',
      '.rvp-ribbon:after{content:"";position:absolute;top:0;bottom:0;width:40px;left:-50px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:rvp-sw 2.4s linear infinite}',
      '@keyframes rvp-sw{to{left:110%}}@media (prefers-reduced-motion:reduce){.rvp-ribbon:after{animation:none}}',
      '.rvp-tag{flex:none;padding:5px 14px;border-radius:14px;border:2px solid #8a3fd1;background:#efe2ff;font-weight:800;font-size:12.5px}',
      '.rvp .rpf-roles{justify-content:flex-start;align-items:center;margin:6px 0!important}.rvp .rpf-role:not(.o):not(.m){background:#24124a;color:#fff}',
      '.rvp-lv{display:flex;gap:8px;margin:6px 0}',
      '.rvl{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:54px;border-radius:27px;border:2px solid;color:#fff;direction:ltr}',
      '.rvl img{width:64px;height:64px;margin:-6px 0;object-fit:contain}',
      '.rvl svg{width:50px;height:47px;overflow:visible}.rvl b{font-size:16px;font-weight:900;text-shadow:0 1px 3px #000}',
      '.rvp-rom{position:relative;direction:ltr;margin:6px 0;aspect-ratio:661/256;background:center/100% 100% no-repeat}',
      '.rvp-rom i{position:absolute;width:13%;aspect-ratio:1;top:46%;transform:translate(-50%,-50%);border-radius:50%;background:#efe9fa center/cover no-repeat;display:flex;align-items:center;justify-content:center;font:900 18px sans-serif;font-style:normal;color:#8d7fb0}',
      '.rvp-rom small{position:absolute;left:60.5%;top:76%;transform:translate(-50%,-50%);width:27%;text-align:center;font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:rtl}',
      '.rvp .rpf-bio{margin:6px 0!important;background:#ebe7f5;color:#24124a}',
      '.rvp .rpf-actions{margin:8px -12px 0;background:#1d0f3d;border-top:2px solid #e8b32e}.rvp .rpf-circ i{border:2px solid #e8b32e;background:#140a2e!important}'
    ].join("");
    document.head.appendChild(st);
  }
  /* ===== 🏅 شارات مستوى الجاذبية والثروة: شكل جديد كل 10 مستويات (1 → 100) ===== */
  var RVL_C = [["#d9c3a5","#8a6a48"],["#8fe3b0","#178a55"],["#8fd4ff","#1668c7"],["#b9a4ff","#5b2fc9"],["#ff9fd0","#c4187a"],["#ff9a8b","#c62828"],["#ffc46b","#e06a00"],["#7ff0ee","#007f97"],["#e79bff","#7a0fb0"],["#ffe680","#c58a00"],["#fff3a6","#ff3d81"]];
  var RVL_S = [
    "M32 14a18 18 0 1 1 0 36a18 18 0 1 1 0-36z",
    "M32 12L50 19V33C50 43 42 49 32 53C22 49 14 43 14 33V19z",
    "M32 11L51 22V42L32 53L13 42V22z",
    "M32 9L55 32L32 55L9 32z",
    "M32 10L40 16L50 15L50 26L56 33L48 40L47 50L37 49L32 55L27 49L17 50L16 40L8 33L14 26L14 15L24 16z",
    "M32 8L39 24L56 25L43 36L47 54L32 44L17 54L21 36L8 25L25 24z",
    "M14 14L32 19L50 14L52 37C49 47 41 52 32 56C23 52 15 47 12 37z",
    "M32 7L40 20L55 17L49 32L55 47L40 44L32 57L24 44L9 47L15 32L9 17L24 20z",
    "M32 6L38 17L49 10L48 23L59 27L50 34L57 45L44 44L42 57L32 48L22 57L20 44L7 45L14 34L5 27L16 23L15 10L26 17z",
    "M32 8L45 13L53 24V40L45 51L32 57L19 51L11 40V24L19 13z",
    "M32 5L39 15L51 11L49 23L61 30L51 37L55 50L42 48L32 59L22 48L9 50L13 37L3 30L15 23L13 11L25 15z"
  ];
  /* كارت المستوى في صفحة البروفايل (بأيقونة المستوى) + ترتيب الصفحة */
  function pvLevelCard(cls, kind, label, level, total) {
    var set = global.RV_LEVEL_ART && global.RV_LEVEL_ART[kind], img = set && set[Math.min(9, Math.floor(level / 10))];
    return "<div class='pv-card " + cls + "'>" + (img ? "<img class='pv-lvi' alt='' src='" + img + "'>" : "") + "<small>" + label + "</small><b>LV." + level + "</b><em>" + pvShort(total || 0) + "</em></div>";
  }
  function pvLayoutStyle() {
    if (document.getElementById("pv-fix-css")) return;
    var st = document.createElement("style"); st.id = "pv-fix-css";
    st.textContent = [
      "#up-page .pv-sheet .pv-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:14px 0 0;perspective:none}",
      "#up-page .pv-sheet .pv-cards .pv-card{grid-column:auto;height:124px;min-width:0;margin:0;padding:8px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transform:none;box-shadow:0 4px 10px rgba(46,16,101,.25)}",
      "#up-page .pv-sheet .pv-cards .pv-card::before{position:static;transform:none;font-size:34px;line-height:44px;height:44px}",
      "#up-page .pv-sheet .pv-cards .pv-card.charm-level::before{content:'\\1F497'}",
      "#up-page .pv-sheet .pv-cards .pv-card:has(.pv-lvi)::before{display:none}",
      "#up-page .pv-sheet .pv-lvi{width:44px;height:44px;object-fit:contain}",
      "#up-page .pv-sheet .pv-cards .pv-card small{font-size:11px;white-space:nowrap}",
      "#up-page .pv-sheet .pv-cards .pv-card b{font-size:20px}",
      "#up-page .pv-sheet .pv-cards .pv-card em{font-size:10.5px;line-height:1.3}",
      "#up-page .pv-sheet .up-wal{grid-template-columns:1fr;margin:10px 0 0}",
      "#up-page .pv-sheet .up-wal .up-wc{flex-direction:row;justify-content:space-between;align-items:center;padding:12px 16px}",
      "#up-page .pv-sheet .up-wal .up-wc b{font-size:20px}",
      "#up-page .pv-sheet .pv-hon{justify-content:center;align-items:center;margin:0;padding:10px;gap:10px;border-radius:18px;background:#f4efff;border:1px solid #ded1fb}",
      "#up-page .pv-sheet .pv-hon:empty{display:none}",
      "#up-page .pv-sheet .pv-hon .rv-ub-w{margin:0;height:auto!important;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;background:none;border:0;box-shadow:none}",
      "#up-page .pv-sheet .pv-hon .rv-ub-w img{height:40px!important;width:auto!important;max-width:120px!important;object-fit:contain;zoom:1}",
      "#up-page .pv-sheet .pv-car{margin:0}"
    ].join("");
    document.head.appendChild(st);
  }
  function rvLevelBadge(kind, level) {
    var n = Math.max(1, Math.min(100, Math.floor(Number(level) || 1))), t = Math.floor(n / 10), c = RVL_C[t];
    /* الأيقونات المرسومة (level-art.js): أيقونة لكل 10 مستويات، و90–100 الأخيرة */
    var img = global.RV_LEVEL_ART && global.RV_LEVEL_ART[kind] && global.RV_LEVEL_ART[kind][Math.min(9, t)];
    if (img) return '<div class="rvl" style="background:linear-gradient(135deg,' + c[1] + ',#1d0f3d);border-color:' + (t >= 6 ? "#ffd451" : c[0]) + (t >= 5 ? ';box-shadow:0 0 10px ' + c[0] : '') + '">' +
      '<img alt="' + (kind === "charm" ? "مستوى الجاذبية " : "مستوى الثروة ") + n + '" src="' + img + '"><b>Lv.' + n + '</b></div>';
    var g = "rvl-" + kind + t, gold = "#ffd451", art = "";
    if (t >= 4) { /* أجنحة */
      var w = "M18 30C10 20 4 22 0 16C1 26 5 29 10 30C5 31 2 30 0 29C3 37 9 39 14 38C11 41 8 42 5 41C10 47 17 46 22 40z";
      art += '<g fill="' + (t >= 8 ? gold : c[0]) + '" stroke="' + c[1] + '" stroke-width="1"><path d="' + w + '"/><path transform="matrix(-1 0 0 1 64 0)" d="' + w + '"/></g>';
    }
    art += '<path d="' + RVL_S[t] + '" fill="url(#' + g + ')" stroke="' + (t >= 6 ? gold : "#fff") + '" stroke-width="2.5" stroke-linejoin="round"/>';
    art += kind === "charm"
      ? '<path d="M32 43C16 33 21 22 27 23C30 23.5 31.500 25.500 32 27C32.500 25.500 34 23.500 37 23C43 22 48 33 32 43z" fill="#fff"/>'
      : '<circle cx="32" cy="32" r="11" fill="' + gold + '" stroke="#fff" stroke-width="2"/><text x="32" y="37.500" text-anchor="middle" font-size="15" font-weight="900" fill="#8a5a00">$</text>';
    if (t >= 6) art += '<path d="M21 14L19 3L26 8L32 0L38 8L45 3L43 14z" fill="' + gold + '" stroke="#a86b00" stroke-width="1"/>'; /* تاج */
    if (t >= 9) art += '<g fill="#fff"><path d="M7 7l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/><path d="M57 45l1.500 3 3 1.500-3 1.500-1.500 3-1.500-3-3-1.500 3-1.500z"/></g>';
    return '<div class="rvl" style="background:linear-gradient(135deg,' + c[1] + ',#1d0f3d);border-color:' + (t >= 6 ? gold : c[0]) + (t >= 5 ? ';box-shadow:0 0 10px ' + c[0] : '') + '">' +
      '<svg viewBox="0 0 64 60" aria-label="' + (kind === "charm" ? "مستوى الجاذبية " : "مستوى الثروة ") + n + '"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' + art + '</svg><b>Lv.' + n + '</b></div>';
  }
  function rvpCouple(uid) {
    if (!cloud || !cloud.db) return;
    cloud.db.ref("cbPairs/" + uid).once("value").then(function (s) {
      var p = s.val(), box = $("rvp-rom");
      if (!p || !box || box.getAttribute("data-uid") !== String(uid)) return;
      var b = resolveLiveUser(p) || {}, slot = box.querySelector("[data-partner]");
      if (b.photo) { slot.style.backgroundImage = "url('" + b.photo + "')"; slot.textContent = ""; }
      box.querySelector("small").textContent = b.name || "مرتبط";
    }).catch(function () { /* */ });
  }
  function showUserSheet(id, seatIdx) {
    var u = resolveLiveUser(id), me = S.me.id, r = UI.roomId ? getRoom(UI.roomId) : null;
    var mine = id === me, mod = !!(r && isRoomModOrOwner(r, me));
    var si = r ? (seatIdx != null ? seatIdx : seatIndexOf(r, id)) : -1;
    var seat = r && si >= 0 ? r.seats[si] : null;
    var lvl = computeLevelFromXp(u.xp), ch = getCharmLevel(u.charm), vip = getEffectiveVip(u);
    var rel = mine ? null : getRelationshipStatus(id);
    var blockedByThem = !!(rel && rel.state === "blocked_by_them"), blockedByMe = !!(rel && rel.state === "blocked_by_me");
    var isOwnerU = !!(r && r.owner === id), isModU = !!(r && !isOwnerU && Array.isArray(r.mods) && r.mods.indexOf(id) >= 0);
    var iAmOwner = !!(r && r.owner === me);
    /* المشرف يتحكم في الأعضاء بس، أما مالك الغرفة والمشرفين التانيين فبس المالك يتحكم فيهم */
    var canMod = !!(r && mod && !mine && id !== r.owner && (iAmOwner || !isModU));
    function circ(bid, ico, label, cls) { return "<button id='" + bid + "' type='button' class='rpf-circ " + (cls || "") + "'><i>" + ico + "</i><span>" + label + "</span></button>"; }
    function chip(bid, ico, label, cls) { return "<button id='" + bid + "' type='button' class='rpf-chip " + (cls || "") + "'>" + ico + " " + label + "</button>"; }
    var canInteract = !mine && !blockedByMe && !blockedByThem;
    /* الصف الأساسي (من اليمين لليسار): @ ، محادثة/صديق ، هدية ، متابعة */
    var goRoomId = mine ? "" : userRoomOf(id);
    var actions = "";
    if (r && !mine && inRoom(r, id)) actions += circ("us-mention", "@", "@Ta", "c-at");
    if (canInteract) {
      if (rel.state === "friends") actions += circ("us-dm", "💬", "محادثة", "c-chat");
      else if (rel.state === "request_sent") actions += circ("us-cancelreq", "⏳", "إلغاء الطلب", "c-chat");
      else if (rel.state === "request_received") actions += circ("us-accept", "✅", "قبول", "c-ok") + circ("us-reject", "✖️", "رفض", "c-no");
      else actions += circ("us-addfriend", "➕", "إضافة", "c-chat");
      if (rel.state !== "friends" && canDm(id)) actions += circ("us-dm", "💬", "رسالة", "c-chat");
    }
    if (r && (mine || (!blockedByMe && !blockedByThem)) && (mine || inRoom(r, id))) actions += circ("us-gift", "🎁", "هدية", "c-gift");
    if (goRoomId) actions += circ("us-goroom", "📍", "انضم للغرفة", "c-chat");
    if (canInteract) actions += "<button id='us-follow' type='button' class='rpf-follow" + (rel.following ? " on" : "") + "'>" + (rel.following ? "✓ تتابعه" : "+ متابعة") + "</button>";
    else if (mine && seat) actions += "<button id='us-leave' type='button' class='rpf-follow'>⬇️ نزول من المايك</button>";
    /* الإجراءات الثانوية */
    var sec = "";
    if (!UI.upId) sec += chip("us-profile", "👤", "الملف الشخصي");
    if (canInteract && rel.state === "friends") sec += chip("us-unfriend", "💔", "إزالة صديق");
    if (canMod && seat) sec += chip("us-mute", seat.muted ? "🔊" : "🔇", seat.muted ? "فك الكتم" : "كتم") + chip("us-kick", "⬇️", "إنزال");
    if (iAmOwner && !mine && inRoom(r, id)) sec += isModU ? chip("us-unmod", "🛡️", "إزالة الإشراف") : chip("us-mod", "🛡️", "منح إشراف");
    if (canMod && inRoom(r, id)) sec += chip("us-evict", "🚪", "طرد من الغرفة", "danger");
    if (canMod) sec += chip("us-ban", "⛔", "حظر من الغرفة", "danger");
    if (!mine) {
      if (blockedByMe) sec += chip("us-unblk", "🔓", "إلغاء الحظر");
      else if (!blockedByThem) sec += chip("us-blk", "🚫", "حظر", "danger");
    }
    var roleChips = (isOwnerU ? "<span class='rpf-role o'>👑 مالك الغرفة</span>" : "") + (isModU ? "<span class='rpf-role m'>🛡️ مشرف</span>" : "") + (agentBadgeOf(id) && !badgeHidden(id, "agent") ? RVB.agent(agentBadgeOf(id)) : "") + (gmBadgeOf(id) && !badgeHidden(id, "gm") ? RVB.gm() : "") + (bdBadgeOf(id) && !badgeHidden(id, "bd") ? RVB.bd() : "") + roleBadgesHTML(id, "s", false) + (u.isAdmin && !badgeHidden(id, "admin") ? RVB.admin() : "") + (badgeHidden(id, "custom") ? "" : ubBadgeHTML(id));
    rvpStyle();
    var ART = global.RV_CARD_ART || {};
    var rank = isOwnerU ? "o" : (isModU ? "m" : "u");
    var photoHTML = avatarHTML(u, "lg"), ownFrame = photoHTML.indexOf("has-profile-frame") >= 0;
    var avBlock = "<div class='rvp-av" + (ownFrame ? "" : " plain") + "' id='rvp-av'>" + photoHTML + "</div>";
    var mePhoto = u.photo ? " style=\"background-image:url('" + esc(u.photo) + "')\"" : "";
    var menu = sec + (!mine ? "<button id='us-report' type='button' class='danger'>🚩 إبلاغ</button>" : "");
    openSheet("<div class='rvp'>" +
      "<div class='rvp-top'>" + avBlock + (menu ? "<button type='button' class='rvp-more' id='rvp-more' aria-label='المزيد'>⋮</button>" : "") + "</div>" +
      (menu ? "<div class='rvp-menu' id='rvp-menu'>" + menu + "</div>" : "") +
      "<div class='rvp-name'><span>" + esc(u.name) + (mine ? " <small>(أنا)</small>" : "") + "</span>" + genderChip(mine ? S.me : u) + (u.country && u.country !== "WW" ? "<span>" + flagEmoji(u.country) + "</span>" : "") + "</div>" +
      "<button type='button' class='rvp-id' id='us-copy' aria-label='نسخ ID'><span>⭐</span><span>ID: " + esc(u.specialId || "—") + "</span><span>📋</span></button>" +
      "<div id='rpf-agency' data-uid='" + esc(id) + "'></div>" +
      (roleChips ? "<div class='rpf-roles'>" + roleChips + "</div>" : "") +
      "<div class='rvp-lv'>" + rvLevelBadge("charm", ch) + rvLevelBadge("wealth", lvl) + "</div>" +
      "<div class='rvp-rom' id='rvp-rom' data-uid='" + esc(id) + "' style=\"background-image:url('" + (ART.rom || "") + "')\"><i style='left:42.7%;" + (u.photo ? "background-image:url(&quot;" + esc(u.photo) + "&quot;)" : "") + "'></i><i style='left:80.5%' data-partner='1'>?</i><small></small></div>" +
      (u.bio ? "<div class='rpf-bio'>" + esc(u.bio) + "</div>" : "") +
      (actions ? "<div class='rpf-actions'>" + actions + "</div>" : "") +
      "</div>");
    $("sheet").classList.add("prof-sheet", "rvp-sheet");
    rvpCouple(id);
    var more = $("rvp-more");
    if (more) more.onclick = function () { $("rvp-menu").classList.toggle("on"); };
    var av = $("rvp-av");
    if (av && !UI.upId) av.onclick = function () { closeSheet(); setTimeout(function () { openUserProfile(id); }, 40); };
    haProfileCard(id);
    function h(bid, fn) { var el = $(bid); if (el) el.onclick = fn; }
    h("us-mention", function () { closeSheet(); var d = $("room-dock-input"), inp = $("room-input"); if (!d || !inp) return; d.style.display = "flex"; inp.value = "@" + (u.name || "") + " " + inp.value; setTimeout(function () { inp.focus(); }, 60); });
    h("us-copy", function () { try { navigator.clipboard.writeText(String(u.specialId || "")); toast("تم نسخ الـ ID"); } catch (e) { /* */ } });
    h("us-profile", function () { closeSheet(); setTimeout(function () { openUserProfile(id); }, 40); });
    h("us-gift", function () { UI.giftTarget = id; closeSheet(); setTimeout(giftSheet, 60); });
    h("us-dm", function () { closeSheet(); openDM(id); });
    h("us-unfriend", function () { if (global.confirm("إزالة " + u.name + " من الأصدقاء؟")) { closeSheet(); removeFriend(id); } });
    h("us-cancelreq", function () { closeSheet(); cancelFriendRequest(id); });
    h("us-accept", function () { closeSheet(); acceptFriendRequest(id); });
    h("us-reject", function () { closeSheet(); rejectFriendRequest(id); });
    h("us-addfriend", function () { closeSheet(); sendFriendRequest(id); });
    h("us-goroom", function () { closeSheet(); openRoom(goRoomId); });
    h("us-follow", function () { closeSheet(); toggleFollowUser(id); });
    h("us-leave", function () { closeSheet(); leaveSeat(); });
    h("us-mute", function () { closeSheet(); roomRef(r.id).child("seats/" + si + "/muted").set(!seat.muted); });
    h("us-kick", function () { closeSheet(); roomRef(r.id).child("seats/" + si).update({ uid: null, muted: false }).then(function () { roomRef(r.id).child("seats/" + si + "/selfMuted").set(null).catch(function () { /* */ }); }); });
    h("us-mod", function () { closeSheet(); setRoomMod(r, id, true); });
    h("us-unmod", function () { closeSheet(); setRoomMod(r, id, false); });
    h("us-evict", function () {
      if (!global.confirm("طرد " + u.name + " من الغرفة؟")) return;
      closeSheet(); evictFromRoom(r, id, si);
    });
    h("us-ban", function () {
      if (!global.confirm("حظر " + u.name + " من هذه الغرفة؟")) return;
      closeSheet();
      if (!ensureCloudReadyForWrite()) return;
      var ups = {};
      ups["rooms/" + r.id + "/bans/" + id] = true;
      ups["rooms/" + r.id + "/listeners/" + id] = null;
      if (si >= 0) { ups["rooms/" + r.id + "/seats/" + si + "/uid"] = null; ups["rooms/" + r.id + "/seats/" + si + "/muted"] = false; }
      cloud.db.ref().update(ups).then(function () { toast("تم حظر المستخدم من الغرفة"); }).catch(function () { toast("تعذر تنفيذ الحظر"); });
    });
    h("us-report", function () {
      var reason = global.prompt("سبب البلاغ:", "مخالفة قواعد الغرفة");
      if (reason === null) return;
      closeSheet(); submitUserReport(id, reason);
    });
    h("us-blk", function () { confirmBlockUserSheet(id, renderCurrentPage); });
    h("us-unblk", function () { confirmUnblockUserSheet(id, renderCurrentPage); });
  }

  /* ===== 🛡️ إشراف الغرفة: منح/إزالة الإشراف (للمالك) + الطرد (للمالك والمشرفين) ===== */
  var ROOM_MODS_MAX = 10, KICK_BLOCK_MS = 5 * 60 * 1000;
  function setRoomMod(r, uid, on) {
    if (!r || !S.me || r.owner !== S.me.id) { toast("منح الإشراف لمالك الغرفة فقط"); return; }
    if (!ensureCloudReadyForWrite()) return;
    var list = (Array.isArray(r.mods) ? r.mods : []).filter(function (x) { return x !== uid && x !== r.owner; });
    if (on) { if (list.length >= ROOM_MODS_MAX) { toast("الحد الأقصى " + ROOM_MODS_MAX + " مشرفين"); return; } list.push(uid); }
    var map = {}; list.forEach(function (x) { map[x] = true; });
    Promise.resolve(roomRef(r.id).child("mods").set(list.length ? map : null)).then(function () {
      r.mods = list; toast(on ? "🛡️ تم منح الإشراف" : "تمت إزالة الإشراف"); renderRoom();
    }).catch(function () { toast("تعذر تغيير الإشراف — راجع قواعد Firebase"); });
  }
  function evictFromRoom(r, uid, si) {
    if (!r || !isRoomModOrOwner(r, S.me.id) || uid === r.owner) { toast("الطرد للمالك والمشرفين فقط"); return; }
    if (!ensureCloudReadyForWrite()) return;
    var ups = {};
    ups["rooms/" + r.id + "/kicks/" + uid] = Date.now();
    ups["rooms/" + r.id + "/listeners/" + uid] = null;
    if (si >= 0) { ups["rooms/" + r.id + "/seats/" + si + "/uid"] = null; ups["rooms/" + r.id + "/seats/" + si + "/muted"] = false; ups["rooms/" + r.id + "/seats/" + si + "/selfMuted"] = null; }
    cloud.db.ref().update(ups).then(function () { toast("تم طرد المستخدم من الغرفة"); }).catch(function () { toast("تعذر تنفيذ الطرد — راجع قواعد Firebase"); });
  }

  /* ===== 🏢 كارت الوكالة في البروفايل + قبول/رفض الدعوات والطلبات ===== */
  var HA_CARDS = {};
  var HA_BADGE_IMG = "https://klwdkwd26-bot.github.io/server-server.js/rv-e9dffbad80.webp";
  function genderChip(u) {
    var g = u && u.gender; if (!g) return "";
    var f = g === "أنثى";
    return "<span class='rv-g " + (f ? "f" : "m") + "'>" + (f ? "♀ " : "♂ ") + (f ? "أنثى" : "ذكر") + "</span>";
  }
  function haProfileCard(uid) {
    var c = HA_CARDS[uid];
    if (c && c.data) { haPaintCard(uid, c.data); haPaintBadge(uid, c.data); }
    if (c && Date.now() - c.t < 20000) return;
    HA_CARDS[uid] = c = { t: Date.now(), data: c && c.data };
    callEconomyApi("hostAgency/card", { user: uid }).then(function (r) {
      if (!r.ok) return;
      c.data = r; haPaintCard(uid, r); haPaintBadge(uid, r);
    });
  }
  /* شارة الوكالة الصغيرة (للمضيف وللوكيل) وعليها اسم الوكالة */
  function haPaintBadge(uid, r) {
    var a = r.agency, slots = document.querySelectorAll("[data-habadge]");
    var html = a ? '<span style="position:relative;display:inline-block;width:100px;height:64px;vertical-align:middle;direction:rtl"><img src="' + HA_BADGE_IMG + '" alt="" style="width:100%;height:100%;display:block">' +
      '<b style="position:absolute;left:23%;right:23%;top:65%;transform:translateY(-50%);font-size:8px;line-height:11px;color:#ffe9a8;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.name) + '</b></span>' : "";
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].getAttribute("data-habadge") !== String(uid) || slots[i].getAttribute("data-v") === html) continue;
      slots[i].setAttribute("data-v", html); slots[i].innerHTML = html;
    }
  }
  /* صفحة الانضمام للوكالة */
  function haJoinPage(uid, r) {
    var a = r.agency, old = $("ha-join"); if (old) old.remove();
    var flag = ""; try { flag = a.country ? flagEmoji(a.country) : ""; } catch (e) { /* */ }
    var label = r.applied ? "طلبك قيد المراجعة ⏳" : (r.canApply ? "انضم الآن" : "الانضمام غير متاح (أنت وكيل أو مرتبط بوكالة)");
    var pg = document.createElement("div"); pg.id = "ha-join";
    pg.style.cssText = "position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;overflow-y:auto;direction:rtl;text-align:center;color:#fff;background:linear-gradient(180deg,#6d28d9,#2e1065 45%,#0b0519);padding:calc(14px + var(--safe-top,0px)) 20px calc(24px + var(--safe-bot,0px));box-sizing:border-box";
    pg.innerHTML = '<button type="button" id="haj-back" style="align-self:flex-start;background:none;border:0;color:#fff;font-size:32px;font-family:inherit">›</button>' +
      (a.photo ? '<img src="' + esc(a.photo) + '" alt="" style="width:150px;height:150px;flex:none;border-radius:50%;object-fit:cover;border:4px solid #f3d98b;box-shadow:0 12px 34px rgba(0,0,0,.45);margin-top:30px">' : '<div style="font-size:100px;margin-top:30px">🏢</div>') +
      '<h2 style="margin:18px 0 6px;font-size:25px;color:#ffd76a;word-break:break-word">' + esc(a.name) + '</h2>' +
      '<div style="font-size:15px;opacity:.85">' + flag + " ID: " + esc(String(a.agencyId)) + '</div>' +
      '<p style="margin:26px 0;font-size:14.5px;line-height:1.8;opacity:.85">انضم للوكالة كمضيف. طلبك هيوصل للوكيل في رسائل النظام لكي يقبله أو يرفضه.</p>' +
      '<button type="button" id="haj-go" style="margin-top:auto;flex:none;width:100%;max-width:360px;min-height:54px;border:0;border-radius:99px;font-family:inherit;font-size:17px;font-weight:900;color:#3b0764;background:linear-gradient(180deg,#fde68a,#f59e0b)">' + label + '</button>';
    document.body.appendChild(pg);
    $("haj-back").onclick = function () { pg.remove(); };
    var go = $("haj-go");
    if (!r.canApply || r.applied) { go.disabled = true; go.style.opacity = ".6"; return; }
    go.onclick = async function () {
      go.disabled = true;
      var res = await callEconomyApi("hostAgency/apply", { id: a.agencyId });
      if (!res.ok) { go.disabled = false; return toast(res.error || "تعذر إرسال الطلب"); }
      r.applied = true; HA_CARDS = {}; go.textContent = "طلبك قيد المراجعة ⏳"; go.style.opacity = ".6";
      toast("تم إرسال الطلب للوكيل ✅");
    };
  }
  function haPaintCard(uid, r) {
    var box = $("rpf-agency"); if (!box || box.getAttribute("data-uid") !== String(uid)) return;
    var a = r.agency; if (!a) { box.innerHTML = ""; return; }
    var hint = r.applied ? "⏳" : (r.canApply ? "➕" : "");
    box.innerHTML = '<div class="rvp-ag"><button type="button" class="rvp-ribbon" id="rpf-agency-card"><b>🎙️ ' + esc(a.name) + '</b><span>' + hint + ' ID: ' + esc(String(a.agencyId)) + '</span></button>' +
      (typeof a.owner === "boolean" ? '<span class="rvp-tag">' + (a.owner ? "وكيل" : "مضيف") + '</span>' : "") + '</div>';
    $("rpf-agency-card").onclick = function () { closeSheet(); haJoinPage(uid, r); };
    /* المضيف/الوكيل العادي ياخد إطار الوكالة */
    var av = $("rvp-av"), art = global.RV_CARD_ART || {}, img = av && av.querySelector(":scope > img"), pic = av && av.querySelector(".pic");
    if (img && pic && art.h && img.getAttribute("src") === art.u) { img.src = art.h; pic.style.cssText = "left:32px;top:25px;width:58px;height:58px"; }
  }
  async function haAnswer(type, ref, accept) {
    if (type === "cbInvite") {
      var cr = await callEconomyApi("cb/respond", { reqId: ref, accept: accept });
      if (!cr.ok) { toast(cr.error || "تعذر التنفيذ"); return false; }
      toast(accept ? "اتقبل الارتباط 💞 ابعتوا هدية CB لكي القلب يظهر" : "اترفض الطلب");
      return true;
    }
    var r = type === "agencyOwnerInvite" ? await callEconomyApi("hostAgency/respondOwner", { from: ref, accept: accept })
      : type === "hostInvite" ? await callEconomyApi("hostAgency/respond", { agency: ref, accept: accept })
      : await callEconomyApi(accept ? "hostAgency/approve" : "hostAgency/cancelInvite", { host: ref });
    if (!r.ok) { toast(r.error || "تعذر التنفيذ"); return false; }
    HA_CARDS = {};
    toast(!accept ? "تم الرفض" : (type === "agencyOwnerInvite" ? "تم فتح وكالتك 🎉 افتح (وكالتي) وكمّل البيانات" : type === "hostInvite" ? "تم انضمامك للوكالة 🎉" : "تم قبول المضيف ✅"));
    return true;
  }
  function haNeedsAnswer(m) { return (m.type === "hostInvite" || m.type === "hostApply" || m.type === "agencyOwnerInvite" || m.type === "cbInvite") && !!m.ref && !m.done; }
  function haButtons(m) {
    var b = "flex:1;border:0;border-radius:18px;padding:9px;font-weight:800;font-family:inherit;color:#fff;cursor:pointer;background:";
    return '<div style="display:flex;gap:8px;margin-top:10px"><button type="button" data-ha="1" data-id="' + esc(m.id) + '" style="' + b + '#2eae72">✅ قبول</button><button type="button" data-ha="0" data-id="' + esc(m.id) + '" style="' + b + '#e5484d">✖️ رفض</button></div>';
  }
  /* رسالة منبثقة أول ما توصل دعوة أو طلب انضمام */
  function haPopup() {
    if (!S || !S.me || $("ha-pop")) return;
    var key = "rv_ha_pop_" + S.me.id, seen = [];
    try { seen = JSON.parse(global.localStorage.getItem(key)) || []; } catch (e) { seen = []; }
    var m = sysList().filter(function (x) { return haNeedsAnswer(x) && seen.indexOf(x.id + ":" + x.t) < 0; })[0];
    if (!m) return;
    try { global.localStorage.setItem(key, JSON.stringify(seen.concat(m.id + ":" + m.t).slice(-40))); } catch (e) { /* */ }
    var o = document.createElement("div"); o.id = "ha-pop";
    o.style.cssText = "position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl";
    o.innerHTML = '<div style="width:100%;max-width:340px;background:#1f1836;color:#fff;border-radius:20px;padding:18px;text-align:center"><b style="font-size:17px">' + esc(m.title) + '</b><div style="margin-top:8px;font-size:14px;line-height:1.7">' + esc(m.body) + '</div>' + haButtons(m) + '<button type="button" id="ha-later" style="margin-top:10px;background:none;border:0;color:#bbb;font-family:inherit">بعدين</button></div>';
    document.body.appendChild(o);
    function close() { o.remove(); setTimeout(haPopup, 300); }
    $("ha-later").onclick = close;
    o.querySelectorAll("[data-ha]").forEach(function (btn) {
      btn.onclick = async function () {
        o.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        await haAnswer(m.type, m.ref, btn.getAttribute("data-ha") === "1");
        close();
      };
    });
  }

  /* ===== 🔔 إشعارات النظام (شحن / ترحيب / تنبيهات من الإدارة) ===== */
  var SYS = { mine: {}, bc: {}, welcomed: false };
  var SYS_ICON = { cbInvite: "💞", hostInvite: "🏢", hostApply: "🏢", agencyOwnerInvite: "🏢", topup: "💰", welcome: "👋", alert: "⚠️", info: "🔔" };
  function sysSeenKey() { return "rv_sys_seen_" + (S && S.me ? S.me.id : ""); }
  function sysSeen() { try { return Number(global.localStorage.getItem(sysSeenKey())) || 0; } catch (e) { return 0; } }
  function sysList() {
    var out = [];
    [SYS.mine, SYS.bc].forEach(function (m, i) {
      Object.keys(m || {}).forEach(function (k) {
        var v = m[k]; if (!v || typeof v !== "object" || !(v.title || v.body)) return;
        out.push({ id: (i ? "b_" : "m_") + k, from: String(v.from || ""), title: String(v.title || ""), body: String(v.body || ""), type: String(v.type || "info"), t: Number(v.createdAt) || 0, ref: String((v.type === "hostInvite" ? v.agency : v.type === "hostApply" ? v.host : v.type === "agencyOwnerInvite" ? v.from : v.type === "cbInvite" ? v.reqId : "") || ""), done: String(v.done || "") });
      });
    });
    out.sort(function (a, b) { return b.t - a.t; });
    return out;
  }
  function sysUnread() { var s = sysSeen(); return sysList().filter(function (x) { return x.t > s; }).length; }
  function sysTime(ts) {
    if (!ts) return "";
    try { return new Date(ts).toLocaleString("ar-EG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
  }
  function sysRefreshUi() {
    try { renderTop(); } catch (e) { /* */ }
    try { if (UI.page === "messages") renderMessages(); } catch (e) { /* */ }
    try { if ($("sys-page")) sysRenderPage(); } catch (e) { /* */ }
  }
  function sysMaybeWelcome() {
    if (SYS.welcomed || !cloud.on || !cloud.db || UI.isGuest || !S || !S.me) return;
    var w = S.appSettings && S.appSettings.welcomeMessage;
    if (!w || !w.enabled || !(w.title || w.body)) return;
    SYS.welcomed = true;
    if (SYS.mine && SYS.mine.welcome) return;
    cloud.db.ref("systemMessages/" + S.me.id + "/welcome").set({ title: String(w.title || "أهلاً بيك 👋").slice(0, 80), body: String(w.body || "").slice(0, 500), type: "welcome", createdAt: Date.now() }).catch(function () { /* */ });
  }
  /* تنبيه داخل التطبيق أول ما توصل رسالة جديدة من الإدارة أو النظام */
  function sysNotify() {
    if (!S || !S.me || UI.isGuest) return;
    var m = sysList()[0]; if (!m || m.t <= sysSeen() || haNeedsAnswer(m)) return;
    var key = "rv_sys_ntf_" + S.me.id, last = 0;
    try { last = Number(global.localStorage.getItem(key)) || 0; } catch (e) { /* */ }
    if (m.t <= last) return;
    try { global.localStorage.setItem(key, String(m.t)); } catch (e) { /* */ }
    var old = $("sys-toast"); if (old) old.remove();
    var el = document.createElement("button"); el.id = "sys-toast"; el.type = "button";
    el.innerHTML = "<i>📩</i><span><b>رسالة جديدة: " + esc(m.title || "من الإدارة") + "</b><small>" + esc(String(m.body || "").slice(0, 60)) + "</small></span><em>عرض</em>";
    el.onclick = function () { el.remove(); sysOpenPage(); };
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 9000);
  }
  function sysAttach(myId) {
    onDb("sys_mine", cloud.db.ref("systemMessages/" + myId), "value", function (snap) { SYS.mine = snap.val() || {}; sysMaybeWelcome(); sysRefreshUi(); haPopup(); sysNotify(); }, function () { /* */ });
    onDb("sys_bc", cloud.db.ref("systemBroadcast").orderByChild("createdAt").limitToLast(30), "value", function (snap) { SYS.bc = snap.val() || {}; sysRefreshUi(); sysNotify(); }, function () { /* */ });
  }
  function sysRenderPage() {
    var pg = $("sys-page"); if (!pg) return;
    var list = sysList(), seen = pg.getAttribute("data-seen") ? Number(pg.getAttribute("data-seen")) : 0;
    pg.querySelector(".sysp-body").innerHTML = list.length ? list.map(function (m) {
      return '<div class="sysp-msg' + (m.t > seen ? " new" : "") + ' t-' + esc(m.type) + '"' + (m.from ? ' data-from="' + esc(m.from) + '" style="cursor:pointer"' : "") + '><div class="sysp-ic">' + (m.from ? avatarHTML(resolveLiveUser(m.from), "") : (SYS_ICON[m.type] || "🔔")) + '</div><div class="sysp-main"><div class="sysp-h"><b>' + esc(m.title) + '</b><span>' + esc(sysTime(m.t)) + '</span></div><div class="sysp-t">' + esc(m.body) + '</div>' + (haNeedsAnswer(m) ? haButtons(m) : (m.done === "accepted" ? '<div class="sysp-t">✅ تم القبول</div>' : m.done === "rejected" ? '<div class="sysp-t">✖️ تم الرفض</div>' : "")) + '</div></div>';
    }).join("") : '<div class="sysp-empty">لا توجد إشعارات حتى الآن</div>';
  }
  function sysOpenPage() {
    var old = $("sys-page"); if (old) old.remove();
    var pg = document.createElement("div"); pg.id = "sys-page"; pg.setAttribute("data-seen", String(sysSeen()));
    pg.innerHTML = '<div class="sysp-top"><button type="button" class="sysp-back" aria-label="رجوع">›</button><div class="sysp-title">🔔 إشعارات النظام</div></div><div class="sysp-body"></div>';
    document.body.appendChild(pg);
    pg.querySelector(".sysp-back").onclick = function () { pg.remove(); };
    sysRenderPage();
    pg.querySelector(".sysp-body").onclick = async function (e) {
      var card = e.target.closest("[data-from]");
      if (card && !e.target.closest("[data-ha]")) {
        openUserProfile(card.getAttribute("data-from"));
        var up = document.getElementById("up-page"); if (up) up.style.zIndex = "2147483000";
        return;
      }
      var btn = e.target.closest("[data-ha]"); if (!btn || btn.disabled) return;
      var m = sysList().filter(function (x) { return x.id === btn.getAttribute("data-id"); })[0]; if (!m) return;
      btn.disabled = true;
      if (!(await haAnswer(m.type, m.ref, btn.getAttribute("data-ha") === "1"))) btn.disabled = false;
    };
    var newest = sysList()[0]; if (newest) { try { global.localStorage.setItem(sysSeenKey(), String(Math.max(newest.t, Date.now() - 1000))); } catch (e) { /* */ } }
    renderTop(); if (UI.page === "messages") renderMessages();
  }

  function chatRows() {
    var ids = Object.keys(S.dms || {}).filter(function (k) { return (S.dms[k] || []).length && !isBlockedEitherWay(k); });
    ids.sort(function (a, b) { var x = S.dms[a], y = S.dms[b]; return (y[y.length - 1].t || 0) - (x[x.length - 1].t || 0); });
    return ids.map(function (id) {
      var m = S.dms[id][S.dms[id].length - 1], c = S.unread[id] || 0, u = resolveLiveUser(id);
      return '<div class="rv-fr" data-user="' + esc(id) + '"><span class="rv-fr-av" data-prof="' + esc(id) + '">' + avatarHTML(u, "") + (u.online ? "<em></em>" : "") + '</span><span class="rv-fr-main"><b>' + esc(u.name) + '</b><small>' + esc(String(m.text || "📷 صورة").slice(0, 40)) + '</small>' + followChip(id) + '</span>' + (c ? '<span class="rvi-n">' + c + '</span>' : "") + '</div>';
    }).join("");
  }
  /* صفحة الدردشة: المحادثات والأصدقاء في مكان واحد */
  function chatPageParts() {
    var chats = UI.ftab === "chats";
    $("dm-list").classList.toggle("hidden", !chats);
    $("friends-list").classList.toggle("hidden", chats);
    $("find-box").classList.toggle("hidden", UI.ftab !== "find");
    $("req-count").textContent = (S.requests || []).length ? "(" + S.requests.length + ")" : "";
    $("sent-count").textContent = (S.sentReq || []).length ? "(" + S.sentReq.length + ")" : "";
    setTabs("friends-tabs", "data-ftab", UI.ftab);
    return chats;
  }
  function renderMessages() {
    var box = $("dm-list"); if (!box || !S) return;
    if (!chatPageParts()) return renderFriends();
    box.innerHTML = sysCardHTML() + (chatRows() || '<div class="gift-showcase-empty">لا توجد رسائل بعد</div>');
    bindQuickActs(box);
  }
  function sysCardHTML() {
    var sl = sysList(), su = sysUnread(), top = sl[0];
    return '<div class="glass sys-card" data-sys="1"><div class="sys-ic">🔔</div><div style="flex:1;min-width:0"><b>إشعارات النظام</b><div class="meta">' +
      (top ? esc(String(top.title || top.body).slice(0, 44)) : "لا توجد إشعارات بعد") + '</div></div><div class="sys-side">' + (top ? '<span class="sys-time">' + esc(sysTime(top.t)) + '</span>' : "") + (su ? '<span class="sys-dot">' + su + '</span>' : "") + '</div></div>';
  }

  /* ===== شحن العملات + تحويل الماسات + متجر الإطارات ===== */
  var DEFAULT_PAY_NUMBER = "01044049390";
  var DEFAULT_TOPUP_PACKAGES = [
    { id: "p50", coins: 50000, price: 50 }, { id: "p100", coins: 100000, price: 100 },
    { id: "p250", coins: 250000, price: 250 }, { id: "p500", coins: 500000, price: 500 },
    { id: "p1000", coins: 1000000, price: 1000 }, { id: "p2500", coins: 2500000, price: 2500 }
  ];
  function topupPackages() {
    var v = S && S.appSettings && S.appSettings.topupPackages;
    var arr = Array.isArray(v) ? v : (v && typeof v === "object" ? Object.keys(v).map(function (k) { return v[k]; }) : []);
    arr = arr.filter(function (p) { return p && Number(p.coins) > 0 && Number(p.price) > 0; })
      .map(function (p, i) { return { id: String(p.id || ("p" + i)), coins: Math.floor(Number(p.coins)), price: Number(p.price) }; });
    return arr.length ? arr : DEFAULT_TOPUP_PACKAGES;
  }
  function payNumber() { return String((S && S.appSettings && S.appSettings.payNumber) || DEFAULT_PAY_NUMBER); }
  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error("read")); };
      fr.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("img")); };
        img.onload = function () {
          var sc = Math.min(1, 1000 / Math.max(img.width, img.height));
          var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(img.width * sc)); cv.height = Math.max(1, Math.round(img.height * sc));
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          var q = 0.7, out = cv.toDataURL("image/jpeg", q);
          while (out.length > 600000 && q > 0.3) { q -= 0.1; out = cv.toDataURL("image/jpeg", q); }
          resolve(out);
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function topupStatusText(s) { return s === "approved" ? "✅ تم الشحن" : s === "rejected" ? "❌ مرفوض" : "⏳ قيد المراجعة"; }
  function openTopupSheet() {
    if (UI.isGuest || !S || !S.me) { toast("سجّل الدخول بحسابك أولاً"); return; }
    var pk = topupPackages(), tops = S.topups || {};
    var hist = Object.keys(tops).map(function (id) { return tops[id]; }).sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); }).slice(0, 5);
    openSheet('<h3>💳 شحن العملات</h3><div class="meta">اختر الباقة، حوّل المبلغ، وارفع صورة التحويل</div>' +
      '<div class="tp-grid">' + pk.map(function (p) {
        return '<button type="button" class="tp-pkg" data-pkg="' + esc(p.id) + '"><span class="tp-coins">🪙 ' + fmtCoins(p.coins) + '</span><span class="tp-price">' + esc(p.price) + ' جنيه</span></button>';
      }).join("") + '</div>' +
      (hist.length ? '<div class="meta" style="margin-top:10px">آخر طلباتك</div>' + hist.map(function (t) {
        return '<div class="tp-hist"><span>🪙 ' + fmtCoins(t.coins) + ' — ' + esc(t.price) + ' جنيه</span><b>' + topupStatusText(t.status) + '</b></div>';
      }).join("") : ""));
    var btns = $("sheet").querySelectorAll(".tp-pkg");
    for (var i = 0; i < btns.length; i++) btns[i].onclick = function () {
      var id = this.getAttribute("data-pkg"), p = pk.filter(function (x) { return x.id === id; })[0];
      if (p) openTopupConfirm(p);
    };
  }
  function openTopupConfirm(p) {
    var num = payNumber();
    openSheet('<h3>💳 باقة ' + fmtCoins(p.coins) + ' 🪙</h3>' +
      '<div class="glass" style="padding:12px;text-align:center;margin:8px 0">' +
      '<div>حوّل <b>' + esc(p.price) + ' جنيه</b> على الرقم</div>' +
      '<div class="tp-num">' + esc(num) + '</div>' +
      '<button class="btn sm ghost" id="tp-copy" type="button">📋 نسخ الرقم</button></div>' +
      '<div class="meta" style="margin-bottom:6px">بعد التحويل ارفع صورة (سكرين) التحويل ثم اضغط تأكيد</div>' +
      '<input type="file" id="tp-file" accept="image/*" />' +
      '<img id="tp-prev" class="hidden" alt="" style="max-width:100%;max-height:200px;margin:8px auto;display:block;border-radius:10px" />' +
      '<button class="btn block" id="tp-send" type="button">✅ تأكيد التحويل</button>' +
      '<button class="btn ghost block" id="tp-back" type="button" style="margin-top:6px">رجوع</button>');
    var file = null;
    $("tp-copy").onclick = function () {
      try { navigator.clipboard.writeText(num).then(function () { toast("تم نسخ الرقم"); }, function () { toast(num); }); } catch (e) { toast(num); }
    };
    $("tp-back").onclick = openTopupSheet;
    $("tp-file").onchange = function () {
      file = this.files && this.files[0] || null;
      var pv = $("tp-prev");
      if (file) { pv.src = URL.createObjectURL(file); pv.classList.remove("hidden"); } else pv.classList.add("hidden");
    };
    $("tp-send").onclick = async function () {
      if (!file) { toast("ارفع صورة التحويل أولاً"); return; }
      var btn = this; btn.disabled = true; btn.textContent = "جاري الإرسال...";
      try {
        var shot = await compressImageFile(file);
        var res = await callEconomyApi("topupRequest", { packageId: p.id, screenshot: shot });
        if (res && res.ok) { toast("تم إرسال الطلب ✅ هيتم مراجعته وشحن رصيدك"); closeSheet(); return; }
        toast((res && res.error) || "تعذر إرسال الطلب");
      } catch (e) { toast("تعذر قراءة الصورة — جرّب صورة تانية"); }
      btn.disabled = false; btn.textContent = "✅ تأكيد التحويل";
    };
  }
  function openConvertSheet() {
    if (UI.isGuest || !S || !S.me) { toast("سجّل الدخول بحسابك أولاً"); return; }
    var diamonds = Math.max(0, Math.floor(Number(S.me.diamonds || 0)));
    var rate = Number(S.appSettings && S.appSettings.diamondToCoin);
    if (!Number.isFinite(rate) || rate <= 0) rate = 0.5;
    var presets = [800000, 4000000, 5600000, 8000000, 12000000, 16000000];
    function quote(n) { return Math.floor(n * rate); }
    openSheet('<h3>💎 تحويل الماسات إلى عملات</h3>' +
      '<div class="meta">رصيد الماسات: 💎 ' + fmtCoins(diamonds) + ' — كل ماسة = ' + rate + ' عملة</div>' +
      '<div class="exchange-options">' + presets.map(function (n) {
        return '<button type="button" class="exchange-option" data-exchange="' + n + '"><span>💎 ' + fmtCoins(n) + '</span><b>🪙 ' + fmtCoins(quote(n)) + '</b></button>';
      }).join("") + '</div>' +
      '<label class="meta" for="cv-amt">تخصيص عدد الماسات</label>' +
      '<input id="cv-amt" type="number" min="1" max="' + diamonds + '" inputmode="numeric" placeholder="اكتب عدد الماسات" style="width:100%;margin:8px 0" />' +
      '<div class="exchange-preview" id="cv-preview">ستحصل على 🪙 0</div>' +
      '<button class="btn block" id="cv-go" type="button">استبدل الآن</button>');
    function updatePreview() {
      var n = Math.floor(Number($("cv-amt").value) || 0);
      $("cv-preview").textContent = "ستحصل على 🪙 " + fmtCoins(quote(Math.max(0, n)));
    }
    $("cv-amt").oninput = updatePreview;
    var options = $("sheet").querySelectorAll("[data-exchange]");
    for (var i = 0; i < options.length; i++) options[i].onclick = function () {
      $("cv-amt").value = this.getAttribute("data-exchange"); updatePreview();
    };
    $("cv-go").onclick = async function () {
      var amount = Math.floor(Number($("cv-amt").value));
      if (!(amount > 0)) { toast("اكتب عدد الماسات"); return; }
      if (amount > diamonds) { toast("رصيد الماسات غير كافٍ"); return; }
      if (!(quote(amount) > 0)) { toast("المبلغ صغير جداً للتحويل"); return; }
      if (!global.confirm("تحويل " + fmtCoins(amount) + " ماسة إلى " + fmtCoins(quote(amount)) + " عملة؟")) return;
      var btn = this; btn.disabled = true;
      var res = await callEconomyApi("convertDiamonds", { amount: amount });
      btn.disabled = false;
      if (res && res.ok) {
        S.me.diamonds = Number(res.diamonds || 0);
        S.me.coins = Number(res.balance || 0);
        toast("تم التحويل بنجاح 🪙 " + fmtCoins(res.gained) + " عملة — تقدر تستخدمها في الغرف");
        closeSheet(); renderProfile(); renderTop();
      } else toast((res && res.error) || "تعذر التحويل");
    };
  }
  function renderFrameStore() {
    var box = $("pf-store-list"); if (!box || !S) return;
    var cat = S.frameCatalog || {};
    var list = Object.keys(cat).map(function (id) { var f = cat[id] || {}; return Object.assign({}, f, { id: id }); })
      .filter(function (f) { return f.forSale === true && f.active !== false && f.imageUrl; })
      .sort(function (a, b) { return Number(a.price || 0) - Number(b.price || 0); });
    if (!list.length) { box.innerHTML = '<div class="meta">المتجر فاضي حالياً — ستظهر الإطارات هنا قريباً 🛍️</div>'; return; }
    var owned = {}; getOwnedProfileFrames().forEach(function (f) { owned[f.id] = true; });
    box.innerHTML = list.map(function (f) {
      var has = !!owned[f.id], days = Number(f.days || 0);
      return '<div class="pf-frame-item"><div class="pf-frame-preview"><img src="' + esc(vipSrc(f.imageUrl)) + '" alt="' + esc(f.name || "إطار") + '" loading="lazy"></div>' +
        '<div class="pf-frame-info"><b>' + esc(f.name || "إطار") + '</b><small>' + (days ? "مدة " + days + " يوم" : "دائم") + '</small><small>🪙 ' + fmtCoins(Number(f.price || 0)) + '</small></div>' +
        (has ? '<button class="btn sm ghost" type="button" disabled>✅ مملوك</button>'
             : '<button class="btn sm ok" type="button" data-buy-frame="' + esc(f.id) + '" data-price="' + esc(Number(f.price || 0)) + '" data-name="' + esc(f.name || "إطار") + '">شراء</button>') + '</div>';
    }).join("");
  }
  async function buyFrameAction(id, price, name) {
    if (UI.isGuest) { toast("سجّل الدخول بحسابك أولاً"); return; }
    if (!global.confirm("شراء «" + name + "» مقابل " + fmtCoins(price) + " عملة؟")) return;
    var res = await callEconomyApi("buyFrame", { frameId: id });
    if (res && res.ok) { toast("تم شراء الإطار 🎉 هتلاقيه في 🎒 الحقيبة"); renderProfile(); }
    else toast((res && res.error) || "تعذر شراء الإطار");
  }

  /* ===================================================================
   * 🚗 الدخوليات — المتجر + الحقيبة (نفس فكرة الإطارات)
   * - الكتالوج: app_settings/entrances/{id} = { name, imageUrl, soundUrl, durationSec, forSale, price, days, active }
   * - الشراء:  سيرفر الرصيد /buyEntrance بيخصم العملات ويكتب users/{uid}/entrances/{id}
   * - التفعيل: المستخدم يختار من الحقيبة → publicProfiles/{uid}/activeEntrance (لكي يشوفها كل الذي في الغرفة)
   * =================================================================== */
  function getEntranceCatalog() {
    var st = (S && S.appSettings) || {};
    return (st.entrances && typeof st.entrances === "object") ? st.entrances : {};
  }
  function getOwnedEntrances() {
    var raw = (S && S.me && S.me.entrances && typeof S.me.entrances === "object") ? S.me.entrances : {};
    var t = Date.now();
    return Object.keys(raw).map(function (k) { var e = raw[k] || {}; return Object.assign({}, e, { id: e.id || k }); })
      .filter(function (e) { return e.imageUrl && (!Number(e.expiresAt) || Number(e.expiresAt) > t); })
      .sort(function (a, b) { return Number(b.grantedAt || 0) - Number(a.grantedAt || 0); });
  }
  function entCardHTML(e, info, btns) {
    return '<div class="pf-frame-item pf-ent-item"><div class="pf-frame-preview">' + efMediaHTML(e.imageUrl, "", e.name || "دخولية") + '</div>' +
      '<div class="pf-frame-info"><b>' + esc(e.name || "دخولية") + '</b>' + info + '</div>' +
      '<div class="pf-ent-btns">' + btns + '</div></div>';
  }
  function renderEntranceStore() {
    var box = $("pf-entry-store-list"); if (!box || !S) return;
    var cat = getEntranceCatalog();
    var list = Object.keys(cat).map(function (id) { var e = cat[id] || {}; return Object.assign({}, e, { id: id }); })
      .filter(function (e) { return e.forSale === true && e.active !== false && efOkUrl(e.imageUrl); })
      .sort(function (a, b) { return (Number(a.order || 0) - Number(b.order || 0)) || (Number(a.price || 0) - Number(b.price || 0)); });
    if (!list.length) { box.innerHTML = '<div class="meta">لا توجد دخوليات في المتجر حالياً — ستظهر هنا قريباً 🚗</div>'; return; }
    var owned = {}; getOwnedEntrances().forEach(function (e) { owned[e.id] = true; });
    box.innerHTML = list.map(function (e) {
      var days = Number(e.days || 0), has = !!owned[e.id];
      var info = '<small>' + (days ? "مدة " + days + " يوم" : "دائمة") + (e.soundUrl ? " • 🔊 بصوت" : "") + '</small><small>🪙 ' + fmtCoins(Number(e.price || 0)) + '</small>';
      var btns = '<button class="btn sm ghost" type="button" data-ent-pv="' + esc(e.id) + '" data-ent-src="store">▶ معاينة</button>' +
        (has ? '<button class="btn sm ghost" type="button" disabled>✅ مملوكة</button>'
             : '<button class="btn sm ok" type="button" data-buy-ent="' + esc(e.id) + '" data-price="' + esc(Number(e.price || 0)) + '" data-name="' + esc(e.name || "دخولية") + '">شراء</button>');
      return entCardHTML(e, info, btns);
    }).join("");
  }
  async function buyEntranceAction(id, price, name) {
    if (UI.isGuest) { toast("سجّل الدخول بحسابك أولاً"); return; }
    if (!global.confirm("شراء دخولية «" + name + "» مقابل " + fmtCoins(price) + " عملة؟")) return;
    var res = await callEconomyApi("buyEntrance", { entranceId: id });
    if (res && res.ok) { toast("تم شراء الدخولية 🎉 هتلاقيها في 🎒 الحقيبة وتفعّلها وقت ما تحب"); renderProfile(); }
    else toast((res && res.error) || "تعذر شراء الدخولية");
  }
  function renderEntranceBag() {
    var box = $("pf-entries-list"); if (!box || !S || !S.me) return;
    var list = getOwnedEntrances();
    var active = S.me.activeEntrance || (cloud.usersMap[S.me.id] || {}).activeEntrance || null;
    if (!list.length) { box.innerHTML = '<div class="meta">ما عندكش دخوليات — اشتري من 🛍️ المتجر ← الدخولة 🚗</div>'; return; }
    box.innerHTML = list.map(function (e) {
      var isActive = !!(active && active.id === e.id);
      var exp = Number(e.expiresAt) ? 'ينتهي: ' + esc(new Date(Number(e.expiresAt)).toLocaleDateString("ar-EG")) : "بدون انتهاء";
      var info = '<small>' + exp + '</small><small>' + (isActive ? "✅ مفعّلة" : "⏸️ غير مفعّلة") + '</small>';
      var btns = '<button class="btn sm ghost" type="button" data-ent-pv="' + esc(e.id) + '" data-ent-src="bag">▶ معاينة</button>' +
        '<button class="btn sm ' + (isActive ? "ghost" : "ok") + '" type="button" data-ent-action="' + (isActive ? "off" : "on") + '" data-ent-id="' + esc(e.id) + '">' + (isActive ? "إيقاف ⏹" : "تفعيل 🚗") + '</button>';
      return entCardHTML(e, info, btns);
    }).join("");
  }
  async function setActiveEntrance(entId) {
    if (!S || !S.me || !cloud.on || !cloud.db || UI.isGuest) { toast("سجّل الدخول لاستخدام الحقيبة"); return; }
    var chosen = null;
    if (entId) {
      chosen = getOwnedEntrances().filter(function (e) { return e.id === entId; })[0];
      if (!chosen) { toast("الدخولية هذه ليس في حقيبتك أو انتهت صلاحيتها"); return; }
    }
    var active = chosen ? { id: chosen.id, name: chosen.name || "دخولية", imageUrl: chosen.imageUrl, soundUrl: chosen.soundUrl || "", durationSec: Number(chosen.durationSec || 5), expiresAt: Number(chosen.expiresAt || 0) } : null;
    if (active) { var cl = getEntranceCatalog()[chosen.id]; var dsp = efDisp(cl || chosen); ["mode", "opacity", "bgDim", "size", "side"].forEach(function (k) { if (dsp[k] != null) active[k] = dsp[k]; }); }
    var uid = S.me.id, updates = {};
    updates["publicProfiles/" + uid + "/activeEntrance"] = active;
    updates["users/" + uid + "/activeEntrance"] = active;
    try {
      await cloud.db.ref().update(updates);
      S.me.activeEntrance = active;
      cloud.usersMap[uid] = Object.assign({}, cloud.usersMap[uid] || {}, { activeEntrance: active });
      renderProfile();
      toast(active ? "تم تفعيل الدخولية 🚗 ستظهر لما تدخل أي غرفة" : "تم إيقاف الدخولية — ستظهر الدخولية الافتراضية");
    } catch (e) { toast("تعذر تحديث الدخولية، تحقق من قواعد Firebase"); }
  }
  function previewEntranceById(id, src) {
    var item = null;
    if (src === "bag") item = getOwnedEntrances().filter(function (e) { return e.id === id; })[0];
    else { var c = getEntranceCatalog()[id]; if (c) item = Object.assign({ id: id }, c); }
    if (!item || !efOkUrl(item.imageUrl)) { toast("تعذر عرض المعاينة"); return; }
    var live = getEntranceCatalog()[id]; if (live) item = Object.assign({}, item, efDisp(live));
    efPreview(efNorm(item));
  }

  function getOwnedProfileFrames() {
    var raw = S && S.me && S.me.profileFrames && typeof S.me.profileFrames === "object" ? S.me.profileFrames : {};
    var t = Date.now();
    var activeId = S && S.me && S.me.activeProfileFrame ? S.me.activeProfileFrame.id : null;
    var list = Object.keys(raw).map(function (id) { return raw[id] || {}; }).filter(function (f) {
      return !!(f.id && f.imageUrl && (!Number(f.expiresAt) || Number(f.expiresAt) > t));
    });
    /* دمج الإطارات المتكررة (نفس الصورة): نحتفظ بالمرتدى حالياً، وإلا الأطول مدة (0 = دائم) */
    var byImg = {};
    list.forEach(function (f) {
      var k = String(f.imageUrl), cur = byImg[k];
      var exp = Number(f.expiresAt) || Infinity, curExp = cur ? (Number(cur.expiresAt) || Infinity) : -1;
      if (!cur || f.id === activeId || (cur.id !== activeId && exp > curExp)) byImg[k] = f;
    });
    return Object.keys(byImg).map(function (k) { return byImg[k]; })
      .sort(function (a, b) { return Number(b.grantedAt || 0) - Number(a.grantedAt || 0); });
  }
  /* 🏅 الشارات: المتجر (عرض الأنواع — بتتمنح من الإدارة) + الحقيبة (تركيب / خلع) */
  function badgeTypeList() {
    var types = cloud.badgeTypes || {}, out = [];
    for (var k = 1; k <= 5; k++) { var b = types[k] || {}; out.push({ id: k, name: b.name || ("شارة " + k), url: b.url || "", size: Math.max(12, Math.min(64, Number(b.size) || 22)) }); }
    return out;
  }
  function badgeImg(b, px) { return b.url ? "<img src='" + esc(b.url) + "' alt='" + esc(b.name) + "' style='height:" + (px || 40) + "px;width:auto' loading='lazy'>" : "<span>🏅</span>"; }
  function renderBadgeStore() {
    var box = $("pf-badge-store-list"); if (!box) return;
    box.innerHTML = badgeTypeList().map(function (b) {
      return '<div class="pf-frame-item"><div class="pf-frame-preview">' + badgeImg(b, 44) + '</div><div class="pf-frame-info"><b>' + esc(b.name) + '</b><small>🎁 تُمنح من الإدارة</small></div></div>';
    }).join("");
  }
  function renderBadgeBag() {
    var box = $("pf-badges-list"); if (!box || !S || !S.me) return;
    var own = S.me.badgeOwn || {}, active = Number((cloud.userBadges || {})[S.me.id]) || 0, me = S.me.id, rows = [];
    badgeTypeList().forEach(function (b) {
      if (!own[b.id]) return;
      var on = active === b.id;
      rows.push('<div class="pf-frame-item"><div class="pf-frame-preview">' + badgeImg(b, 40) + '</div><div class="pf-frame-info"><b>' + esc(b.name) + '</b><small>' + (on ? '✅ مركّبة على بروفايلك' : 'ليس مركّبة') + '</small></div>' +
        '<button class="btn sm ' + (on ? 'ghost' : 'ok') + '" type="button" data-badge-action="' + (on ? 'remove' : 'equip') + '" data-badge-id="' + b.id + '">' + (on ? 'اخلع ✖' : 'ركّب ✔') + '</button> <button class="btn sm ghost" type="button" data-badge-del="' + b.id + '" title="شيلها من الحقيبة">🗑</button></div>');
    });
    var builtin = [];
    if (agentBadgeOf(me)) builtin.push({ key: "agent", html: RVB.agent(agentBadgeOf(me)), name: "شارة الوكيل" });
    if (gmBadgeOf(me)) builtin.push({ key: "gm", html: RVB.gm(), name: "شارة المدير العام" });
    if (bdBadgeOf(me)) builtin.push({ key: "bd", html: RVB.bd(), name: "شارة BD" });
    [["sa", "شارة Super Admin"], ["ag", "شارة Agency"], ["host", "شارة Host"]].forEach(function (r) { if (roleBadgeOf(me, r[0])) builtin.push({ key: r[0], html: RVB.role(r[0], "s"), name: r[1] }); });
    if (S.me.isAdmin) builtin.push({ key: "admin", html: RVB.admin(), name: "شارة الأدمن" });
    builtin.forEach(function (x) {
      var hid = badgeHidden(me, x.key);
      rows.push('<div class="pf-frame-item"><div class="pf-frame-preview">' + x.html + '</div><div class="pf-frame-info"><b>' + esc(x.name) + '</b><small>' + (hid ? '🚫 مخفية من البروفايل' : '✅ ظاهرة على البروفايل') + '</small></div>' +
        '<button class="btn sm ' + (hid ? 'ok' : 'ghost') + '" type="button" data-badge-hide="' + x.key + '" data-hide="' + (hid ? '0' : '1') + '">' + (hid ? 'اظهرها ✔' : 'اخفيها ✖') + '</button></div>');
    });
    box.innerHTML = rows.length ? rows.join("") : '<div class="meta">ما عندكش شارات حالياً — الإدارة بتمنحها</div>';
  }
  /* شيل شارة من الحقيبة (المالك بس، والقاعدة في Firebase بتسمح بالحذف فقط) */
  async function removeOwnedBadge(typeId) {
    if (!S || !S.me || !cloud.on || !cloud.db || UI.isGuest) { toast('سجّل الدخول'); return; }
    if (!confirm('متأكد إنك تريد تشيل الشارة هذه من الحقيبة؟')) return;
    try {
      await cloud.db.ref("userBadgeOwn/" + S.me.id + "/" + typeId).remove();
      if (Number((cloud.userBadges || {})[S.me.id]) === typeId) await cloud.db.ref("userBadges/" + S.me.id).remove();
      toast('اتشالت الشارة من الحقيبة');
    } catch (e) { toast('تعذر الحذف'); }
  }
  async function setUserBadge(typeId) {
    if (!S || !S.me || !cloud.on || !cloud.db || UI.isGuest) { toast('سجّل الدخول لاستخدام الحقيبة'); return; }
    var own = S.me.badgeOwn || {};
    if (typeId && !own[typeId]) { toast('الشارة هذه ليس في حقيبتك'); return; }
    try {
      await cloud.db.ref("userBadges/" + S.me.id).set(typeId || null);
      cloud.userBadges = Object.assign({}, cloud.userBadges || {}); if (typeId) cloud.userBadges[S.me.id] = typeId; else delete cloud.userBadges[S.me.id];
      renderBadgeBag(); renderProfile();
      toast(typeId ? 'تم تركيب الشارة 🏅' : 'تم خلع الشارة');
    } catch (e) { toast('تعذر تحديث الشارة، تحقق من قواعد Firebase'); }
  }
  function renderProfileFramesBag() {
    var box = $("pf-frames-list"); if (!box || !S || !S.me) return;
    var frames = getOwnedProfileFrames();
    var active = S.me.activeProfileFrame || (cloud.usersMap[S.me.id] || {}).activeProfileFrame || null;
    if (!frames.length) { box.innerHTML = '<div class="meta">\u062d\u0642\u064a\u0628\u062a\u0643 \u0641\u0627\u0631\u063a\u0629 \u062d\u0627\u0644\u064a\u0627\u064b \u2014 \u0627\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0625\u062f\u0627\u0631\u0629 \u0625\u0631\u0633\u0627\u0644 \u0625\u0637\u0627\u0631 \u0644\u0643 \ud83c\udf81</div>'; return; }
    box.innerHTML = frames.map(function (f) {
      var isActive = !!(active && active.id === f.id);
      var expiry = Number(f.expiresAt) ? '\u064a\u0646\u062a\u0647\u064a: ' + esc(new Date(Number(f.expiresAt)).toLocaleDateString('ar-EG')) : '\u0628\u062f\u0648\u0646 \u0627\u0646\u062a\u0647\u0627\u0621';
      return '<div class="pf-frame-item"><div class="pf-frame-preview"><img src="' + esc(vipSrc(f.imageUrl)) + '" alt="' + esc(f.name || '\u0625\u0637\u0627\u0631') + '" loading="lazy"></div>' +
        '<div class="pf-frame-info"><b>' + esc(f.name || '\u0625\u0637\u0627\u0631 \u0634\u062e\u0635\u064a') + '</b><small>' + expiry + '</small><small>' + (isActive ? '\u2705 \u0645\u0633\u062a\u062e\u062f\u0645 \u062d\u0627\u0644\u064a\u0627\u064b' : '\ud83d\udce6 \u062f\u0627\u062e\u0644 \u0627\u0644\u062d\u0642\u064a\u0628\u0629') + '</small></div>' +
        '<button class="btn sm ' + (isActive ? 'ghost' : 'ok') + '" type="button" data-frame-action="' + (isActive ? 'remove' : 'equip') + '" data-frame-id="' + esc(f.id) + '">' + (isActive ? '\u062e\u0644\u0639 \u2716' : '\u0644\u0628\u0633 \ud83d\udc51') + '</button></div>';
    }).join('');
  }
  async function setProfileFrame(frameId) {
    if (!S || !S.me || !cloud.on || !cloud.db || UI.isGuest) { toast('\u0633\u062c\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0644\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0627\u0644\u062d\u0642\u064a\u0628\u0629'); return; }
    var frames = getOwnedProfileFrames(), chosen = frames.find(function (f) { return f.id === frameId; });
    if (frameId && !chosen) { toast('\u0647\u0630\u0627 \u0627\u0644\u0625\u0637\u0627\u0631 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f \u0641\u064a \u062d\u0642\u064a\u0628\u062a\u0643 \u0623\u0648 \u0627\u0646\u062a\u0647\u062a \u0635\u0644\u0627\u062d\u064a\u062a\u0647'); return; }
    var active = chosen ? { id: chosen.id, name: chosen.name || '\u0625\u0637\u0627\u0631 \u0634\u062e\u0635\u064a', imageUrl: chosen.imageUrl, expiresAt: Number(chosen.expiresAt || 0) } : null;
    var uid = S.me.id, updates = {};
    updates['publicProfiles/' + uid + '/activeProfileFrame'] = active;
    updates['users/' + uid + '/activeProfileFrame'] = active;
    try {
      await cloud.db.ref().update(updates);
      S.me.activeProfileFrame = active;
      cloud.usersMap[uid] = Object.assign({}, cloud.usersMap[uid] || {}, { activeProfileFrame: active });
      renderProfile(); renderRoom(); toast(active ? '\u062a\u0645 \u062a\u0631\u0643\u064a\u0628 \u0627\u0644\u0625\u0637\u0627\u0631 \u062d\u0648\u0644 \u0635\u0648\u0631\u062a\u0643 \ud83d\udc51' : '\u062a\u0645\u062a \u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0625\u0637\u0627\u0631');
    } catch (e) { toast('\u062a\u0639\u0630\u0631 \u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0625\u0637\u0627\u0631\u060c \u062a\u062d\u0642\u0642 \u0645\u0646 \u0642\u0648\u0627\u0639\u062f Firebase'); }
  }

  /* يحفظ مكان التمرير حتى لا تقفز الصفحة لأعلى/لأسفل عند أي تحديث */
  var pfScrollUntil = 0, pfDeferTimer = null, pfScrollWired = false;
  function wireProfileScrollGuard() {
    if (pfScrollWired) return; pfScrollWired = true;
    var bump = function () { pfScrollUntil = Date.now() + 280; };
    window.addEventListener("scroll", bump, { passive: true });
    window.addEventListener("touchmove", bump, { passive: true });
    window.addEventListener("wheel", bump, { passive: true });
  }
  function renderProfile() {
    wireProfileScrollGuard();
    var nowT = Date.now();
    if (nowT < pfScrollUntil) {
      /* المستخدم بيسكرول: أجّل إعادة الرسم لحد ما يوقف لكي الصفحة ما تهنجش */
      if (pfDeferTimer) clearTimeout(pfDeferTimer);
      pfDeferTimer = setTimeout(function () { pfDeferTimer = null; renderProfile(); }, pfScrollUntil - nowT + 40);
      return;
    }
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    try { renderProfileInner(); } finally {
      var y2 = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (Math.abs(y2 - y) > 1) window.scrollTo(0, y);
    }
  }
  function renderProfileHero(u) {
    function t(id, v) { var e = $(id); if (e) e.textContent = v; }
    t("pf-ach-vip", "VIP " + (getEffectiveVip(u) || 0)); t("pf-ach-wealth", "Lv." + computeLevelFromXp(u.xp || 0));
    t("pf-ach-charm", "Lv." + getCharmLevel(u.charm || 0)); t("pf-ach-ver", u.verified ? "✓" : "—");
  }
  function renderProfileInner() {
    if (!S) return;
    var u = resolveLiveUser(S.me.id);
    setAvatarEl($("pf-avatar"), u);
    $("pf-name").textContent = u.name || "\u0645\u0633\u062a\u062e\u062f\u0645";
    $("pf-id").textContent = "ID: " + (u.specialId || "\u2014");
    $("pf-bio").textContent = u.bio || "";
    $("pf-gender-age").textContent = [u.gender, u.age].filter(Boolean).join(" \u2022 ") || "\u2014";
    $("pf-followers-count").textContent = getMyFollowersCount();
    $("pf-following-count").textContent = getMyFollowingCount();
    $("pf-friends-count").textContent = getMyFriendsCount();
    $("pf-user-level").classList.add("rvh"); $("pf-charm-level").classList.add("rvh");
    $("pf-user-level").innerHTML = RVB.level(computeLevelFromXp(u.xp || 0));
    $("pf-charm-level").innerHTML = RVB.charm(getCharmLevel(u.charm || 0));
    var agHost = $("pf-agent-badge");
    var vl = document.querySelector("#pf-vip-btn .me-vip-lv"); if (vl) vl.textContent = "VIP " + getEffectiveVip(S.me);
    if (agHost) { var agk = agentBadgeOf(S.me.id); var ubx = badgeHidden(S.me.id, "custom") ? "" : ubBadgeHTML(S.me.id); agHost.innerHTML = (agk && !badgeHidden(S.me.id, "agent") ? RVB.agent(agk) : "") + (gmBadgeOf(S.me.id) && !badgeHidden(S.me.id, "gm") ? RVB.gm() : "") + (bdBadgeOf(S.me.id) && !badgeHidden(S.me.id, "bd") ? RVB.bd() : "") + roleBadgesHTML(S.me.id, "l", false) + (u.isAdmin && !badgeHidden(S.me.id, "admin") ? RVB.admin() : "") + (ubx ? "<span class='rv-ub-w'>" + ubx + "</span>" : ""); }
    $("pf-vip-badge").textContent = "VIP " + (getEffectiveVip(u) || 0);
    renderProfileFramesBag();
    renderFrameStore();
    renderEntranceBag();
    try { renderBadgeBag(); renderBadgeStore(); } catch (e) { /* */ }
    renderEntranceStore();
    renderProfileExtras();
    ckUpdateBadge();
    try { renderCheckinLog(); } catch (e) { /* */ }
    renderProfileHero(u);
    if ($("pf-gender-chip")) $("pf-gender-chip").innerHTML = genderChip(S.me);
    var bs = $("pf-badge-slot");
    if (bs && !UI.isGuest) {
      var hb = $("pf-ha-badge");
      if (!hb) { hb = document.createElement("span"); hb.id = "pf-ha-badge"; bs.appendChild(hb); }
      if (hb.getAttribute("data-habadge") !== String(S.me.id)) { hb.setAttribute("data-habadge", S.me.id); hb.removeAttribute("data-v"); hb.innerHTML = ""; }
      haProfileCard(S.me.id);
    }
    if ($("pf-charm-value")) $("pf-charm-value").textContent = pvShort(u.charm || 0);
    if ($("pf-wallet-diamonds")) $("pf-wallet-diamonds").textContent = fmtCoins(S.me.diamonds || 0);
    $("pf-blocked-count").textContent = (S.blocked || []).length;
    $("pf-admin-btn").classList.toggle("hidden", !u.isAdmin);
    $("pf-agent-btn").classList.toggle("hidden", !(u.isAgent || (u.id === S.me.id && S.me.isAgent)));
    if ($("pf-agency-btn")) $("pf-agency-btn").classList.toggle("hidden", !(u.id === S.me.id && !UI.isGuest));
    if ($("pf-hostcenter-btn")) $("pf-hostcenter-btn").classList.toggle("hidden", !(u.id === S.me.id && !UI.isGuest));
    hostTaskBtn();
    if ($("pf-superadmin-btn")) $("pf-superadmin-btn").classList.toggle("hidden", !(u.id === S.me.id && (S.me.isSuperAdmin || bdBadgeOf(S.me.id))));
    if ($("pf-gm-btn")) $("pf-gm-btn").classList.toggle("hidden", !(u.id === S.me.id && S.me.isGM));
    if ($("pf-sid-btn")) $("pf-sid-btn").classList.toggle("hidden", !(u.id === S.me.id && S.me.isAdmin));
    if ($("pf-superadmin-btn")) { var sal = $("pf-superadmin-btn").querySelector("span"); if (sal) sal.textContent = S.me.isSuperAdmin ? "سوبر أدمن" : "لوحة BD"; }
    $("pf-verified-badge").classList.toggle("hidden", !u.verified);
    var stt = S.settings || {};
    if ($("ps-notif")) { $("ps-notif").checked = stt.notif !== false; $("ps-sound").checked = stt.sound !== false; $("ps-hide").checked = !!stt.hideFromSearch; }
    if ($("ps-me-name")) {
      try { setAvatarEl($("ps-me-av"), u); } catch (e) { /* */ }
      $("ps-me-name").textContent = u.name || "—";
      $("ps-me-id").textContent = u.specialId ? "ID: " + u.specialId : "";
      var cu = cloud.auth && cloud.auth.currentUser, pv = (cu && cu.providerData) || [], chips = "";
      if (pv.some(function (p) { return p && p.providerId === "google.com"; })) chips += "<span>Google ✅</span>";
      if (pv.some(function (p) { return p && p.providerId === "facebook.com"; })) chips += "<span>Facebook ✅</span>";
      $("ps-me-prov").innerHTML = chips;
    }
    var pft = UI.pftab || "overview";
    var social = (pft === "friends" || pft === "followers" || pft === "following");
    var bagTab = (pft === "bag"), storeTab = (pft === "store");
    $("pf-tab-overview").classList.toggle("hidden", social || bagTab || storeTab);
    if ($("pf-tab-store")) $("pf-tab-store").classList.toggle("hidden", !storeTab);
    $("pf-tab-social").classList.toggle("hidden", !social);
    if ($("pf-tab-bag")) $("pf-tab-bag").classList.toggle("hidden", !bagTab);
    if (social) {
      var src = UI.pftab === "friends" ? S.friends : UI.pftab === "followers" ? S.followersList : S.follows;
      var q = (UI.pfSocialQ || "").toLowerCase();
      var ids = (src || []).map(relId).filter(function (id) { return !q || String(resolveLiveUser(id).name).toLowerCase().indexOf(q) >= 0; });
      $("pf-social-tab-list").innerHTML = ids.slice(0, UI.pfSocialLimit).map(function (id) { return personRow(id, ""); }).join("") || '<div class="gift-showcase-empty">\u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u0641\u0627\u0631\u063a\u0629</div>';
      $("pf-social-load-more").classList.toggle("hidden", ids.length <= UI.pfSocialLimit);
    }
  }

  function renderCurrentPage() {
    if (!S) return;
    ({ home: renderHome, rooms: renderRooms, messages: renderMessages, profile: renderProfile }[UI.page] || renderHome)();
  }
  function renderAll() {
    renderTop(); renderCurrentPage(); renderFloatingOrb();
    if (UI.roomId) renderRoom();
    if (UI.dmId) renderDM();
  }
  function syncGiftRankListeners() { /* gift-cup ranking lives in the part of the file that was cut off */ }

  /* ----- room ----- */
  function renderFloatingOrb() {
    var o = $("floating-room-orb"); if (!o) return;
    var r = UI.floatingRoomId ? getRoom(UI.floatingRoomId) : null;
    o.classList.toggle("hidden", !r);
    if (r) $("floating-orb-label").textContent = r.name || "\u063a\u0631\u0641\u0629";
    var av = $("floating-orb-avatar"), ph = (r && r.roomPhoto) || "";
    /* نغير الصورة بس لو اتغيرت لكي اللفة ماتبدأش من الأول مع كل تحديث */
    if (r && av && av.__ph !== ph) { av.__ph = ph; av.innerHTML = ph ? "<img src='" + esc(ph) + "' alt=''>" : "<span>\ud83c\udf99\ufe0f</span>"; }
  }
  function msgSig(m) { return String(m && (m.key || ((m.t || 0) + "|" + (m.uid || m.from || "") + "|" + (m.text || "")))); }
  function snapChatBase(r) { var b = {}; ((r && r.msgs) || []).forEach(function (m) { b[msgSig(m)] = 1; }); UI.chatBase = b; UI.lwLocal = []; }
  /* ===== كارت مكسب هدية الحظ في الشات: CSS صرف (من غير صور) — ألوان حسب المستوى ===== */
  var LW_THEME = { 5: ["#6d3fd8", "#2b1475", "#d9ceff", "rgba(150,120,255,.55)"], 10: ["#1fa352", "#0a4a25", "#ffe27a", "rgba(60,255,120,.45)"], 20: ["#e2570f", "#5c1600", "#ffd27a", "rgba(255,130,30,.55)"],
    30: ["#dc2896", "#560a42", "#ffd8f3", "rgba(255,60,200,.5)"], 50: ["#1f9be8", "#0a2a6a", "#c9f1ff", "rgba(60,210,255,.55)"], 100: ["#cf1a24", "#58020a", "#ffd95a", "rgba(255,70,40,.55)"], 1000: ["#a86a00", "#3a1c00", "#fff2a8", "rgba(255,205,60,.75)"] };
  var LW_IMG = {
    5: "https://klwdkwd26-bot.github.io/server-server.js/rv-8984d81a9c.webp",
    10: "https://klwdkwd26-bot.github.io/server-server.js/rv-45414303a0.webp",
    20: "https://klwdkwd26-bot.github.io/server-server.js/rv-9038ab3d72.webp",
    30: "https://klwdkwd26-bot.github.io/server-server.js/rv-b352132249.webp",
    50: "https://klwdkwd26-bot.github.io/server-server.js/rv-035d281521.webp",
    100: "https://klwdkwd26-bot.github.io/server-server.js/rv-ef25f47d12.webp",
    1000: "https://klwdkwd26-bot.github.io/server-server.js/rv-3c31f9b487.webp"
  };
  function ensureLwStyle() {
    if ($("rv-lwc-style")) return;
    var st = document.createElement("style"); st.id = "rv-lwc-style";
    st.textContent =
      "#room-view .rv-lwc{position:relative;align-self:flex-start;width:min(74%,290px);aspect-ratio:2129/739;margin:3px 0;container-type:inline-size;direction:rtl;-webkit-tap-highlight-color:transparent}" +
      "#room-view .rv-lwc.go{cursor:pointer}#room-view .rv-lwc.go:active{transform:scale(.98)}" +
      "#room-view .rv-lwc .bg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}" +
      "#room-view .rv-lwc .tx{position:absolute;left:43%;width:50%;top:25%;height:54%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:.5cqw;color:#fff;font-weight:900;line-height:1.25;text-shadow:0 1px 2px #000,0 0 5px rgba(0,0,0,.7);text-align:right}" +
      "#room-view .rv-lwc .tx>div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:4cqw}" +
      "#room-view .rv-lwc .tx .a{color:var(--c)}#room-view .rv-lwc .tx .w{font-size:6.4cqw}";
    document.head.appendChild(st);
  }
  function lwCardHTML(m) {
    ensureLwStyle();
    [[200, 100], [250, 100], [2000, 1000]].forEach(function (p) { if (!LW_IMG[p[0]]) { LW_IMG[p[0]] = LW_IMG[p[1]]; LW_THEME[p[0]] = LW_THEME[p[1]]; } });
    var tier = Number(m.tier) || 5; if (!LW_IMG[tier]) tier = 5;
    var th = LW_THEME[tier], id = m.uid || m.from, u = id ? resolveLiveUser(id) : null;
    var nm = (u && u.name) || m.nm || "مستخدم", seats = Math.max(1, Number(m.seats) || 1), cost = Math.max(0, Number(m.cost) || 0);
    var l3 = seats > 1 ? fmtCoins(cost) + " × " + seats : fmtCoins(cost) + " عملة";
    var rid = String(m.rid || ""), go = rid && rid !== String(UI.roomId || "");
    return '<div class="rv-lwc' + (go ? " go" : "") + '"' + (go ? ' data-rid="' + esc(rid) + '"' : "") + ' style="--c:' + th[2] + '">' +
      '<img class="bg" alt="" decoding="async" src="' + blobUrl(LW_IMG[tier]) + '">' +
      '<div class="tx"><div>تهانينا لـ <span class="a">' + esc(nm) + '</span></div>' +
      '<div class="w a">' + fmtCoins(Number(m.win) || 0) + ' 🪙</div><div>' + esc(l3) + '</div></div></div>';
  }
  /* ضغط على كارت مكسب جاي من غرفة تانية → تأكيد ثم الانتقال لها */
  function lwGoRoom(rid) {
    var r = getRoom(rid);
    if (!r) { toast("الغرفة غير متاحة حالياً"); return; }
    if (global.confirm("هل تريد الذهاب إلى غرفة «" + (r.name || "") + "» ؟")) openRoom(rid);
  }
  function renderRoomChat() {
    var r = getRoom(UI.roomId), box = $("room-chat"); if (!r || !box) return;
    if (!box.__lwBound) {
      box.__lwBound = 1;
      box.addEventListener("click", function (e) {
        var c = e.target && e.target.closest ? e.target.closest(".rv-lwc.go") : null;
        if (c) lwGoRoom(c.getAttribute("data-rid"));
      });
    }
    var tab = UI.roomTab || "all";
    var near = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    var head = "";
    if (tab === "all") {
      head = '<div class="rv-card rv-ann"><b>\ud83d\udce2 \u0625\u0639\u0644\u0627\u0646 \u0631\u0633\u0645\u064a: REAL VOICE</b><br>' + esc(r.pinned || "\u0623\u0647\u0644\u0627\u064b \u0628\u0643 \u0641\u064a REAL VOICE \u2014 \u063a\u0631\u0641 \u0635\u0648\u062a\u064a\u0629 \u0648\u062f\u0631\u062f\u0634\u0629 \u0645\u0628\u0627\u0634\u0631\u0629. \u0627\u0644\u062a\u0632\u0645 \u0628\u0627\u0644\u0622\u062f\u0627\u0628 \u0627\u0644\u0639\u0627\u0645\u0629\u060c \u0648\u062a\u062c\u0646\u0628 \u0645\u0634\u0627\u0631\u0643\u0629 \u0628\u064a\u0627\u0646\u0627\u062a\u0643 \u0627\u0644\u0634\u062e\u0635\u064a\u0629 \u0623\u0648 \u0627\u0644\u062a\u062d\u0648\u064a\u0644\u0627\u062a \u0627\u0644\u0645\u0627\u0644\u064a\u0629.") + '</div>' +
        '<div class="rv-card rv-row">\u270f\ufe0f \u0645\u0648\u0627\u0636\u064a\u0639 \u0644\u0645\u0634\u0627\u0631\u0643\u062a\u0647\u0627 \u0645\u0639 \u0627\u0644\u062c\u0645\u064a\u0639</div>';
    }
    var base = UI.chatBase || {};
    /* إشعار دخول: أي حد جديد في الغرفة (سامع أو على مقعد) */
    var ls = Array.isArray(r.listeners) ? r.listeners : Object.keys(r.listeners || {}).filter(function (k) { return r.listeners[k]; });
    var here = {};
    ls.concat((r.seats || []).map(function (s) { return s.uid; })).forEach(function (id) { if (id) here[id] = 1; });
    var J = UI.joins;
    if (!J || J.room !== r.id || J.base !== UI.chatBase) {
      J = UI.joins = { room: r.id, base: UI.chatBase, seen: here, list: [], gone: {}, onSeat: {}, left: {} };
      if (S.me && S.me.id) { J.list.push({ join: S.me.id, t: Date.now() }); here[S.me.id] = 1; }
    } else {
      /* النقل من مايك لمايك بيختفي فيه المستخدم لحظة: ما يتحسبش دخول جديد إلا لو غاب أكتر من 8 ثواني */
      Object.keys(J.seen).forEach(function (id) { if (!here[id]) J.gone[id] = Date.now(); });
      Object.keys(here).forEach(function (id) {
        if (!J.seen[id] && !(Date.now() - J.gone[id] < 8000)) J.list.push({ join: id, t: Date.now() });
        delete J.gone[id];
      });
      J.seen = here; J.list = J.list.slice(-20);
    }
    var seated = {};
    (r.seats || []).forEach(function (s) { if (s.uid) seated[s.uid] = 1; });
    Object.keys(J.onSeat).forEach(function (id) { if (!seated[id]) J.left[id] = Date.now(); });
    J.onSeat = seated;
    var allMsgs = (r.msgs || []).concat(J.list, UI.lwLocal && UI.lwLocal.length ? UI.lwLocal : []);
    if (allMsgs.length > (r.msgs || []).length) allMsgs.sort(function (a, b) { return (Number(a.t) || 0) - (Number(b.t) || 0); });
    var body = allMsgs.slice(-40).filter(function (m) {
      if (m.join) return tab !== "gifts";
      if (base[msgSig(m)]) return false; /* رسائل قبل دخولي ليس بتظهر */
      if (m.type === "gift" && !m.lw) return false; /* رسائل "أرسل هدية" و"ربحت" اتشالت — بيفضل بس كارت مكسب ×5 فما فوق */
      if (tab === "gifts") return m.type === "gift";
      if (tab === "chat") return m.type !== "gift";
      return true;
    }).map(function (m) {
      var id = m.join || m.uid || m.from, u = id ? resolveLiveUser(id) : null;
      if (id && isBlockedEitherWay(id)) return "";
      if (m.join) return u ? '<div class="rv-pill-sys rv-join" data-uid="' + esc(id) + '">👋 <b>' + esc(u.name) + '</b> دخل الغرفة</div>' : "";
      if (m.type === "member") return u ? '<div class="rv-pill-sys rv-join" data-uid="' + esc(id) + '">🏠 <b>' + esc(u.name) + '</b> انضم إلى الغرفة</div>' : "";
      if (m.sent) return m.rid === UI.roomId ? rvSentCardHTML(m) : "";
      if (m.lw) return lwCardHTML(m);
      var body2 = m.img ? '<br><img class="rv-msg-img" src="' + esc(m.img) + '" alt="">' : (m.type === "sticker" ? '<span class="rv-sticker">' + esc(m.text || "") + "</span>" : esc(m.text || ""));
      if (!u) return '<div class="room-msg sys">' + body2 + "</div>";
      var lvl = Math.max(1, Number(u.level) || computeLevelFromXp(Number(u.xp) || 0) || 1), vipN = getEffectiveVip(u);
      var lvlCls = lvl >= 60 ? "lv-high" : (lvl >= 30 ? "lv-mid" : (lvl >= 10 ? "lv-low" : "lv-new"));
      var av = u.photo ? '<img src="' + esc(u.photo) + '" alt="" loading="lazy" onerror="this.style.display=\'none\';">' : '<span>' + esc(initials(u.name)) + '</span>';
      return '<div class="room-msg rv-chatrow' + (m.type === "gift" ? " gift" : "") + (vipN >= 5 && vipN <= 8 && !m.img && m.type !== "gift" && m.type !== "sticker" ? " rv-vbub" : "") + '" data-uid="' + esc(id) + '">' +
        '<div class="rv-ch-av">' + av + '</div>' +
        '<div class="rv-ch-main"><div class="rv-ch-head"><span class="rv-ch-name' + (vipN > 0 ? ' vipn vipn' + vipN : '') + '">' + esc(u.name) + '</span>' +
        '<span class="rv-lvl ' + lvlCls + '" title="\u0627\u0644\u0645\u0633\u062a\u0648\u0649 ' + lvl + '">Lv.' + lvl + '</span>' +
        (vipN > 0 ? (vipN <= 8 ? '<img class="rv-vipimg" src="vip/badge' + vipN + '.webp" alt="VIP' + vipN + '">' : '<span class="rv-vipb">VIP' + vipN + '</span>') : '') + '</div>' +
        '<div class="rv-ch-body' + ((vipN >= 5 && vipN <= 8) && !m.img && m.type !== "gift" && m.type !== "sticker" ? " rv-bub" + vipN : "") + '">' + body2 + '</div></div></div>';
    }).join("");
    if (tab === "gifts" && !body) body = '<div class="rv-card rv-row">\ud83c\udf81 \u0644\u0627 \u062a\u0648\u062c\u062f \u0645\u0643\u0627\u0641\u0622\u062a \u0628\u0639\u062f</div>';
    var html = head + body;
    if (box.__rvHtml === html && box.firstChild) return;
    box.__rvHtml = html;
    box.innerHTML = html;
    if (near) box.scrollTop = box.scrollHeight;
  }
  function openRoomKeyboard() {
    var i = $("room-input"); if (!i) return;
    i.blur(); void i.offsetHeight; /* نجبر المتصفح يرسم الخانة قبل التركيز */
    i.focus(); i.click();
  }
  function sendRoomMsg() {
    var inp = $("room-input"), r = getRoom(UI.roomId);
    var text = clean((inp.value || "")).trim();
    if (!r || !text) return;
    if (!allowActionRateLimit()) return;
    pushRoomMsg(r, { uid: S.me.id, from: S.me.id, text: text, type: "text" });
    inp.value = "";
  }

  /* ----- private chat ----- */
  function openDM(id) {
    closeUserProfile();
    UI.dmId = id; markThreadMessagesRead(id);
    attachDmThreadListener(S.me.id, id);
    $("chat-view").classList.add("open");
    updateOverlayLock(); renderDM(); renderTop();
  }
  function closeDM() {
    if (UI.dmId) markThreadMessagesRead(UI.dmId);
    UI.dmId = null; $("chat-view").classList.remove("open");
    updateOverlayLock(); renderCurrentPage(); renderTop();
  }
  function lastDmKey(id) { return (S.dms[id] || []).reduce(function (k, m) { return m.key > k ? m.key : k; }, ""); }
  function markThreadMessagesRead(id) {
    if (S.unread) S.unread[id] = 0;
    var k = lastDmKey(id); S.dmRead = S.dmRead || {};
    if (k > (S.dmRead[id] || "")) S.dmRead[id] = k; saveLocal(); renderTop(); }
  function renderDM() {
    var id = UI.dmId; if (!id) return;
    var u = resolveLiveUser(id);
    setAvatarEl($("chat-avatar"), u);
    $("chat-title").textContent = u.name;
    $("chat-sub").textContent = u.online ? "متصل" : "غير متصل";
    chatFollow();
    var box = $("chat-msgs");
    var near = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
    box.innerHTML = (S.dms[id] || []).map(function (m) {
      var mine = m.from === S.me.id;
      var inner = m.img ? '<img class="rv-msg-img" src="' + esc(m.img) + '" alt="">' : esc(m.text || "");
      if (m.inviteRoomId) inner += '<br><button type="button" class="invite-join-chip" data-join="' + esc(m.inviteRoomId) + '">دخول الغرفة 🎙️</button>';
      /* طلب ارتباط CB: الطرف التاني يقدر يقبل أو يرفض من نفس الرسالة */
      if (m.cbReq && !mine) inner += '<br><span class="cb-req-btns"><button type="button" class="invite-join-chip" data-cbr="' + esc(m.cbReq) + '" data-acc="1">✅ قبول</button> <button type="button" class="invite-join-chip" data-cbr="' + esc(m.cbReq) + '" data-acc="0">✖ رفض</button></span>';
      var who = mine ? S.me : u;
      var av = who.photo ? '<img src="' + esc(who.photo) + '" alt="">' : esc(initials(who.name));
      var cp = !m.img && m.text ? ' data-copy="' + esc(m.text) + '"' : "";
      return '<div class="dm-row ' + (mine ? "me-row" : "them-row") + '"><div class="dm-av">' + av + '</div><div class="dm-bubble ' + (mine ? "me" : "them") + '"' + cp + '>' + inner + "</div></div>";
    }).join("");
    if (near || !box.__rvInit) box.scrollTop = box.scrollHeight;
    box.__rvInit = true;
    if (!box.__cbBound) {
      box.__cbBound = true;
      bindDmCopy(box);
      box.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-cbr]") : null; if (!b) return;
        e.stopPropagation();
        cbRespond(b.getAttribute("data-cbr"), b.getAttribute("data-acc") === "1");
      });
    }
  }
  /* 📋 ضغطة مطوّلة على رسالة الخاص ← زرار نسخ */
  function copyPlainText(t) {
    function old() {
      var a = document.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;opacity:0;top:0";
      document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* */ }
      a.remove(); toast(ok ? "تم النسخ ✅" : "تعذر النسخ");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast("تم النسخ ✅"); }, old);
    else old();
  }
  function bindDmCopy(box) {
    var timer = null, x = 0, y = 0;
    function cancel() { if (timer) { clearTimeout(timer); timer = null; } }
    function hide() { var b = $("dm-copy-btn"); if (b) b.remove(); }
    function show(el) {
      hide();
      var text = el.getAttribute("data-copy"), r = el.getBoundingClientRect(), b = document.createElement("button");
      b.id = "dm-copy-btn"; b.type = "button"; b.textContent = "📋 نسخ";
      b.style.cssText = "position:fixed;z-index:100002;border:0;border-radius:20px;padding:9px 22px;background:#fff;color:#2b1260;font:700 14px inherit;box-shadow:0 4px 16px rgba(0,0,0,.45)";
      b.style.top = Math.max(8, r.top - 46) + "px";
      b.style.left = Math.max(8, Math.min(window.innerWidth - 110, r.left + r.width / 2 - 50)) + "px";
      b.onclick = function () { hide(); copyPlainText(text); };
      document.body.appendChild(b);
    }
    box.addEventListener("pointerdown", function (e) {
      cancel();
      var el = e.target.closest ? e.target.closest("[data-copy]") : null; if (!el) return;
      x = e.clientX; y = e.clientY;
      timer = setTimeout(function () { timer = null; try { if (navigator.vibrate) navigator.vibrate(20); } catch (z) { /* */ } show(el); }, 450);
    });
    box.addEventListener("pointermove", function (e) { if (Math.abs(e.clientX - x) > 10 || Math.abs(e.clientY - y) > 10) cancel(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { box.addEventListener(n, cancel); });
    box.addEventListener("scroll", function () { cancel(); hide(); });
    box.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest("[data-copy]")) e.preventDefault(); });
    document.addEventListener("pointerdown", function (e) { if (e.target.id !== "dm-copy-btn") hide(); }, true);
  }
  function sendDM() {
    var inp = $("chat-input");
    var text = clean(inp.value || "").trim();
    if (!text) return;
    if (dmPush({ text: text })) inp.value = "";
  }


  /* ----- events + boot ----- */
  function on(id, fn, ev) { var e = $(id); if (e) e.addEventListener(ev || "click", fn); }
  function tabsOf(boxId, attr, fn) {
    var box = $(boxId); if (!box) return;
    box.addEventListener("click", function (e) {
      var t = e.target.closest(".tab"); if (!t) return;
      var v = t.getAttribute(attr); setTabs(boxId, attr, v); fn(v);
    });
  }

  /* ===================================================================
   * 📅 تسجيل الحضور اليومي (7 أيام)
   * - السيرفر هو المرجع: /dailyCheckinStatus بيرجّع الحالة والمكافآت، و/dailyCheckin بيستلّم مكافأة اليوم.
   * - بتظهر تلقائياً أول ما المستخدم يدخل (مرة واحدة في اليوم لو قفلها بزرار ✕)، وتتفتح دايماً من حسابي ← تسجيل يومي.
   * =================================================================== */
  /* مكافآت التسجيل اليومي الافتراضية (نسخة احتياطية في التطبيق؛ السيرفر هو المرجع لو رجّع بيانات) */
  var CK_DEFAULT_REWARDS = [
    { day: 1, type: "frame",    name: "إطار الحضور",              days: 5, imageUrl: "https://cdn.imagetourls.com/image/vF6LeFyw.png" },
    { day: 2, type: "entrance", name: "دخولية عربية",             days: 4, imageUrl: "https://cdn.imagetourls.com/image/6M4KO1UL.gif" },
    { day: 3, type: "coins",    amount: 1000 },
    { day: 4, type: "entrance", name: "دخولية عربية بنفسجي",      days: 3, imageUrl: "https://cdn.imagetourls.com/image/nvrYcg6E.gif" },
    { day: 5, type: "coins",    amount: 2000 },
    { day: 6, type: "coins",    amount: 5000 },
    { day: 7, type: "entrance", name: "دخولية عربية بنفسجي أحمر", days: 2, imageUrl: "https://cdn.imagetourls.com/image/dhDSReyk.gif" }
  ];
  var CK_SLOTS = [
    [12.76, 34.81, 20.19, 13.24], [40.14, 34.81, 19.95, 13.24], [67.15, 34.81, 20.14, 13.24],
    [12.76, 52.68, 20.19, 13.37], [40.14, 52.68, 19.95, 13.37], [67.15, 52.68, 20.14, 13.37],
    [40.14, 70.56, 19.95, 13.24]
  ];
  var CK = { data: null, busy: false, autoFor: "", popDay: 0, logLoading: false };
  function ckDismissKey() { return "rv_ck_dismiss_" + (S && S.me ? S.me.id : "") + "_" + (CK.data ? CK.data.today : ""); }
  function ckWasDismissed() { try { return global.localStorage.getItem(ckDismissKey()) === "1"; } catch (e) { return false; } }
  function ckRememberDismiss() { try { global.localStorage.setItem(ckDismissKey(), "1"); } catch (e) { /* */ } }
  function ckLoad() {
    return callEconomyApi("dailyCheckinStatus", {}).then(function (r) { if (r && r.ok) { CK.data = r; ckUpdateBadge(); try { rvSyncCheckinReminder(); } catch (e) { /* */ } } return r; });
  }
  function ckLogTitle(r) {
    if (r.type === "coins") return fmtCoins(r.amount) + " عملة 🪙";
    return (r.type === "frame" ? "إطار" : "دخولية") + " «" + (r.name || "") + "»";
  }
  function renderCheckinLog() {
    var box = $("pf-ck-log"); if (!box) return;
    if (!CK.data) {
      if (!CK.logLoading && S && S.me && !UI.isGuest) { CK.logLoading = true; ckLoad().then(function (r) { CK.logLoading = false; if (CK.data) renderCheckinLog(); else box.innerHTML = '<div class="meta">' + esc((r && r.error) || "تعذر تحميل السجل") + '</div>'; }, function () { CK.logLoading = false; }); }
      box.innerHTML = '<div class="meta">جاري تحميل السجل...</div>'; return;
    }
    var list = CK.data.history || [];
    if (!list.length) { box.innerHTML = '<div class="meta">بعد ماستلمتش أي مكافأة يومية — افتح 📅 تسجيل يومي وابدأ 🎁</div>'; return; }
    box.innerHTML = list.map(function (r) {
      var ic = r.type === "coins" ? "🪙" : ((r.imageUrl && efOkUrl(r.imageUrl)) ? '<img src="' + esc(r.imageUrl) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : (r.type === "frame" ? "👑" : "🚗"));
      var when = "";
      try { when = new Date(Number(r.t)).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { when = new Date(Number(r.t)).toLocaleString(); }
      var d = Number(r.days || 0);
      var dur = r.type === "coins" ? "" : (d ? " · لمدة " + d + " " + (d <= 10 ? "أيام" : "يوم") : " · دائم");
      return '<div class="ck-log-row"><div class="ck-log-ic">' + ic + '</div><div class="ck-log-tx"><b>' + esc(ckLogTitle(r)) + '</b><small>' + esc(when) + esc(dur) + '</small></div><span class="ck-log-day">اليوم ' + esc(String(r.day || "")) + '</span></div>';
    }).join("");
  }
  function ckUpdateBadge() {
    var b = $("pf-checkin-btn"); if (b) b.classList.toggle("has-dot", !!(CK.data && CK.data.enabled !== false && !CK.data.claimedToday));
  }
  function ckCaption(r) {
    if (r.type === "coins") return "<b>" + esc(fmtCoins(r.amount)) + "</b><small>\u0639\u0645\u0644\u0629</small>";
    var d = Number(r.days || 0);
    return "<b>" + (r.type === "frame" ? "\u0625\u0637\u0627\u0631" : "\u062f\u062e\u0648\u0644\u064a\u0629") + "</b><small>" + (d ? d + (d <= 10 ? " \u0623\u064a\u0627\u0645" : " \u064a\u0648\u0645") : "\u062f\u0627\u0626\u0645") + "</small>";
  }
  function ckRender() {
    var d = CK.data, box = $("ck-slots"), btn = $("ck-claim"); if (!d || !box || !btn) return;
    var rewards = d.rewards || [];
    box.innerHTML = CK_SLOTS.map(function (pos, i) {
      var r = rewards[i] || CK_DEFAULT_REWARDS[i]; if (!r) return "";
      if (r.type !== "coins" && !r.imageUrl && CK_DEFAULT_REWARDS[i]) r = Object.assign({}, r, { imageUrl: CK_DEFAULT_REWARDS[i].imageUrl });
      var day = i + 1, st = day <= d.streak ? "st-claimed" : (!d.claimedToday && day === d.streak + 1 ? "st-today" : "st-locked");
      var vis = r.type === "coins" ? '<span class="ck-coin">\ud83e\ude99</span>'
        : (efOkUrl(r.imageUrl) ? '<img src="' + esc(r.imageUrl) + '" alt="" referrerpolicy="no-referrer" draggable="false" onerror="this.outerHTML=&quot;<span class=ck-coin>' + (r.type === "frame" ? "\ud83d\udc51" : "\ud83d\ude97") + '</span>&quot;">' : '<span class="ck-coin">' + (r.type === "frame" ? "\ud83d\udc51" : "\ud83d\ude97") + '</span>');
      return '<div class="ck-slot ' + st + (CK.popDay === day ? " ck-pop" : "") + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%;width:' + pos[2] + '%;height:' + pos[3] + '%">' +
        '<span class="ck-day">' + day + '</span><div class="ck-vis">' + vis + '</div><div class="ck-cap">' + ckCaption(r) + '</div><span class="ck-tick">\u2713</span></div>';
    }).join("");
    CK.popDay = 0;
    btn.className = "ck-claim" + (CK.busy ? " busy" : (d.claimedToday ? " done" : " ready"));
    btn.textContent = CK.busy ? "\u062c\u0627\u0631\u064a \u0627\u0644\u0627\u0633\u062a\u0644\u0627\u0645..." : (d.claimedToday ? "\u062a\u0645 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u064a\u0648\u0645 \u2705" : "");
    btn.disabled = !!(CK.busy || d.claimedToday);
  }
  async function ckOpen(manual) {
    if (!S || !S.me || UI.isGuest) { if (manual) toast("\u0633\u062c\u0651\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0628\u062d\u0633\u0627\u0628\u0643 \u0644\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u064a\u0648\u0645\u064a"); return; }
    var ov = $("checkin-overlay"); if (!ov || ov.classList.contains("open")) return;
    var r = await ckLoad();
    if (r && r.ok && r.enabled === false) { if (manual) toast("📅 تسجيل الحضور متوقف حالياً"); return; } /* الأدمن قافله */
    if (!r || !r.ok) { if (manual) toast((r && r.error) || "\u062a\u0639\u0630\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u064a\u0648\u0645\u064a"); return; }
    if (!manual && (CK.data.claimedToday || ckWasDismissed())) return;
    if (manual && CK.data.claimedToday) toast("✅ استلمت مكافأة اليوم بالفعل — ارجع غداً 🌙");
    ckRender();
    ov.classList.add("open"); ov.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add("show"); }); });
  }
  function ckClose(remember) {
    var ov = $("checkin-overlay"); if (!ov || !ov.classList.contains("open")) return false;
    if (remember && CK.data && !CK.data.claimedToday) ckRememberDismiss();
    ov.classList.remove("show"); ov.setAttribute("aria-hidden", "true");
    setTimeout(function () { if (!ov.classList.contains("show")) ov.classList.remove("open"); }, 280);
    return true;
  }
  function ckRewardText(r) {
    if (!r) return "\u062a\u0645 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u2705";
    if (r.type === "coins") return "\u062a\u0645 \u0627\u0633\u062a\u0644\u0627\u0645 " + fmtCoins(r.amount) + " \u0639\u0645\u0644\u0629 \ud83e\ude99";
    var d = Number(r.days || 0);
    return "\u062a\u0645 \u0627\u0633\u062a\u0644\u0627\u0645 " + (r.type === "frame" ? "\u0625\u0637\u0627\u0631" : "\u062f\u062e\u0648\u0644\u064a\u0629") + " \u00ab" + (r.name || "") + "\u00bb" + (d ? " \u0644\u0645\u062f\u0629 " + d + " \u0623\u064a\u0627\u0645" : "") + " \ud83c\udf81 \u0647\u062a\u0644\u0627\u0642\u064a\u0647\u0627 \u0641\u064a \ud83c\udf92 \u0627\u0644\u062d\u0642\u064a\u0628\u0629";
  }
  /* ===== بديل مباشر على Firebase: بيشتغل لو سيرفر Vercel رجّع خطأ 5xx أو لا يوجد اتصال ===== */
  function ckDayKey(ms) { try { return new Date(ms).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } }
  function ckPrevKey(k) { var d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
  async function ckClaimDirect() {
    var u = cloud && cloud.auth && cloud.auth.currentUser; if (!u || !cloud.db) return { ok: false, error: "Firebase غير متصل" };
    var uid = u.uid, today = ckDayKey(Date.now()), rewards = (CK.data && CK.data.rewards) || [];
    var ref = cloud.db.ref("users/" + uid + "/dailyCheckin"), claimed = false, prev = null, day = 0;
    var tx = await ref.transaction(function (cur) {
      claimed = false; prev = cur; day = 0;
      var st = (cur && typeof cur === "object") ? cur : {}, last = String(st.lastDay || ""), streak = Math.min(7, Math.max(0, Math.floor(Number(st.streak) || 0)));
      if (last === today) return;
      if (!(last === ckPrevKey(today) && streak < 7)) streak = 0;
      day = streak + 1; claimed = true;
      return { streak: day, lastDay: today, lastAt: Date.now(), total: (Number(cur && cur.total) || 0) + 1 };
    });
    if (!tx.committed || !claimed) return { ok: false, code: "ALREADY", error: "استلمت مكافأة اليوم بالفعل" };
    var reward = rewards[day - 1];
    try {
      if (!reward) throw new Error("no reward");
      var balance;
      if (reward.type === "coins") {
        var wr = await cloud.db.ref("economy/wallets/" + uid).transaction(function (w) {
          var o = (w && typeof w === "object") ? w : { balance: Number(w || 0) };
          var b = Math.max(0, Number(o.balance != null ? o.balance : (o.coins || 0)) || 0);
          var n = Object.assign({}, o, { balance: b + Number(reward.amount || 0) }); delete n.coins; return n;
        });
        if (!wr.committed) throw new Error("wallet");
        balance = Number((wr.snapshot.val() || {}).balance) || 0;
      } else {
        var col = reward.type === "frame" ? "profileFrames" : "entrances";
        var id = String(reward.id || ("daily_" + reward.type + "_d" + day)).replace(/[.#$\[\]\/]/g, "_");
        var gref = cloud.db.ref("users/" + uid + "/" + col + "/" + id), old = (await gref.once("value")).val(), now = Date.now(), add = Number(reward.days || 0) * 86400000, exp = 0;
        if (add) { var oe = old && Number(old.expiresAt) > now ? Number(old.expiresAt) : now; exp = oe + add; }
        var g = { id: id, name: String(reward.name || ""), imageUrl: String(reward.imageUrl || ""), expiresAt: exp, grantedAt: now, source: "daily_checkin", price: 0 };
        if (reward.type === "entrance") { g.soundUrl = String(reward.soundUrl || ""); g.durationSec = 5; }
        await gref.set(g);
      }
      var logRow = { day: day, type: reward.type, name: reward.name || null, days: reward.days || null, amount: reward.amount || null, imageUrl: reward.imageUrl || null, t: Date.now() };
      Object.keys(logRow).forEach(function (k) { if (logRow[k] == null) delete logRow[k]; });
      try { cloud.db.ref("checkinLogs/" + uid).push(logRow).catch(function () { /* */ }); } catch (e) { /* */ }
      return { ok: true, day: day, reward: reward, balance: balance, streak: day, claimedToday: true, nextDay: null, direct: true };
    } catch (err) {
      try { await ref.set(prev == null ? null : prev); } catch (e2) { /* */ }
      try { console.error("[checkin direct]", err); } catch (e3) { /* */ }
      return { ok: false, error: "تعذر منح المكافأة (Firebase): " + String((err && (err.code || err.message)) || err) };
    }
  }
  async function ckClaim() {
    if (CK.busy || !CK.data || CK.data.claimedToday || CK.data.enabled === false) return;
    CK.busy = true; ckRender();
    var r;
    try { r = await callEconomyApi("dailyCheckin", {}); } catch (e) { r = null; }
    if (!(r && r.ok) && !(r && r.code === "ALREADY") && (!r || r.network || /HTTP 5\d\d/.test(String(r.error || "")))) {
      try { r = await ckClaimDirect(); } catch (e) { r = { ok: false, error: "تعذر تسجيل الحضور" }; }
    }
    CK.busy = false;
    if (r && r.ok) {
      CK.data.streak = r.day; CK.data.claimedToday = true; CK.data.nextDay = null; CK.popDay = r.day;
      if (typeof r.balance === "number" && S && S.me) { S.me.coins = r.balance; saveLocal(); renderTop(); }
      try {
        var hr = Object.assign({}, r.reward || {}, { day: r.day, t: Date.now() });
        CK.data.history = [hr].concat(CK.data.history || []).slice(0, 30);
      } catch (e) { /* */ }
      ckRender(); ckUpdateBadge();
      try { rvSyncCheckinReminder(); } catch (e) { /* */ }
      var ckMsg = "📅 " + ckRewardText(r.reward) + " — رجّع غداً للمكافأة الذي بعدها 🌙";
      var shown = !(S && S.settings && (S.settings.notif === false || S.settings.sound === false));
      try { pushNotification({ type: "checkin", text: ckMsg }); } catch (e) { shown = false; }
      if (!shown) toast(ckMsg);
      renderCheckinLog();
      if (UI.page === "profile") renderProfile();
      return;
    }
    if (r && r.code === "DISABLED") { if (CK.data) CK.data.enabled = false; ckClose(false); ckUpdateBadge(); toast("📅 تسجيل الحضور متوقف حالياً"); return; }
    if (r && r.code === "ALREADY") { await ckLoad(); ckRender(); toast("\u0627\u0633\u062a\u0644\u0645\u062a \u0645\u0643\u0627\u0641\u0623\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629 \u0628\u0627\u0644\u0641\u0639\u0644 \u2014 \u0627\u0631\u062c\u0639 \u0628\u0643\u0631\u0629 \ud83c\udf19"); return; }
    ckRender(); toast((r && r.error) || "\u062a\u0639\u0630\u0631 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062d\u0636\u0648\u0631");
  }
  /* يتنده بعد تسجيل الدخول: يفتح النافذة تلقائياً لو بعد ماستلمش اليوم */
  function ckAutoOpen() {
    if (!S || !S.me || !S.me.id || UI.isGuest || CK.autoFor === S.me.id) return;
    CK.autoFor = S.me.id;
    setTimeout(function () { ckOpen(false).catch(function () { /* */ }); }, 1800);
  }

  /* ===== 🔔 تذكير تسجيل الحضور (إشعار خارج التطبيق) ===== */
  var RVN = { asked: false };
  function rvLN() {
    var C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform()) return null;
    return (C.Plugins && C.Plugins.LocalNotifications) || null;
  }
  function rvConfirmNotif() {
    return new Promise(function (resolve) {
      var o = document.createElement("div");
      o.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:24px;direction:rtl;font-family:RVFancy,sans-serif";
      var box = document.createElement("div");
      box.style.cssText = "background:#fff;color:#111;border-radius:14px;padding:22px;max-width:340px;width:100%";
      var t = document.createElement("h3"); t.style.cssText = "margin:0 0 10px;font-size:20px"; t.textContent = "تمكين إذن الإشعارات";
      var p = document.createElement("p"); p.style.cssText = "margin:0 0 18px;line-height:1.7;color:#333"; p.textContent = "اسمح بالإشعارات لكي نفكّرك بمكافأة تسجيل الحضور اليومية وتستلم هديتك كل يوم 🎁";
      var row = document.createElement("div"); row.style.cssText = "display:flex;gap:10px;justify-content:flex-start";
      function mk(txt, val, main) {
        var b = document.createElement("button"); b.textContent = txt;
        b.style.cssText = "border:0;background:none;font-size:16px;padding:8px 10px;color:" + (main ? "#7c3aed" : "#888") + ";font-weight:" + (main ? "700" : "400");
        b.onclick = function () { o.remove(); resolve(val); }; return b;
      }
      row.appendChild(mk("متابعة", true, true)); row.appendChild(mk("لاحقًا", false, false));
      box.appendChild(t); box.appendChild(p); box.appendChild(row); o.appendChild(box); document.body.appendChild(o);
    });
  }
  async function rvNotifGranted() {
    var LN = rvLN(); if (!LN) return false;
    var p = await LN.checkPermissions();
    if (p.display === "granted") return true;
    if (p.display === "denied") return false;
    if (RVN.pending) return RVN.pending;
    if (RVN.asked) return false;
    var today = new Date().toDateString();
    try { if (localStorage.getItem("rv_notif_skip") === today) return false; } catch (e) { /* */ }
    RVN.asked = true;
    RVN.pending = (async function () {
      var yes = await rvConfirmNotif();
      if (!yes) { try { localStorage.setItem("rv_notif_skip", today); } catch (e) { /* */ } return false; }
      var r = await LN.requestPermissions();
      return !!(r && r.display === "granted");
    })();
    var out = await RVN.pending; RVN.pending = null; return out;
  }
  function rvAt(daysAhead, hour) { var d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(hour, 0, 0, 0); return d; }
  async function rvSyncCheckinReminder() {
    try {
      var LN = rvLN();
      if (!LN || !CK.data || CK.data.enabled === false) return;
      if (!(await rvNotifGranted())) return;
      try { await LN.createChannel({ id: "checkin", name: "تذكير الحضور اليومي", description: "تذكير بمكافأة تسجيل الحضور", importance: 4, visibility: 1 }); } catch (e) { /* */ }
      try { await LN.cancel({ notifications: [{ id: 7001 }, { id: 7002 }, { id: 7003 }, { id: 7004 }, { id: 7005 }] }); } catch (e) { /* */ }
      var claimed = !!CK.data.claimedToday, now = Date.now(), times = [];
      if (!claimed) { var ev = rvAt(0, 20); if (rvAt(0, 10).getTime() <= now && ev.getTime() > now + 60000) times.push(ev); }
      for (var k = claimed ? 1 : 0; k < (claimed ? 5 : 4); k++) { var at = rvAt(k, 10); if (at.getTime() > now + 60000) times.push(at); }
      var list = times.slice(0, 5).map(function (at, i) {
        return { id: 7001 + i, title: "🎁 مكافأتك اليومية جاهزة", body: "ادخل سجّل حضورك واستلم هديتك قبل ما تفوتك!", channelId: "checkin", schedule: { at: at, allowWhileIdle: true } };
      });
      if (list.length) {
        try { await LN.schedule({ notifications: list }); }
        catch (e1) {
          /* أندرويد 12+ بيرفض التنبيه الدقيق من غير إذن — نجرّب جدولة عادية (بتتأخر دقايق بس بتوصل) */
          try { await LN.schedule({ notifications: list.map(function (n) { return Object.assign({}, n, { schedule: { at: n.schedule.at, allowWhileIdle: false } }); }) }); }
          catch (e2) { try { localStorage.setItem("rv_ck_err", String((e2 && e2.message) || e2)); } catch (e3) { /* */ } }
        }
      }
    } catch (e) { /* */ }
  }


  /* ===== 📲 إشعارات الجوال من لوحة التحكم (FCM) ===== */
  var RVP = { done: false };
  async function rvInitPush() {
    try {
      var C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
      var PN = C.Plugins && C.Plugins.PushNotifications; if (!PN || RVP.done) return;
      if (!(await rvNotifGranted())) return;
      RVP.done = true;
      try { await PN.createChannel({ id: "rv_admin", name: "رسائل الإدارة", description: "رسائل وتنبيهات من الإدارة", importance: 4, visibility: 1, sound: "default" }); } catch (e) { /* */ }
      PN.addListener("registration", function (t) {
        if (t && t.value) callEconomyApi("registerPush", { token: t.value }).catch(function () { /* */ });
      });
      PN.addListener("registrationError", function () { RVP.done = false; });
      await PN.register();
    } catch (e) { RVP.done = false; }
  }


  /* ===== 🎵 مشغّل موسيقى الغرفة (ملفات من جهازك) — تصميم بنفسجي 3D ===== */
  var RVM = { tracks: [], idx: -1, t: null, playing: false, vol: 50, mode: "all", view: "player", del: false, sel: {}, q: "", timer: null, seeking: false, busy: false, loaded: false };
  var RVM_DB = null;
  function rvmDb() {
    if (RVM_DB) return RVM_DB;
    RVM_DB = new Promise(function (ok, no) {
      try {
        var rq = indexedDB.open("rv_music", 1);
        rq.onupgradeneeded = function () { var d = rq.result; d.createObjectStore("meta", { keyPath: "id" }); d.createObjectStore("files"); };
        rq.onsuccess = function () { ok(rq.result); };
        rq.onerror = function () { no(rq.error); };
      } catch (e) { no(e); }
    });
    return RVM_DB;
  }
  function rvmLoadAll() {
    return rvmDb().then(function (d) {
      return new Promise(function (ok, no) {
        var rq = d.transaction("meta", "readonly").objectStore("meta").getAll();
        rq.onsuccess = function () { ok((rq.result || []).sort(function (a, b) { return (a.at || 0) - (b.at || 0); })); };
        rq.onerror = function () { no(rq.error); };
      });
    });
  }
  function rvmPut(meta, blob) {
    return rvmDb().then(function (d) {
      return new Promise(function (ok, no) {
        var tx = d.transaction(["meta", "files"], "readwrite");
        tx.objectStore("meta").put(meta); if (blob) tx.objectStore("files").put(blob, meta.id);
        tx.oncomplete = function () { ok(); }; tx.onerror = tx.onabort = function () { no(tx.error); };
      });
    });
  }
  function rvmPutMany(metas) {
    return rvmDb().then(function (d) {
      return new Promise(function (ok, no) {
        var tx = d.transaction("meta", "readwrite"), st = tx.objectStore("meta");
        metas.forEach(function (m) { st.put(m); });
        tx.oncomplete = function () { ok(); }; tx.onerror = tx.onabort = function () { no(tx.error); };
      });
    });
  }
  function rvmCacheFile(id, blob) {
    return rvmDb().then(function (d) {
      return new Promise(function (ok, no) {
        var tx = d.transaction("files", "readwrite"); tx.objectStore("files").put(blob, id);
        tx.oncomplete = function () { ok(); }; tx.onerror = tx.onabort = function () { no(tx.error); };
      });
    });
  }
  /* قراءة أغنية: من نسخة محفوظة في التطبيق، أو من موسيقى الجهاز (أندرويد) على دفعات */
  async function rvmGetBlob(m) {
    var b = await rvmGetFile(m.id); if (b) return b;
    if (m.src !== "dev") return null;
    var ML = rvmML(); if (!ML) return null;
    toast("جاري تجهيز الأغنية...");
    var parts = [], off = 0, CH = 1048576;
    for (;;) {
      var r = await ML.readChunk({ id: m.devId, offset: off, length: CH });
      var n = (r && r.n) || 0; if (!n) break;
      var bin = atob(r.data), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      parts.push(arr); off += n; if (n < CH) break;
    }
    if (!parts.length) return null;
    var blob = new Blob(parts, { type: "audio/mpeg" });
    try { await rvmCacheFile(m.id, blob); } catch (e) { /* */ }
    return blob;
  }
  function rvmML() {
    var C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform()) return null;
    var P = C.Plugins && C.Plugins.MusicLibrary;
    return (P && P.list) ? P : null;
  }
  function rvmAsk(title, text) {
    return new Promise(function (resolve) {
      var o = document.createElement("div");
      o.style.cssText = "position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:24px;direction:rtl;font-family:RVFancy,sans-serif";
      var box = document.createElement("div");
      box.style.cssText = "background:#fff;color:#111;border-radius:14px;padding:22px;max-width:340px;width:100%";
      var t = document.createElement("h3"); t.style.cssText = "margin:0 0 10px;font-size:20px"; t.textContent = title;
      var p = document.createElement("p"); p.style.cssText = "margin:0 0 18px;line-height:1.7;color:#333"; p.textContent = text;
      var row = document.createElement("div"); row.style.cssText = "display:flex;gap:10px";
      function mk(txt, val, main) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "border:0;background:none;font-size:16px;padding:8px 10px;color:" + (main ? "#7c3aed" : "#888") + ";font-weight:" + (main ? "700" : "400"); b.onclick = function () { o.remove(); resolve(val); }; return b; }
      row.appendChild(mk("متابعة", true, true)); row.appendChild(mk("إلغاء", false, false));
      box.appendChild(t); box.appendChild(p); box.appendChild(row); o.appendChild(box); document.body.appendChild(o);
    });
  }
  /* زر "إضافة الموسيقى": على أندرويد يعرض كل أغاني الجهاز؛ غير هكذا يفتح اختيار الملفات */
  async function rvmOpenDevice() {
    var ML = rvmML();
    if (!ML) { rvmPick(); return; }
    try {
      var p = await ML.checkPermission();
      if (!p || !p.granted) {
        var yes = await rvmAsk("السماح بالوصول للموسيقى", "اسمح للتطبيق يشوف الأغاني الذي على جهازك لكي تضيفها كلها مرة واحدة 🎶");
        if (!yes) return;
        p = await ML.requestPermission();
        if (!p || !p.granted) { toast("لازم تسمح بالوصول للموسيقى من إعدادات الموبايل"); return; }
      }
      RVM.view = "dev"; RVM.dev = { items: [], sel: {}, q: "", loading: true }; rvmRender();
      var r = await ML.list();
      RVM.dev.items = ((r && r.items) || []).filter(function (it) { return it.size <= 40 * 1024 * 1024; });
      RVM.dev.loading = false;
    } catch (e) { toast("تعذر قراءة موسيقى الجهاز"); RVM.view = "list"; RVM.dev = null; }
    rvmRender();
  }
  function rvmDevNew() {
    var have = {}; RVM.tracks.forEach(function (t) { if (t.devId) have[t.devId] = 1; });
    var q = String((RVM.dev && RVM.dev.q) || "").trim().toLowerCase();
    return ((RVM.dev && RVM.dev.items) || []).filter(function (it) { return !have[it.id] && (!q || (it.title + " " + it.artist).toLowerCase().indexOf(q) >= 0); });
  }
  function rvmDevCount() { return Object.keys((RVM.dev && RVM.dev.sel) || {}).filter(function (k) { return RVM.dev.sel[k]; }).length; }
  function rvmDevListHtml() {
    if (!RVM.dev || RVM.dev.loading) return "<div class='rvm-empty'>جاري قراءة موسيقى جهازك... ⏳</div>";
    var L = rvmDevNew();
    if (!L.length) return "<div class='rvm-empty'>" + (RVM.dev.items.length ? "كل أغانيك اتضافت ✅" : "لا يوجد موسيقى على الجهاز") + "</div>";
    return L.slice(0, 400).map(function (it) {
      return "<div class='rvm-it' data-act='devpick' data-id='" + it.id + "'><span class='rvm-ck" + (RVM.dev.sel[it.id] ? " on" : "") + "'>" + (RVM.dev.sel[it.id] ? "✓" : "") + "</span><span class='n'>" + esc(it.title || "أغنية") + (it.artist ? " — " + esc(it.artist) : "") + "</span><span class='d'>" + rvmFmt(it.dur) + "</span></div>";
    }).join("") + (L.length > 400 ? "<div class='rvm-empty'>اعرض أكتر بالبحث (" + L.length + " أغنية)</div>" : "");
  }
  function rvmDevRefresh() { var l = $("rvm-dlist"); if (l) l.innerHTML = rvmDevListHtml(); var b = $("rvm-devgo"); if (b) b.textContent = "＋ إضافة المحدد (" + rvmDevCount() + ")"; }
  async function rvmDevAdd() {
    var ids = Object.keys(RVM.dev.sel).filter(function (k) { return RVM.dev.sel[k]; });
    if (!ids.length) { toast("اختار أغاني الأول"); return; }
    var byId = {}; RVM.dev.items.forEach(function (it) { byId[it.id] = it; });
    var metas = [], t0 = Date.now();
    ids.forEach(function (id, k) {
      var it = byId[id]; if (!it) return;
      metas.push({ id: "d" + it.id, devId: it.id, src: "dev", title: it.title || "أغنية", artist: it.artist || "", size: it.size, dur: it.dur, at: t0 + k });
    });
    try { await rvmPutMany(metas); metas.forEach(function (m) { RVM.tracks.push(m); }); } catch (e) { toast("تعذرت الإضافة"); return; }
    RVM.dev = null; RVM.view = "list"; rvmRender(); toast("تمت إضافة " + metas.length + " أغنية ✅");
  }
  function rvmDelIds(ids) {
    return rvmDb().then(function (d) {
      return new Promise(function (ok, no) {
        var tx = d.transaction(["meta", "files"], "readwrite");
        ids.forEach(function (id) { tx.objectStore("meta").delete(id); tx.objectStore("files").delete(id); });
        tx.oncomplete = function () { ok(); }; tx.onerror = tx.onabort = function () { no(tx.error); };
      });
    });
  }
  function rvmGetFile(id) {
    return rvmDb().then(function (d) {
      return new Promise(function (ok, no) {
        var rq = d.transaction("files", "readonly").objectStore("files").get(id);
        rq.onsuccess = function () { ok(rq.result || null); }; rq.onerror = function () { no(rq.error); };
      });
    });
  }
  function rvmFmt(s) { s = Math.max(0, Math.floor(Number(s) || 0)); var m = Math.floor(s / 60), x = s % 60; return m + ":" + (x < 10 ? "0" : "") + x; }
  function rvmProbe(file) {
    return new Promise(function (ok) {
      var u = "", a = new Audio(), done = false;
      function fin(d) { if (done) return; done = true; try { URL.revokeObjectURL(u); } catch (e) { /* */ } ok(d || 0); }
      try { u = URL.createObjectURL(file); } catch (e) { return fin(0); }
      a.preload = "metadata";
      a.onloadedmetadata = function () { fin(isFinite(a.duration) ? a.duration : 0); };
      a.onerror = function () { fin(0); };
      setTimeout(function () { fin(0); }, 6000);
      a.src = u;
    });
  }
  function rvmPick() {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "audio/*"; inp.multiple = true; inp.style.display = "none";
    inp.onchange = function () { var fs = Array.prototype.slice.call(inp.files || []); inp.remove(); rvmImport(fs); };
    document.body.appendChild(inp); inp.click();
  }
  async function rvmImport(fs) {
    var added = 0, skipped = 0;
    toast("جاري إضافة الموسيقى...");
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i];
      try {
        if (!/^audio\//.test(f.type || "") && !/\.(mp3|m4a|aac|wav|ogg|flac|opus|amr)$/i.test(f.name || "")) { skipped++; continue; }
        if (f.size > 40 * 1024 * 1024) { skipped++; continue; }
        var title = String(f.name || "أغنية").replace(/\.[^.]+$/, "");
        if (RVM.tracks.some(function (t) { return t.title === title && t.size === f.size; })) { skipped++; continue; }
        var dur = await rvmProbe(f);
        var meta = { id: "m" + Date.now() + Math.random().toString(36).slice(2, 7), title: title, size: f.size, dur: dur, at: Date.now() + i };
        await rvmPut(meta, f);
        RVM.tracks.push(meta); added++;
      } catch (e) { skipped++; }
    }
    toast(added ? ("تمت إضافة " + added + " أغنية ✅" + (skipped ? " (تخطّينا " + skipped + ")" : "")) : "ما اتضافش حاجة — اختار ملفات صوت أقل من 40 ميجا");
    rvmRender();
  }

  async function rvMusicHalt() {
    var t = RVM.t; RVM.t = null; RVM.playing = false;
    if (!t) return;
    try { t.stopProcessAudioBuffer(); } catch (e) { /* */ }
    try { if (voice.client && (voice.client.localTracks || []).indexOf(t) >= 0) await voice.client.unpublish([t]); } catch (e) { /* */ }
    try { t.stop(); t.close(); } catch (e) { /* */ }
  }
  function rvmCurRoom() { return getRoom(UI.roomId || UI.floatingRoomId); }
  async function rvmPlay(i) {
    if (RVM.busy) return;
    var m = RVM.tracks[i]; if (!m) return;
    var r = rvmCurRoom();
    if (!r || !canControlRoomMusic(r)) { toast("للمشرفين فقط"); return; }
    if (!global.AgoraRTC || !voice.client || voice.client.connectionState !== "CONNECTED") { toast("انتظر لحد ما الصوت يتصل في الغرفة وحاول مرة أخرى"); return; }
    if (seatIndexOf(r, S.me.id) < 0) { toast("اطلع على مايك الأول لكي الكل يسمع الموسيقى 🎤"); return; }
    RVM.busy = true;
    try {
      await rvMusicHalt();
      var blob = await rvmGetBlob(m);
      if (!blob) throw new Error("missing");
      var file = new File([blob], m.title + ".mp3", { type: blob.type || "audio/mpeg" });
      var t = await AgoraRTC.createBufferSourceAudioTrack({ source: file });
      try { t.setVolume(RVM.vol); } catch (e) { /* */ }
      t.on("source-state-change", function (st) { if (st === "stopped" && RVM.t === t) rvmEnded(); });
      t.startProcessAudioBuffer({ loop: RVM.mode === "one" });
      t.play();
      await voice.client.publish([t]);
      RVM.t = t; RVM.idx = i; RVM.playing = true;
      setRoomMusicRemote(r.id, { url: "", title: m.title, artist: "", playing: true, live: true, positionSec: 0, updatedAt: now() });
    } catch (e) { toast("تعذر تشغيل الملف هذا"); await rvMusicHalt(); }
    RVM.busy = false; rvmRender();
  }
  function rvmNextIdx(dir) {
    var n = RVM.tracks.length; if (!n) return -1;
    if (RVM.mode === "shuffle" && n > 1) { var k; do { k = Math.floor(Math.random() * n); } while (k === RVM.idx); return k; }
    var c = RVM.idx < 0 ? 0 : RVM.idx;
    return (c + dir + n) % n;
  }
  function rvmEnded() { var n = rvmNextIdx(1); RVM.t = null; RVM.playing = false; if (n >= 0) rvmPlay(n); else rvmRender(); }
  async function rvmToggle() {
    if (!RVM.tracks.length) { rvmOpenDevice(); return; }
    if (!RVM.t) { rvmPlay(RVM.idx >= 0 ? RVM.idx : 0); return; }
    try {
      if (RVM.playing) { RVM.t.pauseProcessAudioBuffer(); RVM.playing = false; }
      else { RVM.t.resumeProcessAudioBuffer(); RVM.playing = true; }
    } catch (e) { /* */ }
    rvmRender();
  }
  async function rvmStopAll() {
    await rvMusicHalt();
    var r = rvmCurRoom();
    if (r && canControlRoomMusic(r)) setRoomMusicRemote(r.id, { url: "", title: "", artist: "", playing: false, positionSec: 0, updatedAt: now() });
    rvmRender();
  }

  function rvmCss() {
    if ($("rvm-css")) return;
    var s = document.createElement("style"); s.id = "rvm-css";
    s.textContent =
      "#rvm{position:fixed;inset:0;z-index:99990;display:flex;align-items:flex-end;background:rgba(10,0,30,.62);direction:rtl;font-family:inherit;-webkit-tap-highlight-color:transparent}" +
      "#rvm .rvm-p{width:100%;border-radius:30px 30px 0 0;background:radial-gradient(120% 70% at 50% 0%,#6d28d9 0%,#3b0f78 42%,#140033 100%);color:#fff;padding:12px 18px calc(22px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 44px rgba(124,58,237,.5),inset 0 2px 0 rgba(255,255,255,.22);position:relative;max-height:92vh;overflow:hidden}" +
      "#rvm .rvm-p.list{height:88vh;display:flex;flex-direction:column}" +
      "#rvm .rvm-h{width:46px;height:5px;border-radius:9px;background:rgba(255,255,255,.35);margin:0 auto 10px}" +
      "#rvm .rvm-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}" +
      "#rvm .rvm-top h3{margin:0;font-size:19px;text-shadow:0 2px 0 rgba(0,0,0,.4)}" +
      "#rvm .rvm-link{border:0;background:none;color:#e9d5ff;font-size:15px;padding:6px 8px;cursor:pointer}" +
      "#rvm .rvm-disc{width:176px;height:176px;margin:10px auto 14px;border-radius:50%;position:relative;background:radial-gradient(circle,#12002e 0 15%,#e9d5ff 15.5% 17.5%,transparent 18%),repeating-radial-gradient(circle,rgba(0,0,0,.22) 0 2px,transparent 2px 5px),conic-gradient(from 30deg,#7c3aed,#d8b4fe,#4c1d95,#a855f7,#6d28d9,#c084fc,#7c3aed);box-shadow:0 20px 28px rgba(0,0,0,.55),0 0 40px rgba(168,85,247,.65),inset 0 -10px 16px rgba(0,0,0,.5),inset 0 8px 12px rgba(255,255,255,.3);animation:rvmspin 5s linear infinite;animation-play-state:paused}" +
      "#rvm .rvm-disc.on{animation-play-state:running}" +
      "#rvm .rvm-disc:before{content:'';position:absolute;inset:0;border-radius:50%;background:linear-gradient(135deg,rgba(255,255,255,.4) 0%,transparent 38%,transparent 62%,rgba(255,255,255,.14) 100%)}" +
      "#rvm .rvm-disc:after{content:'\\1F3B5';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:38px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.7))}" +
      "@keyframes rvmspin{to{transform:rotate(360deg)}}" +
      "#rvm .rvm-ttl{text-align:center;font-size:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 rgba(0,0,0,.45);margin:0 6px 2px}" +
      "#rvm .rvm-sub{text-align:center;color:#d8b4fe;font-size:13px;margin-bottom:14px}" +
      "#rvm .rvm-row2{display:flex;align-items:center;gap:10px;direction:ltr;margin:8px 0}" +
      "#rvm .rvm-row2 small{min-width:38px;text-align:center;color:#e9d5ff;font-size:12px}" +
      "#rvm input[type=range]{-webkit-appearance:none;appearance:none;flex:1;height:10px;border-radius:9px;outline:none;background:linear-gradient(90deg,#e9d5ff,#a855f7) 0/var(--p,0%) 100% no-repeat,rgba(0,0,0,.45);box-shadow:inset 0 2px 4px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.18)}" +
      "#rvm input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#e9d5ff 30%,#9333ea 80%);box-shadow:0 4px 8px rgba(0,0,0,.55),0 0 12px rgba(168,85,247,.9)}" +
      "#rvm .rvm-ctl{display:flex;align-items:center;justify-content:space-between;direction:ltr;margin:16px 4px 4px}" +
      "#rvm .rvm-b{border:0;cursor:pointer;color:#fff;font-size:20px;width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#c9a7ff 0%,#8b3dff 48%,#4c1d95 100%);box-shadow:0 6px 0 #2e1065,0 12px 18px rgba(124,58,237,.55),inset 0 2px 0 rgba(255,255,255,.65),inset 0 -3px 6px rgba(0,0,0,.35);transition:transform .08s,box-shadow .08s}" +
      "#rvm .rvm-b:active{transform:translateY(4px);box-shadow:0 2px 0 #2e1065,0 4px 8px rgba(124,58,237,.5),inset 0 2px 0 rgba(255,255,255,.5),inset 0 -2px 4px rgba(0,0,0,.35)}" +
      "#rvm .rvm-b.big{width:80px;height:80px;font-size:32px}" +
      "#rvm .rvm-b.dim{background:linear-gradient(180deg,#5b3a9c,#2a1260);box-shadow:0 5px 0 #14002e,0 9px 14px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.3)}" +
      "#rvm .rvm-add{display:block;width:100%;border:0;cursor:pointer;color:#fff;font-size:18px;font-weight:700;height:56px;border-radius:30px;margin-top:12px;background:linear-gradient(180deg,#c9a7ff 0%,#8b3dff 48%,#4c1d95 100%);box-shadow:0 6px 0 #2e1065,0 12px 20px rgba(124,58,237,.55),inset 0 2px 0 rgba(255,255,255,.65),inset 0 -3px 6px rgba(0,0,0,.35)}" +
      "#rvm .rvm-add:active{transform:translateY(4px);box-shadow:0 2px 0 #2e1065,0 4px 8px rgba(124,58,237,.5)}" +
      "#rvm .rvm-add.red{background:linear-gradient(180deg,#ff9aa8,#e11d48 50%,#881337);box-shadow:0 6px 0 #4c0519,0 12px 20px rgba(225,29,72,.5),inset 0 2px 0 rgba(255,255,255,.55)}" +
      "#rvm .rvm-q{width:100%;box-sizing:border-box;height:46px;border-radius:24px;border:0;padding:0 16px;margin:8px 0 6px;color:#fff;background:rgba(0,0,0,.35);box-shadow:inset 0 3px 6px rgba(0,0,0,.55),0 1px 0 rgba(255,255,255,.15);font-size:15px;outline:none}" +
      "#rvm .rvm-q::placeholder{color:#b794f4}" +
      "#rvm .rvm-list{flex:1;overflow-y:auto;margin:4px -6px 0;padding:0 6px}" +
      "#rvm .rvm-it{display:flex;align-items:center;gap:10px;padding:13px 10px;border-radius:16px;margin:6px 0;cursor:pointer;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.04));box-shadow:0 3px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.2)}" +
      "#rvm .rvm-it.cur{background:linear-gradient(180deg,#8b3dff,#4c1d95);box-shadow:0 3px 0 #2e1065,0 0 16px rgba(168,85,247,.7),inset 0 1px 0 rgba(255,255,255,.5)}" +
      "#rvm .rvm-it .n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:15px}" +
      "#rvm .rvm-it .d{color:#d8b4fe;font-size:12px}" +
      "#rvm .rvm-ck{width:22px;height:22px;border-radius:7px;border:2px solid #d8b4fe;display:flex;align-items:center;justify-content:center;font-size:14px;flex:none}" +
      "#rvm .rvm-ck.on{background:#a855f7;border-color:#fff}" +
      "#rvm .rvm-empty{text-align:center;color:#d8b4fe;padding:26px 8px;line-height:1.8}";
    document.head.appendChild(s);
  }
  function rvmPct(el) { if (!el) return; var mx = Number(el.max) || 100; el.style.setProperty("--p", (Number(el.value) / mx * 100) + "%"); }
  function rvmFiltered() {
    var q = String(RVM.q || "").trim().toLowerCase();
    var out = []; RVM.tracks.forEach(function (t, i) { if (!q || String(t.title).toLowerCase().indexOf(q) >= 0) out.push(i); });
    return out;
  }
  function rvmListHtml() {
    var ids = rvmFiltered();
    if (!ids.length) return "<div class='rvm-empty'>" + (RVM.tracks.length ? "لا يوجد نتايج" : "بعد لا يوجد موسيقى 🎶<br>اضغط \"إضافة الموسيقى\" واختار أغانيك من الجهاز") + "</div>";
    return ids.map(function (i) {
      var t = RVM.tracks[i], cur = i === RVM.idx && RVM.t;
      return "<div class='rvm-it" + (cur ? " cur" : "") + "' data-act='pick' data-i='" + i + "'>" +
        (RVM.del ? "<span class='rvm-ck" + (RVM.sel[t.id] ? " on" : "") + "'>" + (RVM.sel[t.id] ? "✓" : "") + "</span>" : "") +
        "<span class='n'>" + (cur ? (RVM.playing ? "▶ " : "⏸ ") : "🎵 ") + esc(t.title) + "</span><span class='d'>" + (t.dur ? rvmFmt(t.dur) : "") + "</span></div>";
    }).join("");
  }
  function rvmRender() {
    var o = $("rvm"); if (!o) return;
    var p = o.querySelector(".rvm-p"); if (!p) return;
    var m = RVM.tracks[RVM.idx], playingNow = !!(RVM.t && RVM.playing);
    if (RVM.view === "dev" && RVM.dev) {
      p.className = "rvm-p list";
      p.innerHTML = "<div class='rvm-h'></div><div class='rvm-top'><button class='rvm-link' data-act='devback' type='button'>›</button><h3>موسيقى الجهاز</h3><button class='rvm-link' data-act='devall' type='button'>تحديد الكل</button></div>" +
        "<input class='rvm-q' id='rvm-dq' placeholder='🔍 البحث في أغاني الجهاز' value='" + esc(RVM.dev.q) + "'><div class='rvm-list' id='rvm-dlist'>" + rvmDevListHtml() + "</div>" +
        "<button class='rvm-add' id='rvm-devgo' data-act='devgo' type='button'>＋ إضافة المحدد (" + rvmDevCount() + ")</button>" +
        "<button class='rvm-link' data-act='devfiles' type='button' style='width:100%;margin-top:6px'>📁 اختيار من الملفات بدل هكذا</button>";
      return;
    }
    if (RVM.view === "list") {
      var nSel = Object.keys(RVM.sel).filter(function (k) { return RVM.sel[k]; }).length;
      p.className = "rvm-p list";
      p.innerHTML = "<div class='rvm-h'></div><div class='rvm-top'><button class='rvm-link' data-act='back' type='button'>›</button><h3>قائمة تشغيل</h3><button class='rvm-link' data-act='deltog' type='button'>" + (RVM.del ? "تم" : "حذف") + "</button></div>" +
        "<input class='rvm-q' id='rvm-q' placeholder='🔍 البحث عن الموسيقى' value='" + esc(RVM.q) + "'><div class='rvm-list' id='rvm-list'>" + rvmListHtml() + "</div>" +
        (RVM.del ? "<button class='rvm-add red' data-act='delgo' type='button'>" + (RVM.delAsk ? "تأكيد الحذف (" + nSel + ")" : "حذف المحدد (" + nSel + ")") + "</button>" : "<button class='rvm-add' data-act='add' type='button'>＋ إضافة الموسيقى</button>");
      return;
    }
    p.className = "rvm-p";
    var dur = RVM.t ? (RVM.t.duration || (m && m.dur) || 0) : (m ? m.dur : 0);
    p.innerHTML = "<div class='rvm-h'></div><div class='rvm-top'><button class='rvm-link' data-act='close' type='button'>✕</button><h3>🎵 موسيقى الغرفة</h3><button class='rvm-link' data-act='stop' type='button'>" + (RVM.t ? "⏹ إيقاف" : "") + "</button></div>" +
      "<div class='rvm-disc" + (playingNow ? " on" : "") + "'></div>" +
      "<div class='rvm-ttl'>" + (m && RVM.t ? esc(m.title) : (RVM.tracks.length ? "اختار أغنية للتشغيل" : "لا يوجد موسيقى بعد")) + "</div>" +
      "<div class='rvm-sub'>" + (RVM.t ? "بتتسمع لكل الذي في الغرفة 🔊" : "من ملفات جهازك") + "</div>" +
      "<div class='rvm-row2'><small id='rvm-cur'>0:00</small><input type='range' id='rvm-seek' min='0' max='1000' value='0'><small id='rvm-dur'>" + rvmFmt(dur) + "</small></div>" +
      "<div class='rvm-row2'><span>🔈</span><input type='range' id='rvm-vol' min='0' max='100' value='" + RVM.vol + "'><small id='rvm-volv'>" + RVM.vol + "%</small></div>" +
      "<div class='rvm-ctl'><button class='rvm-b dim' data-act='list' type='button'>☰</button><button class='rvm-b' data-act='prev' type='button'>⏮</button><button class='rvm-b big' data-act='toggle' type='button'>" + (playingNow ? "⏸" : "▶") + "</button><button class='rvm-b' data-act='next' type='button'>⏭</button><button class='rvm-b dim' data-act='mode' type='button'>" + (RVM.mode === "one" ? "🔂" : RVM.mode === "shuffle" ? "🔀" : "🔁") + "</button></div>" +
      (RVM.tracks.length ? "" : "<button class='rvm-add' data-act='add' type='button'>＋ إضافة الموسيقى</button>");
    rvmPct($("rvm-vol")); rvmPct($("rvm-seek"));
  }
  function rvmTick() {
    var o = $("rvm"); if (!o) return;
    if (RVM.view !== "player" || !RVM.t || RVM.seeking) return;
    var t = RVM.t, d = t.duration || 0, c = t.currentTime || 0;
    var sk = $("rvm-seek"), cu = $("rvm-cur"), du = $("rvm-dur");
    if (sk && d) { sk.value = Math.min(1000, Math.round(c / d * 1000)); rvmPct(sk); }
    if (cu) cu.textContent = rvmFmt(c);
    if (du && d) du.textContent = rvmFmt(d);
  }
  function rvmClose() {
    if (RVM.timer) { clearInterval(RVM.timer); RVM.timer = null; }
    var o = $("rvm"); if (o) o.remove();
  }
  function rvMusicBack() { if (RVM.view === "dev") { RVM.dev = null; RVM.view = "list"; rvmRender(); } else if (RVM.view === "list") { RVM.view = "player"; RVM.del = false; RVM.delAsk = false; RVM.sel = {}; rvmRender(); } else rvmClose(); }
  async function rvMusicOpen() {
    rvmCss();
    if (!window.indexedDB) { toast("الجهاز هذا ليس بيدعم حفظ الموسيقى"); return; }
    rvmClose();
    var o = document.createElement("div"); o.id = "rvm";
    o.innerHTML = "<div class='rvm-p'></div>";
    document.body.appendChild(o);
    RVM.view = "player"; RVM.del = false; RVM.delAsk = false; RVM.sel = {}; RVM.q = "";
    if (!RVM.loaded) { try { RVM.tracks = await rvmLoadAll(); RVM.loaded = true; } catch (e) { toast("تعذر قراءة مكتبة الموسيقى"); } }
    if (RVM.idx >= RVM.tracks.length) RVM.idx = -1;
    rvmRender();
    o.addEventListener("click", function (e) {
      if (e.target === o) { rvmClose(); return; }
      var b = e.target.closest("[data-act]"); if (!b) return;
      var a = b.getAttribute("data-act");
      if (a === "close") rvmClose();
      else if (a === "back") rvMusicBack();
      else if (a === "list") { RVM.view = "list"; rvmRender(); }
      else if (a === "add") rvmOpenDevice();
      else if (a === "devback") { RVM.dev = null; RVM.view = "list"; rvmRender(); }
      else if (a === "devfiles") { RVM.dev = null; RVM.view = "list"; rvmRender(); rvmPick(); }
      else if (a === "devall") {
        if (!RVM.dev || RVM.dev.loading) return;
        var L = rvmDevNew(), allOn = L.length && L.every(function (it) { return RVM.dev.sel[it.id]; });
        L.forEach(function (it) { RVM.dev.sel[it.id] = !allOn; }); rvmDevRefresh();
      }
      else if (a === "devpick") { var did = b.getAttribute("data-id"); if (RVM.dev) { RVM.dev.sel[did] = !RVM.dev.sel[did]; rvmDevRefresh(); } }
      else if (a === "devgo") rvmDevAdd();
      else if (a === "toggle") rvmToggle();
      else if (a === "stop") rvmStopAll();
      else if (a === "prev") { var n = rvmNextIdx(-1); if (n >= 0) rvmPlay(n); }
      else if (a === "next") { var n2 = rvmNextIdx(1); if (n2 >= 0) rvmPlay(n2); }
      else if (a === "mode") { RVM.mode = RVM.mode === "all" ? "one" : RVM.mode === "one" ? "shuffle" : "all"; toast(RVM.mode === "one" ? "تكرار أغنية واحدة 🔂" : RVM.mode === "shuffle" ? "تشغيل عشوائي 🔀" : "تكرار الكل 🔁"); rvmRender(); }
      else if (a === "deltog") { RVM.del = !RVM.del; RVM.delAsk = false; RVM.sel = {}; rvmRender(); }
      else if (a === "pick") {
        var i = Number(b.getAttribute("data-i")), t = RVM.tracks[i]; if (!t) return;
        if (RVM.del) { RVM.sel[t.id] = !RVM.sel[t.id]; RVM.delAsk = false; rvmRender(); }
        else { RVM.view = "player"; rvmPlay(i); rvmRender(); }
      } else if (a === "delgo") {
        var ids = Object.keys(RVM.sel).filter(function (k) { return RVM.sel[k]; });
        if (!ids.length) { toast("اختار أغاني للحذف"); return; }
        if (!RVM.delAsk) { RVM.delAsk = true; rvmRender(); return; }
        (async function () {
          var cur = RVM.tracks[RVM.idx];
          if (cur && ids.indexOf(cur.id) >= 0) await rvmStopAll();
          try { await rvmDelIds(ids); } catch (e) { toast("تعذر الحذف"); }
          RVM.tracks = RVM.tracks.filter(function (t) { return ids.indexOf(t.id) < 0; });
          RVM.idx = -1; RVM.del = false; RVM.delAsk = false; RVM.sel = {}; rvmRender(); toast("تم الحذف 🗑️");
        })();
      }
    });
    o.addEventListener("input", function (e) {
      var el = e.target;
      if (el.id === "rvm-dq") { if (RVM.dev) { RVM.dev.q = el.value; rvmDevRefresh(); } }
      else if (el.id === "rvm-q") { RVM.q = el.value; var l = $("rvm-list"); if (l) l.innerHTML = rvmListHtml(); }
      else if (el.id === "rvm-vol") { RVM.vol = Number(el.value) || 0; rvmPct(el); var v = $("rvm-volv"); if (v) v.textContent = RVM.vol + "%"; if (RVM.t) { try { RVM.t.setVolume(RVM.vol); } catch (er) { /* */ } } }
      else if (el.id === "rvm-seek") { RVM.seeking = true; rvmPct(el); var d = RVM.t ? (RVM.t.duration || 0) : 0, cu = $("rvm-cur"); if (cu && d) cu.textContent = rvmFmt(Number(el.value) / 1000 * d); }
    });
    o.addEventListener("change", function (e) {
      if (e.target.id === "rvm-seek") {
        var d = RVM.t ? (RVM.t.duration || 0) : 0;
        if (RVM.t && d) { try { RVM.t.seekAudioBuffer(Number(e.target.value) / 1000 * d); } catch (er) { /* */ } }
        RVM.seeking = false;
      }
    });
    if (RVM.timer) clearInterval(RVM.timer);
    RVM.timer = setInterval(rvmTick, 400);
  }

  function wireCheckin() {
    on("ck-close", function () { ckClose(true); });
    on("ck-claim", ckClaim);
    on("checkin-overlay", function (e) { if (e.target && e.target.id === "checkin-overlay") ckClose(true); });
    on("pf-checkin-btn", function () { ckOpen(true); });
  }

  function wireUI() {
    var nb = document.querySelectorAll(".navbtn");
    for (var i = 0; i < nb.length; i++) nb[i].addEventListener("click", function () {
      if (UI.roomId) minimizeRoom();
      if (UI.dmId) closeDM();
      showPage(this.getAttribute("data-page"));
    });
    tabsOf("home-tabs", "data-htab", function (v) { UI.htab = v; if (v === "joined") MEM.at = 0; renderHome(); });
    on("room-join-btn", openJoinSheet);
    tabsOf("rooms-tabs", "data-rfilter", function (v) { UI.rfilter = v; renderRooms(); });
    tabsOf("friends-tabs", "data-ftab", function (v) { UI.ftab = v; renderFriends(); });
    tabsOf("profile-subtabs", "data-pftab", function (v) { UI.pftab = v; renderProfile(); });
    on("user-search-btn", function () { openUserSearch(); });
    on("find-input", function () { UI.findQ = this.value; renderFriends(); }, "input");
    on("pf-social-search", function () { UI.pfSocialQ = this.value; renderProfile(); }, "input");
    on("pf-social-load-more", function () { UI.pfSocialLimit += CONFIG.socialPageSize; renderProfile(); });
    on("pf-badges-list", function (e) {
      var dl = e.target.closest('[data-badge-del]');
      if (dl) { removeOwnedBadge(Number(dl.getAttribute('data-badge-del'))); return; }
      var h = e.target.closest('[data-badge-hide]');
      if (h) { setBadgeHide(h.getAttribute('data-badge-hide'), h.getAttribute('data-hide') === '1'); return; }
      var b = e.target.closest('[data-badge-action]'); if (!b) return;
      setUserBadge(b.getAttribute('data-badge-action') === 'remove' ? 0 : Number(b.getAttribute('data-badge-id')));
    });
    on("pf-frames-list", function (e) {
      var b = e.target.closest('[data-frame-action]'); if (!b) return;
      var id = b.getAttribute('data-frame-id');
      setProfileFrame(b.getAttribute('data-frame-action') === 'remove' ? '' : id);
    });
    on("pf-store-list", function (e) {
      var b = e.target.closest("[data-buy-frame]"); if (!b) return;
      buyFrameAction(b.getAttribute("data-buy-frame"), Number(b.getAttribute("data-price")), b.getAttribute("data-name"));
    });
    on("pf-entry-store-list", function (e) {
      var pv = e.target.closest("[data-ent-pv]");
      if (pv) { previewEntranceById(pv.getAttribute("data-ent-pv"), "store"); return; }
      var b = e.target.closest("[data-buy-ent]"); if (!b) return;
      buyEntranceAction(b.getAttribute("data-buy-ent"), Number(b.getAttribute("data-price")), b.getAttribute("data-name"));
    });
    on("pf-entries-list", function (e) {
      var pv = e.target.closest("[data-ent-pv]");
      if (pv) { previewEntranceById(pv.getAttribute("data-ent-pv"), "bag"); return; }
      var b = e.target.closest("[data-ent-action]"); if (!b) return;
      setActiveEntrance(b.getAttribute("data-ent-action") === "off" ? "" : b.getAttribute("data-ent-id"));
    });
    on("pf-topup-btn", openTopupSheet);
    on("pf-convert-btn", openConvertSheet);
    on("refresh-rooms", function () { renderHome(); toast("\u062a\u0645 \u0627\u0644\u062a\u062d\u062f\u064a\u062b"); });
    on("avatar-top", function () { showPage("profile"); });
    on("scrim", closeSheet);
    on("google-login-btn", signInWithGoogleApp);
    on("facebook-login-btn", signInWithFacebookApp);
    on("guest-login-btn", startWithoutGoogle);
    on("ob-submit-btn", completeOnboarding);
    on("ob-birth", obAgeWarn, "change");
    on("ob-birth", obAgeWarn, "input");
    on("ob-back-login-btn", function () { showAuthGate(true, "login"); });
    var gp = document.querySelectorAll(".gender-pill");
    for (var g = 0; g < gp.length; g++) gp[g].addEventListener("click", function () {
      UI.onboardGender = this.getAttribute("data-gender");
      for (var k = 0; k < gp.length; k++) gp[k].classList.toggle("active", gp[k] === this);
    });
    on("ob-photo-input", function () {
      var f = this.files && this.files[0]; if (!f) return;
      var inp = this;
      cropPhotoFile(f, 320, 0.75).then(function (d) { UI.onboardPhoto = d; renderOnboardPreview(); inp.value = ""; })
        .catch(function (e) { inp.value = ""; if (e && e.message) toast(e.message); });
    }, "change");
    
    on("room-leave-top", function () { rvExitAsk(); });
    on("room-send", sendRoomMsg);
    on("room-input", function (e) { if (e.key === "Enter") sendRoomMsg(); }, "keydown");
    on("chat-back", function () { closeDM(); });
    on("chat-send", sendDM);
    on("chat-input", function (e) { if (e.key === "Enter") sendDM(); }, "keydown");
    on("floating-room-orb", function (e) { if (e.target.id !== "floating-orb-leave") openRoom(UI.floatingRoomId); });
    on("floating-orb-leave", function (e) { e.stopPropagation(); leaveRoom(true); });
    on("pf-admin-btn", function () { openAdminPanel(); });
    on("pf-agent-btn", function () { openAgentPanel(); });
    on("pf-agency-btn", function () { openHostAgency(); });
    on("pf-hostcenter-btn", function () { openHostCenter(); });
    on("pf-hosttasks-btn", function () { openHostTasks(); });
    on("pf-superadmin-btn", function () { openSuperAdminPanel(); });
    on("pf-gm-btn", function () { openGmPanel(); });
    on("pf-sid-btn", function () { openSidPanel(); });
    on("fab-create", function () { createRoomSheet(); });
    on("home-create-btn", function () { createRoomSheet(); });
    wireRoomExtras(); wireExtras();
    wireCheckin();
    /* Back button closes the top screen instead of leaving the app */
    initBackButton();
  }

  var LAST_UID_KEY = "rv_last_uid";
  function rvLastUid() { try { return localStorage.getItem(LAST_UID_KEY) || ""; } catch (e) { return ""; } }
  function rvForgetLast() { try { localStorage.removeItem(LAST_UID_KEY); } catch (e) { /* */ } }
  function rvInstantOpen() {
    var uid = rvLastUid(); if (!uid) return;
    try {
      loadUserLocalCache(uid, false);
      S.me.id = uid; S.me.num = uidToAgoraNum(uid);
      seedRoomsFromCache();
      scheduleRenderAll();
      hideSplash();
    } catch (e) { /* نكمل بالطريقة العادية */ }
  }
  /* الضغطة الذي حصلت قبل ما الاتصال يجهز تتنفذ أول ما يجهز */
  function rvFlushPendingRoom() {
    var id = UI.pendingRoom; if (!id || !UI.authReady) return;
    UI.pendingRoom = "";
    openRoom(id);
  }

  function boot() {
    global.__RV_BOOTED = true;
    resetInMemoryStateForSession("guest_session", false);
    wireUI();
    initPwaInstall(); initSwUpdate();
    var cloudOk = initCloud();
    /* 🔔 أول ما أي مستخدم (جديد أو قديم) يفتح التطبيق نطلب منه إذن الإشعارات */
    setTimeout(function () { try { rvAskStartupPermissions().catch(function () { /* */ }); } catch (e) { /* */ } }, 2500);
    if (isGuestSession()) setGuestSession(false);
    UI.pendingRoom = global.__rvPendingRoom || "";
    rvInstantOpen();
    if (cloudOk && cloud.auth) {
      cloud.auth.getRedirectResult().catch(function () {});
      cloud.auth.onAuthStateChanged(function (u) {
        if (u && u.isAnonymous) { try { cloud.auth.signOut(); } catch (e) { /* */ } hideSplash(); showAuthGate(true, "login"); }
        else if (u) handleAuthenticatedUser(u);
        else { rvForgetLast(); UI.pendingRoom = ""; hideSplash(); showAuthGate(true, "login"); }
      });
    } else { hideSplash(); showAuthGate(true, "login"); }
    setTimeout(function () {
      hideSplash();
      /* المستخدم المسجّل (والنت بطيء) يفضل في مكانه، ليس نرجّعه لصفحة الدخول */
      var hasSession = !!(UI.googleUser || rvLastUid() || (cloud.auth && cloud.auth.currentUser));
      if (!UI.authReady && hasSession) {
        if (!$("auth-gate") || $("auth-gate").classList.contains("hidden")) toast("الاتصال بطيء… جاري التحميل");
      } else if (!UI.authReady && (!$("auth-gate") || $("auth-gate").classList.contains("hidden"))) {
        showAuthGate(true, "login");
        setAuthError("\u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0628\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0628\u0637\u064a\u0621 \u0623\u0648 \u0642\u0648\u0627\u0639\u062f Firebase \u062a\u0631\u0641\u0636 \u0627\u0644\u0642\u0631\u0627\u0621\u0629. \u062c\u0631\u0651\u0628 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.");
      }
    }, 8000);
  }



  /* ===== Layer 2: rooms on Firebase, seats, Agora voice, create room, gifts ===== */
  function roomRef(id) { return cloud.db.ref("rooms/" + id); }
  function showRoomView() {
    $("room-view").classList.add("open");
    updateOverlayLock(); renderFloatingOrb(); renderRoom();
  }

  /* ===== 🌄 خلفية الغرفة (7000 عملة / 15 يوم — للمالك فقط) ===== */
  var RBG_DEFAULT_IMG = "https://klwdkwd26-bot.github.io/server-server.js/rv-1de890c351.webp";
  var RBG = { roomId: "", data: null, timer: null, def: "", defLoaded: false };
  function rbgApply() {
    var layer = $("room-bg-layer"); if (!layer) return;
    clearTimeout(RBG.timer);
    var d = RBG.data, ok = !!(d && d.image && Number(d.expiresAt) > Date.now());
    /* الخلفية الأساسية للغرفة: لو لا يوجد خلفية مشتراة سارية بتظهر الافتراضية (الإدارة تقدر تغيّرها من app_settings/roomDefaultBackground/image) */
    var img = ok ? String(d.image) : String(RBG.def || RBG_DEFAULT_IMG);
    var rvEl = $("room-view"); if (rvEl) rvEl.classList.toggle("has-bg", !!img);
    if (img) {
      layer.style.backgroundImage = 'url("' + img.replace(/"/g, "") + '")';
      layer.classList.add("on");
    } else { layer.classList.remove("on"); layer.style.backgroundImage = ""; }
    if (ok) {
      var left = Number(d.expiresAt) - Date.now();
      RBG.timer = setTimeout(rbgApply, Math.min(left + 500, 2147000000));
    }
  }
  function rbgWatch(roomId) {
    offDb("roomBg"); RBG.roomId = roomId || ""; RBG.data = null; rbgApply();
    if (!roomId || !cloud.on || !cloud.db) return;
    if (!RBG.defLoaded) {
      RBG.defLoaded = true;
      cloud.db.ref("app_settings/roomDefaultBackground").once("value").then(function (s) {
        var v = s.val(); if (v && typeof v.image === "string" && /^(https?:\/\/|data:image\/|\.?\/?[\w\-\/.]+\.(webp|png|jpe?g))/i.test(v.image)) { RBG.def = v.image; rbgApply(); }
      }).catch(function () { /* */ });
    }
    onDb("roomBg", cloud.db.ref("roomBackgrounds/" + roomId), "value", function (snap) { RBG.data = snap.val(); rbgApply(); }, function (err) {
      try { console.error("[roomBg]", err); } catch (x) { /* */ }
      if (!RBG.warned) { RBG.warned = true; toast("تعذر قراءة خلفية الغرفة — راجع قواعد Firebase (roomBackgrounds)"); }
    });
  }
  /* ===== كل شي هنا بيشتغل مباشرة على Firebase ===== */
  var RBG_DEFAULT_PRICE = 7000, RBG_DEFAULT_DAYS = 15;
  function rbgSettings() {
    return cloud.db.ref("app_settings/roomBackground").once("value").then(function (s) {
      var v = s.val() || {};
      return { price: Math.max(0, Math.floor(Number(v.price != null ? v.price : RBG_DEFAULT_PRICE) || 0)), days: Math.max(1, Math.floor(Number(v.days) || RBG_DEFAULT_DAYS)) };
    }).catch(function () { return { price: RBG_DEFAULT_PRICE, days: RBG_DEFAULT_DAYS }; });
  }
  /* خصم من المحفظة (الرصيد ثم رصيد المكافآت) داخل transaction */
  function rbgSpend(price) {
    if (!(price > 0)) return Promise.resolve({ ok: true, main: 0, bonus: 0 });
    var enough = true, usedMain = 0, usedBonus = 0;
    return cloud.db.ref("economy/wallets/" + S.me.id).transaction(function (w) {
      enough = true; usedMain = 0; usedBonus = 0;
      if (w === null) return null;
      var o = (typeof w === "object") ? w : { balance: Number(w || 0) };
      var b = Math.max(0, Number(o.balance != null ? o.balance : (o.coins || 0)) || 0), sb = Math.max(0, Number(o.senderBonusBalance || 0) || 0);
      if (b + sb < price) { enough = false; return; }
      usedMain = Math.min(b, price); usedBonus = price - usedMain;
      var n = Object.assign({}, o, { balance: b - usedMain, senderBonusBalance: sb - usedBonus }); delete n.coins; return n;
    }).then(function (r) {
      if (!r.committed || !enough || !r.snapshot.exists()) return { ok: false };
      var v = r.snapshot.val(); return { ok: true, main: usedMain, bonus: usedBonus, balance: Math.max(0, Number(v && v.balance) || 0) };
    });
  }
  function rbgSetBalance(b) { if (typeof b === "number" && S && S.me) { S.me.coins = b; saveLocal(); renderTop(); } }

  async function rbgUpload(file) {
    var r = getRoom(UI.roomId); if (!r || !file) return;
    if (r.owner !== S.me.id) { toast("خلفية الغرفة لمالك الغرفة فقط"); return; }
    var st = await rbgSettings();
    if (!global.confirm("رفع صورة خاصة للغرفة بـ " + st.price + " عملة. الصورة بتتراجع من الإدارة قبل ما تظهر، ولو اترفضت العملات بترجعلك. تكمل؟")) return;
    try {
      toast("جاري رفع الصورة...");
      var data = await readImageFileAsDataUrl(file, 1080, 0.8);
      if (data.length > 800000) data = await readImageFileAsDataUrl(file, 900, 0.65);
      if (data.length > 900000) { toast("حجم الصورة كبير — اختار صورة أصغر"); return; }
      var prev = (await cloud.db.ref("roomBgRequests").orderByChild("roomId").equalTo(r.id).once("value")).val() || {};
      if (Object.keys(prev).some(function (k) { return prev[k] && prev[k].status === "pending"; })) { toast("لديك طلب خلفية قيد المراجعة بالفعل — انتظر رد الإدارة"); return; }
      var ref = cloud.db.ref("roomBgRequests").push(), id = ref.key;
      await cloud.db.ref("roomBgShots/" + id).set(data);
      await ref.set({ roomId: r.id, roomName: String(r.name || ""), uid: S.me.id, name: String(S.me.name || ""), specialId: String(S.me.specialId || ""),
        price: st.price, days: st.days, heldMain: 0, heldBonus: 0, status: "pending", createdAt: Date.now() });
      var sp = await rbgSpend(st.price);
      if (!sp.ok) {
        await ref.remove().catch(function () { /* */ }); await cloud.db.ref("roomBgShots/" + id).remove().catch(function () { /* */ });
        toast("رصيدك غير كافٍ — خلفية الغرفة بـ " + st.price + " عملة"); return;
      }
      await ref.update({ heldMain: sp.main, heldBonus: sp.bonus });
      rbgSetBalance(sp.balance);
      toast("تم إرسال الصورة للمراجعة ✅ — ستظهر في الغرفة أول ما الإدارة توافق");
      rbgCloseSheet();
    } catch (e) { toast((e && e.message) || "تعذر إرسال الصورة — راجع قواعد Firebase"); }
  }
  async function rbgBuyCatalog(it) {
    var r = getRoom(UI.roomId); if (!r || !it) return;
    if (r.owner !== S.me.id) { toast("لمالك الغرفة فقط"); return; }
    if (!global.confirm("تطبيق خلفية «" + it.name + "» على الغرفة بـ " + it.price + " عملة لمدة " + it.days + " يوم؟")) return;
    try {
      var sp = await rbgSpend(it.price);
      if (!sp.ok) { toast("رصيدك غير كافٍ — الخلفية بـ " + it.price + " عملة"); return; }
      var now = Date.now();
      await cloud.db.ref("roomBackgrounds/" + r.id).set({ image: it.image, by: S.me.id, boughtAt: now, expiresAt: now + it.days * 86400000, price: it.price, source: "catalog", bgId: it.id });
      rbgSetBalance(sp.balance);
      toast("تم تغيير خلفية الغرفة ✅"); rbgCloseSheet();
    } catch (e) { toast((e && e.message) || "تعذر تغيير الخلفية — راجع قواعد Firebase"); }
  }
  function rbgCloseSheet() { ["rbg-sheet", "rbg-page", "rbg-prev"].forEach(function (id) { var o = $(id); if (o) o.remove(); }); }
  function rbgCoinChip(it) { return '<span class="rbg-coin">🪙</span><span>' + fmtCoins(it.price) + ' / ' + it.days + ' أيام</span>'; }
  function rbgBalanceHtml() { return '<span class="rbg-bal-n">' + fmtCoins((S && S.me && S.me.coins) || 0) + '</span><span class="rbg-bal-c">🪙</span>'; }
  /* صفحة المعاينة قبل الشراء */
  function rbgOpenPreview(it) {
    var old = $("rbg-prev"); if (old) old.remove();
    var live = RBG.data && Number(RBG.data.expiresAt) > Date.now() && RBG.data.bgId === it.id;
    var p = document.createElement("div"); p.id = "rbg-prev";
    p.innerHTML = '<button type="button" class="rbgp-x" aria-label="إغلاق">✕</button><div class="rbgp-title">' + esc(it.name) + '</div>' +
      '<div class="rbgp-frame"><img src="' + esc(it.image) + '" alt=""></div>' +
      '<div class="rbgp-meta">' + rbgCoinChip(it) + '</div>' +
      '<button type="button" class="rbgp-buy">' + (live ? "مستخدمة حالياً" : "شراء") + '</button>';
    document.body.appendChild(p);
    p.querySelector(".rbgp-x").onclick = function () { p.remove(); };
    var bb = p.querySelector(".rbgp-buy"); bb.disabled = !!live;
    bb.onclick = function () { rbgBuyCatalog(it); };
  }
  /* صفحة معرض الخلفيات الكاملة */
  async function rbgOpenSheet() {
    var r = getRoom(UI.roomId); if (!r || r.owner !== S.me.id) { toast("لمالك الغرفة فقط"); return; }
    rbgCloseSheet();
    var pg = document.createElement("div"); pg.id = "rbg-page";
    pg.innerHTML = '<div class="rbgg-top"><button type="button" class="rbgg-back" aria-label="رجوع">›</button><div class="rbgg-title">خلفية الغرفة</div></div>' +
      '<div class="rbgg-tabs"><span class="on">خلفية الروم</span></div>' +
      '<div class="rbgg-body"><div class="meta" style="text-align:center;padding:30px 0">جاري التحميل...</div></div>' +
      '<div class="rbgg-bal" id="rbgg-bal">' + rbgBalanceHtml() + '</div>';
    document.body.appendChild(pg);
    pg.querySelector(".rbgg-back").onclick = rbgCloseSheet;
    var body = pg.querySelector(".rbgg-body"), st, items = [], last = null;
    try {
      st = await rbgSettings();
      var cat = (await cloud.db.ref("roomBackgroundCatalog").once("value")).val() || {};
      items = Object.keys(cat).map(function (id) { return Object.assign({ id: id }, cat[id]); }).filter(function (x) { return x && x.active !== false && x.image; })
        .sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0) || (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); })
        .map(function (x) { return { id: x.id, name: String(x.name || "خلفية"), image: x.image, price: Math.max(0, Number(x.price) || 0), days: Math.max(1, Number(x.days) || RBG_DEFAULT_DAYS), createdAt: Number(x.createdAt) || 0 }; });
      var rq = (await cloud.db.ref("roomBgRequests").orderByChild("roomId").equalTo(r.id).once("value")).val() || {};
      last = Object.keys(rq).map(function (k) { return rq[k]; }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); })[0] || null;
    } catch (e) { body.innerHTML = '<div class="meta" style="text-align:center;padding:30px 12px">تعذر تحميل المعرض — راجع قواعد Firebase (' + esc((e && e.code) || (e && e.message) || "") + ')</div>'; return; }
    if (!pg.isConnected) return;
    RBG.items = items;
    var live = RBG.data && Number(RBG.data.expiresAt) > Date.now() ? RBG.data : null;
    var note = last && last.status === "pending" ? '<div class="rbgg-note">⏳ صورتك قيد المراجعة من الإدارة</div>'
      : (last && last.status === "rejected" ? '<div class="rbgg-note bad">❌ آخر صورة اترفضت' + (last.reason ? " (" + esc(last.reason) + ")" : "") + " — العملات رجعتلك</div>" : "");
    if (live) note += '<div class="rbgg-note ok">✅ الخلفية الحالية بتنتهي بعد ' + Math.max(1, Math.ceil((Number(live.expiresAt) - Date.now()) / 86400000)) + ' يوم <button type="button" class="rbgg-rm">إزالة</button></div>';
    var emptyN = Math.max(0, 5 - items.length), empties = "";
    for (var ei = 0; ei < emptyN; ei++) empties += '<div class="rbgg-card rbgg-empty" data-empty="1"><span class="rbgg-eic">🖼️</span><span class="rbgg-enm">قريباً</span></div>';
    var nowMs = Date.now();
    body.innerHTML = '<div class="rbgg-hero"><b>خلّي غرفتك مميزة ✨</b><span>اختار خلفية من المعرض أو ارفع صورتك الخاصة</span></div>' + note + '<div class="rbgg-grid">' +
      '<button type="button" class="rbgg-card rbgg-custom"><span class="rbgg-chip">' + rbgCoinChip({ price: st.price, days: st.days }) + '</span><span class="rbgg-plus">+</span><span class="rbgg-nm">خلفية غرفة مخصصة</span></button>' +
      items.map(function (it, i) {
        var cur = live && live.bgId === it.id, isNew = it.createdAt && nowMs - it.createdAt < 3 * 86400000;
        return '<button type="button" class="rbgg-card" data-i="' + i + '"><img src="' + esc(it.image) + '" alt="" loading="lazy"><span class="rbgg-chip">' + rbgCoinChip(it) + '</span>' + (isNew ? '<span class="rbgg-new">جديد</span>' : "") + (cur ? '<span class="rbgg-cur">✓</span>' : '') + '<span class="rbgg-nm">' + esc(it.name) + '</span></button>';
      }).join("") + empties + '</div>';
    body.querySelector(".rbgg-custom").onclick = function () {
      if (last && last.status === "pending") { toast("لديك صورة قيد المراجعة بالفعل — انتظر رد الإدارة"); return; }
      $("room-bg-input").click();
    };
    var rm = body.querySelector(".rbgg-rm");
    if (rm) rm.onclick = function () { cloud.db.ref("roomBackgrounds/" + r.id).remove().then(function () { toast("تم إزالة الخلفية"); rbgCloseSheet(); }, function () { toast("تعذر الإزالة"); }); };
    body.querySelectorAll(".rbgg-empty").forEach(function (b) { b.onclick = function () { toast("خلفيات جديدة هتتضاف قريباً ✨"); }; });
    body.querySelectorAll(".rbgg-card[data-i]").forEach(function (b) { b.onclick = function () { rbgOpenPreview(RBG.items[Number(b.getAttribute("data-i"))]); }; });
  }

  /* نقرأ بيانات الغرفة المطلوبة بالتوازي مع تجهيز الحساب بدل ما نستنى بعده */
  var roomPrefetch = null;
  function rvPrefetchRoom(id) {
    if (!id || !cloud.db || (roomPrefetch && roomPrefetch.id === id && Date.now() - roomPrefetch.t < 5000)) return;
    var p = roomRef(id).once("value"); p.catch(function () { roomPrefetch = null; });
    roomPrefetch = { id: id, t: Date.now(), p: p };
  }
  async function openRoom(id) {
    UI.userPicked = true;
    if (cloud.on && !UI.isGuest && !UI.authReady) { UI.pendingRoom = id; if (UI.googleUser) rvPrefetchRoom(id); toast("جاري دخول الغرفة…"); return; }
    if (cloud.on && !UI.isGuest && !UI.roomsSynced) toast("جاري دخول الغرفة…");
    /* قبل ما المزامنة تخلص: نجيب بيانات الغرفة كاملة (كلمة السر/الحظر/المقاعد) */
    if (cloud.on && cloud.db && !UI.isGuest && !UI.roomsSynced) {
      try {
        rvPrefetchRoom(id);
        var full = (await roomPrefetch.p).val();
        roomPrefetch = null;
        if (full) { var nr = normalizeRoom(id, full); S.rooms = (S.rooms || []).filter(function (x) { return x.id !== id; }).concat([nr]); }
      } catch (e) { toast("بعد بنحمّل الغرفة، حاول مرة أخرى"); return; }
    }
    var r = getRoom(id);
    if (!r) { toast("\u0627\u0644\u063a\u0631\u0641\u0629 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d\u0629"); return; }
    if (UI.floatingRoomId === id) { UI.roomId = id; UI.floatingRoomId = null; showRoomView(); if (RBG.roomId !== id) rbgWatch(id); return; }
    rvWarmApi(); rvPrefetchRtc(id);
    if (UI.roomId || UI.floatingRoomId) await leaveRoom(true);
    var me = S.me.id;
    if ((r.bans || []).indexOf(me) >= 0) { toast("\u0623\u0646\u062a \u0645\u062d\u0638\u0648\u0631 \u0645\u0646 \u0647\u0630\u0647 \u0627\u0644\u063a\u0631\u0641\u0629"); return; }
    var kickTs = Number(r.kicks && r.kicks[me]) || 0;
    if (kickTs && Math.abs(Date.now() - kickTs) < KICK_BLOCK_MS && !isRoomModOrOwner(r, me)) { toast("تم طردك من هذه الغرفة مؤقتاً، حاول بعد قليلاً"); return; }
    UI.kickSeenRoom = "";
    if (isBlockedEitherWay(r.owner)) { toast(hasBlockedUser(r.owner) ? "أنت حاظر صاحب الغرفة، الغي الحظر الأول" : "صاحب الغرفة مسجل عنده حظر ليك"); return; }
    if (r.passcode && !isRoomModOrOwner(r, me)) {
      var p = global.prompt("\u0643\u0644\u0645\u0629 \u0633\u0631 \u0627\u0644\u063a\u0631\u0641\u0629");
      if (p !== r.passcode) { toast("\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u063a\u064a\u0631 \u0635\u062d\u064a\u062d\u0629"); return; }
    }
    UI.roomId = id; UI.roomSessionStart = now(); snapChatBase(r);
    rememberRecentRoom(id);
    showRoomView();
    rbgWatch(id);
    if (cloud.on && cloud.db) {
      var lr = roomRef(id).child("listeners/" + me);
      lr.set(true).catch(function () { toast("\u062a\u0639\u0630\u0631 \u0627\u0644\u062f\u062e\u0648\u0644 \u0644\u0644\u063a\u0631\u0641\u0629 \u2014 \u0631\u0627\u062c\u0639 \u0642\u0648\u0627\u0639\u062f Firebase"); });
      lr.onDisconnect().remove();
      attachGiftFx(id);
      attachEntryFx(id);
    }
    queueEntryFx(me); /* بنر دخولي أنا (محلي، فوري) */
    syncRoomMusicPlayer(getRoom(id));
    joinVoiceChannel(id, "publisher");
  }

  function minimizeRoom() {
    if (!UI.roomId) return;
    UI.floatingRoomId = UI.roomId; UI.roomId = null; efReset();
    ytDestroy();
    $("room-view").classList.remove("open");
    updateOverlayLock(); renderFloatingOrb(); renderCurrentPage();
  }

  async function leaveRoom(full) {
    if (!full) { minimizeRoom(); return; }
    var id = UI.roomId || UI.floatingRoomId, r = id ? getRoom(id) : null, me = S.me.id;
    UI.chatBase = null; rbgWatch(""); UI.roomId = null; UI.floatingRoomId = null; offDb("giftFx"); offDb("entryFx"); efReset(); ytDestroy();
    $("room-view").classList.remove("open");
    updateOverlayLock(); renderFloatingOrb(); renderCurrentPage(); try { RVMN.on = true; rvMicNotifSync(); } catch (e0) { /* */ }
    if (id && cloud.on && cloud.db) {
      var idx = r ? seatIndexOf(r, me) : -1;
      try {
        roomRef(id).child("listeners/" + me).remove().catch(function () { /* */ });
        roomRef(id).child("listeners/" + me).onDisconnect().cancel();
        if (idx >= 0) {
          roomRef(id).child("seats/" + idx + "/uid").set(null).catch(function () { /* */ });
          roomRef(id).child("seats/" + idx + "/uid").onDisconnect().cancel();
        }
      } catch (e) { /* ignore */ }
    }
    try { await leaveVoiceChannel(false); } catch (e) { /* ignore */ }
  }

  function roomDisplayId(r) {
    var o = r && r.owner ? resolveLiveUser(r.owner) : null;
    if (o && o.specialId) return String(o.specialId);
    var h = 0, k = String(r && r.id || "");
    for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 9000000;
    return String(1000000 + h);
  }
  function renderRoom() {
    var r = getRoom(UI.roomId);
    if (!r) { if (UI.roomId) leaveRoom(true); return; }
    $("room-title").textContent = r.name || "REAL VOICE";
    $("room-right-id").textContent = roomDisplayId(r);
    renderJoinBtn(r);
    var bgb = $("room-bg-btn"); if (bgb) bgb.classList.toggle("hidden", r.owner !== S.me.id);
    var hrb = $("room-hearts-reset"); if (hrb) hrb.classList.toggle("hidden", r.owner !== S.me.id);
    var fc = $("room-flag-chip"); if (fc) { fc.textContent = flagEmoji(roomCountryCode(r)); fc.title = "دولة الغرفة: " + countryName(roomCountryCode(r)); }
    $("room-online-count").textContent = count(r);
    var tp = $("room-topic"); if (tp) tp.textContent = r.desc || r.topic || "\u0627\u0633\u062a\u0645\u0639 \u0625\u0644\u0649 \u0627\u0644\u0623\u063a\u0627\u0646\u064a \u0648\u062a\u062d\u062f\u062b \u0645\u0639\u064b\u0627";
    var th = $("room-top-thumb");
    if (th) th.innerHTML = r.roomPhoto ? '<img src="' + esc(r.roomPhoto) + '" alt="" />' : '<span>\ud83c\udf99\ufe0f</span>';
    var seatsGrid = $("room-seats");
    if (seatsGrid) seatsGrid.setAttribute("data-n", String((r.seats || []).length)); if (seatsGrid) rvApplySeatSkin(seatsGrid, (r.seats || []).length);
    var seatsHtml = (r.seats || []).map(function (s, i) {
      var u = s.uid ? resolveLiveUser(s.uid) : null;
      var inner = u ? avatarInnerHTML(u) : (s.locked ? "\ud83d\udd12" : "\ud83c\udf99\ufe0f");
      var hasFrame = !!(u && u.activeProfileFrame && u.activeProfileFrame.imageUrl && (!Number(u.activeProfileFrame.expiresAt) || Number(u.activeProfileFrame.expiresAt) > Date.now()));
      var speaking = false;
      var hearts = Number((r.seatHearts && s.uid && r.seatHearts[s.uid]) || 0);
      var vn = u ? getEffectiveVip(u) : 0;
      return '<div class="seat' + (vn ? ' vipn vipn' + vn : '') + (u ? ' occ' : '') + (speaking ? ' speak' : '') + (s.locked ? ' locked' : '') + (i === 0 ? ' host' : '') + (hasFrame ? ' has-frame' : '') + '" data-seat="' + i + '" data-uid="' + esc(s.uid || '') + '"><div class="seat-orb' + (u ? "" : " empty") + (hasFrame ? " has-profile-frame" : "") + '">' + inner + "</div>" + ((s.uid && (s.muted || s.selfMuted || (s.uid === S.me.id && UI.micMuted))) ? '<span class="seat-mutebadge"></span>' : "") +
        '<div class="seat-name">' + (u ? (vn ? '<span class="vip-nm vipn' + vn + '">' + esc(u.name) + '</span>' : esc(u.name)) : (i + 1)) + '</div><div class="seat-heart">' + shortNum(hearts) + ' <i>\ud83d\udc97</i></div></div>';
    }).join("");
    if (seatsGrid && seatsGrid.__rvHtml !== seatsHtml) { seatsGrid.innerHTML = seatsHtml; seatsGrid.__rvHtml = seatsHtml; }
    cbDecorateSeats(r);
    updateSpeakingIndicators();
    var strip = $("room-cup-strip");
    rcPillTouch(r);
    if (strip) strip.innerHTML = "<span class='rcs-title'>🏆 كاس الغرفة</span><span class='rcs-item'>" + fmtCoins(r.giftTotal || 0) + " 🪙</span>";
    var c1 = $("chip-presence-n"); if (c1) c1.textContent = count(r);
    var cupPg = $("gift-cup-page"); if (cupPg && cupPg.classList.contains("open") && cupPg.getAttribute("data-kind") === "room") renderRoomCup();
    renderPresenceStack(r);
    var mic = $("mic-btn"); if (mic) mic.textContent = UI.micMuted ? "\ud83d\udd07" : "\ud83c\udf99\ufe0f"; if (mic) mic.classList.toggle("is-muted", !!UI.micMuted);
    var rh = $("raise-hand-btn");
    if (rh) { var amMod = isRoomModOrOwner(r, S.me.id); rh.classList.toggle("hidden", !(r.micApprovalMode && (amMod || seatIndexOf(r, S.me.id) < 0))); var rb = $("raise-badge"); if (rb) { rb.textContent = (r.handRequests || []).length; rb.classList.toggle("hidden", !amMod || !(r.handRequests || []).length); } }
    var pin = $("room-pinned-banner");
    if (pin) { pin.classList.toggle("hidden", !r.pinned); $("room-pinned-text").textContent = r.pinned || ""; }
    renderYtStage(r);
    renderRoomChat();
  }

  /* حجز المقعد: بنقرا المقاعد من السيرفر نفسه. القيمة المعلّقة (فاضية، أو أنا، أو شخص متكرر على مقعد قبله
     والشاشة بتعرض التاني هذا فاضي) ما تمنعش القعدة. لو عليه حد فعلاً بنعرضه بدل ما يفضل شكله فاضي. */
  async function claimSeat(r, i, me) {
    var raw = (await roomRef(r.id).child("seats").once("value")).val() || {};
    var cur = raw[i] && raw[i].uid != null ? raw[i].uid : null;
    var dup = !!cur && Object.keys(raw).some(function (k) { return Number(k) < i && raw[k] && raw[k].uid === cur; });
    if (cur && cur !== me && !dup) {
      if (r.seats[i]) r.seats[i].uid = cur;
      renderRoom();
      return false;
    }
    var res = await roomRef(r.id).child("seats/" + i + "/uid").transaction(function (c) { return !c || c === me || c === cur ? me : undefined; });
    return res.committed;
  }

  async function takeSeat(i) {
    var r = getRoom(UI.roomId), me = S.me.id; if (!r || !cloud.on) return;
    var s = r.seats[i], mod = isRoomModOrOwner(r, me);
    if (s.uid) return;
    if (s.locked && !mod) { toast("\u0647\u0630\u0627 \u0627\u0644\u0645\u0642\u0639\u062f \u0645\u0642\u0641\u0644"); return; }
    var oldIdx = seatIndexOf(r, me);
    if (oldIdx >= 0) { /* نقل من مايك لمايك: ننزل من القديم الأول وبعدين نطلع على الجديد */
      var oref = roomRef(r.id).child("seats/" + oldIdx), nref = roomRef(r.id).child("seats/" + i + "/uid");
      try {
        UI.pendingSeatActionAt = 0;
        oref.child("uid").onDisconnect().cancel();
        await oref.update({ uid: null, muted: false });
        if (!(await claimSeat(r, i, me))) throw new Error("taken");
        UI.pendingSeatActionAt = now();
        nref.onDisconnect().set(null);
        oref.child("selfMuted").set(null).catch(function () { /* */ });
        roomRef(r.id).child("seats/" + i + "/selfMuted").set(UI.micMuted ? true : null).catch(function () { /* */ });
      } catch (e) {
        /* فشل النقل: نرجع لمكاننا القديم */
        try { await oref.child("uid").transaction(function (c) { return c == null ? me : undefined; }); oref.child("uid").onDisconnect().set(null); } catch (e2) { /* */ }
        toast(e && e.message === "taken" ? "المقعد اتحجز" : "تعذر نقل المايك: " + String((e && (e.code || e.message)) || "").slice(0, 40));
      }
      syncMicHardwareState(); return;
    }
    if (r.micApprovalMode && !mod) {
      await roomRef(r.id).child("handRequests/" + me).set(true);
      toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0645\u0627\u064a\u0643 \u0644\u0644\u0645\u0634\u0631\u0641"); return;
    }
    if (seatIndexOf(r, me) >= 0) { toast("\u0623\u0646\u062a \u0639\u0644\u0649 \u0645\u0642\u0639\u062f \u0628\u0627\u0644\u0641\u0639\u0644"); return; }
    if (!(await ensureMicPermission(false))) return; /* إذن المايك قبل الجلوس */
    UI.pendingSeatActionAt = now();
    var ref = roomRef(r.id).child("seats/" + i + "/uid");
    var claimed = false;
    try { claimed = await claimSeat(r, i, me); }
    catch (e) { toast("تعذر الصعود على المايك: " + String((e && (e.code || e.message)) || "").slice(0, 40)); return; }
    if (!claimed) { toast("المقعد عليه حد بالفعل"); return; }
    ref.onDisconnect().set(null);
    roomRef(r.id).child("seats/" + i + "/muted").set(false).catch(function () { /* */ });
    roomRef(r.id).child("seats/" + i + "/selfMuted").set(null).catch(function () { /* */ });
    roomRef(r.id).child("listeners/" + me).remove();
    UI.micMuted = false;
    syncMicHardwareState();
  }

  async function leaveSeat() {
    var r = getRoom(UI.roomId), idx = r ? seatIndexOf(r, S.me.id) : -1; if (idx < 0) return;
    /* لازم يتصفّر: normalizeRoom كان بيرجّعني للمقعد محلياً لو آخر حركة كانت من أقل من 2.5 ثانية (هذا كان سبب إني ما أنزلش) */
    UI.pendingSeatActionAt = 0;
    UI.micMuted = false;
    var seatRef = roomRef(r.id).child("seats/" + idx);
    try { seatRef.child("uid").onDisconnect().cancel(); } catch (e) { /* */ }
    try {
      await seatRef.update({ uid: null, muted: false });
    } catch (e) {
      try { seatRef.child("uid").onDisconnect().set(null); } catch (e2) { /* */ }
      toast("تعذر النزول من المايك — حاول مرة أخرى");
      return;
    }
    seatRef.child("selfMuted").set(null).catch(function () { /* */ });
    roomRef(r.id).child("listeners/" + S.me.id).set(true);
    renderRoom();
    syncMicHardwareState();
  }

  function seatTapped(i) {
    var r = getRoom(UI.roomId); if (!r) return;
    var s = r.seats[i], me = S.me.id, mod = isRoomModOrOwner(r, me);
    if (!s.uid) {
      if (mod) {
        openSheet("<h3>\u0627\u0644\u0645\u0642\u0639\u062f " + (i + 1) + "</h3><div class='actlist'><button id='sa-take' type='button'>\ud83c\udf99\ufe0f " + (seatIndexOf(r, me) >= 0 ? "\u0627\u0646\u0642\u0644\u0646\u064a \u0647\u0646\u0627" : "\u0627\u062c\u0644\u0633 \u0647\u0646\u0627") + "</button><button id='sa-lock' type='button'>" + (s.locked ? "\ud83d\udd13 \u0641\u062a\u062d \u0627\u0644\u0645\u0642\u0639\u062f" : "\ud83d\udd12 \u0642\u0641\u0644 \u0627\u0644\u0645\u0642\u0639\u062f") + "</button></div>");
        $("sa-take").onclick = function () { closeSheet(); takeSeat(i); };
        $("sa-lock").onclick = function () { closeSheet(); roomRef(r.id).child("seats/" + i + "/locked").set(!s.locked); };
      } else takeSeat(i);
      return;
    }
    showUserSheet(s.uid, i);
  }

  function volumeSheet() {
    var r = getRoom(UI.roomId);
    var micV = isFinite(Number(UI.micVolume)) ? Number(UI.micVolume) : 100;
    var spkV = roomVol();
    var musV = Math.round((typeof UI.musicVolume === "number" ? UI.musicVolume : 0.7) * 100);
    function row(id, label, val, max) {
      return "<div style='margin:12px 0'><div style='display:flex;justify-content:space-between;font-weight:800'><span>" + label + "</span><span id='" + id + "-v'>" + val + "%</span></div>" +
        "<input type='range' id='" + id + "' min='0' max='" + max + "' step='5' value='" + val + "' style='width:100%'></div>";
    }
    openSheet("<h3>🎚️ التحكم في الصوت</h3>" +
      row("vs-mic", "🎙️ صوت المايك (صوتك)", micV, 200) +
      row("vs-spk", "🔊 صوت الغرفة (الأعضاء)", spkV, 200) +
      row("vs-mus", "🎵 صوت الموسيقى", musV, 100) +
      row("vs-win", "🏆 صوت المكسب", Math.round(winSndVol() * 100), 100) +
      "<div class='actlist'><button id='vs-winsnd' type='button'>" + (winSndOn() ? "🏆 إيقاف صوت المكسب" : "🏆 تشغيل صوت المكسب") + "</button>" +
      "<button id='vs-winbn' type='button'>" + (winBannerOn() ? "🎞️ إخفاء الشريط العلوي" : "🎞️ إظهار الشريط العلوي") + "</button>" +
      "<button id='vs-mute' type='button'>" + (UI.micMuted ? "🎙️ فك كتم المايك" : "🔇 كتم المايك") + "</button>" +
      "<button id='vs-spkmute' type='button'>" + (UI.roomSpeakerMuted ? "🔊 تشغيل السماعة" : "🔇 كتم السماعة") + "</button>" +
      "<button id='vs-reset' type='button'>↺ إعادة الضبط</button></div>" +
      "<div class='meta' style='text-align:center'>ضغطة على أيقونة المايك = كتم / فك الكتم، وضغطة مطوّلة = هذه الشاشة</div>");
    function bind(id, fn) { var el = $(id); if (!el) return; el.oninput = function () { var v = Number(this.value); $(id + "-v").textContent = v + "%"; fn(v); }; }
    bind("vs-mic", function (v) { UI.micVolume = v; applyMicVolume(); });
    bind("vs-spk", function (v) { UI.roomVolume = v; applyRoomSpeakerMuteState(); resumeAllRemoteAudioTracks(); });
    var winPv = 0;
    bind("vs-win", function (v) { rvPrefSet("winsndv", v); winSoundInit(); clearTimeout(winPv); winPv = setTimeout(function () { playWinSound(true); }, 250); });
    $("vs-winsnd").onclick = function () { rvPrefSet("winsnd", winSndOn() ? "0" : "1"); rvSyncWinPills(); closeSheet(); toast(winSndOn() ? "🏆 صوت المكسب شغال" : "🔇 صوت المكسب مقفول"); };
    $("vs-winbn").onclick = function () { rvPrefSet("winbn", winBannerOn() ? "0" : "1"); rvSyncWinPills(); closeSheet(); toast(winBannerOn() ? "🎞️ الشريط العلوي ظاهر" : "الشريط العلوي مخفي"); };
    bind("vs-mus", function (v) { UI.musicVolume = v / 100; if (musicState.roomAudio) { try { musicState.roomAudio.volume = Math.max(0, Math.min(1, v / 100)); } catch (e) { /* */ } } });
    $("vs-mute").onclick = function () { closeSheet(); if (r && seatIndexOf(r, S.me.id) >= 0) toggleMic(); else toast("اجلس على مقعد أولاً"); };
    $("vs-spkmute").onclick = function () { closeSheet(); UI.roomSpeakerMuted = !UI.roomSpeakerMuted; applyRoomSpeakerMuteState(); };
    $("vs-reset").onclick = function () { rvPrefSet("winsndv", Math.round(WIN_SOUND_VOL * 100)); UI.micVolume = 100; UI.roomVolume = 100; UI.musicVolume = 0.7; applyMicVolume(); applyRoomSpeakerMuteState(); resumeAllRemoteAudioTracks(); closeSheet(); toast("تمت إعادة ضبط الصوت"); };
  }

  function toggleMic() {
    var r = getRoom(UI.roomId);
    if (!r || seatIndexOf(r, S.me.id) < 0) { toast("\u0627\u062c\u0644\u0633 \u0639\u0644\u0649 \u0645\u0642\u0639\u062f \u0623\u0648\u0644\u0627\u064b"); return; }
    UI.micMuted = !UI.micMuted; renderRoom(); syncMicHardwareState();
    /* نبلّغ باقي الذي في الغرفة إني عملت ميوت لنفسي (يظهر على صورتي في المقعد) */
    try { roomRef(r.id).child("seats/" + seatIndexOf(r, S.me.id) + "/selfMuted").set(UI.micMuted ? true : null).catch(function () { /* */ }); } catch (e) { /* */ }
  }

  function myOwnedRoom() {
    if (!S || !S.me) return null;
    var list = (S.rooms || []).filter(function (r) { return r && r.owner === S.me.id; });
    return list.length ? list[0] : null;
  }
  function updateMyRoomCard() {
    var card = $("home-my-room"); if (!card || !S || !S.me) return;
    var mine = myOwnedRoom();
    var canShow = !!(mine || UI.roomsSynced);
    card.classList.toggle("hidden", !canShow);
    if (!canShow) return;
    var ico = $("hmr-ico"), tt = $("hmr-title"), sb = $("hmr-sub"), bt = $("home-create-btn");
    if (mine) {
      if (ico) ico.innerHTML = mine.roomPhoto ? '<img src="' + esc(mine.roomPhoto) + '" alt="" />' : "\ud83c\udfe0";
      if (tt) tt.textContent = "\ud83c\udfe0 \u063a\u0631\u0641\u062a\u064a: " + (mine.name || "");
      if (sb) sb.textContent = "ID:" + roomDisplayId(mine) + " \u2022 \ud83c\udfa7 " + count(mine);
      if (bt) bt.textContent = "\u062f\u062e\u0648\u0644";
    } else {
      if (ico) ico.textContent = "\ud83c\udf99\ufe0f";
      if (tt) tt.textContent = "\u0623\u0646\u0634\u0626 \u063a\u0631\u0641\u062a\u0643 \u0627\u0644\u062e\u0627\u0635\u0629";
      if (sb) sb.textContent = "\u0627\u0643\u062a\u0628 \u0627\u0633\u0645 \u0627\u0644\u063a\u0631\u0641\u0629 \u0648\u062d\u0637 \u0635\u0648\u0631\u062a\u0647\u0627 \u0648\u0627\u0628\u062f\u0623";
      if (bt) bt.textContent = "+ \u0625\u0646\u0634\u0627\u0621 \u063a\u0631\u0641\u0629";
    }
    var fab = $("fab-create"); if (fab) fab.textContent = mine ? "\ud83c\udfe0 \u063a\u0631\u0641\u062a\u064a" : "+ \u0625\u0646\u0634\u0627\u0621 \u063a\u0631\u0641\u0629";
  }

  function ensureRcStyle() {
    if ($("rc-style")) return;
    var st = document.createElement("style"); st.id = "rc-style";
    st.textContent =
      "#rc-page{position:fixed;inset:0;z-index:640;background:#0a0a0c;color:#fff;display:flex;flex-direction:column;align-items:center;direction:rtl;font-family:inherit;padding:calc(env(safe-area-inset-top,0px) + 14px) 22px calc(env(safe-area-inset-bottom,0px) + 18px);overflow:auto}" +
      "#rc-page .rc-x{align-self:flex-start;width:44px;height:44px;border:0;background:none;color:#fff;font-size:30px;line-height:1;cursor:pointer}" +
      "#rc-page .rc-photo{margin-top:clamp(20px,8vh,70px);width:min(46vw,190px);aspect-ratio:1;border-radius:28px;background:#1c1c20;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;color:#7d7d86}" +
      "#rc-page .rc-photo img{width:100%;height:100%;object-fit:cover;display:block}" +
      "#rc-page .rc-photo svg{width:42%;height:42%}" +
      "#rc-page .rc-lbl{align-self:stretch;margin-top:34px;font-size:20px;font-weight:800}" +
      "#rc-page .rc-in{align-self:stretch;margin-top:14px;background:transparent;border:0;border-bottom:1px solid #2c2c33;color:#fff;font-size:17px;padding:12px 0;outline:none;font-family:inherit}" +
      "#rc-page .rc-in::placeholder{color:#8b8b95}" +
      "#rc-page .rc-cnt{align-self:stretch;text-align:left;direction:ltr;color:#6f6f78;font-size:15px;margin-top:8px}" +
      "#rc-page .rc-go{margin-top:46px;width:min(100%,330px);padding:17px;border:0;border-radius:999px;background:linear-gradient(90deg,#6d28d9,#a855f7);color:#fff;font-size:19px;font-weight:800;cursor:pointer;font-family:inherit}" +
      "#rc-page .rc-go:disabled{background:linear-gradient(90deg,#2e1065,#4c1d95);color:#cfc3ea;opacity:.75}" +
      "#rc-page .rc-hint{margin-top:14px;font-size:12px;color:#8b8b95;text-align:center}";
    document.head.appendChild(st);
  }
  function closeRoomCreatePage() { var p = $("rc-page"); if (p && p.parentNode) p.parentNode.removeChild(p); }
  function createRoomSheet() {
    var mine = myOwnedRoom();
    if (mine) { toast("لديك غرفة بالفعل — دخلناك عليها"); openRoom(mine.id); return; }
    if (UI.isGuest || !cloud.on) { toast("سجّل الدخول لإنشاء غرفة"); return; }
    if (S.appSettings && S.appSettings.allowCreateRoom === false) { toast("إنشاء الغرف متوقف حالياً"); return; }
    ensureRcStyle(); closeRoomCreatePage();
    var CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.3" r="3.6"/><circle cx="17.6" cy="10.4" r=".6" fill="currentColor"/></svg>';
    var pg = document.createElement("div"); pg.id = "rc-page";
    pg.innerHTML = '<button type="button" class="rc-x" aria-label="إغلاق">✕</button>' +
      '<label class="rc-photo" for="rc-photo-input" id="rc-prev">' + CAM + '</label><input id="rc-photo-input" type="file" accept="image/*" class="hidden" />' +
      '<div class="rc-lbl">اسم الغرفة</div>' +
      '<input id="rc-name" class="rc-in" maxlength="16" autocomplete="off" placeholder="لا يمكن أكثر من 16 حرف" />' +
      '<div class="rc-cnt" id="rc-cnt">0/16</div>' +
      '<button type="button" class="rc-go" id="rc-go" disabled>إنشاء غرفة</button>' +
      '<div class="rc-hint">لكل عضو غرفة واحدة فقط، وليس هتقدر تحذفها بعد هكذا</div>';
    document.body.appendChild(pg);
    var photoData = "";
    function refresh() {
      var n = clean($("rc-name").value || "").trim();
      $("rc-cnt").textContent = ($("rc-name").value || "").length + "/16";
      $("rc-go").disabled = !(n && photoData);
    }
    pg.querySelector(".rc-x").onclick = closeRoomCreatePage;
    $("rc-name").oninput = refresh;
    $("rc-photo-input").onchange = function () {
      var f = this.files && this.files[0]; this.value = ""; if (!f) return;
      cropPhotoFile(f, 480, 0.75).then(function (d) {
        photoData = d; $("rc-prev").innerHTML = '<img src="' + d + '" alt="" />'; refresh();
      }).catch(function (e) { if (e && e.message) toast(e.message); });
    };
    $("rc-go").onclick = async function () {
      var name = clean($("rc-name").value || "").trim();
      if (!name) { toast("اكتب اسم الغرفة"); return; }
      if (!photoData) { toast("اختار صورة للغرفة"); return; }
      if (myOwnedRoom()) { toast("لديك غرفة بالفعل"); return; }
      var btn = this; btn.disabled = true;
      var n = 10, id = "room_" + S.me.id;
      var payload = { name: name, desc: "", cat: "chat", owner: S.me.id, seatCount: n, seats: makeSeats(n), micApprovalMode: false, priv: false, passcode: "", locked: false, adminOrder: 1000, created: Date.now(), color: Math.floor(Math.random() * COVERS.length), icon: Math.floor(Math.random() * COVER_ICONS.length), roomPhoto: photoData };
      try {
        var res = await roomRef(id).transaction(function (cur) { return cur === null ? payload : undefined; });
        if (!res || !res.committed) { toast("لديك غرفة بالفعل"); btn.disabled = false; return; }
        try { cloud.db.ref("userRoomIndex/" + S.me.id).set(id).catch(function () { /* */ }); } catch (e2) { /* */ }
        S.rooms = dedupeRoomsList([normalizeRoom(id, Object.assign({}, payload, { created: now() }))].concat(S.rooms || []));
        updateMyRoomCard(); closeRoomCreatePage(); openRoom(id);
      } catch (e) { toast("تعذر إنشاء الغرفة — راجع قواعد Firebase"); btn.disabled = false; }
    };
    setTimeout(function () { try { $("rc-name").focus(); } catch (e) { /* */ } }, 250);
  }

  function roomMenuSheet() {
    var r = getRoom(UI.roomId); if (!r) return;
    var mod = isRoomModOrOwner(r, S.me.id), owner = r.owner === S.me.id;
    openSheet("<h3>\u062e\u064a\u0627\u0631\u0627\u062a \u0627\u0644\u063a\u0631\u0641\u0629</h3><div class='actlist'>" +
      "<button id='rm-spk' type='button'>" + (UI.roomSpeakerMuted ? "\ud83d\udd0a \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0633\u0645\u0627\u0639\u0629" : "\ud83d\udd07 \u0643\u062a\u0645 \u0627\u0644\u0633\u0645\u0627\u0639\u0629") + "</button>" +
      (mod ? "<button id='rm-appr' type='button'>\u270b \u0637\u0644\u0628 \u0627\u0644\u0645\u0627\u064a\u0643: " + (r.micApprovalMode ? "\u0645\u0641\u0639\u0651\u0644" : "\u0645\u062a\u0648\u0642\u0641") + "</button>" : "") +
      (owner ? "<button id='rm-clear' type='button'>\ud83e\uddf9 \u0645\u0633\u062d \u0627\u0644\u062f\u0631\u062f\u0634\u0629 \u0644\u0644\u062c\u0645\u064a\u0639</button>" : "") +
      (owner ? "<button id='rm-name' type='button'>\u270f\ufe0f \u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0627\u0633\u0645</button>" : "") + "</div>");
    $("rm-spk").onclick = function () { closeSheet(); UI.roomSpeakerMuted = !UI.roomSpeakerMuted; applyRoomSpeakerMuteState(); };
    if ($("rm-appr")) $("rm-appr").onclick = function () { closeSheet(); roomRef(r.id).child("micApprovalMode").set(!r.micApprovalMode); };
    if ($("rm-clear")) $("rm-clear").onclick = function () {
      closeSheet();
      if (!global.confirm("\u0645\u0633\u062d \u0643\u0644 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u0646 \u0627\u0644\u063a\u0631\u0641\u0629 \u0646\u0647\u0627\u0626\u064a\u0627\u064b\u061f \u0645\u062d\u062f\u0634 \u0647\u064a\u0634\u0648\u0641\u0647\u0627 \u062a\u0627\u0646\u064a.")) return;
      var p = (cloud.on && cloud.db && !UI.isGuest) ? roomRef(r.id).child("msgs").remove() : Promise.resolve();
      Promise.resolve(p).then(function () { r.msgs = []; renderRoomChat(); toast("\ud83e\uddf9 \u062a\u0645 \u0645\u0633\u062d \u0627\u0644\u062f\u0631\u062f\u0634\u0629"); saveLocal(); })
        .catch(function () { toast("\u062a\u0639\u0630\u0631 \u0645\u0633\u062d \u0627\u0644\u062f\u0631\u062f\u0634\u0629"); });
    };
    if ($("rm-name")) $("rm-name").onclick = function () { closeSheet(); var n = clean(global.prompt("\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u062c\u062f\u064a\u062f", r.name) || "").trim(); if (n) roomRef(r.id).child("name").set(n); };
  }

  function renderPresenceStack(r) {
    var box = $("pa-stack"); if (!box || !r) return;
    var ids = getRoomParticipantIds(r), total = ids.length;
    var show = ids.slice(-3).reverse();
    var paHtml = show.map(function (id) {
      var u = resolveLiveUser(id), n = esc((u.name || "?").charAt(0));
      return u.photo ? '<i class="pa-av" style="background-image:url(' + "'" + esc(u.photo) + "'" + ')"></i>' : '<i class="pa-av pa-ini">' + n + '</i>';
    }).join("") + (total > 3 ? '<i class="pa-av pa-more">+' + (total - 3) + '</i>' : "");
    if (box.__rvHtml !== paHtml || !box.firstChild) { box.innerHTML = paHtml; box.__rvHtml = paHtml; }
  }
  function presenceSheet() {
    var r = getRoom(UI.roomId); if (!r) return;
    var ids = getRoomParticipantIds(r);
    function role(id) { if (r.owner === id) return 0; if ((r.mods || []).indexOf(id) >= 0) return 1; if (seatIndexOf(r, id) >= 0) return 2; return 3; }
    var labels = ["👑 صاحب الغرفة", "🛡️ المشرفون", "🎙️ على المايك", "🎧 المستمعون"];
    function row(id) {
      var u = resolveLiveUser(id), rl = role(id);
      return '<div class="pr-row" data-user="' + esc(id) + '" data-n="' + esc(String(u.name || "").toLowerCase()) + '">' + avatarHTML(u, "") +
        '<div class="pr-info"><b>' + esc(u.name) + '</b><small>ID: ' + esc(u.specialId || "—") + '</small></div>' +
        (rl === 2 ? '<span class="pr-mic">🎙️</span>' : "") + (id === S.me.id ? '<span class="pr-me">أنت</span>' : "") + '</div>';
    }
    var h = '<div class="pr-head"><h3>🎧 المتواجدون <span class="pr-count">' + ids.length + '</span></h3><input id="pr-search" type="search" placeholder="ابحث بالاسم..."></div><div class="pr-body" id="pr-body">';
    for (var k = 0; k < 4; k++) {
      var g = ids.filter(function (id) { return role(id) === k; });
      if (g.length) h += '<div class="pr-sec">' + labels[k] + ' (' + g.length + ')</div>' + g.map(row).join("");
    }
    openSheet(h + "</div>");
    var rows = $("sheet").querySelectorAll("[data-user]");
    for (var i = 0; i < rows.length; i++) rows[i].onclick = function () { showUserSheet(this.getAttribute("data-user")); };
    var q = $("pr-search");
    if (q) q.oninput = function () { var v = q.value.trim().toLowerCase(); for (var j = 0; j < rows.length; j++) rows[j].style.display = (!v || rows[j].getAttribute("data-n").indexOf(v) >= 0) ? "" : "none"; };
  }

  function giftGuideSheet() {
    var gifts = getActiveGifts().filter(function (g) { return g && g.id; });
    function ico(g) { return gImg(g.image) ? "<img src='" + esc(gImg(g.image)) + "' alt='' style='width:28px;height:28px;object-fit:contain;vertical-align:middle'>" : "<span style='font-size:22px;vertical-align:middle'>" + esc(g.e || "🎁") + "</span>"; }
    var normal = gifts.filter(function (g) { return !isLuckyGift(g); }), lucky = gifts.filter(isLuckyGift);
    var h = "<h3>📖 دليل الهدايا</h3>";
    if (!gifts.length) { openSheet(h + "<div class='empty'>لا توجد هدايا حالياً</div>"); return; }
    if (normal.length) {
      h += "<div class='gd-title'>🎁 الهدايا العادية</div><div class='gd-wrap'><table class='gd-table'><thead><tr><th>الهدية</th><th>السعر</th><th>يصل للمستلم</th></tr></thead><tbody>" +
        normal.map(function (g) {
          var rp = g.recvPct != null ? g.recvPct : 100, got = Math.floor((Number(g.p) || 0) * rp / 100);
          return "<tr><td>" + ico(g) + " <b>" + esc(g.n) + "</b></td><td>" + fmtCoins(g.p) + " 🪙</td><td>" + fmtCoins(got) + " 🪙" + (rp !== 100 ? " <small>(" + rp + "%)</small>" : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    if (lucky.length) {
      h += "<div class='gd-title'>🍀 هدايا الحظ</div><div class='gd-wrap'><table class='gd-table'><thead><tr><th>الهدية</th><th>السعر</th><th>الاحتمالات (يرجع لحسابك)</th></tr></thead><tbody>" +
        lucky.map(function (g) {
          var odds = (g.luck && g.luck.odds || []).filter(function (o) { return Number(o.pct) > 0; });
          var txt = odds.map(function (o) { return "<span class='gd-odd'>" + Number(o.mult) + "× <i>" + Number(o.pct) + "%</i></span>"; }).join("");
          return "<tr><td>" + ico(g) + " <b>" + esc(g.n) + "</b></td><td>" + fmtCoins(g.p) + " 🪙</td><td>" + (txt || "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    openSheet(h);
  }


  /* ===== Gift FX: الهدية تظهر لكل الذي في الغرفة (واحدة لكل مستلم) ===== */
  var giftFxNext = 0;
  /* الهدية العادية: بتملى الروم كله وشفافة بنسبة بسيطة. غيّر القيم هذه لو تريد تظبطها */
  var GIFT_FULL_OPACITY = 0.85;   /* 1 = معتمة تماماً — كل ما قلّ الرقم زادت الشفافية */
  var GIFT_FULL_FIT = "cover";  /* cover = الهدية تملى فريم الغرفة كله من غير شرايط فاضية (قص بسيط من الجنب) — contain = كاملة بدون قص مع شرايط */
  function ensureGiftFxStyle() {
    if ($("rv-gfx-style")) return;
    var st = document.createElement("style"); st.id = "rv-gfx-style";
    st.textContent =
      ".rv-gfx-layer{position:fixed;inset:0;z-index:5000;pointer-events:none;overflow:hidden}" +
      ".rv-gfx{position:absolute;will-change:transform,opacity}" +
      ".rv-gfx .glow{position:absolute;inset:-35%;border-radius:50%;background:radial-gradient(circle,rgba(255,214,102,.6) 0%,rgba(219,39,119,.28) 42%,rgba(124,58,237,0) 70%);filter:blur(6px)}" +
      ".rv-gfx .gi{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55))}" +
      ".rv-gfx .gi img{width:100%;height:100%;object-fit:contain}" +
      ".rv-gfx .sp{position:absolute;left:50%;top:50%;color:#ffe08a;text-shadow:0 0 8px rgba(255,200,60,.95);opacity:0}" +
      ".rv-gfx .gt{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:12px;display:flex;align-items:center;gap:6px;white-space:nowrap;max-width:88vw;padding:5px 14px;border-radius:99px;font-size:12.5px;font-weight:900;color:#fff;background:linear-gradient(90deg,rgba(124,58,237,.94),rgba(219,39,119,.94));border:1px solid rgba(255,255,255,.35);box-shadow:0 6px 18px rgba(0,0,0,.45)}" +
      ".rv-gfx .gt small{font-weight:800;color:#ffe08a}" +
      ".rv-gfx-ring{position:absolute;border-radius:50%;border:3px solid #fbbf24;box-shadow:0 0 14px rgba(251,191,36,.85)}" +
      ".rv-gfx-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(255,214,102,.35),rgba(0,0,0,.55) 72%)}" +
      ".gfull{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden}" +
      ".gf-bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(30,16,70,.06),rgba(0,0,0,.30) 90%)}" +
      ".gf-rays{position:absolute;left:50%;top:45%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,rgba(255,214,102,.24) 0 9deg,transparent 9deg 22deg);-webkit-mask-image:radial-gradient(circle,#000 0%,transparent 52%);mask-image:radial-gradient(circle,#000 0%,transparent 52%)}" +
      ".gf-glow{position:absolute;left:50%;top:45%;width:90vmin;height:90vmin;margin:-45vmin 0 0 -45vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,214,102,.5),rgba(219,39,119,.22) 45%,transparent 70%);filter:blur(8px)}" +
      ".gf-main{position:relative;margin-top:-8vh;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 22px 30px rgba(0,0,0,.6))}" +
      ".gf-main img{width:100%;height:100%;object-fit:contain}" +
      ".gf-main.bleed{position:absolute;left:0;top:0;width:100%;height:100%;margin:0;filter:none}.gf-main.bleed img{object-fit:" + GIFT_FULL_FIT + ";border-radius:0}" +
      ".gf-main img,.gf-main span{opacity:" + GIFT_FULL_OPACITY + "}" +
      ".gf-banner{position:absolute;left:50%;bottom:15%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;white-space:nowrap;max-width:94vw;padding:9px 18px;border-radius:99px;font-size:14px;color:#fff;background:linear-gradient(90deg,rgba(124,58,237,.95),rgba(219,39,119,.95));border:1px solid rgba(255,255,255,.35);box-shadow:0 8px 24px rgba(0,0,0,.5)}" +
      ".gf-banner em{font-style:normal;color:#ffe08a;font-weight:900}.gf-banner small{font-weight:900;color:#ffe08a;display:inline-flex;align-items:center;gap:4px}" +
      ".gf-sp{position:absolute;color:#ffe08a;text-shadow:0 0 10px rgba(255,200,60,.95);opacity:0}" +
      ".cn{display:inline-block;width:1em;height:1em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#f5b301 55%,#b45309);box-shadow:inset 0 0 0 .12em #fbbf24,0 0 0 1px rgba(0,0,0,.35);vertical-align:-.12em}" +
      ".gf-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}" +
      ".gf-chip{border:1px solid var(--line);background:var(--card-2);color:var(--ink);border-radius:99px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer}" +
      ".gf-chip.on{background:linear-gradient(135deg,var(--brand),var(--brand-2));border-color:transparent;color:#fff}";
    document.head.appendChild(st);
  }
  var giftFxSlot = 0;
  var rvAudioCtx = null;
  function giftSynth(p) {
    try {
      var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return;
      if (!rvAudioCtx) rvAudioCtx = new AC();
      var c = rvAudioCtx; if (c.state === "suspended" && c.resume) c.resume();
      var base = p >= 2000 ? 392 : (p >= 500 ? 440 : 523.25);
      var notes = p >= 2000 ? [1, 1.25, 1.5, 2, 2.5, 3] : (p >= 500 ? [1, 1.25, 1.5, 2, 2.5] : [1, 1.25, 1.5, 2]);
      var t0 = c.currentTime + 0.02;
      notes.forEach(function (m, i) {
        var o = c.createOscillator(), g = c.createGain(), t = t0 + i * 0.11;
        o.type = "triangle"; o.frequency.value = base * m;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.75);
      });
      var o2 = c.createOscillator(), g2 = c.createGain();
      o2.type = "sine"; o2.frequency.setValueAtTime(base / 2, t0); g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.exponentialRampToValueAtTime(0.4, t0 + 0.05); g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
      o2.connect(g2); g2.connect(c.destination); o2.start(t0); o2.stop(t0 + 1.25);
    } catch (e) { /* */ }
  }
  function playGiftSound(ev) {
    if (UI && UI.roomSpeakerMuted) return;
    var url = ev && ev.snd;
    if (url && /^https:\/\//.test(String(url))) {
      try {
        var au = new Audio(url); au.volume = 1; var pr = au.play();
        if (pr && pr.catch) pr.catch(function () { giftSynth(Number(ev.p) || 0); });
        return;
      } catch (e) { /* */ }
    }
    giftSynth(Number(ev && ev.p) || 0);
  }
  /* تنسيق المؤثرات: مؤثر كبير واحد في المرة (هدية كاملة أو دخولية)، ومؤثرات الحظ تستنى */
  var gfUntil = 0, luckyUntil = 0;
  /* أثناء هدايا الحظ: نقفل أي مؤثر كبير شغال ونمنع الجديد لمدة 10 ثواني */
  function startLuckyMode() {
    /* هدايا الحظ مبقتش تغلق أو تمسح مؤثرات الهدايا العادية */
  }
  function bigFxBusy() { return efActive === 1 || Date.now() < gfUntil; }
  function clearLuckyFx() {
    Array.prototype.forEach.call(document.querySelectorAll("#rv-lfx-rows,.rv-lfx-i,#rv-lm"), function (n) { n.parentNode.removeChild(n); });
  }
  /* 🎬 هدية فيديو (mp4) بملء الشاشة — بتظهر لكل الذي في الغرفة وبصوت الفيديو نفسه */
  function playGiftVideoFull(ev) {
    var MAX_MS = 15000;
    gfUntil = Date.now() + MAX_MS;
    clearLuckyFx();
    ensureGiftFxStyle();
    var layer = $("rv-gfx-layer");
    if (!layer) { layer = document.createElement("div"); layer.id = "rv-gfx-layer"; layer.className = "rv-gfx-layer"; document.body.appendChild(layer); }
    var fit = ev.fs === 0 ? "contain" : GIFT_FULL_FIT;
    var wrap = document.createElement("div"); wrap.className = "gfull";
    wrap.innerHTML = '<div class="gf-bg"></div><div class="gf-main bleed gf-vid"><video playsinline webkit-playsinline preload="auto" disablepictureinpicture controlslist="nodownload nofullscreen noremoteplayback" poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" style="width:100%;height:100%;object-fit:' + fit + ';opacity:1;background:transparent"></video></div>';
    wrap.style.opacity = "0"; wrap.style.visibility = "hidden"; /* مخفية لحد ما الفيديو يشتغل فعلاً — لا يوجد زرار play ولا شاشة رمادي */
    layer.appendChild(wrap);
    var v = wrap.querySelector("video"), done = false, aud = null, shown = false, muted = !!(UI && UI.roomSpeakerMuted);
    function end() {
      if (done) return; done = true; gfUntil = 0;
      try { v.pause(); } catch (e) { /* */ }
      try { if (aud) aud.pause(); } catch (e) { /* */ }
      try { v.removeAttribute("src"); v.load(); } catch (e) { /* */ }
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }
    function fadeOut() {
      if (done) return;
      if (wrap.animate) { var a = wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" }); a.onfinish = end; setTimeout(end, 500); } else end();
    }
    v.onended = fadeOut;
    v.onerror = function () { end(); };
    function reveal() {
      if (shown || done) return; shown = true;
      wrap.style.visibility = "visible"; wrap.style.opacity = "1";
      if (wrap.animate) wrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: "both" });
      setTimeout(fadeOut, MAX_MS);
    }
    v.addEventListener("playing", function () { if (v.currentTime > 0 || v.readyState >= 3) reveal(); });
    v.addEventListener("timeupdate", function () { if (v.currentTime > 0.05) reveal(); });
    setTimeout(function () { if (!shown) end(); }, 20000); /* لو الفيديو ماشتغلش في 8 ثواني نلغيه بدل ما يفضل ظاهر ناقص */
    v.addEventListener("loadedmetadata", function () {
      var d = Number(v.duration);
      if (d > 0 && isFinite(d)) { var ms = Math.min(MAX_MS, Math.ceil(d * 1000) + 400); gfUntil = Date.now() + ms; }
    });
    /* الصوت: (1) صوت مخصص للهدية لو متحدد (2) صوت الفيديو نفسه (3) لو المتصفح منع الصوت: نشغّل الفيديو صامت + نفس الصوت كـ mp3 منفصل */
    var customSnd = ev.snd && /^https:\/\//.test(String(ev.snd));
    v.muted = muted || !!customSnd;
    if (customSnd && !muted) playGiftSound(ev);
    v.src = String(ev.img);
    var pr;
    try { pr = v.play(); } catch (e) { pr = null; }
    if (pr && pr.catch) pr.catch(function () {
      /* منع تشغيل تلقائي بصوت: كمّل صامت وشغّل الصوت منفصل */
      v.muted = true;
      var p2; try { p2 = v.play(); } catch (e) { p2 = null; }
      if (p2 && p2.catch) p2.catch(function () { end(); });
      if (!muted && !customSnd) {
        var au = gVidAudioUrl(ev.img);
        if (au) { try { aud = new Audio(au); aud.volume = 1; var ap = aud.play(); if (ap && ap.catch) ap.catch(function () { giftSynth(Number(ev.p) || 0); }); } catch (e) { giftSynth(Number(ev.p) || 0); } }
        else giftSynth(Number(ev.p) || 0);
      }
    });
    if (ev.to === (S && S.me && S.me.id) && global.navigator && navigator.vibrate) { try { navigator.vibrate(25); } catch (e) { /* */ } }
  }
  function playComboGiftRain(ev) {
    var layer = $("rv-gfx-layer");
    if (!layer) { layer = document.createElement("div"); layer.id = "rv-gfx-layer"; layer.className = "rv-gfx-layer"; document.body.appendChild(layer); }
    var W = Math.max(320, global.innerWidth || 360), H = Math.max(500, global.innerHeight || 700);
    var count = Math.max(4, Math.min(16, Math.round(Number(ev.c) || 1)));
    var src = gSmall(ev.img), emoji = ev.e || "🎁";
    for (var i = 0; i < count; i++) {
      let node = document.createElement("div");
      node.className = "rv-combo-rain";
      node.style.cssText = "position:fixed;left:" + (4 + Math.random() * 88) + "vw;top:-90px;width:" + (42 + Math.random() * 24) + "px;height:" + (42 + Math.random() * 24) + "px;z-index:100002;pointer-events:none;display:flex;align-items:center;justify-content:center;will-change:transform,opacity;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45))";
      if (src) {
        var im = document.createElement("img"); im.src = src; im.alt = ""; im.decoding = "async";
        im.style.cssText = "width:100%;height:100%;object-fit:contain"; node.appendChild(im);
      } else { node.textContent = emoji; node.style.fontSize = "48px"; }
      layer.appendChild(node);
      var delay = (i % 6) * 75 + Math.floor(i / 6) * 110;
      var drift = (Math.random() - .5) * Math.min(90, W * .18);
      if (node.animate) {
        var a = node.animate([
          { transform: "translate3d(0,0,0) rotate(-18deg) scale(.7)", opacity: 0 },
          { transform: "translate3d(" + (drift * .35) + "px," + (H * .25) + "px,0) rotate(12deg) scale(1)", opacity: 1, offset: .25 },
          { transform: "translate3d(" + drift + "px," + (H + 150) + "px,0) rotate(65deg) scale(.85)", opacity: .0 }
        ], { duration: 1750 + Math.random() * 350, delay: delay, easing: "cubic-bezier(.2,.65,.35,1)", fill: "both" });
        a.onfinish = function () { if (node.parentNode) node.parentNode.removeChild(node); };
      } else setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 2300 + delay);
    }
}
function playGiftFull(ev) {
    if (!UI.roomId) return;
    if (/^\s*(ال)?[اأ]سد\s*$/.test(String(ev.n || ""))) return; /* مؤثر الأسد ملغي */
    if (Number(ev.c) > 1 && !(ev.img && efIsVid(ev.img))) { playComboGiftRain(ev); return; } /* هدية الفيديو تتعرض فيديو حتى لو العدد أكتر من 1 */
    if (bigFxBusy()) { if (!ev.tries || ev.tries < 20) { ev.tries = (ev.tries || 0) + 1; setTimeout(function () { playGiftFull(ev); }, 500); } return; }
    if (ev.img && efIsVid(ev.img)) { playGiftVideoFull(ev); return; }
    gfUntil = Date.now() + ((Number(ev.p) || 0) >= 2000 ? 5300 : 3700);
    clearLuckyFx();
    playGiftSound(ev);
    ensureGiftFxStyle();
    var layer = $("rv-gfx-layer");
    if (!layer) { layer = document.createElement("div"); layer.id = "rv-gfx-layer"; layer.className = "rv-gfx-layer"; document.body.appendChild(layer); }
    var W = global.innerWidth, H = global.innerHeight, p = Number(ev.p) || 0, mine = ev.to === (S && S.me && S.me.id);
    var size = Math.round(Math.min(W * 0.8, H * 0.5)), dur = p >= 2000 ? 5200 : 3600;
    var icon = ev.img ? '<img src="' + esc(ev.img) + '" alt="" />' : '<span style="font-size:' + Math.round(size * 0.68) + 'px;line-height:1">' + esc(ev.e || "🎁") + '</span>';
    var fullBleed = !!(ev.img && ev.fs !== 0);
    var wrap = document.createElement("div"); wrap.className = "gfull";
    wrap.innerHTML = '<div class="gf-bg"></div>' + (fullBleed ? "" : '<div class="gf-rays"></div><div class="gf-glow"></div>') +
      '<div class="gf-main' + (fullBleed ? " bleed" : "") + '" style="' + (fullBleed ? "" : "width:" + size + "px;height:" + size + "px") + '">' + icon + '</div>' +
      '';
    layer.appendChild(wrap);
    var done = false;
    function end() { if (done) return; done = true; if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
    if (!wrap.animate) { setTimeout(end, 2600); return; }
    var fa = wrap.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], { duration: dur, fill: "both" });
    fa.onfinish = end; setTimeout(end, dur + 800);
    var main = wrap.querySelector(".gf-main");
    if (fullBleed) main.animate([
      { transform: "scale(1.14)", opacity: 0, easing: "ease-out" },
      { transform: "scale(1)", opacity: 1, offset: 0.14 },
      { transform: "scale(1.04)", opacity: 1, offset: 0.86, easing: "ease-in-out" },
      { transform: "scale(1.1)", opacity: 0 }
    ], { duration: dur, fill: "both" });
    else main.animate([
      { transform: "scale(.15) rotate(-10deg)", opacity: 0, easing: "cubic-bezier(.2,1.5,.4,1)" },
      { transform: "scale(1.12) rotate(3deg)", opacity: 1, offset: 0.16 },
      { transform: "scale(1) rotate(0)", opacity: 1, offset: 0.26 },
      { transform: "scale(1.05) translateY(-8px)", opacity: 1, offset: 0.78, easing: "ease-in-out" },
      { transform: "scale(1.2) translateY(-20px)", opacity: 0 }
    ], { duration: dur, fill: "both" });
    var rays = wrap.querySelector(".gf-rays");
    if (rays && rays.animate) rays.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(90deg)" }], { duration: dur, fill: "both" });
    var chars = ["✦", "✧", "★", "•"], n = p >= 2000 ? 30 : 20, cy = H * 0.45;
    for (var i = 0; i < n; i++) {
      var sp = document.createElement("span"); sp.className = "gf-sp"; sp.textContent = chars[i % 4];
      sp.style.cssText = "left:" + (W / 2) + "px;top:" + cy + "px;font-size:" + (12 + Math.random() * 16) + "px";
      wrap.appendChild(sp);
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.6, rad = size * (0.38 + Math.random() * 0.4);
      sp.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 },
        { transform: "translate(calc(-50% + " + Math.cos(ang) * rad * 0.6 + "px),calc(-50% + " + Math.sin(ang) * rad * 0.6 + "px)) scale(1.1)", opacity: 1, offset: 0.35 },
        { transform: "translate(calc(-50% + " + Math.cos(ang) * rad + "px),calc(-50% + " + Math.sin(ang) * rad + "px)) scale(.3)", opacity: 0 }],
        { duration: 1200 + Math.random() * 700, delay: 300 + Math.random() * 1100, easing: "ease-out", fill: "both" });
    }
    if (mine && global.navigator && navigator.vibrate) { try { navigator.vibrate(p >= 500 ? [30, 40, 30] : 25); } catch (e) { /* */ } }
  }
  function isLuckyFxEvent(ev) {
    if (!ev) return false;
    if (ev.lk === 1 || ev.lk === true || ev.lucky === true || ev.type === "lucky") return true;
    var cfg = LUCKY && LUCKY.gifts && ev.gid != null ? LUCKY.gifts[ev.gid] : null;
    return !!(LUCKY.enabled && cfg && cfg.enabled === true);
  }
  /* 🎁 كارت الهدية العادية: رسالة محفوظة في دردشة الغرفة الذي اترمت فيها بس (لكل الموجودين فيها) */
  function pushSentGiftMsg(r, g, targets, qty) {
    var img = String(g.image || "");
    pushRoomMsg(r, {
      uid: S.me.id, from: S.me.id, type: "gift", lw: 1, sent: 1, rid: r.id,
      fromName: S.me.name || "", to: targets[0],
      toName: targets.map(function (t) { return resolveLiveUser(t).name || "مستخدم"; }).join("، "),
      gid: g.id, n: g.n || "هدية", e: g.e || "🎁", c: qty,
      img: /^data:/.test(img) ? "" : img /* الصور المدمجة الكبيرة بنجيبها من قائمة الهدايا بالـ gid */
    });
  }
  function ensureSentCardStyle() {
    if ($("rv-g3d-style")) return;
    var st = document.createElement("style"), p = "#room-view #room-chat .rv-g3d"; st.id = "rv-g3d-style";
    st.textContent =
      p + "{position:relative;flex:0 0 auto;align-self:flex-start;box-sizing:border-box;width:fit-content;min-width:180px;max-width:72%;direction:rtl;display:flex;align-items:center;gap:7px;margin:3px 4px 7px;padding:4px 6px;border-radius:30px;color:#fff;border:1.5px solid #ffd76a;background:linear-gradient(160deg,#8b3dff 0%,#4a149e 48%,#2a0660 100%);box-shadow:0 3px 0 #8a5a0a,0 6px 9px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -4px 7px rgba(0,0,0,.4)}" +
      p + "::before{content:'';position:absolute;left:14px;right:14px;top:3px;height:38%;border-radius:18px 18px 50% 50%;background:linear-gradient(rgba(255,255,255,.28),rgba(255,255,255,0));pointer-events:none}" +
      p + " .o{position:relative;flex:0 0 auto;border-radius:50%;padding:2px;background:conic-gradient(#fff6c2,#d89b1d,#fff1a8,#a86a0c,#fff6c2);box-shadow:0 2px 0 #6d4507,0 4px 5px rgba(0,0,0,.5)}" +
      p + " .o>i{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,#7a3fe0,#1b0638);font-style:normal;font-weight:900}" +
      p + " .o img{width:100%;height:100%;object-fit:cover;display:block;margin:0;border-radius:50%}" +
      p + " .o::after{content:'';position:absolute;inset:2px;border-radius:50%;background:radial-gradient(circle at 32% 22%,rgba(255,255,255,.55),rgba(255,255,255,0) 42%);box-shadow:inset 0 -4px 8px rgba(0,0,0,.35);pointer-events:none}" +
      p + " .av{width:32px;height:32px}" + p + " .gf{width:36px;height:36px;font-size:19px}" +
      p + " .tx{position:relative;flex:1;min-width:0;text-align:center;text-shadow:0 2px 0 rgba(0,0,0,.55);line-height:1.35}" +
      p + " .who{font-size:11px;font-weight:900;overflow-wrap:anywhere}" + p + " .who b{color:#ffe27a;unicode-bidi:isolate}" +
      p + " .gn{display:inline-block;margin-top:1px;padding:0 9px;border-radius:9px;background:linear-gradient(#fff0a8,#f2b72c);color:#3a1600;font-size:10px;font-weight:900;text-shadow:none;box-shadow:0 2px 0 #8a5a0a}";
    document.head.appendChild(st);
  }
  function rvSentCardHTML(m) {
    ensureSentCardStyle();
    var from = resolveLiveUser(m.from), src = m.img;
    if (!src) { var g = getActiveGifts().filter(function (x) { return x.id === m.gid; })[0]; src = g && g.image; }
    var img = gImg(src);
    return '<div class="rv-g3d" data-uid="' + esc(m.from) + '"><span class="o av"><i>' +
      (from.photo ? '<img src="' + esc(from.photo) + '" alt="">' : esc(initials(from.name))) + '</i></span>' +
      '<div class="tx"><div class="who"><b>' + esc(m.fromName || from.name) + '</b> بعت لـ <b>' + esc(m.toName || resolveLiveUser(m.to).name) + '</b></div>' +
      '<span class="gn">' + esc(m.n || "هدية") + (Number(m.c) > 1 ? " ×" + Number(m.c) : "") + '</span></div>' +
      '<span class="o gf"><i>' + (img ? '<img src="' + esc(img) + '" alt="">' : esc(m.e || "🎁")) + '</i></span></div>';
  }
  function playGiftFx(ev) {
    var id = UI.roomId;
    if (!ev || !id) return;
    /* هدايا الحظ لا تعرض أي مؤثرات شاشة أو صور متحركة أو شرارات */
    if (isLuckyFxEvent(ev)) return;
    if (!ev.lk) { playGiftFull(ev); return; }
    ensureGiftFxStyle();
    var layer = $("rv-gfx-layer");
    if (!layer) { layer = document.createElement("div"); layer.id = "rv-gfx-layer"; layer.className = "rv-gfx-layer"; document.body.appendChild(layer); }
    var W = global.innerWidth, H = global.innerHeight;
    var p = Number(ev.p) || 0, big = p >= 500, mega = p >= 2000, mine = ev.to === (S && S.me && S.me.id);
    var size = Math.min(Math.round(W * (mega ? 0.62 : 0.5)), 120 + Math.min(110, Math.floor(p / 30)));
    var slots = [0, -0.24, 0.24, -0.12, 0.12];
    var cx = W / 2 + slots[giftFxSlot++ % slots.length] * W, cy = H * 0.4;
    var dur = mega ? 4600 : (big ? 3800 : 3200);

    var box = document.createElement("div");
    box.className = "rv-gfx";
    box.style.cssText = "left:" + (cx - size / 2) + "px;top:" + (cy - size / 2) + "px;width:" + size + "px;height:" + size + "px";
    var icon = gImg(ev.img)
      ? '<img src="' + esc(gImg(ev.img)) + '" alt="" />'
      : '<span style="font-size:' + Math.round(size * 0.78) + 'px">' + esc(ev.e || "🎁") + '</span>';
    box.innerHTML = '<div class="glow"></div><div class="gi">' + icon + '</div>' +
      '';
    layer.appendChild(box);

    /* مكان المستلم على المقاعد (بالـ uid الأول لأن ترتيب المقاعد ممكن يتغير، وبعدين بالرقم) */
    var r = getRoom(id), idx = r ? seatIndexOf(r, ev.to) : -1;
    var grid = $("room-seats");
    function findSeat() {
      if (!grid) return null;
      var all = grid.querySelectorAll(".seat"), i, hit = null;
      for (i = 0; i < all.length; i++) if (all[i].getAttribute("data-uid") === String(ev.to)) { hit = all[i]; break; }
      if (!hit && idx >= 0) hit = grid.querySelector('[data-seat="' + idx + '"]');
      return hit;
    }
    var seatEl = findSeat(), sx = 0, sy = 0;
    function seatCenter() {
      var el = findSeat() || seatEl; if (!el) return null;
      var orb = el.querySelector(".seat-orb") || el, bb = orb.getBoundingClientRect();
      if (!bb.width && !bb.height) return null;
      seatEl = el; return { x: bb.left + bb.width / 2, y: bb.top + bb.height / 2, w: bb.width };
    }

    /* وميض خفيف للهدايا الكبيرة */
    if (big && box.animate) {
      var fl = document.createElement("div"); fl.className = "rv-gfx-flash"; layer.insertBefore(fl, box);
      var fa = fl.animate([{ opacity: 0 }, { opacity: mega ? 1 : 0.7, offset: 0.25 }, { opacity: 0 }], { duration: 1100, easing: "ease-out" });
      fa.onfinish = function () { if (fl.parentNode) fl.parentNode.removeChild(fl); };
      setTimeout(function () { if (fl.parentNode) fl.parentNode.removeChild(fl); }, 1600);
    }

    function dot(x, y, sz, life) {
      var d = document.createElement("div");
      d.style.cssText = "position:absolute;left:" + (x - sz / 2) + "px;top:" + (y - sz / 2) + "px;width:" + sz + "px;height:" + sz + "px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff6c9 0%,#ffd45a 45%,rgba(255,170,30,0) 72%)";
      layer.appendChild(d);
      if (d.animate) { var da = d.animate([{ transform: "scale(1)", opacity: 0.95 }, { transform: "scale(.15)", opacity: 0 }], { duration: life, easing: "ease-out", fill: "both" }); da.onfinish = function () { if (d.parentNode) d.parentNode.removeChild(d); }; }
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, life + 200);
    }
    /* لحظة الوصول: موجتين + وهج على المقعد + شرارات + رقم قيمة الهدية بيطلع من المقعد */
    function impact(pt) {
      for (var k = 0; k < 2; k++) (function (k) {
        var ring = document.createElement("div"); ring.className = "rv-gfx-ring";
        var rs = Math.max(48, Math.min(78, pt.w || 56));
        ring.style.cssText = "left:" + (pt.x - rs / 2) + "px;top:" + (pt.y - rs / 2) + "px;width:" + rs + "px;height:" + rs + "px";
        layer.appendChild(ring);
        if (ring.animate) {
          var ra = ring.animate([{ transform: "scale(.4)", opacity: 0.95 }, { transform: "scale(2.5)", opacity: 0 }], { duration: 760, delay: k * 170, easing: "ease-out", fill: "both" });
          ra.onfinish = function () { if (ring.parentNode) ring.parentNode.removeChild(ring); };
        }
        setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 1400 + k * 170);
      })(k);
      var bursts = big ? 14 : 9;
      for (var q = 0; q < bursts; q++) {
        var a2 = (Math.PI * 2 * q) / bursts + Math.random() * 0.4, rr = 26 + Math.random() * 30;
        var st2 = document.createElement("span"); st2.textContent = "✦";
        st2.style.cssText = "position:absolute;left:" + pt.x + "px;top:" + pt.y + "px;color:#ffe08a;text-shadow:0 0 8px rgba(255,200,60,.95);font-size:" + (9 + Math.random() * 9) + "px;pointer-events:none;opacity:0";
        layer.appendChild(st2);
        if (st2.animate) { var sa = st2.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: "translate(calc(-50% + " + Math.cos(a2) * rr + "px),calc(-50% + " + Math.sin(a2) * rr + "px)) scale(1)", opacity: 0 }], { duration: 650 + Math.random() * 250, easing: "ease-out", fill: "both" }); sa.onfinish = function () { if (this.effect && this.effect.target && this.effect.target.parentNode) this.effect.target.parentNode.removeChild(this.effect.target); }; }
        (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1100); })(st2);
      }
      if (p) {
        var tag = document.createElement("div"); tag.textContent = "+" + p + " 🪙";
        tag.style.cssText = "position:absolute;left:" + pt.x + "px;top:" + (pt.y - 10) + "px;transform:translate(-50%,-50%);font-weight:900;font-size:15px;color:#ffe08a;text-shadow:0 2px 6px rgba(0,0,0,.85),0 0 10px rgba(255,190,50,.8);pointer-events:none;white-space:nowrap";
        layer.appendChild(tag);
        if (tag.animate) { var ta = tag.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.15)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,-230%) scale(1)", opacity: 0 }], { duration: 1200, easing: "ease-out", fill: "both" }); ta.onfinish = function () { if (tag.parentNode) tag.parentNode.removeChild(tag); }; }
        setTimeout(function () { if (tag.parentNode) tag.parentNode.removeChild(tag); }, 1500);
      }
      if (seatEl && seatEl.animate) {
        try { seatEl.animate([{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.2)", filter: "brightness(1.5) drop-shadow(0 0 14px rgba(255,200,60,.95))", offset: 0.35 }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 620, easing: "ease-out" }); } catch (e) { /* */ }
      }
      if (mine && global.navigator && navigator.vibrate) { try { navigator.vibrate(big ? [30, 40, 30] : 25); } catch (e) { /* */ } }
    }

    var done = false;
    function finish(pt) {
      if (done) return; done = true;
      if (box.parentNode) box.parentNode.removeChild(box);
      if (pt) impact(pt);
    }
    if (!box.animate) { setTimeout(function () { finish(seatCenter()); }, 2400); return; }

    /* ١) الهدية تظهر بنطة وتطفو في النص، ٢) تطير على قوس لمقعد المستلم وهي بتصغر وبتسيب أثر لامع، ٣) انفجار شرارات على المقعد */
    var FLY = mega ? 820 : 700, hold = Math.max(1700, dur - FLY);
    var main = box.animate([
      { transform: "translate(0,60px) scale(.1) rotate(-14deg)", opacity: 0, easing: "cubic-bezier(.2,1.4,.4,1)" },
      { transform: "translate(0,0) scale(1.28) rotate(6deg)", opacity: 1, offset: 0.16 },
      { transform: "translate(0,0) scale(.96) rotate(-3deg)", opacity: 1, offset: 0.26 },
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, offset: 0.34 },
      { transform: "translate(0,-10px) scale(1.04) rotate(0deg)", opacity: 1 }
    ], { duration: hold, easing: "linear", fill: "forwards" });
    var started = false;
    function startFlight() {
      if (started || done) return; started = true;
      box.style.transform = "translate(0,-10px) scale(1.04)"; try { main.cancel(); } catch (e) { /* */ }
      var tgt = seatCenter(), gt = box.querySelector(".gt"), gl = box.querySelector(".glow");
      var x0 = cx, y0 = cy - 10, x1, y1, endScale;
      if (tgt) { x1 = tgt.x; y1 = tgt.y; endScale = Math.max(0.16, Math.min(0.34, (tgt.w || 56) / size * 0.7)); }
      else { x1 = cx; y1 = cy - H * 0.16; endScale = 0.7; }
      var bow = (x1 >= W / 2 ? -1 : 1) * W * 0.16, mx = (x0 + x1) / 2 + bow, my = Math.min(y0, y1) - H * 0.1;
      var t0 = 0, lastDot = 0;
      function ease(t) { return t * t * (3 - 2 * t) * 0.35 + t * t * t * 0.65; }
      function frame(ts) {
        if (done) return;
        if (!t0) t0 = ts;
        var raw = Math.min(1, (ts - t0) / FLY), t = ease(raw), u = 1 - t;
        var x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
        var sc = 1.04 + (endScale - 1.04) * t, rot = (x1 >= x0 ? 1 : -1) * 18 * Math.sin(raw * Math.PI);
        box.style.transform = "translate(" + (x - cx) + "px," + (y - cy) + "px) scale(" + sc + ") rotate(" + rot + "deg)";
        box.style.opacity = tgt ? String(1 - Math.max(0, raw - 0.88) * 3) : String(1 - raw);
        if (gt) gt.style.opacity = String(Math.max(0, 1 - raw * 3.2));
        if (gl) gl.style.opacity = String(Math.max(0, 1 - raw * 1.4));
        if (tgt && ts - lastDot > 26 && raw < 0.97) { lastDot = ts; dot(x, y, Math.max(8, size * sc * 0.22), 420); }
        if (raw < 1) requestAnimationFrame(frame); else finish(tgt);
      }
      requestAnimationFrame(frame);
    }
    main.onfinish = startFlight;
    setTimeout(startFlight, hold + 120);
    setTimeout(function () { finish(seatCenter()); }, dur + 1400);

    var glow = box.querySelector(".glow");
    if (glow && glow.animate) glow.animate([
      { opacity: 0, transform: "scale(.4)" },
      { opacity: 1, transform: "scale(1)", offset: 0.25 },
      { opacity: 0.8, transform: "scale(1.15)" }
    ], { duration: hold, easing: "ease-in-out", fill: "forwards" });

    /* شرارات تنطلق حوالين الهدية */
    var chars = ["✦", "✧", "★", "•"], n = mega ? 26 : (big ? 18 : 12);
    for (var i = 0; i < n; i++) {
      var sp = document.createElement("span"); sp.className = "sp";
      sp.textContent = chars[i % chars.length];
      sp.style.fontSize = (10 + Math.random() * 14) + "px";
      box.appendChild(sp);
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.5, rad = size * (0.7 + Math.random() * 0.45);
      sp.animate([
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 0 },
        { transform: "translate(calc(-50% + " + Math.cos(ang) * rad * 0.55 + "px),calc(-50% + " + Math.sin(ang) * rad * 0.55 + "px)) scale(1.1)", opacity: 1, offset: 0.3 },
        { transform: "translate(calc(-50% + " + Math.cos(ang) * rad + "px),calc(-50% + " + Math.sin(ang) * rad + "px)) scale(.4)", opacity: 0 }
      ], { duration: 1000 + Math.random() * 500, delay: 380 + Math.random() * 700, easing: "ease-out", fill: "both" });
    }
  }
  function queueGiftFx(ev) {
    if (isLuckyFxEvent(ev)) return;
    var t = Date.now();
    giftFxNext = Math.max(giftFxNext, t);
    var d = giftFxNext - t;
    if (d > (ev.lk ? 2600 : 2600)) return; /* طابور تأثيرات طويل = هنج: نتجاهل الزيادة */
    giftFxNext += ev.lk ? 650 : 2400; /* لو رميت على أكتر من واحد: بتظهر واحدة ورا التانية */
    setTimeout(function () { playGiftFx(ev); }, d);
  }
  var gfxSeen = {}, gfxSeenN = 0;
  var gVidPre = {};
  function preloadGiftVideos() {
    try {
      var list = (S && S.boxGifts) || [], n = 0;
      list.forEach(function (g) {
        if (n >= 8 || !g || !g.image || !efIsVid(g.image) || gVidPre[g.image] || g.type === "lucky") return;
        gVidPre[g.image] = 1; n++;
        var v = document.createElement("video"); v.preload = "auto"; v.muted = true; v.setAttribute("playsinline", ""); v.src = g.image; v.load();
      });
    } catch (e) { /* */ }
  }
  function attachGiftFx(id) {
    preloadGiftVideos();
    offDb("giftFx"); gfxSeen = {}; gfxSeenN = 0;
    if (!cloud.on || !cloud.db) return;
    var q = roomRef(id).child("giftFx").limitToLast(30), ready = false;
    onDb("giftFx", q, "child_added", function (snap) {
      /* كل حدث يتنفذ مرة واحدة بس — حتى لو Firebase رجّعه آخر لما النافذة اتحركت */
      if (gfxSeen[snap.key]) return;
      gfxSeen[snap.key] = 1; if (++gfxSeenN > 400) { gfxSeen = {}; gfxSeenN = 0; }
      if (!ready) return;
      var ev = snap.val();
      if (ev) {
        if (ev.emo) { if (S && S.me && String(ev.uid) !== String(S.me.id)) showEmotion(ev); }
        else if (ev.lc) {
            showLuckyFx(ev);
          } else queueGiftFx(ev);
      }
    });
    q.once("value").then(function () { ready = true; }).catch(function () { ready = true; });
  }
  /* ===== مؤثرات هدية الحظ (خفيفة): هدايا فردية طايرة للمقاعد + شرائط كومبو =====
     كله transform/opacity بس (بيشتغل على الـ GPU) وبحد أقصى للعناصر، فمفيش تهنيج. */
  var lfxCombo = {}, lfxLive = 0, lfxRows = {}, LFX_MAX = 24, lastLuckyMsg = 0, lfxFlyAt = {}, lfxBcAt = {};
  /* cnt = رقم الكومبو الظاهر على الزر (×1 للإرسال الأول، وبيزيد مع كل ضغطة) لكي الشريط والزر يعرضوا نفس الرقم */
  function broadcastLuckyFx(r, g, to, res, qty, price, nAll, cnt) {
    var k = g.id + ">" + to, now = Date.now(), c = lfxCombo[k];
    var pay0 = Number(res && res.payout) || 0, pc = lfxCombo[k];
    var cw = (Number(cnt) > 1 && pc && now - pc.t < 5000) ? (Number(pc.w) || 0) + pay0 : pay0;
    c = lfxCombo[k] = { n: Math.max(1, Number(cnt) || 1), t: now, w: cw };
    if (Number(cnt) > 1 && now - (lfxBcAt[k] || 0) < 900 && !(Number(res && res.tier) > 0)) return; /* الكومبو السريع: بث واحد كل نص ثانية بس (الهدية الطايرة) لكي الغرفة ما تتقلش */
    lfxBcAt[k] = now;
    var pay = Number(res && res.payout) || 0;
    var ev = { lc: 1, from: S.me.id, to: to, fromName: S.me.name || "", toName: resolveLiveUser(to).name || "",
      gid: g.id, e: g.e || "🎁", img: g.image || "", n: g.n || "", p: price, lk: 0, fs: 0, snd: "",
      all: nAll > 1 ? 1 : 0, q: Math.min(qty, 6), c: c.n, win: cw, cum: 1, tr: Number(res && res.tier) > 0 ? Number(res.tier) : 0, wn: pay0, t: serverTs() };
    if (!cloud.on || !cloud.db) { showLuckyFx(ev); return; }
    var ref = roomRef(r.id).child("giftFx").push();
    ref.set(ev).then(function () { setTimeout(function () { ref.remove().catch(function () { /* */ }); }, 15000); })
      .catch(function () { showLuckyFx(ev); });
  }
  function ensureLuckyFxStyle() {
    if ($("rv-lfx-style")) return;
    var st = document.createElement("style"); st.id = "rv-lfx-style";
    st.textContent =
      "#rv-lfx-rows{position:fixed;right:4px;top:56%;z-index:9991;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px;max-width:72vw;direction:rtl;contain:layout style}" +
      ".lfx-r{display:flex;align-items:center;gap:4px;height:24px;padding:1px 1px 1px 8px;border-radius:20px;border:1px solid #ffd45a;background:linear-gradient(270deg,#6d1fd0,#3a0b86 70%,rgba(58,11,134,.55));color:#fff;font-weight:900;font-size:8px;will-change:transform,opacity}" +
      ".lfx-r .av{width:20px;height:20px;border-radius:50%;border:1px solid #ffd45a;background:#2a0766 center/cover no-repeat;flex:none}" +
      ".lfx-r .tx{display:flex;flex-direction:column;line-height:1.15;min-width:0;max-width:22vw}" +
      ".lfx-r .tx span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".lfx-r .g{width:16px;height:16px;object-fit:contain;font-size:13px;line-height:16px;text-align:center;flex:none}" +
      ".lfx-r .w{color:#ffe14d;font-size:9px;direction:ltr;white-space:nowrap}" +
      ".lfx-r .x{color:#ffd45a;font-size:13px;font-style:italic;direction:ltr;display:inline-block;padding-right:2px}" +
      ".rv-lfx-i{position:fixed;left:0;top:0;z-index:9990;pointer-events:none;object-fit:contain;text-align:center;will-change:transform,opacity}" +
      "#rv-lm{position:fixed;left:50%;top:27%;z-index:9993;pointer-events:none;width:210px;margin-left:-105px;text-align:center;direction:rtl;font-weight:900;color:#fff;will-change:transform,opacity}" +
      "#rv-lm .m{position:relative;width:138px;height:138px;margin:26px auto 0;border-radius:50%;background:radial-gradient(circle at 50% 30%,#f0abfc,#a21caf 55%,#581c87);border:6px solid #fbbf24;box-shadow:0 0 0 3px #7a4300,0 6px 16px rgba(0,0,0,.5);display:flex;flex-direction:column;align-items:center;justify-content:center}" +
      "#rv-lm .c{position:absolute;top:-30px;font-size:42px;line-height:1}#rv-lm .n{font-size:56px;line-height:1;color:#fff8d6;text-shadow:0 3px 0 #92400e}" +
      "#rv-lm .t{font-size:15px;background:#d97706;border-radius:10px;padding:0 12px;margin-top:2px}" +
      "#rv-lm .rb{position:relative;margin:-16px auto 0;width:196px;padding:5px 0;background:linear-gradient(#fcd34d,#d97706);border-radius:8px;color:#4a1d00;font-size:18px;box-shadow:0 3px 0 #7a4300}" +
      "#rv-lm .a{margin-top:8px;font-size:24px;color:#ffe14d;text-shadow:0 2px 4px #000}";
    document.head.appendChild(st);
  }
  function lfxIcon(ev) {
    var isImg = /^(https?:|data:image\/|\.\/)/.test(String(gImg(ev.img) || ""));
    var n = document.createElement(isImg ? "img" : "span");
    if (isImg) { n.src = gSmall(ev.img); n.alt = ""; n.decoding = "async"; } else n.textContent = ev.e || "🎁";
    return n;
  }
  function lfxSeatPt(uid) {
    var grid = $("room-seats"); if (!grid || !uid) return null;
    var all = grid.querySelectorAll(".seat"), hit = null, k;
    for (k = 0; k < all.length; k++) if (all[k].getAttribute("data-uid") === String(uid)) { hit = all[k]; break; }
    if (!hit) { var r0 = getRoom(UI.roomId), ix = r0 ? seatIndexOf(r0, uid) : -1; if (ix >= 0) hit = grid.querySelector('[data-seat="' + ix + '"]'); }
    if (!hit) return null;
    var o = hit.querySelector(".seat-orb") || hit, bb = o.getBoundingClientRect();
    if (!bb.width && !bb.height) return null;
    return { x: bb.left + bb.width / 2, y: bb.top + bb.height / 2, w: bb.width };
  }
  /* هدية طايرة فردية من المرسل لمقعد المستلم (للمرسل بتشتغل فوراً قبل رد السيرفر) */
  function luckyFly(ev) {
    if (!UI.roomId || document.hidden || !ev) return;
    var fk = String(ev.to || ""), fn0 = Date.now();
    if (!ev.now && fn0 - (lfxFlyAt[fk] || 0) < 260) return; /* الكومبو السريع: هدية طايرة كل 260ms لكل مستلم بالكتير */
    lfxFlyAt[fk] = fn0;
    ensureLuckyFxStyle();
    var W = global.innerWidth, H = global.innerHeight;
    var n = Math.max(1, Math.min(6, Number(ev.hits) || 1)); /* هدية طايرة لكل ضربة */
    if (lfxLive + n > LFX_MAX) n = LFX_MAX - lfxLive;
    if (n <= 0) return;
    var dst = lfxSeatPt(ev.to) || { x: W / 2, y: H * 0.3, w: 60 };
    var isSelf = String(ev.from) === String(ev.to), sp = isSelf ? null : lfxSeatPt(ev.from);
    var sx = sp ? sp.x : W / 2, sy = sp ? sp.y : H * 0.86;
    var s = Math.round(Math.max(48, Math.min(dst.w * 1.2, W * 0.2)));
    for (var i = 0; i < n; i++) (function (i) {
      var el = lfxIcon(ev); el.className = "rv-lfx-i";
      el.style.width = el.style.height = s + "px"; el.style.fontSize = Math.round(s * 0.8) + "px";
      if (!el.animate) return;
      document.body.appendChild(el); lfxLive++;
      var x0 = sx - s / 2, y0 = sy - s / 2, x1 = dst.x - s / 2, y1 = dst.y - s / 2;
      var mx = (x0 + x1) / 2 + (i % 2 ? 36 : -36), my = Math.min(y0, y1) - 60;
      var a = el.animate([
        { transform: "translate3d(" + x0 + "px," + y0 + "px,0) scale(.4) rotate(-25deg)", opacity: 0 },
        { transform: "translate3d(" + mx + "px," + my + "px,0) scale(1.15) rotate(12deg)", opacity: 1, offset: 0.45 },
        { transform: "translate3d(" + x1 + "px," + y1 + "px,0) scale(.95) rotate(0deg)", opacity: 1, offset: 0.82 },
        { transform: "translate3d(" + x1 + "px," + y1 + "px,0) scale(.8) rotate(0deg)", opacity: 1, offset: 0.9 },
        { transform: "translate3d(" + x1 + "px," + y1 + "px,0) scale(.3)", opacity: 0 }
      ], { duration: 1400, delay: i * 130, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" });
      a.onfinish = a.oncancel = function () { if (el.parentNode) { el.parentNode.removeChild(el); lfxLive = Math.max(0, lfxLive - 1); } };
    })(i);
  }
  function lfxRowDrop(key, instant) {
    var R = lfxRows[key]; if (!R) return;
    clearTimeout(R.tm); delete lfxRows[key];
    var el = R.el; if (!el.parentNode) return;
    if (instant || !el.animate) { el.parentNode.removeChild(el); return; }
    var a = el.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(100%)", opacity: 0 }], { duration: 220, fill: "forwards" });
    a.onfinish = function () { if (el.parentNode) el.parentNode.removeChild(el); };
  }
  /* شريط تركواز: المرسل + المستلم/جميع الميك + الهدية + عدّاد الكومبو + الربح (بيتحدث مكانه بدل ما يتكرر) */
  function lfxRow(ev) {
    var host = $("rv-lfx-rows");
    if (!host) { host = document.createElement("div"); host.id = "rv-lfx-rows"; document.body.appendChild(host); }
    var key = ev.from + ">" + ev.gid + ">" + (ev.all ? "all" : ev.to), R = lfxRows[key];
    var win = Number(ev.win) || 0, cnt = Number(ev.c) || 1;
    if (R && R.el.parentNode) { if (ev.cum) R.win = Math.max(R.win, win); else R.win += win; if (cnt >= R.n || cnt <= 2) R.n = cnt; }
    else {
      var ks = Object.keys(lfxRows); /* أقصى 3 شرائط في نفس الوقت: كل مرسل بشريط، والأقدم يتشال */
      while (ks.length >= 3) lfxRowDrop(ks.shift(), true);
      var el = document.createElement("div"); el.className = "lfx-r";
      el.innerHTML = '<i class="av"></i><div class="tx"><span></span><span></span></div><span class="gi"></span><b class="w"></b><b class="x"></b>';
      el.querySelector(".tx span").textContent = ev.fromName || "مستخدم";
      el.querySelectorAll(".tx span")[1].textContent = ev.all ? "جميع الميك" : "إلى " + (ev.toName || "");
      var gi = lfxIcon(ev); gi.className = "g"; el.replaceChild(gi, el.querySelector(".gi"));
      var photo = String(resolveLiveUser(ev.from).photo || "");
      if (/^(https?:|data:image\/)/.test(photo)) el.firstChild.style.backgroundImage = 'url("' + photo.replace(/["\\\n]/g, "") + '")';
      host.appendChild(el);
      R = lfxRows[key] = { el: el, n: cnt, win: win, tm: 0 };
      if (el.animate) el.animate([{ transform: "translateX(100%)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 220, easing: "cubic-bezier(.2,1,.3,1)" });
    }
    var xe = R.el.querySelector(".x"), we = R.el.querySelector(".w");
    var xt = "\u00d7" + R.n, wt2 = R.win > 0 ? "+" + fmtCoins(R.win) + " \ud83e\ude99" : "", pn = Date.now();
    if (xe.textContent !== xt) xe.textContent = xt;
    if (we.textContent !== wt2) we.textContent = wt2;
    if (xe.animate && pn - (R.pa || 0) > 300) { R.pa = pn; xe.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 140, easing: "ease-out" }); }
    clearTimeout(R.tm); R.tm = setTimeout(function () { lfxRowDrop(key); }, 3200);
  }
  var lfxSeen = {}, lfxHits = {};
  function showLuckyFx(ev) {
    if (!UI.roomId || document.hidden || !ev) return;
    var dk = (ev.from || "") + ">" + (ev.to || "") + ">" + (ev.gid || "") + ">" + (ev.c || 0) + ">" + (ev.t || "");
    if (typeof ev.t === "number" || ev.t) { if (lfxSeen[dk]) return; lfxSeen[dk] = 1; var ks = Object.keys(lfxSeen); if (ks.length > 60) delete lfxSeen[ks[0]]; }
    startLuckyMode();
    ensureLuckyFxStyle();
    if (String(ev.from) !== String(S.me && S.me.id)) {
      var hk = ev.from + ">" + ev.to + ">" + ev.gid, hc = Number(ev.c) || 1, hp = lfxHits[hk] || 0; lfxHits[hk] = hc;
      luckyFly(Object.assign({}, ev, { hits: hc > hp ? hc - hp : 1 }));
    } /* أنا طيّرتها فوراً وقت الضغط */
    if (Number(ev.tr) > 0 && Number(ev.wn) > 0) showBigWin(ev); /* ربح كبير: شكل BIG WIN لكل الذي في الغرفة */
    lfxRow(ev); /* شريط صغير يمين: مين بيلعب حظ الآن (حد أقصى 3، بيتحدث مكانه) */
    /* الشريط التركواز اتشال بطلب صاحب التطبيق — الهدية الطايرة بس */
  }

  /* ===== 🏆 BIG WIN (ربح ×5 فما فوق): جناحين + أفاتار + شريط BIG WIN + المبلغ + رقم المضاعف + عملات متناثرة =====
     خفيف: عنصر واحد في المرة، transform/opacity بس، عملات محدودة، وبيتشال لوحده بعد ~3ث. */
  var bwPend = null, bwBusy = 0, bwTry = 0;
  function ensureBigWinStyle() {
    if ($("rv-bw-style")) return;
    var st = document.createElement("style"); st.id = "rv-bw-style";
    st.textContent =
      "#rv-bw{position:fixed;left:0;right:0;margin:0 auto;top:26%;width:min(88vw,340px);z-index:9994;pointer-events:none;text-align:center;font-weight:900;color:#fff;direction:ltr;will-change:transform,opacity;contain:layout style}" +
      "#rv-bw .ry{position:absolute;left:50%;top:-30px;width:320px;height:320px;margin-left:-160px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,90,.5) 0 8deg,rgba(255,214,90,0) 8deg 20deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 68%);mask:radial-gradient(circle,#000 12%,transparent 68%);will-change:transform}" +
      "#rv-bw .wg{position:absolute;top:18px;width:116px;height:88px}#rv-bw .wg.l{left:calc(50% - 158px)}#rv-bw .wg.r{right:calc(50% - 158px);transform:scaleX(-1)}" +
      "#rv-bw .av{position:relative;width:86px;height:86px;margin:34px auto 0;border-radius:50%;border:4px solid #ffd45a;background:#2a0766 center/cover no-repeat;box-shadow:0 0 0 3px #b45309,0 0 16px rgba(255,200,60,.85);display:flex;align-items:center;justify-content:center;font-size:30px}" +
      "#rv-bw .cr{position:absolute;left:50%;top:6px;width:44px;height:30px;margin-left:-22px;z-index:2}" +
      "#rv-bw .rb{position:relative;margin:-12px auto 0;width:236px;padding:3px 0;border-radius:12px;background:linear-gradient(#fde68a,#f59e0b 55%,#b45309);border:2px solid #fff3c4;font-size:27px;letter-spacing:1px;text-shadow:0 2px 0 #7c2d12,0 0 6px #7c2d12}" +
      "#rv-bw .am{margin-top:4px;font-size:21px;color:#ffe14d;text-shadow:0 2px 3px #000}" +
      "#rv-bw .mx{font-size:66px;line-height:1.05;font-style:italic;background:linear-gradient(#fff,#e5e7eb 50%,#9ca3af);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #b45309;filter:drop-shadow(0 0 8px rgba(255,190,40,.9))}" +
      "#rv-bw .nm{font-size:12px;opacity:.92;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80%;margin:0 auto}" +
      "#rv-bw .cn{position:absolute;left:50%;top:96px;width:13px;height:13px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#f5b81c 55%,#a16207);border:1px solid #92400e;will-change:transform,opacity}";
    document.head.appendChild(st);
  }
  var BW_WING = '<svg class="wg %S" viewBox="0 0 120 90"><defs><linearGradient id="bwg%S" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe9a8"/></linearGradient></defs><path d="M118 72C92 72 40 62 4 8C38 14 58 20 76 30C58 22 40 22 22 18C50 32 72 44 118 60Z" fill="url(#bwg%S)" stroke="#fde68a" stroke-width="2"/><path d="M110 70C80 66 44 56 22 34C50 44 78 52 112 62Z" fill="#fff" opacity=".7"/></svg>';
  function showBigWin(ev) {
    if (!ev || document.hidden || !UI.roomId) return;
    var mult = Number(ev.tr) || 0, win = Number(ev.wn) || 0;
    if (mult <= 0 || win <= 0) return;
    if (bwBusy) { bwPend = ev; return; } /* واحد في المرة — آخر واحد بيستنى */
    if (bigFxBusy() && bwTry < 4) { bwTry++; setTimeout(function () { showBigWin(ev); }, 700); return; }
    bwTry = 0; bwBusy = 1; bwPend = null;
    ensureBigWinStyle();
    var old = $("rv-bw"); if (old && old.parentNode) old.parentNode.removeChild(old);
    var el = document.createElement("div"); el.id = "rv-bw";
    el.innerHTML = '<i class="ry"></i>' + BW_WING.replace(/%S/g, "l") + BW_WING.replace(/%S/g, "r") +
      '<div class="av"></div>' +
      '<svg class="cr" viewBox="0 0 44 30"><path d="M3 26L6 6L16 16L22 2L28 16L38 6L41 26Z" fill="#fbbf24" stroke="#fff3c4" stroke-width="2"/><circle cx="22" cy="5" r="2.5" fill="#ef4444"/></svg>' +
      '<div class="rb">BIG WIN</div><div class="am"></div><div class="mx"></div><div class="nm"></div>';
    var photo = String(resolveLiveUser(ev.from).photo || ""), av = el.querySelector(".av");
    if (/^(https?:|data:image\/)/.test(photo) && !/['"()\\\s]/.test(photo)) av.style.backgroundImage = "url('" + photo + "')"; else av.textContent = "\ud83d\udc51";
    el.querySelector(".am").textContent = "\ud83e\ude99 " + win.toLocaleString("en-US");
    el.querySelector(".mx").textContent = "\u00d7" + mult;
    el.querySelector(".nm").textContent = ev.fromName || "";
    document.body.appendChild(el);
    if (String(ev.from) === String(S.me && S.me.id)) { try { playWinSound(); } catch (e) { /* */ } }
    var fin = 0, done = function () { if (fin) return; fin = 1; if (el.parentNode) el.parentNode.removeChild(el); bwBusy = 0; var q = bwPend; bwPend = null; if (q) setTimeout(function () { showBigWin(q); }, 150); };
    if (!el.animate) { setTimeout(done, 2800); return; }
    var ray = el.querySelector(".ry"), i, n = mult >= 50 ? 18 : 12;
    if (ray.animate) ray.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(90deg)" }], { duration: 3000, easing: "linear" });
    for (i = 0; i < n; i++) (function (i) {
      var c = document.createElement("i"); c.className = "cn"; el.appendChild(c);
      var ang = (-Math.PI / 2) + (Math.random() - 0.5) * 2.6, r = 90 + Math.random() * 130;
      var dx = Math.cos(ang) * r, up = Math.sin(ang) * r, fall = 150 + Math.random() * 120;
      c.animate([
        { transform: "translate3d(0,0,0) scale(.5)", opacity: 1 },
        { transform: "translate3d(" + dx + "px," + up + "px,0) scale(1)", opacity: 1, offset: 0.42 },
        { transform: "translate3d(" + dx * 1.25 + "px," + (up + fall) + "px,0) scale(.8)", opacity: 0 }
      ], { duration: 1100 + Math.random() * 700, delay: 280 + Math.random() * 260, easing: "cubic-bezier(.3,.6,.4,1)", fill: "both" });
    })(i);
    var a = el.animate([
      { transform: "scale(.3) translateY(30px)", opacity: 0 },
      { transform: "scale(1.1) translateY(0)", opacity: 1, offset: 0.14 },
      { transform: "scale(1) translateY(0)", opacity: 1, offset: 0.2 },
      { transform: "scale(1) translateY(0)", opacity: 1, offset: 0.88 },
      { transform: "scale(.85) translateY(-18px)", opacity: 0 }
    ], { duration: 3000, fill: "both" });
    a.onfinish = a.oncancel = done;
    setTimeout(done, 3800);
  }
  function broadcastGiftFx(r, g, to, comboCount) {
    /* لا ننشر أحداث مؤثرات لهدايا الحظ؛ شريط الفوز ورسالة النتيجة مستقلان */
    if (isLuckyGift(g)) return;
    var ev = {
      from: S.me.id, to: to, fromName: S.me.name || "", toName: resolveLiveUser(to).name || "",
      gid: g.id, e: g.e || "🎁", img: g.image || "", n: g.n || "", p: Number(g.p) || 0, lk: 0, snd: g.sound || "", fs: g.full === false ? 0 : 1, c: Math.max(1, Number(comboCount) || 1), t: serverTs()
    };
    if (!cloud.on || !cloud.db) { queueGiftFx(ev); return; }
    var ref = roomRef(r.id).child("giftFx").push();
    ref.set(ev).then(function () { setTimeout(function () { ref.remove().catch(function () { /* */ }); }, 20000); })
      .catch(function () { queueGiftFx(ev); });
  }


  /* ===================================================================
   * شريط الهدايا العام (Gift Banner) — يظهر فوق كل الشاشات: الغرف + الرئيسية
   * الأحداث في giftBanners (السيرفر بيكتبها للهدايا العادية، والكلاينت للحظ)
   * =================================================================== */
  /* ===== شريط الفوز بهدايا الحظ (Lucky Win Banner) — تصميم CSS احترافي بدون صور ===== */
  /* صور نافذة هدية الحظ مدمجة جوه الملف (لا يوجد ملفات صور لوحدها) */
  var LP_TIGER_SRC = "https://klwdkwd26-bot.github.io/server-server.js/rv-bf07040c88.webp";
  var gbQueue = [], gbBusy = false, gbSeen = {};
  function ensureGiftBannerStyle() {
    if ($("rv-gb-style")) return;
    var st = document.createElement("style"); st.id = "rv-gb-style";
    st.textContent = "#rv-gb-layer{position:fixed;left:0;right:0;top:0;z-index:100000;pointer-events:none;display:flex;justify-content:center;padding-top:calc(env(safe-area-inset-top,0px) + 6px)}.rv-wb{position:relative;flex:none;width:min(98vw,460px);aspect-ratio:1100/339;background:url(./lucky-banner.webp) center/100% 100% no-repeat;container-type:inline-size;will-change:transform}.rv-wb .av{position:absolute;left:76.62%;top:23.04%;width:17.63%;height:57.23%;border-radius:50%;background:#2a0766 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:5cqw;z-index:-1}.rv-wb .tx{position:absolute;left:12.01%;top:36.90%;width:58.21%;height:36.60%;direction:rtl;display:flex;flex-direction:column;justify-content:center;text-align:center;color:#fff;font-weight:900;font-size:3.5cqw;line-height:1.35;text-shadow:0 1px 3px #000}.rv-wb .tx div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rv-wb b{color:#ffe27a}";
    document.head.appendChild(st);
    ["./lucky-banner.webp", blobUrl(LP_TIGER_SRC)].forEach(function (u) { new Image().src = u; });
  }
  /* اختصار المبلغ: 1500 → 1.5K ، 2000000 → 2M */
  function l77Short(n) {
    n = Math.floor(Number(n) || 0);
    function t(v) { return String(Math.round(v * 10) / 10).replace(/\.0$/, ""); }
    if (n >= 1e9) return t(n / 1e9) + "B";
    if (n >= 1e6) return t(n / 1e6) + "M";
    if (n >= 1e3) return t(n / 1e3) + "K";
    return String(n);
  }
  function ensureL77BannerStyle() {
    if ($("rv-l77b-style")) return;
    var st = document.createElement("style"); st.id = "rv-l77b-style";
    st.textContent = "#rv-gb-layer .rv-lw{position:relative;flex:none;width:min(96vw,440px);height:56px;box-sizing:border-box;display:flex;align-items:center;gap:9px;direction:rtl;padding:0 8px;border-radius:99px;background:linear-gradient(90deg,#2a0a52 0%,#6a1db8 50%,#2a0a52 100%);border:2px solid #ffd45a;box-shadow:0 0 0 2px rgba(255,212,90,.25),0 6px 20px rgba(0,0,0,.55),0 0 22px rgba(168,85,247,.55);color:#fff;will-change:transform;overflow:hidden}#rv-gb-layer .rv-lw::before{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.22) 50%,transparent 65%);transform:translateX(-120%);animation:rvLwShine 1.6s ease-in-out .5s 1}@keyframes rvLwShine{to{transform:translateX(120%)}}#rv-gb-layer .rv-lw .av{flex:none;width:42px;height:42px;border-radius:50%;border:2.5px solid #ffd45a;background:#2a0766 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;box-shadow:0 2px 8px rgba(0,0,0,.5)}#rv-gb-layer .rv-lw .tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}#rv-gb-layer .rv-lw .nm{font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #000}#rv-gb-layer .rv-lw .sb{font-weight:800;font-size:11px;color:#ffe9a8;white-space:nowrap}#rv-gb-layer .rv-lw .sy{flex:none;width:34px;height:34px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}#rv-gb-layer .rv-lw .am{flex:none;display:flex;align-items:center;gap:5px;background:rgba(0,0,0,.38);border:1.5px solid rgba(255,212,90,.7);border-radius:99px;padding:3px 10px 3px 4px;font-weight:900;font-size:16px;color:#ffe14d;text-shadow:0 1px 3px #000}#rv-gb-layer .rv-lw .co{width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff4b0,#f5b400 60%,#b97800);box-shadow:0 1px 3px rgba(0,0,0,.6);display:grid;place-items:center;font-size:10px;color:#a15d00;line-height:1}";
    document.head.appendChild(st);
  }
  /* شريط فوز LUCKY 77: صورة + اسم + مبلغ (K/M) مع عملة صغيرة */
  function gbBuildL77(ev) {
    ensureL77BannerStyle();
    var fn = String(ev.fromName || "") || "مستخدم", photo = String(ev.fromPhoto || "");
    var ok = /^(https?:|data:image\/)/.test(photo) && !/['"()\\\s]/.test(photo);
    var sy = ""; try { sy = (global.RVGames && global.RVGames.symImg && global.RVGames.symImg(ev.sym)) || ""; } catch (e) { sy = ""; }
    var el = document.createElement("div"); el.className = "rv-lw";
    el.innerHTML = '<div class="av">' + (ok ? "" : esc(initials(fn))) + '</div>' +
      '<div class="tx"><div class="nm">' + esc(fn) + '</div><div class="sb">🎰 ربح في LUCKY 77' + (Number(ev.inner) > 1 ? ' · x' + esc(String(ev.inner)) : '') + '</div></div>' +
      (sy ? '<img class="sy" alt="" src="' + sy + '">' : '') +
      '<div class="am"><span class="co">★</span><span>' + l77Short(Number(ev.win) || 0) + '</span></div>';
    if (ok) el.firstChild.style.backgroundImage = "url('" + photo + "')";
    return el;
  }
  /* شريط فوز TEEN PATTI / ROCKET CRASH: صورة + اسم + مبلغ (K/M) — نفس شكل شريط LUCKY 77 */
  function gbBuildGame(ev) {
    ensureL77BannerStyle();
    if (!$("rv-gm-style")) {
      var gs = document.createElement("style"); gs.id = "rv-gm-style";
      gs.textContent = "#rv-gb-layer .rv-lw .em{flex:none;font-size:28px;line-height:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}";
      document.head.appendChild(gs);
    }
    var isCrash = ev.kind === "crash";
    var fn = String(ev.fromName || "") || "مستخدم", photo = String(ev.fromPhoto || "");
    var ok = /^(https?:|data:image\/)/.test(photo) && !/['"()\\\s]/.test(photo);
    var sub = ev.kind === "rlt" ? "🎡 كسب من Roulette" : isCrash ? "🚀 ربح في ROCKET CRASH" + (Number(ev.mult) > 0 ? " · x" + esc(String(ev.mult)) : "") : "🃏 ربح في TEEN PATTI";
    var el = document.createElement("div"); el.className = "rv-lw";
    el.innerHTML = '<div class="av">' + (ok ? "" : esc(initials(fn))) + '</div>' +
      '<div class="tx"><div class="nm">' + esc(fn) + '</div><div class="sb">' + sub + '</div></div>' +
      '<div class="em">' + (isCrash ? "🚀" : ev.kind === "rlt" ? "🎡" : "🃏") + '</div>' +
      '<div class="am"><span class="co">★</span><span>' + l77Short(Number(ev.win) || 0) + '</span></div>';
    if (ok) el.firstChild.style.backgroundImage = "url('" + photo + "')";
    return el;
  }
  /* ===== شرائط مكسب هدية الحظ حسب المستوى: ×5 ×10 ×20 ×30 ×50 ×100 ×1000 — صور 3D مدمجة (WebP شفاف) + نصوص حقيقية ===== */
  var GB_TIER_MS = { 5: 4600, 10: 5000, 20: 5400, 30: 5800, 50: 6400, 100: 7400, 1000: 9400 };
  var GB_TIER_LABEL = { 5: "ربح كبير", 10: "ربح ضخم", 20: "ربح خرافي", 30: "ربح أسطوري", 50: "ميجا وين", 100: "سوبر جاكبوت", 1000: "الجاكبوت الأعظم" };
  /* [نسبة العرض/الارتفاع, مركز الصورة X%, Y%, قطر الدايرة %, يسار اللوحة %, يمينها %, أعلاها %, أسفلها %, العرض px] */
  var GB_TIER_GEO = {5:[3.4646,83.21,51.02,15.28,24.55,70.8,25.98,74.02,340],10:[3.0662,85.13,49.13,16.71,24.89,72.61,26.83,70.73,360],20:[3.0769,85.82,49.98,15.91,26.02,73.52,30.42,70.98,370],30:[3.1317,83.99,50.46,13.69,27.16,71.02,29.54,67.26,380],50:[2.8115,86.38,49.18,15.34,27.27,72.95,28.43,67.73,400],100:[3.1206,83.88,51.23,13.69,26.82,71.82,32.62,68.09,410],1000:[2.6426,82.85,52.04,13.81,24.77,71.02,36.64,67.87,430]};
  /* [لون المبلغ, لون التوهج, لون شارة ×] */
  var GB_TIER_COL = {5:["#e9e1ff","rgba(150,120,255,.9)","#8a6bff"],10:["#c8ffc4","rgba(60,255,120,.85)","#18b857"],20:["#fff0b3","rgba(255,130,30,.95)","#ff7a1a"],30:["#ffe1f6","rgba(255,60,200,.9)","#e61ea8"],50:["#e0fbff","rgba(60,210,255,.95)","#1aa8ff"],100:["#fff2a8","rgba(255,70,40,.95)","#d4151f"],1000:["#fff2a8","rgba(255,205,60,1)","#ff9d00"]};
  var GB_TIER_IMG = {
    5: "https://klwdkwd26-bot.github.io/server-server.js/rv-e29feb806e.webp",
    10: "https://klwdkwd26-bot.github.io/server-server.js/rv-2c7cd75c84.webp",
    20: "https://klwdkwd26-bot.github.io/server-server.js/rv-fb6a836dd0.webp",
    30: "https://klwdkwd26-bot.github.io/server-server.js/rv-2518b2331b.webp",
    50: "https://klwdkwd26-bot.github.io/server-server.js/rv-1159ae45af.webp",
    100: "https://klwdkwd26-bot.github.io/server-server.js/rv-4940bce64d.webp",
    1000: "https://klwdkwd26-bot.github.io/server-server.js/rv-25a691d2ee.webp"
  };
  /* شرايط ×200 و×250 و×2000 */
  GB_TIER_IMG[200] = "https://klwdkwd26-bot.github.io/server-server.js/rv-45bfee8fb6.webp"; GB_TIER_GEO[200] = [2.9793, 76.63, 53.73, 17.74, 19.7, 65.37, 46.96, 71.82, 410]; GB_TIER_COL[200] = ["#fff0a8","rgba(60,255,120,.9)","#0f9d4a"]; GB_TIER_MS[200] = 5200;
  GB_TIER_IMG[250] = "https://klwdkwd26-bot.github.io/server-server.js/rv-fa46477f95.webp"; GB_TIER_GEO[250] = [2.9889, 81.46, 54.36, 17.93, 23.26, 69.74, 52.91, 75.48, 420]; GB_TIER_COL[250] = ["#ffe1ff","rgba(200,80,255,.95)","#a32be0"]; GB_TIER_MS[250] = 5200;
  GB_TIER_IMG[2000] = "https://klwdkwd26-bot.github.io/server-server.js/rv-8617b43137.webp"; GB_TIER_GEO[2000] = [2.9986, 81.96, 57.95, 14.77, 22.09, 71.22, 49.79, 71.92, 440]; GB_TIER_COL[2000] = ["#fff2a8","rgba(255,80,30,1)","#e0201a"]; GB_TIER_MS[2000] = 11000;
  Object.assign(GB_TIER_LABEL, { 200: "جاكبوت ذهبي", 250: "جاكبوت ملكي", 2000: "الجاكبوت الخارق" });
  function ensureTierBannerStyle() {
    if ($("rv-tb-style")) return;
    var st = document.createElement("style"); st.id = "rv-tb-style";
    st.textContent = "#rv-gb-layer .rv-tb{position:relative;flex:none;width:min(98vw,var(--w));aspect-ratio:var(--r);container-type:inline-size;direction:rtl;will-change:transform}" +
      "#rv-gb-layer .rv-tb .av{position:absolute;z-index:0;aspect-ratio:1/1;border-radius:50%;transform:translate(-50%,-50%);background:#2a0766 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:5cqw}" +
      "#rv-gb-layer .rv-tb .bg{position:absolute;inset:0;width:100%;height:100%;z-index:1;display:block;pointer-events:none;filter:drop-shadow(0 0 9px var(--gl))}" +
      "@keyframes rvTbPop{0%{transform:scale(.2) rotate(-14deg);opacity:0}60%{transform:scale(1.3) rotate(4deg);opacity:1}100%{transform:scale(1) rotate(0)}}" +
      "#rv-gb-layer .rv-tb .pl{position:absolute;z-index:2;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4cqw;color:#fff;overflow:hidden;text-align:center}" +
      "#rv-gb-layer .rv-tb .nm{display:flex;align-items:baseline;justify-content:center;gap:1cqw;max-width:100%;font-weight:900;font-size:3.3cqw;line-height:1.2;text-shadow:0 1px 3px #000,0 0 6px #000}" +
      "#rv-gb-layer .rv-tb .nm b{min-width:0;unicode-bidi:plaintext;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      "#rv-gb-layer .rv-tb .nm i{flex:none;font-style:normal;white-space:nowrap;color:var(--ac);font-size:2.9cqw}" +
      "#rv-gb-layer .rv-tb .rw{display:flex;align-items:center;justify-content:center;gap:1.6cqw;direction:ltr}" +
      "#rv-gb-layer .rv-tb .x{flex:none;font-weight:900;font-size:3.9cqw;font-style:italic;line-height:1;padding:.7cqw 1.7cqw;border-radius:1.4cqw;color:#fff;background:linear-gradient(160deg,var(--bx),#0006);border:.4cqw solid #fff7;text-shadow:0 1px 2px #000;box-shadow:0 1px 5px #000a;animation:rvTbPop .6s cubic-bezier(.2,1.4,.4,1) .25s both}" +
      "#rv-gb-layer .rv-tb .am{display:flex;align-items:center;gap:1.2cqw;font-weight:900;font-size:6.6cqw;line-height:1;color:var(--ac);text-shadow:0 1px 3px #000,0 0 8px var(--gl)}" +
      "#rv-gb-layer .rv-tb .co{flex:none;width:5.4cqw;height:5.4cqw;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff4b0,#f5b400 60%,#b97800);box-shadow:0 1px 3px #000a;display:grid;place-items:center;font-size:2.8cqw;color:#a15d00}";
    st.textContent += "#rv-gb-layer .rv-tb.t200 .pl,#rv-gb-layer .rv-tb.t250 .pl,#rv-gb-layer .rv-tb.t2000 .pl{gap:0}#rv-gb-layer .rv-tb.t200 .nm,#rv-gb-layer .rv-tb.t250 .nm,#rv-gb-layer .rv-tb.t2000 .nm{font-size:2.5cqw;line-height:1.15}#rv-gb-layer .rv-tb.t200 .nm i,#rv-gb-layer .rv-tb.t250 .nm i,#rv-gb-layer .rv-tb.t2000 .nm i{font-size:2.2cqw}#rv-gb-layer .rv-tb.t200 .x,#rv-gb-layer .rv-tb.t250 .x,#rv-gb-layer .rv-tb.t2000 .x{font-size:2.6cqw;padding:.5cqw 1.2cqw;border-width:.25cqw}#rv-gb-layer .rv-tb.t200 .am,#rv-gb-layer .rv-tb.t250 .am,#rv-gb-layer .rv-tb.t2000 .am{font-size:4.2cqw}";
    document.head.appendChild(st);
  }
  function gbTierFmt(n) { return n >= 1e6 ? l77Short(n) : fmtCoins(n); }
  function gbCountUp(sp, to, ms) {
    var t0 = null;
    function f(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      sp.textContent = gbTierFmt(p < 1 ? Math.floor(to * e) : to);
      if (p < 1 && sp.isConnected !== false) requestAnimationFrame(f);
    }
    setTimeout(function () { requestAnimationFrame(f); }, 300);
  }
  function gbBuildTier(ev) {
    ensureTierBannerStyle();
    var tier = Number(ev.tier) || 5; if (!GB_TIER_GEO[tier]) tier = 5;
    var g = GB_TIER_GEO[tier], c = GB_TIER_COL[tier];
    var fu = (ev.from && resolveLiveUser(ev.from)) || {};
    var fn = ev.fromName || fu.name || "مستخدم", photo = String(ev.fromPhoto || fu.photo || "");
    var ok = /^(https?:|data:image\/)/.test(photo) && !/['"()\\\s]/.test(photo);
    var win = Number(ev.win) || 0;
    var el = document.createElement("div"); el.className = "rv-tb t" + tier;
    el.style.cssText = "--w:" + g[8] + "px;--r:" + g[0] + ";--ac:" + c[0] + ";--gl:" + c[1] + ";--bx:" + c[2];
    el.innerHTML = '<div class="av" style="left:' + g[1] + '%;top:' + g[2] + '%;width:' + (g[3] * 1.05).toFixed(2) + '%">' + (ok ? "" : esc(initials(fn))) + '</div>' +
      '<img class="bg" alt="" decoding="async" src="' + blobUrl(GB_TIER_IMG[tier]) + '">' +
      '<div class="pl" style="left:' + (g[4] + 1.2) + '%;width:' + (g[5] - g[4] - 2.4).toFixed(2) + '%;top:' + g[6] + '%;height:' + (g[7] - g[6]).toFixed(2) + '%">' +
      '<div class="nm"><b>' + esc(fn) + '</b><i>· ' + GB_TIER_LABEL[tier] + '</i></div>' +
      '<div class="rw"><div class="x">×' + tier + '</div><div class="am"><span class="co">★</span><span class="v">' + gbTierFmt(win) + '</span></div></div></div>';
    if (ok) el.querySelector(".av").style.backgroundImage = "url('" + photo + "')";
    try { var vv = el.querySelector(".v"); if (vv && vv.animate) setTimeout(function () { vv.animate([{ transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" }); }, 450); } catch (e) { /* */ }
    return el;
  }
  function rvProCardCss() {
    if (document.getElementById('rv-pro-card')) return;
    var st = document.createElement('style'); st.id = 'rv-pro-card';
    st.textContent = "#gx-grid .gx-it{position:relative;isolation:isolate;overflow:hidden;padding-top:18px;border:1.5px solid transparent;background:radial-gradient(80% 55% at 50% 30%,rgba(122,76,255,.45),transparent 70%) padding-box,linear-gradient(165deg,#1d1240,#0b0718) padding-box,linear-gradient(140deg,#fff0b0,#c8912a 28%,#4a2c86 52%,#35d6ff 76%,#ffe08a) border-box}" +
      "#gx-grid .gx-it.pro::after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(115deg,transparent 42%,rgba(255,244,200,.22) 50%,transparent 58%);transform:translateX(-120%);animation:gxsheen 3.6s ease-in-out infinite}" +
      "#gx-grid{grid-auto-rows:max-content}" +
      "@keyframes gxsheen{55%,100%{transform:translateX(120%)}}" +
      "#gx-grid .gx-it.sel{border-width:2.5px;box-shadow:0 0 16px rgba(255,200,70,.6)}" +
      "#gx-grid .gx-it .gx-ic{filter:drop-shadow(0 5px 8px rgba(255,190,60,.45))}" +
      ".gx-pb{position:absolute;top:0;left:0;padding:2px 8px;border-radius:0 0 10px 0;background:linear-gradient(180deg,#fff1b5,#d99a26);color:#2a1600;font-weight:900;font-size:11px;direction:ltr}" +
      ".gx-pd{position:absolute;top:4px;right:6px;font-size:9px;font-weight:800;color:#8fe8ff}" +
      "@media (prefers-reduced-motion:reduce){#gx-grid .gx-it.pro::after{animation:none;display:none}}";
    document.head.appendChild(st);
  }
  function rvProCss() {
    if (document.getElementById("rv-pro-css")) return;
    var st = document.createElement("style"); st.id = "rv-pro-css";
    st.textContent = "#rv-combo.pro{filter:drop-shadow(0 0 10px #29e0ff) drop-shadow(0 0 22px #b04cff)}#rv-combo.pro .orb{background:conic-gradient(#29e0ff,#b04cff,#ffd23f,#29e0ff)!important}#rv-combo.pro::before{content:'💎 PRO';position:absolute;top:-18px;left:50%;transform:translateX(-50%);font:900 13px sans-serif;color:#ffd23f;text-shadow:0 0 6px #000}.gb-pro{filter:hue-rotate(150deg) saturate(1.5) drop-shadow(0 0 12px #29e0ff)}.gb-pro::after{content:'💎 الحظ Pro';position:absolute;top:-12px;right:16px;background:#16063a;border:1px solid #29e0ff;border-radius:12px;padding:1px 10px;font-weight:900;font-size:12px;color:#fff}";
    document.head.appendChild(st);
  }
  function gbBuild(ev) {
    var node = gbBuildBase(ev);
    if (ev && ev.pro && node && node.classList) { rvProCss(); node.classList.add("gb-pro"); }
    return node;
  }
  function gbBuildBase(ev) {
    if (ev && !ev.kind && Number(ev.win) > 0 && Number(ev.tier) > 0) return gbBuildTier(ev);
    if (ev && (ev.kind === "tpt" || ev.kind === "crash" || ev.kind === "rlt")) return gbBuildGame(ev);
    if (ev && ev.kind === "l77") return gbBuildL77(ev);
    var fu = (ev.from && resolveLiveUser(ev.from)) || {};
    var fn = ev.fromName || fu.name || "مستخدم", photo = String(ev.fromPhoto || fu.photo || "");
    var ok = /^(https?:|data:image\/)/.test(photo) && !/['"()\\\s]/.test(photo);
    var wins = Number(ev.wins) || 1;
    var el = document.createElement("div"); el.className = "rv-wb";
    var qty = Math.max(1, Number(ev.qty) || 1);
    var line1, line2;
    if (Number(ev.win) > 0) {
      line1 = '<b>' + esc(fn) + '</b> أرسل ' + esc(ev.n || "هدية حظ");
      line2 = 'وكسب <b>' + fmtCoins(Number(ev.win)) + '</b> عملة' + (wins > 1 ? ' · فاز ' + wins + ' مرات' : '');
    } else {
      line1 = '<b>' + esc(fn) + '</b> أرسل ' + esc(ev.n || "هدية") + (qty > 1 ? ' ×' + qty : '') + (ev.toName ? ' إلى <b>' + esc(ev.toName) + '</b>' : '');
      line2 = 'بقيمة <b>' + fmtCoins((Number(ev.p) || 0) * qty) + '</b> عملة';
    }
    el.innerHTML = '<div class="av">' + (ok ? "" : esc(initials(fn))) + '</div><div class="tx"><div>' + line1 + '</div><div>' + line2 + '</div></div>';
    if (ok) el.firstChild.style.backgroundImage = "url('" + photo + "')";
    return el;
  }
  function gbNext() {
    if (gbBusy || !gbQueue.length) return;
    gbBusy = true;
    var ev = gbQueue.shift(), done = false, layer, el;
    try {
      ensureGiftBannerStyle();
      layer = $("rv-gb-layer");
      if (!layer) { layer = document.createElement("div"); layer.id = "rv-gb-layer"; document.body.appendChild(layer); }
      el = gbBuild(ev); layer.appendChild(el);
      if (Number(ev.win) > 0) playWinSound(); /* الشريط ظهر = صوت المكسب */
    } catch (e) { /* خطأ في شريط واحد ما يوقفش الباقي */
      try { console.error("[giftBanner] build failed", e); } catch (x) { /* */ }
      gbBusy = false; setTimeout(gbNext, 150); return;
    }
    function end() { if (done) return; done = true; if (el.parentNode) el.parentNode.removeChild(el); gbBusy = false; setTimeout(gbNext, 150); }
    if (!el.animate) { setTimeout(end, 2000); return; }
    /* دخول من الشمال 0.6ث ← وقوف 2ث ← خروج من اليمين 0.6ث */
    var dur = (!ev.kind && Number(ev.win) > 0 && GB_TIER_MS[Number(ev.tier)]) || 3200;
    if (gbQueue.length > 1) dur = Math.min(dur, 2000); /* في طابور = نعرض أسرع */
    var fin = Math.min(.3, 600 / dur);
    var a = el.animate([
      { transform: "translateX(-110vw)", easing: "cubic-bezier(.16,1,.3,1)" },
      { transform: "translateX(0)", offset: fin },
      { transform: "translateX(0)", offset: 1 - fin, easing: "cubic-bezier(.7,0,.84,0)" },
      { transform: "translateX(110vw)" }
    ], { duration: dur, fill: "both" });
    a.onfinish = end; setTimeout(end, dur + 400);
  }
  /* data: URI كبير (~200KB) بيتحوّل لـ blob URL مرة واحدة ويتخبّأ — من غير ما المتصفح يعيد قراءته/فك تشفيره مع كل ضغطة كومبو */
  var BLOB_URLS;
  function blobUrl(src) {
    if (!BLOB_URLS) BLOB_URLS = {};
    var u = BLOB_URLS[src]; if (u) return u;
    try {
      var i0 = src.indexOf(","), mt = /^data:([^;,]+)/.exec(src), bin = atob(src.slice(i0 + 1)), n = bin.length, ar = new Uint8Array(n), k;
      for (k = 0; k < n; k++) ar[k] = bin.charCodeAt(k);
      u = URL.createObjectURL(new Blob([ar], { type: mt ? mt[1] : "image/webp" }));
    } catch (e) { u = src; }
    return (BLOB_URLS[src] = u);
  }
  /* مكسب ×5 فما فوق حصل في غرفة تانية → كارت محلي (ليس بيتخزن) في شات الغرفة الذي أنا فيها. نفس الغرفة بتاخده من رسايلها. */
  function lwLocalAdd(ev) {
    try {
      if (!ev || ev.kind || ev.small || !(Number(ev.win) > 0) || !(Number(ev.tier) > 0) || !UI.roomId) return;
      if (String(ev.roomId || "") === String(UI.roomId)) return;
      if (!Array.isArray(UI.lwLocal)) UI.lwLocal = [];
      UI.lwLocal.push({ key: "lw" + (ev.k || Date.now()), lw: 1, type: "gift", rid: String(ev.roomId || ""), uid: ev.from || "", from: ev.from || "", nm: ev.fromName || "", tier: Number(ev.tier), win: Number(ev.win), cost: (Number(ev.p) || 0) * Math.max(1, Number(ev.uq) || Number(ev.qty) || 1), seats: 1, t: Date.now() });
      if (UI.lwLocal.length > 20) UI.lwLocal.shift();
      renderRoomChat();
    } catch (e) { /* */ }
  }
  /* 🏆 بانر فايز الألعاب: تحت الشاشة، صورة اللعبة + اسم المستخدم، لكل المستخدمين */
  var GW_ID = { l77: "lucky77", gdl: "greedylion", tpt: "teenpatti", crash: "crash" };
  var gwQueue = [], gwBusy = false;
  function gwNext() {
    if (gwBusy || !gwQueue.length) return;
    gwBusy = true;
    var ev = gwQueue.shift();
    if (!$("rv-gw-style")) {
      var st = document.createElement("style"); st.id = "rv-gw-style";
      st.textContent = "#rv-gw{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 78px);z-index:100000;pointer-events:none;display:flex;justify-content:center}" +
        "#rv-gw .b{position:relative;width:min(98vw,460px);aspect-ratio:2172/724;container-type:inline-size;background:url(./win-banner.webp) center/100% 100% no-repeat}" +
        "#rv-gw .g{position:absolute;left:81%;top:37%;width:13.4%;height:38%;display:grid;place-items:center;overflow:hidden;border-radius:18%;background:#2a0766;font-size:7cqw}" +
        "#rv-gw .g img{width:100%;height:100%;object-fit:cover}" +
        "#rv-gw .n{position:absolute;left:27%;width:48%;top:54%;height:24%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:5cqw;text-shadow:0 1px 3px #000}" +
        "#rv-gw .n b{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;unicode-bidi:plaintext}";
      document.head.appendChild(st);
    }
    var layer = $("rv-gw");
    if (!layer) { layer = document.createElement("div"); layer.id = "rv-gw"; document.body.appendChild(layer); }
    var el = document.createElement("div"); el.className = "b";
    el.innerHTML = '<div class="g">🎮</div><div class="n"><b>' + esc(String(ev.fromName || "") || "مستخدم") + '</b></div>';
    var icon = global.RVGames && global.RVGames.icon ? global.RVGames.icon(GW_ID[ev.kind]) : "";
    if (icon) { var im = document.createElement("img"); im.alt = ""; im.src = icon; el.firstChild.textContent = ""; el.firstChild.appendChild(im); }
    layer.appendChild(el);
    playWinSound();
    if (el.animate) el.animate([{ transform: "translateX(-110vw)" }, { transform: "translateX(0)", offset: 0.15 }, { transform: "translateX(0)", offset: 0.85 }, { transform: "translateX(110vw)" }], { duration: 4000, fill: "both", easing: "ease-in-out" });
    setTimeout(function () { el.remove(); gwBusy = false; setTimeout(gwNext, 150); }, 4000);
  }
  function queueGiftBanner(ev) {
    var isWin = !!ev && Number(ev.win) > 0;
    var isGift = !!ev && !ev.kind && ev.win == null && !!ev.giftId && Number(ev.p) > 0; /* هدية عادية */
    if (!isWin && !isGift) return;
    var key = ev.k || ((ev.from || "") + ">" + (ev.to || "") + ":" + (ev.giftId || ev.gid || "") + ":" + (ev.t || ""));
    if (gbSeen[key]) return; gbSeen[key] = 1;
    /* منع تكرار نفس الهدية (السيرفر + الكلاينت بيكتبوا نفس الحدث): نفس المرسل/المستلم/الهدية خلال 4 ثواني = شريط واحد */
    var sig = (ev.from || "") + ">" + (ev.to || "") + ":" + (ev.giftId || ev.gid || "") + ":" + Number(ev.win), tn = Date.now();
    var prev = gbSeen["sig:" + sig], fromApp = !!ev.c; /* نسخة السيرفر ممكن توصل متأخرة */
    if (isWin) { /* نسخة التطبيق ونسخة السيرفر لنفس المكسب = شريط واحد، وكل مكسب جديد يظهر */
      if (!prev || tn - prev.t > 15000) prev = { a: 0, s: 0 };
      var mine = fromApp ? "a" : "s", other = fromApp ? "s" : "a";
      prev[mine]++; prev.t = tn; gbSeen["sig:" + sig] = prev;
      if (prev[mine] <= prev[other]) return;
    } else {
      if (prev && tn - prev.t < (prev.app !== fromApp ? 15000 : 1500)) return;
      gbSeen["sig:" + sig] = { t: tn, app: fromApp };
    }
    lwLocalAdd(ev); /* كارت المكسب يظهر في شات أي غرفة مفتوحة، ليس بس غرفة الفايز */
    if (!winBannerOn()) return; /* المستخدم قفل الشريط العلوي */
    if (GW_ID[ev.kind]) { if (gwQueue.length >= 8) gwQueue.shift(); gwQueue.push(ev); gwNext(); return; }
    if (gbQueue.length >= 40) { var si = gbQueue.findIndex(function (q) { return q.small; }); gbQueue.splice(Math.max(0, si), 1); } /* الزحمة: الصغير يتشال الأول */ /* منع التكدس */
    if (!ev.kind && Number(ev.tier) >= 100) gbQueue.unshift(ev); else gbQueue.push(ev);
    gbNext();
  }
  /* تسخين صور شرائط المستويات في الخلفية (تحويل + فك تشفير مرة واحدة، صورة كل 400ms) لكي أول ظهور لأي مستوى (خصوصاً ×1000) ما يهنّجش */
  var gbWarmed = false, GB_WARM = [];
  function warmTierImgs() {
    if (gbWarmed) return; gbWarmed = true;
    var ks = Object.keys(GB_TIER_IMG), i = 0;
    (function nx() {
      if (i >= ks.length) return;
      var im = new Image(); im.decoding = "async"; im.src = blobUrl(GB_TIER_IMG[ks[i++]]); GB_WARM.push(im);
      try { if (im.decode) im.decode().catch(function () { /* */ }); } catch (e) { /* */ }
      setTimeout(nx, 400);
    })();
  }
  function attachGiftBanner() {
    setTimeout(warmTierImgs, 5000);
    offDb("giftBanner");
    if (!cloud.on || !cloud.db) return;
    var q = cloud.db.ref("giftBanners").limitToLast(10), ready = false, offset = 0;
    onDb("giftBanner", cloud.db.ref(".info/serverTimeOffset"), "value", function (s) { offset = Number(s.val()) || 0; });
    onDb("giftBanner", q, "child_added", function (snap) {
      if (!ready) return;
      var ev = snap.val(); if (!ev) return;
      if (typeof ev.t === "number" && Math.abs(Date.now() + offset - ev.t) > 90000) return; /* حدث قديم */
      ev.k = snap.key;
      if (ev.kind === "rlt") setTimeout(function () { queueGiftBanner(ev); }, 6000); /* بعد ما العجلة تقف */
      else queueGiftBanner(ev);
    }, function (er) { try { console.error("[giftBanner] read refused — check Firebase rules for giftBanners", er); } catch (x) { /* */ } });
    q.once("value").then(function () { ready = true; }).catch(function () { ready = true; });
  }
  /* ===================================================================
   * دخولية الغرفة (Room Entrance FX) — شاشة كاملة 5 ثواني + صوت لما أي مستخدم يدخل الغرفة
   * - البيانات بتيجي من لوحة التحكم (تبويب 🚗 الدخوليات) وبتتخزن في app_settings:
   *     app_settings/entrances/{id}        = { id, name, imageUrl, soundUrl, durationSec, active }
   *     app_settings/entranceGrants/{uid}  = { entranceId, expiresAt }   (دخولية خاصة بمستخدم)
   *     app_settings/defaultEntrance       = "builtin" | {id} | "none"
   * - لو لا يوجد إعداد: بتشتغل العربية الأساسية من ./assets/room-entry-car.gif و .mp3
   * - بتظهر لكل الذي في الغرفة من غير أي كتابة جديدة في Firebase (بنسمع على rooms/{id}/listeners)
   * =================================================================== */
  /* الدخولية الأساسية: صورة من Cloudinary + صوت مدمج جوه الملف */
  var EF_CAR_IMG = "https://res.cloudinary.com/plxoihz0/image/upload/v1796174947/file_000000003afc82108c10296724824e61.gif";
  var EF_CAR_SND = "data:audio/mpeg;base64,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aKOPgHDQsKhkyLC+WCQqK1ihI1FW/1CqahdMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7csS1A9IBbtCmJNFAAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
  var EF_BUILTIN = { id: "builtin", imageUrl: EF_CAR_IMG, soundUrl: EF_CAR_SND, durationSec: 5 };
  var EF_FALLBACK_MS = 5000, EF_DEDUPE_MS = 10000, EF_QUEUE_MAX = 4, EF_IMG_WAIT_MS = 7000, EF_VID_WAIT_MS = 12000;
  var efQueue = [], efActive = 0, efLast = {}, efTok = 0, efAudio = null, efAudioUnlocked = false, efTimer = null;
  function efOkUrl(u) { u = String(u || ""); return /^(https:\/\/|\.\/|data:image\/)/.test(u); }
  /* 🎬 دخولية فيديو: mp4 / webm / mov (أو أي رابط Cloudinary تحت /video/upload/) */
  function efIsVid(u) { u = String(u || ""); return /\.(mp4|webm|mov|m4v)(\?[^#]*)?(#.*)?$/i.test(u) || /^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//i.test(u); }
  /* صورة مصغّرة خفيفة لفيديو Cloudinary (إطار أول ثانية كـ jpg صغير) — من غير ما نشغّل فيديو في القوائم لكي الموبايل ما يتقلش */
  function efThumbUrl(url) {
    var m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+?)\.(mp4|webm|mov|m4v)(\?[^#]*)?(#.*)?$/i.exec(String(url || ""));
    return m ? m[1] + "so_0,w_240,c_limit,q_auto/" + m[2] + ".jpg" : "";
  }
  /* 🎁 هدايا فيديو (mp4): مصدر صورة مصغّرة للقوائم + صوت مستخرج من نفس الفيديو (Cloudinary بيحوّل الامتداد لـ mp3) */
  function gImg(u) { u = String(u || ""); return efIsVid(u) ? (efThumbUrl(u) || "") : u; }
  function gVidAudioUrl(u) { var m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/.+?)\.(mp4|webm|mov|m4v)(\?[^#]*)?(#.*)?$/i.exec(String(u || "")); return m ? m[1] + ".mp3" : ""; }
  /* نسخة صغيرة من صورة الهدية (Cloudinary) للقوائم والطيران بدل الملف الأصلي التقيل */
  function gSmall(u) { return gImg(u).replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/)/, "$1c_limit,w_200,q_auto,f_auto/$2"); }
  function efMediaHTML(url, cls, alt) {
    if (efIsVid(url)) {
      var t = efThumbUrl(url);
      return '<span style="position:absolute;inset:0;display:grid;place-items:center;font-size:38px;opacity:.85">🎬</span>' +
        (t ? '<img class="' + cls + '" src="' + esc(t) + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">' :
          /* فيديو محلي بلا صورة مصغّرة: نعرض الفيديو نفسه بدون صوت */
          '<video class="' + cls + '" src="' + esc(url) + '" autoplay loop muted playsinline preload="metadata" style="position:relative;width:100%;height:100%;object-fit:contain;pointer-events:none"></video>');
    }
    return '<img class="' + cls + '" src="' + esc(url) + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async">';
  }
  function efNorm(e) {
    var s = Number(e && e.durationSec); if (!(s >= 3)) s = 5; if (s > 15) s = 15;
    var mode = String(e.mode || ""); if (["full", "fit", "side", "classic"].indexOf(mode) < 0) mode = "classic";
    var op = Number(e.opacity); if (!(op >= 20 && op <= 100)) op = 100;
    var dim = Number(e.bgDim); if (!(dim >= 0 && dim <= 100)) dim = 0;
    var size = Number(e.size); if (!(size >= 25 && size <= 90)) size = 55;
    var side = String(e.side || "") === "left" ? "left" : "right";
    return { id: String(e.id || ""), imageUrl: String(e.imageUrl || ""), soundUrl: efOkUrl(e.soundUrl) ? String(e.soundUrl) : "", durationSec: s,
      mode: mode, opacity: op, bgDim: dim, size: size, side: side };
  }
  /* إعدادات العرض (الشكل/الشفافية/الحجم) بتتقرا دايماً من الكتالوج الحي لكي تعديلات لوحة التحكم تسري على الكل فوراً */
  function efDisp(live) { live = live || {}; return { mode: live.mode, opacity: live.opacity, bgDim: live.bgDim, size: live.size, side: live.side }; }
  /* يحدد الدخولية الخاصة بمستخدم: (0) الذي فعّلها من الحقيبة (1) المهداة له قديماً من الأدمن (2) الافتراضية من لوحة التحكم (3) العربية الأساسية */
  function efResolve(uid) {
    var st = (S && S.appSettings) || {}, cat = (st.entrances && typeof st.entrances === "object") ? st.entrances : {};
    var grants = (st.entranceGrants && typeof st.entranceGrants === "object") ? st.entranceGrants : {};
    /* (0) الدخولية الذي المستخدم فعّلها بنفسه من الحقيبة (مشتراة أو مهداة) */
    var ae = (resolveLiveUser(uid) || {}).activeEntrance;
    if (ae && ae.id && efOkUrl(ae.imageUrl) && (!Number(ae.expiresAt) || Number(ae.expiresAt) > Date.now())) return efNorm(Object.assign({}, ae, cat[ae.id] ? efDisp(cat[ae.id]) : {}));
    var g = grants[uid];
    if (g && g.entranceId && (!Number(g.expiresAt) || Number(g.expiresAt) > Date.now())) {
      if (g.entranceId === "builtin") return EF_BUILTIN;
      var ge = cat[g.entranceId];
      if (ge && ge.active !== false && efOkUrl(ge.imageUrl)) return efNorm(Object.assign({ id: g.entranceId }, ge));
    }
    var d = st.defaultEntrance;
    if (d === "none") return null;
    if (d && d !== "builtin") {
      var de = cat[d];
      if (de && de.active !== false && efOkUrl(de.imageUrl)) return efNorm(Object.assign({ id: d }, de));
    }
    return EF_BUILTIN;
  }
  function ensureEntryFxStyle() {
    if ($("rv-ef-style")) return;
    var st = document.createElement("style"); st.id = "rv-ef-style";
    st.textContent =
      "#rv-ef-layer{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;pointer-events:none;overflow:hidden}" +
      ".rv-ef{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;direction:rtl}" +
      ".rv-ef-bg{position:absolute;left:0;top:0;right:0;bottom:0;background:radial-gradient(ellipse at 50% 46%,rgba(46,28,8,.55) 0%,rgba(12,7,2,.80) 55%,rgba(0,0,0,.90) 100%);opacity:0;animation:rvEfBg var(--ms) linear both}" +
      ".rv-ef-stage{position:relative;width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;padding:0 10px;box-sizing:border-box}" +
      ".rv-ef-fly{position:relative;width:min(96vw,640px);will-change:transform,opacity,filter;animation:rvEfCar var(--ms) both}" +
      ".rv-ef-glow{position:absolute;left:10%;right:10%;bottom:4%;height:16%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(255,190,70,.75) 0%,rgba(255,160,30,.25) 48%,rgba(255,160,30,0) 75%);filter:blur(10px);animation:rvEfGlow 1.4s ease-in-out infinite}" +
      ".rv-ef-car{position:relative;display:block;width:100%;height:auto;max-height:48vh;object-fit:contain;filter:drop-shadow(0 18px 22px rgba(0,0,0,.6)) drop-shadow(0 0 22px rgba(255,180,60,.35))}" +
      ".rv-ef-emoji{position:relative;text-align:center;font-size:min(34vw,170px);line-height:1.1}" +
      ".rv-ef-user{position:relative;display:flex;align-items:center;gap:12px;max-width:92vw;padding:8px 14px 8px 24px;border-radius:999px;border:1px solid rgba(255,208,96,.85);" +
      "background:linear-gradient(135deg,rgba(18,12,3,.94),rgba(66,44,10,.94));box-shadow:0 10px 26px rgba(0,0,0,.6),0 0 22px rgba(255,190,60,.40),inset 0 1px 0 rgba(255,255,255,.12);animation:rvEfUser var(--ms) both}" +
      ".rv-ef-av{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid #f6c443;background:#2a1c06 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#ffe9a8;font-weight:900;font-size:17px;overflow:hidden}" +
      ".rv-ef-copy{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:right}" +
      ".rv-ef-copy b{max-width:60vw;font-size:clamp(16px,4.4vw,22px);font-weight:900;line-height:1.2;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px rgba(0,0,0,.9)}" +
      ".rv-ef-copy span{font-size:13px;font-weight:800;color:#ffd96b;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.9)}" +
      "@keyframes rvEfBg{0%{opacity:0}9%{opacity:1}88%{opacity:1}100%{opacity:0}}" +
      "@keyframes rvEfCar{0%{opacity:0;transform:translateX(125%) scale(.86);filter:blur(12px);animation-timing-function:cubic-bezier(.16,.84,.3,1)}" +
      "12%{opacity:1;transform:translateX(0) scale(1.04);filter:blur(0);animation-timing-function:ease-out}" +
      "17%{opacity:1;transform:translateX(0) scale(1);filter:blur(0);animation-timing-function:linear}" +
      "50%{opacity:1;transform:translateX(-.8%) translateY(-4px) scale(1.005);filter:blur(0);animation-timing-function:linear}" +
      "80%{opacity:1;transform:translateX(0) translateY(0) scale(1);filter:blur(0);animation-timing-function:cubic-bezier(.5,0,.9,.4)}" +
      "100%{opacity:0;transform:translateX(-125%) scale(.92);filter:blur(10px)}}" +
      "@keyframes rvEfUser{0%,11%{opacity:0;transform:translateY(16px) scale(.92)}20%{opacity:1;transform:translateY(0) scale(1)}82%{opacity:1;transform:translateY(0) scale(1)}95%,100%{opacity:0;transform:translateY(8px) scale(.96)}}" +
      "@keyframes rvEfGlow{0%,100%{opacity:.5}50%{opacity:1}}" +
      "@keyframes rvEfFade{0%{opacity:0}10%{opacity:1}88%{opacity:1}100%{opacity:0}}" +
      ".rv-ef-car{opacity:var(--op,1)}.rv-ef-emoji{opacity:var(--op,1)}video.rv-ef-car{filter:none!important;background:transparent}" +
      "video.rv-ef-car::-webkit-media-controls,video.rv-ef-car::-webkit-media-controls-start-playback-button,video.rv-ef-car::-webkit-media-controls-overlay-play-button,video.rv-ef-car::-webkit-media-controls-panel{display:none!important;-webkit-appearance:none;opacity:0!important}" +
      /* ملء الشاشة (full = قص يملى الشاشة، fit = الصورة كاملة بدون قص) */
      ".rv-ef.m-full .rv-ef-stage,.rv-ef.m-fit .rv-ef-stage{position:absolute;left:0;top:0;right:0;bottom:0;width:auto;padding:0 10px calc(env(safe-area-inset-bottom,0px) + 12%);justify-content:flex-end;gap:0}" +
      ".rv-ef.m-full .rv-ef-fly,.rv-ef.m-fit .rv-ef-fly{position:absolute;left:0;top:0;right:0;bottom:0;width:auto;animation:rvEfFull var(--ms) both}" +
      ".rv-ef.m-full .rv-ef-glow,.rv-ef.m-fit .rv-ef-glow,.rv-ef.m-side .rv-ef-glow{display:none}" +
      ".rv-ef.m-full .rv-ef-car,.rv-ef.m-fit .rv-ef-car{position:absolute;left:0;top:0;width:100%;height:100%;max-height:none;filter:none}" +
      ".rv-ef.m-full .rv-ef-car{object-fit:cover}.rv-ef.m-fit .rv-ef-car{object-fit:contain}" +
      ".rv-ef.m-full .rv-ef-emoji,.rv-ef.m-fit .rv-ef-emoji{position:absolute;left:0;right:0;top:36%}" +
      ".rv-ef.m-full .rv-ef-user,.rv-ef.m-fit .rv-ef-user{position:relative;z-index:2}" +
      /* صغيرة من الجانب */
      ".rv-ef.m-side .rv-ef-stage{position:absolute;top:30%;width:auto;padding:0;gap:8px;align-items:center}" +
      ".rv-ef.m-side.s-right .rv-ef-stage{right:2vw;animation:rvEfSideR var(--ms) both}" +
      ".rv-ef.m-side.s-left .rv-ef-stage{left:2vw;animation:rvEfSideL var(--ms) both}" +
      ".rv-ef.m-side .rv-ef-fly{width:var(--sz,55vw);animation:none}" +
      ".rv-ef.m-side .rv-ef-car{max-height:36vh;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35))}" +
      ".rv-ef.m-side .rv-ef-emoji{font-size:min(22vw,110px)}" +
      ".rv-ef.m-side .rv-ef-user{animation:none;transform:none;padding:5px 12px 5px 18px;gap:8px;max-width:var(--sz,55vw)}" +
      ".rv-ef.m-side .rv-ef-av{width:34px;height:34px;font-size:13px}" +
      ".rv-ef.m-side .rv-ef-copy b{max-width:36vw;font-size:clamp(13px,3.6vw,17px)}.rv-ef.m-side .rv-ef-copy span{font-size:11px}" +
      "@keyframes rvEfFull{0%{opacity:0;transform:scale(1.06)}10%{opacity:1;transform:scale(1)}86%{opacity:1;transform:scale(1.02)}100%{opacity:0;transform:scale(1.04)}}" +
      "@keyframes rvEfSideR{0%{opacity:0;transform:translateX(125%)}14%{opacity:1;transform:translateX(0)}84%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(125%)}}" +
      "@keyframes rvEfSideL{0%{opacity:0;transform:translateX(-125%)}14%{opacity:1;transform:translateX(0)}84%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(-125%)}}" +
      "@media (prefers-reduced-motion:reduce){.rv-ef-fly,.rv-ef-user{animation-name:rvEfFade}.rv-ef-glow{animation:none}.rv-ef.m-full .rv-ef-fly,.rv-ef.m-fit .rv-ef-fly{animation-name:rvEfFade}.rv-ef.m-side .rv-ef-stage{animation-name:rvEfFade!important}}";
    document.head.appendChild(st);
  }
  function efBuild(uid, imgUrl, ms, fx) {
    var u = resolveLiveUser(uid) || {}, nm = u.name || "مستخدم جديد", photo = u.photo || "";
    var hasPhoto = /^(https?:|data:image\/)/.test(String(photo));
    fx = fx || {};
    /* دخولية الفيديو دائماً بملء الشاشة */
    if (imgUrl && efIsVid(imgUrl)) fx = { mode: "full", opacity: 100, bgDim: 0 };
    var mode = fx.mode || "classic";
    var el = document.createElement("div"); el.className = "rv-ef m-" + mode + (mode === "side" ? " s-" + (fx.side === "left" ? "left" : "right") : ""); el.style.setProperty("--ms", ms + "ms");
    el.style.setProperty("--op", String((fx.opacity || 100) / 100)); el.style.setProperty("--sz", (fx.size || 55) + "vw");
    el.innerHTML =
      '<div class="rv-ef-bg"></div>' +
      '<div class="rv-ef-stage">' +
        '<div class="rv-ef-fly"><div class="rv-ef-glow"></div>' +
          (imgUrl ? (efIsVid(imgUrl) ? '<video class="rv-ef-car" draggable="false" playsinline webkit-playsinline preload="auto" disablepictureinpicture controlslist="nodownload nofullscreen noremoteplayback" poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" style="visibility:hidden" src="' + esc(imgUrl) + '"></video>' : '<img class="rv-ef-car" alt="" draggable="false" src="' + esc(imgUrl) + '" />') : '<div class="rv-ef-emoji">🏎️</div>') +
        '</div>' +
        '<div class="rv-ef-user"><div class="rv-ef-av"' + (hasPhoto ? ' style="background-image:url(\'' + esc(photo) + '\')"' : "") + '>' + (hasPhoto ? "" : esc(initials(nm))) + '</div>' +
        '<div class="rv-ef-copy"><b>' + esc(nm) + '</b><span>دخل الغرفة الآن ✨</span></div></div>' +
      '</div>';
    /* تعتيم الخلفية: بيتحكم فيه الأدمن (0 = شفافة تماماً). الوضع الكلاسيكي بيحتفظ بتدرّجه الأصلي */
    if (mode !== "classic") { var bgEl = el.querySelector(".rv-ef-bg"); if (bgEl) bgEl.style.background = "rgba(0,0,0," + ((fx.bgDim || 0) / 100) + ")"; }
    return el;
  }
  /* تحميل الصورة قبل العرض لكي ما تظهرش صورة مكسورة ولكي الـ 5 ثواني كاملة تتحسب من أول ظهور */
  function efLoadImg(url, cb) {
    if (efIsVid(url)) { cb(true); return; } /* الفيديو: ما نستناش تحميل مسبق (الموبايل بيتجاهل preload) — الفشل بيتعالج وقت التشغيل */
    var done = false, tm, vid = false, im = new Image();
    function fin(ok) { if (done) return; done = true; clearTimeout(tm); if (vid) { try { im.removeAttribute("src"); im.load(); } catch (e) { /* */ } } cb(!!ok); }
    if (vid) { im.muted = true; im.preload = "auto"; im.playsInline = true; im.oncanplay = function () { fin(true); }; im.onloadeddata = function () { fin(true); }; }
    else im.onload = function () { fin(true); };
    im.onerror = function () { fin(false); };
    tm = setTimeout(function () { fin(false); }, vid ? EF_VID_WAIT_MS : EF_IMG_WAIT_MS);
    try { im.src = url; } catch (e) { fin(false); }
  }
  /* الصوت: عنصر Audio واحد يتفك حظره عند أول لمسة (قيود المتصفح/الـ WebView) ويتعاد استخدامه */
  var EF_SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  function efEnsureAudio() { if (!efAudio) { try { efAudio = new Audio(); efAudio.preload = "auto"; } catch (e) { efAudio = null; } } return efAudio; }
  (function () {
    function unlock() {
      if (efAudioUnlocked) return;
      var a = efEnsureAudio(); if (!a) return;
      try {
        a.muted = true; a.src = EF_SILENT;
        var p = a.play();
        var ok = function () { efAudioUnlocked = true; try { a.pause(); } catch (e) { /* */ } a.muted = false; };
        if (p && p.then) p.then(ok, function () { a.muted = false; }); else ok();
      } catch (e) { /* */ }
    }
    ["touchstart", "pointerdown", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });
  })();
  function efPlaySound(url) {
    if (!url || (UI && UI.roomSpeakerMuted)) return;
    var a = efEnsureAudio(); if (!a) return;
    try {
      a.pause(); a.muted = false; a.volume = 0.85; a.src = url;
      var p = a.play(); if (p && p.catch) p.catch(function () { /* الصوت ما يعطلش العرض */ });
    } catch (e) { /* */ }
  }
  /* تشغيل فيديو الدخولية: لو فيه soundUrl أو الغرفة مكتومة → الفيديو صامت، غير هكذا يشتغل بصوته (ولو المتصفح منع الصوت يكمل صامت) */
  function efPlayVideo(v, withOwnSound) {
    if (!v) return;
    try {
      v.muted = !(withOwnSound && !(UI && UI.roomSpeakerMuted)); v.volume = 0.85; v.currentTime = 0;
      var p = v.play();
      if (p && p.catch) p.catch(function () { try { v.muted = true; var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () { /* */ }); } catch (e) { /* */ } });
    } catch (e) { /* */ }
  }
  function efStopSound() { try { if (efAudio) efAudio.pause(); } catch (e) { /* */ } }
  function efReset() {
    efTok++; efQueue.length = 0; efActive = 0; clearTimeout(efTimer); efStopSound();
    var layer = $("rv-ef-layer"); if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
  }
  function efNext() {
    if (!UI.roomId) { efReset(); return; } /* ما نعرضش لو الغرفة ليس مفتوحة */
    if (efActive === 0 && efQueue.length) {
      if (Date.now() < gfUntil) { setTimeout(efNext, gfUntil - Date.now() + 200); return; }
      clearLuckyFx(); efShow(efQueue.shift()); /* واحدة في المرة */
    }
  }
  function efPreview(fx) {
    if (!fx) return;
    if (efActive) { toast("انتظر لحد ما الدخولية الحالية تخلص"); return; }
    efShow(S.me.id, fx);
  }
  function efShow(uid, fxOverride) {
    if (!fxOverride && !entFxOn()) { efNext(); return; } /* المستخدم قافل الدخوليات من قايمة الغرفة */
    var fx = fxOverride || efResolve(uid);
    if (!fx) { efNext(); return; } /* الأدمن مقفل الدخوليات */
    efActive = 1; var tok = ++efTok;
    ensureEntryFxStyle();
    efLoadImg(fx.imageUrl, function (ok) {
      if (tok !== efTok) return; /* اتقفلت الغرفة أثناء التحميل */
      var useUrl = ok ? fx.imageUrl : "";
      function go(finalUrl) {
        if (tok !== efTok) return;
        var ms = Math.round(fx.durationSec * 1000) || EF_FALLBACK_MS;
        var layer = $("rv-ef-layer");
        if (!layer) { layer = document.createElement("div"); layer.id = "rv-ef-layer"; document.body.appendChild(layer); }
        var el = efBuild(uid, finalUrl, ms, fx); layer.appendChild(el);
        var vEl = el.querySelector("video.rv-ef-car");
        if (vEl) {
          vEl.onerror = function () { /* الفيديو ما اشتغلش → العربية الأساسية بدله */
            try { var im = document.createElement("img"); im.className = "rv-ef-car"; im.alt = ""; im.src = EF_BUILTIN.imageUrl; vEl.parentNode.replaceChild(im, vEl); vEl = null; } catch (e) { /* */ }
          };
          /* الفيديو مخفي لحد ما أول فريم يشتغل فعلاً — لكي أيقونة التشغيل الافتراضية بتاعة الـ WebView ما تظهرش */
          var vShow = function () { try { if (vEl) vEl.style.visibility = "visible"; } catch (e) { /* */ } };
          vEl.addEventListener("playing", vShow, { once: true });
          vEl.addEventListener("timeupdate", function () { if (vEl && vEl.currentTime > 0) vShow(); }, { once: true });
          efPlayVideo(vEl, !fx.soundUrl);
        }
        efPlaySound(fx.soundUrl);
        var done = false;
        function end() {
          if (done) return; done = true; clearTimeout(efTimer);
          if (vEl) { try { vEl.pause(); vEl.removeAttribute("src"); vEl.load(); } catch (e) { /* */ } }
          if (el.parentNode) el.parentNode.removeChild(el);
          if (layer && !layer.childNodes.length && layer.parentNode) layer.parentNode.removeChild(layer);
          efStopSound(); efActive = 0; efNext();
        }
        if (vEl) {
          /* الفيديو: العدّ يبدأ لما يشتغل فعلاً مش وهو بيحمّل، عشان ما يتقطعش */
          efTimer = setTimeout(end, ms + 8000);
          vEl.addEventListener("playing", function () {
            if (done) return; clearTimeout(efTimer);
            el.style.display = "none"; void el.offsetWidth; el.style.display = ""; /* يعيد الأنيميشن من الأول */
            efTimer = setTimeout(end, ms);
          }, { once: true });
        } else efTimer = setTimeout(end, ms);
      }
      if (useUrl) { go(useUrl); return; }
      /* فشلت صورة الدخولية المخصصة → نجرب العربية الأساسية، ولو فشلت أيضاً نعرض 🏎️ */
      if (fx.imageUrl !== EF_BUILTIN.imageUrl) efLoadImg(EF_BUILTIN.imageUrl, function (ok2) { go(ok2 ? EF_BUILTIN.imageUrl : ""); });
      else go("");
    });
  }
  /* تسخين الكاش: تحميل مسبق لوسائط الدخولية */
  var efWarmed = {};
  function efWarm(uid) {
    try {
      var fx = efResolve(uid); if (!fx || !fx.imageUrl || efWarmed[fx.imageUrl]) return;
      efWarmed[fx.imageUrl] = 1;
      if (efIsVid(fx.imageUrl)) { var v = document.createElement("video"); v.preload = "auto"; v.muted = true; v.src = fx.imageUrl; }
      else { var im = new Image(); im.src = fx.imageUrl; }
      if (fx.soundUrl && !/^data:/.test(fx.soundUrl)) { var a = new Audio(); a.preload = "auto"; a.src = fx.soundUrl; }
    } catch (e) { /* */ }
  }
  function queueEntryFx(uid) {
    if (!uid || !UI.roomId) return;
    var t = Date.now();
    efWarm(uid); /* نبدأ تحميل صورة/فيديو الدخولية فوراً لكي تظهر من غير تأخير */
    if (efLast[uid] && t - efLast[uid] < EF_DEDUPE_MS) return; /* نفس الشخص يدخل ويطلع بسرعة = دخولية واحدة */
    efLast[uid] = t;
    if (efQueue.length >= EF_QUEUE_MAX) efQueue.shift(); /* منع التكدس لو دخل ناس كتير مرة واحدة */
    efQueue.push(uid); efNext();
  }
  function attachEntryFx(id) {
    offDb("entryFx"); efReset(); efLast = {}; efWarmed = {};
    if (!cloud.on || !cloud.db) return;
    var me = S.me && S.me.id, q = roomRef(id).child("listeners"), ready = false;
    onDb("entryFx", q, "child_added", function (snap) {
      if (!ready || snap.key === me) return; /* الذي موجودين قبلي ما يظهروش، وأنا بيظهرلي محلياً */
      var J = UI.joins, k = snap.key;
      if (J && (J.onSeat[k] || Date.now() - J.left[k] < 8000)) return; /* نازل من المايك ليس داخل جديد */
      /* نجيب بروفايل الداخل من Firebase الأول عشان دخوليته الحالية تظهر مش النسخة المحفوظة القديمة */
      var show = function () { if (UI.roomId === id) queueEntryFx(k); };
      cloud.db.ref("publicProfiles/" + k).once("value").then(function (sn) {
        var v = sn.val(); if (v) { cloud.usersMap = cloud.usersMap || {}; cloud.usersMap[k] = v; }
        show();
      }, show);
    });
    q.once("value").then(function (snap) {
      ready = true;
      try { efWarm(me); snap.forEach(function (c) { efWarm(c.key); }); } catch (e) { /* */ }
    }).catch(function () { ready = true; });
    try { var bi = new Image(); bi.src = EF_BUILTIN.imageUrl; } catch (e) { /* */ }
  }

  /* هدايا الحظ بتعدي على Cloud Function ليس السيرفر هذا، فالكلاينت بيكتب الشريط بنفسه */
  var gbSentAt = {};
  function pushGiftBanner(g, to, roomId, lr, qty, uq) {
    var won = !!(lr && Number(lr.payout) > 0), key = g.id + ">" + to;
    var small = won && !(Number(lr.tier) > 0), lTier = won ? (Number(lr.tier) || 5) : 0; /* أقل من ×5 = تصميم ×5 */
    /* كل مكسب حظ له شريط */
    if (!won && Date.now() - (gbSentAt[key] || 0) < 4000) return; /* مع الكومبو: شريط واحد كل 4 ثواني */
    gbSentAt[key] = Date.now();
    try {
      if (!cloud.on || !cloud.db) return;
      var fu = resolveLiveUser(S.me.id), tu = resolveLiveUser(to), ref = cloud.db.ref("giftBanners").push();
      var bev = {
        from: S.me.id, to: to, roomId: roomId || "", fromName: fu.name || "", fromSid: fu.specialId || "", fromPhoto: fu.photo || "",
        toName: tu.name || "", toSid: tu.specialId || "", giftId: g.id, n: g.n || "", e: g.e || "🎁", img: g.image || "", p: Number(g.p) || 0, qty: Math.max(1, Number(qty) || 1), uq: Math.max(1, Number(uq) || Number(qty) || 1), c: 1, t: serverTs()
      };
      if (won) { bev.win = Number(lr.payout); bev.mult = Number(lr.mult) || 0; bev.wins = Number(lr.wins) || 0; bev.tier = lTier; if (small) bev.small = 1; bev.best = Number(lr.best) || 0; }
      queueGiftBanner(Object.assign({}, bev, { k: ref.key, t: Date.now() })); /* نفس المفتاح = مايتكررش لما يرجع من Firebase */ /* المرسل يشوف شريطه فوراً حتى لو الكتابة على Firebase اترفضت */
      ref.set(bev).then(function () { setTimeout(function () { ref.remove().catch(function (er) { try { console.error("[giftBanner] write refused — check Firebase rules", er); } catch (x) { /* */ } }); }, 60000); }).catch(function () { /* */ });
    } catch (e) { /* */ }
  }

  /* ===================================================================
   * REAL VOICE v27 — نظام الحظ من السيرفر + زر إعادة الإرسال + التحكم بالتصميم
   * كل منطق الحظ والرصيد يتم في Cloud Functions (luckySend). المتصفح يعرض النتيجة فقط.
   * =================================================================== */
  var LUCKY = { enabled: false, gifts: {}, general: null };
  function isLuckyGift(g) {
    if (!g || !LUCKY.enabled) return false;
    var c = LUCKY.gifts && LUCKY.gifts[g.id];
    if (c && c.enabled === false) return false;
    if (String(g.category || g.cat || "") === "PRO") return true;
    return !!((c && c.enabled === true) || (g.luck && g.luck.enabled));
  }
  function newTxId() {
    var a = new Uint32Array(4); (global.crypto || window.crypto).getRandomValues(a);
    return "tx" + Date.now().toString(36) + Array.prototype.map.call(a, function (x) { return x.toString(36); }).join("");
  }
  async function callFunctionsApi(name, payload) {
    var token = await getIdTokenOrNull();
    if (!token) return { ok: false, code: "AUTH", error: "ابدأ التطبيق أولاً بحساب مسجل" };
    try {
      var resp = await fetch(FUNCTIONS_BASE + "/" + name, {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify(payload || {})
      });
      var data = await resp.json().catch(function () { return null; });
      if (!data) return { ok: false, network: true, error: "تعذر قراءة رد الخادم" };
      return data;
    } catch (e) { return { ok: false, network: true, code: "NETWORK", error: "لا يوجد اتصال بالإنترنت" }; }
  }
  function luckyErrorText(res) {
    var c = String((res && res.code) || "");
    if (c === "INSUFFICIENT") return "رصيدك غير كافٍ لإرسال هذه الهدية — اشحن رصيدك أولاً 🪙";
    if (c === "FEATURE_DISABLED") return "نظام هدايا الحظ متوقف مؤقتاً";
    if (c === "PENDING") return "العملية قيد المعالجة، انتظر لحظات";
    if (c === "RECIPIENT") return "المستلم غير متواجد داخل الغرفة";
    if (res && res.network) return "انقطع الاتصال بالإنترنت — لم يتم خصم أي رصيد، حاول مرة أخرى";
    return mapLuckyErrorArabic((res && res.error) || "") || "تعذر إرسال الهدية";
  }

  /* صوت المكسب: بصوت واطي لكي ما يغطيش على كلام الغرفة. WebAudio لأن الآيفون بيتجاهل audio.volume */
  var WIN_SOUND_B64 = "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VzLD58coS+J6rpkSi6kXuXaKo5CohnCdhkrCkHiEV1jcDJ0PInCcdrNaOSsQSAXF7m2WpimcLI659WrurUycJ55ISpxeFrKiIHQdGEaiaxCIgdA8gRwtYhGg+NoJ1FEQjQ3/+6DE7IMfwg7mBj2Lw38/1oiWJzmXQTdTDkxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqpMQU1FMy4xMDD/+6LEBIPAAAGkAAAAIAAANIAAAASqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", WIN_SOUND_VOL = 0.15;
  var winCtx = null, winBuf = null, winSrc = null;
  function winSoundInit() {
    try {
      var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return;
      if (!winCtx) {
        winCtx = new AC();
        var bin = atob(WIN_SOUND_B64), u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        winCtx.decodeAudioData(u8.buffer, function (x) { winBuf = x; }, function () {});
      }
      if (winCtx.state !== "running") winCtx.resume();
    } catch (e) { /* */ }
  }
  /* المتصفح بيسمح بالصوت بعد لمسة من المستخدم */
  document.addEventListener("pointerdown", winSoundInit, true);
  /* ===== إعدادات المستخدم: صوت المكسب (تشغيل/مستوى) + ظهور الشريط العلوي — محفوظة على الجهاز ===== */
  function rvPrefGet(k, d) { try { var v = global.localStorage.getItem("rv_" + k); return v == null ? d : v; } catch (e) { return d; } }
  function rvPrefSet(k, v) { try { global.localStorage.setItem("rv_" + k, String(v)); } catch (e) { /* */ } }
  function winSndOn() { return rvPrefGet("winsnd", "1") !== "0"; }
  function entFxOn() { return rvPrefGet("entfx", "1") !== "0"; }
  function winBannerOn() { return rvPrefGet("winbn", "1") !== "0"; }
  function winSndVol() { var raw = rvPrefGet("winsndv", ""), v = Number(raw); return (raw !== "" && isFinite(v)) ? Math.max(0, Math.min(1, v / 100)) : WIN_SOUND_VOL; }
  function rvSyncWinPills() {
    var a = $("room-winsnd-btn"), b = $("room-winbn-btn"), c = $("room-ent-btn");
    if (c) c.textContent = "🚗 الدخوليات: " + (entFxOn() ? "شغالة" : "مقفولة");
    if (a) a.textContent = "🏆 صوت المكسب: " + (winSndOn() ? "شغال" : "مقفول");
    if (b) b.textContent = "🎞️ الشريط العلوي: " + (winBannerOn() ? "ظاهر" : "مخفي");
  }
  var winLastAt = 0;
  /* الصوت بيطلع بس مع ظهور شريط فوز (الشريط العلوي أو نافذة "ربحت" الذي في النص) — ليس مع كل مكسب */
  function playWinSound(preview) {
    if (!winSndOn() || !winCtx || !winBuf) return;
    if (!preview) { if (UI.roomSpeakerMuted) return; var tn = Date.now(); if (tn - winLastAt < 1200) return; winLastAt = tn; } /* شريط + نافذة في نفس اللحظة = صوت واحد */
    try {
      if (winCtx.state !== "running") winCtx.resume();
      if (winSrc) winSrc.stop(); /* مع الكومبو: صوت واحد بس من غير تراكم */
      var g = winCtx.createGain(); g.gain.value = winSndVol(); g.connect(winCtx.destination);
      winSrc = winCtx.createBufferSource(); winSrc.buffer = winBuf; winSrc.connect(g); winSrc.start(0);
    } catch (e) { /* */ }
  }

  /* ---------- إرسال الهدية (عادية أو محظوظة) ---------- */
  var giftBusy = false, lastGiftJob = null, lastGiftEnd = 0, sheetClosedAt = 0;
  /* عدّادات الغرفة في كتابة واحدة بدل 3 transactions (أخف بكتير مع الكومبو) */
  /* ⚡ عدّادات الغرفة (قلب المقعد + كاس الغرفة + المساهمين) بتتجمّع وتتكتب مرة واحدة كل ~1.2 ثانية.
     كل كتابة على rooms/{id} بتصحّي كل المتصلين وبترسم الغرفة عندهم — فمع الكومبو كانت بتسبّب التقل. */
  var bgsAcc = {}, bgsTm = 0;
  function bumpGiftStats(rid, to, me, amt) {
    if (!(amt > 0) || !cloud.on || !cloud.db) return;
    var a = bgsAcc[rid] || (bgsAcc[rid] = { to: {}, me: {}, tot: 0 });
    a.to[to] = (a.to[to] || 0) + amt; a.me[me] = (a.me[me] || 0) + amt; a.tot += amt;
    if (!bgsTm) bgsTm = setTimeout(bgsFlush, 1200);
  }
  function bgsFlush() {
    bgsTm = 0;
    var acc = bgsAcc; bgsAcc = {};
    Object.keys(acc).forEach(function (rid) {
      var a = acc[rid], SV = global.firebase && firebase.database && firebase.database.ServerValue, u = {};
      if (SV && SV.increment) {
        Object.keys(a.to).forEach(function (t) { u["seatHearts/" + t] = SV.increment(a.to[t]); });
        Object.keys(a.me).forEach(function (m) { u["giftSenders/" + m] = SV.increment(a.me[m]); });
        u["giftTotal"] = SV.increment(a.tot);
        roomRef(rid).update(u).catch(function () { old(); });
      } else old();
      function old() {
        Object.keys(a.to).forEach(function (t) { roomRef(rid).child("seatHearts/" + t).transaction(function (c) { return (Number(c) || 0) + a.to[t]; }); });
        Object.keys(a.me).forEach(function (m) { roomRef(rid).child("giftSenders/" + m).transaction(function (c) { return (Number(c) || 0) + a.me[m]; }); });
        roomRef(rid).child("giftTotal").transaction(function (c) { return (Number(c) || 0) + a.tot; });
      }
    });
  }
  async function sendOneNormal(r, g, to, qty) {
    return await callEconomyApi("sendGift", { roomId: r.id, toUid: to, giftId: g.id, qty: qty || 1 });
  }
  async function sendOneLucky(r, g, to, qty, uq, seats) {
    var txId = newTxId(), body = { txId: txId, roomId: r.id, toUid: to, giftId: g.id, qty: qty, seats: Math.max(1, Math.min(20, Number(seats) || 1)), uq: Math.max(1, Math.min(qty, Number(uq) || qty)) };
    var res = await callEconomyApi("luckySend", body);
    var t0 = Date.now();
    for (var i = 0; i < 3 && res && (res.network || res.code === "PENDING") && Date.now() - t0 < 12000; i++) { await new Promise(function (ok) { setTimeout(ok, 1200); }); res = await callEconomyApi("luckySend", body); } /* نفس txId = آمن من التكرار */
    return res;
  }
  function luckyMessage(res) {
    if (res.refunded > 0) return "⚠️ وصلت للحد الأقصى للأرباح — تم رد سعر الهدية كاملاً (" + fmtCoins(res.refunded) + " 🪙)";
    if (res.payout > 0) return "🍀 ربحت " + fmtCoins(res.payout) + " 🪙" + (res.mult ? " (" + res.mult + "×)" : "") + (res.capped ? " — تم تقييد الربح بسبب الحد الأقصى (كان " + fmtCoins(res.wanted) + ")" : "");
    return "";
  }
  /* returns true إذا نجح الإرسال لمستلم واحد على الأقل */
  var rwLast = 0, rwTimer = 0;
  function refreshMyWallet() { /* مدموجة: قراءة واحدة كل 700ms بالكتير حتى مع الكومبو السريع */
    var now = Date.now(), gap = now - rwLast;
    if (gap >= 700) { rwLast = now; return refreshMyWalletNow(); }
    if (!rwTimer) rwTimer = setTimeout(function () { rwTimer = 0; rwLast = Date.now(); refreshMyWalletNow(); }, 700 - gap);
    return Promise.resolve();
  }
  function refreshMyWalletNow() {
    if (!cloud.on || !cloud.db || !S.me) return Promise.resolve();
    var wref = cloud.db.ref("economy/wallets/" + S.me.id); /* get() بيجيب الرصيد من السيرفر ليس من النسخة المحفوظة */
    return (wref.get ? wref.get() : wref.once("value")).then(function (snap) {
      var w = snap.val(); if (!w || typeof w !== "object") return;
      var bal = Number(w.balance != null ? w.balance : w.coins);
      if (Number.isFinite(bal)) S.me.coins = Math.max(0, bal);
      S.me.senderBonusBalance = Math.max(0, Number(w.senderBonusBalance || 0) || 0);
      S.me.diamonds = Math.max(0, Number(w.diamonds || 0) || 0);
      saveLocal(); renderTop();
    }).catch(function () { /* المستمع الحي بيصلّحها */ });
  }
  /* مزامنة الرصيد مع السيرفر: كل 15 ثانية، ولما التطبيق يرجع للشاشة أو النت يرجع */
  function rvSyncWallet() { if (!document.hidden && !giftBusy && UI && !UI.isGuest) refreshMyWalletNow(); }
  setInterval(rvSyncWallet, 15000);
  document.addEventListener("visibilitychange", rvSyncWallet);
  global.addEventListener("online", rvSyncWallet);
  var lastSendSig = "", lastSendAt = 0;
  async function sendGiftAction(job) {
    if (giftBusy) return false;
    job.targets = (job.targets || []).filter(function (t, i, a) { return t && a.indexOf(t) === i; });
    if (!job.combo) {
      var sig = job.giftId + "|" + job.targets.join(",") + "|" + (job.qty || 1), nowS = Date.now();
      if (sig === lastSendSig && nowS - lastSendAt < 700) return false;
      lastSendSig = sig; lastSendAt = nowS;
    }
    var r = getRoom(job.roomId); if (!r) { toast("الغرفة غير متاحة"); return false; }
    var g = getActiveGifts().filter(function (x) { return x.id === job.giftId; })[0];
    if (!g) { toast("الهدية غير متاحة حالياً"); return false; }
    var price = Math.max(0, Number(g.p) || 0), qty = Math.max(1, job.qty || 1), me = S.me.id, lucky = isLuckyGift(g), uq = job.combo ? Math.max(1, Number(job.cbBase) || 1) : qty; /* uq = كمية الإرسال الواحد (قيمة الهدية الظاهرة) — الكومبو بيجمّع ضغطات في طلب واحد */
    if (!job.combo && price * job.targets.length * qty > getTotalSpendableCoins()) { try { await refreshMyWalletNow(); } catch (e) { /* */ } while (giftBusy) await new Promise(function (ok) { setTimeout(ok, 100); }); }
    if (!job.combo && price * job.targets.length * qty > getTotalSpendableCoins()) { toast("رصيدك غير كافٍ لإرسال هذه الهدية — اشحن رصيدك أولاً 🪙"); return false; }
    if (!job.combo) { cbPending = 0; cbJob = null; } /* اختيار هدية جديدة = إلغاء أي ضغطات كومبو متراكمة للهدية القديمة */
    giftBusy = true;
    var sentTo = [], failMsg = "", giftDiamonds = 0, pre = {};
    if (!job.combo) { try { closeSheet(); } catch (e) { /* */ } } /* الشيت يقفل فوراً من غير ما نستنى السيرفر */
    var lkGross = 0, lkPay = 0, lkBack = 0, lkCost = 0, lkRef = 0, lkWins = 0, lkOk = 0, lkBal = null, lkTier = 0;
    if (lucky) {
      /* الهدايا تطير فوراً، وكل الطلبات تتبعت مع بعض (ليس واحد ورا التاني) = سلاسة حتى مع "الجميع" */
      startLuckyMode();
      if (job.targets.length > 1) { try { S.me.coins = Math.max(0, Number(S.me.coins || 0) - Math.min(Number(S.me.coins || 0), price * qty * job.targets.length)); renderTop(); } catch (e) { /* */ } } /* خصم الإجمالي (السعر × المستلمين × الكمية) يظهر فوراً */
      else { try { S.me.coins = Math.max(0, Number(S.me.coins || 0) - Math.min(Number(S.me.coins || 0), price * qty)); renderTop(); } catch (e) { /* */ } } /* مستلم واحد: الرصيد ينزل لحظياً من غير ما نستنى السيرفر (رد السيرفر بيصحّحه) */
      if (!job.combo) { try { comboShow(job, g); } catch (e) { /* */ } } /* زر الكومبو يظهر في ساعتها */
      job.targets.forEach(function (t) {
        if (!job.combo) luckyFly({ from: me, to: t, e: g.e, img: g.image, gid: g.id, q: qty, all: job.targets.length > 1 ? 1 : 0 });
        pre[t] = sendOneLucky(r, g, t, qty, uq, job.targets.length).catch(function () { return { ok: false, network: true, error: "لا يوجد اتصال بالإنترنت" }; });
      });
    }
    try {
      for (var j = 0; j < job.targets.length; j++) {
        var to = job.targets[j], res, okCount = 0;
        /* هدايا الحظ بتتبعت عبر luckySend حتى لو للنفس (السيرفر بقى بيسمح بكده) */
        var useLucky = lucky;
        if (useLucky) {
          res = await pre[to];
          if (!(res && res.ok)) { if (!failMsg) failMsg = luckyErrorText(res); continue; }
          okCount = qty;
          /* الرصيد والماس الحقيقيين من رد السيرفر (فيهم الجائزة) — يتحدثوا فوراً وبعدها refreshMyWallet يأكدهم */
          /* لو الردود وصلت بترتيب مختلف (كومبو سريع) نتجاهل أي رد أقدم من الذي اتطبق */
          if (res.wt == null || Number(res.wt) >= (S._walletSrvWt || 0)) { /* wt = وقت السيرفر: بناخد أحدث رصيد ونتجاهل الأقدم */
            if (res.wt != null) S._walletSrvWt = Number(res.wt);
            if (res.balance != null) S.me.coins = Math.max(0, Number(res.balance) || 0);
            if (res.senderBonusBalance != null) S.me.senderBonusBalance = Math.max(0, Number(res.senderBonusBalance) || 0);
          }
          if (Number(res.diamonds) > 0) { giftDiamonds += Number(res.diamonds); if (to === me) S.me.diamonds = Math.max(0, Number(S.me.diamonds || 0)) + Number(res.diamonds); }
          try { renderTop(); } catch (e) { /* */ }
          lkOk++; if (res.balance != null) lkBal = Number(res.balance); lkPay += Number(res.payout) || 0; lkGross += Number(res.gross) || 0; lkBack += Number(res.stakeBack) || 0; lkCost += price * qty; lkRef += Number(res.refunded) || 0; lkWins += Number(res.wins) || 0; if (Number(res.tier) > lkTier) lkTier = Number(res.tier);
          broadcastLuckyFx(r, g, to, res, qty, price, job.targets.length, job.combo ? job.cbN : 1);
        } else {
          /* الكمية كلها في طلب واحد (قبل هكذا كان طلب لكل قطعة = تعليق عند ×100). لو السيرفر قديم وليس بيدعم qty بنكمّل واحد واحد */
          var q = 0;
          while (q < qty) {
            res = await sendOneNormal(r, g, to, qty - q);
            if (!(res && res.ok !== false)) { failMsg = (res && res.error) || "تعذر إرسال الهدية"; break; }
            if (res.balance != null) S.me.coins = Math.max(0, Number(res.balance));
            if (res.senderBonusBalance != null) S.me.senderBonusBalance = Math.max(0, Number(res.senderBonusBalance));
            if (res.diamonds > 0) giftDiamonds += Number(res.diamonds);
            var did = Math.max(1, Math.min(qty - q, Number(res.qty) || 1)); q += did; okCount += did;
            try { renderTop(); } catch (e) { /* */ }
          }
        }
        if (okCount > 0) {
          sentTo.push(to);
          if (!lucky) broadcastGiftFx(r, g, to, job.combo ? job.cbN : 1);
          /* هدايا الحظ: لا يوجد شريط "أرسل هدية" للخسارة أو المكسب الصغير — الشريط بس لمكسب ×5 فما فوق (بتصميم المستوى) */
          if (!useLucky || (res && Number(res.payout) > 0)) pushGiftBanner(g, to, r.id, useLucky && Number(res.payout) > 0 ? res : null, okCount, uq);
          /* 💗 وكأس الروم: العادية بقيمتها كاملة، وهدية الحظ بـ 5% */
          bumpGiftStats(r.id, to, me, lucky ? Math.floor(price * okCount * 5 / 100) : price * okCount);
        }
        if (failMsg && !lucky) break;
      }
    } finally { giftBusy = false; lastGiftEnd = Date.now(); }
    if (lucky && lkOk) {
      /* رسالة/توست/نافذة واحدة مجمّعة لكل المستلمين بدل واحدة لكل مقعد */
      var lmsg;
      if (lkRef > 0) lmsg = luckyMessage({ refunded: lkRef, payout: lkPay });
      else if (lkPay > 0) lmsg = "🍀 ربحت " + fmtCoins(lkPay) + " 🪙";
      else lmsg = ""; /* الخسارة: لا يوجد شريط ولا توست */
      var tnow = Date.now();
      if (lkTier > 0 && lkPay > 0 && !(lkRef > 0)) {
        /* مكسب ×5 فما فوق: كارت بتصميم المستوى يظهر لكل الذي في الغرفة (تبويب الجميع + الهدايا) — المبلغ والمقاعد في الكارت */
        lastLuckyMsg = tnow; pushRoomMsg(r, { uid: me, from: me, nm: S.me.name || "", text: "🍀 " + (S.me.name || "") + " ربح ×" + lkTier + " — " + fmtCoins(lkPay) + " 🪙", type: "gift", lw: 1, rid: r.id, tier: lkTier, win: lkPay, cost: price * uq, seats: job.targets.length });
      }
      /* رسالة "ربحت …" اتشالت من الشات والتوست — نافذة الفوز كفاية. التوست فقط لرد الرصيد عند السقف */
      if (lkRef > 0 && lmsg) toast(lmsg);
    }
    if (failMsg) { toast(failMsg); if (lucky) refreshMyWallet(); } /* الخصم الفوري كان تقديري — نرجّع الرصيد الحقيقي */
    if (!sentTo.length) { if (lucky && !job.combo) comboHide(); return false; }
    if (!job.combo && giftDiamonds > 0 && sentTo.indexOf(me) >= 0 && sentTo.length === 1) toast("💎 رجع لمحفظتك " + fmtCoins(giftDiamonds) + " ماسة");
    try { renderTop(); } catch (e) { /* */ }
    try { if (!job.combo && !lucky) comboHide(); } catch (e) { /* */ } /* الكومبو لهدايا الحظ بس */
    try { var dk = $("room-dock-input"); if (dk && dk.style.display !== "none") dk.style.display = "none"; } catch (e) { /* */ }
    if (job.combo) return true; /* الكومبو: رسالة النتيجة كفاية، منكتبش رسالة تانية في كل ضغطة */
    if (!lucky) pushSentGiftMsg(r, g, sentTo, qty); /* كارت 3D في دردشة الغرفة هذه بس */
    return true;
  }

  /* زر "إرسال نفس الهدية" اتشال — الدالة هذه بس بتنضف أي نسخة قديمة من الزر لو بعد موجودة في الصفحة */
  function hideRepeatButton() { var el = $("rv-repeat"); if (el && el.parentNode) el.parentNode.removeChild(el); }

  /* ===================================================================
   * زر الكومبو 3D — بعد أي هدية حظ يظهر زر دائري، كل ضغطة = إرسال نفس الهدية لنفس الأشخاص
   * بيختفي لوحده بعد ٩ ثواني من آخر ضغطة أو لو خرجت من الغرفة
   * =================================================================== */
  /* 🎯 كومبو خفيف وصغير (64px): لا يوجد تكرار لعناصر DOM مع كل ضغطة، والعدّاد التنازلي أنيميشن واحد بيتعاد من الصفر،
     ولا يوجد ظلال ثقيلة. الضغطة بتحدّث نص العدّاد بس. */
  var CB = { job: null, count: 1, sent: 1, busy: false, iv: null, last: 0, tm: 0, ring: null, beat: null }, CB_MS = 5000, CB_MILES = [5, 10, 20, 30, 50, 100, 200, 250, 1000, 2000];
  function ensureComboStyle() {
    if ($("rv-cb-style")) return;
    var st = document.createElement("style"); st.id = "rv-cb-style";
    st.textContent =
      "#rv-combo{position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 164px);width:84px;height:90px;z-index:250;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;touch-action:manipulation;contain:layout style}" +
      "#rv-combo .orb{position:absolute;left:0;top:0;width:84px;height:84px;box-sizing:border-box;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;border:3px solid #ffd76a;background:radial-gradient(circle at 50% 25%,#b76bff,#5b16c9 55%,#22064f);box-shadow:0 0 0 3px #3b0d7a,0 5px 10px rgba(0,0,0,.45);will-change:transform}" +
      "#rv-combo .fx{position:absolute;left:0;top:0;width:84px;height:84px;box-sizing:border-box;border-radius:50%;border:3px solid #ffe9a8;opacity:0;pointer-events:none;will-change:transform,opacity}" +
      "#rv-combo .gi{display:block;width:34px;height:34px;line-height:34px;font-size:26px;text-align:center;font-style:normal}" +
      "#rv-combo .gi img{width:34px;height:34px;object-fit:contain;display:block}" +
      "#rv-combo .cn{font-size:24px;font-weight:900;font-style:italic;line-height:1;color:#ffe27a;text-shadow:0 2px 0 #22064f;direction:ltr}" +
      "#rv-combo[data-d='3'] .cn{font-size:20px}#rv-combo[data-d='4'] .cn{font-size:16px}" +
      "#rv-combo .pr{position:absolute;left:50%;top:72px;transform:translateX(-50%);white-space:nowrap;padding:2px 10px;border-radius:10px;background:#ffd76a;color:#2a0660;font-size:10px;font-weight:900;line-height:1.4;pointer-events:none}" +
      "#rv-combo .ring{position:absolute;left:12px;width:60px;top:93px;height:5px;border-radius:4px;background:rgba(0,0,0,.55);overflow:hidden}" +
      "#rv-combo .pg{display:block;width:100%;height:100%;background:#5eead4;transform-origin:left;will-change:transform}" +
      "#rv-combo .bal{position:absolute;left:0;bottom:100%;margin-bottom:14px;white-space:nowrap;padding:3px 10px;border-radius:12px;background:#1b0b3d;border:1px solid #ffd76a;color:#ffe9a8;font-size:11px;font-weight:900;pointer-events:none}" +
      "#rv-combo .cbb{position:absolute;left:12px;width:60px;bottom:100%;margin-bottom:5px;height:5px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden}" +
      "#rv-combo .cbf{display:block;width:100%;height:100%;background:#ffd76a;transform:scaleX(0);transform-origin:left}" +
      "#rv-combo .cbm{position:absolute;left:78px;bottom:100%;margin-bottom:1px;font-size:11px;font-weight:900;color:#ffe9a8;white-space:nowrap;direction:ltr;text-shadow:0 1px 2px #000}";
    document.head.appendChild(st);
  }
  function comboHide() {
    if (CB.iv) { clearInterval(CB.iv); CB.iv = null; }
    clearTimeout(CB.tm); CB.tm = 0;
    if (CB.ring) { try { CB.ring.cancel(); } catch (e) { /* */ } }
    CB.ring = null; CB.beat = null;
    CB.job = null; CB.count = 1; CB.sent = 1; CB.busy = false; cbPending = 0; cbJob = null;
    var el = $("rv-combo"); if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  /* العدّاد التنازلي: أنيميشن واحد بيتعاد من الأول (من غير ما نعمل clone للعنصر) + مؤقت الإخفاء */
  function comboRing(el) {
    clearTimeout(CB.tm); CB.tm = setTimeout(function idle() { if (cbSending && cbPending > 0) { el.style.display = "none"; CB.tm = setTimeout(idle, 500); } else comboHide(); }, CB_MS + 50);
    var pg = el.querySelector(".pg"); if (!pg || !pg.animate) return;
    if (CB.ring) { try { CB.ring.currentTime = 0; CB.ring.play(); return; } catch (e) { CB.ring = null; } }
    CB.ring = pg.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: CB_MS, easing: "linear", fill: "forwards" });
  }
  function comboBar(el) {
    var f = el.querySelector(".cbf"), m = el.querySelector(".cbm"), n = CB.count, prev = 0, nx = 0, pct = 100, i;
    for (i = 0; i < CB_MILES.length; i++) { if (n < CB_MILES[i]) { nx = CB_MILES[i]; pct = (n - prev) / (CB_MILES[i] - prev) * 100; break; } prev = CB_MILES[i]; }
    if (f) f.style.transform = "scaleX(" + (pct / 100).toFixed(2) + ")";
    if (m) m.textContent = nx ? "\u00d7" + nx : "MAX";
    var bl = el.querySelector(".bal"); if (bl) bl.textContent = "رصيدك: " + fmtCoins(Math.max(0, getTotalSpendableCoins() - cbPending * CB.unit)) + " \uD83E\uDE99";
  }
  function comboDraw(el) {
    comboBar(el);
    var c = el.querySelector(".cn"); if (!c) return;
    var t = "\u00d7" + CB.count;
    if (c.textContent !== t) { c.textContent = t; el.setAttribute("data-d", String(Math.min(4, String(CB.count).length))); }
  }
  function comboShow(job, g) {
    if (!job || !job.roomId || !job.targets || !job.targets.length) return;
    ensureComboStyle();
    var price = Math.max(0, Number(g && g.p) || 0) * job.targets.length * Math.max(1, job.qty || 1);
    var el = $("rv-combo"), fresh = !el;
    cbPending = 0; cbJob = null;
    CB.unit = price;
    CB.job = { roomId: job.roomId, giftId: job.giftId, targets: job.targets.slice(), qty: job.qty || 1 }; CB.count = 1; CB.sent = 1;
    if (!el) {
      el = document.createElement("div"); el.id = "rv-combo"; el.setAttribute("role", "button"); el.setAttribute("aria-label", "إرسال نفس الهدية");
      el.innerHTML = '<div class="ring"><i class="pg"></i></div>' +
        '<i class="fx"></i><div class="orb"><i class="gi"></i><span class="cn"></span></div><span class="pr"></span><span class="bal"></span><div class="cbb"><i class="cbf"></i></div><span class="cbm"></span>';
      document.body.appendChild(el);
      el.addEventListener("pointerdown", comboPress);
      el.addEventListener("click", function (e) { if (e.detail === 0) comboPress(); });
    }
    el.classList.toggle("pro", String((g && (g.category || g.cat)) || "") === "PRO");
    rvProCss();
    var pr = el.querySelector(".pr"); if (pr) pr.textContent = "🪙 " + fmtCoins(price);
    var gi = el.querySelector(".gi");
    if (gi) {
      var gu = gSmall(g && g.image), gk = gu || (g && g.e) || "🎁";
      if (gi.__k !== gk) {
        gi.__k = gk; gi.textContent = "";
        if (/^(https?:|data:image\/|\.\/)/.test(String(gu || ""))) { var gim = document.createElement("img"); gim.src = gu; gim.alt = ""; gim.decoding = "async"; gi.appendChild(gim); }
        else gi.textContent = (g && g.e) || "🎁";
      }
    }
    var bl = el.querySelector(".bal"); if (bl) bl.textContent = "رصيدك: " + fmtCoins(getTotalSpendableCoins()) + " 🪙";
    el.style.display = "";
    comboDraw(el); comboRing(el);
    if (fresh && el.animate) el.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 220, easing: "ease-out" });
    if (!CB.iv) CB.iv = setInterval(function () { if (!CB.job || UI.roomId !== CB.job.roomId) comboHide(); }, 1000);
  }
  /* الضغطة تتسجل فوراً، والضغطات المتراكمة تتبعت مع بعض في طلب واحد */
  var cbPending = 0, cbSending = false, cbJob = null;
  function comboPress() {
    var el = $("rv-combo"); if (!el || !CB.job) return;
    var nowT = Date.now(); if (nowT - CB.last < 50) return; CB.last = nowT;
    if (UI.roomId !== CB.job.roomId) { comboHide(); return; }
    try { var dk2 = $("room-dock-input"); if (dk2) dk2.style.display = "none"; } catch (e) { /* */ }
    if (global.navigator && navigator.vibrate) { try { navigator.vibrate(18); } catch (e) { /* */ } }
    if (cbJob && (cbJob.giftId !== CB.job.giftId || String(cbJob.targets) !== String(CB.job.targets))) cbPending = 0;
    /* الرصيد بيتحكم فيه السيرفر (INSUFFICIENT) — الرقم المحلي ممكن يكون متأخر */
    cbJob = CB.job; cbPending++;
    /* 🎁 كل ضربة: الهدية تطير لكل مستلم فوراً (لو الرصيد يكفي) */
    if (!(CB.unit > 0) || getTotalSpendableCoins() >= CB.unit * cbPending) {
      var fg = getActiveGifts().filter(function (x) { return x.id === CB.job.giftId; })[0];
      if (fg) { ensureLuckyFxStyle(); (CB.job.targets || []).forEach(function (t) { luckyFly({ from: S.me.id, to: t, e: fg.e, img: fg.image, gid: fg.id, now: 1 }); }); }
    }
    var prevC = CB.count; CB.count++; comboDraw(el); comboRing(el);
    if (CB_MILES.indexOf(CB.count) >= 0 && global.navigator && navigator.vibrate) { try { navigator.vibrate([25, 35, 25]); } catch (e) { /* */ } }
    var orb = el.querySelector(".orb"), fx = el.querySelector(".fx");
    if (orb && orb.animate) {
      /* transform و opacity بس = من غير إعادة رسم */
      if (CB.beatEl !== orb) {
        CB.beatEl = orb;
        CB.beat = orb.animate([{ transform: "scale(1)" }, { transform: "scale(.88)" }, { transform: "scale(1)" }], { duration: 140 });
        CB.wave = fx.animate([{ transform: "scale(1)", opacity: .9 }, { transform: "scale(1.45)", opacity: 0 }], { duration: 320, easing: "ease-out" });
      } else { CB.beat.currentTime = 0; CB.beat.play(); CB.wave.currentTime = 0; CB.wave.play(); }
    }
    comboFlush();
  }
  async function comboFlush() {
    if (cbSending) return;
    cbSending = true;
    while (cbPending > 0 && cbJob && UI.roomId === cbJob.roomId) {
      if (!CB.job || cbJob.giftId !== CB.job.giftId || String(cbJob.targets) !== String(CB.job.targets)) { cbPending = 0; break; }
      if (giftBusy) { await new Promise(function (ok) { setTimeout(ok, 100); }); continue; }
      var job = cbJob, base = Math.max(1, job.qty || 1);
      var n = Math.min(cbPending, Math.max(1, Math.floor(100 / base)));
      var bal = getTotalSpendableCoins();
      if (CB.unit > 0) n = Math.max(1, Math.min(n, Math.floor(bal / CB.unit)));
      cbPending -= n; CB.sent += n;
      var ok = false;
      try { ok = await sendGiftAction(Object.assign({}, job, { qty: base * n, combo: true, cbN: CB.sent, cbBase: base })); } catch (e) { ok = false; }
      if (!ok) { cbPending = 0; comboHide(); }
    }
    cbPending = 0; cbSending = false;
  }

  /* ---------- إعدادات الحظ والتصميم من Firebase ---------- */
  var THEME_CACHE = null, themeObserver = null, themeBusy = false, themeTimer = null;
  try { THEME_CACHE = JSON.parse(global.localStorage.getItem("rv_theme_cache_v1") || "null"); } catch (e) { THEME_CACHE = null; }
  function themeIsUrl(v) { return /^(https:\/\/|data:image\/)/.test(String(v || "")); }
  function setIconContent(el, v) {
    if (!el) return;
    if (themeIsUrl(v)) {
      var im = el.firstElementChild;
      if (im && im.tagName === "IMG" && im.getAttribute("src") === v) return;
      el.textContent = ""; var i2 = document.createElement("img"); i2.src = v; i2.alt = ""; i2.style.cssText = "width:1.3em;height:1.3em;object-fit:contain;vertical-align:middle"; el.appendChild(i2);
    } else if (el.textContent !== v) el.textContent = v;
  }
  function applyThemeDom(t) {
    if (!t || themeBusy) return; themeBusy = true;
    try {
      var navMap = t.nav || {};
      Object.keys(navMap).forEach(function (k) {
        var b = document.querySelector(".navbtn[data-page='" + k + "']"); if (!b) return; if (b.querySelector(".nav-ic")) return;
        var sp = b.querySelectorAll(":scope > span:not(.badge-dot)");
        if (navMap[k].icon && sp[0]) setIconContent(sp[0], navMap[k].icon);
        if (navMap[k].label && sp[1] && sp[1].textContent !== navMap[k].label) sp[1].textContent = navMap[k].label;
      });
      (t.icons || []).forEach(function (rule) {
        if (!rule.selector || !rule.value) return;
        var els; try { els = document.querySelectorAll(rule.selector); } catch (e) { return; }
        for (var i = 0; i < els.length; i++) setIconContent(els[i], rule.value);
      });
      if (t.appName) {
        var bl = document.querySelectorAll(".app-brand-label");
        for (var i = 0; i < bl.length; i++) if (bl[i].textContent !== t.appName) bl[i].textContent = t.appName;
      }
      if (t.splashLogo) { var si = document.querySelector(".splash-img"); if (si && si.getAttribute("src") !== t.splashLogo) si.src = t.splashLogo; }
    } finally { themeBusy = false; }
  }
  function applyTheme(t) {
    THEME_CACHE = t || null;
    var st = $("rv-theme-style");
    if (!st) { st = document.createElement("style"); st.id = "rv-theme-style"; document.head.appendChild(st); }
    if (!t) { st.textContent = ""; return; }
    var map = { bg: "--bg", bg2: "--bg-2", card: "--card", card2: "--card-2", ink: "--ink", muted: "--muted", brand: "--brand", brand2: "--brand-2", cyan: "--cyan", gold: "--gold", accent: "--accent", cream: "--cream", ok: "--ok", bad: "--bad" };
    var css = ":root{", c = t.colors || {};
    Object.keys(map).forEach(function (k) { if (c[k]) css += map[k] + ":" + c[k] + " !important;"; });
    if (t.fontFamily) css += "--rv-font:" + t.fontFamily + ";";
    css += "}";
    if (t.fontFamily) css += "body,button,input,textarea,select{font-family:RVFancy,var(--rv-font),system-ui,sans-serif !important}";
    if (t.radius != null) css += ".btn,.glass,.rv-card,.card,.gb-slot,.gf-chip{border-radius:" + Number(t.radius) + "px}";
    if (t.bgImage && themeIsUrl(t.bgImage)) css += "body{background-image:url('" + t.bgImage + "');background-size:cover;background-attachment:fixed}";
    if (t.customCss) css += "\n" + t.customCss;
    st.textContent = css;
    if (t.fontUrl && /^https:\/\/fonts\.googleapis\.com\//.test(t.fontUrl) && !$("rv-theme-font")) {
      var l = document.createElement("link"); l.id = "rv-theme-font"; l.rel = "stylesheet"; l.href = t.fontUrl; document.head.appendChild(l);
    }
    if (t.appName) document.title = t.appName;
    applyThemeDom(t);
    if (!themeObserver && global.MutationObserver) {
      themeObserver = new MutationObserver(function () {
        if (themeBusy) return; clearTimeout(themeTimer);
        themeTimer = setTimeout(function () { applyThemeDom(THEME_CACHE); }, 250);
      });
      themeObserver.observe(document.body, { childList: true, subtree: true });
    }
  }
  if (THEME_CACHE) { try { applyTheme(THEME_CACHE); } catch (e) { /* */ } }
  function startAdminConfigListeners() {
    onDb("app", cloud.db.ref("luckySettings"), "value", function (snap) {
      var v = snap.val() || {};
      LUCKY.enabled = v.enabled !== false; LUCKY.gifts = v.gifts || {}; LUCKY.general = v.general || null;
    });
    onDb("app", cloud.db.ref("appConfig/theme"), "value", function (snap) {
      var t = snap.val() || null;
      try { global.localStorage.setItem("rv_theme_cache_v1", JSON.stringify(t)); } catch (e) { /* */ }
      applyTheme(t);
    });
  }

  function giftSheet() {
    try {
      if (!S || !S.me) { toast("\u0627\u0646\u062a\u0638\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u062d\u0633\u0627\u0628"); return; }
      if (!getRoom(UI.roomId)) { toast("\u0627\u062f\u062e\u0644 \u063a\u0631\u0641\u0629 \u0623\u0648\u0644\u0627\u064b \u0644\u0625\u0631\u0633\u0627\u0644 \u0647\u062f\u064a\u0629"); return; }
      giftSheetInner();
    } catch (e) {
      try { console.error("[gift-sheet]", e); } catch (e2) { /* */ }
      toast("\u062a\u0639\u0630\u0631 \u0641\u062a\u062d \u0635\u0646\u062f\u0648\u0642 \u0627\u0644\u0647\u062f\u0627\u064a\u0627: " + ((e && e.message) || e));
    }
  }
  /* ===== صندوق الهدايا (تصميم جديد): المستلمون فوق — الأقسام — شبكة الهدايا — شريط الإرسال ===== */
  function ensureGiftSheetStyle() {
    if ($("gx-style")) return;
    var st = document.createElement("style"); st.id = "gx-style";
    st.textContent =
      ".gx{display:flex;flex-direction:column;min-height:0;flex:1 1 auto;max-height:inherit;color:#fff}" +
      ".gx-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 2px}" +
      ".gx-ttl{font-size:17px;font-weight:900}.gx-to{font-size:12.5px;font-weight:700;color:#9a9aa3}" +
      ".gx-who{display:flex;gap:12px;overflow-x:auto;padding:10px 16px 12px;scrollbar-width:none;flex:0 0 auto}" +
      ".gx-who::-webkit-scrollbar{display:none}" +
      ".gx-p{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:5px;width:58px;background:none;border:0;color:#9a9aa3;font:inherit;font-size:11px;font-weight:700;padding:0;cursor:pointer}" +
      ".gx-p.on{color:#fff}" +
      ".gx-pw{position:relative}" +
      ".gx-pa{width:48px;height:48px;border-radius:50%;overflow:hidden;background:#26262b;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:#fff;border:2px solid transparent;opacity:.55;transition:opacity .15s,box-shadow .15s}" +
      ".gx-pa img{width:100%;height:100%;object-fit:cover}" +
      ".gx-p.on .gx-pa{border-color:var(--brand);opacity:1;box-shadow:0 0 0 3px rgba(106,90,205,.38)}" +
      ".gx-chk{position:absolute;bottom:-2px;right:-2px;width:18px;height:18px;border-radius:50%;background:var(--brand);color:#fff;font-size:11px;font-weight:900;display:none;align-items:center;justify-content:center;border:2px solid #0b0b0d}" +
      ".gx-p.on .gx-chk{display:flex}" +
      ".gx-pn{max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".gx-tabs{display:flex;gap:8px;padding:10px 16px;overflow-x:auto;scrollbar-width:none;border-top:1px solid rgba(255,255,255,.08);flex:0 0 auto}" +
      ".gx-tabs::-webkit-scrollbar{display:none}" +
      ".gx-tab{flex:0 0 auto;border:0;border-radius:999px;padding:8px 15px;background:#1d1d22;color:#a5a5ad;font:inherit;font-size:14px;font-weight:800;white-space:nowrap}" +
      ".gx-tab.on{background:#fff;color:#0b0b0d}.gx-tab.lk.on{background:linear-gradient(135deg,#34d399,#10b981);color:#04210f}" +
      ".gx-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:4px 12px 12px;overflow-y:auto;flex:1 1 auto;min-height:160px;align-content:start;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}" +
      ".gx-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px 8px;border-radius:14px;background:#15151a;border:2px solid transparent;cursor:pointer;text-align:center}" +
      ".gx-it.sel{border-color:var(--brand);background:#1b2236}" +
      ".gx-ic{height:56px;display:flex;align-items:center;justify-content:center;font-size:40px;line-height:1}" +
      ".gx-ic img{max-width:60px;max-height:56px;object-fit:contain}" +
      ".gx-nm{font-size:12px;font-weight:700;color:#cfcfd4;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".gx-pr{font-size:13px;font-weight:800;color:#ffd24a;display:flex;align-items:center;gap:3px}" +
      ".gx-mx{font-size:10px;font-weight:700;color:#9a9aa3;direction:ltr}" +
      ".gx-lkb{position:absolute;top:4px;left:5px;font-size:12px}" +
      ".gx-hint{padding:0 16px 8px;font-size:12px;font-weight:700;color:#8fd3ff;text-align:center;flex:0 0 auto}" +
      ".gx-empty{grid-column:1/-1;text-align:center;color:#85858c;padding:36px 12px;font-size:14px;line-height:1.7}" +
      ".gx-foot{display:flex;align-items:center;gap:10px;padding:10px 14px 12px;border-top:1px solid rgba(255,255,255,.08);background:#0b0b0d;flex:0 0 auto}" +
      ".gx-bal{display:flex;align-items:center;gap:6px;background:#1d1d22;border-radius:999px;padding:10px 14px;font-size:15px;font-weight:800;white-space:nowrap}" +
      ".gx-qw{position:relative}" +
      ".gx-q{border:0;border-radius:999px;padding:11px 14px;font:inherit;font-size:15px;font-weight:800;color:#fff;background:#2a2b30;white-space:nowrap}" +
      ".gx-qp{display:none;position:absolute;bottom:54px;right:0;flex-direction:column;gap:2px;background:#2a2b2f;border-radius:14px;padding:6px;min-width:76px;box-shadow:0 10px 30px rgba(0,0,0,.6);z-index:5;max-height:40vh;overflow-y:auto}" +
      ".gx-qp button{border:0;background:none;color:#e5e5ea;font:inherit;font-size:16px;font-weight:800;padding:8px 12px;border-radius:10px}" +
      ".gx-qp button.on{background:var(--brand);color:#fff}" +
      ".gx-send{flex:1;border:0;border-radius:999px;padding:12px 14px;font:inherit;font-size:16px;font-weight:900;color:#0b1020;background:linear-gradient(180deg,#8cb6ff,var(--brand));white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px}" +
      ".gx-send:disabled{opacity:.45}.gx-send.low{background:#ef4444;color:#fff}";
    document.head.appendChild(st);
  }

  function giftSheetInner() {
    var r = getRoom(UI.roomId); if (!r) return;
    hideRepeatButton(); ensureGiftFxStyle(); ensureGiftSheetStyle();
    var me = S.me.id, targets = [me]; /* أنت دايماً أول واحد في القائمة — تقدر ترسل لنفسك حتى لو لوحدك في الغرفة */
    getRoomParticipantIds(r).forEach(function (id) { if (id && id !== me && targets.indexOf(id) < 0) targets.push(id); });
    if (UI.giftTarget && targets.indexOf(UI.giftTarget) < 0) targets.push(UI.giftTarget);
    var picked = {};
    picked[(UI.giftTarget && targets.indexOf(UI.giftTarget) >= 0) ? UI.giftTarget : (targets[1] || me)] = true;

    var gifts = getActiveGifts().filter(function (g) { return g && g.id; });
    if (!gifts.length) {
      openSheet("<h3>🎁 صندوق الهدايا</h3><div class='empty'>جاري تحميل الهدايا...</div>");
      pullGiftsFromServer(function () {
        if (getActiveGifts().length && UI.roomId) giftSheetInner();
        else openSheet("<h3>🎁 صندوق الهدايا</h3><div class='empty'>لا توجد هدايا متاحة حالياً.</div>");
      });
      return;
    }

    var TABS = [
      { k: "عادة", t: "🎁 عادية" }, { k: "الحظ", t: "🍀 الحظ", lk: 1 }, { k: "هدايا", t: "💝 هدايا" },
      { k: "فعالية", t: "🎉 فعالية" }, { k: "العالم", t: "🌍 العالم" }, { k: "PRO", t: "💎 الحظ Pro" }, { k: "مشاهير", t: "⭐ مشاهير" }, { k: "VIP", t: "👑 VIP" }, { k: "CB", t: "💞 CB" }
    ];
    function tabOf(g) {
      if (String(g.category || g.cat || "").trim() === "PRO") return "PRO";
      if (isLuckyGift(g)) return "الحظ";
      var c = String(g.category || g.cat || "").trim();
      return (c === "العالم" || c === "هدايا" || c === "فعالية" || c === "مشاهير" || c === "VIP" || c === "CB") ? c : "عادة";
    }
    var counts = {}; gifts.forEach(function (g) { var k = tabOf(g); counts[k] = (counts[k] || 0) + 1; });
    var tabs = TABS.filter(function (x) { return x.k === "عادة" || x.k === "الحظ" || counts[x.k]; });
    var tab = counts["عادة"] ? "عادة" : ((tabs.filter(function (x) { return counts[x.k]; })[0] || tabs[0]).k);
    var chosen = null, selQty = 1, qtyOpen = false, busy = false;

    openSheet(
      "<div class='gx'>" +
        "<div class='gx-top'><div class='gx-ttl'>🎁 إرسال هدية</div><div class='gx-to' id='gx-to'></div></div>" +
        "<div class='gx-who' id='gx-who'></div>" +
        "<div class='gx-tabs' id='gx-tabs'></div>" +
        "<div class='gx-grid' id='gx-grid'></div>" +
        "" +
        "<div class='gx-foot'><div class='gx-bal' id='gx-bal'></div>" +
          "<div class='gx-qw'><div class='gx-qp' id='gx-qp'></div><button type='button' class='gx-q' id='gx-q'></button></div>" +
          "<button type='button' class='gx-send' id='gx-send'></button></div>" +
      "</div>");
    $("sheet").classList.add("gift-sheet");

    function pickedList() { return targets.filter(function (t) { return picked[t]; }); }
    function giftOf(id) { return gifts.filter(function (g) { return g.id === id; })[0] || null; }
    function avatarOf(t) {
      var u = resolveLiveUser(t);
      return (u && u.photo) ? "<img src='" + esc(u.photo) + "' alt=''>" : "<span>" + esc(initials(u && u.name)) + "</span>";
    }
    function nameOf(t) {
      if (t === me) return "أنا";
      var n = String((resolveLiveUser(t) || {}).name || "").trim();
      return n ? n.split(/\s+/)[0] : "مستخدم";
    }
    function drawWho() {
      var list = pickedList(), allOn = list.length === targets.length, html = "";
      if (targets.length > 2) html += "<button type='button' class='gx-p" + (allOn ? " on" : "") + "' data-all='1'><div class='gx-pw'><div class='gx-pa'>👥</div><i class='gx-chk'>✓</i></div><div class='gx-pn'>الكل</div></button>";
      html += targets.map(function (t) {
        return "<button type='button' class='gx-p" + (picked[t] ? " on" : "") + "' data-t='" + esc(t) + "'><div class='gx-pw'><div class='gx-pa'>" + avatarOf(t) + "</div><i class='gx-chk'>✓</i></div><div class='gx-pn'>" + esc(nameOf(t)) + "</div></button>";
      }).join("");
      $("gx-who").innerHTML = html;
      $("gx-to").textContent = !list.length ? "اختر مستلم" : (list.length === 1 ? ("إلى: " + (list[0] === me ? "نفسك" : nameOf(list[0]))) : ("إلى: " + list.length + " أشخاص"));
    }
    function drawTabs() {
      $("gx-tabs").innerHTML = tabs.map(function (x) {
        return "<button type='button' class='gx-tab" + (x.lk ? " lk" : "") + (x.k === tab ? " on" : "") + "' data-tab='" + esc(x.k) + "'>" + x.t + "</button>";
      }).join("");
    }
    function drawGrid() {
      var list = gifts.filter(function (g) { return tabOf(g) === tab; });
      var empty = (tab === "الحظ") ? "هدايا الحظ غير متاحة حالياً" : "لا توجد هدايا في هذا القسم";
      $("gx-grid").innerHTML = list.length ? list.map(function (g) {
        var lk = isLuckyGift(g);
        var pro = tabOf(g) === "PRO", px = Number(S.appSettings && S.appSettings.luckyPro && S.appSettings.luckyPro.mult) || 10;
        return "<div class='gx-it" + (pro ? " pro" : "") + (g.id === chosen ? " sel" : "") + "' data-g='" + esc(g.id) + "'>" + (pro ? "<span class='gx-pb'>×" + px + "</span><span class='gx-pd'>حظ Pro</span>" : lk ? "<span class='gx-lkb'>🍀</span>" : "") +
          "<div class='gx-ic'>" + (gImg(g.image) ? "<img src='" + esc(gSmall(g.image)) + "' alt='' loading='lazy' decoding='async'>" : esc(g.e || "🎁")) + "</div>" +
          "<div class='gx-nm'>" + esc(g.n || "") + "</div>" +
          "<div class='gx-pr'>" + fmtCoins((Number(g.p) || 0) * selQty * Math.max(1, pickedList().length)) + " <i class='cn'></i></div>" + ((selQty > 1 || pickedList().length > 1) ? "<div class='gx-mx'>" + fmtCoins(g.p || 0) + " × " + selQty + (pickedList().length > 1 ? " × " + pickedList().length : "") + "</div>" : "") + "</div>";
      }).join("") : "<div class='gx-empty'>" + empty + "</div>";
      rvProCardCss();
    }
    function drawFoot() {
      var g = giftOf(chosen), n = pickedList().length, bal = getTotalSpendableCoins();
      var total = g ? Math.max(0, Number(g.p) || 0) * selQty * n : 0;
      $("gx-bal").innerHTML = "<span>" + fmtCoins(bal) + "</span> <i class='cn'></i>";
      $("gx-q").innerHTML = "×" + selQty + " ▾";
      var qp = $("gx-qp"); qp.style.display = qtyOpen ? "flex" : "none";
      qp.innerHTML = (tab === "PRO" ? [1, 5, 10, 66, 100] : [1, 5, 10, 20, 50, 100]).map(function (q) { return "<button type='button' class='" + (q === selQty ? "on" : "") + "' data-q='" + q + "'>" + q + "</button>"; }).join("");
      var sb = $("gx-send");
      sb.className = "gx-send" + (g && total > bal ? " low" : "");
      sb.disabled = busy || !g || !n;
      sb.innerHTML = !g ? "اختر هدية" : (!n ? "اختر مستلم" : (total > bal ? "رصيدك غير كافٍ" : "إرسال · " + fmtCoins(total) + " <i class='cn'></i>"));
    }

    $("gx-who").onclick = function (e) {
      var b = e.target.closest && e.target.closest(".gx-p"); if (!b) return;
      if (b.getAttribute("data-all")) { var all = pickedList().length !== targets.length; targets.forEach(function (t) { picked[t] = all; }); }
      else { var t = b.getAttribute("data-t"); picked[t] = !picked[t]; }
      drawWho(); drawGrid(); drawFoot();
    };
    $("gx-tabs").onclick = function (e) {
      var b = e.target.closest && e.target.closest(".gx-tab"); if (!b) return;
      tab = b.getAttribute("data-tab"); chosen = null; qtyOpen = false; if ((tab === "PRO" ? [1, 5, 10, 66, 100] : [1, 5, 10, 20, 50, 100]).indexOf(selQty) < 0) selQty = 1; drawTabs(); drawGrid(); drawFoot();
    };
    $("gx-grid").onclick = function (e) {
      var it = e.target.closest && e.target.closest(".gx-it"); if (!it) return;
      chosen = it.getAttribute("data-g"); drawGrid(); drawFoot();
    };
    $("gx-q").onclick = function () { qtyOpen = !qtyOpen; drawFoot(); };
    $("gx-qp").onclick = function (e) {
      var b = e.target.closest && e.target.closest("[data-q]"); if (!b) return;
      selQty = Number(b.getAttribute("data-q")) || 1; qtyOpen = false; drawGrid(); drawFoot();
    };
    $("gx-send").onclick = async function () {
      var list = pickedList();
      if (!chosen || busy || giftBusy) return;
      if (!list.length) { toast("اختر مستلم"); return; }
      busy = true; drawFoot();
      var ok = false;
      try { ok = await sendGiftAction({ roomId: r.id, giftId: chosen, targets: list.slice(), qty: selQty }); }
      finally { busy = false; if (!ok && $("gx-send")) drawFoot(); }
    };
    drawWho(); drawTabs(); drawGrid(); drawFoot();
  }

  function renderGiftCup() {
    var list = (S.rooms || []).slice().sort(function (a, b) { return (b.giftTotal || 0) - (a.giftTotal || 0); }).slice(0, 20);
    $("gift-cup-page-content").innerHTML = '<div class="cup-hero"><div class="cup-hero-icon">\ud83c\udfc6</div><div class="cup-hero-title">\u0643\u0623\u0633 \u0627\u0644\u063a\u0631\u0641</div><div class="cup-hero-sub">\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u063a\u0631\u0641 \u062d\u0633\u0628 \u0627\u0644\u0647\u062f\u0627\u064a\u0627</div></div>' +
      list.map(function (x, i) { return '<div class="cup-rank-row"><span class="cup-rank-number">' + (i < 3 ? ["\ud83e\udd47", "\ud83e\udd48", "\ud83e\udd49"][i] : i + 1) + '</span><b style="flex:1">' + esc(x.name) + '</b><span>' + fmtCoins(x.giftTotal || 0) + ' \ud83e\ude99</span></div>'; }).join("");
  }
  function openGiftCup() { $("gift-cup-page").setAttribute("data-kind", "rooms"); renderGiftCup(); $("gift-cup-page").classList.add("open"); }

  /* كاس الغرفة: ترتيب المستخدمين حسب الهدايا الذي بعتوها جوه الغرفة هذه */
  function renderRoomCup() {
    var r = getRoom(UI.roomId), box = $("gift-cup-page-content"); if (!r || !box) return;
    var map = r.giftSenders || {}, me = S.me.id;
    var list = Object.keys(map).map(function (id) { return { id: id, v: Number(map[id]) || 0 }; })
      .filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 50);
    var total = list.reduce(function (a, x) { return a + x.v; }, 0);
    var medals = ["\ud83e\udd47", "\ud83e\udd48", "\ud83e\udd49"];
    var h = '<div class="rc-hero"><div class="rc-ic">\ud83c\udfc6</div><div class="rc-t">كاس ' + esc(r.name || "الغرفة") + '</div>' +
      '<div class="rc-s">أكتر المستخدمين إرسالاً للهدايا داخل الغرفة</div><div class="rc-tot">' + fmtCoins(total) + ' \ud83e\ude99 إجمالي الهدايا</div></div>';
    if (!list.length) { box.innerHTML = h + '<div class="rc-empty">بعد محدش بعت هدية في الغرفة هذه \ud83c\udf81<br>أرسل أول هدية وخلّي اسمك يتصدر الكاس!</div>'; return; }
    var top3 = list.slice(0, 3);
    h += '<div class="rc-podium">' + top3.map(function (x, i) {
      var u = resolveLiveUser(x.id);
      return '<div class="rc-pod p' + (i + 1) + '" data-user="' + esc(x.id) + '"><div class="rc-medal">' + medals[i] + '</div>' + avatarHTML(u, "lg") +
        '<b>' + esc(u.name) + '</b><span class="rc-amt">' + fmtCoins(x.v) + ' \ud83e\ude99</span></div>';
    }).join("") + '</div>';
    h += list.slice(3).map(function (x, i) {
      var u = resolveLiveUser(x.id);
      return '<div class="rc-row' + (x.id === me ? ' rc-me' : '') + '" data-user="' + esc(x.id) + '"><span class="rc-n">' + (i + 4) + '</span>' + avatarHTML(u, "sm") +
        '<b>' + esc(u.name) + '</b><span class="rc-amt">' + fmtCoins(x.v) + ' \ud83e\ude99</span></div>';
    }).join("");
    box.innerHTML = h;
    var rows = box.querySelectorAll("[data-user]");
    for (var k = 0; k < rows.length; k++) rows[k].onclick = function () { showUserSheet(this.getAttribute("data-user")); };
  }
  function openRoomCup() { var pg = $("gift-cup-page"); pg.setAttribute("data-kind", "room"); renderRoomCup(); pg.classList.add("open"); }


  /* ===== قائمة الترتيب: غرفة / مساهمة (الثروة) / الشهرة (الجاذبية) × يومي / أسبوعي / شهري ===== */
  var RK = { kind: "room", per: "d", data: {}, timer: 0, reqId: 0 };
  var RK_STAR = '<svg viewBox="0 0 24 24"><defs><linearGradient id="rkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff176"/><stop offset="1" stop-color="#f9a825"/></linearGradient></defs><path d="M12 2.2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.3 1.3-6.6L2.5 9.1l6.6-.8z" fill="url(#rkg)" stroke="#b9770e" stroke-width=".8" stroke-linejoin="round"/></svg>';
  var RK_TROPHY = '<svg viewBox="0 0 64 64"><defs><linearGradient id="rkt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".55" stop-color="#ffc83a"/><stop offset="1" stop-color="#c9780c"/></linearGradient></defs><path d="M18 8h28v16c0 9-6 15-14 15S18 33 18 24z" fill="url(#rkt)" stroke="#8a5200" stroke-width="1.5"/><path d="M18 12H8c0 9 4 15 11 16M46 12h10c0 9-4 15-11 16" fill="none" stroke="#e8a317" stroke-width="3.5" stroke-linecap="round"/><path d="M28 39h8v8h-8z" fill="#d98a10"/><rect x="19" y="47" width="26" height="8" rx="2.5" fill="url(#rkt)" stroke="#8a5200" stroke-width="1.4"/><path d="M32 14l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#fff8d6" opacity=".9"/></svg>';
  function rkCrown(i) {
    var c = [["#fff6b0", "#ffc928", "#b9770e", "#ffe27a"], ["#f3fbff", "#8ac8ff", "#3f78c4", "#d6efff"], ["#ffe7da", "#e5a083", "#a85f4a", "#ffd2bd"]][i], g = "rkc" + i;
    return '<svg class="rk-crown" viewBox="0 0 120 48"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient></defs>' +
      '<path d="M2 24c14-2 26 0 40 8-12 0-26-2-40-8zM118 24c-14-2-26 0-40 8 12 0 26-2 40-8zM10 30c12 0 22 1 34 8-10 0-24-2-34-8zM110 30c-12 0-22 1-34 8 10 0 24-2 34-8z" fill="url(#' + g + ')" opacity=".95"/>' +
      '<path d="M40 38l-4-24 11 11 7-17 7 17 11-11-4 24z" fill="url(#' + g + ')" stroke="' + c[2] + '" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<rect x="40" y="36" width="40" height="6" rx="3" fill="url(#' + g + ')" stroke="' + c[2] + '" stroke-width="1.2"/>' +
      '<circle cx="36" cy="14" r="2.2" fill="' + c[3] + '"/><circle cx="60" cy="8" r="2.4" fill="' + c[3] + '"/><circle cx="84" cy="14" r="2.2" fill="' + c[3] + '"/>' +
      '<text x="60" y="33" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" stroke="' + c[2] + '" stroke-width=".7" paint-order="stroke" font-family="Arial">' + (i + 1) + '</text></svg>';
  }
  function rkFmt(n) { n = Math.floor(Number(n) || 0); if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B"; if (n >= 1e6) return (n / 1e6).toFixed(2) + "M"; if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K"; return String(n); }
  function rkEntity(x) {
    if (RK.kind === "room") {
      var r = getRoom(x.id) || {};
      return { name: r.name || "غرفة", media: '<div class="rk-rm">' + (r.roomPhoto ? '<img src="' + esc(r.roomPhoto) + '" alt="" loading="lazy" onerror="this.remove()">' : "🎙️") + "</div>", chips: "", click: "data-room" };
    }
    var u = resolveLiveUser(x.id), vip = getEffectiveVip(u), lv = RK.kind === "charm" ? getCharmLevel(u.charm) : computeLevelFromXp(u.xp || 0);
    return { name: u.name || "مستخدم", media: avatarHTML(u, ""), click: "data-user",
      chips: (vip > 0 ? '<span class="rk-chip rk-vip">VIP' + vip + "</span>" : "") + '<span class="rk-chip rk-lv">' + lv + "</span>" };
  }
  function rkRowHtml(x, i) {
    var e = rkEntity(x), top = i < 3, attr = e.click + '="' + esc(x.id) + '"', val = '<span class="rk-val">' + RK_STAR + "<span>" + rkFmt(x.v) + "</span></span>";
    var mid = '<div class="rk-mid"><div class="rk-nm">' + esc(e.name) + '</div><div class="rk-chips">' + e.chips + "</div></div>";
    if (top) return '<div class="rk-card r' + (i + 1) + '" ' + attr + ">" + rkCrown(i) + '<div class="rk-av">' + e.media + "</div>" + mid + val + "</div>";
    return '<div class="rk-row' + (x.id === S.me.id ? " me" : "") + '" ' + attr + '><span class="rk-n">' + (i + 1) + '</span><div class="rk-av">' + e.media + "</div>" + mid + val + "</div>";
  }
  function rkRender() {
    var box = $("rk-body"), d = RK.data[RK.kind + RK.per], me = $("rk-me");
    if (!box) return;
    if (!d) { box.innerHTML = '<div class="rk-load">جارِ التحميل…</div>'; me.style.display = "none"; return; }
    if (d.err) { box.innerHTML = '<div class="rk-empty"><span class="e">📡</span>' + esc(d.err) + '<br><span style="text-decoration:underline" id="rk-retry">إعادة المحاولة</span></div>'; me.style.display = "none"; var rt = $("rk-retry"); if (rt) rt.onclick = function () { rkLoad(true); }; return; }
    if (!d.rows.length) { box.innerHTML = '<div class="rk-empty"><span class="e">🏆</span>لا يوجد ترتيب بعد في الفترة هذه<br>أول هدية هتحط صاحبها في الصدارة!</div>'; }
    else box.innerHTML = d.rows.map(rkRowHtml).join("");
    if (RK.kind === "room") me.style.display = "none";
    else {
      var u = resolveLiveUser(S.me.id), idx = -1, k; for (k = 0; k < d.rows.length; k++) if (d.rows[k].id === S.me.id) { idx = k; break; }
      me.style.display = "flex";
      me.innerHTML = '<div class="rk-av">' + avatarHTML(u, "") + '</div><div><div class="t">ترتيبي</div><div class="nm">' + esc(u.name || "") + '</div></div><div class="rank"><b>' + (idx >= 0 ? idx + 1 : "—") + "</b><span>" + (idx >= 0 ? "المركز" : "خارج الـ50") + '</span></div><span class="rk-val">' + RK_STAR + "<span>" + rkFmt(d.mine) + "</span></span>";
    }
  }
  function rkTick() {
    var d = RK.data[RK.kind + RK.per], el = $("rk-cd"); if (!el) return;
    if (!d || !d.resetAt) { el.innerHTML = ""; return; }
    var s = Math.max(0, Math.floor((d.resetAt - (Date.now() + (d.skew || 0))) / 1000)), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60, p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    el.innerHTML = "يتجدد الترتيب بعد <b>" + (dd ? dd + " يوم " : "") + p2(hh) + ":" + p2(mm) + ":" + p2(ss) + "</b>";
    if (s === 0 && !RK.reload) { RK.reload = true; setTimeout(function () { RK.reload = false; delete RK.data[RK.kind + RK.per]; rkLoad(true); }, 2500); }
  }
  async function rkLoad(force) {
    var key = RK.kind + RK.per, c = RK.data[key], id = ++RK.reqId;
    if (c && !c.err && !force && Date.now() - c.at < 20000) { rkRender(); rkTick(); return; }
    if (!c || c.err) { delete RK.data[key]; rkRender(); }
    var res = await callEconomyApi("rankings", { kind: RK.kind, period: RK.per });
    if (res && res.ok) RK.data[key] = { rows: res.rows || [], mine: res.mine || 0, resetAt: res.resetAt, skew: (res.now || Date.now()) - Date.now(), at: Date.now() };
    else if (!c) RK.data[key] = { err: (res && res.error) || "تعذر تحميل الترتيب", rows: [] };
    if (id === RK.reqId || RK.data[key]) { rkRender(); rkTick(); }
  }
  function rkSync() {
    ["room", "wealth", "charm"].forEach(function (k) { var b = $("rk-t-" + k); if (b) b.classList.toggle("on", RK.kind === k); });
    ["d", "w", "m"].forEach(function (k) { var b = $("rk-p-" + k); if (b) b.classList.toggle("on", RK.per === k); });
  }
  function openRank() {
    var pg = $("rk-page"); if (!pg) return;
    pg.classList.add("open"); pg.setAttribute("aria-hidden", "false"); rkSync(); rkLoad(false);
    clearInterval(RK.timer); RK.timer = setInterval(rkTick, 1000);
  }
  function closeRank() { var pg = $("rk-page"); if (pg) { pg.classList.remove("open"); pg.setAttribute("aria-hidden", "true"); } clearInterval(RK.timer); var h = $("rk-help"); if (h) h.classList.remove("open"); }
  function rkHelp() {
    var T = { room: ["غرفة", "يعتمد ترتيب الغرف على القيمة الإجمالية للهدايا المُرسلة داخل الغرفة."],
      wealth: ["مساهمة", "المساهمة = الثروة: يعتمد ترتيبك على إجمالي قيمة الهدايا التي أرسلتها للآخرين (1 عملة = 1 ثروة، وهدايا الحظ كل 10 = 1)."],
      charm: ["الشهرة", "الشهرة = الجاذبية: يعتمد ترتيبك على إجمالي قيمة الهدايا التي استلمتها."] }[RK.kind];
    $("rk-hb").innerHTML = "<h3>" + T[0] + "</h3><div>" + T[1] + "</div><div style='margin-top:10px'>الفترة الإحصائية:</div>" +
      "<div>• الترتيب اليومي يُحتسب الساعة 00:00 (UTC+3)</div><div>• الترتيب الأسبوعي يُحتسب الساعة 00:00 كل يوم أحد (UTC+3)</div><div>• الترتيب الشهري يُحتسب الساعة 00:00 في اليوم الأول من كل شهر (UTC+3)</div>" +
      "<div style='margin-top:6px'>كل هدية تُرسل في أي غرفة تُحتسب تلقائياً في الترتيب.</div><span class='ok' id='rk-ok'>تمام</span>";
    $("rk-help").classList.add("open"); $("rk-ok").onclick = function () { $("rk-help").classList.remove("open"); };
  }
  function rkInit() {
    var pg = $("rk-page"); if (!pg || pg.getAttribute("data-init")) return; pg.setAttribute("data-init", "1");
    ["room", "wealth", "charm"].forEach(function (k) { $("rk-t-" + k).onclick = function () { RK.kind = k; rkSync(); rkLoad(false); }; });
    ["d", "w", "m"].forEach(function (k) { $("rk-p-" + k).onclick = function () { RK.per = k; rkSync(); rkLoad(false); }; });
    $("rk-back").onclick = closeRank; $("rk-q").onclick = rkHelp; $("rk-ref").onclick = function () { rkLoad(true); };
    $("rk-help").onclick = function (e) { if (e.target === this) this.classList.remove("open"); };
    $("rk-body").onclick = function (e) {
      var r = e.target.closest && e.target.closest("[data-room]"); if (r) { closeRank(); openRoom(r.getAttribute("data-room")); return; }
      var u = e.target.closest && e.target.closest("[data-user]"); if (u) showUserSheet(u.getAttribute("data-user"));
    };
  }

  /* ===== كاس الغرفة اليومي + قائمة المساهمات (يومي / أسبوعي / شهري) ===== */
  var RC = { per: "d", data: {}, pill: { roomId: "", v: 0, at: 0, gt: -1 } };
  function rcCoin() { return "<b></b>"; }
  function rcPillTouch(r) {
    var el = $("rc-pill-v"), row = $("rc-pillrow"); if (!el || !r) return;
    var P = RC.pill, gt = Number(r.giftTotal || 0);
    if (P.roomId !== r.id) { P.roomId = r.id; P.v = 0; P.at = 0; P.gt = -1; }
    el.textContent = rkFmt(P.v);
    if (Date.now() - P.at > 25000 || (P.gt !== gt && Date.now() - P.at > 3000)) {
      P.at = Date.now(); P.gt = gt;
      callEconomyApi("roomRank", { roomId: r.id, period: "d" }).then(function (res) {
        if (res && res.ok && P.roomId === r.id) { P.v = res.total || 0; el.textContent = rkFmt(P.v); }
      });
    }
  }
  function rcRender() {
    var box = $("rc-scroll"), d = RC.data[RC.per], me = S.me.id; if (!box) return;
    var tabs = box.parentNode.querySelectorAll(".rc-tb"); for (var t = 0; t < tabs.length; t++) tabs[t].classList.toggle("on", tabs[t].getAttribute("data-p") === RC.per);
    if (!d) { box.innerHTML = '<div class="rc-empty">جارِ التحميل…</div>'; $("rc-tot").innerHTML = ""; return; }
    if (d.err) { box.innerHTML = '<div class="rc-empty"><span>📡</span>' + esc(d.err) + "</div>"; return; }
    $("rc-tot").innerHTML = "إجمالي الغرفة " + rkFmt(d.total) + " " + RK_STAR;
    if (!d.rows.length) { box.innerHTML = '<div class="rc-empty"><span>🎁</span>لا يوجد مساهمات بعد في الفترة هذه<br>أرسل هدية وخلّي اسمك أول واحد!</div>'; return; }
    var top = d.rows.slice(0, 3), order = [2, 0, 1], h = '<div class="rc-pod">';
    order.forEach(function (i) {
      var x = top[i]; if (!x) { h += '<div class="rc-p"></div>'; return; }
      var u = resolveLiveUser(x.id);
      h += '<div class="rc-p p' + (i + 1) + '" data-user="' + esc(x.id) + '">' + '<div class="rc-pa">' + avatarHTML(u, "") + '</div><div class="rc-pn">' + esc(u.name || "مستخدم") + '</div><div class="rc-pv">' + rcCoin() + "<span>" + fmtCoins(x.v) + '</span></div><div class="rc-num">' + (i + 1) + "</div></div>";
    });
    h += "</div>";
    h += d.rows.slice(3).map(function (x, k) {
      var u = resolveLiveUser(x.id), vip = getEffectiveVip(u);
      return '<div class="rc-row' + (x.id === me ? " me" : "") + '" data-user="' + esc(x.id) + '"><span class="n">' + (k + 4) + '</span><div class="av">' + avatarHTML(u, "") + '</div><div class="nm">' + esc(u.name || "مستخدم") + (vip > 0 ? ' <span class="rk-chip rk-vip">VIP' + vip + "</span>" : "") + '</div><span class="pv">' + rcCoin() + "<span>" + fmtCoins(x.v) + "</span></span></div>";
    }).join("");
    box.innerHTML = h;
  }
  async function rcLoad(force) {
    var r = getRoom(UI.roomId); if (!r) return;
    var c = RC.data[RC.per];
    if (c && !c.err && !force && c.roomId === r.id && Date.now() - c.at < 15000) { rcRender(); return; }
    if (!c || c.roomId !== r.id || c.err) { delete RC.data[RC.per]; rcRender(); }
    var per = RC.per, res = await callEconomyApi("roomRank", { roomId: r.id, period: per });
    if (res && res.ok) RC.data[per] = { roomId: r.id, rows: res.rows || [], total: res.total || 0, at: Date.now() };
    else if (!RC.data[per]) RC.data[per] = { err: (res && res.error) || "تعذر تحميل المساهمات", rows: [], roomId: r.id };
    if (per === RC.per) rcRender();
  }
  function openRcSheet() {
    if (!getRoom(UI.roomId)) return;
    var sh = $("rc-sheet"); sh.classList.add("open"); RC.data = {}; rcLoad(true);
  }
  function rcInit() {
    var sh = $("rc-sheet"); if (!sh || sh.getAttribute("data-init")) return; sh.setAttribute("data-init", "1");
    sh.onclick = function (e) {
      if (e.target === sh || e.target.id === "rc-x") { sh.classList.remove("open"); return; }
      var tb = e.target.closest && e.target.closest(".rc-tb"); if (tb) { RC.per = tb.getAttribute("data-p"); rcLoad(false); return; }
      var u = e.target.closest && e.target.closest("[data-user]"); if (u) showUserSheet(u.getAttribute("data-user"));
    };
  }

  /* ===== معلومات الغرفة ===== */
  function openRoomInfo() {
    var r = getRoom(UI.roomId); if (!r) return;
    var me = S.me.id, isOwner = r.owner === me, isMod = isRoomModOrOwner(r, me);
    var owner = resolveLiveUser(r.owner), cc = roomCountryCode(r);
    var topic = r.desc || r.topic || "";
    var banIds = Array.isArray(r.bans) ? r.bans : [];
    var lvl = Math.max(0, Math.floor(Math.log10(1 + Number(r.giftTotal || 0)) * 1.5));
    function row(label, valHtml, id, tap) { return '<div class="ri-row' + (tap ? " tap" : "") + '"' + (id ? ' id="' + id + '"' : "") + '><span class="ri-l">' + label + '</span><span class="ri-v">' + valHtml + (tap ? " <i>\u2039</i>" : "") + "</span></div>"; }
    function html() {
      r = getRoom(UI.roomId) || r;
      topic = r.desc || r.topic || "";
      banIds = Array.isArray(r.bans) ? r.bans : [];
      return '<div class="ri">' +
        '<div class="ri-hero"><div class="ri-cover" id="ri-cover">' + (r.roomPhoto ? '<img src="' + esc(r.roomPhoto) + '" alt="">' : "\ud83c\udf99\ufe0f") + (isMod ? '<button type="button" class="ri-edit" id="ri-photo">\ud83d\udcf7</button>' : "") + '</div>' +
        '<div class="ri-head"><div class="ri-name">' + esc(r.name || "REAL VOICE") + '</div><div class="ri-badges">' +
        '<button type="button" class="ri-b id" id="ri-copy">ID ' + esc(roomDisplayId(r)) + ' \u29c9</button>' +
        '<span class="ri-b">' + flagEmoji(cc) + ' ' + esc(countryName(cc)) + '</span>' +
        '<span class="ri-b">Lv.' + lvl + ' \ud83c\udfe0</span>' + (r.priv ? '<span class="ri-b">\ud83d\udd12 خاصة</span>' : "") + '</div></div></div>' +
        '<div class="ri-stats"><div class="ri-stat"><b>' + count(r) + '</b><span>متواجد الآن</span></div>' +
        '<div class="ri-stat"><b>' + fmtCoins(r.giftTotal || 0) + '</b><span>إجمالي الهدايا</span></div>' +
        '<div class="ri-stat"><b>' + ((r.mods || []).length) + '</b><span>المشرفون</span></div></div>' +
        '<div class="ri-sec-t">التفاصيل</div><div class="ri-card">' +
        row("\ud83d\udc51 صاحب الغرفة", esc(owner.name || "—")) +
        row("\ud83c\udff7\ufe0f اسم الغرفة", '<span class="t">' + esc(r.name || "REAL VOICE") + "</span>", "ri-r-name", isOwner) +
        '<div id="ri-box-name"></div>' +
        row("\ud83d\udcac موضوع الغرفة", '<span class="t">' + esc(topic || "—") + "</span>", "ri-r-desc", isOwner) +
        '<div id="ri-box-desc"></div>' +
        row("\ud83d\udce2 إعلان الغرفة", '<span class="t">' + esc((r.pinned || "—").slice(0, 40)) + "</span>", "ri-r-pin", isMod) +
        '<div id="ri-box-pin"></div></div>' +
        (isOwner ? '<div class="ri-sec-t">الخصوصية</div><div class="ri-card">' +
          '<div class="ri-row"><span class="ri-l">\ud83d\udd12 غرفة خاصة <small style="opacity:.6;font-weight:600">(مخفية من الرئيسية)</small></span><button type="button" class="ri-sw' + (r.priv ? " on" : "") + '" id="ri-priv"></button></div>' +
          row("\ud83d\udd11 كلمة سر الدخول", r.passcode ? "\u2022\u2022\u2022\u2022" : "بدون", "ri-r-pass", true) + '<div id="ri-box-pass"></div></div>' : "") +
        '<div class="ri-sec-t">الأعضاء</div><div class="ri-card">' +
        row("\ud83d\udc65 قائمة المتواجدين", count(r) + " شخص", "ri-members", true) +
        (isRoomMember(r.id) ? row("🏠 عضويتي في الغرفة", "مغادرة", "ri-unjoin", true) : "") +
        (isMod ? row("\ud83d\udeab قائمة الحظر", banIds.length + " محظور", "ri-bans", true) + '<div id="ri-box-bans"></div>' : "") + '</div>' +
        '<div class="ri-sec-t">خيارات الغرفة</div><div class="ri-card">' +
        row(UI.roomSpeakerMuted ? "🔊 تشغيل السماعة" : "🔇 كتم السماعة", UI.roomSpeakerMuted ? "مكتومة" : "شغّالة", "ri-spk", true) +
        (isMod ? row("✋ طلب المايك", r.micApprovalMode ? "مفعّل" : "متوقف", "ri-appr", true) : "") +
        (isOwner ? row("🧹 مسح الدردشة للجميع", "", "ri-clear", true) : "") + '</div></div>';
    }
    function paint() { openSheet(html()); var sh = $("sheet"); sh.classList.add("room-info-sheet"); wire(); }
    function inlineEditor(boxId, rowId, opts) {
      var rowEl = $(rowId); if (!rowEl) return;
      rowEl.onclick = function () {
        var box = $(boxId); if (!box) return;
        if (box.innerHTML) { box.innerHTML = ""; return; }
        box.innerHTML = '<div class="ri-edit-box">' + (opts.multi ? '<textarea id="' + boxId + '-in" rows="3" maxlength="' + opts.max + '"></textarea>' : '<input id="' + boxId + '-in" maxlength="' + opts.max + '" placeholder="' + (opts.ph || "") + '">') +
          '<div class="acts"><button type="button" class="btn sm" id="' + boxId + '-ok">حفظ</button><button type="button" class="btn sm ghost" id="' + boxId + '-no">إلغاء</button></div></div>';
        var inp = $(boxId + "-in"); inp.value = opts.get() || ""; inp.focus();
        $(boxId + "-no").onclick = function () { box.innerHTML = ""; };
        $(boxId + "-ok").onclick = function () {
          var v = clean(inp.value || "").trim();
          if (opts.required && !v) { toast("لا يمكن ترك الحقل فارغاً"); return; }
          Promise.resolve(roomRef(r.id).child(opts.key).set(v)).then(function () { toast("تم الحفظ ✅"); r[opts.key] = v; paint(); }).catch(function () { toast("تعذر الحفظ — تأكد من صلاحياتك"); });
        };
      };
    }
    function wire() {
      var cp = $("ri-copy"); if (cp) cp.onclick = function () { try { navigator.clipboard.writeText(roomDisplayId(r)); } catch (e) { /* */ } toast("تم نسخ ID الغرفة ✅"); };
      var ph = $("ri-photo"); if (ph) ph.onclick = function () { var inp = $("room-photo-input"); if (inp) inp.click(); };
      if (isOwner) {
        inlineEditor("ri-box-name", "ri-r-name", { key: "name", max: 30, required: true, get: function () { return r.name; }, ph: "اسم الغرفة" });
        inlineEditor("ri-box-desc", "ri-r-desc", { key: "desc", max: 80, get: function () { return r.desc || r.topic; }, ph: "موضوع الغرفة" });
        inlineEditor("ri-box-pass", "ri-r-pass", { key: "passcode", max: 12, get: function () { return r.passcode; }, ph: "اتركها فارغة لإلغاء كلمة السر" });
        var pv = $("ri-priv"); if (pv) pv.onclick = function () {
          var nv = !r.priv;
          Promise.resolve(roomRef(r.id).child("priv").set(nv)).then(function () { r.priv = nv; toast(nv ? "الغرفة أصبحت خاصة 🔒" : "الغرفة أصبحت عامة 🌍"); paint(); }).catch(function () { toast("تعذر التغيير"); });
        };
      }
      if (isMod) {
        inlineEditor("ri-box-pin", "ri-r-pin", { key: "pinned", max: 140, multi: true, get: function () { return r.pinned; }, ph: "" });
        var bn = $("ri-bans"); if (bn) bn.onclick = function () {
          var box = $("ri-box-bans"); if (!box) return;
          if (box.innerHTML) { box.innerHTML = ""; return; }
          var ids = Array.isArray((getRoom(UI.roomId) || r).bans) ? (getRoom(UI.roomId) || r).bans : [];
          box.innerHTML = ids.length ? ids.map(function (id) { var u = resolveLiveUser(id); return '<div class="ri-ban">' + avatarHTML(u, "sm") + '<b>' + esc(u.name) + '</b><button type="button" class="btn sm ghost" data-unban="' + esc(id) + '">فك الحظر</button></div>'; }).join("") : '<div class="ri-empty">لا يوجد محظورون ✅</div>';
          var ub = box.querySelectorAll("[data-unban]");
          for (var i = 0; i < ub.length; i++) ub[i].onclick = function () {
            var id = this.getAttribute("data-unban"), el = this.parentNode;
            Promise.resolve(roomRef(r.id).child("bans/" + id).remove()).then(function () { toast("تم فك الحظر ✅"); if (el && el.parentNode) el.parentNode.removeChild(el); }).catch(function () { toast("تعذر فك الحظر"); });
          };
        };
      }
      var uj = $("ri-unjoin"); if (uj) uj.onclick = function () { if (global.confirm("تغادر عضوية الغرفة؟")) setRoomMember(r.id, false).then(function (ok) { if (ok) paint(); }); };
      var m = $("ri-members"); if (m) m.onclick = function () { presenceSheet(); };
      var sp = $("ri-spk"); if (sp) sp.onclick = function () { UI.roomSpeakerMuted = !UI.roomSpeakerMuted; applyRoomSpeakerMuteState(); paint(); };
      var ap = $("ri-appr"); if (ap) ap.onclick = function () { var nv = !r.micApprovalMode; Promise.resolve(roomRef(r.id).child("micApprovalMode").set(nv)).then(function () { r.micApprovalMode = nv; paint(); }).catch(function () { toast("تعذر التغيير"); }); };
      var cl = $("ri-clear"); if (cl) cl.onclick = function () {
        if (!global.confirm("مسح كل الرسائل من الغرفة نهائياً؟ محدش هيشوفها آخر.")) return;
        var p = (cloud.on && cloud.db && !UI.isGuest) ? roomRef(r.id).child("msgs").remove() : Promise.resolve();
        Promise.resolve(p).then(function () { r.msgs = []; renderRoomChat(); toast("🧹 تم مسح الدردشة"); saveLocal(); }).catch(function () { toast("تعذر مسح الدردشة"); });
      };
    }
    paint();
  }


  /* ===== الموشن: إيموجي متحرك بيظهر فوق مقعد الذي ضغط عليه (الكتالوج من لوحة التحكم ← 🎭 الموشن) =====
     الكتالوج:  app_settings/emotions/{id} = { id, name, imageUrl, sec, active, order }
     البث للغرفة: بنستخدم rooms/{id}/giftFx بعلامة emo:1 + lk:1 (النسخ القديمة بتتجاهلها ولا يوجد تغيير في قواعد Firebase). */
  var emoLast = 0, emoLive = {};
  function emoCatalog() {
    var o = (S && S.appSettings && S.appSettings.emotions) || {}, a = [];
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (!v || typeof v !== "object" || v.active === false) return;
      if (!/^https:\/\//.test(String(v.imageUrl || ""))) return;
      a.push({ id: v.id || k, name: v.name || "", imageUrl: v.imageUrl, sec: v.sec, order: v.order, createdAt: v.createdAt });
    });
    a.sort(function (x, y) { return (Number(x.order) || 0) - (Number(y.order) || 0) || (Number(x.createdAt) || 0) - (Number(y.createdAt) || 0); });
    return a;
  }
  function ensureEmoStyle() {
    if ($("rv-emo-style")) return;
    var st = document.createElement("style"); st.id = "rv-emo-style";
    st.textContent =
      ".rv-emo{position:fixed;z-index:9992;pointer-events:none!important;object-fit:contain;will-change:transform,opacity;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}" +
      ".emo-wrap{padding:6px 14px 18px;direction:rtl;color:#fff}" +
      ".emo-h{font-weight:900;font-size:16px;text-align:center;padding:4px 0 12px;color:#ffe9a0}" +
      ".emo-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 6px;max-height:44vh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:2px}" +
      ".emo-it{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:0;padding:4px 0;color:#d9d2ff;font:inherit;font-size:10px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
      ".emo-it img{width:min(15vw,62px);height:min(15vw,62px);object-fit:contain;transition:transform .12s}" +
      ".emo-it:active img{transform:scale(.88)}" +
      ".emo-it span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".emo-empty{text-align:center;padding:34px 10px 26px;color:#b9a9ee;font-weight:800;line-height:1.9}" +
      ".emo-empty b{display:block;font-size:44px;margin-bottom:6px;opacity:.85}";
    document.head.appendChild(st);
  }
  function emoSheet() {
    if (!S || !S.me) { toast("انتظر تحميل الحساب"); return; }
    if (!getRoom(UI.roomId)) { toast("ادخل غرفة أولاً"); return; }
    ensureEmoStyle();
    var list = emoCatalog();
    var body = list.length
      ? '<div class="emo-grid">' + list.map(function (e, i) {
          return '<button type="button" class="emo-it" data-emo="' + i + '"><img src="' + esc(e.imageUrl) + '" alt="" decoding="async" draggable="false"><span>' + esc(e.name) + '</span></button>';
        }).join("") + '</div>'
      : '<div class="emo-empty"><b>🎭</b>بعد لا يوجد موشن<br>هيتضاف قريباً</div>';
    openSheet('<div class="emo-wrap"><div class="emo-h">🎭 الموشن</div>' + body + '</div>');
    var sh = $("sheet"); if (sh) sh.classList.add("gift-sheet");
    var g = sh && sh.querySelector(".emo-grid");
    if (g) g.addEventListener("click", function (e) {
      var b = e.target.closest("[data-emo]"); if (!b) return;
      var it = list[Number(b.getAttribute("data-emo"))]; if (it) sendEmotion(it);
    });
  }
  function sendEmotion(it) {
    var r = getRoom(UI.roomId); if (!r || !S || !S.me) return;
    if (seatIndexOf(r, S.me.id) < 0) { toast("اطلع على المايك الأول لكي تستخدم الموشن 🎙️"); return; }
    var now = Date.now(); if (now - emoLast < 1200) return; emoLast = now;
    var sec = Math.max(2, Math.min(8, Number(it.sec) || 4));
    var ev = { emo: 1, lk: 1, uid: S.me.id, id: it.id || "", img: it.imageUrl, sec: sec, t: serverTs() };
    closeSheet();
    showEmotion(ev);
    if (!cloud.on || !cloud.db) return;
    var ref = roomRef(r.id).child("giftFx").push();
    ref.set(ev).then(function () { setTimeout(function () { ref.remove().catch(function () { /* */ }); }, 8000); }).catch(function () { /* */ });
  }
  function showEmotion(ev) {
    if (!ev || !UI.roomId || document.hidden || !/^https:\/\//.test(String(ev.img || ""))) return;
    var pt = lfxSeatPt(ev.uid); if (!pt) return;
    ensureEmoStyle();
    var key = String(ev.uid), old = emoLive[key];
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var size = Math.round(Math.max(72, pt.w * 1.7)), sec = Math.max(2, Math.min(8, Number(ev.sec) || 4));
    var el = document.createElement("img"); el.className = "rv-emo"; el.alt = ""; el.decoding = "async"; el.src = ev.img;
    el.style.cssText = "left:" + Math.round(pt.x - size / 2) + "px;top:" + Math.round(pt.y - size / 2) + "px;width:" + size + "px;height:" + size + "px";
    document.body.appendChild(el); emoLive[key] = el;
    if (el.animate) el.animate([
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(1.14)", opacity: 1, offset: 0.14 },
      { transform: "scale(1)", opacity: 1, offset: 0.22 },
      { transform: "scale(1)", opacity: 1, offset: 0.88 },
      { transform: "scale(.85)", opacity: 0 }
    ], { duration: sec * 1000, easing: "ease-out", fill: "both" });
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); if (emoLive[key] === el) delete emoLive[key]; }, sec * 1000 + 80);
  }

  function wireRoomExtras() {
    on("room-chat", function (e) {
      var av = e.target.closest(".rv-ch-av, .rv-ch-name, .rv-join"); if (!av) return;
      var row = av.closest(".rv-chatrow, .rv-join"), uid = row && row.getAttribute("data-uid");
      if (uid) showUserSheet(uid);
    });
    on("room-seats", function (e) { var s = e.target.closest(".seat"); if (s) seatTapped(Number(s.getAttribute("data-seat"))); });
    (function () {
      /* ضغطة = كتم/فك الكتم — ضغطة مطوّلة = التحكم في مستوى الصوت */
      var mb = $("mic-btn"); if (!mb) return;
      var timer = null, longFired = false;
      function clearT() { if (timer) { clearTimeout(timer); timer = null; } }
      mb.addEventListener("pointerdown", function () { longFired = false; clearT(); timer = setTimeout(function () { longFired = true; timer = null; try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) { /* */ } volumeSheet(); }, 480); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { mb.addEventListener(ev, clearT); });
      mb.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      mb.addEventListener("click", function (e) { if (longFired) { longFired = false; e.preventDefault(); e.stopPropagation(); return; } toggleMic(); });
    })();
    on("room-menu", openRoomInfo);
    on("room-info-btn", openRoomInfo);
    var tabs = document.getElementById("room-tabs");
    if (tabs && !tabs.__w) {
      tabs.__w = 1;
      tabs.addEventListener("click", function (e) {
        var b = e.target.closest("[data-rtab]"); if (!b) return;
        UI.roomTab = b.getAttribute("data-rtab");
        var all = tabs.querySelectorAll("[data-rtab]");
        for (var i = 0; i < all.length; i++) all[i].classList.toggle("active", all[i] === b);
        renderRoomChat();
        var bx = $("room-chat"); if (bx) bx.scrollTop = bx.scrollHeight;
      });
    }
    on("room-gift-dock", giftSheet);
    on("room-emo-btn", emoSheet);
    on("room-games-dock", function () { if (global.RVGames && global.RVGames.open) global.RVGames.open(); else toast("\ud83c\udfae \u0627\u0644\u0623\u0644\u0639\u0627\u0628 \u0642\u0631\u064a\u0628\u0627\u064b"); });
    var tbx = document.querySelector(".room-toolbar");
    on("chip-presence", presenceSheet); on("chip-guide", giftGuideSheet);
    on("room-grid-btn", function () { if (tbx) tbx.classList.toggle("show"); });
    if (tbx) tbx.addEventListener("click", function (e) { if (e.target.closest(".room-tool-pill, .dock-ic")) setTimeout(function () { tbx.classList.remove("show"); }, 120); });
    /* أي ضغطة برة القائمة تقفلها بس (من غير ما تضغط على الذي تحتها) */
    if (tbx) document.addEventListener("click", function (e) {
      if (!tbx.classList.contains("show") || tbx.contains(e.target) || (e.target.closest && e.target.closest("#room-grid-btn"))) return;
      var rv = $("room-view"), open = rv && rv.classList.contains("open");
      tbx.classList.remove("show");
      if (open && rv.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    function openInvite() {
      var ids = (S.friends || []).map(function (x) { return x && typeof x === "object" ? x.id || x.uid : x; });
      openSheet("<h3>\ud83d\udc65 \u062f\u0639\u0648\u0629 \u0623\u0635\u062f\u0642\u0627\u0621</h3>" + (ids.length ? ids.map(function (id) { return personRow(id, "\u0627\u0636\u063a\u0637 \u0644\u0644\u062f\u0639\u0648\u0629"); }).join("") : "<div class='empty'>\u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u0635\u062f\u0642\u0627\u0621 \u0628\u0639\u062f</div>"));
      var rows = $("sheet").querySelectorAll("[data-user]");
      for (var i = 0; i < rows.length; i++) rows[i].onclick = function () { inviteFriendToRoom(this.getAttribute("data-user")); closeSheet(); toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u062f\u0639\u0648\u0629 \u2705"); };
    }
    on("room-friends-btn", openInvite); on("room-mail-btn", openInbox);
    on("chat-avatar", function () { if (UI.dmId) openUserProfile(UI.dmId); });
    on("chat-title", function () { if (UI.dmId) openUserProfile(UI.dmId); });
    on("chat-follow", function () { if (UI.dmId && userRoomOf(UI.dmId)) goFollow(UI.dmId); });
    setInterval(function () { if ($("rv-inbox") || UI.dmId) socialRefresh(); }, 3000);
    on("room-cup-btn", openRoomCup); on("room-cup-top", function () { var b = $("room-cup-btn"); if (b) b.click(); }); rkInit(); ["wealth", "charm", "room"].forEach(function (k) { on("rkc-btn-" + k, function () { RK.kind = k; }); }); on("rk-banner", openRank); rcInit(); on("room-day-pill", openRcSheet);
    on("room-cup-strip", openRoomCup);
    on("room-id-chip", function () { var r = getRoom(UI.roomId); if (!r) return; var v = roomDisplayId(r); try { navigator.clipboard.writeText(v); } catch (e) { /* */ } toast("تم نسخ ID الغرفة: " + v + " ✅"); });
    on("gift-cup-back", function () { $("gift-cup-page").classList.remove("open"); });
    on("room-info-top", function () { $("room-info-btn").click(); });
    on("room-chat-btn", function () { var tn = Date.now(); if (giftBusy || tn - lastGiftEnd < 1500 || tn - sheetClosedAt < 800) return; /* لمسة زيادة بعد إرسال هدية متفتحش الشات بالغلط */ var d = $("room-dock-input"); var open = d.style.display === "none"; d.style.display = open ? "flex" : "none"; if (open) openRoomKeyboard(); });
    on("room-send", function (e) { e.preventDefault(); }, "pointerdown"); /* الكيبورد يفضل مفتوح بعد الإرسال */
    on("room-input", function () { setTimeout(function () { var i = $("room-input"), d = $("room-dock-input"); if (i && d && document.activeElement !== i && !i.value.trim()) d.style.display = "none"; }, 250); }, "blur");
    on("room-chat-img", function () {
      var f = this.files && this.files[0], r = getRoom(UI.roomId); if (!f || !r) return; var inp = this;
      readImageFileAsDataUrl(f, 520, 0.6).then(function (d) { pushRoomMsg(r, { uid: S.me.id, from: S.me.id, text: "\ud83d\udcf7", img: d, type: "image" }); inp.value = ""; }).catch(function () { toast("\u062a\u0639\u0630\u0631 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0635\u0648\u0631\u0629"); });
    }, "change");
    on("room-photo-btn", function () { var r = getRoom(UI.roomId); if (r && isRoomModOrOwner(r, S.me.id)) $("room-photo-input").click(); else toast("\u0644\u0644\u0645\u0634\u0631\u0641\u064a\u0646 \u0641\u0642\u0637"); });
    on("room-bg-btn", rbgOpenSheet);
    /* 🧹 صاحب الغرفة بيصفّر الأرقام (القلوب) الذي تحت أسماء المقاعد — بتتمسح من الداتا بيز فبتتصفّر عند الكل */
    on("room-hearts-reset", function () {
      var r = getRoom(UI.roomId); if (!r) return;
      if (r.owner !== S.me.id) { toast("\u0644\u0635\u0627\u062d\u0628 \u0627\u0644\u063a\u0631\u0641\u0629 \u0641\u0642\u0637"); return; }
      if (!global.confirm("\u062a\u0635\u0641\u064a\u0631 \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u0644\u064a \u062a\u062d\u062a \u0623\u0633\u0645\u0627\u0621 \u0627\u0644\u0645\u0642\u0627\u0639\u062f \u0639\u0646\u062f \u0627\u0644\u0643\u0644\u061f")) return;
      var p = (cloud.on && cloud.db && !UI.isGuest) ? roomRef(r.id).child("seatHearts").remove() : Promise.resolve();
      Promise.resolve(p).then(function () { r.seatHearts = {}; try { renderRoom(); } catch (e) { /* */ } saveLocal(); toast("\ud83e\uddf9 \u062a\u0645 \u062a\u0635\u0641\u064a\u0631 \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0644\u0644\u062c\u0645\u064a\u0639"); })
        .catch(function () { toast("\u062a\u0639\u0630\u0631 \u0627\u0644\u062a\u0635\u0641\u064a\u0631"); });
    });
    on("room-bg-input", function () { var f = this.files && this.files[0]; this.value = ""; if (f) rbgUpload(f); }, "change");
    on("room-photo-input", function () {
      var f = this.files && this.files[0], r = getRoom(UI.roomId); this.value = ""; if (!f || !r) return;
      cropPhotoFile(f, 480, 0.75).then(function (d) { return roomRef(r.id).child("roomPhoto").set(d).then(function () { toast("تم تغيير الغلاف ✅"); }); })
        .catch(function (e) { if (e && e.message) toast(e.message); });
    }, "change");
    var openMusicSheet = function () {
      var r = getRoom(UI.roomId); if (!r) return;
      var pl = Array.isArray(r.playlist) && r.playlist.length ? r.playlist : DEFAULT_TRACKS;
      openSheet("<h3>\ud83c\udfb5 \u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649</h3><div class='actlist'>" + pl.map(function (t, i) { return "<button type='button' data-t='" + i + "'>" + esc(t.cover || "\ud83c\udfb5") + " " + esc(t.title) + "</button>"; }).join("") + "<button class='danger' id='mu-stop' type='button'>\u23f9\ufe0f \u0625\u064a\u0642\u0627\u0641</button></div>");
      var b = $("sheet").querySelectorAll("[data-t]");
      for (var i = 0; i < b.length; i++) b[i].onclick = function () {
        if (!canControlRoomMusic(r)) { toast("\u0644\u0644\u0645\u0634\u0631\u0641\u064a\u0646 \u0641\u0642\u0637"); return; }
        var t = pl[Number(this.getAttribute("data-t"))]; closeSheet();
        setRoomMusicRemote(r.id, { url: t.url, title: t.title, artist: t.artist || "", playing: true, positionSec: 0, updatedAt: now() });
      };
      $("mu-stop").onclick = function () { closeSheet(); if (canControlRoomMusic(r)) setRoomMusicRemote(r.id, { url: "", title: "", artist: "", playing: false, positionSec: 0, updatedAt: now() }); };
    };
    global.__rvOldMusic = openMusicSheet;
    var openNewMusic = function () {
      var r = getRoom(UI.roomId); if (!r) return;
      if (!canControlRoomMusic(r)) { toast("\u0644\u0644\u0645\u0634\u0631\u0641\u064a\u0646 \u0641\u0642\u0637"); return; }
      rvMusicOpen();
    };
    on("room-music", openNewMusic); global.__rvOpenMusic = openNewMusic;
    bindYtControls();
    on("raise-hand-btn", function () {
      var r = getRoom(UI.roomId); if (!r) return;
      if (!isRoomModOrOwner(r, S.me.id)) { roomRef(r.id).child("handRequests/" + S.me.id).set(true); toast("\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0637\u0644\u0628 \u0627\u0644\u0645\u0627\u064a\u0643 \u270b"); return; }
      var hs = r.handRequests || [];
      openSheet("<h3>\u270b \u0637\u0644\u0628\u0627\u062a \u0627\u0644\u0645\u0627\u064a\u0643</h3>" + (hs.length ? hs.map(function (id) { return personRow(id, "\u0627\u0636\u063a\u0637 \u0644\u0644\u0645\u0648\u0627\u0641\u0642\u0629"); }).join("") : "<div class='empty'>\u0644\u0627 \u062a\u0648\u062c\u062f \u0637\u0644\u0628\u0627\u062a</div>"));
      var rows = $("sheet").querySelectorAll("[data-user]");
      for (var i = 0; i < rows.length; i++) rows[i].onclick = async function () {
        var uid2 = this.getAttribute("data-user"), idx = r.seats.findIndex(function (s) { return !s.uid && !s.locked; });
        closeSheet(); if (idx < 0) { toast("\u0644\u0627 \u064a\u0648\u062c\u062f \u0645\u0642\u0639\u062f \u0641\u0627\u0636\u064a"); return; }
        await roomRef(r.id).child("seats/" + idx + "/uid").set(uid2); roomRef(r.id).child("handRequests/" + uid2).remove();
      };
    });
    on("room-presence-btn", presenceSheet);
    on("room-ent-btn", function () { rvPrefSet("entfx", entFxOn() ? "0" : "1"); rvSyncWinPills(); if (!entFxOn()) { try { efReset(); } catch (e) { /* */ } } toast(entFxOn() ? "🚗 الدخوليات شغالة" : "🚫 الدخوليات مقفولة (ليس هتشوف دخول حد)"); });
    try { rvSyncWinPills(); } catch (e) { /* */ }
    on("room-winsnd-btn", function () { rvPrefSet("winsnd", winSndOn() ? "0" : "1"); rvSyncWinPills(); toast(winSndOn() ? "🏆 صوت المكسب شغال" : "🔇 صوت المكسب مقفول"); if (winSndOn()) { winSoundInit(); playWinSound(true); } });
    on("room-winbn-btn", function () { rvPrefSet("winbn", winBannerOn() ? "0" : "1"); rvSyncWinPills(); toast(winBannerOn() ? "🎞️ الشريط العلوي ظاهر" : "الشريط العلوي مخفي"); });
    rvSyncWinPills();
    on("room-speaker-dock", function () { var b = $("room-speaker-btn"); if (b) b.click(); });
    on("room-speaker-btn", function () { UI.roomSpeakerMuted = !UI.roomSpeakerMuted; applyRoomSpeakerMuteState(); toast(UI.roomSpeakerMuted ? "\u062a\u0645 \u0643\u062a\u0645 \u0627\u0644\u0633\u0645\u0627\u0639\u0629" : "\u062a\u0645 \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0633\u0645\u0627\u0639\u0629"); });
    on("audio-unlock-btn", function () { resumeAllRemoteAudioTracks(); showAudioUnlockBar(false); });
    var tb = document.querySelector(".room-toolbar");
    if (tb && !$("room-gift-btn")) {
      var b = document.createElement("button");
      b.className = "room-tool-pill"; b.id = "room-gift-btn"; b.type = "button"; b.textContent = "\ud83c\udf81 \u0647\u062f\u064a\u0629";
      b.onclick = giftSheet; tb.insertBefore(b, tb.firstChild);
    }
  }


  /* =====================================================================
   * v38 — واجهات كانت ناقصة (إشعارات، VIP، المحظورون، الإعدادات، تعديل الملف،
   * بحث الأعضاء، صور ودعوات الدردشة الخاصة، تحكم الموسيقى) + تحسينات PWA
   * ===================================================================== */
  function openNotifs() {
    var list = (S.notifs || []).slice(0, 50);
    openSheet("<h3>🔔 الإشعارات</h3>" + (list.length
      ? "<div class='list'>" + list.map(function (n) {
        return "<div class='glass' style='padding:10px 12px'><div>" + esc(n.text) + "</div><div class='meta'>" + esc(dateTimeStr(n.t)) + "</div></div>";
      }).join("") + "</div><button class='btn ghost block' id='nt-clear' type='button'>مسح الكل</button>"
      : "<div class='empty'>لا توجد إشعارات</div>"));
    list.forEach(function (n) { n.read = true; });
    saveLocal(); renderTop();
    if ($("nt-clear")) $("nt-clear").onclick = function () { S.notifs = []; saveLocal(); renderTop(); closeSheet(); };
  }

  var VIP_PRICES = [0, 2000000, 4000000, 7000000, 12000000, 20000000, 30000000, 45000000, 60000000]; /* لازم تطابق السيرفر */
  function openVipSheet() {
    var old = $("vip-page"); if (old) old.remove();
    var mine = getEffectiveVip(S.me), shown = 1, busy = false, pg = document.createElement("div");
    pg.id = "vip-page"; pg.dir = "rtl";
    var tabs = ""; for (var i = 1; i <= 10; i++) tabs += "<button type='button' data-v='" + i + "'>VIP" + i + "</button>";
    var card = function (cls, body, title) { return "<div class='vp-card " + cls + "'><div class='vp-art'>" + body + "</div><small>" + title + "</small></div>"; };
    pg.innerHTML = "<div class='vp-top'><button type='button' class='vp-x' aria-label='رجوع'>›</button><b>امتيازات VIP</b></div>" +
      "<div class='vp-tabs'>" + tabs + "</div><div class='vp-body'><img class='vp-badge' alt=''><div class='vp-grid'>" +
      card("vp-frame", "<img alt=''>", "الإطار") +
      card("vp-bdg", "<img alt=''>", "الشارة") +
      card("", "<span class='vp-wave'><i></i><i></i><i></i></span>", "موجة صوت ملونة") +
      card("vp-bub", "<img class='vp-panel' alt=''>", "فقاعة دردشة خاصة") +
      "</div></div><div class='vp-buy'><div class='vp-price'><b></b><span>عملة / 30 يوم</span></div><p></p><button type='button' class='vp-go'></button></div>";
    document.body.appendChild(pg);
    function show(n) {
      shown = n;
      pg.querySelectorAll("[data-v]").forEach(function (b) { b.classList.toggle("on", Number(b.getAttribute("data-v")) === n); });
      pg.querySelector(".vp-badge").src = pg.querySelector(".vp-bdg img").src = "vip/badge" + n + ".webp";
      pg.querySelector(".vp-frame img").src = "vip/frame" + n + ".gif";
      pg.querySelector(".vp-bub").style.display = n >= 5 ? "" : "none";
      if (n >= 5) pg.querySelector(".vp-panel").src = "vip/bubble" + n + ".webp";
      pg.querySelector(".vp-wave").style.setProperty("--vw", VIP_WAVE[n]);
      pg.querySelector(".vp-price b").textContent = "🪙 " + fmtCoins(VIP_PRICES[n]);
      pg.querySelector("p").textContent = mine === n ? "✅ مستواك الحالي" : "";
      var go = pg.querySelector(".vp-go");
      go.disabled = busy || mine > n;
      go.textContent = mine > n ? "لديك VIP" + mine : (mine === n ? "تجديد VIP" : "شراء VIP") + n;
    }
    function buy() {
      var n = shown;
      if (UI.isGuest || !cloud.on) { toast("سجّل الدخول بحسابك أولاً"); return; }
      var warn = mine && mine < n ? "\nباقي مدة VIP" + mine + " هيتلغي." : "";
      if (!global.confirm("شراء VIP" + n + " لمدة 30 يوم مقابل " + fmtCoins(VIP_PRICES[n]) + " عملة؟" + warn)) return;
      busy = true; show(n);
      callEconomyApi("buyVip", { level: n }).then(function (res) {
        busy = false;
        if (res && res.ok) { mine = res.level; toast("تهانينا! اشتريت VIP" + res.level + " 👑"); }
        else toast((res && res.error) || "تعذر شراء VIP");
        show(shown);
      }).catch(function () { busy = false; show(shown); toast("تعذر شراء VIP"); });
    }
    pg.onclick = function (e) {
      if (e.target.closest(".vp-x")) return pg.remove();
      if (e.target.closest(".vp-go")) return buy();
      var b = e.target.closest("[data-v]"); if (!b) return;
      var n = Number(b.getAttribute("data-v"));
      if (n > 8) toast("VIP" + n + " يتوفر قريباً ✨"); else show(n);
    };
    show(mine >= 1 && mine <= 8 ? mine : 1);
  }

  /* ===== صفحات كاملة لكل أيقونة في حسابي ===== */
  var PGX = { stack: [] };
  var PGX_TITLES = { wealth: "مستوى الثروة", store: "المتجر", bag: "حقيبتي", gifts: "الهدايا المستلمة", friends: "الأصدقاء", followers: "المتابعون", following: "أتابعهم", blocked: "المحظورون", settings: "الإعدادات" };
  var PGX_VIEW = { wealth: "wealth", store: "store", bag: "bag", gifts: "gifts", friends: "social", followers: "social", following: "social", blocked: "blocked", settings: "settings" };
  var PGX_TAB = { wealth: "overview", store: "overview", bag: "bag", gifts: "overview", friends: "friends", followers: "followers", following: "following", blocked: "overview", settings: "overview" };
  var PGX_CATS = { frame: "الإطار", ring: "الخاتم", entry: "الدخولة", ride: "الركوبة", bubble: "إطار الفقاعات", bg: "خلفية الصفحة الشخصية" };
  function pgxSetTab(tab) { UI.pftab = tab; UI.pfSocialLimit = CONFIG.socialPageSize; setTabs("profile-subtabs", "data-pftab", tab); }
  function pgxShow(name) {
    var cat = name.indexOf("cat:") === 0 ? name.slice(4) : null;
    var view = cat ? "storecat" : PGX_VIEW[name];
    pgxSetTab(cat ? (cat === "frame" ? "store" : "overview") : (PGX_TAB[name] || "overview"));
    var views = document.querySelectorAll(".pgx-view");
    for (var i = 0; i < views.length; i++) views[i].classList.toggle("on", views[i].getAttribute("data-view") === view);
    $("pgx-title").textContent = cat ? PGX_CATS[cat] : PGX_TITLES[name];
    if (cat) {
      $("pgx-frame-wrap").classList.toggle("hidden", cat !== "frame");
      if ($("pgx-entry-wrap")) $("pgx-entry-wrap").classList.toggle("hidden", cat !== "entry");
      $("pgx-empty").classList.toggle("hidden", cat === "frame" || cat === "entry");
      $("pgx-empty-name").textContent = PGX_CATS[cat];
    }
    if (name === "blocked") renderBlockedPage();
    if (name === "wealth") renderWealthPage();
    var c = $("pgx-coins"), w = $("pf-wallet-coins"); if (c && w) c.textContent = "🪙 " + w.textContent;
    renderProfile();
    $("pgx-body").scrollTop = 0;
  }
  function openPgx(name) { PGX.stack.push(name); $("pgx").classList.add("open"); pgxShow(name); }
  function closePgx() {
    PGX.stack.pop();
    if (PGX.stack.length) { pgxShow(PGX.stack[PGX.stack.length - 1]); return; }
    $("pgx").classList.remove("open"); pgxSetTab("overview"); renderProfile();
  }
  function renderWealthPage() {
    var box = $("pgx-wealth"); if (!box) return;
    var u = resolveLiveUser(S.me.id), xp = Number(u.xp || 0), charm = Number(u.charm || 0);
    var wl = computeLevelFromXp(xp), cl = getCharmLevel(charm);
    var fmt = function (n) { return Number(n).toLocaleString("en-US"); };
    function progress(label, value, lv, steps, color, icon) {
      var next = lv >= 100 ? null : steps[lv + 1], cur = steps[lv];
      var pct = next ? Math.min(100, Math.max(0, Math.round((value - cur) / (next - cur) * 100))) : 100;
      return "<section class='rv-level-card " + color + "'><div class='rv-level-head'><span>" + icon + " " + label + "</span><b>Lv." + lv + "</b></div>" +
        "<strong>" + fmt(value) + "</strong><small>نقاط " + label + "</small><div class='rv-level-track'><i style='width:" + pct + "%'></i></div>" +
        "<small>" + (next ? "باقي " + fmt(next - value) + " للوصول إلى Lv." + (lv + 1) : "وصلت لأعلى مستوى 🎉") + "</small></section>";
    }
    function table(label, lv, steps, cls) {
      var rows = steps.map(function (v, k) {
        if (!k) return "";
        return "<tr" + (k === lv ? " class='me'" : "") + "><td>Lv." + k + "</td><td>" + fmt(v) + "</td><td>" + (k >= 100 ? "—" : fmt(steps[k + 1] - v)) + "</td></tr>";
      }).join("");
      return "<h3 class='pgx-h'>" + label + " — جدول المستويات</h3><div class='wl-wrap " + cls + "'><table class='wl-t'><thead><tr><th>المستوى</th><th>إجمالي النقاط</th><th>المطلوب التالي</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
    }
    box.innerHTML = "<div class='rv-level-intro'>نظام REAL VOICE الجديد: مستويان مستقلان من Lv.1 إلى Lv.100، والتقدم تراكمي ويزيد تدريجيًا مع كل مستوى.</div>" +
      progress("الثروة", xp, wl, WEALTH_LV, "wealth", "💎") +
      "<p class='wl-p'>تزيد الثروة عند إرسال الهدايا العادية: كل 1 كوين = 1 نقطة ثروة. هدايا الحظ: كل 10 كوين = 1 نقطة ثروة. هدايا الحقيبة لا تُحتسب.</p>" +
      progress("الجاذبية", charm, cl, CHARM_LV, "charm", "💗") +
      "<p class='wl-p'>تزيد الجاذبية عند استلام الهدايا: كل 1 كوين من قيمة الهدية = 1 نقطة جاذبية، بما فيها هدايا الحظ.</p>" +
      "<h3 class='pgx-h'>قواعد التدرج</h3><ul class='wl-p'><li>الثروة: Lv.10 = 5,000,000 نقطة، وLv.100 = 500,000,000 نقطة.</li><li>الجاذبية: Lv.10 = 4,000,000 نقطة، وLv.100 = 400,000,000 نقطة.</li><li>كل مستوى أعلى يحتاج زيادة أكبر من المستوى السابق، للحفاظ على تقدم طويل المدى.</li></ul>" +
      table("الثروة", wl, WEALTH_LV, "wealth") + table("الجاذبية", cl, CHARM_LV, "charm");
  }
  function renderBlockedPage() {
    var ids = S.blocked || [], box = $("pgx-blocked-list"); if (!box) return;
    box.innerHTML = ids.length ? ids.map(function (id) {
      var u = resolveLiveUser(id);
      return "<div class='pgx-user'>" + avatarHTML(u, "sm") + "<b>" + esc(u.name) + "</b><button class='btn sm ok' data-unb2='" + esc(id) + "' type='button'>إلغاء الحظر</button></div>";
    }).join("") : "<div class='pgx-emptybox'><i>🚫</i><b>لا يوجد محظورون</b></div>";
    var bs = box.querySelectorAll("[data-unb2]");
    for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { unblockUser(this.getAttribute("data-unb2")).then(renderBlockedPage); };
  }

  function openBlockedSheet() {
    var ids = S.blocked || [];
    openSheet("<h3>🚫 المحظورون (" + ids.length + ")</h3>" + (ids.length ? ids.map(function (id) {
      var u = resolveLiveUser(id);
      return "<div class='glass' style='display:flex;align-items:center;gap:10px;padding:10px;margin-bottom:8px'>" + avatarHTML(u, "sm") +
        "<b style='flex:1'>" + esc(u.name) + "</b><button class='btn sm ok' data-unb='" + esc(id) + "' type='button'>إلغاء الحظر</button></div>";
    }).join("") : "<div class='empty'>لا يوجد محظورون</div>"));
    var bs = $("sheet").querySelectorAll("[data-unb]");
    for (var i = 0; i < bs.length; i++) bs[i].onclick = function () {
      unblockUser(this.getAttribute("data-unb")).then(function () { openBlockedSheet(); });
    };
  }

  function privacySheet() {
    openSheet("<h3>🔒 خصوصية التطبيق</h3><div style='line-height:1.9;font-size:14px'>" +
      "<b>البيانات التي نحفظها:</b> الاسم والصورة والعمر والنبذة ومعرّف الحساب (ID) والبريد المرتبط بتسجيل الدخول، ورصيدك وهداياك ورسائلك داخل التطبيق.<br>" +
      "<b>المايكروفون:</b> يُستخدم فقط أثناء جلوسك على مقعد في غرفة صوتية، ولا يتم تسجيل صوتك أو حفظه.<br>" +
      "<b>ظهورك للآخرين:</b> يمكنك إخفاء نفسك من نتائج البحث من قسم الإعدادات.<br>" +
      "<b>الحظر:</b> يمكنك حظر أي مستخدم فلا يستطيع مراسلتك.<br>" +
      "<b>حذف الحساب:</b> تقدر تحذف حسابك وبياناتك نهائياً من الإعدادات ← الحساب ← حذف الحساب.</div>");
  }
  function aboutSheet() {
    openSheet("<h3>ℹ️ معلومات عن التطبيق</h3><div style='line-height:1.9;font-size:14px'>" +
      "<b>الاسم:</b> REAL VOICE<br>" +
      "<b>الإصدار:</b> v38<br>" +
      "<b>الوصف:</b> تطبيق غرف صوتية مباشرة للدردشة مع الأصدقاء، فيه مقاعد صوتية وهدايا ومحفظة وإطارات للصور وحقيبة خاصة بك.<br>" +
      "<b>الدعم:</b> للاستفسارات والمشاكل تواصل مع إدارة التطبيق.</div>");
  }
  /* ===== 🗑️ حذف الحساب (نهائي) ===== */
  function deleteAccountSheet() {
    if (UI.isGuest || !cloud.on || !cloud.auth || !cloud.auth.currentUser) { toast("سجّل الدخول بحسابك الأول"); return; }
    openSheet("<h3>🗑️ حذف الحساب</h3><div style='line-height:1.9;font-size:14px'>" +
      "⚠️ <b>الحذف نهائي وليس هتقدر ترجّعه.</b> هيتمسح بروفايلك وعملاتك وهداياك ورسائلك وغرفتك.<br>لو متأكد اكتب كلمة <b>حذف</b> في الخانة:</div>" +
      "<input id='del-in' maxlength='10' autocomplete='off' placeholder='حذف' style='margin:10px 0'>" +
      "<button class='set3-out' id='del-go' type='button'>🗑️ حذف حسابي نهائياً</button>" +
      "<button class='btn' id='del-no' type='button' style='width:100%;margin-top:10px'>إلغاء</button>");
    $("del-no").onclick = closeSheet;
    $("del-go").onclick = async function () {
      var btn = this;
      if (String($("del-in").value || "").trim() !== "حذف") { toast("اكتب كلمة «حذف» للتأكيد"); return; }
      btn.disabled = true; toast("جاري حذف الحساب...");
      var prevId = S && S.me ? S.me.id : null;
      try {
        if (UI.roomId || UI.floatingRoomId) await leaveRoom(true);
        if (UI.dmId) closeDM();
        cleanupAllListeners(); /* وقف أي كتابة تلقائية قبل المسح */
      } catch (e) { /* */ }
      var r = await callEconomyApi("deleteAccount", { confirm: "حذف" });
      if (!r || !r.ok) {
        toast((r && r.error) || "تعذر حذف الحساب");
        setTimeout(function () { location.reload(); }, 1600); /* نرجّع التطبيق لحالته الطبيعية */
        return;
      }
      try { if (prevId) localStorage.removeItem(getUserStorageKey(prevId, false)); } catch (e) { /* */ }
      try { UI.googleUser = null; UI.authReady = false; setGuestSession(false); resetInMemoryStateForSession("guest_session", false); renderAll(); } catch (e) { /* */ }
      try { await cloud.auth.signOut(); } catch (e) { /* */ }
      closeSheet(); showAuthGate(true, "login");
      toast("تم حذف حسابك نهائياً");
    };
  }

  function openSettingsSheet() {
    var st = S.settings || {};
    function btn(id, ico, txt, a, b, c) { return "<button class='set3-row' id='" + id + "' type='button'><i class='ic' style='--a:" + a + ";--b:" + b + ";--c:" + c + "'>" + ico + "</i><span class='tx'>" + txt + "</span><i class='go'>‹</i></button>"; }
    function sw(id, ico, txt, a, b, c, on) { return "<label class='set3-row'><i class='ic' style='--a:" + a + ";--b:" + b + ";--c:" + c + "'>" + ico + "</i><span class='tx'>" + txt + "</span><input type='checkbox' class='sw3' id='" + id + "'" + (on ? " checked" : "") + "></label>"; }
    openSheet("<h3>⚙️ الإعدادات</h3><div class='set3'>" +
      "<div class='set3-grp'>" + btn("st-edit", "✏️", "تعديل الملف الشخصي", "#38bdf8", "#0b7bd0", "#064e8a") + btn("st-link", "🔗", "ربط الحساب", "#34d399", "#059669", "#065f46") + btn("st-del", "🗑️", "حذف الحساب", "#ff7070", "#d62839", "#7a1020") + btn("st-lang", "🌐", "لغة التطبيق", "#22d3ee", "#0891b2", "#155e75") + "</div>" +
      "<div class='set3-grp'>" + sw("st-notif", "🔔", "الإشعارات", "#fbbf24", "#d97706", "#7c3a04", st.notif !== false) +
      sw("st-sound", "🔊", "تنبيهات الإشعارات", "#f472b6", "#db2777", "#7a1347", st.sound !== false) +
      sw("st-hide", "🙈", "إخفائي من نتائج البحث", "#a78bfa", "#6d28d9", "#3b1a82", !!st.hideFromSearch) + "</div>" +
      "<button class='set3-out' id='st-out' type='button'>🚪 تسجيل الخروج</button></div>");
    function bindSw(id, key) { $(id).onchange = function () { S.settings[key] = this.checked; save(); }; }
    bindSw("st-notif", "notif"); bindSw("st-sound", "sound"); bindSw("st-hide", "hideFromSearch");
    $("st-edit").onclick = editProfileSheet;
    $("st-lang").onclick = languageSheet;
    $("st-link").onclick = linkAccountSheet;
    $("st-del").onclick = deleteAccountSheet;
    $("st-out").onclick = function () { closeSheet(); signOutApp(); };
  }

  /* ===== 🌐 لغة التطبيق ===== */
  function languageSheet() {
    var L = window.RVLang;
    if (!L) return;
    openSheet("<h3>🌐 لغة التطبيق</h3><div class='set3'><div class='set3-grp'>" + Object.keys(L.langs).map(function (c) {
      return "<button class='set3-row' type='button' data-lang='" + c + "'><span class='tx'>" + L.langs[c] + "</span>" + (c === L.get() ? "<span class='set3-ok'>✅</span>" : "") + "</button>";
    }).join("") + "</div></div>");
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { L.set(b.getAttribute("data-lang")); }; });
  }

  /* ===== 🔗 ربط الحساب: اربط Google و Facebook بنفس الحساب لكي تدخل بأي واحد فيهم ===== */
  function linkAccountSheet() {
    var u = cloud.auth && cloud.auth.currentUser;
    if (!u || u.isAnonymous) { toast("سجّل الدخول بحساب Google أو Facebook الأول"); return; }
    function has(pid) { return (u.providerData || []).some(function (p) { return p && p.providerId === pid; }); }
    function row(pid, ico, name, a, b, c) {
      var on = has(pid);
      return "<div class='set3-row'><i class='ic' style='--a:" + a + ";--b:" + b + ";--c:" + c + "'>" + ico + "</i><span class='tx'>" + name + "<small>" + (on ? "مربوط بحسابك" : "غير مربوط") + "</small></span>" +
        (on ? "<span class='set3-ok'>✅ مربوط</span>" : "<button class='set3-btn' data-link='" + pid + "' type='button'>ربط</button>") + "</div>";
    }
    openSheet("<h3>🔗 ربط الحساب</h3>" +
      "<div style='opacity:.8;font-size:13px;line-height:1.8;margin-bottom:12px'>اربط حسابك بـ Facebook أو Google، وتقدر تدخل بأي واحد فيهم على نفس الحساب بنفس بياناتك.</div>" +
      "<div class='set3'><div class='set3-grp'>" + row("google.com", "🇬", "Google", "#ef4444", "#b91c1c", "#6b0f0f") + row("facebook.com", "📘", "Facebook", "#4f7bff", "#1d4ed8", "#14307f") + "</div></div>");
    var btns = document.querySelectorAll("[data-link]");
    for (var i = 0; i < btns.length; i++) btns[i].onclick = function () { linkProvider(this.getAttribute("data-link"), this); };
  }
  async function linkProvider(pid, btn) {
    var u = cloud.auth && cloud.auth.currentUser;
    if (!u) { toast("سجّل الدخول الأول"); return; }
    if (btn) { btn.disabled = true; btn.textContent = "..."; }
    try {
      var FA = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
      var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && FA);
      if (pid === "facebook.com") {
        if (native && FA.signInWithFacebook) {
          var nf = await FA.signInWithFacebook({ skipNativeAuth: true });
          var tok = nf && nf.credential && nf.credential.accessToken;
          if (!tok) throw { code: "native/no-token", message: "no accessToken" };
          await u.linkWithCredential(firebase.auth.FacebookAuthProvider.credential(tok));
        } else {
          var fp = new firebase.auth.FacebookAuthProvider(); fp.addScope("email"); fp.addScope("public_profile");
          await u.linkWithPopup(fp);
        }
      } else {
        if (native && FA.signInWithGoogle) {
          var ng = await FA.signInWithGoogle({ skipNativeAuth: true });
          var idt = ng && ng.credential && ng.credential.idToken;
          if (!idt) throw { code: "native/no-token", message: "no idToken" };
          await u.linkWithCredential(firebase.auth.GoogleAuthProvider.credential(idt));
        } else {
          await u.linkWithPopup(new firebase.auth.GoogleAuthProvider());
        }
      }
      toast("تم ربط الحساب ✅");
      linkAccountSheet();
    } catch (e) {
      var code = e && e.code ? e.code : "";
      if (code === "auth/credential-already-in-use" || code === "auth/email-already-in-use") toast("الحساب هذا مربوط بحساب آخر في التطبيق");
      else if (code === "auth/provider-already-linked") { toast("مربوط بالفعل ✅"); linkAccountSheet(); }
      else if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request" || /cancel/i.test(String(e && e.message))) { /* المستخدم لغى */ }
      else toast("تعذر الربط (" + (code || "error") + ")");
      if (btn) { btn.disabled = false; btn.textContent = "ربط"; }
    }
  }

  /* ===== تحرير الملف الشخصي (صفحة كاملة) ===== */
  function ensureEditPage() {
    var pg = $("me-edit"); if (pg) return pg;
    var st = document.createElement("style"); st.id = "me-edit-style";
    st.textContent =
      "#me-edit{position:fixed;inset:0;z-index:246;display:none;overflow-y:auto;direction:rtl;background:#f5f0ff;color:#2e1065;padding:calc(10px + var(--safe-top,0px)) 12px calc(30px + var(--safe-bot,0px))}" +
      "#me-edit.open{display:block}" +
      ".mee-top{display:flex;align-items:center;gap:8px;margin-bottom:16px}.mee-top h2{flex:1;margin:0;text-align:center;font-size:18px}" +
      ".mee-top button,.mee-top i{width:38px;height:38px;border:0;background:none;color:#2e1065;font-size:26px}" +
      ".mee-row{position:relative;display:flex;align-items:center;gap:10px;width:100%;min-height:62px;margin-bottom:10px;padding:10px 16px;border:1px solid #ddd0fb;border-radius:18px;background:#fff;color:#2e1065;font:inherit;font-size:14.5px;text-align:right}" +
      ".mee-row span{flex:1;color:#6b5a91}.mee-row b{max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mee-row em{font-style:normal;font-size:20px;color:#8b76b8;min-width:10px}" +
      ".mee-row .avatar{width:64px;height:64px;min-width:64px;border-radius:50%}" +
      ".mee-row select{border:0;background:none;color:#2e1065;font:inherit;max-width:60%}" +
      ".mee-row input[type=date]{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;margin:0}";
    document.head.appendChild(st);
    pg = document.createElement("div"); pg.id = "me-edit"; document.body.appendChild(pg);
    return pg;
  }
  function meEditDone() {
    save(); renderTop(); renderProfile(); renderEditPage();
    var up = $("up-page"); if (up && up.classList.contains("open")) openUserProfile(S.me.id);
    toast("تم الحفظ ✅");
  }
  function meEditText(title, value, max, multi, cb) {
    openSheet("<h3>" + title + "</h3>" + (multi ? "<textarea id='mee-in' rows='3' maxlength='" + max + "'></textarea>" : "<input id='mee-in' maxlength='" + max + "'>") +
      "<button class='btn block' id='mee-ok' type='button' style='margin-top:12px'>حفظ</button>");
    $("mee-in").value = value || "";
    $("mee-ok").onclick = function () { var v = clean($("mee-in").value || "").trim(); if (cb(v) === false) return; closeSheet(); };
  }
  function renderEditPage() {
    var pg = $("me-edit"); if (!pg || !S || !S.me) return;
    var me = S.me;
    function row(id, label, value, arrow) { return "<button type='button' class='mee-row' id='" + id + "'><span>" + label + "</span><b>" + value + "</b><em>" + (arrow ? "‹" : "") + "</em></button>"; }
    pg.innerHTML = "<div class='mee-top'><button type='button' id='mee-back'>›</button><h2>تحرير الملف الشخصي</h2><i></i></div>" +
      "<label class='mee-row' for='mee-photo'><span>تغيير الصورة الرمزية</span><div class='avatar' id='mee-av'></div><em>‹</em></label>" +
      row("mee-name", "الاسم المستعار", esc(me.name || "—"), true) +
      row("mee-gender", "جنس", esc(me.gender || "اختر"), true) +
      "<label class='mee-row'><span>عيد الميلاد</span><b dir='ltr'>" + esc(me.birth || "لم يحدد") + "</b><em>‹</em><input type='date' id='mee-birth'></label>" +
      row("mee-bio", "التوقيع", esc(me.bio || "لم تملأ بعد"), true) +
      "<label class='mee-row' for='mee-cover'><span>صورة الغلاف</span><b>تغيير</b><em>‹</em></label>" +
      "<label class='mee-row'><span>الدولة</span><select id='mee-country'>" +
      COUNTRIES.map(function (c) { return "<option value='" + c[0] + "'>" + flagEmoji(c[0]) + "  " + c[1] + "</option>"; }).join("") + "</select><em></em></label>" +
      "<input id='mee-photo' type='file' accept='image/*' class='hidden'><input id='mee-cover' type='file' accept='image/*' class='hidden'>";
    setAvatarEl($("mee-av"), me);
    $("mee-country").value = me.country || "WW";
    $("mee-birth").value = me.birth || ""; $("mee-birth").max = new Date().toISOString().slice(0, 10);
    $("mee-back").onclick = function () { pg.classList.remove("open"); };
    $("mee-name").onclick = function () { meEditText("الاسم المستعار", S.me.name, 40, false, function (v) { if (!v) { toast("اكتب اسمك أولاً"); return false; } S.me.name = v; meEditDone(); }); };
    $("mee-birth").onclick = function () { try { this.showPicker(); } catch (e) { /* */ } };
    $("mee-gender").onclick = function () {
      openSheet("<h3>اختر الجنس</h3><div class='gender-row'>" + ["ذكر", "أنثى"].map(function (g) { return "<button type='button' class='gender-pill" + (S.me.gender === g ? " active" : "") + "' data-g='" + g + "'>" + (g === "ذكر" ? "♂ " : "♀ ") + g + "</button>"; }).join("") + "</div>");
      $("sheet").querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { S.me.gender = this.getAttribute("data-g"); closeSheet(); meEditDone(); }; });
    };
    $("mee-bio").onclick = function () { meEditText("التوقيع", S.me.bio, 140, true, function (v) { S.me.bio = v; meEditDone(); }); };
    $("mee-country").onchange = function () { S.me.country = this.value; meEditDone(); };
    $("mee-birth").onchange = function () {
      var a = calcAgeFrom(this.value);
      if (a === null || a > 99 || a < 18) { toast("تاريخ الميلاد غير مسموح (السن من 18 سنة)"); this.value = S.me.birth || ""; return; }
      S.me.birth = this.value; S.me.age = String(a); meEditDone();
    };
    [["mee-photo", "photo", 256, 0.7], ["mee-cover", "coverPhoto", 640, 0.55]].forEach(function (p) {
      $(p[0]).onchange = function () {
        var f = this.files && this.files[0]; if (!f) return;
        var inp = this, job = p[1] === "photo" ? (f.type === "image/gif" ? readGifAvatar(f) : cropPhotoFile(f, 320, 0.75)) : readImageFileAsDataUrl(f, p[2], p[3]);
        job.then(function (d) { S.me[p[1]] = d; meEditDone(); inp.value = ""; }).catch(function (e) { inp.value = ""; if (e && e.message) toast(e.message); });
      };
    });
  }
  function editProfileSheet() {
    if (!S || !S.me) return;
    var pg = ensureEditPage(); renderEditPage(); pg.scrollTop = 0; pg.classList.add("open");
  }
  function suggestSheet() {
    if (!cloud.on || !cloud.db || UI.isGuest) { toast("سجل الدخول أولاً"); return; }
    meEditText("💡 اكتب اقتراحك", "", 300, true, function (v) {
      if (!v) { toast("اكتب الاقتراح أولاً"); return false; }
      var rep = { id: uid(), reporterId: S.me.id, reporterName: S.me.name || "مستخدم", targetId: "suggestion", targetName: "💡 اقتراح", reason: v, status: "open", t: now() };
      cloud.db.ref("reports/" + rep.id).set(rep).then(function () { toast("وصل اقتراحك، شكراً ✅"); }).catch(function () { toast("تعذر الإرسال"); });
    });
  }

  function renderProfileExtras() {
    if (!S || !S.me) return;
    var u = resolveLiveUser(S.me.id);
    var cov = $("pf-cover");
    if (cov) cov.style.backgroundImage = /^(https?:|data:image\/)/.test(String(u.coverPhoto || "")) ? 'url("' + u.coverPhoto + '")' : "";
    if ($("pf-wallet-coins")) $("pf-wallet-coins").textContent = fmtCoins(getTotalSpendableCoins());
    if ($("pf-lucky-reward-bal")) $("pf-lucky-reward-bal").textContent = fmtCoins(S.me.recipientRewardBalance || 0);

    var rg = u.receivedGifts && typeof u.receivedGifts === "object" ? u.receivedGifts : {}, maps = getGiftMaps(), total = 0;
    var items = Object.keys(rg).map(function (k) {
      var v = rg[k], isObj = v && typeof v === "object";
      var cnt = isObj ? Number(v.count || v.qty || v.n || 0) : Number(v || 0);
      var g = maps.byId[k] || maps.byEmoji[k] || (isObj ? v : null) || {};
      return { e: g.e || g.emoji || "🎁", n: g.n || g.name || "", image: g.image || "", c: cnt };
    }).filter(function (x) { return x.c > 0; });
    items.forEach(function (x) { total += x.c; });
    if ($("pf-gifts-total-badge")) $("pf-gifts-total-badge").textContent = total + " هدية";
    if ($("pf-gifts-grid")) $("pf-gifts-grid").innerHTML = items.length ? items.map(function (x) {
      return "<div class='gift-showcase-item'><span class='gift-showcase-qty'>×" + x.c + "</span><div class='gift-showcase-emoji'>" +
        (gImg(x.image) ? "<img src='" + esc(gImg(x.image)) + "' alt=''>" : esc(x.e)) + "</div><div class='gift-showcase-name'>" + esc(x.n) + "</div></div>";
    }).join("") : "<div class='gift-showcase-empty'>لم تستلم هدايا بعد</div>";

    var lg = u.receivedGiftLog && typeof u.receivedGiftLog === "object" ? u.receivedGiftLog : {};
    var rows = Object.keys(lg).map(function (k) { return lg[k]; }).filter(function (x) { return x && typeof x === "object"; })
      .sort(function (a, b) { return (b.t || 0) - (a.t || 0); }).slice(0, 15);
    if ($("pf-gift-senders")) $("pf-gift-senders").innerHTML = rows.length ? rows.map(function (x) {
      var nm = x.fromName || (x.from ? resolveLiveUser(x.from).name : "مستخدم");
      var gname = x.giftName || x.n || x.name || x.e || "هدية", c = Number(x.count || x.qty || 1);
      return "<div class='glass' style='padding:10px 12px;margin-bottom:8px'><b>" + esc(nm) + "</b> أرسل " + esc(gname) + (c > 1 ? " ×" + c : "") +
        (x.t ? "<div class='meta'>" + esc(dateTimeStr(x.t)) + "</div>" : "") + "</div>";
    }).join("") : "<div class='gift-showcase-empty'>لا يوجد سجل بعد</div>";
  }

  /* ===== صفحة البحث عن مستخدم (بالاسم أو ID) ===== */
  function ensureUserSearchPage() {
    if ($("us-page")) return;
    var st = document.createElement("style"); st.id = "us-style";
    st.textContent =
      "#us-page{position:fixed;inset:0;z-index:240;background:var(--bg,#070910);color:var(--text,#fff);display:none;flex-direction:column}" +
      "#us-page.open{display:flex}" +
      ".us-head{display:flex;align-items:center;gap:8px;padding:calc(10px + var(--safe-top,0px)) 12px 10px;background:var(--card,#11172a);border-bottom:1px solid var(--line,rgba(255,255,255,.08))}" +
      ".us-back{width:38px;height:38px;border-radius:50%;border:0;background:var(--card-2,#192034);color:inherit;font-size:18px;font-weight:800;flex:0 0 auto}" +
      ".us-head input{flex:1;min-width:0;height:40px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.1));background:var(--card-2,#192034);color:inherit;padding:0 12px;font:inherit;font-size:14px}" +
      ".us-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px calc(20px + var(--safe-bot,0px))}" +
      ".us-hint{text-align:center;color:var(--muted,#9aa3b5);font-size:13px;padding:40px 12px;line-height:1.8}";
    document.head.appendChild(st);
    var pg = document.createElement("div"); pg.id = "us-page";
    pg.innerHTML = '<div class="us-head"><button class="us-back" id="us-back" type="button">\u2192</button>' +
      '<input id="us-input" type="search" placeholder="\u0627\u0628\u062d\u062b \u0628\u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645 \u0623\u0648 \u0631\u0642\u0645 ID" autocomplete="off" /></div>' +
      '<div class="us-body" id="us-body"></div>';
    document.body.appendChild(pg);
    $("us-back").onclick = closeUserSearch;
    $("us-input").addEventListener("input", renderUserSearch);
  }
  function openUserSearch() {
    ensureUserSearchPage();
    $("us-page").classList.add("open");
    $("us-input").value = "";
    renderUserSearch();
    setTimeout(function () { try { $("us-input").focus(); } catch (e) { /* */ } }, 80);
  }
  function closeUserSearch() {
    var pg = $("us-page"); if (pg) pg.classList.remove("open");
    var inp = $("us-input"); if (inp) inp.blur();
  }
  function renderUserSearch() {
    var box = $("us-body"); if (!box || !S) return;
    var q = ($("us-input").value || "").trim().toLowerCase();
    if (!q) { box.innerHTML = '<div class="us-hint">\ud83d\udd0d \u0627\u0643\u062a\u0628 \u0627\u0633\u0645 \u0623\u064a \u0645\u0633\u062a\u062e\u062f\u0645 \u0623\u0648 \u0631\u0642\u0645 \u0627\u0644\u0640 ID \u0644\u0644\u0628\u062d\u062b \u0639\u0646\u0647</div>'; return; }
    var ids = Object.keys(cloud.usersMap || {}).filter(function (k) {
      if (k === S.me.id || isBlockedEitherWay(k)) return false;
      var u = cloud.usersMap[k] || {};
      if (u.hideFromSearch) return false;
      var sid = String(u.specialId || "");
      return String(u.name || "").toLowerCase().indexOf(q) >= 0 || sid === q || (q.length >= 3 && /^\d+$/.test(q) && sid.indexOf(q) === 0);
    }).slice(0, 30);
    box.innerHTML = ids.length ? ids.map(function (id) { return friendCard(id, ""); }).join("") :
      '<div class="us-hint">\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u062a\u0627\u0626\u062c</div>';
    bindQuickActs(box);
  }

  function dmPush(msg) {
    var id = UI.dmId;
    if (!id) return false;
    if (UI.isGuest || !cloud.on || !cloud.db) { toast("الرسائل الخاصة تتطلب حساباً مسجلاً"); return false; }
    if (!canDm(id)) { toast("الرسائل للأصدقاء بس، أو لأعضاء VIP7 فأعلى"); return false; }
    if (!allowActionRateLimit()) return false;
    var m = Object.assign({ from: S.me.id, to: id, status: "sent", read: false, t: now() }, msg);
    var ref = cloud.db.ref("dms/" + dmThreadId(S.me.id, id)).push();
    ref.set(m).then(function () { callEconomyApi("notifyDm", { to: id, key: ref.key }).catch(function () { /* */ }); })
      .catch(function () { toast("تعذر الإرسال"); });
    cloud.db.ref("userDms/" + S.me.id + "/" + id).set(true).catch(function () { /* */ });
    cloud.db.ref("userDms/" + id + "/" + S.me.id).set(true).catch(function () { /* */ });
    return true;
  }
  function sendDMImage(file) {
    if (!file) return;
    readImageFileAsDataUrl(file, 520, 0.6).then(function (d) { dmPush({ text: "📷", img: d }); })
      .catch(function (e) { toast(e && e.message ? e.message : "تعذر قراءة الصورة"); });
  }

  function musicRoom() { return getRoom(UI.roomId || UI.floatingRoomId); }
  function musicToggle() {
    var r = musicRoom(); if (!r || !r.music || !r.music.url) return;
    if (!canControlRoomMusic(r)) { toast("للمشرفين فقط"); return; }
    var m = r.music;
    setRoomMusicRemote(r.id, { url: m.url, title: m.title || "", artist: m.artist || "", playing: !m.playing, positionSec: computeMusicPositionSec(m), updatedAt: now() });
  }
  function musicSkip() {
    var r = musicRoom(); if (!r || !r.music || !r.music.url) return;
    if (!canControlRoomMusic(r)) { toast("للمشرفين فقط"); return; }
    var pl = Array.isArray(r.playlist) && r.playlist.length ? r.playlist : DEFAULT_TRACKS;
    var idx = pl.findIndex(function (t) { return t.url === r.music.url; });
    var nx = pl[(idx + 1) % pl.length];
    setRoomMusicRemote(r.id, { url: nx.url, title: nx.title, artist: nx.artist || "", playing: true, positionSec: 0, updatedAt: now() });
  }

  function initSwUpdate() {
    if (!("serviceWorker" in navigator)) return;
    var hadController = !!navigator.serviceWorker.controller;
    function show(w) { waitingServiceWorker = w; w.postMessage({ type: "SKIP_WAITING" }); }   /* التحديث بيتطبق لوحده من غير رسالة للمستخدم */
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return;
      if (reg.waiting) show(reg.waiting);
      reg.addEventListener("updatefound", function () {
        var nw = reg.installing; if (!nw) return;
        nw.addEventListener("statechange", function () {
          if (nw.state === "installed" && navigator.serviceWorker.controller) show(nw);
        });
      });
    }).catch(function () { /* */ });
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadController || global.__rvReloading) return;
      /* ما نعملش ريلود وأنت في روم/لعبة — بيطلّعك ويرجّعك روم آخر. التحديث بيتطبق لما تخرج من الروم */
      if (UI.roomId || UI.floatingRoomId) {
        var rt = setInterval(function () { if (!UI.roomId && !UI.floatingRoomId && !global.__rvReloading) { clearInterval(rt); global.__rvReloading = true; location.reload(); } }, 3000);
        return;
      }
      global.__rvReloading = true; location.reload();
    });
  }

  function wireExtras() {
    on("notif-btn", openNotifs);
    on("pf-settings-btn", function () { openPgx("settings"); });
    on("ps-edit", function () { editProfileSheet(); });
    on("ps-link", function () { linkAccountSheet(); });
    on("ps-delete", function () { deleteAccountSheet(); });
    on("ps-privacy", function () { privacySheet(); });
    on("ps-lang", function () { languageSheet(); });
    on("ps-about", function () { aboutSheet(); });
    on("ps-out", function () { signOutApp(); });
    [["ps-notif", "notif"], ["ps-sound", "sound"]].forEach(function (p) {
      on(p[0], function () { S.settings = S.settings || {}; S.settings[p[1]] = this.checked; save(); }, "change");
    });
    on("ps-hide", function () { S.settings = S.settings || {}; S.settings.hideFromSearch = this.checked; save(); }, "change");
    on("pf-vip-btn", openVipSheet); on("pf-vip-row", openVipSheet);
    on("ps-edit-row", function () { var b = $("ps-edit"); if (b) b.click(); });
    on("me-suggest", suggestSheet);
    on("me-wallet-row", openTopupSheet);
    on("me-special-id", function () { toast("متجر الـ ID المميز قريباً ✨"); });
    (function () {
      var tiles = document.querySelectorAll("[data-pfgo]");
      for (var i = 0; i < tiles.length; i++) tiles[i].onclick = function () { openPgx(this.getAttribute("data-pfgo")); };
      on("pgx-back", closePgx); on("pgx-bag-card", function () { openPgx("bag"); });
      var cats = document.querySelectorAll(".pgx-cat");
      for (var j = 0; j < cats.length; j++) cats[j].onclick = function () { openPgx("cat:" + this.getAttribute("data-cat")); };
    })();
    on("pf-blocked-btn", function () { openPgx("blocked"); });
    on("pf-copy-id", function () {
      try { navigator.clipboard.writeText(String(resolveLiveUser(S.me.id).specialId || "")); toast("تم نسخ الـ ID"); } catch (e) { toast("تعذر النسخ"); }
    });
    [["pf-stat-followers-btn", "followers"], ["pf-stat-following-btn", "following"], ["pf-stat-friends-btn", "friends"]].forEach(function (p) {
      on(p[0], function () { openPgx(p[1]); });
    });
    on("mmini-toggle", musicToggle);
    on("mmini-skip", musicSkip);
    on("mmini-open", function () { if (global.__rvOpenMusic) global.__rvOpenMusic(); });
    on("chat-photo", function () { var i = $("chat-img-input"); if (i) i.click(); });
    on("chat-img-input", function () { var f = this.files && this.files[0]; sendDMImage(f); this.value = ""; }, "change");
    on("chat-emoji", function () {
      var E = "😀😂😍🥰😎🤩😢😡👍👏🙏🔥💖🎉🌹💎👑🎧🎤".match(/./gu) || [];
      openSheet("<h3>😀 إيموجي</h3><div class='emojigrid'>" + E.map(function (x) { return "<button type='button' data-e='" + x + "'>" + x + "</button>"; }).join("") + "</div>");
      var b = $("sheet").querySelectorAll("[data-e]");
      for (var i = 0; i < b.length; i++) b[i].onclick = function () { $("chat-input").value += this.getAttribute("data-e"); closeSheet(); $("chat-input").focus(); };
    });
    on("chat-msgs", function (e) {
      var b = e.target.closest && e.target.closest("[data-join]"); if (!b) return;
      var rid = b.getAttribute("data-join"); closeDM(); openRoom(rid);
    });
  }

  /* =====================================================================
     YouTube watch-party: شاشة فوق + 10 مقاعد تحت، والكل يشوف نفس الفيديو
     الحالة بتتخزن في Firebase: rooms/{id}/yt = {on, videoId, playing, positionSec, updatedAt, by}
     المالك/المشرفين بس هما الذي بيتحكموا، وباقي الناس بيتابعوا تلقائي.
     ===================================================================== */
  var YT_SEATS = 10;
  var yt = { player: null, ready: false, apiLoading: false, cbs: [], videoId: "", roomId: "", offset: 0, offsetBound: false, timer: null, stuck: 0, dragging: false, localMuted: false, volume: 100, offsetReady: false, volTimer: null };
  try { var _v = localStorage.getItem("rv_yt_vol"); if (_v !== null && _v !== "") yt.volume = Math.max(0, Math.min(100, Number(_v) || 0)); } catch (e) { /* */ }

  function ytNow() { return Date.now() + (yt.offset || 0); }
  function ytBindOffset() {
    if (yt.offsetBound || !cloud.db) return;
    yt.offsetBound = true;
    try { cloud.db.ref(".info/serverTimeOffset").on("value", function (s) { yt.offset = Number(s.val()) || 0; yt.offsetReady = true; try { ytTick(); } catch (x) { /* */ } }); } catch (e) { /* */ }
  }
  function ytFmt(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function ytParse(input) {
    var s = String(input || "").trim(); if (!s) return null;
    var id = "", m;
    if (/^[\w-]{11}$/.test(s)) id = s;
    else {
      m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtube-nocookie\.com\/embed\/)([\w-]{11})/i);
      if (m) id = m[1];
    }
    if (!id) return null;
    var start = 0, tm = s.match(/[?&#](?:t|start)=([0-9hms]+)/i);
    if (tm) {
      var t = tm[1], h = t.match(/(\d+)h/i), mi = t.match(/(\d+)m/i), se = t.match(/(\d+)s/i);
      if (h || mi || se) start = (h ? +h[1] * 3600 : 0) + (mi ? +mi[1] * 60 : 0) + (se ? +se[1] : 0);
      else if (/^\d+$/.test(t)) start = +t;
    }
    return { id: id, start: start };
  }
  function ytTarget(st) {
    var base = Math.max(0, Number(st.positionSec) || 0);
    if (!st.playing) return base;
    var ref = Number(st.updatedAt) || ytNow();
    return base + Math.max(0, (ytNow() - ref) / 1000);
  }
  function ytCanControl(r) { return !!r && canControlRoomMusic(r); }

  /* ----- تعديل عدد المقاعد (مع إنزال الذي كان قاعد على مقعد هيتشال) ----- */
  function ytSeatsPatch(r, n) {
    var ups = {}, cur = (r.seats || []).length;
    ups["seatCount"] = n;
    for (var i = cur; i < n; i++) ups["seats/" + i] = { uid: null, locked: false, muted: false, vip: false };
    for (var j = n; j < cur; j++) {
      var s = r.seats[j];
      if (s && s.uid) ups["listeners/" + s.uid] = true;
      ups["seats/" + j] = null;
    }
    return ups;
  }
  function ytStart(r, videoId, startSec) {
    if (!r || !cloud.on || !cloud.db || UI.isGuest) return;
    var wasOn = !!(r.yt && r.yt.on);
    var ups = {}; /* عدد المايكات بيحدده المالك من شريط وضع الغرفة */
    ups["yt"] = { on: true, videoId: videoId, playing: true, positionSec: Math.max(0, Number(startSec) || 0), updatedAt: serverTs(), by: S.me.id };
    roomRef(r.id).update(ups).catch(function () { toast("تعذر تشغيل الفيديو — راجع قواعد Firebase"); });
    /* لو في موسيقى شغالة نوقفها لكي ما تتداخلش مع الفيديو */
    if (r.music && r.music.url && r.music.playing) setRoomMusicRemote(r.id, { url: "", title: "", artist: "", playing: false, positionSec: 0, updatedAt: now() });
  }
  function ytStop(r) {
    if (!r || !cloud.on || !cloud.db) return;
    var ups = {};
    ups["yt"] = null; ups["ytPrevSeatCount"] = null;
    roomRef(r.id).update(ups).catch(function () { toast("تعذر إغلاق وضع اليوتيوب"); });
  }
  function ytWrite(patch) {
    var r = getRoom(UI.roomId);
    if (!r || !r.yt || !ytCanControl(r) || !cloud.on || !cloud.db || UI.isGuest) return;
    var next = Object.assign({}, r.yt, patch);
    next.updatedAt = serverTs(); next.by = S.me.id;
    r.yt = Object.assign({}, next, { updatedAt: ytNow() });
    roomRef(r.id).child("yt").set(next).catch(function () { toast("تعذر تحديث الفيديو — راجع قواعد Firebase"); });
    ytApply(r.yt);
  }

  /* ----- مشغل يوتيوب ----- */
  function ytLoadApi(cb) {
    if (global.YT && global.YT.Player) { cb(); return; }
    yt.cbs.push(cb);
    if (yt.apiLoading) return;
    yt.apiLoading = true;
    var prev = global.onYouTubeIframeAPIReady;
    global.onYouTubeIframeAPIReady = function () {
      try { if (typeof prev === "function") prev(); } catch (e) { /* */ }
      var l = yt.cbs; yt.cbs = [];
      l.forEach(function (f) { try { f(); } catch (e) { /* */ } });
    };
    var sc = document.createElement("script");
    sc.src = "https://www.youtube.com/iframe_api";
    sc.onerror = function () { yt.apiLoading = false; toast("تعذر تحميل مشغل يوتيوب — تأكد من الإنترنت"); };
    document.head.appendChild(sc);
  }
  function ytCreate(videoId, startSec, autoplay) {
    var host = $("yt-player-host"); if (!host) return;
    host.innerHTML = '<div id="yt-player"></div>';
    yt.ready = false; yt.videoId = videoId; yt.player = null;
    ytLoadApi(function () {
      if (yt.videoId !== videoId || !$("yt-player")) return;
      var vars = { controls: 0, disablekb: 1, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, iv_load_policy: 3, start: Math.floor(startSec || 0), autoplay: autoplay ? 1 : 0 };
      if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
      yt.player = new global.YT.Player("yt-player", {
        width: "100%", height: "100%", videoId: videoId, playerVars: vars,
        events: {
          onReady: function () {
            yt.ready = true;
            var r = getRoom(yt.roomId);
            if (r && r.yt) {
              /* بث مباشر: أول ما المشغل يجهز نروح للنقطة الحالية الفعلية ليس آخر نقطة كنت واقف عندها */
              if (r.yt.playing) { try { yt.player.seekTo(ytTarget(r.yt), true); yt.player.playVideo(); } catch (x) { /* */ } }
              ytApply(r.yt);
            }
          },
          onStateChange: function (e) {
            var r = getRoom(yt.roomId);
            if (e && e.data === 0 && r && r.yt && r.yt.playing && ytCanControl(r)) {
              var d = 0; try { d = yt.player.getDuration() || 0; } catch (x) { /* */ }
              ytWrite({ playing: false, positionSec: d });
            }
            ytRefreshUi();
          },
          onError: function () {
            var r = getRoom(yt.roomId);
            toast(ytCanControl(r) ? "الفيديو هذا ليس بيسمح بالتشغيل داخل التطبيقات — جرّب فيديو آخر" : "تعذر تشغيل الفيديو");
          }
        }
      });
    });
  }
  function ytApplyMute() {
    var muted = !!(UI.roomSpeakerMuted || yt.localMuted || yt.volume <= 0);
    if (yt.player && yt.ready) {
      try {
        if (!muted && yt.player.getVolume && Math.round(yt.player.getVolume()) !== Math.round(yt.volume)) yt.player.setVolume(yt.volume);
        if (muted && !yt.player.isMuted()) yt.player.mute();
        else if (!muted && yt.player.isMuted()) yt.player.unMute();
      } catch (e) { /* */ }
    }
    var ic = muted ? "🔇" : "🔊";
    var b = $("yt-mute"); if (b) b.textContent = ic;
    var b2 = $("yt-vol"); if (b2) b2.textContent = ic;
    var rg = $("yt-vol-range"); if (rg && String(rg.value) !== String(yt.volume)) rg.value = String(yt.volume);
  }
  function ytApply(st) {
    if (!st || !yt.player || !yt.ready) return;
    var target = ytTarget(st), cur = 0, ps = -1, dur = 0;
    try { cur = yt.player.getCurrentTime() || 0; ps = yt.player.getPlayerState(); dur = yt.player.getDuration() || 0; } catch (e) { return; }
    var ended = ps === 0 && dur && target >= dur - 1.5;
    if (!ended && (Math.abs(cur - target) > 2.5 || (!st.playing && Math.abs(cur - target) > 0.8))) { try { yt.player.seekTo(target, true); } catch (e) { /* */ } }
    if (st.playing) { if (!ended && ps !== 1 && ps !== 3) { try { yt.player.playVideo(); } catch (e) { /* */ } } }
    else if (ps === 1 || ps === 3) { try { yt.player.pauseVideo(); } catch (e) { /* */ } }
    ytApplyMute();
  }
  function ytRefreshUi() {
    var r = getRoom(yt.roomId); if (!r || !r.yt || !yt.player || !yt.ready) return;
    var cur = 0, dur = 0, ps = -1;
    try { cur = yt.player.getCurrentTime() || 0; dur = yt.player.getDuration() || 0; ps = yt.player.getPlayerState(); } catch (e) { return; }
    var seek = $("yt-seek");
    if (seek && !yt.dragging) seek.value = dur ? String(Math.round(cur / dur * 1000)) : "0";
    var tm = $("yt-time"); if (tm) tm.textContent = ytFmt(cur) + (dur ? " / " + ytFmt(dur) : "");
    var pl = $("yt-play"); if (pl) pl.textContent = r.yt.playing ? "⏸️" : "▶️";
    /* لو المتصفح منع التشغيل التلقائي نطلّع زر "اضغط للتشغيل" */
    if (r.yt.playing && ps !== 1 && ps !== 3 && ps !== 0) yt.stuck++; else yt.stuck = 0;
    var tap = $("yt-tap"); if (tap) tap.classList.toggle("hidden", yt.stuck < 3);
  }
  function ytTick() {
    var r = getRoom(yt.roomId);
    if (!r || !r.yt || UI.roomId !== r.id) { ytDestroy(); return; }
    if (yt.ready) { ytApply(r.yt); ytRefreshUi(); }
  }
  function ytDestroy() {
    if (yt.timer) { clearInterval(yt.timer); yt.timer = null; }
    if (yt.player) { try { yt.player.destroy(); } catch (e) { /* */ } }
    yt.player = null; yt.ready = false; yt.videoId = ""; yt.roomId = ""; yt.stuck = 0;
    var host = $("yt-player-host"); if (host) host.innerHTML = "";
    var tap = $("yt-tap"); if (tap) tap.classList.add("hidden");
  }
  function ytSync(r) {
    var st = r && r.yt;
    if (!st || !st.on || !st.videoId || UI.roomId !== r.id) { if (yt.player || yt.videoId) ytDestroy(); return; }
    ytBindOffset();
    if (yt.roomId !== r.id) { ytDestroy(); yt.roomId = r.id; }
    if (!yt.videoId) {
      ytCreate(st.videoId, ytTarget(st), st.playing);
    } else if (yt.videoId !== st.videoId) {
      yt.videoId = st.videoId; yt.stuck = 0;
      if (yt.player && yt.ready) {
        try { (st.playing ? yt.player.loadVideoById : yt.player.cueVideoById).call(yt.player, { videoId: st.videoId, startSeconds: ytTarget(st) }); } catch (e) { /* */ }
      } else { ytCreate(st.videoId, ytTarget(st), st.playing); }
    } else ytApply(st);
    if (!yt.timer) yt.timer = setInterval(ytTick, 1000);
  }
  function renderYtStage(r) {
    try { renderRoomModeBar(r); } catch (e) { /* */ }
    var stage = $("yt-stage"); if (!stage) return;
    var on = !!(r && r.yt && r.yt.on && r.yt.videoId);
    stage.classList.toggle("hidden", !on);
    var grid = $("room-seats"); if (grid) grid.classList.toggle("yt-mode", on);
    if (!on) { if (yt.player || yt.videoId) ytDestroy(); return; }
    var ctl = ytCanControl(r);
    ["yt-play", "yt-back", "yt-fwd", "yt-change", "yt-close"].forEach(function (id) { var b = $(id); if (b) b.classList.toggle("hidden", !ctl); });
    var sk = $("yt-seek"); if (sk) sk.disabled = !ctl;
    ytSync(r);
  }


  /* ===================================================================
   * شريط وضع الغرفة: غرفة عادية ⇄ يوتيوب + عدد المايكات (5 / 10 / 20) للمالك
   * + تصغير البروفايلات في الغرفة، وفي وضع اليوتيوب المايكات تصغر والشات يبان
   * =================================================================== */
  var RM_COUNTS = [5, 10, 20, 30];
  function ensureRoomModeStyle() {
    if ($("rv-rm-style")) return;
    var st = document.createElement("style"); st.id = "rv-rm-style";
    st.textContent =
      /* بروفايلات أصغر */
      "#room-view #room-seats{--A:clamp(52px,15.5vw,66px)}" +
      "#room-view #room-seats[data-n=\"3\"],#room-view #room-seats[data-n=\"6\"],#room-view #room-seats[data-n=\"9\"]{--A:clamp(66px,20vw,84px)}" +
      "#room-view #room-seats[data-n=\"4\"],#room-view #room-seats[data-n=\"8\"],#room-view #room-seats[data-n=\"12\"]{--A:clamp(56px,17vw,72px)}" +
      "#room-view #room-seats[data-n=\"5\"],#room-view #room-seats[data-n=\"10\"],#room-view #room-seats[data-n=\"20\"]{grid-template-columns:repeat(5,minmax(0,1fr))!important}" +
      "#room-view #room-seats[data-n=\"5\"]{--A:clamp(54px,16.5vw,68px)}" +
      "#room-view #room-seats[data-n=\"20\"]:not(.yt-mode):not(#_){--A:clamp(36px,10.5vw,44px)!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;grid-auto-rows:calc(var(--A)*1.17 + 30px)!important;gap:2px 1px!important;padding:4px 4px 0!important}" +
      "#room-view #room-seats[data-n=\"20\"]:not(.yt-mode):not(#_) .seat-name{font-size:8px!important;height:13px!important;line-height:11px!important;width:100%!important;max-width:100%!important;padding:0 1px!important;border-width:1px!important;margin-top:calc(var(--A)*.08)!important}" +
      "#room-view #room-seats[data-n=\"20\"]:not(.yt-mode):not(#_) .seat-heart{font-size:8px!important;height:10px!important;line-height:10px!important;padding:0 2px!important;margin-top:1px!important;max-width:100%;overflow:hidden}" +
      "#room-view:has(#room-seats[data-n=\"20\"]:not(.yt-mode)) #room-chat{flex:1 1 0!important;min-height:0!important}" +
      "#room-view #room-seats{padding:8px 8px 2px!important;gap:4px 2px!important}" +
      "#room-view .room-top-thumb{width:44px!important;height:44px!important;flex:0 0 44px!important}" +
      /* وضع اليوتيوب: مايكات صغيرة + الشات يبان */
      "#room-view #room-seats.yt-mode{--A:clamp(40px,12vw,52px);grid-template-columns:repeat(5,minmax(0,1fr))!important;padding:4px 6px 0!important;gap:2px 2px!important}" +
      "#room-view #room-seats.yt-mode[data-n=\"20\"]{--A:clamp(36px,10.5vw,46px);grid-template-columns:repeat(7,minmax(0,1fr))!important}" +
      "#room-view:has(#room-seats.yt-mode) #room-chat{flex:1 1 0!important;min-height:0!important}" +
      /* الشريط */
      "#room-view > #room-mode-bar{order:2;display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 10px 0;padding:4px 6px;border-radius:14px;background:rgba(120,80,230,.16);border:1px solid rgba(168,125,255,.4);direction:rtl;flex:0 0 auto}" +
      "#room-mode-bar .rmb-seg,#room-mode-bar .rmb-cnt{display:flex;align-items:center;gap:4px}" +
      "#room-mode-bar button{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;font-family:inherit;font-weight:800;font-size:11.5px;padding:5px 9px;border-radius:99px;white-space:nowrap}" +
      "#room-mode-bar button.on{background:linear-gradient(135deg,#7c3aed,#db2777);border-color:transparent;box-shadow:0 0 10px rgba(168,85,247,.6)}" +
      "#room-mode-bar .rmb-cnt{direction:ltr}#room-mode-bar .rmb-cnt span{font-size:13px}" +
      "#room-mode-bar .rmb-cnt button{padding:5px 8px;min-width:30px}" +
      /* ===== وضع اليوتيوب: مايكات صغيرة ومترتبة + الفيديو أعلى + الأزرار السفلية ظاهرة ===== */
      "#room-view > #yt-stage:not(#_){margin-top:-6px;padding:0 8px}" +
      "#room-view:has(#room-seats.yt-mode) .rv-chips:not(#_){min-height:34px!important}" +
      "#room-view .yt-screen:not(#_){width:min(100%,calc(27vh*16/9))}" +
      "#room-view .yt-bar:not(#_){padding:4px 2px 0}" +
      "#room-view .yt-bar button:not(#_){width:30px;height:30px;font-size:13px}" +
      "#room-view #room-seats.yt-mode:not(#_){--A:clamp(36px,10.5vw,44px)!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;grid-auto-rows:calc(var(--A)*1.17 + 32px)!important;gap:2px 1px!important;padding:2px 6px 0!important;max-height:none!important}" +
      "#room-view #room-seats.yt-mode[data-n=\"20\"]:not(#_){--A:clamp(28px,8vw,34px)!important;grid-template-columns:repeat(10,minmax(0,1fr))!important;padding:2px 2px 0!important}" +
      "#room-view #room-seats.yt-mode:not(#_) .seat-name{font-size:9px!important;height:14px!important;line-height:12px!important;margin-top:calc(var(--A)*.1)!important;width:100%!important;max-width:100%!important;padding:0 2px!important}" +
      "#room-view #room-seats.yt-mode[data-n=\"20\"]:not(#_) .seat-name{font-size:7.5px!important;padding:0 1px!important;border-width:1px!important}" +
      "#room-view #room-seats.yt-mode:not(#_) .seat-heart{font-size:8px!important;height:11px!important;line-height:11px!important;padding:0 2px!important;margin-top:1px!important;max-width:100%;overflow:hidden}" +
      "#room-view:has(#room-seats.yt-mode) .rv-tabs:not(#_){margin:4px 14px 4px!important}" +
      "#room-view:has(#room-seats.yt-mode) .rv-tabs button:not(#_){height:32px}" +
      "#room-view:has(#room-seats.yt-mode) > .room-bar:not(#_){flex:0 0 auto!important;display:flex!important}" +
      /* زر الصوت الصغير فوق الفيديو */
      "#yt-vol{position:absolute;left:6px;bottom:6px;z-index:5;width:28px;height:28px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center;font-family:inherit}" +
      "#yt-vol-pop{position:absolute;left:40px;bottom:8px;z-index:5;display:flex;align-items:center;padding:4px 10px;border-radius:99px;background:rgba(0,0,0,.62);direction:ltr}" +
      "#yt-vol-pop.hidden{display:none}#yt-vol-pop input{width:110px;accent-color:#8bdfff;margin:0}";
    document.head.appendChild(st);
  }
  function renderRoomModeBar(r) {
    ensureRoomModeStyle();
    var grid = $("room-seats"); if (!grid || !grid.parentNode) return;
    var bar = $("room-mode-bar");
    var isOwner = !!(r && S && S.me && r.owner === S.me.id), canMode = !!r && ytCanControl(r);
    if (!r || (!canMode && !isOwner)) { if (bar) bar.style.display = "none"; return; }
    if (!bar) {
      bar = document.createElement("div"); bar.id = "room-mode-bar";
      grid.parentNode.insertBefore(bar, grid);
      bar.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("button") : null; if (!b) return;
        var room = getRoom(UI.roomId); if (!room) return;
        var mode = b.getAttribute("data-rm"), cnt = b.getAttribute("data-cnt");
        if (mode === "normal") { if (room.yt && room.yt.on) ytStop(room); else toast("الغرفة عادية بالفعل"); }
        else if (mode === "yt") openYtSheet();
        else if (cnt) setRoomSeatCount(room, Number(cnt));
      });
    }
    bar.style.display = "flex";
    var on = !!(r.yt && r.yt.on), n = (r.seats || []).length;
    var h = canMode
      ? '<div class="rmb-seg"><button type="button" data-rm="normal" class="' + (on ? "" : "on") + '">🎙️ غرفة عادية</button><button type="button" data-rm="yt" class="' + (on ? "on" : "") + '">▶️ يوتيوب</button></div>'
      : '<div></div>';
    if (canMode) h += '<div class="rmb-cnt"><span>🎤</span>' + RM_COUNTS.map(function (c) { return '<button type="button" data-cnt="' + c + '" class="' + (c === n ? "on" : "") + '">' + c + '</button>'; }).join("") + '</div>';
    if (bar.getAttribute("data-sig") !== h) { bar.innerHTML = h; bar.setAttribute("data-sig", h); }
  }
  function setRoomSeatCount(r, n) {
    if (!r || !cloud.on || !cloud.db || UI.isGuest || !S.me || !canControlRoomMusic(r)) { toast("تغيير عدد المايكات للمالك والمشرفين فقط"); return; }
    var cur = (r.seats || []).length; if (cur === n) return;
    var kicked = 0; for (var j = n; j < cur; j++) if (r.seats[j] && r.seats[j].uid) kicked++;
    if (kicked && !global.confirm("تقليل المايكات هينزّل " + kicked + " من على المقاعد. متأكد؟")) return;
    roomRef(r.id).update(ytSeatsPatch(r, n)).then(function () { toast("🎤 عدد المايكات بقى " + n); }).catch(function () { toast("تعذر تغيير عدد المايكات — راجع قواعد Firebase"); });
  }

  function openYtSheet() {
    var r = getRoom(UI.roomId); if (!r) return;
    if (!ytCanControl(r)) { toast(r.yt && r.yt.on ? "التحكم في الفيديو للمالك والمشرفين فقط" : "تشغيل اليوتيوب للمالك والمشرفين فقط"); return; }
    var on = !!(r.yt && r.yt.on);
    openSheet("<h3><img src='https://klwdkwd26-bot.github.io/server-server.js/rv-64e737e934.webp' alt='' style='width:26px;height:auto;vertical-align:middle;margin-inline-end:6px'>يوتيوب</h3><div class='actlist'>" +
      "<input id='yt-url' type='text' dir='ltr' autocomplete='off' autocapitalize='off' placeholder='الصق رابط الفيديو هنا' style='width:100%;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font-size:14px;font-family:inherit' />" +
      "<button id='yt-go' type='button'>▶️ " + (on ? "تغيير الفيديو" : "تشغيل في الغرفة") + "</button>" +
      (on ? "<button class='danger' id='yt-off' type='button'>✖ إغلاق وضع اليوتيوب</button>" : "") + "</div>");
    $("yt-go").onclick = function () {
      var p = ytParse($("yt-url").value);
      if (!p) { toast("الرابط هذا ليس رابط يوتيوب صحيح"); return; }
      closeSheet(); ytStart(getRoom(r.id) || r, p.id, p.start);
    };
    if ($("yt-off")) $("yt-off").onclick = function () { closeSheet(); ytStop(getRoom(r.id) || r); };
  }
  function bindYtControls() {
    on("room-yt", openYtSheet);
    on("yt-change", openYtSheet);
    on("yt-close", function () { var r = getRoom(UI.roomId); if (r && ytCanControl(r)) ytStop(r); });
    on("yt-play", function () {
      var r = getRoom(UI.roomId); if (!r || !r.yt || !ytCanControl(r)) return;
      var cur = 0; try { cur = yt.player ? yt.player.getCurrentTime() : ytTarget(r.yt); } catch (e) { cur = ytTarget(r.yt); }
      ytWrite({ playing: !r.yt.playing, positionSec: cur });
    });
    function jump(d) {
      var r = getRoom(UI.roomId); if (!r || !r.yt || !ytCanControl(r)) return;
      ytWrite({ positionSec: Math.max(0, ytTarget(r.yt) + d), playing: !!r.yt.playing });
    }
    on("yt-back", function () { jump(-10); });
    on("yt-fwd", function () { jump(10); });
    on("yt-seek", function () { yt.dragging = true; }, "input");
    on("yt-seek", function () {
      yt.dragging = false;
      var r = getRoom(UI.roomId); if (!r || !r.yt || !ytCanControl(r) || !yt.player) return;
      var dur = 0; try { dur = yt.player.getDuration() || 0; } catch (e) { /* */ }
      if (dur) ytWrite({ positionSec: Number($("yt-seek").value) / 1000 * dur, playing: !!r.yt.playing });
    }, "change");
    on("yt-mute", function () { yt.localMuted = !yt.localMuted; ytApplyMute(); });
    /* زر الصوت الصغير جنب الفيديو: ضغطة = يفتح شريط الصوت، والسحب لـ 0 = كتم (لديك أنت بس) */
    function volPop(show) {
      var p = $("yt-vol-pop"); if (!p) return;
      p.classList.toggle("hidden", !show);
      if (yt.volTimer) { clearTimeout(yt.volTimer); yt.volTimer = null; }
      if (show) yt.volTimer = setTimeout(function () { var q = $("yt-vol-pop"); if (q) q.classList.add("hidden"); }, 3500);
    }
    on("yt-vol", function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      var p = $("yt-vol-pop");
      if (p && p.classList.contains("hidden")) { if (yt.localMuted) { yt.localMuted = false; ytApplyMute(); } volPop(true); }
      else volPop(false);
    });
    on("yt-vol-range", function () {
      var v = Number(this.value) || 0; yt.volume = Math.max(0, Math.min(100, v));
      if (yt.volume > 0) yt.localMuted = false;
      try { localStorage.setItem("rv_yt_vol", String(yt.volume)); } catch (e) { /* */ }
      ytApplyMute(); volPop(true);
    }, "input");
    /* لما التطبيق يرجع من الخلفية أو الشاشة تتفتح: نلحق البث المباشر فورًا */
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { try { ytTick(); } catch (e) { /* */ } } });
    on("yt-tap", function () {
      var r = getRoom(UI.roomId); yt.stuck = 0; this.classList.add("hidden");
      if (!r || !r.yt || !yt.player) return;
      try { yt.player.seekTo(ytTarget(r.yt), true); yt.player.playVideo(); } catch (e) { /* */ }
    });
  }


  /* ===== بقاء الغرفة والمقعد عند الخروج لتطبيق آخر + منع انطفاء الشاشة ===== */
  (function () {
    var KEY = "rv_last_room_v1", wl = null, wantSeat = -1, lastResume = 0, hooked = false, bootTried = false;
    function inRoomId() { return UI.roomId || UI.floatingRoomId || ""; }
    function save() {
      try {
        var id = inRoomId(); if (!id || !S || !S.me) return;
        var r = getRoom(id), idx = r ? seatIndexOf(r, S.me.id) : -1;
        if (idx >= 0) wantSeat = idx;
        localStorage.setItem(KEY, JSON.stringify({ id: id, uid: S.me.id, seat: wantSeat, t: Date.now() }));
      } catch (e) { /* */ }
    }
    function clearSaved() { wantSeat = -1; try { localStorage.removeItem(KEY); } catch (e) { /* */ } }
    var _lr = leaveRoom; leaveRoom = function (full) { if (full) clearSaved(); return _lr.apply(this, arguments); };
    var _ls = leaveSeat; leaveSeat = function () { wantSeat = -1; return _ls.apply(this, arguments); };

    async function keepAwake() {
      try {
        if (!inRoomId() || !navigator.wakeLock || document.hidden) return;
        if (wl && !wl.released) return;
        wl = await navigator.wakeLock.request("screen");
        wl.addEventListener("release", function () { wl = null; });
      } catch (e) { /* */ }
    }
    function reclaim(id) {
      var r = getRoom(id); if (!r || !S.me || !cloud.on || !cloud.db) return Promise.resolve();
      var me = S.me.id, cur = seatIndexOf(r, me), idx = wantSeat;
      try {
        if (cur >= 0) { roomRef(id).child("seats/" + cur + "/uid").onDisconnect().set(null); return Promise.resolve(); }
        var lr = roomRef(id).child("listeners/" + me); lr.set(true); lr.onDisconnect().remove();
      } catch (e) { /* */ }
      if (idx < 0) return Promise.resolve();
      var s = r.seats && r.seats[idx]; if (!s || s.uid || s.locked) return Promise.resolve();
      var ref = roomRef(id).child("seats/" + idx + "/uid");
      return ref.transaction(function (c) { return c == null ? me : undefined; }).then(function (res) {
        if (res && res.committed) {
          ref.onDisconnect().set(null);
          roomRef(id).child("listeners/" + me).remove().catch(function () { /* */ });
          syncMicHardwareState();
        }
      }).catch(function () { /* */ });
    }
    async function resume() {
      var t = Date.now(); if (t - lastResume < 1500) return; lastResume = t;
      /* بعد غياب طويل برا الغرفة: نجدد الاتصال عشان الطلبات والرسائل توصل فوراً */
      var away = hiddenAt ? t - hiddenAt : 0; hiddenAt = 0;
      try { if (cloud.db) { if (away > 30000 && !inRoomId()) cloud.db.goOffline(); cloud.db.goOnline(); } } catch (e) { /* */ }
      keepAwake();
      var id = inRoomId(); if (!id || !S || !S.me) return;
      try { await reclaim(id); } catch (e) { /* */ }
      try {
        if (voice.client && voice.client.connectionState !== "CONNECTED" && voice.client.connectionState !== "CONNECTING" && !voice.joining) joinVoiceChannel(id, "publisher");
        resumeAllRemoteAudioTracks(); syncMicHardwareState();
      } catch (e) { /* */ }
    }
    var hiddenAt = 0;
    document.addEventListener("visibilitychange", function () { if (document.hidden) { hiddenAt = Date.now(); save(); } else setTimeout(resume, 400); });
    global.addEventListener("pagehide", save);
    global.addEventListener("online", function () { setTimeout(resume, 600); });
    try {
      var A = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.App;
      if (A && A.addListener) A.addListener("appStateChange", function (st) { if (st && st.isActive) setTimeout(resume, 400); else save(); });
    } catch (e) { /* */ }

    /* فتح الغرفة تلقائيًا بعد ما التطبيق يتقفل ويتفتح من جديد */
    function tryAutoRejoin() {
      if (bootTried) return true;
      if (!S || !S.me || !S.me.id || !UI.roomsSynced) return false;
      bootTried = true;
      if (UI.userPicked) return true; /* المستخدم اختار غرفة بنفسه */
      var d = null; try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { /* */ }
      if (!d || d.uid !== S.me.id || Date.now() - Number(d.t || 0) > 30 * 60 * 1000) { clearSaved(); return true; }
      var r = getRoom(d.id); if (!r || UI.roomId || UI.floatingRoomId) return true;
      if (r.passcode && !isRoomModOrOwner(r, S.me.id)) return true;
      wantSeat = Number(d.seat); if (!(wantSeat >= 0)) wantSeat = -1;
      openRoom(d.id).then(function () { setTimeout(function () { reclaim(d.id); }, 1200); }).catch(function () { /* */ });
      return true;
    }
    setInterval(function () {
      if (!hooked && cloud.on && cloud.db) {
        hooked = true;
        var first = true;
        cloud.db.ref(".info/connected").on("value", function (snap) { if (snap.val() === true) { if (first) first = false; else setTimeout(resume, 500); } });
      }
      if (!bootTried) tryAutoRejoin();
      if (inRoomId()) { save(); keepAwake(); }
    }, 4000);
  })();

  /* ===== ⚡ أداء الرجوع للتطبيق: لا يوجد رسم ثقيل وأنت بره التطبيق، ورسمة واحدة بس لما ترجع (بدل عشرات الرسمات المتراكمة الذي كانت بتهنّج) ===== */
  (function () {
    var dirty = false, calmUntil = 0;
    /* أول 3 ثواني بعد الرجوع: التحديثات المتراكمة بتوصل ورا بعض، فبنجمع كل نوع رسم في رسمة واحدة */
    function guard(fn) {
      var timer = null, self, args;
      function run() {
        timer = null;
        if (document.hidden) { dirty = true; return; }
        try { fn.apply(self, args); } catch (e) { console.error(e); }
      }
      return function () {
        if (document.hidden) { dirty = true; return; }
        self = this; args = arguments;
        if (Date.now() < calmUntil) { if (!timer) timer = setTimeout(run, 500); return; }
        return fn.apply(this, arguments);
      };
    }
    renderRoom = guard(renderRoom); renderRooms = guard(renderRooms); renderHome = guard(renderHome);
    renderDM = guard(renderDM); renderProfile = guard(renderProfile); renderCurrentPage = guard(renderCurrentPage); renderAll = guard(renderAll);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) return;
      calmUntil = Date.now() + 3000;
      if (!dirty) return;
      dirty = false;
      /* بنرسم الذي ظاهر بس، ليس كل الصفحات */
      setTimeout(function () { if (UI.roomId) renderRoom(); else renderCurrentPage(); if (UI.dmId) renderDM(); }, 350);
    });
    /* الخدمة لازم تتأكد لما ندخل/نخرج من أي غرفة */
    setInterval(function () { try { rvMicNotifSync(); } catch (e) { /* */ } }, 5000);
  })();

  /* الشاشة لا تبدأ إلا بعد تعريف كل المتغيرات والدوال أعلاه */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  global.__RV_SCRIPT_END = true;

  /* جسر لقسم الألعاب (games.js) */
  global.RV_BRIDGE = {
    api: function (ep, body) { return callEconomyApi(ep, body); },
    base: function () { return ECONOMY_API_BASE; },
    toast: function (m) { toast(m); },
    me: function () { return S && S.me; },
    settings: function () { return (S && S.appSettings) || {}; },
    isGuest: function () { return !!(UI && UI.isGuest); },
    setCoins: function (n) { if (typeof n === "number" && S && S.me) { S.me.coins = n; try { saveLocal(); renderTop(); } catch (e) { /* */ } } },
    setWallet: function (balance, bonus) { if (S && S.me) { if (typeof balance === "number") S.me.coins = balance; if (typeof bonus === "number") S.me.senderBonusBalance = bonus; try { saveLocal(); renderTop(); } catch (e) { /* */ } } }
  };
  /* 👤 الضغط على صورة الحساب في "حسابي" يفتح البروفايل الكامل */
  document.addEventListener("click", function (e) {
    var av = e.target && e.target.closest ? e.target.closest("#pf-avatar") : null;
    if (av && S && S.me && !UI.isGuest) { e.preventDefault(); openUserProfile(S.me.id); }
  });

  var CB_IMG = { heart: "https://klwdkwd26-bot.github.io/server-server.js/rv-10a327e2b6.webp", banner: "https://klwdkwd26-bot.github.io/server-server.js/rv-661e8645e1.webp" };
  /* 💞 CB في الروم: قلب نابض لو الاتنين جنب بعض، وسلسلة قلوب لو بعيد */
  var CB_SEAT_CSS = "#room-seats{position:relative}.cb-mid{position:absolute;width:52px;height:auto;transform:translate(-50%,-50%);pointer-events:none;z-index:7;will-change:transform}.cb-flow{position:absolute;inset:0;pointer-events:none;z-index:5;overflow:visible}.cb-flow i{position:absolute;left:0;top:0;font-style:normal;font-size:15px;line-height:1;color:#ff4d8d;text-shadow:0 0 8px rgba(255,77,141,.9);opacity:0;will-change:transform,opacity;animation:cbFlow 1.8s linear infinite}@keyframes cbFlow{0%{opacity:0;transform:translate(var(--x0),var(--y0)) scale(.5)}12%{opacity:1}88%{opacity:1}100%{opacity:0;transform:translate(var(--x1),var(--y1)) scale(.9)}}";
  if (!$("cb-seat-style")) { var cbss = document.createElement("style"); cbss.id = "cb-seat-style"; cbss.textContent = CB_SEAT_CSS; document.head.appendChild(cbss); }
  function cbCenter(el, grid) {
    var x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop + el.offsetHeight / 2;
    return { x: x, y: y };
  }
  function cbDecorateSeats(r) {
    try {
      var grid = $("room-seats"); if (!grid || !r) return;
      var pairs = cloud.cbPairsMap || {}, seats = r.seats || [], els = grid.querySelectorAll(".seat");
      var pairsSig = [];
      seats.forEach(function (s, i) { if (s && s.uid && pairs[s.uid]) pairsSig.push(i + ":" + s.uid + ">" + pairs[s.uid]); });
      var sig = pairsSig.join("|") + "#" + els.length;
      var hasFx = !!grid.querySelector(".cb-mid, .cb-flow");
      if (grid.__cbSig === sig && (hasFx || !pairsSig.length)) return; /* لا يوجد تغيير: ما نعيدش الرسم (لكي الخفة) */
      grid.__cbSig = sig;
      var old = grid.querySelectorAll(".cb-flow, .cb-mid"); Array.prototype.forEach.call(old, function (x) { x.parentNode.removeChild(x); });
      seats.forEach(function (s, i) {
        if (!s || !s.uid) return;
        var p = pairs[s.uid]; if (!p) return;
        var j = -1; seats.forEach(function (x, k) { if (x && x.uid === p) j = k; });
        if (j < 0 || j < i) return;
        var a = els[i], b = els[j]; if (!a || !b) return;
        var ca = cbCenter(a, grid), cb = cbCenter(b, grid);
        var near = Math.abs(i - j) === 1 && Math.floor(i / 5) === Math.floor(j / 5);
        if (near) {
          var mid = document.createElement("img"); mid.className = "cb-mid"; mid.src = CB_IMG.heart; mid.alt = "";
          mid.style.left = ((ca.x + cb.x) / 2) + "px"; mid.style.top = ((ca.y + cb.y) / 2) + "px";
          grid.appendChild(mid);
          return;
        }
        var wrap = document.createElement("div"); wrap.className = "cb-flow";
        var dx = cb.x - ca.x, dy = cb.y - ca.y;
        for (var k = 0; k < 5; k++) {
          var h = document.createElement("i"); h.textContent = "♥";
          h.style.left = ca.x + "px"; h.style.top = ca.y + "px";
          h.style.setProperty("--x0", "0px"); h.style.setProperty("--y0", "0px");
          h.style.setProperty("--x1", dx + "px"); h.style.setProperty("--y1", dy + "px");
          h.style.animationDelay = (k * 0.36) + "s";
          wrap.appendChild(h);
        }
        grid.appendChild(wrap);
      });
    } catch (e) { /* */ }
  }
  /* 💞 نظام CB: صفحة الارتباط + كارت الصفحة الرئيسية + بنر البروفايل */
  var CB_CSS = ".cb-ov{position:fixed;inset:0;z-index:370;display:none;background:radial-gradient(120% 70% at 50% 0%,#5b0f2e,#2a0716 60%,#12040b);direction:rtl;overflow:auto;color:#fff;font-family:inherit}.cb-ov.on{display:block}" +
    ".cb-wrap{max-width:520px;margin:0 auto;padding:16px 14px 40px}.cb-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.cb-hd h3{margin:0;color:#fda4af;font-size:19px;font-weight:900}" +
    ".cb-x{width:38px;height:38px;border-radius:50%;border:1px solid rgba(253,164,175,.5);background:rgba(0,0,0,.35);color:#fff;font-size:16px;cursor:pointer}" +
    ".cb-card{background:linear-gradient(180deg,rgba(190,24,93,.35),rgba(60,8,30,.75));border:1px solid rgba(251,113,133,.35);border-radius:24px;padding:16px;margin-bottom:14px}" +
    ".cb-card h4{margin:0 0 10px;color:#fecdd3;font-size:15px;font-weight:900}.cb-in{width:100%;box-sizing:border-box;height:46px;border-radius:14px;border:1px solid rgba(251,113,133,.5);background:rgba(0,0,0,.4);color:#fff;padding:0 12px;font-size:15px;font-family:inherit;direction:ltr}" +
    ".cb-btn{width:100%;height:50px;border-radius:99px;border:0;font-weight:900;font-size:16px;color:#fff;background:linear-gradient(180deg,#fb7185,#be123c);box-shadow:0 0 20px rgba(251,113,133,.45);cursor:pointer;font-family:inherit;margin-top:10px}" +
    ".cb-btn.ghost{background:rgba(0,0,0,.4);box-shadow:none;border:1px solid rgba(251,113,133,.5)}.cb-btn.ok{background:linear-gradient(180deg,#34d399,#047857)}" +
    ".cb-row{display:flex;gap:10px}.cb-row .cb-btn{margin-top:0}.cb-note{font-size:12px;color:#fbcfe8;opacity:.85;margin-top:8px;line-height:1.6}" +
    ".cb-pair{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0 10px}.cb-av{width:72px;height:72px;border-radius:50%;border:3px solid #fda4af;background:#3f0d22 center/cover;display:grid;place-items:center;font-size:26px}" +
    ".cb-count{display:flex;align-items:center;gap:10px;background:linear-gradient(90deg,#be123c,#9d174d);border:1px solid rgba(253,164,175,.5);border-radius:18px;padding:10px 14px;color:#fff;font-weight:900;cursor:pointer;margin:10px 0;box-shadow:0 8px 20px rgba(190,18,60,.35)}" +
    ".cb-count b{font-size:20px;margin-inline-start:auto}.cb-banner{position:relative;width:100%;aspect-ratio:2056/765;background:#2a0716 center/cover no-repeat;border-radius:18px;overflow:hidden;margin:8px 0}" +
    ".cb-banner .cb-bg{position:absolute;inset:0;background:url('"+CB_IMG.banner+"') center/100% 100% no-repeat}" +
    ".cb-banner .cb-p{position:absolute;top:47%;width:23.8%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:#3f0d22 center/cover;overflow:hidden}" +
    ".cb-banner .cb-p.l{left:15.2%}.cb-banner .cb-p.r{left:84.7%}.cb-banner .cb-heart{position:absolute;top:44%;left:50%;width:30%;transform:translate(-50%,-50%);pointer-events:none}";
  if (!$("cb-style")) { var cbst = document.createElement("style"); cbst.id = "cb-style"; cbst.textContent = CB_CSS; document.head.appendChild(cbst); }
  var CBS = { data: null, timer: null };
  function cbApi(ep, body) { return callEconomyApi("cb/" + ep, body || {}); }
  function cbEsc(v) { return esc(v); }
  function cbAvHtml(p) { return p && p.photo ? "<div class='cb-av' style=\"background-image:url('" + cbEsc(p.photo) + "')\"></div>" : "<div class='cb-av'>👤</div>"; }
  function ensureCbPage() {
    if ($("cb-ov")) return;
    var d = document.createElement("div"); d.id = "cb-ov"; d.className = "cb-ov";
    d.innerHTML = "<div class='cb-wrap'><div class='cb-hd'><h3>💞 CB</h3><button class='cb-x' id='cb-x' type='button'>✕</button></div><div id='cb-body'></div></div>";
    document.body.appendChild(d);
    $("cb-x").addEventListener("click", function () { d.classList.remove("on"); });
    d.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-cb]") : null; if (!b) return;
      var act = b.getAttribute("data-cb");
      if (act === "send") cbSend();
      else if (act === "accept" || act === "reject") cbRespond(b.getAttribute("data-req"), act === "accept");
      else if (act === "cancel") cbCancel();
      else if (act === "unlink") cbUnlink();
    });
  }
  function renderCb(s) {
    var b = $("cb-body"); if (!b) return;
    var html = "";
    if (s.partner) {
      html += "<div class='cb-card'><h4>💞 مرتبط بـ " + cbEsc(s.partner.name || "حبيبك") + "</h4><div class='cb-pair'>" + cbAvHtml(cbMe()) + "<span style='font-size:26px'>💗</span>" + cbAvHtml(s.partner) + "</div>" +
        "<div class='cb-note'>💞 هدايا CB الذي اتبعتت: <b>" + (Number(s.days) || 0) + "</b></div><div class='cb-note'>لو فكيت الارتباط، ليس هيرجع الـ 5000 عملة.</div><button class='cb-btn ghost' type='button' data-cb='unlink'>فك الارتباط</button></div>";
    } else {
      if (s.incoming) html += "<div class='cb-card'><h4>💌 طلب ارتباط من " + cbEsc(s.incoming.name || "مستخدم") + "</h4><div class='cb-pair'>" + cbAvHtml(s.incoming) + "</div><div class='cb-row'><button class='cb-btn ok' type='button' data-cb='accept' data-req='" + cbEsc(s.incoming.reqId) + "'>✅ قبول</button><button class='cb-btn ghost' type='button' data-cb='reject' data-req='" + cbEsc(s.incoming.reqId) + "'>✖ رفض</button></div></div>";
      if (s.outgoing) html += "<div class='cb-card'><h4>⏳ طلبك مستني رد</h4><div class='cb-note'>لو لغيته، الـ 5000 عملة بتتردّ لك.</div><button class='cb-btn ghost' type='button' data-cb='cancel'>إلغاء الطلب</button></div>";
      else html += "<div class='cb-card'><h4>أرسل طلب ارتباط</h4><input class='cb-in' id='cb-user' type='text' inputmode='numeric' placeholder='ID الشخص الذي تريد ترتبط بيه'><div class='cb-note'>الطلب بيكلف <b>" + s.price + " عملة</b>، ويتخصم منك الآن. لو الطرف الثاني رفض، بيتردّ لك. الارتباط لشخص واحد بس.</div><button class='cb-btn' type='button' data-cb='send'>تأكيد — " + s.price + " 🪙</button></div>";
    }
    b.innerHTML = html;
  }
  function cbMe() { return { photo: (S && S.me && S.me.photo) || "", name: (S && S.me && S.me.name) || "" }; }
  async function cbLoad() {
    ensureCbPage();
    try { var s = await cbApi("state", {}); CBS.data = s; renderCb(s); updateCbCount(s.total); } catch (e) { toast("تعذر تحميل CB"); }
  }
  function updateCbCount(n) { var c = $("cb-home-n"); if (c) c.textContent = String(n || 0); }
  async function cbSend() {
    var v = (($("cb-user") || {}).value || "").trim(); if (!v) return toast("اكتب ID الشخص");
    try {
      var r = await cbApi("request", { user: v });
      if (!r.ok) return toast(r.error || "تعذر الإرسال");
      if (typeof r.balance === "number") B.setCoins(r.balance);
      toast("أُرسل طلب الارتباط 💞"); cbLoad();
    } catch (e) { toast("تعذر إرسال الطلب"); }
  }
  async function cbRespond(reqId, accept) {
    try { var r = await cbApi("respond", { reqId: reqId, accept: accept }); if (!r.ok) return toast(r.error || "تعذر تنفيذ الرد"); toast(accept ? "اتقبل الارتباط 💞" : "اترفض الطلب واتردّ الـ 5000"); cbLoad(); } catch (e) { toast("تعذر تنفيذ الرد"); }
  }
  async function cbCancel() { try { var r = await cbApi("cancel", {}); if (!r.ok) return toast(r.error || "تعذر الإلغاء"); toast("اتلغى الطلب واتردّ الـ 5000"); cbLoad(); } catch (e) { toast("تعذر الإلغاء"); } }
  async function cbUnlink() { if (!confirm("متأكد إنك تريد تفك الارتباط؟")) return; try { var r = await cbApi("unlink", {}); if (!r.ok) return toast(r.error || "تعذر فك الارتباط"); toast("اتفك الارتباط"); cbLoad(); } catch (e) { toast("تعذر فك الارتباط"); } }
  function openCb() { ensureCbPage(); $("cb-ov").classList.add("on"); cbLoad(); }
  /* كارت الصفحة الرئيسية */
  function ensureHomeCard() {
    if ($("cb-home")) return;
    var rk = document.querySelector(".rk-banner"); if (!rk || !rk.parentNode) return;
    var c = document.createElement("div"); c.id = "cb-home"; c.className = "cb-count";
    c.innerHTML = "<span>💞 CB — الأزواج المرتبطين</span><b id='cb-home-n'>0</b>";
    c.addEventListener("click", openCb);
    rk.parentNode.insertBefore(c, rk);
  }
  /* بنر البروفايل لأي مستخدم مرتبط (الصورتين + نص القلب) */
  async function cbBannerFor(uid) {
    try {
      var p = (await cloud.db.ref("cbPairs/" + uid).once("value")).val(); if (!p) return;
      var a = resolveLiveUser(uid) || {}, b = resolveLiveUser(p) || {};
      var bn = document.createElement("div"); bn.className = "cb-banner";
      bn.innerHTML = "<div class='cb-bg'></div>" +
        "<div class='cb-p l' style=\"" + (a.photo ? "background-image:url('" + cbEsc(a.photo) + "')" : "") + "\"></div>" +
        "<div class='cb-p r' style=\"" + (b.photo ? "background-image:url('" + cbEsc(b.photo) + "')" : "") + "\"></div>" +
        "<img class='cb-heart' src='cb/heart.gif' alt=''>";
      var hero = document.querySelector(".pv-hero"); if (!hero || !hero.parentNode) return; if (hero.nextSibling && hero.nextSibling.classList && hero.nextSibling.classList.contains("cb-banner")) return; hero.parentNode.insertBefore(bn, hero.nextSibling);
    } catch (e) { /* */ }
  }
  function ensureCbBtn() {
    var st = $("pf-settings-btn"); if (!st || !st.parentNode || $("pf-cb-btn")) return;
    var b = document.createElement("button"); b.id = "pf-cb-btn"; b.type = "button"; b.title = "CB";
    b.style.cssText = "width:42px;height:42px;border-radius:50%;background:rgba(15,5,36,.6);border:1px solid rgba(251,113,133,.5);display:grid;place-items:center;font-size:20px;cursor:pointer;padding:0;color:#fff";
    b.textContent = "💺";
    b.addEventListener("click", openCb);
    st.parentNode.insertBefore(b, st);
  }
  var cbTries = 0, cbIv = setInterval(function () { ensureCbBtn(); ensureHomeCard(); if ((($("pf-cb-btn")) && ($("cb-home"))) || ++cbTries > 40) clearInterval(cbIv); }, 1000);

  /* =====================================================================
   * 🪑 أشكال مقاعد المايك (Seat Skins) — لكل عدد مايكات (5 / 10 / 20) شكل مختلف، ونص "No.X" واضح.
   * إضافة شكل جديد: ضيف عنصر في RV_SEAT_SKINS (img = صورة المقعد، pill = ألوان شريط الاسم/الرقم)
   * وبعدين اربطه بالعدد في RV_SEAT_SKIN_BY_COUNT، أو من لوحة التحكم: app_settings/seatSkins = {"5":"crystal","10":"sofa","20":"neon"}
   * ===================================================================== */
  var RV_NEON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><defs><radialGradient id='a' cx='.5' cy='.4' r='.7'><stop offset='0' stop-color='#3b1a7a'/><stop offset='1' stop-color='#0d0530'/></radialGradient><linearGradient id='b' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#22d3ee'/><stop offset='1' stop-color='#f472b6'/></linearGradient></defs><circle cx='60' cy='60' r='55' fill='url(#a)' stroke='url(#b)' stroke-width='5'/><circle cx='60' cy='60' r='46' fill='none' stroke='#ffffff' stroke-opacity='.18' stroke-width='1.5'/><rect x='50' y='30' width='20' height='34' rx='10' fill='#ecdcff'/><path d='M40 58c0 12 9 21 20 21s20-9 20-21' fill='none' stroke='#ecdcff' stroke-width='5' stroke-linecap='round'/><path d='M60 79v14M48 93h24' stroke='#ecdcff' stroke-width='5' stroke-linecap='round'/></svg>";
  var RV_SEAT_SKINS = {
    /* الكرة الكريستال الأصلية (بدون تغيير) */
    crystal: { img: null, pill: null },
    /* 🛋️ كرسي بنفسجي زجاجي */
    sofa: { img: "https://klwdkwd26-bot.github.io/server-server.js/rv-a1629add77.webp", glow: "rgba(167,139,250,.75)",
            pill: { border: "#a78bfa", bg: "linear-gradient(180deg,#2e1773,#14083f)", glow: "rgba(167,139,250,.6)", color: "#ffffff", font: "10.5px" } },
    /* 🎙️ مايك نيون صغير للغرف الكبيرة */
    neon: { img: "data:image/svg+xml," + encodeURIComponent(RV_NEON_SVG).replace(/'/g, "%27"), glow: "rgba(244,114,182,.7)",
            pill: { border: "#f472b6", bg: "linear-gradient(180deg,#3a0f55,#16062e)", glow: "rgba(244,114,182,.55)", color: "#ffffff", font: "9.5px" } }
  };
  var RV_SEAT_SKIN_BY_COUNT = { 5: "crystal", 10: "sofa", 20: "neon" };
  function rvSeatSkinFor(n) {
    var cfg = (cloud && cloud.seatSkinsCfg) || {}, k = cfg[String(n)];
    if (k && RV_SEAT_SKINS[k]) return k;
    return RV_SEAT_SKIN_BY_COUNT[n] && RV_SEAT_SKINS[RV_SEAT_SKIN_BY_COUNT[n]] ? RV_SEAT_SKIN_BY_COUNT[n] : "crystal";
  }
  function rvEnsureSeatSkinCss() {
    if ($("rv-seat-skins")) return;
    var css = "", base = "#room-view #room-seats[data-skin=\"";
    Object.keys(RV_SEAT_SKINS).forEach(function (k) {
      var s = RV_SEAT_SKINS[k], S = base + k + "\"]";
      if (s.img) css += S + " .seat::before{background:url('" + s.img + "') center/contain no-repeat!important;filter:drop-shadow(0 0 6px " + (s.glow || "rgba(168,85,247,.6)") + ")}";
      if (s.pill) css += S + " .seat-name{border-color:" + s.pill.border + "!important;background:" + s.pill.bg + "!important;color:" + s.pill.color + "!important;box-shadow:0 0 7px " + s.pill.glow + ",inset 0 0 6px rgba(0,0,0,.55)!important;font-size:" + s.pill.font + "!important;font-weight:900!important;letter-spacing:.2px;text-shadow:0 1px 2px rgba(0,0,0,.85)!important}";
      if (s.pill) css += S + " .seat.occ .seat-name{color:#ffe9a8!important}";
    });
    /* ترتيب ثابت: كل المقاعد في شبكة 5 أعمدة بنفس الارتفاع، ونص الرقم دايماً ظاهر */
    css += "#room-view #room-seats[data-skin=\"sofa\"] .seat-name,#room-view #room-seats[data-skin=\"neon\"] .seat-name{display:block!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}";
    var st = document.createElement("style"); st.id = "rv-seat-skins"; st.textContent = css; document.head.appendChild(st);
  }
  function rvApplySeatSkin(grid, n) {
    try { rvEnsureSeatSkinCss(); var k = rvSeatSkinFor(n); if (grid.getAttribute("data-skin") !== k) grid.setAttribute("data-skin", k); } catch (e) { /* */ }
  }
  window.RVCB = { open: openCb, banner: cbBannerFor };
})(typeof window !== "undefined" ? window : globalThis);
