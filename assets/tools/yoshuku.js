/* 預祝日和：全部在瀏覽器裡跑，寫的內容不上傳。改完跑 make_page.py */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)}, $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var D=JSON.parse($("#ys-data").textContent), URL_="https://tools.knittinghiyori.com/yoshuku-future-diary/", FONT='"LXGW WenKai TC","Kaiti TC","BiauKai",serif', RED="#c8341e", INK="#16120f";
function el(tag,props,kids){var e=document.createElement(tag);Object.keys(props||{}).forEach(function(k){if(k==="on")Object.keys(props.on).forEach(function(n){e.addEventListener(n,props.on[n])});else if(k in e)e[k]=props[k];else e.setAttribute(k,props[k])});(kids||[]).forEach(function(c){e.append(c)});return e}
function pad(n){return String(n).padStart(2,"0")}
function key(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parse(k){var p=k.split("-");return new Date(+p[0],p[1]-1,+p[2])}
function nice(k){var d=parse(k);return d.getFullYear()+" 年 "+(d.getMonth()+1)+" 月 "+d.getDate()+" 日 星期"+"日一二三四五六"[d.getDay()]}
var isDay=function(k){return typeof k==="string"&&/^\d{4}-\d\d-\d\d$/.test(k)&&key(parse(k))===k};
var toastT;function toast(t){var e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove("on")},2600)}

