import { mountWordPuzzle } from "../minigames/wordPuzzle.js";
import { mountChess } from "../minigames/chess.js";
import { mountImagePuzzle } from "../minigames/imagePuzzle.js";
import { mountArchery } from "../minigames/archery.js";

export function createGameManager({ onComplete }) {
  let currentGame = null;

  const games = {
    imagePuzzle: {
      title: "Puzzle Gambar",
      description: "Susun potongan gambar hingga menjadi gambar utuh.",
      icon: "🧩",
      color: "#3284e8",
    },

    chess: {
      title: "Puzzle Catur",
      description:
        "Temukan kombinasi langkah yang menghasilkan skakmat dalam 3 langkah.",
      icon: "♟️",
      color: "#32a878",
    },

    archery: {
      title: "Lempar Panah",
      description: "Tembak target pada jarak 10 m, 20 m, dan 30 m.",
      icon: "🏹",
      color: "#d58b37",
    },

    wordPuzzle: {
      title: "Susun Kata",
      description: "Susun huruf acak menjadi kata yang benar.",
      icon: "🔤",
      color: "#9b63d1",
    },
  };

  const overlay = document.createElement("div");
  overlay.id = "game-overlay";

  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "9999",
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0,0,0,.8)",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  });

  const panel = document.createElement("div");

  Object.assign(panel.style, {
    position: "relative",
    width: "min(900px, 100%)",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "30px",
    borderRadius: "18px",
    background: "#202733",
    color: "#ffffff",
    boxShadow: "0 20px 70px rgba(0,0,0,.5)",
  });

  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  function open(gameId) {
    const game = games[gameId];

    if (!game) {
      console.error("Game tidak ditemukan:", gameId);
      return;
    }

    currentGame = gameId;
    overlay.style.display = "flex";

    panel.innerHTML = `
      <button id="close-game" style="
        position:absolute;
        top:18px;
        right:20px;
        border:0;
        background:#3b4655;
        color:white;
        width:38px;
        height:38px;
        border-radius:50%;
        font-size:22px;
        cursor:pointer;
      ">&times;</button>

      <div style="margin-bottom:25px">
        <div style="
          display:inline-block;
          padding:7px 13px;
          border-radius:20px;
          background:${game.color};
          font-size:12px;
          font-weight:bold;
          margin-bottom:15px;
        ">MINI GAME</div>

        <h1 style="font-size:30px;margin:0 0 10px">
          ${game.title}
        </h1>

        <p style="color:#bdc6d2;margin:0">
          ${game.description}
        </p>
      </div>

      <div id="game-content"></div>
    `;

    panel.querySelector("#close-game").addEventListener("click", close);

    renderGame(gameId);
  }

  function renderGame(gameId) {
    const content = panel.querySelector("#game-content");

    if (gameId === "wordPuzzle") {
      mountWordPuzzle(content, (digit) => {
        complete(digit);
      });
      return;
    }

    if (gameId === "chess") {
      mountChess(content, (digit) => {
        complete(digit);
      });
      return;
    }
    if (gameId === "imagePuzzle") {
      mountImagePuzzle(content, (digit) => {
        complete(digit);
      });

      return;
    }
    if (gameId === "archery") {
      mountArchery(content, (digit) => {
        complete(digit);
      });

      return;
    }

    const game = games[gameId];

    content.innerHTML = `
      <div style="
        padding:35px;
        text-align:center;
        background:#2b3543;
        border-radius:14px;
      ">
        <div style="font-size:65px;margin-bottom:15px">
          ${game.icon}
        </div>

        <h2>${game.title}</h2>

        <p style="color:#bdc6d2">
          Modul permainan ini belum dipasang.
        </p>
      </div>
    `;
  }

  function complete(digit) {
    if (!currentGame) return;

    const completedGame = currentGame;

    onComplete?.(completedGame, String(digit));

    close();
  }

  function close() {
    overlay.style.display = "none";
    currentGame = null;
  }

  return {
    open,
    close,
    complete,

    isOpen() {
      return overlay.style.display === "flex";
    },

    getCurrentGame() {
      return currentGame;
    },
  };
}
