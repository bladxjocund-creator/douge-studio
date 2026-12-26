// Original, hand-drawn pixel patterns. Each source pixel is exactly one bead.
function makeCanvas(w,h){
  const canvas = document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas;
}
function examples(){
  const set=[];
  let c,g,inks;
  function start(name,n,bg,map){
    c=makeCanvas(n,n);g=c.getContext('2d',{willReadFrequently:true});inks=map;
    set.push({name,source:c,bg});
  }
  function fill(key,x,y,w=1,h=1){
    g.fillStyle=MARD[inks[key]];g.fillRect(x,y,w,h);
  }
  function stamp(x,y,lines){
    lines.forEach((s,j)=>Array.from(s).forEach((ch,i)=>{if(ch!=='.')fill(ch,x+i,y+j)}));
  }
  function oval(key,cx,cy,rx,ry){
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)
      if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)fill(key,x,y);
  }
  function strokeEdge(key){
    const bytes=g.getImageData(0,0,c.width,c.height).data;
    const check=(x,y)=>x>=0&&x<c.width&&y>=0&&y<c.height&&bytes[4*(x+y*c.width)+3];
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)
      if(!check(x,y)&&(check(x-1,y)||check(x+1,y)||check(x,y+1)||check(x,y-1)))fill(key,x,y);
  }
  start('草莓小橘',36,'#fff1e4',{k:'G8',o:'A6',a:'A10',y:'A11',w:'H12',v:'H2',p:'F14',b:'A19',r:'F2',d:'F5',g:'B17',l:'B7',s:'A1'});
  stamp(22,17,[
    '........oooo','.......owwww','......owwwwww','......owwwwww',
    '......oooooo','......aaaaaa','.......aaaaa','.......ooooo',
    '......oooooo','.....aaaaoo','...ooaaaaoo','..ooooaaaa','..oooooao',
    'oooooooo','oooooo'
  ]);
  oval('a',15.5,25,11.8,7.7);
  oval('o',15.5,24,10.8,7.7);
  oval('w',15.5,24,7.2,7.9);
  for(const reflect of [false,true]){
    const draw=(x,y,lines)=>stamp(reflect?32-x-lines[0].length:x,y,reflect?lines.map(str=>[...str].reverse().join('')):lines);
    draw(4,2,[
      '.ooo....','.oyoo...','ooyyoo..','ooppaoo.','oppppaoo','opppppao',
      'oppppppo','oppppooo','oppooooo','oooooooo'
    ]);
    draw(5,29,['.kkkkkk.','koowwwwk','kowwwwww','kwwkwkww','.kkkkkkk']);
  }
  const bounds=[ [11,20],[9,22],[7,24],[6,25],[5,26],[4,27],[3,28],[3,28],[2,29],[2,29],[2,29],[2,29],[3,28],[4,27],[5,26],[7,24],[10,21] ];
  bounds.forEach(([a,b],n)=>fill('o',a,6+n,b-a+1));
  stamp(10,6,['..a.aaaa.a..','.aa.aaaa.aa.','.aa.aaaa.aa.','.aa..aa..aa.','.....aa.....']);
  for(const x of [3,26]) {fill('a',x,13,3);fill('a',x===3?2:27,16,3)}
  ;[[14,17],[13,18],[11,20],[8,23],[6,25],[5,26],[5,26],[6,25],[8,23],[11,20]].forEach(([a,b],n)=>fill('w',a,12+n,b-a+1));
  for(const x of [8,21]) stamp(x,13,['kkk','vkk','kkk','kkk']);
  fill('b',5,17,4,2);fill('b',23,17,4,2);
  stamp(12,16,['...kk...','...bb...','k..kk..k','.kk..kk.']);
  fill('k',8,22,4);fill('k',20,22,4);
  fill('k',6,21,2);fill('k',24,21,2);
  fill('a',5,24,3);fill('a',24,24,3);
  fill('a',5,27,3);fill('a',24,27,3);
  stamp(9,20,[
    '......kk......','..kkkkggkkkk..','.kggggggggggk.','..kklgggglkk..',
    '.krrkkggkkrrk.','krrrrrkkrrrrdk','krrsrrrrrrsrdk','krrrrrrsrrrrdk',
    '.krrsrrrrsrdk.','..krrrrrrrdk..','...krrsrrdk...','....krrddk....',
    '.....kddk.....','......kk......'
  ]);
  stamp(6,24,['.kkkk.','kwwwwk','kwwwvk','kwwwwk','.kkkk.']);
  stamp(20,24,['.kkkk.','kwwwwk','kvwwwk','kwwwwk','.kkkk.']);
  strokeEdge('k');

  start('荷叶蛙蛙',30,'#eaf6e7',{k:'B23',m:'B31',d:'B32',w:'A2',p:'A19',v:'H2',f:'E12',g:'B7',y:'A5'});
  oval('g',14.5,24,12.4,3);
  fill('k',6,23,18,2);oval('m',14.5,19,9,6.5);oval('w',14.5,20,6.3,4.5);
  for(const x of [5,19])stamp(x,21,['.kkk..','kmmmk.','kmmmmk','kmkmkm','.kkkk.']);
  oval('k',14.5,13,12.4,7.7);oval('d',14.5,13,12.4,6.7);oval('m',14.5,12,12.2,6.5);
  for(const x of [8,21]){
    oval('m',x,8,4.8,5.3);oval('w',x,8,3.7,3.8);oval('k',x,8.5,2.4,2.7);fill('v',x-1,7);
    fill('p',x-2,13,4,2);
  }
  stamp(11,13,['k......k','.kk..kk.','...kk...']);
  stamp(20,3,['..ff..','ffffff','ffyyff','.fyyf.','.ffff.']);
  strokeEdge('k');
  start('蓝鲸泡泡',28,'#e7f2fe',{k:'C12',d:'C7',m:'C6',w:'H2',a:'C3',p:'F14'});
  stamp(17,10,['........a','.......ma','..mmm.mmm','...mmmmm.','...dmmm..','..ddmm...','.ddmmm...','ddmmm....','dmmm.....']);
  oval('d',11.5,15.5,10.3,8.6);oval('m',11.5,14,10.3,7.2);
  stamp(4,9,['...aaaa.','..aaa...','.aa.....']);
  stamp(2,17,['wwww..............','wwwwwwwwwwwwwwwwww','.wwwwwwwwwwwwwwww.','..wwwwwwwwwwwwww..','...wwwwwwwwwwww...','.....wwwwwwwww....','......wwwwwww.....']);
  stamp(3,16,['k...k','.kkk.']);fill('k',8,13,3,3);fill('w',8,13);fill('p',10,16,3,2);
  stamp(13,17,['.kkkk.','kmmdk.','kmmmdk','.kmmmk','..kkk.']);
  stamp(7,2,['.aa...aa.','aaaa.aaaa','...aaa...','....a....','....a....']);
  strokeEdge('k');
  start('樱桃蝴蝶结',30,'#fcebf1',{k:'G8',a:'F25',r:'F2',d:'F5',w:'H2',g:'B32',l:'B13',p:'E12',f:'E2'});
  for(let k=0;k<12;k++){
    fill('g',14-Math.floor(k*.53),6+k,2);
    fill('g',15+Math.floor(k*.56),6+k,2);
  }
  for(const [x,y] of [[8,19],[21,21]]){
    oval('d',x,y,6,5.8);oval('r',x-1,y-1,4.8,4.7);
    stamp(x-4,y-4,['..ww','.ww.','.w..']);
    stamp(x-2,y,['k...k','..k..']);
  }
  stamp(7,2,['pppp........pppp','pfffpp....ppfffp','pfffffkkkkfffffp','pffppkffffkppffp','pfffpkffffkpfffp','ppppp.kppk.ppppp','....pp.kk.pp....','...pp......pp...']);
  strokeEdge('k');
  return set;
}
