'use strict';
/* Rock World, part 2 of 9: the 3-D scene, the builder and the sheep. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- 3D ---------- */
const canvas=$('c');
const DPR=Math.min(window.devicePixelRatio||1,1.5);
const renderer=new THREE.WebGLRenderer({canvas,antialias:DPR<1.5,alpha:true,powerPreference:'low-power'});
renderer.setPixelRatio(DPR);
/* richer colours, the way Build on the Rock draws (27 Nov 2026, Joel: "the colours ... for the other rock world ones look better"):
   light is worked out in true (linear) colour and turned back into screen colour at the end. Every material's colours and
   pictures are changed over once, the first time they are drawn (linFix). Colours set later go through col(). */
renderer.outputEncoding=THREE.sRGBEncoding;
const col=c=>new THREE.Color(c).convertSRGBToLinear();
function linMat(m){if(!m||m.userData.lin)return;m.userData.lin=1;['color','emissive','specular'].forEach(k=>{if(m[k]&&m[k].isColor)m[k].convertSRGBToLinear()});
  ['map','emissiveMap','envMap'].forEach(k=>{const t=m[k];if(t&&t.encoding!==THREE.sRGBEncoding){t.encoding=THREE.sRGBEncoding;t.needsUpdate=true}});m.needsUpdate=true}
function linFix(root){root.traverse(o=>{const m=o.material;if(!m)return;if(Array.isArray(m))m.forEach(linMat);else linMat(m)})}
var hvBg,hvCam,hvPlace,hvSun,lookYaw=.75;   /* Heaven all around, with the city far away (filled in further down) */
renderer.info.autoReset=false;
function heavenOn(){return !!(hvBg&&S&&sceneKind==='sky'&&!(S.ui&&S.ui.heavenOff))}
function paint(){linFix(scene);renderer.info.reset();if(heavenOn()){renderer.autoClear=false;renderer.clear();
    hvCam.quaternion.copy(camera.quaternion);if(hvCam.fov!==camera.fov||hvCam.aspect!==camera.aspect||!!(camera.view&&camera.view.enabled)!==!!(hvCam.view&&hvCam.view.enabled)||(camera.view&&camera.view.enabled&&hvCam.view.offsetY!==camera.view.offsetY)){
      hvCam.fov=camera.fov;hvCam.aspect=camera.aspect;if(camera.view&&camera.view.enabled){const v=camera.view;hvCam.setViewOffset(v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height)}else hvCam.clearViewOffset();hvCam.updateProjectionMatrix()}   /* the sky turns exactly with the view */
    renderer.render(hvBg,hvCam);renderer.clearDepth();renderer.render(scene,camera)}
  else{renderer.autoClear=true;renderer.render(scene,camera)}}
const scene=new THREE.Scene();scene.fog=new THREE.Fog(col(0x4a2f66),50,130);
const camera=new THREE.PerspectiveCamera(40,1,0.1,300);
const hemi=new THREE.HemisphereLight(col(0xdfe4ff),col(0x4a3560),0.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(col(0xffe2c0),0.6);sun.position.set(-8,16,10);scene.add(sun);
const rim=new THREE.DirectionalLight(col(0x9fb4ff),0.28);rim.position.set(14,10,-16);scene.add(rim);   /* a soft back light so edges and gem facets catch the light */
let need=true;const want=()=>{need=true};

let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
/* Stones painted the way Build on the Rock paints them (docs/rock/play.html tex and gemTex): bevelled edges, a bright sweep and
   glints on gold, cut facets on gems (27 Nov 2026, Joel: "pull the concept there"). Gold, silver, gems, pearls and treasure are
   shiny (Phong) and catch a soft reflection of the dusk sky, so highlights move as the view turns. Wood, hay and stubble stay dull. */
const cl=v=>Math.max(0,Math.min(255,v|0));
function stoneTex(base,style){const sz=16,cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d');
  for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){let n=(rnd()-.5)*22;
    if(style!=='grass'&&style!=='leaf'){if(x===0||y===0)n+=20;if(x===sz-1||y===sz-1)n-=34;else if(x===sz-2||y===sz-2)n-=10}
    if(style==='grass'){if(rnd()<.14)n+=34;if(rnd()<.08)n-=30}
    if(style==='leaf'){if((x+y)%4===0)n-=26;if(rnd()<.12)n+=36}
    if(style==='side'&&y<4){g.fillStyle='rgb('+cl(70+n)+','+cl(136+n)+','+cl(82+n)+')';g.fillRect(x,y,1,1);continue}   /* green lip on a grass block's side */
    if(style==='sandv'){n=n*.55+((x*2+y*3)%9===0?-12:0)+(rnd()<.05?16:0)}
    if(style==='gold'){n=n*.45+(16-(x+y))*1.6;if(rnd()<.02)n+=40}   /* smoother gold, a few glints (round 4) */
    if(style==='silver'){n=n*.45+(x+y<10?18:0)}
    if(style==='pearl'){n=n*.4+(x+y<12?10:-6)}
    if(style==='straw'){n=n*.5+(x%4===0?-44:x%4===2?14:4)+(rnd()<.1?-24:0)}
    if(style==='wood'){n+=((x*3)%4-1.5)*9;if(y%5===4)n-=26}
    if(style==='stubble'){n=n*.6+((x*7+y*3)%9===0?-40:0)+(y>10&&x%3===1?-22:0)}
    if(style==='treasure'){n=n*.4+(Math.abs(x-y)<1.2||Math.abs(x+y-15)<1.2?-38:0)+(rnd()<.05?60:0)}
    g.fillStyle='rgb('+cl(base[0]+n)+','+cl(base[1]+n)+','+cl(base[2]+n)+')';g.fillRect(x,y,1,1)}
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t}
/* chaff (27 Nov 2026, Joel: "make it look a bit gross compared to the other blocks"): dirty grey-brown husks every which way,
   dark gaps, green-grey mould, rotten spots and grey dust. No warm glow like wood, hay and stubble. */
