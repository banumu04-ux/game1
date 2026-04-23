import { GameObject3D } from './GameObject3D.js';

export class Catcher extends GameObject3D {
  constructor(scene) {
    super(scene);
    this.name = 'Catcher';
    this.isAnimating = false;
    this.animProgress = 0;
    this.animDuration = 2.0;
    this.startPos = new THREE.Vector3();
    this.targetPos = new THREE.Vector3();
    this.holdingCat = false;
    this.catRef = null;
    this.onComplete = null;
    this.createMesh();
  }

  createMesh() {
    this.mesh = new THREE.Group();

    // Body
    const bodyGeo = new THREE.BoxGeometry(0.6, 1.0, 0.4);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x2244aa });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.2;
    this.mesh.add(body);

    // Head
    const headGeo = new THREE.SphereGeometry(0.22, 12, 12);
    const headMat = new THREE.MeshLambertMaterial({ color: 0xffcc99 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.95;
    this.mesh.add(head);

    // Cap
    const capGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.12, 12);
    const capMat = new THREE.MeshLambertMaterial({ color: 0x224488 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 2.12;
    this.mesh.add(cap);
    const brimGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.03, 12);
    const brim = new THREE.Mesh(brimGeo, capMat);
    brim.position.y = 2.07;
    this.mesh.add(brim);

    // Arms
    const armGeo = new THREE.BoxGeometry(0.18, 0.7, 0.18);
    const armMat = new THREE.MeshLambertMaterial({ color: 0x2244aa });
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.45, 1.0, 0);
    leftArm.rotation.z = 0.3;
    this.mesh.add(leftArm);
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.45, 1.0, 0);
    rightArm.rotation.z = -0.3;
    this.mesh.add(rightArm);
    this.leftArm = leftArm;
    this.rightArm = rightArm;

    // Legs
    const legGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
    const legMat = new THREE.MeshLambertMaterial({ color: 0x333355 });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.15, 0.4, 0);
    this.mesh.add(leftLeg);
    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.15, 0.4, 0);
    this.mesh.add(rightLeg);

    this.mesh.visible = false;
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  startCatch(catPosition, cat, onComplete) {
    this.isAnimating = true;
    this.animProgress = 0;
    this.holdingCat = false;
    this.catRef = cat;
    this.onComplete = onComplete;

    // Start from edge of room
    this.startPos.set(catPosition.x + 5, catPosition.y, catPosition.z);
    this.targetPos.copy(catPosition);

    this.position.copy(this.startPos);
    this.mesh.visible = true;
    this.rotation.y = Math.atan2(
      this.targetPos.x - this.startPos.x,
      this.targetPos.z - this.startPos.z
    ) + Math.PI;
  }

  update(dt) {
    if (!this.isAnimating) return;

    this.animProgress += dt / this.animDuration;

    if (this.animProgress < 0.5) {
      // Walk to cat
      const t = this.animProgress / 0.5;
      this.position.lerpVectors(this.startPos, this.targetPos, t);

      // Walking animation
      if (this.leftArm) this.leftArm.rotation.z = 0.3 + Math.sin(this.animProgress * 20) * 0.3;
      if (this.rightArm) this.rightArm.rotation.z = -0.3 - Math.sin(this.animProgress * 20) * 0.3;
    } else if (this.animProgress < 0.6) {
      // Pick up cat
      if (!this.holdingCat && this.catRef) {
        this.holdingCat = true;
        this.catRef.hide();
        // Arms in holding position
        if (this.leftArm) this.leftArm.rotation.z = 0.8;
        if (this.rightArm) this.rightArm.rotation.z = -0.8;
      }
    } else if (this.animProgress < 1.0) {
      // Walk away
      const t = (this.animProgress - 0.6) / 0.4;
      this.position.lerpVectors(this.targetPos, this.startPos, t);
    } else {
      // Done
      this.isAnimating = false;
      this.mesh.visible = false;
      if (this.onComplete) this.onComplete();
    }

    super.update(dt);
  }
}