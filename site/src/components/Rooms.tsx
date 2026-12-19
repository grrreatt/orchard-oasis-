import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BOOK_URL, ROOMS } from '../data';

const SWEEP = 900;
const HOLD = 5200;

export default function Rooms() {
  const root = useRef<HTMLElement>(null);
  const api = useRef({ jump: (_i: number) => {}, step: (_d: number) => {} });
  const [cur, setCur] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const layers = [...el.querySelectorAll<HTMLElement>('.rm-layer')];
    const n = layers.length;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const E = 'cubic-bezier(.22,.7,.25,1)';
    let idx = 0, busy = false, queued: number | null = null, visible = false, entered = false, dragging = false;
    let timer = 0, done = 0;

    const cancel = (layer: HTMLElement) => layer.getAnimations({ subtree: true }).forEach((a) => a.cancel());

    const enter = (layer: HTMLElement, t0: number) => {
      if (calm) return;
      const fade = (sel: string, delay: number, duration: number, y: number) =>
        layer.querySelectorAll(sel).forEach((e) =>
          e.animate(
            [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }],
            { duration, delay: t0 + delay, easing: E, fill: 'both' },
          ),
        );
      const letters = layer.querySelectorAll('.rm-l');
      fade('.rm-eyebrow', 0, 560, 10);
      letters.forEach((s, k) =>
        s.animate(
          [{ opacity: 0, transform: 'translateY(.28em)' }, { opacity: 1, transform: 'none' }],
          { duration: 520, delay: t0 + 120 + k * 38, easing: E, fill: 'both' },
        ),
      );
      fade('.rm-tag', 160 + letters.length * 38, 620, 8);
      fade('.rm-side', 260 + letters.length * 24, 700, 14);
      layer.querySelectorAll('.rm-fact').forEach((e, k) =>
        e.animate(
          [{ opacity: 0, transform: 'scale(.45)' }, { opacity: 1, transform: 'scale(1.07)', offset: 0.62 }, { opacity: 1, transform: 'scale(1)' }],
          { duration: 620, delay: t0 + 420 + k * 150, easing: 'cubic-bezier(.3,.7,.35,1)', fill: 'both' },
        ),
      );
    };

    const arm = (delay = HOLD) => {
      clearTimeout(timer);
      if (calm) return;
      timer = window.setTimeout(() => {
        if (!visible || document.hidden || busy || dragging) arm(900);
        else jump((idx + 1) % n);
      }, delay);
    };

    const jump = (i: number) => {
      if (i === idx && !busy) return;
      if (busy) {
        queued = i;
        return;
      }
      clearTimeout(timer);
      const from = layers[idx];
      const to = layers[i];
      cancel(to);
      idx = i;
      setCur(i);
      if (calm) {
        from.style.zIndex = '1';
        to.style.zIndex = '2';
        return;
      }
      busy = true;
      to.style.zIndex = '3';
      const mover = to.querySelector<HTMLElement>('.rm-mover')!;
      const span = mover.offsetWidth;
      const o: KeyframeAnimationOptions = { duration: SWEEP, easing: 'cubic-bezier(.62,.04,.3,1)', fill: 'both' };
      mover.animate([{ transform: `translateX(${-span}px)` }, { transform: 'translateX(0)' }], o);
      to.querySelector('.rm-inner')!.animate([{ transform: `translateX(${span}px)` }, { transform: 'translateX(0)' }], o);
      to.querySelector('.rm-smear')!.animate(
        [{ opacity: 0.92 }, { opacity: 0.92, offset: 0.8 }, { opacity: 0 }],
        { duration: SWEEP + 300, easing: 'ease-in', fill: 'both' },
      );
      enter(to, SWEEP * 0.45);
      done = window.setTimeout(() => {
        cancel(from);
        from.style.zIndex = '1';
        to.style.zIndex = '2';
        busy = false;
        if (queued !== null && queued !== idx) {
          const q = queued;
          queued = null;
          jump(q);
        } else {
          queued = null;
          arm();
        }
      }, SWEEP + 330);
    };
    const step = (d: number) => jump((idx + d + n) % n);
    api.current = { jump, step };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !entered) {
          entered = true;
          enter(layers[0], 0);
          arm();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);

    let sx = 0, sy = 0, fired = false;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button')) return;
      dragging = true;
      fired = false;
      sx = e.clientX;
      sy = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!dragging || fired) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 1.2 * Math.abs(e.clientY - sy)) {
        fired = true;
        step(dx < 0 ? 1 : -1);
      }
    };
    const up = () => (dragging = false);
    const key = (e: KeyboardEvent) => {
      if (!visible) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key);

    return () => {
      clearTimeout(timer);
      clearTimeout(done);
      io.disconnect();
      layers.forEach((l, i) => {
        cancel(l);
        l.style.zIndex = i === 0 ? '2' : '1';
      });
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', key);
    };
  }, []);

  return (
    <section
      id="rooms"
      ref={root}
      aria-label="Rooms and cottages"
      className="relative h-screen min-h-[600px] overflow-hidden bg-black select-none cursor-grab active:cursor-grabbing touch-pan-y"
      style={{ color: '#F3E9D8' }}
    >
      {ROOMS.map((r, i) => (
        <div key={r.code} className="rm-layer" style={{ zIndex: i === 0 ? 2 : 1 }}>
          <div className="rm-mover">
            <div className="rm-clip">
              <div className="rm-inner">
                <img
                  src={r.img}
                  alt={`${r.name} - ${r.type}`}
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: r.pos }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />

                <div className="absolute left-[6%] right-[6%] md:right-auto top-[17%] md:top-[20%] md:max-w-[46%]">
                  <p className="rm-eyebrow flex items-center gap-3 text-[10px] sm:text-xs uppercase tracking-[0.22em]">
                    No. {r.no}
                    <i className="block h-px w-10 bg-current opacity-50" />
                    Valley view · {r.guests}
                  </p>
                  <h3 className="mt-3 md:mt-5 font-medium leading-[0.9] tracking-[-0.05em] text-[19vw] sm:text-[14vw] md:text-[10vw] lg:text-[9vw]">
                    {r.name.split(' ').map((w, wi) => (
                      <b key={wi} className="inline-block whitespace-nowrap font-medium mr-[0.22em]">
                        {[...w].map((c, ci) => (
                          <span key={ci} className="rm-l inline-block">
                            {c}
                          </span>
                        ))}
                      </b>
                    ))}
                  </h3>
                  <p className="rm-tag mt-2 md:mt-3 font-serif italic text-2xl sm:text-3xl md:text-4xl text-primary">{r.type}</p>

                  <div className="rm-side mt-5 md:mt-8 max-w-md">
                    <p className="text-primary/80 text-sm md:text-base leading-snug">{r.text}</p>
                  </div>
                  <ul className="mt-4 md:mt-5 flex flex-wrap gap-2">
                    {[r.code, 'Valley view', r.guests, ...(r.priceLabel ? [r.priceLabel] : [])].map((f) => (
                      <li
                        key={f}
                        className="rm-fact rounded-full border border-primary/30 bg-black/40 backdrop-blur-sm px-3 py-1 text-[10px] sm:text-xs text-primary/90"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={BOOK_URL} target="_blank" rel="noreferrer"
                    className="rm-side group mt-6 md:mt-8 inline-flex items-center gap-2 hover:gap-3 bg-terra rounded-full pl-5 pr-1 py-1 text-[#FBF3E6] font-medium text-sm sm:text-base transition-all duration-300"
                  >
                    Request this stay
                    <span className="flex items-center justify-center bg-[#1E1712] rounded-full w-9 h-9 transition-transform duration-300 group-hover:scale-110">
                      <ArrowRight className="w-4 h-4 text-primary" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
            <img className="rm-smear" src="/img/smear.webp" alt="" draggable={false} />
          </div>
        </div>
      ))}

      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-[6%] h-[11%] pointer-events-none">
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-primary/80">Rooms &amp; cottages</p>
        <p className="hidden sm:block text-xs text-primary/70">Choose a calm stay for couples, families, or a quiet escape.</p>
      </div>

      <div className="absolute bottom-0 inset-x-0 z-10 flex items-center justify-between gap-3 px-[6%] h-[13%]">
        <p className="font-serif italic text-2xl md:text-4xl flex items-center gap-3 min-w-[5.5rem] md:min-w-[11rem]">
          {ROOMS[cur].no}
          <i className="hidden md:block h-px w-14 bg-current opacity-60" />
          <small className="hidden md:inline text-[0.72em] font-serif">0{ROOMS.length}</small>
        </p>

        <div className="flex items-center gap-2 md:gap-3">
          <button
            aria-label="Previous room"
            onClick={() => api.current.step(-1)}
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full border border-primary/70 hover:bg-primary/15 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {ROOMS.map((r, i) => (
            <button
              key={r.code}
              aria-label={`Show ${r.name}`}
              aria-current={i === cur}
              onClick={() => api.current.jump(i)}
              className={`w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden border transition-all duration-300 ${
                i === cur ? 'border-primary scale-[1.14]' : 'border-primary/35 opacity-70 hover:opacity-100'
              }`}
            >
              <img src={r.img} alt="" draggable={false} className="h-full w-full object-cover" style={{ objectPosition: r.pos }} />
            </button>
          ))}
          <button
            aria-label="Next room"
            onClick={() => api.current.step(1)}
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full border border-primary/70 hover:bg-primary/15 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <p className="hidden md:block min-w-[11rem] text-right text-[11px] uppercase tracking-[0.24em] text-primary/80">
          ⟵ Drag to explore
        </p>
      </div>
    </section>
  );
}

