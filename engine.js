const E=(()=>{
 const KEY='my-training-v1',VERSION='1.2.0',clone=x=>JSON.parse(JSON.stringify(x));
 const EQUIP={free:'Free weights',machine:'Machine / cable',body:'Bodyweight',trx:'TRX',wheel:'Ab wheel',bench:'Bench',bar:'Pull-up / row bar',roman:'Roman chair',platform:'Elevated platform',box:'Jump box'};
 const GROUPS={U:['Chest','Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff','Middle back','Lats','Traps & grip','Forearms','Biceps','Triceps'],L:['Quads','Hamstrings','Glutes','Outer glutes','Inner thighs','Hip flexors','Hip rotators','Calves','Shins'],C:['Abdominals','Obliques','Deep core','Anti-extension','Anti-rotation','Rotational strength','Lateral stability','Lower back']};
 const LEGACY_VARIANTS={"0":["Flat","Incline"],"1":[],"2":["Incline"],"3":["Dumbbell","Barbell"],"4":[],"5":["Bench-supported"],"6":["Knee-supported partial ROM"],"7":["Single-arm standing bench-supported"],"8":[],"9":[],"10":["Bar-supported"],"11":[],"12":[],"13":["Dumbbells"],"14":[],"15":["Regular","Hammer"],"16":["Straight bar"],"17":["Dumbbells"],"18":[],"19":[],"20":[],"21":["Bodyweight","Kettlebell"],"22":["Forward","Walking","Stationary","Short step","Long step"],"23":["Both legs"],"24":["Close stance","Medium stance","Far stance","Both hands","Opposite hand"],"25":["Lying","Standing single-leg"],"26":[],"27":["Roman chair glute-focused"],"28":["Single-leg","Alternating legs"],"29":[],"30":["Standing single-leg resistance"],"31":["Alternating sides"],"32":["Both legs elevated full ROM"],"33":[],"34":["In place"],"35":["Regular","Toe-touch"],"36":["Hanging"],"37":["Alternating"],"38":["High","Forearm"],"39":[],"40":[],"41":[],"42":[],"43":["Single dumbbell"]};
 const ESS=[32,29,39,14], nameRegion=r=>({U:'Upper body',L:'Lower body',C:'Core'}[r]||'Workout'), flip=r=>r==='L'?'U':'L';
 const date=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const parse=d=>new Date(d+'T12:00:00'),shift=(d,n)=>{let x=parse(d);x.setDate(x.getDate()+n);return date(x)},week=d=>shift(d,-(parse(d).getDay()+6)%7);
 const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/86400000), validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(parse(d).getTime())&&date(parse(d))===d;
 const sortHistory=h=>[...h].sort((a,b)=>a.date.localeCompare(b.date)||(Number(a.time)||0)-(Number(b.time)||0));
 function fresh(){return {version:VERSION,library:clone(DEFAULT_LIBRARY),history:[],draft:null,sore:{},soreDates:{},profiles:{Gym:Object.keys(EQUIP),Home:['free','body','wheel'],PT:Object.keys(EQUIP)},profile:'Gym',first:'L',pt:'U',ptDay:3,days:[1,3,5],duration:35,ptDuration:45,priorities:['Lateral deltoids','Triceps'],essentials:[...ESS],variety:'balanced',theme:'system',overrides:{},planEdits:{},anchor:week(date()),updated:Date.now()}}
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
  return result;
 }
 function muscleNames(s){return [...new Set([...Object.values(GROUPS).flat(),...s.library.flatMap(x=>x.muscles),...s.history.flatMap(h=>h.items.flatMap(x=>(x.muscles||[]).map(m=>m==='Grip'?'Traps & grip':m)))])]}
 function entries(s,start,end=date()){return sortHistory(s.history.filter(h=>h.date>=start&&h.date<=end)).flatMap(h=>h.items.filter(x=>x.complete!==false))}
 function credit(x){let n=(x.setDetails||[]).filter(a=>String(a.reps??'').trim()!==''||String(a.weight??'').trim()!==''||String(a.duration??'').trim()!=='').length;return n|| (String(x.sets??'').trim()!==''&&Number(x.sets)>0?Number(x.sets):null)}
 function metrics(s,start,end=date()){let out={};for(const x of entries(s,start,end)){const def=s.library.find(e=>e.id===x.id);let ms=x.muscles||def?.muscles||[],n=credit(x);ms.forEach((raw,i)=>{let m=raw==='Grip'?'Traps & grip':raw,a=out[m]||={hits:0,primary:0,secondary:0,sets:0,unknown:0};a.hits++;let primary=i<(x.primaryCount||def?.primaryCount||1);a[primary?'primary':'secondary']++;if(n===null)a.unknown++;else a.sets+=n*(primary?1:.5)})}return out}
 function doneEss(s,d=date()){let all=entries(s,week(d),d);return new Set(all.map(x=>x.id))}
 function soreness(s,m,d=date()){let t=s.soreDates[m];return t&&daysBetween(t,d)>=0&&daysBetween(t,d)<=2?Number(s.sore[m]||0):0}
 function availability(e,s,profile=s.profile){let a=s.profiles[profile]||[];return e.equipment.some(k=>a.includes(k))&&(!e.requires||a.includes(e.requires))}
 function variants(e,s,profile=s.profile){let a=s.profiles[profile]||[];return (e.variants||[]).filter(v=>(v!=='Kettlebell'||a.includes('free'))&&(v!=='Bodyweight'||a.includes('body')))}
 function planned(s,d){let o=s.overrides[d];if(o)return o.kind==='skip'?null:o;let day=parse(d).getDay();return s.days.includes(day)?{kind:day===Number(s.ptDay)?'pt':'solo'}:null}
 function latest(s,d=date(),excludeUid=null){return sortHistory(s.history.filter(h=>h.date<=d&&h.uid!==excludeUid&&!h.supplemental&&['U','L'].includes(h.region))).at(-1)}
 function schedule(s,start=week(date()),count=14,today=date()){
  if(start>today){let base=week(today),offset=daysBetween(base,start);return schedule(s,base,offset+count,today).slice(offset)}
  let out=[],previous=latest(s,shift(start,-1))?.region||null;
  const pastPT=sortHistory(s.history.filter(h=>h.pt&&h.date<start)).at(-1);
  // s.pt is the next PT after the latest actual PT. For retrospective weeks use the logged PT as anchor.
  let ptNext=pastPT?flip(pastPT.region):s.pt;const latestPt=sortHistory(s.history.filter(h=>h.pt&&h.date<=today)).at(-1);if(!latestPt||latestPt.date<start)ptNext=s.pt;

  for(let i=0;i<count;i++){
   let d=shift(start,i),actual=sortHistory(s.history.filter(h=>h.date===d&&!h.supplemental)),p=planned(s,d),override=s.overrides[d];
   if(actual.length){let last=actual.at(-1);previous=last.region;for(const h of actual)if(h.pt)ptNext=h.uid===latestPt?.uid?s.pt:flip(h.region);out.push({date:d,kind:last.pt?'pt':'solo',region:last.region,status:'done',actual});continue}
   if(d<today){out.push({date:d,kind:override?.kind==='skip'?'skip':p?.kind||'rest',status:override?.kind==='skip'?'skipped':p?'missed':'rest'});continue}
   if(!p){out.push({date:d,kind:override?.kind==='skip'?'skip':'rest',status:override?.kind==='skip'?'skipped':'rest'});continue}
   let r=p.region||(p.kind==='pt'?ptNext:previous?flip(previous):null);
   if(!r){let upcoming=null,soloCount=1;for(let j=1;j<=14;j++){let q=planned(s,shift(d,j));if(q?.kind==='pt'){upcoming={steps:soloCount,region:q.region||ptNext};break}if(q?.kind==='solo')soloCount++}r=upcoming?(upcoming.steps%2?flip(upcoming.region):upcoming.region):s.first}
   let conflict=!!previous&&previous===r;out.push({date:d,kind:p.kind,region:r,status:'planned',conflict});previous=r;if(p.kind==='pt')ptNext=flip(r);
  }return out;
 }
 function suggest(s,r,d=date(),profile=s.profile,exclude=[],limit=null){
  let w=metrics(s,week(d),d),v=metrics(s,shift(d,-13),d),hist=entries(s,shift(d,-27),d),done=new Set(entries(s,week(d),d).map(x=>x.id)),picked=[],covered={},usedFamilies=new Set();
  let target=limit??Math.max(3,Math.min(8,Math.round(s.duration/6)));
  const family=e=>[0,1,2].includes(e.id)?'chest push':[7,8,9,10].includes(e.id)?'horizontal pull':[11,12].includes(e.id)?'vertical pull':[18,19].includes(e.id)?'triceps':[21,22,23,24].includes(e.id)?'knee dominant':[38,40,41].includes(e.id)?'anti-extension':null;
  let pool=s.library.filter(e=>!e.archived&&(e.region===r||e.region==='C')&&availability(e,s,profile)&&!exclude.includes(e.id)&&!e.muscles.some(m=>soreness(s,m,d)>=3));
  function rank(e){let urgent=s.essentials.includes(e.id)&&!done.has(e.id), ms=e.muscles,missing=ms.filter(m=>!w[m]?.hits&&!covered[m]),priority=ms.some(m=>s.priorities.includes(m)),repeat=done.has(e.id),f=family(e),recent=hist.filter(x=>x.id===e.id).length;
   let score=(urgent?30:0)+(e.region===r?7:0)+ms.reduce((a,m,i)=>a+((!w[m]?.hits?5:0)+(!v[m]?.hits?3:0)+(s.priorities.includes(m)?3:0)+(v[m]?.unknown?0:Math.max(0,3-(v[m]?.sets||0))*.5)-(covered[m]?5:0)-soreness(s,m,d)*2)*(i<(e.primaryCount||1)?1:.45),0)-(repeat?(s.variety==='weekly'?9:s.variety==='consistent'?1:4):0)-(f&&usedFamilies.has(f)?8:0)-(s.variety==='consistent'?0:Math.min(recent,3)*.7);
   let reason=urgent?'Weekly essential':missing.length?'Covers '+missing.slice(0,2).join(' & '):priority?'Priority muscle':repeat?'Builds consistency':'Variety & balance';
   return {score,reason};
  }
  while(pool.length&&picked.length<target){let ranked=pool.filter(e=>e.region!=='C'||picked.filter(x=>x.region==='C').length<2).map(e=>({...e,...rank(e)})).sort((a,b)=>b.score-a.score||a.id-b.id);if(!ranked.length)break;let e=ranked[0];if(e.score<0&&picked.length>=3)break;let opts=variants(e,s,profile),last=hist.filter(x=>x.id===e.id).at(-1),opts2=e.extraVariation?.options||[];
   let rotate=(a,old)=>a.length? a[(s.variety==='consistent'?Math.max(a.indexOf(old),0):(a.indexOf(old)+1)%a.length)]: '';
   picked.push({...e,suggestedVariation:rotate(opts,last?.variation),suggestedVariation2:rotate(opts2,last?.variation2)});pool=pool.filter(x=>x.id!==e.id);e.muscles.forEach(m=>covered[m]=true);if(family(e))usedFamilies.add(family(e));
  }return sequence(picked);
 }
 // Execution order is independent of recommendation rank: compound/power, isolation, then core/stability.
 const FILTERS={'All':null,'Chest':['Chest'],'Shoulders':['Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff'],'Back':['Middle back','Lats','Traps & grip','Lower back'],'Arms':['Biceps','Triceps','Forearms','Traps & grip'],'Core':GROUPS.C,'Quads':['Quads'],'Hamstrings':['Hamstrings'],'Glutes':['Glutes','Outer glutes'],'Hips':['Outer glutes','Inner thighs','Hip flexors','Hip rotators'],'Calves':['Calves','Shins']};
 const compoundIds=new Set([0,1,2,3,7,8,9,10,11,12,13,21,22,23,24,26,27,28,33,34]);
 const stabilityIds=new Set([5,6,29,31,39,43]);
 function phase(e){return e.region==='C'||stabilityIds.has(e.id)?2:[33,34,26].includes(e.id)?-1:compoundIds.has(e.id)?0:1}
 function sequence(a){return [...a].sort((x,y)=>phase(x)-phase(y))}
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
 function coverage(s,d,items=[]){let groups=muscleNames(s),m=metrics(s,week(d),d),known=new Set(groups.filter(g=>m[g]?.hits)),done=doneEss(s,d);for(let x of items){(x.muscles||[]).forEach(g=>known.add(g));done.add(x.id)}return {groups,known:[...known],count:groups.filter(g=>known.has(g)).length,essentialCount:s.essentials.filter(x=>done.has(x)).length,essentials:s.essentials.length,gaps:groups.filter(g=>!known.has(g))}}
 function projectedPlan(s,day,sim=s){
  const edit=s.planEdits?.[day.date],profile=sim.profile,rawPins=edit?.region===day.region?(edit.pins||[]):[],pins=[],invalid=[];
  // Keep explicit swaps while recalculating the rest after new real workouts. Unsafe or unavailable choices are flagged, not credited.
  for(let pin of rawPins){let e=s.library.find(x=>x.id===pin.id&&!x.archived);if(!e||!(e.region===day.region||e.region==='C')||!availability(e,sim,profile)||e.muscles.some(m=>soreness(sim,m,day.date)>=3)){invalid.push(e?.name||'Removed exercise');continue}if(pin.variation&&!variants(e,sim,profile).includes(pin.variation)||pin.variation2&&!e.extraVariation?.options.includes(pin.variation2)){invalid.push(e.name+' (variation unavailable)');continue}pins.push({...e,suggestedVariation:pin.variation||'',suggestedVariation2:pin.variation2||'',reason:'Selected by you',pinned:true})}
  let target=Math.max(3,Math.min(8,Math.round(sim.duration/6))),exclude=[...new Set([...pins.map(x=>x.id),...rawPins.filter(x=>pins.some(p=>p.id===x.id)).map(x=>x.replacesId)])];
  let auto=suggest(sim,day.region,day.date,profile,exclude,Math.max(0,target-pins.length));
  return {items:sequence([...pins,...auto]),invalid,pins:rawPins};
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
 return {KEY,VERSION,EQUIP,GROUPS,ESS,clone,nameRegion,flip,date,parse,shift,week,daysBetween,validDate,sortHistory,fresh,migrate,muscleNames,entries,credit,metrics,doneEss,soreness,availability,variants,planned,latest,schedule,suggest,lastPerformance,draftItem,FILTERS,phase,sequence,matchesGroup,recentIds,variationKey,variationLabel,allCombinations,usedCombinations,nextVariation,manualItem,number,hasDetails,isAssisted,isWeighted,strengthEntries,valueFor,strengthSeries,coverage,projectedPlan,forecasts}
})();
