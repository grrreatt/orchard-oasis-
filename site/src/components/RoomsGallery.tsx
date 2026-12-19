import { ArrowLeft, ArrowRight, ChevronDown, Minus, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BOOK_URL, ROOMS } from '../data';

type Piece = { img: string; title: string; sub: string; meta: string; room?: number };

const PIECES: Piece[] = [
  { img: ROOMS[0].img, title: 'Room 1', sub: ROOMS[0].type, meta: 'VALLEY VIEW · UP TO 2 GUESTS', room: 0 },
  { img: '/img/hero-day.webp', title: 'The cottage', sub: 'On the hillside', meta: 'OUTSIDE' },
  { img: ROOMS[1].img, title: 'Room 2', sub: ROOMS[1].type, meta: 'VALLEY VIEW · UP TO 2 GUESTS', room: 1 },
  { img: '/img/porch.webp', title: 'The verandah', sub: 'Garden side', meta: 'OUTSIDE' },
  { img: ROOMS[2].img, title: 'Room 3', sub: ROOMS[2].type, meta: 'VALLEY VIEW · UP TO 2 GUESTS', room: 2 },
  { img: '/img/snow.webp', title: 'Winter', sub: 'Under snow', meta: 'OUTSIDE' },
  { img: ROOMS[3].img, title: 'Room 4', sub: ROOMS[3].type, meta: 'VALLEY VIEW · UP TO 3 GUESTS', room: 3 },
  { img: '/img/valley.webp', title: 'The valley', sub: 'From the orchard', meta: 'OUTSIDE' },
  { img: '/img/lane.webp', title: 'The lane', sub: 'At dusk', meta: 'OUTSIDE' },
  { img: '/img/hero-night.webp', title: 'The verandah', sub: 'After dark', meta: 'OUTSIDE' },
];

const R = 18, RIN = 12.2, H = 6.2;
const PW = 3.2, PH = 2.2, PY = 1.95;
const NOUT = 24, NIN = 16;
const STEP = (Math.PI * 2) / NOUT;
const D = 0.14;
const ARC = (PIECES.length - 1) * STEP;
const GLIDE = 0.95;

