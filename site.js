// Juben Basumatary: slideshows, project filters, abstracts, and the Top / Up buttons
(() => {
  const HOLD = 5000; // time on each slide, in milliseconds
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = window.matchMedia('(hover: hover)');

  // Slideshows: move every 5 seconds, wait while the mouse rests on them
  const shows = [...document.querySelectorAll('[data-show]')].map((box) => {
    const track = box.querySelector('.track');
    const slides = [...box.querySelectorAll('.slide')];
    const dots = [...box.querySelectorAll('.dot')];
    const show = { box, track, dots, count: slides.length, i: 0, elapsed: 0 };
    show.go = (i) => {
      show.i = i;
      show.elapsed = 0;
      track.style.transform = `translateX(${-100 * i}%)`;
      slides.forEach((s, n) => { s.style.visibility = n === i ? 'visible' : 'hidden'; });
      dots.forEach((d, n) => {
        d.setAttribute('aria-current', String(n === i));
        d.querySelector('[data-fill]').style.transform = 'scaleX(0)';
      });
    };
    dots.forEach((d, n) => d.addEventListener('click', () => show.go(n)));
    show.go(0);
    return show;
  });
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(now - last, 1500);
    last = now;
    shows.forEach((s) => {
      const reading = s.track.querySelector(':focus-visible');
      const resting = mouse.matches && s.box.matches(':hover');
      if (!calm.matches && !reading && !resting) s.elapsed += dt;
      if (s.elapsed >= HOLD) s.go((s.i + 1) % s.count);
      s.dots[s.i].querySelector('[data-fill]').style.transform = `scaleX(${Math.min(s.elapsed / HOLD, 1)})`;
    });
    requestAnimationFrame(tick);
  };
  if (shows.length) requestAnimationFrame(tick);

  // Projects page: filter buttons
  const picks = [...document.querySelectorAll('[data-pick]')];
  picks.forEach((b) => b.addEventListener('click', () => {
    picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('[data-kind]').forEach((c) => {
      c.hidden = b.dataset.pick !== 'All' && c.dataset.kind !== b.dataset.pick;
    });
  }));

  // Publications page: show or hide an abstract
  document.querySelectorAll('[data-flip]').forEach((b) => b.addEventListener('click', () => {
    const text = document.querySelector(`[data-abstract="${b.dataset.flip}"]`);
    text.hidden = !text.hidden;
    b.setAttribute('aria-expanded', String(!text.hidden));
    b.textContent = text.hidden ? 'Read the abstract' : 'Hide the abstract';
  }));

  // Top and Up buttons: they appear after about one screen of scrolling
  const lift = document.querySelector('.lift');
  if (lift) {
    const glide = (y) => window.scrollTo({ top: y, behavior: calm.matches ? 'auto' : 'smooth' });
    const check = () => lift.classList.toggle('on', window.scrollY > 580);
    window.addEventListener('scroll', check, { passive: true });
    check();
    lift.querySelector('[data-top]').addEventListener('click', () => glide(0));
    lift.querySelector('[data-up]').addEventListener('click', () => {
      const above = [...document.querySelectorAll('main > section, footer')]
        .map((s) => s.getBoundingClientRect().top).filter((t) => t < -8);
      glide(above.length > 1 ? window.scrollY + above[above.length - 1] : 0);
    });
  }
})();
