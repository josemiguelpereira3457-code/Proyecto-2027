const KEY="proyecto2027_v1";
const defaultMissions=[
["Estudiar ICFES","ICFES",25],["Completar tarea escolar","Responsabilidades",15],["Entrenar según rutina","Gimnasio",15],
["Practicar programación","Programación",15],["Estudiar economía","Economía",15],["Avanzar idea de negocio","Negocio",20],["Practicar fútbol","Fútbol",10],["Revisar planificación semanal","Responsabilidades",20]
];
let data=load();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{missions:[],sessions:[],social:[],xp:0,activeDays:[],lastActive:""};}catch{return {missions:[],sessions:[],social:[],xp:0,activeDays:[],lastActive:""};}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render();}
function dateKey(d=new Date()){return d.toISOString().slice(0,10)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function levelInfo(xp){let thresholds=[0,100,250,450,700,1000,1400,1900,2500,3200];let level=1;for(let i=1;i<thresholds.length;i++)if(xp>=thresholds[i])level=i+1;let base=thresholds[Math.min(level-1,thresholds.length-1)],next=thresholds[level]||base+900;return {level,base,next,progress:Math.min(100,Math.max(0,(xp-base)/(next-base)*100))};}
function addXP(n){data.xp+=n;let today=dateKey();if(!data.activeDays.includes(today))data.activeDays.push(today);}
function initMissions(){if(!data.missions.length)data.missions=defaultMissions.map((m,i)=>({id:"d"+i,title:m[0],area:m[1],xp:m[2],done:false,day:null,seed:true}));}
function toast(s){let t=document.getElementById("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function render(){
 let li=levelInfo(data.xp),done=data.missions.filter(m=>m.done).length;
 document.getElementById("levelName").textContent="Nivel "+li.level;
 document.getElementById("xpText").textContent=`${data.xp-li.base} / ${li.next-li.base} XP para subir`;
 document.getElementById("xpBar").style.width=li.progress+"%";
 document.getElementById("xpTotal").textContent=data.xp;
 document.getElementById("missionCount").textContent=done;
 document.getElementById("streak").textContent=data.activeDays.length;
 document.getElementById("todayLabel").textContent=new Date().toLocaleDateString("es-CO",{weekday:"short",day:"numeric",month:"short"});
 let todayMin=data.sessions.filter(s=>s.date===dateKey()).reduce((a,s)=>a+s.minutes,0);
 let totalMin=data.sessions.reduce((a,s)=>a+s.minutes,0),social=data.social.reduce((a,s)=>a+s.hours,0);
 document.getElementById("studyToday").textContent=todayMin+" min";
 document.getElementById("socialTotal").textContent=`${social.toFixed(2).replace(/\.?0+$/,"")} / 80 h`;
 document.getElementById("socialLeft").textContent=`${Math.max(0,80-social).toFixed(2)} h pendientes`;
 document.getElementById("studyTotal").textContent=(totalMin/60).toFixed(1)+" h";
 document.getElementById("studySessions").textContent=data.sessions.length;
 document.getElementById("statMissions").textContent=done;document.getElementById("statXP").textContent=data.xp;
 document.getElementById("statStudy").textContent=(totalMin/60).toFixed(1)+" h";document.getElementById("statSocial").textContent=social.toFixed(1)+" h";
 document.getElementById("socialBar").style.width=Math.min(100,social/80*100)+"%";
 document.getElementById("socialProgress").textContent=`${social.toFixed(2)} de 80 horas completadas · ${Math.max(0,80-social).toFixed(2)} restantes`;
 const missionHTML=m=>`<div class="mission ${m.done?"done":""}"><button class="check" data-toggle="${m.id}" aria-label="Completar misión">${m.done?"✓":""}</button><div class="mission-info"><div class="title">${esc(m.title)}</div><small>${esc(m.area)}</small></div><span class="xp">+${m.xp} XP</span></div>`;
 document.getElementById("todayMissions").innerHTML=data.missions.filter(m=>!m.done).slice(0,4).map(missionHTML).join("")||'<div class="history">¡Todas las misiones están completadas! Puedes crear otras.</div>';
 const filter=document.querySelector(".filter.active")?.dataset.filter||"all";
 document.getElementById("missionList").innerHTML=data.missions.filter(m=>filter==="all"||(filter==="done"?m.done:!m.done)).map(missionHTML).join("")||'<div class="history">No hay misiones en esta categoría.</div>';
 document.getElementById("studyHistory").innerHTML=data.sessions.slice().reverse().slice(0,8).map(s=>`<div class="history"><b>${esc(s.subject)} · ${s.minutes} min</b><small>${s.date} · ${s.questions||0} preguntas · ${s.correct||0} correctas</small>${s.reflection?`<p>${esc(s.reflection)}</p>`:""}</div>`).join("")||'<div class="history">Todavía no registras sesiones.</div>';
 document.getElementById("socialHistory").innerHTML=data.social.slice().reverse().slice(0,5).map(s=>`<div class="history"><b>${s.hours} h · ${esc(s.note||"Servicio social")}</b><small>${s.date}</small></div>`).join("");
}
function switchTab(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===tab));}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.tab)));
document.addEventListener("click",e=>{let go=e.target.closest("[data-go]");if(go)switchTab(go.dataset.go);let t=e.target.closest("[data-toggle]");if(t){let m=data.missions.find(x=>x.id===t.dataset.toggle);if(!m)return;m.done=!m.done;if(m.done){addXP(m.xp);toast(`Misión completada · +${m.xp} XP`);}save();}});
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");render();}));
document.getElementById("addMission").addEventListener("click",()=>document.getElementById("missionDialog").showModal());
document.getElementById("missionForm").addEventListener("submit",e=>{e.preventDefault();let title=document.getElementById("missionTitle").value.trim();if(!title)return;data.missions.push({id:"m"+Date.now(),title,area:document.getElementById("missionArea").value,xp:+document.getElementById("missionXP").value,done:false});document.getElementById("missionDialog").close();e.target.reset();save();toast("Nueva misión creada");});
document.getElementById("studyForm").addEventListener("submit",e=>{e.preventDefault();let minutes=+document.getElementById("minutes").value,questions=+document.getElementById("questions").value||0,correct=+document.getElementById("correct").value||0;if(correct>questions){toast("Las respuestas correctas no pueden superar las preguntas");return;}let s={subject:document.getElementById("subject").value,minutes,questions,correct,reflection:document.getElementById("reflection").value.trim(),date:dateKey()};data.sessions.push(s);addXP(25);e.target.reset();save();toast("Sesión guardada · +25 XP");});
document.getElementById("socialForm").addEventListener("submit",e=>{e.preventDefault();let hours=+document.getElementById("socialHours").value,note=document.getElementById("socialNote").value.trim(),date=document.getElementById("socialDate").value;if(!hours||hours<=0||!date)return;let total=data.social.reduce((a,s)=>a+s.hours,0);if(total+hours>80){toast("Ese registro supera las 80 horas pendientes");return;}data.social.push({hours,note,date});addXP(10);e.target.reset();save();toast("Horas sociales registradas · +10 XP");});
document.getElementById("exportBtn").addEventListener("click",()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="respaldo-proyecto-2027.json";a.click();URL.revokeObjectURL(a.href);});
document.getElementById("importFile").addEventListener("change",async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.missions)||!Array.isArray(d.sessions)||!Array.isArray(d.social))throw Error();data=d;save();toast("Respaldo importado");}catch{toast("Archivo de respaldo no válido");}e.target.value="";});
document.getElementById("resetBtn").addEventListener("click",()=>{if(confirm("¿Borrar todo tu progreso de este dispositivo? Exporta un respaldo antes si quieres conservarlo.")){localStorage.removeItem(KEY);data=load();initMissions();save();toast("Datos reiniciados");}});
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;let b=document.getElementById("installBtn");b.hidden=false;b.addEventListener("click",async()=>{deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;b.hidden=true;},{once:true});});
if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
initMissions();render();
