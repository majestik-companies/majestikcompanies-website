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

  const desktop = matchMedia('(min-width: 1000px)');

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
  addEventListener('resize', req);
  addEventListener('load', req);
  onScroll();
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

/* ---- Featured case: film button, shot tiles and the Marketing background sequence ---- */
{
  const reduce = document.documentElement.classList.contains('reduce');
  const canWatch = 'IntersectionObserver' in window;

  // "How it works" films carry a 9:16 cut for phones; pick it before anything loads.
  const tall = matchMedia('(max-width: 699px), (orientation: portrait) and (max-width: 1024px)');
  const pickCut = () => document.querySelectorAll('[data-film] video[data-portrait-src]').forEach(v => {
    if (!v.paused) return;
    const f = v.closest('.film'), p = tall.matches;
    if (!v.dataset.landSrc) { v.dataset.landSrc = v.getAttribute('src'); v.dataset.landPoster = v.getAttribute('poster'); }
    const src = p ? v.dataset.portraitSrc : v.dataset.landSrc;
    if (v.getAttribute('src') === src) return;
    v.poster = p ? v.dataset.portraitPoster : v.dataset.landPoster;
    v.src = src;
    v.width = p ? 1080 : 1920; v.height = p ? 1920 : 1080;
    f.classList.toggle('is-portrait', p);
  });
  pickCut();
  tall.addEventListener('change', pickCut);

  // A film with a second-language cut: the button under it swaps both cuts and its own label.
  document.querySelectorAll('[data-film-lang]').forEach(b => b.addEventListener('click', () => {
    const v = document.getElementById(b.dataset.filmLang), d = v.dataset;
    if (!d.landSrc) { d.landSrc = v.getAttribute('src'); d.landPoster = v.getAttribute('poster'); }
    v.pause();
    [d.landSrc, d.altSrc] = [d.altSrc, d.landSrc]; [d.landPoster, d.altPoster] = [d.altPoster, d.landPoster];
    [d.portraitSrc, d.altPortraitSrc] = [d.altPortraitSrc, d.portraitSrc]; [d.portraitPoster, d.altPortraitPoster] = [d.altPortraitPoster, d.portraitPoster];
    [b.textContent, b.dataset.altLabel] = [b.dataset.altLabel, b.textContent];
    b.lang = b.lang === 'es' ? 'en' : 'es';
    v.removeAttribute('src');
    pickCut();
    const play = v.closest('.film').querySelector('.film-play');
    if (play) { play.hidden = false; v.controls = false; }
  }));

  // The film starts with sound from one large button; native controls take over once it plays.
  document.querySelectorAll('.film').forEach(f => {
    const v = f.querySelector('video'), b = f.querySelector('.film-play');
    if (!v || !b) return;
    v.controls = false;
    b.hidden = false;
    b.addEventListener('click', () => {
      b.hidden = true;
      v.controls = true;
      v.muted = false;
      v.play().catch(() => {});
      v.focus();
    });
    v.addEventListener('ended', () => { v.controls = false; b.hidden = false; });
  });

  // Each keyframe comes alive as its six-second shot while in view.
  const tiles = [...document.querySelectorAll('.clip')];
  if (!reduce && canWatch && tiles.length) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      const li = e.target.closest('.clip'), v = li.querySelector('video');
      if (e.intersectionRatio >= 0.6) {
        if (!v.getAttribute('src')) {
          v.addEventListener('playing', () => li.classList.add('on'), { once: true });
          li.timer = setTimeout(() => { v.src = v.dataset.src; v.play().catch(() => {}); }, 700);
        } else v.play().catch(() => {});
      } else {
        clearTimeout(li.timer);
        v.pause();
      }
    }), { threshold: [0, 0.6] });
    tiles.forEach(li => io.observe(li.querySelector('.clip-media')));
  }

  // Home, Marketing panel: the frames play silently while the open panel is in view.
  const trio = document.querySelector('[data-trio]');
  if (trio && !reduce && canWatch) {
    const vids = [...trio.querySelectorAll('video')];
    new IntersectionObserver(entries => {
      const seen = entries[entries.length - 1].intersectionRatio >= 0.35;
      vids.forEach(v => {
        if (!seen) return v.pause();
        if (!v.getAttribute('src')) {
          v.addEventListener('playing', () => v.parentElement.classList.add('on'), { once: true });
          v.muted = true;
          v.src = v.dataset.src;
        }
        v.play().catch(() => {});
      });
    }, { threshold: [0, 0.35] }).observe(trio);
  }

  // Marketing: the ten shots play in order behind the featured case, cross-fading between two players.
  const box = document.querySelector('[data-seq]');
  if (box && !reduce && canWatch) {
    const list = box.dataset.seq.split(',');
    const make = () => {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      box.appendChild(v);
      return v;
    };
    const vids = [make(), make()];
    let cur = 0, idx = 0, started = false, visible = false;
    const show = () => { vids[cur].classList.add('on'); vids[1 - cur].classList.remove('on'); };
    const queue = () => { vids[1 - cur].src = list[(idx + 1) % list.length]; };
    vids.forEach(v => v.addEventListener('ended', () => {
      if (v !== vids[cur]) return;
      idx = (idx + 1) % list.length;
      cur = 1 - cur;
      if (visible) vids[cur].play().catch(() => {});
      show();
      setTimeout(queue, 900);
    }));
    new IntersectionObserver(entries => entries.forEach(e => {
      visible = e.isIntersecting;
      if (visible && !started) {
        started = true;
        vids[cur].src = list[0];
        vids[cur].addEventListener('playing', show, { once: true });
        queue();
      }
      if (visible) vids[cur].play().catch(() => {});
      else vids[cur].pause();
    }), { threshold: 0.2 }).observe(box);
  }
}
