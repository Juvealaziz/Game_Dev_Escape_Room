import { GAME_CONFIG, GAME_IDS } from "../config.js";

export function createInteractionSystem({
  camera,
  player,
  interactables,
  ui,
  gameManager,
  onOpenGame,
  onOpenKeypad,
  onWin,
}) {
  const completedGames = new Map();
  const collectedArtifacts = new Set();

  let doorUnlocked = false;

  const TOTAL_ARTIFACTS = 3;

  // =====================================
  // INTERAKSI KEYBOARD (PC)
  // =====================================

  document.addEventListener("keydown", (event) => {
    if (
      event.code !== "KeyE" ||
      event.repeat ||
      gameManager.isOpen() ||
      ui.isPuzzleOpen()
    ) {
      return;
    }

    interact();
  });

  // =====================================
  // INTERAKSI TOMBOL MOBILE
  // =====================================

  const mobileInteract = document.getElementById("mobile-interact");

  if (mobileInteract) {
    mobileInteract.addEventListener(
      "pointerdown",
      (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (gameManager.isOpen() || ui.isPuzzleOpen()) return;

        interact();
      },
      { passive: false },
    );
  }

  // =====================================
  // MENCARI OBJEK TERDEKAT
  // =====================================

  function findNearest() {
    let nearest = null;
    let minDistance = Infinity;

    const position = player ? player.getPosition() : camera.position;

    for (const item of interactables) {
      // Objek yang sudah diambil tidak dicari lagi
      if (item.type === "artifact" && collectedArtifacts.has(item.id)) {
        continue;
      }

      const distance = position.distanceTo(item.object.position);

      const maxDistance =
        item.type === "door"
          ? GAME_CONFIG.exitDistance
          : GAME_CONFIG.interactionDistance;

      if (distance < maxDistance && distance < minDistance) {
        nearest = item;
        minDistance = distance;
      }
    }

    return nearest;
  }

  // =====================================
  // INTERAKSI OBJEK
  // =====================================

  function interact() {
    const nearest = findNearest();

    if (!nearest) return;

    // MINI-GAME
    if (nearest.type === "station") {
      if (completedGames.has(nearest.gameId)) {
        ui.showMessage(`${nearest.name} sudah selesai.`);
        return;
      }

      onOpenGame(nearest.gameId);
      return;
    }

    // ARTEFAK
    if (nearest.type === "artifact") {
      collectArtifact(nearest);
      return;
    }

    // KEYPAD
    if (nearest.type === "keypad") {
      if (completedGames.size !== GAME_IDS.length) {
        ui.showMessage(
          `Selesaikan ${GAME_IDS.length - completedGames.size} permainan lagi.`,
        );

        return;
      }

      onOpenKeypad();
      return;
    }

    // PINTU KELUAR
    if (nearest.type === "door") {
      if (doorUnlocked) {
        onWin();
      } else {
        ui.showMessage("Pintu masih terkunci. Gunakan keypad.");
      }
    }
  }

  // =====================================
  // MENGAMBIL ARTEFAK
  // =====================================

  function collectArtifact(item) {
    if (collectedArtifacts.has(item.id)) return;

    collectedArtifacts.add(item.id);

    const current = collectedArtifacts.size;

    ui.updateArtifactCount(current, TOTAL_ARTIFACTS);

    // Hilangkan objek artefak dari museum
    item.object.visible = false;

    ui.showMessage(`Artefak ditemukan! (${current}/${TOTAL_ARTIFACTS})`);

    if (current === TOTAL_ARTIFACTS) {
      ui.showMessage("Semua artefak berhasil ditemukan!");
    }
  }

  // =====================================
  // MENYELESAIKAN MINI-GAME
  // =====================================

  function completeGame(gameId, digit) {
    if (!GAME_IDS.includes(gameId)) return false;

    if (completedGames.has(gameId)) return false;

    const value = String(digit);

    if (!/^\d$/.test(value)) return false;

    completedGames.set(gameId, value);

    ui.updateCount(completedGames.size, GAME_IDS.length);

    ui.showMessage(`${gameId} selesai! Angka yang diperoleh: ${value}`);

    return true;
  }

  // =====================================
  // MENGAMBIL KODE DARI MINI-GAME
  // =====================================

  function getCode() {
    if (completedGames.size !== GAME_IDS.length) {
      return null;
    }

    return GAME_IDS.map((id) => completedGames.get(id)).join("");
  }

  // =====================================
  // MEMBUKA KUNCI PINTU
  // =====================================

  function unlock() {
    if (completedGames.size !== GAME_IDS.length) {
      return false;
    }

    doorUnlocked = true;

    return true;
  }

  // =====================================
  // UPDATE INTERAKSI
  // =====================================

  return {
    update() {
      if (gameManager.isOpen() || ui.isPuzzleOpen()) {
        ui.setPrompt(false);
        return;
      }

      const nearby = findNearest();

      ui.setPrompt(Boolean(nearby), nearby?.name);
    },

    completeGame,
    getCode,
    unlock,

    isDoorUnlocked() {
      return doorUnlocked;
    },

    getCollectedArtifacts() {
      return collectedArtifacts.size;
    },
  };
}
