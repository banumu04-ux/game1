import * as THREE from 'three';
window.THREE = THREE;

import { GameObject3D } from './GameObject3D.js';
import { Room } from './Room.js';
import { Cat } from './Cat.js';
import { Catcher } from './Catcher.js';
import { Game } from './Game.js';

window.GameObject3D = GameObject3D;
window.Room = Room;
window.Cat = Cat;
window.Catcher = Catcher;
window.Game = Game;

const game = new Game();
window.game = game;
game.start();