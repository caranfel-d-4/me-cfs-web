/* 10.12.2026 (ihr Wunsch): Personenseiten am Computer wie am Handy – zwei Fotos als Diashow (wischen/klicken, Zähler, weißer Pfeil),
   Fotonachweis unter dem Foto, Story und In their own words als Ausklapptabellen. Vorher nur bis 899 px im Block oben. */
(function(){
function run(){
 // Personen PE-A
 var per=document.querySelector('.cols.person');
 if(per){
    var facts=[].map.call(per.querySelectorAll('.hsub>span:not(.sr)'),function(s){return s.textContent;});
  var quote=per.querySelector('blockquote');
  var story=[].filter.call(per.querySelectorAll('p.lead'),function(p){return !p.closest('blockquote');});
  var fam=quote&&/father|mother|parent|family/i.test(quote.textContent);
  var acc=document.createElement('div');acc.className='acc';
  function row(t,html){var d=document.createElement('details');d.innerHTML='<summary>'+t+'</summary><div class="ac-b">'+html+'</div>';acc.appendChild(d);}
  // PC 09.12.2026: Untertitel wie B unter dem Namen (Alter · seit), statt „At a glance“
  var sub=document.createElement('p');sub.className='pv-sub';sub.textContent=facts.slice(0,2).join(' · ');
  var hh=per.querySelector('.head');if(hh&&facts.length)hh.appendChild(sub);
  // 10.12.2026: Überschriften ohne Geschlecht (vorher His/Her story, aus dem Namen geraten)
  row('Story',story.map(function(p){return '<p>'+p.innerHTML+'</p>';}).join(''));
  // 10.12.2026: Zitat im selben Format wie auf vienna/ (grünes Zeichen, 22/28 px, Quelle klein und grau), nicht als Fließtext
  if(quote)row(fam?'In the family’s words':'In their own words','<blockquote class="zq"><span class="zq-m" aria-hidden="true">“</span>'+[].map.call(quote.querySelectorAll('p'),function(p){return '<p>'+p.innerHTML+'</p>';}).join('')+'<cite>'+((quote.querySelector('cite')||{}).textContent||'')+'</cite></blockquote>');
  var pic=per.querySelector('.pic');
  var name=(per.querySelector('.big')||{}).textContent||'';
  // PC + Moodboard 12.04 S. 3 (09.12.2026): zwei Fotos quadratisch und randlos, wischen oder antippen zum Weiterblättern; Ausschnitt je Foto
  var SL={Carmen:[['carmen-mirror','80%'],['carmen-bath','85%']],Mila:[['mila','40%'],['mila-lift','75%']],Martin:[['martin','40%'],['martin-basketball','15%']]};
  var key=/Carmen/.test(name)?'Carmen':/Martin/.test(name)?'Martin':'Mila',set=SL[key];
  if(pic&&set){
   var alts={};[].forEach.call(per.querySelectorAll('img'),function(im){var m=(im.getAttribute('src')||'').match(/photos\/([a-z-]+)-\d+\.webp/);if(m)alts[m[1]]=im.alt;});
   var base=(pic.querySelector('img').getAttribute('src')||'').replace(/[^\/]+$/,'');
   // 09.12.2026: Wechsel wie eine Diashow – Foto blendet auf Schwarz ab, neues blendet aus Schwarz auf. Antippen = nächstes, Wischen links/rechts = vor/zurück
   var tr=document.createElement('div');tr.className='pv-sl';tr.tabIndex=0;tr.setAttribute('role','region');tr.setAttribute('aria-label','Photos of '+key);tr.setAttribute('aria-roledescription','slideshow');
   var ims=set.map(function(f,i){var im=document.createElement('img');im.src=base+f[0]+'-1600.webp';im.srcset=base+f[0]+'-800.webp 800w, '+base+f[0]+'-1600.webp 1600w';im.sizes='100vw';im.alt=alts[f[0]]||'';im.style.objectPosition=f[1]+' 50%';if(i){im.loading='lazy';im.setAttribute('aria-hidden','true');}else im.className='on';tr.appendChild(im);return im;});
   var ct=document.createElement('button');ct.type='button';ct.className='pv-ct';ct.setAttribute('aria-label','Next photo');
   var at=0,busy=false;
   function upd(){ct.innerHTML='<span>'+(at+1)+'</span>/'+set.length;}
   function go(d){if(busy)return;var nx=(at+d+set.length)%set.length,a=ims[at],b=ims[nx];
    var calm=window.wmCalm&&wmCalm(),T1=calm?650:500,T2=calm?800:600;
    function swap(){a.classList.remove('on');a.getAnimations&&a.getAnimations().forEach(function(x){x.cancel();});a.setAttribute('aria-hidden','true');b.classList.add('on');b.removeAttribute('aria-hidden');at=nx;upd();}
    if(!a.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){swap();return;}
    busy=true;
    a.animate([{opacity:1},{opacity:0}],{duration:T1,easing:'ease-in',fill:'forwards'}).finished.then(function(){swap();return b.animate([{opacity:0},{opacity:1}],{duration:T2,easing:'ease-out'}).finished;}).then(function(){busy=false;},function(){busy=false;});}
   var x0=null,y0=0,sw=false;
   tr.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY;sw=false;});
   tr.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){sw=true;go(dx<0?1:-1);}});
   tr.addEventListener('pointercancel',function(){x0=null;});
   tr.addEventListener('click',function(){if(sw){sw=false;return;}go(1);});
   tr.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(1);}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}});
   ct.addEventListener('click',function(){go(1);});upd();
   // 09.12.2026 (ihr Wunsch): weißer Pfeil unten rechts im Foto, erscheint nach 2 s, damit man sieht, dass man weiterblättern kann
   var nx=document.createElement('button');nx.type='button';nx.className='pv-nx';nx.setAttribute('aria-label','Next photo');
   nx.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
   nx.addEventListener('click',function(e){e.stopPropagation();go(1);});
   nx.addEventListener('pointerdown',function(e){e.stopPropagation();});nx.addEventListener('pointerup',function(e){e.stopPropagation();});
   tr.appendChild(nx);setTimeout(function(){nx.classList.add('on');},2000);
   // Zähler 1/2 seit 09.12.2026 rechts über dem Foto
   pic.innerHTML='';pic.appendChild(ct);pic.appendChild(tr);
   // 10.12.2026 (ihr Wunsch): Fotonachweis direkt unter dem Foto statt am Seitenende
   var cr=document.querySelector('main>.credit');if(cr)pic.appendChild(cr);
  }
  [].slice.call(per.children).forEach(function(c){if(c!==pic&&!c.classList.contains('head'))c.remove();});
  per.appendChild(acc);
 }
}
/* sofort, damit der Handy-Block danach die Striche bis zum Rand ziehen kann */
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
/* Handy-Feinschliff 11.11.2026: baut einzelne Seiten am Handy um (Projekt-/Personenseiten, Tabellen, Kopfzeilen-Punkte, News). Nur bis 899 px; ohne JavaScript bleibt die bisherige Seite. */
(function(){
if(innerWidth>899)return;
function run(){
 // Startseite: „Impact so far“ → „Impact“
 var g=document.querySelector('.b3 .sent .kw .g');if(g)g.remove();
 // Kopfzeile mit Punkten
 var sib=document.querySelector('.sib'),hd=document.querySelector('.sub-hd');
 if(sib&&hd){var nav=document.createElement('nav');nav.className='pv-nav';nav.setAttribute('aria-label',sib.getAttribute('aria-label')||'');
  sib.querySelectorAll('a:not(.sib-up)').forEach(function(a){var b=document.createElement('a');b.href=a.href;b.setAttribute('aria-label',a.textContent);if(a.hasAttribute('aria-current'))b.setAttribute('aria-current','page');nav.appendChild(b);});
  hd.appendChild(nav);}
 // Projektseite PQ-A
 var cur=sib&&sib.querySelector('[aria-current]');
 var proj=document.querySelector('.cols.proj .head .big');
 if(proj&&cur&&/^[0-9]{3}$/.test(cur.textContent.trim())){var p=document.createElement('p');p.className='big pv-num';p.textContent=cur.textContent.trim();proj.parentNode.insertBefore(p,proj);p.style.margin='0';}
 // Personen PE-A: seit 10.12.2026 eigener Block weiter unten (Handy und Computer)
 // Resources: News-Knopf seit 09.12.2026 in assets/news.js (Handy und Computer)
 // Striche von Rand zu Rand
 document.querySelectorAll('.acc,.rl,.ins,.lv-t,.steps,.how,.cont,.sites,.wish,.sel,.tl,.gh,.list').forEach(function(el){
  if(el.closest('.stage'))return;
  var r=el.getBoundingClientRect();if(!r.width)return;var L=r.left,R=innerWidth-r.right;if(L<1&&R<1)return;
  var cs=getComputedStyle(el);el.style.marginLeft=(parseFloat(cs.marginLeft)-L)+'px';el.style.marginRight=(parseFloat(cs.marginRight)-R)+'px';
  var kids=el.classList.contains('gh')?[el]:[].slice.call(el.children);
  if(el.classList.contains('gh')){el.style.paddingLeft=(parseFloat(cs.paddingLeft)+L)+'px';el.style.paddingRight=(parseFloat(cs.paddingRight)+R)+'px';return;}
  kids.forEach(function(c){var k=getComputedStyle(c);c.style.boxSizing='border-box';c.style.paddingLeft=(parseFloat(k.paddingLeft)+L)+'px';c.style.paddingRight=(parseFloat(k.paddingRight)+R)+'px';});
 });
}
if(document.fonts)document.fonts.load('600 24px "Source Sans 3"').then(function(){dispatchEvent(new Event('resize'));});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

(function(){
if(innerWidth>899)return;
var PLUS='+',ARR='<svg class="pv-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
function row(n,t,s,icon,href){var a=document.createElement(href?'a':'div');if(href)a.href=href;a.className='pv-row'+(n===null?' nn':'');a.innerHTML=(n!==null?'<span class="pv-n">'+n+'</span>':'')+'<span class="pv-t">'+t+(s?'<span class="pv-s">'+s+'</span>':'')+'</span><span class="pv-i">'+(icon||'')+'</span>';return a;}
function det(n,t,body){var d=document.createElement('details');var s=document.createElement('summary');s.appendChild(row(n,t,'',PLUS));d.appendChild(s);var b=document.createElement('div');b.className='pv-d';b.innerHTML=body;d.appendChild(b);d.addEventListener('toggle',function(){s.querySelector('.pv-i').textContent=d.open?'–':'+';});return d;}
function fitH(h){h.innerHTML=h.innerHTML.replace(/<wbr\s*\/?>/g,'').replace(/<br\s*\/?>/g,' ').replace(/\s+/g,' ').trim();h.style.fontSize='';h.style.whiteSpace='normal';h.style.textWrap='balance';}
function run(){
 var path=location.pathname;
 // Unter-Unterseiten: Überschrift ohne komische Umbrüche
 document.querySelectorAll('.cols.proj .head h1.big,.cols.person .head h1.big').forEach(fitH);
 // Consolidation-Projekte wie die 7 Projekte
 if(/\/call\/00[34]\//.test(path)){
  var acc=document.querySelector('.cols.proj .acc');
  // 10.12.2026: „Period & funding“ steht jetzt im HTML zusammen wie bei den 2024-Projekten, hier nichts mehr zusammenlegen
  var cur=document.querySelector('.sib [aria-current]');var h=document.querySelector('.cols.proj .head h1.big');
  // Große Projektnummer über dem Titel seit 04.12.2026 entfernt: Nummern sind intern (Audit 04.12.)
 }
 // mecfs/: Tabelle zu den Personen
 var ppl=document.querySelector('ol.ins.ppl');
 if(ppl){var info={'Mila Hermisson':'Age 23 · ME/CFS since 2018','Carmen Rinnhofer':'Age 31 · ME/CFS since 2022','Martin Privec':'Age 32 · ME/CFS since 2017'};
  var tab=document.createElement('div');tab.className='pv-tab';var i=0;
  // 10.12.2026 (ihr Wunsch): ohne Unterzeile – Untertitel in Tabellen nur auf Startseite und resources/
  ppl.querySelectorAll('a').forEach(function(a){i++;tab.appendChild(row(null,a.textContent,'',ARR,a.getAttribute('href')));});
  ppl.replaceWith(tab);}
 // vienna/: Legende als Tabelle mit +
 var sites=document.querySelector('ul.sites');
 if(sites){var t=document.createElement('div');t.className='pv-tab';
  sites.querySelectorAll('li').forEach(function(li){t.appendChild(det(li.querySelector('.n').textContent,li.querySelector('.nm').innerHTML,li.querySelector('.ds').innerHTML));});
  sites.replaceWith(t);}
 var wish=document.querySelector('ol.wish');
 if(wish){var t2=document.createElement('div');t2.className='pv-tab';var k=0;wish.querySelectorAll('li').forEach(function(li){k++;t2.appendChild(row(String(k),li.innerHTML,'',''));});wish.replaceWith(t2);}
 // patients/: Jury als Punktmatrix
 var seats=document.querySelector('.seats');
 if(seats){var cols=[].map.call(seats.querySelectorAll('.col'),function(c){return {d:c.querySelector('.jh b').textContent,c:c.querySelector('.jh span').textContent,m:[].map.call(c.querySelectorAll('li>span'),function(s){return s.firstChild.textContent.replace(', chair','').trim();})};});
  var hrefs={};seats.querySelectorAll('li a.pl').forEach(function(a){hrefs[a.textContent.trim()]=a.getAttribute('href');});
  var names=[];cols.forEach(function(c){c.m.forEach(function(n){if(names.indexOf(n)<0)names.push(n);});});
  var ex='Keith Geraghty';names=names.filter(function(n){return n!==ex;}).concat([ex]);
  var mx=document.createElement('div');mx.className='pv-mx';mx.innerHTML='<span class="h"></span>'+cols.map(function(c){return '<span class="h">'+c.d+'<br>'+c.c.replace('Consolidation Call','Consol.')+'</span>';}).join('');
  names.forEach(function(n){mx.innerHTML+='<span class="nm'+(n===ex?' ex':'')+'">'+(hrefs[n]?'<a class="pl" href="'+hrefs[n]+'" target="_blank" rel="noopener">'+n+'</a>':n)+'</span>'+cols.map(function(c){return '<span class="c'+(n===ex?' ex':'')+'">'+(c.m.indexOf(n)>=0?'<i class="dt"></i>':'<i class="no"></i>')+'</span>';}).join('');});
  seats.replaceWith(mx);(function(){var r=mx.getBoundingClientRect(),L=r.left,R=innerWidth-r.right;if(L<1)return;mx.style.marginLeft=(-L)+'px';mx.style.marginRight=(-R)+'px';mx.style.gridTemplateColumns='minmax(0,1fr) repeat(2,48px) '+(48+R)+'px';[].forEach.call(mx.children,function(c,i){if(i%4===0)c.style.paddingLeft=L+'px';if(i%4===3)c.style.paddingRight=R+'px';});})();/* 04.12.2026: Zeilenstriche bis zum Bildschirmrand wie .pv-tab */var cap=document.querySelector('.seat-cap');if(cap)cap.innerHTML='<span style="color:#005b94">●</span> sat in this jury meeting · <span style="color:#ec6a61">●</span> expert by experience · WWTF’s international jury';}
 // fellowships/: B, Schrift statt Netz
 var fnet=document.querySelector('figure.fnet');
 if(fnet){var ins=[],outs=[];fnet.querySelectorAll('ol.fls li').forEach(function(li){var sp=li.querySelectorAll('span');var r={n:li.querySelector('b').textContent,w:sp[0].textContent,m:sp[1]?sp[1].textContent:''};(/→.*(Wien|Vienna)/.test(r.w)?ins:outs).push(r);});
  var box=document.createElement('div');
  [['into Vienna',ins],['out of Vienna',outs]].forEach(function(g){var h=document.createElement('p');h.className='pv-th';h.style.margin='28px 0 0';h.innerHTML='<span style="color:#9d9d9c">'+g[1].length+'</span> '+g[0];box.appendChild(h);var t=document.createElement('div');t.className='pv-tab';g[1].forEach(function(r){t.appendChild(row(null,r.n,r.w+' · '+r.m,''));});box.appendChild(t);});
  fnet.replaceWith(box);}
 // beginning/: Impact + Mosaik-Platzhalter
 if(/\/beginning\//.test(path)&&!document.querySelector('.im')){var hb=document.querySelector('.head h1.big');if(hb)hb.textContent='Impact';
  var body=document.querySelector('.cols .body');var sec=document.createElement('div');
  sec.innerHTML='<h2 class="sh">Impact so far</h2><div class="pv-mo"><div class="w"><b>“Quote tbc”</b><span>Voice from the field · placeholder</span></div><div><b>What others say</b><span>Science for ME · tbc</span></div><div><b>Articles</b><span>Press · tbc</span></div><div><b>WE&amp;ME Award</b><span>from 2027</span></div><div><b>Beyond Vienna</b><span>WE&amp;ME calls 2026–2029</span></div><div class="w"><b>International view</b><span>tbc</span></div></div>';
  body.insertBefore(sec,body.querySelector('.sh'));}
 // Striche von Rand zu Rand für die neuen Tabellen
 document.querySelectorAll('.pv-tab,.pv-mx').forEach(function(el){var r=el.getBoundingClientRect();var L=r.left,R=innerWidth-r.right;if(L<1)return;el.style.marginLeft=(-L)+'px';el.style.marginRight=(-R)+'px';
  var kids=el.classList.contains('pv-mx')?[]:[].slice.call(el.children);kids.forEach(function(c){var tgt=c.tagName==='Details'?c.querySelector('.pv-row'):c;tgt.style.paddingLeft=L+'px';tgt.style.paddingRight=R+'px';if(c.tagName==='Details'){c.querySelector('.pv-d').style.paddingLeft=(L+48)+'px';c.querySelector('.pv-d').style.paddingRight=R+'px';}});
  if(el.classList.contains('pv-mx')){el.style.paddingLeft=L+'px';el.style.paddingRight=R+'px';}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,0);});else setTimeout(run,0);
if(document.fonts)document.fonts.ready.then(function(){document.querySelectorAll('.cols.proj .head h1.big,.cols.person .head h1.big').forEach(function(h){h.style.fontSize='';fitH(h);});});
})();

(function(){
if(innerWidth>899)return;
function bleed(el,inner){var r=el.getBoundingClientRect();var L=r.left,R=innerWidth-r.right;if(L<1)return;el.style.marginLeft=(-L)+'px';el.style.marginRight=(-R)+'px';inner.forEach(function(c){c.style.paddingLeft=L+'px';c.style.paddingRight=R+'px';});}
function run(){
 var path=location.pathname;
 // Wien: Legenden-Tabelle weg
 if(/\/vienna\//.test(path))document.querySelectorAll('.pv-tab').forEach(function(t){if(t.querySelector('details'))t.remove();});
 // Consolidation: WWTF-Link weg, Team offen
 if(/\/call\/00[34]\//.test(path)){document.querySelectorAll('.cols.proj .lead a.op').forEach(function(a){var p=a.previousSibling;if(p&&p.nodeName==='BR')p.remove();a.remove();});var d=[].filter.call(document.querySelectorAll('.cols.proj .acc details'),function(x){var t=x.querySelector('summary');return t&&/description/i.test(t.textContent);})[0]||document.querySelector('.cols.proj .acc details');if(d)d.open=true;} // 10.12.: Description offen statt Team
 document.querySelectorAll('.pv-mx .h').forEach(function(h){var t=h.innerHTML.split('<br>')[0];h.innerHTML=t;});
 // patients: What patients added als Kreise
 var rv=document.querySelector('figure.rv .dots');
 if(rv){var g=document.createElement('div');g.className='pv-dots';rv.querySelectorAll('span').forEach(function(s){var i=document.createElement('i');if(s.classList.contains('ex'))i.className='ex';g.appendChild(i);});rv.replaceWith(g);
  var cap=document.querySelector('figure.rv .seat-cap');if(cap)cap.innerHTML='<span style="color:#005b94">●</span> scientists and clinicians · <span style="color:#ec6a61">●</span> Science for ME · Consolidation Call 2026, 41 reviews of 6 proposals';}
 // fellowships: B mit Knopf
 if(/\/fellowships\//.test(path)){
  var heads=[].filter.call(document.querySelectorAll('.pv-th'),function(h){return /into Vienna|out of Vienna/.test(h.textContent);});
  if(heads.length===2){var box=heads[0].parentNode;var rows=[];box.querySelectorAll('.pv-row').forEach(function(r){rows.push({n:r.querySelector('.pv-t').firstChild.textContent,s:r.querySelector('.pv-s').textContent});});
   var nb=document.createElement('div');
   function grp(cls,lb,num,list,arr){var d=document.createElement('div');d.className='pv-dir '+cls;d.innerHTML='<div class="hdr"><span class="lb">'+lb+'</span><span class="num">'+num+'</span></div>';
    list.forEach(function(r){var parts=r.s.split(' · ');var route=parts[0].split('→').map(function(x){return x.trim();});var inn=cls==='green';var city=(inn?route[0]:route[1]).replace(/^UC /,'');var inst=inn?route[1]:'from '+route[0];
     var FN={'Karen Giménez Orenga':'001','Leonardo Vincenzi':'002','Daniel García de Otazo':'003','Maria Ljungström':'004','Jordan McGing':'005','Magdalena Eitenberger':'006'};var e=document.createElement(FN[r.n]?'a':'div');if(FN[r.n])e.href=FN[r.n]+'/';e.className='pv-row nn';e.style.borderBottom='0';e.style.borderTop='1px solid #e4e4e3';e.innerHTML='<span class="pv-t">'+city+'<span class="pv-s">'+r.n+' · '+inst+' · '+parts[1]+'</span></span><span class="pv-i">'+arr+'</span>';d.appendChild(e);});
    return d;}
   var ins=rows.filter(function(r){return /→.*(Wien|Vienna)/.test(r.s);}),outs=rows.filter(function(r){return !/→.*(Wien|Vienna)/.test(r.s);});
   var g1=grp('green','Come to Vienna','3 in',ins,'<svg class="pv-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>'),g2=grp('','Go from Vienna','3 out',outs,'<svg class="pv-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>');g2.style.borderBottom='1px solid #181715';
   nb.appendChild(g1);nb.appendChild(g2);box.replaceWith(nb);
   [g1,g2].forEach(function(g){bleed(g,[].slice.call(g.children));});}
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,60);});else setTimeout(run,60);
function bk(){document.querySelectorAll('a.bk').forEach(function(a){if(a.dataset.pv)return;a.dataset.pv='1';a.innerHTML=a.innerHTML.replace(/^\s*→\s*/,'<svg class="pv-ar sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg> ');});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bk);else bk();
})();
/* Startseite Handy: gleiche sichtbare Abstände WWTF-Zeichen → Satz → Tabelle → Impact → Resources (11.11.).
   Gemessen an der Schrift selbst (Versalhöhe, Grundlinie; Source Sans 3: Oberlänge 1,024, Unterlänge 0,4, Versalhöhe 0,66 em). */
(function(){
 if(innerWidth>899||!document.querySelector('.stage .sent.b1'))return;
 var G=26;
 var cv=document.createElement('canvas').getContext('2d');
 function box(el){var cs=getComputedStyle(el);var fs=parseFloat(cs.fontSize);cv.font=cs.fontWeight+' '+fs+'px '+cs.fontFamily;var m=cv.measureText('EH');var asc=m.fontBoundingBoxAscent,cap=m.actualBoundingBoxAscent;
  var r=document.createRange();r.selectNodeContents(el);var rs=[].slice.call(r.getClientRects()).filter(function(x){return x.height>fs*.5;});
  var top=Math.min.apply(null,rs.map(function(x){return x.top;})),bot=Math.max.apply(null,rs.map(function(x){return x.bottom;}));var desc=m.fontBoundingBoxDescent;
  return {cap:top+(asc-cap),base:bot-desc};}
 function eq(){
  var logo=document.querySelector('.wwtf-mark'),s=document.querySelector('.stage .sent.b1'),lh=document.querySelector('.stage .lh'),b3s=document.querySelector('.stage .b3 .sent'),rb=document.querySelector('.stage .rb');
  if(!logo||!s||!lh||!b3s)return;
  [s,lh,b3s].concat(rb?[rb]:[]).forEach(function(e){e.style.marginTop='0px';});
  // Einstieg (09.12.): das Zeichen steht dort fest oben; zum Messen kurz an seinen Platz über dem Satz setzen
  var pinned=document.documentElement.classList.contains('has-intro')&&!logo.classList.contains('past');if(pinned)logo.classList.add('past');
  var list=document.querySelector('.stage .list');
  var a=G-(box(s).cap-logo.getBoundingClientRect().bottom);s.style.marginTop=a+'px';
  var b=G-(box(lh).cap-box(s).base);lh.style.marginTop=b+'px';
  var c=G-(box(b3s).cap-list.getBoundingClientRect().bottom);b3s.style.marginTop=c+'px';
  if(rb){var d=G-(rb.getBoundingClientRect().top-box(b3s).base);rb.style.marginTop=d+'px';} // seit 10.12. ohne Resources-Knopf auf der Startseite
  if(pinned)logo.classList.toggle('past',scrollY>=(document.querySelector('.intro')||{offsetHeight:0}).offsetHeight-1);
 }
 function later(){requestAnimationFrame(function(){requestAnimationFrame(eq);});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',later);else later();
 if(document.fonts)document.fonts.ready.then(later);
 addEventListener('load',later);addEventListener('resize',later);
})();
/* Audit 11.11. abends (Handy): alte Tabellenstile ins Tabellenformat (Nummer hell · Titel 22 Versalien · Unterzeile 13 · + klappt Text auf).
   biobank/ Collect–Store–Share, fellowships/ Eckdaten, beginning/ What continues + Since 2024 + Impact-Kästen, patients/ Scientists/Patients + Expertenzeile; Nummern zweistellig. */
(function(){
 if(innerWidth>899)return;
 var PLUS='+';
 function row(n,t,s,href){var a=document.createElement(href?'a':'div');if(href)a.href=href;a.className='pv-row'+(n===null?' nn':'');a.innerHTML=(n!==null?'<span class="pv-n">'+n+'</span>':'')+'<span class="pv-t">'+t+(s?'<span class="pv-s">'+s+'</span>':'')+'</span><span class="pv-i"></span>';return a;}
 function det(n,t,body){var d=document.createElement('details');var s=document.createElement('summary');var r=row(n,t,'');r.querySelector('.pv-i').textContent=PLUS;s.appendChild(r);d.appendChild(s);var b=document.createElement('div');b.className='pv-d';b.innerHTML=body;d.appendChild(b);d.addEventListener('toggle',function(){r.querySelector('.pv-i').textContent=d.open?'–':'+';});return d;}
 function tab(cls){var t=document.createElement('div');t.className='pv-tab'+(cls?' '+cls:'');return t;}
 function bleed(el){var r=el.getBoundingClientRect();var L=r.left,R=innerWidth-r.right;if(L<1)return;el.style.marginLeft=(-L)+'px';el.style.marginRight=(-R)+'px';
  [].slice.call(el.children).forEach(function(c){var tgt=c.tagName==='Details'?c.querySelector('.pv-row'):c;tgt.style.paddingLeft=L+'px';tgt.style.paddingRight=R+'px';if(c.tagName==='Details'){var d=c.querySelector('.pv-d');d.style.paddingLeft=(L+(c.querySelector('.pv-n')?48:0))+'px';d.style.paddingRight=R+'px';}});}
 function two(i){return (i<10?'0':'')+i;}
 function run(){
  var made=[];
  // biobank/: Collect · Store · Share als Ausklapptabelle 01–03
  var how=document.querySelector('ul.how');
  if(how){var t=tab();var i=0;how.querySelectorAll('li').forEach(function(li){i++;var n=li.querySelector('.n');var txt=n.nextElementSibling;t.appendChild(det(null,n.textContent,'<p>'+txt.innerHTML+'</p>'));});how.replaceWith(t);made.push(t);}
  // fellowships/: Eckdaten als Zeilen (Wert = Titel, Bezeichnung = Unterzeile)
  var meta=document.querySelector('dl.meta:not(.one)');
  if(meta&&/\/fellowships\//.test(location.pathname)){var t2=tab();meta.querySelectorAll('div').forEach(function(d){t2.appendChild(row(null,d.querySelector('dd').innerHTML,d.querySelector('dt').textContent));});meta.replaceWith(t2);t2.style.marginTop='48px';made.push(t2);}
  // patients/: Expertenzeile als Tabellenzeile
  var one=document.querySelector('dl.meta.one');
  if(one){var t3=tab();one.querySelectorAll('div').forEach(function(d){var p=d.querySelector('dd').textContent.split(' · ');t3.appendChild(row(null,p.shift(),d.querySelector('dt').textContent+' · '+p.join(' · ')));});one.replaceWith(t3);made.push(t3);}
  // patients/: Scientists / Patients als zwei Tabellen mit Überschrift
  var lens=document.querySelector('.lens');
  if(lens){var box=document.createElement('div');lens.querySelectorAll(':scope>div').forEach(function(g){var h=document.createElement('p');h.className='pv-th pv-lh'+(g.classList.contains('ex')?' ex':'');h.textContent=g.querySelector('h3').textContent;box.appendChild(h);var t4=tab();g.querySelectorAll('li').forEach(function(li){t4.appendChild(row(null,li.innerHTML,''));});box.appendChild(t4);made.push(t4);});lens.replaceWith(box);}
  // beginning/: What continues als Ausklapptabelle
  var cont=document.querySelector('ul.cont');
  if(cont){var t5=tab();cont.querySelectorAll('li').forEach(function(li){var d=li.querySelector('.d');var b=d.nextElementSibling;t5.appendChild(det(null,d.textContent,'<p>'+b.innerHTML+'</p>'));});cont.replaceWith(t5);made.push(t5);}
  // beginning/: Since 2024 als Tabelle wie die Startseite (Zahl hell links, Bezeichnung als Titel)
  var g6=document.querySelector('.grid.g6');
  if(g6){var t6=tab('pv-fig');g6.querySelectorAll('.z').forEach(function(z){t6.appendChild(row(z.querySelector('.n').textContent,z.querySelector('.l').textContent,''));});g6.replaceWith(t6);made.push(t6);}
  // beginning/: Impact-Kästen (Platzhalter) als Zeilen
  var mo=document.querySelector('.pv-mo');
  if(mo){var t7=tab();mo.querySelectorAll(':scope>div').forEach(function(d){t7.appendChild(row(null,d.querySelector('b').innerHTML,d.querySelector('span').innerHTML));});mo.replaceWith(t7);made.push(t7);}
  // Nummern zweistellig (vienna/ Wunschliste)
  document.querySelectorAll('.pv-tab:not(.pv-fig) .pv-n').forEach(function(n){var v=n.textContent.trim();if(/^[1-9]$/.test(v))n.textContent='0'+v;});
  made.forEach(bleed);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,120);});else setTimeout(run,120);
})();
/* 11.11. abends (Handy): fellowships/ ohne doppelte Überschrift „Three out, three in“ (3 in / 3 out sagen es schon) */
(function(){
 if(innerWidth>899||!/\/fellowships\/(index\.html)?$/.test(location.pathname))return;
 function run(){/* 09.12.: Grafik F2 trägt die Überschrift wieder, nichts mehr entfernen */}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,200);});else setTimeout(run,200);
})();
/* 10.12.2026: patients/ am Computer mit den Handy-Grafiken (Jury als Punkttabelle, What patients added als Kreise).
   Anders als am Handy bleiben Call-Name, „chair“ und Institution stehen (am Computer geht kein Text verloren). */
