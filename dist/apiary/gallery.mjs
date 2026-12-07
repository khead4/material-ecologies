import {createWorkshop,roles} from './city.mjs?v=silk-threshold';
import * as THREE from './three.mjs';

import {apiaryNotes,createResearchBook} from '../shared/research-book.mjs?v=museum-contents';

import {media as sourceMedia} from './selection.mjs';

// Keep each film, station text, and thumbnail together when moving them between rooms.
const filmOrder=[0,3,8,1,4,5,6,7,2,9];
const media=filmOrder.map(index=>index===2
  ? ['Design precedent','TERMES · Termite-Inspired Robotic Construction','https://www.youtube.com/watch?v=LFwk303p0zY','LFwk303p0zY','Harvard SEAS and Wyss Institute']
  : index===7?['Street trials','New York’s Streets? Not So Mean Any More','https://www.ted.com/talks/janette_sadik_khan_new_york_s_streets_not_so_mean_any_more','LujWrkYsl64','Janette Sadik-Khan · TED']:sourceMedia[index]);
function sourceNotes(index){
  if(filmOrder[index]===7)return ['Watch how a new use for a street can be tried.','Janette Sadik-Khan discusses street changes in New York City, including pedestrian spaces in Times Square.','What would you compare before and after changing a street?'];
  if(filmOrder[index]===2)return [
    'Watch what happens after a robot places a block.',
    'The TERMES robots use local sensing. Each placement changes what another robot encounters. In the city mission, a change to the block can likewise make a route easier or harder to use.',
    'What could you change so the next person can continue their trip?'
  ];
  return apiaryNotes[filmOrder[index]];
}

function stationNotes(index){
  const notes=sourceNotes(index);
  const entry=Object.values(roomStories).flat().find(([bay])=>bay===index);
  return entry?[notes[0],notes[1],entry[1]]:notes;
}

