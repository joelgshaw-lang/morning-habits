'use strict';
/* Rock World, part 9 of 9: sky or sea, islands, the long bridge, the new world, Heaven. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- where the rock is: ☁️ in the sky or 🌊 in the sea (27 Nov 2026, Joel: "give the option in the sky or in the sea.
   Make it look much better"). Both are built once from merged blocks with soft corner shading (one draw job per material),
   never tapped, and rebuilt only when the child switches. The building plot in the middle is the same in both. ---------- */
const SCN={};
const FLWC={};Object.entries({fr:0xe2484f,fy:0xfad246,fw:0xf5f0fa,fp:0xa06ee6,fs:0x6aa04e,fo:0xff9a6a,fk:0xffd2e4}).forEach(([k,v])=>FLWC[k]=new THREE.Color(v).convertSRGBToLinear());
function scnMat(id){if(SCN[id])return SCN[id];let m;
  if(id==='flw')m=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});else
  if(id[0]==='M')m=matFor({t:'M',f:id.slice(1)});
  else if(id==='G')m=matFor({t:'G'});
  else if(id==='lamp')m=new THREE.MeshBasicMaterial({color:0xffe1a0});
  else if(id==='cloud')m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,depthWrite:false,fog:false});
  else if(id[0]==='f'&&id!=='fall')m=new THREE.MeshLambertMaterial({color:{fr:0xe2484f,fy:0xfad246,fw:0xf5f0fa,fp:0xa06ee6,fs:0x6aa04e,fo:0xff9a6a,fk:0xffd2e4}[id],vertexColors:true});
  else if(id==='fall'||id==='pond'){const c=document.createElement('canvas');c.width=16;c.height=64;const g=c.getContext('2d');for(let y=0;y<64;y++)for(let x=0;x<16;x++){const v=Math.sin(y*.6+x*.9)*.5+.5;g.fillStyle='rgba('+(150+v*90|0)+','+(205+v*45|0)+',255,'+(.55+v*.35)+')';g.fillRect(x,y,1,1)}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(id==='fall')t.repeat.set(1,4);m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide})}
  else{const T={grass:[[74,142,84],'grass'],side:[[122,88,60],'side'],dirt:[[118,84,58],'dirt'],cliff:[[78,72,98],'cliff'],cliff2:[[96,90,112],'cliff'],cliff3:[[66,62,86],'cliff'],
    leaf:[[46,116,66],'leaf'],leaf2:[[70,146,78],'leaf'],pine:[[34,92,68],'leaf'],bloss:[[240,150,190],'leaf'],palm:[[60,150,70],'leaf'],trunk:[[126,88,58],'wood'],post:[[60,52,70],'cliff'],
    sand:[[214,190,130],'sandv'],sandS:[[200,174,116],'sandv'],wet:[[170,150,104],'sandv'],plank:[[150,108,70],'wood'],hull:[[110,72,44],'wood'],sail:[[246,242,236],'dirt'],stone:[[150,150,160],'cliff']}[id];
    m=new THREE.MeshLambertMaterial({map:stoneTex(T[0],T[1]),vertexColors:true});if(TREEMAT[id])seeThrough(m,id)}
  SHARED.add(m);if(m.map)SHARED.add(m.map);return SCN[id]=m}
/* 29 Nov 2026 (Joel: "many times the trees block the view"): leaves and trunks between the camera and the builder (or the spot the
   camera looks at) thin out to a see-through screen of dots, so the house and the builder always show. Done in the trees' own
   drawing (no extra draw jobs, nothing sorted). */
const TREEMAT={leaf:1,leaf2:1,pine:1,bloss:1,palm:1,trunk:1},SEE={uCam:{value:new THREE.Vector3()},uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uOn:{value:1},uRect:{value:new THREE.Vector4(-1.5,-1.5,P+1.5,P+1.5)}};
function seeThrough(m,id){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,SEE);
  sh.vertexShader='varying vec3 vSeeW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSeeW=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader='uniform vec3 uCam,uA,uB;uniform float uOn;uniform vec4 uRect;varying vec3 vSeeW;\nfloat seeSeg(vec3 a,vec3 b,float r){vec3 ab=b-a;float t=clamp(dot(vSeeW-a,ab)/dot(ab,ab),0.,1.);float d=length(vSeeW-(a+ab*t));return smoothstep(r,r*.55,d)*smoothstep(.02,.12,t)*(1.-smoothstep(.9,.99,t));}\n'+
    sh.fragmentShader.replace('void main() {','void main() {\n if(uOn>.5){float k=seeSeg(uCam,uB,2.4);vec3 dv=vSeeW-uCam;if(dv.y<-.05){float t=-uCam.y/dv.y;vec2 h=uCam.xz+dv.xz*t;vec2 o=max(max(uRect.xy-h,h-uRect.zw),0.);k=max(k,(1.-smoothstep(0.,2.5,length(o)))*smoothstep(1.,1.15,t));}float n=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(k*.88>n)discard;}')};
  m.customProgramCacheKey=()=>'rw-see'}
let isleSign=null;
function seeUpdate(){mists.forEach(m=>{m.position.x=fp?Math.max(0,18-Math.max(0,m.userData.x0-camera.position.x)):0});   /* in 'My eyes' the mist drifts back as he walks up to it, so it never fills the screen */if(isleSign){const d=camera.position.distanceTo(isleSign.position),wd=Math.min(16,d*camera.aspect*.2);isleSign.visible=d>10;isleSign.scale.set(wd,wd*96/512,1)}   /* never bigger than about a quarter of the screen */
  SEE.uOn.value=fp||dist>62?0:1;{const far=S&&S.ui.bx>=R.isleOf('world').x-2,b=far?{x0:S.ui.bx-7,x1:S.ui.bx+7,z0:S.ui.bz-7,z1:S.ui.bz+7}:{x0:0,x1:S&&S.unlocked?48:P,z0:0,z1:P};SEE.uRect.value.set(b.x0-1.5,b.z0-1.5,b.x1+(S&&S.unlocked?.5:1.5),b.z1+1.5)};SEE.uCam.value.copy(camera.position);SEE.uA.value.set(tgt.x,Math.max(1,tgt.y),tgt.z);SEE.uB.value.set(S?S.ui.bx:0,(S?S.ui.by:0)+1,S?S.ui.bz:0)}
/* ---------- the new world and the long bridge to it (30 Dec 2026, Joel: "the side island is still too small", then "it would be awesome if the
   whole other world opens up, but they have to build a significant bridge to it ... it's further"). The rules are in world-rules.js
   (CONFIG.isles). Until the bridge is finished the new world is a far bank of mist; the bridge is blue squares to fill in, one block at a
   time, with lamps that light along it. All the open land is one set of merged blocks. ---------- */
