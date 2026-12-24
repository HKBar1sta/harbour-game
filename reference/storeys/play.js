/* Storeys: tools, camera, walking and the panels. */
"use strict";
const $=i=>document.getElementById(i),el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const S={space:"city",mode:"build",tool:"place",part:"tong",col:1,rot:0,fill:false,level:null,group:"Buildings",sel:null,first:null,walkBuild:false,sound:true};
const cur=()=>spaceOf(S.space),inRoom=()=>S.space!=="city";
const TOOLS=[["place","Place","B"],["erase","Erase","X"],["paint","Paint","C"],["edit","Change","V"],["enter","Go in","I"],0,["rotate","Turn","R"],["fill","Fill","F"],["level","Level","L"],0,["undo","Undo","Z"],["redo","Redo","Y"]];

/* ---- sound: one soft note a floor ---- */
let ac=null;const SCALE=[0,2,4,7,9];
function note(y,kind="on"){if(!S.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext);const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=196*2**((SCALE[y%5]+12*(y/5|0))/12)*(kind==="off"?.5:1);o.type=kind==="off"?"sine":"triangle";o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+.42);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.45)}catch{}}
let toastT;const toast=t=>{$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>$("toast").classList.remove("on"),2600)};

/* ---- camera for building ---- */
const orbC={t:new V.Vector3(15.5,4.4,20),r:40,a:.36,p:1.27},orbR={t:new V.Vector3(5,1.7,5),r:25,a:.72,p:.95};
const orb=()=>inRoom()?orbR:orbC;
function placeCam(){
  const o=orb(),n=inRoom();o.p=clamp(o.p,.08,n?1.5:1.54);o.r=clamp(o.r,n?5:5,n?40:95);const m=n?ROOM:W;o.t.x=clamp(o.t.x,0,m);o.t.z=clamp(o.t.z,0,m);o.t.y=clamp(o.t.y,0,n?5:26);
  const narrow=innerWidth<innerHeight?1.35:1,r=o.r*narrow;cam.position.set(o.t.x+r*Math.sin(o.p)*Math.sin(o.a),o.t.y+r*Math.cos(o.p),o.t.z+r*Math.sin(o.p)*Math.cos(o.a));if(!n&&cam.position.y<.6)cam.position.y=.6;cam.lookAt(o.t);
}

/* ---- pointing: walk the ray through the grid, cell by cell ---- */
const ray=new V.Raycaster,v2=new V.Vector2;
const BOUND={stall:[.08,0,.08,.92,.9,.92],canopy:[0,.7,0,1,.95,1],lamp:[.32,0,.32,.68,1,.68],tree:[.15,0,.15,.85,1,.85],mast:[.3,0,.3,.7,1,.7],slab:[0,0,0,1,.5,1],note:[.2,0,.2,.8,.5,.8],bed:[0,0,0,1,.65,1],table:[0,0,0,1,.78,1],stool:[.2,0,.2,.8,.5,.8],tv:[0,0,0,1,1,1],radio:[.1,0,.1,.9,.5,.9],pendant:[.05,.3,.05,.95,1,.95],column:[.25,0,.25,.75,1,.75],dome:[.04,0,.04,.96,.55,.96],hoop:[0,0,0,1,1,1],beam:[0,.76,0,1,1,1]};
function bound(c){const P=PARTS[c.p];if(P.fl)return[0,-.02,0,1,.11,1];if(c.p==="wallsign"||c.p==="panel"||c.p==="door"){const[a,b]=DIR[c.r],t=c.p==="door"?.3:.17;return[a>0?0:a<0?1-t:0,0,b>0?0:b<0?1-t:0,a<0?1:a>0?t:1,1,b<0?1:b>0?t:1]}if(c.p==="blade"){const x=DIR[c.r][0];return x?[0,0,.4,1,1,.6]:[.4,0,0,.6,1,1]}if(c.p==="roofsign"){const x=DIR[c.r][0];return x?[.4,0,0,.6,1,1]:[0,0,.4,1,1,.6]}return BOUND[c.p]||[0,0,0,1,1,1]}
function boxHit(o,d,b,x,y,z){let t0=-1e9,t1=1e9,ax=0;for(let i=0;i<3;i++){const c=[x,y,z][i],lo=c+b[i],hi=c+b[i+3],p=o.getComponent(i),q=d.getComponent(i);if(Math.abs(q)<1e-9){if(p<lo||p>hi)return null;continue}let a=(lo-p)/q,e=(hi-p)/q;if(a>e)[a,e]=[e,a];if(a>t0){t0=a;ax=i}t1=Math.min(t1,e)}if(t0>t1||t1<0)return null;const n=[0,0,0];n[ax]=-Math.sign(d.getComponent(ax));return{t:t0,n}}
/* signs and doors are bigger than their cell; tools that pick things up use their real size */
function bigBound(c){
  if(c.p==="door"){const[a,b]=DIR[c.r];return a?[a>0?0:.6,0,-.35,a>0?.4:1,3.2,1.35]:[-.35,0,b>0?0:.6,1.35,3.2,b>0?.4:1]}
  if(PARTS[c.p].t!=="sign")return null;const ar=signTex(c).ar,n=c.n||2,[a,b]=DIR[c.r];
  if(c.p==="blade"){const w=Math.min(.92,n*ar),h=Math.min(n,.92/ar);return a?[a>0?0:1-w,0,.4,a>0?w:1,h,.6]:[.4,0,b>0?0:1-w,.6,h,b>0?w:1]}
  const h=n/ar,m=c.p==="wallsign"?(a||b)>0?[0,.17]:[.83,1]:[.4,.6],y0=c.p==="wallsign"?Math.max(.5,h/2+.06)-h/2:.05;return a?[m[0],y0,.5-n/2,m[1],y0+h,.5+n/2]:[.5-n/2,y0,m[0],.5+n/2,y0+h,m[1]];
}
function castRay(o,d,far=400,big=false){
  const a=castCells(o,d,far);if(!big||S.level!==null&&S.mode==="build")return a;let best=a,t=a?a.t:far;
  for(const[k,c]of cur().cells){const b=PARTS[c.p].t&&bigBound(c);if(!b)continue;const x=UX(k),y=UY(k)%FL,z=UZ(k),h=boxHit(o,d,b,x,y,z);if(h&&h.t>0&&h.t<t){t=h.t;best={x,y,z,n:h.n,on:k,adj:[x+h.n[0],y+h.n[1],z+h.n[2]],t}}}
  return best;
}
function castCells(o,d,far){
  const s=cur(),n=s.w,h=s.h;
  if(S.level!==null&&S.mode==="build"){const y=S.level+.02,t=(y-o.y)/d.y;if(!(t>0))return null;const x=Math.floor(o.x+d.x*t),z=Math.floor(o.z+d.z*t);if(!s.in(x,S.level,z))return null;const k=K(x,S.level,z),fl=K(x,S.level+FL,z);return{x,y:S.level,z,n:[0,1,0],on:s.cells.has(k)?k:s.cells.has(fl)?fl:null,adj:[x,S.level,z],lock:true}}
  const b=boxHit(o,d,[0,0,0,n,h,n],0,0,0);if(!b)return null;
  let t=Math.max(b.t,0)+1e-4,guard=0,px=null,nn=b.t>0?b.n:[0,1,0];
  let x=Math.floor(o.x+d.x*t),y=Math.floor(o.y+d.y*t),z=Math.floor(o.z+d.z*t);
  const st=[d.x,d.y,d.z].map(Math.sign),dt=[d.x,d.y,d.z].map(q=>q?Math.abs(1/q):1e9),c=[x,y,z],T=[0,1,2].map(i=>{const q=d.getComponent(i),p=o.getComponent(i);return q>0?(c[i]+1-p)/q:q<0?(c[i]-p)/q:1e9});
  while(guard++<200&&t<far){
    [x,y,z]=c;
    if(!s.in(x,y,z)){
      if(!px)return null;
      if(s.kind==="R"){if(nn[1]<0)return null;return{x:px[0],y:px[1],z:px[2],n:nn,on:null,adj:px,wall:!nn[1],t}}
      return y<0?{n:[0,1,0],on:null,adj:px,t}:null;
    }
    if(s.earth(x,y,z))return{n:nn,on:null,adj:px,t};
    let best=null;for(const k of[K(x,y,z),K(x,y+FL,z)]){const q=s.cells.get(k);if(!q)continue;const hit=boxHit(o,d,bound(q),x,y,z);if(hit&&(!best||hit.t<best.t))best={...hit,k,q}}
    if(best){const m=best.n,inner=PARTS[best.q.p].fl&&m[1]>0,adj=inner?[x,y,z]:[x+m[0],y+m[1],z+m[2]];return{x,y,z,n:m,on:best.k,adj,t:best.t}}
    px=[x,y,z];const i=T[0]<T[1]?(T[0]<T[2]?0:2):T[1]<T[2]?1:2;t=T[i];T[i]+=dt[i];c[i]+=st[i];nn=[0,0,0];nn[i]=-st[i];
  }
  return null;
}
function pick(px,py){placeOnly();v2.set(px/innerWidth*2-1,1-py/innerHeight*2);ray.setFromCamera(v2,cam);return castRay(ray.ray.origin,ray.ray.direction,S.mode==="walk"?(inRoom()?9:6):400,S.tool!=="place")}
const placeOnly=()=>{cam.updateMatrixWorld()};
/* where a new piece would go, and which way it would face */
function landing(h){
  if(!h||!h.adj)return null;const s=cur(),P=PARTS[S.part];let[x,y,z]=h.adj;
  const taken=()=>!s.in(x,y,z)||s.earth(x,y,z)||s.cells.has(P.fl?K(x,y+FL,z):K(x,y,z));
  if(taken()&&!h.lock&&h.n[1]>0)y++;
  if(taken())return null;
  let r=S.rot;const side=h.n[1]===0?DIR.findIndex(([a,b])=>a===h.n[0]&&b===h.n[2]):-1;
  if(P.r&&side>=0&&(P.t||P.g==="Furniture"))r=side;
  if(S.part==="stairs"&&!S.turned){const q=DIR.findIndex(([a,b])=>(s.earth(x+a,y,z+b)&&!s.earth(x+a,y+1,z+b)&&!s.get(x+a,y+1,z+b))||s.under(x+a,y+1,z+b));if(q>=0)r=q}
  return{x,y,z,r};
}

