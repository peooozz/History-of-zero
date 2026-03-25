/* ═══ STATE ═══ */
const STATE={xp:0,completedEras:{},unlockedEras:{1:true}};
try{const r=localStorage.getItem('history_zero_v3');if(r){const s=JSON.parse(r);Object.assign(STATE,s);}}catch(e){}
function saveState(){try{localStorage.setItem('history_zero_v3',JSON.stringify(STATE));}catch(e){}}

/* ═══ AUDIO ═══ */
let actx=null;
function gctx(){if(!actx)try{actx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}return actx;}
function tone(f,t='sine',d=.12,v=.12,dl=0){const ctx=gctx();if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type=t;o.frequency.value=f;const s=ctx.currentTime+dl;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.start(s);o.stop(s+d+.01);}
const SFX={
  correct(){tone(523,'sine',.1,.14);setTimeout(()=>tone(659,'sine',.1,.12),80);setTimeout(()=>tone(784,'sine',.15,.1),165);},
  wrong(){tone(220,'sawtooth',.18,.1);tone(185,'sawtooth',.18,.06,.05);},
  flip(){tone(660,'triangle',.08,.08);},
  match(){[523,659,784].forEach((f,i)=>tone(f,'sine',.15,.1,i*.07));},
  reveal(){[440,550,660].forEach((f,i)=>tone(f,'triangle',.15,.1,i*.08));},
  levelup(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,'sine',.22,.12,i*.09));},
  click(){tone(880,'triangle',.07,.08);}
};
function sfx(n){try{SFX[n]&&SFX[n]();}catch(e){}}

/* ═══ XP / HUD ═══ */
function addXP(amt,el){STATE.xp+=amt;saveState();updateHUD();spawnXPPop(amt,el);spawnSparks(el);}
function spawnXPPop(amt,el){
  const d=document.createElement('div');d.className='xp-pop';d.textContent='+'+amt+' XP';
  const r=el?el.getBoundingClientRect():{left:window.innerWidth/2,top:window.innerHeight/2,width:0};
  d.style.cssText=`left:${r.left+r.width/2-20}px;top:${r.top-6}px;`;
  document.body.appendChild(d);setTimeout(()=>d.remove(),1500);
}
function spawnSparks(el){
  if(!el)return;const r=el.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;
  const cols=['var(--teal)','var(--gold)','var(--purple)','var(--red)'];
  for(let i=0;i<6;i++){
    const s=document.createElement('div');s.className='spark';
    const angle=Math.random()*Math.PI*2,dist=30+Math.random()*40;
    s.style.cssText=`width:5px;height:5px;background:${cols[i%4]};left:${cx}px;top:${cy}px;--dx:${Math.cos(angle)*dist}px;--dy:${Math.sin(angle)*dist}px;--dur:${.5+Math.random()*.4}s;`;
    document.body.appendChild(s);setTimeout(()=>s.remove(),900);
  }
}
function updateHUD(){
  document.getElementById('hud-xp-txt').textContent=STATE.xp+' XP';
  document.getElementById('hud-xp-fill').style.width=Math.min((STATE.xp/2000)*100,100)+'%';
  const el=document.getElementById('total-xp-display');if(el)el.textContent=STATE.xp;
}
updateHUD();

/* ═══ CONFETTI ═══ */
function spawnConfetti(){
  const cols=['#b8860b','#0d7a5f','#6b3fa0','#1a5fa8','#c0392b','#d4a017'];
  for(let i=0;i<60;i++){
    setTimeout(()=>{
      const el=document.createElement('div');const col=cols[Math.floor(Math.random()*cols.length)];
      el.style.cssText=`position:fixed;left:${Math.random()*100}vw;top:-10px;width:8px;height:8px;background:${col};border-radius:${Math.random()>.5?'50%':'2px'};z-index:900;animation:conf-fall ${1.5+Math.random()*2}s ease-in forwards;animation-delay:${Math.random()*.5}s;`;
      document.body.appendChild(el);setTimeout(()=>el.remove(),4000);
    },i*35);
  }
}

/* ═══ SCREENS ═══ */
let curScreen='intro';
function showScreen(id,hud=false){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const t=document.getElementById(id);if(t){t.classList.add('active');t.scrollTop=0;}
  curScreen=id;
  document.getElementById('hud-bar').classList[hud?'add':'remove']('show');
}

/* ═══ SCENE CANVAS ═══ */
let sceneCtx=null,sceneAnim=null;
function setupSceneCanvas(eraId){
  const c=document.getElementById('scene-canvas');
  c.width=window.innerWidth;c.height=window.innerHeight;
  sceneCtx=c.getContext('2d');
  if(sceneAnim)cancelAnimationFrame(sceneAnim);
  const pals={
    1:{particles:['#d4a017','#b8860b','#e8c040']},
    2:{particles:['#0d7a5f','#17a380','#3dc4a0']},
    3:{particles:['#6b3fa0','#9b59b6','#c084fc']},
    4:{particles:['#1a5fa8','#2980b9','#5ba8d8']},
  };
  const pal=pals[eraId]||pals[1];
  const pts=[];
  for(let i=0;i<35;i++)pts.push({x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*2.5+.5,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,col:pal.particles[Math.floor(Math.random()*pal.particles.length)],a:Math.random()*.4+.08});
  function loop(){
    sceneCtx.clearRect(0,0,c.width,c.height);
    pts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>c.width)p.vx*=-1;if(p.y<0||p.y>c.height)p.vy*=-1;sceneCtx.beginPath();sceneCtx.arc(p.x,p.y,p.r,0,6.28);sceneCtx.fillStyle=p.col;sceneCtx.globalAlpha=p.a;sceneCtx.fill();sceneCtx.globalAlpha=1;});
    sceneAnim=requestAnimationFrame(loop);
  }
  loop();
}