const stationActions=[
  'Follow the floor line to the first checkpoint and decide what the neighborhood needs.',
  'At the first checkpoint, place a service and see who can reach it.',
  'Keep the placement you chose in mind. You will test the route in the next room.',
  'At the second checkpoint, walk the route and look for where the surroundings make it harder to reach the service.',
  'Change one condition on the map and walk the route again.',
  'Watch the stair sculpture, then put a doorway where your tested route reaches the building.',
  'Look at the house from another side before you test the entrance.',
  'At the last checkpoint, change the delivery time or curb and replay the morning.',
  'Add the landing to the timber house and see what it changes for the resident.',
  'After the last checkpoint, open the research book and try the method on a place of your own.'
];
function writeStationText(index,ids){
  const [observation,context,question]=stationNotes(index);
  const lines=[observation,context+' '+question,stationActions[index]];
  ids.forEach((id,i)=>{
    const name=document.createElement('strong');
    name.className='station-text-label';
    name.textContent=['Notice','Consider','Try'][i];
    $(id).replaceChildren(name,document.createTextNode(lines[i]));
  });
}
const exhibitLettering={font:'Georgia',color:'#312c24'};
const stationTheses=[
  ['Small gestures build','a shared structure'],
  ['Individual paths reveal','a collective pattern'],
  ['Existing structures','guide what comes next'],
  ['A colony depends','on its surroundings'],
  ['Local actions help','regulate the hive'],
  ['An enclosure shapes','what we can observe'],
  ['The way we observe','shapes what we learn'],
  ['Test a street change','before committing to it'],
  ['Each placement changes','what others can do'],
  ['Design can make room','for living processes']
];
const stations=stationTheses.map((lines,index)=>[String(index+1).padStart(2,'0')+' · '+lines.join(' ')]);
const $=id=>document.getElementById(id);
const archive=createResearchBook(document.body), detail=$('station'), inspect=$('inspect'), status=$('status');
const workshop=$('workshop');
const roleActivity=createWorkshop(workshop,index=>showStation(index,'film'));
const rolePrompt=$('role-prompt');
const film=$('film'), externalFilm=$('external-film'), reading=$('reading'), actions=$('actions'), plan=$('plan'), exhibitText=$('exhibit-text');
let active=-1, displayedStation=0, frontReturn=null, screenStation=-1;
const screenPlayback=$('screen-playback'), screenVideo=$('screen-video'), screenEmbed=$('screen-embed');
function bindFilmSeek(video,id){
  const bar=$(id),slider=bar.querySelector('input'),clock=bar.querySelector('output');
  const format=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  function sync(){
    const ready=!video.hidden&&video.hasAttribute('src')&&Number.isFinite(video.duration)&&video.duration>0;
    bar.hidden=!ready;
    if(!ready)return;
    slider.max=String(video.duration);
    slider.value=String(video.currentTime);
    clock.textContent=format(video.currentTime)+' / '+format(video.duration);
    slider.setAttribute('aria-valuetext',clock.textContent);
  }
  slider.addEventListener('input',()=>{
    if(bar.hidden)return;
    video.currentTime=slider.valueAsNumber;
    sync();
  });
  for(const event of ['loadedmetadata','durationchange','timeupdate','seeked','emptied','loadstart'])
    video.addEventListener(event,sync);
}
bindFilmSeek(screenVideo,'screen-seek');
bindFilmSeek(film,'detail-seek');
function selectedClip(index){return './media/selection-'+(filmOrder[index]+1)+'.mp4';}
function youtubeEmbed(id){return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&controls=1&rel=0';}

function showStation(index,view='text',position=0,showText=view==='text') {
  stopScreenPlayback();
  if (archive.open) archive.close();
  $('station-number').textContent = 'Film';
  $('station-title').textContent = stations[index][0];
  writeStationText(index,['station-lead','station-copy','station-question']);
  displayedStation=index;
  detail.dataset.view=view;
  detail.querySelector('.film-content').scrollTop=0;
  const [filename,caption]=stationPhoto(index);
  $('station-photo').src=photoPath(filename);
  $('station-photo').alt=caption;
  $('caption').textContent=caption+([2,7,9].includes(filmOrder[index])?'':' · Neri Oxman and the Mediated Matter Group');
  reading.hidden=!showText;
  reading.scrollTop=0;
  const [,filmTitle,source,videoId,credit]=media[index];
  const showFilm=view!=='text';
  $('station-source').href=source;
  $('media-credit').textContent=filmTitle+' · '+credit+(!videoId?' · Re-encoded for playback':'');
  $('media-license').hidden=!credit.includes('CC BY 4.0');
  film.hidden=!showFilm||Boolean(videoId);
  externalFilm.hidden=!showFilm||!videoId;
  detail.querySelector('.film-media').hidden=!showFilm;
  $('film-menu').hidden=!showFilm;
  $('city-reflect').hidden=!showFilm||!videoId||roomFilms.has(index);
  $('film-full').setAttribute('aria-pressed',String(view==='full'));
  $('film-text').setAttribute('aria-expanded',String(!reading.hidden));
  setArrows('film',index);
  if (!detail.open) detail.showModal();
  stopFilm();
  if(showFilm && videoId){
    externalFilm.title=filmTitle;
    externalFilm.src=youtubeEmbed(videoId);
  }else if(showFilm){
    film.src=selectedClip(index);
    if(position>0)film.currentTime=position;
    if(view==='film'||view==='full')film.play().catch(()=>{});
  }
}
$('book').onclick=()=>{
  const filmConnections={};
  for(const [start,films] of Object.entries(roomStories)){
    const first=Number(start);
    films.forEach(([index,connection])=>{filmConnections[index]={roles:`Missions ${first+1} and ${first+2} · ${roles[first].name} / ${roles[first+1].name}`,connection};});
  }
  archive.show('apiary',{neighborhood:roleActivity.neighborhood(),stations,station:active,watch:index=>showStation(index,'film'),
    missions:roles.map((role,index)=>[`${index+1}. ${role.name} · ${role.title}`,role.question]),filmConnections});
};
const entrance={x:-4,z:14.1};
const exitThreshold={x:-4,z:11.05};
const door=$('exit'), footsteps=$('exit-footsteps');
function isAtEntrance(){
  return Math.hypot(camera.position.x-exitThreshold.x,camera.position.z-exitThreshold.z)<=1.45;
}
function updateDoor(){
  const walking=!isAtEntrance();
  footsteps.hidden=!walking;
  door.setAttribute('aria-label',walking?'Walk back to Apiary entrance':'Exit to main museum');
}
door.onclick=()=>{
  if(!isAtEntrance()){
    start();
    camera.position.set(exitThreshold.x,1.68,exitThreshold.z);
    updateDoor();
    canvas.focus();
    return;
  }
  stopScreenPlayback();
  if(parent===window)location.href='/';
  else parent.postMessage({type:'material-ecologies:apiary-return'},location.origin);
};
inspect.onclick=playNearby;
$('expand-screen').onclick=()=>{
  if(screenStation<0)return;
  showStation(screenStation,'full',screenVideo.hidden?0:screenVideo.currentTime,!exhibitText.hidden);
};
$('close-screen').onclick=()=>{stopScreenPlayback();canvas.focus();};
function stopScreenPlayback(){
  if(screenStation<0)return;
  screenStation=-1;
  screenPlayback.hidden=true;
  $('close-screen').hidden=true;
  screenVideo.pause();
  screenVideo.removeAttribute('src');
  screenVideo.load();
  screenEmbed.removeAttribute('src');
  inspect.setAttribute('aria-pressed','false');
  $('expand-screen').hidden=true;
  updateFilmControl();
}
function playNearby(index=nearbyStation()){
  if(!Number.isInteger(index))index=nearbyStation();
  if(index<0)return;
  if(index===screenStation){stopScreenPlayback();return;}
  if(media[index][3]){showStation(index,'film');return;}
  const quad=screenProjection(index);
  if(!quad||quad.some(([x,y])=>x<6||x>innerWidth-6||y<6||y>innerHeight-6)){
    showStation(index,'film');
    return;
  }
  stopScreenPlayback();
  screenStation=index;
  const [,title,,videoId]=media[index];
  screenVideo.hidden=Boolean(videoId);
  screenEmbed.hidden=!videoId;
  if(videoId){
    screenEmbed.title=title;
    screenEmbed.src=youtubeEmbed(videoId);
  }else{
    screenVideo.src=selectedClip(index);
    screenVideo.play().catch(()=>{});
  }
  inspect.setAttribute('aria-pressed','true');
  updateFilmControl();
  $('expand-screen').hidden=false;
  $('close-screen').hidden=false;
  updateScreenPlayback();
  canvas.focus();
}
$('film-full').onclick=()=>{
  const expand=detail.dataset.view!=='full';
  detail.dataset.view=expand?'full':'film';
  $('film-full').setAttribute('aria-pressed',String(expand));
};
$('film-text').onclick=()=>{
  reading.hidden=!reading.hidden;
  $('film-text').setAttribute('aria-expanded',String(!reading.hidden));
};
function setArrows(prefix,index){
  $(prefix+'-prev').disabled=index<=0;
  $(prefix+'-next').disabled=index>=stations.length-1;
}
function stepStation(offset){
  const index=(detail.open?displayedStation:active)+offset;
  if(index<0||index>=stations.length)return;
  if(detail.open){showStation(index,detail.dataset.view,0,!reading.hidden);return;}
  stopScreenPlayback();
  if(frontReturn)frontReturn.index=index;
  if(frontReturn)frameFront();
  else faceStation(index,2.05,1.68);
  active=index;
  $('origin').href=media[index][2];
  updateFilmControl();
  if(!exhibitText.hidden)setText(true,index);
}
for(const prefix of ['film','text']){
  $(prefix+'-prev').onclick=()=>stepStation(-1);
  $(prefix+'-next').onclick=()=>stepStation(1);
}
function stopFilm(){
  if(film.hasAttribute('src')){film.pause();film.removeAttribute('src');film.load();}
  externalFilm.removeAttribute('src');
}
detail.addEventListener('close',stopFilm);
$('resume-walk').onclick=()=>leaveExhibitToWalk();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060605);
const camera = new THREE.PerspectiveCamera(62, 1, .07, 105);
camera.rotation.order = 'YXZ';
const boxes = [];
const material = (color, roughness=.68) => new THREE.MeshStandardMaterial({color,roughness});
const stone = material(0x101116,.82), seam = material(0x333333);
const amberGlass=new THREE.MeshPhysicalMaterial({
  color:0x181109,roughness:.17,metalness:.06,clearcoat:1,clearcoatRoughness:.11,
  emissive:0xffffff,emissiveIntensity:.66,
  transparent:true,opacity:.84,depthWrite:false
});
const interior=material(0x5b5b5b);
const glow = new THREE.MeshBasicMaterial({color:0xffffff});
const dark = new THREE.MeshBasicMaterial({color:0x222222});
const basicColors = new Map([[stone,'#101116'],[seam,'#343434'],[amberGlass,'#21140d'],[interior,'#5b5b5b'],[glow,'#f5f5f5'],[dark,'#262626']]);
const unit = new THREE.BoxGeometry();
function box(x,y,z,w,h,d,mat) {
  const object = new THREE.Mesh(unit,mat);
  object.position.set(x,y,z);
  object.scale.set(w,h,d);
  scene.add(object);
  boxes.push(object);
  return object;
}
function texture(width,height,paint) {
  const canvas = document.createElement('canvas');
  canvas.width=width; canvas.height=height;
  paint(canvas.getContext('2d'),width,height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
// Concentrate the transmitted amber in a narrow streak, like thick bottle glass.
amberGlass.emissiveMap=texture(128,256,(ctx,w,h)=>{
  const glow=ctx.createLinearGradient(0,0,w,0);
  glow.addColorStop(0,'#130f0b');
  glow.addColorStop(.25,'#21140d');
  glow.addColorStop(.47,'#a34a20');
  glow.addColorStop(.58,'#de792e');
  glow.addColorStop(.74,'#692f17');
  glow.addColorStop(1,'#181109');
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  const ends=ctx.createLinearGradient(0,0,0,h);
  ends.addColorStop(0,'#000000ad');ends.addColorStop(.24,'#00000000');
  ends.addColorStop(.82,'#00000022');ends.addColorStop(1,'#000000aa');
  ctx.fillStyle=ends;ctx.fillRect(0,0,w,h);
});
const frost=texture(256,768,(ctx,w,h)=>{
  const base=ctx.createLinearGradient(0,0,0,h);
  base.addColorStop(0,'#857465');
  base.addColorStop(.18,'#d6c6b4');
  base.addColorStop(.53,'#f7eddd');
  base.addColorStop(.80,'#e7dbcb');
  base.addColorStop(1,'#a3917c');
  ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
  const light=ctx.createRadialGradient(w*.58,h*.57,3,w*.48,h*.55,h*.5);
  light.addColorStop(0,'#ffffffc9');light.addColorStop(.65,'#ffffff1f');light.addColorStop(1,'#ffffff00');
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  const edge=ctx.createLinearGradient(0,0,w,0);
  edge.addColorStop(0,'#1b1b1b60');edge.addColorStop(.08,'#22222212');
  edge.addColorStop(.87,'#22222207');edge.addColorStop(1,'#1919194d');
  ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
  for(let i=0;i<4800;i++){
    const x=(i*47.218)%w,y=(i*113.675)%h;
    ctx.strokeStyle=i%3?'#27272713':'#ffffff38';
    ctx.lineWidth=i%7===0?.8:.35;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+1,y+2,x+(i%3)-1,y+2+i%9);
    ctx.stroke();
  }
});
const paperTones=['#e2d7c8','#f0e4d4','#d5c8b7'];
const paperPanels=[0xffffff,0xf1f1f1,0xe4e4e4].map((color,index)=>{
  const panel=new THREE.MeshBasicMaterial({map:frost,color,transparent:true,opacity:[.81,.76,.79][index],depthWrite:false});
  basicColors.set(panel,paperTones[index]);
  return panel;
});
const [panel]=paperPanels;

const radius=5.8, height=6.7, root=Math.sqrt(3)*radius/2;
const cells=[[-4,root],[-4,-root],[-4+radius*1.5,0]];
const edges=new Map(), barriers=[], bays=[];
const vertices=cells.map(([x,z])=>Array.from({length:6},(_,i)=>{
  const angle=i*Math.PI/3;
  return new THREE.Vector2(x+radius*Math.cos(angle),z+radius*Math.sin(angle));
}));
const pointKey=({x,y})=>[x,y].map(v=>Math.round(v*1000)).join(',');
vertices.forEach((points,cell)=>points.forEach((a,i)=>{
  const b=points[(i+1)%6], key=[pointKey(a),pointKey(b)].sort().join('|');
  if(edges.has(key)) Object.assign(edges.get(key),{shared:true,neighbor:cell});
  else edges.set(key,{a,b,cell,side:i,shared:false});
}));
function segment(a,b,y,h,d,mat){
  const center=a.clone().lerp(b,.5);
  const mesh=box(center.x,y,center.y,a.distanceTo(b),h,d,mat);
  mesh.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);
  return mesh;
}
const edgeTrim=new THREE.MeshStandardMaterial({color:0x21140d,roughness:.22,transparent:true,opacity:.76,depthWrite:false});
const entryGlass=new THREE.MeshPhysicalMaterial({
  color:0xf5ebd9,roughness:.29,clearcoat:1,clearcoatRoughness:.13,
  transparent:true,opacity:.66,depthWrite:false
});
const entryHighlight=new THREE.MeshBasicMaterial({color:0xfff3dc,transparent:true,opacity:.42,depthWrite:false});
const litPaper=texture(256,768,(ctx,w,h)=>{
  ctx.drawImage(frost.image,0,0,w,h);
  const falloff=ctx.createLinearGradient(0,0,w*.80,h*.37);
  falloff.addColorStop(0,'#fffbed88');
  falloff.addColorStop(.25,'#fff8e444');
  falloff.addColorStop(.64,'#241b1366');
  falloff.addColorStop(1,'#19140fbc');
  ctx.fillStyle=falloff;ctx.fillRect(0,0,w,h);
});
const screenWall=new THREE.MeshBasicMaterial({map:litPaper,color:0xfff8e9});
const upperEntrancePaper=new THREE.MeshBasicMaterial({map:frost,color:0xece6d8,transparent:true,opacity:.78,depthWrite:false});
basicColors.set(upperEntrancePaper,'#e0dbcd');
const entrancePaper=new THREE.MeshBasicMaterial({map:frost,color:0xe3dac7,transparent:true,opacity:.73,depthWrite:false});
basicColors.set(entrancePaper,'#cfc7b6');
basicColors.set(entryGlass,'#f5ebd9');
basicColors.set(entryHighlight,'#fff3dc');
basicColors.set(screenWall,'#f1e7d7');
const screenRecess=new THREE.MeshBasicMaterial({color:0x090909});
basicColors.set(edgeTrim,'#21140d');
basicColors.set(screenRecess,'#090909');
const finishedFloor=.004,thresholdTop=.012,wallBaseTop=.18;
const baseBronze=material(0x34291f,.58);
basicColors.set(baseBronze,'#34291f');
function wallSpan(a,b,bottom,top,depth,finish){
  return segment(a,b,(bottom+top)/2,top-bottom,depth,finish);
}
const amberUprightFraction=.032;
function wall(a,b,paperAtEye=false){
  barriers.push([a,b]);
  for(let j=0;j<3;j++){
    const start=a.clone().lerp(b,j/3),end=a.clone().lerp(b,(j+1)/3);
    const paper=paperPanels[(j+Math.abs(Math.round(a.x+a.y)))%paperPanels.length];
    const panelStart=start.clone().lerp(end,.02),panelEnd=start.clone().lerp(end,.98);
    if(paperAtEye){
      wallSpan(panelStart,panelEnd,wallBaseTop,3.44,.095,entrancePaper);
      segment(panelStart,panelEnd,5.07,3.26,.095,upperEntrancePaper);
    }else wallSpan(panelStart,panelEnd,wallBaseTop,height,.095,paper);
    wallSpan(start,start.clone().lerp(end,amberUprightFraction),wallBaseTop,height,.057,amberGlass);
  }
  wallSpan(a,b,paperAtEye?thresholdTop:finishedFloor,wallBaseTop,.14,baseBronze);
  segment(a,b,.198,paperAtEye?.014:.036,paperAtEye?.105:.15,glow);
}
const outerDoors=[1,4,-1];
for(const {a,b,cell,side,shared,neighbor} of edges.values()){
  if(shared&&cell===1&&neighbor===2)continue;
  segment(a,b,height,.19,.28,amberGlass);
  if(shared&&cell===0&&neighbor===2){
    // Keep a view between the entry and workshop while routing visitors through the study court.
    wall(a,b);
    continue;
  }
  if(shared||side===outerDoors[cell]){
    const inset=shared?.14:.22;
    const left=a.clone().lerp(b,inset),right=a.clone().lerp(b,1-inset);
    const mainEntry=cell===0&&side===outerDoors[0];
    wall(a,left,mainEntry);wall(right,b,mainEntry);
    const frame=mainEntry?entryGlass:amberGlass;
    const reveal=mainEntry?entryHighlight:edgeTrim;
    const frameDepth=shared?.16:mainEntry?.86:.44,revealDepth=shared?.12:mainEntry?.68:.31;
    const leftShoulder=left.clone().lerp(a,mainEntry?.2:.073);
    const rightShoulder=right.clone().lerp(b,mainEntry?.2:.073);
    const openingHeight=shared?(cell===1?4.25:3.15):2.90,lintelThickness=shared?.075:.14;
    const lintelTop=openingHeight+lintelThickness;
    segment(left,right,(height+lintelTop)/2,height-lintelTop,.10,panel);
    segment(leftShoulder,rightShoulder,openingHeight+lintelThickness/2,lintelThickness,frameDepth,frame);
    segment(left,right,openingHeight-.007,.014,revealDepth,reveal);
    for(const [jamb,shoulder] of [[left,leftShoulder],[right,rightShoulder]]){
      wallSpan(jamb,shoulder,mainEntry?thresholdTop:finishedFloor,.055,frameDepth,baseBronze);
      wallSpan(jamb,shoulder,.055,openingHeight,frameDepth,frame);
      wallSpan(jamb,jamb.clone().lerp(shoulder,.06),.055,openingHeight-.007,revealDepth,reveal);
    }
  }else wall(a,b);
}
// Splayed glass returns give the shallow entrance the depth of a small porch.
const frontZ=root*2;
const revealStone=material(0x3a352c,.78);
const revealLight=new THREE.MeshBasicMaterial({color:0xffedc8,toneMapped:false});
const flutedGlass=new THREE.MeshPhysicalMaterial({
  color:0xf1e9d3,transparent:true,opacity:.32,roughness:.28,depthWrite:false
});
basicColors.set(revealStone,'#3a352c');
basicColors.set(revealLight,'#ffedc8');
basicColors.set(flutedGlass,'#f1e9d3');
const sillStone=material(0x252321,.88);
basicColors.set(sillStone,'#282622');
box(-4,.006,frontZ+.39,4.72,.012,1.46,sillStone);
for(const side of [-1,1]){
  const back=new THREE.Vector2(-4+side*1.72,frontZ+.08);
  const front=new THREE.Vector2(-4+side*2.26,frontZ+.68);
  const baseTop=.095;
  wallSpan(back,front,baseTop,2.91,.036,flutedGlass);
  wallSpan(back,front,thresholdTop,baseTop,.09,revealStone);
  for(const fraction of [.5,1]){
    const p=back.clone().lerp(front,fraction);
    box(p.x,(2.91+baseTop)/2,p.y,.012,2.91-baseTop,.018,entryHighlight);
  }
}
// A milky laminated eave narrows from its fixing to a fine outer edge.
const canopyMat=new THREE.MeshBasicMaterial({color:0xc8bfa9,transparent:true,opacity:.76,depthWrite:false,toneMapped:false});
basicColors.set(canopyMat,'#c8bfa9');
const canopy=box(-4,2.95,frontZ+.28,4.58,.09,.87,canopyMat);
canopy.geometry=unit.clone();
const canopyVertices=canopy.geometry.getAttribute('position');
for(let i=0;i<canopyVertices.count;i++){
  if(canopyVertices.getZ(i)>0&&canopyVertices.getY(i)<0)canopyVertices.setY(i,.34);
}
canopyVertices.needsUpdate=true;
canopy.geometry.computeVertexNormals();
box(-4,2.902,frontZ-.08,3.38,.006,.014,revealLight);
const plaque={x:-4,y:3.47,z:frontZ+.17,width:3.34,height:.64};
const plaqueTexture=texture(1440,276,(ctx,w,h)=>{
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=exhibitLettering.color;ctx.font='112px '+exhibitLettering.font;
  ctx.fillText('Synthetic Apiary',w/2,h/2);
});
const plaqueMesh=new THREE.Mesh(
  new THREE.PlaneGeometry(plaque.width,plaque.height),
  new THREE.MeshBasicMaterial({map:plaqueTexture,transparent:true,alphaTest:.025,depthWrite:false,toneMapped:false})
);
plaqueMesh.position.set(plaque.x,plaque.y,plaque.z);
scene.add(plaqueMesh);
function stationPhoto(index){
  return filmOrder[index]===2?['film-09-still.jpg','TERMES · Harvard SEAS and Wyss Institute']:
    filmOrder[index]===7?['film-08-still.jpg','Janette Sadik-Khan speaking at TED · Janette Sadik-Khan']:photoDocs[filmOrder[index]];
}
function photoPath(file){
  if(file.startsWith('film-'))return './media/'+file;return './media/'+(file==='designer.jpg'?file:'project-'+file);}
