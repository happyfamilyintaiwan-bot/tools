
(function(){
"use strict";
var $=function(s){return document.querySelector(s)}, $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var HASH=location.hash;if(/^#(try|thx)=/.test(HASH))history.replaceState(null,"",location.pathname+location.search);
var D=JSON.parse($("#ys-data").textContent), URL_=D.url, SITE_=URL_.replace("https://","").replace(/\/$/,""), JA=D.lang==="ja", FN=D.font, FONT='"'+FN+'",'+D.fallback+',serif', HEAD=D.head?'"'+D.head+'",Georgia,serif':FONT, RED="#c8341e", INK="#16120f";

var LN=!!D.line, EM=8.5, LH=1.5, MODE=LN?"l":"", BOLD=LN?"":"700 ", LOC=LN&&String(navigator.language||"").slice(0,2)===D.lang?navigator.language:D.lang;
function el(tag,props,kids){var e=document.createElement(tag);Object.keys(props||{}).forEach(function(k){if(k==="on")Object.keys(props.on).forEach(function(n){e.addEventListener(n,props.on[n])});else if(k in e)e[k]=props[k];else e.setAttribute(k,props[k])});(kids||[]).forEach(function(c){e.append(c)});return e}
function pad(n){return String(n).padStart(2,"0")}
function key(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parse(k){var p=k.split("-");return new Date(+p[0],p[1]-1,+p[2])}
function long(k,w){return parse(k).toLocaleDateString(LOC,w?{weekday:"long",year:"numeric",month:"long",day:"numeric"}:{year:"numeric",month:"long",day:"numeric"})}
function nice(k){if(LN)return long(k,true);var d=parse(k);return d.getFullYear()+" "+(d.getMonth()+1)+" "+d.getDate()+" "+"DLMXJVS"[d.getDay()]+D.dayEnd}
var isDay=function(k){return typeof k==="string"&&/^\d{4}-\d\d-\d\d$/.test(k)&&key(parse(k))===k};
var toastT;function toast(t){var e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove("on")},2600)}


var DEBUG=/[?&]hy_debug=1/.test(location.search), LIVE=/(^|\.)knittinghiyori\.com$/.test(location.hostname);
var PARAMS={tool_start:["entry_point"],tool_result:["option","source"],feature_used:["feature","result","count_bucket"],"export":["method"],share:["method","content_type"],faq_open:["option"],app_interest_clicked:["price_choice"],cta_click:["cta_id","cta_type","link_url"]};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function statsOn(){return ls("ys_stats")!=="off"}
function loadGA(){
  if(!LIVE||!statsOn()||window.gtag)return;
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
  gtag("js",new Date());
  var set={content_group:"tool",tool_id:"yoshuku",page_lang:D.lang,page_title:"tools|工具|預祝日和|寫未來日記與描寫字帖"};if(DEBUG)set.debug_mode=true;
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


var S={v:1,wishes:[],won:[],diary:{},thanks:{}}, db=null, memOnly=false, saveT;
function openDB(){return new Promise(function(ok){try{var r=indexedDB.open("yoshuku",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){db=r.result;ok()};r.onerror=r.onblocked=function(){memOnly=true;ok()}}catch(e){memOnly=true;ok()}})}
function readDB(){return new Promise(function(ok){if(!db)return ok(null);var r=db.transaction("kv").objectStore("kv").get("state");r.onsuccess=function(){ok(r.result||null)};r.onerror=function(){ok(null)}})}
function write(){clearTimeout(saveT);saveT=0;if(!db)return Promise.resolve(false);return new Promise(function(ok){try{var t=db.transaction("kv","readwrite");t.objectStore("kv").put(S,"state");t.oncomplete=function(){ok(true)};t.onerror=t.onabort=function(){ok(false)}}catch(e){ok(false)}}).then(function(good){if(!good)toast("No se pudo guardar. Descarga antes una copia de seguridad.");return good})}
function save(){clearTimeout(saveT);saveT=setTimeout(write,300)}
function flush(){if(saveT)write()}
addEventListener("pagehide",flush);document.addEventListener("visibilitychange",function(){if(document.hidden)flush()});
var str=function(x,n){return typeof x==="string"?x.replace(/\s+/g," ").trim().slice(0,n):""};
function cleanStrokes(a){if(!Array.isArray(a))return [];return a.slice(0,3000).filter(function(s){return s&&Number.isInteger(s.c)&&s.c>=0&&s.c<240&&Array.isArray(s.p)&&s.p.length%3===0&&s.p.every(Number.isFinite)}).map(function(s){return{c:s.c,p:s.p}})}

function clean(o){
  var r={v:1,wishes:[],won:[],diary:{},thanks:{}};if(!o||typeof o!=="object")return null;if(!o.diary&&!o.wishes&&!o.thanks)return null;
  (Array.isArray(o.wishes)?o.wishes:[]).slice(0,10).forEach(function(w){if(w)r.wishes.push({t:str(w.t,80),done:isDay(w.done)?w.done:""})});
  (Array.isArray(o.won)?o.won:[]).slice(0,500).forEach(function(w){if(w&&str(w.t,80))r.won.push({t:str(w.t,80),done:isDay(w.done)?w.done:""})});
  Object.keys(o.diary||{}).forEach(function(k){var e=o.diary[k];if(isDay(k)&&e&&str(e.t,240)){r.diary[k]={t:str(e.t,240),f:isDay(e.f)?e.f:k,s:/^[a-z]{1,12}$/.test(e.s)?e.s:"",ink:cleanStrokes(e.ink),m:e.m==="l"?"l":"",done:isDay(e.done)?e.done:""}}});
  Object.keys(o.thanks||{}).forEach(function(k){var a=o.thanks[k];if(isDay(k)&&Array.isArray(a)){a=a.slice(0,10).map(function(x){return str(x,80)});if(a.some(Boolean))r.thanks[k]=a}});
  return r}


function kan(n){var d="0123456789";return n<10?d[n]:n<20?""+(n%10?d[n%10]:""):d[Math.floor(n/10)]+""+(n%10?d[n%10]:"")}
function kdate(k){if(LN)return long(k);var d=parse(k);return String(d.getFullYear()).split("").map(function(c){return kan(+c)}).join("")+""+kan(d.getMonth()+1)+""+kan(d.getDate())+""}
function bless(){var c=cur(),s=c&&c.s&&D.scenes.filter(function(x){return x.id===c.s})[0],L=s?s.bless:D.bless;return L[parse(today).getDate()%L.length]}
function firstWish(){var h=S.wishes[0];return h&&h.t.trim()&&!h.done?h.t.trim():""}
function drawBook(){var c=cur(),t=c?c.t.trim():"Hoy recibí las llaves de mi casa. Abrí la ventana y entró el sol. Gracias.",n=t.length,b=$("#b-text");
  $("#book").classList.toggle("eg",!c);b.textContent=t;b.className="b-text"+(n>(LN?150:40)?" s":n>(LN?80:24)?" m":"");$("#b-date").textContent=c?kdate(c.f):"Ejemplo";$("#b-bless").textContent=bless();
  var w=firstWish();$("#b-wish").textContent=w?"Mi deseo: "+w:"";$("#btn-head").hidden=!w}
function addWish(){if(S.wishes.length>=10)return;S.wishes.push({t:"",done:""});drawWishes();var a=$$("#wishes input");a[a.length-1].focus()}
function drawWishes(){
  var L=$("#wishes");L.textContent="";
  S.wishes.forEach(function(w,i){
    var inp=el("input",{type:"text",value:w.t,maxLength:D.wmax,placeholder:i?"Tu siguiente deseo":"Ej.: levantarme 30 minutos antes"});inp.setAttribute("aria-label","N.º "+(i+1)+" de la lista de deseos");
    inp.addEventListener("input",function(){w.t=inp.value;if(!w.t.trim())w.done="";start();save();drawBook();ops()});
    var box=el("div",{className:"ops"}),li=el("li",{className:(i?"":"head")+(w.done?" done":"")},[el("div",{className:"top"},[el("span",{className:"no",textContent:w.done?"祝":i+1}),inp]),box]);
    function ops(){var ks=[];
      if(w.t.trim())ks.push(el("button",{type:"button",className:"txt",textContent:w.done?"Quitar el sello":"Se cumplió. Poner el sello",on:{click:function(){w.done=w.done?"":key(new Date());save();drawWishes();if(w.done){track("feature_used",{feature:"wish",result:"came_true"});toast(allDown()?"Se cumplieron los 10. ¡Felicidades!":"Sello puesto. ¡Felicidades!")}}}}));
      if(i&&!w.done&&w.t.trim())ks.push(el("button",{type:"button",className:"txt",textContent:"Poner primero",on:{click:function(){head(i)}}}));
      ks.push(el("button",{type:"button",className:"txt",textContent:"Quitar","aria-label":"Quitar el n.º "+(i+1)+" de la lista de deseos",on:{click:function(){S.wishes.splice(i,1);save();drawWishes()}}}));
      box.replaceChildren.apply(box,ks)}
    ops();L.append(li)});
  $("#btn-add").hidden=S.wishes.length>=10;$("#btn-new").hidden=!allDown();
  $("#btn-pick").disabled=open_().length<2;
  $("#won").hidden=!S.won.length;$("#won-n").textContent=S.won.length;$("#won-l").replaceChildren.apply($("#won-l"),S.won.map(function(w){return el("li",{},[el("q",{textContent:w.t}),el("small",{textContent:w.done?nice(w.done)+" (cumplido)":""})])}));
  drawBook()}
function open_(){return S.wishes.filter(function(w){return w.t.trim()&&!w.done})}
function allDown(){return S.wishes.length===10&&S.wishes.every(function(w){return w.t.trim()&&w.done})}
function head(i){var w=S.wishes.splice(i,1)[0];S.wishes.unshift(w);save();drawWishes()}
$("#btn-add").onclick=addWish;
$("#btn-new").onclick=function(){S.won=S.wishes.concat(S.won);S.wishes=[];save();drawWishes()};


var pickW=null,TIPS={"Horarios":"Empieza por una hora fija para dormir o levantarte.","Cuerpo":"Empieza con un paseo corto cada día.","Mente":"Empieza con unos agradecimientos antes de dormir.","Aprendizaje":"Empieza con 10 minutos al día."};
$("#btn-pick").onclick=function(){pickW=null;$("#pick-ok").disabled=true;$("#pick-small").hidden=true;$("#pick-t").value="";$("#pick-tip").textContent="";$$('input[name=small]').forEach(function(r){r.checked=false});
  $("#pick-l").replaceChildren.apply($("#pick-l"),open_().map(function(w){return el("label",{className:"radio"},[el("input",{type:"radio",name:"pw",on:{change:function(){pickW=w;$("#pick-ok").disabled=false}}}),el("span",{textContent:w.t})])}));
  chips("#pick-k",Object.keys(TIPS).map(function(k){return[k,k]}),null,function(k){$("#pick-tip").textContent=TIPS[k]});$("#dlg-pick").showModal()};
$$('input[name=small]').forEach(function(r){r.onchange=function(){$("#pick-small").hidden=r.value!=="no"}});
$("#pick-ok").onclick=function(){var t=$("#pick-small").hidden?"":$("#pick-t").value.trim();var i=S.wishes.indexOf(pickW);if(i<0)return;
  if(t){if(S.wishes.length<10)S.wishes.unshift({t:t,done:""});else{pickW.t=t;head(i)}save();drawWishes()}else head(i);
  $("#dlg-pick").close();track("feature_used",{feature:"wish",result:"picked"});toast("Ahora está en primer lugar")};


var today=key(new Date()), scene=D.scenes[0].id, tone="", dsel="0", shown=[], cur=function(){return S.diary[today]};
function chips(sel,list,val,fn){var box=$(sel);box.replaceChildren.apply(box,list.map(function(x){return el("button",{type:"button",className:"chip",textContent:x[1],"aria-pressed":String(x[0]===val),on:{click:function(ev){Array.prototype.forEach.call(box.children,function(c){c.setAttribute("aria-pressed",String(c===ev.currentTarget))});fn(x[0])}}})}))}
function plus(m,y){var d=new Date(),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+m+12*y);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return key(d)}
function futureDay(){return dsel==="0"?today:dsel==="3m"?plus(3,0):dsel==="1y"?plus(0,1):(isDay($("#d-pick").value)?$("#d-pick").value:today)}
function sentence(l,t){var k=t||l[1],e=D.tones[k].ends;return l[0]+". "+(t?e[Math.floor(Math.random()*e.length)]:e[l[2]])+"."}
function suggest(){
  var A=D.scenes.filter(function(s){return s.id===scene})[0],L=A.lines,Q=$("#ask");if(Q)Q.textContent=A.ask;var pool=L.filter(function(l){return shown.indexOf(l[0])<0});
  if(pool.length<3){shown=[];pool=L.slice()}
  var pick=[];while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  shown=shown.concat(pick.map(function(l){return l[0]}));
  $("#sug").replaceChildren.apply($("#sug"),pick.map(function(l){var t=sentence(l,tone);return el("li",{},[el("button",{type:"button",textContent:t,on:{click:function(){use(t,"generator")}}})])}))}
function use(t,src){var e=$("#entry");e.value=t;e.dispatchEvent(new Event("input"));if(src!=="wish"&&cur()){cur().s=scene;save();drawBook()}e.focus({preventScroll:true});$(".page").scrollIntoView({block:innerWidth<960?"center":"nearest"});track("feature_used",{feature:"future_diary",result:src})}
function start(){trackOnce("start","tool_start",{entry_point:"direct"})}
function setEntry(t){
  t=t.replace(/\n/g,"");var c=cur();
  if(!t.trim()){if(c)delete S.diary[today]}
  else if(!c)S.diary[today]={t:t,f:futureDay(),ink:[],done:""};
  else{if(c.t.trim()!==t.trim())c.ink=[];c.t=t}
  save();drawEntry()}
function drawEntry(){
  var c=cur(),t=$("#entry").value;$("#when").textContent=nice(c?c.f:futureDay());$("#count").textContent=t.length+" / "+D.max;
  $("#saved").textContent=c?(memOnly?"Este navegador no puede guardar":"Guardado en este dispositivo"):"";
  ["#btn-trace","#btn-pdf","#btn-card"].forEach(function(s){$(s).disabled=!t.trim()});
  var im=$("#mine");if(c&&c.ink.length){im.src=inkImage(c);im.hidden=false}else im.hidden=true;$("#btn-trace").textContent=c&&c.ink.length?"Repasar otra vez":"Repasar a mano";
  drawBook();drawPast()}
function drawPast(){var ks=Object.keys(S.diary).filter(function(k){return k!==today}).sort().reverse();$("#past-n").textContent=ks.length;
  $("#past").replaceChildren.apply($("#past"),ks.map(function(k){var e=S.diary[k];return el("li",{},[el("q",{textContent:e.t}),el("small",{textContent:nice(k)+""+(e.f!==k?", escrito para el "+nice(e.f):"")}),el("button",{type:"button",className:"txt",textContent:e.done?"Quitar “se cumplió”":"Se cumplió",on:{click:function(){e.done=e.done?"":key(new Date());save();drawPast();if(e.done)track("feature_used",{feature:"future_diary",result:"came_true"})}}}),e.done?el("span",{className:"done-l",textContent:" "+nice(e.done)+" (cumplido)"}):""])}))}
$("#entry").addEventListener("input",function(){start();if(/\n/.test(this.value))this.value=this.value.replace(/\n/g,"");setEntry(this.value);if(this.value.trim())trackOnce("result","tool_result",{option:"future_diary",source:scene})});
$("#btn-more").onclick=function(){start();suggest()};
$("#btn-head").onclick=function(){start();use(("Hoy se cumplió: "+S.wishes[0].t.trim()+". ¡Qué alegría!").slice(0,D.max),"wish")};
$$("[data-use]").forEach(function(b){b.onclick=function(){var p=b.dataset.use.split(":"),s=D.scenes.filter(function(x){return x.id===p[0]})[0];scene=p[0];drawScenes();shown=[];suggest();tab("future");start();use(sentence(s.lines[+p[1]]),"example")}});
function drawScenes(){chips("#scenes",D.scenes.map(function(s){return[s.id,s.name]}),scene,function(id){scene=id;shown=[];start();suggest()})}
function setDate(){var c=cur();if(c){c.f=futureDay();save()}drawEntry()}
function drawDates(){chips("#dates",[["0","Hoy"],["3m","En 3 meses"],["1y","En un año"],["pick","Elegir fecha"]],dsel,function(v){dsel=v;$("#d-pick").hidden=v!=="pick";if(v==="pick"&&!$("#d-pick").value)$("#d-pick").value=plus(1,0);setDate()})}
$("#d-pick").onchange=setDate;

$$("[data-thx]").forEach(function(b){b.onclick=function(){tab("thanks");start();var i=$$("#thx input"),t=b.dataset.thx;if(i.some(function(x){return x.value.trim()===t}))return toast("Esa ya está en tu lista");var e=i.filter(function(x){return !x.value.trim()})[0];if(!e)return toast("Ya llenaste las 10 líneas de hoy");e.value=t;e.dispatchEvent(new Event("input"));toast("Añadido a la lista de hoy")}});


function arrive(){var m=/^#(try|thx)=(.*)$/.exec(HASH);if(!m)return;var v="";try{v=decodeURIComponent(m[2])}catch(e){return}
  if(m[1]==="thx"){tab("thanks",true);v=str(v,D.tmax);if(!v)return;var i=$$("#thx input");if(i.some(function(x){return x.value.trim()===v}))return toast("Esa ya está en tu lista");var f=i.filter(function(x){return !x.value.trim()})[0];if(!f)return toast("Ya llenaste las 10 líneas de hoy");f.value=v;f.dispatchEvent(new Event("input"));toast("Añadido a la lista de hoy");return}
  var p=v.indexOf("|"),id=v.slice(0,p),t=str(v.slice(p+1),D.max);if(p<0||!t)return;tab("future");
  if(D.scenes.some(function(s){return s.id===id})){scene=id;drawScenes();shown=[];suggest()}
  if(!cur()){use(t,"example");if(!id){cur().s="";save();drawBook()}return}
  if(cur().t.trim()===t)return;
  $("#sug").prepend(el("li",{},[el("button",{type:"button",textContent:t,on:{click:function(){use(t,"example")}}})]));$("#sug").scrollIntoView({block:"center"});toast("Hoy ya escribiste. Toca esta frase si quieres reemplazarlo.")}


function tab(n,focus){["future","thanks","pins"].forEach(function(x){var on=x===n,b=$("#tab-"+x);b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;$("#p-"+x).hidden=!on});if(focus)$(".tabs").scrollIntoView({block:"start"})}
["future","thanks","pins"].forEach(function(n,i,a){var b=$("#tab-"+n);b.onclick=function(){tab(n)};b.onkeydown=function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;var m=a[(i+d+3)%3];tab(m);$("#tab-"+m).focus()}});


var HINT=["Hoy hizo buen tiempo","Me guardaron un lugar","La cena estaba rica","Mi cuerpo me acompañó todo el día","Me escribió una amiga","Llegué a tiempo al autobús","Empecé, aunque fuera con poco","Aprendí algo nuevo","Tuve un rato de silencio","Tengo una cama donde descansar"];
function drawThanks(){var a=S.thanks[today]||[],L=$("#thx");L.textContent="";
  for(var i=0;i<10;i++)(function(i){var inp=el("input",{type:"text",maxLength:D.tmax,value:a[i]||"",placeholder:HINT[i],enterKeyHint:"next"});inp.setAttribute("aria-label","N.º "+(i+1)+" de los agradecimientos");var li=el("li",{className:a[i]?"on":""},[inp,el("span",{textContent:"gracias"})]);
    inp.oninput=function(){start();var x=S.thanks[today]||(S.thanks[today]=["","","","","","","","","",""]);x[i]=inp.value;li.className=inp.value.trim()?"on":"";if(!x.some(function(y){return y&&y.trim()}))delete S.thanks[today];save();cnt()};
    inp.onkeydown=function(e){if(e.key==="Enter"){if(e.isComposing)return;e.preventDefault();var n=$$("#thx input")[i+1];if(n)n.focus();else inp.blur()}};L.append(li)})(i);cnt()}
function thx(){return (S.thanks[today]||[]).filter(function(x){return x&&x.trim()})}
function cnt(){var n=thx().length;$("#thx-n").textContent=n?n<10?""+n+" de 10":"Las 10 están listas":"";$("#btn-thx").disabled=$("#btn-thx-copy").disabled=!n}
$("#btn-thx").onclick=function(){write();track("feature_used",{feature:"gratitude",result:"saved",count_bucket:bucket(thx().length)});trackOnce("result","tool_result",{option:"gratitude"});after("Listo. Hoy hiciste suficiente.")};
$("#btn-thx-copy").onclick=function(){copy(thx().map(function(x,i){return(i+1)+". "+x.trim()+". Gracias."}).join("\n")+"\n\nYoshuku: Diario del Futuro "+URL_)};
function after(t){$("#after-h").textContent=t;$("#after").hidden=false;$("#after").scrollIntoView({block:"center"})}
function copy(t){function ok(){toast("Copiado");track("export",{method:"copy_text"})}
  function old(){var a=el("textarea",{value:t});(document.querySelector("dialog[open]")||document.body).append(a);a.select();var y=false;try{y=document.execCommand("copy")}catch(e){}a.remove();y?ok():toast("Este navegador no puede copiar. Selecciona el texto a mano.")}
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,old);else old()}


