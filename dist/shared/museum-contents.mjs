const silkPages=['Silk Pavilion II','BioKnit','MycoTree','Synthetic Apiary','Design exercise'];
const glassChapters=['Perception','Reflection','Refraction','Color','Geometry','Temperature','Fabrication','Transformation'];
const glassLeaves=['Inquiry','Experiment','Design studio'];

function add(parent,tag,text=''){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}

export function createMuseumContents(restoreFocus){
  const dialog=add(document.body,'dialog');
  dialog.className='museum-contents';
  dialog.setAttribute('aria-labelledby','museum-contents-title');
  add(dialog,'style',`
    .museum-contents{box-sizing:border-box;width:min(92vw,1300px);height:min(91dvh,960px);max-height:none;padding:0;color:#203342;background:#f2f5f6;border:1px solid #b0c6d1;border-radius:8px;overflow:hidden;box-shadow:0 24px 100px #0008;font:15px/1.45 system-ui}
    .museum-contents[open]{display:grid;grid-template-rows:auto auto minmax(0,1fr)}
    .museum-contents::backdrop{background:#080e19b8;backdrop-filter:blur(12px)}
    .museum-contents header,.museum-contents .book-sections{background:#1e3140;color:#edf6fb;padding:6px 16px}
    .museum-contents header{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(#172634,#1e3140)}
    .museum-contents header p{margin:0 0 4px;font-size:10px;letter-spacing:.16em;color:#b0cbdb;text-transform:uppercase}
    .museum-contents h1{font:clamp(21px,2.5vw,30px)/1.08 Georgia,serif;margin:0}
    .museum-contents button{font:inherit;min-height:40px;cursor:pointer}
    .museum-contents .contents-close{border:1px solid #a7c7dc77;border-radius:50%;height:40px;width:40px;background:transparent;color:inherit;padding:0;flex:none}
    .museum-contents .book-sections{display:flex;gap:8px;flex-wrap:wrap;border-top:1px solid #a7c7dc44}
    .museum-contents .book-sections button{border:1px solid #a7c7dc55;border-radius:20px;color:#edf6fb;background:transparent;padding:5px 14px}
    .museum-contents .book-sections [aria-pressed=true]{background:#d8edf7;color:#172634}
    .museum-contents .book-body{display:grid;grid-template-columns:clamp(152px,18vw,208px) minmax(0,1fr);min-height:0}
    .museum-contents .book-pages{overflow:auto;padding:8px;background:#e6eef2;border-right:1px solid #b0c6d1}
    .museum-contents .book-pages button{display:block;width:100%;color:#203342;text-align:left;background:none;border:0;border-bottom:1px solid #b0c6d1;padding:7px 9px}
    .museum-contents .book-pages [aria-current=page]{background:#c9dee9;font-weight:650}
    .museum-contents .book-pages summary{cursor:pointer;padding:9px 5px;border-bottom:1px solid #b0c6d1}
    .museum-contents .book-pages details button{padding-left:19px}
    .museum-contents iframe{display:block;width:100%;height:100%;min-height:0;border:0;background:#f2f5f6}
    .museum-contents button:focus-visible,.museum-contents summary:focus-visible{outline:2px solid #5299bc;outline-offset:-2px}
    .museum-contents .contents-close{--museum-control-diameter:36px}
    @media(max-width:620px){.museum-contents{width:calc(100% - 12px);height:96dvh}.museum-contents .book-sections{flex-wrap:nowrap;overflow-x:auto;padding:3px 8px}.museum-contents .book-sections button{flex-shrink:0}.museum-contents header{padding:5px 12px}.museum-contents .book-body{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.museum-contents .book-pages{max-height:22dvh;border-right:0;border-bottom:1px solid #b0c6d1;padding:7px 14px}}
  `);
  const header=add(dialog,'header');
  const identity=add(header,'div');
  add(identity,'p','Material Ecologies · Golden Lattice');
  add(identity,'h1','Research book').id='museum-contents-title';
  const close=add(header,'button','×');
  close.className='contents-close';
  close.setAttribute('aria-label','Close museum research book');
  close.onclick=()=>dialog.close();
  const sections=add(dialog,'nav');
  sections.className='book-sections';
  sections.setAttribute('aria-label','Book sections');
  const body=add(dialog,'div');
  body.className='book-body';
  const pageList=add(body,'nav');
  pageList.className='book-pages';
  pageList.setAttribute('aria-label','Chapter pages');
  const frame=add(body,'iframe');
  frame.allow='autoplay; fullscreen';
  let activeSection=0,activePage=null;
  function page(parent,title,url,initial=false){
    const button=add(parent,'button',title);
    button.onclick=()=>{
      activePage?.removeAttribute('aria-current');
      activePage=button;
      button.setAttribute('aria-current','page');
      frame.title=title;
      frame.src=url;
    };
    if(initial)button.click();
  }
  const names=['Silk Pavilion','Synthetic Apiary','Crystal Atelier'];
  const tabs=names.map(name=>add(sections,'button',name));
  function openSection(index){
    activeSection=index;
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
    pageList.replaceChildren();
    if(index===0)silkPages.forEach((name,i)=>page(pageList,name,`/silk/?book=${i}&folio=1`,i===0));
    if(index===1)['Project','Films and missions','Build your own case'].forEach((name,i)=>page(pageList,name,`/apiary/?book=${i}&folio=1`,i===0));
    if(index===2){
      glassChapters.forEach((name,chapter)=>{
        const chapterList=add(pageList,'details');
        add(chapterList,'summary',name);
        chapterList.open=chapter===0;
        glassLeaves.forEach((leaf,i)=>page(chapterList,leaf,`/g3dp/?book=${chapter}&leaf=${i}&folio=1`,chapter===0&&i===0));
      });
      page(pageList,'Use what you learned','/g3dp/?book=8&folio=1');
    }
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>openSection(i));
  dialog.addEventListener('close',()=>{
    frame.removeAttribute('src');
    restoreFocus();
  });
  return {show(){if(!dialog.open){dialog.showModal();openSection(activeSection);}}};
}
