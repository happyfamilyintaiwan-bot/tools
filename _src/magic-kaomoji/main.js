/* ===== GA4 統一追蹤（與其他工具共用同一段） ===== */
var HY_TOOL_ID = 'magic_kaomoji';
var HY_TOOL_ROOT = '#mk-app';
var HY_TOOL_LANG = function(){ return window.TS_PAGE_LANG || 'zh'; };

(function(){
  var LANG_MAP = { zh:'zh-Hant', 'zh-Hant':'zh-Hant', en:'en', ja:'ja', es:'es', th:'th', id:'id' };
  var DEBUG = /[?\x26]hy_debug=1/.test(location.search);
  var sent = {}, startAt = 0;
  function lang(){ try { return LANG_MAP[HY_TOOL_LANG()] || 'zh-Hant'; } catch(e){ return 'zh-Hant'; } }
  function send(name, params){
    try {
      var p = {}, k, v;
      params = params || {};
      for (k in params) {
        v = params[k];
        if (v === undefined || v === null || v === '') continue;
        if (typeof v === 'boolean') v = v ? 'yes' : 'no';
        if (typeof v === 'string') v = v.slice(0, 100);
        p[k] = v;
      }
      p.tool_id = HY_TOOL_ID;
      p.page_lang = lang();
      p.content_group = 'tool';
      if (DEBUG) { p.debug_mode = true; if (window.console) console.log('[hy-tool]', name, p); }
      if (typeof window.gtag === 'function') { window.gtag('event', name, p); return; }
      window.dataLayer = window.dataLayer || [];
      (function(){ window.dataLayer.push(arguments); })('event', name, p);
    } catch(e) {}
  }
  var api = window.hyTool = {
    event: send,
    once: function(name, params){ if (sent[name]) return; sent[name] = 1; send(name, params); },
    start: function(entry){
      if (sent.tool_start) return;
      startAt = Date.now();
      api.once('tool_start', { entry_point: entry || 'direct' });
    },
    result: function(params){
      if (!sent.tool_start || sent.tool_result) return;
      params = params || {};
      params.duration_sec = Math.round((Date.now() - startAt) / 1000);
      api.once('tool_result', params);
    },
    share: function(method, type, extra){
      var p = {}, k; extra = extra || {};
      for (k in extra) p[k] = extra[k];
      p.method = method; p.content_type = type;
      send('share', p);
    },
    ctaExtra: null
  };
  function inRoot(t){ if (!t || !t.closest) return null; return t.closest(HY_TOOL_ROOT); }
  function autoStart(e){
    if (sent.tool_start) return;
    var t = e.target;
    if (!inRoot(t)) return;
    if (t.closest('[data-cta]')) return;
    api.start('direct');
  }
  document.addEventListener('click', autoStart, true);
  document.addEventListener('input', autoStart, true);
  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('[data-cta]');
    if (!a) return;
    var p = {}, ex = {}, k;
    try { if (typeof api.ctaExtra === 'function') ex = api.ctaExtra(a) || {}; } catch(err) {}
    for (k in ex) p[k] = ex[k];
    p.cta_id = a.getAttribute('data-cta');
    p.cta_type = a.getAttribute('data-cta-type') || 'other';
    p.link_url = a.href || '';
    send('cta_click', p);
  }, true);
})();
/* ===== /GA4 統一追蹤 ===== */

