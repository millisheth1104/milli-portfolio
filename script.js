// Everything is visible without JS; GSAP only animates from a hidden state.

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add({ motion: '(prefers-reduced-motion:no-preference)', small: '(max-width:760px)' }, ctx => {
    if (!ctx.conditions.motion) return;
        // Remove inline transforms afterwards so CSS hover effects keep working
    const clean = 'transform,translate,rotate,scale,opacity,visibility';

    // Hero: images fade in from the middle outwards and settle
    gsap.from('.hello .row', { y: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: .14, delay: .1 });
    gsap.from('.hello .pill', { scale: 0, duration: .9, ease: 'back.out(1.8)', stagger: .08, delay: .55 });

    // Panels swing in from alternate sides as they reach the screen
    gsap.utils.toArray('.panel').forEach((panel, i) => gsap.fromTo(panel,
      { x: i % 2 ? 160 : -160, y: 90, rotate: i % 2 ? 7 : -7 },
      { x: 0, y: 0, rotate: i % 2 ? 1.4 : -1.4, ease: 'none',
        scrollTrigger: { trigger: panel.parentElement, start: 'top 95%', end: 'top 45%', scrub: .5 } }));

    // Phones rise row by row
    gsap.utils.toArray('.shelf').forEach(shelf => gsap.from(shelf.querySelectorAll('.phone'), {
      y: 120, autoAlpha: 0, rotate: i => i ? 8 : -8, stagger: .12, duration: .9, ease: 'power3.out', clearProps: clean,
      scrollTrigger: { trigger: shelf, start: 'top 75%' }
    }));

    gsap.utils.toArray('.star').forEach(el => gsap.to(el, {
      rotate: '+=220', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 }
    }));

    // Section headings
    gsap.utils.toArray('h2').forEach(el => gsap.from(el, {
      y: 60, skewY: 4, autoAlpha: 0, duration: 1, ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 90%' }
    }));

    // Cards and rows
    gsap.set('.reveal', { autoAlpha: 0, y: 50 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 90%', once: true,
      onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, stagger: .12, duration: .8, ease: 'power3.out', clearProps: clean })
    });

    // Folders slide up into the stack
    gsap.from('.folder', {
      y: 140, autoAlpha: 0, stagger: .09, duration: .8, ease: 'power3.out', clearProps: 'transform,opacity,visibility,translate,rotate,scale',
      scrollTrigger: { trigger: '.folders', start: 'top 85%' }
    });

    // Scroll progress bar
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
}


const motionOK = matchMedia('(prefers-reduced-motion:no-preference)').matches;

// Contact card pops up over the blurred page
(() => {
  const popup = document.querySelector('.popup');
  document.querySelectorAll('a[href="#contact"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    popup.showModal();
    if (window.gsap && motionOK) gsap.fromTo(popup.querySelector('.badge'), { y: -220, rotate: -18, autoAlpha: 0 },
      { y: 0, rotate: -2, autoAlpha: 1, duration: 1.4, ease: 'elastic.out(1,.45)', clearProps: 'transform,translate,rotate,scale,opacity,visibility' });
  }));
  popup.addEventListener('click', e => { if (e.target === popup || e.target.closest('.close')) popup.close(); });
})();

// Lightbox: the clicked image grows out of its place; arrows step through


// Toolkit folders: chips peek out, then spring into rows on hover, tap or Enter
(() => {
  const folders = [...document.querySelectorAll('.stack-folder')];
  const hover = matchMedia('(hover:hover) and (pointer:fine)');
  const tilt = [-7, 5, -3, 8, -5];
  const lay = () => folders.forEach(f => {
    const chips = [...f.querySelectorAll('.chip')], max = f.offsetWidth + 16, rows = [[]];
    let used = 0;
    chips.forEach(c => {
      if (used + c.offsetWidth > max && rows.at(-1).length) { rows.push([]); used = 0; }
      rows.at(-1).push(c); used += c.offsetWidth + 8;
    });
    rows.forEach((row, r) => {
      let x = -(row.reduce((w, c) => w + c.offsetWidth + 8, -8)) / 2;
      row.forEach((c, k) => {
        c.style.setProperty('--ox', x + c.offsetWidth / 2 + 'px');
        c.style.setProperty('--oy', -(48 + r * 38 + (k % 2) * 4) + 'px');
        c.style.setProperty('--or', tilt[(k + r) % 5] / 2 + 'deg');
        x += c.offsetWidth + 8;
      });
    });
    chips.forEach((c, k) => {
      c.style.setProperty('--px', (k / Math.max(1, chips.length - 1) - .5) * (f.offsetWidth - c.offsetWidth) + 'px');
      c.style.setProperty('--py', -(k % 3) * 7 + 'px');
      c.style.setProperty('--pr', tilt[k % 5] + 'deg');
    });
  });
  const open = (f, on) => f.setAttribute('aria-expanded', on);
  folders.forEach(f => {
    f.addEventListener('pointerenter', () => hover.matches && open(f, true));
    f.addEventListener('pointerleave', () => hover.matches && open(f, false));
    // with a mouse, hover already opens it; taps and the keyboard toggle
    f.addEventListener('click', e => { if (!hover.matches || e.detail === 0) open(f, f.getAttribute('aria-expanded') !== 'true'); });
    f.addEventListener('blur', () => open(f, false));
    f.addEventListener('keydown', e => e.key === 'Escape' && open(f, false));
  });
  lay();
  document.fonts.ready.then(lay);
  addEventListener('resize', lay);
  // touch screens have no hover: skills pop out as each folder scrolls into view
  if (!hover.matches) {
    const pop = new IntersectionObserver(seen => seen.forEach(e => open(e.target, e.isIntersecting)),
      { rootMargin: '0px 0px -18% 0px', threshold: .7 });
    folders.forEach(f => pop.observe(f));
  }
})();