function fontReady(t){if(!document.fonts)return Promise.resolve();return Promise.race([Promise.all([document.fonts.load('48px "'+FN+'"',t)].concat(D.head?document.fonts.load('500 48px "'+D.head+'"'):[])),new Promise(function(r){setTimeout(r,6000)})]).catch(function(){})}
function missing(t){
  var c=el("canvas",{width:48,height:48}),x=c.getContext("2d",{willReadFrequently:true});
  function shot(f,ch){x.clearRect(0,0,48,48);x.font="40px "+f;x.textBaseline="alphabetic";x.fillText(ch,4,38);var d=x.getImageData(0,0,48,48).data,s="";for(var i=3;i<d.length;i+=4)s+=d[i]>99?1:0;return s}
  var u=Array.from(new Set(Array.from(t))).filter(function(ch){return/[\u3400-\u9fff\uf900-\ufaff]|[\ud800-\udbff]/.test(ch)});
  var m=u.filter(function(ch){return shot('"'+FN+'",sans-serif',ch)===shot("sans-serif",ch)});return{list:m,all:u.length>0&&m.length===u.length}}
function warnMissing(t){if(LN)return;var m=missing(t);$("#missing").textContent=m.all?"":m.list.length?""+m.list.join(", ")+"":""}


var T={on:false},area=$("#t-area"),G=$("#t-guide"),I=$("#t-ink");
function sameInk(c){return(c.m||"")===MODE}
function keepInk(){var c=cur();if(!c||(!T.ink.length&&!sameInk(c)))return;c.ink=T.ink;c.m=MODE}


