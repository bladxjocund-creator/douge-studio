const sprites = new Map();
function rgb(hex){
  return hex.slice(1).match(/../g).map(x=>parseInt(x,16));
}
function bead(code) {
  if(sprites.has(code))return sprites.get(code);
  const surface=makeCanvas(100,100),g=surface.getContext('2d');
  const base=rgb(MARD[code]);
  const shade=t=>'rgb('+base.map(v=>Math.round(t>=0?v+(255-v)*t:v*(1+t))).join(',')+')';
  function circle(x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=color;g.fill();
  }
  function blend(stops){
    const grad=g.createLinearGradient(24,5,69,93);
    stops.forEach(([s,t])=>grad.addColorStop(s,shade(t)));return grad;
  }
  g.shadowColor='rgba(60,36,16,.19)';g.shadowBlur=3;g.shadowOffsetY=3;
  circle(50,51,47.8,shade(-.28));
  g.shadowColor='transparent';
  circle(50,48.8,47.5,blend([[0,.22],[.12,.07],[.47,0],[.85,-.04],[1,-.14]]));
  g.beginPath();g.arc(50,48.8,44.6,Math.PI*1.12,Math.PI*1.57);
  g.lineWidth=3.4;g.lineCap='round';g.strokeStyle='rgba(255,255,255,.37)';g.stroke();
  circle(50,49,20,shade(.14));
  circle(50,48,18.6,shade(-.47));
  g.globalCompositeOperation='destination-out';circle(50,51.2,15,'black');
  sprites.set(code,surface);
  return surface;
}
function preview(state, flat=false){
  const {cols,rows,cells}=state;
  const u=flat?1:Math.min(72,Math.floor(2600/Math.max(cols,rows)));
  const surface=makeCanvas(cols*u,rows*u),g=surface.getContext('2d');
  g.imageSmoothingQuality='high';
  cells.forEach((code,i)=>{
    if(!code)return;
    const x=i%cols*u,y=Math.floor(i/cols)*u;
    if(flat){g.fillStyle=MARD[code];g.fillRect(x,y,1,1)}
    else g.drawImage(bead(code),x,y,u,u);
  });
  return surface;
}
const colorNames={
  G8:'巧克力',A6:'杏橙',A10:'橘橙',A11:'奶黄',H12:'米白',F14:'樱粉',A19:'珊瑚',F2:'莓红',F5:'正红',B17:'嫩绿',B7:'翠绿',A1:'浅黄',H7:'黑色',H2:'白色',H1:'近白',
  B23:'墨绿',B31:'浅绿',B32:'草绿',E12:'桃粉',A2:'奶白',A5:'明黄',C12:'藏蓝',C7:'海蓝',C6:'湖蓝',C3:'天蓝',F25:'玫红',E2:'浅粉'
};
function toneName(code){
  if(colorNames[code])return colorNames[code];
  const [r,g,b]=rgb(MARD[code]),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,avg=(hi+lo)/2;
  if(d<18||avg<28||avg>238)return avg>233?'白色':avg>180?'浅灰':avg>107?'灰色':avg>40?'深灰':'黑色';
  const h=((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360;
  if(h>12&&h<=48&&avg<140)return '棕色';
  const base=h<14||h>345?'红':h<=40?'橙':h<=68?'黄':h<=156?'绿':h<=189?'青':h<=251?'蓝':h<=292?'紫':'粉';
  return (avg>185?'浅':avg<90?'深':'')+base+(avg>185||avg<90?'':'色');
}
function gridInk(code){
  const [r,g,b]=rgb(MARD[code]);
  return .299*r+.587*g+.114*b>143?'#231c18':'#fff';
}
function stageRenderer(board,state,ui){
  const W=board.clientWidth,H=board.clientHeight;
  if(!W||!H)return;
  const dpr=Math.min(2.5,Math.max(1.5,window.devicePixelRatio||1));
  const pw=Math.round(W*dpr),ph=Math.round(H*dpr);
  if(board.width!==pw||board.height!==ph){board.width=pw;board.height=ph}
  const g=board.getContext('2d');
  g.setTransform(pw/W,0,0,ph/H,0,0);
  g.clearRect(0,0,W,H);
  const {cols,rows,cells}=state;
  const original=ui.mode==='original',numbered=ui.mode==='grid';
  const pad=numbered?35:W<500?12:22;
  const reserved=original?0:W<=440?49:68;
  const drawH=H-reserved;
  let step=Math.min((W-pad*2)/cols,(drawH-pad*2)/rows)*ui.zoom;
  const cx=W/2,cy=drawH/2+(!original?4:0);
  ui.x=Math.max(-cx-step*cols*.5+38,Math.min(cx+step*cols*.5-38,ui.x));
  ui.y=Math.max(-cy-step*rows*.5+38,Math.min(cy+step*rows*.5-38,ui.y));
  const L=cx+ui.x-cols*step/2,T=cy+ui.y-rows*step/2;
  ui.rect={L,T,step,cx,cy};
  if(!numbered) {
    const gap=original?16:step*Math.max(1,Math.ceil(10/step));
    const inc=gap>31?gap/Math.ceil(gap/22):gap;
    g.fillStyle='#e2ded6';
    const rad=Math.max(.88,Math.min(1.35,inc*.066));
    g.beginPath();
    for(let y=(T+step*.5)%inc;y<H;y+=inc)
      for(let x=(L+step*.5)%inc;x<W;x+=inc){
        g.moveTo(x+rad,y);g.arc(x,y,rad,0,2*Math.PI);
      }
    g.fill();
  }
  if(original){
    const src=state.source;
    const scale=ui.zoom*Math.min((W-2*pad)/src.width,(H-2*pad)/src.height);
    g.imageSmoothingEnabled=state.sample<0;
    g.imageSmoothingQuality='high';
    g.drawImage(src,cx+ui.x-src.width*scale/2,cy+ui.y-src.height*scale/2,src.width*scale,src.height*scale);return;
  }
  const x1=Math.max(0,Math.floor(-L/step)),x2=Math.min(cols,Math.ceil((W-L)/step));
  const y1=Math.max(0,Math.floor(-T/step)),y2=Math.min(rows,Math.ceil((H-T)/step));
  if(numbered){
    g.fillStyle='#fff';g.fillRect(L,T,cols*step,rows*step);
    g.textAlign='center';g.textBaseline='middle';
  }
  g.imageSmoothingQuality='medium';
  for(let y=y1;y<y2;y++) for(let x=x1;x<x2;x++){
    const code=cells[y*cols+x];if(!code)continue;
    const xx=L+x*step,yy=T+y*step;
    g.globalAlpha=ui.focus&&ui.focus!==code ? .13 : 1;
    if(numbered||step<4){
      g.fillStyle=MARD[code];g.fillRect(xx,yy,step+.2,step+.2);
      if(numbered&&step>=12){
        const font=Math.min(22,Math.max(7,step*(code.length>2 ? .44 : .53)));
        g.font='600 '+font+'px Arial';g.fillStyle=gridInk(code);
        g.fillText(code,xx+step/2,yy+step/2+font*.05,step-1);
      }
    }else g.drawImage(bead(code),xx,yy,step,step);
  }
  g.globalAlpha=1;
  if(numbered){
    g.font='600 10px Arial';
    for(const vertical of [true,false]){
      const n=vertical?cols:rows,end=vertical?rows:cols;
      for(let i=0;i<=n;i++){
        const p=(vertical?L:T)+i*step;
        const major=i%5===0||i===n;
        g.strokeStyle=major?'rgba(48,36,27,.5)':'rgba(48,36,27,.2)';
        g.lineWidth=major?1:.48;
        g.beginPath();
        g.moveTo(vertical?p:L,vertical?T:p);
        g.lineTo(vertical?p:L+end*step,vertical?T+end*step:p);
        g.stroke();
        const interval=step>=20?1:step>=4?5:10;
        if(i<n&&((i+1)%interval===0||!i)){
          const z=p+step/2;
          const a=vertical?Math.min(H-10,Math.max(10,T-13)):Math.min(W-15,Math.max(15,L-16));
          g.fillStyle='#fffdf8';g.fillRect((vertical?z:a)-9,(vertical?a:z)-6,18,12);
          g.fillStyle='#655d55';g.fillText(i+1,vertical?z:a,vertical?a:z);
        }
      }
    }
  }
}
