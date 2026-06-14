// confetti.js — салют на экране победы

/* =================== CONFETTI =================== */
function confetti(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv=$('cfx'), ctx=cv.getContext('2d'), dpr=Math.min(devicePixelRatio||1,2);
  cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; ctx.scale(dpr,dpr);
  const colors=['#3DDC84','#9BE564','#F7D154','#F79D54','#F76C5E','#E84855','#3B82F6'], P=[];
  for(let i=0;i<140;i++){
    P.push({x:innerWidth/2+(Math.random()-.5)*120,y:innerHeight*0.32,vx:(Math.random()-.5)*9,vy:Math.random()*-13-4,
      g:0.32+Math.random()*0.12,s:5+Math.random()*7,c:colors[i%colors.length],r:Math.random()*Math.PI,vr:(Math.random()-.5)*.3,a:1});
  }
  let t=0;
  (function loop(){
    t++; ctx.clearRect(0,0,innerWidth,innerHeight); let alive=false;
    P.forEach(p=>{
      p.vy+=p.g; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; if(t>70) p.a-=0.022;
      if(p.a>0&&p.y<innerHeight+30){ alive=true;
        ctx.save(); ctx.globalAlpha=Math.max(p.a,0); ctx.translate(p.x,p.y); ctx.rotate(p.r);
        ctx.fillStyle=p.c; ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.6); ctx.restore(); }
    });
    if(alive) requestAnimationFrame(loop); else ctx.clearRect(0,0,innerWidth,innerHeight);
  })();
}
