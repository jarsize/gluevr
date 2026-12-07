// GlueVRScene: builds the whole GlueVR scene in code and runs it.
// Setup in Lens Studio: add this component to one empty SceneObject and assign `material`
// (any material with a baseColor, e.g. an Unlit or PBR material). Nothing else is needed.
// Units are centimeters. Camera starts at the origin looking down -Z.
// Every button is a box with a collider + SIK Interactable, so pinch works on Spectacles
// and mouse clicks work in Interactive Preview.

import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { BuildFlow, Piece } from "./BuildFlow";

type RGB = [number, number, number];

@component
export class GlueVRScene extends BaseScriptComponent {
  @input
  @allowUndefined
  material: Material; // optional: if empty, uses the material of a RenderMeshVisual on this object (e.g. add this to a Box)
  @input textSize: number = 48; // tune if labels look too big/small
  @input modelScale: number = 1.0; // 1 = real brick size
  @input ghostAlpha: number = 0.45;

  private flow = new BuildFlow();
  private boxMesh: RenderMesh;
  private coneMesh: RenderMesh;
  private root: SceneObject;
  private picker: SceneObject;
  private comingSoon: SceneObject;
  private stepCard: SceneObject;
  private summary: SceneObject;
  private modelRoot: SceneObject;
  private comingSoonText: Text;
  private stepText: Text;
  private summaryText: Text;
  private solids: SceneObject[] = [];
  private ghosts: SceneObject[] = [];

  onAwake() {
    this.boxMesh = this.makeBox();
    this.coneMesh = this.makeCone(24);
    this.createEvent("OnStartEvent").bind(() => this.build());
  }

  // ---------- scene ----------
  private build() {
    if (!this.material) {
      const own = this.getSceneObject().getComponent("Component.RenderMeshVisual") as RenderMeshVisual;
      if (own) {
        this.material = own.mainMaterial;
        own.enabled = false;
      } else {
        print("[GlueVR] Assign a material or put this script on a Box");
        return;
      }
    }
    // Hide the template's example content so only GlueVR shows.
    const me = this.getSceneObject();
    for (let i = 0; i < global.scene.getRootObjectsCount(); i++) {
      const o = global.scene.getRootObject(i);
      let mine = false;
      for (let p: SceneObject = me; p; p = p.getParent()) if (p === o) mine = true;
      if (!mine && o.name.toLowerCase().indexOf("example") >= 0) o.enabled = false;
    }
    this.getSceneObject().getTransform().setWorldPosition(vec3.zero());
    this.getSceneObject().getTransform().setWorldScale(vec3.one());
    this.getSceneObject().getTransform().setWorldRotation(quat.quatIdentity());
    this.root = this.obj("GlueVR", this.getSceneObject(), new vec3(0, 0, 0));

    // Picker: three big tiles at eye level
    this.picker = this.obj("Picker", this.root, new vec3(0, -6, -60));
    this.label(this.picker, "GlueVR · pick a build", new vec3(0, 6.5, 0), 0.6);
    this.button(this.picker, "Rocket", new vec3(-13.5, 0, 0), new vec3(8, 7, 1), [0.25, 0.45, 0.9], () => this.flow.chooseBuild("Rocket"));
    this.button(this.picker, "House", new vec3(-4.5, 0, 0), new vec3(8, 7, 1), [0.85, 0.35, 0.25], () => this.flow.chooseBuild("House"));
    this.button(this.picker, "Car", new vec3(4.5, 0, 0), new vec3(8, 7, 1), [0.3, 0.3, 0.38], () => this.flow.chooseComingSoon("Car"));
    this.button(this.picker, "Bridge", new vec3(13.5, 0, 0), new vec3(8, 7, 1), [0.3, 0.3, 0.38], () => this.flow.chooseComingSoon("Bridge"));

    // Coming soon card
    this.comingSoon = this.obj("ComingSoon", this.root, new vec3(0, -6, -60));
    this.panel(this.comingSoon, new vec3(0, 2, -0.6), new vec3(20, 9, 0.5), [0.15, 0.15, 0.2]);
    this.comingSoonText = this.label(this.comingSoon, "", new vec3(0, 2, 0.2), 1);
    this.button(this.comingSoon, "Back", new vec3(0, -6.5, 0), new vec3(10, 4, 1), [0.25, 0.45, 0.9], () => this.flow.back());

    // Stand-in baseplate (slightly below eye level) and model root on its top
    const plateCenter = new vec3(-7, -12, -55);
    const plate = this.mesh("Baseplate", this.root, this.boxMesh, plateCenter, new vec3(16, 1, 16), [0.12, 0.35, 0.2], 1);
    this.modelRoot = this.obj("Model", this.root, new vec3(plateCenter.x, plateCenter.y + 0.5, plateCenter.z));
    this.modelRoot.getTransform().setLocalScale(vec3.one().uniformScale(this.modelScale));

    // Step card + Placed button, to the right of the baseplate
    this.stepCard = this.obj("StepCard", this.root, new vec3(9, -1, -58));
    this.panel(this.stepCard, new vec3(0, 0, -0.6), new vec3(15, 8, 0.5), [0.15, 0.15, 0.2]);
    this.stepText = this.label(this.stepCard, "", new vec3(0, 0, 0.2), 0.5);
    this.button(this.stepCard, "Placed", new vec3(0, -7, 0), new vec3(11, 4.5, 1), [0.2, 0.75, 0.5], () => {
      this.flow.placed().forEach((p) => this.solids.push(this.brick(p, false)));
    });

    // Summary card, same anchor
    this.summary = this.obj("Summary", this.root, new vec3(9, -1, -58));
    this.panel(this.summary, new vec3(0, 0, -0.6), new vec3(15, 8, 0.5), [0.15, 0.15, 0.2]);
    this.summaryText = this.label(this.summary, "", new vec3(0, 0, 0.2), 0.5);
    this.button(this.summary, "Restart", new vec3(0, -7, 0), new vec3(11, 4.5, 1), [0.25, 0.45, 0.9], () => {
      this.flow.restart();
      this.clear(this.solids);
    });

    this.render();
  }