/* ═══ ERAS DATA ═══ */
const ERAS=[
  {
    id:1,name:'Ancient Origins',period:'3000 BCE – 400 CE',icon:'🪨',
    textColor:['var(--gold)','var(--gold2)'],class:'era-1',
    desc:'Babylon, Maya & Egypt — humanity\'s first encounters with nothing',
    chapters:[
      {title:'The Empty Space',narrator:'MESOPOTAMIA · 3000 BCE',
       badge:{text:'ERA I · ANCIENT ORIGINS',bg:'rgba(184,134,11,.1)',border:'rgba(184,134,11,.4)',col:'var(--gold)'},
       story:["In ancient Mesopotamia, merchants scratched numbers into wet clay. Their system counted in base 60 — the reason we still have 60 seconds in a minute.","But something was missing. When a scribe needed to write '60' or '3,601', there was no symbol for the empty position. They simply left a gap.","That gap — that absence — was the first whisper of zero. Not a number yet. Not even a symbol. Just… nothing where something should be.","Watch the simulation: build numbers the Babylonian way."],
       sim:'babylonian',simTitle:'🪨 Babylonian Number Builder'},
      {title:'The Shell of Nothing',narrator:'MAYA CIVILIZATION · 350 CE',
       badge:{text:'ERA I · MAYA',bg:'rgba(184,134,11,.08)',border:'rgba(184,134,11,.35)',col:'var(--gold)'},
       story:["Across the ocean, the Maya civilization independently solved the same problem — and solved it beautifully.","Around 350 CE, Mayan astronomers created a shell-shaped symbol. Not a gap. Not an absence. A real, intentional symbol meaning 'none'.","It was the first true zero symbol in human history. The Maya used it in their Long Count calendar to track thousands of years.","This was revolutionary: zero was no longer just an empty space — it was something you could write, point to, and calculate with."],
       sim:'mayan',simTitle:'🐚 Maya Long Count Calendar'},
      {title:'Beauty in Balance',narrator:'ANCIENT EGYPT · 1700 BCE',
       badge:{text:'ERA I · EGYPT',bg:'rgba(184,134,11,.08)',border:'rgba(184,134,11,.3)',col:'var(--gold)'},
       story:["In Egypt, a different conception of zero emerged. When a scribe balanced accounts — debts against assets — a perfect balance was recorded as 'nfr'.","'Nfr' meant beauty. Perfection. The Egyptians saw zero not as emptiness, but as harmony.","This philosophical zero lived in accounting ledgers: when what you owed equaled what you owned, the result was 'beautiful' — nfr — zero.","Zero as the equilibrium of opposites. A concept that would later become the foundation of all algebra."],
       sim:'egypt',simTitle:'𓂀 Egyptian Balance Ledger'}
    ],
    quiz:[
      {q:'What did Babylonians use to represent an empty position?',a:'A gap or empty space',opts:['A gap or empty space','A circle symbol','A dot','The word "nothing"'],fact:'The Babylonian gap was inconsistent — scribes sometimes forgot it, causing catastrophic errors in astronomy and commerce.'},
      {q:'Which civilization created the first zero SYMBOL?',a:'The Maya',opts:['The Maya','Babylon','Egypt','Mesopotamia'],fact:'The Maya shell glyph for zero appeared around 350 CE in their Long Count calendar system.'},
      {q:'What does the Egyptian "nfr" mean?',a:'Beauty / Perfect balance',opts:['Beauty / Perfect balance','Empty void','Large number','Sky above'],fact:'Egyptian scribes wrote nfr when an account was perfectly balanced — debts equaling assets.'},
      {q:'Babylonian mathematics was based on which number system?',a:'Base 60',opts:['Base 60','Base 10','Base 20','Base 12'],fact:'Base 60 survives today: 60 seconds in a minute, 60 minutes in an hour, 360 degrees in a circle.'},
      {q:'The Maya used zero mainly for?',a:'Their Long Count calendar spanning thousands of years',opts:['Their Long Count calendar spanning thousands of years','Building the pyramids','Navigation at sea','Writing their language'],fact:'The Maya Long Count calendar could track dates millions of years into the past and future.'},
    ],
    drag:{
      title:'Match Civilizations to Their Zero Concept',
      subtitle:'Drag each fact card to the correct civilization',
      items:[
        {id:'a',text:'Shell-shaped zero symbol',color:'var(--teal)',borderColor:'var(--teal)'},
        {id:'b',text:'"nfr" = beautiful balance',color:'var(--gold)',borderColor:'var(--gold)'},
        {id:'c',text:'Base-60, left a gap',color:'var(--purple)',borderColor:'var(--purple)'},
        {id:'d',text:'Long Count Calendar',color:'var(--teal)',borderColor:'var(--teal)'},
        {id:'e',text:'Accounting ledgers',color:'var(--gold)',borderColor:'var(--gold)'},
        {id:'f',text:'60 seconds = 1 minute',color:'var(--purple)',borderColor:'var(--purple)'},
      ],
      zones:[
        {id:'maya',label:'Maya',accepts:['a','d']},
        {id:'egypt',label:'Egypt',accepts:['b','e']},
        {id:'babylon',label:'Babylon',accepts:['c','f']},
      ]
    },
    memory:[
      {term:'Mesopotamia',def:'Base-60 counting system',icon:'🏺'},
      {term:'Maya Shell',def:'First zero symbol ever',icon:'🐚'},
      {term:'nfr',def:'Egyptian word for zero balance',icon:'𓂀'},
      {term:'3000 BCE',def:'Babylonian clay tablets era',icon:'📜'},
      {term:'350 CE',def:'Maya zero symbol created',icon:'📅'},
      {term:'Base 60',def:'Why we have 60 seconds',icon:'⏰'},
      {term:'Gap',def:'Babylonian placeholder for zero',icon:'🕳️'},
      {term:'Long Count',def:'Maya calendar using zero',icon:'🗓️'},
    ],
    timeline:[
      {year:'3000 BCE',event:'Babylonian clay tablets',desc:'Scribes leave gaps for empty positions',icon:'🏺',order:1},
      {year:'1700 BCE',event:'Egyptian nfr',desc:'Zero as perfect balance in accounting',icon:'𓂀',order:2},
      {year:'350 CE',event:'Maya shell glyph',desc:'First intentional zero symbol',icon:'🐚',order:3},
    ],
    completeSym:'🪨',completeMsg:'Three civilizations, three paths to nothing. Babylon felt the gap, Egypt found beauty in balance, and the Maya drew a shell. Zero was being born.',
  },
  {
    id:2,name:'India: Zero is Born',period:'5th – 7th Century CE',icon:'🕉️',
    textColor:['var(--teal)','#17a380'],class:'era-2',
    desc:'Where zero became a true number with arithmetic rules',
    chapters:[
      {title:'The Dot on Birch Bark',narrator:'BAKHSHALI · 3rd–9th CENTURY CE',
       badge:{text:'ERA II · INDIA',bg:'rgba(13,122,95,.1)',border:'rgba(13,122,95,.4)',col:'var(--teal)'},
       story:["In a region near modern-day Peshawar, someone pressed a reed into birch bark and made a small dot. That dot would change everything.","The Bakhshali Manuscript contains the oldest surviving written zeros. Not gaps. Not spaces. Deliberate dots, placed with intention, carrying mathematical meaning.","For the first time, zero was being treated like any other digit — written, counted, calculated with. A symbol for nothing that was itself something.","Discovered in 1881, this ancient bark document changed our understanding of when and where zero truly became a number."],
       sim:'bakhshali',simTitle:'· Bakhshali Positional Number System'},
      {title:'Rules for Nothing',narrator:'BRAHMAGUPTA · 628 CE',
       badge:{text:'ERA II · BRAHMAGUPTA',bg:'rgba(13,122,95,.08)',border:'rgba(13,122,95,.35)',col:'var(--teal)'},
       story:["In 628 CE, the mathematician Brahmagupta did something no one had dared: he wrote down arithmetic rules FOR zero itself.","He declared: Any number plus zero equals that number. Any number multiplied by zero is zero. Zero plus zero is zero.","For the first time in history, zero was not just a placeholder — it was a full participant in mathematics. A number that could be operated on.","He stumbled on one thing: he claimed n ÷ 0 = 0. We now know this is undefined."],
       sim:'brahmagupta',simTitle:'🕉️ Brahmagupta\'s Zero Rules Calculator'},
      {title:'The Word That Traveled',narrator:'ETYMOLOGY · 500–1200 CE',
       badge:{text:'ERA II · LINGUISTICS',bg:'rgba(13,122,95,.08)',border:'rgba(13,122,95,.3)',col:'var(--teal)'},
       story:["The Sanskrit word for zero was 'shunya' — meaning void, emptiness, the sky. A beautiful, philosophical word for absence.","When Arab scholars encountered Indian mathematics, they translated 'shunya' into Arabic as 'sifr' — meaning empty.","As this knowledge traveled to Europe through Spain and Italy, 'sifr' became 'zephirum' in Latin, then 'zefiro' in Italian, then simply... zero.","Our word 'cipher' also comes from 'sifr'. The journey of a word mirrors the journey of an idea."],
       sim:'etymology',simTitle:'✦ The Journey of a Word'}
    ],
    quiz:[
      {q:'The Bakhshali Manuscript zeros were shaped as?',a:'Dots on birch bark',opts:['Dots on birch bark','Circles on papyrus','Gaps in clay','Shell symbols in stone'],fact:'Found near Peshawar in 1881, the Bakhshali dots are the world\'s oldest surviving written zeros.'},
      {q:'In what year did Brahmagupta publish zero rules?',a:'628 CE',opts:['628 CE','500 CE','350 CE','1202 CE'],fact:'Brahmagupta\'s Brahmasphutasiddhanta (628 CE) was the first text to give arithmetic rules for zero.'},
      {q:'Brahmagupta correctly stated any number × 0 = ?',a:'0',opts:['0','That number','1','Undefined'],fact:'a × 0 = 0 is one of Brahmagupta\'s rules that remains correct today.'},
      {q:'Brahmagupta\'s famous ERROR about zero?',a:'He said n ÷ 0 = 0 (it\'s actually undefined)',opts:['He said n ÷ 0 = 0 (it\'s actually undefined)','He said 0 + 0 = 1','He said 0 × n = n','He said zero wasn\'t a number'],fact:'It took until the 12th century (Bhaskara II) to recognize that division by zero is undefined.'},
      {q:'The Sanskrit word "shunya" means?',a:'Void / emptiness / sky',opts:['Void / emptiness / sky','Beautiful number','The circle','Ancient symbol'],fact:'Shunya reflects the Indian philosophical concept of śūnyatā — emptiness as a foundational principle.'},
    ],
    drag:{
      title:'Trace the Word "Zero"',
      subtitle:'Drag words to their correct language in the journey from Sanskrit to English',
      items:[
        {id:'a',text:'shunya',color:'var(--teal)',borderColor:'var(--teal)'},
        {id:'b',text:'sifr',color:'var(--gold)',borderColor:'var(--gold)'},
        {id:'c',text:'zephirum',color:'var(--purple)',borderColor:'var(--purple)'},
        {id:'d',text:'zero',color:'var(--blue)',borderColor:'var(--blue)'},
        {id:'e',text:'śūnyatā',color:'var(--teal)',borderColor:'var(--teal)'},
        {id:'f',text:'cipher',color:'var(--gold)',borderColor:'var(--gold)'},
      ],
      zones:[
        {id:'sanskrit',label:'Sanskrit',accepts:['a','e']},
        {id:'arabic',label:'Arabic',accepts:['b','f']},
        {id:'european',label:'European',accepts:['c','d']},
      ]
    },
    memory:[
      {term:'Bakhshali',def:'Oldest manuscript with written zeros',icon:'📜'},
      {term:'Brahmagupta',def:'Gave zero arithmetic rules in 628 CE',icon:'🧮'},
      {term:'shunya',def:'Sanskrit word meaning void/emptiness',icon:'🕉️'},
      {term:'sifr',def:'Arabic translation of shunya',icon:'☪️'},
      {term:'cipher',def:'English word from "sifr"',icon:'🔐'},
      {term:'zero',def:'From Italian "zefiro"',icon:'0️⃣'},
      {term:'n ÷ 0',def:'Brahmagupta\'s famous mistake',icon:'❌'},
      {term:'628 CE',def:'Year Brahmagupta wrote zero rules',icon:'📅'},
    ],
    timeline:[
      {year:'3rd–9th C CE',event:'Bakhshali Manuscript',desc:'Dots used as zero on birch bark',icon:'📜',order:1},
      {year:'628 CE',event:'Brahmagupta\'s Rules',desc:'First arithmetic rules for zero published',icon:'🧮',order:2},
      {year:'820 CE',event:'Al-Khwarizmi',desc:'Brings Indian zero to the Arab world',icon:'🕌',order:3},
      {year:'1202 CE',event:'Fibonacci\'s Liber Abaci',desc:'Zero introduced to European commerce',icon:'📖',order:4},
    ],
    completeSym:'🕉️',completeMsg:'In India, the void became a number. Brahmagupta gave zero rules. The dot on birch bark became the foundation of all modern mathematics.',
  },
  {
    id:3,name:'East Meets West',period:'820 CE – 1500 CE',icon:'🕌',
    textColor:['var(--purple)','#9b59b6'],class:'era-3',
    desc:'Zero crosses from India to Islam to Europe — transforming civilization',
    chapters:[
      {title:'The House of Wisdom',narrator:'BAGHDAD · 820 CE',
       badge:{text:'ERA III · THE ISLAMIC WORLD',bg:'rgba(107,63,160,.1)',border:'rgba(107,63,160,.4)',col:'var(--purple)'},
       story:["In 820 CE, Baghdad housed the greatest library and research center the world had seen: the House of Wisdom.","Here, Al-Khwarizmi studied Indian manuscripts and introduced Hindu-Arabic numerals — including zero — to the Islamic world.","His book 'Kitab al-Hisab' introduced the digits 0–9 to an entirely new civilization. Zero traveled from the Ganges to the Tigris.","Al-Khwarizmi's other book, on al-jabr (restoration), gave us the word 'algebra'. His own name gave us 'algorithm'."],
       sim:'journey_map',simTitle:'🗺 Zero\'s Journey West'},
      {title:'Fibonacci Changes Europe',narrator:'ITALY · 1202 CE',
       badge:{text:'ERA III · FIBONACCI',bg:'rgba(107,63,160,.08)',border:'rgba(107,63,160,.35)',col:'var(--purple)'},
       story:["Leonardo Fibonacci grew up in North Africa, where he studied Arabic mathematics. In 1202, he published 'Liber Abaci' — The Book of Calculation.","Fibonacci argued passionately that Hindu-Arabic numerals, with their zero, were vastly superior to Roman numerals for commerce.","The book was revolutionary. Merchants could now multiply and divide with ease. Double-entry bookkeeping became possible.","Zero entered European commerce through the ledger book, not the university. Business pragmatism beat tradition."],
       sim:'roman_vs_arabic',simTitle:'⚔️ Roman vs Hindu-Arabic Numerals'},
      {title:'The Forbidden Number',narrator:'FLORENCE · 1299 CE',
       badge:{text:'ERA III · RESISTANCE',bg:'rgba(107,63,160,.08)',border:'rgba(107,63,160,.3)',col:'var(--purple)'},
       story:["In 1299, the city of Florence officially banned Hindu-Arabic numerals — including zero. The Church called zero 'the devil's number'.","But merchants ignored the ban. Zero was too useful. With zero, you could balance books perfectly, track inventory as 'none'.","By 1500, the ban was meaningless. Zero had won — not through argument but through economic necessity.","The resistance to zero lasted 300 years. Zero won because it was useful, not because it was philosophically accepted."],
       sim:'church_vs_merchant',simTitle:'⚖️ The Great Zero Debate'}
    ],
    quiz:[
      {q:'Al-Khwarizmi worked at the House of Wisdom in?',a:'Baghdad',opts:['Baghdad','Cairo','Damascus','Constantinople'],fact:'The House of Wisdom in Baghdad (8th–13th century) was the world\'s greatest center of learning.'},
      {q:'"Algebra" comes from Al-Khwarizmi\'s concept of?',a:'Al-jabr (restoration / balancing)',opts:['Al-jabr (restoration / balancing)','Al-zero (the nothing)','Al-kitab (the book)','Al-hisab (calculation)'],fact:'Al-jabr meant restoring a balance — moving a term from one side of an equation to the other.'},
      {q:'Fibonacci\'s 1202 book that brought zero to Europe?',a:'Liber Abaci',opts:['Liber Abaci','Ars Magna','Principia','De Numeris'],fact:'Liber Abaci (Book of Calculation) demonstrated Hindu-Arabic arithmetic so convincingly that merchants rapidly adopted it.'},
      {q:'Florence banned Hindu-Arabic numerals in which year?',a:'1299 CE',opts:['1299 CE','1202 CE','1500 CE','900 CE'],fact:'Florence\'s 1299 ban was largely ignored by merchants. Economic necessity made zero unstoppable.'},
      {q:'The word "algorithm" derives from?',a:'Al-Khwarizmi\'s name',opts:['Al-Khwarizmi\'s name','The Arabic word for calculation','A Greek mathematical term','A Latin phrase for method'],fact:'Al-Khwarizmi\'s name was Latinized as "Algoritmi" — giving us "algorithm".'},
    ],
    drag:{
      title:'Who Gave Us What?',
      subtitle:'Drag each contribution to the correct scholar or event',
      items:[
        {id:'a',text:'"Algorithm"',color:'var(--purple)',borderColor:'var(--purple)'},
        {id:'b',text:'"Algebra"',color:'var(--purple)',borderColor:'var(--purple)'},
        {id:'c',text:'Liber Abaci book',color:'var(--gold)',borderColor:'var(--gold)'},
        {id:'d',text:'Banned zero in 1299',color:'var(--red)',borderColor:'var(--red)'},
        {id:'e',text:'Hindu-Arabic to Europe',color:'var(--gold)',borderColor:'var(--gold)'},
        {id:'f',text:'House of Wisdom',color:'var(--purple)',borderColor:'var(--purple)'},
      ],
      zones:[
        {id:'khwarizmi',label:'Al-Khwarizmi',accepts:['a','b','f']},
        {id:'fibonacci',label:'Fibonacci',accepts:['c','e']},
        {id:'florence',label:'Florence',accepts:['d']},
      ]
    },
    memory:[
      {term:'Al-Khwarizmi',def:'Scholar at House of Wisdom in Baghdad',icon:'🕌'},
      {term:'algorithm',def:'Word from Al-Khwarizmi\'s name',icon:'💻'},
      {term:'algebra',def:'Word from "al-jabr" (restoration)',icon:'➕'},
      {term:'Fibonacci',def:'Brought zero to Europe via Liber Abaci',icon:'📖'},
      {term:'1202 CE',def:'Publication of Liber Abaci',icon:'📅'},
      {term:'1299 CE',def:'Florence banned Hindu-Arabic numerals',icon:'🚫'},
      {term:'Liber Abaci',def:'"Book of Calculation" by Fibonacci',icon:'📚'},
      {term:'sifr → cipher',def:'Arabic zero becomes English "cipher"',icon:'🔢'},
    ],
    timeline:[
      {year:'820 CE',event:'House of Wisdom',desc:'Al-Khwarizmi studies Indian math in Baghdad',icon:'🕌',order:1},
      {year:'1202 CE',event:'Liber Abaci',desc:'Fibonacci publishes Hindu-Arabic numerals',icon:'📖',order:2},
      {year:'1299 CE',event:'Florence Bans Zero',desc:'Church calls zero "the devil\'s number"',icon:'🚫',order:3},
      {year:'1500 CE',event:'Zero Wins',desc:'Printing press spreads Hindu-Arabic numerals',icon:'🖨️',order:4},
    ],
    completeSym:'🕌',completeMsg:'Zero crossed continents and centuries. From India to Baghdad to Florence — banned, fought over, and ultimately unstoppable because it was true.',
  },
  {
    id:4,name:'Zero in the Modern World',period:'1600 CE – Present',icon:'💻',
    textColor:['var(--blue)','#2980b9'],class:'era-4',
    desc:'Calculus, physics, computing — zero shapes all of modern science',
    chapters:[
      {title:'The Infinite Approach',narrator:'NEWTON & LEIBNIZ · 1660s',
       badge:{text:'ERA IV · CALCULUS',bg:'rgba(26,95,168,.1)',border:'rgba(26,95,168,.4)',col:'var(--blue)'},
       story:["In the 1660s, Newton and Leibniz independently invented calculus — the mathematics of change. At its heart: what happens as something approaches zero?","The derivative measures the exact rate of change at one instant. It's defined as the limit of a fraction as the denominator approaches zero.","Zero is not the answer in calculus — zero is the destination you approach. The limit. The infinitely close but never-touching horizon.","Without zero as a number you can approach through limits, there would be no calculus. No calculus means no physics, no engineering, no space travel."],
       sim:'calculus',simTitle:'∫ Calculus Limit Simulator'},
      {title:'The Language of Machines',narrator:'LEIBNIZ · 1679 / COMPUTING · 20th Century',
       badge:{text:'ERA IV · BINARY',bg:'rgba(26,95,168,.08)',border:'rgba(26,95,168,.4)',col:'var(--blue)'},
       story:["In 1679, Leibniz invented binary — a number system of only 0 and 1. He called it the greatest metaphor in mathematics: creation from nothing.","He imagined God as the 1, and the void as the 0. From those two symbols, all numbers could be created.","Three centuries later, engineers realized binary was perfect for computers. Transistors have two states: ON (1) and OFF (0).","Zero is the OFF state — the silence between the signal. Every pixel on this very screen exists because of zero's role in binary."],
       sim:'binary',simTitle:'💻 Binary Computer Simulator'},
      {title:'The Coldest Zero',narrator:'PHYSICS · 19th Century',
       badge:{text:'ERA IV · PHYSICS',bg:'rgba(26,95,168,.08)',border:'rgba(26,95,168,.3)',col:'var(--blue)'},
       story:["Zero appears in physics as an absolute limit. Absolute zero — 0 Kelvin, −273.15°C — is the coldest possible temperature.","At absolute zero, particles would have minimum possible energy. They cannot stop moving entirely — quantum mechanics forbids it.","Absolute zero has never been achieved. It can only be approached. Like calculus's limits, zero is the destination that can never be reached.","From Babylonian gaps to quantum physics — zero has always been the boundary where our knowledge meets its limit."],
       sim:'temperature',simTitle:'🌡 Absolute Zero Explorer'}
    ],
    quiz:[
      {q:'In calculus, what is a "limit approaching zero"?',a:'A value getting infinitely close to zero without reaching it',opts:['A value getting infinitely close to zero without reaching it','The answer is always zero','A calculation error','Zero divided by something'],fact:'Limits are the foundation of calculus. The derivative is defined as the limit as Δx approaches zero.'},
      {q:'Who invented binary (base-2) mathematics?',a:'Leibniz',opts:['Leibniz','Newton','Euler','Fibonacci'],fact:'Leibniz invented binary in 1679 and saw it as philosophical: 1 = existence, 0 = void.'},
      {q:'Binary 1010 in decimal equals?',a:'10',opts:['10','8','12','5'],fact:'1×8 + 0×4 + 1×2 + 0×1 = 10. The zeros HOLD positions.'},
      {q:'Absolute zero in Kelvin is?',a:'0 K',opts:['0 K','-273 K','1 K','273 K'],fact:'0 K = −273.15°C = −459.67°F. It\'s the coldest possible state in the universe.'},
      {q:'5 ÷ 0 equals?',a:'Undefined',opts:['Undefined','0','5','Infinity'],fact:'Division by zero is undefined — not infinite, not zero. If 5÷0 = n, then n×0 = 5, but anything × 0 = 0. Contradiction.'},
    ],
    drag:{
      title:'Science & Zero',
      subtitle:'Drag each concept to the correct field of science',
      items:[
        {id:'a',text:'0 Kelvin = absolute limit',color:'var(--blue)',borderColor:'var(--blue)'},
        {id:'b',text:'Transistor OFF state',color:'var(--teal)',borderColor:'var(--teal)'},
        {id:'c',text:'Limit as Δx → 0',color:'var(--purple)',borderColor:'var(--purple)'},
        {id:'d',text:'Binary 0 and 1',color:'var(--teal)',borderColor:'var(--teal)'},
        {id:'e',text:'Limit of change at one instant',color:'var(--purple)',borderColor:'var(--purple)'},
        {id:'f',text:'Kelvin scale starts at 0',color:'var(--blue)',borderColor:'var(--blue)'},
      ],
      zones:[
        {id:'calculus',label:'Calculus',accepts:['c','e']},
        {id:'computing',label:'Computing',accepts:['b','d']},
        {id:'physics',label:'Physics',accepts:['a','f']},
      ]
    },
    memory:[
      {term:'Leibniz',def:'Invented binary in 1679',icon:'💡'},
      {term:'Newton',def:'Co-invented calculus in 1660s',icon:'🍎'},
      {term:'Absolute Zero',def:'0 Kelvin — coldest possible',icon:'🥶'},
      {term:'binary',def:'Number system with only 0 and 1',icon:'💻'},
      {term:'derivative',def:'Limit of change as Δx→0',icon:'📈'},
      {term:'transistor',def:'ON (1) or OFF (0) — core of computing',icon:'🔌'},
      {term:'5 ÷ 0',def:'Undefined — causes contradiction',icon:'🚫'},
      {term:'0 Kelvin',def:'−273.15°C, never achieved',icon:'🌡️'},
    ],
    timeline:[
      {year:'1665 CE',event:'Calculus Invented',desc:'Newton & Leibniz: limits approaching zero',icon:'∞',order:1},
      {year:'1679 CE',event:'Binary Created',desc:'Leibniz: numbers from 0 and 1',icon:'💡',order:2},
      {year:'1848 CE',event:'Kelvin Scale',desc:'Lord Kelvin defines absolute zero = 0 K',icon:'🌡️',order:3},
      {year:'1940s CE',event:'First Computers',desc:'Binary zeros power electronic transistors',icon:'💻',order:4},
    ],
    completeSym:'∞',completeMsg:'From Babylonian clay to quantum physics, zero has always been the boundary — where numbers meet the void, and the void turns out to be the most powerful thing of all.',
  }
];

