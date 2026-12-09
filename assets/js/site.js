/* Majestik Companies — interactions. Vanilla JS, no dependencies. */
{
  const root = document.documentElement;
  const reduce = root.classList.contains('reduce');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- Split headlines into masked words ---- */
  const splitWords = (el, cls) => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            if (cls === 'sw') {
              const s = document.createElement('span'); s.className = 'sw'; s.textContent = part; frag.append(s);
            } else {
              const w = document.createElement('span'); w.className = 'w';
              const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
              w.append(inner); frag.append(w);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  };
  $$('.split').forEach(el => splitWords(el));
  const statement = $('.statement');
  if (statement) splitWords(statement, 'sw');

  /* ---- Reveal on view ---- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  $$('.rv, .mask, .split').forEach(el => io.observe(el));
  // The hero is always on screen at load, so reveal it without waiting for the observer.
  requestAnimationFrame(() => $$('.cine .split, .cine .rv').forEach(el => el.classList.add('in')));

  /* ---- Navigation ---- */
  const nav = $('.nav');
  const menuBtn = $('.menu-btn');
  const menu = $('#menu');
  let lastY = scrollY;
  const setMenu = open => {
    root.classList.toggle('menu-open', open);
    if (open) nav.classList.remove('hide');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('span').textContent = open ? 'Close' : 'Menu';
    menu.inert = !open;
    if (open) menu.querySelector('a').focus({ preventScroll: true });
  };
  if (menuBtn && menu) {
    menu.inert = true;
    menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });
  }

  /* ---- Expertise accordion ---- */
  $$('.xp-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('.xp-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---- Cursor preview over expertise rows (desktop) ---- */
  const peek = $('.peek');
  if (peek && fine && !reduce) {
    const items = $$('.peek > *');
    let tx = 0, ty = 0, px = innerWidth / 2, py = innerHeight / 2, running = false;
    const follow = () => {
      px += (tx - px) * 0.14; py += (ty - py) * 0.14;
      peek.style.left = px + 'px'; peek.style.top = py + 'px';
      if (running) requestAnimationFrame(follow);
    };
    $$('.xp > li').forEach((li, idx) => {
      const btn = $('.xp-btn', li);
      btn.addEventListener('pointerenter', e => {
        if (btn.getAttribute('aria-expanded') === 'true') return;
        tx = px = e.clientX; ty = py = e.clientY;
        items.forEach((it, j) => it.classList.toggle('on', j === idx));
        peek.classList.add('on');
        if (!running) { running = true; follow(); }
      });
      btn.addEventListener('pointermove', e => { tx = e.clientX + 40; ty = e.clientY; });
      btn.addEventListener('pointerleave', () => { peek.classList.remove('on'); running = false; });
      btn.addEventListener('click', () => peek.classList.remove('on'));
    });
  }

  /* ---- Magnetic buttons (desktop) ---- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.28;
        const y = (e.clientY - r.top - r.height / 2) * 0.38;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      el.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
    });
  }

  /* ---- Work: horizontal track ---- */
  const workPin = $('.work-pin');
  const track = $('.work-track');
  const bar = $('.work-bar i');
  const desktop = matchMedia('(min-width: 1000px)');
  const pinned = () => desktop.matches && !reduce;
  const sizeWork = () => {
    if (!workPin || !track) return;
    if (pinned()) {
      track.style.transform = '';
      const dist = Math.max(0, track.scrollWidth - innerWidth);
      workPin.style.setProperty('--pin-h', `${dist + innerHeight}px`);
    } else {
      track.style.transform = '';
      workPin.style.removeProperty('--pin-h');
    }
  };
  if (track) {
    track.addEventListener('scroll', () => {
      if (pinned() || !bar) return;
      const max = track.scrollWidth - track.clientWidth;
      bar.style.width = (max > 0 ? (track.scrollLeft / max) * 100 : 0) + '%';
    }, { passive: true });
    $$('.work-ctrl .round').forEach(b => b.addEventListener('click', () => {
      const step = track.querySelector('.pj').getBoundingClientRect().width + 24;
      track.scrollBy({ left: b.dataset.dir === 'prev' ? -step : step, behavior: reduce ? 'auto' : 'smooth' });
    }));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        $(`.work-ctrl .round[data-dir="${e.key === 'ArrowRight' ? 'next' : 'prev'}"]`)?.click();
      }
    });
  }

  /* ---- Scroll-driven scenes ---- */
  const hero = $('.cine-art');
  const proc = $('.proc-pin');
  const steps = $$('.proc-steps li');
  const nums = $$('.proc-num span');
  const meter = $('.proc-meter i');
  const phone = $('.vision .phone');
  let ticking = false;

  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;

    if (nav) {
      nav.classList.toggle('scrolled', y > 40);
      const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
      if (root.classList.contains('menu-open') || y < vh * 0.9 || goingUp) nav.classList.remove('hide');
      else if (goingDown) nav.classList.add('hide');
      lastY = y;
    }
    if (reduce) return;

    if (hero) hero.style.setProperty('--zoom', (1 + clamp(y / vh, 0, 1) * 0.14).toFixed(4));

    if (statement) {
      const r = statement.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      const words = statement.querySelectorAll('.sw');
      const on = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < on));
    }

    if (workPin && track && pinned()) {
      const r = workPin.getBoundingClientRect();
      const total = workPin.offsetHeight - vh;
      const p = clamp(-r.top / (total || 1), 0, 1);
      const dist = Math.max(0, track.scrollWidth - innerWidth);
      track.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
      if (bar) bar.style.width = p * 100 + '%';
    }

    if (proc && steps.length && desktop.matches) {
      const r = proc.getBoundingClientRect();
      const total = proc.offsetHeight - vh;
      const p = clamp(-r.top / (total || 1), 0, 0.9999);
      const idx = Math.floor(p * steps.length);
      steps.forEach((s, i) => s.classList.toggle('on', i === idx));
      nums.forEach((n, i) => { n.classList.toggle('on', i === idx); n.classList.toggle('past', i < idx); });
      if (meter) meter.style.width = ((idx + 1) / steps.length) * 100 + '%';
    }

    if (phone) {
      const r = phone.getBoundingClientRect();
      const c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      phone.style.setProperty('--py', `${(c * -60).toFixed(1)}px`);
      phone.style.setProperty('--pr', `${(c * -3).toFixed(2)}deg`);
      phone.classList.toggle('night', c < -0.05);
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { sizeWork(); req(); });
  addEventListener('load', () => { sizeWork(); req(); });
  sizeWork(); onScroll();
}

