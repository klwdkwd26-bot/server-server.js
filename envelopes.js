(function () {
  var room = null, ref = null, items = {}, offset = 0, seen = {};
  var css = document.createElement("style");
  css.textContent = "#env-layer{position:fixed;inset:0;pointer-events:none;z-index:900}.env{position:absolute;pointer-events:auto;width:58px;height:74px;border:3px solid #ffd45a;border-radius:10px;background:linear-gradient(#ff4b4b,#a80018);box-shadow:0 0 18px #ffcc4d;color:#ffe58a;font-size:28px;animation:envf 2s ease-in-out infinite alternate}.env.royal{background:linear-gradient(#8a3df0,#3a0a78)}@keyframes envf{to{transform:translateY(-18px) rotate(6deg)}}.env-card{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);width:240px;padding:18px;border:3px solid #ffd45a;border-radius:18px;background:linear-gradient(#d51d2e,#6d0012);color:#fff;text-align:center;direction:rtl;pointer-events:auto;z-index:901}.env-card img{width:56px;height:56px;border-radius:50%}.env-card input,.env-card select,.env-card button{width:100%;margin-top:8px;padding:9px;border-radius:9px;border:0;box-sizing:border-box}";
  document.head.appendChild(css);
  var layer = document.createElement("div"); layer.id = "env-layer"; document.body.appendChild(layer);
  function el(tag, cls, text, parent) { var e = document.createElement(tag); e.className = cls; e.textContent = text || ""; if (parent) parent.appendChild(e); return e; }
  function card(ms) { var c = el("div", "env-card", "", document.body); if (ms) setTimeout(function () { c.remove(); }, ms); return c; }
  function announce(v) {
    var c = card(4000);
    if (v.avatar) el("img", "", "", c).src = v.avatar;
    el("h3", "", "🎁 " + v.name + " أرسل مغلف " + ({ lucky: "حظ", royal: "ملكي" }[v.type] || ""), c);
    el("div", "", v.total + " عملة • " + v.count + " فائز", c);
  }
  function open(id) {
    window.RV.api("envelope/open", { id: id }).then(function (r) {
      var c = card(2500);
      el("h2", "", r.ok ? "✨🎉 مبروك! " + r.amount + " عملة 🎉✨" : r.error, c);
    });
  }
  function watch(id) {
    if (ref) ref.off();
    room = id; items = {}; layer.textContent = ""; ref = null;
    var db = window.RV.db();
    if (!id || !db) { room = null; return; }
    db.ref(".info/serverTimeOffset").once("value", function (s) { offset = s.val() || 0; });
    ref = db.ref("envelopes/" + id).limitToLast(5);
    ref.on("value", function (s) {
      var next = s.val() || {};
      Object.keys(next).forEach(function (k) {
        var v = next[k], old = items[k];
        if (v.status === "active" && !old && !seen[k]) { seen[k] = 1; announce(v); }
        if (old) Object.keys(v.winners || {}).forEach(function (u) {
          if (!(old.winners || {})[u]) el("h3", "", "🎉 " + v.winners[u].name + " حصل على " + v.winners[u].amount, card(2500));
        });
        if (old && old.status === "active" && v.status === "ended") el("h3", "", "انتهت فعالية المغلف، شكراً لجميع المشاركين", card(3000));
      });
      items = next; draw();
    });
  }
  function draw() {
    var now = Date.now() + offset;
    var id = Object.keys(items).filter(function (k) { return items[k].status === "active" && items[k].endAt > now; })[0];
    if (!id) { layer.textContent = ""; return; }
    var v = items[id], left = v.count - Object.keys(v.winners || {}).length;
    var wait = Math.ceil((v.openAt - now) / 1000);
    var key = id + (wait > 0 ? "w" : "o" + left);
    if (layer.dataset.key !== key || !layer.firstChild) {
      layer.textContent = ""; layer.dataset.key = key;
      if (wait > 0) { var b = el("button", "env " + v.type, "", layer); b.style.cssText = "left:8px;top:30%"; }
      else for (var i = 0; i < Math.min(6, left); i++) {
        var e = el("button", "env " + v.type, "🪙", layer);
        e.style.left = (i % 2 ? 80 : 3) + Math.random() * 3 + "%"; e.style.top = 24 + i * 8 + "%";
        e.onclick = open.bind(null, id);
      }
    }
    if (wait > 0) layer.firstChild.textContent = wait;
  }
  function form() {
    var c = card();
    el("h3", "", "🧧 إرسال مغلف", c);
    var type = el("select", "", "", c);
    [["normal", "عادي"], ["lucky", "حظ"], ["royal", "ملكي"]].forEach(function (t) { el("option", "", t[1], type).value = t[0]; });
    var total = el("input", "", "", c), count = el("input", "", "", c);
    total.type = count.type = "number"; total.placeholder = "المبلغ الإجمالي"; count.placeholder = "عدد المغلفات";
    var send = el("button", "", "إرسال", c), requestId = Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    el("button", "", "إغلاق", c).onclick = function () { c.remove(); };
    send.onclick = function () {
      send.disabled = true;
      window.RV.api("envelope/send", { roomId: window.RV.roomId(), type: type.value, total: +total.value, count: +count.value, requestId: requestId })
        .then(function (r) { if (r.ok) c.remove(); else { send.disabled = false; alert(r.error); } });
    };
  }
  var anchor = document.getElementById("room-hearts-reset");
  if (anchor) { var btn = el("button", "room-tool-pill", "🧧 مغلفات"); btn.type = "button"; btn.onclick = form; anchor.parentNode.insertBefore(btn, anchor); }
  setInterval(function () {
    if (!window.RV) return;
    var id = window.RV.roomId() || null;
    if (id !== room) watch(id); else draw();
  }, 500);
})();
