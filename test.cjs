const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
new vm.Script(s);
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('function legal('),s.indexOf('function place('))+s.slice(s.indexOf('function impactValue('),s.indexOf('function strike('))+`
// [fewest moves, distinct color orders, distinct scores, high/low ratio]
const opening=[
 [0,1,1,1], [1,2,2,1.15], [1,5,5,1.15], [1,2,2,1.7], [1,8,5,1.5],
 [0,1,1,1], [1,3,3,2], [1,4,5,1.6], [2,4,4,1.35]
];
let previous=0;for(const L of originalBoards){
 console.log(L.name,L.land.size);
 if(L===originalBoards[bombChapter]||L===originalBoards[labChapter]||L===originalBoards[forgeChapter])previous=0;
 assert(L.land.size>previous);previous=L.land.size;
 const i=originalBoards.indexOf(L);
 level=L;index=i;size=L.side;
 for(let p=0;p<size*size;p++)assert.equal(legal(p),L.land.has(p));
 for(const c of L.land.values())assert(tiles[c]);
 if(i>=forgeChapter){
  const proofs=[
   [[13,9,22],[13,9,3]],
   [[15,30,10,39],[15,12,10,39]],
   [[17,20,11,52],[17,9,11,28]],
   [[11,10,12,54,22],[11,22,3,24,40]],
   [[21,28,72,77,80],[21,1,43,77,79]],
   [[24,44,12,91,69],[24,68,22,91,76]],
   [[37,44,62,111,26,33],[37,44,4,104,40,87]],
   [[41,53,57,120,122,124],[41,80,73,120,58,124]],
   [[46,54,51,43,44,48],[46,54,62,32,10,48]],
   [[70,62,216,45,208,39,201,69],[70,62,121,144,220,39,247,199]]
  ];
  const scores=new Set();
  for(const cells of proofs[i-forgeChapter]){
   assert(cells.every(p=>L.land.has(p)));
   assert(L.fixed.every(j=>cells[j]===[...L.start.keys()][j]));
   const pieces=new Map(cells.map((p,j)=>[p,[...L.start.values()][j]]));
   const solution=simulate(L,pieces,cells[0]);assert.equal(solution.left,0);
   for(const j of L.shells){
    assert(simulate(L,pieces,cells[j]).left);
    assert(solution.waves.some(w=>w.source===cells[j]));
    assert.equal(solution.waves.filter(w=>w.changes.get(cells[j])?.crack||w.blasts.some(b=>b.cracks.includes(cells[j]))).length,1)
   }
   const events=sequence(solution,true);assert(events.at(-1).finale);
   scores.add(events.reduce((n,e)=>n+impactValue(e),0))
  }
  assert.equal(scores.size,2);continue
 }
 if(i>=labChapter){
  const start=[...L.start.keys()];
  const layout=positions=>new Map(positions.map((p,j)=>[p,[...L.start.values()][j]]));
  function verify(positions,first,left,points,blasts=0){
   const pieces=layout(positions);
   assert.equal(pieces.size,L.start.size);
   assert(positions.every(p=>L.land.has(p)));
   const result=simulate(L,pieces,positions[first]);
   assert.equal(result.left,left);
   for(const follow of [true,false]){
    const events=sequence(result,follow);
    assert.equal(events.reduce((sum,e)=>sum+impactValue(e),0),points);
    assert.equal(events.filter(e=>e.blast).length,blasts);
    assert.equal(events.at(-1).finale,!left);
    assert(events.every((e,j)=>!j||e.t>events[j-1].t))
   }
   return result.waves.length
  }
  switch(i-labChapter){
   case 0: assert.equal(verify(start,0,0,205),verify(start,1,0,275));break;
   case 1: assert.equal(verify(start,0,0,801),verify([113,43,41,132],2,0,971));break;
   case 2: verify(start,0,3,1326);verify([211,68,50,188],2,0,1087);break;
   case 3:
    verify(start,0,8,1927,1);
    verify([78,81,87,221,251,296],0,0,1959,1);
    verify([78,81,87,221,251,222],0,0,3109,1);break;
   case 4:
    verify(start,0,0,7093,2);
    verify([103,131,114,196,404,419,366,416,441,311,396],0,0,18037,2);
    for(const adjacent of [true,false]){
     const p=[...L.land.keys()].find(p=>L.land.get(p)==='m'&&!L.start.has(p)&&adjacentTiles(L,p).some(q=>!L.start.has(q)&&L.land.get(q)==='b'));
     const q=adjacent?adjacentTiles(L,p).find(q=>L.land.get(q)==='b'&&!L.start.has(q)):22*25+22;
     const result=simulate(L,layout([...start.slice(0,-2),p,q]),start[0]);
     assert.deepEqual(result.waves[0].blasts.map(b=>b.p),[p,q]);
     assert.equal(sequence(result,true).filter(e=>e.blast).length,2)
    }
  }
  continue
 }
 if(i>=scoreChapter){
  const j=i-scoreChapter,first=[...L.start.keys()][0];
  const check=(pieces,route,score)=>{
   const result=simulate(L,pieces,first);
   assert.equal(result.left,0);
   assert.equal(result.waves.map(w=>w.to).join(''),route);
   for(const follow of [true,false]){
    const events=sequence(result,follow);
    assert.equal(events.reduce((n,e)=>n+impactValue(e),0),score);
    assert(events.at(-1).finale);
    assert.equal(events.filter(e=>e.blast).length,j===2?1:0)
   }
  };
  check(L.start,['brn','brln','brlpn'][j],[271,642,1296][j]);
  const pieces=[...L.start];
  pieces[j+2][0]=[31,71,108][j];
  if(j)pieces[j+3][0]=[0,72,120][j];
  check(new Map(pieces),['brbn','brlrbn','brlpbrn'][j],[495,1577,2869][j]);
  continue
 }
 if(i>=bombChapter){
  const j=i-bombChapter,origin=[...L.start.keys()][0];
  const setup=simulate(L,L.start,origin);
  assert.equal(!setup.left,j===0);
  const winning=[];
  for(const p of L.land.keys()){
   const pieces=new Map([...L.start].map(([q,k])=>[isBomb(k)?p:k==='c'?25:q,k]));
   if(pieces.size!==L.start.size)continue;
   const a=simulate(L,pieces,origin);
   if(a.left)continue;
   winning.push(p);
   const [blast]=a.waves[j===2?1:0].blasts;
   assert.equal(blast.p,p);assert.equal(blast.cells.length,8);
   for(const q of blast.cells)assert(q!==p&&L.land.has(q)&&Math.abs(q%L.side-p%L.side)<=1);
   for(const follow of [false,true]){
    const events=sequence(a,follow);
    assert.equal(events.filter(e=>e.blast).length,1);
    assert(events.every((e,k)=>!k||e.t>events[k-1].t));
    assert(events.at(-1).finale);
   }
   pieces.delete(p);assert(simulate(L,pieces,origin).left>0)
  }
  assert.deepEqual(winning,[[12],[24],[28]][j]);continue
 }
 if(i===12){
  const beats=Array.from({length:6},(_,j)=>({from:'m',to:j===5?'n':'p',order:[...L.land.keys()],source:0,changes:new Map()}));
  for(const follow of [true,false]){
   const events=sequence({waves:beats,left:0},follow);
   let lastOpening=Infinity,lastTail=0;
   for(let n=0;n<beats.length;n++){
    const waveEvents=events.filter(e=>e.wave===n);
    const gaps=waveEvents.slice(1).map((e,j)=>e.t-waveEvents[j].t-(waveEvents[j].hold||0));
    assert(gaps[0]<lastOpening&&gaps[0]>lastTail);
    assert(gaps.every((v,j)=>v>0&&(!j||v<=gaps[j-1]+1e-6)));
    lastOpening=gaps[0];lastTail=gaps.at(-1)
   }
  }
 }
 const wave={from:'m',to:'p',order:[...L.land.keys()],changes:new Map()};
 for(const follow of [false,true]){
  const events=sequence({waves:[wave]},follow);
  const gap=j=>events[j].t-events[j-1].t-(events[j-1].hold||0);
  assert(gap(1)>=350);assert(gap(10)>200);
  if(i===0)assert(gap(16)>=230);
  if(i===8)assert.equal(gap(100),92);
 }
 for(const [p,color] of L.land){
  const matching=[...L.land.keys()].filter(q=>L.land.get(q)===color);
  const strike=simulate(L,new Map([[p,color==='m'?'p':'m']]),p);
  assert.deepEqual(new Set(strike.waves[0].order),new Set(matching));
  const far=matching.at(-1);
  if(p!==far)assert(simulate(L,new Map([[p,color==='m'?'p':'m'],[far,'n']]),p).waves[0].caught.includes(far));
 }
 if(i===9){
  const origin=L.start.keys().next().value;
  assert.equal(L.start.get(232),'c');
  const moved=new Map(L.start);moved.delete(232);moved.set(165,'c');
  assert.equal(moved.size,L.start.size);
  for(const [layout,route,points] of [[L.start,'pcpn',1478],[moved,'pcpcn',2328]]){
   const result=simulate(L,layout,origin);
   assert.equal(result.left,0);
   assert.equal(result.waves.map(w=>w.to).join(''),route);
   for(const follow of [true,false]){
    const events=sequence(result,follow);
    assert.equal(events.reduce((n,e)=>n+impactValue(e),0),points);
    assert.equal(events[0].t,follow?1240:1110);
    assert.equal(events[1].t-events[0].t-events[0].hold,380);
    assert(events.at(-1).finale);
    console.log('Echo',route,points,Math.round(events.at(-1).t))
   }
  }
 }
 if(i>=9){
  const solution=[[87,74,81,201],[111,85,230],[143,63,285,306],[112,312,230,368]][i-9];
  const pieces=new Map(solution.map((p,j)=>[p,[...L.start.values()][j]]));
  for(const p of [...pieces.keys(),...L.start.keys(),...L.layers.keys()])assert(legal(p));
  const win=simulate(L,pieces,solution[0]);
  assert.equal(win.left,0);
  assert.equal(win.waves.filter(w=>w.hidden).length,L.buried.size);
  assert.equal(win.waves.map(w=>w.to).join(''),['pcpn','pcbn','pcpbn','pbycpn'][i-9]);
  assert(simulate(L,pieces,solution.at(-1)).left>0);
  const events=sequence(win,true);
  assert.equal(events.filter(e=>e.emerge).length,L.buried.size);
  assert(events.at(-1).finale);
  console.log('Solved',events.length,events.at(-1).t);
  continue
 }
 const cells=[...L.start.keys()],pieces=[...L.start.values()],floor=[...L.land.keys()];
 assert(cells.every(p=>legal(p)));
 assert([...L.layers.keys()].every(p=>legal(p)));
 const routes=new Set(),scores=new Set();let wins=0,losses=0,min=Infinity;
 function check(positions,moves){
  const map=new Map(positions.map((p,j)=>[p,pieces[j]]));
  assert.equal(map.size,pieces.length);
  for(const start of map.keys()){
   const a=simulate(L,map,start);
   if(a.left){losses++;continue}
   routes.add(a.waves.map(w=>w.to).join(''));assert.equal(a.raised,0);
   min=Math.min(min,moves);wins++;
   assert.equal(a.waves.at(-1).to,'n');
   assert.equal(a.waves.at(-1).order.length,L.land.size);
   assert(simulate(L,map,positions[pieces.indexOf('n')]).left>0);
   assert(new Set(a.waves.map(w=>w.source)).size===a.waves.length);
   const score=a.waves.reduce((sum,w,j)=>sum+(j+1)*w.changes.size,0);
   if(!scores.has(score))for(const follow of [true,false]){
    assert.equal(sequence(a,follow).reduce((sum,e)=>sum+impactValue(e),0),score)
   }
   scores.add(score)
  }
 }
 // Exhaust the two introductory boards. Elsewhere test every one-move
 // setup, plus a bounded set of two-move setups on Summit.
 function walk(positions,j,moves){
  if(j===cells.length)return check(positions,moves);
  for(const p of floor)if(!positions.includes(p)){
   walk([...positions,p],j+1,moves+Number(p!==cells[j]))
  }
 }
 if(i<2)walk([],0,0);
 else{
  check(cells,0);
  for(let j=0;j<cells.length;j++)for(const p of floor)if(!L.start.has(p)){
   const moved=cells.slice();moved[j]=p;check(moved,1)
  }
  if(i===8){
   const sites=[42,50,82,95,173];
   assert(sites.every(p=>legal(p)&&!L.start.has(p)));
   for(let j=0;j<cells.length;j++)for(let k=0;k<j;k++){
    for(const p of sites)for(const q of sites)if(p!==q){
     const moved=cells.slice();moved[j]=p;moved[k]=q;check(moved,2)
    }
   }
  }
 }
 const [moves,orders,totals,ratio]=opening[i];
 assert(wins&&losses);assert.equal(min,moves,L.name);
 assert(routes.size>=orders&&scores.size>=totals,L.name+' replay options');
 assert(Math.max(...scores)>=ratio*Math.min(...scores),L.name+' score spread');
 console.log(L.name,wins,losses,min,routes.size,'orders',scores.size,'scores')
}
for(const i of [0,5,9,10]){const board=maps[i];assert.equal(simulate(board,board.start,[...board.start.keys()][0]).left,0)}
const demo=simulate(maps[5],maps[5].start,44);
assert.equal(demo.left,0);assert.equal(demo.waves.map(w=>w.changes.get(53)?.after).join(''),'pcn');
const early=simulate(maps[5],maps[5].start,53);
assert(early.left>0);assert.equal(early.waves[0].changes.get(53).after,'p');
const L=maps[0];assert.equal(simulate(L,L.start,11).left,0);assert(simulate(L,L.start,2).left>0)
`,{assert,console,matchMedia:()=>({matches:false})});
// Track the credit on the activation, including when several catches share a wave.
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('function impactValue('),s.indexOf('function editSetup('))+`
function check(board,cells,methods,impact,score,first=0){
 level=maps[board-1];index=board-1;size=level.side;
 const pieces=new Map(cells.map((p,i)=>[p,[...level.start.values()][i]]));
 const result=simulate(level,pieces,cells[first]);
 assert.equal(result.left,0);
 assert.deepEqual(result.waves.map(w=>w.relay||'-'),methods);
 const relays=methods.filter(k=>k!=='-').length;
 assert.deepEqual(tally(result),{impact,relays,score});
 for(const follow of [true,false]){
  const events=sequence(result,follow);
  assert.deepEqual(events.filter(e=>e.relay).map(e=>e.relay),methods.filter(k=>k!=='-'));
  assert.equal(events.reduce((n,e)=>n+impactValue(e),0),impact)
 }
 return result
}
check(2,[2,3,4],['-','wave','-'],161,161);
check(2,[2,3,11],['-','wave','wave'],161,169);
const late=check(4,[11,12,20,40],['-','wave','-'],203,203,2);
assert.deepEqual(late.waves[1].caught,[40]);
assert(late.waves.reduce((n,w)=>n+w.caught.length,0)>late.waves.length-1);
check(11,[111,85,230],['-','buried','wave','wave'],1770,1947);
check(32,[41,58,59,120,46,32],['-','wave','blast','wave-shield','wave'],1574,1810);
check(32,[41,52,15,120,103,29],['-','wave','blast-shield','wave'],1044,1148);
const timing=field('Timing',['mmpp','mmpp','ccbb','ccbb'],[]);
timing.shells=[3];
for(const n of [0,2]){
 const a=simulate(timing,new Map([[4,'p'],[5,'c'],[6,'b'],[n,'n']]),4);
 assert.deepEqual(tally(a),{impact:120,relays:3,score:132})
}
assert.equal(scorePoints(0,0),0);assert.equal(scorePoints(10,2),11);
assert.equal(scorePoints(20225,8),27304);assert.equal(relayLabel(11),'×1.50');
assert.equal(relayLabel(12),'×1.55');
`,{assert,matchMedia:()=>({matches:false})});
// Lessons follow the features, including when players skip ahead.
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('const lessons='),s.indexOf("$('tipNext').onclick"))+`
const first={};
for(const [i,L] of maps.entries())for(const id of boardLessons(L)){
 assert(lessons[id]?.[1]);first[id]??=i+1
}
assert.deepEqual(first,{strike:1,move:2,relay:2,order:3,repeat:4,layers:6,buried:11,bomb:14,lock:25,shield:26});
const elements={},$=id=>elements[id]??={replaceChildren(node){this.label=node.children[0].textContent}};
const document={createElement:()=>({textContent:'',children:[],append(node){
 this.children.push(node);this.textContent+=typeof node==='string'?node:node.textContent
}})};
const sample=document.createElement('span');
appendTerms(sample,'Pyramid, Pyramids, Strike, Relay and Null');
assert.equal(sample.textContent,'Pyramid, Pyramids, Strike, Relay and Null');
assert.deepEqual(sample.children.filter(n=>n.className).map(n=>n.className),
 ['term-pyramid','term-pyramid','term-strike','term-relay','term-null']);
const saved=new Map(),localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
level=maps.at(-1);
const pending=boardLessons(level);
assert(['shield','lock','bomb','layers','buried','repeat'].every(id=>pending.includes(id)));
for(const [i,id] of pending.entries()){
 showBoardTip();assert(!$('tip').hidden);
 assert.equal($('tipText').label,lessons[id][0]);assert.equal($('tipNext').hidden,i===pending.length-1)
}
shownTips.clear();showBoardTip();assert($('tip').hidden);
localStorage.getItem=localStorage.setItem=()=>{throw Error('storage blocked')};
level=maps[0];showBoardTip();assert(!$('tip').hidden);
showBoardTip();assert($('tip').hidden)
`,{assert,matchMedia:()=>({matches:false})});
// Check continuity when a quarter turn is folded into the board coordinates.
vm.runInNewContext(s.slice(s.indexOf('const lamp='),s.indexOf('function stackHeight'))+`
const clamp=x=>Math.max(0,Math.min(1,x)),g={createLinearGradient:(...v)=>({v,addColorStop(){}})};
let yaw=0,tilt=0;const rotation=()=>tilt;
for(tilt of [0,-Math.PI/4])for(const sign of [-1,1]){
 yaw=sign*Math.PI/2;
 const before=gradient(0,44).v;
 yaw=0;
 const after=gradient(0,44).v;
 assert(Math.abs(after[0]+sign*before[1]*48/26)<1e-8);
 assert(Math.abs(after[1]-sign*before[0]*26/48)<1e-8);
 for(const z of [0,16])for(let i=0;i<8;i++){
  const x=30*Math.cos(i*Math.PI/4),y=30*Math.sin(i*Math.PI/4);
  yaw=sign*Math.PI/2;
  const face=litFace('#ef98ac','#712545',x,y,z);
  yaw=0;assert.equal(litFace('#ef98ac','#712545',-sign*y,sign*x,z),face)
 }
}
`,{assert});
// A spent Null should leave the visible lower layer, not the original peak.
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('function editSetup'),s.indexOf('function strike('))+s.slice(s.indexOf('function end(done)'),s.indexOf('function advance('))+`
let review=null,focusStack='';
function layerGuide(){} function ui(){} function combo(){}
index=5;level=maps[index];colors=new Map(level.start);origin=53;history.push('move');
const result=simulate(level,colors,origin),floor=new Map(level.land),below=new Map(level.layers);
for(const [p,{after,depth}] of result.waves[0].changes){
 if(depth)below.set(p,below.get(p).slice(1));
 if(after==='n')floor.delete(p);else floor.set(p,after)
}
run={result,floor,below,spent:new Set([origin])};
end(true);assert(review);assert.equal(level.land.get(53),'p');assert.equal(level.layers.get(53),'c');assert(!blocks.has(53));
editSetup();assert(!review);assert.equal(level.land.get(53),'m');assert.equal(level.layers.get(53),'pc');assert(blocks.has(53));assert.equal(history.length,1);
`,{assert,matchMedia:()=>({matches:false})});
// Start far from the action at 4x zoom, rotate the board, and check each
// projected hit against the phone viewport including the toolbar margin.
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('function impactValue('),s.indexOf('function editSetup('))+s.slice(s.indexOf('function planCamera('),s.indexOf('function coords('))+`
const STEP=30;[w,h,cx,cy,scale]=[375,410,-210,505,2];
for(index of [0,5,9,10,12,13,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33]){
 level=maps[index];size=level.side;
 const pieces=index===12?new Map([[112,'p'],[312,'c'],[230,'p'],[368,'n']]):index===15?new Map([[17,'p'],[25,'c'],[28,'C'],[30,'n']]):level.start;
 const result=simulate(level,pieces,[...pieces.keys()][0]);
 for(facing=0;facing<4;facing++){
  const events=sequence(result,true);
  run={events,start:0,duration:events.at(-1).t+1020};
  for(const dims of [[375,410],[320,276],[412,520],[760,202]]){
   [w,h]=dims;
   for(const [i,e] of events.entries()){
    run.next=i+1;
    const [tx,ty,z]=followFrame(e.t),[x,y]=xy(e.p),px=tx+x*z,py=ty+(y-STEP*(e.depth||0))*z;
    assert(px-48*z>=0&&px+48*z<=w);
    assert(py-26*z>0&&py+26*z<h);
    if(h>240)assert(py-26*z>55);
    if(i)assert(e.t-events[i-1].t>=91.999)
   }
  }
 }
}
`,{assert,matchMedia:()=>({matches:false})});
vm.runInNewContext(s.slice(s.indexOf('function playbackTime('),s.indexOf("const fast=$('fast')"))+`
const clock={anchor:460,offset:0,rate:1};
setRate(clock,100,4);
assert.equal(playbackTime(clock,460),460);
assert.equal(playbackTime(clock,660),1260);
setRate(clock,660,1);
assert.equal(playbackTime(clock,660),1260);
assert.equal(playbackTime(clock,760),1360);
setRate(clock,760,4);setRate(clock,860,1);
assert.equal(playbackTime(clock,960),1860);
`,{assert});
// Validate wave assignment, accelerated timing and canvas geometry.
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('function metrics('))+s.slice(s.indexOf('function impactValue'),s.indexOf('function strike('))+s.slice(s.indexOf('function path('),s.indexOf('function pyramid('))+`
const STEP=30;
level=maps[9];index=9;size=17;
const events=sequence(simulate(level,level.start,87),true);
const before=events.map(e=>e.t);
let previousStyle;
for(let i=0;i<10;i++){
 const batch=styles.map(()=>nextStyle());
 assert.equal(new Set(batch).size,styles.length);assert.notEqual(batch[0],previousStyle);previousStyle=batch.at(-1)
}
styleWaves(events);assert.deepEqual(before,events.map(e=>e.t));
for(const wave of [0,1,2,3]){
 const hits=events.filter(e=>e.wave===wave);
 assert.equal(new Set(hits.map(e=>e.style)).size,1);
 assert(hits.at(-1).life<hits[0].life);
 assert.equal(hits[0].pitch,.87);
 assert(hits.every((hit,i)=>!i||hit.pitch>hits[i-1].pitch));
 assert(hits.at(-1).pitch<=1.701)
}
let balance=0;
const g=new Proxy({createRadialGradient(){return {addColorStop(){}}},globalAlpha:1,save(){balance++},restore(){balance--},createLinearGradient(){return {addColorStop(){}}}},{
 get(obj,key){return obj[key]??((...args)=>{for(const value of args)if(typeof value==='number')assert(Number.isFinite(value))})}
});
const e=events[0],p=e.p;
run={events:[e],start:0,next:0,hits:new Map([[p,e.t]]),falls:new Map(),below:level.layers};
for(const style of styles)for(const after of ['n','p'])for(const u of [-.32,0,.1,.25,.49,.75,.99,1.1]){
 e.style=style;e.after=after;
 const t=e.t+e.life*u;run.next=u<0?0:1;
 const fx=activeEffects(run,t).get(p);
 assert.equal(!!fx,u<1&&(u>=0||style==='laser'||style==='quake'||style==='swordfall'));
 panel(p,u<0?e.from:e.after,t,fx);
 if(fx)waveAccent(e,u);
 if(fx&&style==='swordfall'){
  w=375;h=550;waveAccent({...e},u,.68);
  w=1200;h=780;waveAccent({...e},u,1.7)
 }
 assert.equal(balance,0)
}
reduce=true;assert.equal(activeEffects(run,e.t).size,0)
`,{assert,matchMedia:()=>({matches:false}),embedded:{},Image:class {naturalWidth=1344},document:{createElement:()=>({getContext:()=>({canvas:{},clearRect(){},drawImage(){},fillRect(){}})})}});
// Exercise the sample player with actual asset lengths at both clock rates.
vm.runInNewContext(s.slice(s.indexOf('const samples='),s.indexOf('function initAudio('))+s.slice(s.indexOf('const styles='),s.indexOf('let bag='))+`
let muted=false,count=0;
const run={clock:{rate:1}};
const audio={currentTime:0,createBufferSource(){return {playbackRate:{},connect:g=>g,start(){count++},stop(t){assert(t>audio.currentTime&&t<=audio.currentTime+.31)}}},
 createGain(){return {connect:g=>g,gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}},
 createStereoPanner(){return {connect(){},pan:{}}}};
for(const style of styles){
 const bytes=fs.readFileSync('dist/sounds/'+style+'.wav');
 assert.equal(bytes.toString('ascii',0,4),'RIFF');
 samples.set(style,{duration:(bytes.length-44)/bytes.readUInt32LE(28)});
 for(const rate of [1,4]){
  run.clock.rate=rate;
  for(let j=0;j<20;j++){
   audio.currentTime+=.092/rate;
   impactSound({style,after:'p',beat:92,pitch:.87+.04*j},0)
  }
 }
}
assert.equal(count,styles.length*40);
for(const rise of [.1,.5,.99,1,1.5,3.5]){
 const before=count;
 audio.currentTime+=.1;
 impactSound({style:'explosion',after:'m',beat:100,pitch:1.53,rise},0);
 assert.equal(count-before,Number.isInteger(rise)||rise===.99?1:2)
}
`,{assert,fs});
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('function impactValue('),s.indexOf('function editSetup('))+s.slice(s.indexOf('const trialKey='),s.indexOf('function trialUI('))+`
let seed=95;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
for(let j=0;j<50;j++)for(let i=0;i<20;i++){
 const trial=makeTrial(i,random,(L,base,alt,first)=>{
  const scores=[base,alt].map(layout=>{
   assert.equal(L.shells.includes(0),false);
   assert(L.fixed.every(k=>[...layout.keys()][k]===[...L.start.keys()][k]));
   assert.equal(layout.size,L.start.size);
   assert([...layout.keys()].every(p=>L.land.has(p)));
   const result=simulate(L,layout,first);assert.equal(result.left,0);
   return tally(result).score
  });
  assert(scores[1]>scores[0])
 });
 assert(simulate(trial,trial.start,trial.start.keys().next().value).left>0)
}
function snapshot(){return {pieces:[...colors],origin}}
function loadLevel(){level=trialBoard;colors=level.start;origin=colors.keys().next().value;size=level.side}
function closeLibrary(){} function openLibrary(){}
newSeries();index=maps.length;
for(let i=0;i<20;i++){
 openRound(i);
 const result=simulate(level,colors,origin);
 assert(commitRound(result));assert(!commitRound(result));
 series=readSeries();assert.equal(series.results.length,i+1);assert.equal(series.results[i].score,0);
}
assert.equal(totalScore(),0);assert.equal(series.results.length,20);
const old=series;
newSeries();assert.equal(series.results.length,0);
openRound(12,old);assert.equal(archive,old);
openRound(0);assert.equal(archive,null);
let expected=0;
for(let i=0;i<20;i++){
 const trial=makeTrial(i,random,(L,base,alt,first)=>{
  const setup=i%2?alt:base;
  level=L;size=L.side;colors=setup;origin=first;round=i;
  const result=simulate(L,setup,first),events=sequence(result,true);
  const impact=events.reduce((n,e)=>n+impactValue(e),0);
  const relays=events.filter(e=>e.relay).length;
  expected+=Math.round(impact*(100+5*(relays-1))/100);
  assert(commitRound(result));assert.equal(totalScore(),expected);
  assert.equal(series.results[i].impact,impact);assert.equal(series.results[i].relays,relays)
 });
}
assert(expected>0);assert.equal(totalScore(readSeries()),expected);
const elements={},$=id=>elements[id]??={};
round=0;restoreRound(false);
assert.equal($('relayFactor').textContent,relayLabel(series.results[0].relays));
archive={results:[{...snapshot(),score:161,waves:3}]};
restoreRound(false);
assert.equal($('total').textContent,'161');assert.equal($('relayFactor').textContent,'—');
`,{assert,matchMedia:()=>({matches:false}),localStorage:{getItem(k){return this[k]||null},setItem(k,v){this[k]=v}}});

