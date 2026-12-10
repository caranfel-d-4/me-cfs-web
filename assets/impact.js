/* Impact so far: Filter färben ihre Kreise (nur einer aktiv), ein Tipp auf einen Kreis zeigt die Geschichte im Feld. */
(function(){
  var im=document.querySelector('.im');if(!im)return;
  var fs=im.querySelectorAll('.im-f button'),cs=im.querySelectorAll('.im-g button'),p=document.querySelector('.im-p');
  var K=p.querySelector('.k'),T=p.querySelector('.t'),X=p.querySelector('.x'),G=p.querySelector('.go'),GL=G.querySelector('span');
  function pick(c){
    cs.forEach(function(b){b.setAttribute('aria-pressed',b===c?'true':'false');});
    K.textContent=c.dataset.k;T.textContent=c.textContent;X.textContent=c.dataset.x;
    if(c.dataset.h){G.href=c.dataset.h;GL.textContent=c.dataset.g;G.hidden=false;}else{G.hidden=true;}
  }
  cs.forEach(function(b){b.addEventListener('click',function(){pick(b);});});
  fs.forEach(function(b){b.addEventListener('click',function(){
    fs.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false');});
    if(b.dataset.f)im.dataset.f=b.dataset.f;else delete im.dataset.f;first();
  });});
  /* Handy: Feld bleibt über der Satzleiste stehen */
  var bar=document.querySelector('.sbar');
  function sb(){if(bar)document.documentElement.style.setProperty('--sbh',bar.offsetHeight+'px');}
  sb();addEventListener('resize',sb);
  /* Feld zeigt den ersten Kreis der gewählten Ebene */
  function first(){var f=im.dataset.f,c=f?im.querySelector('.im-g [data-l="'+f+'"]'):null;pick(c||cs[0]);}
  first();
})();
