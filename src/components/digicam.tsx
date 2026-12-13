"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  PatternBackdrop,
  type Direction,
} from "@/components/pattern-backdrop";
import { Lightbox } from "@/components/photo-grid";
import { PHOTOS, type Photo } from "@/data/photos";
import { loadingDone } from "@/lib/loading";
import { playClick, playPower, playShutter } from "@/lib/sounds";

type Box = { left: string; top: string; width: string; height: string };

type Part = {
  id: string;
  label: string;
  // overlay art, same canvas size as the camera drawing
  desktop: string;
  mobile: string;
  // clickable area on each drawing, as % of the image box (measured from the
  // overlay's visible pixels, with a little padding so it's easy to hit)
  desktopBox: Box;
  mobileBox: Box;
  round?: boolean;
  // trims the art (CSS clip-path) so it never paints over shared lines of
  // the base drawing; the d-pad divider would otherwise brighten away on hover
  desktopClip?: string;
  mobileClip?: string;
  // the art draws the part smaller than the base drawing does (a button pushed
  // in), so paint the page background under it first to hide the base's part
  coverBase?: boolean;
  // makes the hotspot a link to this page instead of a button
  href?: string;
  // where the hint's soft glow goes when the button's own art is hidden
  // (so there's nothing to brighten): fitted to the button drawn in the base
  glow?: { desktop: Box; mobile: Box };
};

const box = (
  left: number,
  top: number,
  width: number,
  height: number,
): Box => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

// the see-through screen hole in each drawing (mobile is the desktop rotated
// 90°), grown ~10px per side so the photo tucks under the drawn outline and
// never leaves a gap
const SCREEN = {
  desktop: box(10.77, 26.77, 50.46, 50.06),
  mobile: box(23.17, 10.77, 50.06, 50.46),
};

const SWITCH: Part = {
  id: "switch",
  label: "camera power switch",
  desktop: "/switch.png",
  mobile: "/switch-mobile.png",
  desktopBox: box(67, 16.5, 8.5, 8),
  mobileBox: box(75.5, 67, 7.5, 8.5),
  round: true,
  glow: {
    desktop: box(67.4, 17.5, 7.5, 6.8),
    mobile: box(75.7, 67.4, 6.8, 7.5),
  },
};

// the flash (shutter) button. its art is a full redraw of the camera with the
// button pushed in, so it's clipped down to just the button; otherwise its
// empty switch slot would cover the power switch.
const FLASH: Part = {
  id: "flash",
  label: "flash",
  desktop: "/flash_down.png",
  mobile: "/flash_down-mobile.png",
  desktopBox: box(68.5, 3, 13.5, 12.5),
  mobileBox: box(84.5, 68.5, 12.5, 13.5),
  round: true,
  desktopClip: "inset(0 17.5% 84% 68%)",
  mobileClip: "inset(68% 0 17.5% 84%)",
  coverBase: true,
  glow: {
    desktop: box(68.8, 8.6, 13, 9.4),
    mobile: box(82, 68.8, 9.4, 13),
  },
};

const BUTTONS: Part[] = [
  {
    id: "gallery",
    label: "open the gallery",
    href: "/gallery",
    desktop: "/gallery.png",
    mobile: "/gallery-mobile.png",
    desktopBox: box(65.2, 32.3, 8, 11.2),
    mobileBox: box(56.4, 65.1, 11.2, 8),
    round: true,
  },
  {
    id: "delete",
    label: "delete",
    desktop: "/delete.png",
    mobile: "/delete-mobile.png",
    desktopBox: box(65.2, 70.9, 6.3, 8.7),
    mobileBox: box(20.4, 65.2, 8.7, 6.3),
    round: true,
  },
  {
    id: "prev",
    label: "previous photo",
    desktop: "/next_1.png",
    mobile: "/next_1-mobile.png",
    desktopBox: box(65, 45.1, 9.3, 25.6),
    mobileBox: box(29.3, 65, 25.6, 9.3),
    desktopClip: "inset(0 26.15% 0 0)",
    mobileClip: "inset(0 0 26.15% 0)",
  },
  {
    id: "next",
    label: "next photo",
    desktop: "/next_2.png",
    mobile: "/next_2-mobile.png",
    desktopBox: box(73.8, 45.1, 9.1, 25.6),
    mobileBox: box(29.3, 73.8, 25.6, 9.1),
    desktopClip: "inset(0 0 0 74.3%)",
    mobileClip: "inset(74.3% 0 0 0)",
  },
];

