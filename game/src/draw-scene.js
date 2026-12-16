// Paints each scene twice: once plain (left panel) and once with every
// difference applied (right panel). All art is drawn with canvas shapes,
// so the game needs no image files and works fully offline.

import { PANEL_W, PANEL_H } from "./scene-data.js";

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, g);
}

function starField(ctx, seed, count, colour = "#ffeec2") {
  const rand = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 190;
    const r = 0.8 + rand() * 1.7;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, x, y, r, colour);
  }
  ctx.globalAlpha = 1;
}

function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  circle(ctx, x, y, r, g);
}

function awning(ctx, x, y, w, colourA, colourB) {
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    poly(ctx, [[sx, y], [sx + w / stripes, y], [sx + w / stripes - 6, y + 30], [sx + 6, y + 30]],
      i % 2 ? colourA : colourB);
    circle(ctx, sx + w / stripes / 2, y + 30, w / stripes / 2 - 2, i % 2 ? colourA : colourB);
  }
}

function lantern(ctx, x, y, r, body, rib) {
  glow(ctx, x, y, r * 2.6, "rgba(255,190,90,0.35)");
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.5 + 1, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, "#5a3410");
  rect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, "#5a3410");
  line(ctx, x, y + r + 4, x, y + r + 16, "#e8b34b", 2.5);
}

function crate(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, "#8a5a2b");
  rect(ctx, x, y, w, 7, "#a06a33");
  rect(ctx, x, y + h - 7, w, 7, "#6f4520");
  line(ctx, x + 4, y + 4, x + w - 4, y + h - 4, "#6f4520", 4);
  line(ctx, x + w - 4, y + 4, x + 4, y + h - 4, "#6f4520", 4);
}