/* ---- doing things ---- */
const SAMPLE=["夜香花店","Moon & Sons","未來冰室","Half Past","銀河大廈","Second Floor","海風","Encore"];let sampleN=0;
function newCell(r){const P=PARTS[S.part],c={p:S.part,c:S.col,r:P.r?r:0};if(P.t==="sign"){c.t=SAMPLE[sampleN++%SAMPLE.length];c.f=S.face??sampleN%6;c.k=S.style??0;c.n=S.size??2}if(P.t==="note")c.t="";if(P.t==="door")c.l=-1;return c}
function put(l){if(total()>=MAXCELLS){toast("The hill is full. Erase something to make room.");return false}setCell(S.space,K(l.x,PARTS[S.part].fl?l.y+FL:l.y,l.z),newCell(l.r));return true}
function act(h,alt){
  if(!h)return;const s=cur();
  if(alt){if(h.on!==null){setCell(S.space,h.on,null);note(UY(h.on)%FL,"off");endStroke();if(S.sel&&S.sel.k===h.on)closeSide()}return}
  if(S.fill&&["place","erase","paint"].includes(S.tool)){
    const c=S.tool==="place"?landing(h):h.on!==null?{x:UX(h.on),y:UY(h.on)%FL,z:UZ(h.on),r:0}:null;if(!c)return;
    if(!S.first){S.first=c;toast("Now click the opposite corner");return}
    const a=S.first,lo=[0,1,2].map(i=>Math.min([a.x,a.y,a.z][i],[c.x,c.y,c.z][i])),hi=[0,1,2].map(i=>Math.max([a.x,a.y,a.z][i],[c.x,c.y,c.z][i]));S.first=null;
    let n=0;for(let z=lo[2];z<=hi[2];z++)for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++){
      if(S.tool==="place"){const k=K(x,PARTS[S.part].fl?y+FL:y,z);if(s.earth(x,y,z)||s.cells.has(k))continue;if(!put({x,y,z,r:a.r}))return endStroke();n++}
      else for(const k of[K(x,y,z),K(x,y+FL,z)]){const q=s.cells.get(k);if(!q)continue;setCell(S.space,k,S.tool==="erase"?null:{...q,c:S.col});n++}}
    endStroke();note(hi[1],S.tool==="erase"?"off":"on");toast(`${n} ${n===1?"piece":"pieces"} ${S.tool==="place"?"placed":S.tool==="erase"?"erased":"painted"}`);return}
  if(S.tool==="place"){const l=landing(h);if(!l)return;if(!put(l))return;const k=K(l.x,PARTS[S.part].fl?l.y+FL:l.y,l.z);endStroke();note(l.y);if(PARTS[S.part].t)select(k,true);else closeSide()}
  else if(S.tool==="erase"){if(h.on===null)return;setCell(S.space,h.on,null);endStroke();note(UY(h.on)%FL,"off");closeSide()}
  else if(S.tool==="paint"){if(h.on===null)return;const q=s.cells.get(h.on);if(q.c!==S.col){setCell(S.space,h.on,{...q,c:S.col});endStroke();note(UY(h.on)%FL)}}
  else if(S.tool==="edit"){h.on===null?closeSide():select(h.on)}
  else if(S.tool==="enter"){const q=h.on!==null&&s.cells.get(h.on);if(q&&PARTS[q.p].b)goIn(h.on);else if(q&&q.p==="door")follow(q);else toast(inRoom()?"Click a door to follow it":"Click any building to go inside")}
}
const change=(k,o)=>{const q=cur().cells.get(k);if(q){setCell(S.space,k,{...q,...o});endStroke()}};

