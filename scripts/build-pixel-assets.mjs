// Draws the presenter sprite sheet and pixel art backgrounds into public/pixel.
// Run with: npm run pixel:assets
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "../public/pixel");

const hex = (color) => [
  parseInt(color.slice(1, 3), 16),
  parseInt(color.slice(3, 5), 16),
  parseInt(color.slice(5, 7), 16),
  255,
];

class Canvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  px(x, y, color) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.data.set(hex(color), (y * this.width + x) * 4);
  }

  rect(x, y, w, h, color) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) this.px(i, j, color);
    }
  }

  disc(cx, cy, r, color, clipBottom = Infinity) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r && cy + j <= clipBottom) {
          this.px(cx + i, cy + j, color);
        }
      }
    }
  }

  filled(x, y) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return false;
    return this.data[(y * this.width + x) * 4 + 3] > 0;
  }

  // Stacked colour bands with a checker dither on each boundary.
  sky(colors, height) {
    const band = Math.ceil(height / colors.length);
    colors.forEach((color, index) => {
      this.rect(0, index * band, this.width, band, color);
      if (index === 0) return;
      for (let y = 0; y < 6; y++) {
        for (let x = (y % 2) * 2; x < this.width; x += 4 - y % 2) {
          this.px(x, index * band - y - 1, color);
        }
      }
    });
  }

  ground(top, base, shade) {
    this.rect(0, top, this.width, this.height - top, base);
    for (let y = top + 3; y < this.height; y += 7) {
      for (let x = (y * 5) % 11; x < this.width; x += 13) {
        this.rect(x, y, 4, 1, shade);
      }
    }
  }

  tree(cx, base, size) {
    this.rect(cx - 3, base - size, 6, size, "#5B3A21");
    const leaves = ["#1F6B38", "#2C8A45", "#46A85A"];
    [
      [0, -size, size / 2],
      [-size / 3, -size * 0.75, size / 3],
      [size / 3, -size * 0.75, size / 3],
    ].forEach(([dx, dy, r], index) =>
      this.disc(cx + Math.round(dx), base + Math.round(dy), Math.round(r), leaves[index % 3]),
    );
  }

}

const encodePng = (canvas) => {
  const { width, height, data } = canvas;
  const raw = new Uint8Array((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw.set(data.subarray(y * width * 4, (y + 1) * width * 4), row + 1);
  }

  const chunk = (type, body) => {
    const name = Buffer.from(type, "latin1");
    const length = Buffer.alloc(4);
    length.writeUInt32BE(body.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([name, body])));
    return Buffer.concat([length, name, body, crc]);
  };

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
};

const save = (name, canvas) =>
  writeFileSync(join(OUT_DIR, `${name}.png`), encodePng(canvas));

// Presenter: black pencak silat uniform, bright green belt, chest emblems.
const FRAME_WIDTH = 64;
const FRAME_HEIGHT = 68;
const BODY_OFFSET = 8;

const SKIN = "#D9A066";
const SKIN_DARK = "#B97F4A";
const UNIFORM = "#15151A";
const UNIFORM_LIGHT = "#2E2E38";
const GREEN = "#37E05A";
const GREEN_DARK = "#1C9A38";

