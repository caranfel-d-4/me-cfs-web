/* Calm Mode (09.12.2026, Plan „Einstieg mit Calm Mode“): lädt im <head> jeder Seite, vor dem Zeichnen.
   - html.calm, wenn man den Schalter im Einstieg umgelegt hat (localStorage wm-calm = 1) oder das System „Bewegung reduzieren“ meldet.
     Calm: keine Bewegung, nur Überblendungen; kein Smooth Scroll; Knöpfe färben sich ohne Kreis.
   - window.wmCalm() fragt den Zustand ab, window.wmSetCalm(true/false) setzt und merkt ihn.
   - Ohne Calm, am Computer mit Maus: ruhiger Smooth Scroll (Lenis, assets/vendor, MIT).
   - Resources-Knopf (.rb, .sb-res): dunkelblauer Kreis wächst von unten hinein und läuft beim Verlassen oben hinaus
     (nach dem „Rounded“-Knopf aus olivierlarose „awwwards-landing-page“). */
(function(){
  var d=document.documentElement,rmq=matchMedia('(prefers-reduced-motion: reduce)');
  function stored(){try{return localStorage.getItem('wm-calm')==='1';}catch(e){return false;}}
  function apply(){d.classList.toggle('calm',stored()||rmq.matches);}
  apply();
  window.wmCalm=function(){return d.classList.contains('calm');};
  window.wmSetCalm=function(v){try{localStorage.setItem('wm-calm',v?'1':'0');}catch(e){}apply();lenis(!wmCalm());};

  // Smooth Scroll: nur Computer mit Maus/Trackpad, nur ohne Calm. Handy scrollt nativ.
  var src=(document.currentScript&&document.currentScript.src)||'',base=src.replace(/[^\/]*$/,''),L=null,loading=false;
  var fine=matchMedia('(hover: hover) and (pointer: fine)');
  function start(){if(L||!window.Lenis)return;L=new window.Lenis({lerp:0.08,smoothWheel:true,autoRaf:true,prevent:function(n){return !!(n.closest&&n.closest('.sb-win,.nk,.pv-sl,[data-lenis-prevent]'));}});window.wmLenis=L;}
  function lenis(on){
    if(!on||!fine.matches){if(L){L.destroy();L=null;window.wmLenis=null;}return;}
    if(window.Lenis){start();return;}
    if(loading)return;loading=true;
    var st=document.createElement('style');st.textContent='html.lenis,html.lenis body{height:auto}.lenis:not(.lenis-autoToggle).lenis-stopped{overflow:clip}.lenis.lenis-smooth{scroll-behavior:auto!important}';document.head.appendChild(st);
    var s=document.createElement('script');s.src=base+'vendor/lenis.min.js?v=1.3.30';s.async=true;s.onload=function(){if(!wmCalm())start();};document.head.appendChild(s);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){lenis(!wmCalm());});else lenis(!wmCalm());

  // Resources-Knopf: Kreis rein (Klasse .fin), raus nach oben (.fout), dann unsichtbar zurück nach unten
  var SEL='.rb,.sb-res';
  function enter(b){if(wmCalm())return;clearTimeout(b.__t);b.classList.remove('fout');b.classList.add('fin');}
  function leave(b){if(!b.classList.contains('fin'))return;b.classList.remove('fin');b.classList.add('fout');clearTimeout(b.__t);b.__t=setTimeout(function(){b.classList.remove('fout');},300);}
  document.addEventListener('mouseover',function(e){var b=e.target.closest&&e.target.closest(SEL);if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))enter(b);});
  document.addEventListener('mouseout',function(e){var b=e.target.closest&&e.target.closest(SEL);if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))leave(b);});
  document.addEventListener('focusin',function(e){var b=e.target.closest&&e.target.closest(SEL);if(b&&b.matches(':focus-visible'))enter(b);});
  document.addEventListener('focusout',function(e){var b=e.target.closest&&e.target.closest(SEL);if(b)leave(b);});
  // Touch: erst füllen, dann öffnen
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest(SEL);if(!b||wmCalm()||fine.matches||b.__go||e.metaKey||e.ctrlKey)return;
    e.preventDefault();b.__go=1;enter(b);setTimeout(function(){location.href=b.href;},420);
  },true);
  addEventListener('pageshow',function(){[].forEach.call(document.querySelectorAll(SEL),function(b){b.__go=0;b.classList.remove('fin','fout');});});
})();

