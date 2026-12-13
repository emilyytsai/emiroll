import type { CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { NavLink } from "@/components/nav-link";
import logo from "../../public/header.png";
import logoFlicker from "../../public/header-flicker.png";

// invert-[.91] turns the white art into the site's dark text color (#171717).
const LOGO =
  "pointer-events-none absolute top-[calc(-400/184*100%)] left-[calc(-155/698*100%)] h-auto w-[calc(966/698*100%)] max-w-none invert-[.91]";
// the star on the "i"
const STAR_OUTLINE =
  "47.1% 0, 47.1% 46.79%, 49.69% 46.79%, 51.04% 47.41%, 53% 46.38%, 54.04% 45.13%, 54.04% 0";
const STAR_CENTER = "50.38% 44.33%";
// the star in the camera lens/flicker
const LENS_RADIUS = "2.6%";
const LENS_CENTER = "67.4% 54.98%";

function LogoLayer({
  src,
  className = "",
  style,
}: {
  src: StaticImageData;
  className?: string;
  style: CSSProperties;
}) {
  return (
    <Image
      src={src}
      alt=""
      width={268}
      height={268}
      loading="eager"
      className={`${LOGO} ${className}`}
      style={style}
    />
  );
}

export function SiteHeader() {
  return (
    // flex-wrap: on the narrowest phones (~320px) the nav link drops to its own row instead of
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-6 pt-6 pb-4 sm:gap-x-6 sm:pb-2">
      <Link href="/" aria-label="emiroll home" className="group shrink-0">

        <span className="relative block aspect-[698/184] w-36 transition-transform duration-200 ease-out group-hover:-translate-y-1 motion-reduce:transition-none sm:w-48">
          {/* the logo without its stars: the flicker art has an empty lens, and the "i" star is cut out */}
          <LogoLayer
            src={logoFlicker}
            style={{ clipPath: `polygon(0 0, ${STAR_OUTLINE}, 100% 0, 100% 100%, 0 100%)` }}
          />
          {/* the star on the "i", which spins */}
          <LogoLayer
            src={logo}
            className="animate-star-spin group-hover:animate-star-spin-once motion-reduce:animate-none motion-reduce:group-hover:animate-none"
            style={{ clipPath: `polygon(${STAR_OUTLINE})`, transformOrigin: STAR_CENTER }}
          />
          {/* the star in the camera lens, which flickers */}
          <LogoLayer
            src={logo}
            className="animate-lens-flicker group-hover:animate-lens-flicker-once motion-reduce:animate-none motion-reduce:group-hover:animate-none"
            style={{ clipPath: `circle(${LENS_RADIUS} at ${LENS_CENTER})` }}
          />
        </span>
      </Link>
      <nav className="ml-auto">
        <NavLink />
      </nav>
    </header>
  );
}