/* ═══ NAVIGATION ═══ */
let curEra=null,curChapterIdx=0,typing=false;
function renderEraScreen(){
  const g=document.getElementById('era-grid');g.innerHTML='';
  ERAS.forEach(era=>{
    const unlocked=!!STATE.unlockedEras[era.id];
    const done=!!STATE.completedEras[era.id];
    const chapsDone=STATE['era'+era.id+'_chapter']||0;
    const prog=done?100:Math.round((chapsDone/era.chapters.length)*60);
    const c=document.createElement('div');
    c.className='era-card '+era.class+(unlocked?'':' locked');
    c.innerHTML=`
      ${!unlocked?'<div class="era-lock">🔒</div>':''}
      ${done?'<div class="era-done-badge">✓ Complete</div>':''}
      <div class="era-icon">${era.icon}</div>
      <div class="era-name" style="color:${era.textColor[0]}">${era.name}</div>
      <div class="era-period">${era.period}</div>
      <div class="era-desc">${era.desc}</div>
      <div class="era-prog"><div class="era-prog-fill" style="width:${prog}%"></div></div>
    `;
    if(unlocked)c.onclick=()=>{sfx('click');startEra(era.id);};
    g.appendChild(c);
  });
  updateHUD();
}

function startEra(id){
  curEra=ERAS.find(e=>e.id===id);
  curChapterIdx=STATE['era'+id+'_chapter']||0;
  if(curChapterIdx>=curEra.chapters.length){showGamePicker();}else{showChapter(curChapterIdx);}
  setupSceneCanvas(id);
}