/* ---- the panel for signs, notes, doors and rooms ---- */
function closeSide(){S.sel=null;$("side").hidden=true}
const swatches=(v,fn)=>{const d=el("div",{className:"chips sw"});COLOURS.forEach((c,i)=>{const b=el("button",{title:COLOUR_NAMES[i],ariaLabel:COLOUR_NAMES[i],ariaPressed:String(i===v)});b.style.background=c;b.onclick=()=>{[...d.children].forEach(x=>x.ariaPressed=String(x===b));fn(i)};d.append(b)});return d};
const chips=(list,v,fn,style)=>{const d=el("div",{className:"chips"});list.forEach(([t,val],i)=>{const b=el("button",{textContent:t,ariaPressed:String(val===v)});if(style)style(b,val);b.onclick=()=>{[...d.children].forEach(x=>x.ariaPressed=String(x===b));fn(val)};d.append(b)});return d};
const lab=(t,f)=>{const l=el("label",{textContent:t});if(f){f.id=f.id||"f"+Math.random().toString(36).slice(2,8);l.htmlFor=f.id}return l};
const roomTitle=k=>{const r=world.rooms.get(k);return r&&r.name||`Room on floor ${UY(k)-world.city.land(UX(k),UZ(k))+1}`};
function select(k,fresh){
  const s=cur(),q=s.cells.get(k);if(!q)return closeSide();S.sel={k,id:S.space};
  const P=PARTS[q.p],d=$("side");d.hidden=false;d.textContent="";d.scrollTop=0;const x=el("button",{className:"close",textContent:"×",ariaLabel:"Close"});x.onclick=closeSide;d.append(x,el("h2",{textContent:P.n}));
  const live=()=>cur().cells.get(k);
  if(P.t==="sign"){
    const i=el("input",{type:"text",maxLength:40,value:q.t||"",autocomplete:"off"});let was=null;/* one undo step for a whole edit */
    i.oninput=()=>{const c=live();if(!c)return;if(!was)was={...c};spaceOf(S.space).cells.set(k,{...c,t:i.value});onChange(S.space,k)};
    i.onchange=()=>{const c=live();if(c&&was){past.push([{id:S.space,k,a:was,b:{...c}}]);future.length=0;was=null;save()}};
    d.append(lab("What it says",i),i,lab("Lettering"),chips(FACES.map((f,n)=>[f[0],n]),q.f|0,v=>{S.face=v;change(k,{f:v})},(b,v)=>{b.style.fontFamily=FACES[v][1];b.style.fontWeight=FACES[v][2];needFont(v,FACES[v][0])}),
      lab("Made of"),chips([["Neon",0],["Paint",1],["Light box",2]],q.k|0,v=>{S.style=v;change(k,{k:v})}),lab("Size"),chips([1,2,3,4,5,6].map(n=>[String(n),n]),q.n||2,v=>{S.size=v;change(k,{n:v})}),lab("Colour"),swatches(q.c,v=>change(k,{c:v})));
    if(fresh&&matchMedia("(hover:hover)").matches)setTimeout(()=>{i.focus();i.select()},30);
  }else if(P.t==="note"){
    const i=el("textarea",{maxLength:400,rows:6,value:q.t||"",placeholder:"Whoever walks past will read this."});i.onchange=()=>change(k,{t:i.value});let tt;i.oninput=()=>{clearTimeout(tt);tt=setTimeout(()=>{if(live())change(k,{t:i.value})},900)};d.append(lab("What it says",i),i);if(fresh&&matchMedia("(hover:hover)").matches)setTimeout(()=>i.focus(),30);
  }else if(P.t==="door"){
    const i=el("select");i.append(new Option("The street outside",-1));for(const[r]of world.rooms)if(String(r)!==S.space&&world.city.cells.has(r))i.append(new Option(roomTitle(r),r));i.value=String(q.l);if(i.selectedIndex<0)i.value="-1";i.onchange=()=>change(k,{l:+i.value});
    const go=el("button",{className:"ok",textContent:"Go through"});go.onclick=()=>follow(live());d.append(lab("Opens into",i),i,el("p",{textContent:"Rooms you have been inside are listed here, wherever they are on the hill."}),el("div",{className:"row"},go));
  }else if(P.b){
    const r=world.rooms.get(k),i=el("input",{type:"text",maxLength:40,value:r?r.name:"",placeholder:roomTitle(k)});i.onchange=()=>{roomFor(k);setProps(k,{name:i.value})};const go=el("button",{className:"ok",textContent:"Go in"});go.onclick=()=>goIn(k);
    d.append(lab("Name of the room",i),i,lab("Outside colour"),swatches(q.c,v=>change(k,{c:v})),el("div",{className:"row"},go));
  }else d.append(lab("Colour"),swatches(q.c,v=>change(k,{c:v})));
  const row=el("div",{className:"row"});if(P.r){const b=el("button",{className:"plain",textContent:"Turn"});b.onclick=()=>change(k,{r:(live().r+1)%4});row.append(b)}
  const del=el("button",{className:"plain",textContent:"Erase"});del.onclick=()=>{setCell(S.space,k,null);endStroke();closeSide()};row.append(del);d.append(row);
}
function roomPanel(){
  const r=cur(),id=S.space,d=$("side");S.sel=null;d.hidden=false;d.textContent="";const x=el("button",{className:"close",textContent:"×",ariaLabel:"Close"});x.onclick=closeSide;const i=el("input",{type:"text",maxLength:40,value:r.name,placeholder:roomTitle(+id)});i.onchange=()=>{setProps(id,{name:i.value});head()};
  d.append(x,el("h2",{textContent:"This room"}),lab("Name",i),i,lab("Walls"),swatches(r.wall,v=>setProps(id,{wall:v})),lab("Floor"),swatches(r.floor,v=>setProps(id,{floor:v})));
}

/* ---- going in and out ---- */
let came=null;
function goIn(k,walking=S.mode==="walk"){
  if(!inRoom()&&walking)came={x:me.x,y:me.y,z:me.z,a:me.a};
  roomFor(k);closeSide();S.space=String(k);roomId=k;S.first=null;S.level=null;roomDirty=true;
  if(!PARTS[S.part].at.includes("R")){S.part="table";S.group="Furniture";S.col=PARTS.table.c}if(!["Furniture","Shapes","Letters"].includes(S.group))S.group="Furniture";
  if(S.tool==="enter")S.tool="place";if(walking)standInRoom();S.lastRoom=k;tray();head();rail();if(!S.toldRoom){S.toldRoom=1;toast(walking?"You are inside. Every door leads somewhere.":"Furnish it, then link a door to another room")}
}
function goOut(){
  if(!inRoom())return;const k=roomId;closeSide();S.space="city";roomId=null;S.first=null;S.level=null;if(!PARTS[S.part].at.includes("C")){S.part="tong";S.group="Buildings";S.col=PARTS.tong.c}if(!["Buildings","Streets","Shapes","Letters"].includes(S.group))S.group="Buildings";
  if(S.mode==="walk"){if(came&&k===came.k0)Object.assign(me,came);else outsideOf(k);came=null}gl.shadowMap.needsUpdate=true;tray();head();rail();
}
function follow(c){if(c.l>=0&&world.city.cells.has(c.l)&&PARTS[world.city.cells.get(c.l).p].b)goIn(c.l);else goOut()}

