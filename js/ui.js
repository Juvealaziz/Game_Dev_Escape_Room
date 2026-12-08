export function createUI() {
  const startScreen = document.querySelector("#start-screen");
  const puzzleScreen = document.querySelector("#puzzle-screen");
  const puzzleContent = document.querySelector("#puzzle-content");
  const prompt = document.querySelector("#prompt");
  const message = document.querySelector("#message");
  const objective = document.querySelector("#objective");

  // Progres mini-game
  const count = document.querySelector("#count");

  // Progres artefak
  const artifactCount = document.querySelector("#artifact-count");

  let puzzleOpen = false;

  function showMessage(text) {
    message.textContent = text;
    message.classList.remove("hidden");

    clearTimeout(showMessage.timer);

    showMessage.timer = setTimeout(() => {
      message.classList.add("hidden");
    }, 3000);
  }

  return {
    // Mulai permainan
    onStart(callback) {
      document.querySelector("#start-button").addEventListener("click", () => {
        startScreen.classList.add("hidden");
        callback();
      });
    },

    // Update progres 4 mini-game
    updateCount(current, total) {
      count.textContent = `${current}/${total}`;

      if (current === total) {
        objective.textContent =
          "Semua permainan selesai! Cari keypad pintu utama.";
      } else {
        objective.textContent = `Selesaikan ${total} permainan untuk mendapatkan kode pintu.`;
      }
    },

    // Update jumlah artefak
    updateArtifactCount(current, total) {
      if (artifactCount) {
        artifactCount.textContent = `${current}/${total}`;
      }
    },

    // Tampilkan prompt interaksi
    setPrompt(visible, name) {
      prompt.style.display = visible && !puzzleOpen ? "block" : "none";

      if (visible && name) {
        prompt.textContent = `E · Periksa ${name}`;
      }
    },

    // Tampilkan mini-game
    showPuzzle(html) {
      puzzleOpen = true;
      puzzleContent.innerHTML = html;
      puzzleScreen.classList.remove("hidden");
    },

    // Tutup mini-game
    closePuzzle() {
      puzzleOpen = false;
      puzzleScreen.classList.add("hidden");
    },

    isPuzzleOpen() {
      return puzzleOpen;
    },

    // Informasi objek
    showInfo(title, description) {
      this.showPuzzle(`
        <h2>${title}</h2>
        <p>${description}</p>
        <button id="info-close">TUTUP</button>
      `);

      document
        .querySelector("#info-close")
        .addEventListener("click", () => this.closePuzzle());
    },

    // Pesan sementara
    showMessage,

    // Tampilan kemenangan
    showVictory() {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }

      startScreen.innerHTML = `
        <div class="modal">
          <div class="brand">MISSION COMPLETE</div>

          <h1>Berhasil Keluar!</h1>

          <p>
            Selamat! Kamu berhasil menyelesaikan
            seluruh permainan dan keluar dari museum.
          </p>

          <button id="restart-button">
            MAIN LAGI
          </button>
        </div>
      `;

      startScreen.classList.remove("hidden");

      document
        .querySelector("#restart-button")
        .addEventListener("click", () => {
          location.reload();
        });
    },
  };
}
