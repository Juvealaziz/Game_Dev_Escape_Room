import * as THREE from "three";
import { createScene } from "./world/scene.js";
import { buildMuseum } from "./world/museum.js";
import { createPlayer } from "./systems/player.js";
import { createUI } from "./ui.js";
import { createPuzzle } from "./systems/puzzle.js";
import { createInteractionSystem } from "./systems/interactions.js";
import { createGameManager } from "./systems/gameManager.js";

const mount = document.querySelector("#game");

const { scene, camera, renderer } = createScene(mount);

const museum = buildMuseum(scene);
const ui = createUI();
const player = createPlayer(scene, camera, renderer.domElement);

let interactions;
let puzzle;

// Game manager
const gameManager = createGameManager({
  onComplete: (gameId, digit) => {
    const success = interactions.completeGame(gameId, digit);

    if (!success) {
      ui.showMessage("Permainan ini sudah diselesaikan.");
    }
  },
});

// Sistem interaksi
interactions = createInteractionSystem({
  camera,
  player,
  interactables: museum.interactables,
  ui,
  gameManager,

  onOpenGame: (gameId) => {
    ui.setPrompt(false);
    gameManager.open(gameId);
  },

  onOpenKeypad: () => {
    puzzle.open();
  },

  onWin: () => {
    ui.showVictory();
  },
});

// Sistem keypad
puzzle = createPuzzle(
  ui,

  // Mengambil kode dari hasil empat mini-game
  () => interactions.getCode(),

  // Dipanggil jika kode benar
  () => {
    const success = interactions.unlock();

    if (success) {
      museum.openDoor();
      ui.showMessage("Kode benar! Pintu utama terbuka.");
    }
  },
);

// Mulai permainan
ui.updateCount(0, 4);

ui.onStart(() => {
  player.requestLock();
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  museum.animate(delta);
  player.update(delta);
  interactions.update();

  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});