function paintMarket(ctx, has) {
  skyGradient(ctx, [[0, "#1b1440"], [0.55, "#37245e"], [1, "#5c2e52"]]);
  starField(ctx, 41, 90);
  if (has("star-cluster")) {
    glow(ctx, 118, 56, 30, "rgba(255,240,190,0.8)");
    circle(ctx, 118, 56, 4.5, "#fff6d8");
    line(ctx, 118, 40, 118, 72, "#fff0bd", 2.5);
    line(ctx, 102, 56, 134, 56, "#fff0bd", 2.5);
    circle(ctx, 96, 74, 2.4, "#ffeec2");
    circle(ctx, 140, 40, 2.4, "#ffeec2");
  }
  // Moon: full on the left, a crescent on the right.
  glow(ctx, 478, 62, 58, "rgba(255,236,180,0.4)");
  circle(ctx, 478, 62, 30, "#f7e3ac");
  circle(ctx, 466, 54, 6, "#e8cf92");
  circle(ctx, 490, 74, 4.5, "#e8cf92");
  if (has("moon")) circle(ctx, 494, 52, 27, "#241a4e");

  // Rooftops behind the stalls.
  poly(ctx, [[0, 215], [0, 165], [70, 138], [140, 165], [140, 215]], "#241840");
  poly(ctx, [[130, 215], [130, 175], [230, 148], [330, 175], [330, 215]], "#2b1c4a");
  poly(ctx, [[320, 215], [320, 160], [430, 132], [540, 160], [560, 168], [560, 215]], "#241840");
  rect(ctx, 148, 128, 16, 34, "#2b1c4a");
  const puffs = has("chimney-smoke") ? 2 : 4;
  for (let i = 0; i < puffs; i++) {
    ctx.globalAlpha = 0.5 - i * 0.09;
    circle(ctx, 156 + i * 9, 118 - i * 13, 8 + i * 3.5, "#cfc4e8");
  }
  ctx.globalAlpha = 1;
  const windows = [[40, 182], [86, 182], [196, 190], [262, 190], [392, 178], [470, 178], [516, 186]];
  for (const [x, y] of windows) {
    const dark = has("roof-window") && x === 86;
    rect(ctx, x - 8, y - 11, 16, 22, dark ? "#17102e" : "#ffca6a");
    line(ctx, x, y - 11, x, y + 11, "#3a2a18", 2);
  }

  // String lights sagging across the market.
  for (const [x1, x2, sag] of [[-10, 290, 44], [270, 570, 40]]) {
    ctx.beginPath();
    ctx.moveTo(x1, 96);
    ctx.quadraticCurveTo((x1 + x2) / 2, 96 + sag * 2, x2, 92);
    ctx.strokeStyle = "rgba(20,12,40,0.85)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    for (let i = 1; i < 11; i++) {
      const t = i / 11;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * (96 + sag * 2) + t * t * 92;
      const teal = has("string-bulb") && Math.abs(x - 298) < 26;
      glow(ctx, x, y + 8, 15, teal ? "rgba(90,240,220,0.55)" : "rgba(255,190,90,0.5)");
      circle(ctx, x, y + 8, 5, teal ? "#5ff0dc" : "#ffcf7a");
    }
  }

  // Bunting between the stalls.
  const flagColours = ["#e8546d", "#f2a03d", "#4db6a2", "#7a6fd0", "#e8546d", "#f2a03d", "#4db6a2"];
  for (let i = 0; i < 7; i++) {
    const x = 356 + i * 19;
    const y = 196 + Math.sin(i / 6 * Math.PI) * 12;
    const colour = has("banner-flag") && i === 3 ? "#f7e3ac" : flagColours[i];
    poly(ctx, [[x, y], [x + 17, y + 2], [x + 8, y + 22]], colour);
  }
  line(ctx, 352, 194, 492, 196, "rgba(20,12,40,0.8)", 2);

  // Ground and cobbles.
  rect(ctx, 0, 392, PANEL_W, 78, "#3a2440");
  const rand = seeded(7);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, rand() * PANEL_W, 400 + rand() * 62, 12 + rand() * 14, 4.5, "rgba(255,205,150,0.13)");
  }

  // Left stall: fruit.
  rect(ctx, 34, 292, 156, 104, "#4a2c1c");
  awning(ctx, 24, 238, 176, "#c93b4e", "#f3e2c2");
  line(ctx, 40, 268, 40, 396, "#33200f", 7);
  line(ctx, 184, 268, 184, 396, "#33200f", 7);
  const fruitRows = [["#e8546d", "#f28c3c", "#a8c256"], ["#f2c94c", "#e8546d", "#f28c3c"]];
  fruitRows.forEach((row, r) => {
    row.forEach((colour, c) => {
      for (let i = 0; i < 5; i++) {
        circle(ctx, 62 + c * 50 + (i % 3) * 13, 322 + r * 38 - Math.floor(i / 3) * 12, 8.5, colour);
      }
      rect(ctx, 48 + c * 50, 330 + r * 38, 42, 9, "#6f4520");
    });
  });
  lantern(ctx, 68, 268, 17, has("hanging-lantern") ? "#f2b63c" : "#d63c4e", "rgba(90,20,20,0.55)");

  // Centre stall: tea jars and its sign.
  rect(ctx, 212, 292, 142, 104, "#3d2a4a");
  awning(ctx, 202, 238, 162, "#2e7d74", "#f3e2c2");
  line(ctx, 218, 268, 218, 396, "#2a1a33", 7);
  line(ctx, 348, 268, 348, 396, "#2a1a33", 7);
  roundRect(ctx, 238, 232, 88, 40, 8, "#f7e3ac");
  ctx.fillStyle = "#7a3b12";
  ctx.font = "bold 25px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(has("tea-sign") ? "TEAS" : "TEA", 282, 261);
  const jarColours = ["#c96f2e", "#7a9e43", "#b03a5b", "#3e7cb1", "#c9a227", "#8e5ea2"];
  jarColours.forEach((colour, i) => {
    const x = 234 + (i % 3) * 44;
    const y = 318 + Math.floor(i / 3) * 42;
    roundRect(ctx, x, y - 16, 30, 34, 7, colour);
    rect(ctx, x + 4, y - 22, 22, 8, "#5a3410");
    circle(ctx, x + 15, y + 2, 6, "rgba(255,246,220,0.75)");
  });

  // Right stall: lanterns for sale.
  rect(ctx, 382, 292, 148, 104, "#4a2c1c");
  awning(ctx, 372, 238, 168, "#7a4a9e", "#f3e2c2");
  line(ctx, 388, 268, 388, 396, "#33200f", 7);
  line(ctx, 524, 268, 524, 396, "#33200f", 7);
  lantern(ctx, 420, 316, 15, "#e8546d", "rgba(90,20,20,0.5)");
  lantern(ctx, 458, 310, 17, "#f2a03d", "rgba(110,60,10,0.5)");
  lantern(ctx, 496, 318, 14, "#4db6a2", "rgba(10,70,60,0.5)");
  lantern(ctx, 438, 362, 13, "#7a6fd0", "rgba(40,30,90,0.5)");
  lantern(ctx, 478, 364, 13, "#f2c94c", "rgba(110,80,10,0.5)");

  if (!has("balloon")) {
    line(ctx, 512, 330, 520, 392, "rgba(240,230,255,0.8)", 1.8);
    ellipse(ctx, 512, 302, 19, 24, "#9b5de5");
    ellipse(ctx, 505, 292, 6, 10, "rgba(255,255,255,0.45)", -0.4);
    poly(ctx, [[507, 326], [517, 326], [512, 334]], "#7a3fc9");
  }

  // The market cat on its crate.
  crate(ctx, 58, 420, 84, 44);
  ellipse(ctx, 104, 406, 27, 17, "#5e4a78");
  circle(ctx, 82, 392, 14, "#5e4a78");
  poly(ctx, [[72, 384], [76, 370], [84, 382]], "#5e4a78");
  poly(ctx, [[84, 382], [92, 370], [94, 384]], "#5e4a78");
  ellipse(ctx, 104, 410, 18, 10, "#6e5890");
  circle(ctx, 78, 392, 2.4, "#ffd98a");
  circle(ctx, 88, 392, 2.4, "#ffd98a");
  ctx.strokeStyle = "#5e4a78";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (has("cat-tail")) {
    ctx.arc(118, 410, 17, Math.PI * 0.9, Math.PI * 2.15);
  } else {
    ctx.moveTo(128, 404);
    ctx.quadraticCurveTo(150, 392, 146, 366);
  }
  ctx.stroke();
  crate(ctx, 448, 426, 70, 40);
  crate(ctx, 470, 392, 56, 36);
}