/* ── 統計：只收代號與數字，不收任何文字 ── */
var DEBUG=/[?&]hy_debug=1/.test(location.search), LIVE=/(^|\.)knittinghiyori\.com$/.test(location.hostname);
var PARAMS={tool_start:["entry_point"],tool_result:["option","source"],feature_used:["feature","result","count_bucket"],"export":["method"],share:["method","content_type"],faq_open:["option"],app_interest_clicked:["price_choice"],cta_click:["cta_id","cta_type","link_url"]};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function statsOn(){return ls("ys_stats")!=="off"}
function loadGA(){
  if(!LIVE||!statsOn()||window.gtag)return;
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag("js",new Date());
  var set={content_group:"tool",tool_id:"yoshuku",page_lang:"zh-Hant",page_title:"工具|預祝日和|寫未來日記與描寫字帖"};if(DEBUG)set.debug_mode=true;
  gtag("set",set);gtag("config","G-ZQZHTYTRMQ");
  var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ";document.head.appendChild(s);
}
window.__ysEvents=[];
function track(name,p){try{
  var out={};(PARAMS[name]||[]).forEach(function(k){var v=p?p[k]:undefined;if(v===undefined)return;
    if(k==="link_url"){out[k]=String(v).split(/[?#]/)[0];return}
    if(typeof v==="number"||/^[A-Za-z0-9_+\-]{1,24}$/.test(v))out[k]=v});
  window.__ysEvents.push([name,out]);if(DEBUG)console.log("[hy-tool]",name,out);
  if(statsOn()){if(window.gtag)gtag("event",name,out)}
}catch(e){}}
var once={};function trackOnce(id,name,p){if(once[id])return;once[id]=1;track(name,p)}
function bucket(n){return n<4?"1-3":n<7?"4-6":n<10?"7-9":"10"}

/* ── 存檔：IndexedDB；無痕模式打不開時先放記憶體並提醒 ── */
var S={v:1,wishes:[],won:[],diary:{},thanks:{}}, db=null, memOnly=false, saveT;
function openDB(){return new Promise(function(ok){try{var r=indexedDB.open("yoshuku",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){db=r.result;ok()};r.onerror=r.onblocked=function(){memOnly=true;ok()}}catch(e){memOnly=true;ok()}})}
function readDB(){return new Promise(function(ok){if(!db)return ok(null);var r=db.transaction("kv").objectStore("kv").get("state");r.onsuccess=function(){ok(r.result||null)};r.onerror=function(){ok(null)}})}
function write(){clearTimeout(saveT);saveT=0;if(!db)return Promise.resolve(false);return new Promise(function(ok){try{var t=db.transaction("kv","readwrite");t.objectStore("kv").put(S,"state");t.oncomplete=function(){ok(true)};t.onerror=t.onabort=function(){ok(false)}}catch(e){ok(false)}}).then(function(good){if(!good)toast("沒存成功，請先下載備份檔");return good})}
function save(){clearTimeout(saveT);saveT=setTimeout(write,300)}
function flush(){if(saveT)write()}
addEventListener("pagehide",flush);document.addEventListener("visibilitychange",function(){if(document.hidden)flush()});
var str=function(x,n){return typeof x==="string"?x.replace(/\s+/g," ").trim().slice(0,n):""};
function cleanStrokes(a){if(!Array.isArray(a))return [];return a.slice(0,3000).filter(function(s){return s&&Number.isInteger(s.c)&&s.c>=0&&s.c<60&&Array.isArray(s.p)&&s.p.length%3===0&&s.p.every(Number.isFinite)}).map(function(s){return{c:s.c,p:s.p}})}
/* 匯入的檔案可能被改過：只收認得的欄位和長度 */
function clean(o){
  var r={v:1,wishes:[],won:[],diary:{},thanks:{}};if(!o||typeof o!=="object")return null;if(!o.diary&&!o.wishes&&!o.thanks)return null;
  (Array.isArray(o.wishes)?o.wishes:[]).slice(0,10).forEach(function(w){if(w)r.wishes.push({t:str(w.t,30),done:isDay(w.done)?w.done:""})});
  (Array.isArray(o.won)?o.won:[]).slice(0,500).forEach(function(w){if(w&&str(w.t,30))r.won.push({t:str(w.t,30),done:isDay(w.done)?w.done:""})});
  Object.keys(o.diary||{}).forEach(function(k){var e=o.diary[k];if(isDay(k)&&e&&str(e.t,60)){r.diary[k]={t:str(e.t,60),f:isDay(e.f)?e.f:k,ink:cleanStrokes(e.ink),done:isDay(e.done)?e.done:""}}});
  Object.keys(o.thanks||{}).forEach(function(k){var a=o.thanks[k];if(isDay(k)&&Array.isArray(a)){a=a.slice(0,10).map(function(x){return str(x,40)});if(a.some(Boolean))r.thanks[k]=a}});
  return r}

/* ── 球瓶 ── */
var POS=[[165,196],[131,150],[199,150],[97,110],[165,110],[233,110],[63,76],[131,76],[199,76],[267,76]];
var BODY="M0 0C-9 0-13-10-13-22C-13-36-5-42-5-52C-5-58-7-61-7-66C-7-73-4-77 0-77C4-77 7-73 7-66C7-61 5-58 5-52C5-42 13-36 13-22C13-10 9 0 0 0Z", STRIPE="M-5.4-55H5.4M-5.2-50H5.2";
function drawPins(){
  var s='<svg viewBox="40 14 250 190" role="img" aria-label="'+pinText()+'">';
  for(var i=9;i>=0;i--){var w=S.wishes[i],k=.62+POS[i][1]/520;s+='<g transform="translate('+POS[i][0]+' '+POS[i][1]+') scale('+k.toFixed(2)+')"><g class="pin'+(w&&w.t?"":" empty")+(w&&w.done?" down":"")+'"><path class="b" d="'+BODY+'"/><path class="s" d="'+STRIPE+'"/></g></g>'}
  $("#pins").innerHTML=s+"</svg>";
  var h=S.wishes[0],p=$("#head-line");p.textContent="";
  if(h&&h.t){p.append(h.done?"一號瓶倒下了":"一號瓶",el("b",{textContent:h.t}))}else p.append(el("button",{type:"button",className:"txt",textContent:"先選一個一號瓶願望",on:{click:function(){tab("pins",true);if(!S.wishes.length)addWish();else $("#wishes input").focus()}}}));
  $("#btn-head").hidden=!(h&&h.t&&!h.done);
}
function pinText(){var n=S.wishes.filter(function(w){return w.t}).length,d=S.wishes.filter(function(w){return w.t&&w.done}).length;return "10 支保齡球瓶，放了 "+n+" 個願望，倒下 "+d+" 支"}
function addWish(){if(S.wishes.length>=10)return;S.wishes.push({t:"",done:""});drawWishes();var a=$$("#wishes input");a[a.length-1].focus()}
function drawWishes(){
  var L=$("#wishes");L.textContent="";
  S.wishes.forEach(function(w,i){
    var inp=el("input",{type:"text",value:w.t,maxLength:30,placeholder:i?"下一個願望":"例：每天早起半小時"});inp.setAttribute("aria-label",(i+1)+" 號瓶的願望");
    inp.addEventListener("input",function(){w.t=inp.value;if(!w.t.trim())w.done="";start();save();drawPins();ops()});
    var box=el("div",{className:"ops"}),li=el("li",{className:(i?"":"head")+(w.done?" done":"")},[el("div",{className:"top"},[el("span",{className:"no",textContent:i+1}),inp]),box]);
    function ops(){var ks=[];
      if(w.t.trim())ks.push(el("button",{type:"button",className:"txt",textContent:w.done?"扶起來":"實現了，推倒",on:{click:function(){w.done=w.done?"":key(new Date());save();drawWishes();if(w.done){track("feature_used",{feature:"first_pin",result:i?"pin_down":"head_down"});toast(allDown()?"全倒！10 個願望都實現了":i?"倒下一支，恭喜你":"一號瓶倒下了，恭喜你")}}}}));
      if(i&&!w.done&&w.t.trim())ks.push(el("button",{type:"button",className:"txt",textContent:"設為一號瓶",on:{click:function(){head(i)}}}));
      ks.push(el("button",{type:"button",className:"txt",textContent:"拿掉","aria-label":"拿掉 "+(i+1)+" 號瓶",on:{click:function(){S.wishes.splice(i,1);save();drawWishes()}}}));
      box.replaceChildren.apply(box,ks)}
    ops();L.append(li)});
  $("#btn-add").hidden=S.wishes.length>=10;$("#btn-new").hidden=!allDown();
  $("#btn-pick").disabled=open_().length<2;
  $("#won").hidden=!S.won.length;$("#won-n").textContent=S.won.length;$("#won-l").replaceChildren.apply($("#won-l"),S.won.map(function(w){return el("li",{},[el("q",{textContent:w.t}),el("small",{textContent:w.done?nice(w.done)+" 實現":""})])}));
  drawPins()}
function open_(){return S.wishes.filter(function(w){return w.t.trim()&&!w.done})}
function allDown(){return S.wishes.length===10&&S.wishes.every(function(w){return w.t.trim()&&w.done})}
function head(i){var w=S.wishes.splice(i,1)[0];S.wishes.unshift(w);save();drawWishes()}
$("#btn-add").onclick=addWish;
$("#btn-new").onclick=function(){S.won=S.wishes.concat(S.won);S.wishes=[];save();drawWishes()};

/* 幫我選一號瓶 */
var pickW=null,TIPS={"作息":"從固定睡覺或起床的時間開始。","身體":"從每天走一小段路開始。","心態":"從睡前寫感謝開始。","學習":"從每天 10 分鐘開始。"};
$("#btn-pick").onclick=function(){pickW=null;$("#pick-ok").disabled=true;$("#pick-small").hidden=true;$("#pick-t").value="";$("#pick-tip").textContent="";$$('input[name=small]').forEach(function(r){r.checked=false});
  $("#pick-l").replaceChildren.apply($("#pick-l"),open_().map(function(w){return el("label",{className:"radio"},[el("input",{type:"radio",name:"pw",on:{change:function(){pickW=w;$("#pick-ok").disabled=false}}}),el("span",{textContent:w.t})])}));
  chips("#pick-k",Object.keys(TIPS).map(function(k){return[k,k]}),null,function(k){$("#pick-tip").textContent=TIPS[k]});$("#dlg-pick").showModal()};
$$('input[name=small]').forEach(function(r){r.onchange=function(){$("#pick-small").hidden=r.value!=="no"}});
$("#pick-ok").onclick=function(){var t=$("#pick-small").hidden?"":$("#pick-t").value.trim();var i=S.wishes.indexOf(pickW);if(i<0)return;
  if(t){if(S.wishes.length<10)S.wishes.unshift({t:t,done:""});else{pickW.t=t;head(i)}save();drawWishes()}else head(i);
  $("#dlg-pick").close();track("feature_used",{feature:"first_pin",result:"picked"});toast("一號瓶選好了")};

/* ── 寫未來 ── */
var today=key(new Date()), scene=D.scenes[0].id, tone="", dsel="0", shown=[], cur=function(){return S.diary[today]};
function chips(sel,list,val,fn){var box=$(sel);box.replaceChildren.apply(box,list.map(function(x){return el("button",{type:"button",className:"chip",textContent:x[1],"aria-pressed":String(x[0]===val),on:{click:function(ev){Array.prototype.forEach.call(box.children,function(c){c.setAttribute("aria-pressed",String(c===ev.currentTarget))});fn(x[0])}}})}))}
function plus(m,y){var d=new Date(),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+m+12*y);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return key(d)}
function futureDay(){return dsel==="0"?today:dsel==="3m"?plus(3,0):dsel==="1y"?plus(0,1):(isDay($("#d-pick").value)?$("#d-pick").value:today)}
function sentence(l,t){var k=t||l[1],e=D.tones[k].ends;return l[0]+"，"+(t?e[Math.floor(Math.random()*e.length)]:e[l[2]])+"。"}
function suggest(){
  var L=D.scenes.filter(function(s){return s.id===scene})[0].lines,pool=L.filter(function(l){return shown.indexOf(l[0])<0});
  if(pool.length<3){shown=[];pool=L.slice()}
  var pick=[];while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  shown=shown.concat(pick.map(function(l){return l[0]}));
  $("#sug").replaceChildren.apply($("#sug"),pick.map(function(l){var t=sentence(l,tone);return el("li",{},[el("button",{type:"button",textContent:t,on:{click:function(){use(t,"generator")}}})])}))}
function use(t,src){var e=$("#entry");e.value=t;e.dispatchEvent(new Event("input"));e.focus({preventScroll:true});$(".page").scrollIntoView({block:"center"});track("feature_used",{feature:"future_diary",result:src})}
function start(){trackOnce("start","tool_start",{entry_point:"direct"})}
function setEntry(t){
  t=t.replace(/\n/g,"");var c=cur();
  if(!t.trim()){if(c)delete S.diary[today]}
  else if(!c)S.diary[today]={t:t,f:futureDay(),ink:[],done:""};
  else{if(c.t.trim()!==t.trim())c.ink=[];c.t=t}
  save();drawEntry()}
function drawEntry(){
  var c=cur(),t=$("#entry").value;$("#when").textContent=nice(c?c.f:futureDay());$("#count").textContent=t.length+" / 60";
  $("#saved").textContent=c?(memOnly?"這個瀏覽器不能存檔":"已存在這台裝置"):"";
  ["#btn-trace","#btn-pdf","#btn-card"].forEach(function(s){$(s).disabled=!t.trim()});
  var im=$("#mine");if(c&&c.ink.length){im.src=inkImage(c);im.hidden=false}else im.hidden=true;$("#btn-trace").textContent=c&&c.ink.length?"再描寫一次":"描寫一遍";
  drawPast()}
function drawPast(){var ks=Object.keys(S.diary).filter(function(k){return k!==today}).sort().reverse();$("#past-n").textContent=ks.length;
  $("#past").replaceChildren.apply($("#past"),ks.map(function(k){var e=S.diary[k];return el("li",{},[el("q",{textContent:e.t}),el("small",{textContent:nice(k)+" 寫"+(e.f!==k?"，給 "+nice(e.f):"")}),el("button",{type:"button",className:"txt",textContent:e.done?"取消實現":"實現了",on:{click:function(){e.done=e.done?"":key(new Date());save();drawPast();if(e.done)track("feature_used",{feature:"future_diary",result:"came_true"})}}}),e.done?el("span",{className:"done-l",textContent:" "+nice(e.done)+" 實現"}):""])}))}
$("#entry").addEventListener("input",function(){start();if(/\n/.test(this.value))this.value=this.value.replace(/\n/g,"");setEntry(this.value);if(this.value.trim())trackOnce("result","tool_result",{option:"future_diary",source:scene})});
$("#btn-more").onclick=function(){start();suggest()};
$("#btn-head").onclick=function(){start();use(("今天「"+S.wishes[0].t.trim()+"」實現了，我很開心。").slice(0,60),"head_pin")};
$$("[data-use]").forEach(function(b){b.onclick=function(){var p=b.dataset.use.split(":"),s=D.scenes.filter(function(x){return x.id===p[0]})[0];scene=p[0];drawScenes();shown=[];suggest();tab("future");start();use(sentence(s.lines[+p[1]]),"example")}});
function drawScenes(){chips("#scenes",D.scenes.map(function(s){return[s.id,s.name]}),scene,function(id){scene=id;shown=[];start();suggest()})}
function setDate(){var c=cur();if(c){c.f=futureDay();save()}drawEntry()}
function drawDates(){chips("#dates",[["0","今天"],["3m","三個月後"],["1y","一年後"],["pick","自己選"]],dsel,function(v){dsel=v;$("#d-pick").hidden=v!=="pick";if(v==="pick"&&!$("#d-pick").value)$("#d-pick").value=plus(1,0);setDate()})}
$("#d-pick").onchange=setDate;

/* ── 分頁 ── */
function tab(n,focus){["future","thanks","pins"].forEach(function(x){var on=x===n,b=$("#tab-"+x);b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;$("#p-"+x).hidden=!on});if(focus)$(".tabs").scrollIntoView({block:"start"})}
["future","thanks","pins"].forEach(function(n,i,a){var b=$("#tab-"+n);b.onclick=function(){tab(n)};b.onkeydown=function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;var m=a[(i+d+3)%3];tab(m);$("#tab-"+m).focus()}});

/* ── 感謝 ── */
var HINT=["今天天氣很舒服","有人幫我留了位子","晚餐很好吃","身體陪我走完今天","朋友傳來一則訊息","準時搭上車","今天的自己願意開始","學會了一件小事","有一段安靜的時間","有床可以好好睡"];
function drawThanks(){var a=S.thanks[today]||[],L=$("#thx");L.textContent="";
  for(var i=0;i<10;i++)(function(i){var inp=el("input",{type:"text",maxLength:40,value:a[i]||"",placeholder:HINT[i],enterKeyHint:"next"});inp.setAttribute("aria-label","第 "+(i+1)+" 件感謝");var li=el("li",{className:a[i]?"on":""},[inp,el("span",{textContent:"謝謝！"})]);
    inp.oninput=function(){start();var x=S.thanks[today]||(S.thanks[today]=["","","","","","","","","",""]);x[i]=inp.value;li.className=inp.value.trim()?"on":"";if(!x.some(function(y){return y&&y.trim()}))delete S.thanks[today];save();cnt()};
    inp.onkeydown=function(e){if(e.key==="Enter"){if(e.isComposing)return;e.preventDefault();var n=$$("#thx input")[i+1];if(n)n.focus();else inp.blur()}};L.append(li)})(i);cnt()}
function thx(){return (S.thanks[today]||[]).filter(function(x){return x&&x.trim()})}
function cnt(){var n=thx().length;$("#thx-n").textContent=n?n<10?"寫了 "+n+" 件":"10 件都寫好了":"";$("#btn-thx").disabled=$("#btn-thx-copy").disabled=!n}
$("#btn-thx").onclick=function(){write();track("feature_used",{feature:"gratitude",result:"saved",count_bucket:bucket(thx().length)});trackOnce("result","tool_result",{option:"gratitude"});after("寫好了，今天辛苦了")};
$("#btn-thx-copy").onclick=function(){copy(thx().map(function(x,i){return(i+1)+". "+x.trim()+"，謝謝！"}).join("\n")+"\n\n預祝日和 "+URL_)};
function after(t){$("#after-h").textContent=t;$("#after").hidden=false;$("#after").scrollIntoView({block:"center"})}
function copy(t){function ok(){toast("複製好了");track("export",{method:"copy_text"})}
  function old(){var a=el("textarea",{value:t});(document.querySelector("dialog[open]")||document.body).append(a);a.select();var y=false;try{y=document.execCommand("copy")}catch(e){}a.remove();y?ok():toast("這個瀏覽器不能複製，請自己選取文字")}
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,old);else old()}

