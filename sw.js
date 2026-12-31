// Service worker: تحديثات تلقائية بدون ما تغيّر رقم النسخة كل مرة.
// - الصفحات وملفات الكود (js/css): الشبكة أولاً (مع تحقق سريع من التغيير) ولو النت بطيء/مقطوع نرجع للكاش.
// - الصور/الخطوط/الأصوات: من الكاش فوراً + تحديث في الخلفية.
const CACHE = "rv-static-v31";
const MEDIA = "rv-media-v1";                 /* الصور ثابتة: مش بتتمسح مع التحديثات */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("rv-static-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
const keyOf = r => { const u = new URL(r.url); return u.origin + u.pathname; };   /* نتجاهل ?v= عشان نسخة واحدة بس في الكاش */
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  /* مكتبات Firebase (رابطها فيه رقم النسخة فمش بتتغير): من الكاش على طول */
  if (u.origin === "https://www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(r.url);
      if (hit) return hit;
      try { const res = await fetch(r.url, { mode: "cors" }); if (res.ok) c.put(r.url, res.clone()); return res; }
      catch (err) { return fetch(r); }
    }));
    return;
  }
  /* صور Cloudinary: نطلب نسخة أصغر ونحفظها على الموبايل */
  if (u.hostname === "res.cloudinary.com" && u.pathname.includes("/image/upload/")) {
    const small = r.url.replace(/\/image\/upload\/(v\d+\/)/, "/image/upload/c_limit,w_720,q_auto,f_auto/$1");
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(r.url);
      if (hit) return hit;
      try {
        const res = await fetch(small, { mode: "cors", credentials: "omit" });
        if (res.ok) { e.waitUntil(c.put(r.url, res.clone()).catch(() => {})); return res; }
      } catch (err) {}
      return fetch(r);
    }));
    return;
  }
  if (u.origin !== location.origin) return;                       /* Firebase / Agora / Cloudinary: المتصفح يتصرف عادي */
  if (/version\.json$/.test(u.pathname)) return;                  /* فحص التحديث: دايماً من الشبكة */
  const isCode = /\.(js|css|json)$/i.test(u.pathname);
  const isMedia = /\.(png|webp|gif|jpe?g|svg|ico|mp3|woff2?)$/i.test(u.pathname);
  const isAdmin = /\/admin[^/]*$|envelopes-admin/i.test(u.pathname);
  if (r.mode === "navigate" || isCode || !isMedia) {
    /* افتح من الكاش فوراً وحدّث في الخلفية (التحديث يظهر في الفتحة اللي بعدها). لوحة التحكم: الشبكة أولاً */
    const key = isCode ? r.url : keyOf(r);                        /* رقم ?v= جديد = ملف جديد */
    const work = caches.open(CACHE).then(async c => {
      const hit = await c.match(key);
      const net = fetch(r.url, { cache: "no-cache" }).then(async res => {
        if (res && res.ok) {
          if (isCode) for (const old of await c.keys()) if (old.url !== r.url && keyOf(old) === keyOf(r)) await c.delete(old);
          await c.put(key, res.clone());
        }
        return res;
      });
      return { hit, net, c };
    });
    e.waitUntil(work.then(w => w.net).catch(() => {}));
    e.respondWith(work.then(async ({ hit, net, c }) => {
      if (hit && !isAdmin) return hit;
      try { return await net; }
      catch (err) { const any = hit || await c.match(r.url, { ignoreSearch: true }); if (any) return any; throw err; }
    }));
    return;
  }
  e.respondWith(caches.open(MEDIA).then(async c => {
    const hit = await c.match(r);
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
