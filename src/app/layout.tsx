import type { Metadata } from "next";
import localFont from "next/font/local";
import { LoadingScreen } from "@/components/loading-screen";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const prettyNotes = localFont({
  src: "./fonts/PrettyNotes-Regular.otf",
  variable: "--font-pretty-notes",
  display: "swap",
  // skip the automatic Arial fallback, so missing characters use Playpen Sans
  adjustFontFallback: false,
});

// for the numbers and symbols Pretty Notes doesn't have
const playpenSans = localFont({
  src: "./fonts/PlaypenSans-SemiBold.woff2",
  // shrinks it to sit with the Pretty Notes letters
  declarations: [{ prop: "size-adjust", value: "65%" }],
  variable: "--font-playpen-sans",
  display: "swap",
});

// also used for link previews, along with opengraph-image.png in this folder
export const metadata: Metadata = {
  title: "emiroll ★ emi's camera roll",
  description: "an interactive, digicam-inspired camera roll with some of emi's favorite memories",
  openGraph: { siteName: "emiroll", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${prettyNotes.variable} ${playpenSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LoadingScreen />
        {/* the loading screen needs JavaScript to go away */}
        <noscript>
          <style>{`.loading-screen { display: none } .header-logo { visibility: visible !important }`}</style>
        </noscript>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
