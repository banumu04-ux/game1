import { GameObject3D } from './GameObject3D.js';

export class Room extends GameObject3D {
  constructor(scene, config) {
    super(scene);
    this.name = config.name || 'Room';
    this.roomId = config.id;
    this.label = config.label;
    this.color = config.color;
    this.floorColor = config.floorColor || 0x333344;
    this.hasCat = false;
    this.catTimer = 0;
    this.catTimeout = 0;
    this.furnitureItems = [];
    this.createMesh();
  }

  createMesh() {
    this.mesh = new THREE.Group();

    // Floor
    const floorGeo = new THREE.PlaneGeometry(8, 8);
    const floorMat = new THREE.MeshLambertMaterial({ color: this.floorColor });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    this.mesh.add(floor);

    // Back wall
    const wallGeo = new THREE.PlaneGeometry(8, 4);
    const wallMat = new THREE.MeshLambertMaterial({ color: this.color, side: THREE.DoubleSide });
    const backWall = new THREE.Mesh(wallGeo, wallMat);
    backWall.position.set(0, 2, -4);
    this.mesh.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(wallGeo, wallMat.clone());
    leftWall.position.set(-4, 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    this.mesh.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(wallGeo, wallMat.clone());
    rightWall.position.set(4, 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    this.mesh.add(rightWall);

    // Ceiling with light fixture
    const ceilGeo = new THREE.PlaneGeometry(8, 8);
    const ceilMat = new THREE.MeshLambertMaterial({ color: 0x444455, side: THREE.DoubleSide });
    const ceiling = new THREE.Mesh(ceilGeo, ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 4;
    this.mesh.add(ceiling);

    // Ceiling light
    const lightFixGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
    const lightFixMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
    const lightFix = new THREE.Mesh(lightFixGeo, lightFixMat);
    lightFix.position.y = 3.9;
    this.mesh.add(lightFix);

    // Room light
    const roomLight = new THREE.PointLight(0xffffdd, 1.5, 12);
    roomLight.position.set(0, 3.5, 0);
    this.mesh.add(roomLight);

    this.addFurniture();

    // Camera label on back wall
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 256;
    labelCanvas.height = 64;
    const ctx = labelCanvas.getContext('2d');
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#00ff00';
    ctx.font = 'bold 28px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(this.label, 128, 42);
    const labelTex = new THREE.CanvasTexture(labelCanvas);
    const labelGeo = new THREE.PlaneGeometry(2, 0.5);
    const labelMat = new THREE.MeshBasicMaterial({ map: labelTex });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.set(0, 3.5, -3.95);
    this.mesh.add(labelMesh);

    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  addFurniture() {
    const id = this.roomId;

    if (id === 0) { // Corridor - pipes and boxes
      for (let i = 0; i < 3; i++) {
        const pipeGeo = new THREE.CylinderGeometry(0.08, 0.08, 4, 8);
        const pipeMat = new THREE.MeshLambertMaterial({ color: 0x888899 });
        const pipe = new THREE.Mesh(pipeGeo, pipeMat);
        pipe.position.set(-3 + i * 0.4, 2, -3.8);
        this.mesh.add(pipe);
      }
      const boxGeo = new THREE.BoxGeometry(1, 0.8, 0.8);
      const boxMat = new THREE.MeshLambertMaterial({ color: 0x8B6914 });
      const box1 = new THREE.Mesh(boxGeo, boxMat);
      box1.position.set(2, 0.4, -2);
      this.mesh.add(box1);
      const box2 = new THREE.Mesh(boxGeo, boxMat);
      box2.position.set(2.3, 1.2, -2.1);
      box2.rotation.y = 0.3;
      this.mesh.add(box2);
    } else if (id === 1) { // Kitchen
      const counterGeo = new THREE.BoxGeometry(6, 1, 1);
      const counterMat = new THREE.MeshLambertMaterial({ color: 0x888888 });
      const counter = new THREE.Mesh(counterGeo, counterMat);
      counter.position.set(0, 0.5, -3);
      this.mesh.add(counter);
      const fridgeGeo = new THREE.BoxGeometry(1.2, 2.5, 1);
      const fridgeMat = new THREE.MeshLambertMaterial({ color: 0xcccccc });
      const fridge = new THREE.Mesh(fridgeGeo, fridgeMat);
      fridge.position.set(-3, 1.25, -3);
      this.mesh.add(fridge);
    } else if (id === 2) { // Storage
      for (let i = 0; i < 3; i++) {
        const shelfGeo = new THREE.BoxGeometry(3, 0.1, 0.8);
        const shelfMat = new THREE.MeshLambertMaterial({ color: 0x8B6914 });
        const shelf = new THREE.Mesh(shelfGeo, shelfMat);
        shelf.position.set(-2, 1 + i * 1.2, -3.5);
        this.mesh.add(shelf);
      }
      const crateGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
      const crateMat = new THREE.MeshLambertMaterial({ color: 0x6B4226 });
      const crate = new THREE.Mesh(crateGeo, crateMat);
      crate.position.set(2, 0.75, -1);
      this.mesh.add(crate);
    } else if (id === 3) { // Office
      const deskGeo = new THREE.BoxGeometry(2.5, 0.8, 1.2);
      const deskMat = new THREE.MeshLambertMaterial({ color: 0x6B4226 });
      const desk = new THREE.Mesh(deskGeo, deskMat);
      desk.position.set(0, 0.4, -2.5);
      this.mesh.add(desk);
      const monitorGeo = new THREE.BoxGeometry(1, 0.7, 0.1);
      const monitorMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
      const monitor = new THREE.Mesh(monitorGeo, monitorMat);
      monitor.position.set(0, 1.15, -2.5);
      this.mesh.add(monitor);
      const screenMat = new THREE.MeshBasicMaterial({ color: 0x003300 });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), screenMat);
      screen.position.set(0, 1.15, -2.44);
      this.mesh.add(screen);
      const chairGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
      const chairMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
      const chair = new THREE.Mesh(chairGeo, chairMat);
      chair.position.set(0, 0.3, -1.2);
      this.mesh.add(chair);
    } else if (id === 4) { // Hall
      const benchGeo = new THREE.BoxGeometry(3, 0.5, 0.8);
      const benchMat = new THREE.MeshLambertMaterial({ color: 0x6B4226 });
      const bench = new THREE.Mesh(benchGeo, benchMat);
      bench.position.set(0, 0.25, 1);
      this.mesh.add(bench);
      const plantPotGeo = new THREE.CylinderGeometry(0.3, 0.25, 0.5, 8);
      const plantPotMat = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
      const pot = new THREE.Mesh(plantPotGeo, plantPotMat);
      pot.position.set(3, 0.25, -3);
      this.mesh.add(pot);
      const leavesGeo = new THREE.SphereGeometry(0.5, 8, 8);
      const leavesMat = new THREE.MeshLambertMaterial({ color: 0x228B22 });
      const leaves = new THREE.Mesh(leavesGeo, leavesMat);
      leaves.position.set(3, 0.9, -3);
      this.mesh.add(leaves);
    } else if (id === 5) { // Server room
      for (let i = 0; i < 3; i++) {
        const rackGeo = new THREE.BoxGeometry(1.5, 3, 0.8);
        const rackMat = new THREE.MeshLambertMaterial({ color: 0x333344 });
        const rack = new THREE.Mesh(rackGeo, rackMat);
        rack.position.set(-2.5 + i * 2.5, 1.5, -3);
        this.mesh.add(rack);
        for (let j = 0; j < 5; j++) {
          const ledGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
          const ledMat = new THREE.MeshBasicMaterial({ color: j % 2 === 0 ? 0x00ff00 : 0x00aa00 });
          const led = new THREE.Mesh(ledGeo, ledMat);
          led.position.set(-2.5 + i * 2.5 + 0.3, 0.8 + j * 0.4, -2.55);
          this.mesh.add(led);
        }
      }
    }
  }

  showRoom(visible) {
    this.mesh.visible = visible;
  }

  update(dt) {
    super.update(dt);
  }
}