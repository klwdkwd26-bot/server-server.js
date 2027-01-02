/* ❄️ ثيم الشتاء للصفحة الرئيسية. لإلغائه: احذف سطر winter.js من index.html */
(function () {
  var page = document.getElementById("page-home");
  if (!page) return;

  var arms = "";
  for (var a = 0; a < 360; a += 60)
    arms += "<path transform='rotate(" + a + " 12 12)' d='M12 12V2M12 5.5L9.5 3.5M12 5.5l2.5-2M12 8.5L10 7M12 8.5L14 7'/>";
  var flake = 'url("data:image/svg+xml,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.4' stroke-linecap='round'>" + arms + "</svg>") + '")';
  var cap = 'url("data:image/svg+xml,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 14' preserveAspectRatio='none'><path fill='#eef7ff' d='M0 0H120V5Q112 4 108 8T96 6Q90 3 84 5T72 9Q66 13 62 7T46 5Q40 4 36 9T24 6Q18 3 12 6T0 7Z'/></svg>") + '")';

  var st = document.createElement("style");
  st.textContent =
    ":root{--ice:#cfeaff}body.light-theme{--ice:#3f7fb8}" +
    "#winter-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}" +
    "#page-home .sec-title::after,#page-home .hmr-title::after{content:'';display:inline-block;width:.95em;height:.95em;margin-inline-start:6px;vertical-align:-.1em;background:var(--ice);-webkit-mask:" + flake + " center/contain no-repeat;mask:" + flake + " center/contain no-repeat}" +
    "#page-home .rk-banner,#page-home .home-my-room{position:relative;border-color:rgba(207,234,255,.55)!important;box-shadow:0 8px 22px rgba(120,190,255,.18)}" +
    "#page-home .rk-banner::before,#page-home .home-my-room::before{content:'';position:absolute;top:0;left:0;right:0;height:12px;border-radius:18px 18px 0 0;background:" + cap + " center/100% 100% no-repeat;pointer-events:none;z-index:2}" +
    "#page-home .room-sq{border-color:rgba(207,234,255,.5)!important}";
  document.head.appendChild(st);

  var cv = document.createElement("canvas");
  cv.id = "winter-snow";
  cv.setAttribute("aria-hidden", "true");
  page.appendChild(cv);
  var ctx = cv.getContext("2d");

  /* أيقونة ندفة الثلج مرسومة مرة واحدة */
  function sprite(color) {
    var s = document.createElement("canvas"), c = s.getContext("2d");
    s.width = s.height = 48;
    c.strokeStyle = color; c.lineWidth = 3; c.lineCap = "round";
    c.translate(24, 24);
    for (var i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(0, -21);
      c.moveTo(-5, -18); c.lineTo(0, -13); c.lineTo(5, -18);
      c.stroke();
      c.rotate(Math.PI / 3);
    }
    return s;
  }
  var dark = sprite("#e6f4ff"), light = sprite("#5b9bd1");
  var W = 0, H = 0, flakes = [], last = 0;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function make(i, anyY) {
    var icon = i % 5 === 0; /* ندفة كأيقونة من كل 5، والباقي حبيبات */
    return { icon: icon, x: Math.random() * W, y: anyY ? Math.random() * H : -20,
      r: icon ? 6 + Math.random() * 6 : 1 + Math.random() * 2.2,
      v: 22 + Math.random() * 38, p: Math.random() * 6.28, a: 0.45 + Math.random() * 0.45 };
  }
  function resize() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    if (window.innerWidth === W && Math.abs(window.innerHeight - H) < 120) return;
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    flakes = [];
    for (var i = 0, n = Math.min(60, Math.round(W / 8)); i < n; i++) flakes.push(make(i, true));
  }
  function draw(dt) {
    var isLight = document.body.classList.contains("light-theme");
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = isLight ? "#5b9bd1" : "#fff";
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.p += dt;
      var x = f.x + Math.sin(f.p) * 14;
      if (f.y > H + 20) f = flakes[i] = make(i, false);
      ctx.globalAlpha = f.a;
      if (f.icon) {
        ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.p * 0.4);
        ctx.drawImage(isLight ? light : dark, -f.r, -f.r, f.r * 2, f.r * 2);
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  function loop(t) {
    requestAnimationFrame(loop);
    /* نوقف الرسم لو المستخدم ليس على الرئيسية أو فاتح غرفة/دردشة */
    if (!page.classList.contains("active") || document.querySelector("#room-view.open,#chat-view.open")) { last = t; return; }
    if (t - last < 32) return; /* ~30 إطار لتوفير البطارية */
    var dt = Math.min((t - last) / 1000, 0.05); last = t;
    draw(dt);
  }
  window.addEventListener("resize", function () { resize(); if (still) draw(0); });
  resize();
  if (still) draw(0); else requestAnimationFrame(loop);
})();
