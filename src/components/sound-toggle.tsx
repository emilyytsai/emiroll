"use client";

import Image from "next/image";
import { setMuted, useMuted } from "@/lib/sounds";

// turns the digicam's sound effects on and off (remembered in this browser)
export function SoundToggle() {
  const muted = useMuted();
  return (
    <button
      type="button"
      aria-label="sound effects"
      aria-pressed={!muted}
      title={muted ? "sound off" : "sound on"}
      onClick={() => setMuted(!muted)}
      className="shrink-0 cursor-pointer rounded opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-foreground/40"
    >
      <Image
        src={muted ? "/speaker_off.svg" : "/speaker.svg"}
        alt=""
        width={28}
        height={28}
        loading="eager"
        className="h-auto w-6 sm:w-7"
      />
    </button>
  );
}