/* ── 字型 ── */
function fontReady(t){if(!document.fonts)return Promise.resolve();return Promise.race([document.fonts.load('48px "LXGW WenKai TC"',t),new Promise(function(r){setTimeout(r,6000)})]).catch(function(){})}
function missing(t){/* 和純備用字型畫出來一樣，就是這套字型沒有這個字 */
  var c=el("canvas",{width:48,height:48}),x=c.getContext("2d",{willReadFrequently:true});
  function shot(f,ch){x.clearRect(0,0,48,48);x.font="40px "+f;x.textBaseline="alphabetic";x.fillText(ch,4,38);var d=x.getImageData(0,0,48,48).data,s="";for(var i=3;i<d.length;i+=4)s+=d[i]>99?1:0;return s}
  var u=Array.from(new Set(Array.from(t))).filter(function(ch){return/[\u3400-\u9fff\uf900-\ufaff]|[\ud800-\udbff]/.test(ch)});
  var m=u.filter(function(ch){return shot('"LXGW WenKai TC",sans-serif',ch)===shot("sans-serif",ch)});return{list:m,all:u.length>0&&m.length===u.length}}
function warnMissing(t){var m=missing(t);$("#missing").textContent=m.all?"字型還沒載入，先用手機內建的字。連上網路再試一次會更好看。":m.list.length?"字型裡沒有「"+m.list.join("、")+"」，這幾個字用手機內建的字代替。":""}

