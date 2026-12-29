"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { PHOTOS, type Photo } from "@/data/photos";

type Span = NonNullable<Photo["span"]>;

// card size → grid cells. 2 columns on phones, 4 from md up; rows are a set
// height and `grid-flow-dense` backfills holes, so mixed sizes pack tightly.
const SPAN_CLASS: Record<Span, string> = {
  big: "col-span-2 row-span-2",
  wide: "col-span-2",
  tall: "row-span-2",
  standard: "",
};

// how wide each card renders, so the optimizer sends a sensibly sized file
const SPAN_SIZES: Record<Span, string> = {
  big: "(min-width: 768px) 50vw, 100vw",
  wide: "(min-width: 768px) 50vw, 100vw",
  tall: "(min-width: 768px) 25vw, 50vw",
  standard: "(min-width: 768px) 25vw, 50vw",
};

// no span set: the first photo is the hero, portraits go tall, and
// landscapes are mostly wide with every third one a plain card for rhythm
function spanFor(photo: Photo, i: number): Span {
  if (photo.span) return photo.span;
  if (i === 0) return "big";
  if (photo.src.height > photo.src.width) return "tall";
  return i % 3 === 2 ? "standard" : "wide";
}

// no layout set: tall cards get the editorial split, the rest an overlay
function layoutFor(photo: Photo, span: Span) {
  return photo.layout ?? (span === "tall" ? "split" : "overlay");
}

// CSS order on phones: normally the photo's place in the list. mobileNextTo
// borrows the other photo's place instead, and ties keep the list's order,
// so the two land side by side.
function mobileOrderFor(photo: Photo, i: number) {
  const target = PHOTOS.findIndex((p) => p.src === photo.mobileNextTo);
  return target === -1 ? i : target;
}

export function PhotoGrid() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <ul className="grid grid-flow-dense auto-rows-[minmax(160px,auto)] grid-cols-2 gap-3 sm:auto-rows-[minmax(200px,auto)] md:auto-rows-[minmax(220px,auto)] md:grid-cols-4">
        {PHOTOS.map((photo, i) => {
          const span = spanFor(photo, i);
          const split = layoutFor(photo, span) === "split";
          return (
            <li
              key={photo.src.src}
              style={{ "--mobile-order": mobileOrderFor(photo, i) } as CSSProperties}
              className={`order-(--mobile-order) md:order-none ${SPAN_CLASS[span]} ${
                // each takes half the row and hugs the middle, at the width of
                // a standard card (half its space, less half the 12px gap)
                photo.pair
                  ? `md:col-span-2 md:w-[calc(50%-6px)] ${
                      photo.pair === "left"
                        ? "md:justify-self-end"
                        : "md:justify-self-start"
                    }`
                  : ""
              } ${photo.mobileFull ? "max-md:col-span-2" : ""}`}
            >
              {/* items-stretch: Safari 16 doesn't stretch what's in a button by
                  default, which left the photos 0px wide */}
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`open photo ${i + 1}: ${photo.caption}`}
                className="group flex h-full w-full cursor-zoom-in flex-col items-stretch text-left outline-none focus-visible:ring-2 focus-visible:ring-foreground/50"
              >
                <span className="relative block min-h-0 flex-1 overflow-hidden bg-foreground/10">
                  <Image
                    src={photo.src}
                    alt={photo.caption}
                    fill
                    sizes={
                      photo.mobileFull
                        ? SPAN_SIZES[span].replace(/\d+vw$/, "100vw")
                        : SPAN_SIZES[span]
                    }
                    placeholder="blur"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  {!split && (
                    <>
                      {/* scrim so white text reads on any photo */}
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                      <span className="absolute inset-x-0 bottom-0 wrap-break-word p-3 text-base text-white md:p-4 md:text-lg">
                        {photo.caption}
                      </span>
                    </>
                  )}
                </span>
                {split && (
                  <span className="block pt-2">
                    {photo.tag && (
                      <span className="block text-sm text-foreground/50">
                        {photo.tag}
                      </span>
                    )}
                    <span
                      className="block wrap-break-word text-base md:text-lg"
                      style={{ color: photo.color || undefined }}
                    >
                      {photo.caption}
                    </span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <Lightbox index={open} setIndex={setOpen} />
    </>
  );
}

// close enlarged photo when clicking outside it
function isOnPhoto(img: HTMLImageElement, photo: Photo, x: number, y: number) {
  const box = img.getBoundingClientRect();
  const { width, height } = photo.src;
  const scale = Math.min(box.width / width, box.height / height);
  return (
    Math.abs(x - (box.left + box.width / 2)) <= (width * scale) / 2 &&
    Math.abs(y - (box.top + box.height / 2)) <= (height * scale) / 2
  );
}

// full-photo view. a native <dialog> gives Esc-to-close and keeps focus
// inside while open; arrow keys flip photos, clicking anywhere
// but the photo (or the arrows) closes
// also used by the digicam on mobile, with its own (deletable) photo list.
export function Lightbox({
  index,
  setIndex,
  photos = PHOTOS,
}: {
  index: number | null;
  setIndex: (i: number | null) => void;
  photos?: Photo[];
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const photo = index === null ? null : (photos[index] ?? null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      setIndex((index + dir + photos.length) % photos.length);
    },
    [index, setIndex, photos.length],
  );

  return (
    <dialog
      ref={ref}
      onClose={() => setIndex(null)}
      onClick={(e) => {
        const target = e.target as Element;
        // the arrows and × do their own thing
        if (target.closest("button")) return;
        if (
          photo &&
          target instanceof HTMLImageElement &&
          isOnPhoto(target, photo, e.clientX, e.clientY)
        )
          return;
        setIndex(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      className="font-pretty m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/85"
    >
      {photo && index !== null && (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-4 md:p-10">
          <div className="relative min-h-0 w-full flex-1">
            <Image
              key={photo.src.src}
              src={photo.src}
              alt={photo.caption}
              fill
              sizes="100vw"
              placeholder="blur"
              className="object-contain"
            />
          </div>
          <div className="flex w-full max-w-3xl items-center justify-between gap-4 text-white">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="previous photo"
              className="shrink-0 cursor-pointer p-2 opacity-70 transition-opacity hover:opacity-100"
            >
              <Image
                src="/arrow.png"
                alt=""
                width={28}
                height={28}
                className="h-auto w-7 rotate-180 invert"
              />
            </button>
            <p className="min-w-0 text-center">
              {photo.tag && (
                <span className="block text-sm opacity-60">{photo.tag}</span>
              )}
              <span className="block wrap-break-word text-lg md:text-xl">
                {photo.caption}
              </span>
            </p>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="next photo"
              className="shrink-0 cursor-pointer p-2 opacity-70 transition-opacity hover:opacity-100"
            >
              <Image
                src="/arrow.png"
                alt=""
                width={28}
                height={28}
                className="h-auto w-7 invert"
              />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setIndex(null)}
            aria-label="close"
            className="absolute top-4 right-4 cursor-pointer px-2 text-3xl leading-none text-white opacity-70 transition-opacity hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}
    </dialog>
  );
}
