/* CodeQuest — Game Data: items, gear art, levels */
/* ============================ DATA ============================ */
const RAR = {common:"common", rare:"rare", epic:"epic", legendary:"legendary"};

/* --- gear art (parametric SVG fragments) --- */
function svgWrap(inner, aura){
  return `<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg">
    <circle cx="80" cy="104" r="66" fill="${aura}" opacity="0.14"/>
    <ellipse cx="80" cy="186" rx="40" ry="8" fill="#000" opacity="0.28"/>
    ${inner}</svg>`;
}
const OUTFITS = {
  robe_novice:   {name:"Novice Robe",   type:"outfit", rar:RAR.common,    cost:0,   robe:"#4a4f7a", trim:"#7c84c4", aura:"#7c84c4"},
  tunic_leather: {name:"Leather Tunic", type:"outfit", rar:RAR.common,    cost:45,  robe:"#8a5a2b", trim:"#cf9a55", aura:"#cf9a55"},
  armor_knight:  {name:"Knight Plate",  type:"outfit", rar:RAR.rare,      cost:130, robe:"#98a4c2", trim:"#e6edff", aura:"#bcd0ff"},
  cloak_wizard:  {name:"Arcane Cloak",  type:"outfit", rar:RAR.epic,      cost:210, robe:"#6d33d6", trim:"#c4a3ff", aura:"#8b5cff"},
  mantle_dragon: {name:"Dragon Mantle", type:"outfit", rar:RAR.legendary, cost:420, robe:"#b3232f", trim:"#ffb13d", aura:"#ff6a3d"},
};
const WEAPONS = {
  wand_wood:   {name:"Wooden Wand",   type:"weapon", rar:RAR.common,    cost:0},
  dagger_code: {name:"Code Dagger",   type:"weapon", rar:RAR.common,    cost:60},
  sword_css:   {name:"CSS Greatsword",type:"weapon", rar:RAR.rare,      cost:150},
  staff_flame: {name:"Flame Staff",   type:"weapon", rar:RAR.epic,      cost:230},
  blade_rune:  {name:"Runeblade",     type:"weapon", rar:RAR.legendary, cost:400},
};
const HATS = {
  none:           {name:"Bare Head",      type:"hat", rar:RAR.common,    cost:0},
  cap_apprentice: {name:"Apprentice Cap", type:"hat", rar:RAR.common,    cost:35},
  hat_wizard:     {name:"Wizard Hat",     type:"hat", rar:RAR.rare,      cost:95},
  crown_gold:     {name:"Golden Crown",   type:"hat", rar:RAR.legendary, cost:300},
};
const ALL = Object.assign({}, OUTFITS, WEAPONS, HATS);