/* ---- walking ---- */
const me={x:14,y:1,z:23,a:0,p:0,vy:0,ground:true},keys=new Set;
const scale=()=>inRoom()?{h:2.75,eye:2.55,r:.42,step:.62,run:5.2,g:26,j:8.6}:{h:.56,eye:.52,r:.14,step:.3,run:1.9,g:9,j:3.4};
function spans(s,x,y,z,u,w){/* solid parts of one cell above the point (u,w) */
  if(s.earth(x,y,z))return[[0,1]];const o=[],c=s.get(x,y,z);if(s.under(x,y,z))o.push([0,.1]);
  if(c){const q=PARTS[c.p].s;if(q==="full")o.push([0,1]);else if(q==="half")o.push([0,c.p==="table"?.78:c.p==="bed"?.55:.5]);else if(q==="ramp"){const[a,b]=DIR[c.r];o.push([0,clamp(.5+(u-.5)*a+(w-.5)*b,0,1)])}else if(q==="pole"){if(Math.hypot(u-.5,w-.5)<.2)o.push([0,1])}else if(q==="wall"){const[a,b]=DIR[c.r],m=(u-.5)*a+(w-.5)*b;if(m<-.36)o.push([0,1])}}
  return o;
}
function floorAt(s,px,pz,top){
  const x=Math.floor(px),z=Math.floor(pz);if(!s.in(x,0,z))return s.kind==="C"&&px>0&&px<W&&pz>-.5?-9:-9;
  for(let y=Math.min(s.h-1,Math.floor(top+1e-6));y>=0;y--){let b=-1;for(const[,hi]of spans(s,x,y,z,px-x,pz-z))if(y+hi<=top+1e-6)b=Math.max(b,y+hi);if(b>=0)return b}
  return s.kind==="R"?0:-9;
}
function blocked(s,px,pz,y){
  const q=scale(),x=Math.floor(px),z=Math.floor(pz);if(!s.in(x,0,z))return true;
  for(let c=Math.max(0,Math.floor(y));c<=Math.min(s.h-1,Math.floor(y+q.h));c++)for(const[lo,hi]of spans(s,x,c,z,px-x,pz-z))if(c+hi>y+q.step&&c+lo<y+q.h)return true;
  return s.kind==="R"&&y+q.h>s.h;
}
const fits=(s,x,z,y)=>{const r=scale().r;for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]])if(blocked(s,x+a,z+b,y))return false;return true};
function standInRoom(){Object.assign(me,{x:5,y:0,z:8.9,a:0,p:-.04,vy:0});const s=cur();if(!fits(s,me.x,me.z,0))out:for(let z=9;z>=0;z--)for(let x=0;x<ROOM;x++)if(fits(s,x+.5,z+.5,0)){me.x=x+.5;me.z=z+.5;break out}}
function outsideOf(k){
  const s=world.city,x=UX(k),y=UY(k),z=UZ(k);for(let yy=y;yy>=0;yy--)for(let d=0;d<4;d++){const[a,b]=DIR[d],nx=x+a,nz=z+b;if(!s.in(nx,yy,nz))continue;const f=floorAt(s,nx+.5,nz+.5,yy+.35);if(f>=yy-.01&&fits(s,nx+.5,nz+.5,f))return Object.assign(me,{x:nx+.5,y:f,z:nz+.5,a:Math.atan2(-a,-b),p:0,vy:0})}
  spawn();
}
function spawn(){/* the walkable spot nearest the middle of the view */
  const s=world.city,t=orbC.t;let best=null;for(let z=0;z<W;z++)for(let x=0;x<W;x++){if(!s.land(x,z)&&![...Array(6).keys()].some(y=>s.under(x,y,z)))continue;const f=floorAt(s,x+.5,z+.5,s.land(x,z)+.4);if(f<0||!fits(s,x+.5,z+.5,f))continue;const paved=(s.under(x,s.land(x,z),z)?0:5)+DIR.reduce((n,[a,b])=>n+(fits(s,x+.5+a,z+.5+b,f)?0:1.6)+(fits(s,x+.5+a*2,z+.5+b*2,f)?0:.8),0),q=Math.hypot(x+.5-t.x,z+.5-t.z-3)+paved+(z>s.w-2?9:0);if(!best||q<best.q)best={q,x:x+.5,z:z+.5,y:f}}
  if(best)Object.assign(me,{x:best.x,y:best.y,z:best.z,vy:0,p:.1,a:openView(s,best)})
}
function openView(s,m){/* face the longest clear line that ends at something built */let q=-1,a=0;for(let i=0;i<16;i++){const t=i*Math.PI/8,dx=-Math.sin(t),dz=-Math.cos(t);let d=.5;while(d<11&&!blocked(s,m.x+dx*d,m.z+dz*d,m.y))d+=.5;let near=0;for(let k=1;k<9;k++)for(let y=0;y<3;y++)for(const e of[-1.5,1.5])if(s.b(Math.floor(m.x+dx*k-dz*e),Math.floor(m.y)+y,Math.floor(m.z+dz*k+dx*e)))near++;const v=Math.min(d,8)+near*.35;if(v>q){q=v;a=t}}return a}
const stick={x:0,y:0};let lock=false;
function step(dt){
  const s=cur(),q=scale();let f=(keys.has("KeyW")||keys.has("ArrowUp")?1:0)-(keys.has("KeyS")||keys.has("ArrowDown")?1:0)-stick.y,r=(keys.has("KeyD")?1:0)-(keys.has("KeyA")?1:0)+stick.x;
  if(keys.has("ArrowLeft"))me.a+=dt*1.9;if(keys.has("ArrowRight"))me.a-=dt*1.9;
  const l=Math.hypot(f,r);if(l>1){f/=l;r/=l}const v=q.run*(keys.has("ShiftLeft")?1.8:1)*dt,dx=(-Math.sin(me.a)*f+Math.cos(me.a)*r)*v,dz=(-Math.cos(me.a)*f-Math.sin(me.a)*r)*v;
  /* railings: on a walkway you cannot stroll off a drop, though you can jump it */
  const rail=(x,z)=>me.ground&&!inRoom()&&s.under(Math.floor(me.x),Math.round(me.y),Math.floor(me.z))&&floorAt(s,x+Math.sign(dx)*(x!==me.x?q.r:0),z+Math.sign(dz)*(z!==me.z?q.r:0),me.y+q.step)<me.y-.7;
  if(dx&&!rail(me.x+dx,me.z)&&fits(s,me.x+dx,me.z,me.y))me.x+=dx;if(dz&&!rail(me.x,me.z+dz)&&fits(s,me.x,me.z+dz,me.y))me.z+=dz;
  if(keys.has("Space")&&me.ground){me.vy=q.j;me.ground=false}
  me.vy-=q.g*dt;let y=me.y+me.vy*dt;let fl=-9;const rr=q.r*.6;for(const[a,b]of[[0,0],[rr,0],[-rr,0],[0,rr],[0,-rr]])fl=Math.max(fl,floorAt(s,me.x+a,me.z+b,me.y+q.step));
  if(me.vy<=0&&(y<=fl||(me.ground&&me.y-fl<q.step))){y=fl;me.vy=0;me.ground=true}else{me.ground=false;if(me.vy>0&&!fits(s,me.x,me.z,y)){me.vy=0;y=me.y}}
  me.y=y;if(me.y<-1.2){toast("Mind the harbour");spawn()}
  me.bob=(me.bob||0)+(l?dt*9:0);me.eye=(me.eye??me.y)+(me.y-(me.eye??me.y))*Math.min(1,dt*14);if(Math.abs(me.eye-me.y)>1.5)me.eye=me.y;
  cam.position.set(me.x,me.eye+q.eye+Math.sin(me.bob)*.012*q.h,me.z);cam.rotation.set(me.p,me.a,0,"YXZ");
}
let near=null;
function lookAround(){
  const s=cur(),q=scale();let note=null,nd=inRoom()?2.6:1.15;
  const R=inRoom()?3:1;for(let y=Math.max(0,Math.floor(me.y)-1);y<=me.y+2;y++)for(let z=Math.floor(me.z)-R;z<=me.z+R;z++)for(let x=Math.floor(me.x)-R;x<=me.x+R;x++){const c=s.get(x,y,z);if(c&&c.p==="note"&&c.t){const d=Math.hypot(x+.5-me.x,z+.5-me.z,(y-me.y)*.7);if(d<nd){nd=d;note=c.t}}}
  const card=$("card");card.hidden=!note||!$("side").hidden;if(note&&card.textContent!==note)card.textContent=note;
  let a=null;const dir=new V.Vector3(-Math.sin(me.a)*Math.cos(me.p),Math.sin(me.p),-Math.cos(me.a)*Math.cos(me.p)),h=castRay(cam.position,dir,inRoom()?4.4:1.5,inRoom()),c=h&&h.on!=null&&s.cells.get(h.on);
  if(inRoom()){if(c&&c.p==="door")a={t:c.l>=0&&world.rooms.has(c.l)?`Go to ${roomTitle(c.l)}`:"Go outside",f:()=>follow(c)};else if(Math.hypot(me.x-5,me.z-10)<2.2&&Math.cos(me.a)<.1)a={t:"Go outside",f:goOut}}
  else if(c&&PARTS[c.p].b)a={t:`Go into ${world.rooms.has(h.on)?roomTitle(h.on):"this room"}`,f:()=>{const k=h.on;goIn(k);came&&(came.k0=k)}};
  if(inRoom()&&!a&&Math.hypot(me.x-5,me.z-10)<1.6)a={t:"Go outside",f:goOut};
  const t=a?a.t+(touch?"":"  (E)"):"";near=a;const b=$("act");if(b.textContent!==t)b.textContent=t;b.hidden=!a||(!card.hidden&&false);card.style.bottom=a?"112px":"60px";
}