  private render() {
    const s = this.flow.screen;
    // Hide by moving off-screen instead of disabling, so SIK interactables stay registered.
    this.show(this.picker, s === "picker");
    this.show(this.comingSoon, s === "comingSoon");
    this.show(this.stepCard, s === "building");
    this.show(this.summary, s === "summary");
    if (s === "comingSoon") this.comingSoonText.text = this.flow.comingSoonText();
    if (s === "building") this.stepText.text = this.flow.stepCardText();
    if (s === "summary") this.summaryText.text = this.flow.summaryText();
    this.clear(this.ghosts);
    this.flow.ghostPieces().forEach((p) => this.ghosts.push(this.brick(p, true)));
    print("[GlueVR] screen=" + s + " step=" + this.flow.step);
  }

  // ---------- helpers ----------
  private homes = new Map<SceneObject, vec3>();
  private show(o: SceneObject, on: boolean) {
    const t = o.getTransform();
    if (!this.homes.has(o)) this.homes.set(o, t.getLocalPosition());
    const h = this.homes.get(o);
    t.setLocalPosition(on ? h : new vec3(h.x, h.y - 1000, h.z));
  }
  private obj(name: string, parent: SceneObject, pos: vec3): SceneObject {
    const o = global.scene.createSceneObject(name);
    o.setParent(parent);
    o.getTransform().setLocalPosition(pos);
    return o;
  }

  private mat(color: RGB, alpha: number): Material {
    const m = this.material.clone();
    m.mainPass.baseColor = new vec4(color[0], color[1], color[2], alpha);
    if (alpha < 1) {
      m.mainPass.blendMode = BlendMode.Normal;
      m.mainPass.depthWrite = false;
    }
    return m;
  }

  private mesh(name: string, parent: SceneObject, mesh: RenderMesh, pos: vec3, size: vec3, color: RGB, alpha: number): SceneObject {
    const o = this.obj(name, parent, pos);
    o.getTransform().setLocalScale(size);
    const r = o.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    r.mesh = mesh;
    r.mainMaterial = this.mat(color, alpha);
    return o;
  }

  private panel(parent: SceneObject, pos: vec3, size: vec3, color: RGB): SceneObject {
    return this.mesh("Panel", parent, this.boxMesh, pos, size, color, 1);
  }

  private label(parent: SceneObject, text: string, pos: vec3, scale: number): Text {
    const o = this.obj("Label", parent, pos);
    o.getTransform().setLocalScale(vec3.one().uniformScale(scale));
    const t = o.createComponent("Component.Text") as Text;
    t.text = text;
    t.size = Math.max(this.textSize, 40);
    t.horizontalAlignment = HorizontalAlignment.Center;
    t.verticalAlignment = VerticalAlignment.Center;
    t.textFill.color = new vec4(1, 1, 1, 1);
    t.horizontalOverflow = HorizontalOverflow.Overflow;
    t.verticalOverflow = VerticalOverflow.Overflow;
    t.depthTest = false; // always draw labels on top of their panels
    t.renderOrder = 100;
    return t;
  }

