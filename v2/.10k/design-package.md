# Design package - Orchard Oasis "A Day at the Orchard"

## 0. Backbone
Visitor's job: feel the place, then choose a room and book.
Sections as sentences:
1. Hero film (span 6): one day on the hill, dawn to night, scroll = time. Headline fixed on the verandah wall in the final night shot.
2. "The house": one real photo, large, with the three true facts (stone house, green balcony, white pillars; orchards of apple, apricot, peach, walnut; 1.5 km walk to Mukteshwar Mahadev Temple and Chauli Ki Jali).
3. Rooms (signature #2): the 3D hall, ported to vanilla JS. Click a picture, click again for the room page. Four rooms, real photos, real prices (Room 1 Rs 2,200, Room 4 from Rs 3,500, Rooms 2-3 on request).
4. "On the land": walks, valley sunsets, bonfire evenings, work-friendly verandah. One tall image + short list. NOT a card grid.
5. Guests said: three real Google reviews, large type, one at a time.
6. How to reach: real address, two real steps, map link, MakeMyTrip booking.
7. Ending: night verandah photo, one line, one button.
Signature: "the light clock": ground colour and a slim sun-moon dial follow the scroll through four acts (dawn blue-grey, day stone, dusk oxide red, night green-black). Remove it and the page loses its idea.
Climax: the hero reveal (lit verandah at night). Quiet around it.

## 1. Premise
Time on this hill runs by light, not by clocks. Every section belongs to one hour of the same day.

## 2. Palette (sampled from the real photos: stone, red band, bottle-green balcony, white pillars, valley haze)
```css
:root{
  --canvas:#0f1511;        /* night valley green-black */
  --panel:#172019;
  --dawn:#1a2733;          /* act 1 ground */
  --day:#e8e4da;           /* act 2 ground: sunlit pillar white, tinted warm */
  --dusk:#2a1612;          /* act 3 ground: oxide shadow */
  --accent:#b8402f;        /* the red band of the house: CTA and rare emphasis only */
  --accent-hover:#cc4b39;
  --accent-muted:#b8402f66;
  --text-primary:#ece8de;
  --text-secondary:#b5b8ab;   /* tinted toward the green ground, not flat grey */
  --ink-on-day:#1d241f;
}
```

## 3. Type and motion
- Display: Fraunces (variable, opsz), upright + real italic files shipped. Body: Figtree 400/500. Labels: Figtree 600 small caps, wide tracking.
- Hero headline "One day / on the hill." is fixed to a surface in the film (the verandah back wall in the night clip), tracked with track.mjs, placed by filmtype.js. Film cue: slow push-in on the lit verandah (final act); type scales with the wall, holds to read, then settles into the static band. Earlier bands (dawn, day, dusk) use short supporting lines on calm sky/ground zones, not fixed type.
- Phone: separate positions and line breaks inside the phone crop. Static composition over the poster for reduced motion.

## 4. The shot and the band map
Acts (each a 5 s clip from a real photo, dissolved into the next; final joined film about 16-18 s):
| # | Act | Source (real photo) | Motion | Notes |
|---|---|---|---|---|
| 1 | Dawn | orchard4 valley panorama, graded cool | mist drifts in the valley, slow lateral move | calm sky zone for words |
| 2 | Day | orchard6 house on terraces | slow push toward the house | house stays exactly as photographed |
| 3 | Golden hour | orchard3 verandah side view, relit (nano-banana edit, structure locked) | gentle parallax | light only changes |
| 4 | Dusk | orchard1 garden lane with lamps | lamps glow, slight push | portrait source, used natively for the phone film |
| 5 | Night | orchard5 lit verandah | slow push-in, calm wall for type | the reveal frame = poster |

| Band | Range | Film cue | Copy | Type motion |
|---|---|---|---|---|
| 1 | 0 to 0.2 | act 1, mist drifts | "Six in the morning. Mist lifts off the valley." | small line, drifts opposite to the mist, holds |
| 2 | 0.26 to 0.46 | act 2, push to the house | "Apple, apricot, peach and walnut on every terrace." | rises with the push, holds |
| 3 | 0.52 to 0.7 | act 4, lamps come on | "By dusk the path is lit." | settles as lamps glow |
| 4 | 0.76 to 1 | act 5, push into verandah | HEADLINE fixed on wall: "One day on the hill." + CTA "Book your stay" | tracked wall type, plateau, then static band |

## 5. Static hero block
H1 "One day on the hill." Sub: "Orchard Oasis, a mountain home among apple, apricot, peach and walnut orchards in Darima, Mukteshwar." CTA "Book your stay".

## 6. Below-the-fold outline
See section list above. All copy is taken from the owner's real site and real reviews; nothing invented. No fake numbers. "4.6 on Google, 52 reviews" is real.
Reviews used verbatim: Subodh Baliya, Ashish Kumar Pal, Shibayan.
Form: none. Booking is the MakeMyTrip link. Comments tool for review rounds only.

## 7. Vector layer
Aipan-style thin line borders (dot-start/dot-end motif) drawn as self-drawing SVG between acts, only once the user supplies references or approves a generic geometric version. Particles: a few drifting dust motes in the dusk act only.

## 8. Engineering
Engine files unchanged: scene.js/css, fx.js/css, filmtype.js/css. Own files: style.css, rooms.js (3D hall), comments.js. three.js vendored locally in site/vendor. Fonts local woff2. Images WebP at display size.

## 9. Review evidence
(pending)

## 10. Copy gate
Every line above ships verbatim. No em dashes, no stock words.
