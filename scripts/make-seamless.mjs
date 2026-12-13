// makes the versions of the plaid art that repeat without a break
// (public/*-seamless.png) from the original drawings. run it again after
// changing plaid.png or plaid2.png:
//   node scripts/make-seamless.mjs
// the numbers are measured from the art (in px), so if the lines move, they
// need re-measuring.
import sharp from "sharp";

const file = (name) => `public/${name}.png`;

// cuts out one check, with thin lines running down the middle of all four
// edges, then mirrors it so every line and check meets its own reflection
async function plaid(name) {
  const [left, top, width, height] = [188, 124, 778, 688];
  const check = await sharp(file(name))
    .extract({ left, top, width, height })
    .toBuffer();
  const flopped = await sharp(check).flop().toBuffer();
  await sharp({
    create: {
      width: width * 2,
      height: height * 2,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: check, left: 0, top: 0 },
      { input: flopped, left: width, top: 0 },
      { input: await sharp(check).flip().toBuffer(), left: 0, top: height },
      { input: await sharp(flopped).flip().toBuffer(), left: width, top: height },
    ])
    .png()
    .toFile(file(`${name}-seamless`));
}

await plaid("plaid");
await plaid("plaid2");