function chaffTex(clean){const sz=16,cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d'),base=[168,148,104];
  g.fillStyle='rgb(82,68,46)';g.fillRect(0,0,sz,sz);
  for(let i=0;i<46;i++){const x=rnd()*sz|0,y=rnd()*sz|0,len=2+(rnd()*3|0),dir=rnd()<.5?[1,0]:rnd()<.5?[0,1]:[1,1],n=(rnd()-.4)*40;
    for(let j=0;j<len;j++){const px=(x+dir[0]*j)%sz,py=(y+dir[1]*j)%sz,e=j===0?16:0;g.fillStyle='rgb('+cl(base[0]+n+e)+','+cl(base[1]+n+e)+','+cl(base[2]+n+e)+')';g.fillRect(px,py,1,1)}}
  if(!clean)for(let i=0;i<3;i++){const cx=rnd()*sz,cy=rnd()*sz,rr=1.5+rnd()*2;for(let y=0;y<sz;y++)for(let x=0;x<sz;x++)if(Math.hypot(x-cx,y-cy)<rr+rnd()*.8){const n=(rnd()-.5)*20;g.fillStyle='rgb('+cl(112+n)+','+cl(126+n)+','+cl(84+n)+')';g.fillRect(x,y,1,1)}}
  for(let i=0;i<5;i++){g.fillStyle='rgb(48,38,28)';g.fillRect(rnd()*sz|0,rnd()*sz|0,1+(rnd()<.4),1)}
  for(let i=0;i<8;i++){g.fillStyle='rgba(190,186,170,.85)';g.fillRect(rnd()*sz|0,rnd()*sz|0,1,1)}
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t}
/* cracks (28 Nov 2026, Joel: "more of a risk"): a weak piece cracks a little more each day until the child says sorry.
   In danger (the same hard moment again the next day) it is cracked right through and glows red like coals. */
function crackTex(base,lvl,danger,stage){const cv=document.createElement('canvas');cv.width=cv.height=16;const g=cv.getContext('2d');g.drawImage(base.image,0,0,16,16);
  if(!(stage&2)){[[3,9,3],[11,4,2],[8,13,2]].forEach(([cx,cy,rr])=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(Math.hypot(x-cx,y-cy)<rr+((x*7+y*3)%3)*.4){const n=((x*13+y*7)%5)*6;g.fillStyle='rgb('+(96+n)+','+(116+n)+','+(70+n)+')';g.fillRect(x,y,1,1)}})}   /* mould, until sorry to the person */
  if(!(stage&1)){g.fillStyle='rgb(150,210,60)';[[2,0,4],[7,0,6],[13,0,3],[10,0,2]].forEach(([x,y,l])=>g.fillRect(x,y,1,l));g.fillStyle='rgb(190,240,90)';[[2,4],[7,6],[13,3]].forEach(([x,y])=>g.fillRect(x,y,1,1));
    g.fillStyle='rgb(40,30,20)';[[5,10],[12,12],[4,2],[14,8]].forEach(([x,y])=>g.fillRect(x,y,1,1))}   /* green slime dripping, until sorry to Jesus */
  const C=[[[2,3],[3,3],[4,4],[4,5],[5,6],[6,6],[6,7],[7,8]],[[13,8],[12,9],[12,10],[11,11],[10,11],[10,12],[9,13],[9,14]],[[12,1],[12,2],[11,3],[11,4],[2,11],[3,12],[4,12],[4,13],[5,14]]];
  for(let i=0;i<Math.min(3,lvl);i++)C[i].forEach(([x,y])=>{g.fillStyle=danger?'rgb(120,30,8)':'rgb(26,16,10)';g.fillRect(x,y,1,1)});
  if(danger){g.fillStyle='rgb(255,128,40)';[[4,5],[6,7],[12,10],[10,12],[11,4],[3,12]].forEach(([x,y])=>g.fillRect(x,y,1,1))}
  base.dispose();const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t}