(function(){
 if(innerWidth<=899)return;
 function run(){
  var seats=document.querySelector('.seats');
  if(seats){
   var cols=[].map.call(seats.querySelectorAll('.col'),function(c){return {d:c.querySelector('.jh b').textContent,c:c.querySelector('.jh span').textContent,m:[].map.call(c.querySelectorAll('li>span'),function(s){return s.firstChild.textContent.replace(', chair','').trim();})};});
   var info={};seats.querySelectorAll('li>span').forEach(function(s){var a=s.querySelector('a.pl'),n=s.firstChild.textContent.replace(', chair','').trim();if(info[n])return;var i=s.querySelector('i');info[n]={h:a?a.getAttribute('href'):'',ch:/, chair/.test(s.textContent),inst:i?i.textContent:''};});
   var names=[];cols.forEach(function(c){c.m.forEach(function(n){if(names.indexOf(n)<0)names.push(n);});});
   var ex='Keith Geraghty';names=names.filter(function(n){return n!==ex;}).concat([ex]);
   var mx=document.createElement('div');mx.className='pv-mx dk-mx';
   var h='<span class="h"></span>'+cols.map(function(c){return '<span class="h"><b>'+c.d+'</b><small>'+c.c+'</small></span>';}).join('');
   names.forEach(function(n){var f=info[n]||{};var nm=f.h?'<a class="pl" href="'+f.h+'" target="_blank" rel="noopener">'+n+'</a>':n;
    h+='<span class="nm'+(n===ex?' ex':'')+'"><span>'+nm+(f.ch?', chair':'')+'</span><small>'+f.inst+'</small></span>'+cols.map(function(c){return '<span class="c'+(n===ex?' ex':'')+'">'+(c.m.indexOf(n)>=0?'<i class="dt"></i>':'<i class="no"></i>')+'</span>';}).join('');});
   mx.innerHTML=h;seats.replaceWith(mx);
   var cap=document.querySelector('.seat-cap');if(cap)cap.innerHTML='<span style="color:#005b94">●</span> sat in this jury meeting · <span style="color:#ec6a61">●</span> expert by experience · WWTF’s international jury';
  }
  var rv=document.querySelector('figure.rv .dots');
  if(rv){var g=document.createElement('div');g.className='pv-dots';rv.querySelectorAll('span').forEach(function(s){var i=document.createElement('i');if(s.classList.contains('ex'))i.className='ex';g.appendChild(i);});rv.replaceWith(g);}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