function noLig(t){return String(t).replace(/f(?=[fil])/g,"f\u200c")}
function wrap(x,t,W){var o=[],l="";t.split(" ").forEach(function(w){var n=l?l+" "+w:w;if(x.measureText(noLig(n)).width<=W){l=n;return}if(l)o.push(l);l="";Array.from(w).forEach(function(ch){if(l&&x.measureText(l+ch).width>W){o.push(l);l=""}l+=ch})});if(l)o.push(l);return o}
function traceLines(t){var x=el("canvas").getContext("2d");x.font="100px "+FONT;return wrap(x,t,EM*100)}
function lineBox(x,X,Y,W,em,t,col){t=noLig(t||"");var b=Y+em*LH*.66;x.font=em+"px "+FONT;var h=x.measureText("x").actualBoundingBoxAscent||em*.5;x.lineWidth=Math.max(1,em/50);x.setLineDash([]);x.strokeStyle="#cfc6c1";x.beginPath();x.moveTo(X,b);x.lineTo(X+W,b);x.stroke();x.strokeStyle="#e4deda";x.setLineDash([em/9,em/9]);x.beginPath();x.moveTo(X,b-h);x.lineTo(X+W,b-h);x.stroke();x.setLineDash([]);
  if(t&&col){x.fillStyle=col;x.textAlign="left";x.textBaseline="alphabetic";x.fillText(t,X,b)}}