const isleGrp=new THREE.Group();world.add(isleGrp);const mists=[];let isleKey='';
const mistMat=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x9a8fb0,emissiveIntensity:.5,transparent:true,opacity:.96});SHARED.add(mistMat);
const isleW=(k,v)=>w('isle.'+k,v);
function isleWords(){const q=R.nextIsle(S);if(!q)return'';if(q.id==='mid')return w('why.locked');return R.isleNeeds(S,q.id)?isleW('needHome'):isleW('ready',{n:R.bridgeCells(q).length-R.bridgeLaid(S,q.id)})}
function isleTag(){const q=R.nextIsle(S);if(!q)return null;if(q.id==='mid')return[q,isleW('tagLocked')];return[q,R.isleNeeds(S,q.id)?isleW('tagHome'):isleW('tagBridge',{n:R.bridgeLaid(S,q.id),total:R.bridgeCells(q).length})]}
function drawIsles(force){const tag=isleTag(),kd=sceneKind||'sky',key=kd+LAND+JSON.stringify(R.CONFIG.isles.map(q=>[R.isleOpen(S,q.id),R.bridgeLaid(S,q.id)]))+(tag?tag[1]:'');if(key===isleKey&&!force)return;isleKey=key;
  isleGrp.children.slice().forEach(c=>{isleGrp.remove(c);c.traverse(o=>{if(o.geometry&&o.geometry!==CUBE)o.geometry.dispose();if(o.isSprite&&o.material.map){o.material.map.dispose();o.material.dispose()}})});mists.length=0;
  const Vx=new Map(),small=[],sea=kd==='sea',put=(x,y,z,m)=>Vx.set(x+','+y+','+z,m);let sd=733;const r=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
  const inBr=(x,z)=>R.CONFIG.isles.some(q=>x>=q.br.x&&x<q.br.x+q.br.w&&z>=q.br.z&&z<q.br.z+q.br.d);
  R.CONFIG.isles.forEach(q=>{const open=R.isleOpen(S,q.id),b=q.br;if(!open&&q.id!=='mid')return;
    const mid=q.id==='mid',e=mid?1:4,rim=mid?(sea?'sand':'grass'):'grass',x0=q.x-1,x1=q.x+q.w+e,z0=q.z-e,z1=q.z+q.d+e,inI=(x,z)=>x>=q.x&&x<q.x+q.w&&z>=q.z&&z<q.z+q.d,zone=(x,z)=>(q.no||[]).find(n=>x>=n.x&&x<n.x+n.w&&z>=n.z&&z<n.z+n.d);
    /* the new world has a ragged edge, sand along the south shore, stone round the hill town, grass between */
    const out=(x,z)=>mid?0:Math.max(0,q.z-z,z-(q.z+q.d-1),x-(q.x+q.w-1)),edge=(x,z)=>mid?!((x===x0||x===x1-1)&&(z===z0||z===z1-1)):out(x,z)<=2.4+Math.sin(x*.8+z*.5)*1.6;
    const top=(x,z)=>!open?'cliff':mid?(sea?'sand':'stone'):z>21+Math.sin(x*.45)*2.5&&x<101+Math.sin(z*.6)*2?'sand':x>102+Math.sin(z*.5)*2&&z>3+Math.sin(x*.6)*2&&z<27+Math.sin(x*.5)*2?'stone':'grass';
    for(let x=x0;x<x1;x++)for(let z=z0;z<z1;z++){if(inBr(x,z)||!(inI(x,z)||edge(x,z)))continue;const zn=zone(x,z);put(x,-1,z,zn&&zn.id==='lake'&&x>zn.x&&x<zn.x+zn.w-1&&z>zn.z&&z<zn.z+zn.d-1?'pond':inI(x,z)||!mid?top(x,z):rim)}
    for(let y=-2;y>=(sea?-5:mid?-9:-13);y--){const sh=(-y-2)*(sea?.2:mid?.8:1.3);for(let x=x0;x<x1;x++)for(let z=z0;z<z1;z++)if((inI(x,z)||edge(x,z))&&x>=x0+sh&&x<x1-sh&&z>=z0+sh&&z<z1-sh&&!inBr(x,z)&&(mid||y>=-3||x<x0+sh+3||x>=x1-sh-3||z<z0+sh+3||z>=z1-sh-3||y<=(sea?-5:-13)))put(x,y,z,y===-2&&!sea?'dirt':(x+z+y)%5===0?'cliff2':'cliff')}
    if(mid){if(open)for(let x=b.x;x<b.x+b.w;x++)for(let z=b.z;z<b.z+b.d;z++)put(x,-1,z,'plank');return}
    const Z=id=>q.no.find(n=>n.id===id),flower=(x,z)=>{if(Vx.get(x+',-1,'+z)!=='grass'||Vx.has(x+',0,'+z))return;const fx=x+.2+r()*.5,fz=z+.2+r()*.5,c=['fr','fy','fw','fp','fo','fk'][(r()*6)|0];small.push(['fs',fx+.11,0,fz+.11,.08,.25,.08],[c,fx,.25,fz,.3,.3,.3])},lampAt=(x,y,z,h)=>{for(let i=0;i<(h||3);i++)put(x,y+i,z,'post');put(x,y+(h||3),z,'lamp')};
    /* the blossom grove, with flowers all through it */
    {const g=Z('grove');[[1,1],[6,2],[3,5],[7,6]].forEach(([a,c],i)=>oak(put,g.x+a,0,g.z+c,r,i%2?'leaf':'bloss'));for(let i=0;i<60;i++)flower(g.x+((r()*g.w)|0),g.z+((r()*g.d)|0))}
    /* the lake: a jetty, palms and a little boat */
    {const g=Z('lake');for(let z=g.z;z<g.z+6;z++){put(g.x+5,-1,z,'plank')}[[0,0],[10,0],[0,10],[10,9]].forEach(([a,c])=>palm(put,g.x+a,0,g.z+c,r));for(let x=0;x<4;x++)for(let z=0;z<2;z++)put(g.x+6+x,0,g.z+7+z,'hull');for(let y=1;y<5;y++)put(g.x+7,y,g.z+7,'trunk');for(let y=2;y<5;y++)put(g.x+7,y,g.z+8,'sail')}
    /* great crystals */
    {const g=Z('gems'),K5=['Mk','Mt','Mp','Ml','Mf'];[[1,1,3],[2,1,5],[2,2,2],[5,1,2],[5,3,4],[6,3,6],[6,4,2],[3,4,3],[0,4,1]].forEach(([a,c,h],i)=>{for(let y=0;y<h;y++)put(g.x+a,y,g.z+c,K5[i%5])})}
    /* a city set on a hill: steps of stone, little houses with lit windows, and a lamp at the top (Matthew 5:14) */
    {const g=Z('town'),cx=g.x+(g.w>>1),cz=g.z+(g.d>>1);for(let y=0;y<5;y++)for(let x=g.x+y;x<g.x+g.w-y;x++)for(let z=g.z+y;z<g.z+g.d-y;z++)put(x,y,z,(x*3+z*5+y)%7===0?'cliff2':'stone');
      const hut=(x,y,z,roof,h)=>{for(let i=0;i<h;i++)for(let a=0;a<2;a++)for(let c=0;c<2;c++)put(x+a,y+i,z+c,i===1&&(a+c)%2?'lamp':'sand');for(let a=0;a<2;a++)for(let c=0;c<2;c++)put(x+a,y+h,z+c,roof);put(x,y+h+1,z,roof)};
      hut(g.x+1,1,g.z+1,'Ml',2);hut(g.x+g.w-3,1,g.z+1,'Mp',2);hut(g.x+1,1,g.z+g.d-3,'Mp',2);hut(g.x+g.w-3,1,g.z+g.d-3,'Ml',2);hut(cx-3,3,cz-3,'Mf',3);hut(cx+2,3,cz+2,'Mf',3);hut(cx,5,cz-1,'G',4);lampAt(cx-1,5,cz+1,4);[[g.x,g.z+6],[g.x+g.w-1,g.z+6],[g.x+5,g.z],[g.x+5,g.z+g.d-1]].forEach(c=>lampAt(c[0],1,c[1],2))}
    /* trees and flowers round the ragged edge */
    const ring=[];Vx.forEach((m,k)=>{const[x,y,z]=k.split(',').map(Number);if(y===-1&&x>q.x+4&&!inI(x,z))ring.push([x,z,m])});
    let trees=0;for(let i=0;i<300&&trees<20;i++){const p=ring[(r()*ring.length)|0];if(out(p[0],p[1])<2)continue;let near=false;for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)if(Vx.has((p[0]+dx)+',0,'+(p[1]+dz)))near=true;if(near)continue;if(p[2]==='sand')palm(put,p[0],0,p[1],r);else if(p[2]==='stone')lampAt(p[0],0,p[1]);else if(r()<.4)pine(put,p[0],0,p[1]);else oak(put,p[0],0,p[1],r,r()<.5?'bloss':null);trees++}
    for(let i=0;i<170;i++){const p=ring[(r()*ring.length)|0];flower(p[0],p[1])}});
  /* a pair of lamps for every 12 blocks of the bridge, and at the near end */
  {const q=R.isleOf('world'),n=R.bridgeLaid(S,q.id);if(S.unlocked&&!R.isleNeeds(S,q.id))for(let i=0;i<=n;i+=R.CONFIG.bridgePart){const x=Math.min(q.br.x+i/q.br.d,q.br.x+q.br.w-1)-(i?1:0);for(const z of [q.br.z-1,q.br.z+q.br.d]){if(!i)continue;put(x,-1,z,'post');put(x,0,z,'post');put(x,1,z,'post');put(x,2,z,'lamp')}}}
  if(Vx.size)isleGrp.add(voxBuild(Vx,{small}));
  /* the bridges the children build, in their own blocks */
  const by={},site=R.bridgeSite(S);R.CONFIG.isles.forEach(q=>{if(q.id==='mid')return;const o=S.isl&&S.isl[q.id];if(!o||!Array.isArray(o.laid))return;const cs=R.bridgeCells(q);o.laid.forEach((bk,i)=>{if(!cs[i])return;const id=matId(bk);(by[id]||(by[id]={b:bk,c:[]})).c.push(cs[i])})});
  const m4=new THREE.Matrix4();for(const id in by){const g=by[id],me=new THREE.InstancedMesh(CUBE,matFor(g.b),g.c.length);g.c.forEach((c,i)=>me.setMatrixAt(i,m4.makeTranslation(c[0]+.5,-.5,c[1]+.5)));me.frustumCulled=false;isleGrp.add(me)}
  if(site){const cs=R.bridgeCells(site).slice(R.bridgeLaid(S,site.id)),pp=[],uu=[],ii=[];cs.slice(0,48).forEach(([x,z])=>FACES.forEach(f=>{const n=pp.length/3;f.v.forEach((v,j)=>{pp.push(x+.04+v[0]*.92,-1+v[1],z+.04+v[2]*.92);uu.push(j===1||j===2?1:0,j>=2?1:0)});ii.push(n,n+1,n+2,n,n+2,n+3)}));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));g.setIndex(ii);const me=new THREE.Mesh(g,bridgeMat);me.renderOrder=3;isleGrp.add(me)}
  /* mist over the islands still to come */
  if(S.unlocked)R.CONFIG.isles.forEach(q=>{if(!R.isleOpen(S,q.id)){const m=mistFor(q);m.userData.x0=q.x;isleGrp.add(m);mists.push(m)}});
  if(tag){const q=tag[0],l=label(tag[1],16);if(q.id==='mid')l.position.set(q.x+q.w/2,3,q.z+q.d/2);else l.position.set(q.x-1,7,q.br.z+q.br.d/2);isleGrp.add(l);isleSign=l}
  want()}
