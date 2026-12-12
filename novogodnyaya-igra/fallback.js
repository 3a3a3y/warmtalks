(()=>{
 const slots=Array.from(document.querySelectorAll('.art-slot'));
 let simple=false;
 const observer=new MutationObserver(()=>{
   if(document.body.classList.contains('static')){observer.disconnect();fallback()}
 });
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 window.wtFallback=fallback;
 async function fallback(){
  if(simple)return;
  simple=true;
  const studies=[],last=window.watercolorStudy?.studies||[];window.wtPaintMode='canvas';
  for(const [i,slot] of slots.entries()){
   const art=slot.querySelector('img');
   art.loading='eager';
   await art.decode().catch(()=>{});
   const mask=document.createElement('canvas'),canvas=document.createElement('canvas'),layer=document.createElement('canvas');
   mask.width=mask.height=384;
   const mc=mask.getContext('2d'),c=canvas.getContext('2d'),lcd=layer.getContext('2d');
   if(last[i]?.mask)mc.drawImage(last[i].mask,0,0);
   canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';canvas.setAttribute('aria-hidden','true');slot.append(canvas);
   let w,h,prev=null,paintFrame=0;
   function draw(){
    paintFrame=0;
    if(!art.naturalWidth||!w||!h)return;
    const r=w/h,ar=1,portrait=true;
    const height=portrait?Math.min(h,w/ar):r<1.25?Math.max(h*(i?.62:.82),w/ar):Math.max(w/ar,h);
    const width=height*ar,x=portrait?(w-width)/2:r<1.25?w/2-width*(i?.36:.62):(w-width)/2,y=portrait||r<1.25?h-height:(h-height)/2;
    c.fillStyle='#f3f1eb';c.fillRect(0,0,w,h);
    if(!i){c.filter='grayscale(50%) brightness(78%)';c.drawImage(art,x,y,width,height);c.filter='none'}
    lcd.globalCompositeOperation='source-over';lcd.clearRect(0,0,w,h);
    lcd.filter=i?'none':'none';
    lcd.drawImage(art,x,y,width,height);lcd.filter='none';
    if(!i){
     const g=lcd.createLinearGradient(0,y,0,y+.5*height);g.addColorStop(0,'#10203e44');g.addColorStop(.46,'#192f5b00');g.addColorStop(1,'#192f5b00');lcd.fillStyle=g;
     lcd.fillRect(0,0,w,h);
     for(let j=1;j<=78;j++){let a=((j*.618)%1)*w,b=(j*.127%1)*.31*h;if(b<h*(.4-.26*a/w)){lcd.fillStyle='#ffeecb';lcd.fillRect(a,b,1.8,1.8)}}
    }
    lcd.globalCompositeOperation='destination-in';lcd.drawImage(mask,0,0,w,h);
    if(i){
      c.save();c.globalAlpha=.5;c.filter='blur(8px)';c.drawImage(layer,0,0);c.restore();
    }
    c.drawImage(layer,0,0);
   }
   function resize(){w=canvas.width=Math.round(slot.clientWidth*1.25);h=canvas.height=Math.round(slot.clientHeight*1.25);draw()}
   const s={mask,draw,refresh:draw,inputEvents:0,reset(){prev=null;mc.clearRect(0,0,384,384);draw()}};
   studies.push(s);
   function paint(e){
    const r=slot.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const rad=Math.min(145,Math.max(87,r.width*.21));
    const n=prev?Math.min(50,Math.ceil(Math.hypot(x-prev.x,y-prev.y)/16)):1;
    for(let k=1;k<=n;k++){
     const a=prev?prev.x+(x-prev.x)*k/n:x,b=prev?prev.y+(y-prev.y)*k/n:y;
     mc.save();mc.scale(384/r.width,384/r.height);mc.translate(a,b);
     const g=mc.createRadialGradient(0,0,0,0,0,rad);
     g.addColorStop(0,i?'#ffffff66':'#ffffffcc');g.addColorStop(.52,i?'#ffffff32':'#ffffff75');g.addColorStop(1,'#ffffff00');
     mc.fillStyle=g;mc.beginPath();
     for(let j=0;j<90;j++){const f=j*Math.PI/45,range=rad*(.9+.08*Math.sin(13*f)+.025*Math.cos(23*f));mc.lineTo(Math.cos(f)*range,Math.sin(f)*range)}
     mc.closePath();mc.fill();mc.restore()
    }
    prev={x,y};s.inputEvents++;if(!paintFrame)paintFrame=requestAnimationFrame(draw);
   }
   slot.addEventListener('pointermove',paint,{passive:true});slot.addEventListener('pointerdown',paint,{passive:true});
   for(const event of ['pointerleave','pointerup','pointercancel'])slot.addEventListener(event,()=>prev=null);
   slot.querySelector('.fallback').style.visibility='hidden';new ResizeObserver(resize).observe(slot);art.addEventListener('load',resize);resize();
  }
  window.watercolorStudy={mode:'canvas',ready:true,studies};

 }
})();

;(()=>{
 const room=document.querySelector('#second .art-slot');
 const tip=document.createElement('div');tip.className='room-tip';
 tip.innerHTML='<svg width="86" height="30" viewBox="0 0 86 31" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 23 Q43 -7 33 12 T46 19 T82 9"/><path d="M76 4 L83 9 75 13"/></svg><span>Проведи здесь, чтобы увидеть комнату</span>';
 room.append(tip);
 const show=()=>{if(window.watercolorStudy?.studies?.[1]?.inputEvents)room.classList.add('room-touched')};
 for(const ev of ['pointermove','pointerdown','touchstart','touchmove'])room.addEventListener(ev,()=>requestAnimationFrame(show),{passive:true});
})();
