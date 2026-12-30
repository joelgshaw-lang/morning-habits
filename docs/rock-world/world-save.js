'use strict';
/* Rock World, part 1 of 9: who is building, saves, days, the inbox from the app, reading aloud. Loaded in order by world.html; the parts share their names. Map: README.md */
'use strict';
/* Rock World, the page (slice 2). The rules live in world-rules.js, the words in world-content.js.
   Two ways in:
   - the grown-ups' test copy (no ?live): saves to localStorage 'rock-world-test.<age>', with the test tools.
   - the children's real game (?live=1&kid=..&name=..&age=.., opened by the app, 27 Nov 2026, Joel: "push it to their ones live"):
     saves to 'rock-world.<kid>', takes pieces from the app's inbox 'rockworld.inbox.<kid>', follows real days (a new day
     starts at 3am, as in the app), no test tools. On its first open it copies the child's blocks from Build on the Rock
     ('rock-live.<kid>', read only, never changed) into the tray. Build on the Rock keeps working and keeps getting pieces. */
const R=window.WorldRules,WW=window.WorldWords,K=R.key,U=R.un;
const $=id=>document.getElementById(id);
const QS=new URLSearchParams(location.search);
const LKID=String(QS.get('kid')||'').replace(/[^\w-]/g,'').slice(0,40),LIVE=QS.get('live')==='1'&&!!LKID;   /* the children's real game */
const INFRAME=window.parent!==window;
const WEEK=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ORDER=['G','S','M','P','X','Y','D','W','V','T','B','L','C','N'];
const P=R.CONFIG.plot,SD=R.CONFIG.sand,MID=P>>1;   /* the plot is P x P with a sand ring SD wide */
let LAND=0;   /* 28 Dec 2026: squares of extra land on the west, north and south sides (the bridge side never moves) */
const COL={C:'#8a5a34',N:'#f2c14e',Y:'#c79bff',V:'#b58cff',G:'#f2c14e',S:'#cfd6e6',H:'#e0a93b',P:'#fff4fb',X:'#fff3d6',D:'#8a5a34',W:'#9fd8ff',T:'#a8743f',B:'#e2607a',L:'#ffe9a6'};
const FRUIT={l:'#d72337',j:'#f57d1e',p:'#2864e6',t:'#14b4a5',k:'#28aa50',b:'#cde43c',f:'#7d55e1',e:'#fa96c3',r:'#782678'};
const PREF=LIVE?'rock-world.'+LKID+'.pref.':'rock-world-test.pref.';
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem(PREF+k);localStorage.setItem(PREF+k,v)}catch(e){return null}};

/* ---------- who is building ---------- */
let AGE=R.ageBand(QS.get('age')||pref('age')||8);document.body.classList.add('age'+AGE);
let NAME=QS.get('name')||'builder';
let TOUCH=QS.get('touch')==='1';
let S=null;
const w=(p,v)=>{v=Object.assign({name:NAME},v||{});if(v.n!=null){v.blocks=v.n===1?'1 block':v.n+' blocks';v.pieces=v.n===1?'1 piece':v.n+' pieces'}return WW.get(p,AGE,v)};
const pname=k=>WW.T.pieces[k]||k;
function saveKey(){return LIVE?'rock-world.'+LKID:'rock-world-test.'+AGE}
/* Safe saving: every save keeps the one before as a backup; a save that can't be read falls back to the backup; missing parts
   of an older save are filled in. Nothing here can wipe a building. While the self-check runs, nothing is saved. */
let noSave=false;
function okState(o){return o&&typeof o==='object'&&o.b&&typeof o.b==='object'&&o.tray&&typeof o.tray==='object'&&typeof o.day==='number'}
function mend(o){const f=R.fresh(AGE,o.weekday==null?1:o.weekday);for(const k in f)if(o[k]==null)o[k]=f[k];for(const k in f.tray)if(o.tray[k]==null)o.tray[k]=f.tray[k];
  if(!Array.isArray(o.tray.M))o.tray.M=[];if(!Array.isArray(o.fallen))o.fallen=[];o.today=Object.assign(R.fresh(AGE).today,o.today||{});if(!o.plans||!Array.isArray(o.plans.owned))o.plans={owned:[],done:[],active:null};if(!Array.isArray(o.plans.done))o.plans.done=[];if(o.fires==null)o.fires=o.lastNight?1:0;if(!o.rockMarked){const rh=R.rockHalf(o);for(const k in o.b){const p=U(k);if(p[1]===0&&R.ground(o,p[0],p[2],rh)==='rock'&&o.b[k].t!=='H')o.b[k].r=1}o.rockMarked=1}if(!o.today.gotK||(o.today.got&&!Object.keys(o.today.gotK).length)){o.today.gotK={};['G','S','M','X'].forEach(k=>{const c=Array.isArray(o.tray[k])?o.tray[k].length:(o.tray[k]||0);if(c)o.today.gotK[k]=Math.min(c,o.today.got||0)})}if(!o.today.laidK)o.today.laidK={};return o}