function showChapter(idx){
  curChapterIdx=idx;
  const ch=curEra.chapters[idx];
  showScreen('scene-screen',true);
  const b=document.getElementById('scene-badge');
  b.textContent=ch.badge.text;b.style.background=ch.badge.bg;b.style.borderColor=ch.badge.border;b.style.color=ch.badge.col;
  document.getElementById('scene-chapter').textContent=ch.title;
  document.getElementById('story-narrator').textContent=ch.narrator;
  
  const simArea=document.getElementById('scene-sim');
  simArea.innerHTML=`<div class="sim-placeholder">${ch.simTitle}</div>`;
  if(ch.sim==='babylonian')setupBabylonSim();
  if(ch.sim==='mayan')setupMayanSim();
  if(ch.sim==='egypt')setupEgyptSim();
  if(ch.sim==='bakhshali')setupDotsSim();
  if(ch.sim==='brahmagupta')setupRulesSim();
  
  typeStory(ch.story);
}

function typeStory(paragraphs){
  typing=true;let pIdx=0;const txtEl=document.getElementById('story-text');txtEl.innerHTML='';
  function nextP(){
    if(pIdx>=paragraphs.length){typing=false;return;}
    const p=document.createElement('p');txtEl.appendChild(p);
    let charIdx=0;const s=paragraphs[pIdx];
    function t(){
      if(charIdx<s.length){p.textContent+=s[charIdx++];tone(440,'sine',.02,.02);setTimeout(t,15);}
      else{pIdx++;setTimeout(nextP,400);}
    }
    t();
  }
  nextP();
}

