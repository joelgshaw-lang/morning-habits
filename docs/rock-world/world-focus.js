'use strict';
/* Rock World, part 8 of 9: the focus habit, demo of meanings, start-up. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- 🎯 the focus habit (27 Nov 2026, Joel). One habit at a time; a grown-up says "nailed it" at night; a fruit stone
   each nailed day; every 7 nailed days (slips never reset) a big feature appears on the island ---------- */
function focusName(){return S.focus?w('focus.name.'+S.focus.id):''}
function focusOpen(){const l=$('focusList');l.innerHTML='';const f=S.focus;$('focusGrace').textContent=w('focus.grace');
  if(!f||focusOpen.picking){focusOpen.picking=false;$('focusTitle').textContent=w('focus.pick');$('focusText').textContent=w('focus.choose');$('focusDots').innerHTML='';
    R.CONFIG.focus.forEach(o=>{const b=document.createElement('button');b.innerHTML='🎯 '+w('focus.name.'+o.id)+'<small>'+w('focus.desc.'+o.id)+' · '+w('focus.feature.'+o.feature)+' after 7 nailed days</small><small class="vs">'+BIBLE.quote(w('focus.verse.'+o.id))+'</small>';
      b.onclick=()=>{R.setFocus(S,o.id);save();draw();focusOpen()};l.appendChild(b)})}
  else{const n=f.n%7;$('focusTitle').textContent='🎯 '+focusName();$('focusText').textContent=w('focus.desc.'+f.id)+' '+w('focus.left',{n:7-n})+' '+BIBLE.quote(w('focus.verse.'+f.id));
    $('focusDots').innerHTML=[...Array(7)].map((_,i)=>i<n?'💎':'⚪').join('');
    const b=document.createElement('button');b.className=S.today.nailed?'':'yes';b.textContent=S.today.nailed?w('focus.already'):w('focus.nailBtn');b.disabled=!!S.today.nailed;b.onclick=focusNail;l.appendChild(b);
    const c=document.createElement('button');c.textContent=w('focus.change');c.onclick=()=>{$('focusSheet').hidden=true;ask(w('focus.change'),w('focus.changeSure',{n:f.n%7,name:focusName().toLowerCase()}),w('focus.changeYes'),w('hay.no'),()=>{focusOpen.picking=true;focusOpen()},{no:()=>focusOpen()})};l.appendChild(c)}
  $('focusSheet').hidden=false}
function focusNail(){$('focusSheet').hidden=true;ask(w('focus.nailTitle'),w('focus.nailAsk',{name:focusName().toLowerCase(),desc:w('focus.desc.'+S.focus.id)}),w('focus.nailYes'),w('hay.no'),()=>{const r=R.nailDay(S);if(!r.ok){say(w('focus.already'));return}
  const wk=r.events.find(e=>e.kind==='weekFeature');hearts(6);queueAct({pose:'cheer',say:wk?'🎉 7 nailed days!':'✨ Nailed it!',dur:1.8});after(r.events,null,true);drawFeatures();
  say(w('focus.nailed',{name:focusName().toLowerCase()})+(wk?' '+w('focus.week',{name:focusName().toLowerCase(),feature:w('focus.feature.'+wk.id)}):''),true);if(wk)featureLook()})}
