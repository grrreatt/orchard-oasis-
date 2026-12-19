# Orchard Oasis v2 - plan

## Brief
- Business: Orchard Oasis homestay, Darima, Mukteshwar, Uttarakhand (real property, real reviews: 4.6 on Google, 52 reviews).
- Own site (client = the owner's team). Visitor job: FEEL the place, then choose a room and book.
- Booking: every CTA goes to MakeMyTrip listing https://www.makemytrip.com/hotels/hotel-details/?hotelId=202503262128227849 (no on-site payments).
- Direction chosen: A "A Day at the Orchard" - scroll-driven film dawn -> day -> dusk -> night over the REAL property.
- Build approach chosen: full rebuild in the skill's plain-HTML scroll engine (v2/site). Existing React site (site/) stays live until v2 is approved.
- Substitutions the user directed: fal.ai instead of OpenArt; Vercel instead of Hostinger.
- Keep from v1 (user-approved, non-negotiable): the 3D rooms hall (three.js, ported to vanilla JS), the comment tool + Vercel Blob API, MakeMyTrip CTAs.

## Production
- production_level: focused (user ceiling: **fal spend must stay under USD 8.00 total**). Hard stop at 7.50 committed.
- AI rule given by user: "Anything" may be generated. Our own rule on top: scenes of the property start from real photos; no invented rooms/features; atmosphere plates are generic and labelled in the design package.
- fal.ai key: pending from user. Store only in v2/.env.local (git-ignored, outside site/). Never print or commit.

## Quote (prices from fal.ai/pricing, checked 2026-12-17)
| Item | Model | Unit price | Qty | Cost |
|---|---|---|---:|---:|
| Photo upscale (4 key photos, ~2 MP out) | fal-ai/seedvr/upscale/image | $0.001 / MP | 4 | 0.01 |
| Golden-hour and dusk relight of real photos | fal-ai/nano-banana-2/edit | $0.08 / image | 3 | 0.24 |
| Wide film clips, 5 s each (dawn, day, golden, dusk, night) | fal-ai/kling-video/v2.5-turbo/pro/image-to-video | $0.35 / 5 s | 5 | 1.75 |
| Redo allowance (named defects only) | same | $0.35 | 3 | 1.05 |
| Dedicated portrait clips, only if the crop fails review | same | $0.35 | 4 | 1.40 |
| Atmosphere plates (blossom, fruit, stone texture, embers) | fal-ai/nano-banana-2 | $0.08 / image | 5 | 0.40 |
| **Worst-case total** | | | | **4.85** |
Expected spend if nothing is redone: about 2.45.

## State
- phase: design package written, waiting for fal key to start generation.
- next action: user supplies fal key -> upscale + relight stills -> review stills -> Kling clips -> join + review -> encode -> build site.
