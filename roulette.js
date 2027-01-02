/* REAL VOICE — ROULETTE: محفظة التطبيق + السيرفر هو المرجع الوحيد للنتيجة والرصيد */
(function(){
var ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],STEP=360/37,BET=20000,ROUND=30000;
/* [المفتاح، الاسم، المضاعف الكلي، اللون] — نفس خانات السيرفر */
var BOXES=[["zero","0",36,"g"],["dozen1","1-12",3],["dozen2","13-24",3],["dozen3","25-36",3],["red","أحمر",2,"r"],["black","أسود",2,"k"],["odd","فردي",2],["even","زوجي",2]];
var el,on=false,chip=0,S=null,at=0,timer,raf,busy=false,queue=[],sending=false,spunId=0,shownId=0,rot=0,ac,mute=false,CK="",chain=0;
var B=function(){return window.RV_BRIDGE};
var $=function(i){return document.getElementById("rl-"+i)};
var color=function(n){return n===0?"g":RED.indexOf(n)>=0?"r":"k"};
var fm=function(n){return n>=1e6?+(n/1e6).toFixed(2)+"M":n>=1e3?+(n/1e3).toFixed(1)+"K":String(n)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})};
function beep(f,d,type){if(mute||!ac)return;var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+d)}
var COL=["#d98a0b","#c4161c","#1746b5","#6b21c8"];
var CSS="#rl{position:fixed;inset:12% 0 0;z-index:99999;display:flex;flex-direction:column;direction:rtl;color:#fff;background:radial-gradient(circle at 50% 15%,#5a1d9e,#1b0736 65%);border-top:2px solid #F4C45E;border-radius:20px 20px 0 0;font-family:inherit}#rl button{font:inherit;color:#fff;padding:0;border:1px solid #d9a441;touch-action:manipulation}#rl-body{flex:1;overflow:auto;padding:0 6px}#rl .bar{display:flex;justify-content:space-between;align-items:center;padding:5px 10px;font-size:12px}#rl .bar button{background:#2b0f55;border-radius:8px;min-width:32px;height:28px}#rl-stage{position:relative;height:min(46vw,200px);direction:ltr}#rl-wheel{position:absolute;left:50%;top:50%;width:min(58vw,250px);aspect-ratio:1;transform:translate(-50%,-50%) scaleY(.76);}#rl-rot,#rl-rot>*{position:absolute;inset:0;width:100%;height:100%}#rl-ball{position:absolute;width:6%;transform:translate(-50%,-50%);left:50%;top:9%}#rl-time{position:absolute;left:0;top:4px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:20px;font-weight:900}#rl-time b{background:#210944;width:46px;height:46px;border-radius:50%;display:grid;place-items:center}#rl-hist{position:absolute;right:0;top:0;bottom:0;width:30px;overflow:hidden;border:1px solid #d9a441;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px 0}#rl-hist span{width:22px;flex:0 0 17px;border-radius:9px;font:700 11px/17px sans-serif;text-align:center}#rl .r{background:#c4161c}#rl .k{background:#141414}#rl .g{background:#0a8a3a}#rl-msg{text-align:center;font-weight:900;color:#ffd978;min-height:22px;margin:3px}#rl-table{direction:ltr;background:#0f5c35;border:4px solid #8a5a1c;border-radius:18px;padding:6px;box-shadow:inset 0 0 18px #000a}#rl-nums{display:grid;grid-template-columns:repeat(7,1fr);grid-auto-rows:30px}#rl-out{display:grid;grid-template-columns:repeat(4,1fr);margin-top:5px}#rl [data-b]{position:relative;font-weight:800;font-size:13px}#rl-nums [data-b=zero]{grid-row:1/7;grid-column:1}#rl-out button{height:42px;background:#3a1a0c;line-height:1.2}#rl small{display:block;font-size:10px;color:#ffd978}#rl [data-b]>i,.rl-fly{width:18px;height:18px;border-radius:50%;border:3px dashed #fff;box-sizing:border-box;pointer-events:none}#rl [data-b]>i{position:absolute;left:50%;top:50%}#rl [data-b]>em{position:absolute;right:1px;bottom:0;font:700 9px sans-serif;background:#000b;border-radius:4px;padding:0 2px;pointer-events:none}#rl [data-b].hit{outline:3px solid #ffe27a;box-shadow:0 0 16px #ffd23f;z-index:1}.rl-fly{position:fixed;z-index:100001}#rl .chips button{width:58px;height:58px;border-radius:50%;border:5px dashed #fff;font-weight:900;font-size:13px;transition:transform .15s}#rl .chips button.sel{transform:translateY(-6px);box-shadow:0 0 14px 5px #ffd23f}#rl-pop,#rl-ban{position:absolute;display:none;border:2px solid #ffd23f;text-align:center}#rl-pop{inset:26% 9% auto;background:linear-gradient(#6d1fb5,#24084a);border-radius:18px;padding:14px;z-index:3}#rl-pop img,#rl-ban img{width:34px;height:34px;border-radius:50%;object-fit:cover;vertical-align:middle}#rl-ban{left:8px;right:8px;top:38px;z-index:4;background:#137a3d;border-radius:30px;padding:5px}";
var next=null,holdUntil=0;
COL=COL.map(function(c){var v='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 106"><ellipse cx="50" cy="56" rx="48" ry="48" fill="#0007"/><circle cx="50" cy="50" r="48" fill="'+c+'"/><circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="11 11"/><circle cx="50" cy="50" r="33" fill="'+c+'" stroke="#ffe08a" stroke-width="3"/><ellipse cx="50" cy="32" rx="28" ry="14" fill="#fff3"/></svg>';return "url(data:image/svg+xml,"+encodeURIComponent(v).replace(/\(/g,"%28").replace(/\)/g,"%29").replace(/'/g,"%27")+") center/contain no-repeat"});
CSS+="#rl-rot{will-change:transform}#rl-wheel::before{content:'';position:absolute;inset:6% -2% -10%;border-radius:50%;background:radial-gradient(#000c 55%,#0000 72%)}#rl-table{transform:perspective(800px) rotateX(12deg);background:radial-gradient(ellipse at 50% 30%,#1d9a57,#0a4a2a 75%);border:6px solid;border-color:#f6d27a #b8801f #7a4f10 #b8801f;box-shadow:0 14px 0 #3d2406,0 20px 24px #000a,inset 0 0 22px #000b}#rl [data-b]{border-color:#f4c45e;text-shadow:0 2px 2px #000;box-shadow:inset 0 8px 8px #ffffff1f,inset 0 -6px 8px #0006}#rl [data-b]>i{width:24px;height:25px;border:0;margin:-3px}#rl .chips button{border:0;width:64px;height:68px;text-shadow:0 1px 3px #000;background-color:transparent!important}#rl .chips button.sel{box-shadow:none;filter:drop-shadow(0 0 7px #ffd23f)}.rl-fly{width:28px!important;height:30px!important;border:0!important}#rl [data-b].dim{opacity:.3}#rl [data-b].hit{opacity:1;outline:3px solid #fff;z-index:2;box-shadow:0 0 18px 6px #ffd23f,inset 0 0 14px #ffe98a}#rl [data-b].hit::after{content:'';position:absolute;inset:0;background:#fff6a8;animation:rlp .5s infinite alternate;pointer-events:none;mix-blend-mode:overlay}@keyframes rlp{from{opacity:.1}to{opacity:1}}#rl-pop{inset:44px 8% auto;box-shadow:0 0 30px #ffd23f}#rl-pop.lose{background:linear-gradient(#5a1420,#1d060b);border-color:#ff6b6b;box-shadow:0 0 24px #c4161c}#rl-pop h2{font-size:28px}";
CSS+="#rl [data-b].hit.mine{outline:4px solid #ffd23f;box-shadow:0 0 0 7px #fff,0 0 26px 12px #ffd23f;z-index:3}";
/* تصميم الصورة: الخلفية roulette-bg.webp (1080×1292) وفوقها العناصر الحية */
function skin(){
 var W=1080,H=1292,art=document.createElement("div");art.id="rl-art";
 var put=function(e,x,y,w,h){e.style.cssText+=";position:absolute;margin:0;left:"+x/W*100+"%;top:"+y/H*100+"%;width:"+w/W*100+"%;height:"+h/H*100+"%"};
 var st=document.createElement("style");
 st.textContent="#rl #rl-body{padding:0}#rl-art{position:relative;width:100%;aspect-ratio:1080/1292;background:url(./roulette-bg.webp) center/100% 100%;direction:ltr}#rl #rl-stage,#rl #rl-table,#rl #rl-nums,#rl #rl-out{position:absolute;inset:0;display:block;height:auto;margin:0;padding:0;border:0;background:none;box-shadow:none;transform:none;pointer-events:none}#rl [data-b]{pointer-events:auto;font-size:3.8vw;border-radius:3px;min-height:0}#rl #rl-out [data-b]{font-size:2.9vw;line-height:1.15}#rl #rl-out small{font-size:2.8vw}#rl #rl-wheel{transform:translate(-50%,-50%) scaleY(.66);max-width:none}#rl #rl-wheel::before{display:none}#rl #rl-time{border-radius:50%;font-size:6vw}#rl #rl-time b{width:80%;height:80%}#rl #rl-hist{justify-content:space-around;background:#1a0630;border:0}#rl #rl-hist span{width:4.6vw;flex:0 0 3.6vw;font:700 2.8vw/3.6vw sans-serif}#rl #rl-msg,#rl .rl-box{display:flex;align-items:center;justify-content:center;background:#2a0b52;border:2px solid #e0a93c;border-radius:12px;font-size:3.2vw;text-align:center;min-height:0}#rl #rl-chips{padding:0;direction:rtl;justify-content:space-around;align-items:center}#rl #rl-chips button{width:14.5vw;height:15.3vw;font-size:3.6vw}#rl #rl-bal,#rl #rl-tot{display:flex;align-items:center;justify-content:center;background:#1c0838;border-radius:20px;font-size:3.6vw;direction:rtl}";
 document.head.appendChild(st);
 var body=$("body"),stage=$("stage"),table=$("table"),msgEl=$("msg");
 [stage,table,msgEl,$("chips"),$("bal"),$("tot")].forEach(function(e){art.appendChild(e)});
 var crown=document.createElement("div");crown.className="rl-box";crown.textContent="👑";crown.style.fontSize="9vw";art.appendChild(crown);put(crown,866,625,185,212);
 body.appendChild(art);
 put($("wheel"),547,232,680,0);$("wheel").style.height="auto";
 put($("time"),45,106,145,145);put($("hist"),933,108,115,442);
 put(msgEl,30,378,240,95);put($("chips"),90,1000,900,155);
 put($("tot"),110,1190,165,66);put($("bal"),755,1190,215,66);
 var L=[262,250,238,224,210,198],R=[782,795,808,820,832,845],Y=[533,591,649,708,766,823,879];
 for(var n=1;n<=36;n++){var r=Math.floor((n-1)/6),c=(n-1)%6,w=(R[r]-L[r])/6,b=el.querySelector('#rl-nums [data-b="n'+n+'"]');put(b,L[r]+c*w,Y[r],w,Y[r+1]-Y[r])}
 put(el.querySelector('#rl-nums [data-b="zero"]'),104,535,136,342);
 [["dozen1",45,132],["dozen2",178,132],["dozen3",311,130],["even",442,119],["odd",562,111],["black",674,97],["red",772,114],["zero",888,148]].forEach(function(o){put(el.querySelector('#rl-out [data-b="'+o[0]+'"]'),o[1],888,o[2],84)});
 var dim=document.createElement("style");dim.textContent="#rl #rl-art [data-b].dim{opacity:1;filter:brightness(.4)}";document.head.appendChild(dim);
}
function build(){
 var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
 el=document.createElement("div");el.id="rl";
 var cell=function(k,t,c){return '<button data-b="'+k+'" class="'+(c||"")+'">'+t+'</button>'},nums=cell("zero","0","g");
 for(var n=1;n<=36;n++)nums+=cell("n"+n,n,color(n));
 el.innerHTML='<div class="bar"><button data-a="close">✕</button><b>ROULETTE</b><span id="rl-rd"></span><button data-a="help">؟</button><button data-a="mute">🔊</button></div><div id="rl-body"><div id="rl-stage"><div id="rl-wheel"><div id="rl-rot"><img src="./roulette-wheel.webp" alt=""><canvas id="rl-cv" width="600" height="600"></canvas></div><img id="rl-ball" src="./roulette-ball.webp" alt=""></div><div id="rl-time"><b id="rl-sec"></b></div><div id="rl-hist"></div></div><div id="rl-msg"></div><div id="rl-table"><div id="rl-nums">'+nums+'</div><div id="rl-out">'+[["dozen1","1-12"],["dozen2","13-24"],["dozen3","25-36"],["zero","0","g"],["red","أحمر","r"],["black","أسود","k"],["odd","فردي"],["even","زوجي"]].map(function(b){return cell(b[0],b[1]+"<small></small>",b[2])}).join("")+'</div></div></div><div class="bar chips" id="rl-chips"></div><div class="bar"><b id="rl-bal"></b><span id="rl-tot"></span></div><div id="rl-pop"></div><div id="rl-ban"></div>';
 document.body.appendChild(el);drawNumbers();el.onclick=click;skin();
}
function wins(k,n){if(k.charAt(0)==="n")return +k.slice(1)===n;if(k==="zero")return n===0;if(!n)return false;if(k.indexOf("dozen")===0)return Math.ceil(n/12)===+k.charAt(5);return k==="red"?color(n)==="r":k==="black"?color(n)==="k":k==="odd"?n%2===1:n%2===0}
function drawNumbers(){var x=$("cv").getContext("2d"),c=300,R=221,r=128,a=2*Math.PI/37;
 ORDER.forEach(function(n,i){var m=i*a-Math.PI/2;x.beginPath();x.arc(c,c,R,m-a/2,m+a/2);x.arc(c,c,r,m+a/2,m-a/2,true);x.closePath();x.fillStyle={r:"#c4161c",k:"#151515",g:"#0a8a3a"}[color(n)];x.fill();x.strokeStyle="#F4C45E";x.stroke();
 x.save();x.translate(c,c);x.rotate(i*a);x.fillStyle="#fff";x.font="bold 19px sans-serif";x.textAlign="center";x.fillText(n,0,-R+22);x.restore()})}
function msg(t){$("msg").textContent=t}
function elapsed(){return S?S.el+(Date.now()-at):0}
var cells=function(k){return el.querySelectorAll('[data-b="'+k+'"]')};
var target=function(k){var c=cells(k);return c[c.length-1]};
var mult=function(k,m){return k==="zero"?m.zero:k.charAt(0)==="n"?m.number:k.indexOf("dozen")===0?m.dozen:m.even};
function mine(){var m={},k;for(k in (S&&S.my)||{})m[k]=Number(S.my[k]);queue.forEach(function(q){if(S&&q.id===S.id)m[q.box]=(m[q.box]||0)+q.amount});return m}
function sum(o){var s=0;for(var k in o)s+=Number(o[k])||0;return s}
function money(){var w=queue.reduce(function(a,q){return a+q.amount},0);$("bal").textContent="👑 "+Math.max(0,S.balance-w).toLocaleString("en-US")}
function paint(){
 if(!S)return;var m=mine(),p=S.pool||{},c=S.cfg;
 if(CK!==c.chips.join()){CK=c.chips.join();if(c.chips.indexOf(chip)<0)chip=c.chips[0];$("chips").innerHTML=c.chips.map(function(v,i){return '<button data-c="'+v+'" style="background:'+COL[i]+'">'+fm(v)+'</button>'}).join("")}
 [].forEach.call(el.querySelectorAll("[data-c]"),function(b){b.classList.toggle("sel",+b.dataset.c===chip)});
 [].forEach.call(el.querySelectorAll("#rl-out [data-b] small"),function(x){x.textContent="x"+mult(x.parentNode.dataset.b,c.mult)});
 [].forEach.call(el.querySelectorAll("[data-b]"),function(b){
  var k=b.dataset.b,own=target(k)===b,v=own?m[k]||0:0,o=own?p[k]||0:0,key=v+"|"+o;if(b.dataset.v===key)return;b.dataset.v=key;
  [].forEach.call(b.querySelectorAll("i,em"),function(x){x.remove()});
  var add=function(col,dx,dy){var i=document.createElement("i");i.style.cssText="background:"+col+";transform:translate("+(dx-9)+"px,"+(dy-9)+"px)";b.appendChild(i)};
  if(o)add("#0a8fa8",-8,-3);
  if(v){var n=Math.min(5,Math.max(1,Math.round(v/c.chips[0]))),top=0;c.chips.forEach(function(x,i){if(v>=x)top=i});for(var j=0;j<n;j++)add(COL[top],5,3-j*3);var t=document.createElement("em");t.textContent=fm(v);b.appendChild(t)}
 });
 $("tot").textContent="رهانك: "+fm(sum(m));money();
}
function fly(from,to,col){
 if(!from||!to||!from.animate)return;var a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),d=document.createElement("div");
 d.className="rl-fly";d.style.cssText="left:"+(a.left+a.width/2-9)+"px;top:"+(a.top+a.height/2-9)+"px;background:"+col;document.body.appendChild(d);
 var x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
 d.animate([{transform:"translate(0,0) scale(1.8)"},{transform:"translate("+x/2+"px,"+(y/2-60)+"px) scale(1.5) rotate(200deg)",offset:.55},{transform:"translate("+x+"px,"+y+"px) scale(1) rotate(360deg)"}],{duration:450,easing:"ease-in-out"}).onfinish=function(){d.remove()};
}
function ball(deg,r){var a=deg*Math.PI/180;$("ball").style.left=50+50*r*Math.sin(a)+"%";$("ball").style.top=50-50*r*Math.cos(a)+"%"}
var who=function(p){return (p.photo?'<img src="'+esc(p.photo)+'" alt="">':"👤")+" "+esc(p.name)};
function history(h){$("hist").innerHTML=h.slice(0,10).map(function(n){return '<span class="'+color(n)+'">'+n+'</span>'}).join("")}
function reveal(){
 if(!S||S.result===null||shownId===S.id)return;shownId=S.id;
 var n=S.result,m=mine(),stake=sum(m),win=0,id=S.id,k;
 for(k in m)if(wins(k,n))win+=m[k]*mult(k,S.myMult);
 [].forEach.call(el.querySelectorAll("[data-b]"),function(b){var key=b.dataset.b;
  b.classList.add(wins(key,n)?"hit":"dim");if(wins(key,n)){if(m[key])b.classList.add("mine");if(m[key]&&target(key)===b)for(var j=0;j<4;j++)setTimeout(fly,j*120,b,$("bal"),"#ffd23f")}
  else [].forEach.call(b.querySelectorAll("i,em"),function(x){x.style.opacity=0;x.style.transition="opacity .8s"})});
 msg("الرقم الفائز: "+n);history(S.history[0]===n?S.history:[n].concat(S.history));money();B().setWallet(S.balance);
 var title=win?"🎉 كسبت +"+fm(win):stake?"😔 خسرت "+fm(stake):"الرقم الفائز";
 $("pop").className=stake&&!win?"lose":"";
 $("pop").innerHTML='<h2 style="margin:0">'+title+'</h2><div class="'+color(n)+'" style="margin:8px auto;width:64px;height:64px;border-radius:50%;border:3px solid #ffd23f;font:900 30px/64px sans-serif">'+n+'</div>'+(stake?'<div>رهانك: '+fm(stake)+'</div>':'')+(S.winners||[]).map(function(p,i){return '<p style="margin:4px">'+(i+1)+". "+who(p)+" 👑 "+fm(p.win)+'</p>'}).join("");
 $("pop").style.display="block";holdUntil=Date.now()+4500;
 var top=(S.winners||[])[0];if(top){var b=$("ban");b.innerHTML="🎉 تهانينا "+who(top)+" كسب "+fm(top.win);b.style.display="block";if(b.animate)b.animate([{transform:"translateX(110%)"},{transform:"none",offset:.12},{transform:"none",offset:.85},{transform:"translateX(-110%)"}],{duration:4500}).onfinish=function(){b.style.display="none"}}
 if(win){beep(600,.2);setTimeout(function(){beep(900,.4)},180);if(navigator.vibrate)navigator.vibrate(120)}
}
function spin(n,dur){cancelAnimationFrame(raf);
 var from=rot%360,to=from+1440,fin=to+ORDER.indexOf(n)*STEP,t0=performance.now(),last=0;
 (function frame(now){var p=Math.max(0,Math.min(1,(now-t0)/dur)),q=1-Math.pow(1-p,3);rot=from+(to-from)*q;$("rot").style.transform="rotate("+rot+"deg)";
  var drop=Math.max(0,(p-.6)/.4);ball(fin+2520*(1-q),.86-.38*drop+Math.abs(Math.sin(drop*12))*.08*(1-drop));
  if(p<1){if(now-last>60+300*p){beep(1500-700*p,.03,"square");last=now}raf=requestAnimationFrame(frame)}else{raf=0;reveal()}})(t0);
}
function apply(r){
 if(S&&r.id<S.id)return;r.rx=r.rx||Date.now();
 if(S&&r.id>S.id){
  if(raf||Date.now()<holdUntil){next=r;return}
  /* الرد اتأخر والجولة خلصت: اعرض نتيجتها الأول */
  if(r.id===S.id+1&&shownId!==S.id&&sum(mine())&&r.prev!=null){next=r;S.result=r.prev;S.balance=r.balance;S.winners=[];S.myMult=S.myMult||S.cfg.mult;spunId=S.id;msg("جاري إعلان النتيجة…");spin(r.prev,3000);return}
 }var old=S&&S.id===r.id?S.pool||{}:null,fresh=!S||S.id!==r.id;
 S=r;at=r.rx;$("rd").textContent="جولة "+(r.id%100000);
 if(fresh){[].forEach.call(el.querySelectorAll("[data-b]"),function(b){b.classList.remove("hit","dim","mine");b.dataset.v=""});$("pop").style.display="none"}
 paint();
 if(old)for(var k in r.pool)if(r.pool[k]>(old[k]||0))fly($("rd"),target(k),"#0a8fa8");
 if(r.result===null){history(r.history);B().setWallet(r.balance)}
 else if(spunId!==r.id){spunId=r.id;$("body").scrollTop=0;msg("أغلقت الرهانات 🔒");spin(r.result,Math.max(1000,Math.min(6000,ROUND-r.el-4500)))}
}
function poll(){
 if(!on||busy||sending)return;busy=true;var c=chain;
 B().api("roulette/state",{}).then(function(r){busy=false;if(!on||sending||c!==chain)return;if(r&&r.ok)apply(r);else msg((r&&r.error)||"تعذر الاتصال")}).catch(function(){busy=false;if(on)msg("تعذر الاتصال… بنحاول آخر")});
}
function tick(){
 if(next&&!raf&&Date.now()>=holdUntil){var q=next;next=null;apply(q)}
 if(!S)return poll();var e=elapsed(),s=Math.max(0,Math.ceil((BET-e)/1000));
 $("sec").textContent=s;$("time").style.background="conic-gradient(#ffd23f "+s/20*360+"deg,#4b2380 0)";
 if(e<BET)msg("بدء الرهان 🪙");
 if(e>=ROUND||(e>=BET&&S.result===null)||Date.now()-at>2000)poll();
}
/* الرقاقة تظهر فورًا، والطلبات تتبعت واحد ورا التاني */
function send(){
 if(sending||!queue.length)return;sending=true;var q=queue[0];
 var done=function(r,err){queue.shift();sending=false;chain++;
  if(r&&r.ok){if(S&&S.id===r.id){S.my=r.my;S.balance=r.balance}B().setWallet(r.balance)}else B().toast((r&&r.error)||err||"تعذر تسجيل الرهان");
  paint();send()};
 B().api("roulette/bet",{box:q.box,amount:q.amount}).then(function(r){done(r)}).catch(function(e){done(null,e&&e.message)});
}
function bet(box){
 if(B().isGuest())return B().toast("سجّل دخولك الأول");
 if(!S||elapsed()>=BET-500)return B().toast("الرهانات مقفولة، انتظر الجولة الجاية");
 var w=queue.reduce(function(a,q){return a+q.amount},0);
 if(S.balance-w<chip)return B().toast("رصيدك غير كافٍ");
 if((mine()[box]||0)+chip>S.cfg.maxBet||sum(mine())+chip>S.cfg.maxRound)return B().toast("تعديت حد الرهان");
 queue.push({box:box,amount:chip,id:S.id});
 fly(el.querySelector('[data-c="'+chip+'"]'),target(box),COL[S.cfg.chips.indexOf(chip)]);beep(700,.08);if(navigator.vibrate)navigator.vibrate(20);
 setTimeout(paint,420);money();send();
}
function click(e){var t=e.target.closest("button");if(!t)return;var d=t.dataset;
 if(d.a==="close")return close();
 if(d.a==="mute"){mute=!mute;t.textContent=mute?"🔇":"🔊";return}
 if(d.a==="help")return B().toast("اختر رقاقة ثم خانة. الرهان بيتخصم من محفظتك ولا يمكن يتلغي، والأرباح بتنزل تلقائي.");
 if(d.c){chip=+d.c;return paint()}
 if(d.b)bet(d.b);
}
function close(){if(!on)return false;on=false;clearInterval(timer);cancelAnimationFrame(raf);raf=0;el.style.display="none";return true}
window.openRoulette=function(){if(on)return;if(!el)build();try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}on=true;S=null;CK="";shownId=0;next=null;holdUntil=0;spunId=0;busy=false;el.style.display="flex";msg("جاري التحميل…");poll();timer=setInterval(tick,500)};
window.RVRoulette={close:close};
})();