function layout(){var w=area.clientWidth,h=area.clientHeight,n=T.chars.length;
  if(LN){T.em=Math.min(w/EM,84,h/LH);T.cell=T.em*LH}else{
  if(!T.cell){T.cell=56;for(var c=150;c>=56;c-=2)if(Math.floor(w/c)*Math.floor(h/c)>=n){T.cell=c;break}}
  T.cell=Math.max(48,Math.min(T.cell,w,h))}T.cols=LN?1:Math.floor(w/T.cell);T.rows=Math.max(1,Math.floor(h/T.cell));T.per=T.cols*T.rows;T.pages=Math.ceil(n/T.per);T.page=Math.min(T.page,T.pages-1);
  T.ox=(w-(LN?T.em*EM:T.cols*T.cell))/2;var r=Math.ceil(Math.min(T.per,n)/T.cols);T.oy=Math.max(0,(h-r*T.cell)/2);
  var k=Math.min(3,devicePixelRatio||1);[G,I].forEach(function(c){c.width=w*k;c.height=h*k;c.getContext("2d").setTransform(k,0,0,k,0,0)});
  guide();ink();$("#t-prev").hidden=$("#t-next").hidden=T.pages<2;$("#t-prev").disabled=T.page<1;$("#t-next").disabled=T.page>=T.pages-1}
function org(i){i-=T.page*T.per;return[T.ox+(i%T.cols)*T.cell,T.oy+Math.floor(i/T.cols)*T.cell]}
function cellBox(x,X,Y,s,ch,col){x.strokeStyle="#cfc6c1";x.lineWidth=1;x.setLineDash([]);x.strokeRect(X+.5,Y+.5,s-1,s-1);x.strokeStyle="#e4deda";x.setLineDash([s/22,s/22]);x.beginPath();x.moveTo(X+s/2,Y);x.lineTo(X+s/2,Y+s);x.moveTo(X,Y+s/2);x.lineTo(X+s,Y+s/2);x.stroke();x.setLineDash([]);
  if(ch&&col){x.fillStyle=col;x.font=(s*.8)+"px "+FONT;x.textAlign="center";x.textBaseline="middle";x.fillText(ch,X+s/2,Y+s*.53)}}
