const GRID_SIZE = 3;
const TOTAL_TILES = GRID_SIZE * GRID_SIZE;
const REWARD_DIGIT = "4";

export function mountImagePuzzle(container, onSuccess) {
  let tiles = [];
  let selectedTile = null;
  let moves = 0;
  let finished = false;

  // Ilustrasi artefak museum dalam format SVG.
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#293d51"/>
          <stop offset="100%" stop-color="#111c2c"/>
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8d78a"/>
          <stop offset="50%" stop-color="#bd8438"/>
          <stop offset="100%" stop-color="#795025"/>
        </linearGradient>
      </defs>

      <rect width="600" height="600" fill="url(#bg)"/>

      <path d="M0 470 L600 470 L600 600 L0 600Z" fill="#45372e"/>
      <path d="M50 470 L50 130 L90 130 L90 470Z" fill="#b99b72"/>
      <path d="M510 470 L510 130 L550 130 L550 470Z" fill="#b99b72"/>

      <path d="M30 130 Q300 -10 570 130Z" fill="#d0b58b"/>
      <path d="M55 135 Q300 25 545 135" fill="none" stroke="#8e704d" stroke-width="8"/>

      <rect x="110" y="165" width="380" height="270" rx="8" fill="#172536" stroke="#d5b47d" stroke-width="12"/>
      <rect x="130" y="185" width="340" height="230" fill="#30465b"/>

      <circle cx="300" cy="285" r="100" fill="#d4a85e" opacity=".15"/>
      <circle cx="300" cy="285" r="78" fill="none" stroke="#d4a85e" stroke-width="4"/>

      <path d="
        M250 355
        C255 325 220 310 225 260
        C230 220 270 205 300 205
        C330 205 370 220 375 260
        C380 310 345 325 350 355
        L370 385
        L230 385Z
      " fill="url(#gold)" stroke="#f2d69a" stroke-width="5"/>

      <path d="M225 260 Q300 280 375 260" fill="none" stroke="#704923" stroke-width="7"/>
      <path d="M250 310 Q300 330 350 310" fill="none" stroke="#704923" stroke-width="7"/>
      <path d="M270 220 L330 220" stroke="#f8dfa7" stroke-width="5"/>
      <path d="M285 240 L315 240" stroke="#704923" stroke-width="5"/>

      <path d="M230 385 L370 385 L390 405 L210 405Z" fill="#d3ad70"/>
      <rect x="205" y="405" width="190" height="15" rx="4" fill="#8d663e"/>

      <circle cx="300" cy="285" r="5" fill="#fff0bd"/>
      <path d="M160 450 L440 450" stroke="#d0b58b" stroke-width="5"/>
      <text x="300" y="510" font-size="25" fill="#f5d9a4" text-anchor="middle" letter-spacing="6">ANCIENT ARTIFACT</text>
      <text x="300" y="545" font-size="15" fill="#c9b18c" text-anchor="middle">THE OLD CITY MUSEUM</text>
    </svg>
  `;

  const imageUrl =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  // CSS puzzle.
  const style = document.createElement("style");

  style.textContent = `
    .image-puzzle {
      color: white;
      font-family: Arial, sans-serif;
    }

    .image-puzzle-info {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }

    .image-puzzle-board {
      width: min(100%, 480px);
      aspect-ratio: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      margin: 0 auto 20px;
      padding: 5px;
      background: #a77b45;
      border-radius: 8px;
      box-sizing: border-box;
    }

    .image-puzzle-tile {
      border: 0;
      border-radius: 3px;
      padding: 0;
      cursor: pointer;
      background-repeat: no-repeat;
      background-size: 300% 300%;
      transition: filter .15s, transform .15s;
      position: relative;
      min-width: 0;
    }

    .image-puzzle-tile:hover {
      filter: brightness(1.2);
    }

    .image-puzzle-tile.selected {
      outline: 4px solid #facc15;
      outline-offset: -4px;
      filter: brightness(1.2);
      z-index: 2;
    }

    .image-puzzle-tile.selected::after {
      content: "✓";
      position: absolute;
      right: 6px;
      top: 6px;
      width: 25px;
      height: 25px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: #facc15;
      color: #202733;
      font-weight: bold;
    }

    .image-puzzle-controls {
      display: flex;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .image-puzzle-button {
      border: 0;
      padding: 12px 18px;
      border-radius: 8px;
      background: #475569;
      color: white;
      font-weight: bold;
      cursor: pointer;
    }

    .image-puzzle-button:hover {
      filter: brightness(1.2);
    }

    .image-puzzle-status {
      text-align: center;
      padding: 13px;
      margin: 15px 0;
      border-radius: 9px;
      background: #18212d;
      color: #e2e8f0;
      min-height: 22px;
    }

    .image-puzzle-success {
      text-align: center;
      padding: 30px 15px;
      border-radius: 12px;
      background: #263b36;
    }

    .image-puzzle-success h2 {
      color: #6ee7b7;
      font-size: 30px;
    }

    @media(max-width: 500px) {
      .image-puzzle-board {
        gap: 3px;
        padding: 3px;
      }
    }
  `;

  container.appendChild(style);

  const root = document.createElement("div");
  root.className = "image-puzzle";
  container.appendChild(root);

  function shuffleTiles() {
    tiles = Array.from({ length: TOTAL_TILES }, (_, index) => index);

    // Acak menggunakan pertukaran posisi.
    for (let i = 0; i < 80; i++) {
      const a = Math.floor(Math.random() * TOTAL_TILES);
      const b = Math.floor(Math.random() * TOTAL_TILES);

      [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
    }

    // Pastikan puzzle tidak langsung selesai.
    if (isSolved()) {
      [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
    }
  }

  function isSolved() {
    return tiles.every((tile, index) => tile === index);
  }

  function getBackgroundPosition(tile) {
    const col = tile % GRID_SIZE;
    const row = Math.floor(tile / GRID_SIZE);

    const x = col * 50;
    const y = row * 50;

    return `${x}% ${y}%`;
  }

  function renderBoard() {
    const board = root.querySelector(".image-puzzle-board");

    if (!board) return;

    board.innerHTML = tiles
      .map(
        (tile, position) => `
      <button
        type="button"
        class="image-puzzle-tile ${selectedTile === position ? "selected" : ""}"
        data-position="${position}"
        aria-label="Potongan ${tile + 1}"
        style="
          background-image: url('${imageUrl}');
          background-position: ${getBackgroundPosition(tile)};
        "
      ></button>
    `,
      )
      .join("");

    const moveElement = root.querySelector("#image-moves");

    if (moveElement) {
      moveElement.textContent = moves;
    }
  }

  function render() {
    root.innerHTML = `
      <div class="image-puzzle-info">
        <div>
          <strong>🧩 Susun Artefak Museum</strong>
          <p style="font-size:13px;color:#bdc6d2;margin:7px 0">
            Tukarkan posisi potongan hingga gambar kembali utuh.
          </p>
        </div>

        <div style="
          background:#344256;
          padding:10px 15px;
          border-radius:8px;
          height:fit-content;
        ">
          Langkah: <strong id="image-moves">0</strong>
        </div>
      </div>

      <div class="image-puzzle-board"></div>

      <div class="image-puzzle-status" id="image-status">
        Pilih satu potongan, lalu pilih potongan lain untuk menukarnya.
      </div>

      <div class="image-puzzle-controls">
        <button class="image-puzzle-button" id="image-shuffle">
          ↻ Acak Ulang
        </button>
      </div>
    `;

    renderBoard();

    root
      .querySelector(".image-puzzle-board")
      .addEventListener("click", handleTileClick);

    root.querySelector("#image-shuffle").addEventListener("click", resetPuzzle);
  }

  function setStatus(message) {
    const status = root.querySelector("#image-status");

    if (status) {
      status.textContent = message;
    }
  }

  function handleTileClick(event) {
    if (finished) return;

    const button = event.target.closest("[data-position]");

    if (!button) return;

    const position = Number(button.dataset.position);

    if (selectedTile === null) {
      selectedTile = position;
      renderBoard();

      setStatus("Sekarang pilih potongan kedua untuk ditukar.");
      return;
    }

    if (selectedTile === position) {
      selectedTile = null;
      renderBoard();

      setStatus("Pilihan dibatalkan.");
      return;
    }

    // Tukar dua potongan.
    [tiles[selectedTile], tiles[position]] = [
      tiles[position],
      tiles[selectedTile],
    ];

    selectedTile = null;
    moves++;

    renderBoard();

    if (isSolved()) {
      finishPuzzle();
      return;
    }

    setStatus("Belum selesai. Terus susun potongannya!");
  }

  function resetPuzzle() {
    if (finished) return;

    selectedTile = null;
    moves = 0;

    shuffleTiles();
    renderBoard();

    setStatus("Puzzle berhasil diacak ulang. Selamat mencoba!");
  }

  function finishPuzzle() {
    if (finished) return;

    finished = true;

    root.innerHTML = `
      <div class="image-puzzle-success">
        <div style="font-size:70px">🏆</div>

        <h2>PUZZLE SELESAI!</h2>

        <p>
          Hebat! Kamu berhasil menyusun kembali artefak museum.
        </p>

        <div style="
          margin:25px auto;
          padding:20px;
          max-width:180px;
          border-radius:12px;
          background:#18212d;
        ">
          <div style="font-size:13px;color:#bdc6d2">
            ANGKA PETUNJUK
          </div>

          <strong style="
            display:block;
            font-size:48px;
            color:#facc15;
          ">${REWARD_DIGIT}</strong>
        </div>

        <p style="color:#6ee7b7">
          Angka berhasil didapatkan!
        </p>

        <p style="font-size:13px;color:#bdc6d2">
          Jumlah langkah: ${moves}
        </p>
      </div>
    `;

    // Berikan angka setelah pesan berhasil terlihat.
    setTimeout(() => {
      onSuccess?.(REWARD_DIGIT);
    }, 1200);
  }

  shuffleTiles();
  render();
}
