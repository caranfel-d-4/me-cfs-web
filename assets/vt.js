/* Seitenübergänge: seit 04.12.2026 nur noch eine ruhige Überblendung (ihr Wunsch: „Satz wird Überschrift“ sah blöd aus,
   Überschriften flogen beim Navigieren über die Satzleiste von oben herein).
   Alle Wege (Satzglied, Satzleiste, Home, Links): alte Seite blendet aus, neue ein, 0,5 s, ohne Bewegung (Werte in p1.css).
   Kopfzeilenpfeile ←/→: dieselbe Überblendung mit einem Hauch Richtung (Typ „fwd“/„back“). Kopfzeile und Satzleiste stehen.
   Kein Morph: Browser überblenden zwischen zwei Seiten nur Standbilder, Schrift lässt sich nicht wie in PowerPoint morphen.
   Nur Browser mit Cross-Document View Transitions; bei „Bewegung reduzieren“ kein Übergang (p1.css). */
(function(){
  if(!('onpagereveal' in window))return;
  var DIR='vt-dir';
  function get(){try{return sessionStorage.getItem(DIR)||'';}catch(_){return '';}}
  function set(v){try{v?sessionStorage.setItem(DIR,v):sessionStorage.removeItem(DIR);}catch(_){}}
  // alte Namen aus früheren Fassungen (z. B. Seite aus dem Cache) entfernen
  function clear(){[].forEach.call(document.querySelectorAll('a.kw,h1.big'),function(el){el.style.viewTransitionName='';});}
  function addType(vt,t){if(window.wmCalm&&wmCalm())return;try{if(t&&vt.types)vt.types.add(t);}catch(_){}}

  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');if(!a)return;
    set(a.classList.contains('sb-next')?'fwd':a.classList.contains('sb-prev')?'back':'');
  },true);

  addEventListener('pageswap',function(e){if(!e.viewTransition)return;clear();addType(e.viewTransition,get());});
  addEventListener('pagereveal',function(e){var d=get();set('');if(!e.viewTransition)return;clear();addType(e.viewTransition,d);});
})();
