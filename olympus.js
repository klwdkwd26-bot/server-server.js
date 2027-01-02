/* REAL VOICE — OLYMPUS slot mini-game. Server is authoritative for balance and results. */
(function () {
  "use strict";
  var B = window.RV_BRIDGE;
  if (!B) return;
  var ROOT = "./assets/olympus/";
  var SYMBOLS = [
    ["crown", "التاج", "crown.png"], ["lightning", "البرق", "lightning.png"],
    ["cup", "كأس الآلهة", "cup.png"], ["ring", "الخاتم", "ring.png"],
    ["diamond", "الماسة", "diamond.png"], ["helmet", "الخوذة", "helmet.png"],
    ["medusa", "ميدوسا", "medusa.png"], ["zeus", "زيوس", "zeus.png"]
  ];
  var state = { open:false, busy:false, balance:0, bet:500, cfg:null, board:[], freeSpins:0, last:null, auto:false, autoTimer:0 };
  var css = `
  #olympus-app{position:fixed;inset:0;z-index:620;background:#10052c url('${ROOT}background.png') center/cover no-repeat;color:#fff;font-family:inherit;direction:rtl;overflow:auto;display:none;}
  #olympus-app.on{display:block}#olympus-app:before{content:"";position:fixed;inset:0;background:linear-gradient(180deg,rgba(10,3,34,.28),rgba(12,3,35,.76));pointer-events:none}
  #olympus-app .ol-wrap{position:relative;z-index:1;width:min(100%,620px);min-height:100%;margin:auto;padding:8px 10px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}
  #olympus-app .ol-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
  #olympus-app .ol-logo{width:min(58%,290px);height:70px;object-fit:contain;filter:drop-shadow(0 5px 9px #000)}
  #olympus-app .ol-close{width:42px;height:42px;border-radius:50%;border:2px solid #ffdf75;background:linear-gradient(#9c143d,#42051e);color:#fff;font-size:24px;font-weight:900;box-shadow:0 0 14px #ffb52d}
  #olympus-app .ol-topstats{display:flex;gap:7px;justify-content:space-between}
  #olympus-app .ol-stat{flex:1;text-align:center;border:1px solid #ffd56c;border-radius:12px;background:linear-gradient(180deg,rgba(80,27,104,.9),rgba(22,5,49,.94));padding:7px 5px;box-shadow:inset 0 0 10px #8b42b8}
  #olympus-app .ol-stat small{display:block;color:#ffe6a0;font-size:11px;font-weight:800}#olympus-app .ol-stat b{font-size:16px;color:#fff5bc;text-shadow:0 2px 4px #000}
  #olympus-app .ol-board{border:3px solid #e9ad36;border-radius:17px;padding:8px;background:linear-gradient(145deg,rgba(52,15,91,.94),rgba(17,4,43,.97));box-shadow:0 0 22px rgba(255,194,57,.55),inset 0 0 18px #8e45b8;position:relative}
  #olympus-app .ol-board:before{content:"";position:absolute;inset:4px;border:1px solid rgba(255,225,132,.5);border-radius:11px;pointer-events:none}
  #olympus-app .ol-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;direction:ltr;position:relative}
  #olympus-app .ol-cell{aspect-ratio:1/1.08;border:1px solid rgba(255,223,120,.78);border-radius:9px;background:radial-gradient(circle at 50% 20%,#6845a1,#210c4b 75%);display:grid;place-items:center;overflow:hidden;box-shadow:inset 0 0 9px #000,0 2px 5px #000;transition:transform .18s,filter .18s}
  #olympus-app .ol-cell img{width:92%;height:92%;object-fit:contain;filter:drop-shadow(0 3px 4px #000)}
  #olympus-app .ol-grid.spinning .ol-cell{animation:olRoll .18s linear infinite alternate;filter:blur(1px)}@keyframes olRoll{to{transform:translateY(4px);filter:brightness(1.7)}}
  #olympus-app .ol-cell.win{border:2px solid #fff29a;box-shadow:0 0 16px #ffd84e,inset 0 0 12px #ffc52d;animation:olWin .65s ease-in-out infinite alternate}@keyframes olWin{to{transform:scale(1.04);filter:brightness(1.5)}}
  #olympus-app .ol-controls{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:7px;align-items:center}
  #olympus-app .ol-btn{border:1px solid #ffdf78;border-radius:12px;color:#fff;font-weight:1000;background:linear-gradient(180deg,#a64b12,#55112c);padding:10px 6px;box-shadow:inset 0 1px 2px #fff7,0 3px 7px #000;text-shadow:0 2px 3px #000;min-height:44px}
  #olympus-app .ol-spin{min-height:74px;border:0;border-radius:50%;font-size:0;color:transparent;background:transparent url('${ROOT}spin.png') center/contain no-repeat;box-shadow:none}
  #olympus-app .ol-betrow{display:flex;align-items:center;justify-content:center;gap:10px;color:#ffe8a2;font-weight:900}
  #olympus-app .ol-betrow button{width:36px;height:36px;border-radius:50%;border:2px solid #ffdf77;background:linear-gradient(#9a4a12,#3d0a3d);color:white;font-size:22px;font-weight:900}
  #olympus-app .ol-betrow strong{min-width:84px;text-align:center;font-size:18px;color:#fff3b2}
  #olympus-app .ol-actions{display:flex;gap:7px;justify-content:center}#olympus-app .ol-actions .ol-btn{flex:1;font-size:12px}#olympus-app #ol-auto{font-size:0;color:transparent;background:linear-gradient(rgba(65,12,95,.25),rgba(65,12,95,.25)),url('${ROOT}auto.png') center/contain no-repeat,#47116c;color:#fff0b0}#olympus-app #ol-max{font-size:0;color:transparent;background:linear-gradient(rgba(65,12,95,.25),rgba(65,12,95,.25)),url('${ROOT}max-bet.png') center/contain no-repeat,#47116c;color:#fff0b0}
  #olympus-app .ol-message{min-height:34px;text-align:center;font-weight:900;color:#fff1a8;text-shadow:0 2px 5px #000;padding:6px}
  #olympus-app .ol-winbanner{display:none;position:fixed;left:0;right:0;top:30%;z-index:4;pointer-events:none;width:min(100%,440px);max-height:130px;object-fit:contain;margin:0 auto;filter:drop-shadow(0 0 12px #ffc42f)}#olympus-app .ol-winbanner.on{display:block}
  #olympus-app .ol-foot{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}#olympus-app .ol-foot button{font-size:12px;padding:8px 12px}
  #olympus-app .ol-info{background:rgba(12,3,34,.86);border:1px solid #dba83e;border-radius:12px;padding:9px;font-size:11px;color:#eadbff;text-align:center}
  #olympus-app .ol-modal{display:none;position:fixed;inset:0;z-index:5;background:rgba(5,0,20,.88);align-items:center;justify-content:center;padding:18px}#olympus-app .ol-modal.on{display:flex}#olympus-app .ol-modal img{width:100%;max-width:520px;max-height:82vh;object-fit:contain;filter:drop-shadow(0 0 18px #f7c34d)}#olympus-app .ol-paytable-box{width:min(100%,500px);max-height:82vh;overflow:auto;border:3px solid #f3c34d;border-radius:18px;padding:16px;background:linear-gradient(145deg,#40106e,#16052e);box-shadow:0 0 24px #d49a37}#olympus-app .ol-paytable-box h3{text-align:center;color:#ffe28a;margin:0 0 12px;font-size:20px}#olympus-app .ol-paytable-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#olympus-app .ol-payrow{display:flex;align-items:center;gap:8px;padding:7px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid #b88736;font-weight:900}#olympus-app .ol-payrow img{width:48px;height:48px;object-fit:contain}#olympus-app .ol-payrow b{margin-right:auto;color:#ffe17a}#olympus-app .ol-modal button{position:absolute;top:calc(14px + env(safe-area-inset-top));left:16px;width:40px;height:40px;border-radius:50%;background:#5a0a32;border:2px solid #ffdb77;color:#fff;font-size:23px}
  @media(max-height:700px){#olympus-app .ol-logo{height:62px}#olympus-app .ol-wrap{gap:5px}#olympus-app .ol-cell{aspect-ratio:1/0.92}#olympus-app .ol-board{padding:5px}}
  `;
  function el(id){return document.getElementById(id)}
  function fmt(n){return Math.floor(Number(n)||0).toLocaleString("en-US")}
  function inject(){if(el("ol-css"))return;var s=document.createElement("style");s.id="ol-css";s.textContent=css;document.head.appendChild(s)}
  function build(){inject();if(el("olympus-app"))return;
    var d=document.createElement("div");d.id="olympus-app";d.innerHTML=`<div class="ol-wrap">
      <div class="ol-head"><img class="ol-logo" src="${ROOT}logo.png"><button class="ol-close" id="ol-close">×</button></div>
      <div class="ol-topstats"><div class="ol-stat"><small>رصيدك</small><b id="ol-balance">0</b></div><div class="ol-stat"><small>الجولات المجانية</small><b id="ol-free">0</b></div><div class="ol-stat"><small>آخر فوز</small><b id="ol-last">0</b></div></div>
      <div class="ol-board"><div class="ol-grid" id="ol-grid"></div></div>
      <img class="ol-winbanner" id="ol-winbanner" src="${ROOT}big-win.png">
      <div class="ol-message" id="ol-message">استعد لمغامرة الأوليمب ⚡</div>
      <div class="ol-betrow"><button id="ol-minus">−</button><span>الرهان</span><strong id="ol-bet">500</strong><button id="ol-plus">+</button></div>
      <div class="ol-controls"><button class="ol-btn" id="ol-auto">AUTO</button><button class="ol-btn ol-spin" id="ol-spin">SPIN</button><button class="ol-btn" id="ol-max">MAX BET</button></div>
      <div class="ol-actions"><button class="ol-btn" id="ol-turbo">⚡ TURBO</button><button class="ol-btn" id="ol-home">🏠 HOME</button></div>
      <div class="ol-actions"><button class="ol-btn" id="ol-paytable">جدول الجوائز</button><button class="ol-btn" id="ol-history">سجل اللعب</button><button class="ol-btn" id="ol-sound">🔊 الصوت</button></div>
      <div class="ol-info">8 رموز متشابهة أو أكثر في أي مكان تكسب، وWILD يكمّل العدد. 4 رموز SCATTER تمنح 10 جولات مجانية. مضاعف عشوائي حتى ×100 على الفوز (فرصته 25%، وفي الجولات المجانية 50%).</div>
      <div class="ol-modal" id="ol-modal"><button id="ol-modal-close">×</button><div class="ol-paytable-box"><h3>جدول جوائز الأوليمب</h3><div class="ol-paytable-grid" id="ol-paytable-body"></div><p style="text-align:center;color:#fbe5a5;font-size:11px">القيم مضروبة في الرهان: 8-9 / 10-11 / 12+</p></div></div>
      </div>`;document.body.appendChild(d);
    d.addEventListener("click",function(e){var id=e.target&&e.target.id;if(id==="ol-close"||id==="ol-home")close();if(id==="ol-turbo"){state.turbo=!state.turbo;e.target.textContent=state.turbo?"⚡ TURBO ✓":"⚡ TURBO"}if(id==="ol-spin")spin();if(id==="ol-minus")changeBet(-1);if(id==="ol-plus")changeBet(1);if(id==="ol-max")maxBet();if(id==="ol-auto")toggleAuto();if(id==="ol-paytable")showPaytable();if(id==="ol-history")history();if(id==="ol-sound")B.toast("الصوت قيد الإضافة");if(id==="ol-modal-close"||e.target.id==="ol-modal")el("ol-modal").classList.remove("on");});
    renderBoard([]);
  }
  function renderBoard(board, wins){var grid=el("ol-grid");if(!grid)return;var arr=board&&board.length===30?board:Array(30).fill("zeus");grid.innerHTML=arr.map(function(k,i){var s=SYMBOLS.find(x=>x[0]===k);var src=s?ROOT+s[2]:ROOT+"scatter.png";return '<div class="ol-cell '+((wins||[]).indexOf(i)>=0?"win":"")+'"><img src="'+src+'" alt=""></div>'}).join("")}
  function render(){if(!el("olympus-app"))return;el("ol-balance").textContent=fmt(state.balance);el("ol-free").textContent=fmt(state.freeSpins);el("ol-last").textContent=fmt(state.last&&state.last.win||0);el("ol-bet").textContent=fmt(state.bet);el("ol-spin").disabled=state.busy;el("ol-spin").textContent=state.busy?"...":"SPIN";el("ol-winbanner").src=ROOT+(state.last&&state.last.freeAward?"free-spins.png":"big-win.png");el("ol-winbanner").classList.toggle("on",!!(state.last&&(state.last.win>=state.bet*10||state.last.freeAward)));}
  async function api(ep,body){var r=await B.api(ep,body||{});if(!r||!r.ok)throw new Error(r&&r.error||"تعذر الاتصال بالسيرفر");return r}
  async function open(){if(B.isGuest&&B.isGuest()){B.toast("سجّل الدخول للعب");return}build();state.open=true;el("olympus-app").classList.add("on");el("ol-message").textContent="جاري تحميل الأوليمب...";try{var d=await api("olympus/state");state.balance=d.balance;state.freeSpins=d.freeSpins||0;state.cfg=d.cfg;state.bet=(d.cfg.chips||[]).indexOf(state.bet)>=0?state.bet:((d.cfg.chips||[])[0]||d.cfg.minBet);renderBoard(d.last&&d.last.board||[]);el("ol-message").textContent="أهلاً بك في Gates of Olympus";render()}catch(e){el("ol-message").textContent=e.message;}}
  function close(){state.open=false;stopAuto();if(el("olympus-app"))el("olympus-app").classList.remove("on")}
  function changeBet(dir){if(state.busy||!state.cfg)return;var list=state.cfg.chips||[];var i=list.indexOf(state.bet);if(i<0)i=0;i=Math.max(0,Math.min(list.length-1,i+dir));state.bet=list[i];render()}
  function maxBet(){if(!state.cfg)return;var c=state.cfg.chips||[];state.bet=c[c.length-1]||state.cfg.maxBet;render()}
  async function spin(){if(state.busy||!state.open)return;state.busy=true;render();el("ol-message").textContent="زيوس يطلق البرق...";el("ol-grid").classList.add("spinning");var spinId=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2);
    try{var d=await api("olympus/spin",{spinId:spinId,bet:state.bet,useFree:state.freeSpins>0});await new Promise(r=>setTimeout(r,state.turbo?200:850));state.balance=d.balance;state.freeSpins=d.freeSpins||0;state.last=d.result;renderBoard(d.result.board,d.result.winCells);el("ol-message").textContent=d.result.win>0?"تهانينا! ربحت "+fmt(d.result.win)+" عملة ✨":(d.result.freeAward?"حصلت على 10 جولات مجانية!":"حظ أوفر في المرة القادمة");if(d.result.freeAward){B.toast("🎁 حصلت على 10 جولات مجانية");el("ol-winbanner").src=ROOT+"free-spins.png";el("ol-winbanner").classList.add("on");setTimeout(function(){if(el("ol-winbanner")){el("ol-winbanner").src=ROOT+"big-win.png";if(!(state.last&&state.last.win>=state.bet*10))el("ol-winbanner").classList.remove("on")}},2400)}if(d.result.win>0){var x=d.result.win/d.result.bet,t=x>=50?"EPIC WIN":x>=25?"MEGA WIN":x>=10?"BIG WIN":"فوز";B.toast("🏆 "+t+(d.result.orb>1?" ×"+d.result.orb:"")+": "+fmt(d.result.win));if(x>=10)el("ol-message").textContent="⚡ "+t+" ⚡ "+fmt(d.result.win)}
      if(d.result.freeUsed){state.freeTotal=(state.freeTotal||0)+d.result.win;if(!state.freeSpins){B.toast("مجموع أرباح الجولات المجانية: "+fmt(state.freeTotal));state.freeTotal=0}}if(typeof B.setCoins==="function")B.setCoins(d.balance);}
    catch(e){stopAuto();el("ol-message").textContent=e.message||"تعذر تنفيذ اللفة";try{var n=await api("olympus/state");state.balance=n.balance;state.freeSpins=n.freeSpins||0}catch(_){}}
    finally{el("ol-grid").classList.remove("spinning");state.busy=false;render();if(state.auto&&state.open&&state.balance>=state.bet){state.autoTimer=setTimeout(spin,state.turbo?250:900)}else if(state.auto){stopAuto()}}
  }
  function toggleAuto(){state.auto?stopAuto():(state.auto=true,el("ol-auto").textContent="إيقاف",spin())}
  function stopAuto(){state.auto=false;clearTimeout(state.autoTimer);if(el("ol-auto"))el("ol-auto").textContent="AUTO"}
  function showPaytable(){
    if(!el("ol-modal"))return;
    var body=el("ol-paytable-body");
    body.innerHTML=SYMBOLS.map(function(s){
      var m=state.cfg&&state.cfg.pay&&state.cfg.pay[s[0]]||[];
      return `<div class="ol-payrow"><img src="${ROOT+s[2]}" alt=""><span>${s[1]}</span><b dir="ltr">×${m.join(" / ")}</b></div>`;
    }).join("");
    el("ol-modal").classList.add("on");
  }
  async function history(){try{var d=await api("olympus/history");B.toast(d.list.length?d.list.slice(0,5).map(x=>"×"+x.mult+" / "+fmt(x.win)).join(" • "):"لا يوجد سجل بعد")}catch(e){B.toast(e.message)}}
  window.RVOlympus={open:open,close:close};
})();
