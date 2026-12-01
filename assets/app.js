const STORE = "aquatrack_static_v1";
const defaults = {
  profile:{participantId:"",fullName:"",age:"",gradeLevel:"",sex:"",dailyGoal:2000,studyStart:"",studyEnd:""},
  logs:[], reminders:{enabled:false,start:"08:00",end:"17:00",frequency:60}, tasks:{}
};
let data = loadData();
let reminderTimer = null;
let pendingAmount = null;
const $ = id => document.getElementById(id);
const localDate = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const today = () => localDate(new Date());
function loadData(){try{return {...structuredClone(defaults),...JSON.parse(localStorage.getItem(STORE)||"{}")}}catch(e){return structuredClone(defaults)}}
function save(){localStorage.setItem(STORE,JSON.stringify(data));}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function logsToday(){return data.logs.filter(x=>x.date===today())}
function totalFor(date){return data.logs.filter(x=>x.date===date).reduce((s,x)=>s+Number(x.amount),0)}
function streak(){let n=0,d=new Date();while(true){const key=localDate(d);if(totalFor(key)>0){n++;d.setDate(d.getDate()-1)}else break}return n}
function addLog(amount){
  amount=Math.round(Number(amount));
  if(!Number.isFinite(amount)||amount<1||amount>2000){toast("Please enter an amount from 1 to 2,000 ml.");return}
  pendingAmount=amount;
  $("confirmAmount").textContent=amount.toLocaleString()+" ml";
  $("confirmDialog").classList.add("open");
  $("confirmDialog").setAttribute("aria-hidden","false");
}
function closeConfirmation(){
  pendingAmount=null;
  $("confirmDialog").classList.remove("open");
  $("confirmDialog").setAttribute("aria-hidden","true");
}
function confirmLog(){
  if(pendingAmount===null)return;
  const amount=pendingAmount;
  data.logs.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),amount,date:today(),time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})});
  save();closeConfirmation();render();toast(`${amount} ml saved to your water record.`);
}
function removeLog(id){data.logs=data.logs.filter(x=>x.id!==id);save();render();toast("Entry removed.")}
function go(view){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("view-"+view).classList.add("active");$("mainNav")?.classList.remove("open");if(view==="research")renderResearch()}
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("mobileMenu").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
// Confirmation dialog is created here so no extra HTML file changes are required.
const confirmMarkup = `<div class="confirm-overlay" id="confirmDialog" role="dialog" aria-modal="true" aria-labelledby="confirmTitle" aria-hidden="true">
  <div class="confirm-card"><div class="confirm-drop">💧</div><h3 id="confirmTitle">Confirm water intake</h3>
  <p>Would you like to save this amount to your water record?</p><strong class="confirm-amount" id="confirmAmount">150 ml</strong>
  <div class="confirm-actions"><button type="button" class="secondary-btn" id="cancelLog">Cancel</button><button type="button" class="primary-btn" id="confirmLog">Yes, save it</button></div></div></div>`;
