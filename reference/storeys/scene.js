/* Storeys: light, sky, sea, and keeping the picture in step with the world. */
"use strict";
const view=document.getElementById("view");
const gl=new V.WebGLRenderer({canvas:view,antialias:true,preserveDrawingBuffer:false,powerPreference:"high-performance"});
gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.shadowMap.enabled=true;gl.shadowMap.type=V.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;
const cam=new V.PerspectiveCamera(32,1,.02,400);
const night={value:.6};
const mSolid=new V.MeshLambertMaterial({vertexColors:true});
const mGlow=new V.MeshBasicMaterial({vertexColors:true});
mGlow.onBeforeCompile=s=>{s.uniforms.uN=night;s.fragmentShader="uniform float uN;\n"+s.fragmentShader.replace("#include <color_fragment>","diffuseColor.rgb=mix(vec3(.075,.12,.135),vColor*1.05,uN);")};
const mLamp=new V.MeshBasicMaterial({vertexColors:true});
const mGlass=new V.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.42,depthWrite:false});

const TIMES=[
 {top:"#8fb0b8",hor:"#ecd9c9",fog:"#dfd0c3",sun:"#ffeed8",si:2.6,sky:"#e3e9e8",gr:"#ab9f8c",hi:2.0,n:0,dir:[-.55,.95,.62],sea:"#6c9592",sea2:"#8fb0a9"},
 {top:"#77809b",hor:"#efb79d",fog:"#dba995",sun:"#ffb98f",si:2.7,sky:"#cbbfd0",gr:"#a98a7c",hi:2.05,n:.8,dir:[-.95,.5,.5],sea:"#6e7f8c",sea2:"#d79f8c"},
 {top:"#18222e",hor:"#46566c",fog:"#303d4e",sun:"#a9bfdc",si:1.0,sky:"#5f7596",gr:"#5a4c50",hi:1.4,n:1,dir:[.6,.85,.55],sea:"#23323d",sea2:"#4b5f6c"}].map(t=>({...t,...Object.fromEntries(["top","hor","fog","sun","sky","gr","sea","sea2"].map(k=>[k,new V.Color(t[k])])),dir:new V.Vector3(...t.dir).normalize()}));
const lerpT=(a,b,t)=>{const o={};for(const k in a)o[k]=typeof a[k]==="number"?a[k]+(b[k]-a[k])*t:a[k].clone().lerp(b[k],t);return o};
let sky0=TIMES[1],sky1=TIMES[1],skyT=1,now=TIMES[1];

/* ---- outside ---- */
const outside=new V.Scene;outside.fog=new V.Fog(0,34,165);
const sun=new V.DirectionalLight(0,1),hemi=new V.HemisphereLight(0,0,1);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
outside.add(sun,sun.target,hemi);sun.target.position.set(16,4,16);
const skyMat=new V.ShaderMaterial({side:V.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:0},b:{value:0},s:{value:new V.Vector3},c:{value:0},n:night},
 vertexShader:"varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}",
 fragmentShader:`varying vec3 d;uniform vec3 a,b,s,c;uniform float n;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){vec3 v=normalize(d);float t=smoothstep(-.02,.62,v.y);vec3 k=mix(b,a,t);float q=dot(v,s);k=mix(k,c,smoothstep(.9945,.996,q)*.95);k+=c*.16*pow(max(q,0.),9.);
 float band=smoothstep(.02,0.,abs(fract(v.y*7.+.12*sin(v.x*5.+v.z*3.))-.5)-.02-.02*sin(v.x*9.+1.));k=mix(k,b,band*.1*(1.-t));
 vec2 g=floor(vec2(atan(v.x,v.z)*230.,v.y*300.));k+=step(.9982,h(g))*step(.985,n)*smoothstep(.1,.5,v.y)*.55;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`});