function gemTex(base,lead){const sz=32,cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d'),pts=[];
  for(let i=0;i<11;i++)pts.push([2+rnd()*28,2+rnd()*28,(rnd()-.4)*70]);
  for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){let d1=1e9,d2=1e9,sh=0;for(const q of pts){const d=Math.hypot(x-q[0],y-q[1]);if(d<d1){d2=d1;d1=d;sh=q[2]}else if(d<d2)d2=d}
    let n=sh+(30-(x+y))*1.1;if(d2-d1<1.3)n=lead==null?-85:lead;if(x<2||y<2||x>sz-3||y>sz-3)n=lead==null?-95:lead+10;else if(x<4||y<4)n+=38;if(Math.abs(x-y+6)<1.2&&x>6&&x<22)n+=60;
    g.fillStyle='rgb('+cl(base[0]+n)+','+cl(base[1]+n)+','+cl(base[2]+n)+')';g.fillRect(x,y,1,1)}
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t}
/* the dusk sky as a tiny reflection for shiny stones (6 small painted squares, cheap on an old iPad) */
const skyEnv=(()=>{const side=top=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,32);
    if(top===1){gr.addColorStop(0,'#5a3f8a');gr.addColorStop(1,'#6a4a96')}else if(top===-1){gr.addColorStop(0,'#3a2a50');gr.addColorStop(1,'#2a1d40')}
    else{gr.addColorStop(0,'#4a3a8a');gr.addColorStop(.55,'#c98a7a');gr.addColorStop(.75,'#ffd59a');gr.addColorStop(1,'#5a4a5a')}
    g.fillStyle=gr;g.fillRect(0,0,32,32);return c};
  const t=new THREE.CubeTexture([side(0),side(0),side(1),side(-1),side(0),side(0)]);t.needsUpdate=true;return t})();
const GEMRGB={l:[215,35,55],j:[245,125,30],p:[40,100,230],t:[20,180,165],k:[40,170,80],b:[205,228,60],f:[125,85,225],e:[250,150,195],r:[120,38,120]};
const MAT={};
const matId=b=>b.t==='M'||b.t==='Y'?b.t+(b.f||'l'):b.t==='H'?'H'+(b.m||'hay')+(b.cl||1)+(b.dg?'!':'')+'s'+(b.sg||0):b.t;
/* what a weak piece looks like today: its cracks and whether it is in danger (worked out by the rules, never saved) */
function viewB(k){const b=S.b[k];if(!b||b.t!=='H')return b;return{t:'H',m:b.m||'hay',cl:R.crackLevel(S,k),dg:R.weakState(S,k)==='danger'?1:0,sg:(b.so?1:0)|(b.sp?2:0)}}   /* bit 1: sorry to Jesus (slime goes); bit 2: sorry to them (mould washes off), each on its own */
function shiny(map,o){return new THREE.MeshPhongMaterial(Object.assign({map,envMap:skyEnv,combine:THREE.MixOperation},o))}
function matFor(b){const id=matId(b);if(MAT[id])return MAT[id];let m;
  if(b.t==='M'){const c=GEMRGB[b.f]||GEMRGB.l;m=shiny(gemTex(c,-55),{emissive:new THREE.Color('rgb('+c.join(',')+')'),emissiveIntensity:.18,specular:0xffffff,shininess:140,reflectivity:.06,transparent:true,opacity:.95})}   /* a cut gem set in gold: deep colour, strong glints, just a little see-through */
  else if(b.t==='G')m=shiny(stoneTex([242,182,48],'gold'),{emissive:0xb07a10,emissiveIntensity:.18,specular:0xffe7a0,shininess:60,reflectivity:.14});   /* less sky mixed in, so gold stays gold in true colour */
  else if(b.t==='S')m=shiny(stoneTex([178,186,196],'silver'),{emissive:0x343a40,emissiveIntensity:.25,specular:0xffffff,shininess:100,reflectivity:.3});   /* clean silver, not lilac */   /* cooler, less lilac (round 4) */
  else if(b.t==='P')m=shiny(stoneTex([255,226,240],'pearl'),{emissive:0xffb8dc,emissiveIntensity:.24,specular:0xffffff,shininess:70,reflectivity:.1,transparent:true,opacity:.9});
  else if(b.t==='X')m=shiny(stoneTex([250,200,70],'gold'),{emissive:0xc08a20,emissiveIntensity:.25,specular:0xfff0b8,shininess:80,reflectivity:.16});   /* jewelled gold (its studs are drawn with the merged blocks) */
  else if(b.t==='H'){const mt=b.m||'hay',st=mt==='chaff'?[null,null,0x1e1608]:mt==='wood'?[[126,88,58],'wood',0x4a2a10]:mt==='stubble'?[[196,178,118],'stubble',0x5a4a10]:[[244,222,110],'straw',0x7a4a00];   /* chaff is dull: hardly any glow */
    m=new THREE.MeshLambertMaterial({map:crackTex(mt==='chaff'?chaffTex(!!((b.sg||0)&2)):stoneTex(st[0],st[1]),b.cl||1,!!b.dg,b.sg||0),emissive:b.dg?0xd03000:st[2],emissiveIntensity:b.dg?.65:.25});m.userData.burns=1;if(b.dg)m.userData.danger=1}
  else if(b.t==='Q')m=new THREE.MeshPhongMaterial({color:0xcfd8e4,transparent:true,opacity:.16,depthWrite:false,shininess:90,specular:0xffffff});   /* the empty middle of a brace */
  else if(b.t==='Y'){const c=GEMRGB[b.f]||GEMRGB.f;m=shiny(gemTex(c.map(v=>Math.min(255,v+40)),null),{emissive:new THREE.Color('rgb('+c.join(',')+')'),emissiveIntensity:.55,specular:0xffffff,shininess:120,reflectivity:.1,transparent:true,opacity:.86})}   /* a fruit stone: glowing stained glass in the habit's colour */
  else if(b.t==='V')m=new THREE.MeshPhongMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const cols=['#e2484f','#f5a623','#3a7bd5','#3aa65a','#9b59d0','#fad246'];
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=cols[(x*3+y*5)%cols.length];g.fillRect(x*8,y*8,8,8)}g.strokeStyle='#1a1410';g.lineWidth=2;for(let i=0;i<=32;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,32);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(32,i);g.stroke()}
    g.beginPath();g.arc(16,16,7,0,7);g.stroke();const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t})(),transparent:true,opacity:.78,emissive:0x8a5ad8,emissiveIntensity:.5,shininess:90,specular:0xffffff});   /* a stained-glass window */
  else if(b.t==='W')m=new THREE.MeshPhongMaterial({map:stoneTex([159,216,255],'silver'),transparent:true,opacity:.6,emissive:0x5fa8d8,emissiveIntensity:.35,shininess:90,specular:0xffffff});
  else m=new THREE.MeshLambertMaterial({color:COL[b.t]||'#888'});
  SHARED.add(m);if(m.map)SHARED.add(m.map);return MAT[id]=m}
