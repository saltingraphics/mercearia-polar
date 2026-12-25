// Pós-processamento próprio: HDR com MSAA, oclusão de ambiente, bloom em cascata, foco em miniatura e cor.
import { LITE } from './device.js';
import * as THREE from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q); this.ao = true;
    const m = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false }), t = () => ({ value: null }), px = () => ({ value: new THREE.Vector2() });
    this.down = m({ t: t(), px: px(), th: { value: 0 } }, `uniform sampler2D t;uniform vec2 px;uniform float th;vec3 s(vec2 o){return min(texture2D(t,v+o*px).rgb,vec3(24.));}void main(){vec3 c=s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+1.2,l);}gl_FragColor=vec4(c,1.);}`);
    this.up = m({ t: t(), b: t(), px: px(), k: { value: 1 } }, `uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,v+vec2(x,y)*px*1.2).rgb*w;}gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`);
    this.aoM = m({ d: t(), ip: { value: new THREE.Matrix4() }, pr: { value: new THREE.Matrix4() }, px: px() }, `uniform sampler2D d;uniform mat4 ip,pr;uniform vec2 px;
      vec3 P(vec2 u){vec4 p=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return p.xyz/p.w;}
      void main(){vec3 p=P(v);if(-p.z>70.){gl_FragColor=vec4(1);return;}vec3 r=P(v+vec2(px.x,0)),l=P(v-vec2(px.x,0)),t=P(v+vec2(0,px.y)),b=P(v-vec2(0,px.y));vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
      float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))*6.283,o=0.;float R=.62*pr[1][1]/-p.z*.5;
      for(int i=0;i<12;i++){float f=(float(i)+.6)/12.;float g=a+float(i)*2.4;vec2 u=v+vec2(cos(g)*px.y/px.x*0.+cos(g)*px.x/px.y,sin(g))*R*f;vec3 q=P(u)-p;float D=length(q);o+=max(0.,dot(n,q)/(D+.001)-.12)*smoothstep(1.,.25,D/.75);}
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`);
    this.fin = m({ t: t(), bl: t(), so: t(), a: t(), d: t(), px: px(), foc: { value: .52 }, tilt: { value: 1 }, dof: { value: 0 }, fd: { value: 10 }, useAo: { value: 1 }, night: { value: 0 }, fade: { value: 0 }, time: { value: 0 }, near: { value: 1 }, far: { value: 100 } }, `uniform sampler2D t,bl,so,a,d;uniform vec2 px;uniform float dof,fd,foc,tilt,useAo,night,fade,time,near,far;
      vec3 aces(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.72)return c;float d=.28,np=1.-d*d/(p+d-.72);c*=np/p;return mix(c,vec3(np),1.-1./(.13*(p-np)+1.));}
      vec3 kk(vec2 o){vec3 x=texture2D(t,v+o*px).rgb;return x/(1.+x);}
      void main(){vec3 c=kk(vec2(0)),n1=kk(vec2(0,1)),n2=kk(vec2(0,-1)),n3=kk(vec2(1,0)),n4=kk(vec2(-1,0)),mn=min(c,min(min(n1,n2),min(n3,n4))),mx=max(c,max(max(n1,n2),max(n3,n4)));c=clamp(c+(c-(n1+n2+n3+n4)*.25)*.75,mn*.94,min(mx*1.05,vec3(.985)));c=c/(1.-c);if(useAo>.5){float o=0.;for(int x=0;x<4;x++)for(int y=0;y<4;y++)o+=texture2D(a,v+(vec2(x,y)-1.5)*px*2.).r;o/=16.;c*=mix(vec3(.30,.38,.58),vec3(1.),o);}
      float b=smoothstep(.36,.62,abs(v.y-foc))*tilt*.45;if(dof>0.){float z=near*far/(far-texture2D(d,v).r*(far-near));b=smoothstep(.12,.95,abs(z-fd)/fd)*dof;}vec3 s=texture2D(so,v).rgb;c=mix(c,s,b*.92);c+=texture2D(bl,v).rgb*(.075+.05*night);
      c=aces(c*.95);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.2);c=mix(c*vec3(.95,.99,1.07),c*vec3(1.045,1.0,.95),smoothstep(.15,.8,l));
      vec2 q=v-.5;c*=1.-dot(q,q)*.42;c*=1.-fade;c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.3);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+time)*43758.5)-.5)/200.;gl_FragColor=vec4(c,1.);}`);
  }
  size(w, h) {
    const H = THREE.HalfFloatType, o = { type: H, depthBuffer: false }; this.dispose(); this.w = w; this.h = h; this.rt = new THREE.WebGLRenderTarget(w, h, { type: H, samples: LITE ? 2 : 4 }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.d = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.d.push([new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(a, b, o)]); }
    this.s1 = new THREE.WebGLRenderTarget(w >> 1, h >> 1, o); this.s2 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, o); this.aoT = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { depthBuffer: false });
  }
  dispose() { if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); this.d.flat().forEach(x => x.dispose()); this.s1.dispose(); this.s2.dispose(); this.aoT.dispose(); } }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, cam) {
    const r = this.r, D = this.down.uniforms, d = this.d; r.setRenderTarget(this.rt); r.render(scene, cam);
    if (this.ao) { const u = this.aoM.uniforms; u.d.value = this.rt.depthTexture; u.ip.value = cam.projectionMatrixInverse; u.pr.value = cam.projectionMatrix; u.px.value.set(1 / this.aoT.width, 1 / this.aoT.height); this.pass(this.aoM, this.aoT); }
    D.th.value = 0; D.t.value = this.rt.texture; D.px.value.set(1 / this.w, 1 / this.h); this.pass(this.down, this.s1); D.t.value = this.s1.texture; D.px.value.set(1 / this.s1.width, 1 / this.s1.height); this.pass(this.down, this.s2);
    D.th.value = 1.35; D.t.value = this.rt.texture; D.px.value.set(1 / this.w, 1 / this.h); this.pass(this.down, d[0][0]); D.th.value = 0; for (let i = 1; i < d.length; i++) { D.t.value = d[i - 1][0].texture; D.px.value.set(1 / d[i - 1][0].width, 1 / d[i - 1][0].height); this.pass(this.down, d[i][0]); }
    const P = this.up.uniforms; let s = d[d.length - 1][0]; for (let i = d.length - 2; i >= 0; i--) { P.t.value = s.texture; P.b.value = d[i][0].texture; P.px.value.set(1 / s.width, 1 / s.height); this.pass(this.up, d[i][1]); s = d[i][1]; }
    const F = this.fin.uniforms; F.t.value = this.rt.texture; F.bl.value = s.texture; F.so.value = this.s2.texture; F.a.value = this.aoT.texture; F.useAo.value = this.ao ? 1 : 0; F.d.value = this.rt.depthTexture; F.near.value = cam.near; F.far.value = cam.far; F.px.value.set(1 / this.w, 1 / this.h); this.pass(this.fin, null);
  }
}
