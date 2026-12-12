var e=1.5,t=[1.2,2.8],n=`attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`,r=`
precision mediump float;
uniform sampler2D uImg;
uniform vec2 uRes;
uniform float uT;
uniform vec2 uC;
uniform float uAmp;
uniform vec2 uP;
uniform float uPAmp;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer8(vec2 a) { return bayer2(0.25 * a) * 0.0625 + bayer2(0.5 * a) * 0.25 + bayer2(a); }
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 q = vec2(uv.x * asp, uv.y) * 3.2;
  float n = fbm(q + vec2(uT * 0.2, -uT * 0.3) + fbm(q * 1.7 - uT * 0.3) * 1.2);
  float d = distance(vec2(uv.x * asp, uv.y), vec2(uC.x * asp, uC.y));
  float cloud = n * smoothstep(0.5, 0.05, d) * uAmp;
  // a second cloud follows the pointer while it is over the photo
  float dp = distance(vec2(uv.x * asp, uv.y), vec2(uP.x * asp, uP.y));
  float np = fbm(q * 1.3 + vec2(-uT * 0.5, uT * 0.4));
  cloud = max(cloud, (0.45 + np) * smoothstep(0.3, 0.02, dp) * uPAmp);
  float th = bayer8(gl_FragCoord.xy);
  if (smoothstep(0.18, 0.5, cloud) < th) { gl_FragColor = vec4(0.0); return; }
  vec3 c = texture2D(uImg, vec2(uv.x, 1.0 - uv.y)).rgb;
  // the photo's light, stretched so all four colours show, ordered-dithered between neighbouring steps
  float l = clamp((dot(c, vec3(0.299, 0.587, 0.114)) - 0.06) / 0.6, 0.0, 1.0);
  float v = l * 3.0;
  float i = floor(v);
  float k = (v - i) > th ? i + 1.0 : i;
  vec3 col = k < 0.5 ? uC0 : k < 1.5 ? uC1 : k < 2.5 ? uC2 : uC3;
  gl_FragColor = vec4(col, 1.0);
}`,i=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function a(a,o,{paused:s=!1}={}){let c=document.createElement(`canvas`);c.className=`dither`,c.setAttribute(`aria-hidden`,`true`);let l=c.getContext(`webgl`,{premultipliedAlpha:!1,antialias:!1});if(!l)return{pause(){}};a.append(c);let u=(e,t)=>{let n=l.createShader(e);return l.shaderSource(n,t),l.compileShader(n),n},d=l.createProgram();if(l.attachShader(d,u(l.VERTEX_SHADER,n)),l.attachShader(d,u(l.FRAGMENT_SHADER,r)),l.linkProgram(d),!l.getProgramParameter(d,l.LINK_STATUS))return c.remove(),{pause(){}};l.useProgram(d);let f=l.createBuffer();l.bindBuffer(l.ARRAY_BUFFER,f),l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),l.STATIC_DRAW);let p=l.getAttribLocation(d,`p`);l.enableVertexAttribArray(p),l.vertexAttribPointer(p,2,l.FLOAT,!1,0,0);let m=e=>l.getUniformLocation(d,e),h=m(`uRes`),g=m(`uT`),_=m(`uC`),v=m(`uAmp`),y=m(`uP`),b=m(`uPAmp`),x={x:.5,y:.5,tx:.5,ty:.5,a:0,ta:0};a.addEventListener(`pointermove`,e=>{let t=a.getBoundingClientRect();x.tx=(e.clientX-t.left)/t.width,x.ty=1-(e.clientY-t.top)/t.height,x.ta===0&&(x.x=x.tx,x.y=x.ty),x.ta=1}),a.addEventListener(`pointerleave`,()=>{x.ta=0}),[`#2b2df7`,`#8d15f7`,`#eb6024`,`#59c536`].forEach((e,t)=>l.uniform3fv(m(`uC${t}`),i(e)));let S=l.createTexture();l.bindTexture(l.TEXTURE_2D,S),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE);let C=()=>{l.bindTexture(l.TEXTURE_2D,S),l.texImage2D(l.TEXTURE_2D,0,l.RGB,l.RGB,l.UNSIGNED_BYTE,o)};o.complete&&o.naturalWidth?C():o.addEventListener(`load`,C,{once:!0});let w=()=>{c.width=Math.max(1,Math.round(a.clientWidth/5)),c.height=Math.max(1,Math.round(a.clientHeight/5)),l.viewport(0,0,c.width,c.height),l.uniform2f(h,c.width,c.height)};w(),new ResizeObserver(w).observe(a);let T=0,E=.6,D=()=>{for(let e=0;e<20;e++){let e=Math.random(),t=Math.random();if(!(e>.28&&e<.72&&t>.45&&t<.88))return[e,t]}return[.15,.2]},O=0,k=performance.now(),A=0,j=!1,M=s,N=n=>{let r=Math.min((n-k)/1e3,.05);if(k=n,O+=r,O>=E){T=O,E=O+e+t[0]+Math.random()*(t[1]-t[0]);let[n,r]=D();l.uniform2f(_,n,r)}let i=O-T,a=i<e?Math.sin(i/e*Math.PI):0;x.x+=(x.tx-x.x)*.18,x.y+=(x.ty-x.y)*.18,x.a+=(x.ta-x.a)*(x.ta?.12:.05),l.uniform1f(g,O),l.uniform1f(v,a*1.25),l.uniform2f(y,x.x,x.y),l.uniform1f(b,x.a),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),(a>.001||x.a>.01)&&l.drawArrays(l.TRIANGLES,0,3),A=requestAnimationFrame(N)},P=()=>{cancelAnimationFrame(A),j&&!M&&!document.hidden?(k=performance.now(),A=requestAnimationFrame(N)):(l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT))};return new IntersectionObserver(([e])=>{j=e.isIntersecting,P()}).observe(a),document.addEventListener(`visibilitychange`,P),{pause(e){M=e,P()}}}export{a as mountDither};