const photoDocs=[
  ['3.jpg','Scanning electron micrograph of a honeybee, Dr. James Weaver'],
  ['10.jpg','Optical microscope image of a honeybee wing'],
  ['5.jpg','Hive construction inside Synthetic Apiary'],
  ['9.avif','Honeybee hive installation and monitoring'],
  ['7.avif','Researchers monitoring the hives'],
  ['6.avif','Completed Synthetic Apiary before the bees arrived'],
  ['12.jpg','Optical microscope image of beeswax'],
  ['8.avif','Honeybee hive installation'],
  ['4.jpg','Honey and wax construction inside Synthetic Apiary'],
  ['designer.jpg','Geological Microbial Formations · Digital Building Technologies, ETH Zurich']
];
const galleryReveal=new THREE.MeshBasicMaterial({color:0xc29b69,toneMapped:false});
basicColors.set(galleryReveal,'#c29b69');
for(let cell=0;cell<cells.length;cell++){
  const outer=[...edges.values()].filter(edge=>edge.cell===cell&&!edge.shared&&edge.side!==outerDoors[cell]);
  if(outer.length!==(cell===2?4:3))throw Error('Unexpected bay count');
  // Follow the perimeter from the entrance in each room, including the final return from the study court.
  const walkingSides=[[0,2,3],[2,3,5],[4,5,0,1]][cell];
  outer.sort((left,right)=>walkingSides.indexOf(left.side)-walkingSides.indexOf(right.side));
  outer.forEach(({a,b})=>{
    const middle=a.clone().lerp(b,.5);
    const inward=new THREE.Vector2(...cells[cell]).sub(middle).normalize();
    const tangent=b.clone().sub(a).normalize(), index=bays.length;
    const picture=middle.clone().addScaledVector(inward,.265);
    const frameA=middle.clone().addScaledVector(tangent,-1.48).addScaledVector(inward,.13);
    const frameB=middle.clone().addScaledVector(tangent,1.48).addScaledVector(inward,.13);
    segment(frameA,frameB,1.87,1.74,.15,screenRecess);
    for(const y of [1.046,2.694])segment(frameA,frameB,y,.055,.30,amberGlass);
    for(const end of [-1,1]){
      const edge=picture.clone().addScaledVector(tangent,end*1.374);
      segment(edge,edge.clone().addScaledVector(tangent,end*.06),1.87,1.69,.15,amberGlass);
    }
    segment(frameA.clone().addScaledVector(inward,.142),frameB.clone().addScaledVector(inward,.142),2.725,.016,.025,edgeTrim);
    const photo=new Image();
    const map=new THREE.Texture(photo);
    map.colorSpace=THREE.SRGBColorSpace;
    photo.onload=()=>{map.needsUpdate=true;};
    photo.src=index===0?'./media/film-01-still.jpg':photoPath(stationPhoto(index)[0]);
    const screen=new THREE.Mesh(new THREE.PlaneGeometry(2.71,1.59),new THREE.MeshBasicMaterial({map}));
    screen.rotation.y=Math.atan2(inward.x,inward.y);
    screen.position.set(picture.x,1.87,picture.y);
    scene.add(screen);
    // Center on the clear interval, measured from the inner edges of both uprights.
    const leftTitleEdge=(1+amberUprightFraction)/3;
    const rightTitleEdge=2/3;
    const labelPoint=a.clone().lerp(b,(leftTitleEdge+rightTitleEdge)/2).addScaledVector(inward,.052);
    const labelWidth=a.distanceTo(b)*(rightTitleEdge-leftTitleEdge)-.25,labelHeight=.64,labelY=3.31;
    const labelTexture=texture(1024,336,(ctx,w)=>{
      ctx.textAlign='center';
      ctx.shadowColor='#fff9e4';ctx.shadowBlur=2;
      ctx.fillStyle='#564739';ctx.font='500 42px system-ui';
      const number=String(index+1).padStart(2,'0');
      ctx.fillText(number,w/2,61);
      ctx.fillStyle='#291c16';
      const lines=stationTheses[index],maxWidth=w-88;
      let size=83;
      ctx.font=size+'px '+exhibitLettering.font;
      while(lines.some(line=>ctx.measureText(line).width>maxWidth)){
        ctx.font=(--size)+'px '+exhibitLettering.font;
      }
      lines.forEach((line,i)=>{
        const y=167+i*91;
        ctx.fillText(line,w/2,y);
      });
    });
    const label=new THREE.Mesh(new THREE.PlaneGeometry(labelWidth,labelHeight),
      new THREE.MeshBasicMaterial({map:labelTexture,transparent:true,alphaTest:.025,depthWrite:false,toneMapped:false}));
    label.position.set(labelPoint.x,labelY,labelPoint.y);
    label.rotation.y=screen.rotation.y;
    label.renderOrder=12;
    scene.add(label);
    bays.push({picture,inward,tangent,screen,photo,label,labelPoint,labelWidth,labelHeight,labelY,labelTexture});
  });
}
// A silent detail from Film 01 introduces the worker before the full study.
const waxBay=bays[0],waxStill=waxBay.screen.material.map;
waxBay.screen.material.toneMapped=false;
const waxLoop=document.createElement('video');
waxLoop.src='./media/wax-study.mp4';
waxLoop.muted=true;waxLoop.loop=true;waxLoop.playsInline=true;waxLoop.preload='none';
const waxTexture=new THREE.VideoTexture(waxLoop);
waxTexture.colorSpace=THREE.SRGBColorSpace;
let waxRequested=false;
function composeOpening(){
  const here=roomAt(camera.position.x,camera.position.z);
  for(const [index,bay] of bays.entries()){
    const dx=camera.position.x-bay.picture.x,dz=camera.position.z-bay.picture.y;
    const distance=Math.hypot(dx,dz);
    const facing=dx*bay.inward.x+dz*bay.inward.y>0;
    bay.label.material.opacity=frontReturn?.index===index?1:1-THREE.MathUtils.smoothstep(distance,2.65,3.85);
    bay.label.visible=facing&&bay.label.material.opacity>.01;
  }
  const show=here===0&&!document.hidden&&!reducedSculptureMotion.matches&&screenStation<0&&!archive.open&&!detail.open&&!workshop.open;
  if(show!==waxRequested){
    waxRequested=show;
    if(show)waxLoop.play().catch(()=>{});
    else waxLoop.pause();
  }
  waxBay.screen.material.map=show&&!waxLoop.paused&&waxLoop.readyState>=2?waxTexture:waxStill;
}
// Each chamber has two roles. The ledges carry the model from observation to a shared bench.
const workStone=material(0x766553,.69);
basicColors.set(workStone,'#766553');
const roleInk=new THREE.MeshBasicMaterial({color:0x201811});
basicColors.set(roleInk,'#201811');
const furnitureWood=material(0x2b211b,.63);
const furnitureBronze=new THREE.MeshBasicMaterial({color:0x966d48,toneMapped:false});
basicColors.set(furnitureWood,'#2b211b');
basicColors.set(furnitureBronze,'#966d48');
const roleStops=[0,1,3,4,6,7].map(bayIndex=>{
  const {picture,inward,tangent}=bays[bayIndex];
  const reach=picture.clone().addScaledVector(inward,1.65);
  if(bayIndex!==7){
    const shelf=picture.clone().addScaledVector(inward,.14);
    const a=shelf.clone().addScaledVector(tangent,-1.09);
    const b=shelf.clone().addScaledVector(tangent,1.09);
    segment(a,b,.925,.035,.41,furnitureWood);
    const rim=a.clone().addScaledVector(inward,.205);
    const rimEnd=b.clone().addScaledVector(inward,.205);
    segment(rim,rimEnd,.936,.008,.012,furnitureBronze);
    const rear=shelf.clone().addScaledVector(inward,-.14);
    segment(rear.clone().addScaledVector(tangent,-.87),rear.clone().addScaledVector(tangent,.87),.887,.043,.12,roleInk);
  }
  const marker=box(reach.x,.016,reach.y,.26,.012,.26,glow);
  marker.rotation.y=Math.PI/4;
  return {reach,marker,bayIndex};
});

// Two clear glass wings frame the court and leave a diagonal sightline.
const courtGlass=new THREE.MeshPhysicalMaterial({color:0xd9bd98,transparent:true,
  opacity:.10,roughness:.19,depthWrite:false});
basicColors.set(courtGlass,'#c0a88a');
const [courtX,courtZ]=cells[1];
for(const side of [-1,1]){
  const a=new THREE.Vector2(courtX+side*.71,courtZ+side*1.26);
  const b=new THREE.Vector2(courtX+side*1.55,courtZ+side*1.26);
  segment(a,b,1.54,2.98,.026,courtGlass);
  segment(a,b,.075,.09,.075,edgeTrim);
  for(const post of [a,b]){
    box(post.x,1.54,post.y,.047,3.02,.047,amberGlass);
    box(post.x,1.54,post.y+.034,.014,2.88,.014,galleryReveal);
  }
  barriers.push([a,b]);
}
const courtPlinthA=new THREE.Vector2(courtX-.95,courtZ);
const courtPlinthB=new THREE.Vector2(courtX+.95,courtZ);
box(courtX,.385,courtZ,.44,.77,.34,roleInk);
segment(courtPlinthA,courtPlinthB,.785,.037,.52,furnitureWood);
segment(courtPlinthA.clone().add(new THREE.Vector2(0,.25)),courtPlinthB.clone().add(new THREE.Vector2(0,.25)),.793,.006,.01,furnitureBronze);
barriers.push([new THREE.Vector2(courtX-.22,courtZ),new THREE.Vector2(courtX+.22,courtZ)]);
const figureBronze=new THREE.MeshStandardMaterial({color:0xa67b52,roughness:.42,metalness:.57});
const figureIvory=new THREE.MeshStandardMaterial({color:0xf4ddb4,roughness:.37,emissive:0x54432c,emissiveIntensity:.26});
basicColors.set(figureBronze,'#a67b52');
basicColors.set(figureIvory,'#f4ddb4');
const sculpturePart=(x,y,z,w,h,d,mat)=>box(courtX+x,.81+y,courtZ+z,w,h,d,mat);
sculpturePart(-.58,.035,0,.66,.07,.31,figureBronze);
sculpturePart(.64,.133,0,.55,.266,.31,figureBronze);
const stair=[0,1,2].map(i=>sculpturePart(-.15+i*.20,(i+1)*.038,.25,.198,(i+1)*.076,.19,figureBronze));
const roundedLimb=new THREE.CapsuleGeometry(.5,1,6,12);
roundedLimb.scale(1,.5,1);
const roundedHead=new THREE.SphereGeometry(.5,16,12);
const figurePart=(x,y,z,w,h,d,mat,geometry=roundedLimb)=>{
  const part=sculpturePart(x,y,z,w,h,d,mat);
  part.geometry=geometry;
  return part;
};
const makeFigure=mat=>[
  figurePart(0,.09,0,.055,.185,.06,mat),
  figurePart(0,.09,0,.055,.185,.06,mat),
  figurePart(0,.244,0,.093,.18,.096,mat),
  figurePart(0,.361,0,.081,.084,.081,mat,roundedHead),
  figurePart(0,.228,0,.047,.145,.048,mat),
  figurePart(0,.228,0,.047,.145,.048,mat)
];
const sculptureLight=new THREE.PointLight(0xffe8ca,5.6,2.3,2);
sculptureLight.position.set(courtX-.26,1.95,courtZ+.45);
scene.add(sculptureLight);
const walker=makeFigure(figureIvory), helper=makeFigure(figureBronze);
// A translucent scrim catches the walker's silhouette beyond the stair.
const scrim=new THREE.MeshBasicMaterial({color:0xf2eddc,transparent:true,opacity:.26,depthWrite:false});
basicColors.set(scrim,'#f2eddc');
box(courtX,1.21,courtZ-.27,1.94,.84,.012,scrim);
const shadowInk=new THREE.MeshBasicMaterial({color:0x454339,transparent:true,opacity:.32,depthWrite:false});
basicColors.set(shadowInk,'#454339');
const walkerShadow=walker.map(part=>{
  const shadow=box(0,0,0,part.scale.x*1.15,part.scale.y*1.15,.006,shadowInk);
  shadow.geometry=part.geometry;
  return shadow;
});
function poseFigure(parts,x,y,z,stride=0,reach=0){
  const pose=[
    [-.036,.09+Math.max(0,stride),-.025,stride*8],
    [.036,.09+Math.max(0,-stride),.025,-stride*8],
    [0,.244,0,0],[0,.361,0,0],
    [.038,.228,-.062,-reach],[.038,.228,.062,-reach]
  ];
  parts.forEach((part,index)=>{
    const [dx,dy,dz,angle]=pose[index];
    part.position.set(courtX+x+dx,.81+y+dy,courtZ+z+dz);
    part.rotation.z=angle;
  });
}
const stairControls=$('stair-controls'), stairStatus=$('stair-status'), stairAction=$('stair-action'), stairText=$('stair-text');
let stairPhase='ready',stairStart=0,stairNear=false;
function setStairPhase(phase,now=performance.now()){
  stairPhase=phase;stairStart=now;
  const labels={ready:'Watch the walker',waiting:'Help move the stair',done:'Replay the sculpture'};
  const messages={ready:'Watch the walker reach the gap.',walking:'The walker approaches the gap.',waiting:'The walker stopped. Move the stair into place.',helping:'The helper moves the stair.',crossing:'The walker climbs to the landing.',done:'The walker crossed because the helper moved the stair.'};
  const symbols={ready:'▶',waiting:'⇥',done:'↻'};
  stairAction.disabled=!labels[phase];
  stairAction.querySelector('span').textContent=symbols[phase]??'···';
  stairAction.setAttribute('aria-label',labels[phase]??'Sculpture in motion');
  stairAction.title=labels[phase]??'Sculpture in motion';
  if(messages[phase])stairStatus.textContent=messages[phase];
}
stairAction.onclick=()=>{
  if(!stairNear)return;
  camera.lookAt(courtX,1.06,courtZ);
  if(stairPhase==='waiting')setStairPhase('helping');
  else if(stairPhase==='ready'||stairPhase==='done')setStairPhase('walking');
};
$('stair-read').onclick=()=>{if(stairNear&&!stairText.open)stairText.showModal();};
stairText.addEventListener('close',()=>canvas.focus());
const reducedSculptureMotion=matchMedia('(prefers-reduced-motion: reduce)');
function updateStairSculpture(now){
  const duration={walking:900,helping:950,crossing:1550}[stairPhase];
  const progress=duration?Math.min(1,(now-stairStart)/(reducedSculptureMotion.matches?1:duration)):0;
  const moving=stairPhase==='helping'?progress:stairPhase==='crossing'||stairPhase==='done'?1:0;
  const crossed=stairPhase==='crossing'?progress:stairPhase==='done'?1:0;
  const x=stairPhase==='walking'?-.76+.43*progress:stairPhase==='ready'?-.76:-.33+1.05*crossed;
  const elevation=x>=.36?.266:x>=.15?.228:x>=-.05?.152:x>=-.25?.076:.07;
  const stride=duration&&!reducedSculptureMotion.matches?Math.sin(progress*6*Math.PI)*.024:0;
  stair.forEach(part=>{part.position.z=courtZ+.25*(1-moving);});
  poseFigure(walker,x,elevation,0,stairPhase==='helping'?0:stride);
  walker.forEach((part,i)=>{
    walkerShadow[i].position.set(courtX+(part.position.x-courtX)*1.12,part.position.y+.04,courtZ-.258);
    walkerShadow[i].rotation.z=part.rotation.z;
  });
  poseFigure(helper,.13,0,.25+.22*(1-moving),stairPhase==='helping'?stride:0,.8*moving);
  if(progress===1){
    if(stairPhase==='walking')setStairPhase('waiting',now);
    else if(stairPhase==='helping')setStairPhase('crossing',now);
    else if(stairPhase==='crossing')setStairPhase('done',now);
  }
}
updateStairSculpture(0);
// A continuous floor inlay changes direction at the shared thresholds.
const firstTurn=new THREE.Vector2(-4,0);
const secondTurn=new THREE.Vector2(.35,-root/2);
const finalBay=bays.at(-1);
const screenRight=new THREE.Vector2(finalBay.inward.y,-finalBay.inward.x);
const finalCheckpoint=finalBay.picture.clone().addScaledVector(finalBay.inward,2.1).addScaledVector(screenRight,1.65);
const roomCheckpoints={0:firstTurn,2:secondTurn,4:finalCheckpoint};
// Recessed outlines and amber traces let the floor record each handoff.
const sculptureBronze=new THREE.MeshBasicMaterial({color:0x896747,toneMapped:false});
basicColors.set(sculptureBronze,'#896747');
const checkpointSculptures=[firstTurn,secondTurn,finalCheckpoint].map((center,index)=>{
  if(index===1)return null;
  const offset=0;
  const radius=.43, pitch=Math.sqrt(3)*radius+.075;
  const positions=[[0,0],[pitch,0],[pitch/2,pitch*Math.sqrt(3)/2]]
    .slice(0,index+1).map(([x,z])=>new THREE.Vector2(x,z).rotateAround(new THREE.Vector2(),offset).add(center));
  const dim=new THREE.Color(0x624327),lit=new THREE.Color(0xffce87),done=new THREE.Color(0xb7824f);
  const trace=new THREE.MeshBasicMaterial({color:dim,toneMapped:false});
  basicColors.set(trace,'#624327');
  const contour=(origin,size)=>Array.from({length:6},(_,i)=>{
    const angle=offset+(i+.5)*Math.PI/3;
    return origin.clone().add(new THREE.Vector2(Math.cos(angle)*size,Math.sin(angle)*size));
  });
  positions.forEach(origin=>{
    for(const [size,height,width,material] of [[radius,.032,.044,sculptureBronze],[radius-.059,.035,.012,trace]]){
      const ring=contour(origin,size);
      ring.forEach((point,i)=>segment(point,ring[(i+1)%6],height,.009,width,material));
    }
  });
  const joints=new THREE.MeshBasicMaterial({color:dim,toneMapped:false});
  basicColors.set(joints,'#624327');
  if(index===0){
    const axis=new THREE.Vector2(.15,0);
    segment(center.clone().sub(axis),center.clone().add(axis),.034,.007,.016,joints);
  }else{
    positions.forEach((origin,i)=>positions.slice(i+1).forEach(neighbor=>{
      const tip=origin.clone().lerp(neighbor,.43);
      const end=origin.clone().lerp(neighbor,.57);
      segment(tip,end,.034,.008,.025,joints);
    }));
  }
  return {trace,joints,dim,lit,done};
});
function lightCheckpointSculptures(completed){
  checkpointSculptures.forEach((sculpture,index)=>{
    if(!sculpture)return;
    const {trace,joints,dim,lit,done}=sculpture;
    const scenePoint=roomCheckpoints[index*2];
    const distance=Math.hypot(camera.position.x-scenePoint.x,camera.position.z-scenePoint.y);
    const closeness=THREE.MathUtils.clamp((3.3-distance)/2,0,1);
    const finished=completed>=index*2+2;
    const handedOff=completed>=index*2+1;
    const active=completed>=index*2&&!finished;
    trace.color.lerpColors(finished?done:dim,lit,closeness*(active?.92:.44));
    joints.color.lerpColors(handedOff?done:dim,lit,closeness*(handedOff?.8:.13));
    if(software){
      basicColors.set(trace,'#'+trace.color.getHexString());
      basicColors.set(joints,'#'+joints.color.getHexString());
    }
  });
}
// The model occupies a low plinth with a walkable perimeter.
const houseCenter=bays[8].picture.clone().lerp(bays[9].picture,.5)
  .lerp(new THREE.Vector2(...cells[2]),.36);