function load(){for(const k of [saveKey(),saveKey()+'.bak']){try{const t=localStorage.getItem(k);if(!t)continue;const o=JSON.parse(t);if(okState(o)){if(k!==saveKey())problem('Save could not be read; the backup was used.');return mend(o)}}catch(e){}}return null}
function save(){if(noSave)return;try{if(S&&S.ui)S.ui.lvl=lvl;const k=saveKey(),old=localStorage.getItem(k),now=JSON.stringify(S);if(old&&old!==now)localStorage.setItem(k+'.bak',old);localStorage.setItem(k,now)}catch(e){}}
/* the safety net: anything that goes wrong is written down (for the grown-ups' test tools) and the game carries on */
function problem(msg){try{const k='rock-world-test.problems',a=JSON.parse(localStorage.getItem(k)||'[]');a.push({t:new Date().toISOString(),msg:String(msg).slice(0,300)});localStorage.setItem(k,JSON.stringify(a.slice(-20)))}catch(e){}}
function problems(){try{return JSON.parse(localStorage.getItem('rock-world-test.problems')||'[]')}catch(e){return[]}}
window.addEventListener('error',e=>problem((e.message||'error')+' @'+(e.lineno||'?')));
window.addEventListener('unhandledrejection',e=>problem('promise: '+((e.reason&&e.reason.message)||e.reason)));
const guard=fn=>function(){try{return fn.apply(this,arguments)}catch(e){problem((e&&e.message)+' in '+(fn.name||'handler'));console.error(e)}};
function freshState(){const s=R.fresh(AGE,LIVE?wdOf(dayNum(rockDate())):new Date().getDay());s.ui={bx:MID+.5,by:0,bz:P-3.5,seen:false};
  if(LIVE){s.ui.date=rockDate();const c=oldBlocks();if(c&&(c.G+c.S+c.P+c.L+c.M.length)>0){s.tray.G+=c.G;s.tray.S+=c.S;s.tray.P+=c.P;s.tray.L+=c.L;s.tray.M.push(...c.M);
    s.ui.imported={at:new Date().toISOString(),G:c.G,S:c.S,P:c.P,L:c.L,M:c.M.length};return s}}   /* blocks from Build on the Rock instead of the starter pile */
  [{kind:'gold'},{kind:'silver'},{kind:'silver'},{kind:'gem',fruit:'k'},{kind:'gem',fruit:'j'}].forEach(it=>R.addItem(s,it));return s}
