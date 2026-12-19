// Original pixel art on a 48x48 grid. sprite(name) returns a canvas with
// draw(frame, mode): frame 0 is the resting pose, later frames animate it.
const INK = "#2b2630";

function sprite(name) {
  const c = document.createElement("canvas");
  c.width = c.height = 48;
  c.className = "sprite";
  c.setAttribute("aria-hidden", "true");
  const g = c.getContext("2d");
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // outlined block with a lighter left edge and darker bottom edge
  const box = (x, y, w, h, col, hi, lo) => {
    px(x, y - 1, w, h + 2, INK); px(x - 1, y, w + 2, h, INK);
    px(x, y, w, h, col);
    if (hi) px(x + 1, y + 1, 2, h - 3, hi);
    if (lo) px(x, y + h - 2, w, 2, lo);
  };
  const disc = (cx, cy, r, col) => {
    for (let y = -r; y <= r; y++) {
      const w = Math.round(Math.sqrt(r * r - y * y));
      px(cx - w, cy + y, w * 2 + 1, 1, col);
    }
  };
  const spark = (x, y) => { px(x, y - 2, 1, 5, "#e8b22f"); px(x - 2, y, 5, 1, "#e8b22f"); px(x, y, 1, 1, "#fff"); };

  const draw = {
    signpost(f) {
      const d = [0, 1, 0, -1][f % 4];
      box(22, 8, 4, 36, "#9a6b45", "#bd8d62");
      box(8 + d, 9, 27, 9, "#4f86d9", "#86b0ee", "#3968b3");
      px(35 + d, 10, 2, 7, "#4f86d9"); px(37 + d, 12, 2, 3, "#4f86d9");
      box(14 - d, 23, 27, 9, "#f2c14e", "#ffdf8a", "#cf9b2c");
      px(11 - d, 24, 2, 7, "#f2c14e"); px(9 - d, 26, 2, 3, "#f2c14e");
      px(13 + d, 13, 16, 2, "#fff"); px(19 - d, 27, 16, 2, INK);
      box(16, 43, 16, 2, "#6fb36f");
    },
    bottle(f) {
      box(20, 5 + (f % 4 === 1 ? 2 : 0), 8, 7, "#d9b35c", "#f3d993", "#b28c38");
      box(22, 14, 4, 4, "#e8e2d4");
      box(13, 20, 22, 23, "#2f7d5b", "#6fbf95", "#215c42");
      box(17, 26, 14, 11, "#f6efdc");
      px(20, 29, 8, 2, "#2f7d5b"); px(21, 33, 6, 1, INK);
      const s = f % 4;
      [[31, 9], [36, 6], [38, 12], [43, 4], [44, 10], [42, 15]].slice(0, s * 2)
        .forEach(([x, y]) => px(x, y, 2, 2, "#7ac06a"));
    },
    shoe(f) {
      const up = f % 2 ? -3 : 0;
      box(9, 17 + up, 13, 17, "#e9785a", "#ffab8f", "#c35a3f");
      box(22, 26 + up, 18, 8, "#e9785a", null, "#c35a3f");
      box(8, 36 + up, 34, 5, "#f4ede0", null, "#c9bfae");
      px(12, 20 + up, 8, 2, INK); px(21, 24 + up, 6, 2, "#fff"); px(24, 28 + up, 6, 2, "#fff");
      px(12, 27 + up, 7, 5, "#5aa9a0");
      if (up) { px(6, 44, 8, 1, "#c9bfae"); px(36, 44, 8, 1, "#c9bfae"); }
    },
    taco(f) {
      disc(24, 31, 18, INK); disc(24, 31, 17, "#efb64a");
      g.clearRect(0, 33, 48, 15);
      px(6, 32, 37, 2, INK);
      [[10, "#6fb34f"], [16, "#d9483b"], [22, "#6fb34f"], [28, "#f3d44c"], [34, "#d9483b"]]
        .forEach(([x, col], i) => box(x, 14 + (i % 2) * 2 + (i % 4 ? 0 : 5) - (f && (f + i) % 3 === 0 ? 4 : 0), 5, 4, col));
      disc(24, 33, 13, "#f8cf6e"); g.clearRect(0, 34, 48, 14); px(11, 32, 27, 2, "#d3982f");
    },
    pump(f) {
      box(11, 7, 20, 34, "#d9483b", "#f4857a", "#ac3229");
      box(15, 11, 12, 10, "#bfe3ef", "#e8f7fc");
      for (let i = 0; i < f % 4; i++) px(17 + i * 3, 15, 2, 4, "#2f7d5b");
      px(17, 25, 8, 2, "#fff");
      box(8, 42, 26, 3, "#7a7580");
      px(32, 15, 6, 2, INK); px(36, 17, 2, 17, INK); px(38, 32, 4, 2, INK); px(40, 18, 2, 15, INK);
      box(38, 13, 4, 6, "#f2c14e");
      if (f % 2) px(39, 8, 2, 3, "#e8b22f");
    },
    receipt(f) {
      box(10, 5, 23, 37, "#fdfaf2", null, "#e4ddcb");
      for (let x = 10; x < 33; x += 4) px(x, 43, 2, 2, INK);
      px(14, 10, 15, 2, INK);
      [16, 20, 24].forEach((y, i) => px(14, y, f ? Math.min(11, Math.max(0, ((f % 8) - i * 2) * 4)) : 11, 1, "#8d8793"));
      disc(20, 33, 4, "#5aa9a0"); px(18, 32, 1, 1, INK); px(22, 32, 1, 1, INK); px(19, 35, 3, 1, INK);
      const d = f % 2 * 2;
      for (let i = 0; i < 20; i++) px(26 + i - d, 36 - i, 5, 5, INK);
      for (let i = 0; i < 19; i++) px(28 + i - d, 36 - i, 2, 3, i > 15 ? "#ef8fa4" : "#f2c14e");
    },
    clipboard(f) {
      box(10, 8, 28, 36, "#b9855a", "#d5a97f", "#946540");
      box(13, 13, 22, 28, "#fdfaf2");
      box(18, 5, 12, 6, "#b9bec9", "#e3e6ec");
      box(16, 17, 7, 8, "#4f86d9");
      px(26, 18, 7, 2, INK); px(26, 22, 5, 1, "#8d8793");
      [29, 32, 35, 38].forEach((y, i) => { if (!f || f % 5 > i) px(16, y, 16, 1, "#8d8793"); });
    },
    mail(f) {
      const up = f ? Math.min(f, 3) * 3 : 0;
      if (up) { box(14, 14 - up, 20, 16, "#fff"); px(17, 17 - up, 14, 1, "#8d8793"); px(17, 20 - up, 10, 1, "#8d8793"); }
      box(6, 18, 36, 24, "#fdfaf2", null, "#ddd5c2");
      for (let i = 0; i < 18; i++) { px(6 + i, 18 + (i * .7 | 0), 2, 2, INK); px(40 - i, 18 + (i * .7 | 0), 2, 2, INK); }
      disc(24, 32, 5, INK); disc(24, 32, 4, "#d9483b"); px(22, 30, 2, 2, "#f4857a");
    },
    // the mascot. modes: idle, sleep, walk, charge
    robot(f, mode = "idle") {
      const low = mode === "sleep" ? 4 : mode === "walk" && f % 2 ? -1 : 0;
      px(23, 3 + low, 2, 6, INK); disc(24, 3 + low, 2, mode === "charge" && f % 2 ? "#6fb36f" : "#d9483b");
      box(13, 10 + low, 22, 15, "#8fc7c0", "#c0e6e1", "#6aa59e");
      const shut = mode === "sleep" || (mode === "idle" && f % 6 === 3);
      if (shut) { px(17, 17 + low, 5, 1, INK); px(27, 17 + low, 5, 1, INK); }
      else {
        box(17, 14 + low, 5, 5, "#fff"); box(27, 14 + low, 5, 5, "#fff");
        px(19, 16 + low, 2, 2, INK); px(29, 16 + low, 2, 2, INK);
      }
      px(20, 22 + low, 8, mode === "charge" ? 2 : 1, INK);
      box(16, 28 + low, 16, 12, "#f2c14e", "#ffdf8a", "#cf9b2c");
      disc(24, 34 + low, 3, INK); disc(24, 34 + low, 2, mode === "charge" && f % 2 ? "#6fb36f" : "#d9483b");
      box(8, 29 + low, 5, 8, "#8fc7c0"); box(36, 29 + low, 5, 8, "#8fc7c0");
      const step = mode === "walk" ? (f % 2 ? 2 : -2) : 0;
      if (mode !== "sleep") { box(16, 42 + Math.min(step, 0), 6, 4, "#6e6878"); box(27, 42 - Math.max(step, 0), 6, 4, "#6e6878"); }
      if (mode === "sleep") { const y = 12 - (f % 3) * 3; px(37, y, 5, 1, INK); px(39, y + 1, 1, 2, INK); px(37, y + 3, 5, 1, INK); }
    },
    charger(f) {
      box(12, 30, 24, 12, "#5aa9a0", "#9bd6cf", "#3f857d");
      box(19, 24, 10, 6, "#6e6878");
      px(22, 32, 4, 2, "#f2c14e"); px(21, 34, 4, 2, "#f2c14e"); px(23, 36, 3, 3, "#f2c14e");
      if (f % 2) { spark(14, 20); spark(34, 18); }
    },
  };

  c.draw = (frame = 0, mode) => {
    g.clearRect(0, 0, 48, 48);
    draw[name](frame, mode);
    if (frame && !["robot", "charger"].includes(name)) spark(frame % 2 ? 4 : 43, frame % 2 ? 8 : 40);
  };
  c.draw();
  return c;
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
}

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;

// plays a sprite until the returned function is called
function play(canvas, mode, ms = 220) {
  if (STILL) { canvas.draw(0, mode); return () => canvas.draw(); }
  let f = 0;
  const id = setInterval(() => canvas.draw(++f, mode), ms);
  canvas.draw(f, mode);
  return () => { clearInterval(id); canvas.draw(); };
}