const buttonClass = (round?: boolean) =>
  `peer absolute z-10 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 ${
    round ? "rounded-full" : "rounded-lg"
  }`;

const artClass =
  "pointer-events-none absolute inset-0 h-full w-full select-none";
// art for buttons whose art is always showing (fades when hidden)
const overlayClass = `${artClass} will-change-[filter,opacity] transition-opacity duration-110`;
// hover/press glow, on a wrapper around that art rather than the art itself:
// the hint pulse animates the art's filter, and an animation would override a
// filter set on the same element, so hovering mid-hint would show nothing.
// on separate elements the two stack instead.
const glowWrapClass =
  "pointer-events-none absolute inset-0 will-change-[filter] transition-[filter] duration-110 peer-hover:brightness-[1.15] peer-hover:saturate-[1.15]";

function Hotspot({
  part,
  variant,
  hidden,
  pressed,
  hint,
  onClick,
  onPress,
}: {
  part: Part;
  variant: "desktop" | "mobile";
  hidden?: boolean;
  pressed?: boolean;
  // pulse the highlight to show this is clickable (stops while the camera is hovered;
  // restarts on its normal schedule once the pointer leaves)
  hint?: boolean;
  onClick?: () => void;
  // told when a pointer pushes the button down (true) and lets go (false)
  onPress?: (down: boolean) => void;
}) {
  const [w, h] = variant === "desktop" ? [2360, 1640] : [1640, 2360];
  const style = variant === "desktop" ? part.desktopBox : part.mobileBox;
  // held down by a finger or mouse: lights the art like hover does. phones
  // have no hover, so this is their only feedback; a quick tap keeps it lit
  // a moment after letting go so it's actually visible. tracked in state, not
  // CSS :active, which iOS Safari doesn't apply reliably to taps.
  const [down, setDown] = useState(false);
  const press = (isDown: boolean) => {
    if (isDown) {
      setDown(true);
      playClick();
    }
    else setTimeout(() => setDown(false), 150);
    onPress?.(isDown);
  };
  const pointer = {
    onPointerDown: () => press(true),
    onPointerUp: () => press(false),
    onPointerLeave: () => press(false),
    onPointerCancel: () => press(false),
  };
  // each button + its art lives in its own layer so `peer-hover` only lights
  // up that button's art, not every overlay after it
  return (
    <div className="pointer-events-none absolute inset-0">
      {part.href ? (
        <Link
          href={part.href}
          aria-label={part.label}
          {...pointer}
          className={`pointer-events-auto ${buttonClass(part.round)}`}
          style={style}
        />
      ) : (
        <button
          type="button"
          aria-label={part.label}
          aria-pressed={pressed}
          onClick={onClick}
          {...pointer}
          className={`pointer-events-auto ${buttonClass(part.round)}`}
          style={style}
        />
      )}
      {part.coverBase && (
        <div
          aria-hidden
          className={`absolute inset-0 bg-background ${hidden ? "opacity-0" : "opacity-100"}`}
          style={{
            clipPath:
              variant === "desktop" ? part.desktopClip : part.mobileClip,
            // only over the camera itself, so the pattern behind it stays put
            maskImage: `url(${variant === "desktop" ? "/camera.png" : "/camera-mobile.png"})`,
            maskSize: "100% 100%",
          }}
        />
      )}
      {/* pushed-in art (with a background patch under it) swaps instantly and
          skips the hover glow: it only shows while pressed, so the glow would
          just make the pressed button look lighter, and a fade would flash
          the bare patch over the button */}
      <div
        className={
          part.coverBase
            ? "pointer-events-none absolute inset-0"
            : `${glowWrapClass} ${down ? "brightness-[1.15] saturate-[1.15]" : ""}`
        }
      >
        <Image
          src={variant === "desktop" ? part.desktop : part.mobile}
          alt=""
          aria-hidden
          width={w}
          height={h}
          loading="eager"
          unoptimized
          className={`${part.coverBase ? artClass : overlayClass} ${
            hidden ? "opacity-0" : "opacity-100"
          } ${
            hint && !hidden && !part.coverBase
              ? "animate-hint group-hover/cam:animate-none"
              : ""
          }`}
          style={{
            clipPath:
              variant === "desktop" ? part.desktopClip : part.mobileClip,
          }}
        />
      </div>
      {/* art hidden, so nothing to brighten: pulse a soft glow over the
          button drawn in the base instead */}
      {hint && hidden && !down && part.glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute animate-hint-fade rounded-full group-hover/cam:animate-none group-hover/cam:opacity-0"
          style={{
            ...part.glow[variant],
            background:
              "radial-gradient(closest-side, rgba(255,255,255,0.5) 40%, rgba(255,255,255,0))",
          }}
        />
      )}
    </div>
  );
}