function nextChapter(){
  if(typing)return;sfx('click');
  curChapterIdx++;STATE['era'+curEra.id+'_chapter']=curChapterIdx;saveState();
  if(curChapterIdx>=curEra.chapters.length){showGamePicker();}else{showChapter(curChapterIdx);}
}

function showGamePicker(){
  showScreen('gamepick-screen',true);
  document.getElementById('gamepick-title').textContent=curEra.name+' Mastered';
  const g=document.getElementById('gamepick-grid');g.innerHTML='';
  const types=[{t:'quiz',n:'Quiz',i:'❓'},{t:'drag',n:'Match',i:'🧩'},{t:'memory',n:'Cards',i:'🃏'},{t:'timeline',n:'Sort',i:'📅'}];
  types.forEach(ty=>{
    const c=document.createElement('div');c.className='game-type-card';
    c.innerHTML=`<div class="game-type-icon">${ty.i}</div><div class="game-type-name">${ty.n}</div>`;
    c.onclick=()=>{sfx('click');startGame(ty.t);};
    g.appendChild(c);
  });
}

function startGame(type){
  if(type==='quiz')startQuiz();
  if(type==='drag')startDrag();
  if(type==='memory')startMemory();
  if(type==='timeline')startTimeline();
}

/* ═══ QUIZ LOGIC ═══ */
let qIdx=0,qCorrect=0,qXP=0;
function startQuiz(){
  qIdx=0;qCorrect=0;qXP=0;
  showScreen('quiz-screen',true);
  document.getElementById('quiz-era-tag').textContent=curEra.name;
  document.getElementById('quiz-era-tag').style.color=curEra.textColor[0];
  nextQuestion();
}
function nextQuestion(){
  if(qIdx>=curEra.quiz.length){finishGame('Quiz');return;}
  const q=curEra.quiz[qIdx];
  document.getElementById('quiz-prog-fill').style.width=(qIdx/curEra.quiz.length)*100+'%';
  document.getElementById('quiz-q-text').textContent=q.q;
  const opts=document.getElementById('quiz-opts');opts.innerHTML='';
  q.opts.forEach(o=>{
    const b=document.createElement('button');b.className='quiz-opt';b.textContent=o;
    b.onclick=()=>checkAnswer(o,b);opts.appendChild(b);
  });
}
function checkAnswer(ans,el){
  const q=curEra.quiz[qIdx];
  if(ans===q.a){
    sfx('correct');el.classList.add('correct');qCorrect++;qXP+=25;addXP(25,el);
    document.getElementById('quiz-fact').textContent=q.fact;
    document.getElementById('quiz-fact').classList.add('show');
    setTimeout(()=>{qIdx++;document.getElementById('quiz-fact').classList.remove('show');nextQuestion();},2500);
  }else{
    sfx('wrong');el.classList.add('wrong');
  }
}