/* ── 描寫 ── */
var T={on:false},area=$("#t-area"),G=$("#t-guide"),I=$("#t-ink");
function layout(){var w=area.clientWidth,h=area.clientHeight,n=T.chars.length;
  if(!T.cell){T.cell=56;for(var c=150;c>=56;c-=2)if(Math.floor(w/c)*Math.floor(h/c)>=n){T.cell=c;break}}
  T.cell=Math.max(48,Math.min(T.cell,w,h));T.cols=Math.floor(w/T.cell);T.rows=Math.max(1,Math.floor(h/T.cell));T.per=T.cols*T.rows;T.pages=Math.ceil(n/T.per);T.page=Math.min(T.page,T.pages-1);
  T.ox=(w-T.cols*T.cell)/2;var r=Math.ceil(Math.min(T.per,n)/T.cols);T.oy=Math.max(0,(h-r*T.cell)/2);
  var k=Math.min(3,devicePixelRatio||1);[G,I].forEach(function(c){c.width=w*k;c.height=h*k;c.getContext("2d").setTransform(k,0,0,k,0,0)});
  guide();ink();$("#t-prev").hidden=$("#t-next").hidden=T.pages<2;$("#t-prev").disabled=T.page<1;$("#t-next").disabled=T.page>=T.pages-1}
