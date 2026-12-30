'use strict';
/* Rock World, part 3 of 9: hearts, acting out, how every block is drawn, walking. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- the builder's heart (27 Nov 2026, Joel: "when he is building with gold, silver there are hearts that come off showing
   that he is full of love and the fruits of the spirit ... and then with the chaff, he is under a black cloud or angry face").
   Laying gold, silver, gems, pearls or treasure: hearts float off him with one fruit of the Spirit (Galatians 5:22-23).
   A hard moment that brings wood, hay, stubble or chaff: a dark rain cloud hangs over him while he acts it out and lays it,
   and clears when he remembers "Jesus still loves me" (grace first). ---------- */
const FRUIT_SP=['love','joy','peace','patience','kindness','goodness','faithfulness','gentleness','self-control'];let fruitI=0;const moodParts=[];let cloud=null;
function spriteTex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)}
const heartTex=['#ff4f86','#ff8fb1','#ffcf4a'].map(col=>spriteTex(g=>{g.fillStyle=col;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=4;g.beginPath();g.moveTo(32,57);g.bezierCurveTo(3,36,4,7,20,7);g.bezierCurveTo(28,7,32,13,32,19);g.bezierCurveTo(32,13,36,7,44,7);g.bezierCurveTo(60,7,61,36,32,57);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(20,19,5,3,-.6,0,7);g.fill()},64,64));
const wordTex={};function fruitTex(wd){return wordTex[wd]||(wordTex[wd]=spriteTex((g,w,h)=>{g.font='bold 46px ui-rounded,"SF Pro Rounded",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=9;g.strokeStyle='rgba(90,24,70,.9)';g.strokeText(wd,w/2,h/2);g.fillStyle='#fff1c2';g.fillText(wd,w/2,h/2)},320,64))}
const cloudTex=spriteTex(g=>{g.fillStyle='#24202e';[[38,50,22],[68,40,30],[100,48,24],[54,58,20],[86,60,22]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()});g.fillStyle='#3d3848';[[64,30,16],[40,42,11],[96,38,12]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()})},140,84);
const dropTex=spriteTex(g=>{g.fillStyle='#8fb4ff';g.fillRect(3,0,3,22)},10,24);
function moodPart(map,x,y,o){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:0}));sp.position.set(x,y,0);sp.scale.setScalar(.01);sp.visible=false;builder.add(sp);moodParts.push(Object.assign({s:sp,t:0,life:1.4,vy:.9,vx:0,size:.3},o))}
function hearts(n,noWord){if(fp||!farmerSprite||moodParts.length>30)return;
  for(let i=0;i<n;i++)moodPart(heartTex[(fruitI+i)%3],(Math.random()-.5)*.7,1.2+Math.random()*.3,{t:-i*.12,vy:.8+Math.random()*.5,vx:(Math.random()-.5)*.5,size:.42+Math.random()*.16});
  if(!noWord){moodPart(fruitTex(FRUIT_SP[fruitI%FRUIT_SP.length]),0,1.95,{life:1.8,vy:.4,word:1,size:2.3});const m=moodParts[moodParts.length-1].s;m.material.depthTest=false;m.renderOrder=6}
  fruitI++;want()}
function darkCloud(on){if(on){if(cloud||fp||!farmerSprite)return;cloud=new THREE.Group();const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:0}));s.scale.set(1.35,.8,1);cloud.add(s);cloud.position.y=2.8;cloud.userData={t:0,out:0};builder.add(cloud);want()}
  else if(cloud&&!cloud.userData.out)cloud.userData.out=1e-3}
function dropCloud(){if(!cloud)return;builder.remove(cloud);cloud.children.forEach(c=>c.material.dispose());cloud=null}
function moodStep(dt){let busy=false;
  for(let i=moodParts.length-1;i>=0;i--){const p=moodParts[i];p.t+=dt;busy=true;if(p.t<0)continue;p.s.visible=true;const k=p.t/p.life,g=Math.min(1,k*(p.word?5:6));
    p.s.position.y+=p.vy*dt;p.s.position.x+=p.vx*dt+(p.word?0:Math.sin(p.t*7)*.006);p.s.material.opacity=k<.15?k/.15:1-Math.max(0,(k-.6)/.4);
    if(p.word)p.s.scale.set(p.size*g,p.size*.2*g,1);else p.s.scale.setScalar(p.size*g);
    if(k>=1){builder.remove(p.s);p.s.material.dispose();moodParts.splice(i,1)}}
  if(cloud){busy=true;const u=cloud.userData,c0=cloud.children[0];u.t+=dt;c0.position.x=Math.sin(u.t*2)*.05;
    if(u.out){u.out+=dt;cloud.children.forEach(c=>c.material.opacity=Math.max(0,1-u.out/.6));cloud.position.y+=dt*.8;if(u.out>.6)dropCloud()}
    else{c0.material.opacity=Math.min(1,u.t*3);if(Math.random()<dt*16){const d=new THREE.Sprite(new THREE.SpriteMaterial({map:dropTex,transparent:true,depthWrite:false,opacity:.85}));d.scale.set(.05,.14,1);d.position.set((Math.random()-.5)*.9,-.2,0);cloud.add(d)}}
    if(cloud)for(let j=cloud.children.length-1;j>=1;j--){const d=cloud.children[j];d.position.y-=dt*3.2;if(d.position.y<-1.5){cloud.remove(d);d.material.dispose()}}}
  return busy}
function queueAct(a){if(fp||!farmerSprite){if(a.reveal){hidden.delete(a.reveal);pops.set(a.reveal,0);rebuild()}if(a.done)a.done();return}acts.push(a);want()}
function clearActs(){acts.length=0;act=null;hidden.clear();sayBubble(null);dropCloud();moodParts.splice(0).forEach(p=>builder.remove(p.s));if(farmerSprite)farmerSprite.scale.x=1.08}
function hayScene(key,moment,done){const m=(TOUCH?null:MOMENTS[moment])||MOMENTS.other;hidden.add(key);   /* the morning minute never names the wrong (others may be watching) */
  queueAct({at:U(key),pose:m.pose,fx:m.fx,say:m.say,dur:1.4,reveal:key,done})}
function runActs(dt){
  if(!act){if(!acts.length||pending)return false;act=acts.shift();act.t=0;act.walked=false;
    if(act.at){const d=Math.hypot(act.at[0]+.5-S.ui.bx,act.at[2]+.5-S.ui.bz);if(d>2.2){walkTo(act.at[0],Math.max(0,act.at[1]-1),act.at[2]);act.walking=6}}}
  if(act.walking){act.walking-=dt;const d=act.at?Math.hypot(act.at[0]+.5-S.ui.bx,act.at[2]+.5-S.ui.bz):0;if(d<=2.2||!walkPath.length||act.walking<=0||pending){if(!pending)walkPath=[];act.walking=0}else return true}
  if(act.t===0&&!act.stay&&!fp&&!$('heart').hidden){act.stay=true;const at=act.at||[Math.floor(S.ui.bx),lvl,Math.floor(S.ui.bz)];heartLook(at[0],at[1],at[2])}   /* heart round 4 */
  if(act.t===0&&act.stay){setPose(act.pose);sayBubble(act.say,act.dur);if(act.reveal)darkCloud(true);if(act.hearts)hearts(4)}
  else if(act.t===0){if(act.wide)act.wide===1?landView():isleView(act.wide);if(!fp&&!act.wide)seeSpot(S.ui.bx,lvl+1.1,S.ui.bz);if(!fp&&!act.wide)focusOn(new THREE.Vector3(act.at?act.at[0]+.5:S.ui.bx,0,act.at?act.at[2]+.5:S.ui.bz),blockPx(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz))<40);setPose(act.pose);sayBubble(act.say,act.dur+.3);if(act.reveal)darkCloud(true);if(act.hearts)hearts(4);if(act.fx==='turn'&&farmerSprite)farmerSprite.scale.x=-1.25}
  act.t+=dt;
  if(act.t>=act.dur&&!act.after){act.after=true;if(farmerSprite)farmerSprite.scale.x=1.08;
    if(act.reveal){hidden.delete(act.reveal);setPose('layHay');pops.set(act.reveal,0);rebuild();shake=AGE===6?.08:.15;act.dur2=act.dur+1.6;act.sad=true}else act.dur2=act.dur}
  if(act.after&&act.sad&&act.t>=act.dur+.25&&pose==='layHay'){setPose('pray');sayBubble('💛 Jesus still loves me.',1.5);darkCloud(false);hearts(2,true)}   /* the cloud clears */   /* a grace moment after every scene (round 2 heart) */
  if(act.after&&act.t>=act.dur2){setPose('idle');const d=act.done;act=null;if(d)d()}
  return true}
