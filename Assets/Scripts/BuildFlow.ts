// BuildFlow: pure state machine for GlueVR.
// No Lens Studio APIs here, so it can be unit tested outside Lens Studio.
// All sizes and positions are centimeters, relative to the top-center of the baseplate.
// +x = user's right, +y = up, +z = toward the user (front of the model).

export type Shape = "box" | "cone";
export type Screen = "picker" | "comingSoon" | "building" | "summary";

export interface Piece {
  shape: Shape;
  color: [number, number, number]; // 0..1 RGB
  size: [number, number, number]; // cm (w, h, d)
  pos: [number, number, number]; // cm, piece center
}

export interface Step {
  text: string; // step card line
  pieces: Piece[];
}

const RED: [number, number, number] = [0.95, 0.2, 0.2];
const BLUE: [number, number, number] = [0.25, 0.55, 1.0];
const WHITE: [number, number, number] = [1.0, 1.0, 1.0];
const ORANGE: [number, number, number] = [1.0, 0.6, 0.15];
const GRAY: [number, number, number] = [0.7, 0.7, 0.75];

// Standard building-brick dimensions: 1 stud = 0.8 cm, brick height = 0.96 cm.
const H = 0.96;

export const ROCKET: Step[] = [
  {
    text: "Add the red 2x4 base brick in the center",
    pieces: [{ shape: "box", color: RED, size: [3.2, H, 1.6], pos: [0, H / 2, 0] }],
  },
  {
    text: "Add the blue 2x2 body brick on the base",
    pieces: [{ shape: "box", color: BLUE, size: [1.6, H, 1.6], pos: [0, H * 1.5, 0] }],
  },
  {
    text: "Stack a second blue 2x2 body brick",
    pieces: [{ shape: "box", color: BLUE, size: [1.6, H, 1.6], pos: [0, H * 2.5, 0] }],
  },
  {
    text: "Add the white 1x2 window brick on the front",
    pieces: [{ shape: "box", color: WHITE, size: [1.6, H, 0.8], pos: [0, H * 2, 1.2] }],
  },
  {
    text: "Add the orange cone nose on top",
    pieces: [{ shape: "cone", color: ORANGE, size: [1.6, 1.6, 1.6], pos: [0, H * 3 + 0.8, 0] }],
  },
  {
    text: "Add the two gray fin bricks, one on each side",
    pieces: [
      { shape: "box", color: GRAY, size: [0.8, H, 1.6], pos: [-2.0, H / 2, 0] },
      { shape: "box", color: GRAY, size: [0.8, H, 1.6], pos: [2.0, H / 2, 0] },
    ],
  },
];

const TAN: [number, number, number] = [0.91, 0.83, 0.66];
const BROWN: [number, number, number] = [0.42, 0.29, 0.18];
const ROOF: [number, number, number] = [0.78, 0.24, 0.2];
const CHIMNEY: [number, number, number] = [0.61, 0.29, 0.23];
const STONE: [number, number, number] = [0.79, 0.76, 0.71];
const LEAF: [number, number, number] = [0.18, 0.55, 0.28];
const PINK: [number, number, number] = [0.95, 0.36, 0.54];
const YELLOW: [number, number, number] = [1.0, 0.82, 0.25];

// House pieces are laid out on a 16 x 16 stud grid (gx, gy) centered on the baseplate.
// Heights use brick units: 1 brick = 1.2 stud-heights (0.96 cm), 1 plate = 0.4 (0.32 cm).
const U = 0.8;
function hb(color: [number, number, number], gx: number, gy: number, gz: number, w: number, d: number, h: number): Piece {
  return { shape: "box", color, size: [w * U, h * U, d * U], pos: [(gx + w / 2 - 8) * U, (gz + h / 2) * U, (gy + d / 2 - 8) * U] };
}
const B = 1.2, P = 0.4;