function guide(){var x=G.getContext("2d");x.clearRect(0,0,G.width,G.height);for(var i=T.page*T.per;i<Math.min(T.chars.length,(T.page+1)*T.per);i++){var o=org(i);if(LN)lineBox(x,o[0],o[1],T.em*EM,T.em,T.chars[i],"#d5cdc8");else cellBox(x,o[0],o[1],T.cell,T.chars[i],"#d5cdc8")}}
function stroke(x,s,ox,oy,k,col){var p=s.p;x.strokeStyle=x.fillStyle=col||INK;x.lineCap=x.lineJoin="round";
  if(p.length===3){x.beginPath();x.arc(ox+p[0]*k,oy+p[1]*k,p[2]*k/2,0,7);x.fill();return}
  for(var i=3;i<p.length;i+=3){x.beginPath();x.lineWidth=(p[i-1]+p[i+2])/2*k;x.moveTo(ox+p[i-3]*k,oy+p[i-2]*k);x.lineTo(ox+p[i]*k,oy+p[i+1]*k);x.stroke()}}
function ink(){var x=I.getContext("2d");x.clearRect(0,0,I.width,I.height);T.ink.forEach(function(s){if(Math.floor(s.c/T.per)!==T.page)return;var o=org(s.c);stroke(x,s,o[0],o[1],T.cell)});$("#t-undo").disabled=$("#t-clear").disabled=$("#t-done").disabled=!T.ink.length}
var penSeen=false,act=null;
function pt(e){var r=area.getBoundingClientRect(),o=org(act.s.c),w=e.pointerType==="pen"&&e.pressure?(.03+.07*e.pressure)*(LN?.65:1):LN?.042:.065;return[+((e.clientX-r.left-o[0])/T.cell).toFixed(3),+((e.clientY-r.top-o[1])/T.cell).toFixed(3),+w.toFixed(3)]}
I.addEventListener("pointerdown",function(e){if(e.pointerType==="pen")penSeen=true;if(act&&e.pointerType==="pen"&&act.type==="touch"){act=null;ink()}if(act||(penSeen&&e.pointerType==="touch")||e.button)return;e.preventDefault();
  var r=area.getBoundingClientRect(),cx=Math.max(0,Math.min(T.cols-1,Math.floor((e.clientX-r.left-T.ox)/T.cell))),cy=Math.max(0,Math.min(T.rows-1,Math.floor((e.clientY-r.top-T.oy)/T.cell))),c=Math.min(T.chars.length-1,T.page*T.per+cy*T.cols+cx);
  act={id:e.pointerId,type:e.pointerType,s:{c:c,p:[]}};act.s.p=pt(e);try{I.setPointerCapture(e.pointerId)}catch(x){}var o=org(c);stroke(I.getContext("2d"),act.s,o[0],o[1],T.cell)});
I.addEventListener("pointermove",function(e){if(!act||e.pointerId!==act.id)return;e.preventDefault();var x=I.getContext("2d"),o=org(act.s.c),list=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!list.length)list=[e];
  list.forEach(function(q){var n=pt(q),p=act.s.p,l=p.length;if(Math.hypot(n[0]-p[l-3],n[1]-p[l-2])<.008)return;var seg={p:p.slice(l-3).concat(n)};p.push(n[0],n[1],n[2]);stroke(x,seg,o[0],o[1],T.cell)})});
function up(e){if(!act||e.pointerId!==act.id)return;var a=act;act=null;if(e.type==="pointercancel"){ink();return}T.ink.push(a.s);ink()}
I.addEventListener("pointerup",up);I.addEventListener("pointercancel",up);
["touchstart","touchmove"].forEach(function(n){$("#trace").addEventListener(n,function(e){if(area.contains(e.target)||e.touches.length>1)e.preventDefault()},{passive:false})});
$("#btn-trace").onclick=function(){var c=cur();if(!c)return;if(LN)fontReady(c.t).then(openTrace);else openTrace()};
function openTrace(){var c=cur();if(!c||T.on)return;T={on:true,chars:LN?traceLines(c.t.trim()):Array.from(c.t.trim()),ink:sameInk(c)?c.ink.slice():[],page:0,cell:0};$("#trace").hidden=false;document.documentElement.style.overflow="hidden";$(".ys-wrap").inert=true;layout();$("#t-close").focus();
  fontReady(c.t).then(function(){if(T.on){guide();warnMissing(c.t)}})}
function closeTrace(){T.on=false;act=null;$("#trace").hidden=true;document.documentElement.style.overflow="";$(".ys-wrap").inert=false;$("#btn-trace").focus()}
$("#t-close").onclick=function(){if(cur()){keepInk();save();drawEntry()}closeTrace()};
$("#t-done").onclick=function(){keepInk();write();drawEntry();closeTrace();track("feature_used",{feature:"trace",result:"saved"});after("Listo. Se guardó en este dispositivo.")};
$("#t-undo").onclick=function(){T.ink.pop();ink()};$("#t-clear").onclick=function(){T.ink=[];ink()};
$("#t-small").onclick=function(){T.cell-=12;layout()};$("#t-big").onclick=function(){T.cell+=12;layout()};
$("#t-prev").onclick=function(){T.page--;layout()};$("#t-next").onclick=function(){T.page++;layout()};
addEventListener("resize",function(){if(T.on){act=null;layout()}});
document.addEventListener("keydown",function(e){if(T.on&&e.key==="Escape")$("#t-close").click()});
function drawInk(x,c,X,Y,W,s){if(c.m==="l")return c.ink.forEach(function(k){stroke(x,k,X,Y+k.c*s,s)});var n=Array.from(c.t.trim()).length,cols=Math.floor(W/s);c.ink.forEach(function(k){if(k.c<n)stroke(x,k,X+(k.c%cols)*s,Y+Math.floor(k.c/cols)*s,s)})}
function inkImage(c){if(c.m==="l"){var q=110,g=el("canvas",{width:Math.ceil(q*EM/LH),height:(1+Math.max.apply(null,c.ink.map(function(k){return k.c})))*q});drawInk(g.getContext("2d"),c,0,0,0,q);return g.toDataURL()}
  var n=Array.from(c.t.trim()).length,s=72,cols=Math.min(9,n),v=el("canvas",{width:cols*s,height:Math.ceil(n/cols)*s});drawInk(v.getContext("2d"),c,0,0,cols*s,s);return v.toDataURL()}