// where the keychain's ring threads through the camera's strap lug
const KEYCHAIN_PIVOT = { desktop: "86.4% 16.8%", mobile: "83.2% 86.4%" };
// where hovering starts the bouncy swing
const KEYCHAIN_HOVER = {
  desktop: box(79.8, 15.5, 19.4, 80.1),
  mobile: box(4.3, 79.8, 80.1, 19.4),
};

// keychain: just art for now, not a button. Idle sway on the wrapper, hover
// swing on the image, so the two add up instead of jumping between each other.
function Keychain({ variant }: { variant: "desktop" | "mobile" }) {
  const desktop = variant === "desktop";
  const [swinging, setSwinging] = useState(false);
  const origin = { transformOrigin: KEYCHAIN_PIVOT[variant] };

  return (
    <>
      {/* rendered before the buttons, so the d-pad stays clickable where the
          hover area overlaps it on mobile */}
      <div
        aria-hidden
        className="absolute"
        style={KEYCHAIN_HOVER[variant]}
        onMouseEnter={() => setSwinging(true)}
      />
      <div
        className="pointer-events-none absolute inset-0 motion-safe:animate-key-idle"
        style={origin}
      >
        <Image
          src={desktop ? "/keychain.png" : "/keychain-mobile.png"}
          alt=""
          aria-hidden
          width={desktop ? 2360 : 1640}
          height={desktop ? 1640 : 2360}
          loading="eager"
          unoptimized
          // the swing plays to the end even if the mouse leaves, then resets
          // so the next hover swings again
          onAnimationEnd={() => setSwinging(false)}
          className={`h-full w-full select-none ${
            swinging ? "motion-safe:animate-key-swing" : ""
          }`}
          style={origin}
        />
      </div>
      {/* bit of the strap lug drawn over the ring so it looks threaded
          through the camera; stays still while the keychain swings */}
      <Image
        src={desktop ? "/keychain_loop.png" : "/keychain_loop-mobile.png"}
        alt=""
        aria-hidden
        width={desktop ? 2360 : 1640}
        height={desktop ? 1640 : 2360}
        loading="eager"
        unoptimized
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      />
    </>
  );
}

const screenSizes = (variant: "desktop" | "mobile") =>
  variant === "desktop"
    ? "(min-width: 1921px) 810px, (min-width: 768px) 640px, 0px"
    : "(max-width: 767px) 200px, 0px";

