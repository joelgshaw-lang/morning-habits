'use strict';
/* Rock World, part 5 of 9: camera, taps, the walk stick, drawing each frame, the building clock. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- camera and touch ---------- */
let yaw=.75,pitch=.85,dist=22,fyaw=Math.PI,fpitch=-.15;const tgt=new THREE.Vector3(MID,1,MID),goalT=new THREE.Vector3(MID,1,MID);
const FOV=40,tanH=Math.tan(FOV*Math.PI/360);
function viewH(){return canvas.clientHeight||window.innerHeight}
function niceDist(){return Math.max(9,Math.min(30,viewH()/(2*tanH*62)))}   /* a block about 62 px tall at the middle of the view (round 1: fewer 'come closer' taps) */
function blockPx(p){return viewH()/(2*camera.position.distanceTo(p)*Math.tan(camera.fov*Math.PI/360))}
/* 28 Dec 2026: the island grew: step back to see all of it for a few seconds, then come back to the builder (unless the child has moved the view) */
function landView(){if(fp)return;lookUp=false;focusCut=null;yawT=null;pitch=.95;dist=60;goalT.set((P-LAND)/2,1,MID);want();setTimeout(()=>{if(!fp&&dist===60&&!busyModal())focusOn(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz),true)},4500)}
/* 30 Dec 2026: no height limit, so the view climbs with the building; and it can go as far as the furthest open island */
function camY(y){return Math.max(1,(y||0)-3)}
function maxD(){return S&&R.isleOpen(S,'world')?90:60}
function camLim(m){const b=R.worldBox(S),q=R.nextIsle(S),far=S.unlocked&&q&&!R.isleNeeds(S,q.id)?q:null;return[Math.min(-2-LAND,b.x0-2)-m,Math.max(P+12,b.x1+2,far?far.x+12:0)+m,Math.min(-2-LAND,b.z0-2,0)-m,Math.max(P+2+LAND,b.z1+2)+m]}
function focusOn(p,near){const L=camLim(0);goalT.set(Math.max(L[0],Math.min(L[1],p.x)),camY(p.y),Math.max(L[2],Math.min(L[3],p.z)));if(near)dist=niceDist();want()}
$('insideBtn').onclick=()=>{fp=!fp;if(fp){fyaw=yaw+Math.PI;fpitch=-.12;say(w('insideHint'))}else{focusOn(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz));say(w('outsideHint'))}draw();drawScreen()};
/* 9 Dec 2026 (Joel: "sort out the navigation"): ⟲ ⟳ turn the view an eighth of the way round (smoothly), 🎯 Find me brings the
   camera back to the builder at the usual height and distance. Dragging one finger still turns the view too. */
let yawT=null,fyawT=null;
function turnView(dir){const a=dir*Math.PI/4;if(fp)fyawT=(fyawT??fyaw)+a;else{lookUp=false;yawT=(yawT??yaw)+a}want()}
/* the view pad sits just above the tray (which is taller upright or with many pieces), and the side buttons stop above the pad */
function placePad(){try{const tr=$('tray').getBoundingClientRect(),vp=$('viewPad');if(!tr.height)return;const b=Math.max(84,Math.round(innerHeight-tr.top+6));
  vp.style.bottom=b+'px';$('side').style.bottom=(b+vp.offsetHeight+8)+'px'}catch(e){}}
addEventListener('resize',placePad);try{new ResizeObserver(placePad).observe($('tray'))}catch(e){}setTimeout(placePad,0);
$('turnL').onclick=()=>turnView(-1);$('turnR').onclick=()=>turnView(1);
$('findMe').onclick=()=>{if(fp){fp=false;draw()}lookUp=false;focusCut=null;pitch=.85;dist=niceDist();goalT.set(S.ui.bx,camY(S.ui.by),S.ui.bz);want();
  queueAct({pose:'cheer',say:'👋 Here I am!',dur:1.2})};
$('zin').onclick=()=>{dist=Math.max(6,dist-4);want()};$('zout').onclick=()=>{dist=Math.min(maxD(),dist+4);want()};
const ptrs=new Map();let moved=0,pinch0=0,mid0=null,holdT=0,held=false;
function hold(cx,cy){if(busyModal()||(TOUCH&&touchOver))return;const h=hitAt(cx,cy);if(!h||!h.k)return;const b=S.b[h.k];if(!b||b.t==='P')return;held=true;if(b.t==='H'){fail('hay');return}pickUp(h.k)}   /* press and hold a block to pick it up (morning minute too, 15 Dec 2026) */
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===1){moved=0;held=false;clearTimeout(holdT);holdT=setTimeout(()=>{if(ptrs.size===1&&moved<10)hold(e.clientX,e.clientY)},600)}else clearTimeout(holdT);
  if(ptrs.size===2){const p=[...ptrs.values()];pinch0=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);mid0={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};moved=99}});
