let exercises = [
  {name:"Running",icon:"🏃",met:9.8,cat:"Cardio",bg:"#e8f5e9",ic:"#2d6a2d"},
  {name:"Cycling",icon:"🚴",met:8.0,cat:"Cardio",bg:"#e3f2fd",ic:"#1565c0"},
  {name:"Swimming",icon:"🏊",met:7.0,cat:"Cardio",bg:"#e0f7fa",ic:"#00695c"},
  {name:"Weight training",icon:"🏋️",met:5.0,cat:"Strength",bg:"#fff3e0",ic:"#e65100"},
  {name:"Yoga",icon:"🧘",met:3.0,cat:"Flexibility",bg:"#f3e5f5",ic:"#6a1b9a"},
  {name:"Jump rope",icon:"⚡",met:11.0,cat:"Cardio",bg:"#fce4ec",ic:"#880e4f"},
  {name:"HIIT",icon:"🔥",met:10.5,cat:"Cardio",bg:"#ffebee",ic:"#b71c1c"},
  {name:"Walking",icon:"🚶",met:3.8,cat:"Cardio",bg:"#f1f8e9",ic:"#33691e"},
];
const foods = [
  {name:"Chicken breast",icon:"🍗",cal:165,p:31,c:0,f:4},
  {name:"Brown rice",icon:"🍚",cal:215,p:5,c:45,f:2},
  {name:"Egg",icon:"🥚",cal:78,p:6,c:1,f:5},
  {name:"Banana",icon:"🍌",cal:89,p:1,c:23,f:0},
  {name:"Oats",icon:"🥣",cal:150,p:5,c:27,f:3},
  {name:"Salmon",icon:"🐟",cal:208,p:20,c:0,f:13},
  {name:"Broccoli",icon:"🥦",cal:55,p:4,c:11,f:1},
  {name:"Protein shake",icon:"🥤",cal:120,p:25,c:3,f:2},
];
const catMeta = {Cardio:["#e8f5e9","#2d6a2d"],Strength:["#fff3e0","#e65100"],Flexibility:["#f3e5f5","#6a1b9a"]};
let sessions=[], foodLog=[];
const weekBurned=[320,280,0,450,210,380,0];
const weekConsumed=[2100,1850,0,2300,1700,2000,0];
const days=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const weekGoal=2000;

function calcCal(met,mins,kg,sets,reps){
  return Math.round(met*(kg||70)*(mins/60)+(sets||0)*(reps||0)*0.15);
}

function renderWorkouts(){
  document.getElementById("workoutList").innerHTML = exercises.map((e,i)=>{
    const cal=calcCal(e.met,30,70,3,10);
    return`<div class="ex-row" onclick="quickLog(${i})">
      <div class="ex-ico" style="background:${e.bg};color:${e.ic};">${e.icon}</div>
      <div><div class="ex-name">${e.name}</div><div class="ex-meta">${e.cat} · MET ${e.met}</div></div>
      <div class="ex-cal">${cal} kcal<small>30min · 3×10</small></div>
    </div>`;
  }).join("");
  const sel=document.getElementById("logEx");
  sel.innerHTML=exercises.map((e,i)=>`<option value="${i}">${e.name}</option>`).join("");
  updatePreview();
}

function renderFoodGrid(){
  document.getElementById("foodGrid").innerHTML = foods.map((f,i)=>
    `<div class="food-tile" onclick="quickFood(${i})">
      <div class="ficon">${f.icon}</div>
      <div class="fname">${f.name}</div>
      <div class="fcal">${f.cal} kcal</div>
      <div class="fmacro">P${f.p}·C${f.c}·F${f.f}g</div>
    </div>`
  ).join("");
}

function addCustom(){
  const name=document.getElementById("cxName").value.trim();
  const met=parseFloat(document.getElementById("cxMet").value);
  const cat=document.getElementById("cxCat").value;
  if(!name||!met){showToast("Enter a name and MET value");return;}
  const m=catMeta[cat]||["#f5f5f5","#555"];
  exercises.push({name,icon:"💪",met,cat,bg:m[0],ic:m[1]});
  document.getElementById("cxName").value="";
  document.getElementById("cxMet").value="";
  renderWorkouts();
  showToast(name+" added to library!");
}

function updatePreview(){
  const idx=parseInt(document.getElementById("logEx").value||0);
  const mins=parseFloat(document.getElementById("logMins").value)||30;
  const kg=parseFloat(document.getElementById("logKg").value)||70;
  const sets=parseInt(document.getElementById("logSets").value)||0;
  const reps=parseInt(document.getElementById("logReps").value)||0;
  const e=exercises[idx]||exercises[0];
  const base=Math.round(e.met*kg*(mins/60));
  const bonus=Math.round(sets*reps*0.15);
  document.getElementById("calPreview").innerHTML=
    `<span class="big">${base+bonus} kcal</span><div class="breakdown">${base} base + ${bonus} from ${sets}×${reps} reps</div>`;
}

function updateFoodPreview(){
  const cal=parseInt(document.getElementById("fCal").value)||0;
  const p=parseInt(document.getElementById("fProtein").value)||0;
  const c=parseInt(document.getElementById("fCarbs").value)||0;
  const f=parseInt(document.getElementById("fFat").value)||0;
  document.getElementById("foodPreview").innerHTML=
    cal?`<strong>${cal} kcal</strong> · P${p}g · C${c}g · F${f}g`:"Fill in calories to preview";
}

