"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { finishLoading } from "@/lib/loading";

// one spin + flicker. matches the loading-* animations in globals.css
const CYCLE_MS = 2000;
// when the flicker ends in each cycle. the logo moves right after, with no pause
const PLAYED_MS = 1560;
// go ahead without whatever is still loading after this long
const MAX_WAIT_MS = 8000;
// the logo shrinking into the header
const MOVE_MS = 1000;

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// everything you'd see first: fonts, pictures in view, and the pattern
function pageReady() {
  const jobs: Promise<unknown>[] = [document.fonts.ready];
  for (const img of document.images) {
    const r = img.getBoundingClientRect();
    if (r.width && r.bottom > 0 && r.top < innerHeight) jobs.push(img.decode());
  }
  for (const el of document.querySelectorAll<HTMLElement>('[style*="url("]')) {
    if (!el.getClientRects().length) continue;
    const { backgroundImage, maskImage } = getComputedStyle(el);
    for (const [, url] of `${backgroundImage} ${maskImage}`.matchAll(/url\("(.+?)"\)/g)) {
      const img = new window.Image();
      img.src = url;
      jobs.push(img.decode());
    }
  }
  return Promise.allSettled(jobs);
}

// covers the page on a full page load (not when moving between pages), then
// the logo shrinks into its spot in the header while the pink fades away
export function LoadingScreen() {
  const [done, setDone] = useState(false);
  const cover = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const el = logo.current;
      if (!el || !cover.current) return;
      const deadline = wait(MAX_WAIT_MS);

      // if the logo itself was slow to arrive, start its animation over
      const art = [...el.querySelectorAll("img")];
      const late = art.some((img) => !img.complete);
      await Promise.race([Promise.allSettled(art.map((i) => i.decode())), deadline]);
      const idle = el.getAnimations({ subtree: true });
      if (late) idle.forEach((a) => (a.currentTime = 0));

      await Promise.race([pageReady(), deadline]);
      if (cancelled || !cover.current) return;
      // see-through by a hair, so the browser draws the page behind it now
      // instead of in the middle of the move
      cover.current.style.opacity = "0.999";
      await wait(100);
      // let the spin and flicker finish (there are none with reduced motion)
      if (idle.length) {
        const time = Number(idle[0].currentTime ?? 0);
        const played = time % CYCLE_MS;
        if (played < PLAYED_MS) await wait(PLAYED_MS - played);
      }
      if (cancelled || !cover.current) return;
      idle.forEach((a) => a.cancel());
      // sit on a whole pixel, or the logo lands slightly off from the header's
      const spot = el.getBoundingClientRect();
      el.style.left = `${Math.round(spot.x)}px`;
      el.style.top = `${Math.round(spot.y)}px`;
      // let the still logo draw before it moves, so the first frames don't stutter
      await nextFrame();
      await nextFrame();
      if (cancelled || !cover.current) return;

      const target = document.querySelector(".header-logo")?.getBoundingClientRect();
      const from = el.getBoundingClientRect();
      const moves = [
        cover.current.animate([{ opacity: 0.999 }, { opacity: 0 }], {
          duration: MOVE_MS * 0.7,
          delay: MOVE_MS * 0.1,
          easing: "ease-in-out",
          fill: "both",
        }),
      ];
      if (target) {
        const to = `translate(${target.x - from.x}px, ${target.y - from.y}px) scale(${target.width / from.width})`;
        moves.push(
          el.animate([{ transform: "none" }, { transform: to }], {
            duration: idle.length ? MOVE_MS : 0,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            fill: "both",
          }),
        );
      }
      await Promise.allSettled(moves.map((m) => m.finished));
      if (cancelled) return;
      setDone(true);
      finishLoading();
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  if (done) return null;
  return (
    <div
      role="status"
      aria-label="loading"
      className="loading-screen fixed inset-0 z-100"
    >
      {/* always the plain pink, not the color tinted by the photo */}
      <div ref={cover} className="absolute inset-0 bg-[#ffebfa] will-change-[opacity]" />
      {/* no round() here: Safari 16 drops it when it's given a percentage, which
          left the logo in the corner. it's put on a whole pixel above instead */}
      <div
        ref={logo}
        className="absolute top-[calc(50%-34px)] left-[calc(50%-8rem)] origin-top-left will-change-transform sm:top-[calc(50%-51px)] sm:left-[calc(50%-12rem)]"
      >
        <Logo
          artWidth={532}
          className="w-64 sm:w-96"
          starClassName="animate-loading-spin"
          lensClassName="animate-loading-flicker"
        />
      </div>
    </div>
  );
}