const houseA=houseCenter.clone().add(new THREE.Vector2(-.525,0));
const houseB=houseCenter.clone().add(new THREE.Vector2(.525,0));
const houseWood=material(0x39281e,.65);
const housePaper=new THREE.MeshBasicMaterial({color:0xe2ca9f,toneMapped:false});
const housePath=new THREE.MeshBasicMaterial({color:0xd6a064,toneMapped:false});
const houseGlass=new THREE.MeshPhysicalMaterial({
  color:0xe3bb78,transparent:true,opacity:.27,roughness:.12,
  metalness:.14,clearcoat:1,clearcoatRoughness:.09,depthWrite:false
});
const windowGlint=new THREE.MeshBasicMaterial({color:0xffdeb0,transparent:true,opacity:.57,depthWrite:false});
basicColors.set(windowGlint,'#ffdeb0');
basicColors.set(houseWood,'#39281e');basicColors.set(housePaper,'#e2ca9f');basicColors.set(housePath,'#d6a064');basicColors.set(houseGlass,'#d7ae71');
const houseSupport=material(0x181411,.88);
basicColors.set(houseSupport,'#181411');
box(houseCenter.x,.378,houseCenter.y,.31,.756,.34,houseSupport);
segment(houseA,houseB,.773,.026,.88,furnitureWood).position.z+=.065;
barriers.push([houseA,houseB]);
const housePiece=(x,y,z,w,h,d,mat)=>box(houseCenter.x+x,.79+y,houseCenter.y+z,w,h,d,mat);
const assembly=[[],[],[],[],[]];
function component(stage,x,y,z,w,h,d,mat,tilt=0){
  const part=housePiece(x,y,z,w,h,d,mat);
  part.rotation.z=tilt;
  assembly[stage].push({part,y:part.position.y});
  return part;
}
const framing=material(0xa4774d,.62);
basicColors.set(framing,'#a4774d');
const stick=(stage,x,y,z,w,h,d,mat=framing,tilt=0)=>component(stage,x,y,z,w,h,d,mat,tilt);
// Floor frame, then narrow boards. A few exposed joists remain visible at the rear.
for(const x of [-.416,.416])stick(0,x,.074,0,.037,.118,.59,houseWood);
for(const z of [-.274,-.183,-.092,0,.092,.183,.274])stick(0,0,.085,z,.80,.072,.026);
for(const z of [-.20,-.116,-.032,.052,.136,.22,.266])stick(0,0,.14,z,.863,.019,z===.266?.036:.078,housePaper);
for(const side of [-1,1]){
  // Side walls with paired studs, a header, and short studs below each sill.
  for(const y of [.167,.505])stick(1,side*.408,y,0,.033,.031,.562,houseWood);
  for(const z of [-.272,-.148,.148,.272])stick(1,side*.408,.336,z,.029,.319,.027);
  for(const z of [-.202,.202])stick(1,side*.408,.345,z,.025,.302,.019);
  stick(1,side*.408,.449,0,.031,.04,.296,houseWood);
  stick(1,side*.408,.248,0,.032,.024,.296,houseWood);
  for(const z of [-.074,0,.074])stick(1,side*.408,.203,z,.028,.073,.018);
  component(2,side*.410,.344,0,.012,.171,.269,houseGlass);
  stick(2,side*.422,.416,.035,.007,.006,.185,windowGlint);
  stick(2,side*.422,.381,.091,.008,.071,.006,windowGlint);
  stick(2,side*.426,.343,0,.016,.013,.279,sculptureBronze);
  stick(2,side*.426,.343,0,.016,.179,.013,sculptureBronze);
  for(const y of [.253,.433])stick(2,side*.428,y,0,.026,.016,.29,houseWood);
  for(const z of [-.135,.135])stick(2,side*.428,.344,z,.025,.18,.014,houseWood);
  // Rafters sit on the wall plates. Roof battens leave the framing readable.
  for(const z of [-.302,-.204,-.102,0,.102,.204,.302]){
    stick(3,side*.227,.635,z,.513,.029,.027,framing,-side*.44);
  }
  for(const x of [.12,.245,.374,.462]){
    stick(3,side*x,.758-x*.47,0,.022,.016,.666,houseWood,-side*.44);
  }
}
for(const z of [-.283,.283]){
  stick(1,0,.505,z,.82,.031,.031,houseWood);
  for(const x of [-.383,-.282,-.179,.179,.282,.383])stick(1,x,.336,z,.026,.319,.031);
  stick(1,0,.453,z,.357,.039,.036,houseWood);
}
stick(1,0,.166,-.283,.82,.032,.031,houseWood);
stick(1,0,.246,-.283,.357,.023,.036,houseWood);
for(const x of [-.085,0,.085])stick(1,x,.205,-.283,.023,.074,.030);
component(2,0,.345,-.286,.325,.177,.012,houseGlass);
stick(2,-.063,.413,-.297,.188,.006,.006,windowGlint);
stick(2,.106,.38,-.297,.006,.068,.006,windowGlint);
stick(2,0,.344,-.299,.335,.014,.019,sculptureBronze);
stick(2,0,.344,-.299,.015,.183,.019,sculptureBronze);
for(const x of [-.172,.172])stick(2,x,.344,-.299,.019,.198,.022,houseWood);
for(const y of [.249,.44])stick(2,0,y,-.299,.361,.016,.022,houseWood);
stick(3,0,.75,0,.039,.042,.677,sculptureBronze);
for(const z of [-.293,.293])stick(3,0,.597,z,.021,.153,.023,framing);
for(const x of [-.15,.15])stick(4,x,.3,.29,.030,.304,.041,sculptureBronze);
stick(4,0,.452,.29,.330,.026,.044,sculptureBronze);
stick(4,0,.151,.285,.335,.018,.073,sculptureBronze);
const landing=housePiece(0,.072,.356,.30,.145,.155,housePaper);
const routeRail=housePiece(0,.014,.365,.021,.008,.205,housePath);
housePiece(0,.013,.461,.12,.009,.025,housePath);
const lampPaper=new THREE.MeshBasicMaterial({color:0xffe4a7});
basicColors.set(lampPaper,'#ffe4a7');
const houseLamp=housePiece(.12,.33,.02,.09,.13,.09,lampPaper);
const interiorLight=new THREE.PointLight(0xffdfab,.52,.82,2);
interiorLight.position.copy(houseLamp.position);
scene.add(interiorLight);
const residentWood=new THREE.MeshStandardMaterial({color:0xbb895b,roughness:.61});
basicColors.set(residentWood,'#bb895b');
const resident=makeFigure(residentWood);
resident.forEach(part=>part.scale.multiplyScalar(.72));
function poseHouseResident(z,height,stride){
  poseFigure(resident,0,0,0,stride);
  resident.forEach(part=>{
    const x=part.position.x-courtX,localZ=part.position.z-courtZ;
    part.position.set(houseCenter.x+localZ*.72,height+(part.position.y-.81)*.72,z-x*.72);
    part.rotation.y=Math.PI/2;
  });
}
const houseControls=$('house-controls'),houseText=$('house-text'),houseStatus=$('house-status');
const houseActions=[...houseControls.querySelectorAll('[data-house]')];
const housePrompts=[
  'Add the foundation and floor.',
  'Set the studs and beams to frame the walls.',
  'Fit the windows into the openings.',
  'Lay the rafters and battens over the walls.',
  'Fit the bronze doorway.',
  'Test the walk to the doorway.',
  'The resident stopped at the raised floor. Add a landing.',
  'Test the same walk again.',
  'The resident can enter. Walk around the finished house or build it again.'
];
const buildActions=['floor','walls','windows','roof','door','test','landing','test','reset'];
let houseNear=false,houseStep=0,houseLanding=false,houseRun=null,placedAt=-1000,houseAngle=0;
function renderHouseControls(){
  houseStatus.textContent=housePrompts[houseStep];
  houseActions.forEach(button=>{button.hidden=button.dataset.house!==buildActions[houseStep];});
}
function updateHouse(now){
  assembly.forEach((parts,stage)=>parts.forEach(({part,y},index)=>{
    const assembling=stage===houseStep-1&&!reducedSculptureMotion.matches;
    const elapsed=now-placedAt-index*26;
    part.visible=stage<houseStep&&(!assembling||elapsed>=0);
    const lift=assembling?.23*Math.pow(1-THREE.MathUtils.clamp(elapsed/340,0,1),2):0;
    part.position.y=y+lift;
  }));
  landing.visible=houseLanding;
  routeRail.visible=houseStep>=5;
  resident.forEach(part=>{part.visible=houseStep>=5;});
  const progress=houseRun===null?0:Math.min(1,(now-houseRun)/(reducedSculptureMotion.matches?1:1300));
  const approach=Math.min(1,progress/(houseLanding?.54:1));
  let z=houseCenter.y+.474-.158*approach-(houseLanding?Math.max(0,progress-.54)*.53:0);
  let height=.799+(houseLanding?Math.max(0,Math.min(1,(progress-.39)/.26))*.145:0);
  if(progress===1){
    houseRun=null;
    houseStep=houseLanding?8:6;
    renderHouseControls();
  }else if(houseRun===null&&houseStep===8){
    z=houseCenter.y+.072;
    height=.944;
  }else if(houseRun===null&&houseStep===6){
    z=houseCenter.y+.316;
  }
  const stride=houseRun!==null&&!reducedSculptureMotion.matches?Math.sin(progress*8*Math.PI)*.022:0;
  houseLamp.visible=interiorLight.visible=houseStep===8;
  poseHouseResident(z,height,stride);
}
houseActions.forEach(button=>button.onclick=()=>{
  if(!houseNear||houseRun!==null)return;
  const action=button.dataset.house;
  camera.lookAt(houseCenter.x,1.05,houseCenter.y);
  if(action==='test'){
    houseRun=performance.now();
    button.hidden=true;
    houseStatus.textContent='Watch the wooden figure walk to the door.';
    return;
  }
  placedAt=performance.now();
  if(action==='reset'){houseLanding=false;houseStep=0;}
  else{
    if(action==='landing')houseLanding=true;
    houseStep++;
  }
  renderHouseControls();
  houseActions.find(control=>!control.hidden)?.focus();
});
$('house-orbit').onclick=()=>{
  if(!houseNear)return;
  for(let turn=0;turn<4;turn++){
    houseAngle+=Math.PI/2;
    const x=houseCenter.x+Math.sin(houseAngle)*1.65,z=houseCenter.y+Math.cos(houseAngle)*1.65;
    if(!allowed(x,z))continue;
    camera.position.set(x,1.5,z);
    camera.lookAt(houseCenter.x,1.06,houseCenter.y);
    break;
  }
};
$('house-read').onclick=()=>{if(houseNear&&!houseText.open)houseText.showModal();};
houseText.addEventListener('close',()=>canvas.focus());
renderHouseControls();
updateHouse(0);

