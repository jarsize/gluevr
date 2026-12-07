<!-- Seed brief from John. Re-run the plan-lens skill (challengepost/learn-specs) to regenerate this file in the skill format if required. -->

# Design brief: GlueVR (formerly Brick Build Buddy)

The one spatial moment

You are building a small brick rocket on a baseplate, with loose bricks in both hands. A step card
floats beside the baseplate at arm's length: "Step 3 of 6: Add the blue 2x2 body brick." A
translucent ghost brick hovers where the next piece belongs. You place the real brick, pinch the
big Placed button without putting anything down, and the next ghost brick appears.


Why it belongs on glasses

Uses: all three. Shares your view (the real version would recognize the baseplate and the
build in front of you). Draws in the world (the step card and ghost brick sit beside and above
the actual build, at real size). Leaves your body free (both hands stay on the bricks, eyes stay
on the model).
Why it is better than phone or paper: paper instructions mean looking away, finding your
place again, and flipping pages with bricks in your hands. A phone means unlocking,
scrolling, and propping it where you can see it. Glasses keep the next piece and its target spot
in the build itself.


Product or overlay

Type: overlay. It responds to a physical build in front of you.
What the real version would sense: the camera recognizes the baseplate, the current model,
and which piece was just placed, then advances automatically.
Stand-in for the preview: a simple baseplate box on a table, a hard-coded rocket build, ghost
bricks showing the next placement, and a big Placed button that fakes recognition.


Where things live

Where the user is looking during the main task: down at the baseplate on a table, roughly 50
to 80 cm away, slightly below eye level.
Build picker: three big tiles (Rocket, Car, Bridge) floating at eye level, about 60 cm away, each
about 25 cm wide. Shows at start. Only Rocket is built end to end; Car and Bridge show a
coming soon card.
Stand-in baseplate: a flat box about 32 cm wide and 32 cm deep on the table in front of the
user, 60 cm away.
    Ghost brick: a translucent colored box or cone hovering just above the spot where the next
piece goes on the model. Changes color, size, and position each step.
Step card: anchored about 15 cm to the right of the baseplate, same height as the build,
about 30 cm wide and 18 cm tall. Shows step number, next piece name, and progress dots.
Placed button: directly under the step card, about 18 cm wide, big enough to pinch without
precision.
Summary card: replaces the step card at the end, same anchor and size.


Hands and input

Choose a build: pinch on a picker tile.
Confirm a piece is placed: pinch on Placed.
Restart: pinch on Restart on the summary card.
Targets are big and highlight when aimed at.
No voice in this version; every action is a pinch on a big button.


Rocket build steps

1. Red 2x4 base brick in the center of the baseplate.
2. Blue 2x2 body brick on top of the base.
3. Second blue 2x2 body brick stacked on the first.
4. White 1x2 window brick on the front of the body.
5. Orange cone nose piece on top.
6. Two gray fin bricks, one on each side of the base.

Each step shows the matching ghost piece in the right color and rough size before Placed is
pinched. Placed bricks stay visible as solid pieces so the rocket grows step by step.


When things show

Build picker: shows at start, hides when Rocket is chosen. Car and Bridge show a coming
soon card with a Back button.
Ghost brick: shows for the current step, hides when Placed is pinched, then the next ghost
appears.
Step card and Placed button: show after Rocket is chosen, stay until the last step is done.
Summary card: shows after the final Placed, hides on Restart.
If something needs attention out of view: none. Everything happens where the user is already
looking.
Done criteria

1. The build picker shows three tiles, and pinching Rocket hides the picker and shows the step
card with Step 1 of 6.
2. The ghost brick for step 1 is red, sits over the center of the baseplate, and matches the step
card text.
3. Pinching Placed advances exactly one step, updates the progress dots, turns the placed piece
solid, and shows the next ghost brick in the new color and position.
4. Pinching Car or Bridge shows a coming soon card, and Back returns to the picker.
5. After the final Placed, a summary card shows Rocket complete and total steps, with a Restart
button that returns to the build picker and clears the model.


Out of scope

Real baseplate or piece recognition. The Placed button stands in for it.
Full Car and Bridge guides. Those tiles show coming soon only.
Piece inventory scanning, saved builds, voice control, and any network calls.


Risks and open questions

Real hand-tracking feel with bricks in both hands is unproven in preview; only real glasses can
answer it.
Whether ghost bricks read clearly at 60 to 80 cm on the real display is unproven; preview can
only approximate it.
Six steps is short for a real build. It is the right size for a same-day demo and proves the full
loop.
