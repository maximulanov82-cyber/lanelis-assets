const Light = (() => {
const STEP = 10, TAU = .45, cache = new Map();
function render(w, h, r, k, deg) {
const s = Math.min(devicePixelRatio || 1, w * h > 60000 ? 1 : 2), W = Math.round(w * s), H = Math.round(h * s);
const ax = Math.cos(deg * Math.PI / 180), ay = -Math.sin(deg * Math.PI / 180);
const c = document.createElement('canvas'); c.width = W; c.height = H;
const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
const sd = (x, y) => { const qx = Math.abs(x - w / 2) - (w / 2 - r), qy = Math.abs(y - h / 2) - (h / 2 - r); return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r; };
const edge = Math.ceil((r + 12) * s);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
if (j > edge && j < H - edge && i === edge) i = W - edge;
const x = (i + .5) / s, y = (j + .5) / s, dep = -sd(x, y);
if (dep <= 0 || dep > 11) continue;
let nx = sd(x + .25, y) - sd(x - .25, y), ny = sd(x, y + .25) - sd(x, y - .25); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
const f = nx * ax + ny * ay;                                         // 1 — кромка смотрит на свет, −1 — от света
const lit = Math.max(0, f) ** 4 + .7 * Math.max(0, -f) ** 4;           // дуга к свету и дуга-выход напротив
const band = Math.exp(-(((dep - 4.5) / 2.6) ** 2)) * (.2 + .8 * Math.max(0, f) ** 2) * .16;   // отражение в скосе
const a = (lit * Math.exp(-Math.max(0, dep - .4) / 1.1) * .55 + band) * k;
const p = (j * W + i) * 4; d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = Math.min(1, a) * 255;
}
ctx.putImageData(img, 0, 0);
return `url(${c.toDataURL()})`;
}
const map = (el, w, h, r, q) => {
const key = [w, h, r, el.dataset.light, q, devicePixelRatio].join();
if (!cache.has(key)) cache.set(key, render(w, h, r, +(el.dataset.light || 1), q));
return cache.get(key);
};
const ready = new Set(), pending = new Set();
const ensure = url => {
if (ready.has(url)) return true;
if (!pending.has(url)) {
pending.add(url);
const im = new Image(); im.src = url.slice(4, -1);
im.decode().catch(() => {}).then(() => { ready.add(url); wake(); });
}
return false;
};
const inks = [...document.querySelectorAll('[data-ink]')];
function lum(x, y) {
const env = typeof Dots !== 'undefined' && Dots.env;
if (!env) return 0;
const b = Dots.box.getBoundingClientRect();
const fx = (x - b.left) / b.width * env.w - .5, fy = (y - b.top) / b.height * env.h - .5;
if (fx < 0 || fy < 0 || fx >= env.w - 1 || fy >= env.h - 1) return 0;
const x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0;
const L = (i, j) => { const p = (j * env.w + i) * 4; return env.data[p + 3] * env.data[p] / 255; };
const v = ((L(x0, y0) * (1 - tx) + L(x0 + 1, y0) * tx) * (1 - ty) + (L(x0, y0 + 1) * (1 - tx) + L(x0 + 1, y0 + 1) * tx) * ty) / 255;
return v;
}
function target(el, b) {
const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
let sx = 0, sy = 0, sum = 0;
for (let i = 0; i < 24; i++) {
const a = i * Math.PI / 12, ex = Math.cos(a), ey = -Math.sin(a);
for (const k of [1, 1.6, 2.4]) {
const v = lum(cx + ex * (b.width / 2 * k + 24), cy + ey * (b.height / 2 * k + 24)) ** 2 / k;
sx += ex * v; sy += ey * v; sum += v;
}
}
let v = 0, ink = 0;
for (let i = 1; i < 4; i++) for (let j = 1; j < 3; j++) v += lum(b.left + b.width * i / 4, b.top + b.height * j / 3);
inks.forEach(t => {          // светлый текст под стеклом (Apple: Regular темнеет над текстом)
const r = t.getBoundingClientRect(), ox = Math.max(0, Math.min(b.right, r.right) - Math.max(b.left, r.left)), oy = Math.max(0, Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top));
ink = Math.max(ink, ox * oy / (b.width * b.height));
});
return {
deg: 110 - 35 * (sum > .02 ? sx / (Math.hypot(sx, sy) || 1) : 0),
k: Math.min(1.3, .3 + Math.sqrt(sum / 72) * 3),
u: Math.min(1, Math.max(v / 6 * 1.4, ink * 1.6))
};
}
function frame(el, dt) {
const w = el.offsetWidth, h = el.offsetHeight;
if (!w || !h) return false;
const b = el.getBoundingClientRect();
if (b.bottom < -80 || b.top > innerHeight + 80) return false;      // за экраном ничего не считаем — прокрутка легче
const T = target(el, b), S = el._L ||= { ...T, k: 0 }, a = 1 - Math.exp(-dt / TAU);   // при загрузке блик разгорается с нуля, а не выскакивает
const dd = ((T.deg - S.deg + 540) % 360) - 180;                     // кратчайший поворот
S.deg = (S.deg + dd * a + 360) % 360; S.k += (T.k - S.k) * a; S.u += (T.u - S.u) * a;
const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
const qa = Math.floor(S.deg / STEP) * STEP, mix = (S.deg - qa) / STEP;
const A = map(el, w, h, r, qa % 360), B = map(el, w, h, r, (qa + STEP) % 360);
ensure(map(el, w, h, r, (qa + 350) % 360)); ensure(map(el, w, h, r, (qa + 2 * STEP) % 360));   // соседние — заранее
let busy = false;
if (ensure(A) && ensure(B)) {
if (S.A !== A) el.style.setProperty('--specA', S.A = A);
if (S.B !== B) el.style.setProperty('--specB', S.B = B);
const m = (mix * 100).toFixed(1) + '%';
if (S.m !== m) el.style.setProperty('--mix', S.m = m);
} else busy = true;
el.style.setProperty('--k', S.k.toFixed(3));
el.style.setProperty('--under', S.u.toFixed(3));
if (el.parentElement.classList.contains('cap')) el.parentElement.style.setProperty('--under', S.u.toFixed(3));
return busy || Math.abs(dd) > .3 || Math.abs(T.k - S.k) > .005 || Math.abs(T.u - S.u) > .005;
}
let raf = 0, last = 0, until = 0;
function loop(now) {
const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
let moving = false;
document.querySelectorAll('[data-light]').forEach(el => { moving = frame(el, dt) || moving; });
raf = moving || now < until ? requestAnimationFrame(loop) : 0;
}
function wake() { until = performance.now() + 400; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', wake);
function warm() {
const jobs = [];
document.querySelectorAll('[data-light]').forEach(el => {
const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
for (let q = 70; q <= 150; q += STEP) jobs.push(() => ensure(map(el, w, h, r, q)));
});
const next = d => { while (jobs.length && d.timeRemaining() > 4) jobs.shift()(); if (jobs.length) requestIdleCallback(next); };
requestIdleCallback(next);
}
document.fonts.ready.then(() => { wake(); warm(); });
wake();
return { wake };
})();