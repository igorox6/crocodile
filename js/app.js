// app.js — обработчики кнопок, клавиатура и запуск

/* =================== WIRING =================== */
$('addTeam').addEventListener('click',()=>{
  if(state.teams.length>=8) return;
  state.teams.push({name:'Команда '+(state.teams.length+1),score:0});
  renderTeams(); validate();
});
function beginGame(){
  state.teams.forEach((t,i)=>{ if(!t.name.trim()) t.name='Команда '+(i+1); t.score=0; });
  state.current=0; state.gameOver=false;
  buildDecks(); startReady();
}
$('startBtn').addEventListener('click',beginGame);
$('goBtn').addEventListener('click',startTurn);
$('backSetup').addEventListener('click',()=>{renderTeams();show('setup');});
$('refreshBtn').addEventListener('click',refreshOptions);
$('stopBtn').addEventListener('click',()=>endTurn('manual'));
$('stopBtn2').addEventListener('click',()=>endTurn('manual'));
$('yesBtn').addEventListener('click',()=>judge(true));
$('noBtn').addEventListener('click',()=>judge(false));
$('nextBtn').addEventListener('click',nextTeam);
$('finishBtn').addEventListener('click',()=>{state.gameOver=true;results();});
$('againBtn').addEventListener('click',()=>{ state.teams.forEach(t=>t.score=0); state.current=0; state.gameOver=false; buildDecks(); startReady(); });
$('newBtn').addEventListener('click',()=>{renderTeams();show('setup');validate();});
$('timerInput').addEventListener('input',e=>{let v=parseInt(e.target.value,10);if(isNaN(v))return;v=Math.max(5,Math.min(900,v));state.timer=v;});
$('targetInput').addEventListener('input',e=>{let v=parseInt(e.target.value,10);if(isNaN(v))return;v=Math.max(5,Math.min(999,v));state.target=v;});

document.addEventListener('keydown',e=>{
  if(!$('play').classList.contains('active'))return;
  const showing=$('showView').style.display!=='none';
  if(showing){
    if(e.code==='Space'||e.code==='Enter'){e.preventDefault();judge(true);}
    else if(e.code==='ArrowRight'||e.code==='ArrowDown'||e.key==='Backspace'){e.preventDefault();judge(false);}
  } else {
    if(/^[1-6]$/.test(e.key)){ const L=+e.key, idx=state.options.findIndex(o=>o.L===L); if(idx>=0){e.preventDefault();selectWord(idx);} }
    else if(e.key==='r'||e.key==='R'){e.preventDefault();refreshOptions();}
  }
});

/* init */
renderTeams(); renderCats(); renderLevels(); renderTimerChips(); renderTargetChips(); validate();
