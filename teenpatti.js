/* REAL VOICE — TEEN PATTI 🃏 (3 خانات كوتشينة — لعب أونلاين جماعي)
   - بيتحمّل بعد script.js وبيستخدم RV_BRIDGE. بيتفتح من قسم الألعاب (BUILTIN.teenpatti في games.js).
   - الأوراق والنتيجة والرصيد من السيرفر (/teenpatti/state و /teenpatti/bet) — الواجهة بتعرض وبس.
   - تصميم الكروت (وش/ضهر) مرسوم بالكامل بـ CSS — مفيش صور خارجية. */
(function () {
  "use strict";
  var B = window.RV_BRIDGE;
  if (!B) { return; }
  window.RV_TEEN_ICON = "https://klwdkwd26-bot.github.io/server-server.js/rv-dbb13245d0.webp";
  var IMG = {
    "stage": "https://klwdkwd26-bot.github.io/server-server.js/rv-b67cd720d0.webp",
    "chip-red": "https://klwdkwd26-bot.github.io/server-server.js/rv-1b26e9bc98.webp",
    "chip-purple": "https://klwdkwd26-bot.github.io/server-server.js/rv-029d13e124.webp",
    "chip-gold": "https://klwdkwd26-bot.github.io/server-server.js/rv-fa7d95ab4a.webp",
    "chip-black": "https://klwdkwd26-bot.github.io/server-server.js/rv-cba1bdc810.webp"
  };
  var ROUND = 30000, BET = 20000, REVEAL = 27500;
  var SUITS = ["♠", "♥", "♦", "♣"], RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  var SLOT = [
    { name: "الذهبية", c1: "#ffeaa6", c2: "#d98a12", fr: "#ffb02e" },
    { name: "الفضية", c1: "#f6f9ff", c2: "#7f9fe0", fr: "#3d8bff" },
    { name: "البرونزية", c1: "#ffd5b4", c2: "#c2663a", fr: "#ff4fb0" }
  ];
  var CHIP_COL = [["#e02b3c", "#ffd3d8"], ["#b23ae6", "#f0d3ff"], ["#2f7be8", "#cfe3ff"], ["#86b816", "#e6f7b8"], ["#d99a0b", "#fff0c4"], ["#0e9aa7", "#c9f6fa"]];

  function $(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }
  function short(n) { n = Number(n || 0); if (n >= 1e6) return +(n / 1e6).toFixed(1) + "M"; if (n >= 1000) return +(n / 1000).toFixed(1) + "K"; return String(n); }
  function spendable() { var m = B.me() || {}; return (Number(m.coins) || 0) + (Number(m.senderBonusBalance) || 0); }
  function avatar(photo, cls) { return '<div class="' + cls + '"' + (photo ? " style=\"background-image:url('" + esc(photo) + "')\"" : "") + ">" + (photo ? "" : "👤") + "</div>"; }

  /* ---------- CSS ---------- */
  var CSS = [
    ".tp-ov{position:fixed;inset:0;z-index:365;display:none;direction:rtl;font-family:inherit;user-select:none;-webkit-tap-highlight-color:transparent}",
    ".tp-ov.on{display:block}",
    "#tp-game{--u:3.9px}",
    /* ===== الخلفية: مسرح نيون + ستاير + سبوت لايت ===== */
    "#tp-game{background:linear-gradient(180deg,#1b0a5c 0%,#2b1190 28%,#1c0b6e 60%,#0a0432 100%);overflow:hidden}",
    "#tp-game::before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(42% 28% at 18% 12%,rgba(80,150,255,.5),transparent 72%),radial-gradient(42% 28% at 84% 10%,rgba(255,80,200,.42),transparent 72%),radial-gradient(70% 38% at 50% 26%,rgba(120,80,255,.4),transparent 75%),conic-gradient(from 168deg at 26% -6%,transparent 0 8deg,rgba(130,190,255,.2) 14deg,transparent 24deg),conic-gradient(from 168deg at 76% -6%,transparent 0 8deg,rgba(255,130,230,.18) 14deg,transparent 24deg)}",
    "#tp-game::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,#c24dff 0 4px,#7a22c8 4px 9px,#3a0f86 9px 13px) left top/34px 52% no-repeat,repeating-linear-gradient(90deg,#3a0f86 0 4px,#7a22c8 4px 9px,#c24dff 9px 13px) right top/34px 52% no-repeat,linear-gradient(180deg,#ffd24a,#b9791a) left top/3px 52% no-repeat,linear-gradient(180deg,#ffd24a,#b9791a) right top/3px 52% no-repeat;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent 100%);mask-image:linear-gradient(180deg,#000 55%,transparent 100%);opacity:.75}",
    "#tp-game .wrap{position:absolute;inset:0;max-width:520px;margin:0 auto;display:flex;flex-direction:column;padding:calc(8px + env(safe-area-inset-top)) 10px calc(8px + env(safe-area-inset-bottom));color:#fff;z-index:2}",
    ".tp-dec{position:absolute;pointer-events:none;z-index:1}",
    ".tp-dc{width:34px;height:48px;border-radius:6px;background:linear-gradient(160deg,#fff,#d6d0f2);color:#111;box-shadow:0 4px 10px rgba(0,0,0,.5),0 0 14px rgba(150,120,255,.6);animation:tpFloat 4.6s ease-in-out infinite;transform:rotate(var(--rot,0deg))}",
    ".tp-dc b{position:absolute;left:4px;top:2px;font:900 12px/1 Georgia,serif}",
    ".tp-dc u{position:absolute;left:0;right:0;top:15px;text-align:center;text-decoration:none;font-size:24px;line-height:1}",
    ".tp-dc.r{color:#d3122b}",
    ".tp-dch{width:30px;height:30px;border-radius:50%;border:4px dashed #fff;background:var(--a);box-shadow:0 4px 8px rgba(0,0,0,.5);animation:tpFloat 5.5s ease-in-out infinite}",
    "@keyframes tpFloat{0%,100%{transform:translateY(0) rotate(var(--rot,0deg))}50%{transform:translateY(-7px) rotate(calc(var(--rot,0deg) + 4deg))}}",
    /* ===== الشريط العلوي ===== */
    ".tp-top{display:flex;align-items:center;gap:5px;min-height:42px;direction:ltr}",
    ".tp-me{position:relative;flex:1 1 0;min-width:0;display:flex;align-items:center;gap:6px;padding:2px 8px 2px 2px;border-radius:99px;background:linear-gradient(180deg,#4d2cc0,#1b0e60);border:2px solid #9a6bff;box-shadow:0 0 12px rgba(150,100,255,.65),inset 0 0 8px rgba(255,255,255,.18)}",
    ".tp-me .av{width:36px;height:36px;border-radius:50%;flex:none;border:2.5px solid #f3c34d;background:#3a2a9a center/cover;display:grid;place-items:center;font-size:17px;box-shadow:0 0 8px rgba(243,195,77,.7)}",
    ".tp-me .crn{position:absolute;left:-3px;top:-6px;font-style:normal;font-size:15px;transform:rotate(-20deg);filter:drop-shadow(0 1px 2px #000)}",
    ".tp-me .tx{min-width:0;display:flex;flex-direction:column;gap:1px;font-weight:900;font-size:10.5px;line-height:1.15;text-align:left}",
    ".tp-me .tx span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff}",
    ".tp-me .tx b{color:#ffd24a;font-size:11px;white-space:nowrap}",
    ".tp-net{flex:none;display:none;align-items:center;gap:4px}",
    ".tp-net svg{height:20px;width:auto;fill:#fff}",
    "@media (min-width:400px){.tp-net{display:flex}}",
    ".tp-circ{width:34px;height:34px;border-radius:50%;border:2px solid #b79bff;background:radial-gradient(circle at 50% 28%,#5c37cc,#210f6c 78%);box-shadow:0 0 10px rgba(130,90,255,.85),inset 0 0 6px rgba(255,255,255,.25);color:#ffc933;font:900 17px/1 inherit;display:grid;place-items:center;cursor:pointer;flex:none;padding:0;transition:transform .12s,opacity .2s}",
    ".tp-circ svg{width:19px;height:19px;fill:#ffc933;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}",
    ".tp-circ:active{transform:scale(.92)}",
    ".tp-circ{width:31px!important;height:31px!important;font-size:15px!important}",
    ".tp-plus{width:20px;height:20px;border-radius:50%;border:1.5px solid #fff1a8;background:radial-gradient(circle at 35% 30%,#ffe27a,#e09a00);color:#4a2a00;font:900 15px/1 inherit;display:grid;place-items:center;padding:0;cursor:pointer;margin-inline-start:2px}",
    ".tp-circ.off{opacity:.5}",
    ".tp-bal{display:flex;align-items:center;gap:4px;min-width:0;background:linear-gradient(180deg,#432699,#180c52);border:2px solid #b79bff;border-radius:99px;padding:2px 9px 2px 2px;font-weight:900;font-size:12px;color:#fff;box-shadow:0 0 10px rgba(130,90,255,.75);flex:none}",
    ".tp-coin{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff4b0,#f5b400 60%,#b97800);display:grid;place-items:center;font-size:13px;font-weight:900;color:#8a4b00;flex:none;border:1.5px solid #fff1a8}",
    ".tp-hrow{display:flex;gap:7px;align-items:center;margin-top:6px;direction:ltr}",
    ".tp-hist{direction:ltr;flex:1;min-width:0;display:flex;gap:6px;align-items:center;min-height:30px;overflow:hidden;background:rgba(0,0,0,.34);border:1.5px solid rgba(154,107,255,.55);border-radius:99px;padding:2px 10px}",
    ".tp-hist i{position:relative;flex:none;width:23px;height:23px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:12px;color:#1b1030;border:2px solid #fff6c9}",
    ".tp-hist i.nw::after{content:'NEW';position:absolute;top:-9px;left:-5px;background:#22c55e;color:#fff;font-size:7.5px;padding:0 4px;border-radius:99px}",
    ".tp-new{flex:none;display:flex;align-items:center;gap:5px;border:2px solid #9a6bff;border-radius:13px;background:linear-gradient(180deg,#4128aa,#1a0e5a);color:#fff;font:900 13px/1 inherit;padding:5px 10px;cursor:pointer;box-shadow:0 0 10px rgba(130,90,255,.7),inset 0 0 6px rgba(255,255,255,.18)}",
    ".tp-new svg{width:20px;height:20px}",
    ".tp-banner{position:relative;z-index:3;margin:7px auto 0;min-width:70%;display:flex;align-items:center;justify-content:center;gap:10px;text-align:center;border-radius:99px;padding:4px 16px;font-weight:900;font-size:13px;color:#2b1a00;background:linear-gradient(180deg,#fff2b8,#ffd25a);border:2.5px solid #9a6bff;box-shadow:0 0 14px rgba(154,107,255,.75),0 3px 12px rgba(0,0,0,.45)}",
    ".tp-banner small{font-size:9.5px;font-weight:800;opacity:.7;white-space:nowrap}",
    ".tp-banner.lock{color:#fff;background:linear-gradient(180deg,#7c3aed,#4c1d95)}",
    /* ===== المسرح + الخانات ===== */
    ".tp-arena{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column}",
    ".tp-crown{position:absolute;left:50%;top:-2px;width:80px;transform:translateX(-50%);z-index:1;pointer-events:none;filter:drop-shadow(0 0 6px #ff4fd8) drop-shadow(0 0 14px rgba(160,90,255,.9));animation:tpNeon 2.4s ease-in-out infinite}",
    "@keyframes tpNeon{0%,100%{opacity:1}50%{opacity:.72}}",
    ".tp-plat{position:absolute;left:-14px;right:-14px;bottom:-8px;height:168px;z-index:0;pointer-events:none;overflow:hidden}",
    ".tp-plat i{position:absolute;display:block;border-radius:50% 50% 0 0/22% 22% 0 0}",
    ".tp-plat i:nth-child(1){left:0;right:0;top:0;bottom:0;background:linear-gradient(180deg,#4a28b4 0%,#25127a 40%,#0c0638 100%);border-top:2.5px solid #c58bff;box-shadow:0 -3px 18px 2px rgba(182,107,255,.8),inset 0 8px 18px rgba(150,110,255,.4)}",
    ".tp-plat i:nth-child(2){left:5%;right:5%;top:14px;bottom:0;border-top:2px solid #52b4ff;background:linear-gradient(180deg,rgba(90,60,200,.55),rgba(20,10,80,.2));box-shadow:0 -3px 12px rgba(80,170,255,.6)}",
    ".tp-plat i:nth-child(3){left:11%;right:11%;top:30px;bottom:0;border-top:2px solid #ff6bd6;background:linear-gradient(180deg,rgba(255,110,220,.14),transparent 70%);box-shadow:0 -2px 10px rgba(255,107,214,.5)}",
    ".tp-plat::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 22px,rgba(255,255,255,.06) 22px 23px),linear-gradient(180deg,transparent 40%,rgba(255,255,255,.05) 48%,transparent 56%)}",
    ".tp-slots{position:relative;z-index:2;direction:ltr;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:82px 5px 0;align-items:stretch;max-height:520px}",
    ".tp-mid{position:absolute;z-index:6;left:0;right:0;top:46%;transform:translateY(-50%);display:none;justify-content:center;align-items:center;pointer-events:none}",
    ".tp-mid.on{display:flex}",
    ".tp-mid .bar{min-width:46%;text-align:center;padding:7px 26px;background:linear-gradient(90deg,transparent,rgba(5,3,30,.82) 18%,rgba(5,3,30,.82) 82%,transparent);font-weight:900;font-size:19px;color:#4dff7a;text-shadow:0 0 10px rgba(77,255,122,.8),0 2px 4px #000;animation:tpMid .5s cubic-bezier(.2,1.4,.4,1)}",
    ".tp-mid .bar.st{color:#cfd8ff;text-shadow:0 0 8px rgba(160,180,255,.8),0 2px 4px #000}",
    "@keyframes tpMid{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}",
    /* إطار الخانة: ذهبي / فضي-أزرق / برونزي-وردي */
    ".tps{position:relative;display:flex;flex-direction:column;border-radius:34px 34px 16px 16px;padding:4px;color:#fff;font:inherit;cursor:pointer;background:linear-gradient(180deg,var(--c1),var(--fr) 38%,var(--c2));box-shadow:0 0 0 1.5px rgba(10,0,40,.75),0 0 14px color-mix(in srgb,var(--fr) 90%,transparent),0 0 32px color-mix(in srgb,var(--fr) 45%,transparent),0 8px 16px rgba(0,0,0,.55);transition:transform .18s,box-shadow .25s,opacity .25s,filter .25s}",
    ".tps:active{transform:scale(.98)}",
    ".tps .base{position:absolute;left:-10%;right:-10%;bottom:-12px;height:22px;border-radius:50%;background:radial-gradient(ellipse at center,color-mix(in srgb,var(--fr) 90%,#fff 10%) 0%,color-mix(in srgb,var(--fr) 55%,transparent) 45%,transparent 72%);z-index:-1;pointer-events:none}",
    ".tpin{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;border-radius:30px 30px 12px 12px;padding-top:36px;background:radial-gradient(120% 70% at 50% 28%,#3070ea 0%,#1844b0 40%,#0a1f66 100%);box-shadow:inset 0 0 0 2px rgba(10,0,40,.7),inset 0 0 22px rgba(0,0,12,.7),inset 0 0 0 3.5px rgba(255,255,255,.14);overflow:visible}",
    ".tpin::before{content:'♠  ♠  ♠';position:absolute;left:0;right:0;bottom:70px;text-align:center;font-size:22px;color:rgba(130,170,255,.16);letter-spacing:6px;pointer-events:none;white-space:nowrap;overflow:hidden}",
    ".tps .cr{position:absolute;left:50%;top:-37px;width:76%;transform:translateX(-50%);z-index:3;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))}",
    ".tps .cr svg{width:100%;display:block}",
    ".tps .rib{position:absolute;left:-11px;right:-11px;top:11px;height:30px;z-index:4;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55))}",
    ".tps .rib svg{position:absolute;inset:0;width:100%;height:100%}",
    ".tps .rib span{position:relative;display:block;text-align:center;line-height:25px;font-weight:900;font-size:12.5px;color:#4a2a00;text-shadow:0 1px 0 rgba(255,255,255,.65)}",
    ".tps .cds{position:relative;flex:1 1 auto;min-height:56px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;align-content:center;padding:2px 4px;perspective:600px;z-index:2}",
    ".tps .inf{position:relative;z-index:5;min-height:22px;margin:0 -6px;padding:2px 10px;text-align:center;direction:rtl;font-size:12px;font-weight:900;line-height:1.3;color:#fff7c7;text-shadow:0 1px 0 #8a4b00,0 -1px 0 #8a4b00,1px 0 0 #8a4b00,-1px 0 0 #8a4b00,0 0 6px rgba(255,190,40,.8);background:linear-gradient(180deg,#ffd45a,#f09a00 55%,#d97a00);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);box-shadow:0 3px 5px rgba(0,0,0,.4)}",
    ".tps .inf:empty{visibility:hidden}",
    ".tps .pile{position:relative;height:24px;margin:2px 8px 0;pointer-events:none}",
    ".tp-mc{position:absolute;width:15px;height:15px;border-radius:50%;border:3px dashed #fff;background:var(--a);box-shadow:0 2px 3px rgba(0,0,0,.6);animation:tpDrop .35s .25s cubic-bezier(.3,1.3,.5,1) both}",
    "@keyframes tpDrop{from{transform:translateY(-34px) scale(1.4);opacity:0}to{transform:none;opacity:1}}",
    ".tps .pot,.tps .mine{display:flex;align-items:center;justify-content:center;gap:5px;margin:3px 6px 0;border-radius:99px;font-weight:900;font-size:12px;padding:3px 0;background:linear-gradient(180deg,#1c1166,#07032f);border:2px solid color-mix(in srgb,var(--fr) 40%,#d4c6ff);box-shadow:0 0 8px color-mix(in srgb,var(--fr) 60%,transparent),inset 0 0 6px rgba(0,0,0,.7)}",
    ".tps .pot svg{width:19px;height:15px;flex:none}",
    ".tps .mine{margin-bottom:8px;color:#ffe66d}",
    ".tps .pot{color:#fff}",
    /* الفايز: إضاءة + لمبات حوالين القوس */
    ".tps.win{transform:scale(1.045);box-shadow:0 0 0 3px #fff6c9,0 0 34px 10px #ffd24a;z-index:4}",
    ".tps.win::before{content:'';position:absolute;inset:-9px;border-radius:40px 40px 22px 22px;border:4px dotted #fffbd0;filter:drop-shadow(0 0 5px #ffe066);pointer-events:none;animation:tpLights .7s steps(2) infinite}",
    "@keyframes tpLights{0%{opacity:1}100%{opacity:.35}}",
    ".tps.win::after{content:'🏆 فاز';position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);background:linear-gradient(180deg,#ef4444,#b91c1c);border:2px solid #ffd24a;border-radius:99px;padding:1px 14px;font-size:12px;font-weight:900;color:#fff;white-space:nowrap;z-index:6}",
    ".tps.win .inf{background:linear-gradient(180deg,#ff6b5e,#d81f2a 55%,#a50f1c);color:#fff}",
    ".tps.win .inf::before,.tps.win .inf::after{content:'★';position:absolute;top:-8px;font-size:19px;color:#ffe14a;text-shadow:0 0 6px #ff9a00,0 1px 2px #6b3500}",
    ".tps.win .inf::before{left:-1px}.tps.win .inf::after{right:-1px}",
    ".tps.lose{opacity:.55;filter:saturate(.55)}",
    ".tps.shut{cursor:default}",
    /* ===== الكروت (وش أبيض بحروف كبيرة، متراكبة زي الفيديو) ===== */
    ".tpc{width:74px;height:106px;position:relative;flex:none}",
    ".brk{flex-basis:100%;height:0}",
    ".tpc .in{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(180deg);transition:transform .55s cubic-bezier(.3,1.2,.4,1)}",
    ".tpc.up .in{transform:rotateY(0)}",
    ".tpc .f,.tpc .k{position:absolute;inset:0;border-radius:5px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:-2px 2px 5px rgba(0,0,0,.55)}",
    ".tpc .f{background:linear-gradient(160deg,#fff,#eceaf6);color:#111;border:1px solid #cfc8e6;overflow:hidden}",
    ".tpc .f.r{color:#d3122b}",
    ".tpc .f b{position:absolute;top:2px;left:3px;letter-spacing:-1.5px;font-size:30px;line-height:1;font-weight:900;font-family:Georgia,serif}",
    ".tpc .f i{position:absolute;top:34px;left:6px;font-style:normal;font-size:20px;line-height:1}",
    ".tpc .f u{position:absolute;right:4px;bottom:2px;text-decoration:none;font-size:52px;line-height:1;opacity:.95}",
    ".tpc .k{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,#5b21b6 0 3px,#4c1d95 3px 6px);border:2px solid #f3c34d;display:grid;place-items:center}",
    ".tpc .k::after{content:'♠';color:#f3c34d;font-size:32px;text-shadow:0 1px 2px rgba(0,0,0,.6)}",
    ".tpc.deal{animation:tpDeal .38s cubic-bezier(.2,1.2,.4,1) both}",
    "@keyframes tpDeal{from{transform:translateY(-90px) scale(.4) rotate(-25deg);opacity:0}to{transform:none;opacity:1}}",
    /* ===== أسفل المسرح ===== */
    ".tp-people{position:relative;z-index:2;display:flex;direction:ltr;align-items:flex-start;justify-content:center;gap:4px;margin-top:20px;min-height:68px}",
    ".tp-pw{display:flex;flex-direction:column;align-items:center;gap:3px;width:47px;flex:none}",
    ".tp-av{width:40px;height:40px;border-radius:50%;border:3px solid #f3c34d;background:radial-gradient(circle at 50% 35%,#4a5fe0,#1b2680 80%) center/cover;display:grid;place-items:center;font-size:20px;position:relative;box-shadow:0 0 10px rgba(243,195,77,.6),inset 0 0 8px rgba(0,0,0,.5);color:rgba(170,150,255,.9)}",
    ".tp-av.on::after{content:'';position:absolute;right:-3px;bottom:0;width:12px;height:12px;border-radius:50%;background:#22e05a;border:2px solid #0b0626;box-shadow:0 0 6px #22e05a}",
    ".tp-pw span{display:block;width:100%;min-height:14px;font-size:9px;font-weight:800;color:#e6dcff;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:linear-gradient(180deg,#1a0f55,#06032a);border:1.5px solid rgba(243,195,77,.7);border-radius:99px;padding:1px 3px}",
    ".tp-pbtn{margin-inline-start:2px;align-self:flex-start;flex:none;border:2px solid #9a6bff;border-radius:12px;background:linear-gradient(180deg,#4128aa,#170f4d);color:#fff;font:900 10px/1.2 inherit;padding:5px 6px;text-align:center;box-shadow:0 0 10px rgba(130,90,255,.65),inset 0 0 6px rgba(255,255,255,.18)}",
    ".tp-pbtn i{display:block;font-style:normal;font-size:17px}",
    ".tp-bar{position:relative;z-index:2;direction:ltr;display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:6px;padding-bottom:2px}",
    ".tp-chips{display:flex;gap:6px;align-items:center}",
    ".tp-chip{--a:#e02b3c;--b:#ffd3d8;position:relative;width:50px;height:50px;border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--a) 70%,#fff) 0 30%,var(--a) 31% 54%,transparent 55%),repeating-conic-gradient(#fff 0 15deg,var(--a) 15deg 45deg);color:#fff;font:900 14px/1 inherit;display:grid;place-items:center;text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 4px rgba(0,0,0,.8);cursor:pointer;box-shadow:0 4px 7px rgba(0,0,0,.55),inset 0 -3px 5px rgba(0,0,0,.3);transition:transform .15s,box-shadow .15s;flex:none}",
    ".tp-chip::after{content:'';position:absolute;inset:10px;border-radius:50%;border:1.5px solid rgba(255,255,255,.55);pointer-events:none}",
    ".tp-chip:active{transform:scale(.93)}",
    ".tp-chip.sel{transform:translateY(-7px) scale(1.14);box-shadow:0 0 0 3px #ffe58a,0 0 20px 6px rgba(255,214,90,.95)}",
    ".tp-auto{border:2.5px solid #c7b2ff;border-radius:14px;background:linear-gradient(180deg,#9055f5,#4a1d9e);color:#fff;font:900 13px/1.1 inherit;padding:11px 10px;cursor:pointer;flex:none;display:flex;align-items:center;gap:5px;box-shadow:0 0 12px rgba(150,100,255,.75),inset 0 0 8px rgba(255,255,255,.2)}",
    ".tp-auto i{font-style:normal;color:#ffc933;font-size:18px;line-height:1}",
    ".tp-auto.on{background:linear-gradient(180deg,#22c55e,#15803d);border-color:#bbf7d0}",
    ".tp-fch{position:fixed;z-index:9;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:4px dashed #fff;background:var(--a);box-shadow:0 3px 8px rgba(0,0,0,.6);pointer-events:none;transition:transform .42s cubic-bezier(.3,.8,.4,1),opacity .42s}",
    ".tp-hist.hm{border:0;background:none;padding:0;min-height:0;flex:none}",
    /* نافذة النتيجة / القائمة */
    "#tp-res{z-index:375;background:rgba(5,0,15,.58)}",
    ".tp-card{position:absolute;left:50%;top:50%;width:min(88vw,380px);transform:translate(-50%,-50%);background:linear-gradient(180deg,#5b2bb8,#2b1470);border:4px solid #f3c34d;border-radius:22px;padding:0 0 14px;color:#fff;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.6);overflow:hidden;animation:tpPop .35s cubic-bezier(.2,1.4,.4,1)}",
    "@keyframes tpPop{from{transform:translate(-50%,-50%) scale(.6);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}",
    ".tp-card .rays{height:130px;display:grid;place-items:center;background:radial-gradient(circle,rgba(255,236,150,.95) 0,rgba(255,170,40,.4) 38%,transparent 70%),repeating-conic-gradient(rgba(255,214,90,.3) 0 10deg,transparent 10deg 20deg)}",
    ".tp-card .rays svg{width:96px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.5))}",
    ".tp-card .nm{font-weight:900;font-size:17px;color:#ffe58a;margin-top:-6px}",
    ".tp-card .sm{font-size:12px;color:#e0d4ff;font-weight:700;margin:2px 0 6px}",
    ".tp-card .row{display:flex;justify-content:space-between;align-items:center;padding:9px 18px;font-weight:900;font-size:16px;background:rgba(0,0,0,.25)}",
    ".tp-card .w{color:#ffe58a;font-size:19px}.tp-card .w.l{color:#d6c4f5;font-size:14px}",
    ".tp-wins{display:flex;justify-content:center;gap:14px;margin:12px 8px 2px}",
    ".tp-wn{width:80px;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;font-weight:800}",
    ".tp-wn .a{width:54px;height:54px;border-radius:10px;border:3px solid #f3c34d;background:#2a1458 center/cover;display:grid;place-items:center;font-size:24px}",
    ".tp-wn .c{background:rgba(0,0,0,.35);border-radius:99px;padding:2px 8px;font-size:12px}",
    ".tp-wn .n{max-width:80px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e6d8ff}",
    ".tp-card .rid{margin-top:9px;font-size:11px;color:#cdb6f5;font-weight:700}",
    "#tp-menu{z-index:374;background:rgba(5,0,15,.6)}",
    "#tp-menu .sh{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;max-height:82vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#2a0e4d,#14072b);border-radius:24px 24px 0 0;border:1px solid rgba(255,215,120,.28);border-bottom:0;padding:14px 16px calc(16px + env(safe-area-inset-bottom));color:#fff}",
    ".tp-tabs{display:flex;gap:8px;margin:2px 0 10px}",
    ".tp-tabs button{flex:1;border:0;border-radius:12px;padding:9px;font:inherit;font-weight:900;color:#fff;background:rgba(255,255,255,.1);cursor:pointer}",
    ".tp-tabs button.on{background:linear-gradient(135deg,#f59e0b,#ef4444)}",
    ".tp-sc{overflow:auto;font-size:13.5px;line-height:1.75;color:#ece2ff}",
    ".tp-sc h4{margin:12px 0 4px;color:#ffd978;font-size:14.5px}",
    ".tp-sc ul,.tp-sc ol{margin:0;padding:0 18px 0 0}",
    ".tp-hl{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.08)}",
    ".tp-hl .win{color:#ffe58a;font-weight:900}.tp-hl .no{color:#b9a3e0}.tp-hl small{display:block;color:#b9a3e0;font-size:11px}",
    ".tp-fly{position:absolute;pointer-events:none;font-weight:900;font-size:22px;color:#ffe58a;text-shadow:0 2px 6px #000;animation:tpFly 1.4s ease-out forwards;z-index:6}",
    "@keyframes tpFly{from{transform:translateY(0);opacity:1}to{transform:translateY(-70px);opacity:0}}",
    /* ===== V2: المسرح كصورة + نص شاشة فوق الغرفة ===== */
    "#tp-game{background:none!important;pointer-events:none}",
    "#tp-game::before,#tp-game::after{display:none!important}",
    "#tp-game .wrap{position:absolute!important;top:auto!important;bottom:0!important;left:0;right:0;max-width:520px;margin:0 auto;display:block;padding:8px 8px calc(6px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#160a52,#0c0536);border-radius:22px 22px 0 0;border-top:2px solid rgba(183,155,255,.7);box-shadow:0 -6px 24px rgba(120,80,255,.45);pointer-events:auto}",
    ".tp-stage{position:relative;margin:4px -8px 0;aspect-ratio:1536/860;background:url(__STAGE__) center/100% 100% no-repeat}",
    ".tp-stage .tp-slots{position:absolute!important;inset:0;margin:0!important;display:block!important;max-height:none!important}",
    ".tq{position:absolute;cursor:pointer;border-radius:calc(var(--u)*5);transition:box-shadow .25s,transform .18s}",
    ".tq:active{transform:scale(.985)}",
    ".tq::before{content:'';position:absolute;inset:0;border-radius:inherit;background:rgba(5,3,30,.55);opacity:0;transition:opacity .25s;pointer-events:none;z-index:6}",
    ".tq.lose::before{opacity:1}",
    ".tq.shut{cursor:default}",
    ".tq.win{z-index:4;box-shadow:0 0 0 2px #fff6c9,0 0 calc(var(--u)*6) calc(var(--u)*1.6) #ffd24a}",
    ".tq.win::after{content:'🏆 فاز';position:absolute;left:50%;top:-2%;transform:translateX(-50%);z-index:7;background:linear-gradient(180deg,#ef4444,#b91c1c);border:2px solid #ffd24a;border-radius:99px;padding:1px calc(var(--u)*2);font:900 calc(var(--u)*2.8)/1.3 inherit;color:#fff;white-space:nowrap}",
    ".tq>div{position:absolute}",
    ".tq .cds{display:flex;align-items:center;justify-content:center;perspective:600px;z-index:2}",
    ".tq .tpc{width:calc(var(--u)*12.2)!important;height:calc(var(--u)*17.2)!important;margin:0!important}",
    ".tq .tpc .f b{font-size:calc(var(--u)*5.6)!important;top:calc(var(--u)*.6)!important;left:calc(var(--u)*.9)!important;letter-spacing:-1px}",
    ".tq .tpc .f i{font-size:calc(var(--u)*3.8)!important;top:calc(var(--u)*6.4)!important;left:calc(var(--u)*1.1)!important}",
    ".tq .tpc .f u{font-size:calc(var(--u)*9.6)!important;right:calc(var(--u)*.6)!important;bottom:calc(var(--u)*.2)!important}",
    ".tq .tpc .k::after{font-size:calc(var(--u)*7)}",
    ".tq .inf{z-index:3;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:calc(var(--u)*2.7);color:#fff7c7;text-shadow:0 1px 2px #6b3500;background:linear-gradient(180deg,#ffd45a,#e08a00);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)}",
    ".tq .inf:empty{visibility:hidden}",
    ".tq.win .inf{background:linear-gradient(180deg,#ff6b5e,#b91c1c);color:#fff}",
    ".tq .pile{pointer-events:none;z-index:3}",
    ".tp-sc{position:absolute;width:calc(var(--u)*4.2);height:calc(var(--u)*4.2);background:center/contain no-repeat;transform:rotate(var(--r,0deg));filter:drop-shadow(0 1.5px 2px rgba(0,0,0,.75))}",
    ".tp-sc.me{filter:drop-shadow(0 0 3px #ffe58a) drop-shadow(0 1.5px 2px rgba(0,0,0,.75))}",
    ".tp-sc.toss{animation:tpToss .6s cubic-bezier(.2,.9,.3,1.12) both}",
    "@keyframes tpToss{from{transform:translate(calc(var(--dx,0)*var(--u)),calc(var(--u)*18)) scale(.35) rotate(-200deg);opacity:0}55%{opacity:1}to{transform:rotate(var(--r,0deg));opacity:1}}",
    ".tq .tp-mc{width:calc(var(--u)*2.6);height:calc(var(--u)*2.6);border-width:2px}",
    ".tq .inf{display:none!important}",
    ".tq .tp-sc{width:calc(var(--u)*3.2);height:calc(var(--u)*3.2)}",
    ".tq .pot,.tq .mine{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*1);font-weight:900;font-size:calc(var(--u)*3);color:#fff;z-index:5;white-space:nowrap}",
    ".tq .mine{color:#ffe66d;white-space:nowrap;overflow:hidden}",
    ".tq .pot svg{width:calc(var(--u)*3.6);height:calc(var(--u)*3)}",
    ".tp-stage .tp-mid{top:11%!important;transform:none!important}",
    ".tp-stage .tp-mid .bar{font-size:calc(var(--u)*3.8);padding:3px 18px}",
    ".tp-stage .tp-people{position:absolute;left:0;right:0;bottom:.5%;margin:0;min-height:0;gap:calc(var(--u)*1.6);align-items:center;z-index:3}",
    ".tp-stage .tp-pw{width:auto}",
    ".tp-stage .tp-pw span{display:none}",
    ".tp-stage .tp-av{width:calc(var(--u)*7);height:calc(var(--u)*7);border-width:2px;font-size:calc(var(--u)*3.4)}",
    ".tp-stage .tp-av.on::after{width:calc(var(--u)*2.2);height:calc(var(--u)*2.2);border-width:1.5px}",
    ".tp-stage .tp-pbtn{margin:0 0 0 calc(var(--u)*1);padding:2px calc(var(--u)*1.8);font-size:calc(var(--u)*2.6);border-radius:10px}",
    ".tp-stage .tp-pbtn i{display:inline;font-size:calc(var(--u)*3)}",
    ".tp-stage .tp-pbtn br{display:none}",
    /* المحفظة + الرهانات */
    ".tp-bar2{position:relative;z-index:2;margin:calc(var(--u)*-1.5) 0 0;padding:4px 2px 2px;direction:ltr}",
    ".tp-row{display:flex;align-items:center;justify-content:space-between;gap:8px}",
    ".tp-wal{display:flex;align-items:center;gap:7px;min-width:0;padding:2px 8px 2px 2px;border-radius:99px;background:linear-gradient(180deg,#432699,#180c52);border:2px solid #f3c34d;box-shadow:0 0 12px rgba(243,195,77,.55),inset 0 0 8px rgba(255,255,255,.15)}",
    ".tp-wal img{width:32px;height:32px;flex:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}",
    ".tp-wal .wt{display:flex;flex-direction:column;line-height:1.1;min-width:0}",
    ".tp-wal small{font-size:9px;font-weight:800;color:#d9c8ff}",
    ".tp-wal b{font-size:15px;font-weight:900;color:#ffe58a;text-shadow:0 1px 2px #000}",
    ".tp-plus{width:22px;height:22px;border-radius:50%;border:1.5px solid #fff1a8;background:radial-gradient(circle at 35% 30%,#ffe27a,#e09a00);color:#4a2a00;font:900 16px/1 inherit;display:grid;place-items:center;padding:0;cursor:pointer}",
    ".tp-bar2 .tp-chips{justify-content:center;gap:calc(var(--u)*2.4);margin-top:6px}",
    ".tp-bar2 .tp-chip{width:calc(var(--u)*12.2);height:calc(var(--u)*12.2);max-width:60px;max-height:60px;background:transparent center/contain no-repeat;box-shadow:none;border:0;filter:drop-shadow(0 3px 4px rgba(0,0,0,.65));font-size:calc(var(--u)*3.7);color:#fff;text-shadow:0 0 3px #000,0 1px 2px #000,0 0 6px rgba(0,0,0,.8)}",
    ".tp-bar2 .tp-chip::after{display:none}",
    ".tp-bar2 .tp-chip.sel{transform:translateY(-5px) scale(1.13);box-shadow:none;filter:drop-shadow(0 0 5px #fff3b0) drop-shadow(0 0 12px #ffd24a)}",
    ".tp-bar2 .tp-chip.gd{color:#4a2400;text-shadow:0 1px 0 rgba(255,255,255,.5)}",
    ".tp-fch{border:0!important;background:var(--img,var(--a)) center/contain no-repeat!important;box-shadow:none!important}"
  ].join("\n");
  function injectCss() { if ($("tp-css")) return; var s = document.createElement("style"); s.id = "tp-css"; s.textContent = CSS.replace("__STAGE__", IMG.stage); document.head.appendChild(s); }

  /* ---------- رسومات ---------- */
  function crownSvg(s) {
    var c = SLOT[s], g = "tpg" + s;
    return '<svg viewBox="0 0 120 76"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.c1 + '"/><stop offset=".55" stop-color="' + c.fr + '"/><stop offset="1" stop-color="' + c.c2 + '"/></linearGradient></defs>' +
      '<path d="M16 60 L8 26 L21 44 L34 14 L47 40 L60 6 L73 40 L86 14 L99 44 L112 26 L104 60 Z" fill="url(#' + g + ')" stroke="#fff6c9" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M22 56 L16 34 M40 50 L35 26 M60 48 L60 16" stroke="rgba(255,255,255,.45)" stroke-width="2.2" stroke-linecap="round" fill="none"/>' +
      '<circle cx="8" cy="24" r="4.6" fill="#fff6c9" stroke="' + c.c2 + '" stroke-width="1"/><circle cx="34" cy="12" r="4.6" fill="#fff6c9" stroke="' + c.c2 + '" stroke-width="1"/><circle cx="60" cy="4.5" r="5" fill="#fff6c9" stroke="' + c.c2 + '" stroke-width="1"/><circle cx="86" cy="12" r="4.6" fill="#fff6c9" stroke="' + c.c2 + '" stroke-width="1"/><circle cx="112" cy="24" r="4.6" fill="#fff6c9" stroke="' + c.c2 + '" stroke-width="1"/>' +
      '<rect x="14" y="58" width="92" height="14" rx="5" fill="url(#' + g + ')" stroke="#fff6c9" stroke-width="2"/>' +
      '<path d="M60 28 L67 41 L60 54 L53 41Z" fill="#c04bff" stroke="#fff" stroke-width="1.5"/><path d="M60 28 L67 41 L60 41Z" fill="rgba(255,255,255,.4)"/>' +
      '<circle cx="32" cy="65" r="2.6" fill="#ff5fa8"/><circle cx="60" cy="65" r="2.6" fill="#7fd0ff"/><circle cx="88" cy="65" r="2.6" fill="#ff5fa8"/></svg>';
  }
  /* شريط ذهبي بذيلين مطويين (زي التصميم) */
  function ribbonSvg(s) {
    var c = SLOT[s], g = "tpr" + s;
    return '<svg viewBox="0 0 140 34" preserveAspectRatio="none"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.c1 + '"/><stop offset=".6" stop-color="' + c.fr + '"/><stop offset="1" stop-color="' + c.c2 + '"/></linearGradient></defs>' +
      '<path d="M0 12 L20 15 L20 33 L0 33 L8 22 Z" fill="' + c.c2 + '" stroke="#fff3bf" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M140 12 L120 15 L120 33 L140 33 L132 22 Z" fill="' + c.c2 + '" stroke="#fff3bf" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M10 7 Q70 -3 130 7 L130 27 Q70 17 10 27 Z" fill="url(#' + g + ')" stroke="#fff6c9" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M14 9 Q70 0 126 9" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6" stroke-linecap="round"/></svg>';
  }
  function cardHtml(id, up, cls, delay, ml, mt) {
    var r = id % 13, su = Math.floor(id / 13), red = su === 1 || su === 2, sy = SUITS[su], st = [];
    if (delay) st.push("animation-delay:" + delay + "ms");
    if (ml) st.push("margin-left:" + ml + "px");
    if (mt) st.push("margin-top:" + mt + "px");
    return '<div class="tpc ' + (cls || "") + (up ? " up" : "") + '"' + (st.length ? ' style="' + st.join(";") + '"' : "") + '><div class="in"><div class="f' + (red ? " r" : "") + '"><b>' + RANKS[r] + "</b><i>" + sy + "</i><u>" + sy + '</u></div><div class="k"></div></div></div>';
  }
  /* تراكب الكروت زي الفيديو: كل ما العدد يزيد التراكب يزيد عشان الكل يفضل جوه الخانة */
  function fanMl(host, n) {
    var W = (host && host.clientWidth ? host.clientWidth : 104) - 8, step = n > 1 ? Math.min(23, (W - 38) / (n - 1)) : 0;
    return Math.round(step - 38);
  }
  var COIN_SVG = '<svg viewBox="0 0 24 20"><ellipse cx="12" cy="16" rx="9" ry="3.6" fill="#b87400"/><ellipse cx="12" cy="13" rx="9" ry="3.6" fill="#f2b300" stroke="#fff1a8" stroke-width=".8"/><ellipse cx="12" cy="9.5" rx="9" ry="3.6" fill="#b87400"/><ellipse cx="12" cy="6.5" rx="9" ry="3.6" fill="#ffd54a" stroke="#fff1a8" stroke-width=".8"/></svg>';
  var NEON_CROWN = '<svg class="tp-crown" viewBox="0 0 160 100"><defs><linearGradient id="tpnc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6bd6"/><stop offset="1" stop-color="#9b6bff"/></linearGradient></defs>' +
    '<path d="M22 90 L30 36 L58 60 L80 18 L102 60 L130 36 L138 90 Z" fill="rgba(40,10,90,.35)" stroke="url(#tpnc)" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M22 90 L138 90" stroke="url(#tpnc)" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="30" cy="30" r="5" fill="none" stroke="url(#tpnc)" stroke-width="3"/><circle cx="80" cy="11" r="5" fill="none" stroke="url(#tpnc)" stroke-width="3"/><circle cx="130" cy="30" r="5" fill="none" stroke="url(#tpnc)" stroke-width="3"/>' +
    '<path transform="translate(80 66) scale(.62) translate(-80 -62)" d="M80 40 C70 52 60 58 60 66 C60 72 66 75 71 73 C73 72 75 71 76 70 C75 76 73 80 70 84 L90 84 C87 80 85 76 84 70 C85 71 87 72 89 73 C94 75 100 72 100 66 C100 58 90 52 80 40Z" fill="#12062f" stroke="#ff7be8" stroke-width="2.4"/></svg>';
  var MEGA_SVG = '<svg viewBox="0 0 24 24"><path d="M3 9.5v5h3.2L12 19V5L6.2 9.5H3z"/><path d="M14.5 8.6a4.6 4.6 0 010 6.8M17 6a8.2 8.2 0 010 12" fill="none" stroke="#ffc933" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var CUP_SVG = '<svg viewBox="0 0 24 24"><defs><linearGradient id="tpcup" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a0"/><stop offset="1" stop-color="#e09a1a"/></linearGradient></defs><path d="M7 3h10v6a5 5 0 01-10 0V3z" fill="url(#tpcup)" stroke="#fff6c9" stroke-width=".8"/><path d="M7 5H3.5c0 3 1.5 4.6 3.7 5M17 5h3.5c0 3-1.5 4.6-3.7 5" fill="none" stroke="#f3b32a" stroke-width="1.6"/><path d="M12 14v4M8.5 21h7M9.5 18h5v3h-5z" fill="#e09a1a" stroke="#fff6c9" stroke-width=".8" stroke-linejoin="round"/></svg>';
  var NET_SVG = '<svg viewBox="0 0 44 22"><path d="M0 22h5V16H0zM8 22h5V11H8zM16 22h5V6h-5zM24 22h5V0h-5z"/><path d="M33.5 9.5a11 11 0 0110 0l-1.6 1.9a8.5 8.5 0 00-6.8 0zM35.6 13.4a6.8 6.8 0 015.8 0l-1.5 1.9a4.4 4.4 0 00-2.8 0zM38.5 17.6a2 2 0 112.9 0 2 2 0 01-2.9 0z"/></svg>';
  function decor() {
    var cards = [["20%", "4px", "-14deg", "♠", 0, "K"], ["66%", "0px", "16deg", "♥", 1, "A"], ["80%", "46px", "-9deg", "♣", 0, "Q"]].map(function (d, i) {
      return '<div class="tp-dec tp-dc' + (d[4] ? " r" : "") + '" style="left:' + d[0] + ";top:" + d[1] + ";--rot:" + d[2] + ';animation-delay:-' + i * 1.1 + 's"><b>' + d[5] + "</b><u>" + d[3] + "</u></div>";
    }).join("");
    return cards + '<div class="tp-dec tp-dch" style="left:2%;top:30px;--a:#3a2fa0"></div><div class="tp-dec tp-dch" style="right:3%;top:16px;--a:#e02b3c;animation-delay:-2s"></div>';
  }
  var AC = null, mute = false;
  function snd(f, d, type, vol) {
    if (mute) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
      o.type = type || "triangle"; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(vol || 0.07, n); g.gain.exponentialRampToValueAtTime(0.001, n + d);
      o.connect(g); g.connect(AC.destination); o.start(); o.stop(n + d);
    } catch (e) { /* */ }
  }
  function fanfare() { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { snd(f, 0.28, "square", 0.06); }, i * 120); }); }

  /* ---------- الحالة ---------- */
  var G = { on: false, off: 0, chips: [50, 500, 2000, 10000], sel: 500, mult: 2.85, my: [0, 0, 0], prevMy: [0, 0, 0], pots: [0, 0, 0], pend: 0, rid: 0, dealtId: 0, shownId: 0, hl: -1, res: null, tmr: null, tryRes: 0, tryRev: 0, beat: 0, polling: null, players: 1, hist: [], bettors: [], timers: [], auto: false, autoId: 0, pile: [0, 0, 0], midTxt: "" };
  function clearTimers() { G.timers.forEach(clearTimeout); G.timers = []; }
  function later(fn, ms) { G.timers.push(setTimeout(fn, ms)); }

  function build() {
    injectCss();
    if ($("tp-game")) return;
    var d = document.createElement("div"); d.id = "tp-game"; d.className = "tp-ov";
    d.innerHTML = '<div class="wrap">' +
      '<div class="tp-top"><div class="tp-me"><div class="av" id="tp-me-av">👤</div><i class="crn">👑</i><div class="tx"><span id="tp-me-id">ID: —</span><b id="tp-me-lv">👑 Lv. —</b></div></div>' +
      '<div class="tp-net" aria-hidden="true">' + NET_SVG + '</div>' +
      '<button class="tp-circ" id="tp-gift" type="button" aria-label="هدايا">🎁</button>' +
      '<button class="tp-circ" id="tp-snd" type="button" aria-label="الصوت">' + MEGA_SVG + '</button>' +
      '<button class="tp-circ" id="tp-gear" type="button" aria-label="الإعدادات">⚙️</button>' +
      '<button class="tp-circ" id="tp-menu-btn" type="button" aria-label="شرح اللعبة">?</button>' +
      '<button class="tp-circ" id="tp-close" type="button" aria-label="إغلاق">✕</button></div>' +
      '<div class="tp-hrow"><div class="tp-hist" id="tp-hist"></div><button class="tp-new" id="tp-new" type="button">NEW' + CUP_SVG + '</button></div>' +
      '<div class="tp-banner" id="tp-banner"><span id="tp-bt">—</span><small id="tp-round">الجولة —</small></div>' +
      '<div class="tp-stage" id="tp-stage"><div class="tp-slots" id="tp-slots"></div><div class="tp-people" id="tp-people"></div></div>' +
      '<div class="tp-bar2"><div class="tp-row"><div class="tp-wal"><img src="' + IMG["chip-gold"] + '" alt=""><div class="wt"><small>المحفظة</small><b id="tp-bal">0</b></div><button class="tp-plus" id="tp-plus" type="button" aria-label="شحن">+</button></div>' +
      '<button class="tp-auto" id="tp-auto" type="button"><i>▶</i>Auto Play</button></div><div class="tp-chips" id="tp-chips"></div></div>' +
      "</div>";
    document.body.appendChild(d);
    window.addEventListener("resize", setU);
    $("tp-close").addEventListener("click", closeGame);
    $("tp-menu-btn").addEventListener("click", openMenu);
    $("tp-gear").addEventListener("click", function () { openMenu(); menuTab("hist"); });
    $("tp-gift").addEventListener("click", function () { B.toast("🎁 الهدايا قريباً"); });
    $("tp-plus").addEventListener("click", function () { B.toast("🪙 الشحن من المحفظة"); });
    $("tp-new").addEventListener("click", function () { openMenu(); menuTab("hist"); });
    $("tp-snd").addEventListener("click", function () { mute = !mute; $("tp-snd").classList.toggle("off", mute); });
    $("tp-slots").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) placeBet(Number(b.getAttribute("data-s"))); });
    $("tp-chips").addEventListener("click", function (e) { var c = e.target.closest("[data-chip]"); if (c) { G.sel = Number(c.getAttribute("data-chip")); renderChips(); snd(700, 0.06); } });
    $("tp-auto").addEventListener("click", function () { G.auto = !G.auto; G.autoId = 0; $("tp-auto").classList.toggle("on", G.auto); B.toast(G.auto ? "▶ اللعب التلقائي شغال — هيكرر رهان الجولة السابقة" : "⏹ تم إيقاف اللعب التلقائي"); });
    buildSlots(); renderChips(); renderHist(); renderPeople(); renderMe();
  }
  function renderMe() {
    var m = B.me() || {}, av = $("tp-me-av"), id = $("tp-me-id"), lv = $("tp-me-lv");
    var photo = m.photo || m.avatar || m.img || "", uid = m.id || m.uid || m.userId || m.shortId || m.code || "", lvl = m.level || m.lvl || m.lv || "";
    if (av) { av.style.backgroundImage = photo ? "url('" + String(photo).replace(/['"()\\]/g, "") + "')" : ""; av.textContent = photo ? "" : "👤"; }
    if (id) id.textContent = "ID: " + (uid || "—");
    if (lv) lv.textContent = "👑 Lv. " + (lvl || "—");
  }
  /* إحداثيات الإطارات جوه صورة المسرح (1536×860): [يسار الكارت, يمين الكارت] */
  var STG = { W: 1536, H: 860, X: [[212, 508], [628, 912], [1045, 1330]], BY0: 150, BY1: 750, PAD: 37 };
  function pct(v, t) { return (v / t * 100).toFixed(3) + "%"; }
  function buildSlots() {
    var h = "", s;
    for (s = 0; s < 3; s++) {
      var x0 = STG.X[s][0], x1 = STG.X[s][1], bx = x0 - STG.PAD, bw = x1 - x0 + STG.PAD * 2, bh = STG.BY1 - STG.BY0;
      var box = function (y0, y1) { return "left:" + pct(x0 - bx, bw) + ";width:" + pct(x1 - x0, bw) + ";top:" + pct(y0 - STG.BY0, bh) + ";height:" + pct(y1 - y0, bh); };
      h += '<div class="tq" data-s="' + s + '" id="tps' + s + '" style="left:' + pct(bx, STG.W) + ";width:" + pct(bw, STG.W) + ";top:" + pct(STG.BY0, STG.H) + ";height:" + pct(bh, STG.H) + '">' +
        '<div class="cds" id="tpc' + s + '" style="' + box(326, 600) + '"></div>' +
        '<div class="inf" id="tpi' + s + '" style="' + box(334, 362) + '"></div>' +
        '<div class="pile" id="tpl' + s + '" style="' + box(326, 600) + '"></div>' +
        '<div class="pot" style="' + box(606, 660) + '"><span>Pot</span>' + COIN_SVG + '<b id="tpp' + s + '">0</b></div>' +
        '<div class="mine" id="tpm' + s + '" style="' + box(664, 718) + '">Mine: 0</div></div>';
    }
    $("tp-slots").innerHTML = h + '<div class="tp-mid" id="tp-mid"></div>'; backs(); setU();
  }
  function setU() { var st = $("tp-stage"), g = $("tp-game"); if (st && g && st.clientWidth) g.style.setProperty("--u", (st.clientWidth / 100) + "px"); }
  function backs() {
    G.pile = [0, 0, 0];
    for (var s = 0; s < 3; s++) {
      $("tpc" + s).innerHTML = cardHtml(0, false);
      $("tpi" + s).innerHTML = ""; $("tpl" + s).innerHTML = "";
    }
  }
  /* رقاقة صغيرة بتتحط على الورقة: بصورة قيمتها (لونها حسب الرقاقة) وبتتوزع عشوائي */
  function tossChip(s, amt, mine, animate) {
    var host = $("tpl" + s); if (!host) return null;
    host._sd = (host._sd || 0) ^ 1;
    var side = host._sd ? "sl" : "sr";
    var e = document.createElement("i"); e.className = "tp-sc " + side + (mine ? " me" : "") + (animate ? " toss" : "");
    e.style.backgroundImage = "url(" + chipUrl(Math.max(0, G.chips.indexOf(amt))) + ")";
    e.style.left = (side === "sl" ? 0.4 + Math.random() * 1.4 : 81.2 + Math.random() * 1.4).toFixed(1) + "%";
    e.style.setProperty("--r", Math.round(Math.random() * 40 - 20) + "deg"); e.style.setProperty("--dx", (Math.random() * 6 - 3).toFixed(1));
    host.appendChild(e);
    var arr = Array.prototype.slice.call(host.querySelectorAll(".tp-sc." + side));
    while (arr.length > 10) host.removeChild(arr.shift());
    arr.forEach(function (c, i) { c.style.top = (82 - i * 8) + "%"; });
    return e;
  }
  function syncPile() { /* قديم: الرقاقات بقت فردية (tossChip) */ }
  function renderAmounts() {
    for (var s = 0; s < 3; s++) { var p = $("tpp" + s), m = $("tpm" + s); if (p) p.textContent = short(G.pots[s]); if (m) m.textContent = "Mine: " + (G.my[s] >= 100000 ? short(G.my[s]) : fmt(G.my[s])); syncPile(s); }
  }
  function renderHl() {
    for (var s = 0; s < 3; s++) { var e = $("tps" + s); if (!e) continue; e.classList.toggle("win", G.hl === s); e.classList.toggle("lose", G.hl >= 0 && G.hl !== s); }
  }
  var CHIP_IMG = ["chip-red", "chip-purple", "chip-gold", "chip-black"];
  function chipUrl(i) { return IMG[CHIP_IMG[i % CHIP_IMG.length]]; }
  function renderChips() {
    var host = $("tp-chips"); if (!host) return;
    if (G.chips.indexOf(G.sel) < 0) G.sel = G.chips[Math.min(1, G.chips.length - 1)];
    host.innerHTML = G.chips.map(function (c, i) {
      return '<button type="button" class="tp-chip' + (c === G.sel ? " sel" : "") + (i % 4 === 2 ? " gd" : "") + '" data-chip="' + c + '" style="background-image:url(' + chipUrl(i) + ')"><span>' + short(c) + "</span></button>";
    }).join("");
  }
  function renderHist() {
    var h = $("tp-hist"); if (!h) return;
    if (!G.hist.length) { h.innerHTML = '<span style="color:#cdb6f5;font-size:11.5px;font-weight:700;margin:auto">النتائج السابقة هتظهر هنا</span>'; return; }
    h.innerHTML = G.hist.slice(0, 11).map(function (x, i) { return '<i class="' + (i === 0 ? "nw" : "") + '" style="background:' + SLOT[x.win].c2 + '" title="' + SLOT[x.win].name + '">' + (x.win + 1) + "</i>"; }).join("");
  }
  function renderPeople() {
    var h = $("tp-people"); if (!h) return;
    var out = "";
    for (var i = 0; i < 5; i++) {
      var b = G.bettors[i];
      out += b ? '<div class="tp-pw">' + avatar(b.photo, "tp-av on") + "<span>" + esc(b.name || "لاعب") + "</span></div>"
        : '<div class="tp-pw"><div class="tp-av">👤</div><span></span></div>';
    }
    h.innerHTML = out + '<div class="tp-pbtn"><i>👥</i>players<br>' + G.players + "</div>";
  }
  function flyChip(s, chip) {
    try {
      var btn = document.querySelector("#tp-chips .tp-chip.sel"), tgt = $("tpl" + s), g = $("tp-game"); if (!btn || !tgt || !g) return;
      var a = btn.getBoundingClientRect(), t = tgt.getBoundingClientRect(), ci = Math.max(0, G.chips.indexOf(chip)), col = CHIP_COL[ci % CHIP_COL.length];
      var e = document.createElement("div"); e.className = "tp-fch"; e.style.setProperty("--a", col[0]); e.style.setProperty("--img", "url(" + chipUrl(ci) + ")");
      var x0 = a.left + a.width / 2, y0 = a.top + a.height / 2; e.style.left = x0 + "px"; e.style.top = y0 + "px"; g.appendChild(e);
      requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transform = "translate(" + (t.left + t.width / 2 - x0) + "px," + (t.top + t.height / 2 - y0) + "px) scale(.55)"; e.style.opacity = ".9"; }); });
      setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 480);
    } catch (x) { /* */ }
  }

  /* ---------- الاتصال بالسيرفر ---------- */
  function roundInfo() { var n = Date.now() + G.off, id = Math.floor(n / ROUND); return { id: id, el: n - id * ROUND }; }
  function poll() {
    if (G.polling) return G.polling;
    var t0 = Date.now();
    G.polling = B.api("teenpatti/state", {}).then(function (r) {
      G.polling = null;
      if (!r || !r.ok) { if (r && r.code === "DISABLED") { B.toast("🃏 " + (r.error || "اللعبة متوقفة حالياً")); closeGame(); } return null; }
      G.off = r.now - (t0 + Date.now()) / 2; apply(r); return r;
    }, function () { G.polling = null; return null; });
    return G.polling;
  }
  function apply(r) {
    var ri = roundInfo();
    if (r.cfg) { var ch = (r.cfg.chips || []).slice(); if (ch.length && ch.join() !== G.chips.join()) { G.chips = ch; renderChips(); } G.mult = r.cfg.mult || G.mult; }
    if (r.id === ri.id && G.pend === 0) { G.my = r.my || G.my; G.pots = r.pots || G.pots; }
    G.prevMy = r.prevMy || G.prevMy; G.players = r.players || 1; G.bettors = r.bettors || [];
    var pl = $("tp-players"); if (pl) pl.textContent = "👥 " + G.players;
    if (r.feed && r.id === ri.id) {
      var init = !G.feedInit; G.feedInit = true; G.seen = G.seen || {};
      r.feed.filter(function (f) { return !G.seen[f.k]; }).forEach(function (f, i) {
        G.seen[f.k] = 1; if (f.mine && !init) return;
        setTimeout(function () { if (G.rid === r.id && f.s >= 0 && f.s <= 2) tossChip(f.s, f.a, f.mine, !init); }, init ? 0 : i * 120);
      });
    }
    G.hist = r.history || []; renderHist(); renderPeople(); renderAmounts();
    if (r.result && r.id === ri.id && G.dealtId !== ri.id) deal(r.result, ri.el);
    if (r.last && r.last.id === ri.id && ri.el >= REVEAL - 200 && G.shownId !== r.last.id) showResult(r.last);
    else if (r.last && r.last.id === ri.id - 1 && ri.el < 5000 && G.shownId < r.last.id && r.last.mine && r.last.mine.bet > 0) showResult(r.last);
    if (r.last && r.last.id < ri.id - 1 && G.shownId < r.last.id) G.shownId = r.last.id;
    maybeAuto(ri);
  }

  function placeBet(s, silent, chipOverride) {
    var ri = roundInfo();
    if (ri.el >= BET - 600) { if (!silent) B.toast("⏳ انتهى وقت الاختيار — استنى الجولة الجاية"); return Promise.resolve(false); }
    var chip = chipOverride || G.sel; if (!chip) return Promise.resolve(false);
    if (spendable() < chip) { if (!silent) B.toast("🪙 رصيدك مش كفاية"); return Promise.resolve(false); }
    G.my[s] += chip; G.pots[s] += chip; G.pend++; flyChip(s, chip); renderAmounts(); snd(520, 0.07);
    var ce = null; setTimeout(function () { ce = tossChip(s, chip, true, false); }, 430);
    return B.api("teenpatti/bet", { slot: s, amount: chip }).then(function (r) {
      G.pend = Math.max(0, G.pend - 1);
      if (r && r.ok) { if (r.id === roundInfo().id) G.my = r.my; if (typeof r.balance === "number") B.setCoins(r.balance); renderAmounts(); return true; }
      G.my[s] = Math.max(0, G.my[s] - chip); G.pots[s] = Math.max(0, G.pots[s] - chip); renderAmounts(); setTimeout(function () { if (ce && ce.parentNode) ce.parentNode.removeChild(ce); }, 500);
      B.toast((r && r.error) || "تعذر تسجيل الرهان"); return false;
    });
  }
  function maybeAuto(ri) {
    if (!G.auto || G.autoId === ri.id || ri.el > BET - 4000) return;
    G.autoId = ri.id;
    var tot = G.prevMy.reduce(function (a, b) { return a + b; }, 0);
    if (!tot) return;
    if (spendable() < tot) { G.auto = false; $("tp-auto").classList.remove("on"); B.toast("🪙 رصيدك مش كفاية للعب التلقائي"); return; }
    var chips = G.chips.slice().sort(function (a, b) { return b - a; }), jobs = [];
    G.prevMy.forEach(function (amt, s) { chips.forEach(function (c) { while (amt >= c && jobs.length < 24) { jobs.push([s, c]); amt -= c; } }); });
    jobs.reduce(function (p, j) { return p.then(function () { return placeBet(j[0], true, j[1]); }); }, Promise.resolve());
  }

  /* ---------- توزيع الأوراق ---------- */
  function cardName(id) { var r = id % 13; return RANKS[r] + SUITS[Math.floor(id / 13)]; }
  function deal(res, el) {
    G.dealtId = G.rid; G.res = res; clearTimers(); G.hl = -1; renderHl();
    var fast = el >= REVEAL - 1200, s, host = [];
    for (s = 0; s < 3; s++) { host.push($("tpc" + s)); host[s].innerHTML = ""; $("tpi" + s).innerHTML = ""; }
    function put(sl) { var t = document.createElement("div"); t.innerHTML = cardHtml(res.cards[sl][0], fast, fast ? "" : "deal", 0, 0, 0); host[sl].appendChild(t.firstChild); }
    function flip(sl) { var c = host[sl].firstChild; if (c) c.classList.add("up"); $("tpi" + sl).textContent = cardName(res.cards[sl][0]); }
    if (fast) { for (s = 0; s < 3; s++) { put(s); $("tpi" + s).textContent = cardName(res.cards[s][0]); } }
    else {
      for (s = 0; s < 3; s++) (function (sl) { later(function () { put(sl); snd(420 + sl * 60, 0.05); }, sl * 220); })(s);
      for (s = 0; s < 3; s++) (function (sl) { later(function () { flip(sl); snd(880, 0.1); }, 900 + sl * 350); })(s);
    }
    later(function () { G.hl = res.win; renderHl(); fanfare(); }, Math.max(250, REVEAL - el));
  }

  /* ---------- النتيجة ---------- */
  function showResult(last) {
    G.shownId = last.id;
    var mine = last.mine && last.mine.bet > 0 ? last.mine : null; if (!mine) return;
    var d = $("tp-res");
    if (!d) { d = document.createElement("div"); d.id = "tp-res"; d.className = "tp-ov"; document.body.appendChild(d); d.addEventListener("click", function () { d.classList.remove("on"); }); }
    var wins = (last.winners || []).map(function (w) { return '<div class="tp-wn">' + avatar(w.photo, "a") + '<div class="c">🪙 ' + fmt(w.win) + '</div><div class="n">' + esc(w.name || "لاعب") + "</div></div>"; }).join("");
    d.innerHTML = '<div class="tp-card"><div class="rays">' + crownSvg(last.win) + '</div><div class="nm">الخانة ' + SLOT[last.win].name + " فازت 🏆</div>" +
      '<div class="sm">' + (last.cards ? last.cards.map(function (c, i) { return SLOT[i].name + ": " + cardName(c[0]); }) : last.sums.map(function (v, i) { return SLOT[i].name + ": " + v; })).join(" · ") + "</div>" +
      '<div class="row"><span>رهانك: ' + fmt(mine.bet) + '</span><span class="w' + (mine.win > 0 ? "" : " l") + '">' + (mine.win > 0 ? "🪙 +" + fmt(mine.win) : "حظ أوفر المرة الجاية 🍀") + "</span></div>" +
      (wins ? '<div class="tp-wins">' + wins + "</div>" : "") + '<div class="rid">الجولة ' + (last.id % 1000000) + " — هيتقفل تلقائياً</div></div>";
    d.classList.add("on");
    if (mine.win > 0) { var b = $("tp-bal"), g = $("tp-game"); if (b && g) { var e = document.createElement("div"); e.className = "tp-fly"; e.textContent = "+" + fmt(mine.win); var r = b.getBoundingClientRect(); e.style.left = r.left + "px"; e.style.top = (r.top - 8) + "px"; g.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1500); } }
    clearTimeout(G.popTmr); G.popTmr = setTimeout(function () { d.classList.remove("on"); }, 4200);
  }

  /* ---------- القائمة ---------- */
  var RULES = "<h4>🎯 فكرة اللعبة</h4><p>3 خانات (الذهبية والفضية والبرونزية). كل خانة بتاخد ورقة كوتشينة واحدة بس، وإنت بتختار الخانة اللي هتطلع فيها أكبر ورقة.</p>" +
    "<h4>🏆 إزاي بنحدد الفايز؟</h4><ol><li>الخانة اللي فيها أكبر ورقة هي الفايزة (A هي الأكبر، بعدها K ثم Q ثم J ثم 10 … لحد 2).</li><li>لو الرقم اتساوى: الشكل الأقوى ♠ ثم ♥ ثم ♦ ثم ♣.</li></ol>" +
    "<h4>💰 المكسب ×3</h4><p>لو الخانة اللي راهنت عليها فازت بتاخد رهانك × 3 — مثلاً رهان 10K بيكسب 30K وبيدخل على طول في محفظتك.</p>" +
    "<h4>🕹️ طريقة اللعب</h4><ul><li>اختار قيمة الرقاقة، وبعدين اضغط على الخانة (ينفع تراهن على أكتر من خانة).</li><li>الرهان بيتقفل بعد 20 ثانية، وبعدها الأوراق بتتكشف.</li></ul>" +
    "<h4>⚖️ النزاهة</h4><p>الأوراق عشوائية من كوتشينة كاملة 52 ورقة، والسيرفر هو اللي بيحسب النتيجة ومحدش يقدر يغيّرها. فرصة كل خانة متساوية.</p>";
  function openMenu() {
    var d = $("tp-menu");
    if (!d) { d = document.createElement("div"); d.id = "tp-menu"; d.className = "tp-ov"; document.body.appendChild(d);
      d.addEventListener("click", function (e) { if (e.target === d || e.target.id === "tp-menu-x") { d.classList.remove("on"); return; } var t = e.target.closest("[data-t]"); if (t) menuTab(t.getAttribute("data-t")); }); }
    d.innerHTML = '<div class="sh"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#ffd978;font-size:18px;font-weight:900">TEEN PATTI 🃏</h3><button class="tp-circ" id="tp-menu-x" type="button" style="width:34px;height:34px;font-size:15px">✕</button></div>' +
      '<div class="tp-tabs"><button type="button" data-t="rules" class="on">📖 شرح اللعبة</button><button type="button" data-t="hist">🧾 سجل نتائجي</button></div><div class="tp-sc" id="tp-sc"></div></div>';
    d.classList.add("on"); menuTab("rules");
  }
  function menuTab(t) {
    var d = $("tp-menu"); if (!d) return;
    Array.prototype.forEach.call(d.querySelectorAll("[data-t]"), function (b) { b.classList.toggle("on", b.getAttribute("data-t") === t); });
    var sc = $("tp-sc"); if (t === "rules") { sc.innerHTML = RULES; return; }
    sc.innerHTML = '<p style="text-align:center">جاري التحميل…</p>';
    B.api("teenpatti/myHistory", {}).then(function (r) {
      if (!r || !r.ok) { sc.innerHTML = '<p style="text-align:center">' + esc((r && r.error) || "تعذر تحميل السجل") + "</p>"; return; }
      if (!r.list.length) { sc.innerHTML = '<p style="text-align:center">لسه ماراهنتش في أي جولة 🎲</p>'; return; }
      sc.innerHTML = r.list.map(function (x) {
        var dt = x.t ? new Date(x.t) : null, tm = dt ? dt.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) : "";
        return '<div class="tp-hl"><div class="tp-hist hm"><i style="background:' + SLOT[x.win].c2 + '">' + (x.win + 1) + "</i></div><div>الجولة " + (x.id % 1000000) + " — فازت " + SLOT[x.win].name + "<small>رهان " + fmt(x.bet) + " · " + tm + "</small></div>" +
          (x.won > 0 ? '<span class="win">+' + fmt(x.won) + "</span>" : '<span class="no">خسارة</span>') + "</div>";
      }).join("");
    });
  }

  /* ---------- الحلقة الرئيسية ---------- */
  function tick() {
    if (!G.on) return;
    setU();
    var ri = roundInfo(), now = Date.now();
    if (ri.id !== G.rid) { G.rid = ri.id; G.seen = {}; G.feedInit = false; G.my = [0, 0, 0]; G.pots = [0, 0, 0]; G.hl = -1; G.res = null; G.tryRes = 0; G.tryRev = 0; clearTimers(); backs(); renderAmounts(); renderHl(); poll(); }
    if (ri.el >= BET + 100 && G.dealtId !== ri.id && now - G.tryRes > 900) { G.tryRes = now; poll(); }
    if (ri.el >= REVEAL + 150 && G.shownId !== ri.id && now - G.tryRev > 1100) { G.tryRev = now; poll(); }
    if (now - G.beat > (ri.el < BET ? 2500 : 9000)) { G.beat = now; poll(); }
    var bal = $("tp-bal"), rd = $("tp-round"), bn = $("tp-banner"), bt = $("tp-bt") || bn;
    if (bal) bal.textContent = fmt((B.me() || {}).coins || 0);
    if (rd) rd.textContent = "الجولة " + (ri.id % 1000000);
    if (bn) {
      if (ri.el < BET) { bn.className = "tp-banner"; bt.textContent = "⏱ اختار خانتك — " + Math.max(0, Math.ceil((BET - ri.el) / 1000)) + " ث"; }
      else if (ri.el < REVEAL) { bn.className = "tp-banner lock"; bt.textContent = "🃏 جاري توزيع الأوراق…"; }
      else { bn.className = "tp-banner lock"; bt.textContent = "الجولة الجاية بعد " + Math.max(0, Math.ceil((ROUND - ri.el) / 1000)) + " ث"; }
    }
    for (var s = 0; s < 3; s++) { var e = $("tps" + s); if (e) e.classList.toggle("shut", ri.el >= BET - 600); }
    var mid = $("tp-mid");
    if (mid) {
      var mt = "", mc = "bar";
      if (ri.el < 4000) mt = "Game Start";
      else if (ROUND - ri.el <= 3400) { mt = "Starting " + Math.max(0, Math.ceil((ROUND - ri.el) / 1000)) + "s"; mc = "bar st"; }
      if (mt !== G.midTxt) { G.midTxt = mt; mid.className = "tp-mid" + (mt ? " on" : ""); mid.innerHTML = mt ? '<div class="' + mc + '">' + mt + "</div>" : ""; }
    }
  }

  function openGame() {
    if (B.isGuest && B.isGuest()) { B.toast("🔒 سجّل دخول بحسابك عشان تلعب"); return; }
    build(); renderMe(); G.midTxt = ""; G.on = true; G.rid = 0; G.seen = {}; G.feedInit = false; G.dealtId = 0; G.beat = 0; G.hl = -1; G.my = [0, 0, 0]; G.pots = [0, 0, 0];
    $("tp-game").classList.add("on"); setU(); renderAmounts(); renderChips(); renderHist(); renderPeople();
    clearInterval(G.tmr); G.tmr = setInterval(tick, 200); tick();
  }
  function closeGame() {
    var g = $("tp-game"), was = !!(g && g.classList.contains("on"));
    G.on = false; G.auto = false; clearInterval(G.tmr); clearTimers();
    if (g) { g.classList.remove("on"); var a = $("tp-auto"); if (a) a.classList.remove("on"); }
    ["tp-res", "tp-menu"].forEach(function (i) { var e = $(i); if (e) e.classList.remove("on"); });
    return was;
  }
  function closeTop() {
    var m = $("tp-menu"); if (m && m.classList.contains("on")) { m.classList.remove("on"); return true; }
    var r = $("tp-res"); if (r && r.classList.contains("on")) { r.classList.remove("on"); return true; }
    return closeGame();
  }
  window.openTeenPatti = openGame;
  window.RVTeen = { open: openGame, close: closeTop };
})();
