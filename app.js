const get = id => document.getElementById(id);
const grid = get('grid'), ctx = grid.getContext('2d');
const cols = 24, rows = 12, size = 40;
const algorithms = [
  ['BFS','Breadth-first search','#459577','#e3f2e9','#356e52'],
  ['DFS','Depth-first search','#8680bc','#eeebf7','#665892'],
  ['A*','A-star search','#d79c58','#fff0db','#97612d']
];
let walls, start, goal, preset = 0, tool = 'Wall', selected = 0, results = [], cursor = 0;
function loadLayout(index) {
  preset = index;
  get('preset').selectedIndex = index;
  start = cols*6+2;
  goal = cols*5+21;
  walls = new Set();
  if (index === 0) {
    for (const [x,first,last] of [[5,2,9],[9,0,6],[14,4,11],[18,1,7]]) {
      for (let y=first;y<=last;y++) walls.add(y*cols+x);
    }
    for (const [y,first,last] of [[2,3,5],[6,9,11],[4,14,16],[7,18,20]]) {
      for (let x=first;x<=last;x++) walls.add(y*cols+x);
    }
  }
  if (index === 2) for (let i=0;i<cols*rows;i++) if (i!==start && i!==goal && Math.random()<0.23) walls.add(i);
  cursor=start;
  invalidate();
}
function draw() {
  const result=results[selected], explored=new Set(result?.visited), path=result?.path || [];
  ctx.fillStyle='#15382f';
  ctx.fillRect(0,0,grid.width,grid.height);
  for(let i=0;i<cols*rows;i++) {
    const x=i%cols*size,y=Math.floor(i/cols)*size;
    ctx.fillStyle=walls.has(i)?'#637e75':explored.has(i)?'#355e4e':'#1b4035';
    ctx.fillRect(x+1,y+1,size-2,size-2);
    if(walls.has(i)){
      ctx.strokeStyle='#799087';ctx.lineWidth=1;
      for(let offset=6;offset<35;offset+=8){ctx.beginPath();ctx.moveTo(x+offset,y+5);ctx.lineTo(x+4,y+offset+1);ctx.stroke()}
    }
  }
  if(path.length){
    ctx.beginPath();ctx.lineWidth=7;ctx.strokeStyle='#e0ca62';ctx.lineJoin='round';
    path.forEach((n,i)=>ctx[i?'lineTo':'moveTo']((n%cols+.5)*size,(Math.floor(n/cols)+.5)*size));ctx.stroke();
  }
  for(const [n,letter,color] of [[start,'S','#bce878'],[goal,'G','#f0ad75']]){
    const x=n%cols*size,y=Math.floor(n/cols)*size;
    ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x+3,y+3,34,34,7);ctx.fill();
    ctx.fillStyle='#17392d';ctx.font='bold 21px monospace';ctx.textAlign='center';ctx.fillText(letter,x+20,y+27);
  }
  if(grid.matches(':focus-visible')){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(cursor%cols*size+2,Math.floor(cursor/cols)*size+2,36,36)}
}
function renderCards(){
  get('results').replaceChildren();
  algorithms.forEach(([short,name,accent,tint,ink],index)=>{
    const result=results[index], card=document.createElement('article');
    card.className='card';
    card.style.cssText='--accent:'+accent+';--tint:'+tint+';--ink:'+ink;
    card.innerHTML='<div class="cardtop"><span class="badge">'+short+'</span><h3>'+name+'</h3></div><div class="stats"><div><b>'+(result?(result.path.length?result.path.length-1:'No path'):'—')+'</b>Path length</div><div><b>'+(result?result.visited.length:'—')+'</b>Cells visited</div></div>';
    const button=document.createElement('button');
    button.disabled=!result;
    button.textContent=result && selected===index?'Showing on grid':'View search';
    button.setAttribute('aria-pressed',String(!!result && selected===index));
    button.onclick=()=>{selected=index;renderCards();draw();get('status').textContent=short+' search on grid'};
    card.append(button);get('results').append(card);
  });
}
function invalidate(){results=[];get('status').textContent='Ready to compare';renderCards();draw()}
function compare(){
  results=algorithms.map(([name])=>solve(name,walls,start,goal,cols,rows));selected=0;
  get('status').textContent=results[0].path.length?'BFS search on grid':'Goal unreachable';
  renderCards();draw();
}
function edit(n){
  if(tool==='Start' && n!==goal){start=n;walls.delete(n)}
  else if(tool==='Goal' && n!==start){goal=n;walls.delete(n)}
  else if(tool==='Wall' && n!==start && n!==goal){walls.add(n)}
  else if(tool==='Erase'){walls.delete(n)}
  else return;
  get('preset').selectedIndex=3;invalidate();
}
for(const [symbol,name] of [['▧','Wall'],['◇','Erase'],['◉','Start'],['⚑','Goal']]){
  const b=document.createElement('button');b.textContent=symbol+'  '+name;b.setAttribute('aria-pressed',String(tool===name));
  b.onclick=()=>{tool=name;for(const item of get('tools').children)item.setAttribute('aria-pressed',String(item===b))};get('tools').append(b);
}
grid.onclick=e=>{const r=grid.getBoundingClientRect();cursor=Math.floor((e.clientY-r.top)/r.height*rows)*cols+Math.floor((e.clientX-r.left)/r.width*cols);edit(cursor)};
grid.onkeydown=e=>{
  let x=cursor%cols,y=Math.floor(cursor/cols);
  if(e.key==='ArrowLeft')x--;else if(e.key==='ArrowRight')x++;else if(e.key==='ArrowDown')y++;else if(e.key==='ArrowUp')y--;else if(e.key===' ' || e.key==='Enter')edit(cursor);else return;
  e.preventDefault();cursor=Math.max(0,Math.min(rows-1,y))*cols+Math.max(0,Math.min(cols-1,x));draw();
};
grid.onfocus=grid.onblur=draw;
get('preset').onchange=e=>loadLayout(e.target.selectedIndex);
get('reset').onclick=()=>loadLayout(preset);get('run').onclick=compare;
function contours(){
  const c=get('terrain');c.width=900;c.height=340;const pen=c.getContext('2d');
  pen.lineWidth=1.6;pen.strokeStyle='#b6cbbb';
  for(let radius=14;radius<700;radius+=13){
    pen.beginPath();
    for(let i=0;i<=400;i++){const a=i*Math.PI/200,r=radius*(1+.11*Math.sin(3*a+radius/160)+.08*Math.cos(5*a));const x=500+1.45*r*Math.cos(a),y=185+.72*r*Math.sin(a);if(i)pen.lineTo(x,y);else pen.moveTo(x,y)}
    pen.closePath();pen.stroke();
  }
}
contours();loadLayout(0);compare();