  private button(parent: SceneObject, text: string, pos: vec3, size: vec3, color: RGB, onPinch: () => void) {
    const o = this.obj("Button_" + text, parent, pos);
    const vis = this.mesh("Face", o, this.boxMesh, vec3.zero(), size, color, 1);
    this.label(o, text, new vec3(0, 0, size.z / 2 + 0.2), 1);

    const col = o.createComponent("Physics.ColliderComponent") as ColliderComponent;
    const shape = Shape.createBoxShape();
    shape.size = size;
    col.shape = shape;

    const it = o.createComponent(Interactable.getTypeName()) as Interactable;
    const r = vis.getComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    const base = new vec4(color[0], color[1], color[2], 1);
    const hi = new vec4(Math.min(1, color[0] + 0.25), Math.min(1, color[1] + 0.25), Math.min(1, color[2] + 0.25), 1);
    it.onHoverEnter.add(() => (r.mainMaterial.mainPass.baseColor = hi));
    it.onHoverExit.add(() => (r.mainMaterial.mainPass.baseColor = base));
    it.onTriggerEnd.add(() => {
      // Let SIK finish the pinch before the button is hidden, or later pinches can stop registering.
      r.mainMaterial.mainPass.baseColor = base;
      const ev = this.createEvent("DelayedCallbackEvent");
      ev.bind(() => {
        onPinch();
        this.render();
      });
      ev.reset(0.15);
    });
  }

  private brick(p: Piece, ghost: boolean): SceneObject {
    const k = ghost ? 1.08 : 1;
    const c: RGB = ghost
      ? [Math.min(1, p.color[0] * 1.2), Math.min(1, p.color[1] * 1.2), Math.min(1, p.color[2] * 1.2)]
      : p.color;
    return this.mesh(
      ghost ? "Ghost" : "Brick",
      this.modelRoot,
      p.shape === "cone" ? this.coneMesh : this.boxMesh,
      new vec3(p.pos[0], p.pos[1] + (ghost ? 0.6 : 0), p.pos[2]),
      new vec3(p.size[0] * k, p.size[1] * k, p.size[2] * k),
      c,
      ghost ? this.ghostAlpha : 1
    );
  }

  private clear(list: SceneObject[]) {
    list.forEach((o) => o.destroy());
    list.length = 0;
  }

  // ---------- generated meshes (unit size, centered) ----------
  private newBuilder(): MeshBuilder {
    const mb = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal", components: 3, normalized: true },
      { name: "texture0", components: 2 },
    ]);
    mb.topology = MeshTopology.Triangles;
    mb.indexType = MeshIndexType.UInt16;
    return mb;
  }

  private makeBox(): RenderMesh {
    const mb = this.newBuilder();
    const faces: number[][] = [
      [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
    ];
    let i = 0;
    for (const n of faces) {
      const nv = new vec3(n[0], n[1], n[2]);
      const u = Math.abs(n[1]) > 0 ? new vec3(1, 0, 0) : new vec3(0, 1, 0);
      const v = nv.cross(u);
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const cc of corners) {
        const p = nv.uniformScale(0.5).add(u.uniformScale(0.5 * cc[0])).add(v.uniformScale(0.5 * cc[1]));
        mb.appendVerticesInterleaved([p.x, p.y, p.z, n[0], n[1], n[2], (cc[0] + 1) / 2, (cc[1] + 1) / 2]);
      }
      // both windings so faces render regardless of culling
      mb.appendIndices([i, i + 1, i + 2, i, i + 2, i + 3, i, i + 2, i + 1, i, i + 3, i + 2]);
      i += 4;
    }
    mb.updateMesh();
    return mb.getMesh();
  }

  private makeCone(seg: number): RenderMesh {
    const mb = this.newBuilder();
    // apex, then base ring, then base center
    mb.appendVerticesInterleaved([0, 0.5, 0, 0, 1, 0, 0.5, 1]);
    for (let s = 0; s < seg; s++) {
      const a = (s / seg) * Math.PI * 2;
      const x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5;
      mb.appendVerticesInterleaved([x, -0.5, z, x * 2, 0.5, z * 2, s / seg, 0]);
    }
    mb.appendVerticesInterleaved([0, -0.5, 0, 0, -1, 0, 0.5, 0.5]);
    const center = seg + 1;
    for (let s = 0; s < seg; s++) {
      const a = 1 + s, b = 1 + ((s + 1) % seg);
      mb.appendIndices([0, a, b, 0, b, a, center, a, b, center, b, a]);
    }
    mb.updateMesh();
    return mb.getMesh();
  }
}
