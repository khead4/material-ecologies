const areas=[
  {name:'Drawing',x:98},
  {name:'Model base',x:318},
  {name:'Handoff tray',x:538},
];
const testLabels=['Ready piece','Destination','Fit check'];
const colors={edge:'#dda366',ink:'#e7eee9',grid:'#294047',paper:'#10262d'};

export function drawBlueprint(choices,step,placed=false,pattern="bench-grid"){
  const [observation,dependency,location,test,cue,revision]=choices;
  const destination=areas[location];
  const x=destination?.x??538;
  const flow=[['Measure','Cut'],['Cut','Assemble'],['Assemble','Check']][dependency];
  const focus=[[-43,0],[0,0],[43,0]][observation];
  return `<svg viewBox="0 0 640 310" role="img" aria-label="Top-down plan of the model-making bench">
    <defs><pattern id="${pattern}" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M16 0H0V16" fill="none" stroke="${colors.grid}"/>
    </pattern></defs>
    <rect width="640" height="310" rx="6" fill="${colors.paper}"/>
    <rect width="640" height="310" rx="6" fill="url(#${pattern})"/>
    <g fill="${colors.ink}" font-family="system-ui" font-size="14">
      <text x="25" y="30">SHARED MODEL-MAKING BENCH</text>
      <text x="615" y="30" text-anchor="end">PLAN</text>
      <rect x="24" y="49" width="592" height="195" rx="10" fill="#172e34" fill-opacity=".7" stroke="#a4b7b8"/>
      ${areas.map(({name,x},index)=>`<rect x="${x-61}" y="75" width="122" height="126" rx="3" fill="none" stroke="${location===index?colors.edge:'#5d757a'}"/>
        <text x="${x}" y="224" text-anchor="middle">${name}</text>`).join('')}
      <path d="M68 105h60v62H68z M76 116h44 M76 130h44 M76 144h32" fill="none" stroke="#a4b7b8"/>
      <path d="M287 110h62v62h-62z M287 141h62 M318 110v62" fill="none" stroke="#cadbd9" stroke-width="2"/>
      <rect x="312" y="135" width="33" height="9" rx="2" fill="${placed?colors.edge:'none'}" stroke="${colors.edge}" stroke-dasharray="${cue===1||placed?'none':'4 4'}"/>
      ${focus?`<circle cx="${318+focus[0]}" cy="${141+focus[1]}" r="15" fill="none" stroke="${colors.edge}" stroke-width="2"/>`:''}
      ${step>=2&&!placed?`<rect x="${x-21}" y="174" width="42" height="9" rx="2" fill="${colors.edge}"/>
        ${cue===0?`<text x="${x}" y="166" fill="${colors.edge}" text-anchor="middle" font-size="10">WEST SCREEN</text>`:''}
        ${cue===2?`<circle cx="${x+28}" cy="178" r="5" fill="#d4be85"/>`:''}`:''}
      ${flow?`<text x="34" y="272">${flow[0]}</text><path d="M115 267h65l-7-5m7 5-7 5" fill="none" stroke="${colors.edge}"/>
        <text x="193" y="272">${flow[1]}</text>`:''}
      ${test!==undefined?`<text x="605" y="272" text-anchor="end" fill="${colors.edge}">Check: ${testLabels[test]}</text>`:''}
      ${revision!==undefined?`<text x="34" y="295" fill="${colors.edge}">Revision: make ${testLabels[revision].toLowerCase()} visible</text>`:''}
    </g>
  </svg>`;
}

export function testHandoff(choices,action){
  const expected=choices[4]===2?2:choices[4]===1?1:0;
  const feedback=[
    'The label points to the west screen. Compare it with its outline before placing it.',
    'The shaped opening tells you where the piece goes. Try the fit.',
    'The ready marker tells you this piece was checked. Verify which opening it belongs in.',
  ];
  if(action!==expected)return {placed:false,text:'That step is possible, but the cue on this bench points to '+['the label.','the shaped opening.','the ready marker.'][expected]};
  return {placed:true,text:feedback[expected]};
}
