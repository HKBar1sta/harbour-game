/* Storeys: turns cells into shapes. Every piece looks at its neighbours before it decides how to be drawn. */
"use strict";
const V=THREE,lin={};
const L3=h=>lin[h]||(lin[h]=(c=>[c.r,c.g,c.b])(new V.Color(h)));
const C=i=>L3(COLOURS[i]),mul=(c,f)=>[c[0]*f,c[1]*f,c[2]*f],mix=(a,b,t)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t);
const PALE=L3("#e6e0d2"),DARK=L3("#1d2529"),PANE=L3("#33464b"),STEEL=L3("#8d9290"),CONC=L3("#a8a69d"),WOOD=L3("#6b4d3f"),LEAF=L3("#66795a"),LEAF2=L3("#829068"),SOIL=L3("#5a4a40"),GRANITE=L3("#a69e94"),GRASS=L3("#9aa184"),GRASS2=L3("#8b9779"),PATH=L3("#cbbfad");
const WARM=["#ffd9a0","#ffc37a","#ffe6c0","#f7b98d","#d9e6c9"].map(L3);
const CLOTH=["#c9a79c","#8c9db0","#ddd3c2","#b5695c","#5f8a80","#c79a4b"].map(L3);
class Soup{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
  quad(a,b,c,d,n,k,lo=1){const o=this.p.length/3;this.p.push(...a,...b,...c,...d);for(let j=0;j<4;j++)this.n.push(...n);const m=lo===1?k:mul(k,lo);this.c.push(...m,...m,...k,...k);this.i.push(o,o+1,o+2,o,o+2,o+3)}
  box(x,y,z,w,h,d,k,skip=0){
    const a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,g=z-d/2,i=z+d/2,s=.86;
    if(!(skip&1))this.quad([a,e,i],[b,e,i],[b,f,i],[a,f,i],[0,0,1],k,s);
    if(!(skip&2))this.quad([b,e,i],[b,e,g],[b,f,g],[b,f,i],[1,0,0],k,s);
    if(!(skip&4))this.quad([b,e,g],[a,e,g],[a,f,g],[b,f,g],[0,0,-1],k,s);
    if(!(skip&8))this.quad([a,e,g],[a,e,i],[a,f,i],[a,f,g],[-1,0,0],k,s);
    if(!(skip&16))this.quad([a,f,i],[b,f,i],[b,f,g],[a,f,g],[0,1,0],k);
    if(!(skip&32))this.quad([a,e,g],[b,e,g],[b,e,i],[a,e,i],[0,-1,0],mul(k,.7));
  }
  add(g,m,k){
    const o=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,v=new V.Vector3,q=new V.Matrix3().getNormalMatrix(m);
    for(let j=0;j<P.count;j++){v.fromBufferAttribute(P,j).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,j).applyMatrix3(q).normalize();this.n.push(v.x,v.y,v.z);this.c.push(...k)}
    if(g.index)for(let j=0;j<g.index.count;j++)this.i.push(o+g.index.getX(j));else for(let j=0;j<P.count;j++)this.i.push(o+j);
  }
  geo(){if(!this.p.length)return null;const g=new V.BufferGeometry;g.setAttribute("position",new V.Float32BufferAttribute(this.p,3));g.setAttribute("normal",new V.Float32BufferAttribute(this.n,3));g.setAttribute("color",new V.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}
}
const quarter=(()=>{const s=new V.Shape;s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.absarc(-.5,-.5,1,0,Math.PI/2);s.lineTo(-.5,-.5);const g=new V.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:12});g.translate(0,0,-.5);g.rotateX(-Math.PI/2);return g})();
const archG=(()=>{const s=new V.Shape;s.moveTo(-.5,-.5);s.lineTo(-.38,-.5);s.lineTo(-.38,.02);s.absarc(0,.02,.38,Math.PI,0,true);s.lineTo(.38,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.5);s.lineTo(-.5,.5);const g=new V.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:16});g.translate(0,0,-.25);return g})();
const wedgeG=(()=>{const s=new V.Shape;s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.5);const g=new V.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(-Math.PI/2);return g})();/* rises towards +z */
const T={cyl:new V.CylinderGeometry(.5,.5,1,14),six:new V.CylinderGeometry(.5,.5,1,7),cone:new V.CylinderGeometry(0,.5,1,14),taper:new V.CylinderGeometry(.35,.5,1,12),ball:new V.SphereGeometry(.5,14,9),rock:new V.IcosahedronGeometry(.5,1),half:new V.SphereGeometry(.5,18,8,0,Math.PI*2,0,Math.PI/2),ring:new V.TorusGeometry(.42,.075,8,26),disc:new V.CircleGeometry(.5,20),quarter,arch:archG,wedge:wedgeG};
const M=(x,y,z,a=1,b=a,c=a,ry=0,rx=0,rz=0)=>new V.Matrix4().compose(new V.Vector3(x,y,z),new V.Quaternion().setFromEuler(new V.Euler(rx,ry,rz,"YXZ")),new V.Vector3(a,b,c));

