'use strict';
/* Rock World, part 4 of 9: the goal, tray, building, heart list, plans, nights. Loaded in order by world.html; the parts share their names. Map: README.md */
/* ---------- the words and buttons ---------- */
let tool='G',fp=false;
const MADE=['D','W','T','B','L','V'];   /* things made with 🪚 Make (R.CONFIG.recipes) */
function firstPiece(){return ORDER.find(t=>(TOUCH||(t!=='P'&&t!=='Y'))&&(TOUCH?R.todayLeftKind(S,t)>0:R.count(S,t)>0))||'walk'}   /* motivation round 5: a pearl or fruit stone is only ever picked by the child */   /* the morning minute starts with a piece from today */
function burnChip(){if(TOUCH)return'';const n=R.heartList(S).filter(r=>(!r.keys.length||r.keys.some(k=>!hidden.has(k)))&&!(r.state==='platform'&&r.pst==='waiting'&&r.rpAll)).length;return n?w('chip.heart',{n}):''}   /* never a list of wrongs; hidden in the morning minute (round 3 heart) */
function draw(){const sm=R.summary(S),h=R.house(S);
  $('who').textContent=(NAME==='builder'?'🔨 My building':'🔨 '+NAME)+' · age '+AGE+(LIVE?'':' (test)')+((S.stickers||[]).length&&!TOUCH?' · ⭐ '+S.stickers.length:'');   /* the child's own stickers, never compared */   /* no level badge or day count to compare (round 3 heart) */
  const bc=burnChip(),parts=[];if(bc)parts.push(bc+(sm.danger&&AGE>6?w('chip.danger',{n:sm.danger}):'')+(sm.leaning&&AGE>6?w('chip.leaning',{n:sm.leaning}):''));if(sm.onSand&&(AGE>6||sm.stormDue))parts.push(w('chip.sand',{n:sm.onSand}));   /* age 6 is told too when a storm is coming (round 4) */if(sm.fallen&&AGE>6)parts.push(w('chip.fallen',{n:sm.fallen}));
  {const co=R.cutsOpen(S);let seen=S.ui.cutsSeen;if(!Array.isArray(seen))seen=S.ui.cutsSeen=co.slice(0,typeof seen==='number'?seen:1);const nw=co.filter(c=>!seen.includes(c));
    if(!TOUCH&&!demo&&nw.length){S.ui.cutsSeen=co.slice();setTimeout(()=>{say(sayAll+' '+nw.map(c=>w('cuts.unlocked',{name:w('cuts.name.'+c)})).join(' '),true);hearts(5)},2600)}}   /* motivation round 7: the right cut, after the moment that earned it */
  drawMean();$('focusChip').hidden=TOUCH;$('focusChip').textContent=S.focus?w('focus.chip',{name:focusName(),n:S.focus.n&&S.focus.n%7===0&&S.today.nailed?7:S.focus.n%7}):w('focus.pick');drawFeatures();
  $('hayChip').hidden=!parts.length;$('hayChip').textContent=parts.join(' · ');drawHeart();
  const ns=R.nextStep(S);let g;
  if(S.homeBroken)g='<b>Mend it:</b> '+w('goal.broken');
  else if(R.bridgeSite(S)&&!(R.planStatus(S)&&!R.planStatus(S).done))g='<b>🌉</b> '+isleW('goal',{n:R.bridgeCells(R.bridgeSite(S)).length-R.bridgeLaid(S,R.bridgeSite(S).id)});
  else if(!ns.id||(S.plans&&S.plans.done&&S.plans.done.length&&!S.plans.active&&['window','furn'].includes(ns.id))){   /* heart round 3: never "Well done! Well done!" */const last=S.plans&&S.plans.done&&S.plans.done.length?R.planOf(S.plans.done[S.plans.done.length-1]):null;
    const nxt=R.CONFIG.plans.find(p=>!(S.plans.owned||[]).includes(p.id)&&(!p.isle||R.isleOpen(S,p.isle)));
    g=last&&nxt?'<b>📐</b> '+w(R.canBuyPlan(S,nxt.id)?'goal.nextPlan':'goal.saveFor',{name:last.name,next:nxt.name}):'<b>🎉</b> '+w('goal.done');}
  else if(['door','roof','home'].includes(ns.id)&&h.room&&h.room.cells.length<R.CONFIG.homeMinCells)g='<b>Next:</b> '+w('goal.bigger');   /* heart round 4: from the door step on */   /* heart round 3: a small room says how to grow it */
  else g='<b>Next:</b> '+w('goal.'+ns.id+((ns.id==='door'&&R.count(S,'D'))||(ns.id==='window'&&(R.count(S,'W')||R.count(S,'V')))?'Have':''),{n:h.room?h.room.roofed:0,total:h.room?h.room.cells.length:0});
  const n=sm.nightsToFire;let fl='';
  if(n!=null&&!S.today.fired)fl=S.fireOwed?w('fireWhen.owed'):n===0?w('fireWhen.tonight'):n===1?w('fireWhen.tomorrow'):w('fireWhen.day',{when:WEEK[(S.weekday+n)%7]});
  else if(S.today.fired)fl='The fire is over for today.';
  if(sm.stormDue&&!S.today.fired)fl+=' A storm is coming with the next fire.';
  const ps=R.planStatus(S);if(ps&&!ps.done&&!S.homeBroken)g='<b>📐 '+ps.name+':</b> '+w(ps.missing.every(m=>m.door||S.b[m.key])&&!TOUCH?'plan.doorLeft':planShown()||TOUCH?'plan.left':'plan.leftHidden',{n:ps.total-ps.filled,total:ps.total});
  const rk=w('rock.size')+(sm.toGrow!=null&&AGE>6?' '+w(sm.toLand?'rock.toLand':'rock.toGrow',{n:sm.toGrow}).replace(/\(1 (.*?)blocks/,'(1 $1block'):'');
  $('goal').innerHTML=g+(!TOUCH?'<small>'+(fl?fl+' · ':'')+rk+'</small>':'');
  /* tray */
  const t=$('tray'),sl=t.scrollLeft,tl=R.todayLeft(S);t.innerHTML='';t.classList.toggle('off',touchOver||buildOver);   /* 15 Dec 2026: the tray stays on in the morning minute with no pieces left, so Walk and Pick up still work */
  if(TOUCH){const c=document.createElement('span');c.className='chip';c.style.alignSelf='center';c.textContent=tl?w('touch.chip',{n:tl}):w('touch.none');t.appendChild(c)}
  const add=(id,html,label)=>{const b=document.createElement('button');b.innerHTML=html;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',tool===id?'true':'false');if(tool===id)b.className='on';b.onclick=()=>{if(id==='M'&&tool==='M'&&nextGem())return;tool=id;draw()};t.appendChild(b)};
  add('walk',icon('walk')+'Walk','Walk');
  add('pick',icon('pick')+'Pick up','Pick up');   /* 15 Dec 2026 (Joel: "they have no pick up"): Pick up in the morning minute too */
  ORDER.forEach(k=>{const c=R.count(S,k);if(!c&&!'GSM'.includes(k))return;const col=k==='M'?(FRUIT[S.tray.M[0]]||FRUIT.l):COL[k];
    const cc=TOUCH&&!MADE.includes(k)?R.todayLeftKind(S,k):c;if(TOUCH&&!cc)return;   /* 21 Dec 2026: made things (door, window...) show in the morning minute too */add(k,(icon(k,col)||'<span class="sw" style="background:'+col+'"></span>')+pname(k)+'<span class="n">'+(S.ui.endless&&!TOUCH&&'GSMPX'.includes(k)?'∞':'× '+cc)+'</span>',pname(k)+', '+cc)});
  t.scrollLeft=sl;trayMore();placeStick();   /* visual round 7: never over the tray */
  /* side */
  $('fireBtn').hidden=TOUCH||!R.fireReady(S);
  $('insideBtn').hidden=TOUCH;$('makeBtn').hidden=false;   /* 21 Dec 2026 (Joel: "the button to craft has disappeared"): Make shows in the morning minute and after time's up too */$('plansBtn').hidden=TOUCH||buildOver;
  $('insideBtn').innerHTML=fp?'<span class="big">🦅</span>From above':'<span class="big">👀</span>My eyes';$('zin').hidden=fp;$('zout').hidden=fp;
  {const ps=R.planStatus(S);$('autoBtn').hidden=!ps||ps.done;$('outlineBtn').hidden=TOUCH||!ps||ps.done;$('outlineBtn').setAttribute('aria-pressed',planShown()?'false':'true');$('outlineN').textContent=planShown()?'Hide plan':'Show plan'}
  $('lampBtn').hidden=TOUCH||!(sm.hay||sm.leaning);$('lampN').textContent=sm.nightsToFire===0||sm.nightsToFire===1?'Check!':'Check';
  const left=sm.putBackLeft;$('backBtn').hidden=TOUCH||buildOver||!left;$('backN').textContent='Put back '+Math.min(10,left);
  $('voiceBtn').innerHTML='<span class="big">'+(VOICE?'🔊':'🔈')+'</span>Voice '+(VOICE?'on':'off');
  /* the sheep lives in a finished home */
  if(S.miles.home){sheep.visible=true;if(h.room&&h.room.home){const c=h.room.cells.find(c=>!S.b[K(c[0],0,c[1])])||h.room.cells[0];sheep.position.set(c[0]+.5,0,c[1]+.5)}else sheep.position.set(3.5,0,P-1.4)}else sheep.visible=false;
  want()}
let wobSaid=false;
function after(events,extra,quiet){rebuild();unstick();drawIsles();const won=[];
  (events||[]).forEach(e=>{if(e.kind==='mile')won.push(w('yay.'+e.id));if(e.kind==='unlocked'){won.push(w('yay.unlocked'));drawIsles()}if(e.kind==='mended')won.push(w('yay.mended'));if(e.kind==='broken')won.push(w('yay.broken'));if(e.kind==='chest')won.push(w('yay.chest'));if(e.kind==='coins')won.push(w('yay.coins'));if(e.kind==='sticker')won.push(w(e.id==='clean'?'yay.stickerClean':e.id==='changed'?'yay.changed':'yay.sticker'))});
  const lesson=(events||[]).some(e=>e.kind==='sandLesson');
  if(drawGround())unstick();
  const grewLand=(events||[]).some(e=>e.kind==='landGrew');if(grewLand){won.push(w('rock.land'));queueAct({pose:'cheer',say:'🏝️ My island grew!',dur:3,wide:1})}
  (events||[]).forEach(e=>{if(e.kind==='rockGrew'&&!grewLand){won.push(w('rock.grew'));queueAct({pose:'cheer',say:'⛰️ More room to build!',dur:1.6})}if(e.kind==='sandCame'&&!quiet)won.push(w('rock.sand'))});
  (events||[]).forEach(e=>{if(e.kind!=='isleOpen')return;won.push(isleW('open')+' '+isleW('gift'));queueAct({pose:'cheer',say:'🌍 A whole new world!',dur:8,wide:e.id});drawIsles();isleReveal(e.id)});
  (events||[]).forEach(e=>{if(e.kind==='bridgePart'){won.push(isleW(e.n*2===e.total?'half':e.n*2<e.total?'quarter':'most'));queueAct({pose:'cheer',say:'🏮 The lamps are lit!',dur:1.8})}});
  if(!quiet&&!demo){const told=S.wob||[],nw=Object.keys(WOB).filter(k=>!told.includes(k));if(nw.length){if(!wobSaid){wobSaid=true;won.length||extra?setTimeout(()=>say(sayAll+' '+w('wobble.tip'),true),2600):extra=w('wobble.tip')}else sayBubble('〰️ Wobbly!',1.4)}R.warnWobble(S)}   /* only what the child has been told about can blow down */
  const pd=(events||[]).find(e=>e.kind==='planDone');
  if(pd){const pn=R.planOf(pd.id),home=(events||[]).some(e=>e.kind==='mile'&&e.id==='home');won.length=0;won.push(w('plan.done',{name:pn.name})+(home?' '+w('plan.isHome'):'')+((events||[]).some(e=>e.kind==='chest')?' '+w('yay.chest'):''))}   /* one short line, not a list (round 4) */

  const evk=(events||[]).map(e=>e.kind+(e.id||''));
  (events||[]).forEach(e=>{if(e.kind==='planDone'){const pn=R.planOf(e.id);queueAct({pose:'cheer',say:'🎉 The '+pn.name+' is finished!',dur:2.4});
    /* 9 Dec 2026 (Joel: "after finishing a plan, can they do a second round? Make it clear"): a clear choice of what comes next */
    if(!TOUCH&&!demo&&!quiet)setTimeout(()=>{if(busyModal()||buildOver)return;const r=e.round||1;
      ask('🎉 The '+pn.name+' is finished'+(r>1?' again! Round '+r:'!'),'What next? Build it again somewhere new: every round earns another treasure chest. Or pick a different plan, or build your own way.',
        '🔁 Build it again','🏗️ My own way',()=>usePlanHere(e.id),{alt:{label:'📐 Pick another plan',fn:()=>{drawPlans();$('plansSheet').hidden=false}},no:()=>{R.clearPlan(S);save();rebuild();draw()}})},3200)}});
  if(evk.includes('milehome'))queueAct({pose:'cheer',say:'🏠 Thank you, Jesus, for a home!',dur:2.2});
  else if(evk.includes('mended'))queueAct({pose:'cheer',say:'🐑 Found you! Home again.',dur:2.2});
  if(!quiet){const words=[];if(lesson)words.push('🏖️ '+w('sandLesson'));if(won.length)words.push('🎉 '+won.join(' '));if(extra)words.push(extra);if(words.length)say(words.join(' '),lesson)}
  draw();save();return won}

/* ---------- building ---------- */
/* tap Gem again: the next colour you have comes first (every gem keeps its own fruit) */
const GEMNAME={l:'Love (red)',j:'Joy (orange)',p:'Peace (blue)',t:'Patience (teal)',k:'Kindness (green)',b:'Goodness (lime)',f:'Faithfulness (purple)',e:'Gentleness (pink)',r:'Self-control (plum)'};
function nextGem(){const M=S.tray.M;if(!M.length)return false;const have=FRUITS.filter(f=>M.includes(f));if(have.length<2)return false;
  const f=have[(have.indexOf(M[0])+1)%have.length];S.tray.M=M.filter(x=>x===f).concat(M.filter(x=>x!==f));say('💎 '+GEMNAME[f]+' gem');save();draw();return true}
/* grown-ups' test: endless pieces keep the tray topped up */
function topUp(){if(!S.ui.endless)return;['G','S','P','X'].forEach(k=>{if((S.tray[k]||0)<20)S.tray[k]=20});['D','W','T','B','L','Y','V','C','N'].forEach(k=>{if((S.tray[k]||0)<5)S.tray[k]=5});   /* Joel 27 Nov: unlimited of every kind */
  FRUITS.forEach(f=>{let n=S.tray.M.filter(x=>x===f).length;while(n++<10)S.tray.M.push(f)})}
function tryPlace(kind,x,y,z){
  if(TOUCH&&!touchOver&&R.todayLeft(S)&&'GSMPX'.includes(kind)&&!R.todayLeftKind(S,kind)){say(w('touch.notToday',{piece:pname(kind).toLowerCase()}));return false}
  if(TOUCH&&(touchOver||(!R.todayLeft(S)&&!MADE.includes(kind)))){say(touchOver?w('touch.over'):w('touch.used'));return false}   /* the morning minute: today's pieces only (and things made with the 🪚 Make button) */
  if(timeUp())return false;
  const was=Object.assign({},S.b),r=R.place(S,kind,x,y,z,TOUCH?{minute:true}:null);   /* 29 Nov 2026: only pieces laid in the morning minute use up today's */
  if(!r.ok)return fail(r.why,kind);
  if(!r.fell.length)pops.set(r.key,0);else{was[r.key]={t:kind,f:'l'};animGone(r.fell,was,false,.25);shake=.25}swing();topUp();if('GSMPX'.includes(kind)&&!r.fell.length)hearts(4);
  let extra=null;if(!(R.count(S,tool)>0)||('GSMX'.includes(kind)&&!['G','S','M','X'].some(k=>R.count(S,k)>0))){const nx=R.count(S,tool)>0?tool:firstPiece();tool=nx;if(!['G','S','M','X'].some(k=>R.count(S,k)>0)){const ps=R.planStatus(S);extra=w('outOfPieces')+(ps&&!ps.done?' '+w('tomorrowPlan',{name:ps.name,n:ps.total-ps.filled}):!R.nextStep(S).id?'':' '+w('tomorrowHome'))}}   /* heart round 4: every day ends with a reason to come back */
  if(TOUCH&&!R.todayLeft(S)){extra=w('touch.used');tool='walk'}
  if(r.fell.length)extra=w('wobble.toppled')+(extra?' '+extra:'');   /* 30 Dec 2026 */
  after(r.events,extra);return true}
const onHay=c=>{const b=c[1]>0&&S.b[K(c[0],c[1]-1,c[2])];return !!(b&&b.t==='H')};   /* a plan never builds on hay by itself (round 3) */
/* 9 Dec 2026 (Joel: "kids tap where a piece goes ... keep an automatic option"): 👷 Put one for me lays the piece in your hand
   (or the first gold, silver or gem you have) in the next blue square of the plan: lowest first, then nearest. He walks there. */
function autoSpot(){const st=R.planStatus(S);if(!st||st.done)return null;const kinds=[tool,...'GSMX'].filter((k,i,a)=>'GSMX'.includes(k)&&a.indexOf(k)===i&&(TOUCH?R.todayLeftKind(S,k)>0:R.count(S,k)>0));
  for(const kind of kinds){let best=null,bd=1e9;st.missing.forEach(m=>{if(m.door)return;const c=U(m.key);if(onHay(c)||!R.canPlace(S,kind,c[0],c[1],c[2]).ok)return;
    const d=c[1]*100+Math.hypot(c[0]+.5-S.ui.bx,c[2]+.5-S.ui.bz);if(d<bd){bd=d;best=c}});if(best)return{kind,c:best}}return null}
$('autoBtn').onclick=()=>{if(busyModal())return;const a=autoSpot();if(!a){say(w('auto.none'));return}const c=a.c;tool=a.kind;
  if(inReach(c[0],c[1],c[2])||fp)tryPlace(a.kind,c[0],c[1],c[2]);else{pending={kind:a.kind,x:c[0],y:c[1],z:c[2]};walkTo(c[0],Math.max(0,c[1]-1),c[2])}draw()};
/* the empty door gap of the plan whose area holds this cell (or null) */
function planDoorFor(c){const st=R.planStatus(S);if(!st||st.done)return null;const a=S.plans.active,cs=R.planCells(a.id);let mx=0,mz=0,my=0;cs.forEach(q=>{mx=Math.max(mx,q[0]);mz=Math.max(mz,q[2]);my=Math.max(my,q[1])});
  if(c[0]<a.x0-1||c[0]>a.x0+mx+1||c[2]<a.z0-1||c[2]>a.z0+mz+1)return null;
  if((c[0]<a.x0||c[0]>a.x0+mx||c[2]<a.z0||c[2]>a.z0+mz)&&S.b[K(c[0],c[1],c[2])]&&S.b[K(c[0],c[1],c[2])].t!=='H')return null;   /* heart round 4: a door for another wall (mending the home) stays there */const d=st.missing.find(m=>m.door==='D'&&(!S.b[m.key]||S.b[m.key].t!=='H'));return d?U(d.key):null}
function swapAt(kind,cell){if(TOUCH&&(touchOver||!R.todayLeft(S))){say(touchOver?w('touch.over'):w('touch.used'));return}if(timeUp())return;
  if(!inReach(cell[0],cell[1],cell[2])&&!fp){pending={kind,swap:1,x:cell[0],y:cell[1],z:cell[2]};walkTo(cell[0],Math.max(0,cell[1]-1),cell[2]);return}
  const r=R.swapIn(S,kind,cell[0],cell[1],cell[2]);if(!r.ok)return fail(r.why,kind);
  pops.set(r.key,0);swing();topUp();if('GSMPX'.includes(kind))hearts(3);if(!(R.count(S,tool)>0))tool=firstPiece();
  after(r.events,w('swapped',{piece:pname(kind).toLowerCase(),blocks:r.back===1?'1 block':r.back+' blocks'}));return true}
function fail(why,kind){if(why==='taken'){return false}const t=w('why.'+why,{piece:kind?pname(kind).toLowerCase():'piece'});if(t)say(t);return false}
function pickUp(k){if(TOUCH&&touchOver){say(w('touch.over'));return}if(timeUp())return;const r=R.pickUp(S,k,TOUCH?{minute:true}:null);if(!r.ok)return fail(r.why);   /* 15 Dec 2026: in the minute it goes back into today's pieces */
  after(r.events,w('pickedUp',{piece:pname(r.kind).toLowerCase()}))}

/* hay: put it right (grace first) */
let modalYes=null;
let modalNo=null,modalAlt=null;
function ask(title,text,yes,no,fn,opt){opt=opt||{};$('mTitle').textContent=title;$('mText').textContent=text;$('mYes').textContent=yes;$('mNo').textContent=no;modalYes=fn;modalNo=opt.no||null;modalAlt=opt.alt||null;
  $('mAlt').hidden=!opt.alt;$('mNo').hidden=!!opt.noNo;if(opt.alt)$('mAlt').textContent=opt.alt.label;$('modal').hidden=false;speak(title.replace(/^\W+/,'')+'. '+text)}
$('mNo').onclick=()=>{$('modal').hidden=true;if(modalNo)modalNo()};$('mYes').onclick=()=>{$('modal').hidden=true;if(modalYes)modalYes()};$('mAlt').onclick=()=>{$('modal').hidden=true;if(modalAlt)modalAlt.fn()};
/* ---------- 💛 the heart list (28 Nov 2026, Joel: "maybe there's a list on screen of the things where they didn't listen, that
   they were rude ... when they say that they're sorry to Jesus and to the other party, that it changes"). One row per hard
   moment: 🙏 sorry to Jesus (the flies go, the cloud lifts, the mould stops spreading), 🤝 sorry to them (the mould washes off),
   then the next day decides: less = 🔩 prop it up with silver; the same or more = 🔥 in danger. ✨ Made right (a grown-up's
   yes) makes pearls, and heals any good block the mould spread to. Private to the child: never shown in the morning minute. */
function trayMore(){const t=$('tray');t.classList.toggle('more',t.scrollLeft+t.clientWidth<t.scrollWidth-6)}
setTimeout(()=>$('tray').addEventListener('scroll',trayMore,{passive:true}),0);
function placeStick(){const t=$('tray'),r=t.getBoundingClientRect();$('stick').style.bottom=r.height>0?(innerHeight-r.top+28)+'px':'calc(112px + env(safe-area-inset-bottom,0px))';
  const q=$('qbar');if(q){q.hidden=TOUCH||!!demo||!!(S&&S.ui&&S.ui.qbarOff)}}   /* play round 7: measured, so upright it never covers Walk or Pick up */
addEventListener('resize',()=>setTimeout(placeStick,60));
function heartPlace(){const h=$('hud').getBoundingClientRect(),top=Math.round(Math.max(h.bottom,56)+8),sy=$('say'),bt=Math.min((sy&&sy.offsetHeight&&sy.textContent?sy:$('tray')).getBoundingClientRect().top,!$('stick').offsetHeight?1e4:$('stick').getBoundingClientRect().top);
  $('heart').style.top=top+'px';$('heart').style.maxHeight=Math.max(180,Math.round(bt-top-10))+'px'}   /* heart round 2: never covers the speech line */
function heartOpen(focusArea){if(TOUCH)return;const was=$('heart').hidden;$('heart').hidden=false;heartPlace();if(!was){drawHeart();return}   /* heart round 4: already open = no jump */
  if(!focusArea)$('heart').scrollTop=0;drawHeart(focusArea)}
let heartHelp=null,heartAll=false;
function drawHeart(focusArea){if($('heart').hidden)return;heartPlace();const rows=R.heartList(S).filter(r=>!r.keys.length||r.keys.some(k=>!hidden.has(k))),sm=R.summary(S);
  $('heartLove').textContent=w('heart.love');
  $('heartFire').textContent=!rows.length?'':sm.nightsToFire===0?w('heart.fireTonight'):sm.nightsToFire===1?w('heart.fireTomorrow'):sm.nightsToFire!=null&&AGE>6?w('heart.fireIn',{n:sm.nightsToFire}):'';   /* age 6: only "tonight" and "tomorrow" */
  const soon=rows.length?R.mouldSoon(S).length:0;$('heartSoon').hidden=!soon;$('heartSoon').textContent=soon?w('heart.spreadSoon'):'';
  const box=$('heartRows');box.innerHTML='';if(!rows.length){box.innerHTML='<p class="note">'+w('heart.empty')+'</p>';return}
  const helpRow=rows.find(r=>r.area+r.state===heartHelp)||rows.find(r=>r.area===focusArea)||rows[0];
  const more=rows.length-4;   /* Joel 27 Nov: the 4 that matter most first, the worst at the top */
  rows.forEach((row,ri)=>{if(ri>=4&&!heartAll)return;const m=MOMENTS[row.area]||MOMENTS.other,mi=MAT_WORD[row.mat].split(' ')[0],d=document.createElement('div');d.className='hrow';if(row===helpRow)d.classList.add('on');
    if(row.state==='owed'){   /* heart round 2: the piece burned, but sorry to them is still waiting */
      const nm=document.createElement('button');nm.className='nm';nm.innerHTML=m.say.split(' ')[0]+' '+m.label+' <small>'+w('heart.owedTag')+(row.jesus&&row.them?'':' · '+w('heart.owedNote'))+'</small>';
      const st=document.createElement('div');st.className='st owed';const mk=(on,label,fn)=>{const b=document.createElement('button');b.className=on?'done':'';b.textContent=on?label+' ✓':label;b.onclick=on?null:fn;return b};
      st.append(mk(row.jesus,'🙏 Sorry to Jesus',()=>heartSorry(row,'jesus')),mk(row.them,'🤝 Sorry to them',()=>heartSorry(row,'them')));
      const help=document.createElement('p');help.className='help';const av={area:w('area.'+row.area)};help.textContent=!row.jesus?w('heart.prayJesus',av):!row.them?w('heart.sayThem',av):w('heart.ideaLead')+w('heart.rightIdea.'+row.area);help.hidden=row!==helpRow;
      nm.addEventListener('click',()=>{heartHelp=row.area+row.state;drawHeart()});d.append(nm,st,help);
      if(row.right&&row.jesus){const rb=document.createElement('button');rb.className='right';rb.textContent=w('heart.madeRight');rb.onclick=()=>heartRightOwed(row);d.append(rb)}   /* Joel 27 Nov: a burned moment can still be made right */
      box.appendChild(d);return}
    const nm=document.createElement('button');nm.className='nm';nm.innerHTML=m.say.split(' ')[0]+' '+m.label+' <small>'+(row.state==='platform'?'🪜':mi)+' ×'+row.keys.length+' · '+w(row.state==='platform'?'heart.tag.pf.'+row.pst:'heart.tag.'+row.state)+(row.spread?' · 🦠 '+w('heart.spread',{n:row.spread}):'')+'</small>';
    nm.onclick=()=>{const[x,y,z]=U(row.keys[0]);heartLook(x,y,z)};
    const st=document.createElement('div');st.className='st';
    const tick=(on,label,doneLabel,fn)=>{const b=document.createElement('button');b.className=on?'done':'';b.textContent=on?doneLabel:label;b.onclick=on?null:fn;return b};
    st.appendChild(tick(row.jesus,'🙏 Sorry to Jesus','🙏 Sorry to Jesus ✓',()=>heartSorry(row,'jesus')));
    st.appendChild(tick(row.them,'🤝 Sorry to them','🤝 Sorry to them ✓',()=>heartSorry(row,'them')));
    /* Joel 27 Nov: repentance is sorry, then change. Both sorries, then a plan: the weak piece comes out and a temporary platform
       holds the wall. Doing less the next day lets it be filled in for good (a pearl from made right is the fruit of repentance). */
    const span=(cls,t)=>{const e=document.createElement('span');e.className=cls;e.textContent=t;return e},btn=(cls,t,fn)=>{const e=document.createElement('button');e.className=cls;e.textContent=t;e.onclick=fn;return e};
    let last;
    if(row.state==='platform'){last=row.pst==='less'?btn('good',w('heart.pfFill'),()=>heartFill(row)):row.pst==='again'?(S.today.plan?span('danger',w('heart.pfAgainSpan')):btn('danger',w('heart.pfAgain'),()=>planOpen(row))):span('good',w('heart.pfWaiting'))}
    else if(row.jesus&&row.them)last=S.today.plan?span('',w('heart.planTomorrow')):btn('good',w('heart.makePlan'),()=>planOpen(row));
    else if(row.state==='danger')last=span('danger',w('heart.danger'));
    else last=span('',w('heart.sorryThenPlan'));
    st.appendChild(last);
    /* real life (heart round 1): what to pray, what to say, and one idea for making it right, shown at the step the child is on */
    const help=document.createElement('p');help.className='help';const av={area:w('area.'+row.area)};help.hidden=row!==helpRow;   /* heart round 2: one help line at a time */
    nm.addEventListener('click',()=>{heartHelp=row.area+row.state;drawHeart()});
    help.textContent=!row.jesus?w('heart.prayJesus',av):!row.them?w('heart.sayThem',av):row.state==='platform'?'📝 '+planText(row.area,row.pl)+(row.pst==='again'?' '+w('heart.pfAgainHelp'):''):w('heart.planHelp');
    if(row.state==='platform'&&S.planPics&&S.planPics[row.area]){const im=document.createElement('img');im.className='pic';im.alt=w('practice.picAlt');im.src=S.planPics[row.area];help.prepend(im);help.hidden=false}
    d.append(nm,st,help);
    if(row.jesus&&row.them&&!row.rpAll){const right=document.createElement('button');right.className='right';right.textContent=w('heart.madeRight');right.onclick=()=>heartRight(row);d.append(right)}   /* repentance first, then making it right */
    box.appendChild(d)});
  if(more>0){const b=document.createElement('button');b.className='right';b.textContent=heartAll?w('heart.fewer'):w('heart.more',{n:more});b.onclick=()=>{heartAll=!heartAll;drawHeart()};box.appendChild(b)}
  if(focusArea){const i=rows.findIndex(r=>r.area===focusArea);if(i>=0){const h=$('heart'),el=box.children[i];h.scrollTop=Math.max(0,el.offsetTop-h.querySelector('.htop').offsetHeight-8)}}}
function heartAfter(ev){after(ev||[]);draw();drawHeart();save()}
function heartSorry(row,who){heartHelp=row.area+row.state;const r=R.sorryArea(S,row.area,who);if(!r.ok)return;hearts(2,true);
  if(who==='jesus'){darkCloud(false);queueAct({pose:'pray',say:'🙏 Sorry, Jesus.',stay:true,dur:1.4})}else queueAct({pose:'cheer',say:'🤝 I am sorry.',stay:true,dur:1.6,fx:'hop'});
  heartAfter(r.events);say(w(who==='jesus'?(row.state==='owed'?'heart.didJesusOwed':row.state==='danger'?'heart.didJesusDanger':'heart.didJesus'):row.state==='owed'?'heart.didThemOwed':row.spread>0?'heart.didThemSpread':'heart.didThem'))}
function heartRight(row){if(R.summary(S).pearlsLeft<=0){say(w('hay.cap'));return}ask(w('heart.rightTitle'),w('heart.rightAsk'),w('heart.rightYes'),w('hay.no'),()=>heartRightYes(row))}
function heartRightOwed(row){if(R.summary(S).pearlsLeft<=0){say(w('hay.cap'));return}
  ask(w('heart.rightTitle'),w('heart.rightAskOwed'),w('heart.rightYes'),w('hay.no'),()=>{const r=R.rightOwed(S,row.area);if(!r.ok){say(r.why==='cap'?w('hay.cap'):r.why==='sorryFirst'?w('hay.cant.sorryFirst'):'');return}
    hearts(4);queueAct({pose:'cheer',say:'✨ Made right. Thank you, Jesus!',stay:true,dur:1.6});heartAfter([]);say(w('heart.didRightOwed'))})}
function heartRightYes(row){const r=R.rightArea(S,row.area,row.keys);if(!r.ok){say(r.why==='cap'?w('hay.cap'):r.why==='sorryFirst'?w('hay.cant.sorryFirst'):'');return}
  hearts(4);queueAct({pose:'cheer',say:'✨ Made right. Thank you, Jesus!',stay:true,dur:1.6});heartAfter([]);say(r.healed&&r.n===r.healed?w('heart.didRightHealed'):w('heart.didRightPearl')+(r.healed?w('heart.healed'):''))}
/* the plan cards: "When ..., I will ..." (research: docs/rock-world/plan-research.md; one plan a day) */
function planText(area,i){const c=WW.T.planCards[area]||WW.T.planCards.other;if(i===3||!c)return w('plan2.ownText');const set=c[AGE===6?6:8];return set[i%set.length]}
let planRow=null;
function planOpen(row){const why=R.canPlan(S,row.area);if(why){say(why==='oneToday'?w('heart.planTomorrow'):why==='sorryFirst'?w('heart.planSorryFirst'):'');return}planRow=row;const l=$('planList');l.innerHTML='';const c=WW.T.planCards[row.area]||WW.T.planCards.other;
  $('planTitle').textContent=w('plan2.title');$('planText').textContent=w('plan2.text',{area:w('area.'+row.area)});
  [0,1,2].forEach(i=>{const b=document.createElement('button');b.innerHTML=planText(row.area,i)+'<small class="vs">'+(c.v[i]?BIBLE.quote(c.v[i]):'')+'</small>';b.onclick=()=>planPick(i);l.appendChild(b)});
  const o=document.createElement('button');o.innerHTML=w('plan2.own')+'<small>'+w('plan2.ownNote')+'</small>';o.onclick=()=>planPick(3);l.appendChild(o);$('planSheet').hidden=false}
/* practise it or draw it (27 Nov 2026, Joel: "maybe getting them to practice or draw something"). Picking a card leads here; either one
   finishes the plan and puts the platform in. A drawing is kept with the plan (small, this test copy only) and shown on the row. */
let prPick=0,prT=0,prDraw=null;
function planPick(i){$('planSheet').hidden=true;if(!planRow)return;prPick=i;$('prPlan').textContent='📝 '+planText(planRow.area,i);practiseMode()}
function practiseMode(){clearInterval(prT);$('prDrawBox').hidden=true;$('prDoBox').hidden=false;$('prTitle').textContent=w('practice.title');
  const pr=(WW.T.practice[planRow.area]||WW.T.practice.other)[prPick===3?0:prPick];$('prLine').textContent=prPick===3?w('practice.own'):pr;
  let left=AGE===6?12:10;const breathe=/breath|circle|calm|turtle|hum/i.test($('prLine').textContent);$('prRing').parentNode.style.display=breathe?'':'none';const btn=$('prDone');btn.disabled=true;btn.textContent=w('practice.wait',{n:left});$('prRing').classList.remove('go');void $('prRing').offsetWidth;$('prRing').classList.add('go');let br=0;$('prBreath').textContent='Breathe in…';clearInterval(practiseMode.b);practiseMode.b=setInterval(()=>{br^=1;$('prBreath').textContent=br?'Breathe out…':'Breathe in…';if($('practiceSheet').hidden)clearInterval(practiseMode.b)},2000);
  prT=setInterval(()=>{left--;if(left<=0){clearInterval(prT);btn.disabled=false;btn.textContent=w('practice.done')}else btn.textContent=w('practice.wait',{n:left})},1000);$('practiceSheet').hidden=false}
function drawMode(){clearInterval(prT);$('prDoBox').hidden=true;$('prDrawBox').hidden=false;$('prTitle').textContent=w('practice.drawTitle');$('prDrawLine').textContent=w('practice.drawLine');
  const c=$('prCanvas'),g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,c.width,c.height);prDraw={ink:0,col:'#2b1d14'};$('prDrawDone').disabled=true;$('practiceSheet').hidden=false}
(function(){const c=$('prCanvas'),g=c.getContext('2d');let down=false,last=null;
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  c.addEventListener('pointerdown',e=>{if(!prDraw)return;last=pos(e);down=true;try{c.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  c.addEventListener('pointermove',e=>{if(!down||!prDraw||!last)return;const p=pos(e);g.strokeStyle=prDraw.col;g.lineWidth=prDraw.col==='#fffdf6'?22:7;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(p[0],p[1]);g.stroke();last=p;
    if(++prDraw.ink>12)$('prDrawDone').disabled=false});
  const up=()=>{down=false};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  document.querySelectorAll('#prCols button').forEach(b=>b.onclick=()=>{if(prDraw)prDraw.col=b.dataset.c;document.querySelectorAll('#prCols button').forEach(x=>x.classList.toggle('on',x===b))})})();
function prPic(){const c=$('prCanvas'),t=document.createElement('canvas');t.width=240;t.height=160;t.getContext('2d').drawImage(c,0,0,240,160);try{return t.toDataURL('image/jpeg',.6)}catch(e){return null}}
function planFinish(how){clearInterval(prT);$('practiceSheet').hidden=true;const pic=how==='draw'?prPic():null;prDraw=null;planMade(prPick,how,pic)}
$('prDone').onclick=()=>planFinish('practise');$('prDrawDone').onclick=()=>planFinish('draw');$('prToDraw').onclick=drawMode;$('prToDo').onclick=practiseMode;
$('prClear').onclick=()=>{const c=$('prCanvas'),g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,c.width,c.height);if(prDraw)prDraw.ink=0;$('prDrawDone').disabled=true};
$('prCancel').onclick=$('prCancel2').onclick=()=>{clearInterval(prT);prDraw=null;$('practiceSheet').hidden=true};
function planMade(i,how,pic){const row=planRow;if(!row)return;const before={};row.keys.forEach(k=>{if(S.b[k])before[k]=Object.assign({},S.b[k])});const r=R.planMake(S,row.area,i);if(!r.ok){say(r.why==='oneToday'?w('heart.planTomorrow'):r.why==='sorryFirst'?w('hay.cant.sorryFirst'):'');return}
  row.keys.forEach(k=>pops.set(k,0));hearts(3);if(pic){S.planPics=S.planPics||{};S.planPics[row.area]=pic}else if(S.planPics)delete S.planPics[row.area];   /* one small drawing per hard moment, the latest only */
  queueAct({pose:'cheer',say:how==='draw'?'🖍️ I drew my plan!':'🎭 I practised it!',stay:true,dur:1.6});
  {const ks=row.keys.filter(k=>before[k]&&S.b[k]&&S.b[k].pf!=null);if(ks.length){const[hx,hy,hz]=U(ks[0]);if(!fp)focusOn(new THREE.Vector3(hx+.5,0,hz+.5));animPull(ks,before,.5);queueAct({pose:'cheer',say:'🙌 Out it comes!',dur:1.6})}}heartHelp=row.area+'platform';heartAfter(r.events||[]);say(w(how==='draw'?'practice.drawn':'practice.practised')+' '+w('plan2.made',{plan:planText(row.area,i)}),true)}
function heartFill(row){const kind=R.count(S,'P')>0?'P':['G','S','M'].find(k=>R.count(S,k)>0);if(!kind){say(w('heart.pfNoPiece'));return}
  const r=R.fillArea(S,row.area,kind);if(!r.ok){say(r.why==='none'?w('heart.pfNoPiece'):'');return}if(S.planPics&&!R.heartList(S).some(x=>x.area===row.area&&x.state==='platform'))delete S.planPics[row.area];
  row.keys.forEach(k=>pops.set(k,0));swing();hearts(5);queueAct({pose:'cheer',say:r.pearls?'🦪 Fruit of a changed heart!':'🎉 Filled in for good!',stay:true,dur:1.8});heartAfter(r.events);say(w(r.pearls?'heart.pfFilledPearl':'heart.pfFilled')+(r.events.some(e=>e.id==='changed')?' '+w('yay.changed'):''),true)}
$('heartClose').onclick=()=>{$('heart').hidden=true};
/* 28 Nov 2026 (Joel): sorry first; then the next day shows how strong it is. Less of that hard moment: prop it up with silver.
   Just as much: it is in danger in the fire. Made right (a grown-up's yes): it becomes a pearl. Forgiveness is never in doubt. */
function hayModal(k,top){const mv=matVars(k);if(TOUCH){say(w(AGE===6?'hay.touch6':'hay.touch',mv),true);return}   /* private: the morning minute never names the hard moment */
  const b=S.b[k];if(!b)return;if(!TOUCH){heartOpen(b.mo||'other');const[hx,hy,hz]=U(k);heartLook(hx,hy,hz);return}const st=R.weakState(S,k),title=w('hay.title',mv);
  const anyway=top?{label:w('hay.anyway'),fn:()=>{if(inReach(top[0],top[1],top[2]))tryPlace(tool,top[0],top[1],top[2]);else{pending={kind:tool,x:top[0],y:top[1],z:top[2]};walkTo(top[0],Math.max(0,top[1]-1),top[2])}}}:null;
  const right=()=>{const r=R.forgive(S,k);if(!r.ok){say(r.why==='cap'?w('hay.cap'):'');return}
    pops.set(k,0);say(w('hay.done',mv)+(r.back?w('hay.back'):''));after(r.events);hearts(4);queueAct({pose:'cheer',say:'✨ Made right!',dur:1.6})};
  if(!b.so){ask(title,w('hay.text',mv),w('hay.yesSorry'),w('hay.no'),()=>{const r=R.sorry(S,k);if(!r.ok)return;after(r.events);hearts(2,true);
    queueAct({pose:'pray',say:'💛 Sorry, Jesus.',dur:1.4});say(w('hay.sorryDone',mv),true)},{alt:anyway});return}
  if(b.pr){ask(title,w('hay.proppedText',mv),w('hay.madeRight'),w('hay.no'),right,{alt:anyway});return}
  if(st==='better'){ask(title,w('hay.betterText',mv),w('hay.propBtn'),w('hay.no'),()=>{const r=R.prop(S,k);if(!r.ok){say(w('hay.cant.'+r.why,mv));return}
    pops.set(k,0);swing();hearts(3);rebuild();draw();save();say(w('hay.propDone',mv),true)},{alt:{label:w('hay.madeRight'),fn:right}});return}
  ask(title,w(st==='danger'?'hay.dangerText':'hay.waitText',mv),w('hay.madeRight'),w('hay.no'),right,{alt:anyway})}
$('lampBtn').onclick=()=>{lamp=!lamp;$('lampBtn').classList.toggle('on',lamp);rebuild();const sm=R.summary(S);
  say(lamp?w('lamp.on',{n:sm.hay+sm.leaning,danger:sm.danger}):w('lamp.off'),true);};

/* plans */
function planPic(id,cv){let cells=R.planCells(id);const g=cv.getContext('2d'),W=cv.width=360,H=cv.height=192;g.clearRect(0,0,W,H);
  /* 29 Nov 2026 (Joel: "little pictures so they know what they're actually building"): the plan drawn as a little 3D house that fills
     its box: silver walls, a gold roof, a brown door, on a patch of grey rock */
  let mx=0,mz=0;cells.forEach(q=>{mx=Math.max(mx,q[0]);mz=Math.max(mz,q[2])});cells=cells.map(q=>[q[0],q[1],mz-q[2],q[3]]);   /* seen from the front, so the door shows */
  const has=new Set(cells.map(q=>q[0]+','+q[1]+','+q[2])),at=(x,y,z)=>has.has(x+','+y+','+z);
  const inner=cells.filter(q=>q[0]>0&&q[0]<mx&&q[2]>0&&q[2]<mz),roofY=inner.length?Math.min(...inner.map(q=>q[1])):Math.max(...cells.map(q=>q[1]));
  const pr=(x,y,z)=>[(x-z)*.866,(x+z)*.5-y];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  const grow=(x,y,z)=>{const p=pr(x,y,z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};
  cells.forEach(q=>{for(let c=0;c<8;c++)grow(q[0]+(c&1),q[1]+(c>>1&1),q[2]+(c>>2&1))});grow(-.6,0,-.6);grow(mx+1.6,0,mz+1.6);grow(mx+1.6,0,-.6);grow(-.6,0,mz+1.6);
  const sc=Math.min((W-16)/(x1-x0),(H-12)/(y1-y0)),ox=W/2-(x0+x1)/2*sc,oy=H/2-(y0+y1)/2*sc,P=(x,y,z)=>{const p=pr(x,y,z);return[ox+p[0]*sc,oy+p[1]*sc]};
  const quad=(pts,fill)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=fill;g.fill();g.stroke()};
  g.lineJoin='round';g.lineWidth=1;g.strokeStyle='rgba(60,60,80,.5)';quad([P(-.6,0,-.6),P(mx+1.6,0,-.6),P(mx+1.6,0,mz+1.6),P(-.6,0,mz+1.6)],'#8d93a6');   /* the rock */
  g.strokeStyle='rgba(20,14,40,.45)';
  cells.slice().sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])||a[1]-b[1]).forEach(q=>{const[x,y,z,k]=q;
    const c=k?['#a06b40','#7a4c2a','#5e3a20']:y>=roofY?['#f7d36a','#d9a92e','#b8891c']:['#eef2fa','#c3cad8','#9ea7b8'];
    if(!at(x,y+1,z))quad([P(x,y+1,z),P(x+1,y+1,z),P(x+1,y+1,z+1),P(x,y+1,z+1)],c[0]);
    if(!at(x+1,y,z))quad([P(x+1,y,z),P(x+1,y+1,z),P(x+1,y+1,z+1),P(x+1,y,z+1)],c[1]);
    if(!at(x,y,z+1))quad([P(x,y,z+1),P(x+1,y,z+1),P(x+1,y+1,z+1),P(x,y+1,z+1)],c[2]);
    if(k==='D'){const k0=P(x+.75,y+.55,z+1.001);g.fillStyle='#f2c14e';g.beginPath();g.arc(k0[0],k0[1],Math.max(1.5,sc*.09),0,7);g.fill()}})}
