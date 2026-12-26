// Convert a source canvas without changing its pixels. Empty cells stay null.
function convertBeads(source, cols, rows, maxColors, removeBG, paletteSize, pixelArt = false) {
  // Keep the flood fill and area sampling bounded even on multi-megapixel uploads.
  const width = pixelArt ? cols : Math.min(source.width, cols * 4);
  const height = pixelArt ? rows : Math.min(source.height, rows * 4);
  let ctx;
  if (source.width === width && source.height === height) {
    ctx = source.getContext('2d');
  } else {
    const scaled = document.createElement('canvas');
    scaled.width = width;
    scaled.height = height;
    ctx = scaled.getContext('2d', {willReadFrequently: true});
    ctx.imageSmoothingEnabled = !pixelArt;
    if (!pixelArt) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, width, height);
  }
  const rgba = ctx.getImageData(0, 0, width, height).data;
  if (removeBG) clearBorder();

  // Only grow a single dominant border color, with a fixed reference to prevent
  // the flood from drifting across a gradient.
  function clearBorder() {
    const edge = [];
    for (let x = 0; x < width; x++) {
      edge.push(x);
      if (height > 1) edge.push((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y++) {
      edge.push(y * width);
      if (width > 1) edge.push(y * width + width - 1);
    }
    // Transparent corners should not veto a white background. Require broad
    // perimeter coverage, plus a clear majority of visible border pixels on
    // cutouts so a few pixels of the subject cannot become the background.
    const opaque = edge.filter(p => rgba[p * 4 + 3] >= 224);
    const minimum = Math.ceil(Math.max(edge.length * .45,
      opaque.length < edge.length ? opaque.length * .7 : 0));
    if (opaque.length < minimum) return;
    function near(i, r, g, b) {
      return (rgba[i] - r) ** 2 + (rgba[i+1] - g) ** 2 + (rgba[i+2] - b) ** 2 <= 30 ** 2;
    }
    let best = 0, r = 0, g = 0, b = 0;
    const n = Math.min(opaque.length, 33);
    for (let s = 0; s < n; s++) {
      const j = 4 * opaque[Math.floor(s * opaque.length / n)];
      let count = 0, sr = 0, sg = 0, sb = 0;
      for (const p of opaque) {
        const i = p * 4;
        if (!near(i, rgba[j], rgba[j+1], rgba[j+2])) continue;
        count++;
        sr += rgba[i]; sg += rgba[i+1]; sb += rgba[i+2];
      }
      if (count > best) {
        best = count;
        r = sr / count; g = sg / count; b = sb / count;
      }
    }
    if (best < minimum) return;
    const queue = new Uint32Array(width * height);
    let end = 0;
    function visit(p) {
      const i = p * 4;
      if (rgba[i+3] >= 112 && near(i, r, g, b)) {
        rgba[i+3] = 0;
        queue[end++] = p;
      }
    }
    for (const p of opaque) visit(p);
    for (let head = 0; head < end; head++) {
      const p = queue[head];
      if (p % width) visit(p - 1);
      if (p % width !== width - 1) visit(p + 1);
      if (p >= width) visit(p - width);
      if (p + width < width * height) visit(p + width);
    }
  }

  // OKLab Euclidean distances give dark and light colors comparable weights.
  const linear = Array.from({length: 256}, (_, i) => {
    const x = i / 255;
    return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  });
  function lab(rgb) {
    const r = linear[rgb >> 16], g = linear[(rgb >> 8) & 255], b = linear[rgb & 255];
    const l = Math.cbrt(.4122214708*r + .5363325363*g + .0514459929*b);
    const m = Math.cbrt(.2119034982*r + .6806995451*g + .1073969566*b);
    const s = Math.cbrt(.0883024619*r + .2817188376*g + .6299787005*b);
    return {
      l: .2104542553*l + .793617785*m - .0040720468*s,
      a: 1.9779984951*l - 2.428592205*m + .4505937099*s,
      b: .0259040371*l + .7827717662*m - .808675766*s
    };
  }
  function distance(p, q) {
    return (p.l - q.l) ** 2 + (p.a - q.a) ** 2 + (p.b - q.b) ** 2;
  }
  function closest(p, choices, taken) {
    let best = Infinity, result;
    for (let i = 0; i < choices.length; i++) {
      const q = choices[i], d = distance(p, q);
      if (d < best && (!taken || !taken.has(q))) {
        best = d;
        result = q;
      }
    }
    return result;
  }

  // Avoid assigning the transparent H1 to an opaque near-white photograph.
  const palette = Object.keys(MARD).slice(0, paletteSize)
    .filter(code => pixelArt || code !== 'H1')
    .map(code => ({...lab(parseInt(MARD[code].slice(1), 16)), code, count: 0}));
  const pixels = Array(cols * rows).fill(null);
  const unique = new Map();
  const dx = width / cols, dy = height / rows;
  for (let y = 0; y < rows; y++) {
    const y0 = y * dy, y1 = Math.min(height, (y + 1) * dy);
    for (let x = 0; x < cols; x++) {
      const x0 = x * dx, x1 = Math.min(width, (x + 1) * dx);
      let alpha = 0, r = 0, g = 0, b = 0;
      // Area-weighted coverage handles non-integer scale factors. Weight RGB
      // by opacity so transparent neighbors cannot give a colored edge a halo.
      for (let sy = Math.floor(y0); sy < y1; sy++) {
        const coverage = Math.min(y1, sy + 1) - Math.max(y0, sy);
        for (let sx = Math.floor(x0); sx < x1; sx++) {
          const i = (sy * width + sx) * 4;
          const a = rgba[i+3] * coverage * (Math.min(x1, sx + 1) - Math.max(x0, sx));
          alpha += a;
          r += a * rgba[i]; g += a * rgba[i+1]; b += a * rgba[i+2];
        }
      }
      if (alpha < 112 * dx * dy) continue;
      const rgb = (Math.round(r / alpha) << 16) | (Math.round(g / alpha) << 8) | Math.round(b / alpha);
      let point = unique.get(rgb);
      if (!point) {
        point = lab(rgb);
        point.match = closest(point, palette);
        unique.set(rgb, point);
      }
      point.match.count++;
      pixels[y * cols + x] = point;
    }
  }

  // Reduce the occupied palette, not the whole image. Sublinear weighting lets
  // small contrasting features (e.g. eyes) compete with large flat regions.
  const used = palette.filter(c => c.count);
  if (used.length > maxColors) {
    used.sort((a, b) => b.count - a.count);
    const nearestDist = new Float64Array(used.length).fill(Infinity);
    const weight = used.map(c => c.count ** .8);
    let centers = [used[0]];
    while (centers.length < maxColors) {
      const last = centers[centers.length - 1];
      let score = -1, next;
      used.forEach((c, i) => {
        nearestDist[i] = Math.min(nearestDist[i], distance(c, last));
        if (nearestDist[i] * weight[i] > score) {
          score = nearestDist[i] * weight[i];
          next = c;
        }
      });
      centers.push(next);
    }
    // Snap each weighted cluster to a distinct real bead. Pixel art uses only
    // its original swatches, even when the user reduces the color limit.
    for (let pass = 0; pass < 6; pass++) {
      const groups = new Map(centers.map(c => [c, {l: 0, a: 0, b: 0, w: 0}]));
      used.forEach((c, i) => {
        const group = groups.get(closest(c, centers));
        const w = weight[i];
        group.l += c.l * w; group.a += c.a * w; group.b += c.b * w; group.w += w;
      });
      const taken = new Set();
      const updated = centers.map(c => {
        const p = groups.get(c);
        p.l /= p.w; p.a /= p.w; p.b /= p.w;
        const match = closest(p, used, taken);
        taken.add(match);
        return match;
      });
      if (updated.every((c, i) => c === centers[i])) break;
      centers = updated;
    }
    for (const p of unique.values()) p.match = closest(p, centers);
  }

  const result = pixels.map(p => p ? p.match.code : null);
  if (pixelArt) return result;
  // Smooth only isolated, low-contrast dots. Read the unmodified assignments
  // throughout so the direction of the sweep cannot affect the result.
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const i = y * cols + x, p = pixels[i];
      if (!p) continue;
      const c = p.match;
      if (pixels[i-1]?.match === c || pixels[i+1]?.match === c ||
          pixels[i-cols]?.match === c || pixels[i+cols]?.match === c) continue;
      const counts = new Map();
      for (let yy = i - cols; yy <= i + cols; yy += cols) {
        for (let j = yy - 1; j <= yy + 1; j++) {
          const q = pixels[j]?.match;
          if (!q || q === c) continue;
          const count = (counts.get(q) || 0) + 1;
          counts.set(q, count);
          if (count === 5 && distance(c, q) < .11 ** 2 &&
              distance(p, q) - distance(p, c) < .065 ** 2) result[i] = q.code;
        }
      }
    }
  }
  return result;
}