const bridgeMat=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(159,220,255,.38)';g.fillRect(0,0,64,64);g.strokeStyle='rgba(220,244,255,1)';g.lineWidth=6;g.strokeRect(3,3,58,58);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false,side:THREE.DoubleSide});SHARED.add(bridgeMat);SHARED.add(bridgeMat.map);
function mistFor(q,mat){const a={p:[],n:[],i:[]};let sd=q.x*31+q.z*7+900;const r=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
  /* soft round puffs, like the clouds in the sky */
  const U=14,V=9,big=q.w>20,n=big?85:16;for(let i=0;i<n;i++){const R0=big?5+r()*5:3+r()*1.6,x=q.x+R0*.7+r()*(q.w-R0*1.4),z=q.z+R0*.7+r()*(q.d-R0*1.4),e=Math.max(0,1-Math.hypot((x-q.x-q.w/2)/q.w,(z-q.z-q.d/2)/q.d)*1.3),y=-1.5+r()*(big?5:1.5)*e,hh=.62+r()*.2,b=a.p.length/3;
    for(let v=0;v<=V;v++)for(let u=0;u<=U;u++){const t=v/V*Math.PI,f=u/U*Math.PI*2,nx=Math.sin(t)*Math.cos(f),ny=Math.cos(t),nz=Math.sin(t)*Math.sin(f);a.p.push(x+nx*R0,y+ny*R0*hh,z+nz*R0);a.n.push(nx,ny,nz)}
    for(let v=0;v<V;v++)for(let u=0;u<U;u++){const k=b+v*(U+1)+u;a.i.push(k,k+1,k+U+1,k+1,k+U+2,k+U+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));g.setIndex(a.i);const m=new THREE.Mesh(g,mat||mistMat);m.renderOrder=5;return m}
/* the bridge is finished: the mist lifts off the island, and the view goes there for a moment */
function isleReveal(id){const q=R.isleOf(id);if(!q)return;if(lifting){world.remove(lifting.m);lifting.m.geometry.dispose()}const mat=mistMat.clone(),m=mistFor(q,mat);world.add(m);lifting={m,t:0};
want()}
/* step back to see the whole new world for a few seconds, then come back to the builder */
function isleView(id){if(fp)return;const q=R.isleOf(id);lookUp=false;focusCut=null;yawT=null;pitch=.6;yaw=-.75;dist=78;goalT.set(q.x+q.w/2-3,0,q.z+q.d/2);want();setTimeout(()=>{if(!fp&&dist===78&&!busyModal())focusOn(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz),true)},8500)}
function liftStep(dt){if(!lifting)return false;const L=lifting;L.t+=dt;const k=Math.min(1,L.t/4.5);L.m.position.y=k*k*26;L.m.material.opacity=.9*(1-k);if(k>=1){world.remove(L.m);L.m.geometry.dispose();L.m.material.dispose();lifting=null}return true}
/* a tap on the bridge's squares lays the next block (always from the near end, so the builder can walk out on it) */
function bridgeTap(x,z){const q=R.bridgeSite(S);if(!q)return false;const b=q.br;if(x<b.x-1||x>b.x+b.w||z<b.z-1||z>b.z+b.d)return false;
  const on=x>=b.x&&x<b.x+b.w&&z>=b.z&&z<b.z+b.d&&R.onPlot(S,x,z)==='plot';if(on?tool==='walk'||tool==='pick':R.onPlot(S,x,z)==='plot')return false;   /* a tap on a square already laid lays the next one, never a loose block on the bridge */
  if(tool==='walk'||tool==='pick'){say(isleWords());return true}
  if(TOUCH&&touchOver)return true;const c=R.bridgeCells(q)[R.bridgeLaid(S,q.id)];
  if(!inReach(c[0],0,c[1])){pending={kind:tool,x:c[0],y:0,z:c[1],bridge:1};walkTo(c[0],0,c[1]);return true}
  layBridge(tool);return true}
function layBridge(kind){if(TOUCH&&(touchOver||(!R.todayLeft(S)))){say(touchOver?w('touch.over'):w('touch.used'));return false}
  if(TOUCH&&!R.todayLeftKind(S,kind)&&'GSMX'.includes(kind)){say(w('touch.notToday',{piece:pname(kind).toLowerCase()}));return false}
  if(timeUp())return false;const r=R.layBridge(S,kind,TOUCH?{minute:true}:null);if(!r.ok){say(r.why==='bridgeKind'||r.why==='none'?isleW('GSMX'.split('').some(k=>R.count(S,k)>0)?'kind':'none'):w('why.'+r.why,{piece:pname(kind).toLowerCase()}));return false}
  swing();hearts(4);topUp();if(!(R.count(S,tool)>0))tool=firstPiece();
  after(r.events,r.n<r.total?isleW(r.total-r.n===1?'left1':'left',{n:r.total-r.n}):null);return true}

const scenery=new THREE.Group();world.add(scenery);const clouds=new THREE.Group();world.add(clouds);
let sceneKind=null,sceneAnim=null;
const SKY={sky:'linear-gradient(#4f9db6 0%,#9fd0cf 30%,#fbe6b4 58%,#f3b08e 80%,#d99a96 100%)',   /* heaven all around (Joel 27 Nov); was dusk purple */sea:'linear-gradient(#1f3a7a 0%,#4f6aa8 40%,#e8957a 70%,#ffcf8a 88%,#ffe2a8 100%)'};
function voxBuild(Vx,extra){const k3=(x,y,z)=>x+','+y+','+z,buf={};
  const solid=(x,y,z)=>{const m=Vx.get(k3(x,y,z));return !!m&&m!=='lamp'&&m!=='pond'};
  const side=(m,d)=>m==='grass'?(d[1]===1?'grass':d[1]===-1?'dirt':'side'):m==='sand'?(d[1]===1?'sand':'sandS'):m;
  const add=(id,px,py,pz,w,h,dd,f,ao)=>{const col=FLWC[id];if(col)id='flw';const a=buf[id]||(buf[id]={p:[],n:[],u:[],c:[],i:[]}),b=a.p.length/3;   /* heart round 3 (speed): all flowers in one mesh, colour in the corners */
    f.v.forEach((v,j)=>{a.p.push(px+v[0]*w,py+v[1]*h,pz+v[2]*dd);a.n.push(...f.d);a.u.push(j===1||j===2?1:0,j>=2?1:0);const s=ao?ao[j]:1;if(col)a.c.push(col.r*s,col.g*s,col.b*s);else a.c.push(s,s,s)});a.i.push(b,b+1,b+2,b,b+2,b+3)};
  /* soft corner shading: each corner of a face is darker the more blocks crowd round it */
  const AOV=[.52,.68,.84,1].map(v=>Math.pow(v,2.2));   /* the same corner shading in true colour */
  Vx.forEach((m,k)=>{const[x,y,z]=k.split(',').map(Number);
    if(m[0]==='M'){const vis=FACES.map(f=>!solid(x+f.d[0],y+f.d[1],z+f.d[2]));const id=m;const a=buf[id]||(buf[id]={p:[],n:[],u:[],c:[],i:[]}),g=buf.G||(buf.G={p:[],n:[],u:[],c:[],i:[]});gemBlock(a,g,x,y,z,vis);return}
    FACES.forEach(f=>{const nx=x+f.d[0],ny=y+f.d[1],nz=z+f.d[2];if(solid(nx,ny,nz)&&m!=='lamp')return;if(m==='lamp'&&Vx.get(k3(nx,ny,nz))&&Vx.get(k3(nx,ny,nz))!=='lamp')return;
      if(extra.skipTop&&extra.skipTop(x,y,z,f))return;
      const ax=f.d[0]?0:f.d[1]?1:2,t1=(ax+1)%3,t2=(ax+2)%3;
      const ao=f.v.map(v=>{const o=[nx,ny,nz],s1=o.slice(),s2=o.slice(),c=o.slice();s1[t1]+=v[t1]?1:-1;s2[t2]+=v[t2]?1:-1;c[t1]+=v[t1]?1:-1;c[t2]+=v[t2]?1:-1;
        const a1=solid(...s1),a2=solid(...s2),cc=solid(...c);return AOV[a1&&a2?0:3-(a1+a2+cc)]});
      add(side(m,f.d),x,y,z,1,1,1,f,ao)})});
  (extra.small||[]).forEach(s=>FACES.forEach(f=>add(s[0],s[1],s[2],s[3],s[4],s[5],s[6],f)));
  const grp=new THREE.Group();for(const id in buf){const a=buf[id],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));if(a.c.length===a.p.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));
    geo.setIndex(a.p.length/3>65000?new THREE.Uint32BufferAttribute(a.i,1):new THREE.Uint16BufferAttribute(a.i,1));grp.add(new THREE.Mesh(geo,scnMat(id)))}
  return grp}
