const E=(()=>{
 const KEY='my-training-v1',VERSION='1.3.0',clone=x=>JSON.parse(JSON.stringify(x));
 const EQUIP={free:'Free weights',machine:'Machine / cable',body:'Bodyweight',trx:'TRX',wheel:'Ab wheel',bench:'Bench',bar:'Pull-up / row bar',roman:'Roman chair',platform:'Elevated platform',box:'Jump box'};
 const GROUPS={U:['Chest','Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff','Middle back','Lats','Traps & grip','Forearms','Biceps','Triceps'],L:['Quads','Hamstrings','Glutes','Outer glutes','Inner thighs','Hip flexors','Hip rotators','Calves','Shins'],C:['Abdominals','Obliques','Deep core','Anti-extension','Anti-rotation','Rotational strength','Lateral stability','Lower back']};
 const LEGACY_VARIANTS={"0":["Flat","Incline"],"1":[],"2":["Incline"],"3":["Dumbbell","Barbell"],"4":[],"5":["Bench-supported"],"6":["Knee-supported partial ROM"],"7":["Single-arm standing bench-supported"],"8":[],"9":[],"10":["Bar-supported"],"11":[],"12":[],"13":["Dumbbells"],"14":[],"15":["Regular","Hammer"],"16":["Straight bar"],"17":["Dumbbells"],"18":[],"19":[],"20":[],"21":["Bodyweight","Kettlebell"],"22":["Forward","Walking","Stationary","Short step","Long step"],"23":["Both legs"],"24":["Close stance","Medium stance","Far stance","Both hands","Opposite hand"],"25":["Lying","Standing single-leg"],"26":[],"27":["Roman chair glute-focused"],"28":["Single-leg","Alternating legs"],"29":[],"30":["Standing single-leg resistance"],"31":["Alternating sides"],"32":["Both legs elevated full ROM"],"33":[],"34":["In place"],"35":["Regular","Toe-touch"],"36":["Hanging"],"37":["Alternating"],"38":["High","Forearm"],"39":[],"40":[],"41":[],"42":[],"43":["Single dumbbell"]};
 const ESS=[32,29,39,14], nameRegion=r=>({U:'Upper body',L:'Lower body',C:'Core'}[r]||'Workout'), flip=r=>r==='L'?'U':'L';
 const date=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const parse=d=>new Date(d+'T12:00:00'),shift=(d,n)=>{let x=parse(d);x.setDate(x.getDate()+n);return date(x)},week=d=>shift(d,-(parse(d).getDay()+6)%7);
 const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/86400000), validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(parse(d).getTime())&&date(parse(d))===d;
 const sortHistory=h=>[...h].sort((a,b)=>a.date.localeCompare(b.date)||(Number(a.time)||0)-(Number(b.time)||0));
 function fresh(){return {version:VERSION,library:clone(DEFAULT_LIBRARY),history:[],draft:null,sore:{},soreDates:{},profiles:{Gym:Object.keys(EQUIP),Home:['free','body','wheel'],PT:Object.keys(EQUIP)},profile:'Gym',first:'L',pt:'U',ptDay:3,days:[1,3,5],duration:35,ptDuration:45,priorities:['Lateral deltoids','Triceps'],essentials:[...ESS],variety:'balanced',theme:'system',overrides:{},planEdits:{},anchor:week(date()),updated:Date.now(),cardioLibrary:clone(CARDIO_DEFAULTS),cardioHistory:[],cardioDraft:null,cardioDays:{1:'Endurance',4:'Endurance',6:'Interval'},cardioOverrides:{},cardioMinutes:150,enduranceGoal:2,intensityGoal:1,restGoal:2,strengthGoal:3,strengthMinutes:115,checkins:{},focusUntil:'',essentialRules:{},timeOverrides:{},preferences:{}}}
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
  for(const k of ['checkins','cardioOverrides','essentialRules','timeOverrides','preferences'])if(!result[k]||typeof result[k]!=='object'||Array.isArray(result[k]))result[k]={};
  return result;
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
 function readiness(s,d=date()){
  const c=checkin(s,d),energy=Number(c?.energy)||0,sleep=Number(c?.sleep)||0;
  const recent=[0,1,2].map(i=>checkin(s,shift(d,-i))).filter(Boolean);
  const low=recent.filter(x=>Number(x.energy)>0&&Number(x.energy)<=2).length;
  return {energy,sleep,rest:energy>0&&energy<=2||low>=2,reduced:energy===3||sleep===1,recorded:!!c,low};
 }
 function durationFor(s,d=date(),pt=false){const normal=Number(s.timeOverrides?.[d]||(pt?s.ptDuration:s.duration))||35;return !pt&&readiness(s,d).reduced?Math.min(normal,20):normal}
 function essentialCounts(s,d=date(),extra=[]){let map={};const add=items=>{for(let id of new Set(items.filter(x=>x.complete!==false).map(x=>x.id)))map[id]=(map[id]||0)+1};for(const h of s.history.filter(h=>h.date>=week(d)&&h.date<=d))add(h.items);if(extra.length)add(extra.map(x=>({...x,complete:true})));return map}
 function essentialOutstanding(s,id,d=date()){return (essentialCounts(s,d)[id]||0)<essentialRule(s,id).frequency}
 function majorMetrics(s,start,end=date(),extra=[]){let m=metrics(s,start,end);for(const x of extra){(x.muscles||[]).forEach((g,i)=>{let v=m[g]||={hits:0,primary:0,secondary:0,sets:0,unknown:0};v.hits++;v[i<(x.primaryCount||1)?'primary':'secondary']++})}let out={};for(const [name,gs] of Object.entries(MAJOR)){let a=gs.map(g=>m[g]).filter(Boolean);out[name]={hits:a.reduce((n,v)=>n+v.hits,0),primary:a.reduce((n,v)=>n+v.primary,0),secondary:a.reduce((n,v)=>n+v.secondary,0)}}return out}
 function lastTrained(s,m,d=date()){return sortHistory(s.history.filter(h=>h.date<=d)).reverse().find(h=>h.items.some(x=>x.complete!==false&&(x.muscles||s.library.find(e=>e.id===x.id)?.muscles||[]).includes(m)))?.date||null}
 function availableCombinations(e,s,profile=s.profile,d=date()){return allCombinations(e,s,profile).filter(x=>!variationExcluded(e,x,d))}
 function canSuggest(e,s,profile=s.profile,d=date()){return !excluded(e,d)&&availability(e,s,profile)&&!e.muscles.some(m=>soreness(s,m,d)>=3)&&availableCombinations(e,s,profile,d).length>0}
 function cardioCandidates(s,type,d=date()){let lower=GROUPS.L.some(m=>soreness(s,m,d)>=2),upper=GROUPS.U.some(m=>soreness(s,m,d)>=2);
  const a=s.profiles[s.profile]||[];
  return s.cardioLibrary.filter(e=>!excluded(e,d)&&!e.manualOnly&&(e.types||CARDIO_TYPES).includes(type)&&(!e.equipment?.length||e.equipment.some(k=>a.includes(k)))&&!(lower&&['L','B'].includes(e.region))&&!(upper&&['U','B'].includes(e.region)));
 }
 function cardioStats(s,d=date()){let h=s.cardioHistory.filter(x=>x.date>=week(d)&&x.date<=d),strength=s.history.filter(x=>x.date>=week(d)&&x.date<=d&&!x.supplemental),active=new Set([...h,...s.history.filter(x=>x.date>=week(d)&&x.date<=d)].map(x=>x.date));let elapsed=daysBetween(week(d),d)+1;
 return {endurance:h.filter(x=>x.type==='Endurance').length,intensity:h.filter(x=>['Interval','Higher intensity'].includes(x.type)).length,minutes:h.reduce((n,x)=>n+(number(x.duration)||0),0),strength:strength.length,strengthMinutes:strength.reduce((n,x)=>n+(number(x.minutes)||0),0),strengthUnknown:strength.filter(x=>number(x.minutes)===null).length,rest:Math.max(0,elapsed-active.size),active:[...active]}}
 function combinedSchedule(s,start=week(date()),count=14,today=date()){
  let strength=schedule(s,start,count,today),out=[],state={};
  for(const st of strength){let d=st.date,w=week(d);if(!state[w]){
   const past=shift(w,-1),stats=cardioStats(s,shift(w,6)),allS=schedule(s,w,7,today);
   state[w]={actual:stats,active:new Set([...stats.active,...allS.filter(x=>x.status==='planned').map(x=>x.date)]),assigned:{Endurance:0,Intensity:0}};
   // Reserve all strength dates before allocating cardio so an extra automatic session cannot consume a protected rest day.
  }
  let ws=state[w],logged=s.cardioHistory.filter(x=>x.date===d),ov=s.cardioOverrides?.[d],type=ov?.skip?null:ov?.type||s.cardioDays?.[parse(d).getDay()]||null;
  let status=logged.length?'done':type?(d<today?'missed':'planned'):'none',reason='',activity=null,read=readiness(s,d);
  if(status==='planned'){
   const key=type==='Endurance'?'Endurance':'Intensity',goal=key==='Endurance'?s.enduranceGoal:s.intensityGoal,already=key==='Endurance'?ws.actual.endurance:ws.actual.intensity;
   if(!ov&&already+ws.assigned[key]>=goal){status='none';reason='Weekly target met'}
   else if(read.rest||read.reduced&&type!=='Endurance'){status='recovery';reason='Readiness check-in — recover or reschedule'}
   else if(!ov&&!ws.active.has(d)&&ws.active.size>=7-s.restGoal){status='rest';reason='Protected rest day'}
   else if(!ov&&type!=='Endurance'&&(['planned','done'].includes(st.status)||s.history.some(h=>h.date===d))){status='rest';reason='Avoid stacking harder cardio with strength'}
   else{let choices=cardioCandidates(s,type,d);activity=ov?.activityId?choices.find(x=>x.id===ov.activityId)||null:choices[0]||null;if(activity){ws.assigned[key]++;ws.active.add(d)}else{status='review';reason='No eligible activity; choose manually or rest'}}
  }
  out.push({...st,cardio:{date:d,type,status,activity,reason,logged,minutes:ov?.minutes??'',explicit:!!ov},rest:!['done','planned'].includes(st.status)&&!['done','planned'].includes(status)&&!(st.actual?.length)})
  }return out
 }
 function muscleNames(s){return [...new Set([...Object.values(GROUPS).flat(),...s.library.flatMap(x=>x.muscles),...s.history.flatMap(h=>h.items.flatMap(x=>(x.muscles||[]).map(m=>m==='Grip'?'Traps & grip':m)))])]}
 function entries(s,start,end=date()){return sortHistory(s.history.filter(h=>h.date>=start&&h.date<=end)).flatMap(h=>h.items.filter(x=>x.complete!==false))}
 function credit(x){let n=(x.setDetails||[]).filter(a=>String(a.reps??'').trim()!==''||String(a.weight??'').trim()!==''||String(a.duration??'').trim()!=='').length;return n|| (String(x.sets??'').trim()!==''&&Number(x.sets)>0?Number(x.sets):null)}
 function metrics(s,start,end=date()){let out={};for(const x of entries(s,start,end)){const def=s.library.find(e=>e.id===x.id);let ms=x.muscles||def?.muscles||[],n=credit(x);ms.forEach((raw,i)=>{let m=raw==='Grip'?'Traps & grip':raw,a=out[m]||={hits:0,primary:0,secondary:0,sets:0,unknown:0};a.hits++;let primary=i<(x.primaryCount||def?.primaryCount||1);a[primary?'primary':'secondary']++;if(n===null)a.unknown++;else a.sets+=n*(primary?1:.5)})}return out}
 function doneEss(s,d=date()){return new Set(s.essentials.filter(id=>!essentialOutstanding(s,id,d)))}
 function soreness(s,m,d=date()){let c=checkin(s,d);if(c&&Object.hasOwn(c.soreness||{},m))return Number(c.soreness[m]||0);if(c)return 0;let t=s.soreDates[m];return t&&daysBetween(t,d)>=0&&daysBetween(t,d)<=2?Number(s.sore[m]||0):0}
 function availability(e,s,profile=s.profile){let a=s.profiles[profile]||[];return e.equipment.some(k=>a.includes(k))&&(!e.requires||a.includes(e.requires))}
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
   if(d<today){out.push({date:d,kind:override?.kind==='skip'?'skip':p?.kind||'rest',status:override?.kind==='skip'?'skipped':p?'missed':'rest'});continue}
   if(p?.kind==='solo'&&readiness(s,d).rest){out.push({date:d,kind:'recovery',status:'recovery',reason:'Readiness check-in — recovery suggested'});continue}
   if(p?.kind==='solo'&&!override){let w=week(d),actualCount=s.history.filter(h=>!h.supplemental&&h.date>=w&&h.date<=shift(w,6)).length,remainingPT=Array.from({length:7},(_,i)=>shift(w,i)).filter(dt=>dt>=d&&planned(s,dt)?.kind==='pt'&&!s.history.some(h=>h.date===dt&&!h.supplemental)).length;if(actualCount+(weeklyAssigned[w]||0)+remainingPT>=Math.min(s.strengthGoal,7-s.restGoal)){out.push({date:d,kind:'rest',status:'rest'});continue}}
   if(!p){out.push({date:d,kind:override?.kind==='skip'?'skip':'rest',status:override?.kind==='skip'?'skipped':'rest'});continue}
   let r=p.region||(p.kind==='pt'?ptNext:previous?flip(previous):null);
   if(!r){let upcoming=null,soloCount=1;for(let j=1;j<=14;j++){let q=planned(s,shift(d,j));if(q?.kind==='pt'){upcoming={steps:soloCount,region:q.region||ptNext};break}if(q?.kind==='solo')soloCount++}r=upcoming?(upcoming.steps%2?flip(upcoming.region):upcoming.region):s.first}
   let conflict=!!previous&&previous===r;out.push({date:d,kind:p.kind,region:r,status:'planned',conflict});previous=r;if(p.kind==='pt')ptNext=flip(r);weeklyAssigned[week(d)]=(weeklyAssigned[week(d)]||0)+1;
  }return out;
 }
 function suggest(s,r,d=date(),profile=s.profile,exclude=[],limit=null){
  let w=metrics(s,week(d),d),v=metrics(s,shift(d,-13),d),hist=entries(s,shift(d,-27),d),done=new Set(entries(s,week(d),d).map(x=>x.id)),picked=[],covered={},usedFamilies=new Set();
  if(readiness(s,d).rest)return [];
  let target=limit??Math.max(2,Math.min(8,Math.round(durationFor(s,d)/6)));
  limit=limit??target; if(readiness(s,d).reduced)target=Math.min(target,3);
  const major=majorMetrics(s,week(d),d),priorities=priorityMuscles(s,d);
  const family=e=>[0,1,2].includes(e.id)?'chest push':[7,8,9,10].includes(e.id)?'horizontal pull':[11,12].includes(e.id)?'vertical pull':[18,19].includes(e.id)?'triceps':[21,22,23,24].includes(e.id)?'knee dominant':[38,40,41].includes(e.id)?'anti-extension':null;
  let pool=s.library.filter(e=>(e.region===r||e.region==='C')&&canSuggest(e,s,profile,d)&&!exclude.includes(e.id));
  function rank(e){let urgent=s.essentials.includes(e.id)&&essentialOutstanding(s,e.id,d), ms=e.muscles,missing=Object.keys(MAJOR).filter(g=>!major[g]?.hits&&MAJOR[g].some(m=>ms.includes(m)&&!covered[m])),priority=ms.slice(0,e.primaryCount||1).some(m=>priorities.includes(m)),repeat=hist.some(x=>x.id===e.id)&&entries(s,week(d),d).some(x=>x.id===e.id),f=family(e),recent=hist.filter(x=>x.id===e.id).length;
   let score=(urgent?30:0)+(priority?12+ms.slice(0,e.primaryCount||1).filter(m=>priorities.includes(m)&&!covered[m]).length*8:0)+(e.region===r?7:0)+ms.reduce((a,m,i)=>a+((Object.keys(MAJOR).some(g=>!major[g]?.hits&&MAJOR[g].includes(m))?6:0)+(!v[m]?.hits?3:0)+(priorities.includes(m)?5:0)+(v[m]?.unknown?0:Math.max(0,3-(v[m]?.sets||0))*.5)-(covered[m]?5:0)-soreness(s,m,d)*2)*(i<(e.primaryCount||1)?1:.45),0)-(repeat?(s.variety==='weekly'?9:s.variety==='consistent'?1:4):0)-(f&&usedFamilies.has(f)?8:0)-(s.variety==='consistent'?0:Math.min(recent,3)*.7);
   let reason=urgent?'Weekly essential':priority?'Focus area · '+ms.filter(m=>priorities.includes(m)).join(' / '):missing.length?'Covers '+missing.slice(0,2).join(' & '):repeat?'Builds consistency':'Variety & balance';
   return {score,reason,priority:priority||(urgent&&essentialRule(s,e.id).first)};
  }
  while(pool.length&&picked.length<target){let ranked=pool.filter(e=>e.region!=='C'||picked.filter(x=>x.region==='C').length<2).map(e=>({...e,...rank(e)})).sort((a,b)=>b.score-a.score||a.id-b.id);if(!ranked.length)break;let e=ranked[0];if(e.score<0&&picked.length>=3)break;let opts=variants(e,s,profile),last=hist.filter(x=>x.id===e.id).at(-1),opts2=e.extraVariation?.options||[];
   let rotate=(a,old)=>a.length? a[(s.variety==='consistent'?Math.max(a.indexOf(old),0):(a.indexOf(old)+1)%a.length)]: '';
   let choices=availableCombinations(e,s,profile,d),desired={variation:rotate(opts,last?.variation),variation2:rotate(opts2,last?.variation2)},chosen=choices.find(x=>variationKey(x)===variationKey(desired))||choices[0];picked.push({...e,suggestedVariation:chosen.variation,suggestedVariation2:chosen.variation2});pool=pool.filter(x=>x.id!==e.id);e.muscles.forEach(m=>covered[m]=true);if(family(e))usedFamilies.add(family(e));
  }return sequence(picked);
 }
 // Execution order is independent of recommendation rank: compound/power, isolation, then core/stability.
 const FILTERS={'All':null,'Chest':['Chest'],'Shoulders':['Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff'],'Back':['Middle back','Lats','Traps & grip','Lower back'],'Arms':['Biceps','Triceps','Forearms','Traps & grip'],'Core':GROUPS.C,'Quads':['Quads'],'Hamstrings':['Hamstrings'],'Glutes':['Glutes','Outer glutes'],'Hips':['Outer glutes','Inner thighs','Hip flexors','Hip rotators'],'Calves':['Calves','Shins']};
 const compoundIds=new Set([0,1,2,3,7,8,9,10,11,12,13,21,22,23,24,26,27,28,33,34]);
 const stabilityIds=new Set([5,6,29,31,39,43]);
 function phase(e){return e.region==='C'||stabilityIds.has(e.id)?2:[33,34,26].includes(e.id)?-1:compoundIds.has(e.id)?0:1}
 function sequence(a){return [...a].sort((x,y)=>Number(!!y.priority)-Number(!!x.priority)||phase(x)-phase(y))}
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
 function strengthEntries(s,id){return sortHistory(s.history).flatMap(h=>h.items.filter(x=>x.complete!==false&&x.id===id).map(x=>({...x,date:h.date,session:h.uid})))}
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
  const edit=s.planEdits?.[day.date],profile=sim.profile,rawPins=edit?.region===day.region?(edit.pins||[]):[],pins=[],invalid=[];
  // Keep explicit swaps while recalculating the rest after new real workouts. Unsafe or unavailable choices are flagged, not credited.
  for(let pin of rawPins){let e=s.library.find(x=>x.id===pin.id);if(!e||!(e.region===day.region||e.region==='C')||!canSuggest(e,sim,profile,day.date)){invalid.push(e?.name||'Removed exercise');continue}if(variationExcluded(e,pin,day.date)||pin.variation&&!variants(e,sim,profile).includes(pin.variation)||pin.variation2&&!e.extraVariation?.options.includes(pin.variation2)){invalid.push(e.name+' (variation unavailable)');continue}pins.push({...e,suggestedVariation:pin.variation||'',suggestedVariation2:pin.variation2||'',reason:'Selected by you',priority:e.muscles.slice(0,e.primaryCount||1).some(m=>priorityMuscles(sim,day.date).includes(m))||sim.essentials.includes(e.id)&&essentialRule(sim,e.id).first,pinned:true})}
  let target=Math.max(2,Math.min(8,Math.round(durationFor(sim,day.date)/6))),exclude=[...new Set([...pins.map(x=>x.id),...rawPins.filter(x=>pins.some(p=>p.id===x.id)).map(x=>x.replacesId)])];
  let auto=suggest(sim,day.region,day.date,profile,exclude,Math.max(0,target-pins.length));
  let sorted=sequence([...pins,...auto]);if(edit?.order?.length){let order=edit.order;sorted.sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):999)-(order.includes(b.id)?order.indexOf(b.id):999))}return {items:sorted,invalid,pins:rawPins};
 }
 function forecasts(s,through=shift(date(),14),asOf=date()){
  let start=week(asOf),n=Math.max(0,daysBetween(start,through)+1),sim=clone(s),out=[];
  for(let day of schedule(s,start,n,asOf)){
   if(day.status!=='planned'||day.date<asOf)continue;
   let actual=coverage(s,day.date),before=coverage(sim,day.date);
   if(day.kind==='pt'){out.push({...day,items:[],actual,before,after:before,newMuscles:[],ptUnplanned:true});continue}
   let {items,invalid,pins}=projectedPlan(s,day,sim),after=coverage(sim,day.date,items);
   out.push({...day,items,actual,before,after,newMuscles:after.known.filter(m=>!before.known.includes(m)),invalid,pins});
   // Synthetic entries exist only inside this calculation; no sets, reps, weights or PT assumptions.
   sim.history.push({date:day.date,region:day.region,pt:false,uid:'projection-'+day.date,time:0,items:items.map(e=>({...draftItem(sim,e),complete:true}))})
  }
  return out;
 }
 return {MAJOR,CARDIO_TYPES,CARDIO_FIELDS,CARDIO_DEFAULTS,priorityMuscles,essentialRule,essentialCounts,essentialOutstanding,activePause,excluded,variationExcluded,checkin,readiness,durationFor,majorMetrics,lastTrained,availableCombinations,canSuggest,cardioCandidates,cardioStats,combinedSchedule,KEY,VERSION,EQUIP,GROUPS,ESS,clone,nameRegion,flip,date,parse,shift,week,daysBetween,validDate,sortHistory,fresh,migrate,muscleNames,entries,credit,metrics,doneEss,soreness,availability,variants,planned,latest,schedule,suggest,lastPerformance,draftItem,FILTERS,phase,sequence,matchesGroup,recentIds,variationKey,variationLabel,allCombinations,usedCombinations,nextVariation,manualItem,number,hasDetails,isAssisted,isWeighted,strengthEntries,valueFor,strengthSeries,coverage,projectedPlan,forecasts}
})();
