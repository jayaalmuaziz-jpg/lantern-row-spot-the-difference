// The three scenes and where their differences hide.
// Coordinates live in one panel's space: 560 wide, 470 tall.
// The left panel always draws the scene plain; the right panel draws it
// with every difference applied. A click near a difference finds it.

export const PANEL_W = 560;
export const PANEL_H = 470;

export const LEVELS = [
  {
    id: "market",
    name: "Level 1 · Night Market",
    seconds: 180,
    hints: 3,
    differences: [
      { id: "moon", x: 478, y: 62, r: 42, label: "The moon changed its phase" },
      { id: "star-cluster", x: 118, y: 56, r: 34, label: "A bright star joined the sky" },
      { id: "chimney-smoke", x: 158, y: 112, r: 36, label: "The chimney puffs differently" },
      { id: "string-bulb", x: 298, y: 126, r: 30, label: "One string bulb glows teal" },
      { id: "roof-window", x: 86, y: 182, r: 30, label: "A rooftop window went dark" },
      { id: "banner-flag", x: 414, y: 208, r: 32, label: "A banner flag changed colour" },
      { id: "tea-sign", x: 282, y: 252, r: 38, label: "The tea stall sign says more" },
      { id: "hanging-lantern", x: 68, y: 268, r: 34, label: "The hanging lantern turned gold" },
      { id: "balloon", x: 512, y: 302, r: 34, label: "A balloon drifted away" },
      { id: "cat-tail", x: 122, y: 392, r: 44, label: "The market cat curled its tail" },
    ],
  },
  {
    id: "orchard",
    name: "Level 2 · Orchard Morning",
    seconds: 165,
    hints: 3,
    differences: [
      { id: "sun-rays", x: 82, y: 74, r: 46, label: "The sun grew extra rays" },
      { id: "cloud-puff", x: 302, y: 62, r: 42, label: "The cloud puffed up" },
      { id: "extra-bird", x: 408, y: 128, r: 34, label: "Another bird joined the flock" },
      { id: "green-apple", x: 142, y: 186, r: 34, label: "One apple is still green" },
      { id: "house-door", x: 489, y: 298, r: 40, label: "The cottage door was painted" },
      { id: "fence-picket", x: 252, y: 334, r: 32, label: "A fence picket is missing" },
      { id: "cart-pumpkins", x: 308, y: 392, r: 42, label: "The cart carries one more pumpkin" },
      { id: "flower-patch", x: 92, y: 428, r: 38, label: "The flower patch bloomed purple" },
      { id: "watering-can", x: 188, y: 424, r: 34, label: "The watering can moved" },
      { id: "beehive-stripe", x: 506, y: 362, r: 36, label: "The beehive lost a stripe" },
    ],
  },
  {
    id: "harbor",
    name: "Level 3 · Harbor Dusk",
    seconds: 150,
    hints: 2,
    differences: [
      { id: "lighthouse-beam", x: 482, y: 118, r: 48, label: "The lighthouse beam switched on" },
      { id: "extra-gull", x: 150, y: 92, r: 34, label: "A gull appeared over the water" },
      { id: "harbor-window", x: 119, y: 232, r: 34, label: "A harbor window lit up" },
      { id: "boat-flag", x: 302, y: 248, r: 32, label: "The little boat flies a new flag" },
      { id: "sail-stripe", x: 132, y: 302, r: 42, label: "The big sail lost its stripe" },
      { id: "dock-lamp", x: 54, y: 286, r: 34, label: "The dock lamp went out" },
      { id: "water-glints", x: 352, y: 384, r: 40, label: "Extra glints sparkle on the water" },
      { id: "buoy-colour", x: 212, y: 408, r: 34, label: "The buoy was repainted" },
      { id: "fish-crate", x: 420, y: 428, r: 38, label: "One more fish in the crate" },
      { id: "anchor", x: 518, y: 432, r: 34, label: "An anchor rests on the dock" },
    ],
  },
];
