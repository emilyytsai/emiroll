import type { CSSProperties } from "react";
import Image from "next/image";
import logo from "../../public/header.png";

// invert-[.91] turns the white art into the site's dark text color (#171717).
const LOGO =
  "pointer-events-none absolute top-[calc(-400/184*100%)] left-[calc(-155/698*100%)] h-auto w-[calc(966/698*100%)] max-w-none invert-[.91]";
// the star on the "i"
const STAR_OUTLINE =
  "47.1% 0, 47.1% 46.79%, 49.69% 46.79%, 51.04% 47.41%, 53% 46.38%, 54.04% 45.13%, 54.04% 0";
const STAR_CENTER = "50.38% 44.33%";
// the star in the camera lens/flicker
const LENS_RADIUS = "2.6%";
const LENS_CENTER = "66.86% 54.07%";

// the emiroll logo, in three layers so its stars can move. used by the header
// and the loading screen, which each bring their own animations. every layer is
// the same image cut differently, so they all show up at the same moment.
export function Logo({
  artWidth,
  className = "",
  starClassName = "",
  lensClassName = "",
}: {
  // width the art is drawn at in px (it has empty space around the logo, so
  // this is about 1.4x the logo's own width)
  artWidth: number;
  className?: string;
  starClassName?: string;
  lensClassName?: string;
}) {
  const layer = (layerClass: string, style: CSSProperties) => (
    <Image
      src={logo}
      alt=""
      width={artWidth}
      height={artWidth}
      loading="eager"
      className={`${LOGO} ${layerClass}`}
      style={style}
    />
  );
  return (
    <span className={`relative block aspect-[698/184] ${className}`}>
      {/* the logo without its stars: the "i" star is clipped off and the lens star masked out */}
      {layer("", {
        clipPath: `polygon(0 0, ${STAR_OUTLINE}, 100% 0, 100% 100%, 0 100%)`,
        maskImage: `radial-gradient(${LENS_RADIUS} ${LENS_RADIUS} at ${LENS_CENTER}, transparent 99%, black)`,
      })}
      {/* the star on the "i", which spins */}
      {layer(`${starClassName} motion-reduce:animate-none`, {
        clipPath: `polygon(${STAR_OUTLINE})`,
        transformOrigin: STAR_CENTER,
      })}
      {/* the star in the camera lens, which flickers */}
      {layer(`${lensClassName} motion-reduce:animate-none`, {
        clipPath: `circle(${LENS_RADIUS} at ${LENS_CENTER})`,
      })}
    </span>
  );
}