function actOffset(){if(!act||act.after||act.walking||!act.t)return[0,0];const t=act.t;
  if(act.fx==='stomp')return[0,Math.abs(Math.sin(t*14))*(AGE===6?.1:.2)];if(act.fx==='shake')return[Math.sin(t*40)*.07,0];if(act.pose==='cheer'||act.fx==='hop')return[0,Math.abs(Math.sin(t*8))*.18];return[0,0]}
const sheep=new THREE.Group();sheep.add(box(.7,.45,.45,0xffffff,0,.45,0),box(.3,.3,.3,0x3a3040,.45,.6,0),box(.12,.25,.12,0x3a3040,-.2,.12,.12),box(.12,.25,.12,0x3a3040,.2,.12,-.12));sheep.visible=false;world.add(sheep);

/* ---------- blocks: plain cubes merged by material; the few that move or have a shape are drawn one by one ---------- */
const FACES=[
  {d:[1,0,0],v:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]},{d:[-1,0,0],v:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},
  {d:[0,1,0],v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]},{d:[0,-1,0],v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},
  {d:[0,0,1],v:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]},{d:[0,0,-1],v:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]}];
let merged=[],solo={},hayN=0;const pickables=[groundPick];
let RISK={fire:{},storm:{}};
const pops=new Map();    /* key -> t (0..1) while a new block grows in */
const SHARED=new Set();let lifting=null;
function freeObj(o){o.traverse(c=>{if(c.geometry&&c.geometry!==CUBE&&!(typeof SHAREDGEO!=='undefined'&&SHAREDGEO.has(c.geometry)))c.geometry.dispose();const m=c.material;if(m&&!SHARED.has(m)){if(m.map&&!SHARED.has(m.map))m.map.dispose();m.dispose()}})}
const doorHinge={},doorState=new Map();   /* door key -> {a: angle now, s: swing side, hold: 'open'|'shut'|null} */
function clearDraw(){for(const k in doorHinge)delete doorHinge[k];merged.forEach(m=>{world.remove(m);m.geometry.dispose()});merged=[];Object.keys(solo).forEach(k=>{world.remove(solo[k]);freeObj(solo[k])});solo={};pickables.length=1}
/* a silver brace: twelve bars round the block. It holds the wall up when the piece inside burns (28 Nov 2026) */
let BRACEBAR=null;
/* a temporary platform (Joel 27 Nov): wooden scaffold bars round the space, with a plank floor; gold-edged when it is ready to fill in,
   dark and cracked-red when the same thing happened again */
const PFMAT={};function pfMat(st){if(PFMAT[st])return PFMAT[st];const m=st==='less'?new THREE.MeshBasicMaterial({color:0xfff2a8}):st==='again'?new THREE.MeshLambertMaterial({color:0x2a2622,emissive:0x8a1000,emissiveIntensity:.7}):new THREE.MeshLambertMaterial({color:0xb07a44});SHARED.add(m);return PFMAT[st]=m}   /* round 5: "did less" shines pale gold-white (fill me); "same again" is charcoal with a red glow */
let SCAFGEO=null;function scaffold(st){if(!SCAFGEO){const a={p:[],n:[],u:[],i:[]};   /* play round 7 (speed): the whole scaffold is one mesh, one draw job */
    for(const ax of [0,1,2])for(const u of [-1,1])for(const v of [-1,1]){const q=[0,0,0],d=[.08,.08,.08];d[ax]=1.1;q[(ax+1)%3]=u*.52;q[(ax+2)%3]=v*.52;addGeo(a,boxG(...d),MX(q[0],q[1],q[2]))}
    addGeo(a,boxG(.98,.08,.98),MX(0,.46,0));addGeo(a,boxG(.98,.08,.98),MX(0,-.46,0));SCAFGEO=bufGeo(a);SHAREDGEO.add(SCAFGEO)}
  const g=new THREE.Group();g.add(new THREE.Mesh(SCAFGEO,pfMat(st)));return g}
function braceFrame(){if(!BRACEBAR)BRACEBAR=[0,1,2].map(a=>{const d=[.08,.08,.08];d[a]=1.1;const geo=new THREE.BoxGeometry(...d);SHAREDGEO.add(geo);return geo});
  const g=new THREE.Group(),m=matFor({t:'S'});for(const a of [0,1,2])for(const u of [-1,1])for(const v of [-1,1]){const bar=new THREE.Mesh(BRACEBAR[a],m),q=[0,0,0];q[(a+1)%3]=u*.52;q[(a+2)%3]=v*.52;bar.position.set(q[0],q[1],q[2]);g.add(bar)}
  return g}
function soloMesh(k){const b=S.b[k];if(!b||b.t==='d')return;const[x,y,z]=U(k);let m;
  const tag=o=>{o.userData.k=k;pickables.push(o)};
  if(b.t==='D'){m=new THREE.Group();const hinge=new THREE.Group();hinge.position.x=-.45;m.add(hinge);   /* 29 Nov 2026 (Joel): the door swings open on its hinge, with a knob on both sides */
    const p=box(.9,1.9,.2,0x8a5a34,.45,.45,0);hinge.add(p,box(.12,.12,.12,0xf2c14e,.73,.4,.16),box(.12,.12,.12,0xf2c14e,.73,.4,-.16));tag(p);
    const sx=S.b[K(x-1,y,z)]||S.b[K(x+1,y,z)];if(!sx&&(S.b[K(x,y,z-1)]||S.b[K(x,y,z+1)]))m.rotation.y=Math.PI/2;doorHinge[k]={h:hinge,rot:m.rotation.y,x,y,z};hinge.rotation.y=(doorState.get(k)||{a:0}).a}
  else if(b.t==='T'){m=new THREE.Group();const a=box(.9,.12,.9,0xa8743f,0,.1,0);m.add(a,box(.12,.5,.12,0x7a5229,-.33,-.22,-.33),box(.12,.5,.12,0x7a5229,.33,-.22,.33),box(.12,.5,.12,0x7a5229,-.33,-.22,.33),box(.12,.5,.12,0x7a5229,.33,-.22,-.33));tag(a)}
  else if(b.t==='B'){m=new THREE.Group();const a=box(.9,.3,.95,0xe2607a,0,-.2,0);m.add(a,box(.9,.2,.3,0xffffff,0,-.02,-.3),box(.9,.55,.1,0x7a5229,0,-.1,-.47));tag(a)}
  else if(b.t==='C'){m=new THREE.Group();const a=box(.8,.46,.6,0x6a3c22,0,-.27,0);m.add(a,(m.lid=box(.82,.2,.62,0x7a4628,0,.06,-.02)),box(.09,.7,.64,0xf2c14e,-.24,-.15,0),box(.09,.7,.64,0xf2c14e,.24,-.15,0),box(.16,.16,.06,0xf2c14e,0,-.06,.32,true),box(.14,.1,.14,0xe2484f,-.18,.2,0,true),box(.12,.1,.12,0x3a7bd5,.05,.21,.08,true),box(.12,.1,.12,0x3aa65a,.2,.2,-.1,true));tag(a);tag(m.lid)}   /* a treasure chest, gems peeking out */
  else if(b.t==='N'){m=new THREE.Group();const cg=new THREE.CylinderGeometry(.15,.15,1,12),cm=new THREE.MeshPhongMaterial({color:0xf2c14e,emissive:0x8a5a00,emissiveIntensity:.35,specular:0xfff0b0,shininess:110});[[-.2,-.2,7],[.15,-.15,10],[-.12,.18,5],[.2,.2,3]].forEach(([dx,dz,n],i)=>{const c=new THREE.Mesh(cg,cm);c.scale.y=n*.06;c.position.set(dx,-.5+n*.03,dz);m.add(c);tag(c)})}   /* a pile of gold coins */
  else if(b.t==='L'){m=new THREE.Group();const a=box(.14,.7,.14,0x7a5229,0,-.15,0),s=box(.4,.3,.4,0xffe9a6,0,.3,0,true);m.add(a,s);tag(a);tag(s)}
  else if(b.t==='M'||b.t==='X'){m=cutSolo(b,x,y,z);m.children.forEach(tag)}
  else if(b.t==='H'&&b.pf!=null){m=scaffold(R.platformState(S,k));m.children.forEach(tag)}
  else if(b.t==='Q'||(b.t==='H'&&b.pr)){m=braceFrame();if(b.t==='H')m.add(new THREE.Mesh(CUBE,matFor(viewB(k))));else m.add(new THREE.Mesh(CUBE,matFor(b)));m.children.forEach(tag)}
  else{m=new THREE.Mesh(BEV[b.t]?bevelGeo(BEV[b.t],PEAK[b.t],EDGEU[b.t]):CUBE,matFor(b));tag(m)}
  m.position.set(x+.5,y+.5,z+.5);m.userData.home=m.position.clone();m.userData.ph=(x*7+z*13+y*3)%6;world.add(m);solo[k]=m}
