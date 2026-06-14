// game.js — колоды слов и вся игровая логика хода

/* =================== DECKS =================== */
function buildDecks(){
  state.decks={};
  for(let L=1;L<=6;L++){
    if(!state.levels.has(L)) continue;
    const arr=shuffle(WORDS.filter(x=>x.l===L && state.cats.has(x.c)));
    if(arr.length) state.decks[L]={arr,idx:0};
  }
  state.activeLevels=Object.keys(state.decks).map(Number).sort((a,b)=>a-b);
}
function drawWord(L){
  const d=state.decks[L]; if(!d) return null;
  if(d.idx>=d.arr.length){ d.arr=shuffle(d.arr); d.idx=0; }
  return d.arr[d.idx++];
}

/* =================== GAME FLOW =================== */
function startReady(){
  $('readyTeam').textContent=state.teams[state.current].name;
  $('readyTeam').style.color=TEAM_COLORS[state.current%TEAM_COLORS.length];
  show('ready');
}
function showSelect(){
  $('selectView').style.display='flex'; $('showView').style.display='none';
  $('ringWrap').classList.add('paused');
  $('selHint').textContent = 'Выбери одно слово — пойдёт таймер, и это весь твой раунд';
}
function showShow(){ $('selectView').style.display='none'; $('showView').style.display='flex'; $('ringWrap').classList.remove('paused'); }
function renderOptions(animateAll){
  const box=$('optionsList'); box.innerHTML='';
  state.options.forEach((o,i)=>{
    const meta=LEVELS[o.L];
    const c=document.createElement('button');
    c.className='opt'; c.style.setProperty('--lc',meta.c);
    c.innerHTML=`<span class="badge">+${o.L}</span><span class="ow">${o.word.w}</span><span class="oc">${CATS[o.word.c].ico}</span>`;
    c.addEventListener('click',()=>selectWord(i));
    if(animateAll){ c.style.animation='fade .3s ease both'; c.style.animationDelay=(i*0.035)+'s'; }
    box.appendChild(c);
  });
}
function selectWord(i){
  const o=state.options[i], meta=LEVELS[o.L];
  state.activeIdx=i; state.activeWord=o;
  $('showCard').style.setProperty('--heat',meta.c);
  $('showWord').textContent=o.word.w;
  $('showCat').querySelector('.ico').textContent=CATS[o.word.c].ico;
  $('showCat').querySelector('.ct').textContent=CATS[o.word.c].label;
  $('showBadge').textContent=`+${o.L} ${plural(o.L,'очко','очка','очков')}`;
  $('yesBtn').textContent=`Угадал +${o.L}`;
  const card=$('showCard'); card.style.animation='none'; void card.offsetWidth; card.style.animation='';
  showShow();
  state.started=true; state.running=true; state.anchor=Date.now();
  $('ringWrap').classList.remove('low');
  cancelAnimationFrame(state.raf); state.raf=requestAnimationFrame(tick);
}
function judge(correct){
  let remain=state.timeLeftMs;
  if(state.running){ remain -= (Date.now()-state.anchor); state.timeLeftMs=remain; state.running=false; cancelAnimationFrame(state.raf); }
  state.lastRemainMs=remain;
  state.lastElapsedMs=state.timer*1000-remain;
  const o=state.activeWord, cur=state.current;
  if(correct){ state.teams[cur].score+=o.L; state.turnScore+=o.L; state.log.push({type:'hit',w:o.word.w,l:o.L}); floatPoints(o.L); if(navigator.vibrate) navigator.vibrate(18); }
  else { state.log.push({type:'miss',w:o.word.w,l:o.L}); if(navigator.vibrate) navigator.vibrate(12); }
  state.lastGuessed=correct;
  $('playScore').textContent=state.teams[cur].score;
  endTurn('done');
}
function refreshOptions(){
  const cur=state.current, before=state.teams[cur].score;
  state.teams[cur].score=Math.max(0,before-1);
  state.turnScore+=(state.teams[cur].score-before);
  state.refreshes++; state.log.push({type:'refresh'});
  $('playScore').textContent=state.teams[cur].score;
  state.options.forEach(o=>o.word=drawWord(o.L));
  renderOptions(true);
  if(navigator.vibrate) navigator.vibrate(30);
}
function setRing(ms){
  const total=state.timer*1000, frac=Math.max(0,Math.min(1,1-ms/total));
  $('ringFg').setAttribute('stroke-dashoffset',(frac*CIRC).toFixed(1));
  const sec=Math.ceil(ms/1000);
  $('ringNum').textContent = sec<0 ? ('-'+Math.abs(sec)) : String(sec);
  const wrap=$('ringWrap');
  if(ms<=0){ wrap.classList.add('low'); wrap.classList.add('over'); }
  else { wrap.classList.remove('over'); if(ms<=10000 && state.running) wrap.classList.add('low'); else wrap.classList.remove('low'); }
}
function startTurn(){
  const i=state.current, color=TEAM_COLORS[i%TEAM_COLORS.length];
  $('playTeam').querySelector('.swatch').style.background=color;
  $('playTeam').querySelector('.nm').textContent=state.teams[i].name;
  $('playScore').textContent=state.teams[i].score;
  state.turnScore=0; state.refreshes=0; state.log=[];
  state.timeLeftMs=state.timer*1000; state.started=false; state.running=false; state.activeIdx=-1; state.activeWord=null; state.lastGuessed=null;
  state.options=state.activeLevels.map(L=>({L, word:drawWord(L)}));
  renderOptions(true);
  $('ringFg').setAttribute('stroke-dasharray',CIRC);
  setRing(state.timeLeftMs);
  showSelect();
  show('play');
  cancelAnimationFrame(state.raf);
}
function tick(){
  if(!state.running) return;
  const remain=state.timeLeftMs-(Date.now()-state.anchor);
  setRing(remain);                 // на нуле не останавливаемся — время уходит в минус
  state.raf=requestAnimationFrame(tick);
}
function floatPoints(n){
  const f=document.createElement('div'); f.className='float-pts'; f.textContent='+'+n;
  $('play').appendChild(f); void f.offsetWidth; f.classList.add('run');
  setTimeout(()=>f.remove(),1000);
}
function endTurn(reason){
  cancelAnimationFrame(state.raf); state.running=false;
  if(navigator.vibrate) navigator.vibrate([60,40,60]);
  const guessed = state.lastGuessed===true;
  $('teKicker').textContent = guessed ? 'Угадали!' : 'Не угадали';
  $('teTeam').textContent=state.teams[state.current].name;
  $('teTeam').style.color=TEAM_COLORS[state.current%TEAM_COLORS.length];
  const tw=$('teWord');
  if(state.activeWord){ tw.textContent=state.activeWord.word.w; tw.style.setProperty('--heat',LEVELS[state.activeWord.L].c); tw.style.display=''; }
  else { tw.style.display='none'; }
  const g=$('teGain');
  if(guessed){ const p=state.activeWord.L; g.className='te-gain'; g.innerHTML=`+${p}<small>${plural(p,'очко','очка','очков')} команде</small>`; }
  else { g.className='te-gain zero'; g.innerHTML=`+0<small>очков за раунд</small>`; }
  const tt=$('teTime');
  if(tt){
    if(guessed){
      const secs=Math.max(0,Math.round((state.lastElapsedMs||0)/1000));
      if((state.lastRemainMs||0)>=0){ tt.className='te-time'; tt.textContent='⏱ за '+secs+' сек'; }
      else { const over=Math.round(-state.lastRemainMs/1000); tt.className='te-time over'; tt.textContent='⏱ за '+secs+' сек · сверх лимита '+over+' сек'; }
      tt.style.display='';
    } else { tt.style.display='none'; }
  }
  renderStandings();
  state.gameOver = state.target>0 && state.teams.some(t=>t.score>=state.target);
  $('nextBtn').textContent = state.gameOver ? 'Смотреть результаты →' : 'Передать ход →';
  $('finishBtn').style.display = state.gameOver ? 'none' : '';
  show('turnend');
}
function renderStandings(){
  const box=$('standings'); box.innerHTML='';
  state.teams.forEach((t,i)=>{
    const s=document.createElement('span'); s.className='stand';
    s.innerHTML=`<span class="swatch" style="background:${TEAM_COLORS[i%TEAM_COLORS.length]}"></span>${t.name} <b>${t.score}</b>`;
    box.appendChild(s);
  });
}
function renderLog(){
  const box=$('roundLog'); box.innerHTML='';
  if(!state.log.length){
    box.innerHTML='<div style="text-align:center;color:var(--ink-faint);font-size:14px;padding:20px 0">В этом раунде ничего не отметили</div>';
    return;
  }
  state.log.forEach(e=>{
    const r=document.createElement('div');
    if(e.type==='refresh'){
      r.className='logrow miss';
      r.innerHTML=`<span class="mk">↻</span><span class="lw">Поменяли слова</span><span class="lp">−1</span>`;
    } else if(e.type==='miss'){
      r.className='logrow miss';
      r.innerHTML=`<span class="mk">✗</span><span class="lw">${e.w}</span><span class="lp">не угадал</span>`;
    } else {
      r.className='logrow hit';
      r.innerHTML=`<span class="mk">✓</span><span class="lw">${e.w}</span><span class="lp">+${e.l}</span>`;
    }
    box.appendChild(r);
  });
}
function nextTeam(){
  if(state.gameOver){ results(); return; }
  state.current=(state.current+1)%state.teams.length;
  startReady();
}
function results(){
  cancelAnimationFrame(state.raf);
  const order=state.teams.map((t,i)=>({...t,color:TEAM_COLORS[i%TEAM_COLORS.length]})).sort((a,b)=>b.score-a.score);
  const top=order[0].score, winners=order.filter(t=>t.score===top);
  $('winName').textContent = winners.length>1 ? 'Ничья!' : order[0].name;
  $('winName').style.color = winners.length>1 ? 'var(--ink)' : order[0].color;
  const board=$('board'); board.innerHTML=''; const medals=['🥇','🥈','🥉'];
  order.forEach((t,i)=>{
    const isTop=t.score===top, r=document.createElement('div'); r.className='brow'+(isTop?' top':'');
    const lead = i<3 ? `<span class="medal">${medals[i]}</span>` : `<span class="rank">${i+1}</span>`;
    r.innerHTML=`${lead}<span class="nm"><span class="swatch" style="background:${t.color}"></span>${t.name}</span><span class="pts">${t.score}</span>`;
    board.appendChild(r);
  });
  show('results'); if(top>0) confetti();
}