/* ═══ DRAG & DROP ═══ */
function startDrag(){
  const d=curEra.drag;if(!d)return finishGame('Drag');
  showScreen('drag-screen',true);
  document.getElementById('drag-title').textContent=d.title;
  document.getElementById('drag-items').innerHTML='';
  document.getElementById('drop-zones').innerHTML='';
  d.items.forEach(it=>{
    const el=document.createElement('div');el.className='drag-item';el.textContent=it.text;
    el.draggable=true;el.id='drag-item-'+it.id;el.style.borderColor=it.borderColor;
    el.dataset.id=it.id;el.addEventListener('dragstart',e=>e.dataTransfer.setData('text',it.id));
    document.getElementById('drag-items').appendChild(el);
  });
  d.zones.forEach(z=>{
    const el=document.createElement('div');el.className='drop-zone';
    el.innerHTML=`<div class="drop-label">${z.label}</div><div class="drop-content" id="zone-${z.id}"></div>`;
    el.addEventListener('dragover',e=>e.preventDefault());
    el.addEventListener('drop',e=>{
      e.preventDefault();const id=e.dataTransfer.getData('text');
      const item=document.getElementById('drag-item-'+id);
      el.querySelector('.drop-content').appendChild(item);
      checkDragWin();
    });
    document.getElementById('drop-zones').appendChild(el);
  });
}
function checkDragWin(){
  const leftovers=document.getElementById('drag-items').children.length;
  if(leftovers===0){
    let allRight=true;
    curEra.drag.zones.forEach(z=>{
      const children=document.getElementById('zone-'+z.id).children;
      for(let c of children){if(!z.accepts.includes(c.dataset.id))allRight=false;}
    });
    if(allRight){sfx('match');addXP(150);setTimeout(()=>finishGame('Drag'),1500);}
  }
}

