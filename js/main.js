/* =========================================================
   MAIN — name loader, hero intro, smooth scroll, choreography
   ========================================================= */
(function () {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = window.GEAR || { S: {} };
  const S = G.S;
  const ROLL = '2K26MEU01SN001';

  /* ---------------- render builds (stacked cards) ---------------- */
  const P = window.PROJECTS;
  const stack = $('#stack');
  stack.innerHTML = P.map((p, i) => `
    <article class="card" style="--c:${p.accent};--i:${i}">
      <div class="card-inner">
        <div class="card-media" data-cursor="view" data-open="${p.id}">
          <img src="${p.cover}" alt="${p.title}" loading="${i < 2 ? 'eager' : 'lazy'}" />
          <span class="card-no">${p.no}</span>
        </div>
        <div class="card-body">
          <p class="mono card-meta"><span>Build ${p.no} / ${String(P.length).padStart(2, '0')}</span><span>${p.tags[0]}</span></p>
          <h3>${p.title}</h3>
          <p class="card-short">${p.short}</p>
          <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>
          <button class="card-btn" data-open="${p.id}"><span>Open the build</span><i>→</i></button>
        </div>
      </div>
    </article>`).join('');

  /* ---------------- contact links ---------------- */
  const C = window.CONFIG || {};
  const links = [];
  if (C.email) links.push([`mailto:${C.email}`, C.email]);
  if (C.phone) links.push([`tel:${C.phone.replace(/\s/g, '')}`, C.phone]);
  if (C.linkedin) links.push([C.linkedin, 'LinkedIn ↗']);
  if (C.instagram) links.push([C.instagram, 'Instagram ↗']);
  if (C.github) links.push([C.github, 'GitHub ↗']);
  $('#contactLinks').innerHTML = links.map(([h, t]) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`).join('');
  const cta = $('#contactCta');
  if (C.email) cta.href = `mailto:${C.email}`;
  else if (links[0]) { cta.href = links[0][0]; cta.target = '_blank'; }
  else cta.href = '#hero';
  $('#year').textContent = new Date().getFullYear();

  /* ---------------- clock ---------------- */
  const clock = $('#heroClock');
  const tickClock = () => (clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false }) + ' IST');
  tickClock(); setInterval(tickClock, 1000);

  /* ---------------- barcode from the roll number ---------------- */
  (function barcode() {
    const svg = $('#barcode'), NS = 'http://www.w3.org/2000/svg';
    let x = 0;
    const bars = [];
    [...('*' + ROLL + '*')].forEach((ch) => {
      const c = ch.charCodeAt(0);
      for (let k = 0; k < 4; k++) {
        const w = 1 + ((c >> k) & 1) + ((c >> (k + 3)) & 1);
        if (k % 2 === 0) bars.push([x, w]);
        x += w + 0.6;
      }
      x += 1.2;
    });
    const scale = 300 / x;
    bars.forEach(([bx, w]) => {
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', (bx * scale).toFixed(2)); r.setAttribute('y', 0);
      r.setAttribute('width', (w * scale).toFixed(2)); r.setAttribute('height', 50);
      svg.appendChild(r);
    });
  })();

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else $(target)?.scrollIntoView({ behavior: 'smooth' });
  };
  $$('[data-link]').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    lenis && lenis.start();
    scrollTo(href);
  }));
  $('#burger').addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) gsap.fromTo('.mobile-menu nav a', { yPercent: 120, rotate: 6, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, stagger: 0.06, duration: 0.9, ease: 'expo.out', delay: 0.2 });
  });

  /* =========================================================
     LOADER — the name itself is the progress bar
     ========================================================= */
  const makeLetters = (el, word) => {
    el.innerHTML = [...word].map((c) => `<span class="ll"><span class="ll-out">${c}</span><span class="ll-fill">${c}</span></span>`).join('');
    return $$('.ll', el);
  };
  const L1 = makeLetters($('#lnRow1'), 'SARANSH');
  const L2 = makeLetters($('#lnRow2'), 'PANCHAL');
  const LL = [...L1, ...L2];
  const fills = LL.map((l) => l.querySelector('.ll-fill'));

  gsap.set(LL, { yPercent: 120, rotateX: -90, opacity: 0 });
  gsap.set('.loader-top, .loader-bot', { opacity: 0 });
  const loaderIn = gsap.timeline({ delay: 0.15 })
    .to(LL, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: { each: 0.045, from: 'start' } })
    .to('.loader-top, .loader-bot', { opacity: 1, duration: 0.6 }, '-=.6')
    .add(() => gsap.to('#loaderRoll', { duration: 1.4, scrambleText: { text: ROLL, chars: '0123456789KMEUSN', speed: 0.4 } }), '-=.4');

  const imgs = [$('#hpImg'), ...$$('.card img').slice(0, 2)];
  let loaded = 0;
  const total = imgs.length + 1;
  const bump = () => loaded++;
  imgs.forEach((im) => (im.complete ? bump() : (im.addEventListener('load', bump), im.addEventListener('error', bump))));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
  setTimeout(() => (loaded = total), 8000); // safety net

  const statusEl = $('#loaderStatus');
  const statuses = ['Calibrating', 'Wiring up', 'Flashing firmware', 'Bench testing', 'Ready'];
  const prog = { v: 0 };
  const minTime = reduced ? 0.2 : 2.6;
  const t0 = performance.now();
  let done = false;

  let lastT = t0;
  (function loop() {
    const now = performance.now(), dt = Math.min((now - lastT) / 1000, 0.1); lastT = now;
    const elapsed = (now - t0) / 1000;
    const target = Math.min(loaded / total, Math.max(0, (elapsed - 0.5) / minTime));
    prog.v += (target - prog.v) * (1 - Math.pow(0.004, dt));
    if (target >= 1 && prog.v > 0.995) prog.v = 1;
    const n = LL.length;
    fills.forEach((f, i) => f.style.setProperty('--f', Math.max(0, Math.min(1, prog.v * n - i)).toFixed(3)));
    statusEl.textContent = statuses[Math.min(statuses.length - 1, Math.floor(prog.v * (statuses.length - 1) + 0.0001))];
    if (prog.v >= 1) { if (!done) { done = true; loaderIn.progress(1); setTimeout(exitLoader, 250); } return; }
    requestAnimationFrame(loop);
  })();

  function exitLoader() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to(fills, { color: '#f4efe6', duration: 0.25, stagger: 0.015, ease: 'none' })
      .to('.loader-top, .loader-bot', { opacity: 0, duration: 0.4, ease: 'power2.in' }, '<')
      .to(L1, { yPercent: -160, rotate: () => gsap.utils.random(-25, 25), opacity: 0, duration: 1, stagger: { each: 0.04, from: 'center' } }, '+=.05')
      .to(L2, { yPercent: 160, rotate: () => gsap.utils.random(-25, 25), opacity: 0, duration: 1, stagger: { each: 0.04, from: 'center' } }, '<')
      .to('.loader-cols i', { scaleY: 0, duration: 1.1, stagger: { each: 0.07, from: 'center' } }, '-=.55')
      .add(heroIntro, '-=.9')
      .add(() => $('#loader').remove());
    if (reduced) tl.progress(1);
  }

  /* =========================================================
     HERO INTRO — photo assembles from strips, name flips up
     ========================================================= */
  const NSTRIP = 7;
  const strips = $('#hpStrips');
  for (let i = 0; i < NSTRIP; i++) {
    const s = document.createElement('i');
    s.style.left = (i / NSTRIP) * 100 + '%';
    s.style.width = `calc(${100 / NSTRIP}% + 1px)`;
    s.style.backgroundSize = `${NSTRIP * 100}% 100%`;
    s.style.backgroundPosition = `${(i / (NSTRIP - 1)) * 100}% 50%`;
    strips.appendChild(s);
  }
  const stripEls = $$('i', strips);

  const hn1 = SplitText.create('.hn-1', { type: 'chars' });
  const hn2 = SplitText.create('.hn-2', { type: 'chars' });
  const lede = $$('.hero-lede .rl > span');

  gsap.set([...hn1.chars, ...hn2.chars], { yPercent: 80, rotateX: -110, opacity: 0, filter: 'blur(12px)', transformOrigin: '50% 100% -30px' });
  gsap.set(stripEls, { yPercent: (i) => (i % 2 ? 110 : -110), opacity: 0 });
  gsap.set('#hpImg', { opacity: 0 });
  gsap.set('.hp-disc', { scale: 0, rotate: -90 });
  gsap.set('.hp-ring', { scale: 1.5, opacity: 0 });
  gsap.set('.hp-ring .r2', { strokeDasharray: '0 600' });
  gsap.set('.hp-ghost.g1', { x: -90, y: 10, opacity: 0 });
  gsap.set('.hp-ghost.g2', { x: 90, y: -10, opacity: 0 });
  gsap.set('.hp-badge', { scale: 0, rotate: -200 });
  gsap.set(lede, { yPercent: 110 });
  gsap.set(['.hero-top .h-tag', '.hero-roll', '.hero-scroll', '.hp-cap', '.nav'], { opacity: 0 });
  gsap.set('.nav', { yPercent: -100 });

  function heroIntro() {
    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => {
        document.body.classList.remove('is-loading');
        lenis && lenis.start();
        gsap.set('#hpImg', { opacity: 1 });
        strips.style.display = 'none';
        gsap.set('.hp-person', { clearProps: 'filter' });
        idlePhoto();
        buildHeroOut();
        ScrollTrigger.refresh();
      }
    });
    tl.to(S, { intro: 1, duration: 3.2, ease: 'power3.out' }, 0)
      // ember sun rises behind him, orbit ring snaps in and draws
      .to('.hp-disc', { scale: 1, rotate: 0, duration: 1.6, ease: 'elastic.out(1, .65)' }, 0.05)
      .to('.hp-ring', { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out' }, 0.2)
      .to('.hp-ring .r2', { strokeDasharray: '60 540', duration: 1.6, ease: 'power3.out' }, 0.3)
      // colour ghosts slam in from both sides and lock together
      .to('.hp-ghost', { opacity: 0.9, duration: 0.3, ease: 'none' }, 0.45)
      .to('.hp-ghost', { x: 0, y: 0, duration: 1.1, ease: 'expo.inOut' }, 0.45)
      // body assembles from strips crashing in from top and bottom
      .to(stripEls, { yPercent: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: { each: 0.06, from: 'center' } }, 0.6)
      .to('.hp-ghost', { opacity: 0, duration: 0.6, ease: 'power2.out' }, 1.45)
      .fromTo('.hp-person', { filter: 'brightness(2.4) saturate(0)' }, { filter: 'brightness(1) saturate(1)', duration: 1.4, ease: 'power2.out' }, 1.2)
      .fromTo('.hp-scan', { yPercent: -100, opacity: 1 }, { yPercent: 900, opacity: 0, duration: 1.3, ease: 'power2.inOut' }, 1.2)
      .to('.hp-badge', { scale: 1, rotate: 0, duration: 1.4, ease: 'back.out(1.6)' }, 1.4)
      // name: letters flip up out of the floor, from the middle out
      .to(hn1.chars, { yPercent: 0, rotateX: 0, opacity: 1, filter: 'blur(0px)', duration: 1.4, stagger: { each: 0.05, from: 'center' } }, 0.35)
      .to(hn2.chars, { yPercent: 0, rotateX: 0, opacity: 1, filter: 'blur(0px)', duration: 1.4, stagger: { each: 0.05, from: 'center' } }, 0.55)
      .to(lede, { yPercent: 0, duration: 1.2, stagger: 0.09 }, 1.3)
      .to(['.hero-top .h-tag', '.hero-roll', '.hero-scroll', '.hp-cap'], { opacity: 1, duration: 0.8, stagger: 0.08 }, 1.5)
      .add(() => gsap.to('#heroRoll', { duration: 1.4, scrambleText: { text: ROLL, chars: '0123456789KMEUSN', speed: 0.5 } }), 1.5)
      .to('.nav', { opacity: 1, yPercent: 0, duration: 1.2 }, 1.6);
    if (reduced) tl.progress(1);
  }

  // after the intro: gentle float + a quick RGB glitch every few seconds
  function idlePhoto() {
    if (reduced) return;
    gsap.to('.hp-person', { y: -10, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const glitch = () => {
      gsap.timeline({ onComplete: () => gsap.delayedCall(gsap.utils.random(4, 7), glitch) })
        .set('.hp-ghost', { opacity: 0.7 })
        .to('.hp-ghost.g1', { x: -9, duration: 0.06, ease: 'none' }, 0)
        .to('.hp-ghost.g2', { x: 9, duration: 0.06, ease: 'none' }, 0)
        .to('.hp-ghost', { x: 0, duration: 0.08, ease: 'none' }, 0.12)
        .to('.hp-ghost.g1', { x: 6, duration: 0.05, ease: 'none' }, 0.2)
        .to('.hp-ghost', { x: 0, opacity: 0, duration: 0.12, ease: 'none' }, 0.26);
    };
    gsap.delayedCall(3, glitch);
  }

  function buildHeroOut() {
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hn-1', { xPercent: -18, ease: 'none' }, 0)
      .to('.hn-2', { xPercent: 14, ease: 'none' }, 0)
      .to('#heroPhoto', { yPercent: -10, ease: 'none' }, 0)
      .to('.hp-disc', { scale: 1.35, opacity: 0.4, ease: 'none' }, 0)
      .to('.hp-ring', { scale: 0.8, opacity: 0, ease: 'none' }, 0)
      .to('.hp-stage', { scale: 0.9, rotate: -4, ease: 'none' }, 0)
      .to(['.hero-bottom', '.hero-top'], { opacity: 0, y: -50, ease: 'none' }, 0);
  }

  /* ---------------- cursor + pointer effects ---------------- */
  if (fine) {
    const cur = $('.cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); });
    document.addEventListener('pointerover', (e) => {
      const v = e.target.closest('[data-cursor="view"]');
      const h = e.target.closest('a, button, input, .knob, .prox-object, .magnetic');
      cur.classList.toggle('is-view', !!v);
      cur.classList.toggle('is-hover', !v && !!h);
    });

    // photo 3D tilt
    const ph = $('#heroPhoto');
    gsap.set(ph, { transformPerspective: 1200 });
    const rX = gsap.quickTo(ph, 'rotateX', { duration: 1, ease: 'power3' }), rY = gsap.quickTo(ph, 'rotateY', { duration: 1, ease: 'power3' });
    addEventListener('pointermove', (e) => {
      if (scrollY > innerHeight) return;
      rY((e.clientX / innerWidth - 0.5) * 14);
      rX(-(e.clientY / innerHeight - 0.5) * 10);
    });

    $$('.magnetic').forEach((m) => {
      const xTo = gsap.quickTo(m, 'x', { duration: 0.6, ease: 'elastic.out(1,.4)' });
      const yTo = gsap.quickTo(m, 'y', { duration: 0.6, ease: 'elastic.out(1,.4)' });
      m.addEventListener('pointermove', (e) => {
        const r = m.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      m.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    // ID card follows the pointer
    const card = $('#idCard');
    const cX = gsap.quickTo(card, 'rotateX', { duration: 0.8, ease: 'power3' }), cY = gsap.quickTo(card, 'rotateY', { duration: 0.8, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      cY(nx * 16); cX(-ny * 12);
      card.style.setProperty('--gx', (nx + 0.5) * 100 + '%');
      card.style.setProperty('--gy', (ny + 0.5) * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { cX(0); cY(0); });
  }

  /* ---------------- progress bar ---------------- */
  gsap.to('.scroll-progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* ---------------- loops that react to scroll speed ---------------- */
  const loops = [
    gsap.to('.ticker-track', { xPercent: -50, ease: 'none', duration: 26, repeat: -1 }),
    gsap.to('.belt:not(.rev) .belt-track', { xPercent: -50, ease: 'none', duration: 34, repeat: -1 }),
    gsap.fromTo('.belt.rev .belt-track', { xPercent: -50 }, { xPercent: 0, ease: 'none', duration: 34, repeat: -1 })
  ];
  let dir = 1;
  const skewTo = gsap.quickTo('.ticker, .belts', 'skewY', { duration: 0.5, ease: 'power3' });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const v = self.getVelocity();
      S.boost = Math.min(Math.abs(v) / 150, 12);
      dir = self.direction;
      skewTo(gsap.utils.clamp(-1.2, 1.2, v / -900));
      loops.forEach((l) => gsap.to(l, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 6)), duration: 0.2, overwrite: true, onComplete: () => gsap.to(l, { timeScale: dir, duration: 1 }) }));
    }
  });

  /* ---------------- section tags + big titles ---------------- */
  $$('.sec-tag').forEach((el) => {
    gsap.from(el.children, { yPercent: 100, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    const t = el.lastElementChild, txt = t.textContent;
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(t, { duration: 1.2, scrambleText: { text: txt, chars: 'SARNHPCL01/_', speed: 0.5 } }) });
  });
  $$('[data-split]').forEach((el) => {
    const sp = SplitText.create(el, { type: 'chars,words', mask: 'chars' });
    gsap.from(sp.chars, { yPercent: 120, rotate: 10, duration: 1.3, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* ---------------- intro: ID card + statement ---------------- */
  gsap.fromTo('#idCard', { rotateY: -55, rotateX: 28, y: 140, scale: 0.8, opacity: 0.2 }, {
    rotateY: 0, rotateX: 0, y: 0, scale: 1, opacity: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '.id-wrap', start: 'top bottom', end: 'center 55%', scrub: 1 }
  });
  gsap.fromTo('.id-shine', { xPercent: -160 }, { xPercent: 160, ease: 'none', scrollTrigger: { trigger: '.id-wrap', start: 'top 80%', end: 'bottom 30%', scrub: true } });
  gsap.from('#barcode rect', { scaleY: 0, transformOrigin: '50% 100%', stagger: 0.012, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '#barcode', start: 'top 92%' } });
  ScrollTrigger.create({ trigger: '.id-roll', start: 'top 90%', once: true, onEnter: () => gsap.to('.id-roll', { duration: 1.6, scrambleText: { text: ROLL, chars: '0123456789KMEUSN', speed: 0.4 } }) });

  const stmt = SplitText.create('#statement', { type: 'words' });
  gsap.set(stmt.words, { opacity: 0.12 });
  gsap.to(stmt.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#statement', start: 'top 80%', end: 'bottom 50%', scrub: true } });
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, '0')), scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.from('.fact', { y: 60, opacity: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.facts', start: 'top 88%' } });

  /* ---------------- builds: stacked cards ---------------- */
  gsap.from('.work-sub', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.work-sub', start: 'top 90%' } });
  const cards = $$('.card');
  cards.forEach((card, i) => {
    const inner = card.querySelector('.card-inner'), media = card.querySelector('.card-media'), img = media.querySelector('img');
    // arrival: card swings up, photo opens from a slit
    gsap.fromTo(card, { rotateX: 18, y: 120, transformPerspective: 1400, transformOrigin: '50% 0%' }, {
      rotateX: 0, y: 0, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 25%', scrub: 1 }
    });
    gsap.fromTo(media, { clipPath: 'inset(42% 18% 42% 18% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 18px)', ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 20%', scrub: 1 }
    });
    gsap.fromTo(img, { scale: 1.45, rotate: 4 }, { scale: 1, rotate: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.from(card.querySelectorAll('.card-body > *'), { y: 50, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 55%' } });
    gsap.from(card.querySelector('.card-no'), { yPercent: 100, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 50%' } });
    // departure: when the next card slides over, this one sinks back
    const next = cards[i + 1];
    if (next) {
      gsap.fromTo(inner, { scale: 1, filter: 'brightness(1) blur(0px)' }, {
        scale: 0.86, filter: 'brightness(.35) blur(2px)', ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true }
      });
    }
  });

  /* ---------------- lab ---------------- */
  const pp = $('#pipePath');
  if (pp) {
    const len = pp.getTotalLength();
    gsap.set(pp, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(pp, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.pipeline', start: 'top 80%', end: 'bottom 55%', scrub: true } });
  }
  gsap.from('.pipe-node', { y: 60, opacity: 0, stagger: 0.15, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.pipeline', start: 'top 80%' } });
  gsap.from('.lab-sub', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.lab-sub', start: 'top 90%' } });
  $$('.sim').forEach((s, i) => {
    gsap.from(s, { y: 120, opacity: 0, scale: 0.94, rotate: i % 2 ? 2 : -2, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 90%' } });
  });

  /* ---------------- path: timeline ---------------- */
  gsap.to('.tl-line span', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  $$('.tl-item').forEach((it, i) => {
    const left = i % 2 === 0;
    gsap.from(it.querySelector('.tl-card'), { x: left ? -100 : 100, rotate: left ? -5 : 5, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: it, start: 'top 82%' } });
    ScrollTrigger.create({ trigger: it, start: 'top 60%', end: 'max', toggleClass: 'lit' });
  });

  /* ---------------- contact ---------------- */
  $$('.cb-line').forEach((line) => {
    const f = line.querySelector('.fillable');
    gsap.from(f, { yPercent: 110, rotate: 3, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 92%' } });
    gsap.fromTo(f, { backgroundPositionX: '100%' }, { backgroundPositionX: '0%', ease: 'none', scrollTrigger: { trigger: line, start: 'top 80%', end: 'top 40%', scrub: true } });
  });
  gsap.from('.cta', { scale: 0, rotate: -120, duration: 1.4, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: '.contact-big', start: 'top 55%' } });
  gsap.from('.contact-row a', { y: 30, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.contact-row', start: 'top 92%' } });
  const foot = SplitText.create('.foot-name', { type: 'chars', mask: 'chars' });
  gsap.from(foot.chars, { yPercent: 100, duration: 1.2, ease: 'expo.out', stagger: { each: 0.03, from: 'center' }, scrollTrigger: { trigger: '.footer', start: 'top 95%' } });

  /* ---------------- particles: a new shape per section ---------------- */
  if (!G.failed) {
    // [section, morph index, x, y, scale]
    const states = [
      ['#hero', 0, 3.4, 0.2, 1.15],
      ['#intro', 1, -3.9, 0, 0.95],
      ['#work', 2, 0, 0, 1.15],
      ['#lab', 3, 0, -2.4, 1],
      ['#path', 4, 3.8, 0, 0.95],
      ['#contact', 5, 0, 0.4, 1.25]
    ].map(([sel, ...v]) => [$(sel), ...v]);
    const updateShape = () => {
      const vh = innerHeight;
      let [, m, x, y, sc] = states[0];
      for (let i = 1; i < states.length; i++) {
        const top = states[i][0].getBoundingClientRect().top;
        const p = gsap.utils.clamp(0, 1, (vh * 0.8 - top) / (vh * 0.6));
        m += p;
        x += (states[i][2] - x) * p; y += (states[i][3] - y) * p; sc += (states[i][4] - sc) * p;
      }
      S.morph = m; S.x = x; S.y = y; S.scale = sc;
    };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: updateShape, onRefresh: updateShape });
    updateShape();
  }

  /* =========================================================
     MODAL
     ========================================================= */
  const modal = $('#modal'), panel = $('.modal-panel'), content = $('#modalContent');
  let current = -1, modalTl = null;
  gsap.set(panel, { xPercent: 100 });
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function highlight(code) {
    return esc(code).replace(
      /(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(const|int|void|long|float|for|if|else|return|when|set|to)\b|\b(pinMode|digitalWrite|digitalRead|analogRead|analogWrite|pulseIn|delayMicroseconds|delay|map|Serial\.\w+|setup|loop)\b|\b(\d+(?:\.\d+)?|HIGH|LOW|OUTPUT|INPUT|A0)\b/gm,
      (m, c, s, k, f, n) => c ? `<span class="c">${c}</span>` : s ? `<span class="s">${s}</span>` : k ? `<span class="k">${k}</span>` : f ? `<span class="f">${f}</span>` : `<span class="n">${n}</span>`
    );
  }
  function fill(i) {
    const p = P[i], prev = P[(i - 1 + P.length) % P.length], next = P[(i + 1) % P.length];
    const media = p.media.map((m, j) => {
      const wide = p.media.length === 1 || (j === 0 && p.media.length % 2 === 1);
      return m.type === 'video'
        ? `<figure class="${wide ? 'wide' : ''}"><video src="${m.src}" poster="${m.poster}" controls muted loop playsinline preload="metadata"></video><figcaption>▶ ${m.caption}</figcaption></figure>`
        : `<figure class="${wide ? 'wide' : ''}"><img src="${m.src}" alt="${m.caption}" loading="lazy"/><figcaption>${m.caption}</figcaption></figure>`;
    }).join('');
    content.innerHTML = `
      <p class="m-no">${p.no} / ${String(P.length).padStart(2, '0')}</p>
      <h2 class="m-title">${p.title}</h2>
      <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>
      <p class="m-desc" style="margin-top:24px">${p.desc}</p>
      <div class="m-media">${media}</div>
      <div class="m-sec"><h4>How it works</h4><div class="m-steps">${p.steps.map(([b, t]) => `<div class="m-step"><b>${b}</b><p>${t}</p></div>`).join('')}</div></div>
      <div class="m-sec"><h4>Bill of materials</h4><div class="m-parts">${p.parts.map((x) => `<span>${x}</span>`).join('')}</div></div>
      <div class="m-sec"><h4>Core logic</h4><pre class="m-code"><code>${highlight(p.code)}</code></pre></div>
      <div class="m-nav">
        <button data-go="${(i - 1 + P.length) % P.length}"><span class="mono">← Previous</span><b>${prev.title}</b></button>
        <button data-go="${(i + 1) % P.length}"><span class="mono">Next →</span><b>${next.title}</b></button>
      </div>`;
    content.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => swap(+b.dataset.go)));
    const v = content.querySelector('video'); if (v) v.play().catch(() => {});
    panel.scrollTop = 0;
  }
  const animateIn = () => gsap.from(content.children, { y: 50, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', delay: 0.15 });
  function openModal(id) {
    current = P.findIndex((p) => p.id === id);
    if (current < 0) return;
    fill(current);
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    modalTl && modalTl.kill();
    modalTl = gsap.timeline()
      .to('.modal-bg', { opacity: 1, duration: 0.5 })
      .fromTo(panel, { xPercent: 100, clipPath: 'inset(0 0 0 30% round 0px)' }, { xPercent: 0, clipPath: 'inset(0 0 0 0% round 0px)', duration: 1.1, ease: 'expo.out' }, 0);
    animateIn();
    $('#modalClose').focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modal.classList.contains('open')) return;
    content.querySelectorAll('video').forEach((v) => v.pause());
    modalTl && modalTl.kill();
    modalTl = gsap.timeline({ onComplete: () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); content.innerHTML = ''; } })
      .to(panel, { xPercent: 100, duration: 0.7, ease: 'expo.in' })
      .to('.modal-bg', { opacity: 0, duration: 0.4 }, '-=.3');
    document.documentElement.style.overflow = '';
    lenis && lenis.start();
  }
  function swap(i) {
    gsap.to(content, { opacity: 0, y: -20, duration: 0.35, ease: 'power2.in', onComplete: () => {
      current = i; fill(i); gsap.set(content, { opacity: 1, y: 0 }); animateIn();
    } });
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openModal(o.dataset.open); }
  });
  $('#modalClose').addEventListener('click', closeModal);
  $('.modal-bg').addEventListener('click', closeModal);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); document.body.classList.remove('menu-open'); lenis && lenis.start(); }
    if (modal.classList.contains('open') && e.key === 'ArrowRight') swap((current + 1) % P.length);
    if (modal.classList.contains('open') && e.key === 'ArrowLeft') swap((current - 1 + P.length) % P.length);
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
