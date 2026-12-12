(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>clamp(n)**2*(3-2*clamp(n));
 function mount(host){
  if(!host||host.querySelector('.wt-light-layer'))return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  host.classList.add('wt-dusk');
  canvas.setAttribute('aria-hidden','true');canvas.className='wt-light-layer';
  host.append(canvas);
  let W,H,started=null,active=false,frame=0,last=-100,trail=[],line=[],dr=1,seq=0;
  function size(){
    W=host.clientWidth;H=host.clientHeight;dr=Math.min(1.6,devicePixelRatio||1);
    canvas.width=Math.round(W*dr);canvas.height=Math.round(H*dr);ctx.setTransform(dr,0,0,dr,0,0);
      const n=Math.max(9,Math.min(29,Math.round(W/52)));
      const y=x=>-4+(W<650?33:51)*Math.sin(Math.PI*x)**.84;
      line=Array.from({length:n},(_,i)=>({x:(i+.5)/n*W,y:y((i+.5)/n),i}));
    wake();
  }
  function halo(x,y,r,alpha,colour='255,152,34'){
    if(alpha<=0||r<1)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+colour+','+alpha+')');g.addColorStop(.35,'rgba('+colour+','+alpha*.5+')');g.addColorStop(1,'rgba('+colour+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(x,y,r,opacity){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=clamp(opacity);ctx.fillStyle='#fff4c2';
    ctx.beginPath();ctx.moveTo(0,-r*1.35);
    for(let i=0;i<4;i++){ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(Math.PI/2)}
    ctx.fill();ctx.restore();
  }
  function garland(t){
    const len=line.length;
    ctx.beginPath();ctx.moveTo(0,0);for(const b of line)ctx.lineTo(b.x,b.y);ctx.lineTo(W,0);
    ctx.strokeStyle='#e6b47077';ctx.lineWidth=1.1;ctx.stroke();
    const f=clamp(t/1620);
    if(t>440)host.classList.add('wt-lit');
    host.style.setProperty('--lit',ease((t-330)/1640).toFixed(3));
    for(const b of line){
      const progress=ease((t-1450*b.i/(len-1))/275);
      const fresh=Math.exp(-((f-b.i/(len-1))**2)/.005)*clamp((2000-t)/350);
      const x=b.x,y=b.y+9;
      ctx.fillStyle='#bb9161';ctx.fillRect(x-2,b.y,4,6);
      if(progress>0){
        halo(x,y,Math.min(90,W/6),.33*progress+.46*fresh);
        halo(x,y,16+fresh*12,.94*progress,'255,197,72');
      }
      ctx.fillStyle=progress<.1?'#6e7465':b.i%4===0?'#ffe6ad':'#fff9d8';
      ctx.beginPath();ctx.ellipse(x,y,3.8,5.5,0,0,2*Math.PI);ctx.fill();
      if(b.i%4===2||fresh>.4)star(x,y,8+fresh*9,progress);
    }
    halo(f*W,30,Math.min(W*.35,300),.28*clamp((2100-t)/500));
    if(t>800)halo(W*.73,H*.6,Math.max(W*.35,215),.16*ease((t-800)/1250),'255,167,61');
  }
  function draw(now){
    frame=0;if(!active||document.hidden||W<1||H<1)return;
    if(now-last<30){wake();return}
    last=now;started??=now;
    const t=reduce.matches?5000:now-started;
    ctx.clearRect(0,0,W,H);
    garland(t);
    trail=trail.filter(p=>now-p.ts<1270);
    for(const point of trail){
      const {x,y,ts,j}=point;
      const age=(now-ts)/1270,fade=(1-age)**2;
      halo(x,y,(W<600?94:140)*(1+age*.28),.38*fade);
      if(j%2===0)star(x+Math.sin(j*3.1)*12,y-28*age,3.7*(1-age),fade);
      if(point===trail.at(-1)){
        halo(x,y,31,.81*fade,'255,209,94');star(x,y,11*(1-age),fade);
      }
    }
    if((t<2900||trail.length)&&!reduce.matches)wake();
  }
  function wake(){if(active&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
  function paint(e){
    if(reduce.matches||!active||e.target.closest('button,a,input,textarea,.letter-scroll'))return;
    const box=host.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,ts=performance.now();
    const prev=trail.at(-1);if(prev&&e.type==='pointermove'&&Math.hypot(prev.x-x,prev.y-y)<10)return;
    trail.push({x,y,ts,j:seq++});if(trail.length>11)trail.shift();
    wake();
  }
  host.addEventListener('pointerdown',paint,{passive:true});
  host.addEventListener('pointermove',paint,{passive:true});
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([ent])=>{active=ent.isIntersecting;if(active)wake()},{threshold:0}).observe(host);
  reduce.addEventListener('change',()=>{trail=[];wake()});
  document.addEventListener('visibilitychange',wake);size();
 }
 mount(document.querySelector('.winter-cover'));
})();