/* little pictures of each piece (29 Nov 2026, Joel: "little pictures so they know what they're actually building"): tiny drawings, no files */
const ICO={G:'<rect x="5" y="7" width="22" height="18" rx="3" fill="#f2c14e" stroke="#a87a10" stroke-width="2"/><path d="M8 11h9" stroke="#fff6c8" stroke-width="2.5" stroke-linecap="round"/>',
  S:'<rect x="5" y="7" width="22" height="18" rx="3" fill="#dfe5f0" stroke="#7c879c" stroke-width="2"/><path d="M8 11h9" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
  M:'<path d="M16 4l10 9-10 15L6 13z" fill="$c" stroke="#a87a10" stroke-width="2" stroke-linejoin="round"/><path d="M6 13h20M12 13l4 15 4-15M11 4.8l1 8.2M21 4.8l-1 8.2" stroke="rgba(255,255,255,.55)" stroke-width="1.2" fill="none"/>',
  P:'<circle cx="16" cy="16" r="10" fill="#fff0f7" stroke="#d8a8c0" stroke-width="2"/><circle cx="12.5" cy="12.5" r="3" fill="#fff"/>',
  X:'<rect x="5" y="7" width="22" height="18" rx="3" fill="#f2c14e" stroke="#a87a10" stroke-width="2"/><circle cx="11" cy="13" r="2.4" fill="#e2484f"/><circle cx="21" cy="13" r="2.4" fill="#3a7bd5"/><circle cx="16" cy="19" r="2.6" fill="#3aa65a"/>',
  Y:'<path d="M16 5c6 0 10 5 10 11s-4 11-10 11S6 22 6 16 10 5 16 5z" fill="#c79bff" stroke="#7d55e1" stroke-width="2"/><path d="M12 11c2-2 5-2 7 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
  D:'<path d="M9 28V10a7 7 0 0 1 14 0v18z" fill="#8a5a34" stroke="#4a2c14" stroke-width="2"/><path d="M16 6v22" stroke="#6b4524" stroke-width="1.5"/><circle cx="20" cy="18" r="1.8" fill="#f2c14e"/><circle cx="12" cy="18" r="1.8" fill="#f2c14e"/>',
  W:'<rect x="6" y="6" width="20" height="20" rx="2" fill="#bfe6ff" stroke="#6b4524" stroke-width="2.5"/><path d="M16 6v20M6 16h20" stroke="#6b4524" stroke-width="2.5"/><path d="M9 13l3-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  V:'<rect x="6" y="5" width="20" height="22" rx="9" fill="#3a2a5a" stroke="#2a1d40" stroke-width="2"/><path d="M8 16h8V7a8 8 0 0 0-8 8z" fill="#e2484f"/><path d="M16 7v9h8v-1a8 8 0 0 0-8-8z" fill="#3a7bd5"/><rect x="8" y="16" width="8" height="9" fill="#f2c14e"/><rect x="16" y="16" width="8" height="9" fill="#3aa65a"/><path d="M16 6v20M7 16h18" stroke="#2a1d40" stroke-width="2"/>',
  T:'<rect x="4" y="10" width="24" height="5" rx="2" fill="#a8743f" stroke="#6b4524" stroke-width="1.5"/><path d="M8 15v12M24 15v12" stroke="#7a5229" stroke-width="3" stroke-linecap="round"/>',
  B:'<rect x="4" y="9" width="4" height="18" rx="1" fill="#7a5229"/><rect x="7" y="15" width="21" height="8" rx="2" fill="#e2607a"/><rect x="8" y="12" width="7" height="5" rx="2" fill="#fff"/><path d="M27 23v4" stroke="#7a5229" stroke-width="3"/>',
  L:'<circle cx="16" cy="9" r="7" fill="rgba(255,233,166,.45)"/><rect x="11" y="5" width="10" height="9" rx="2" fill="#ffe9a6" stroke="#c8a040" stroke-width="1.5"/><path d="M16 14v13M11 27h10" stroke="#7a5229" stroke-width="3" stroke-linecap="round"/>',
  C:'<rect x="5" y="13" width="22" height="13" rx="2" fill="#6a3c22" stroke="#3a1e10" stroke-width="1.5"/><path d="M5 13c0-6 22-6 22 0z" fill="#7a4628" stroke="#3a1e10" stroke-width="1.5"/><rect x="14" y="14" width="4" height="5" fill="#f2c14e"/><circle cx="10" cy="10" r="2" fill="#e2484f"/><circle cx="22" cy="10" r="2" fill="#3a7bd5"/>',
  N:'<ellipse cx="12" cy="24" rx="7" ry="3" fill="#d9a92e"/><ellipse cx="12" cy="21" rx="7" ry="3" fill="#f2c14e" stroke="#a87a10"/><ellipse cx="21" cy="18" rx="7" ry="3" fill="#d9a92e"/><ellipse cx="21" cy="15" rx="7" ry="3" fill="#f2c14e" stroke="#a87a10"/>',
  walk:'<circle cx="17" cy="6" r="3.2" fill="#ffd8b0"/><path d="M16 10l-3 8 4 3-2 7M14 18l-5 2M16 11l5 4M17 21l5 6" stroke="#f6f1ff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  pick:'<path d="M10 16V8a2 2 0 0 1 4 0v6-8a2 2 0 0 1 4 0v8-6a2 2 0 0 1 4 0v9-5a2 2 0 0 1 4 0v8c0 6-4 10-9 10-4 0-6-2-8-5l-4-6a2 2 0 0 1 3-3z" fill="#ffd8b0" stroke="#a8743f" stroke-width="1.5" stroke-linejoin="round"/>'};
function icon(k,c,sz){const d=(ICO[k]||'').replace('$c',c||FRUIT.l);sz=sz||28;return d?'<svg class="ico" width="'+sz+'" height="'+sz+'" viewBox="0 0 32 32" aria-hidden="true">'+d+'</svg>':''}
function costWords(c){return Object.keys(c).map(k=>c[k]+' '+(k==='M'?'gems':pname(k).toLowerCase())).join(', ')}
function drawIsleRow(){const box=$('isleRow');box.innerHTML='';box.hidden=!S.unlocked;if(!S.unlocked)return;
  R.CONFIG.isles.forEach(q=>{const open=R.isleOpen(S,q.id),n=R.isleNeeds(S,q.id),b=document.createElement('button'),nm=isleW('name.'+q.id);
    b.innerHTML='<b>'+(open?nm:n?'☁️ '+isleW('hidden'):'🌉 '+isleW('build'))+'</b><small>'+(open?isleW('go'):n?isleTag()[1]:isleW('goBridge'))+'</small>';b.className=open||!n?'yes':'';
    b.onclick=()=>{$('plansSheet').hidden=true;if(open)goIsle(q.id);else{say(isleWords(),true);if(!n&&!fp){const c=R.bridgeCells(q)[R.bridgeLaid(S,q.id)];walkPath=[];pending=null;walkTo(c[0],0,c[1]);focusOn(new THREE.Vector3(c[0],0,c[1]),true)}}};box.appendChild(b)})}
/* "Go there": it is a long walk over the bridges, so he steps straight across */
function goIsle(id){const q=R.isleOf(id);walkPath=[];pending=null;const cx=id==='world'?q.x+3:q.x+(q.w>>1),cz=q.z+(q.d>>1);for(let r=0;r<9;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(standable(cx+dx,0,cz+dz)&&!S.b[K(cx+dx,2,cz+dz)]){S.ui.bx=cx+dx+.5;S.ui.bz=cz+dz+.5;S.ui.by=lvl=0;rebuild();if(!fp)focusOn(new THREE.Vector3(S.ui.bx,0,S.ui.bz),true);save();draw();queueAct({pose:'cheer',say:'👋 Here I am!',dur:1.2});return true}return false}
function drawPlans(){drawIsleRow();const l=$('plansList');l.innerHTML='';const pl=S.plans,act=pl.active&&pl.active.id;
  R.CONFIG.plans.forEach(p=>{if(p.isle&&!R.isleOpen(S,p.isle)&&!pl.owned.includes(p.id))return;const own=pl.owned.includes(p.id),done=pl.done.includes(p.id),d=document.createElement('div');d.className='plan'+(act===p.id?' on':'');
    const cv=document.createElement('canvas');planPic(p.id,cv);d.appendChild(cv);
    const n=R.planCells(p.id).length,t=document.createElement('div');const rn=(pl.rounds||{})[p.id]||(done?1:0);t.innerHTML='<b>'+p.icon+' '+p.name+'</b><br><small>'+n+' blocks'+(done?' · ✅ built'+(rn>1?' × '+rn:''):'')+'</small>';d.appendChild(t);
    const b=document.createElement('button');
    if(!own){const can=R.canBuyPlan(S,p.id);b.textContent=(can?'Use ':'Needs ')+costWords(p.cost);b.disabled=!can;if(can)b.className='yes';
      b.onclick=()=>{if(!R.buyPlan(S,p.id).ok)return;save();drawPlans();draw();say(w('plan.bought',{name:p.name}))}}
    else if(act===p.id){b.textContent='Put the plan away';b.onclick=()=>{R.clearPlan(S);save();rebuild();drawPlans();draw()};
      const st=R.planStatus(S);if(st&&!st.filled){const mv=document.createElement('button');mv.textContent='📍 Move it next to my builder';mv.onclick=()=>{if(S.plans.spots)delete S.plans.spots[p.id];R.clearPlan(S);usePlanHere(p.id);if(!S.plans.active){save();rebuild();drawPlans();draw()}};d.appendChild(mv)}}
    else{b.textContent=done?'🔁 Build it again (round '+(rn+1)+')':'Build this one';b.className='yes';b.onclick=()=>usePlanHere(p.id)}
    d.appendChild(b);l.appendChild(d)});
  $('plansNote').textContent=w('plan.note')}
function usePlanHere(id){const sp=R.planSpot(S,id,S.ui.bx,S.ui.bz,[Math.floor(S.ui.bx),Math.floor(S.ui.bz)]);if(!sp||!R.usePlan(S,id,sp.x0,sp.z0).ok){say(w('plan.noFit'));return}S.ui.planHide=false;   /* a new plan always starts with its outline showing */
  $('plansSheet').hidden=true;save();rebuild();draw();const st=R.planStatus(S),c=R.planCells(id);let mx=0,mz=0;c.forEach(q=>{mx=Math.max(mx,q[0]);mz=Math.max(mz,q[2])});
  if(fp)$('insideBtn').click();focusOn(new THREE.Vector3(sp.x0+mx/2,0,sp.z0+mz/2),true);say(w('plan.placed',{name:st.name,n:st.total-st.filled}),true);queueAct({pose:'cheer',say:'📐 Let\'s build it!',dur:1.4})}
$('plansBtn').onclick=()=>{drawPlans();$('plansSheet').hidden=false};$('plansClose').onclick=()=>{$('plansSheet').hidden=true};

/* make */
function cutIcon(c){const g={set:'<path d="M16 4l10 9-10 15L6 13z" fill="#28aa50" stroke="#d9a92e" stroke-width="3" stroke-linejoin="round"/>',bril:'<path d="M16 4l10 9-10 15L6 13z" fill="#2864e6" stroke="#c9d6ff" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 13h20M11 13l5-9 5 9-5 15z" stroke="#fff" stroke-width="1" fill="rgba(255,255,255,.25)"/><path d="M25 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff"/>',fire:'<circle cx="16" cy="16" r="12" fill="rgba(255,120,60,.35)"/><path d="M16 4l10 9-10 15L6 13z" fill="#d72337" stroke="#ffb08a" stroke-width="1.5" stroke-linejoin="round"/><circle cx="16" cy="14" r="4" fill="#ffd27a"/>',rain:'<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".35" stop-color="#ffd93d"/><stop offset=".65" stop-color="#6bcB77"/><stop offset="1" stop-color="#4d96ff"/></linearGradient></defs><path d="M16 4l10 9-10 15L6 13z" fill="url(#rg)" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>'}[c]||'';return '<svg class="ico" width="36" height="36" viewBox="0 0 32 32" aria-hidden="true">'+g+'</svg>'}
function drawCuts(){const l=$('cutList');l.innerHTML='';const open=R.cutsOpen(S),cur=gemCut();['set','bril','fire','rain'].forEach(c=>{const b=document.createElement('button'),ok=open.includes(c);b.disabled=!ok;
  b.className=(c===cur?'on ':'')+'pic';b.innerHTML=cutIcon(c)+'<span>'+w('cuts.name.'+c)+'<small>'+(ok?(c===cur?'✓ '+w('cuts.using'):w('cuts.tap')):'🔒 '+w('cuts.how.'+c))+'</small></span>';
  b.onclick=()=>{S.ui.gemCut=c;save();rebuild();drawCuts();say(w('cuts.chosen',{name:w('cuts.name.'+c)}))};l.appendChild(b)})}
function drawMake(){drawCuts();const l=$('makeList');l.innerHTML='';R.CONFIG.recipes.forEach(r=>{const can=R.canMake(S,r.id),b=document.createElement('button');b.disabled=!can;
  const have=c=>c==='any'?R.count(S,'S')+R.count(S,'M')+R.count(S,'G'):R.count(S,c);
  const miss=Object.keys(r.cost).filter(c=>!can&&have(c)<r.cost[c]).map(c=>r.cost[c]+' '+(c==='any'?'pieces':pname(c).toLowerCase())+' (you have '+have(c)+')');
  b.className='pic';b.innerHTML=icon(r.id,null,40)+'<span>'+pname(r.id)+'<small>'+(can?WW.T.pieceFrom[r.id]:w('make.need',{need:miss.join(' and ')}))+'</small></span>';
  b.onclick=()=>{if(!R.make(S,r.id).ok)return;const later=buildOver||(TOUCH&&touchOver);if(!later)tool=r.id;save();closeMake();draw();say(w(later?'madeLater':'madeOne',{piece:pname(r.id).toLowerCase()}))};l.appendChild(b)})}
/* 21 Dec 2026: the morning minute's clock waits while the Make sheet is open */
let makeOpenAt=0;function closeMake(){$('makeSheet').hidden=true;if(makeOpenAt&&TOUCH&&!touchOver)touchEnd+=Date.now()-makeOpenAt;makeOpenAt=0}
$('makeBtn').onclick=()=>{drawMake();$('makeSheet').hidden=false;makeOpenAt=Date.now()};$('makeClose').onclick=closeMake;
/* heart round 3: the ⭐ in the name chip opens the child's own sticker shelf (one line, never compared) */
$('who').onclick=()=>{const st=S.stickers||[];if(!st.length){say(w('stickers.none'));return}const c={};st.forEach(x=>{const k=x.id.startsWith('plan-')?'plan':x.id.startsWith('week-')?'week':x.id;c[k]=(c[k]||0)+1});
  say(w('stickers.title')+' '+Object.keys(c).map(k=>w('stickers.'+k,{n:c[k]})).join(' · '),true)};
$('outlineBtn').onclick=()=>{S.ui.planHide=!S.ui.planHide;save();drawGhost();draw();say(w(S.ui.planHide?'plan.hidden':'plan.shown'));want()};
$('backBtn').onclick=()=>{const r=R.putBack(S,10);say(r.moved?w('putBack.done',{n:r.moved}):w('putBack.none'));if(r.moved){if(tool==='walk')tool=firstPiece()}draw();save()};
/* the yaw (of 12) from which the camera can see the spot (x, z) with the fewest blocks in the way */
function clearYaw(x,z,y0){y0=y0==null?1:y0;let best=yaw,bc=1e9,bn=0;const cp=Math.cos(pitch),sp=Math.sin(pitch);
  for(let i=0;i<12;i++){const yw=yaw+i*Math.PI/6;let c=0;const dx=Math.sin(yw)*cp,dy=sp,dz=Math.cos(yw)*cp;
    for(let t=.6;t<Math.min(dist,18);t+=.4){const k=K(Math.floor(x+dx*t),Math.floor(y0+dy*t),Math.floor(z+dz*t));if(S.b[k])c++}
    const score=c*10+Math.min(i,12-i);if(score<bc){bc=score;best=yw;bn=c}}
  return{yaw:best,blocked:bn}}
/* see it: turn to the clearest side; if every side is blocked, look down and make what is above it see-through for a while */
let focusCut=null;
function seeSpot(x,y,z){const c=clearYaw(x,z,y);yaw=c.yaw;if(c.blocked){pitch=1.38;focusCut={x:Math.floor(x),z:Math.floor(z),y:Math.floor(y),until:performance.now()+8000}}want()}
/* heart round 3: looking at a piece while the heart list is open puts it beside the list (not under it), and never straight down */
function heartLook(x,y,z){if(fp)$('insideBtn').click();focusOn(new THREE.Vector3(x+.5,0,z+.5),true);pitch=Math.max(pitch,.7);seeSpot(x+.5,y+.5,z+.5);
  if(!$('heart').hidden){pitch=Math.min(pitch,.95);focusCut=null;const r=$('heart').getBoundingClientRect(),W=window.innerWidth,H=window.innerHeight,th=2*dist*Math.tan(FOV*Math.PI/360);
    if(H>W){const free=Math.max(r.bottom,H*.35),dy=((free+H-150)/2-H/2)/H*th/Math.max(.55,Math.sin(pitch));goalT.x-=Math.sin(yaw)*dy;goalT.z-=Math.cos(yaw)*dy}   /* visual round 6: upright, the piece goes into the space below the list */
    else{const off=(r.right/2)/W*th*(W/H);goalT.x-=Math.cos(yaw)*off;goalT.z+=Math.sin(yaw)*off}}want()}
let hayLook=0;$('hayChip').onclick=()=>{const hs=Object.keys(S.b).filter(k=>S.b[k].t==='H'&&!hidden.has(k));heartOpen();if(!hs.length)return;const k=hs[hayLook++%hs.length],[x,y,z]=U(k);   /* opens even when only a "still worth saying" row is left */
  heartLook(x,y,z);rebuild();want()};
$('sceneBtn').onclick=()=>{const nk=sceneKind==='sea'?'sky':'sea';S.ui.scene=nk;pref('scene',nk);setScene(nk);save();say(w(nk==='sea'?'scene.sea':'scene.sky'))};
$('voiceBtn').onclick=()=>{VOICE=!VOICE;pref('voice',VOICE?'1':'0');draw();if(VOICE)speak('Voice on.');else if(voiceMod)voiceMod.hush()};

/* ---------- nights ---------- */
const falls=[];let shake=0;
function animGone(keys,before,burn,delay){keys.forEach((k,i)=>{const b=before[k];if(!b||b.t==='d')return;const[x,y,z]=U(k);
  const m=b.t==='D'?box(.9,1.9,.28,0x8a5a34,0,0,0):(b.t==='M'||b.t==='X')&&!burn?cutSolo(b,x,y,z):b.t==='M'?gemMesh(b):new THREE.Mesh(BEV[b.t]?bevelGeo(BEV[b.t],PEAK[b.t],EDGEU[b.t]):CUBE,burn?matFor(b).clone():matFor(b));m.position.set(x+.5,y+(b.t==='D'?.95:.5),z+.5);world.add(m);
  if(burn&&m.material&&m.material.emissive){m.material.emissive.copy(col(0xff5a00));m.material.emissiveIntensity=1}
  falls.push({m,burn,t:-(delay||0)-(burn?i*.08:Math.random()*.5),vy:0,w:Math.random()*4-2})})}
/* 9 Dec 2026 (Joel: "when they say sorry and make a plan, make it clearer that it gets pulled out"): the weak block wiggles,
   lifts up out of the wall, spins and floats away, while the platform pops into its place */
function animPull(keys,before,delay){keys.forEach((k,i)=>{const b=before[k];if(!b)return;const[x,y,z]=U(k);
  const m=new THREE.Mesh(BEV[b.t]?bevelGeo(BEV[b.t],PEAK[b.t],EDGEU[b.t]):CUBE,matFor(b).clone());m.material.transparent=true;m.position.set(x+.5,y+.5,z+.5);world.add(m);
  falls.push({m,pull:true,t:-(delay||0)-i*.2,x0:x+.5,y0:y+.5,z0:z+.5})})}
const smokeMat=new THREE.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(220,220,230,.85)');gr.addColorStop(1,'rgba(200,200,210,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false});
function smokeOn(keys){keys.forEach((k,i)=>{const[x,y,z]=U(k);for(let j=0;j<3;j++){const sp=new THREE.Sprite(smokeMat.clone());sp.position.set(x+.5+(Math.random()-.5)*.4,y+1,z+.5+(Math.random()-.5)*.4);sp.scale.setScalar(.01);world.add(sp);falls.push({m:sp,smoke:true,t:-(i*.1+j*.35)-.6})}})}
function runNight(kind){const before=JSON.parse(JSON.stringify(S.b));let out;
  if(kind==='storm')out={storm:R.storm(S),fire:null};else if(kind==='fire')out={storm:null,fire:R.fire(S)};else out=R.night(S);
  const words=[];let ev=[];
  if(out.storm){animGone(out.storm.fell,before,false,0);words.push((out.storm.fell.length?w('storm.fell',{n:out.storm.fell.length}):w('storm.none'))+(out.storm.lost?w('storm.lost',{n:out.storm.lost}):''));ev=ev.concat(out.storm.events)}
  if(out.fire){const d=out.storm?1.2:0;animGone(out.fire.burned,before,true,d);animGone(out.fire.fell,before,false,d+.5);smokeOn(Object.keys(S.b).filter(k=>S.b[k].t==='H'&&before[k]&&before[k].t==='H'));
    const f=out.fire,ek=f.events.map(e=>e.kind);if(!f.burned.length&&!f.smoked){hearts(6);queueAct({pose:'cheer',say:'🎉 It all stood!',dur:1.8})}
    words.push((!f.burned.length?(f.smoked?'🔥 The fire came.':w('fire.none')):w('fire.burned',{n:f.burned.length})+(f.fell.length?w('fire.fell',{n:f.fell.length}):ek.includes('practice')||(f.braced&&f.braced.length)?'':w('fire.stood')))+(ek.includes('practice')?w(f.burned.length?'fire.practiceBurn':'fire.practice'):ek.includes('mercy')?w('fire.mercy'):ek.includes('smoked')&&AGE>6?w('fire.smoked',{n:f.smoked}):'')+(f.braced&&f.braced.length?w('fire.braced',{n:f.braced.length}):'')+(f.lost?w('fire.lost',{n:f.lost}):'')+(ek.includes('platformGone')?w('fire.platformGone',{n:f.events.find(e=>e.kind==='platformGone').n}):'')+(ek.includes('spoiledBack')&&AGE>6?w('fire.spoiledBack',{n:f.events.find(e=>e.kind==='spoiledBack').n}):'')+(ek.includes('stillSay')?w('fire.stillSay'):''));ev=ev.concat(f.events)}
  if(out.fire&&Object.keys(S.b).some(k=>S.b[k].t==='H'&&!R.held(S.b[k])&&(S.b[k].sm||0)>=2))words.push(w('fire.smoked2'));   /* warn before a twice-smoked piece burns */
  S.ui.fireWait=false;if(lamp){lamp=false;$('lampBtn').classList.remove('on')}
  const gone=(out.storm?out.storm.fell.length:0)+(out.fire?out.fire.fell.length:0);shake=(gone?.5:.15)*(AGE===6?.5:1);
  const won=after(ev,null,true);say(words.concat(won).join(' '),true)}
$('fireBtn').onclick=()=>{const waited=S.ui.fireWait||S.fireOwed;ask(w('fire.title'),w('fire.text')+(R.stormDue(S)?w('fire.storm'):'')+(waited?'':' '+w('fire.waitNote')),w('fire.light'),waited?'':w('fire.wait'),()=>runNight(),waited?{noNo:1,alt:{label:w('fire.lookFirst'),fn:()=>{say(w('fire.looking'),true)}}}:{no:()=>{S.ui.fireWait=true;save()}})};

