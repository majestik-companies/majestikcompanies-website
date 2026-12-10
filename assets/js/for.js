/* Majestik Companies — private prospect galleries. Vanilla JS, no requests. */
{
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = document.documentElement.classList.contains('reduce');
  const track = $('.track');
  const slides = $$('.slide');
  const thumbs = $$('.thumbs button');
  const count = $('.count b');
  const prev = $('.arrow.prev');
  const next = $('.arrow.next');
  let cur = 0;

  /* ---- Carousel ---- */
  const go = i => {
    i = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };
  const mark = i => {
    cur = i;
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    thumbs.forEach((t, k) => { t.classList.toggle('on', k === i); t.toggleAttribute('aria-current', k === i); });
    count.textContent = String(i + 1).padStart(2, '0');
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) mark(slides.indexOf(e.target)); });
  }, { root: track, threshold: 0.6 });
  slides.forEach(s => io.observe(s));
  mark(0);
  prev.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  thumbs.forEach(t => t.addEventListener('click', () => go(+t.dataset.go)));

  const gal = $('.gal');
  let galIn = false;
  new IntersectionObserver(([e]) => { galIn = e.intersectionRatio > 0.5; }, { threshold: [0, 0.5, 1] }).observe(gal);
  document.addEventListener('keydown', e => {
    if (!galIn || e.target.matches('input')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  addEventListener('resize', () => track.scrollTo({ left: cur * track.clientWidth }));

  /* ---- Compare: your photo vs our image ---- */
  $$('.cmp-toggle').forEach(btn => {
    const stage = $('.stage', btn.closest('figure'));
    const range = $('.cmp-range', stage);
    const set = v => { v = Math.max(0, Math.min(100, v)); stage.style.setProperty('--x', v + '%'); range.value = v; };
    let raf;
    const sweep = (from, to, ms) => {
      cancelAnimationFrame(raf);
      if (reduce) { set(to); return; }
      const t0 = performance.now();
      const step = t => {
        const k = Math.min(1, (t - t0) / ms);
        const e = 1 - Math.pow(1 - k, 3);
        set(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    btn.addEventListener('click', () => {
      const on = !stage.classList.contains('cmp-on');
      stage.classList.toggle('cmp-on', on);
      btn.setAttribute('aria-pressed', on);
      range.tabIndex = on ? 0 : -1;
      range.style.pointerEvents = 'none';
      $('span', btn).textContent = on ? 'Hide your photo' : 'Compare with your photo';
      if (on) sweep(0, 50, 900);
    });
    range.addEventListener('input', () => set(+range.value));
    const fromEvent = e => {
      const r = stage.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    stage.addEventListener('pointerdown', e => {
      if (!stage.classList.contains('cmp-on')) return;
      cancelAnimationFrame(raf);
      stage.setPointerCapture(e.pointerId);
      fromEvent(e);
      const move = ev => fromEvent(ev);
      const up = () => { stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up); };
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerup', up);
      stage.addEventListener('pointercancel', up);
    });
  });

  /* ---- Reveals below the carousel ---- */
  const rv = $$('.keep-in > *, .film > *, .reply > *');
  rv.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 0.08 + 's'; });
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  rv.forEach(el => ro.observe(el));
}
