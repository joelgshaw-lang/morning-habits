'use strict';
/* Rock World, part 6 of 9: test tools, self-check, Show me. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- grown-ups' test tools (this test copy only) ---------- */
const DAY=[{kind:'gold'},{kind:'silver'},{kind:'silver'},{kind:'gem',fruit:'k'},{kind:'gem',fruit:'j'}];
const FRUITS=['l','j','p','t','k','b','f','e','r'];
/* grown-ups' test (27 Nov 2026, Joel: "periodically the chaff blocks come through and he reacts"): every 25 seconds a random
   hard moment brings one chaff block; the builder acts it out under the dark cloud, lays it, then prays. Waits while he is busy,
   a sheet is open or the page is hidden; stops adding once 12 chaff blocks are waiting. */
let chaffNext=0;
setInterval(()=>{try{if(!S||!S.ui||!S.ui.chaffRain||demo||TOUCH||document.hidden||act||acts.length||pending)return;
  if(document.querySelector('.sheet:not([hidden])'))return;const now=performance.now();if(now<chaffNext)return;chaffNext=now+25000;
  if(Object.values(S.b).filter(b=>b.t==='H').length>=12)return;
  const mat=['wood','hay','stubble'][(S.ui.rainI=((S.ui.rainI||0)+1)%3)],held=new Set(Object.values(S.b).filter(b=>b.t==='H'&&b.pf!=null).map(b=>b.mo));   /* Joel 27 Nov: wood, hay and stubble in turn; never on a moment with a platform */
  const ids=Object.keys(MOMENTS).filter(k=>k!=='other'&&MOMENTS[k].mat===mat&&!held.has(k));if(!ids.length)return;const id=ids[Math.random()*ids.length|0];
  S.today.straw=Math.min(S.today.straw||0,R.CONFIG.strawCapByAge[S.age]-1);   /* test only: the daily limit on hay does not stop it */
  feed([{kind:'straw',moment:id,material:mat}])}catch(e){problem('hard moments test: '+(e&&e.message))}},1000);
/* the quick test buttons */
function qMoment(mat,id){if(!id){const ids=Object.keys(MOMENTS).filter(k=>k!=='other'&&MOMENTS[k].mat===mat);id=ids[Math.random()*ids.length|0]}
  S.today.straw=Math.min(S.today.straw||0,R.CONFIG.strawCapByAge[S.age]-1);feed([{kind:'straw',moment:id,material:mat||MOMENTS[id].mat}])}
const QB={wood:()=>qMoment('wood'),hay:()=>qMoment('hay'),stubble:()=>qMoment('stubble'),
  again:()=>{const hs=Object.values(S.b).filter(b=>b.t==='H'),pf=hs.find(b=>b.pf!=null),last=hs[hs.length-1],mo=(pf||last||{}).mo;
    if(!mo||!MOMENTS[mo]){say('🔁 No hard moment yet. Tap 🪵 Wood, 🌾 Hay or 🥀 Stubble first.');return}qMoment(MOMENTS[mo].mat,mo)},
  day:()=>TEST.day(true),fire:()=>runNight('fire'),
  heaven:()=>{if(fp)$('insideBtn').click();yaw=lookYaw;pitch=.26;dist=48;goalT.set(MID,1,MID);lookUp=true;want();say('✨ Far away, in the great light, the city of God. One day, a home with Jesus (Revelation 21:23).')}};   /* test: tilt the view up to see the city */
document.querySelectorAll('#qbar [data-q]').forEach(b=>b.onclick=()=>{if(busyModal()||act||acts.length||pending)return;try{QB[b.dataset.q]()}catch(e){problem('quick test: '+(e&&e.message))}});
function feed(items){const a=feedApply(items);if(a.un){a.hay=a.hay.filter(h=>S.b[h.k]&&S.b[h.k].t==='H');rebuild()}feedShow(a)}
function feedApply(items,a){a=a||{got:{},hay:[],evs:[],tr:0,capped:0};
  items.forEach(it=>{const r=R.addItem(S,it,Math.random);if(r.unsent){a.un=(a.un||0)+1;return}if(!r.ok){if(r.why==='cap')a.capped++;return}
    if(r.gave)Object.keys(r.gave).forEach(k=>a.got[k]=(a.got[k]||0)+r.gave[k]);if(r.hay)r.hay.forEach(k=>a.hay.push({k,moment:it.moment}));if(r.events)a.evs.push(...r.events);if(it.kind==='treasure')a.tr++});
  return a}
