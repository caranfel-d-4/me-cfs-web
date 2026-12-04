/* Seitenübergänge (Audit 04.12.2026, Idee A „Der Satz wird zur Überschrift“)
   Startseite → Kapitel: das angeklickte Satzglied gleitet an seinen Platz als große Überschrift (view-transition-name „vt-head“),
   der Rest blendet weich über. Zurück zur Startseite umgekehrt.
   Kopfzeilenpfeile ←/→: die Seite gleitet seitlich (Typ „fwd“/„back“), Kopfzeile und Satzleiste bleiben stehen.
   Nur Browser mit Cross-Document View Transitions (Chrome/Edge 126+, Safari 18.2+); andere springen wie bisher.
   Bei „Bewegung reduzieren“ gibt es keinen Übergang (@view-transition steht in p1.css nur ohne reduced-motion).
   Seit 04.12.2026 ohne Navigation API (fehlt in Safari vor 26.2): Ziel über sessionStorage beim Klick, Herkunft über document.referrer. */
(function(){
  if(!('onpagereveal' in window))return;
  var DIR='vt-dir',TO='vt-to';
  function get(k){try{return sessionStorage.getItem(k)||'';}catch(_){return '';}}
  function set(k,v){try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k);}catch(_){}}
  function norm(u){try{u=new URL(u,location.href);return u.origin+u.pathname.replace(/index\.html$/,'');}catch(e){return '';}}
  function head(){return document.querySelector('h1.big');}
  function kwFor(url){if(!url)return null;var n=norm(url),ks=document.querySelectorAll('a.kw');for(var i=0;i<ks.length;i++){if(norm(ks[i].href)===n)return ks[i];}return null;}
  function name(el,v){if(el)el.style.viewTransitionName=v;}
  // alte Namen (z. B. nach Zurück-Taste aus dem Cache) entfernen, sonst gibt es „vt-head“ doppelt und der Übergang fällt aus
  function clear(){[].forEach.call(document.querySelectorAll('a.kw,h1.big'),function(el){el.style.viewTransitionName='';});}
  function addType(vt,t){try{if(vt.types)vt.types.add(t);}catch(_){}}

  // Beim Klick merken: Richtung (Kopfzeilenpfeile) und Ziel (Satzglied der Startseite)
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');if(!a)return;
    set(DIR,a.classList.contains('sb-next')?'fwd':a.classList.contains('sb-prev')?'back':'');
    set(TO,a.classList.contains('kw')?norm(a.href):'');
  },true);

  // Alte Seite: Namen vergeben, bevor der Schnappschuss entsteht
  addEventListener('pageswap',function(e){
    if(!e.viewTransition)return;
    clear();
    var dir=get(DIR),to=get(TO)||(e.activation&&e.activation.entry&&e.activation.entry.url);
    var kw=kwFor(to);
    if(kw){name(kw,'vt-head');return;}             // Startseite → Kapitel
    if(dir){name(head(),'none');addType(e.viewTransition,dir);return;} // Pfeil: seitlich
    name(head(),'vt-head');
  });

  // Neue Seite: Gegenstück benennen und Richtung setzen
  addEventListener('pagereveal',function(e){
    var dir=get(DIR);set(DIR,'');set(TO,'');
    if(!e.viewTransition)return;
    clear();
    var kw=kwFor(document.referrer);
    if(kw){name(kw,'vt-head');return;}             // Kapitel → Startseite
    if(dir){name(head(),'none');addType(e.viewTransition,dir);return;}
    name(head(),'vt-head');
  });
})();