/* ---- modes ---- */
let touch=matchMedia("(pointer:coarse)").matches;
function setMode(m){
  if(m===S.mode)return;closeSide();S.mode=m;S.first=null;document.body.classList.toggle("walking",m==="walk");$("mBuild").ariaPressed=String(m==="build");$("mWalk").ariaPressed=String(m==="walk");
  for(const i of["stick","jump"])$(i).hidden=!(m==="walk"&&touch);$("cross").hidden=m!=="walk";if(m==="walk"){me.eye=undefined;inRoom()?standInRoom():spawn();view.focus();hint()}else{$("card").hidden=$("act").hidden=$("hint").hidden=true;if(document.pointerLockElement)document.exitPointerLock();if(!inRoom()){orbC.t.set(me.x,Math.max(1,me.y),me.z)}}
  cam.fov=m==="walk"?68:32;cam.near=m==="walk"?.03:.5;cam.updateProjectionMatrix();ghost.visible=false;
}
let hintT;function hint(){if(touch)return;const h=$("hint");h.textContent=S.walkBuild?"Click places, right-click erases. B puts your tools away":"WASD to walk, drag to look, Space to jump, B to build from here, Esc to go back";h.hidden=false;clearTimeout(hintT);hintT=setTimeout(()=>h.hidden=true,8000)}
function head(){
  const d=$("district"),r=inRoom();d.value=r?cur().name:world.name;d.placeholder=r?roomTitle(roomId):"Name this district";d.setAttribute("aria-label",r?"Room name":"District name");const p=$("sub");p.textContent="";
  if(r){const b=el("button",{className:"btn dark",textContent:"Back outside"}),q=el("button",{className:"btn",textContent:"Walls and floor"});b.onclick=goOut;q.onclick=roomPanel;q.id="bRoom";const w=el("span",{});w.style.cssText="display:flex;gap:6px;margin-top:8px;font-style:normal;font-family:var(--sans)";w.append(b,q);p.append(w)}
  else p.textContent=saveState==="off"?"This browser is not saving. Copy a code from Share before you go.":"Saved in this browser";
  [...$("times").children].forEach((b,i)=>b.ariaPressed=String(i===world.time));
}
$("district").onchange=e=>{const v=e.target.value.trim();if(inRoom())setProps(S.space,{name:v});else setProps("world",{name:v||"Untitled"});head()};$("district").onkeydown=e=>{if(e.key==="Enter")e.target.blur()};
onSave=()=>{if(!inRoom()&&saveState==="off")head()};

/* ---- tray and rail ---- */
const pics={};
function rail(){
  const r=$("rail");r.textContent="";for(const t of TOOLS){if(!t){r.append(el("hr"));continue}const[id,n,key]=t,on=id==="fill"?S.fill:id==="level"?S.level!==null:S.tool===id;const b=el("button",{textContent:id==="level"&&on?`Level ${S.level}`:n,title:`${n} (${key})`});if(!["rotate","undo","redo"].includes(id))b.ariaPressed=String(on);if(id==="undo")b.disabled=!past.length;if(id==="redo")b.disabled=!future.length;b.onclick=()=>tool(id);r.append(b)}
}
function tool(id){
  if(id==="undo"||id==="redo"){closeSide();if(!(id==="undo"?undo():redo()))return;if(inRoom()&&!world.rooms.has(roomId))goOut();note(id==="undo"?2:4);head()}
  else if(id==="rotate"){S.rot=(S.rot+1)%4;S.turned=true;if(S.sel){const q=cur().cells.get(S.sel.k);if(q&&PARTS[q.p].r)change(S.sel.k,{r:(q.r+1)%4})}ghostKey=""}
  else if(id==="fill"){S.fill=!S.fill;S.first=null;if(S.fill)toast("Fill: click one corner, then the opposite one")}
  else if(id==="level"){if(S.level!==null)S.level=null;else{S.level=hover&&hover.adj?hover.adj[1]:inRoom()?0:3;toast("Level: pieces stay on this storey. Q and E move it.")}}
  else{S.tool=id;S.first=null;if(id!=="edit")closeSide();if(id==="enter")toast(inRoom()?"Click a door to follow it":"Click any building to go inside")}
  rail();
}
function tray(){
  const code=inRoom()?"R":"C",gs=[...new Set(Object.values(PARTS).filter(p=>p.at.includes(code)).map(p=>p.g))],g=$("groups"),p=$("parts"),c=$("colours");g.textContent=p.textContent=c.textContent="";
  for(const n of gs){const b=el("button",{textContent:n,ariaPressed:String(n===S.group)});b.onclick=()=>{S.group=n;const f=Object.keys(PARTS).find(i=>PARTS[i].g===n&&PARTS[i].at.includes(code));choose(f)};g.append(b)}
  for(const id in PARTS){const P=PARTS[id];if(P.g!==S.group||!P.at.includes(code))continue;const b=el("button",{ariaPressed:String(id===S.part)},el("img",{src:pics[id]||"data:,",alt:""}),P.n);b.onclick=()=>choose(id);p.append(b)}
  COLOURS.forEach((h,i)=>{const b=el("button",{title:COLOUR_NAMES[i],ariaLabel:COLOUR_NAMES[i],ariaPressed:String(i===S.col)});b.style.background=h;b.onclick=()=>{S.col=i;ghostKey="";[...c.children].forEach(x=>x.ariaPressed=String(x===b))};c.append(b)});
  document.documentElement.style.setProperty("--dock",$("dock").offsetHeight+"px");
}
new ResizeObserver(()=>document.documentElement.style.setProperty("--dock",$("dock").offsetHeight+"px")).observe($("dock"));
function choose(id){const x=$("parts").scrollLeft,same=PARTS[id].g===PARTS[S.part].g;if(S.part!==id){S.part=id;S.col=PARTS[id].c;S.turned=false}S.tool="place";S.first=null;S.group=PARTS[id].g;closeSide();tray();rail();ghostKey="";if(same)$("parts").scrollLeft=x}

