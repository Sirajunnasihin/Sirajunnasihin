(() => {
  const canvas = document.querySelector('.field');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const tone = ['--color-glyph-1', '--color-glyph-2', '--color-glyph-3', '--color-glyph-4', '--color-accent-deep'].map((k) => css.getPropertyValue(k).trim());
  const font = css.getPropertyValue('--font-outlier').trim() || 'monospace';
  const CW = 8, CH = 16, RAMP = ' .:-=+*#%@';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, cols = 0, rows = 0, t = 0, visible = true, last = 0, px = -1, py = -1;
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height; cols = Math.ceil(w / CW); rows = Math.ceil(h / CH);
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${CH - 3}px ${font}`; ctx.textBaseline = 'top';
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let j = 0; j < rows; j++) {
      // a stream: rows resolve from raw on the left to ordered on the right
      for (let i = 0; i < cols; i++) {
        const x = i / cols;
        const flow = noise(i * 0.09 + t * 0.4, j * 0.16 - t * 0.1) * 0.65 + noise(i * 0.03, j * 0.05 + t * 0.05) * 0.35;
        const band = Math.exp(-Math.pow((j / rows - 0.5 - Math.sin(x * 5 + t * 0.2) * 0.08) * 3.2, 2));
        let v = flow * band * (0.35 + x * 0.9);
        if (px >= 0) { const dx = (i * CW - px) / 140, dy = (j * CH - py) / 140; v += Math.exp(-(dx * dx + dy * dy)) * 0.35; }
        if (v < 0.12) continue;
        const k = Math.min(RAMP.length - 1, Math.floor(v * RAMP.length * 1.15));
        const c = Math.min(tone.length - 1, Math.floor(v * tone.length * 1.2));
        ctx.fillStyle = tone[c];
        ctx.fillText(RAMP[k], i * CW, j * CH);
      }
    }
  }
  function frame(now) {
    if (visible && now - last > 33) { t += 0.033; last = now; draw(); }
    requestAnimationFrame(frame);
  }
  size(); draw();
  addEventListener('resize', () => { size(); draw(); });
  if (!reduce) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    canvas.parentElement.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
    canvas.parentElement.addEventListener('pointerleave', () => { px = py = -1; });
    requestAnimationFrame(frame);
  }
})();