/* the plan outline (27 Nov 2026, Joel: "too thick ... hard to see things"): a thin line round each square and only a whisper of fill,
   so the building and the builder show through; the 👁️ button hides it (S.ui.planHide) */
const ghostMat=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(159,220,255,.07)';g.fillRect(0,0,64,64);
  g.strokeStyle='rgba(125,208,255,.95)';g.lineWidth=3;g.strokeRect(1.25,1.25,61.5,61.5);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})(),transparent:true,depthWrite:false,side:THREE.DoubleSide});
function planShown(){return !(S&&S.ui&&S.ui.planHide)}
SHARED.add(ghostMat);SHARED.add(ghostMat.map);let ghost=null;
function drawGhost(){if(ghost){world.remove(ghost);ghost.geometry.dispose();const i=pickables.indexOf(ghost);if(i>=0)pickables.splice(i,1);ghost=null}
  const st=R.planStatus(S);if(!st||st.done||!planShown())return;const open=st.missing.filter(m=>!S.b[m.key]&&!hidden.has(m.key)),y0=Math.min(...open.map(m=>U(m.key)[1])),miss=new Set(open.filter(m=>U(m.key)[1]<=y0+1).map(m=>m.key)),p=[],n=[],u=[],ix=[];   /* heart round 2: only the next two layers, so tall plans are not a glass cage */
  st.missing.forEach(m=>{if(!miss.has(m.key))return;const[x,y,z]=U(m.key);
    FACES.forEach(f=>{if(miss.has(K(x+f.d[0],y+f.d[1],z+f.d[2])))return;const base=p.length/3;f.v.forEach((v,j)=>{p.push(x+v[0],y+v[1],z+v[2]);n.push(f.d[0],f.d[1],f.d[2]);u.push(j===1||j===2?1:0,j>=2?1:0)});ix.push(base,base+1,base+2,base,base+2,base+3)})});
  if(!ix.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
  g.setIndex(p.length/3>65000?new THREE.Uint32BufferAttribute(ix,1):new THREE.Uint16BufferAttribute(ix,1));ghost=new THREE.Mesh(g,ghostMat);ghost.userData.ghost=true;ghost.renderOrder=3;world.add(ghost);pickables.push(ghost)}
/* ---------- blocks cut like jewels (27 Nov 2026, Joel: "I want the blocks to really look like gems"): every edge is bevelled,
   so gems look like cut stones set in a dark frame (like Build on the Rock's), and gold, silver, pearls and treasure look polished.
   Hay, wood and stubble stay rough. Next to each other, the bevels make little grooves between the blocks. ---------- */
const BEV={M:.1,G:.08,S:.08,P:.1,X:.1},PEAK={M:.07,X:.05},EDGEU={M:.1};   /* gem edges use the bright rim of the gem picture, like polished metal */
const UVQ=[[0,0],[1,0],[1,1],[0,1]];
function bevelBlock(a,x,y,z,e,vis,peak,eu){
  const push=(pts,nm,uv)=>{const b=a.p.length/3;pts.forEach((q,j)=>{a.p.push(x+q[0],y+q[1],z+q[2]);a.n.push(nm[0],nm[1],nm[2]);a.u.push(uv[j][0],uv[j][1])});if(pts.length===4)a.i.push(b,b+1,b+2,b,b+2,b+3);else a.i.push(b,b+1,b+2)};
  const orient=(pts,nm,uv)=>{const p0=pts[0],p1=pts[1],p2=pts[2],u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]],c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    if(c[0]*nm[0]+c[1]*nm[1]+c[2]*nm[2]<0){pts=pts.slice().reverse();uv=uv.slice().reverse()}push(pts,nm,uv)};
  if(!e){FACES.forEach((f,i)=>{if(vis[i])push(f.v,f.d,UVQ)});return}
  const lo=e,hi=1-e,E=eu||.03,EU=[[E,E],[E,E],[E,E],[E,E]];
  FACES.forEach((f,i)=>{if(!vis[i])return;const q=f.v.map(v=>v.map((c,ax)=>f.d[ax]?c:(c?hi:lo)));
    if(!peak){push(q,f.d,UVQ);return}
    /* a cut stone: four facets rising to a point in the middle of the face, each catching the light its own way */
    const cen=[0,1,2].map(ax=>f.d[ax]?(f.d[ax]>0?1+peak:-peak):.5);
    for(let j=0;j<4;j++){const p0=q[j],p1=q[(j+1)%4],u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[cen[0]-p0[0],cen[1]-p0[1],cen[2]-p0[2]];
      let nm=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...nm)||1;nm=nm.map(c=>c/l);if(nm[0]*f.d[0]+nm[1]*f.d[1]+nm[2]*f.d[2]<0)nm=nm.map(c=>-c);
      orient([p0,p1,cen],nm,[UVQ[j],UVQ[(j+1)%4],[.5,.5]])}});
  const fi=(ax,sgn)=>FACES.findIndex(f=>f.d[ax]===(sgn?1:-1));
  for(let A=0;A<3;A++)for(let B=A+1;B<3;B++){const C=3-A-B;for(const sa of [0,1])for(const sb of [0,1]){if(!vis[fi(A,sa)]&&!vis[fi(B,sb)])continue;
    const pt=(onA,c)=>{const q=[0,0,0];q[C]=c;if(onA){q[A]=sa;q[B]=sb?hi:lo}else{q[A]=sa?hi:lo;q[B]=sb}return q};
    const nm=[0,0,0];nm[A]=(sa?1:-1)*Math.SQRT1_2;nm[B]=(sb?1:-1)*Math.SQRT1_2;orient([pt(1,lo),pt(1,hi),pt(0,hi),pt(0,lo)],nm,EU)}}
  for(const sx of [0,1])for(const sy of [0,1])for(const sz of [0,1]){if(!vis[fi(0,sx)]&&!vis[fi(1,sy)]&&!vis[fi(2,sz)])continue;
    const sg=[sx,sy,sz],ins=sg.map(v=>v?hi:lo),pc=ax=>{const q=ins.slice();q[ax]=sg[ax];return q},k=1/Math.sqrt(3);
    orient([pc(0),pc(1),pc(2)],[(sx?1:-1)*k,(sy?1:-1)*k,(sz?1:-1)*k],[[E,E],[E,E],[E,E]])}}
/* ---------- gold-set jewels (27 Nov 2026, Joel chose "Gold-set jewel"): each gem block is a thin gold rim with a cut gem
   standing proud on every open face, like a jewel in a ring. Side by side the gold rims join into a golden lattice. ---------- */
