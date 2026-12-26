/* 兌換碼信：獨立頁，不載入任何外部程式，不送統計，不儲存代碼 */
(function(){
  "use strict";
  var $=function(id){return document.getElementById(id)},NL="\n",mode="group",timer=null;
  function toast(t){
    var el=document.querySelector(".toast");
    if(!el){el=document.createElement("div");el.className="toast";el.setAttribute("role","status");document.body.appendChild(el)}
    el.textContent=t;el.hidden=false;clearTimeout(timer);timer=setTimeout(function(){el.hidden=true},2000);
  }
  function codes(){
    var seen={};
    return $("codes").value.split(/[\s,;"']+/).filter(function(x){
      if(!/^[A-Za-z0-9]{16,30}$/.test(x))return false;if(!/\d/.test(x))return false;
      if(seen[x])return false;seen[x]=1;return true});
  }
  function draw(){
    var c=codes(),name=$("codeName").value.trim()||"【App 名稱】",m=/^(\d{4})-(\d{2})-(\d{2})$/.exec($("codeEnd").value),out;
    var due=m?"請在 "+m[1]+"/"+(+m[2])+"/"+(+m[3])+" 前兌換。":"請在【兌換期限】前兌換。";
    var how="怎麼兌換："+NL+"1. 用手機點連結，確認登入的是你自己的 Google 帳號，按「兌換」"+NL+"2. 兌換完，打開一次 App，完整版才會出現"+NL+due;
    var url=function(x){return "https://play.google.com/redeem?code="+x};
    $("codeCount").textContent=c.length?"讀到 "+c.length+" 組代碼":"還沒讀到代碼。直接把 CSV 內容貼進來就可以。";
    $("codeOut").hidden=!c.length;if(!c.length){$("codeLetter").value="";return}
    if(mode==="group")out="主旨：「"+name+"」測試夥伴的完整版兌換碼"+NL+NL+"各位測試夥伴好："+NL+NL+"謝謝你陪我測滿 14 天。下面有 "+c.length+" 組兌換碼，一人用一組就好 🙏"+NL+"看到「已使用」代表別人先用了，請換下一組。全部都不行就回信給我。"+NL+NL+c.map(function(x,i){return (i+1)+". "+url(x)}).join(NL)+NL+NL+how;
    else out=c.map(function(x,i){return "── 第 "+(i+1)+" 封 ──"+NL+"嗨！謝謝你陪「"+name+"」測滿 14 天，這是你的完整版兌換碼："+NL+url(x)+NL+NL+how}).join(NL+NL);
    $("codeLetter").value=out;
  }
  try{var d=JSON.parse(localStorage.getItem("hy_app_testers_dev"));if(d)if(typeof d.fName==="string")$("codeName").value=d.fName}catch(e){}
  ["codes","codeName","codeEnd"].forEach(function(i){$(i).addEventListener("input",draw)});
  var bs=document.querySelectorAll("[data-mode]");
  Array.prototype.forEach.call(bs,function(b){b.addEventListener("click",function(){mode=b.getAttribute("data-mode");Array.prototype.forEach.call(bs,function(x){x.setAttribute("aria-pressed",String(x===b))});draw()})});
  $("copyCodes").addEventListener("click",function(){
    var el=$("codeLetter"),no=function(){el.focus();el.select();toast("請長按選取後複製")};
    try{navigator.clipboard.writeText(el.value).then(function(){toast("已複製")},no)}catch(e){no()}
  });
  draw();
})();
