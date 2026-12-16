(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=new class{enabled=!0;ctx=null;bus=null;unlock(){try{if(!this.ctx){let e=window.AudioContext??window.webkitAudioContext;this.ctx=new e,this.bus=this.buildBus(this.ctx)}this.ctx.state===`suspended`&&this.ctx.resume()}catch{this.ctx=null}}buildBus(e){let t=e.createGain();t.gain.value=.9,t.connect(e.destination);let n=Math.floor(e.sampleRate*2.6),r=e.createBuffer(2,n,e.sampleRate);for(let e=0;e<2;e++){let t=r.getChannelData(e);for(let e=0;e<n;e++)t[e]=(Math.random()*2-1)*(1-e/n)**3.4}let i=e.createConvolver();i.buffer=r;let a=e.createGain();a.gain.value=.55,i.connect(a).connect(t);let o=e.createGain();return o.connect(t),o.connect(i),o}bowl(e,t,n,r=0){if(!this.enabled||!this.ctx||!this.bus)return;let i=this.ctx,a=i.currentTime+r;for(let[r,o,s]of[[1,1,1],[2.005,.38,.7],[2.76,.2,.5],[5.4,.07,.3]]){let c=i.createOscillator(),l=i.createGain();c.type=`sine`,c.frequency.value=e*r,l.gain.setValueAtTime(0,a),l.gain.linearRampToValueAtTime(t*o,a+.04),l.gain.setTargetAtTime(0,a+.04,n*s/4),c.connect(l).connect(this.bus),c.start(a),c.stop(a+n*s*1.6+.2)}}cue(e){this.bowl(e===`in`?440:392,.03,2.4)}hold(){this.bowl(330,.075,4.6),this.bowl(165,.05,5.2)}release(){this.bowl(523.25,.06,3.2)}done(){this.bowl(392,.07,4.5),this.bowl(523.25,.07,4.5,.55),this.bowl(659.25,.06,5,1.15)}tap(){this.bowl(587.33,.04,1.4)}},t=class{raf=0;last=0;fn=null;start(e){this.stop(),this.fn=e,this.last=0,this.raf=requestAnimationFrame(this.tick)}stop(){cancelAnimationFrame(this.raf),this.raf=0,this.fn=null}tick=e=>{this.raf=requestAnimationFrame(this.tick);let t=this.last?Math.min(.1,(e-this.last)/1e3):0;this.last=e,this.fn?.(t)}},n=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform float uTime;
uniform float uBreath;   // 0 (empty lungs) .. 1 (full)
uniform float uEnergy;   // 0 calm .. 1 shimmering outline
uniform float uDim;      // overall brightness
uniform float uSat;      // 1 full colour, 0 grey
uniform float uRing;     // ripple progress 0..1
uniform float uRingDir;  // +1 ripples drift outward, -1 inward
uniform float uRingAmp;  // 0 = no ripples
uniform vec3  uA;        // deep tone
uniform vec3  uB;        // mid tone
uniform vec3  uC;        // light tone

// 3D simplex noise (Ian McEwan, Ashima Arts - MIT)
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * min(uRes.x, uRes.y));
  float r = length(p);
  float ang = atan(p.y, p.x);
  vec2 dir = vec2(cos(ang), sin(ang));
  float t = uTime;

  // The body: a circle whose outline slowly breathes and wobbles.
  float R = mix(0.34, 0.60, uBreath);
  float wob = (0.050 * snoise(vec3(dir * 0.8, t * 0.16)) + 0.024 * snoise(vec3(dir * 1.9 + 4.0, t * 0.23)))
            * (0.30 + 0.95 * uEnergy);
  float Rr = R * (1.0 + wob);
  float d = r - Rr;

  // Inside: slow, low-frequency smoke lit from the rim, so the centre stays dark enough to read text on.
  vec2 q = p / R;
  float rad = length(q);
  float tt = t * 0.07;
  vec2 w = vec2(snoise(vec3(q * 0.75, tt)), snoise(vec3(q * 0.75 + vec2(5.2, 1.3), tt + 3.1)));
  float f = 0.65 * snoise(vec3(q * 0.9 + 0.9 * w, tt * 1.3)) + 0.35 * snoise(vec3(q * 1.8 + 1.2 * w, tt * 1.7));
  float m = smoothstep(-0.55, 0.65, f);

  vec3 base = mix(uA, uB, m);
  float limbMix = smoothstep(0.35, 1.0, rad + f * 0.16);
  vec3 col = mix(base * 0.62, mix(uB, uC, 0.60), limbMix * 0.92);

  float body = 1.0 - smoothstep(-0.16 * R, 0.05 * R, d);
  vec3 light = col * body * (0.50 + 0.50 * uBreath);

  // Bright, thin edge so it reads as a sphere of light rather than a flat disc.
  float rim = smoothstep(-0.22 * R, 0.0, d) * (1.0 - smoothstep(0.0, 0.07 * R, d));
  light += uC * rim * (0.20 + 0.14 * uBreath);

  // Gentle glow in the middle that swells as the lungs fill.
  float core = exp(-pow(r / (R * 0.62), 2.0));
  light += uB * core * (0.08 + 0.26 * uBreath);

  // Halo outside the body.
  float halo = exp(-max(d, 0.0) * mix(7.5, 4.2, uBreath)) * (0.13 + 0.26 * uBreath);
  light += mix(uA, uB, 0.6) * halo * (1.0 - body);

  // Ripples: breathe in and they gather toward you, breathe out and they leave.
  if (uRingAmp > 0.001) {
    float rings = 0.0;
    for (int k = 0; k < 3; k++) {
      float ph = clamp(uRing - float(k) * 0.14, 0.0, 1.0);
      float e = 0.5 - 0.5 * cos(3.14159265 * ph);
      float rad = uRingDir > 0.0 ? mix(Rr * 1.08, Rr * 1.55, e) : mix(Rr * 1.55, Rr * 1.08, e);
      float wd = 0.010 + 0.012 * ph;
      rings += exp(-pow((r - rad) / wd, 2.0)) * sin(3.14159265 * ph) * (1.0 - float(k) * 0.28);
    }
    light += mix(uB, uC, 0.5) * rings * 0.30 * uRingAmp;
  }

  // Fade to nothing before the edge so no square is ever visible.
  light *= 1.0 - smoothstep(0.62, 1.0, r);

  float lum = dot(light, vec3(0.299, 0.587, 0.114));
  light = mix(vec3(lum), light, uSat) * uDim;

  // Dither: stops visible banding in dark gradients on OLED screens.
  float n = hash(gl_FragCoord.xy + fract(t) * 91.7) - 0.5;
  light = max(light + n * (1.6 / 255.0) * step(0.004, lum), 0.0);

  float a = clamp(max(max(light.r, light.g), light.b), 0.0, 1.0);
  gl_FragColor = vec4(light, a);
}
`,r=`attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`,i=[`uRes`,`uTime`,`uBreath`,`uEnergy`,`uDim`,`uSat`,`uRing`,`uRingDir`,`uRingAmp`,`uA`,`uB`,`uC`],a=class{canvas;ok=!1;gl=null;u={};cssSize=0;dpr=Math.min(window.devicePixelRatio||1,2);quality=1;palette={a:[0,0,0],b:[0,0,0],c:[0,0,0]};frames=0;ema=0;minDt=1/0;constructor(e){this.canvas=e,e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.ok=!1}),e.addEventListener(`webglcontextrestored`,()=>this.init()),this.init()}init(){let e=this.canvas.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1,powerPreference:`low-power`});if(!e)return;let t=this.compile(e,e.VERTEX_SHADER,r),a=this.compile(e,e.FRAGMENT_SHADER,n);if(!t||!a)return;let o=e.createProgram();if(!o)return;if(e.attachShader(o,t),e.attachShader(o,a),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS)){console.warn(`orb: link failed`,e.getProgramInfoLog(o));return}e.useProgram(o);let s=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let c=e.getAttribLocation(o,`aPos`);e.enableVertexAttribArray(c),e.vertexAttribPointer(c,2,e.FLOAT,!1,0,0);for(let t of i)this.u[t]=e.getUniformLocation(o,t);e.clearColor(0,0,0,0),this.gl=e,this.ok=!0,this.applySize(),this.setPalette(this.palette)}compile(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.warn(`orb: shader failed`,e.getShaderInfoLog(r)),null)):null}setPalette(e){this.palette=e;let{gl:t,u:n}=this;t&&this.ok&&(t.uniform3fv(n.uA,e.a),t.uniform3fv(n.uB,e.b),t.uniform3fv(n.uC,e.c))}resize(e){Math.abs(e-this.cssSize)<1||(this.cssSize=e,this.applySize())}applySize(){if(!this.cssSize)return;let e=Math.max(64,Math.round(this.cssSize*this.dpr*this.quality));this.canvas.width!==e&&(this.canvas.width=e,this.canvas.height=e),this.gl?.viewport(0,0,e,e)}adapt(e){e<=0||(this.frames++,this.frames<30||(this.ema=this.ema?this.ema*.95+e*.05:e,this.minDt=Math.min(this.minDt,e),this.frames%90==0&&this.quality>.55&&this.ema>this.minDt*1.5&&this.ema>.024&&(this.quality*=.85,this.ema=0,this.applySize())))}render(e,t,n){let{gl:r,u:i}=this;r&&this.ok&&(this.adapt(t),r.uniform2f(i.uRes,this.canvas.width,this.canvas.height),r.uniform1f(i.uTime,e),r.uniform1f(i.uBreath,n.breath),r.uniform1f(i.uEnergy,n.energy),r.uniform1f(i.uDim,n.dim),r.uniform1f(i.uSat,n.sat),r.uniform1f(i.uRing,n.ring),r.uniform1f(i.uRingDir,n.ringDir),r.uniform1f(i.uRingAmp,n.ringAmp),r.clear(r.COLOR_BUFFER_BIT),r.drawArrays(r.TRIANGLES,0,3))}},o=e=>{let t=document.getElementById(e);if(!t)throw Error(`#${e} is missing from index.html`);return t},s=class{spans;flip=0;current=``;constructor(e){e.innerHTML=`<span></span><span></span>`,this.spans=[e.children[0],e.children[1]]}set(e){if(e===this.current)return;this.current=e;let t=this.spans[this.flip],n=this.spans[1-this.flip];this.flip=1-this.flip,t.textContent=e,t.classList.add(`on`),n.classList.remove(`on`)}};function c(e,t=3500){let n=0,r=()=>{e.classList.add(`peek`),clearTimeout(n),n=window.setTimeout(()=>e.classList.remove(`peek`),t)};return e.addEventListener(`pointerdown`,r),r}function l(e){o(`done-title`).textContent=e.title,o(`done-line`).textContent=e.line;let t=o(`done-sub`);t.textContent=e.sub??``,t.hidden=!e.sub;let n=o(`done-primary`);n.textContent=e.primary.label,n.onclick=e.primary.run;let r=o(`done-secondary`);r.hidden=!e.secondary,e.secondary&&(r.textContent=e.secondary.label,r.onclick=e.secondary.run)}var u=class{state={breath:0,energy:.4,dim:1,sat:1,ring:0,ringDir:1,ringAmp:0};fpsCap=0;time=0;orb;cue;count=o(`count`);ringFill=o(`ring-fill`);veil=o(`veil`);fallback=o(`orb-fallback`);root=o(`stage`);acc=0;motion;constructor(e){this.motion=e?.4:1,this.cue=new s(o(`cue`)),this.orb=new a(o(`orb`)),this.root.classList.toggle(`no-gl`,!this.orb.ok),new ResizeObserver(([e])=>{e&&this.orb.resize(e.contentRect.width)}).observe(this.root)}reset(){this.time=0,this.acc=0,this.fpsCap=0,Object.assign(this.state,{breath:0,energy:.4,dim:1,sat:1,ring:0,ringDir:1,ringAmp:0}),this.setCue(``),this.setCount(``),this.setRing(null),this.setVeil(0)}setPalette(e){this.orb.setPalette(e);let t=e=>e.map(e=>Math.round(e*255)).join(`,`);this.root.style.setProperty(`--orb-a`,`rgb(${t(e.a)})`),this.root.style.setProperty(`--orb-b`,`rgb(${t(e.b)})`),this.root.style.setProperty(`--orb-c`,`rgb(${t(e.c)})`)}setCue(e){this.cue.set(e)}lastCount=``;setCount(e){let t=String(e);t!==this.lastCount&&(this.lastCount=t,this.count.textContent=t)}setRing(e){this.ringFill.style.strokeDashoffset=String(1-(e??0))}lastVeil=-1;setVeil(e){Math.abs(e-this.lastVeil)<.002||(this.lastVeil=e,this.veil.style.opacity=e.toFixed(3))}draw(e){if(this.time+=e*this.motion,this.fpsCap){if(this.acc+=e,this.acc<1/this.fpsCap-.002)return;e=this.acc,this.acc=0}if(this.orb.ok)this.orb.render(this.time,e,this.state);else{let e=this.state,t=.57+.43*e.breath;this.fallback.style.transform=`scale(${t.toFixed(3)})`,this.fallback.style.opacity=String(.35+.65*e.dim),this.fallback.style.filter=`saturate(${e.sat.toFixed(2)})`}}},d=`stillness:v1`,f={v:1,sound:!0,hold:30,history:[]},p={data:function(){try{let e=localStorage.getItem(d);if(e){let t=JSON.parse(e);return{...f,...t,history:Array.isArray(t.history)?t.history:[]}}let t=parseInt(localStorage.getItem(`slow-hold`)??``,10);if(t>=15&&t<=180)return{...f,hold:t}}catch{}return{...f}}(),save(){try{localStorage.setItem(d,JSON.stringify(this.data))}catch{}}},m=e=>e<0?0:e>1?1:e,h=(e,t,n)=>e+(t-e)*n,g=e=>.5-.5*Math.cos(Math.PI*m(e)),_=(e,t,n,r)=>h(e,t,1-Math.exp(-n*r)),v=e=>{let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,`0`)}`},y=new class{lock=null;wanted=!1;constructor(){document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&this.wanted&&this.request()})}acquire(){this.wanted=!0,this.request()}release(){this.wanted=!1;let e=this.lock;this.lock=null,e?.release().catch(()=>void 0)}async request(){try{if(!(`wakeLock`in navigator)||this.lock)return;this.lock=await navigator.wakeLock.request(`screen`),this.lock.addEventListener(`release`,()=>this.lock=null)}catch{}}},b=e=>{try{navigator.vibrate?.(e)}catch{}},x=.15,S=e=>90-e*10,C=e=>{let t=0;for(let n=0;n<8;n++)t+=S(n)+e;return t};function ee(e,t,n){let r=e-t;if(r<=4)return{kind:`in`,breath:h(x,1,g((4-r)/4))};let i=e-4,a=n>0?.4:0,o=i/(Math.max(1,Math.round(i/10+a))-a),s=(t+a*o)%o,c=.4*o;return s<c?{kind:`in`,breath:h(x,1,g(s/c))}:{kind:`out`,breath:h(1,x,g(m((s-c)/(o-c))))}}function w(e,t){if(t>=3)return Math.max(15,e-5);if(t>=1)return e;let n=Math.round(e*1.1/5)*5;return Math.min(180,Math.max(e+5,n))}function te(e){let t=Math.round(e/2/5)*5;return Math.min(180,Math.max(15,t))}function ne(e,t=new Date){let n=Math.round((t.getTime()-new Date(e).getTime())/864e5);return n<=0?`today`:n===1?`yesterday`:`${n} days ago`}var T={a:[.03,.3,.32],b:[.22,.68,.64],c:[.84,1,.96]},re=class{ctx;hold=p.data.hold;mode=`run`;running=!1;paused=!1;round=0;phase=`rest`;el=0;dur=0;early=0;heldTotal=0;lastKind=``;breath=x;testHolding=!1;testEl=0;idle=0;lockUntil=0;stageView=o(`stage-view`);holdVal=o(`hold-val`);minus=o(`hold-minus`);plus=o(`hold-plus`);pauseBtn=o(`btn-pause`);skipBtn=o(`btn-skip`);constructor(e){this.ctx=e,this.bindStep(this.minus,-1),this.bindStep(this.plus,1),o(`co2-begin`).addEventListener(`click`,()=>this.startRun()),o(`co2-test`).addEventListener(`click`,()=>this.startTest()),this.pauseBtn.addEventListener(`click`,()=>this.setPaused(!this.paused)),this.skipBtn.addEventListener(`click`,()=>this.skip()),this.stageView.addEventListener(`pointerdown`,e=>{this.ctx.view()===`co2test`&&!e.target.closest(`button`)&&this.testTap()}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.running&&this.mode===`run`&&!this.paused&&this.setPaused(!0)})}openSetup(){this.hold=p.data.hold,this.renderSetup(),this.ctx.show(`co2setup`)}renderSetup(){this.holdVal.textContent=String(this.hold),this.minus.disabled=this.hold<=15,this.plus.disabled=this.hold>=180,o(`plan-line`).textContent=`8 rounds · rest ${v(90)} to ${v(S(7))} · about ${Math.round(C(this.hold)/60)} min`;let e=p.data.history[p.data.history.length-1],t=o(`last-line`);t.textContent=e?`Last session ${ne(e.d)} · ${e.h}s holds`:``,t.hidden=!e}bump(e){this.hold=Math.min(180,Math.max(15,this.hold+e*5)),p.data.hold=this.hold,p.save(),this.renderSetup()}bindStep(e,t){let n=0,r=0,i=()=>{clearTimeout(n),clearInterval(r)};e.addEventListener(`pointerdown`,e=>{e.preventDefault(),this.bump(t),i(),n=window.setTimeout(()=>r=window.setInterval(()=>this.bump(t),90),400)});for(let t of[`pointerup`,`pointerleave`,`pointercancel`])e.addEventListener(t,i);e.addEventListener(`click`,e=>{e.detail===0&&this.bump(t)})}startRun(){e.unlock(),this.mode=`run`,this.running=!0,this.round=0,this.early=0,this.heldTotal=0,this.breath=x,this.setPaused(!1);let{stage:t}=this.ctx;t.reset(),t.setPalette(T),t.state.breath=x,this.ctx.show(`co2run`),this.beginPhase(`rest`,0),this.ctx.peek(),y.acquire(),this.ctx.loop.start(e=>this.frame(e))}beginPhase(t,n){this.phase=t,this.el=n,this.dur=t===`hold`?this.hold:S(this.round),this.stageView.classList.toggle(`holding`,t===`hold`),this.skipBtn.textContent=t===`hold`?`Release`:`Skip`,t===`hold`?(this.lastKind=`hold`,e.hold(),b(40)):(this.lastKind=this.round>0?`out`:``,b([20,70,20]))}advance(){let t=this.el-this.dur;this.phase===`rest`?this.beginPhase(`hold`,t):(this.heldTotal+=this.hold,e.release(),this.nextRound(t))}nextRound(e){this.round++,this.round>=8?this.finish():this.beginPhase(`rest`,e)}skip(){this.running&&this.mode===`run`&&(this.paused&&this.setPaused(!1),this.phase===`rest`?this.beginPhase(`hold`,0):(this.dur-this.el>2&&this.early++,this.heldTotal+=this.el,e.release(),this.nextRound(0)))}setPaused(e){this.paused=e,this.pauseBtn.textContent=e?`Resume`:`Pause`}step(t){if(!this.running)return;if(this.mode===`test`)return this.stepTest(t);if(!this.paused&&(this.el+=t,this.el>=this.dur&&(this.advance(),!this.running)))return;let{stage:n}=this.ctx,r=n.state,i=Math.max(0,this.dur-this.el),a,o,s,c;if(this.paused)n.setCue(`Paused`),a=this.breath,o=.5,s=.7,c=.2;else if(this.phase===`hold`)n.setCue(`Hold`),n.setRing(this.el/this.dur),a=1,s=o=.72,c=.18;else{let t=ee(this.dur,this.el,this.round);n.setCue(t.kind===`in`?`In`:`Out`),t.kind!==this.lastKind&&(this.lastKind=t.kind,e.cue(t.kind)),a=t.breath,s=o=1,c=.45}n.setCount(Math.max(1,Math.ceil(i-1e-6))),this.breath=_(this.breath,a,12,t),r.breath=this.breath,r.dim=_(r.dim,o,2.2,t),r.sat=_(r.sat,s,2.2,t),r.energy=_(r.energy,c,2.5,t),r.ringAmp=0}frame(e){this.step(e),this.ctx.stage.draw(e)}stop(){this.running=!1,this.ctx.loop.stop(),y.release(),this.stageView.classList.remove(`holding`)}halt(){this.stop()}abort(){this.stop(),this.openSetup()}finish(){this.stop();let t=w(this.hold,this.early);p.data.history.push({d:new Date().toISOString(),h:this.hold,e:this.early}),p.data.history=p.data.history.slice(-60),p.data.hold=t,p.save(),e.done(),b([60,80,60]),l({title:`Well done`,line:`8 rounds · ${v(this.heldTotal)} held`,sub:`Next time: ${t}s`,primary:{label:`Go again`,run:()=>this.startRun()},secondary:{label:`Home`,run:()=>this.ctx.home()}}),this.ctx.show(`done`)}startTest(){e.unlock(),this.mode=`test`,this.running=!0,this.testHolding=!1,this.testEl=0,this.idle=0,this.lockUntil=0,this.breath=.3;let{stage:t}=this.ctx;t.reset(),t.setPalette(T),t.state.breath=.3,t.setCue(`Tap to begin`),t.setCount(`after one calm breath`),this.ctx.show(`co2test`),this.ctx.peek(),y.acquire(),this.ctx.loop.start(e=>this.frame(e))}testTap(){if(!this.running||this.mode!==`test`)return;let t=performance.now();t<this.lockUntil||(this.lockUntil=t+900,this.testHolding?this.finishTest():(this.testHolding=!0,this.testEl=0,this.ctx.stage.setCue(`Hold`),this.ctx.stage.setCount(`tap when you need to breathe`),e.hold(),b(40)))}stepTest(e){let{stage:t}=this.ctx,n=t.state,r;this.testHolding?(this.testEl+=e,r=1,n.dim=_(n.dim,.72,2.2,e),n.sat=_(n.sat,.72,2.2,e),n.energy=_(n.energy,.18,2.5,e)):(this.idle+=e,r=.32+.1*Math.sin(this.idle*.6),n.energy=_(n.energy,.35,2.5,e)),this.breath=_(this.breath,r,3,e),n.breath=this.breath,n.ringAmp=0}finishTest(){let t=this.testEl;if(this.stop(),b(20),e.release(),t<10)l({title:`Too short`,line:`Take one calm breath, then hold for as long as is comfortable.`,primary:{label:`Try again`,run:()=>this.startTest()},secondary:{label:`Back`,run:()=>this.openSetup()}});else{let e=te(t);this.hold=e,p.data.hold=e,p.save(),l({title:v(t),line:`Longest hold. Start your table at ${e}s.`,primary:{label:`Use ${e}s`,run:()=>this.openSetup()},secondary:{label:`Test again`,run:()=>this.startTest()}})}this.ctx.show(`done`)}fastForward(e){for(let t=0;t<e*30;t++)this.step(1/30)}snapshot(){return{round:this.round,phase:this.phase,el:this.el,dur:this.dur,early:this.early,running:this.running}}},E=`M0 0C-9-20-24-36-24-54C-24-76-12-92 0-92C12-92 24-76 24-54C24-36 9-20 0 0Z`,D=[[0,0],[180,1],[300,0],[120,1],[240,0],[60,1]],O=[`In`,`Hold`,`Out`],k=`http://www.w3.org/2000/svg`,A=class{ctx;drawn=[];cue=new s(o(`fl-cue`));count=o(`fl-count`);t=0;phase=-1;lastCount=``;constructor(e){this.ctx=e;let t=o(`petals`);for(let[e,n]of D){let r=`rotate(${e})${n?` scale(-1 1)`:``}`,i=document.createElementNS(k,`path`);i.setAttribute(`d`,E),i.setAttribute(`transform`,r),i.setAttribute(`class`,`petal-base`);let a=document.createElementNS(k,`path`);a.setAttribute(`d`,E),a.setAttribute(`transform`,r),a.setAttribute(`class`,`petal-line`),a.setAttribute(`pathLength`,`1`),t.append(i,a),this.drawn.push(a)}}start(){e.unlock(),this.t=0,this.phase=-1,this.lastCount=``,this.cue.set(``);for(let e of this.drawn)e.style.strokeDashoffset=`1`,e.style.opacity=`0`;this.ctx.show(`flower`),this.ctx.peek(),y.acquire(),this.ctx.loop.start(e=>this.step(e))}stop(){this.ctx.loop.stop(),y.release()}step(t){this.t+=t;let n=this.t,r=n%24,i=Math.floor(r/8),a=n>=24?Math.max(0,1-r/1.5):0;this.drawn.forEach((e,t)=>{let n=4*t;r>=n?(e.style.strokeDashoffset=(1-m((r-n)/4)).toFixed(4),e.style.opacity=`1`):(e.style.strokeDashoffset=`0`,e.style.opacity=a.toFixed(3))}),i!==this.phase&&(this.phase=i,this.cue.set(O[i]),i===1?e.hold():e.cue(i===0?`in`:`out`));let o=String(Math.max(1,Math.ceil(8-r%8-1e-6)));o!==this.lastCount&&(this.lastCount=o,this.count.textContent=o)}fastForward(e){for(let t=0;t<e*30;t++)this.step(1/30)}},j=4,M=7,N=8,P=19,ie=1200,ae=60,oe=300,se={a:[.16,.18,.62],b:[.46,.38,.92],c:[.86,.88,1]},ce=[`In`,`Hold`,`Out`],F=class{ctx;t=0;phase=-1;done=!1;constructor(e){this.ctx=e}start(){let{stage:t,loop:n}=this.ctx;e.unlock(),this.t=0,this.phase=-1,this.done=!1,t.reset(),t.setPalette(se),this.ctx.show(`sleep`),this.ctx.peek(),y.acquire(),n.start(e=>this.frame(e))}stop(){this.ctx.loop.stop(),y.release()}step(t){let{stage:n}=this.ctx,r=n.state;this.t+=t;let i=this.t,a=i%P,o=a<j?0:a<11?1:2,s;if(o===0){let e=g(a/j);r.breath=e,r.energy=h(.25,.8,e),r.ring=a/j,r.ringDir=-1,r.ringAmp=+!this.ctx.reduceMotion,s=j-a}else if(o===1)r.breath=1,r.energy=.8+.08*Math.sin(i*2),r.ringAmp=0,s=11-a;else{let e=g((a-j-M)/N);r.breath=1-e,r.energy=h(.8,.1,e),r.ring=(a-j-M)/N,r.ringDir=1,r.ringAmp=+!this.ctx.reduceMotion,s=P-a}o!==this.phase&&(this.phase=o,n.setCue(ce[o]),o!==1&&e.cue(o===0?`in`:`out`)),n.setCount(Math.max(1,Math.ceil(s-1e-6)));let c=Math.min(.88,Math.max(0,(i-ae)/240)*.88);i>1140&&(c=h(.88,1,Math.min(1,(i-1140)/60))),n.setVeil(c),n.fpsCap=i>oe?30:0,i>=ie&&(this.done=!0,n.setCue(``),n.setCount(``))}frame(e){this.step(e),this.ctx.stage.draw(e),this.done&&this.stop()}fastForward(e){for(let t=0;t<e*30;t++)this.step(1/30)}},I=matchMedia(`(prefers-reduced-motion: reduce)`).matches,L={home:`home`,sleep:`stage-view`,flower:`flower-view`,co2setup:`co2-setup`,co2run:`stage-view`,co2test:`stage-view`,done:`done`},R={sleep:`sleep`,co2run:`co2`,co2test:`test`},z=`home`,B=!1,V=o(`stage-view`),H=c(V),U=c(o(`flower-view`)),W=[...document.querySelectorAll(`.screen`)],le=new t,G=new u(I),K={stage:G,loop:le,reduceMotion:I,view:()=>z,show(e){z=e;let t=L[e];for(let e of W)e.classList.toggle(`on`,e.id===t);let n=R[e];n&&(V.dataset.mode=n)},peek:()=>L[z]===`flower-view`?U():H(),home:()=>Z()},q=new F(K),J=new A(K),Y=new re(K);function X(){q.stop(),J.stop(),Y.halt()}function ue(e){if(!B)try{history.pushState({app:1},``),B=!0}catch{}e===`sleep`?q.start():e===`flower`?J.start():Y.openSetup()}function Z(){if(X(),K.show(`home`),B){B=!1;try{history.back()}catch{}}}window.addEventListener(`popstate`,()=>{B=!1,X(),K.show(`home`)});for(let e of document.querySelectorAll(`[data-go]`))e.addEventListener(`click`,()=>ue(e.dataset.go??``));for(let e of document.querySelectorAll(`[data-exit]`))e.addEventListener(`click`,()=>{z===`co2run`||z===`co2test`?Y.abort():Z()});o(`build`).textContent=`Build 2026-12-16 16:57`;var Q=o(`sound`);e.enabled=p.data.sound;var $=()=>{Q.textContent=e.enabled?`Sound on`:`Sound off`};$(),Q.addEventListener(`click`,()=>{e.enabled=!e.enabled,p.data.sound=e.enabled,p.save(),$()}),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{try{navigator.serviceWorker.register(`./sw.js`).catch(()=>void 0)}catch{}}),location.search.includes(`debug`)&&(window.__stillness={sleep:q,flower:J,co2:Y,stage:G,ctx:K});