/* News-Knopf auf resources/ (09.12.2026, Handy und Computer; vorher nur Handy in m1111.js).
   Nach olivierlarose „awwwards-side-menu“: die grüne Fläche wächst aus dem NEWS-Knopf über die ganze Zeile
   (0,75 s, cubic-bezier(.76,0,.24,1)), die Schlagzeilen erscheinen danach nur durch Überblenden, nacheinander, ohne Kippen oder Fliegen.
   Schließen umgekehrt. Calm Mode (assets/calm.js) oder „Bewegung reduzieren“: Fläche blendet nur ein.
   Inhalt kommt unverändert aus dem wöchentlichen Job (scripts/s4me-news.mjs schreibt .np und .nk). */
(function(){
var ARR='<svg class="pv-ar ur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
var EASE='cubic-bezier(.76,0,.24,1)';
function run(){
 var nws=document.querySelector('.ri.nws');if(!nws||nws.classList.contains('pv-nw'))return;
 var n=nws.querySelector('.n');if(n)n.remove();
 var npl=nws.querySelector('.np'),t=npl?npl.textContent:'',m=t.match(/·\s*([^↗︎]+)/),all=npl?npl.getAttribute('href'):'';
 var links=[].map.call(nws.querySelectorAll('.nk a'),function(a){return {h:a.getAttribute('href'),t:a.textContent.trim()};});
 [].slice.call(nws.children).forEach(function(c){c.remove();});
 nws.classList.add('pv-nw');
 var bg=document.createElement('div');bg.className='pv-bg';bg.setAttribute('aria-hidden','true');
 var hd=document.createElement('div');hd.className='pv-nhd';hd.setAttribute('role','button');hd.tabIndex=0;hd.setAttribute('aria-expanded','false');hd.setAttribute('aria-controls','pv-nb');
 hd.innerHTML='<span class="pv-news"><span class="pv-btn">News</span><span class="pv-date">'+(m?m[1].trim():'')+'</span></span><span class="pv-plus" aria-hidden="true">+</span>';
 var body=document.createElement('div');body.className='pv-nb';body.id='pv-nb';body.hidden=true;
 body.innerHTML=links.map(function(k){return '<a class="hl" href="'+k.h+'" target="_blank" rel="noopener"><span class="t">'+k.t+'<span class="s">Science for ME · News in Brief</span></span><span class="i">'+ARR+'</span></a>';}).join('')+'<a class="all" href="'+all+'" target="_blank" rel="noopener">All news '+ARR+'</a>';
 nws.appendChild(bg);nws.appendChild(hd);nws.appendChild(body);
 var plus=hd.querySelector('.pv-plus'),btn=hd.querySelector('.pv-btn'),busy=false;
 function calm(){return (window.wmCalm&&wmCalm())||matchMedia('(prefers-reduced-motion: reduce)').matches||!bg.animate;}
 function geo(){var b=nws.getBoundingClientRect(),k=btn.getBoundingClientRect();return {t:k.top-b.top,l:k.left-b.left,r:b.right-k.right,bo:b.bottom-k.bottom,rad:k.height/2};}
 function tog(){if(busy)return;var open=body.hidden;busy=true;hd.setAttribute('aria-expanded',String(open));plus.textContent=open?'–':'+';nws.classList.toggle('open',open);
  if(open)body.hidden=false;
  var g=geo(),from='inset('+g.t+'px '+g.r+'px '+g.bo+'px '+g.l+'px round '+g.rad+'px)',mid='inset(0px 0px 0px 0px round '+g.rad+'px)',to='inset(0px 0px 0px 0px round 0px)';
  var items=[].slice.call(body.children);
  function done(){bg.style.clipPath=open?to:from;bg.style.opacity='';if(!open)body.hidden=true;busy=false;}
  var an=[];
  function fin(){an.forEach(function(x){x.cancel();});done();}
  if(calm()){
   if(!bg.animate){done();return;}
   bg.style.clipPath=to;
   an.push(open?bg.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease'}):bg.animate([{opacity:1},{opacity:0}],{duration:400,easing:'ease',delay:150,fill:'forwards'}));
   items.forEach(function(it){an.push(it.animate(open?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],open?{duration:700,delay:300,easing:'ease',fill:'backwards'}:{duration:250,fill:'forwards'}));});
  }else{
   var kf=open?[{clipPath:from,easing:EASE},{clipPath:mid,offset:.85,easing:'ease-out'},{clipPath:to}]:[{clipPath:to,easing:'ease-in'},{clipPath:mid,offset:.15,easing:EASE},{clipPath:from}];
   an.push(bg.animate(kf,{duration:open?750:600,delay:open?0:200,fill:'both'}));
   items.forEach(function(it,i){an.push(open?it.animate([{opacity:0},{opacity:1}],{duration:600,delay:450+i*150,easing:'ease',fill:'backwards'}):it.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}));});
  }
  Promise.all(an.map(function(x){return x.finished;})).then(fin,fin);}
 hd.addEventListener('click',tog);hd.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
