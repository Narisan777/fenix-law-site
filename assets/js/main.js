{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const EN = document.documentElement.lang === 'en';
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* mobile menu */
const nav = $('.nav');
const burger = $('.burger');
if (burger) burger.addEventListener('click', () => { nav.classList.toggle('open'); burger.setAttribute('aria-expanded', nav.classList.contains('open')); });
$$('.links a').forEach(a => a.addEventListener('click', () => nav && nav.classList.remove('open')));

/* count-up */
function countUp(el) {
  const to = parseFloat(el.dataset.count); const suf = el.dataset.suffix || ''; const dur = 1400; const t0 = performance.now();
  if (reduce) { el.textContent = to + suf; return; }
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* reveal on scroll */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add('in');
    $$('.bar i[data-w]', el).forEach((b) => { b.style.width = b.dataset.w; });
    $$('[data-count]', el).forEach(countUp);
    io.unobserve(el);
  });
}, { threshold: 0.18 });
$$('.rv, [data-watch]').forEach((el) => io.observe(el));

/* spotlight cards */
$$('.spot').forEach((c) => c.addEventListener('pointermove', (e) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

/* accordion */
$$('.acc-item .acc-q').forEach((b) => b.addEventListener('click', () => {
  const it = b.closest('.acc-item'); const open = !it.classList.contains('open');
  $$('.acc-item', it.parentElement).forEach((x) => { x.classList.remove('open'); x.querySelector('.acc-q').setAttribute('aria-expanded', 'false'); });
  if (open) { it.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
}));

/* carousels */
$$('[data-carousel]').forEach((wrap) => {
  const sc = $('.scroller', wrap); if (!sc) return;
  const items = () => Array.from(sc.children);
  const cur = () => { const x = sc.scrollLeft; let best = 0, d = 1e9; items().forEach((it, i) => { const dd = Math.abs(it.offsetLeft - sc.offsetLeft - x); if (dd < d) { d = dd; best = i; } }); return best; };
  const go = (i) => { const its = items(); const n = (i + its.length) % its.length; sc.scrollTo({ left: its[n].offsetLeft - sc.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
  const prev = $('[data-prev]', wrap), next = $('[data-next]', wrap);
  if (prev) prev.addEventListener('click', () => { stop(); go(cur() - 1); });
  if (next) next.addEventListener('click', () => { stop(); go(cur() + 1); });
  sc.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { stop(); go(cur() + 1); } if (e.key === 'ArrowLeft') { stop(); go(cur() - 1); } });
  let timer = null; const stop = () => { clearInterval(timer); timer = null; };
  if (wrap.dataset.auto && !reduce) { timer = setInterval(() => { const atEnd = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 8; go(atEnd ? 0 : cur() + 1); }, +wrap.dataset.auto); }
  sc.addEventListener('pointerdown', stop); sc.addEventListener('wheel', stop, { passive: true });
});

/* modal */
$$('[data-open]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); const m = document.getElementById(b.dataset.open); if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; $('.modal-x', m).focus(); } }));
$$('.modal').forEach((m) => {
  const close = () => { m.classList.remove('open'); document.body.style.overflow = ''; };
  m.addEventListener('click', (e) => { if (e.target === m) close(); });
  $$('.modal-x, [data-close]', m).forEach((x) => x.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('open')) close(); });
});

/* interactive dot field */
$$('canvas.dotfield').forEach((cv) => {
  const ctx = cv.getContext('2d'); const gap = 22; let W = 0, H = 0, dpr = 1, mx = -999, my = -999, vis = true, t = 0;
  const acc = getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#8FB0FF';
  const sparks = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28 }));
  const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const draw = () => {
    ctx.clearRect(0, 0, W, H); t += 0.016;
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
      const dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy); const k = Math.max(0, 1 - d / 160);
      const ox = k ? dx / (d || 1) * k * 7 : 0, oy = k ? dy / (d || 1) * k * 7 : 0;
      ctx.fillStyle = k > 0.02 ? acc : 'rgba(255,255,255,.09)'; ctx.globalAlpha = k > 0.02 ? 0.25 + k * 0.75 : 1;
      ctx.beginPath(); ctx.arc(x + ox, y + oy, 1 + k * 1.6, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    sparks.forEach((s) => { const a = (Math.sin(t * 1.6 + s.p) + 1) / 2; const x = Math.round(s.x * W / gap) * gap + gap / 2, y = Math.round(s.y * H / gap) * gap + gap / 2; ctx.fillStyle = acc; ctx.globalAlpha = a * 0.9; ctx.beginPath(); ctx.arc(x, y, 1.4 + a * 1.4, 0, 6.283); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (vis && !reduce) requestAnimationFrame(draw);
  };
  const host = cv.parentElement;
  host.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  host.addEventListener('pointerleave', () => { mx = my = -999; });
  const ro = new ResizeObserver(() => { size(); if (reduce) draw(); }); ro.observe(cv);
  const vio = new IntersectionObserver(([en]) => { const was = vis; vis = en.isIntersecting; if (vis && !was && !reduce) requestAnimationFrame(draw); }); vio.observe(cv);
  size(); requestAnimationFrame(draw);
});

/* ---------- home ---------- */
/* checklist + gauge */
const chk = $('#checklist');
if (chk) {
  const boxes = $$('.chk', chk); const n = $('#chk-n'); const msg = $('#chk-msg'); const arc = $('#gauge-arc'); const needle = $('#gauge-needle'); const card = $('#chk-card');
  const L = 251.3;
  const upd = () => {
    const c = boxes.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
    n.textContent = c;
    const k = c / boxes.length; arc.style.strokeDasharray = (L * k).toFixed(1) + ' ' + L;
    const col = c >= 3 ? 'var(--coral)' : c > 0 ? 'var(--amber)' : 'var(--mint)'; arc.style.stroke = col; card.style.borderColor = col;
    needle.style.transform = 'rotate(' + (-90 + 180 * k) + 'deg)';
    msg.textContent = EN ? (c === 0 ? 'Great, if that is true. The check will confirm your foundation is solid.' : c < 3 ? 'There are issues worth closing before a round or a major contract.' : 'Worth checking your company soon. Start with the online check.') : (c === 0 ? 'Отлично, если это правда. Диагностика подтвердит, что фундамент в порядке.' : c < 3 ? 'Есть вопросы, которые лучше закрыть до раунда или крупного контракта.' : 'Стоит проверить компанию в ближайшее время. Начните с диагностики.');
  };
  boxes.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); upd(); }));
  upd();
}

