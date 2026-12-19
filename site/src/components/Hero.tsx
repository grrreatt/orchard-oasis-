import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BOOK_URL } from '../data';
import WordsPullUp from './WordsPullUp';

const NAV_ITEMS = ['Our story', 'Rooms', 'Gallery', 'Experiences', 'How to reach'];

const AMENITIES = ['Free Wi-Fi', 'Mountain Views', 'Orchard Walks', 'Bonfire Evenings'];

const ease = [0.16, 1, 0.3, 1] as const;

const MOTES = Array.from({ length: 16 }, (_, i) => ({
  x: `${(i * 37 + 11) % 100}%`,
  d: `${14 + ((i * 7) % 12)}s`,
  s: `${-((i * 5) % 17)}s`,
  dx: `${((i % 2 ? 1 : -1) * (20 + ((i * 13) % 50)))}px`,
}));

const headingClass =
  'font-medium leading-[0.85] tracking-[-0.07em] text-[19vw] sm:text-[17vw] md:text-[14vw] lg:text-[13vw] xl:text-[12.5vw] 2xl:text-[13vw]';

const SINK = 240;
const RISE = 820;
const DEPTH = 0.16;

const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const FS = `#version 300 es
precision highp float;
uniform vec2 R;uniform float T,S,K;out vec4 O;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);p=mat2(.8,.6,-.6,.8)*p+5.3;for(int i=0;i<5;i++){s+=a*n(p);p=m*p;a*=.5;}return s;}
void main(){
vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;
float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);
float t=T*.05;
vec2 w=vec2(fbm(p*1.3+vec2(t,-t*.6)),fbm(p*1.3+vec2(-t*.8,t)+7.));
float d=fbm(p*1.9+w*1.7+vec2(t*1.6,-t*1.1+S*.5));
float e=fbm(p*.9-w+vec2(-t,t*.5)+3.);
float low=smoothstep(.70,1.04,uv.y+(d-.5)*.34)*.5;
float side=smoothstep(.2,.0,uv.x+(e-.5)*.28)+smoothstep(.8,1.,uv.x+(e-.5)*.28);
side*=smoothstep(.25,.6,uv.y)*.2;
float wisps=smoothstep(.5,.78,d)*smoothstep(.22,.5,uv.y)*smoothstep(.86,.6,uv.y)*.18;
float rest=clamp(low+side+wisps,0.,1.);
float front=1.02-S*.78;
float rise=smoothstep(front-.02,front+.26,uv.y+(d-.5)*.5);
float haze=S*(.55+.45*d);
float a=clamp(max(rest,max(rise*.97,haze)),0.,1.);
vec3 dayA=vec3(.97,.93,.84),dayB=vec3(.79,.78,.71);
vec3 nitA=vec3(.50,.36,.30),nitB=vec3(.17,.11,.10);
vec3 c=mix(mix(dayB,dayA,d*1.15),mix(nitB,nitA,d*1.1),K);
O=vec4(c*a,a);
}`;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};

