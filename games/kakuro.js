/* =========================================================
   Pasatiempos · Kakuro
   Completá con dígitos del 1 al 9: cada tramo suma lo que dice su pista
   y no repite números.
   ========================================================= */
const Kakuro=(()=>{
let G=null;
const L=makeLevelGame({key:'kk',store:'pt_kakuro',name:'Kakuro',logo:['KAKU','RO'],
  sub:'Sumas cruzadas: completá cada tramo sin repetir números',
  modes:{facil:{name:'Fácil',desc:'4×4 a 6×6 · marca errores'},dificil:{name:'Difícil',desc:'7×7 a 9×9'}},
  tools:`<button class="tool" id="kkUndo"><span>↩️</span>Deshacer</button><button class="tool" id="kkNotes"><span>✏️</span>Notas</button><button class="tool" id="kkHint"><span>💡</span>Pista</button>`,
  levelInfo:(md,n)=>{const I=KK_DATA[md][n-1].split('/').length;return I+'×'+I;},
  onStart:start,onLeave(){persist();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="kkGrid"></div><div id="kkInfo"></div><div id="kkPad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button data-d="0" class="del">⌫</button></div>`);
const grid=$('#kkGrid'),info=$('#kkInfo'),pad=$('#kkPad');

/* ---------- combinaciones posibles (para la ayuda de Fácil) ---------- */
function combos(len,sum,max=4){const out=[];(function rec(st,from,s){if(out.length>max)return;if(st.length===len){if(s===sum)out.push(st.join('+'));return;}
  for(let d=from;d<=9;d++){if(s+d>sum)break;rec([...st,d],d+1,s+d);}})([],1,0);return out;}

/* ---------- armar el tablero desde los datos ---------- */
function parse(str){
  const rows=str.split('/'),I=rows.length,N=I+1,sol=[],white=[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=(x&&y)?+rows[y-1][x-1]:0;sol.push(d);white.push(d>0);}
  const runs=[],cellRuns=sol.map(()=>[-1,-1]),clue={};
  const W=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&white[y*N+x];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!W(x,y))continue;
    if(!W(x-1,y)){const c=[];for(let X=x;W(X,y);X++)c.push(y*N+X);const id=runs.length,sum=c.reduce((s,i)=>s+sol[i],0);runs.push({d:0,cells:c,sum});c.forEach(i=>cellRuns[i][0]=id);(clue[y*N+x-1]=clue[y*N+x-1]||{}).a=sum;}
    if(!W(x,y-1)){const c=[];for(let Y=y;W(x,Y);Y++)c.push(Y*N+x);const id=runs.length,sum=c.reduce((s,i)=>s+sol[i],0);runs.push({d:1,cells:c,sum});c.forEach(i=>cellRuns[i][1]=id);(clue[(y-1)*N+x]=clue[(y-1)*N+x]||{}).d=sum;}}
  return{I,N,sol,white,runs,cellRuns,clue};
}
function build(){
  const N=G.N;grid.innerHTML='';grid.style.gridTemplateColumns=`repeat(${N},1fr)`;
  for(let i=0;i<N*N;i++){const c=document.createElement('div');
    if(G.white[i]){c.className='kkc w';c.dataset.i=i;}
    else{const k=G.clue[i];c.className='kkc b'+(k?' k':'');if(k)c.innerHTML=`${k.a?`<span class="a">${k.a}</span>`:''}${k.d?`<span class="d">${k.d}</span>`:''}`;}
    grid.appendChild(c);}
  layout();paint();
}
function layout(){if(!G)return;const W=S.body.clientWidth-12,H=S.body.clientHeight-info.offsetHeight-pad.offsetHeight-26;
  const size=Math.floor(Math.min(W,H,560)/G.N)*G.N;grid.style.width=grid.style.height=size+'px';grid.style.fontSize=(size/G.N*.5)+'px';}
// errores de reglas (repetidos o tramo completo que no suma)
function errors(){const bad=new Set();G.runs.forEach(r=>{const seen={};let full=true,s=0;
  r.cells.forEach(i=>{const v=G.v[i];if(!v){full=false;return;}s+=v;(seen[v]=seen[v]||[]).push(i);});
  Object.values(seen).forEach(a=>{if(a.length>1)a.forEach(i=>bad.add(i));});
  if(full&&s!==r.sum)r.cells.forEach(i=>bad.add(i));});return bad;}
function paint(){
  const cells=grid.children,sel=G.sel,rs=sel>=0?G.cellRuns[sel]:[-1,-1],inRun=new Set();rs.forEach(r=>{if(r>=0)G.runs[r].cells.forEach(i=>inRun.add(i));});
  const bad=G.md==='facil'?errors():new Set();
  for(let i=0;i<cells.length;i++){if(!G.white[i])continue;const c=cells[i],v=G.v[i];
    c.classList.toggle('sel',i===sel);c.classList.toggle('run',inRun.has(i)&&i!==sel);c.classList.toggle('bad',bad.has(i));c.classList.toggle('lk',G.lock.includes(i));
    if(v)c.innerHTML=`<b>${v}</b>`;else if(G.notes[i]){let h='<div class="nt">';for(let d=1;d<=9;d++)h+=`<i>${G.notes[i]&(1<<d)?d:''}</i>`;c.innerHTML=h+'</div>';}else c.innerHTML='';}
  // ayuda de la casilla elegida
  if(sel>=0){const parts=rs.map((r,k)=>{if(r<0)return'';const R=G.runs[r];let t=`${k?'↓':'→'} <b>${R.sum}</b> en ${R.cells.length}`;
      if(G.md==='facil'){const c=combos(R.cells.length,R.sum);t+=c.length<=3?` <small>(${c.join(' · ')})</small>`:'';}return`<span>${t}</span>`;});
    info.innerHTML=parts.join('');}
  else info.innerHTML='<span>Tocá una casilla blanca</span>';
  const tot=G.white.filter(Boolean).length,fil=G.v.filter((v,i)=>G.white[i]&&v).length;
  S.sub.textContent=`${G.I}×${G.I} · ${fil}/${tot} casillas`;S.bar.style.width=(fil/tot*100)+'%';
  $('#kkNotes').classList.toggle('on',G.noteMode);
  $('#kkHint').innerHTML=`<span>💡</span>Pista (${G.hintsLeft})`;$('#kkHint').disabled=!G.hintsLeft||G.over;$('#kkUndo').disabled=!G.hist.length||G.over;
}
grid.addEventListener('click',e=>{const c=e.target.closest('.kkc.w');if(!c||!G||G.over)return;G.sel=+c.dataset.i;SFX.tick();paint();});
function put(d){
  if(!G||G.over||G.sel<0)return;const i=G.sel;if(G.lock.includes(i)){SFX.miss();return;}
  if(G.noteMode&&d){if(G.v[i])return;G.hist.push([i,G.v[i],G.notes[i]]);G.notes[i]^=(1<<d);SFX.tick();paint();persist();return;}
  if(G.v[i]===d&&d)return;G.hist.push([i,G.v[i],G.notes[i]]);G.v[i]=d;if(d)G.notes[i]=0;
  // al poner un número, se borra de las notas de su fila y columna
  if(d)G.cellRuns[i].forEach(r=>{if(r>=0)G.runs[r].cells.forEach(j=>{G.notes[j]&=~(1<<d);});});
  if(d){const bad=G.md==='facil'&&errors().has(i);if(bad)SFX.miss();else{const done=G.cellRuns[i].filter(r=>r>=0&&runOk(G.runs[r])).length;if(done)SFX.place(done+1,done);else SFX.tick();}}
  else SFX.drop();
  if(d&&!G.noteMode){// pasar a la siguiente vacía del tramo horizontal
    const r=G.cellRuns[i][0];if(r>=0){const cs=G.runs[r].cells,k=cs.indexOf(i);const nx=cs.slice(k+1).find(j=>!G.v[j]);if(nx!==undefined)G.sel=nx;}}
  paint();persist();check();
}
const runOk=r=>{const vs=r.cells.map(i=>G.v[i]);return vs.every(Boolean)&&new Set(vs).size===vs.length&&vs.reduce((a,b)=>a+b,0)===r.sum;};
pad.addEventListener('click',e=>{const b=e.target.closest('button');if(b)put(+b.dataset.d);});
document.addEventListener('keydown',e=>{if(!G||S.screen.classList.contains('hidden')||$('#modal').classList.contains('show'))return;
  if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')put(0);
  else if(e.key.startsWith('Arrow')&&G.sel>=0){const [dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];let x=G.sel%G.N,y=(G.sel/G.N)|0;
    for(let k=0;k<G.N;k++){x+=dx;y+=dy;if(x<0||y<0||x>=G.N||y>=G.N)break;if(G.white[y*G.N+x]){G.sel=y*G.N+x;break;}}e.preventDefault();paint();}
  else if(e.key==='n'||e.key==='N'){G.noteMode=!G.noteMode;paint();}});
$('#kkNotes').onclick=()=>{if(!G)return;G.noteMode=!G.noteMode;SFX.select();paint();};
$('#kkUndo').onclick=()=>{if(!G||G.over||!G.hist.length)return;const [i,v,nt]=G.hist.pop();G.v[i]=v;G.notes[i]=nt;G.sel=i;SFX.drop();paint();persist();};
$('#kkHint').onclick=()=>{if(!G||G.over||!G.hintsLeft)return;
  let i=G.sel>=0&&!G.lock.includes(G.sel)&&G.v[G.sel]!==G.sol[G.sel]?G.sel:-1;
  if(i<0)i=G.v.findIndex((v,j)=>G.white[j]&&v&&v!==G.sol[j]);if(i<0)i=G.v.findIndex((v,j)=>G.white[j]&&!v);if(i<0)return;
  G.hist.push([i,G.v[i],G.notes[i]]);G.v[i]=G.sol[i];G.notes[i]=0;G.lock.push(i);G.hintsLeft--;G.hints++;G.sel=i;SFX.hint();paint();persist();check();};
function check(){
  if(G.v.some((v,i)=>G.white[i]&&!v))return;
  if(G.runs.every(runOk)){win();return;}
  G.checks++;persist();S.toast('Algo no cierra',G.md==='facil'?'revisá las casillas en rojo':'hay tramos que no suman o repiten');SFX.miss();
}
function persist(){if(!G||G.over)return;L.setCur(G.n,{v:G.v.map(x=>x||0).join(''),nt:G.notes,h:G.hints,hl:G.hintsLeft,c:G.checks,lk:G.lock});}
function start(n,md){
  const p=parse(KK_DATA[md][n-1]),sv=L.getCur(n),N=p.N;
  G={n,md,...p,v:sv?sv.v.split('').map(Number):Array(N*N).fill(0),notes:sv?sv.nt:Array(N*N).fill(0),hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?3:2),
    checks:sv?sv.c:0,lock:sv?sv.lk:[],hist:[],over:false,noteMode:false,sel:-1};
  G.sel=G.white.findIndex((w,i)=>w&&!G.v[i]);build();requestAnimationFrame(layout);
  L.tutorial(`<h2>Kakuro</h2><p>Es como un crucigrama de números. Cada pista dice cuánto tiene que sumar el tramo: la de arriba a la derecha ( → ) es para la fila, la de abajo a la izquierda ( ↓ ) para la columna.</p><p>Usá dígitos del 1 al 9 y <b>no repitas</b> números dentro de un mismo tramo.</p><p>En Fácil te mostramos las combinaciones posibles y marcamos los errores en rojo.</p>`);
}
function win(){G.over=true;G.sel=-1;paint();grid.classList.add('won');setTimeout(()=>grid.classList.remove('won'),900);
  let st=3-Math.min(2,G.hints);if(G.md==='dificil'&&G.checks)st=Math.max(1,st-1);
  L.win(G.n,st,`<div class="res"><div><b>${G.I}×${G.I}</b><small>tablero</small></div><div><b>${G.hints}</b><small>pistas</small></div>${G.md==='dificil'?`<div><b>${G.checks}</b><small>revisiones</small></div>`:''}</div>`,
    G.md==='facil'?'3 estrellas sin pistas':'3 estrellas sin pistas y completando bien a la primera');}
window.addEventListener('resize',()=>{if(G)layout();});
EXTRA_GAMES.push({id:'kakuro',name:'Kakuro',desc:'Sumas cruzadas',mod:()=>Kakuro,
  art:()=>`<div class="art-kk"><div class="g"><i class="b"></i><i class="b"><em class="d">4</em></i><i class="b"><em class="d">12</em></i><i class="b"><em class="a">11</em></i><i>3</i><i>8</i><i class="b"><em class="a">5</em></i><i>1</i><i>4</i></div></div>`,
  sub:m=>doneSub(m,'nivel completo','niveles completos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