const skyBall=new V.Mesh(new V.SphereGeometry(300,32,20),skyMat);skyBall.frustumCulled=false;outside.add(skyBall);
const seaMat=new V.ShaderMaterial({fog:false,uniforms:{a:{value:0},b:{value:0},f:{value:0},t:{value:0},e:{value:new V.Vector3}},
 vertexShader:"varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
 fragmentShader:`varying vec3 w;uniform vec3 a,b,f,e;uniform float t;void main(){float r=distance(w,e);float s=sin(w.z*2.1+sin(w.x*.5+t*.4)*1.3+t*.5)*sin(w.x*.33-t*.22+w.z*.2);
 float l=smoothstep(.72,.8,s)*(1.-smoothstep(30.,95.,r));vec3 k=mix(a,b,.18+.5*smoothstep(10.,150.,r));k=mix(k,b,l*.55);k=mix(k,f,smoothstep(70.,210.,r));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`});
const sea=new V.Mesh(new V.PlaneGeometry(600,600),seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(16,-.12,16);outside.add(sea);
const landM=new V.Mesh(landMesh(),mSolid);landM.receiveShadow=landM.castShadow=true;outside.add(landM);
{/* the peak behind, and the far shore */
  const g=new V.PlaneGeometry(150,64,50,18).toNonIndexed();g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[];
  const hh=(x,z)=>{const u=x/75,b=Math.max(0,1-u*u*1.25),r=Math.min(1,-z/26);const n=Math.sin(x*.19)*1.6+Math.sin(x*.41+z*.3)*1.1+Math.sin(z*.37)*1.2;const edge=Math.abs(x)>16.5?Math.min(1,-z/12):1;return Math.max(-1.4,(6.2*edge*Math.min(1,b*1.5)*(1-Math.max(0,Math.abs(x)-16)/40)+17*r*b*(1-.45*Math.max(0,-z-34)/30)+n*Math.min(1,r*2))*(Math.abs(x)>70?0:1)-.2)};
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-32;p.setXYZ(i,x+16,hh(x,z)-(z>-.5&&Math.abs(x)>16.5?1.2:0),z-.02)}
  for(let i=0;i<p.count;i+=3){const h=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,k=mix(mix(LEAF,GRASS,hash(i,1,1)*.7),L3("#a9a390"),Math.max(0,(h-15)/12));for(let j=0;j<3;j++)c.push(...k)}
  g.setAttribute("color",new V.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new V.Mesh(g,mSolid);m.receiveShadow=true;outside.add(m);
  const S=new Soup,G=new Soup;S.box(16,2.5,-.12,33,7.4,.2,mul(GRANITE,.9));
  for(let i=0;i<130;i++){const h=hash(i,3,3),q=hash(i,5,1),x=-100+i*1.8+h*1.4,z=112+q*22,t=3+h*h*15,w=1.6+q*2.2;S.box(x,t/2-1,z,w,t,w,mix(CONC,C([1,7,0,5][i&3]),.4));for(let y=1;y<t-2;y+=1.1)if(hash(i,y*7|0,2)<.75)G.box(x,y,z-w/2-.03,w*.8,.34,.04,WARM[i%5]);if(h>.86){S.add(T.taper,M(x,t-.6,z,w*2.4,-.8,w*2.4),PALE);S.box(x,t+2,z,.12,4,.12,STEEL)}}
  for(let i=0;i<9;i++)S.add(T.cone,M(-120+i*32,5+hash(i,8,8)*5,165+hash(i,2,8)*14,52,24+hash(i,9,9)*16,30),mix(LEAF,L3("#9aa3a3"),.5));
  outside.add(new V.Mesh(S.geo(),mSolid),new V.Mesh(G.geo(),mGlow));
}
/* things that move: two ferries and three cable pods */
const movers=[];
function mover(fn,make){const S=new Soup,G=new Soup;make(S,G);const g=new V.Group;g.add(new V.Mesh(S.geo(),mSolid),new V.Mesh(G.geo(),mGlow));outside.add(g);movers.push(t=>fn(g,t))}
for(const[k,off,z]of[[5,0,40],[2,.5,58]])mover((g,t)=>{const u=((t*.011+off)%1)*2,b=u>1;g.position.set(b?84-(u-1)*140:-56+u*140,.02*Math.sin(t*1.3),z+(b?6:0));g.rotation.y=b?-Math.PI/2:Math.PI/2},(S,G)=>{S.add(T.half,M(0,.35,1.5,1.7,-1,2.2),C(k));S.box(0,.12,0,1.7,.5,3.2,C(k));S.add(T.half,M(0,.35,-1.5,1.7,-1,2.2),C(k));S.box(0,.7,0,1.45,.62,3.4,PALE);S.box(0,1.08,0,1.7,.1,4,C(0));S.box(0,1.36,.2,1.1,.46,1.8,PALE);S.add(T.cyl,M(0,1.9,-.3,.44,.7,.44),C(2));for(const x of[-.74,.74]){G.box(x,.74,0,.03,.26,3,WARM[0]);G.box(x*.75,1.4,.2,.03,.2,1.5,WARM[1])}});
{const S=new Soup;S.box(-12,9,44,.5,20,.5,CONC);S.box(-12,19,44,2.4,.4,.5,PALE);S.box(-6,6.5,4,.4,13,.4,CONC);const a=new V.Vector3(-12,18.8,44),b=new V.Vector3(-6,13,4),d=b.clone().sub(a);S.add(new V.CylinderGeometry(.03,.03,d.length(),5),new V.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new V.Quaternion().setFromUnitVectors(new V.Vector3(0,1,0),d.clone().normalize()),new V.Vector3(1,1,1)),STEEL);const e=new V.Vector3(-26,9,128),f=e.clone().sub(a);S.add(new V.CylinderGeometry(.04,.04,f.length(),5),new V.Matrix4().compose(a.clone().add(e).multiplyScalar(.5),new V.Quaternion().setFromUnitVectors(new V.Vector3(0,1,0),f.clone().normalize()),new V.Vector3(1,1,1)),STEEL);const m=new V.Mesh(S.geo(),mSolid);outside.add(m);
 for(let i=0;i<3;i++)mover((g,t)=>{let u=(t*.012+i/3)%1;const back=u>.5;u=back?2-u*2:u*2;u<.3?g.position.lerpVectors(b,a,u/.3):g.position.lerpVectors(a,e,(u-.3)/.7);g.position.y-=.95},(S,G)=>{const k=C([3,2,5][i]);S.add(T.ball,M(0,0,0,1.5,1.25,1.5),k);S.add(T.cyl,M(0,.03,0,1.53,.36,1.53),PALE);G.add(T.cyl,M(0,.05,0,1.56,.24,1.56),WARM[i]);S.box(0,.8,0,.05,.5,.05,STEEL)})}