// Replay each saved layout through the campaign rules and the scoring clock.
vm.runInNewContext(s.slice(s.indexOf('let size='),s.indexOf('let zoom='))+s.slice(s.indexOf('function impactValue('),s.indexOf('function editSetup('))+`
assert.equal(maps.length,50);
assert.equal(new Set(maps.map(L=>L.name)).size,50);
assert.equal(additions.length,16);
assert(originalBoards.every(L=>maps.includes(L)));
assert.equal(maps[forgeChapter].name,'Bolted');
assert.equal(maps.at(-1).name,'Afterglow');
let wins=0;
for(const L of additions){
 level=L;index=maps.indexOf(L);size=L.side;
 const cells=[...L.start.keys()],keys=[...L.start.values()];
 const checks=proofs[L.name],scores=new Set(),routes=new Set(),lengths=new Set();
 assert(cells.every(p=>L.land.has(p)));
 assert(keys.every(k=>tiles[k]));
 assert([...L.land.values()].every(k=>tiles[k]));
 assert([...L.layers.keys()].every(p=>L.land.has(p)));
 assert([...L.fixed,...L.shells].every(i=>i>=0&&i<cells.length));
 assert(cells.every(p=>simulate(L,L.start,p).left>0));
 for(const [a,points,path,first=0] of checks){
  assert(a.length===cells.length&&new Set(a).size===a.length);
  assert(a.every(p=>L.land.has(p)));
  assert(L.fixed.every(i=>cells[i]===a[i]));
  const result=simulate(L,new Map(a.map((p,i)=>[p,keys[i]])),a[first]);
  assert.equal(result.left,0);assert.equal(result.raised,0);
  assert.equal(result.waves.map(w=>w.to).join(''),path);
  const ev=sequence(result,true);
  assert(ev.at(-1).finale);
  assert.equal(ev.reduce((s,e)=>s+impactValue(e),0),points);
  // Stored proofs keep their original Impact. The Relay bonus is applied once.
  const credits=ev.filter(e=>e.relay);
  assert(credits.every(e=>e.first&&!e.blast));
  const relays=credits.length;
  assert(relays>=1&&relays<path.length);
  assert.deepEqual(tally(result),{impact:points,relays,score:Math.round(points*(95+5*relays)/100)});
  scores.add(points);routes.add(path);lengths.add(path.length);wins++
 }
 assert(scores.size>=6&&routes.size>=6&&lengths.size>=3);
 assert(Math.max(...scores)>1.8*Math.min(...scores),L.name)
}
console.log('Campaign clear routes',wins)
`,{assert,console,proofs:require('./campaign-proofs.json'),matchMedia:()=>({matches:false})});
// Reload in a fresh JS context, preserving only the browser storage.
const saveCode=s.slice(s.indexOf('const records=new Map()'),s.indexOf('function combo('));
const disk=new Map([['knockworks2.best.Echo','850']]);
const storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
function checkSave(code,localStorage=storage){
 const maps=[{name:'Echo'},{name:'Orchid'}];
 vm.runInNewContext(saveCode+code,{assert,maps,level:maps[0],localStorage,$:()=>({})})
}
checkSave('assert.equal(campaignSummary().clears,1);recordClear(900);recordClear(400)');
checkSave('assert.equal(bestScore().best,900);assert.equal(bestScore().last,400);level=maps[1];recordClear(220)');
checkSave('assert.equal(campaignSummary().clears,2);assert.equal(campaignSummary().total,1120)');
checkSave('recordClear(1234);assert.equal(pendingSaves.size,1);assert.equal(bestScore().last,1234)',{...storage,setItem(){throw Error('disabled')}});
checkSave('assert.equal(bestScore().best,900);assert.equal(bestScore().last,400)');

