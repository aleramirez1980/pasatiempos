/* =========================================================
   Pasatiempos · Juego 3: Palabra del día (adiviná la palabra de 5 letras)
   ========================================================= */
const Palabra=(()=>{
const ROWS=6,LEN=5,START=Date.UTC(2026,10,19);
const KEYS=['qwertyuiop','asdfghjklñ','↵zxcvbnm⌫'];
const WIN_MSG=['¡Genio!','¡Magnífico!','¡Impresionante!','¡Muy bien!','¡Bien!','¡Uf, por poco!'];
let PW=store.get('pt_palabra',null)||{stats:{played:0,wins:0,streak:0,maxStreak:0,dist:[0,0,0,0,0,0],lastWin:null},days:{},stars:{},prac:{played:0,wins:0},cur:null,tut:false};
const save=()=>store.set('pt_palabra',PW);
let S=null,mode='dia',busy=false;
const boardEl=$('#pwBoard'),wrap=$('#pwWrap'),keysEl=$('#pwKeys');

/* ---------- fechas ---------- */
function dateKey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function dayNum(d){d=d||new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-START)/864e5);}
function yesterdayKey(){const d=new Date();d.setDate(d.getDate()-1);return dateKey(d);}
const todayAnswer=()=>{const L=PW_ANSWERS.length,i=((dayNum()%L)+L)%L;return PW_ANSWERS[i];};
function niceDate(){return new Date().toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});}
function curStreak(){const s=PW.stats;return(s.lastWin===dateKey()||s.lastWin===yesterdayKey())?s.streak:0;}

/* ---------- lógica ---------- */
function score(g,a){const r=Array(LEN).fill('n'),cnt={};
  for(let i=0;i<LEN;i++){if(g[i]===a[i])r[i]='g';else cnt[a[i]]=(cnt[a[i]]||0)+1;}
  for(let i=0;i<LEN;i++)if(r[i]!=='g'&&cnt[g[i]]){r[i]='y';cnt[g[i]]--;}return r;}
function loadState(){
  if(mode==='dia'){const k=dateKey(),d=PW.days[k]||{g:[],done:false,won:false};S={mode,key:k,ans:todayAnswer(),g:d.g.slice(),done:d.done,won:d.won,typing:''};}
  else{if(!PW.cur||!PW.cur.ans)PW.cur={ans:PW_ANSWERS[Math.floor(Math.random()*PW_ANSWERS.length)],g:[],done:false,won:false};
    const c=PW.cur;S={mode,ans:c.ans,g:c.g.slice(),done:c.done,won:c.won,typing:''};}
}
function persist(){
  if(S.mode==='dia')PW.days[S.key]={g:S.g,done:S.done,won:S.won};else PW.cur={ans:S.ans,g:S.g,done:S.done,won:S.won};
  // guarda solo los últimos 60 días
  const ks=Object.keys(PW.days).sort();while(ks.length>60)delete PW.days[ks.shift()];save();
}

/* ---------- dibujo ---------- */
function render(){
  boardEl.innerHTML='';
  for(let r=0;r<ROWS;r++){const row=document.createElement('div');row.className='pwrow';
    for(let c=0;c<LEN;c++){const t=document.createElement('div');t.className='pwt';row.appendChild(t);}boardEl.appendChild(row);}
  S.g.forEach((w,r)=>{const sc=score(w,S.ans);[...w].forEach((ch,c)=>{const t=tile(r,c);t.textContent=ch;t.classList.add(sc[c]);});});
  buildKeys();paintKeys();layout();
  $('#pwSub').textContent=S.mode==='dia'?`#${dayNum()+1} · ${niceDate()}`:'Práctica libre · no afecta tu racha';
  $('#pwMsg').innerHTML='';if(S.done)showEnd(false);
}
const tile=(r,c)=>boardEl.children[r].children[c];
function buildKeys(){
  keysEl.innerHTML='';
  KEYS.forEach(rw=>{const row=document.createElement('div');row.className='pwkr';
    [...rw].forEach(k=>{const b=document.createElement('button');b.className='pwk'+(k==='↵'||k==='⌫'?' wide':'');b.dataset.k=k;
      b.textContent=k==='↵'?'ENVIAR':k==='⌫'?'⌫':k;b.addEventListener('click',()=>press(k));row.appendChild(b);});keysEl.appendChild(row);});
}
function paintKeys(){
  const best={},rank={n:1,y:2,g:3};
  S.g.forEach(w=>{const sc=score(w,S.ans);[...w].forEach((ch,i)=>{if(!best[ch]||rank[sc[i]]>rank[best[ch]])best[ch]=sc[i];});});
  keysEl.querySelectorAll('.pwk').forEach(b=>{b.classList.remove('g','y','n');const s=best[b.dataset.k];if(s)b.classList.add(s);});
}
function layout(){
  if(!S)return;const W=wrap.clientWidth-16,H=wrap.clientHeight-12,g=6;
  const t=Math.max(30,Math.floor(Math.min((W-g*(LEN-1))/LEN,(H-g*(ROWS-1))/ROWS,66)));boardEl.style.setProperty('--t',t+'px');
}
function drawTyping(){const r=S.g.length;if(r>=ROWS)return;for(let c=0;c<LEN;c++){const t=tile(r,c),ch=S.typing[c]||'';t.textContent=ch;t.classList.toggle('fill',!!ch);}}
function msg(text,sub){const r=boardEl.getBoundingClientRect(),wr=wrap.getBoundingClientRect();toast($('#pwToast'),wrap,text,sub,wr.width/2,r.top-wr.top+r.height*.38);}

