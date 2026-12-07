import {neighborhoodSpread} from './neighborhood-spread.mjs';
import {buildDesignCase} from './design-case.mjs?v=case-plate';
export const apiaryNotes=[
  ['Start with one movement. A worker reaches back for a wax scale, then brings it to its mouthparts.', 'The comb usually enters view as a finished pattern. The close-up lets us see one operation that makes the pattern possible. Where a worker places wax is a local decision. To understand how those decisions become a shared structure, we first have to ask what allows the colony to keep building at all.', 'What becomes visible when you begin with a worker’s movement and follow it into the material?'],
  ['Pull back from the comb. What changes when we look at the conditions surrounding the colony?', 'The PBS film considers several pressures on bees, including habitat loss, disease, and pesticide exposure. These pressures can interact, and their importance varies across places and species. Oxman’s experiment takes up a narrower question. Which conditions could be set inside a room, and what could that room help researchers observe?', 'Which conditions can an enclosure change, and which would still depend on the landscape around it?'],
  ['Look inside the abdomen. The scan makes anatomy visible at a scale the hive footage cannot reach.', 'The reconstruction stacks X-ray images into a three-dimensional view of a honeybee abdomen. It shows where structures sit in relation to one another. It cannot tell us what an individual was doing in the hive. For that, we need to return to bodies in motion and follow them over time.', 'How would you connect what you see in an anatomical scan to a behavior you can actually observe?'],
  ['Follow one bee long enough to see its path cross the paths of others.', 'This supplementary movie comes from a study that tracks individuals in an entire colony without attaching markers. The selected clip follows one bee and shows how its visual features are used in tracking. The path helps us see where it moved. What it was doing there requires another layer of observation. The next film gives us a behavior to examine at that closer scale.', 'When would a change in movement give you enough evidence to investigate a change in behavior?'],
  ['Watch for the clear droplet at the brood cell wall.', 'Workers can deposit fluid at brood cells as part of evaporative cooling. The clip makes the action visible at the scale of a single cell. In the study, workers often took the droplets back up, so the presence of fluid alone does not establish how much cooling occurred. At the next station, the scale changes again. What happens when people regulate the room around a colony that already regulates parts of its own habitat?', 'What would you measure alongside the footage to test whether a brood cell cooled?'],
  ['Step back until the chamber and the hives fit into the same view.', 'The Synthetic Apiary team designed an indoor environment with managed light, humidity, and temperature to explore whether spring-like conditions could support a colony outside its usual season. The chamber establishes the conditions of the experiment. It also determines what researchers can observe and where they can intervene. The next exhibit brings that design problem down to the scale of the hive itself.', 'How would you tell whether the chamber was maintaining its settings and whether those settings were supporting the colony?'],
  ['Look for the places where the hive opens a view into the colony.', 'The observation-hive demonstration shows a design built around visibility. The shape and access points give observers a particular view of the comb, while the colony still has to occupy and use that space. Those design choices affect what can be seen and what will be missed. Time-lapse adds a different kind of access in the next station.', 'Where would you put a viewing opening if your priority were to see a change without disrupting it?'],
  ['Stay with one cell as the bee develops and eventually emerges.', 'Time-lapse makes a gradual change visible within seconds. The sequence runs through development and emergence from the cell. In this context, emergence from a capped cell is a different event from hatching from the egg, even though the published video title uses “hatch.” The film also changes the scale of what we can observe: it makes development visible but condenses the time and activity around it.', 'What else would you want recorded at ordinary speed to understand the work surrounding that one cell?'],
  ['Return to the wax. This time, watch a worker draw it out as a string.', 'The first film followed a wax scale as it was brought into construction. This film shows wax being worked during remodeling. Put the two beside each other and the comb reads as a structure the colony can revise. That shifts the design question. What should a designer establish at the start, and what should remain open to change?', 'Which parts of a habitat would you fix in advance, and which would you let its occupants reshape?'],
  ['Carry that question into a different material system. Where does the designer’s work end and the living process begin?', 'In Geological Microbial Formations, Karen Antorveza Paez and the ETH Zurich team bring robotic placement and microbial mineral formation into the same architectural installation. The robot organizes the material in space. Microbial activity contributes to how it binds. Set beside the Apiary, the installation lets us compare two projects that give living processes different roles in shaping a material outcome.', 'How would you document what the designer specified and what emerged through the living process?']
];