/* Calm-Kreis (10.12.2026, Canvas „WMEW Calm-Kreis“, Wireframe Y): auf jeder Seite rechts unten, an der Stelle des früheren Nach-oben-Pfeils
   (der ist weg), über der Satzleiste. Aus: dunkelblau gefüllt, weißer Ring innen. An: weiß, dunkelblauer Rand und Ring.
   Startseite (Einstieg + Satz): links daneben „Calm mode off/on“ in normaler Schrift; aus mit weißem Rahmen, damit man ihn auf dem blauen Einstieg sieht.
   Ersetzt den Calm-Knopf im Einstieg. */
(function(){
  var d=document;
  var css='.cmb{position:fixed;right:16px;bottom:calc(var(--bb,0px) + 16px + env(safe-area-inset-bottom));z-index:15;display:flex;align-items:center;gap:10px;margin:0;padding:0;border:0;background:none;font:inherit;color:#005b94;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
   '.cmb .ck{display:grid;place-items:center;box-sizing:border-box;width:48px;height:48px;border-radius:50%;background:#005b94;color:#fff;box-shadow:0 2px 12px rgba(0,0,0,.14);transition:background-color .3s,color .3s,box-shadow .3s}'+
   '.cmb .ck i{display:block;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1.5px currentColor}'+
   '.cmb[aria-pressed=true] .ck{background:#fff;color:#005b94;box-shadow:inset 0 0 0 1.5px #005b94,0 2px 12px rgba(0,0,0,.14)}'+
   '.cmb.lp[aria-pressed=false] .ck{box-shadow:0 0 0 1.5px #fff,0 2px 12px rgba(0,0,0,.14)}'+
   '.cmb .cl{font-size:18px;line-height:1.2;transition:color .45s}.cmb.onb .cl{color:#fff}'+
   '.cmb:hover .ck,.cmb:focus-visible .ck{transform:translateY(-2px)}.cmb .ck{transition:transform 180ms cubic-bezier(.22,1,.36,1),background-color .3s,color .3s,box-shadow .3s}'+
   '.cmb:focus-visible{outline:none}.cmb:focus-visible .ck{outline:2px solid #005b94;outline-offset:3px}.cmb.onb:focus-visible .ck{outline-color:#fff}'+
   '@media (min-width:900px){.cmb{right:24px;bottom:calc(var(--bb,0px) + 24px)}}'+
   '@media (prefers-reduced-motion:reduce){.cmb .ck,.cmb .cl{transition:none}}@media print{.cmb{display:none!important}}';
  function init(){
    if(d.querySelector('.cmb'))return;
    var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
    var lp=!!d.querySelector('.stage'),b=d.createElement('button');
    b.type='button';b.className='cmb'+(lp?' lp':'');b.setAttribute('aria-label','Calm mode');
    b.innerHTML=(lp?'<span class="cl" aria-hidden="true"></span>':'')+'<span class="ck" aria-hidden="true"><i></i></span>';
    d.body.appendChild(b);
    var cl=b.querySelector('.cl');
    function show(){var on=wmCalm();b.setAttribute('aria-pressed',String(on));if(cl)cl.textContent='Calm mode '+(on?'on':'off');}
    show();
    b.addEventListener('click',function(){wmSetCalm(!wmCalm());show();});
    // auf dem blauen Einstieg weiße Schrift: folgt dem WWTF-Zeichen (.onb)
    var mk=d.querySelector('.wwtf-mark');
    if(lp&&mk){var sy=function(){b.classList.toggle('onb',mk.classList.contains('onb'));};sy();new MutationObserver(sy).observe(mk,{attributes:true,attributeFilter:['class']});}
    // über der Satzleiste, auch wenn sie am Seitenende über der Fußzeile steht
    // ohne Satzleiste (Startseite): über dem blauen Fußstreifen bleiben
    var bar=d.querySelector('.sbar')||d.querySelector('.fwrap'),q=false;
    if(bar){var upd=function(){q=false;b.style.setProperty('--bb',Math.max(0,Math.round(d.documentElement.clientHeight-bar.getBoundingClientRect().top))+'px');};
      var req=function(){if(!q){q=true;requestAnimationFrame(upd);}};
      addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();if(d.fonts&&d.fonts.ready)d.fonts.ready.then(upd);}
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