const CUBE=new THREE.BoxGeometry(1,1,1);
const world=new THREE.Group();scene.add(world);
function box(w,h,d,c,x,y,z,basic){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);return m}

/* the ground: rock with a ring of sand, the bridge and the family middle */
const groundPick=new THREE.Mesh(new THREE.PlaneGeometry(260,190),new THREE.MeshBasicMaterial({visible:false}));groundPick.rotation.x=-Math.PI/2;groundPick.position.set(50,0,MID);groundPick.userData.ground=true;world.add(groundPick);
const groundCv=document.createElement('canvas');groundCv.width=groundCv.height=P*16;   /* made bigger by layLand when the island grows */
const groundTex=new THREE.CanvasTexture(groundCv);groundTex.magFilter=THREE.NearestFilter;
const gNoise=[];for(let i=0;i<P*P;i++)gNoise.push(rnd()*14|0);let groundHalf=-1,groundLand=0;
const noiseAt=(x,z)=>x>=0&&x<P&&z>=0&&z<P?gNoise[x*P+z]:gNoise[(((x+40)*31+(z+40)*17)%(P*P))];
function drawGround(){const h=R.rockHalf(S);if(R.landOf(S)!==groundLand)layLand();if(h===groundHalf)return false;groundHalf=h;
  const g=groundCv.getContext('2d'),E=groundLand,GW=groundCv.width,GH=groundCv.height,im=g.createImageData(GW,GH),d=im.data;let sdn=5;const rr=()=>{sdn=(sdn*16807)%2147483647;return(sdn-1)/2147483646};
  for(let x=-E;x<P;x++)for(let z=-E;z<P+E;z++){const sand=R.ground(S,x,z,h)!=='rock',v=noiseAt(x,z);
    for(let py=0;py<16;py++)for(let px=0;px<16;px++){let n=(rr()-.5)*14+v;
      if(sand){n=n*.6+((px*2+py*3+x*5)%11===0?-10:0)}else{if(px===0||py===0)n+=16;if(px===15||py===15)n-=26;else if(px===14||py===14)n-=8;if(rr()<.04)n-=18}
      const i=(((z+E)*16+py)*GW+((x+E)*16+px))*4,b=sand?[208,182,124]:[120,128,142];d[i]=cl(b[0]+n);d[i+1]=cl(b[1]+n);d[i+2]=cl(b[2]+n);d[i+3]=255}}
  g.putImageData(im,0,0);
  groundTex.needsUpdate=true;want();return true}
const groundTop=new THREE.Mesh(new THREE.PlaneGeometry(P,P),new THREE.MeshLambertMaterial({map:groundTex}));groundTop.rotation.x=-Math.PI/2;groundTop.position.set(MID,0.001,MID);world.add(groundTop);
/* the island's size changed (it grew, or another save is showing): a new top, and the scenery moves out round it */
function layLand(){const E=groundLand=R.landOf(S);groundCv.width=(P+E)*16;groundCv.height=(P+2*E)*16;groundTex.dispose();groundTop.geometry.dispose();groundTop.geometry=new THREE.PlaneGeometry(P+E,P+2*E);groundTop.position.set((P-E)/2,.001,MID);groundHalf=-1;if(sceneKind)setScene(sceneKind)}
function label(text,wid){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(27,19,56,.85)';g.fillRect(0,0,512,96);g.strokeStyle='#f2c14e';g.lineWidth=6;g.strokeRect(3,3,506,90);
  g.fillStyle='#fff';let fs=46;do{fs-=2;g.font='600 '+fs+'px system-ui,sans-serif'}while(fs>18&&g.measureText(text).width>480);g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(wid||8,(wid||8)*96/512,1);return s}