/* ---------- entrada ---------- */
function press(k){
  if(!S||S.done||busy||$('#pw-game').classList.contains('hidden')||modalOpen())return;
  if(k==='⌫'){S.typing=S.typing.slice(0,-1);drawTyping();return;}
  if(k==='↵'){submit();return;}
  if(S.typing.length>=LEN)return;
  S.typing+=k;drawTyping();const t=tile(S.g.length,S.typing.length-1);t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');SFX.tick();
}
function shakeRow(){const row=boardEl.children[S.g.length];row.classList.remove('shake');void row.offsetWidth;row.classList.add('shake');SFX.miss();}
function submit(){
  const w=S.typing;
  if(w.length<LEN){shakeRow();msg('Faltan letras');return;}
  if(!PW_VALID.has(w)){shakeRow();msg('No está en la lista');return;}
  const r=S.g.length,sc=score(w,S.ans);S.g.push(w);S.typing='';busy=true;
  const won=w===S.ans,lost=!won&&S.g.length>=ROWS;
  if(won||lost){S.done=true;S.won=won;finishStats(won);}
  persist();
  sc.forEach((s,c)=>setTimeout(()=>{const t=tile(r,c);t.classList.add('flip');SFX.flip();
    setTimeout(()=>{t.classList.remove('fill');t.classList.add(s);},250);},c*280));
  setTimeout(()=>{busy=false;paintKeys();
    if(won){[...boardEl.children[r].children].forEach((t,i)=>setTimeout(()=>{t.classList.add('bounce');},i*90));
      SFX.win();confetti();vibrate([20,40,20]);burstEl(boardEl.children[r],true);msg(WIN_MSG[r],S.mode==='dia'&&curStreak()>1?`racha de ${curStreak()} días`:'');
      setTimeout(()=>showEnd(true),1700);}
    else if(lost){msg(S.ans.toUpperCase(),'era la palabra');setTimeout(()=>showEnd(true),1700);}
    else{const g=sc.filter(x=>x==='g').length;if(g>=3)msg(g===4?'¡Casi!':'¡Vas bien!');}
  },LEN*280+320);
}
document.addEventListener('keydown',e=>{
  if($('#pw-game').classList.contains('hidden')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='enter'){e.preventDefault();press('↵');}else if(k==='backspace'){e.preventDefault();press('⌫');}
  else if(/^[a-zñ]$/.test(k))press(k);
});