canvas.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptrs.size===2){const q=[...ptrs.values()],d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y),m={x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2};
    if(pinch0&&!fp)dist=Math.max(6,Math.min(maxD(),dist*pinch0/d));pinch0=d;
    if(mid0&&!fp){const s=dist*tanH*2/viewH(),mx=(m.x-mid0.x)*s,my=(m.y-mid0.y)*s;   /* two fingers slide the view */
      goalT.x-=Math.cos(yaw)*mx+Math.sin(yaw)*my;goalT.z-=-Math.sin(yaw)*mx+Math.cos(yaw)*my;{const L=camLim(2);goalT.x=Math.max(L[0],Math.min(L[1],goalT.x));goalT.z=Math.max(L[2],Math.min(L[3],goalT.z))}tgt.copy(goalT)}
    mid0=m;want();return}
  moved+=Math.abs(dx)+Math.abs(dy);if(moved<10)return;
  yawT=fyawT=null;if(fp){fyaw-=dx*.006;fpitch=Math.max(-1.2,Math.min(1.2,fpitch-dy*.005))}else{yaw-=dx*.008;pitch=Math.max(.2,Math.min(1.45,pitch+dy*.006))}want()});
function up(e){const had=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);clearTimeout(holdT);if(ptrs.size<2){pinch0=0;mid0=null}if(had&&ptrs.size===0&&moved<10&&!held&&e.type==='pointerup')safeTap(e.clientX,e.clientY)}
const safeTap=guard(function tapGuarded(x,y){tap(x,y)});
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
['gesturestart','gesturechange'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
canvas.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(6,Math.min(maxD(),dist+e.deltaY*.02));want()},{passive:false});
const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),nrm=new THREE.Vector3();
function hitAt(cx,cy){const r=canvas.getBoundingClientRect();v2.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(v2,camera);
  const hit=ray.intersectObjects(pickables,false).find(h=>!h.object.userData.ghost);if(!hit||hit.object.userData.ground)return hit?{hit}:null;
  nrm.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);const ax=Math.abs(nrm.x),ay=Math.abs(nrm.y),az=Math.abs(nrm.z);
  const n=ay>=ax&&ay>=az?[0,Math.sign(nrm.y),0]:ax>=az?[Math.sign(nrm.x),0,0]:[0,0,Math.sign(nrm.z)];
  const cell=hit.object.userData.merged?[Math.floor(hit.point.x-n[0]*.5),Math.floor(hit.point.y-n[1]*.5),Math.floor(hit.point.z-n[2]*.5)]:U(hit.object.userData.k);
  return{hit,n,cell,k:K(cell[0],cell[1],cell[2])}}
/* a block tapped inside an open room goes up to the roof row (on the wall top first), never floating at head height */
function roofSpot(out){
  if(ORDER.includes(tool)&&!R.FURN[tool]&&tool!=='D'&&tool!=='W'){const rm=R.house(S).room;   /* heart round 4: tapping inside a room with no roof yet lays a roof block, not a floor block */
      if(rm&&rm.cells.some(c=>c[0]===out[0]&&c[1]===out[2])){let up=null;for(let y=2;y<R.CONFIG.maxY;y++){if(!S.b[K(out[0],y,out[2])]&&R.canPlace(S,tool,out[0],y,out[2]).ok){up=[out[0],y,out[2]];break}if(!S.b[K(out[0],y,out[2])])break}
        if(!up){const o=out,c=[];for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)for(let y=2;y<4;y++){const q=[o[0]+dx,y,o[2]+dz];if(!S.b[K(...q)]&&S.b[K(q[0],y-1,q[2])]&&R.canPlace(S,tool,...q).ok)c.push(q)}   /* start the roof on the wall top nearest the tap */
          up=c.sort((p,q)=>(Math.hypot(p[0]-o[0],p[2]-o[2])+p[1])-(Math.hypot(q[0]-o[0],q[2]-o[2])+q[1]))[0]||null}
        if(up)out=up}}return out}