/* the builder (skin and hair from the child's farmer in js/avatar.js) and the sheep */
const builder=new THREE.Group();world.add(builder);
let farmerSprite=null,swingT=0,look=null,pose='idle';
/* the faces and hands for each thing he does (27 Nov 2026, Joel: "he does that thing") */
const POSES={
  idle:{arms:'idle',eyes:'open',mouth:'smile',hammer:-12},
  hammer:{arms:'idle',eyes:'open',mouth:'smile',hammer:78},
  layHay:{arms:'idle',eyes:'open',mouth:'pout',hammer:78},
  angry:{arms:'angry',eyes:'open',brows:'angry',mouth:'frown',red:1,steam:1},
  ears:{arms:'ears',eyes:'shut',mouth:'o',front:1},
  cross:{arms:'cross',eyes:'side',brows:'flat',mouth:'pout'},
  pray:{arms:'pray',eyes:'shut',mouth:'smile'},
  cheer:{arms:'cheer',eyes:'open',mouth:'big'},
  sad:{arms:'idle',eyes:'open',brows:'sad',mouth:'frown',hammer:35}};
function setPose(p){pose=p;if(farmerSprite){figPose(p);want()}}
function swing(){if(!farmerSprite||act)return;setPose('hammer');swingT=.16;}
function stickBuilder(){builder.add(box(.5,.55,.3,0x3f6fd0,0,.75,0),box(.2,.45,.25,0x2d4f9a,-.13,.23,0),box(.2,.45,.25,0x2d4f9a,.13,.23,0),box(.42,.42,.42,0xf0c8a0,0,1.25,0),box(.5,.14,.5,0xf2c14e,0,1.52,0))}
let farmerLoad=0,FARMGEO=null;
/* 9 Dec 2026 (Joel: "make the farmer more 3-D, plus a couple of farmer options for different children"): the builder is a little
   3-D figure made of blocks, like the world he builds, dressed as the child's own farmer from the Town Square: skin, hair style and
   colour, outfit colours and hat (the app sends them as me=...). A child with no farmer yet gets the builder: hard hat, white shirt,
   orange vest. He turns to face where he walks, his legs and arms swing, and each pose moves his arms and changes his face. */
function parseMe(){try{const m=JSON.parse(QS.get('me')||'null');return m&&typeof m==='object'?m:null}catch(e){return null}}
const FIGFACE={};
function faceTex(p,sk){const id=p+sk;if(FIGFACE[id])return FIGFACE[id];const o=POSES[p]||POSES.idle,c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle=sk;g.fillRect(0,0,128,128);g.lineCap='round';g.fillStyle=g.strokeStyle='#2b1d14';
  if(o.eyes==='shut'){g.lineWidth=6;g.beginPath();g.moveTo(30,62);g.quadraticCurveTo(40,71,50,62);g.moveTo(78,62);g.quadraticCurveTo(88,71,98,62);g.stroke()}
  else{const dx=o.eyes==='side'?9:0;[[40+dx,60],[88+dx,60]].forEach(([x,y])=>{g.fillStyle='#2b1d14';g.beginPath();g.ellipse(x,y,7,10,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+2,y-4,2.6,0,7);g.fill()})}
  const br={angry:[[28,40,50,50],[100,40,78,50]],sad:[[30,50,50,42],[98,50,78,42]],flat:[[30,45,50,45],[78,45,98,45]]}[o.brows];
  if(br){g.strokeStyle='#2b1d14';g.lineWidth=6;g.beginPath();br.forEach(l=>{g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3])});g.stroke()}
  g.fillStyle=o.red?'rgba(255,77,77,.85)':'rgba(255,140,150,.6)';[[24,82],[104,82]].forEach(([x,y])=>{g.beginPath();g.ellipse(x,y,11,7,0,0,7);g.fill()});
  g.strokeStyle=g.fillStyle='#8a3b2b';g.lineWidth=5;g.beginPath();
  if(o.mouth==='smile'){g.moveTo(50,88);g.quadraticCurveTo(64,102,78,88);g.stroke()}
  else if(o.mouth==='big'){g.moveTo(46,86);g.quadraticCurveTo(64,118,82,86);g.closePath();g.fill()}
  else if(o.mouth==='frown'){g.moveTo(50,99);g.quadraticCurveTo(64,85,78,99);g.stroke()}
  else if(o.mouth==='o'){g.ellipse(64,94,7,9,0,0,7);g.fill()}
  else{g.moveTo(52,95);g.lineTo(76,93);g.stroke()}
  const tx=new THREE.CanvasTexture(c);SHARED.add(tx);return FIGFACE[id]=tx}