$('focusChip').onclick=focusOpen;
/* the meaning key: grown-ups switch it off in the app (mean=0); the child opens and folds it with the chip */
const MEAN=QS.get('mean')!=='0';
function drawMean(){const on=MEAN&&!TOUCH&&S&&S.ui;$('meanChip').hidden=!on;const open=!!(on&&S.ui.meanOpen!==false);$('meanBox').hidden=!open;$('meanChip').setAttribute('aria-pressed',open?'true':'false');$('meanChip').textContent=open?'💡 Hide what they mean':'💡 What they mean'}
$('meanVerse1').textContent=BIBLE.quote('John 15:5')+'.';$('meanVerse2').textContent=BIBLE.quote('1 Corinthians 3:12-13')+'.';
$('meanChip').onclick=()=>{S.ui.meanOpen=S.ui.meanOpen===false;if(S.ui.meanOpen)speak($('meanBox').textContent);drawMean();save()};$('focusClose').onclick=()=>{$('focusSheet').hidden=true};
/* the big features: built from blocks, outside the plot, one spot each (up to 4 show) */
const featGrp=new THREE.Group();world.add(featGrp);let featKey='';
const FSPOT=[[-12,7],[-12,21],[7,-12],[21,-12]],fspot=i=>i<2?[FSPOT[i][0]-LAND,FSPOT[i][1]]:[FSPOT[i][0],FSPOT[i][1]-LAND];   /* each on its own little floating island beside the rock */
function featureModel(id,Vx,ox,oz){const put=(x,y,z,m)=>Vx.set((x+ox)+','+(y+2)+','+(z+oz),m);const sea=sceneKind==='sea';   /* play round 5: all features share one merged build */
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)===3&&Math.abs(z)===3)continue;put(x,-1,z,sea?'sand':'grass');if(Math.abs(x)<3&&Math.abs(z)<3)put(x,-2,z,sea?'stone':'dirt');if(Math.abs(x)<2&&Math.abs(z)<2)put(x,-3,z,'cliff')}put(0,-4,0,'cliff');
  if(id==='fountain'){for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){const e=Math.max(Math.abs(x),Math.abs(z));if(e===2)put(x,0,z,'stone');else put(x,0,z,'pond')}put(0,0,0,'stone');put(0,1,0,'stone');put(0,2,0,'pond');put(0,3,0,'pond');put(0,4,0,'Mt');[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>put(d[0],1,d[1],'pond'))}
  else if(id==='bell'){for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)put(x,0,z,'stone');for(let y=1;y<5;y++){put(-1,y,-1,'plank');put(1,y,-1,'plank');put(-1,y,1,'plank');put(1,y,1,'plank')}put(0,4,0,'G');put(0,3,0,'G');for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)put(x,5,z,'stone');put(0,6,0,'G')}
  else{for(let y=0;y<3;y++)put(0,y,0,'trunk');for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)for(let y=3;y<=5;y++){const d=Math.abs(x)+Math.abs(z)+Math.abs(y-4);if(d<=3)put(x,y,z,'leaf2')}
    const FR=['Ml','Mj','Mp','Mf'];let i=0;[[2,4,0],[-2,4,0],[0,4,2],[0,4,-2],[1,5,1],[-1,5,-1],[1,3,-1],[-1,3,1],[0,6,0]].forEach(p=>put(p[0],p[1],p[2],FR[i++%4]))}}
function addFeatures(Vx){const fs=(S&&S.features||[]).slice(-4);featKey=fs.map(f=>f.id).join(',');fs.forEach((f,i)=>featureModel(f.id,Vx,...fspot(i)))}   /* play round 6: built with the scenery, sharing its materials */
function drawFeatures(){const fs=(S.features||[]).slice(-4),k=fs.map(f=>f.id).join(',');if(k===featKey||!sceneKind)return;const kind=sceneKind;sceneKind=null;setScene(kind);want()}
function featureLook(){const fs=(S.features||[]).slice(-4);if(!fs.length)return;const sp=fspot(fs.length-1);if(fp)$('insideBtn').click();
  const dx=sp[0]-MID,dz=sp[1]-MID;yaw=Math.atan2(dx,dz);pitch=.3;dist=22;focusCut=null;goalT.set(sp[0],4.5,sp[1]);tgt.copy(goalT);want()}   /* round 5: from outside the island, looking in */
