import { motion, useInView } from 'framer-motion';
import { Fragment, useRef } from 'react';

type Segment = { text: string; className?: string };

export default function WordsPullUpMultiStyle({ segments, className = '' }: { segments: Segment[]; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const words = segments.flatMap((s) => s.text.split(' ').map((word) => ({ word, className: s.className ?? '' })));

  return (
    <span ref={ref} className={`inline-flex flex-wrap justify-center ${className}`}>
      {words.map((w, i) => (
        <Fragment key={i}>
        <motion.span
          className={`inline-block mr-[0.22em] ${w.className}`}
          initial={{ y: 20, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          {w.word}
        </motion.span>{' '}
        </Fragment>
      ))}
    </span>
  );
}
