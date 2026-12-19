import { useEffect, useRef, useState, type CSSProperties } from 'react';

type Props = {
  src: string;
  className?: string;
  style?: CSSProperties;
  poster?: string;
  label?: string;
  rootMargin?: string;
};

export default function LazyVideo({ src, className, style, poster, label, rootMargin = '500px' }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const seen = useRef(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        seen.current = e.isIntersecting;
        if (e.isIntersecting) {
          setArmed(true);
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [rootMargin]);

  return (
    <video
      ref={ref}
      src={armed ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload={armed ? 'auto' : 'none'}
      disablePictureInPicture
      aria-label={label}
      aria-hidden={label ? undefined : true}
      onLoadedData={() => seen.current && ref.current?.play().catch(() => {})}
      className={className}
      style={style}
    />
  );
}