function feedShow(a){const{got,hay,evs,tr,capped}=a;
  ['G','S','M','X'].forEach(k=>{if(got[k])queueAct({pose:GOOD[k].pose,say:GOOD[k].say,dur:2.0,fx:'hop',hearts:1})});   /* good acts last longer and hop: the fun ones */
  const list=Object.keys(got).filter(k=>k!=='X').map(k=>got[k]+' '+(k==='M'&&got[k]>1?'gems':pname(k).toLowerCase()));const words=[];
  if(list.length)words.push(w('arrived',{list:list.join(', ')}));if(evs.some(e=>e.kind==='coins'))words.push(w('yay.coins'));if(tr)words.push('✨ '+w('treasure'));
  if(capped&&!words.length)words.push('That is the most for today (the daily limit).');
  if((tool==='walk'||!(R.count(S,tool)>0))&&!buildOver)tool=firstPiece();
  const last=hay.length?hay[hay.length-1].k:null,sandEv=evs.filter(e=>e.kind==='sandCame'||e.kind==='sandLesson');
  hay.forEach((h,i)=>hayScene(h.k,h.moment,i===hay.length-1?()=>{after(sandEv,null,true);if(!TOUCH&&!fp&&AGE>6){heartOpen(S.b[h.k]&&S.b[h.k].mo);const[hx,hy,hz]=U(h.k);heartLook(hx,hy,hz)}const les=sandEv.some(e=>e.kind==='sandLesson');const prev=$('say').textContent?sayAll+' ':'';   /* heart round 4: the landing line joins the morning news, never wipes it */
    say(prev+(les?'🏖️ '+w('sandLesson')+' ':'')+w(TOUCH?'hay.touch':'hay.landed',matVars(last))+(sandEv.some(e=>e.kind==='sandCame')&&!(AGE===6&&les)?' '+w('rock.sand'):''),les||!!prev);draw()}:null));
  after(hay.length?[]:evs);if(words.length)say(words.join(' '))}
function testInfo(){const sm=R.summary(S);$('chaffBtn').innerHTML='🪰 Chaff keeps coming: '+(S.ui.chaffRain?'ON':'off')+'<small>a hard moment every 25 seconds, the builder acts it out and lays chaff (tap to change)</small>';$('endlessBtn').innerHTML='♾️ Endless pieces: '+(S.ui.endless?'ON':'off')+'<small>never run out (tap to change)</small>';$('testInfo').textContent='Age '+AGE+', day '+S.day+' ('+WEEK[S.weekday]+'). Fire nights for this age: '+R.CONFIG.fireNights[AGE].map(d=>WEEK[d]).join(', ')+' (none before day '+R.CONFIG.firstFireDay+'). Today so far: gold '+S.today.G+'/1, silver '+S.today.S+'/2, gems '+S.today.gem+'/6, hay '+S.today.straw+'/'+R.CONFIG.strawCapByAge[AGE]+'. Fallen blocks: '+sm.fallen+'.';
  const pr=problems().length;const inf=renderer.info.render;$('perfNote').textContent=(pr?'Problems written down: '+pr+'. ':'')+'Speed check: '+Object.keys(S.b).length+' blocks drawn with '+inf.calls+' draw jobs and '+inf.triangles+' triangles.'}
/* 🩺 Check everything: plays a whole game by itself on a copy, checks each step, then puts everything back as it was.
   Nothing is saved while it runs. It is there so a grown-up can check the game on the real iPad. */
