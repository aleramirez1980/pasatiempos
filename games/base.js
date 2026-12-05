/* =========================================================
   Pasatiempos · base común para los juegos nuevos
   - makeScreen: arma la pantalla de juego (cabecera, barra, cuerpo, herramientas)
   - makeLevelGame: menú de 100 niveles con Fácil/Difícil, progreso y estrellas
   - EXTRA_GAMES: cada juego se registra acá y app.js lo suma a la portada
   ========================================================= */
const EXTRA_GAMES=[];
function el(html){const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild;}
function mountScreen(node){const m=document.getElementById('modal');document.body.insertBefore(node,m);return node;}

function makeScreen(key,{right='',tools=''}={}){
  const s=mountScreen(el(`<div id="${key}-game" class="screen hidden xg">
    <div class="ghead"><button class="iconBtn" id="${key}Back" aria-label="Volver">‹</button>
      <div class="gtitle"><b id="${key}Title"></b><small id="${key}Sub"></small></div>${right}</div>
    <div class="gprog"><div class="mbar"><i id="${key}Bar"></i></div><button class="snd musBtn" aria-label="Música">🎵</button><button class="snd sfxBtn" aria-label="Sonidos">🔊</button></div>
    <div class="xbody" id="${key}Body"><div class="toast" id="${key}Toast"></div></div>
    <div class="tools xtools" id="${key}Tools">${tools}</div></div>`));
  const q=id=>document.getElementById(key+id);
  return{screen:s,back:q('Back'),title:q('Title'),sub:q('Sub'),bar:q('Bar'),body:q('Body'),tools:q('Tools'),toastEl:q('Toast'),
    toast(a,b){const r=this.body.getBoundingClientRect();toast(this.toastEl,this.body,a,b,r.width/2,r.height*.38);}};
}