function org(i){i-=T.page*T.per;return[T.ox+(i%T.cols)*T.cell,T.oy+Math.floor(i/T.cols)*T.cell]}
function cellBox(x,X,Y,s,ch,col){x.strokeStyle="#cfc6c1";x.lineWidth=1;x.setLineDash([]);x.strokeRect(X+.5,Y+.5,s-1,s-1);x.strokeStyle="#e4deda";x.setLineDash([s/22,s/22]);x.beginPath();x.moveTo(X+s/2,Y);x.lineTo(X+s/2,Y+s);x.moveTo(X,Y+s/2);x.lineTo(X+s,Y+s/2);x.stroke();x.setLineDash([]);
  if(ch&&col){x.fillStyle=col;x.font=(s*.8)+"px "+FONT;x.textAlign="center";x.textBaseline="middle";x.fillText(ch,X+s/2,Y+s*.53)}}
function guide(){var x=G.getContext("2d");x.clearRect(0,0,G.width,G.height);for(var i=T.page*T.per;i<Math.min(T.chars.length,(T.page+1)*T.per);i++){var o=org(i);cellBox(x,o[0],o[1],T.cell,T.chars[i],"#d5cdc8")}}
function stroke(x,s,ox,oy,k,col){var p=s.p;x.strokeStyle=x.fillStyle=col||INK;x.lineCap=x.lineJoin="round";
  if(p.length===3){x.beginPath();x.arc(ox+p[0]*k,oy+p[1]*k,p[2]*k/2,0,7);x.fill();return}
  for(var i=3;i<p.length;i+=3){x.beginPath();x.lineWidth=(p[i-1]+p[i+2])/2*k;x.moveTo(ox+p[i-3]*k,oy+p[i-2]*k);x.lineTo(ox+p[i]*k,oy+p[i+1]*k);x.stroke()}}
function ink(){var x=I.getContext("2d");x.clearRect(0,0,I.width,I.height);T.ink.forEach(function(s){if(Math.floor(s.c/T.per)!==T.page)return;var o=org(s.c);stroke(x,s,o[0],o[1],T.cell)});$("#t-undo").disabled=$("#t-clear").disabled=$("#t-done").disabled=!T.ink.length}
var penSeen=false,act=null;
function pt(e){var r=area.getBoundingClientRect(),o=org(act.s.c),w=e.pointerType==="pen"&&e.pressure?.03+.07*e.pressure:.065;return[+((e.clientX-r.left-o[0])/T.cell).toFixed(3),+((e.clientY-r.top-o[1])/T.cell).toFixed(3),+w.toFixed(3)]}
I.addEventListener("pointerdown",function(e){if(e.pointerType==="pen")penSeen=true;if(act&&e.pointerType==="pen"&&act.type==="touch"){act=null;ink()}if(act||(penSeen&&e.pointerType==="touch")||e.button)return;e.preventDefault();
  var r=area.getBoundingClientRect(),cx=Math.max(0,Math.min(T.cols-1,Math.floor((e.clientX-r.left-T.ox)/T.cell))),cy=Math.max(0,Math.min(T.rows-1,Math.floor((e.clientY-r.top-T.oy)/T.cell))),c=Math.min(T.chars.length-1,T.page*T.per+cy*T.cols+cx);
  act={id:e.pointerId,type:e.pointerType,s:{c:c,p:[]}};act.s.p=pt(e);try{I.setPointerCapture(e.pointerId)}catch(x){}var o=org(c);stroke(I.getContext("2d"),act.s,o[0],o[1],T.cell)});
I.addEventListener("pointermove",function(e){if(!act||e.pointerId!==act.id)return;e.preventDefault();var x=I.getContext("2d"),o=org(act.s.c),list=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!list.length)list=[e];
  list.forEach(function(q){var n=pt(q),p=act.s.p,l=p.length;if(Math.hypot(n[0]-p[l-3],n[1]-p[l-2])<.008)return;var seg={p:p.slice(l-3).concat(n)};p.push(n[0],n[1],n[2]);stroke(x,seg,o[0],o[1],T.cell)})});
