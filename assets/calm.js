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
  function start(){if(L||!window.Lenis)return;L=new window.Lenis({lerp:0.08,smoothWheel:true,autoRaf:true,prevent:function(n){return !!(n.closest&&n.closest('.sb-win,.nk,.pv-sl,[data-lenis-prevent]'));}});window.wmLenis=L;if(d.classList.contains('intro-lock'))L.stop();}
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