const P3={idle:{l:[0,.12],r:[-.25,-.12]},hammer:{l:[0,.12],r:[-2.5,-.1]},layHay:{l:[-1.1,.05],r:[-1.1,-.05],h:.15},angry:{l:[-.3,2.4],r:[-.3,-2.4]},
  ears:{l:[-.15,2.85],r:[-.15,-2.85]},cross:{l:[-1.4,-.6],r:[-1.4,.6]},pray:{l:[-1.2,-.36],r:[-1.2,.36]},cheer:{l:[0,2.6],r:[0,-2.6]},sad:{l:[0,.05],r:[-.1,-.05],h:.28}};
function fpart(g,w,h,d,c,x,y,z,o){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));m.position.set(x,y,z);g.add(m);return m}
function fcyl(g,r,h,c,x,y,z,r2){const m=new THREE.Mesh(new THREE.CylinderGeometry(r2==null?r:r2,r,h,16),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m}
function figHat(hd,id){const top=.56;
  if(id==='builder'){fcyl(hd,.42,.04,0xf0b400,0,top+.01,0);fcyl(hd,.33,.2,0xffcc1f,0,top+.11,0,.24);fpart(hd,.06,.18,.5,0xffe066,0,top+.12,0)}
  else if(id==='straw'){fcyl(hd,.52,.04,0xe6c36a,0,top+.01,0);fcyl(hd,.3,.2,0xf0d27e,0,top+.12,0,.26);fcyl(hd,.305,.05,0xd9473f,0,top+.06,0)}
  else if(id==='cap'){fcyl(hd,.33,.16,0x3f74c9,0,top+.07,0,.28);fpart(hd,.4,.03,.26,0x2f5aa0,0,top+.01,.38)}
  else if(id==='cowboyhat'){fcyl(hd,.56,.04,0x8a5a33,0,top+.02,0);fcyl(hd,.3,.24,0xa06c40,0,top+.14,0,.25);fcyl(hd,.305,.05,0x5b3a22,0,top+.07,0)}
  else if(id==='crown'){fcyl(hd,.3,.14,0xffd23f,0,top+.06,0);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,m=new THREE.Mesh(new THREE.ConeGeometry(.06,.14,4),new THREE.MeshLambertMaterial({color:0xffd23f}));m.position.set(Math.sin(a)*.26,top+.19,Math.cos(a)*.26);hd.add(m)}fpart(hd,.07,.07,.03,0xe3342f,0,top+.07,.3)}
  else if(id==='flowers'){[0xff8fc7,0xffd23f,0xffffff,0x9d6bff,0xff8fc7,0xffd23f,0xffffff,0x9d6bff].forEach((c,i)=>{const a=i/8*Math.PI*2,m=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshLambertMaterial({color:c}));m.position.set(Math.sin(a)*.31,top+.03,Math.cos(a)*.28);hd.add(m)})}
  else if(id==='bow'){fpart(hd,.16,.14,.06,0xff5fa2,-.1,top+.05,.12);fpart(hd,.16,.14,.06,0xff5fa2,.1,top+.05,.12);fpart(hd,.07,.07,.08,0xe0408a,0,top+.05,.12)}
  else if(id==='chefhat'){fcyl(hd,.26,.16,0xffffff,0,top+.08,0);const m=new THREE.Mesh(new THREE.SphereGeometry(.31,12,8),new THREE.MeshLambertMaterial({color:0xffffff}));m.position.set(0,top+.26,0);m.scale.y=.7;hd.add(m)}
  else if(id==='beanie'){fcyl(hd,.33,.22,0xe3342f,0,top+.08,0,.25);fcyl(hd,.34,.07,0xb8241f,0,top+.01,0);const m=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshLambertMaterial({color:0xffffff}));m.position.set(0,top+.24,0);hd.add(m)}
  else if(id==='bunny'){[-.12,.12].forEach(x=>{fpart(hd,.09,.38,.05,0xffffff,x,top+.2,0);fpart(hd,.05,.26,.01,0xffc2d6,x,top+.2,.03)})}
  else if(id==='helmet'){const m=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),new THREE.MeshLambertMaterial({color:0xaad7ff,transparent:true,opacity:.28,depthWrite:false}));m.position.set(0,.28,0);hd.add(m)}}
function figHair(hd,id,hc){const top=.56;fpart(hd,.64,.12,.58,hc,0,top,0);fpart(hd,.64,.44,.08,hc,0,.36,-.29);fpart(hd,.62,.1,.06,hc,0,.5,.28);fpart(hd,.06,.3,.5,hc,-.31,.42,-.02);fpart(hd,.06,.3,.5,hc,.31,.42,-.02);
  if(id==='long')fpart(hd,.64,.5,.09,hc,0,-.04,-.3);
  else if(id==='pony')fpart(hd,.16,.42,.16,hc,0,.18,-.4);
  else if(id==='pigtails'){fpart(hd,.15,.32,.15,hc,-.38,.22,-.08);fpart(hd,.15,.32,.15,hc,.38,.22,-.08)}
  else if(id==='bun')fpart(hd,.24,.18,.24,hc,0,top+.14,-.08);
  else if(id==='curly')[[-.2,-.15],[.2,-.15],[0,.05],[-.2,.18],[.2,.18],[0,-.22]].forEach(([x,z])=>fpart(hd,.18,.14,.18,hc,x,top+.08,z));
  else if(id==='spiky')[[-.18,0],[0,.1],[.18,0],[0,-.15]].forEach(([x,z])=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.1,.2,4),new THREE.MeshLambertMaterial({color:hc}));m.position.set(x,top+.15,z);hd.add(m)})}