/* ---- the ghost: shows what a click will do ---- */
const ghost=new V.Group,edge=new V.LineSegments(new V.EdgesGeometry(new V.BoxGeometry(1,1,1)),new V.LineBasicMaterial({color:"#fff8ee",depthTest:false,transparent:true,opacity:.9}));edge.renderOrder=9;ghost.add(edge);const gm=new V.Mesh(new V.BufferGeometry,new V.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.6,depthWrite:false}));ghost.add(gm);
const grid=new V.GridHelper(1,1);let gridKey="";let ghostKey="",hover=null;
function showGhost(){
  const scene=inRoom()?inside:outside;if(ghost.parent!==scene)scene.add(ghost);ghost.visible=false;
  const lvl=S.level!==null&&S.mode==="build";const gk=lvl?S.space+S.level:"";if(gk!==gridKey){gridKey=gk;grid.removeFromParent();if(lvl){const n=cur().w;grid.geometry.dispose();grid.geometry=new V.GridHelper(n,n,0xffffff,0xffffff).geometry;grid.material.color.set("#fff4e6");grid.material.vertexColors=false;grid.material.transparent=true;grid.material.opacity=.28;grid.position.set(n/2,S.level+.02,n/2);scene.add(grid)}}
  if((S.mode==="walk"&&!S.walkBuild)||!hover||drag&&drag.moved||touch&&S.mode==="build"&&!S.first)return;
  const l=S.tool==="place"?landing(hover):null;let c=l;if(S.tool!=="place"){if(hover.on===null)return;c={x:UX(hover.on),y:UY(hover.on)%FL,z:UZ(hover.on)}}if(!c)return;ghost.visible=true;
  if(S.first){const a=S.first,m=k=>[Math.min(a[k],c[k]),Math.max(a[k],c[k])+1],[x0,x1]=m("x"),[y0,y1]=m("y"),[z0,z1]=m("z");ghost.position.set(0,0,0);edge.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);edge.scale.set(x1-x0,y1-y0,z1-z0);gm.visible=false;return}
  ghost.position.set(c.x,c.y,c.z);const b=l?[0,0,0,1,PARTS[S.part].fl?.12:1,1]:bigBound(cur().cells.get(hover.on))||bound(cur().cells.get(hover.on));edge.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);edge.scale.set(b[3]-b[0]+.02,b[4]-b[1]+.02,b[5]-b[2]+.02);
  gm.visible=!!l;if(l){const key=S.part+S.col+l.r+S.space.length;if(key!==ghostKey){ghostKey=key;const s=new Space("R");s.kind="X";s.h=6;s.cells.set(K(4,PARTS[S.part].fl?FL:0,4),{p:S.part,c:S.col,r:l.r,t:"字"});const m=mesh(s,4,4,5,5);for(const q of m.signs){const[a,e]=DIR[l.r];S.part==="blade"?m.S.box(4.5+a*-.1,.7,4.5+e*-.1,a?.6:.07,1.3,e?.6:.07,C(S.col)):m.S.box(4.5-(S.part==="wallsign"?a*.42:0),.5,4.5-(S.part==="wallsign"?e*.42:0),a?.07:1.6,.6,e?.07:1.6,C(S.col))}const g=m.S.geo()||m.B.geo()||m.Q.geo();gm.geometry.dispose();gm.geometry=g;gm.position.set(-4,0,-4)}}
}

/* ---- hands ---- */
let drag=null;const fingers=new Map;let pinch=null,mouse=[-1,-1];
view.addEventListener("pointerdown",e=>{
  touch=e.pointerType==="touch"?true:touch&&e.pointerType!=="mouse";view.focus({preventScroll:true});if(document.activeElement!==view)document.activeElement.blur?.();fingers.set(e.pointerId,[e.clientX,e.clientY]);try{view.setPointerCapture(e.pointerId)}catch{}
  if(fingers.size===2){drag=null;const[a,b]=[...fingers.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return}
  drag={x:e.clientX,y:e.clientY,b:e.button,moved:false,id:e.pointerId,t:performance.now(),shift:e.shiftKey};
});
view.addEventListener("pointermove",e=>{
  if(lock){me.a-=e.movementX*.0024;me.p=clamp(me.p-e.movementY*.0024,-1.45,1.45);return}
  mouse=[e.clientX,e.clientY];if(!fingers.has(e.pointerId))return;const o=fingers.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&fingers.size===2){const[a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(S.mode==="build"){orb().r*=pinch.d/Math.max(20,d);pan(x-pinch.x,y-pinch.y)}pinch={d,x,y};return}
  if(!drag||drag.id!==e.pointerId)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==="touch"?10:5))return;drag.moved=true;
  if(S.mode==="walk"){me.a+=dx*.0052;me.p=clamp(me.p+dy*.0052,-1.45,1.45)}else if(drag.b===2||drag.b===1||drag.shift)pan(dx,dy);else{orb().a-=dx*.0062;orb().p-=dy*.0062}
});
const up=e=>{
  fingers.delete(e.pointerId);if(pinch){if(!fingers.size)pinch=null;drag=null;return}
  const d=drag;drag=null;if(!d||d.id!==e.pointerId||e.type==="pointercancel"||d.moved)return;
  if(S.mode==="walk"){if(S.walkBuild){const h=pick(innerWidth/2,innerHeight/2);act(h,d.b===2);rail()}else if(!touch&&!lock)view.requestPointerLock?.()?.catch?.(()=>{});return}
  const h=pick(e.clientX,e.clientY);if(d.b===1){if(h&&h.on!==null){const q=cur().cells.get(h.on);choose(q.p);S.col=q.c;S.rot=q.r;tray()}return}
  act(h,d.b===2);rail();
};
view.addEventListener("pointerup",up);view.addEventListener("pointercancel",up);view.addEventListener("contextmenu",e=>e.preventDefault());view.addEventListener("pointerleave",()=>mouse=[-1,-1]);
document.addEventListener("pointerlockchange",()=>{lock=document.pointerLockElement===view});
function pan(dx,dy){const o=orb(),k=o.r*.00105*(innerWidth<innerHeight?1.35:1)*(800/innerHeight),c=Math.cos(o.a),s=Math.sin(o.a);o.t.x-=(dx*c)*k;o.t.z+=(dx*s)*k;const up=Math.sin(o.p);if(o.p<1.05){o.t.x-=dy*s*k;o.t.z-=dy*c*k}else{o.t.y+=dy*k*up;}}
view.addEventListener("wheel",e=>{e.preventDefault();if(S.mode==="build")orb().r*=Math.exp(clamp(e.deltaY,-120,120)*.0014)},{passive:false});
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"")||document.querySelector("dialog[open]");
addEventListener("keydown",e=>{
  if(typing()){if(e.key==="Escape"&&!document.querySelector("dialog[open]"))document.activeElement.blur();return}
  if((e.ctrlKey||e.metaKey)&&e.code==="KeyZ"){e.preventDefault();tool(e.shiftKey?"redo":"undo");return}if((e.ctrlKey||e.metaKey)&&e.code==="KeyY"){e.preventDefault();tool("redo");return}if(e.ctrlKey||e.metaKey||e.altKey)return;
  const w=S.mode==="walk";if(e.code==="Tab"&&document.activeElement===view&&!e.shiftKey){e.preventDefault();setMode(w?"build":"walk");return}
  if((e.code==="Space"||e.code.startsWith("Arrow"))&&(document.activeElement===view||w))e.preventDefault();keys.add(e.code);if(e.repeat)return;
  if(e.code==="Escape"){if(!$("side").hidden)closeSide();else if(S.first)S.first=null;else if(w)setMode("build");else if(inRoom())goOut();return}
  if(e.code==="KeyM"){S.sound=!S.sound;toast(S.sound?"Sound on":"Sound off");return}
  if(w){if(e.code==="KeyE"&&near)near.f();else if(e.code==="KeyB"){S.walkBuild=!S.walkBuild;S.tool="place";hint()}else if(S.walkBuild&&e.code==="KeyR")tool("rotate");return}
  if(S.level!==null&&(e.code==="KeyQ"||e.code==="KeyE")){S.level=clamp(S.level+(e.code==="KeyE"?1:-1),0,cur().h-1);rail();return}
  const t=TOOLS.find(t=>t&&e.code==="Key"+t[2]);if(t)tool(t[0]);
});
addEventListener("keyup",e=>keys.delete(e.code));addEventListener("blur",()=>keys.clear());
{const s=$("stick"),i=s.firstElementChild;let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=s.getBoundingClientRect();let x=(e.clientX-r.left-58)/46,y=(e.clientY-r.top-58)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;i.style.transform=`translate(${x*36}px,${y*36}px)`};
 s.onpointerdown=e=>{id=e.pointerId;s.setPointerCapture(id);mv(e)};s.onpointermove=mv;s.onpointerup=s.onpointercancel=()=>{id=null;stick.x=stick.y=0;i.style.transform=""};
 $("jump").onpointerdown=()=>keys.add("Space");$("jump").onpointerup=$("jump").onpointercancel=$("jump").onpointerleave=()=>keys.delete("Space")}