function weaponSVG(id){
  switch(id){
    case "dagger_code": return `<rect x="111" y="106" width="6" height="28" rx="2" fill="#cfd6e6"/><polygon points="114,98 120,108 108,108" fill="#aeb7cc"/><rect x="106" y="108" width="16" height="5" rx="2" fill="#6d33d6"/>`;
    case "sword_css":   return `<rect x="111" y="84" width="7" height="56" rx="2" fill="#e6edff"/><rect x="103" y="134" width="23" height="6" rx="2" fill="#8a93ad"/><circle cx="114.5" cy="80" r="5" fill="#34d8ee"/>`;
    case "staff_flame": return `<rect x="112" y="92" width="5" height="52" rx="2" fill="#5a3a22"/><circle cx="114.5" cy="88" r="10" fill="#ff7a3d"/><circle cx="114.5" cy="86" r="5.5" fill="#ffd76b"/>`;
    case "blade_rune":  return `<rect x="111" y="80" width="7" height="60" rx="2" fill="#c4a3ff"/><rect x="102" y="136" width="25" height="6" rx="2" fill="#6d33d6"/><circle cx="114.5" cy="76" r="6" fill="#34d8ee"/><circle cx="114.5" cy="100" r="14" fill="#8b5cff" opacity="0.25"/>`;
    default:            return `<rect x="112" y="94" width="5" height="46" rx="2" fill="#9a6b3a"/><circle cx="114.5" cy="92" r="6.5" fill="#d8b06a"/>`;
  }
}
function hatSVG(id){
  switch(id){
    case "cap_apprentice": return `<path d="M58,54 Q80,32 102,54 Z" fill="#7a5cff"/><rect x="55" y="51" width="50" height="7" rx="3.5" fill="#5b3fd6"/>`;
    case "hat_wizard":     return `<path d="M80,16 L104,56 L56,56 Z" fill="#5b3fd6"/><path d="M80,16 L92,36 L68,36 Z" fill="#7a5cff"/><rect x="51" y="53" width="58" height="8" rx="4" fill="#3d2a9e"/><circle cx="80" cy="30" r="3" fill="#ffd76b"/>`;
    case "crown_gold":     return `<path d="M57,52 L65,38 L73,49 L80,33 L87,49 L95,38 L103,52 Z" fill="#ffd76b" stroke="#d99b1f" stroke-width="1.5"/><rect x="57" y="50" width="46" height="6" rx="2" fill="#f2b33d"/><circle cx="80" cy="40" r="2.6" fill="#ff5d6c"/>`;
    default:               return ``;
  }
}
function avatarSVG(eq){
  const o = OUTFITS[eq.outfit] || OUTFITS.robe_novice;
  const inner = `
    <!-- legs/boots -->
    <rect x="64" y="158" width="13" height="22" rx="5" fill="#2a2542"/>
    <rect x="83" y="158" width="13" height="22" rx="5" fill="#2a2542"/>
    <!-- robe -->
    <path d="M52,96 Q80,82 108,96 L120,170 Q80,184 40,170 Z" fill="${o.robe}"/>
    <!-- trim band -->
    <path d="M44,162 Q80,176 116,162 L118,170 Q80,184 42,170 Z" fill="${o.trim}"/>
    <!-- collar -->
    <path d="M66,92 L80,108 L94,92 Z" fill="${o.trim}"/>
    <!-- arms -->
    <rect x="44" y="100" width="13" height="40" rx="6" fill="${o.robe}"/>
    <rect x="103" y="100" width="13" height="40" rx="6" fill="${o.robe}"/>
    <!-- hands -->
    <circle cx="50.5" cy="142" r="6.5" fill="#f1c9a5"/>
    <circle cx="109.5" cy="142" r="6.5" fill="#f1c9a5"/>
    <!-- head -->
    <circle cx="80" cy="68" r="23" fill="#f1c9a5"/>
    <!-- face -->
    <circle cx="72" cy="67" r="2.6" fill="#3a2b1f"/>
    <circle cx="88" cy="67" r="2.6" fill="#3a2b1f"/>
    <path d="M72,76 Q80,82 88,76" stroke="#3a2b1f" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${weaponSVG(eq.weapon)}
    ${hatSVG(eq.hat)}
  `;
  return svgWrap(inner, o.aura);
}

/* --- iframe base styling shared by every preview --- */
const BASE = `
*{box-sizing:border-box} html,body{margin:0;height:100%}
body{font-family:Georgia,'Times New Roman',serif;color:#ece9ff;background:#16142e;display:grid;place-items:center;padding:14px}
.parchment{background:#efe4c8;color:#2a2747;padding:20px 24px;border-radius:14px;max-width:92%;box-shadow:0 12px 30px rgba(0,0,0,.45);font-family:Georgia,serif}
.parchment h1{margin:.15em 0;font-size:28px;color:#3a2766}
.parchment h2{margin:.15em 0;font-size:22px}
.parchment ul{padding-left:22px;margin:.4em 0}.parchment li{margin:5px 0}
.parchment a{color:#6d33d6;font-weight:bold}
.parchment strong{color:#b3232f}.parchment em{color:#1f7a86}
.torch,.shield,.giant{display:grid;place-items:center}
.torch{width:120px;height:120px;border-radius:18px;font-size:54px;background:#2a2747}
.shield{width:120px;height:120px;font-size:54px;background:#3a2f1a;color:#ffd76b}
.giant{width:60px;height:96px;font-size:42px;background:#2a2747;border-radius:10px;color:#cfc8f0}
.scroll{background:#efe4c8;color:#2a2747;padding:18px 22px;border-radius:10px;max-width:80%;font-size:18px;line-height:1.5}
#arena{position:relative;width:300px;height:200px;border:2px dashed rgba(139,92,255,.5);border-radius:16px;background:radial-gradient(circle at 50% 120%, rgba(139,92,255,.16), transparent 60%);display:flex}
.hero{font-size:46px;line-height:1;z-index:2}
.orb{font-size:40px;line-height:1;z-index:2}
.ghost{position:absolute;font-size:46px;opacity:.32;filter:grayscale(.5)}
`;

