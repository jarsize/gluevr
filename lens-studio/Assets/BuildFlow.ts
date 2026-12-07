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


const GREEN: [number, number, number] = [0.25, 0.7, 0.35];
const TAN: [number, number, number] = [0.85, 0.72, 0.5];
const BROWN: [number, number, number] = [0.5, 0.3, 0.15];

// House: 6 steps on an 8x6 stud footprint (6.4 x 4.8 cm).
export const HOUSE: Step[] = [
  {
    text: "Add the green 8x6 garden plate",
    pieces: [{ shape: "box", color: GREEN, size: [6.4, 0.32, 4.8], pos: [0, 0.16, 0] }],
  },
  {
    text: "Build the tan back wall, 2 bricks high",
    pieces: [{ shape: "box", color: TAN, size: [6.4, H * 2, 0.8], pos: [0, 0.32 + H, -2.0] }],
  },
  {
    text: "Build the two tan side walls",
    pieces: [
      { shape: "box", color: TAN, size: [0.8, H * 2, 3.2], pos: [-2.8, 0.32 + H, -0.0] },
      { shape: "box", color: TAN, size: [0.8, H * 2, 3.2], pos: [2.8, 0.32 + H, -0.0] },
    ],
  },
  {
    text: "Add the front wall with the brown door",
    pieces: [
      { shape: "box", color: TAN, size: [2.4, H * 2, 0.8], pos: [-2.0, 0.32 + H, 2.0] },
      { shape: "box", color: TAN, size: [2.4, H * 2, 0.8], pos: [2.0, 0.32 + H, 2.0] },
      { shape: "box", color: BROWN, size: [1.6, H * 2, 0.8], pos: [0, 0.32 + H, 2.0] },
    ],
  },
  {
    text: "Add the two blue windows on the front",
    pieces: [
      { shape: "box", color: BLUE, size: [1.2, H, 0.2], pos: [-2.0, 0.32 + H, 2.5] },
      { shape: "box", color: BLUE, size: [1.2, H, 0.2], pos: [2.0, 0.32 + H, 2.5] },
    ],
  },
  {
    text: "Top it with the red roof",
    pieces: [{ shape: "cone", color: RED, size: [7.2, 2.4, 5.6], pos: [0, 0.32 + H * 2 + 1.2, 0] }],
  },
];

export const BUILDS: { [name: string]: Step[] } = { Rocket: ROCKET, House: HOUSE };

export class BuildFlow {
  screen: Screen = "picker";
  step = 0; // index of the current (not yet placed) step
  comingSoonName = "";
  steps: Step[];
  buildName = "Rocket";

  constructor(steps: Step[] = ROCKET) {
    this.steps = steps;
  }

  get total(): number {
    return this.steps.length;
  }

  chooseRocket(): void {
    this.chooseBuild("Rocket");
  }

  chooseBuild(name: string): void {
    if (this.screen !== "picker" || !BUILDS[name]) return;
    this.buildName = name;
    this.steps = BUILDS[name];
    this.screen = "building";
    this.step = 0;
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