function makeFigure(A,me,builderLook){const f=new THREE.Group(),u={};f.userData=u;
  const sk=A?A.SKINS[me.skin]||A.SKINS[0]:'#f3c89a',hc=A?(A.HAIR_COLOURS.find(h=>h.id===me.hairColor)||A.HAIR_COLOURS[0]).c:'#6b4423';
  const o=builderLook?{kind:'builder',top:'#f2f2f2',bottom:'#3f74c9'}:(A&&A.OUTFITS.find(x=>x.id===me.outfit))||{kind:'overalls',top:'#f2f2f2',bottom:'#3f74c9'};
  const dress=o.kind==='dress',legC=dress?sk:o.bottom,boot=o.kind==='knight'?'#5f6b78':o.kind==='astro'?'#9aa4ae':dress?(o.wings?'#b9a3ff':'#e3342f'):'#5b3a22';
  /* legs swing from the hips */
  [['legL',.12],['legR',-.12]].forEach(([n,x])=>{const g=new THREE.Group();g.position.set(x,.42,0);f.add(g);fpart(g,.2,.36,.22,legC,0,-.16,0);fpart(g,.22,.1,.3,boot,0,-.37,.04);u[n]=g});
  /* body */
  fpart(f,.52,.52,.3,o.top,0,.67,0);
  if(o.kind==='overalls'||o.kind==='builder')fpart(f,.42,o.kind==='builder'?.14:.3,.31,o.bottom,0,o.kind==='builder'?.48:.56,0);
  if(o.kind==='overalls'){fpart(f,.07,.26,.31,o.bottom,-.14,.8,0);fpart(f,.07,.26,.31,o.bottom,.14,.8,0)}
  if(o.kind==='builder'){fpart(f,.17,.38,.02,0xff8a1f,-.15,.71,.16);fpart(f,.17,.38,.02,0xff8a1f,.15,.71,.16);fpart(f,.17,.05,.025,0xf4f6f8,-.15,.66,.165);fpart(f,.17,.05,.025,0xf4f6f8,.15,.66,.165);fpart(f,.54,.07,.32,0x6b4a2b,0,.5,0)}
  if(dress)fpart(f,.66,.3,.4,o.top,0,.46,0);
  if(o.kind==='hero')fpart(f,.5,.8,.04,o.cape,0,.55,-.18);
  if(o.wings){fpart(f,.04,.5,.3,0xd2e6ff,-.12,.75,-.3,{transparent:true,opacity:.85}).rotation.y=.6;fpart(f,.04,.5,.3,0xd2e6ff,.12,.75,-.3,{transparent:true,opacity:.85}).rotation.y=-.6}
  if(o.kind==='knight')fpart(f,.26,.28,.03,0x3f74c9,0,.7,.16);
  if(o.kind==='chef')fpart(f,.2,.06,.02,0xe3342f,0,.88,.16);
  /* arms swing from the shoulders; the hammer is in the right hand */
  const sleeve=dress?sk:o.top;
  [['armL',.34],['armR',-.34]].forEach(([n,x])=>{const g=new THREE.Group();g.position.set(x,.88,0);f.add(g);fpart(g,.15,.4,.17,sleeve,0,-.19,0);fpart(g,.14,.1,.16,sk,0,-.43,0);u[n]=g});
  {const h=new THREE.Group();h.position.set(0,-.44,.02);u.armR.add(h);fpart(h,.05,.05,.36,0x8a5a33,0,0,.14);fpart(h,.1,.1,.2,0xa7b0ba,0,0,.33);u.hammer=h}
  /* head (the face is on the front) and neck */
  fpart(f,.14,.06,.14,sk,0,.95,0);
  const hd=new THREE.Group();hd.position.set(0,.96,0);f.add(hd);u.head=hd;
  const side=new THREE.MeshLambertMaterial({color:sk});u.face=new THREE.MeshLambertMaterial({map:faceTex('idle',sk)});u.sk=sk;
  const hm=new THREE.Mesh(new THREE.BoxGeometry(.6,.54,.54),[side,side,side,side,u.face,side]);hm.position.y=.28;hd.add(hm);
  fpart(hd,.08,.12,.06,sk,-.32,.26,0);fpart(hd,.08,.12,.06,sk,.32,.26,0);
  const hat=builderLook?'builder':(me.hat||'none');
  if(hat!=='helmet'&&hat!=='builder'||me.hair==='long'||me.hair==='pigtails'||me.hair==='pony')figHair(hd,me.hair||'short',hc);else fpart(hd,.62,.06,.06,hc,0,.5,.28);
  figHat(hd,hat);
  /* steam for the angry face */
  const st=new THREE.Group();[[-.36,.72],[.36,.72],[-.46,.86],[.46,.86]].forEach(([x,y])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}));m.position.set(x,y,0);st.add(m)});st.visible=false;hd.add(st);u.steam=st;
  f.scale.setScalar(1.08);return f}