document.body.insertAdjacentHTML("beforeend",confirmMarkup);
$("cancelLog").addEventListener("click",closeConfirmation);
$("confirmLog").addEventListener("click",confirmLog);
$("confirmDialog").addEventListener("click",e=>{if(e.target===$("confirmDialog"))closeConfirmation()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pendingAmount!==null)closeConfirmation()});
document.querySelectorAll(".amount-btn").forEach(b=>b.addEventListener("click",()=>addLog(b.dataset.amount)));
$("logForm").addEventListener("submit",e=>{e.preventDefault();addLog($("customAmount").value);$("customAmount").value=""});
$("profileForm").addEventListener("submit",e=>{e.preventDefault();const p={participantId:$("participantId").value.trim(),fullName:$("fullName").value.trim(),age:$("age").value,gradeLevel:$("gradeLevel").value.trim(),sex:$("sex").value,dailyGoal:Number($("dailyGoal").value),studyStart:$("studyStart").value,studyEnd:$("studyEnd").value};if(!p.participantId||!p.fullName||!p.gradeLevel||p.dailyGoal<250||p.dailyGoal>5000){$("profileNotice").textContent="Please complete required fields and use a goal between 250 and 5,000 ml.";return}data.profile=p;save();$("profileNotice").textContent="Profile saved in this browser.";render();toast("Profile saved.")});
function fillProfile(){const p=data.profile;for(const k of ["participantId","fullName","age","gradeLevel","sex","dailyGoal","studyStart","studyEnd"]){$(k).value=p[k]??(k==="dailyGoal"?2000:"")}}
function renderLogs(target,arr,withDelete){if(!arr.length){target.innerHTML='<div class="empty-state">No entries yet.</div>';return}target.innerHTML=arr.slice().reverse().map(x=>`<div class="entry"><span>💧 <b>${x.amount} ml</b> <small>· ${escapeHtml(x.date)} ${escapeHtml(x.time)}</small></span>${withDelete?`<button data-delete="${escapeHtml(x.id)}" aria-label="Delete entry">Remove</button>`:""}</div>`).join("");target.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>removeLog(b.dataset.delete)))}
function earnedBadges(){const days=new Set(data.logs.map(x=>x.date)).size;const count=data.logs.length;const s=streak();return [{icon:"🌱",name:"First Sip",desc:"Log your first drink",ok:count>=1},{icon:"🥤",name:"Getting Started",desc:"Log 5 drinks",ok:count>=5},{icon:"📅",name:"Three Days",desc:"Log on 3 different days",ok:days>=3},{icon:"🔥",name:"3-Day Streak",desc:"Build a 3-day habit streak",ok:s>=3},{icon:"🌟",name:"7-Day Streak",desc:"Build a 7-day habit streak",ok:s>=7},{icon:"💧",name:"Water Tracker",desc:"Log 20 drinks",ok:count>=20},{icon:"🗓️",name:"One Week",desc:"Log on 7 different days",ok:days>=7},{icon:"🏆",name:"Habit Builder",desc:"Log 50 drinks",ok:count>=50},{icon:"🌳",name:"Daily Goal",desc:"Reach your personal daily goal",ok:totalFor(today())>=(Number(data.profile.dailyGoal)||2000)}]}
function renderTasks(){const key=today();if(!data.tasks[key])data.tasks[key]={};const total=totalFor(key),goal=Number(data.profile.dailyGoal)||2000;
const tasks=[["glass2","Record 2 glass-equivalents", "Automatically completes when your logs reach 500 ml.", total>=500],["glass4","Record 4 glass-equivalents", "Automatically completes when your logs reach 1,000 ml.", total>=1000],["goal","Reach your personal daily goal", `Progress: ${total.toLocaleString()} / ${goal.toLocaleString()} ml.`, total>=goal],["checkin","Check in with yourself","Notice how you feel today.",null],["bottle","Keep water accessible","Place your water bottle somewhere convenient.",null],["break","Take a mindful break","Pause during a study break and decide if you feel thirsty.",null]];$("taskList").innerHTML=tasks.map(([id,title,desc,auto])=>`<label class="task ${auto!==null?"auto-task":""}"><input type="checkbox" data-task="${id}" ${auto!==null?(auto?"checked":""):(data.tasks[key][id]?"checked":"")} ${auto!==null?"disabled":""}><span><b>${title}</b><small>${desc}</small></span>${auto===true?'<em>Completed</em>':""}</label>`).join("");
$("taskList").querySelectorAll("[data-task]:not(:disabled)").forEach(c=>c.addEventListener("change",()=>{data.tasks[key][c.dataset.task]=c.checked;save();toast(c.checked?"Task completed!":"Task unchecked.");}))}
function renderBadges(){const b=earnedBadges();$("badgeGrid").innerHTML=b.map(x=>`<div class="badge ${x.ok?"":"locked"}"><span>${x.icon}</span><b>${x.name}</b><small>${x.desc}</small></div>`).join("");$("badgeCount").textContent=b.filter(x=>x.ok).length}
function renderWeekly(){const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=localDate(d);days.push({label:d.toLocaleDateString([],{weekday:"short"}),total:totalFor(k)})}const max=Math.max(data.profile.dailyGoal||2000,...days.map(x=>x.total),1);$("weeklyBars").innerHTML=days.map(x=>`<div class="bar-wrap"><div class="bar" style="height:${Math.max(4,x.total/max*92)}px" title="${x.total} ml"></div><small>${x.label}</small></div>`).join("")}
function renderResearch(){$("researchParticipants").textContent=data.profile.participantId?1:0;$("researchLogs").textContent=data.logs.length;$("researchDays").textContent=new Set(data.logs.map(x=>x.date)).size}
function ensureExtraWidgets(){
  const home=$("view-home");
  if(!$("habitWidget")){
    const widget=document.createElement("article");
    widget.className="panel habit-widget";widget.id="habitWidget";
    widget.innerHTML=`<div class="panel-heading"><div><span class="eyebrow">YOUR DAILY QUEST</span><h3>Eight-glass challenge</h3></div><span class="tag" id="glassCount">0 / 8 glasses</span></div>
      <p class="muted">One glass is counted as 250 ml. Your default challenge is 8 glasses (2,000 ml); your personal goal can be adjusted below.</p>
      <div class="glass-track" id="glassTrack"></div>
      <div class="plant-row"><div class="plant-art" id="plantArt">🌱</div><div><b id="plantTitle">Your plant is waiting!</b><p class="muted" id="plantMessage">Log a drink to help your little plant grow.</p></div></div>
      <form class="quick-goal" id="quickGoalForm"><label for="quickGoal">Set your personal daily goal (ml)</label><div class="input-row"><input id="quickGoal" type="number" min="250" max="5000" step="50" required><button class="primary-btn" type="submit">Update goal</button></div><small class="muted">Choose a comfortable goal appropriate for you. The default eight-glass challenge is a tracking guide, not a medical requirement.</small></form>`;
    const stats=home.querySelector(".stats-grid");stats.insertAdjacentElement("afterend",widget);
    $("quickGoalForm").addEventListener("submit",e=>{
      e.preventDefault();const goal=Math.round(Number($("quickGoal").value));
      if(!Number.isFinite(goal)||goal<250||goal>5000){toast("Choose a goal from 250 to 5,000 ml.");return}
      data.profile.dailyGoal=goal;save();render();toast("Your personal goal was updated.");
    });
  }
}
function renderHabitWidget(total,goal){
  ensureExtraWidgets();
  $("quickGoal").value=goal;
  const glassCount=Math.floor(total/250);
  $("glassCount").textContent=`${glassCount} / ${Math.ceil(goal/250)} glasses`;
  const targetGlasses=Math.max(1,Math.ceil(goal/250));
  $("glassTrack").innerHTML=Array.from({length:Math.min(targetGlasses,20)},(_,i)=>`<span class="glass-token ${total>=(i+1)*250?"filled":""}" title="Glass ${i+1}">${total>=(i+1)*250?"💧":"🥛"}</span>`).join("");
  let plant="🌱",title="Your plant is waiting!",message="Log a drink to help your little plant grow.";
  if(glassCount>=targetGlasses){plant="🌳";title="Your plant is flourishing!";message="You reached your personal daily goal. Great job listening to your routine."}
  else if(glassCount>=6){plant="🌻";title="Your plant is blooming!";message="You are making progress. Keep checking in with yourself."}
  else if(glassCount>=4){plant="🪴";title="Your plant is growing!";message="Nice progress. Take comfortable sips when you feel you need them."}
  else if(glassCount>=2){plant="🌿";title="A little growth!";message="Your plant is starting to grow. Every recorded drink counts."}
  $("plantArt").textContent=plant;$("plantTitle").textContent=title;$("plantMessage").textContent=message;
}

