import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import introGarden from "@/assets/intro-garden.webp";
import { cn } from "@/lib/utils";

import { FallingPetals, PetalBurst } from "./Petals";

type Phase = "idle" | "entering" | "leaving";

/** Soft, synthesized chime — no audio file to download. Off by default. */
function useGardenSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const padRef = useRef<{ stop: () => void } | null>(null);

  const ensure = () => {
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    return ctxRef.current;
  };

  const startPad = () => {
    const ctx = ensure();
    if (!ctx || padRef.current) return;
    const master = ctx.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
    master.connect(ctx.destination);
    const oscs = [220, 277.18, 329.63, 440].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.detune.value = i * 3;
      o.connect(master);
      o.start();
      return o;
    });
    padRef.current = {
      stop: () => {
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
        oscs.forEach((o) => o.stop(ctx.currentTime + 1.3));
        padRef.current = null;
      },
    };
  };

  const chime = () => {
    const ctx = ensure();
    if (!ctx) return;
    [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 2.5);
    });
  };

  const stopAll = () => padRef.current?.stop();

  useEffect(() => () => stopAll(), []);

  return { startPad, chime, stopAll };
}

export function GardenIntro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [sound, setSound] = useState(false);
  const audio = useGardenSound();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const toggleSound = () => {
    setSound((s) => {
      if (s) audio.stopAll();
      else audio.startPad();
      return !s;
    });
  };

  const enter = () => {
    if (phase !== "idle") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sound) audio.chime();
    setPhase("entering");
    window.setTimeout(() => setPhase("leaving"), reduce ? 50 : 1500);
    window.setTimeout(() => {
      audio.stopAll();
      onDone();
    }, reduce ? 400 : 2400);
  };

  const skip = () => {
    audio.stopAll();
    onDone();
  };

  return (
    <div
      role="dialog"
      aria-label="MADE TO BLOOM"
      className={cn(
        "fixed inset-0 z-50 overflow-hidden bg-burgundy-deep transition-opacity duration-[900ms]",
        phase === "leaving" ? "opacity-0" : "opacity-100",
      )}
    >
      {/* Garden */}
      <div className="absolute inset-0">
        <img
          src={introGarden}
          alt=""
          fetchPriority="high"
          className={cn(
            "h-full w-full object-cover",
            phase === "idle" ? "animate-kenburns" : "animate-garden-enter",
          )}
        />
        <div className="surface-veil absolute inset-0" />
      </div>

      <FallingPetals count={22} speed={phase === "idle" ? 1 : 2.4} />
      {phase !== "idle" && <PetalBurst />}

      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 md:px-10">
        <button
          type="button"
          onClick={toggleSound}
          className="eyebrow inline-flex items-center gap-2 text-ivory/80 transition-colors hover:text-ivory"
          aria-pressed={sound}
          aria-label={sound ? "Tắt âm thanh" : "Bật âm thanh"}
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {sound ? "SOUND ON" : "SOUND OFF"}
        </button>
        <button
          type="button"
          onClick={skip}
          className="eyebrow text-ivory/80 link-underline transition-colors hover:text-ivory"
        >
          SKIP INTRO
        </button>
      </div>

      {/* Title */}
      <div
        className={cn(
          "relative z-10 flex h-full flex-col items-center justify-center px-6 text-center transition-all duration-[1200ms]",
          phase === "idle" ? "opacity-100" : "scale-110 opacity-0 blur-md",
        )}
      >
        <p className="eyebrow animate-rise text-dusty" style={{ animationDelay: "200ms" }}>
          Est. Sài Gòn
        </p>
        <h1 className="display-xl animate-rise mt-6 text-ivory" style={{ animationDelay: "400ms" }}>
          MADE TO
          <br />
          <span className="italic">BLOOM</span>
        </h1>
        <p
          className="eyebrow animate-rise mt-8 text-ivory/90 tracking-[0.6em]"
          style={{ animationDelay: "800ms" }}
        >
          BLOOM YOUR FEELINGS
        </p>

        <button
          type="button"
          onClick={enter}
          className="btn-glass animate-rise mt-14"
          style={{ animationDelay: "1100ms" }}
        >
          ENTER THE GARDEN
        </button>

        <p
          className="animate-rise mt-8 max-w-md font-display text-lg italic leading-relaxed text-ivory/75"
          style={{ animationDelay: "1400ms" }}
        >
          Nơi lưu giữ những cảm xúc chưa kịp nói, qua từng món quà hoa được chăm chút bằng tay.
        </p>
      </div>
    </div>
  );
}
