/* =========================================================
   Pasatiempos · Sopa de letras
   Los tableros se generan con semilla: el mismo nivel siempre es igual.
   ========================================================= */
const Sopa=(()=>{
const FILL='AAAAAAAAAAAEEEEEEEEEEEOOOOOOOOSSSSSSRRRRRRNNNNNIIIIIILLLLLDDDDTTTTCCCCUUUUMMMPPPBBGGVYQHFZJÑ';
const COLORS=['#ff7a59','#4cc9f0','#80ed99','#ffd166','#c77dff','#f72585','#06d6a0','#ff9f1c','#90be6d','#4895ef','#f15bb5','#00bbf9','#fee440','#9b5de5'];
const DIRS8=[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]];
let G=null,timer=null;
const L=makeLevelGame({key:'sp',store:'pt_sopa',name:'la Sopa de letras',logo:['SOPA DE ','LETRAS'],
  sub:'Encontrá las palabras escondidas · 100 niveles por modo',
  modes:{facil:{name:'Fácil',desc:'horizontal y vertical'},dificil:{name:'Difícil',desc:'en todas direcciones'}},
  tools:`<button class="tool" id="spHint"><span>💡</span>Pista</button>`,
  levelInfo:(md,n)=>{const c=cfgFor(md,n);return TEMAS[c.tema].e;},
  onStart:start,onLeave(){persist();stopTimer();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="spWrap"><div id="spGrid"></div><div id="spMarks"></div></div><div id="spWords"></div>`);
const wrap=$('#spWrap'),gridEl=$('#spGrid'),marks=$('#spMarks'),wordsEl=$('#spWords');

function cfgFor(md,n){
  const f=md==='facil',order=shuffle([...TEMAS.keys()],mulberry32(f?777:999));
  const size=f?8+Math.floor((n-1)/34):11+Math.floor((n-1)/40);
  const count=f?5+Math.floor((n-1)/25):9+Math.floor((n-1)/20);
  const dirs=f?(n>50?[[1,0],[0,1],[1,1]]:[[1,0],[0,1]]):DIRS8;
  return{size,count,dirs,tema:order[(n-1)%order.length],seed:(f?1000:5000)+n*31};
}
function generate(md,n){
  const c=cfgFor(md,n),r=mulberry32(c.seed),N=c.size;
  let pool=temaWords(TEMAS[c.tema],md).filter(w=>w.key.length>=3&&w.key.length<=N);
  if(md==='dificil')pool.sort((a,b)=>b.key.length-a.key.length+(r()-.5)*6);else shuffle(pool,r);
  const g=Array.from({length:N},()=>Array(N).fill('')),placed=[];
  for(const w of pool){if(placed.length>=c.count)break;
    if(placed.some(p=>p.key===w.key||p.key.includes(w.key)||w.key.includes(p.key)))continue;
    let done=false;
    for(let t=0;t<200&&!done;t++){const [dx,dy]=c.dirs[Math.floor(r()*c.dirs.length)],len=w.key.length;
      const x0=Math.floor(r()*N),y0=Math.floor(r()*N),x1=x0+dx*(len-1),y1=y0+dy*(len-1);
      if(x1<0||y1<0||x1>=N||y1>=N)continue;let ok=true;
      for(let i=0;i<len;i++){const ch=g[y0+dy*i][x0+dx*i];if(ch&&ch!==w.key[i]){ok=false;break;}}
      if(!ok)continue;for(let i=0;i<len;i++)g[y0+dy*i][x0+dx*i]=w.key[i];
      placed.push({...w,x:x0,y:y0,dx,dy});done=true;}}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!g[y][x])g[y][x]=FILL[Math.floor(r()*FILL.length)];
  placed.sort((a,b)=>a.show.localeCompare(b.show));
  return{N,g,words:placed,tema:TEMAS[c.tema]};
}

/* ---------- dibujo ---------- */
function layout(){
  if(!G)return;const bw=S.body.clientWidth-16,bh=S.body.clientHeight-wordsEl.offsetHeight-14;
  const s=Math.max(20,Math.min(44,Math.floor(Math.min(bw,bh)/G.N)));G.s=s;
  gridEl.style.gridTemplateColumns=`repeat(${G.N},${s}px)`;gridEl.style.setProperty('--s',s+'px');
  wrap.style.width=wrap.style.height=(s*G.N)+'px';drawMarks();
}
function render(){
  gridEl.innerHTML='';G.g.forEach(row=>row.forEach(ch=>{const d=document.createElement('div');d.className='spc';d.textContent=ch;gridEl.appendChild(d);}));
  wordsEl.innerHTML=G.words.map((w,i)=>`<span class="spw${G.found.has(i)?' ok':''}" data-i="${i}">${w.show}</span>`).join('');
  layout();
}
function capsule(x0,y0,x1,y1,color,cls){
  const s=G.s,cx0=(x0+.5)*s,cy0=(y0+.5)*s,cx1=(x1+.5)*s,cy1=(y1+.5)*s,len=Math.hypot(cx1-cx0,cy1-cy0)+s*.84,ang=Math.atan2(cy1-cy0,cx1-cx0);
  const d=document.createElement('div');d.className='spcap'+(cls?' '+cls:'');
  d.style.cssText=`width:${len}px;height:${s*.84}px;left:${(cx0+cx1)/2}px;top:${(cy0+cy1)/2}px;transform:translate(-50%,-50%) rotate(${ang}rad);border-color:${color};background:${color}33`;
  return d;
}
function drawMarks(){
  marks.innerHTML='';[...G.found].forEach(i=>{const w=G.words[i],L=w.key.length-1;marks.appendChild(capsule(w.x,w.y,w.x+w.dx*L,w.y+w.dy*L,COLORS[i%COLORS.length]));});
  if(G.sel){const {x0,y0,x1,y1}=G.sel;marks.appendChild(capsule(x0,y0,x1,y1,'#ffffff','live'));}
}
function updSub(){if(!G)return;S.sub.textContent=`${G.tema.e} ${G.tema.n} · ${G.found.size}/${G.words.length} · ${fmtSecs(G.time)}`;S.bar.style.width=(G.found.size/G.words.length*100)+'%';
  $('#spHint').innerHTML=`<span>💡</span>Pista (${G.hintsLeft})`;$('#spHint').disabled=!G.hintsLeft||G.done;}

/* ---------- selección con el dedo ---------- */
function cellAt(e){const r=gridEl.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/G.s),Math.floor((e.clientY-r.top)/G.s)];}
gridEl.addEventListener('pointerdown',e=>{if(!G||G.done)return;e.preventDefault();const [x,y]=cellAt(e);if(x<0||y<0||x>=G.N||y>=G.N)return;
  gridEl.setPointerCapture(e.pointerId);G.sel={x0:x,y0:y,x1:x,y1:y};SFX.tick();drawMarks();});
gridEl.addEventListener('pointermove',e=>{if(!G||!G.sel)return;const [cx,cy]=cellAt(e),dx=cx-G.sel.x0,dy=cy-G.sel.y0;
  let x1=G.sel.x0,y1=G.sel.y0;
  if(dx||dy){const a=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),ux=Math.round(Math.cos(a*Math.PI/4)),uy=Math.round(Math.sin(a*Math.PI/4));
    let k=Math.round(ux&&uy?(Math.abs(dx)+Math.abs(dy))/2:Math.max(Math.abs(dx),Math.abs(dy)));
    while(k>0&&(G.sel.x0+ux*k<0||G.sel.y0+uy*k<0||G.sel.x0+ux*k>=G.N||G.sel.y0+uy*k>=G.N))k--;
    x1=G.sel.x0+ux*k;y1=G.sel.y0+uy*k;}
  if(x1!==G.sel.x1||y1!==G.sel.y1){G.sel.x1=x1;G.sel.y1=y1;SFX.tick();drawMarks();}});
const endSel=()=>{if(!G||!G.sel)return;const {x0,y0,x1,y1}=G.sel;G.sel=null;
  const len=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)),ux=Math.sign(x1-x0),uy=Math.sign(y1-y0);let str='';
  for(let i=0;i<=len;i++)str+=G.g[y0+uy*i][x0+ux*i];
  const rev=[...str].reverse().join('');
  const i=G.words.findIndex((w,k)=>!G.found.has(k)&&(w.key===str||w.key===rev));
  if(i>=0&&len>0)found(i);else{if(len>0)SFX.miss();drawMarks();}};
gridEl.addEventListener('pointerup',endSel);gridEl.addEventListener('pointercancel',endSel);

function found(i){
  G.found.add(i);G.streak++;drawMarks();SFX.place(Math.min(G.streak,6),1);vibrate(15);
  const w=G.words[i],L=w.key.length-1,s=G.s,r=gridEl.getBoundingClientRect();
  burst(r.left+(w.x+w.dx*L/2+.5)*s,r.top+(w.y+w.dy*L/2+.5)*s,w.key.length*2+8,w.key.length>=7);
  const chip=wordsEl.querySelector(`[data-i="${i}"]`);if(chip){chip.classList.add('ok');chip.style.setProperty('--c',COLORS[i%COLORS.length]);}
  if(G.found.size===G.words.length)return win();
  if(w.key.length>=7||G.streak%3===0)S.toast(cheer(),w.show.toUpperCase());
  updSub();persist();
}
function hint(){
  if(!G||G.done||!G.hintsLeft)return;const left=G.words.map((w,i)=>i).filter(i=>!G.found.has(i));if(!left.length)return;
  const i=left[Math.floor(Math.random()*left.length)],w=G.words[i];G.hintsLeft--;G.hints++;SFX.hint();
  const c=gridEl.children[w.y*G.N+w.x];c.classList.remove('hint');void c.offsetWidth;c.classList.add('hint');
  S.toast('Empieza acá',`${w.show.toUpperCase()}`);updSub();persist();
}
$('#spHint').onclick=hint;

/* ---------- partida ---------- */
function startTimer(){stopTimer();timer=setInterval(()=>{if(!G||G.done||document.hidden||$('#modal').classList.contains('show'))return;G.time++;updSub();if(G.time%10===0)persist();},1000);}
function stopTimer(){if(timer)clearInterval(timer);timer=null;}
function persist(){if(!G||G.done)return;L.setCur(G.n,{f:[...G.found],h:G.hints,hl:G.hintsLeft,t:G.time});}
function start(n,md){
  const base=generate(md,n),sv=L.getCur(n);
  G={...base,n,md,found:new Set(sv?sv.f:[]),hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?3:2),time:sv?sv.t:0,sel:null,streak:0,done:false,s:30};
  render();updSub();startTimer();requestAnimationFrame(layout);
  L.tutorial(`<h2>Sopa de letras</h2><p>Deslizá el dedo sobre las letras para marcar cada palabra de la lista. Pueden estar en horizontal o vertical; en <b>Difícil</b> también en diagonal y al revés.</p><p>Las palabras salen sin tildes ni espacios. Con 💡 te mostramos dónde empieza una.</p><p>3 estrellas sin pistas.</p>`);
}
function win(){
  G.done=true;stopTimer();updSub();const st=G.hints===0?3:G.hints===1?2:1,P=L.P(),best=P.best[G.n];
  if(!best||G.time<best)P.best[G.n]=G.time;
  L.win(G.n,st,`<div class="res"><div><b>${G.words.length}</b><small>palabras</small></div><div><b>${fmtSecs(G.time)}</b><small>tiempo</small></div><div><b>${G.hints}</b><small>${G.hints===1?'pista':'pistas'}</small></div></div>`,'3 estrellas sin pistas · 2 con una pista');
}
window.addEventListener('resize',()=>{if(G)layout();});

EXTRA_GAMES.push({id:'sopa',name:'Sopa de letras',desc:'Encontrá las palabras',mod:()=>Sopa,
  art:()=>{return`<div class="art-sp"><div class="g">${'PLAYAMSOLETRENUBEX'.split('').map((c,i)=>`<i class="${i>=6&&i<9?'k':''}">${c}</i>`).join('')}</div></div>`;},
  sub:m=>doneSub(m,'sopa completa','sopas completas')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
