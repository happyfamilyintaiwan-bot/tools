/* ===== GA4 統一追蹤（與其他工具共用同一段） ===== */
var HY_TOOL_ID = 'emoji_kaomoji';
var HY_TOOL_ROOT = '#ek-app';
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

/* emoji 顏文字組合。臉、emoji、圖鑑都在 HTML（make_top.py 產生），這裡只負責組合與複製。 */
(function(){
  var root=document.getElementById('ek-app'); if(!root) return;
  var $=function(s){return root.querySelector(s)}, $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s))};
  var out=$('#ek-out'), warn=$('#ek-warn'), toastEl=$('#ek-toast'), tid;
  var NEW15=/[\u{1FAF7}\u{1FAF8}\u{1FA77}\u{1FA75}]/u, NEW14=/[\u{1FAE1}\u{1FAF6}\u{1FAF0}\u{1FAF5}\u{1FAE7}\u{1FAB7}]/u;
  var st={f:"'-'",e:'🧶',hand:false,p:'left',t:$('.ek-mix').dataset.tone0,a:'💗'}, txt=$('.ek-mix').dataset;

  function tone(e){return st.hand&&st.t?e.replace(/\uFE0F/g,'')+st.t:e}
  function compose(){
    var e=tone(st.e), f=st.f;
    if(st.p==='left') return '('+e+f+' )';
    if(st.p==='right') return '( '+f+' '+e+')';
    if(st.p==='both') return '('+e+f+e+')';
    if(st.p==='after') return '('+f+')'+e+st.a;
    var a=st.e, b=st.e;
    if(a==='🫷'||a==='🫸'){a='🫸';b='🫷'}
    return tone(a)+')'+f+'('+tone(b);
  }
  function press(sel,on){$$(sel).forEach(function(b){b.setAttribute('aria-pressed',String(on(b)))})}
  function draw(){
    out.textContent=compose();
    press('[data-f]',function(b){return b.dataset.f===st.f});
    press('[data-p]',function(b){return b.dataset.p===st.p});
    press('[data-e]',function(b){return b.dataset.e===st.e});
    press('[data-tone]',function(b){return b.dataset.tone===st.t});
    press('[data-a]',function(b){return b.dataset.a===st.a});
    $('#ek-tone').hidden=!st.hand; $('#ek-acc').hidden=st.p!=='after';
    var v=NEW15.test(out.textContent)?['16.4','14']:NEW14.test(out.textContent)?['15.4','13']:null;
    warn.hidden=!v;
    warn.textContent=v?txt.warn.replace('{i}',v[0]).replace('{a}',v[1]):'';
  }
  function tab(g){
    $$('[data-g]').forEach(function(b){var on=b.dataset.g===g;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#ek-p-'+b.dataset.g).hidden=!on});
  }
  function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tid);tid=setTimeout(function(){toastEl.classList.remove('on')},1600)}
  function copy(t,section){
    function ok(){
      toast(txt.copied+'　'+t);
      hyTool.event('copy_symbol',{symbol_item:t,symbol_section:'EMO-'+section});
      hyTool.result({option:section});
    }
    function fb(){
      var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;opacity:0';
      document.body.appendChild(a);a.select();var y=false;try{y=document.execCommand('copy')}catch(e){}
      a.remove(); y?ok():toast(txt.fail);
    }
    if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok,fb); else fb();
  }
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  function setEmoji(b){st.e=b.dataset.e;st.hand=b.hasAttribute('data-hand')}

  root.addEventListener('click',function(ev){
    var b=ev.target.closest('button'); if(!b) return;
    var d=b.dataset;
    if(b.id==='ek-out'||b.id==='ek-copy') return copy(compose(),'mixer');
    if(b.id==='ek-rand'){
      var before=compose();
      do{st.f=pick($$('[data-f]')).dataset.f;st.p=pick($$('[data-p]')).dataset.p;b=pick($$('[data-e]'));setEmoji(b)}while(compose()===before);
      tab(b.closest('.ek-em').id.slice(5)); return draw();
    }
    if(d.g) return tab(d.g);
    if(b.closest('.ek-list')){
      $$('.ek-list .on').forEach(function(x){x.classList.remove('on')}); b.classList.add('on');
      return copy(b.textContent,b.closest('.ek-list').dataset.sec);
    }
    if(d.f) st.f=d.f; else if(d.p) st.p=d.p; else if(d.e) setEmoji(b); else if('tone' in d) st.t=d.tone; else if('a' in d) st.a=d.a; else return;
    draw();
  });
  $('.ek-tabs').addEventListener('keydown',function(ev){
    var k={ArrowRight:1,ArrowLeft:-1}[ev.key]; if(!k) return;
    var t=$$('[data-g]'), n=t[(t.indexOf(document.activeElement)+k+t.length)%t.length];
    tab(n.dataset.g); n.focus(); ev.preventDefault();
  });
  $$('details').forEach(function(d,i){d.addEventListener('toggle',function(){if(d.open) hyTool.event('faq_open',{option:'q'+(i+1)})})});
  tab('cafe'); draw();
})();
