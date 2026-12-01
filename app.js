const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }
const $ = id => document.getElementById(id);
const cases = [
  {id:"blue",name:"Синий кейс",price:100,icon:"📦",pool:["MP9 | Sand Scale","P250 | Ripple","UMP-45 | Arctic Wolf","FAMAS | Cyanospatter"]},
  {id:"purple",name:"Фиолетовый кейс",price:250,icon:"🟪",pool:["AWP | Phobos","M4A1-S | Decimator","AK-47 | Slate","USP-S | Purple DDPAT"]},
  {id:"red",name:"Красный кейс",price:500,icon:"🟥",pool:["AK-47 | Neon Rider","USP-S | Kill Confirmed","M4A4 | The Emperor","AWP | Wildfire"]},
  {id:"elite",name:"Элитный кейс",price:900,icon:"👑",pool:["★ Karambit | Doppler","★ Butterfly Knife | Fade","★ Gloves | Crimson Web","★ M9 Bayonet | Marble Fade"]}
];
const catalog = [
  {name:"MP9 | Sand Scale",rarity:"Обычный",tier:0,value:35,emoji:"🔫"},
  {name:"P250 | Ripple",rarity:"Обычный",tier:0,value:45,emoji:"🔫"},
  {name:"UMP-45 | Arctic Wolf",rarity:"Редкий",tier:1,value:90,emoji:"🔫"},
  {name:"FAMAS | Cyanospatter",rarity:"Редкий",tier:1,value:110,emoji:"🔫"},
  {name:"AWP | Phobos",rarity:"Редкий",tier:1,value:160,emoji:"🎯"},
  {name:"M4A1-S | Decimator",rarity:"Эпический",tier:2,value:280,emoji:"🔫"},
  {name:"AK-47 | Slate",rarity:"Эпический",tier:2,value:320,emoji:"🔫"},
  {name:"USP-S | Purple DDPAT",rarity:"Эпический",tier:2,value:350,emoji:"🔫"},
  {name:"AK-47 | Neon Rider",rarity:"Легендарный",tier:3,value:750,emoji:"🌈"},
  {name:"USP-S | Kill Confirmed",rarity:"Легендарный",tier:3,value:820,emoji:"🔫"},
  {name:"M4A4 | The Emperor",rarity:"Легендарный",tier:3,value:900,emoji:"👑"},
  {name:"AWP | Wildfire",rarity:"Легендарный",tier:3,value:950,emoji:"🔥"},
  {name:"★ Karambit | Doppler",rarity:"Особый",tier:4,value:1800,emoji:"🔪"},
  {name:"★ Butterfly Knife | Fade",rarity:"Особый",tier:4,value:2200,emoji:"🗡️"},
  {name:"★ Gloves | Crimson Web",rarity:"Особый",tier:4,value:1600,emoji:"🧤"},
  {name:"★ M9 Bayonet | Marble Fade",rarity:"Особый",tier:4,value:2400,emoji:"🗡️"}
];
const rarityClass = item => item.tier>=3?"legendary":item.tier===2?"epic":item.tier===1?"rare":"common";
let state = JSON.parse(localStorage.getItem("cs2upgrade-state")||"null") || {balance:1000,inventory:[],lastBonus:null};
let selectedCase = cases[0];
let opening = false;
function save(){localStorage.setItem("cs2upgrade-state",JSON.stringify(state));render();}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function render(){
  $("balance").textContent=state.balance.toLocaleString("ru-RU");
  $("inventory-count").textContent=`${state.inventory.length} предметов`;
  $("rating-score").textContent=`${state.balance.toLocaleString("ru-RU")} TP`;
  $("rating-name").textContent=$("player-name").textContent;
  $("case-grid").innerHTML=cases.map(c=>`<article class="case-card ${selectedCase.id===c.id?"selected":""}"><div class="case-art">${c.icon}</div><h3>${c.name}</h3><p>${c.price} TPoint</p><button data-case="${c.id}">Выбрать кейс</button></article>`).join("");
  $("inventory-grid").innerHTML=state.inventory.length?state.inventory.map((it,i)=>`<article class="skin-card"><div class="skin-icon">${it.emoji}</div><h3>${it.name}</h3><p class="rarity ${rarityClass(it)}">${it.rarity}</p><p>${it.value} TPoint</p><button data-sell="${i}">Продать за ${Math.max(1,it.value)} TP</button></article>`).join(""):`<p class="hint">Инвентарь пока пуст. Открой первый кейс!</p>`;
  const counts={};state.inventory.forEach(it=>counts[it.name]=(counts[it.name]||0)+1);
  const choices=state.inventory.filter(it=>counts[it.name]>=2);
  $("upgrade-select").innerHTML=choices.length?choices.map(it=>`<option value="${it.name}">${it.name} (2 шт.)</option>`).filter((v,i,a)=>a.indexOf(v)===i).join(""):`<option value="">Нет двух одинаковых скинов</option>`;
  $("upgrade-btn").disabled=!choices.length||state.balance<100;
  $("open-case").textContent=`Открыть за ${selectedCase.price} TPoint`;
  $("open-case").disabled=opening||state.balance<selectedCase.price;
}
function itemByName(name){return catalog.find(x=>x.name===name)||{name,rarity:"Редкий",tier:1,value:100,emoji:"🔫"};}
function showRoulette(){const track=$("roulette-track");track.innerHTML=Array.from({length:9},(_,i)=>{const n=selectedCase.pool[i%selectedCase.pool.length];const it=itemByName(n);return `<div class="roulette-item"><span class="weapon">${it.emoji}</span><b>${it.name}</b><small class="rarity ${rarityClass(it)}">${it.rarity}</small></div>`}).join("");}
function rarityRoll(c){
  const r=Math.random();
  let idx;
  if(c.id==="blue") idx=r<.72?0:r<.96?1:2;
  else if(c.id==="purple") idx=r<.5?0:r<.85?1:2;
  else if(c.id==="red") idx=r<.25?1:r<.75?2:3;
  else idx=r<.35?2:r<.8?3:4;
  const pool=c.pool.map(itemByName).filter(x=>x.tier===idx);
  return pool[Math.floor(Math.random()*pool.length)] || itemByName(c.pool[Math.floor(Math.random()*c.pool.length)]);
}
function openCase(){
  if(opening||state.balance<selectedCase.price)return;
  opening=true;state.balance-=selectedCase.price;save();
  const prize=rarityRoll(selectedCase), track=$("roulette-track");
  const items=Array.from({length:18},(_,i)=>i===15?prize:itemByName(selectedCase.pool[i%selectedCase.pool.length]));
  track.innerHTML=items.map(it=>`<div class="roulette-item"><span class="weapon">${it.emoji}</span><b>${it.name}</b><small class="rarity ${rarityClass(it)}">${it.rarity}</small></div>`).join("");
  track.style.transition="none";track.style.transform="translateX(0)";
  requestAnimationFrame(()=>requestAnimationFrame(()=>{track.style.transition="transform 2.8s cubic-bezier(.08,.72,.12,1)";track.style.transform="translateX(-${15*126-100}px)";}));
  $("reward-box").classList.add("hidden");
  setTimeout(()=>{
    opening=false;state.inventory.push({...prize,id:Date.now()});save();
    $("reward-box").innerHTML=`<div style="font-size:35px">${prize.emoji}</div><strong>Поздравляем!</strong><b>${prize.name}</b><p class="rarity ${rarityClass(prize)}">${prize.rarity} · ${prize.value} TPoint</p><div class="reward-actions"><button id="keep-reward">Оставить в инвентаре</button><button id="sell-reward">Продать за ${prize.value} TP</button></div>`;
    $("reward-box").classList.remove("hidden");
    $("keep-reward").onclick=()=>{$("reward-box").classList.add("hidden");toast("Предмет сохранён в инвентаре");};
    $("sell-reward").onclick=()=>{state.inventory.pop();state.balance+=prize.value;save();$("reward-box").classList.add("hidden");toast(`Получено ${prize.value} TPoint`);};
  },3000);
}
function sell(index){const it=state.inventory[index];if(!it)return;state.inventory.splice(index,1);state.balance+=it.value;save();toast(`Продано за ${it.value} TPoint`);}
function upgrade(){
  const name=$("upgrade-select").value;if(!name)return;
  const indexes=[];state.inventory.forEach((it,i)=>{if(it.name===name)indexes.push(i);});
  if(indexes.length<2||state.balance<100)return;
  const old=itemByName(name),next=catalog.filter(x=>x.tier===Math.min(old.tier+1,4));
  if(!next.length){toast("Этот предмет уже максимальной редкости");return;}
  state.balance-=100;
  state.inventory.splice(indexes[1],1);state.inventory.splice(indexes[0],1);
  const result={...next[Math.floor(Math.random()*next.length)],id:Date.now()};
  state.inventory.push(result);save();
  $("upgrade-message").textContent=`Успешно! Получен ${result.name} (${result.rarity}).`;
}
function dailyBonus(){
  const today=new Date().toISOString().slice(0,10);
  if(state.lastBonus===today){toast("Ежедневный бонус уже получен сегодня");return;}
  state.lastBonus=today;state.balance+=150;save();toast("Получено 150 TPoint! 🎁");
}
function switchTab(tab){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${tab}`));
  document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
}
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-case]");if(c){selectedCase=cases.find(x=>x.id===c.dataset.case);$("selected-case-label").textContent=selectedCase.name;showRoulette();render();}
  const s=e.target.closest("[data-sell]");if(s)sell(Number(s.dataset.sell));
  const tab=e.target.closest("[data-tab]");if(tab)switchTab(tab.dataset.tab);
});
$("open-case").onclick=openCase;$("upgrade-btn").onclick=upgrade;$("daily-shortcut").onclick=dailyBonus;$("daily-footer").onclick=dailyBonus;
const user=tg?.initDataUnsafe?.user;
if(user){$("player-name").textContent=user.username?`@${user.username}`:[user.first_name,user.last_name].filter(Boolean).join(" ");}
render();showRoulette();