const readingTable=finalCheckpoint.clone().addScaledVector(screenRight,2.05).addScaledVector(finalBay.inward,1.30);
const readingApproach=readingTable.clone().addScaledVector(finalBay.inward,.75);
const houseApproach=houseCenter.clone().add(new THREE.Vector2(-1.05,-.15));
const filmTenApproach=finalBay.picture.clone().addScaledVector(finalBay.inward,2.1);
const bookTurn=readingApproach.clone().addScaledVector(screenRight,-.68);
const routeLine=[new THREE.Vector2(-4,frontZ-.95),firstTurn,new THREE.Vector2(-1.95,-2.2),
  secondTurn,new THREE.Vector2(3.35,-1.38),houseApproach,filmTenApproach,finalCheckpoint,bookTurn,readingApproach];
const bronzeInlay=new THREE.MeshBasicMaterial({color:0xc69a63,toneMapped:false});
basicColors.set(bronzeInlay,'#c69a63');
function inlay(a,b){
  segment(a,b,.019,.004,.034,bronzeInlay);
}
// Ease changes of direction. The line passes through the checkpoint itself.
let pathEnd=routeLine[0];
for(let i=1;i<routeLine.length-1;i++){
  const corner=routeLine[i],next=routeLine[i+1];
  const trim=Math.min(.38,corner.distanceTo(pathEnd)*.25,corner.distanceTo(next)*.25);
  const bend=corner===finalCheckpoint?0:trim;
  const from=corner.clone().addScaledVector(pathEnd.clone().sub(corner).normalize(),bend);
  const to=corner.clone().addScaledVector(next.clone().sub(corner).normalize(),bend);
  inlay(pathEnd,from);
  if(bend){
    const curve=new THREE.QuadraticBezierCurve(from,corner,to).getPoints(7);
    for(let j=1;j<curve.length;j++)inlay(curve[j-1],curve[j]);
  }
  pathEnd=to;
}
inlay(pathEnd,readingApproach);
// A short open hexagonal tip marks where to stand facing the folio.
const tipRadius=.21;
const tipPoints=Array.from({length:6},(_,i)=>{
  const angle=(i+.5)*Math.PI/3;
  return readingApproach.clone().addScaledVector(screenRight,Math.cos(angle)*tipRadius)
    .addScaledVector(finalBay.inward,Math.sin(angle)*tipRadius);
});
for(let i=0;i<6;i++)if(i!==2)inlay(tipPoints[i],tipPoints[(i+1)%6]);
const firstWash=new THREE.MeshBasicMaterial({color:0xf2d9a9,transparent:true,opacity:.72,depthWrite:false});
basicColors.set(firstWash,'#f2d9a9');
const firstCue=segment(routeLine[0],firstTurn,.024,.004,.021,firstWash);
const firstBay=bays[0];
const filmEdgeLight=new THREE.PointLight(0xffebcb,1.4,2.6,2);
filmEdgeLight.position.set(firstBay.picture.x+firstBay.inward.x*.45,2.1,firstBay.picture.y+firstBay.inward.y*.45);
scene.add(filmEdgeLight);
const tableA=readingTable.clone().addScaledVector(screenRight,-.53);
const tableB=readingTable.clone().addScaledVector(screenRight,.53);
const lacquer=new THREE.MeshPhysicalMaterial({color:0x252824,roughness:.35,metalness:.06,clearcoat:.38,clearcoatRoughness:.4});
basicColors.set(lacquer,'#252824');
const bookGlass=new THREE.MeshPhysicalMaterial({color:0xe9e6d9,transparent:true,opacity:.56,roughness:.20,depthWrite:false});
basicColors.set(bookGlass,'#e9e6d9');
const readingGold=new THREE.MeshBasicMaterial({color:0xaaa48e,toneMapped:false});
const bookLeather=material(0x181a18,.42);
const ivoryPage=new THREE.MeshBasicMaterial({color:0xf4f1e6,toneMapped:false});
const pageInk=new THREE.MeshBasicMaterial({color:0x43463d});
for(const [mat,color] of [[readingGold,'#aaa48e'],[bookLeather,'#181a18'],[ivoryPage,'#f4f1e6'],[pageInk,'#43463d']])basicColors.set(mat,color);
function illuminatedLeaf(side){
  return texture(512,640,(ctx,w,h)=>{
    const parchment=ctx.createLinearGradient(0,0,w,0);
    parchment.addColorStop(0,side<0?'#c8c7b9':'#eeeee4');
    parchment.addColorStop(.47,'#faf7ed');
    parchment.addColorStop(1,side<0?'#f2f0e6':'#c3c3b7');
    ctx.fillStyle=parchment;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#888b7c';ctx.lineWidth=2;
    ctx.strokeRect(34,35,w-68,h-70);
    ctx.fillStyle='#242621';ctx.textAlign='center';ctx.font='32px Georgia';
    ctx.fillText(side<0?'SYNTHETIC APIARY':'FIELD EXPERIMENT',w/2,94);
    ctx.strokeStyle='#515649';ctx.lineWidth=3;
    const hex=(x,y,r)=>{
      ctx.beginPath();
      for(let i=0;i<6;i++){
        const a=(i+.5)*Math.PI/3;
        ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
      }
      ctx.closePath();ctx.stroke();
    };
    if(side<0){
      hex(w*.42,207,39);hex(w*.55,245,39);hex(w*.42,283,39);
    }else{
      ctx.beginPath();ctx.moveTo(110,300);ctx.lineTo(212,300);ctx.lineTo(212,199);ctx.lineTo(382,199);ctx.stroke();
      ctx.strokeRect(367,175,43,50);
    }
    ctx.font='24px Georgia';
    for(const [index,line] of (side<0?['Observe the relationships.','Trace what each role changes.']:['Choose a site.','Change one condition.','Test the route again.']).entries()){
      ctx.fillText(line,w/2,402+index*38);
    }
    ctx.font='20px Georgia';ctx.fillText(side<0?'I':'II',w/2,579);
  });
}
segment(tableA,tableB,.937,.022,.52,lacquer);
segment(tableA,tableB,.951,.008,.52,bookGlass);
const undersideA=readingTable.clone().addScaledVector(screenRight,-.45);
const undersideB=readingTable.clone().addScaledVector(screenRight,.45);
segment(undersideA,undersideB,.915,.024,.38,lacquer);
const cradleA=readingTable.clone().addScaledVector(screenRight,-.28);
const cradleB=readingTable.clone().addScaledVector(screenRight,.28);
segment(cradleA,cradleB,.979,.032,.31,bookLeather);
const cradleLip=readingTable.clone().addScaledVector(finalBay.inward,.14);
segment(cradleLip.clone().addScaledVector(screenRight,-.28),cradleLip.clone().addScaledVector(screenRight,.28),.997,.018,.027,readingGold);
for(const side of [-1,1]){
  const lip=readingTable.clone().addScaledVector(finalBay.inward,.248*side);
  segment(lip.clone().addScaledVector(screenRight,-.50),lip.clone().addScaledVector(screenRight,.50),.951,.006,.006,readingGold);
}
for(const side of [-1,1]){
  const leg=readingTable.clone().addScaledVector(screenRight,side*.30);
  const footA=leg.clone().addScaledVector(screenRight,-.022);
  const footB=leg.clone().addScaledVector(screenRight,.022);
  segment(footA,footB,.455,.91,.29,lacquer);
  const page=readingTable.clone().addScaledVector(screenRight,side*.168);
  const pageA=page.clone().addScaledVector(screenRight,-.164);
  const pageB=page.clone().addScaledVector(screenRight,.164);
  const cover=segment(pageA,pageB,1.018,.032,.42,bookLeather);
  const leaf=segment(pageA,pageB,1.040,.027,.389,ivoryPage);
  cover.rotateZ(side*.14);leaf.rotateZ(side*.14);
  const folio=new THREE.Mesh(new THREE.PlaneGeometry(.322,.383),
    new THREE.MeshBasicMaterial({map:illuminatedLeaf(side),toneMapped:false}));
  folio.position.copy(leaf.position);
  folio.quaternion.copy(leaf.quaternion);
  folio.translateY(.018);
  folio.rotateX(-Math.PI/2);
  scene.add(folio);
  for(const [index,offset] of [-.112,-.065,-.018,.029,.076,.12].entries()){
    const line=page.clone().addScaledVector(finalBay.inward,offset);
    const ink=segment(line.clone().addScaledVector(screenRight,-.105),line.clone().addScaledVector(screenRight,index===0?.055:.105),1.054,.003,.004,pageInk);
    ink.rotateZ(side*.14);
  }
}
const spineA=readingTable.clone().addScaledVector(finalBay.inward,-.21);
const spineB=readingTable.clone().addScaledVector(finalBay.inward,.21);
segment(spineA,spineB,1.018,.046,.038,readingGold);
const tableLight=new THREE.PointLight(0xfff2d9,4.5,2.1,2);
tableLight.position.set(readingTable.x,1.17,readingTable.y);
scene.add(tableLight);
const bookSparks=Array.from({length:5},(_,i)=>{
  const spark=box(readingTable.x,1.11,readingTable.y,.014,.014,.014,ivoryPage);
  spark.rotation.y=Math.PI/4;
  return {spark,angle:i*2.4,height:i/5};
});
function updateBookLight(now){
  const near=Math.hypot(camera.position.x-readingTable.x,camera.position.z-readingTable.y)<2.6;
  const t=reducedSculptureMotion.matches?0:now*.00018;
  bookSparks.forEach(({spark,angle,height})=>{
    const rise=(height+t)%1;
    spark.visible=near;
    spark.position.set(readingTable.x+Math.cos(angle+t)*(.08+rise*.21),
      1.095+rise*.53,readingTable.y+Math.sin(angle+t)*(.08+rise*.14));
    spark.scale.setScalar(.011*(1+.75*Math.sin(rise*Math.PI)));
  });
}
barriers.push([tableA,tableB]);
const tableButton=$('reading-table-book');
tableButton.onclick=()=>$('book').click();
const filmStatusKey='apiary-city-room-films-v5';
const roomStories={
  0:[
    [0,'Look at what an individual worker is doing and where the work takes place. In the first mission, look at one resident’s trip before choosing a project.'],
    [1,'Follow the paths of multiple bees. On the neighborhood map, use different residents’ trips to identify which needs overlap and which are distinct.'],
    [2,'Notice how existing wax shapes what can be built next. Place new services in relation to the roads, crossings, and homes already there.']
  ],
  2:[
    [3,'Several conditions can affect the same outcome. Walk the route before deciding whether its difficulty comes from the building location or the street.'],
    [4,'Observe where the bee acts to change a local condition. Try changing one crossing or building site, then repeat the same trip.'],
    [5,'The enclosure sets the conditions for what can be observed. At the building, use the route you recorded to decide where the public door belongs.']
  ],
  4:[
    [6,'An observation hive offers a particular view of activity. Watch the curb at several moments to see when different users need it.'],
    [7,'What did the street trial make visible? Test a different delivery time or curb before committing it to the plan.'],
    [8,'A robot’s placement changes what the next robot encounters. What does your curb or entrance decision make easier for the next person?'],
    [9,'Apply a design method to a different condition. Walk the neighborhood with a step-free requirement and verify a change by repeating the errand.']
  ]
};
let roomFilms=new Set();
try{roomFilms=new Set(JSON.parse(localStorage.getItem(filmStatusKey))??[]);}catch{}
let atCheckpoint=null;
const roomStart=role=>role<2?0:role<4?2:4;
const requiredFilms={0:[0,1,2],2:[3,4,5],4:[6,7,8,9]};
const checkpointFor=role=>roomCheckpoints[roomStart(role)];
function recordScreenFilm(station){
  if(!Object.values(roomStories).some(room=>room.some(([index])=>index===station)))return;
  roomFilms.add(station);
  updateFilmControl();
  try{localStorage.setItem(filmStatusKey,JSON.stringify([...roomFilms]));}catch{}
}
function updateFilmControl(){
  const index=screenStation>=0?screenStation:active;
  const complete=roomFilms.has(index);
  inspect.classList.toggle('film-complete',complete);
  if(index>=0){
    const action=screenStation>=0?'Stop':complete?'Replay':'Play';
    inspect.setAttribute('aria-label',action+' '+stations[index][0]+' film'+(complete?' · Finished':''));
  }
}
screenVideo.addEventListener('ended',()=>{recordScreenFilm(screenStation);stopScreenPlayback();});
film.addEventListener('ended',()=>recordScreenFilm(displayedStation));
$('city-reflect').onclick=()=>{
  if(!detail.open||externalFilm.hidden)return;
  recordScreenFilm(displayedStation);
  $('city-reflect').hidden=true;
};
rolePrompt.onclick=()=>{
  if(atCheckpoint){
    const next=roleActivity.nextRole();
    const start=atCheckpoint.room;
    const current=checkpointFor(next)===atCheckpoint.point;
    roleActivity.openAt(current?next:start,{previewOnly:!current,roomFilms:roomStories[start].map(([index,connection])=>({
      title:stations[index][0],watched:roomFilms.has(index),required:requiredFilms[start].includes(index),description:sourceNotes(index)[1],connection
    }))});
    return;
  }

};
const roomNames=['01 · Observe','02 · Compare','03 · Make and test'];
function roomAt(x,z){
  const index=vertices.findIndex(points=>points.every((a,i)=>{
    const b=points[(i+1)%points.length];
    return (b.x-a.x)*(z-a.y)-(b.y-a.y)*(x-a.x)>=-.001;
  }));
  return index===-1?null:index;
}
function updateRoomGuide(available,start,required,watched){
  const guide=$('role-guide');
  guide.hidden=!available;
  if(!available)return;
  const room=roomAt(camera.position.x,camera.position.z);
  const missionRoom=start/2;
  const nextFilm=required.find(bay=>!roomFilms.has(bay));
  const location=$('guide-location'),next=$('guide-next');
  const [number,heading]=room===null?['','Apiary entrance']:roomNames[room].split(' · ');
  const badge=$('guide-room-number');
  if(badge.textContent!==number)badge.textContent=number;
  badge.hidden=room===null;
  if(location.textContent!==heading)location.textContent=heading;
  let direction;
  if(roleActivity.completedMissions()===6){
    direction='Missions complete · Visit the reading table beside Film 10.';
  }else if(room!==missionRoom){
    direction=`Next missions ${start+1} and ${start+2} · Room ${roomNames[missionRoom]}`;
  }else if(nextFilm!==undefined){
    direction=`${watched}/${required.length} films · Next: ${stations[nextFilm][0]}`;
  }else{
    const destination=start===4?'marker beside Film 10':'corridor floor marker';
    const invitation=['Choose what residents need','Test a resident’s route','Try the block as a resident'][missionRoom];
    direction=`✓ ${watched}/${required.length} films · ${invitation} at the ${destination}.`;
  }
  if(next.textContent!==direction)next.textContent=direction;
}
function updateRoleStop(){
  const next=roleActivity.nextRole();
  const start=roomStart(next);
  const checkpoints=[
    {room:0,point:firstTurn},{room:2,point:secondTurn},{room:4,point:finalCheckpoint}
  ];
  const available=!detail.open&&!archive.open&&!workshop.open&&!frontReturn&&plan.hidden;
  stairNear=available&&!stairText.open&&screenStation<0&&Math.hypot(camera.position.x-courtX,camera.position.z-courtZ)<2.55;
  stairControls.hidden=!stairNear;
  houseNear=available&&!houseText.open&&screenStation<0&&Math.hypot(camera.position.x-houseCenter.x,camera.position.z-houseCenter.y)<2.15;
  houseControls.hidden=!houseNear;
  tableButton.hidden=!available||Math.hypot(camera.position.x-readingApproach.x,camera.position.z-readingApproach.y)>1.15;
  atCheckpoint=available?(checkpoints.find(({point})=>
    Math.hypot(camera.position.x-point.x,camera.position.z-point.y)<2.65)??null):null;
  roleStops.forEach(role=>{role.marker.visible=false;});
  firstCue.visible=requiredFilms[0].every(i=>roomFilms.has(i))&&roleActivity.completedMissions()<2;
  lightCheckpointSculptures(roleActivity.completedMissions());
  const required=requiredFilms[start];
  const watched=required.filter(bay=>roomFilms.has(bay)).length;
  const showFloorMark=Boolean(atCheckpoint)&&screenStation<0;
  rolePrompt.hidden=!showFloorMark;
  const checkpointComplete=showFloorMark&&roleActivity.completedMissions()>=atCheckpoint.room+2;
  rolePrompt.classList.toggle('checkpoint-complete',checkpointComplete);
  rolePrompt.classList.toggle('floor-checkpoint',false);
  if(showFloorMark){
    camera.updateMatrixWorld();
    const point=atCheckpoint.point;
    const target=new THREE.Vector3(point.x,.025,point.y).project(camera);
    const inView=Math.abs(target.x)<.96&&Math.abs(target.y)<.94&&target.z>=-1&&target.z<=1;
    rolePrompt.classList.toggle('floor-checkpoint',inView);
    if(inView){
      rolePrompt.style.left=(target.x*.5+.5)*innerWidth+'px';
      rolePrompt.style.top=(.5-target.y*.5)*innerHeight+'px';
    }else{
      rolePrompt.style.removeProperty('left');
      rolePrompt.style.removeProperty('top');
    }
    const checkpointLabel=checkpointComplete?'Room checkpoint complete':'Open room checkpoint';
    rolePrompt.title=checkpointLabel;
    rolePrompt.setAttribute('aria-label',checkpointLabel);
  }else{
    rolePrompt.style.removeProperty('left');
    rolePrompt.style.removeProperty('top');
    rolePrompt.removeAttribute('aria-label');
    rolePrompt.removeAttribute('title');
  }
  updateRoomGuide(available,start,required,watched);
}
box(0,-.21,0,34,.42,40,stone);
const ceiling=new THREE.MeshBasicMaterial({color:0x171513});
basicColors.set(ceiling,'#171513');
box(0,8.4,0,34,.4,40,ceiling);
const smokedFinish=texture(512,64,(ctx,w,h)=>{
  ctx.fillStyle='#221e1a';
  ctx.fillRect(0,0,w,h);
  for(const x of [.15,.47,.81]){
    const reflection=ctx.createRadialGradient(w*x,h*.55,0,w*x,h*.55,h*.82);
    reflection.addColorStop(0,'#ad7b4d82');
    reflection.addColorStop(1,'#ad7b4d00');
    ctx.fillStyle=reflection;
    ctx.fillRect(0,0,w,h);
  }
});
const smokedGlass=new THREE.MeshPhysicalMaterial({
  color:0xe7cdb6,map:smokedFinish,roughness:.50,clearcoat:.36,clearcoatRoughness:.50
});
basicColors.set(smokedGlass,'#3b3027');
// Bring the smoked-glass soffit down to the honeycomb wall head.
for(const {a,b,shared} of edges.values()){
  if(!shared)segment(a,b,height+.19,.075,.86,smokedGlass);
}
for(const side of [-1,1]){
  box(0,8.03,side*17.85,31.0,.07,1.34,smokedGlass);
  box(side*15.0,8.03,0,1.34,.07,34.35,smokedGlass);
  box(0,7.985,side*17.10,29.8,.045,.075,ceiling);
  box(side*14.25,7.985,0,.075,.045,34.25,ceiling);
}