const drawPresenter = (c, ox, { bob = 0, mouth = 0, armUp = false }) => {
  const r = (x, y, w, h, color) => c.rect(ox + x, y, w, h, color);
  const upper = (x, y, w, h, color) => r(x, y + bob, w, h, color);

  // Celana pangsi and bare feet stay planted while the upper body breathes.
  r(12, 42, 11, 21, UNIFORM);
  r(25, 42, 11, 21, UNIFORM);
  r(23, 42, 2, 9, UNIFORM);
  r(14, 46, 2, 15, UNIFORM_LIGHT);
  r(32, 46, 2, 15, UNIFORM_LIGHT);
  r(11, 63, 12, 3, SKIN);
  r(25, 63, 12, 3, SKIN);
  r(11, 65, 12, 1, SKIN_DARK);
  r(25, 65, 12, 1, SKIN_DARK);

  // Loose long-sleeved shirt.
  upper(12, 22, 24, 17, UNIFORM);
  upper(12, 22, 2, 17, UNIFORM_LIGHT);
  upper(34, 22, 2, 17, UNIFORM_LIGHT);

  upper(7, 23, 5, 20, UNIFORM);
  upper(7, 25, 1, 16, UNIFORM_LIGHT);
  upper(7, 43, 5, 3, SKIN);
  if (armUp) {
    upper(36, 23, 6, 7, UNIFORM);
    upper(40, 15, 5, 10, UNIFORM);
    upper(44, 16, 1, 8, UNIFORM_LIGHT);
    upper(40, 11, 5, 4, SKIN);
  } else {
    upper(36, 23, 5, 20, UNIFORM);
    upper(40, 25, 1, 16, UNIFORM_LIGHT);
    upper(36, 43, 5, 3, SKIN);
  }

  // V collar with buttons.
  for (let i = 0; i < 6; i++) {
    upper(20 + i, 22 + i, 8 - i * 2, 1, SKIN);
    upper(19 + i, 22 + i, 1, 1, UNIFORM_LIGHT);
    upper(28 - i, 22 + i, 1, 1, UNIFORM_LIGHT);
  }
  [30, 33, 36].forEach((y) => upper(23, y, 2, 2, "#8A8A96"));

  // Emblems on both sides of the chest.
  upper(15, 27, 5, 5, "#F4F4F4");
  upper(16, 28, 3, 3, "#D23B3B");
  upper(28, 27, 5, 5, "#F4F4F4");
  upper(29, 28, 3, 3, GREEN_DARK);

  // Long belt with a knot and hanging ends.
  upper(12, 38, 24, 4, GREEN);
  upper(12, 41, 24, 1, GREEN_DARK);
  upper(21, 37, 6, 6, GREEN);
  upper(23, 39, 2, 2, GREEN_DARK);
  r(20, 43 + bob, 3, 13, GREEN);
  r(20, 43 + bob, 1, 13, GREEN_DARK);
  r(25, 43 + bob, 3, 16, GREEN);
  r(27, 43 + bob, 1, 16, GREEN_DARK);

  // Head.
  upper(21, 19, 6, 3, SKIN_DARK);
  upper(16, 3, 16, 17, SKIN);
  upper(15, 8, 1, 7, SKIN_DARK);
  upper(32, 8, 1, 7, SKIN_DARK);
  upper(16, 2, 16, 5, "#1B1410");
  upper(15, 4, 2, 6, "#1B1410");
  upper(31, 4, 2, 6, "#1B1410");
  upper(19, 10, 3, 1, "#1B1410");
  upper(26, 10, 3, 1, "#1B1410");
  upper(20, 12, 2, 2, "#101014");
  upper(26, 12, 2, 2, "#101014");

  if (mouth === 0) {
    upper(22, 16, 4, 1, "#7A3B26");
  } else if (mouth === 1) {
    upper(22, 16, 4, 2, "#5A1F1F");
  } else {
    upper(21, 15, 6, 3, "#5A1F1F");
    upper(22, 15, 4, 1, "#F4F4F4");
  }
};

const outline = (c) => {
  const edge = [];
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (c.filled(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => c.filled(x + a, y + b))) {
        edge.push([x, y]);
      }
    }
  }
  edge.forEach(([x, y]) => c.px(x, y, "#050507"));
};

// Kuda-kuda: the upper body drops and the legs spread into a wide, low stance.
const drawStance = (c, { bob = 0, mouth = 0 }) => {
  const upper = new Canvas(FRAME_WIDTH, FRAME_HEIGHT);
  drawPresenter(upper, BODY_OFFSET, { bob, mouth, armUp: true });
  const drop = 6;
  for (let y = 0; y < 43; y++) {
    for (let x = 0; x < FRAME_WIDTH; x++) {
      if (!upper.filled(x, y)) continue;
      const source = (y * FRAME_WIDTH + x) * 4;
      c.data.set(upper.data.subarray(source, source + 4), ((y + drop) * FRAME_WIDTH + x) * 4);
    }
  }

  c.rect(22, 47, 20, 8, UNIFORM);
  c.rect(10, 49, 16, 7, UNIFORM);
  c.rect(38, 49, 16, 7, UNIFORM);
  c.rect(7, 55, 11, 8, UNIFORM);
  c.rect(46, 55, 11, 8, UNIFORM);
  c.rect(9, 57, 2, 5, UNIFORM_LIGHT);
  c.rect(53, 57, 2, 5, UNIFORM_LIGHT);
  c.rect(4, 63, 15, 3, SKIN);
  c.rect(45, 63, 15, 3, SKIN);
  c.rect(28, 49, 3, 13, GREEN);
  c.rect(33, 49, 3, 15, GREEN);
  c.rect(35, 49, 1, 15, GREEN_DARK);
};

