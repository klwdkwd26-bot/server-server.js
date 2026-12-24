/* إطارات الغرف: مركز 1 و2 و3 + إطار خاص بـ ID — التحكم من app_settings/roomFrames */
(function(){
var DEF={"1": "https://klwdkwd26-bot.github.io/server-server.js/rv-d8d7bcd955.webp", "2": "https://klwdkwd26-bot.github.io/server-server.js/rv-545cf5978c.webp", "3": "https://klwdkwd26-bot.github.io/server-server.js/rv-048f8bf241.webp"},cfg={},args,boxes={},bound;
var CSS=".rooms-grid .room-sq{aspect-ratio:auto!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;min-width:0}.rooms-grid .room-sq .room-sq-media{position:relative!important;inset:auto!important;width:100%!important;height:auto!important;aspect-ratio:1/1!important;border-radius:14px;overflow:hidden}.rooms-grid .room-sq .room-sq-name{position:static!important;background:none!important;padding:7px 2px 0!important;text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rooms-grid .room-sq .room-sq-name .room-sq-flag{position:static;display:inline-flex;width:20px;height:20px;font-size:17px;background:none;border:0;margin-inline-end:5px;vertical-align:middle;backdrop-filter:none}.rooms-grid .room-sq .room-sq-live-pill{top:auto;right:auto;left:8px;bottom:8px}.rooms-grid .room-sq .rf-img{position:absolute;top:0;left:0;width:100%;aspect-ratio:1/1;z-index:4;pointer-events:none}.rooms-grid .room-sq.rf .room-sq-media{margin:11% 4.5% 6%!important;width:91%!important;aspect-ratio:91/83!important;border-radius:10px}.rooms-grid .room-sq.rf .room-sq-live-pill{left:11%;bottom:10%}";
var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
var ok=function(s){return /^(data:image\/|https:\/\/)/.test(String(s||""))};
function paint(){Object.keys(boxes).forEach(function(k){args=boxes[k];one()})}
function one(){
 if(!args)return;var box=args.box,items=args.items,cards={};
 [].forEach.call(box.querySelectorAll("[data-room]"),function(c){cards[c.getAttribute("data-room")]=c;c.classList.remove("rf");var fl=c.querySelector(".room-sq-flag"),nm=c.querySelector(".room-sq-name");if(fl&&nm&&fl.parentNode!==nm)nm.insertBefore(fl,nm.firstChild);var o=c.querySelector(".rf-img");if(o)o.remove()});
 items.forEach(function(r){if(cards[r.id])box.appendChild(cards[r.id])});
 var top=String(cfg.top||"");
 function pinTop(){if(top)items.some(function(r){var c=cards[r.id];if(c&&(r.uid===top||r.owner===top)){box.insertBefore(c,box.firstChild);return true}return false})}
 if(cfg.enabled===false)return pinTop();
 var rank=[],used={},sorted=items.slice().sort(function(a,b){return b.n-a.n});
 [1,2,3].forEach(function(p){var pin=String((cfg["r"+p]||{}).id||"");if(pin)items.some(function(r){if(r.uid===pin&&!used[r.id]){rank[p]=r;used[r.id]=1;return true}return false})});
 [1,2,3].forEach(function(p){if(rank[p])return;sorted.some(function(r){if(used[r.id])return false;rank[p]=r;used[r.id]=1;return true})});
 function frame(r,src){var c=cards[r.id];if(!c||!ok(src))return;var i=c.querySelector(".rf-img")||c.appendChild(document.createElement("img"));i.className="rf-img";i.alt="";i.src=src;c.classList.add("rf")}
 [3,2,1].forEach(function(p){var r=rank[p];if(!r||!cards[r.id])return;box.insertBefore(cards[r.id],box.firstChild);var v=(cfg["r"+p]||{}).img;frame(r,ok(v)?v:DEF[p]);});
 pinTop();
 var custom=cfg.custom||{};items.forEach(function(r){var x=custom[r.owner]||custom[r.uid];if(x)frame(r,x.img||DEF[x.p])});
}
window.RVRoomFrames={defaults:DEF,apply:function(box,items,db){boxes[box.id]={box:box,items:items};if(db&&!bound){bound=true;db.ref("app_settings/roomFrames").on("value",function(s){cfg=s.val()||{};paint()},function(){bound=false})}paint()}};
})();