function pdf(jpg,w,h,box){box=box||[595.28,841.89];var enc=new TextEncoder(),parts=[],len=0,off=[];function put(b){if(typeof b==="string")b=enc.encode(b);parts.push(b);len+=b.length}function obj(n,b){off[n]=len;put(n+" 0 obj\n");b();put("\nendobj\n")}
  var cs="q "+box[0]+" 0 0 "+box[1]+" 0 0 cm /I Do Q";put("%PDF-1.4\n");
  obj(1,function(){put("<</Type/Catalog/Pages 2 0 R>>")});obj(2,function(){put("<</Type/Pages/Kids[3 0 R]/Count 1>>")});
  obj(3,function(){put("<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+box[0]+" "+box[1]+"]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>")});
  obj(4,function(){put("<</Type/XObject/Subtype/Image/Width "+w+"/Height "+h+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+jpg.length+">>\nstream\n");put(jpg);put("\nendstream")});
  obj(5,function(){put("<</Length "+cs.length+">>\nstream\n"+cs+"\nendstream")});
  var x=len;put("xref\n0 6\n0000000000 65535 f \n");for(var i=1;i<6;i++)put(String(off[i]).padStart(10,"0")+" 00000 n \n");put("trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n"+x+"\n%%EOF");return new Blob(parts,{type:"application/pdf"})}

function keep(a,n){if(!JA)return a;var o=[];a.forEach(function(ch){if(o.length&&o.length%n===0&&/[、。」』）！？]/.test(ch))o.splice(-1,0,"");o.push(ch)});return o}
function sheet(c){var W=1654,H=2339,v=el("canvas",{width:W,height:H}),x=v.getContext("2d"),s=156,cols=9,X=(W-cols*s)/2,Y=250,ch=keep(Array.from(c.t.trim()),cols),k=Math.ceil(ch.length/cols),rows=Math.floor((H-Y-130)/s);
  x.fillStyle="#fff";x.fillRect(0,0,W,H);x.fillStyle=INK;x.textBaseline="alphabetic";x.textAlign="left";x.font="700 58px "+FONT;x.fillText("Mi diario del futuro",X,150);x.font="36px "+FONT;x.fillStyle="#5a524e";x.fillText(nice(c.f),X,208);
  seal(x,X+cols*s-76,76,70);x.fillStyle="#5a524e";x.font="36px "+FONT;x.textBaseline="alphabetic";x.textAlign="right";x.fillText("Fecha:  ____ / ____ / ____",X+cols*s,208);
  for(var r=0;r<rows;r++){var b=Math.floor(r/k),blank=b%2===1;for(var i=0;i<cols;i++){var q=(r%k)*cols+i;cellBox(x,X+i*s,Y+r*s,s,ch[q],blank?"":b===0?"#8d8480":"#d5cdc8")}}
  x.fillStyle="#6f6764";x.font="28px "+FONT;x.textAlign="center";x.fillText("Yoshuku: Diario del Futuro, de Knitting Hiyori   "+SITE_,W/2,H-56);return v}

var paper=ls("ys_paper")||(/^en$|-(US|CA|MX|CO|CL|PH|VE|CR|GT|SV|HN|NI|PA|DO|PR|419)$/i.test(navigator.language||"")?"letter":"a4");
if($("#paper"))setTimeout(function(){chips("#paper",[["letter",D.letter||"US Letter"],["a4","A4"]],paper,function(v){paper=v;ls("ys_paper",v)})});
function sheetL(c){var L=paper==="letter",W=L?1700:1654,H=L?2200:2339,X=150,B=W-2*X,em=74,s=em*LH,Y=290,v=el("canvas",{width:W,height:H}),x=v.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);
  x.font=em+"px "+FONT;var a=wrap(x,c.t.trim(),B),k=a.length,rows=Math.floor((H-Y-120)/s);
  x.fillStyle=INK;x.textBaseline="alphabetic";x.textAlign="left";x.font="500 66px "+HEAD;x.fillText("Mi diario del futuro",X,160);x.font="38px "+FONT;x.fillStyle="#5a524e";x.fillText(nice(c.f),X,232);seal(x,W-X-76,86,76);x.textAlign="right";x.fillStyle="#5a524e";x.font="38px "+FONT;x.fillText("Fecha:  ____ / ____ / ____",W-X,232);
  for(var r=0;r<rows;r++){var b=Math.floor(r/k);lineBox(x,X,Y+r*s,B,em,a[r%k],b%2?"":b?"#cfc6c1":"#5a524e")}
  x.fillStyle="#6f6764";x.font="30px "+FONT;x.textAlign="center";x.fillText("Yoshuku: Diario del Futuro, de Knitting Hiyori   "+SITE_,W/2,H-56);return v}
function saveBlob(b,name){var a=el("a",{href:URL.createObjectURL(b),download:name});document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000)}
function blob(v,type,q){return new Promise(function(ok,no){v.toBlob(function(b){b?ok(b):no(new Error("blob"))},type,q)})}
$("#btn-pdf").onclick=function(){var c=cur(),b=this;if(!c)return;b.disabled=true;b.textContent="Preparando tu hoja…";
  fontReady(c.t+"Mi diario del futuro Fecha: 0123456789 áéíóúñ¿¡").then(function(){warnMissing(c.t);var v=LN?sheetL(c):sheet(c);return blob(v,"image/jpeg",.9).then(function(j){return j.arrayBuffer()}).then(function(a){saveBlob(pdf(new Uint8Array(a),v.width,v.height,LN&&paper==="letter"?[612,792]:null),"yoshuku-"+today+".pdf");track("export",{method:"print"});track("feature_used",{feature:"pdf",result:"saved"});after("Tu hoja se descargó")})}).catch(function(){toast("No se pudo crear la hoja. Inténtalo de nuevo.")}).then(function(){b.disabled=false;b.textContent="Hoja para imprimir (PDF)"})};


var cardKind="diary",logo=new Image();logo.src="/icons/logo-knitting-240.webp";
var VF={"“":"﹁","”":"﹂","‘":"﹃","’":"﹄","(":"︵",")":"︶"};

function vpos(chars,n){var o=[],c=0,r=0;chars.forEach(function(ch){if(r>=n&&!/[，。！？、；：」』）]/.test(ch)){c++;r=0}o.push([c,r]);r++});return o}