$('planClose').onclick=()=>{$('planSheet').hidden=true};
$('demoClose').onclick=()=>{$('demoSheet').hidden=true};
function demoMenu(){const l=$('demoList');l.innerHTML='';Object.keys(SCEN).filter(id=>!SCEN[id].hide).forEach(id=>{const b=document.createElement('button');b.innerHTML=SCEN[id].name+'<small>'+SCEN[id].steps.length+' steps</small>';b.onclick=()=>demoStart(id);l.appendChild(b)});$('demoSheet').hidden=false}
/* the morning (motivation round 6): one thing from yesterday to celebrate, then one job for today. Short: at age 6 that is all. */
function morningLine(laidY,y,nd,pieces){const aw=a=>a==='other'?w('heart.betterOther'):w('area.'+a),gw=a=>w('goodArea.'+a);
  const pfs=Object.keys(S.b).filter(k=>S.b[k].t==='H'&&S.b[k].pf===S.day-2&&S.b[k].res),won=[...new Set(pfs.filter(k=>S.b[k].res==='less').map(k=>S.b[k].mo||'other'))],again=pfs.some(k=>S.b[k].res==='again');
  const st=(S.stickers||[]).filter(x=>x.day===y),ft=(S.features||[]).find(f=>f.day===y);let best='',cheer='🎉 Good morning!';
  if(ft){best=w('morning.bestWeek',{feature:w('focus.feature.'+ft.id)});cheer='🎉 Look what I built!'}
  else if(won.length){best=w('morning.planWorked',{area:won.map(aw).join(' and ')});cheer='🎉 My plan worked!'}
  else if(st.some(x=>x.id.startsWith('plan-')))best=w('morning.bestPlan');
  else if(st.some(x=>x.id==='clean'||x.id==='stood'))best=w('morning.bestFire');
  else if((nd.none||[]).length)best=w('heart.noneNews',{area:nd.none.map(gw).join(' and ')})+w('heart.helping');
  else if((nd.better||[]).length)best=w('heart.lessNews',{area:nd.better.map(gw).join(' and ')})+w('heart.helping');
  const sm=R.summary(S),pl=S.plan&&S.plan.day===S.day-1;let job='';
  if(nd.spread&&nd.spread.length)job=w('heart.spreadNews',{n:nd.spread.length});
  else if(S.homeBroken)job=w('morning.mend');else if(sm.fallen)job=w('morning.putBack',{n:sm.fallen});
  else if(R.mouldSoon(S).length)job=w('heart.spreadSoon');else if(again)job=w('morning.planAgain');
  else if(sm.nightsToFire===0&&Object.values(S.b).some(b=>b.t==='H'&&b.res==='again'))job=w('morning.againFire');
  else if(pl)job=w('morning.plan',{plan:planText(S.plan.area,S.plan.pick)});
  else if(S.focus)job=w('focus.morning',{name:focusName(),desc:w('focus.desc.'+S.focus.id)});else if(S.fireOwed)job=w('fireWhen.owed');
  say((best||w(laidY?'morning.hello':'morning.helloNew',{n:laidY}))+(job?' '+job:'')+(AGE>6&&pieces?' '+pieces:''),true);
  if(best){hearts(5);queueAct({pose:'cheer',say:cheer,dur:1.8})}}
const TEST={
  isles:()=>{const q=R.nextIsle(S);if(!q){say('The new world is open.');return}if(q.id==='mid'){S.unlocked=true;S.miles.home=1}else if(R.isleNeeds(S,q.id))S.miles.window=S.miles.furn=1;else{S.tray.S+=12;let r;const ev=[];for(let i=0;i<12;i++){r=R.layBridge(S,'S');if(r.ok)ev.push(...r.events)}after(ev);return}after([])},
  demo:()=>demoMenu(),
  day:quiet=>{const laidY=(S.today&&S.today.laid)||0,y=S.day;const nd=R.nextDay(S,(S.weekday+1)%7);
    const items=DAY.slice();items[3]={kind:'gem',fruit:FRUITS[S.day%9]};if(quiet!==true&&S.day>3&&Math.random()<.4)items.push({kind:'straw'});feed(items);
    if(!TOUCH)setTimeout(()=>morningLine(laidY,y,nd,sayAll),200)},
  gold:()=>feed([{kind:'gold'}]),silver:()=>feed([{kind:'silver'}]),gem:()=>feed([{kind:'gem',fruit:FRUITS[(Math.random()*9)|0]}]),
  straw:()=>{momentPick()},treasure:()=>feed([{kind:'treasure',n:2}]),
  fire:()=>runNight('fire'),storm:()=>runNight('storm'),touch:()=>startTouch(),
  big:()=>ask('Big house?','This replaces the age '+AGE+' test building with a big house for the speed test.','Yes, build it','No',()=>bigHouse()),age:()=>{$('whoSheet').hidden=false},
  check:()=>{const r=selfCheck();ask(r.bad.length?'🩺 Something needs looking at':'🩺 All good',
    r.passed+' of '+r.total+' checks passed.'+(r.bad.length?' Not right: '+r.bad.join('; ')+'.':' Walls, room, door, roof, home, walking, wood, pearls, fire, putting back, storm, plans and saving all work.')+(r.problems?' Problems written down so far: '+r.problems+'.':''),'OK','Close',()=>{})},
  kit:()=>{S.tray.G+=200;S.tray.S+=200;S.tray.P+=30;S.tray.X+=30;S.tray.D+=10;S.tray.W+=20;S.tray.T+=6;S.tray.B+=6;S.tray.L+=10;FRUITS.forEach(f=>{for(let i=0;i<12;i++)S.tray.M.push(f)});
    R.CONFIG.plans.forEach(p=>{if(!S.plans.owned.includes(p.id))S.plans.owned.push(p.id)});tool=firstPiece();draw();save();say('🧰 A builder\'s kit: gold, silver, every gem colour (tap Gem again to change colour), pearls, treasure, doors, windows, tables, beds, lamps, and all the plans. Test only.',true)},
  chaffRain:()=>{S.ui.chaffRain=!S.ui.chaffRain;chaffNext=performance.now()+4000;save();say(S.ui.chaffRain?'🪵 Hard moments keep coming: every 25 seconds a wood, hay or stubble block (test only). They never land on a moment with a platform, so a plan can show "did less".':'🪵 Hard moments stopped.')},
  qbar:()=>{S.ui.qbarOff=!S.ui.qbarOff;save();draw();say(S.ui.qbarOff?'📱 Quick test buttons hidden.':'📱 Quick test buttons on: wood, hay, stubble, same again, next day, fire.')},
  endless:()=>{S.ui.endless=!S.ui.endless;topUp();tool=firstPiece();draw();save();say(S.ui.endless?'♾️ Endless pieces on: the tray never runs out (test only).':'♾️ Endless pieces off.')},
  rich:()=>{S.tray.G+=40;S.tray.S+=40;for(let i=0;i<40;i++)S.tray.M.push(FRUITS[i%9]);tool=firstPiece();draw();save();say('Lots of pieces to try things with (test only).')},
  reset:()=>ask('Start again?','This clears the age '+AGE+' test building on this iPad. The children\'s games are not touched.','Yes, start again','No, go back',()=>{clearActs();S=freshState();groundHalf=-1;tool=firstPiece();fp=false;walkPath=[];pending=null;lvl=0;drawIsles();after([]);focusOn(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz),true);say(w('hello'),true)})};
