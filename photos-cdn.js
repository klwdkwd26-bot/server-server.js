/* يحوّل أي صورة متخزنة كنص (data:image) في البروفايلات لرابط Cloudinary خفيف — القديم والجديد */
const crypto = require("crypto");
module.exports = function photosCdn(db) {
  const cloud = process.env.CLOUDINARY_CLOUD, preset = process.env.CLOUDINARY_PRESET;
  if (!cloud || !preset) { console.log("[photos] متوقف: ضيف CLOUDINARY_CLOUD و CLOUDINARY_PRESET"); return; }
  const SIZE = { photo: 320, coverPhoto: 900 }, done = new Map(), queued = new Set();
  let chain = Promise.resolve(), count = 0;

  async function upload(data, width) {
    const key = width + crypto.createHash("sha1").update(data).digest("hex");
    if (done.has(key)) return done.get(key);
    const r = await fetch("https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloud) + "/image/upload",
      { method: "POST", body: new URLSearchParams({ file: data, upload_preset: preset }), signal: AbortSignal.timeout(30000) });
    const j = await r.json();
    if (!j.secure_url) throw new Error((j.error && j.error.message) || "upload failed " + r.status);
    const url = j.secure_url.replace("/image/upload/", "/image/upload/c_limit,w_" + width + ",q_auto,f_auto/");
    done.set(key, url);
    return url;
  }
  /* نستبدل بس لو القيمة لسه هي نفسها (المستخدم ما غيّرش صورته في النص) */
  const swap = (path, data, url) => db.ref(path).transaction((cur) => (cur === null || cur === data) ? (cur === null ? null : url) : undefined);

  function check(snap) {
    const v = snap.val() || {}, uid = snap.key;
    for (const field of Object.keys(SIZE)) {
      const data = v[field], id = uid + "/" + field;
      if (typeof data !== "string" || !data.startsWith("data:image/") || queued.has(id)) continue;
      queued.add(id);
      chain = chain.then(async () => {
        const url = await upload(data, SIZE[field]);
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
};