function tap(cx,cy){if(busyModal())return;const r=canvas.getBoundingClientRect();v2.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(v2,camera);
  const hits=ray.intersectObjects(pickables,false);let hit=hits[0];if(!hit)return;
  if(hit.object.userData.ghost&&!touchOver){nrm.copy(hit.face.normal);const a=[Math.abs(nrm.x),Math.abs(nrm.y),Math.abs(nrm.z)],n=a[1]>=a[0]&&a[1]>=a[2]?[0,Math.sign(nrm.y),0]:a[0]>=a[2]?[Math.sign(nrm.x),0,0]:[0,0,Math.sign(nrm.z)];
    const gx=Math.floor(hit.point.x-n[0]*.5),gz=Math.floor(hit.point.z-n[2]*.5);   /* hay anywhere in the column under the tapped blue square: the hay comes first */
    for(let y=Math.floor(hit.point.y-n[1]*.5);y>=0;y--){const b=S.b[K(gx,y,gz)];if(b&&b.t==='H'){hayModal(K(gx,y,gz),null);return}if(b)break}}
  let cell=null,out=null,k=null;
  if(hit.object.userData.ground){cell=null;out=[Math.floor(hit.point.x),0,Math.floor(hit.point.z)];
    if(bridgeTap(out[0],out[2]))return;
    {const no=R.isleOpen(S,'world')&&R.isleOf('world').no.some(n=>out[0]>=n.x&&out[0]<n.x+n.w&&out[2]>=n.z&&out[2]<n.z+n.d);if(no&&tool!=='walk'){say(isleW('look'));return}}
    {const nx=R.CONFIG.isles.find(q=>!R.isleOpen(S,q.id)&&out[0]>=q.x-2&&out[0]<q.x+q.w+2&&out[2]>=q.z-2&&out[2]<q.z+q.d+2);if(nx){say(isleWords());return}}   /* a tap on the mist says how to get there */
    out=roofSpot(out)}
  else if(hit.object.userData.ghost){nrm.copy(hit.face.normal);const a=[Math.abs(nrm.x),Math.abs(nrm.y),Math.abs(nrm.z)],n=a[1]>=a[0]&&a[1]>=a[2]?[0,Math.sign(nrm.y),0]:a[0]>=a[2]?[Math.sign(nrm.x),0,0]:[0,0,Math.sign(nrm.z)];
    out=[Math.floor(hit.point.x-n[0]*.5),Math.floor(hit.point.y-n[1]*.5),Math.floor(hit.point.z-n[2]*.5)];   /* the blue cell itself (faces point outwards, so the cell is just behind the face) */
    const ms=R.planStatus(S).missing;
    if(tool==='D'){const pd=planDoorFor(out);if(pd)out=pd}
    else if(tool!=='walk'&&ORDER.includes(tool)&&!R.canPlace(S,tool,out[0],out[1],out[2]).ok){   /* can't go there yet: build the lowest missing square in that spot instead */
      const t0=out,next=ms.filter(m=>!m.door&&!S.b[m.key]).map(m=>U(m.key)).filter(c=>R.canPlace(S,tool,c[0],c[1],c[2]).ok&&!onHay(c))
        .sort((a,b)=>(a[1]*3+Math.hypot(a[0]-t0[0],a[2]-t0[2]))-(b[1]*3+Math.hypot(b[0]-t0[0],b[2]-t0[2])))[0];   /* the nearest square that can go in now, lowest first */
      if(next)out=next;else{say(w('plan.wallsFirst'));return}}
    const dc=ms.find(m=>m.key===K(out[0],out[1],out[2]));if(dc&&dc.door&&tool!=='walk'&&tool!=='D'){say(w('plan.doorHere'));return}}
  else{nrm.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);const ax=Math.abs(nrm.x),ay=Math.abs(nrm.y),az=Math.abs(nrm.z);
    const n=ay>=ax&&ay>=az?[0,Math.sign(nrm.y),0]:ax>=az?[Math.sign(nrm.x),0,0]:[0,0,Math.sign(nrm.z)];
    if(hit.object.userData.merged){cell=[Math.floor(hit.point.x-n[0]*.5),Math.floor(hit.point.y-n[1]*.5),Math.floor(hit.point.z-n[2]*.5)]}
    else{cell=U(hit.object.userData.k)}
    k=K(cell[0],cell[1],cell[2]);const b=S.b[k];if(!b)return;
    if(b.t==='Q'&&!touchOver){if('GSMPX'.includes(tool)&&R.count(S,tool)>0){if(timeUp())return;const r=R.fillBrace(S,tool,k);if(r.ok){pops.set(k,0);swing();topUp();hearts(4);after(r.events,w('hay.braceFilled'))}}else say(w('why.brace'));return}
    if(b.t==='H'&&tool==='pick'&&!touchOver){fail('hay');if(!TOUCH)hayModal(k,null);return}   /* 15 Dec 2026: weak blocks can't be picked up; in building time the heart list opens to put it right */
    if(b.t==='H'&&!touchOver){const top=n[1]===1&&ORDER.includes(tool)&&R.count(S,tool)>0&&AGE>6?[cell[0],cell[1]+1,cell[2]]:null;hayModal(k,top);return}   /* hay always asks first; building on it is a choice, never an accident */
    const pdoor=tool==='D'&&planDoorFor(cell);
    if(pdoor&&S.b[K(pdoor[0],pdoor[1],pdoor[2])]){swapAt('D',pdoor);return}
    if(pdoor)out=pdoor;   /* a plan's door goes in the plan's own door gap */
    else{
      const onTop=(tool==='W'||tool==='V')&&n[1]===1&&R.canPlace(S,tool,cell[0],cell[1]+1,cell[2]).ok;   /* 29 Nov 2026 (Joel: "the windows can only build on the bottom layer but we want to build on top of other things"): a window tapped onto the top of a block sits on top, like any wall piece */
      if((tool==='D'||tool==='W'||tool==='V')&&!onTop&&R.SOLID[b.t]&&b.t!=='D'&&b.t!=='d'&&b.t!=='W'){swapAt(tool,cell);return}   /* a door or window goes into the wall you tap (its side) */
      if(tool==='pick'){pickUp(k);return}
      if(b.t==='D'||b.t==='d'){const dk=b.t==='d'?K(cell[0],cell[1]-1,cell[2]):k;if(tool==='walk'||n[1]===0){if(Math.hypot(cell[0]+.5-S.ui.bx,cell[2]+.5-S.ui.bz)<3.2){doorTap(dk);return}if(tool==='walk'){walkTo(cell[0],U(dk)[1],cell[2]);return}}say(w('why.nothingOnTop'));return}   /* 29 Nov 2026: tap a door near him to open or shut it */
      if(R.FURN[b.t]){if(tool==='walk'){walkTo(cell[0],cell[1],cell[2]);return}say(w('why.nothingOnTop'));return}
      out=[cell[0]+n[0],cell[1]+n[1],cell[2]+n[2]];if(out[1]>=1&&out[1]<2&&!S.b[K(out[0],0,out[2])])out=roofSpot(out)}}   /* play round 6: the inside of a wall */
  if(tool==='D'&&planShown()&&(hit.object.userData.ground||hit.object.userData.ghost)){const pd=planDoorFor(out);if(pd)out=pd}   /* ground or outline tapped with a door: the plan's door gap */
  if(R.FURN[tool]&&planShown()){const pst0=R.planStatus(S);if(pst0&&!pst0.done&&pst0.missing.some(m=>m.key===K(out[0],out[1],out[2]))){say(w('plan.notFurniture'));return}}
  /* while a plan is out, a block tapped anywhere inside its outline area goes into the plan (the nearest square that is ready) */
  const pst=R.planStatus(S);
  if(pst&&!pst.done&&planShown()&&'GSMPX'.includes(tool)&&R.count(S,tool)>0){const a=S.plans.active,cs=R.planCells(a.id);let mx=0,mz=0,my=0;cs.forEach(q=>{mx=Math.max(mx,q[0]);mz=Math.max(mz,q[2]);my=Math.max(my,q[1])});
    const inArea=out[0]>=a.x0&&out[0]<=a.x0+mx&&out[2]>=a.z0&&out[2]<=a.z0+mz&&out[1]<=my+1;
    if(inArea&&!pst.missing.some(m=>m.key===K(out[0],out[1],out[2])&&!m.door)){
      const next=pst.missing.filter(m=>!m.door&&!S.b[m.key]).map(m=>U(m.key)).filter(c=>R.canPlace(S,tool,c[0],c[1],c[2]).ok&&!onHay(c))
        .sort((p,q)=>(p[1]*3+Math.hypot(p[0]-out[0],p[2]-out[2]))-(q[1]*3+Math.hypot(q[0]-out[0],q[2]-out[2])))[0];
      if(next)out=next;else if(pst.missing.every(m=>m.door||S.b[m.key])){say(w('plan.doorHere'));return}}}
  /* too small to tap safely: come closer first (a block face must be at least about 44 px when building) */
  if(!fp&&tool!=='walk'&&blockPx(hit.point)<44){focusOn(hit.point,true);say(w('closer'));return}
  if(tool==='walk'){pending=null;const tx=cell?cell[0]:out[0],tz=cell?cell[2]:out[2];if(cell)walkTo(cell[0],cell[1]+1,cell[2]);else walkTo(out[0],0,out[2]);
    if(!walkPath.length&&(Math.floor(S.ui.bx)!==tx||Math.floor(S.ui.bz)!==tz))say(w('noWay'));   /* heart round 4: never stuck with no word */if(!fp&&(Math.abs(v2.x)>.55||Math.abs(v2.y)>.55||Math.abs(camY(hit.point.y)-goalT.y)>3))focusOn(hit.point);return}
  if(tool==='pick'){return}
  if(touchOver)return;
  if(!inReach(out[0],out[1],out[2])){const c=R.canPlace(S,tool,out[0],out[1],out[2]);if(!c.ok){fail(c.why,tool);return}pending={kind:tool,x:out[0],y:out[1],z:out[2]};walkTo(out[0],Math.max(0,out[1]-1),out[2]);return}   /* he walks over, then builds */
  tryPlace(tool,out[0],out[1],out[2]);if(!fp&&(Math.abs(v2.x)>.55||Math.abs(v2.y)>.55||Math.abs(camY(hit.point.y)-goalT.y)>3))focusOn(hit.point)}   /* only slide the view when they build near the edge */