function figPose(p){const f=farmerSprite;if(!f||!f.userData.armL)return;const u=f.userData,q=P3[p]||P3.idle,o=POSES[p]||POSES.idle;
  u.armL.rotation.set(q.l[0],0,q.l[1]);u.armR.rotation.set(q.r[0],0,q.r[1]);u.head.rotation.x=q.h||0;u.hammer.visible=o.hammer!=null;u.steam.visible=!!o.steam;
  u.face.map=faceTex(p,u.sk);u.face.needsUpdate=true}
let figPrev={x:0,z:0};
async function loadFarmer(){const my=++farmerLoad;let A=null;for(const p of ['../../js/avatar.js','./avatar.js']){try{A=await import(p);break}catch(e){}}
  if(my!==farmerLoad)return;
  const mine=parseMe(),me=mine||(A?A.freshMe(AGE===6?2:AGE===8?1:0):{skin:1,hairColor:'brown',hair:'short'});
  look={skin:A?A.SKINS[me.skin]:'#f3c89a',hair:A?(A.HAIR_COLOURS.find(h=>h.id===me.hairColor)||A.HAIR_COLOURS[0]).c:'#6b4423',style:me.hair||'short'};
  try{farmerSprite=makeFigure(A,me,!mine)}catch(e){console.warn(e);stickBuilder();want();return}
  builder.add(farmerSprite);figPrev={x:S.ui.bx,z:S.ui.bz};figPose(pose);want()}
/* speech bubbles over his head */
let bubble=null;
function sayBubble(text,sec){if(bubble){builder.remove(bubble);freeObj(bubble);bubble=null}if(!text)return;
  const c=document.createElement('canvas');c.width=512;c.height=150;const g=c.getContext('2d');g.font='600 50px ui-rounded,system-ui,sans-serif';
  const wd=Math.min(490,g.measureText(text).width+56);g.fillStyle='#fff';g.strokeStyle='#33266a';g.lineWidth=6;
  const x0=(512-wd)/2;g.beginPath();g.moveTo(x0+26,8);g.arcTo(x0+wd,8,x0+wd,108,26);g.arcTo(x0+wd,108,x0,108,26);g.lineTo(276,108);g.lineTo(256,140);g.lineTo(240,108);g.arcTo(x0,108,x0,8,26);g.arcTo(x0,8,x0+wd,8,26);g.closePath();g.fill();g.stroke();
  g.fillStyle='#261b4d';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,60,wd-30);
  bubble=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));bubble.center.set(.5,0);bubble.scale.set(2.6,.76,1);bubble.position.y=1.75;bubble.renderOrder=5;
  builder.add(bubble);bubble.userData.left=sec||2.2;want()}
/* acting: a queue of little scenes. A hard moment: he walks to where the hay will go, acts it out, then lays the hay himself.
   A good act: he acts it out where he stands. While a hay block waits for its scene it is hidden. */
const MOMENTS={   /* the ids, labels and materials of js/quick.js HARD, so the night check and the world agree */
  tantrum:{pose:'angry',fx:'stomp',say:'😠 Grrr!',label:'Angry shouting',mat:'wood'},
  listen:{pose:'ears',fx:'turn',say:'🙉 La la la!',label:"Didn't listen",mat:'chaff'},
  unkind:{pose:'angry',fx:'none',say:'💢 Ouch words!',label:'Unkind words',mat:'hay'},
  rude:{pose:'cross',fx:'none',say:'😤 Hmph!',label:'Being rude',mat:'chaff'},
  fight:{pose:'angry',fx:'shake',say:'💥 Mine!',label:'Fighting',mat:'wood'},
  disobeyed:{pose:'cross',fx:'turn',say:'🙅 No!',label:'Disobeyed',mat:'wood'},
  grumpy:{pose:'sad',fx:'none',say:'🌧️ Grumble grumble…',label:'Grumbling',mat:'stubble'},
  other:{pose:'sad',fx:'none',say:'😕 Oh…',label:'Something else',mat:'hay'}};
const GOOD={G:{pose:'pray',say:'🙏 Thank you, Jesus'},S:{pose:'cheer',say:'✅ Job done!'},M:{pose:'cheer',say:'💛 Good choice!'},X:{pose:'cheer',say:'🎁 Love to give!'}};
const acts=[],hidden=new Set();let act=null;
const MAT_WORD={wood:'🪵 wood',hay:'🌾 hay',stubble:'🥀 stubble',chaff:'🪰 chaff'};
const matVars=k=>{const m=(S.b[k]&&S.b[k].m)||'hay',mo=(S.b[k]&&S.b[k].mo)||'other';return{what:m,icon:MAT_WORD[m].split(' ')[0],area:w('area.'+mo)}};