/* ---------- estadísticas y resultado ---------- */
function finishStats(won){
  if(S.mode==='practica'){PW.prac.played++;if(won)PW.prac.wins++;return;}
  const s=PW.stats,k=S.key;s.played++;
  if(won){s.wins++;s.dist[S.g.length-1]++;s.streak=(s.lastWin===yesterdayKey()?s.streak:0)+1;s.lastWin=k;s.maxStreak=Math.max(s.maxStreak,s.streak);
    PW.stars[k]=S.g.length<=3?3:S.g.length<=5?2:1;}
  else s.streak=0;
}
function shareText(){
  const sq={g:'🟩',y:'🟨',n:'⬛'};
  return`Pasatiempos · Palabra del día #${dayNum()+1} ${S.won?S.g.length:'X'}/6\n`+S.g.map(w=>score(w,S.ans).map(x=>sq[x]).join('')).join('\n');
}
function untilMidnight(){const d=new Date(),m=new Date(d);m.setHours(24,0,0,0);const s=Math.floor((m-d)/1000);return`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min`;}
function statsHtml(){
  const s=PW.stats,mx=Math.max(1,...s.dist),pct=s.played?Math.round(s.wins/s.played*100):0;
  const bars=s.dist.map((v,i)=>`<div class="pwbar"><span>${i+1}</span><i style="width:${Math.max(8,v/mx*100)}%" class="${S&&S.mode==='dia'&&S.won&&S.g.length===i+1?'hl':''}">${v}</i></div>`).join('');
  return`<div class="res"><div><b>${s.played}</b><small>jugadas</small></div><div><b>${pct}%</b><small>ganadas</small></div><div><b>${curStreak()}</b><small>racha</small></div><div><b>${s.maxStreak}</b><small>mejor racha</small></div></div>
    <p style="margin:12px 0 6px;font-weight:600">Intentos para ganar</p><div class="pwdist">${bars}</div>`;
}
function showEnd(fromPlay){
  if(S.mode==='practica'){
    $('#pwMsg').innerHTML=`<button class="btn pri" id="pwNext">Otra palabra →</button>`;$('#pwNext').onclick=()=>{PW.cur=null;loadState();render();};
    if(fromPlay)modal(`<h2>${S.won?'¡Adivinaste!':'Esta vez no'}</h2><p>La palabra era <b>${S.ans.toUpperCase()}</b>.</p><p style="color:var(--mute);font-size:12px">En práctica llevás ${PW.prac.wins} ganadas de ${PW.prac.played}.</p>`,
      [{label:'Otra palabra',cls:'pri',fn:()=>{PW.cur=null;loadState();render();}},{label:'Cerrar',cls:'ghost'}]);
    return;}
  $('#pwMsg').innerHTML=`<button class="btn" id="pwRes">Ver resultado</button><button class="btn pri" id="pwPrac">Jugar práctica</button>`;
  $('#pwRes').onclick=()=>showEnd(true);$('#pwPrac').onclick=()=>setMode('practica');
  if(!fromPlay)return;
  const st=PW.stars[S.key]||0;
  modal(`<h2>${S.won?'¡Palabra adivinada!':'¡Casi!'}</h2>${S.won?`<div class="stars">${starsHtml(st)}</div>`:`<p>La palabra era <b>${S.ans.toUpperCase()}</b>.</p>`}
    ${statsHtml()}<p style="color:var(--mute);font-size:12px;margin-top:12px">Nueva palabra en ${untilMidnight()}</p>`,
    [{label:'Compartir resultado',cls:'pri',fn:share},{label:'Jugar práctica',fn:()=>setMode('practica')},{label:'Cerrar',cls:'ghost'}]);
}
function share(){
  const t=shareText(),ok=()=>msg('¡Copiado!','pegalo donde quieras');
  try{navigator.clipboard.writeText(t).then(ok,()=>fallback(t));}catch(e){fallback(t);}
  function fallback(t){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok();}catch(_){msg('No se pudo copiar');}a.remove();}
}
function help(){
  const ex=(w,s)=>`<div class="pwex">${[...w].map((c,i)=>`<span class="pwt ${s[i]||''}">${c}</span>`).join('')}</div>`;
  modal(`<h2>Cómo se juega</h2><p>Adiviná la palabra de <b>5 letras</b> en 6 intentos. Cada intento tiene que ser una palabra válida. Los acentos no cuentan.</p>
    ${ex('gatos',['g'])}<p><b>G</b> está en la palabra y en el lugar correcto.</p>
    ${ex('pluma',['','','y'])}<p><b>U</b> está en la palabra pero en otro lugar.</p>
    ${ex('nieve',['','','','n'])}<p><b>V</b> no está en la palabra.</p>
    <p>Hay una palabra nueva cada día, igual para todos. En <b>Práctica</b> podés jugar todas las que quieras.</p>`,[{label:'¡A jugar!',cls:'pri'}]);
}

/* ---------- modos y navegación ---------- */
function setMode(m){mode=m;document.querySelectorAll('#pwSeg button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));closeModal();loadState();render();}
document.querySelectorAll('#pwSeg button').forEach(b=>b.addEventListener('click',()=>{SFX.select();setMode(b.dataset.m);}));
$('#pwHelp').onclick=help;
$('#pwStatsBtn').onclick=()=>modal(`<h2>Tus estadísticas</h2>${statsHtml()}<p style="color:var(--mute);font-size:12px;margin-top:12px">Práctica: ${PW.prac.wins} ganadas de ${PW.prac.played}</p>`,[{label:'Cerrar',cls:'pri'}]);
window.addEventListener('resize',()=>{if(S&&!$('#pw-game').classList.contains('hidden'))layout();});

return{
  home(){showScreen('pw-game');loadState();render();if(!PW.tut){PW.tut=true;save();help();}},
  leave(){},
  stars(){let t=0;for(const k in PW.stars)t+=PW.stars[k];return t;},
  next(){return null;},
  todayDone(){const d=PW.days[dateKey()];return!!(d&&d.done);},
  summary(){const s=PW.stats,d=PW.days[dateKey()];
    return{streak:curStreak(),best:s.maxStreak,wins:s.wins,played:s.played,today:d&&d.done?(d.won?'won':'lost'):'pending'};}
};
})();
