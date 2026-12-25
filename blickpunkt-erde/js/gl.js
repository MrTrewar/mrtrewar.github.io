"use strict";
// WebGL 2: Shader, Texturen, Nachladen
// ---------- WebGL2 ----------
const cv = $("gl"),
  gl = cv.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
const fail = (s) => {
  $("bootT").textContent = s;
  $("bootN").hidden = false;
  $("boot").classList.remove("gone");
};
if (!gl) {
  fail(
    "Diese Karte braucht WebGL 2. Bitte öffne sie in einem aktuellen Browser.",
  );
  throw Error("WebGL 2 fehlt");
}
const lab = $("lab").getContext("2d");
function prog(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ]) {
    const o = gl.createShader(t);
    gl.shaderSource(
      o,
      "#version 300 es\nprecision highp float;precision highp int;\n" + s,
    );
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(o) + s.slice(0, 90));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(p));
  const u = {};
  for (
    let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    i < n;
    i++
  ) {
    const a = gl.getActiveUniform(p, i).name.replace("[0]", "");
    u[a] = gl.getUniformLocation(p, a);
  }
  return { p, u };
}
const SKYF = `const float PI=3.14159265;vec2 suv(vec3 d){return vec2(.5-atan(d.y,d.x)/(2.*PI),.5-asin(clamp(d.z,-1.,1.))/PI);}`;
const TONE = `vec3 tone(vec3 c){return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}`;
const FSV = `out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,.0,1.);}`;
const pSky = prog(
  FSV,
  `in vec2 q;out vec4 o;uniform sampler2D uS;uniform mat3 uB;uniform vec4 uC;uniform vec4 uV;uniform float uL,uD,uT;${SKYF}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 s=gl_FragCoord.xy/uC.w;vec2 p=(s-uC.xy)/uC.z;float g=dot(p,p)*.25,c=(1.-g)/(1.+g);vec3 d=uB*vec3(p*(1.+c)*.5,c);vec3 k=textureLod(uS,suv(d),uL).rgb*uD;
vec2 e=s/uV.xy-.5;k*=1.-dot(e,e)*.55;k+=(h(gl_FragCoord.xy+fract(uT))-.5)/255.*1.6;o=vec4(k,1.);}`,
);
// night side of Earth with air glow, drawn over the stars
const pEar = prog(
  FSV,
  `in vec2 q;out vec4 o;uniform vec4 uC;uniform vec4 uV;uniform float uE,uT;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
void main(){vec2 s=gl_FragCoord.xy/uC.w;float w=uV.x,hh=uV.y,rad=max(w,hh*.62)*1.75;vec2 v=s-vec2(w*.5,uV.z-rad-(1.-uE)*hh*.5);float r=length(v)-rad,sc=hh*.012;if(r>hh*.4)discard;
float day=smoothstep(-.55,.62,v.x/rad+.06),in1=smoothstep(.7,-.7,r),dep=clamp(-r/(rad*.36),0.,1.);
float z=sqrt(max(1.-dot(v,v)/(rad*rad),0.));vec2 m=v/rad/(.32+z)*vec2(3.2,3.2)+vec2(uT*.0035,0.);float cl=smoothstep(.42,.8,fb(m*3.)),la=smoothstep(.5,.56,fb(m*1.3+7.));
vec3 sea=mix(vec3(.005,.012,.03),vec3(.02,.07,.17),day);sea=mix(sea,mix(vec3(.007,.011,.018),vec3(.06,.085,.07),day),la);sea=mix(sea,vec3(.07,.1,.16)+vec3(.42,.47,.55)*day,cl*(.1+.8*day));
float ct=pow(n2(m*64.),9.)*smoothstep(.46,.68,n2(m*7.+9.))*la*(1.-cl*.8)*(1.-smoothstep(.0,.55,day));sea+=vec3(1.,.62,.28)*ct*2.4;
sea+=vec3(.16,.42,.95)*exp(r/(sc*2.2))*(.22+.95*day);
vec3 air=vec3(.2,.5,1.)*exp(-max(r,0.)/(sc*1.5))*(.3+1.15*day)+vec3(.6,.86,1.)*exp(-max(r,0.)/(sc*.33))*(.22+1.1*day)+vec3(.10,.30,.18)*exp(-pow((r-sc*6.2)/(sc*1.3),2.))*.4;
float f=smoothstep(0.,.3,uE);vec3 k=mix(air,sea,in1);float a=max(in1,clamp(max(air.b,air.g)*.8+.35*exp(-max(r,0.)/(hh*.05)),0.,1.));o=vec4(k*f,a*f);}`,
);
const STV = `uniform mat3 uB;uniform vec4 uC;uniform vec2 uV;vec4 st(vec3 w){vec3 d=vec3(dot(w,uB[0]),dot(w,uB[1]),dot(w,uB[2]));if(d.z<-.55)return vec4(9.,9.,0.,1.);vec2 p=d.xy*2./(1.+d.z)*uC.z+uC.xy;return vec4(p/uV*2.-1.,0.,1.);}`;
const pStar = prog(
  `layout(location=0)in vec3 a;layout(location=1)in vec2 m;${STV}uniform float uM,uG,uT,uW;out vec4 c;out float s;
vec3 bv(float b){return b<.0?mix(vec3(.62,.74,1.),vec3(.78,.86,1.),clamp((b+.4)/.4,0.,1.)):b<.6?mix(vec3(.78,.86,1.),vec3(1.,.97,.92),b/.6):b<1.4?mix(vec3(1.,.97,.92),vec3(1.,.78,.55),(b-.6)/.8):mix(vec3(1.,.78,.55),vec3(1.,.6,.36),clamp((b-1.4)/.6,0.,1.));}
void main(){float g=m.x/20.*255.-2.,b=m.y*255./100.-.5;gl_Position=st(normalize(a));float f=pow(10.,-.4*(g-uM));float tw=1.+uW*.28*sin(uT*(2.+fract(a.x*91.7)*5.)+a.y*400.);f*=tw;
s=clamp(1.5*sqrt(sqrt(f))+pow(f,.36)*.85,1.3,22.);float k=clamp(f*.95+.04,0.,1.)*smoothstep(.012,.07,f);gl_PointSize=s*uC.w*1.35+1.;c=vec4(mix(bv(b),vec3(1.),clamp(log(f+1.)*.13,0.,.45)),k*uG);if(k<.012)gl_Position=vec4(9.);}`,
  `in vec4 c;in float s;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float e=exp(-r*7.5)+exp(-r*2.2)*.16*smoothstep(4.,14.,s);float x=exp(-abs(p.x)*9.-abs(p.y)*46.)+exp(-abs(p.y)*9.-abs(p.x)*46.);e+=x*.42*smoothstep(8.,18.,s);e*=1.-r;o=vec4(c.rgb*c.a*e,0.);}`,
);
const pLine = prog(
  `layout(location=0)in vec3 a;layout(location=1)in vec3 b;uniform mat3 uB;uniform vec4 uC;uniform vec2 uV;out float v;
vec3 pj(vec3 w){vec3 d=vec3(dot(w,uB[0]),dot(w,uB[1]),dot(w,uB[2]));return vec3(d.xy*2./(1.+max(d.z,-.9))*uC.z+uC.xy,d.z);}
void main(){vec3 p=pj(a),q=pj(b);if(min(p.z,q.z)<-.5){gl_Position=vec4(9.,9.,0.,1.);v=9.;return;}vec2 d=normalize(q.xy-p.xy+1e-6);v=(gl_VertexID>1?1.6:-1.6);vec2 s=((gl_VertexID&1)==0?p.xy:q.xy)+vec2(-d.y,d.x)*v;gl_Position=vec4(s/uV*2.-1.,0.,1.);}`,
  `in float v;uniform vec4 uA;out vec4 o;void main(){o=uA*(1.-smoothstep(.15,1.35,abs(v)));}`,
);
const pImg = prog(
  `layout(location=0)in vec4 a;out vec2 t;void main(){t=a.zw;gl_Position=vec4(a.xy,0.,1.);}`,
  `in vec2 t;out vec4 o;uniform sampler2D uS;uniform float uA,uX,uM,uF;void main(){if(uM>.5&&gl_FragCoord.x>uX)discard;if(uM<-.5&&gl_FragCoord.x<=uX)discard;vec4 c=texture(uS,t);float e=1.;if(uF>0.){vec2 q=min(t,1.-t);e=smoothstep(0.,uF,min(q.x,q.y));}o=c*uA*e;}`,
);
const pDot = prog(
  `layout(location=0)in vec4 a;layout(location=1)in vec4 c;out vec4 k;uniform vec3 uV;void main(){k=c;gl_Position=vec4(a.xy/uV.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=a.z*uV.z;}`,
  `in vec4 k;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float e=(1.-r);o=vec4(k.rgb*k.a*e*e,0.);}`,
);
const pSeg = prog(
  `layout(location=0)in vec4 a;layout(location=1)in vec4 c;out vec4 k;out float w;uniform vec3 uV;void main(){k=c;w=a.z;gl_Position=vec4(a.xy/uV.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`,
  `in vec4 k;in float w;out vec4 o;void main(){float e=1.-w*w;o=vec4(k.rgb*k.a*e,0.);}`,
);
const pMan = prog(
  `layout(location=0)in vec3 a;layout(location=1)in float m;layout(location=2)in vec3 n;layout(location=3)in float ao;layout(location=4)in vec4 c;uniform mat4 uM;uniform vec4 uQ;out vec3 P,N,l;out vec4 C;flat out float t;out float A;
void main(){l=a*2.2;vec4 p=uM*vec4(l,1.);P=p.xyz;N=mat3(uM)*n;C=c;t=m;A=ao;float w=-p.z;gl_Position=vec4(p.x*uQ.x+uQ.z*w,p.y*uQ.y+uQ.w*w,((w-3.)/6.*2.-1.)*w,w);}`,
  `in vec3 P,N,l;in vec4 C;flat in float t;in float A;out vec4 o;uniform mat3 uB;uniform sampler2D uS;uniform int uP;uniform float uY,uO;uniform vec3 uA1,uA2;${SKYF}${TONE}
vec3 li(vec3 c){return pow(c,vec3(2.2));}float st(float a,float b,float x){float w=fwidth(x)*1.1;return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
vec3 sky(vec3 r,float lod){vec3 d=uB*vec3(r.xy,-r.z);return li(textureLod(uS,suv(d),lod).rgb)*5.;}
float gg(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d);}
void main(){vec3 n=normalize(N),v=normalize(-P);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);vec3 b=li(C.rgb);float ro=.86,me=0.;int m=int(t+.5);
vec3 org=li(vec3(1.,.42,.16));float s=0.;
if(uP==3&&m==0)s=st(-.176,-.134,l.y);else if(uP==5&&m==0)s=st(-.246,-.203,l.y);else if(uP==2&&m==1&&l.y>.2)s=st(-.021,.021,l.x);else if(uP==1&&m==1&&l.z<-.16)s=max(st(1.36,1.405,l.y)*step(abs(l.x),.2),st(1.28,1.32,l.y)*step(.165,abs(l.x)));
b=mix(b,org,s);if(m==1)ro=.34;if(m==2){ro=.24;me=1.;}if(m==3){ro=.05;me=1.;b=vec3(1.,.56,.16);}if(m==6)ro=.6;
float ao=mix(.3,1.,smoothstep(.0,.95,A));vec3 L1=normalize(vec3(.55,.72,.62)),L2=normalize(vec3(-.72,.25,-.62));vec3 k1=vec3(1.,.95,.88)*3.1,k2=vec3(.45,.66,1.)*3.4;
vec3 f0=mix(vec3(.045),b,me),dif=b*(1.-me);vec3 r=reflect(-v,n);float nv=max(dot(n,v),.02),fr=pow(1.-nv,5.);vec3 c=vec3(0.);
for(int i=0;i<2;i++){vec3 L=i==0?L1:L2,k=i==0?k1:k2;float nl=dot(n,L),w=m==0?smoothstep(-.18,1.,nl)*1.02:max(nl,0.);w*=mix(.45,1.,smoothstep(.1,.75,A));vec3 h=normalize(L+v);float a=ro*ro+.002;float sp=gg(max(dot(n,h),0.),a)*.25/max(.12,nv*.5+max(nl,0.)*.5);c+=k*w*dif*.42+k*min(sp,14.)*max(nl,0.)*(f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.))*.55;}
vec3 am=mix(uA2,uA1,n.y*.5+.5)*ao;c+=dif*am;
vec3 e=sky(r,mix(1.5,7.5,ro))+mix(uA2,uA1,r.y*.5+.5)*.5;float bx=smoothstep(.93,.965,dot(r,normalize(vec3(.42,.62,.66))))*2.6+smoothstep(.975,.99,dot(r,normalize(vec3(-.55,.38,.74))))*1.1;if(m==3||m==2||m==1)e+=vec3(1.,.97,.93)*bx*(m==1?.35:1.);
c+=e*(f0+(max(vec3(1.-ro),f0)-f0)*fr)*mix(.6,1.,ao)*(m==0||m==6?.35:1.);
if(m==0)c+=b*pow(1.-nv,3.)*(uA1*.55+k2*.05)*ao; // cloth sheen
if(m==4)c=b*1.7;if(m==5)c=mix(b*.5,vec3(.75,.93,1.)*3.2,uY);
c=pow(tone(c*.92),vec3(1./2.2));o=vec4(c*uO,uO);}`,
);
const quadB = gl.createBuffer(),
  vaos = {};