let windT=0;
function busyModal(){return !$('screenSheet').hidden||!$('practiceSheet').hidden||!$('focusSheet').hidden||!$('planSheet').hidden||!$('demoSheet').hidden||!$('plansSheet').hidden||!$('modal').hidden||!$('momentSheet').hidden||!$('makeSheet').hidden||!$('testSheet').hidden||!$('whoSheet').hidden}

let lastNice=0;
function size(){if(!$('heart').hidden)setTimeout(heartPlace,0);const w0=window.innerWidth,h0=window.innerHeight;const nd0=lastNice;renderer.setSize(w0,h0,false);lastNice=niceDist();if(nd0)dist=Math.max(6,Math.min(maxD(),dist*lastNice/nd0));   /* turning the iPad keeps blocks the same size on screen */
  camera.aspect=w0/h0;camera.updateProjectionMatrix();want()}
window.addEventListener('resize',size);

/* ---------- twinkles ---------- */
const twMat=new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,250,220,.7)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  g.fillStyle='#fff';g.fillRect(30,4,4,56);g.fillRect(4,30,56,4);return new THREE.CanvasTexture(c)})(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const twinkles=[];let lastTouch=performance.now(),twT=0;
const twinkleOn=()=>!fp;
const twCol={};function twFor(b){const star=b.t==='M'&&gemCut()!=='set',id=(star?'*':'')+(b.t==='M'?b.f||'l':'w');if(twCol[id])return twCol[id];const m=twMat.clone();if(star){m.map=starTex;m.rotation=0}if(b.t==='M'){const c=GEMRGB[id]||GEMRGB.l;m.color.setRGB((c[0]+255)/510,(c[1]+255)/510,(c[2]+255)/510);if(m.userData.lin)m.color.convertSRGBToLinear()}SHARED.add(m);return twCol[id]=m}
function twinkle(dt){twT-=dt;if(!twinkleOn()&&twinkles.length){twinkles.forEach(t=>world.remove(t.s));twinkles.length=0}
  for(let i=twinkles.length-1;i>=0;i--){const t=twinkles[i];t.t+=dt;const k=t.t/t.life;t.s.scale.setScalar(t.size*Math.sin(Math.min(1,k)*Math.PI));t.s.material.rotation=t.t*2;if(k>=1){world.remove(t.s);twinkles.splice(i,1)}}
  if(twT>0||!twinkleOn()||twinkles.length>14)return;const playing=performance.now()-lastTouch<20000;twT=((playing?.1:.4)+Math.random()*(playing?.2:.5))*(gemCut()==='set'?1:.45);
  let ks=Object.keys(S.b).filter(k=>'GMXSP'.includes(S.b[k].t)&&!hidden.has(k));if(!ks.length)return;
  if(gemCut()!=='set'&&Math.random()<.75){const gk=ks.filter(k=>S.b[k].t==='M'||S.b[k].t==='X');if(gk.length)ks=gk}   /* visual round 7: cut gems sparkle most */
  const k=ks[Math.random()*ks.length|0],b=S.b[k],[x,y,z]=U(k),open=FACES.filter(f=>{const n=S.b[K(x+f.d[0],y+f.d[1],z+f.d[2])];return !n||!R.CUBE[n.t]});if(!open.length)return;
  const f=open[Math.random()*open.length|0],pos=[x+.5,y+.5,z+.5].map((c,ax)=>f.d[ax]?c+f.d[ax]*(b.t==='M'?.63:.53):c+(Math.random()-.5)*.64);
  const sp=new THREE.Sprite(twFor(b));sp.position.set(pos[0],pos[1],pos[2]);sp.scale.setScalar(.01);world.add(sp);twinkles.push({s:sp,t:0,life:.45+Math.random()*.35,size:b.t==='M'?(gemCut()==='set'?.5:.75)+Math.random()*.3:.4+Math.random()*.25})}
['pointerdown','touchstart'].forEach(n=>document.addEventListener(n,()=>{lastTouch=performance.now()},{passive:true}));
/* ---------- the picture: drawn only when something changes or moves ---------- */
let last=performance.now(),T=0,idleAcc=0,frames=0;
function frame(now){requestAnimationFrame(frame);try{frameBody(now)}catch(e){if(!frame.err){frame.err=1;problem((e&&e.message)+' in frame')}console.error(e)}}
function frameBody(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;let busy=step(dt);
  busy=anim(dt)||busy;
  camStep(dt,busy)}
/* doors (29 Nov 2026, Joel: "I want him to be able to actually open and close the door"): a door swings open, away from him, as he comes
   up to it, and closes behind him. Tapping a door near him opens or shuts it (it stays that way until he walks through it). */
function doorStep(dt){let moving=false;for(const k in doorHinge){const d=doorHinge[k],st=doorState.get(k)||{a:0,s:1,hold:null},cx=d.x+.5,cz=d.z+.5,
    dist=Math.hypot(S.ui.bx-cx,S.ui.bz-cz),near=dist<1.35&&Math.abs(S.ui.by-d.y)<1.5;
    if(dist<.55&&st.hold==='shut')st.hold=null;   /* walking into a shut door opens it */
    const open=st.hold?st.hold==='open':near;
    if(open&&Math.abs(st.a)<.05){const lz=d.rot?S.ui.bx-cx:S.ui.bz-cz;st.s=lz>=0?1:-1}   /* swing away from him */
    const goal=open?st.s*1.45:0;if(Math.abs(goal-st.a)>.002){st.a+=(goal-st.a)*Math.min(1,dt*7);if(Math.abs(goal-st.a)<.002)st.a=goal;moving=true}
    d.h.rotation.y=st.a;doorState.set(k,st)}return moving}
function doorTap(k){const st=doorState.get(k)||{a:0,s:1,hold:null},[x,,z]=U(k);const open=Math.abs(st.a)>.7;
  if(!open){const d=doorHinge[k],lz=d&&d.rot?S.ui.bx-(x+.5):S.ui.bz-(z+.5);st.s=lz>=0?1:-1}st.hold=open?'shut':'open';doorState.set(k,st);want()}
/* moving the builder (walking a path, the round stick, stepping up and down) */
function step(dt){let busy=false;
  if(walkPath.length){const n=walkPath[0],tx=n[0]+.5,tz=n[2]+.5,dx=tx-S.ui.bx,dz=tz-S.ui.bz,d=Math.hypot(dx,dz),sp=dt*4.5;
    if(d>.01){face.x=dx/d;face.z=dz/d}if(d<=sp){S.ui.bx=tx;S.ui.bz=tz;lvl=n[1];walkPath.shift();if(!walkPath.length)save()}else{S.ui.bx+=dx/d*sp;S.ui.bz+=dz/d*sp;if(d<.5)lvl=n[1]}busy=true}
  if(pending&&inReach(pending.x,pending.y,pending.z)){walkPath=[];const p=pending;pending=null;tool=p.kind;if(p.bridge)layBridge(p.kind);else if(p.swap)swapAt(p.kind,[p.x,p.y,p.z]);else tryPlace(p.kind,p.x,p.y,p.z)}
  else if(pending&&!walkPath.length){const p=pending;if(!p.hopped&&hopNear(p.x,p.y,p.z)){p.hopped=1}else{pending=null;say(w('tooFar'));}}
  if(jumpStep(dt))busy=true;else if(joyMove(dt))busy=true;
  if(doorStep(dt))busy=true;
  if(roofOver()!==cutY||(cutY!=null&&!focusCut&&Math.hypot(S.ui.bx-cutC[0],S.ui.bz-cutC[1])>2))rebuild();   /* the see-through roof follows him */
  if(!jumpA&&Math.abs(S.ui.by-lvl)>.001){S.ui.by+=(lvl-S.ui.by)*Math.min(1,dt*12);if(Math.abs(S.ui.by-lvl)<.01)S.ui.by=lvl;busy=true}
  if(swingT>0){swingT-=dt;busy=true;if(swingT<=0&&!act)setPose('idle')}
  if(runActs(dt))busy=true;
  if(bubble){bubble.userData.left-=dt;busy=true;if(bubble.userData.left<=0)sayBubble(null)}
  return busy}
function anim(dt){let busy=moodStep(dt);if(liftStep(dt))busy=true;
  const moving=walkPath.length||Math.hypot(joy.x,joy.y)>.15,ao=actOffset();builder.position.set(S.ui.bx+ao[0],S.ui.by+ao[1]+(moving?Math.abs(Math.sin(T*12))*.08:0),S.ui.bz);builder.visible=!fp;bShadow.visible=!fp;if(farmerSprite){const f=farmerSprite,u=f.userData,dx=S.ui.bx-figPrev.x,dz=S.ui.bz-figPrev.z,step=Math.hypot(dx,dz);figPrev.x=S.ui.bx;figPrev.z=S.ui.bz;   /* 9 Dec 2026: he faces where he walks, and turns to us when he stops */
    let aim=Math.atan2(camera.position.x-builder.position.x,camera.position.z-builder.position.z);if(moving&&step>1e-4)aim=Math.atan2(dx,dz);
    let d=aim-f.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));f.rotation.y+=d*Math.min(1,dt*(moving?12:4));if(Math.abs(d)>.02)busy=true;
    if(u.legL){const sw=moving?Math.sin(T*12)*.6:0;u.legL.rotation.x=sw;u.legR.rotation.x=-sw;if(pose==='idle'&&!act){u.armL.rotation.x=-sw*.6;u.armR.rotation.x=sw*.6-.25}}}bShadow.position.set(S.ui.bx,lvl+.015,S.ui.bz);
  if(pops.size){busy=true;let done=false;pops.forEach((t,k)=>{t+=dt/.2;const m=solo[k];if(m)m.scale.setScalar(.3+.7*Math.min(1,t));if(t>=1){pops.delete(k);done=true}else pops.set(k,t)});if(done&&!pops.size)rebuild()}
  for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t+=dt;busy=true;if(f.t<0)continue;
    if(f.smoke){const k=Math.min(1,f.t/2.2);f.m.position.y+=dt*.7;f.m.scale.setScalar(.5+k*1.1);f.m.material.opacity=1-k;if(k>=1){world.remove(f.m);f.m.material.dispose();falls.splice(i,1)}}
    else if(f.pull){const k=Math.min(1,f.t/2);
      if(k<.25){const w=Math.sin(f.t*40)*.06;f.m.position.set(f.x0+w,f.y0+k*.8,f.z0);f.m.rotation.z=w*1.5}   /* wiggle loose */
      else{const q=(k-.25)/.75;f.m.position.set(f.x0,f.y0+.2+q*q*4.5,f.z0);f.m.rotation.y=q*7;f.m.scale.setScalar(Math.max(.05,1-q*.85));f.m.material.opacity=1-Math.max(0,(q-.6)/.4)}
      if(k>=1){world.remove(f.m);f.m.material.dispose();falls.splice(i,1)}}
    else if(f.burn){const k=Math.min(1,f.t/.9);f.m.scale.setScalar(1-k*.95);f.m.position.y+=dt*.6;if(k>=1){world.remove(f.m);freeObj(f.m);falls.splice(i,1)}}
    else{f.vy-=22*dt;f.m.position.y+=f.vy*dt;f.m.rotation.x+=f.w*dt;f.m.rotation.z+=f.w*dt*.7;if(f.m.position.y<-6||f.t>2.2){world.remove(f.m);freeObj(f.m);falls.splice(i,1)}}}
  return busy}
