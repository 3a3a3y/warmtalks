import * as THREE from './vendor/three.module.min.js';
const vertexShader=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fragmentShader=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uArt,uNoise,uHeat;
uniform vec2 uSize;
uniform float uAspect,uFocus,uMode,uReveal,uPortrait,uTime;
uniform vec4 uWindows[6];
uniform float uLights[6];
float noise(vec2 p){return texture2D(uNoise,p*.71).r;}
float starHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 float ratio=uSize.x/uSize.y;
 vec2 uv=(vUv-.5)*vec2(min(1.,ratio/uAspect),min(1.,uAspect/ratio))+.5;
 if(ratio<1.25){float h=uMode>1.5?.62:.82;uv=vec2((vUv.x-.5)*min(1.,ratio/(uAspect*h))+uFocus,vUv.y/h);}
 if(uPortrait>.5){
  float h=min(1.,ratio/uAspect),w=min(1.,uAspect/ratio);
  uv=vec2((vUv.x-.5)/w+.5,vUv.y/h);
 }
 float n=noise(uv*1.4),grain=texture2D(uNoise,vUv*uSize/512.).b;
 vec3 paper=vec3(243.,241.,235.)/255.+(grain-.5)*.012;
 float border=smoothstep(0.,.035,min(vUv.y,1.-vUv.y)+(n-.5)*.018);
 if(ratio<1.25&&uPortrait<.5)border*=1.-smoothstep(.84,1.,uv.y+(n-.5)*.025);
 if(uPortrait>.5)border*=(1.-smoothstep(.78,1.,uv.y))*smoothstep(0.,.025,min(uv.x,1.-uv.x));
 border*=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
 vec2 q=clamp(uv,.001,.999);
 // A small local motion inside the cat window, without moving the facade.
 vec2 artPoint=q;
 if(uMode<.5){
  vec2 catDistance=abs(q-vec2(.842,.478))/vec2(.010,.013);
  float catMask=1.-smoothstep(.45,1.,max(catDistance.x,catDistance.y));
  artPoint.y+=sin(uTime*1.7)*.0015*catMask;
 }
 vec3 art=texture2D(uArt,artPoint).rgb;
 vec3 pigment=clamp((vec3(.973,.951,.918)-art)/vec3(.973,.951,.918),0.,1.);
 vec3 original=paper*(1.-pigment*1.04),result=original;
 if(uMode<.5){
  float heat=texture2D(uHeat,vUv).r;
  float touch=heat;
  // Separate sky and foreground responses in the painting's coordinates.
  float x=uv.x;
  float roof=x<.25?mix(.65,.57,x/.25):
    x<.45?mix(.57,.46,(x-.25)/.20):
    x<.65?mix(.46,.33,(x-.45)/.20):
    x<.85?mix(.33,.20,(x-.65)/.20):mix(.20,.13,(x-.85)/.15);
  heat*=smoothstep(roof,roof+.025,1.-uv.y);
  float lum=dot(original,vec3(.299,.587,.114));
  vec3 cool=mix(vec3(lum),original,.66)*vec3(.94,.97,1.02);
  vec3 warm=original*vec3(1.045,1.012,.94)+vec3(.022,.008,0.);
  result=mix(cool,warm,smoothstep(.0,.8,heat));
  // Independent, slow apartment lights, anchored to the painted window panes.
  vec2 windowPoint = vec2(.773,.604);
  vec2 windowDistance = abs(uv-windowPoint)/vec2(.008,.018);
  float windowMask = 1.-smoothstep(.72,1.,max(windowDistance.x,windowDistance.y));
  float lightOff = smoothstep(.65,.85,sin(uTime*.19));
  result = mix(result,result*vec3(.38,.45,.62),windowMask*lightOff*.75);
  vec2 garlandDistance = abs(uv-vec2(.837,.611))/vec2(.016,.019);
  float garlandMask = 1.-smoothstep(.6,1.,max(garlandDistance.x,garlandDistance.y));
  float garlandGlow = .5+.5*sin(uTime*1.2+uv.x*120.);
  result += vec3(.055,.032,.009)*garlandMask*garlandGlow;
  float sky=1.-smoothstep(roof-.025,roof,1.-uv.y);
  float night=smoothstep(.02,.55,touch)*sky;
  vec3 nightColor=mix(vec3(.12,.17,.27),vec3(.27,.34,.46),lum)+vec3((n-.5)*.055);
  result=mix(result,nightColor,night*.82);
  vec2 starGrid=uv*vec2(54.,36.),cell=floor(starGrid);
  float seed=starHash(cell);
  vec2 starPos=vec2(starHash(cell+3.7),starHash(cell+17.2))*.76+.12;
  vec2 delta=fract(starGrid)-starPos;
  float speck=exp(-dot(delta,delta)*1900.);
  float halo=exp(-dot(delta,delta)*130.)*.16;
  float star=(speck+halo)*step(.79,seed)*smoothstep(.06,.4,touch)*sky;
  result+=vec3(1.,.94,.78)*star*2.4;
 }else if(uMode<1.5){
  for(int i=0;i<6;i++){
   vec4 w=uWindows[i];vec2 d=abs(uv-w.xy)/w.zw;
   float core=1.-smoothstep(.72,1.05,max(d.x,d.y));
   float halo=exp(-dot(d,d)*.28);
   vec3 dark=mix(result*.64,vec3(.29,.34,.38),.24);
   vec3 lit=mix(result,vec3(1.,.73,.30),.50);
   result=mix(result,mix(dark,lit,uLights[i]),core);
   result+=vec3(.10,.049,.008)*halo*uLights[i];
  }
 }else{
  // Frequency-separated pigment layers: broad wash, forms, fine detail.
  vec3 broad=texture2D(uArt,q,5.0).rgb;
  vec3 middle=texture2D(uArt,q,2.0).rgb;
  vec3 wash=paper*(1.-clamp((vec3(.973,.951,.918)-broad)/vec3(.973,.951,.918),0.,1.)*.50);
  vec3 forms=paper*(1.-clamp((vec3(.973,.951,.918)-middle)/vec3(.973,.951,.918),0.,1.)*.86);
  float irregular=(n-.5)*.17;
  float reveal=max(uReveal,texture2D(uHeat,vUv).r);
  float a=smoothstep(.01,.31,reveal+irregular);
  float b=smoothstep(.28,.68,reveal+irregular);
  float c=smoothstep(.63,.99,reveal+irregular);
  result=mix(paper,wash,a);result=mix(result,forms,b);result=mix(result,original,c);
 }
 gl_FragColor=vec4(mix(paper,clamp(result,0.,1.),border),1.);
}`;
function noiseTexture(){
 const size=256,data=new Uint8Array(size*size*4);
 const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
 const smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
 function value(x,y,period){const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);const h=(a,b)=>hash((a+period)%period,(b+period)%period);return mix(mix(h(ix,iy),h(ix+1,iy),fx),mix(h(ix,iy+1),h(ix+1,iy+1),fx),fy);}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let n=0,weight=.5,total=0;
  for(let o=0;o<5;o++){const f=4*2**o;n+=value(x/size*f,y/size*f,f)*weight;total+=weight;weight*=.5;}
  const i=(y*size+x)*4;data[i]=Math.round(n/total*255);data[i+1]=Math.round(value(x/size*40,y/size*40,40)*255);data[i+2]=Math.round(hash(x+194,y+321)*255);data[i+3]=255;
 }
 const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}


const studies=[],slots=[...document.querySelectorAll('.art-slot')],status=(document.querySelector('#render-status')||{}),progress=(document.querySelector('#progress')||{}),label=(document.querySelector('#progress-label')||{});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
window.watercolorStudy={ready:false,mode:'loading',studies};
const windows=[[.846,.731,.013,.028],[.846,.614,.014,.030],[.845,.498,.015,.032],[.924,.773,.014,.029],[.924,.657,.015,.031],[.924,.536,.016,.034]];
function fallback(){document.body.classList.add('static');slots.forEach(s=>s.classList.remove('ready'));studies.forEach(s=>{s.tween?.kill();s.renderer.dispose();});document.querySelectorAll('.study-controls button,.study-controls input').forEach(el=>el.disabled=true);document.querySelectorAll('.window-switch').forEach(el=>el.hidden=true);status.textContent='Статичная версия: анимация недоступна или отключена.';watercolorStudy.ready=true;watercolorStudy.mode='static';}
async function init(){
 if(reduced.matches)return fallback();gsap.registerPlugin(ScrollTrigger);const noise=noiseTexture();
 for(const slot of slots){
  const mode=['warm','windows','layers'].indexOf(slot.dataset.mode),chapter=slot.closest('.chapter');
  const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
  renderer.debug.onShaderError=()=>{throw Error('Shader compilation failed');};
  const portrait = matchMedia('(max-width:1000px)');
  const assets = new Map();
  const activeScene = () => portrait.matches && slot.dataset.mobile ? slot.dataset.mobile : slot.dataset.scene;
  function textureFor(name) {
    if (!assets.has(name)) {
      assets.set(name, new THREE.TextureLoader().loadAsync(new URL(`../assets/${name}.webp`, import.meta.url).href));
    }
    return assets.get(name);
  }
  let artName, art;
  do {
    artName = activeScene();
    art = await textureFor(artName);
  } while (artName !== activeScene());
  art.colorSpace = THREE.NoColorSpace;
  const heatCanvas=document.createElement('canvas');heatCanvas.width=heatCanvas.height=384;const ctx=heatCanvas.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,384,384);
  const heat=new THREE.CanvasTexture(heatCanvas);heat.minFilter=THREE.LinearFilter;heat.generateMipmaps=false;
  const lights=Array(6).fill(0),state={reveal:mode===2?0:1};
  const uniforms={uTime:{value:0},uPortrait:{value:0},uArt:{value:art},uNoise:{value:noise},uHeat:{value:heat},uSize:{value:new THREE.Vector2()},uAspect:{value:art.image.width/art.image.height},uFocus:{value:mode===2?.36:mode===1?.78:.62},uMode:{value:mode},uReveal:{value:state.reveal},uWindows:{value:windows.map(w=>new THREE.Vector4(...w))},uLights:{value:lights}};
  const material=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false});const scene=new THREE.Scene(),camera=new THREE.Camera();scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));slot.querySelector('.canvas-host').append(renderer.domElement);
  const s={slot,mode,state,renderer,lights,inputEvents:0,lastInputType:null,draws:0};studies.push(s);
  // Sample the same brush mask that reveals the night, underneath each text line.
  const nightText = mode === 0
    ? [...chapter.querySelectorAll('.chapter-copy [data-ink]')].map(element => ({
        element,
        originalColor: getComputedStyle(element).color,
      }))
    : [];
  function updateNightText() {
    if (!nightText.length) return;
    const bounds = slot.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    for (const {element, originalColor} of nightText) {
      const rect = element.getBoundingClientRect();
      let darkness = 0;
      for (const fraction of [.2, .5, .8]) {
        const x = Math.max(0, Math.min(383, Math.round((rect.left + rect.width * fraction - bounds.left) / bounds.width * 384)));
        const y = Math.max(0, Math.min(383, Math.round((rect.top + rect.height * .5 - bounds.top) / bounds.height * 384)));
        darkness += ctx.getImageData(x, y, 1, 1).data[0] / 255;
      }
      const amount = Math.min(1, Math.max(0, (darkness / 3 - .08) / .35));
      element.style.color = `color-mix(in srgb, ${originalColor}, white ${amount * 100}%)`;
    }
  }
  const draw=()=>{if(document.hidden||watercolorStudy.mode==='static')return;uniforms.uTime.value=performance.now()/1000;uniforms.uReveal.value=state.reveal;renderer.render(scene,camera);updateNightText();s.draws++;if(mode===2){progress.value=Math.round(state.reveal*100);label.textContent=state.reveal<.3?'Заливка':state.reveal<.67?'Формы':'Детали';const stage=chapter.querySelector('.layer-stage');if(stage)stage.textContent=state.reveal>0?'Общее проявление · '+Math.round(state.reveal*100)+'%':'Проведите по рисунку несколько раз';}};s.draw=draw;
  if (mode === 0 && !reduced.matches) {
    let visible = false;
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
    observer.observe(slot);
    setInterval(() => {
      if (visible && !document.hidden && !reduced.matches) draw();
    }, 100);
  }

  const buttons=[];
  if(mode===1)windows.forEach((w,i)=>{const button=document.createElement('button');button.type='button';button.className='window-switch';button.setAttribute('aria-label',`Зажечь окно ${i+1}`);button.setAttribute('aria-pressed','false');button.innerHTML='<span aria-hidden="true">✧</span>';chapter.append(button);buttons.push(button);button.addEventListener('click',()=>{const on=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',`${on?'Погасить':'Зажечь'} окно ${i+1}`);gsap.to(lights,{[i]:on?1:0,duration:.85,ease:'sine.inOut',onUpdate:draw});});});
  const resize=()=>{const r=slot.getBoundingClientRect(),ratio=r.width/r.height;const activeArt=art;uniforms.uArt.value=activeArt;uniforms.uAspect.value=activeArt.image.width/activeArt.image.height;uniforms.uPortrait.value=artName===slot.dataset.mobile?1:0;const aspect=uniforms.uAspect.value;renderer.setSize(r.width,r.height,false);uniforms.uSize.value.set(r.width,r.height);buttons.forEach((button,i)=>{const w=windows[i];let x,y;if(ratio<1.25){x=(w[0]-uniforms.uFocus.value)/Math.min(1,ratio/(aspect*.82))+.5;y=w[1]*.82;}else{x=(w[0]-.5)/Math.min(1,ratio/aspect)+.5;y=(w[1]-.5)/Math.min(1,aspect/ratio)+.5;}button.style.left=`${x*100}%`;button.style.top=`${(1-y)*100}%`;button.hidden=x<.03||x>.97||y<.03||y>.97;});draw();};new ResizeObserver(resize).observe(slot);resize();slot.classList.add('ready');
  if (slot.dataset.mobile) portrait.addEventListener('change', async () => {
    const name = activeScene();
    try {
      const texture = await textureFor(name);
      if (name !== activeScene() || watercolorStudy.mode === 'static') return;
      art = texture;
      artName = name;
      resize();
    } catch { fallback(); }
  });
  s.reset=()=>{if(mode===0||mode===2){ctx.fillStyle='#000';ctx.fillRect(0,0,384,384);heat.needsUpdate=true;}if(mode===1){gsap.killTweensOf(lights);lights.fill(0);buttons.forEach((b,i)=>{b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',`Зажечь окно ${i+1}`);});}draw();};
  if(mode===0||mode===2){let previous=null;const paint=(x,y,type)=>{if(watercolorStudy.mode==='static')return;const r=slot.getBoundingClientRect();x=(x-r.left)/r.width*384;y=(y-r.top)/r.height*384;const rx=115/r.width*384,ry=115/r.height*384;const stamp=(x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,mode===2?'rgba(255,255,255,.18)':'rgba(255,255,255,.38)');g.addColorStop(.4,mode===2?'rgba(255,255,255,.10)':'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();};if(previous){const n=Math.min(48,Math.max(1,Math.ceil(Math.hypot(x-previous.x,y-previous.y)/5)));for(let j=1;j<=n;j++)stamp(previous.x+(x-previous.x)*j/n,previous.y+(y-previous.y)*j/n);}else stamp(x,y);previous={x,y};heat.needsUpdate=true;s.inputEvents++;s.lastInputType=type;draw();};slot.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')paint(e.clientX,e.clientY,e.pointerType);},{passive:true});slot.addEventListener('pointerleave',()=>previous=null);slot.addEventListener('touchstart',e=>{previous=null;const t=e.touches[0];if(t)paint(t.clientX,t.clientY,'touch');},{passive:true});slot.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)paint(t.clientX,t.clientY,'touch');},{passive:true});slot.addEventListener('touchend',()=>previous=null,{passive:true});slot.addEventListener('touchcancel',()=>previous=null,{passive:true});}
  if(mode===2){
   const control=document.createElement('div');control.className='scene-replay';control.innerHTML='<span class="layer-stage">Проведите по рисунку несколько раз</span><button type="button">Начать проявление заново ↺</button>';if(document.querySelector('.study-controls'))chapter.append(control);
   s.animate=()=>{state.reveal=0;s.reset();};control.querySelector('button').onclick=s.animate;
  }
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
 }
 watercolorStudy.mode='webgl';watercolorStudy.ready=true;status.textContent='Двор: движение добавляет тепло. Комната: повторные движения раскрывают заливку, формы и детали.';
 if(document.querySelector('.study-controls')){document.querySelector('#reset-warm').onclick=()=>studies[0].reset();document.querySelector('#replay').onclick=()=>{studies[1].slot.closest('.chapter').scrollIntoView({behavior:'instant'});studies[1].animate();};progress.oninput=()=>{const s=studies[1];s.tween?.kill();s.state.reveal=Number(progress.value)/100;s.draw();};
 }
 watercolorStudy.setProgress=(v,index=1)=>{const s=studies[index];s.tween?.kill();s.state.reveal=v;s.draw();};
 reduced.addEventListener('change',()=>{if(reduced.matches)fallback();});document.addEventListener('visibilitychange',()=>studies.forEach(s=>{if(document.hidden)s.tween?.pause();else{s.tween?.resume();s.draw();}}));
}
init().catch(e=>{console.error(e);fallback();});


