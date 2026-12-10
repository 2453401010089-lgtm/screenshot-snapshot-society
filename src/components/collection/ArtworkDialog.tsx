import * as Dialog from "@radix-ui/react-dialog";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect } from "react";

import { ARTWORKS, ROOMS } from "@/lib/floral-archive";
import { useOrder } from "@/lib/order-store";

/** The detail window shared by all 45 pieces. It shows no price: the exhibition is not the checkout. */
export function ArtworkDialog({ index, onChange }: { index: number | null; onChange: (index: number | null) => void }) {
  const navigate = useNavigate();
  const { updateSelection } = useOrder();
  const art = index === null ? undefined : ARTWORKS[index];

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") onChange((index + 1) % ARTWORKS.length);
      if (event.key === "ArrowLeft") onChange((index - 1 + ARTWORKS.length) % ARTWORKS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, onChange]);

  if (index === null || !art) return null;
  const room = ROOMS[art.room];

  const takeHome = () => {
    updateSelection(art.pick);
    void navigate({ to: "/shop", search: { line: art.room } });
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fa-dim" />
        <Dialog.Content className="fa-modal" data-room={art.room}>
          <figure className="fa-modal-art">
            <img key={art.id} src={art.image} alt={art.detail ? `${art.name} · ${art.detail}` : art.name} />
          </figure>
          <div className="fa-modal-text">
            <p className="fa-modal-room">
              ROOM {room.no} <span aria-hidden="true">·</span> {room.name}
            </p>
            <Dialog.Title className="fa-modal-title">{art.name}</Dialog.Title>
            {art.detail && <p className="fa-modal-detail">{art.detail}</p>}
            <Dialog.Description className="fa-modal-msg">{art.message}</Dialog.Description>
            <button type="button" className="fa-modal-cta" onClick={takeHome}>
              MANG CẢM XÚC NÀY VỀ
            </button>
            <div className="fa-modal-nav">
              <button
                type="button"
                aria-label="PREVIOUS ARTWORK"
                onClick={() => onChange((index - 1 + ARTWORKS.length) % ARTWORKS.length)}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <span>
                {String(index + 1).padStart(2, "0")} / {ARTWORKS.length}
              </span>
              <button type="button" aria-label="NEXT ARTWORK" onClick={() => onChange((index + 1) % ARTWORKS.length)}>
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
          <Dialog.Close className="fa-modal-close" aria-label="CLOSE">
            <X aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
