/* =========================================================
   Pasatiempos · Ahorcado
   Cada nivel son 3 palabras de distintos temas.
   ========================================================= */
const Ahorcado=(()=>{
const ROUNDS=3;
let G=null;
const L=makeLevelGame({key:'ah',store:'pt_ahorcado',name:'el Ahorcado',logo:['AHOR','CADO'],
  sub:'Adiviná la palabra letra por letra · 3 palabras por nivel',
  modes:{facil:{name:'Fácil',desc:'7 vidas · una letra de regalo'},dificil:{name:'Difícil',desc:'6 vidas · palabras largas'}},
  levelInfo:(md,n)=>words(md,n).map(w=>w.tema.e).join(''),
  onStart:start,onLeave(){persist();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="ahTop"><svg id="ahSvg" viewBox="0 0 120 130"></svg><div id="ahInfo"></div></div><div id="ahWord"></div><div id="ahKeys"></div>`);
const svg=$('#ahSvg'),info=$('#ahInfo'),wordEl=$('#ahWord'),keysEl=$('#ahKeys');

const ALL={facil:[],dificil:[]};
TEMAS.forEach((t,ti)=>{t.f.split(' ').forEach(w=>{const k=normWord(w);if(k.length>=4&&k.length<=9)ALL.facil.push({show:w.replace(/_/g,' '),key:k,tema:t});});
  t.d.split(' ').forEach(w=>{const k=normWord(w);if(k.length>=6)ALL.dificil.push({show:w.replace(/_/g,' '),key:k,tema:t});});});
const ORDER={facil:shuffle(ALL.facil.slice(),mulberry32(4242)),dificil:shuffle(ALL.dificil.slice(),mulberry32(8484))};
// el nivel n usa 3 palabras seguidas de la lista mezclada (se repite cuando se termina)
function words(md,n){const o=ORDER[md],out=[];for(let k=0;k<ROUNDS;k++)out.push(o[((n-1)*ROUNDS+k)%o.length]);return out;}

const PARTS=['<circle cx="78" cy="40" r="9"/>','<line x1="78" y1="49" x2="78" y2="80"/>','<line x1="78" y1="58" x2="64" y2="70"/>','<line x1="78" y1="58" x2="92" y2="70"/>',
  '<line x1="78" y1="80" x2="66" y2="100"/>','<line x1="78" y1="80" x2="90" y2="100"/>','<g class="face"><path d="M73 37l4 4M77 37l-4 4M79 37l4 4M83 37l-4 4"/></g>'];
function drawMan(){const lives=G.lives,lost=lives-G.left;
  // con 6 vidas la cara aparece junto con la última parte
  const show=lives===7?lost:Math.min(7,lost+(lost>=6?1:0));
  svg.innerHTML=`<g class="post"><line x1="10" y1="122" x2="70" y2="122"/><line x1="28" y1="122" x2="28" y2="12"/><line x1="26" y1="12" x2="80" y2="12"/><line x1="28" y1="30" x2="46" y2="12"/><line x1="78" y1="12" x2="78" y2="31"/></g><g class="man">${PARTS.slice(0,show).map((p,i)=>i>=(G.drawn||0)?`<g class="nw">${p}</g>`:p).join('')}</g>`;G.drawn=show;}
function paint(){
  const w=G.cur;
  info.innerHTML=`<div class="ahcat">${w.tema.e} ${w.tema.n}</div><div class="ahr">Palabra ${G.r+1} de ${ROUNDS}</div><div class="ahh">${'❤️'.repeat(G.left)}${'🤍'.repeat(G.lives-G.left)}</div>`;
  let html='',idx=0;
  for(const part of w.show.split(' ')){html+='<span class="ahw">';
    for(const ch of normWord(part)){const ok=G.got.has(ch)||G.over;html+=`<i class="${ok?'on':''}${G.over&&!G.got.has(ch)?' miss':''}">${ok?ch:''}</i>`;idx++;}html+='</span>';}
  wordEl.innerHTML=html;drawMan();
  [...keysEl.querySelectorAll('.pwk')].forEach(b=>{const k=b.textContent;b.classList.toggle('g',G.got.has(k)&&w.key.includes(k));b.classList.toggle('n',G.tried.has(k)&&!w.key.includes(k));b.disabled=G.tried.has(k)||G.over;});
  S.sub.textContent=`${L.mode==='facil'?'Fácil':'Difícil'} · ${G.miss} ${G.miss===1?'error':'errores'}`;
  S.bar.style.width=((G.r+(G.solved?1:0))/ROUNDS*100)+'%';
}
function buildKeys(){keysEl.innerHTML='';['QWERTYUIOP','ASDFGHJKLÑ','ZXCVBNM'].forEach(row=>{const d=document.createElement('div');d.className='pwkr';
  [...row].forEach(k=>{const b=document.createElement('button');b.className='pwk';b.textContent=k;b.addEventListener('pointerdown',e=>{e.preventDefault();guess(k);});d.appendChild(b);});keysEl.appendChild(d);});}
function guess(k){
  if(!G||G.over||G.tried.has(k))return;G.tried.add(k);
  if(G.cur.key.includes(k)){G.got.add(k);SFX.pick();const n=[...G.cur.key].filter(c=>c===k).length;if(n>1)SFX.place(n,1);
    if([...G.cur.key].every(c=>G.got.has(c))){G.solved=true;G.over=true;paint();roundWin();return;}}
  else{G.left--;G.miss++;SFX.miss();vibrate(30);svg.classList.remove('shake');void svg.getBoundingClientRect();svg.classList.add('shake');
    if(G.left<=0){G.over=true;paint();persist(true);L.lose(G.n,`<h2>¡Ahorcado!</h2><p>La palabra era <b>${G.cur.show.toUpperCase()}</b>.</p>`);return;}}
  paint();persist();
}
function roundWin(){
  SFX.place(5,1);const r=wordEl.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,24,true);
  if(G.r+1<ROUNDS){S.toast(cheer(),G.cur.show.toUpperCase());persist();setTimeout(()=>{if(!G)return;G.r++;newRound();paint();persist();},1300);}
  else{const st=G.miss<=2?3:G.miss<=5?2:1;L.clearCur(G.n);
    L.win(G.n,st,`<div class="res"><div><b>${ROUNDS}</b><small>palabras</small></div><div><b>${G.miss}</b><small>errores</small></div><div><b>${G.list.map(w=>w.tema.e).join('')}</b><small>temas</small></div></div>`,'3 estrellas con hasta 2 errores · 2 con hasta 5');}
}
function newRound(){
  G.drawn=0;G.cur=G.list[G.r];G.tried=new Set();G.got=new Set();G.left=G.lives;G.over=false;G.solved=false;
  if(L.mode==='facil'){// letra de regalo: la más repetida
    const cnt={};[...G.cur.key].forEach(c=>cnt[c]=(cnt[c]||0)+1);const k=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];G.got.add(k);G.tried.add(k);}
}
function persist(clear){if(!G)return;if(clear||G.solved&&G.r+1>=ROUNDS){L.clearCur(G.n);return;}L.setCur(G.n,{r:G.r,m:G.miss,t:[...G.tried].join(''),l:G.left});}
document.addEventListener('keydown',e=>{if(!G||$('#ah-game').classList.contains('hidden')||modalOpen()||e.ctrlKey||e.metaKey)return;if(/^[a-zñA-ZÑ]$/.test(e.key)){e.preventDefault();guess(e.key.toUpperCase());}});
function start(n,md){
  buildKeys();const list=words(md,n),sv=L.getCur(n);
  G={n,list,r:0,miss:0,lives:md==='facil'?7:6};
  if(sv){G.r=sv.r;G.miss=sv.m;newRound();G.tried=new Set(sv.t);G.got=new Set([...sv.t].filter(c=>G.cur.key.includes(c)));G.left=sv.l;}else newRound();
  paint();
  L.tutorial(`<h2>Ahorcado</h2><p>Adiviná la palabra eligiendo letras. Cada letra que no está te cuesta una vida.</p><p>Cada nivel tiene <b>3 palabras</b> de temas distintos; el tema aparece arriba. En <b>Fácil</b> tenés 7 vidas y una letra de regalo.</p><p>Las palabras van sin tildes. 3 estrellas con hasta 2 errores en total.</p>`);
}
EXTRA_GAMES.push({id:'ahorcado',name:'Ahorcado',desc:'Adiviná la palabra',mod:()=>Ahorcado,
  art:()=>`<div class="art-ah"><svg viewBox="0 0 120 130"><g class="post"><line x1="10" y1="122" x2="70" y2="122"/><line x1="28" y1="122" x2="28" y2="12"/><line x1="26" y1="12" x2="80" y2="12"/><line x1="78" y1="12" x2="78" y2="31"/></g><g class="man">${PARTS.slice(0,4).join('')}</g></svg><div class="w"><i>G</i><i></i><i>T</i><i></i></div></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