/* x-ray: founder vs investor */
const xr = $('#xray');
if (xr) {
  let view = 'f', auto = true;
  const setV = (v) => {
    view = v; xr.dataset.view = v;
    $$('[data-xv]', xr).forEach((b) => b.setAttribute('aria-selected', b.dataset.xv === v));
    $$('.xnode', xr).forEach((nd) => { $('.xn', nd).textContent = v === 'i' ? nd.dataset.i : nd.dataset.f; });
    $('#x-sum').textContent = v === 'i' ? (EN ? '6 of 6 areas need work before the deal' : '6 из 6 зон требуют работы до сделки') : (EN ? 'Everything looks ready to grow' : 'Все выглядит готовым к росту');
  };
  $$('[data-xv]', xr).forEach((b) => b.addEventListener('click', () => { auto = false; setV(b.dataset.xv); }));
  setV('f');
  if (!reduce) setInterval(() => { if (auto) setV(view === 'f' ? 'i' : 'f'); }, 3800);
}

/* SLS demo: animated index */
const sls = $('#sls-demo');
if (sls) {
  const io2 = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return; io2.disconnect();
    const ring = $('#sls-ring'); const L = 2 * Math.PI * 54; ring.style.strokeDasharray = (L * 0.69).toFixed(1) + ' ' + L.toFixed(1);
  }, { threshold: 0.3 });
  io2.observe(sls);
}

/* ---------- investors ---------- */
const lv = $('#levels');
if (lv) {
  const btns = $$('.lvl', lv); const t = $('#lvl-title'); const c = $('#lvl-text');
  const pick = (b) => { btns.forEach((x) => x.setAttribute('aria-pressed', x === b)); t.textContent = b.dataset.t; c.textContent = b.dataset.c; };
  btns.forEach((b) => b.addEventListener('click', () => pick(b))); pick(btns[1]);
}
const steps = $('#dd-steps');
if (steps && !reduce) {
  const s = $$('.step', steps); let i = 0;
  setInterval(() => { s.forEach((x, j) => x.classList.toggle('on', j === i)); s.forEach((x, j) => x.classList.toggle('done', j < i)); i = (i + 1) % s.length; }, 1700);
}

