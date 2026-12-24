// Carves Kristina's portrait into stone: the photo's own light and shade,
// reduced to five flat tones and an ink line. Only needed when the portrait
// changes. Run: node scripts/bust.mjs ../kris-a.png
import sharp from 'sharp';

const SRC = process.argv[2] || '../kris-a.png', W = 1560, H = 1280, K = 2, w = W * K, h = H * K;
const OUTLINE = 'M760 97C690 100 612 160 570 250C540 320 522 420 505 540C492 640 480 700 487 779C440 796 396 830 372 868C350 910 346 960 352 1010C362 1060 392 1110 446 1140C560 1180 670 1210 740 1279H985C1040 1210 1130 1186 1226 1136C1276 1100 1310 1030 1308 960C1302 880 1270 826 1228 806C1170 780 1100 752 1056 741L1014 724C1040 700 1066 668 1073 622C1060 540 1034 430 1008 330C984 220 930 150 868 118C830 100 794 95 760 97Z';
const HAIR = 'M760 97C690 100 612 160 570 250C540 320 522 420 505 540C492 640 480 700 487 779C540 800 620 822 712 806L724 740C716 690 690 660 668 620C630 545 618 470 630 380C642 310 690 262 742 240C800 226 880 244 930 290C960 318 972 345 976 372C984 330 1000 322 998 380C1003 420 998 460 978 490C974 560 962 620 930 690C950 722 980 728 1014 724C1040 700 1066 668 1073 622C1060 540 1034 430 1008 330C984 220 930 150 868 118C830 100 794 95 760 97Z';
const KNIT = 'M487 779C440 796 396 830 340 868V1280H1320V806H1228C1170 780 1100 752 1056 741C1030 860 960 1040 862 1176C780 1080 690 960 640 820C600 815 540 800 487 779Z';
const NECK = 'M700 690H945V745H1056C1030 860 960 1040 862 1176C780 1080 690 960 640 820L712 806Z';

const grey = async (blur) => (await sharp(SRC).removeAlpha().resize(W, H).greyscale().resize(w, h, { kernel: 'cubic' }).blur(blur).raw().toBuffer());
const mask = async (d, soft = 3) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}"/><path d="${d}" fill="#fff"/></svg>`)).greyscale().blur(soft).raw().toBuffer());

const [soft, fine, wide, broad, all, hair, knit, neck] = await Promise.all([grey(6.5), grey(2.2), grey(4.6), grey(70), mask(OUTLINE, 0.8), mask(HAIR), mask(KNIT), mask(NECK)]);
const TONES = [['#4d4a4b', 0], ['#76706a', 0.25], ['#a0978a', 0.43], ['#c6bca5', 0.61], ['#e4d9be', 0.77]].map(([c, at]) => [[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), at]);
const INK = [0x1d, 0x19, 0x1c], out = Buffer.alloc(w * h * 4);
const clamp = (v) => Math.max(0, Math.min(1, v));
for (let i = 0; i < w * h; i++) {
  const v = soft[i] / 255, local = (soft[i] - broad[i]) / 255, H1 = hair[i] / 255, N1 = knit[i] / 255, C1 = neck[i] / 255;
  // Stone has one colour: lift the dark hair and calm the white knit so only form is left.
  const x = (i % w) / w, skin = clamp(0.5 + (v - 0.45) * 0.72 + local * 0.95 - C1 * 0.08), hairV = clamp(0.4 + local * 1.5 + (v - 0.2) * 0.75 + (x - 0.5) * 0.5), knitV = clamp(0.6 + local * 2 + (x - 0.55) * 0.35);
  let t = skin * (1 - H1) * (1 - N1) + hairV * H1 + knitV * N1 * (1 - H1);
  let tone = TONES[0][0];
  for (const [c, at] of TONES) if (t >= at) tone = c;
  // Ink where the picture turns sharply darker than its surroundings.
  const edge = (wide[i] - fine[i]) * (H1 > 0.5 ? 0.85 : N1 > 0.5 ? 0.85 : 1.55);
  const k = clamp((edge - 4.2) / 3.2);
  for (let c = 0; c < 3; c++) out[i * 4 + c] = tone[c] * (1 - k) + INK[c] * k;
  out[i * 4 + 3] = all[i];
}
const line = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><path d="${OUTLINE}" fill="none" stroke="#1d191c" stroke-width="6"/></svg>`);
const stone = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).median(9).composite([{ input: line }]).png().toBuffer();
await sharp(stone).extract({ left: 660, top: 170, width: 1980, height: 2390 }).resize(990).webp({ quality: 90 }).toFile('scripts/bust.webp');