// ID pass: hangs on its strap, drag to swing and throw, click or Enter to flip
document.querySelectorAll('.lanyard').forEach(badge => {
  const strap = badge.querySelector('.strap'), hang = badge.querySelector('.hang'), pass = badge.querySelector('.pass');
  const faces = [...pass.querySelectorAll('.face')];
  let x = 0, y = 0, vx = 0, vy = 0, grab = null, moved = 0;
  const flip = () => {
    const back = pass.classList.toggle('flipped');
    faces[0].inert = back; faces[1].inert = !back;
  };
  faces[1].inert = true;
  pass.addEventListener('pointerdown', e => {
    if (e.target.closest('a')) return;
    grab = [e.clientX - x, e.clientY - y]; moved = 0;
    pass.setPointerCapture(e.pointerId);
  });
  pass.addEventListener('pointermove', e => {
    if (!grab) return;
    const nx = Math.max(-190, Math.min(190, e.clientX - grab[0])), ny = Math.max(-60, Math.min(110, e.clientY - grab[1]));
    moved += Math.abs(nx - x) + Math.abs(ny - y);
    vx = nx - x; vy = ny - y; x = nx; y = ny;
  });
  pass.addEventListener('pointerup', () => { if (grab && moved < 6) flip(); grab = null; });
  pass.addEventListener('pointercancel', () => grab = null);
  pass.addEventListener('keydown', e => {
    if (e.target === pass && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); }
  });
  const tick = time => {
    requestAnimationFrame(tick);
    if (!badge.getClientRects().length) return;
    if (!grab) {                       // spring back to rest, with a slight idle breeze
      const breeze = motionOK ? Math.sin(time / 900) * 6 : 0;
      vx = (vx + (breeze - x) * .018) * .95; vy = (vy - y * .06) * .86;
      x += vx; y += vy;
    }
    const length = strap.offsetTop * -1 + 110 + y, angle = -Math.atan2(x, length) * 180 / Math.PI;
    strap.style.height = Math.hypot(x, length) + 'px';
    strap.style.transform = `rotate(${angle}deg)`;
    const twist = Math.max(-35, Math.min(35, vx * 2.2 + x * .06));
    hang.style.transform = `translate(${x}px, ${y}px) rotate(${angle * .7}deg) rotateY(${twist}deg)`;
  };
  requestAnimationFrame(tick);
});

/* film reel: photos run left to right along a curve */
(() => {
  const strip = document.querySelector('.strip'), cv = strip && strip.querySelector('canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d'), imgs = [...strip.querySelectorAll('img')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const brown = '#2E211B', cream = '#EAE0C7', hole = 28, gap = 5;
  let W, H, T, FW, segs = [], offset = 0, lastY = scrollY, visible = false;

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const band = T - 52, shape = (FW - gap * 2) / band;
    segs.forEach(g => {
      const u = g.s - offset, w = g.len + 1;
      ctx.save();
      ctx.translate(g.x, g.y); ctx.rotate(g.a);
      ctx.fillStyle = brown; ctx.fillRect(0, -T / 2, w, T);
      // sprocket holes
      const h = ((u % hole) + hole) % hole;
      ctx.fillStyle = cream;
      [[h, 0], [0, hole - h]].forEach(([from, dx]) => {
        const len = Math.min(w - dx, 14 - from);
        if (len > 0) { ctx.fillRect(dx, -T / 2 + 7, len, 12); ctx.fillRect(dx, T / 2 - 19, len, 12); }
      });
      // photo frames, bent slice by slice
      for (let n = Math.floor(u / FW); n * FW < u + w; n++) {
        const a = Math.max(u, n * FW + gap), b = Math.min(u + w, (n + 1) * FW - gap);
        const img = imgs[((n % imgs.length) + imgs.length) % imgs.length];
        if (b <= a || !img.naturalWidth) continue;
        const sw = Math.min(img.naturalWidth, img.naturalHeight * shape), sh = sw / shape;
        const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) * .3;
        const k = sw / (FW - gap * 2);
        ctx.drawImage(img, sx + (a - n * FW - gap) * k, sy, (b - a) * k, sh, a - u, -band / 2, b - a, band);
      }
      ctx.restore();
    });
  };

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = strip.clientWidth; H = strip.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    T = Math.max(120, Math.min(250, W * .17)); FW = T * .92;
    const y = x => H / 2 + Math.sin(x / W * Math.PI * (W < 600 ? 1.2 : 2.2) - .3) * H * (W < 600 ? .09 : .22);
    segs = [];
    for (let x = -60, s = 0; x < W + 60; x += 4) {
      const y0 = y(x), y1 = y(x + 4), len = Math.hypot(4, y1 - y0);
      segs.push({ x, y: y0, a: Math.atan2(y1 - y0, 4), len, s });
      s += len;
    }
    draw();
  };

  size();
  addEventListener('resize', size);
  imgs.forEach(i => i.complete || i.addEventListener('load', draw));
  if (still) return;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(strip.parentElement);
  gsap.ticker.add((time, dt) => {
    const dy = scrollY - lastY; lastY = scrollY;
    if (!visible) return;
    offset += dt * .07 + dy * .5;   // steady run, scrolling winds it faster
    draw();
  });
})();

