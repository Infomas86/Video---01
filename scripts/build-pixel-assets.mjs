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

mkdirSync(OUT_DIR, { recursive: true });
buildPresenter();
buildBackgrounds();
console.log(`Pixel assets written to ${OUT_DIR}`);
