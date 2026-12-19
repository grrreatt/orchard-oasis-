import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { BOOK_URL } from '../data';
import Tilt, { Reveal3D } from './Tilt';
import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';

const BODY =
  'A mountain home surrounded by apple, apricot, peach and walnut orchards with valley sunsets and warm hospitality. Simple mountain moments — walks, firelight, and slow days.';

function AnimatedLetter({ char, index, total, progress }: { char: string; index: number; total: number; progress: MotionValue<number> }) {
  const p = index / total;
  const opacity = useTransform(progress, [p - 0.1, p + 0.05], [0.28, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

export default function Story() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const chars = [...BODY];

  return (
    <section id="our-story" className="sec bg-paper">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <Reveal3D>
          <Tilt className="overflow-hidden rounded-3xl shadow-[0_30px_60px_-28px_rgba(60,30,10,.5)]">
            <img
              src="/img/lane.webp"
              alt="The lamp-lit garden lane at Orchard Oasis at dusk"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </Tilt>
        </Reveal3D>

        <div>
          <p className="eyebrow text-terrad">Farm stay</p>
          <h2 className="mt-5 text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-bark sm:text-4xl xl:text-5xl">
            <WordsPullUpMultiStyle
              className="!justify-start text-left"
              segments={[
                { text: 'Orchard Oasis is being reimagined' },
                { text: 'as a fresh mountain stay', className: 'font-serif italic' },
                { text: '— quiet rooms, open views, and hospitality shaped around nature.' },
              ]}
            />
          </h2>

          <p ref={ref} className="lead mt-8 max-w-xl text-lg text-bark md:text-xl">
            {chars.map((c, i) => (
              <AnimatedLetter key={i} char={c} index={i} total={chars.length} progress={scrollYProgress} />
            ))}
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Reveal3D className="h-full">
              <Tilt className="h-full">
                <a
                  href={BOOK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="group block h-full rounded-2xl border border-bark/10 bg-card p-6 transition-colors hover:border-terra/50 hover:bg-white"
                >
                  <span className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-bark">Book directly</h3>
                    <ArrowUpRight className="h-5 w-5 flex-none text-terra transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-ink">Best available rates · Direct host support · Flexible stay planning</p>
                </a>
              </Tilt>
            </Reveal3D>
            <Reveal3D delay={0.12} className="h-full">
              <Tilt className="h-full rounded-2xl bg-terra p-6">
                <h3 className="text-base font-bold text-[#FBF3E6]">Guest favourite</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#FBF3E6]/90">4.6 ★ on Google Maps · 52 reviews</p>
              </Tilt>
            </Reveal3D>
          </div>
        </div>
      </div>
    </section>
  );
}
