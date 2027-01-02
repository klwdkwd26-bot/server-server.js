/* يحوّل أي صورة متخزنة كنص (data:image) في البروفايلات لرابط Cloudinary خفيف — القديم والجديد */
const crypto = require("crypto"), zlib = require("zlib");
module.exports = function photosCdn(db, app, admin) {
  const cloud = process.env.CLOUDINARY_CLOUD, preset = process.env.CLOUDINARY_PRESET;
  const on = !!(cloud && preset);
  if (!on) console.log("[photos] التحويل متوقف: ضيف CLOUDINARY_CLOUD و CLOUDINARY_PRESET");
  /* نسخة خفيفة من البروفايلات في ذاكرة السيرفر: التطبيق ياخد منها بدل ما يحمّل من Firebase */
  const all = new Map(), boot = String(Date.now());
  let seq = 0, ready = false;
  function keep(uid, v) {
    const p = Object.assign({}, v);
    if (on) for (const k in p) if (typeof p[k] === "string" && p[k].startsWith("data:")) p[k] = "";
    all.set(uid, { s: ++seq, p });
  }
  const SIZE = { photo: 320, coverPhoto: 900 }, done = new Map(), queued = new Set();
  let chain = Promise.resolve(), count = 0;

  async function upload(data, width, still) {
    const key = width + (still ? "s" : "") + crypto.createHash("sha1").update(data).digest("hex");
    if (done.has(key)) return done.get(key);
    const r = await fetch("https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloud) + "/image/upload",
      { method: "POST", body: new URLSearchParams({ file: data, upload_preset: preset }), signal: AbortSignal.timeout(30000) });
    const j = await r.json();
    if (!j.secure_url) throw new Error((j.error && j.error.message) || "upload failed " + r.status);
    const url = j.secure_url.replace("/image/upload/", "/image/upload/" + (still ? "pg_1," : "") + "c_limit,w_" + width + ",q_auto,f_auto/");
    done.set(key, url);
    return url;
  }
  /* نستبدل بس لو القيمة بعد هي نفسها (المستخدم ما غيّرش صورته في النص) */
  const swap = (path, data, url) => db.ref(path).transaction((cur) => (cur === null || cur === data) ? (cur === null ? null : url) : undefined);

  function check(snap) {
    const v = snap.val() || {}, uid = snap.key;
    keep(uid, v);
    if (!on) return;
    for (const field of Object.keys(SIZE)) {
      const data = v[field], id = uid + "/" + field;
      if (typeof data !== "string" || !data.startsWith("data:image/") || queued.has(id)) continue;
      queued.add(id);
      chain = chain.then(async () => {
        /* المتحركة لـ VIP6+ بس، غير هكذا أول لقطة ثابتة */
        const still = field === "photo" && data.startsWith("data:image/gif") && !(Number(v.vip) >= 6 && (!v.vipExpiresAt || v.vipExpiresAt > Date.now()));
        const url = await upload(data, SIZE[field], still);
        await swap("publicProfiles/" + id, data, url);
        await swap("users/" + id, data, url);
        console.log("[photos] اتحولت " + (++count) + " — " + id);
      }).catch((e) => console.error("[photos] " + id + ": " + e.message))
        .finally(() => queued.delete(id));
    }
  }
  const ref = db.ref("publicProfiles");
  ref.on("child_added", check);
  ref.on("child_changed", check);
  ref.on("child_removed", (s) => all.set(s.key, { s: ++seq, p: null }));
  const loaded = ref.once("value").then(() => { ready = true; });

  app.get("/profiles-lite", async (req, res) => {
    try { await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer /, "")); }
    catch (e) { return res.status(401).json({ ok: false }); }
    /* السيرفر بعد صاحي: نستنى التحميل بدل ما التطبيق ينزّل كل البروفايلات بنفسه */
    if (!ready) await Promise.race([loaded.catch(() => {}), new Promise((ok) => setTimeout(ok, 20000))]);
    if (!ready) return res.status(503).json({ ok: false });
    const [b, n] = String(req.query.since || "").split("-");
    const since = b === boot ? Number(n) || 0 : 0, list = {};
    for (const [uid, x] of all) if (x.s > since && (since || x.p)) list[uid] = x.p;
    const body = JSON.stringify({ ok: true, next: boot + "-" + seq, list });
    res.set({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    if (!/gzip/.test(req.headers["accept-encoding"] || "")) return res.send(body);
    zlib.gzip(body, (err, gz) => err ? res.send(body) : res.set("Content-Encoding", "gzip").send(gz));
  });
};
