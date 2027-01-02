/* كل تليفون لماذا حساب واحد: آخر حساب دخل عليه. مسح التطبيق أو التخزين ليس بيغير رقم الجهاز */
module.exports = function deviceLock(db, app, admin, express) {
  app.post("/device-lock", express.json(), async (req, res) => {
    let user;
    try { user = await admin.auth().verifyIdToken(String(req.headers.authorization || "").replace(/^Bearer /, "")); }
    catch (e) { return res.status(401).json({ ok: false }); }
    const dev = String((req.body && req.body.dev) || "");
    if (!/^a_[A-Za-z0-9_-]{6,80}$/.test(dev)) return res.json({ ok: true }); /* تطبيق الأندرويد بس */
    try {
      const ref = db.ref("deviceOwner/" + dev);
      let owner = (await ref.once("value")).val();
      if (!owner) { /* أجهزة قديمة: صاحب الجهاز هو آخر حساب دخل منه */
        const past = (await db.ref("deviceUsers/" + dev).once("value")).val() || {};
        for (const uid of Object.keys(past).sort((a, b) => past[b] - past[a])) {
          const u = await admin.auth().getUser(uid).catch(() => null);
          if (u && u.email) { owner = uid; break; }
        }
      } else if (owner !== user.uid) { /* الحساب القديم اتمسح نهائي: الجهاز يتحرر */
        const gone = await admin.auth().getUser(owner).then(() => false, (e) => e.code === "auth/user-not-found");
        if (gone) { await ref.remove(); owner = null; }
      }
      const guest = user.firebase && user.firebase.sign_in_provider === "anonymous";
      if (!owner && !guest) owner = user.uid;
      if (owner) owner = (await ref.transaction((cur) => cur || owner)).snapshot.val();
      if (!owner || owner === user.uid) return res.json({ ok: true });
      const o = await admin.auth().getUser(owner).catch(() => null);
      const email = o && o.email ? o.email.replace(/^(.{3}).*(@.*)$/, "$1***$2") : "";
      res.json({ ok: false, locked: true, email });
    } catch (e) {
      console.error("[device-lock]", e.message);
      res.status(500).json({ ok: false });
    }
  });
};
