export const roles=[
  {name:'Observer',title:'One bee',source:'selection-1.mp4',question:'What can one addition make possible?',action:'Place an amber cell beside the foundation, then fold it up.'},
  {name:'Coordinator',title:'The colony',source:'selection-4.mp4',question:'How can another contribution continue the work?',action:'Attach a cell to an open edge of the amber cell.'},
  {name:'Designer',title:'Conditions',source:'selection-5.mp4',question:'Can an edge shelter a space and still let someone pass?',action:'Place a screen between two cells. Use Swing screen to try both positions.'},
  {name:'Tester',title:'Experiment',embed:'n4dRPsbwhlQ',question:'What happens when someone uses the path you designed?',action:'Move the marker to the neighboring cell. The model records where you pass or stop.'},
  {name:'Builder',title:'Design precedent',link:'https://wyss.harvard.edu/media-post/termite-inspired-robots/',question:'Can you preserve the screen and make the route easier to use?',action:'Attach a hinge to the screen joint. Swing the screen and try the same route again.'},
  {name:'Next contributor',title:'Shared growth',question:'Where could the next contribution begin?',action:'Add a cell to an exposed edge. Leave the model ready for another person to extend.'},
];
const visualSteps=[
  ['Flat cell','Fold upward','An edge to build on'],
  ['Inherited cell','Connect a cell','A new edge opens'],
  ['Open route','Swing the screen','Shelter changes access'],
  ['Start point','Try the route','See where it stops'],
  ['Blocked route','Add a hinge','Try the same route again'],
  ['Inherited hive','Extend an edge','Leave room to grow']
];
function visualStory(step){
  const hex='<path d="M30 9 46 18v19l-16 9-16-9V18z"/>';
  const cell=(x,color)=>`<g transform="translate(${x} 0)" fill="${color}">${hex}</g>`;
  const barrier='<path d="M51 8v39" stroke="#f0a96c" stroke-width="5"/>';
  const path=(end,color)=>`<path d="M22 29h${end}m-7-6 7 6-7 6" fill="none" stroke="${color}" stroke-width="3"/><circle cx="22" cy="29" r="5" fill="${color}"/>`;
  const wax=cell(0,'#c78145'), pale=cell(33,'#d9c6a2');
  const joined=wax+pale;
  const raised=wax+'<path d="M30 28V7l16-6v20z" fill="#f2af67"/>';
  const blocked=joined+barrier+path(21,'#fff1d5')+'<path d="m46 25 10 10m0-10-10 10" stroke="#ffcebb" stroke-width="2"/>';
  const open=joined+'<path d="M51 8h22" stroke="#f0a96c" stroke-width="5"/>'+path(46,'#fff1d5');
  const icons=[[wax,raised,raised+pale],[raised,wax+cell(33,'#8b694b'),joined],
    [joined,joined+barrier,blocked],[joined,path(46,'#fff1d5')+barrier,blocked],
    [blocked,joined+barrier+'<circle cx="51" cy="8" r="6" fill="#f3d395"/>',open],
    [joined,joined+cell(66,'#8b694b'),joined+cell(66,'#d9c6a2')]][step];
  return `<ol class="hive-story" aria-label="How this stage changes the hive">${visualSteps[step].map((label,i)=>
    `<li><svg viewBox="0 -4 102 58" aria-hidden="true">${icons[i]}</svg><span>${label}</span></li>`).join('')}</ol>`;
}
const directions=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const id=point=>point.join(',');
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&Math.abs(n)<=7);
const center=([q,r])=>[320+Math.sqrt(3)*36*(q+r/2),210+54*r];
const neighbors=([q,r])=>directions.map(([x,y])=>[q+x,r+y]);
const key='apiary-popup-hive-v1';
const fresh=()=>({step:0,cells:[[0,0]],handoffSize:3,raised:false,screen:null,open:false,hinge:false,before:null,after:null});
function load(){
  try {const data=JSON.parse(localStorage.getItem(key));if(isModel(data))return data;} catch {}
  return fresh();
}
function isModel(data){
  return data&&Number.isInteger(data.step)&&data.step>=0&&data.step<=6&&
    Array.isArray(data.cells)&&data.cells.length>=1&&data.cells.length<=40&&data.cells.every(validPoint)&&
    (data.step===0||data.cells.length>=2)&&(data.step<2||data.cells.length>=3)&&(data.step<3||data.screen!==null)&&
    new Set(data.cells.map(id)).size===data.cells.length&&
    (data.screen===null||(Array.isArray(data.screen)&&data.screen.length===2&&data.screen.every(i=>Number.isInteger(i)&&i>=0&&i<data.cells.length)))&&
    ['raised','open','hinge'].every(k=>typeof data[k]==='boolean')&&
    [data.before,data.after].every(v=>v===null||v==='clear'||v==='blocked');
}
export function createWorkshop(dialog,_openStation,{standalone=false}={}){
  let model=load(),step=0,phase='watch',tool='',message='',undo=null;
  const body=dialog.querySelector('.workshop-body');
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(model));}catch{}};
  const mediaRoot=new URL('./media/',import.meta.url);
  const nextRole=()=>Math.min(model.step,5);
  const points=(p,r=35)=>Array.from({length:6},(_,i)=>{
    const a=(i*60-90)*Math.PI/180;
    return [p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r].join(',');
  }).join(' ');
  function render(){
    const role=roles[step];
    const ideas=[
      'A small change to the comb leaves an edge where another contribution can begin.',
      'Where you join two cells changes the edges available to the next contributor.',
      'A screen can shelter one space and change how someone reaches another.',
      'Using the structure reveals what its layout enables or obstructs.',
      'A local change can help the next participant act on work that is already there.',
      'What you leave today becomes the starting point for someone else.'
    ];
    if(phase==='finished'){
      body.innerHTML=`<h3>Your hive is ready for another contribution</h3><p>${model.cells.length} cells. First route: ${model.before}. Route after revision: ${model.after}.</p><p>The same hive is saved in this browser. The next person using this device can add to it here.</p><button data-start>Add another contribution</button>`;
      body.querySelector('[data-start]').onclick=()=>{
          if(model.cells.length>=40){body.querySelector('p').textContent='This hive has reached its 40-cell limit.';return;}
          model.handoffSize=model.cells.length;model.step=5;save();openAt(5);
      };
      return;
    }
    if(phase==='watch'){
      body.innerHTML=`<p>Stage ${step+1} of 6</p><h3>${role.title}</h3>${role.source?`<video controls playsinline width="100%" src="${new URL(role.source,mediaRoot)}"></video>`:role.embed?`<iframe title="Synthetic Apiary film" width="100%" height="260" src="https://www.youtube-nocookie.com/embed/${role.embed}" allowfullscreen></iframe>`:role.link?`<p><a href="${role.link}" target="_blank" rel="noopener">Watch the TERMES demonstration</a></p>`:''}<button data-question>Continue to the question</button>`;
      const showQuestion=()=>{phase='question';render();};
      body.querySelector('video')?.addEventListener('ended',showQuestion,{once:true});
      body.querySelector('[data-question]').onclick=showQuestion;
      return;
    }
    if(phase==='question'){
      body.innerHTML=`<h3>${role.question}</h3><p>${ideas[step]}</p>${visualStory(step)}<p><button data-build>Open the shared model</button> <button data-replay>Back to the evidence</button></p>`;
      body.querySelector('[data-build]').onclick=()=>{phase='build';render();};
      body.querySelector('[data-replay]').onclick=()=>{phase='watch';render();};
      return;
    }
    const targets=new Map();
    const base=step===1?[model.cells[1]]:model.cells;
    if([0,1,5].includes(step)&&!ready()){
      for(const cell of base.filter(Boolean))for(const neighbor of neighbors(cell)){
        if(validPoint(neighbor)&&!model.cells.some(p=>id(p)===id(neighbor)))targets.set(id(neighbor),neighbor);
      }
    }
    const positions=[...model.cells,...targets.values()].map(center);
    const xs=positions.map(([x])=>x),ys=positions.map(([,y])=>y);
    const left=Math.min(70,...xs)-44,top=Math.min(70,...ys)-55;
    const viewWidth=Math.max(570,...xs)+44-left,viewHeight=Math.max(350,...ys)+44-top;
    const pairs=[];
    if(step===2&&!model.screen)model.cells.forEach((p,a)=>model.cells.forEach((q,b)=>{
      if(a<b&&neighbors(p).some(n=>id(n)===id(q)))pairs.push([a,b]);
    }));
    const midpoint=([a,b])=>center(model.cells[a]).map((value,index)=>(value+center(model.cells[b])[index])/2);
    const screen=model.screen?midpoint(model.screen):null;
    const [sx,sy]=screen??[0,0];
    const route=(model.before||model.after)&&model.screen;
    const [tx,ty]=model.screen?center(model.cells[model.screen[1]]):[0,0];
    const [fx,fy]=model.screen?center(model.cells[model.screen[0]]):[0,0];
    const screenAngle=Math.atan2(ty-fy,tx-fx)*180/Math.PI;
    const resultText=[
      model.raised?'The amber panel is raised. Its footprint and open edges carry forward.':'The first cell becomes a place for someone else to build.',
      model.cells[2]?'Your new cell leaves '+neighbors(model.cells[2]).filter(n=>!model.cells.some(cell=>id(cell)===id(n))).length+' exposed edges.':'Choose an edge of the amber cell for the next contribution.',
      screen?(model.open?'Open screen · the crossing is available.':'Closed screen · the crossing will need testing.'):'Put a screen between two cells to change the crossing.',
      model.before?(model.before==='blocked'?'First test · stopped at the screen.':'First test · reached the goal.'):'Move the marker from Start to Goal to test the crossing.',
      model.after?'First test: '+model.before+' · after your change: '+model.after+'.':model.hinge?'The hinged panel can fold alongside the route. Swing it and replay the crossing.':'Add the hinge where the first route met the screen.',
      ready()?'Your new cell added '+neighbors(model.cells.at(-1)).filter(n=>!model.cells.some(cell=>id(cell)===id(n))).length+' exposed edges.':'Choose an open edge to extend the hive.'
    ][step];
    const transition=model.step===6?'Finish':step===5?'Save handoff':'Pass model forward';
    const available=step===0&&model.cells.length===1||step===1&&!ready()||step===2&&!model.screen||step===3||step===4&&!model.hinge||step===5&&!ready();
    const item=['Wax cell','Wax cell','Screen','Marker','Hinge','Growth cell'][step];
    body.innerHTML=`<p class="workshop-step">Stage ${step+1} of 6 · ${role.name}</p><h3>${role.question}</h3>
    <p class="hive-purpose">Change the hive. See what the next contributor can do.</p><p>${role.action}</p><div class="hive-tools">
    ${available?`<button draggable="true" data-tool aria-pressed="${Boolean(tool)}"><span class="hive-tool-shape" aria-hidden="true">${[0,1,5].includes(step)?'⬢':step===2?'▥':step===3?'●':'◉'}</span> ${item}</button>`:''}
    ${step===0&&model.cells.length>1&&!model.raised?'<button data-fold>Fold cell up</button>':''}
    ${model.screen&&(step===2||step===4&&model.hinge)?'<button data-swing>Swing screen</button>':''}
    ${step===4?'<button data-test>Replay route</button>':''}
    </div>
    <svg viewBox="${left} ${top} ${viewWidth} ${viewHeight}" class="hive-model" aria-label="Shared hive model">
    <defs>
      <pattern id="hive-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#52645a" opacity=".28"/></pattern>
      <linearGradient id="hive-wax" x2="0" y2="1"><stop stop-color="#f0dfbd"/><stop offset="1" stop-color="#b39b73"/></linearGradient>
      <linearGradient id="hive-amber" x2="0" y2="1"><stop stop-color="#f4bf77"/><stop offset="1" stop-color="#ad632f"/></linearGradient>
    </defs>
    <rect x="${left}" y="${top}" width="${viewWidth}" height="${viewHeight}" rx="8" fill="#192723"/>
    <rect x="${left}" y="${top}" width="${viewWidth}" height="${viewHeight}" rx="8" fill="url(#hive-grid)"/>
    ${model.cells.map(p=>`<polygon points="${points(center(p).map((v,i)=>i?v+5:v))}" fill="#6b563d" stroke="#141a16"/>`).join('')}
    ${model.cells.map((p,i)=>`<polygon points="${points(center(p))}" fill="${i===1?'url(#hive-amber)':'url(#hive-wax)'}" stroke="#f2ddbf" />`).join('')}
    ${model.raised?`<g transform="translate(${center(model.cells[1]).join(' ')})"><path d="M-22 12L21 12 21-28-22-28Z" fill="url(#hive-amber)" stroke="#ffe5bf" stroke-width="2"/><path d="M-22 12H21" stroke="#fff0c6" stroke-width="3"/></g>`:''}
    ${[...targets].map(([name,p])=>`<polygon data-target="${name}" tabindex="0" role="button" aria-label="Open cell edge ${name}" points="${points(center(p))}" fill="#322d25" stroke="#eec58f" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${center(p)[0]}" y="${center(p)[1]+7}" text-anchor="middle" fill="#f3c28f" font-size="23" pointer-events="none">+</text>`).join('')}
    ${pairs.map(pair=>`<circle data-joint="${id(pair)}" tabindex="0" role="button" aria-label="Screen joint between cells ${pair.map(i=>i+1).join(' and ')}" cx="${midpoint(pair)[0]}" cy="${midpoint(pair)[1]}" r="14" fill="#b98148"/>`).join('')}
    ${route?`<path d="M${fx} ${fy}L${model.before==='blocked'?sx:tx} ${model.before==='blocked'?sy:ty}" stroke="#f0ac66" stroke-width="5" stroke-dasharray="5 5" pointer-events="none"/>`:''}
    ${model.after?`<path d="M${fx} ${fy+6}L${model.after==='blocked'?sx:tx} ${(model.after==='blocked'?sy:ty)+6}" stroke="#b0d8af" stroke-width="4" pointer-events="none"/>`:''}
    ${screen?`<path d="M0 -16l${model.open?(model.hinge?34:28):0} ${model.open?(model.hinge?0:8):32}" transform="translate(${sx} ${sy}) rotate(${screenAngle})" stroke="#704727" stroke-width="10"/><circle data-hinge tabindex="0" role="button" aria-label="Screen hinge" cx="${sx}" cy="${sy}" r="8" fill="${model.hinge?'#e9c874':'#a57b55'}"/>`:''}
    ${step>=3&&screen?`<circle cx="${fx}" cy="${fy}" r="8" fill="#fff"/><text x="${fx}" y="${fy+25}" text-anchor="middle" fill="#fff" font-size="12">START</text><circle data-route tabindex="0" role="button" aria-label="Test route to neighboring cell" cx="${tx}" cy="${ty}" r="15" fill="#e6ce92"/><text x="${tx}" y="${ty+29}" text-anchor="middle" fill="#fff" font-size="12">GOAL</text>`:''}
    </svg><p class="hive-result"><strong>What changes</strong><span>${resultText}</span></p><p role="status">${message}</p>
    <button data-pass ${ready()?'':'disabled'}>${transition}</button> <button data-undo ${undo?'':'disabled'}>Undo last change</button>`;
    const button=body.querySelector('[data-tool]');
    if(button){
      button.onclick=()=>{tool=item;button.setAttribute('aria-pressed','true');};
      button.ondragstart=event=>{tool=item;event.dataTransfer.setData('text/plain',item);};
    }
    const apply=(element,action)=>{
      element.onclick=action;
      element.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();action();}};
      element.ondragover=event=>event.preventDefault();
      element.ondrop=event=>{event.preventDefault();action();};
    };
    body.querySelectorAll('[data-target]').forEach(element=>apply(element,()=>{
      if(tool!==item)return;
      remember();model.cells.push(targets.get(element.dataset.target));changed('Cell attached.');
    }));
    body.querySelectorAll('[data-joint]').forEach(element=>apply(element,()=>{
      if(tool!=='Screen')return;
      remember();model.screen=element.dataset.joint.split(',').map(Number);changed('Screen attached. Try swinging it.');
    }));
    const hinge=body.querySelector('[data-hinge]');
    if(hinge&&step===4)apply(hinge,()=>{if(tool==='Hinge'){remember();model.hinge=true;changed('Hinge attached. Swing the screen and replay the route.');}});
    const routeTarget=body.querySelector('[data-route]');
    if(routeTarget&&step>=3&&step<=4)apply(routeTarget,()=>{if(step===3&&tool==='Marker'||step===4&&model.hinge)test();});
    body.querySelector('[data-fold]')?.addEventListener('click',()=>{remember();model.raised=true;changed('Cell folded. Its footprint stays visible.');});
    body.querySelector('[data-swing]')?.addEventListener('click',()=>{remember();model.open=!model.open;if(step===4)model.after=null;changed(model.open?'Screen open.':'Screen closed.');});
    body.querySelector('[data-test]')?.addEventListener('click',()=>{if(model.hinge)test();else changed('Attach the hinge first.');});
    body.querySelector('[data-pass]').onclick=()=>{
      if(!ready())return;
      model.step=Math.max(model.step,step+1);save();
      if(standalone&&model.step<6)openAt(model.step);
      else if(model.step===6){phase='finished';render();}
      else dialog.close();
    };
    body.querySelector('[data-undo]').onclick=()=>{
      if(!undo)return;
      model=undo;undo=null;changed('Last change undone.');
    };
  }
  function remember(){undo=structuredClone(model);}

  function test(){
    remember();
    const result=model.open?'clear':'blocked';
    if(step===3)model.before=result;else model.after=result;
    changed(result==='clear'?'The marker reached the neighboring cell.':'The marker stopped at the screen.');
  }
  function ready(){
    return [model.raised,model.cells.length>=3,Boolean(model.screen),Boolean(model.before),
      model.hinge&&Boolean(model.after),model.cells.length>(model.handoffSize??3)][step];
  }
  function changed(text){message=text;tool='';save();render();}
  function openAt(index){
    step=index;phase=model.step===6?'finished':'watch';tool='';message='';undo=null;render();
    if(!dialog.open)dialog.showModal();
  }
  dialog.addEventListener('close',()=>body.replaceChildren());
  return {openAt,nextRole};
}