function selfCheck(){const keep=S,keepLvl=lvl,keepUi=JSON.stringify(S.ui),keepCam=[yaw,pitch,dist,fyaw,fpitch,fp,tgt.clone(),goalT.clone()],res=[];noSave=true;let errs=0;
  const ok=(name,c)=>{res.push({name,pass:!!c});};
  try{
    S=R.fresh(AGE,1);S.ui={bx:MID+.5,by:0,bz:P-3.5};lvl=0;const pts0=S.rockPts;groundHalf=-1;drawGround();S.tray.S=200;S.tray.G=60;for(let i=0;i<40;i++)S.tray.M.push('k');
    const o=MID-3,ring=[];for(let x=o;x<=o+5;x++)for(let z=o;z<=o+5;z++)if(x===o||z===o||x===o+5||z===o+5)ring.push([x,z]);
    let laid=0;for(const y of [0,1])for(const [x,z] of ring)if(R.place(S,'S',x,y,z).ok)laid++;
    ok('Lays a ring of walls, 2 high',laid===40);ok('Notices a room',!!R.house(S).room);
    R.make(S,'D');const sw=R.swapIn(S,'D',o+2,0,o);ok('A door goes into the wall',sw.ok&&S.b[K(o+2,0,o)].t==='D');
    for(let d=0;d<=2;d++)for(let x=o;x<=o+5;x++)for(let z=o;z<=o+5;z++)if(Math.min(x-o,o+5-x,z-o,o+5-z)===d)R.place(S,'G',x,2,z);
    R.checkMiles(S);ok('A roof makes it a home',!!S.miles.home);ok('The family middle opens',S.unlocked);
    rebuild();ok('Draws the home in a few draw jobs',merged.length>0&&merged.length<40);
    ok('Gold and silver grow the rock',S.rockPts>pts0);
    S.ui.bx=o+2.5;S.ui.bz=o+2.5;lvl=0;const pth=pathTo(o-2,0,o+2);ok('The builder finds a way out',pth.length>0);
    ok('…through the door, never a wall',pth.every(c=>{const b=S.b[K(c[0],c[1],c[2])];return !b||b.t==='D'}));
    S.ui.bx=o+2.5;S.ui.bz=o+3.5;fyaw=0;yaw=-Math.PI;const sx=S.ui.bz;joy.x=0;joy.y=-1;const wasFp=fp;fp=true;fyaw=0;for(let i=0;i<40;i++)joyMove(.05);joy.y=0;fp=wasFp;
    ok('The walking stick stops at a wall',S.ui.bz<o+5);
    const it=R.addItem(S,{kind:'straw',material:'wood'},()=>.1);ok('Wood lands from a hard moment',it.ok&&it.hay.length===1&&S.b[it.hay[0]].m==='wood');
    const f1=R.forgive(S,it.hay[0]);ok('Putting it right makes a pearl',f1.ok&&S.b[it.hay[0]].t==='P');
    R.nextDay(S);const it2=R.addItem(S,{kind:'straw',material:'hay'},()=>.9);S.fires=1;
    const before=Object.keys(S.b).length,f=R.fire(S);ok('Fire burns the hay',f.burned.length===1&&!S.b[it2.hay[0]]);
    ok('No more than the limit falls',f.fell.length<=(R.CONFIG.maxFall[AGE]||99));
    const pb=R.putBack(S,10);ok('Fallen blocks can be put back',!S.fallen.length||pb.moved>0);
    S.tray.S+=20;R.place(S,'S',1,0,1);S.toldSand=1;const st=R.storm(S);ok('A storm washes away what stands on sand',st.fell.includes(K(1,0,1)));
    S.tray.S+=10;const pr=R.buyPlan(S,'cottage');ok('A plan can be bought',pr.ok);const sp=R.planSpot(S,'cottage',MID,MID);ok('A plan finds a spot',!!sp&&R.usePlan(S,'cottage',sp.x0,sp.z0).ok);
    rebuild();ok('The plan outline is drawn',!!ghost);
    S.miles.window=1;S.miles.furn=1;S.tray.S+=80;let laidB=0;for(let i=0;i<48;i++)if(R.layBridge(S,'S').ok)laidB++;ok('A long bridge reaches the new world',laidB===48&&!R.nextIsle(S));drawIsles(true);
    ok('He can stand in the new world',goIsle('world')&&S.ui.bx>70);ok('…and walk home from it over the bridge',(()=>{const pt=pathTo(MID,0,MID+9),e=pt[pt.length-1];return !!e&&e[0]<P})());
    let up=0;for(let y=0;y<30;y++)for(const [x,z] of [[90,10],[91,10],[92,10],[90,11],[92,11],[90,12],[91,12],[92,12]]){S.tray.S=9;if(R.place(S,'S',x,y,z).ok)up++}ok('A sound tower goes 30 high',up===240&&!Object.keys(R.wobbly(S).all).length);
    S.tray.S=9;for(let y=0;y<5;y++)R.place(S,'S',95,y,20);ok('Five lone blocks topple; the bottom one stays',!!S.b[K(95,0,20)]&&!S.b[K(95,1,20)]);
    const js=JSON.stringify(S);ok('The save can be written and read back',okState(JSON.parse(js)));
    paint();ok('Draws with no trouble',renderer.info.render.calls<200);
  }catch(e){errs++;res.push({name:'Unexpected problem: '+(e&&e.message),pass:false});problem('self-check: '+(e&&e.message))}
  S=keep;lvl=keepLvl;S.ui=JSON.parse(keepUi);noSave=false;[yaw,pitch,dist,fyaw,fpitch,fp]=keepCam;tgt.copy(keepCam[6]);goalT.copy(keepCam[7]);groundHalf=-1;drawGround();drawIsles(true);rebuild();draw();
  const bad=res.filter(r=>!r.pass);return{passed:res.length-bad.length,total:res.length,bad:bad.map(r=>r.name),problems:problems().length}}
