import {drawBlueprint,testHandoff} from './blueprint.mjs';

export const roles = [
  {
    name:'Observer', title:'One bee', station:0,
    scene:'A worker handles a wax scale. Follow the material as it moves from the bee to the comb.',
    question:'Describe the process you saw.',
    options:['Mark the edge where work is happening','Mark the piece that just changed','Mark the opening that remains'],
  },
  {
    name:'Coordinator', title:'The colony', station:3,
    scene:'Tracking makes individual paths visible within a colony. Follow where paths intersect and ask what further evidence would show that the bees depend on one another.',
    question:'Illustrate how two jobs depend on each other.',
    options:['Measure → cut','Cut → assemble','Assemble → check'],
  },
  {
    name:'Designer', title:'Conditions', station:4,
    scene:'A worker places fluid at a brood cell. The behavior draws attention to the conditions at the place where the work happens.',
    question:'Where should the first person leave the piece for the second?',
    options:['Beside its drawing','At the unfinished model','On a shared handoff tray'],
  },
  {
    name:'Tester', title:'Experiment', station:5,
    scene:'The controlled apiary makes environmental conditions available for study.',
    question:'You have arrived midway. What is the first thing you need to establish before you can continue the model?',
    options:['Which piece is ready','Where the piece belongs','Whether the piece has been checked'],
  },
  {
    name:'Builder', title:'TERMES',
    scene:'The TERMES robots sense nearby blocks. A placement changes the structure the next robot encounters.',
    question:'What cue could your unfinished model give the next builder?',
    options:['A labelled piece beside its outline','An empty slot shaped to fit the next piece','A ready marker beside the checked piece'],
  },
  {
    name:'Next contributor', title:'Shared bench',
    scene:'You have inherited an unfinished model. Read its handoff and decide what you could actually do next.',
    question:'What would you change about your own handoff after using this one?',
    options:['Make the ready piece easier to identify','Make its destination clearer','Make the check status visible'],
  },
];

const example = {
  schema:1,
  choices:[1,1,2,2,0,0],
  note:'The west screen is cut and on the tray beside its outline. Its fit has still to be checked.',
};
const key='material-ecologies-apiary-workshop-v1';
const processFields=['Before the action','What the bee did','What changed afterward'];
const tasks=['Measure','Cut','Assemble','Check'];
const shortText=value=>typeof value==='string'?value.slice(0,360):'';
function readProcess(data){
  return processFields.map((_,index)=>shortText(data?.process?.[index]));
}
const validChoice=(value,index)=>Number.isInteger(value)&&value>=0&&value<roles[index].options.length;
const validHandoff=data=>data?.schema===1&&Array.isArray(data.choices)&&data.choices.length===6&&
  data.choices.every(validChoice)&&typeof data.note==='string'&&data.note.length<=360;

function restore(){
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(data?.choices)&&data.choices.length<=6&&data.choices.every(validChoice)){
      return {choices:data.choices,note:shortText(data.note),process:readProcess(data),handoff:shortText(data.handoff)};
    }
  } catch {}
  return {choices:[],note:'',process:readProcess(),handoff:''};
}