export const HOUSE: Step[] = [
  {
    text: "Lay the garden: path tiles, gray step, flower bed, and tree",
    pieces: [
      hb(GRAY, 5, 11, 0, 2, 1, P), hb(STONE, 5, 12, 0, 2, 3, 0.32), hb(BROWN, 8, 11, 0, 3, 1, P),
      hb(PINK, 8.25, 11.25, P, 0.5, 0.5, 0.35), hb(YELLOW, 9.25, 11.25, P, 0.5, 0.5, 0.35), hb(PINK, 10.25, 11.25, P, 0.5, 0.5, 0.35),
      hb(BROWN, 14, 7, 0, 1, 1, B * 3), hb(LEAF, 13, 6, B * 3, 3, 3, B), hb(LEAF, 13.5, 6.5, B * 4, 2, 2, B),
    ],
  },
  {
    text: "Build the first tan wall row, leaving a gap for the door",
    pieces: [
      hb(TAN, 4, 10, 0, 1, 1, B), hb(TAN, 7, 10, 0, 5, 1, B), hb(TAN, 11, 5, 0, 1, 5, B),
      hb(TAN, 4, 5, 0, 7, 1, B), hb(TAN, 4, 6, 0, 1, 4, B),
    ],
  },
  {
    text: "Set the brown door and two blue windows, then stack wall rows 2 to 4",
    pieces: [
      hb(BROWN, 5, 10.4, 0, 2, 0.1, B * 3), hb(BLUE, 8, 10.4, B, 2, 0.1, B * 3), hb(BLUE, 11.4, 7, B, 0.1, 2, B * 3),
      hb(TAN, 4, 10, B, 1, 1, B * 3), hb(TAN, 5, 10, B * 3, 2, 1, B), hb(TAN, 7, 10, B, 1, 1, B * 3), hb(TAN, 10, 10, B, 2, 1, B * 3),
      hb(TAN, 11, 5, B, 1, 2, B * 3), hb(TAN, 11, 9, B, 1, 1, B * 3), hb(TAN, 4, 5, B, 7, 1, B * 3), hb(TAN, 4, 6, B, 1, 4, B * 3),
    ],
  },
  {
    text: "Close the top tan wall row, then add the red roof plate",
    pieces: [
      hb(TAN, 4, 10, B * 4, 8, 1, B), hb(TAN, 4, 5, B * 4, 8, 1, B), hb(TAN, 4, 6, B * 4, 1, 4, B), hb(TAN, 11, 6, B * 4, 1, 4, B),
      hb(ROOF, 3, 4, B * 5, 10, 8, P),
    ],
  },
  {
    text: "Stack two red roof tiers and add the chimney",
    pieces: [hb(ROOF, 4, 5, B * 5 + P, 8, 6, B), hb(ROOF, 5, 6, B * 6 + P, 6, 4, B), hb(CHIMNEY, 10, 6, B * 6 + P, 1, 1, B * 2.4)],
  },
  {
    text: "Finish with the red 2x4 roof ridge brick on top",
    pieces: [hb(ROOF, 6, 7, B * 7 + P, 4, 2, B)],
  },
];

export const BUILDS: Record<string, Step[]> = { Rocket: ROCKET, House: HOUSE };

export class BuildFlow {
  screen: Screen = "picker";
  step = 0; // index of the current (not yet placed) step
  comingSoonName = "";
  buildName = "Rocket";
  steps: Step[];

  constructor(steps: Step[] = ROCKET) {
    this.steps = steps;
  }

  get total(): number {
    return this.steps.length;
  }

  /** Start one of the complete builds ("Rocket" or "House"). */
  chooseBuild(name: string): void {
    if (this.screen !== "picker" || !BUILDS[name]) return;
    this.buildName = name;
    this.steps = BUILDS[name];
    this.screen = "building";
    this.step = 0;
  }

  chooseRocket(): void {
    this.chooseBuild("Rocket");
  }

  chooseHouse(): void {
    this.chooseBuild("House");
  }

  chooseComingSoon(name: string): void {
    if (this.screen !== "picker") return;
    this.screen = "comingSoon";
    this.comingSoonName = name;
  }

  back(): void {
    if (this.screen !== "comingSoon") return;
    this.screen = "picker";
    this.comingSoonName = "";
  }

  /** Returns the pieces that just became solid (empty if ignored). */
  placed(): Piece[] {
    if (this.screen !== "building") return [];
    const done = this.steps[this.step].pieces;
    this.step += 1;
    if (this.step >= this.total) this.screen = "summary";
    return done;
  }

  restart(): void {
    if (this.screen !== "summary") return;
    this.screen = "picker";
    this.step = 0;
  }

  /** Pieces that should currently be solid on the model. */
  solidPieces(): Piece[] {
    const out: Piece[] = [];
    if (this.screen !== "building" && this.screen !== "summary") return out;
    for (let i = 0; i < this.step; i++) out.push(...this.steps[i].pieces);
    return out;
  }

  /** Pieces to show as translucent ghosts. */
  ghostPieces(): Piece[] {
    return this.screen === "building" ? this.steps[this.step].pieces : [];
  }

  dots(): string {
    let s = "";
    for (let i = 0; i < this.total; i++) s += i < this.step ? "●" : "○";
    return s;
  }

  stepCardText(): string {
    if (this.screen !== "building") return "";
    return `Step ${this.step + 1} of ${this.total}\n${this.steps[this.step].text}\n${this.dots()}`;
  }

  summaryText(): string {
    return `${this.buildName} complete!\n${this.total} of ${this.total} steps`;
  }

  comingSoonText(): string {
    return `${this.comingSoonName}\nComing soon`;
  }
}