export default function Hero() {
  const card = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLDivElement>(null);
  const nightImg = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pick = useRef<(n: number) => void>(() => {});
  const [night, setNight] = useState(true);
  const [dayReady, setDayReady] = useState(false);

  useEffect(() => {
    const go = () => setTimeout(() => setDayReady(true), 1800);
    if (document.readyState === 'complete') go();
    else addEventListener('load', go, { once: true });
  }, []);

  useEffect(() => {
    const el = card.current!;
    const cv = canvas.current!;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    const U: Record<string, WebGLUniformLocation | null> = {};
    if (gl) {
      const sh = (t: number, s: string) => {
        const o = gl.createShader(t)!;
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
        return o;
      };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr);
      gl.useProgram(pr);
      for (const u of ['R', 'T', 'S', 'K']) U[u] = gl.getUniformLocation(pr, u);
    }

    let k = 1, target = 1, from = 1, start = -1e9, animating = false, queued: number | null = null;
    let clock = 0, raf = 0, visible = true;
    let mx = 0, my = 0, tx = 0, ty = 0;

    const begin = (n: number, now: number) => {
      target = n;
      from = k;
      start = now;
      animating = true;
    };
    pick.current = (n) => {
      if (n === target && queued === null) return;
      setNight(!!n);
      if (calm) {
        target = k = n;
        return;
      }
      if (animating) queued = n;
      else begin(n, clock);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeave = () => {
      tx = ty = 0;
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      clock = now;
      if (!visible) return;
      const H = el.clientHeight;
      const d = now - start;
      let y = 0, s = 0, img = k;
      if (animating) {
        if (d < SINK) {
          const x = d / SINK;
          y = x * x * (3 - 2 * x) * DEPTH;
        } else y = Math.pow(1 - clamp((d - SINK) / RISE), 3.4) * DEPTH;
        s = smooth(0, SINK * 0.92, d) * (1 - smooth(SINK + 70, SINK + RISE * 0.92, d));
        k = from + (target - from) * smooth(120, 520, d);
        img = from + (target - from) * smooth(SINK - 70, SINK + 150, d);
        if (d >= SINK + RISE) {
          animating = false;
          k = img = target;
          y = s = 0;
          if (queued !== null && queued !== target) {
            const q = queued;
            queued = null;
            begin(q, now);
          } else queued = null;
        }
      }
      if (!calm) {
        mx += (tx - mx) * 0.06;
        my += (ty - my) * 0.06;
      }
      home.current!.style.transform = `translate3d(${(-mx * 14).toFixed(1)}px,${(y * H - my * 9).toFixed(1)}px,0) scale(1.04)`;
      nightImg.current!.style.opacity = img.toFixed(3);
      el.style.setProperty('--k', k.toFixed(3));
      if (gl) {
        const w = Math.round(Math.min(el.clientWidth, 960));
        const h = Math.round((w * H) / el.clientWidth);
        if (cv.width !== w || cv.height !== h) {
          cv.width = w;
          cv.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(U.R, w, h);
        gl.uniform1f(U.T, now / 1000);
        gl.uniform1f(U.S, s);
        gl.uniform1f(U.K, k);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section id="top" className="h-screen min-h-[560px] w-full p-4 md:p-6">
      <div ref={card} className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-[2rem] bg-[#0b1426]">
        <div ref={home} className="absolute inset-x-0 -top-[18%] h-[118%] will-change-transform">
          <div className="hero-drift absolute inset-0">
          <img
            src={dayReady ? '/img/hero-day.webp' : undefined}
            alt="Orchard Oasis on its terraced hillside in morning light"
            className="absolute inset-0 h-full w-full object-cover object-[50%_38%]"
          />
          <img
            ref={nightImg}
            src="/img/hero-night.webp"
            fetchPriority="high"
            decoding="async"
            alt="The cottage verandah lit up at night"
            className="absolute inset-0 h-full w-full object-cover object-[50%_62%]"
            style={{ opacity: 1 }}
          />
          </div>
        </div>
        <div className="hero-mist pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="mist" />
          <div className="mist b" />
          {MOTES.map((m, i) => (
            <span key={i} className="mote" style={{ '--x': m.x, '--d': m.d, '--s': m.s, '--dx': m.dx } as React.CSSProperties} />
          ))}
        </div>
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-none" />
        <div className="noise-overlay absolute inset-0 opacity-[0.18] mix-blend-overlay pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/5 to-[#120b07]/85 pointer-events-none" /><div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-black/30 via-transparent to-transparent pointer-events-none" />

        <nav className="absolute top-0 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100%-2rem)] bg-[#1E1712] rounded-b-2xl md:rounded-b-3xl px-5 py-3 md:px-10 md:py-4">
          <ul className="flex items-center whitespace-nowrap gap-3.5 sm:gap-7 md:gap-10 lg:gap-12 text-[11px] min-[420px]:text-xs sm:text-sm md:text-[15px]">
            {NAV_ITEMS.map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                  className="transition-colors duration-200"
                  style={{ color: 'rgba(243, 233, 216, 0.8)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#F3E9D8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(243, 233, 216, 0.8)')}
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 z-10 px-4 pb-4 sm:px-6 sm:pb-6 md:px-10 md:pb-10">
          <div className="grid grid-cols-12 items-end gap-4 md:gap-6">
            <div className="col-span-12 lg:col-span-8">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease }}
                className="eyebrow mb-6 md:mb-6 text-primary [text-shadow:0_1px_14px_rgba(0,0,0,.7)]"
              >
                Cottage &amp; Orchard Retreat
              </motion.p>
              <h1 className="flex flex-col" style={{ color: '#F3E9D8' }}>
                <WordsPullUp text="Orchard" className={headingClass} />
                <WordsPullUp text="Oasis" className={headingClass} delay={0.08} />
              </h1>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-col items-start gap-4 md:gap-5 lg:pb-[1.2vw] lg:pl-4">
              <motion.ul
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease }}
                className="flex flex-wrap gap-2"
              >
                {AMENITIES.map((a) => (
                  <li
                    key={a}
                    className="inline-flex h-8 items-center rounded-full border border-primary/30 bg-black/35 px-4 text-xs font-medium text-primary backdrop-blur-sm"
                  >
                    {a}
                  </li>
                ))}
              </motion.ul>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5, ease }}
                className="max-w-md text-sm md:text-base leading-snug text-primary [text-shadow:0_1px_12px_rgba(0,0,0,.65)]"
              >
                A mountain home surrounded by apple, apricot, peach and walnut orchards with valley sunsets and warm
                hospitality.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7, ease }}
                className="flex flex-wrap items-center gap-3"
              >
                <a
                  href={BOOK_URL} target="_blank" rel="noreferrer"
                  className="btn"
                >
                  Book now
                  <span className="btn-dot">
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </span>
                </a>

                <div
                  role="group"
                  aria-label="Time of day"
                  onPointerEnter={() => setDayReady(true)}
                  onFocus={() => setDayReady(true)}
                  className="grid grid-cols-2 h-12 w-[220px] p-[2px] rounded-full overflow-hidden border border-white/20 bg-[rgba(120,132,140,.34)] backdrop-blur-md"
                >
                  <button id="tod-n" className="tod-btn" aria-pressed={night} onClick={() => pick.current(1)}>
                    <b>Night</b>
                  </button>
                  <button id="tod-m" className="tod-btn" aria-pressed={!night} onClick={() => pick.current(0)}>
                    <b>Morning</b>
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
