import { attempt } from "./report.js";
import { daily, learn, level } from "./harian.js";
import { pets } from "./koleksi.js";
const lessons = {
  awal: [
    ["🐮 SAPI", "S", "M", "B"],
    ["👁️ MATA", "M", "T", "P"],
    ["🐟 IKAN", "I", "A", "U"],
    ["⚽ BOLA", "B", "L", "D"],
    ["🧢 TOPI", "T", "P", "K"],
  ],
  rima: [
    ["📚 BUKU", "KUKU", "APEL", "IKAN"],
    ["⚽ BOLA", "GULA", "SAPI", "ROTI"],
    ["🐮 SAPI", "TOPI", "KAKI", "BOLA"],
    ["🎀 PITA", "MATA", "RODA", "SUSU"],
    ["🪨 BATU", "SEPATU", "PISANG", "MEJA"],
  ],
  jejak: [
    ["🥥", "KE", "LA", "PA"],
    ["🍈", "PE", "PA", "YA"],
    ["👟", "SE", "PA", "TU"],
    ["⛵", "PE", "RA", "HU"],
    ["🌈", "PE", "LA", "NGI"],
  ],
};
export function companion(d) {
  return d.pet
    ? pets[d.pet][0] +
        " " +
        pets[d.pet][1] +
        " · Lv. " +
        level(d) +
        (level(d) < 10 ? " · " + ((d.xp[d.pet] || 0) % 5) + "/5 XP" : " ★")
    : "🥚 Sarang";
}
export function playSea(mode, { shell, data, btn, speak, save, chime, after }) {
  let n = 0,
    step = 0,
    busy = false;
  const trail = mode === "jejak";
  const label = {
    awal: "Huruf pertama",
    rima: "Bunyi akhir yang sama",
    jejak: "Ikuti jejak suku kata",
  }[mode];
  function draw() {
    const [hint, ...parts] = lessons[mode][n];
    const options = [...parts];
    for (let j = 2; j; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [options[j], options[k]] = [options[k], options[j]];
    }
    shell(
      '<article class="market lagoon"><b>' +
        label +
        '</b><div class="rating">' +
        "★".repeat(n) +
        "☆".repeat(5 - n) +
        '</div><div class="seaHint">' +
        hint +
        (trail
          ? " " + parts.map((x) => "<span>" + x + "</span>").join(" ")
          : "") +
        '</div><div class="stock">' +
        options.map((x) => btn("sea-" + x, x)).join("") +
        "</div></article>",
    );
    speak(mode + n, n ? 0 : 4300);
  }
  draw();
  return (value, b) => {
    if (busy || b.disabled) return;
    attempt(
      data,
      mode === "awal" ? 0 : mode === "jejak" ? 1 : 2,
      lessons[mode][n][step + 1],
      value === lessons[mode][n][step + 1],
    );
    if (value !== lessons[mode][n][step + 1]) {
      speak(mode + n);
      b.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], {
        duration: 350,
      });
      return;
    }
    b.disabled = true;
    b.classList.add("owned");
    if (trail) {
      document.querySelectorAll(".seaHint span")[step++].classList.add("owned");
      if (step < 3) {
        chime([523, 659]);
        return;
      }
    }
    busy = true;
    step = 0;
    n++;
    learn(data, mode);
    data.coins += 2;
    data.stars++;
    if (n === 5) {
      daily(data).pearl = 1;
      if (!data.pearls.includes(mode)) data.pearls.push(mode);
    }
    save();
    chime([523, 659, 784]);
    document.querySelector(".rating").textContent =
      "★".repeat(n) + "☆".repeat(5 - n);
    after(() => {
      if (n < 5) {
        busy = false;
        draw();
        return;
      }
      speak("mutiaraOK");
      shell(
        '<footer class="reward2"><strong>🦪 Mutiara ' +
          data.pearls.length +
          "/3 · +10 🪙</strong><p>" +
          companion(data) +
          '</p><div class="tools">' +
          btn("harian", "🎁 Harian") +
          btn("nest", "🐾 Sarang") +
          btn("mutiara", "Lanjut", "turq") +
          "</div></footer>",
      );
    }, 650);
  };
}