/* s: the space. Fills S (solid), G (windows, lit at night), L (always bright), T (glass) and a list of signs. */
function mesh(s,x0,z0,x1,z1){
  const S=new Soup,G=new Soup,B=new Soup,Q=new Soup,signs=[],lamps=[];
  let X,Y,Z;/* centre of the cell floor */
  const f=(d,u,v,w,su,sv,sw,k,to=S,skip=0)=>{const[dx,dz]=DIR[d],rx=dz,rz=-dx;to.box(X+rx*u+dx*w,Y+v,Z+rz*u+dz*w,Math.abs(rx)*su+Math.abs(dx)*sw,sv,Math.abs(rz)*su+Math.abs(dz)*sw,k,skip)};
  const g=(t,u,v,w,a,b,c,k,d=0,to=S,rx=0,rz=0)=>{const[dx,dz]=DIR[d];to.add(T[t],M(X+dz*u+dx*w,Y+v,Z-dx*u+dz*w,a,b,c,d*Math.PI/2,rx,rz),k)};
  const pane=(d,u,v,w,su,sv,h)=>h<.62?f(d,u,v,w,su,sv,.02,WARM[h*50%5|0],G):f(d,u,v,w,su,sv,.02,PANE);
  const cloth=(d,u,v,w,h)=>f(d,u,v-.11,w,.13,.2+h*.06,.012,CLOTH[h*97%6|0]);

  function drop(x,y,z){/* legs under anything that hangs in the air */
    let y0=y;while(y0>0&&!s.cells.has(K(x,y0-1,z))&&!s.earth(x,y0-1,z)&&y-y0<7)y0--;
    const gap=y-y0;if(!gap||gap>6)return 0;
    const wet=s.land(x,z)===0&&y0===0,len=gap+(wet?.6:0);
    for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])if(!(s.b(x+a,y,z)&&s.b(x,y,z+b)&&s.b(x+a,y,z+b)))S.box(X+a*.42,Y-len/2,Z+b*.42,.09,len,.09,wet?WOOD:CONC);
    return gap;
  }
  function building(x,y,z,c){
    const p=c.p,k=C(c.c),h0=hash(x,y,z),trim=mix(k,PALE,.55),deep=mul(k,.72);
    const upCell=s.get(x,y+1,z),up=s.b(x,y+1,z),down=s.b(x,y-1,z)||s.earth(x,y-1,z)||(y===0&&s.land(x,z)>0);
    let skip=(up?16:0)|(down?32:0),edges=0;
    for(let d=0;d<4;d++){const[dx,dz]=DIR[d];if(s.b(x+dx,y,z+dz)||s.earth(x+dx,y,z+dz))skip|=1<<d;else edges|=1<<d}
    S.box(X,Y+.5,Z,1,1,1,p==="capsule"?mix(CONC,k,.25):k,skip);
    if(!down)drop(x,y,z);
    const ground=s.earth(x,y-1,z)||!!s.under(x,y,z);
    for(let d=0;d<4;d++){
      if(!(edges>>d&1))continue;
      const[dx,dz]=DIR[d],nx=x+dx,nz=z+dz,nc=s.get(nx,y,nz),h=hash(x,y,z,d+1),h2=hash(x,y,z,d+7);
      const step=!!s.under(nx,y,nz)||(nc?nc.p==="stairs":s.earth(nx,y-1,nz));
      const sg=nc&&PARTS[nc.p].t==="sign";
      if(p==="tong"){
        f(d,0,.975,.515,1,.05,.03,trim);
        if(step){
          f(d,0,.35,.508,.86,.66,.02,DARK);
          pane(d,-.14,.38,.518,.5,.54,h*.6);f(d,.28,.34,.518,.24,.62,.02,h2<.5?C(5):C(10));f(d,-.14,.38,.525,.02,.54,.02,trim);f(d,-.14,.33,.53,.48,.014,.02,deep);for(let i=0;i<4;i++){const q=hash(x+i,y,z,d+90);f(d,-.33+i*.125,.375+q*.03,.53,.05+q*.03,.07+q*.06,.02,CLOTH[q*61%6|0]);if(q>.35)f(d,-.33+i*.125,.17+q*.02,.53,.09,.1+q*.05,.02,mul(CLOTH[q*37%6|0],.7))}
          if(!sg){const a=C([2,5,3,6,8][h2*5|0]);f(d,0,.8,.66,.94,.035,.32,a);f(d,0,.755,.815,.94,.09,.015,mix(a,PALE,.35))}
        }else if(h<.42&&!nc){
          pane(d,0,.45,.51,.46,.72,h2);f(d,0,.45,.52,.02,.72,.02,trim);
          f(d,0,.05,.64,.92,.07,.28,trim);f(d,0,.36,.77,.92,.03,.03,trim);for(let i=-4;i<=4;i++)f(d,i*.108,.22,.77,.02,.27,.02,deep);
          if(h2<.35)g("rock",-.3,.2,.66,.2,.22,.2,LEAF2,d);
        }else for(const u of[-.23,.23]){
          const q=hash(x,y,z,d*3+(u>0?20:30));f(d,u,.55,.508,.32,.56,.02,trim);pane(d,u,.55,.52,.25,.47,q);f(d,u,.55,.53,.02,.47,.02,trim);f(d,u,.25,.54,.36,.03,.08,trim);
          if(q>.72&&!nc)f(d,u,.13,.6,.24,.17,.2,PALE);
        }
      }else if(p==="estate"){
        f(d,0,.17,.53,1,.34,.06,deep);f(d,0,.98,.525,1,.05,.05,trim);
        if(step&&ground){f(d,0,.4,.508,.3,.72,.02,DARK);pane(d,-.34,.6,.51,.22,.34,h);pane(d,.34,.6,.51,.22,.34,h2)}
        else for(const u of[-.33,0,.33])pane(d,u,.64,.51,.25,.4,hash(x,y,z,d*5+u*9+40));
        f(d,-.485,.5,.53,.04,1,.06,trim);
        if(h<.34&&!nc&&!step){f(d,.16,.42,.72,.02,.02,.44,STEEL);const q=DIR[d];for(let i=0;i<3;i++)S.box(X+q[1]*.16+q[0]*(.6+i*.13),Y+.31,Z-q[0]*.16+q[1]*(.6+i*.13),Math.abs(q[0])*.1+.012,.2,Math.abs(q[1])*.1+.012,CLOTH[(h2*50+i*2)%6|0])}
      }else if(p==="ribbon"){
        f(d,0,.13,.535,1.07,.26,.07,trim);f(d,0,.95,.535,1.07,.1,.07,trim);
        if(step&&ground){pane(d,0,.53,.51,.96,.5,.2);f(d,0,.42,.52,.24,.7,.02,DARK)}else pane(d,0,.57,.51,1,.6,h<.7?h*.7:.9);
        for(const u of[-.33,0,.33])f(d,u,.57,.52,.015,.6,.02,deep);
      }else{
        f(d,0,.5,.53,.9,.86,.14,k);f(d,0,.5,.6,.78,.74,.04,mix(k,PALE,.25));
        const[ax,az]=DIR[d],rm=(a,b,w,k,to)=>to.add(T.cyl,M(X+ax*w,Y+.5,Z+az*w,a,b,a,d*Math.PI/2,Math.PI/2),k);
        rm(.6,.05,.63,trim,S);h<.66?rm(.48,.03,.65,WARM[h*50%5|0],G):rm(.48,.03,.65,PANE,S);
        if(h2<.3)f(d,.33,.16,.66,.12,.1,.1,PALE);
      }
      /* washing lines and cables across narrow gaps */
      if(d<2&&!nc&&y>s.land(nx,nz)){
        let gap=1;while(gap<4&&s.free(x+dx*gap,y,z+dz*gap))gap++;
        if(gap<4&&s.b(x+dx*gap,y,z+dz*gap)&&h<.5){
          const L=gap,cx=X+dx*(.5+L/2),cz=Z+dz*(.5+L/2),yy=Y+.66;S.box(cx,yy,cz,dx?L:.014,.014,dz?L:.014,STEEL);
          for(let i=0;i<L*3;i++)if(hash(x,y,z,60+i)<.72){const t=.7+i*.31,q=hash(x,y,z,80+i);S.box(X+dx*t,yy-.13-q*.03,Z+dz*t,dx?.19:.012,.25+q*.06,dz?.19:.012,CLOTH[q*97%6|0])}
        }
      }
    }
    if(up)return;
    /* the roof */
    for(let d=0;d<4;d++)if(edges>>d&1)f(d,0,1.05,.46,1,.12,.08,p==="tong"?trim:mix(k,CONC,.4));
    if(upCell)return;for(let i=-2;i<=2;i++)if([s.get(x+i,y+1,z),s.get(x,y+1,z+i)].some(q=>q&&q.p==="roofsign"))return;
    let run=1;while(s.b(x,y-run,z)&&run<9)run++;
    const alone=edges===15;
    if(p==="ribbon"&&run>=4&&alone){/* a slim tower grows a revolving restaurant */
      g("cyl",0,1.2,0,.5,.36,.5,k);g("taper",0,1.44,0,2.1,-.22,2.1,trim);g("cyl",0,1.64,0,2.02,.18,2.02,WARM[1],0,G);for(let i=0;i<12;i++){const a=i*Math.PI/6;S.box(X+Math.cos(a)*1.01,Y+1.64,Z+Math.sin(a)*1.01,.03,.18,.03,trim)}
      g("cone",0,1.86,0,2.2,.28,2.2,k);g("six",0,2.4,0,.05,1,.05,STEEL);g("ball",0,2.92,0,.12,.12,.12,L3("#e08a6a"),0,B);return}
    if(p==="capsule"){if(h0<.7){g("half",0,1,0,.84,.62,.84,mix(k,PALE,.25));if(h0<.35){g("six",0,1.5,0,.03,.5,.03,STEEL);g("ball",0,1.76,0,.08,.08,.08,L3("#e08a6a"),0,B)}}return}
    if(h0<.2){for(const[a,b]of[[.2,.2],[-.2,.2],[.2,-.2],[-.2,-.2]])S.box(X+a,Y+1.12,Z+b,.04,.24,.04,STEEL);g("cyl",0,1.42,0,.56,.38,.56,p==="estate"?CONC:mix(WOOD,k,.3));g("cone",0,1.68,0,.6,.14,.6,deep)}
    else if(h0<.36){for(const u of[-.25,.12]){S.box(X+u,Y+1.4,Z+u*.6,.02,.8,.02,STEEL);for(let i=0;i<3;i++)S.box(X+u,Y+1.55+i*.1,Z+u*.6,.34-i*.07,.014,.014,STEEL)}}
    else if(h0<.52){for(const a of[-.36,.36])S.box(X+a,Y+1.28,Z,.03,.56,.03,STEEL);S.box(X,Y+1.54,Z,.72,.012,.012,STEEL);for(let i=0;i<4;i++)S.box(X-.24+i*.16,Y+1.42,Z,.12,.22,.012,CLOTH[(h0*70+i)%6|0])}
    else if(h0<.64){S.box(X+.12,Y+1.24,Z-.1,.56,.48,.5,k);f(0,.12,1.2,.16,.2,.36,.02,C(10));S.box(X+.12,Y+1.5,Z-.1,.64,.05,.58,trim)}
    else if(h0<.76)for(const[a,b]of[[-.25,-.2],[.2,.1],[-.1,.28]]){g("taper",a,1.09,b,.18,.18,.18,C(2));g("rock",a,1.28,b,.28,.3,.28,h0<.7?LEAF:LEAF2)}
  }
  const DRAW={
    deck(x,y,z,c){
      const k=C(c.c),on=s.earth(x,y-1,z),even=(x+z)&1;
      if(on){S.box(X,Y+.04,Z,1,.08,1,even?k:mul(k,.94),32);
        for(let d=0;d<4;d++){const[a,b]=DIR[d],n=s.under(x+a,y,z+b);if(!n&&!s.earth(x+a,y,z+b))f(d,0,.05,.47,1,.1,.06,mix(k,PALE,.4))}return}
      S.box(X,Y+.03,Z,1,.12,1,even?k:mul(k,.95));
      if(even)drop(x,y,z);
      for(let d=0;d<4;d++){const[a,b]=DIR[d],n=s.get(x+a,y,z+b),lo=s.get(x+a,y-1,z+b);
        if(s.under(x+a,y,z+b)||(n&&(n.p==="stairs"||PARTS[n.p].s==="full"))||(lo&&lo.p==="stairs")||(s.earth(x+a,y-1,z+b)&&y>0&&s.land(x+a,z+b)===y)||s.earth(x+a,y,z+b))continue;
        f(d,0,.33,.46,1,.03,.03,PALE);f(d,0,.2,.46,1,.02,.02,STEEL);for(const u of[-.46,0,.46])f(d,u,.2,.46,.025,.26,.025,STEEL);f(d,0,-.02,.49,1,.1,.03,C(2));
      }
    },
    stairs(x,y,z,c){const d=c.r,k=C(c.c);for(let i=0;i<6;i++){const hh=(i+1)/6;f(d,0,hh-1/12,-.5+(i+.5)/6,.86,1/6,1/6,i&1?k:mix(k,PALE,.18));f(d,0,hh/2-.08,-.5+(i+.5)/6,.8,Math.max(.02,hh-.16),1/6,mul(k,.8))}
      for(const u of[-.45,.45])for(let i=0;i<4;i++){const t=(i+.5)/4;f(d,u,t+.18,-.5+t,.025,.36,.025,STEEL)}
      for(const u of[-.45,.45]){const[dx,dz]=DIR[d];S.add(new V.BoxGeometry(.035,.035,1.36),M(X+dz*u,Y+.86,Z-dx*u,1,1,1,d*Math.PI/2,-Math.PI/4),PALE)}},
    stall(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,.17,.05,.8,.34,.5,mix(k,PALE,.1));f(d,0,.36,.05,.88,.04,.6,WOOD);for(const u of[-.4,.4])for(const w of[-.3,.36])f(d,u,.42,w,.03,.84,.03,STEEL);
      for(let i=0;i<6;i++)f(d,-.4+i*.16,.86,.05,.16,.04,.92,i&1?PALE:k);f(d,0,.8,.5,.96,.08,.02,mul(k,.8));
      g("cyl",-.2,.45,0,.22,.14,.22,STEEL,d);g("ball",.1,.42,.1,.13,.09,.13,PALE,d);g("ball",.28,.42,.05,.13,.09,.13,C(3),d);g("ball",.3,.7,.35,.15,.18,.15,L3("#ffb27a"),d,B);lamps.push([X,Y+.13,Z,0,2.6]);
      g("cyl",-.22,.13,.44,.16,.26,.16,C(2),d);g("cyl",.2,.13,.44,.16,.26,.16,C(2),d)},
    canopy(x,y,z,c){const d=c.r,k=C(c.c);for(const u of[-.44,.44])for(const w of[-.44,.44])f(d,u,.42,w,.04,.84,.04,STEEL);for(let i=0;i<4;i++)g("cyl",-.375+i*.25,.84,0,.25,1,.16,i&1?k:mix(k,PALE,.4),d,S,Math.PI/2)},
    lamp(x,y,z,c){g("taper",0,.05,0,.18,.1,.18,C(c.c));g("six",0,.42,0,.045,.8,.045,C(c.c));for(let i=0;i<3;i++){const a=i*2.1+hash(x,y,z);g("ball",Math.cos(a)*.13,.8,Math.sin(a)*.13,.16,.16,.16,L3("#ffe2b0"),0,B)}g("ball",0,.93,0,.18,.18,.18,L3("#fff0d0"),0,B);lamps.push([X,Y+.13,Z,0,4.4])},
    tree(x,y,z,c){const h=hash(x,y,z),k=C(c.c),hi=.55+h*.35;g("taper",0,hi/2,0,.16,hi,.16,WOOD);for(let i=0;i<5;i++){const a=i*1.3+h*6,r=i?.24:0;g("rock",Math.cos(a)*r,hi+.12+(i%2)*.14,Math.sin(a)*r,.56-.05*i,.44,.56-.05*i,i&1?mul(k,.86):mix(k,PALE,.08))}
      if(!s.earth(x,y-1,z))g("taper",0,.08,0,.5,.2,.5,C(2));for(let i=0;i<4;i++){const a=i*1.6+h;S.box(X+Math.cos(a)*.26,Y+hi-.12,Z+Math.sin(a)*.26,.012,.3,.012,WOOD)}},
    mast(x,y,z,c){const k=C(c.c),top=!s.get(x,y+1,z)||s.get(x,y+1,z).p!=="mast";for(const a of[-.16,.16])for(const b of[-.16,.16])S.box(X+a,Y+.5,Z+b,.03,1,.03,k);for(let i=0;i<4;i++){S.box(X,Y+i*.25,Z+.16,.32,.02,.02,PALE);S.box(X,Y+i*.25,Z-.16,.32,.02,.02,PALE);S.box(X+.16,Y+i*.25+.12,Z,.02,.02,.32,PALE);S.box(X-.16,Y+i*.25+.12,Z,.02,.02,.32,PALE)}
      if(top){g("six",0,1.3,0,.03,.6,.03,STEEL);g("ball",0,1.62,0,.12,.12,.12,L3("#e08a6a"),0,B)}else if(hash(x,y,z)<.6)g("half",.3,.5,0,.5,.2,.5,PALE,0,S,0,-Math.PI/2)},
    cube(x,y,z,c){let sk=0;const same=(a,b,e)=>{const n=s.get(x+a,y+b,z+e);return(n&&n.p==="cube")||s.earth(x+a,y+b,z+e)};DIR.forEach(([a,b],d)=>{if(same(a,0,b))sk|=1<<d});if(same(0,1,0))sk|=16;if(same(0,-1,0)||(s.kind==="R"&&!y))sk|=32;S.box(X,Y+.5,Z,1,1,1,C(c.c),sk)},
    slab(x,y,z,c){S.box(X,Y+.25,Z,1,.5,1,C(c.c))},
    wedge(x,y,z,c){g("wedge",0,.5,0,1,1,1,C(c.c),c.r)},
    curve(x,y,z,c){g("quarter",0,.5,0,1,1,1,C(c.c),c.r)},
    arch(x,y,z,c){g("arch",0,.5,0,1,1,1,C(c.c),c.r)},
    column(x,y,z,c){const k=C(c.c),a=(s.get(x,y+1,z)||{}).p==="column",b=(s.get(x,y-1,z)||{}).p==="column";g("cyl",0,.5,0,.34,1,.34,k);if(!a)g("cyl",0,.95,0,.5,.1,.5,mix(k,PALE,.3));if(!b)g("cyl",0,.05,0,.5,.1,.5,mix(k,PALE,.3))},
    beam(x,y,z,c){f(c.r,0,.89,0,.22,.22,1,C(c.c))},
    dome(x,y,z,c){const k=C(c.c);g("cyl",0,.04,0,1,.08,1,mix(k,PALE,.4));g("half",0,.08,0,.94,.9,.94,k)},
    hoop(x,y,z,c){g("ring",0,.5,0,1,1,1.3,C(c.c),c.r)},
    panel(x,y,z,c){f(c.r,0,.5,-.44,1,1,.12,C(c.c))},
    glass(x,y,z,c){let sk=0;DIR.forEach(([a,b],d)=>{if((s.get(x+a,y,z+b)||{}).p==="glass")sk|=1<<d});if((s.get(x,y+1,z)||{}).p==="glass")sk|=16;if((s.get(x,y-1,z)||{}).p==="glass")sk|=32;Q.box(X,Y+.5,Z,.98,1,.98,C(c.c),sk);
      for(let d=0;d<4;d++)if(!(sk>>d&1)){f(d,-.48,.5,.48,.035,1,.035,PALE);if(!(sk&16))f(d,0,.98,.48,1,.035,.035,PALE)}},
    light(x,y,z,c){B.box(X,Y+.5,Z,.94,.94,.94,mix(C(c.c),[1,.92,.78],.5));lamps.push([X,Y+.5,Z,C(c.c)])},
    /* furniture: d is the way it faces */
    bed(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,.2,1,1.4,.3,3,WOOD);f(d,0,.42,1,1.36,.2,2.9,PALE);f(d,0,.5,1.4,1.4,.14,2.1,k);f(d,0,.6,-.05,.8,.16,.5,PALE);f(d,0,.6,-.52,1.46,1.2,.1,WOOD)},
    table(x,y,z,c){const k=C(c.c);g("cyl",0,.72,0,1.5,.08,1.5,k);g("six",0,.36,0,.12,.7,.12,STEEL);g("cone",0,.08,0,.8,.16,.8,STEEL)},
    stool(x,y,z,c){const k=C(c.c);g("cyl",0,.46,0,.56,.09,.56,k);for(let i=0;i<3;i++){const a=i*2.09;S.box(X+Math.cos(a)*.19,Y+.22,Z+Math.sin(a)*.19,.04,.44,.04,STEEL)}},
    sofa(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,.26,0,1.3,.4,1.2,k);g("cyl",0,.7,-.46,.95,1.36,.36,k,d,S,0,Math.PI/2);for(const u of[-.62,.62])g("cyl",u,.5,.02,.3,1.2,.36,mul(k,.86),d,S,Math.PI/2);f(d,0,.5,.1,.9,.12,.9,mix(k,PALE,.25))},
    shelf(x,y,z,c){const d=c.r,k=C(c.c);for(const u of[-.48,.48])f(d,u,.75,-.25,.05,1.5,.45,k);for(let i=0;i<4;i++)f(d,0,.04+i*.48,-.25,1,.05,.45,k);f(d,0,.75,-.46,1,1.5,.03,mul(k,.7));
      for(let r=0;r<3;r++){let u=-.42;for(let i=0;u<.34;i++){const h=hash(x+i,y+r,z,5),w=.05+h*.07;if(h<.86)f(d,u+w/2,.08+r*.48+.13+h*.05,-.2,w*.92,.26+h*.1,.26,CLOTH[h*83%6|0]);u+=w}}},
    stove(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,.55,0,1,1.1,.9,k);f(d,0,1.13,0,1.04,.06,.94,STEEL);f(d,0,.45,.46,.7,.5,.03,DARK);g("cyl",-.22,1.18,0,.36,.04,.36,DARK,d);g("cyl",.24,1.3,0,.42,.24,.42,C(2),d);g("cyl",.24,1.44,0,.44,.03,.44,PALE,d);for(let i=0;i<4;i++)g("cyl",-.3+i*.2,.92,.47,.1,.05,.1,DARK,d,S,Math.PI/2)},
    tv(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,.55,0,1.06,.8,.7,k);f(d,-.12,.57,.36,.66,.58,.02,DARK);f(d,-.12,.57,.375,.6,.52,.02,L3("#a9d6d0"),B);for(const v of[.72,.56])g("cyl",.37,v,.37,.12,.05,.12,PALE,d,S,Math.PI/2);for(const a of[-.4,.4])g("six",a*.5,1.2,-.1,.025,.6,.025,STEEL,d,S,0,-a);for(const u of[-.4,.4])f(d,u,.08,0,.05,.16,.5,STEEL);lamps.push([X+DIR[d][0]*.8,Y+.6,Z+DIR[d][1]*.8,L3("#8fc4c0")])},
    radio(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,.24,0,.74,.44,.3,k);g("cyl",-.17,.24,.16,.3,.03,.3,PALE,d,S,Math.PI/2);f(d,.18,.32,.16,.26,.1,.02,L3("#ffd9a0"),B);g("cyl",.18,.15,.16,.1,.04,.1,DARK,d,S,Math.PI/2);g("six",.3,.7,0,.02,.6,.02,STEEL,d,S,0,-.4)},
    pendant(x,y,z,c){const k=C(c.c),top=s.h-y;g("six",0,(top+.6)/2,0,.03,top-.6,.03,DARK);g("half",0,.4,0,.9,.6,.9,k);g("ball",0,.4,0,.3,.3,.3,L3("#ffe6bc"),0,B);lamps.push([X,Y+.2,Z,L3("#ffd9a6")])},
    plant(x,y,z,c){const h=hash(x,y,z),k=C(c.c);g("taper",0,.2,0,.5,-.4,.5,C(1));for(let i=0;i<8;i++){const a=i*.79+h;g("cone",Math.cos(a)*.18,.7+(i%3)*.12,Math.sin(a)*.18,.16,.9,.05,i&1?k:mul(k,.8),0,S,Math.sin(a)*.5,-Math.cos(a)*.5)}},
    rug(x,y,z,c){const k=C(c.c);g("cyl",0,.02,0,2.8,.03,2.8,k);g("cyl",0,.035,0,2.1,.03,2.1,mix(k,PALE,.35));g("cyl",0,.05,0,1.3,.03,1.3,mul(k,.8))},
    door(x,y,z,c){const d=c.r,k=C(c.c);f(d,0,1.6,-.36,1.7,3.2,.14,mix(k,PALE,.6));f(d,0,1.55,-.27,1.4,3,.1,k);for(const v of[.8,2.15])f(d,0,v,-.21,1,v>1?1.1:.9,.03,mul(k,.8));g("ball",.5,1.45,-.15,.13,.13,.13,C(3),d);f(d,0,2.2,-.19,.5,.5,.02,WARM[0],B)},
    note(x,y,z,c){const k=C(c.c),e=s.kind==="R"?1.7:1;S.add(new V.BoxGeometry(.3*e,.02,.22*e),M(X,Y+.05,Z,1,1,1,.5+hash(x,y,z)*2),k);S.add(new V.BoxGeometry(.06*e,.024,.06*e),M(X,Y+.052,Z,1,1,1,.5+hash(x,y,z)*2),C(2));g("ball",0,.42*e,0,.09*e,.09*e,.09*e,L3("#ffd08a"),0,B)},
    wallsign:sign,blade:sign,roofsign:sign
  };
  function sign(x,y,z,c){signs.push({x:X,y:Y,z:Z,c})}
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){
    X=x+.5;Z=z+.5;
    for(let y=0;y<s.h;y++){const c=s.cells.get(K(x,y,z));Y=y;const u=s.cells.get(K(x,y+FL,z));if(u)DRAW[u.p](x,y,z,u);if(c)PARTS[c.p].b?building(x,y,z,c):DRAW[c.p](x,y,z,c)}
    if(s.kind==="C"){const y=s.land(x,z),h=hash(x,y,z,99);if(y>0&&!s.get(x,y,z)&&!s.under(x,y,z)){Y=y;const near=DIR.some(([a,b])=>s.get(x+a,y,z+b)||s.under(x+a,y,z+b));
      if(h<.13&&!near){const q=hash(x,y,z,98);g("rock",q*.4-.2,.14,.1,.5,.42,.5,LEAF);g("rock",q*.3,.1,-.16,.36,.3,.36,LEAF2)}else if(h>.94)g("rock",.1,.06,.1,.3,.2,.26,GRANITE)}}
  }
  return{S,G,B,Q,signs,lamps};
}