// Run the actual startup path with fresh, returning and storage-blocked profiles.
const onboarding=s.slice(s.indexOf('const lessons='),s.indexOf('function appendTerms('))+
 s.slice(s.indexOf('function rememberTip('),s.indexOf('function showBoardTip('))+
 s.slice(s.indexOf('const trialKey='),s.indexOf('function saveSeries('))+
 saveCode+s.slice(s.indexOf('function clearProgress('));
function launch(data={},search='',reduce=false){
 const elements={},$=id=>elements[id]??={
  setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},
  showModal(){this.open=true},close(){this.open=false},replaceChildren(){},focus(){this.focused=true}
 };
 const localStorage=Object.assign({
  removeItem(k){delete data[k];delete this[k]},
  getItem(k){if(!data)throw Error('blocked');return this[k]??null},
  setItem(k,v){if(!data)throw Error('blocked');data[k]=this[k]=v}
 },data);
 const disk=data?localStorage:new Proxy(localStorage,{ownKeys(){throw Error('blocked')}});
 const resetState=vm.runInNewContext(`
  const fingers=new Map();
  let shake=0,moving=false,twist=null,run=null;
  function closeLibrary(){library=false}
 `+onboarding+`
  function loadLevel(i){loaded=i;tip=unseenTip('strike')}
  function openLibrary(){library=true}
  function openRound(){library=true}
  result.push(loaded,tip,library);
  ({
   seed(){
    run={};round=4;archive={};trialBoard={};
    records.set('keystone.clear.1.First wash',{best:43,last:43});
    pendingSaves.add('keystone.clear.1.First wash');
    shownTips.add('layers')
   },
   verify(){
    assert.equal(loaded,0);assert(!tip&&!library);
    assert(!run&&!series&&!archive&&!trialBoard&&round===-1);
    assert(!pendingSaves.size&&!records.size&&!campaignSummary().clears);
    assert(unseenTip('layers'));assert(!unseenTip('strike'))
   }
  })
 `,{assert,localStorage:disk,location:{search},URLSearchParams,reduce,$,embedded:{},icon:k=>k,
  maps:[{name:'First wash'},{name:'Undertow'}],loaded:null,tip:false,library:false,
  requestAnimationFrame(){},draw(){},result:elements.state=[]});
 return Object.assign(elements,{resetState})
}
const fresh={'keystone.theme':'light'},intro=launch(fresh);
assert(intro.welcome.open);assert.deepEqual(intro.state,[0,false,false]);
assert.equal(intro.firstWash.src,'first-wash.gif');
intro.demoToggle.onclick();assert.equal(intro.firstWash.src,'first-wash.webp');
intro.demoToggle.onclick();assert.equal(intro.firstWash.src,'first-wash.gif');
intro.welcome.onclose();assert(intro.strike.focused);assert(!intro.firstWash.src);
assert(!launch(fresh).welcome);
assert.equal(launch({},'',true).firstWash.src,'first-wash.webp');
assert(launch(null).welcome.open);
for(const profile of [
 {'keystone.clear.1.Undertow':'{"best":139,"last":139}'},
 {'knockworks2.best.First wash':'43'},
 {'knockworks2.trials.1':'{"results":[]}'},
 {'knockworks2.trials.1.past.99':'{}'}
])assert(!launch(profile).welcome);
assert(!launch({},'?mode=layers').welcome);
assert(!launch({},'?mode=run').welcome);