document.querySelectorAll('#testSheet [data-t]').forEach(b=>b.onclick=()=>{$('testSheet').hidden=true;TEST[b.dataset.t]()});
$('testBtn').onclick=()=>{testInfo();$('testSheet').hidden=false};$('testClose').onclick=()=>{$('testSheet').hidden=true};
document.querySelectorAll('#whoSheet [data-age]').forEach(b=>b.onclick=()=>{AGE=+b.dataset.age;pref('age',AGE);$('whoSheet').hidden=true;start()});
function momentPick(){const l=$('momentList');l.innerHTML='';Object.keys(MOMENTS).forEach(id=>{const b=document.createElement('button');b.innerHTML=MOMENTS[id].say.split(' ')[0]+' '+MOMENTS[id].label+'<small>'+MAT_WORD[MOMENTS[id].mat]+'</small>';
  b.onclick=()=>{$('momentSheet').hidden=true;feed([{kind:'straw',moment:id,material:MOMENTS[id].mat}])};l.appendChild(b)});
  const c=document.createElement('button');c.innerHTML='🪰 Chaff (test)<small>🪰 chaff</small>';c.onclick=()=>{$('momentSheet').hidden=true;feed([{kind:'straw',moment:'other',material:'chaff'}])};l.appendChild(c);   /* test only, until Joel picks which moments give chaff */
  $('momentSheet').hidden=false}
$('momentClose').onclick=()=>{$('momentSheet').hidden=true};
/* about 300 blocks: a two-storey house with an inner room, for the speed test */
function bigHouse(){clearActs();S=R.fresh(AGE,S.weekday);const o=MID-7;S.ui={bx:o+5.5,by:0,bz:o+14.5,seen:true};lvl=0;S.tray.S=500;S.tray.G=200;S.tray.D=2;for(let i=0;i<200;i++)S.tray.M.push(FRUITS[i%9]);
  const lay=(t,x,y,z)=>R.place(S,t,x+o,y,z+o);
  for(let y=0;y<4;y++)for(let x=2;x<=11;x++)for(let z=2;z<=11;z++){if(!(x===2||x===11||z===2||z===11))continue;if(x===6&&z===11&&y<2)continue;lay(y%2?'G':'M',x,y,z)}
  lay('D',6,0,11);for(let x=2;x<=11;x++)for(let z=2;z<=11;z++)lay('S',x,4,z);
  for(let y=0;y<2;y++)for(let x=4;x<=8;x++)for(let z=4;z<=8;z++){if(!(x===4||x===8||z===4||z===8))continue;if(x===6&&z===8&&y===0)continue;lay('S',x,y,z)}
  S.tray.S=8;S.tray.G=4;S.tray.M=S.tray.M.slice(0,8);S.rockPts=0;R.checkMiles(S);tool='G';groundHalf=-1;drawIsles();after([]);focusOn(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz));say('A big house of '+Object.keys(S.b).length+' blocks, for the speed test. Turn it, zoom it, go inside.')}