const GEMSET={rim:.075,rise:.03,peak:.075,frame:.05};
function gemPlate(a,x,y,z,vis){const lo=GEMSET.rim,hi=1-GEMSET.rim,E=.1,EU=[[E,E],[E,E],[E,E],[E,E]];
  const push=(pts,nm,uv)=>{const b=a.p.length/3;pts.forEach((q,j)=>{a.p.push(x+q[0],y+q[1],z+q[2]);a.n.push(nm[0],nm[1],nm[2]);a.u.push(uv[j][0],uv[j][1])});if(pts.length===4)a.i.push(b,b+1,b+2,b,b+2,b+3);else a.i.push(b,b+1,b+2)};
  const nrm=(p0,p1,p2,want)=>{const u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(c=>c/l);
    return n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0?null:n};
  const put=(pts,want,uv)=>{let n=nrm(pts[0],pts[1],pts[2],want);if(!n){pts=pts.slice().reverse();uv=uv.slice().reverse();n=nrm(pts[0],pts[1],pts[2],want)||want}push(pts,n,uv)};
  FACES.forEach((f,i)=>{if(!vis[i])return;const ax=f.d[0]?0:f.d[1]?1:2,s=f.d[ax],base=s>0?1:0,lift=h=>base+s*h;
    const at=(v,h)=>v.map((c,k)=>k===ax?lift(h):(c?hi:lo)),low=f.v.map(v=>at(v,0)),top=f.v.map(v=>at(v,GEMSET.rise)),cen=[0,1,2].map(k=>k===ax?lift(GEMSET.rise+GEMSET.peak):.5);
    for(let j=0;j<4;j++){const j2=(j+1)%4,mid=[0,1,2].map(k=>(top[j][k]+top[j2][k])/2),out=mid.map((c,k)=>k===ax?0:c-.5);
      put([top[j],top[j2],cen],f.d,[UVQ[j],UVQ[j2],[.5,.5]]);   /* a facet of the cut stone */
      put([low[j],low[j2],top[j2],top[j]],out,EU)}})}            /* the little side wall where the stone stands proud of the gold */
function gemBlock(a,gold,x,y,z,vis){bevelBlock(gold,x,y,z,GEMSET.frame,vis);gemPlate(a,x,y,z,vis)}
/* ---------- gem cuts the child unlocks, and jewelled gold treasure (27 Nov 2026, Joel chose from docs/rock-world/gem-looks-2.html:
   "I actually love the sparkles, brilliant cut, inner fire, rainbow glint ... the jeweled gold could be another option") ---------- */
function poly(a,pts,want,uv,colr){const p0=pts[0],p1=pts[1],p2=pts[2],u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(c=>c/l);
  if(n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0){pts=pts.slice().reverse();uv=uv.slice().reverse();n=n.map(c=>-c)}
  const b=a.p.length/3;pts.forEach((q,j)=>{a.p.push(q[0],q[1],q[2]);a.n.push(n[0],n[1],n[2]);a.u.push(uv[j][0],uv[j][1]);if(a.c)a.c.push(colr?colr.r:1,colr?colr.g:1,colr?colr.b:1)});
  if(pts.length===4)a.i.push(b,b+1,b+2,b,b+2,b+3);else a.i.push(b,b+1,b+2)}
function faceAt(x,y,z,f){const ax=f.d[0]?0:f.d[1]?1:2,s=f.d[ax],base=s>0?1:0,oth=[0,1,2].filter(k=>k!==ax),o=[x,y,z];return(u,v,h)=>{const q=[0,0,0];q[ax]=base+s*h;q[oth[0]]=u;q[oth[1]]=v;return[q[0]+o[0],q[1]+o[1],q[2]+o[2]]}}
const BRIL={rise:.03,ring:.07,peak:.15,rin:.2},TONE=[1.6,.68,.5,1.15,.85,.48].map(v=>new THREE.Color(v,v,v));   /* visual round 7: more contrast between facets, so the cut shows from afar */
function brilliantPlate(a,x,y,z,vis){const lo=GEMSET.rim,hw=.5-lo,E=.1,EU=[[E,E],[E,E],[E,E],[E,E]];
  FACES.forEach((f,i)=>{if(!vis[i])return;const P=faceAt(x,y,z,f),ax=f.d[0]?0:f.d[1]?1:2,oth=[0,1,2].filter(k=>k!==ax);const out=[],inn=[];
    for(let k=0;k<8;k++){const a1=Math.PI*1.25+k*Math.PI/4,ca=Math.cos(a1),sa=Math.sin(a1),m=Math.max(Math.abs(ca),Math.abs(sa));out.push([.5+ca/m*hw,.5+sa/m*hw]);const a2=a1+Math.PI/8;inn.push([.5+Math.cos(a2)*BRIL.rin,.5+Math.sin(a2)*BRIL.rin])}
    const O=out.map(q=>P(q[0],q[1],BRIL.rise)),I=inn.map(q=>P(q[0],q[1],BRIL.rise+BRIL.ring)),C=P(.5,.5,BRIL.rise+BRIL.peak);
    for(let k=0;k<8;k++){const k1=(k+1)%8,km=(k+7)%8,ev=k%2===0;poly(a,[C,I[k],I[k1]],f.d,[[.5,.5],inn[k],inn[k1]],TONE[ev?0:1]);poly(a,[O[k],O[k1],I[k]],f.d,[out[k],out[k1],inn[k]],TONE[ev?2:3]);poly(a,[I[km],O[k],I[k]],f.d,[inn[km],out[k],inn[k]],TONE[ev?3:4])}
    for(let j=0;j<4;j++){const c0=out[j*2],c1=out[(j*2+2)%8],w2=[0,0,0];w2[oth[0]]=(c0[0]+c1[0])/2-.5;w2[oth[1]]=(c0[1]+c1[1])/2-.5;poly(a,[P(c0[0],c0[1],0),P(c1[0],c1[1],0),P(c1[0],c1[1],BRIL.rise),P(c0[0],c0[1],BRIL.rise)],w2,EU,TONE[5])}})}
function stud(a,P,u,v,b,t,h0,h1,want,colr){const F=[[-1,-1],[1,-1],[1,1],[-1,1]],B=F.map(q=>P(u+q[0]*b,v+q[1]*b,h0)),T=F.map(q=>P(u+q[0]*t,v+q[1]*t,h1)),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<4;j++){const j2=(j+1)%4,mid=[0,1,2].map(i=>(B[j][i]+B[j2][i]+T[j][i]+T[j2][i])/4),cen=P(u,v,h0);poly(a,[B[j],B[j2],T[j2],T[j]],[mid[0]-cen[0],mid[1]-cen[1],mid[2]-cen[2]],uv,colr)}poly(a,T,want,uv,colr)}
const _v3=new THREE.Vector3(),_nm3=new THREE.Matrix3(),_q4=new THREE.Quaternion(),_e4=new THREE.Euler(),BOXG={};
const boxG=(w0,h,d)=>BOXG[w0+'/'+h+'/'+d]||(BOXG[w0+'/'+h+'/'+d]=new THREE.BoxGeometry(w0,h,d));
const MX=(x,y,z,rx,ry,rz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q4.setFromEuler(_e4.set(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1));
function addGeo(a,geo,m,colr){const P=geo.attributes.position,N=geo.attributes.normal,UV=geo.attributes.uv,b=a.p.length/3;_nm3.getNormalMatrix(m);
  for(let i=0;i<P.count;i++){_v3.fromBufferAttribute(P,i).applyMatrix4(m);a.p.push(_v3.x,_v3.y,_v3.z);_v3.fromBufferAttribute(N,i).applyMatrix3(_nm3).normalize();a.n.push(_v3.x,_v3.y,_v3.z);a.u.push(UV?UV.getX(i):0,UV?UV.getY(i):0);if(a.c){const cc=typeof colr==='function'?colr(_v3):colr||WHITE3;a.c.push(cc.r,cc.g,cc.b)}}
  for(let i=0;i<geo.index.count;i++)a.i.push(b+geo.index.getX(i))}
const WHITE3=new THREE.Color(1,1,1);
function brilTex(base){const sz=32,cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d');
  for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){const r=Math.hypot(x-15.5,y-15.5);let n=(rnd()-.5)*10+(15-r)*1.8+(30-(x+y))*.5;if(x<2||y<2||x>sz-3||y>sz-3)n=-50;else if(x<3||y<3)n+=30;if(Math.abs(x-y+5)<1.1&&x>5&&x<14)n+=55;
    g.fillStyle='rgb('+cl(base[0]+n)+','+cl(base[1]+n)+','+cl(base[2]+n)+')';g.fillRect(x,y,1,1)}const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t}
