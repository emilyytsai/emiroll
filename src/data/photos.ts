// the photos shown on the digicam's screen, in order (files live in /public).
// they're imported rather than referenced by path so each one's URL carries a
// hash of the file: replace a photo (same name, new picture) and the site
// picks it up right away instead of serving a cached copy of the old one.
// to add a photo: drop it in /public, import it below, and add a line
// (files are numbered in the order they appear).
import type { StaticImageData } from "next/image";

import img1 from "../../public/1.jpg";
import img2 from "../../public/2.jpg";
import img3 from "../../public/3.jpg";
import img4 from "../../public/4.jpg";
import img5 from "../../public/5.jpg";
import img6 from "../../public/6.jpg";
import img7 from "../../public/7.jpg";
import img8 from "../../public/8.jpg";
import img9 from "../../public/9.jpg";
import img10 from "../../public/10.jpg";
import img11 from "../../public/11.jpg";
import img12 from "../../public/12.jpg";
import img13 from "../../public/13.jpg";
import img14 from "../../public/14.jpg";
import img15 from "../../public/15.jpg";
import img16 from "../../public/16.jpg";
import img17 from "../../public/17.jpg";
import img18 from "../../public/18.jpg";
import img19 from "../../public/19.jpg";
import img20 from "../../public/20.jpg";
import img21 from "../../public/21.jpg";
import img22 from "../../public/22.jpg";
import img23 from "../../public/23.jpg";
import img24 from "../../public/24.jpg";
import img25 from "../../public/25.jpg";
import img26 from "../../public/26.jpg";
import img27 from "../../public/27.jpg";
import img28 from "../../public/28.jpg";
import img29 from "../../public/29.jpg";
import img30 from "../../public/30.jpg";
import img31 from "../../public/31.jpg";
import img32 from "../../public/32.jpg";
import img33 from "../../public/33.jpg";
import img34 from "../../public/34.jpg";
import img35 from "../../public/35.jpg";
import img36 from "../../public/36.jpg";
import img37 from "../../public/37.jpg";
import img38 from "../../public/38.jpg";
import img39 from "../../public/39.jpg";
import img40 from "../../public/40.jpg";
import img41 from "../../public/41.jpg";

// caption: one short line, or "" for none.
// color: any CSS color for that caption ("#e8a0bf", "hotpink", "rgb(...)"),
// or "" to use the default text color.
//
// optional, for the /gallery grid (leave out to let it pick from the photo):
// span: "big" | "wide" | "tall" | "standard" (card size)
// layout: "overlay" (caption on the photo) | "split" (caption block below)
// tag: small label shown with the caption, e.g. "nov 2026" or "friends"
// mobileNextTo: on phones only, move this card next to another photo's (e.g.
// img19); bigger screens keep the order of the list
// centered: give this card its own row and center it, a bit bigger than a
// standard card (for a photo that should sit alone at the bottom)
// mobileFull: on phones only, stretch this card across both columns
export type Photo = {
  src: StaticImageData;
  caption: string;
  color?: string;
  span?: "big" | "wide" | "tall" | "standard";
  layout?: "overlay" | "split";
  tag?: string;
  mobileNextTo?: StaticImageData;
  centered?: boolean;
  mobileFull?: boolean;
};

export const PHOTOS: Photo[] = [
  { src: img1, caption: "matcha & photobooth", color: "#729c79" },
  { src: img2, caption: "repping doordash :)", color: "#bb1c1c" },
  { src: img3, caption: "22nd bday dinner", color: "#91722f" },
  { src: img4, caption: "node buds family", color: "#f57a07" },
  { src: img5, caption: "sawdust festival", color: "#7a3b4a" },
  { src: img6, caption: "very performative", color: "#b5652b" },
  { src: img7, caption: "night hike", color: "#4a5578" },
  { src: img8, caption: "<3", color: "#008f9c" },
  { src: img9, caption: "mammoth w/ the bestie", color: "#556f9e" },
  { src: img10, caption: "pretty mammoth view", color: "#c46f93" },
  { src: img11, caption: "tabling for doordash <3", color: "#bd2424" },
  { src: img12, caption: "more performative", color: "#af2e60" },
  { src: img13, caption: "12/26/26" },
  { src: img14, caption: "golden gate at golden hour", color: "#d15b4b" },
  { src: img15, caption: "sunbeams" },
  { src: img16, caption: "🚶‍♀️" },
  { src: img17, caption: "last minute friendsgiving", color: "#424f6e" },
  { src: img18, caption: "=^._.^=", color: "#317572" },
  { src: img19, caption: "sea cliff sunset", color: "#e07b1a" },
  { src: img20, caption: "downtown san fran", color: "#a8741f" },
  { src: img21, caption: "the trio", color: "#5c7000" },
  { src: img22, caption: "blub blub", color: "#4338ca" },
  { src: img23, caption: "figbuild 2026!", color: "#2b45c9" },
  { src: img24, caption: "panchiko concert", color: "#242491", mobileNextTo: img20 },
  { src: img25, caption: "girl brunch", color: "#b5451f" },
  { src: img26, caption: "digicam selfie :)", color: "#c76574" },
  { src: img27, caption: "summer 2026", color: "#c9781f" },
  { src: img28, caption: "i love bees", color: "#9a6a2f" },
  { src: img29, caption: "my cat muffin", color: "#db8a4d" },
  { src: img30, caption: "trip to solvang", color: "#8d7411" },
  { src: img31, caption: "solvang dilly dally", color: "#a8741f" },
  { src: img32, caption: "dj mustard spring concert", color: "#555555" },
  { src: img33, caption: "halloween 2026", color: "#6b8fe3" },
  { src: img34, caption: "nature walk", color: "#23916b" },
  { src: img35, caption: "city view", color: "#5a5a52" },
  { src: img36, caption: ":P", color: "#7d2440" },
  { src: img37, caption: "more photobooth pics", color: "#6b2024" },
  { src: img38, caption: "pretty sky", color: "#5d7ba6" },
  { src: img39, caption: "photoception", color: "#2f7f86", mobileFull: true },
  { src: img40, caption: "yum", color: "#b3261e", span: "standard" },
  { src: img41, caption: "me as fern ^_^", color: "#813ecf", span: "standard", centered: true },
];