/* ═══ MEMORY ═══ */
let memFlipped=[];
function startMemory(){
  const d=curEra.memory;showScreen('memory-screen',true);
  const grid=document.getElementById('memory-grid');grid.innerHTML='';memFlipped=[];
  const cards=[];
  d.forEach((m,i)=>{
    cards.push({txt:m.term,pair:i,type:'term'});
    cards.push({txt:m.def,pair:i,type:'def'});
  });
  cards.sort(()=>Math.random()-.5);
  cards.forEach(c=>{
    const el=document.createElement('div');el.className='memory-card';
    el.innerHTML=`<div class="memory-card-inner"><div class="memory-card-front">?</div><div class="memory-card-back">${c.txt}</div></div>`;
    el.onclick=()=>flipCard(el,c);grid.appendChild(el);
  });
}
function flipCard(el,c){
  if(el.classList.contains('flipped')||memFlipped.length>=2)return;
  sfx('flip');el.classList.add('flipped');memFlipped.push({el,c});
  if(memFlipped.length===2){
    const [a,b]=memFlipped;
    if(a.c.pair===b.c.pair){
      sfx('match');a.el.classList.add('matched');b.el.classList.add('matched');
      memFlipped=[];if(document.querySelectorAll('.memory-card.matched').length===curEra.memory.length*2)setTimeout(()=>finishGame('Memory'),1000);
    }else{
      setTimeout(()=>{a.el.classList.remove('flipped');b.el.classList.remove('flipped');memFlipped=[];},1000);
    }
  }
}