/* ---------- 🎬 Show me (27 Nov 2026, Joel: "give me a button to show me how different scenarios would work"). Each walk-through
   runs on a pretend building (nothing is saved); Next ▶ moves it on, Stop puts the real building back. ---------- */
let demo=null;
function demoHome(){const o=MID-2,cells=[];S.tray.S=200;S.tray.G=200;
  const ring=(y,t)=>{for(let x=o;x<=o+4;x++)for(let z=o;z<=o+4;z++)if(x===o||x===o+4||z===o||z===o+4){if(y<2&&x===o+2&&z===o+4)continue;R.place(S,t,x,y,z)}};
  ring(0,'S');ring(1,'S');R.place(S,'D',o+2,0,o+4);ring(2,'G');ring(3,'G');for(let p=0;p<3;p++)for(let x=o+1;x<=o+3;x++)for(let z=o+1;z<=o+3;z++)R.place(S,'G',x,3,z);
  R.checkMiles(S);for(const k in S.b)cells.push([k,JSON.stringify(S.b[k])]);S.tray.S=4;S.tray.G=2;S.tray.M=['k','j'];S.today=Object.assign(S.today,{G:0,S:0,gem:0,straw:0,pearls:0});return cells}
function demoWeak(mo,x,y,z){const k=K(x,y,z);S.b[k]={t:'H',m:(MOMENTS[mo]||MOMENTS.other).mat,mo,d:S.day};const lg=S.log||(S.log={}),ld=lg[S.day]||(lg[S.day]={});ld[mo]=(ld[mo]||0)+1;hayScene(k,mo,()=>{rebuild();draw()});rebuild()}
function demoAgain(mo){const lg=S.log||(S.log={}),ld=lg[S.day]||(lg[S.day]={});ld[mo]=(ld[mo]||0)+1}   /* the same hard moment happened again today (no new block, to keep the picture simple) */
function demoDay(){const nd=R.nextDay(S,(S.weekday+1)%7);rebuild();draw();return nd}
function demoMend(){demo.home.forEach(([k,j])=>{if(!S.b[k])S.b[k]=JSON.parse(j)});S.fallen=[];after(R.checkMiles(S))}
function demoLook(){if(fp)$('insideBtn').click();focusOn(new THREE.Vector3(MID+.5,0,MID+.5),true);yaw=.75;pitch=.62;want()}
function demoLamp(on){lamp=on;$('lampBtn').classList.toggle('on',on);rebuild()}
const SCEN={
  fire:{name:'A hard day, then the fire',steps:[
    {cap:'Here is a finished home on the rock: silver walls, a gold roof and a door.'},
    {cap:'A hard moment: being rude. The builder acts it out, and a weak hay block goes into the wall, with slime and flies until he says sorry.',run:()=>demoWeak('rude',MID-2,1,MID)},
    {cap:'Another hard moment: fighting. A wood block goes into the other wall.',run:()=>demoWeak('fight',MID+2,1,MID)},
    {cap:'The next day both happened again, just as much. So both pieces are "in danger": they glow like coals and burn first.',run:()=>{demoDay();demoAgain('rude');demoAgain('fight');demoDay();rebuild();draw()}},
    {cap:'🔦 Check shows it: red is what the fire would burn or knock down, amber is what is in danger.',run:()=>demoLamp(true)},
    {cap:'🔥 Fire night. The weak pieces burn, and the blocks resting on them fall. Some can be put back; some broke for good.',run:()=>{demoLamp(false);runNight('fire')}},
    {cap:'Repair: ↩️ Put back gives back the good blocks that fell, then the child taps the gaps to build them in again.',run:()=>{R.putBack(S,20);demoMend()}},
    {cap:'Sorry still matters after the fire. The 💛 heart list keeps both moments: 🙏 sorry to Jesus, 🤝 sorry to them, then ✨ Made it right (a grown-up\'s yes) gives a pearl: the fruit of a changed heart.',run:()=>heartOpen()}]},
  sorry:{name:'Sorry, a plan, and change',steps:[
    {cap:'A finished home on the rock.'},
    {cap:'A hard moment: being rude, twice. Two hay blocks go into the walls. No sorry yet: slime leaks onto the blocks next to them, and flies buzz round.',run:()=>{demoWeak('rude',MID-2,1,MID);demoWeak('rude',MID+2,1,MID)}},
    {cap:'The 💛 heart list (the 4 that matter most, worst at the top). "Jesus loves you" comes first, then a prayer to pray.',run:()=>heartOpen('rude')},
    {cap:'🙏 Sorry to Jesus: forgiven at once. The flies go, the slime stops, the cloud lifts. 🤝 Sorry to them: the mould washes off.',run:()=>{R.sorryArea(S,'rude','jesus');R.sorryArea(S,'rude','them');darkCloud(false);heartAfter([]);say(w('heart.didThem'))}},
    {cap:'Repentance is sorry, then turning around. 📝 The child picks one plan: "When I ask for something, I will use please, thank you and a calm voice."',run:()=>{const row=R.heartList(S).find(r=>r.area==='rude');if(row)planOpen(row)}},
    {cap:'Then they try it straight away: 🎭 practise it once (with a breathing circle), or 🖍️ draw themselves doing it. A drawing stays with the plan.',run:()=>{planPick(0)}},
    {cap:'The weak blocks come out, and a wooden platform holds the wall for now. It holds through the fires until the next day shows the change.',run:()=>{clearInterval(prT);$('practiceSheet').hidden=true;planMade(0,'practise',null);heartOpen('rude')}},
    {cap:'✨ Made it right: a grown-up says yes, and the child gets a pearl, the fruit of a changed heart (Matthew 3:8). It waits in the tray.',run:()=>{R.rightArea(S,'rude');heartAfter([]);say(w('heart.didRightPearl'),true)}},
    {cap:'The next day is the practice day: the plan is shown each morning. Being rude happened only once (it was twice): less!',run:()=>{$('heart').hidden=true;demoDay();demoAgain('rude');say(w('morning.plan',{plan:planText('rude',0)}),true)}},
    {cap:'The morning after: "Your plan worked!" The platform glows gold, ready to fill in.',run:()=>{demoDay();say(w('morning.planWorked',{area:w('area.rude')}),true);hearts(5);heartOpen('rude')}},
    {cap:'✨ Fill it in: the pearl goes in first, the fruit of repentance, and gold or silver for the other. Now it is part of the wall for good, and a 💛 changed-heart sticker is earned.',run:()=>{const r=R.fillArea(S,'rude','G');heartAfter(r.events||[]);say(w(r.pearls?'heart.pfFilledPearl':'heart.pfFilled')+((r.events||[]).some(e=>e.id==='changed')?' '+w('yay.changed'):''),true);hearts(5)}},
    {cap:'🔥 Fire night: nothing weak is left, so everything stands.',run:()=>{$('heart').hidden=true;runNight('fire')}}]},
  danger:{name:'The same again',steps:[
    {cap:'A finished home on the rock.'},
    {cap:'A hard moment: didn\'t listen. Stubble goes into the wall. The child says both sorries and picks a plan, so a temporary platform goes in.',run:()=>{demoWeak('listen',MID-2,1,MID);R.sorryArea(S,'listen','jesus');R.sorryArea(S,'listen','them');R.planMake(S,'listen',0);rebuild();draw()}},
    {cap:'The next day it happened again, just as much. Jesus has still forgiven, but the change has not shown yet: the platform turns dark ("same again").',run:()=>{demoDay();demoAgain('listen');demoDay();heartOpen('listen');say(w('morning.planAgain'),true)}},
    {cap:'🔦 Check: the platform is at risk. It was never filled in, so it will give way at the fire.',run:()=>{$('heart').hidden=true;demoLamp(true)}},
    {cap:'🔥 Fire night: the platform gives way, and what rested on it falls. Grace first: the fire tests the work, never the child. They can pick the plan again tomorrow.',run:()=>{demoLamp(false);runNight('fire')}}]},
  mould:{name:'Mould spreads',steps:[
    {cap:'A finished home on the rock.'},
    {cap:'A hard moment: grumbling. Stubble goes into the wall, and no sorry is said.',run:()=>demoWeak('grumpy',MID-2,1,MID)},
    {cap:'Next morning, a warning (grace first): "Jesus is ready to forgive. Say sorry to him today and the mould will not spread."',run:()=>{demoDay();say(w('heart.spreadSoon'),true)}},
    {cap:'Still no sorry. Overnight the mould spreads into a gold or silver block touching it (Hebrews 12:15).',run:()=>{const nd=demoDay();say(nd.spread&&nd.spread.length?w('heart.spreadNews',{n:nd.spread.length}):'',true)}},
    {cap:'🙏 Sorry to Jesus stops the spreading at once. Both sorries and ✨ Made it right make the spoiled blocks good again; a plan turns the stubble into a platform.',run:()=>{R.sorryArea(S,'grumpy','jesus');R.sorryArea(S,'grumpy','them');R.planMake(S,'grumpy',0);heartAfter([]);heartOpen('grumpy');say(w('heart.didJesus'))}}]},
  focus:{name:'A focus habit for a week',steps:[
    {cap:'A finished home. The child picks one thing to grow in, for example Obeying: "say yes and come straight away" (Colossians 3:20).',run:()=>{R.setFocus(S,'obey');draw()}},
    {cap:'At night a grown-up says "Nailed it today!" A fruit stone arrives, glowing in the colour of the habit.',run:()=>{const r=R.nailDay(S);hearts(6);after(r.events,null,true);say(w('focus.nailed',{name:'obeying'}),true)}},
    {cap:'A fruit stone builds like any block, here on the roof. Two of them make a stained-glass window for the wall.',run:()=>{S.tray.Y=(S.tray.Y||0)+2;R.place(S,'Y',MID,4,MID);R.make(S,'V');R.swapIn(S,'V',MID-2,1,MID);after([],null,true);demoLook()}},
    {cap:'Some days are not nailed. That is fine: a slip never takes anything away, and every nailed day still counts.',run:()=>{demoDay();demoDay();draw()}},
    {cap:'7 nailed days (not always in a row): something extra special. A bell tower now stands on the island!',run:()=>{for(let i=0;i<6;i++){demoDay();R.nailDay(S)}draw();drawFeatures();featureLook();hearts(6);say(w('focus.week',{name:'obeying',feature:w('focus.feature.bell')}),true)}}]},
  clean:{name:'A clean fire',steps:[
    {cap:'A finished home on the rock, with nothing weak in it.'},
    {cap:'🔥 Fire night: nothing burns, everything stands, and a ⭐ sticker is earned. (A platform filled with a pearl counts as clean too.)',run:()=>runNight('fire')}]}};