const glaze=new THREE.MeshBasicMaterial({color:0xb18d68,side:THREE.DoubleSide,
  transparent:true,opacity:.105,depthWrite:false,toneMapped:false});
glaze.onBeforeCompile=shader=>{
  const varyings='varying vec3 glassNormal; varying vec3 glassView;\n';
  shader.vertexShader=varyings+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n glassNormal=normalize(normalMatrix*normal); glassView=-mvPosition.xyz;');
  shader.fragmentShader=varyings+shader.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a *= .04 + .96 * pow(1.0 - abs(dot(normalize(glassNormal), normalize(glassView))), 3.5);\n #include <opaque_fragment>');
};
const glassCorners=[[-15.68,-18.68],[15.68,-18.68],[15.68,18.68],[-15.68,18.68]];
glassCorners.forEach(([x,z],index)=>{
  const [endX,endZ]=glassCorners[(index+1)%glassCorners.length];
  const span=Math.hypot(endX-x,endZ-z);
  const angle=-Math.atan2(endZ-z,endX-x);
  const window=new THREE.Mesh(new THREE.PlaneGeometry(span,8.08),glaze);
  window.position.set((x+endX)/2,4.04,(z+endZ)/2);
  window.rotation.y=angle;
  window.renderOrder=4;
  scene.add(window);
  for(let divider=1;divider<6;divider++){
    const fraction=divider/6;
    box(THREE.MathUtils.lerp(x,endX,fraction),4.02,THREE.MathUtils.lerp(z,endZ,fraction),.038,8.04,.038,amberGlass);
  }
});

const gardenGround=material(0x151710,.94);
basicColors.set(gardenGround,'#13150f');
box(0,-.51,0,110,.13,110,gardenGround);
const gardenArt=new Image();
const gardenMap=new THREE.Texture(gardenArt);
gardenMap.colorSpace=THREE.SRGBColorSpace;
gardenArt.addEventListener('load',()=>{gardenMap.needsUpdate=true;},{once:true});
gardenArt.src=new URL('./media/apiary-zen-0.webp',import.meta.url).href;
const gardenMaterial=new THREE.MeshBasicMaterial({map:gardenMap,side:THREE.DoubleSide,toneMapped:false});
const gardenHeight=14.5,gardenBase=-gardenHeight*.36;
const gardenWalls=[];
const gardenPositions=[],gardenUVs=[];
const halfWidth=20.8,halfDepth=23.8,cornerRadius=6.2;
// Start each section at a wall midpoint, so the curved corner is inside one image.
for(let side=0;side<4;side++){
  const angle=side*Math.PI/2;
  const normal=new THREE.Vector2(Math.cos(angle),Math.sin(angle));
  const along=new THREE.Vector2(-normal.y,normal.x);
  const normalExtent=side%2?halfDepth:halfWidth;
  const alongExtent=side%2?halfWidth:halfDepth;
  const start=normal.clone().multiplyScalar(normalExtent);
  const center=normal.clone().multiplyScalar(normalExtent-cornerRadius)
    .addScaledVector(along,alongExtent-cornerRadius);
  const path=[start];
  for(let step=0;step<=12;step++){
    const arc=step*Math.PI/24;
    path.push(center.clone().addScaledVector(normal,cornerRadius*Math.cos(arc))
      .addScaledVector(along,cornerRadius*Math.sin(arc)));
  }
  path.push(along.clone().multiplyScalar(alongExtent));
  const distances=[0];
  for(let i=1;i<path.length;i++)distances.push(distances.at(-1)+path[i].distanceTo(path[i-1]));
  const total=distances.at(-1);
  const uAt=i=>side%2?1-distances[i]/total:distances[i]/total;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],u0=uAt(i-1),u1=uAt(i);
    for(const [point,y,u,vertical] of [
      [a,gardenBase,u0,0],[b,gardenBase,u1,0],[b,gardenBase+gardenHeight,u1,1],
      [a,gardenBase,u0,0],[b,gardenBase+gardenHeight,u1,1],[a,gardenBase+gardenHeight,u0,1]
    ]){
      gardenPositions.push(point.x,y,point.y);
      gardenUVs.push(u,vertical);
    }
    gardenWalls.push({a,b,u0,u1});
  }
}
const gardenGeometry=new THREE.BufferGeometry();
gardenGeometry.setAttribute('position',new THREE.Float32BufferAttribute(gardenPositions,3));
gardenGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(gardenUVs,2));
scene.add(new THREE.Mesh(gardenGeometry,gardenMaterial));
const glassTones=[
  [0x17181b,'#17181b'],[0x141518,'#141518']
];
const floorGlass=glassTones.map(([color,softwareColor])=>{
  const material=new THREE.MeshPhysicalMaterial({
    color,roughness:.48,metalness:.16,clearcoat:.43,clearcoatRoughness:.52
  });
  basicColors.set(material,softwareColor);
  return material;
});
for(let column=0;column<8;column++){
  for(let row=0;row<10;row++){
    const x=-14.7+column*4.2,z=-18.9+row*4.2;
    box(x,finishedFloor/2,z,4.185,finishedFloor,4.185,floorGlass[(column+row)%2]);
  }
}
// A single spill of warm light leads from the glass threshold toward the exhibit.
const litBay=bays[0];
const exhibitLight=litBay.picture.clone().addScaledVector(litBay.inward,1.5);
const lightPools=[
  {x:-4.38,z:8.6,width:1.95,length:4.6,y:.008,level:.22,tint:0xe5edf9},
  {x:exhibitLight.x,z:exhibitLight.y,width:3.1,length:2.5,y:.009,level:.42,tint:0xffd39e}
];
for(const [x,z] of cells){
  lightPools.push({x:x-2.0,z:z-.5,width:1.95,length:5.4,y:.009,level:.26,tint:0xe5edf9});
}
const poolTexture=texture(256,256,(ctx,w,h)=>{
  const halo=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
  halo.addColorStop(0,'#ffffff90');halo.addColorStop(.25,'#ffffff70');
  halo.addColorStop(.63,'#ffffff30');halo.addColorStop(1,'#ffffff00');
  ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
});
for(const light of lightPools){
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(light.width,light.length),
    new THREE.MeshBasicMaterial({map:poolTexture,color:light.tint,transparent:true,opacity:light.level,depthWrite:false}));
  pool.rotation.x=-Math.PI/2;
  pool.position.set(light.x,light.y,light.z);
  scene.add(pool);
}
const key=new THREE.SpotLight(0xffeed8,210,12,.33,.8,2);
key.position.set(exhibitLight.x,5.9,exhibitLight.y+.75);
key.target.position.set(litBay.picture.x,1.85,litBay.picture.y);
scene.add(key,key.target);
scene.add(new THREE.HemisphereLight(0xf4eee6,0x3d3530,.37));
for(const [x,z] of cells){
  const light=new THREE.PointLight(0xffe6c9,z===root?15:35,10,2);
  light.position.set(x+2.3,2.65,z-1.7);scene.add(light);
}