// Sheet order must match the sequences in src/pixel/SilatPresenter.tsx.
const presenterFrames = [
  { bob: 0, mouth: 0 },
  { bob: 1, mouth: 0 },
  { bob: 0, mouth: 1 },
  { bob: 0, mouth: 2 },
  { bob: 0, mouth: 1, armUp: true },
  { bob: 0, mouth: 2, armUp: true },
  { stance: true, mouth: 1 },
  { stance: true, mouth: 2 },
  { stance: true, mouth: 0 },
  { stance: true, mouth: 0, bob: 1 },
];

const buildPresenter = () => {
  const sheet = new Canvas(FRAME_WIDTH * presenterFrames.length, FRAME_HEIGHT);
  presenterFrames.forEach((frame, index) => {
    const single = new Canvas(FRAME_WIDTH, FRAME_HEIGHT);
    if (frame.stance) {
      drawStance(single, frame);
    } else {
      drawPresenter(single, BODY_OFFSET, frame);
    }
    outline(single);
    for (let y = 0; y < FRAME_HEIGHT; y++) {
      for (let x = 0; x < FRAME_WIDTH; x++) {
        const source = (y * FRAME_WIDTH + x) * 4;
        const target = (y * sheet.width + x + index * FRAME_WIDTH) * 4;
        sheet.data.set(single.data.subarray(source, source + 4), target);
      }
    }
  });
  save("presenter-sheet", sheet);
};

// Backgrounds are 270x480 and shown at 4x, which fills 1080x1920.
const WIDTH = 270;
const HEIGHT = 480;
const HORIZON = 252;

const mosque = (c, cx, base) => {
  c.rect(cx - 62, base - 62, 124, 62, "#F1EDE0");
  c.rect(cx - 62, base - 66, 124, 4, "#1F7A44");
  c.disc(cx, base - 66, 34, "#2FA35A", base - 66);
  c.disc(cx - 8, base - 80, 8, "#57C47C", base - 66);
  c.rect(cx - 1, base - 110, 3, 12, "#E8C547");
  [-44, -22, 22, 44].forEach((dx) => {
    c.rect(cx + dx - 6, base - 46, 12, 30, "#3B6E8F");
    c.disc(cx + dx, base - 46, 6, "#3B6E8F");
  });
  c.rect(cx - 10, base - 42, 20, 42, "#6B4226");
  c.disc(cx, base - 42, 10, "#6B4226");
  [-84, 72].forEach((dx) => {
    c.rect(cx + dx, base - 118, 12, 118, "#F1EDE0");
    c.rect(cx + dx - 2, base - 100, 16, 4, "#1F7A44");
    c.disc(cx + dx + 6, base - 118, 8, "#2FA35A", base - 118);
  });
};

const buildBackgrounds = () => {
  const arena = new Canvas(WIDTH, HEIGHT);
  arena.sky(["#2A1B4A", "#6A2C5E", "#C8553D", "#F2A541"], HORIZON);
  arena.disc(196, 176, 34, "#FFD98A");
  arena.disc(60, HORIZON + 24, 90, "#2B3B3F", HORIZON);
  arena.disc(214, HORIZON + 30, 100, "#22323A", HORIZON);
  [
    [40, 150, 190, 8, "#5A2E1C"],
    [58, 134, 154, 16, "#7A4326"],
    [82, 120, 106, 14, "#8E5230"],
  ].forEach(([x, y, w, h, color]) => arena.rect(x, y, w, h, color));
  [52, 100, 164, 212].forEach((x) => arena.rect(x, 158, 6, HORIZON - 158, "#4A2616"));
  arena.ground(HORIZON, "#8C5A34", "#7A4C2A");
  for (let x = 0; x < WIDTH; x += 30) arena.rect(x, HORIZON, 1, HEIGHT - HORIZON, "#6E4425");
  save("arena", arena);

  const pesantren = new Canvas(WIDTH, HEIGHT);
  pesantren.sky(["#3E8EDE", "#5AA7EC", "#83C3F2", "#B5E0F7"], HORIZON);
  pesantren.tree(26, HORIZON, 96);
  pesantren.tree(246, HORIZON, 110);
  mosque(pesantren, 135, HORIZON);
  pesantren.ground(HORIZON, "#4CA84F", "#3F9544");
  pesantren.rect(103, HORIZON, 64, HEIGHT - HORIZON, "#D9C49A");
  save("pesantren", pesantren);

  const clouds = new Canvas(WIDTH, 80);
  [[30, 24], [120, 48], [214, 18]].forEach(([x, y]) => {
    clouds.disc(x, y, 9, "#FFFFFF");
    clouds.disc(x + 11, y + 3, 7, "#FFFFFF");
    clouds.disc(x - 11, y + 4, 6, "#FFFFFF");
    clouds.rect(x - 16, y + 5, 34, 5, "#FFFFFF");
  });
  save("clouds", clouds);
};

