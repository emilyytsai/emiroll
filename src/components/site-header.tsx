import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavLink } from "@/components/nav-link";

export function SiteHeader() {
  return (
    // flex-wrap: on the narrowest phones (~320px) the nav link drops to its own row instead of
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-6 pt-6 pb-4 sm:gap-x-6 sm:pb-2">
      <Link href="/" aria-label="emiroll home" className="group shrink-0">
        {/* header-logo: where the loading screen's logo lands (loading-screen.tsx) */}
        <Logo
          artWidth={268}
          className="header-logo w-36 transition-transform duration-200 ease-out group-hover:-translate-y-1 motion-reduce:transition-none sm:w-48"
          starClassName="animate-star-spin group-hover:animate-star-spin-once motion-reduce:group-hover:animate-none"
          lensClassName="animate-lens-flicker group-hover:animate-lens-flicker-once motion-reduce:group-hover:animate-none"
        />
      </Link>
      <nav className="ml-auto">
        <NavLink />
      </nav>
    </header>
  );
}
