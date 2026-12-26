/* Android 測試員招募 hyTool ・ tool_id: app_testers ・ 事件前綴 apt_
   兩頁共用：/android-app-testers/（開發者）與 /android-app-testers/join/（測試員）
   本檔不含和號字元。App 名稱、群組、兌換碼、回報內容都不送 GA4；兌換碼不存、不離開瀏覽器 */
(function(){
  "use strict";
  /* 公開名單後端：_src/android-testers/worker/。TERMS 要和 worker 的 TERMS、頁面上的約定日期一致 */
  var API=location.hostname==="localhost"?"http://localhost:8787":"https://testers-api.knittinghiyori.com",TERMS="2026-12-26";
  /* Cloudflare 真人驗證的公開代號；本機用官方測試代號 */
  var TS_KEY=location.hostname==="localhost"?"1x00000000000000000000AA":"TURNSTILE_SITE_KEY";
  var TOOL="app_testers",BASE="https://tools.knittinghiyori.com/android-app-testers/",JOIN=BASE+"join/";
  var DEBUG=location.search.indexOf("hy_debug=1")>-1,NL="\n";
  var started=false,resulted=false,toastT=null;
  var $=function(id){return document.getElementById(id)};
  var each=function(l,f){Array.prototype.forEach.call(l,f)};
  var safe=function(f){try{f()}catch(e){if(DEBUG)console.error(e)}};

  var REWARDS={
    trial:"測試期間免費用完整功能",
    code:"測滿 14 天，上架後送完整版兌換碼",
    sub:"測滿 14 天，上架後送訂閱免費期",
    thanks:"名字放進 App 的感謝名單（可以不放）",
    wish:"可以許願一個功能，開發者會親自回覆"
  };
  var REWARDS_EN={
    trial:"Full features free during the test",
    code:"A free full-version code at launch if you stay for 14 days",
    sub:"A free subscription period at launch if you stay for 14 days",
    thanks:"Your name in the credits, if you like",
    wish:"Request one feature and get a personal reply"
  };

  var CATS={game:"遊戲",learn:"學習",life:"生活",health:"健康運動",work:"工作效率",create:"影音創作",travel:"旅行交通",other:"其他"};
  /* 三個小任務：開發者沒寫就用預設。DAYS 是第幾天，剛好每 5 天一次 */
  var DAYS=[1,5,10],TASKS=["打開 App，照平常的習慣用 3 分鐘","再打開一次，試一個還沒用過的功能","告訴開發者一個最想改的地方"];
  function tasksOf(o){return DAYS.map(function(d,i){return (o.tasks||[])[i]||TASKS[i]})}

  function track(name,params){
    try{
      var p=params||{};p.tool_id=TOOL;
      if(DEBUG){p.debug_mode=true;console.log("[hy-tool]",name,p)}
      if(typeof window.gtag==="function")window.gtag("event",name,p);
    }catch(e){}
  }
  function firstTouch(){
    if(started)return;started=true;
    var ep="direct";
    try{if(location.hash.indexOf("#i=")===0)ep="shared"}catch(e){}
    track("tool_start",{entry_point:ep});
  }
  function toast(t){
    var el=document.querySelector(".toast");
    if(!el){el=document.createElement("div");el.className="toast";el.setAttribute("role","status");document.body.appendChild(el)}
    el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){el.hidden=true},2000);
  }
  function copyText(t,msg){
    var ok=function(){toast(msg||"已複製")},no=function(){prompt("複製這段文字",t)};
    try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}
  }
  function mk(t,c,s){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v||d}catch(e){return d}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

  var ERR={need_agree:"請先勾選同意刊登約定",bad_input:"資料不完整，請回上面檢查 App 名稱、套件名稱和群組",banned_word:"內容有不能刊登的字詞，請看刊登約定",past_date:"招募日期已經過了，請改成今天以後",
    too_many:"今天的次數用完了，請明天再試",has_link:"介紹裡不能放網址，測試員會從群組和 Google Play 連結加入",exists:"這個 App 已經在名單上。是你刊登的，請打開管理連結，或填當初那個群組再試一次；是別人冒用的，請到名單按「檢舉」",
    need_human:"請先完成真人驗證",group_code:"群組說明裡還找不到確認碼。確認有按儲存，等 1 分鐘再試",group_private:"讀不到這個群組。請確認網址沒打錯，而且設定成網路上任何人都能加入",group_busy:"Google 群組暫時連不上，請過幾分鐘再試",full:"今天的刊登名額滿了，請明天再來。邀請頁和文案現在就能用",removed:"這個 App 已被站方刪除，不能再刊登",wrong_key:"管理連結不對，請確認有沒有複製完整",not_found:"這則已經不在名單上了"};
  function api(path,body){
    var opt=body?{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}:{};
    return fetch(API+path,opt).then(function(r){return r.json().then(function(j){if(!r.ok)throw {code:j.error};return j})});
  }
  function why(e){return ERR[e?e.code:""]||"現在連不上名單，請過一會兒再試"}

  /* ---- 日期（一律用當地日期，不經過 UTC） ---- */
  function pad(n){return (n<10?"0":"")+n}
  function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
  function day(s){
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return null;
    var d=new Date(+m[1],m[2]-1,+m[3]);return iso(d)===s?d:null;
  }
  function plus(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
  function md(d){return (d.getMonth()+1)+"/"+d.getDate()+"（"+"日一二三四五六".charAt(d.getDay())+"）"}
  function diff(a,b){return Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate(),12)-new Date(a.getFullYear(),a.getMonth(),a.getDate(),12))/864e5)}

  /* ---- 網址只用套件名稱和群組代號組出來，不收任意網址 ---- */
  var PKG=/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/,GRP=/^[A-Za-z0-9][A-Za-z0-9._+-]{0,62}$/;
  function parsePkg(s){
    s=(s||"").trim();var m=/(?:[?\x26]id=|\/apps\/testing\/)([A-Za-z0-9_.]+)/.exec(s),p=m?m[1]:s;
    return PKG.test(p)?p:"";
  }
  function parseGroup(s){
    s=(s||"").trim();
    var m=/groups\.google\.com\/(?:u\/\d+\/)?g\/([A-Za-z0-9._+-]+)/.exec(s)||/^([A-Za-z0-9._+-]+)@googlegroups\.com$/i.exec(s),g=m?m[1]:s;
    return GRP.test(g)?g:"";
  }
  function links(o){return {
    group:"https://groups.google.com/g/"+encodeURIComponent(o.group),
    test:"https://play.google.com/apps/testing/"+o.pkg,
    play:"https://play.google.com/store/apps/details?id="+o.pkg}}

  function clean(s,n){return String(s==null?"":s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g," ").replace(/https?:\/\/\S+|www\.\S+/gi,"").trim().slice(0,n)}
  function normalize(o){
    if(!o)return null;
    var r={name:clean(o.name,40),tag:clean(o.tag,80),pkg:PKG.test(o.pkg)?o.pkg:"",group:GRP.test(o.group)?o.group:"",
      rewards:(Array.isArray(o.rewards)?o.rewards:[]).filter(function(k){return Object.prototype.hasOwnProperty.call(REWARDS,k)}),
      qty:Math.min(500,Math.max(0,parseInt(o.qty,10)||0)),os:clean(o.os,20),until:day(o.until)?o.until:"",
      cat:Object.prototype.hasOwnProperty.call(CATS,o.cat)?o.cat:"other",why:clean(o.why,100),tasks:DAYS.map(function(d,i){return clean(Array.isArray(o.tasks)?o.tasks[i]:"",50)}),
      have:typeof o.have==="number"?Math.min(500,Math.max(0,Math.floor(o.have)||0)):null,upd:day(o.upd)?o.upd:""};
    if(!r.name)return null;if(!r.pkg)return null;if(!r.group)return null;
    return r;
  }
  function encode(o){
    var s=JSON.stringify([1,o.name,o.tag,o.pkg,o.group,o.rewards,o.qty,o.os,o.until,o.cat,o.why,o.tasks]);
    var b="";each(new TextEncoder().encode(s),function(c){b+=String.fromCharCode(c)});
    return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function decode(h){
    try{
      if(h.length>4000)return null;
      var b=atob(h.replace(/-/g,"+").replace(/_/g,"/")),u=new Uint8Array(b.length);
      for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
      var a=JSON.parse(new TextDecoder().decode(u));
      if(a[0]!==1)return null;
      return normalize({name:a[1],tag:a[2],pkg:a[3],group:a[4],rewards:a[5],qty:a[6],os:a[7],until:a[8],cat:a[9],why:a[10],tasks:a[11]});
    }catch(e){return null}
  }
  function rewardText(k,o){return REWARDS[k]+(k==="code"?(o.qty?"（限量 "+o.qty+" 組）":""):"")}

  /* ================= 開發者頁 ================= */
  function devPage(){
    var KEY="hy_app_testers_dev",IDS=["fName","fTag","fCat","fWhy","fPkg","fGroup","fT1","fT2","fT3","fQty","fOs","fUntil","fHave"],form=$("aptForm"),current="social";
    function val(id){return $(id).value}
    function read(){
      var rw=[];each(form.querySelectorAll("[name=rw]:checked"),function(x){rw.push(x.value)});
      return {name:clean(val("fName"),40),tag:clean(val("fTag"),80),pkg:parsePkg(val("fPkg")),group:parseGroup(val("fGroup")),rewards:rw,
        qty:rw.indexOf("code")>-1?Math.min(500,Math.max(0,parseInt(val("fQty"),10)||0)):0,os:clean(val("fOs"),20),until:val("fUntil"),
        cat:val("fCat"),why:clean(val("fWhy"),100),tasks:["fT1","fT2","fT3"].map(function(i){return clean(val(i),50)}),have:val("fHave")===""?null:parseInt(val("fHave"),10)||0};
    }
    function gifts(o,en){
      var out=o.rewards.map(function(k){return "・"+(en?REWARDS_EN[k]:rewardText(k,o))});
      return out.length?out.join(NL):(en?"・Early access, and a real say in the app":"・比大家早一步用到，回饋會直接影響正式版");
    }
    function later(o){
      var k=o.rewards.filter(function(x){return x!=="trial"});if(!k.length)return "";
      return "說好的回饋："+NL+k.map(function(x){return "・"+rewardText(x,o)}).join(NL)+NL+(k.indexOf("code")>-1?"兌換碼會另外寄一封信給大家。"+NL:"")+NL;
    }
    function L(){
      var o=read();o=normalize(o)||o;var u=links(o),inv=JOIN+"#i="+encode(o);
      var app="「"+o.name+"」",need=o.os?"Android "+o.os+" 以上＋Google 帳號":"Android 手機＋Google 帳號";
      var steps="① 用你 Play 商店登入的 Google 帳號，加入測試群組"+NL+u.group+NL+"② 打開測試連結，按「成為測試人員」"+NL+u.test+NL+"③ 按頁面上的 Google Play 連結，下載 App";
      var T=tasksOf(o),todo=T.map(function(t,i){return "・第 "+DAYS[i]+" 天："+t}).join(NL);
      return {
        invite:inv,
        social:"【徵 Android 測試員】"+app+NL+NL+(o.tag?o.tag+NL+NL:"")+(o.why?"為什麼做這個 App："+o.why+NL+NL:"")+"App 做好了，還差最後一關：Google 規定，新的個人開發者帳號要有 12 位測試員連續測試 14 天，才能申請上架。想請你當第一批使用者 🙏"+NL+NL+"🎁 你會得到"+NL+gifts(o)+NL+NL+"👀 14 天只請你做三件小事"+NL+todo+NL+NL+"📱 加入方式（約 3 分鐘）"+NL+steps+NL+NL+"🙏 14 天內請不要退出測試，App 也先留著，有空就打開用一下。"+NL+"需要："+need+NL+NL+"完整說明："+inv,
        dm:"嗨～想請你幫一個小忙 🙏"+NL+"我做的 App"+app+"要上 Google Play，上架前要找 12 個人連續測試 14 天。"+NL+NL+"你有 Android 手機的話，照這頁的 3 個步驟加入就好，大約 3 分鐘："+NL+inv+NL+NL+"加入後 14 天內先不要退出，用起來哪裡怪怪的，直接跟我說。謝謝你！",
        en:"[Testers wanted] "+o.name+" (Android closed test)"+NL+NL+"Hi! I need 12 testers for 14 days before I can publish on Google Play."+NL+"The app: [describe your app in one English sentence]"+NL+NL+"What you get:"+NL+gifts(o,true)+NL+NL+"How to join (about 3 minutes):"+NL+"1. Join the tester group: "+u.group+NL+"2. Opt in: "+u.test+NL+"3. Install from the Google Play link on that page"+NL+NL+"Please stay opted in for 14 days and open the app now and then. Honest feedback is welcome, good or bad.",
        welcome:"主旨："+app+"測試開始，謝謝你加入"+NL+NL+"各位測試夥伴好："+NL+NL+"謝謝你願意當第一批使用者。如果還沒裝好，請照這兩步："+NL+"1. 打開測試連結，按「成為測試人員」："+u.test+NL+"2. 按頁面上的 Google Play 連結下載"+NL+"剛加入時可能要等一下才找得到 App，晚點再試就好。"+NL+NL+"這 14 天想請你："+NL+"・不要退出測試，App 先留著"+NL+todo+NL+NL+"把這頁打開、按「我裝好了」，就能看到進度，也能把提醒加進 Google 日曆："+NL+inv+NL+NL+"回報直接回這封信，照這三行寫就可以："+NL+"1. 我做了什麼："+NL+"2. 結果發生什麼："+NL+"3. 手機型號："+NL+NL+"說好的回饋："+NL+gifts(o)+NL+NL+"壞話也很歡迎，拿回饋和你給好評或負評無關。",
        day3:"主旨："+app+"裝好了嗎？卡住的話我幫你"+NL+NL+"各位測試夥伴好："+NL+NL+"測試第 3 天了。想確認大家都順利打開 App，請花 1 分鐘看一下："+NL+NL+"・已經打開過：謝謝你 🙏 回我一句第一印象就好，看不懂的地方也算"+NL+"・還沒裝好：回我卡在 1、2、3 哪一步，我陪你處理"+NL+"  1. 加入群組："+u.group+NL+"  2. 按「成為測試人員」："+u.test+NL+"  3. 從 Google Play 下載："+u.play+NL+"・裝了還沒打開：今天想請你"+T[0]+NL+NL+"第 5 天想請你："+T[1]+NL+NL+"如果這陣子沒空，也請直接跟我說，我會再找人，完全沒關係。",
        mid:"主旨："+app+"測試過一半了，請你再幫我看一件事"+NL+NL+"各位測試夥伴好："+NL+NL+"測試過一半了，謝謝你還在 🙏"+NL+NL+"這週我改了："+NL+"・【填上修好的問題，例：有人說按鈕太小，已經放大了】"+NL+NL+"第 10 天想請你："+T[2]+NL+NL+"直接回這封信告訴我就好。還有 7 天，請先不要退出測試。",
        done:"主旨："+app+"測滿 14 天了，謝謝你"+NL+NL+"各位測試夥伴好："+NL+NL+"14 天到了，我已經準備向 Google 申請上架，謝謝你們 🙏"+NL+NL+"最後想請你回我兩題，我會整理進申請資料："+NL+"1. 哪個地方最好用？"+NL+"2. 哪個地方最想改？"+NL+NL+"Google 審核通常 7 天內會有結果，有時更久。結果出來前，請先留在測試裡，因為 Google 有可能要求再測一段時間。"+NL+NL+"上架後我會在這個群組通知大家，說好的回饋也會一起寄。",
        launch:"主旨："+app+"正式上架了，謝謝你們 🎉"+NL+NL+"各位測試夥伴好："+NL+NL+app+"正式在 Google Play 上架了："+NL+u.play+NL+NL+"沒有你們陪我測滿 14 天，這個 App 不會上架，真的很謝謝。"+NL+NL+later(o)+"如果你的 App 還是測試版：打開上面的 Google Play 頁面，往下滑找到測試計畫，按「退出」，再更新一次就會換成正式版。"
      };
    }
    function errs(){
      var e=[];
      if(!clean(val("fName"),40))e.push(["fName","請填 App 名稱"]);
      if(!parsePkg(val("fPkg")))e.push(["fPkg","套件名稱要像 com.example.app，也可以貼上測試連結"]);
      if(!parseGroup(val("fGroup")))e.push(["fGroup","請貼群組網址或 xxx@googlegroups.com（公司網域的群組，外面的人通常加不進來）"]);
      return e;
    }
    function render(){
      if($("aptOut").hidden)return;
      if(errs().length)return;
      var t=L();$("inviteUrl").textContent=t.invite;$("inviteOpen").href=t.invite;
      $("letter").value=t[current];
    }
    function store(){
      var d={rw:read().rewards};each(IDS,function(i){d[i]=val(i)});save(KEY,d);
    }
    safe(function(){
      var d=load(KEY,null);if(!d)return;
      each(IDS,function(i){if(d[i]!=null)$(i).value=d[i]});
      if(Array.isArray(d.rw))each(form.querySelectorAll("[name=rw]"),function(x){x.checked=d.rw.indexOf(x.value)>-1});
    });
    function qty(){$("qtyBox").hidden=!form.querySelector("[name=rw][value=code]").checked}
    /* 選填欄位有內容就先打開，免得漏看 */
    function more(){$("more").open=["fTag","fWhy","fOs","fUntil","fT1","fT2","fT3"].some(function(i){return !!val(i)})}
    qty();more();
    $("fHave").addEventListener("input",function(){$("cNow").value=this.value;$("cNow").dispatchEvent(new Event("input"))});
    form.addEventListener("input",function(){firstTouch();qty();store();render()});
    form.addEventListener("submit",function(ev){
      ev.preventDefault();firstTouch();
      each(form.querySelectorAll("[aria-invalid]"),function(x){x.removeAttribute("aria-invalid")});
      var e=errs();
      if(e.length){$("aptErr").textContent=e.map(function(x){return x[1]}).join("；");each(e,function(x){$(x[0]).setAttribute("aria-invalid","true")});$(e[0][0]).focus();return}
      $("aptErr").textContent="";$("aptOut").hidden=false;render();
      $("aptOut").scrollIntoView({block:"start"});
      if(!resulted){resulted=true;track("tool_result",{option:"kit",item_count:read().rewards.length})}
    });
    each(document.querySelectorAll("[data-letter]"),function(b){b.addEventListener("click",function(){
      current=b.getAttribute("data-letter");
      each(document.querySelectorAll("[data-letter]"),function(x){x.setAttribute("aria-pressed",String(x===b))});
      $("letterTip").textContent=b.getAttribute("data-tip");render();
    })});
    $("copyInvite").addEventListener("click",function(){copyText($("inviteUrl").textContent,"已複製邀請頁網址");track("export",{method:"copy_text",option:"invite"})});
    $("copyLetter").addEventListener("click",function(){copyText($("letter").value);track("export",{method:"copy_text",option:current})});

    /* 公開名單：拿著管理連結的人才能改或下架。鑰匙放在 # 後面，不會送到網頁伺服器；後端只存轉換過的代號 */
    safe(function(){
      var PK="hy_app_testers_posts",posts=load(PK,[]),cur=null,pend=load("hy_app_testers_pend",{}),token="",tsId=null;if(!Array.isArray(posts))posts=[];
      var link=function(q){return BASE+"#m="+q.id+"."+q.key};
      function fill(a){
        var o=normalize(a);if(!o)return;
        var v={fName:o.name,fTag:o.tag,fCat:o.cat,fWhy:o.why,fPkg:o.pkg,fGroup:o.group,fT1:o.tasks[0],fT2:o.tasks[1],fT3:o.tasks[2],fQty:o.qty||20,fOs:o.os,fUntil:o.until,fHave:o.have==null?"":o.have};
        IDS.forEach(function(i){$(i).value=v[i]});more();if(o.have!=null){$("cNow").value=o.have;$("cNow").dispatchEvent(new Event("input"))}
        each(form.querySelectorAll("[name=rw]"),function(x){x.checked=o.rewards.indexOf(x.value)>-1});
        qty();store();$("aptOut").hidden=false;render();
      }
      /* 打開管理連結或按「修改」：讀回目前的內容 */
      function edit(id,key,el){
        var say=$("mngMsg");say.hidden=false;say.textContent="正在讀取你的刊登…";
        api("/mine",{id:id,key:key}).then(function(j){
          posts=posts.filter(function(q){return q.pkg!==j.app.pkg});posts.push({id:id,key:key,pkg:j.app.pkg,name:j.app.name,until:j.app.until});save(PK,posts);draw();
          if(j.expired)j.app.until="";
          fill(j.app);setCur({id:id,key:key,name:j.app.name});say.textContent=(j.hidden?"這則因為多人檢舉，目前暫時隱藏。":"")+(j.expired?"這則已經到期，更新後會重新出現在名單上。":"")+"已讀回「"+j.app.name+"」。在下面改好，再按「更新刊登內容」。";
          say.scrollIntoView({block:"start"});track("apt_manage",{result:"ok"});
        },function(e){say.textContent=why(e);if(el)el.scrollIntoView({block:"nearest"});track("apt_manage",{result:"error"})});
      }
      function draw(){
        $("myPosts").hidden=!posts.length;var ul=$("myPostList");ul.textContent="";
        posts.forEach(function(q){
          var li=mk("li"),w=mk("div");w.appendChild(mk("b","",q.name));w.appendChild(mk("small","","刊登到 "+q.until));
          li.appendChild(w);
          var ed=mk("button","ghost","修改");ed.type="button";ed.setAttribute("aria-label","修改 "+q.name);ed.addEventListener("click",function(){edit(q.id,q.key)});li.appendChild(ed);
          var c=mk("button","ghost","複製管理連結");c.type="button";c.addEventListener("click",function(){copyText(link(q),"已複製，只給自己留著")});li.appendChild(c);
          var ma=mk("a","btn ghost","寄給自己");ma.href="mailto:?subject="+encodeURIComponent("「"+q.name+"」的刊登管理連結")+"\x26body="+encodeURIComponent("修改或下架時打開這個連結。拿到的人都能改，請不要轉傳。"+NL+link(q));li.appendChild(ma);
          var x=mk("button","ghost","下架");x.type="button";x.setAttribute("aria-label","下架 "+q.name);
          x.addEventListener("click",function(){
            if(!confirm("把「"+q.name+"」從公開名單下架？已經加入的測試員不受影響。"))return;
            x.disabled=true;
            var gone=function(){posts=posts.filter(function(z){return z.id!==q.id});save(PK,posts);draw();toast("已下架")};
            api("/remove",{id:q.id,key:q.key}).then(function(){track("apt_unpost",{});gone()},function(e){if((e?e.code:"")==="not_found"){gone();return}x.disabled=false;toast(why(e))});
          });
          li.appendChild(x);ul.appendChild(li)});
      }
      /* 第一次刊登：拿確認碼 → 放進群組說明 → 真人驗證 → 刊登。修改：有鑰匙就直接更新，換群組才要再確認 */
      function setCur(c){
        cur=c;$("postBtn").textContent=c?"更新刊登內容":"下一步：確認群組是你的";$("curBox").hidden=!c;$("proof").hidden=true;$("postErr").textContent="";
        if(c)$("curName").textContent=c.name;
      }
      function check(){
        var er=$("postErr"),o=normalize(read());er.textContent="";$("proofErr").textContent="";
        if(!o){er.textContent=ERR.bad_input;return null}
        if(!$("agree").checked){er.textContent=ERR.need_agree;$("agree").focus();return null}
        return o;
      }
      function proof(o){
        var b={group:o.group};if(cur)b.key=cur.key;else if(pend.group===o.group)b.key=pend.key;
        return api("/start",b).then(function(j){
          pend={group:o.group,key:j.key};save("hy_app_testers_pend",pend);
          $("proofCode").textContent=j.code;$("proofLink").href="https://groups.google.com/g/"+encodeURIComponent(o.group)+"/settings";
          $("proof").hidden=false;$("proof").scrollIntoView({block:"nearest"});if(!cur)human();
        });
      }
      /* 真人驗證只在需要時才載入 */
      function human(){
        var go=function(){if(tsId!=null){window.turnstile.reset(tsId);return}tsId=window.turnstile.render("#human",{sitekey:TS_KEY,callback:function(t){token=t},"expired-callback":function(){token=""}})};
        if(window.turnstile){go();return}
        var c=document.createElement("script");c.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";c.async=true;c.onload=go;
        c.onerror=function(){$("proofErr").textContent="真人驗證載入失敗。請暫時關掉擋廣告工具，再重新整理"};document.head.appendChild(c);
      }
      function send(o,btn,el){
        var b={agree:TERMS,app:o,website:$("website").value};
        if(cur){b.id=cur.id;b.key=cur.key}else{b.key=pend.key;b.human=token}
        btn.disabled=true;el.textContent="";
        api("/post",b).then(function(j){
          btn.disabled=false;token="";pend={};save("hy_app_testers_pend",pend);
          posts=posts.filter(function(q){return q.id!==j.id});var me={id:j.id,key:j.key,pkg:o.pkg,name:o.name,until:j.until};posts.push(me);save(PK,posts);draw();setCur(me);
          $("postDone").hidden=false;$("postMsg").textContent=j.hidden?"內容已更新。這則因為多人檢舉，目前暫時隱藏。":(j.updated?"已更新，名單上馬上看得到。":"已刊登，名單上馬上看得到。群組說明裡的確認碼可以刪掉了。請到下面「我刊登的 App」把管理連結寄給自己，之後換手機也能回來修改。");
          $("postDone").scrollIntoView({block:"nearest"});track("apt_submit",{result:j.updated?"updated":"new"});
        },function(e){
          btn.disabled=false;token="";var c=e?e.code:"";
          if(cur){if(c==="group_code"){proof(o).then(function(){$("proofErr").textContent="你換了群組，請再確認一次新群組是你的"},function(x){el.textContent=why(x)});return}}
          else if(tsId!=null)window.turnstile.reset(tsId);
          el.textContent=why(e);
        });
      }
      $("postBtn").addEventListener("click",function(){
        var o=check(),btn=this;if(!o)return;
        if(!cur){var m=posts.filter(function(q){return q.pkg===o.pkg})[0];if(m)setCur(m)}
        if(cur){send(o,btn,$("postErr"));return}
        btn.disabled=true;proof(o).then(function(){btn.disabled=false},function(e){btn.disabled=false;$("postErr").textContent=why(e)});
      });
      $("proofCopy").addEventListener("click",function(){copyText($("proofCode").textContent,"已複製確認碼")});
      $("proofBtn").addEventListener("click",function(){
        var o=check();if(!o)return;
        if(pend.group!==o.group){proof(o).then(function(){$("proofErr").textContent="群組改過了，請貼上新的確認碼"},function(e){$("proofErr").textContent=why(e)});return}
        if(!cur){if(!token){$("proofErr").textContent=ERR.need_human;return}}
        send(o,this,$("proofErr"));
      });
      $("newPost").addEventListener("click",function(){
        setCur(null);IDS.forEach(function(i){$(i).value=i==="fCat"?"other":(i==="fQty"?"20":(i==="fHave"?"0":""))});$("cNow").value="0";$("cNow").dispatchEvent(new Event("input"));
        $("agree").checked=false;$("postDone").hidden=true;$("aptOut").hidden=true;store();form.scrollIntoView({block:"start"});$("fName").focus({preventScroll:true});
      });
      draw();
      function open(h){var m=/^([0-9a-f]{12})\.([0-9a-f]{24})$/.exec(h||"");if(m)edit(m[1],m[2]);else if(h){$("mngMsg").hidden=false;$("mngMsg").textContent=ERR.wrong_key}}
      open(window.hyManage);
      window.addEventListener("hashchange",function(){if(location.hash.indexOf("#m=")!==0)return;var h=location.hash.slice(3);history.replaceState(null,"",location.pathname+location.search);open(h)});
    });

    /* 日期 */
    safe(function(){
      var n=$("cNow"),s=$("cStart"),dk=load("hy_app_testers_dates",{});
      s.value=day(dk.s)?dk.s:"";n.value=$("fHave").value||"0";
      function draw(){
        var c=Math.min(99,Math.max(0,parseInt(n.value,10)||0)),d=day(s.value),box=$("seats");box.textContent="";
        for(var i=0;i<12;i++)box.appendChild(mk("i",i<c?"on":""));
        box.setAttribute("aria-label","12 個名額，已有 "+Math.min(12,c)+" 位");
        $("seatMsg").textContent=c<12?"還差 "+(12-c)+" 位。建議找到 15 到 20 位，有人退出也還夠。":(c<15?"滿 12 位了。再多找 "+(15-c)+" 位以上，比較不怕有人退出。":"人數夠了，接下來把大家留住 14 天。");
        var tb=$("dates");tb.textContent="";$("dateBox").hidden=!d;
        if(!d)return;
        [[0,"第 12 位加入（第 1 天）","寄歡迎信，說清楚 14 天內不要退出"],[2,"第 3 天","寄關心信，找出還沒打開的人，太安靜就先補人"],[7,"第 8 天","寄中途信，附上這週修好的東西"],[14,"最快可以申請正式版","先看 Play 管理中心的顯示，再整理測試回饋送出"],[21,"審核大約有結果","Google 說通常 7 天內，有時更久"]].forEach(function(r){
          var tr=mk("tr");tr.appendChild(mk("td","num",md(plus(d,r[0]))));var td=mk("td");td.appendChild(mk("b","",r[1]));td.appendChild(mk("small","",r[2]));tr.appendChild(td);tb.appendChild(tr)});
      }
      function ch(){firstTouch();render();save("hy_app_testers_dates",{s:s.value});draw()}
      n.addEventListener("input",function(){$("fHave").value=n.value;store();ch()});s.addEventListener("input",ch);draw();
    });
  }

  /* ================= 測試員頁 ================= */
  function joinPage(){
    var KEY="hy_app_testers_mine",mine=load(KEY,[]);
    if(!Array.isArray(mine))mine=[];
    mine=mine.filter(function(m){if(!m)return false;if(!day(m.d))return false;return !!normalize(m.o)});
    var today=function(){return plus(new Date(),0)};
    function ext(t,href,step,src){
      var a=mk("a","",t);a.href=href;a.target="_blank";a.rel="nofollow noopener ugc";a.setAttribute("data-google-vignette","false");
      a.addEventListener("click",function(){firstTouch();track("apt_join_step",{option:step,source:src})});return a;
    }
    function card(o,src){
      var u=links(o),c=mk("article","app"),end=day(o.until);
      c.appendChild(mk("h3","",o.name));
      var tg=mk("p","tags");tg.appendChild(mk("span","",CATS[o.cat]));
      if(o.have!=null)tg.appendChild(mk("span",o.have<12?"need":"",(o.have<12?"已有 "+o.have+" 位，還差 "+(12-o.have)+" 位":"已滿 12 位，還收候補")+(o.upd?"・"+md(day(o.upd)).split("（")[0]+" 更新":"")));
      c.appendChild(tg);if(o.tag)c.appendChild(mk("p","",o.tag));
      if(o.rewards.length){var g=mk("ul","gift");o.rewards.forEach(function(k){g.appendChild(mk("li","",rewardText(k,o)))});c.appendChild(g)}
      if(o.why)c.appendChild(mk("p","why","開發者說："+o.why));
      if(o.tasks.some(Boolean)){var dt=mk("details","mng"),tl=mk("ul");dt.appendChild(mk("summary","","想請你試的三件小事"));tasksOf(o).forEach(function(t,i){tl.appendChild(mk("li","","第 "+DAYS[i]+" 天："+t))});dt.appendChild(tl);c.appendChild(dt)}
      var meta=[];if(o.os)meta.push("Android "+o.os+" 以上");
      if(end)meta.push(diff(today(),end)<0?"招募日期已過，加入前先問開發者":"招募到 "+md(end));
      meta.push(o.pkg);c.appendChild(mk("p","meta",meta.join("・")));
      var s=mk("ol","join");
      [["加入 Google 群組",u.group,"group","用 Play 商店登入的那個帳號"],["成為測試人員",u.test,"test","一定要先做第 1 步，這頁才打得開"],["到 Google Play 下載",u.play,"play","找不到的話，過一陣子再試"]].forEach(function(x){
        var li=mk("li");li.appendChild(ext(x[0],x[1],x[2],src));li.appendChild(mk("small","",x[3]));s.appendChild(li)});
      c.appendChild(s);
      var has=mine.some(function(m){return m.o.pkg===o.pkg}),b=mk("button",has?"ghost":"primary",has?"已在我的測試裡":"我裝好了，開始算 14 天");
      b.type="button";b.disabled=has;
      b.addEventListener("click",function(){
        firstTouch();mine.push({o:o,d:iso(new Date())});save(KEY,mine);b.disabled=true;b.className="ghost";b.textContent="已在我的測試裡";drawMine();
        $("mine").scrollIntoView({block:"start"});if(!resulted){resulted=true;track("tool_result",{option:"joined",source:src})}});
      c.appendChild(b);if(src==="board")c.appendChild(manage(o));return c;
    }
    /* 檢舉或刪除：刊登的人貼自己的管理連結，站方用自己電腦上的 admin.mjs，不走網頁 */
    function manage(o){
      var d=mk("details","mng"),id="m"+o.id;d.appendChild(mk("summary","","檢舉或刪除"));
      var l=mk("label","","這個 App 有什麼問題？"),s=mk("select");l.htmlFor=id;s.id=id;
      [["illegal","違法或危險"],["adult","色情或賭博"],["scam","詐騙、要錢或要密碼"],["fake","冒用別人的 App"],["reward","用回饋換好評"],["other","其他違反約定"]].forEach(function(x){var p=mk("option","",x[1]);p.value=x[0];s.appendChild(p)});
      var msg=mk("p","err"),rb=mk("button","ghost","送出檢舉");rb.type="button";msg.setAttribute("role","status");
      rb.addEventListener("click",function(){rb.disabled=true;api("/report",{id:o.id,reason:s.value}).then(function(){msg.textContent="收到了，謝謝你。";track("apt_report",{option:s.value})},function(e){rb.disabled=false;msg.textContent=why(e)})});
      var l2=mk("label","","這是我刊登的，貼上管理連結"),i=mk("input");l2.htmlFor=id+"k";i.id=id+"k";i.autocomplete="off";i.spellcheck=false;
      var x=mk("button","ghost","刪除這一則");x.type="button";
      x.addEventListener("click",function(){
        var k=i.value.trim(),mm=/#m=[0-9a-f]+\.([0-9a-f]+)$/.exec(k);if(mm)k=mm[1];if(!k){msg.textContent="請先貼上管理連結";return}
        if(!confirm("確定刪除「"+o.name+"」？刪除後無法復原。"))return;
        x.disabled=true;api("/remove",{id:o.id,key:k}).then(function(){apps=apps.filter(function(a){return a.id!==o.id});drawBoard();toast("已刪除")},function(e){x.disabled=false;msg.textContent=why(e)});
      });
      [l,s,rb,l2,i,x,msg].forEach(function(e){d.appendChild(e)});return d;
    }
    /* 一則重複活動：第 5、10、15 天。只用 Google 日曆公開的新增網址，不需要授權 */
    function calendar(o,st){
      var f=function(d){return iso(d).replace(/-/g,"")},a=plus(st,4),q=tasksOf(o),E=encodeURIComponent,A="\x26";
      return "https://calendar.google.com/calendar/render?action=TEMPLATE"+A+"text="+E("打開「"+o.name+"」測試一下")+A+"dates="+f(a)+"T200000/"+f(a)+"T201000"+A+"recur="+E("RRULE:FREQ=DAILY;INTERVAL=5;COUNT=3")+
        A+"details="+E("第 5 天："+q[1]+NL+"第 10 天："+q[2]+NL+"第 15 天：測滿 14 天了，先留著等上架通知"+NL+NL+"我的測試進度："+JOIN);
    }
    function drawMine(){
      var box=$("mineList");box.textContent="";$("mine").hidden=!mine.length;
      var sel=$("rApp"),old=sel.value;while(sel.options.length>1)sel.remove(1);
      mine.forEach(function(m,ix){
        var o=normalize(m.o),n=Math.max(0,diff(day(m.d),today())),li=mk("li"),w=mk("div");
        w.appendChild(mk("b","",o.name));
        w.appendChild(mk("small","",n>=14?"測滿 14 天了。先留著，等開發者通知上架再退出":"第 "+(n+1)+" 天，留到 "+md(plus(day(m.d),14))));
        var bar=mk("span","bar"),i=mk("i");i.style.transform="scaleX("+Math.min(1,n/14)+")";bar.appendChild(i);w.appendChild(bar);
        var T=tasksOf(o),st=day(m.d);if(!Array.isArray(m.t))m.t=[];
        T.forEach(function(t,k){
          var l=mk("label","ck task"),c=mk("input"),s=mk("span");c.type="checkbox";c.checked=!!m.t[k];
          s.appendChild(mk("b","",n+1>=DAYS[k]?(c.checked?"完成":"可以做了"):"第 "+DAYS[k]+" 天，"+md(plus(st,DAYS[k]-1))));s.appendChild(document.createTextNode(" "+t));
          c.addEventListener("change",function(){firstTouch();m.t[k]=c.checked;save(KEY,mine);if(n+1>=DAYS[k])s.firstChild.textContent=c.checked?"完成":"可以做了";if(c.checked){toast("謝謝你，完成一件");track("apt_task",{option:"day"+DAYS[k]})}});
          l.appendChild(c);l.appendChild(s);w.appendChild(l)});
        var bt=mk("div","btns");
        if(n<10){var g=mk("a","btn ghost","提醒加進 Google 日曆");g.href=calendar(o,st);g.target="_blank";g.rel="noopener";g.setAttribute("data-google-vignette","false");g.addEventListener("click",function(){track("apt_calendar",{option:"google"})});bt.appendChild(g)}
        var rp=mk("button","ghost","寫回報");rp.type="button";rp.setAttribute("aria-label","寫 "+o.name+" 的回報");rp.addEventListener("click",function(){$("rApp").value=o.name;$("report").scrollIntoView({block:"start"});$("rDid").focus({preventScroll:true})});bt.appendChild(rp);
        w.appendChild(bt);li.appendChild(w);
        var x=mk("button","ghost","移除");x.type="button";x.setAttribute("aria-label","從清單移除 "+o.name);
        x.addEventListener("click",function(){if(!confirm("從這份清單移除「"+o.name+"」？這不會退出 Google Play 的測試。"))return;mine.splice(ix,1);save(KEY,mine);drawMine();drawBoard();drawInvite()});
        li.appendChild(x);box.appendChild(li);
        var op=mk("option","",o.name);op.value=o.name;sel.appendChild(op);
      });
      sel.value=old;if(sel.selectedIndex<0)sel.selectedIndex=0;
    }
    var invited=false;
    function drawInvite(){
      var box=$("invite");
      if(location.hash.indexOf("#i=")!==0){box.hidden=true;return}
      var o=decode(location.hash.slice(3)),b=$("inviteBody");b.textContent="";box.hidden=false;
      if(!o){b.appendChild(mk("p","verdict bad","這個邀請連結不完整，可能複製時少了一段。請跟開發者再要一次。"));return}
      b.appendChild(card(o,"invite"));
      if(!invited){invited=true;track("open_shared",{option:"invite"})}
    }
    var apps=[],flt="all",cat="all";
    function drawBoard(){
      var box=$("board");box.textContent="";
      var open=apps.filter(function(o){var e=day(o.until);return e?diff(today(),e)>=0:true});
      var list=open.filter(function(o){return cat==="all"?true:o.cat===cat}).filter(function(o){return flt==="all"?true:o.rewards.indexOf(flt)>-1});
      $("boardEmpty").hidden=open.length>0;$("filters").hidden=open.length<4;$("boardNone").hidden=!(open.length>0?list.length===0:false);
      list.forEach(function(o){box.appendChild(card(o,"board"))});
    }
    each(document.querySelectorAll("[data-f]"),function(b){b.addEventListener("click",function(){
      firstTouch();flt=b.getAttribute("data-f");each(document.querySelectorAll("[data-f]"),function(x){x.setAttribute("aria-pressed",String(x===b))});drawBoard();track("apt_filter",{option:flt})})});
    $("fltCat").addEventListener("change",function(){firstTouch();cat=this.value;drawBoard();track("apt_filter",{option:"cat_"+cat})});
    /* iPhone 不能參加；LINE、Facebook 這類內建瀏覽器常常不能登入 Google，也會丟掉進度 */
    safe(function(){
      var ua=navigator.userAgent,box=$("envWarn"),ios=/iPhone|iPad|iPod/.test(ua),line=/ Line\//.test(ua),inapp=line||/FBAN|FBAV|Instagram|Barcelona|Threads|MicroMessenger|; wv\)/.test(ua);
      if(!(ios||inapp))return;
      box.hidden=false;track("apt_env",{option:ios?"ios":"inapp"});
      if(ios){box.appendChild(mk("p","","你現在用的是 iPhone 或 iPad，這裡的 App 要用 Android 手機或平板才能測試。可以先把網址存下來，改用 Android 打開。"))}
      else box.appendChild(mk("p","","你現在是在別的 App 裡打開這頁，可能登不進 Google，14 天進度也可能不見。請改用 Chrome 打開。"));
      var r=mk("div","btns");
      if(line){if(!ios){var a=mk("a","btn go","用瀏覽器打開");a.href=location.pathname+"?openExternalBrowser=1"+location.hash;a.setAttribute("data-google-vignette","false");r.appendChild(a)}}
      var c=mk("button","","複製這頁網址");c.type="button";c.addEventListener("click",function(){copyText(location.href,"已複製，到 Chrome 貼上")});r.appendChild(c);box.appendChild(r);
    });
    drawMine();drawInvite();drawBoard();
    window.addEventListener("hashchange",drawInvite);
    $("boardEmpty").hidden=true;$("boardLoad").hidden=false;
    api("/list").then(function(j){
      apps=(j.open||[]).map(function(x){var o=normalize(x);if(o)o.id=String(x.id);return o}).filter(Boolean);$("boardLoad").hidden=true;drawBoard();
    }).catch(function(){$("boardLoad").hidden=true;$("boardEmpty").hidden=true;$("boardFail").hidden=false});

    /* 回報小幫手 */
    safe(function(){
      var f=$("report");
      function text(){
        var v=function(i){return $(i).value.trim()},o=[];
        o.push("【"+$("rType").value+"】"+($("rApp").value||"（App 名稱）"));
        o.push("我做了什麼："+(v("rDid")||"（沒填）"));o.push("結果："+(v("rGot")||"（沒填）"));
        if(v("rWant"))o.push("我原本以為："+v("rWant"));
        if(v("rDev"))o.push("手機："+v("rDev"));
        o.push("");o.push("用測試回報小幫手整理："+JOIN);
        return o.join(NL);
      }
      f.addEventListener("input",function(){firstTouch();save("hy_app_testers_dev_model",$("rDev").value)});
      $("rDev").value=load("hy_app_testers_dev_model","")||"";
      f.addEventListener("submit",function(e){e.preventDefault();
        if(!$("rGot").value.trim()){$("rErr").textContent="至少寫一句發生了什麼";$("rGot").focus();return}
        $("rErr").textContent="";copyText(text(),"已複製，貼到群組或寄給開發者");track("export",{method:"copy_text",option:"report"})});
    });
  }

  safe(function(){if($("aptForm"))devPage()});
  safe(function(){if($("invite"))joinPage()});

  /* 共用：CTA、FAQ、分享 */
  document.addEventListener("click",function(e){
    var a=e.target.closest?e.target.closest("[data-cta]"):null;if(!a)return;
    track("cta_click",{cta_id:a.getAttribute("data-cta"),cta_type:a.getAttribute("data-cta-type"),link_url:a.href.split("#")[0]});
  });
  each(document.querySelectorAll("details[data-faq]"),function(d){d.addEventListener("toggle",function(){if(d.open)track("faq_open",{option:d.getAttribute("data-faq")})})});
  safe(function(){
    var page=$("invite")?JOIN:BASE,h=document.querySelector("h1").textContent;
    $("btnShareLine").addEventListener("click",function(){track("share",{method:"line",content_type:"tool"});window.open("https://line.me/R/msg/text/?"+encodeURIComponent(h+" "+page),"_blank","noopener")});
    $("btnCopyUrl").addEventListener("click",function(){track("share",{method:"copy_link",content_type:"tool"});copyText(page,"已複製網址")});
    var n=$("btnShareNative");if(!navigator.share){n.hidden=true;return}
    n.addEventListener("click",function(){navigator.share({title:h,url:page}).then(function(){track("share",{method:"native",content_type:"tool"})},function(){track("share_cancel",{method:"native",content_type:"tool"})})});
  });
})();
