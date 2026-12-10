/* Grafiken zeichnen sich einmal beim Ankommen (Audit 04.12.2026, Idee E).
   Linien ziehen sich wie der Ladebalken des Vorspanns (stroke-dashoffset), Flächen wachsen entlang ihrer langen Seite,
   Kreise aus der Mitte, Beschriftungen blenden danach ein. Einmal pro Grafik, ca. 1,5 s je Form, ruhig gestaffelt.
   Nur sichtbare Grafikfassung (Handy oder Computer); bei „Bewegung reduzieren“ oder ohne IntersectionObserver passiert nichts. */
(function(){
  if(!('IntersectionObserver' in window))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // 10.12.2026 (ihr Wunsch): Calm Mode = keine Erscheinungseffekte, Grafiken stehen sofort da
  if(window.wmCalm&&wmCalm())return;
  // Seit 04.12.2026 ruhiger (ihr Feedback „stressig“): weich auslaufende Kurve (easeOutSine-artig), doppelte Dauer,
  // größere Staffelung, Flächen wachsen aus 60 % statt aus 0, Schrift erst, wenn die Formen fast stehen.
  var EASE='cubic-bezier(.33,.0,.2,1)',DS=1500,DL=1600,STEP=120,MAXD=720,TXT=1000,TXD=900;
  var svgs=[].filter.call(document.querySelectorAll('main figure svg, main svg.tw, main svg.fl'),function(s){var r=s.getBoundingClientRect();return r.width>0&&r.height>0;});
  if(!svgs.length)return;

  // Seit 04.12.2026 (ihr Feedback „zu wild“): Wien-Karte (.vmap) ruhig. Straßen und Donau ziehen sich nicht, sondern blenden gemeinsam ein,
  // Orte blenden ohne Wachsen ein, kaum gestaffelt.
  function prep(svg){
    var items=[],calm=!!svg.closest('.vmap')||!!(window.wmCalm&&wmCalm());svg.__calm=calm;
    [].forEach.call(svg.querySelectorAll('rect,circle,ellipse,path,line,polyline,polygon,text'),function(el){
      if(el.closest('defs,clipPath,mask,title'))return;
      var cs=getComputedStyle(el),tag=el.tagName.toLowerCase();
      if(cs.display==='none'||cs.visibility==='hidden')return;
      if(tag==='text'){items.push({el:el,k:'t'});el.style.opacity='0';return;}
      var stroked=cs.stroke&&cs.stroke!=='none',filled=cs.fill&&cs.fill!=='none'&&cs.fill!=='transparent'&&!/rgba\(.*,\s*0\)/.test(cs.fill);
      // Linien (ohne eigene Strichelung): ziehen sich
      if(calm&&tag!=='text'){el.style.opacity='0';items.push({el:el,k:(stroked&&!filled)?'f':'c'});return;}
      if(stroked&&!filled&&(tag==='line'||tag==='path'||tag==='polyline')){
        if(cs.strokeDasharray&&cs.strokeDasharray!=='none'){items.push({el:el,k:'t'});el.style.opacity='0';return;}
        el.setAttribute('pathLength','1');el.style.strokeDasharray='1';el.style.strokeDashoffset='1';items.push({el:el,k:'l'});return;
      }
      var bb;try{bb=el.getBBox();}catch(_){return;}
      if(!bb.width||!bb.height)return;
      el.style.transformBox='fill-box';
      el.style.opacity='0';
      if(tag==='circle'||tag==='ellipse'){el.style.transformOrigin='center';el.style.transform='scale(.6)';}
      else if(bb.width>=bb.height){el.style.transformOrigin='left center';el.style.transform='scaleX(.6)';}
      else{el.style.transformOrigin='center top';el.style.transform='scaleY(.6)';}
      items.push({el:el,k:'s'});
    });
    // Türme (svg.tw): von oben nach unten erscheinen, egal in welcher Reihenfolge die Kästchen im Code stehen (call/ hat die 7 Projekte unten zuerst)
    if(svg.classList.contains('tw')){
      var ys=items.map(function(it){try{return it.el.getBBox().y;}catch(_){return 0;}});
      var ix=items.map(function(_,i){return i;}).sort(function(a,b){return ys[a]-ys[b]||a-b;});
      items=ix.map(function(i){return items[i];});
    }
    return items;
  }

  function play(items){
    // Calm Mode erst später eingeschaltet: noch nicht gezeigte Grafiken sofort fertig hinstellen
    if(window.wmCalm&&wmCalm()){items.forEach(function(it){var t=it.el.style;t.transition='none';t.transform='';t.transformBox='';t.transformOrigin='';t.opacity='';
      if(it.k==='l'){t.strokeDasharray='';t.strokeDashoffset='';it.el.removeAttribute('pathLength');}});return;}
    var ns=0,nl=0,last=0;
    items.forEach(function(it){
      var el=it.el,d;
      if(it.k==='f'){d=0;el.style.transition='opacity 1400ms '+EASE;el.style.opacity='';}
      else if(it.k==='c'){d=Math.min(400+ns++*60,800);el.style.transition='opacity 1200ms '+EASE+' '+d+'ms';el.style.opacity='';}
      else if(it.k==='s'){d=Math.min(ns++*STEP,MAXD);el.style.transition='transform '+DS+'ms '+EASE+' '+d+'ms, opacity '+(DS*.6)+'ms '+EASE+' '+d+'ms';el.style.transform='';el.style.opacity='';}
      else if(it.k==='l'){d=Math.min(nl++*STEP,MAXD);el.style.transition='stroke-dashoffset '+DL+'ms '+EASE+' '+d+'ms';el.style.strokeDashoffset='0';}
      else{d=it.now?0:TXD;el.style.transition='opacity '+TXT+'ms '+EASE+' '+d+'ms';el.style.opacity='';}
      last=Math.max(last,d+Math.max(DS,DL,TXT));
    });
    // danach aufräumen, damit Hover-Übergänge (z. B. Farbe der Turmkästchen) wieder wie vorher laufen
    setTimeout(function(){items.forEach(function(it){var s=it.el.style;s.transition='';s.transform='';s.transformBox='';s.transformOrigin='';s.opacity='';
      if(it.k==='l'){s.strokeDasharray='';s.strokeDashoffset='';it.el.removeAttribute('pathLength');}});},last+100);
  }

  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;io.unobserve(e.target);var it=e.target.__dw;
    requestAnimationFrame(function(){requestAnimationFrame(function(){play(it);});});
  });},{threshold:.25});
  // Türme (svg.tw) seit 04.12.2026: jedes Kästchen und jede Zahl erscheint erst, wenn es selbst in den Bildschirm kommt.
  // Der hohe Turm auf call/ ist größer als ein Bildschirm; vorher lief er ganz ab, während der untere Teil noch unsichtbar war.
  var pend=[],tick=0;
  function check(){
    tick=0;var lim=innerHeight*.92,b=[];
    pend=pend.filter(function(it){var r=it.el.getBoundingClientRect();if(r.top<lim){b.push(it);return false;}return true;});
    if(!b.length)return;
    b.sort(function(x,y){return x.y-y.y;});
    if(!b.some(function(it){return it.k!=='t';}))b.forEach(function(it){it.now=1;});
    play(b); // Ausgangszustand steht seit prep(), darum direkt starten
    if(!pend.length){removeEventListener('scroll',req);removeEventListener('resize',req);}
  }
  function req(){if(!tick){tick=1;setTimeout(check,40);}}
  svgs.forEach(function(s){
    var it=prep(s);
    if(s.classList.contains('tw')){it.forEach(function(x){try{x.y=x.el.getBBox().y;}catch(_){x.y=0;}pend.push(x);});}
    else{s.__dw=it;io.observe(s);}
  });
  if(pend.length){addEventListener('scroll',req,{passive:true});addEventListener('resize',req);req();}
})();