function paintOrchard(ctx, has) {
  skyGradient(ctx, [[0, "#8fd0f2"], [0.6, "#cdeffb"], [1, "#fdf3d0"]]);
  // Sun, with extra rays on the right.
  glow(ctx, 82, 74, 76, "rgba(255,220,120,0.65)");
  const rays = has("sun-rays") ? 12 : 8;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    line(ctx, 82 + Math.cos(a) * 40, 74 + Math.sin(a) * 40,
      82 + Math.cos(a) * 56, 74 + Math.sin(a) * 56, "#f2b63c", 5);
  }
  circle(ctx, 82, 74, 34, "#ffd94d");
  circle(ctx, 71, 68, 4, "#c98a12");
  circle(ctx, 93, 68, 4, "#c98a12");
  ctx.beginPath();
  ctx.arc(82, 78, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = "#c98a12";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Clouds.
  const cloud = (x, y, s, extra) => {
    ellipse(ctx, x, y, 46 * s, 20 * s, "#ffffff");
    ellipse(ctx, x - 30 * s, y + 6 * s, 30 * s, 15 * s, "#ffffff");
    ellipse(ctx, x + 32 * s, y + 6 * s, 32 * s, 16 * s, "#ffffff");
    if (extra) ellipse(ctx, x + 4 * s, y - 20 * s, 30 * s, 19 * s, "#ffffff");
  };
  cloud(302, 66, 1, has("cloud-puff"));
  cloud(478, 48, 0.7, false);
  cloud(196, 116, 0.6, false);

  // Birds.
  const bird = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = "#33526e";
    ctx.lineWidth = 2.6 * s;
    ctx.stroke();
  };
  bird(372, 104, 1);
  bird(404, 84, 0.85);
  bird(438, 112, 0.75);
  if (has("extra-bird")) bird(408, 128, 0.9);

  // Hills and meadow.
  ellipse(ctx, 90, 392, 300, 120, "#8fce6e");
  ellipse(ctx, 500, 400, 280, 126, "#7cc25e");
  rect(ctx, 0, 392, PANEL_W, 78, "#69b34e");
  const rand = seeded(19);
  for (let i = 0; i < 70; i++) {
    line(ctx, rand() * PANEL_W, 404 + rand() * 60, rand() * PANEL_W, 398 + rand() * 60,
      "rgba(255,255,220,0.25)", 2);
  }

  // Cottage.
  rect(ctx, 404, 238, 116, 96, "#fdf6e3");
  poly(ctx, [[392, 242], [462, 192], [532, 242]], "#b0532e");
  rect(ctx, 492, 202, 15, 30, "#8a5a2b");
  rect(ctx, 420, 262, 30, 30, "#bfe3f5");
  line(ctx, 435, 262, 435, 292, "#7a5a33", 3);
  line(ctx, 420, 277, 450, 277, "#7a5a33", 3);
  roundRect(ctx, 472, 262, 34, 72, 14, has("house-door") ? "#2e7d74" : "#b03a5b");
  circle(ctx, 498, 300, 3.5, "#ffd94d");
  ellipse(ctx, 462, 338, 66, 10, "rgba(90,60,20,0.25)");

  // Big apple tree.
  poly(ctx, [[128, 392], [140, 292], [154, 292], [166, 392]], "#7a4a26");
  line(ctx, 146, 312, 104, 262, "#7a4a26", 11);
  line(ctx, 148, 306, 196, 258, "#7a4a26", 11);
  const canopy = [[146, 196, 78], [92, 232, 52], [202, 232, 54], [146, 146, 56]];
  for (const [x, y, r] of canopy) circle(ctx, x, y, r, "#4e9e45");
  for (const [x, y, r] of canopy) circle(ctx, x - r * 0.25, y - r * 0.3, r * 0.62, "#5cb354");
  const apples = [[108, 176], [142, 150], [182, 178], [92, 222], [146, 206], [204, 224],
    [122, 246], [172, 244], [142, 186], [214, 196], [78, 196]];
  for (const [x, y] of apples) {
    const green = has("green-apple") && x === 142 && y === 186;
    circle(ctx, x, y, 8, green ? "#a8c256" : "#d63c4e");
    ellipse(ctx, x + 4, y - 9, 6, 3.4, "#3e7d34", -0.6);
  }
  // Smaller tree behind the fence.
  poly(ctx, [[318, 356], [326, 292], [336, 292], [344, 356]], "#7a4a26");
  circle(ctx, 331, 262, 44, "#5cb354");
  circle(ctx, 306, 282, 30, "#4e9e45");
  circle(ctx, 358, 282, 30, "#4e9e45");
  for (const [x, y] of [[314, 250], [346, 242], [331, 276], [358, 288]]) circle(ctx, x, y, 6.5, "#d63c4e");

  // Fence, with one picket missing on the right.
  rect(ctx, 196, 332, 220, 7, "#a9743f");
  rect(ctx, 196, 352, 220, 7, "#a9743f");
  for (let i = 0; i < 9; i++) {
    const x = 202 + i * 25;
    if (has("fence-picket") && i === 2) continue;
    poly(ctx, [[x, 368], [x, 322], [x + 7, 312], [x + 14, 322], [x + 14, 368]], "#c08a4e");
  }

  // Harvest cart.
  ellipse(ctx, 308, 442, 86, 11, "rgba(60,90,30,0.35)");
  poly(ctx, [[238, 402], [378, 402], [362, 434], [254, 434]], "#8a5a2b");
  rect(ctx, 238, 394, 140, 10, "#a06a33");
  const pumpkins = has("cart-pumpkins") ? 5 : 4;
  for (let i = 0; i < pumpkins; i++) {
    const x = 262 + i * 24;
    ellipse(ctx, x, 388 - (i % 2) * 8, 15, 12.5, i % 2 ? "#e87c2e" : "#f28c3c");
    rect(ctx, x - 2.5, 372 - (i % 2) * 8, 5, 8, "#4e7d34");
  }
  for (const x of [268, 348]) {
    circle(ctx, x, 440, 17, "#6f4520");
    circle(ctx, x, 440, 6, "#c08a4e");
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 4;
      line(ctx, x - Math.cos(a) * 15, 440 - Math.sin(a) * 15,
        x + Math.cos(a) * 15, 440 + Math.sin(a) * 15, "#c08a4e", 3);
    }
  }
  line(ctx, 378, 414, 420, 438, "#6f4520", 6);

  // Flower patch.
  const petal = has("flower-patch") ? "#9b5de5" : "#f28bb4";
  const flowerRand = seeded(31);
  for (let i = 0; i < 14; i++) {
    const x = 44 + flowerRand() * 96;
    const y = 408 + flowerRand() * 44;
    line(ctx, x, y + 12, x, y, "#3e7d34", 2.5);
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.4, petal);
    }
    circle(ctx, x, y, 3.4, "#ffd94d");
  }

  // Watering can: by the tree on the left, by the cart on the right.
  const canX = has("watering-can") ? 188 : 222;
  roundRect(ctx, canX - 17, 412, 34, 26, 6, "#3e7cb1");
  poly(ctx, [[canX + 15, 418], [canX + 34, 406], [canX + 38, 412], [canX + 17, 428]], "#3e7cb1");
  ctx.beginPath();
  ctx.arc(canX - 4, 410, 13, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "#2c5a82";
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, canX + 38, 409, 5, "#2c5a82");

  // Beehive.
  ellipse(ctx, 506, 408, 40, 9, "rgba(60,90,30,0.35)");
  const stripes = has("beehive-stripe") ? 3 : 4;
  for (let i = 0; i < stripes; i++) {
    roundRect(ctx, 478 + i * 3, 386 - i * 17, 56 - i * 6, 19, 9, i % 2 ? "#e8a83c" : "#f2c94c");
  }
  ellipse(ctx, 506, 392, 9, 6, "#7a4a12");
  for (const [x, y] of [[462, 344], [548, 356], [530, 326]]) {
    ellipse(ctx, x, y, 6, 4.4, "#f2c94c");
    ellipse(ctx, x - 1, y - 5, 5, 3, "rgba(255,255,255,0.8)", -0.5);
    line(ctx, x - 2, y - 4, x - 2, y + 4, "#4a3410", 2.4);
  }
}