function glowSprite(size,c){const gc=document.createElement('canvas');gc.width=gc.height=64;const gg=gc.getContext('2d'),gr=gg.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c||'rgba(255,236,190,.9)');gr.addColorStop(1,'rgba(255,220,150,0)');gg.fillStyle=gr;gg.fillRect(0,0,64,64);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.setScalar(size);return sp}
/* trees of three kinds, made of blocks */
function oak(put,x,y,z,r,leaf){const h=3+((r()*2)|0);for(let i=0;i<h;i++)put(x,y+i,z,'trunk');
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const d=Math.abs(dx)+Math.abs(dz);if(d<=3&&!(Math.abs(dx)===2&&Math.abs(dz)===2))put(x+dx,y+h,z+dz,leaf||'leaf');if(d<=2)put(x+dx,y+h+1,z+dz,d<2?(leaf||'leaf2'):(leaf||'leaf'));if(d<=1)put(x+dx,y+h+2,z+dz,leaf||'leaf2')}}
function pine(put,x,y,z){for(let i=0;i<2;i++)put(x,y+i,z,'trunk');let r=2;for(let i=2;i<7;i++){for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(Math.abs(dx)+Math.abs(dz)<=r)put(x+dx,y+i,z+dz,'pine');if(i%2===1)r=Math.max(0,r-1)}put(x,y+7,z,'pine')}
function palm(put,x,y,z,r){let px=x,pz=z;const lean=[[1,0],[-1,0],[0,1],[0,-1]][(r()*4)|0];for(let i=0;i<6;i++){put(px,y+i,pz,'trunk');if(i===2||i===4){px+=lean[0];pz+=lean[1]}}
  const top=y+6;put(px,top,pz,'palm');[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(d=>{put(px+d[0],top,pz+d[1],'palm');put(px+2*d[0],top-1,pz+2*d[1],'palm')})}
/* ---------- Heaven all around, with the city (Joel 27 Nov 2026, from his picture: "far in the distance ... the scale is just breathtaking ...
   something like this around you"; he picked "Heaven all around + city" on docs/rock-world/heaven-looks.html).
   In the sky scene, the island floats inside a huge glowing sky: a sky dome (teal above, pale gold round the light, warm peach below),
   one great light far off with long breathing rays, a bowl of soft gold-lit clouds at every height (well below the island too, so it
   shows in the normal steep view), drifting sparkles, and the gold city very small in the heart of the light (Revelation 21:23).
   It is drawn first in its own far layer, and that layer turns exactly with the camera, like a real sky, so nothing slides.
   Draw jobs: sky 1, light 1, clouds 1, rays 1, sparkles 1, city 1, its cloud bank 1. ---------- */
{let seed=4242;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};const UTh=UT;
  hvBg=new THREE.Scene();hvCam=new THREE.PerspectiveCamera(FOV,1,1,6000);
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
  const glowT=(st,size)=>{const z=size||64,c=cv(z),g=c.getContext('2d'),gr=g.createRadialGradient(z/2,z/2,0,z/2,z/2,z/2);st.forEach(([p,q])=>gr.addColorStop(p,q));g.fillStyle=gr;g.fillRect(0,0,z,z);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
  const gs=(map,c,op)=>new THREE.Sprite(new THREE.SpriteMaterial({map,color:c||0xffffff,transparent:true,opacity:op==null?1:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  const gapTex=glowT([[0,'rgba(255,255,255,1)'],[.12,'rgba(255,250,230,.95)'],[.35,'rgba(255,236,190,.4)'],[1,'rgba(255,220,160,0)']],128);
  const rayT=(()=>{const W=32,Hh=128,c=cv(W,Hh),g=c.getContext('2d'),im=g.createImageData(W,Hh),d=im.data;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const v=1-y/(Hh-1),u=Math.abs(x/(W-1)*2-1),side=Math.pow(Math.max(0,1-u*u),1.6),top=Math.min(1,(1-v)*12),i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=255;d[i+3]=Math.max(0,Math.min(255,255*Math.pow(v,1.5)*side*top|0))}g.putImageData(im,0,0);return new THREE.CanvasTexture(c)})();
  const rayM=(c,str)=>new THREE.ShaderMaterial({uniforms:{uMap:{value:rayT},uT:UTh,uC:{value:c},uS:{value:str}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'attribute float aPh;varying vec2 vUv;varying float vPh;void main(){vUv=uv;vPh=aPh;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D uMap;uniform float uT;uniform vec3 uC;uniform float uS;varying vec2 vUv;varying float vPh;\nvoid main(){float a=texture2D(uMap,vUv).a*uS*(.68+.32*sin(uT*.55+vPh));gl_FragColor=vec4(uC,a);\n#include <encodings_fragment>\n}'});
  const rayG=list=>{const p=[],u=[],ph=[],ix=[],Z=new THREE.Vector3(0,0,1);list.forEach(r=>{const dd=r.e.clone().sub(r.s),sdv=dd.clone().cross(Z).normalize(),b=p.length/3;
      [[r.s,-r.w0,1,0],[r.s,r.w0,1,1],[r.e,r.w1,0,1],[r.e,-r.w1,0,0]].forEach(([q,w0,v,uu])=>{p.push(q.x+sdv.x*w0/2,q.y+sdv.y*w0/2,q.z+sdv.z*w0/2);u.push(uu,v);ph.push(r.ph)});ix.push(b,b+1,b+2,b,b+2,b+3)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('aPh',new THREE.Float32BufferAttribute(ph,1));g.setIndex(ix);return g};
  /* where the great light is: far behind the island from the first view (yaw .75), a little right of centre and just above the horizon */
  const SUN=new THREE.Vector3(.44*Math.tan(FOV*Math.PI/360)*1.33,(1-2*.27)*Math.tan(FOV*Math.PI/360),-1).normalize().applyEuler(new THREE.Euler(-.07,.75,0,'YXZ')),SUND=1500;
  /* the sky dome */
  const skyMat=new THREE.ShaderMaterial({depthWrite:false,depthTest:false,side:THREE.BackSide,
    uniforms:{uSun:{value:SUN},cTop:{value:col(0x4f9db6)},cHigh:{value:col(0x9fd0cf)},cBand:{value:col(0xfbe6b4)},cBandFar:{value:col(0xf6c9a0)},cLow:{value:col(0xf3b08e)},cDeep:{value:col(0xd99a96)},cGlow:{value:col(0xfff3d6)}},
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 uSun,cTop,cHigh,cBand,cBandFar,cLow,cDeep,cGlow;varying vec3 vD;\nvoid main(){vec3 d=normalize(vD);float e=d.y-uSun.y;float s=max(0.,dot(d,uSun));\n'+
      'vec3 c=mix(cBandFar,cBand,pow(s,2.));c=mix(c,cHigh,smoothstep(.04,.4,e));c=mix(c,cTop,smoothstep(.35,.95,e));c=mix(c,cLow,1.-smoothstep(-.32,-.02,e));c=mix(c,cDeep,1.-smoothstep(-.95,-.35,e));\n'+
      'c+=cGlow*(pow(s,4.)*.08+pow(s,16.)*.3+pow(s,90.)*.8);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(2000,40,24),skyMat);dome.renderOrder=-10;dome.frustumCulled=false;hvBg.add(dome);
  /* the great light, breathing slowly */
  const bigGlow=gs(gapTex,col(0xfff1d4),.72);bigGlow.renderOrder=1;bigGlow.position.copy(SUN).multiplyScalar(SUND*.95);bigGlow.scale.setScalar(SUND*.95*.5);hvBg.add(bigGlow);
  /* soft billboard clouds: 8 painted puffs in one 512 x 512 picture (surface slope in red/green, height in blue, thickness in alpha),
     so the side facing the great light is lit gold and the far side stays lilac-grey */
  const puffTex=(()=>{const W=512,d=new Uint8Array(W*W*4),S0=seed;seed=4040;const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
    for(let cell=0;cell<8;cell++){const ox=(cell%2)*256,oy=Math.floor(cell/2)*128,base=18+rnd()*8,C=[],n=6+Math.floor(rnd()*5),h=new Float32Array(256*128);
      for(let i=0;i<n;i++){const t=(i+.5)/n,mid=1-Math.abs(t-.5)*2,r=18+mid*(30+rnd()*20)+rnd()*8;C.push([28+t*200+(rnd()-.5)*18,base+r*.5+rnd()*8,r])}
      for(let i=0;i<6;i++){const x=55+rnd()*146;C.push([x,base+34+rnd()*36*(1-Math.abs(x-128)/128),12+rnd()*18])}
      for(let y=0;y<128;y++)for(let x=0;x<256;x++){let m=0;for(const[a,b,r]of C){const q=r*r-(x-a)*(x-a)-(y-b)*(y-b);if(q>0){const v=Math.sqrt(q);if(v>m)m=v}}h[y*256+x]=m}
      for(let y=0;y<128;y++)for(let x=0;x<256;x++){const g=(xx,yy)=>h[Math.min(127,Math.max(0,yy))*256+Math.min(255,Math.max(0,xx))],m=g(x,y);
        let nx=-(g(x+2,y)-g(x-2,y)),ny=-(g(x,y+2)-g(x,y-2)),nz=6;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;
        const a=ss(0,12,m)*ss(base-8,base+12,y)*(.9+.1*rnd()),i=((oy+y)*W+ox+x)*4;
        d[i]=Math.round((nx*.5+.5)*255);d[i+1]=Math.round((ny*.5+.5)*255);d[i+2]=Math.round(Math.min(1,Math.max(0,(y-base)/80))*255);d[i+3]=Math.round(a*255)}}
    seed=S0;const t=new THREE.DataTexture(d,W,W,THREE.RGBAFormat);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
  const cloudMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
    uniforms:{uMap:{value:puffTex},uSunPos:{value:SUN.clone().multiplyScalar(SUND)},cLit:{value:col(0xffaa68)},cLitNear:{value:col(0xffe4b2)},cShade:{value:col(0x7682b4)},cShadeNear:{value:col(0xab9cbc)},cRim:{value:col(0xffe3a4)},cSky:{value:col(0xcfe6ea)}},
    vertexShader:'attribute vec2 aCorner;attribute vec2 aSize;attribute float aFlip;attribute float aA;uniform vec3 uSunPos;varying vec2 vUv;varying vec3 vL;varying float vWarm;varying float vA;varying float vFlip;\n'+
      'void main(){vUv=uv;vFlip=aFlip;vA=aA;vec4 c=modelViewMatrix*vec4(position,1.);vec3 sv=(viewMatrix*vec4(uSunPos,1.)).xyz;vL=normalize(sv-c.xyz);vWarm=dot(normalize(position),normalize(uSunPos));c.xy+=aCorner*aSize;gl_Position=projectionMatrix*c;}',
    fragmentShader:'uniform sampler2D uMap;uniform vec3 cLit,cLitNear,cShade,cShadeNear,cRim,cSky;varying vec2 vUv;varying vec3 vL;varying float vWarm;varying float vA;varying float vFlip;\n'+
      'void main(){vec4 t=texture2D(uMap,vUv);if(t.a<.01)discard;vec3 n=vec3((t.r*2.-1.)*vFlip,t.g*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 L=normalize(vL);\n'+
      'float w=smoothstep(-.3,1.,vWarm);vec2 d2=L.xy/max(.001,length(L.xy));float lit=smoothstep(-.3,.7,dot(n.xy,d2)*.9+L.z*.35-.05);vec3 c=mix(mix(cShade,cShadeNear,w*w),mix(cLit,cLitNear,w*w*w),lit);c=mix(c,cSky,max(0.,n.y)*(1.-lit)*.35);\n'+
      'float back=max(0.,-L.z);c+=cRim*(pow(1.-n.z,1.4)*.7+(1.-t.a)*.6)*back*(.3+w*w*1.4);c*=.8+.32*t.b;gl_FragColor=vec4(c,t.a*vA);\n#include <encodings_fragment>\n}'});
  {const sunEl=Math.asin(SUN.y),az0=Math.atan2(SUN.x,SUN.z),D2R=Math.PI/180;seed=6262;
    const P=[],bands=[[48,-70,-26,30,44,300],[62,-28,-5,17,30,400],[40,-6,26,13,24,480],[12,-10,4,8,13,520]];   /* [count, lowest and highest (degrees from the light's height), width (degrees), distance] */
    bands.forEach(([cnt,e0,e1,w0,w1,R],bi)=>{for(let i=0;i<cnt;i++){let az=bi===3?az0+(rnd()-.5)*70*D2R:(i+rnd())/cnt*Math.PI*2,el=(e0+rnd()*(e1-e0))*D2R+sunEl;el=Math.max(-86*D2R,el);
        const off=Math.acos(Math.max(-1,Math.min(1,Math.cos(el)*Math.cos(sunEl)*Math.cos(az-az0)+Math.sin(el)*Math.sin(sunEl))))/D2R;
        if(bi===2&&off<22&&el>sunEl-4*D2R)continue;if(bi===3&&off<7)continue;   /* keep the light itself open */
        const W=(w0+rnd()*(w1-w0))*D2R,r=R*(.94+rnd()*.12);P.push({r,v:new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(r),hw:r*Math.tan(W/2),cell:Math.floor(rnd()*8),fl:rnd()<.5?-1:1,a:.82+rnd()*.16})}});
    P.sort((a,b)=>b.r-a.r);
    const pos=[],cor=[],siz=[],uv=[],fl=[],al=[],ix=[];P.forEach((q,j)=>{const u0=(q.cell%2)*.5,v0=Math.floor(q.cell/2)*.25;
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y])=>{pos.push(q.v.x,q.v.y,q.v.z);cor.push(x,y);siz.push(q.hw,q.hw*.5);const ux=q.fl>0?(x+1)/2:(1-x)/2;uv.push(u0+ux*.5,v0+(y+1)/2*.25);fl.push(q.fl);al.push(q.a)});
      const b=j*4;ix.push(b,b+1,b+2,b,b+2,b+3)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aCorner',new THREE.Float32BufferAttribute(cor,2));g.setAttribute('aSize',new THREE.Float32BufferAttribute(siz,2));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aFlip',new THREE.Float32BufferAttribute(fl,1));g.setAttribute('aA',new THREE.Float32BufferAttribute(al,1));g.setIndex(ix);
    const m=new THREE.Mesh(g,cloudMat);m.frustumCulled=false;m.renderOrder=4;hvBg.add(m);
    /* long rays fanning out from the light */
    const L=[],n=26;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+(rnd()-.5)*.18,len=SUND*(.55+rnd()*1.1)*(i%3===0?1.5:1),w=len*(.07+rnd()*.1);
      L.push({s:new THREE.Vector3(Math.cos(a)*30,Math.sin(a)*30,0),e:new THREE.Vector3(Math.cos(a)*len,Math.sin(a)*len,0),w0:24,w1:w,ph:rnd()*6.3})}
    const hold=new THREE.Group();hold.position.copy(SUN).multiplyScalar(SUND*.9);hold.lookAt(0,0,0);const rays=new THREE.Mesh(rayG(L),rayM(col(0xfff0cc),.28));rays.renderOrder=5;rays.frustumCulled=false;hold.add(rays);hvBg.add(hold)}
  /* sparkles and a few short light streaks drifting everywhere (one draw job) */
  {const N=700,p=[],sz=[],ph=[],k=[];seed=5151;
    for(let i=0;i<N;i++){const st=i<64,u=rnd()*2-1,a=rnd()*6.283,r=40+rnd()*260,y=st?-.15-rnd()*.6:u*.9-.1,h=Math.sqrt(Math.max(0,1-y*y));
      p.push(Math.cos(a)*h*r,y*r,Math.sin(a)*h*r);sz.push(st?12+rnd()*12:2.2+rnd()*3.4);ph.push(rnd()*60);k.push(st?1:0)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(sz,1));g.setAttribute('aPh',new THREE.Float32BufferAttribute(ph,1));g.setAttribute('aK',new THREE.Float32BufferAttribute(k,1));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{uT:UTh,uPx:{value:renderer.getPixelRatio()},uC:{value:col(0xfff2d2)}},
      vertexShader:'attribute float aS;attribute float aPh;attribute float aK;uniform float uT;uniform float uPx;varying float vA;varying float vK;varying float vAng;\n'+
        'void main(){vec3 p=position+vec3(sin(uT*.07+aPh),sin(uT*.05+aPh*1.7)*.7,cos(uT*.06+aPh*.7))*length(position)*.03;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;\n'+
        'float tw=.5+.5*sin(uT*(1.1+fract(aPh)*1.6)+aPh*3.);vA=aK>.5?.35+.4*sin(uT*.3+aPh):.35+.65*tw;vK=aK;vAng=aPh;gl_PointSize=aS*uPx*(aK>.5?1.:.75+.5*tw);}',
      fragmentShader:'uniform vec3 uC;varying float vA;varying float vK;varying float vAng;\nvoid main(){vec2 q=gl_PointCoord-.5;float a;\n'+
        'if(vK<.5){float r=length(q)*2.;a=smoothstep(1.,0.,r);a=a*a*.7+smoothstep(.4,0.,r)*.6;}else{float c=cos(vAng),s=sin(vAng);vec2 r=vec2(c*q.x+s*q.y,c*q.y-s*q.x);a=smoothstep(.07,0.,abs(r.y))*smoothstep(.5,.05,abs(r.x));}\n'+
        'gl_FragColor=vec4(uC,a*vA);\n#include <encodings_fragment>\n}'});
    const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.renderOrder=6;hvBg.add(pt)}
  /* the gold city, tiny and far away in the heart of the light (Revelation 21:23: the glory of God gives it light) */
  {const city=new THREE.Group();seed=4242;
    const cityMat=new THREE.ShaderMaterial({uniforms:{uT:UTh,uB:{value:.6}},transparent:true,
      vertexShader:'attribute vec3 aC;varying vec3 vC;varying vec3 vP;void main(){vC=aC;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform float uT;uniform float uB;varying vec3 vC;varying vec3 vP;\nvoid main(){float s=mod(uT*1.5,40.)-20.;float band=smoothstep(1.8,0.,abs(vP.x-s+vP.y*.35))*.5;float tw=.9+.1*sin(uT*1.1+vP.x*.9+vP.y*.6);gl_FragColor=vec4(vC*uB*(tw+band),1.);\n#include <encodings_fragment>\n}'});
    const a={p:[],c:[],i:[]},LO=col(0xd6953a),HI=col(0xfff0c6),PEARL=new THREE.Color(1.25,1.2,1.15),tmp=new THREE.Color(),v=new THREE.Vector3();
    const add=(geo,m,pearl)=>{const Pp=geo.attributes.position,b=a.p.length/3;for(let i=0;i<Pp.count;i++){v.fromBufferAttribute(Pp,i).applyMatrix4(m);a.p.push(v.x,v.y,v.z);const c=pearl?PEARL:tmp.copy(LO).lerp(HI,Math.min(1,Math.max(0,v.y/8)));a.c.push(c.r,c.g,c.b)}
      if(geo.index)for(let i=0;i<geo.index.count;i++)a.i.push(b+geo.index.getX(i));else for(let i=0;i<Pp.count;i++)a.i.push(b+i);geo.dispose()};
    const M=(x,y,z,ry)=>new THREE.Matrix4().makeRotationY(ry||0).setPosition(x,y,z);
    const bx=(w0,h,d,x,y,z,pearl)=>add(new THREE.BoxGeometry(w0,h,d),M(x,y+h/2,z),pearl),roof=(r,h,x,y,z)=>add(new THREE.ConeGeometry(r,h,4,1),M(x,y+h/2,z,Math.PI/4));
    bx(15,1.8,.5,0,0,0);bx(.5,1.8,5,-7.5,0,-2.5);bx(.5,1.8,5,7.5,0,-2.5);for(let x=-7;x<=7;x+=1)bx(.45,.4,.55,x,1.8,0);
    [-7.5,-2.6,2.6,7.5].forEach(x=>{bx(1.2,3.4,1.2,x,0,.1);roof(.95,1.2,x,3.4,.1)});
    [-5.05,0,5.05].forEach(x=>{bx(.9,1.25,.2,x,0,.32,true);add(new THREE.CircleGeometry(.45,10,0,Math.PI),M(x,1.25,.42),true)});   /* pearl gates */
    for(let i=0;i<16;i++){const x=-6.5+i*.87+(rnd()-.5)*.4,h=2.4+rnd()*3.4,w0=.8+rnd()*.7;bx(w0,h,w0,x,0,-1.4-rnd()*2.4);if(rnd()<.45)roof(w0*.75,1,x,h,-2.2)}
    bx(1.8,7.6,1.8,0,0,-2.6);add(new THREE.ConeGeometry(.9,2.6,4,1),M(0,7.6+1.3,-2.6,Math.PI/4));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(a.c,3));g.setIndex(a.i);const cm=new THREE.Mesh(g,cityMat);cm.renderOrder=2;city.add(cm);
    seed=99;const L=[];for(let i=0;i<9;i++){const x=-15+(i+.5)*30/9+(rnd()-.5)*2,cw=3+rnd()*4;L.push([x,(rnd()-.5)*.8,(rnd()-.5)*6,cw,1.1+rnd()*1.2,2+rnd()*3]);if(rnd()<.55&&Math.abs(x)<11.4)L.push([x+(rnd()-.5)*2,.9+rnd()*.5,(rnd()-.5)*6,cw*.6,1+rnd()*.6,2+rnd()*2])}
    const cb={p:[],c:[],i:[]};L.forEach(q0=>{const q=[q0[0],q0[1]-.6,q0[2]-1,q0[3],q0[4],q0[5]],c=col(q[1]>0?0xffe8d0:0xe8c8e0).multiplyScalar(1-Math.abs(q[0])/40);
      FACES.forEach(f=>{const b=cb.p.length/3,k=f.d[1]>0?1:f.d[1]<0?.62:.82;f.v.forEach(v=>{cb.p.push(q[0]+(v[0]-.5)*q[3],q[1]+(v[1]-.5)*q[4],q[2]+(v[2]-.5)*q[5]);cb.c.push(c.r*k,c.g*k,c.b*k)});cb.i.push(b,b+1,b+2,b,b+2,b+3)})});
    const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(cb.p,3));g2.setAttribute('color',new THREE.Float32BufferAttribute(cb.c,3));g2.setIndex(cb.i);
    const bm=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.4,depthWrite:false,fog:false,side:THREE.DoubleSide});bm.userData.lin=1;const bank=new THREE.Mesh(g2,bm);bank.renderOrder=3;city.add(bank);
    city.position.copy(SUN).multiplyScalar(760);city.lookAt(0,city.position.y,0);city.scale.setScalar(2.6);hvBg.add(city)}
  hvSun=SUN;lookYaw=Math.atan2(SUN.x,SUN.z)+Math.PI;   /* ✨ Look up faces the great light */
  hvPlace=()=>{};   /* the far layer copies the camera every picture (see paint), so nothing to place on resize */
}
function buildScenery(kind){
  scenery.children.slice().forEach(c=>{scenery.remove(c);c.traverse(o=>{if(o.geometry)o.geometry.dispose()})});clouds.children.slice().forEach(c=>{clouds.remove(c);c.geometry.dispose()});
  const Vx=new Map(),k3=(x,y,z)=>x+','+y+','+z,put=(x,y,z,m)=>Vx.set(k3(x,y,z),m),small=[];let sd=kind==='sea'?57:91;const r=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
  const E=LAND,inPlot=(x,z)=>x>=-E&&x<P&&z>=-E&&z<P+E,gap=(x,z)=>x>=P+1&&x<P+4&&Math.abs(z+.5-MID)<10,inMid=(x,z)=>x>=P+4&&x<P+12&&z>=MID-4&&z<MID+4;
  /* how far out from the middle, with the extra land taken off, so the edge keeps its shape round a bigger island */
  const ax=x=>Math.max(0,Math.abs(x+.5-(MID-E/2))-E/2),az=z=>Math.max(0,Math.abs(z+.5-MID)-E),dist=(x,z)=>Math.max(ax(x),az(z))*.55+Math.hypot(ax(x),az(z))*.45,R0=P/2+5;
  const GEMS=['Mk','Mt','Mp','Ml','Mf'];const anim={water:[],fall:null,boat:null,foam:null};
  const lamps=[[-1-E,-1-E],[P,-1-E],[-1-E,P+E],[P,P+E]];
  if(kind==='sky'){
    /* the floating island: a grass ring, cliffs narrowing below in bands, vines, a pond with a waterfall, little floating rocks */
    for(let x=-10-E;x<P+4;x++)for(let z=-10-E;z<P+10+E;z++){if(inPlot(x,z)||gap(x,z)||x>=P+4)continue;if(dist(x,z)<R0+Math.sin(x*.7)*1.3+Math.cos(z*.6)*1.3)put(x,-1,z,'grass')}
    for(let y=-2;y>=-16;y--){const kk=-y-1;for(let x=-10-E;x<P+4;x++)for(let z=-10-E;z<P+10+E;z++){if((gap(x,z)&&!inPlot(x,z))||x>=P+4)continue;
      if(dist(x,z)<R0-kk*1.15+Math.sin(x*.5+y)*1.6+Math.cos(z*.45-y)*1.6-(kk>9?(kk-9)*1.2:0))put(x,y,z,y>=-3?'dirt':(((y+x*0+((x*7+z*3)%5))%4===0)?'cliff2':(y%3===0?'cliff3':'cliff')))}}
    /* gem crystals out of the cliffs (cut like the gems you build with) */
    Vx.forEach((m,k)=>{if(m.indexOf('cliff')!==0)return;const[x,y,z]=k.split(',').map(Number);if(y>-4)return;
      for(const d of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]])if(!Vx.has(k3(x+d[0],y+d[1],z+d[2]))&&r()<.035){const g=GEMS[(r()*GEMS.length)|0];put(x+d[0],y+d[1],z+d[2],g);if(r()<.5)put(x+2*d[0],y+2*d[1],z+2*d[2],g);break}});
    /* vines hanging under the grass edge */
    Vx.forEach((m,k)=>{if(m!=='grass')return;const[x,y,z]=k.split(',').map(Number);for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){if(Vx.has(k3(x+d[0],-1,z+d[1]))||Vx.has(k3(x+d[0],-2,z+d[1]))||inPlot(x+d[0],z+d[1]))continue;
      if(r()<.35){const len=1+r()*3;small.push(['leaf2',x+.5+d[0]*.46-.06,-1-len,z+.5+d[1]*.46-.06,.12,len,.12])}}});
    /* a pond on the west side whose water runs off the edge in a waterfall */
    let pz=MID-2,px=-1-E;for(let x=-1-E;x>-12-E;x--)if(Vx.get(k3(x,-1,pz))==='grass')px=x;else break;
    for(let x=px;x<px+3;x++)for(let z=pz-1;z<pz+2;z++)if(Vx.get(k3(x,-1,z))==='grass')put(x,-1,z,'pond');
    const fall=new THREE.Mesh(new THREE.PlaneGeometry(1.6,18),scnMat('fall'));fall.position.set(px-.05,-9.8,pz+.5);fall.rotation.y=Math.PI/2;scenery.add(fall);anim.fall=scnMat('fall').map;
    const mist=glowSprite(5,'rgba(220,235,255,.55)');mist.position.set(px-.4,-18,pz+.5);scenery.add(mist);
    /* trees, lamps and little gems on the grass ring (never on the plot or next to it) */
    const ring=[];Vx.forEach((m,k)=>{const[x,y,z]=k.split(',').map(Number);if(m==='grass'&&y===-1&&!inMid(x,z)&&x<P+3&&Math.max(ax(x),az(z))>=P/2+3.5)ring.push([x,z])});
    lamps.forEach(c=>{for(let i=0;i<3;i++)put(c[0],i,c[1],'post');put(c[0],3,c[1],'lamp')});
    const busy=(x,z)=>{for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(Vx.has(k3(x+dx,0,z+dz))||Vx.get(k3(x+dx,-1,z+dz))==='pond')return true;return lamps.some(c=>Math.abs(c[0]-x)<3&&Math.abs(c[1]-z)<3)};
    let trees=0;for(let i=0;i<400&&trees<22;i++){const p=ring[(r()*ring.length)|0];if(busy(p[0],p[1]))continue;const t=r();if(t<.5)oak(put,p[0],0,p[1],r);else if(t<.8)pine(put,p[0],0,p[1]);else oak(put,p[0],0,p[1],r,'bloss');trees++}
    for(let i=0;i<14;i++){const p=ring[(r()*ring.length)|0];if(!busy(p[0],p[1]))put(p[0],0,p[1],GEMS[(r()*GEMS.length)|0])}
    for(let i=0;i<70;i++){const p=ring[(r()*ring.length)|0];if(Vx.has(k3(p[0],0,p[1])))continue;const fx=p[0]+.2+r()*.5,fz=p[1]+.2+r()*.5,c=['fr','fy','fw','fp','fo','fk'][(r()*6)|0];small.push(['fs',fx+.11,0,fz+.11,.08,.25,.08],[c,fx,.25,fz,.3,.3,.3])}
    /* little rocks floating near the island */
    [[-16-E,-4,4],[P+6,-7,-10-E],[-12-E,-9,P+6+E],[MID,-11,P+14+E],[P+50,-6,P+8],[-6,2,-14-E]].forEach(fr=>{for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(Math.abs(dx)+Math.abs(dz)>1&&r()<.5)continue;put(fr[0]+dx,fr[1],fr[2]+dz,'grass');put(fr[0]+dx,fr[1]-1,fr[2]+dz,'cliff')}put(fr[0],fr[1]-2,fr[2],'cliff');if(r()<.6)put(fr[0],fr[1]+1,fr[2],GEMS[(r()*GEMS.length)|0])});
    addFeatures(Vx);scenery.add(voxBuild(Vx,{small,skipTop:(x,y,z,f)=>f.d[1]===1&&y===-1&&inPlot(x,z)}));
    const pond=new THREE.Mesh(new THREE.PlaneGeometry(3,3),scnMat('pond'));pond.rotation.x=-Math.PI/2;pond.position.set(px+1.5,-.05,pz+.5);scenery.add(pond);anim.pond=scnMat('pond').map;
  }else{
    /* the rock in the sea: a beach round the plot, wet sand at the water's edge, boulders with gems, palms, a jetty and a boat */
    for(let x=-10-E;x<P+4;x++)for(let z=-10-E;z<P+10+E;z++){if(inPlot(x,z)||gap(x,z)||x>=P+4)continue;const d=dist(x,z),edge=R0-.5+Math.sin(x*.8+z*.3)*1.4;
      if(d<edge)put(x,-1,z,'sand');else if(d<edge+2.4)put(x,-2,z,'wet')}
    for(let y=-2;y>=-6;y--)for(let x=-6-E;x<P+4;x++)for(let z=-6-E;z<P+6+E;z++){if(Vx.has(k3(x,y,z))||(gap(x,z)&&!inPlot(x,z)))continue;if(dist(x,z)<R0-1-(-y-2)*.4)put(x,y,z,'cliff')}
    /* boulders with crystals */
    [[-7-E,-6-E],[-8-E,P+3+E],[P+1,-8-E],[MID-3,P+4+E]].forEach(c=>{for(let dx=0;dx<4;dx++)for(let dz=0;dz<4;dz++){const hh=1+((dx*3+dz*5)%3)-(dx===0||dx===3||dz===0||dz===3?1:0);for(let y=-1;y<hh;y++)put(c[0]+dx,y,c[1]+dz,(y+dx+dz)%4===0?'cliff2':'stone')}
      for(let i=0;i<3;i++){const gx=c[0]+1+((r()*2)|0),gz=c[1]+1+((r()*2)|0);let top=-1;for(let y=4;y>=-1;y--)if(Vx.has(k3(gx,y,gz))){top=y;break}put(gx,top+1,gz,GEMS[(r()*GEMS.length)|0])}});
    lamps.forEach(c=>{for(let i=0;i<3;i++)put(c[0],i,c[1],'post');put(c[0],3,c[1],'lamp')});
    const beach=[];Vx.forEach((m,k)=>{const[x,y,z]=k.split(',').map(Number);if(m==='sand'&&y===-1&&!inMid(x,z)&&x<P+3&&Math.max(ax(x),az(z))>=P/2+3)beach.push([x,z])});
    const busy=(x,z)=>{for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Vx.has(k3(x+dx,0,z+dz)))return true;return lamps.some(c=>Math.abs(c[0]-x)<3&&Math.abs(c[1]-z)<3)||Math.abs(x+.5-MID)<3&&z>P+E};
    let trees=0;for(let i=0;i<300&&trees<14;i++){const p=beach[(r()*beach.length)|0];if(busy(p[0],p[1]))continue;if(r()<.7)palm(put,p[0],0,p[1],r);else oak(put,p[0],0,p[1],r);trees++}
    for(let i=0;i<40;i++){const p=beach[(r()*beach.length)|0];if(Vx.has(k3(p[0],0,p[1])))continue;small.push([['fw','fk','fo'][(r()*3)|0],p[0]+.3+r()*.4,0,p[1]+.3+r()*.4,.22,.12,.18])}   /* shells */
    /* the jetty */
    for(let z=P+1+E;z<P+12+E;z++){put(MID-1,-1,z,'plank');put(MID,-1,z,'plank');if(z%3===0){put(MID-1,-2,z,'trunk');put(MID,-2,z,'trunk');put(MID-1,-3,z,'trunk');put(MID,-3,z,'trunk')}}
    addFeatures(Vx);scenery.add(voxBuild(Vx,{small,skipTop:(x,y,z,f)=>f.d[1]===1&&y===-1&&inPlot(x,z)}));
    /* a little boat that bobs */
    const bv=new Map(),bput=(x,y,z,m)=>bv.set(x+','+y+','+z,m);for(let x=0;x<5;x++)for(let z=0;z<2;z++){bput(x,0,z,'hull');if(x>0&&x<4)bput(x,1,z,(z===0||z===1)?'hull':'hull')}for(let y=1;y<5;y++)bput(2,y,0,'trunk');for(let y=2;y<5;y++)bput(2,y,1,'sail');
    const boat=voxBuild(bv,{});boat.position.set(MID+2,-1.7,P+9+E);scenery.add(boat);anim.boat=boat;
    /* the sea: two layers of moving water, and foam round the beach */
    const wtex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=Math.sin(x*.2+Math.sin(y*.15)*2)*.5+Math.sin(y*.3+x*.05)*.5;
      g.fillStyle='rgb('+(30+v*14|0)+','+(98+v*22|0)+','+(170+v*26|0)+')';g.fillRect(x,y,1,1)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(40,40);return t})();
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(420,420),new THREE.MeshPhongMaterial({map:wtex,emissive:0x0a3060,emissiveIntensity:.35,shininess:90,specular:0xffe8c0,envMap:skyEnv,combine:THREE.MixOperation,reflectivity:.3}));
    sea.rotation.x=-Math.PI/2;sea.position.set(MID,-1.55,MID);scenery.add(sea);
    const gtex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.clearRect(0,0,64,64);for(let i=0;i<70;i++){g.fillStyle='rgba(255,240,210,'+(.25+Math.random()*.5)+')';g.fillRect((Math.random()*64)|0,(Math.random()*64)|0,1+((Math.random()*3)|0),1)}
      const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,30);return t})();
    const glint=new THREE.Mesh(new THREE.PlaneGeometry(420,420),new THREE.MeshBasicMaterial({map:gtex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6}));
    glint.rotation.x=-Math.PI/2;glint.position.set(MID,-1.52,MID);scenery.add(glint);anim.water=[wtex,gtex];
    const fq=[];Vx.forEach((m,k)=>{const[x,y,z]=k.split(',').map(Number);if(y!==-2||m!=='wet')return;for(const d of [[1,0],[-1,0],[0,1],[0,-1]])if(!Vx.has(k3(x+d[0],-2,z+d[1]))&&!Vx.has(k3(x+d[0],-1,z+d[1]))){fq.push(x+d[0],z+d[1]);break}});
    const fp=[],fi=[];for(let i=0;i<fq.length;i+=2){const b=fp.length/3,x=fq[i],z=fq[i+1];fp.push(x,-1.5,z+1, x+1,-1.5,z+1, x+1,-1.5,z, x,-1.5,z);fi.push(b,b+1,b+2,b,b+2,b+3)}
    const fgeo=new THREE.BufferGeometry();fgeo.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fgeo.setIndex(fi);
    const foam=new THREE.Mesh(fgeo,new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.55,depthWrite:false}));scenery.add(foam);anim.foam=foam;
    const sunG=glowSprite(60,'rgba(255,214,150,.85)');sunG.position.set(MID-90,6,MID-130);scenery.add(sunG);
  }
  /* lamp glows (both) */
  lamps.forEach(c=>{const sp=glowSprite(3.2);sp.position.set(c[0]+.5,3.5,c[1]+.5);scenery.add(sp)});
  /* clouds: one merged mesh */
  const cb={p:[],n:[],i:[]};for(let i=0;i<8;i++){const a=i/8*Math.PI*2,cx=MID+Math.cos(a)*(70+r()*30),cy=(kind==='sea'?16:6)+r()*12,cz=MID+Math.sin(a)*(70+r()*30),s=.8+r()*.7;
    [[16,2.4,5,0,0,0],[9,2.4,4,-3,2.2,0],[7,2,4,5,1.8,.5]].forEach(q=>FACES.forEach(f=>{const b=cb.p.length/3;f.v.forEach(v=>{cb.p.push(cx+(q[3]+(v[0]-.5)*q[0])*s,cy+(q[4]+(v[1]-.5)*q[1])*s,cz+(q[5]+(v[2]-.5)*q[2])*s);cb.n.push(...f.d)});cb.i.push(b,b+1,b+2,b,b+2,b+3)}))}
  const cgeo=new THREE.BufferGeometry();cgeo.setAttribute('position',new THREE.Float32BufferAttribute(cb.p,3));cgeo.setAttribute('normal',new THREE.Float32BufferAttribute(cb.n,3));cgeo.setIndex(cb.i);clouds.add(new THREE.Mesh(cgeo,scnMat('cloud')));
  return anim}
