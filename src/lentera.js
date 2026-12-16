import { attempt } from "./report.js";
import { learn } from "./harian.js";
import { ports } from "./mercusuar.js";
import { pets } from "./koleksi.js";
const food = ["🍎", "🥛", "🍌", "🍞"];
const orders = [
  [0, 1],
  [2, 3],
  [1, 2],
  [3, 0],
  [0, 2],
];
const names = ["API", "IKAN", "KOPI", "RODA", "LAMPU"];
const icons = ["🔥", "🐟", "☕", "🛞", "💡"];
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function challenge(
  mode,
  { data, btn, shell, chime, save, speak, after },
) {
  const pairs = mode === "pairs",
    spell = mode === "spell";
  const pet = ports[mode][4],
    title = pets[pet][0] + " " + pets[pet][1];
  let score = 0,
    step = 0,
    first,
    busy = false,
    goal;
  function draw() {
    step = 0;
    const word = names[score];
    goal = spell ? [...word] : orders[score].map((i) => food[i]);
    const hint = pairs
      ? "Pasangkan gambar dan kata"
      : spell
        ? "Susun huruf"
        : "Ikuti urutan pesanan";
    const choices = pairs
      ? shuffle([...icons, ...names])
      : shuffle(spell ? [...word] : [...food]);
    const cards = choices
      .map((v, i) => btn("pick-" + i, pairs ? "★" : v, "tile"))
      .join("");
    shell(
      '<article class="market puzzle"><b>' +
        title +
        " · " +
        hint +
        '</b><div class="rating"></div>' +
        (pairs
          ? ""
          : '<div class="goal">' +
            (spell ? icons[score] : "") +
            goal.map((v) => "<span>" + v + "</span>").join("") +
            "</div>") +
        '<div class="deck">' +
        cards +
        "</div></article>",
    );
    const panel = document.querySelector(".puzzle");
    panel.querySelectorAll(".tile").forEach((el, i) => {
      el.dataset.value = choices[i];
      if (pairs) el.setAttribute("aria-label", "Kartu " + (i + 1));
    });
    rating();
    if (!pairs)
      speak((spell ? "word" : "chef") + score, score === 0 ? 4800 : 0);
  }
  function rating() {
    document.querySelector(".rating").textContent =
      "★".repeat(score) + "☆".repeat(5 - score);
  }
  function done() {
    const fresh = !data.missions.includes(mode);
    if (fresh) data.missions.push(mode);
    if (!data.friends.includes(pet)) data.friends.push(pet);
    if (!data.pet) data.pet = pet;
    save();
    speak("cat22");
    shell(
      '<footer class="reward2"><strong>★★★★★　+10 🪙</strong><p>' +
        title +
        (fresh ? " masuk koleksimu!" : " senang sekali!") +
        '</p><div class="tools">' +
        btn("album", "🐾 Koleksi") +
        btn("lentera", "🏮 " + data.missions.length + "/3 Lanjut", "turq") +
        "</div></footer>",
    );
  }
  draw();
  return (b) => {
    if (busy || b.disabled) return;
    const v = b.dataset.value;
    if (pairs) {
      b.textContent = v;
      b.setAttribute("aria-label", v);
      b.disabled = true;
      if (!first) {
        first = b;
        return;
      }
      const a = first;
      first = null;
      if (
        ![
          [a, b],
          [b, a],
        ].some(
          ([x, y]) =>
            icons.includes(x.dataset.value) &&
            names[icons.indexOf(x.dataset.value)] === y.dataset.value,
        )
      ) {
        busy = true;
        speak("again22");
        after(() => {
          for (const c of [a, b]) {
            c.textContent = "★";
            c.disabled = false;
            c.setAttribute(
              "aria-label",
              "Kartu " + (+c.dataset.do.slice(5) + 1),
            );
          }
          busy = false;
        }, 950);
        return;
      }
      a.classList.add("matched");
    } else {
      if (spell) attempt(data, 2, goal[step], v === goal[step]);
      if (v !== goal[step]) {
        b.animate([{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], {
          duration: 350,
        });
        speak((spell ? "word" : "chef") + score);
        return;
      }
      b.disabled = true;
      document.querySelectorAll(".goal span")[step++].classList.add("matched");
      if (step < goal.length) {
        chime([523]);
        return;
      }
    }
    b.classList.add("matched");
    busy = true;
    score++;
    data.coins += 2;
    data.stars++;
    learn(data, mode);
    save();
    rating();
    document.querySelector("main header b").textContent = "🪙 " + data.coins;
    chime([659, 784, 1046]);
    if (score === 5) return done();
    after(
      () => {
        busy = false;
        if (!pairs) draw();
      },
      pairs ? 180 : 620,
    );
  };
}