function up(e){if(!act||e.pointerId!==act.id)return;var a=act;act=null;if(e.type==="pointercancel"){ink();return}T.ink.push(a.s);ink()}
I.addEventListener("pointerup",up);I.addEventListener("pointercancel",up);
["touchstart","touchmove"].forEach(function(n){$("#trace").addEventListener(n,function(e){if(area.contains(e.target)||e.touches.length>1)e.preventDefault()},{passive:false})});
$("#btn-trace").onclick=function(){var c=cur();if(!c)return;T={on:true,chars:Array.from(c.t.trim()),ink:c.ink.slice(),page:0,cell:0};$("#trace").hidden=false;document.documentElement.style.overflow="hidden";$(".ys-wrap").inert=true;layout();$("#t-close").focus();
  fontReady(c.t).then(function(){if(T.on){guide();warnMissing(c.t)}})};
function closeTrace(){T.on=false;act=null;$("#trace").hidden=true;document.documentElement.style.overflow="";$(".ys-wrap").inert=false;$("#btn-trace").focus()}
$("#t-close").onclick=function(){var c=cur();if(c){c.ink=T.ink;save();drawEntry()}closeTrace()};
$("#t-done").onclick=function(){var c=cur();c.ink=T.ink;write();drawEntry();closeTrace();track("feature_used",{feature:"trace",result:"saved"});after("寫好了，存在這台裝置了")};
$("#t-undo").onclick=function(){T.ink.pop();ink()};$("#t-clear").onclick=function(){T.ink=[];ink()};
$("#t-small").onclick=function(){T.cell-=12;layout()};$("#t-big").onclick=function(){T.cell+=12;layout()};
$("#t-prev").onclick=function(){T.page--;layout()};$("#t-next").onclick=function(){T.page++;layout()};
addEventListener("resize",function(){if(T.on){act=null;layout()}});
document.addEventListener("keydown",function(e){if(T.on&&e.key==="Escape")$("#t-close").click()});
function drawInk(x,c,X,Y,W,s,col){var n=Array.from(c.t.trim()).length,cols=Math.floor(W/s);c.ink.forEach(function(k){if(k.c<n)stroke(x,k,X+(k.c%cols)*s,Y+Math.floor(k.c/cols)*s,s,col)});return Math.ceil(n/cols)*s}
function inkImage(c){var n=Array.from(c.t.trim()).length,s=72,cols=Math.min(9,n),v=el("canvas",{width:cols*s,height:Math.ceil(n/cols)*s});drawInk(v.getContext("2d"),c,0,0,cols*s,s);return v.toDataURL()}

/* ── A4 字帖：畫成圖再包成 PDF，不用外部套件 ── */
function pdf(jpg,w,h){var enc=new TextEncoder(),parts=[],len=0,off=[];function put(b){if(typeof b==="string")b=enc.encode(b);parts.push(b);len+=b.length}function obj(n,b){off[n]=len;put(n+" 0 obj\n");b();put("\nendobj\n")}
  var cs="q 595.28 0 0 841.89 0 0 cm /I Do Q";put("%PDF-1.4\n");
  obj(1,function(){put("<</Type/Catalog/Pages 2 0 R>>")});obj(2,function(){put("<</Type/Pages/Kids[3 0 R]/Count 1>>")});
  obj(3,function(){put("<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>")});
  obj(4,function(){put("<</Type/XObject/Subtype/Image/Width "+w+"/Height "+h+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+jpg.length+">>\nstream\n");put(jpg);put("\nendstream")});
  obj(5,function(){put("<</Length "+cs.length+">>\nstream\n"+cs+"\nendstream")});
  var x=len;put("xref\n0 6\n0000000000 65535 f \n");for(var i=1;i<6;i++)put(String(off[i]).padStart(10,"0")+" 00000 n \n");put("trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n"+x+"\n%%EOF");return new Blob(parts,{type:"application/pdf"})}
function sheet(c){var W=1654,H=2339,v=el("canvas",{width:W,height:H}),x=v.getContext("2d"),s=156,cols=9,X=(W-cols*s)/2,Y=250,ch=Array.from(c.t.trim()),k=Math.ceil(ch.length/cols),rows=Math.floor((H-Y-130)/s);
  x.fillStyle="#fff";x.fillRect(0,0,W,H);x.fillStyle=INK;x.textBaseline="alphabetic";x.textAlign="left";x.font="700 58px "+FONT;x.fillText("我的未來日記",X,150);x.font="36px "+FONT;x.fillStyle="#5a524e";x.fillText(nice(c.f),X,208);
  x.textAlign="right";x.fillText("描寫日期：　　　　　　",X+cols*s,208);
  for(var r=0;r<rows;r++){var b=Math.floor(r/k),blank=b%2===1;for(var i=0;i<cols;i++){var q=(r%k)*cols+i;cellBox(x,X+i*s,Y+r*s,s,ch[q],blank?"":b===0?"#8d8480":"#d5cdc8")}}
  x.fillStyle="#6f6764";x.font="28px "+FONT;x.textAlign="center";x.fillText("預祝日和・編織日和  "+URL_.replace("https://","").replace(/\/$/,""),W/2,H-56);return v}
