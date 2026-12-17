import { active } from "./profiles.js";
import { totals, attempt, resetTry } from "./report.js";
import { learn } from "./harian.js";
import { storeCollection } from "./koleksi.js";
const cards = [
  ["⚽", "BOLA", "Uwi menendang …"],
  ["📕", "BUKU", "Uwi membaca …"],
  ["🧢", "TOPI", "Uwi memakai …"],
  ["🐮", "SAPI", "Hewan ini …"],
  ["👀", "MATA", "Aku melihat dengan …"],
  ["🦶", "KAKI", "Aku berjalan dengan …"],
  ["🍞", "ROTI", "Uwi makan …"],
  ["🪵", "MEJA", "Buku di atas …"],
  ["🐴", "KUDA", "Uwi menunggang …"],
  ["🎀", "PITA", "Mimi mengikat …"],
];
const labels = ["Huruf", "Suku kata", "Kata", "Kalimat"];
export function startLevel(stats) {
  const weak = stats.breakdown
    .map((x, i) => ({ ...x, i }))
    .filter((x) => x.total >= 2 && x.right / x.total < 0.8)
    .sort((a, b) => a.right / a.total - b.right / b.total);
  if (weak.length) return weak[0].i;
  if (stats.letters.length) return 0;
  return Math.min(
    3,
    stats.breakdown.findIndex((x) => x.total < 3) === -1
      ? 3
      : stats.breakdown.findIndex((x) => x.total < 3),
  );
}
export function nextLevel(level, streak, missed) {
  if (missed) return [Math.max(0, level - 1), 0];
  return streak === 1 ? [Math.min(3, level + 1), 0] : [level, streak + 1];
}
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function coach({ main, data, say, chime, exit, voice }) {
  resetTry();
  const stats = totals(data, 7);
  let level = voice ? 2 : startLevel(stats),
    streak = 0,
    n = 0,
    missed = false,
    busy = false,
    timer,
    rec,
    watchdog,
    closed = false,
    letterIndex = 0;
  const queue = [
    ...new Set([
      ...stats.letters.map((x) => x.letter),
      ...ABC.slice(data.letterOffset),
      ...ABC.slice(0, data.letterOffset),
    ]),
  ];
  const offset = Math.floor(Math.random() * cards.length);
  const panel = document.createElement("article");
  panel.className = "coach26";
  main.replaceChildren(panel);
  const stop = () => {
    clearTimeout(watchdog);
    const old = rec;
    rec = null;
    try {
      old?.abort();
    } catch {}
  };
  const hide = () => {
    if (document.hidden) {
      stop();
      const b = panel.querySelector("#mic26");
      if (b) b.disabled = false;
    }
  };
  const close = () => {
    closed = true;
    clearTimeout(timer);
    stop();
    document.removeEventListener("visibilitychange", hide);
    say("");
    exit();
  };
  document.addEventListener("visibilitychange", hide);
  const get = (s) => panel.querySelector(s);
  function ask() {
    if (closed) return;
    busy = false;
    missed = false;
    const id = (offset + n) % cards.length,
      [symbol, word, sentence] = cards[id];
    const letter = queue[letterIndex],
      idx = ABC.indexOf(letter);
    const target =
      level === 0
        ? letter.toLowerCase()
        : level === 1
          ? word.slice(0, 2)
          : word;
    const choices = [target];
    for (let i = 1; choices.length < 3; i++) {
      const v =
        level === 0
          ? ABC[(idx + i) % 26].toLowerCase()
          : cards[(id + i) % cards.length][1].slice(0, level === 1 ? 2 : 4);
      if (!choices.includes(v)) choices.push(v);
    }
    const picture =
      id === 7
        ? '<svg width="78" height="54" viewBox="0 0 78 54"><path d="M10 12v38 M68 12v38" stroke="#854327" stroke-width="9"/><rect width="78" height="16" rx="6" fill="#d88144"/></svg>'
        : symbol;
    const hint = voice
      ? word
      : [
          letter,
          picture + " … " + word.slice(2),
          picture,
          picture + " " + sentence,
        ][level];
    const line = voice
      ? "baca26"
      : level === 0
        ? "kecil" + letter
        : level === 1
          ? "suku26_" + id
          : "kata26_" + id;
    const caption = voice
      ? "Baca kata ini"
      : [
          "Pilih huruf kecil",
          "Lengkapi kata",
          "Cari nama gambar",
          "Lengkapi kalimat",
        ][level];
    const shift = Math.floor(Math.random() * 3);
    choices.push(...choices.splice(0, shift));
    panel.innerHTML =
      '<header><button id="exit26" aria-label="Kembali">←</button><b>' +
      labels[level] +
      " · " +
      (n + 1) +
      '/5</b><button id="hear26" aria-label="Dengarkan">🔊</button></header><div class="rate26">' +
      "★".repeat(n) +
      "☆".repeat(5 - n) +
      "</div><strong>" +
      caption +
      '</strong><div class="hint26">' +
      hint +
      '</div><div class="choices26">' +
      choices
        .map((x) => '<button data-answer="' + x + '">' + x + "</button>")
        .join("") +
      '</div><p role="status"></p>';
    get("#exit26").onclick = close;
    get("#hear26").onclick = () => {
      stop();
      if (get("#mic26")) get("#mic26").disabled = false;
      say(voice ? "kata26_" + id : line);
    };
    const message = get("[role=status]");
    const options = get(".choices26");
    function answer(value) {
      if (busy || closed) return;
      stop();
      if (!options.hidden) attempt(data, level, target, value === target);
      if (value !== target) {
        missed = true;
        message.textContent = "Coba lagi, ya!";
        const wrong = get('[data-answer="' + value + '"]');
        if (wrong) wrong.disabled = true;
        say(voice ? "ulang26" : line);
        return;
      }
      busy = true;
      chime([523, 659, 880]);
      say("");
      message.textContent = "Hebat! " + target;
      get('[data-answer="' + target + '"]').classList.add("right26");
      if (level === 0) {
        letterIndex++;
        data.letterOffset = (data.letterOffset + 1) % 26;
      }
      if (!voice) [level, streak] = nextLevel(level, streak, missed);
      n++;
      data.stars++;
      data.coins += 2;
      learn(data, "coach");
      storeCollection(data);
      timer = setTimeout(() => {
        if (n < 5) return ask();
        panel.innerHTML =
          '<div class="rate26">★★★★★</div><strong>Hebat, latihan selesai!</strong><p>+10 🪙</p><button id="exit26">Kembali</button>';
        get("#exit26").onclick = close;
      }, 750);
    }
    for (const b of options.children)
      b.onclick = () => answer(b.dataset.answer);
    if (voice) {
      const fallback = (text) => {
        stop();
        if (closed || busy) return;
        message.textContent = text;
        options.hidden = false;
        get(".hint26").innerHTML = picture;
        get("strong").textContent = "Cari nama gambar";
        get("#mic26")?.remove();
        get("#tap26")?.remove();
      };
      const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!active.voice || !Speech)
        fallback(
          !active.voice
            ? "Mikrofon belum diizinkan di pengaturan orang tua."
            : "Browser ini belum mendukung suara. Gunakan tombol.",
        );
      else {
        options.hidden = true;
        options.insertAdjacentHTML(
          "beforebegin",
          '<button id="mic26">🎙️ Mulai bicara</button> <button id="tap26">Pakai tombol</button>',
        );
        get("#tap26").onclick = () => fallback("Ketuk kata yang cocok.");
        get("#mic26").onclick = () => {
          if (busy || rec) return;
          say("");
          try {
            const s = (rec = new Speech());
            s.lang = "id-ID";
            s.maxAlternatives = 3;
            s.continuous = false;
            s.interimResults = false;
            get("#mic26").disabled = true;
            message.textContent = "Mendengarkan…";
            const retry = () => {
              if (s !== rec) return;
              stop();
              get("#mic26").disabled = false;
              message.textContent =
                "Belum terdengar jelas. Coba lagi atau pilih tombol.";
              say("ulang26");
            };
            s.onresult = (e) => {
              if (rec !== s) return;
              const ok = Array.from(e.results[0]).some(
                (a) =>
                  a.transcript
                    .toUpperCase()
                    .replace(/[^A-Z ]/g, "")
                    .trim() === word,
              );
              if (ok) answer(word);
              else retry();
            };
            s.onerror = () => {
              if (s === rec)
                fallback("Suara tidak tersedia. Lanjut dengan tombol.");
            };
            s.onend = retry;
            s.start();
            watchdog = setTimeout(retry, 10000);
          } catch {
            fallback("Mikrofon tidak tersedia. Lanjut dengan tombol.");
          }
        };
      }
    }
    say(
      voice && options.hidden
        ? "baca26"
        : voice
          ? ""
          : n === 0
            ? "latih26"
            : line,
    );
  }
  ask();
}