var lookUp=false;   /* ✨ Look up: the island sits lower on screen so the sky (and the City of light) shows above it, until the view is turned */
function camStep(dt,busy){
  if(lookUp&&(fp||Math.abs(pitch-.26)>.005||Math.abs(yaw-lookYaw)>.005))lookUp=false;{const W=innerWidth,H=innerHeight;if(lookUp){if(!camera.view||camera.view.offsetY!==-.22*H)camera.setViewOffset(W,H,0,-.22*H,W,H)}else if(camera.view&&camera.view.enabled)camera.clearViewOffset()}
  /* camera */
  if(yawT!=null){const d=yawT-yaw;if(Math.abs(d)<.01){yaw=yawT;yawT=null}else{yaw+=d*Math.min(1,dt*7);busy=true}}
  if(fyawT!=null){const d=fyawT-fyaw;if(Math.abs(d)<.01){fyaw=fyawT;fyawT=null}else{fyaw+=d*Math.min(1,dt*7);busy=true}}
  if(fp){camera.fov=70;const ey=S.ui.by+1.45;camera.position.set(S.ui.bx,ey,S.ui.bz);const cp=Math.cos(fpitch);camera.lookAt(S.ui.bx+Math.sin(fyaw)*cp,ey+Math.sin(fpitch),S.ui.bz+Math.cos(fyaw)*cp)}
  else{camera.fov=FOV;if(tgt.distanceToSquared(goalT)>1e-4){tgt.lerp(goalT,Math.min(1,dt*4));busy=true}const cp=Math.cos(pitch);camera.position.set(tgt.x+Math.sin(yaw)*cp*dist,tgt.y+Math.sin(pitch)*dist,tgt.z+Math.cos(yaw)*cp*dist);camera.lookAt(tgt)}
  if(shake>0){camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;shake=shake<.02?0:shake*.9;busy=true}
  /* gentle idle movement (leaning blocks sway, hay glows) runs at about 30 pictures a second */
  const idle=hayN||(sceneAnim&&(sceneAnim.water.length||sceneAnim.fall))||twinkleOn()||twinkles.length||Object.keys(RISK.fire).length||Object.keys(RISK.storm).length||Object.keys(WOB).length;
  if(!busy&&!need){if(!idle)return;idleAcc+=dt;const lean=Object.keys(RISK.fire).length||Object.keys(RISK.storm).length||Object.keys(WOB).length;if(idleAcc<(lean?1/30:1/8))return;idleAcc=0}
  twinkle(dt);
  for(const k in solo){const m=solo[k],h=m.userData.home;
    if(RISK.fire[k]){const y=U(k)[1];m.rotation.z=Math.sin(T*3.4+m.userData.ph)*.05*(1+y*.25);m.position.x=h.x+Math.sin(T*3.4+m.userData.ph)*.03*(1+y*.3)}
    else if(WOB[k]){const y=U(k)[1],a=Math.sin(T*2.6+h.x)*(1+Math.min(y,8)*.35);m.rotation.z=a*.03;m.position.x=h.x+a*.035}   /* a thin tower sways as one, more at the top */
    else if(RISK.storm[k]){m.rotation.z=Math.sin(T*1.6+m.userData.ph)*.025}}
  for(const id in MAT)if(MAT[id].userData.burns){const d=MAT[id].userData.danger;MAT[id].emissiveIntensity=(d?.65:.3)+Math.sin(T*(d?6:4))*(d?.35:.2)}   /* wood, hay and stubble glow warm gold */
  UT.value=T;seeUpdate();animScene(T);flyStep(T);camera.updateProjectionMatrix();need=false;frames++;paint()}

