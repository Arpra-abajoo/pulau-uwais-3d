import { archipelago, sites } from "./archipelago.js";
import { goods, pets, buy, place, storeCollection } from "./koleksi.js";
import { joystick } from "./stick.js";
import "./pelangi.css";

const btn = (id, label, cls = "") =>
  `<button class="${cls}" data-do="${id}">${label}</button>`;
const words = [
  ["⚽", "BO", "LA"],
  ["📚", "BU", "KU"],
  ["🧢", "TO", "PI"],
  ["🧱", "BA", "TA"],
  [
    '<svg width="40" height="29" viewBox="0 0 40 29"><path stroke="#934629" stroke-width="6" d="M6 7v20M34 7v20"/><rect width="40" height="9" rx="3" fill="#e79236"/></svg>',
    "ME",
    "JA",
  ],
];
const vowels = [..."AIUEO"];
export function pelangi({
  main,
  stage,
  home,
  data,
  progress,
  unlock,
  chime,
  say,
  replay,
}) {
  let world,
    mode,
    round,
    target,
    locked,
    voice,
    stopStick,
    selected,
    notice,
    delay,
    delayedVoice,
    persisted = true;
  function save() {
    persisted = storeCollection(data);
  }
  function clear() {
    clearTimeout(delay);
    clearTimeout(delayedVoice);
    stopStick?.();
    stopStick = null;
    locked = false;
  }
  function leave() {
    clear();
    main.onclick = null;
    main.className = "";
    document.body.classList.remove("getaway");
    stage.leave();
    home();
  }
  function enter(next = "sail") {
    world = stage.explore(archipelago, (e) => {
      const hit = world.pointAt(e);
      if (mode === "fishing" && hit >= 0)
        main.querySelector('[data-lane="' + hit + '"]')?.click();
    });
    document.body.classList.add("getaway");
    main.onclick = (e) => {
      const b = e.target.closest("[data-do]");
      if (b) {
        unlock();
        act(b.dataset.do, b);
      }
    };
    selected = null;
    notice = "";
    round = 0;
    render(next);
  }
  function shell(body) {
    main.className = "rainbow " + mode;
    const back = mode === "island" || mode === "sail" ? "home" : "island";
    main.innerHTML = `<header>${btn(back, back === "home" ? "🏠" : "←")}<b>🪙 ${data.coins}</b>${btn("repeat", "↻")}</header>${body}${persisted ? "" : '<small class="saveWarn">Simpanan hanya di tab ini</small>'}`;
    main
      .querySelector("header button")
      .setAttribute(
        "aria-label",
        back === "home" ? "Beranda" : "Kembali ke pulau",
      );
    main
      .querySelector("[data-do=repeat]")
      .setAttribute("aria-label", "Ulangi suara");
  }
  function render(next, clip = next) {
    clear();
    mode = next;
    world.show(mode, data, progress.wear);
    voice =
      clip ||
      { destinations: "island", shop: "shop", room: "room", island: "island" }[
        mode
      ];
    if (mode !== "nest") say(clip);
    if (mode === "sail") {
      shell(
        '<div class="welcome">⛵ Pulau Pelangi</div><footer>' +
          btn("island", "Langsung tiba ➜") +
          "</footer>",
      );
      delay = setTimeout(() => render("island"), 3000);
      return;
    }
    if (mode === "island") {
      shell(`<div class="welcome">Pulau Pelangi</div>
 ${Object.entries(sites)
   .map(
     ([id, [, , emoji, title]]) =>
       `<button data-pin="${id}" data-do="walk-${id}">${emoji}<small>${title}</small></button>`,
   )
   .join("")}
 <div class="joystick" aria-label="Joystick Uwi"><i></i></div>
 <div class="dock">${btn("destinations", "🗺️ Peta")}${btn("nest", data.pet ? pets[data.pet][0] : "🥚 " + Math.min(3, data.stars) + "/3")}${btn("shop", "🛍️")}</div>`);
      main
        .querySelector("[data-do=nest]")
        .setAttribute("aria-label", "Sarang hewan");
      main.querySelector("[data-do=shop]").setAttribute("aria-label", "Toko");
      stopStick = joystick(main.querySelector(".joystick"), world.direction);
      return;
    }
    if (mode === "destinations" || mode === "shop") {
      const map = mode === "destinations";
      shell(`<article class="market"><b>${map ? "🗺️ Pulau Pelangi" : "🛍️ Toko Pelangi"}</b>
 <div class="stock">${
   map
     ? Object.entries(sites)
         .map(([id, [, , emoji, name]]) =>
           btn("visit-" + id, `<span>${emoji}</span>${name}`),
         )
         .join("")
     : Object.entries(goods)
         .map(([id, [emoji, name, cost]]) =>
           btn(
             "buy-" + id,
             `<span>${emoji}</span>${name}<small>${data.owned.includes(id) ? "✓ Punya" : cost + " 🪙"}</small>`,
             data.owned.includes(id) ? "owned" : "",
           ),
         )
         .join("")
 }</div>
 ${map ? "" : `<p>${notice || "Ketuk barang untuk membeli"}</p>${btn("room", "🏡 Hias rumah", "turq")}`}</article>`);
      return;
    }
    if (mode === "room") {
      shell(`<div class="welcome">Rumah Uwi</div><footer><strong>${selected === null ? (data.owned.length ? "Pilih dekorasi" : "Cari dekorasi di toko") : selected === "remove" ? "Simpan barang yang mana?" : "Pilih tempat untuk " + goods[selected][1]}</strong>
 <div class="tools">${selected === null ? data.owned.map((id) => btn("decor-" + id, goods[id][0])).join("") + (data.slots.some(Boolean) ? btn("remove", "📦") : "") + btn("shop", "🛍️ Toko", "turq") : [0, 1, 2].map((i) => btn("slot-" + i, ["Kiri", "Tengah", "Kanan"][i])).join("") + btn("room", "×")}</div></footer>`);
      main
        .querySelector("[data-do=remove]")
        ?.setAttribute("aria-label", "Simpan dekorasi");
      for (const id of data.owned)
        main
          .querySelector("[data-do=decor-" + id + "]")
          ?.setAttribute("aria-label", goods[id][1]);
      return;
    }
    if (mode === "nest") {
      const ready = data.stars >= 3;
      voice = data.pet ? "pet" : ready ? "hatch" : "nest";
      say(voice);
      shell(`<div class="welcome">${data.pet ? "Sahabat Uwi" : "Telur Ajaib"}</div><footer>
 <strong>${data.pet ? pets[data.pet][0] + " " + pets[data.pet][1] : ready ? "Telur menetas! Pilih teman" : "Kumpulkan " + (3 - data.stars) + " bintang lagi"}</strong>
 <div class="tools">${
   data.pet
     ? btn("feed", "🍎 Makan") + btn("play", "⚽ Main", "turq")
     : ready
       ? Object.entries(pets)
           .map(([id, [emoji, name]]) => btn("adopt-" + id, emoji + " " + name))
           .join("")
       : btn("fishing", "🎣 Pancing") + btn("racing", "🏎️ Balapan")
 }</div></footer>`);
      return;
    }
    ask();
  }
  function ask() {
    locked = false;
    world.animate("idle");
    const fishing = mode === "fishing";
    target = fishing ? vowels[round] : words[round][1];
    const options = fishing ? vowels : words.map((w) => w[1]);
    const labels = [target, options[(round + 1) % 5], options[(round + 3) % 5]];
    const offset = Math.floor(Math.random() * 3);
    labels.push(...labels.splice(0, offset));
    voice = fishing ? "find" + target : "ask1" + round;
    if (round === 0)
      delayedVoice = setTimeout(() => say(voice), fishing ? 2900 : 4200);
    else say(voice);
    const clue = fishing
      ? "Pancing huruf " + target
      : words[round][0] + " … " + words[round][2];
    shell(`<div class="welcome">${clue}</div><div class="rounds">${"★".repeat(round) + "☆".repeat(5 - round)}</div>
 ${labels.map((l, i) => `<button class="gate" data-lane="${i}" data-do="answer-${l}">${l}</button>`).join("")}`);
  }
  function answer(l, b) {
    if (locked) return;
    clearTimeout(delayedVoice);
    if (l !== target) {
      b.animate([{ scale: "1" }, { scale: ".85" }, { scale: "1" }], {
        duration: 350,
      });
      say(voice);
      return;
    }
    locked = true;
    world.animate("win", +b.dataset.lane);
    b.classList.add("correct");
    chime([523, 659, 784]);
    data.coins += 2;
    data.stars++;
    save();
    main.querySelector("header b").textContent = "🪙 " + data.coins;
    main.querySelector(".rounds").textContent =
      "★".repeat(round + 1) + "☆".repeat(4 - round);
    round++;
    delay = setTimeout(() => {
      if (round < 5) return ask();
      const ready = !data.pet && data.stars >= 3;
      voice = ready ? "prize" : "won2";
      say(voice);
      shell(
        `<footer class="reward2"><strong>★★★★★　+10 🪙</strong><p>${ready ? "Telur siap menetas!" : "Hebat, Uwi!"}</p><div class="tools">${btn("repeat-game", "Ulang")}${btn(ready ? "nest" : "shop", ready ? "🥚 Buka telur" : "🛍️ Toko", "turq")}</div></footer>`,
      );
    }, 1150);
  }
  function act(id, b) {
    if (id === "home") return leave();
    if (id === "repeat") {
      clearTimeout(delayedVoice);
      return replay(voice || "island");
    }
    if (id.startsWith("answer-")) return answer(id.slice(7), b);
    if (id.startsWith("walk-")) {
      const dest = id.slice(5),
        [x, z] = sites[dest];
      world.go(x, z + 0.89, () => render(dest, dest));
      return;
    }
    if (id.startsWith("visit-")) {
      const dest = id.slice(6);
      render("island", "");
      act("walk-" + dest);
      return;
    }
    if (id.startsWith("buy-")) {
      const key = id.slice(4);
      if (data.owned.includes(key)) {
        notice = "Sudah ada di rumah";
        return render("shop", "");
      }
      if (!buy(data, key)) {
        notice = "Koin belum cukup. Ayo bermain!";
        return render("shop", "notenough");
      }
      notice = goods[key][1] + " dibeli!";
      save();
      chime([659, 880]);
      return render("shop", "bought");
    }
    if (id.startsWith("decor-") || id === "remove") {
      selected = id === "remove" ? id : id.slice(6);
      return render("room", "");
    }
    if (id.startsWith("slot-")) {
      place(data, selected === "remove" ? null : selected, Number(id.slice(5)));
      save();
      selected = null;
      return render("room", "placed");
    }
    if (id.startsWith("adopt-") && data.stars >= 3 && !data.pet) {
      data.pet = id.slice(6);
      save();
      chime([523, 659, 784, 1046]);
      render("nest");
      world.animate("hatch");
      return;
    }
    if (id === "feed" || id === "play") {
      world.animate(id);
      voice = id === "feed" ? "fed" : "ballgame";
      say(voice);
      return;
    }
    round = 0;
    selected = null;
    notice = "";
    const next = id === "repeat-game" ? mode : id;
    render(next, next === "destinations" ? "" : next);
  }
  return { enter, leave };
}
