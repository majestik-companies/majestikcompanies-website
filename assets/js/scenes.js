/* Majestik Companies — scroll scenes. Vanilla JS, no dependencies.
   Every [data-scene] is a tall section with a sticky stage inside. While it scrolls past,
   the section gets --p (0 to 1). With data-steps="n" it is split into n chapters:
   the section gets data-step and --sp (progress inside the chapter), and every
   [data-item="k"] inside it gets .on (k is the current chapter) or .past (k is behind).
   data-start (0 to 1) keeps the first part of the scroll for an opening move. */
{
  const root = document.documentElement;
  const scenes = [...document.querySelectorAll('[data-scene]')];

  if (!root.classList.contains('reduce') && scenes.length) {
    const items = new Map(scenes.map(s => [s, [...s.querySelectorAll('[data-item]')]]));
    // A scene with data-track moves its [class$="-track"] sideways: --dist is how far it has to go.
    const measure = () => scenes.filter(s => s.hasAttribute('data-track')).forEach(s => {
      const t = s.querySelector('[class$="-track"]');
      const last = t && t.lastElementChild;
      if (!last) return;
      // The track's own transform moves both boxes equally, so their difference is stable.
      const end = last.getBoundingClientRect().right - t.getBoundingClientRect().left + parseFloat(getComputedStyle(t).paddingRight);
      s.style.setProperty('--dist', `${Math.max(0, Math.ceil(end - t.clientWidth))}px`);
    });
    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = innerHeight;
      for (const s of scenes) {
        const r = s.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const total = Math.max(1, s.offsetHeight - vh);
        const p = Math.min(1, Math.max(0, -r.top / total));
        s.style.setProperty('--p', p.toFixed(4));

        const n = +s.dataset.steps || 0;
        if (!n) continue;
        const start = +s.dataset.start || 0;
        const q = Math.min(0.9999, Math.max(0, (p - start) / (1 - start)));
        const i = Math.floor(q * n);
        s.style.setProperty('--sp', (q * n - i).toFixed(4));
        if (s.dataset.step !== String(i)) {
          s.dataset.step = i;
          items.get(s).forEach(el => {
            const k = +el.dataset.item;
            el.classList.toggle('on', k === i);
            el.classList.toggle('past', k < i);
          });
        }
      }
    };

    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', () => { measure(); req(); });
    addEventListener('load', () => { measure(); req(); });
    measure();
    update();
  }
}
