import type { CSSProperties, ReactNode } from "react";

import fgLily from "@/assets/collection/archive-fg-lily.webp.asset.json";
import fgRoses from "@/assets/collection/archive-fg-roses.webp.asset.json";
import zoneBag from "@/assets/collection/archive-r2-a.webp.asset.json";
import zoneRect from "@/assets/collection/archive-r2-b.webp.asset.json";
import zoneRound from "@/assets/collection/archive-r2-c.webp.asset.json";
import look1 from "@/assets/collection/archive-r3-1.webp.asset.json";
import look2 from "@/assets/collection/archive-r3-2.webp.asset.json";
import look3 from "@/assets/collection/archive-r3-3.webp.asset.json";
import look4 from "@/assets/collection/archive-r3-4.webp.asset.json";
import look5 from "@/assets/collection/archive-r3-5.webp.asset.json";
import campaignCover from "@/assets/collection/archive-r3-cover.webp.asset.json";
import room1 from "@/assets/collection/archive-room1.webp.asset.json";
import type { LineId } from "@/lib/catalog";
import {
  BOTANICAL_ZONES,
  CAMPAIGN_LOOKS,
  CARD_ARTWORKS,
  ROOMS,
  type Artwork,
} from "@/lib/floral-archive";

import { CinemaLook } from "./CinemaLook";
import { Rail } from "./Rail";

type Open = (art: Artwork) => void;

function order(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}

/** The photo of a piece inside whatever holds it: a frame, a mica case or an alcove. */
function Piece({
  art,
  onOpen,
  className,
  children,
}: {
  art: Artwork;
  onOpen: Open;
  className: string;
  children?: ReactNode;
}) {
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
        draggable={false}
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

/** The flower photograph behind one act of ROOM 02 or ROOM 03. */
function Backdrop({ src }: { src: string }) {
  return (
    <div className="fa-act-bg" data-reveal aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" />
    </div>
  );
}

/** A cut-out bloom in front of the backdrop; it drifts into place once and then stays still. */
function Bloom({ src, at }: { src: string; at: string }) {
  return (
    <img
      className="fa-fg"
      data-at={at}
      data-reveal
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
    />
  );
}

/** A few petals that cross the frame once, when a new space opens. */
function PetalBurst({ count = 6 }: { count?: number }) {
  return (
    <div className="fa-burst" data-reveal aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={order(i)} />
      ))}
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

const ZONE_ART = { bag: zoneBag.url, rect: zoneRect.url, round: zoneRound.url };
/** Each display has its own rhythm of sizes, so no two strips read alike. */
const ZONE_SCALE = [
  [1, 0.8, 1.1, 0.84, 0.96],
  [0.86, 1.08, 0.8, 1, 0.9],
  [1.1, 0.82, 0.96, 0.8, 1.04],
];
const PLINTHS = ["stone", "mica", "blush"] as const;

export function BotanicalRoom({ onOpen }: { onOpen: Open }) {
  return (
    <section className="fa-room fa-r2" data-room="single" aria-label="Single Bloom">
      {/* The first two zones (bags, rectangular boxes) have their own rooms above. */}
      {BOTANICAL_ZONES.map((zone, z) =>
        z < 2 ? null : (
          <article key={zone.packaging} className="fa-act fa-zone" data-zone={z + 1}>
            <Backdrop src={ZONE_ART[zone.packaging]} />
            {z === 1 && <Bloom src={fgRoses.url} at="zone-corner" />}
            <header className="fa-zone-head" data-reveal>
              <p className="fa-zone-no">
                {String(z + 1).padStart(2, "0")} <span aria-hidden="true">/</span> 03
              </p>
              <h3>{zone.name}</h3>
              <p className="fa-zone-vi">{zone.vi}</p>
              <p className="fa-zone-note">{zone.note}</p>
            </header>
            <Rail label={zone.name} count={zone.artworks.length}>
              {zone.artworks.map((art, i) => (
                <li
                  key={art.id}
                  data-reveal
                  data-rise={(z + i) % 3}
                  style={{ "--i": i % 3, "--s": ZONE_SCALE[z]?.[i] ?? 1 } as CSSProperties}
                >
                  <Piece art={art} onOpen={onOpen} className="fa-vitrine">
                    <span className="fa-sheen" aria-hidden="true" />
                  </Piece>
                  <div className="fa-plinth" data-material={PLINTHS[(z + i) % 3]}>
                    <span>{art.name}</span>
                  </div>
                </li>
              ))}
            </Rail>
          </article>
        ),
      )}
    </section>
  );
}

const LOOK_ART = [look1.url, look2.url, look3.url, look4.url, look5.url];
const LOOK_TONE = ["dark", "dark", "light", "dark", "dark"];

export function CampaignRoom({ onOpen }: { onOpen: Open }) {
  return (
    <section className="fa-room fa-r3" data-room="signature" aria-labelledby="signature-bloom">
      <div className="fa-act fa-r3-cover" data-tone="dark">
        <Backdrop src={campaignCover.url} />
        <PetalBurst />
        <RoomHead room="signature" />
      </div>
      {CAMPAIGN_LOOKS.map((look, n) => {
        if (n === 0) {
          const round = look.support.find((a) => /tròn/i.test(a.detail ?? "")) ?? look.support[0];
          const rect =
            look.support.find((a) => /chữ nhật/i.test(a.detail ?? "")) ?? look.support[1];
          if (round && rect) {
            return (
              <CinemaLook
                key={look.lead.id}
                lead={look.lead}
                round={round}
                rect={rect}
                backdrop={LOOK_ART[0] ?? look1.url}
                onOpen={onOpen}
              />
            );
          }
        }
        return (
          <article
            key={look.lead.id}
            className="fa-act fa-look"
            data-look={n + 1}
            data-tone={LOOK_TONE[n]}
          >
            <Backdrop src={LOOK_ART[n] ?? look1.url} />
            {n === 3 && <Bloom src={fgLily.url} at="look-corner" />}
            {(n === 2 || n === 4) && <PetalBurst count={5} />}
            <div className="fa-look-set">
              <header className="fa-look-head" data-reveal>
                <p className="fa-look-no">
                  LOOK {String(n + 1).padStart(2, "0")} <span aria-hidden="true">/</span> 05
                </p>
                <h3>{look.lead.name}</h3>
                <p className="fa-look-line">{look.lead.message}</p>
              </header>
              {[look.lead, ...look.support].map((art, i) => (
                <div
                  key={art.id}
                  className="fa-look-item"
                  data-role={["lead", "a", "b"][i]}
                  data-reveal
                  style={order(i + 1)}
                >
                  <Piece art={art} onOpen={onOpen} className="fa-shot" />
                  <p className="fa-look-cap">
                    {i > 0 && <b>{art.name}</b>}
                    <span>{art.detail}</span>
                  </p>
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
