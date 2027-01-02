const crypto = require("crypto");
module.exports = ({ app, db, auth, adminOnly, readWallet, patchWallet }) => {
  const DEF = { enabled: true, who: "all", min: 1000, max: 1000000, minCount: 1, maxCount: 50, minShare: 10, maxShare: 1000000, delay: 50, duration: 12, jackpot: 10, royalMin: 100000, rooms: "" };
  const GRACE = 3000; /* مهلة للضغطات الذي اتأخرت في الشبكة */
  const val = async (p) => (await db.ref(p).once("value")).val();
  const settings = async () => Object.assign({}, DEF, await val("envelopeSettings"));
  const fail = (m) => { throw Object.assign(new Error(m), { user: true }); };
  const route = (path, mws, fn) => app.post(path, ...mws, async (req, res) => {
    try { res.json(Object.assign({ ok: true }, await fn(req.body || {}, req.uid))); }
    catch (e) { if (!e.user) console.error("[envelope]", e); res.status(e.user ? 400 : 500).json({ ok: false, error: e.user ? e.message : "حصل خطأ، حاول مرة أخرى" }); }
  });
  /* علامة كل حركة في مكان السيرفر بس الذي يكتب فيه، فالمستخدم ما يقدرش يمسحها ويقبض آخر */
  const mark = (key, uid) => db.ref("envelopeTransactions/" + key + "_" + uid);
  async function move(uid, amount, key) {
    const m = mark(key, uid);
    const lock = await m.transaction((x) => (x ? undefined : { uid, amount, at: Date.now(), done: false }));
    if (!lock.committed) return (lock.snapshot.val() || {}).done === true;
    let ok = true;
    const r = await db.ref("economy/wallets/" + uid).transaction((w) => {
      ok = true;
      const cur = readWallet(w);
      if (amount < 0 && cur.balance < -amount) { ok = false; return w === null ? null : undefined; }
      return patchWallet(w, { balance: cur.balance + amount });
    });
    if (ok && r.committed) { await m.update({ done: true }); return true; }
    await m.remove();
    return false;
  }
  function split(total, n, lo, hi, jackpot) {
    const a = Array(n).fill(lo); let left = total - lo * n;
    if (jackpot) { const j = Math.min(hi - lo, Math.floor(left / 2)); a[0] += j; left -= j; }
    while (left > 0) {
      const free = a.map((v, i) => i).filter((i) => a[i] < hi);
      const i = free[crypto.randomInt(free.length)];
      const add = Math.min(left, hi - a[i], 1 + crypto.randomInt(Math.max(1, Math.ceil(2 * left / n))));
      a[i] += add; left -= add;
    }
    for (let i = n - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  route("/envelope/send", [auth], async (b, uid) => {
    const s = await settings();
    const total = Number(b.total), count = Number(b.count), roomId = String(b.roomId || ""), rid = String(b.requestId || "");
    const type = ["normal", "lucky", "royal"].includes(b.type) ? b.type : "normal";
    if (!/^[\w-]{1,80}$/.test(roomId) || !/^[\w-]{8,40}$/.test(rid)) fail("طلب غير صالح");
    const id = uid + "_" + rid;
    if (await val(`envelopes/${roomId}/${id}`)) return { id };
    const [room, user] = await Promise.all([val("rooms/" + roomId), val("users/" + uid)]);
    const allowed = String(s.rooms).split(",").map((x) => x.trim()).filter(Boolean);
    if (!s.enabled) fail("المغلفات متوقفة حالياً");
    if (!room || (allowed.length && !allowed.includes(roomId))) fail("المغلفات غير متاحة في الغرفة هذه");
    const isAdmin = user && user.isAdmin === true;
    const isMod = room.owner === uid || Object.values(room.mods || {}).includes(uid);
    if (Object.values(room.bans || {}).includes(uid) || (s.who === "admins" && !isAdmin) || (s.who === "mods" && !isMod && !isAdmin)) fail("غير مسموح لك بإرسال مغلف");
    if (!Number.isInteger(total) || !Number.isInteger(count) || total < s.min || total > s.max || count < Math.max(1, s.minCount) || count > Math.min(200, s.maxCount)) fail(`المبلغ من ${s.min} إلى ${s.max} والعدد من ${s.minCount} إلى ${s.maxCount}`);
    if (total < count * s.minShare || total > count * s.maxShare) fail("المبلغ لا يناسب عدد المغلفات");
    if (type === "royal" && total < s.royalMin) fail("المغلف الملكي يبدأ من " + s.royalMin);
    const openAt = Date.now() + s.delay * 1000, endAt = openAt + s.duration * 1000;
    const shares = split(total, count, Math.max(1, s.minShare), s.maxShare, type === "lucky" && crypto.randomInt(100) < s.jackpot);
    const meta = { roomId, roomName: String(room.name || "REAL VOICE").slice(0, 40), sender: uid, name: (user && user.name) || "مستخدم", avatar: (user && (user.avatar || user.photo)) || "", type, total, count, openAt, endAt };
    const st = await db.ref("envelopeState/" + id).transaction((x) => x || { meta, shares });
    const m = st.snapshot.val().meta;
    if (!(await move(uid, -m.total, id + "_send"))) { await db.ref("envelopeState/" + id).remove(); fail("رصيدك غير كافي"); }
    await db.ref().update({ [`envelopes/${m.roomId}/${id}`]: Object.assign({ status: "active" }, m), ["envelopeActive/" + id]: m.roomId });
    return { id };
  });

  route("/envelope/open", [auth], async (b, uid) => {
    const id = String(b.id || "");
    if (!/^[\w-]+$/.test(id)) fail("طلب غير صالح");
    if (!(await val("envelopeActive/" + id))) fail("انتهى المغلف");
    let why = "";
    const r = await db.ref("envelopeState/" + id).transaction((x) => {
      why = "";
      if (!x) return x;
      const claims = x.claims || {}, n = Object.keys(claims).length;
      if (x.closed || Date.now() > x.meta.endAt + GRACE) why = "انتهى المغلف";
      else if (Date.now() < x.meta.openAt) why = "انتظر العد التنازلي";
      else if (claims[uid] == null && n >= x.shares.length) why = "المغلفات خلصت";
      if (why) return;
      if (claims[uid] == null) x.claims = Object.assign(claims, { [uid]: x.shares[n] });
      return x;
    });
    const x = r.snapshot.val();
    if (why || !r.committed || !x) fail(why || "المغلف غير موجود");
    const amount = x.claims[uid];
    await move(uid, amount, id + "_win");
    const u = (await val("users/" + uid)) || {};
    await db.ref(`envelopes/${x.meta.roomId}/${id}/winners/${uid}`).set({ name: u.name || "مستخدم", avatar: u.avatar || u.photo || "", amount });
    return { amount };
  });

  async function settle(id, force) {
    const r = await db.ref("envelopeState/" + id).transaction((x) => {
      if (!x) return x;
      if (!force && Date.now() <= x.meta.endAt + GRACE && Object.keys(x.claims || {}).length < x.shares.length) return;
      x.closed = true; return x;
    });
    const x = r.snapshot.val();
    if (!r.committed || !x) return;
    if (!(await mark(id + "_send", x.meta.sender).child("done").once("value")).val()) return;
    const claims = x.claims || {};
    for (const [u, amount] of Object.entries(claims)) await move(u, amount, id + "_win");
    const rest = x.meta.total - Object.values(claims).reduce((a, c) => a + c, 0);
    if (rest > 0) await move(x.meta.sender, rest, id + "_refund");
    await db.ref().update({ [`envelopes/${x.meta.roomId}/${id}/status`]: "ended", ["envelopeActive/" + id]: null });
  }
  setInterval(async () => {
    try { for (const id of Object.keys((await val("envelopeActive")) || {})) await settle(id); }
    catch (e) { console.error("[envelope sweep]", e.message); }
  }, 10000);

  /* المغلفات الشغالة في كل الغرف (للشريط العلوي). كاش 3 ثواني لكي كثرة المستخدمين ما تضغطش على القاعدة */
  let cache = { at: 0, list: [] };
  async function liveList() {
    if (Date.now() - cache.at < 3000) return cache.list;
    cache.at = Date.now();
    const ids = Object.keys((await val("envelopeActive")) || {});
    const metas = await Promise.all(ids.map((id) => val(`envelopeState/${id}/meta`)));
    cache.list = metas.map((m, i) => m && { id: ids[i], roomId: m.roomId, roomName: m.roomName || "غرفة", name: m.name, total: m.total, openAt: m.openAt, endAt: m.endAt })
      .filter((m) => m && m.endAt > Date.now()).sort((a, b) => a.openAt - b.openAt);
    return cache.list;
  }
  route("/envelope/live", [auth], async () => ({ now: Date.now(), list: await liveList() }));

  route("/admin/envelope/get", [auth, adminOnly], async () => {
    const h = (await db.ref("envelopeState").orderByChild("meta/openAt").limitToLast(50).once("value")).val() || {};
    return { settings: await settings(), list: Object.entries(h).map(([id, x]) => ({ id, ...x.meta, closed: !!x.closed, claims: x.claims || {} })).reverse() };
  });
  route("/admin/envelope/save", [auth, adminOnly], async (b) => {
    const out = {};
    for (const [k, d] of Object.entries(DEF)) {
      const v = b[k];
      if (typeof d === "number") { const n = Math.floor(Number(v)); if (!(n >= 0)) fail("قيمة غير صالحة: " + k); out[k] = n; }
      else if (typeof d === "boolean") out[k] = v === true || v === "true";
      else out[k] = String(v || "");
    }
    await db.ref("envelopeSettings").set(out);
  });
  route("/admin/envelope/cancel", [auth, adminOnly], async (b) => settle(String(b.id).replace(/[^\w-]/g, ""), true));
};
