/* Grafiken zeichnen sich einmal beim Ankommen (Audit 04.12.2026, Idee E).
   Linien ziehen sich wie der Ladebalken des Vorspanns (stroke-dashoffset), Flächen wachsen entlang ihrer langen Seite,
   Kreise aus der Mitte, Beschriftungen blenden danach ein. Einmal pro Grafik, ca. 0,7 s, leicht gestaffelt.
   Nur sichtbare Grafikfassung (Handy oder Computer); bei „Bewegung reduzieren“ oder ohne IntersectionObserver passiert nichts. */
(function(){
  if(!('IntersectionObserver' in window))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var EASE='cubic-bezier(.4,0,.2,1)';
  var svgs=[].filter.call(document.querySelectorAll('main figure svg, main svg.tw, main svg.fl'),function(s){var r=s.getBoundingClientRect();return r.width>0&&r.height>0;});
  if(!svgs.length)return;

  function prep(svg){
    var items=[];
    [].forEach.call(svg.querySelectorAll('rect,circle,ellipse,path,line,polyline,polygon,text'),function(el){
      if(el.closest('defs,clipPath,mask,title'))return;
      var cs=getComputedStyle(el),tag=el.tagName.toLowerCase();
      if(cs.display==='none'||cs.visibility==='hidden')return;
      if(tag==='text'){items.push({el:el,k:'t'});el.style.opacity='0';return;}
      var stroked=cs.stroke&&cs.stroke!=='none',filled=cs.fill&&cs.fill!=='none'&&cs.fill!=='transparent'&&!/rgba\(.*,\s*0\)/.test(cs.fill);
      // Linien (ohne eigene Strichelung): ziehen sich
      if(stroked&&!filled&&(tag==='line'||tag==='path'||tag==='polyline')){
        if(cs.strokeDasharray&&cs.strokeDasharray!=='none'){items.push({el:el,k:'t'});el.style.opacity='0';return;}
        el.setAttribute('pathLength','1');el.style.strokeDasharray='1';el.style.strokeDashoffset='1';items.push({el:el,k:'l'});return;
      }
      var bb;try{bb=el.getBBox();}catch(_){return;}
      if(!bb.width||!bb.height)return;
      el.style.transformBox='fill-box';
      if(tag==='circle'||tag==='ellipse'){el.style.transformOrigin='center';el.style.transform='scale(0)';}
      else if(bb.width>=bb.height){el.style.transformOrigin='left center';el.style.transform='scaleX(0)';}
      else{el.style.transformOrigin='center top';el.style.transform='scaleY(0)';}
      items.push({el:el,k:'s'});
    });
    return items;
  }

  function play(items){
    var ns=0,nl=0,last=0;
    items.forEach(function(it){
      var el=it.el,d;
      if(it.k==='s'){d=Math.min(ns++*45,450);el.style.transition='transform .7s '+EASE+' '+d+'ms';el.style.transform='';}
      else if(it.k==='l'){d=Math.min(nl++*45,450);el.style.transition='stroke-dashoffset .8s '+EASE+' '+d+'ms';el.style.strokeDashoffset='0';}
      else{d=350;el.style.transition='opacity .45s '+EASE+' '+d+'ms';el.style.opacity='';}
      last=Math.max(last,d+800);
    });
    // danach aufräumen, damit Hover-Übergänge (z. B. Farbe der Turmkästchen) wieder wie vorher laufen
    setTimeout(function(){items.forEach(function(it){var s=it.el.style;s.transition='';s.transform='';s.transformBox='';s.transformOrigin='';s.opacity='';
      if(it.k==='l'){s.strokeDasharray='';s.strokeDashoffset='';it.el.removeAttribute('pathLength');}});},last+100);
  }

  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;io.unobserve(e.target);var it=e.target.__dw;
    requestAnimationFrame(function(){requestAnimationFrame(function(){play(it);});});
  });},{threshold:.25});
  svgs.forEach(function(s){s.__dw=prep(s);io.observe(s);});
})();