function vao(k, list, ib) {
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  for (const [b, loc, n, ty, no, st, of] of list) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, ty, no, st, of);
  }
  if (ib) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bindVertexArray(null);
  return (vaos[k] = v);
}
const empty = gl.createVertexArray();
const dynQ = vao("q", [[quadB, 0, 4, gl.FLOAT, false, 16, 0]]),
  dotB = gl.createBuffer(),
  dynD = vao("d", [
    [dotB, 0, 4, gl.FLOAT, false, 32, 0],
    [dotB, 1, 4, gl.FLOAT, false, 32, 16],
  ]);
const buf = (d, t = gl.ARRAY_BUFFER) => {
  const b = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(t, b);
  gl.bufferData(t, d, gl.STATIC_DRAW);
  return b;
};
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const B3 = () => [
  R[0],
  R[1],
  R[2],
  cam.u[0],
  cam.u[1],
  cam.u[2],
  cam.f[0],
  cam.f[1],
  cam.f[2],
];
// ---------- textures ----------
const maxT = gl.getParameter(gl.MAX_TEXTURE_SIZE),
  aniso = gl.getExtension("EXT_texture_filter_anisotropic");
let vram = 0,
  busy = 0;
const mob = Math.min(screen.width, screen.height) < 760,
  budget = mob ? 230e6 : 620e6,
  net = navigator.connection || {},
  lite = !!net.saveData || /2g/.test(net.effectiveType || ""),
  queue = new Map();
