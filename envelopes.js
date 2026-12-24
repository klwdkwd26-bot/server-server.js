(function () {
  var room = null, ref = null, items = {}, offset = 0;
  var cur = null;                 /* المغلف اللي شغال دلوقتي في الغرفة */
  var done = {};                  /* مغلفات خلص عرضها */
  var live = [], closedBar = {}, lastPoll = 0;
  var RAIN_MAX = 40, FINAL = 4;

  var css = document.createElement("style");
  css.textContent = [
    "#env-layer,#env-rain{position:fixed;inset:0;pointer-events:none;direction:rtl}",
    "#env-layer{z-index:12000}#env-rain{z-index:11990;overflow:hidden}",
    "#env-layer.dim{background:rgba(0,0,0,.5);pointer-events:auto}",
    ".env-big{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);width:min(72vw,300px);height:min(104vw,430px);max-height:68vh;border-radius:16px;background:#e2593f;overflow:hidden;color:#ffe3b0;text-align:center;pointer-events:auto;box-shadow:0 12px 40px #0008;animation:envin .35s ease-out}",
    "@keyframes envin{from{transform:translate(-50%,-50%) scale(.6);opacity:0}}",
    ".env-flap{position:absolute;left:-20%;right:-20%;top:62%;bottom:-30%;border-radius:50% 50% 0 0/16% 16% 0 0;border-top:4px solid #ffc34d;background:#dc5139}",
    ".env-coin{position:absolute;left:50%;top:80%;transform:translate(-50%,-50%);width:84px;height:84px;border-radius:50%;background:#efd19c;color:#b0764a;display:grid;place-items:center;font:900 26px RVFancy,sans-serif;z-index:1}",
    ".env-who{margin-top:44px;font-size:17px;display:flex;gap:8px;justify-content:center;align-items:center}.env-who img{width:30px;height:30px;border-radius:50%;object-fit:cover}",
    ".env-sum{margin-top:10px;font-size:19px}.env-num{margin-top:12px;font-size:52px;font-weight:900}.env-num small{font-size:15px}",
    ".env-list{position:relative;z-index:2;margin:10px 14px;max-height:24%;overflow:auto;font-size:13px;color:#fff}.env-list div{display:flex;justify-content:space-between;padding:3px 0}",
    ".env-x{position:absolute;left:50%;bottom:8vh;transform:translateX(-50%);width:44px;height:44px;border-radius:50%;border:2px solid #f3d6a2;background:#0006;color:#f3d6a2;font-size:20px;pointer-events:auto}",
    ".env-title{position:absolute;left:0;right:0;top:22%;text-align:center;font-size:32px;font-weight:900;color:#fff;text-shadow:0 0 10px #ff2a00,0 3px 0 #b3120a}",
    ".env-count{position:absolute;left:0;right:0;top:36%;text-align:center;font:900 180px RVFancy,sans-serif;color:#ffc23d;text-shadow:0 6px 0 #b35a00,0 0 30px #ffb300;animation:envpop 1s ease-out}",
    "@keyframes envpop{from{transform:scale(1.8);opacity:0}30%{opacity:1}}",
    ".env-drop{position:absolute;top:-90px;width:48px;height:62px;border:0;padding:0;border-radius:6px;background:linear-gradient(#ff5a50,#e02a2a);box-shadow:0 4px 10px #0006;pointer-events:auto;touch-action:none;animation:envfall linear forwards}",
    ".env-drop:before{content:'';position:absolute;left:12px;top:19px;width:24px;height:24px;border-radius:50%;background:radial-gradient(#fff3b0,#ffc321)}",
    ".env-drop:after{content:'';position:absolute;left:19px;top:26px;width:10px;height:10px;background:#e8932a}",
    ".env-drop.royal{background:linear-gradient(#9b55f5,#4a128f)}",
    "@keyframes envfall{to{transform:translateY(calc(100vh + 180px)) rotate(var(--r))}}",
    ".env-pop{position:absolute;transform:translate(-50%,-50%);font-size:34px;animation:envpopout .5s ease-out forwards}@keyframes envpopout{to{transform:translate(-50%,-120%) scale(1.6);opacity:0}}",
    ".env-chip{position:absolute;left:10px;top:30%;width:54px;height:68px;border:2px solid #ffc34d;border-radius:10px;background:#e2593f;color:#fff;font:900 15px RVFancy,sans-serif;pointer-events:auto}",
    "#env-bar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:12010;display:none;align-items:center;gap:8px;padding:8px 10px;border-radius:18px;background:linear-gradient(90deg,#ff7a1a,#e2362f);border:1px solid #ffd27a;color:#fff;font-size:13px;font-weight:800;direction:rtl;box-shadow:0 6px 18px #0007}",
    "#env-bar span{flex:1;line-height:1.5}#env-bar button{border:0;border-radius:99px;padding:5px 14px;background:#ffe27a;color:#8a2a00;font:900 13px inherit}#env-bar button.x{background:none;color:#fff;padding:4px 6px}",
    ".env-form{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);width:250px;padding:18px;border:3px solid #ffd45a;border-radius:18px;background:linear-gradient(#d51d2e,#6d0012);color:#fff;text-align:center;pointer-events:auto}.env-form input,.env-form select,.env-form button{width:100%;margin-top:8px;padding:9px;border-radius:9px;border:0;box-sizing:border-box}"
  ].join("");
  document.head.appendChild(css);

  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text == null ? "" : text; if (parent) parent.appendChild(e); return e; }
  function root(id) { var d = el("div", "", "", document.body); d.id = id; return d; }
  var rain = root("env-rain"), layer = root("env-layer"), bar = root("env-bar"), formBox = null;
  function now() { return Date.now() + offset; }
  function clean(msg) { return String(msg || "").replace(/\s*\[Vercel.*$/, ""); }

  function screen(key, dim, build) {
    if (layer.dataset.key === key) return;
    layer.dataset.key = key; layer.textContent = ""; layer.className = dim ? "dim" : "";
    if (build) build();
  }
  function bigCard() { var c = el("div", "env-big", "", layer); el("div", "env-flap", "", c); return c; }
  function closeBtn(fn) { el("button", "env-x", "✕", layer).onclick = fn; }

  function reset() { cur = null; rain.textContent = ""; screen("", false); }

  /* ====== 1) كارت العد ====== */
  function showWait(left) {
    var v = cur.v;
    if (cur.hidden) {
      screen(cur.id + "chip", false, function () { el("button", "env-chip", "", layer).onclick = function () { cur.hidden = false; }; });
      layer.firstChild.textContent = "🧧 " + left;
      return;
    }
    screen(cur.id + "wait", true, function () {
      var c = bigCard(), who = el("div", "env-who", "", c);
      if (v.avatar) el("img", "", "", who).src = v.avatar;
      el("span", "", v.name, who);
      el("div", "env-sum", v.total + " ذهب", c);
      el("div", "env-coin", "", c);
      closeBtn(function () { cur.hidden = true; });
    });
    layer.querySelector(".env-coin").textContent = left + "s";
  }
  /* ====== 2) آخر ثواني ====== */
  function showFinal(left) {
    screen(cur.id + "f" + left, true, function () {
      el("div", "env-title", "ستصل المغلفات الحمراء", layer);
      el("div", "env-count", left, layer);
    });
  }
  /* ====== 3) نزول المغلفات ====== */
  function spawn() {
    if (!cur || cur.phase !== "rain" || rain.querySelectorAll(".env-drop").length >= RAIN_MAX) return;
    var b = el("button", "env-drop " + cur.v.type, "", rain);
    b.type = "button";
    b.style.left = Math.random() * Math.max(0, window.innerWidth - 52) + "px";
    b.style.setProperty("--r", (Math.random() * 50 - 25) + "deg");
    b.style.animationDuration = (2.4 + Math.random() * 1.8) + "s";
    b.onanimationend = function () { b.remove(); };
    b.onpointerdown = function (ev) {
      ev.preventDefault();
      var p = el("div", "env-pop", "✨", rain); p.style.left = ev.clientX + "px"; p.style.top = ev.clientY + "px";
      setTimeout(function () { p.remove(); }, 500);
      b.remove(); claim(cur);
    };
  }
  setInterval(spawn, 220);

  /* كل مستخدم له نصيب واحد؛ السيرفر هو اللي بيحدده */
  function claim(c) {
    if (!c || c.pending || c.amount != null || c.error) return;
    c.pending = true;
    window.RV.api("envelope/open", { id: c.id }).then(function (r) {
      c.pending = false;
      if (r.ok) c.amount = r.amount;
      else if (!r.network && clean(r.error).indexOf("استنى") < 0) c.error = clean(r.error);
    }, function () { c.pending = false; });
  }
  /* ====== 4) النتيجة ====== */
  function showResult() {
    var c = cur;
    rain.textContent = "";
    if (c.pending || now() < c.v.endAt + 1500) {
      screen(c.id + "calc", true, function () { var k = bigCard(); el("div", "env-who", "جاري الإحصاء...", k); el("div", "env-coin", "🧧", k); });
      return;
    }
    var winners = (items[c.id] && items[c.id].winners) || {};
    screen(c.id + "res" + Object.keys(winners).length, true, function () {
      var k = bigCard();
      if (c.amount != null) {
        el("div", "env-who", "تهانينا حصلت على", k);
        el("small", "", " ذهب", el("div", "env-num", c.amount, k));
      } else el("div", "env-who", c.error || "حظ أوفر المرة الجاية", k);
      var list = el("div", "env-list", "", k);
      Object.keys(winners).map(function (u) { return winners[u]; }).sort(function (a, b) { return b.amount - a.amount; }).forEach(function (w) {
        var row = el("div", "", "", list); el("span", "", w.name, row); el("b", "", w.amount + " ذهب", row);
      });
      closeBtn(finish);
    });
    if (now() > c.v.endAt + 10000) finish();
  }
  function finish() { if (cur) done[cur.id] = 1; reset(); }

  function tick() {
    var t = now();
    if (!cur) {
      var id = Object.keys(items).filter(function (k) { var v = items[k]; return !done[k] && v.endAt > t && (v.status === "active" || v.openAt <= t); })
        .sort(function (a, b) { return items[a].openAt - items[b].openAt; })[0];
      if (!id) return;
      cur = { id: id, v: items[id] };
    }
    var v = cur.v = items[cur.id] || cur.v;
    if (t < v.openAt) {
      if (v.status !== "active") return finish();        /* اتلغى من الإدارة */
      var left = Math.ceil((v.openAt - t) / 1000);
      cur.phase = "wait";
      if (left > FINAL) showWait(left); else showFinal(left);
    } else if (t < v.endAt) {
      cur.phase = "rain"; screen(cur.id + "rain", false);
    } else { cur.phase = "result"; showResult(); }
  }

  function watch(id) {
    if (ref) ref.off();
    ref = null; items = {}; reset();
    if (formBox) { formBox.remove(); formBox = null; }
    var db = window.RV.db();
    if (!id || !db) { room = null; return; }
    room = id;
    db.ref(".info/serverTimeOffset").once("value", function (s) { offset = s.val() || 0; });
    /* الترتيب بوقت الانتهاء، مش بالمفتاح، عشان أحدث المغلفات هي اللي تيجي */
    ref = db.ref("envelopes/" + id).orderByChild("endAt").limitToLast(5);
    ref.on("value", function (s) { items = s.val() || {}; });
  }

  /* ====== الشريط العلوي لكل المستخدمين ====== */
  function poll() {
    if (document.hidden || !window.RV.db() || Date.now() - lastPoll < 8000) return;
    lastPoll = Date.now();
    window.RV.api("envelope/live", {}).then(function (r) { if (r.ok) { live = r.list; offset = r.now - Date.now(); } });
  }
  function drawBar() {
    var t = now(), here = window.RV.roomId();
    var x = live.filter(function (e) { return e.endAt > t && e.roomId !== here && !closedBar[e.id]; })[0];
    if (!x || !window.RV.db()) { bar.style.display = "none"; bar.dataset.id = ""; return; }
    if (bar.dataset.id !== x.id) {
      bar.dataset.id = x.id; bar.textContent = "";
      el("span", "", "", bar);
      el("button", "", "دخول", bar).onclick = function () { closedBar[x.id] = 1; window.RV.open(x.roomId); };
      el("button", "x", "✕", bar).onclick = function () { closedBar[x.id] = 1; };
    }
    var left = Math.ceil((x.openAt - t) / 1000);
    bar.firstChild.textContent = "🧧 " + x.name + " أرسل " + x.total + " ذهب في " + x.roomName + (left > 0 ? " • بعد " + left + "s" : " • المغلفات بتنزل!");
    bar.style.display = "flex";
  }

  /* ====== نموذج الإرسال ====== */
  function form() {
    if (formBox) formBox.remove();
    var c = formBox = el("div", "env-form", "", root("env-form-wrap"));
    var wrap = c.parentNode; wrap.style.cssText = "position:fixed;inset:0;z-index:12020;background:#0008;direction:rtl";
    formBox = wrap;
    el("h3", "", "🧧 إرسال مغلف", c);
    var type = el("select", "", "", c);
    [["normal", "عادي"], ["lucky", "حظ"], ["royal", "ملكي"]].forEach(function (t) { el("option", "", t[1], type).value = t[0]; });
    var total = el("input", "", "", c), count = el("input", "", "", c);
    total.type = count.type = "number"; total.placeholder = "المبلغ الإجمالي"; count.placeholder = "عدد الفائزين";
    var send = el("button", "", "إرسال", c), requestId = Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    el("button", "", "إغلاق", c).onclick = function () { wrap.remove(); };
    send.onclick = function () {
      send.disabled = true;
      window.RV.api("envelope/send", { roomId: window.RV.roomId(), type: type.value, total: +total.value, count: +count.value, requestId: requestId })
        .then(function (r) { if (r.ok) wrap.remove(); else { send.disabled = false; alert(clean(r.error)); } });
    };
  }
  var anchor = document.getElementById("room-hearts-reset");
  if (anchor) { var btn = el("button", "room-tool-pill", "🧧 مغلفات"); btn.type = "button"; btn.onclick = form; anchor.parentNode.insertBefore(btn, anchor); }

  setInterval(function () {
    if (!window.RV) return;
    var id = window.RV.roomId() || null;
    if (id !== room) watch(id);
    tick(); poll(); drawBar();
  }, 250);
})();