type Pose = { th: number; r: number; yaw: number; y: number; pitch: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function RoomsGallery() {
  const section = useRef<HTMLElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef({ step: (_d: number) => {}, back: () => {} });
  const [focus, setFocus] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [nights, setNights] = useState(2);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sec = section.current!;
    const host = mount.current!;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cvs = renderer.domElement;
    cvs.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
    host.appendChild(cvs);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a130f);
    scene.fog = new THREE.Fog(0x1a130f, 8, 34);
    const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);

    const canvas = (w: number, h: number) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return [c, c.getContext('2d')!] as const;
    };
    const tex = (c: HTMLCanvasElement) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const grad = (stops: [number, string][]) => {
      const [c, g] = canvas(4, 256);
      const l = g.createLinearGradient(0, 0, 0, 256);
      stops.forEach(([o, col]) => l.addColorStop(o, col));
      g.fillStyle = l;
      g.fillRect(0, 0, 4, 256);
      return tex(c);
    };

    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 160, 1, true),
      new THREE.MeshBasicMaterial({
        map: grad([[0, '#1f1712'], [0.2, '#33261d'], [0.6, '#33261d'], [0.86, '#2c211a'], [1, '#17100c']]),
        side: THREE.BackSide,
      }),
    );
    outer.position.y = H / 2;
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
      new THREE.MeshBasicMaterial({ map: grad([[0, '#211711'], [0.3, '#3a2b20'], [0.8, '#33261d'], [1, '#1a120d']]) }),
    );
    inner.position.y = H / 2;
    const [fc, fg] = canvas(1024, 1024);
    const fr = fg.createRadialGradient(512, 512, (512 * RIN) / R, 512, 512, 512);
    fr.addColorStop(0, '#150f0b');
    fr.addColorStop(0.55, '#221812');
    fr.addColorStop(1, '#17100c');
    fg.fillStyle = fr;
    fg.fillRect(0, 0, 1024, 1024);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: tex(fc) }));
    floor.rotation.x = -Math.PI / 2;
    const ceil = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ color: 0x1f1611, side: THREE.BackSide }));
    ceil.rotation.x = -Math.PI / 2;
    ceil.position.y = H;
    scene.add(outer, inner, floor, ceil);

    const [gc, gg] = canvas(256, 512);
    gg.save();
    gg.translate(128, 186);
    gg.scale(1, 1.3);
    const gr = gg.createRadialGradient(0, 0, 0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,196,120,.95)');
    gr.addColorStop(0.32, 'rgba(255,196,120,.59)');
    gr.addColorStop(0.66, 'rgba(255,196,120,.19)');
    gr.addColorStop(1, 'rgba(255,196,120,0)');
    gg.fillStyle = gr;
    gg.fillRect(-128, -400, 256, 800);
    gg.restore();
    gg.globalCompositeOperation = 'destination-in';
    const gm = gg.createLinearGradient(0, 0, 0, 512);
    gm.addColorStop(0, 'rgba(0,0,0,1)');
    gm.addColorStop(0.4, 'rgba(0,0,0,1)');
    gm.addColorStop(0.7, 'rgba(0,0,0,.16)');
    gm.addColorStop(0.9, 'rgba(0,0,0,0)');
    gg.fillStyle = gm;
    gg.fillRect(0, 0, 256, 512);
    const glowMat = new THREE.MeshBasicMaterial({ map: tex(gc), transparent: true, depthWrite: false });

    const [sc, sg] = canvas(256, 256);
    const sr = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
    sr.addColorStop(0, 'rgba(0,0,0,.5)');
    sr.addColorStop(0.25, 'rgba(0,0,0,.5)');
    sr.addColorStop(1, 'rgba(0,0,0,0)');
    sg.fillStyle = sr;
    sg.fillRect(0, 0, 256, 256);
    const shadowMat = new THREE.MeshBasicMaterial({ map: tex(sc), transparent: true, depthWrite: false });

    const glowGeo = (rr: number, sign: number) => {
      const g = new THREE.PlaneGeometry(1.75 * PW, 1.6 * PH, 32, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setZ(i, sign * (rr - Math.sqrt(rr * rr - x * x)));
      }
      return g;
    };
    const glowOut = glowGeo(R - 0.02, 1);
    const glowIn = glowGeo(RIN + 0.02, -1);
    const shadowGeo = new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH);
    const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
    const frameMat = new THREE.MeshBasicMaterial({ color: 0xb8893e });
    const printGeo = new THREE.PlaneGeometry(PW, PH);
    const labelGeo = new THREE.PlaneGeometry(1.5, (1.5 * 260) / 640);

    const readyTimer = window.setTimeout(() => setReady(true), 1200);
    const loader = new THREE.TextureLoader();
    let loaded = 0;
    const fonts = Promise.all([document.fonts.load("700 56px Almarai"), document.fonts.load("italic 54px 'Instrument Serif'")]).catch(() => {});
    const mats = PIECES.map((p) => {
      const t = loader.load(p.img, (t) => {
        const ia = t.image.width / t.image.height;
        const fa = PW / PH;
        if (ia > fa) {
          t.repeat.x = fa / ia;
          t.offset.x = (1 - t.repeat.x) / 2;
        } else {
          t.repeat.y = ia / fa;
          t.offset.y = (1 - t.repeat.y) / 2;
        }
        if (++loaded === 3) setReady(true);
      });
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const [lc, lg] = canvas(640, 260);
      const lt = tex(lc);
      const paint = () => {
        lg.clearRect(0, 0, 640, 260);
        lg.fillStyle = '#F2ECE2';
        lg.font = '700 56px Almarai, sans-serif';
        lg.fillText(p.title, 30, 82);
        lg.font = "italic 400 54px 'Instrument Serif', serif";
        lg.fillText(p.sub, 30, 150);
        lg.globalAlpha = 0.7;
        lg.font = '400 26px Almarai, sans-serif';
        lg.fillText(p.meta, 30, 215);
        lg.globalAlpha = 1;
        lt.needsUpdate = true;
      };
      paint();
      fonts.then(paint);
      return {
        print: new THREE.MeshBasicMaterial({ map: t }),
        label: new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false }),
      };
    });

    const prints: THREE.Mesh[] = [];
    const addFrame = (angle: number, isOuter: boolean, pi: number) => {
      const g = new THREE.Group();
      const rr = isOuter ? R - 0.02 : RIN + 0.02;
      g.position.set(rr * Math.cos(angle), 0, rr * Math.sin(angle));
      g.lookAt(isOuter ? new THREE.Vector3() : new THREE.Vector3(g.position.x * 2, 0, g.position.z * 2));
      const glow = new THREE.Mesh(isOuter ? glowOut : glowIn, glowMat);
      glow.position.set(0, PY + 0.276 * PH, 0.005);
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.set(0.05, PY - 0.06, 0.1);
      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, PY, 0.14);
      const print = new THREE.Mesh(printGeo, mats[pi].print);
      print.position.set(0, PY, 0.172);
      print.userData = { pi, angle, isOuter };
      const label = new THREE.Mesh(labelGeo, mats[pi].label);
      label.position.set(-PW / 2 + 0.75, PY - PH / 2 - 0.42, 0.16);
      g.add(glow, shadow, frame, print, label);
      scene.add(g);
      prints.push(print);
    };
    const n = PIECES.length;
    for (let s = 0; s < NOUT; s++) addFrame(s * STEP, true, ((NOUT - s) % NOUT) % n);
    for (let k = 0; k < NIN; k++) addFrame(((k + 0.5) * Math.PI * 2) / NIN, false, (((NIN - k) % NIN) + 5) % n);

    const portrait = () => host.clientWidth < host.clientHeight;
    const walkPose = (th: number): Pose =>
      portrait() ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 } : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.03 };
    const span = () => Math.max(1, sec.offsetHeight - innerHeight);
    const progress = () => Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span()));

    let th = D - progress() * ARC;
    let cur = walkPose(th), from = cur, to: Pose | null = null, t = 1;
    let focused: THREE.Mesh | null = null, focusProg = 0;
    let visible = false, raf = 0, last = 0;

    const glide = (target: Pose | null) => {
      from = { ...cur };
      to = target;
      t = calm ? 1 : 0;
    };
    const back = () => {
      if (!focused) return;
      focused = null;
      setFocus(null);
      glide(null);
    };
    const focusOn = (m: THREE.Mesh) => {
      const { angle, isOuter, pi } = m.userData as { angle: number; isOuter: boolean; pi: number };
      let a = angle;
      while (a - cur.th > Math.PI) a -= Math.PI * 2;
      while (a - cur.th < -Math.PI) a += Math.PI * 2;
      const fov = (camera.fov * Math.PI) / 360;
      const d = Math.max(3.3, (PW * 1.3) / (2 * Math.tan(fov) * camera.aspect));
      focused = m;
      focusProg = progress() * span();
      setFocus(pi);
      glide({ th: a, r: isOuter ? R - d : RIN + d, yaw: isOuter ? Math.PI / 2 : -Math.PI / 2, y: PY - 0.15, pitch: 0 });
    };
    api.current = {
      back,
      step: (d) => {
        back();
        scrollBy({ top: (d * span()) / (n - 1), behavior: calm ? 'instant' : 'smooth' });
      },
    };

    const ray = new THREE.Raycaster();
    const hit = (e: PointerEvent) => {
      const r = cvs.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      return (ray.intersectObjects(prints)[0]?.object as THREE.Mesh | undefined) ?? null;
    };
    let down = false, moved = false, px = 0, py = 0, lx = 0;
    const onDown = (e: PointerEvent) => {
      down = true;
      moved = false;
      px = lx = e.clientX;
      py = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) {
        if (e.pointerType === 'mouse') cvs.style.cursor = hit(e) ? 'pointer' : 'grab';
        return;
      }
      const dx = e.clientX - px, dy = e.clientY - py;
      if (!moved && Math.hypot(dx, dy) > 6) moved = true;
      if (moved && Math.abs(dx) > Math.abs(dy)) {
        cvs.style.cursor = 'grabbing';
        scrollBy({ top: (-(e.clientX - lx) * (portrait() ? 0.0042 : 0.0022) * span()) / ARC, behavior: 'instant' });
      }
      lx = e.clientX;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (moved) return;
      const m = hit(e);
      if (!m) back();
      else if (m === focused) {
        const room = PIECES[m.userData.pi].room;
        if (room !== undefined) setOpen(room);
      } else focusOn(m);
    };
    const onCancel = () => (down = false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && back();
    cvs.addEventListener('pointerdown', onDown);
    cvs.addEventListener('pointermove', onMove);
    cvs.addEventListener('pointerup', onUp);
    cvs.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKey);

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w >= h ? 56 : 70;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) back();
    });
    io.observe(sec);

    const e2 = (x: number) => 1 - (1 - x) ** 2, e3 = (x: number) => 1 - (1 - x) ** 3, e4 = (x: number) => 1 - (1 - x) ** 4;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      if (focused && Math.abs(progress() * span() - focusProg) > 30) back();
      const target = D - progress() * ARC;
      th = calm ? target : th + (target - th) * (1 - Math.exp(-dt / 0.36));
      t = Math.min(1, t + dt / GLIDE);
      const goal = to ?? walkPose(th);
      cur =
        t >= 1
          ? goal
          : {
              th: lerp(from.th, goal.th, e4(t)),
              yaw: lerp(from.yaw, goal.yaw, e2(t)),
              r: lerp(from.r, goal.r, e3(t)),
              y: lerp(from.y, goal.y, e3(t)),
              pitch: lerp(from.pitch, goal.pitch, e3(t)),
            };
      const c = Math.cos(cur.th), s = Math.sin(cur.th);
      camera.position.set(cur.r * c, cur.y, cur.r * s);
      const cy = Math.cos(cur.yaw), sy = Math.sin(cur.yaw);
      camera.lookAt(camera.position.x + cy * s + sy * c, cur.y + cur.pitch, camera.position.z - cy * c + sy * s);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      clearTimeout(readyTimer);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('keydown', onKey);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.MeshBasicMaterial | undefined;
        mat?.map?.dispose();
        mat?.dispose();
      });
      renderer.dispose();
      cvs.remove();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open === null ? '' : 'hidden';
    if (open === null) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  }, [open]);

  const piece = focus === null ? null : PIECES[focus];
  const room = open === null ? null : ROOMS[open];
  const arrow = 'pointer-events-auto flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-full border border-primary/80 text-primary hover:bg-primary hover:text-black transition-colors';

  if (failed) {
    return (
      <section id="rooms" aria-label="Rooms gallery" className="sec bg-cocoa text-primary">
        <div className="wrap">
          <p className="eyebrow">Rooms &amp; cottages</p>
          <h2 className="h2 mt-4">The property</h2>
        </div>
        <ul className="no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto px-4 md:px-6">
          {PIECES.map((p) => (
            <li key={p.img} className="w-[78vw] max-w-sm flex-none snap-center">
              <img src={p.img} alt={p.title} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
              <p className="mt-3 text-lg">{p.title}</p>
              <p className="text-sm text-primary/70">{p.sub}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section id="rooms" ref={section} aria-label="Rooms gallery" className="relative h-[300vh] bg-[#1a130f]">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-paper to-transparent" />
      <div className="sticky top-0 h-screen min-h-[520px] overflow-hidden">
        {!ready && <p className="eyebrow absolute inset-0 flex items-center justify-center text-primary/60">Loading the property…</p>}
        <div ref={mount} className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} />

        <div className="absolute inset-0 pointer-events-none" style={{ color: '#F3E9D8' }}>
          <p className="absolute top-5 left-5 md:top-7 md:left-8 eyebrow text-primary">
            Rooms &amp; cottages
          </p>
          <p className="absolute top-11 left-5 md:top-7 md:left-auto md:right-36 md:text-right text-[10px] sm:text-[11px] uppercase tracking-[0.14em] leading-relaxed text-primary/60 md:text-primary/80">
            {piece ? (
              <>
                {piece.room !== undefined ? 'Click the picture to open the room' : 'Click another picture to move on'}
                <br />
                Scroll or click away to step back
              </>
            ) : (
              <>
                Scroll or drag to walk round
                <br />
                Click a picture to look closer
              </>
            )}
          </p>

          <div
            className={`absolute right-5 bottom-[22%] md:right-auto md:bottom-auto md:left-8 md:top-1/2 md:-translate-y-1/2 flex md:flex-col gap-2.5 transition-opacity duration-300 ${
              piece ? 'opacity-0 md:opacity-100' : ''
            }`}
          >
            <button aria-label="Previous picture" className={arrow} onClick={() => api.current.step(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button aria-label="Next picture" className={arrow} onClick={() => api.current.step(1)}>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className={`absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#1a130f] via-[#1a130f]/80 to-transparent transition-opacity duration-500 ${piece ? 'opacity-0' : 'opacity-100'}`} />
          <div className={`absolute left-5 md:left-8 bottom-6 md:bottom-8 transition-opacity duration-500 ${piece ? 'opacity-0' : 'opacity-100'}`}>
            <p className="eyebrow">You are walking past</p>
            <h2 className="mt-2 font-medium leading-[0.85] tracking-[-0.06em] text-[14vw] sm:text-[10vw] lg:text-[8vw]">The property</h2>
          </div>

          <button
            aria-label="Skip to the next section"
            onClick={() => document.getElementById('experiences')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className={`group absolute bottom-6 right-5 flex flex-col items-center gap-2 transition-opacity duration-300 md:bottom-8 md:right-8 ${
              piece ? 'pointer-events-none opacity-0' : 'pointer-events-auto'
            }`}
          >
            <span className="hidden text-[11px] font-bold uppercase tracking-[0.22em] text-primary/80 md:block">Skip</span>
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/80 text-primary transition-colors group-hover:bg-primary group-hover:text-black">
              <ChevronDown className="h-5 w-5 animate-bounce" />
            </span>
          </button>

          {piece && (
            <div className="absolute inset-x-0 bottom-7 md:bottom-10 flex flex-wrap justify-center gap-3 px-5">
              {piece.room !== undefined && (
                <button
                  onClick={() => setOpen(piece.room!)}
                  className="group pointer-events-auto inline-flex items-center gap-2 hover:gap-3 bg-terra rounded-full pl-5 pr-1 py-1 text-[#FBF3E6] font-medium text-sm sm:text-base transition-all duration-300"
                >
                  Open {piece.title}
                  <span className="flex items-center justify-center bg-[#1E1712] rounded-full w-9 h-9 transition-transform duration-300 group-hover:scale-110">
                    <ArrowRight className="w-4 h-4 text-primary" />
                  </span>
                </button>
              )}
              <button
                onClick={() => api.current.back()}
                className="pointer-events-auto rounded-full border border-primary/60 bg-black/30 backdrop-blur-sm px-5 py-2 text-sm text-primary hover:bg-primary/10 transition-colors"
              >
                Step back
              </button>
            </div>
          )}
        </div>
      </div>

      {room && (
        <div role="dialog" aria-modal="true" aria-label={room.name} className="fixed inset-0 z-50 overflow-y-auto bg-[#1c1511]/95 backdrop-blur-md" style={{ color: '#F3E9D8' }}>
          <button
            aria-label="Close"
            onClick={() => setOpen(null)}
            className="fixed top-4 right-4 md:top-6 md:right-6 z-10 flex items-center justify-center w-11 h-11 rounded-full border border-primary/60 bg-black/40 hover:bg-primary hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="mx-auto max-w-6xl min-h-full grid md:grid-cols-2 gap-8 md:gap-14 items-center px-5 py-20 md:px-10">
            <div className="rounded-2xl overflow-hidden ring-[10px] ring-[#B8893E] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]">
              <img src={room.img} alt={`${room.name} - ${room.type}`} className="w-full aspect-[4/3] object-cover" style={{ objectPosition: room.pos }} />
            </div>
            <div>
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.22em] text-primary/80">
                No. {room.no} · Valley view · {room.guests}
              </p>
              <h3 className="mt-3 font-medium leading-[0.9] tracking-[-0.05em] text-6xl md:text-8xl">{room.name}</h3>
              <p className="mt-2 font-serif italic text-3xl md:text-4xl text-primary">{room.type}</p>
              <p className="mt-6 max-w-md text-primary/80 text-sm md:text-base leading-snug">{room.text}</p>

              <div className="mt-7 flex flex-wrap items-end gap-x-10 gap-y-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">Nights</p>
                  <div className="mt-2 inline-flex items-center gap-4 rounded-full border border-primary/40 px-2 py-1">
                    <button aria-label="Fewer nights" onClick={() => setNights((v) => Math.max(1, v - 1))} className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-primary/15">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-5 text-center">{nights}</span>
                    <button aria-label="More nights" onClick={() => setNights((v) => Math.min(30, v + 1))} className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-primary/15">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-gray-400">Indicative total</p>
                  <p className="mt-1 font-serif italic text-4xl md:text-5xl text-primary">{room.price ? inr(room.price * nights) : 'On request'}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-gray-400">Before 5% tax · breakfast packages available · final rates confirmed on request</p>

              <a
                href={BOOK_URL} target="_blank" rel="noreferrer"
                onClick={() => setOpen(null)}
                className="btn mt-8"
              >
                Request this stay
                <span className="btn-dot">
                  <ArrowRight className="h-4 w-4 text-primary" />
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