let renderer, canvas, software;
try {
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'default'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.28;
  canvas=renderer.domElement;
} catch {
  canvas=document.createElement('canvas');
  software=canvas.getContext('2d');
}
canvas.className='scene';canvas.tabIndex=0;
canvas.setAttribute('aria-label','Synthetic Apiary walkthrough. Use WASD or arrows and drag to look.');
document.body.prepend(canvas);
const keys=new Set();
function setText(open, index=active){
  if(open && index<0)return;
  if(open&&!plan.hidden){plan.hidden=true;$('plan-toggle').setAttribute('aria-expanded','false');}
  if(open){
    const [file,caption]=stationPhoto(index);
    $('text-number').textContent='Film';
    $('text-title').textContent=stations[index][0];
    writeStationText(index,['text-lead','text-copy','text-question']);
    $('text-scroll').scrollTop=0;
    $('text-source').href=media[index][2];
    setArrows('text',index);
    $('text-photo').src=photoPath(file);
    $('text-photo').alt=caption;
    $('text-credit').textContent=caption+([2,7,9].includes(filmOrder[index])?'':' · Neri Oxman and the Mediated Matter Group');
  }
  exhibitText.hidden=!open;
  $('read').setAttribute('aria-expanded',String(open));
  if(frontReturn)frameFront();
}
function faceStation(index,distance,height){
  const {picture,inward}=bays[index];
  camera.position.set(picture.x+inward.x*distance,height,picture.y+inward.y*distance);
  camera.rotation.set(0,Math.atan2(inward.x,inward.y),0,'YXZ');
}
function exitFront(){
  if(!frontReturn)return;
  camera.position.copy(frontReturn.position);
  camera.rotation.copy(frontReturn.rotation);
  frontReturn=null;
  camera.clearViewOffset();
  $('front').setAttribute('aria-pressed','false');
  $('exit-front').hidden=true;
  canvas.focus();
}
function frameFront(){
  const width=innerWidth,height=Math.max(innerHeight,1);
  const readerOpen=!exhibitText.hidden;
  const beside=readerOpen&&width>800;
  const availableWidth=beside?exhibitText.getBoundingClientRect().left-24:width;
  const availableHeight=readerOpen&&!beside?exhibitText.getBoundingClientRect().top-16:height;
  const horizontalOffset=(width-availableWidth)/2;
  const verticalOffset=(availableHeight-height)/2;
  if(readerOpen)camera.setViewOffset(width,height,horizontalOffset,verticalOffset,width,height);
  else camera.clearViewOffset();
  const distance=Math.max(2.75,2.65*height/Math.max(availableWidth,1),2.75*height/Math.max(availableHeight,1));
  faceStation(frontReturn.index,distance,1.87);
}
function toggleFront(){
  if(frontReturn){exitFront();return;}
  if(active<0)return;
  frontReturn={index:active,position:camera.position.clone(),rotation:camera.rotation.clone()};
  keys.clear();
  frameFront();
  $('front').setAttribute('aria-pressed','true');
  $('exit-front').hidden=false;
}
const start=()=>{
  stopScreenPlayback();
  exitFront();
  setText(false);
  keys.clear();
  camera.position.set(entrance.x,1.68,entrance.z);
  camera.rotation.set(.04,0,0,'YXZ');
};
start();
$('read').onclick=()=>setText(exhibitText.hidden);
$('close-text').onclick=()=>{setText(false);$('read').focus();};
$('front').onclick=toggleFront;
$('exit-front').onclick=exitFront;
function recenter(){
  const index=screenStation>=0?screenStation:nearbyStation();
  if(frontReturn)exitFront();
  camera.rotation.x=0;
  if(index>=0){
    const {picture}=bays[index];
    camera.rotation.y=Math.atan2(camera.position.x-picture.x,camera.position.z-picture.y);
    camera.rotation.x=Math.atan2(1.87-camera.position.y,Math.hypot(camera.position.x-picture.x,camera.position.z-picture.y));
  }
  canvas.focus();
}
$('reset-view').onclick=recenter;
const map=$('plan-map'),mapContext=map.getContext('2d');
function drawPlan(){
  const ctx=mapContext,project=(x,z)=>[map.width/2+x*10,map.height*.52+z*8.2];
  ctx.fillStyle='#1e1e1e';ctx.fillRect(0,0,map.width,map.height);
  ctx.strokeStyle='#a3a3a3';ctx.lineWidth=2;
  for(const [a,b] of barriers){
    ctx.beginPath();ctx.moveTo(...project(a.x,a.y));ctx.lineTo(...project(b.x,b.y));ctx.stroke();
  }
  ctx.font='12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  bays.forEach(({picture,inward},i)=>{
    const [x,y]=project(picture.x+inward.x,picture.y+inward.y);
    ctx.fillStyle='#dddddd';ctx.fillText(i+1,x,y);
  });
  const nextRole=roleActivity.nextRole();
  const reach=checkpointFor(nextRole);
  const [roleX,roleY]=project(reach.x,reach.y);
  ctx.strokeStyle='#de792e';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(roleX,roleY,7,0,Math.PI*2);ctx.stroke();
  const [x,y]=project(camera.position.x,camera.position.z);
  ctx.fillStyle='#fefefe';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
}
$('plan-toggle').onclick=()=>{
  plan.hidden=!plan.hidden;
  $('plan-toggle').setAttribute('aria-expanded',String(!plan.hidden));
  if(!plan.hidden){
    setText(false);
    plan.scrollTop=0;
    $('close-plan').focus();
  }
};
$('close-plan').onclick=()=>{$('plan-toggle').click();$('plan-toggle').focus();};
stations.forEach(([name],index)=>{
  const row=document.createElement('li'),button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{
    exitFront();
    setText(false);
    faceStation(index,2.05,1.68);
    camera.rotation.x=.14;
    plan.hidden=true;
    $('plan-toggle').setAttribute('aria-expanded','false');
    canvas.focus();
  };
  row.append(button);
  $('plan-list').append(row);
});

function resize(){
  camera.aspect=innerWidth/Math.max(innerHeight,1);
  camera.updateProjectionMatrix();
  if(renderer)renderer.setSize(innerWidth,innerHeight);
  else {
    const scale=Math.min(devicePixelRatio,1.5);
    canvas.style.width=innerWidth+'px';
    canvas.style.height=innerHeight+'px';
    canvas.width=Math.round(innerWidth*scale);
    canvas.height=Math.round(innerHeight*scale);
  }
}
addEventListener('resize',resize);resize();
function fitGalleryPanels(){
  const top=document.querySelector('body > header').getBoundingClientRect().bottom;
  const controls=actions.hidden?innerHeight-62:actions.getBoundingClientRect().top;
  document.body.style.setProperty('--gallery-top',Math.ceil(top+12)+'px');
  document.body.style.setProperty('--gallery-bottom',Math.ceil(innerHeight-controls+12)+'px');
  if(frontReturn)frameFront();
}
const panelLayout=new ResizeObserver(fitGalleryPanels);
for(const element of [document.querySelector('body > header'),actions])panelLayout.observe(element);
addEventListener('resize',fitGalleryPanels);
fitGalleryPanels();
status.hidden=true;
$('hint').hidden=false;
$('touch').hidden=false;

function allowed(x,z){
  if(Math.abs(x)>=15.25||Math.abs(z)>=18.25)return false;
  return barriers.every(([a,b])=>{
    const dx=b.x-a.x,dz=b.y-a.y;
    const t=THREE.MathUtils.clamp(((x-a.x)*dx+(z-a.y)*dz)/(dx*dx+dz*dz),0,1);
    return Math.hypot(x-a.x-t*dx,z-a.y-t*dz)>.27;
  });
}
function move(dx,dz){
  const x=camera.position.x, z=camera.position.z;
  if(allowed(x+dx,z))camera.position.x+=dx;
  if(allowed(camera.position.x,z+dz))camera.position.z+=dz;
}
const directions=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const movement=[...directions,'ShiftLeft','ShiftRight'];
function leaveExhibitToWalk(){
  if(detail.open)detail.close();
  exitFront();
  canvas.focus();
}
addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||archive.open||workshop.open)return;
  if(event.target.closest?.('input,textarea,select,[contenteditable]'))return;
  const browserPlayerControl=(event.target===film||event.target===screenVideo)&&event.code.startsWith('Arrow');
  if(stairText.open||houseText.open)return;
  if(houseNear&&event.code==='KeyT'&&!event.repeat){event.preventDefault();$('house-read').click();return;}
  if(stairNear&&event.code==='KeyT'&&!event.repeat){event.preventDefault();$('stair-read').click();return;}
  if(detail.open&&event.code==='KeyT'&&!event.repeat){
    event.preventDefault();
    if(!$('film-menu').hidden)$('film-text').click();
    return;
  }
  if(!browserPlayerControl&&(event.code==='ArrowLeft'||event.code==='ArrowRight')&&(detail.open||frontReturn||!exhibitText.hidden)){
    event.preventDefault();
    if(!event.repeat)stepStation(event.code==='ArrowLeft'?-1:1);
    return;
  }
  if(directions.includes(event.code)&&(detail.open||frontReturn)&&!browserPlayerControl){
    event.preventDefault();
    leaveExhibitToWalk();
    keys.add(event.code);
    return;
  }
  if(detail.open||browserPlayerControl)return;
  if(event.code==='Escape'){
    if(screenStation>=0)stopScreenPlayback();
    else if(!exhibitText.hidden)setText(false);
    else if(frontReturn)exitFront();
    else if(!plan.hidden)$('plan-toggle').click();
    return;
  }
  if(!event.repeat){
    if(event.code==='KeyE')playNearby();
    if(event.code==='KeyT')setText(exhibitText.hidden);
    if(event.code==='KeyF')toggleFront();
    if(event.code==='KeyR')recenter();
  }
  if(!frontReturn&&!event.target.closest?.('button,a')&&movement.includes(event.code)){
    event.preventDefault();
    keys.add(event.code);
  }
});
addEventListener('keyup',event=>keys.delete(event.code));
addEventListener('blur',()=>keys.clear());
function focusWalk(){if(!detail.open&&!archive.open)canvas.focus();}
detail.addEventListener('close',focusWalk);
archive.onClose(focusWalk);
const readingPage=new URLSearchParams(location.search).get('book');
if(['0','1','2'].includes(readingPage)){
  archive.show('apiary',{page:Number(readingPage),stations,watch:index=>showStation(index,'film')});
}
canvas.onpointerdown=event=>{canvas.focus();canvas.setPointerCapture(event.pointerId);};
canvas.onpointermove=event=>{
  if(frontReturn||!canvas.hasPointerCapture(event.pointerId))return;
  camera.rotation.y-=event.movementX*.004;
  camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-event.movementY*.003,-1.1,1.1);
};
document.querySelectorAll('[data-key]').forEach(button=>{
  const key=button.dataset.key;
  button.onpointerdown=event=>{button.setPointerCapture(event.pointerId);if(frontReturn)leaveExhibitToWalk();keys.add(key);};
  button.onlostpointercapture=()=>keys.delete(key);
  button.onpointerup=()=>keys.delete(key);
});