/* ---------- start ---------- */
function start(){clearActs();S=load()||freshState();mend(S);R.setPull(S,QS.get('pull')||'normal');   /* 9 Dec 2026: gentle, normal or strong (grown-ups pick it per child in the app) */if(!S.ui)S.ui={bx:MID+.5,by:0,bz:P-3.5,seen:false};lvl=S.ui.lvl!=null?S.ui.lvl:Math.round(S.ui.by||0);S.ui.by=lvl;
  if(LIVE){S.ui.endless=false;S.ui.chaffRain=false;S.ui.qbarOff=true}   /* the children's game: no endless pieces, no test hard moments, no test buttons */
  else{if(!S.ui.endless2){S.ui.endless=true;S.ui.endless2=1}if(!S.ui.chaffRain2){S.ui.chaffRain=true;S.ui.chaffRain2=1}}chaffNext=performance.now()+8000;topUp();
  const live=LIVE?liveCatchUp():null;   /* 27 Nov 2026 (Joel: "give me unlimited number of jewels"): endless pieces start on for testing */
  if(LIVE&&!TOUCH)R.startVisit(S,QS.get('visit'),+QS.get('mins'));   /* 28 Dec 2026: this visit's own minutes */
  R.respreadHay(S,Math.random);   /* 28 Dec 2026: old piles of wood and chaff move up onto the walls, once */
  tool=firstPiece();fp=false;walkPath=[];pops.clear();
  builder.clear?builder.clear():builder.children.slice().forEach(c=>builder.remove(c));cloud=null;moodParts.length=0;farmerSprite=null;loadFarmer();
  setScene(S.ui.scene||'sky');groundHalf=-1;drawGround();drawIsles();rebuild();unstick();dist=niceDist();goalT.set(S.ui.bx,camY(S.ui.by),S.ui.bz);tgt.copy(goalT);draw();
  $('testBtn').hidden=TOUCH||LIVE;$('homeBtn').hidden=!(LIVE&&INFRAME)||TOUCH;
  if(live)liveShow(live);else if(TOUCH)startTouch();else say(S.ui.seen?w('welcomeBack'):w('hello'),true);
  if(!TOUCH&&(S.ui.fireWait||S.fireOwed)&&R.fireReady(S))setTimeout(()=>ask(w('fire.title'),w('fire.away')+' '+w('fire.text')+(R.stormDue(S)?w('fire.storm'):''),w('fire.light'),'',()=>runNight(),{noNo:1,alt:{label:w('fire.lookFirst'),fn:()=>{say(w('fire.looking'),true)}}}),900);   /* "Not yet" waits once: next visit only "Light the fire" (round 2 heart) */
  buildOver=false;buildSaid=false;buildTick=0;if(timeOn()&&R.buildLeft(S)<=0){buildOver=true;tool='walk';draw();setTimeout(()=>say(w(MORE()),true),400)}timeShow();
  /* 30 Dec 2026: what the wind did, and what still wobbles. It waits for the fire box to close: a tower only blows down after the child was told */
  wobSaid=false;clearTimeout(windT);if(!TOUCH){const mine=S,tellWind=()=>{if(S!==mine||demo)return;if(busyModal()){windT=setTimeout(tellWind,1500);return}const blew=S.blew&&!S.blew.told,wn=R.warnWobble(S).length;if(!blew&&!wn){save();return}wobSaid=true;if(blew)S.blew.told=1;say((sayAll?sayAll+' ':'')+(blew?w(S.blew.n===1?'wobble.wind1':'wobble.wind',{n:S.blew.n}):w('wobble.still')),true);save()};windT=setTimeout(tellWind,live&&live.rolled?3200:1800)}
  S.ui.seen=true;save()}
