/* =========================================================
   Pasatiempos · Tutti frutti
   Una letra, varias categorías y el reloj corriendo. ¡Basta para mí!
   ========================================================= */
const Tutti=(()=>{
let G=null;
const L=makeLevelGame({key:'tf',store:'pt_tutti',name:'Tutti frutti',logo:['TUTTI','FRUTTI'],
  sub:'Una letra, varias categorías y el reloj corriendo',
  modes:{facil:{name:'Fácil',desc:'5 categorías'},dificil:{name:'Difícil',desc:'7 categorías · letras difíciles'}},
  tools:`<button class="tool" id="tfGo"><span>✋</span>¡Basta!</button>`,
  levelInfo:(md,n)=>`<b class="tfl">${levelFor(md,n).letter}</b>`,
  onStart:start,onLeave(){stopTimer();persist();G=null;}});
const S=L.scr;
S.body.classList.add('tfbody');
S.body.insertAdjacentHTML('beforeend',`<div id="tfTop"><div id="tfLetter"></div><div id="tfClock"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="bg"/><circle cx="20" cy="20" r="17" class="fg" id="tfRing"/></svg><b id="tfSecs"></b></div></div><div id="tfList"></div>`);
const list=$('#tfList'),goBtn=$('#tfGo');

/* ---------- normalizar y validar ---------- */
const norm=s=>s.toLowerCase().replace(/ñ/g,'\u0001').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\u0001/g,'ñ').replace(/_/g,' ').replace(/[^a-zñ ]/g,'').replace(/\s+/g,' ').trim().replace(/^(el|la|los|las|un|una) /,'');
const CATS=TF_CATS.map(c=>{const words=c.w.split(/\s+/).filter(Boolean);const set=new Map();words.forEach(w=>set.set(norm(w),w.replace(/_/g,' ')));return{...c,words,set};});
const byId={};CATS.forEach(c=>byId[c.id]=c);
function lev1(a,b){// ¿distancia de edición ≤ 1?
  if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}
  return e+(a.length-i)+(b.length-j)<=1;}
function judge(cat,ans,letter){
  const a=norm(ans);if(!a)return{st:'empty'};
  if(a[0]!==letter.toLowerCase())return{st:'bad',why:'no empieza con '+letter};
  const c=byId[cat],tries=[a,a.replace(/es$/,''),a.replace(/s$/,''),a+'s',a+'es'];
  for(const t of tries)if(c.set.has(t))return{st:'ok',word:c.set.get(t)};
  if(a.length>=5)for(const [k,v] of c.set)if(k[0]===a[0]&&lev1(k,a))return{st:'ok',word:v};
  return{st:'unk'};}
const startsWith=(c,l)=>[...c.set.keys()].filter(k=>k[0]===l.toLowerCase());

/* ---------- niveles ---------- */
const EASY='ABCDEFGLMNPRST',HARD='HIJOUVZQ';
const BASE=['nom','ani','pai','fru','col','cos','com','pro'];
function levelFor(md,n){
  const r=mulberry32((md==='facil'?11:13)*100000+n*523),k=md==='facil'?5:7;
  for(let t=0;t<200;t++){
    let letter;if(md==='facil')letter=EASY[Math.floor(r()*EASY.length)];
    else letter=r()<.45?HARD[Math.floor(r()*HARD.length)]:(EASY+'V')[Math.floor(r()*(EASY.length+1))];
    const pool=(md==='facil'?BASE:CATS.map(c=>c.id)).filter(id=>startsWith(byId[id],letter).length>=(md==='facil'?4:3));
    if(pool.length<k)continue;
    const cats=shuffle(pool.slice(),r).slice(0,k);
    // en Fácil, "Nombre" casi siempre
    if(md==='facil'&&!cats.includes('nom')&&pool.includes('nom')&&r()<.7)cats[0]='nom';
    const secs=md==='facil'?Math.round(120-n*.3):Math.round(110-n*.25);
    return{letter,cats,secs};}
  return{letter:'A',cats:BASE.slice(0,k),secs:100};
}
/* ---------- partida ---------- */
let tmr=null;
function stopTimer(){clearInterval(tmr);tmr=null;}
function tickClock(){const left=Math.max(0,G.secs-G.used);$('#tfSecs').textContent=Math.ceil(left);
  const C=2*Math.PI*17;$('#tfRing').style.strokeDasharray=C;$('#tfRing').style.strokeDashoffset=C*(1-left/G.secs);
  $('#tfClock').classList.toggle('hurry',left<=10);S.bar.style.width=(left/G.secs*100)+'%';}
function startTimer(){stopTimer();let last=performance.now(),beeped=-1;tmr=setInterval(()=>{if(!G||G.phase!=='play')return stopTimer();const t=performance.now();if(!document.hidden)G.used+=(t-last)/1000;last=t;tickClock();
  const left=Math.ceil(G.secs-G.used);if(left<=5&&left>0&&left!==beeped){beeped=left;SFX.tick();}
  if(G.used>=G.secs){S.toast('¡Tiempo!','');finish();}},250);}