export const exhibitBooks={
  apiary:{
    title:'Synthetic Apiary', creator:'Neri Oxman and the Mediated Matter Group',
    source:'https://www.oxman.com/projects/synthetic-apiary',
    lead:'Can a room sustain a season?',
    overview:'The Synthetic Apiary explores whether honeybees can occupy an indoor environment whose lighting, temperature, and humidity are managed to simulate spring. The museum’s connected chambers let you look at the problem at the scales of the room, the hive, and the comb.',
    image:'/apiary/media/project-6.avif',
    caption:'The completed chamber before the bees arrived.',
    steps:[['Prepare the chamber','Establish the environmental conditions before the hives arrive.'],['Introduce the colony','Install the hives and provide food while monitoring the bees.'],['Follow occupancy over time','Document the colony’s behavior, health, and wax construction alongside the room conditions.']],
    resources:[
      ['Synthetic Apiary I','https://www.oxman.com/projects/synthetic-apiary'],
      ['Synthetic Apiary II','https://joaocosta.co/Synthetic-Apiary-II'],
      ['Scientific honeybee video collection','https://doi.org/10.1371/journal.pone.0247323'],
      ['Geological Microbial Formations — project documentation','https://dbt.arch.ethz.ch/project/geological-microbial-formations/']
    ],
    question:'What observations would tell you whether the conditions support a colony over time?',
    exercise:'Sketch an observation enclosure for one species. Mark what you would control, what the organism would shape, and the evidence you would collect over time.'
  },
  glass:{
    title:'G3DP', creator:'Neri Oxman and the Mediated Matter Group',
    source:'https://www.oxman.com/platforms/glass-3d-printing',
    lead:'A deposited line can become a lens.',
    overview:'G3DP uses a controlled flow of molten glass and programmed movement to form objects in layers. The curves and ridges left by that process affect how the finished glass transmits and redirects light.',
    steps:[['Control the material','Maintain the temperature needed to move and deposit molten glass.'],['Program the path','Guide the stream in successive layers to make a volume.'],['Look through the result','Compare how surfaces of different curvature shape transmitted light.']],
    question:'How would you change the toolpath to create a particular pattern of light?',
    exercise:'Draw two glass sections with the same overall profile and different surface ridges. Predict where each would cast its brightest pattern, then define how to compare them.'
  },
  wanderers:{
    title:'Wanderers', creator:'Neri Oxman and collaborators',
    source:'https://www-prod.media.mit.edu/projects/wanderers/overview/',
    lead:'What would a garment have to carry to become a habitat?',
    overview:'The project imagines wearable structures for unfamiliar environments. Multi-material printing gave the pieces internal cavities and channels, which the team proposed as places for life-sustaining processes.',
    steps:[['Specify an imagined environment','Identify the conditions a wearer would face.'],['Shape a wearable volume','Use internal channels and cavities to organize space around the body.'],['Examine the proposed exchange','Trace how a resource would have to move between the wearable, the body, and the environment.']],
    question:'Which parts of the proposed exchange can a printed prototype demonstrate?',
    exercise:'Choose an unfamiliar environment and one resource a wearer would need. Draw its route through a wearable, identify the weakest assumption, and propose a test.'
  },
  tea:{
    title:'EN Tea House', creator:'teamLab',
    source:'https://art.team-lab.cn/en/ew/enteahouse-azabudai/tokyo/',
    lead:'An ordinary gesture changes what is visible.',
    overview:'At teamLab’s EN Tea House, flowers appear in tea and scatter when the cup is lifted. The visitor’s actions give the image a place and a duration. The work changes as the tea is drunk.',
    steps:[['Pour the tea','The cup and liquid provide a bounded surface for the image.'],['Wait and observe','The projected flowers develop as time passes.'],['Lift the cup','The movement changes where the petals appear and what remains visible.']],
    question:'Which cues tell the visitor that their gesture changed the work?',
    exercise:'Choose a familiar gesture and design an image that responds to it. Decide how its timing will help a visitor discover the connection.'
  }
};