/* ---- inside ---- */
const inside=new V.Scene;inside.background=new V.Color("#1a2125");
const rHemi=new V.HemisphereLight("#fff2e2","#7a6a60",1.5),rSun=new V.DirectionalLight("#ffe2c4",1.5);rSun.position.set(-4,14,16);rSun.target.position.set(5,0,5);rSun.castShadow=true;rSun.shadow.mapSize.set(1024,1024);Object.assign(rSun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});rSun.shadow.bias=-.001;rSun.shadow.normalBias=.03;
inside.add(rHemi,rSun,rSun.target);const bulbs=[...Array(5)].map(()=>{const p=new V.PointLight(0xffffff,0,9,1.6);inside.add(p);return p});
const viewGlass=new V.MeshBasicMaterial({vertexColors:true});

/* ---- signs ---- */
const haloTex=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,"rgba(255,255,255,.42)");g.addColorStop(.45,"rgba(255,255,255,.14)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new V.CanvasTexture(c)})();
const plane=new V.PlaneGeometry(1,1),halos=new Map();
const halo=k=>{let m=halos.get(k);if(!m)halos.set(k,m=new V.MeshBasicMaterial({map:haloTex,color:k,transparent:true,blending:V.AdditiveBlending,depthWrite:false,opacity:.5*night.value,fog:false}));return m};
function addSign(group,s,S){
  const{x,y,z,c}=s,e=signTex(c),n=c.n||2,d=c.r,[dx,dz]=DIR[d],bare=c.p==="roofsign",bl=c.p==="blade";
  let w,h;if(bl){h=n;w=h*e.ar;if(w>.92){w=.92;h=w/e.ar}}else{w=n;h=w/e.ar}
  const mt=new V.MeshBasicMaterial({map:e.tex,transparent:bare,alphaTest:bare?.08:0});mt.userData.lit=c.k!==1;
  const at=(ox,oy,oz,ry)=>{const m=new V.Mesh(plane,mt);m.position.set(ox,oy,oz);m.rotation.y=ry;m.scale.set(w,h,1);group.add(m);
    if(c.k!==1){const g=new V.Mesh(plane,halo(e.tube));g.position.copy(m.position).add(new V.Vector3(Math.sin(ry)*.03,0,Math.cos(ry)*.03));g.rotation.y=ry;g.scale.set(w+1.1,h+1.1,1);g.renderOrder=3;group.add(g)}};
  const a=d*Math.PI/2,box=(cx,cy,cz,su,sv,sw,k)=>S.box(cx,cy,cz,Math.abs(dz)*su+Math.abs(dx)*sw,sv,Math.abs(dx)*su+Math.abs(dz)*sw,k);
  if(bl){const o=-.44+w/2,cx=x+dx*o,cz=z+dz*o,cy=y+h/2+.05;box(cx,cy,cz,.07,h,w,DARK);for(const v of[.12,.88])box(x+dx*-.4,y+h*v,z+dz*-.4,.03,.03,.3,STEEL);
    at(cx+dz*.04,cy,cz-dx*.04,a+Math.PI/2);at(cx-dz*.04,cy,cz+dx*.04,a-Math.PI/2)}
  else if(bare){const cy=y+h/2+.12;box(x,y+.06,z,w,.04,.05,STEEL);box(x-dx*.06,y+h*.55,z-dz*.06,w*.94,.03,.03,STEEL);for(let i=0;i<=n;i++){const u=-w/2+w*i/n;S.box(x+dz*u*.94-dx*.1,y+h*.3,z-dx*u*.94-dz*.1,.03,h*.6,.03,STEEL)}at(x,cy,z,a);at(x-dx*.01,cy,z-dz*.01,a+Math.PI)}
  else{const o=-.43,cy=y+Math.max(.5,h/2+.06);box(x+dx*o,cy,z+dz*o,w,h,.08,DARK);at(x+dx*(o+.045),cy,z+dz*(o+.045),a)}
}
function fill(group,m){
  for(const c of[...group.children]){group.remove(c);if(c.geometry!==plane)c.geometry.dispose();if(c.material.userData.lit!==undefined)c.material.dispose()}
  for(const s of m.signs)addSign(group,s,m.S);
  for(const[k,mt]of[["S",mSolid],["G",mGlow],["B",mLamp],["Q",mGlass]]){const g=m[k].geo();if(g){const o=new V.Mesh(g,mt);if(k==="S")o.castShadow=o.receiveShadow=true;if(k==="Q")o.renderOrder=2;group.add(o)}}
  if(!group.inside)for(const l of m.lamps)if(l[4]){const o=new V.Mesh(plane,halo("#ffca8a"));o.rotation.x=-Math.PI/2;o.position.set(l[0],l[1],l[2]);o.scale.setScalar(l[4]);o.renderOrder=1;group.add(o)}
  tintSigns(group);
}
const tintSigns=g=>g.traverse(o=>{const u=o.material&&o.material.userData.lit;if(u!==undefined)o.material.color.setScalar(u?.74+.26*night.value:g.inside?1:1-.42*night.value)});

/* ---- chunks: only what changed is drawn again ---- */
const CH=8,chunks=[],dirty=new Set;
for(let i=0;i<(W/CH)**2;i++){const g=new V.Group;outside.add(g);chunks.push(g)}
const roomG=new V.Group;roomG.inside=true;inside.add(roomG);let roomDirty=true,roomId=null;
const markAll=()=>{for(let i=0;i<chunks.length;i++)dirty.add(i)};
function mark(x,z){for(let a=Math.max(0,x-4);a<=Math.min(W-1,x+4);a+=4)for(let b=Math.max(0,z-4);b<=Math.min(W-1,z+4);b+=4)dirty.add((a/CH|0)+(b/CH|0)*(W/CH))}
onChange=(id,k)=>{if(id==="all"){markAll();roomDirty=true}else if(id==="city"){if(k>=0)mark(UX(k),UZ(k))}else if(id!=="world")roomDirty=true;touched()};
onFont=(f,t)=>{for(const[k,c]of world.city.cells)if(c.f===f&&(c.t||"")===t)mark(UX(k),UZ(k));roomDirty=true};
let touched=()=>{};
function refresh(limit=99){
  if(dirty.size){let n=0;for(const i of[...dirty]){if(n++>=limit)break;dirty.delete(i);const x=i%(W/CH)*CH,z=(i/(W/CH)|0)*CH;fill(chunks[i],mesh(world.city,x,z,x+CH,z+CH))}gl.shadowMap.needsUpdate=true}
  if(roomDirty&&roomId!==null){roomDirty=false;const r=world.rooms.get(roomId);if(r){const m=mesh(r,0,0,ROOM,ROOM);fill(roomG,m);const[s,b]=roomShell(r);const o=new V.Mesh(s,mSolid);o.receiveShadow=true;roomG.add(o,new V.Mesh(b,viewGlass));
    bulbs.forEach((p,i)=>{const l=m.lamps[i];p.intensity=l?7:0;if(l){p.position.set(l[0],l[1],l[2]);p.color.setRGB(...l[3])}});rHemi.intensity=m.lamps.length?1.15:1.5}gl.shadowMap.needsUpdate=true}
}
function applySky(t){
  now=t;night.value=t.n;outside.fog.color.copy(t.fog);sun.color.copy(t.sun);sun.intensity=t.si;hemi.color.copy(t.sky);hemi.groundColor.copy(t.gr);hemi.intensity=t.hi;
  sun.position.copy(t.dir).normalize().multiplyScalar(50).add(sun.target.position);const u=skyMat.uniforms;u.a.value=t.top;u.b.value=t.hor;u.s.value.copy(t.dir).normalize();u.c.value=t.sun;
  seaMat.uniforms.a.value=t.sea;seaMat.uniforms.b.value=t.sea2;seaMat.uniforms.f.value=t.hor;for(const m of halos.values())m.opacity=.5*t.n;
  viewGlass.color.copy(t.hor).lerp(t.top,.25);for(const g of chunks)tintSigns(g);gl.shadowMap.needsUpdate=true;
}
function setTime(i,quick){sky0=now;sky1=TIMES[i];skyT=quick?1:0;if(quick)applySky(sky1)}

/* ---- small pictures of each piece for the tray ---- */
function thumbs(ids,cb){
  const sc=new V.Scene,h=new V.HemisphereLight("#fff6ea","#9a8a80",2.1),d=new V.DirectionalLight("#fff0dd",2.4);d.position.set(3,6,5);sc.add(h,d);const c=new V.PerspectiveCamera(24,1.1,.1,50),g=new V.Group;sc.add(g);g.inside=true;
  const pr=gl.getPixelRatio(),size=gl.getSize(new V.Vector2),keep=night.value;gl.setPixelRatio(1);gl.setSize(158,144,false);gl.setClearColor(0,0);night.value=.85;const out=document.createElement("canvas");out.width=158;out.height=144;const x=out.getContext("2d");
  for(const id of ids){const s=new Space(PARTS[id].at==="R"?"R":"R"),P=PARTS[id];s.h=id==="pendant"?2:6;if(P.at!=="R")s.kind="X";const p={p:id,c:P.c,r:0,t:{wallsign:"霓虹",blade:"夜市",roofsign:"Hello"}[id],f:id==="blade"?5:id==="wallsign"?3:0,k:0,n:id==="blade"?2:2};
    s.cells.set(K(4,P.fl?FL:0,4),p);if(P.b)s.cells.set(K(4,1,4),{...p});fill(g,mesh(s,3,3,6,6));
    const bb=new V.Box3().setFromObject(g),m=bb.getCenter(new V.Vector3),r=Math.min(1.9,bb.getSize(new V.Vector3).length()/2)*(P.t==="sign"?.62:1);c.position.set(m.x+r*2.3,m.y+r*2.1,m.z+r*4.1);c.lookAt(m);c.updateProjectionMatrix();
    gl.render(sc,c);x.clearRect(0,0,158,144);x.drawImage(view,0,0);cb(id,out.toDataURL())}
  fill(g,{S:new Soup,G:new Soup,B:new Soup,Q:new Soup,signs:[],lamps:[]});night.value=keep;gl.setPixelRatio(pr);gl.setSize(size.x,size.y,false);
}