function makeLevelGame(cfg){
  const key=cfg.key,MODES=Object.keys(cfg.modes),LEVELS=cfg.levels||100;
  const blank=()=>({unlocked:1,stars:{},best:{}});
  let S=store.get(cfg.store,null);
  if(!S||!S.m){S={mode:MODES[0],m:{},cur:{},tut:false};}
  MODES.forEach(md=>{if(!S.m[md])S.m[md]=blank();});if(!S.cur)S.cur={};if(!MODES.includes(S.mode))S.mode=MODES[0];
  const save=()=>store.set(cfg.store,S);
  const [l1,l2]=cfg.logo;
  const menu=mountScreen(el(`<div id="${key}-menu" class="screen scroll hidden">
    <div class="mhead">
      <div class="mtop"><div style="display:flex;align-items:center;gap:10px;min-width:0"><button class="iconBtn backBtn" onclick="go('')" aria-label="Volver a la portada">‹</button><div class="logo xlogo">${l1}<span>${l2}</span></div></div>
        <div class="sb"><button class="snd musBtn" aria-label="Música">🎵</button><button class="snd sfxBtn" aria-label="Sonidos">🔊</button></div></div>
      <div class="msub">${cfg.sub}</div>
      <div class="seg" id="${key}Seg"></div>
      <div class="stats"><div class="stat"><b id="${key}Done">0</b><small>${cfg.doneLabel||'niveles completos'}</small></div><div class="stat"><b id="${key}Stars">0</b><small>estrellas de ${LEVELS*3}</small></div></div>
      <div class="mbar"><i id="${key}SBar"></i></div>
      ${cfg.menuExtra||''}
    </div>
    <div class="grid" id="${key}Lv"></div>
    <div class="mfoot"><button id="${key}Reset">Borrar progreso</button></div>
  </div>`));
  const scr=makeScreen(key,{right:cfg.right||'',tools:cfg.tools||''});
  const api={S,save,scr,menu,LEVELS,MODES,
    get mode(){return S.mode;},P(md){return S.m[md||S.mode];},
    getCur(n,md){return S.cur[(md||S.mode)+n];},
    setCur(n,data,md){S.cur[(md||S.mode)+n]=data;const ks=Object.keys(S.cur);while(ks.length>20)delete S.cur[ks.shift()];save();},
    clearCur(n,md){delete S.cur[(md||S.mode)+n];save();},
    level:0,
    tutorial(html){if(S.tut)return;S.tut=true;save();modal(html,[{label:'¡A jugar!',cls:'pri'}]);},
    buildMenu(){
      const seg=document.getElementById(key+'Seg');seg.innerHTML='';
      MODES.forEach(md=>{const b=document.createElement('button'),d=Object.keys(S.m[md].stars).length;b.className=md===S.mode?'on':'';
        b.innerHTML=`${cfg.modes[md].name}<small>${cfg.modes[md].desc}${d?' · '+d+'✓':''}</small>`;
        b.onclick=()=>{S.mode=md;save();SFX.select();api.buildMenu();};seg.appendChild(b);});
      const P=api.P();let done=0,stars=0;for(let n=1;n<=LEVELS;n++)if(P.stars[n]){done++;stars+=P.stars[n];}
      document.getElementById(key+'Done').textContent=done;document.getElementById(key+'Stars').textContent=stars;
      document.getElementById(key+'SBar').style.width=(done/LEVELS*100)+'%';
      const next=(()=>{for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return -1;})();
      const grid=document.getElementById(key+'Lv');grid.innerHTML='';
      for(let n=1;n<=LEVELS;n++){const b=document.createElement('button');b.className='mlv sq xlv';
        if(n>P.unlocked){b.classList.add('locked');b.innerHTML=`<span class="num">${n}</span><span class="lk">🔒</span>`;
          b.onclick=()=>modal(`<h2>Nivel ${n} bloqueado</h2><p>Completá el nivel ${P.unlocked} en ${cfg.modes[S.mode].name} para seguir.</p>`,[{label:'Ok',cls:'pri'}]);}
        else{const st=P.stars[n]||0,prog=api.getCur(n);if(n===next)b.classList.add('cur');
          b.innerHTML=`<span class="num">${n}</span>${cfg.levelInfo?`<span class="xli">${cfg.levelInfo(S.mode,n)}</span>`:''}${st?`<span class="st">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`:prog?'<span class="st">en curso</span>':''}`;
          b.onclick=()=>api.start(n);}
        grid.appendChild(b);}
      if(cfg.onMenu)cfg.onMenu();
    },
    home(){if(cfg.onLeave)cfg.onLeave();api.level=0;closeModal();showScreen(key+'-menu');api.buildMenu();},
    start(n){closeModal();api.level=n;scr.toastEl.className='toast';scr.title.textContent=(cfg.titleFor?cfg.titleFor(n):'Nivel '+n);showScreen(key+'-game');cfg.onStart(n,S.mode);},
    // registra el resultado y muestra el cartel final
    win(n,st,resHtml,note){
      const md=S.mode,P=api.P();P.stars[n]=Math.max(P.stars[n]||0,st);P.unlocked=Math.max(P.unlocked,Math.min(LEVELS,n+1));
      api.clearCur(n);save();SFX.win();confetti();
      setTimeout(()=>{if(api.level!==n||S.mode!==md)return;const last=n===LEVELS;
        modal(`<h2>${cfg.winTitle||'¡Nivel completo!'}</h2><div class="stars">${starsHtml(st)}</div>${resHtml||''}${note?`<p style="color:var(--mute);font-size:12px">${note}</p>`:''}`,
          [...(!last?[{label:'Siguiente →',cls:'pri',fn:()=>api.start(n+1)}]:[]),{label:'Volver al menú',cls:last?'pri':'ghost',fn:api.home}]);},1000);
    },
    lose(n,html){SFX.miss();setTimeout(()=>{if(api.level!==n)return;modal(html,[{label:'Reintentar',cls:'pri',fn:()=>api.start(n)},{label:'Volver al menú',cls:'ghost',fn:api.home}]);},700);},
    stars(){let t=0;MODES.forEach(md=>{const s=S.m[md].stars;for(const k in s)t+=s[k];});return t;},
    maxStars:()=>MODES.length*LEVELS*3,
    next(){const P=api.P();for(let n=1;n<=P.unlocked;n++)if(!P.stars[n])return n;return LEVELS;},
    summary(){return MODES.map(md=>{const st=S.m[md].stars;let d=0,t=0;for(const k in st){d++;t+=st[k];}return{label:cfg.modes[md].name,done:d,total:LEVELS,stars:t};});},
    leave(){if(cfg.onLeave)cfg.onLeave();api.level=0;}
  };
  scr.back.onclick=()=>api.home();
  document.getElementById(key+'Reset').onclick=()=>modal(`<h2>¿Borrar progreso?</h2><p>Se pierden las estrellas y las partidas guardadas de ${cfg.name}.</p>`,
    [{label:'Borrar',cls:'pri',fn:()=>{MODES.forEach(md=>S.m[md]=blank());S.cur={};save();api.buildMenu();}},{label:'Cancelar',cls:'ghost'}]);
  return api;
}
// texto de "N niveles completos" para la portada
const doneSub=(m,one,many)=>{const n=m.summary().map(s=>s.done).reduce((a,b)=>a+b,0);return n===1?'1 '+one:`${n} ${many}`;};
const fmtSecs=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