function landMesh(){
  const S=new Soup;
  for(let z=0;z<W;z++)for(let x=0;x<W;x++){
    const h=LAND[x+z*W];if(!h)continue;const q=hash(x,0,z),k=h===1&&z>21?mix(PATH,GRASS,q*.35):mix(GRASS,GRASS2,q);
    S.box(x+.5,h-.06,z+.5,1,.12,1,k,32|(z?0:4));
    for(let d=0;d<4;d++){const[a,b]=DIR[d],nx=x+a,nz=z+b,n=nx<0||nz<0||nx>=W||nz>=W?(nz<0?99:-2):LAND[nx+nz*W];
      for(let y=Math.max(n,-1);y<h;y++){const t=.92+hash(x*3+d,y,z)*.12,yy=y+(y===h-1?.44:.5),hh=y===h-1?.88:1;S.box(x+.5+a*.47,yy,z+.5+b*.47,a?.06:1,hh,b?.06:1,mul(GRANITE,t),(15^(1<<d))|48);
        if(y>=0){S.box(x+.5+a*.505,y+.33,z+.5+b*.505,a?.012:1,.015,b?.012:1,mul(GRANITE,.72),48);S.box(x+.5+a*.505,y+.66,z+.5+b*.505,a?.012:1,.015,b?.012:1,mul(GRANITE,.72),48)}}
    }
  }
  return S.geo();
}
function roomShell(s){
  const S=new Soup,B=new Soup,n=ROOM,h=ROOMH,w=C(s.wall),fl=C(s.floor),dado=mul(w,.74);
  for(let x=0;x<n;x++)for(let z=0;z<n;z++){const k=mul(fl,(x+z)&1?1:.88);S.quad([x,0,z+1],[x+1,0,z+1],[x+1,0,z],[x,0,z],[0,1,0],k)}
  const wall=(d,u0,u1,v0,v1,k,off=0,to=S)=>{const P=(u,v)=>d===0?[u,v,off]:d===1?[off,v,n-u]:d===2?[n-u,v,n-off]:[n-off,v,u];to.quad(P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1),[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][d],k)};
  for(let d=0;d<4;d++){wall(d,0,n,1.5,h,w);wall(d,0,n,0,1.5,dado);wall(d,0,n,1.45,1.55,mix(w,PALE,.6),.03);wall(d,0,n,0,.16,mix(w,PALE,.6),.04)}
  for(const d of[0,1]){for(const u of[2,6]){wall(d,u-.12,u+2.12,1.78,4.12,PALE,.05);wall(d,u,u+2,1.9,4,[1,1,1],.07,B);for(let i=0;i<5;i++){const q=hash(s.wall*7+i,d,u);wall(d,u+i*.4,u+i*.4+.4,1.9,2.05+q*.8,[.7+q*.1,.72+q*.1,.8],.074,B)}wall(d,u+.97,u+1.03,1.9,4,PALE,.09);wall(d,u,u+2,3.2,3.26,PALE,.09)}}
  wall(2,4.1,5.9,0,3.3,PALE,.05);wall(2,4.25,5.75,0,3.15,C(2),.08);wall(2,4.5,5.5,1.7,2.8,mul(C(2),.8),.1);
  S.quad([0,h,0],[n,h,0],[n,h,n],[0,h,n],[0,-1,0],mix(w,PALE,.5));
  S.box(n/2,-.2,n/2,n+.4,.38,n+.4,DARK,16);
  return[S.geo(),B.geo()];
}

