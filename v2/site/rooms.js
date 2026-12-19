/* rooms.js: the 3D hall. Loads three.js only when the section is near the viewport. */
const BOOK = 'https://www.makemytrip.com/hotels/hotel-details/?hotelId=202503262128227849';
const ROOMS = [
  { code: 'R1', name: 'Room 1', type: 'Double Bedroom', guests: 'Up to 2 guests', price: 2200, img: 'assets/photos/room1.webp', text: 'A double bedroom with a valley view, wooden flooring and an attached bathroom. A calm stay for up to 2 guests.' },
  { code: 'R2', name: 'Room 2', type: 'Double Bedroom', guests: 'Up to 2 guests', price: null, img: 'assets/photos/room2.webp', text: 'A double bedroom with a valley view, a wardrobe and a writing desk. A calm stay for up to 2 guests.' },
  { code: 'R3', name: 'Room 3', type: 'Double Bedroom', guests: 'Up to 2 guests', price: null, img: 'assets/photos/room3.webp', text: 'A double bedroom with a valley view, a fireplace corner and a pair of armchairs. A calm stay for up to 2 guests.' },
  { code: 'R4', name: 'Room 4', type: 'Double + Single Bed', guests: 'Up to 3 guests', price: 3500, from: true, img: 'assets/photos/room4.webp', text: 'A double bed and a single bed with a valley view and a fireplace. Room for families, up to 3 guests.' },
];
const PIECES = [
  { img: ROOMS[0].img, title: 'Room 1', sub: ROOMS[0].type, meta: 'VALLEY VIEW', room: 0 },
  { img: 'assets/photos/terraces.webp', title: 'The house', sub: 'On the hillside', meta: 'OUTSIDE' },
  { img: ROOMS[1].img, title: 'Room 2', sub: ROOMS[1].type, meta: 'VALLEY VIEW', room: 1 },
  { img: 'assets/photos/house.webp', title: 'The verandah', sub: 'Garden side', meta: 'OUTSIDE' },
  { img: ROOMS[2].img, title: 'Room 3', sub: ROOMS[2].type, meta: 'VALLEY VIEW', room: 2 },
  { img: 'assets/photos/snow.webp', title: 'Winter', sub: 'Under snow', meta: 'OUTSIDE' },
  { img: ROOMS[3].img, title: 'Room 4', sub: ROOMS[3].type, meta: 'VALLEY VIEW', room: 3 },
  { img: 'assets/photos/valley.webp', title: 'The valley', sub: 'From the orchard', meta: 'OUTSIDE' },
  { img: 'assets/photos/lane.webp', title: 'The lane', sub: 'At dusk', meta: 'OUTSIDE' },
  { img: 'assets/photos/night.webp', title: 'The verandah', sub: 'After dark', meta: 'OUTSIDE' },
];

const $ = (s, r = document) => r.querySelector(s);
const section = $('#rooms');
const mount = $('#rooms-canvas');
const ui = { hint: $('#rooms-hint'), caption: $('#rooms-caption'), actions: $('#rooms-actions'), open: $('#rooms-open'), back: $('#rooms-back'), arrows: $('#rooms-arrows'), loading: $('#rooms-loading') };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const inr = n => '\u20B9' + n.toLocaleString('en-IN');

/* ---------- room page ---------- */
const dlg = $('#room-dialog');
let nights = 2, openRoom = null;
function renderRoom() {
  const r = ROOMS[openRoom];
  $('#room-img').src = r.img; $('#room-img').alt = `${r.name}, ${r.type}`;
  $('#room-name').textContent = r.name; $('#room-type').textContent = r.type;
  $('#room-meta').textContent = `Valley view \u00B7 ${r.guests}`; $('#room-text').textContent = r.text;
  $('#room-nights').textContent = nights;
  $('#room-total').textContent = r.price ? `${r.from ? 'From ' : ''}${inr(r.price * nights)}` : 'On request';
}
function openDialog(i) { openRoom = i; nights = 2; renderRoom(); dlg.hidden = false; document.body.classList.add('is-modal'); $('#room-close').focus(); }
function closeDialog() { dlg.hidden = true; document.body.classList.remove('is-modal'); }
$('#room-close').addEventListener('click', closeDialog);
$('#room-less').addEventListener('click', () => { nights = Math.max(1, nights - 1); renderRoom(); });
$('#room-more').addEventListener('click', () => { nights = Math.min(30, nights + 1); renderRoom(); });
dlg.addEventListener('click', e => { if (e.target === dlg) closeDialog(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.hidden) closeDialog(); });

