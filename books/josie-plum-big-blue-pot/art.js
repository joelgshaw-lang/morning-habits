// Simple ink drawings, made from shapes. Feet are at (x,y); a person is about 235 tall at size 1.
const INK='#22304a', TEAL='#1c9c9c', SEA='#bfe6e2', MANGO='#ff9f2e', LEMON='#ffd84d', LEAF='#6dbb63', GRASS='#cfe9b4', BLUE='#3f74d1', PINK='#ffb8a8', SKIN='#f5cfae';
const pt=(d,f='none',w=5,s=INK)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const ci=(x,y,r,f='none',w=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const at=(x,y,s,h,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${h}</g>`;
const flat=(d,f)=>`<path d="${d}" fill="${f}"/>`;

const FACES={happy:'M-13 -172 Q0 -156 13 -172',sad:'M-11 -162 Q0 -174 11 -162',oh:'M-6 -166 a6 7 0 1 0 12 0 a6 7 0 1 0 -12 0',flat:'M-9 -166 L9 -166',grin:'M-15 -174 Q0 -148 15 -174 Z'};
function face(m,look=0,shut){
  const e=shut?pt('M-22 -190 q6 6 12 0 M10 -190 q6 6 12 0','none',4):`<circle cx="${-16+look}" cy="-190" r="4.5" fill="${INK}"/><circle cx="${16+look}" cy="-190" r="4.5" fill="${INK}"/>`;
  return e+`<g transform="translate(${look*.6} 0)">${pt(FACES[m],m==='grin'?'#fff':'none',4)}</g><circle cx="-26" cy="-176" r="7" fill="${PINK}" opacity=".8"/><circle cx="26" cy="-176" r="7" fill="${PINK}" opacity=".8"/>`;
}
const arm=(sx,h,c)=>pt(`M${sx} -132 Q${(sx+h[0])/2+(h[2]||0)} ${(-132+h[1])/2+(h[3]||8)} ${h[0]} ${h[1]}`,'none',17)+pt(`M${sx} -132 Q${(sx+h[0])/2+(h[2]||0)} ${(-132+h[1])/2+(h[3]||8)} ${h[0]} ${h[1]}`,'none',9,c)+ci(h[0],h[1],8,SKIN,4);
const leg=(a,b,sock)=>pt(`M${a} -62 L${b[0]} ${b[1]-6}`,'none',17)+pt(`M${a} -62 L${b[0]} ${b[1]-6}`,'none',9,sock)+pt(`M${b[0]-9} ${b[1]} q2 -16 14 -13 q16 2 16 13 z`,MANGO,4);
const L0=[-48,-82], R0=[48,-82];
function josie({m='happy',l=L0,r=R0,ll=[-14,0],rl=[14,0],look=0,shut,pj}={}){
  const c=pj?'#8d7bd6':TEAL;
  return `${ci(-40,-222,24,'#6b3f2a')}${ci(40,-222,24,'#6b3f2a')}${leg(-12,ll,SKIN)}${leg(12,rl,SKIN)}${pt('M-22 -146 L22 -146 L42 -58 Q0 -46 -42 -58 Z',c)}${pj?'':pt('M-34 -84 Q0 -74 34 -84','none',5,LEMON)}${arm(-20,l,c)}${arm(20,r,c)}${ci(0,-188,42,SKIN)}${pt('M-41 -196 Q-38 -236 0 -234 Q38 -236 41 -196 Q30 -214 16 -206 Q4 -220 -10 -206 Q-26 -218 -41 -196 Z','#6b3f2a')}${face(m,look,shut)}`;
}
function sam({m='happy',l=L0,r=R0,look=0,wet}={}){
  return `${leg(-12,[-14,0],wet?'#8fd0ee':BLUE)}${leg(12,[14,0],wet?'#8fd0ee':BLUE)}${pt('M-26 -146 L26 -146 L30 -62 L-30 -62 Z','#fff')}${pt('M-27 -122 L27 -122 M-29 -98 L29 -98 M-29 -76 L29 -76','none',7,MANGO)}${pt('M-26 -146 L26 -146 L30 -62 L-30 -62 Z')}${arm(-22,l,MANGO)}${arm(22,r,MANGO)}${ci(0,-188,42,SKIN)}${pt('M-41 -196 L-40 -224 L-24 -218 L-18 -242 L-2 -224 L12 -244 L20 -220 L38 -226 L41 -196 Q0 -214 -41 -196 Z','#c98a3c')}${face(m,look)}`;
}
function bell({m='happy',l=[-50,-78],r=[50,-78],look=0}={}){
  return `${leg(-14,[-16,0],'#7a6a58')}${leg(14,[16,0],'#7a6a58')}${pt('M-30 -148 L30 -148 L36 -56 L-36 -56 Z','#f3efe4')}${pt('M-18 -148 L-18 -100 L-30 -56 L30 -56 L18 -100 L18 -148','#7fa65a')}${arm(-24,l,'#f3efe4')}${arm(24,r,'#f3efe4')}${ci(0,-188,42,SKIN)}${face(m,look)}${ci(-16+look,-190,13,'none',3.5)}${ci(16+look,-190,13,'none',3.5)}${pt(`M${-3+look} -190 h6`,'none',3.5)}${pt('M-20 -170 Q-10 -182 0 -173 Q10 -182 20 -170 Q8 -166 0 -169 Q-8 -166 -20 -170 Z','#fff',3.5)}${pt('M-62 -212 Q0 -226 62 -212 Q0 -198 -62 -212 Z',LEMON)}${pt('M-34 -217 Q-32 -252 0 -250 Q32 -252 34 -217 Q0 -210 -34 -217 Z',LEMON)}`;
}
function mum({m='happy',l=L0,r=R0,look=0,shut}={}){
  return `${pt('M-44 -190 Q-62 -110 -38 -112 L38 -112 Q62 -110 44 -190 Z','#6b3f2a')}${leg(-12,[-14,0],BLUE)}${leg(12,[14,0],BLUE)}${pt('M-26 -146 L26 -146 L34 -56 L-34 -56 Z','#ef6f6c')}${arm(-22,l,'#ef6f6c')}${arm(22,r,'#ef6f6c')}${ci(0,-188,42,SKIN)}${pt('M-42 -184 Q-48 -236 0 -236 Q48 -236 42 -184 Q34 -214 4 -218 Q-30 -212 -42 -184 Z','#6b3f2a')}${face(m,look,shut)}`;
}
function cat(m='flat',lick){
  const f={flat:'M-8 -92 q4 5 8 0 q4 5 8 0',sad:'M-8 -87 q8 -8 16 0',happy:'M-11 -94 q5 9 11 0 q6 9 11 0'}[m];
  return `${pt('M48 -14 Q96 -20 84 -62 Q78 -82 66 -72','none',19)}${pt('M48 -14 Q96 -20 84 -62 Q78 -82 66 -72','none',10,MANGO)}${pt('M-46 0 Q-62 -62 -20 -78 L20 -78 Q62 -62 46 0 Z',MANGO)}${pt('M-34 -34 h16 M18 -34 h16 M-36 -20 h14 M22 -20 h14','none',4)}${pt('M-36 -112 L-36 -146 L-12 -130 L12 -130 L36 -146 L36 -112 Q38 -74 0 -74 Q-38 -74 -36 -112 Z',MANGO)}<circle cx="-14" cy="-108" r="4.5" fill="${INK}"/><circle cx="14" cy="-108" r="4.5" fill="${INK}"/>${flat('M-5 -101 h10 l-5 6 z',INK)}${pt(f,'none',3.5)}${pt('M-26 -98 l-22 -4 M-26 -92 l-22 4 M26 -98 l22 -4 M26 -92 l22 4','none',2.5)}${lick?pt('M20 -40 Q34 -66 14 -80','none',22)+pt('M20 -40 Q34 -66 14 -80','none',13,MANGO):pt('M-12 0 v-20 M12 0 v-20','none',4)}`;
}
const ball=(x,y,s=1)=>at(x,y,s,ci(0,0,24,'#fff')+pt('M-22 -8 Q0 4 22 -8 M-6 -23 Q-14 0 -4 23','none',4)+flat('M-6 -6 l12 -2 l4 10 l-10 8 l-9 -7 z',MANGO));
const tree=(s=1)=>pt('M0 0 Q4 -50 0 -90 M0 -52 L-22 -84 M0 -60 L24 -92','none',8,'#7a5230')+ci(-26,-96,28,LEAF)+ci(26,-100,30,LEAF)+ci(0,-126,32,LEAF)+[[-32,-90],[22,-88],[4,-122],[34,-112]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="11" fill="${LEMON}" stroke="${INK}" stroke-width="3.5"/>`).join('');
const potty=()=>pt('M-46 -84 L46 -84 L34 0 L-34 0 Z',BLUE)+pt('M-54 -100 h108 v20 h-108 z',BLUE)+pt('M-34 -46 q12 -14 23 0 t23 0 t23 0','none',5,'#fff');
const broken=()=>flat('M-110 4 Q-60 -34 10 -22 Q80 -30 120 4 Z','#9a6b45')+pt('M-96 0 L-84 -46 L-52 -34 L-44 2 Z',BLUE)+pt('M-30 4 L-12 -34 L14 -20 L22 4 Z',BLUE)+pt('M46 4 L58 -30 L98 -40 L106 4 Z',BLUE)+at(16,-14,.95,tree(),76);
const fence=(y,h=130,c='#f6e3c2')=>pt(`M-10 ${y+h*.3} H610 M-10 ${y+h*.75} H610`,'none',12)+Array.from({length:13},(_,i)=>pt(`M${i*48+2} ${y+h} V${y+14} L${i*48+20} ${y} L${i*48+38} ${y+14} V${y+h} Z`,c,4)).join('');
const shed=()=>pt('M0 0 V-150 H190 V0 Z','#f08a7b')+pt('M-18 -146 L95 -216 L208 -146 Z','#e9e3d5')+pt('M66 0 V-96 H124 V0 M30 -146 V0 M160 -146 V0','none',4);
const sky=(c=SEA)=>flat('M0 0H600V480H0Z',c), lawn=(y=360)=>flat(`M0 ${y} Q300 ${y-26} 600 ${y} V480 H0Z`,GRASS)+pt(`M60 ${y+44} l6 -14 l6 14 M480 ${y+66} l6 -14 l6 14 M330 ${y+84} l6 -14 l6 14`,'none',3.5,LEAF);
const sun=(x,y)=>`<circle cx="${x}" cy="${y}" r="40" fill="${LEMON}"/>`;
const cloud=(x,y,s=1)=>at(x,y,s,flat('M-60 20 Q-84 -14 -44 -20 Q-30 -56 6 -38 Q44 -52 48 -14 Q80 -6 60 20 Z','#fff'));
const moon=(x,y)=>`<circle cx="${x}" cy="${y}" r="38" fill="${LEMON}"/>`;
const stars=[[60,60],[140,130],[250,50],[350,110],[90,190],[560,190]].map(([x,y])=>flat(`M${x} ${y-9} l3 6 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z`,'#fff')).join('');
const win=(x,y,w,h,inside)=>`<g>${flat(`M${x} ${y}h${w}v${h}h${-w}z`,'#2f4a86')}${inside}${pt(`M${x} ${y}h${w}v${h}h${-w}z M${x+w/2} ${y}v${h} M${x} ${y+h/2}h${w}`,'none',7,'#fff')}${pt(`M${x} ${y}h${w}v${h}h${-w}z`)}</g>`;
const door=(x,y,c)=>pt(`M${x} ${y} v-280 h150 v280 z`,c)+ci(x+126,y-130,7,LEMON,4);
const crash=(x,y)=>pt(`M${x} ${y-60} l14 34 l34 -20 l-12 36 l38 8 l-36 18 l18 32 l-36 -12 l-14 36 l-16 -36 l-36 14 l16 -34 l-38 -14 l38 -12 l-14 -36 l34 20 z`,LEMON);

const COVER=()=>flat('M0 330 Q300 292 600 330 V480 H0Z',GRASS)+at(300,400,1.35,potty())+at(300,280,1.35,tree())+at(120,440,1.25,josie({m:'happy',r:[62,-120],look:6}))+at(480,446,1.25,cat('happy'))+ball(196,428,1.1);
const ART=[
()=>sky()+sun(530,64)+cloud(120,80)+at(372,370,.95,shed())+lawn(364)+at(170,436,1.25,josie({m:'grin',l:[-52,-92,-30],r:[66,-176],look:8}))+at(318,440,.92,sam({look:-8,r:[50,-150]}))+ball(236,430),
()=>sky()+cloud(470,70)+fence(210,170)+lawn(372)+at(210,430,1.35,josie({m:'grin',l:[-70,-150],r:[62,-160],ll:[-34,0],rl:[66,-34],look:8}))+ball(356,352,1.2)+pt('M330 392 l-22 14 M344 402 l-12 22 M318 372 l-26 2','none',6,MANGO),
()=>sky()+cloud(150,60,.8)+lawn(280)+crash(420,250)+at(412,366,1.15,broken())+ball(556,330)+at(150,452,.95,josie({m:'oh',look:9}))+at(252,470,.86,sam({m:'oh',look:9}))+fence(346,140),
()=>sky()+pt('M330 -10 V360 H610 V-10 Z','#fbeed6')+door(420,356,'#9b6a43')+lawn(350)+at(470,400,1.18,bell({m:'oh',r:[72,-150],look:-9}))+at(150,430,1.05,broken())+at(318,452,1.0,cat('flat',true)),
()=>sky()+lawn(330)+at(440,392,1.2,bell({m:'flat',l:[-26,-92,-30],r:[26,-88,30]}))+at(440,300,.72,cat('sad'))+at(120,470,.98,josie({m:'flat',r:[34,-158,26],look:-6}))+at(230,474,.84,sam({m:'sad',look:-9}))+fence(366,140),
()=>sky('#ffe9c9')+win(410,40,140,130,moon(500,90))+at(180,440,1.35,josie({m:'sad',look:4}))+at(420,430,1.15,mum({m:'flat',look:-9}))+pt('M-10 366 H610 V490 H-10 Z','#c98f5c')+pt('M90 366 Q180 410 270 366 Z','#fff')+pt('M112 360 q12 -26 26 -4 q12 -30 28 -2 q14 -28 28 2 q14 -24 30 4 z','#ffdf8a')+ci(160,346,12,'#e2553f',4)+ci(200,344,12,'#e2553f',4)+pt('M300 372 v-50 h34 v50 z','#e8f6f8',4),
()=>sky('#3a4f8f')+stars+win(400,50,150,150,moon(500,104))+pt('M40 250 V450 M560 330 V450','none',14)+pt('M40 340 H560 V420 H40 Z','#e9dcc6')+pt('M60 290 q60 -26 120 0 q10 34 0 54 h-120 q-12 -30 0 -54 z','#fff')+at(-60,318,1.0,`<g>${ci(-40,-222,22,'#6b3f2a')}${ci(40,-222,22,'#6b3f2a')}${ci(0,-188,42,SKIN)}${pt('M-41 -196 Q-38 -236 0 -234 Q38 -236 41 -196 Q30 -214 16 -206 Q4 -220 -10 -206 Q-26 -218 -41 -196 Z','#6b3f2a')}${face('sad',0)}</g>`,90)+pt('M186 334 Q230 268 330 290 Q470 280 556 336 V392 H186 Z',TEAL)+pt('M240 330 l14 -14 l14 14 M340 346 l14 -14 l14 14 M440 334 l14 -14 l14 14','none',5,LEMON),
()=>sky('#3a4f8f')+stars+win(60,40,170,170,moon(170,100))+flat('M0 390 H600 V480 H0Z','#7a5a8c')+`<ellipse cx="360" cy="440" rx="170" ry="26" fill="#a988bd"/>`+at(350,440,1.55,josie({m:'flat',l:[-4,-104,-36,14],r:[4,-104,36,14],shut:true,pj:true})),
()=>sky('#ffe9c9')+flat('M0 400 H600 V480 H0Z','#e8bd8f')+pt('M90 240 Q300 210 510 240 V420 H90 Z',MANGO)+pt('M60 300 h60 v130 h-60 z M480 300 h60 v130 h-60 z',MANGO)+at(350,440,1.35,mum({m:'happy',shut:true,r:[48,-90]}))+at(256,446,1.08,josie({m:'happy',shut:true,l:[-46,-84],r:[56,-120],pj:true}))+pt('M322 260 Q262 268 226 312','none',22)+pt('M322 260 Q262 268 226 312','none',13,'#ef6f6c')+ci(224,314,10,SKIN,4),
()=>sky('#fbeed6')+pt('M0 90 H600 M0 180 H600 M0 270 H600','none',3,'#e6d3b1')+flat('M0 400 H600 V480 H0Z','#b9c4c9')+pt('M330 400 V80 H510 V400 Z','#5b4636')+at(424,404,1.22,bell({m:'flat',look:-8}))+at(180,446,1.22,josie({m:'sad',l:[38,-104,-6,18],r:[64,-104],look:8}))+at(243,322,1,pt('M-30 0 h60 v-36 h-60 z',LEMON)+pt('M-10 -36 h20','none',8)+pt('M-14 -18 h28','none',4)),
()=>sky()+sun(70,70)+cloud(470,64)+lawn(350)+at(400,436,1.3,bell({m:'happy',l:[-74,-118],look:-8}))+at(236,440,1.18,josie({m:'grin',look:8,r:[62,-122]}))+at(92,452,.95,cat('happy'))+at(94,440,1,pt('M-30 6 q26 -20 50 0 l16 -12 v24 l-16 -12 q-24 20 -50 0 z','#8fd0ee',4)),
()=>sky()+sun(530,64)+cloud(150,70)+lawn(340)+at(306,412,1.25,tree())+flat('M236 416 Q306 384 376 416 Z','#9a6b45')+at(150,446,1.2,josie({m:'grin',r:[62,-116],look:8}))+pt('M222 442 V300','none',9,'#9a6b45')+pt('M208 436 h28 v26 q-14 16 -28 0 z','#c9d3d8',4)+at(468,446,1.1,sam({m:'grin',l:[-62,-104],look:-8,wet:true}))+pt('M364 318 h52 v44 h-52 z',TEAL,4)+pt('M364 338 L336 318','none',8)+[[334,334],[324,350],[340,362],[328,378]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="${BLUE}"/>`).join('')+flat('M410 452 Q470 430 530 452 Q470 470 410 452Z','#8fd0ee'),
];
const scene=(f)=>`<svg viewBox="0 0 600 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><g filter="url(#wob)">${f()}</g></svg>`;
