/* patients/d/: Variante D – Sitzung wechselt beim Scrollen (oder per Klick auf das Datum). Siehe assets/patients-d.css */
(function(){
  var f=document.querySelector('.sd');if(!f)return;
  var data=JSON.parse(f.querySelector('.sd-data').textContent);
  var seats=[].slice.call(f.querySelectorAll('.sd-seat')),ws=[].slice.call(f.querySelectorAll('.sd-w'));
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,cur=0;
  function txt(p){return p.n+(p.c?', chair':'');}
  function show(k){
    if(k===cur)return;cur=k;
    ws.forEach(function(w,i){w.classList.toggle('on',i===k);});
    seats.forEach(function(s,i){
      var p=data[k][i],nm=s.querySelector('.nm'),af=s.querySelector('.af');
      if(nm.textContent===txt(p))return;
      if(rm){nm.textContent=txt(p);af.innerHTML=p.a;return;}
      s.classList.add('chg');
      setTimeout(function(){nm.textContent=txt(p);af.innerHTML=p.a;s.classList.remove('chg');},280);
    });
  }
  if(!('IntersectionObserver' in window))return;
  document.documentElement.classList.add('js-sd');
  var tr=[].slice.call(f.querySelectorAll('.sd-trig>div'));
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)show(+e.target.dataset.k);});},{rootMargin:'-50% 0px -50% 0px'});
  tr.forEach(function(t){io.observe(t);});
  // Klick auf ein Datum: zum passenden Abschnitt scrollen
  ws.forEach(function(w,i){w.addEventListener('click',function(){
    var t=tr[i],y=t.getBoundingClientRect().top+scrollY-innerHeight/2+t.offsetHeight/2;
    scrollTo({top:y,behavior:rm?'auto':'smooth'});show(i);});});
})();