/* cursor dot that trails the pointer */
(() => {
  const dot = document.querySelector('.dot');
  if (!dot || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const lag = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .6;
  const toX = gsap.quickTo(dot, 'x', { duration: lag, ease: 'power3' }), toY = gsap.quickTo(dot, 'y', { duration: lag, ease: 'power3' });
  addEventListener('pointermove', e => {
    // an open dialog sits above the page, so the dot has to move inside it
    const host = document.querySelector('dialog[open]') || document.body;
    if (dot.parentNode !== host) host.appendChild(dot);
    toX(e.clientX); toY(e.clientY); dot.style.opacity = 1;
  });
  document.documentElement.addEventListener('pointerleave', () => { dot.style.opacity = 0; });
})();

/* get in touch ticket: validate, send through FormSubmit, tear the stub */
(() => {
  const form = document.querySelector('.ticket');
  if (!form) return;
  const TO = 'millisheth1104@gmail.com';
  const main = form.querySelector('.main'), stub = form.querySelector('.stub'), thanks = form.querySelector('.thanks');
  const inputs = [...form.querySelectorAll('input:not(.hp)')], button = stub.querySelector('button');
  const show = done => { main.hidden = stub.hidden = done; thanks.hidden = !done; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let first;
    inputs.forEach(i => {
      const bad = !i.value.trim() || !i.checkValidity();
      i.setAttribute('aria-invalid', bad);
      i.nextElementSibling.textContent = bad ? (i.type === 'email' ? 'Enter a valid email address.' : 'This one is required.') : '';
      if (bad && !first) first = i;
    });
    if (first) return first.focus();
    const [name, email, need] = inputs.map(i => i.value.trim());
    button.disabled = true;
    button.textContent = 'Sending...';
    let sent = false, slow = false;
    try {
      const post = fetch('https://formsubmit.co/ajax/' + TO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message: need, _subject: 'Project enquiry from ' + name, _honey: form.elements._honey.value }),
        keepalive: true
      });
      // FormSubmit often delivers but confirms late: stop waiting after 15s, let the request finish
      const res = await Promise.race([post, new Promise(r => setTimeout(r, 15000))]);
      slow = !res;
      sent = slow || res.ok && String((await res.json()).success) === 'true';
    } catch (err) { /* offline or blocked: the fallback link below covers it */ }
    const title = thanks.querySelector('.t-title'), alt = thanks.querySelector('.t-alt');
    title.textContent = slow ? 'Ticket on its way.' : sent ? 'Ticket sent.' : 'That did not send.';
    thanks.querySelector('.t-msg').textContent = slow ? 'The confirmation is running late. If you do not hear from me in two days, please email me.' : sent ? 'Thank you, I will reply by email.' : 'Please send it from your email app instead.';
    alt.hidden = sent && !slow;
    alt.firstElementChild.href = 'mailto:' + TO + '?subject=' + encodeURIComponent('Project enquiry from ' + name) +
      '&body=' + encodeURIComponent(need + '\n\n' + name + '\n' + email);
    thanks.querySelector('.again').textContent = sent ? 'Write another' : 'Try again';
    const done = () => {
      show(true);
      gsap.set(stub, { clearProps: 'transform,opacity' });
      button.disabled = false;
      button.textContent = 'Send ticket';
      if (sent) form.reset();
      title.focus();
    };
    if (!sent || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    gsap.to(stub, { x: 60, y: 90, rotation: 18, opacity: 0, duration: .8, ease: 'power2.in', onComplete: done });
  });
  form.querySelector('.again').addEventListener('click', () => { show(false); inputs[0].focus(); });
})();

// Deterrent only: no right-click menu, image dragging or inspect/save shortcuts
(() => {
  const typing = e => e.target.closest?.('input, textarea');
  addEventListener('contextmenu', e => typing(e) || e.preventDefault(), true);
  addEventListener('dragstart', e => e.target.closest?.('img, canvas, a') && e.preventDefault(), true);
  addEventListener('copy', e => typing(e) || e.target.closest?.('a') || getSelection().toString() || e.preventDefault(), true);
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (k === 'f12' || (mod && (k === 's' || k === 'u')) || (mod && (e.shiftKey || e.altKey) && ['i', 'j', 'c'].includes(k))) e.preventDefault();
  }, true);
})();
