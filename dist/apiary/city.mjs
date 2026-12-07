const width=7;
const cells=Array.from({length:35},(_,i)=>i);
const mainRoad=i=>i>=14&&i<=20;
const places={0:'West Homes',5:'East Homes',32:'Bus Stop',8:'Residential Court',12:'Main Street',24:'Bus Corner'};
const lots=[8,12,24];
const origins=[0,5,32];
const crossings=[15,19];
const candidates=[16,17,18];
const projects={
  market:{label:'Market',icon:'▤',need:0},
  clinic:{label:'Clinic',icon:'✚',need:1},
  hospital:{label:'Hospital',icon:'✚',need:null},
  business:{label:'Office',icon:'▥',need:null},
  link:{label:'Pedestrian connection',icon:'↔',need:2}
};
const needs=[
  'West Homes · Groceries take two buses',
  'East Homes · Routine care is across town',
  'East Homes · The bus stop requires a detour'
];
export const roles=[
  {name:'Policy planner',title:'Fund two projects',question:'What is missing, and what already exists but is hard to reach?',film:0},
  {name:'Urban planner',title:'Find a site for each project',question:'Who should each location make it easier to reach?',film:1},
  {name:'Urban designer',title:'Walk the plan and revise it',question:'What changes when you follow the street instead of a straight line?',film:3},
  {name:'Architect',title:'Put the doors where people arrive',question:'Where do the public route and the delivery route meet the building?',film:5},
  {name:'District coordinator',title:'Keep the curb working',question:'When do two users need the same space?',film:8},
  {name:'Resident',title:'Try the neighborhood with a new constraint',question:'Which earlier decision shapes what this resident can do?',film:9}
];
const outcomes=[
  'Your funding choices decide which needs the planner can address.',
  'Your placement decides what residents will have to walk in Mission 3.',
  'Your chosen routes tell the architect where people actually arrive.',
  'Your loading door gives the coordinator a separate place for deliveries.',
  'Your replay shows whether the bus and delivery can use the street without blocking each other.',
  'Repeating the same trip shows whether your entrance change removed the barrier.'
];
const mindsets=[
  ['Observe before proposing.', 'The Apiary begins by making behavior observable. Watch what residents already do before deciding what to fund.'],
  ['Place for the person who needs it.', 'Use the Apiary’s focus on the conditions around a living system. Look at homes, roads, and crossings before placing a service.'],
  ['Test the route before committing.', 'Carry the exhibit’s experimental approach into the city. Change one condition and repeat the same trip to see what it affects.'],
  ['Design where people and buildings meet.', 'The Apiary invites you to ask how an enclosure shapes activity. Use the paths people took to decide where doors belong.'],
  ['Look for conflicts between roles.', 'The exhibit asks how individual actions affect a whole system. Watch what happens when the bus and delivery need the same curb.'],
  ['Check the design through someone else’s experience.', 'Carry the exhibit’s method into a new situation. Try the same neighborhood with a step-free requirement, then test a change.']
];
const prompts=[
  'Drag a project onto a resident’s need. Fund two projects. Compare what each one changes before you pass the budget forward.',
  'Place one project at a time. Compare the sites from the resident’s starting point.',
  'Select a trip and move one square at a time. Record both original trips. Then move a building or place a trial crossing and walk both again.',
  'Choose a building. Place its public door on the side people approached in the route test, then put its loading door on another side.',
  'Run the morning to see where arrivals overlap. Move the delivery to another time or to the loading side you chose, then replay.',
  'Walk or roll from the bus stop to the public entrance. Try a step-free landing or another crossing, then repeat the same errand.'
];
const storage='apiary-neighborhood-v2';
const initial=()=>({step:0,funded:[],plan:{sites:{},pins:{},crossing:null},original:null,trial:null,doors:{},schedule:{time:'09:00',curb:'shared'},landing:false,residentCrossing:null});
const near=(a,b)=>Math.abs(a%width-b%width)+Math.abs(Math.floor(a/width)-Math.floor(b/width))===1;
const neighbors=i=>cells.filter(cell=>near(cell,i));
const label=key=>projects[key].label;
const clone=value=>structuredClone(value);

function read(){
  try{
    const saved=JSON.parse(localStorage.getItem(storage));
    if(saved&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<=6)return saved;
  }catch{}
  return initial();
}