const faces = [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
function softwareFrame(){
  camera.updateMatrixWorld();
  const w=canvas.width,h=canvas.height;
  software.fillStyle='#060605';software.fillRect(0,0,w,h);
  const fragments=[];
  function emit(points,color,art,opacity=1,layer=4,mirrored=false,crop){
    const projected=points.map(point=>point.applyMatrix4(camera.matrixWorldInverse));
    if(projected.every(point=>point.z>=-.09))return;
    const clipped=[];
    for(let i=0;i<projected.length;i++){
      const a=projected[i],b=projected[(i+1)%projected.length];
      if(a.z<-.09)clipped.push(a);
      if((a.z<-.09)!==(b.z<-.09))clipped.push(a.clone().lerp(b,(-.09-a.z)/(b.z-a.z)));
    }
    if(clipped.length<3)return;
    const coords=clipped.map(point=>{
      const projectedPoint=point.clone().applyMatrix4(camera.projectionMatrix);
      return [(projectedPoint.x*.5+.5)*w,(.5-projectedPoint.y*.5)*h];
    });
    fragments.push({coords,color,art,opacity,layer,mirrored,crop,depth:clipped.reduce((sum,p)=>sum+p.z,0)/clipped.length});
  }
  for(const {a,b,u0,u1} of gardenWalls){
    const image=gardenArt.complete&&gardenArt.naturalWidth?gardenArt:undefined;
    emit([new THREE.Vector3(a.x,gardenBase,a.y),new THREE.Vector3(b.x,gardenBase,b.y),
      new THREE.Vector3(b.x,gardenBase+gardenHeight,b.y),new THREE.Vector3(a.x,gardenBase+gardenHeight,a.y)],
      '#060605',image,1,-1,u0>u1,[Math.min(u0,u1),Math.abs(u1-u0)]);
  }
  for(const mesh of boxes){
    if(!mesh.visible)continue;
    mesh.updateMatrix();
    const mat=mesh.material;
    const floorLayer=mat===gardenGround?-2:mat===stone?0:floorGlass.includes(mat)?1:mat===sillStone?2:4;
    const v=Array.from({length:8},(_,i)=>{
      const front=i&1,top=i&2;
      const y=top?.5:mesh===canopy&&front?.34:-.5;
      return new THREE.Vector3(i&4?.5:-.5,y,front?.5:-.5).applyMatrix4(mesh.matrix);
    });
    for(const face of faces){
      const a=v[face[0]], b=v[face[1]], c=v[face[2]];
      const normal=b.clone().sub(a).cross(c.clone().sub(a));
      if(normal.dot(camera.position.clone().sub(a))<=0)continue;
      emit(face.map(i=>v[i].clone()),basicColors.get(mesh.material),undefined,mesh.material.opacity,floorLayer);
    }
  }
  for(const lightPool of lightPools)for(let ring=24;ring>=1;ring--){
    const scale=ring/24;
    const points=Array.from({length:32},(_,index)=>{
      const angle=index*Math.PI/16;
      return new THREE.Vector3(
        lightPool.x+Math.cos(angle)*lightPool.width*.5*scale,
        lightPool.y,
        lightPool.z+Math.sin(angle)*lightPool.length*.5*scale
      );
    });
    emit(points,'#'+lightPool.tint.toString(16),undefined,.075*lightPool.level*(1-scale*.8),2+(1-scale)*.5);
  }
  if(camera.position.z>plaque.z){
    const {x,y,z,width,height}=plaque;
    emit([[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>
      new THREE.Vector3(x+dx*width/2,y+dy*height/2,z)),'transparent',plaqueTexture.image);
  }
  for(const bay of bays){
    const {picture,inward,tangent}=bay;
    if((camera.position.x-picture.x)*inward.x+(camera.position.z-picture.y)*inward.y<0)continue;
    const corners=[[-1.36,1.075],[1.36,1.075],[1.36,2.665],[-1.36,2.665]];
    const art=bay===waxBay&&waxBay.screen.material.map===waxTexture?waxLoop:bay.photo.complete&&bay.photo.naturalWidth?bay.photo:undefined;
    emit(corners.map(([offset,y])=>new THREE.Vector3(picture.x+tangent.x*offset,y,picture.y+tangent.y*offset)),'#272727',art);
  }
  for(const {label,labelPoint,inward,tangent,labelWidth,labelHeight,labelY,labelTexture} of bays){
    if(!label.visible)continue;
    if((camera.position.x-labelPoint.x)*inward.x+(camera.position.z-labelPoint.y)*inward.y<0)continue;
    emit([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>
      new THREE.Vector3(labelPoint.x+tangent.x*x*labelWidth/2,labelY+y*labelHeight/2,
        labelPoint.y+tangent.y*x*labelWidth/2)),'transparent',labelTexture.image,label.material.opacity);
  }
  for(const {coords,color,art,opacity,mirrored,crop} of fragments.sort((a,b)=>a.layer-b.layer||a.depth-b.depth)){
    software.beginPath();coords.forEach(([x,y],i)=>i?software.lineTo(x,y):software.moveTo(x,y));software.closePath();
    const top=Math.min(...coords.map(p=>p[1]));
    const bottom=Math.max(...coords.map(p=>p[1]));
    let fill=color;
    const isPaper=paperTones.includes(color)||['#cfc7b6','#e0dbcd','#f1e7d7'].includes(color);
    if(bottom-top>1 && (isPaper||color==='#21140d')){
      const xs=coords.map(([x])=>x), left=Math.min(...xs), right=Math.max(...xs);
      const acrossGlass=color==='#21140d'&&bottom-top>right-left&&right-left>1;
      const keyPaper=color==='#f1e7d7'&&right-left>1;
      const gradient=acrossGlass?software.createLinearGradient(left,0,right,0):
        keyPaper?software.createLinearGradient(left,top,right,top+(bottom-top)*.26):
        software.createLinearGradient(0,top,0,bottom);
      if(keyPaper){
        gradient.addColorStop(0,'#fdf3df');
        gradient.addColorStop(.29,'#e4d5be');
        gradient.addColorStop(.64,'#807264');
        gradient.addColorStop(1,'#51463d');
      }else if(isPaper){
        const shadowPaper=color==='#cfc7b6'||color==='#e0dbcd';
        gradient.addColorStop(0,shadowPaper?'#faf5e7':'#fff8e9');
        gradient.addColorStop(.25,shadowPaper?'#e9e2d2':'#f6ecdc');
        gradient.addColorStop(.58,color);
        gradient.addColorStop(1,shadowPaper?'#afa697':'#a28d77');
      }else if(color==='#21140d'){
        gradient.addColorStop(0,'#181109');
        gradient.addColorStop(.29,'#21140d');
        gradient.addColorStop(.52,'#ab5020');
        gradient.addColorStop(.59,'#de792e');
        gradient.addColorStop(.77,'#692f17');
        gradient.addColorStop(1,'#181109');
      }else{
        gradient.addColorStop(0,'#eeeeee');
        gradient.addColorStop(1,'#d6d6d6');
      }
      fill=gradient;
    }
    software.globalAlpha=opacity;
    software.fillStyle=fill;software.fill();
    software.globalAlpha=1;
    if(art){
      const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
      software.save();software.clip();software.globalAlpha=opacity;
      const width=Math.max(.1,Math.max(...xs)-x),height=Math.max(.1,Math.max(...ys)-y);
      if(mirrored){software.translate(x+width,y);software.scale(-1,1);}
      const destination=[mirrored?0:x,mirrored?0:y,width,height];
      if(crop){
        const [left,span]=crop;
        software.drawImage(art,left*art.naturalWidth,0,span*art.naturalWidth,art.naturalHeight,...destination);
      }else software.drawImage(art,...destination);
      software.restore();
    }
  }
}
const screenPoint=new THREE.Vector3();
function screenProjection(index){
  const {picture,tangent,inward}=bays[index];
  camera.updateMatrixWorld();
  const side=tangent.x*inward.y-tangent.y*inward.x>0?1:-1;
  const vertices=[[-1.355,2.665],[1.355,2.665],[1.355,1.075],[-1.355,1.075]];
  const screen=[];
  for(const [offset,y] of vertices){
    screenPoint.set(picture.x+tangent.x*offset*side,y,picture.y+tangent.y*offset*side);
    screenPoint.applyMatrix4(camera.matrixWorldInverse);
    if(screenPoint.z>-.15)return null;
    screenPoint.applyMatrix4(camera.projectionMatrix);
    screen.push([(screenPoint.x*.5+.5)*innerWidth,(.5-screenPoint.y*.5)*innerHeight]);
  }
  const xs=screen.map(([x])=>x),ys=screen.map(([,y])=>y);
  if(Math.max(...xs)<0||Math.min(...xs)>innerWidth||Math.max(...ys)<0||Math.min(...ys)>innerHeight)return null;
  return screen;
}
function nearbyStation(){
  if(frontReturn)return frontReturn.index;
  camera.updateMatrixWorld();
  let score=Infinity,index=-1;
  bays.forEach((bay,i)=>{
    const x=camera.position.x-bay.picture.x,z=camera.position.z-bay.picture.y;
    const distance=Math.hypot(x,z);
    if(distance>4.5||x*bay.inward.x+z*bay.inward.y<=.15)return;
    screenPoint.set(bay.picture.x,1.87,bay.picture.y).applyMatrix4(camera.matrixWorldInverse);
    if(screenPoint.z>=-.15)return;
    screenPoint.applyMatrix4(camera.projectionMatrix);
    if(Math.abs(screenPoint.x)>1.1||Math.abs(screenPoint.y)>1.1)return;
    const rank=Math.hypot(screenPoint.x,screenPoint.y)*3+distance*.25;
    if(rank<score){score=rank;index=i;}
  });
  return index;
}
function updateScreenPlayback(){
  if(screenStation<0)return;
  const {picture}=bays[screenStation];
  if(Math.hypot(camera.position.x-picture.x,camera.position.z-picture.y)>4.5){
    stopScreenPlayback();
    return;
  }
  const quad=screenProjection(screenStation);
  screenPlayback.hidden=!quad||archive.open||detail.open||!plan.hidden;
  if(screenPlayback.hidden)return;
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=quad;
  const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2;
  const sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,det=dx1*dy2-dx2*dy1;
  if(Math.abs(det)<.01){screenPlayback.hidden=true;return;}
  const g=(sx*dy2-dx2*sy)/det,h=(dx1*sy-sx*dy1)/det;
  const matrix=[(x1-x0+g*x1)/320,(y1-y0+g*y1)/320,0,g/320,
    (x3-x0+h*x3)/188,(y3-y0+h*y3)/188,0,h/188,0,0,1,0,x0,y0,0,1];
  screenPlayback.style.transform='matrix3d('+matrix.join(',')+')';
}
let previous;
function frame(now){
  const dt=Math.min(.05,(now-(previous??now))/1000);previous=now;
  if(!detail.open&&!archive.open&&!workshop.open&&!stairText.open&&!houseText.open&&!frontReturn){
    const pressed=(...codes)=>Number(codes.some(code=>keys.has(code)));
    const speed=dt*(pressed('ShiftLeft','ShiftRight')?6:3.6);
    const forward=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const side=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    const yaw=camera.rotation.y;
    move(speed*(side*Math.cos(yaw)-forward*Math.sin(yaw)),speed*(-forward*Math.cos(yaw)-side*Math.sin(yaw)));
  }else keys.clear();
  const index=nearbyStation();
  if(screenStation>=0&&index>=0&&screenStation!==index)stopScreenPlayback();
  if(index!==active){
    active=index;actions.hidden=index<0;
    if(!exhibitText.hidden)setText(index>=0,index);
    if(index>=0){
      updateFilmControl();
      $('origin').href=media[index][2];
    }
  }
  composeOpening();
  updateDoor();
  updateRoleStop();
  updateStairSculpture(now);
  updateHouse(now);
  updateBookLight(now);
  updateScreenPlayback();
  if(!plan.hidden)drawPlan();
  if(renderer)renderer.render(scene,camera);
  else if(software)softwareFrame();
  requestAnimationFrame(frame);
}
canvas.focus();
const arrivalQuery=new URLSearchParams(location.search);
const stationLink=Number(arrivalQuery.get('station'))-1;
if(Number.isInteger(stationLink)&&stationLink>=0&&stationLink<stations.length){
  faceStation(stationLink,2.05,1.68);
  showStation(stationLink,'film');
}else if(arrivalQuery.get('view')==='first-film'){
  faceStation(0,2.5,1.72);
  camera.lookAt(waxBay.picture.x,2.2,waxBay.picture.y);
}else if(arrivalQuery.get('view')==='reading-table'){
  const eye=readingApproach.clone().addScaledVector(finalBay.inward,.90).addScaledVector(screenRight,.55);
  camera.position.set(eye.x,1.56,eye.y);
  camera.lookAt(readingTable.x,.78,readingTable.y);
}
if(renderer||software)requestAnimationFrame(frame);
else {status.textContent='The walkthrough could not start. Open the research book to explore the stations.';status.hidden=false;}
