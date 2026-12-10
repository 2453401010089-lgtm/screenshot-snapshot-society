import type { CSSProperties, ReactNode } from "react";

import leaves from "@/assets/collection/archive-leaves.webp.asset.json";
import room1 from "@/assets/collection/archive-room1.webp.asset.json";
import room2 from "@/assets/collection/archive-room2.webp.asset.json";
import room3 from "@/assets/collection/archive-room3.webp.asset.json";
import type { LineId } from "@/lib/catalog";
import { BOTANICAL_GROUPS, CARD_ARTWORKS, ROOMS, SALON_ARTWORKS, type Artwork } from "@/lib/floral-archive";

type Open = (art: Artwork) => void;

function order(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}

/** The photo of a piece inside whatever holds it: a frame, a mica case or an alcove. */
function Piece({ art, onOpen, className, children }: { art: Artwork; onOpen: Open; className: string; children?: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => onOpen(art)}>
      <img
        src={art.image}
        alt={art.detail ? `${art.name} · ${art.detail}` : art.name}
        width={Math.round(600 * art.ratio)}
        height={600}
        style={{ aspectRatio: String(art.ratio) }}
        loading="lazy"
        decoding="async"
      />
      {children}
    </button>
  );
}

function RoomHead({ room }: { room: LineId }) {
  const r = ROOMS[room];
  return (
    <header id={r.anchor} className="fa-head">
      <p className="fa-head-no" data-reveal>
        ROOM {r.no}
      </p>
      <h2 data-reveal style={order(1)}>
        {r.name}
      </h2>
      <p className="fa-head-theme" data-reveal style={order(2)}>
        {r.theme}
      </p>
      <p className="fa-head-intro" data-reveal style={order(3)}>
        {r.intro}
      </p>
    </header>
  );
}

/** A wall of the room being left, with an arch that opens onto the room ahead. */
function Passage({ to }: { to: "greenhouse" | "salon" }) {
  return (
    <div className="fa-passage" data-to={to} aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id={`fa-wall-${to}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="fa-wall-from" />
            <stop offset="0.42" className="fa-wall-to" />
            <stop offset="1" className="fa-wall-to" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#fa-wall-${to})`}
          fillRule="evenodd"
          d="M0 0H1440V900H0Z M470 900V430a250 250 0 0 1 500 0V900Z"
        />
        <path className="fa-arch-trim" d="M452 900V430a268 268 0 0 1 536 0V900" />
        <path className="fa-arch-trim" d="M470 900V430a250 250 0 0 1 500 0V900" />
      </svg>
    </div>
  );
}

const FRAMES = ["gold", "ivory", "walnut"] as const;

export function CardRoom({ onOpen }: { onOpen: Open }) {
  return (
    <section className="fa-room fa-r1" data-room="card" aria-labelledby="bloom-card">
      <div className="fa-room-bg" aria-hidden="true">
        <img src={room1.url} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="fa-room-body">
        <RoomHead room="card" />
        <ul className="fa-salon">
          {CARD_ARTWORKS.map((art, i) => (
            <li key={art.id} data-reveal style={order(i % 4)}>
              <span className="fa-spot" aria-hidden="true" />
              <Piece art={art} onOpen={onOpen} className={`fa-frame fa-frame-${FRAMES[i % 3]}`} />
              <p className="fa-plaque">
                <span>N° {String(i + 1).padStart(2, "0")}</span>
                {art.name}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PLINTHS = ["stone", "mica", "glass"] as const;

export function BotanicalRoom({ onOpen }: { onOpen: Open }) {
  return (
    <section className="fa-room fa-r2" data-room="single" aria-labelledby="single-bloom">
      <div className="fa-room-bg" aria-hidden="true">
        <img src={room2.url} alt="" loading="lazy" decoding="async" />
        <div className="fa-leaves" style={{ backgroundImage: `url(${leaves.url})` }} />
      </div>
      <div className="fa-room-body">
        <Passage to="greenhouse" />
        <RoomHead room="single" />
        {BOTANICAL_GROUPS.map((group, g) => (
          <article key={group.flower} className="fa-bay" data-side={g % 2 === 0 ? "left" : "right"}>
            <header data-reveal>
              <p className="fa-bay-no">
                {String(g + 1).padStart(2, "0")} <span aria-hidden="true">/</span> 05
              </p>
              <h3>{group.name}</h3>
              <p className="fa-bay-vi">{group.vi}</p>
              <p className="fa-bay-meaning">{group.meaning}</p>
            </header>
            <ul className="fa-plinths">
              {group.artworks.map((art, i) => (
                <li key={art.id} data-reveal style={order(i + 1)} data-rise={(g + i) % 3}>
                  <Piece art={art} onOpen={onOpen} className="fa-vitrine">
                    <span className="fa-sheen" aria-hidden="true" />
                  </Piece>
                  <div className="fa-plinth" data-material={PLINTHS[(g + i) % 3]}>
                    <span>{art.detail}</span>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SalonRoom({ onOpen }: { onOpen: Open }) {
  const centre = SALON_ARTWORKS.filter((a) => a.role === "centre");
  const arc = SALON_ARTWORKS.filter((a) => a.role === "arc");
  const niches = SALON_ARTWORKS.filter((a) => a.role === "niche");
  const stage = (art: Artwork, i: number, role: string, pos: number) => (
    <li key={art.id} className="fa-sculpture" data-role={role} data-pos={pos} data-reveal style={order(i)}>
      <span className="fa-spot" aria-hidden="true" />
      <Piece art={art} onOpen={onOpen} className="fa-alcove" />
      <div className="fa-pedestal" data-material={pos % 2 === 0 ? "marble" : "champagne"}>
        <span>{art.name}</span>
      </div>
    </li>
  );
  return (
    <section className="fa-room fa-r3" data-room="signature" aria-labelledby="signature-bloom">
      <div className="fa-room-bg" aria-hidden="true">
        <img src={room3.url} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="fa-room-body">
        <Passage to="salon" />
        <RoomHead room="signature" />
        <ul className="fa-stage">
          {centre.map((art) => stage(art, 0, "centre", 0))}
          {arc.map((art, i) => stage(art, 2 + i, "arc", i + 1))}
        </ul>
        <div className="fa-gallery-wall">
          <ul className="fa-niches">
            {niches.map((art, i) => (
              <li key={art.id} data-reveal style={order(i % 4)}>
                <Piece art={art} onOpen={onOpen} className="fa-niche" />
                <p>{art.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
