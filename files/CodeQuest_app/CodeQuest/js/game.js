/* CodeQuest — Engine: state, rendering, economy, UI */
/* ============================ STATE ============================ */
const DEFAULT = {
  name:"Hero", idx:0, xp:0, coins:50,
  boosters:{hint:3, reveal:1, double:1},
  unlocked:["robe_novice","wand_wood","none"],
  equipped:{outfit:"robe_novice", weapon:"wand_wood", hat:"none"},
  solved:[], code:{}, doubleArmed:false
};
let S = load();

function load(){
  try{ const r=localStorage.getItem("codequest_v1"); if(r){const p=JSON.parse(r); return Object.assign(JSON.parse(JSON.stringify(DEFAULT)), p);} }catch(e){}
  return JSON.parse(JSON.stringify(DEFAULT));
}
function save(){ try{ localStorage.setItem("codequest_v1", JSON.stringify(S)); }catch(e){} }

const levelOf = xp => Math.floor(xp/100)+1;
const titleOf = lv => lv>=10?"Archmage": lv>=7?"Sorcerer": lv>=4?"Mage":"Apprentice";

/* ============================ DOM ============================ */
const $ = s => document.querySelector(s);
const preview = $("#preview"), code = $("#code");
let pendingCheck=false;

/* ============================ RENDER ============================ */
function renderHUD(){
  const lv = levelOf(S.xp), into = S.xp%100;
  $("#heroLevel").textContent = `Lv ${lv} — ${titleOf(lv)}`;
  $("#xpText").textContent = `${into} / 100 XP`;
  $("#xpFill").style.width = into+"%";
  $("#coins").textContent = S.coins;
  $("#bHint").textContent = S.boosters.hint;
  $("#bReveal").textContent = S.boosters.reveal;
}
function renderAvatar(){
  const html = avatarSVG(S.equipped);
  $("#avatar").innerHTML = html; $("#invAvatar").innerHTML = html;
  $("#heroName").textContent = S.name; $("#invName").textContent = S.name;
  $("#heroGear").innerHTML =
    `🧥 <span>${OUTFITS[S.equipped.outfit].name}</span><br>`+
    `⚔️ <span>${WEAPONS[S.equipped.weapon].name}</span><br>`+
    `👑 <span>${HATS[S.equipped.hat].name}</span>`;
}
function renderQuest(){
  const L = LEVELS[S.idx];
  $("#actTag").textContent = L.act.split("—")[0].trim();
  $("#qLvlNo").textContent = `Quest ${S.idx+1} / ${LEVELS.length}`;
  $("#qTitle").textContent = L.title;
  $("#qStory").textContent = L.story;
  $("#qTask").innerHTML = L.task;
  $("#langTag").textContent = L.lang.toUpperCase();
  // rewards
  let chips = `<span class="chip">🪙 <b>${L.reward.coins}</b></span><span class="chip">✦ ${L.reward.xp} XP</span>`;
  const loot = L.reward.loot ? (Array.isArray(L.reward.loot)?L.reward.loot:[L.reward.loot]) : [];
  loot.forEach(id=> chips += `<span class="chip">🎁 ${ALL[id].name}</span>`);
  if(S.solved.includes(L.id)) chips += `<span class="chip" style="color:var(--green)">✓ Cleared</span>`;
  $("#qReward").innerHTML = chips;
  // hint reset
  $("#hintBox").classList.remove("show"); $("#hintBox").innerHTML="";
  // editor (restore saved work or starter)
  code.value = (S.code[L.id] !== undefined) ? S.code[L.id] : L.starter;
  $("#verdict").className="verdict"; $("#verdict").textContent = S.solved.includes(L.id) ? "Quest cleared — replay freely or sail onward." : "Write your spell, then cast it.";
  liveRender();
  renderAvatar();
}
function renderAll(){ renderHUD(); renderQuest(); save(); }

/* ============================ PREVIEW + CHECK ============================ */
function buildDoc(L, src){
  let css = BASE + "\n" + (L.scaffoldCSS||"");
  let body;
  if(L.lang==="css"){ css += "\n" + src; body = (L.scene||"") + (L.sceneGhost||""); }
  else { body = (L.sceneBefore||"") + src + (L.sceneAfter||""); }
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
}
let liveT;
function liveRender(){ clearTimeout(liveT); liveT=setTimeout(()=>{ preview.srcdoc = buildDoc(LEVELS[S.idx], code.value); }, 180); }
function castSpell(){ pendingCheck=true; preview.srcdoc = buildDoc(LEVELS[S.idx], code.value); }