function render(){const p=data.profile,t=totalFor(today()),goal=Number(p.dailyGoal)||2000,percent=Math.min(100,Math.round(t/goal*100));$("welcomeTitle").textContent=p.fullName?`Hello, ${p.fullName.split(" ")[0]}!`:"Small sips. Good habits.";$("datePill").textContent=new Date().toLocaleDateString([],{month:"short",day:"numeric",year:"numeric"});$("todayLabel").textContent=new Date().toLocaleDateString([],{weekday:"long"}).toUpperCase()+" CHECK-IN";$("todayTotal").textContent=t.toLocaleString()+" ml";$("goalText").textContent=`Personal goal: ${goal.toLocaleString()} ml`;$("progressPercent").textContent=percent+"%";$("progressFill").style.width=percent+"%";$("remainingText").textContent=t>=goal?"You've reached your personal goal. No need to force extra water.":`${(goal-t).toLocaleString()} ml to your personal goal`;$("streakCount").textContent=streak()+" days";$("challengeStreak").textContent=streak()+"-day streak";renderHabitWidget(t,goal);renderLogs($("todayLogs"),logsToday(),false);renderLogs($("historyList"),data.logs,true);renderBadges();renderTasks();renderWeekly();renderResearch();fillProfile();$("remindersEnabled").checked=data.reminders.enabled;$("startTime").value=data.reminders.start;$("endTime").value=data.reminders.end;$("frequency").value=String(data.reminders.frequency);updateNotificationStatus()}
$("clearHistory").addEventListener("click",()=>{if(confirm("Delete all water logs from this browser?")){data.logs=[];save();render();toast("Water logs cleared.")}});
$("saveReminders").addEventListener("click",()=>{const start=$("startTime").value,end=$("endTime").value;if(start>=end){toast("End time must be later than start time.");return}data.reminders={enabled:$("remindersEnabled").checked,start,end,frequency:Number($("frequency").value)};save();scheduleReminders();toast("Reminder settings saved.")});
$("enableNotifications").addEventListener("click",async()=>{if(!("Notification"in window)){toast("This browser does not support notifications.");return}const p=await Notification.requestPermission();updateNotificationStatus();toast(p==="granted"?"Notifications enabled.":"Notification permission not granted.")});
function updateNotificationStatus(){$("notificationStatus").textContent=!("Notification"in window)?"Notifications are not supported in this browser.":`Notification permission: ${Notification.permission}.`; }
const messages=["A gentle reminder: if you're thirsty, take a comfortable sip of water. 💧","Study break! Check in with yourself and see whether you'd like some water. 🌿","Your water bottle is waiting. Take a sip if you need one. 🥤","Pause, stretch, and listen to your body. 💙"];
function scheduleReminders(){if(reminderTimer)clearInterval(reminderTimer);if(!data.reminders.enabled)return;let lastMinute="";reminderTimer=setInterval(()=>{const now=new Date(),hhmm=now.toTimeString().slice(0,5),minute=now.toISOString().slice(0,16);if(hhmm<data.reminders.start||hhmm>data.reminders.end||minute===lastMinute)return;const start=new Date();start.setHours(...data.reminders.start.split(":").map(Number),0,0);const elapsed=Math.floor((now-start)/60000);if(elapsed>=0&&elapsed%data.reminders.frequency===0){lastMinute=minute;const msg=messages[Math.floor(Math.random()*messages.length)];$("reminderMessage").textContent=msg;if("Notification"in window&&Notification.permission==="granted")new Notification("AquaTrack reminder",{body:msg,icon:""});else toast(msg)}} ,15000)}
$("exportCsv").addEventListener("click",()=>{const p=data.profile;const rows=[["participant_id","name","age","grade_level","sex","daily_goal_ml","study_start","study_end","log_date","log_time","amount_ml"],...data.logs.map(x=>[p.participantId,p.fullName,p.age,p.gradeLevel,p.sex,p.dailyGoal,p.studyStart,p.studyEnd,x.date,x.time,x.amount])];download("aquatrack-research-export.csv",rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n"),"text/csv")});
$("exportJson").addEventListener("click",()=>download("aquatrack-backup.json",JSON.stringify(data,null,2),"application/json"));
function download(name,content,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("importJson").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const parsed=JSON.parse(await f.text());if(!parsed.profile||!Array.isArray(parsed.logs))throw Error();data={...structuredClone(defaults),...parsed};save();render();toast("Backup imported.")}catch(err){toast("That file is not a valid AquaTrack backup.")}e.target.value=""});
$("deleteAllData").addEventListener("click",()=>{if(confirm("Permanently delete this website's saved profile, logs, and settings from this browser?")){localStorage.removeItem(STORE);data=structuredClone(defaults);render();toast("Local data deleted.")}});
$("remindersEnabled").addEventListener("change",e=>{data.reminders.enabled=e.target.checked;save();scheduleReminders()});
$("dailyTipText").textContent="Hydration needs vary. Drink comfortably throughout the day, and follow guidance from a qualified health professional if you have a medical condition or specific fluid instructions.";
render();scheduleReminders();
