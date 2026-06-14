// sound.js — синтезированный звук + настройки громкости (Web Audio, без файлов)
(function(){
  // каналы громкости (каждый регулируется в настройках, 0 = выключен)
  const CH = {
    ui:     {label:'Кнопки',    icon:'👆', vol:0.5},
    timer:  {label:'Таймер',    icon:'⏱️', vol:0.6},
    correct:{label:'Угадал',    icon:'✅', vol:0.8},
    wrong:  {label:'Не угадал', icon:'❌', vol:0.7},
    win:    {label:'Победа',    icon:'🏆', vol:0.9},
  };
  let on = true;

  // загрузка сохранённых настроек (работает при запуске из файла/сервера)
  try{
    const s=JSON.parse(localStorage.getItem('croc.sound')||'null');
    if(s){ on = s.on!==false; if(s.vol) for(const k in CH){ if(typeof s.vol[k]==='number') CH[k].vol=s.vol[k]; } }
  }catch(e){}
  function save(){ try{ const vol={}; for(const k in CH) vol[k]=CH[k].vol; localStorage.setItem('croc.sound',JSON.stringify({on,vol})); }catch(e){} }

  // аудио-контекст (создаётся/возобновляется при первом клике)
  let actx=null, master=null;
  function ensureAudio(){
    try{
      if(!actx){ actx=new (window.AudioContext||window.webkitAudioContext)(); master=actx.createGain(); master.gain.value=0.9; master.connect(actx.destination); }
      if(actx.state==='suspended') actx.resume();
    }catch(e){ actx=null; }
  }
  function tone(freq,dur,type,vol,when,slideTo){
    if(!actx||vol<=0) return;
    const t=actx.currentTime+(when||0);
    const o=actx.createOscillator(), g=actx.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t+dur+0.03);
  }
  function amp(ch){ return on ? (CH[ch]?CH[ch].vol:0.5) : 0; }

  // звуковой пак
  const SND = {
    click:  ()=>{ tone(680,0.05,'triangle',0.22*amp('ui')); },
    select: ()=>{ const v=amp('ui'); tone(523,0.07,'sine',0.30*v); tone(784,0.09,'sine',0.30*v,0.05); },
    refresh:()=>{ tone(720,0.18,'sine',0.26*amp('ui'),0,300); },
    correct:()=>{ const v=amp('correct'); [523,659,784,1047].forEach((f,i)=>tone(f,0.12,'triangle',0.32*v,i*0.07)); },
    wrong:  ()=>{ const v=amp('wrong'); tone(196,0.28,'sawtooth',0.30*v,0,120); tone(155,0.30,'square',0.18*v,0.04); },
    tick:   ()=>{ tone(1100,0.03,'square',0.18*amp('timer')); },
    timeup: ()=>{ const v=amp('timer'); [880,660,880,660].forEach((f,i)=>tone(f,0.14,'square',0.30*v,i*0.16)); tone(220,0.40,'sawtooth',0.30*v,0.66); },
    win:    ()=>{ const v=amp('win'); [523,659,784,1047,1319].forEach((f,i)=>tone(f,0.14,'triangle',0.34*v,i*0.10)); [523,659,784,1047].forEach(f=>tone(f,0.55,'triangle',0.14*v,0.5)); },
  };
  function play(name){ ensureAudio(); const f=SND[name]; if(f) f(); }
  window.sfx = { play, ensureAudio };

  // ---------- авто-подключение к интерфейсу (без правок game.js/app.js) ----------
  document.addEventListener('click',e=>{
    const t=e.target.closest('button, .opt, .chip, .lvl');
    if(!t) return;
    ensureAudio();
    if(t.id==='yesBtn') play('correct');
    else if(t.id==='noBtn') play('wrong');
    else if(t.id==='refreshBtn') play('refresh');
    else if(t.classList.contains('opt')) play('select');
    else play('click');
  });

  function previewName(ch){ return ch==='timer'?'tick':(SND[ch]?ch:'click'); }

  let uiDone=false;
  function initUI(){
    if(uiDone) return; uiDone=true;

    // ползунки громкости
    const rows=document.getElementById('sndRows');
    if(rows){
      rows.innerHTML='';
      for(const k in CH){
        const c=CH[k];
        const row=document.createElement('div'); row.className='snd-row';
        row.innerHTML='<span class="snd-ico">'+c.icon+'</span><span class="snd-lbl">'+c.label+'</span>'+
                      '<input type="range" min="0" max="100" value="'+Math.round(c.vol*100)+'" data-ch="'+k+'">';
        const r=row.querySelector('input');
        r.addEventListener('input',ev=>{ CH[k].vol=(+ev.target.value)/100; save(); });
        r.addEventListener('change',()=>{ ensureAudio(); play(previewName(k)); });
        rows.appendChild(row);
      }
    }
    const onBox=document.getElementById('sndOn');
    if(onBox){ onBox.checked=on; onBox.addEventListener('change',()=>{ on=onBox.checked; save(); if(on){ ensureAudio(); play('click'); } }); }

    // открытие/закрытие окна настроек
    const gear=document.getElementById('soundGear'), modal=document.getElementById('soundModal'), close=document.getElementById('soundClose');
    if(gear&&modal) gear.addEventListener('click',()=>{ ensureAudio(); modal.hidden=false; });
    if(close&&modal) close.addEventListener('click',()=>{ modal.hidden=true; });
    if(modal) modal.addEventListener('click',e=>{ if(e.target===modal) modal.hidden=true; });

    // тики таймера в последние 10 сек + сигнал «время вышло» (следим за числом на кольце)
    const ringNum=document.getElementById('ringNum'), ringWrap=document.getElementById('ringWrap'), playScr=document.getElementById('play');
    if(ringNum){
      let last=null;
      new MutationObserver(()=>{
        const n=parseInt(ringNum.textContent,10); if(isNaN(n)||n===last) return;
        const playing=playScr&&playScr.classList.contains('active');
        if(n===0 && last>0) play('timeup');
        else if(playing && ringWrap&&ringWrap.classList.contains('low') && n>0 && last!=null && n<last) play('tick');
        last=n;
      }).observe(ringNum,{childList:true,characterData:true,subtree:true});
    }

    // фанфары на экране победы
    const res=document.getElementById('results');
    if(res){
      let was=res.classList.contains('active');
      new MutationObserver(()=>{ const a=res.classList.contains('active'); if(a&&!was) play('win'); was=a; })
        .observe(res,{attributes:true,attributeFilter:['class']});
    }
  }
  if(document.readyState!=='loading') initUI(); else document.addEventListener('DOMContentLoaded',initUI);
})();