// Episode 2 (Gus Maksum). Names ending in -1 are the second animation frame.
const stars = (c, count, maxY, seed) => {
  let s = seed;
  const next = () => (s = (s * 9301 + 49297) % 233280);
  for (let i = 0; i < count; i++) {
    const x = next() % c.width;
    const y = next() % maxY;
    c.px(x, y, "#FFF6C8");
    if (i % 7 === 0) c.px(x + 1, y, "#FFF6C8");
  }
};

// Roof that narrows row by row from `bottom` up to `top`.
const roof = (c, cx, top, bottom, topWidth, bottomWidth, color, line) => {
  for (let y = top; y < bottom; y++) {
    const w = Math.round(topWidth + ((bottomWidth - topWidth) * (y - top)) / (bottom - top));
    c.rect(cx - Math.floor(w / 2), y, w, 1, (y - top) % 5 === 4 ? line : color);
  }
};

const pine = (c, cx, base, h, color) => {
  c.rect(cx - 1, base - 8, 3, 8, "#5B3A21");
  for (let i = 0; i < h; i++) {
    const w = 1 + Math.floor((i % (h / 3)) * 0.9) + Math.floor(i / (h / 3)) * 3;
    c.rect(cx - Math.floor(w / 2), base - 8 - h + i, w, 1, color);
  }
};

const palm = (c, cx, base, h, sway) => {
  for (let y = 0; y < h; y++) c.rect(cx + Math.round((y / h) * sway * 2), base - y, 4, 1, y % 6 === 0 ? "#5B3A21" : "#7A5230");
  const tx = cx + sway * 2 + 2;
  const ty = base - h;
  [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([dx, dy]) => {
    for (let i = 1; i <= 9; i++) {
      const droop = dy * 2 + Math.floor((i * i) / 18) + (dx > 0 ? sway : -sway) * (i > 5 ? 1 : 0);
      c.rect(tx + dx * i * 2, ty + droop + dy * i, 3, 2, i % 2 ? "#2C8A45" : "#1F6B38");
    }
  });
  c.disc(tx, ty + 2, 2, "#6B4A2A");
};

// Dithered mist: every other pixel, so it reads as see-through haze.
const mist = (c, y, height, shift, color) => {
  for (let k = 0; k < 8; k++) {
    const x0 = ((k * 53 + shift) % (c.width + 60)) - 30;
    for (let j = 0; j < height; j++) {
      for (let i = (j % 2); i < 46; i += 2) c.px(x0 + i, y + j + (k % 3) * 3, color);
    }
  }
};

const santri = (c, x, base, facing) => {
  const ink = "#16161C";
  c.disc(x, base - 30, 4, ink);
  c.rect(x - 4, base - 26, 9, 13, ink);
  c.rect(x - 4, base - 15, 9, 2, "#37E05A");
  c.rect(x - 9, base - 13, 6, 3, ink);
  c.rect(x + 4, base - 13, 6, 3, ink);
  c.rect(x - 11, base - 10, 4, 10, ink);
  c.rect(x + 8, base - 10, 4, 10, ink);
  c.rect(x + facing * 5, base - 24, 10 * facing, 3, ink);
};