export function createWorkshop(dialog,openFilm,{standalone=false}={}){
  const body=dialog.querySelector('.workshop-body');
  let state=read(),step=0,phase='reflection',films=[],preview=false,returnPhase='reflection';
  let piece='',message='',activeTrip=null,focusTarget='';
  const buildings=()=>state.funded.filter(key=>key!=='link');
  const save=()=>{try{localStorage.setItem(storage,JSON.stringify(state));}catch{}};
  const button=(id,text,drag=false)=>`<button type="button" data-command="${id}" class="${phase==='play'&&guide()[0]===id?'city-recommended':''}" aria-pressed="${piece===id}" ${drag?'draggable="true"':''}>${text}</button>`;
  function plan(){
    return step===2&&state.trial?state.trial.plan:state.plan;
  }
  function goals(){
    return state.funded.map(key=>({
      key,from:key==='link'?5:state.plan.pins[key],
      to:key==='link'?32:plan().sites[key],
      title:key==='link'?'East Homes → Bus Stop':places[state.plan.pins[key]]+' → '+label(key)
    }));
  }
  const activeBuilding=()=>buildings().find(key=>piece.endsWith('-'+key))??buildings().find(key=>!state.doors[key]?.loading)??buildings()[0];
  const residentBuilding=()=>buildings()[0];
  const walkable=(i,p)=>!mainRoad(i)||crossings.includes(i)||i===p.crossing||i===p.extra||(step===5&&i===state.residentCrossing);

  function guide(){
    if(activeTrip){
      const destination=step===5?label(activeTrip.key)+' public door':activeTrip.key==='link'?'Bus Stop':label(activeTrip.key);
      return ['',`Move the ● resident one outlined square at a time toward the gold flag at ${destination}. Use a marked crossing to get across the road.`];
    }
    if(complete())return ['pass',step===5?'Select Finish neighborhood to save your completed design.':'Select Pass neighborhood forward. Your decisions become the starting point for the next role.'];
    const [kind,key]=piece.split('-');
    const guidePiece=(command,name,target)=>[command,piece===command?`Place ${name} ${target}.`:`Select ${name}, then place it ${target}. You can also drag it there.`];
    if(step===0){
      if(kind==='fund')return [piece,`Which resident would ${label(key)} help? Drop it on that resident’s need below.`];
      return ['',state.funded.length?'Fund one more project for an unmet need. Pick a piece from the tray, then select the need it addresses.':'Start with the cards labeled Resident needs. Pick a piece from the tray and drag it onto the problem it would solve.'];
    }
    if(step===1){
      const project=nextPlacement();
      const {command,distances,recommended}=placementOptions(project);
      const directions={
        8:'one row below and one square right of West Homes',
        12:'directly below East Homes and above the existing crossing',
        24:'one row above and one square left of the Bus Stop',
        16:'on the main road, one square right of the left-hand crossing',
        17:'in the middle of the main road, directly above Bus Corner',
        18:'on the main road, one square left of the right-hand crossing'
      };
      const where=places[recommended]??'the highlighted New Crossing';
      return [command,`Select ${where}, ${directions[recommended]}. This placement gives residents a shortest walk of ${distances.get(recommended)} map steps.`];
    }
    if(step===2){
      if(piece==='crossing')return guidePiece(piece,'the trial crossing','on an outlined road square');
      if(kind==='move')return guidePiece(piece,label(key),'on a different outlined lot');
      const completed=state.trial?.trips??state.originalDraft??{};
      const next=goals().find(goal=>!completed[goal.key]);
      if(next)return ['trip-'+next.key,`Select Walk ${next.title}. The dot marks your starting point and the flag marks your destination.`];
      if(state.trial)return ['', 'Compare the Original and Trial rows. Select Keep original layout or Adopt trial layout to give the architect the version you prefer.'];
      return ['crossing','Change one thing for the trial. Select Try another crossing and place it on the road, or move a building to a vacant lot.'];
    }
    if(step===3){
      const building=activeBuilding();
      if(kind==='public'||kind==='loading')return guidePiece(piece,label(key)+' '+kind+' door',kind==='public'?'on the outlined end of the tested walk':'on an outlined side away from the public door');
      return state.doors[building]?.public===undefined?
        guidePiece('public-'+building,'Public door · '+label(building),'where the tested walk reaches the building'):
        guidePiece('loading-'+building,'Loading door · '+label(building),'on a different outlined side');
    }
    if(step===4){
      if(!state.morningBefore)return ['morning','Select Run morning to see why the bus and delivery wait at the shared curb.'];
      if(state.schedule.time==='09:00'&&state.schedule.curb==='shared')return ['time-09:15','Move Delivery booking to 09:15, or select Separate service curb. Either change gives the bus room.'];
      return ['morning','Select Replay morning and compare the new wait with the original.'];
    }
    if(!state.residentBefore)return ['resident','Select Start at Bus Stop and follow the outlined squares to the gold flag.'];
    if(!state.landing)return ['landing','The step blocked entry. Select Install step-free landing to level the entrance.'];
    return ['resident','Select Start at Bus Stop again and reach the same entrance to verify the change.'];
  }

  const nextPlacement=()=>state.funded.find(key=>key==='link'?state.plan.crossing===null:state.plan.sites[key]===undefined);

  function placementTarget(i,command){
    const [kind,key]=command.split('-');
    const p=plan();
    if(kind==='site'||kind==='move')return lots.includes(i)&&!Object.values(p.sites).includes(i);
    if(kind==='pin')return origins.includes(i);
    if(command==='crossing')return candidates.includes(i)&&i!==p.crossing&&i!==p.extra&&i!==state.residentCrossing;
    if(kind==='public')return i===state.approaches?.[key];
    if(kind==='loading')return near(p.sites[key],i)&&i!==state.approaches?.[key];
    return false;
  }

  function placementDistance(from,to,p){
    const queue=[[from,0]];
    const visited=new Set([from]);
    for(const [cell,steps] of queue){
      if(cell===to)return steps;
      for(const next of neighbors(cell)){
        if(visited.has(next)||!walkable(next,p))continue;
        visited.add(next);
        queue.push([next,steps+1]);
      }
    }
    return null;
  }

  function placementOptions(project){
    const p=plan();
    const command=project==='link'?'crossing':'site-'+project;
    const origin=project==='market'?0:5;
    const options=project?cells.filter(i=>placementTarget(i,command)):[];
    const distances=new Map(options.map(i=>[i,placementDistance(origin,project==='link'?32:i,project==='link'?{...p,crossing:i}:p)]));
    const shortest=Math.min(...distances.values());
    const recommended=options.find(i=>distances.get(i)===shortest);
    return {command,distances,shortest,recommended};
  }

  function map(){
    const p=plan();
    const project=step===1?nextPlacement():null;
    const origin=project==='market'?0:project?5:null;
    const start=activeTrip?.path.at(-1);
    const {distances,shortest,recommended}=placementOptions(project);
    return `<div class="city-key">${project?'<span>● Homes you serve</span><span>Outlined squares are available</span><span>Steps measure the shortest walk using crossings</span>':'<span>▣ Lot or building</span><span>● Resident</span>'}<span>▧ Main road</span><span>╫ Crossing</span></div>
    <div class="city-board ${project?'city-placement-map':''}" aria-label="Neighborhood map">${cells.map(i=>{
      const building=buildings().find(k=>p.sites[k]===i);
      const marked=walkable(i,p)&&mainRoad(i);
      const text=building?label(building):places[i]??(marked?'Crossing':mainRoad(i)?'Road':'');
      const icon=building?projects[building].icon:lots.includes(i)?'▣':i===32?'▤':origins.includes(i)?'⌂':marked?'╫':mainRoad(i)?'▧':'';
      const route=Object.values(state.original??{}).some(r=>r.path.includes(i));
      const currentRoute=Object.values((state.trial??state.comparison?.trial)?.trips??{}).some(r=>r.path.includes(i));
      const trace=activeTrip?.path.includes(i);
      const target=activeTrip?near(start,i)&&walkable(i,p):placementTarget(i,step===1&&project?(project==='link'?'crossing':'site-'+project):piece);
      const destination=activeTrip?.to===i;
      const distance=distances.get(i);
      const comparison=distances.has(i)?`${distance} steps${distance===shortest?' · shortest':''}`:'';
      const name=project==='link'&&comparison?'New crossing':text;
      const pins=buildings().filter(k=>p.pins[k]===i).map(k=>label(k)+' access pin');
      const door=step<3?[]:buildings().flatMap(k=>['public','loading'].filter(kind=>state.doors[k]?.[kind]===i).map(kind=>label(k)+' '+kind+' door'));
      return `<button type="button" data-cell="${i}" aria-label="${[name,comparison,...(door||[])].filter(Boolean).join(', ')||'Sidewalk'}, row ${Math.floor(i/width)+1}, column ${i%width+1}${pins.length?', '+pins.join(', '):''}" class="city-cell ${mainRoad(i)?'city-service-tile':''} ${building||places[i]?'city-feature':''} ${target?'city-target':''} ${i===recommended?'city-placement-recommended':''} ${route?'city-before':''} ${currentRoute||trace?'city-resident':''} ${start===i?'city-current':''} ${destination||origin===i?'city-goal':''}">
      <b>${start===i||origin===i?'●':destination?'⚑':door?.length?'⇥':icon}</b><small>${destination?'Destination · ':''}${name||door?.join(' / ')||''}${pins.length?' ⚑':''}</small>${origin===i?'<span class="city-map-note">Start here</span>':''}${comparison?`<span class="city-map-note">${i===recommended?'Place here · ':''}${comparison}</span>`:''}</button>`;
    }).join('')}</div>`;
  }

  function metrics(trip){
    return trip?`${trip.path.length-1} steps · ${trip.path.filter(mainRoad).length} crossings · ${trip.arrived?'Arrived':'Stopped at entrance'}`:'Not tested';
  }
  function morning(){
    const key=buildings().find(k=>k==='market')??buildings()[0];
    const loading=state.doors[key].loading;
    const sameTime=state.schedule.time==='09:00';
    const conflict=sameTime&&state.schedule.curb==='shared';
    return {time:state.schedule.time,curb:state.schedule.curb,text:`${label(key)} delivery at ${state.schedule.time} · ${state.schedule.curb==='shared'?'bus frontage':'service curb at row '+(Math.floor(loading/width)+1)}`,wait:conflict?4:0};
  }

  function timeline(){
    const run=state.morningAfter??state.morningBefore;
    if(!run)return '';
    return `<div class="city-timeline" aria-label="Morning replay">
      <strong>09:00 · Bus arrival</strong>
      <span>Shared frontage</span>
      <strong>${run.time} · Delivery</strong>
      <span>${run.curb==='shared'?'Shared frontage':'Separate service curb'}</span>
      <p class="${run.wait?'city-overlap':''}">${run.wait?'Both arrivals need the same curb at 09:00.':'The two arrivals can use the curb without overlapping.'}</p>
    </div>`;
  }

  function planningBrief(){
    const project=nextPlacement();
    const placed=state.funded.filter(key=>key==='link'?state.plan.crossing!==null:state.plan.sites[key]!==undefined);
    const recap=placed.map(key=>key==='link'?'Crossing placed':label(key)+' at '+places[state.plan.sites[key]]).join(' · ');
    if(!project)return `<p>${recap}. The next mission will test the trips from these residents’ homes.</p>${button("redo-placement","Undo last placement")}`;
    const need=project==='market'?'West Homes residents take two buses to buy groceries.':project==='clinic'?'East Homes residents travel across town for routine care.':'East Homes residents have to detour to reach the bus stop.';
    const sites=project==='market'?
      'Residential Court is near West Homes. Main Street has a nearby crossing. Bus Corner is across the main road.':
      project==='clinic'?'Main Street is near East Homes and an existing crossing. Residential Court is farther west. Bus Corner is across the main road.':
      'The outlined squares are possible new crossings. Choose where you would connect the homes to the bus stop.';
    return `<div class="city-planning-brief"><article><h4>Place the ${label(project)}</h4><p>${need}</p><p>${sites}</p></article></div>
      <div class="hive-tools">${project==='link'?button('crossing','Drag pedestrian connection',true):button('site-'+project,'Drag '+label(project),true)}${placed.length?button('redo-placement','Undo last placement'):''}</div>`;
  }

  function play(){
    const key=activeBuilding();
    const originalReady=Boolean(state.original);
    const trialReady=state.trial&&goals().every(g=>state.trial.trips[g.key]);
    const measuredTrial=state.trial??state.comparison?.trial;
    const controls=[
      ()=>`<div class="city-funding-board">
      <section><h4 class="city-section-label">Project tray</h4><div class="hive-tools city-projects">${Object.keys(projects).map(k=>button('fund-'+k,'<span class="city-piece-icon" aria-hidden="true">'+projects[k].icon+'</span><span>'+label(k)+'</span>',true)).join('')}</div></section>
      <section><h4 class="city-section-label">Resident needs</h4><div class="city-needs">${needs.map((need,i)=>{
        const [place,problem]=need.split(' · ');
        const funded=state.funded.find(k=>projects[k].need===i);
        return `<button type="button" data-need="${i}" class="${piece.startsWith('fund-')?'city-drop-need':''}"><span class="city-need-place">${place}</span><span>${problem}</span><small>${funded?'✓ '+label(funded):'Unfunded'}</small></button>`;
      }).join('')}</div></section></div>
      <div class="city-funding-progress"><span class="city-fund-slots" aria-hidden="true">${[0,1].map(i=>`<i class="${state.funded.length>i?'is-funded':''}"></i>`).join('')}</span><span>${state.funded.length} of 2 projects funded</span></div>`,
      ()=>planningBrief(),
      ()=>`<div class="hive-tools">${state.approaches?'':goals().map(g=>button('trip-'+g.key,'Walk '+g.title)).join('')}${originalReady&&!state.approaches?buildings().map(k=>button('move-'+k,'Try moving '+label(k),true)).join('')+button('crossing','Try another crossing',true):''}</div>
      <div class="city-trip-results">${goals().map(g=>`<p><strong>${g.title}</strong> Original ${metrics(state.original?.[g.key]??state.originalDraft?.[g.key])}${measuredTrial?' · Trial '+metrics(measuredTrial.trips[g.key]):''}</p>`).join('')}</div>${trialReady?`<div class="hive-tools">${button('keep','Keep original layout')}${button('adopt','Adopt trial layout')}</div>`:''}`,
      ()=>`<div class="hive-tools">${buildings().map(k=>button('public-'+k,'Public door · '+label(k),true)+button('loading-'+k,'Loading door · '+label(k),true)).join('')}</div><p>The highlighted public-door square is the last sidewalk square on the tested approach. Choose another side for loading.</p>`,
      ()=>`<p>Bus arrivals at 09:00 use the shared frontage. The delivery starts at that frontage too.</p><div class="hive-tools">${button('morning',state.morningBefore?'Replay morning':'Run morning')}${button('delivery','Delivery booking',true)}${button('time-09:15','09:15 · later delivery')}${button('curb','Separate service curb')}</div>
      ${timeline()}${state.morningBefore?`<p>Original · ${state.morningBefore.text} · ${state.morningBefore.wait} min waiting</p>`:''}${state.morningAfter?`<p>Replay · ${state.morningAfter.text} · ${state.morningAfter.wait} min waiting</p>`:''}`,
      ()=>`<div class="city-arrival" aria-label="Public entrance elevation"><div class="city-facade"><span>${label(residentBuilding())}</span><b>Public door</b></div><div class="city-landing ${state.landing?'city-level':''}"><span>${state.landing?'Level landing':'Step at entrance'}</span></div></div>
      <p>You’re arriving by bus and need a step-free trip to ${label(residentBuilding())}. ${state.landing?'Its public approach now has a level landing.':'Its public approach has a step.'}</p><div class="hive-tools">${button('resident','Start at Bus Stop')}${state.residentBefore?button('landing','Install step-free landing')+button('crossing','Try another crossing',true):''}</div><p>First trip · ${metrics(state.residentBefore)}${state.residentAfter?' · Replay '+metrics(state.residentAfter):''}</p>`
    ][step]();
    return `<p class="workshop-step">Mission ${step+1} of 6 · ${roles[step].name}</p><h3>${roles[step].title}</h3><p class="city-mindset"><strong>Think like this role</strong> ${mindsets[step][0]}</p><p class="city-next-move" aria-live="polite"><strong>${complete()?'Ready to continue':'Next move'}</strong> ${guide()[1]}</p><p class="city-mindset"><strong>Why it matters</strong> ${outcomes[step]}</p><p class="city-message" role="status">${message}</p>
    ${controls}${step===0?'<p class="city-legend">Drag a project to a need, or select each in turn. Select a funded need to remove its funding when no piece is selected.</p>':map()+'<p class="city-legend">Select an outlined destination. Use arrow keys to move through the map or walk an active trip.</p>'}
    <div class="city-workshop-footer">
    <button type="button" data-command="pass" class="${complete()?'city-recommended':''}" ${complete()?'':'disabled'}>${step===5?'Finish neighborhood':'Pass neighborhood forward →'}</button>
    ${step===0?button('clear','Clear funding'):''}</div>`;
  }

  function complete(){
    return [
      state.funded.length===2,
      buildings().every(k=>lots.includes(state.plan.sites[k])&&origins.includes(state.plan.pins[k]))&&(!state.funded.includes('link')||state.plan.crossing!==null),
      Boolean(state.approaches),
      buildings().every(k=>state.doors[k]?.public!==undefined&&state.doors[k]?.loading!==undefined),
      Boolean(state.morningAfter),
      Boolean(state.residentAfter?.arrived)
    ][step];
  }

  function update(text){
    message=text;
    save();
    render();
  }

  function fund(index){
    if(!piece){
      state.funded=state.funded.filter(k=>projects[k].need!==index);
      update('Funding released.');return;
    }
    const key=piece.slice(5);
    if(projects[key]?.need!==index){
      update(key==='hospital'?'This resident needs local routine care. Try the clinic.':'That project does not address this trip. Read the need and try another piece.');return;
    }
    if(state.funded.includes(key)){update('Already funded. Choose another project.');return;}
    if(state.funded.length===2){piece='';update('Both funds are committed. Select a funded need to release its funding first.');return;}
    state.funded.push(key);
    piece='';
    update(label(key)+' funded. The other resident needs stay visible.');
  }

  function startTrip(key){
    const goal=step===5?{key,from:32,to:state.doors[key].public}:goals().find(g=>g.key===key);
    activeTrip={...goal,path:[goal.from]};
    piece='';
    if(goal.from===goal.to){finishTrip();return;}
    focusTarget='[data-cell="'+goal.from+'"]';
    update('Start at the marked square. Move to a highlighted neighboring square.');
  }

  function finishTrip(){
    const {key,path}=activeTrip;
    const arrived=step!==5||state.landing;
    const trip={path,arrived};
    activeTrip=null;
    if(step===2){
      if(state.trial)state.trial.trips[key]=trip;
      else{
        state.originalDraft??={};
        state.originalDraft[key]=trip;
        if(goals().every(goal=>state.originalDraft[goal.key]))state.original=clone(state.originalDraft);
      }
    }else if(!state.residentBefore){
      state.residentBefore=trip;
    }else if(state.landing||state.residentCrossing!==null){
      state.residentAfter=trip;
    }
    update(arrived?'Arrival recorded. Compare the routes above the map.':'You reached the public door, but the step blocks entry. Install a level landing and repeat the trip.');
  }

  function place(i){
    const p=plan();
    if(activeTrip){
      const last=activeTrip.path.at(-1);
      if(!near(last,i)){update('Move one square at a time.');return;}
      if(!walkable(i,p)){update('There is no crossing here. Follow the curb to a marked crossing.');return;}
      const previous=activeTrip.path.indexOf(i);
      if(previous>=0)activeTrip.path.splice(previous+1);
      else activeTrip.path.push(i);
      if(i===activeTrip.to)finishTrip();
      else update('Keep going toward the destination.');
      return;
    }
    const target=step===1?nextPlacement():null;
    const command=step===1?(target==='link'?'crossing':target?'site-'+target:''):piece;
    const [kind,key]=command.split('-');
    if((step===1&&kind==='site')||(step===2&&kind==='move')){
      if(!lots.includes(i)||Object.values(p.sites).includes(i)){update('Choose a different vacant lot.');return;}
      if(step===2){
        state.trial={plan:clone(p),trips:{}};
        delete state.approaches;
      }
      plan().sites[key]=i;
      if(step===1)plan().pins[key]=key==='market'?0:5;
      piece='';
      update(label(key)+' placed at '+places[i]+'.');return;
    }
    if(command==='crossing'&&[1,2,5].includes(step)){
      if(!candidates.includes(i)||i===p.crossing||i===p.extra){update('Choose an unused dashed road square.');return;}
      if(step===1)p.crossing=i;
      if(step===2){
        state.trial={plan:{...clone(p),extra:i},trips:{}};
        delete state.approaches;
      }
      if(step===5){state.residentCrossing=i;delete state.residentAfter;}
      piece='';update('Crossing added.');return;
    }
    if(step===3&&['public','loading'].includes(kind)){
      state.doors[key]??={};
      if(kind==='public'&&i!==state.approaches[key]){update('Place the public door on the marked approach from the route test.');return;}
      if(kind==='loading'&&(!near(p.sites[key],i)||i===state.approaches[key])){update('Choose a highlighted side away from the public approach.');return;}
      state.doors[key][kind]=i;
      piece='';update(label(key)+' doors updated.');
    }
  }

  function choose(command){
    if(command==='restart'){returnPhase=phase;phase='restart';render();body.querySelector('[data-command="cancel-restart"]')?.focus();return;}
    if(command==='cancel-restart'){phase=returnPhase;render();return;}
    if(command==='confirm-restart'){
      state=initial();save();
      if(step<2||standalone)openAt(0,{roomFilms:films});
      else{phase='restarted';render();}
      return;
    }
    if(command==='continue-anyway'){
      state.bypassed??=[];
      const base=step-step%2;
      if(!state.bypassed.includes(base))state.bypassed.push(base);
      save();
    }
    if(command==='start'||command==='continue-anyway'){phase='play';focusTarget='.city-next-move';render();return;}
    if(command==='back'){dialog.close();return;}
    if(command==='film'){openFilm?.(roles[step].film);return;}
    if(command==='redo-placement'){
      const last=state.funded.filter(key=>key==='link'?state.plan.crossing!==null:state.plan.sites[key]!==undefined).at(-1);
      if(last==='link')state.plan.crossing=null;
      else{delete state.plan.sites[last];delete state.plan.pins[last];}
      piece='';update('Placement removed. Choose another site.');return;
    }
    if(command==='clear'){state.funded=[];piece='';update('Funding cleared.');return;}
    if(command.startsWith('trip-')){startTrip(command.slice(5));return;}
    if(command==='resident'){startTrip(residentBuilding());return;}
    if(command==='keep'||command==='adopt'){
      const trips=command==='adopt'?state.trial.trips:state.original;
      state.comparison={original:clone(state.original),trial:clone(state.trial),adopted:command==='adopt'};
      if(command==='adopt')state.plan=clone(state.trial.plan);
      state.approaches=Object.fromEntries(buildings().map(k=>[k,trips[k].path.at(-2)]));
      state.trial=null;activeTrip=null;
      update('Layout saved. The architect inherits your tested approaches.');return;
    }
    if(command==='morning'){
      if(!state.morningBefore)state.morningBefore=morning();
      else if(state.schedule.time!=='09:00'||state.schedule.curb!=='shared')state.morningAfter=morning();
      else{update('Move the delivery booking to 09:15 or choose a separate curb, then replay.');return;}
      const result=state.morningAfter??state.morningBefore;
      update(result.wait?'The delivery and bus arrive together at the shared curb.':'The delivery no longer blocks the bus arrival.');return;
    }
    if(command==='time-09:15'||command==='curb'){
      if(!state.morningBefore){update('Run the original morning first.');return;}
      if(command==='time-09:15')state.schedule.time=state.schedule.time==='09:15'?'09:00':'09:15';
      else state.schedule.curb=state.schedule.curb==='shared'?'service':'shared';
      delete state.morningAfter;piece='';
      update('Booking changed. Replay the morning to check the result.');return;
    }
    if(command==='landing'){state.landing=!state.landing;delete state.residentAfter;update(state.landing?'Level landing installed. Start the same trip at the bus stop.':'Level landing removed.');return;}
    if(command==='paired-next'&&phase==='handoff'){
      openAt(step+1,{roomFilms:films});
      body.querySelector('[data-command="start"]')?.focus();
      return;
    }
    if(command==='pass'&&complete()){
      state.step=Math.max(state.step,step+1);save();
      if(step===5){phase='finished';render();}
      else if(standalone)openAt(state.step);
      else{
        phase='handoff';
        render();
        body.querySelector(step%2===0?'[data-command="paired-next"]':'[data-command="back"]')?.focus();
      }
      return;
    }
    activeTrip=null;
    piece=piece===command?'':command;
    update(piece?'Select a matching destination or drag the piece there.':'Piece deselected.');
  }

  const filmsPending=()=>!state.bypassed?.includes(step-step%2)&&films.some(f=>f.required&&!f.watched);
  function reflection(){
    const pending=filmsPending();
    return `<article class="city-folio"><p class="folio-label">Mission ${step+1} of 6 · ${roles[step].name}</p>
    <h2>${preview?'Room checkpoint':roles[step].question}</h2>
    ${preview?'<p>Complete the earlier mission to unlock this checkpoint.</p>':`<section><h3>${mindsets[step][0]}</h3><p>${mindsets[step][1]}</p><h4>Your move</h4><p>${prompts[step]}</p></section>`}
    </article>
    ${films.length?`<section class="city-film-notes"><h3>Film notes</h3><p>${films.filter(f=>f.watched).length} of ${films.length} films watched</p><ul data-film-list></ul></section>`:''}
    ${preview?button('back','Return to gallery'):pending?button('continue-anyway','Continue anyway')+button('back','Return to films'):button('start','Start mission')}${standalone?button('film','Watch the museum film'):''}`;
  }

  function handoff(){
    const paired=step%2===0;
    const next=step+2;
    const location=step===1?'the corridor between Rooms 2 and 3':'the floor marker to the right of Film 10';
    return `<h3>Mission ${step+1} complete</h3><p>Your neighborhood is saved. ${paired?`${roles[step+1].name} is your next role at this checkpoint.`:`Continue through the gallery to Mission ${next} at ${location}.`}</p>
      ${paired?button('paired-next','Continue to Mission '+next):button('back','Return to gallery')}`;
  }

  function checkpointOverview(){
    if(standalone)return '';
    const first=step-step%2;
    const actions=['Match projects to residents’ needs.','Choose a site for each project.','Walk the routes and test a change.','Place doors where people arrive.','Change a delivery time or curb.','Test and improve a step-free trip.'];
    return `<section class="city-checkpoint" aria-label="Missions at this base">
      <h3>Base ${first/2+1} · Missions ${first+1} and ${first+2}</h3>
      <ol start="${first+1}">${[first,first+1].map(index=>{
        const status=index<state.step?'Complete':index===state.step?'Ready':'Locked';
        const reason=status==='Locked'?'Complete Mission '+index+' first.':'';
        return `<li data-status="${status.toLowerCase()}"><strong>Mission ${index+1} · ${roles[index].name}</strong><span>${actions[index]}</span><small>${status}${reason?' · '+reason:''}</small></li>`;
      }).join('')}</ol>
    </section>`;
  }

  function render(){
    const focused=document.activeElement?.dataset;
    body.innerHTML=checkpointOverview()+(phase==='restart'?
      '<h3>Restart the city assignment?</h3><p>This clears the neighborhood and all six missions. Film history stays saved.</p>'+button('cancel-restart','Keep my work')+button('confirm-restart','Restart from Mission 1'):
      phase==='restarted'?'<h3>Ready to start again</h3><p>Return to the first corridor floor marker to begin Mission 1.</p>'+button('back','Return to gallery'):
      phase==='reflection'?reflection():phase==='handoff'?handoff():phase==='finished'?
      '<h3>Neighborhood complete</h3><p>You used the neighborhood you helped plan, changed a barrier, and replayed the trip. Your neighborhood is saved in this browser. Continue past this floor marker to the reading table to build a case of your own.</p>'+map()+button('back','Return to gallery'):play())+(state.step>0||state.funded.length?['reflection','play','finished'].includes(phase)?`<p>${button('restart','Restart assignment')}</p>`:'':'');
    const list=body.querySelector('[data-film-list]');
    if(list)for(const film of films){
      const item=document.createElement('li');
      const notes=document.createElement('details');
      const title=document.createElement('summary');
      title.textContent=film.title;
      const status=document.createElement('small');
      status.textContent=film.watched?'Watched':film.required?'Still to watch':'Additional film';
      title.append(status);notes.append(title);item.append(notes);
      if(film.description){
        const description=document.createElement('p');
        description.textContent=film.description;
        notes.append(description);
      }
      const connection=document.createElement('p');
      connection.textContent=film.connection;
      notes.append(connection);list.append(item);
    }
    body.querySelectorAll('[data-command]').forEach(el=>{
      el.onclick=()=>choose(el.dataset.command);
      if(!el.draggable)return;
      el.ondragstart=e=>{
        const command=el.dataset.command;
        e.dataTransfer.setData('text/plain',command);
        body.querySelectorAll('[data-cell]').forEach(cell=>cell.classList?.toggle('city-drag-target',placementTarget(Number(cell.dataset.cell),command)));
        if(command.startsWith('fund-'))body.querySelectorAll('[data-need]').forEach(need=>need.classList?.add('city-drag-target'));
      };
      el.ondragend=()=>body.querySelectorAll('.city-drag-target').forEach(target=>target.classList.remove('city-drag-target'));

    });
    function bindDrop(el,apply,allowed){
      el.ondragover=e=>e.preventDefault();
      el.ondrop=e=>{
        e.preventDefault();
        const command=e.dataTransfer.getData('text/plain');
        if(!allowed.test(command))return;
        activeTrip=null;piece=command;apply();
      };
    }
    body.querySelectorAll('[data-need]').forEach(el=>{
      const apply=()=>fund(Number(el.dataset.need));
      el.onclick=apply;
      bindDrop(el,apply,/^fund-(market|clinic|hospital|business|link)$/);
    });
    body.querySelectorAll('[data-cell]').forEach(el=>{
      const i=Number(el.dataset.cell);
      el.onclick=()=>{if(phase==='play')place(i);};
      if(phase==='play'&&step>=1)bindDrop(el,()=>place(i),/^(?:(?:site|pin|move|public|loading)-(?:market|clinic)|crossing)$/);
      el.onkeydown=e=>{
        const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-width,ArrowDown:width}[e.key];
        const next=i+offset;
        if(!cells.includes(next)||!near(i,next))return;
        e.preventDefault();
        if(activeTrip&&activeTrip.path.at(-1)===i)place(next);
        body.querySelector('[data-cell="'+(activeTrip?.path.at(-1)??next)+'"]')?.focus();
      };
    });
    const time=body.querySelector('[data-command="time-09:15"]');
    if(time)bindDrop(time,()=>choose('time-09:15'),/^delivery$/);
    const curb=body.querySelector('[data-command="curb"]');
    if(curb)bindDrop(curb,()=>choose('curb'),/^delivery$/);
    if(focusTarget){
      const target=body.querySelector(focusTarget);
      if(target){if(target.tabIndex<0)target.setAttribute('tabindex','-1');target.focus();}
      focusTarget='';
    }else if(focused){
      for(const name of ['cell','need','command']){
        if(focused[name]!==undefined){body.querySelector('[data-'+name+'="'+CSS.escape(focused[name])+'"]')?.focus();break;}
      }
    }
  }

  function openAt(index,options={}){
    step=Math.min(index,5);
    if(step===1)for(const key of buildings())if(state.plan.sites[key]!==undefined)state.plan.pins[key]=key==='market'?0:5;
    films=options.roomFilms??[];
    preview=Boolean(options.previewOnly);
    phase=state.step===6&&!preview?'finished':'reflection';
    message='';piece='';activeTrip=null;
    render();
    if(!dialog.open)dialog.showModal();
  }
  return {openAt,neighborhood:()=>state.step>=3&&state.original?clone(state):null,nextRole:()=>Math.min(state.step,5),completedMissions:()=>state.step};
}