/* ---------- the morning minute (touch=1): today's pieces only, one hay line with grace first, about a minute ---------- */
let touchOver=false,touchTimer=0,touchEnd=0;
function startTouch(){TOUCH=true;touchOver=false;fp=false;touchEnd=Date.now()+60000;$('touchBar').hidden=false;$('testBtn').hidden=true;tool=firstPiece();
  const hay=R.summary(S).hay,left=R.todayLeft(S);say((hay?w('hay.line',{n:hay})+' ':'')+(left?w('touch.left',{n:left}):w('touch.none')),true);
  clearInterval(touchTimer);touchTimer=setInterval(tickTouch,500);tickTouch();draw()}
function tickTouch(){const left=Math.max(0,Math.ceil((touchEnd-Date.now())/1000));$('touchLeft').textContent=w('touch.head')+' · '+(left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'done');
  if(!left&&!touchOver){touchOver=true;tool='walk';say(w('touch.over'),true);draw()}
  if(touchOver){const more=Math.max(0,Math.ceil((touchEnd+WALK_SECS*1000-Date.now())/1000));$('touchLeft').textContent=w('time.walk',{time:timeFmt(more)});if(!more){clearInterval(touchTimer);timeClose()}}}
$('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();if(busyModal()||!S)return;jump(false)});
$('homeBtn').onclick=()=>{save();try{window.parent.postMessage({type:'rock-close'},location.origin)}catch(e){}};
$('touchDone').onclick=()=>{clearInterval(touchTimer);if(window.parent!==window){try{window.parent.postMessage({type:'rock-close'},location.origin)}catch(e){}}
  TOUCH=false;touchOver=false;$('touchBar').hidden=true;$('testBtn').hidden=LIVE;$('homeBtn').hidden=!(LIVE&&INFRAME);say('');draw()};

/* ---------- the children's building time (29 Nov 2026, Joel: "make sure that the time runs out after three minutes of building"):
   in the children's game (live, not the morning minute) each child has 3 minutes of building a day. It counts while the building
   is open and showing, is saved in the day's record (so closing and opening never resets it), and a new day starts at 3am.
   When it is used: building stops, they can walk and look around for one more minute, then the building closes by itself
   (31 Dec 2026, Joel: it has to be a real limit on screen time). The morning minute does the same. ---------- */
let buildOver=false,buildTick=0,buildSaid=false;
const WALK_SECS=60;let walkLeft=WALK_SECS;
function timeClose(){if(!INFRAME)return;save();try{window.parent.postMessage({type:'rock-close',why:'time'},location.origin)}catch(e){}}
const timeOn=()=>LIVE&&!TOUCH&&!demo;
function timeFmt(n){n=Math.ceil(n);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
const MORE=()=>QS.get('more')==='1'?'time.more':'time.up';   /* 28 Dec 2026: another visit later today, or done for today */
function timeUp(){if(!buildOver)return false;say(w(MORE()));return true}
function timeShow(){const c=$('buildClock');if(!timeOn()||!S||!S.today){c.hidden=true;$('timeBar').hidden=true;return}const left=R.buildLeft(S);
  c.hidden=buildOver;c.textContent=w('time.chip',{time:timeFmt(left)});$('timeBar').hidden=!buildOver;$('timeWords').textContent=w(QS.get('more')==='1'?'time.moreBar':'time.bar')+' · '+w('time.walk',{time:timeFmt(walkLeft)})}
function timeOver(quiet){if(buildOver)return;buildOver=true;tool='walk';pending=null;save();timeShow();draw();if(!quiet)say(w(MORE()),true)}
function timeStep(){const now=performance.now(),dt=buildTick?Math.min(2,(now-buildTick)/1000):0;buildTick=now;
  if(LIVE&&!TOUCH&&buildOver&&!document.hidden&&walkLeft>0){walkLeft=Math.max(0,walkLeft-dt);if(!walkLeft)timeClose()}   /* counts during Show me too */
  if(!timeOn()||!S||!S.today){timeShow();return}
  if(document.hidden||buildOver){timeShow();return}const left=R.spendBuild(S,dt);
  if(left<=30&&!buildSaid&&left>0){buildSaid=true;say(w('time.soon'))}
  if(left<=0)timeOver();else{timeShow();if(Math.floor(left)%5===0)save()}}
setInterval(timeStep,1000);document.addEventListener('visibilitychange',()=>{buildTick=0;if(document.hidden&&S)save()});
$('timeHome').onclick=()=>{save();try{window.parent.postMessage({type:'rock-close'},location.origin)}catch(e){}};

