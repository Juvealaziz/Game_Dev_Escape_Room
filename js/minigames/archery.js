export function mountArchery(container, onSuccess) {
  const rounds = [
    { distance: 10, radius: 0.34, difficulty: "Mudah" },
    { distance: 20, radius: 0.27, difficulty: "Menengah" },
    { distance: 30, radius: 0.2, difficulty: "Sulit" },
  ];

  let roundIndex = 0;
  let shots = [];
  let totalScore = 0;
  let roundScore = 0;
  let aim = { x: 0.5, y: 0.5 };
  let gameFinished = false;
  let roundFinished = false;

  const style = document.createElement("style");
  style.textContent = `
    .archery-game {
      color: white;
      font-family: Arial, sans-serif;
    }

    .archery-info {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 15px;
    }

    .archery-badge {
      padding: 7px 13px;
      border-radius: 20px;
      background: #d58b37;
      font-size: 12px;
      font-weight: bold;
    }

    .archery-progress {
      display: flex;
      gap: 7px;
      margin: 15px 0;
    }

    .archery-progress span {
      height: 7px;
      flex: 1;
      border-radius: 10px;
      background: #475569;
    }

    .archery-progress span.active {
      background: #d58b37;
    }

    .archery-canvas-wrap {
      position: relative;
      width: 100%;
      background: #17212c;
      border-radius: 14px;
      overflow: hidden;
      border: 2px solid #475569;
    }

    .archery-canvas {
      display: block;
      width: 100%;
      height: auto;
      cursor: crosshair;
      touch-action: manipulation;
    }

    .archery-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 15px;
    }

    .archery-stat {
      padding: 13px 8px;
      background: #2b3543;
      border-radius: 10px;
      text-align: center;
    }

    .archery-stat small {
      display: block;
      color: #bdc6d2;
      margin-bottom: 6px;
    }

    .archery-stat strong {
      font-size: 23px;
    }

    .archery-status {
      margin-top: 15px;
      padding: 14px;
      background: #18212d;
      border-radius: 9px;
      color: #e5e7eb;
      line-height: 1.5;
      text-align: center;
    }

    .archery-button {
      width: 100%;
      border: 0;
      padding: 13px;
      margin-top: 12px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
      background: #d58b37;
      color: white;
    }

    .archery-button:hover {
      filter: brightness(1.12);
    }

    .archery-button.secondary {
      background: #475569;
    }

    .archery-success {
      text-align: center;
      padding: 30px 15px;
      background: #263b36;
      border-radius: 12px;
    }

    .archery-success h2 {
      color: #6ee7b7;
      font-size: 30px;
    }

    @media(max-width: 500px) {
      .archery-stats {
        gap: 6px;
      }

      .archery-stat {
        padding: 10px 5px;
      }

      .archery-stat strong {
        font-size: 19px;
      }
    }
  `;

  container.appendChild(style);

  const root = document.createElement("div");
  root.className = "archery-game";
  container.appendChild(root);

  function getRound() {
    return rounds[roundIndex];
  }

  function render() {
    const round = getRound();

    root.innerHTML = `
      <div class="archery-info">
        <strong>🏹 Lapangan Panahan</strong>
        <span class="archery-badge">
          ${round.difficulty}
        </span>
      </div>

      <div class="archery-progress">
        ${rounds
          .map(
            (_, i) => `
          <span class="${i <= roundIndex ? "active" : ""}"></span>
        `,
          )
          .join("")}
      </div>

      <p style="color:#bdc6d2;line-height:1.5">
        Bidik bagian tengah target dan kumpulkan minimal
        <b>12 poin</b> dari 3 anak panah untuk lolos.
      </p>

      <div class="archery-canvas-wrap">
        <canvas
          class="archery-canvas"
          width="800"
          height="480"
        ></canvas>
      </div>

      <div class="archery-stats">
        <div class="archery-stat">
          <small>Jarak</small>
          <strong>${round.distance} m</strong>
        </div>

        <div class="archery-stat">
          <small>Anak Panah</small>
          <strong id="archery-shots">0 / 3</strong>
        </div>

        <div class="archery-stat">
          <small>Skor</small>
          <strong id="archery-score">0</strong>
        </div>
      </div>

      <div class="archery-status" id="archery-status">
        Arahkan bidikan ke target, kemudian klik untuk menembak.
      </div>

      <button class="archery-button" id="archery-shoot">
        🏹 TEMBAK PANAH
      </button>

      <button class="archery-button secondary" id="archery-reset">
        ↻ Ulangi Jarak Ini
      </button>
    `;

    const canvas = root.querySelector("canvas");

    canvas.addEventListener("pointermove", handleAim);
    canvas.addEventListener("pointerdown", handleCanvasShoot);

    root.querySelector("#archery-shoot").addEventListener("click", shoot);

    root.querySelector("#archery-reset").addEventListener("click", resetRound);

    draw();
    updateStats();
  }

  function getCanvasPoint(event) {
    const canvas = root.querySelector("canvas");
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  function handleAim(event) {
    if (roundFinished || gameFinished) return;

    aim = getCanvasPoint(event);
    draw();
  }

  function handleCanvasShoot(event) {
    if (roundFinished || gameFinished) return;

    aim = getCanvasPoint(event);
    shoot();
  }

  function getTarget() {
    const canvas = root.querySelector("canvas");

    const minDimension = Math.min(canvas.width, canvas.height);

    return {
      x: canvas.width * 0.5,
      y: canvas.height * 0.43,
      radius: minDimension * getRound().radius,
    };
  }

  function draw() {
    const canvas = root.querySelector("canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Latar lapangan
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#344b60");
    gradient.addColorStop(1, "#17212c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Garis lapangan
    ctx.strokeStyle = "rgba(255,255,255,.10)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 8; i++) {
      const y = 60 + i * 55;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const target = getTarget();

    // Tiang target
    ctx.fillStyle = "#8b5e34";
    ctx.fillRect(
      target.x - 7,
      target.y + target.radius * 0.7,
      14,
      height - (target.y + target.radius * 0.7),
    );

    // Papan target
    const colors = ["#facc15", "#f8fafc", "#2563eb", "#dc2626", "#facc15"];

    colors.forEach((color, index) => {
      const radius = target.radius * (1 - index * 0.19);

      ctx.beginPath();
      ctx.arc(target.x, target.y, radius, 0, Math.PI * 2);

      ctx.fillStyle = color;
      ctx.fill();

      ctx.strokeStyle = "rgba(0,0,0,.35)";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Titik pusat
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius * 0.045, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();

    // Gambar anak panah yang sudah ditembak
    shots.forEach((shot) => {
      const x = shot.x * width;
      const y = shot.y * height;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.6);

      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();

      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(6, -5);
      ctx.lineTo(6, 5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    });

    // Bidikan
    if (!roundFinished && !gameFinished) {
      const x = aim.x * width;
      const y = aim.y * height;

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x - 23, y);
      ctx.lineTo(x + 23, y);
      ctx.moveTo(x, y - 23);
      ctx.lineTo(x, y + 23);
      ctx.stroke();
    }

    // Label jarak
    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";
    ctx.fillText(`TARGET ${getRound().distance} M`, 20, 35);
  }

  function calculateScore(x, y) {
    const canvas = root.querySelector("canvas");
    const target = getTarget();

    const dx = x * canvas.width - target.x;
    const dy = y * canvas.height - target.y;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const ratio = distance / target.radius;

    if (ratio <= 0.1) return 10;
    if (ratio <= 0.28) return 8;
    if (ratio <= 0.48) return 6;
    if (ratio <= 0.7) return 4;
    if (ratio <= 1.0) return 2;

    return 0;
  }

  function shoot() {
    if (roundFinished || gameFinished) return;

    if (shots.length >= 3) return;

    const score = calculateScore(aim.x, aim.y);

    shots.push({
      x: aim.x,
      y: aim.y,
      score,
    });

    roundScore += score;
    totalScore += score;

    draw();
    updateStats();

    if (score === 10) {
      setStatus("🎯 TEPAT DI TENGAH! Kamu mendapatkan 10 poin.");
    } else if (score > 0) {
      setStatus(`Bagus! Anak panah mengenai target: ${score} poin.`);
    } else {
      setStatus("Meleset! Anak panah tidak mengenai target.");
    }

    if (shots.length === 3) {
      roundFinished = true;
      finishRound();
    }
  }

  function updateStats() {
    const shotElement = root.querySelector("#archery-shots");
    const scoreElement = root.querySelector("#archery-score");

    if (shotElement) {
      shotElement.textContent = `${shots.length} / 3`;
    }

    if (scoreElement) {
      scoreElement.textContent = roundScore;
    }
  }

  function setStatus(message) {
    const element = root.querySelector("#archery-status");

    if (element) {
      element.textContent = message;
    }
  }

  function finishRound() {
    const passed = roundScore >= 12;

    if (!passed) {
      setStatus(
        `Belum berhasil! Skor kamu ${roundScore}. Minimal 12 poin. Ulangi jarak ini.`,
      );

      return;
    }

    if (roundIndex < rounds.length - 1) {
      setStatus(`✓ Berhasil! Kamu lolos jarak ${getRound().distance} meter.`);

      const button = root.querySelector("#archery-shoot");

      button.textContent = "LANJUT KE JARAK BERIKUTNYA →";
      button.onclick = nextRound;
      button.replaceWith(button.cloneNode(true));

      const newButton = root.querySelector("#archery-shoot");
      newButton.textContent = "LANJUT KE JARAK BERIKUTNYA →";
      newButton.addEventListener("click", nextRound);

      return;
    }

    finishGame();
  }

  function nextRound() {
    if (roundIndex >= rounds.length - 1) return;

    roundIndex++;

    shots = [];
    roundScore = 0;
    aim = { x: 0.5, y: 0.5 };
    roundFinished = false;

    render();
  }

  function resetRound() {
    if (gameFinished) return;

    totalScore -= roundScore;
    shots = [];
    roundScore = 0;
    aim = { x: 0.5, y: 0.5 };
    roundFinished = false;

    render();
  }

  function finishGame() {
    gameFinished = true;

    root.innerHTML = `
      <div class="archery-success">
        <div style="font-size:70px">🏆</div>

        <h2>ARCHERY MASTER!</h2>

        <p>
          Kamu berhasil menyelesaikan seluruh tantangan panahan!
        </p>

        <div style="
          background:#18212d;
          padding:20px;
          border-radius:12px;
          margin:20px auto;
          max-width:220px;
        ">
          <small style="color:#bdc6d2">TOTAL SKOR</small>
          <div style="font-size:40px;font-weight:bold">
            ${totalScore}
          </div>
        </div>

        <div style="
          background:#18212d;
          padding:20px;
          border-radius:12px;
          margin:20px auto;
          max-width:180px;
        ">
          <small style="color:#bdc6d2">ANGKA PETUNJUK</small>
          <div style="font-size:48px;color:#facc15;font-weight:bold">
            8
          </div>
        </div>

        <p style="color:#6ee7b7">
          Angka 8 berhasil didapatkan!
        </p>
      </div>
    `;

    onSuccess?.("8");
  }

  render();
}