function saveBlob(b,name){var a=el("a",{href:URL.createObjectURL(b),download:name});document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000)}
function blob(v,type,q){return new Promise(function(ok,no){v.toBlob(function(b){b?ok(b):no(new Error("blob"))},type,q)})}
$("#btn-pdf").onclick=function(){var c=cur(),b=this;if(!c)return;b.disabled=true;b.textContent="製作中…";
  fontReady(c.t+"我的未來日記描寫日期星期年月日").then(function(){warnMissing(c.t);var v=sheet(c);return blob(v,"image/jpeg",.9).then(function(j){return j.arrayBuffer()}).then(function(a){saveBlob(pdf(new Uint8Array(a),v.width,v.height),"yoshuku-"+today+".pdf");track("export",{method:"print"});track("feature_used",{feature:"pdf",result:"saved"});after("字帖下載好了")})}).catch(function(){toast("字帖沒做成功，請再試一次")}).then(function(){b.disabled=false;b.textContent="下載 A4 字帖"})};

/* ── 分享圖 ── */
var cardKind="diary",logo=new Image();logo.src="/icons/logo-knitting-240.webp";
function wrap(x,t,w){var L=[""];Array.from(t).forEach(function(ch){var l=L[L.length-1]+ch;if(x.measureText(l).width>w){if(/[，。！？、」）]/.test(ch)){L[L.length-1]=l;return}L.push(ch)}else L[L.length-1]=l});return L}
function pin2d(x,X,Y,k,w){x.save();x.translate(X,Y);x.scale(k,k);if(w&&w.t&&w.done){x.globalAlpha=.5;x.rotate(1.43)}var b=new Path2D(BODY);x.lineWidth=1.6;if(w&&w.t){x.fillStyle="#fff";x.fill(b);x.strokeStyle=INK;x.stroke(b);x.strokeStyle=RED;x.lineWidth=2.6;x.stroke(new Path2D(STRIPE))}else{x.strokeStyle="#cfc6c1";x.setLineDash([3,3]);x.stroke(b)}x.restore()}
function pins2d(x,X,Y,k){for(var i=9;i>=0;i--)pin2d(x,X+POS[i][0]*k,Y+POS[i][1]*k,k*(.62+POS[i][1]/520),S.wishes[i])}
function drawCard(){var v=$("#card"),x=v.getContext("2d"),c=cur();x.setLineDash([]);x.globalAlpha=1;x.fillStyle="#fff";x.fillRect(0,0,1080,1350);x.fillStyle=RED;x.fillRect(0,0,1080,14);x.fillRect(0,24,1080,5);x.textAlign="left";x.textBaseline="alphabetic";
  if(cardKind==="diary"&&c){x.fillStyle="#5a524e";x.font="38px "+FONT;x.fillText(nice(c.f),90,170);
    if(c.ink.length&&$("#hand").checked){var n=Array.from(c.t.trim()).length,s=150;while(Math.ceil(n/Math.floor(900/s))*s>720)s-=6;drawInk(x,c,90,230,900,s)}
    else{x.fillStyle=INK;var fs=78;do{x.font="700 "+fs+"px "+FONT;var L=wrap(x,c.t.trim(),900);fs-=4}while(L.length*fs*1.65>720);fs+=4;L.forEach(function(l,i){x.fillText(l,90,300+i*fs*1.6)})}
    if(S.wishes.some(function(w){return w.t}))pins2d(x,740,960,.8)}
  else{x.fillStyle=INK;x.font="700 70px "+FONT;x.fillText("我的 10 支球瓶",90,190);var d=S.wishes.filter(function(w){return w.t&&w.done}).length;x.fillStyle="#5a524e";x.font="40px "+FONT;x.fillText(d?"已經倒下 "+d+" 支":"準備投出第一球",90,256);pins2d(x,95,330,2.7);
    var h=S.wishes[0];if(h&&h.t){x.textAlign="center";x.fillStyle=RED;x.font="36px "+FONT;x.fillText("一號瓶",540,1000);x.fillStyle=INK;x.font="700 54px "+FONT;wrap(x,h.t,900).slice(0,2).forEach(function(l,i){x.fillText(l,540,1072+i*70)});x.textAlign="left"}}
  x.strokeStyle="#e4deda";x.lineWidth=2;x.beginPath();x.moveTo(90,1206);x.lineTo(990,1206);x.stroke();if(logo.complete&&logo.naturalWidth)x.drawImage(logo,90,1230,76,76);x.fillStyle=INK;x.font="700 34px "+FONT;x.fillText("預祝日和・編織日和",186,1262);x.fillStyle="#5a524e";x.font="26px "+FONT;x.fillText("tools.knittinghiyori.com/yoshuku-future-diary",186,1300)}