preview.addEventListener("load", ()=>{
  if(!pendingCheck) return; pendingCheck=false;
  const L=LEVELS[S.idx]; let res;
  try{ res = L.check(preview.contentDocument, preview.contentWindow); }
  catch(e){ res = no("The rune fizzled — check your code for errors."); }
  const v=$("#verdict");
  if(res.pass){ v.className="verdict ok"; v.textContent="✓ "+res.msg; onSolve(L); }
  else{ v.className="verdict no"; v.textContent="✗ "+res.msg; $(".play").classList.add("shake"); setTimeout(()=>$(".play").classList.remove("shake"),420); }
});

/* ============================ ECONOMY ============================ */
function onSolve(L){
  const first = !S.solved.includes(L.id);
  if(!first){ toast("Already cleared — no loot, but well cast! ✨"); return; }
  S.solved.push(L.id);
  let coins=L.reward.coins, xp=L.reward.xp;
  if(S.doubleArmed){ coins*=2; S.doubleArmed=false; toast("💰 Double Coins consumed!","gold"); }
  const beforeLv=levelOf(S.xp);
  S.coins+=coins; S.xp+=xp;
  burstConfetti(L.reward.boss?160:70);
  toast(`+${coins} 🪙   +${xp} ✦`, "good");
  // loot
  const loot = L.reward.loot ? (Array.isArray(L.reward.loot)?L.reward.loot:[L.reward.loot]) : [];
  const got = loot.filter(id=>!S.unlocked.includes(id));
  got.forEach(id=>S.unlocked.push(id));
  // level up
  const afterLv=levelOf(S.xp);
  renderHUD(); renderQuest(); save();
  // queue popups
  if(L.reward.boss){ popupVictory(got); }
  else if(got.length){ popupLoot(got); }
  if(afterLv>beforeLv){ for(let lv=beforeLv+1; lv<=afterLv; lv++){ S.coins+=30; S.boosters.hint+=1; } renderHUD(); save(); setTimeout(()=>popupLevelUp(afterLv), got.length||L.reward.boss?700:0); }
}

/* ============================ POPUPS ============================ */
function showPop(html){ $("#popInner").innerHTML=html; $("#popModal").classList.add("show"); }
function popupLoot(ids){
  const it=ALL[ids[0]];
  showPop(`<div class="burst">✦ Loot Found ✦</div><h3>${it.name}</h3>
    <div class="lootic">${gearIcon(ids[0])}</div>
    <p>A <b class="rar ${it.rar}">${it.rar}</b> ${it.type} joins your armory.${ids.length>1?` <br>(+${ids.length-1} more!)`:""}</p>
    <div style="margin-top:16px;display:flex;gap:10px;justify-content:center">
      <button class="btn" onclick="closePop()">Stash it</button>
      <button class="cast" onclick="equipNow('${ids[0]}');closePop()">Equip now</button></div>`);
}
function popupLevelUp(lv){
  showPop(`<div class="burst">⚡ Level Up ⚡</div><h3>Level ${lv} — ${titleOf(lv)}</h3>
    <p>Your power grows. <br>Bonus: <b>+30 🪙</b> and <b>+1 📜 Hint Scroll</b>.</p>
    <div style="margin-top:16px"><button class="cast" onclick="closePop()">Onward!</button></div>`);
}
function popupVictory(got){
  showPop(`<div class="burst">👑 Realm Restored 👑</div><h3>The Cascade is Saved!</h3>
    <p>You sealed the Gate and vanquished Chaos Markup. The legendary <b>Dragon Mantle</b>, <b>Runeblade</b> and <b>Golden Crown</b> are yours.</p>
    <div class="lootic">${avatarSVG({outfit:"mantle_dragon",weapon:"blade_rune",hat:"crown_gold"})}</div>
    <p style="color:var(--gold)">More acts await in future updates — CSS Grid, animations &amp; JavaScript sorcery.</p>
    <div style="margin-top:14px;display:flex;gap:10px;justify-content:center">
      <button class="btn" onclick="closePop()">Bask in glory</button>
      <button class="cast" onclick="equipFull();closePop()">Don the legendary set</button></div>`);
}
function closePop(){ $("#popModal").classList.remove("show"); }
function equipNow(id){ const it=ALL[id]; S.equipped[it.type]=id; renderAvatar(); save(); toast(`Equipped ${it.name}!`,"good"); }
function equipFull(){ S.equipped={outfit:"mantle_dragon",weapon:"blade_rune",hat:"crown_gold"}; renderAvatar(); save(); toast("Legendary set equipped! 🐉"); }
function gearIcon(id){ const it=ALL[id]; if(it.type==="weapon") return svgWrap(weaponSVG(id),"#8b5cff"); if(it.type==="hat") return svgWrap(`<circle cx="80" cy="70" r="20" fill="#f1c9a5"/>`+hatSVG(id),"#8b5cff"); return avatarSVG({outfit:id,weapon:"wand_wood",hat:"none"}); }

