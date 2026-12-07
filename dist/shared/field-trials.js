const trials = [
  {
    name: 'Guide the silk', question: 'Can you guide the next threads toward the right opening?',
    story: 'In this model, the spinners favor the shaded side. The dots show where they start. The fine lines record where they travel.',
    action: 'Place the shade over one half of the frame.', choices: ['Shade the left half', 'Shade the right half'],
    predict: 'Where will more new threads collect?', predictions: ['Left half', 'Right half'],
    result: ['Six of eight paths turn left. The right opening stays relatively bare.', 'Six of eight paths turn right. Your shade helped the spinners fill the right opening.'],
    goal: 1, lesson: 'You chose where light could enter. The spinners’ routes determined where silk accumulated.'
  },
  {
    name: 'Bridge the gap', question: 'Can a spinner continue across the break in the frame?',
    story: 'The thread ends at the left tip. In this model a spinner can reach one grid interval. The two tips are two intervals apart.',
    action: 'Choose where to fit one extra support.', choices: ['Fit it beside the left tip', 'Fit it halfway across'],
    predict: 'Will the thread reach the far side?', predictions: ['It stops short', 'It crosses'],
    result: ['The extra support sits behind the tip. The two-interval gap remains open.', 'The new support splits the gap into two reachable spans. The thread reaches the far side.'],
    goal: 1, lesson: 'One small change to the scaffold opened a route the spinner could use.'
  },
  {
    name: 'Work in sequence', question: 'Can two makers complete a crossing together?',
    story: 'The carrier holds the thread on the left. The partner at the far tip can lower a hinged span. The carrier makes one trip each round.',
    action: 'Give one maker the first move. The other acts second.', choices: ['Send the carrier first', 'Lower the span first'],
    predict: 'Where will the carrier finish this round?', predictions: ['Near bank', 'Far bank'],
    result: ['The carrier reaches the gap while it is open and stops. The partner lowers the span after the trip.', 'The partner lowers the span before the trip. The carrier takes the thread across.'],
    goal: 1, lesson: 'Both makers did the same two jobs. Their timing changed what the second maker could accomplish.'
  }
];
const svgLine = (x,y,X,Y,color,width=2) => '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';
const dot = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const caption = (x,s) => '<text x="'+x+'" y="158" text-anchor="middle" fill="#ddd9c9" font-size="12" font-family="system-ui">'+s+'</text>';
function plate(i,choice,run) {
  const gold='#e6c990', pearl='#f6f1dc', jade='#86ae9d';
  let drawing='';
  if(i===0){
    if(choice!==null)drawing+='<rect x="'+(choice?200:20)+'" y="17" width="180" height="116" rx="4" fill="#537568" opacity=".52"/>';
    for(let j=0;j<8;j++){
      const x=169+j*9,y=36+j*11;
      drawing+=dot(x,y,3,gold);
      if(run){const right=j<6?!!choice:!choice, end=right?280+j*8:115-j*8;
        drawing+='<path d="M '+x+' '+y+' Q '+(right?246:145)+' '+(y-15)+' '+end+' '+(y+9)+'" fill="none" stroke="'+pearl+'" stroke-width="2"/>'+dot(end,y+9,3,pearl);}
    }
    drawing+=caption(104,'Left half')+caption(298,'Right half');
  }else{
    drawing+=svgLine(40,105,149,105,pearl,5)+svgLine(251,105,358,105,pearl,5);
    [98,149,200,251,302].forEach(x=>drawing+=svgLine(x,114,x,120,'#8c998f'));
    if(i===1){
      if(choice!==null)drawing+=dot(choice?200:98,105,6,jade);
      drawing+=svgLine(50,95,149,95,gold,2);
      if(run&&choice)drawing+='<path d="M149 95 Q173 111 200 98 Q225 113 251 95" stroke="'+gold+'" fill="none" stroke-width="2"/>';
      drawing+=dot(run&&choice?251:149,95,5,gold)+caption(105,'Near tip')+caption(296,'Far tip');
    }else{
      drawing+=svgLine(251,105,run?149:230,run?105:40,jade,5)+dot(251,105,6,jade);
      const finish=run?(choice?289:145):86;
      drawing+='<g class="carrier" style="--start:'+ (86-finish)+'px">'+dot(finish,94,8,gold)+'</g>'+dot(324,94,8,jade);
      if(run)drawing+=svgLine(57,98,choice?289:145,98,gold,2);
      drawing+=caption(96,'Carrier · thread')+caption(300,'Partner · span');
    }
  }
  return '<svg class="'+(run?'played':'ready')+'" aria-hidden="true" viewBox="0 0 400 172">'+drawing+'</svg>';
}
class FieldTrials extends HTMLElement {
  connectedCallback(){
    if(this.shadowRoot)return;
    this.attachShadow({mode:'open'});
    this.index=0;this.records=[{},{},{}];
    try{const saved=JSON.parse(sessionStorage.getItem('silk-field-trials-v1'));if(Array.isArray(saved)&&saved.length===3&&saved.every(r=>r&&typeof r==='object'))this.records=saved;}catch{}
    this.shadowRoot.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const s=this.records[this.index],key=b.dataset.key,n=Number(b.value);
      if(key==='tab')this.index=n;
      if(key==='choice'){s.choice=n;delete s.guess;delete s.run;}
      if(key==='guess'){s.guess=n;delete s.run;}
      if(key==='run')s.run=true;
      if(key==='reset')this.records[this.index]={};
      try{sessionStorage.setItem('silk-field-trials-v1',JSON.stringify(this.records))}catch{}
      this.render();
      const selector=key==='run'?'[role=status]':key==='reset'?'[data-key=choice]':'[data-key='+key+'][value="'+n+'"]';
      this.shadowRoot.querySelector(selector)?.focus({preventScroll:true});
    });
    this.render();
  }
  render(){
    const i=this.index,t=trials[i],s=this.records[i],choice=s.choice??null;
    const buttons=(key,labels,selected,disabled=false)=>labels.map((label,n)=>'<button data-key="'+key+'" value="'+n+'" aria-pressed="'+(n===selected)+'" '+(disabled?'disabled':'')+'>'+label+'</button>').join('');
    this.shadowRoot.innerHTML='<link rel="stylesheet" href="/shared/field-trials.css"><nav aria-label="Choose an experiment">'+buttons('tab',trials.map((q,j)=>q.name+(this.records[j].run&&this.records[j].choice===q.goal?' ✓':'')),i)+'</nav><section><div><h4>'+t.question+'</h4><p>'+t.story+'</p><figure>'+plate(i,choice,s.run)+'<figcaption>'+(s.run?'After your move':choice!==null?'Set up for your move':'Starting position')+'</figcaption></figure></div><div><fieldset><legend>1 · '+t.action+'</legend>'+buttons('choice',t.choices,choice)+'</fieldset><fieldset><legend>2 · '+t.predict+'</legend>'+buttons('guess',t.predictions,s.guess,choice===null)+'</fieldset><button class="run" data-key="run" '+(s.guess===undefined||s.run?'disabled':'')+'>Try the move →</button>'+(s.run?'<div role="status" tabindex="-1"><strong>'+(s.guess===choice?'Your prediction matched.':'A different outcome.')+'</strong><p>'+t.result[choice]+' '+t.lesson+'</p><button data-key="reset">Try another approach</button></div>':'')+'</div></section>';
  }
}
customElements.define('silk-field-trials',FieldTrials);
