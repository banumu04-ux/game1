import { GameObject3D } from './GameObject3D.js';

export class Cat extends GameObject3D {
  constructor(scene, roomPosition) {
    super(scene);
    this.name = 'Cat';
    this.isVisible = false;
    this.animTime = 0;
    this.tailAngle = 0;
    this.roomPosition = roomPosition || new THREE.Vector3();
    this.catParts = {};
    this.createMesh();
  }

  createMesh() {
    this.mesh = new THREE.Group();

    // Body
    const bodyGeo = new THREE.BoxGeometry(0.6, 0.4, 0.9);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0xff8833 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.4;
    this.mesh.add(body);
    this.catParts.body = body;

    // Head
    const headGeo = new THREE.BoxGeometry(0.45, 0.4, 0.4);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.set(0, 0.6, 0.55);
    this.mesh.add(head);
    this.catParts.head = head;

    // Ears
    const earGeo = new THREE.ConeGeometry(0.08, 0.18, 4);
    const earMat = new THREE.MeshLambertMaterial({ color: 0xff6622 });
    const leftEar = new THREE.Mesh(earGeo, earMat);
    leftEar.position.set(-0.13, 0.88, 0.55);
    this.mesh.add(leftEar);
    const rightEar = new THREE.Mesh(earGeo, earMat);
    rightEar.position.set(0.13, 0.88, 0.55);
    this.mesh.add(rightEar);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.05, 8, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x44ff44 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.1, 0.65, 0.76);
    this.mesh.add(leftEye);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.1, 0.65, 0.76);
    this.mesh.add(rightEye);

    // Nose
    const noseGeo = new THREE.SphereGeometry(0.03, 8, 8);
    const noseMat = new THREE.MeshLambertMaterial({ color: 0xff6699 });
    const nose = new THREE.Mesh(noseGeo, noseMat);
    nose.position.set(0, 0.57, 0.78);
    this.mesh.add(nose);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8);
    const legMat = new THREE.MeshLambertMaterial({ color: 0xff8833 });
    const positions = [
      [-0.2, 0.15, 0.3],
      [0.2, 0.15, 0.3],
      [-0.2, 0.15, -0.3],
      [0.2, 0.15, -0.3]
    ];
    this.catParts.legs = [];
    positions.forEach(pos => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(pos[0], pos[1], pos[2]);
      this.mesh.add(leg);
      this.catParts.legs.push(leg);
    });

    // Tail
    const tailGeo = new THREE.CylinderGeometry(0.04, 0.02, 0.6, 8);
    const tail = new THREE.Mesh(tailGeo, bodyMat);
    tail.position.set(0, 0.5, -0.6);
    tail.rotation.x = -Math.PI / 4;
    this.mesh.add(tail);
    this.catParts.tail = tail;

    this.mesh.visible = false;
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  show(roomPos) {
    this.isVisible = true;
    this.animTime = 0;
    // Random position in the room
    const x = (Math.random() - 0.5) * 4;
    const z = (Math.random() - 0.5) * 4;
    this.position.set(
      roomPos.x + x,
      roomPos.y,
      roomPos.z + z
    );
    this.rotation.y = Math.random() * Math.PI * 2;
    this.mesh.visible = true;
  }

  hide() {
    this.isVisible = false;
    this.mesh.visible = false;
  }

  update(dt) {
    if (!this.isVisible) return;

    this.animTime += dt;

    // Tail wagging
    if (this.catParts.tail) {
      this.catParts.tail.rotation.z = Math.sin(this.animTime * 4) * 0.4;
    }

    // Slight body bob
    if (this.catParts.body) {
      this.catParts.body.position.y = 0.4 + Math.sin(this.animTime * 2) * 0.02;
    }

    // Head look around
    if (this.catParts.head) {
      this.catParts.head.rotation.y = Math.sin(this.animTime * 1.5) * 0.2;
    }

    super.update(dt);
  }
}