/* ---------- the children's real game: days, the app's inbox, and blocks from Build on the Rock ---------- */
function rockDate(d){const t=new Date((d==null?Date.now():new Date(d).getTime())-3*3600e3);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}   /* 1am still counts as yesterday, as in the app */
function dayNum(ds){const q=String(ds).split('-');return Math.round(Date.UTC(+q[0],+q[1]-1,+q[2])/864e5)}
function wdOf(n){return new Date(n*864e5).getUTCDay()}
const LINBOX='rockworld.inbox.'+LKID;   /* its own inbox: Build on the Rock empties 'rock.inbox.<kid>' when it reads it */
function takeInbox(){if(!LIVE)return[];let a=null;try{const raw=localStorage.getItem(LINBOX);if(raw==null)return[];localStorage.removeItem(LINBOX);a=JSON.parse(raw)}catch(e){a=null}
  return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'&&typeof x.kind==='string'):[]}
/* every block the child has in Build on the Rock: laid in the building, waiting in the tray, fallen, and in finished buildings.
   Gems keep their fruit colour. Wood, hay and stubble (straw) are not carried over. Read only: the old save is never changed. */
function oldBlocks(){let db=null;try{db=JSON.parse(localStorage.getItem('rock-live.'+LKID))}catch(e){db=null}
  const s=db&&db.kids&&db.kids.me&&db.kids.me.s;if(!s||typeof s!=='object')return null;
  const c={G:0,S:0,P:0,L:0,M:[]},GEMS='ljptkbfer',see=t=>{if(t==='G'||t==='S'||t==='P'||t==='L')c[t]++;else if(typeof t==='string'&&t.length===1&&GEMS.includes(t))c.M.push(t)},pc=p=>{if(p&&typeof p==='object')see(p.t)};
  const arr=a=>Array.isArray(a)?a:[];
  if(s.walls&&typeof s.walls==='object')Object.values(s.walls).forEach(wl=>arr(wl).forEach(col=>arr(col).forEach(pc)));
  arr(s.free).forEach(pc);arr(s.spire).forEach(pc);arr(s.extras).forEach(x=>pc(x&&x.p));arr(s.tray).forEach(pc);arr(s.rubble).forEach(pc);
  arr(s.city).forEach(r=>{if(!r||typeof r!=='object')return;if(r.layout&&typeof r.layout==='object')Object.values(r.layout).forEach(wl=>arr(wl).forEach(str=>String(str).split('').forEach(see)));
    arr(r.free).forEach(see);arr(r.spire).forEach(see);arr(r.extras).forEach(x=>see(x&&x.t))});
  return c}
/* pieces that came while the game was shut count on their own day (so the daily limits are right), and each real day that
   passed is a night in the game (at most 14). Returns what to show once the world is drawn. */
function liveCatchUp(){const today=rockDate(),tn=dayNum(today);if(!/^\d{4}-\d\d-\d\d$/.test(S.ui.date||''))S.ui.date=today;
  let cur=Math.min(dayNum(S.ui.date),tn);
  const items=takeInbox().map(it=>{let d=tn;try{if(it.t)d=dayNum(rockDate(it.t))}catch(e){}return{it,d:Math.max(cur,Math.min(tn,d||tn))}});
  const acc=feedApply([]),feedDay=d=>feedApply(items.filter(x=>x.d===d).map(x=>x.it),acc);
  let nd=null,laidY=0,y=S.day,rolled=0;feedDay(cur);
  for(let d=cur+1;d<=tn;d++){if(tn-d<14){laidY=(S.today&&S.today.laid)||0;y=S.day;nd=R.nextDay(S,wdOf(d));rolled++}feedDay(d)}
  S.ui.date=today;acc.hay=acc.hay.filter(h=>S.b[h.k]&&S.b[h.k].t==='H');save();
  return{acc,nd,laidY,y,rolled}}
function liveShow(c){const has=Object.keys(c.acc.got).length||c.acc.hay.length||c.acc.tr;if(has)feedShow(c.acc);
  if(TOUCH)return startTouch();
  const im=S.ui.imported&&!S.ui.importSaid?S.ui.imported:null;
  if(im){S.ui.importSaid=1;save();const parts=[];if(im.G)parts.push(im.G+' gold');if(im.S)parts.push(im.S+' silver');if(im.M)parts.push(im.M+(im.M===1?' gem':' gems'));if(im.P)parts.push(im.P+(im.P===1?' pearl':' pearls'));if(im.L)parts.push(im.L+(im.L===1?' lamp':' lamps'));
    say('🎁 Welcome to Rock World, '+NAME+'! All '+(im.G+im.S+im.M+im.P+im.L)+' blocks from your old building came with you: '+parts.join(', ')+'. They are in your tray, ready to build with.',true);return}
  if(c.rolled&&c.nd)setTimeout(()=>morningLine(c.laidY,c.y,c.nd,''),200);else if(!has)say(S.ui.seen?w('welcomeBack'):w('hello'),true)}
/* while the game is open: new pieces from the app every few seconds; a new day (3am) starts the page again */
function livePoll(){if(!LIVE||!S||!S.ui||document.hidden||demo)return;try{
  if(rockDate()!==S.ui.date){save();location.reload();return}
  const items=takeInbox();if(items.length){feed(items);save()}}catch(e){problem('inbox: '+(e&&e.message))}}
if(LIVE){setInterval(livePoll,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)livePoll()})}
/* tell the app the child is still playing (so it does not go back to the home screen) */
let actSent=0;document.addEventListener('pointerdown',()=>{if(!INFRAME||Date.now()-actSent<5000)return;actSent=Date.now();try{window.parent.postMessage({type:'rock-activity'},location.origin)}catch(e){}},true);

/* ---------- voice (read aloud, off unless a child turns it on; no sound effects) ---------- */

let VOICE=pref('voice')==='1';
/* 30 Dec 2026: the recorded Heart voice, shared with the rest of the app (js/voice.js, audio/voice/) */
let voiceMod=null;import('../../js/voice.js').then(m=>{voiceMod=m}).catch(()=>{});
function speak(t){if(VOICE&&t&&voiceMod)voiceMod.sayAloud(t)}
let sayT=0;
/* heart round 2: never a wall of words. Long messages come a few sentences at a time (2 at age 6, 3 at 8, 4 at 12);
   the next part follows by itself, or tap the line (▸) to go on. sayAll keeps the whole message. */
let sayQ=[],sayKeep=false,sayAll='';
function say(t,keep){clearTimeout(sayT);sayQ=[];sayAll=t||'';sayKeep=!!keep;if(!t){$('say').textContent='';return}speak(t);
  const parts=(t.match(/[^.!?]+[.!?]+[”"')]*\s*|[^.!?]+$/g)||[t]).map(x=>x.trim()).filter(Boolean),per=AGE===6?2:AGE===8?3:4;
  const GRACE=/^(but |he is ready|jesus (still |is |loves)|your sheep is safe|you can still|that is mercy|the builder is safe|you are safe|the fire tests|the work is lost)/i;
  let pg=[];parts.forEach(p=>{if(pg.length>=per&&!GRACE.test(p.replace(/^[^A-Za-z]+/,''))){sayQ.push(pg.join(' '));pg=[]}pg.push(p)});if(pg.length)sayQ.push(pg.join(' '));sayNext()}   /* heart round 3: grace never left on a later page */
function sayNext(){clearTimeout(sayT);const p=sayQ.shift();if(p==null){$('say').textContent='';return}$('say').textContent=p+(sayQ.length?' ▸':'');if(!$('heart').hidden)heartPlace();
  if(!sayQ.length&&sayKeep)return;sayT=setTimeout(sayNext,sayQ.length?Math.max(4000,p.length*80):Math.max(6000,p.length*90))}
$('say').addEventListener('click',()=>{if(sayQ.length)sayNext()});

