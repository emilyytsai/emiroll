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

// caption: one short line, or "" for none.
// color: any CSS color for that caption ("#e8a0bf", "hotpink", "rgb(...)"),
// or "" to use the default text color.
//
// optional, for the /gallery grid (leave out to let it pick from the photo):
// span: "big" | "wide" | "tall" | "standard" (card size)
// layout: "overlay" (caption on the photo) | "split" (caption block below)
// tag: small label shown with the caption, e.g. "nov 2026" or "friends"
export type Photo = {
  src: StaticImageData;
  caption: string;
  color?: string;
  span?: "big" | "wide" | "tall" | "standard";
  layout?: "overlay" | "split";
  tag?: string;
};

export const PHOTOS: Photo[] = [
  { src: img1, caption: "matcha & photobooth", color: "#729c79" },
  { src: img2, caption: "repping doordash :)", color: "#bb1c1c" },
  { src: img3, caption: "22nd bday dinner", color: "#91722f" },
  { src: img4, caption: "node buds family @ the beach", color: "#f57a07" },
  { src: img5, caption: "sawdust festival", color: "#7a3b4a" },
  { src: img6, caption: "very performative", color: "#b5652b" },
  { src: img7, caption: "mirror pic w/ friends ^_^", color: "#008f9c" },
  { src: img8, caption: "mammoth w/ the bestie", color: "#556f9e" },
  { src: img9, caption: "pretty mammoth view", color: "#c46f93" },
  { src: img10, caption: "tabling for doordash <3", color: "#bd2424" },
  { src: img11, caption: "my game dev team :D", color: "#633b31" },
  { src: img12, caption: "golden gate at golden hour", color: "#d15b4b" },
  { src: img13, caption: "vgdc demo day fall 2026", color: "#b8683a" },
  { src: img14, caption: "last minute friendsgiving", color: "#424f6e" },
  { src: img15, caption: "=^._.^=", color: "#317572" },
  { src: img16, caption: "sea cliff sunset", color: "#e07b1a" },
  { src: img17, caption: "the trio", color: "#5c7000" },
  { src: img18, caption: "figbuild 2026!", color: "#2b45c9" },
  { src: img19, caption: "panchiko concert", color: "#242491" },
  { src: img20, caption: "digicam selfie :)", color: "#c76574" },
  { src: img21, caption: "trip to solvang", color: "#8d7411" },
  { src: img22, caption: "solvang dilly dally", color: "#a8741f" },
  { src: img23, caption: "dj mustard spring concert", color: "#555555" },
  { src: img24, caption: "halloween party 2026", color: "#6b8fe3" },
  { src: img25, caption: "nature walk", color: "#23916b" },
  { src: img26, caption: "my cat muffin", color: "#db8a4d" },
  { src: img27, caption: "i love vgdc!", color: "#3c4aa3" },
  { src: img28, caption: "more photobooth pics", color: "#6b2024" },
  { src: img29, caption: "me as fern :P", color: "#813ecf", span: "big" },
];