// the camera's screen: black when switched off, the current photo when on,
// or a message once every photo has been deleted.
// changing photos crossfades: the old photo stays underneath until the new
// one has loaded, then the new one fades (and settles) in on top of it.
function Screen({
  variant,
  on,
  photo,
  label,
  neighbors,
}: {
  variant: "desktop" | "mobile";
  on: boolean;
  photo: Photo | null;
  label: string;
  neighbors: Photo[];
}) {
  // the photo sitting fully faded in underneath the incoming one
  const [settled, setSettled] = useState<Photo | null>(null);
  // src of the incoming photo once it has loaded and can fade in
  const [loaded, setLoaded] = useState<string | null>(null);
  // the photo on top last render, to notice when it changes
  const [shown, setShown] = useState<Photo | null>(photo);
  // switched mid-fade (flipping quickly): show the new photo straight away
  // instead of starting another fade
  const [instant, setInstant] = useState(false);
  if ((photo?.src.src ?? null) !== (shown?.src.src ?? null)) {
    // whatever was on top (even half faded in) goes underneath, so a quick
    // flip never uncovers an older photo from a few presses back
    if (shown && loaded === shown.src.src) {
      setInstant(settled?.src.src !== shown.src.src);
      setSettled(shown);
    } else {
      setInstant(false);
    }
    setShown(photo);
  }
  // only while a new photo is fading in. once every photo is deleted there's
  // nothing to fade to, so the last one mustn't linger over the empty message
  const under =
    on && photo && settled && settled.src.src !== photo.src.src
      ? settled
      : null;
  const visible = loaded === photo?.src.src;

  return (
    <div
      className="screen @container absolute overflow-hidden bg-black"
      style={SCREEN[variant]}
    >
      {under && (
        <Image
          key={`under-${under.src.src}`}
          src={under.src}
          alt=""
          aria-hidden
          fill
          sizes={screenSizes(variant)}
          className="screen-photo object-cover"
        />
      )}
      {on && photo && (
        <Image
          key={photo.src.src}
          src={photo.src}
          alt={photo.caption || label}
          fill
          sizes={screenSizes(variant)}
          onLoad={() => {
            setLoaded(photo.src.src);
            if (instant) setSettled(photo);
          }}
          onTransitionEnd={() => setSettled(photo)}
          className={`screen-photo object-cover ${
            instant
              ? visible
                ? "opacity-100"
                : "opacity-0"
              : `transition-[opacity,scale] duration-400 ease-out ${
                  visible ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
                }`
          }`}
        />
      )}
      {on && !photo && (
        <p className="screen-empty font-pretty flex h-full items-center justify-center px-[8cqw] text-center text-[9cqw] text-white">
          no pictures to display!
        </p>
      )}
      {/* the photos either side, loaded ahead of time so flipping to them
          fades straight in instead of waiting on the download */}
      {on &&
        neighbors.map((n) => (
          <Image
            key={`next-${n.src.src}`}
            src={n.src}
            alt=""
            aria-hidden
            fill
            loading="eager"
            sizes={screenSizes(variant)}
            className="pointer-events-none object-cover opacity-0"
          />
        ))}
    </div>
  );
}

// one-line caption for the photo on screen. desktop: tucked into the empty
// strip just under the camera body (which ends at 87.5% of the drawing),
// centered on the body so it clears the keychain. mobile: right under the
// drawing, since the keychain fills the space below the body there.
function Caption({
  variant,
  photo,
}: {
  variant: "desktop" | "mobile";
  photo: Photo | null;
}) {
  const { caption, color } = photo ?? { caption: "", color: "" };
  return (
    <p
      className={`caption font-pretty min-h-[1.5em] truncate text-center ${
        color ? "" : "text-foreground/70"
      } ${variant === "desktop" ? "absolute top-[89%] left-[2%] w-[85%] text-[max(1.25rem,2.23cqw)]" : "mt-4 w-full text-xl"}`}
      style={color ? { color } : undefined}
    >
      {caption}
    </p>
  );
}

// the desktop camera grows to fill the height left between the header and the
// footer (together about 21rem), between 56rem and 100rem wide
const DESKTOP_WIDTH = `clamp(56rem, (100svh - 21rem) * ${2360 / 1640}, 100rem)`;

type CameraState = {
  on: boolean;
  photo: Photo | null;
  label: string;
  neighbors: Photo[];
  togglePower: () => void;
  flash: () => void;
  step: (dir: 1 | -1) => void;
  remove: () => void;
  expand: () => void;
  // false during the first few hint glows, which play even while hovered
  hoverPausesHints: boolean;
};

