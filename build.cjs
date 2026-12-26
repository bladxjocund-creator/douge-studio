const fs=require('node:fs'),path=require('node:path');
const file=f=>path.resolve(__dirname,f);
const read=f=>fs.readFileSync(file(f),'utf8');
const logo=[
  '................',
  '..rrr......rrr..',
  '.rrrrr....rrrrr.',
  '.rrrrrrrrrrrrrr.',
  '.rrrrrrrrrrrrrr.',
  'rrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrr',
  'rrrwwrrrrrrwwrrr',
  'rrrwwrrrrrrwwrrr',
  'rrrwwrrrrrrwwrrr',
  'rrrrrrrwwrrrrrrr',
  'rrrrrrrwwrrrrrrr',
  '.rrrrrrrrrrrrrr.',
  '..rrrrrrrrrrrr..',
  '....rrrrrrrr....',
  '................'
];
const color={r:'#fc6147',w:'#fff9eb'};
const rects=logo.map((row,y)=>[...row].map((v,x)=>v==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+color[v]+'"/>').join('')).join('');
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'+rects+'</svg>';
const iconSize=64,mask=iconSize**2/8,px=iconSize**2*4;
const buf=Buffer.alloc(22+40+px+mask);
buf.writeUInt16LE(1,2);buf.writeUInt16LE(1,4);buf[6]=buf[7]=iconSize;
buf.writeUInt16LE(1,10);buf.writeUInt16LE(32,12);buf.writeUInt32LE(buf.length-22,14);buf.writeUInt32LE(22,18);
buf.writeUInt32LE(40,22);buf.writeUInt32LE(iconSize,26);buf.writeUInt32LE(iconSize*2,30);buf.writeUInt16LE(1,34);buf.writeUInt16LE(32,36);buf.writeUInt32LE(px,42);
for(let i=0;i<iconSize**2;i++){
  const hex=color[logo[15-Math.floor(i/iconSize/4)][Math.floor(i%iconSize/4)]];
  if(hex)buf.writeUInt32LE(parseInt('ff'+hex.slice(1),16),62+4*i);
  else buf[62+px+Math.floor(i/8)]|=1<<(7-i%8);
}

fs.writeFileSync(file('brand.ico'),buf);
const data={
  BRAND:svg,ICON:encodeURIComponent(svg),CSS:read('style.css'),LICENSE:read('palette-source.txt'),
  JS:['palette','icons','samples','convert','render','exports','studio','files','video'].map(n=>read(''+n+'.js')).join('\n\n')
};
new Function(data.JS);
const html=read('index.html').replace(/%%(\w+)%%/g,(_,key)=>data[key]);
fs.mkdirSync(file('outputs'),{recursive:true});
fs.writeFileSync(file('outputs/豆格工坊.html'),html);
console.log('Built offline app, '+Buffer.byteLength(html)+' bytes.');

