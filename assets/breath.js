(() => {
const box = document.querySelector('.pl-bg');
if (!box) return;
const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); box.append(cv);
const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width:560px)');
const plans = document.querySelector('.plans');
let dots = [], w = 0, h = 0, dpr = 1, raf = 0, seen = false, step = 16.5, acc = 1, accT = 1;
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const hash = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
const vnoise = (x, y) => {
const i = Math.floor(x), j = Math.floor(y), fx = smooth(x - i), fy = smooth(y - j);
const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
};
const fbm = (x, y) => .55 * vnoise(x, y) + .3 * vnoise(x * 2.1 + 5.2, y * 2.1 + 1.3) + .15 * vnoise(x * 4.3 + 9.7, y * 4.3 + 3.1);
const BLOBS = [[.5, .5, .34, .42, 1], [.3, .66, .22, .26, .75], [.7, .32, .2, .24, .6], [.56, .8, .18, .2, .55], [.2, .4, .14, .18, .4]];
const BLOBS_PHONE = [[.48, .4, .72, .18, 1], [.6, .62, .8, .22, .8], [.32, .2, .36, .12, .42], [.72, .13, .24, .07, .25], [.66, .86, .4, .12, .45], [.38, .93, .26, .07, .25]];
if (plans) plans.addEventListener('scroll', () => {
const c = plans.scrollLeft + plans.clientWidth / 2;
let near = null, dist = Infinity;
for (const p of plans.querySelectorAll('.plan')) { const d = Math.abs(p.offsetLeft - plans.offsetLeft + p.offsetWidth / 2 - c); if (d < dist) { dist = d; near = p; } }
accT = near && near.classList.contains('best') ? 1 : .45; start();
}, { passive: true });
function build() {
w = box.clientWidth; h = box.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.5); step = narrow.matches ? 14 : 16.5;
const blobs = narrow.matches ? BLOBS_PHONE : BLOBS;
cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
dots = [];
for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
let f = 0;
for (const [bx, by, rx, ry, k] of blobs) {
const wx = narrow.matches ? (fbm(x / 90 + 3, y / 90) - .5) * .18 : 0, wy = narrow.matches ? (fbm(x / 90, y / 90 + 7) - .5) * .06 : 0;
const d = 1 - Math.hypot((x / w + wx - bx) / rx, (y / h + wy - by) / ry);
f = Math.max(f, k * smooth(d));
}
const e = narrow.matches ? .2 : .36, env = smooth(Math.min(y / h, 1 - y / h) / e);
const v = smooth(f + (fbm(x / 140, y / 140) - .5) * (narrow.matches ? .5 : .9)) * env;
if (v < (narrow.matches ? .07 : .04)) continue;
const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, rnd = n - Math.floor(n);
dots.push(x, y, v, rnd);
}
}
function draw(t) {
ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff';
const ts = t / 1000 * (+box.dataset.speed || 1);
acc += (accT - acc) * .08;
const cut = .04 + (1 - acc) * .16, rk = .82 + .18 * acc, ak = .5 + .5 * acc;
for (let k = 0; k < dots.length; k += 4) {
const x = dots[k], y = dots[k + 1], v = dots[k + 2], rnd = dots[k + 3];
if (v < cut) continue;
const n = .65 * vnoise(x / 110 + ts * .075, y / 110 - ts * .05) + .35 * vnoise(x / 50 - ts * .11 + 11, y / 50 + ts * .065);
const ph = n * Math.PI * 2 + rnd;
const b = smooth(Math.min(1, Math.max(0, (n - .32) / .36 + (rnd - .55) * .3)));
const r = (.6 + 4.2 * v) * (.7 + .42 * b) * rk, yy = y - 1.8 * Math.cos(ph);
const al = Math.min(1, .18 + v * 1.05) * (.35 + .65 * b) * ak;
if (v > .35) { ctx.globalAlpha = al * .16; ctx.beginPath(); ctx.arc(x, yy, r * 2, 0, Math.PI * 2); ctx.fill(); }
ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fill();
}
}
let lastDraw = 0;
const loop = t => { if (t - lastDraw > 32) { draw(t); lastDraw = t; } raf = seen && !still.matches ? requestAnimationFrame(loop) : 0; };
const start = () => { if (!raf && dots.length) raf = requestAnimationFrame(loop); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); }).observe(box);
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(performance.now()); }, 150); });
still.addEventListener('change', () => { draw(performance.now()); start(); });
build(); draw(performance.now()); start();
})();