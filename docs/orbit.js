// A kinematic illustration, deliberately exaggerated. The radial motion
// follows Kepler's equation. Advancing the azimuth by 1/12 of a turn per
// radial period makes a closed rosette for display. No Kerr fit is implied.
(() => {
  const canvas = document.querySelector('#skyplot');
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  const g = layer.getContext('2d');
  const run = document.querySelector('#run');
  const text = document.querySelector('#description');
  const modes = [...document.querySelectorAll('[data-turn]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI*2, W=700, H=580, cx=350, cy=287, ecc=.536;
  let paused=reduce.matches, visible=true, turn=true, t=.43, prev, frame=0, seed=329;
  const rand = () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pos=(phase,turning=turn)=>{
    const lap=Math.floor(phase), mean=TAU*(phase-lap);
    let E=mean;
    for(let k=0;k<7;k++)E-=(E-ecc*Math.sin(E)-mean)/(1-ecc*Math.cos(E));
    let angle=Math.atan2(Math.sqrt(1-ecc*ecc)*Math.sin(E),Math.cos(E)-ecc);
    if(angle<0) angle+=TAU;
    const a=(angle+TAU*(lap%12))*(turning?13/12:1)+2.26;
    const r=158*(1-ecc*Math.cos(E));
    return [cx+r*Math.cos(a),cy-r*Math.sin(a)];
  };
  function disc(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
  }
  function glow(c,x,y,r,colors){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach(([stop,col])=>grad.addColorStop(stop,col));disc(c,x,y,r,grad);
  }
  function stroke(c,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function path(c,start,end,segments,color,width){
    c.beginPath();
    for(let j=0;j<=segments;j++){
      const xy=pos(start+(end-start)*j/segments);
      if(j)c.lineTo(...xy);else c.moveTo(...xy);
    }
    stroke(c,color,width);
  }
  function shadow(){
    // Thin orbit-scale lines surround an illustrative black hole silhouette.
    g.save();g.translate(cx,cy);g.rotate(-.28);
    glow(g,0,0,107,[[0,'#ffca8e66'],[.37,'#e8864940'],[.65,'#f4955020'],[1,'#d99d6300']]);
    g.save();g.scale(1,.27);
    glow(g,0,0,94,[[0,'#fcdeae'],[.54,'#ffc17c9e'],[.8,'#ee924c23'],[1,'#ffcd8c00']]);
    for(let j=0;j<170;j++){
      const a=rand()*TAU;
      g.beginPath();g.arc(0,0,35+rand()*41,a,a+rand()*1.8);
      stroke(g,'rgba(255,210,153,'+rand()*.42+')',.25+rand()*.8);
    }
    g.restore();
    glow(g,0,0,55,[[0,'#070a0d'],[.63,'#040608'],[.66,'#ffedca'],[.72,'#f9af6bcc'],[1,'#e88c4600']]);
    for(let j=0;j<240;j++){
      let a=rand()*TAU;
      g.beginPath();g.arc(0,0,36+rand()**2*16,a,a+rand()*1.1);
      stroke(g,'rgba(255,206,140,'+rand()*.2+')',.22+rand()*.42);
    }
    g.beginPath();g.arc(0,0,36,0,TAU);
    stroke(g,'#ffefce',1.5);
    disc(g,0,0,35,'#04070b');
    glow(g,0,0,35,[[0,'#00030800'],[.82,'#1f110900'],[1,'#e78d5640']]);
    g.restore();
  }
  function drawLayer(){
    seed=329;
    g.clearRect(0,0,W,H);
    for(let k=0;k<1550;k++){
      let x=rand()*W,y=rand()*H;
      const alpha=Math.min(1,(W-x)/90,x/90,y/60,(H-y)/60)*(.08+rand()**3*.65);
      disc(g,x,y,.17+.92*rand()**4,'rgba(208,232,246,'+alpha+')');
    }
    g.save();g.translate(cx,cy);
    for(let j=0;j<120;j++){
      const r=j%10===0?14:j%5===0?9:4;
      g.rotate(TAU/120);
      g.beginPath();g.moveTo(0,254);g.lineTo(0,254+r);
      stroke(g,j%10===0?'#9fc0c295':'#87a8b062',.9);
    }
    for(const r of [74,158,250]){
      g.setLineDash(r===250?[]:[2,5]);
      g.beginPath();g.arc(0,0,r,0,TAU);stroke(g,'#bad1d739',.85);
    }
    g.restore();
    if(turn) {
      path(g,0,12,5400,'#e1a56815',6);
      path(g,0,12,5400,'#dcac78a0',1.17);
    } else {
      path(g,0,1,900,'#f9bc75aa',1.5);
    }
    shadow();
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(layer,0,0,W,H);
    ctx.lineCap='round';
    for(let j=0;j<55;j++){
      const alpha=.06+(j+1)/60;
      path(ctx,t-1+j/55,t-1+(j+1)/55,12,'rgba(255,229,185,'+alpha+')',2.15);
    }
    path(ctx,t-.2,t,100,'#ffe5bd39',5);
    const [x,y]=pos(t);
    glow(ctx,x,y,28,[[0,'#ffecbe'],[.25,'#ffcb8c77'],[.5,'#fba04822'],[1,'#ffb15700']]);
    disc(ctx,x,y,5.2,'#fffce5');
    ctx.beginPath();ctx.arc(x,y,9,0,TAU);stroke(ctx,'#fff2c570',.85);
  }
  function size(){
    const dpr=Math.min(devicePixelRatio||1,2.3);
    const w=Math.max(1,Math.round(canvas.clientWidth*dpr));
    if(w===canvas.width && layer.width===w)return;
    for(const c of [canvas,layer]){
      c.width=w;c.height=Math.round(w*H/W);
      c.getContext('2d').setTransform(w/W,0,0,c.height/H,0,0);
    }
    drawLayer();draw();
  }
  function tick(now){
    if(prev!==undefined)t=(t+Math.min(now-prev,80)/13200)%12;
    prev=now;draw();frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);prev=undefined;
    run.title=paused?'Play animation':'Pause animation';
    run.setAttribute('aria-label',run.title);run.classList.toggle('still',paused);
    if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  run.addEventListener('click',()=>{paused=!paused;update()});
  for(const btn of modes)btn.addEventListener('click',()=>{
    turn=btn.dataset.turn==='1';
    for(const item of modes)item.setAttribute('aria-pressed',String(item===btn));
    text.textContent=turn?'The closest point shifts with each lap.':'Each lap follows the same path.';
    canvas.setAttribute('aria-label',turn?'The turning orbit traces a rosette.':'A small object follows a single fixed ellipse.');
    drawLayer();draw();
  });
  reduce.addEventListener('change',()=>{paused=reduce.matches;update()});
  document.addEventListener('visibilitychange',update);
  new ResizeObserver(() => requestAnimationFrame(size)).observe(canvas.parentElement);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
  size();update();
})();
