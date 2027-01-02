/* REAL VOICE — دومنة (ضد الكمبيوتر، مجانية بدون عملات). بتتفتح من قسم الألعاب (BUILTIN.domino في games.js). */
(function () {
  "use strict";
  var TARGET = 101, root = null, G = null, timer = null, score = { me: 0, bot: 0 };
  var PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  var CSS = "#rvdom{position:fixed;inset:0;z-index:9500;display:none;flex-direction:column;background:radial-gradient(circle at 50% 40%,#4b2a8a,#170b33);color:#fff;direction:rtl;font-family:inherit;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}" +
    "#rvdom.on{display:flex}#rvdom .top{display:flex;justify-content:space-between;align-items:center;padding:12px;font-weight:800}" +
    "#rvdom button{font-family:inherit;cursor:pointer}#rvdom .btn{border:0;border-radius:12px;padding:10px 18px;background:#f5b700;color:#222;font-weight:800;font-size:15px}" +
    "#rvdom .x{background:rgba(255,255,255,.15);border:0;color:#fff;border-radius:50%;width:36px;height:36px;font-size:18px}" +
    "#rvdom .bot{text-align:center;font-size:13px;opacity:.85}#rvdom .board{flex:1;min-height:0;overflow:auto;display:flex;margin:8px;padding:8px;border-radius:18px;background:rgba(0,0,0,.28)}" +
    "#rvdom .chain{margin:auto;display:flex;flex-wrap:wrap;direction:ltr;justify-content:center;align-items:center;gap:2px}" +
    "#rvdom .msg{text-align:center;min-height:24px;font-weight:700;padding:4px 10px}#rvdom .acts{display:flex;gap:10px;justify-content:center;min-height:46px;align-items:center}" +
    "#rvdom .hand{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:10px;max-height:34vh;overflow:auto;direction:ltr}" +
    "#rvdom .t{display:inline-flex;flex-direction:column;background:#fffaf0;border:0;border-radius:7px;padding:2px;box-shadow:0 3px 0 #b9ad93}" +
    "#rvdom .t.h{flex-direction:row}#rvdom .f{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:var(--s);height:var(--s);padding:2px;box-sizing:border-box}" +
    "#rvdom .t .f+.f{border-top:2px solid #8a7f6a}#rvdom .t.h .f+.f{border-top:0;border-left:2px solid #8a7f6a}" +
    "#rvdom .f i{width:70%;height:70%;margin:auto;border-radius:50%}#rvdom .f i.p{background:#1b1430}" +
    "#rvdom .hand .t{--s:34px}#rvdom .hand .t:disabled{opacity:.45}#rvdom .hand .t.can{box-shadow:0 0 0 3px #f5b700;transform:translateY(-4px)}#rvdom .hand .t.sel{box-shadow:0 0 0 4px #39e58c}#rvdom .chain .t{--s:22px}";

  function el(q) { return root.querySelector(q); }
  function face(n) { var h = ""; for (var i = 0; i < 9; i++) h += "<i" + (PIPS[n].indexOf(i) >= 0 ? ' class="p"' : "") + "></i>"; return '<span class="f">' + h + "</span>"; }
  function tile(t, horiz) { return '<span class="t' + (horiz ? " h" : "") + '">' + face(t[0]) + face(t[1]) + "</span>"; }
  function sum(h) { return h.reduce(function (s, t) { return s + t[0] + t[1]; }, 0); }
  function ends() { return G.chain.length ? [G.chain[0][0], G.chain[G.chain.length - 1][1]] : null; }
  function sides(t) {
    var e = ends(); if (!e) return ["R"];
    var r = []; if (t[0] === e[0] || t[1] === e[0]) r.push("L"); if (t[0] === e[1] || t[1] === e[1]) r.push("R");
    return r;
  }
  function canPlay(h) { return h.some(function (t) { return sides(t).length; }); }
  function place(hand, i, side) {
    var t = hand.splice(i, 1)[0], e = ends();
    if (!e) G.chain.push(t);
    else if (side === "L") G.chain.unshift(t[1] === e[0] ? t : [t[1], t[0]]);
    else G.chain.push(t[0] === e[1] ? t : [t[1], t[0]]);
    G.passes = 0; G.sel = -1;
  }
  function later(fn) { clearTimeout(timer); timer = setTimeout(fn, 800); }

  function newRound() {
    clearTimeout(timer);
    var d = [], a, b;
    for (a = 0; a <= 6; a++) for (b = a; b <= 6; b++) d.push([a, b]);
    for (a = d.length - 1; a > 0; a--) { b = Math.floor(Math.random() * (a + 1)); var x = d[a]; d[a] = d[b]; d[b] = x; }
    G = { me: d.splice(0, 7), bot: d.splice(0, 7), stock: d, chain: [], passes: 0, sel: -1, turn: "me", over: false, msg: "دورك — ابدأ بأي حجر" };
    /* صاحب أكبر دبل بيبدأ */
    for (var n = 6; n >= 0; n--) {
      var has = function (t) { return t[0] === n && t[1] === n; };
      if (G.me.some(has)) break;
      if (G.bot.some(has)) { G.turn = "bot"; G.msg = "الكمبيوتر هيبدأ"; later(botMove); break; }
    }
    render();
  }
  function endRound(winner, why) {
    G.over = true; clearTimeout(timer);
    var pts = winner ? sum(winner === "me" ? G.bot : G.me) : 0;
    if (winner) score[winner] += pts;
    G.msg = why + (winner ? (winner === "me" ? " — كسبت الجولة +" : " — الكمبيوتر كسب الجولة +") + pts : " — تعادل");
    if (score.me >= TARGET || score.bot >= TARGET) { G.msg += score.me > score.bot ? " 🏆 تهانينا كسبت الماتش!" : " — الكمبيوتر كسب الماتش"; G.match = true; }
    render();
  }
  function after(who) {
    if (!G[who].length) return endRound(who, "الحجارة خلصت");
    G.turn = who === "me" ? "bot" : "me";
    G.msg = G.turn === "me" ? "دورك" : "الكمبيوتر بيفكر...";
    if (G.turn === "bot") later(botMove);
    render();
  }
  function pass(who) {
    G.passes++;
    if (G.passes >= 2) { var m = sum(G.me), b = sum(G.bot); return endRound(m === b ? null : (m < b ? "me" : "bot"), "اللعبة قفلت"); }
    G.turn = who === "me" ? "bot" : "me";
    G.msg = who === "me" ? "عديت دورك" : "الكمبيوتر عدّى — دورك";
    if (G.turn === "bot") later(botMove);
    render();
  }
  function botMove() {
    if (!G || G.over) return;
    while (!canPlay(G.bot) && G.stock.length) G.bot.push(G.stock.pop());
    var best = -1, val = -1;
    G.bot.forEach(function (t, i) { var v = t[0] + t[1] + (t[0] === t[1] ? 10 : 0); if (sides(t).length && v > val) { val = v; best = i; } });
    if (best < 0) return pass("bot");
    place(G.bot, best, sides(G.bot[best])[0]); after("bot");
  }
  function tapTile(i) {
    if (G.over || G.turn !== "me") return;
    var s = sides(G.me[i]), e = ends(); if (!s.length) return;
    if (s.length === 2 && e[0] !== e[1]) { G.sel = i; G.msg = "تحطه أين؟"; return render(); }
    place(G.me, i, s[s.length - 1]); after("me");
  }
  function render() {
    var mine = !G.over && G.turn === "me", playable = canPlay(G.me), e = ends();
    el(".sc").textContent = "أنت " + score.me + " : " + score.bot + " الكمبيوتر";
    el(".bot").textContent = "حجارة الكمبيوتر: " + G.bot.length + " • المسحوبات: " + G.stock.length;
    el(".chain").innerHTML = G.chain.map(function (t) { return tile(t, t[0] !== t[1]); }).join("");
    el(".msg").textContent = G.msg;
    var acts = "";
    if (G.over) acts = '<button class="btn" data-a="next">' + (G.match ? "ماتش جديد" : "الجولة الجاية") + "</button>";
    else if (mine && G.sel >= 0) acts = '<button class="btn" data-a="L">◀ شمال (' + e[0] + ')</button><button class="btn" data-a="R">يمين (' + e[1] + ") ▶</button>";
    else if (mine && !playable) acts = G.stock.length ? '<button class="btn" data-a="draw">اسحب حجر</button>' : '<button class="btn" data-a="pass">عدّي</button>';
    el(".acts").innerHTML = acts;
    el(".hand").innerHTML = G.me.map(function (t, i) {
      var ok = mine && sides(t).length;
      return '<button type="button" class="t' + (ok ? " can" : "") + (G.sel === i ? " sel" : "") + '" data-i="' + i + '"' + (ok ? "" : " disabled") + ">" + face(t[0]) + face(t[1]) + "</button>";
    }).join("");
  }
  function build() {
    var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
    root = document.createElement("div"); root.id = "rvdom";
    root.innerHTML = '<div class="top"><span>🁫 دومنة</span><span class="sc"></span><button type="button" class="x" data-a="close">✕</button></div><div class="bot"></div><div class="board"><div class="chain"></div></div><div class="msg"></div><div class="acts"></div><div class="hand"></div>';
    document.body.appendChild(root);
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-i]"); if (t) return tapTile(+t.getAttribute("data-i"));
      var b = ev.target.closest("[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "close") return close();
      if (a === "next") { if (G.match) score = { me: 0, bot: 0 }; return newRound(); }
      if (G.over || G.turn !== "me") return;
      if (a === "draw") { G.me.push(G.stock.pop()); G.msg = canPlay(G.me) ? "دورك" : "بعد لا يوجد حجر مناسب"; return render(); }
      if (a === "pass") return pass("me");
      if (G.sel >= 0) { place(G.me, G.sel, a); after("me"); }
    });
  }
  function open() {
    if (!root) build();
    root.classList.add("on");
    if (!G) newRound(); else { render(); if (!G.over && G.turn === "bot") later(botMove); }
  }
  function close() {
    if (!root || !root.classList.contains("on")) return false;
    clearTimeout(timer); root.classList.remove("on"); return true;
  }
  window.RVDomino = { open: open, close: close };
})();