/* 魔法顏文字：清單在 HTML（make_top.py 產生），這裡只負責小動物組合與複製。 */
(function(){
  var root=document.getElementById('mk-app'); if(!root) return;
  var $=function(s){return root.querySelector(s)}, $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s))};
  var out=$('#mk-out'), toastEl=$('#mk-toast'), txt=$('.mk-mix').dataset, tid;
  var st={n:'bunny',f:'o-o',i:'🪄',m:'ϟ'};
  /* 第一行開頭不放空白：有些 App 會把開頭的空白吃掉，整隻就歪了 */
  function compose(){
    var m=st.m?' '+st.m:'';
    if(st.n==='cat') return '/\\_/\\\n( '+st.f+' )'+m+'\n/>'+st.i+' <\\';
    if(st.n==='bear') return 'ʕ '+st.f+' ʔ'+m+'\n/>'+st.i+' <\\';
    if(st.n==='owl') return ',___,\n('+st.f+')'+m+'\n/)'+st.i+'(\\\n-"-"-';
    return '(\\_/)\n( '+st.f+' )'+m+'\n/>'+st.i+' <\\';
  }
  function draw(){
    out.textContent=compose();
    ['n','f','i','m'].forEach(function(k){$$('.mk-o [data-'+k+']').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset[k]===st[k]))})});
  }
  function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tid);tid=setTimeout(function(){toastEl.classList.remove('on')},1600)}
  function copy(t,section){
    function ok(){
      toast(txt.copied+(t.indexOf('\n')<0?'　'+t:''));
      hyTool.event('copy_symbol',{symbol_item:t,symbol_section:'MAG-'+section});
      hyTool.result({option:section});
    }
    function fb(){
      var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;opacity:0';
      document.body.appendChild(a);a.select();var y=false;try{y=document.execCommand('copy')}catch(e){}
      a.remove(); y?ok():toast(txt.fail);
    }
    if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok,fb); else fb();
  }
  /* 魔法字體：把英文字母換成 Unicode 的數學字母，貼到哪裡都還是文字 */
  var FONT={script:0x1D4D0,fraktur:0x1D56C,serif:0x1D468}, font='script', star=false;
  function styled(t){
    var b=FONT[font]; if(!b) return t;
    return t.replace(/[A-Za-z]/g,function(c){var n=c.charCodeAt(0);return String.fromCodePoint(b+(n>96?n-71:n-65))});
  }
  function glow(t){return star?'✧･ﾟ'+t+'･ﾟ✧':t}
  function drawWords(){
    $$('[data-en]').forEach(function(b){b.textContent=glow(styled(b.dataset.en));b.setAttribute('aria-label','複製 '+b.dataset.en)});
    $$('[data-zh]').forEach(function(b){b.textContent=glow(b.dataset.zh)});
    $$('[data-font]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.font===font))});
    $('[data-star]').setAttribute('aria-pressed',String(star));
  }
  /* 把按鈕上的向量圖轉成透明 PNG：手機開分享選單（可存到照片），電腦直接下載 */
  var ink='#111111';
  function saveImage(b){
    var node=b.parentNode.querySelector('svg').cloneNode(true), v=b.parentNode.querySelector('svg').viewBox.baseVal, k=Math.min(8,1600/v.width);
    node.setAttribute('width',v.width*k); node.setAttribute('height',v.height*k);
    var src=new XMLSerializer().serializeToString(node).split('currentColor').join(ink), im=new Image();
    function fail(){toast('圖片做不出來，請用截圖')}
    function done(m){hyTool.event('export',{method:m,option:'stacked'});hyTool.result({option:'stacked'})}
    im.onerror=fail;
    im.onload=function(){
      var c=document.createElement('canvas'); c.width=Math.round(v.width*k); c.height=Math.round(v.height*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      c.toBlob(function(bl){
        if(!bl) return fail();
        function dl(){
          var a=document.createElement('a'); a.href=URL.createObjectURL(bl); a.download='magic-kaomoji.png';
          document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
          toast('已存成圖片'); done('png');
        }
        var f=null; try{f=new File([bl],'magic-kaomoji.png',{type:'image/png'})}catch(e){}
        if(f&&matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){
          navigator.share({files:[f]}).then(function(){done('share')},function(e){if(!e||e.name!=='AbortError') dl()});
        } else dl();
      },'image/png');
    };
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
  }
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  root.addEventListener('click',function(ev){
    var b=ev.target.closest('button'); if(!b) return;
    if(b.id==='mk-out'||b.id==='mk-copy') return copy(compose(),'mixer');
    if(b.id==='mk-rand'){
      var before=compose();
      do{['n','f','i','m'].forEach(function(k){st[k]=pick($$('.mk-o [data-'+k+']')).dataset[k]})}while(compose()===before);
      return draw();
    }
    if(b.dataset.save) return saveImage(b);
    if(b.dataset.font){font=b.dataset.font;return drawWords()}
    if('star' in b.dataset){star=!star;return drawWords()}
    if(b.dataset.en||b.dataset.zh){
      $$('.on').forEach(function(x){if(x!==toastEl) x.classList.remove('on')}); b.classList.add('on');
      return copy(b.textContent,b.dataset.en?'words-'+font:'words-zh');
    }
    if(b.dataset.ink){
      ink=b.dataset.ink; $$('[data-ink]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
      $('#stacked').classList.toggle('dark',ink==='#ffffff'); return;
    }
    if(b.closest('.mk-list')){
      $$('.on').forEach(function(x){if(x!==toastEl) x.classList.remove('on')}); b.classList.add('on');
      return copy(b.dataset.c,b.closest('.mk-list').dataset.sec);
    }
    ['n','f','i','m'].forEach(function(k){if(k in b.dataset) st[k]=b.dataset[k]});
    draw();
  });
  $$('details').forEach(function(d,i){d.addEventListener('toggle',function(){if(d.open) hyTool.event('faq_open',{option:'q'+(i+1)})})});
  /* 分類捷徑：捲到哪一區就標出哪一個 */
  var nav=$('.mk-nav'), links=$$('.mk-nav a');
  function mark(){
    var cur=null, y=nav.getBoundingClientRect().bottom+48;
    links.forEach(function(a){if(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top<=y) cur=a});
    if(cur===mark.last) return; var first=mark.last===undefined; mark.last=cur;
    links.forEach(function(a){if(a===cur) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current')});
    if(cur&&!(first&&scrollY<10)) nav.scrollTo({left:cur.offsetLeft-(nav.clientWidth-cur.offsetWidth)/2});
  }
  var wait=false;
  addEventListener('scroll',function(){if(wait) return;wait=true;setTimeout(function(){wait=false;mark()},90)},{passive:true});
  drawWords(); draw(); mark();
})();