function glassTex(){const sz=16,cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d');
  for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){let n=215+(rnd()-.5)*14;if(x===0||y===0)n=255;if(x===sz-1||y===sz-1)n-=50;if(Math.abs(x-y+4)<1&&x>2&&x<9)n=255;g.fillStyle='rgb('+cl(n)+','+cl(n)+','+cl(n)+')';g.fillRect(x,y,1,1)}
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t}
const starTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.globalCompositeOperation='lighter';
  const gr=g.createRadialGradient(32,32,0,32,32,14);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const ray=(a,len,w0,al)=>{g.save();g.translate(32,32);g.rotate(a);const lg=g.createLinearGradient(0,0,len,0);lg.addColorStop(0,'rgba(255,255,255,'+al+')');lg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=lg;g.beginPath();g.moveTo(0,-w0);g.lineTo(len,0);g.lineTo(0,w0);g.closePath();g.fill();g.restore()};
  for(let i=0;i<4;i++)ray(i*Math.PI/2,31,3.2,1);for(let i=0;i<4;i++)ray(Math.PI/4+i*Math.PI/2,15,2,.8);return new THREE.CanvasTexture(c)})();
const UT={value:0};
function lmark(m){m.userData.lin=1;for(const k of ['map']){const t=m[k];if(t){t.encoding=THREE.sRGBEncoding;t.needsUpdate=true}}SHARED.add(m);if(m.map)SHARED.add(m.map);return m}   /* colours given already in true colour */
function facetShader(m,rainbow){m.vertexColors=true;m.onBeforeCompile=sh=>{sh.uniforms.uT=UT;sh.fragmentShader='uniform float uT;\n'+sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;');
  if(rainbow)sh.fragmentShader=sh.fragmentShader.replace('#include <envmap_fragment>','#include <envmap_fragment>\n vec3 vdir=normalize(vViewPosition);float nv=clamp(abs(dot(normal,vdir)),0.,1.);float hh=fract(nv*1.8+normal.x*.55-normal.y*.35+uT*.04);vec3 rb=clamp(abs(mod(hh*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);outgoingLight=mix(outgoingLight,outgoingLight*.7+rb*.7,.08+.27*pow(1.-nv,1.2));')};
  m.customProgramCacheKey=()=>rainbow?'rw-rainbow':'rw-facets';return m}
const linRGB=c=>col('rgb('+c.map(v=>cl(v)).join(',')+')');
const CUTM={};function cutGemMat(look,f){const id=look+f;if(CUTM[id])return CUTM[id];const c=GEMRGB[f]||GEMRGB.l;let m;
  if(look==='bril')m=facetShader(shiny(brilTex(c),{emissive:linRGB(c),emissiveIntensity:.32,specular:new THREE.Color(2.2,2.2,2.2),shininess:120,reflectivity:.12,transparent:true,opacity:.96}));
  else if(look==='rain')m=facetShader(shiny(brilTex(c),{emissive:linRGB(c),emissiveIntensity:.18,specular:new THREE.Color(1.6,1.6,1.6),shininess:140,reflectivity:.1,transparent:true,opacity:.96}),true);
  else m=shiny(glassTex(),{color:linRGB(c),emissive:linRGB(c),emissiveIntensity:.35,specular:new THREE.Color(1.6,1.6,1.6),shininess:160,reflectivity:.2,transparent:true,opacity:.66,depthWrite:false});
  return CUTM[id]=lmark(m)}
const coreMat=lmark(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
const studMat=(()=>{const m=new THREE.MeshPhongMaterial({vertexColors:true,emissive:0xffffff,emissiveIntensity:.32,specular:0xffffff,shininess:170,envMap:skyEnv,combine:THREE.MixOperation,reflectivity:.12});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;')};m.customProgramCacheKey=()=>'rw-studs';return lmark(m)})();
function gemCut(){return S&&S.ui&&S.ui.gemCut&&R.cutsOpen(S).includes(S.ui.gemCut)?S.ui.gemCut:'set'}
const STUDK=['l','p','k','j','f','t','b','e','r'];
function jewelGold(buf,x,y,z,vis){const g=buf.G||(buf.G={b:{t:'G'},cut:false,p:[],n:[],u:[],i:[]}),st=buf['~studs']||(buf['~studs']={studs:1,p:[],n:[],u:[],i:[],c:[]});let ci=(x*3+z*5+y*7)%9;
  bevelBlock(g,x,y,z,.08,vis);FACES.forEach((f,i)=>{if(!vis[i]||f.d[1]<0)return;const P=faceAt(x,y,z,f);[[.5,.5,.16],[.22,.22,.06],[.78,.22,.06],[.22,.78,.06],[.78,.78,.06]].forEach(([u,v,b],j)=>{const k=STUDK[ci++%9];
    stud(g,P,u,v,b+.035,b+.02,0,.025,f.d);stud(st,P,u,v,b,j?b*.5:b*.22,.025,.025+b*(j?.8:1.1),f.d,linRGB(GEMRGB[k]))})})}
function fireGem(buf,a,g,x,y,z,vis,f,edges){bevelBlock(a,x,y,z,.1,vis,.07,.1);const core=buf['~core']||(buf['~core']={core:1,p:[],n:[],u:[],i:[],c:[]});
  for(let A=0;A<3;A++)for(const u of [0,1])for(const v of [0,1]){const q=[x,y,z],B=(A+1)%3,C=(A+2)%3;q[A]+=.5;q[B]+=u;q[C]+=v;const id=A+':'+q.join(',');if(edges.has(id))continue;edges.add(id);const sz=[.06,.06,.06];sz[A]=1.06;addGeo(g,boxG(...sz),MX(q[0],q[1],q[2]))}
  const cc=GEMRGB[f]||GEMRGB.l,hot=linRGB(cc.map(v=>v+(255-v)*.22));addGeo(core,boxG(.5,.5,.5),MX(x+.5,y+.5,z+.5,.62,.79,0),n=>hot.clone().multiplyScalar(.4+.25*Math.max(0,n.y)));addGeo(core,boxG(.76,.76,.76),MX(x+.5,y+.5,z+.5),linRGB(cc).multiplyScalar(.22))}   /* visual round 7: softer cores keep the colour */
const SHAREDGEO=new Set(),BEVGEO={};
function gemGeos(){if(BEVGEO.gem)return BEVGEO.gem;const mk=fill=>{const a={p:[],n:[],u:[],i:[]};fill(a);const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));g.setIndex(a.i);SHAREDGEO.add(g);return g};
  return BEVGEO.gem=[mk(a=>bevelBlock(a,-.5,-.5,-.5,GEMSET.frame,[1,1,1,1,1,1])),mk(a=>gemPlate(a,-.5,-.5,-.5,[1,1,1,1,1,1]))]}
function gemMesh(b,stoneMat){const[gg,sg]=gemGeos(),m=new THREE.Group(),rim=new THREE.Mesh(gg,stoneMat&&stoneMat.userData.burnt?stoneMat:matFor({t:'G'})),st=new THREE.Mesh(sg,stoneMat||matFor(b));m.add(rim,st);return m}
/* play round 7: a gem or jewelled gold that moves (pops in, leans, falls) keeps the chosen cut. Built at its own spot, then centred in a group */
function bufGeo(a){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));
  g.setIndex(a.i);if(a.c&&a.c.length===a.p.length)g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));return g}
function cutSolo(b,x,y,z){const gc=gemCut();if(b.t==='M'&&gc==='set')return gemMesh(b);
  const buf={},vis=[1,1,1,1,1,1],a=buf.main={b,cut:false,p:[],n:[],u:[],i:[]};
  if(b.t==='M'){const g=buf.G={b:{t:'G'},cut:false,p:[],n:[],u:[],i:[]};if(gc==='fire')fireGem(buf,a,g,x,y,z,vis,b.f,new Set());else{a.c=[];bevelBlock(g,x,y,z,GEMSET.frame,vis);brilliantPlate(a,x,y,z,vis)}}
  else jewelGold(buf,x,y,z,vis);
  const grp=new THREE.Group();for(const id in buf){const q=buf[id];if(!q.i.length)continue;
    const me=new THREE.Mesh(bufGeo(q),q.core?coreMat:q.studs?studMat:q.b.t==='M'?cutGemMat(gc,b.f||'l'):matFor(q.b));me.position.set(-x-.5,-y-.5,-z-.5);if(q.core)me.renderOrder=3;else if(gc==='fire'&&q.b.t==='M')me.renderOrder=2;grp.add(me)}
  return grp}