function Camera({
  variant,
  hoverPausesHints,
  on,
  photo,
  label,
  neighbors,
  togglePower,
  flash,
  step,
  remove,
  expand,
}: CameraState & { variant: "desktop" | "mobile" }) {
  const desktop = variant === "desktop";
  const actions: Record<string, (() => void) | undefined> = {
    prev: () => step(-1),
    next: () => step(1),
    delete: remove,
  };
  // what's on screen (only while the camera is on)
  const shown = on ? photo : null;
  return (
    <div
      className={
        desktop
          ? "@container hidden w-full max-w-(--camera-width) md:block"
          : "block w-full max-w-md md:hidden"
      }
      style={
        desktop
          ? ({ "--camera-width": DESKTOP_WIDTH } as CSSProperties)
          : undefined
      }
    >
      {/* group/cam: hovering anywhere on the camera pauses the button hints.
          it's left off until the first few hints have played, so those play
          even under the mouse. (adding it later doesn't restart the hints,
          so they stay on schedule.)
          the drawing's box: every overlay and hotspot is positioned in % of
          this, so nothing else may change its height */}
      <div className={`${hoverPausesHints ? "group/cam" : ""} relative`}>
        {/* behind the camera art, showing through its screen hole */}
        {/* remounting on power-up fades the photo in from black */}
        <Screen
          key={on ? "on" : "off"}
          variant={variant}
          on={on}
          photo={photo}
          label={label}
          neighbors={neighbors}
        />
        <Image
          src={desktop ? "/camera.png" : "/camera-mobile.png"}
          alt="emi's hand drawn digicam"
          width={desktop ? 2360 : 1640}
          height={desktop ? 1640 : 2360}
          loading="eager"
          fetchPriority={desktop ? "high" : undefined}
          unoptimized
          className="relative h-auto w-full transform-gpu"
        />
        {/* clicking/tapping the screen opens the photo fullscreen */}
        {shown && (
          <button
            type="button"
            aria-label="view photo fullscreen"
            onClick={expand}
            className="absolute z-10 cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
            style={SCREEN[variant]}
          />
        )}
        <Keychain variant={variant} />
        {BUTTONS.map((part) => (
          <Hotspot
            key={part.id}
            part={part}
            variant={variant}
            hint={on}
            onClick={actions[part.id]}
          />
        ))}
        {/* switch art: green overlay = on; hiding it shows the pink "off"
            switch drawn underneath */}
        <Hotspot
          part={SWITCH}
          variant={variant}
          hidden={!on}
          pressed={on}
          hint
          onClick={togglePower}
        />
        <FlashButton variant={variant} flash={flash} hint={on} />
        {desktop && <Caption variant={variant} photo={shown} />}
      </div>
      {!desktop && <Caption variant={variant} photo={shown} />}
    </div>
  );
}

// the flash button: shows the pushed-in art while held (or briefly on a
// keyboard press), and fires the flash on click
function FlashButton({
  variant,
  flash,
  hint,
}: {
  variant: "desktop" | "mobile";
  flash: () => void;
  hint: boolean;
}) {
  const [held, setHeld] = useState(false);
  const [tapped, setTapped] = useState(false);
  return (
    <Hotspot
      part={FLASH}
      variant={variant}
      hidden={!held && !tapped}
      hint={hint}
      onPress={setHeld}
      onClick={() => {
        setTapped(true);
        setTimeout(() => setTapped(false), 150);
        flash();
      }}
    />
  );
}

// the camera flash: the page background snaps to white, then fades back to
// its color (pink, tinted by the photo on screen) over a second. it animates the --background variable itself, so
// everything painted with it (the page, the flash button's patch) flashes
// together. pressing again mid-flash starts it over.
function flashBackground() {
  const root = document.documentElement;
  root.getAnimations().forEach((a) => {
    if (a.id === "camera-flash") a.cancel();
  });
  root.animate([{ "--background": "#fff", offset: 0 }], {
    id: "camera-flash",
    duration: 1000,
    easing: "ease-out",
  });
}

