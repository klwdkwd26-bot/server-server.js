(function () {
  var API = "https://real-voice-vercel-production.up.railway.app/admin/envelope/";
  var box = document.createElement("details"); box.style.cssText = "margin:16px;padding:12px;border:1px solid #c9a227;border-radius:12px;direction:rtl";
  box.innerHTML = "<summary><b>🧧 RED ENVELOPES</b></summary><div></div>";
  document.body.appendChild(box);
  var body = box.lastChild;
  var L = { enabled: "تشغيل (true/false)", who: "المرسلين (all / mods / admins)", min: "أقل مبلغ", max: "أعلى مبلغ", minCount: "أقل عدد", maxCount: "أعلى عدد (= الفائزين)", minShare: "أقل جائزة", maxShare: "أعلى جائزة", delay: "العد التنازلي (ثانية)", duration: "مدة نزول المغلفات (ثانية)", jackpot: "نسبة الجائزة النادرة %", royalMin: "أقل مبلغ للملكي", rooms: "الغرف المسموحة (فارغ = الكل)" };
  async function call(path, data) {
    var t = await firebase.auth().currentUser.getIdToken();
    var r = await (await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify(data || {}) })).json();
    if (!r.ok) alert(r.error);
    return r;
  }
  function el(tag, text, parent) { var e = document.createElement(tag); e.textContent = text; parent.appendChild(e); return e; }
  async function load() {
    var r = await call("get"); if (!r.ok) return;
    body.textContent = ""; var inputs = {};
    Object.keys(L).forEach(function (k) { var row = el("label", L[k] + " ", body); row.style.display = "block"; inputs[k] = el("input", "", row); inputs[k].value = r.settings[k]; });
    el("button", "حفظ", body).onclick = async function () { var d = {}; for (var k in inputs) d[k] = inputs[k].value; if ((await call("save", d)).ok) alert("تم الحفظ"); };
    r.list.forEach(function (x) {
      var wins = Object.keys(x.claims).map(function (u) { return u + ": " + x.claims[u]; }).join(" | ");
      var p = el("p", new Date(x.openAt).toLocaleString("ar-EG") + " — " + x.name + " — " + x.total + "/" + x.count + " — غرفة " + x.roomId + " — " + wins, body);
      if (!x.closed) el("button", "إلغاء واسترجاع", p).onclick = async function () { await call("cancel", { id: x.id }); load(); };
    });
  }
  box.addEventListener("toggle", function () { if (box.open) load(); });
})();