/* ---------- 3D ---------- */
let started = false;
async function start() {
  if (started) return; started = true;
  let THREE;
  try { THREE = await import('./vendor/three.module.min.js'); } catch { return fallback(); }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return fallback(); }

  const R = 18, RIN = 12.2, H = 6.2, PW = 3.2, PH = 2.2, PY = 1.95, NOUT = 24, NIN = 16;
  const STEP = (Math.PI * 2) / NOUT, D = 0.14, ARC = (PIECES.length - 1) * STEP, GLIDE = 0.95;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cvs = renderer.domElement;
  cvs.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
  cvs.setAttribute('aria-label', 'A curved hall of pictures. Scroll to walk along it.');
  mount.appendChild(cvs);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1511);
  scene.fog = new THREE.Fog(0x0f1511, 8, 34);
  const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const grad = stops => { const [c, g] = mk(4, 256); const l = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([o, col]) => l.addColorStop(o, col)); g.fillStyle = l; g.fillRect(0, 0, 4, 256); return tex(c); };

  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 160, 1, true), new THREE.MeshBasicMaterial({ map: grad([[0, '#0d130f'], [0.2, '#1a241d'], [0.6, '#1a241d'], [0.86, '#161e18'], [1, '#0b100d']]), side: THREE.BackSide }));
  outer.position.y = H / 2;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true), new THREE.MeshBasicMaterial({ map: grad([[0, '#0f1611'], [0.3, '#202c24'], [0.8, '#1a241d'], [1, '#0b100d']]) }));
  inner.position.y = H / 2;
  const [fc, fg] = mk(1024, 1024);
  const fr = fg.createRadialGradient(512, 512, (512 * RIN) / R, 512, 512, 512);
  fr.addColorStop(0, '#0a0e0b'); fr.addColorStop(0.55, '#121a14'); fr.addColorStop(1, '#0d120e');
  fg.fillStyle = fr; fg.fillRect(0, 0, 1024, 1024);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: tex(fc) })); floor.rotation.x = -Math.PI / 2;
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ color: 0x0c110e, side: THREE.BackSide })); ceil.rotation.x = -Math.PI / 2; ceil.position.y = H;
  scene.add(outer, inner, floor, ceil);

  const [gc, gg] = mk(256, 512);
  gg.save(); gg.translate(128, 186); gg.scale(1, 1.3);
  const gr = gg.createRadialGradient(0, 0, 0, 0, 0, 128);
  gr.addColorStop(0, 'rgba(255,214,150,.95)'); gr.addColorStop(0.32, 'rgba(255,214,150,.59)'); gr.addColorStop(0.66, 'rgba(255,214,150,.19)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
  gg.fillStyle = gr; gg.fillRect(-128, -400, 256, 800); gg.restore();
  gg.globalCompositeOperation = 'destination-in';
  const gm = gg.createLinearGradient(0, 0, 0, 512);
  gm.addColorStop(0, 'rgba(0,0,0,1)'); gm.addColorStop(0.4, 'rgba(0,0,0,1)'); gm.addColorStop(0.7, 'rgba(0,0,0,.16)'); gm.addColorStop(0.9, 'rgba(0,0,0,0)');
  gg.fillStyle = gm; gg.fillRect(0, 0, 256, 512);
  const glowMat = new THREE.MeshBasicMaterial({ map: tex(gc), transparent: true, depthWrite: false });

  const [sc, sg] = mk(256, 256);
  const sr = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
  sr.addColorStop(0, 'rgba(0,0,0,.5)'); sr.addColorStop(0.25, 'rgba(0,0,0,.5)'); sr.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = sr; sg.fillRect(0, 0, 256, 256);
  const shadowMat = new THREE.MeshBasicMaterial({ map: tex(sc), transparent: true, depthWrite: false });

  const glowGeo = (rr, sign) => { const g = new THREE.PlaneGeometry(1.75 * PW, 1.6 * PH, 32, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, sign * (rr - Math.sqrt(rr * rr - x * x))); } return g; };
  const glowOut = glowGeo(R - 0.02, 1), glowIn = glowGeo(RIN + 0.02, -1);
  const shadowGeo = new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH);
  const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
  const frameMat = new THREE.MeshBasicMaterial({ color: 0xb8893e });
  const printGeo = new THREE.PlaneGeometry(PW, PH);
  const labelGeo = new THREE.PlaneGeometry(1.5, (1.5 * 260) / 640);

  const loader = new THREE.TextureLoader();
  let loaded = 0;
  const ready = () => { ui.loading && (ui.loading.hidden = true); mount.classList.add('is-ready'); };
  setTimeout(ready, 1400);
  const fonts = Promise.all([document.fonts.load('600 56px Fraunces'), document.fonts.load('500 26px Figtree')]).catch(() => {});
  const mats = PIECES.map(p => {
    const t = loader.load(p.img, t => {
      const ia = t.image.width / t.image.height, fa = PW / PH;
      if (ia > fa) { t.repeat.x = fa / ia; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = ia / fa; t.offset.y = (1 - t.repeat.y) / 2; }
      if (++loaded === 3) ready();
    });
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const [lc, lg] = mk(640, 260); const lt = tex(lc);
    const paint = () => {
      lg.clearRect(0, 0, 640, 260); lg.fillStyle = '#ece8de';
      lg.font = "600 56px Fraunces, Georgia, serif"; lg.fillText(p.title, 30, 82);
      lg.font = "italic 400 50px Fraunces, Georgia, serif"; lg.fillText(p.sub, 30, 148);
      lg.globalAlpha = 0.7; lg.font = '500 26px Figtree, sans-serif'; lg.fillText(p.meta, 30, 212); lg.globalAlpha = 1; lt.needsUpdate = true;
    };
    paint(); fonts.then(paint);
    return { print: new THREE.MeshBasicMaterial({ map: t }), label: new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false }) };
  });

  const prints = [];
  const addFrame = (angle, isOuter, pi) => {
    const g = new THREE.Group(); const rr = isOuter ? R - 0.02 : RIN + 0.02;
    g.position.set(rr * Math.cos(angle), 0, rr * Math.sin(angle));
    g.lookAt(isOuter ? new THREE.Vector3() : new THREE.Vector3(g.position.x * 2, 0, g.position.z * 2));
    const glow = new THREE.Mesh(isOuter ? glowOut : glowIn, glowMat); glow.position.set(0, PY + 0.276 * PH, 0.005);
    const shadow = new THREE.Mesh(shadowGeo, shadowMat); shadow.position.set(0.05, PY - 0.06, 0.1);
    const frame = new THREE.Mesh(frameGeo, frameMat); frame.position.set(0, PY, 0.14);
    const print = new THREE.Mesh(printGeo, mats[pi].print); print.position.set(0, PY, 0.172); print.userData = { pi, angle, isOuter };
    const label = new THREE.Mesh(labelGeo, mats[pi].label); label.position.set(-PW / 2 + 0.75, PY - PH / 2 - 0.42, 0.16);
    g.add(glow, shadow, frame, print, label); scene.add(g); prints.push(print);
  };
  const n = PIECES.length;
  for (let s = 0; s < NOUT; s++) addFrame(s * STEP, true, ((NOUT - s) % NOUT) % n);
  for (let k = 0; k < NIN; k++) addFrame(((k + 0.5) * Math.PI * 2) / NIN, false, (((NIN - k) % NIN) + 5) % n);

  const portrait = () => mount.clientWidth < mount.clientHeight;
  const walk = th => portrait() ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 } : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.03 };
  const span = () => Math.max(1, section.offsetHeight - innerHeight);
  const progress = () => Math.min(1, Math.max(0, -section.getBoundingClientRect().top / span()));
  const lerp = (a, b, t) => a + (b - a) * t;
  const e2 = x => 1 - (1 - x) ** 2, e3 = x => 1 - (1 - x) ** 3, e4 = x => 1 - (1 - x) ** 4;

  let th = D - progress() * ARC, cur = walk(th), from = cur, to = null, t = 1, focused = null, focusProg = 0, visible = false, last = 0;
  const setUi = piece => {
    const f = !!piece;
    section.classList.toggle('is-focus', f);
    ui.hint.innerHTML = f ? (piece.room !== undefined ? 'Click the picture to open the room<br>Scroll or click away to step back' : 'Click another picture to move on<br>Scroll or click away to step back') : 'Scroll or drag to walk round<br>Click a picture to look closer';
    ui.open.hidden = !(f && piece.room !== undefined);
    if (f && piece.room !== undefined) ui.open.firstChild.textContent = `Open ${piece.title} `;
  };
  const glide = target => { from = { ...cur }; to = target; t = calm ? 1 : 0; };
  const back = () => { if (!focused) return; focused = null; setUi(null); glide(null); };
  const focusOn = m => {
    const { angle, isOuter, pi } = m.userData; let a = angle;
    while (a - cur.th > Math.PI) a -= Math.PI * 2; while (a - cur.th < -Math.PI) a += Math.PI * 2;
    const fov = (camera.fov * Math.PI) / 360, d = Math.max(3.3, (PW * 1.3) / (2 * Math.tan(fov) * camera.aspect));
    focused = m; focusProg = progress() * span(); setUi(PIECES[pi]);
    glide({ th: a, r: isOuter ? R - d : RIN + d, yaw: isOuter ? Math.PI / 2 : -Math.PI / 2, y: PY - 0.15, pitch: 0 });
  };
  const nudge = d => { back(); scrollBy({ top: (d * span()) / (n - 1), behavior: calm ? 'instant' : 'smooth' }); };
  $('#rooms-prev').addEventListener('click', () => nudge(-1));
  $('#rooms-next').addEventListener('click', () => nudge(1));
  ui.back.addEventListener('click', back);
  ui.open.addEventListener('click', () => { if (focused) { const r = PIECES[focused.userData.pi].room; if (r !== undefined) openDialog(r); } });

  const ray = new THREE.Raycaster();
  const hit = e => { const r = cvs.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); return ray.intersectObjects(prints)[0]?.object ?? null; };
  let down = false, moved = false, px = 0, py = 0, lx = 0;
  cvs.addEventListener('pointerdown', e => { down = true; moved = false; px = lx = e.clientX; py = e.clientY; });
  cvs.addEventListener('pointermove', e => {
    if (!down) { if (e.pointerType === 'mouse') cvs.style.cursor = hit(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - px, dy = e.clientY - py;
    if (!moved && Math.hypot(dx, dy) > 6) moved = true;
    if (moved && Math.abs(dx) > Math.abs(dy)) { cvs.style.cursor = 'grabbing'; scrollBy({ top: (-(e.clientX - lx) * (portrait() ? 0.0042 : 0.0022) * span()) / ARC, behavior: 'instant' }); }
    lx = e.clientX;
  });
  cvs.addEventListener('pointerup', e => {
    if (!down) return; down = false; if (moved) return;
    const m = hit(e);
    if (!m) back(); else if (m === focused) { const r = PIECES[m.userData.pi].room; if (r !== undefined) openDialog(r); } else focusOn(m);
  });
  cvs.addEventListener('pointercancel', () => (down = false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && dlg.hidden) back(); });

  const resize = () => { const w = mount.clientWidth, h = mount.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w >= h ? 56 : 70; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(mount); resize();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) back(); }).observe(section);

  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    if (focused && Math.abs(progress() * span() - focusProg) > 30) back();
    const target = D - progress() * ARC;
    th = calm ? target : th + (target - th) * (1 - Math.exp(-dt / 0.36));
    t = Math.min(1, t + dt / GLIDE);
    const goal = to ?? walk(th);
    cur = t >= 1 ? goal : { th: lerp(from.th, goal.th, e4(t)), yaw: lerp(from.yaw, goal.yaw, e2(t)), r: lerp(from.r, goal.r, e3(t)), y: lerp(from.y, goal.y, e3(t)), pitch: lerp(from.pitch, goal.pitch, e3(t)) };
    const c = Math.cos(cur.th), s = Math.sin(cur.th);
    camera.position.set(cur.r * c, cur.y, cur.r * s);
    const cy = Math.cos(cur.yaw), sy = Math.sin(cur.yaw);
    camera.lookAt(camera.position.x + cy * s + sy * c, cur.y + cur.pitch, camera.position.z - cy * c + sy * s);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
}

/* If WebGL fails, show the pictures as a swipeable row. */
function fallback() {
  section.classList.add('is-fallback');
  const ul = document.createElement('ul'); ul.className = 'rooms-row';
  PIECES.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `<img src="${p.img}" alt="${p.title}, ${p.sub}" loading="lazy"><p>${p.title}</p><small>${p.sub}</small>`;
    if (p.room !== undefined) { li.tabIndex = 0; li.addEventListener('click', () => openDialog(p.room)); li.addEventListener('keydown', e => e.key === 'Enter' && openDialog(p.room)); }
    ul.appendChild(li);
  });
  mount.replaceChildren(ul); ui.loading && (ui.loading.hidden = true);
}

$('#rooms-skip').addEventListener('click', () => $('#land').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }));
new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); }, { rootMargin: '1200px 0px' }).observe(section);
