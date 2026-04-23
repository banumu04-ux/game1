import { Room } from './Room.js';
import { Cat } from './Cat.js';
import { Catcher } from './Catcher.js';

export class Game {
  constructor() {
    window.game = this;
    this.entities = [];
    this.isRunning = false;
    this.gameOver = false;

    // Game state
    this.currentCam = 0;
    this.catsCaught = 0;
    this.catsMissed = 0;
    this.maxMisses = 3;
    this.gameTime = 0; // seconds
    this.nightDuration = 180; // 3 minutes = 6 hours in-game (12AM to 6AM)
    this.currentHour = 0; // 0 = 12AM, 6 = 6AM

    // Cat spawn system
    this.catSpawnTimer = 0;
    this.catSpawnInterval = 8; // seconds between cat spawns
    this.catTimeInRoom = 12; // seconds before cat escapes
    this.activeCatRoom = -1; // which room has a cat (-1 = none)
    this.catTimeLeft = 0;
    this.isCatching = false;

    // Setup renderer
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      preserveDrawingBuffer: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x111118);

    // Camera
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 3, 5);
    this.camera.lookAt(0, 1.5, 0);

    // Ambient
    const ambient = new THREE.AmbientLight(0x666688, 1.0);
    this.scene.add(ambient);

    // Room configs
    this.roomConfigs = [
      { id: 0, name: 'Room_Corridor', label: 'CAM 1: Коридор', color: 0x555566, floorColor: 0x444455 },
      { id: 1, name: 'Room_Kitchen', label: 'CAM 2: Кухня', color: 0x556655, floorColor: 0x445544 },
      { id: 2, name: 'Room_Storage', label: 'CAM 3: Склад', color: 0x665555, floorColor: 0x554444 },
      { id: 3, name: 'Room_Office', label: 'CAM 4: Офис', color: 0x555577, floorColor: 0x444466 },
      { id: 4, name: 'Room_Hall', label: 'CAM 5: Холл', color: 0x557755, floorColor: 0x446644 },
      { id: 5, name: 'Room_Server', label: 'CAM 6: Серверная', color: 0x445566, floorColor: 0x334455 }
    ];

    // Create rooms
    this.rooms = [];
    this.roomConfigs.forEach((config, i) => {
      const room = new Room(this.scene, config);
      room.position.set(i * 20, 0, 0); // Spread far apart
      room.mesh.position.copy(room.position);
      room.showRoom(i === 0);
      this.rooms.push(room);
      this.entities.push(room);
    });

    // Create cat
    this.cat = new Cat(this.scene);
    this.entities.push(this.cat);

    // Create catcher
    this.catcher = new Catcher(this.scene);
    this.entities.push(this.catcher);

    // Static noise overlay
    this.noiseTime = 0;

    // UI references
    this.startScreen = document.getElementById('startScreen');
    this.hud = document.getElementById('hud');
    this.cameraPanel = document.getElementById('cameraPanel');
    this.timeDisplay = document.getElementById('timeDisplay');
    this.missDisplay = document.getElementById('missDisplay');
    this.caughtDisplay = document.getElementById('caughtDisplay');
    this.currentCamLabel = document.getElementById('currentCamLabel');
    this.catchBtn = document.getElementById('catchBtn');
    this.notification = document.getElementById('notification');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.gameOverTitle = document.getElementById('gameOverTitle');
    this.gameOverText = document.getElementById('gameOverText');
    this.gameOverStats = document.getElementById('gameOverStats');

    // Setup UI events
    document.getElementById('startBtn').onclick = () => this.startGame();
    document.getElementById('restartBtn').onclick = () => this.restart();
    this.catchBtn.onclick = () => this.catchCat();

    // Camera buttons
    document.querySelectorAll('.camBtn').forEach(btn => {
      btn.addEventListener('click', () => {
        const camIndex = parseInt(btn.dataset.cam);
        this.switchCamera(camIndex);
      });
    });

    // Highlight first cam button
    this.updateCamButtons();

    // Clock
    this.clock = new THREE.Clock();

    window.addEventListener('resize', () => this.onResize());
    this.onResize();
  }

  startGame() {
    this.isRunning = true;
    this.startScreen.style.display = 'none';
    this.hud.style.display = 'block';
    this.cameraPanel.style.display = 'flex';
    this.gameOverScreen.style.display = 'none';
    this.gameTime = 0;
    this.catsCaught = 0;
    this.catsMissed = 0;
    this.activeCatRoom = -1;
    this.catSpawnTimer = 5; // First cat spawns soon
    this.isCatching = false;
    this.cat.hide();
    this.catcher.isAnimating = false;
    this.catcher.mesh.visible = false;
    this.switchCamera(0);
  }

  restart() {
    this.gameOver = false;
    this.startGame();
  }

  switchCamera(index) {
    this.currentCam = index;
    // Show/hide rooms
    this.rooms.forEach((room, i) => {
      room.showRoom(i === index);
    });

    // Move camera to the room
    const room = this.rooms[index];
    this.camera.position.set(room.position.x, 3, room.position.z + 5);
    this.camera.lookAt(room.position.x, 1.5, room.position.z);

    // Update label
    this.currentCamLabel.textContent = this.roomConfigs[index].label;

    // Static noise effect
    this.noiseTime = 0.3;

    // Update buttons
    this.updateCamButtons();

    // Show/hide catch button
    this.updateCatchButton();
  }

  updateCamButtons() {
    document.querySelectorAll('.camBtn').forEach((btn, i) => {
      btn.classList.toggle('active', i === this.currentCam);
      btn.classList.toggle('has-cat', i === this.activeCatRoom);
    });
  }

  updateCatchButton() {
    const catInView = this.activeCatRoom === this.currentCam && !this.isCatching;
    this.catchBtn.style.display = catInView ? 'block' : 'none';
  }

  spawnCat() {
    if (this.activeCatRoom !== -1 || this.isCatching) return;

    const roomIndex = Math.floor(Math.random() * this.rooms.length);
    this.activeCatRoom = roomIndex;
    this.catTimeLeft = this.catTimeInRoom;

    const room = this.rooms[roomIndex];
    this.cat.show(room.position);

    this.updateCamButtons();
    this.updateCatchButton();
  }

  catchCat() {
    if (this.activeCatRoom !== this.currentCam || this.isCatching) return;

    this.isCatching = true;
    this.catchBtn.style.display = 'none';

    // Show catcher animation
    this.catcher.startCatch(
      this.cat.position.clone(),
      this.cat,
      () => {
        this.catsCaught++;
        this.isCatching = false;
        this.activeCatRoom = -1;
        this.catSpawnTimer = 6 + Math.random() * 6;
        this.updateCamButtons();
        this.updateCatchButton();
        this.showNotification('Кот пойман! +1', 'success');
        this.updateHUD();
      }
    );
  }

  missCat() {
    this.catsMissed++;
    this.activeCatRoom = -1;
    this.cat.hide();
    this.catSpawnTimer = 4 + Math.random() * 4;
    this.updateCamButtons();
    this.updateCatchButton();
    this.showNotification('Кот сбежал! Пропущено: ' + this.catsMissed + '/' + this.maxMisses, 'fail');
    this.updateHUD();

    if (this.catsMissed >= this.maxMisses) {
      this.endGame(false);
    }
  }

  showNotification(text, type) {
    this.notification.textContent = text;
    this.notification.className = type;
    this.notification.style.display = 'block';
    this.notification.style.opacity = '1';
    setTimeout(() => {
      this.notification.style.opacity = '0';
      setTimeout(() => {
        this.notification.style.display = 'none';
      }, 500);
    }, 2000);
  }

  updateHUD() {
    // Time
    const progress = Math.min(this.gameTime / this.nightDuration, 1);
    this.currentHour = progress * 6; // 0 to 6
    let hourDisplay = Math.floor(this.currentHour);
    const minuteDisplay = Math.floor((this.currentHour % 1) * 60);
    
    if (hourDisplay === 0) {
      hourDisplay = 12;
    }

    const timeStr = hourDisplay + ':' + String(minuteDisplay).padStart(2, '0') + ' AM';
    this.timeDisplay.textContent = timeStr;

    this.missDisplay.textContent = 'Пропущено: ' + this.catsMissed + ' / ' + this.maxMisses;
    this.caughtDisplay.textContent = 'Поймано: ' + this.catsCaught;
  }

  endGame(won) {
    this.isRunning = false;
    this.gameOver = true;
    this.hud.style.display = 'none';
    this.cameraPanel.style.display = 'none';
    this.gameOverScreen.style.display = 'flex';

    if (won) {
      this.gameOverScreen.className = 'win';
      this.gameOverTitle.textContent = '6:00 AM!';
      this.gameOverText.textContent = 'Вы продержались до утра!';
    } else {
      this.gameOverScreen.className = 'lose';
      this.gameOverTitle.textContent = 'Вы уволены!';
      this.gameOverText.textContent = 'Слишком много котов сбежало!';
    }

    this.gameOverStats.textContent = 'Поймано котов: ' + this.catsCaught + ' | Пропущено: ' + this.catsMissed;
  }

  getObjectAt(screenX, screenY) {
    const mouse = new THREE.Vector2(
      (screenX / window.innerWidth) * 2 - 1,
      -(screenY / window.innerHeight) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    const meshes = this.entities.map(e => e.mesh).filter(m => m);
    const intersects = raycaster.intersectObjects(meshes, true);
    if (intersects.length > 0) {
      const hit = intersects[0].object;
      return this.entities.find(e => {
        if (!e.mesh) return false;
        if (e.mesh === hit) return true;
        let parent = hit.parent;
        while (parent) { if (parent === e.mesh) return true; parent = parent.parent; }
        return false;
      });
    }
    return null;
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  update() {
    const dt = Math.min(this.clock.getDelta(), 0.033);

    if (!this.isRunning) return;

    this.gameTime += dt;

    // Update time
    this.updateHUD();

    // Check win condition
    if (this.gameTime >= this.nightDuration) {
      this.endGame(true);
      return;
    }

    // Cat spawn logic
    if (this.activeCatRoom === -1 && !this.isCatching) {
      this.catSpawnTimer -= dt;
      if (this.catSpawnTimer <= 0) {
        this.spawnCat();
      }
    }

    // Cat timeout
    if (this.activeCatRoom !== -1 && !this.isCatching) {
      this.catTimeLeft -= dt;
      if (this.catTimeLeft <= 0) {
        this.missCat();
      }
    }

    // Difficulty scaling — spawn faster over time
    const progress = this.gameTime / this.nightDuration;
    this.catTimeInRoom = Math.max(6, 12 - progress * 5);
    this.catSpawnInterval = Math.max(4, 8 - progress * 3);

    // Noise effect
    if (this.noiseTime > 0) {
      this.noiseTime -= dt;
    }

    // Update entities
    this.entities.forEach(e => e.update(dt));
  }

  render() {
    // Noise / static overlay effect on scene background
    if (this.noiseTime > 0) {
      const flicker = Math.random();
      if (flicker > 0.5) {
        this.scene.background = new THREE.Color(0x222230);
      } else {
        this.scene.background = new THREE.Color(0x111118);
      }
    } else {
      this.scene.background = new THREE.Color(0x111118);
    }

    this.renderer.render(this.scene, this.camera);
  }

  start() {
    this.clock.start();
    const gameLoop = () => {
      requestAnimationFrame(gameLoop);
      this.update();
      this.render();
    };
    gameLoop();
  }
}