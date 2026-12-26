const StudioExport = (() => {
  const ink = '#302b29', coral = '#fa614c', muted = '#796b62';
  const type = 'Arial, "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
  const total = counts => counts.reduce((n, [, qty]) => n + qty, 0);
  const cm = (n, mm) => +(n * mm / 10).toFixed(2);
  const size = ({cols, rows, beadSize}) => cm(cols, beadSize) + ' × ' + cm(rows, beadSize);
  function setup(w, h, bg) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d', {alpha:false});
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.textBaseline = 'middle';
    return c;
  }
  function label(c, str, x, y, px, weight = 600, color = ink, align = 'left', maxWidth = Infinity) {
    c.font = weight + ' ' + px + 'px ' + type;
    c.fillStyle = color;
    c.textAlign = align;
    str = String(str);
    if (maxWidth !== Infinity && c.measureText(str).width > maxWidth) {
      const letters = Array.from(str);
      while (letters.length && c.measureText(letters.join('') + '…').width > maxWidth) letters.pop();
      str = letters.join('') + '…';
    }
    c.fillText(str, x, y);
  }
  function box(c, x, y, w, h, r, fill, stroke) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.lineWidth = 2;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function motif(c, x, y, unit, color, star = false) {
    const mask = star ? ['0001000','0001000','0011100','1111111','0011100','0001000','0001000']
      : ['01100110','11111111','11111111','11111111','01111110','00111100','00011000'];
    c.fillStyle = color;
    mask.forEach((row, j) => [...row].forEach((v, i) => {
      if (v === '1') c.fillRect(x+i*unit, y+j*unit, unit, unit);
    }));
  }
  function contrast(hex) {
    const [r,g,b] = hex.slice(1).match(/../g).map(a => {
      const v = parseInt(a,16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return r*.2126 + g*.7152 + b*.0722 > .19 ? '#14100d' : '#fff';
  }
  function swatch(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI*2);
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = 'rgba(45,28,18,.17)';
    c.lineWidth = Math.max(1.4, r*.055);
    c.stroke();
    c.beginPath();
    c.arc(x, y, r*.34, 0, Math.PI*2);
    c.fillStyle = '#fffaf3';
    c.fill();
    c.stroke();
  }
  function sheet(d) {
    const {cols, rows, cells, colors, counts, beadSize} = d;
    const cell = Math.min(150, Math.max(32, Math.floor(2340 / Math.max(cols, rows))));
    const gridW = cell*cols, gridH = cell*rows;
    const s = Math.min(1.55, Math.max(1, gridW / 1740));
    const pad = Math.ceil(56*s), rim = Math.ceil(46*s);
    const w = Math.max(1440, gridW + 2*(pad + rim));
    const left = Math.floor((w - gridW)/2), top = Math.round(238*s);
    const listTop = top + gridH + Math.round(151*s);
    const perRow = Math.max(1, Math.floor((w - pad*2) / (214*s)));
    const itemW = (w - pad*2) / perRow, itemH = Math.ceil(62*s);
    const c = setup(w, listTop + Math.ceil(counts.length / perRow)*itemH + pad, '#ffffff');
    const title = String(d.name || '未命名作品').trim().slice(0,120);
    const u = Math.round(4*s);
    motif(c, pad, Math.round(38*s), u, coral);
    label(c, '豆格工坊   /   拼豆图纸', pad + 8*u + 14*s, 54*s, 24*s);
    label(c, 'MARD 色卡    ·    每 5 格加粗', w - pad, 54*s, 23*s, 500, muted, 'right');
    label(c, title, pad, 126*s, 50*s, 700, ink, 'left', w - 2*pad - 630*s);
    label(c, cols + ' × ' + rows + ' 格    ·    ' + beadSize + ' mm    ·    约 ' + size(d) + ' cm',
      w - pad, 128*s, 25*s, 600, ink, 'right');
    c.fillStyle = '#e6ded6';
    c.fillRect(pad, 177*s, w - 2*pad, 2);
    const textColors = new Map(counts.map(([code]) => [code, contrast(colors[code])]));
    c.textAlign = 'center';
    for (let y=0; y<rows; y++) {
      for (let x=0; x<cols; x++) {
        const code = cells[y*cols+x];
        if (!code) continue;
        const x0 = left + x*cell, y0 = top + y*cell;
        c.fillStyle = colors[code];
        c.fillRect(x0, y0, cell, cell);
        const px = Math.floor(Math.min(48, cell*(code.length > 3 ? .37 : code.length > 2 ? .44 : .53)));
        c.fillStyle = textColors.get(code) || ink;
        c.font = '700 ' + px + 'px Arial, sans-serif';
        c.fillText(code, x0 + cell/2, y0 + cell/2 + px*.045, cell - 4);
      }
    }
    for (const vertical of [true, false]) {
      const n = vertical ? cols : rows;
      for (let i=0; i<=n; i++) {
        const border = !i || i === n, major = border || i%5 === 0;
        const x = left + (vertical ? i*cell : 0), y = top + (vertical ? 0 : i*cell);
        const thick = major ? Math.max(2, Math.round(cell*.055)) : 1;
        const dx = vertical ? thick : gridW, dy = vertical ? gridH : thick;
        const ox = x - (vertical ? Math.floor(thick/2) : 0);
        const oy = y - (!vertical ? Math.floor(thick/2) : 0);
        c.fillStyle = major ? 'rgba(33,26,22,.60)' : 'rgba(33,26,22,.21)';
        c.fillRect(ox, oy, dx, dy);
        if (!border) {
          c.fillStyle = major ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.16)';
          c.fillRect(vertical ? ox+thick : x, vertical ? y : oy+thick, vertical ? 1 : gridW, vertical ? gridH : 1);
        }
        if (i === n) continue;
        const px = Math.min(Math.floor(24*s), Math.floor(cell*.51));
        const col = (i+1)%5 === 0 ? '#c64a31' : muted;
        for (let j=0; j<2; j++) {
          label(c, i+1, vertical ? x+cell/2 : j ? left+gridW+rim*.63 : left-rim*.63,
            !vertical ? y+cell/2 : j ? top+gridH+rim*.55 : top-rim*.55,
            px, 700, col, 'center');
        }
      }
    }
    c.fillStyle = '#e6ded6';
    c.fillRect(pad, listTop - 86*s, w - 2*pad, 2);
    label(c, '用豆清单', pad, listTop - 40*s, 30*s, 700);
    label(c, counts.length + ' 色    ·    共 ' + total(counts) + ' 颗', w - pad, listTop - 40*s, 27*s, 700, ink, 'right');
    counts.forEach(([code, qty], i) => {
      const x = pad + i%perRow*itemW;
      const y = listTop + Math.floor(i/perRow)*itemH;
      box(c, x, y, itemW-10*s, itemH-9*s, 10*s, '#faf7f3');
      swatch(c, x+27*s, y+26*s, 15*s, colors[code]);
      label(c, code, x+54*s, y+27*s, 22*s, 700);
      label(c, '×' + qty, x+itemW-24*s, y+27*s, 21*s, 500, muted, 'right');
    });
    return c.canvas;
  }
  function fit(c, image, x, y, w, h) {
    if (!image || !image.width || !image.height) return;
    const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
    const k = Math.min(w/iw, h/ih);
    c.drawImage(image, x+(w-iw*k)/2, y+(h-ih*k)/2, iw*k, ih*k);
  }
  function poster(d) {
    const {cols, rows, counts, source, art, colors} = d;
    const c = setup(1080, 1920, '#fff6e8');
    c.imageSmoothingQuality = 'high';
    c.fillStyle = '#ffead4';
    for (let i=0; i<=1920; i+=60) {
      c.fillRect(i,0,2,1920);
      c.fillRect(0,i,1080,2);
    }
    motif(c, 70, 84, 7, coral);
    label(c, '豆格工坊', 146, 111, 39, 700);
    const name = String(d.name || '我的拼豆').trim().slice(0,100);
    let titlePx = 94;
    while (titlePx > 58) {
      c.font = '700 ' + titlePx + 'px ' + type;
      if (c.measureText(name).width <= 620) break;
      titlePx -= 2;
    }
    label(c, name, 62, 230, titlePx, 700, ink, 'left', 620);
    label(c, cols + ' × ' + rows + ' 格    /    ' + d.beadSize + ' mm 拼豆', 72, 337, 38, 600, muted);
    c.save();
    c.translate(865, 211);
    c.rotate(.085);
    c.shadowColor = 'rgba(95,45,15,.17)';
    c.shadowBlur = 28;
    c.shadowOffsetY = 9;
    box(c, -135,-149,270,306,20,'#fff');
    c.shadowColor = 'transparent';
    box(c,-118,-132,236,225,11,'#faf6ef');
    c.clip();
    c.imageSmoothingEnabled = !source || source.width > 160 || source.height > 160;
    fit(c, source || art, -118, -132, 236, 225);
    c.restore();
    c.save();
    c.translate(865, 211);
    c.rotate(.085);
    label(c,'原图',0,124,31,700,muted,'center');
    c.restore();
    c.save();
    c.shadowColor = 'rgba(114,65,23,.12)';
    c.shadowBlur = 28;
    c.shadowOffsetY = 13;
    box(c, 42, 427, 996, 996, 60, '#fffefa');
    c.restore();
    c.fillStyle = '#f1ebe2';
    for (let y=465; y<=1385; y+=23) for (let x=80; x<=1000; x+=23) {
      c.beginPath();
      c.arc(x,y,2.8,0,Math.PI*2);
      c.fill();
    }
    fit(c, art, 70, 455, 940, 940);
    motif(c, 34, 384, 12, '#ffb627', true);
    motif(c, 121, 380, 5, '#ff956f', true);
    motif(c, 957, 1359, 12, coral);
    c.beginPath();
    c.moveTo(734, 348);
    c.bezierCurveTo(665, 350, 654, 403, 736, 456);
    c.moveTo(690, 453);
    c.lineTo(736, 456);
    c.lineTo(724, 413);
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 9;
    c.strokeStyle = coral;
    c.stroke();
    for (const [x, value, caption, px] of [
      [212, total(counts), '用豆数（颗）', 67],
      [499, counts.length, '颜色（种）', 67],
      [816, size(d), '预计尺寸（cm）', 48]
    ]) {
      label(c, value, x, 1551, px, 700, ink, 'center');
      label(c, caption, x, 1629, 32, 500, muted, 'center');
    }
    c.fillStyle = '#e9d7c2';
    c.fillRect(363, 1523, 3, 114);
    c.fillRect(632, 1523, 3, 114);
    const shown = counts.slice(0,12), gap = 76;
    shown.forEach(([code], i) => {
      swatch(c, 540 + (i-(shown.length-1)/2)*gap, 1754, 31, colors[code]);
    });
    return c.canvas;
  }
  return {sheet,poster};
})();
