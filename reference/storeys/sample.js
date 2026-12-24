/* Storeys: the district you start in. Made up, and meant to be built over. */
"use strict";
function sampleDistrict(){
  const c=world.city,L=(x,z)=>c.land(x,z);c.cells.clear();world.rooms.clear();
  const put=(x,y,z,p,col=PARTS[p].c,r=0,e={})=>{if(c.in(x,y,z)&&!c.earth(x,y,z))c.cells.set(K(x,PARTS[p].fl?y+FL:y,z),{p,c:col,r,...e})};
  const tower=(x,z,p,col,n)=>{for(let y=L(x,z);y<L(x,z)+n;y++)put(x,y,z,p,col)};
  const block=(x0,x1,z0,z1,p,col,n)=>{let hi=0;for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)hi=Math.max(hi,L(x,z));for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)for(let y=L(x,z);y<hi+n;y++)put(x,y,z,p,col)};
  const pave=(x0,x1,z0,z1,col=11)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(L(x,z)&&!c.get(x,L(x,z),z))put(x,L(x,z),z,"deck",col)};
  const lane=(x,z0,z1)=>{for(let z=z0;z>=z1;z--){const h=L(x,z),up=L(x,z-1);put(x,h,z,"deck",11);if(up>h)put(x,h,z,"stairs",11,2)}};
  const sg=(x,y,z,p,r,t,col,f,k,n)=>put(x,y,z,p,col,r,{t,f,k,n});
  /* harbour street */
  block(6,7,20,21,"tong",1,4);block(8,9,20,21,"tong",9,5);block(11,12,20,21,"estate",11,7);block(13,14,20,21,"tong",3,4);block(15,15,20,21,"tong",5,6);
  block(17,18,20,21,"tong",4,4);block(19,20,20,21,"estate",7,8);block(21,22,20,21,"tong",2,5);block(24,25,20,21,"tong",0,3);
  pave(4,27,22,23);lane(10,21,13);lane(16,21,13);lane(23,21,14);
  /* waterside */
  block(8,10,25,25,"tong",0,2);tower(20,25,"capsule",3,6);tower(21,25,"capsule",2,4);tower(20,26,"capsule",1,3);
  for(let z=24;z<=26;z++)pave(4,27,z,z);
  for(let z=26;z<31;z++)put(14,1,z,"deck",10);for(const x of[13,15])put(x,1,30,"deck",10);put(15,1,30,"lamp");put(13,1,30,"note",0,0,{t:"If the ferry does not come, it is because you have not built it yet."});
  /* the hill */
  for(let y=L(26,16);y<L(26,16)+9;y++)put(26,y,16,"ribbon",0);
  block(11,14,15,16,"estate",5,5);block(18,21,15,16,"ribbon",1,4);block(6,8,15,16,"tong",7,3);block(18,19,11,12,"tong",3,3);
  pave(5,27,13,14);pave(5,9,17,19);pave(11,15,17,19);pave(17,22,17,19);lane(10,12,8);lane(16,12,6);
  for(let y=L(13,9);y<L(13,9)+4;y++){put(12,y,9,"cube",0);put(13,y,9,y===L(13,9)?"arch":"glass",0)}
  for(let y=L(13,9);y<L(13,9)+4;y++)put(14,y,9,"cube",0);put(13,L(13,9)+4,9,"dome",5);
  /* walkways in the air */
  for(let x=10;x<=10;x++)put(x,4,21,"deck",2);for(let z=22;z<=24;z++)put(15,4,z,"deck",2);put(15,4,24,"note",0,0,{t:"From here you can see every kitchen on Harbour Street. They can see you too."});
  put(16,4,21,"deck",2);put(16,4,20,"deck",2);
  for(let y=1;y<4;y++)put(15,y,24,"column",0);
  /* street life */
  put(7,1,24,"stall",5,2);put(12,1,24,"stall",2,2);put(18,1,24,"stall",3,2);for(const x of[5,13,17,25])put(x,L(x,24),24,"lamp");for(const x of[6,16,22,26])put(x,L(x,26),26,"tree");put(7,2,18,"tree");put(20,2,18,"tree");put(13,2,18,"tree");put(12,L(12,13),13,"lamp");put(22,L(22,13),13,"tree",9);
  put(24,L(24,21)+3,21,"light",3);put(19,L(19,20)+8,20,"mast",2);put(19,L(19,20)+9,20,"mast",2);
  /* lettering */
  sg(8,3,22,"blade",0,"月球理髮 MOON BARBER",6,1,0,3);sg(12,4,22,"blade",0,"未來麵家",2,3,0,3);sg(14,3,22,"blade",0,"太空茶餐廳",5,5,0,3);sg(17,3,22,"blade",0,"Orbit Hotel",9,2,0,2);sg(21,3,22,"blade",0,"鐘錶 TIME REPAIRED",3,4,2,3);
  sg(20,2,22,"wallsign",0,"Lift to everywhere",2,0,1,2);sg(9,3,25,"roofsign",0,"HARBOUR ICES",2,0,0,3);sg(12,8,21,"roofsign",0,"明天見",9,3,0,3);sg(6,2,22,"wallsign",0,"裁縫 Tailor",10,0,1,1);sg(25,2,22,"wallsign",0,"Radio & Dreams",6,0,2,2);
  /* rooms */
  const k1=K(8,1,21),k2=K(13,1,21),k3=K(20,1,21),k4=K(20,3,25);
  const room=(k,label,wall,floor,list)=>{const r=new Space("R");r.name=label;r.wall=wall;r.floor=floor;for(const[x,y,z,p,col,rot,e]of list)r.cells.set(K(x,PARTS[p].fl?y+FL:y,z),{p,c:col??PARTS[p].c,r:rot|0,...e});world.rooms.set(k,r)};
  room(k1,"Moon Barber",5,11,[[2,0,2,"sofa",2,0],[4,0,2,"sofa",2,0],[0,0,3,"shelf",10,1],[0,0,5,"radio",3,1],[6,3,4,"pendant",3],[3,3,4,"pendant",3],[8,0,1,"plant"],[4,2,0,"wallsign",2,0,{t:"SIT STILL",f:0,k:1,n:3}],[7,0,6,"note",0,0,{t:"Mr Fung cuts hair by moonlight only. In the dark weeks he listens to the radio and waits. He says the hair grows faster when nobody is looking."}],[9,0,5,"door",9,3,{l:k3}]]);
  room(k2,"Space café",0,2,[[2,0,3,"table",5],[1,0,3,"stool"],[3,0,3,"stool"],[2,0,6,"table",5],[1,0,6,"stool"],[3,0,6,"stool"],[8,0,1,"stove",0,0],[7,0,1,"stove",0,0],[6,0,1,"cube",5],[5,0,1,"cube",5],[2,3,3,"pendant",2],[2,3,6,"pendant",2],[7,3,3,"pendant",2],[4,2,0,"wallsign",5,0,{t:"凍檸茶 Iced lemon tea",f:1,k:0,n:4}],[8,0,7,"tv",3,3],[5,0,5,"note",0,0,{t:"The menu has forty-one dishes. Forty are printed. Ask for the other one and they bring you the soup your grandmother made, slightly too salty, exactly right."}],[0,0,8,"door",3,1,{l:k4}]]);
  room(k3,"Lift lobby, all floors",1,13,[[1,0,1,"door",2,0,{l:k1}],[4,0,1,"door",5,0,{l:k2}],[7,0,1,"door",3,0,{l:k4}],[4,0,6,"rug",2],[4,3,6,"pendant",0],[8,0,8,"plant"],[1,0,8,"plant"],[4,0,6,"note",0,0,{t:"This lift has no buttons, only doors. The engineer who built it was asked how many floors it serves. She said: how many have you made?"}]]);
  room(k4,"Capsule 14",3,9,[[1,0,1,"bed",5,0],[4,0,1,"shelf",0,0],[8,0,2,"tv",2,3],[7,0,5,"sofa",5,1],[5,3,5,"pendant",0],[5,0,5,"rug",3],[8,0,8,"hoop",3],[2,0,7,"plant"],[5,2,0,"wallsign",6,0,{t:"住落嚟 Stay",f:4,k:2,n:3}],[4,0,7,"note",0,0,{t:"I rented this capsule for one night in 1974. The checkout time printed on the card is \"later\"."}]]);
  world.name="Harbour Street";world.time=1;
}