/* ---- lettering ---- */
const isCJK=ch=>/[\u2e80-\u9fff\uf900-\ufaff\u3000-\u30ff\uff00-\uffef]/.test(ch);
const signCache=new Map(),fontReady=new Set();
const fontOf=(f,px)=>`${FACES[f][2]} ${px}px ${FACES[f][1]}`;
let onFont=()=>{};
function needFont(f,text){const key=f+text;if(fontReady.has(key))return;fontReady.add(key);
  const fams=FACES[f][1].split(",").filter(a=>a.includes("'"));Promise.all(fams.map(a=>document.fonts.load(`${FACES[f][2]} 40px ${a}`,text||"A"))).then(r=>{if(r.some(a=>a.length)){for(const k of[...signCache.keys()])if(k.startsWith(f+"|")&&k.endsWith("|"+text)){signCache.get(k).tex.dispose();signCache.delete(k)}onFont(f,text)}else fontReady.delete(key)},()=>fontReady.delete(key))}
/* k: 0 neon tube, 1 painted board, 2 light box. mode: h across, v down, r bare letters */
function drawSign(cv,text,f,colour,k,mode){
  const t=text.trim()||"…",x=cv.getContext("2d"),px=96,pad=mode==="r"?14:34,base=COLOURS[colour];
  x.font=fontOf(f,px);let runs=[],w,h;
  if(mode==="v"){
    for(const m of t.split(/\s+/)){let lat="";for(const ch of m){if(isCJK(ch)){if(lat){runs.push([lat,1]);lat=""}runs.push([ch,0])}else lat+=ch}if(lat)runs.push([lat,1])}
    h=pad*2;for(const r of runs){r[2]=r[1]?x.measureText(r[0]).width+26:px*1.12;h+=r[2]}w=px+pad*2;
  }else{w=x.measureText(t).width+pad*2;h=px*1.18+pad*2}
  const sc=Math.min(1,1500/Math.max(w,h));cv.width=Math.max(8,w*sc|0);cv.height=Math.max(8,h*sc|0);x.scale(sc,sc);
  const c=new V.Color(base),hsl={};c.getHSL(hsl);const tube=new V.Color().setHSL(hsl.h,Math.min(.85,hsl.s*1.5+.12),Math.max(.68,Math.min(.8,hsl.l+.2))).getStyle(),dark=hsl.l<.5,ink=dark?"#efe8da":"#22282b";
  if(mode!=="r"){
    x.fillStyle=k===0?"#1c2327":k===1?base:new V.Color(base).lerp(new V.Color("#fff3dc"),.62).getStyle();x.fillRect(0,0,w,h);
    x.lineWidth=k===0?4:3;x.strokeStyle=k===0?tube:k===1?ink:"rgba(30,36,40,.55)";if(k===0){x.shadowColor=tube;x.shadowBlur=14}x.beginPath();x.roundRect(13,13,w-26,h-26,k===1?2:12);x.stroke();if(k===1){x.lineWidth=1.5;x.strokeRect(20,20,w-40,h-40)}
  }
  x.font=fontOf(f,px);x.textBaseline="middle";x.textAlign="center";x.lineJoin="round";
  const put=(s,a,b)=>{if(k===0){x.shadowColor=tube;x.shadowBlur=22;x.fillStyle=tube;x.fillText(s,a,b);x.shadowBlur=6;x.fillStyle="#fffaf0";x.globalAlpha=.42;x.fillText(s,a,b);x.globalAlpha=1}else{x.shadowBlur=0;x.fillStyle=mode==="r"?(k===2?tube:base):k===2?(dark?base:"#7d2f2a"):ink;x.fillText(s,a,b)}};
  if(mode==="v"){let y=pad;for(const[s,lat,len]of runs){if(lat){x.save();x.translate(w/2,y+len/2);x.rotate(Math.PI/2);put(s,0,4);x.restore()}else put(s,w/2,y+len/2+4);y+=len}}
  else put(t,w/2,h/2+5);
  return{ar:w/h,tube};
}
function signTex(c){
  const mode=c.p==="blade"?"v":c.p==="roofsign"?"r":"h",text=c.t||"",key=[c.f|0,c.c,c.k|0,mode,text].join("|");
  let e=signCache.get(key);if(!e){const cv=document.createElement("canvas"),i=drawSign(cv,text,c.f|0,c.c,c.k|0,mode);const tex=new V.CanvasTexture(cv);tex.colorSpace=V.SRGBColorSpace;tex.anisotropy=8;e={tex,...i};if(signCache.size>400){const[k,v]=signCache.entries().next().value;v.tex.dispose();signCache.delete(k)}signCache.set(key,e);needFont(c.f|0,text)}
  return e;
}