/* ---- buttons and dialogs ---- */
$("mBuild").onclick=()=>setMode("build");$("mWalk").onclick=()=>setMode("walk");$("act").onclick=()=>near&&near.f();
[...$("times").children].forEach((b,i)=>b.onclick=()=>{world.time=i;setTime(i,matchMedia("(prefers-reduced-motion:reduce)").matches);head();save()});
document.querySelectorAll("dialog .close").forEach(b=>b.onclick=()=>b.closest("dialog").close());
document.querySelectorAll("dialog").forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});
$("keys").innerHTML=[["Click","build, or use the chosen tool"],["Right-click","erase"],["Middle-click","copy a piece and its colour"],["Drag","turn the view; right-drag or two fingers to move it"],["Scroll or pinch","come closer"],["B X C V I","place, erase, paint, change, go in"],["R F L","turn, fill a block, stay on one level"],["Tab","switch between building and walking"],["M","sound on or off"]].map(([a,b])=>`<b>${a}</b><span>${b}</span>`).join("");
$("bHelp").onclick=()=>$("dHelp").showModal();
let dl=null;const hosted=!!(window.claude&&window.claude.use);if(hosted)window.claude.use("downloads").then(d=>dl=d,()=>{});
async function give(filename,data,say){
  if(dl){try{await dl.save({filename,data});say("Saved.")}catch{say("Not saved. You can try again.")}return}
  if(hosted){say("This page cannot save files here. Use the code, or take a screenshot of the cover.");return}
  const a=el("a",{href:URL.createObjectURL(data instanceof Blob?data:new Blob([data])),download:filename});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say("Saved.");
}
const slug=s=>(s.normalize("NFKD").replace(/[^\w]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()||"district").slice(0,30);
const shareSay=t=>$("shareMsg").textContent=t;
$("bShare").onclick=async()=>{
  endStroke();const r=inRoom();$("shareH").textContent=r?"Pass this room on":"Pass it on";$("shareP").textContent=r?"A friend can open this code while standing in one of their own rooms, and yours takes its place. Doors lose their links.":"Send the code to a friend. They open it here and get their own copy to explore and build on. Your district stays as it is.";
  $("codeL").textContent=r?"This room as a code":"Your district as a code";$("freshRow").hidden=r;$("codeIn").value="";$("codeIn").placeholder=r?"STOREYS-ROOM-…":"STOREYS-DISTRICT-…";shareSay("");$("codeOut").value="Writing…";$("dShare").showModal();
  $("codeOut").value=await toCode(r?"ROOM":"DISTRICT",r?packRoom(cur()):dump());
};
$("copyCode").onclick=async()=>{const t=$("codeOut");try{await navigator.clipboard.writeText(t.value);shareSay("Copied.")}catch{t.focus();t.select();shareSay("Press Ctrl or ⌘ and C to copy the selected code.")}};
$("saveFile").onclick=()=>give(`${slug(inRoom()?cur().name||"room":world.name)}.txt`,$("codeOut").value,shareSay);
async function openCode(t){
  let o;try{o=await fromCode(t)}catch{shareSay("That code did not open. Check that the whole of it was pasted.");return}
  try{if(o.kind==="ROOM"){if(!inRoom()){shareSay("This is a room. Go into one of your buildings first, then open it from there.");return}
      const n=unpackRoom(o.data),r=cur(),id=S.space;for(const c of n.cells.values())if(c.p==="door")c.l=-1;endStroke();const ops=[];for(const[k,c]of r.cells)if(!n.cells.has(k))ops.push({id,k,a:c,b:null});for(const[k,c]of n.cells)ops.push({id,k,a:r.cells.get(k)||null,b:c});ops.push({id,props:[{name:r.name,wall:r.wall,floor:r.floor},{name:n.name,wall:n.wall,floor:n.floor}]});flip(ops,false);past.push(ops);future.length=0;save()}
    else{goOut();replaceWorld(o.data);setTime(world.time,true)}
    $("dShare").close();closeSide();head();rail();toast("Opened. Undo brings back what was here.")}catch{shareSay("That code is damaged and could not be opened.")}
}
$("openCode").onclick=()=>openCode($("codeIn").value);$("openFile").onclick=()=>$("fileIn").click();$("fileIn").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(f)f.size>4e6?shareSay("That file is too big to be a district."):openCode(await f.text())};
$("fresh").onclick=()=>{goOut();replaceWorld({v:1,name:"Untitled",time:world.time,cells:[],rooms:{}});$("dShare").close();head();rail();toast("An empty hillside. Undo brings your district back.")};
$("again").onclick=()=>{goOut();endStroke();const a=dump();sampleDistrict();const b=dump();load(a);replaceWorld(b);setTime(world.time,true);$("dShare").close();head();rail();toast("The first district is back. Undo returns yours.")};

