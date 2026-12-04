/* Seitenübergänge (Audit 04.12.2026, Idee A „Der Satz wird zur Überschrift“)
   Startseite → Kapitel: das angeklickte Satzglied gleitet an seinen Platz als große Überschrift (view-transition-name „vt-head“),
   der Rest blendet weich über. Zurück zur Startseite umgekehrt.
   Kopfzeilenpfeile ←/→: die Seite gleitet seitlich (Typ „fwd“/„back“), Kopfzeile und Satzleiste bleiben stehen.
   Nur Browser mit Cross-Document View Transitions (Chrome/Edge, Safari 18.2+); andere springen wie bisher.
   Bei „Bewegung reduzieren“ gibt es keinen Übergang (@view-transition steht in p1.css nur ohne reduced-motion). */
(function(){
  if(!('onpagereveal' in window))return;
  var KEY='vt-dir';
  function norm(u){try{u=new URL(u,location.href);return u.origin+u.pathname.replace(/index\.html$/,'');}catch(e){return '';}}
  function head(){return document.querySelector('h1.big');}
  function kwFor(url){var n=norm(url),ks=document.querySelectorAll('.sent a.kw');for(var i=0;i<ks.length;i++){if(norm(ks[i].href)===n)return ks[i];}return null;}
  function name(el,v){if(el)el.style.viewTransitionName=v;}
  // alte Namen (z. B. nach Zurück-Taste aus dem Cache) entfernen, sonst gibt es „vt-head“ doppelt und der Übergang fällt aus
  function clear(){[].forEach.call(document.querySelectorAll('.sent a.kw,h1.big'),function(el){el.style.viewTransitionName='';});}

  // Richtung merken, wenn ein Kopfzeilenpfeil geklickt wird
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');if(!a)return;
    var d=a.classList.contains('sb-next')?'fwd':a.classList.contains('sb-prev')?'back':'';
    try{d?sessionStorage.setItem(KEY,d):sessionStorage.removeItem(KEY);}catch(_){}
  },true);

  // Alte Seite: Namen vergeben, bevor der Schnappschuss entsteht
  addEventListener('pageswap',function(e){
    if(!e.viewTransition)return;
    clear();
    var dir='';try{dir=sessionStorage.getItem(KEY)||'';}catch(_){}
    var to=e.activation&&e.activation.entry&&e.activation.entry.url;
    var kw=to&&kwFor(to);
    if(kw){name(kw,'vt-head');return;}             // Startseite → Kapitel
    if(dir){name(head(),'none');e.viewTransition.types.add(dir);return;} // Pfeil: seitlich
    name(head(),'vt-head');
  });

  // Neue Seite: Gegenstück benennen und Richtung setzen
  addEventListener('pagereveal',function(e){
    if(!e.viewTransition)return;
    clear();
    var dir='';try{dir=sessionStorage.getItem(KEY)||'';sessionStorage.removeItem(KEY);}catch(_){}
    var from=navigation&&navigation.activation&&navigation.activation.from&&navigation.activation.from.url;
    var kw=from&&kwFor(from);
    if(kw){name(kw,'vt-head');return;}             // Kapitel → Startseite
    if(dir){name(head(),'none');e.viewTransition.types.add(dir);return;}
    name(head(),'vt-head');
  });
})();