/* ---- Client reels: play muted while at least half in view; one sound at a time ----
   Without JS, or with reduced motion, the videos keep their native controls and never autoplay. */
{
  const reduce = document.documentElement.classList.contains('reduce');
  const videos = [...document.querySelectorAll('[data-reels] video')];
  if (!reduce && videos.length && 'IntersectionObserver' in window) {
    const btnOf = v => v.parentElement.querySelector('.reel-sound');
    const sync = v => {
      const b = btnOf(v);
      b.setAttribute('aria-pressed', String(!v.muted));
      b.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
    };
    const play = v => v.play().catch(() => { v.muted = true; sync(v); v.play().catch(() => {}); });

    videos.forEach(v => {
      v.removeAttribute('controls');
      v.muted = true;
      const b = btnOf(v);
      b.hidden = false;
      b.addEventListener('click', () => {
        const on = v.muted;
        videos.forEach(o => { if (o !== v && !o.muted) { o.muted = true; sync(o); } });
        v.muted = !on;
        sync(v);
        if (v.paused) play(v);
      });
    });

    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.intersectionRatio >= 0.5) play(e.target);
      else { e.target.pause(); }
    }), { threshold: [0, 0.5] });
    videos.forEach(v => io.observe(v));
  }
}

/* ---- Selected work: filters and a viewer. Without JS the cards are plain links. ---- */
{
  const grid = document.querySelector('.wk-grid');
  const dlg = document.querySelector('.lb');
  if (grid && dlg && typeof dlg.showModal === 'function') {
    const cards = [...grid.querySelectorAll('.wk')];
    const buttons = [...document.querySelectorAll('.wk-filters button')];
    const media = dlg.querySelector('.lb-media');
    const cap = dlg.querySelector('figcaption');
    const count = dlg.querySelector('.lb-count');
    let list = cards, at = 0, opener = null;

    buttons.forEach(b => b.addEventListener('click', () => {
      const f = b.dataset.filter;
      buttons.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      let i = 0;
      cards.forEach(c => {
        const on = f === 'all' || c.dataset.cat === f;
        c.hidden = !on;
        c.classList.remove('show');
        if (on) { void c.offsetWidth; c.style.setProperty('--d', `${Math.min(i++, 10) * 0.05}s`); c.classList.add('show'); }
      });
    }));

    const show = i => {
      at = (i + list.length) % list.length;
      const c = list[at];
      const img = c.querySelector('img');
      media.replaceChildren();
      if (c.dataset.video) {
        const v = document.createElement('video');
        Object.assign(v, { src: c.dataset.video, poster: img.getAttribute('src'), controls: true, playsInline: true, autoplay: true });
        v.setAttribute('aria-label', c.dataset.title);
        media.append(v);
      } else {
        const big = img.cloneNode();
        big.removeAttribute('loading');
        media.append(big);
      }
      cap.querySelector('.k').textContent = c.dataset.kind;
      cap.querySelector('b').textContent = c.dataset.title;
      cap.querySelector('p').textContent = c.dataset.text;
      const link = cap.querySelector('.lb-link');
      link.href = c.querySelector('a').getAttribute('href');
      link.textContent = `${c.dataset.linkLabel} →`;
      count.textContent = `${at + 1} / ${list.length}`;
    };

    cards.forEach(c => c.querySelector('a').addEventListener('click', e => {
      e.preventDefault();
      list = cards.filter(o => !o.hidden);
      opener = e.currentTarget;
      show(list.indexOf(c));
      dlg.showModal();
    }));
    dlg.querySelector('.lb-prev').addEventListener('click', () => show(at - 1));
    dlg.querySelector('.lb-next').addEventListener('click', () => show(at + 1));
    dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    });
    // Click on the dark area closes; swipe sideways on touch screens moves between pieces.
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('lb-in')) dlg.close(); });
    let x0 = null;
    media.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    media.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    });
    dlg.addEventListener('close', () => { media.replaceChildren(); opener?.focus(); });
  }
}
