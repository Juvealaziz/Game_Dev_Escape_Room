import { Chess } from "chess.js";

// Tiga puzzle skakmat dalam 3 langkah.
// Format langkah: kotak asal + kotak tujuan.
const PUZZLES = [
  {
    title: "Tantangan 1",
    difficulty: "Mudah",
    fen: "6k1/5ppp/rq3bn1/8/B3Q3/7P/1P1r1PP1/1R2R1K1 w - - 7 30",
    solution: ["e4e8", "g6f8", "e8f8", "g8f8", "e1e8"],
    hint: "Gunakan menteri untuk memberikan skak dan memaksa pertahanan lawan.",
  },
  {
    title: "Tantangan 2",
    difficulty: "Menengah",
    fen: "r4rk1/ppp2pp1/4n3/3Nb3/2B1P3/3P4/PPP3K1/R7 w - - 0 22",
    solution: ["d5e7", "g8h7", "a1h1", "e5h2", "h1h2"],
    hint: "Kuda putih dapat memulai serangan. Perhatikan jalur benteng menuju sisi kanan.",
  },
  {
    title: "Tantangan 3",
    difficulty: "Sulit",
    fen: "6k1/5ppp/R2r4/p3r3/8/1P4P1/5P1P/6K1 w - - 0 25",
    solution: ["a6a8", "d6d8", "a8d8", "e5e8", "d8e8"],
    hint: "Gunakan kedua benteng secara bergantian untuk membersihkan baris kedelapan.",
  },
];

const PIECES = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",

  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟",
};

