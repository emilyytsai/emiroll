// hand drawn patterns behind the digicam
import type { StaticImageData } from "next/image";

import asterisk from "../../public/asterisk.png";
import asterisk2 from "../../public/asterisk2.png";
import flowers from "../../public/flowers.png";
import flowers2 from "../../public/flowers2.png";
import hearts from "../../public/hearts.png";
import hearts2 from "../../public/hearts2.png";
import mountain from "../../public/mountain.png";
import mountain2 from "../../public/mountain2.png";
import mountain3 from "../../public/mountain3.png";
import mountain4 from "../../public/mountain4.png";
import plaid from "../../public/plaid-seamless.png";
import plaid2 from "../../public/plaid2-seamless.png";
import stars from "../../public/stars.png";
import stars2 from "../../public/stars2.png";

export type Pattern =
  // darker: which layer to make a little stronger (the "2" art)
  | { front: StaticImageData; back: StaticImageData; darker: "front" | "back" }
  // one big picture instead of a repeating pair, closest layer first
  | { scene: StaticImageData[] };

export const PATTERNS: Pattern[] = [
  { front: plaid, back: plaid2, darker: "back" },
  { front: stars2, back: stars, darker: "front" },
  { scene: [mountain, mountain2, mountain3, mountain4] },
  { front: hearts, back: hearts2, darker: "back" },
  { front: asterisk2, back: asterisk, darker: "front" },
  { front: flowers, back: flowers2, darker: "back" },
];
