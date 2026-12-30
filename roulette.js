/* ROULETTE تدريبية: رقائق مجانية محلية فقط. لا تقرأ ولا تعدّل محفظة التطبيق. */
(function(){
var ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],STEP=360/37,KEY="rv-roulette-practice",START=5e6;
var el,on=false,bal=START,chip=3e4,mode="1",first=null,bets=[],hist=[],phase="",end=0,timer,raf,rot=0,result=0,round=1,ac,mute=false;
var $=function(i){return document.getElementById("rl-"+i)};
var color=function(n){return n===0?"g":RED.indexOf(n)>=0?"r":"k"};
var fm=function(n){return n>=1e6?+(n/1e6).toFixed(2)+"M":n>=1e3?+(n/1e3).toFixed(1)+"K":String(n)};
function range(f){var a=[];for(var n=1;n<=36;n++)if(f(n))a.push(n);return a}
var OUT=[["أول 12",range(function(n){return n<=12})],["ثاني 12",range(function(n){return n>12&&n<=24})],["ثالث 12",range(function(n){return n>24})],
["1–18",range(function(n){return n<=18})],["زوجي",range(function(n){return n%2===0})],["أحمر",RED,"r"],["أسود",range(function(n){return RED.indexOf(n)<0}),"k"],["فردي",range(function(n){return n%2===1})],["19–36",range(function(n){return n>18})],
["عمود 1",range(function(n){return n%3===1})],["عمود 2",range(function(n){return n%3===2})],["عمود 3",range(function(n){return n%3===0})]];
function save(){try{localStorage.setItem(KEY,String(bal+total()))}catch(e){}}
function total(){return phase==="done"?0:bets.reduce(function(s,b){return s+b.amt},0)}
function rnd(){var a=new Uint32Array(1),max=4294967295-(4294967296%37);do{crypto.getRandomValues(a)}while(a[0]>max);return a[0]%37}
function beep(f,d,type){if(mute||!ac)return;var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)}
var CSS="#rl{position:fixed;inset:30% 0 0;z-index:99999;display:flex;flex-direction:column;direction:rtl;color:#fff;background:linear-gradient(#240B46,#10091D);border-top:2px solid #F4C45E;border-radius:20px 20px 0 0;font-family:inherit}#rl button{font:inherit;color:#fff;border:1px solid #F4C45E66;border-radius:8px;background:#172D70;padding:6px 2px;touch-action:manipulation}#rl .bar{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:6px 10px;font-size:12px}#rl .bar button{min-width:34px}#rl-body{flex:1;overflow:auto;padding:0 8px 8px}#rl-wheel{position:relative;width:min(62vw,250px);aspect-ratio:1;margin:auto;direction:ltr}#rl-rot,#rl-rot>*{position:absolute;inset:0;width:100%;height:100%}#rl-ball{position:absolute;width:6%;transform:translate(-50%,-50%);left:50%;top:9%}#rl-msg{text-align:center;font-weight:900;color:#F4C45E;min-height:22px}#rl-msg.r,#rl .r{background:#c4161c}#rl-msg.k,#rl .k{background:#111}#rl-msg.g,#rl .g{background:#0a8a3a}#rl-hist{display:flex;gap:4px;justify-content:center;direction:ltr;min-height:22px;margin:4px}#rl-hist span{min-width:22px;border-radius:6px;text-align:center;font-size:12px;line-height:22px}#rl .grid{display:grid;gap:3px;margin-bottom:5px}#rl .c3{grid-template-columns:repeat(3,1fr)}#rl .c5{grid-template-columns:repeat(5,1fr)}#rl button.sel{outline:2px solid #37DFFF}#rl [data-n] small,#rl [data-o] small{display:block;font-size:9px;color:#F4C45E;line-height:1;min-height:9px}#rl .chips button{width:54px;height:54px;border-radius:50%;border:4px dashed #F4C45E;font-weight:900;font-size:12px}#rl .chips button.sel{outline:0;box-shadow:0 0 14px 4px #F4C45E}";
function build(){
 var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
 var nums='<button class="g" data-n="0" style="grid-column:1/-1">0<small></small></button>';for(var n=1;n<=36;n++)nums+='<button class="'+color(n)+'" data-n="'+n+'">'+n+'<small></small></button>';
 el=document.createElement("div");el.id="rl";
 el.innerHTML='<div class="bar"><button data-a="close">✕</button><b>ROULETTE (تدريبي)</b><span id="rl-rd"></span><button data-a="help">؟</button><button data-a="mute">🔊</button></div><div id="rl-body"><div id="rl-wheel"><div id="rl-rot"><img src="./roulette-wheel.webp" alt=""><canvas id="rl-cv" width="600" height="600"></canvas></div><img id="rl-ball" src="./roulette-ball.webp" alt=""></div><div id="rl-msg"></div><div id="rl-hist"></div><div id="rl-stats" style="text-align:center;font-size:11px"></div><div class="grid c5">'+[["1","رقم"],["2","رقمين"],["3","ثلاثة"],["4","أربعة"],["6","ستة"]].map(function(m){return '<button data-m="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div><div class="grid c3" style="direction:ltr">'+nums+'</div><div class="grid c3">'+OUT.map(function(o,i){return '<button class="'+(o[2]||"")+'" data-o="'+i+'">'+o[0]+'<small></small></button>'}).join("")+'</div></div><div class="bar chips">'+[[3e4,"#e8731a"],[15e4,"#7135C5"],[3e5,"#d6337c"],[15e5,"#111"]].map(function(c){return '<button data-c="'+c[0]+'" style="background:'+c[1]+'">'+fm(c[0])+'</button>'}).join("")+'</div><div class="bar"><b id="rl-bal"></b><span id="rl-tot"></span><button data-a="cancel">إلغاء الرهان</button><button data-a="refill">رصيد تدريبي جديد</button></div>';
 document.body.appendChild(el);drawNumbers();el.onclick=click;
}
function drawNumbers(){var x=$("cv").getContext("2d"),c=300,R=221,r=128,a=2*Math.PI/37;
 ORDER.forEach(function(n,i){var m=i*a-Math.PI/2;x.beginPath();x.arc(c,c,R,m-a/2,m+a/2);x.arc(c,c,r,m+a/2,m-a/2,true);x.closePath();x.fillStyle={r:"#c4161c",k:"#151515",g:"#0a8a3a"}[color(n)];x.fill();x.strokeStyle="#F4C45E";x.stroke();
 x.save();x.translate(c,c);x.rotate(i*a);x.fillStyle="#fff";x.font="bold 19px sans-serif";x.textAlign="center";x.fillText(n,0,-R+22);x.restore()})}
function numbers(n){
 if(mode==="1")return[n];
 if(mode==="2"){if(first===null){first=n;return null}var a=Math.min(first,n),b=Math.max(first,n);first=null;return(a===0&&b>=1&&b<=3)||(a>0&&(b-a===3||(b-a===1&&a%3!==0)))?[a,b]:false}
 if(n===0)return false;
 var row=Math.floor((n-1)/3),col=(n-1)%3;
 if(mode==="3")return[row*3+1,row*3+2,row*3+3];
 row=Math.min(row,10);
 if(mode==="4"){var t=row*3+Math.min(col,1)+1;return[t,t+1,t+3,t+4]}
 return range(function(k){return k>row*3&&k<=row*3+6});
}
function place(nums,at){if(bal<chip)return msg("الرصيد التدريبي لا يكفي");bal-=chip;var key=nums.join("-"),b=bets.filter(function(x){return x.key===key})[0];if(b)b.amt+=chip;else bets.push({key:key,nums:nums,amt:chip,at:at});beep(700,.08);msg("رهان على "+(nums.length<7?key:"المجموعة")+" يدفع "+(36/nums.length-1)+":1");save();paint()}
function click(e){var t=e.target.closest("button");if(!t)return;var d=t.dataset;
 if(d.a==="close")return close();
 if(d.a==="mute"){mute=!mute;t.textContent=mute?"🔇":"🔊";return}
 if(d.a==="help")return alert("اختر رقاقة ثم مكان الرهان. في «رقمين» اضغط رقمين متجاورين. في «ثلاثة/أربعة/ستة» اضغط رقماً من المجموعة.\nالدفع: 35، 17، 11، 8، 5 إلى 1، الدستات والأعمدة 2:1، الباقي 1:1.\nالرقائق للتسلية فقط وليست لها أي قيمة.");
 if(d.c){chip=+d.c;return paint()}
 if(d.m){mode=d.m;first=null;return paint()}
 if(phase!=="bet")return msg("الرهانات مغلقة");
 if(d.a==="cancel"){bal+=total();bets=[];first=null;save();return paint()}
 if(d.a==="refill"){if(!bets.length&&bal<15e5){bal=START;save();paint()}else msg("متاح عندما يقل رصيدك عن 1.5M بدون رهانات");return}
 if(d.o!==undefined)return place(OUT[d.o][1],"o"+d.o);
 if(d.n!==undefined){var s=numbers(+d.n);if(s===null)return msg("اختر الرقم الثاني");if(!s)return msg("اختيار غير صالح");place(s,"n"+d.n)}
}
function msg(t,c){$("msg").textContent=t;$("msg").className=c||""}
function paint(){
 [].forEach.call(el.querySelectorAll("[data-c],[data-m]"),function(b){b.classList.toggle("sel",+b.dataset.c===chip||b.dataset.m===mode)});
 [].forEach.call(el.querySelectorAll("[data-n],[data-o]"),function(b){var at=b.dataset.n!==undefined?"n"+b.dataset.n:"o"+b.dataset.o,s=0;bets.forEach(function(x){if(x.at===at)s+=x.amt});b.querySelector("small").textContent=s?"● "+fm(s):""});
 $("bal").textContent="🎲 "+bal.toLocaleString("en-US");$("tot").textContent="الرهان: "+fm(total());$("rd").textContent="جولة "+round;
 $("hist").innerHTML=hist.map(function(h){return '<span class="'+color(h.n)+'" title="'+h.t+'">'+h.n+'</span>'}).join("");
 var c={r:0,k:0,g:0};hist.forEach(function(h){c[color(h.n)]++});$("stats").textContent="أحمر "+c.r+" | أسود "+c.k+" | صفر "+c.g;
}
function ball(deg,r){var a=deg*Math.PI/180;$("ball").style.left=50+50*r*Math.sin(a)+"%";$("ball").style.top=50-50*r*Math.cos(a)+"%"}
function newRound(){phase="bet";bets=[];first=null;end=Date.now()+20000;msg("ابدأ الرهان");paint()}
function tick(){if(phase!=="bet")return;var s=Math.ceil((end-Date.now())/1000);if(s>0){msg((s<=5?"⚠️ آخر ":"ضع رهانك: ")+s);if(s<=5)beep(900,.05)}else spin()}
function spin(){phase="spin";first=null;result=rnd();$("body").scrollTop=0;msg("أغلقت الرهانات");
 var from=rot,to=rot+1440+Math.random()*360,fin=to+ORDER.indexOf(result)*STEP,t0=performance.now(),last=0;
 (function frame(now){var p=Math.max(0,Math.min(1,(now-t0)/6000)),q=1-Math.pow(1-p,3);rot=from+(to-from)*q;$("rot").style.transform="rotate("+rot+"deg)";
  var drop=Math.max(0,(p-.6)/.4);ball(fin+2520*(1-q),.86-.38*drop+Math.abs(Math.sin(drop*12))*.08*(1-drop));
  if(p<1){if(now-last>60+300*p){beep(1500-700*p,.03,"square");last=now}raf=requestAnimationFrame(frame)}else settle()})(t0);
}
function settle(){if(phase!=="spin")return;var stake=total(),win=0;bets.forEach(function(b){if(b.nums.indexOf(result)>=0)win+=b.amt*36/b.nums.length});
 phase="done";bal+=win;save();hist.unshift({n:result,t:new Date().toLocaleTimeString("ar-EG")});hist=hist.slice(0,10);paint();round++;
 msg("الرقم الفائز: "+result+(stake?(win?" | كسبت "+fm(win):" | خسرت "+fm(stake)):""),color(result));
 if(win){beep(600,.2);setTimeout(function(){beep(900,.4)},180);if(navigator.vibrate)navigator.vibrate(120)}else beep(180,.3);
 setTimeout(function(){if(on&&phase==="done")newRound()},5000);
}
function close(){if(!on)return false;on=false;clearInterval(timer);cancelAnimationFrame(raf);if(phase==="spin")settle();else if(phase==="bet"){bal+=total();bets=[];save()}el.style.display="none";return true}
window.openRoulette=function(){if(on)return;if(!el)build();try{var v=localStorage.getItem(KEY);if(v!==null&&isFinite(+v))bal=+v}catch(e){}try{ac=ac||new(window.AudioContext||window.webkitAudioContext)()}catch(e){}on=true;el.style.display="flex";newRound();timer=setInterval(tick,1000)};
window.RVRoulette={close:close};
})();
