/* Storeys: the world, its rules and how it is saved. No drawing here. */
"use strict";
const COLOURS=["#ddd3c2","#c9a79c","#b5695c","#c79a4b","#8f9c7a","#5f8a80","#3f5f6b","#8c9db0","#6d5a78","#b98aa0","#7a5747","#a8a69d","#5d5f63","#2b2f36"];
const COLOUR_NAMES=["Rice paper","Plaster pink","Clay","Mustard","Moss","Jade","Harbour","Haze","Aubergine","Orchid","Teak","Concrete","Graphite","Ink"];
/* fl: lies on the floor layer, so something else can stand in the same cell. s: solid shape for walking. b: is a building (neighbours merge). at: C city, R room */
const PARTS={
 tong:{n:"Shophouse",g:"Buildings",at:"C",b:1,s:"full",c:1},
 estate:{n:"Estate block",g:"Buildings",at:"C",b:1,s:"full",c:11},
 ribbon:{n:"Ribbon tower",g:"Buildings",at:"C",b:1,s:"full",c:0},
 capsule:{n:"Capsule",g:"Buildings",at:"C",b:1,s:"full",c:3},
 deck:{n:"Walkway",g:"Streets",at:"C",fl:1,c:11},
 stairs:{n:"Stairs",g:"Streets",at:"C",s:"ramp",c:11,r:1},
 stall:{n:"Food stall",g:"Streets",at:"C",c:5,r:1},
 canopy:{n:"Canopy",g:"Streets",at:"C",c:2,r:1},
 lamp:{n:"Street lamp",g:"Streets",at:"C",c:13},
 tree:{n:"Tree",g:"Streets",at:"C",c:4},
 mast:{n:"Radio mast",g:"Streets",at:"C",c:2},
 bed:{n:"Bed",g:"Furniture",at:"R",s:"half",c:5,r:1},
 table:{n:"Table",g:"Furniture",at:"R",s:"half",c:10},
 stool:{n:"Stool",g:"Furniture",at:"R",c:2},
 sofa:{n:"Armchair",g:"Furniture",at:"R",s:"half",c:3,r:1},
 shelf:{n:"Shelf",g:"Furniture",at:"R",s:"full",c:10,r:1},
 stove:{n:"Stove",g:"Furniture",at:"R",s:"full",c:0,r:1},
 tv:{n:"Television",g:"Furniture",at:"R",c:3,r:1},
 radio:{n:"Radio",g:"Furniture",at:"R",c:2,r:1},
 pendant:{n:"Hanging lamp",g:"Furniture",at:"R",c:3},
 plant:{n:"Pot plant",g:"Furniture",at:"R",c:4},
 rug:{n:"Rug",g:"Furniture",at:"R",fl:1,c:9},
 cube:{n:"Block",g:"Shapes",at:"CR",s:"full",c:0},
 slab:{n:"Slab",g:"Shapes",at:"CR",s:"half",c:0},
 wedge:{n:"Slope",g:"Shapes",at:"CR",s:"ramp",c:2,r:1},
 curve:{n:"Curve",g:"Shapes",at:"CR",s:"full",c:1,r:1},
 arch:{n:"Arch",g:"Shapes",at:"CR",c:0,r:1},
 column:{n:"Column",g:"Shapes",at:"CR",s:"pole",c:0},
 beam:{n:"Beam",g:"Shapes",at:"CR",c:10,r:1},
 dome:{n:"Dome",g:"Shapes",at:"CR",s:"half",c:5},
 hoop:{n:"Hoop",g:"Shapes",at:"CR",c:3,r:1},
 panel:{n:"Thin wall",g:"Shapes",at:"CR",s:"wall",c:0,r:1},
 glass:{n:"Glass",g:"Shapes",at:"CR",s:"full",c:5},
 light:{n:"Light block",g:"Shapes",at:"CR",s:"full",c:3},
 wallsign:{n:"Wall sign",g:"Letters",at:"CR",c:2,r:1,t:"sign"},
 blade:{n:"Street sign",g:"Letters",at:"C",c:5,r:1,t:"sign"},
 roofsign:{n:"Roof letters",g:"Letters",at:"CR",c:2,r:1,t:"sign"},
 note:{n:"Note",g:"Letters",at:"CR",c:0,t:"note"},
 door:{n:"Door",g:"Letters",at:"R",c:5,r:1,t:"door"},
};
const FACES=[["Bodoni","'Bodoni Moda','Noto Serif TC',serif",700],["Jost","'Jost','Chocolate Classical Sans',sans-serif",600],["Monoton","'Monoton','WDXL Lubrifont TC',sans-serif",400],["Songti 宋","'Noto Serif TC','Bodoni Moda',serif",900],["Brush 楷","'LXGW WenKai TC','Bodoni Moda',serif",700],["Poster 黑","'WDXL Lubrifont TC','Jost',sans-serif",400]];
const DIR=[[0,1],[1,0],[0,-1],[-1,0]];
const FL=32;/* added to y for the floor layer */
const W=32,H=26,ROOM=10,ROOMH=5,MAXCELLS=9000;
const K=(x,y,z)=>x+y*64+z*4096,UX=k=>k&63,UY=k=>(k>>6)&63,UZ=k=>k>>12;
const hash=(x,y,z,s=0)=>{let h=(x*374761393+y*668265263+z*2147483647+s*1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};

/* The hillside: terraces climbing from the harbour (z large) to the peak (z small). 0 is water. */
const LAND=new Uint8Array(W*W);
for(let z=0;z<W;z++)for(let x=0;x<W;x++){
  const shore=27.4+1.3*Math.sin(x*.33+1)+.9*Math.sin(x*.8),d=shore-z;
  const wob=.9*Math.sin(x*.21+2)+.7*Math.sin(x*.47+z*.12);
  LAND[x+z*W]=d<0?0:1+Math.max(0,Math.floor((d-4.5+wob)/4.4));
}
class Space{
  constructor(kind){this.kind=kind;this.cells=new Map();this.w=kind==="C"?W:ROOM;this.h=kind==="C"?H:ROOMH;this.name="";this.wall=0;this.floor=10}
  land(x,z){return this.kind==="C"?(x<0||z<0||x>=W||z>=W?0:LAND[x+z*W]):0}
  in(x,y,z){return x>=0&&z>=0&&y>=0&&x<this.w&&z<this.w&&y<this.h}
  get(x,y,z){return this.in(x,y,z)?this.cells.get(K(x,y,z)):undefined}
  under(x,y,z){return this.in(x,y,z)?this.cells.get(K(x,y+FL,z)):undefined}
  earth(x,y,z){return this.kind==="C"&&x>=0&&z>=0&&x<W&&z<W&&y<this.land(x,z)}
  b(x,y,z){const c=this.get(x,y,z);return!!(c&&PARTS[c.p].b)}
  free(x,y,z){return this.in(x,y,z)&&!this.earth(x,y,z)&&!this.cells.has(K(x,y,z))}
}
const world={name:"Upper Level",city:new Space("C"),rooms:new Map(),time:1};
const spaceOf=id=>id==="city"?world.city:world.rooms.get(+id);
const roomFor=k=>{let r=world.rooms.get(k);if(!r){r=new Space("R");r.wall=[0,1,4,5,7,9][k%6];world.rooms.set(k,r)}return r};
const total=()=>{let n=world.city.cells.size;for(const r of world.rooms.values())n+=r.cells.size;return n};

/* ---- changes and undo ---- */
const past=[],future=[];let stroke=null;
const changed=new Set();let onChange=()=>{};
function rawSet(id,k,cell){const s=spaceOf(id);if(!s)return;cell?s.cells.set(k,cell):s.cells.delete(k);onChange(id,k)}
function setCell(id,k,cell){
  const s=spaceOf(id),before=s.cells.get(k);if(!before&&!cell)return;
  const op={id,k,a:before||null,b:cell||null};
  if(id==="city"&&world.rooms.has(k)&&!(cell&&PARTS[cell.p].b)){op.room=world.rooms.get(k);world.rooms.delete(k)}
  (stroke||(stroke=[])).push(op);rawSet(id,k,cell);
}
function endStroke(){if(!stroke)return;past.push(stroke);if(past.length>300)past.shift();future.length=0;stroke=null;save()}
function flip(list,back){
  for(const op of back?[...list].reverse():list){
    if(op.world){load(back?op.world[0]:op.world[1]);continue}
    if(op.props){const s=spaceOf(op.id)||(op.id==="world"&&world);if(s)Object.assign(s,back?op.props[0]:op.props[1]);onChange(op.id,-1);continue}
    if(back){if(op.room)world.rooms.set(op.k,op.room)}else if(op.room)world.rooms.delete(op.k);
    rawSet(op.id,op.k,back?op.a:op.b);
  }
}
function undo(){endStroke();const s=past.pop();if(!s)return false;flip(s,true);future.push(s);save();return true}
function redo(){const s=future.pop();if(!s)return false;flip(s,false);past.push(s);save();return true}
function setProps(id,o){const s=spaceOf(id)||world,b={};for(const k in o)b[k]=s[k];Object.assign(s,o);past.push([{props:[b,o],id}]);future.length=0;onChange(id,-1);save()}

/* ---- saving: one plain list of cells, checked hard when it comes back in ---- */
const pack=s=>[...s.cells].map(([k,c])=>{const e={};for(const f of["t","f","k","n","l"])if(c[f]!==undefined&&c[f]!=="")e[f]=c[f];const a=[k,c.p,c.c,c.r|0];if(Object.keys(e).length)a.push(e);return a});
const packRoom=r=>({name:r.name,wall:r.wall,floor:r.floor,cells:pack(r)});
function dump(){const rooms={};for(const[k,r]of world.rooms)if(world.city.cells.has(k)&&(r.cells.size||r.name))rooms[k]=packRoom(r);return{v:1,name:world.name,time:world.time,cells:pack(world.city),rooms}}
const int=(v,lo,hi,d)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:d;
const str=(v,n)=>typeof v==="string"?v.slice(0,n):"";
function unpack(s,list){
  if(!Array.isArray(list))return;
  for(const a of list){
    if(s.cells.size>=MAXCELLS)break;
    if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<0)continue;
    const P=Object.hasOwn(PARTS,a[1])&&PARTS[a[1]],x=UX(a[0]),yy=UY(a[0]),z=UZ(a[0]),y=yy%FL;
    if(P&&(yy>=FL)!==!!P.fl)continue;
    if(!P||!P.at.includes(s.kind)||!s.in(x,y,z)||s.earth(x,y,z))continue;
    const c={p:a[1],c:int(a[2],0,COLOURS.length-1,P.c),r:int(a[3],0,3,0)},e=a[4]&&typeof a[4]==="object"?a[4]:{};
    if(P.t==="sign"){c.t=str(e.t,40);c.f=int(e.f,0,FACES.length-1,0);c.k=int(e.k,0,2,0);c.n=int(e.n,1,6,2)}
    if(P.t==="note")c.t=str(e.t,400);
    if(P.t==="door")c.l=Number.isInteger(e.l)?e.l:-1;
    s.cells.set(a[0],c);
  }
}
function unpackRoom(o){const r=new Space("R");if(o&&typeof o==="object"){r.name=str(o.name,40);r.wall=int(o.wall,0,13,0);r.floor=int(o.floor,0,13,10);unpack(r,o.cells)}return r}
function load(o){
  if(!o||o.v!==1||!Array.isArray(o.cells))throw Error("not a district");
  const c=new Space("C");unpack(c,o.cells);
  world.city=c;world.name=str(o.name,30)||"Untitled";world.time=int(o.time,0,2,1);world.rooms=new Map();
  if(o.rooms&&typeof o.rooms==="object")for(const k of Object.keys(o.rooms).slice(0,600)){const cell=c.cells.get(+k);if(cell&&PARTS[cell.p].b)world.rooms.set(+k,unpackRoom(o.rooms[k]))}
  onChange("all",-1);
}
function replaceWorld(o){endStroke();const a=dump();load(o);past.push([{world:[a,dump()]}]);future.length=0;save()}
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
async function squeeze(o){const s=new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream("deflate-raw"));return b64(new Uint8Array(await new Response(s).arrayBuffer()))}
async function unsqueeze(t){
  const rd=new Blob([unb64(t)]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(),bits=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(n>6e6){rd.cancel();throw Error("too big")}bits.push(value)}
  return JSON.parse(await new Blob(bits).text());
}
const toCode=async(kind,o)=>`STOREYS-${kind}-${await squeeze(o)}.`;
async function fromCode(t){const m=/STOREYS-(DISTRICT|ROOM)-([\w-]+)/.exec(String(t).replace(/\s+/g,""));if(!m)throw Error("no code");return{kind:m[1],data:await unsqueeze(m[2])}}
let saveT=0,saveState="ok",onSave=()=>{};
function saveNow(){clearTimeout(saveT);saveT=0;try{localStorage.setItem("storeys.v1",JSON.stringify(dump()));saveState="ok"}catch{saveState="off"}onSave(saveState)}
function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,500)}
