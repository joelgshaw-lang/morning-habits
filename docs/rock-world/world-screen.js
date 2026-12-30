'use strict';
/* Rock World, part 7 of 9: full screen, and what shows on the screen. Loaded in order by world.html; the parts share their names. Map: README.md */
/* 30 Dec 2026 (Joel: "show on full screen ... what specifically to show when they're building", "remove some of those things so that they have more
   real estate to be able to play ... toggle things on and off"). Two lists: the usual screen and ⛶ full screen. Kept for each child in pref 'screen'.
   Never hidden: the pieces at the bottom, the building clock, Home, the heart list, the fire, Put back, the plan helpers, and the way back out of full screen.
   [id, picture and name, the parts it hides, shown in full screen to start with] */
const SHOWS=[
  ['goal','🎯 My next job',['goal'],0],
  ['words','💬 Helper words',['say'],0],
  ['walk','🕹️ Walk stick and Jump',['stick','jumpBtn'],1],
  ['turn','⟳ Turn and Find me',['viewPad'],0],
  ['zoom','🔍 Zoom buttons',['zin','zout'],0],
  ['make','🪚 Make and 📐 Plans',['makeBtn','plansBtn'],0],
  ['eyes','👀 My eyes',['insideBtn'],0],
  ['voice','🔈 Voice button',['voiceBtn'],0],
  ['focus','🎯 My focus',['focusChip'],0],
  ['mean','💡 What they mean',['meanChip','meanBox'],0],
  ['me','🔨 My name and stickers',['who'],0]];
let big=false,wordsT=0;
let screens=(()=>{try{const o=JSON.parse(pref('screen')||'{}');return{usual:Object.assign({},o.usual),full:Object.assign({},o.full)}}catch(e){return{usual:{},full:{}}}})();
const shows=(id,full)=>{const v=screens[full?'full':'usual'][id];return v===undefined?(full?!!SHOWS.find(x=>x[0]===id)[3]:true):!!v};
function drawScreen(){document.body.classList.toggle('big',big);
  SHOWS.forEach(([id,,parts])=>parts.forEach(p=>$(p).classList.toggle('gone',!shows(id,big))));
  if(fp)$('insideBtn').classList.remove('gone');   /* looking through his eyes: "From above" always stays */
  document.body.classList.toggle('nostick',!shows('walk',big));
  const b=$('bigBtn');b.innerHTML='<span class="big">'+(big?'✕':'⛶')+'</span>'+(big?'Buttons':'Full screen');b.setAttribute('aria-label',big?'Show the buttons again':'Full screen: hide the buttons');b.setAttribute('aria-pressed',big?'true':'false');
  placePad();want()}
function saveScreen(){pref('screen',JSON.stringify(screens));drawScreen();drawScreenList()}
/* with the helper words hidden, new words still show for a moment, then fade: a warning is never missed */
new MutationObserver(()=>{clearTimeout(wordsT);const el=$('say'),t=el.textContent;if(shows('words',big)||!t)return;el.classList.remove('gone');placePad();
  wordsT=setTimeout(()=>{if(!shows('words',big)){el.classList.add('gone');placePad()}},Math.min(9000,3500+t.length*35))}).observe($('say'),{childList:true,characterData:true,subtree:true});
$('bigBtn').onclick=()=>{big=!big;drawScreen();say(w(big?'screen.full':'screen.usual'))};
function drawScreenList(){const box=$('screenList');box.innerHTML='<b></b><b>Usual</b><b>⛶ Full</b>';
  SHOWS.forEach(([id,name])=>{const n=document.createElement('span');n.textContent=name;box.appendChild(n);
    [0,1].forEach(full=>{const on=shows(id,full),b=document.createElement('button');b.className=on?'yes':'';b.textContent=on?'✓ On':'Off';b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',name+(full?', full screen: ':', usual screen: ')+(on?'on':'off'));
      b.dataset.show=id+(full?'.full':'.usual');b.onclick=()=>{screens[full?'full':'usual'][id]=on?0:1;saveScreen()};box.appendChild(b)})})}
$('screenBtn').onclick=()=>{drawScreenList();$('screenSheet').hidden=false;speak(w('screen.pick'))};
$('screenClose').onclick=()=>{$('screenSheet').hidden=true;drawScreen()};
$('screenLots').onclick=()=>{screens.usual={};saveScreen()};
$('screenFew').onclick=()=>{SHOWS.forEach(x=>screens.usual[x[0]]=x[0]==='walk'?1:0);saveScreen()};
drawScreen();