/* ============================ INVENTORY / SHOP ============================ */
let invFilter="outfit", shopFilter="outfit";
function openInv(){ renderInv(); $("#invModal").classList.add("show"); }
function renderInv(){
  $("#invSeg").innerHTML = seg(["outfit","weapon","hat"], invFilter, "invFilter");
  const pool = invFilter==="outfit"?OUTFITS: invFilter==="weapon"?WEAPONS:HATS;
  let h="";
  Object.keys(pool).forEach(id=>{
    if(!S.unlocked.includes(id)) return;
    const it=pool[id], eqd = S.equipped[it.type]===id;
    h+=`<div class="item ${eqd?'equipped':''}">
      ${eqd?'<span class="badge" style="color:var(--cyan)">Worn</span>':''}
      <div class="ic">${gearIcon(id)}</div>
      <div class="nm">${it.name}</div><div class="rar ${it.rar}">${it.rar}</div>
      <div class="act"><button class="btn mini" onclick="equipFromInv('${id}')">${eqd?'Equipped':'Equip'}</button></div></div>`;
  });
  if(!h) h=`<p style="color:var(--muted)">No ${invFilter}s unlocked yet. Win quests or visit the merchant.</p>`;
  $("#invGrid").innerHTML=h;
  renderAvatar();
}
function equipFromInv(id){ const it=ALL[id]; S.equipped[it.type]=id; save(); renderInv(); toast(`Equipped ${it.name}!`,"good"); }

function openShop(){ renderShop(); $("#shopModal").classList.add("show"); }
function renderShop(){
  $("#shopSeg").innerHTML = seg(["outfit","weapon","hat","boosters"], shopFilter, "shopFilter");
  let h="";
  if(shopFilter==="boosters"){
    const B=[["hint","📜","Hint Scroll",25,"Reveals the quest hint."],["reveal","🔮","Reveal Rune",60,"Shows the full solution."],["double","💰","Double Coins",40,"Doubles coins on your next clear."]];
    B.forEach(([k,ic,nm,cost,desc])=>{
      h+=`<div class="item"><div class="ic" style="font-size:42px;display:grid;place-items:center">${ic}</div>
      <div class="nm">${nm}</div><div class="rar common">owned: ${S.boosters[k]}</div>
      <div style="font-size:11px;color:var(--muted);margin:6px 0">${desc}</div>
      <div class="act"><button class="btn mini gold" onclick="buyBooster('${k}',${cost})">🪙 ${cost}</button></div></div>`;
    });
  } else {
    const pool = shopFilter==="outfit"?OUTFITS: shopFilter==="weapon"?WEAPONS:HATS;
    Object.keys(pool).forEach(id=>{
      const it=pool[id]; if(it.cost===0) return;
      const owned=S.unlocked.includes(id);
      h+=`<div class="item">${owned?'<span class="badge" style="color:var(--green)">Owned</span>':''}
        <div class="ic">${gearIcon(id)}</div>
        <div class="nm">${it.name}</div><div class="rar ${it.rar}">${it.rar}</div>
        <div class="act"><button class="btn mini ${owned?'':'gold'}" ${owned?'disabled style="opacity:.5"':''} onclick="buyItem('${id}',${it.cost})">${owned?'Owned':'🪙 '+it.cost}</button></div></div>`;
    });
  }
  $("#shopGrid").innerHTML=h;
}
function buyItem(id,cost){ if(S.coins<cost){ toast("Not enough coins, traveler."); return;} S.coins-=cost; S.unlocked.push(id); renderHUD(); renderShop(); save(); toast(`Purchased ${ALL[id].name}!`,"gold"); }
function buyBooster(k,cost){ if(S.coins<cost){ toast("Not enough coins."); return;} S.coins-=cost; S.boosters[k]++; renderHUD(); renderShop(); save(); toast("Booster acquired!","gold"); }

function seg(keys,active,fn){ return keys.map(k=>`<button class="btn ${k===active?'active':''}" onclick="${fn}='${k}';${fn==='invFilter'?'renderInv':'renderShop'}()">${k[0].toUpperCase()+k.slice(1)}</button>`).join(""); }