function bevelGeo(e,pk,eu){const id=e+'/'+(pk||0)+'/'+(eu||0);if(BEVGEO[id])return BEVGEO[id];const a={p:[],n:[],u:[],i:[]};bevelBlock(a,-.5,-.5,-.5,e,[1,1,1,1,1,1],pk,eu);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));g.setIndex(a.i);SHAREDGEO.add(g);return BEVGEO[id]=g}
/* soft shadows on the ground under blocks (one merged mesh) */
const shadowMat=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),gr=g.createRadialGradient(16,16,4,16,16,16);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})(),
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});SHARED.add(shadowMat);
const bShadow=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),shadowMat);bShadow.rotation.x=-Math.PI/2;bShadow.renderOrder=1;world.add(bShadow);   /* the builder's soft shadow */
let cutY=null,cutC=[0,0];   /* from above, while the builder stands under a roof, everything from his head up is drawn see-through */
function roofOver(){if(fp)return null;if(focusCut){if(performance.now()>focusCut.until)focusCut=null;else for(let y=focusCut.y+1;y<TOP;y++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(S.b[K(focusCut.x+dx,y,focusCut.z+dz)])return Math.max(1,focusCut.y+1)}const x=Math.floor(S.ui.bx),z=Math.floor(S.ui.bz);for(let y=lvl+2;y<TOP;y++)if(S.b[K(x,y,z)])return lvl+2;return null}
const MATCUT={};function cutMat(b){const id=matId(b);if(MATCUT[id])return MATCUT[id];const m=matFor(b).clone();m.transparent=true;m.opacity=.38;m.depthWrite=false;SHARED.add(m);return MATCUT[id]=m}
let TOP=1,WOB={};   /* how high anything stands, and the thin towers that wobble (30 Dec 2026) */
function rebuild(){clearDraw();RISK=R.fallSets(S);TOP=R.topY(S)+1;WOB=R.wobbly(S).all;hayN=0;for(const k in S.b)if(S.b[k].t==='H')hayN++;cutY=roofOver();cutC=focusCut?[focusCut.x+.5,focusCut.z+.5]:[S.ui.bx,S.ui.bz];
  const SWAY=new Set(Object.keys(RISK.fire).concat(Object.keys(RISK.storm)).filter(k=>S.b[k]).sort((p,q)=>U(q)[1]-U(p)[1]).slice(0,6));Object.keys(WOB).sort((p,q)=>U(q)[1]-U(p)[1]).slice(0,10).forEach(k=>SWAY.add(k));   /* play round 7: 6, not 10 */   /* heart round 2 (speed): at most 10 blocks sway on their own; the rest stay merged (the 🔦 lamp still shows them all) */
  const isSolo=k=>{const b=S.b[k];return !R.CUBE[b.t]||!!b.pr||b.pf!=null||SWAY.has(k)||pops.has(k)};
  const buf={},gc=gemCut(),fireEdges=new Set();
  for(const k in S.b){const b=viewB(k);if(hidden.has(k))continue;if(isSolo(k)){soloMesh(k);continue}
    const[x,y,z]=U(k),cut=cutY!=null&&y>=cutY&&b.t!=='H'&&Math.abs(x+.5-cutC[0])<4.6&&Math.abs(z+.5-cutC[1])<4.6,id=matId(b)+(cut?'~':'');   /* 29 Nov 2026 (Joel: "sometimes ... it's disappeared"): only the roof right over him, never the whole house */const a=buf[id]||(buf[id]={b,cut,p:[],n:[],u:[],i:[]});
    const vis=FACES.map(f=>{const nk=K(x+f.d[0],y+f.d[1],z+f.d[2]),n=S.b[nk];return !(n&&R.CUBE[n.t]&&!isSolo(nk)&&!hidden.has(nk))});
    if(b.t==='M'){const gid='G'+(cut?'~':''),g=buf[gid]||(buf[gid]={b:{t:'G'},cut,p:[],n:[],u:[],i:[]});
      if(cut||gc==='set')gemBlock(a,g,x,y,z,vis);else if(gc==='fire')fireGem(buf,a,g,x,y,z,vis,b.f,fireEdges);else{if(!a.c)a.c=[];bevelBlock(g,x,y,z,GEMSET.frame,vis);brilliantPlate(a,x,y,z,vis)}}
    else if(b.t==='X'&&!cut)jewelGold(buf,x,y,z,vis)
    else bevelBlock(a,x,y,z,BEV[b.t]||0,vis,PEAK[b.t],EDGEU[b.t])}
  for(const id in buf){const a=buf[id];if(!a.i.length)continue;const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));
    g.setIndex(a.p.length/3>65000?new THREE.Uint32BufferAttribute(a.i,1):new THREE.Uint16BufferAttribute(a.i,1));if(a.c&&a.c.length===a.p.length)g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));
    const mat=a.core?coreMat:a.studs?studMat:(!a.cut&&a.b.t==='M'&&gc!=='set')?cutGemMat(gc,a.b.f||'l'):a.cut?cutMat(a.b):matFor(a.b);
    const m=new THREE.Mesh(g,mat);m.userData.merged=true;world.add(m);merged.push(m);if(a.core)m.renderOrder=3;else if(!a.cut&&!a.studs){pickables.push(m);if(gc==='fire'&&a.b.t==='M')m.renderOrder=2}else if(a.cut)m.renderOrder=2;else pickables.push(m)}
  const sp=[],si=[],su=[];for(const k in S.b){if(hidden.has(k))continue;const[x,y,z]=U(k);if(y!==0)continue;const b0=sp.length/3;sp.push(x-.45,.012,z+1.45, x+1.45,.012,z+1.45, x+1.45,.012,z-.45, x-.45,.012,z-.45);su.push(0,0,1,0,1,1,0,1);si.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}
  if(si.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));g.setIndex(si);const m=new THREE.Mesh(g,shadowMat);m.renderOrder=1;world.add(m);merged.push(m)}
  drawSlime();
  if(lamp)drawLamp();
  flyKeys=Object.keys(S.b).filter(k=>S.b[k].t==='H'&&!S.b[k].so&&!hidden.has(k)).sort((a,b)=>(S.b[b].m==='chaff')-(S.b[a].m==='chaff')).slice(0,6);setFlies();   /* chaff first: flies buzz round it (Joel 27 Nov) */
  drawGhost();want()}
/* slime leaking (27 Nov 2026, Joel: "like it's kind of leaking out on to the other blocks ... muck slime around, and it'll start to
   spread"): a piece with no sorry to Jesus drips green-brown slime onto the open faces of the good blocks touching it, a little
   further each day it waits (a picture of Hebrews 12:15; the rules then spread the mould for real). Sorry to Jesus stops it.
   All of it is one merged mesh (one draw job). */
