// A small comparison model for testing a design proposal in the field book.
const contexts={
  school:{label:'School crossing',baseline:8,shared:true,lesson:'Children walk from the bus stop while deliveries use the main gate.'},
  market:{label:'Market street',baseline:10,shared:true,lesson:'Shoppers approach on foot while stalls receive supplies.'},
  library:{label:'Library entrance',baseline:7,shared:false,lesson:'Visitors take a detour from the bus stop to reach the public door.'}
};
const changes={
  crossing:{label:'Add a direct crossing',steps:-3,separates:false},
  pickup:{label:'Move deliveries to a separate curb',steps:0,separates:true},
  door:{label:'Move the public door toward the sidewalk',steps:-2,separates:false}
};
export function compareCase(site,choice){
  const context=contexts[site],change=changes[choice];
  return {before:context.baseline,after:context.baseline+change.steps,sharedBefore:context.shared,sharedAfter:context.shared&&!change.separates};
}
export function buildDesignCase(root,add,plate){
  const key='material-ecologies:apiary-case';
  let saved={site:'school',choice:'crossing',prediction:'',siteName:'',observation:'',revision:''};
  try{saved={...saved,...JSON.parse(localStorage.getItem(key))};}catch{}
  const store=()=>{try{localStorage.setItem(key,JSON.stringify(saved));}catch{}};
  const form=add(root,'div','','research-exercise');
  const select=(field,title,items)=>{
    const label=add(form,'label',title);
    const control=add(label,'select');
    for(const [id,text] of items){const opt=add(control,'option',text);opt.value=id;}
    control.value=saved[field];return control;
  };
  const site=select('site','1. Choose your site',Object.entries(contexts).map(([id,v])=>[id,v.label]));
  const situation=add(form,'p');
  const ownLabel=add(form,'label','Name your own site (optional)');
  const ownSite=add(ownLabel,'input');
  ownSite.value=saved.siteName;ownSite.maxLength=90;
  ownSite.oninput=()=>{saved.siteName=ownSite.value;store();};
  const change=select('choice','2. Choose one change',Object.entries(changes).map(([id,v])=>[id,v.label]));
  const prediction=select('prediction','3. Predict what will improve',[['','Choose a prediction'],['walk','Shorter walk'],['curb','Less conflict at the curb'],['both','Both'],['neither','Neither']]);
  const button=add(form,'button','Run comparison');
  const result=add(form,'section','','research-result');
  result.setAttribute('aria-live','polite');
  const note=(field,title)=>{
    const label=add(form,'label',title);
    const input=add(label,'textarea');input.rows=2;input.value=saved[field];
    input.oninput=()=>{saved[field]=input.value;store();};
  };
  note('observation','4. What did you observe?');
  note('revision','5. What would you change and test next?');
  add(form,'p','This simplified model compares walking steps and whether the curb is shared. Your choices and notes are saved on this device.');
  const plateTitle=add(plate,'h4');
  const routes=add(plate,'div','','case-routes');
  const caption=add(plate,'figcaption');
  function drawRoutes(run){
    const site=contexts[saved.site];
    plateTitle.textContent=site.label;
    routes.replaceChildren();
    function route(label,steps,shared){
      const row=add(routes,'div','','case-route');
      add(row,'span',label);
      const track=add(row,'div','','case-track');
      track.setAttribute('aria-hidden','true');
      for(let i=0;i<steps;i++)add(track,'i');
      add(row,'small',steps+' steps · '+(shared?'Shared curb':'Separate curb'));
    }
    route('Existing walk',site.baseline,site.shared);
    if(run)route('After your change',run.after,run.sharedAfter);
    caption.textContent='Each dot marks one walking step in the model.';
  }
  function baseline(){
    drawRoutes();
    situation.textContent=contexts[saved.site].lesson;
    result.textContent='';
  }
  site.onchange=()=>{saved.site=site.value;store();baseline();};
  change.onchange=()=>{saved.choice=change.value;store();baseline();};
  prediction.onchange=()=>{saved.prediction=prediction.value;store();baseline();};
  button.onclick=()=>{
    if(!saved.prediction){result.textContent='Choose a prediction before running the comparison.';prediction.focus();return;}
    const run=compareCase(saved.site,saved.choice);
    drawRoutes(run);
    const walk=run.after<run.before,curb=run.sharedBefore&&!run.sharedAfter;
    const actual=walk&&curb?'both':walk?'walk':curb?'curb':'neither';
    result.replaceChildren();
    add(result,'h4',saved.siteName.trim()||'Your experiment');
    add(result,'p',`Walking distance · ${run.before} → ${run.after} steps`);
    add(result,'p',`Curb use · ${run.sharedBefore?'shared':'separate'} → ${run.sharedAfter?'shared':'separate'}`);
    add(result,'p',actual===saved.prediction?'Your prediction matched the run. Try a different change and compare.':'The run differed from your prediction. Use the results to record what you would change next.');
  };
  baseline();
}
