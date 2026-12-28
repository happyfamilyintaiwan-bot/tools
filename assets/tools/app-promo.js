/* App 宣傳網站篩選 hyTool ・ tool_id: app_promo ・ 只用共用事件
   名單本身是靜態 HTML（_src/app-promo/sites.py），這裡只負責篩選、算日期、複製。本檔不含和號字元。App 名稱、上架日不送 GA4
   每款 App 的條件與送出紀錄存在 localStorage：hy_app_promo_v1 */
(function(){
  "use strict";
  var TOOL="app_promo",URL0="https://tools.knittinghiyori.com/app-promotion-sites/";
  var DEBUG=location.search.indexOf("hy_debug=1")>-1,NL="\n",DAY=864e5;
  var started=false,resulted=false,open=false,toastT=null;
  var $=function(id){return document.getElementById(id)};
  var all=function(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))};
  var safe=function(f){try{f()}catch(e){if(DEBUG)console.error(e)}};
  function track(name,p){
    try{
      p=p||{};p.tool_id=TOOL;
      if(DEBUG){p.debug_mode=true;console.log("[hy-tool]",name,JSON.stringify(p))}
      if(typeof window.gtag==="function")window.gtag("event",name,p);
    }catch(e){}
  }
  function toast(t){
    var el=document.querySelector(".toast");
    if(!el){el=document.createElement("div");el.className="toast";el.setAttribute("role","status");document.body.appendChild(el)}
    el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){el.hidden=true},2000);
  }
  function copyText(t,msg){
    var no=function(){prompt("複製這段文字",t)};
    try{navigator.clipboard.writeText(t).then(function(){toast(msg)},no)}catch(e){no()}
  }
  function vals(n){return all("input[name="+n+"]:checked").map(function(i){return i.value})}
  function has(list,v){return list.indexOf(v)>-1}
  function fits(li,s){
    var d=li.dataset;
    if(!d.os.split(" ").some(function(o){return has(s.os,o)}))return false;
    if(d.lang!=="any"){if(!has(s.lang,d.lang))return false}
    if(d.only){if(!has(s.only,d.only))return false}
    return s.cost==="any"?true:!has(["paid","ask"],d.cost);
  }
  /* 日期只看年月日，用 UTC 算，避免時區差一天 */
  function parse(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?Date.UTC(+m[1],m[2]-1,+m[3]):null}
  function today(){var n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())}
  function fmt(t){var d=new Date(t);return d.getUTCFullYear()+"/"+(d.getUTCMonth()+1)+"/"+d.getUTCDate()}
  function when(li,day){
    var el=li.querySelector(".when"),lead=li.dataset.lead,txt=el.dataset.default,late=false;
    if(li.dataset.fixed)day=null;
    if(day!==null){
      if(lead==="")txt=day>today()?fmt(day)+" 上架後再送":"上架後就能送";
      else if(+lead===0)txt=day>=today()?fmt(day)+" 上架當週送":"已經上架也可以送";
      else{
        var last=day-(+lead)*DAY;
        if(last>=today())txt="最晚 "+fmt(last)+(li.dataset.id==="ph"?" 註冊帳號":li.dataset.id==="uneed"?" 開始排隊":" 送");
        else{late=true;txt=li.dataset.id==="ph"?"新帳號來不及，已有帳號可以送":li.dataset.id==="uneed"?"免費排隊會晚於上架日":li.dataset.id==="google"?"已過 8 週的建議時間":"趕不上這次，留給下次大更新"}
      }
    }
    el.textContent=txt;el.classList.toggle("late",late);li.dataset.late=late?"1":"";
  }
  /* ---- 多款 App 的紀錄 ---- */
  var KEY="hy_app_promo_v1",MAX=30,warned=false,DEF={os:["ios"],lang:["zh","en"],only:[],cost:"free"};
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  function pick(list,ok,d){return Array.isArray(list)?list.filter(function(v){return has(ok,v)}):d.slice()}
  /* 讀進來的資料一律檢查過才用，備份檔可能被改過 */
  function clean(a){
    if(!a||typeof a!=="object")return null;
    var d={},src=a.done;
    if(src){if(typeof src==="object")all(".site").forEach(function(li){var v=src[li.dataset.id];if(typeof v==="string"){if(parse(v)!==null)d[li.dataset.id]=v}})}
    return {id:typeof a.id==="string"?(/^[a-z0-9]{1,20}$/.test(a.id)?a.id:uid()):uid(),name:typeof a.name==="string"?a.name.slice(0,30):"",
      os:pick(a.os,["ios","android","web","mac"],DEF.os),lang:pick(a.lang,["zh","en","ja"],DEF.lang),only:pick(a.only,["game","dev","oss"],[]),
      cost:a.cost==="any"?"any":"free",day:parse(a.day)===null?"":a.day,done:d};
  }
  function cleanAll(o){
    if(!o||!Array.isArray(o.apps))return null;
    var l=o.apps.slice(0,MAX).map(clean).filter(Boolean),seen=[];
    l.forEach(function(a){if(has(seen,a.id))a.id=uid();seen.push(a.id)});
    return l.length?{cur:l.some(function(a){return a.id===o.cur})?o.cur:l[0].id,apps:l}:null;
  }
  function read(){try{return cleanAll(JSON.parse(localStorage.getItem(KEY)))}catch(e){return null}}
  function fresh(){var a=clean({});return {cur:a.id,apps:[a]}}
  var db=read()||fresh();
  function store(){
    try{localStorage.setItem(KEY,JSON.stringify(db))}
    catch(e){if(!warned){warned=true;toast("這個瀏覽器不能儲存，關掉頁面紀錄會消失")}}
  }
  function cur(){return db.apps.filter(function(a){return a.id===db.cur})[0]}
  function label(a){return a.name.trim()||"第 "+(db.apps.indexOf(a)+1)+" 款 App"}
  function count(a){return Object.keys(a.done).length}
  function ymd(){var n=new Date(today());return n.toISOString().slice(0,10)}
  function tabs(){
    var box=$("apps");box.textContent="";
    db.apps.forEach(function(a){
      var b=document.createElement("button"),n=count(a);
      b.type="button";b.className="app";b.dataset.app=a.id;b.setAttribute("aria-pressed",String(a.id===db.cur));
      b.textContent=label(a)+(n?"・已送 "+n:"");
      b.addEventListener("click",function(){db.cur=a.id;store();show();all(".app").forEach(function(x){if(x.dataset.app===a.id)x.focus()})});
      box.appendChild(b);
    });
    var p=document.createElement("button");p.type="button";p.className="app add";p.textContent="＋ 新增一款";p.disabled=db.apps.length>=MAX;
    p.addEventListener("click",function(){
      var c=cur(),a=clean({os:c.os,lang:c.lang,cost:c.cost});
      db.apps.push(a);db.cur=a.id;store();show();$("name").focus();
    });
    box.appendChild(p);$("del").hidden=db.apps.length<2;
  }
  function show(){
    var a=cur();
    ["os","lang","only"].forEach(function(n){all("input[name="+n+"]").forEach(function(i){i.checked=has(a[n],i.value)})});
    all("input[name=cost]").forEach(function(i){i.checked=i.value===a.cost});
    $("day").value=a.day;$("name").value=a.name;tabs();apply();
  }
  function keep(){
    var a=cur();a.os=vals("os");a.lang=vals("lang");a.only=vals("only");a.cost=vals("cost")[0];a.day=parse($("day").value)===null?"":$("day").value;store();
  }
  function marks(){
    var d=cur().done;
    all("[data-done]").forEach(function(i){
      var v=d[i.dataset.done],li=i.closest(".site");
      i.checked=!!v;li.classList.toggle("sent",!!v);i.parentNode.querySelector("small").textContent=v?fmt(parse(v))+" 送出":"";
    });
  }
  function nameOf(li){return li.querySelector("h3").firstChild.textContent}
  /* 先做這 3 個：好上手的優先，時間來不及的跳過 */
  function picks(){
    var l=all(".site").filter(function(li){return li.hidden||li.dataset.late||cur().done[li.dataset.id]||li.dataset.group==="small"?false:true})
      .sort(function(a,b){return a.dataset.pri-b.dataset.pri}).slice(0,3),o=$("firstList");
    o.textContent="";
    l.forEach(function(li){
      var x=document.createElement("li"),a=document.createElement("a"),t=document.createElement("span");
      a.href="#"+li.id;a.textContent=nameOf(li);a.addEventListener("click",function(){track("cta_click",{cta_id:"first_pick",cta_type:"tool",option:li.dataset.id})});
      t.textContent=li.dataset.effort+"，"+li.querySelector(".when").textContent;
      x.appendChild(a);x.appendChild(t);o.appendChild(x);
    });
    $("firstT").textContent=(count(cur())?"接下來送這 ":"先做這 ")+l.length+" 個";$("first").hidden=!l.length;
  }
  function chosen(){return all(".site").filter(function(li){return li.hidden?false:li.dataset.group!=="small"||open})}
  function apply(){
    var s={os:vals("os"),lang:vals("lang"),only:vals("only"),cost:vals("cost")[0]},day=parse($("day").value),n={official:0,tw:0,big:0,small:0};
    all(".site").forEach(function(li){var ok=fits(li,s);li.hidden=!ok;if(ok)n[li.dataset.group]++;when(li,day)});
    all(".grp").forEach(function(g){g.hidden=!n[g.dataset.g]});
    $("sum").textContent=s.os.length?"適合你的：商店官方 "+n.official+" 個、台灣 "+n.tw+" 個、國外人氣網站 "+n.big+" 個":"先選 App 在哪裡用";
    marks();var sent=count(cur());if(sent)$("sum").textContent+="。這款已經送出 "+sent+" 個";
    n.all=n.official+n.tw+n.big;$("none").hidden=n.all+n.small>0;picks();
    var m=$("more");m.hidden=!n.small;m.textContent=open?"收起國外小網站":"再看 "+n.small+" 個國外小網站";m.setAttribute("aria-expanded",String(open));
    $("small").hidden=!open;
    $("copy").disabled=$("prompt").disabled=!n.all;
    return n;
  }
  safe(function(){
    show();
    $("name").addEventListener("input",function(){cur().name=$("name").value;store();tabs()});
    $("del").addEventListener("click",function(){
      var a=cur();
      if(!confirm("要刪除「"+label(a)+"」嗎？條件和 "+count(a)+" 筆送出紀錄都會消失，不能復原。"))return;
      db.apps=db.apps.filter(function(x){return x!==a});db.cur=db.apps[0].id;store();show();track("tool_reset",{option:"app"});
    });
    all("[data-done]").forEach(function(i){i.addEventListener("change",function(){
      var d=cur().done,id=i.dataset.done;
      if(i.checked){d[id]=ymd();track("cta_click",{cta_id:"mark_sent",cta_type:"tool",option:id})}else delete d[id];
      store();tabs();apply();
    })});
    /* 另一個分頁改了紀錄，這頁跟著更新，避免互相蓋掉 */
    window.addEventListener("storage",function(e){if(e.key===KEY){var o=read();if(o){db=o;show()}}});
    $("f").addEventListener("submit",function(e){e.preventDefault()});
    $("f").addEventListener("change",function(e){
      if(e.target.id==="name")return;
      keep();
      if(!started){started=true;track("tool_start",{entry_point:"direct"})}
      var n=apply();
      if(!resulted){resulted=true;track("tool_result",{item_count:n.all})}
    });
    $("more").addEventListener("click",function(){open=!open;apply()});
  });
  safe(function(){
    $("copy").addEventListener("click",function(){
      var d=cur().done,out=[label(cur())+" 宣傳清單",""];
      all(".grp").forEach(function(g){
        if(g.hidden)return;
        if(g.dataset.g==="small"){if(!open)return}
        out.push("【"+g.querySelector("h2").textContent+"】");
        all(".site",g).forEach(function(li){
          if(li.hidden)return;
          var v=d[li.dataset.id];out.push((v?"☑ ":"□ ")+nameOf(li)+"｜"+(v?fmt(parse(v))+" 已送出":li.querySelector(".when").textContent),"   "+li.querySelector(".go").href);
        });
        out.push("");
      });
      out.push("用這個工具挑的："+URL0);
      track("export",{method:"copy_text",option:"list"});copyText(out.join(NL),"已複製清單");
    });
  });
  safe(function(){
    $("save").addEventListener("click",function(){
      var a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify({tool:TOOL,url:URL0,cur:db.cur,apps:db.apps},null,2)],{type:"application/json"}));
      a.href=u;a.download="app-promo-backup-"+ymd()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000);
      track("export",{method:"file",option:"backup"});toast("已下載備份");
    });
    $("load").addEventListener("click",function(){$("file").click()});
    $("file").addEventListener("change",function(){
      var f=$("file").files[0];if(!f)return;
      var r=new FileReader();
      r.onload=function(){
        var o=null;try{o=JSON.parse(r.result);o=o.tool===TOOL?cleanAll(o):null}catch(e){o=null}
        $("file").value="";
        if(!o){toast("這不是這個工具的備份檔");return}
        if(!confirm("備份裡有 "+o.apps.length+" 款 App。還原後，同一款會換成備份的內容，其他的會保留。要還原嗎？"))return;
        var ids=o.apps.map(function(a){return a.id}),mine=db.apps.filter(function(a){return !has(ids,a.id)?(a.name||a.day||count(a)):false});
        if(mine.length+o.apps.length>MAX){toast("加起來超過 "+MAX+" 款，請先刪掉不用的");return}
        db={cur:o.cur,apps:o.apps.concat(mine)};store();show();track("tool_restore",{option:"backup"});toast("已還原 "+o.apps.length+" 款 App");
      };
      r.readAsText(f);
    });
  });
  safe(function(){
    $("prompt").addEventListener("click",function(){
      var out=["你是熟悉台灣網路社群的行銷夥伴。請幫我寫 App 的宣傳文字。","",
        "【先問我這些，一次問完，等我回答再寫】",
        (cur().name.trim()?"1. 「"+cur().name.trim()+"」的連結、平台、價格":"1. App 名稱、連結、平台、價格"),"2. 給誰用、解決什麼麻煩","3. 和現有的 App 差在哪裡","4. 我為什麼做它、開發時最難的地方","5. 目前有什麼真實的使用者回饋或數字（沒有就說沒有）","",
        "【然後寫出】",
        "A. 一句話介紹：繁體中文 25 字內","B. 完整介紹：繁體中文 200 字內","C. 下面每個地方各一版標題和開頭，照那裡的讀者和規則寫。國外網站直接用當地人的說法寫，不要從中文逐句翻譯","",
        "【要遵守】",
        "- 用台灣人平常說話的方式，不要廣告腔","- 不能編造數字、評價或功能，缺資料就問我","- 不能請人按讚或投票","- 寫完列出需要我自己確認的地方，由我親手送出","","【我要投稿的地方和規則】"];
      chosen().forEach(function(li){
        if(cur().done[li.dataset.id])return;
        out.push("■ "+nameOf(li));
        all(".must,.watch li",li).forEach(function(w){out.push("  - "+w.textContent.replace("先注意：",""))});
      });
      track("export",{method:"copy_text",option:"ai_prompt"});copyText(out.join(NL),"已複製，貼給 AI 就能用");
    });
  });
  safe(function(){
    all("a[data-cta]").forEach(function(a){a.addEventListener("click",function(){
      track("cta_click",{cta_id:a.getAttribute("data-cta"),cta_type:a.getAttribute("data-cta-type"),link_url:a.href.split("#")[0]});
    })});
    all("details[data-faq]").forEach(function(d){d.addEventListener("toggle",function(){if(d.open)track("faq_open",{option:d.getAttribute("data-faq")})})});
  });
  safe(function(){
    var h=document.querySelector("h1").textContent,n=$("btnShareNative");
    $("btnShareLine").addEventListener("click",function(){track("share",{method:"line",content_type:"tool"});window.open("https://line.me/R/msg/text/?"+encodeURIComponent(h+" "+URL0),"_blank","noopener")});
    $("btnCopyUrl").addEventListener("click",function(){track("share",{method:"copy_link",content_type:"tool"});copyText(URL0,"已複製網址")});
    if(!navigator.share){n.hidden=true;return}
    n.addEventListener("click",function(){navigator.share({title:h,url:URL0}).then(function(){track("share",{method:"native",content_type:"tool"})},function(){track("share_cancel",{method:"native",content_type:"tool"})})});
  });
})();
