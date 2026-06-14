// ui.js — отрисовка экрана настроек (команды, категории, чипы)

/* =================== SETUP RENDER =================== */
function renderTeams(){
  const box=$('teamsList'); box.innerHTML='';
  state.teams.forEach((t,i)=>{
    const color=TEAM_COLORS[i%TEAM_COLORS.length];
    const row=document.createElement('div'); row.className='team-row';
    row.innerHTML=`<span class="swatch" style="background:${color}"></span>
      <input type="text" value="${t.name.replace(/"/g,'&quot;')}" maxlength="18" placeholder="Команда ${i+1}">
      ${state.teams.length>2?'<button class="rm" aria-label="Удалить">×</button>':''}`;
    row.querySelector('input').addEventListener('input',e=>{state.teams[i].name=e.target.value;});
    const rm=row.querySelector('.rm');
    if(rm) rm.addEventListener('click',()=>{state.teams.splice(i,1);renderTeams();validate();});
    box.appendChild(row);
  });
}
function renderCats(){
  const box=$('catChips'); box.innerHTML='';
  Object.entries(CATS).forEach(([k,v])=>{
    const c=document.createElement('button');
    c.className='chip'+(state.cats.has(k)?' on':'');
    c.innerHTML=`<span class="ico">${v.ico}</span>${v.label}`;
    c.addEventListener('click',()=>{state.cats.has(k)?state.cats.delete(k):state.cats.add(k);c.classList.toggle('on');validate();});
    box.appendChild(c);
  });
}
function renderLevels(){
  const box=$('lvlChips'); box.innerHTML='';
  for(let l=1;l<=6;l++){
    const meta=LEVELS[l];
    const c=document.createElement('button');
    c.className='lvl'+(state.levels.has(l)?' on':'');
    c.style.setProperty('--lc',meta.c);
    c.innerHTML=`<div class="n">${l}</div><span class="t">${meta.t}</span>`;
    c.addEventListener('click',()=>{state.levels.has(l)?state.levels.delete(l):state.levels.add(l);c.classList.toggle('on');validate();});
    box.appendChild(c);
  }
}
function renderTimerChips(){
  const box=$('timerChips'); box.innerHTML='';
  TIMER_OPTS.forEach(s=>{
    const c=document.createElement('button');
    c.className='chip'+((!state.timerCustom && state.timer===s)?' on':'');
    c.textContent=s+' сек';
    c.addEventListener('click',()=>{state.timerCustom=false;state.timer=s;$('timerInput').style.display='none';renderTimerChips();});
    box.appendChild(c);
  });
  const cc=document.createElement('button');
  cc.className='chip'+(state.timerCustom?' on':'');
  cc.innerHTML='<span class="ico">⌨️</span>Своё';
  cc.addEventListener('click',()=>{state.timerCustom=true;const inp=$('timerInput');if(!TIMER_OPTS.includes(state.timer))inp.value=state.timer;else{state.timer=75;inp.value=75;}inp.style.display='block';inp.focus();renderTimerChips();});
  box.appendChild(cc);
}
function renderTargetChips(){
  const box=$('targetChips'); box.innerHTML='';
  TARGET_OPTS.forEach(s=>{
    const c=document.createElement('button');
    c.className='chip'+((!state.targetCustom && state.target===s)?' on':'');
    c.textContent=s===0?'Без лимита':s+' очков';
    c.addEventListener('click',()=>{state.targetCustom=false;state.target=s;$('targetInput').style.display='none';renderTargetChips();});
    box.appendChild(c);
  });
  const cc=document.createElement('button');
  cc.className='chip'+(state.targetCustom?' on':'');
  cc.innerHTML='<span class="ico">⌨️</span>Своё';
  cc.addEventListener('click',()=>{state.targetCustom=true;const inp=$('targetInput');if(state.target<5)state.target=40;inp.value=state.target;inp.style.display='block';inp.focus();renderTargetChips();});
  box.appendChild(cc);
}
function activeLevelCount(){
  let n=0; for(const L of state.levels){ if(WORDS.some(x=>x.l===L && state.cats.has(x.c))) n++; } return n;
}
function validate(){
  const okCats=state.cats.size>0, okLvl=state.levels.size>0, okTeams=state.teams.length>=2;
  const cards=activeLevelCount();
  const ok=okCats&&okLvl&&okTeams&&cards>0;
  $('startBtn').disabled=!ok;
  let msg='';
  if(!okTeams) msg='Нужно минимум 2 команды';
  else if(!okCats) msg='Выберите хотя бы одну категорию';
  else if(!okLvl) msg='Выберите хотя бы один уровень сложности';
  else { const total=WORDS.filter(x=>state.cats.has(x.c)&&state.levels.has(x.l)).length;
         msg=`${cards} ${plural(cards,'слово','слова','слов')} в списке · колода ${total}`; }
  $('setupNote').textContent=msg;
}