function demoStart(id){const sc=SCEN[id];if(!sc)return;$('hud').style.visibility='hidden';say('');$('testSheet').hidden=true;$('demoSheet').hidden=true;$('heart').hidden=true;
  if(!demo)demo={keep:S,keepUi:JSON.stringify(S.ui),keepLvl:lvl};noSave=true;clearActs();
  S=R.fresh(AGE,1);S.ui={bx:MID+.5,by:0,bz:MID+5.5,seen:true};S.fires=3;lvl=0;groundHalf=-1;demo.home=demoHome();demo.sc=sc;demo.i=0;
  drawGround();rebuild();draw();demoLook();$('demoBar').hidden=false;demoShow()}
function demoShow(){const st=demo.sc.steps[demo.i];$('demoTitle').textContent='🎬 '+demo.sc.name+' · '+(demo.i+1)+' of '+demo.sc.steps.length;$('demoText').textContent=st.cap;
  $('demoNext').textContent=demo.i<demo.sc.steps.length-1?'Next ▶':'Finish';try{if(st.run)st.run();if(!$('heart').hidden)drawHeart()}catch(e){problem('show me: '+(e&&e.message))}want()}   /* round 7: an open heart list keeps up with each step */
function demoStop(){if(!demo)return;$('hud').style.visibility='';clearInterval(prT);planRow=null;prDraw=null;['planSheet','practiceSheet','focusSheet'].forEach(id=>$(id).hidden=true);clearActs();$('heart').hidden=true;$('modal').hidden=true;$('demoBar').hidden=true;demoLamp(false);
  S=demo.keep;S.ui=JSON.parse(demo.keepUi);lvl=demo.keepLvl;demo=null;noSave=false;groundHalf=-1;drawGround();drawIsles(true);rebuild();draw();focusOn(new THREE.Vector3(S.ui.bx,S.ui.by,S.ui.bz),true);say('')}
$('demoNext').onclick=()=>{if(!demo)return;if(demo.i<demo.sc.steps.length-1){demo.i++;demoShow()}else demoStop()};$('demoStop').onclick=demoStop;
