/* REAL VOICE — ROULETTE: محفظة التطبيق + السيرفر هو المرجع الوحيد للنتيجة والرصيد */
(function(){
var ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],STEP=360/37,BET=20000,ROUND=30000;
/* [المفتاح، الاسم، المضاعف الكلي، اللون] — نفس خانات السيرفر */
var BOXES=[["zero","0",36,"g"],["dozen1","1-12",3],["dozen2","13-24",3],["dozen3","25-36",3],["red","أحمر",2,"r"],["black","أسود",2,"k"],["odd","فردي",2],["even","زوجي",2]];
var el,on=false,chip=3e4,S=null,at=0,timer,raf,busy=false,pend=0,spunId=0,shownId=0,rot=0,ac,mute=false;
var B=function(){return window.RV_BRIDGE};
var $=function(i){return document.getElementById("rl-"+i)};
var color=function(n){return n===0?"g":RED.indexOf(n)>=0?"r":"k"};
var fm=function(n){return n>=1e6?+(n/1e6).toFixed(2)+"M":n>=1e3?+(n/1e3).toFixed(1)+"K":String(n)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})};
function wins(k,n){return k==="zero"?n===0:k==="dozen1"?n>=1&&n<=12:k==="dozen2"?n>=13&&n<=24:k==="dozen3"?n>=25:k==="red"?color(n)==="r":k==="black"?color(n)==="k":k==="odd"?n%2===1:n>0&&n%2===0}
function beep(f,d,type){if(mute||!ac)return;var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)}
var CSS="#rl{position:fixed;inset:30% 0 0;z-index:99999;display:flex;flex-direction:column;direction:rtl;color:#fff;background:linear-gradient(#240B46,#10091D);border-top:2px solid #F4C45E;border-radius:20px 20px 0 0;font-family:inherit}#rl button{font:inherit;color:#fff;border:1px solid #F4C45E66;border-radius:8px;background:#172D70;padding:6px 2px;touch-action:manipulation}#rl .bar{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:6px 10px;font-size:12px}#rl .bar button{min-width:34px}#rl-body{flex:1;overflow:auto;padding:0 8px 8px}#rl-wheel{position:relative;width:min(62vw,250px);aspect-ratio:1;margin:auto;direction:ltr}#rl-rot,#rl-rot>*{position:absolute;inset:0;width:100%;height:100%}#rl-ball{position:absolute;width:6%;transform:translate(-50%,-50%);left:50%;top:9%}#rl-msg{text-align:center;font-weight:900;color:#F4C45E;min-height:22px}#rl-msg.r,#rl .r{background:#c4161c}#rl-msg.k,#rl .k{background:#111}#rl-msg.g,#rl .g{background:#0a8a3a}#rl-hist{display:flex;gap:4px;justify-content:center;direction:ltr;min-height:22px;margin:4px}#rl-hist span{min-width:22px;border-radius:6px;text-align:center;font-size:12px;line-height:22px}#rl .grid{display:grid;gap:3px;margin-bottom:5px}#rl .c3{grid-template-columns:repeat(3,1fr)}#rl .c5{grid-template-columns:repeat(5,1fr)}#rl button.sel{outline:2px solid #37DFFF}#rl [data-n] small,#rl [data-o] small{display:block;font-size:9px;color:#F4C45E;line-height:1;min-height:9px}#rl .chips button{width:54px;height:54px;border-radius:50%;border:4px dashed #F4C45E;font-weight:900;font-size:12px}#rl .chips button.sel{outline:0;box-shadow:0 0 14px 4px #F4C45E}";
CSS+="#rl .c4{grid-template-columns:repeat(4,1fr)}#rl .c4 button{min-height:62px;font-weight:900}#rl .c4 small{display:block;font-size:11px;color:#F4C45E}#rl-top{display:flex;justify-content:center;gap:12px;font-size:11px;margin:6px 0;min-height:34px}#rl-top span{display:flex;align-items:center;gap:4px}#rl-top img{width:28px;height:28px;border-radius:50%;object-fit:cover}";
function build(){
 var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
 el=document.createElement("div");el.id="rl";
 el.innerHTML='<div class="bar"><button data-a="close">✕</button><b>ROULETTE</b><span id="rl-rd"></span><button data-a="help">؟</button><button data-a="mute">🔊</button></div><div id="rl-body"><div id="rl-wheel"><div id="rl-rot"><img src="./roulette-wheel.webp" alt=""><canvas id="rl-cv" width="600" height="600"></canvas></div><img id="rl-ball" src="./roulette-ball.webp" alt=""></div><div id="rl-msg"></div><div id="rl-hist"></div><div id="rl-top"></div><div class="grid c4">'+BOXES.map(function(b){return '<button class="'+(b[3]||"")+'" data-b="'+b[0]+'">'+b[1]+'<br>x'+b[2]+'<small></small></button>'}).join("")+'</div></div><div class="bar chips">'+[[3e4,"#e8731a"],[15e4,"#7135C5"],[3e5,"#d6337c"],[15e5,"#111"]].map(function(c){return '<button data-c="'+c[0]+'" style="background:'+c[1]+'">'+fm(c[0])+'</button>'}).join("")+'</div><div class="bar"><b id="rl-bal"></b><span id="rl-tot"></span></div>';
 document.body.appendChild(el);drawNumbers();el.onclick=click;
}
function drawNumbers(){var x=$("cv").getContext("2d"),c=300,R=221,r=128,a=2*Math.PI/37;
 ORDER.forEach(function(n,i){var m=i*a-Math.PI/2;x.beginPath();x.arc(c,c,R,m-a/2,m+a/2);x.arc(c,c,r,m+a/2,m-a/2,true);x.closePath();x.fillStyle={r:"#c4161c",k:"#151515",g:"#0a8a3a"}[color(n)];x.fill();x.strokeStyle="#F4C45E";x.stroke();
 x.save();x.translate(c,c);x.rotate(i*a);x.fillStyle="#fff";x.font="bold 19px sans-serif";x.textAlign="center";x.fillText(n,0,-R+22);x.restore()})}
