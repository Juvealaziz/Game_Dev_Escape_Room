const QUESTIONS = [
  {
    scrambled: "S U M E U M",
    answer: "MUSEUM",
    digit: "3",
    hint: "Tempat menyimpan benda bersejarah.",
  },
  {
    scrambled: "P I N T U",
    answer: "PINTU",
    digit: "7",
    hint: "Digunakan untuk masuk dan keluar ruangan.",
  },
  {
    scrambled: "K U N C I",
    answer: "KUNCI",
    digit: "2",
    hint: "Digunakan untuk membuka gembok.",
  },
];

export function mountWordPuzzle(container, onSuccess) {
  const question = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];

  let selected = [];

  const letters = question.scrambled.split(" ").sort(() => Math.random() - 0.5);

  container.innerHTML = `
    <div style="
      padding:25px;
      background:#2b3543;
      border-radius:14px;
      text-align:center;
    ">
      <h2 style="margin-top:0">Susun Huruf Menjadi Kata</h2>

      <p style="color:#bdc6d2">
        ${question.hint}
      </p>

      <div id="word-answer" style="
        min-height:65px;
        display:flex;
        justify-content:center;
        align-items:center;
        flex-wrap:wrap;
        gap:8px;
        margin:25px 0;
        padding:12px;
        background:#1b222c;
        border:2px dashed #65758b;
        border-radius:12px;
      "></div>

      <div id="word-letters" style="
        display:flex;
        justify-content:center;
        flex-wrap:wrap;
        gap:10px;
        margin-bottom:25px;
      "></div>

      <p id="word-message" style="color:#bdc6d2">
        Pilih huruf sesuai urutan yang benar.
      </p>

      <div style="
        display:flex;
        justify-content:center;
        gap:10px;
        flex-wrap:wrap;
      ">
        <button id="word-reset" style="
          padding:12px 22px;
          border:0;
          border-radius:8px;
          background:#596579;
          color:white;
          cursor:pointer;
        ">
          Ulangi
        </button>

        <button id="word-submit" style="
          padding:12px 22px;
          border:0;
          border-radius:8px;
          background:#9b63d1;
          color:white;
          font-weight:bold;
          cursor:pointer;
        ">
          Periksa Jawaban
        </button>
      </div>
    </div>
  `;

  const answerArea = container.querySelector("#word-answer");
  const letterArea = container.querySelector("#word-letters");
  const message = container.querySelector("#word-message");

  function render() {
    answerArea.innerHTML = "";
    letterArea.innerHTML = "";

    selected.forEach((item, index) => {
      const button = createLetterButton(item.letter);

      button.style.background = "#9b63d1";

      button.addEventListener("click", () => {
        selected.splice(index, 1);
        render();
      });

      answerArea.appendChild(button);
    });

    letters.forEach((letter, index) => {
      if (selected.some((item) => item.index === index)) {
        return;
      }

      const button = createLetterButton(letter);

      button.addEventListener("click", () => {
        selected.push({ letter, index });
        render();
      });

      letterArea.appendChild(button);
    });
  }

  function createLetterButton(letter) {
    const button = document.createElement("button");

    button.textContent = letter;

    Object.assign(button.style, {
      width: "48px",
      height: "52px",
      border: "0",
      borderRadius: "9px",
      background: "#435166",
      color: "white",
      fontSize: "22px",
      fontWeight: "bold",
      cursor: "pointer",
    });

    return button;
  }

  container.querySelector("#word-reset").addEventListener("click", () => {
    selected = [];
    message.textContent = "Susun kembali huruf-hurufnya.";
    render();
  });

  container.querySelector("#word-submit").addEventListener("click", () => {
    const answer = selected.map((item) => item.letter).join("");

    if (answer.length !== question.answer.length) {
      message.textContent = "Lengkapi semua huruf terlebih dahulu.";
      return;
    }

    if (answer === question.answer) {
      message.textContent = `Benar! Kamu mendapatkan angka ${question.digit}.`;
      message.style.color = "#72e6a0";

      container.querySelector("#word-submit").disabled = true;

      onSuccess(question.digit);
    } else {
      message.textContent = "Jawaban belum tepat. Coba lagi!";
      message.style.color = "#ff8585";
    }
  });

  render();
}
