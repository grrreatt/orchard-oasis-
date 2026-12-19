import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Moments, Retreat } from './components/Bonfire';
import { Arrival, CallToAction, Footer } from './components/Closing';
import Comments from './components/Comments';
import { Estimator, GuestNotes } from './components/Estimator';
import { Gallery } from './components/Experiences';
import Hero from './components/Hero';
import Story from './components/Story';

const RoomsGallery = lazy(() => import('./components/RoomsGallery'));

const Placeholder = () => <section id="rooms" className="h-[300vh] bg-[#1a130f]" />;

function MountNear({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: '700px 0px' },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref}>{show ? <Suspense fallback={<Placeholder />}>{children}</Suspense> : <Placeholder />}</div>;
}

export default function App() {
  return (
    <main className="bg-[#1a130f]">
      <Hero />
      <Story />
      <MountNear>
        <RoomsGallery />
      </MountNear>
      <Moments />
      <Retreat />
      <Gallery />
      <Estimator />
      <GuestNotes />
      <Arrival />
      <CallToAction />
      <Footer />
      <Comments />
    </main>
  );
}
