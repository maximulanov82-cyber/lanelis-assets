const DOTS_SRC = document.currentScript.src;
const Dots = (() => {
const box = document.querySelector('.hero .photo'), film = document.querySelector('.film');
const im = new Image(); im.crossOrigin = 'anonymous'; im.src = new URL('hero.jpg', DOTS_SRC).href;
const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); box.append(cv);
const PERIOD = 6, still = matchMedia('(prefers-reduced-motion: reduce)');
const grid = { Px: 16.79, Py: 16.8, fx: 11, fy: 1.25 };
let env = null, live = [], view = { w: 0, h: 0, dpr: 1 }, raf2 = 0, seen = true;
function layout() {
if (!im.naturalWidth) return;
const b = box.getBoundingClientRect(), f = film.getBoundingClientRect();
const top = f.top - b.top, w = b.width;
const s = Math.max(innerWidth / im.naturalWidth, innerHeight / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
const x = (w - iw) / 2, y = (innerHeight - ih) / 2, vh = innerHeight, end = Math.round(Math.min(f.bottom - b.top, y + ih));
box.style.height = end + 'px';
box.style.backgroundSize = `100% 100%, ${iw}px ${ih}px`;
box.style.setProperty('--vh', vh + 'px');
box.style.backgroundPosition = `0 0, ${x}px ${y}px`;
box.style.setProperty('--fade', Math.max(0, top) + 'px');
const c = document.createElement('canvas'); c.width = 240; c.height = Math.max(1, Math.round(240 * end / w));
const k = c.width / w, g = c.getContext('2d');
g.filter = 'blur(4px)'; g.drawImage(im, x * k, y * k, iw * k, ih * k); g.filter = 'none';
const sh = g.createLinearGradient(0, 0, 0, c.height);
sh.addColorStop(0, 'rgba(6,6,7,.55)'); sh.addColorStop(Math.min(1, vh * .4 / end), 'rgba(6,6,7,.25)'); sh.addColorStop(1, 'rgba(6,6,7,.3)');
g.fillStyle = sh; g.fillRect(0, 0, c.width, c.height);
env = { data: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
if (typeof Light !== 'undefined') Light.wake();
const dpr = Math.min(devicePixelRatio || 1, 1.5); view = { w, h: end, dpr };
cv.width = Math.round(w * dpr); cv.height = Math.round(end * dpr);
live = [];
for (let py = y + grid.fy * s; py < end; py += grid.Py * s) for (let px = x + grid.fx * s; px < w; px += grid.Px * s) {
if (py < 0 || px < 0) continue;
const i = (Math.min(env.h - 1, py * k | 0) * env.w + Math.min(env.w - 1, px * k | 0)) * 4;
const v = Math.min(1, (env.data[i] * .2126 + env.data[i + 1] * .7152 + env.data[i + 2] * .0722) / 255 * 3);
if (v < .04) continue;
const n = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
live.push(px, py, v, (n - Math.floor(n)) * .9, (1.2 + 4.4 * v) * s);
}
breathe(performance.now());
}
function breathe(t) {
const { w, h, dpr } = view, a = t / 1000 * Math.PI * 2 / PERIOD;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
for (const pass of ['source-over', 'lighter']) {
ctx.globalCompositeOperation = pass; ctx.fillStyle = pass === 'lighter' ? '#fff' : '#060607';
for (let k = 0; k < live.length; k += 5) {
const b = Math.sin(a + live[k + 1] / h * Math.PI * 2.4 + live[k] / w * .8 + live[k + 3]);
if ((pass === 'lighter') !== (b > 0)) continue;
ctx.globalAlpha = pass === 'lighter' ? b * .38 * live[k + 2] : -b * .62;
ctx.beginPath(); ctx.arc(live[k], live[k + 1], live[k + 4] * (pass === 'lighter' ? 1.05 : 1.15), 0, Math.PI * 2); ctx.fill();
}
}
ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}
let lastDraw = 0;
const loop = t => { if (t - lastDraw > 32) { breathe(t); lastDraw = t; } raf2 = seen && !still.matches ? requestAnimationFrame(loop) : 0; };
const go = () => { if (!raf2 && live.length && !still.matches) raf2 = requestAnimationFrame(loop); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }).observe(box);
still.addEventListener('change', () => { breathe(performance.now()); go(); });
let raf = 0; const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
addEventListener('resize', later);
document.fonts.ready.then(later);
const done = im.decode().then(() => { layout(); go(); });
return { get env() { return env; }, get grid() { return grid; }, im, done, box };
})();