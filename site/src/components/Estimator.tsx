import { ArrowRight, Star } from 'lucide-react';
import { useState } from 'react';
import { BOOK_URL, REVIEWS, ROOMS } from '../data';
import Tilt, { Reveal3D } from './Tilt';
import WordsPullUpMultiStyle from './WordsPullUpMultiStyle';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const label = 'block text-xs font-bold uppercase tracking-[0.18em] text-ink';
const field =
  'mt-2 h-12 w-full rounded-xl border border-bark/25 bg-white/70 px-4 text-base text-bark outline-none transition-colors focus:border-terra';

export function Estimator() {
  const [room, setRoom] = useState(0);
  const [nights, setNights] = useState(2);
  const { price } = ROOMS[room];

  return (
    <section id="estimator" className="bg-paper pb-20 md:pb-28">
      <div className="wrap">
        <div className="grid items-center gap-10 rounded-3xl bg-sand p-6 sm:p-10 md:p-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-terrad">Stay estimator</p>
            <h2 className="h2 mt-4 text-bark">
              <WordsPullUpMultiStyle
                className="!justify-start"
                segments={[{ text: 'Plan a simple' }, { text: 'stay total', className: 'font-serif italic' }]}
              />
            </h2>
            <p className="lead mt-5 max-w-md text-ink">
              Pick a room and nights to see an indicative total before tax. Final rates are confirmed when you book.
            </p>
          </div>

          <Reveal3D>
            <Tilt max={4} className="rounded-3xl bg-card p-6 shadow-[0_30px_60px_-30px_rgba(60,30,10,.5)] md:p-8">
              <label className={label}>
                Room
                <select value={room} onChange={(e) => setRoom(+e.target.value)} className={field}>
                  {ROOMS.map((r, i) => (
                    <option key={r.code} value={i}>
                      {r.name} · {r.type} · {r.price ? `${inr(r.price)}/night` : 'rate on request'}
                    </option>
                  ))}
                </select>
              </label>
              <label className={`${label} mt-5`}>
                Nights
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={nights}
                  onChange={(e) => setNights(Math.min(30, Math.max(1, +e.target.value || 1)))}
                  className={field}
                />
              </label>

              <div className="mt-6 rounded-2xl bg-sand p-5 md:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink">Indicative total</p>
                <p className="mt-2 text-5xl leading-none text-terrad md:text-6xl">{price ? inr(price * nights) : 'On request'}</p>
                <p className="mt-3 text-sm text-ink">
                  An estimate before 5% tax. Breakfast packages available. The final price is confirmed when you book.
                </p>
              </div>

              <a href={BOOK_URL} target="_blank" rel="noreferrer" className="btn mt-6 w-full justify-between">
                Request this stay
                <span className="btn-dot">
                  <ArrowRight className="h-4 w-4 text-primary" />
                </span>
              </a>

            </Tilt>
          </Reveal3D>
        </div>
      </div>
    </section>
  );
}

export function GuestNotes() {
  return (
    <section id="guest-notes" className="bg-paper pb-20 md:pb-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-terrad">Guest journal</p>
            <h2 className="h2 mt-4 text-bark">
              <WordsPullUpMultiStyle
                className="!justify-start"
                segments={[{ text: 'Guest' }, { text: 'notes', className: 'font-serif italic' }]}
              />
            </h2>
          </div>
          <p className="text-base text-ink">
            <span className="font-bold text-bark">4.6 ★</span> · 52 Google reviews
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3 md:gap-5">
          {REVIEWS.map((r, i) => (
            <Reveal3D key={r.name} delay={i * 0.12} className="h-full">
              <Tilt className="flex h-full flex-col justify-between rounded-3xl border border-bark/10 bg-card p-7 md:p-8">
                <div>
                  <div className="flex gap-1 text-terra">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-5 font-serif text-2xl italic leading-snug text-bark md:text-[28px]">“{r.quote}”</p>
                </div>
                <p className="mt-8 text-sm text-muted">
                  <span className="font-bold text-bark">{r.name}</span> · Google Maps
                </p>
              </Tilt>
            </Reveal3D>
          ))}
        </div>
      </div>
    </section>
  );
}
