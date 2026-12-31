const E=(()=>{
 const KEY='my-training-v1',VERSION='1.1.0',clone=x=>JSON.parse(JSON.stringify(x));
 const EQUIP={free:'Free weights',machine:'Machine / cable',body:'Bodyweight',trx:'TRX',wheel:'Ab wheel',bench:'Bench',bar:'Pull-up / row bar',roman:'Roman chair',platform:'Elevated platform',box:'Jump box'};
 const GROUPS={U:['Chest','Front deltoids','Lateral deltoids','Rear deltoids','Rotator cuff','Middle back','Lats','Traps & grip','Forearms','Biceps','Triceps'],L:['Quads','Hamstrings','Glutes','Outer glutes','Inner thighs','Hip flexors','Hip rotators','Calves','Shins'],C:['Abdominals','Obliques','Deep core','Anti-extension','Anti-rotation','Rotational strength','Lateral stability','Lower back']};
 const LEGACY_VARIANTS={"0":["Flat","Incline"],"1":[],"2":["Incline"],"3":["Dumbbell","Barbell"],"4":[],"5":["Bench-supported"],"6":["Knee-supported partial ROM"],"7":["Single-arm standing bench-supported"],"8":[],"9":[],"10":["Bar-supported"],"11":[],"12":[],"13":["Dumbbells"],"14":[],"15":["Regular","Hammer"],"16":["Straight bar"],"17":["Dumbbells"],"18":[],"19":[],"20":[],"21":["Bodyweight","Kettlebell"],"22":["Forward","Walking","Stationary","Short step","Long step"],"23":["Both legs"],"24":["Close stance","Medium stance","Far stance","Both hands","Opposite hand"],"25":["Lying","Standing single-leg"],"26":[],"27":["Roman chair glute-focused"],"28":["Single-leg","Alternating legs"],"29":[],"30":["Standing single-leg resistance"],"31":["Alternating sides"],"32":["Both legs elevated full ROM"],"33":[],"34":["In place"],"35":["Regular","Toe-touch"],"36":["Hanging"],"37":["Alternating"],"38":["High","Forearm"],"39":[],"40":[],"41":[],"42":[],"43":["Single dumbbell"]};
 const ESS=[32,29,39,14], nameRegion=r=>({U:'Upper body',L:'Lower body',C:'Core'}[r]||'Workout'), flip=r=>r==='L'?'U':'L';
 const date=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const parse=d=>new Date(d+'T12:00:00'),shift=(d,n)=>{let x=parse(d);x.setDate(x.getDate()+n);return date(x)},week=d=>shift(d,-(parse(d).getDay()+6)%7);
 const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/86400000), validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(parse(d).getTime())&&date(parse(d))===d;
 const sortHistory=h=>[...h].sort((a,b)=>a.date.localeCompare(b.date)||(Number(a.time)||0)-(Number(b.time)||0));
 function fresh(){return {version:VERSION,library:clone(DEFAULT_LIBRARY),history:[],draft:null,sore:{},soreDates:{},profiles:{Gym:Object.keys(EQUIP),Home:['free','body','wheel'],PT:Object.keys(EQUIP)},profile:'Gym',first:'L',pt:'U',ptDay:3,days:[1,3,5],duration:35,ptDuration:45,priorities:['Lateral deltoids','Triceps'],essentials:[...ESS],variety:'balanced',theme:'system',overrides:{},anchor:week(date()),updated:Date.now()}}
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
  let result={...base,...old,version:VERSION,library:lib,profiles,history:old.history.map((h,i)=>({...h,uid:h.uid||'legacy-'+(h.time||i)+'-'+i,items:h.items.map(normalizeItem)})),draft:old.draft?{...old.draft,items:old.draft.items.map(x=>({...normalizeItem(x),complete:!!x.complete}))}:null};
  // Preserve v1 workout snapshots. Soreness with unknown date expires instead of silently blocking recommendations forever.
  if(legacy)result.soreDates=Object.fromEntries(Object.keys(old.sore||{}).map(m=>[m,date()]));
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
  if(start>today){let latestPt=sortHistory(s.history.filter(h=>h.pt&&h.date<=today)).at(-1);ptNext=latestPt?flip(latestPt.region):s.pt;for(let t=shift(today,1);t<start;t=shift(t,1))if(planned(s,t)?.kind==='pt')ptNext=flip(ptNext)}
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
  }return picked;
 }
 function lastPerformance(s,e){return sortHistory(s.history).reverse().flatMap(h=>h.items.filter(x=>x.complete!==false).map(x=>({...x,loggedDate:h.date}))).find(x=>x.id===e.id&&[x.sets,x.reps,x.weight,x.duration].some(v=>String(v??'').trim()!=='')||x.id===e.id&&x.setDetails?.length)}
 function draftItem(s,e){return {...clone(e),complete:false,sets:'',reps:'',weight:'',duration:'',notes:'',variation:e.suggestedVariation||'',variation2:e.suggestedVariation2||'',setDetails:[],reason:e.reason||''}}
 return {KEY,VERSION,EQUIP,GROUPS,ESS,clone,nameRegion,flip,date,parse,shift,week,daysBetween,validDate,sortHistory,fresh,migrate,muscleNames,entries,credit,metrics,doneEss,soreness,availability,variants,planned,latest,schedule,suggest,lastPerformance,draftItem}
})();