export function createWorkshop(dialog, openStation, {standalone=false}={}){
  const draft=restore();
  let step=Math.min(draft.choices.length,5);
  let incoming=example;
  let handoffLabel='Example handoff';
  let triedIncoming=false;
  const body=dialog.querySelector('.workshop-body');

  function save(){
    try { localStorage.setItem(key,JSON.stringify(draft)); } catch {}
  }
  function render(){
    const role=roles[step], checked=draft.choices[step];
    const inherited=step>0?roles[step-1].options[draft.choices[step-1]]:'A model base with one unfinished screen';
    body.innerHTML=`
      <p class="workshop-step">Role ${step+1} of ${roles.length} · ${role.title}</p>
      <h3>${role.name}</h3>
      <p>${role.scene}</p>
      <div class="workshop-evidence"></div>
      <figure class="workshop-model" aria-label="Model and bench diagram">
        <div class="bench-blueprint"></div>
        <figcaption><strong>Inherited:</strong> ${inherited}</figcaption>
      </figure>
      <div class="workshop-incoming" hidden></div>
      <fieldset class="workshop-choice" ${step<2?'hidden':''}>
        <legend>${role.question}</legend>
        ${role.options.map((choice,index)=>`<label><input type="radio" name="role-choice" value="${index}" ${checked===index?'checked':''}> ${choice}</label>`).join('')}
      </fieldset>
      <div class="role-input"></div>
      <label class="workshop-note" hidden>Leave one instruction or open question<textarea maxlength="360" rows="3"></textarea></label>
      <div class="workshop-actions">
        <button type="button" data-prev ${step===0?'disabled':''}>Previous role</button>
        <button type="button" data-next>${step===5?'Save handoff':'Pass to next role'}</button>
        <button type="button" data-export hidden>Download handoff</button>
      </div>
      <p class="workshop-status" role="status"></p>`;
    body.scrollTop=0;
    function showBench(){
      body.querySelector('.bench-blueprint').innerHTML=drawBlueprint(draft.choices.slice(0,step+1),step);
      const preview=body.querySelector('figcaption');
      preview.textContent=step===0?'Starting model · One unfinished west screen.':'Inherited · '+inherited;
    }
    showBench();
    const evidence=body.querySelector('.workshop-evidence');
    if(role.station!==undefined){
      const button=document.createElement(standalone?'a':'button');
      button.type='button';
      button.textContent='View station film';
      if(standalone){button.href='/apiary/?station='+(role.station+1);button.target='_blank';button.rel='noopener';}
      else button.onclick=()=>{dialog.close();openStation(role.station);};
      evidence.append(button);
    }else if(step===4){
      const link=document.createElement('a');
      link.href='https://wyss.harvard.edu/media-post/termite-inspired-robots/';
      link.target='_blank';
      link.rel='noopener';
      link.textContent='View the TERMES prototype';
      evidence.append(link);
    }
    const status=body.querySelector('.workshop-status');
    const roleInput=body.querySelector('.role-input');
    if(step===0){
      roleInput.innerHTML='<h4>'+role.question+'</h4><p>Record what you can see in the film. Your notes will go to the coordinator.</p>';
      processFields.forEach((name,index)=>{
        const label=document.createElement('label');
        label.textContent=name;
        const field=document.createElement('textarea');
        field.rows=2;
        field.maxLength=360;
        field.value=draft.process[index];
        field.oninput=()=>{draft.process[index]=field.value;save();};
        label.append(field);
        roleInput.append(label);
      });
    }
    if(step===1){
      const note=document.createElement('blockquote');
      note.textContent=draft.process.filter(Boolean).join(' → ');
      roleInput.innerHTML='<h4>'+role.question+'</h4><p>Select a job and then the job that uses its output. The arrow will appear on the blueprint.</p><div class="role-job-cards" aria-label="Model-making jobs"></div><p class="role-link" aria-live="polite"></p><label>What does the second person need from the first?<textarea rows="2" maxlength="360"></textarea></label>';
      if(note.textContent)roleInput.prepend(note);
      const cards=roleInput.querySelector('.role-job-cards');
      const link=roleInput.querySelector('.role-link');
      let first;
      const updateLink=()=>{link.textContent=first!==undefined?tasks[first]+' → choose the next job':
        validChoice(draft.choices[1],1)?tasks[draft.choices[1]]+' → '+tasks[draft.choices[1]+1]:'Choose the first job.';};
      tasks.forEach((task,index)=>{
        const card=document.createElement('button');
        card.type='button';
        card.textContent=task;
        card.onclick=()=>{
          if(first===undefined){first=index;updateLink();return;}
          if(index!==first+1){
            status.textContent='Choose the job immediately after '+tasks[first]+', or choose a new first job.';
            first=undefined;updateLink();return;
          }
          if(draft.choices[1]!==first&&draft.choices.length>2){draft.choices.length=2;draft.note='';}
          draft.choices[1]=first;
          first=undefined;
          status.textContent='';
          save();showBench();updateLink();
        };
        cards.append(card);
      });
      updateLink();
      const field=roleInput.querySelector('textarea');
      field.value=draft.handoff;
      field.oninput=()=>{draft.handoff=field.value;save();};
    }
    if(step===2&&draft.handoff.trim()){
      const summary=document.createElement('p');
      summary.textContent='From the coordinator: '+draft.handoff;
      roleInput.append(summary);
    }
    const note=body.querySelector('.workshop-note textarea');
    const download=body.querySelector('[data-export]');
    if(step===5){
      const handoff=body.querySelector('.workshop-incoming');
      handoff.hidden=false;
      handoff.innerHTML='<strong></strong><p></p><div class="inherited-blueprint"></div><fieldset><legend>Which cue would you follow?</legend><button type="button">Read the label</button> <button type="button">Check the empty slot</button> <button type="button">Find the ready marker</button></fieldset><output aria-live="polite"></output><label>Open another visitor’s handoff <input type="file" accept=".json,application/json"></label>';
      handoff.querySelector('strong').textContent=handoffLabel;
      handoff.querySelector('p').textContent=incoming.note||roles[4].options[incoming.choices[4]];
      const result=handoff.querySelector('output');
      const updateIncoming=()=>{handoff.querySelector('.inherited-blueprint').innerHTML=drawBlueprint(incoming.choices.slice(0,5),4,triedIncoming,'inherited-grid');};
      handoff.querySelectorAll('button').forEach((button,index)=>{
        button.onclick=()=>{
          const attempt=testHandoff(incoming.choices,index);
          triedIncoming=attempt.placed;
          result.textContent=attempt.text;
          updateIncoming();
        };
      });
      updateIncoming();
      handoff.querySelector('input').onchange=async event=>{
        const file=event.target.files[0];
        if(!file)return;
        try {
          if(file.size>12000)throw Error();
          const data=JSON.parse(await file.text());
          if(!validHandoff(data))throw Error();
          incoming=data;
          triedIncoming=false;
          handoffLabel='Visitor handoff';
          render();
        } catch { status.textContent='Choose a handoff file downloaded from this workshop.'; }
      };
      note.parentElement.hidden=false;
      note.value=draft.note;
      note.oninput=()=>{draft.note=note.value;save();};
      download.hidden=draft.choices.length!==6;
      download.onclick=()=>{
        const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,...draft})],{type:'application/json'}));
        const link=document.createElement('a');
        link.href=url;
        link.download='apiary-handoff.json';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
    }
    body.querySelectorAll('input[type=radio]').forEach(input=>{
      input.onchange=()=>{
        const affectedLaterRole=step<draft.choices.length-1&&draft.choices[step]!==Number(input.value);
        draft.choices[step]=Number(input.value);
        if(affectedLaterRole){
          draft.choices.length=step+1;
          draft.note='';
          status.textContent='Later roles will be revisited with this change.';
        }
        save();
        showBench();
      };
    });
    body.querySelector('[data-prev]').hidden=!standalone;
    body.querySelector('[data-prev]').onclick=()=>{if(step>0){step--;render();body.querySelector('h3').focus();}};
    body.querySelector('[data-next]').onclick=()=>{
      if(step===0){
        if(draft.process.some(value=>!value.trim())){status.textContent='Describe what happened before, during, and after the action.';return;}
        draft.choices[0]??=1;
        save();
      }
      if(step===1&&!draft.handoff.trim()){status.textContent='Describe what the second person needs.';return;}
      if(!validChoice(draft.choices[step],step)){
        status.textContent='Choose what you’ll pass to the next role.';
        return;
      }
      if(step<5){step++;if(standalone){render();body.querySelector('h3').focus();}else dialog.close();}
      else{
        if(!triedIncoming){status.textContent='Try the inherited handoff before saving your revision.';return;}
        save();
        download.hidden=false;
        status.textContent='Handoff saved on this device. Download it to pass it to someone else.';
      }
    };
    body.querySelector('h3').tabIndex=-1;
  }

  function openAt(index){
    if(index>draft.choices.length)return;
    step=index;
    render();
    if(!dialog.open)dialog.showModal();
  }
  return {openAt,nextRole:()=>Math.min(draft.choices.length,roles.length-1)};
}