/* ---------- government ---------- */
const tr = $('#track');
if (tr) {
  const D = EN ? [
    ['We define the problem and the regulatory goal, and identify which acts and authorities the initiative affects.', 'A problem statement, goals and the list of stakeholder authorities.'],
    ['We analyse current regulation, enforcement practice and international experience, and prepare a concept.', 'An analytical note and the concept of the draft law.'],
    ['We draft the amendments, a comparison table and an explanatory note.', 'A draft law package ready for approvals.'],
    ['We support approvals with government bodies, prepare responses to comments and revise the draft.', 'An approved draft and a consolidated table of comments.'],
    ['We support the review and prepare materials and positions for discussions.', 'A draft that has passed review.'],
    ['We take the initiative through to signing and help prepare for its implementation.', 'An adopted law and a plan of next steps.']
  ] : [
    ['Формулируем проблему и цель регулирования, определяем, какие акты и органы затрагивает инициатива.', 'Описание проблемы, цели и круга заинтересованных органов.'],
    ['Анализируем действующее регулирование, практику применения и зарубежный опыт, готовим концепцию.', 'Аналитическая записка и концепция законопроекта.'],
    ['Готовим текст изменений и дополнений, сравнительную таблицу и пояснительную записку.', 'Пакет законопроекта, готовый к согласованию.'],
    ['Сопровождаем согласования с государственными органами, готовим ответы на замечания и дорабатываем проект.', 'Согласованный проект и сводная таблица замечаний.'],
    ['Сопровождаем рассмотрение, готовим материалы и позиции к обсуждениям.', 'Проект, прошедший рассмотрение.'],
    ['Доводим инициативу до подписания и помогаем подготовиться к ее применению.', 'Принятый закон и план дальнейших шагов.']
  ];
  const bs = $$('.stage', tr); const fill = $('#track-fill'); let cur = 0, auto = true;
  const set = (i) => { cur = i; bs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.classList.toggle('done', j < i); }); fill.style.width = ((i + 1) / bs.length * 100) + '%'; $('#st-n').textContent = '0' + (i + 1); $('#st-what').textContent = D[i][0]; $('#st-out').textContent = D[i][1]; const p = $('#st-panel'); p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); };
  bs.forEach((b, i) => b.addEventListener('click', () => { auto = false; set(i); }));
  set(0);
  if (!reduce) setInterval(() => { if (auto) set((cur + 1) % bs.length); }, 3600);
}

/* ---------- PO1K license ---------- */
const lic = $('#lic-card');
if (lic) {
  const st = $$('.lc-step', lic); const n = $('#lc-n'); const status = $('#lc-status'); const stamp = $('#lc-stamp');
  const docsAt = [3, 7, 16, 18, 20]; let i = 0, hold = 0;
  const L = EN ? ['in progress', 'ready to file'] : ['подготовка', 'готово к подаче'];
  const tick = () => {
    st.forEach((s, k) => { s.classList.toggle('done', k < i); s.classList.toggle('now', k === i); });
    n.textContent = i === 0 ? 0 : docsAt[Math.min(i, 5) - 1];
    const fin = i >= st.length; stamp.classList.toggle('on', fin); lic.classList.toggle('fin', fin); status.textContent = fin ? L[1] : L[0];
    if (fin) { hold++; if (hold > 2) { hold = 0; i = 0; } } else i++;
  };
  tick(); if (!reduce) setInterval(tick, 1500); else { i = 5; tick(); }
}
const calc = $('#calc');
if (calc) {
  const cap = $('#c-cap'), rate = $('#c-rate'), mon = $('#c-mon');
  const fmt = (v) => {
    if (EN) return v >= 1e9 ? 'KZT ' + (v / 1e9).toFixed(v % 1e9 ? 1 : 0) + ' bn' : 'KZT ' + Math.round(v / 1e6) + ' m';
    return v >= 1e9 ? (v / 1e9).toFixed(v % 1e9 ? 1 : 0).replace('.', ',') + ' млрд ₸' : Math.round(v / 1e6) + ' млн ₸';
  };
  const months = (m) => EN ? m + (m === 1 ? ' month' : ' months') : m + ' ' + (m % 10 === 1 && m % 100 !== 11 ? 'месяц' : (m % 10 >= 2 && m % 10 <= 4 && (m % 100 < 10 || m % 100 >= 20)) ? 'месяца' : 'месяцев');
  const upd = () => {
    const C = +cap.value * 1e9, r = +rate.value / 100, m = +mon.value; const perM = C * r / 12;
    $('#c-cap-v').textContent = fmt(C); $('#c-rate-v').textContent = rate.value + '%'; $('#c-mon-v').textContent = months(m);
    $('#c-total').textContent = fmt(perM * m); $('#c-month').textContent = fmt(perM);
  };
  [cap, rate, mon].forEach((x) => x.addEventListener('input', upd)); upd();
}
const stops = $('#stops');
if (stops) {
  const bs = $$('.stop', stops); const p = $('#s-panel');
  const pick = (b) => { bs.forEach((x) => x.setAttribute('aria-selected', x === b)); $('#s-r').textContent = b.dataset.r; $('#s-f').textContent = b.dataset.f; p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); };
  bs.forEach((b) => b.addEventListener('click', () => pick(b))); pick(bs[0]);
}
}
