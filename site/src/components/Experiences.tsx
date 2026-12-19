import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { GALLERY } from '../data';
import Tilt from './Tilt';
import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';

export function Gallery() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  return (
    <section id="gallery" className="sec overflow-hidden bg-paper">
      <div className="wrap">
        <div className="text-center">
          <p className="eyebrow text-terrad">Gallery</p>
          <h2 className="h2 mt-4 text-bark">
            <WordsPullUpMultiStyle
              segments={[{ text: 'The orchard,' }, { text: 'in every season.', className: 'font-serif italic' }]}
            />
          </h2>
        </div>

        <div ref={ref} className="mt-12 md:mt-16" style={{ perspective: 1400 }}>
          <motion.ul
            style={{ rotateX, scale, transformOrigin: '50% 0%', transformStyle: 'preserve-3d' }}
            className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4"
          >
            {GALLERY.map((g) => (
              <li key={g.src}>
                <Tilt max={8} className="overflow-hidden rounded-3xl shadow-[0_24px_48px_-26px_rgba(60,30,10,.55)]">
                  <img
                    src={g.src}
                    alt={g.alt}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-105"
                    style={{ objectPosition: g.pos }}
                  />
                </Tilt>
                <p className="mt-3 text-sm text-ink">{g.cap}</p>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
