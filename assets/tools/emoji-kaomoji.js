/* emoji 顏文字組合。臉、emoji、圖鑑都在 HTML（make_top.py 產生），這裡只負責組合與複製。 */
(function(){
  var root=document.getElementById('ek-app'); if(!root) return;
  var $=function(s){return root.querySelector(s)}, $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s))};
  var out=$('#ek-out'), warn=$('#ek-warn'), toastEl=$('#ek-toast'), tid;
  var NEW15=/[\u{1FAF7}\u{1FAF8}\u{1FA77}\u{1FA75}]/u, NEW14=/[\u{1FAF6}\u{1FAF0}\u{1FAF5}\u{1FAE7}]/u;
  var st={f:"'-'",e:'🧶',hand:false,p:'left',t:'\u{1F3FB}',a:'💗'};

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
    var v=NEW15.test(out.textContent)?'16.4':NEW14.test(out.textContent)?'15.4':'';
    warn.hidden=!v;
    warn.textContent=v?'這個 emoji 比較新，對方的 iPhone 要 iOS '+v+' 以上才看得到。':'';
  }
  function tab(g){
    $$('[data-g]').forEach(function(b){var on=b.dataset.g===g;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;$('#ek-p-'+b.dataset.g).hidden=!on});
  }
  function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tid);tid=setTimeout(function(){toastEl.classList.remove('on')},1600)}
  function copy(t,section){
    function ok(){
      toast('已複製　'+t);
      try{if(window.gtag) gtag('event','copy_symbol',{symbol_item:t,symbol_section:'EMO-'+section})}catch(e){}
    }
    function fb(){
      var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;opacity:0';
      document.body.appendChild(a);a.select();var y=false;try{y=document.execCommand('copy')}catch(e){}
      a.remove(); y?ok():toast('複製失敗，請長按選取');
    }
    if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok,fb); else fb();
  }
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  function setEmoji(b){st.e=b.dataset.e;st.hand=b.hasAttribute('data-hand')}

  root.addEventListener('click',function(ev){
    var b=ev.target.closest('button'); if(!b) return;
    var d=b.dataset;
    if(b.id==='ek-out'||b.id==='ek-copy') return copy(compose(),'組合器');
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
  tab('cafe'); draw();
})();