const pesantrenSilhouette = (c, cx, base, color, light) => {
  c.rect(cx - 62, base - 62, 124, 62, color);
  c.disc(cx, base - 62, 34, color, base - 62);
  c.rect(cx - 1, base - 106, 3, 10, color);
  [-84, 72].forEach((dx) => {
    c.rect(cx + dx, base - 118, 12, 118, color);
    c.disc(cx + dx + 6, base - 118, 8, color, base - 118);
  });
  [-44, -22, 22, 44].forEach((dx) => c.rect(cx + dx - 4, base - 40, 8, 12, light));
};

const drawPadepokan = (flicker) => {
  const c = new Canvas(WIDTH, HEIGHT);
  c.sky(["#0B1030", "#141B45", "#1E2658", "#2B3470"], HORIZON);
  stars(c, 70, 200, 7);
  c.disc(212, 98, 18, "#FFF2B0");
  c.disc(220, 92, 16, "#141B45");
  c.disc(40, HORIZON + 30, 80, "#141A35", HORIZON);
  c.disc(230, HORIZON + 40, 95, "#10162E", HORIZON);
  roof(c, 135, 132, 168, 40, 210, "#5A2A1A", "#3E1D12");
  roof(c, 135, 168, 182, 230, 262, "#6B3320", "#3E1D12");
  [36, 88, 182, 234].forEach((x) => c.rect(x - 3, 182, 6, HORIZON - 190, "#6B4226"));
  c.rect(20, HORIZON - 10, 230, 10, "#7A5A3A");
  c.ground(HORIZON, "#4A3220", "#3A2618");
  [18, 250].forEach((x) => {
    c.rect(x, 196, 4, HORIZON - 196, "#6B4A2A");
    c.rect(x - 3, 191, 10, 5, "#3A2A1C");
    if (flicker) {
      c.rect(x - 2, 178, 8, 13, "#FF6A1E");
      c.rect(x, 172, 4, 9, "#FFD24A");
    } else {
      c.rect(x - 1, 181, 6, 10, "#FF8A1E");
      c.rect(x + 1, 176, 2, 8, "#FFE066");
    }
  });
  return c;
};

const drawDesa = (sway) => {
  const c = new Canvas(WIDTH, HEIGHT);
  c.sky(["#5AB0E8", "#7CC2EE", "#A3D6F3", "#C9E8F8"], HORIZON);
  c.disc(60, HORIZON + 60, 120, "#6F9FB8", HORIZON);
  c.disc(220, HORIZON + 50, 110, "#7FAEC6", HORIZON);
  c.ground(HORIZON, "#6DBB45", "#5AA83A");
  for (let y = HORIZON + 10; y < HEIGHT; y += 14) c.rect(0, y, WIDTH, 2, "#4E9632");
  c.rect(8, 206, 58, 46, "#C9A06A");
  for (let x = 10; x < 64; x += 4) c.rect(x, 208, 1, 42, "#B08850");
  roof(c, 37, 170, 206, 22, 74, "#8B3A1E", "#6A2A14");
  c.rect(30, 222, 14, 30, "#5A3A22");
  c.rect(206, 214, 50, 38, "#E8E0C8");
  c.rect(200, 206, 62, 8, "#3F6E2A");
  c.rect(214, 196, 34, 10, "#3F6E2A");
  c.rect(226, 188, 10, 8, "#3F6E2A");
  c.rect(224, 228, 14, 24, "#6B4A2A");
  palm(c, 96, HORIZON, 150, sway);
  palm(c, 182, HORIZON, 130, -sway);
  palm(c, 258, HORIZON, 100, sway);
  return c;
};