function mkTex(img, w, h, o = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !o.pre);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    o.op ? gl.RGB8 : gl.RGBA8,
    o.op ? gl.RGB : gl.RGBA,
    gl.UNSIGNED_BYTE,
    img,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_S,
    o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (aniso)
    gl.texParameterf(
      gl.TEXTURE_2D,
      aniso.TEXTURE_MAX_ANISOTROPY_EXT,
      o.rep ? 8 : 2,
    );
  return t;
}
const imgEl = (u) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () =>
      (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() =>
        ok(i),
      );
    i.onerror = () => no(Error(u));
    i.src = u;
  });
async function loadImg(u) {
  u = BASE + u;
  let b = null;
  try {
    const r = await fetch(u);
    if (r.ok) b = await r.blob();
  } catch (e) {}
  if (!b) return imgEl(u);
  if (window.createImageBitmap)
    try {
      return await createImageBitmap(b, {
        premultiplyAlpha: "premultiply",
        colorSpaceConversion: "none",
      });
    } catch (e) {}
  const o = URL.createObjectURL(b);
  try {
    return await imgEl(o);
  } finally {
    setTimeout(() => URL.revokeObjectURL(o), 4e3);
  }
}
const ups = [];
async function pump() {
  if (busy >= (mob ? 3 : 5) || !queue.size) return;
  let b = null;
  for (const [l, p] of queue) if (!b || p < queue.get(b)) b = l;
  queue.delete(b);
  b.st = 1;
  busy++;
  pump();
  try {
    ups.push([b, await loadImg("img/" + b.n + ".webp")]);
  } catch (e) {
    b.st = (b.err = (b.err || 0) + 1) > 2 ? 3 : 0;
  }
  busy--;
}
function upload(n) {
  while (n-- > 0 && ups.length) {
    const [b, i] = ups.shift();
    b.tex = mkTex(i, b.w, b.h);
    if (i.close) i.close();
    b.mem = b.w * b.h * 5.4;
    vram += b.mem;
    b.st = 2;
    b.a = 0;
  }
}
const want = (l, p) => {
  if (l.st === 0) queue.set(l, p);
};
function evict() {
  if (vram < budget) return;
  const c = Object.values(L)
    .filter((l) => l.tex && l.seen < frame - 90)
    .sort((a, b) => a.seen - b.seen);
  for (const l of c) {
    gl.deleteTexture(l.tex);
    l.tex = null;
    l.st = 0;
    l.a = 0;
    vram -= l.mem;
    if (vram < budget * 0.8) break;
  }
}
let frame = 0;
