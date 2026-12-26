// One silent constant-frame-rate AVC track. WebCodecs supplies length-prefixed
// NAL units and the avcC decoder config. Baseline profile keeps decode order.
const videoStudio=(()=>{
  const fps=24,seconds=9,frames=seconds*fps,width=1080,height=1920;
  function mp4(chunks,config) {
    const bytes=(...a)=>Uint8Array.from(a);
    const u16=n=>bytes(n>>>8,n),u32=n=>bytes(n>>>24,n>>>16,n>>>8,n);
    const str=s=>new TextEncoder().encode(s);
    const blank=n=>new Uint8Array(n);
    function join(...parts){
      const output=blank(parts.reduce((n,b)=>n+b.length,0));
      let pos=0;
      for(const b of parts){output.set(b,pos);pos+=b.length}
      return output;
    }
    const box=(type,...parts)=>{
      const payload=join(...parts);
      return join(u32(payload.length+8),str(type),payload);
    };
    const full=(type,flags,...parts)=>box(type,u32(flags),...parts);
    const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
    const matrix=join(u32(65536),blank(12),u32(65536),blank(12),u32(0x40000000));
    const mvhd=full('mvhd',0,blank(8),u32(fps),u32(frames),u32(65536),u16(256),blank(10),matrix,blank(24),u32(2));
    const tkhd=full('tkhd',7,blank(8),u32(1),blank(4),u32(frames),blank(16),matrix,u32(width<<16),u32(height<<16));
    const mdhd=full('mdhd',0,blank(8),u32(fps),u32(frames),u16(0x55c4),u16(0));
    const hdlr=full('hdlr',0,u32(0),str('vide'),blank(12),str('VideoHandler\0'));
    const vmhd=full('vmhd',1,blank(8));
    const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
    const codec=box('avc1',blank(6),u16(1),blank(16),u16(width),u16(height),u32(72<<16),u32(72<<16),
      blank(4),u16(1),blank(32),u16(24),u16(65535),box('avcC',config));
    const keys=chunks.flatMap((c,i)=>c.key?[u32(i+1)]:[]);
    const table=offset=>box('stbl',
      full('stsd',0,u32(1),codec),
      full('stts',0,u32(1),u32(frames),u32(1)),
      full('stss',0,u32(keys.length),...keys),
      full('stsc',0,u32(1),u32(1),u32(frames),u32(1)),
      full('stsz',0,u32(0),u32(frames),...chunks.map(c=>u32(c.bytes.length))),
      full('stco',0,u32(1),u32(offset)));
    const movie=offset=>box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,table(offset)))));
    const moov=movie(ftyp.length+movie(0).length+8);
    const media=chunks.map(c=>c.bytes);
    return new Blob([ftyp,moov,u32(8+media.reduce((n,b)=>n+b.length,0)),str('mdat'),...media],{type:'video/mp4'});
  }
  function animate(data) {
    const {cols,rows,cells,source,name,counts}=data;
    const surface=makeCanvas(width,height),g=surface.getContext('2d',{alpha:false});
    const base=makeCanvas(width,height),b=base.getContext('2d',{alpha:false});
    const ink='#432f27',red='#f65b45',light='#fff9ef';
    const unit=880/Math.max(cols,rows);
    const X=540-unit*cols/2,Y=884-unit*rows/2;
    const font=' "Segoe UI","Microsoft YaHei","PingFang SC",sans-serif';
    function text(ctx,t,x,y,px,color=ink,weight=700,align='left',max=900){
      ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=weight+' '+px+'px'+font;
      ctx.fillStyle=color;ctx.fillText(t,x,y,max);
    }
    function box(ctx,x,y,w,h,r,col){
      ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    }
    function star(ctx,x,y,r,color){
      ctx.fillStyle=color;
      ctx.fillRect(x-r,y-r*.17,2*r,r*.34);ctx.fillRect(x-r*.17,y-r,r*.34,r*2);
      ctx.fillRect(x-r*.5,y-r*.5,r,r);
    }
    function title(s){return Array.from(s).length>13?Array.from(s).slice(0,12).join('')+'…':s}
    b.fillStyle='#fff1dd';b.fillRect(0,0,width,height);
    b.fillStyle='#f9e3c6';
    for(let i=0;i<height;i+=68){
      b.fillRect(i,0,2,height);b.fillRect(0,i,width,2);
    }
    box(b,72,137,256,72,36,red);
    b.fillStyle=light;
    for(const p of [[0,1],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2],[2,3],[3,1],[3,2],[3,3],[3,4],[4,0],[4,1],[4,2],[4,3],[5,0],[5,1],[5,2],[6,1]])b.fillRect(101+p[0]*6,158+p[1]*6,6,6);
    text(b,'豆格工坊',160,173,32,light);
    text(b,cols+' × '+rows+' 格',995,173,37,'#785e51',600,'right');
    b.save();b.shadowColor='#66341c1f';b.shadowBlur=30;b.shadowOffsetY=16;
    box(b,62,406,956,956,55,'#fffefa');b.restore();
    b.fillStyle='#e9e3db';
    const dots=unit*Math.max(1,Math.ceil(14/unit));
    b.beginPath();
    for(let y=Y+unit/2;y<Y+unit*rows;y+=dots)for(let x=X+unit/2;x<X+unit*cols;x+=dots){
      b.moveTo(x+2.4,y);b.arc(x,y,2.4,0,Math.PI*2);
    }
    b.fill();
    star(b,93,424,43,'#ffac28');star(b,156,397,17,'#fc7c5d');
    star(b,979,1356,36,'#fc7c5d');
    const parts=[];
    for(let i=0;i<cells.length;i++)if(cells[i]){
      const x=i%cols,y=Math.floor(i/cols);
      const delay=(rows-y-.5)/rows*.72+x/cols*.19+((i*17)%23)/230;
      parts.push({sprite:bead(cells[i]),x:X+x*unit,y:Y+y*unit,delay});
    }
    parts.sort((a,b)=>a.delay-b.delay);
    const n=parts.length;
    const limit=t=>Math.max(0,Math.min(1,t));
    const smooth=t=>{t=limit(t);return t*t*(3-2*t)};
    let settled=0;
    return frame=>{
      const time=frame/fps,progress=limit((time-1.6)/5.2);
      const nDone=Math.floor(progress*n);
      while(settled<nDone){
        const p=parts[settled++];
        b.drawImage(p.sprite,p.x,p.y,unit,unit);
      }
      g.drawImage(base,0,0);
      const end=time>=6.8;
      const intro=time<1.43;
      const heading=intro?'这张图能拼几颗豆？':end?title(name):'一颗一颗，拼起来';
      text(g,heading,72,303,Math.min(88,926/Array.from(heading).length),ink);
      if(time<1.58){
        const scale=(.92+.08*smooth(time/1.3))*856/Math.max(source.width,source.height);
        const w=source.width*scale,h=source.height*scale;
        g.save();g.globalAlpha=1-smooth((time-1.21)/.37);
        g.imageSmoothingEnabled=data.sample<0;
        g.drawImage(source,540-w/2,884-h/2,w,h);
        g.restore();
      }
      if(!end&&time>1.33){
        g.save();g.beginPath();g.roundRect(62,406,956,956,55);g.clip();
        for(let i=nDone;i<n;i++){
          const p=parts[i];
          const advance=(i+1)*5.2/n+1.6-time;
          if(advance>.27)break;
          const k=limit(advance/.27);
          g.globalAlpha=1-k*k;
          g.drawImage(p.sprite,p.x+Math.sin(i*23)*k*34,p.y-135*k*k,unit,unit);
        }
        g.restore();
      }
      const headline=intro?'原图':end?'一共 '+n+' 颗！':'已拼 '+nDone+' 颗';
      text(g,headline,82,1470,59,red);
      text(g,counts.length+' 色  ·  '+data.beadSize+' mm',986,1470,45,ink,600,'right');
      box(g,82,1550,916,23,12,'#eadac8');
      if(progress>0)box(g,82,1550,916*progress,23,12,red);
      const shown=counts.slice(0,12);
      shown.forEach(([code],i)=>{
        const bounce=end?Math.sin(limit((time-6.8-i*.034)/.35)*Math.PI)*16:0;
        g.drawImage(bead(code),82+i*72,1622-bounce,54,54);
      });
      if(end){
        const age=time-6.8;
        for(let j=0;j<24;j++){
          const t=age-j%5*.047;
          if(t<0||t>1.65)continue;
          const angle=(j+1)*2.4,radius=320+295*t;
          g.save();g.translate(540+Math.cos(angle)*radius,855+Math.sin(angle)*radius+100*t*t);
          g.rotate(angle+t*5);g.globalAlpha=smooth(t/.18)*(1-smooth((t-.95)/.7));
          box(g,-6,-15,12,30,4,[red,'#f9bd2b','#75b88e','#89b6dc'][j%4]);g.restore();
        }
      }
      return surface;
    };
  }
  async function create(data,update,cancel){
    if(!window.VideoEncoder||!window.VideoFrame)throw Error('浏览器不支持视频编码，请使用新版 Edge 或 Chrome');
    const settings={codec:'avc1.420028',width,height,framerate:fps,bitrate:7800000,latencyMode:'realtime',avc:{format:'avc'}};
    let found=false;
    for(const mode of ['prefer-software','no-preference']){
      settings.hardwareAcceleration=mode;
      if((await VideoEncoder.isConfigSupported(settings)).supported){found=true;break}
    }
    if(!found)throw Error('这台设备暂不支持 H.264 编码，请改用竖版海报');
    const chunks=[];let config,problem;
    const encoder=new VideoEncoder({
      output(chunk,meta){
        if(meta?.decoderConfig?.description)config=new Uint8Array(meta.decoderConfig.description);
        const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);
        chunks.push({key:chunk.type==='key',timestamp:chunk.timestamp,bytes});
      },
      error(error){problem=error}
    });
    try{
      encoder.configure(settings);
      const render=animate(data);
      for(let i=0;i<frames;i++){
        if(cancel())return null;
        if(problem)throw problem;
        const frame=new VideoFrame(render(i),{timestamp:Math.round(i*1000000/fps)});
        try{encoder.encode(frame,{keyFrame:i%48===0})}finally{frame.close()}
        if(i%4===0)update(i/frames);
        do{await new Promise(resolve=>setTimeout(resolve,0))}while(encoder.encodeQueueSize>4&&!problem&&!cancel());
      }
      await encoder.flush();
      if(cancel())return null;
      if(!config||chunks.length!==frames||chunks.some((c,i)=>i&&c.timestamp<=chunks[i-1].timestamp))throw Error('视频编码未完成，请关闭其他占用较大的应用后重试');
      return mp4(chunks,config);
    }finally{if(encoder.state!=='closed')encoder.close()}
  }
  return {create};
})();
async function exportVideo(){
  if(!total){dismiss();return say('画布为空，请先添加拼豆')}
  modal('正在生成竖屏视频');
  const info=el('p','','准备拼豆动画…'),bar=el('div','track'),progress=el('div');
  bar.append(progress);
  const stop=()=>!info.isConnected||!dialog.open;
  content.append(info,bar,el('small','','请保持窗口打开。视频只在本机生成，不含音乐。'),button('btn line','取消',dismiss));
  try{
    const blob=await videoStudio.create({...model,counts},k=>{
      progress.style.width=(k*100)+'%';info.textContent='生成中 '+Math.round(k*100)+'%';
    },stop);
    if(blob&&!stop()){dismiss();download(blob,'拼豆过程.mp4');say('已生成 9 秒竖屏视频')}
  }catch(e){
    if(!stop()){dismiss();say(/[\u4e00-\u9fa5]/.test(e.message)?e.message:'视频生成失败，请尝试使用新版 Edge 或 Chrome')}
  }
}
