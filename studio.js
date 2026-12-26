const $=id=>document.getElementById(id);
const board=$('board'),samples=examples();
const ui={mode:'beads',tool:'pan',ink:'F2',zoom:1,x:0,y:0,focus:null,rect:null};
let model,counts=[],total=0,back=[],forward=[],notification,frame,gesture=null,loading=false;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function say(message){
  clearTimeout(notification);
  $('toast').textContent=message;
  $('toast').classList.add('show');
  notification=setTimeout(()=>$('toast').classList.remove('show'),3000);
}
function el(tag,cls='',txt=''){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  n.textContent=txt;
  return n;
}
function button(cls,txt,fn){
  const b=el('button',cls,txt);
  b.onclick=fn;
  return b;
}
function selected(b,yes){
  b.classList.toggle('active',yes);
  b.setAttribute('aria-pressed',String(yes));
}
function repaint(){
  if(frame)return;
  frame=requestAnimationFrame(()=>{frame=null;stageRenderer(board,model,ui)});
}
function resetZoom(){
  ui.x=ui.y=0;
  zoomTo(1);
}
function zoomTo(value,x,y){
  const prev=ui.zoom;
  ui.zoom=clamp(value,.25,20);
  if(x!=null&&ui.rect){
    const k=1-ui.zoom/prev;
    ui.x+=(x-ui.rect.cx-ui.x)*k;
    ui.y+=(y-ui.rect.cy-ui.y)*k;
  }else{
    ui.x*=ui.zoom/prev;ui.y*=ui.zoom/prev;
  }
  $('percentage').textContent=Math.round(ui.zoom*100)+'%';
  $('in').disabled=ui.zoom>=20;$('out').disabled=ui.zoom<=.25;
  repaint();
}
function setMode(mode,fit=true){
  ui.mode=mode;
  if(mode==='original')ui.focus=null;
  for(const b of $('views').children)selected(b,b.dataset.view===mode);
  $('paint').hidden=mode==='original';$('inspect').hidden=true;
  if(fit)resetZoom();
  setTool('pan');showFocus();
  if(mode==='grid')requestAnimationFrame(()=>{
    if(ui.rect&&ui.rect.step<12&&ui.mode==='grid')say('放大画布即可查看每一格的色号');
  });
}
function setTool(tool){
  if(ui.mode==='original'&&tool!=='pan')setMode('beads');
  if(tool!=='pan'){ui.focus=null;showFocus()}
  ui.tool=tool;
  document.querySelectorAll('[data-tool]').forEach(b=>selected(b,b.dataset.tool===tool));
  board.style.cursor=tool==='pan'?'grab':'crosshair';
  $('swatch').firstElementChild.style.background=MARD[ui.ink];
  $('swatch').title='画笔色号 '+ui.ink+' · 点击换色';
  repaint();
}
function oneEntry(){
  return {...model,cells:model.cells.slice(),done:[...model.done]};
}
function setHistory(){
  $('undo').disabled=!back.length;$('redo').disabled=!forward.length;
}
function keep(snapshot=oneEntry()){
  back.push(snapshot);
  if(back.length>40)back.shift();
  const sources=new Set();
  for(let i=back.length-1;i>=0;i--){
    sources.add(back[i].source);
    if(sources.size>4){back.splice(0,i+1);break}
  }
  forward=[];setHistory();
}
function travel(from,to){
  if(!from.length||gesture)return;
  const prev=model;
  to.push(oneEntry());model=from.pop();
  ui.focus=null;
  if(model.source!==prev.source||model.cols!==prev.cols||model.rows!==prev.rows)resetZoom();
  refresh();
}
function init(source,name,sample=-1){
  if(model)keep();
  const scale=sample<0?48/Math.max(source.width,source.height):1;
  const cols=Math.max(1,Math.round(source.width*scale)),rows=Math.max(1,Math.round(source.height*scale));
  model={source,name,sample,cols,rows,limit:16,remove:false,linked:true,beadSize:2.6,palette:221,done:[],cells:[],edited:false};
  rebuild();ui.focus=null;
  setMode('beads');refresh();
}
function rebuild(){
  model.cells=convertBeads(model.source,model.cols,model.rows,model.limit,model.remove,model.palette,model.sample>=0);
  model.edited=false;model.done=[];ui.focus=null;
}
function regenerate(values){
  if(!Object.entries(values).some(([k,v])=>model[k]!==v))return refresh();
  if(values.remove){
    const changed=convertBeads(model.source,model.cols,model.rows,model.limit,true,model.palette,model.sample>=0);
    const before=model.edited?convertBeads(model.source,model.cols,model.rows,model.limit,false,model.palette,model.sample>=0):model.cells;
    if(changed.every((c,i)=>c===before[i])){
      $('remove').checked=false;
      return say('没有检测到可移除的纯色背景，图纸已保留');
    }
    if(!changed.some(Boolean)){
      $('remove').checked=false;
      return say('去背景后画布将为空，已保留当前图纸');
    }
  }
  keep();
  const edited=model.edited||model.done.length;
  Object.assign(model,values);
  rebuild();
  if(edited)say('已从原图重新生成，撤销可恢复上一次修改和进度');
  if(ui.mode==='original')setMode('beads');
  if(values.cols)resetZoom();
  refresh();
}
function sizeInput(which){
  let n=$(which).valueAsNumber;
  if(!Number.isFinite(n))return refresh();
  n=clamp(Math.round(n),1,120);
  const v={cols:model.cols,rows:model.rows};
  v[which]=n;
  if(model.linked){
    const other=which==='cols'?'rows':'cols';
    const ratio=which==='cols'?model.source.height/model.source.width:model.source.width/model.source.height;
    if(n*ratio>120){v[which]=Math.max(1,Math.round(120/ratio));v[other]=120}
    else v[other]=Math.max(1,Math.round(n*ratio));
  }
  regenerate(v);
}
function rangeVal(){
  $('limitVal').textContent=$('limit').value+' 色';
  $('limit').style.setProperty('--fill',(($('limit').valueAsNumber-2)/46*100)+'%');
}
function refresh(){
  $('name').textContent=model.name;
  $('cols').value=model.cols;$('rows').value=model.rows;
  $('limit').value=model.limit;rangeVal();
  $('remove').checked=model.remove;
  $('palette').value=model.palette;
  $('link').innerHTML=icon(model.linked?'link':'unlink');
  selected($('link'),model.linked);
  $('link').title=model.linked?'取消锁定宽高比':'锁定原图宽高比';
  $('link').setAttribute('aria-label',$('link').title);
  $('ratio').textContent=model.linked?'等比缩放':'自由调整';
  for(const b of $('sizes').children)selected(b,+b.dataset.size===model.beadSize);
  [...$('samples').children].forEach((b,i)=>selected(b,i===model.sample));
  const cm=n=>+(n*model.beadSize/10).toFixed(2);
  $('gridSize').textContent=model.cols+' × '+model.rows+' 格';
  $('cm').textContent='约 '+cm(model.cols)+' × '+cm(model.rows)+' cm';
  if(!Object.keys(MARD).slice(0,model.palette).includes(ui.ink))ui.ink='F2';
  $('swatch').firstElementChild.style.background=MARD[ui.ink];
  $('swatch').title='画笔色号 '+ui.ink+' · 点击换色';
  showInventory();setHistory();repaint();
}
function updateProgress(){
  const n=counts.reduce((sum,[code,q])=>sum+(model.done.includes(code)?q:0),0);
  const progress=total?n/total*100:0;
  $('finished').textContent=n+' / '+total+' 颗';
  document.querySelector('.track div').style.width=progress+'%';
  $('finished').title=progress.toFixed(1)+'%';
}
function showFocus(){
  $('clearFocus').hidden=!ui.focus;
  if(ui.focus)$('clearFocus').innerHTML='高亮 '+ui.focus+' '+icon('x');
  document.querySelectorAll('.beadRow').forEach(r=>{
    const active=r.dataset.code===ui.focus;
    r.classList.toggle('active',active);r.firstElementChild.setAttribute('aria-pressed',String(active));
  });
  repaint();
}
function showInventory(){
  const tally=new Map();
  for(const c of model.cells)if(c)tally.set(c,(tally.get(c)||0)+1);
  counts=Array.from(tally).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en',{numeric:true}));
  total=counts.reduce((n,e)=>n+e[1],0);
  model.done=model.done.filter(c=>tally.has(c));
  if(!tally.has(ui.focus))ui.focus=null;
  $('total').textContent=total.toLocaleString('en-US');$('numColors').textContent=counts.length;
  const list=$('list'),y=list.scrollTop;
  list.replaceChildren();
  if(!total){
    const p=el('p','hint',model.remove?'没有剩余拼豆，请关闭去背景或手动绘制。':'画布为空，选择画笔开始绘制。');
    p.style.padding='20px 4px';list.append(p);
  }
  for(const [code,n] of counts){
    const row=el('div','beadRow');row.dataset.code=code;
    const toggle=()=>{
      if(ui.tool==='pen'){
        ui.ink=code;setTool('pen');say('已选择画笔色号 '+code);return;
      }
      if(ui.mode==='original')setMode('beads');
      setTool('pan');ui.focus=ui.focus===code?null:code;
      if(ui.focus){ui.ink=code;setTool('pan')}
      showFocus();
    };
    const a=button('colorID','',toggle),dot=el('span','dot');
    dot.style.background=MARD[code];a.append(dot,code,el('em','',toneName(code)));
    a.title=code+' · '+MARD[code]+' · 点击高亮，画笔模式下选色';
    const qty=button('qty',String(n),toggle);
    qty.setAttribute('aria-label',code+' 共 '+n+' 颗');
    const tick=button('tick','',()=>{
      keep();
      if(model.done.includes(code))model.done=model.done.filter(v=>v!==code);
      else model.done.push(code);
      checked();updateProgress();
      if(model.done.length===counts.length)say('全部拼完啦！可以导出作品海报了');
    });
    tick.innerHTML='<span>'+icon('check')+'</span>';
    function checked(){
      const done=model.done.includes(code);
      tick.title=(done?'取消完成 ':'标记完成 ')+code;
      tick.setAttribute('aria-label',tick.title);
      tick.setAttribute('aria-pressed',String(done));row.classList.toggle('done',done);
    }
    checked();row.append(a,qty,tick);list.append(row);
  }
  list.scrollTop=y;
  showFocus();updateProgress();
}
function toggleExpand(){
  const active=document.querySelector('.center').classList.toggle('expanded');
  $('expand').innerHTML=icon(active?'shrink':'expand');
  $('expand').title=active?'退出展开 (Esc)':'展开画布 (F)';
  $('expand').setAttribute('aria-label',$('expand').title);
  resetZoom();
}
$('expand').onclick=toggleExpand;
$('undo').onclick=()=>travel(back,forward);$('redo').onclick=()=>travel(forward,back);
$('clearFocus').onclick=()=>{ui.focus=null;showFocus()};
$('mirror').onclick=()=>{
  keep();
  const {cols,rows,cells}=model;
  for(let r=0;r<rows;r++)for(let x=0;x<Math.floor(cols/2);x++){
    const a=r*cols+x,b=r*cols+cols-1-x;
    [cells[a],cells[b]]=[cells[b],cells[a]];
  }
  model.edited=true;
  repaint();
  say('已水平镜像');
};
$('reset').onclick=()=>{init(model.source,model.name,model.sample);say('已恢复初始图纸，可以撤销')};
$('palette').onchange=e=>regenerate({palette:+e.target.value});
$('remove').onchange=e=>regenerate({remove:e.target.checked});
$('limit').oninput=rangeVal;
$('limit').onchange=e=>regenerate({limit:e.target.valueAsNumber});
for(const id of ['cols','rows']){
  $(id).onchange=()=>sizeInput(id);
  $(id).onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
}
$('link').onclick=()=>{
  const before=oneEntry();
  model.linked=!model.linked;
  if(model.linked){
    const n=back.length,old=back.at(-1);
    sizeInput('cols');
    if(back.length!==n||old!==back.at(-1))back[back.length-1]=before;
    else keep(before);
  }else{keep(before);refresh()}
};
for(const b of $('views').children)b.onclick=()=>setMode(b.dataset.view);
for(const b of $('sizes').children)b.onclick=()=>{
  if(+b.dataset.size!==model.beadSize){keep();model.beadSize=+b.dataset.size;refresh()}
};
for(const b of document.querySelectorAll('[data-tool]'))b.onclick=()=>setTool(b.dataset.tool);
$('out').onclick=()=>zoomTo(ui.zoom/1.25);
$('in').onclick=()=>zoomTo(ui.zoom*1.25);
$('fit').onclick=$('percentage').onclick=resetZoom;
samples.forEach(({source,name},i)=>{
  const b=button('','',()=>init(source,name,i));
  b.setAttribute('aria-label',name);b.title=name;
  b.append(source);$('samples').append(b);
});
function localPoint(e){
  const {left,top}=board.getBoundingClientRect();
  const x=e.clientX-left,y=e.clientY-top;
  const {L,T,step}=ui.rect;
  const col=Math.floor((x-L)/step),row=Math.floor((y-T)/step);
  return {x,y,col,row,inside:row>=0&&row<model.rows&&col>=0&&col<model.cols};
}
function brush(p){
  const {col,row,inside}=p;
  if(!inside){gesture.last=null;return}
  const from=gesture.last||p;
  const length=Math.max(1,Math.abs(from.col-col),Math.abs(from.row-row));
  const fresh=ui.tool==='erase'?null:ui.ink;
  for(let j=1;j<=length;j++){
    const x=Math.round(from.col+(col-from.col)*j/length),y=Math.round(from.row+(row-from.row)*j/length),i=x+y*model.cols;
    const old=model.cells[i];
    if(old===fresh)continue;
    if(!gesture.modified){keep();gesture.modified=true}
    model.cells[i]=fresh;
    model.edited=true;model.done=model.done.filter(c=>c!==old&&c!==fresh);
  }
  gesture.last=p;repaint();
}
board.onpointerdown=e=>{
  if(gesture||!ui.rect||e.button!==0)return;
  const p=localPoint(e);
  if(ui.tool==='pick'){
    const code=p.inside&&model.cells[p.col+p.row*model.cols];
    if(code){ui.ink=code;setTool('pen');say('已吸取 '+code)}
    return;
  }
  board.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,start:p,x:ui.x,y:ui.y,move:ui.tool==='pan'};
  if(gesture.move)board.style.cursor='grabbing';else brush(p);
};
board.onpointermove=e=>{
  if(!ui.rect)return;
  const p=localPoint(e);
  $('inspect').hidden=ui.mode==='original'||!p.inside||!!gesture?.move;
  if(!$('inspect').hidden)$('inspect').textContent='第 '+(p.row+1)+' 行 · 第 '+(p.col+1)+' 列 · '+(model.cells[p.row*model.cols+p.col]||'空格');
  if(e.pointerId!==gesture?.id)return;
  if(gesture.move){
    ui.x=gesture.x+p.x-gesture.start.x;ui.y=gesture.y+p.y-gesture.start.y;repaint();
  }else brush(p);
};
board.onpointerleave=()=>$('inspect').hidden=true;
board.onlostpointercapture=board.onpointerup=board.onpointercancel=e=>{
  if(gesture?.id!==e.pointerId)return;
  if(gesture.modified)showInventory();
  if(ui.tool==='pan')board.style.cursor='grab';
  gesture=null;$('inspect').hidden=true;
};
board.addEventListener('wheel',e=>{
  if(!ui.rect||gesture)return;
  e.preventDefault();const p=localPoint(e);
  zoomTo(ui.zoom*(e.deltaY<0?1.14:1/1.14),p.x,p.y);
},{passive:false});
document.addEventListener('keydown',e=>{
  if($('dialog').open||gesture)return;
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='s'){
    e.preventDefault();e.target.blur();saveDraft();return;
  }
  if(e.target.matches('input[type=number],input[type=text],textarea'))return;
  if(e.ctrlKey||e.metaKey){
    if(k==='z'||k==='y'){
      e.preventDefault();
      if(k==='y'||e.shiftKey)travel(forward,back);else travel(back,forward);
    }
    return;
  }
  if(e.target.matches('input,select'))return;
  if(k==='escape'){
    if(ui.focus){ui.focus=null;showFocus()}
    else if(document.querySelector('.expanded'))toggleExpand();
    else setTool('pan');
  }
  if(k==='f')toggleExpand();
  if(k==='0')resetZoom();
  if(['v','b','e','i'].includes(k))setTool({v:'pan',b:'pen',e:'erase',i:'pick'}[k]);
});
new ResizeObserver(repaint).observe(board);
init(samples[0].source,samples[0].name,0);