const slimeMat=new THREE.MeshLambertMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.clearRect(0,0,32,32);
  let sd=11;const r=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
  for(let x=0;x<32;x++){const top=12+Math.sin(x*.55)*4+r()*3;for(let y=0;y<top;y++){const n=r()*34;g.fillStyle='rgba('+(78+n|0)+','+(112+n|0)+','+(30+n*.5|0)+','+(.97-y*.012)+')';g.fillRect(x,y,1,1)}}
  for(let i=0;i<9;i++){const x=1+r()*29|0,len=10+r()*18,w=2+(r()*2|0);g.fillStyle='rgba(84,120,34,.95)';g.fillRect(x,8,w,len);g.beginPath();g.arc(x+w/2,8+len,w*.75+.8,0,7);g.fill();g.fillStyle='rgba(190,230,110,.8)';g.fillRect(x,6,1,2)}
  for(let i=0;i<6;i++){g.fillStyle='rgba(50,40,20,.8)';g.fillRect(r()*32|0,r()*8|0,1,1)}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t})(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
SHARED.add(slimeMat);SHARED.add(slimeMat.map);
function drawSlime(){const p=[],n=[],u=[],ix=[];
  const good=k=>{const o=S.b[k];return o&&o.t!=='H'&&R.CUBE[o.t]&&!hidden.has(k)};
  for(const k in S.b){const b=S.b[k];if(b.t!=='H'||b.so||hidden.has(k))continue;const[x,y,z]=U(k),age=Math.max(0,S.day-(b.d||S.day)),L=Math.min(.95,.5+age*.22+(b.m==='chaff'?.12:0));
    [[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].forEach(d=>{const nx=x+d[0],ny=y+d[1],nz=z+d[2],nk=K(nx,ny,nz);if(!good(nk))return;
      const A=d[1]?1:d[0]?0:2,sg=-(d[0]+d[1]+d[2]);   /* the side of the neighbour that touches the slimy piece */
      FACES.forEach(f=>{const fa=f.d[0]?0:f.d[1]?1:2;if(fa===A)return;if(S.b[K(nx+f.d[0],ny+f.d[1],nz+f.d[2])])return;if(f.d[1]===-1)return;   /* open faces only, never underneath */
        const b0=p.length/3;f.v.forEach(v=>{const q=v.slice(),edge=sg>0?1:0;const atEdge=q[A]===edge;if(!atEdge)q[A]=sg>0?1-L:L;
          p.push(nx+q[0]+f.d[0]*.004,ny+q[1]+f.d[1]*.004,nz+q[2]+f.d[2]*.004);n.push(f.d[0],f.d[1],f.d[2]);const ua=[0,1,2].find(a=>a!==A&&a!==fa);u.push(v[ua],atEdge?1:0)});
        ix.push(b0,b0+1,b0+2,b0,b0+2,b0+3)})})}
  if(!ix.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,slimeMat);m.renderOrder=2;world.add(m);merged.push(m)}
/* flies buzz round any piece with no sorry to Jesus yet (two each, at most eight) */
let flyKeys=[];const flies=[];const FLYBODY=new THREE.BoxGeometry(.06,.05,.08),FLYWING=new THREE.PlaneGeometry(.07,.04),flyMat=new THREE.MeshBasicMaterial({color:0x14110e}),wingMat=new THREE.MeshBasicMaterial({color:0xdce4ec,transparent:true,opacity:.6,side:THREE.DoubleSide});
/* heart round 2 (speed): all the flies are 2 instanced meshes (bodies, wings) instead of 3 meshes each */
const flyBodies=new THREE.InstancedMesh(FLYBODY,flyMat,14),flyWings=new THREE.InstancedMesh(FLYWING,wingMat,28),flyP=new THREE.Object3D(),flyW=new THREE.Object3D();flyP.add(flyW);
flyBodies.frustumCulled=flyWings.frustumCulled=false;flyBodies.count=flyWings.count=0;world.add(flyBodies,flyWings);
function setFlies(){const n=Math.min(14,flyKeys.reduce((a,k)=>a+(S.b[k]&&S.b[k].m==='chaff'?3:2),0));flies.length=0;{let i=0;for(const k of flyKeys){const c=S.b[k]&&S.b[k].m==='chaff'?3:2;for(let j=0;j<c&&i<n;j++,i++)flies.push({k,ph:i*1.7})}};flyBodies.count=n;flyWings.count=n*2;flyBodies.visible=flyWings.visible=n>0&&!fp}
function flyStep(T){if(!flies.length||!flyBodies.visible)return;flies.forEach((u,i)=>{const[x,y,z]=U(u.k),a=T*(2.4+(i%3)*.5)+u.ph,r=.75+(i%2)*.2;
  flyP.position.set(x+.5+Math.cos(a)*r+Math.sin(a*2.7)*.1,y+.7+Math.sin(a*1.9)*.25,z+.5+Math.sin(a)*r);flyP.rotation.set(0,-a,0);flyP.updateMatrixWorld(true);flyBodies.setMatrixAt(i,flyP.matrixWorld);
  const fl=Math.sin(T*80+u.ph)*.9;[[.04,fl],[-.04,-fl]].forEach(([wx,wr],j)=>{flyW.position.set(wx,.03,0);flyW.rotation.set(0,0,wr);flyW.updateMatrixWorld(true);flyWings.setMatrixAt(i*2+j,flyW.matrixWorld)})});
  flyBodies.instanceMatrix.needsUpdate=flyWings.instanceMatrix.needsUpdate=true}
/* 🔦 the lamp check (28 Nov 2026): every weak piece and every block the fire would bring down glows red, so the child can
   get ready before fire night: say sorry, get better, prop it up, or move good blocks off it. */
let lamp=false;const lampMat=new THREE.MeshBasicMaterial({color:0xe0102a,transparent:true,opacity:.55,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.6)';g.fillRect(0,0,32,32);g.fillStyle='#fff';for(let i=-32;i<64;i+=10){g.beginPath();g.moveTo(i,0);g.lineTo(i+5,0);g.lineTo(i+37,32);g.lineTo(i+32,32);g.fill()}g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(2,2,28,28);return new THREE.CanvasTexture(c)})()});   /* heart round 1: red you can see on gold (no longer added light) */SHARED.add(lampMat);const lampMatD=lampMat.clone();lampMatD.color.set(0xffa21a);lampMatD.opacity=.7;SHARED.add(lampMatD);
function drawLamp(){const keys=new Set(Object.keys(RISK.fire).filter(k=>S.b[k]&&S.b[k].t!=='d'));for(const k in S.b)if(S.b[k].t==='H'&&!S.b[k].pr&&!R.held(S.b[k])&&!hidden.has(k))keys.add(k);
  const dg=new Set([...keys].filter(k=>R.weakState(S,k)==='danger'||(S.b[k]&&S.b[k].pf!=null)));   /* heart round 4: in danger shows amber, the rest red */
  [[[...keys].filter(k=>!dg.has(k)),lampMat],[[...dg],lampMatD]].forEach(([ks,mat])=>{const p=[],n=[],ix=[];ks.forEach(k=>{const[x,y,z]=U(k),e=.05;FACES.forEach(f=>{const b0=p.length/3;f.v.forEach(v=>{p.push(x-e+v[0]*(1+2*e),y-e+v[1]*(1+2*e),z-e+v[2]*(1+2*e));n.push(...f.d)});ix.push(b0,b0+1,b0+2,b0,b0+2,b0+3)})});
  if(!ix.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);
  const m=new THREE.Mesh(g,mat);m.renderOrder=4;world.add(m);merged.push(m)})}

/* ---------- walking: the builder can't walk through walls, walks through doors, steps up one block ---------- */
function standable(x,y,z){if(y<0||y>=R.CONFIG.maxY)return false;
  if(y===0){const g=R.onPlot(S,x,z);if(!g||g==='locked')return false}
  else{const b=S.b[K(x,y-1,z)];if(!b||!R.SOLID[b.t]||b.t==='D'||b.t==='d')return false}
  for(const h of [y,y+1]){const c=S.b[K(x,h,z)];if(c&&c.t!=='D'&&c.t!=='d')return false}
  return true}
let lvl=0;   /* the level the builder stands on (whole blocks); S.ui.by eases towards it */
function bCell(){return[Math.floor(S.ui.bx),lvl,Math.floor(S.ui.bz)]}
/* breadth-first search over the cells a builder can stand in; returns the path to the reachable cell nearest the goal */
function pathTo(gx,gy,gz,from){const st=from||bCell(),sk=K(st[0],st[1],st[2]);const par={},q=[st];par[sk]=null;let best=st,bd=1e9;
  const score=c=>Math.abs(c[0]-gx)+Math.abs(c[2]-gz)+Math.abs(c[1]-gy)*.6;
  while(q.length){const c=q.shift(),s=score(c);if(s<bd){bd=s;best=c}if(s===0)break;
    for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=c[0]+d[0],nz=c[2]+d[1];
      for(let di=0;di<c[1]+2;di++){const dy=di<2?di:1-di;const ny=c[1]+dy;if(!standable(nx,ny,nz))continue;
        if(dy<0){let clear=true;for(let h=ny+2;h<=c[1]+1;h++){const o=S.b[K(nx,h,nz)];if(o&&o.t!=='D'&&o.t!=='d')clear=false}if(!clear)continue}   /* stepping down: the whole drop must be open */
        if(dy===1&&S.b[K(c[0],c[1]+2,c[2])])continue;   /* head room to step up */
        const nk=K(nx,ny,nz);if(!(nk in par)){par[nk]=K(c[0],c[1],c[2]);q.push([nx,ny,nz])}break}}}
  const path=[];let k=K(best[0],best[1],best[2]);while(k){path.unshift(U(k));k=par[k]}return path.slice(1)}
let walkPath=[];
function walkTo(x,y,z){const mid=walkPath.length?walkPath[0]:null;walkPath=pathTo(x,y,z,mid);if(mid)walkPath.unshift(mid);want()}
/* climbing over: when walls are in the way, he hops to the nearest standing spot within reach of the target */
function hopNear(x,y,z){let best=null,bd=1e9;for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++)for(let yy=Math.max(0,y-3);yy<=Math.min(R.CONFIG.maxY-2,y+1);yy++){
    const cx=x+dx,cz=z+dz;if(!standable(cx,yy,cz))continue;if(Math.hypot(cx+.5-x-.5,cz+.5-z-.5)>REACH-.5)continue;if(Math.hypot(cx+.5-S.ui.bx,cz+.5-S.ui.bz)>3.5||yy-lvl>3)continue;   /* a hop is short: over a wall, not across the plot */if(cx===x&&cz===z&&(yy===y||yy+1===y))continue;
    const d=Math.hypot(cx+.5-S.ui.bx,cz+.5-S.ui.bz)+Math.abs(yy-lvl)*.5;if(d<bd){bd=d;best=[cx,yy,cz]}}
  if(!best)return false;S.ui.bx=best[0]+.5;S.ui.bz=best[2]+.5;lvl=best[1];S.ui.by=best[1]+.9;sayBubble('🧗 Up and over!',1.2);want();return true}
function unstick(){const c=bCell();if(standable(c[0],c[1],c[2]))return;
  for(let r=0;r<20;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
    for(let y=0;y<=TOP+1;y++)if(standable(c[0]+dx,y,c[2]+dz)){S.ui.bx=c[0]+dx+.5;S.ui.by=y;lvl=y;S.ui.bz=c[2]+dz+.5;walkPath=[];return}}}
/* the round stick (Minecraft-style): push to walk, bump into walls, hop up one block, drop down off a ledge */
const solidAt=(x,y,z)=>{const o=S.b[K(x,y,z)];return !!o&&o.t!=='D'&&o.t!=='d'};
function levelAt(x,z,cx,cz){const y=lvl;if(standable(x,y,z))return y;
  if(standable(x,y+1,z)&&!solidAt(cx,y+2,cz))return y+1;
  for(let d=1;d<=y;d++){const ny=y-d;if(!standable(x,ny,z))continue;let clear=true;for(let h=ny+2;h<=y+1;h++)if(solidAt(x,h,z))clear=false;if(clear)return ny;break}
  return null}
/* 29 Nov 2026 (Joel: "it looks like the farmer partially goes through a wall"): he is as wide as he looks, so his front edge and both
   shoulders are checked, not just his middle; he stops about a third of a block from any wall */
const BODY=.36,SHOULDER=.27;
function tryMove(dx,dz){const nx=S.ui.bx+dx,nz=S.ui.bz+dz,cx=Math.floor(S.ui.bx),cz=Math.floor(S.ui.bz);
  for(const o of [0,-SHOULDER,SHOULDER]){const px=Math.floor(dx?nx+Math.sign(dx)*BODY:S.ui.bx+o),pz=Math.floor(dz?nz+Math.sign(dz)*BODY:S.ui.bz+o);
    if((px!==cx||pz!==cz)&&levelAt(px,pz,cx,cz)==null)return false}
  const tx=Math.floor(nx),tz=Math.floor(nz);if(tx!==cx||tz!==cz){const l=levelAt(tx,tz,cx,cz);if(l==null)return false;lvl=l}
  S.ui.bx=nx;S.ui.bz=nz;return true}
const joy={x:0,y:0,id:null};
(function(){const st=$('stick'),kn=$('knob');
  const set=e=>{const r=st.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy),R0=46;if(m>R0){dx*=R0/m;dy*=R0/m}
    kn.style.transform='translate('+dx+'px,'+dy+'px)';joy.x=dx/R0;joy.y=dy/R0;want()};
  st.addEventListener('pointerdown',e=>{if(busyModal())return;st.setPointerCapture(e.pointerId);joy.id=e.pointerId;walkPath=[];pending=null;set(e)});
  st.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)set(e)});
  const end=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;kn.style.transform='';save()};
  st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end)})();
