import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="font-pretty mt-8 flex flex-col items-center gap-2 py-6 text-center text-lg text-foreground/50">
      {/* signature is white on transparent so invert to make it dark for the light bg */}
      <a
        href="https://emilytsai.dev"
        target="_blank"
        rel="noopener"
        aria-label="Emily Tsai's Portfolio"
        className="group rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
      >
        <Image
          src="/signature.png"
          alt="Emily Tsai signature"
          width={256}
          height={208}
          className="h-auto w-20 opacity-70 invert transition duration-200 ease-out group-hover:-translate-y-1 group-hover:opacity-100 motion-reduce:transition-none sm:w-24 md:w-28"
        />
      </a>
      <p>© 2026 Emily Tsai</p>
    </footer>
  );
}
