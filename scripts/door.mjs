// The ironwork of the garden doors, and the plate the key hangs on. The leaves are
// plain night blue (site.css). The painted ones are in archive/ideas/.
const INK = '#0c1114';

// ---- Ironwork ------------------------------------------------------------
// A slender forged strap: it thins as it goes, and opens like a bud.
export const hinge = () => {
  const d = 'M0 30H14V38C50 39 96 41 128 43C142 44 150 40 154 33C158 24 150 16 142 19C136 22 138 30 144 29C141 36 132 37 124 36C112 34 104 26 106 16C108 5 122 0 134 5C150 10 160 22 166 34C176 30 188 34 206 48C188 62 176 66 166 62C160 74 150 86 134 91C122 96 108 91 106 80C104 70 112 62 124 60C132 59 141 60 144 67C138 66 136 74 142 77C150 80 158 72 154 63C150 56 142 52 128 53C96 55 50 57 14 58V66H0Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 96"><path d="${d}" fill="#b58a45" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M16 48H150M172 48H192" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><g fill="${INK}"><circle cx="7" cy="39" r="2.4"/><circle cx="7" cy="57" r="2.4"/></g></svg>`;
};

// The plain plate the key hangs on, cut like a carved window surround. Each
// door carries one half of it.
export function plate() {
  const shape = (k) => { const X = (x) => Math.round((150 + (x - 150) * (1 - k / 150)) * 10) / 10, Y = (y) => Math.round((250 + (y - 250) * (1 - k / 250)) * 10) / 10, half = (f) => [[[146, 46], [116, 58], [88, 66]], [[40, 80], [12, 112], [12, 164]], [[12, 200], [30, 212], [30, 250]], [[30, 288], [12, 300], [12, 336]], [[12, 388], [40, 420], [88, 434]], [[116, 442], [146, 454], [150, 494]]].map((c) => 'C' + c.map(([x, y]) => `${X(f ? 300 - x : x)} ${Y(f ? 500 - y : y)}`).join(' ')).join(''); return `M${X(150)} ${Y(6)}${half(false)}${half(true)}Z`; };
  const dots = [[62, 110], [238, 110], [62, 390], [238, 390]].map(([x, y]) => `<path d="M${x} ${y - 9}L${x + 7} ${y}L${x} ${y + 9}L${x - 7} ${y}Z" fill="#b98a3c"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><path d="${shape(0)}" fill="#6f2219" stroke="#0c1114" stroke-width="4"/><path d="${shape(9)}" fill="#e9dfc9" stroke="#0c1114" stroke-width="2"/><path d="${shape(14)}" fill="#101c2b" stroke="#1b181b" stroke-width="2"/>${dots}</svg>`;
}
