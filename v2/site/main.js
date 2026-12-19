/* main.js: nav, the light clock, and lazy loading of the review (comments) tool. */
(() => {
  const nav = document.getElementById('nav');
  const btn = document.getElementById('menu-btn');
  const menu = document.getElementById('menu');
  const hero = document.getElementById('top');

  /* nav turns solid once the hero film is over */
  const solid = () => nav.classList.toggle('is-solid', scrollY > hero.offsetHeight - innerHeight * 0.6);
  addEventListener('scroll', solid, { passive: true }); solid();

  /* mobile menu */
  const setOpen = o => { nav.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', String(o)); btn.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
  btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', e => e.key === 'Escape' && setOpen(false));

  /* the light clock: the page runs on the light, 05:40 to 21:40 */
  const clock = document.getElementById('clock');
  const time = document.getElementById('clock-time');
  const orb = document.getElementById('orb');
  const MIN0 = 5 * 60 + 40, MIN1 = 21 * 60 + 40;
  const tick = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = Math.min(1, Math.max(0, max > 0 ? scrollY / max : 0));
    const m = Math.round(MIN0 + (MIN1 - MIN0) * p);
    time.textContent = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const a = Math.PI * p; // left to right across the arc
    orb.setAttribute('cx', (23 - 20 * Math.cos(a)).toFixed(2));
    orb.setAttribute('cy', (25 - 20 * Math.sin(a)).toFixed(2));
    clock.classList.toggle('is-on', scrollY > innerHeight * 0.4);
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();

  /* rooms progress for the top blend */
  const rooms = document.getElementById('rooms');
  const rp = () => { const s = Math.max(1, rooms.offsetHeight - innerHeight); rooms.style.setProperty('--rooms-p', Math.min(1, Math.max(0, -rooms.getBoundingClientRect().top / s)).toFixed(3)); };
  addEventListener('scroll', rp, { passive: true }); rp();

  /* the review tool (comments) loads only when the browser is idle */
  const loadComments = () => { const s = document.createElement('script'); s.src = 'comments.js'; s.defer = true; document.body.appendChild(s); };
  if (location.protocol.startsWith('http')) (window.requestIdleCallback || (f => setTimeout(f, 2500)))(() => setTimeout(loadComments, 2500));
})();
