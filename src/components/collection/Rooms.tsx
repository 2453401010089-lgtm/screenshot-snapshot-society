import type { CSSProperties, ReactNode } from "react";

import fgRoses from "@/assets/collection/archive-fg-roses.webp.asset.json";
import zoneBag from "@/assets/collection/archive-r2-a.webp.asset.json";
import zoneRect from "@/assets/collection/archive-r2-b.webp.asset.json";
import zoneRound from "@/assets/collection/archive-r2-c.webp.asset.json";
import room1 from "@/assets/collection/archive-room1.webp.asset.json";
import type { LineId } from "@/lib/catalog";
import {
  BOTANICAL_ZONES,
  SIGNATURE_SETS,
  CARD_ARTWORKS,
  ROOMS,
  type Artwork,
} from "@/lib/floral-archive";

import { Rail } from "./Rail";
import { WaterCampaign } from "./WaterCampaign";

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

export function CampaignRoom({ onOpen }: { onOpen: Open }) {
  return (
    <section className="fa-room fa-r3" data-room="signature">
      <WaterCampaign looks={SIGNATURE_SETS} onOpen={onOpen} />
    </section>
  );
}
