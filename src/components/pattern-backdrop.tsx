"use client";

import { getImageProps, type StaticImageData } from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { PATTERNS, type Pattern } from "@/data/patterns";
import { PHOTOS, type Photo } from "@/data/photos";

// which way the photos are moving: 1 = next, -1 = previous, 0 = neither
// (the camera switching on or off), which fades without sliding
export type Direction = 1 | -1 | 0;

// how far each layer slides, in px (bigger gap = deeper parallax)
const TRAVEL = { front: 620, back: 110 };
// how strong the repeating patterns are (0–1)
const STRENGTH = 0.28;
const DARKER_STRENGTH = 0.38;
// scene layers, closest to furthest. SHADE is how much black (%) is mixed into
// the page color. each layer is solid, so it hides the ones behind it
const SCENE_TRAVEL = [620, 380, 200, 70];
const SCENE_SHADE = [12, 10, 6, 3];
// phones slide this much of the distances above, to suit the smaller screen
const PHONE_TRAVEL = 0.6;
// seconds for a new pattern to slide in, and to fade in (quicker, so the slide
// is easy to see)
const DURATION = 1.3;
const FADE = 0.45;

// a photo keeps its pattern even after others are deleted
const patternFor = (photo: Photo) =>
  PATTERNS[PHOTOS.indexOf(photo) % PATTERNS.length];

// a resized copy of the art (the originals are 2360px)
const urlFor = (art: StaticImageData) =>
  getImageProps({ src: art, alt: "", width: 960 }).props.src;

type Layer = {
  id: string;
  art: StaticImageData;
  travel: number;
  // repeating patterns have a strength, scenes have a shade
  strength?: number;
  shade?: number;
};

// a pattern's layers, furthest first so the closer ones are drawn on top
const layersOf = (pattern: Pattern): Layer[] =>
  "scene" in pattern
    ? pattern.scene
        .map((art, i) => ({
          id: `scene-${i}`,
          art,
          travel: SCENE_TRAVEL[i],
          shade: SCENE_SHADE[i],
        }))
        .reverse()
    : (["back", "front"] as const).map((id) => ({
        id,
        art: pattern[id],
        travel: TRAVEL[id],
        strength: pattern.darker === id ? DARKER_STRENGTH : STRENGTH,
      }));

type Move = { direction: Direction };

// sideways on desktop, vertical on phones (matches the d-pad arrows). scenes
// always go sideways so the ground never lifts off the bottom.
const offset = (distance: number, scene: boolean) => {
  const desktop = window.matchMedia("(min-width: 768px)").matches;
  const d = desktop ? distance : distance * PHONE_TRAVEL;
  return scene || desktop ? { x: d, y: 0 } : { x: 0, y: d };
};

// each layer slides on its own...
const slide = ({ travel, shade }: Layer) => ({
  enter: ({ direction }: Move) =>
    offset(direction * travel, shade !== undefined),
  center: { x: 0, y: 0 },
  exit: ({ direction }: Move) => ({
    ...offset(-direction * travel, shade !== undefined),
    transition: { duration: DURATION * 0.6, ease: "easeOut" as const },
  }),
});

// ...while the whole pattern fades as one, so layers never show through each other
const FADE_VARIANTS = {
  enter: { opacity: 0 },
  center: {
    opacity: 1,
    transition: { duration: FADE, ease: "easeOut" as const },
  },
  exit: {
    opacity: 0,
    transition: { duration: FADE, ease: "easeInOut" as const },
  },
};

// the size the art was drawn at (its long side), which --tile scales
const DRAWN_SIZE = 2360;
const scaled = (px: number) => `round(var(--tile) * ${px / DRAWN_SIZE}, 1px)`;

// how far a layer reaches past the page, so sliding never uncovers a gap
const reach = (travel: number) => `var(--travel) * ${travel}px`;

const tileStyle = ({ art, travel, strength }: Layer): CSSProperties => ({
  opacity: strength,
  inset: `calc(var(--slide-y) * ${reach(-travel)}) calc(var(--slide-x) * ${reach(-travel)})`,
  backgroundImage: `url("${urlFor(art)}")`,
  backgroundPosition: "center",
  backgroundSize: `${scaled(art.width)} ${scaled(art.height)}`,
});

// fits the whole scene to the page's height. the art is used as a cutout, and
// filled with a shade of the page color
const sceneStyle = ({ art, travel, shade }: Layer): CSSProperties => ({
  height: "100%",
  left: "50%",
  width: `max(100vw + 2 * ${reach(travel)}, 100lvh * ${art.width / art.height})`,
  translate: "-50%",
  backgroundColor: `color-mix(in oklab, var(--background), black ${shade}%)`,
  maskImage: `url("${urlFor(art)}")`,
  maskSize: "100% 100%",
});

// the pattern filling the page behind the digicam. pass null for none.
export function PatternBackdrop({
  photo,
  direction,
  neighbors,
}: {
  photo: Photo | null;
  direction: Direction;
  neighbors: Photo[];
}) {
  // load the patterns either side ahead of time, so they're there to slide in
  useEffect(() => {
    for (const n of neighbors) {
      for (const { art } of layersOf(patternFor(n))) {
        new window.Image().src = urlFor(art);
      }
    }
  }, [neighbors]);

  // the pattern on the page. it waits for the last one to finish leaving, then
  // skips to the latest photo, so there are never more than two at once. the
  // layers are huge: flipping quickly used to stack up dozens of them, enough
  // to run iPhones out of memory and crash the page.
  const [shown, setShown] = useState({ photo, direction });
  const [leaving, setLeaving] = useState(false);
  if (!leaving && photo !== shown.photo) {
    setShown({ photo, direction });
    setLeaving(shown.photo !== null);
  }

  const move: Move = { direction: shown.direction };
  const pattern = shown.photo && patternFor(shown.photo);

  return (
    // reducedMotion="user" drops the slide and keeps the fade
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: DURATION, ease: [0.25, 0.8, 0.25, 1] }}
    >
      {/* --tile: how big the art is drawn (its long side) before it repeats.
          --slide-x/y: which way the repeating patterns move (1 = yes) */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden [--slide-x:0] [--slide-y:1] [--tile:620px] [--travel:var(--phone-travel)] md:[--slide-x:1] md:[--slide-y:0] md:[--tile:1100px] md:[--travel:1]"
        style={{ "--phone-travel": PHONE_TRAVEL } as CSSProperties}
      >
        <AnimatePresence
          initial={false}
          custom={move}
          onExitComplete={() => setLeaving(false)}
        >
          {shown.photo && pattern && (
            <motion.div
              key={shown.photo.src.src}
              custom={move}
              variants={FADE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0"
            >
              {layersOf(pattern).map((layer) => (
                <motion.div
                  key={layer.id}
                  custom={move}
                  variants={slide(layer)}
                  className="absolute will-change-transform"
                  style={
                    layer.shade === undefined
                      ? tileStyle(layer)
                      : sceneStyle(layer)
                  }
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
