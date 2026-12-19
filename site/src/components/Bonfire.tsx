import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Sparkle } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { ADDRESS, BOOK_URL, EXPERIENCES, REVIEWS } from '../data';
import LazyVideo from './LazyVideo';
import { Reveal3D } from './Tilt';
import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const FIRE = `${CDN}hf_20261005_115704_e1b28e05-aef1-477c-924b-0c1d4612f86f.mp4`;
const FLOWER = `${CDN}hf_20260507_150203_44a5bd32-516a-47ce-a077-8acbf9aa8991.mp4`;
const BOKEH = `${CDN}hf_20260507_154543_d5b83fc1-9cea-44f3-b5e8-8f325935211a.mp4`;
const LAPTOP = `${CDN}hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4`;
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Orchard Oasis, Bhatt Estate, Darima, Mukteshwar, Uttarakhand')}`;

const FIRE_W = 'max(146cqw, 133.82cqh)';

const Arrow = () => (
  <span className="btn-dot">
    <ArrowRight className="h-4 w-4 text-primary" />
  </span>
);

const bgVideo = 'absolute inset-0 h-full w-full object-cover';

export function Bonfire() {
  return (
    <section id="bonfire" className="sec bg-cocoa px-4 md:px-6">
      <div className="mx-auto grid max-w-7xl gap-4 md:gap-5 lg:h-[min(78vh,640px)] lg:min-h-[520px] lg:grid-cols-[2fr_3fr]">
        <div className="order-2 flex flex-col justify-between gap-12 rounded-3xl bg-cocoa2 p-8 md:p-10 lg:order-1">
          <p className="eyebrow text-primary/80">Bonfire evenings</p>
          <div>
            <h2 className="h2 text-primary">
              <WordsPullUpMultiStyle
                className="!justify-start"
                segments={[{ text: 'Valley' }, { text: 'Bonfire', className: 'font-serif italic' }]}
              />
            </h2>
            <p className="lead mt-6 max-w-sm text-primary/75">
              Evening fire with valley views. Watch the hills turn gold at dusk, then pull a chair up to the flames.
            </p>
            <a href="#experiences" className="btn mt-8">
              Explore
              <Arrow />
            </a>
          </div>
        </div>

        <div className="relative order-1 min-h-[340px] overflow-hidden rounded-3xl bg-[#0b1a2b] [container-type:size] lg:order-2">
          <LazyVideo
            src={FIRE}
            poster="/img/hero-night.webp"
            label="A campfire burning beside snowy cabins under a full moon"
            className="pointer-events-none absolute max-w-none"
            style={{
              width: FIRE_W,
              aspectRatio: '1108 / 828',
              left: `calc(100cqw - 0.685 * ${FIRE_W})`,
              top: `calc((100cqh - ${FIRE_W} / 1.338) * 0.85)`,
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />
          <p className="absolute bottom-4 right-5 text-[11px] uppercase tracking-[0.2em] text-white/50">Illustration</p>
        </div>
      </div>
    </section>
  );
}

function Label({ children, start }: { children: ReactNode; start?: boolean }) {
  return (
    <p className={`eyebrow relative flex items-center gap-2 text-primary/80 ${start ? 'justify-start' : 'justify-center'}`}>
      <Sparkle className="h-3.5 w-3.5" strokeWidth={1.5} />
      {children}
      <Sparkle className="h-3.5 w-3.5" strokeWidth={1.5} />
    </p>
  );
}

const card = 'relative flex h-full min-h-[260px] flex-col overflow-hidden rounded-3xl p-6 md:p-7';

export function Moments() {
  const review = REVIEWS[2];
  return (
    <section id="experiences" className="sec bg-cocoa text-primary">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary/80">On the land</p>
            <h2 className="h2 mt-4">
              Simple mountain <span className="font-serif italic">moments.</span>
            </h2>
            <p className="lead mt-5 text-primary/75">
              Walks, firelight, and slow days — a mountain home surrounded by apple, apricot, peach and walnut orchards with
              valley sunsets and warm hospitality.
            </p>
          </div>
          <a href={BOOK_URL} target="_blank" rel="noreferrer" className="btn-ghost text-primary">
            Book your stay
          </a>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 md:gap-5 lg:h-[680px] lg:grid-cols-3 lg:grid-rows-2 [&>*]:min-w-0">
          <Reveal3D className="h-full md:col-span-2 lg:col-span-1 lg:row-span-2">
            <div className={`${card} min-h-[480px] justify-between bg-[#0b1a2b]`}>
              <LazyVideo src={FLOWER} className={bgVideo} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120b07]/90 via-[#120b07]/35 to-[#120b07]/15" />
              <Label>The experiences</Label>
              <div className="relative grid grid-cols-[auto_1fr] gap-x-5 gap-y-5 text-primary">
                {EXPERIENCES.map((x) => (
                  <div key={x.title} className="contents">
                    <span className="pt-1 text-xs font-bold uppercase tracking-[0.18em] text-primary/65">{x.label}</span>
                    <span className="text-base">
                      {x.title}
                      <span className="mt-0.5 block text-sm text-primary/75">{x.text}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal3D>

          <Reveal3D delay={0.1} className="h-full">
            <div className={`${card} justify-between bg-forest`}>
              <Label start>Guest voice</Label>
              <p className="mt-6 text-lg leading-relaxed text-primary">“{review.quote}”</p>
              <p className="mt-6 text-sm text-primary/75">
                <b className="font-bold text-primary">{review.name}</b> · Google Maps
              </p>
            </div>
          </Reveal3D>

          <Reveal3D delay={0.15} className="h-full md:row-span-1 lg:col-start-3 lg:row-span-2">
            <div className={`${card} min-h-[360px] justify-between bg-cocoa2`}>
              <img src="/img/valley.webp" alt="" loading="lazy" className={`${bgVideo} object-[68%_50%]`} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120b07]/90 via-[#120b07]/30 to-[#120b07]/25" />
              <Label>Find us</Label>
              <div className="relative">
                <p className="max-w-[88%] text-base leading-relaxed text-primary">{ADDRESS}</p>
                <a href={MAPS} target="_blank" rel="noreferrer" className="btn-ghost mt-5 !h-11 text-primary">
                  Open in Maps
                  <ArrowUpRight className="ml-2 h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </Reveal3D>

          <Reveal3D delay={0.2} className="h-full lg:col-start-2">
            <div className={`${card} items-center justify-center bg-[#0b1a2b] text-center`}>
              <LazyVideo src={BOKEH} className={bgVideo} />
              <div className="absolute inset-0 bg-black/20" />
              <p className="relative text-6xl font-light tracking-tight drop-shadow-lg md:text-7xl">4.6</p>
              <div className="relative mt-3 flex gap-1 text-primary">
                {[0, 1, 2, 3, 4].map((i) => (
                  <svg key={i} viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden>
                    <path d="m10 1.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.8l6-.8z" />
                  </svg>
                ))}
              </div>
              <p className="relative mt-4 text-sm text-primary/90">on Google Maps · 52 reviews</p>
            </div>
          </Reveal3D>
        </div>
      </div>
    </section>
  );
}

export function Retreat() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);

  return (
    <section ref={ref} id="retreat" className="relative overflow-hidden bg-gradient-to-b from-cocoa to-[#2a1c12] pb-44 pt-4 md:pb-56">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow text-primary/80">Work retreat</p>
          <h2 className="h2 mt-4 text-primary">
            Trade the office <span className="font-serif italic">for the orchard.</span>
          </h2>
          <p className="lead mt-6 max-w-md text-primary/75">
            Free Wi-Fi, mountain views and slow days. Bring the laptop and work from the cottage, peacefully.
          </p>
          <a href={BOOK_URL} target="_blank" rel="noreferrer" className="btn mt-9">
            Plan a work retreat
            <Arrow />
          </a>
        </div>

        <Reveal3D>
          <div className="liquid-glass rounded-3xl p-2 md:p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#00283f]">
              <motion.div style={{ y, scale: 1.12 }} className="absolute inset-0">
                <LazyVideo src={LAPTOP} className={bgVideo} />
              </motion.div>
              <p className="absolute bottom-4 right-5 text-[11px] uppercase tracking-[0.2em] text-white/55">Illustration</p>
            </div>
          </div>
        </Reveal3D>
      </div>

      <img
        src="/img/grass.svg"
        alt=""
        loading="lazy"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full select-none sm:h-32 lg:h-40"
      />
    </section>
  );
}
