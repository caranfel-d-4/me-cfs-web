/* Impact so far: Filter färben ihre Kreise (nur einer aktiv), ein Tipp auf einen Kreis zeigt die Geschichte im Feld. */
(function(){
  var im=document.querySelector('.im');if(!im)return;
  var fs=im.querySelectorAll('.im-f button'),cs=im.querySelectorAll('.im-g button'),p=document.querySelector('.im-p');
  var K=p.querySelector('.k'),T=p.querySelector('.t'),X=p.querySelector('.x'),G=p.querySelector('.go'),GL=G.querySelector('span');
  /* 18.12.2026: Zitate („…“ Quelle) im Feld wie auf vienna/ als blockquote.zq (grünes „, Text, Quelle grau) */
  function zq(x){
    var q=X.nextElementSibling&&X.nextElementSibling.classList.contains('zq')?X.nextElementSibling:null;
    var m=/^\u201c([\s\S]+)\u201d\s*(.*)$/.exec(x);
    if(!m){if(q)q.remove();X.hidden=false;return;}
    if(!q){q=document.createElement('blockquote');q.className='zq';q.innerHTML='<span class="zq-m" aria-hidden="true">\u201c</span><p></p><cite></cite>';X.after(q);}
    q.querySelector('p').textContent=m[1];q.querySelector('cite').textContent=m[2];X.hidden=true;
  }
  function pick(c){
    cs.forEach(function(b){b.setAttribute('aria-pressed',b===c?'true':'false');});
    K.textContent=c.dataset.k;T.textContent=c.textContent;X.textContent=c.dataset.x;zq(c.dataset.x||'');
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
