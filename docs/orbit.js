// These are teaching diagrams, not simulated Kerr trajectories. Time and
// precession are exaggerated. The panels illustrate different motions.
(() => {
  const $ = selector => document.querySelector(selector);
  const canvas = $('#skyplot'), ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas'), g = layer.getContext('2d');
  const figure = $('.orbit'), stage = $('.stage'), chapters = $('.chapters');
  const sections = [...document.querySelectorAll('[data-scene]')];
  const run = $('#run'), description = $('#description'), note = $('.note');
  const modes = [...document.querySelectorAll('[data-turn]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stretch = $('#stretch');
  const TAU = Math.PI*2, W=700, H=580;
  let cx=350, cy=287, ecc=.536, radius=158, direction=2.26;
  let paused=reduce.matches, visible=true, turn=true, t=.43, prev, frame=0, seed=329;
  let view='overview', small=false, pinHeight=0, fullHeight=0, needsUpdate=false;
  const rand = () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pos=phase=>{
    // An inward spiral is shown separately from the fixed-size orbit examples.
    if (view==='shrink') {
      const a=phase*TAU+1.4, r=245-25*phase;
      return [cx+r*Math.cos(a),cy-r*Math.sin(a)];
    }
    const lap=Math.floor(phase), mean=TAU*(phase-lap);
    let E=mean;
    for(let k=0;k<7;k++)E-=(E-ecc*Math.sin(E)-mean)/(1-ecc*Math.cos(E));
    let angle=Math.atan2(Math.sqrt(1-ecc*ecc)*Math.sin(E),Math.cos(E)-ecc);
    if(angle<0) angle+=TAU;
    const a=(angle+TAU*lap)*(turn?13/12:1)+direction;
    const r=radius*(1-ecc*Math.cos(E));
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
    g.save();g.translate(350,287);
    for(let j=0;j<120;j++){
      const r=j%10===0?14:j%5===0?9:4;
      g.rotate(TAU/120);
      g.beginPath();g.moveTo(0,254);g.lineTo(0,254+r);
      stroke(g,j%10===0?'#9fc0c295':'#87a8b062',.9);
    }
    for(const r of (view==="shape"||!turn?[250]:[74,158,250])){
      g.setLineDash(r===250?[]:[2,5]);
      g.beginPath();g.arc(0,0,r,0,TAU);stroke(g,'#bad1d739',.85);
    }
    g.restore();
    g.save();
    const lineWeight = small ? 1.75 : 1;
    if(view==='shape'||(view==='turn'&&!turn)){
      path(g,0,1,720,'#eeb679cc',1.8*lineWeight);
    } else if(view==='shrink'){
      path(g,0,7,1600,'#d9a66822',5);
      path(g,0,7,1600,'#efb97dc4',1.5*lineWeight);
      // Arrowheads show the direction of the spiral even with motion off.
      for(let i=0; i<7; i+=2){
        const s=i+.62, [x,y]=pos(s), [x1,y1]=pos(s+.002);
        g.save();g.translate(x,y);g.rotate(Math.atan2(y1-y,x1-x));
        g.beginPath();g.moveTo(-8,-5);g.lineTo(1,0);g.lineTo(-8,5);
        stroke(g,'#ffd6a6',2*lineWeight);g.restore();
      }
    } else {
      const highlight = view==='turn';
      path(g,0,12,4200,'#e1a56815',6);
      path(g,0,12,4200,highlight?'#eeb67b66':'#dcac78a0',1.17*lineWeight);
    }
    g.restore();
    shadow();
    if (view==='turn'||view==='test') {
      const n=turn?12:1;
      for(let i=0;i<n;i++){
        const [x,y]=pos(i);
        disc(g,x,y,small?9:7,'#0d242d');
        disc(g,x,y,small?6.5:4.6,'#80e8ff');
      }
    }
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(layer,0,0,W,H);
    ctx.lineCap='round';
    const spiral=view==='shrink';
    if(spiral){
      for(let i=0;i<3;i++){
        const f=(i+(t*3)%1)/3;
        ctx.beginPath();ctx.arc(cx,cy,52+214*f,0,TAU);
        stroke(ctx,'rgba(146,227,244,'+(Math.sin(f*Math.PI)*.4)+')',small?3:1.5);
      }
    }
    const duration=spiral?Math.min(t,1):1;
    const width=small?4.6:2.65;
    for(let j=0;j<36;j++){
      const alpha=.1+(j+1)/40;
      path(ctx,t-duration+duration*j/36,t-duration+duration*(j+1)/36,9,'rgba(255,229,185,'+alpha+')',width);
    }
    path(ctx,t-Math.min(.2,duration),t,80,'#ffe5bd39',width*2.1);
    if(view==='turn'||view==='test'){
      const [x,y]=pos(Math.floor(t));
      ctx.beginPath();ctx.arc(x,y,small?15:12,0,TAU);stroke(ctx,'#80e8ff',small?3:1.9);
    }
    const [x,y]=pos(t);
    glow(ctx,x,y,small?34:28,[[0,'#ffecbe'],[.25,'#ffcb8c77'],[.5,'#fba04822'],[1,'#ffb15700']]);
    disc(ctx,x,y,small?8:5.5,'#fffce5');
    ctx.beginPath();ctx.arc(x,y,small?13:9,0,TAU);stroke(ctx,'#fff2c5aa',small?2:1);
  }
  function tick(now){
    const period=view==='shrink'?2900:view==='overview'?11200:7400;
    if(prev!==undefined)t=(t+Math.min(now-prev,80)/period)%(view==='shrink'?7:12);
    prev=now;draw();frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);prev=undefined;
    run.title=paused?'Play animation':'Pause animation';
    run.setAttribute('aria-label',run.title);run.classList.toggle('still',paused);
    if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function describe(){
    const shape=view==='shape', compare=view==='turn';
    $('.adjust').hidden=!shape;
    $('.modes').hidden=!compare;
    description.hidden=shape||compare;
    const captions={
      overview:'Twelve laps around a spinning black hole',
      shrink:'The orbit gets smaller with each lap',
      test:'The blue dots trace the slow turn'
    };
    description.textContent=captions[view]||'';
    const notes={
      overview:'Illustration · Motion exaggerated',
      shrink:'Illustration · Shrinking sped up to show the effect',
      shape:'Slide to change the shape of the orbit',
      turn:turn?'Each blue dot marks a closest pass.':'Every lap comes closest at the same spot.',
      test:'Only the calculation changes in this test.'
    };
    note.textContent=notes[view];
    canvas.setAttribute('aria-label',{
      overview:'Twelve oval paths around a central black hole form a flower shape.',
      shrink:'The bright dot spirals inward as ripples spread out.',
      shape:'The bright dot follows a single oval. The slider changes its shape.',
      turn:notes.turn,
      test:'The path keeps turning. The test changes only the calculation.'
    }[view]);
    for(const btn of modes)btn.setAttribute('aria-pressed',String((btn.dataset.turn==='1')===turn));
  }
  function paint(){
    cx=350;cy=287;radius=158;ecc=.536;direction=2.26;
    if (view==='shape') {
      direction=2.83;
      radius=213;ecc=Number(stretch.value)/100;
      cx+=radius*ecc*Math.cos(direction);
      cy-=radius*ecc*Math.sin(direction);
    }
    drawLayer();draw();
  }
  function focus(next){
    if (view===next)return;
    const wasTurn=view==='turn'&&turn;
    view=next;figure.dataset.view=view;
    turn=view!=='shape'&&view!=='shrink';
    if(!(view==='test'&&wasTurn))t=view==='shrink'?1.35:.43;
    describe();paint();
  }
  function sync(){
    needsUpdate=false;
    const top=sections[0].getBoundingClientRect().top;
    const onPage=pinHeight>0 && top<=fullHeight+1;
    if(pinHeight>0){
      // The figure reserves its final height. Shrink the art into that space
      // while scrolling, without changing document height or the reading position.
      const shown=Math.max(pinHeight,Math.min(fullHeight,top));
      const value=Math.round(shown)+'px';
      if(stage.style.getPropertyValue('--size')!==value)stage.style.setProperty('--size',value);
    }
    figure.classList.toggle('pinned',onPage);
    const line=pinHeight+(window.innerHeight-pinHeight) * (pinHeight ? .26 : .36);
    let next='overview';
    for(const section of sections){
      if(section.getBoundingClientRect().top<=line)next=section.dataset.scene;
    }
    focus(next);
  }
  function onScroll(){
    if(!needsUpdate){needsUpdate=true;requestAnimationFrame(sync)}
  }
  function measure(){
    pinHeight=parseFloat(getComputedStyle(sections[0]).scrollMarginTop)||0;
    fullHeight=pinHeight+parseFloat(getComputedStyle(chapters).paddingTop);
    if(!pinHeight)stage.style.removeProperty('--size');
    const width=Math.round(figure.clientWidth*Math.min(devicePixelRatio||1,2.3)*1.12);
    const compact=pinHeight>0||figure.clientWidth<440;
    if(width>0&&(canvas.width!==width||layer.width!==width||compact!==small)){
      small=compact;
      for(const c of [canvas,layer]){
        c.width=width;c.height=Math.round(width*H/W);
        c.getContext('2d').setTransform(width/W,0,0,c.height/H,0,0);
      }
      paint();
    }
    sync();
  }
  run.addEventListener('click',()=>{paused=!paused;update()});
  for(const btn of modes)btn.addEventListener('click',()=>{
    turn=btn.dataset.turn==='1';
    t=t%1;
    describe();paint();
  });
  stretch.addEventListener('input',paint);
  const tests=[...document.querySelectorAll('[data-term]')];
  for(const button of tests)button.addEventListener('click',()=>{
    for(const b of tests)b.setAttribute('aria-pressed',String(b===button));
    const include=button.dataset.term==='yes';
    $('.pair').classList.toggle('off',!include);
    $('#outcome').textContent=include?'Both effects appear one line early.':'Neither effect appears on that line.';
  });
  reduce.addEventListener('change',()=>{paused=reduce.matches;update()});
  document.addEventListener('visibilitychange',update);
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  new ResizeObserver(()=>requestAnimationFrame(measure)).observe(figure);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
  document.fonts.ready.then(measure);
  describe();measure();update();
})();
