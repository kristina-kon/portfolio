// Cuts the four watercolour roundels Ramiro supplied (drawings/roundels.webp)
// off their paper, so they stand on white and on dark grounds alike.
const SIZE = 612, PLACE = { bridge: [105, 101], globe: [757, 126], works: [142, 758], hybrid: [780, 774] };
export const roundels = Object.keys(PLACE);

export async function roundel(sharp, name) {
  const [left, top] = PLACE[name], N = 720;
  const px = await sharp('drawings/roundels.webp').extract({ left, top, width: SIZE, height: SIZE }).removeAlpha().resize(N, N, { kernel: 'lanczos3' }).raw().toBuffer();
  const out = Buffer.alloc(N * N * 4), PAPER = [240, 241, 238];
  for (let i = 0; i < N * N; i++) {
    const c = [0, 1, 2].map((k) => Math.min(1, px[i * 3 + k] / PAPER[k]));
    const t = Math.min(1, Math.max(0, (1 - Math.min(...c) - 0.03) / 0.09)), a = t * t * (3 - 2 * t);
    for (let k = 0; k < 3; k++) out[i * 4 + k] = a ? Math.max(0, Math.min(255, ((c[k] - (1 - a)) / a) * 255)) : 255;
    out[i * 4 + 3] = a * 255;
  }
  return sharp(out, { raw: { width: N, height: N, channels: 4 } });
}