function setScene(kind){kind=kind==='sea'?'sea':'sky';const land=S?R.landOf(S):0;if(sceneKind===kind&&land===LAND&&scenery.children.length)return;LAND=land;sceneKind=kind;sceneAnim=buildScenery(kind);
  $('sky').style.background=SKY[kind];scene.fog.color.copy(col(kind==='sea'?0x6a7fb0:0xf0c4a8));scene.fog.near=kind==='sea'?60:70;scene.fog.far=kind==='sea'?170:230;   /* sky: a warm peach haze that melts into heaven's clouds */
  hemi.color.copy(col(kind==='sea'?0xfff0dc:0xfff1de));hemi.groundColor.copy(col(kind==='sea'?0x3a5a78:0x8a6a7e));hemi.intensity=kind==='sea'?.7:.78;sun.color.copy(col(kind==='sea'?0xffd8a8:0xffe2b4));sun.intensity=kind==='sea'?.6:.66;sun.position.set(kind==='sea'?-30:-12,kind==='sea'?22:18,kind==='sea'?-30:12);
  rim.color.copy(col(kind==='sea'?0x9fb4ff:0xffd89a));rim.intensity=kind==='sea'?.28:.42;clouds.visible=kind!=='sky';   /* sky: a gold back light from heaven's great light; heaven's own clouds replace the box clouds */
  if(S)drawIsles();
  const b=$('sceneBtn');if(b){b.textContent=kind==='sea'?'🌊 In the sea':'☁️ In the sky';b.setAttribute('aria-label','My rock is '+(kind==='sea'?'in the sea':'in the sky')+'. Tap to change')}
  want()}