// the first 3 hint glows play even while the camera is hovered. matches the
// hint timing in globals.css: 2s delay, a glow every 6s, each ~1.2s long, so
// the 3rd glow ends at 2 + 6 + 6 + 1.2 = 15.2s after load.
const FORCED_HINTS_MS = 2000 + 2 * 6000 + 1200;

// how strongly the photo's color tints the page background (0–100)
const TINT_PERCENT = 14;

export function Digicam() {
  const [hoverPausesHints, setHoverPausesHints] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    let left = false;
    // the hints wait for the loading screen (globals.css), so this does too
    loadingDone.then(() => {
      if (!left) t = setTimeout(() => setHoverPausesHints(true), FORCED_HINTS_MS);
    });
    return () => {
      left = true;
      clearTimeout(t);
    };
  }, []);
  const [on, setOn] = useState(true);
  // deleting only hides a photo for this visit; a reload brings them all back
  const [photos, setPhotos] = useState(PHOTOS);
  const [index, setIndex] = useState(0);
  // the screen tapped open into the full-photo view (mobile)
  const [viewing, setViewing] = useState(false);

  // which way the last photo change went, so the pattern behind slides to match
  const [direction, setDirection] = useState<Direction>(0);

  const photo = photos[index] ?? null;
  // the photos either side of the one on screen
  const neighbors = useMemo(
    () =>
      [
        ...new Set([
          photos[(index + 1) % photos.length],
          photos[(index - 1 + photos.length) % photos.length],
        ]),
      ].filter((n) => n && n !== photos[index]),
    [photos, index],
  );

  // the page background picks up a hint of the photo's caption color, and
  // goes back to plain pink when the camera is off or this page is left
  const tint = on ? photo?.color : "";
  useEffect(() => {
    const root = document.documentElement.style;
    if (tint) {
      root.setProperty(
        "--background",
        `color-mix(in oklab, #ffebfa ${100 - TINT_PERCENT}%, ${tint})`,
      );
    } else {
      root.removeProperty("--background");
    }
  }, [tint]);
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty("--background");
    },
    [],
  );

  const camera: CameraState = {
    hoverPausesHints,
    on,
    photo,
    label: `photo ${index + 1} of ${photos.length}`,
    neighbors,
    togglePower: () => {
      playPower(!on);
      setDirection(0);
      setOn((o) => !o);
    },
    // only fires while the camera is on, like the other buttons
    flash: () => {
      if (!on) return;
      flashBackground();
      playShutter();
    },
    // wraps around at both ends; the buttons do nothing while it's off
    step: (dir) => {
      if (!on || photos.length === 0) return;
      setDirection(dir);
      setIndex((i) => (i + dir + photos.length) % photos.length);
    },
    // drops the photo on screen and shows the one after it (or the new
    // last one, if the last photo was deleted)
    remove: () => {
      if (!on || !photo) return;
      setDirection(1);
      setPhotos((list) => list.filter((p) => p !== photo));
      setIndex((i) => Math.max(0, Math.min(i, photos.length - 2)));
    },
    expand: () => {
      if (on && photo) setViewing(true);
    },
  };

  // flipping photos in the fullscreen view (wraps around at both ends)
  const viewPhoto = (i: number | null) => {
    if (i === null) return setViewing(false);
    setDirection(i === (index + 1) % photos.length ? 1 : -1);
    setIndex(i);
  };

  return (
    <>
      <PatternBackdrop
        photo={on ? photo : null}
        direction={direction}
        neighbors={neighbors}
      />
      <Camera variant="desktop" {...camera} />
      <Camera variant="mobile" {...camera} />
      {/* the gallery's full-photo view; flipping photos in it flips the
          camera too, so closing it lands on the photo you were looking at */}
      <Lightbox
        photos={photos}
        index={viewing ? index : null}
        setIndex={viewPhoto}
      />
    </>
  );
}