function renderPlay(){
  list.innerHTML=G.cats.map((id,k)=>{const c=byId[id];return`<label class="tfrow"><span class="tfc">${c.icon} ${c.name}</span><input data-k="${k}" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="${k<G.cats.length-1?'next':'done'}" placeholder="${G.letter}…" value="${(G.ans[k]||'').replace(/"/g,'&quot;')}"></label>`;}).join('');
  list.querySelectorAll('input').forEach(inp=>{
    inp.addEventListener('input',()=>{G.ans[+inp.dataset.k]=inp.value;const a=norm(inp.value);inp.classList.toggle('off',!!a&&a[0]!==G.letter.toLowerCase());persist();});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const nx=list.querySelector(`input[data-k="${+inp.dataset.k+1}"]`);if(nx)nx.focus();else inp.blur();}});});
  goBtn.innerHTML='<span>✋</span>¡Basta!';goBtn.disabled=false;
}
function finish(){if(!G||G.phase!=='play')return;stopTimer();G.phase='review';document.activeElement&&document.activeElement.blur();
  G.res=G.cats.map((id,k)=>judge(id,G.ans[k]||'',G.letter));G.acc=G.res.map(()=>false);SFX.select();renderReview();persist();}
function renderReview(){
  list.innerHTML=G.cats.map((id,k)=>{const c=byId[id],r=G.res[k],a=(G.ans[k]||'').trim();
    const sug=startsWith(c,G.letter).map(w=>c.set.get(w));const pick=shuffle(sug.slice(),mulberry32(G.n*7+k)).slice(0,3).join(', ');
    let badge='',extra='';
    if(r.st==='ok')badge='<i class="ok">✓</i>';
    else if(r.st==='unk'){badge=`<button class="tfvale${G.acc[k]?' on':''}" data-k="${k}">${G.acc[k]?'✓ Vale':'¿Vale?'}</button>`;extra='<small>No está en nuestra lista. Si es correcta, aceptala vos.</small>';}
    else badge='<i class="no">✗</i>';
    if(r.st==='bad')extra=`<small>${r.why}</small>`;
    return`<div class="tfrow rv ${r.st}${G.acc[k]?' acc':''}"><span class="tfc">${c.icon} ${c.name}</span><div class="tfa"><b>${a||'—'}</b>${badge}</div>${extra}${r.st!=='ok'&&pick?`<small class="sug">Podía ser: ${pick}</small>`:''}</div>`;}).join('');
  list.querySelectorAll('.tfvale').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;G.acc[k]=!G.acc[k];SFX.tick();renderReview();persist();});
  const {valid}=score();goBtn.innerHTML=`<span>✅</span>Confirmar (${valid}/${G.cats.length})`;
  S.sub.textContent=`Letra ${G.letter} · revisá tus respuestas`;list.scrollTop=0;
}
function score(){let ok=0,acc=0;G.res.forEach((r,k)=>{if(r.st==='ok')ok++;else if(r.st==='unk'&&G.acc[k])acc++;});
  const left=Math.max(0,Math.round(G.secs-G.used));return{ok,acc,valid:ok+acc,pts:ok*10+acc*5+(ok+acc===G.cats.length?Math.round(left/2):0),left};}
function need(){return G.md==='facil'?[3,4,5]:[4,5,6];}// mínimo para 1, 2 y 3 estrellas
goBtn.onclick=()=>{if(!G)return;if(G.phase==='play'){finish();return;}
  if(G.phase!=='review')return;const s=score(),[a,b,c]=need();G.phase='done';L.clearCur(G.n);
  const res=`<div class="res"><div><b>${s.ok}</b><small>correctas</small></div><div><b>${s.acc}</b><small>aceptadas</small></div><div><b>${s.pts}</b><small>puntos</small></div></div>`;
  if(s.valid<a){L.lose(G.n,`<h2>¡Uy! Faltaron palabras</h2>${res}<p>Necesitás al menos ${a} válidas para pasar el nivel.</p>`);return;}
  const st=s.valid>=c?3:s.valid>=b?2:1;
  L.win(G.n,st,res,`${c} válidas para 3 estrellas · las aceptadas por vos valen la mitad de puntos`);};
function persist(){if(!G||G.phase==='done')return;L.setCur(G.n,{a:G.ans,u:Math.round(G.used),ph:G.phase,ac:G.acc||null});}
function start(n,md){
  stopTimer();const lv=levelFor(md,n),sv=L.getCur(n);
  G={n,md,...lv,ans:sv?sv.a:[],used:sv?sv.u:0,phase:sv?sv.ph:'play',acc:sv&&sv.ac?sv.ac:null};
  $('#tfLetter').textContent=G.letter;S.sub.textContent=`Letra ${G.letter} · ${G.cats.length} categorías`;tickClock();
  if(G.phase==='review'){G.res=G.cats.map((id,k)=>judge(id,G.ans[k]||'',G.letter));if(!G.acc)G.acc=G.res.map(()=>false);tickClock();renderReview();}
  else{renderPlay();
    const go=()=>{if(!G||G.n!==n)return;startTimer();const f=list.querySelector('input');if(f&&matchMedia('(pointer:fine)').matches)f.focus();};
    if(!L.S.tut)L.tutorial(`<h2>Tutti frutti</h2><p>Escribí una palabra que empiece con la letra para cada categoría, antes de que se acabe el tiempo.</p><p>Cuando termines tocá <b>¡Basta!</b>. Si escribiste algo que no tenemos en la lista, podés aceptarlo vos (vale la mitad de puntos).</p><p>El reloj arranca cuando cerrás este cartel.</p>`),$('#modalBtns .btn').addEventListener('click',go,{once:true});
    else go();}
}
EXTRA_GAMES.push({id:'tutti',name:'Tutti frutti',desc:'¡Basta para mí!',mod:()=>Tutti,
  art:()=>`<div class="art-tf"><b>M</b><div><span>🙂 Martina</span><span>🐾 Mono</span><span>🌎 México</span></div></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