function msg(t,c){$("msg").textContent=t;$("msg").className=c||""}
function elapsed(){return S?S.el+(Date.now()-at):0}
function mine(){return (S&&S.my)||{}}
function total(){var m=mine(),s=0;for(var k in m)s+=Number(m[k])||0;return s}
function paint(){
 [].forEach.call(el.querySelectorAll("[data-c]"),function(b){b.classList.toggle("sel",+b.dataset.c===chip)});
 [].forEach.call(el.querySelectorAll("[data-b]"),function(b){var v=mine()[b.dataset.b];b.querySelector("small").textContent=v?"● "+fm(v):""});
 $("tot").textContent="رهانك: "+fm(total());
}
function ball(deg,r){var a=deg*Math.PI/180;$("ball").style.left=50+50*r*Math.sin(a)+"%";$("ball").style.top=50-50*r*Math.cos(a)+"%"}
/* بعد ما العجلة تقف: الرصيد والسجل والنتيجة */
function reveal(){
 if(!S||S.result===null)return;var n=S.result,m=mine(),stake=total(),win=0;
 BOXES.forEach(function(b){if(m[b[0]]&&wins(b[0],n))win+=m[b[0]]*b[2]});
 $("bal").textContent="👑 "+Number(S.balance).toLocaleString("en-US");B().setWallet(S.balance);
 history(S.history[0]===n?S.history:[n].concat(S.history).slice(0,10));
 msg("الرقم الفائز: "+n+(stake?(win?" | كسبت "+fm(win):" | خسرت "+fm(stake)):""),color(n));
 if(shownId!==S.id){shownId=S.id;if(win){beep(600,.2);setTimeout(function(){beep(900,.4)},180);if(navigator.vibrate)navigator.vibrate(120)}}
}
function history(h){$("hist").innerHTML=h.map(function(n){return '<span class="'+color(n)+'">'+n+'</span>'}).join("")}
function spin(n,dur){cancelAnimationFrame(raf);raf=0;
 var from=rot,to=rot+1440,fin=to+ORDER.indexOf(n)*STEP,t0=performance.now(),last=0;
 (function frame(now){var p=Math.max(0,Math.min(1,(now-t0)/dur)),q=1-Math.pow(1-p,3);rot=from+(to-from)*q;$("rot").style.transform="rotate("+rot+"deg)";
  var drop=Math.max(0,(p-.6)/.4);ball(fin+2520*(1-q),.86-.38*drop+Math.abs(Math.sin(drop*12))*.08*(1-drop));
  if(p<1){if(now-last>60+300*p){beep(1500-700*p,.03,"square");last=now}raf=requestAnimationFrame(frame)}else{raf=0;reveal()}})(t0);
}
function apply(r){
 if(S&&r.id<S.id)return;
 S=r;at=Date.now();$("rd").textContent="جولة "+(r.id%100000);
 $("top").innerHTML=(r.players||[]).map(function(p,i){return '<span>'+(i+1)+(p.photo?'<img src="'+esc(p.photo)+'" alt="">':' 👤 ')+esc(p.name)+' '+fm(p.total)+'</span>'}).join("");
 paint();
 if(r.result===null){$("bal").textContent="👑 "+Number(r.balance).toLocaleString("en-US");B().setWallet(r.balance);history(r.history)}
 else if(spunId!==r.id){spunId=r.id;$("body").scrollTop=0;msg("أغلقت الرهانات");spin(r.result,Math.max(1000,Math.min(6000,ROUND-r.el-2000)))}
 else if(!raf)reveal();
}
function poll(){
 if(!on||busy||pend)return;busy=true;
 B().api("roulette/state",{}).then(function(r){busy=false;if(!on||pend)return;if(r&&r.ok)apply(r);else msg((r&&r.error)||"تعذر الاتصال")}).catch(function(){busy=false;if(on)msg("تعذر الاتصال… بنحاول تاني")});
}
function tick(){
 if(!S)return poll();var e=elapsed();
 if(e<BET){var s=Math.ceil((BET-e)/1000);msg((s<=5?"⚠️ آخر ":"ضع رهانك: ")+s)}
 else if(S.result===null)msg("أغلقت الرهانات");
 if(e>=ROUND||(e>=BET&&S.result===null)||Date.now()-at>2000)poll();
}
function bet(box){
 if(B().isGuest())return B().toast("سجّل دخولك الأول");
 if(!S||elapsed()>=BET-500)return msg("الرهانات مغلقة");
 if(pend)return;pend=1;var id=S.id;
 B().api("roulette/bet",{box:box,amount:chip}).then(function(r){pend=0;
  if(!r||!r.ok)return B().toast((r&&r.error)||"تعذر تسجيل الرهان");
  if(S&&r.id===id&&S.id===id){S.my=r.my;S.balance=r.balance;paint();$("bal").textContent="👑 "+Number(r.balance).toLocaleString("en-US")}
  B().setWallet(r.balance);beep(700,.08);
 }).catch(function(e){pend=0;B().toast((e&&e.message)||"تعذر تسجيل الرهان")});
}
function click(e){var t=e.target.closest("button");if(!t)return;var d=t.dataset;
 if(d.a==="close")return close();
 if(d.a==="mute"){mute=!mute;t.textContent=mute?"🔇":"🔊";return}
 if(d.a==="help")return B().toast("اختر رقاقة ثم خانة. الرهان بيتخصم من محفظتك ومينفعش يتلغي، والأرباح بتنزل تلقائي.");
 if(d.c){chip=+d.c;return paint()}
 if(d.b)bet(d.b);
}
function close(){if(!on)return false;on=false;clearInterval(timer);cancelAnimationFrame(raf);raf=0;el.style.display="none";return true}
window.openRoulette=function(){if(on)return;if(!el)build();try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}on=true;S=null;spunId=0;busy=false;el.style.display="flex";msg("جاري التحميل…");paint();poll();timer=setInterval(tick,500)};
window.RVRoulette={close:close};
})();
