import { ArrowRight } from 'lucide-react';
import { ADDRESS, BOOK_URL } from '../data';
import Tilt, { Reveal3D } from './Tilt';
import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';

const STEPS = [
  'Reach Mukteshwar / Darima and follow signs toward Bhatt Estate.',
  'Park near the roadhead — the cottage is a short orchard walk away.',
];

const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Orchard Oasis, Bhatt Estate, Darima, Mukteshwar, Uttarakhand')}`;

export function Arrival() {
  return (
    <section id="how-to-reach" className="bg-paper pb-20 md:pb-28">
      <div id="contact" className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow text-terrad">Arrival guide</p>
          <h2 className="h2 mt-4 text-bark">
            <WordsPullUpMultiStyle
              className="!justify-start"
              segments={[{ text: 'Finding your way' }, { text: 'to the orchard', className: 'font-serif italic' }]}
            />
          </h2>
          <ol className="mt-8 space-y-5">
            {STEPS.map((s, i) => (
              <li key={i} className="flex items-start gap-4 text-base text-ink md:text-lg">
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-terra text-sm font-bold text-[#FBF3E6]">
                  {i + 1}
                </span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </div>

        <Reveal3D>
          <Tilt max={4} className="rounded-3xl border border-bark/10 bg-card p-8 shadow-[0_30px_60px_-34px_rgba(60,30,10,.45)] md:p-10">
            <h3 className="text-2xl text-bark md:text-3xl">Orchard Oasis</h3>
            <p className="mt-4 text-base leading-relaxed text-ink">{ADDRESS}</p>
            <a href={MAPS} target="_blank" rel="noreferrer" className="btn mt-8">
              Plan your arrival
              <span className="btn-dot">
                <ArrowRight className="h-4 w-4 -rotate-45 text-primary" />
              </span>
            </a>
          </Tilt>
        </Reveal3D>
      </div>
    </section>
  );
}

export function CallToAction() {
  return (
    <section className="bg-paper px-4 pb-20 md:px-6 md:pb-28">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl px-6 py-20 md:px-14 md:py-28">
        <img src="/img/porch.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[45%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120b07]/90 via-[#120b07]/65 to-[#120b07]/25" />
        <div className="relative max-w-3xl text-primary">
          <p className="eyebrow">Stay with us</p>
          <h2 className="mt-4 text-4xl font-normal leading-[1.02] tracking-[-0.02em] sm:text-5xl md:text-6xl lg:text-7xl">
            <WordsPullUpMultiStyle
              className="!justify-start"
              segments={[{ text: 'Ready for the' }, { text: 'mountains?', className: 'font-serif italic' }]}
            />
          </h2>
          <p className="lead mt-5 text-primary/85">A new mountain stay — built to grow with Orchard Oasis.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={BOOK_URL} target="_blank" rel="noreferrer" className="btn">
              Request a stay
              <span className="btn-dot">
                <ArrowRight className="h-4 w-4 text-primary" />
              </span>
            </a>
            <a href="#rooms" className="btn-ghost text-primary">
              Browse rooms
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const EXPLORE = [
  ['Our story', '#our-story'],
  ['Rooms & cottages', '#rooms'],
  ['Experiences', '#experiences'],
  ['Gallery', '#gallery'],
  ['Pricing', '#estimator'],
];

const HELP = [
  ['Guest notes', '#guest-notes'],
  ['How to reach', '#how-to-reach'],
  ['Arrival guide', '#how-to-reach'],
];

export function Footer() {
  const col = 'eyebrow text-primary/55';
  const link = 'text-base text-primary/80 transition-colors hover:text-primary';
  return (
    <footer id="footer" className="bg-cocoa px-4 pb-8 pt-16 md:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div className="col-span-2 md:col-span-1">
          <p className="text-2xl text-primary">Orchard Oasis</p>
          <p className="mt-3 max-w-[18rem] text-base text-primary/70">A new mountain stay — built to grow with Orchard Oasis.</p>
        </div>
        <div>
          <p className={col}>Explore</p>
          <ul className="mt-5 space-y-3">
            {EXPLORE.map(([t, h]) => (
              <li key={t}>
                <a href={h} className={link}>
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={col}>Help</p>
          <ul className="mt-5 space-y-3">
            {HELP.map(([t, h]) => (
              <li key={t}>
                <a href={h} className={link}>
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-2 md:col-span-1">
          <p className={col}>Visit</p>
          <p className="mt-5 text-base leading-relaxed text-primary/80">{ADDRESS}</p>
        </div>
      </div>
      <div className="mx-auto mt-14 flex max-w-7xl flex-wrap justify-between gap-2 border-t border-primary/10 pt-6 text-sm text-primary/55">
        <p>© 2026 Orchard Oasis</p>
        <p>Darima, Mukteshwar, Uttarakhand</p>
      </div>
    </footer>
  );
}
