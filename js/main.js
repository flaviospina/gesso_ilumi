{
// Movimento: GSAP e ScrollTrigger coreografam, Lenis é o único motor de rolagem suave.
const HERO_BYTES=18608306;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const temGsap=!!(window.gsap&&window.ScrollTrigger);
const EASE='cubic-bezier(.22,1,.36,1)';
$('#ano').textContent=new Date().getFullYear();

// ---- Rolagem suave
let lenis=null;
if(temGsap){
  gsap.registerPlugin(ScrollTrigger);
  if(!calmo&&window.Lenis){
    lenis=new Lenis({anchors:{offset:-80},lerp:.12});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0);
    addEventListener('pagehide',()=>lenis.destroy(),{once:true});
  }
}

// ---- Hero: o mesmo progresso move vídeo, texto, corte da sanca e contador
const hero=$('.hero'), film=$('#film'), dim=$('#dim'), open=$('#open'), corte=$('#corte'), fim=$('#fim');
const traco=$('#traco'), feixe=$('#feixe'), led=$('#ledp'), etapa=$('#etapa'), pct=$('#pct'), flo=$('.float');
const etapas=[[.05,'Laje crua'],[.18,'Estrutura'],[.3,'Forro'],[.52,'Paredes'],[.7,'Acabamento'],[.86,'Ambiente'],[2,'Luz acesa']];
const ctaTopo=$('#open .btn');
const faixa=(p,a,b)=>clamp((p-a)/(b-a));
const mostra=(el,o,y=0)=>{el.style.opacity=o;el.style.visibility=o>.01?'visible':'hidden';el.style.transform=calmo?'none':`translateY(${y}px)`};
const movel=matchMedia('(max-width:899px)');
let dur=0, alvo=0, atual=0, ativo=false;
const video=p=>{if(dur&&!film.seeking){const t=Math.min(p*dur,dur-.02);if(Math.abs(film.currentTime-t)>.004)film.currentTime=t}};
const aplicar=p=>{
  const v=faixa(p,.08,.9); video(v);                       // o filme roda entre 8% e 90% da rolagem
  const sai=faixa(p,.06,.14), entra=faixa(p,.935,.97);
  mostra(open,1-sai,-32*sai); open.style.visibility='visible'; dim.style.opacity=.7*(1-faixa(p,.06,.18));
  const c=faixa(p,.14,.2)*(1-faixa(p,.91,.935)); mostra(corte,c,24*(1-c));
  mostra(fim,entra,24*(1-entra)); fim.inert=entra<.5; ctaTopo.inert=sai>.5; open.style.pointerEvents=sai>.5?'none':'';
  traco.style.strokeDashoffset=100*(1-clamp(v/.78));
  const luz=faixa(v,.84,.98); feixe.style.opacity=luz*.6; led.style.opacity=luz;
  etapa.textContent=etapas.find(e=>v<e[0])[1]; pct.textContent=Math.round(v*100);
};
const medir=()=>{const r=hero.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const passo=()=>{
  atual+=(alvo-atual)*(calmo||lenis?1:.2); if(Math.abs(alvo-atual)<.0004)atual=alvo;
  aplicar(atual);
  const t=dur?Math.min(faixa(atual,.08,.9)*dur,dur-.02):0;
  if(atual!==alvo||(dur&&Math.abs(film.currentTime-t)>.02))requestAnimationFrame(passo);else ativo=false;
};
const rolar=()=>{
  alvo=medir();
  if(document.hidden){atual=alvo;aplicar(atual)} else if(!ativo){ativo=true;requestAnimationFrame(passo)}
};
const pronto=()=>{if(isFinite(film.duration)&&film.duration){dur=film.duration;rolar()}};
film.addEventListener('loadedmetadata',pronto); if(film.readyState>=1)pronto();
film.addEventListener('seeked',()=>{if(!ativo)rolar()});
addEventListener('scroll',rolar,{passive:true}); addEventListener('resize',rolar); addEventListener('visibilitychange',rolar);
addEventListener('touchstart',()=>{const q=film.play();if(q)q.then(()=>film.pause()).catch(()=>{})},{once:true,passive:true});
new IntersectionObserver(([e])=>{flo.classList.toggle('on',!e.isIntersecting)}).observe(hero);

// ---- Carregamento, liberado em 6 s no máximo
const load=$('#load'); document.body.classList.add('wait'); lenis?.stop();
const abrir=()=>{if(load.classList.contains('off'))return;load.classList.add('off');document.body.classList.remove('wait');lenis?.start();
  if(temGsap){ScrollTrigger.refresh();if(!calmo&&scrollY<10)gsap.from('#open > *',{y:12,opacity:0,duration:.6,stagger:.1,ease:EASE,clearProps:'transform,opacity'})}};
const limite=setTimeout(abrir,6000);
film.addEventListener('canplaythrough',()=>{clearTimeout(limite);$('#loadbar').style.transform='scaleX(1)';setTimeout(abrir,200)},{once:true});
(async()=>{
  const src='video/hero.mp4';
  try{
    const r=await fetch(src); if(!r.ok||!r.body)throw 0;
    const total=+r.headers.get('content-length')||HERO_BYTES, rd=r.body.getReader(), partes=[]; let n=0;
    for(;;){const{done,value}=await rd.read();if(done)break;partes.push(value);n+=value.length;$('#loadbar').style.transform=`scaleX(${Math.min(.97,n/total)})`}
    film.src=URL.createObjectURL(new Blob(partes,{type:'video/mp4'}));
  }catch{film.src=src}
  film.load();
})();

// ---- Menu do celular
const burger=$('.burger'), menu=$('#menu');
menu.querySelectorAll('a').forEach((a,i)=>a.style.setProperty('--i',i));
const menuPara=on=>{document.body.classList.toggle('menu-on',on);burger.setAttribute('aria-expanded',on);burger.setAttribute('aria-label',on?'Fechar menu':'Abrir menu');['main','footer','aside'].forEach(s=>$(s).inert=on);if(on)requestAnimationFrame(()=>menu.querySelector('a').focus({preventScroll:true}));on?lenis?.stop():lenis?.start()};
burger.addEventListener('click',()=>menuPara(burger.getAttribute('aria-expanded')!=='true'));
menu.addEventListener('click',e=>{if(e.target.closest('a'))menuPara(false)},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-on')){menuPara(false);burger.focus()}});
movel.addEventListener('change',()=>menuPara(false));
const links=$$('#menu a');
const olhoNav=new IntersectionObserver(es=>es.forEach(e=>{const a=links.find(l=>l.hash==='#'+e.target.id);if(e.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -50% 0px'});
links.forEach(l=>olhoNav.observe($(l.hash)));

// ---- Antes e depois
const ba=$('#ba'), faca=$('#corteba');
const corta=()=>{ba.style.setProperty('--x',faca.value+'%');faca.setAttribute('aria-valuetext',faca.value+'% da sala pronta')};
faca.addEventListener('input',corta); corta();

// ---- Frase que acende palavra por palavra
const partir=(el,cls)=>{const anda=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t.trim())f.append(t);else{const s=document.createElement('span');s.className=cls;s.textContent=t;f.append(s)}});c.replaceWith(f)}else anda(c)});anda(el)};
document.documentElement.classList.add('js');
partir($('#tag'),'w');
const olhoTag=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){olhoTag.disconnect();$$('#tag .w').forEach((w,i)=>setTimeout(()=>w.classList.add('on'),calmo?0:i*90))}}),{rootMargin:'0px 0px -35% 0px'});
olhoTag.observe($('#tag'));

// ---- Entradas. O conteúdo já é visível sem JavaScript.
if(temGsap&&!calmo&&!document.hidden){
  $$('[data-split]').forEach(h=>{
    h.setAttribute('aria-label',h.textContent); const s=document.createElement('span'); s.setAttribute('aria-hidden','true'); s.append(...h.childNodes); h.append(s); partir(s,'p');
    const ps=s.querySelectorAll('.p'); ps.forEach(p=>p.style.display='inline-block');
    gsap.from(ps,{y:24,opacity:0,duration:.7,stagger:.05,ease:EASE,scrollTrigger:{trigger:h,start:'top 85%',once:true}});
  });
  $$('.lead,.ba,.serv>*,.obras figure,.passos li,.garantia div,.faq details').forEach(el=>{
    const i=[...el.parentNode.children].filter(x=>x.tagName===el.tagName).indexOf(el);
    gsap.from(el,{y:32,opacity:0,duration:.7,delay:Math.min(i,3)*.08,ease:EASE,clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
  });
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
}
rolar();
}