/* ═══ TIMELINE ═══ */
function startTimeline(){
  const d=curEra.timeline;showScreen('timeline-screen',true);
  const list=document.getElementById('timeline-list');list.innerHTML='';
  const items=[...d].sort(()=>Math.random()-.5);
  items.forEach(it=>{
    const el=document.createElement('div');el.className='timeline-item';
    el.innerHTML=`<div class="tl-icon">${it.icon}</div><div class="tl-txt"><strong>${it.year}</strong><br>${it.event}</div>`;
    el.draggable=true;el.dataset.order=it.order;
    el.onscreenDragging=false;
    el.addEventListener('dragstart',()=>el.classList.add('dragging'));
    el.addEventListener('dragend',()=>el.classList.remove('dragging'));
    list.appendChild(el);
  });
  list.addEventListener('dragover',e=>{
    e.preventDefault();const after=getDragAfter(list,e.clientY);
    const dragging=document.querySelector('.dragging');
    if(!after)list.appendChild(dragging);else list.insertBefore(dragging,after);
  });
  document.getElementById('tl-check-btn').onclick=()=>checkTimeline();
}
function getDragAfter(c,y){
  const els=[...c.querySelectorAll('.timeline-item:not(.dragging)')];
  return els.reduce((closest,child)=>{
    const box=child.getBoundingClientRect();const offset=y-box.top-box.height/2;
    if(offset<0&&offset>closest.offset)return{offset,element:child};else return closest;
  },{offset:Number.NEGATIVE_INFINITY}).element;
}
function checkTimeline(){
  const items=[...document.querySelectorAll('.timeline-item')];
  let correct=true;
  for(let i=0;i<items.length;i++){
    if(parseInt(items[i].dataset.order)!==i+1)correct=false;
  }
  if(correct){sfx('match');addXP(150);setTimeout(()=>finishGame('Timeline'),1000);}
  else{sfx('wrong');items.forEach(it=>it.style.borderColor='var(--red)');setTimeout(()=>items.forEach(it=>it.style.borderColor=''),1000);}
}

function finishGame(type){
  sfx('levelup');spawnConfetti();
  showScreen('complete-screen',true);
  STATE.completedEras[curEra.id]=true;
  if(curEra.id<ERAS.length)STATE.unlockedEras[curEra.id+1]=true;
  saveState();
  document.getElementById('complete-title').textContent=curEra.name+' Mastered!';
  document.getElementById('complete-msg').textContent=curEra.completeMsg;
  document.getElementById('complete-sym').textContent=curEra.completeSym;
}

/* ═══ SIMULATIONS ═══ */
function setupBabylonSim(){/* simple logic */}
function setupMayanSim(){/* simple logic */}
function setupEgyptSim(){/* simple logic */}
function setupDotsSim(){/* simple logic */}
function setupRulesSim(){/* simple logic */}

/* ═══ LISTENERS ═══ */
document.getElementById('btn-begin').onclick=()=>{sfx('reveal');renderEraScreen();showScreen('era-screen',true);};
document.getElementById('hud-back-btn').onclick=()=>{sfx('click');renderEraScreen();showScreen('era-screen',true);};
document.getElementById('btn-story-next').onclick=()=>nextChapter();
document.getElementById('btn-story-skip').onclick=()=>showGamePicker();
document.getElementById('btn-next-era').onclick=()=>{
  if(curEra.id<ERAS.length){startEra(curEra.id+1);}else{renderEraScreen();showScreen('era-screen',true);}
};
document.getElementById('btn-back-eras').onclick=()=>{renderEraScreen();showScreen('era-screen',true);};
renderEraScreen();
