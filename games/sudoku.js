/* =========================================================
   Pasatiempos · Sudoku
   Cada nivel se genera con semilla y tiene solución única.
   ========================================================= */
const Sudoku=(()=>{
let G=null,timer=null;
const L=makeLevelGame({key:'sd',store:'pt_sudoku',name:'el Sudoku',logo:['SUDO','KU'],
  sub:'Completá la grilla del 1 al 9 · 100 niveles por modo',
  modes:{facil:{name:'Fácil',desc:'muchas pistas'},dificil:{name:'Difícil',desc:'pocas pistas'}},
  tools:`<button class="tool" id="sdUndo"><span>↩️</span>Deshacer</button><button class="tool" id="sdErase"><span>⌫</span>Borrar</button><button class="tool" id="sdNotes"><span>✏️</span>Notas</button><button class="tool" id="sdHint"><span>💡</span>Pista</button>`,
  levelInfo:(md,n)=>givensFor(md,n)+' pistas',
  onStart:start,onLeave(){persist();stopTimer();G=null;}});
const S=L.scr;
S.body.insertAdjacentHTML('beforeend',`<div id="sdGrid"></div><div id="sdPad"></div>`);
const gridEl=$('#sdGrid'),padEl=$('#sdPad');

/* ---------- generador ---------- */
const givensFor=(md,n)=>md==='facil'?Math.round(46-(n-1)/99*10):Math.round(33-(n-1)/99*8);
const peers=[...Array(81)].map((_,i)=>{const r=Math.floor(i/9),c=i%9,s=new Set();
  for(let k=0;k<9;k++){s.add(r*9+k);s.add(k*9+c);}const br=r-r%3,bc=c-c%3;for(let a=0;a<3;a++)for(let b=0;b<3;b++)s.add((br+a)*9+bc+b);s.delete(i);return[...s];});
function canPut(g,i,v){return peers[i].every(p=>g[p]!==v);}
function fill(g,rnd){const i=g.indexOf(0);if(i<0)return true;for(const v of shuffle([1,2,3,4,5,6,7,8,9],rnd)){if(canPut(g,i,v)){g[i]=v;if(fill(g,rnd))return true;g[i]=0;}}return false;}
// cuenta soluciones (corta en 2) eligiendo siempre la casilla con menos opciones
function count(g,lim=2){let best=-1,bo=null;
  for(let i=0;i<81;i++)if(!g[i]){const o=[];for(let v=1;v<=9;v++)if(canPut(g,i,v))o.push(v);if(!o.length)return 0;if(!bo||o.length<bo.length){best=i;bo=o;if(o.length===1)break;}}
  if(best<0)return 1;let n=0;for(const v of bo){g[best]=v;n+=count(g,lim-n);if(n>=lim)break;}g[best]=0;return n;}
function generate(md,n){
  const rnd=mulberry32((md==='facil'?11:77)*100000+n*7919),sol=Array(81).fill(0);fill(sol,rnd);
  const puz=sol.slice(),target=givensFor(md,n);let left=81;
  for(const i of shuffle([...Array(81).keys()],rnd)){if(left<=target)break;const v=puz[i];puz[i]=0;if(count(puz.slice())!==1)puz[i]=v;else left--;}
  return{sol,puz};
}

/* ---------- dibujo ---------- */
function layout(){if(!G)return;const w=S.body.clientWidth-12,h=S.body.clientHeight-padEl.offsetHeight-16;const s=Math.max(26,Math.min(52,Math.floor(Math.min(w,h)/9)));gridEl.style.setProperty('--s',s+'px');}
function render(){
  gridEl.innerHTML='';for(let i=0;i<81;i++){const d=document.createElement('div'),r=Math.floor(i/9),c=i%9;
    d.className='sdc'+(c%3===2&&c<8?' br':'')+(r%3===2&&r<8?' bb':'');d.dataset.i=i;
    d.addEventListener('pointerdown',e=>{e.preventDefault();select(i);});gridEl.appendChild(d);}
  padEl.innerHTML='';for(let v=1;v<=9;v++){const b=document.createElement('button');b.className='sdk';b.dataset.v=v;b.innerHTML=`${v}<small></small>`;
    b.addEventListener('pointerdown',e=>{e.preventDefault();put(v);});padEl.appendChild(b);}
  paint();layout();
}
function paint(){
  const sel=G.sel,sv=sel>=0?G.cur[sel]:0,pe=sel>=0?new Set(peers[sel]):new Set();
  for(let i=0;i<81;i++){const d=gridEl.children[i],v=G.cur[i];
    d.classList.toggle('giv',!!G.puz[i]);d.classList.toggle('sel',i===sel);d.classList.toggle('peer',pe.has(i));
    d.classList.toggle('same',!!v&&v===sv&&i!==sel);d.classList.toggle('bad',!!v&&!G.puz[i]&&v!==G.sol[i]);
    d.classList.toggle('rv',G.rev.has(i));
    if(v)d.innerHTML=`<b>${v}</b>`;else{const ns=G.notes[i];d.innerHTML=ns&&ns.length?`<div class="sdn">${[1,2,3,4,5,6,7,8,9].map(k=>`<i>${ns.includes(k)?k:''}</i>`).join('')}</div>`:'';}}
  const cnt=Array(10).fill(0);G.cur.forEach((v,i)=>{if(v&&v===G.sol[i])cnt[v]++;});
  [...padEl.children].forEach(b=>{const v=+b.dataset.v;b.classList.toggle('done',cnt[v]>=9);b.querySelector('small').textContent=cnt[v]>=9?'✓':9-cnt[v];});
  $('#sdNotes').classList.toggle('on',G.noteMode);
  $('#sdHint').innerHTML=`<span>💡</span>Pista (${G.hintsLeft})`;$('#sdHint').disabled=!G.hintsLeft||G.done;$('#sdUndo').disabled=!G.hist.length||G.done;
  const filled=G.cur.filter((v,i)=>v&&v===G.sol[i]).length,givens=G.puz.filter(Boolean).length;
  S.bar.style.width=((filled-givens)/(81-givens)*100)+'%';
  S.sub.textContent=`${L.mode==='facil'?'Fácil':'Difícil'} · ${G.err} ${G.err===1?'error':'errores'} · ${fmtSecs(G.time)}`;
}
function select(i){if(!G||G.done)return;G.sel=i;SFX.tick();paint();}

/* ---------- jugadas ---------- */
function put(v){
  if(!G||G.done||G.sel<0)return;const i=G.sel;if(G.puz[i]||G.rev.has(i)||(G.cur[i]&&G.cur[i]===G.sol[i]))return;
  if(G.noteMode){const ns=G.notes[i]||[];G.hist.push({i,v:G.cur[i],n:ns.slice()});G.notes[i]=ns.includes(v)?ns.filter(x=>x!==v):[...ns,v].sort();SFX.tick();paint();persist();return;}
  G.hist.push({i,v:G.cur[i],n:(G.notes[i]||[]).slice()});G.cur[i]=v;G.notes[i]=[];
  if(v!==G.sol[i]){G.err++;SFX.miss();vibrate(30);const d=gridEl.children[i];d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');}
  else{SFX.pick();// limpiar esa nota en las casillas vecinas
    peers[i].forEach(p=>{if(G.notes[p])G.notes[p]=G.notes[p].filter(x=>x!==v);});checkGroups(i);}
  paint();persist();if(G.cur.every((x,k)=>x===G.sol[k]))win();
}
function checkGroups(i){const r=Math.floor(i/9),c=i%9,br=r-r%3,bc=c-c%3;
  const groups=[[...Array(9)].map((_,k)=>r*9+k),[...Array(9)].map((_,k)=>k*9+c),[...Array(9)].map((_,k)=>(br+Math.floor(k/3))*9+bc+k%3)];
  let any=false;groups.forEach(gr=>{if(gr.every(k=>G.cur[k]===G.sol[k])){any=true;gr.forEach((k,j)=>{const d=gridEl.children[k];setTimeout(()=>{d.classList.remove('flash');void d.offsetWidth;d.classList.add('flash');},j*35);});}});
  if(any){G.streak++;SFX.place(Math.min(G.streak,6),1);const d=gridEl.children[i].getBoundingClientRect();burst(d.left+d.width/2,d.top+d.height/2,16,false);if(G.streak%2===0)S.toast(cheer(),'');}
}
function erase(){if(!G||G.done||G.sel<0)return;const i=G.sel;if(G.puz[i]||G.rev.has(i)||(G.cur[i]&&G.cur[i]===G.sol[i]))return;
  G.hist.push({i,v:G.cur[i],n:(G.notes[i]||[]).slice()});G.cur[i]=0;G.notes[i]=[];SFX.drop();paint();persist();}
function undo(){if(!G||G.done||!G.hist.length)return;const h=G.hist.pop();G.cur[h.i]=h.v;G.notes[h.i]=h.n;G.sel=h.i;SFX.drop();paint();persist();}
function hint(){if(!G||G.done||!G.hintsLeft)return;let i=G.sel;
  if(i<0||G.cur[i]===G.sol[i]){const e=[...Array(81).keys()].filter(k=>G.cur[k]!==G.sol[k]);if(!e.length)return;i=e[Math.floor(Math.random()*e.length)];}
  G.cur[i]=G.sol[i];G.notes[i]=[];G.rev.add(i);G.hintsLeft--;G.hints++;G.sel=i;SFX.hint();checkGroups(i);paint();persist();if(G.cur.every((x,k)=>x===G.sol[k]))win();}
$('#sdErase').onclick=erase;$('#sdUndo').onclick=undo;$('#sdHint').onclick=hint;$('#sdNotes').onclick=()=>{if(!G)return;G.noteMode=!G.noteMode;SFX.tick();paint();};
document.addEventListener('keydown',e=>{if(!G||$('#sd-game').classList.contains('hidden')||modalOpen())return;
  if(/^[1-9]$/.test(e.key)){e.preventDefault();put(+e.key);}
  else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0'){e.preventDefault();erase();}
  else if(e.key==='n'||e.key==='N'){G.noteMode=!G.noteMode;paint();}
  else if(e.key.startsWith('Arrow')){e.preventDefault();let i=G.sel<0?40:G.sel;const r=Math.floor(i/9),c=i%9;
    const [nr,nc]={ArrowUp:[r-1,c],ArrowDown:[r+1,c],ArrowLeft:[r,c-1],ArrowRight:[r,c+1]}[e.key];if(nr>=0&&nr<9&&nc>=0&&nc<9)select(nr*9+nc);}});

/* ---------- partida ---------- */
function startTimer(){stopTimer();timer=setInterval(()=>{if(!G||G.done||document.hidden||$('#modal').classList.contains('show'))return;G.time++;paint();if(G.time%10===0)persist();},1000);}
function stopTimer(){if(timer)clearInterval(timer);timer=null;}
function persist(){if(!G||G.done)return;L.setCur(G.n,{c:G.cur.join(''),no:G.notes.map(x=>(x||[]).join('')),rv:[...G.rev],e:G.err,h:G.hints,hl:G.hintsLeft,t:G.time});}
function start(n,md){
  S.sub.textContent='Armando el tablero…';
  setTimeout(()=>{
    const {sol,puz}=generate(md,n),sv=L.getCur(n);
    G={n,sol,puz,cur:sv?[...sv.c].map(Number):puz.slice(),notes:sv?sv.no.map(s=>[...s].map(Number)):Array(81).fill(null).map(()=>[]),
      rev:new Set(sv?sv.rv:[]),err:sv?sv.e:0,hints:sv?sv.h:0,hintsLeft:sv?sv.hl:(md==='facil'?3:2),time:sv?sv.t:0,sel:-1,noteMode:false,hist:[],streak:0,done:false};
    render();startTimer();requestAnimationFrame(layout);
    L.tutorial(`<h2>Sudoku</h2><p>Completá la grilla para que cada fila, cada columna y cada cuadrado de 3×3 tenga los números del 1 al 9 sin repetir.</p><p>Tocá una casilla y elegí el número abajo. Con <b>✏️ Notas</b> anotás candidatos chiquitos.</p><p>Los errores se marcan en rojo. 3 estrellas sin errores ni pistas.</p>`);
  },30);
}
function win(){
  G.done=true;stopTimer();const bad=G.err+G.hints,st=bad===0?3:bad<=2?2:1,P=L.P();if(!P.best[G.n]||G.time<P.best[G.n])P.best[G.n]=G.time;paint();
  L.win(G.n,st,`<div class="res"><div><b>${fmtSecs(G.time)}</b><small>tiempo</small></div><div><b>${G.err}</b><small>errores</small></div><div><b>${G.hints}</b><small>pistas</small></div></div>`,'3 estrellas sin errores ni pistas · 2 con hasta dos');
}
window.addEventListener('resize',()=>{if(G)layout();});

EXTRA_GAMES.push({id:'sudoku',name:'Sudoku',desc:'Del 1 al 9 sin repetir',mod:()=>Sudoku,
  art:()=>{const v='5 3 · · 7 · 6 · · 1 9 5 · 9 8 · · 6'.split(' ');return`<div class="art-sd"><div class="g">${v.map(x=>`<i>${x==='·'?'':x}</i>`).join('')}</div></div>`;},
  sub:m=>doneSub(m,'sudoku resuelto','sudokus resueltos')});
return{home:L.home,leave:L.leave,start:L.start,stars:L.stars,maxStars:L.maxStars,next:L.next,summary:L.summary};
})();
