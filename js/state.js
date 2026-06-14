// state.js — состояние игры + базовые хелперы ($, show, shuffle)

/* =================== STATE =================== */
const state = {
  teams:[{name:'Команда 1',score:0},{name:'Команда 2',score:0}],
  cats:new Set(['words','phrases','movies','books','people']),
  levels:new Set([1,2,3,4,5]),
  timer:60, timerCustom:false,
  target:0, targetCustom:false,
  current:0,
  decks:{}, activeLevels:[], options:[],
  raf:null, timeLeftMs:0, anchor:0, running:false, started:false, lastSec:0,
  activeIdx:-1, activeWord:null,
  turnScore:0, refreshes:0, log:[],
  gameOver:false,
};
const TIMER_OPTS=[30,45,60,90,120];
const TARGET_OPTS=[0,30,50,75];

/* =================== HELPERS =================== */
const $=id=>document.getElementById(id);
const CIRC=2*Math.PI*36;
function show(name){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  $(name).classList.add('active'); window.scrollTo(0,0);
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function plural(n,a,b,c){const m=n%100,d=n%10;if(m>=11&&m<=14)return c;if(d===1)return a;if(d>=2&&d<=4)return b;return c;}