function animScene(T){if(!sceneAnim)return;const a=sceneAnim;
  if(a.water.length){a.water[0].offset.set(T*.004,T*.006);a.water[1].offset.set(-T*.01,T*.004)}
  if(a.fall)a.fall.offset.y=(T*.6)%1;if(a.pond)a.pond.offset.set(T*.05,0);
  if(a.boat){a.boat.position.y=-1.7+Math.sin(T*1.2)*.08;a.boat.rotation.z=Math.sin(T*.9)*.04}
  if(a.foam)a.foam.material.opacity=.4+Math.sin(T*1.5)*.18;
  clouds.position.x=Math.sin(T*.012)*30}

setScene(pref('scene')||'sky');
size();
if(LIVE||QS.get('age')||pref('age'))start();else{S=R.fresh(AGE,1);S.ui={bx:MID+.5,by:0,bz:P-3.5};rebuild();$('whoSheet').hidden=false}
requestAnimationFrame(frame);
/* for checking from a script (speed tests, tests in a browser) */
window.__rw={bridgeTap,isleTag,isleWords,goIsle,wob:()=>WOB,isleInfo:()=>({mists:isleGrp.children.length,lifting:!!lifting}),S:()=>S,R,said:()=>sayAll,place:(k,x,y,z)=>{tool=k;return tryPlace(k,x,y,z)},tap,info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frames,blocks:Object.keys(S.b).length,merged:merged.length,solo:Object.keys(solo).length}),
  test:t=>TEST[t](),selfCheck,problems,usePlanHere,hitAt:(x,y)=>{const h=hitAt(x,y);return h&&{ghost:!!h.hit.object.userData.ghost,merged:!!h.hit.object.userData.merged,ground:!!h.hit.object.userData.ground,cut:h.hit.object.material&&h.hit.object.material.opacity<1,cell:h.cell,n:h.n,pt:h.hit.point.toArray().map(v=>+v.toFixed(2))}},snapCam:()=>{tgt.copy(goalT);camStep(0,true);return true},screenOf:(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(camera),r=canvas.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},bench:n=>{n=n||60;const gl=renderer.getContext();let t=performance.now();rebuild();const rb=performance.now()-t;t=performance.now();for(let i=0;i<n;i++){paint()}gl.finish();return{rebuildMs:+rb.toFixed(2),renderMs:+((performance.now()-t)/n).toFixed(2),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}},
  touchEnd:()=>{touchEnd=Date.now()},stick:(x,y,ms)=>{joy.x=x;joy.y=y;for(let t=0;t<(ms||1000);t+=50)step(.05);joy.x=joy.y=0;for(let i=0;i<20;i++)step(.05);return{x:S.ui.bx,y:S.ui.by,z:S.ui.bz,lvl}},tick:sec=>{for(let t=0;t<sec;t+=.05)step(.05);return{x:S.ui.bx,y:S.ui.by,z:S.ui.bz,lvl,path:walkPath.length}},hold,view:()=>$('insideBtn').click(),scene:()=>({scene,hemi,sun,rim,MAT}),hearts,darkCloud,mood:()=>({parts:moodParts.length,cloud:!!cloud}),moodStep:sec=>{for(let t=0;t<sec;t+=.05)moodStep(.05);paint();return moodParts.length},look:(y,p,d,x,z)=>{yaw=y;pitch=p;dist=d;goalT.set(x,1,z);tgt.copy(goalT);want()},face:a=>{fyaw=a;yaw=a-Math.PI},
  pending:()=>pending,swinging:()=>swingT>0,act:()=>act&&{pose:act.pose,t:act.t,after:!!act.after},acts:()=>acts.length,pose:()=>pose,hidden:()=>[...hidden],feed,builder:()=>({x:S.ui.bx,y:S.ui.by,z:S.ui.bz,path:walkPath.length}),walkTo,hay:k=>R.forgive(S,k),night:runNight,camera:()=>({yaw,pitch,dist,fp})};
