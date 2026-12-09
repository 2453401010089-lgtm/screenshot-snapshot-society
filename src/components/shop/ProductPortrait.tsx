import { useState, type PointerEvent } from "react";
import { ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function ProductPortrait({ image, title, label }: { image: string; title: string; label: string }) {
  const [expanded, setExpanded] = useState(false);
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--portrait-x", `${((event.clientY - rect.top) / rect.height - 0.5) * -5}deg`);
    event.currentTarget.style.setProperty("--portrait-y", `${((event.clientX - rect.left) / rect.width - 0.5) * 5}deg`);
  }
  return (
    <>
      <div className="product-portrait" onPointerMove={tilt} onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--portrait-x", "0deg");
        event.currentTarget.style.setProperty("--portrait-y", "0deg");
      }}>
        <img key={image} src={image} alt={title} className="animate-fade h-full w-full object-contain" />
        <span className="absolute left-4 top-4 rounded-md border border-border bg-card/90 px-4 py-2 text-xs font-medium text-primary backdrop-blur">{label}</span>
        <Button type="button" variant="secondary" size="icon" className="absolute bottom-4 right-4" aria-label="Xem ảnh lớn" title="Xem ảnh lớn" onClick={() => setExpanded(true)}><ZoomIn /></Button>
      </div>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="max-w-[94vw] border-border bg-card p-5 md:max-w-3xl" aria-describedby={undefined}>
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <img src={image} alt={title} className="mx-auto max-h-[82dvh] w-full object-contain" />
        </DialogContent>
      </Dialog>
    </>
  );
}