# GlueVR (SPECS Lens) · gluevr.com

A hands-free brick-building guide for Spectacles. Pick **Rocket** or **House**, follow the translucent ghost brick, pinch **Placed**, and the model grows step by step. Both are complete six-step builds at true brick scale (1 stud = 0.8 cm, 1 brick = 0.96 cm). Car and Bridge are coming soon tiles.

- `Assets/Scripts/BuildFlow.ts`: build logic plus the Rocket and House steps (pure TypeScript, tested)
- `Assets/Scripts/GlueVR.ts`: Lens component that wires the logic to the scene (SIK Interactable)
- `tests/buildflow.test.ts`: one test per done criterion, plus House tests: `node --experimental-strip-types --test tests/buildflow.test.ts`
- `devpost/`: design brief and Devpost description

## Scene setup (5 minutes)

1. In Lens Studio 5.25+, create a project from **SPECS → Base Template** (or Base Template With Examples; example content is hidden automatically).
2. Import `Assets/Scripts/BuildFlow.ts` and `Assets/Scripts/GlueVRScene.ts`.
3. Add a **Box** to the scene, then drag `GlueVRScene` onto it.
4. Create an **Unlit** material and assign it to the component's **Material** field.
5. Open Interactive Preview and click: Rocket → Placed ×6 → Restart; House → Placed ×6 → Restart; Car → Back; Bridge → Back.

`GlueVRScene.ts` builds everything in code: picker tiles, cards, baseplate, ghost and solid bricks, and SIK Interactable + collider pinch targets. Layout fits the SPECS display field of view at about 55–60 cm.
`GlueVR.ts` is an older inspector-wired version, kept for reference.

## Tested
- Logic: 7/7 tests pass (`tests/`): the 5 done criteria plus 2 House tests.
- Interactive Preview (Lens Studio 5.25.1, Dec 7 2026): Rocket loop verified by mouse pinch. House build added Dec 7; verify it in Interactive Preview.
- Not tested on real SPECS glasses: hand-tracking feel with bricks in hand, and ghost readability on the real display.

## Not in this version
No real baseplate or piece recognition (Placed stands in for it), no voice, saved builds, inventory scanning, network calls, or tracking of people.
