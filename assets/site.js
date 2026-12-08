const LANG = document.documentElement.lang || 'ru', T = s => (window.LANELIS_SITE_STR || {})[s] || s;
const HOME = LANG === 'ru' ? '' : '/' + LANG.toLowerCase();   // свои страницы — в папке того же языка
const day = (d, year) => { try { return d.toLocaleDateString(LANG, year === false ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s?г\.$/, ''); } catch (e) { return d.toLocaleDateString(); } };
if (document.documentElement.classList.contains('rv-on')) document.fonts.ready.then(() => requestAnimationFrame(() => document.documentElement.classList.add('rv-go')));
const top_ = document.getElementById('top');
const on = () => top_.classList.toggle('on', scrollY > 24);
addEventListener('scroll', on, { passive: true }); on();
const mbtn = document.querySelector('.mbtn');
const menu = open => { top_.classList.toggle('open', open); if (mbtn) mbtn.setAttribute('aria-expanded', open); };
const footIn = document.querySelector('.foot-in');
if (footIn) new ResizeObserver(() => footIn.parentElement.style.setProperty('--fh', footIn.offsetHeight + 'px')).observe(footIn);
const plans = document.querySelector('.plans'), best = plans && plans.querySelector('.best');
if (plans && plans.scrollWidth > plans.clientWidth) plans.scrollLeft = best.offsetLeft - plans.offsetLeft - (plans.clientWidth - best.offsetWidth) / 2;
if (mbtn) mbtn.addEventListener('click', () => menu(!top_.classList.contains('open')));
document.querySelectorAll('.mnav a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
addEventListener('pointerdown', e => { if (top_.classList.contains('open') && !top_.contains(e.target)) menu(false); });   // касание вне шапки закрывает меню
function glow(src, dst, size) {
let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
const step = () => {
x += (tx - x) * .18; y += (ty - y) * .18;
dst.style.setProperty('--x', x.toFixed(1) + 'px'); dst.style.setProperty('--y', y.toFixed(1) + 'px');
raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(step) : 0;
};
const at = (e, jump) => {
const r = dst.getBoundingClientRect(), k = dst.offsetWidth / r.width;
tx = (e.clientX - r.left) * k; ty = (e.clientY - r.top) * k;
if (jump) { x = tx; y = ty; }
if (!raf) raf = requestAnimationFrame(step);
};
src.addEventListener('pointerenter', e => { size(); at(e, true); });
src.addEventListener('pointermove', e => at(e));
return at;
}
document.querySelectorAll('.lift').forEach(b => {
const at = glow(b, b, () => { b.style.setProperty('--rr', Math.round(Math.max(b.offsetHeight * 1.8, b.offsetWidth * .7)) + 'px'); b.style.setProperty('--gg', Math.min(.14, .07 + b.offsetWidth / 3000).toFixed(3)); });
b.addEventListener('pointerdown', e => { at(e); b.classList.add('down'); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => b.classList.remove('down')));
});
const capGlass = document.querySelector('.cap > .glass');
if (capGlass) glow(capGlass.parentElement, capGlass, () => capGlass.style.setProperty('--rr', Math.round(capGlass.offsetHeight * 3.2) + 'px'));
const toc = [...document.querySelectorAll('.legal-toc a')];
if (toc.length) {
const heads = toc.map(a => document.getElementById(a.hash.slice(1)));
const box = document.querySelector('.legal-toc'), doc = document.querySelector('.doc');
const mark = () => {
let i = 0; heads.forEach((h, k) => { if (h.getBoundingClientRect().top < 140) i = k; });
toc.forEach((a, k) => a.classList.toggle('on', k === i));
const r = doc.getBoundingClientRect(), p = Math.min(1, Math.max(0, (140 - r.top) / (r.height - innerHeight * .6)));
box.scrollTop = p * (box.scrollHeight - box.clientHeight);
};
addEventListener('scroll', mark, { passive: true }); mark();
}
const langBtn = document.querySelector('.lang');
if (langBtn) {
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 14l3.5 3.5L19 6.5"/></svg>';
const LANGS = [['en','English','English'],['es','Español','Spanish'],['pt-BR','Português','Portuguese (Brazil)'],['ru','Русский','Russian'],
['de','Deutsch','German'],['fr','Français','French'],['id','Bahasa Indonesia','Indonesian'],['ja','日本語','Japanese'],['tr','Türkçe','Turkish'],
['it','Italiano','Italian'],['vi','Tiếng Việt','Vietnamese'],['pl','Polski','Polish'],['ko','한국어','Korean'],['zh-CN','中文（简体）','Chinese (Simplified)'],
['ar','العربية','Arabic'],['th','ไทย','Thai'],['uk','Українська','Ukrainian'],['nl','Nederlands','Dutch'],['hi','हिन्दी','Hindi'],['he','עברית','Hebrew']];
const row = (c, n, e, attr = '') => `<button type="button" role="menuitemradio" data-lang="${c}"${attr}><span><b>${n}</b><small>${e}</small></span>${tick}</button>`;
const pop = document.createElement('div');
pop.className = 'langpop glass'; pop.id = 'langpop'; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', T('Язык сайта'));
pop.dataset.light = ''; pop.dataset.lens = '';
pop.innerHTML = `<div class="langpop-in">${row('auto', T('Автоматически'), 'Browser language')}${
LANGS.map(([c, n, e]) => row(c, n, e, ` lang="${c}"`)).join('')}</div>`;
document.body.append(pop);
if (window.Lens) Lens.add(pop);
const items = [...pop.querySelectorAll('[role=menuitemradio]')], list = pop.querySelector('.langpop-in');
const cur = items.find(b => b.dataset.lang === LANG) || items[0];
items.forEach(b => b.setAttribute('aria-checked', b === cur && b.dataset.lang !== 'auto'));
langBtn.querySelector('.lang-code').textContent = LANG.slice(0, 2).toUpperCase();
langBtn.setAttribute('aria-haspopup', 'menu'); langBtn.setAttribute('aria-expanded', 'false'); langBtn.setAttribute('aria-controls', 'langpop');
const place = () => {                                       // угол меню = угол кнопки: сверху — растёт вниз, снизу (телефон) — вверх
const r = langBtn.getBoundingClientRect(), up = r.top > innerHeight / 2;
pop.classList.toggle('up', up);
pop.style.setProperty('--bw', r.width + 'px'); pop.style.setProperty('--bh', r.height + 'px');
pop.style.right = document.documentElement.clientWidth - r.right + 'px';   // без полосы прокрутки, иначе меню левее кнопки
pop.style.top = up ? '' : r.top + 'px';
pop.style.bottom = up ? innerHeight - r.bottom + 'px' : '';
pop.style.maxHeight = Math.min(352, (up ? r.bottom : innerHeight - r.top) - 16) + 'px';   // семь с половиной строк: обрезанная строка внизу подсказывает, что список листается
};
const edges = () => {                                     // затухание у края, за которым есть ещё строки
pop.classList.toggle('more-up', list.scrollTop > 2);
pop.classList.toggle('more-down', list.scrollTop + list.clientHeight < list.scrollHeight - 2);
};
const open = key => {                                     // фокус на строку — только с клавиатуры, иначе строка подсвечена без нажатия
place(); langBtn.classList.add('away');
pop.classList.add('on'); langBtn.setAttribute('aria-expanded', 'true');
list.scrollTop = Math.max(0, cur.offsetTop - 80); edges();
if (key) cur.focus({ preventScroll: true });
if (typeof Light !== 'undefined') Light.wake();
};
const close = focus => {
pop.classList.remove('on');
langBtn.classList.remove('away'); langBtn.setAttribute('aria-expanded', 'false');
if (focus) langBtn.focus();
};
list.addEventListener('scroll', edges, { passive: true });
glow(pop, pop, () => pop.style.setProperty('--rr', '180px'));   // блик под курсором, как у остального стекла
langBtn.addEventListener('click', e => pop.classList.contains('on') ? close() : open(e.detail === 0));
pop.addEventListener('click', e => { if (e.target.closest('[role=menuitemradio]')) close(true); });
pop.addEventListener('keydown', e => {
const i = items.indexOf(document.activeElement), n = items.length;
const go = k => { e.preventDefault(); items[(k + n) % n].focus(); };
if (e.key === 'ArrowDown') go(i + 1); else if (e.key === 'ArrowUp') go(i - 1);
else if (e.key === 'Home') go(0); else if (e.key === 'End') go(n - 1);
else if (e.key === 'Tab') close(true);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('on')) close(true); });   // Esc закрывает и после открытия мышью
document.addEventListener('pointerdown', e => { if (pop.classList.contains('on') && !pop.contains(e.target) && !langBtn.contains(e.target)) close(); });
addEventListener('resize', () => pop.classList.contains('on') && place());
}
const co = document.querySelector('.co:not(.pd)');
if (co) {
const q = new URLSearchParams(location.search), $ = s => co.querySelector(s), opts = [...co.querySelectorAll('.co-plan')];
const pay = $('.co-pay'), mail = $('.co-field input'), err = $('.co-err'), errText = $('[data-err]');
const acct = $('[data-acct]'), ask = $('[data-ask]'), keep = $('[data-keep]'), edit = $('[data-edit]'), card = $('.co-card');
const failed = q.get('payment') === 'failed' || q.has('failed');   // failed= — адрес возврата до декабря 2026, для заказов в пути
let saved = {}; try { saved = failed && JSON.parse(sessionStorage.getItem('lanelis_co')) || {}; } catch (e) {}
const token = decodeURIComponent((location.hash.match(/[#&]t=([^&]+)/) || [])[1] || '') || saved.t || '';
let known = '', useToken = false, from = null;              // почта аккаунта, платим ли от его имени, с какой даты считать новый срок
if (failed) { $('.co-fail').hidden = false; pay.textContent = T('Повторить оплату'); if (saved.e) mail.value = saved.e; }
if (token || failed) history.replaceState(null, '', location.pathname + (q.get('plan') ? '?plan=' + q.get('plan') : ''));   // в адресе остаётся только тариф: обновление не покажет отказ снова
if (token) ask.hidden = true;                               // пока сервер не ответил, поле почты не мигает
const still = matchMedia('(prefers-reduced-motion: reduce)');
const morph = (change, shown) => {
const h0 = card.offsetHeight; change(); const h1 = card.offsetHeight;
if (still.matches || h0 === h1) return;
card.getAnimations().forEach(a => a.cancel());
card.style.overflow = 'clip';                              // пока карточка растёт, новое содержимое не выглядывает за край
card.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }).onfinish = () => card.style.overflow = '';
if (shown) shown.animate({ opacity: [0, 1] }, { duration: 300, delay: 80, easing: 'ease-out', fill: 'backwards' });
};
const showAcct = on => morph(() => { acct.hidden = !on; ask.hidden = on; mail.removeAttribute('aria-invalid'); err.hidden = true; }, on ? acct : ask);
edit.addEventListener('click', () => { useToken = false; keep.hidden = false; showAcct(false); mail.value = known; mail.focus(); mail.select(); });   // другая почта — платим за её аккаунт, поле уже заполнено текущей
keep.addEventListener('click', () => { useToken = true; showAcct(true); edit.focus(); });
const until = months => {
const d = new Date(Math.max(Date.now(), from || 0)), dd = d.getDate();
d.setDate(1); d.setMonth(d.getMonth() + months);
d.setDate(Math.min(dd, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
return d;
};
const pick = o => {
const d = o.dataset, m = +d.until;
opts.forEach(b => { const on = b === o; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
$('[data-out-price]').innerHTML = d.price; $('[data-out-per]').innerHTML = d.per;
$('[data-out-until]').innerHTML = m ? T('Доступ до&nbsp;%').replace('%', day(until(m))) : T('Доступ без&nbsp;срока');
};
const chosen = () => opts.find(b => b.getAttribute('aria-checked') === 'true');
opts.forEach((b, i) => {
b.addEventListener('click', () => pick(b));
b.addEventListener('keydown', e => {                      // стрелки — как в системных радиокнопках
const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return;
e.preventDefault(); const n = opts[(i + s + opts.length) % opts.length]; pick(n); n.focus();
});
});
pick(opts.find(b => b.dataset.id === q.get('plan')) || opts[1]);
if (token) fetch('/api/state', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
.then(r => r.json()).catch(() => ({ signedIn: false }))  // сервер не ответил — запасной путь с почтой работает и без него
.then(a => {
if (!a.signedIn) return showAcct(false);
known = a.email || ''; useToken = true;
$('[data-email]').textContent = $('[data-email]').title = known;   // длинная почта обрезается многоточием, полностью — в подсказке
$('[data-ava]').textContent = (known[0] || '').toUpperCase();
const end = Date.parse((a.status === 'active' && a.periodEnd) || (a.status === 'trialing' && a.trialEnd) || '');
if (end > Date.now()) { from = end; pick(chosen()); }   // остаток не сгорает — новый срок считается от его конца
showAcct(true);
if (a.plan === 'forever') {                             // покупать нечего: выбор и кнопка гаснут, но не прячутся — пропавшая кнопка читается как поломка
opts.forEach(b => b.disabled = true); edit.hidden = true;
pay.disabled = true; pay.textContent = T('Покупать больше нечего');
$('[data-out-until]').innerHTML = T('У вас бессрочный доступ');
}
});
const hosts = ['gmail.com', 'yandex.ru', 'ya.ru', 'mail.ru', 'icloud.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'bk.ru', 'list.ru', 'inbox.ru', 'rambler.ru', 'proton.me'];
const dist = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (const x of a) { let p = d[0]++; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (x !== b[j - 1])); p = t; } } return d[b.length]; };
let offered = '';
const say = (html, hint, field = true) => { err.classList.toggle('hint', !!hint); errText.innerHTML = html; if (hint || !field) mail.removeAttribute('aria-invalid'); else mail.setAttribute('aria-invalid', 'true'); err.hidden ? morph(() => err.hidden = false, err) : err.animate({ opacity: [0, 1] }, 200); };
err.addEventListener('click', e => { const s = e.target.closest('.co-sugg'); if (!s) return; mail.value = s.textContent; morph(() => err.hidden = true); mail.focus(); });
mail.addEventListener('input', () => { mail.removeAttribute('aria-invalid'); if (!err.hidden) morph(() => err.hidden = true); });
pay.addEventListener('click', () => {
if (pay.getAttribute('aria-busy') || pay.disabled) return;
const body = { plan: chosen().dataset.id };
if (useToken) body.token = token;
else {
const v = mail.value.trim(), [user, host = ''] = v.split('@');
if (!v) { say(T('Введите почту')); mail.focus(); return; }
if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(v)) { say(/^[^@\s]+@[^@\s.]*$|^[^@]*$/.test(v) ? T('Неполный адрес почты') : T('Неверный адрес почты')); mail.focus(); return; }   // как у Stripe: неполный или неверный
const h = host.toLowerCase(), near = hosts.includes(h) ? null : hosts.find(x => dist(h, x) <= (x.length > 6 ? 2 : 1));
if (near && offered !== v) { offered = v; say(T('Возможно, вы&nbsp;имели в&nbsp;виду %?').replace('%', `<button class="co-sugg" type="button">${user.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')}@${near}</button>`), true); return; }
body.email = v;
}
const label = pay.textContent;
const back = text => { pay.removeAttribute('aria-busy'); pay.textContent = label; say(text, false, false); };
if (!err.hidden) morph(() => err.hidden = true);
pay.setAttribute('aria-busy', 'true'); pay.textContent = T('Открываем страницу оплаты…');
fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
.then(r => r.json().then(d => ({ ok: r.ok, d })))
.then(({ ok, d }) => {
if (ok && d.url) { try { sessionStorage.setItem('lanelis_co', JSON.stringify(useToken ? { t: token } : { e: body.email })); } catch (e) {} return location.href = d.url; }   // страница Platega
back(d.error === 'already-forever' ? T('У вас уже бессрочный доступ') : d.error === 'bad-email' ? T('Неверный адрес почты') : T('Не удалось начать оплату. Попробуйте ещё раз'));
})
.catch(() => back(T('Нет связи с сервером. Попробуйте ещё раз')));
});
}
const EXT_ID = '';                                          // id расширения из Chrome Web Store, пока пусто — работает запасной путь
document.querySelectorAll('[data-back]').forEach(back => back.addEventListener('click', () => {
const stuck = () => { close(); setTimeout(() => { if (!document.hidden) { back.disabled = true; back.textContent = T('Закройте вкладку, Lanelis откроется в новой'); } }, 120); };
const rt = EXT_ID && window.chrome?.runtime;
if (!rt?.sendMessage) return stuck();
rt.sendMessage(EXT_ID, { type: 'lanelis:back' }, ok => { if (rt.lastError || !ok) stuck(); });   // расширение отвечает true и само закрывает вкладку
}));
const pd = document.querySelector('.pd');
if (pd) {
const q = new URLSearchParams(location.search), n = q.get('order') || q.get('n') || '', $ = s => pd.querySelector(s);   // n= — адрес возврата до декабря 2026
try { sessionStorage.removeItem('lanelis_co'); } catch (e) {}
const TITLE = { month: T('Подписка на&nbsp;месяц оформлена'), year: T('Подписка на&nbsp;год оформлена'), forever: T('Lanelis теперь ваш навсегда') };
const ring = $('.pd-c'), still = matchMedia('(prefers-reduced-motion: reduce)');
const show = (st, h, sub) => {
const go = () => { pd.dataset.state = st; $('[data-h]').innerHTML = h; $('[data-sub]').innerHTML = sub; };
if (still.matches || !ring.getAnimations().length) go(); else ring.addEventListener('animationiteration', go, { once: true });
};
const late = () => show('late', T('Оплата получена'), T('Доступ откроется в&nbsp;течение нескольких минут. Если этого не&nbsp;произойдёт, <a href="%">напишите нам</a>.').replace('%', HOME + '/support'));
let tries = 0;
const ask = () => fetch('/api/order?n=' + encodeURIComponent(n)).then(r => r.json()).then(o => {
if (o.status !== 'paid') throw 0;
const end = o.periodEnd && new Date(o.periodEnd), done = T('В&nbsp;новой вкладке Lanelis уже работает без&nbsp;ограничений.');
show('done', TITLE[o.plan] || T('Оплата получена'), end ? T('Доступ открыт до&nbsp;%.').replace('%', day(end)) + ' ' + done : done);
}).catch(() => ++tries < 15 ? setTimeout(ask, 2000) : late());
if (n) ask(); else late();
}