const drawKembara = () => {
  const c = new Canvas(WIDTH * 4, HEIGHT);
  c.sky(["#7EC4EE", "#9ED3F2", "#C2E3F6"], HORIZON);
  [[300, 150], [520, 180], [760, 140], [1000, 160]].forEach(([x, r]) => c.disc(x, HORIZON + 30, r, "#6C8CA8", HORIZON));
  c.ground(HORIZON, "#4E9A3E", "#428A34");
  // Screen 1: pine forest.
  for (let x = 8; x < 270; x += 22) pine(c, x, HORIZON, 60 + (x % 3) * 14, x % 2 ? "#1F5E2A" : "#2A7034");
  // Screen 2: foot of the mountain.
  c.disc(405, HORIZON + 20, 130, "#4E7A5A", HORIZON);
  c.disc(405, HORIZON + 20, 100, "#5A8A64", HORIZON);
  [292, 318, 494, 520].forEach((x) => pine(c, x, HORIZON, 70, "#1F5E2A"));
  // Screen 3: waterfall from a cliff.
  c.rect(590, 110, 110, HORIZON - 110, "#6B6258");
  for (let y = 114; y < HORIZON; y += 9) c.rect(592 + (y % 18), y, 20, 2, "#584F46");
  c.rect(630, 110, 24, HORIZON - 110, "#BFE8FF");
  for (let y = 112; y < HORIZON; y += 6) c.rect(634 + (y % 12), y, 2, 4, "#FFFFFF");
  c.rect(604, HORIZON - 4, 76, 8, "#8FD3F5");
  [560, 728, 752].forEach((x) => c.tree(x, HORIZON, 70));
  // Screen 4: rolling hills and bamboo.
  c.disc(940, HORIZON + 60, 140, "#3E8B3A", HORIZON);
  [830, 836, 842, 1040, 1046, 1052].forEach((x, i) => {
    c.rect(x, HORIZON - 120 + (i % 3) * 8, 3, 120 - (i % 3) * 8, "#7FA83A");
    for (let y = HORIZON - 116; y < HORIZON; y += 12) c.rect(x, y, 3, 1, "#5A7A2A");
  });
  // A footpath winds through every screen.
  for (let y = HORIZON; y < HEIGHT; y++) {
    for (let s = 0; s < 4; s++) {
      const cx = s * WIDTH + 135 + Math.round(30 * Math.sin(y / 20 + s));
      c.rect(cx - 14, y, 28, 1, "#C9A06A");
    }
  }
  return c;
};

const drawKabut = (shift) => {
  const c = new Canvas(WIDTH, HEIGHT);
  c.sky(["#05070F", "#0A0F1E", "#111830", "#1A2240"], HORIZON);
  stars(c, 90, 220, 3);
  [[30, 110], [62, 80]].forEach(([x, size]) => {
    c.rect(x - 3, HORIZON - size, 6, size, "#0B0F18");
    c.disc(x, HORIZON - size, Math.round(size / 3), "#0E1420");
  });
  c.ground(HORIZON, "#161A24", "#10131A");
  c.rect(200, 200, 58, 52, "#2A2420");
  roof(c, 229, 176, 200, 20, 70, "#3A2E26", "#2A2018");
  c.rect(214, 216, 14, 14, "#FFB347");
  c.rect(218, 220, 6, 6, "#FFE59A");
  mist(c, 150, 8, shift, "#5A6478");
  mist(c, 205, 8, shift + 90, "#5A6478");
  mist(c, 244, 10, shift + 40, "#6A7488");
  return c;
};

const drawAula = () => {
  const c = new Canvas(WIDTH, HEIGHT);
  c.rect(0, 0, WIDTH, HORIZON, "#E9DCC0");
  for (let x = 0; x < WIDTH; x += 18) c.rect(x, 0, 1, 190, "#DCCBA8");
  c.rect(0, 190, WIDTH, 62, "#B8905E");
  for (let x = 4; x < WIDTH; x += 12) c.rect(x, 192, 1, 58, "#9A7444");
  [14, 246].forEach((x) => c.rect(x, 0, 10, HORIZON, "#C8B48E"));
  [70, 200].forEach((x) => {
    c.rect(x, 0, 1, 40, "#5A3A22");
    c.rect(x - 4, 40, 9, 6, "#FFE066");
  });
  c.rect(30, 90, 210, 44, "#0B6B2A");
  c.rect(34, 94, 202, 36, "#138A3A");
  [[52, 102], [52, 116]].forEach(([x0, y]) => {
    for (let x = x0; x < 220; x += 8) if ((x + y) % 24 !== 0) c.rect(x, y, 6, 6, "#FFFFFF");
  });
  c.ground(HORIZON, "#8C5A34", "#7A4C2A");
  c.rect(10, 206, 250, 10, "#5A3A22");
  [14, 254].forEach((x) => c.rect(x, 216, 4, 36, "#3A2414"));
  for (let i = 0; i < 3; i++) {
    [16 + i * 16, 210 + i * 16].forEach((x) => {
      c.rect(x, 226, 10, 14, "#2A6B3A");
      c.rect(x, 240, 10, 3, "#1E4E2A");
      c.rect(x + 1, 243, 2, 9, "#1E4E2A");
      c.rect(x + 7, 243, 2, 9, "#1E4E2A");
    });
  }
  return c;
};

