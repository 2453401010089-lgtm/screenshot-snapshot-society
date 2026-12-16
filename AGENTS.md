<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep delivery rules in a client-safe pure module and geocoding in a server-only helper; validate scheduling and recompute shipping before every order insert to prevent client-side price tampering.
- Guest checkout writes only through a validated server function using the privileged client; orders and geocoding caches have no public read/write policies to keep customer information private.
- Product media uses CDN asset pointers and contain-fit portraits; preserve the full bouquet and transparent packaging rather than cropping or regenerating them.
- Signature display names are packaging-specific in the shared catalog; the numbered slots group choices, not identical compositions across packaging styles.
- Accept only geocoder house-number/street matches with verified city metadata; cache results and globally gate Nominatim requests through PostgreSQL to respect its one-request-per-second policy.
- Home is six chapters in `src/components/home`, animated only by CSS transforms/opacity driven by one passive scroll listener (`--p`, `--t`) and one IntersectionObserver; no WebGL or animation library, and backdrops mount only for the current and next space, to keep scrolling smooth on phones.
- Opening answers are enabled by the question's animation-end event, with a reduced-motion bypass, so CSS timing changes cannot make answers appear before the question.
- Home product picks (`src/lib/home-feelings.ts`) and BLOOM MATCHER (`src/lib/bloom-matcher.ts`) derive image, name and price from the shared catalog through `computeOrder`; never hard-code them, so they cannot drift from the shop.
- The floating chat (hidden on Home, where BLOOM MATCHER takes its corner) uses a client-safe deterministic answer module grounded in the shared catalog; do not use paid model calls, expose order data, or invent unconfirmed warranty policies.
- COLLECTION (`src/components/collection`) is one scrolling page: ROOM 01 pins its environment photo with `position: sticky`, ROOM 02 and ROOM 03 are sequences of full-bleed acts with their own flower photo, everything reveals through one IntersectionObserver and CSS only (the only scroll listeners are on the horizontal strips in `Rail.tsx`), so scrolling is never hijacked; its 45 pieces come from `src/lib/floral-archive.ts`, which derives everything from the shared catalog and hands the shop a `Selection` patch, so the exhibition cannot drift from what is sold and shows no prices.
- OUR STORY (`src/components/story/StoryBook.tsx`, CSS `.os*`) is a static art-book page: one IntersectionObserver for reveals, CSS scroll-driven drift only as progressive enhancement, product photos taken from the shared catalog and shown uncropped as prints, so it stays light and cannot show something the shop does not sell.
- ABOUT US (`src/components/about/AboutHandbook.tsx`, CSS `.ab*`) is a static six-plate handbook: one IntersectionObserver for reveals, CSS-only motion, delivery/message/QR figures read from `src/lib/delivery.ts` and the shared catalog so the guide cannot drift from checkout rules.

- Checkout demo uses a client-safe local suggestion module with explicitly simulated destinations; retain server-side shipping recomputation and label saved addresses as demo so sample coordinates are never represented as verified geocoding.