export function mountChess(container, onSuccess) {
  let puzzleIndex = 0;
  let game = null;
  let selectedSquare = null;
  let legalTargets = [];
  let ply = 0;
  let locked = false;
  let finished = false;
  let hintVisible = false;

  game = new Chess(PUZZLES[puzzleIndex].fen);

  const style = document.createElement("style");

  style.textContent = `
    .chess-game {
      color: white;
      font-family: Arial, sans-serif;
    }

    .chess-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 240px;
      gap: 22px;
      align-items: start;
    }

    .chess-board {
      width: 100%;
      max-width: 520px;
      aspect-ratio: 1;
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      border: 5px solid #a77b45;
      border-radius: 5px;
      overflow: hidden;
      margin: auto;
    }

    .chess-square {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0;
      padding: 0;
      cursor: pointer;
      font-size: clamp(23px, 5vw, 48px);
      user-select: none;
    }

    .chess-light {
      background: #ead5b5;
    }

    .chess-dark {
      background: #9b704e;
    }

    .chess-piece-white {
      color: #fff;
      text-shadow:
        -1px -1px 2px #222,
        1px 1px 3px #222;
    }

    .chess-piece-black {
      color: #171717;
      text-shadow: 0 1px 1px #aaa;
    }

    .chess-square.selected {
      background: #e5c84e !important;
    }

    .chess-square.legal::after {
      content: "";
      position: absolute;
      width: 25%;
      height: 25%;
      background: rgba(30, 30, 30, .35);
      border-radius: 50%;
    }

    .chess-square.legal.has-piece::after {
      width: 85%;
      height: 85%;
      background: transparent;
      border: 5px solid rgba(30, 30, 30, .35);
    }

    .chess-square:focus-visible {
      outline: 3px solid #facc15;
      outline-offset: -3px;
      z-index: 2;
    }

    .chess-side {
      background: #2b3543;
      padding: 18px;
      border-radius: 12px;
    }

    .chess-status {
      background: #18212d;
      padding: 13px;
      border-radius: 9px;
      min-height: 55px;
      line-height: 1.5;
      margin: 15px 0;
      color: #e5e7eb;
    }

    .chess-button {
      display: block;
      width: 100%;
      border: 0;
      padding: 12px;
      margin-top: 10px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
      background: #475569;
      color: white;
    }

    .chess-button:hover {
      filter: brightness(1.15);
    }

    .chess-button.primary {
      background: #32a878;
    }

    .chess-progress {
      display: flex;
      gap: 7px;
      margin: 12px 0;
    }

    .chess-progress span {
      height: 7px;
      flex: 1;
      border-radius: 10px;
      background: #475569;
    }

    .chess-progress span.active {
      background: #32a878;
    }

    .chess-hint {
      display: none;
      background: #39475a;
      padding: 12px;
      border-radius: 8px;
      font-size: 13px;
      line-height: 1.5;
      margin-top: 12px;
    }

    .chess-success {
      text-align: center;
      padding: 30px 15px;
      background: #263b36;
      border-radius: 12px;
    }

    .chess-success h2 {
      color: #6ee7b7;
      font-size: 30px;
    }

    @media(max-width: 650px) {
      .chess-layout {
        grid-template-columns: 1fr;
      }

      .chess-side {
        width: 100%;
        box-sizing: border-box;
      }
    }
  `;

  container.appendChild(style);

  const root = document.createElement("div");
  root.className = "chess-game";

  container.appendChild(root);

  function currentPuzzle() {
    return PUZZLES[puzzleIndex];
  }

  function getPieceSymbol(piece) {
    if (!piece) return "";

    return PIECES[piece.color + piece.type] || "";
  }

  function renderBoard() {
    const board = game.board();

    let html = "";

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const file = "abcdefgh"[col];
        const rank = 8 - row;
        const square = file + rank;

        const piece = board[row][col];
        const isLight = (row + col) % 2 === 0;
        const isSelected = selectedSquare === square;
        const isLegal = legalTargets.includes(square);

        const classes = [
          "chess-square",
          isLight ? "chess-light" : "chess-dark",
          isSelected ? "selected" : "",
          isLegal ? "legal" : "",
          piece ? "has-piece" : "",
        ]
          .filter(Boolean)
          .join(" ");

        html += `
          <button
            type="button"
            class="${classes}"
            data-square="${square}"
            aria-label="${square}"
          >
            <span class="${
              piece?.color === "w" ? "chess-piece-white" : "chess-piece-black"
            }">
              ${getPieceSymbol(piece)}
            </span>
          </button>
        `;
      }
    }

    const boardElement = root.querySelector(".chess-board");

    if (boardElement) {
      boardElement.innerHTML = html;
    }
  }

  function render() {
    const puzzle = currentPuzzle();

    root.innerHTML = `
      <div style="margin-bottom:18px">
        <div style="
          display:flex;
          justify-content:space-between;
          gap:10px;
          flex-wrap:wrap;
        ">
          <strong>${puzzle.title}</strong>
          <span style="
            background:#32a878;
            padding:5px 12px;
            border-radius:20px;
            font-size:12px;
          ">${puzzle.difficulty}</span>
        </div>

        <div class="chess-progress">
          ${PUZZLES.map(
            (_, index) => `
            <span class="${index <= puzzleIndex ? "active" : ""}"></span>
          `,
          ).join("")}
        </div>

        <p style="color:#bdc6d2;margin:8px 0">
          Putih jalan. Temukan langkah yang menghasilkan skakmat dalam 3 langkah.
        </p>
      </div>

      <div class="chess-layout">
        <div>
          <div class="chess-board"></div>
        </div>

        <div class="chess-side">
          <h3 style="margin:0 0 8px">♟️ Misi Catur</h3>

          <p style="font-size:13px;color:#bdc6d2">
            Gerakkan bidak putih untuk mengalahkan raja hitam.
          </p>

          <div class="chess-status" id="chess-status">
            Pilih bidak putih yang ingin digerakkan.
          </div>

          <div style="font-size:13px;color:#cbd5e1">
            Langkah kamu:
            <strong id="chess-move-count">0 / 3</strong>
          </div>

          <button class="chess-button" id="chess-hint">
            💡 Lihat Petunjuk
          </button>

          <div class="chess-hint" id="chess-hint-text">
            ${puzzle.hint}
          </div>

          <button class="chess-button" id="chess-reset">
            ↻ Ulangi Tantangan
          </button>
        </div>
      </div>
    `;

    renderBoard();

    root.querySelector("#chess-hint").addEventListener("click", () => {
      hintVisible = !hintVisible;

      root.querySelector("#chess-hint-text").style.display = hintVisible
        ? "block"
        : "none";
    });

    root.querySelector("#chess-reset").addEventListener("click", resetPuzzle);

    root
      .querySelector(".chess-board")
      .addEventListener("click", handleBoardClick);
  }

  function setStatus(message) {
    const element = root.querySelector("#chess-status");

    if (element) {
      element.textContent = message;
    }
  }

  function updateMoveCount() {
    const element = root.querySelector("#chess-move-count");

    if (element) {
      element.textContent = `${Math.min(Math.floor(ply / 2) + (ply % 2), 3)} / 3`;
    }
  }

  function handleBoardClick(event) {
    if (locked || finished) return;

    const button = event.target.closest("[data-square]");

    if (!button) return;

    const square = button.dataset.square;
    const piece = game.get(square);

    if (selectedSquare && legalTargets.includes(square)) {
      makePlayerMove(selectedSquare, square);
      return;
    }

    if (piece && piece.color === "w") {
      selectedSquare = square;

      legalTargets = game
        .moves({
          square,
          verbose: true,
        })
        .map((move) => move.to);

      renderBoard();
      return;
    }

    selectedSquare = null;
    legalTargets = [];

    renderBoard();
  }

  function makePlayerMove(from, to) {
    const expectedMove = currentPuzzle().solution[ply];
    const attemptedMove = from + to;

    if (attemptedMove !== expectedMove) {
      selectedSquare = null;
      legalTargets = [];

      setStatus("❌ Langkah belum tepat. Coba cari kombinasi lain.");
      renderBoard();

      return;
    }

    const move = game.move({
      from,
      to,
      promotion: "q",
    });

    if (!move) {
      setStatus("Langkah tidak valid. Coba lagi.");
      return;
    }

    ply++;

    selectedSquare = null;
    legalTargets = [];

    renderBoard();
    updateMoveCount();

    if (game.isCheckmate()) {
      finishPuzzle();
      return;
    }

    setStatus("✓ Langkah benar! Lawan sedang bergerak...");
    locked = true;

    setTimeout(() => {
      makeOpponentMove();
    }, 650);
  }

  function makeOpponentMove() {
    if (finished) return;

    const expectedMove = currentPuzzle().solution[ply];

    if (!expectedMove) {
      setStatus("Terjadi kesalahan pada urutan puzzle.");
      locked = false;
      return;
    }

    const from = expectedMove.slice(0, 2);
    const to = expectedMove.slice(2, 4);

    const move = game.move({
      from,
      to,
      promotion: "q",
    });

    if (!move) {
      setStatus("Terjadi kesalahan saat menjalankan langkah lawan.");
      locked = false;
      return;
    }

    ply++;

    renderBoard();
    updateMoveCount();

    if (game.isCheckmate()) {
      finishPuzzle();
      return;
    }

    setStatus("Giliran kamu. Temukan langkah berikutnya!");
    locked = false;
  }

  function resetPuzzle() {
    game = new Chess(currentPuzzle().fen);

    selectedSquare = null;
    legalTargets = [];
    ply = 0;
    locked = false;
    finished = false;
    hintVisible = false;

    render();
  }

  function finishPuzzle() {
    if (!game.isCheckmate()) {
      setStatus("Belum skakmat. Coba lagi.");
      locked = false;
      return;
    }

    locked = true;

    if (puzzleIndex < PUZZLES.length - 1) {
      root.innerHTML = `
        <div class="chess-success">
          <div style="font-size:65px">♚</div>
          <h2>CHECKMATE!</h2>
          <p>
            Tantangan ${puzzleIndex + 1} berhasil diselesaikan!
          </p>
          <button class="chess-button primary" id="chess-next">
            Tantangan Berikutnya →
          </button>
        </div>
      `;

      root.querySelector("#chess-next").addEventListener("click", () => {
        puzzleIndex++;
        resetPuzzle();
      });

      return;
    }

    finished = true;

    root.innerHTML = `
      <div class="chess-success">
        <div style="font-size:70px">🏆</div>
        <h2>CHECKMATE!</h2>
        <h3>Semua Tantangan Berhasil!</h3>

        <p>
          Kamu berhasil menyelesaikan seluruh puzzle catur.
        </p>

        <div style="
          margin:25px auto;
          padding:20px;
          max-width:180px;
          background:#18212d;
          border-radius:12px;
        ">
          <div style="font-size:13px;color:#bdc6d2">
            ANGKA PETUNJUK
          </div>
          <strong style="font-size:48px;color:#facc15">6</strong>
        </div>

        <p style="color:#6ee7b7">
          Angka 6 berhasil didapatkan!
        </p>
      </div>
    `;

    onSuccess?.("6");
  }

  render();
}