function joyMove(dt){const m0=Math.hypot(joy.x,joy.y);if(m0<.15)return false;
  let fx,fz;if(fp){fx=Math.sin(fyaw);fz=Math.cos(fyaw)}else{fx=-Math.sin(yaw);fz=-Math.cos(yaw)}
  const f=-joy.y,r=joy.x;let vx=fx*f-fz*r,vz=fz*f+fx*r;const m=Math.hypot(vx,vz)||1;const sp=dt*4.2*Math.min(1,m0);
  face.x=vx/m;face.z=vz/m;const ox=S.ui.bx,oz=S.ui.bz;tryMove(vx/m*sp,0);tryMove(0,vz/m*sp);stuckT=Math.hypot(S.ui.bx-ox,S.ui.bz-oz)>sp*.3?0:stuckT+dt;if(stuckT>.6&&m0>.6){stuckT=0;jump(true)}if(!fp)goalT.set(S.ui.bx,camY(S.ui.by),S.ui.bz);return true}
/* ⤴️ jump (29 Nov 2026, Joel: "a jump function might be helpful as well because sometimes he can get stuck"): a hop up onto the block in
   front (up to 2 high, if there is room for his head), or a little hop on the spot. Pushing the stick into a wall for a moment hops too. */
const face={x:0,z:1};let stuckT=0,jumpA=null;
function jump(auto){if(jumpA||act)return false;if(Math.hypot(face.x,face.z)<.1){face.x=-Math.sin(yaw);face.z=-Math.cos(yaw)}
  const cx=Math.floor(S.ui.bx),cz=Math.floor(S.ui.bz),fx=Math.abs(face.x)>=Math.abs(face.z)?Math.sign(face.x):0,fz=fx?0:Math.sign(face.z),ax=cx+fx,az=cz+fz;let to=null;
  for(const up of [1,2]){const y=lvl+up;let room=true;for(let h=lvl+2;h<=y+1;h++)if(solidAt(cx,h,cz))room=false;if(room&&standable(ax,y,az)){to=[ax,y,az];break}}
  if(!to&&auto)return false;walkPath=[];pending=null;jumpA={t:0,dur:to?.5:.38,x0:S.ui.bx,z0:S.ui.bz,y0:lvl,to};want();return true}
function jumpStep(dt){if(!jumpA)return false;const j=jumpA;j.t+=dt;const k=Math.min(1,j.t/j.dur),e=k*k*(3-2*k);
  if(j.to){S.ui.bx=j.x0+(j.to[0]+.5-j.x0)*e;S.ui.bz=j.z0+(j.to[2]+.5-j.z0)*e;S.ui.by=j.y0+(j.to[1]-j.y0)*e+Math.sin(k*Math.PI)*.7}else S.ui.by=j.y0+Math.sin(k*Math.PI)*.55;
  if(k>=1){if(j.to)lvl=j.to[1];S.ui.by=lvl;jumpA=null;unstick();save()}return true}
/* the builder does the building: within reach he swings his hammer; further away he walks over first */
const REACH=4.5;let pending=null;
function inReach(x,y,z){return Math.hypot(x+.5-S.ui.bx,z+.5-S.ui.bz)<=REACH&&y-lvl<=R.CONFIG.maxY-1&&y-lvl>=-3}   /* tall roofs are in reach (round 3) */