// Only the second action erases progress. Keep preferences and unrelated games.
const prefs={'keystone.theme':'light','knockworks2.follow':'off','other.save':'keep'};
const progress={...prefs,'keystone.clear.1.Undertow':'{"best":139,"last":139}',
 'knockworks2.best.First wash':'43','keystone.tip.1.layers':'seen','keystone.welcome.1':'seen',
 'knockworks2.trials.1':'{"results":[],"draft":{}}','knockworks2.trials.1.past.99':'{}',
 'knockworks2.trials.1.past.100':'{}'};
const game=launch(progress),before={...progress};
game.resetState.seed();
game.resetGame.onclick();assert(game.resetConfirm.open);game.resetConfirm.close();
assert.deepEqual(progress,before);
game.resetGame.onclick();game.eraseProgress.onclick();game.resetState.verify();
assert(!game.resetConfirm.open&&!game.settings.open&&game.welcome.open);
assert.deepEqual(progress,{...prefs,'keystone.welcome.1':'seen','keystone.tip.1.strike':'seen'});
assert(!launch(progress).welcome);
const locked=launch({'keystone.welcome.1':'seen',removeItem(){throw Error('read-only')}});
locked.resetGame.onclick();locked.eraseProgress.onclick();
assert(locked.resetConfirm.open&&!locked.resetError.hidden&&!locked.welcome);

const session=launch(null,'?mode=layers');
session.resetState.seed();session.resetGame.onclick();session.eraseProgress.onclick();
session.resetState.verify();assert(session.welcome.open&&!session.sessionReset.hidden);
