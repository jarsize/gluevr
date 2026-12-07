// Logic tests for the five done criteria. Run: node --experimental-strip-types --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { BuildFlow } from "../Assets/Scripts/BuildFlow.ts";

test("DC1: picker first; Rocket hides picker and shows Step 1 of 6", () => {
  const f = new BuildFlow();
  assert.equal(f.screen, "picker");
  f.chooseRocket();
  assert.equal(f.screen, "building");
  assert.match(f.stepCardText(), /^Step 1 of 6/);
});

test("DC2: step 1 ghost is red, centered on baseplate, matches card text", () => {
  const f = new BuildFlow();
  f.chooseRocket();
  const g = f.ghostPieces();
  assert.equal(g.length, 1);
  const [r, gr, b] = g[0].color;
  assert.ok(r > 0.8 && gr < 0.4 && b < 0.4, "red");
  assert.equal(g[0].pos[0], 0);
  assert.equal(g[0].pos[2], 0);
  assert.match(f.stepCardText(), /red/);
});

test("DC3: Placed advances exactly one step, dots update, piece solid, new ghost", () => {
  const f = new BuildFlow();
  f.chooseRocket();
  const before = f.ghostPieces()[0];
  const done = f.placed();
  assert.deepEqual(done, [before]);
  assert.equal(f.step, 1);
  assert.match(f.stepCardText(), /^Step 2 of 6/);
  assert.equal(f.dots(), "●○○○○○");
  assert.deepEqual(f.solidPieces(), [before]);
  const next = f.ghostPieces()[0];
  assert.notDeepEqual(next.color, before.color);
  assert.notDeepEqual(next.pos, before.pos);
  assert.match(f.stepCardText(), /blue/);
});

test("DC4: Car/Bridge show coming soon; Back returns to picker", () => {
  for (const name of ["Car", "Bridge"]) {
    const f = new BuildFlow();
    f.chooseComingSoon(name);
    assert.equal(f.screen, "comingSoon");
    assert.match(f.comingSoonText(), new RegExp(`${name}\\nComing soon`));
    assert.equal(f.ghostPieces().length, 0);
    f.back();
    assert.equal(f.screen, "picker");
  }
});

test("DC5: final Placed shows summary; Restart returns to picker and clears model", () => {
  const f = new BuildFlow();
  f.chooseRocket();
  for (let i = 0; i < 6; i++) f.placed();
  assert.equal(f.screen, "summary");
  assert.match(f.summaryText(), /Rocket complete!\n6 of 6 steps/);
  assert.equal(f.solidPieces().length, 7); // 6 steps, step 6 has two fins
  assert.equal(f.ghostPieces().length, 0);
  f.placed(); // extra pinch ignored
  assert.equal(f.step, 6);
  f.restart();
  assert.equal(f.screen, "picker");
  assert.equal(f.solidPieces().length, 0);
});

test("House: six steps end to end, summary names the house", () => {
  const f = new BuildFlow();
  f.chooseHouse();
  assert.equal(f.screen, "building");
  assert.match(f.stepCardText(), /^Step 1 of 6/);
  for (let i = 0; i < 6; i++) assert.ok(f.placed().length > 0);
  assert.equal(f.screen, "summary");
  assert.match(f.summaryText(), /House complete!\n6 of 6 steps/);
  f.restart();
  f.chooseRocket();
  assert.match(f.stepCardText(), /red/);
});

test("House pieces stay on the 16 cm baseplate", () => {
  const f = new BuildFlow();
  f.chooseHouse();
  for (const s of f.steps) for (const p of s.pieces) {
    assert.ok(Math.abs(p.pos[0]) + p.size[0] / 2 <= 8.01);
    assert.ok(Math.abs(p.pos[2]) + p.size[2] / 2 <= 8.01);
  }
});
