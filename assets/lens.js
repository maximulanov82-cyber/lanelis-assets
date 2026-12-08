(() => {
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
document.body.prepend(svg);
const made = new Map(), N = 96, height = t => (1 - (1 - t) ** 4) ** .25;
function profile(bezel) {
const d = new Float32Array(N), thick = bezel * .8;
for (let i = 0; i < N; i++) {
const t = (i + .5) / N, e = .002, slope = (height(Math.min(t + e, 1)) - height(Math.max(t - e, 0))) / (2 * e) * thick / bezel;
const a1 = Math.atan(slope), a2 = Math.asin(Math.sin(a1) / 1.5);
d[i] = height(t) * thick * Math.tan(a1 - a2);
}
return d;
}
function map(w, h, r, bezel) {
const s = 2, W = w * s, H = h * s, prof = profile(bezel), max = Math.max(...prof) || 1;
const c = document.createElement('canvas'); c.width = W; c.height = H;
const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
const sd = (x, y) => { const qx = Math.abs(x - w / 2) - (w / 2 - r), qy = Math.abs(y - h / 2) - (h / 2 - r); return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r; };
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
const x = (i + .5) / s, y = (j + .5) / s, dep = -sd(x, y), p = (j * W + i) * 4;
let dx = 0, dy = 0;
if (dep > 0 && dep < bezel) {
let nx = sd(x + .25, y) - sd(x - .25, y), ny = sd(x, y + .25) - sd(x, y - .25); const l = Math.hypot(nx, ny) || 1;
const m = prof[Math.min(N - 1, dep / bezel * N | 0)] / max;
dx = -nx / l * m; dy = -ny / l * m;   // берём пиксель ближе к центру — край увеличивает, как выпуклая линза
}
d[p] = 128 + dx * 127; d[p + 1] = 128 + dy * 127; d[p + 2] = 128; d[p + 3] = 255;
}
ctx.putImageData(img, 0, 0);
return [c.toDataURL(), max];
}
function filter(w, h, r) {
const key = `${w}x${h}x${r}`;
if (made.has(key)) return made.get(key);
const id = 'lens' + made.size, bezel = Math.max(5, Math.min(h * .22, r, 14)), [href, max] = map(w, h, r, bezel);
const img = (u, res) => `<feImage href="${u}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${res}"/>`;
svg.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">${img(href, 'm')}<feGaussianBlur in="SourceGraphic" stdDeviation="1.3" result="soft"/><feDisplacementMap in="soft" in2="m" scale="${(max * 1.1).toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".5"/></filter>`);
made.set(key, id);
return id;
}
function apply(el) {
const w = el.offsetWidth, h = el.offsetHeight;
if (!w || !h) return;
const r = Math.round(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2));
el.style.setProperty('--lens', `url(#${filter(w, h, r)})`);
}
const ro = new ResizeObserver(es => es.forEach(e => apply(e.target)));
const add = el => { apply(el); ro.observe(el); };
document.querySelectorAll('[data-lens]').forEach(add);
window.Lens = { add };                                   // для стекла, которое страница создаёт позже (меню языка)
})();