function paintHarbor(ctx, has) {
  skyGradient(ctx, [[0, "#2c2a5e"], [0.45, "#7a4470"], [0.72, "#e8875c"], [1, "#f7b267"]]);
  starField(ctx, 53, 46);
  circle(ctx, 286, 252, 34, "#ffb84d");
  glow(ctx, 286, 252, 84, "rgba(255,160,80,0.5)");
  // Sea.
  rect(ctx, 0, 286, PANEL_W, 124, "#2e5e7e");
  const rand = seeded(23);
  for (let i = 0; i < 60; i++) {
    const x = rand() * PANEL_W;
    const y = 296 + rand() * 104;
    ctx.globalAlpha = 0.16 + rand() * 0.3;
    line(ctx, x, y, x + 14 + rand() * 22, y, "#bfe3f5", 2.4);
  }
  ctx.globalAlpha = 1;
  const glints = has("water-glints") ? 9 : 3;
  for (let i = 0; i < glints; i++) {
    const x = 318 + (i % 3) * 34 + (i * 7) % 13;
    const y = 362 + Math.floor(i / 3) * 22;
    line(ctx, x, y, x + 20, y, "#ffd98a", 3.4);
  }

  // Harbor houses on the left shore.
  const houses = [[18, 196, "#8e5ea2"], [78, 182, "#b0532e"], [140, 200, "#3e7cb1"]];
  for (const [x, y, colour] of houses) {
    rect(ctx, x, y + 26, 56, 62, colour);
    poly(ctx, [[x - 5, y + 28], [x + 28, y], [x + 61, y + 28]], "#3a2a4a");
    rect(ctx, x + 10, y + 42, 14, 16, "#ffca6a");
    const lit = !(x === 78) || has("harbor-window");
    rect(ctx, x + 34, y + 42, 14, 16, lit ? "#ffca6a" : "#2c2140");
  }
  rect(ctx, 0, 286, 212, 12, "#4a3a5e");

  // Lighthouse on its rock.
  poly(ctx, [[438, 410], [462, 330], [522, 330], [546, 410]], "#4a4258");
  for (let i = 0; i < 5; i++) {
    const y = 332 - i * 34;
    const w = 44 - i * 3.4;
    poly(ctx, [[492 - w / 2, y], [492 + w / 2, y], [492 + (w - 3.4) / 2, y - 34],
      [492 - (w - 3.4) / 2, y - 34]], i % 2 ? "#f3e2c2" : "#c93b4e");
  }
  rect(ctx, 472, 138, 40, 26, "#2c2140");
  circle(ctx, 492, 151, 10, "#ffd94d");
  poly(ctx, [[466, 138], [492, 116], [518, 138]], "#2c2140");
  if (has("lighthouse-beam")) {
    ctx.globalAlpha = 0.34;
    poly(ctx, [[492, 151], [300, 96], [300, 196]], "#ffe9a8");
    ctx.globalAlpha = 1;
    glow(ctx, 492, 151, 44, "rgba(255,230,160,0.75)");
  }

  // Gulls.
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 10 * s, y, 10 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 10 * s, y, 10 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = "#f3e2c2";
    ctx.lineWidth = 3 * s;
    ctx.stroke();
  };
  gull(108, 84, 1);
  gull(178, 62, 0.8);
  gull(392, 76, 0.9);
  if (has("extra-gull")) gull(150, 118, 0.85);

  // Big sailboat.
  line(ctx, 132, 210, 132, 336, "#5a3410", 5);
  poly(ctx, [[138, 216], [138, 322], [196, 322]], "#fdf6e3");
  if (!has("sail-stripe")) {
    poly(ctx, [[138, 262], [166, 322], [150, 322], [138, 292]], "#c93b4e");
  }
  poly(ctx, [[126, 228], [126, 322], [82, 322]], "#f3d9b0");
  poly(ctx, [[74, 330], [204, 330], [186, 358], [94, 358]], "#7a3b2e");
  rect(ctx, 74, 324, 130, 9, "#a06a33");
  ellipse(ctx, 140, 368, 66, 8, "rgba(255,220,180,0.3)");

  // Little boat with the flag.
  line(ctx, 302, 226, 302, 322, "#5a3410", 4.5);
  poly(ctx, [[308, 234], [308, 314], [350, 314]], "#fdf6e3");
  poly(ctx, [[296, 244], [296, 314], [262, 314]], "#bfe3f5");
  poly(ctx, [[302, 226], [330, 234], [302, 244]], has("boat-flag") ? "#2e7d74" : "#f2a03d");
  poly(ctx, [[252, 322], [360, 322], [344, 346], [268, 346]], "#2e6e5e");
  ellipse(ctx, 306, 356, 54, 7, "rgba(255,220,180,0.3)");

  // Buoy.
  ellipse(ctx, 212, 424, 30, 7, "rgba(255,220,180,0.35)");
  poly(ctx, [[196, 420], [228, 420], [220, 388], [204, 388]], has("buoy-colour") ? "#2e7d74" : "#d63c4e");
  rect(ctx, 200, 400, 24, 8, "#fdf6e3");
  circle(ctx, 212, 382, 6, "#ffd94d");

  // Dock, lamp, crates and anchor.
  rect(ctx, 0, 410, PANEL_W, 60, "#5e4630");
  for (let x = 8; x < PANEL_W; x += 46) line(ctx, x, 412, x, 468, "rgba(40,26,14,0.55)", 3);
  rect(ctx, 0, 410, PANEL_W, 8, "#7a5a3a");
  line(ctx, 54, 410, 54, 300, "#2c2140", 6);
  line(ctx, 54, 300, 74, 292, "#2c2140", 5);
  if (!has("dock-lamp")) glow(ctx, 78, 300, 42, "rgba(255,210,120,0.65)");
  circle(ctx, 78, 300, 10, has("dock-lamp") ? "#8a7a9e" : "#ffd94d");
  poly(ctx, [[64, 292], [78, 280], [92, 292]], "#2c2140");

  crate(ctx, 384, 420, 76, 46);
  const fish = has("fish-crate") ? 4 : 3;
  for (let i = 0; i < fish; i++) {
    const x = 402 + i * 17;
    ellipse(ctx, x, 418, 13, 6, "#9fc6d8", -0.35);
    poly(ctx, [[x - 12, 422], [x - 20, 414], [x - 19, 428]], "#7aa8bc");
    circle(ctx, x + 7, 415, 2, "#23404e");
  }
  crate(ctx, 96, 428, 62, 40);
  ellipse(ctx, 160, 452, 26, 9, "transparent");
  ctx.beginPath();
  ctx.arc(172, 448, 17, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(172, 448, 9, 0, Math.PI * 2);
  ctx.stroke();

  if (has("anchor")) {
    ctx.strokeStyle = "#c7d5e4";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(518, 404);
    ctx.lineTo(518, 452);
    ctx.moveTo(500, 416);
    ctx.lineTo(536, 416);
    ctx.arc(518, 436, 21, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();
    circle(ctx, 518, 400, 8, "transparent");
    ctx.beginPath();
    ctx.arc(518, 400, 8, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}

const PAINTERS = { market: paintMarket, orchard: paintOrchard, harbor: paintHarbor };

// Draws one panel. `changed` is null for the plain picture, or a Set of
// difference ids to apply for the altered picture.
export function drawPanel(ctx, level, changed) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14);
  ctx.clip();
  const has = (id) => Boolean(changed && changed.has(id));
  PAINTERS[level.id](ctx, has);
  ctx.restore();
}