/* ---- the cover ---- */
let coverN=0,shot=null;
function takeShot(){const w=1200,h=1600,pr=gl.getPixelRatio(),z=gl.getSize(new V.Vector2),a=cam.aspect;ghost.visible=false;grid.visible=false;gl.setPixelRatio(1);gl.setSize(w,h,false);cam.aspect=w/h;const p=cam.position.clone();if(S.mode==="build"){const o=orb();cam.position.sub(o.t).multiplyScalar(1.12).add(o.t)}cam.updateProjectionMatrix();gl.render(inRoom()?inside:outside,cam);shot=document.createElement("canvas");shot.width=w;shot.height=h;shot.getContext("2d").drawImage(view,0,0);cam.position.copy(p);cam.aspect=a;cam.updateProjectionMatrix();gl.setPixelRatio(pr);gl.setSize(z.x,z.y,false);grid.visible=true}
async function drawCover(){
  const cv=$("coverPic"),x=cv.getContext("2d"),w=1200,h=1600,title=(inRoom()?cur().name||roomTitle(roomId):world.name)||"Untitled",v=coverN%3,did="'Bodoni Moda','Noto Serif TC',serif",sans="'Jost','Chocolate Classical Sans',sans-serif";
  const signs=[...world.city.cells.values()].filter(c=>PARTS[c.p].t==="sign"&&c.t).map(c=>c.t),lines=[];for(let i=0;i<signs.length&&lines.length<4;i++){const s=signs[(i*7+coverN*3)%signs.length];if(!lines.includes(s))lines.push(s)}
  const all=title+lines.join("");await Promise.all([document.fonts.load("700 80px 'Bodoni Moda'",all),document.fonts.load("900 80px 'Noto Serif TC'",all),document.fonts.load("500 italic 40px 'Bodoni Moda'"),document.fonts.load("600 40px 'Jost'"),document.fonts.load("400 40px 'Chocolate Classical Sans'",all)]).catch(()=>{});
  x.textAlign="left";x.textBaseline="alphabetic";const fit=(t,max,big,font)=>{let s=big;x.font=`700 ${s}px ${font}`;const m=x.measureText(t).width;if(m>max)s=s*max/m;x.font=`700 ${s}px ${font}`;return s};
  const n=world.city.cells.size,rooms=[...world.rooms.values()].filter(r=>r.cells.size).length,built=[...world.city.cells.values()].filter(c=>PARTS[c.p].b).length;const facts=`${built} storeys, ${rooms} ${rooms===1?"room":"rooms"} furnished`;
  if(v===2){x.fillStyle="#ead9d1";x.fillRect(0,0,w,h);x.drawImage(shot,60,200,1080,1240,60,330,1080,1070);x.fillStyle="#1f2729";const s=fit(title,1080,250,did);x.fillText(title,60,Math.min(290,90+s*.78));x.font=`600 30px ${sans}`;x.fillText(facts,60,1462);x.font=`500 italic 38px ${did}`;lines.slice(0,3).forEach((t,i)=>x.fillText(t,60+i*365,1530,345));return}
  x.drawImage(shot,0,0);const light=v===1||inRoom()||world.time===2;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,light?"rgba(20,28,34,.5)":"rgba(244,228,216,.35)");g.addColorStop(.3,"rgba(0,0,0,0)");g.addColorStop(.62,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(20,28,34,.72)");x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle=light?"#f6e9de":"#1f2729";const s=fit(title,1090,v?300:360,did);x.fillText(title,52,60+s*.8);x.font=`600 28px ${sans}`;x.fillText(facts,58,60+s*.8+52);
  x.fillStyle="#f6e9de";const right=v===1;x.textAlign=right?"right":"left";lines.forEach((t,i)=>{const y=h-70-(lines.length-1-i)*92;x.font=i===0?`700 76px ${did}`:`500 italic 46px ${did}`;x.fillText(t,right?w-58:58,i===0?y-16:y,900)});
}
$("bCover").onclick=()=>{takeShot();$("coverMsg").textContent="";$("dCover").showModal();drawCover()};$("nextCover").onclick=()=>{coverN++;drawCover()};
$("saveCover").onclick=()=>$("coverPic").toBlob(b=>give(`${slug(world.name)}-cover.png`,b,t=>$("coverMsg").textContent=t),"image/png");

/* ---- the loop ---- */
let last=0,W0=0,H0=0;
function size(){if(innerWidth!==W0||innerHeight!==H0){W0=innerWidth;H0=innerHeight;gl.setSize(W0,H0,false);cam.aspect=W0/H0;/* keep the subject above the tray */cam.updateProjectionMatrix();tray()}
  const lift=S.mode==="build"?($("dock").offsetHeight+(W0<=760?44:0))*.42:0;cam.setViewOffset(W0,H0,0,lift,W0,H0)}
function frame(ms){
  requestAnimationFrame(frame);if(document.hidden)return;const t=ms/1000,dt=Math.min(.05,t-last||.016);last=t;size();
  if(skyT<1){skyT=Math.min(1,skyT+dt*.8);const e=skyT*skyT*(3-2*skyT);applySky(skyT===1?sky1:lerpT(sky0,sky1,e))}
  refresh(4);for(const m of movers)m(t);
  if(S.mode==="walk"){const n=Math.ceil(dt/.017);for(let i=0;i<n;i++)step(dt/n);lookAround();hover=S.walkBuild?pick(W0/2,H0/2):null}
  else{const o=orb(),k=dt*o.r*.7,f=(keys.has("KeyW")||keys.has("ArrowUp")?1:0)-(keys.has("KeyS")||keys.has("ArrowDown")?1:0),r=(keys.has("KeyD")||keys.has("ArrowRight")?1:0)-(keys.has("KeyA")||keys.has("ArrowLeft")?1:0);if(f||r){o.t.x+=(-Math.sin(o.a)*f+Math.cos(o.a)*r)*k;o.t.z+=(-Math.cos(o.a)*f-Math.sin(o.a)*r)*k}if(keys.has("PageUp"))o.t.y+=k;if(keys.has("PageDown"))o.t.y-=k;
    placeCam();hover=!touch&&mouse[0]>=0?pick(...mouse):null}
  showGhost();const out=!inRoom();if(out){skyBall.position.copy(cam.position);seaMat.uniforms.t.value=t;seaMat.uniforms.e.value.copy(cam.position)}
  gl.render(out?outside:inside,cam);
}
function start(){
  let ok=false;try{const s=localStorage.getItem("storeys.v1");if(s){load(JSON.parse(s));ok=true}}catch{}
  if(!ok)sampleDistrict();try{localStorage.setItem("storeys.test","1");localStorage.removeItem("storeys.test")}catch{saveState="off"}
  applySky(TIMES[world.time]);sky0=sky1=now;markAll();size();placeCam();
  const again=()=>thumbs(Object.keys(PARTS),(id,u)=>pics[id]=u);again();refresh();head();rail();tray();requestAnimationFrame(frame);$("wait").classList.add("off");setTimeout(()=>$("wait").remove(),700);
  document.fonts.ready.then(()=>setTimeout(()=>{thumbs(["wallsign","blade","roofsign"],(id,u)=>pics[id]=u);if(S.group==="Letters")tray()},1500));
  for(const f of["noto-serif-tc@5.3.2/900","chocolate-classical-sans@5.3.2/400","monoton@5.3.1/400","wdxl-lubrifont-tc@5.3.2/400","lxgw-wenkai-tc@5.3.2/700"]){const l=el("link",{rel:"stylesheet",href:`https://cdn.jsdelivr.net/npm/@fontsource/${f}.css`});l.onload=()=>{fontReady.clear();for(const e of signCache.values())e.tex.dispose();signCache.clear();markAll();roomDirty=true};document.head.append(l)}
  if(!ok)setTimeout(()=>toast("Click the hill to build. Press ? for how it works."),900);
}
addEventListener("pagehide",()=>{endStroke();if(saveT)saveNow()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&saveT)saveNow()});
try{start()}catch(e){console.error(e);$("waitT").textContent="This browser could not start 3D graphics. Try another browser, or turn on hardware acceleration."}