/* 每個字都描到了，才預設用手寫的字 */
function traced(c){var got={};c.ink.forEach(function(s){got[s.c]=1});return Array.from(c.t.trim()).every(function(ch,i){return got[i]||/[\s，。！？、；：「」『』（）,.!?]/.test(ch)})}
function openCard(k){cardKind=k;var c=cur();$("#hand").checked=!!c&&traced(c);$("#hand-row").hidden=!(k==="diary"&&c&&c.ink.length);$("#dlg-card").showModal();drawCard();fontReady((c?c.t:"")+S.wishes.map(function(w){return w.t}).join("")+"我的支球瓶已經倒下準備投出第一號預祝日和編織年月星期").then(drawCard)}
logo.onload=function(){if($("#dlg-card").open)drawCard()};$("#hand").onchange=drawCard;$("#btn-card").onclick=function(){openCard("diary")};$("#btn-pincard").onclick=function(){openCard("pins")};
function cardText(){var c=cur(),h=S.wishes[0];return(cardKind==="diary"&&c?nice(c.f)+"\n"+c.t.trim():h&&h.t?"我的一號瓶願望："+h.t:"我的 10 支球瓶")+"\n\n預祝日和 "+URL_}
$("#card-copy").onclick=function(){copy(cardText())};
$("#card-save").onclick=function(){blob($("#card"),"image/png").then(function(b){saveBlob(b,"yoshuku-card.png");track("export",{method:"image"});$("#dlg-card").close();after("圖片存好了")}).catch(function(){toast("圖片沒存成功，請再試一次")})};
$("#card-share").onclick=function(){blob($("#card"),"image/png").then(function(b){var f=new File([b],"yoshuku-card.png",{type:"image/png"}),o={files:[f],text:cardText()};
  if(navigator.canShare&&navigator.canShare(o))return navigator.share(o).then(function(){track("share",{method:"native",content_type:"result"});$("#dlg-card").close();after("分享出去了")});
  if(navigator.share)return navigator.share({text:cardText()}).then(function(){track("share",{method:"native",content_type:"result"})});
  toast("這個瀏覽器不能直接分享，請按「存成圖片」")}).catch(function(e){if(!e||e.name!=="AbortError")toast("沒分享成功，請按「存成圖片」")})};

/* ── 備份、設定、價格 ── */
$("#btn-export").onclick=function(){saveBlob(new Blob([JSON.stringify(Object.assign({app:"yoshuku"},S))],{type:"application/json"}),"yoshuku-backup-"+key(new Date())+".json");track("feature_used",{feature:"backup",result:"exported"});toast("備份檔下載好了")};
$("#btn-import").onclick=function(){$("#file").click()};
$("#file").onchange=function(){var f=this.files[0];this.value="";if(!f)return;if(f.size>50e6)return toast("檔案太大，可能不是備份檔");f.text().then(function(t){var o=null;try{o=clean(JSON.parse(t))}catch(e){}if(!o)return toast("這不是預祝日和的備份檔");
  /* 合併：已經有的那天保留現在的，不覆蓋 */
  var n=0;["diary","thanks"].forEach(function(k){Object.keys(o[k]).forEach(function(d){if(!S[k][d]){S[k][d]=o[k][d];n++}})});
  var room=0;o.wishes.forEach(function(w){if(!w.t||S.wishes.some(function(y){return y.t===w.t}))return;if(S.wishes.length<10){S.wishes.push(w);n++}else room++});
  o.won.forEach(function(w){if(!S.won.some(function(y){return y.t===w.t&&y.done===w.done})){S.won.push(w);n++}});
  write();all();track("feature_used",{feature:"backup",result:"imported"});toast(room?"匯入 "+n+" 筆，有 "+room+" 個願望放不下":n?"匯入 "+n+" 筆":"備份裡的內容都已經有了")})};
$("#btn-clear").onclick=function(){$("#dlg-clear").showModal()};
$("#clear-ok").onclick=function(){S={v:1,wishes:[],won:[],diary:{},thanks:{}};write();all();$("#after").hidden=true;$("#dlg-clear").close();toast("都清除了")};
$("#stats").checked=statsOn();$("#stats").onchange=function(){ls("ys_stats",this.checked?"on":"off");if(this.checked)loadGA()};
var sent=false;$("#btn-want").onclick=function(){sent=false;$$("input[name=price]").forEach(function(r){r.checked=false});$("#want-send").disabled=true;$("#want-ask").hidden=false;$("#want-ok").hidden=true;$("#dlg-want").showModal()};
$$("input[name=price]").forEach(function(r){r.onchange=function(){$("#want-send").disabled=false}});
$("#want-send").onclick=function(){track("app_interest_clicked",{price_choice:$("input[name=price]:checked").value});sent=true;$("#want-ask").hidden=true;$("#want-ok").hidden=false};
$("#dlg-want").addEventListener("close",function(){if(!sent)track("app_interest_clicked",{price_choice:"none"})});
$$("[data-close]").forEach(function(b){b.onclick=function(){b.closest("dialog").close()}});
document.addEventListener("click",function(e){var a=e.target.closest("[data-cta]");if(a)track("cta_click",{cta_id:a.dataset.cta,cta_type:a.dataset.ctaType,link_url:a.href})});
$$(".faq details").forEach(function(d,i){d.addEventListener("toggle",function(){if(d.open)trackOnce("faq"+i,"faq_open",{option:"q"+(i+1)})})});

function all(){today=key(new Date());var c=cur();$("#entry").value=c?c.t:"";if(c&&c.f!==today){dsel="pick";$("#d-pick").value=c.f;$("#d-pick").hidden=false}else{dsel="0";$("#d-pick").hidden=true}drawDates();drawWishes();drawThanks();drawEntry()}
/* 放著過了半夜再回來：換成新的一天 */
document.addEventListener("visibilitychange",function(){if(!document.hidden&&!T.on&&key(new Date())!==today)all()});
drawScenes();chips("#tones",[["","都可以"]].concat(Object.keys(D.tones).map(function(k){return[k,D.tones[k].name]})),"",function(v){tone=v;shown=[];start();suggest()});suggest();
openDB().then(readDB).then(function(o){var c=o?clean(o):null;if(c)S=c;all();if(new Date().getHours()>=19)tab("thanks");document.documentElement.dataset.ready="1"});
loadGA();
})();
