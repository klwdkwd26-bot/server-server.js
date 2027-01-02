/* 👑 عرش الشحن: زرار مربع فوق زرار الألعاب في الغرفة */
(function () {
  var API = "https://real-voice-vercel-production.up.railway.app", P = { d: "يومي", w: "أسبوعي", m: "شهري" };
  var btn, sheet, data, per = "d";
  function el(tag, css, html) { var e = document.createElement(tag); e.style.cssText = css; e.innerHTML = html || ""; return e; }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function paint() {
    var have = data.tot[per];
    var tabs = Object.keys(P).map(function (k) { return '<button data-p="' + k + '" style="flex:1;padding:10px;border:0;border-radius:12px;font-weight:800;background:' + (k === per ? "#ffd56a" : "#4a1a2a") + ';color:' + (k === per ? "#3a1010" : "#ffe9b0") + '">' + P[k] + "</button>"; }).join("");
    var rows = data.tiers.filter(function (t) { return t[0] === per; }).map(function (t) {
      var ent = t[2] === "entrance", left = Math.max(0, t[1] - have), src = "./assets/recharge/" + (ent ? "entry" + t[3] + ".mp4#t=3" : "frame" + t[3] + ".webp");
      return '<div style="margin-top:12px;padding:12px;border-radius:16px;background:#5a1520;border:1px solid #d9a441;text-align:center">' +
        (ent ? '<video src="' + src + '" muted playsinline preload="metadata" style="height:110px"></video>' : '<img src="' + src + '" style="height:110px">') +
        "<div><b>" + (ent ? "دخولية" : "إطار") + ' — 15 يوم</b></div><div style="height:10px;margin:8px 0;border-radius:9px;background:#2a0a10;overflow:hidden"><div style="height:100%;width:' + Math.min(100, have / t[1] * 100) + '%;background:#ffd56a"></div></div>' +
        "<div>" + fmt(have) + " / " + fmt(t[1]) + "</div><div>" + (left ? "باقي " + fmt(left) + " عملة" : "✅ وصلت") + "</div></div>";
    }).join("");
    sheet.firstChild.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:20px">👑 عرش الشحن</b><button data-x style="border:0;background:none;color:#fff;font-size:22px">✕</button></div><div style="display:flex;gap:6px">' + tabs + "</div>" + rows;
  }
  function open() {
    sheet = el("div", "position:fixed;inset:0;z-index:99980;background:rgba(0,0,0,.6);display:flex;align-items:flex-end", '<div dir="rtl" style="width:100%;max-height:80%;overflow:auto;padding:16px;border-radius:22px 22px 0 0;background:#3a0f18;color:#ffe9b0">جاري التحميل…</div>');
    sheet.onclick = function (e) {
      if (e.target === sheet || e.target.closest("[data-x]")) return sheet.remove();
      var t = e.target.closest("[data-p]"); if (t) { per = t.getAttribute("data-p"); paint(); }
    };
    document.body.appendChild(sheet);
    firebase.auth().currentUser.getIdToken().then(function (tk) {
      return fetch(API + "/recharge/me", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tk }, body: "{}" });
    }).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) throw 0; data = r; paint(); })
      .catch(function () { sheet.firstChild.textContent = "تعذر التحميل، اضغط بره وحاول تاني"; });
  }
  setInterval(function () {
    var dock = document.getElementById("room-games-dock"), r = dock && dock.getBoundingClientRect();
    var show = !!(window.RV && window.RV.roomId()) && r && r.width > 0;
    if (!show) { if (btn) btn.style.display = "none"; return; }
    if (!btn) { btn = el("button", "position:fixed;width:64px;height:64px;z-index:900;border-radius:14px;border:2px solid #ffd56a;background:#4a1670;padding:0;overflow:hidden", '<img src="./assets/recharge/banner.webp" alt="عرش الشحن" style="width:100%;height:100%;object-fit:cover;display:block">'); btn.type = "button"; btn.onclick = open; document.body.appendChild(btn); }
    btn.style.display = "block"; btn.style.left = Math.max(4, Math.min(innerWidth - 68, r.left + r.width / 2 - 32)) + "px"; btn.style.top = (r.top - 72) + "px";
  }, 800);
})();