const drawLatihan = () => {
  const c = new Canvas(WIDTH, HEIGHT);
  c.sky(["#86C9F2", "#A7D8F4", "#D0EBF8"], HORIZON);
  c.tree(20, 180, 80);
  c.tree(250, 176, 90);
  c.rect(0, 176, WIDTH, 76, "#F1EDE0");
  roof(c, 135, 158, 176, 250, 280, "#8B3A1E", "#6A2A14");
  for (let x = 12; x < WIDTH; x += 30) c.rect(x, 196, 12, 22, "#3B6E8F");
  c.ground(HORIZON, "#D9C49A", "#C9B48A");
  santri(c, 26, HORIZON + 26, 1);
  santri(c, 54, HORIZON + 40, 1);
  santri(c, 218, HORIZON + 40, -1);
  santri(c, 248, HORIZON + 26, -1);
  return c;
};

const drawNanas = () => {
  const c = new Canvas(WIDTH, HEIGHT);
  c.sky(["#5AB0E8", "#86C6EE", "#B6DDF5"], HORIZON);
  c.disc(40, 90, 16, "#FFF0A0");
  for (let x = 0; x < WIDTH; x += 18) c.disc(x, HORIZON - 6, 12, x % 36 ? "#2C6E34" : "#245C2C", HORIZON);
  c.ground(HORIZON, "#7A5230", "#6A4628");
  for (let row = 0; row * 22 + HORIZON + 14 < HEIGHT; row++) {
    for (let x = (row % 2) * 12 - 6; x < WIDTH; x += 24) {
      const y = HORIZON + 14 + row * 22;
      [[-6, 2], [6, 2], [-4, -1], [4, -1]].forEach(([dx, dy]) => c.rect(x + 3 + dx, y + dy, 6, 2, "#3E9A44"));
      c.rect(x, y - 12, 8, 12, "#E8A62A");
      c.px(x + 2, y - 9, "#B5741A");
      c.px(x + 5, y - 5, "#B5741A");
      c.px(x + 2, y - 3, "#B5741A");
      [[-1, -17], [3, -19], [7, -17], [1, -15], [5, -15]].forEach(([dx, dy]) => c.rect(x + dx, y + dy, 2, 5, "#2F8A3A"));
    }
  }
  return c;
};

const drawSenja = (night) => {
  const c = new Canvas(WIDTH, HEIGHT);
  if (night) {
    c.sky(["#05081A", "#0B1030", "#141B45", "#1E2658"], HORIZON);
    stars(c, 90, 210, 11);
    c.disc(206, 80, 16, "#FFF2B0");
    c.disc(213, 75, 14, "#05081A");
  } else {
    c.sky(["#2B1B4A", "#5A2A5E", "#A33F55", "#D9573A", "#F59A3A", "#FBC85A"], HORIZON);
    c.disc(210, 200, 18, "#FFE08A");
  }
  const shade = night ? "#0E0A16" : "#2A1A22";
  pesantrenSilhouette(c, 135, HORIZON, shade, "#FFB347");
  c.tree(22, HORIZON, 90);
  c.ground(HORIZON, night ? "#120C10" : "#2A1A1A", night ? "#0A0608" : "#221414");
  return c;
};

const buildEpisode2Backgrounds = () => {
  save("padepokan", drawPadepokan(false));
  save("padepokan-1", drawPadepokan(true));
  save("desa", drawDesa(0));
  save("desa-1", drawDesa(1));
  save("kembara", drawKembara());
  save("kabut", drawKabut(0));
  save("kabut-1", drawKabut(10));
  save("aula", drawAula());
  save("latihan", drawLatihan());
  save("nanas", drawNanas());
  save("senja", drawSenja(false));
  save("malam", drawSenja(true));
};

mkdirSync(OUT_DIR, { recursive: true });
buildPresenter();
buildBackgrounds();
buildEpisode2Backgrounds();
console.log(`Pixel assets written to ${OUT_DIR}`);