function add(parent,tag,value='',className=''){
  const node=document.createElement(tag);
  if(className)node.className=className;
  node.textContent=value;
  parent.append(node);
  return node;
}
export function createResearchBook(root){
  const dialog=add(root,'dialog','','research-book exhibit-book');
  dialog.setAttribute('aria-label','Research book');
  const header=add(dialog,'div','','research-header');
  const heading=add(header,'div');
  add(heading,'p','Material Ecologies · Research book');
  const title=add(heading,'h2');
  const close=add(header,'button','×','book-close');
  close.setAttribute('aria-label','Close research book');
  close.onclick=()=>dialog.close();
  const layout=add(dialog,'div','','research-layout');
  const contents=add(layout,'div','','research-contents');
  contents.setAttribute('role','navigation');
  contents.setAttribute('aria-label','Book chapters');
  const page=add(layout,'article','','research-page');
  let chapters;
  let book,context,index=0;
  function turn(next,focus=false){
    index=next;
    contents.replaceChildren();
    chapters.forEach((name,i)=>{
      const button=add(contents,'button',name);
      if(i===index)button.setAttribute('aria-current','page');
      button.onclick=()=>turn(i,true);
    });
    page.replaceChildren();
    const spread=add(page,'div','','book-spread');
    const left=add(spread,'section','','book-leaf book-leaf-left');
    const right=add(spread,'section','','book-leaf book-leaf-right');
    add(left,'p',context.key==='apiary'?'Chapter '+String(index+1).padStart(2,'0')+' / '+String(chapters.length).padStart(2,'0'):chapters[index],'chapter-label');
    const pageTitle=add(left,'h3',index===0?(context.key==='apiary'?book.lead:book.title):chapters[index]);
    pageTitle.tabIndex=-1;
    if(index===0){
      if(context.key!=='apiary')add(left,'p',book.lead,'research-lead');
      add(left,'p',book.overview);
      add(right,'h4','Project record');
      const image=book.image||context.image;
      if(image){
        const figure=add(right,'figure','','book-plate');
        add(figure,'img').src=image;
        figure.querySelector('img').alt=book.caption||book.title;
        add(figure,'figcaption',[book.caption,book.creator].filter(Boolean).join(' · '));
      }else add(right,'p',book.creator);
      const link=add(right,'a','','book-origin');
      link.setAttribute('aria-label','Open original project');
      link.title='Open original project';
      link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9m0 3C6 15 3 11 3 6c5 0 9 3 9 9Zm0-3c0-5 3-8 9-8 0 5-3 8-9 8Z"/></svg>';
      link.href=book.source;link.target='_blank';link.rel='noopener noreferrer';
      if(book.resources){
        add(right,'h4','Additional research resources');
        const list=add(right,'ul','','research-sources');
        book.resources.forEach(([name,url])=>{
          const resource=add(add(list,'li'),'a',name+' ↗');
          resource.href=url;resource.target='_blank';resource.rel='noopener noreferrer';
        });
      }
    }
    if(index===1){
      if(context.key==='apiary')add(left,'p','Open a role to revisit its decision. Open a film to see the observation that informed it.','research-lead');
      const steps=add(left,'ol','','research-process');
      for(const [name,description] of context.missions??[]){
        const entry=add(add(steps,'li'),'details');
        add(entry,'summary',name);
        add(entry,'p',description);
      }
      if(!context.missions)book.steps.forEach(([name,description],i)=>{
        const details=add(add(steps,'li'),'details');
        details.open=i===0;
        add(details,'summary',name);
        add(details,'p',description);
      });
      add(right,'h4',context.stations?'The ten stations':'What to look for');
      if(context.stations){
        const list=add(right,'ol','','station-index');
        context.stations.forEach(([name],i)=>{
          const details=add(add(list,'li'),'details');
          details.open=i===context.station;
          add(details,'summary',name);
          const entry=context.filmConnections?.[i];
          if(entry){
            add(details,'p',entry.roles,'research-credit');
            add(details,'p',entry.connection);
          }else apiaryNotes[i].forEach((note,j)=>add(details,j===2?'blockquote':'p',note));
          const button=add(details,'button','Watch station film');
          button.onclick=()=>{dialog.close();context.watch(i);};
        });
      }else add(right,'p',book.overview);
      add(right,'blockquote',book.question);
    }
    if(context.neighborhood&&chapters[index]==='Your neighborhood')neighborhoodSpread(left,right,context.neighborhood,add);
    if(chapters[index]==='Build your own case'&&context.key==='apiary'){
      add(left,'p','Apply the method from the gallery. Start with what people already do, change one condition, then test the same situation again.','research-lead');
      add(left,'blockquote','What does your change make possible for someone else?');
      add(right,'h4','Test your proposal');
      const plate=add(left,'figure','','case-plate');
      buildDesignCase(right,add,plate);
    }
    if(index===2&&context.key!=='apiary'){
      add(left,'p',book.exercise,'research-lead');
      add(left,'blockquote',book.question);
      add(right,'h4','Record your proposal');
      const label=add(right,'label','Observation, design decision, and evidence');
      const form=add(right,'div','','research-exercise');
      const input=add(form,'textarea');
      input.rows=6;input.id='book-notes-'+context.key;
      label.htmlFor=input.id;
      input.value=context.notes;
      input.oninput=()=>{context.notes=input.value;};
    }
    const navigation=add(page,'div','','research-page-turn');
    navigation.setAttribute('aria-label','Turn page');
    if(index>0)add(navigation,'button','← '+chapters[index-1]).onclick=()=>turn(index-1,true);
    if(index+1<chapters.length)add(navigation,'button',chapters[index+1]+' →').onclick=()=>turn(index+1,true);
    dialog.scrollTop=0;
    if(focus)pageTitle.focus({preventScroll:true});
  }
  const notes=new Map();
  return {
    get open(){return dialog.open;},
    close:()=>dialog.close(),
    show(key,options={}){
      book=exhibitBooks[key];
      chapters=key==='apiary'?['Project','Films and missions',...(options.neighborhood?['Your neighborhood']:[]),'Build your own case']:['Project','How it works','Design exercise'];
      if(!notes.has(key))notes.set(key,{key,notes:''});
      context=Object.assign(notes.get(key),options);
      title.textContent=book.title;
      dialog.setAttribute('aria-label',book.title+' research book');
      turn(Number.isInteger(options.page)&&options.page>=0&&options.page<chapters.length?options.page:options.neighborhood?chapters.indexOf('Your neighborhood'):options.station>=0?1:0);
      if(!dialog.open)dialog.showModal();
      close.focus();
    },
    onClose:handler=>dialog.addEventListener('close',handler)
  };
}
