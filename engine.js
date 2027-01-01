const E=(()=>{
 const KEY='my-training-v1',VERSION='1.5.1',clone=x=>JSON.parse(JSON.stringify(x));
 const EQUIP={free:'Free weights',machine:'Machine / cable',body:'Bodyweight',trx:'TRX',wheel:'Ab wheel',bench:'Bench',bar:'Pull-up / row bar',roman:'Roman chair',platform:'Elevated platform',box:'Jump box'};
 const GROUPS={U:['Chest','Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff','Middle back','Lats','Traps & grip','Forearms','Biceps','Triceps'],L:['Quads','Hamstrings','Glutes','Outer glutes','Inner thighs','Hip flexors','Hip rotators','Calves','Shins'],C:['Abdominals','Obliques','Deep core','Anti-extension','Anti-rotation','Rotational strength','Lateral stability','Lower back']};
 const LEGACY_VARIANTS={"0":["Flat","Incline"],"1":[],"2":["Incline"],"3":["Dumbbell","Barbell"],"4":[],"5":["Bench-supported"],"6":["Knee-supported partial ROM"],"7":["Single-arm standing bench-supported"],"8":[],"9":[],"10":["Bar-supported"],"11":[],"12":[],"13":["Dumbbells"],"14":[],"15":["Regular","Hammer"],"16":["Straight bar"],"17":["Dumbbells"],"18":[],"19":[],"20":[],"21":["Bodyweight","Kettlebell"],"22":["Forward","Walking","Stationary","Short step","Long step"],"23":["Both legs"],"24":["Close stance","Medium stance","Far stance","Both hands","Opposite hand"],"25":["Lying","Standing single-leg"],"26":[],"27":["Roman chair glute-focused"],"28":["Single-leg","Alternating legs"],"29":[],"30":["Standing single-leg resistance"],"31":["Alternating sides"],"32":["Both legs elevated full ROM"],"33":[],"34":["In place"],"35":["Regular","Toe-touch"],"36":["Hanging"],"37":["Alternating"],"38":["High","Forearm"],"39":[],"40":[],"41":[],"42":[],"43":["Single dumbbell"]};
 const ESS=[32,29,39,14], nameRegion=r=>({U:'Upper body',L:'Lower body',C:'Core'}[r]||'Workout'), flip=r=>r==='L'?'U':'L';
 const date=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 let weekStart=1; const setWeekStart=n=>{weekStart=Number(n)===0?0:1};
 const parse=d=>new Date(d+'T12:00:00'),shift=(d,n)=>{let x=parse(d);x.setDate(x.getDate()+n);return date(x)},week=d=>shift(d,-((parse(d).getDay()-weekStart+7)%7));
 const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/86400000), validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(parse(d).getTime())&&date(parse(d))===d;
 const sortHistory=h=>[...h].sort((a,b)=>a.date.localeCompare(b.date)||(Number(a.time)||0)-(Number(b.time)||0));
 function fresh(){return {version:VERSION,library:clone(DEFAULT_LIBRARY),history:[],draft:null,sore:{},soreDates:{},profiles:{Gym:Object.keys(EQUIP),Home:['free','body','wheel'],PT:Object.keys(EQUIP)},profile:'Gym',first:'L',pt:'U',ptDay:3,days:[1,3,5],duration:35,ptDuration:45,priorities:['Lateral deltoids','Triceps'],essentials:[...ESS],variety:'balanced',theme:'system',overrides:{},planEdits:{},anchor:week(date()),updated:Date.now(),cardioLibrary:clone(CARDIO_DEFAULTS),cardioHistory:[],cardioDraft:null,cardioDays:{1:'Endurance',4:'Endurance',6:'Interval'},cardioOverrides:{},cardioMinutes:150,enduranceGoal:2,intensityGoal:1,restGoal:2,strengthGoal:3,strengthMinutes:115,checkins:{},focusUntil:'',essentialRules:{},timeOverrides:{},preferences:{},readinessOverrides:{},planProfiles:{},cardioPlanProfiles:{},weekStart:1,skipReasons:{},cardioRanges:{Endurance:[40,60],Interval:[30,40],'Higher intensity':[30,40]}}}
 function normalizeItem(x){return {...x,complete:x.complete!==false,sets:x.sets??'',reps:x.reps??'',weight:x.weight??'',duration:x.duration??'',variation:x.variation??'',variation2:x.variation2??'',notes:x.notes??'',setDetails:Array.isArray(x.setDetails)?x.setDetails:[]}}
 function migrate(old){
  const base=fresh();if(!old)return base;
  if(!Array.isArray(old.library)||!Array.isArray(old.history))throw Error('Invalid workout data');
  const legacy=!old.version;let lib=old.library.map(e=>{
   let def=DEFAULT_LIBRARY.find(x=>x.id===e.id);
   if(!def)return {...e,primaryCount:e.primaryCount||1};
   if(!legacy)return {...def,...e};
   // Preserve customized records; augment only built-in fields that match the v1 defaults.
   return {...def,...e,primaryCount:def.primaryCount||1,requires:e.requires??def.requires,extraVariation:e.extraVariation??def.extraVariation,
    variants:JSON.stringify(e.variants)===JSON.stringify(LEGACY_VARIANTS[e.id])?def.variants:e.variants,
    muscles:[...new Set([...e.muscles.map(m=>m==='Grip'?'Traps & grip':m),...def.muscles])]};
  });
  let profiles=old.profiles||base.profiles;
  if(legacy)profiles=Object.fromEntries(Object.entries(profiles).map(([k,a])=>[k,[...new Set([...a,...((k==='Gym'||k==='PT')&&a.includes('body')?['bench','bar','roman','platform','box']:[])])]]));
  let result={...base,...old,version:VERSION,library:lib,profiles,history:old.history.map((h,i)=>({...h,uid:h.uid||'legacy-'+(h.time||i)+'-'+i,items:h.items.map(normalizeItem)})),draft:old.draft?{...old.draft,retrospective:old.draft.retrospective??(!!old.draft.pt||!!old.draft.editingUid||old.draft.date<date()),items:old.draft.items.map(x=>({...normalizeItem(x),complete:!!x.complete}))}:null};
  // Preserve v1 workout snapshots. Soreness with unknown date expires instead of silently blocking recommendations forever.
  if(legacy)result.soreDates=Object.fromEntries(Object.keys(old.sore||{}).map(m=>[m,date()]));
  if(!result.planEdits||typeof result.planEdits!=='object'||Array.isArray(result.planEdits))result.planEdits={};
  if(!result.profiles[result.profile])result.profile=Object.keys(result.profiles)[0]||'Gym';
  for(const k of ['cardioLibrary','cardioHistory'])if(!Array.isArray(result[k]))result[k]=base[k];
  for(const k of ['checkins','cardioOverrides','essentialRules','timeOverrides','preferences','readinessOverrides','planProfiles','cardioPlanProfiles'])if(!result[k]||typeof result[k]!=='object'||Array.isArray(result[k]))result[k]={};
  setWeekStart(result.weekStart);return result;
 }

 const MAJOR={Chest:['Chest'],Back:['Middle back','Lats','Traps & grip','Lower back'],Shoulders:['Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff'],Biceps:['Biceps'],Triceps:['Triceps'],Quads:['Quads'],Hamstrings:['Hamstrings'],Glutes:['Glutes','Outer glutes'],Calves:['Calves'],Core:GROUPS.C};
 const CARDIO_TYPES=['Endurance','Interval','Higher intensity'];
 const CARDIO_FIELDS={speed:['Speed','mph'],incline:['Incline','%'],distance:['Distance','mi'],pace:['Pace','min/mi'],elevation:['Elevation gain','ft'],resistance:['Resistance','level'],level:['Level',''],floors:['Floors',''],cadence:['Cadence','rpm']};
 const CARDIO_DEFAULTS=[
 {id:'treadmill',name:'Treadmill walking',region:'L',equipment:['machine'],fields:['speed','incline','distance'],types:[...CARDIO_TYPES]},
 {id:'walking',name:'Outdoor walking',region:'L',equipment:['body'],fields:['distance','pace','elevation'],types:[...CARDIO_TYPES]},
 {id:'cycling',name:'Cycling',region:'L',equipment:['machine','body'],fields:['distance','speed','resistance','cadence'],types:[...CARDIO_TYPES]},
 {id:'stairs',name:'StairMaster',region:'L',equipment:['machine'],fields:['level','floors'],types:[...CARDIO_TYPES]},
 {id:'armbike',name:'Arm bike',region:'U',equipment:['machine'],fields:['resistance','speed','cadence'],types:['Endurance'],manualOnly:true}
 ];
 const priorityMuscles=(s,d=date())=>s.focusUntil&&s.focusUntil<d?[]:[...new Set((s.priorities||[]).flatMap(m=>MAJOR[m]||[m]))];
 const essentialRule=(s,id)=>({frequency:Math.max(1,Math.min(7,Number(s.essentialRules?.[id]?.frequency)||1)),first:!!s.essentialRules?.[id]?.first});
 const activePause=(pause,d=date())=>!!pause&&(pause==='indefinite'||(validDate(pause)&&pause>=d));
 const excluded=(e,d=date())=>!!e.archived||activePause(e.pauseUntil,d);
 const variationExcluded=(e,x,d=date())=>activePause(e.pausedVariations?.[variationKey(x)],d);
 const checkin=(s,d=date())=>s.checkins?.[d]||null;
 const READINESS_LABELS=['Normal','Adjusted','Lighter','Recovery'];
 const READINESS_OVERRIDES={normal:0,adjusted:1,lighter:2,recovery:3};
 function readiness(s,d=date()){
  const c=checkin(s,d),energy=Number(c?.energy)||0,sleep=Number(c?.sleep)||0,energyLabels=['Not recorded','Exhausted','Very tired','Somewhat tired','Good','Great'],sleepLabels=['Not recorded','Poor','Fair','Good','Great'];
  const recent=[0,1,2].map(i=>checkin(s,shift(d,-i))),low=recent.filter(x=>Number(x?.energy)>0&&Number(x.energy)<=2).length;
  const tired=recent.every(x=>Number(x?.energy)>0&&Number(x.energy)<=3),reasons=[];
  let autoLevel=energy===1?3:energy===2?(sleep===1?3:2):energy===3?(sleep===1?2:sleep===2?1:0):sleep===1?1:0;
  if(c)reasons.push('Energy: '+energyLabels[energy]+'. Sleep: '+sleepLabels[sleep]+'.');
  else reasons.push('No check-in for this date; the plan is provisional.');
  if(c&&(energy>0||sleep>0)){
   if(low>=2){autoLevel=3;reasons.push('Very tired or exhausted on two of the last three dates.')}
   else if(tired){autoLevel=Math.min(3,autoLevel+1);reasons.push('Three consecutive days of fatigue; one level more conservative.')}
   else if(energy>=4&&Number(recent[1]?.energy)>0&&Number(recent[1]?.energy)<=2){autoLevel=Math.max(1,autoLevel);reasons.push('Energy has improved since yesterday; ease back into your routine.')}
  }
  const override=s.readinessOverrides?.[d],manual=Object.hasOwn(READINESS_OVERRIDES,override),level=manual?READINESS_OVERRIDES[override]:autoLevel;
  if(manual)reasons.push('You chose '+READINESS_LABELS[level].toLowerCase()+' for this date. Original check-in: '+READINESS_LABELS[autoLevel].toLowerCase()+'.');
  return {energy,sleep,level,label:READINESS_LABELS[level],autoLevel,autoLabel:READINESS_LABELS[autoLevel],adjusted:level===1,reduced:level===2,rest:level===3,recorded:!!c,rated:energy>0||sleep>0,low,tired,manual,override:manual?override:null,reasons};
 }
 function profileFor(s,d=date(),kind='solo'){const candidate=(kind==='cardio'?s.cardioPlanProfiles?.[d]:s.planProfiles?.[d])||(kind==='pt'&&s.profiles.PT?'PT':s.profile);return Object.hasOwn(s.profiles,candidate)?candidate:s.profile}
 function intentionalRecovery(s,d=date()){return s.readinessOverrides?.[d]==='recovery'}
 function requestedDuration(s,d=date(),pt=false,requested=null){return Number(requested)||Number(s.timeOverrides?.[d]||(pt?s.ptDuration:s.duration))||35}
 function durationFor(s,d=date(),pt=false,requested=null){const normal=requestedDuration(s,d,pt,requested);return !pt&&readiness(s,d).reduced?Math.min(normal,20):normal}
 function exerciseTarget(s,d=date(),requested=null){return readiness(s,d).rest?0:Math.max(1,Math.min(8,Math.round(durationFor(s,d,false,requested)/6)))}
 function suggestionSummary(s,d,profile,items,requested=null){
  const wanted=requestedDuration(s,d,false,requested),effective=durationFor(s,d,false,requested),target=exerciseTarget(s,d,requested),read=readiness(s,d),reasons=[];
  if(read.rest)reasons.push('Recovery is suggested instead of an automatic strength workout.');
  else if(read.reduced)reasons.push(wanted===effective?'Your check-in suggests lighter training; your chosen '+wanted+' min is already within that shorter target.':'Your check-in suggests a lighter session: '+effective+' min instead of '+wanted+' min.');
  if(read.adjusted)reasons.push('Adjusted session: keep your requested time, choose comfortable effort and favor less demanding movements when practical.');
  if(read.manual)reasons.push('Your chosen readiness level applies to this date only; muscle soreness restrictions still apply.');
  if(items.length<target){reasons.push('Only '+items.length+' suitable exercise'+(items.length===1?'':'s')+' selected for '+profile+'. Equipment, soreness, paused exercises and balance / rotation rules can limit the selection. No filler exercises added.');}
  if(items.length>target&&read.reduced)reasons.push('Your saved exercise choices exceed the lighter-session target. Review them before starting.');
  return {wanted,effective,target,reasons};
 }
 function essentialCounts(s,d=date(),extra=[]){let map={};const add=items=>{for(let id of new Set(items.filter(x=>x.complete!==false).map(x=>x.id)))map[id]=(map[id]||0)+1};for(const h of s.history.filter(h=>h.date>=week(d)&&h.date<=d))add(h.items);if(extra.length)add(extra.map(x=>({...x,complete:true})));return map}
 function essentialOutstanding(s,id,d=date()){return (essentialCounts(s,d)[id]||0)<essentialRule(s,id).frequency}
 function majorMetrics(s,start,end=date(),extra=[]){let m=metrics(s,start,end);for(const x of extra){(x.muscles||[]).forEach((g,i)=>{let v=m[g]||={hits:0,primary:0,secondary:0,sets:0,unknown:0};v.hits++;v[i<(x.primaryCount||1)?'primary':'secondary']++})}let out={};for(const [name,gs] of Object.entries(MAJOR)){let a=gs.map(g=>m[g]).filter(Boolean);out[name]={hits:a.reduce((n,v)=>n+v.hits,0),primary:a.reduce((n,v)=>n+v.primary,0),secondary:a.reduce((n,v)=>n+v.secondary,0)}}return out}
 function lastTrained(s,m,d=date()){return sortHistory(s.history.filter(h=>h.date<=d)).reverse().find(h=>h.items.some(x=>x.complete!==false&&(x.muscles||s.library.find(e=>e.id===x.id)?.muscles||[]).includes(m)))?.date||null}
 function availableCombinations(e,s,profile=s.profile,d=date()){return allCombinations(e,s,profile).filter(x=>!variationExcluded(e,x,d))}
 function canSuggest(e,s,profile=s.profile,d=date()){return !excluded(e,d)&&availability(e,s,profile)&&!e.muscles.some(m=>soreness(s,m,d)>=3)&&availableCombinations(e,s,profile,d).length>0}
 function cardioSoreness(s,e,d){const ms=e.region==='B'?[...GROUPS.U,...GROUPS.L]:GROUPS[e.region]||[];return Math.max(0,...ms.map(m=>soreness(s,m,d)))}
 function cardioCandidates(s,type,d=date(),{ignoreRecovery=false,profile=profileFor(s,d,'cardio')}={}){
  const a=s.profiles[profile]||[];
  const eligible=s.cardioLibrary.filter(e=>!excluded(e,d)&&!e.manualOnly&&(!e.allowedProfiles||e.allowedProfiles.includes(profile))&&(e.types||CARDIO_TYPES).includes(type)&&(!e.equipment?.length||e.equipment.some(k=>a.includes(k))));
  // Moderate soreness does not automatically cancel endurance. Higher soreness, or
  // moderate soreness before hard cardio, requires review. Manual-only activities stay excluded.
  if(ignoreRecovery)return eligible;
  return eligible.filter(e=>cardioSoreness(s,e,d)<(type==='Endurance'?3:2)).sort((a,b)=>cardioSoreness(s,a,d)-cardioSoreness(s,b,d)||(cardioSoreness(s,a,d)>=2?Number(['walking','treadmill'].includes(b.id))-Number(['walking','treadmill'].includes(a.id)):0));
 }
 function cardioStats(s,d=date()){let h=s.cardioHistory.filter(x=>x.date>=week(d)&&x.date<=d),strength=s.history.filter(x=>x.date>=week(d)&&x.date<=d&&!x.supplemental),active=new Set([...h,...s.history.filter(x=>x.date>=week(d)&&x.date<=d)].map(x=>x.date));let elapsed=daysBetween(week(d),d)+1;
 return {endurance:h.filter(x=>x.type==='Endurance').length,intensity:h.filter(x=>['Interval','Higher intensity'].includes(x.type)).length,minutes:h.reduce((n,x)=>n+(number(x.duration)||0),0),strength:strength.length,strengthMinutes:strength.reduce((n,x)=>n+(number(x.minutes)||0),0),strengthUnknown:strength.filter(x=>number(x.minutes)===null).length,rest:Math.max(0,elapsed-active.size),active:[...active]}}
 function combinedSchedule(s,start=week(date()),count=14,today=date()){
  let requestedStart=start,offset=daysBetween(week(start),start);start=week(start);let strength=schedule(s,start,count+offset,today),out=[],state={};
  for(const st of strength){let d=st.date,w=week(d);if(!state[w]){
   const past=shift(w,-1),stats=cardioStats(s,shift(w,6)),allS=schedule(s,w,7,today);
   state[w]={actual:stats,active:new Set([...stats.active,...allS.filter(x=>x.status==='planned').map(x=>x.date)]),assigned:{Endurance:0,Intensity:0},minutes:stats.minutes};
   // Reserve all strength dates before allocating cardio so an extra automatic session cannot consume a protected rest day.
  }
  let ws=state[w],logged=s.cardioHistory.filter(x=>x.date===d),ov=s.cardioOverrides?.[d],type=ov?.skip?null:ov?.type||s.cardioDays?.[parse(d).getDay()]||null;
  let status=logged.length?'done':ov?.skip?(ov.movedTo?'rescheduled':'skipped'):type?(d<today?'missed':'planned'):'none',reason='',activity=null,read=readiness(s,d),future=d>today&&!read.recorded,provisional=false,light=false,adjusted=false,suggestedType=type,profile=profileFor(s,d,'cardio');
  const todayRead=readiness(s,today),recentRecovery=todayRead.rest||todayRead.reduced||todayRead.adjusted||[...GROUPS.U,...GROUPS.L].some(m=>soreness(s,m,today)>=2);
  if(future&&!read.manual)read={...read,rest:false,reduced:false,adjusted:false};
  if(status==='planned'){
   const originalType=type,keyFor=t=>t==='Endurance'?'Endurance':'Intensity',reserved=k=>Object.entries(s.cardioOverrides||{}).filter(([dt,o])=>dt>d&&dt<=shift(w,6)&&!o.skip&&o.type&&keyFor(o.type)===k&&!s.cardioHistory.some(h=>h.date===dt)&&!intentionalRecovery(s,dt)).length,remaining=k=>Math.max(0,(k==='Endurance'?s.enduranceGoal:s.intensityGoal)-(k==='Endurance'?ws.actual.endurance:ws.actual.intensity)-ws.assigned[k]-reserved(k));
   const sameStrength=['planned','done'].includes(st.status)||s.history.some(h=>h.date===d);
   if(!ov&&remaining(keyFor(type))===0){let other=type==='Endurance'?'Interval':'Endurance';if(remaining(keyFor(other))>0)type=other;else if(ws.minutes<s.cardioMinutes)type='Endurance';else {status='target';reason='All weekly cardio goals met or allocated';}}
   if(!ov&&status==='planned'&&type!=='Endurance'&&sameStrength&&remaining('Endurance')>0)type='Endurance';
   suggestedType=type;
   if(status==='target'){}
   else if(read.rest){status=intentionalRecovery(s,d)?'intentional':'recovery';reason=intentionalRecovery(s,d)?'Intentional recovery day — you chose rest.':'Your check-in suggests recovery rather than this session. Rest, reschedule or log what you actually did.'}
   else if(!ov&&!ws.active.has(d)&&ws.active.size>=7-s.restGoal){status='rest';reason='Protected rest day'}
   else if(!ov&&type!=='Endurance'&&!read.adjusted&&!read.reduced&&(['planned','done'].includes(st.status)||s.history.some(h=>h.date===d))){status='rest';reason='Avoid stacking harder cardio with strength'}
   else{
    const select=(choices)=>ov?.activityId?choices.find(x=>x.id===ov.activityId)||null:choices[0]||null;
    const ignoreRecovery=future&&!read.manual;
    let eligible=cardioCandidates(s,type,d,{ignoreRecovery:true,profile}),choices=cardioCandidates(s,type,d,{ignoreRecovery,profile});
    if(!ignoreRecovery&&type!=='Endurance'&&(read.adjusted||read.reduced||!select(choices)&&select(eligible))){
     const easier=cardioCandidates(s,'Endurance',d,{profile});
     if(select(easier)){suggestedType='Endurance';choices=easier;}
    }
    activity=select(choices);
    // If the original hard activity is unsuitable and an easier alternative is not available,
    // retain the session for review; never recommend hard cardio under lighter readiness.
    if(!ignoreRecovery&&type!=='Endurance'&&suggestedType===type&&(read.adjusted||read.reduced))activity=null;
    if(activity){
     ws.assigned[keyFor(suggestedType)]++;ws.active.add(d);
     light=!ignoreRecovery&&(read.reduced||cardioSoreness(s,activity,d)>=2);
     adjusted=!ignoreRecovery&&(read.adjusted||suggestedType!==type);
     provisional=future&&recentRecovery&&daysBetween(today,d)<=2;
     if(light)reason='Lighter endurance option based on your check-in or local soreness. Only if comfortable; rest or reschedule if soreness worsens.';
     else if(adjusted)reason=suggestedType!==type?'Your '+type.toLowerCase()+' session stays planned; an easier endurance option is suggested for today.':'Adjusted session: keep the normal duration target with comfortable effort.';
     else if(provisional)reason='Still planned. Reassess with your check-in on that day.';
     if(type!==originalType)reason='Changed from '+originalType.toLowerCase()+' to '+type.toLowerCase()+' to address remaining weekly goals. '+reason;
    }else{
     status='review';let possible=ov?.activityId?eligible.some(x=>x.id===ov.activityId):eligible.length>0;
     reason=possible?'Recovery or soreness limits this cardio recommendation. Recover or choose a suitable alternative; the planned session remains visible.':'No eligible activity for this profile and session type. Review equipment or activity restrictions.';
    }
   }
  }
  if(intentionalRecovery(s,d)&&!logged.length&&!ov?.skip) {status='intentional';reason='Intentional recovery day — you chose rest.';activity=null;}
  let minutes=ov?.minutes??'',durationReason='';
  if(status==='planned'&&activity){let range=s.cardioRanges?.[suggestedType]|| (suggestedType==='Endurance'?[40,60]:[30,40]),lo=Math.max(5,Number(range[0])||30),hi=Math.max(lo,Number(range[1])||60);if(activity.maxMinutes)hi=Math.min(hi,activity.maxMinutes);lo=Math.min(lo,hi);let left=Math.max(0,s.cardioMinutes-ws.minutes),slots=Math.max(1,s.enduranceGoal+s.intensityGoal-ws.actual.endurance-ws.actual.intensity-ws.assigned.Endurance-ws.assigned.Intensity+1);let er=s.cardioRanges?.Endurance||[40,60],ir=s.cardioRanges?.Interval||[30,40],hr=s.cardioRanges?.['Higher intensity']||ir,mean=x=>(Number(x[0])+Number(x[1]))/2,im=(mean(ir)+mean(hr))/2,baseTotal=mean(er)*s.enduranceGoal+im*s.intensityGoal,baseline=Math.max(lo,Math.round(((mean(range)*s.cardioMinutes/(baseTotal||s.cardioMinutes||1))||lo)/5)*5),desired=Math.min(baseline,Math.round(left/slots/5)*5);let recentHard=s.cardioHistory.some(h=>h.date<d&&daysBetween(h.date,d)<=2&&h.type!=='Endurance');let sameDay=['planned','done'].includes(st.status);let cap=light||recentHard||sameDay?Math.max(5,Math.min(hi,light?30:hi-10)):hi;let suggested=Math.min(cap,Math.max(lo,desired));durationReason=left+' min remaining before this session; '+(light?'lighter recovery option':recentHard?'recent harder cardio':sameDay?'strength on same day':'preferred duration range')+'. No catch-up required.';if(number(minutes)===null)minutes=suggested;else if(light&&Number(minutes)>suggested){durationReason='Your saved '+minutes+' min plan is unchanged; a shorter option is shown. '+durationReason;minutes=suggested}else durationReason='Your manual duration; '+durationReason;ws.minutes+=Number(minutes)||0;}
  out.push({...st,cardio:{date:d,type,status,activity,reason,logged,minutes,durationReason,provisional,light,adjusted,suggestedType,profile,explicit:!!ov},rest:!['done','planned'].includes(st.status)&&!['done','planned'].includes(status)&&!(st.actual?.length)})
  }return out.filter(x=>x.date>=requestedStart)
 }
 function muscleNames(s){return [...new Set([...Object.values(GROUPS).flat(),...s.library.flatMap(x=>x.muscles),...s.history.flatMap(h=>h.items.flatMap(x=>(x.muscles||[]).map(m=>m==='Grip'?'Traps & grip':m)))])]}
 function entries(s,start,end=date()){return sortHistory(s.history.filter(h=>h.date>=start&&h.date<=end)).flatMap(h=>h.items.filter(x=>x.complete!==false))}
 function credit(x){let n=(x.setDetails||[]).filter(a=>String(a.reps??'').trim()!==''||String(a.weight??'').trim()!==''||String(a.duration??'').trim()!=='').length;return n|| (String(x.sets??'').trim()!==''&&Number(x.sets)>0?Number(x.sets):null)}
 function metrics(s,start,end=date()){let out={};for(const x of entries(s,start,end)){const def=s.library.find(e=>e.id===x.id);let ms=x.muscles||def?.muscles||[],n=credit(x);ms.forEach((raw,i)=>{let m=raw==='Grip'?'Traps & grip':raw,a=out[m]||={hits:0,primary:0,secondary:0,sets:0,unknown:0};a.hits++;let primary=i<(x.primaryCount||def?.primaryCount||1);a[primary?'primary':'secondary']++;if(n===null)a.unknown++;else a.sets+=n*(primary?1:.5)})}return out}
 function muscleHistory(s,groups,start,end=date()){
  const wanted=new Set(groups),sessions=[],normalize=m=>m==='Grip'?'Traps & grip':m;
  for(const h of sortHistory(s.history.filter(h=>h.date>=start&&h.date<=end)).reverse()){
   let items=[];
   for(const x of h.items.filter(x=>x.complete!==false)){
    const def=s.library.find(e=>e.id===x.id),ms=x.muscles||def?.muscles||[],n=x.primaryCount||def?.primaryCount||1;
    const primary=ms.slice(0,n).map(normalize).filter(m=>wanted.has(m)),secondary=ms.slice(n).map(normalize).filter(m=>wanted.has(m));
    if(primary.length||secondary.length)items.push({...x,name:x.name||def?.name||'Exercise',primary,secondary});
   }
   if(items.length)sessions.push({date:h.date,uid:h.uid,pt:h.pt,region:h.region,supplemental:h.supplemental,items});
  }
  return {sessions,exercises:new Set(sessions.flatMap(h=>h.items.map(x=>x.id))).size,variations:new Set(sessions.flatMap(h=>h.items.map(x=>x.id+'|'+variationKey(x)))).size};
 }
 function doneEss(s,d=date()){return new Set(s.essentials.filter(id=>!essentialOutstanding(s,id,d)))}
 function soreness(s,m,d=date()){let c=checkin(s,d);if(c&&Object.hasOwn(c.soreness||{},m))return Number(c.soreness[m]||0);if(c)return 0;let t=s.soreDates[m];return t&&daysBetween(t,d)>=0&&daysBetween(t,d)<=2?Number(s.sore[m]||0):0}
 function availability(e,s,profile=s.profile){let a=s.profiles[profile]||[];return (!e.allowedProfiles||e.allowedProfiles.includes(profile))&&e.equipment.some(k=>a.includes(k))&&(!e.requires||a.includes(e.requires))}
 function variants(e,s,profile=s.profile){let a=s.profiles[profile]||[];return (e.variants||[]).filter(v=>(v!=='Kettlebell'||a.includes('free'))&&(v!=='Bodyweight'||a.includes('body')))}
 function planned(s,d){let o=s.overrides[d];if(o)return o.kind==='skip'?null:o;let day=parse(d).getDay();return s.days.includes(day)?{kind:day===Number(s.ptDay)?'pt':'solo'}:null}
 function latest(s,d=date(),excludeUid=null){return sortHistory(s.history.filter(h=>h.date<=d&&h.uid!==excludeUid&&!h.supplemental&&['U','L'].includes(h.region))).at(-1)}
 function schedule(s,start=week(date()),count=14,today=date()){
  if(start>today){let base=week(today),offset=daysBetween(base,start);return schedule(s,base,offset+count,today).slice(offset)}
  let out=[],weeklyAssigned={},previous=latest(s,shift(start,-1))?.region||null;
  const pastPT=sortHistory(s.history.filter(h=>h.pt&&h.date<start)).at(-1);
  // s.pt is the next PT after the latest actual PT. For retrospective weeks use the logged PT as anchor.
  let ptNext=pastPT?flip(pastPT.region):s.pt;const latestPt=sortHistory(s.history.filter(h=>h.pt&&h.date<=today)).at(-1);if(!latestPt||latestPt.date<start)ptNext=s.pt;

  for(let i=0;i<count;i++){
   let d=shift(start,i),actual=sortHistory(s.history.filter(h=>h.date===d&&!h.supplemental)),p=planned(s,d),override=s.overrides[d];
   if(actual.length){let last=actual.at(-1);previous=last.region;for(const h of actual)if(h.pt)ptNext=h.uid===latestPt?.uid?s.pt:flip(h.region);out.push({date:d,kind:last.pt?'pt':'solo',region:last.region,status:'done',actual});continue}
   if(intentionalRecovery(s,d)&&p?.kind!=='pt'&&override?.kind!=='skip'){out.push({date:d,kind:'recovery',status:'intentional',reason:'Intentional recovery day',region:p?.region||null});continue}
   if(d<today){out.push({date:d,kind:override?.kind==='skip'?'skip':p?.kind||'rest',status:override?.kind==='skip'?(override.movedTo?'rescheduled':'skipped'):p?'missed':'rest'});continue}
   if(p?.kind==='solo'&&readiness(s,d).rest){out.push({date:d,kind:'recovery',status:'recovery',reason:'Readiness check-in — recovery suggested',region:p.region||null});continue}
   if(p?.kind==='solo'&&!override&&!s.planEdits?.[d]?.custom){let w=week(d),actualCount=s.history.filter(h=>!h.supplemental&&h.date>=w&&h.date<=shift(w,6)).length,remainingPT=Array.from({length:7},(_,i)=>shift(w,i)).filter(dt=>dt>=d&&planned(s,dt)?.kind==='pt'&&!s.history.some(h=>h.date===dt&&!h.supplemental)).length;if(actualCount+(weeklyAssigned[w]||0)+remainingPT>=Math.min(s.strengthGoal,7-s.restGoal)){out.push({date:d,kind:'rest',status:'rest'});continue}}
   if(!p){out.push({date:d,kind:override?.kind==='skip'?'skip':'rest',status:override?.kind==='skip'?(override.movedTo?'rescheduled':'skipped'):'rest'});continue}
   let r=p.region||(p.kind==='solo'&&s.planEdits?.[d]?.custom?s.planEdits[d].region:null)||(p.kind==='pt'?ptNext:previous?flip(previous):null);
   if(!r){let upcoming=null,soloCount=1;for(let j=1;j<=14;j++){let q=planned(s,shift(d,j));if(q?.kind==='pt'){upcoming={steps:soloCount,region:q.region||ptNext};break}if(q?.kind==='solo')soloCount++}r=upcoming?(upcoming.steps%2?flip(upcoming.region):upcoming.region):s.first}
   let conflict=!!previous&&previous===r;out.push({date:d,kind:p.kind,region:r,status:'planned',conflict});previous=r;if(p.kind==='pt')ptNext=flip(r);weeklyAssigned[week(d)]=(weeklyAssigned[week(d)]||0)+1;
  }return out;
 }
 function family(e){return [0,1,2].includes(e.id)?'chest push':[7,8,9,10].includes(e.id)?'horizontal pull':[11,12].includes(e.id)?'vertical pull':[17,18,19].includes(e.id)?'triceps':[15,16].includes(e.id)?'biceps':[21,22,23,24].includes(e.id)?'knee dominant':[27,28].includes(e.id)?'glute isolation':[38,40,41].includes(e.id)?'anti-extension':[33,34].includes(e.id)?'jump':null}
 function suggest(s,r,d=date(),profile=s.profile,exclude=[],limit=null,requested=null){
  if(readiness(s,d).rest)return [];
  const target=Math.max(0,Math.min(limit??exerciseTarget(s,d,requested),exerciseTarget(s,d,requested)));
  const hist=entries(s,shift(d,-27),d),weekly=entries(s,week(d),d),priorities=priorityMuscles(s,d),picked=[],load={},used=new Set();
  const major=majorMetrics(s,week(d),d),direct=e=>e.muscles.slice(0,e.primaryCount||1),focus=e=>direct(e).some(m=>priorities.includes(m));
  const focusDue=e=>focus(e)&&direct(e).some(m=>priorities.includes(m)&&new Set(s.history.filter(h=>h.date>=week(d)&&h.date<=d&&h.items.some(x=>x.complete!==false&&direct({...x,muscles:x.muscles||[]}).includes(m))).map(h=>h.date)).size<2);
  let pool=s.library.filter(e=>(e.region===r||e.region==='C')&&canSuggest(e,s,profile,d)&&!exclude.includes(e.id));
  for(let id of exclude){let e=s.library.find(x=>x.id===id);if(e&&family(e))used.add(family(e))}
  function rank(e){let urgent=s.essentials.includes(e.id)&&essentialOutstanding(s,e.id,d),ms=e.muscles,prim=direct(e),groups=Object.keys(MAJOR).filter(g=>MAJOR[g].some(m=>prim.includes(m))),gap=groups.filter(g=>!major[g]?.primary&&!picked.some(x=>direct(x).some(m=>MAJOR[g].includes(m)))),priority=focusDue(e)&&picked.filter(x=>x.focusPriority).length<2,repeat=weekly.some(x=>x.id===e.id),last=sortHistory(s.history.filter(h=>h.date<=d&&h.items.some(x=>x.id===e.id&&x.complete!==false))).at(-1),age=last?daysBetween(last.date,d):28;
   let score=(urgent?16:0)+(e.region===r?5:0)+(priority?3:0)+gap.length*7+prim.reduce((n,m)=>n+(load[m]? -8*load[m]:3)-soreness(s,m,d)*4,0)+ms.slice(prim.length).reduce((n,m)=>n-(load[m]||0)*1.5-soreness(s,m,d),0)+(repeat?-4:0)+Math.min(age,21)*.15;
   if(phase(e)===0&&!picked.some(x=>phase(x)===0))score+=4;
   if(readiness(s,d).adjusted||readiness(s,d).reduced){if(phase(e)===-1)score-=18;}
   if(prim.some(m=>soreness(s,m,d)>=2)&&pool.some(x=>x.id!==e.id&&direct(x).every(m=>soreness(s,m,d)<2)))score-=8;
   let reason=urgent?'Weekly essential':priority?'Focus area · '+prim.filter(m=>priorities.includes(m)).join(' / '):gap.length?'Covers '+gap.join(' & '):last?'Rotation · last performed '+last.date:'Variety & balance';
   return {score,reason,focusPriority:priority,priority:priority||(urgent&&essentialRule(s,e.id).first)};
  }
  while(pool.length&&picked.length<target){let ranked=pool.filter(e=>(!family(e)||!used.has(family(e)))&&(e.region!=='C'||picked.filter(x=>x.region==='C').length<1)&&direct(e).every(m=>(load[m]||0)<2)).map(e=>({...e,...rank(e)})).sort((a,b)=>b.score-a.score||a.id-b.id);if(!ranked.length)break;let e=ranked[0];if(e.score<0&&picked.length>=2)break;
   let choices=availableCombinations(e,s,profile,d),last=hist.filter(x=>x.id===e.id).at(-1),want=priorities.includes('Glutes')&&e.focusPriority?/far stance|long step/i:priorities.includes('Quads')&&e.focusPriority?/close stance|short step/i:null;
   let chosen=(want&&choices.find(x=>want.test(x.variation+' '+x.variation2)))||choices.find(x=>!last||variationKey(x)!==variationKey(last))||choices[0];
   let complementary=!readiness(s,d).adjusted&&!readiness(s,d).reduced&&[24,15,0,38].includes(e.id)&&e.focusPriority&&target>=5&&picked.length<3?choices.find(x=>x.variation!==chosen.variation&&x.variation2===chosen.variation2):null; picked.push({...e,suggestedVariation:chosen.variation,suggestedVariation2:chosen.variation2,complementary:complementary||null});pool=pool.filter(x=>x.id!==e.id);e.muscles.forEach((m,i)=>load[m]=(load[m]||0)+(i<(e.primaryCount||1)?1:.35));if(family(e))used.add(family(e));
  }return sequence(picked);
 }
 // Execution order is independent of recommendation rank: compound/power, isolation, then core/stability.
 const FILTERS={'All':null,'Chest':['Chest'],'Shoulders':['Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff'],'Back':['Middle back','Lats','Traps & grip','Lower back'],'Arms':['Biceps','Triceps','Forearms','Traps & grip'],'Core':GROUPS.C,'Quads':['Quads'],'Hamstrings':['Hamstrings'],'Glutes':['Glutes','Outer glutes'],'Hips':['Outer glutes','Inner thighs','Hip flexors','Hip rotators'],'Calves':['Calves','Shins']};
 const compoundIds=new Set([0,1,2,3,7,8,9,10,11,12,13,21,22,23,24,26,33,34]);
 const stabilityIds=new Set([5,6,29,31,39,43]);
 function phase(e){return e.region==='C'||stabilityIds.has(e.id)?2:[33,34,26].includes(e.id)?-1:compoundIds.has(e.id)?0:1}
 function sequence(a){return [...a].sort((x,y)=>phase(x)-phase(y)||Number(!!y.priority)-Number(!!x.priority))}
 function matchesGroup(e,g){return !FILTERS[g]||FILTERS[g].some(m=>e.muscles.includes(m))||(g==='Core'&&e.region==='C')}
 function recentIds(s,limit=8){return [...new Set(sortHistory(s.history).reverse().flatMap(h=>h.items.filter(x=>x.complete!==false).slice().reverse().map(x=>x.id)))].slice(0,limit)}
 function variationKey(e){
  let a=String(e.variation??e.suggestedVariation??'').trim(),b=String(e.variation2??e.suggestedVariation2??'').trim();
  if(e.id===38){if(a==='High')a='High plank (hands)';if(a==='Forearm')a='Forearm plank'}
  return JSON.stringify([a,b]);
 }
 function variationLabel(key){try{let a=JSON.parse(key);return a.filter(Boolean).join(' · ')||'No variation recorded'}catch{return 'No variation recorded'}}
 function allCombinations(e,s,profile=s.profile,unrestricted=false){let a=unrestricted?(e.variants||[]):variants(e,s,profile),b=e.extraVariation?.options||[];if(!a.length)a=[''];if(!b.length)b=[''];return a.flatMap(variation=>b.map(variation2=>({variation,variation2})))}
 function usedCombinations(e,items){return new Set(items.filter(x=>x.id===e.id).map(variationKey))}
 function nextVariation(s,e,items=[],profile=s.profile,unrestricted=false,reference=null){
  let choices=allCombinations(e,s,profile,unrestricted),used=usedCombinations(e,items),left=choices.filter(x=>!used.has(variationKey(x)));
  // Prefer a different stance or movement when adding a second variation, then loading.
  if(reference)left.sort((a,b)=>Number(b.variation!==reference.variation)-Number(a.variation!==reference.variation));
  const last=sortHistory(s.history).reverse().flatMap(h=>h.items.filter(x=>x.complete!==false).slice().reverse()).find(x=>x.id===e.id);
  if(!reference&&last){let match=left.find(x=>variationKey(x)===variationKey(last));if(match)return match}
  if(reference||items.some(x=>x.id===e.id))return left[0]||null;
  // A single available combination can be filled automatically. Otherwise ask what the user actually did.
  if(choices.length===1)return choices[0];
  return {variation:'',variation2:''};
 }
 function number(v){if(v===null||v===undefined||String(v).trim()==='')return null;let n=Number(v);return Number.isFinite(n)&&n>=0?n:null}
 function hasDetails(x){return ['sets','reps','weight','duration'].some(k=>number(x[k])!==null)||(x.setDetails||[]).some(a=>['reps','weight','duration'].some(k=>number(a[k])!==null))}
 function lastPerformance(s,e){let key=variationKey(e);return sortHistory(s.history).reverse().flatMap(h=>h.items.filter(x=>x.complete!==false).slice().reverse().map(x=>({...x,loggedDate:h.date}))).find(x=>x.id===e.id&&variationKey(x)===key&&hasDetails(x))}
 function draftItem(s,e,opts={}){return {...clone(e),complete:!!opts.complete,sets:'',reps:'',weight:'',duration:'',notes:'',variation:opts.variation??e.suggestedVariation??'',variation2:opts.variation2??e.suggestedVariation2??'',setDetails:[],reason:e.reason||''}}
 function manualItem(s,e,d,items=d.items||[],reference=null){let choice=nextVariation(s,e,items,d.profile||s.profile,!!d.pt||!!d.retrospective,reference);return choice?draftItem(s,e,{...choice,complete:!!d.pt||!!d.retrospective||!!d.editingUid}):null}
 function isAssisted(e){return e.id===12||/assist(ed|ance)/i.test(e.name)}
 function isWeighted(e,variant=''){let a=e.equipment||[];return (a.includes('free')||a.includes('machine'))&&!/bodyweight/i.test(variant)}
 // Location/equipment identity is part of comparison. Historical records before v1.5.0
 // did not retain the session profile. Keep those separate and label them unknown.
 function equipmentKey(e){return JSON.stringify([...(e.equipment||[])].sort())+'|'+(e.requires||'')}
 function variantKnown(e,def=e){let [v1,v2]=JSON.parse(variationKey(e));return (!(e.variants||def.variants||[]).length||!!v1)&&(!(e.extraVariation?.options||def.extraVariation?.options||[]).length||!!v2)}
 function profileKey(profile){return String(profile||'')}
 function previousPerformance(s,e,{d=date(),profile='',excludeUid=null,details=true}={}){
  if(!variantKnown(e))return null;
  const matches=sortHistory(s.history.filter(h=>h.uid!==excludeUid&&h.date<=d)).reverse().flatMap(h=>h.items.slice().reverse().filter(x=>x.complete!==false&&x.id===e.id&&variationKey(x)===variationKey(e)&&equipmentKey(x)===equipmentKey(e)&&(!details||hasDetails(x))).map(x=>({...x,loggedDate:h.date,loggedProfile:h.profile||'',loggedUid:h.uid})));
  return matches.find(x=>profileKey(x.loggedProfile)===profileKey(profile))||matches.find(x=>!x.loggedProfile)||null;
 }
 function comparableRows(x){
  const rows=(x.setDetails||[]).filter(a=>['reps','weight','duration'].some(k=>number(a[k])!==null));return rows.length?rows:[x]
 }
 function personalRecords(s,end=date()){
  const history=sortHistory(s.history.filter(h=>h.date<=end&&!String(h.uid||'').startsWith('projection-'))),prior=new Map(),events=[];
  for(const h of history){
   const byKey=new Map();
   for(const x of h.items.filter(x=>x.complete!==false&&variantKnown(x,s.library.find(e=>e.id===x.id)||x))){
    if(!Array.isArray(x.equipment)||!x.equipment.length)continue;
    const key=JSON.stringify([x.id,variationKey(x),equipmentKey(x),profileKey(h.profile)]),entry=byKey.get(key)||{x,points:[],holds:[]},assisted=isAssisted(x),loaded=isWeighted(x,variationLabel(variationKey(x)))||assisted;
    for(const a of comparableRows(x)){
     const reps=number(a.reps),weight=number(a.weight),duration=number(a.duration),w=loaded?weight:(weight===null?0:weight);
     if(reps!==null&&reps>0&&w!==null&&(!loaded||assisted||w>0))entry.points.push({reps,weight:w,force:assisted?-w:w});
     if(duration!==null&&duration>0&&w!==null&&(!loaded||assisted||w>0))entry.holds.push({duration,weight:w});
    }
    byKey.set(key,entry);
   }
   for(const [key,now] of byKey){
    const old=prior.get(key)||{points:[],holds:new Map()},x=now.x,assisted=isAssisted(x),meta={uid:h.uid,date:h.date,id:x.id,name:x.name,variation:variationKey(x),profile:h.profile||'',assisted};
    const dominates=(a,b)=>a.force>=b.force&&a.reps>=b.reps&&(a.force>b.force||a.reps>b.reps),covers=(a,b)=>a.force>=b.force&&a.reps>=b.reps;
    const unique=arr=>[...new Map(arr.map(p=>[p.force+'|'+p.reps,p])).values()],front=arr=>unique(arr).filter(a=>!arr.some(b=>dominates(b,a)));
    const bestNow=front(now.points);
    for(const point of bestNow){
     if(old.points.some(p=>covers(p,point)))continue;
     const candidates=old.points.filter(p=>dominates(point,p));
     if(!candidates.length)continue; // New rep/load combination alone is not a record.
     const sameLoad=candidates.filter(p=>p.force===point.force).sort((a,b)=>b.reps-a.reps)[0],sameReps=candidates.filter(p=>p.reps===point.reps).sort((a,b)=>b.force-a.force)[0],both=candidates.filter(p=>p.force!==point.force&&p.reps!==point.reps).sort((a,b)=>b.reps-a.reps||b.force-a.force)[0];
     let p=sameReps||sameLoad||both;if(!p)continue;
     let type=point.force>p.force&&point.reps>p.reps?'both':point.force>p.force?(assisted?'assistance':'weight'):'reps';
     events.push({...meta,type,before:{reps:p.reps,weight:p.weight},after:{reps:point.reps,weight:point.weight},key:key+'|'+type+'|'+point.force+'|'+point.reps});
    }
    old.points=front([...old.points,...bestNow]);
    let newHolds=new Map();for(const t of now.holds)newHolds.set(t.weight,Math.max(newHolds.get(t.weight)||0,t.duration));
    for(const [weight,duration] of newHolds){let last=old.holds.get(weight);if(last!==undefined&&duration>last)events.push({...meta,type:'duration',before:{duration:last,weight},after:{duration,weight},key:key+'|duration|'+weight+'|'+duration});old.holds.set(weight,Math.max(last||0,duration))}
    prior.set(key,old);
   }
  }
  return events.reverse()
 }
 function nextAvailableDate(s,d,kind,asOf=date()){
  let start=d>=asOf?shift(d,1):asOf;
  for(let i=0;i<28;i++){
   const dt=shift(start,i),day=combinedSchedule(s,week(dt),7,asOf).find(x=>x.date===dt),rawType=s.cardioOverrides?.[d]?.type||s.cardioDays?.[parse(d).getDay()]||'Endurance';
   if(!day||intentionalRecovery(s,dt))continue;
   if(kind==='strength'){
    if(planned(s,dt)||s.history.some(h=>h.date===dt))continue;
    if(day.cardio.type&&day.cardio.type!=='Endurance'&&day.cardio.status==='planned')continue;
   }else{
    if(s.cardioHistory.some(h=>h.date===dt)||(!s.cardioOverrides?.[dt]?.skip&&(s.cardioOverrides?.[dt]?.type||s.cardioDays?.[parse(dt).getDay()])))continue;
    if(rawType!=='Endurance'&&['planned','done'].includes(day.status))continue;
   }
   const weekDays=combinedSchedule(s,week(dt),7,asOf),orig=weekDays.find(x=>x.date===d),frees=orig&&(kind==='strength'?orig.status==='planned'&&!['planned','done'].includes(orig.cardio.status):orig.cardio.status==='planned'&&!['planned','done'].includes(orig.status)),active=weekDays.filter(x=>x.status==='planned'||x.status==='done'||x.cardio.status==='planned'||x.cardio.status==='done').length-(frees?1:0);
   if(active>=7-s.restGoal&&day.status!=='planned'&&day.status!=='done'&&day.cardio.status!=='planned'&&day.cardio.status!=='done')continue;
   return dt;
  }
  return null;
 }
 function strengthEntries(s,id){return sortHistory(s.history).flatMap(h=>h.items.filter(x=>x.complete!==false&&x.id===id).map(x=>({...x,date:h.date,session:h.uid,profile:h.profile||''})))}
 function comparativeGroups(s,id,key,end=date()){
  const groups=new Map(),def=s.library.find(x=>x.id===id);
  for(const x of strengthEntries(s,id).filter(x=>x.date<=end&&variationKey(x)===key&&variantKnown(x,def||x))){
   if(!x.equipment?.length)continue;
   const k=JSON.stringify([profileKey(x.profile),equipmentKey(x)]),group=groups.get(k)||{key:k,profile:x.profile||'',equipment:[...x.equipment],requires:x.requires||'',rows:[]},assisted=isAssisted(x),loaded=isWeighted(x,variationLabel(key))||assisted;
   for(const a of comparableRows(x)){const rawWeight=number(a.weight),weight=loaded?rawWeight:rawWeight??0,reps=number(a.reps),duration=number(a.duration);if(weight!==null&&(!loaded||assisted||weight>0))group.rows.push({date:x.date,reps:reps>0?reps:null,weight,duration:duration>0?duration:null});}
   if(group.rows.some(r=>r.reps!==null||r.duration!==null))groups.set(k,group);
  }
  return [...groups.values()]
 }
 function comparisonSeries(group,mode,fixed,start='0000-00-00',assisted=false){
  const rows=(group?.rows||[]).filter(x=>x.date>=start),map=new Map();
  for(const x of rows){
   const val=mode==='weight'&&x.reps===fixed?x.weight:mode==='reps'&&x.weight===fixed?x.reps:mode==='duration'&&x.weight===fixed?x.duration:null;
   if(val===null)continue;
   if(!map.has(x.date)||(mode==='weight'&&assisted?val<map.get(x.date):val>map.get(x.date)))map.set(x.date,val);
  }
  return [...map].sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>({date,value}))
 }
 function valueFor(x,metric){
  const validRows=(x.setDetails||[]).filter(a=>['reps','weight','duration'].some(k=>number(a[k])!==null));
  const rows=validRows.length?validRows:[x];
  if(metric==='volume'){
   if(validRows.length){let values=rows.map(a=>{let w=number(a.weight),r=number(a.reps);return w!==null&&r!==null?w*r:null});return values.some(v=>v!==null)?values.reduce((a,b)=>a+(b??0),0):null}
   let w=number(x.weight),r=number(x.reps),n=number(x.sets);return w!==null&&r!==null&&n!==null&&n>0?w*r*n:null;
  }
  const k=metric==='assistance'?'weight':metric,values=rows.map(a=>number(a[k])).filter(v=>v!==null);
  return values.length?(metric==='assistance'?Math.min(...values):Math.max(...values)):null;
 }
 function strengthSeries(s,id,key,metric,start='0000-00-00',end=date()){
  let entries=strengthEntries(s,id).filter(x=>variationKey(x)===key&&x.date>=start&&x.date<=end);
  let map=new Map();for(let x of entries){let val=valueFor(x,metric);if(val===null)continue;let prev=map.get(x.date);if(!prev)map.set(x.date,{date:x.date,value:val,entry:x,count:1});else{prev.count++;if(metric==='volume')prev.value+=val;else if(metric==='assistance'?val<prev.value:val>prev.value){prev.value=val;prev.entry=x}}}
  let points=[...map.values()],best=points.length?points.reduce((a,b)=>metric==='assistance'?(b.value<a.value?b:a):(b.value>a.value?b:a)):null;
  return {points,best,first:points[0]||null,last:points.at(-1)||null,entries,missing:entries.filter(x=>valueFor(x,metric)===null).length}
 }
 function coverage(s,d,items=[]){let groups=Object.keys(MAJOR),m=majorMetrics(s,week(d),d,items),known=groups.filter(g=>m[g]?.hits),counts=essentialCounts(s,d,items);return {groups,known,count:known.length,essentialCount:s.essentials.filter(id=>(counts[id]||0)>=essentialRule(s,id).frequency).length,essentials:s.essentials.length,gaps:groups.filter(g=>!known.includes(g))}}
 function projectedPlan(s,day,sim=s){
  const edit=s.planEdits?.[day.date],profile=profileFor(sim,day.date,day.kind),rawPins=edit?.region===day.region?(edit.pins||[]):[],pins=[],invalid=[];
  // Keep explicit swaps while recalculating the rest after new real workouts. Unsafe or unavailable choices are flagged, not credited.
  for(let pin of rawPins){let e=s.library.find(x=>x.id===pin.id);if(!e||!(e.region===day.region||e.region==='C')||!canSuggest(e,sim,profile,day.date)){invalid.push(e?.name||'Removed exercise');continue}if(variationExcluded(e,pin,day.date)||pin.variation&&!variants(e,sim,profile).includes(pin.variation)||pin.variation2&&!e.extraVariation?.options.includes(pin.variation2)){invalid.push(e.name+' (variation unavailable)');continue}pins.push({...e,suggestedVariation:pin.variation||'',suggestedVariation2:pin.variation2||'',reason:'Selected by you',priority:e.muscles.slice(0,e.primaryCount||1).some(m=>priorityMuscles(sim,day.date).includes(m))||sim.essentials.includes(e.id)&&essentialRule(sim,e.id).first,pinned:true})}
  let target=exerciseTarget(sim,day.date),exclude=[...new Set([...pins.map(x=>x.id),...rawPins.filter(x=>pins.some(p=>p.id===x.id)).map(x=>x.replacesId)])];
  let auto=edit?.region===day.region&&edit.custom?[]:suggest(sim,day.region,day.date,profile,exclude,Math.max(0,target-pins.length));
  let sorted=sequence([...pins,...auto]);if(edit?.order?.length){let order=edit.order;sorted.sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):999)-(order.includes(b.id)?order.indexOf(b.id):999))}return {items:sorted,invalid,pins:rawPins,profile};
 }
 function forecasts(s,through=shift(date(),14),asOf=date()){
  let start=week(asOf),n=Math.max(0,daysBetween(start,through)+1),sim=clone(s),out=[];
  for(let day of schedule(s,start,n,asOf)){
   if(day.status!=='planned'||day.date<asOf)continue;
   let actual=coverage(s,day.date),before=coverage(sim,day.date);
   if(day.kind==='pt'){out.push({...day,items:[],actual,before,after:before,newMuscles:[],ptUnplanned:true});continue}
   let {items,invalid,pins,profile}=projectedPlan(s,day,sim),after=coverage(sim,day.date,items);
   out.push({...day,items,actual,before,after,newMuscles:after.known.filter(m=>!before.known.includes(m)),invalid,pins,profile});
   // Synthetic entries exist only inside this calculation; no sets, reps, weights or PT assumptions.
   sim.history.push({date:day.date,region:day.region,pt:false,uid:'projection-'+day.date,time:0,profile,items:items.map(e=>({...draftItem(sim,e),complete:true}))})
  }
  return out;
 }
 return {setWeekStart,READINESS_LABELS,profileFor,intentionalRecovery,previousPerformance,variantKnown,personalRecords,comparativeGroups,comparisonSeries,nextAvailableDate,MAJOR,CARDIO_TYPES,CARDIO_FIELDS,CARDIO_DEFAULTS,priorityMuscles,essentialRule,essentialCounts,essentialOutstanding,activePause,excluded,variationExcluded,checkin,readiness,requestedDuration,durationFor,exerciseTarget,suggestionSummary,muscleHistory,majorMetrics,lastTrained,availableCombinations,canSuggest,cardioCandidates,cardioStats,combinedSchedule,KEY,VERSION,EQUIP,GROUPS,ESS,clone,nameRegion,flip,date,parse,shift,week,daysBetween,validDate,sortHistory,fresh,migrate,muscleNames,entries,credit,metrics,doneEss,soreness,availability,variants,planned,latest,schedule,suggest,lastPerformance,draftItem,FILTERS,phase,sequence,matchesGroup,recentIds,variationKey,variationLabel,allCombinations,usedCombinations,nextVariation,manualItem,number,hasDetails,isAssisted,isWeighted,strengthEntries,valueFor,strengthSeries,coverage,projectedPlan,forecasts}
})();
