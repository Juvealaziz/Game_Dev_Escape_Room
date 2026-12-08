export function createPuzzle(ui, getCode, onUnlock) {
  let typed = "";

  function render() {
    ui.showPuzzle(`
      <h2>Panel Keamanan</h2>

      <p>Masukkan empat angka dari hasil permainan.</p>

      <div id="code-display">
        ${typed.padEnd(4, "_").split("").join(" ")}
      </div>

      <div class="keypad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "OK"]
          .map(
            (n) => `
          <button data-key="${n}">${n}</button>
        `,
          )
          .join("")}
      </div>

      <button id="cancel-button">BATAL</button>
    `);

    document.querySelectorAll("[data-key]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.key;

        if (key === "C") {
          typed = "";
        } else if (key === "OK") {
          const correctCode = getCode();

          if (correctCode && typed === correctCode) {
            ui.closePuzzle();
            onUnlock();
            return;
          }

          typed = "";
          ui.showMessage("Kode salah. Silakan coba lagi.");
        } else if (typed.length < 4) {
          typed += key;
        }

        render();
      });
    });

    document.querySelector("#cancel-button").addEventListener("click", () => {
      ui.closePuzzle();
    });
  }

  return {
    open() {
      typed = "";
      render();
    },
  };
}
