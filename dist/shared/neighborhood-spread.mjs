const names={clinic:'Clinic',market:'Market',link:'Bus Stop'};
const homes={0:'West Homes',5:'East Homes'};
const point=i=>[20+32*(i%7),20+32*Math.floor(i/7)];
const address=i=>'row '+(Math.floor(i/7)+1)+', column '+(i%7+1);

function routeMap(parent,add,path,crossings,door){
  const figure=add(parent,'figure','','record-map');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 232 168');
  svg.setAttribute('aria-hidden','true');
  figure.append(svg);
  function shape(tag,attributes){
    const el=document.createElementNS(svg.namespaceURI,tag);
    for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
    svg.append(el);
  }
  for(let i=0;i<35;i++){
    const [x,y]=point(i);
    shape('rect',{x:x-14,y:y-14,width:28,height:28,rx:1,fill:i>=14&&i<=20?'#cfcec2':'#e5e5d9'});
  }
  for(const i of crossings.filter(Number.isInteger)){
    const [x,y]=point(i);
    for(let n=-8;n<=8;n+=4)shape('path',{d:'M'+(x-9)+' '+(y+n)+'h18',stroke:'#fffdf3','stroke-width':2});
  }
  shape('polyline',{points:path.map(i=>point(i).join(',')).join(' '),fill:'none',stroke:'#84552f','stroke-width':3,'stroke-linejoin':'round'});
  const [x,y]=point(path[0]),[endX,endY]=point(path.at(-1));
  shape('circle',{cx:x,cy:y,r:4,fill:'#383e32'});
  shape('rect',{x:endX-4,y:endY-4,width:8,height:8,fill:'#383e32'});
  if(Number.isInteger(door)){
    const [dx,dy]=point(door);
    shape('circle',{cx:dx,cy:dy,r:7,fill:'none',stroke:'#273329','stroke-width':2});
  }
}

export function neighborhoodSpread(left,right,record,add){
  const select=add(add(left,'label','Resident trip ','record-choice'),'select');
  const original=add(left,'section'),final=add(right,'section');
  for(const key of record.funded){
    const path=record.original[key]?.path;
    if(!path?.length||!names[key])continue;
    const opt=add(select,'option',homes[path[0]]+' → '+names[key]);opt.value=key;
  }
  function show(){
    original.replaceChildren();final.replaceChildren();
    const key=select.value;
    if(!key)return;
    const before=record.original[key].path;
    const after=(record.comparison?.adopted?record.comparison.trial.trips[key]?.path:null)??before;
    const door=record.doors?.[key]?.public;
    const fixed=[15,19,record.plan.crossing];
    add(original,'h4','Your original walk');
    routeMap(original,add,before,fixed);
    add(original,'p',homes[before[0]]+' to '+names[key]+' · '+(before.length-1)+' steps');
    add(final,'h4','The layout you kept');
    routeMap(final,add,after,[...fixed,record.plan.extra],door);
    add(final,'p',homes[after[0]]+' to '+names[key]+' · '+(after.length-1)+' steps');
    if(Number.isInteger(door))add(final,'p','The ring marks your public entrance at '+address(door)+'.');
    const change=before.length-after.length;
    const question=change>0?'This walk became '+change+(change===1?' step':' steps')+' shorter. Whose trip would you test before keeping this layout?':change<0?'This walk became '+(-change)+(change===-1?' step':' steps')+' longer. What would justify that extra distance for this resident?':'The measured distance stayed the same. What else mattered when you chose this layout?';
    add(final,'blockquote',question);
    if(record.residentAfter?.arrived)add(final,'p','In the final access test, the visitor arriving from the bus stop reached the '+names[record.funded.find(k=>k!=='link')].toLowerCase()+' and entered using your level landing.');
  }
  select.onchange=show;show();
}