/* ============================ MAP ============================ */
function openMap(){
  const acts={}; LEVELS.forEach((L,i)=>{ (acts[L.act]=acts[L.act]||[]).push({L,i}); });
  let h="";
  Object.keys(acts).forEach(act=>{
    h+=`<div class="act"><h4>${act}</h4><div class="nodes">`;
    acts[act].forEach(({L,i})=>{
      const cleared=S.solved.includes(L.id), current=i===S.idx, locked=i>0 && !S.solved.includes(LEVELS[i-1].id) && !cleared && !current;
      h+=`<div class="node ${cleared?'':''} ${current?'current':''} ${locked?'locked':''}" onclick="${locked?'':`goto(${i})`}">
        <span class="st">${cleared?'✅':current?'⚔️':locked?'🔒':'•'}</span>
        <div class="n">Quest ${i+1}</div><div class="t">${L.title}</div></div>`;
    });
    h+=`</div></div>`;
  });
  $("#mapActs").innerHTML=h; $("#mapModal").classList.add("show");
}
function goto(i){ S.idx=i; closeAll(); renderAll(); }

/* ============================ FX ============================ */
function toast(msg,cls=""){ const t=document.createElement("div"); t.className="toast "+cls; t.textContent=msg; $("#toasts").appendChild(t); setTimeout(()=>t.remove(),2600); }
function burstConfetti(n){ const C=$("#confetti"); const cols=["#8b5cff","#34d8ee","#ffd76b","#56d364","#ff5d6c"]; for(let i=0;i<n;i++){ const d=document.createElement("div"); d.className="cf"; d.style.left=Math.random()*100+"vw"; d.style.background=cols[i%cols.length]; d.style.animationDuration=(1.6+Math.random()*1.4)+"s"; d.style.animationDelay=(Math.random()*0.3)+"s"; d.style.transform=`rotate(${Math.random()*360}deg)`; C.appendChild(d); setTimeout(()=>d.remove(),3400);} }

/* ============================ EVENTS ============================ */
$("#castBtn").onclick = castSpell;
$("#resetBtn").onclick = ()=>{ code.value = LEVELS[S.idx].starter; S.code[LEVELS[S.idx].id]=code.value; liveRender(); save(); };
$("#hintBtn").onclick = ()=>{ const L=LEVELS[S.idx]; const box=$("#hintBox");
  if(box.classList.contains("show")) return;
  if(S.boosters.hint<=0){ toast("No Hint Scrolls left — buy more in the Shop."); return; }
  S.boosters.hint--; box.innerHTML="📜 "+L.hint; box.classList.add("show"); renderHUD(); save(); };
$("#revealBtn").onclick = ()=>{ const L=LEVELS[S.idx];
  if(S.boosters.reveal<=0){ toast("No Reveal Runes left — buy more in the Shop."); return; }
  S.boosters.reveal--; code.value=L.solution; S.code[L.id]=code.value; liveRender(); renderHUD(); save(); toast("Solution revealed — now cast it! 🔮"); };
code.addEventListener("input", ()=>{ S.code[LEVELS[S.idx].id]=code.value; liveRender(); });
code.addEventListener("keydown", e=>{ if(e.key==="Tab"){ e.preventDefault(); const s=code.selectionStart, en=code.selectionEnd; code.value=code.value.slice(0,s)+"  "+code.value.slice(en); code.selectionStart=code.selectionEnd=s+2; } });
$("#mapBtn").onclick=openMap; $("#invBtn").onclick=openInv; $("#shopBtn").onclick=openShop;
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeAll);
document.querySelectorAll(".overlay").forEach(o=>o.addEventListener("click",e=>{ if(e.target===o && o.id!=="intro") o.classList.remove("show"); }));
function closeAll(){ document.querySelectorAll(".overlay").forEach(o=>{ if(o.id!=="intro") o.classList.remove("show"); }); }

$("#beginBtn").onclick = ()=>{ const n=$("#nameInput").value.trim(); if(n) S.name=n.slice(0,14); $("#intro").classList.remove("show"); save(); renderAll(); };
$("#nameInput").addEventListener("keydown",e=>{ if(e.key==="Enter") $("#beginBtn").click(); });

/* ============================ BOOT ============================ */
$("#nameInput").value = S.name==="Hero"?"":S.name;
if(S.solved.length>0 || S.idx>0){ $("#intro").classList.remove("show"); } // returning player skips intro
renderAll();
