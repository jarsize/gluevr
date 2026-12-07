# GlueVR (SPECS Lens) · gluevr.com

A hands-free brick-building guide for Spectacles. Pick Rocket, follow the translucent ghost brick, pinch **Placed**, and the rocket grows step by step. Car and Bridge are coming soon tiles.

- `Assets/Scripts/BuildFlow.ts`: build logic and rocket steps (pure TypeScript, tested)
- `Assets/Scripts/GlueVR.ts`: Lens component that wires the logic to the scene (SIK Interactable)
- `tests/buildflow.test.ts`: one test per done criterion: `node --experimental-strip-types --test tests/buildflow.test.ts`
- `devpost/`: design brief and Devpost description

## Scene setup (about 30 to 45 min in Lens Studio)

Units are centimeters. The camera starts at the origin looking down -Z.

1. **New project** from the **Spectacles Base Template** (it includes SIK). Install **Spectacles UI Kit** from the Asset Library if you want its styled buttons.
2. Copy `Assets/Scripts/*.ts` into the project's Assets.
3. **Materials**: `SolidMat` (Unlit or PBR, opaque) and `GhostMat` (Unlit, Blend Mode **Normal**, Depth Write off).
4. **Prefabs**: a `Brick` prefab (Box mesh, 1x1x1 cm, centered, RenderMeshVisual on the root) and a `Cone` prefab (cone mesh, about 1 cm, centered). If there is no cone primitive, use a 4-sided pyramid or a scaled-down cylinder. Do not use branded brick assets.
5. **Scene objects** (empty `App` object holds the script):
   - `Baseplate`: Box at (0, -30, -60), scale (32, 1, 32), dark green or gray.
   - `ModelRoot`: empty object (not a child of the baseplate) at (0, -29.5, -60), the baseplate's top-center. Bricks spawn here.
   - `Picker` at (0, 0, -60): three buttons ~25 cm wide side by side (x = -28, 0, 28), labeled Rocket / Car / Bridge.
   - `ComingSoon` at (0, 0, -60): a Text and a `Back` button.
   - `StepCard` at (25, -22, -60) (about 15 cm right of the baseplate edge): a light Text ~30x18 cm and a `Placed` button ~18 cm wide right under it.
   - `Summary` at the same spot: a Text and a `Restart` button.
   - Every button needs a **SIK Interactable + collider**. UI Kit buttons and SIK PinchButtons already have one. Use light text colors (black renders as clear).
6. Add the `GlueVR` component to `App` and fill every input. Check the Logger: it prints `[GlueVR] Missing Interactable on ...` for any button that isn't set up.
7. Open **Interactive Preview** and click through: Rocket → six Placed → Restart, then Car → Back and Bridge → Back.

## Not in this version
No real baseplate or piece recognition (Placed stands in for it), no voice, saved builds, inventory scanning, network calls, or tracking of people.