function quickLog(idx){
  const e=exercises[idx];
  const cal=calcCal(e.met,30,70,3,10);
  sessions.push({name:e.name,mins:30,sets:3,reps:10,cal});
  updateStats(); showToast(e.name+" logged — "+cal+" kcal!");
}

function logWorkout(){
  const idx=parseInt(document.getElementById("logEx").value);
  const mins=parseFloat(document.getElementById("logMins").value)||30;
  const kg=parseFloat(document.getElementById("logKg").value)||70;
  const sets=parseInt(document.getElementById("logSets").value)||0;
  const reps=parseInt(document.getElementById("logReps").value)||0;
  const e=exercises[idx];
  const cal=calcCal(e.met,mins,kg,sets,reps);
  sessions.push({name:e.name,mins,sets,reps,cal});
  updateStats(); renderLoggedList();
  showToast(e.name+" logged — "+cal+" kcal!");
}

function renderLoggedList(){
  const el=document.getElementById("loggedList");
  if(!sessions.length){el.innerHTML='<span style="color:var(--text3);">No sessions yet.</span>';return;}
  el.innerHTML=sessions.map(s=>
    `<div class="log-row">
      <div><div class="lname">${s.name}</div><div class="lmeta">${s.mins}min · ${s.sets}×${s.reps}</div></div>
      <div class="lcal">${s.cal} kcal</div>
    </div>`
  ).join("");
}

function quickFood(idx){
  const f=foods[idx];
  foodLog.push({name:f.name,cal:f.cal,p:f.p,c:f.c,fat:f.f});
  updateStats(); renderFoodList();
  showToast(f.name+" logged — "+f.cal+" kcal");
}

function logFood(){
  const name=document.getElementById("fName").value.trim()||"Custom food";
  const cal=parseInt(document.getElementById("fCal").value)||0;
  const p=parseInt(document.getElementById("fProtein").value)||0;
  const c=parseInt(document.getElementById("fCarbs").value)||0;
  const fat=parseInt(document.getElementById("fFat").value)||0;
  if(!cal){showToast("Enter calories first");return;}
  foodLog.push({name,cal,p,c,fat});
  updateStats(); renderFoodList();
  showToast(name+" logged — "+cal+" kcal");
}

function renderFoodList(){
  const el=document.getElementById("foodLog");
  if(!foodLog.length){el.innerHTML='<span style="color:var(--text3);">No food logged yet.</span>';return;}
  el.innerHTML=foodLog.map(f=>
    `<div class="log-row">
      <div><div class="lname">${f.name}</div><div class="lmeta">P${f.p}g · C${f.c}g · F${f.fat}g</div></div>
      <div class="lcal food">${f.cal} kcal</div>
    </div>`
  ).join("");
}

function updateStats(){
  const burned=sessions.reduce((a,s)=>a+s.cal,0);
  const consumed=foodLog.reduce((a,f)=>a+f.cal,0);
  const net=burned-consumed;
  const protein=foodLog.reduce((a,f)=>a+(f.p||0),0);
  const carbs=foodLog.reduce((a,f)=>a+(f.c||0),0);
  const fat=foodLog.reduce((a,f)=>a+(f.fat||0),0);
  const weekTotal=weekBurned.reduce((a,b)=>a+b,0)+burned;
  document.getElementById("sBurned").textContent=burned;
  document.getElementById("sConsumed").textContent=consumed;
  const netEl=document.getElementById("sNet");
  netEl.textContent=(net>=0?"+":"")+net;
  netEl.className="stat-val "+(net>=0?"green":"red");
  document.getElementById("sSessions").textContent=sessions.length;
  document.getElementById("sGoal").textContent=Math.min(100,Math.round(weekTotal/weekGoal*100));
  document.getElementById("mProtein").textContent=protein+"g";
  document.getElementById("mCarbs").textContent=carbs+"g";
  document.getElementById("mFat").textContent=fat+"g";
  const pct=consumed>0?Math.min(100,Math.round(burned/consumed*100)):0;
  document.getElementById("netFill").style.width=pct+"%";
  document.getElementById("netFill").style.background=net>=0?"var(--green-mid)":"var(--red)";
  document.getElementById("netLabel").textContent=`${burned} burned · ${consumed} eaten · net ${net>=0?"+":""}${net} kcal`;
  renderWeekBars(burned,consumed);
}

function renderWeekBars(todayBurned,todayConsumed){
  const b=[...weekBurned.slice(0,6),todayBurned];
  const c=[...weekConsumed.slice(0,6),todayConsumed];
  const max=Math.max(...b,...c,1);
  document.getElementById("weekBars").innerHTML=days.map((d,i)=>`
    <div class="week-row">
      <span class="week-day">${d}</span>
      <div class="week-bars-col">
        <div class="wbar-bg"><div class="wbar-fill" style="width:${Math.round(b[i]/max*100)}%;background:var(--green-mid);"></div></div>
        <div class="wbar-bg"><div class="wbar-fill" style="width:${Math.round(c[i]/max*100)}%;background:var(--orange);"></div></div>
      </div>
      <div class="week-vals">${b[i]}<br>${c[i]}</div>
    </div>`).join("");
}

function switchTab(name, el){
  document.querySelectorAll(".tab-pane").forEach(p=>p.classList.remove("active"));
  document.getElementById("tab-"+name).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.remove("active"));
  el.classList.add("active");
}

function showToast(msg){
  const t=document.getElementById("toast");
  t.textContent=msg; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"),2500);
}

renderWorkouts(); renderFoodGrid(); updateStats(); renderWeekBars(0,0);