/* --- helpers for checks --- */
const num = s => (String(s).match(/[\d.]+/g)||[]).map(Number);
const ok = m => ({pass:true, msg:m||"The spell holds true!"});
const no = m => ({pass:false, msg:m});

/* ============================ LEVELS ============================ */
const LEVELS = [
 // ---- ACT I — The Markup Caves (HTML) ----
 { id:"l1", act:"Act I — The Markup Caves", lang:"html",
   title:"Awaken the Hero",
   story:"In the silent caves, a sleeping hero waits to be named in the ancient runes of markup.",
   task:"Inside the parchment, add a level-1 heading using <code>&lt;h1&gt;</code>. Any words of power will do.",
   sceneBefore:`<div class="parchment">`, sceneAfter:`</div>`,
   starter:`<h1>Your title here</h1>`,
   hint:"A heading looks like: <h1>The Awakening</h1>",
   solution:`<h1>The Hero Awakens</h1>`,
   reward:{coins:20, xp:40},
   check:(d)=>{const h=d.querySelector("h1"); return (h && h.textContent.trim()) ? ok("The hero stirs and rises!") : no("No <h1> found inside the parchment — inscribe a heading.");}},

 { id:"l2", act:"Act I — The Markup Caves", lang:"html",
   title:"Three Healing Potions",
   story:"The apothecary demands a proper list of remedies before she'll open the gate.",
   task:"Create an unordered list <code>&lt;ul&gt;</code> containing exactly <b>three</b> <code>&lt;li&gt;</code> potion items.",
   sceneBefore:`<div class="parchment"><h2>Potion Satchel</h2>`, sceneAfter:`</div>`,
   starter:`<ul>\n  <li>Health Potion</li>\n  \n</ul>`,
   hint:"Each potion is its own <li>…</li> inside one <ul>…</ul>.",
   solution:`<ul>\n  <li>Health Potion</li>\n  <li>Mana Elixir</li>\n  <li>Antidote</li>\n</ul>`,
   reward:{coins:25, xp:40, loot:"cap_apprentice"},
   check:(d)=>{const n=d.querySelectorAll("ul li").length; return n>=3 ? ok("Three potions, neatly bottled!") : no("Found "+n+" list items — the satchel needs three.");}},

 { id:"l3", act:"Act I — The Markup Caves", lang:"html",
   title:"The Hidden Portal",
   story:"A shimmering doorway needs a link before it will lead anywhere.",
   task:"Add an anchor <code>&lt;a&gt;</code> with an <code>href</code> attribute (any destination).",
   sceneBefore:`<div class="parchment"><h2>Portal Chamber</h2><p>Step through:</p>`, sceneAfter:`</div>`,
   starter:`<a href="">Enter the Portal</a>`,
   hint:`Give the link a destination: <a href="https://realm.dev">Enter</a>`,
   solution:`<a href="https://realm.dev">Enter the Portal</a>`,
   reward:{coins:25, xp:40},
   check:(d)=>{const a=d.querySelector("a"); return (a && a.getAttribute("href")) ? ok("The portal blazes open!") : no("The portal needs an <a> with a real href.");}},

 { id:"l4", act:"Act I — The Markup Caves", lang:"html",
   title:"Runes of Emphasis",
   story:"Two magic words must be marked — one bold and burning, one slanted and sly.",
   task:"Write a paragraph that contains a <code>&lt;strong&gt;</code> word AND an <code>&lt;em&gt;</code> word.",
   sceneBefore:`<div class="parchment"><h2>The Incantation</h2>`, sceneAfter:`</div>`,
   starter:`<p>Speak the <strong>fire</strong> and the <em>shadow</em>.</p>`,
   hint:"<strong> makes text bold; <em> makes it italic. Use both in one <p>.",
   solution:`<p>Speak the <strong>fire</strong> and the <em>shadow</em>.</p>`,
   reward:{coins:30, xp:50, loot:"dagger_code"},
   check:(d)=>{return (d.querySelector("strong") && d.querySelector("em")) ? ok("Both runes flare to life!") : no("You need both a <strong> and an <em> element.");}},

 // ---- ACT II — The Color Crypts (CSS basics) ----
 { id:"l5", act:"Act II — The Color Crypts", lang:"css",
   title:"Ignite the Torch",
   story:"The crypt is pitch black. A torch hangs cold on the wall, begging for flame.",
   task:"Set the torch's <code>background</code> to <b>red</b> so its fire roars to life.",
   scene:`<div class="torch">🔥</div>`, scaffoldCSS:``,
   starter:`.torch {\n  \n}`,
   hint:"Inside .torch add:  background: red;",
   solution:`.torch {\n  background: red;\n}`,
   reward:{coins:25, xp:45},
   check:(d,w)=>{const e=d.querySelector(".torch"); if(!e) return no("The torch vanished!"); const c=num(w.getComputedStyle(e).backgroundColor); return (c[0]>170&&c[1]<100&&c[2]<100) ? ok("The torch blazes crimson!") : no("Still cold — make the background red.");}},

 { id:"l6", act:"Act II — The Color Crypts", lang:"css",
   title:"Forge the Round Shield",
   story:"A flat slab of metal must become a true round shield to deflect the crypt's darts.",
   task:"Give <code>.shield</code> a visible <code>border</code> and round it fully with <code>border-radius: 50%</code>.",
   scene:`<div class="shield">🛡️</div>`, scaffoldCSS:``,
   starter:`.shield {\n  \n}`,
   hint:"Try:  border: 6px solid #ffd76b;  border-radius: 50%;",
   solution:`.shield {\n  border: 6px solid #ffd76b;\n  border-radius: 50%;\n}`,
   reward:{coins:30, xp:50},
   check:(d,w)=>{const e=d.querySelector(".shield"); if(!e) return no("No shield."); const s=w.getComputedStyle(e); const bw=parseFloat(s.borderTopWidth)||0; const r=parseFloat(s.borderTopLeftRadius)||0; const round=r>=e.offsetWidth/2*0.7; if(bw<=0) return no("Add a border to forge the rim."); return round ? ok("A gleaming round shield!") : no("Border set — now round it with border-radius: 50%.");}},

 { id:"l7", act:"Act II — The Color Crypts", lang:"css",
   title:"Grow the Stone Giant",
   story:"A tiny golem guards the bridge — but it must grow wide to block the foe.",
   task:"Set the giant's <code>width</code> to <b>200px</b>.",
   scene:`<div class="giant">🗿</div>`, scaffoldCSS:``,
   starter:`.giant {\n  \n}`,
   hint:"Inside .giant add:  width: 200px;",
   solution:`.giant {\n  width: 200px;\n}`,
   reward:{coins:25, xp:45},
   check:(d)=>{const e=d.querySelector(".giant"); if(!e) return no("No giant."); const wpx=e.offsetWidth; return (wpx>=185&&wpx<=240) ? ok("The giant swells to block the bridge!") : no("Width is "+wpx+"px — set it to 200px.");}},

 { id:"l8", act:"Act II — The Color Crypts", lang:"css",
   title:"Center the Sacred Scroll",
   story:"The scroll of prophecy reads crooked. Align its words to be read aloud.",
   task:"Center the scroll's text with <code>text-align: center</code>.",
   scene:`<p class="scroll">Only the centered mind may pass the Cascade.</p>`, scaffoldCSS:``,
   starter:`.scroll {\n  \n}`,
   hint:"Inside .scroll add:  text-align: center;",
   solution:`.scroll {\n  text-align: center;\n}`,
   reward:{coins:30, xp:50, loot:"cloak_wizard"},
   check:(d,w)=>{const e=d.querySelector(".scroll"); if(!e) return no("No scroll."); return (w.getComputedStyle(e).textAlign==="center") ? ok("The prophecy reads true!") : no("The words are still crooked — center them.");}},

 // ---- ACT III — The Flex Dungeon (Flexbox) ----
 { id:"l9", act:"Act III — The Flex Dungeon", lang:"css",
   title:"Lead the Hero East",
   story:"A gem glows at the dungeon's far-east wall. Guide your hero across with the flow of flex.",
   task:"On <code>#arena</code> (already <code>display:flex</code>), add <code>justify-content: flex-end</code> to send the hero right onto the gem.",
   scene:`<div id="arena"><div class="ghost">💎</div><div class="hero">🧙</div></div>`,
   scaffoldCSS:`#arena{align-items:center} .ghost{right:18px;top:50%;transform:translateY(-50%)}`,
   starter:`#arena {\n  display: flex;\n  \n}`,
   hint:"justify-content controls the main (horizontal) axis. Try flex-end.",
   solution:`#arena {\n  display: flex;\n  justify-content: flex-end;\n}`,
   reward:{coins:35, xp:60},
   check:(d,w)=>{const e=d.querySelector("#arena"); const s=w.getComputedStyle(e); if(s.display!=="flex") return no("Keep #arena as display: flex."); return /end|right/.test(s.justifyContent) ? ok("The hero claims the gem!") : no("Use justify-content: flex-end to move east.");}},

 { id:"l10", act:"Act III — The Flex Dungeon", lang:"css",
   title:"Descend to the Vault",
   story:"A key rests on the dungeon floor. Drop the hero down to claim it.",
   task:"Add <code>align-items: flex-end</code> to <code>#arena</code> to push the hero to the bottom.",
   scene:`<div id="arena"><div class="ghost">🗝️</div><div class="hero">🧙</div></div>`,
   scaffoldCSS:`#arena{justify-content:center} .ghost{bottom:8px;left:50%;transform:translateX(-50%)}`,
   starter:`#arena {\n  display: flex;\n  \n}`,
   hint:"align-items controls the cross (vertical) axis. Try flex-end.",
   solution:`#arena {\n  display: flex;\n  align-items: flex-end;\n}`,
   reward:{coins:35, xp:60},
   check:(d,w)=>{const e=d.querySelector("#arena"); const s=w.getComputedStyle(e); if(s.display!=="flex") return no("Keep #arena as display: flex."); return /end|bottom/.test(s.alignItems) ? ok("The hero grasps the key!") : no("Use align-items: flex-end to descend.");}},

 { id:"l11", act:"Act III — The Flex Dungeon", lang:"css",
   title:"Gather at the Altar",
   story:"The crystal altar stands dead-center. Bring the hero to its heart.",
   task:"Center the hero horizontally with <code>justify-content: center</code>.",
   scene:`<div id="arena"><div class="ghost">🔮</div><div class="hero">🧙</div></div>`,
   scaffoldCSS:`#arena{align-items:center} .ghost{left:50%;top:50%;transform:translate(-50%,-50%)}`,
   starter:`#arena {\n  display: flex;\n  \n}`,
   hint:"justify-content: center places the item in the middle of the row.",
   solution:`#arena {\n  display: flex;\n  justify-content: center;\n}`,
   reward:{coins:35, xp:60, loot:"hat_wizard"},
   check:(d,w)=>{const e=d.querySelector("#arena"); const s=w.getComputedStyle(e); if(s.display!=="flex") return no("Keep #arena as display: flex."); return s.justifyContent==="center" ? ok("The hero communes with the altar!") : no("Use justify-content: center.");}},

 { id:"l12", act:"Act III — The Flex Dungeon", lang:"css",
   title:"⚔️ The Final Gate",
   story:"The Gate of the Cascade opens only when hero and orb stand stacked at the very center. Master all three flex powers at once.",
   task:"On <code>#arena</code>: set <code>flex-direction: column</code>, <code>justify-content: center</code>, and <code>align-items: center</code> to align hero above the orb in the middle.",
   scene:`<div id="arena"><div class="ghost">🌀</div><div class="hero">🧙</div><div class="orb">🔮</div></div>`,
   scaffoldCSS:`.ghost{left:50%;top:50%;transform:translate(-50%,-50%)}`,
   starter:`#arena {\n  display: flex;\n  \n  \n  \n}`,
   hint:"Stack vertically with flex-direction: column, then center on BOTH axes.",
   solution:`#arena {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  align-items: center;\n}`,
   reward:{coins:120, xp:120, loot:["mantle_dragon","blade_rune","crown_gold"], boss:true},
   check:(d,w)=>{const e=d.querySelector("#arena"); const s=w.getComputedStyle(e); if(s.display!=="flex") return no("Keep #arena as display: flex."); if(s.flexDirection!=="column") return no("Stack them with flex-direction: column."); if(s.justifyContent!=="center") return no("Add justify-content: center."); if(s.alignItems!=="center") return no("Add align-items: center."); return ok("THE GATE OF THE CASCADE OPENS!");}},
];
