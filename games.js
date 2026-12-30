function rvCut(s,n){s=String(s);if(typeof Intl!=="undefined"&&Intl.Segmenter){return Array.from(new Intl.Segmenter().segment(s),function(x){return x.segment}).slice(0,n).join("")}return Array.from(s).slice(0,n).join("")}
/* REAL VOICE — قسم الألعاب + لعبة LUCKY 77 🎰
   - بيتحمّل بعد script.js وبيستخدم RV_BRIDGE (api / toast / me / settings).
   - ترتيب الألعاب وإظهارها/إخفاؤها من لوحة التحكم ← 🎮 الألعاب (app_settings/games).
   - النتيجة والرصيد كلهم من السيرفر (/lucky77/state و /lucky77/bet) — الواجهة بتعرض بس. */
(function () {
  "use strict";
  var B = window.RV_BRIDGE;
  if (!B) { return; }
  var ROUND = 30000, BET = 20000, REVEAL = 27500;
  /* الصور متضمّنة جوه الكود (Base64) — مفيش اعتماد على أي مسار أو ملف خارجي */
  var IMG = {
    cherry: "https://klwdkwd26-bot.github.io/server-server.js/rv-021d4c0b90.webp",
    watermelon: "https://klwdkwd26-bot.github.io/server-server.js/rv-2d613f0195.webp",
    seven: "https://klwdkwd26-bot.github.io/server-server.js/rv-f5c8a2de15.webp",
    icon: "https://klwdkwd26-bot.github.io/server-server.js/rv-70df5a553d.webp"
  };
  var CHIP_IMG = ["https://klwdkwd26-bot.github.io/server-server.js/rv-8ce6b8baa6.webp", "data:image/webp;base64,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", "https://klwdkwd26-bot.github.io/server-server.js/rv-d25d8092e5.webp", "https://klwdkwd26-bot.github.io/server-server.js/rv-3cf70b6cfc.webp"]; /* تصاميم الرقاقات: ذهبي / أسود / أحمر / بنفسجي */
  var SYM = {
    cherry: { img: IMG.cherry, name: "الكرز" },
    watermelon: { img: IMG.watermelon, name: "البطيخ" },
    seven: { img: IMG.seven, name: "السبعة" },
    bell: { emoji: "🔔", name: "الجرس" }, /* قديم — للسجل فقط */
    star: { emoji: "⭐", name: "النجمة" }
  };
  var OUTER = ["cherry", "watermelon", "cherry", "watermelon", "seven", "cherry", "watermelon", "cherry", "watermelon", "cherry", "seven", "watermelon"];
  var INNER = [1, 1.2, 1, 1.5, 1, 2, 1, 1.2];
  var SEG_COL = { cherry: "#13a58c", watermelon: "#c0348f", seven: "#6d28d9" };
  var SEG_GRAD = { cherry: ["#0a6f5e", "#35d6b8"], watermelon: ["#86185f", "#f067c4"], seven: ["#3f148f", "#a479ff"] };
  var IN_COL = { "1": "#4650d4", "1.2": "#9a3ad0", "1.5": "#f59e0b", "2": "#ef4444" };
  var CHIP_COL = [["#2f8f6f", "#bff3dd"], ["#2f6fe0", "#cfe3ff"], ["#8b3ff0", "#e5d3ff"], ["#d9534a", "#ffd9d4"], ["#d99a0b", "#fff0c4"], ["#0e9aa7", "#c9f6fa"]];
  var BOXES = ["cherry", "seven", "watermelon"];

  function $(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }
  function short(n) { n = Number(n || 0); return n >= 1000 ? (n % 1000 === 0 ? n / 1000 : (n / 1000).toFixed(1)) + "k" : String(n); }
  function symHtml(s, cls) { var d = SYM[s] || {}; return d.img ? '<img class="' + (cls || "") + '" src="' + d.img + '" alt="" draggable="false">' : '<span class="' + (cls || "") + ' em">' + (d.emoji || "?") + "</span>"; }
  function spendable() { var m = B.me() || {}; return (Number(m.coins) || 0) + (Number(m.senderBonusBalance) || 0); }

  /* ================= CSS ================= */
  var CSS = [
    ".rvg-ov{position:fixed;inset:0;z-index:360;display:none;font-family:inherit;direction:rtl;-webkit-tap-highlight-color:transparent;user-select:none}",
    ".rvg-ov.on{display:block}",
    /* قائمة الألعاب */
    "#rvg-list{background:rgba(8,3,20,.62);backdrop-filter:blur(3px)}",
    "#rvg-list .sh{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;background:linear-gradient(180deg,#2a0e4d,#14072b);border-radius:24px 24px 0 0;border:1px solid rgba(255,215,120,.28);border-bottom:0;padding:14px 16px calc(18px + env(safe-area-inset-bottom));color:#fff;animation:rvgUp .25s ease-out}",
    "@keyframes rvgUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}",
    "#rvg-list .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}",
    "#rvg-list h3{margin:0;font-size:19px;font-weight:900;color:#ffd978}",
    ".rvg-x{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:16px;font-weight:900;cursor:pointer}",
    ".rvg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}",
    ".rvg-tile{position:relative;border:1px solid rgba(255,215,120,.38);background:linear-gradient(155deg,rgba(104,42,177,.92),rgba(20,8,55,.98));border-radius:20px;padding:10px 7px 11px;color:#fff;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:0 8px 20px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.14);overflow:hidden}",
    ".rvg-tile:active{transform:scale(.96)}",
    ".rvg-tile img.ic{width:88px;height:88px;border-radius:20px;object-fit:cover;box-shadow:0 5px 18px rgba(0,0,0,.48),0 0 0 1px rgba(255,218,112,.55);border:1px solid rgba(255,228,150,.7)}",
    ".rvg-tile[data-g=greedylion]{background:radial-gradient(circle at 50% 0%,#5421a1,#170b3c 76%);border-color:#ffd76a;box-shadow:0 0 18px rgba(174,91,255,.24),inset 0 1px 0 rgba(255,255,255,.18)}",
    ".rvg-tile[data-g=greedylion] b{color:#ffe18a;font-size:13px;letter-spacing:.6px;text-shadow:0 2px 8px #4b1a8e}",
    ".rvg-tile[data-g=greedylion]:after{content:'🐾';position:absolute;top:7px;right:9px;font-size:15px;filter:drop-shadow(0 2px 3px #000)}",
    ".rvg-tile .ph{width:74px;height:74px;border-radius:18px;display:grid;place-items:center;font-size:34px;background:linear-gradient(135deg,#4b2a86,#2a1458)}",
    ".rvg-tile b{font-size:12.5px;font-weight:800;text-align:center;line-height:1.2}",
    ".rvg-tile .soon{position:absolute;top:6px;left:6px;background:#ffb02e;color:#2b1a00;font-size:10px;font-weight:900;padding:2px 7px;border-radius:99px}",
    ".rvg-tile.dim{opacity:.6}",
    ".rvg-empty{grid-column:1/-1;text-align:center;color:#c9b6ee;padding:24px 0;font-size:14px}",
    /* اللعبة */
    "#rvg-game{top:auto;height:58vh;height:58dvh;border-radius:22px 22px 0 0;border-top:2px solid rgba(255,215,120,.6);box-shadow:0 -8px 28px rgba(0,0,0,.55);background:radial-gradient(120% 70% at 50% 0%,#5a1b92 0%,#2c0d57 45%,#150531 100%);overflow:hidden;animation:rvgUp .25s ease-out}",
    "#rvg-game .wrap{position:absolute;inset:0;max-width:520px;margin:0 auto;display:flex;flex-direction:column;padding:6px 10px calc(6px + env(safe-area-inset-bottom));color:#fff}",
    ".rvg-top{position:absolute;left:10px;right:10px;top:8px;z-index:4;display:flex;align-items:flex-start;justify-content:space-between;pointer-events:none}",
    ".rvg-top>*{pointer-events:auto}",
    ".rvg-col{display:flex;flex-direction:column;gap:6px}",
    ".rvg-col.l{width:70px;align-items:center;text-align:center}",
    ".rvg-col.r{align-items:center}",
    ".rvg-auto{width:100%;border:1.5px solid rgba(255,215,120,.55);background:rgba(0,0,0,.38);color:#ffe9a8;border-radius:99px;padding:4px 0;font:900 11px/1.2 inherit;cursor:pointer;transition:all .15s}",
    ".rvg-auto.on{background:linear-gradient(180deg,#ffe27a,#f5b400);color:#4a2a00;border-color:#fff2b5;box-shadow:0 0 12px rgba(255,214,90,.8)}",
    ".rvg-pill{display:flex;align-items:center;gap:5px;background:rgba(0,0,0,.35);border:1px solid rgba(255,215,120,.35);border-radius:99px;padding:3px 10px;font-weight:900;font-size:12px}",
    ".rvg-circ{width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,215,120,.6);background:linear-gradient(135deg,#8b3ff0,#5b21b6);color:#fff;font-size:15px;font-weight:900;display:grid;place-items:center;cursor:pointer;flex:none}",
    ".rvg-title{text-align:center;font-weight:900;font-size:13px;color:#ffd978;text-shadow:0 2px 8px rgba(0,0,0,.6);display:flex;flex-direction:column;line-height:1.1}",
    ".rvg-title small{font-size:10.5px;color:#d9c6ff;font-weight:700}",
    ".rvg-banner{display:none;margin:8px 0 2px;border-radius:99px;padding:7px 14px;text-align:center;font-weight:900;font-size:13px;color:#3a2200;background:linear-gradient(180deg,#fff2b8,#ffd25a);border:2px solid #3b82f6;box-shadow:0 3px 12px rgba(0,0,0,.4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".rvg-wheelbox{position:relative;flex:1 1 auto;min-height:0;display:grid;place-items:center;margin:0;container-type:size}",
    ".rvg-wheel{position:relative;width:min(100cqw,100cqh);height:min(100cqw,100cqh);aspect-ratio:1;}",
    ".rvg-wheel svg{width:100%;height:100%;overflow:visible;display:block}",
    ".rvg-wheel::before{content:\"\";position:absolute;inset:3%;border-radius:50%;box-shadow:0 10px 22px rgba(0,0,0,.55);pointer-events:none}",
    ".rvg-wheel svg{position:relative}",
    ".rvg-spin{transform-origin:200px 200px;will-change:transform}",
    ".rvg-center{position:absolute;left:50%;top:50%;width:25%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;display:grid;place-items:center;font-weight:900;color:#fff;font-size:calc(min(100cqw,100cqh)*.115);text-shadow:0 2px 4px rgba(0,0,0,.6);pointer-events:none}",
    ".rvg-center small{display:block;font-size:.34em;line-height:1;margin-top:-.15em}",
    ".rvg-center.lock{font-size:calc(min(100cqw,100cqh)*.07)}",
    ".rvg-boxes,.rvg-chips,.rvg-hist{direction:ltr}",
    ".rvg-boxes{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:4px}",
    ".rvg-box{position:relative;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#3d1472,#220a46);border:2.5px solid #f3c34d;cursor:pointer;padding:0;color:#fff;font:inherit;display:flex;flex-direction:column;transition:transform .12s,box-shadow .2s}",
    ".rvg-box:active{transform:scale(.97)}",
    ".rvg-box .fx{position:absolute;top:3px;left:9px;font-weight:900;font-size:16px;color:#ffd978;text-shadow:0 2px 3px rgba(0,0,0,.7);z-index:2}",
    ".rvg-box .mid{position:relative;display:flex;align-items:flex-end;justify-content:space-between;height:68px;padding:0 8px 3px}",
    ".rvg-box .pic{display:grid;place-items:center;width:44%;height:100%;padding-top:18px}",
    ".rvg-box .pic img{height:34px;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}",
    ".rvg-box .pile{position:relative;width:54px;height:64px;flex:none}",
    ".rvg-pc{position:absolute;left:50%;margin-left:-26px;width:52px;height:52px;background:center/contain no-repeat;color:#fff;font-weight:900;font-size:12px;line-height:1;display:grid;place-items:center;text-shadow:0 1px 2px #000,0 0 3px #000,0 0 3px #000;filter:drop-shadow(0 3px 3px rgba(0,0,0,.6));pointer-events:none}",
    ".rvg-pc.ghost{bottom:0;opacity:.3;filter:grayscale(.6)}",
    ".rvg-pc.drop{animation:rvgDrop .32s cubic-bezier(.2,1.3,.4,1)}",
    "@keyframes rvgDrop{from{transform:translateY(-46px) scale(1.6);opacity:0}55%{opacity:1}to{transform:none;opacity:1}}",
    ".rvg-box .cnt{position:absolute;top:-3px;right:-5px;background:#ef4444;color:#fff;font-size:10px;font-weight:900;border-radius:99px;padding:1px 5px;z-index:9;box-shadow:0 1px 3px rgba(0,0,0,.5)}",
    ".rvg-box.on{border-color:#fff2b5;box-shadow:0 0 0 2px rgba(255,226,122,.35)}",
    ".rvg-box.nope{animation:rvgNope .35s}",
    "@keyframes rvgNope{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}",
    ".rvg-box .amt{background:linear-gradient(180deg,#ef4444,#b91c1c);text-align:center;font-weight:900;font-size:14px;padding:2px 0 3px}",
    ".rvg-box.win{box-shadow:0 0 0 3px #fff6c9,0 0 26px 6px #ffd24a;animation:rvgPulse .7s ease-in-out infinite alternate;background:linear-gradient(180deg,#7a3bd0,#4a1a8c)}",
    ".rvg-box.lose{opacity:.55}",
    "@keyframes rvgPulse{to{transform:scale(1.03)}}",
    ".rvg-box.shut{filter:saturate(.7)}",
    ".rvg-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}",
    ".rvg-bal{display:flex;align-items:center;gap:7px;background:linear-gradient(180deg,#4a1f86,#2a0f55);border:2px solid #f3c34d;border-radius:99px;padding:2px 12px 2px 4px;font-weight:900;font-size:16px;min-width:0}",
    ".rvg-coin{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff4b0,#f5b400 60%,#b97800);display:grid;place-items:center;font-size:15px;color:#a15d00;flex:none;box-shadow:0 2px 5px rgba(0,0,0,.5)}",
    ".rvg-chips{display:flex;gap:3px;align-items:center}",
    ".rvg-chip{width:44px;height:44px;border:0;padding:0;background:center/contain no-repeat;color:#fff;font:900 11px/1 inherit;display:grid;place-items:center;text-shadow:0 1px 2px #000,0 0 3px #000,0 0 3px #000;cursor:pointer;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55));transition:transform .15s,filter .15s;flex:none}",
    ".rvg-chip.sel{transform:translateY(-5px) scale(1.14);filter:drop-shadow(0 0 7px #ffe58a) drop-shadow(0 0 14px rgba(255,214,90,.9))}",
    ".rvg-pc.k0,.rvg-chip.k0{background-image:url(" + CHIP_IMG[0] + ")}.rvg-pc.k1,.rvg-chip.k1{background-image:url(" + CHIP_IMG[1] + ")}.rvg-pc.k2,.rvg-chip.k2{background-image:url(" + CHIP_IMG[2] + ")}.rvg-pc.k3,.rvg-chip.k3{background-image:url(" + CHIP_IMG[3] + ")}",
    ".rvg-hist{margin-top:4px;display:flex;gap:6px;align-items:center;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:2px 9px;overflow:hidden;min-height:30px}",
    ".rvg-h{position:relative;width:24px;height:24px;flex:none;display:grid;place-items:center}",
    ".rvg-h img{max-width:100%;max-height:100%;object-fit:contain}",
    ".rvg-h .em{font-size:22px}",
    ".rvg-h u{position:absolute;bottom:-3px;right:-4px;text-decoration:none;font-size:10px;font-weight:900;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}",
    ".rvg-h .nw{position:absolute;top:-8px;left:-4px;background:#22c55e;color:#fff;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:99px}",
    ".rvg-fly{position:absolute;pointer-events:none;font-weight:900;font-size:22px;color:#ffe58a;text-shadow:0 2px 6px #000;animation:rvgFly 1.4s ease-out forwards;z-index:5}",
    "@keyframes rvgFly{from{transform:translateY(0);opacity:1}to{transform:translateY(-70px);opacity:0}}",
    /* نافذة النتيجة */
    "#rvg-res{z-index:372;background:rgba(5,0,15,.55)}",
    ".rvg-card{position:absolute;left:50%;top:50%;width:min(88vw,380px);transform:translate(-50%,-50%);background:linear-gradient(180deg,#7b2cbf,#4a1a8c);border:4px solid #f3c34d;border-radius:22px;padding:0 0 14px;color:#fff;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.6);overflow:hidden;animation:rvgPop .35s cubic-bezier(.2,1.4,.4,1)}",
    "@keyframes rvgPop{from{transform:translate(-50%,-50%) scale(.6);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}",
    ".rvg-card .rays{height:150px;display:grid;place-items:center;background:radial-gradient(circle,rgba(255,236,150,.95) 0,rgba(255,170,40,.45) 38%,transparent 70%),repeating-conic-gradient(rgba(255,214,90,.35) 0 10deg,transparent 10deg 20deg)}",
    ".rvg-card .rays img{height:104px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}",
    ".rvg-card .rays .em{font-size:78px}",
    ".rvg-card .rays small{position:absolute;margin-top:112px;font-weight:900;color:#fff;text-shadow:0 2px 4px #000;font-size:15px}",
    ".rvg-card .row{display:flex;justify-content:space-between;align-items:center;padding:9px 18px;font-weight:900;font-size:17px;background:rgba(0,0,0,.22)}",
    ".rvg-card .row .w{color:#ffe58a;display:flex;align-items:center;gap:6px;font-size:20px}",
    ".rvg-card .row .w.lose{color:#d6c4f5;font-size:15px}",
    ".rvg-wins{display:flex;justify-content:center;gap:14px;margin:14px 8px 4px;flex-wrap:wrap}",
    ".rvg-wn{width:84px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;font-weight:800}",
    ".rvg-wn .av{width:60px;height:60px;border-radius:10px;border:3px solid #f3c34d;background:#2a1458 center/cover;display:grid;place-items:center;font-size:26px;position:relative}",
    ".rvg-wn .md{position:absolute;bottom:-10px;font-size:18px}",
    ".rvg-wn .cn{background:rgba(0,0,0,.35);border-radius:99px;padding:2px 8px;display:flex;align-items:center;gap:3px;margin-top:6px;font-size:12.5px}",
    ".rvg-wn .nm{max-width:84px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e6d8ff}",
    ".rvg-card .rid{margin-top:10px;font-size:11.5px;color:#cdb6f5;font-weight:700}",
    /* القائمة (شرح / سجل) */
    "#rvg-menu{z-index:371;background:rgba(5,0,15,.6)}",
    "#rvg-menu .sh{position:absolute;left:0;right:0;bottom:0;max-width:560px;margin:0 auto;max-height:82vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#2a0e4d,#14072b);border-radius:24px 24px 0 0;border:1px solid rgba(255,215,120,.28);border-bottom:0;padding:14px 16px calc(16px + env(safe-area-inset-bottom));color:#fff;animation:rvgUp .25s ease-out}",
    ".rvg-tabs{display:flex;gap:8px;margin:2px 0 10px}",
    ".rvg-tabs button{flex:1;border:0;border-radius:12px;padding:9px;font:inherit;font-weight:900;color:#fff;background:rgba(255,255,255,.1);cursor:pointer}",
    ".rvg-tabs button.on{background:linear-gradient(135deg,#f59e0b,#ef4444)}",
    ".rvg-sc{overflow:auto;font-size:13.5px;line-height:1.75;color:#ece2ff}",
    ".rvg-sc h4{margin:12px 0 4px;color:#ffd978;font-size:14.5px}",
    ".rvg-sc ul{margin:0;padding:0 18px 0 0}",
    ".rvg-hl{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.08)}",
    ".rvg-hl .win{color:#ffe58a;font-weight:900}.rvg-hl .no{color:#b9a3e0}",
    ".rvg-hl small{display:block;color:#b9a3e0;font-size:11px}"
  ].join("\n");
  function injectCss() { if ($("rvg-css")) return; var s = document.createElement("style"); s.id = "rvg-css"; s.textContent = CSS; document.head.appendChild(s); }

  var GD_IMG = {
    salad: "https://klwdkwd26-bot.github.io/server-server.js/rv-b709581003.webp",
    strawberry: "https://klwdkwd26-bot.github.io/server-server.js/rv-edd5152062.webp",
    corn: "https://klwdkwd26-bot.github.io/server-server.js/rv-5e5099965a.webp",
    octopus: "https://klwdkwd26-bot.github.io/server-server.js/rv-1291d6469d.webp",
    chicken: "https://klwdkwd26-bot.github.io/server-server.js/rv-3e3eba5bf6.webp",
    meat: "https://klwdkwd26-bot.github.io/server-server.js/rv-b21114214d.webp",
    grapes: "https://klwdkwd26-bot.github.io/server-server.js/rv-2a3e41fd5a.webp",
    fish: "https://klwdkwd26-bot.github.io/server-server.js/rv-9ff98d4584.webp",
    cat: "https://klwdkwd26-bot.github.io/server-server.js/rv-f3b07f156c.webp",
    icon: "https://klwdkwd26-bot.github.io/server-server.js/rv-44c2923858.webp"
  };

  /* ================= قائمة الألعاب ================= */
  var BUILTIN = { domino: { name: "دومنة", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20rx%3D%2222%22%20fill%3D%22%235b2fa8%22/%3E%3Cg%20transform%3D%22rotate%2814%2050%2050%29%22%3E%3Crect%20x%3D%2229%22%20y%3D%2211%22%20width%3D%2242%22%20height%3D%2278%22%20rx%3D%228%22%20fill%3D%22%23fffaf0%22/%3E%3Cpath%20d%3D%22M34%2050h32%22%20stroke%3D%22%238a7f6a%22%20stroke-width%3D%223%22/%3E%3Cg%20fill%3D%22%231b1430%22%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2222%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2240%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2231%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2260%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2278%22%20r%3D%225%22/%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2278%22%20r%3D%225%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E", open: function () { if (window.RVDomino) window.RVDomino.open(); } }, lucky77: { name: "LUCKY 77", icon: IMG.icon, open: openLucky }, greedylion: { name: "GREEDYLION", icon: GD_IMG.icon, open: openGreedyLion }, teenpatti: { name: "TEEN PATTI", get icon() { return window.RV_TEEN_ICON || ""; }, open: function () { if (window.openTeenPatti) window.openTeenPatti(); } }, crash: { name: "ROCKET CRASH", icon: "https://klwdkwd26-bot.github.io/server-server.js/rv-f129761efb.webp", open: function () { window.openRocketCrash(); } }, olympus: { name: "GATES OF OLYMPUS", icon: "./assets/olympus/logo.png", open: function () { if (window.RVOlympus) window.RVOlympus.open(); } }, roulette: { name: "ROULETTE", icon: "./assets/roulette-icon.png", open: function () { if (window.RVRoulette) window.RVRoulette.open(); } } };
  function gamesCfg() {
    var s = B.settings() || {}, g = s.games, out = [];
    if (g && typeof g === "object") {
      Object.keys(g).forEach(function (k) {
        var v = g[k]; if (!v || typeof v !== "object") return;
        if (v.enabled === false) return;
        var b = BUILTIN[k];
        out.push({ id: k, name: String(v.name || (b && b.name) || k), icon: v.icon || (b && b.icon) || "", order: Number(v.order) || 99, soon: !!v.soon || (!b), b: b });
      });
    }
    if (!g || typeof g !== "object" || (!g.lucky77 && !Object.keys(g).length)) out.push({ id: "lucky77", name: BUILTIN.lucky77.name, icon: BUILTIN.lucky77.icon, order: 1, soon: false, b: BUILTIN.lucky77 });
    if (!g || typeof g !== "object" || !g.crash) out.push({ id: "crash", name: BUILTIN.crash.name, icon: BUILTIN.crash.icon, order: 3, soon: false, b: BUILTIN.crash });
    if (!g || typeof g !== "object" || !g.teenpatti) out.push({ id: "teenpatti", name: BUILTIN.teenpatti.name, icon: BUILTIN.teenpatti.icon, order: 4, soon: false, b: BUILTIN.teenpatti });
    if (!g || typeof g !== "object" || !g.greedylion) out.push({ id: "greedylion", name: BUILTIN.greedylion.name, icon: BUILTIN.greedylion.icon, order: 2, soon: false, b: BUILTIN.greedylion });
    if (!g || typeof g !== "object" || !g.domino) out.push({ id: "domino", name: BUILTIN.domino.name, icon: BUILTIN.domino.icon, order: 5, soon: false, b: BUILTIN.domino });
    if (!g || typeof g !== "object" || !g.olympus) out.push({ id: "olympus", name: BUILTIN.olympus.name, icon: BUILTIN.olympus.icon, order: 6, soon: false, b: BUILTIN.olympus });
    if (!g || typeof g !== "object" || !g.roulette) out.push({ id: "roulette", name: BUILTIN.roulette.name, icon: BUILTIN.roulette.icon, order: 7, soon: false, b: BUILTIN.roulette });
    out.sort(function (a, b) { return a.order - b.order; });
    return out;
  }
  function ensureList() {
    if ($("rvg-list")) return;
    var d = document.createElement("div"); d.id = "rvg-list"; d.className = "rvg-ov";
    d.innerHTML = '<div class="sh"><div class="hd"><h3>🎮 الألعاب</h3><button class="rvg-x" id="rvg-list-x" type="button">✕</button></div><div class="rvg-grid" id="rvg-grid"></div></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.id === "rvg-list-x") closeList(); });
    $("rvg-grid").addEventListener("click", function (e) {
      var t = e.target.closest("[data-g]"); if (!t) return;
      var id = t.getAttribute("data-g"), g = gamesCfg().filter(function (x) { return x.id === id; })[0];
      if (!g) return;
      if (g.soon || !g.b) { B.toast("🎮 " + g.name + " — قريباً"); return; }
      closeList(); g.b.open();
    });
  }
  function openList() {
    injectCss(); ensureList();
    var list = gamesCfg();
    $("rvg-grid").innerHTML = list.length ? list.map(function (g) {
      var ic = g.icon ? '<img class="ic" src="' + esc(g.icon) + '" alt="" draggable="false">' : '<div class="ph">🎮</div>';
      return '<button class="rvg-tile' + (g.soon ? " dim" : "") + '" type="button" data-g="' + esc(g.id) + '">' + (g.soon ? '<span class="soon">قريباً</span>' : "") + ic + "<b>" + esc(g.name) + "</b></button>";
    }).join("") : '<div class="rvg-empty">مفيش ألعاب متاحة دلوقتي — قريباً 🎮</div>';
    $("rvg-list").classList.add("on");
  }
  function closeList() { var l = $("rvg-list"); if (l && l.classList.contains("on")) { l.classList.remove("on"); return true; } return false; }

  /* ================= GREEDYLION ================= */
  var GD = { on:false, timer:null, tk:null, chip:0, chips:[10000,50000,100000,1000000], state:null, off:0, busy:false, lastRound:0, limits:{min:1,max:1000000}, result:null, popT:null };
  var GD_FOODS = [
    {id:"strawberry",name:"الفراولة",emoji:"🍓",img:GD_IMG.strawberry,mult:5}, {id:"chicken",name:"الدجاج",emoji:"🍗",img:GD_IMG.chicken,mult:45},
    {id:"octopus",name:"الأخطبوط",emoji:"🐙",img:GD_IMG.octopus,mult:25}, {id:"fish",name:"السمك",emoji:"🐟",img:GD_IMG.fish,mult:15},
    {id:"meat",name:"اللحم",emoji:"🥩",img:GD_IMG.meat,mult:10}, {id:"grapes",name:"العنب",emoji:"🍇",img:GD_IMG.grapes,mult:5},
    {id:"salad",name:"السلطة",emoji:"🥗",img:GD_IMG.salad,mult:5}, {id:"corn",name:"الذرة",emoji:"🌽",img:GD_IMG.corn,mult:5}
  ];
  /* ترتيب الدوران حوالين العجلة + مكان كل طعام (% من المسرح) */
  var GD_RING = ["chicken","octopus","fish","meat","grapes","salad","corn","strawberry"];
  var GD_POS = { chicken:[50,13], octopus:[77,25], fish:[89,51], meat:[77,77], grapes:[50,87], salad:[23,77], corn:[11,51], strawberry:[23,25] };
  function gdFood(id){return GD_FOODS.find(function(f){return f.id===id;});}
  function gdFmt(n){return Number(n||0).toLocaleString("en-US");}
  function gdK(n){n=Number(n)||0;if(n>=1e6)return (n/1e6).toFixed(n%1e6?1:0).replace(/\.0$/,"")+"M";if(n>=1e3)return (n/1e3).toFixed(n%1e3?1:0).replace(/\.0$/,"")+"K";return String(n);}
  /* ===== صوت اللعبة: WebAudio (مفيش ملفات تتحمّل) — موسيقى + مؤثرات ربح / خسارة / رهان، والتحكم من زر 🎵 ===== */
  var GA={ctx:null,mus:null,sfx:null,tm:null,step:0,next:0,noise:null,m:.5,s:.8,mm:false,sm:false,loaded:false,vis:false};
  function gaC(v,d){v=Number(v);return isFinite(v)?Math.max(0,Math.min(1,v)):d;}
  function gaLoad(){if(GA.loaded)return;GA.loaded=true;try{var o=JSON.parse(localStorage.getItem("gdlAudio")||"null");if(o){GA.m=gaC(o.m,.5);GA.s=gaC(o.s,.8);GA.mm=!!o.mm;GA.sm=!!o.sm;}}catch(e){}}
  function gaSave(){try{localStorage.setItem("gdlAudio",JSON.stringify({m:GA.m,s:GA.s,mm:GA.mm,sm:GA.sm}));}catch(e){}}
  function gaApply(){if(!GA.ctx)return;GA.mus.gain.value=GA.mm?0:GA.m*.55;GA.sfx.gain.value=GA.sm?0:GA.s;}
  function gaInit(){
    gaLoad();
    if(!GA.ctx){
      var C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
      try{GA.ctx=new C();}catch(e){return false;}
      GA.mus=GA.ctx.createGain();GA.sfx=GA.ctx.createGain();GA.mus.connect(GA.ctx.destination);GA.sfx.connect(GA.ctx.destination);
      var n=GA.ctx.createBuffer(1,2205,GA.ctx.sampleRate),d=n.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;GA.noise=n;
      gaApply();
      if(!GA.vis){GA.vis=true;document.addEventListener("visibilitychange",function(){if(!GA.ctx||!GD.on)return;if(document.hidden)GA.ctx.suspend&&GA.ctx.suspend();else GA.ctx.resume&&GA.ctx.resume();});}
    }
    try{if(GA.ctx.state==="suspended")GA.ctx.resume();}catch(e){}
    return true;
  }
  function gaF(m){return 440*Math.pow(2,(m-69)/12);}
  function gaNote(type,f,t,d,v,dest,f2){
    var c=GA.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.03);
  }
  function gaHat(t,v){var c=GA.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=GA.noise;f.type="highpass";f.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(GA.mus);s.start(t);}
  var GA_BASS=[45,41,48,43],GA_ARP=[[69,72,76],[65,69,72],[72,76,79],[67,71,74]];
  function gaStep(t){
    var s=GA.step,bar=Math.floor(s/16)%4,i=s%16,ch=GA_ARP[bar],M=GA.mus;
    if(i%4===0)gaNote("sine",150,t,.16,.8,M,45);
    if(i===0||i===6||i===8||i===14)gaNote("triangle",gaF(GA_BASS[bar]),t,.2,.5,M);
    if(i%2===0){var k=(i/2)%8,n=ch[k%3]+(k%4===3?12:0);gaNote("square",gaF(n),t,.15,.1,M);}
    if(i%4===2)gaHat(t,.12);
    if(i===0)ch.forEach(function(n){gaNote("sine",gaF(n-12),t,1.9,.07,M);});
    GA.step++;
  }
  function gaSched(){if(!GA.ctx||GA.ctx.state!=="running")return;var lim=GA.ctx.currentTime+.3,sd=60/118/4;if(GA.next<GA.ctx.currentTime-.2)GA.next=GA.ctx.currentTime+.05;while(GA.next<lim){gaStep(GA.next);GA.next+=sd;}}
  function gaStart(){if(!gaInit())return;gaApply();clearInterval(GA.tm);GA.next=GA.ctx.currentTime+.1;GA.tm=setInterval(gaSched,60);}
  function gaStop(){clearInterval(GA.tm);GA.tm=null;try{if(GA.ctx&&GA.ctx.suspend)GA.ctx.suspend();}catch(e){}}
  function gaOk(){return GA.ctx&&GA.ctx.state==="running"&&!GA.sm&&GA.s>0;}
  function gaWin(){if(!gaOk())return;var t=GA.ctx.currentTime+.02,S=GA.sfx;[523,659,784,1047,1319,1568].forEach(function(f,i){gaNote("triangle",f,t+i*.085,.35,.34,S);gaNote("sine",f*2,t+i*.085,.25,.1,S);});[523,659,784,1047].forEach(function(f){gaNote("square",f,t+.55,.7,.07,S);});}
  function gaLose(){if(!gaOk())return;var t=GA.ctx.currentTime+.02,S=GA.sfx;[392,349,311,262].forEach(function(f,i){gaNote("sawtooth",f,t+i*.17,.3,.12,S,f*.97);});gaNote("sawtooth",196,t+.7,.6,.12,S,130);}
  function gaBet(){if(!gaOk())return;var t=GA.ctx.currentTime+.01;gaNote("sine",1250,t,.07,.28,GA.sfx);gaNote("sine",1900,t+.06,.1,.28,GA.sfx);}
  function gaBeep(){if(!gaOk())return;gaNote("sine",880,GA.ctx.currentTime+.01,.09,.22,GA.sfx);}
  function gaTick(){if(!gaOk())return;gaNote("triangle",1000,GA.ctx.currentTime+.005,.03,.07,GA.sfx);}
  function gdInject(){
    if($("gdl-css"))return;
    var st=document.createElement("style");st.id="gdl-css";st.textContent=`
    #gdl-game{--w:min(100vw,440px);position:fixed;inset:0;z-index:370;display:none;pointer-events:none;color:#fff;font-family:inherit;direction:rtl;-webkit-tap-highlight-color:transparent;user-select:none}
    #gdl-game.on{display:block}
    #gdl-game button{font-family:inherit;cursor:pointer;border:0;color:inherit;padding:0;background:none}
    #gdl-game .gdl-sheet{pointer-events:auto;position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:var(--w);max-height:88vh;overflow-x:hidden;overflow-y:auto;border-radius:22px 22px 0 0;background:#5b0c1a;box-shadow:0 -8px 32px rgba(0,0,0,.6);animation:gdlUp .28s ease-out}
    @keyframes gdlUp{from{transform:translate(-50%,40px);opacity:0}to{transform:translate(-50%,0);opacity:1}}
    #gdl-game .gdl-top{direction:ltr;display:flex;align-items:center;justify-content:space-between;padding:calc(var(--w)*.015) calc(var(--w)*.03);background:linear-gradient(180deg,#0f7fb5,#17a2d4)}
    #gdl-game .gdl-rb{width:calc(var(--w)*.085);height:calc(var(--w)*.085);border-radius:50%;background:rgba(0,40,80,.45);border:1px solid rgba(255,255,255,.35)!important;color:#fff;font-size:calc(var(--w)*.05);font-weight:900;display:grid;place-items:center}
    #gdl-game .gdl-tc{display:flex;flex-direction:column;align-items:center;line-height:1.35;direction:rtl;text-shadow:0 2px 3px rgba(0,0,0,.4)}
    #gdl-game .gdl-round{font-weight:900;font-size:calc(var(--w)*.04)}
    #gdl-game .gdl-ph{font-weight:800;font-size:calc(var(--w)*.03);color:#fff3b0}
    #gdl-game .gdl-stage{position:relative;width:100%;aspect-ratio:1/.8;overflow:hidden;background:radial-gradient(ellipse at 88% 8%,rgba(255,255,255,.42),transparent 38%),radial-gradient(ellipse at 6% 30%,rgba(255,255,255,.26),transparent 34%),radial-gradient(ellipse at 94% 62%,rgba(255,255,255,.18),transparent 30%),linear-gradient(180deg,#17a2d4,#0a6aa6 70%,#0b4f86)}
    #gdl-game .gdl-ring{position:absolute;left:50%;top:51%;width:50%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:calc(var(--w)*.02) solid rgba(255,214,120,.5);background:repeating-conic-gradient(from 22.5deg,rgba(255,220,130,.32) 0 1.6deg,transparent 1.6deg 45deg);box-shadow:inset 0 0 30px rgba(255,255,255,.22)}
    #gdl-game .gdl-hub{position:absolute;left:50%;top:51%;width:28%;aspect-ratio:1;transform:translate(-50%,-50%)}
    #gdl-game .gdl-hubimg{position:absolute;inset:0;border-radius:50%;overflow:hidden;border:calc(var(--w)*.012) solid #ffd76a;background:radial-gradient(circle,#fff,#b6a0ff 55%,#4013a0);box-shadow:0 0 0 calc(var(--w)*.01) #7a3bd0,0 6px 16px rgba(0,0,0,.45)}
    #gdl-game .gdl-hubimg img{width:100%;height:100%;object-fit:cover;display:block}
    #gdl-game .gdl-clock{position:absolute;left:50%;bottom:-8%;transform:translateX(-50%);width:36%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#ffe9a0,#f0a824);border:3px solid #fff3c4;color:#7a3a00;font-weight:1000;font-size:calc(var(--w)*.058);display:grid;place-items:center;box-shadow:0 3px 8px rgba(0,0,0,.45)}
    #gdl-game .gdl-clock.lock{background:radial-gradient(#ffb0a8,#d83a2c);color:#fff;border-color:#ffd0c8}
    #gdl-game .gdl-food{position:absolute;width:19%;aspect-ratio:1/1.02;transform:translate(-50%,-50%);border-radius:20px;background:linear-gradient(165deg,#fff7dc,#f6c75c 58%,#c9801f);border:2px solid #ffe59a!important;box-shadow:0 4px 0 #8c4d10,0 8px 14px rgba(0,0,0,.32);transition:transform .12s,box-shadow .12s,filter .2s;touch-action:manipulation}
    #gdl-game .gdl-food:active{transform:translate(-50%,-50%) scale(.95)}
    #gdl-game .gdl-food .fi{position:absolute;left:50%;top:6%;width:72%;aspect-ratio:1;transform:translateX(-50%);object-fit:cover;border-radius:16px;pointer-events:none}
    #gdl-game .gdl-food .mu{position:absolute;right:-7%;top:-8%;background:linear-gradient(#ff5a4a,#c01a1a);border:2px solid #ffd9a0;border-radius:10px;padding:0 calc(var(--w)*.014);font-weight:1000;font-size:calc(var(--w)*.04);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.5);transform:rotate(6deg);line-height:1.35;direction:ltr;unicode-bidi:isolate}
    #gdl-game .gdl-food .nm{position:absolute;left:0;right:0;bottom:3%;font-weight:900;font-size:calc(var(--w)*.03);color:#5a2a05}
    #gdl-game .gdl-food .bt{position:absolute;left:-6%;top:-9%;transform:rotate(-5deg);z-index:2;display:none;white-space:nowrap;background:rgba(40,8,30,.88);border:1px solid #ffd76a;border-radius:20px;padding:0 calc(var(--w)*.014);font-weight:900;font-size:calc(var(--w)*.03);line-height:1.5;color:#ffe9a0}
    #gdl-game .gdl-food .bt.on{display:block}
    #gdl-game .gdl-food.act{transform:translate(-50%,-50%) scale(1.1);box-shadow:0 0 0 3px #38f2ff,0 0 22px #38f2ff;z-index:3}
    #gdl-game .gdl-food.win{transform:translate(-50%,-50%) scale(1.14);box-shadow:0 0 0 4px #ffe14a,0 0 30px #ffd23a;z-index:4;animation:gdlPulse .7s ease-in-out infinite alternate}
    @keyframes gdlPulse{from{filter:brightness(1)}to{filter:brightness(1.25)}}
    #gdl-game .gdl-stage.closed .gdl-food:not(.win):not(.act){filter:saturate(.7) brightness(.9)}
    #gdl-game .gdl-fly{position:absolute;left:50%;top:30%;transform:translateX(-50%);font-weight:1000;font-size:calc(var(--w)*.045);color:#fff;text-shadow:0 2px 4px #000,0 0 8px #ff3a3a;pointer-events:none;animation:gdlFly .9s ease-out forwards;z-index:6}
    @keyframes gdlFly{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-46px)}}
    #gdl-game .gdl-bottom{background:linear-gradient(180deg,#d8453b,#8a1424 40%,#5b0c1a);padding:calc(var(--w)*.025) calc(var(--w)*.03);padding-bottom:max(calc(var(--w)*.03),env(safe-area-inset-bottom))}
    #gdl-game .gdl-cards{display:flex;gap:8px}
    #gdl-game .gdl-card{flex:1;display:flex;align-items:center;justify-content:space-between;gap:8px;background:linear-gradient(#fff6e2,#efd39a);color:#5a2a05;border-radius:14px;padding:calc(var(--w)*.018) calc(var(--w)*.03);font-weight:900;font-size:calc(var(--w)*.032);box-shadow:0 3px 0 #a8742a;min-height:calc(var(--w)*.11);text-align:right}
    #gdl-game .gdl-card small{display:block;font-size:calc(var(--w)*.027);color:#8a5a2a;font-weight:800}
    #gdl-game .gdl-card b{font-size:calc(var(--w)*.04);color:#b3201a}
    #gdl-game .gdl-res{margin-top:0;display:flex;align-items:center;gap:7px;background:rgba(60,5,15,.55);border:1px solid rgba(255,214,140,.35);border-radius:16px;padding:calc(var(--w)*.016) calc(var(--w)*.025);overflow-x:auto}
    #gdl-game .gdl-hb{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;background:linear-gradient(#fff6e2,#efd39a);color:#5a2a05;border-radius:12px;padding:2px 9px;font-size:calc(var(--w)*.05);line-height:1.15;box-shadow:0 2px 0 #a8742a}
    #gdl-game .gdl-hb small{font-size:calc(var(--w)*.026);font-weight:900}
    #gdl-game .gdl-hist{display:flex;gap:7px;padding-top:7px}
    #gdl-game .gdl-ri{position:relative;flex:0 0 auto;width:calc(var(--w)*.085);aspect-ratio:1}
    #gdl-game .gdl-ri img{width:100%;height:100%;border-radius:50%;object-fit:cover;border:2px solid #ffe9b0;background:#fff7dc;display:block}
    #gdl-game .gdl-ri em{position:absolute;left:50%;top:-9px;transform:translateX(-50%);background:#ffd23a;color:#6a2a00;font-style:normal;font-weight:1000;font-size:calc(var(--w)*.022);padding:0 5px;border-radius:6px;line-height:1.35}
    #gdl-game .gdl-chips{direction:ltr;display:flex;gap:calc(var(--w)*.02);margin-top:12px;justify-content:center}
    #gdl-game .gdl-chip{flex:1;max-width:calc(var(--w)*.2);aspect-ratio:1/.78;border-radius:50% 50% 14px 14px/62% 62% 14px 14px;background:linear-gradient(#ffc2cf,#d8496b);border:2px solid #ffd7e0!important;box-shadow:0 4px 0 #8a1f3a;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:1000;font-size:calc(var(--w)*.036);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45);transition:transform .12s}
    #gdl-game .gdl-chip span{font-size:calc(var(--w)*.05);line-height:1}
    #gdl-game .gdl-chip.sel{background:linear-gradient(#ffe9a0,#e9a82a);border-color:#fff3c4!important;box-shadow:0 4px 0 #8c5a10,0 0 16px #ffd23a;transform:translateY(-5px);color:#5a2a00;text-shadow:none}
    #gdl-game .gdl-chip.off{opacity:.38}
    #gdl-game .gdl-foot{margin-top:8px;display:flex;align-items:center;gap:8px}
    #gdl-game .gdl-av{width:calc(var(--w)*.095);aspect-ratio:1;border-radius:12px;border:2px solid #ffd76a;object-fit:cover;background:#3b0f2a;display:grid;place-items:center;font-weight:900;flex:0 0 auto;overflow:hidden}
    #gdl-game .gdl-bal{flex:1;background:linear-gradient(#fff6e2,#efd39a);color:#5a2a05;border-radius:20px;padding:calc(var(--w)*.012) calc(var(--w)*.03);font-weight:900;font-size:calc(var(--w)*.036);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #gdl-game .gdl-tot{background:rgba(60,5,15,.55);border:1px solid rgba(255,214,140,.35);border-radius:20px;padding:calc(var(--w)*.012) calc(var(--w)*.03);font-weight:800;font-size:calc(var(--w)*.03);color:#ffe9b0;white-space:nowrap}
    #gdl-game .gdl-status{min-height:calc(var(--w)*.045);text-align:center;margin-top:5px;color:#ffe9b0;font-weight:800;font-size:calc(var(--w)*.03)}
    #gdl-game .gdl-pop{pointer-events:auto;position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}
    #gdl-game .gdl-pop.on{display:flex}
    #gdl-game .gdl-rc{position:relative;width:min(92vw,400px);border-radius:24px;overflow:hidden;background:linear-gradient(180deg,#b3202c,#5e0c1f);border:3px solid #ffd76a;text-align:center;padding:16px 14px 18px;box-shadow:0 10px 40px rgba(0,0,0,.65);animation:gdlPop .3s ease-out}
    @keyframes gdlPop{from{transform:scale(.8);opacity:0}to{transform:scale(1);opacity:1}}
    #gdl-game .gdl-burst{position:absolute;left:50%;top:6%;width:140%;aspect-ratio:1;margin-left:-70%;background:repeating-conic-gradient(rgba(255,226,120,.55) 0 7deg,rgba(255,150,30,0) 7deg 15deg);border-radius:50%;animation:gdlSpin 14s linear infinite;pointer-events:none}
    @keyframes gdlSpin{to{transform:rotate(360deg)}}
    #gdl-game .gdl-rc>*:not(.gdl-burst){position:relative}
    #gdl-game .gdl-wimg{width:34%;aspect-ratio:1;object-fit:cover;border-radius:24px;border:3px solid #ffe59a;background:#fff7dc;box-shadow:0 0 30px #ffd23a;display:block;margin:6px auto 4px}
    #gdl-game .gdl-rc h4{margin:6px 0 10px;font-size:calc(var(--w)*.044);color:#ffe9a0}
    #gdl-game .gdl-rl{display:flex;align-items:center;justify-content:space-between;background:rgba(40,5,20,.6);border-radius:12px;padding:7px 12px;margin:6px 4px;font-weight:900;font-size:calc(var(--w)*.037)}
    #gdl-game .gdl-rl b{color:#ffe14a}
    #gdl-game .gdl-top3{display:flex;justify-content:center;gap:14px;margin-top:10px}
    #gdl-game .gdl-w{width:calc(var(--w)*.2);font-size:calc(var(--w)*.028);font-weight:900}
    #gdl-game .gdl-w .pic{width:calc(var(--w)*.15);aspect-ratio:1;border-radius:50%;border:3px solid #ffd76a;margin:0 auto 3px;overflow:hidden;background:#3b0f2a;display:grid;place-items:center;font-size:calc(var(--w)*.06)}
    #gdl-game .gdl-w .pic img{width:100%;height:100%;object-fit:cover}
    #gdl-game .gdl-w .nm2{background:#ffd23a;color:#5a2a00;border-radius:6px;padding:0 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #gdl-game .gdl-cd{position:absolute!important;left:12px;top:8px;font-weight:900;font-size:calc(var(--w)*.034);color:#ffe9b0;z-index:2}
    #gdl-game .gdl-info{width:min(92vw,400px);max-height:76vh;overflow:auto;border-radius:22px;background:#fff3d6;color:#4a2308;border:4px solid #e23a3a;padding:34px 16px 16px;position:relative;animation:gdlPop .25s ease-out}
    #gdl-game .gdl-rib{position:absolute;left:50%;top:-4px;transform:translateX(-50%);background:linear-gradient(#f05a4a,#c0261e);color:#fff;font-weight:1000;padding:4px 30px;border-radius:0 0 16px 16px;font-size:calc(var(--w)*.042);box-shadow:0 3px 6px rgba(0,0,0,.35);white-space:nowrap}
    #gdl-game .gdl-info p{margin:0 0 9px;font-size:calc(var(--w)*.036);line-height:1.9;font-weight:700}
    #gdl-game .gdl-x{position:absolute;left:8px;top:8px;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.15)!important;color:#4a2308;font-weight:900}
    #gdl-game .gdl-hl{display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:center;padding:7px 2px;border-bottom:1px solid rgba(74,35,8,.18);font-weight:800;font-size:calc(var(--w)*.034)}
    #gdl-game .gdl-hl img{width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #e2a83a}
    #gdl-game .gdl-hl small{display:block;color:#8a5a2a;font-weight:700}
    #gdl-game .gdl-hl .w{color:#c0261e;font-weight:1000}#gdl-game .gdl-hl .n{color:#7a6a5a}

    /* ===== شكل + أداء (خفيف: transform/opacity بس) ===== */
    #gdl-game .gdl-sheet{background:linear-gradient(180deg,#0b3f73 0,#6a0f22 38%,#4a0a16 100%);border:1px solid rgba(255,214,120,.35);border-bottom:0;box-shadow:0 -10px 40px rgba(0,0,0,.65)}
    #gdl-game .gdl-top{background:linear-gradient(180deg,#1596d0,#0d78b4);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 10px rgba(0,30,70,.35);position:relative;z-index:4}
    #gdl-game .gdl-tg{display:flex;gap:calc(var(--w)*.018);align-items:center}
    #gdl-game .gdl-rb{background:linear-gradient(180deg,rgba(255,255,255,.25),rgba(0,40,90,.55));box-shadow:0 2px 6px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.4);font-size:calc(var(--w)*.042)}
    #gdl-game .gdl-stage{background:radial-gradient(ellipse at 85% 4%,rgba(255,255,255,.5),transparent 36%),radial-gradient(ellipse at 10% 22%,rgba(255,255,255,.22),transparent 34%),linear-gradient(180deg,#25b6e6 0,#118cc6 38%,#0a67a5 72%,#073f78 100%);contain:layout paint}
    #gdl-game .gdl-sea{position:absolute;inset:0;overflow:hidden;pointer-events:none!important;z-index:0}
    #gdl-game .gdl-sea.front{z-index:2}
    #gdl-game .gdl-sea *{pointer-events:none!important}
    #gdl-game .gdl-rays{position:absolute;inset:-10% -20% 30%;background:repeating-linear-gradient(105deg,rgba(255,255,255,0) 0 26px,rgba(255,255,255,.09) 26px 44px,rgba(255,255,255,0) 44px 80px);opacity:.8}
    #gdl-game .gdl-sand{position:absolute;left:0;right:0;bottom:0;height:9%;background:linear-gradient(180deg,rgba(255,214,140,0),rgba(255,214,140,.22))}
    #gdl-game .gdl-fish{position:absolute;left:0;will-change:transform;transform:translate3d(-40vw,0,0)}
    #gdl-game .gdl-fish.r{animation:gdlSwimR var(--t,16s) linear var(--d,0s) infinite}
    #gdl-game .gdl-fish.l{animation:gdlSwimL var(--t,16s) linear var(--d,0s) infinite}
    @keyframes gdlSwimR{from{transform:translate3d(calc(var(--w)*-.3),0,0)}to{transform:translate3d(calc(var(--w)*1.12),0,0)}}
    @keyframes gdlSwimL{from{transform:translate3d(calc(var(--w)*1.12),0,0)}to{transform:translate3d(calc(var(--w)*-.3),0,0)}}
    #gdl-game .gdl-fish .bob{animation:gdlBob 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}
    @keyframes gdlBob{0%,100%{transform:translate3d(0,-4px,0)}50%{transform:translate3d(0,4px,0)}}
    #gdl-game .gdl-fish.l svg{transform:scaleX(-1)}
    #gdl-game .gdl-fish svg{display:block;width:100%;height:auto;overflow:visible}
    #gdl-game .gdl-fish .tl{transform-box:fill-box;transform-origin:100% 50%;animation:gdlTail .5s ease-in-out infinite alternate}
    @keyframes gdlTail{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
    #gdl-game .gdl-bub{position:absolute;bottom:-6%;border-radius:50%;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.9),rgba(255,255,255,.15) 60%);border:1px solid rgba(255,255,255,.45);animation:gdlBub var(--t,7s) ease-in infinite;animation-delay:var(--d,0s);opacity:0;will-change:transform,opacity}
    @keyframes gdlBub{0%{transform:translate3d(0,0,0);opacity:0}15%{opacity:.85}100%{transform:translate3d(-6px,-330px,0);opacity:0}}
    #gdl-game .gdl-ring{z-index:1;border-color:rgba(255,222,130,.7);box-shadow:inset 0 0 34px rgba(255,255,255,.28),0 0 22px rgba(255,214,120,.35)}
    #gdl-game .gdl-hub{z-index:1}
    #gdl-game .gdl-hubimg{box-shadow:0 0 0 calc(var(--w)*.01) #7a3bd0,0 0 22px rgba(255,215,106,.55),0 8px 18px rgba(0,0,0,.5)}
    #gdl-game .gdl-food{z-index:1;background:linear-gradient(165deg,#fffbe8,#f8cf68 55%,#c9801f);box-shadow:0 4px 0 #8c4d10,0 8px 14px rgba(0,25,60,.38),inset 0 2px 0 rgba(255,255,255,.7);transition:transform .1s}
    #gdl-game .gdl-stage.closed .gdl-food:not(.win):not(.act){filter:none;opacity:.9}
    #gdl-game .gdl-food.act,#gdl-game .gdl-food.win{z-index:4}
    #gdl-game .gdl-food .tt{position:absolute;left:50%;bottom:-8%;transform:translateX(-50%);z-index:2;display:none;white-space:nowrap;background:rgba(10,30,70,.88);border:1px solid rgba(255,255,255,.55);border-radius:20px;padding:0 calc(var(--w)*.014);font-weight:900;font-size:calc(var(--w)*.026);line-height:1.5;color:#bfe8ff}
    #gdl-game .gdl-food .tt.on{display:block}
    #gdl-game .gdl-ob{position:absolute;left:50%;top:-6%;z-index:6;display:flex;align-items:center;gap:3px;padding:1px calc(var(--w)*.012) 1px 1px;border-radius:20px;background:rgba(40,8,30,.92);border:1px solid #ffd76a;white-space:nowrap;font-weight:900;font-size:calc(var(--w)*.027);color:#ffe9a0;pointer-events:none;animation:gdlOb 1.5s ease-out forwards;will-change:transform,opacity}
    #gdl-game .gdl-ob img,#gdl-game .gdl-ob i{width:calc(var(--w)*.05);height:calc(var(--w)*.05);border-radius:50%;object-fit:cover;font-style:normal;display:grid;place-items:center;background:#3b0f2a;flex:none}
    @keyframes gdlOb{0%{transform:translate3d(-50%,10px,0) scale(.6);opacity:0}15%{transform:translate3d(-50%,0,0) scale(1);opacity:1}100%{transform:translate3d(-50%,-38px,0) scale(1);opacity:0}}
    #gdl-game .gdl-bottom{background:linear-gradient(180deg,#d8453b,#8a1424 38%,#4d0a17);box-shadow:inset 0 2px 0 rgba(255,255,255,.2)}
    #gdl-game .gdl-chip{box-shadow:0 4px 0 #8a1f3a,0 6px 10px rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55)}
    #gdl-game .gdl-chip.sel{box-shadow:0 4px 0 #8c5a10,0 0 16px #ffd23a}
    #gdl-game .gdl-bal,#gdl-game .gdl-card,#gdl-game .gdl-hb{box-shadow:0 3px 0 #a8742a,inset 0 1px 0 rgba(255,255,255,.7)}
    #gdl-game #gdl-pop{z-index:7}
    /* الكاس */
    #gdl-game .gdl-tabs{display:flex;gap:8px;justify-content:center;margin:0 0 10px}
    #gdl-game .gdl-tabs button{padding:5px 20px;border-radius:20px;background:#f3dcae;color:#7a4a12;font-weight:900;font-size:calc(var(--w)*.034)}
    #gdl-game .gdl-tabs button.on{background:linear-gradient(#f05a4a,#c0261e);color:#fff}
    #gdl-game .gdl-pd{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin:4px 0 12px}
    #gdl-game .gdl-pd .pdi{flex:1;text-align:center;min-width:0;position:relative}
    #gdl-game .gdl-pd .crown{font-size:calc(var(--w)*.07);line-height:1;margin-bottom:-4px}
    #gdl-game .gdl-pd .pic{width:calc(var(--w)*.15);aspect-ratio:1;border-radius:50%;margin:0 auto;overflow:hidden;background:#3b0f2a;border:3px solid #c0c7d0;display:grid;place-items:center;color:#fff}
    #gdl-game .gdl-pd .p1 .pic{width:calc(var(--w)*.19);border-color:#ffc928;box-shadow:0 0 14px rgba(255,200,40,.8)}
    #gdl-game .gdl-pd .p3 .pic{border-color:#cd7f32}
    #gdl-game .gdl-pd .pic img{width:100%;height:100%;object-fit:cover}
    #gdl-game .gdl-pd .pn{font-weight:900;font-size:calc(var(--w)*.03);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #gdl-game .gdl-pd .pw{font-weight:900;font-size:calc(var(--w)*.028);color:#c0261e}
    #gdl-game .gdl-pd .pb{margin-top:4px;border-radius:10px 10px 0 0;color:#fff;font-weight:1000;font-size:calc(var(--w)*.06);padding:4px 0 2px}
    #gdl-game .gdl-pd .p1 .pb{background:linear-gradient(#ffd34d,#d99a06);height:calc(var(--w)*.17)}
    #gdl-game .gdl-pd .p2 .pb{background:linear-gradient(#d9dee6,#8f99a8);height:calc(var(--w)*.12)}
    #gdl-game .gdl-pd .p3 .pb{background:linear-gradient(#e9a468,#a8622a);height:calc(var(--w)*.09)}
    #gdl-game .gdl-lr{display:grid;grid-template-columns:calc(var(--w)*.07) calc(var(--w)*.09) 1fr auto;gap:8px;align-items:center;padding:6px 4px;border-bottom:1px solid rgba(74,35,8,.18);font-weight:800;font-size:calc(var(--w)*.033)}
    #gdl-game .gdl-lr .rk{text-align:center;color:#7a4a12;font-weight:1000}
    #gdl-game .gdl-lr .pic{width:calc(var(--w)*.085);aspect-ratio:1;border-radius:50%;overflow:hidden;background:#3b0f2a;display:grid;place-items:center;border:2px solid #e2a83a;color:#fff;font-size:calc(var(--w)*.04)}
    #gdl-game .gdl-lr .pic img{width:100%;height:100%;object-fit:cover}
    #gdl-game .gdl-lr .ln{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #gdl-game .gdl-lr b{color:#c0261e}
    #gdl-game .gdl-lr.me{background:rgba(226,58,58,.12);border-radius:10px}
    /* الصوت */
    #gdl-game .gdl-sr{margin:0 0 14px}
    #gdl-game .gdl-st{display:flex;justify-content:space-between;font-weight:900;font-size:calc(var(--w)*.037);margin-bottom:6px}
    #gdl-game .gdl-sl{display:flex;align-items:center;gap:10px;direction:ltr}
    #gdl-game .gdl-sl input{flex:1;accent-color:#e23a3a;height:26px}
    #gdl-game .gdl-sl button{width:calc(var(--w)*.11);aspect-ratio:1;border-radius:50%;background:#f3dcae;font-size:calc(var(--w)*.05)}
    #gdl-game .gdl-sl button.off{background:#d8c8c0;opacity:.6}
    #gdl-game .gdl-tests{display:flex;gap:8px}
    #gdl-game .gdl-tests button{flex:1;padding:8px 4px;border-radius:12px;background:linear-gradient(#f05a4a,#c0261e);color:#fff;font-weight:900;font-size:calc(var(--w)*.032)}
    /* شاشة Waiting */
    #gdl-wait{position:fixed;inset:0;z-index:380;display:none;align-items:center;justify-content:center;flex-direction:column;gap:18px;pointer-events:auto;direction:rtl;font-family:inherit;color:#fff;background:radial-gradient(ellipse at 50% 35%,rgba(70,30,140,.97),rgba(8,6,30,.99) 70%)}
    #gdl-wait.on{display:flex;animation:gdlWIn .2s ease-out}
    #gdl-wait.out{animation:gdlWOut .3s ease-in forwards}
    @keyframes gdlWIn{from{opacity:0}to{opacity:1}}
    @keyframes gdlWOut{to{opacity:0}}
    #gdl-wait .wl{position:relative;width:min(34vw,150px);aspect-ratio:1;display:grid;place-items:center}
    #gdl-wait .wl i{position:absolute;inset:0;border-radius:50%;border:5px solid rgba(255,255,255,.12);border-top-color:#ffd76a;border-right-color:#b56bff;animation:gdlSpin 1s linear infinite}
    #gdl-wait .wl img{width:78%;height:78%;border-radius:50%;object-fit:cover;border:3px solid #ffd76a;box-shadow:0 0 26px rgba(255,215,106,.55)}
    #gdl-wait .wt{font-weight:1000;font-size:26px;letter-spacing:2px;color:#ffe9a0;text-shadow:0 2px 10px rgba(160,90,255,.8);direction:ltr}
    #gdl-wait .wt span{display:inline-block;animation:gdlDot 1.2s infinite}
    #gdl-wait .wt span:nth-child(2){animation-delay:.2s}#gdl-wait .wt span:nth-child(3){animation-delay:.4s}#gdl-wait .wt span:nth-child(4){animation-delay:.6s}
    @keyframes gdlDot{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-6px)}}
    #gdl-wait .ws{font-weight:800;font-size:14px;color:#cdbfff}
    #gdl-wait .wb{width:min(56vw,220px);height:6px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
    #gdl-wait .wb b{display:block;height:100%;width:100%;border-radius:6px;background:linear-gradient(90deg,#b56bff,#ffd76a);transform-origin:0 50%;animation:gdlBar 2s linear forwards}
    @keyframes gdlBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        /* ===== شاشة الواقفين على الرهان الفايز ===== */
    #gdl-game .gdl-stand{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--w)*.022);background:radial-gradient(circle at 50% 36%,rgba(255,214,90,.25),rgba(3,10,36,.86) 64%);opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s;pointer-events:none;direction:rtl}
    #gdl-game .gdl-stand.on{opacity:1;visibility:visible}
    #gdl-game .gdl-stand .st{font-weight:1000;font-size:calc(var(--w)*.042);color:#ffe9a0;text-shadow:0 2px 6px #000}
    #gdl-game .gdl-stand .sh{display:flex;align-items:center;gap:8px;background:linear-gradient(180deg,#fff3c4,#f0b53a);border:3px solid #fff;border-radius:18px;padding:3px 14px 3px 8px;box-shadow:0 0 26px rgba(255,214,70,.85);color:#5a2a00;font-weight:1000;font-size:calc(var(--w)*.05);transform:scale(.6);transition:transform .5s cubic-bezier(.2,1.5,.4,1)}
    #gdl-game .gdl-stand.on .sh{transform:scale(1)}
    #gdl-game .gdl-stand .sh img{width:calc(var(--w)*.16);height:calc(var(--w)*.16);object-fit:contain}
    #gdl-game .gdl-stand .sh em{font-style:normal;background:#e23a3a;color:#fff;border-radius:10px;padding:0 8px}
    #gdl-game .gdl-stand .sr{display:flex;justify-content:center;gap:calc(var(--w)*.02);flex-wrap:wrap;max-width:96%}
    #gdl-game .gdl-stand .si{width:calc(var(--w)*.15);text-align:center;font-weight:900;font-size:calc(var(--w)*.026);color:#fff;opacity:0;transform:translateY(10px)}
    #gdl-game .gdl-stand.on .si{animation:gdlSi .4s ease-out forwards;animation-delay:calc(var(--i)*90ms + 250ms)}
    @keyframes gdlSi{to{opacity:1;transform:none}}
    #gdl-game .gdl-stand .sp{width:calc(var(--w)*.11);aspect-ratio:1;border-radius:50%;border:2px solid #ffd76a;margin:0 auto 2px;overflow:hidden;background:#3b0f2a;display:grid;place-items:center;font-size:calc(var(--w)*.05);box-shadow:0 0 12px rgba(255,215,106,.6)}
    #gdl-game .gdl-stand .sp img{width:100%;height:100%;object-fit:cover}
    #gdl-game .gdl-stand .si span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #gdl-game .gdl-stand .si b{color:#ffe14a}
    #gdl-game .gdl-stand .sn,#gdl-game .gdl-stand .sm{font-weight:900;color:#cfe8ff;font-size:calc(var(--w)*.03)}
    @media (prefers-reduced-motion:reduce){#gdl-game .gdl-fish,#gdl-game .gdl-bub{animation:none}}
    `;document.head.appendChild(st);
  }

  function gdFishSvg(c1,c2){return '<svg viewBox="0 0 64 32" aria-hidden="true"><g class="tl"><path d="M15 16 L1 3 Q6 16 1 29 Z" fill="'+c2+'"/></g><path d="M25 7 Q34 -3 44 7 Z" fill="'+c2+'"/><ellipse cx="35" cy="16" rx="24" ry="12" fill="'+c1+'"/><path d="M18 17 Q35 28 52 17 Q35 23 18 17Z" fill="#fff" opacity=".28"/><path d="M28 8 Q34 16 28 24" stroke="'+c2+'" stroke-width="1.6" fill="none" opacity=".55"/><path d="M32 19 Q40 27 44 20 Z" fill="'+c2+'" opacity=".85"/><circle cx="51" cy="13" r="3.4" fill="#fff"/><circle cx="52" cy="13" r="1.7" fill="#111"/></svg>';}
  function gdSeaHtml(front){
    var F=[["#ffb23a","#ff6a1a"],["#5de0ff","#1c7fe0"],["#ff7ab8","#c8326e"],["#9cf06a","#2fa84a"],["#ffe14a","#e0901a"],["#b69bff","#6a3bd0"]];
    var cfg=front?[{y:80,w:10,t:21,d:-6,dir:"r",c:3}]:[
      {y:34,w:12,t:16,d:-3,dir:"r",c:0},{y:60,w:9,t:20,d:-9,dir:"l",c:1},{y:47,w:13,t:26,d:-14,dir:"r",c:2},{y:90,w:8,t:18,d:-6,dir:"l",c:4}
    ];
    var h=cfg.map(function(f){var c=F[f.c];return '<div class="gdl-fish '+f.dir+'" style="top:'+f.y+'%;width:'+f.w+'%;--t:'+f.t+'s;--d:'+f.d+'s"><div class="bob">'+gdFishSvg(c[0],c[1])+'</div></div>';}).join("");
    if(!front){
      h='<div class="gdl-rays"></div><div class="gdl-sand"></div>'+h;
      for(var i=0;i<5;i++){var sz=4+((i*7)%8);h+='<span class="gdl-bub" style="left:'+(10+i*19)+'%;width:'+sz+'px;height:'+sz+'px;--t:'+(7+(i%3)*1.8)+'s;--d:'+(-i*1.4)+'s"></span>';}
    }
    return '<div class="gdl-sea'+(front?' front':'')+'">'+h+'</div>';
  }
  function gdWaitShow(){
    var w=$("gdl-wait");
    if(!w){w=document.createElement("div");w.id="gdl-wait";document.body.appendChild(w);}
    w.className="";
    w.innerHTML='<div class="wl"><i></i><img src="'+GD_IMG.cat+'" alt=""></div><div class="wt">Waiting<span>.</span><span>.</span><span>.</span></div><div class="ws">جاري تجهيز اللعبة…</div><div class="wb"><b></b></div>';
    void w.offsetWidth;w.className="on";
  }
  function gdWaitHide(fast){
    var w=$("gdl-wait");if(!w)return;
    if(fast){w.className="";return;}
    w.className="on out";setTimeout(function(){if(w.classList.contains("out"))w.className="";},300);
  }
  function gdClean(m){return String(m==null?"":m).replace(/\s*\[[^\]]*HTTP[^\]]*\]\s*/g," ").replace(/^\s*\[(?:Vercel|Railway)[^\]]*\]\s*/,"").trim();}
  function gdAvBase(){try{if(B.base)return B.base();}catch(e){}return "https://real-voice-vercel-production.up.railway.app";}
  /* صورة اللاعب: رابط قصير لو موجود، وإلا من مسار الصور في السيرفر (بكاش) — ولو فشلت بتظهر 👤 */
  function gdImg(x){var u=x&&x.photo&&/^https?:\/\//i.test(x.photo)?x.photo:(x&&x.uid?gdAvBase()+"/greedylion/avatar/"+encodeURIComponent(x.uid):"");return u?'<img src="'+esc(u)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.outerHTML=\'👤\'">':"👤";}
  function gdStatus(m){var e=$("gdl-status");if(e)e.textContent=gdClean(m);}
  function gdBuild(){
    gdInject();if($("gdl-game"))return;
    var foods=GD_FOODS.map(function(f){var p=GD_POS[f.id];return `<button type="button" class="gdl-food" data-food="${f.id}" style="left:${p[0]}%;top:${p[1]}%"><img class="fi" src="${f.img}" alt="${f.name}" draggable="false"><span class="mu">×${f.mult}</span><span class="nm">${f.name}</span><span class="bt"></span><span class="tt"></span></button>`;}).join("");
    var d=document.createElement("div");d.id="gdl-game";
    d.innerHTML=`<div class="gdl-sheet">
      <div class="gdl-top"><div class="gdl-tg"><button class="gdl-rb" id="gdl-close" type="button">↩</button><button class="gdl-rb" id="gdl-snd" type="button">🎵</button></div><div class="gdl-tc"><span class="gdl-round">الجولة: <span id="gdl-round">—</span></span><span class="gdl-ph" id="gdl-phase">جاري التحميل…</span></div><div class="gdl-tg"><button class="gdl-rb" id="gdl-cupb" type="button">🏆</button><button class="gdl-rb" id="gdl-help" type="button">؟</button></div></div>
      <div class="gdl-stage" id="gdl-stage">${gdSeaHtml(false)}<div class="gdl-ring"></div>${foods}${gdSeaHtml(true)}<div class="gdl-hub"><div class="gdl-hubimg"><img src="${GD_IMG.cat}" alt="GreedyLion"></div><div class="gdl-clock" id="gdl-clock">—</div></div><div class="gdl-stand" id="gdl-stand"></div></div>
      <div class="gdl-bottom">
        <div class="gdl-res"><button class="gdl-hb" id="gdl-hist" type="button">📜<small>سجلّي</small></button><div class="gdl-hist" id="gdl-history"></div></div>
        <div class="gdl-chips" id="gdl-chips"></div>
        <div class="gdl-foot"><div class="gdl-av" id="gdl-av"></div><div class="gdl-bal">🪙 <span id="gdl-balance">0</span></div><div class="gdl-tot">رهانك: <span id="gdl-total">0</span></div></div>
        <div class="gdl-status" id="gdl-status">اختر الرقاقة ثم اضغط على الطعام للمراهنة.</div>
      </div></div>
      <div class="gdl-pop" id="gdl-pop"></div><div class="gdl-pop" id="gdl-rules"></div><div class="gdl-pop" id="gdl-hp"></div><div class="gdl-pop" id="gdl-sp"></div><div class="gdl-pop" id="gdl-cup"></div>`;
    document.body.appendChild(d);
    GD.el={};GD_FOODS.forEach(function(f){var b=d.querySelector('[data-food="'+f.id+'"]');GD.el[f.id]={b:b,mu:b.querySelector(".mu"),bt:b.querySelector(".bt"),tt:b.querySelector(".tt")};});
    GD.ui={clk:$("gdl-clock"),st:$("gdl-stage"),ph:$("gdl-phase"),rd:$("gdl-round"),tot:$("gdl-total"),his:$("gdl-history")};
    $("gdl-close").onclick=closeGreedyLion;
    $("gdl-help").onclick=gdShowRules;
    $("gdl-hist").onclick=function(){gdShowHist();};
    $("gdl-snd").onclick=gdShowSound;
    $("gdl-cupb").onclick=function(){gdShowCup("day");};
    $("gdl-stage").addEventListener("click",function(e){var b=e.target.closest("[data-food]");if(b)gdPlaceBet(b.dataset.food);});
    $("gdl-chips").addEventListener("click",function(e){var b=e.target.closest("[data-chip]");if(!b)return;GD.chip=Number(b.dataset.chip)||0;gdRenderChips();});
    ["gdl-pop","gdl-rules","gdl-hp","gdl-sp","gdl-cup"].forEach(function(id){$(id).addEventListener("click",function(e){if(e.target===$(id)||e.target.closest(".gdl-x"))gdCloseSub();});});
    $("gdl-cup").addEventListener("click",function(e){var t=e.target.closest("[data-cr]");if(t)gdShowCup(t.getAttribute("data-cr"));});
    gdRenderChips();gdAvatar();
  }
  function gdAvatar(){var m=B.me()||{},el=$("gdl-av");if(!el)return;el.innerHTML=m.photo?`<img src="${esc(m.photo)}" alt="" style="width:100%;height:100%;object-fit:cover">`:esc(rvCut(m.name||"👤",1));}
  function gdRenderChips(){
    var host=$("gdl-chips");if(!host)return;
    if(GD.chip>=GD.chips.length)GD.chip=0;
    host.innerHTML=GD.chips.map(function(c,i){var off=c<GD.limits.min;return `<button type="button" class="gdl-chip${i===GD.chip?' sel':''}${off?' off':''}" data-chip="${i}"><span>🪙</span>${gdK(c)}</button>`;}).join("");
  }
  function gdBalance(){var m=B.me()||{},v=(Number(m.coins)||0)+(Number(m.senderBonusBalance)||0);var el=$("gdl-balance");if(el)el.textContent=gdFmt(v);}
  function gdCloseSub(){var any=false;["gdl-pop","gdl-rules","gdl-hp","gdl-sp","gdl-cup"].forEach(function(id){var p=$(id);if(p&&p.classList.contains("on")){p.classList.remove("on");any=true;}});clearInterval(GD.popT);clearInterval(GD.cupT);GD.cupOn=false;return any;}
  function gdInfo(title,body){return `<div class="gdl-info"><div class="gdl-rib">${title}</div><button class="gdl-x" type="button">✕</button>${body}</div>`;}
  function gdShowRules(){
    var r=GD.state||{},bet=Math.round((r.betMs||20000)/1000),round=Math.round((r.roundMs||30000)/1000),lim=GD.limits;
    var ml=GD_FOODS.map(function(f){return f.emoji+" "+f.name+" ×"+f.mult;}).join(" · ");
    var p=$("gdl-rules");p.innerHTML=gdInfo("📖 قاعدة",
      `<p>1. اختر قيمة الرقاقة ثم اضغط على الطعام الذي تريد المراهنة عليه — يُخصم الرهان فوراً من محفظتك.</p>
       <p>2. مدة كل جولة ${round} ثانية، منها ${bet} ثانية لوضع الرهانات، وبعدها تُغلق الرهانات وتُعلن النتيجة مباشرة.</p>
       <p>3. إذا تطابقت النتيجة مع الطعام الذي اخترته تربح (الرهان × المضاعف) وتُضاف إلى محفظتك تلقائياً.</p>
       <p>4. المضاعفات: ${ml}</p>
       <p>5. الرهان بلا حدود — راهن بأي مبلغ طالما رصيدك يكفي، ولو رصيدك خلص مش هتقدر تلعب لحد ما تشحن عملات.</p>`);
    p.classList.add("on");
  }
  function gdHistHtml(r){
    var list=(r&&r.ok&&r.list)||[];
    return list.length?list.map(function(h){var f=gdFood(h.winner);return `<div class="gdl-hl"><img src="${f?f.img:''}" alt=""><div>الجولة ${h.id%1000000}<small>رهانك ${gdFmt(h.bet)}</small></div><div class="${h.win>0?'w':'n'}">${h.win>0?'+'+gdFmt(h.win):'0'}</div></div>`;}).join(""):'<div class="gdl-hl" style="display:block;text-align:center">لا توجد ألعاب سابقة</div>';
  }
  /* سجلّي بيفضل مفتوح لحد ما تقفله بنفسك (✕) وبيتحدّث لوحده مع كل جولة */
  function gdShowHist(silent){
    var p=$("gdl-hp");if(!p)return;
    var open=p.classList.contains("on");
    if(silent&&!open)return;
    if(!open){p.innerHTML=gdInfo("📜 سجلّي",'<div class="gdl-hl" style="display:block;text-align:center">جاري التحميل…</div>');p.classList.add("on");}
    B.api("greedylion/myHistory",{}).then(function(r){
      if(!p.classList.contains("on"))return;
      var box=p.querySelector(".gdl-info"),sc=box?box.scrollTop:0;
      p.innerHTML=gdInfo("📜 سجلّي",gdHistHtml(r));
      var nb=p.querySelector(".gdl-info");if(nb)nb.scrollTop=sc;
    }).catch(function(){if(!silent&&p.classList.contains("on"))p.innerHTML=gdInfo("📜 سجلّي",'<div class="gdl-hl" style="display:block;text-align:center">تعذر التحميل</div>');});
  }
  function gdShowSound(){
    gaInit();
    var p=$("gdl-sp");
    function row(id,ico,title,v,mut){return `<div class="gdl-sr"><div class="gdl-st"><span>${ico} ${title}</span><b id="${id}t">${Math.round(v*100)}%</b></div><div class="gdl-sl"><button type="button" id="${id}m" class="${mut?'off':''}">${mut?'🔇':'🔊'}</button><input type="range" id="${id}" min="0" max="100" step="5" value="${Math.round(v*100)}"></div></div>`;}
    p.innerHTML=gdInfo("🎵 الصوت",row("gdl-mv","🎵","الموسيقى",GA.m,GA.mm)+row("gdl-sv","🔔","المؤثرات (ربح / خسارة / رهان)",GA.s,GA.sm)+'<div class="gdl-tests"><button type="button" id="gdl-twin">▶ صوت الربح</button><button type="button" id="gdl-tlose">▶ صوت الخسارة</button></div>');
    p.classList.add("on");
    function wire(id,key,mkey){
      var r=$(id),m=$(id+"m"),t=$(id+"t");
      r.oninput=function(){GA[key]=gaC(r.value/100,.5);t.textContent=Math.round(GA[key]*100)+"%";if(GA[key]>0&&GA[mkey]){GA[mkey]=false;m.className="";m.textContent="🔊";}gaApply();gaSave();};
      m.onclick=function(){GA[mkey]=!GA[mkey];m.className=GA[mkey]?"off":"";m.textContent=GA[mkey]?"🔇":"🔊";gaApply();gaSave();};
    }
    wire("gdl-mv","m","mm");wire("gdl-sv","s","sm");
    $("gdl-twin").onclick=function(){gaInit();gaWin();};
    $("gdl-tlose").onclick=function(){gaInit();gaLose();};
  }
  function gdCupHtml(r){
    var list=(r&&r.list)||[];
    if(!list.length)return '<div class="gdl-hl" style="display:block;text-align:center">لا يوجد فائزون بعد — كن أول مركز 🥇</div>';
    var pic=function(x){return '<div class="pic">'+gdImg(x)+'</div>';};
    var pod='<div class="gdl-pd">'+[1,0,2].map(function(i){var x=list[i];if(!x)return '<div class="pdi"></div>';return '<div class="pdi p'+(i+1)+'">'+(i===0?'<div class="crown">👑</div>':'')+pic(x)+'<div class="pn">'+esc(rvCut(x.name,10))+'</div><div class="pw">🪙 '+gdK(x.win)+'</div><div class="pb">'+(i+1)+'</div></div>';}).join("")+'</div>';
    var rows=list.slice(3).map(function(x){return '<div class="gdl-lr'+(x.me?' me':'')+'"><span class="rk">'+x.rank+'</span>'+pic(x)+'<span class="ln">'+esc(x.name)+'</span><b>🪙 '+gdFmt(x.win)+'</b></div>';}).join("");
    var me=r.me?'<div class="gdl-lr me" style="margin-top:8px"><span class="rk">'+r.me.rank+'</span><span></span><span class="ln">ترتيبك أنت</span><b>🪙 '+gdFmt(r.me.win)+'</b></div>':'<div class="gdl-lr" style="margin-top:8px;display:block;text-align:center;border:0">لسه ملكش مركز — اكسب جولة وادخل الكاس</div>';
    return pod+rows+me;
  }
  function gdShowCup(range){
    range=range==="week"?"week":"day";GD.cupRange=range;
    var p=$("gdl-cup");if(!p)return;
    var tabs='<div class="gdl-tabs"><button type="button" data-cr="day" class="'+(range==="day"?"on":"")+'">اليوم</button><button type="button" data-cr="week" class="'+(range==="week"?"on":"")+'">الأسبوع</button></div>';
    var keep=GD.cupLast&&GD.cupLast.range===range?gdCupHtml(GD.cupLast.r):'<div class="gdl-hl" style="display:block;text-align:center">جاري التحميل…</div>';
    p.innerHTML=gdInfo("🏆 الكاس",tabs+'<div id="gdl-cupbody">'+keep+'</div>');p.classList.add("on");GD.cupOn=true;
    function load(){
      if(!GD.cupOn||GD.cupRange!==range)return;
      B.api("greedylion/leaderboard",{range:range}).then(function(r){
        if(!GD.cupOn||GD.cupRange!==range)return;
        var b=$("gdl-cupbody");if(!b)return;
        if(r&&r.ok){GD.cupLast={range:range,r:r};b.innerHTML=gdCupHtml(r);}else b.innerHTML='<div class="gdl-hl" style="display:block;text-align:center">'+esc(gdClean(r&&r.error)||"تعذر التحميل")+'</div>';
      }).catch(function(){});
    }
    load();clearInterval(GD.cupT);GD.cupT=setInterval(load,8000);
  }
  function gdShowResult(last){
    var f=gdFood(last.winner),mine=last.mine||{},ws=last.winners||[];
    var top=ws.slice(0,3).map(function(w,i){var nm=esc(rvCut(w.name||"لاعب",10));var pic=gdImg(w);return `<div class="gdl-w"><div class="pic">${pic}</div><div class="nm2">${nm}</div><div style="margin-top:2px;color:#ffe14a">🪙 ${gdK(w.win)}</div></div>`;}).join("")||'<div style="opacity:.8;font-weight:800">لا يوجد فائزون في هذه الجولة</div>';
    var p=$("gdl-pop"),left=4;
    p.innerHTML=`<div class="gdl-rc"><div class="gdl-burst"></div><div class="gdl-cd" id="gdl-cd">(4s)</div>
      <img class="gdl-wimg" src="${f?f.img:''}" alt=""><h4>${f?f.name:''} — نتائج الجولة ${last.id%1000000}</h4>
      <div class="gdl-rl"><span>أرباح هذه الجولة:</span><b>🪙 ${gdFmt(mine.win)}</b></div>
      <div class="gdl-rl"><span>رهان هذه الجولة:</span><b>🪙 ${gdFmt(mine.bet)}</b></div>
      <div style="margin-top:10px;color:#ffe9a0;font-weight:900">تصنيفات هذه الجولة</div><div class="gdl-top3">${top}</div></div>`;
    p.classList.add("on");clearInterval(GD.popT);
    GD.popT=setInterval(function(){left--;var c=$("gdl-cd");if(c)c.textContent="("+left+"s)";if(left<=0){clearInterval(GD.popT);var pp=$("gdl-pop");if(pp)pp.classList.remove("on");}},1000);
  }
  /* النتيجة بتظهر لما العدّاد يوصل 1 */
  var GD_SHOW=29200;
  function gdShown(id){var r=GD.state;return !!r&&Date.now()+GD.off>=id*r.roundMs+GD_SHOW;}
  /* شريط النتائج: بيجمّع كل نتيجة جديدة جنب NEW ويحفظها على الجهاز */
  function gdHistory(){
    var r=GD.state;if(!r||!GD.ui.his)return;
    var map={};
    if(!GD.hist){try{GD.hist=JSON.parse(localStorage.getItem("gdl_hist"))||[];}catch(e){GD.hist=[];}}
    var add=function(h){if(h&&h.winner&&gdShown(h.id))map[h.id]=h.winner;};
    GD.hist.forEach(add);(r.history||[]).forEach(add);add(r.last);
    var list=Object.keys(map).map(Number).sort(function(a,b){return b-a;}).slice(0,8).map(function(id){return {id:id,winner:map[id]};});
    var sig=list.map(function(h){return h.id+h.winner;}).join(",");
    if(sig===GD.histSig)return;
    GD.histSig=sig;GD.hist=list;try{localStorage.setItem("gdl_hist",JSON.stringify(list));}catch(e){}
    GD.ui.his.innerHTML=list.length?list.map(function(h,i){var f=gdFood(h.winner);return '<span class="gdl-ri">'+(i===0?'<em>NEW</em>':'')+'<img src="'+(f?f.img:'')+'" alt=""></span>';}).join(""):'<span style="opacity:.7;font-size:12px">لا توجد نتائج بعد</span>';
  }
  function gdReveal(){
    var r=GD.state;if(!r)return;
    gdHistory();
    if(r.last&&r.last.id!==GD.lastRound&&gdShown(r.last.id)){
      GD.lastRound=r.last.id;var mine=r.last.mine||{};
      if($("gdl-lastwin"))$("gdl-lastwin").textContent=gdFmt(mine.win);
      var age=(Date.now()+GD.off)-(Number(r.last.t)||0),fresh=GD.first?age<6000:age<9000;
      if(fresh){
        var lastR=r.last;
        if(typeof r.balance==="number"){if(B.setWallet)B.setWallet(r.balance,r.senderBonusBalance);else B.setCoins(r.balance);gdBalance();}
        gdShowStand(lastR);
        if(mine.win>0){gaWin();B.toast("🎉 مبروك! تمت إضافة "+gdFmt(mine.win)+" عملة إلى محفظتك");}
        else if(mine.bet>0)gaLose();
        /* النتيجة الكاملة بعد ما العدّاد يخلص (نهاية الجولة) */
        var wait=Math.max(0,(lastR.id+1)*r.roundMs-(Date.now()+GD.off))+250;
        clearTimeout(GD.resT);
        GD.resT=setTimeout(function(){if(!GD.on)return;gdHideStand();gdShowResult(lastR);gdShowHist(true);},wait);
      }
    }
  }
  function gdRender(r){
    if(!GD.state)GD.first=true;
    GD.state=r;GD.off=(Number(r.now)||Date.now())-Date.now();
    var res=r.result||null;if(res!==GD.result){GD.result=res;GD.sp=null;}
    if(Array.isArray(r.foods))r.foods.forEach(function(x){var f=gdFood(x.id);if(f&&Number(x.mult)>0)f.mult=Number(x.mult);});
    if(r.limits&&r.limits.min>0&&r.limits.max>=r.limits.min)GD.limits={min:r.limits.min,max:r.limits.max};
    if(Array.isArray(r.chips)&&r.chips.length)GD.chips=r.chips.slice(0,5);
    var early=r.last&&r.last.id===r.id&&!gdShown(r.id); /* الرصيد مايكشفش النتيجة بدري */
    if(!early&&typeof r.balance==="number"){if(B.setWallet)B.setWallet(r.balance,r.senderBonusBalance);else B.setCoins(r.balance);}
    gdBalance();
    var sig=GD.chips.join(",")+"|"+GD.chip+"|"+GD.limits.min+"|"+GD.limits.max;if(sig!==GD.chipSig){GD.chipSig=sig;gdRenderChips();}
    var rd=String(r.id%1000000);if(GD.ui.rd&&GD.ui.rd.textContent!==rd)GD.ui.rd.textContent=rd;
    var total=0;
    GD_FOODS.forEach(function(f){
      var e=GD.el[f.id];if(!e)return;
      var mt="×"+f.mult;if(e.mu.textContent!==mt)e.mu.textContent=mt;
      var v=Number(r.my&&r.my[f.id])||0;total+=v;
      var bt="🪙 "+gdK(v);if(e.bt.textContent!==bt)e.bt.textContent=bt;e.bt.classList.toggle("on",v>0);
      var tv=Number(r.tot&&r.tot[f.id])||0,tt=tv>0?"👥 "+gdK(tv):"";if(e.tt.textContent!==tt)e.tt.textContent=tt;e.tt.classList.toggle("on",tv>0);
    });
    if(GD.ui.tot)GD.ui.tot.textContent=gdFmt(total);
    GD.players=Number(r.players)||0;
    gdFeed(r);
    gdReveal();GD.first=false;
    gdTick();
  }
  /* الواقفون على الرهان الفايز: شاشة فوق المسرح أول ما العجلة تقف، والنتيجة الكاملة بتظهر بعد ما العدّاد يخلص */
  function gdShowStand(last){
    var el=$("gdl-stand");if(!el)return;
    var f=gdFood(last.winner),ws=(last.winners||[]).slice(0,6),wc=Number(last.wc)||ws.length;
    var body=ws.length?'<div class="sr">'+ws.map(function(w,i){return '<div class="si" style="--i:'+i+'"><div class="sp">'+gdImg(w)+'</div><span>'+esc(rvCut(w.name||"لاعب",8))+'</span><b>+'+gdK(w.win)+'</b></div>';}).join("")+'</div>':'<div class="sn">مفيش حد كان واقف على الرهان ده</div>';
    var more=wc>ws.length?'<div class="sm">+ '+(wc-ws.length)+' لاعب آخرين</div>':'';
    el.innerHTML='<div class="st">🏆 الواقفون على الرهان</div><div class="sh"><img src="'+(f?f.img:'')+'" alt=""><span>'+(f?f.name:'')+'</span><em>×'+(f?f.mult:'')+'</em></div>'+body+more;
    el.classList.add("on");GD.standOn=true;
  }
  function gdHideStand(){var el=$("gdl-stand");if(el)el.classList.remove("on");GD.standOn=false;}
  /* رهانات اللاعبين التانيين: صورة + مبلغ بتظهر على الطعام اللي رهنوا عليه */
  function gdFeed(r){
    var feed=Array.isArray(r.feed)?r.feed:[];
    if(!GD.seen){GD.seen={};feed.forEach(function(x){GD.seen[x.k]=1;});return;}
    var n=0;
    feed.forEach(function(x){
      if(GD.seen[x.k])return;GD.seen[x.k]=1;
      if(x.mine||n>=6)return;n++;
      setTimeout(function(){gdOtherBet(x);},n*160);
    });
  }
  function gdOtherBet(x){
    var e=GD.el&&GD.el[x.food];if(!e||!GD.on)return;
    var s=document.createElement("span");s.className="gdl-ob";
    s.innerHTML=gdImg(x)+'<b>+'+gdK(x.amount)+'</b>';
    e.b.appendChild(s);setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},1550);
  }
  /* العجلة: لفّة سريعة ثابتة على طول، وفرملة قصيرة (0.8ث) وتقف على النتيجة */
  function gdSpinPos(tSec,D){
    var sp=GD.sp;
    if(!sp||sp.res!==GD.result){
      var idx=GD_RING.indexOf(GD.result),T2=.8,T1=Math.max(.5,D-T2),v0=16,N0=v0*(T1+T2/2);
      var N=Math.max(idx,Math.round((N0-idx)/8)*8+idx);
      sp=GD.sp={res:GD.result,T1:T1,T2:T2,N:N,v:N/(T1+T2/2)};
    }
    if(tSec<sp.T1)return sp.v*tSec;
    var u=Math.min(tSec-sp.T1,sp.T2);
    return sp.v*sp.T1+sp.v*(u-u*u/(2*sp.T2));
  }
  function gdTick(){
    var r=GD.state;if(!r||!GD.on)return;
    var U=GD.ui,now=Date.now()+GD.off,el=Math.max(0,Math.min(r.roundMs,now-r.id*r.roundMs));
    var bet=r.betMs,rev=GD_SHOW,open=el<bet;
    gdReveal();
    var secs=String(open?Math.max(0,Math.ceil((bet-el)/1000)):Math.max(0,Math.ceil((r.roundMs-el)/1000)));
    if(GD.lastSec!==secs){GD.lastSec=secs;if(U.clk)U.clk.textContent=secs;if(open&&Number(secs)>0&&Number(secs)<=3)gaBeep();}
    if(GD.lastOpen!==open){GD.lastOpen=open;if(U.clk)U.clk.classList.toggle("lock",!open);if(U.st)U.st.classList.toggle("closed",!open);}
    if(open&&GD.standOn)gdHideStand();
    var ph=open?"🟢 ضع رهانك الآن":(el<rev?"🔒 تم الإغلاق — جاري السحب…":"🏆 النتيجة");
    if(GD.players>0)ph+=" · 👥 "+GD.players;
    if(GD.lastPh!==ph){GD.lastPh=ph;if(U.ph)U.ph.textContent=ph;}
    if(open)GD.pollSoon=false;
    else if(!GD.result&&!GD.pollSoon){GD.pollSoon=true;gdPoll();}
    var act=null,win=null;
    if(!open){
      var t=(el-bet)/1000;
      if(GD.result){var D=Math.max(1,(rev-bet)/1000);if(t>=D)win=GD.result;else act=GD_RING[Math.floor(gdSpinPos(Math.max(0,t),D))%8];}
      else act=GD_RING[Math.floor(t*15)%8];
    }
    if(act!==GD.curAct||win!==GD.curWin){
      var pa=GD.curAct,pw=GD.curWin;GD.curAct=act;GD.curWin=win;
      if(pa&&GD.el[pa])GD.el[pa].b.classList.remove("act");
      if(pw&&GD.el[pw])GD.el[pw].b.classList.remove("win");
      if(act&&GD.el[act]){GD.el[act].b.classList.add("act");gaTick();}
      if(win&&GD.el[win])GD.el[win].b.classList.add("win");
    }
  }
  function gdPoll(){
    if(!GD.on||GD.polling)return;GD.polling=true;
    B.api("greedylion/state",{}).then(function(r){
      GD.polling=false;if(!GD.on)return;
      if(r&&r.ok)gdRender(r);
      else if(r&&r.error){gdStatus(r.error);if(GD.ui&&GD.ui.ph&&r.code==="OFF")GD.ui.ph.textContent="⛔ اللعبة متوقفة";}
    }).catch(function(){GD.polling=false;});
  }
  function gdFly(food,txt){var e=GD.el&&GD.el[food];if(!e)return;var s=document.createElement("span");s.className="gdl-fly";s.textContent=txt;e.b.appendChild(s);setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},950);}
  function gdPlaceBet(food){
    if(!GD.on||(GD.pend||0)>=4)return;
    if(B.isGuest&&B.isGuest()){B.toast("سجّل الدخول أولاً للعب");return;}
    var r=GD.state;if(!r)return;
    var now=Date.now()+GD.off,el=now-r.id*r.roundMs;
    if(el>=r.betMs-900){gdStatus("انتهى وقت الرهان");return;}
    var amount=Math.floor(Number(GD.chips[GD.chip]));var lim=GD.limits;
    if(!Number.isSafeInteger(amount)||amount<lim.min){gdStatus("قيمة الرقاقة غير صالحة");return;}
    var me0=B.me()||{};
    if(typeof me0.coins==="number"&&(me0.coins+(Number(me0.senderBonusBalance)||0))<amount){gdStatus("رصيدك غير كافٍ للرهان");B.toast("💰 رصيدك غير كافٍ — اشحن عملات عشان تكمل اللعب");return;}
    GD.pend=(GD.pend||0)+1;
    B.api("greedylion/bet",{food:food,amount:amount}).then(function(x){
      if(x&&x.ok){
        if(typeof x.balance==="number"){if(B.setWallet)B.setWallet(x.balance,x.senderBonusBalance);else B.setCoins(x.balance);}
        gdBalance();
        if(GD.state&&x.my){GD.state.my=GD.state.my||{};GD_FOODS.forEach(function(f){GD.state.my[f.id]=Math.max(Number(GD.state.my[f.id])||0,Number(x.my[f.id])||0);});}
        var tot=0;GD_FOODS.forEach(function(f){var e=GD.el[f.id],v=Number(GD.state&&GD.state.my&&GD.state.my[f.id])||0;tot+=v;if(e){e.bt.textContent="🪙 "+gdK(v);e.bt.classList.toggle("on",v>0);}});
        if(GD.ui.tot)GD.ui.tot.textContent=gdFmt(tot);
        gdFly(food,"-"+gdK(amount));gaBet();
        gdStatus("تم الرهان بـ "+gdFmt(amount)+" على "+(gdFood(food)||{}).name);
      } else gdStatus((x&&x.code==="CLOSED")?"انتهى وقت الرهان":((x&&x.error)||"تعذر تسجيل الرهان"));
    }).catch(function(e){gdStatus(gdClean(e&&e.message)||"تعذر الاتصال بالمحفظة");}).then(function(){GD.pend=Math.max(0,(GD.pend||1)-1);});
  }
  function openGreedyLion(){
    if(B.isGuest&&B.isGuest()){B.toast("🔒 سجّل الدخول بحسابك عشان تلعب");return;}
    if(GD.on)return;
    gaInit(); /* لازم يتعمل جوه الضغطة عشان المتصفح يسمح بالصوت */
    gdBuild();GD.on=true;GD.lastRound=0;GD.state=null;GD.result=null;GD.sp=null;GD.seen=null;GD.pend=0;GD.polling=false;GD.pollSoon=false;
    gdHideStand();clearTimeout(GD.resT);GD.players=0;
    GD.lastSec=null;GD.lastOpen=null;GD.lastPh=null;GD.curAct=null;GD.curWin=null;GD.histSig=null;GD.chipSig=null;
    gdAvatar();gdBalance();
    gdWaitShow();
    clearTimeout(GD.wt);
    GD.wt=setTimeout(function(){
      if(!GD.on)return;
      gdWaitHide();
      $("gdl-game").classList.add("on");
      gaStart();
      gdPoll();clearInterval(GD.timer);GD.timer=setInterval(gdPoll,1500);clearInterval(GD.tk);GD.tk=setInterval(gdTick,50);
    },2000);
  }
  function closeGreedyLion(){GD.on=false;clearTimeout(GD.wt);clearTimeout(GD.resT);gdHideStand();gdWaitHide(true);clearInterval(GD.timer);clearInterval(GD.tk);gdCloseSub();gaStop();var d=$("gdl-game");if(d)d.classList.remove("on");}

  /* ================= LUCKY 77 ================= */
  var G = { acts: [], lastActs: [], auto: false, autoBusy: false, on: false, off: 0, st: null, chips: [500, 1500, 3500, 10000], sel: 1, mult: { cherry: 2, seven: 8, watermelon: 2 }, my: { cherry: 0, seven: 0, watermelon: 0 }, pend: 0, q: {}, pile: {}, sending: false, inN: 0, inCost: 0, qCost: 0, fT: null, autoRid: 0, rid: 0, spunId: 0, shownId: 0, outRot: 0, inRot: 0, tmr: null, tryRes: 0, tryRev: 0, beat: 0, polling: null, spinning: false, hist: [], players: 1, lastWin: null, resTmr: null };
  var wheelBuilt = false;

  function pol(r, deg) { var a = (deg - 90) * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; }
  function sector(r1, r2, a0, a1) {
    var p1 = pol(r2, a0), p2 = pol(r2, a1), p3 = pol(r1, a1), p4 = pol(r1, a0);
    return "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2) + "A" + r2 + " " + r2 + " 0 0 1 " + p2[0].toFixed(2) + " " + p2[1].toFixed(2) + "L" + p3[0].toFixed(2) + " " + p3[1].toFixed(2) + "A" + r1 + " " + r1 + " 0 0 0 " + p4[0].toFixed(2) + " " + p4[1].toFixed(2) + "Z";
  }
  function wheelSvg() {
    var o = "", i, mid, p;
    o += '<defs>';
    Object.keys(SEG_GRAD).forEach(function (k) { o += '<radialGradient id="rvgs-' + k + '" gradientUnits="userSpaceOnUse" cx="200" cy="200" r="190"><stop offset=".55" stop-color="' + SEG_GRAD[k][0] + '"/><stop offset="1" stop-color="' + SEG_GRAD[k][1] + '"/></radialGradient>'; });
    o += '<linearGradient id="rvgrim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#f3c34d"/><stop offset="1" stop-color="#b9791a"/></linearGradient>';
    o += '<filter id="rvgsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000" flood-opacity=".55"/></filter></defs>';
    o += '<circle cx="200" cy="200" r="199" fill="url(#rvgrim)"/><circle cx="200" cy="200" r="190" fill="#4a1470"/>';
    for (i = 0; i < 24; i++) { p = pol(195, i * 15 + 7.5); o += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4" fill="' + (i % 2 ? "#fff6c9" : "#ffb84a") + '"/>'; }
    o += '<g class="rvg-spin" id="rvg-outer">';
    for (i = 0; i < 12; i++) {
      mid = i * 30 + 15; p = pol(152, mid);
      o += '<path d="' + sector(112, 188, i * 30, i * 30 + 30) + '" fill="url(#rvgs-' + OUTER[i] + ')" stroke="#ffe08a" stroke-width="2.2"/>';
      o += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="25" fill="rgba(255,255,255,.16)"/>';
      var d = SYM[OUTER[i]];
      if (d.img) o += '<image href="' + d.img + '" x="' + (p[0] - 27) + '" y="' + (p[1] - 27) + '" width="54" height="54" preserveAspectRatio="xMidYMid meet" filter="url(#rvgsh)" transform="rotate(' + mid + " " + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')"/>';
      else o += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 11).toFixed(1) + '" font-size="32" text-anchor="middle" transform="rotate(' + mid + " " + p[0].toFixed(1) + " " + (p[1]).toFixed(1) + ')">' + d.emoji + "</text>";
    }
    o += "</g>";
    o += '<g class="rvg-spin" id="rvg-inner">';
    for (i = 0; i < 8; i++) {
      mid = i * 45 + 22.5; p = pol(84, mid);
      o += '<path d="' + sector(52, 110, i * 45, i * 45 + 45) + '" fill="' + IN_COL[String(INNER[i])] + '" stroke="#ffe08a" stroke-width="2"/>';
      o += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 6).toFixed(1) + '" font-size="17" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width=".6" text-anchor="middle" transform="rotate(' + mid + " " + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')">x' + INNER[i] + "</text>";
    }
    o += "</g>";
    o += '<circle cx="200" cy="200" r="52" fill="#f3c34d"/><circle cx="200" cy="200" r="44" fill="url(#rvgc)"/>';
    o += '<defs><radialGradient id="rvgc" cx="50%" cy="38%"><stop offset="0" stop-color="#ff9a5a"/><stop offset="1" stop-color="#c2410c"/></radialGradient></defs>';
    o += '<path d="M200 6 C186 6 178 18 178 28 C178 42 192 56 200 66 C208 56 222 42 222 28 C222 18 214 6 200 6Z" fill="#ef2f4f" stroke="#ffe08a" stroke-width="3"/><circle cx="200" cy="26" r="7" fill="#ffd0d8"/>';
    return '<svg viewBox="-8 -8 416 416" xmlns="http://www.w3.org/2000/svg">' + o + "</svg>";
  }

  function buildGame() {
    injectCss();
    if ($("rvg-game")) return;
    var d = document.createElement("div"); d.id = "rvg-game"; d.className = "rvg-ov";
    d.innerHTML =
      '<div class="wrap">' +
      '<div class="rvg-top"><div class="rvg-col r"><button class="rvg-circ" id="rvg-close" type="button" aria-label="إغلاق">✕</button>' +
      '<button class="rvg-circ" id="rvg-menu-btn" type="button" aria-label="القائمة">☰</button></div>' +
      '<div class="rvg-col l"><div class="rvg-title">LUCKY 77<small id="rvg-round">الجولة —</small></div>' +
      '<div class="rvg-pill" id="rvg-players">👥 1</div>' +
      '<button class="rvg-auto" id="rvg-auto" type="button">🔁 تلقائي</button></div></div>' +
      '<div class="rvg-banner" id="rvg-banner">🌟 أهلاً بيك في LUCKY 77 — ضع رهانك قبل ما الوقت يخلص!</div>' +
      '<div class="rvg-wheelbox"><div class="rvg-wheel" id="rvg-wheel"></div></div>' +
      '<div class="rvg-boxes" id="rvg-boxes"></div>' +
      '<div class="rvg-bar"><div class="rvg-bal"><span class="rvg-coin">★</span><span id="rvg-bal">0</span></div><div class="rvg-chips" id="rvg-chips"></div></div>' +
      '<div class="rvg-hist" id="rvg-hist"></div>' +
      "</div>";
    document.body.appendChild(d);
    $("rvg-wheel").innerHTML = wheelSvg() + '<div class="rvg-center" id="rvg-center">★</div>';
    wheelBuilt = true;
    $("rvg-close").addEventListener("click", closeGame);
    $("rvg-menu-btn").addEventListener("click", openMenu);
    $("rvg-auto").addEventListener("click", function () { setAuto(!G.auto); });
    $("rvg-boxes").addEventListener("click", function (e) { var b = e.target.closest("[data-box]"); if (b) placeBet(b.getAttribute("data-box")); });
    $("rvg-chips").addEventListener("click", function (e) { var c = e.target.closest("[data-chip]"); if (c) { G.sel = Number(c.getAttribute("data-chip")); renderChips(); renderBoxes(); } });
    renderBoxes(); renderChips();
  }

  function setC(el, cls, html) { if (el._c !== cls) { el._c = cls; el.className = cls; } if (el._h !== html) { el._h = html; el.innerHTML = html; } }
  function buildBoxes() {
    var host = $("rvg-boxes"); if (!host || host.firstChild) return;
    var html = "";
    BOXES.forEach(function (k) {
      html += '<button type="button" class="rvg-box" data-box="' + k + '" id="rvg-bx-' + k + '"><span class="fx"></span><div class="mid"><div class="pic">' + symHtml(k) + '</div><div class="pile"></div></div><div class="amt">0</div></button>';
    });
    host.innerHTML = html;
  }
  /* الرقاقات اللي تظهر في الخانة: بنتابع كل ضغطة، ولو المجموع اختلف (مزامنة من السيرفر) بنفكّه لرقاقات تلقائياً */
  function pileOf(k) {
    var amt = G.my[k] || 0, p = G.pile[k] || (G.pile[k] = []), sum = 0, i;
    for (i = 0; i < p.length; i++) sum += p[i];
    if (sum !== amt || p.length > 150) {
      p = []; var rest = amt, cs = G.chips.slice().sort(function (a, b) { return b - a; });
      cs.forEach(function (c) { while (rest >= c && p.length < 150) { p.push(c); rest -= c; } });
      G.pile[k] = p;
    }
    return p;
  }
  function renderBoxes(dropBox) {
    buildBoxes();
    var selIdx = Math.max(0, G.chips.indexOf(G.sel));
    BOXES.forEach(function (k) {
      var el = $("rvg-bx-" + k); if (!el) return;
      var amt = G.my[k] || 0, p = pileOf(k);
      var cls = "rvg-box" + (G.hl ? (G.hl === k ? " win" : " lose") : "") + (amt > 0 ? " on" : "") + (el._nope ? " nope" : "");
      if (el.className !== cls) el.className = cls;
      var key = amt + "|" + selIdx + "|" + G.chips.join() + "|" + (G.mult[k] || 1);
      if (el._k === key && dropBox !== k) return;
      el._k = key;
      el.querySelector(".fx").textContent = "x" + (G.mult[k] || 1);
      el.querySelector(".amt").textContent = fmt(amt);
      var h = "";
      if (!p.length) h = '<span class="rvg-pc ghost k' + (selIdx % 4) + '">' + short(G.sel) + "</span>";
      else {
        var vis = p.slice(-4);
        vis.forEach(function (c, i) {
          var top = i === vis.length - 1, ci = Math.max(0, G.chips.indexOf(c));
          h += '<span class="rvg-pc k' + (ci % 4) + (top && dropBox === k ? " drop" : "") + '" style="bottom:' + (i * 4) + "px;z-index:" + i + '">' + (top ? short(c) : "") + "</span>";
        });
        if (p.length > 4) h += '<b class="cnt">×' + p.length + "</b>";
      }
      el.querySelector(".pile").innerHTML = h;
    });
  }
  function renderChips() {
    var host = $("rvg-chips"); if (!host) return;
    if (G.chips.indexOf(G.sel) < 0) G.sel = G.chips[Math.min(1, G.chips.length - 1)];
    host.innerHTML = G.chips.map(function (c, i) {
      return '<button type="button" class="rvg-chip k' + (i % 4) + (c === G.sel ? " sel" : "") + '" data-chip="' + c + '">' + short(c) + "</button>";
    }).join("");
  }
  function renderHist() {
    var host = $("rvg-hist"); if (!host) return;
    if (!G.hist.length) { host.innerHTML = '<span style="color:#cdb6f5;font-size:12px;font-weight:700;margin:auto">النتائج السابقة هتظهر هنا</span>'; return; }
    host.innerHTML = G.hist.filter(function (h) { return h.sym !== "bell"; }).slice(0, 9).map(function (h, i) {
      return '<div class="rvg-h">' + (i === 0 ? '<span class="nw">NEW</span>' : "") + symHtml(h.sym) + (h.inner > 1 ? "<u>x" + h.inner + "</u>" : "") + "</div>";
    }).join("");
  }
  function renderBanner(last) {
    var b = $("rvg-banner"); if (!b) return;
    var w = last && last.winners && last.winners[0];
    if (w && w.win > 0) b.innerHTML = "🏆 " + esc(w.name || "لاعب") + " فاز بـ <b>" + fmt(w.win) + "</b> عملة في الجولة السابقة!";
  }

  function roundInfo() { var n = Date.now() + G.off, id = Math.floor(n / ROUND); return { id: id, el: n - id * ROUND }; }

  /* ---- العجلة ---- */
  function setWheel(res, animate, dur) {
    var o = $("rvg-outer"), n = $("rvg-inner"); if (!o || !n) return;
    var jo = (Math.random() - 0.5) * 16, ji = (Math.random() - 0.5) * 20;
    var To = -(res.seg * 30 + 15 + jo), Ti = -(res.innerSeg * 45 + 22.5 + ji);
    var turns = animate ? (dur > 3500 ? 5 : 2) : 0;
    var d1 = (((To - G.outRot) % 360) + 360) % 360, d2 = (((G.inRot - Ti) % 360) + 360) % 360;
    G.outRot = G.outRot + d1 + turns * 360; G.inRot = G.inRot - d2 - turns * 360;
    var tr = animate ? "transform " + (dur / 1000).toFixed(2) + "s cubic-bezier(.13,.6,.12,1)" : "none";
    o.style.transition = tr; n.style.transition = tr;
    o.style.transform = "rotate(" + G.outRot + "deg)"; n.style.transform = "rotate(" + G.inRot + "deg)";
  }
  function startSpin(res, el) {
    G.spunId = G.rid; G.spinning = true;
    var left = Math.max(700, Math.min(7000, REVEAL - el));
    setWheel(res, el < REVEAL - 400, left);
    G.hl = null; renderBoxes();
    clearTimeout(G.resTmr);
    G.resTmr = setTimeout(function () {
      G.spinning = false;
      var win = BOXES.indexOf(res.sym) >= 0 ? res.sym : null;
      G.hl = win || "none"; renderBoxes();
      if (G.hl === "none") { /* مفيش خانة فازت: الكل باهت */ }
    }, left + 120);
  }

  /* ---- السيرفر ---- */
  function poll() {
    if (G.polling) return G.polling;
    var t0 = Date.now();
    G.polling = B.api("lucky77/state", {}).then(function (r) {
      G.polling = null;
      if (!r || !r.ok) {
        if (r && r.code === "DISABLED") { B.toast("🎰 " + (r.error || "اللعبة متوقفة حالياً")); closeGame(); }
        return null;
      }
      G.off = r.now - (t0 + Date.now()) / 2;
      apply(r); return r;
    }, function () { G.polling = null; return null; });
    return G.polling;
  }
  function apply(r) {
    G.st = r;
    if (r.cfg) {
      var chips = (r.cfg.chips || []).slice(); if (chips.length && chips.join() !== G.chips.join()) { G.chips = chips; renderChips(); }
      if (r.cfg.mult) { G.mult = r.cfg.mult; }
    }
    var ri = roundInfo();
    if (r.id === ri.id && G.pend === 0) { G.my = r.my || G.my; }
    G.players = r.players || 1; var pl = $("rvg-players"); if (pl) pl.textContent = "👥 " + G.players;
    G.hist = r.history || []; renderHist();
    if (r.last) renderBanner(r.last);
    if (r.result && r.id === ri.id && G.spunId !== ri.id) startSpin(r.result, ri.el);
    if (r.last && r.last.id === ri.id && ri.el >= REVEAL - 200 && G.shownId !== r.last.id) showResult(r.last);
    else if (r.last && r.last.id === ri.id - 1 && ri.el < 5000 && G.shownId < r.last.id && r.last.mine && r.last.mine.bet > 0) showResult(r.last);
    if (r.last && r.last.id < ri.id - 1 && G.shownId < r.last.id) G.shownId = r.last.id;
    renderBoxes();
  }

  function shake(box) { var el = $("rvg-bx-" + box); if (!el) return; el._nope = true; renderBoxes(); setTimeout(function () { el._nope = false; renderBoxes(); }, 380); }
  function usedBoxes() { return BOXES.filter(function (k) { return (G.my[k] || 0) > 0; }).length; }
  /* ضغطة رهان: بتتسجّل فوراً في الواجهة وبتتجمّع في طلب واحد للسيرفر (بدل طلب لكل ضغطة) */
  function addTap(box, chip) {
    G.my[box] = (G.my[box] || 0) + chip;
    (G.pile[box] = G.pile[box] || []).push(chip);
    var key = box + "|" + chip; G.q[key] = (G.q[key] || 0) + 1; G.pend++; G.qCost += chip;
    clearTimeout(G.fT); G.fT = setTimeout(flushQ, 150);
  }
  function revertTap(box, chip, n) { G.my[box] = Math.max(0, (G.my[box] || 0) - chip * n); }
  function dropQueue() {
    Object.keys(G.q).forEach(function (key) {
      var p = key.split("|"), n = G.q[key], c = Number(p[1]);
      revertTap(p[0], c, n); G.pend = Math.max(0, G.pend - n); G.qCost = Math.max(0, G.qCost - c * n);
    });
    G.q = {};
  }
  function flushQ() {
    if (G.sending) return;
    var keys = Object.keys(G.q); if (!keys.length) return;
    var key = keys[0], n = G.q[key], p = key.split("|"), box = p[0], chip = Number(p[1]), rid0 = G.rid;
    delete G.q[key]; G.sending = true; G.inN = n; G.inCost = chip * n;
    function fin(ok, r) {
      var same = rid0 === G.rid;
      G.sending = false; G.inN = 0; G.inCost = 0;
      G.pend = Math.max(0, G.pend - n); G.qCost = Math.max(0, G.qCost - chip * n);
      if (ok) {
        if (same) { for (var i = 0; i < n; i++) G.acts.push({ box: box, chip: chip }); if (!G.pend && r.my) G.my = r.my; }
        if (typeof r.balance === "number") B.setCoins(r.balance);
      } else {
        if (same) revertTap(box, chip, n);
        B.toast((r && r.error) || "تعذر تسجيل الرهان");
        if (r && (r.code === "CLOSED" || r.code === "TWO")) { if (same) dropQueue(); }
      }
      renderBoxes(); flushQ();
    }
    B.api("lucky77/bet", { box: box, amount: chip, n: n }).then(function (r) { fin(!!(r && r.ok), r); }, function () { fin(false, { error: "تعذر الاتصال — جرّب تاني" }); });
  }
  function placeBet(box) {
    var ri = roundInfo();
    if (ri.el >= BET - 600) { B.toast("⏳ انتهى وقت الرهان — استنى الجولة الجاية"); return; }
    var chip = G.sel; if (!chip) return;
    if ((G.my[box] || 0) <= 0 && usedBoxes() >= 2) { B.toast("🎯 تقدر تراهن على خانتين بس في الجولة"); shake(box); return; }
    if (spendable() - G.qCost < chip) { B.toast("🪙 رصيدك مش كفاية"); return; }
    addTap(box, chip); renderBoxes(box);
  }

  /* ---- الرهان التلقائي: بيكرر رهاناتك من الجولة اللي فاتت أول ما الجولة الجديدة تبدأ ---- */
  function setAuto(on) {
    G.auto = !!on;
    var b = $("rvg-auto"); if (b) { b.classList.toggle("on", G.auto); b.textContent = G.auto ? "🔁 شغّال" : "🔁 تلقائي"; }
    if (G.auto) {
      if (!G.lastActs.length && !G.acts.length) B.toast("🔁 التلقائي هيكرر رهانك في الجولة الجاية — راهن مرة واحدة الأول");
      else if (!G.acts.length) autoPlay();
    }
  }
  function autoPlay() {
    var list = G.lastActs.slice(0, 60);
    if (!list.length || G.autoRid === G.rid) return;
    if (!G.on || !G.auto || roundInfo().el >= BET - 1200) return;
    G.autoRid = G.rid;
    var tot = 0; list.forEach(function (a) { tot += a.chip; });
    if (spendable() - G.qCost < tot) { B.toast("🪙 رصيدك مش كفاية — اتقفل الرهان التلقائي"); setAuto(false); return; }
    list.forEach(function (a) {
      if ((G.my[a.box] || 0) <= 0 && usedBoxes() >= 2) return;
      addTap(a.box, a.chip);
    });
    renderBoxes();
  }

  /* ---- نافذة النتيجة ---- */
  function showResult(last) {
    G.shownId = last.id;
    var mine = last.mine && last.mine.bet > 0 ? last.mine : null;
    if (!mine) return; /* اللي ماراهنش بيشوف النتيجة في الشريط بس */
    var d = $("rvg-res");
    if (!d) { d = document.createElement("div"); d.id = "rvg-res"; d.className = "rvg-ov"; document.body.appendChild(d); d.addEventListener("click", function () { d.classList.remove("on"); }); }
    var s = SYM[last.sym] || {};
    var wins = (last.winners || []).map(function (w, i) {
      return '<div class="rvg-wn"><div class="av"' + (w.photo ? " style=\"background-image:url('" + esc(w.photo) + "')\"" : "") + ">" + (w.photo ? "" : "👤") + '<span class="md">' + ["🥇", "🥈", "🥉"][i] + '</span></div><div class="cn"><span>🪙</span>' + fmt(w.win) + '</div><div class="nm">' + esc(w.name || "لاعب") + "</div></div>";
    }).join("");
    d.innerHTML = '<div class="rvg-card"><div class="rays">' + symHtml(last.sym) + "<small>" + esc(s.name || "") + (last.inner > 1 ? " × " + last.inner : "") + "</small></div>" +
      '<div class="row"><span>الرهان: ' + fmt(mine.bet) + '</span><span class="w' + (mine.win > 0 ? "" : " lose") + '">' + (mine.win > 0 ? '🪙 +' + fmt(mine.win) : "حظ أوفر المرة الجاية 🍀") + "</span></div>" +
      (wins ? '<div class="rvg-wins">' + wins + "</div>" : "") + '<div class="rid">الجولة ' + (last.id % 1000000) + " — هيتقفل تلقائياً</div></div>";
    d.classList.add("on");
    if (mine.win > 0) fly("+" + fmt(mine.win));
    clearTimeout(G.popTmr); G.popTmr = setTimeout(function () { d.classList.remove("on"); }, 4200);
  }
  function fly(txt) {
    var b = $("rvg-bal"); if (!b) return; var g = $("rvg-game");
    var e = document.createElement("div"); e.className = "rvg-fly"; e.textContent = txt;
    var r = b.getBoundingClientRect(); e.style.left = r.left + "px"; e.style.top = (r.top - 8) + "px"; g.appendChild(e);
    setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1500);
  }

  /* ---- القائمة: شرح اللعبة + سجل نتائجي ---- */
  var RULES = "<h4>🎯 فكرة اللعبة</h4><p>عجلة حظ فيها فواكه ورموز ومضاعفات. كل جولة 30 ثانية: أول 20 ثانية للرهان، وبعدها العجلة بتلف والنتيجة بتظهر.</p>" +
    "<h4>🍒 الرموز</h4><p>🍒 الكرز · 🍉 البطيخ · 7️⃣ السبعة (الأعلى مكافأة) .</p>" +
    "<h4>✖️ المضاعفات</h4><p>العجلة الداخلية فيها مضاعفات x1 و x1.2 و x1.5 و x2. جائزتك = رهانك × مضاعف الخانة × مضاعف العجلة الداخلية.</p>" +
    "<h4>🕹️ طريقة اللعب</h4><ul><li>اختار قيمة الرقاقة من تحت.</li><li>اضغط على الخانة اللي عايز تراهن عليها (ممكن أكتر من مرة وأكتر من خانة).</li><li>استنى العجلة تقف.</li><li>لو الرمز الفائز هو خانتك، الجائزة بتتضاف لرصيدك تلقائياً.</li></ul>" +
    "<h4>🪙 العملات</h4><p>العملات افتراضية داخل التطبيق، والرهان بيتخصم لحظة تأكيده، ورصيدك بيتحدّث بعد كل جولة.</p>" +
    "<h4>🔁 الرهان التلقائي</h4><p>راهن مرة، وفعّل زرار «تلقائي»: هيكرر نفس رهاناتك كل جولة لحد ما ترجع تضغط عليه تاني أو رصيدك يخلص.</p>" +
    "<h4>🎯 حد الرهان</h4><p>تقدر تراهن على خانتين بس في نفس الجولة — اختار الخانتين اللي عاجبينك.</p>";
  function openMenu() {
    var d = $("rvg-menu");
    if (!d) {
      d = document.createElement("div"); d.id = "rvg-menu"; d.className = "rvg-ov"; document.body.appendChild(d);
      d.addEventListener("click", function (e) {
        if (e.target === d || e.target.id === "rvg-menu-x") { d.classList.remove("on"); return; }
        var t = e.target.closest("[data-t]"); if (t) menuTab(t.getAttribute("data-t"));
      });
    }
    d.innerHTML = '<div class="sh"><div class="hd" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#ffd978;font-size:18px;font-weight:900">LUCKY 77 🎰</h3><button class="rvg-x" id="rvg-menu-x" type="button">✕</button></div>' +
      '<div class="rvg-tabs"><button type="button" data-t="rules" class="on">📖 شرح اللعبة</button><button type="button" data-t="hist">🧾 سجل نتائجي</button></div><div class="rvg-sc" id="rvg-sc"></div></div>';
    d.classList.add("on"); menuTab("rules");
  }
  function menuTab(t) {
    var d = $("rvg-menu"); if (!d) return;
    Array.prototype.forEach.call(d.querySelectorAll("[data-t]"), function (b) { b.classList.toggle("on", b.getAttribute("data-t") === t); });
    var sc = $("rvg-sc");
    if (t === "rules") { sc.innerHTML = RULES; return; }
    sc.innerHTML = '<p style="text-align:center">جاري التحميل…</p>';
    B.api("lucky77/myHistory", {}).then(function (r) {
      if (!r || !r.ok) { sc.innerHTML = '<p style="text-align:center">' + esc((r && r.error) || "تعذر تحميل السجل") + "</p>"; return; }
      if (!r.list.length) { sc.innerHTML = '<p style="text-align:center">لسه ماراهنتش في أي جولة 🎲</p>'; return; }
      sc.innerHTML = r.list.map(function (x) {
        var dt = x.t ? new Date(x.t) : null, tm = dt ? dt.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) : "";
        return '<div class="rvg-hl"><div class="rvg-h">' + symHtml(x.sym) + "</div><div>الجولة " + (x.id % 1000000) + (x.inner > 1 ? " · x" + x.inner : "") + "<small>رهان " + fmt(x.bet) + " · " + tm + "</small></div>" +
          (x.win > 0 ? '<span class="win">+' + fmt(x.win) + "</span>" : '<span class="no">خسارة</span>') + "</div>";
      }).join("");
    });
  }

  /* ---- الحلقة الرئيسية ---- */
  function tick() {
    if (!G.on) return;
    var ri = roundInfo(), now = Date.now();
    if (ri.id !== G.rid) {
      G.rid = ri.id; G.my = { cherry: 0, seven: 0, watermelon: 0 }; G.pile = {}; G.q = {}; G.pend = G.sending ? G.inN : 0; G.qCost = G.sending ? G.inCost : 0; G.hl = null; G.tryRes = 0; G.tryRev = 0;
      if (G.acts.length) G.lastActs = G.acts; G.acts = []; G.autoBusy = false;
      renderBoxes(); poll();
      if (G.auto) autoPlay();
    }
    if (ri.el >= BET + 100 && G.spunId !== ri.id && now - G.tryRes > 900) { G.tryRes = now; poll(); }
    if (ri.el >= REVEAL + 150 && G.shownId !== ri.id && now - G.tryRev > 1100) { G.tryRev = now; poll(); }
    if (now - G.beat > 8000) { G.beat = now; poll(); }
    var c = $("rvg-center"), rd = $("rvg-round"), bal = $("rvg-bal");
    if (bal) { var bt = fmt((B.me() || {}).coins || 0); if (bal._t !== bt) { bal._t = bt; bal.textContent = bt; } }
    if (rd) { var rt = "الجولة " + (ri.id % 1000000); if (rd._t !== rt) { rd._t = rt; rd.textContent = rt; } }
    if (c) {
      if (ri.el < BET) { setC(c, "rvg-center", Math.max(0, Math.ceil((BET - ri.el) / 1000)) + "<small>رهان</small>"); }
      else if (ri.el < REVEAL) { setC(c, "rvg-center lock", "🎡"); }
      else { setC(c, "rvg-center", Math.max(0, Math.ceil((ROUND - ri.el) / 1000)) + "<small>جاية</small>"); }
    }
    var bx = $("rvg-boxes"); if (bx) bx.classList.toggle("shut", ri.el >= BET - 600);
  }

  /* ================= شاشة الانتظار (Waiting) — 3 ثواني قبل فتح اللعبة ================= */
  var WAIT_MS = 3000, W = { on: false, raf: 0, t0: 0 };
  var WAIT_CSS = [
    "#rvg-wait{z-index:380;background:rgba(8,3,20,.66);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;transition:opacity .25s}",
    "#rvg-wait.on{opacity:1}",
    "#rvg-wait .sheet{position:absolute;left:0;right:0;bottom:0;height:58vh;height:58dvh;border-radius:22px 22px 0 0;border-top:2px solid rgba(255,215,120,.6);box-shadow:0 -8px 28px rgba(0,0,0,.55);background:radial-gradient(120% 70% at 50% 0%,#5a1b92 0%,#2c0d57 45%,#150531 100%);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px 28px calc(16px + env(safe-area-inset-bottom));color:#fff;text-align:center}",
    "#rvg-wait .sheet::before{content:'';position:absolute;inset:-60%;background:repeating-conic-gradient(from 0deg,rgba(255,214,90,.10) 0 8deg,transparent 8deg 22deg);animation:rvgWSpin 14s linear infinite;pointer-events:none}",
    "@keyframes rvgWSpin{to{transform:rotate(360deg)}}",
    "#rvg-wait .logo{position:relative;width:132px;height:132px;display:grid;place-items:center;margin-top:-6px}",
    "#rvg-wait .logo::before{content:'';position:absolute;inset:-9px;border-radius:34px;border:3px solid rgba(255,215,120,.2);border-top-color:#ffd24a;border-right-color:#ffd24a;animation:rvgWSpin 1.2s linear infinite;box-shadow:0 0 20px rgba(255,210,74,.35)}",
    "#rvg-wait .logo img{position:relative;width:120px;height:120px;border-radius:28px;object-fit:cover;border:2.5px solid #f3c34d;box-shadow:0 8px 22px rgba(0,0,0,.6),0 0 26px rgba(255,200,60,.45);animation:rvgWPulse 1.6s ease-in-out infinite}",
    "@keyframes rvgWPulse{50%{transform:scale(1.05)}}",
    "#rvg-wait .ttl{position:relative;font-weight:900;font-size:22px;letter-spacing:1px;color:#ffd978;text-shadow:0 2px 10px rgba(0,0,0,.6)}",
    "#rvg-wait .sub{position:relative;font-weight:800;font-size:14px;color:#e6d8ff;direction:ltr;display:flex;align-items:center;justify-content:center;gap:2px}",
    "#rvg-wait .sub i{font-style:normal;display:inline-block;animation:rvgWDot 1.2s infinite both}",
    "#rvg-wait .sub i:nth-child(2){animation-delay:.2s}#rvg-wait .sub i:nth-child(3){animation-delay:.4s}#rvg-wait .sub i:nth-child(4){animation-delay:.6s}",
    "@keyframes rvgWDot{0%,80%,100%{opacity:.2;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}",
    "#rvg-wait .barw{position:relative;width:min(100%,320px);direction:ltr}",
    "#rvg-wait .track{height:16px;border-radius:99px;background:rgba(0,0,0,.45);border:2px solid #f3c34d;box-shadow:inset 0 2px 5px rgba(0,0,0,.6),0 0 14px rgba(243,195,77,.25);overflow:hidden;padding:1px}",
    "#rvg-wait .fill{position:relative;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#f59e0b,#ffd24a 55%,#fff2b5);box-shadow:0 0 10px rgba(255,210,74,.8);overflow:hidden}",
    "#rvg-wait .fill::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-45%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:rvgWShine 1s linear infinite}",
    "@keyframes rvgWShine{to{left:110%}}",
    "#rvg-wait .pct{margin-top:7px;font-weight:900;font-size:13px;color:#ffe9a8;text-align:center;font-variant-numeric:tabular-nums}",
    "#rvg-wait .tip{position:relative;font-size:11.5px;font-weight:700;color:#bfa8ec}"
  ].join("\n");

  function buildWait() {
    injectCss();
    if (!$("rvg-wait-css")) { var st = document.createElement("style"); st.id = "rvg-wait-css"; st.textContent = WAIT_CSS; document.head.appendChild(st); }
    var d = $("rvg-wait");
    if (d) return d;
    d = document.createElement("div"); d.id = "rvg-wait"; d.className = "rvg-ov";
    d.setAttribute("role", "status"); d.setAttribute("aria-live", "polite");
    d.innerHTML =
      '<div class="sheet">' +
        '<div class="logo"><img src="' + IMG.icon + '" alt="" draggable="false"></div>' +
        '<div class="sub">Waiting<i>.</i><i>.</i><i>.</i></div>' +
        '<div class="barw"><div class="track"><div class="fill" id="rvg-wait-fill"></div></div><div class="pct" id="rvg-wait-pct">0%</div></div>' +
        '<div class="tip">جاري تجهيز اللعبة… حظ سعيد 🍀</div>' +
      '</div>';
    document.body.appendChild(d);
    return d;
  }
  function cancelWait() {
    var was = W.on;
    W.on = false; cancelAnimationFrame(W.raf);
    var d = $("rvg-wait"); if (d) d.classList.remove("on");
    return was;
  }
  function showWait(done) {
    if (W.on) return;
    var d = buildWait(), fill = $("rvg-wait-fill"), pct = $("rvg-wait-pct");
    fill.style.width = "0%"; pct.textContent = "0%";
    W.on = true; W.t0 = 0;
    d.style.display = "block"; void d.offsetWidth; d.classList.add("on"); d.style.display = "";
    function step(ts) {
      if (!W.on) return;
      if (!W.t0) W.t0 = ts;
      var p = Math.min(1, (ts - W.t0) / WAIT_MS);
      fill.style.width = (p * 100).toFixed(1) + "%";
      pct.textContent = Math.floor(p * 100) + "%";
      if (p < 1) { W.raf = requestAnimationFrame(step); return; }
      W.on = false; d.classList.remove("on");
      done();
    }
    W.raf = requestAnimationFrame(step);
  }

  function openLucky() {
    if (B.isGuest && B.isGuest()) { B.toast("🔒 سجّل دخول بحسابك عشان تلعب"); return; }
    if (W.on) return;
    showWait(openLuckyNow);
  }
  function openLuckyNow() {
    buildGame();
    G.on = true; G.rid = 0; G.spunId = 0; G.beat = 0; G.hl = null; G.my = { cherry: 0, seven: 0, watermelon: 0 }; G.pile = {}; G.q = {}; G.pend = G.sending ? G.inN : 0; G.qCost = G.sending ? G.inCost : 0; G.autoRid = 0;
    G.acts = []; G.lastActs = []; G.auto = false; G.autoBusy = false; setAuto(false);
    $("rvg-game").classList.add("on");
    renderBoxes(); renderChips(); renderHist();
    clearInterval(G.tmr); G.tmr = setInterval(tick, 200); tick();
  }
  function closeGame() {
    var g = $("rvg-game"), was = !!(g && g.classList.contains("on"));
    G.on = false; clearInterval(G.tmr); clearTimeout(G.resTmr);
    if (g) g.classList.remove("on");
    ["rvg-res", "rvg-menu"].forEach(function (i) { var e = $(i); if (e) e.classList.remove("on"); });
    return was;
  }
  function closeTop() {
    try { if (window.RVDomino && window.RVDomino.close()) return true; } catch (e) { /* */ }
    try { if (window.RVTeen && window.RVTeen.close()) return true; } catch (e) { /* */ }
    if (GD.on) { if (!gdCloseSub()) closeGreedyLion(); return true; }
    if (window.RVRoulette && window.RVRoulette.close && window.RVRoulette.close()) return true;
    if (cancelWait()) return true;
    var m = $("rvg-menu"); if (m && m.classList.contains("on")) { m.classList.remove("on"); return true; }
    var r = $("rvg-res"); if (r && r.classList.contains("on")) { r.classList.remove("on"); return true; }
    if (closeGame()) return true;
    return closeList();
  }

  window.RVGames = { icon: function (k) { var g = gamesCfg().filter(function (x) { return x.id === k; })[0]; return (g && g.icon) || (BUILTIN[k] && BUILTIN[k].icon) || ""; }, open: openList, close: closeTop, openLucky: openLucky, openGreedyLion: openGreedyLion, openRoulette: function(){ if(window.RVRoulette) window.RVRoulette.open(); }, symImg: function (k) { return (SYM[k] && SYM[k].img) || ""; } };
})();
