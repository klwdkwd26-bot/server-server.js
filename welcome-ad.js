/* 🎉 إعلان الترحيب: بعد تسجيل الدخول، وكل ما المستخدم يرجع للتطبيق */
(function () {
  "use strict";
  var SECONDS = 3, el = null, timer = null, shownThisLoad = false, wasHidden = false, pickingFile = false;

  var css = "#rv-ad{position:fixed;inset:0;z-index:2147483647;background:#2a0a5e;direction:rtl;font-family:inherit;touch-action:none}" +
    "#rv-ad img{width:100%;height:100%;object-fit:contain;display:block;cursor:pointer}" +
    "#rv-ad .skip{position:absolute;left:12px;top:calc(12px + env(safe-area-inset-top,0px));border:1px solid rgba(255,255,255,.5);background:rgba(20,0,45,.72);color:#fff;border-radius:999px;padding:9px 16px;font:800 14px inherit;font-family:inherit}" +
    "#rv-ad .info{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:28px;text-align:center;color:#fff;background:linear-gradient(#3b0f80,#17043a)}" +
    "#rv-ad .crown{font-size:64px}#rv-ad h2{margin:0;font-size:25px;line-height:1.7}" +
    "#rv-ad .num{direction:ltr;font-size:34px;font-weight:900;letter-spacing:6px;color:#ffd447;border:2px solid #ffd447;border-radius:18px;padding:10px 22px}" +
    "#rv-ad .back{border:0;border-radius:999px;background:#ffd447;color:#2a0a5e;padding:13px 46px;font-weight:900;font-size:17px;font-family:inherit}";

  function close() {
    if (!el) return false;
    clearInterval(timer); el.remove(); el = null;
    return true;
  }

  function info() {
    clearInterval(timer);
    el.innerHTML = '<div class="info"><div class="crown">👑</div>' +
      '<h2>لما توصل لفل 10<br>هتاخد iD موميز<br>مكون من 5 أرقام</h2>' +
      '<div class="num">#####</div><button type="button" class="back">رجوع</button></div>';
    el.querySelector(".back").onclick = close;
  }

  function show() {
    if (el || !document.body) return;
    shownThisLoad = true;
    if (!document.getElementById("rv-ad-css")) {
      var s = document.createElement("style"); s.id = "rv-ad-css"; s.textContent = css; document.head.appendChild(s);
    }
    el = document.createElement("div"); el.id = "rv-ad";
    el.innerHTML = '<img alt="REAL VOICE - iD موميز"><button type="button" class="skip">تخطي ' + SECONDS + '</button>';
    var box = el, img = el.querySelector("img"), skip = el.querySelector(".skip"), left = SECONDS;
    skip.onclick = close;
    img.onclick = info;
    /* العد يبدأ بعد ما الصورة تظهر */
    img.onload = function () {
      if (el !== box || !box.contains(img)) return;
      clearInterval(timer);
      timer = setInterval(function () {
        if (--left <= 0) close(); else skip.textContent = "تخطي " + left;
      }, 1000);
    };
    img.onerror = function () { if (el === box) close(); };
    img.src = "./welcome-ad.webp";
    document.body.appendChild(el);
    /* لو النت بطيء ومفيش صورة، مانحبسش المستخدم */
    setTimeout(function () { if (el === box && !img.complete) close(); }, 6000);
  }

  function loggedIn() { try { return !!localStorage.getItem("rv_last_uid"); } catch (e) { return false; } }

  /* اختيار صورة من الموبايل بيخفي التطبيق للحظة: ده مش خروج */
  function markPicker(t) {
    if (t && t.type === "file") { pickingFile = true; }
  }
  document.addEventListener("click", function (e) { markPicker(e.target); }, true);
  var nativeClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function () { markPicker(this); return nativeClick.apply(this, arguments); };
  document.addEventListener("pointerdown", function () { pickingFile = false; }, true);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      wasHidden = true;
      if (el && el.querySelector("img")) close();
    } else if (wasHidden) {
      wasHidden = false;
      if (pickingFile) { pickingFile = false; return; }
      if (loggedIn()) show();
    }
  });

  window.rvAd = {
    close: close,
    afterLogin: function () { if (!shownThisLoad) show(); }
  };

  if (loggedIn()) show();
})();
