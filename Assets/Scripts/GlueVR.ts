// GlueVR: wires BuildFlow to the scene.
// Every button is any SceneObject with a SIK Interactable (UI Kit buttons and SIK PinchButtons both have one),
// so pinches work on Spectacles and with the mouse in Interactive Preview.

import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { BuildFlow, Piece } from "./BuildFlow";

@component
export class GlueVR extends BaseScriptComponent {
  @input pickerRoot: SceneObject;
  @input rocketTile: SceneObject;
  @input @allowUndefined houseTile: SceneObject; // optional: House build tile
  @input carTile: SceneObject;
  @input bridgeTile: SceneObject;

  @input comingSoonRoot: SceneObject;
  @input comingSoonText: Text;
  @input backButton: SceneObject;

  @input stepCardRoot: SceneObject; // step card + Placed button live under this
  @input stepText: Text;
  @input placedButton: SceneObject;

  @input summaryRoot: SceneObject; // same anchor as the step card
  @input summaryText: Text;
  @input restartButton: SceneObject;

  @input modelRoot: SceneObject; // child of the baseplate, at its top-center
  @input brickPrefab: ObjectPrefab; // 1 cm box, centered, RenderMeshVisual on root
  @input conePrefab: ObjectPrefab; // 1 cm cone, centered, RenderMeshVisual on root
  @input solidMaterial: Material; // opaque unlit/PBR
  @input ghostMaterial: Material; // transparent (Blend Mode: Normal or Add)

  @input ghostAlpha: number = 0.45;
  @input ghostLift: number = 0.6; // cm the ghost hovers above its spot

  private flow = new BuildFlow();
  private solids: SceneObject[] = [];
  private ghosts: SceneObject[] = [];

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.start());
  }

  private start() {
    this.onPinch(this.rocketTile, () => this.flow.chooseRocket());
    if (this.houseTile) this.onPinch(this.houseTile, () => this.flow.chooseHouse());
    this.onPinch(this.carTile, () => this.flow.chooseComingSoon("Car"));
    this.onPinch(this.bridgeTile, () => this.flow.chooseComingSoon("Bridge"));
    this.onPinch(this.backButton, () => this.flow.back());
    this.onPinch(this.placedButton, () => {
      const done = this.flow.placed();
      done.forEach((p) => this.solids.push(this.spawn(p, false)));
    });
    this.onPinch(this.restartButton, () => {
      this.flow.restart();
      this.clear(this.solids);
    });
    this.render();
  }

  private onPinch(obj: SceneObject, fn: () => void) {
    const it = obj ? (obj.getComponent(Interactable.getTypeName()) as Interactable) : null;
    if (!it) {
      print("[GlueVR] Missing Interactable on " + (obj ? obj.name : "(unset input)"));
      return;
    }
    it.onTriggerEnd.add(() => {
      fn();
      this.render();
    });
  }

  private render() {
    const s = this.flow.screen;
    this.pickerRoot.enabled = s === "picker";
    this.comingSoonRoot.enabled = s === "comingSoon";
    this.stepCardRoot.enabled = s === "building";
    this.summaryRoot.enabled = s === "summary";

    if (s === "comingSoon") this.comingSoonText.text = this.flow.comingSoonText();
    if (s === "building") this.stepText.text = this.flow.stepCardText();
    if (s === "summary") this.summaryText.text = this.flow.summaryText();

    this.clear(this.ghosts);
    this.flow.ghostPieces().forEach((p) => this.ghosts.push(this.spawn(p, true)));
  }

  private spawn(p: Piece, ghost: boolean): SceneObject {
    const prefab = p.shape === "cone" ? this.conePrefab : this.brickPrefab;
    const so = prefab.instantiate(this.modelRoot);
    so.name = (ghost ? "Ghost_" : "Brick_") + p.shape;
    const t = so.getTransform();
    const grow = ghost ? 1.08 : 1.0;
    t.setLocalScale(new vec3(p.size[0] * grow, p.size[1] * grow, p.size[2] * grow));
    t.setLocalPosition(new vec3(p.pos[0], p.pos[1] + (ghost ? this.ghostLift : 0), p.pos[2]));

    const rmv = so.getComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    if (rmv) {
      const mat = (ghost ? this.ghostMaterial : this.solidMaterial).clone();
      // Additive display: brighten ghosts so they read as light, keep them translucent.
      const k = ghost ? 1.2 : 1.0;
      mat.mainPass.baseColor = new vec4(
        Math.min(1, p.color[0] * k),
        Math.min(1, p.color[1] * k),
        Math.min(1, p.color[2] * k),
        ghost ? this.ghostAlpha : 1.0
      );
      rmv.mainMaterial = mat;
    }
    return so;
  }

  private clear(list: SceneObject[]) {
    list.forEach((o) => o.destroy());
    list.length = 0;
  }
}
