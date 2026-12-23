/* 預祝日和情境頁：只有統計。關掉主頁的「使用統計」，這裡也不送 */
(function(){
"use strict";
var LIVE=/(^|\.)knittinghiyori\.com$/.test(location.hostname),DEBUG=/[?&]hy_debug=1/.test(location.search),on=true;
try{on=localStorage.getItem("ys_stats")!=="off"}catch(e){}
window.__ysEvents=[];
function track(n,p){window.__ysEvents.push([n,p]);if(DEBUG)console.log("[hy-tool]",n,p);if(window.gtag)gtag("event",n,p)}
if(LIVE&&on){
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());
  var set={content_group:"tool",tool_id:"yoshuku",page_lang:document.body.dataset.lang||"zh-Hant",page_title:document.body.dataset.title};if(DEBUG)set.debug_mode=true;
  gtag("set",set);gtag("config","G-ZQZHTYTRMQ");
  var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ";document.head.appendChild(s);
}
document.addEventListener("click",function(e){var a=e.target.closest("[data-cta],[data-export]");if(!a)return;
  if(a.dataset.export)track("export",{method:a.dataset.export});else track("cta_click",{cta_id:a.dataset.cta,cta_type:a.dataset.ctaType,link_url:a.href.split(/[?#]/)[0]})});
document.querySelectorAll(".faq details").forEach(function(d,i){var seen;d.addEventListener("toggle",function(){if(d.open&&!seen){seen=1;track("faq_open",{option:"q"+(i+1)})}})});
})();
