/* 🎆 احتفال 2027: ثلج وقصاصات بتنزل في الغرف من 12 بالليل (توقيت الموبايل) ولمدة 24 ساعة. */
(function () {
  var START = new Date(2027, 0, 1).getTime(), END = START + 24 * 3600 * 1000;
  var cv, ctx, title, parts = [], raf = 0, lastRoom = null;
  var COLORS = ["#ffd54a", "#ff4f81", "#4fd8ff", "#9b6bff", "#5dff9a"];
  function piece(top) {
    var snow = Math.random() < 0.6;
    return { snow: snow, x: Math.random() * innerWidth, y: top ? -20 - Math.random() * innerHeight : Math.random() * innerHeight,
      r: snow ? 1.5 + Math.random() * 3 : 4 + Math.random() * 4, v: 0.7 + Math.random() * 1.8, a: Math.random() * 6.28,
      c: snow ? "#fff" : COLORS[Math.floor(Math.random() * COLORS.length)] };
  }
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(function (p, i) {
      p.y += p.v; p.a += 0.04; p.x += Math.sin(p.a) * 0.6;
      ctx.fillStyle = p.c;
      if (p.snow) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); }
      else ctx.fillRect(p.x, p.y, p.r * Math.abs(Math.cos(p.a)) + 1, p.r * 1.6);
      if (p.y > innerHeight + 20) { parts[i] = piece(false); parts[i].y = -20; }
    });
    raf = requestAnimationFrame(draw);
  }
  function start() {
    cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:99990";
    cv.width = innerWidth; cv.height = innerHeight;
    document.body.appendChild(cv); ctx = cv.getContext("2d");
    parts = []; for (var i = 0; i < 90; i++) parts.push(piece(true));
    draw();
  }
  function banner() {
    if (title) title.remove();
    title = document.createElement("div");
    title.textContent = "🎉 كل سنة وأنتم طيبين 2027 🎆";
    title.style.cssText = "position:fixed;top:18%;left:5%;right:5%;text-align:center;font:900 24px sans-serif;color:#ffd54a;text-shadow:0 0 14px #9b6bff,0 2px 4px #000;pointer-events:none;z-index:99991";
    document.body.appendChild(title);
    var t = title; setTimeout(function () { t.remove(); }, 7000);
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv) cv.remove(); if (title) title.remove(); cv = title = null;
  }
  setInterval(function () {
    var now = Date.now(), room = window.RV && window.RV.roomId();
    var on = now >= START && now < END && !!room && !document.hidden;
    if (on && !cv) start();
    if (on && room !== lastRoom) banner();
    if (!on && cv) stop();
    lastRoom = on ? room : null;
  }, 1000);
})();