function vmove(ch){return !JA?0:/[ーｰ〜～…]/.test(ch)?9:/[、。]/.test(ch)?.58:/[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/.test(ch)?.1:0}
function vchar(x,ch,cx,cy,fs){var m=vmove(ch);if(m===9){x.save();x.translate(cx,cy);x.rotate(Math.PI/2);x.scale(1,-1);x.fillText(ch,0,0);x.restore()}else x.fillText(VF[ch]||ch,cx+m*fs,cy-m*fs)}
function vink(k,ch){var m=vmove(ch);if(!m)return k;for(var o=[],i=0;i<k.p.length;i+=3)m===9?o.push(1-k.p[i+1],k.p[i],k.p[i+2]):o.push(k.p[i]+m,k.p[i+1]-m,k.p[i+2]);return{c:k.c,p:o}}
function vtext(x,t,X,Y,H,fs,lh,col){var a=Array.from(t),p=vpos(a,Math.max(1,Math.floor(H/(fs*1.1))));x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";a.forEach(function(ch,i){vchar(x,ch,X-fs/2-p[i][0]*fs*lh,Y+fs*.55+p[i][1]*fs*1.1,fs)});return p.length?p[p.length-1][0]+1:0}
function seal(x,X,Y,s){x.save();x.translate(X+s/2,Y+s/2);x.rotate(-.07);x.fillStyle=RED;x.beginPath();if(x.roundRect)x.roundRect(-s/2,-s/2,s,s,s*.1);else x.rect(-s/2,-s/2,s,s);x.fill();x.fillStyle="#fff";x.font="700 "+s*.66+"px "+FONT;x.textAlign="center";x.textBaseline="middle";x.fillText("祝",0,s*.03);x.restore()}
function knot(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);x.lineCap="butt";x.lineJoin="round";D.knot.forEach(function(q){x.strokeStyle=q[1];x.lineWidth=q[2];x.stroke(new Path2D(q[0]))});x.restore()}
function drawCard(){var v=$("#card"),x=v.getContext("2d"),c=cur();x.setLineDash([]);x.globalAlpha=1;x.fillStyle="#dfe8e5";x.fillRect(0,0,1080,1350);
  x.fillStyle="#fff";x.strokeStyle="#b9c8c3";x.lineWidth=2;x.fillRect(82,82,940,1100);x.strokeRect(82,82,940,1100);x.fillRect(70,70,940,1100);x.strokeRect(70,70,940,1100);
  if(LN)cardL(x,c);
  else if(cardKind==="diary"&&c){x.font="30px "+FONT;vtext(x,kdate(c.f),950,140,960,30,1.6,"#5a524e");var t=c.t.trim(),a=Array.from(t);
    if(c.ink.length&&$("#hand").checked){var s=150,p;do{s-=4;p=vpos(a,Math.floor(900/s))}while((p[p.length-1][0]+1)*s*1.1>600);x.save();x.beginPath();x.rect(260,90,650,1060);x.clip();c.ink.forEach(function(k){if(p[k.c])stroke(x,vink(k,a[k.c]),870-s-p[k.c][0]*s*1.1,136+p[k.c][1]*s,s)});x.restore()}
    else{var fs=82;while((vpos(a,Math.floor(900/(fs*1.1))).pop()[0]+1)*fs*1.6>600)fs-=2;x.font="700 "+fs+"px "+FONT;vtext(x,t,870,136,900,fs,1.6,INK)}
    x.font="36px "+FONT;vtext(x,bless(),240,140,700,36,1.7,"#5a524e");knot(x,100,900,1.7);seal(x,300,1040,84)}
  else{x.font="700 72px "+FONT;vtext(x,"Mi lista de deseos",940,140,900,72,1.3,INK);var W=S.wishes.filter(function(w){return w.t.trim()}),step=Math.min(100,680/Math.max(1,W.length));
    W.forEach(function(w,i){var n=Array.from(w.t.trim()).length,f=Math.min(44,step*.7,820/(n*1.1)),X=800-i*step;x.font=(i?"":"700 ")+f+"px "+FONT;vtext(x,w.t.trim(),X,144,900,f,1,INK);if(w.done)seal(x,X-f/2-26,160+n*f*1.1,52);x.strokeStyle="#e4deda";x.lineWidth=1.5;x.beginPath();x.moveTo(X+(step-f)/2,140);x.lineTo(X+(step-f)/2,1090);x.stroke()});if(W.length<8)knot(x,100,900,1.7)}
  x.textAlign="left";x.textBaseline="alphabetic";if(logo.complete&&logo.naturalWidth)x.drawImage(logo,70,1226,80,80);x.fillStyle=INK;x.font=BOLD+(LN?36:34)+"px "+FONT;x.fillText("Yoshuku: Diario del Futuro, de Knitting Hiyori",170,1260);x.fillStyle="#5a524e";x.font=(LN?27:26)+"px "+FONT;x.fillText(SITE_,170,1299)}

function cardL(x,c){x.textAlign="left";x.textBaseline="alphabetic";
  if(cardKind==="diary"&&c){x.font="38px "+FONT;x.fillStyle="#5a524e";x.fillText(kdate(c.f),130,165);
    if(c.ink.length&&$("#hand").checked){var n=1+Math.max.apply(null,c.ink.map(function(k){return k.c})),s=Math.min(820*LH/EM,690/n);drawInk(x,c,130,205,0,s)}
    else{var fs=82,a;do{fs-=2;x.font=fs+"px "+FONT;a=wrap(x,c.t.trim(),820)}while(a.length*fs*1.5>690&&fs>18);x.lineWidth=1.5;a.forEach(function(l,i){var y=205+fs+i*fs*1.5;x.strokeStyle="#e4deda";x.beginPath();x.moveTo(130,y+fs*.3);x.lineTo(950,y+fs*.3);x.stroke();x.fillStyle=INK;x.fillText(l,130,y)})}
    x.font="42px "+FONT;x.fillStyle="#5a524e";wrap(x,bless(),510).forEach(function(l,i){x.fillText(l,320,1012+i*56)})}
  else{x.font="500 70px "+HEAD;x.fillStyle=INK;x.fillText("Mi lista de deseos",130,195);var W=S.wishes.filter(function(w){return w.t.trim()}),st=Math.min(96,700/Math.max(1,W.length));
    W.forEach(function(w,i){var y=235+(i+.68)*st,f=Math.min(50,st*.62);if(w.done)seal(x,130,y-f*.85,f);x.font=f+"px "+FONT;x.textAlign="left";x.textBaseline="alphabetic";x.fillStyle=INK;x.fillText(w.t.trim(),200,y,750);x.strokeStyle="#e4deda";x.lineWidth=1.5;x.beginPath();x.moveTo(130,y+st*.28);x.lineTo(950,y+st*.28);x.stroke()})}
  knot(x,110,965,1.7);seal(x,880,1060,84)}

function traced(c){if(!sameInk(c))return false;var got={};c.ink.forEach(function(s){got[s.c]=1});if(LN)return c.ink.length>=c.t.trim().split(" ").length&&traceLines(c.t.trim()).every(function(l,i){return got[i]});return Array.from(c.t.trim()).every(function(ch,i){return got[i]||/[\s，。！？、；：「」『』（）,.!?]/.test(ch)})}
function openCard(k){cardKind=k;var c=cur();$("#hand").checked=!!c&&traced(c);$("#hand-row").hidden=!(k==="diary"&&c&&c.ink.length&&sameInk(c));$("#dlg-card").showModal();drawCard();fontReady((c?c.t:"")+S.wishes.map(function(w){return w.t}).join("")+bless()+"Mi lista de deseos Yoshuku: Diario del Futuro Knitting Hiyori 0123456789 áéíóúñ¿¡").then(drawCard)}
logo.onload=function(){if($("#dlg-card").open)drawCard()};$("#hand").onchange=drawCard;$("#btn-card").onclick=function(){openCard("diary")};$("#btn-pincard").onclick=function(){openCard("pins")};
function cardText(){var c=cur(),h=S.wishes[0];return(cardKind==="diary"&&c?nice(c.f)+"\n"+c.t.trim()+"\n"+bless():h&&h.t?"El primer deseo que quiero cumplir: "+h.t:"Mi lista de deseos")+"\n\nYoshuku: Diario del Futuro "+URL_}
$("#card-copy").onclick=function(){copy(cardText())};
$("#card-save").onclick=function(){blob($("#card"),"image/png").then(function(b){saveBlob(b,"yoshuku-card.png");track("export",{method:"image"});$("#dlg-card").close();after("Imagen guardada")}).catch(function(){toast("No se pudo guardar la imagen. Inténtalo de nuevo.")})};
$("#card-share").onclick=function(){blob($("#card"),"image/png").then(function(b){var f=new File([b],"yoshuku-card.png",{type:"image/png"}),o={files:[f],text:cardText()};
  if(navigator.canShare&&navigator.canShare(o))return navigator.share(o).then(function(){track("share",{method:"native",content_type:"result"});$("#dlg-card").close();after("Compartido")});
  if(navigator.share)return navigator.share({text:cardText()}).then(function(){track("share",{method:"native",content_type:"result"})});
  toast("Este navegador no puede compartir. Toca “Guardar imagen”.")}).catch(function(e){if(!e||e.name!=="AbortError")toast("No se pudo compartir. Toca “Guardar imagen”.")})};


$("#btn-export").onclick=function(){saveBlob(new Blob([JSON.stringify(Object.assign({app:"yoshuku"},S))],{type:"application/json"}),"yoshuku-backup-"+key(new Date())+".json");track("feature_used",{feature:"backup",result:"exported"});toast("Copia de seguridad descargada")};
$("#btn-import").onclick=function(){$("#file").click()};
$("#file").onchange=function(){var f=this.files[0];this.value="";if(!f)return;if(f.size>50e6)return toast("El archivo es demasiado grande para ser una copia");f.text().then(function(t){var o=null;try{o=clean(JSON.parse(t))}catch(e){}if(!o)return toast("Este archivo no es una copia de Yoshuku");
  
  var n=0;["diary","thanks"].forEach(function(k){Object.keys(o[k]).forEach(function(d){if(!S[k][d]){S[k][d]=o[k][d];n++}})});
  var room=0;o.wishes.forEach(function(w){if(!w.t||S.wishes.some(function(y){return y.t===w.t}))return;if(S.wishes.length<10){S.wishes.push(w);n++}else room++});
  o.won.forEach(function(w){if(!S.won.some(function(y){return y.t===w.t&&y.done===w.done})){S.won.push(w);n++}});
  write();all();track("feature_used",{feature:"backup",result:"imported"});toast(room?"Elementos recuperados: "+n+". Deseos que no cupieron: "+room+"":n?"Elementos recuperados: "+n+"":"Todo lo de la copia ya estaba aquí")})};
$("#btn-clear").onclick=function(){$("#dlg-clear").showModal()};
$("#clear-ok").onclick=function(){S={v:1,wishes:[],won:[],diary:{},thanks:{}};write();all();$("#after").hidden=true;$("#dlg-clear").close();toast("Se borró todo")};
$("#stats").checked=statsOn();$("#stats").onchange=function(){ls("ys_stats",this.checked?"on":"off");if(this.checked)loadGA()};

function own(){var n=$("#want-n").value.replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248)}).replace(/[^0-9]/g,"");return n?+n:0}
function wantState(){var p=$("input[name=price]:checked"),o=!!p&&p.value==="other";$("#want-own").hidden=!o;$("#want-send").disabled=!p||(o&&!own())}
$$("input[name=price]").forEach(function(r){r.onchange=function(){wantState();if(r.value==="other")$("#want-n").focus()}});
$("#want-n").oninput=wantState;
$("#want-send").onclick=function(){if(!statsOn())return toast("Las estadísticas están desactivadas. Actívalas para votar.");var o={price_choice:$("input[name=price]:checked").value};if(o.price_choice==="other")o.price_choice=D.cur+own();track("app_interest_clicked",o);ls("ys_voted","1");$("#want-ask").hidden=true;$("#want-ok").hidden=false;$("#want-ok").focus()};
wantState();if(ls("ys_voted")==="1"){$("#want-ask").hidden=true;$("#want-ok").hidden=false}
$$("[data-close]").forEach(function(b){b.onclick=function(){b.closest("dialog").close()}});
document.addEventListener("click",function(e){var a=e.target.closest("[data-cta]");if(a)track("cta_click",{cta_id:a.dataset.cta,cta_type:a.dataset.ctaType,link_url:a.href})});
$$(".faq details").forEach(function(d,i){d.addEventListener("toggle",function(){if(d.open)trackOnce("faq"+i,"faq_open",{option:"q"+(i+1)})})});

function all(){today=key(new Date());var c=cur();$("#entry").value=c?c.t:"";if(c&&c.f!==today){dsel="pick";$("#d-pick").value=c.f;$("#d-pick").hidden=false}else{dsel="0";$("#d-pick").hidden=true}drawDates();drawWishes();drawThanks();drawEntry()}

document.addEventListener("visibilitychange",function(){if(!document.hidden&&!T.on&&key(new Date())!==today)all()});
drawScenes();chips("#tones",[["","Sorpréndeme"]].concat(Object.keys(D.tones).map(function(k){return[k,D.tones[k].name]})),"",function(v){tone=v;shown=[];start();suggest()});suggest();
openDB().then(readDB).then(function(o){var c=o?clean(o):null;if(c)S=c;all();if(new Date().getHours()>=19)tab("thanks");arrive();document.documentElement.dataset.ready="1"});
loadGA();
})();
