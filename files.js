// Local photo input, project persistence and downloads.
const dialog=$('dialog'),content=$('content');
function modal(name){
  $('modalTitle').textContent=name;
  content.replaceChildren();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function dismiss(){dialog.close()}
$('close').onclick=dismiss;
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
};
function option(id,title,detail,action){
  const btn=button('option','',action),info=el('div'),mark=el('span');
  mark.innerHTML=icon(id);info.append(el('strong','',title),el('small','',detail));
  btn.append(mark,info);btn.insertAdjacentHTML('beforeend',icon('right'));
  content.append(btn);return btn;
}
$('rename').onclick=()=>{
  modal('作品名称');
  const field=el('input','text');
  field.setAttribute('aria-label','作品名称');field.maxLength=48;field.value=model.name;
  const submit=button('btn main','确认',()=>{
    if(!field.value.trim()){field.focus();return}
    if(field.value.trim()!==model.name){keep();model.name=field.value.trim();refresh()}
    dismiss();
  });
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit.click()}};
  content.append(field,submit);field.select();
};
$('guide').onclick=()=>{
  modal('使用指南');
  content.innerHTML='<strong>1. 从图片开始</strong><p>拖入图片、点击导入或按 Ctrl + V 粘贴。主体清楚、背景简单的图片更容易还原。透明区域会留空。去背景只处理从边缘相连的相近纯色。</p>'+
  '<strong>2. 确定格数和配色</strong><p>宽高各支持 1 至 120 格。格数越多，细节和用豆量通常越多。调整尺寸、色卡、去背景或颜色上限会从原图重绘，重置进度和手绘内容。可用 Ctrl + Z 撤销。</p>'+
  '<strong>3. 画几笔，逐色拼</strong><p>滚轮缩放，手掌拖动画布。点击工具栏的色圆换色，画笔和橡皮可连续拖动。画笔模式下点清单换色，移动模式下点清单高亮。勾选已拼好的颜色记录进度。每格对应一颗豆，空格无需放豆。</p>'+
  '<strong>4. 保存与导出</strong><p>按 Ctrl + S 或在「我的图纸」里手动保存。图片只在本机处理。不同浏览器、文件路径或版本的存档可能不互通，清理浏览数据也可能丢失存档。建议下载 .douge 工程文件备份，可随时拖回继续编辑。</p>'+
  '<small>尺寸按格数与所选规格估算。使用 HansBug 整理的 MARD 社区参考色卡，色名仅用于辨认，实物颜色及材质请按手头色卡核对。</small>';
};
$('swatch').onclick=()=>{
  modal('选择画笔颜色');
  const input=el('input','text'),chips=el('div');chips.id='chips';
  input.placeholder='搜索色号或颜色，如 A6、红';input.setAttribute('aria-label','搜索色号');
  const available=Object.keys(MARD).slice(0,model.palette);
  const codes=[...new Set([...counts.map(([c])=>c),...available])];
  function search(){
    const query=input.value.trim().toUpperCase();
    chips.replaceChildren();
    for(const code of codes){
      if(!code.includes(query)&&!toneName(code).includes(query)&&!MARD[code].includes(query))continue;
      const b=button('','',()=>{ui.ink=code;dismiss();setTool('pen')});
      b.title=code+' · '+toneName(code)+' · '+MARD[code];
      const dot=el('span','dot');dot.style.background=MARD[code];b.append(dot,code);selected(b,ui.ink===code);
      chips.append(b);
    }
    if(!chips.childElementCount){const tip=el('p','','没有匹配的色号');tip.style.gridColumn='1 / -1';chips.append(tip)}
  }
  input.oninput=search;
  content.append(input,el('small','','已用色号排在前面。手绘可以添加自动配色以外的颜色。'),chips);
  search();
};
function download(blob,suffix){
  const a=document.createElement('a'),href=URL.createObjectURL(blob);
  a.href=href;
  a.download=(model.name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').trim()||'拼豆作品')+'-'+suffix;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(href),60000);
}
function csv(){
  const lines=['MARD色号,参考色名,HEX,数量(颗),规格(mm),已完成',...counts.map(([code,n])=>
    [code,toneName(code),MARD[code],n,model.beadSize,model.done.includes(code)?'是':'否'].join(','))];
  lines.push('合计,,,'+total+',,');
  download(new Blob(['\ufeff',lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),'用豆清单.csv');
}
function exportImage(kind){
  dismiss();
  if(!total)return say('画布为空，请先添加拼豆');
  try{
    const data={...model,counts,colors:MARD};
    if(kind!=='sheet')data.art=preview(model);
    const surface=kind==='art'?data.art:StudioExport[kind](data);
    surface.toBlob(blob=>{
      if(blob)download(blob,{art:'透明成品.png',sheet:'色号图纸.png',poster:'分享海报.png'}[kind]);
      else say('图片生成失败，请减小尺寸后重试');
      surface.width=surface.height=1;
    },'image/png');
  }catch(e){say('图片生成失败，请使用新版 Edge 或 Chrome 重试')}
}
$('csv').onclick=csv;
$('export').onclick=()=>{
  modal('导出作品');
  option('grid','高清色号图纸','含坐标、每格色号和用豆清单 · PNG',()=>exportImage('sheet'));
  option('video','竖屏拼豆视频','9 秒无声动画 · 1080 × 1920 MP4',exportVideo);
  option('poster','竖版分享海报','原图与成品对比 · 1080 × 1920 PNG',()=>exportImage('poster'));
  option('bead','透明背景成品','保留拼豆质感，适合做贴纸 · PNG',()=>exportImage('art'));
  option('layers','用豆清单','色号、数量和完成状态 · CSV',()=>{dismiss();csv()});
  option('save','可编辑工程文件','包含原图、设置和拼制进度 · .douge',()=>{dismiss();backup()});
};
function filePicker(){dismiss();$('file').click()}
$('upload').onclick=filePicker;
$('file').onchange=e=>{const file=e.target.files[0];if(file)loadFile(file);e.target.value=''};
let entered=0;
window.addEventListener('dragenter',e=>{
  if(e.dataTransfer.types.includes('Files')){
    e.preventDefault();entered++;if(!dialog.open)$('drop').hidden=false;
  }
});
window.addEventListener('dragover',e=>e.preventDefault());
window.addEventListener('dragleave',()=>{if(--entered<=0){entered=0;$('drop').hidden=true}});
window.addEventListener('drop',e=>{
  e.preventDefault();entered=0;$('drop').hidden=true;
  if(e.dataTransfer.files[0]&&!dialog.open)loadFile(e.dataTransfer.files[0]);
});
window.addEventListener('paste',e=>{
  if(dialog.open||e.target.matches?.('input[type=number],input[type=text],textarea'))return;
  const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));
  if(file){e.preventDefault();loadFile(file)}
});
async function decode(url){
  const img=new Image();
  img.src=url;
  await img.decode();
  if(!img.naturalWidth||!img.naturalHeight||img.naturalHeight*img.naturalWidth>80000000)throw Error('图片像素过大或无法读取，请换一张较小的图片');
  const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  const surface=makeCanvas(Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)));
  const g=surface.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingQuality='high';g.drawImage(img,0,0,surface.width,surface.height);
  return surface;
}
async function loadFile(file){
  if(loading||gesture)return;
  if(file.size>32*1024*1024)return say('文件超过 32 MB，请先缩小图片');
  loading=true;
  try{
    if(/\.(douge|json)$/i.test(file.name)){
      await openRecord(JSON.parse(await file.text()));
      return;
    }
    if(!/^image\/(png|jpe?g|gif|webp|bmp)$/i.test(file.type)&&!(/\.(png|jpe?g|gif|webp|bmp)$/i.test(file.name)&&!file.type))
      return say('请导入 JPG、PNG、WebP 图片或 .douge 工程文件');
    const url=URL.createObjectURL(file);
    try{
      const src=await decode(url);
      init(src,file.name.replace(/\.[^.]+$/,'').slice(0,48)||'新作品');
      if(window.innerWidth<=700)document.querySelector('.center').scrollIntoView({block:'start'});
      say('图纸已生成，共 '+total+' 颗');
    }finally{URL.revokeObjectURL(url)}
  }catch(e){say('无法读取文件。请确认图片或工程文件完整有效。')}
  finally{loading=false}
}
function serialize(){
  return {...model,source:model.source.toDataURL('image/png'),format:'douge-v1'};
}
function backup(){
  download(new Blob([JSON.stringify(serialize())],{type:'application/json;charset=utf-8'}),'工程.douge');
}
async function openRecord(data){
  const {format,source,name,cols,rows,cells,done,beadSize,limit,palette,remove,sample,linked,edited}=data;
  const valid=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
  const permitted=new Set(Object.keys(MARD).slice(0,Number(palette)));
  const validCode=code=>permitted.has(code);
  if(format!=='douge-v1'||typeof source!=='string'||!source.startsWith('data:image/png;base64,')||
     !valid(cols,1,120)||!valid(rows,1,120)||!valid(limit,2,48)||!valid(sample,-1,samples.length-1)||
     ![221,291].includes(palette)||![2.6,5].includes(beadSize)||!Array.isArray(cells)||cells.length!==cols*rows||
     !cells.every(c=>c===null||validCode(c))||!Array.isArray(done)||done.length>palette||!done.every(validCode)||
     typeof name!=='string'||!name.trim()||name.length>48)throw Error('Invalid file');
  const canvas=await decode(source);
  keep();
  model={source:canvas,name,cols,rows,cells,done:[...new Set(done)],beadSize,limit,palette,sample,remove:!!remove,linked:!!linked,edited:!!edited};
  ui.focus=null;setMode('beads');refresh();say('已打开「'+name+'」');
}
function libraryTask(action){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('douge-studio-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('drafts',{keyPath:'id',autoIncrement:true});
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('drafts','readwrite');
      const operation=action(tx.objectStore('drafts'));
      tx.oncomplete=()=>{db.close();resolve(operation.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
async function saveDraft(){
  dismiss();
  try{
    const data={time:Date.now(),project:serialize(),thumb:preview(model,true).toDataURL()};
    await libraryTask(store=>store.add(data));
    say('已保存到本机的「我的图纸」');
  }catch{
    modal('本地存储不可用');
    content.append(el('p','','浏览器限制了存储或磁盘空间不足。下载工程文件可保留图纸和进度。'));
    option('download','下载工程文件','稍后拖回软件即可继续编辑',()=>{dismiss();backup()});
  }
}
async function library(){
  modal('我的图纸');
  option('save','保存当前图纸','在此浏览器中另存一份，保留编辑和进度',saveDraft);
  option('folder','打开工程文件','从电脑导入 .douge 文件',filePicker);
  const status=el('small','','读取本机图纸中…');content.append(status);
  try{
    const saves=await libraryTask(store=>store.getAll());
    if(!status.isConnected)return;
    status.textContent=saves.length?'本机图纸 · '+saves.length+' 份':'这里还没有存档。关闭前记得保存，或下载工程文件备份。';
    const rows=el('div','drafts');content.append(rows);
    for(const item of saves.reverse()){
      const open=button('open','',async()=>{
        dismiss();
        try{await openRecord(item.project)}catch{say('存档读取失败')}
      });
      const img=el('img'),caption=el('span','',item.project.name);
      img.alt='';img.src=item.thumb;
      caption.append(el('small','',new Date(item.time).toLocaleString('zh-CN',{hour12:false})));
      open.append(img,caption);
      const del=button('icon','',()=>{
        modal('删除此存档？');
        content.append(el('p','','将从本机删除「'+item.project.name+'」的这个版本。当前画布会保留。'));
        content.append(button('btn main','确认删除',async()=>{
          try{await libraryTask(store=>store.delete(item.id));library()}catch{dismiss();say('删除失败')}
        }),button('btn line','取消',library));
      });
      del.title='删除此版本';del.setAttribute('aria-label',del.title);del.innerHTML=icon('trash');rows.append(open,del);
    }
  }catch{status.textContent='当前浏览器不支持本地存档，请在「导出图纸」里下载工程文件。'}
}
$('library').onclick=library;
