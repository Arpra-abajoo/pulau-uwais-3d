import { desa } from "./desa.js";
import { project, names, jobs, buildings } from "./karya.js";
import { lobby } from "./duo.js";
import { bays, quiz, aquarium } from "./karang.js";
import { rareFish, rareNames, upgrade, workshop } from "./tackle.js";
import { attempt, resetTry } from "./report.js";
import { docks, playSky } from "./awan.js";
import { beds, playGarden, catchNames } from "./mekar.js";
import { ports } from "./mercusuar.js";
import { challenge } from "./lentera.js";
import { claim, daily, games, goals, learn, level } from "./harian.js";
import { playSea, companion } from "./mutiara.js";
import { archipelago, sites, reefs } from "./archipelago.js";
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
  let focusLetter,
    world,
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
    pick,
    fromSea,
    rare = -1,
    bonus = 0,
    deep = false,
    line = null,
    albumBack,
    focus,
    persisted = true;
  function speak(key, ms = 0) {
    clearTimeout(delayedVoice);
    if (ms) delayedVoice = setTimeout(() => speak(key), ms);
    else {
      voice = key;
      say(key);
    }
  }
  let submit = null,
    lot = 0,
    cup = false,
    score = 0,
    miss = false,
    task;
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
  const dream = desa({ data, btn, main, save, chime, render });
  function enter(next = "sail", letter) {
    focusLetter = letter;
    world = stage.explore(archipelago, (e) => {
      const hit = world.pointAt(e);
      if (mode === "move29") return dream.move(hit);
      if (mode === "dive") {
        main.querySelector(".welcome").textContent =
          names[hit] || "Ketuk ikan untuk melihat dekat";
        if (hit >= 0) chime([523, 784]);
        return;
      }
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
    deep = false;
    fromSea = false;
    selected = null;
    notice = "";
    round = 0;
    render(next);
  }
  function shell(body) {
    main.className = "rainbow " + mode;
    const back =
      mode === "visit29"
        ? "home"
        : mode === "desa29"
          ? "karya"
          : mode.endsWith("29")
            ? "desa29"
            : mode === "karya"
              ? "karang"
              : mode === "dive"
                ? "tank"
                : mode === "duo" || mode === "plans" || jobs.includes(mode)
                  ? "karya"
                  : cup && submit
                    ? "duo"
                    : mode === "karang"
                      ? "home"
                      : mode in bays || mode === "club"
                        ? "karang"
                        : mode === "tank" || cup
                          ? "club"
                          : mode === "awan"
                            ? "home"
                            : mode in docks
                              ? "awan"
                              : mode in beds ||
                                  mode === "album24" ||
                                  mode === "dock26" ||
                                  (mode === "fishing" && deep)
                                ? "mekar"
                                : mode === "mekar"
                                  ? "home"
                                  : mode in reefs ||
                                      mode === "harian" ||
                                      (mode === "fishing" && fromSea)
                                    ? "mutiara"
                                    : [
                                          "mutiara",
                                          "island",
                                          "sail",
                                          "lentera",
                                        ].includes(mode)
                                      ? "home"
                                      : mode === "edit"
                                        ? "room"
                                        : mode === "album"
                                          ? albumBack
                                          : mode in ports ||
                                              ["nightmap", "festival"].includes(
                                                mode,
                                              )
                                            ? "lentera"
                                            : "island";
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
    if (next !== "fishing") {
      cup = false;
      submit = null;
    }
    resetTry();
    if (next === "album") albumBack = mode === "nest" ? "nest" : "lentera";
    if (next === "fishing" && mode !== "fishing")
      fromSea = ["mutiara", "harian"].includes(mode);
    if (next === "fishing" && mode !== "fishing")
      deep = cup || mode === "mekar" || mode === "album24" || mode === "dock26";
    mode = next;
    world.show(mode, data, progress.wear);
    const card = (body) =>
      shell('<article class="card27">' + body + "</article>");
    if (mode.endsWith("29")) {
      voice = "island";
      say("");
      dream.show(mode, card, shell, world, (f) => (stopStick = f));
      return;
    }
    if (mode === "karya") {
      speak("island");
      shell(
        '<div class="welcome">🏡 Desa Impian · ' +
          [...data.town, ...data.village.extra].filter((x) => x === 2).length +
          '/5</div><footer class="build28"><strong>' +
          buildings[lot] +
          " · " +
          ["Lahan", "Dinding", "Selesai"][data.town[lot]] +
          '</strong><div class="tools">' +
          btn("prev28", "◀") +
          btn(
            "build28",
            !data.plans.includes(lot)
              ? "Cari gambar kerja"
              : data.town[lot] === 2
                ? "✓ Jadi"
                : data.town[lot]
                  ? "Atap · 5 🪙"
                  : "Dinding · 5 🪙",
            "turq",
          ) +
          btn("next28", "▶") +
          '</div><div class="tools">' +
          btn("plans", "📜 Misi") +
          btn("desa29", "🌳 Desa", "turq") +
          btn("duo", "🏆") +
          btn("dive", "🐠 3D") +
          "</div></footer>",
      );
      return;
    }
    if (mode === "plans") {
      voice = "island";
      return card(
        "<h3>🦫 Bantu Bimo membangun desa!</h3><p>Menangkan gambar kerja, lalu bangun dinding dan atap di Pulau Karya.</p>" +
          jobs
            .map((j, i) =>
              btn(
                j,
                (data.plans.includes(i) ? "✓ " : "") + j + " · " + buildings[i],
              ),
            )
            .join("") +
          "<p>" +
          (data.town.every((v) => v === 2)
            ? "Desa selesai!"
            : "Setiap tahap perlu 5 koin.") +
          "</p>" +
          btn("karya", "🏗️ Bangun"),
      );
    }
    if (jobs.includes(mode)) {
      task = project(jobs.indexOf(mode), round, btn);
      speak("latih26");
      return card(task.html);
    }
    if (mode === "dive") {
      say("");
      voice = "kail";
      shell(
        '<div class="welcome">' +
          (data.catchBook.length || data.rare.length || data.legend
            ? "Ketuk ikan untuk melihat dekat"
            : "Tangkap ikan dahulu") +
          "</div><footer>" +
          btn("club", "🏆 Pancing") +
          "</footer>",
      );
      return;
    }
    if (mode === "duo") {
      say("");
      voice = "kail";
      card("");
      lobby(main.querySelector(".card27"), (fn) => {
        submit = fn;
        round = score = 0;
        cup = true;
        render("fishing");
      });
      return;
    }
    if (mode === "karang") {
      speak("island");
      shell(
        '<div class="welcome">🪸 Karang · ' +
          data.reef.length +
          "/3 🐚</div>" +
          Object.entries(bays)
            .map(
              ([id, [, , icon, title]], i) =>
                '<button data-pin="' +
                id +
                '" data-do="walk-' +
                id +
                '">' +
                icon +
                "<small>" +
                (data.reef.includes(i) ? "✓ " : "") +
                title +
                "</small></button>",
            )
            .join("") +
          '<div class="joystick"><i></i></div><div class="dock">' +
          btn("karya", "🏡 Desa Impian") +
          btn("club", "🏆 Misi & Piala") +
          "</div>",
      );
      stopStick = joystick(main.querySelector(".joystick"), world.direction);
      return;
    }
    if (mode === "club") {
      say("");
      voice = "kail";
      return card(
        "<h3>🏆 Piala Karang</h3><p>🐬 Lala · " +
          (data.reef.length === 3
            ? "Terumbu pulih! Terima kasih!"
            : "Bantu aku! Selesaikan Jejak, Pasang dan Cerita untuk memulihkan terumbu.") +
          "</p>" +
          Object.keys(bays)
            .map((id, i) =>
              btn(id, (data.reef.includes(i) ? "✓ " : "") + bays[id][3]),
            )
            .join("") +
          "<p>5 ikan · 10 poin per ikan<br>+10 jika langsung tepat</p><b>Rekor " +
          data.record +
          "/100 · " +
          (data.record >= 90
            ? "🥇 Emas"
            : data.record >= 70
              ? "🥈 Perak"
              : data.record
                ? "🥉 Perunggu"
                : "Belum ikut") +
          "</b><br>" +
          btn("duo", "🤝 Piala Desa") +
          btn("cup27", "🎣 Ikut turnamen", "turq") +
          btn("tank", "🐠 Akuarium") +
          btn("room", "🏡 Rumah"),
      );
    }
    if (mode === "tank") {
      voice = "kail";
      return card(
        btn("dive", "🐠 Akuarium 3D", "turq") +
          (data.legend
            ? "👑 " + names.slice(8, 9 + data.village.fish).join(" · ")
            : "") +
          aquarium(data, btn),
      );
    }
    if (mode in bays) {
      task = quiz(mode, round, btn);
      speak("kata26_" + [0, 1, 2, 6, 8][round]);
      return card(task.html);
    }
    if (mode === "awan") {
      speak(mode);
      const pins = Object.entries(docks)
        .map(
          ([id, [, , icon, name]]) =>
            '<button data-pin="' +
            id +
            '" data-do="walk-' +
            id +
            '">' +
            icon +
            "<small>" +
            (data.sky.includes(id) ? "✓" : "") +
            name +
            "</small></button>",
        )
        .join("");
      shell(
        '<div class="welcome">🎈 Pulau Awan ' +
          data.sky.length +
          "/3</div>" +
          pins +
          '<div class="joystick" aria-label="Joystick Uwi"><i></i></div><div class="dock">' +
          btn("harian", "🎁 Harian") +
          "</div>",
      );
      stopStick = joystick(main.querySelector(".joystick"), world.direction);
      return;
    }
    if (mode in docks) {
      speak(mode);
      pick = playSky(
        mode,
        {
          shell,
          data,
          btn,
          speak,
          save,
          chime,
          after: (fn, ms) => {
            delay = setTimeout(fn, ms);
          },
        },
        focusLetter,
      );
      focusLetter = null;
      return;
    }
    if (mode === "mekar") {
      speak(data.blooms.length === 3 ? "pesta" : "mekar");
      const pins = Object.entries(beds)
        .map(
          ([id, [, , icon, name]]) =>
            '<button data-pin="' +
            id +
            '" data-do="walk-' +
            id +
            '">' +
            icon +
            "<small>" +
            (data.blooms.includes(id) ? "✓" : "") +
            name +
            "</small></button>",
        )
        .join("");
      shell(
        '<div class="welcome">' +
          (data.blooms.length === 3
            ? "🦋 Pesta kupu-kupu"
            : "🌷 Pulau Mekar " + data.blooms.length + "/3") +
          "</div>" +
          pins +
          '<div class="joystick"><i></i></div><div class="dock">' +
          btn("fishing", "🎣 Pancing") +
          btn("album24", "🐠 " + data.catchBook.length + "/5") +
          btn("dock26", "🔧 Upgrade", "pier26") +
          "</div>",
      );
      stopStick = joystick(main.querySelector(".joystick"), world.direction);
      return;
    }
    if (mode === "dock26") {
      shell(workshop(data, btn, notice));
      speak("kail");
      return;
    }
    if (mode === "album24") {
      speak("kail");
      shell(
        '<article class="market"><b>🐟 Koleksi ikan ' +
          data.catchBook.length +
          '/5</b><div class="stock">' +
          catchNames
            .map(
              (name, i) =>
                '<div class="species">' +
                (data.catchBook.includes(i)
                  ? ["🐠", "🐟", "🐠", "🐡", "🐟"][i]
                  : "❔") +
                "<br>" +
                name +
                "</div>",
            )
            .join("") +
          "</div>" +
          btn("dock26", "🔧 Upgrade") +
          btn("fishing", "🎣 Pancing lagi", "turq") +
          "</article>",
      );
      return;
    }
    if (mode in beds) {
      speak(mode);
      pick = playGarden(mode, {
        shell,
        data,
        btn,
        speak,
        save,
        chime,
        after: (fn, ms) => {
          delay = setTimeout(fn, ms);
        },
      });
      return;
    }
    if (mode === "mutiara") {
      speak(mode);
      const pins = Object.entries(reefs)
        .map(
          ([id, [, , icon, name]]) =>
            '<button data-pin="' +
            id +
            '" data-do="walk-' +
            id +
            '">' +
            icon +
            "<small>" +
            (data.pearls.includes(id) ? "✓" : "") +
            name +
            "</small></button>",
        )
        .join("");
      shell(
        '<div class="welcome">🦪 Pulau Mutiara ' +
          data.pearls.length +
          "/3</div>" +
          pins +
          '<div class="joystick"><i></i></div><div class="dock">' +
          btn("fishing", "🎣 Naik perahu") +
          btn("harian", "🎁") +
          "</div>",
      );
      stopStick = joystick(main.querySelector(".joystick"), world.direction);
      return;
    }
    if (mode === "harian") {
      const q = daily(data),
        items = goals(data);
      speak(clip === "bonus23" ? clip : mode);
      shell(
        '<article class="market tasks"><b>🎁 Misi harian</b><p>Mulai lagi pukul 00.00 WIB</p>' +
          items
            .map(([label, n, g], i) =>
              btn(
                i === 1 ? "fishing" : "mutiara",
                label + "　" + n + "/" + g + (n >= g ? " ✓" : " ›"),
                n >= g ? "owned" : "",
              ),
            )
            .join("") +
          (q.claimed
            ? "<p>✓ Hadiah 12 🪙 sudah diambil</p>"
            : items.every(([, n, g]) => n >= g)
              ? btn("claim", "Ambil 12 🪙", "turq")
              : "<p>Hadiah lengkap · 12 🪙</p>") +
          '<div class="tools">' +
          btn("nest", companion(data)) +
          btn("home", "🏠") +
          "</div></article>",
      );
      return;
    }
    if (games.includes(mode)) {
      speak(mode);
      pick = playSea(mode, {
        shell,
        data,
        btn,
        speak,
        save,
        chime,
        after: (fn, ms) => {
          delay = setTimeout(fn, ms);
        },
      });
      return;
    }
    if (mode in ports) {
      speak(mode);
      pick = challenge(mode, {
        data,
        btn,
        shell,
        chime,
        save,
        speak,
        after: (fn, ms) => {
          delay = setTimeout(fn, ms);
        },
      });
      return;
    }
    if (mode === "lentera" || mode === "nightmap") {
      const map = mode === "nightmap",
        ready = data.missions.length === 3;
      const progress = data.missions.length + "/3";
      const pins = Object.entries(ports)
        .map(([id, [, , icon, name, friend]]) => {
          const label = (data.missions.includes(id) ? "✓ " : "") + name;
          return map
            ? btn(
                "visit-" + id,
                "<span>" +
                  icon +
                  "</span>" +
                  label +
                  "<small>" +
                  pets[friend][1] +
                  "</small>",
              )
            : '<button data-pin="' +
                id +
                '" data-do="walk-' +
                id +
                '">' +
                icon +
                "<small>" +
                label +
                "</small></button>";
        })
        .join("");
      speak(
        map
          ? "nightmap"
          : ready && !data.lit
            ? "lightup"
            : data.missions.length
              ? data.lit
                ? "lentera"
                : "nextmission"
              : "guide22",
      );
      const beacon = btn(
        "lightup",
        data.lit ? "✨ Mercusuar" : "🏮 Nyalakan mercusuar",
        "turq",
      );
      if (map)
        shell(
          '<article class="market"><b>🏮 Pulau Lentera · ' +
            progress +
            "</b><p>" +
            (data.lit
              ? "Perahu sudah pulang!"
              : "Bantu tiga teman agar perahu bisa pulang.") +
            '</p><div class="stock">' +
            pins +
            '</div><div class="tools">' +
            btn("island", "⛵ Pelangi") +
            btn("room", "🏡 Rumah") +
            (ready ? beacon : "") +
            "</div></article>",
        );
      else {
        shell(
          '<div class="welcome">' +
            (ready ? beacon : "🏮 Pulau Lentera · " + progress) +
            "</div>" +
            pins +
            '<div class="joystick" aria-label="Joystick Uwi"><i></i></div><div class="dock">' +
            btn("nightmap", "🗺️ Misi") +
            btn("album", "🐾 Koleksi") +
            "</div>",
        );
        stopStick = joystick(main.querySelector(".joystick"), world.direction);
      }
      return;
    }
    if (mode === "festival") {
      speak(mode);
      shell(
        "<footer><strong>Mercusuar menyala!</strong><p>🏮 Lentera untuk rumah Uwi</p>" +
          btn("room", "🏡 Hias rumah", "turq") +
          "</footer>",
      );
      return;
    }
    if (mode === "album") {
      const needed = 3 * (1 + data.friends.filter((id) => !pets[id][3]).length);
      speak(needed <= 9 && data.stars >= needed ? "morepets" : mode);
      shell(
        '<article class="market"><b>🐾 Koleksi ' +
          data.friends.length +
          "/6 · ⭐ " +
          data.stars +
          '</b><div class="stock">' +
          Object.entries(pets)
            .map(([id, [icon, name, , mission]]) => {
              const owned = data.friends.includes(id);
              const action = owned
                ? "friend-" + id
                : mission
                  ? "visit-" + mission
                  : data.stars >= needed
                    ? "adopt-" + id
                    : "island";
              return btn(
                action,
                "<span>" +
                  icon +
                  "</span>" +
                  name +
                  (owned ? " Lv." + level(data, id) : "") +
                  "<small>" +
                  (owned
                    ? data.pet === id
                      ? "✓ Bersama"
                      : "Ajak"
                    : mission
                      ? ports[mission][3]
                      : data.stars >= needed
                        ? "Adopsi"
                        : "⭐ " + needed) +
                  "</small>",
                owned ? "owned" : "",
              );
            })
            .join("") +
          "</div>" +
          btn("nest", "🥚 Sarang", "turq") +
          "</article>",
      );
      return;
    }
    if (mode === "edit") {
      if (clip) speak("arrange");
      const inventory = data.owned
        .map((id) =>
          btn("item-" + id, goods[id][0], focus === id ? "turq" : ""),
        )
        .join("");
      const handles = Object.keys(data.layout)
        .map(
          (id) =>
            '<button aria-label="Geser ' +
            goods[id][1] +
            '" data-handle="' +
            id +
            '"></button>',
        )
        .join("");
      shell(
        handles +
          '<footer><div class="shelf">' +
          inventory +
          '</div><div class="tools">' +
          (focus
            ? btn("rotate", "↻ Putar") + btn("pack", "📦 Simpan")
            : "Geser barang") +
          btn("room", "Selesai", "turq") +
          "</div></footer>",
      );
      for (const el of main.querySelectorAll("[data-handle]")) {
        const key = el.dataset.handle;
        el.classList.toggle("chosen", key === focus);
        // Stop a quick drag from starting a fling that swallows the next tap.
        el.addEventListener(
          "touchmove",
          (event) => {
            if (event.cancelable) event.preventDefault();
          },
          { passive: false },
        );
        el.onpointerdown = (e) => {
          if (!e.isPrimary) return;
          el.setPointerCapture(e.pointerId);
          const start = data.layout[key];
          el.onpointermove = (m) => {
            if (!el.hasPointerCapture(m.pointerId)) return;
            world.dragItem(
              key,
              start,
              m.clientX - e.clientX,
              m.clientY - e.clientY,
            );
            detach(key);
          };
          el.onlostpointercapture = () => {
            save();
            if (focus !== key) {
              focus = key;
              render("edit", "");
            }
          };
        };
      }
      return;
    }
    voice =
      clip ||
      { destinations: "island", shop: "shop", room: "room", island: "island" }[
        mode
      ];
    if (mode !== "nest")
      say(mode === "fishing" ? (deep ? "kail" : "perahu") : clip);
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
         .join("") + btn("lentera", "<span>🏮</span>Lentera")
     : Object.entries(goods)
         .filter(([, g]) => Number.isFinite(g[2]))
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
 <div class="tools">${selected === null ? btn("house27", "🏡 Lv. " + (data.house + 1) + " · " + ["Karpet 12 🪙", "Lampu 18 🪙", "Maksimal"][data.house]) + btn("tank", "🐠") + (data.owned.length ? btn("edit", "✥ Atur bebas", "turq") : "") + data.owned.map((id) => btn("decor-" + id, goods[id][0])).join("") + (data.slots.some(Boolean) ? btn("remove", "📦") : "") + btn("shop", "🛍️ Toko", "turq") : [0, 1, 2].map((i) => btn("slot-" + i, ["Kiri", "Tengah", "Kanan"][i])).join("") + btn("room", "×")}</div></footer>`);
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
 <strong>${data.pet ? companion(data) : ready ? "Telur menetas! Pilih teman" : "Kumpulkan " + (3 - data.stars) + " bintang lagi"}</strong>
 <div class="tools">${
   data.pet
     ? btn("feed", "🍎 Makan") +
       btn("play", "⚽ Main", "turq") +
       btn("album", "🐾 Koleksi")
     : ready
       ? Object.entries(pets)
           .filter(([, p]) => !p[3])
           .map(([id, [emoji, name]]) => btn("adopt-" + id, emoji + " " + name))
           .join("")
       : btn("fishing", "🎣 Pancing") + btn("racing", "🏎️ Balapan")
 }</div></footer>`);
      return;
    }
    ask();
  }
  function ask() {
    miss = false;
    locked = false;
    world.animate("idle");
    line = null;
    const fishing = mode === "fishing";
    target = fishing ? vowels[round] : words[round][1];
    const options = fishing ? vowels : words.map((w) => w[1]);
    const labels = [target, options[(round + 1) % 5], options[(round + 3) % 5]];
    const offset = Math.floor(Math.random() * 3);
    labels.push(...labels.splice(0, offset));
    if (!round) bonus = 0;
    rare =
      cup &&
      (submit || data.town.every((x) => x === 2)) &&
      round === 4 &&
      score === 80
        ? data.legend
          ? 4 + Math.min(1, data.village.fish)
          : 3
        : fishing && deep
          ? rareFish(data, round)
          : -1;
    if (fishing)
      world.shoal(
        (round - labels.indexOf(target) + 5) % 5,
        rare,
        labels.indexOf(target),
      );
    voice = fishing ? "find" + target : "ask1" + round;
    if (round === 0)
      delayedVoice = setTimeout(() => say(voice), fishing ? 6200 : 4200);
    else say(voice);
    const clue = fishing
      ? (rare >= 3
          ? "👑 Legendaris · "
          : rare >= 0
            ? "⭐ Ikan langka · "
            : "Pancing huruf ") + target
      : words[round][0] + " … " + words[round][2];
    shell(`<div class="welcome">${clue}</div><div class="rounds">${"★".repeat(round) + "☆".repeat(5 - round)}</div>
 ${fishing ? btn("left", "◀", "oar") + btn("right", "▶", "oar") : ""}${labels.map((l, i) => `<button class="gate" data-lane="${i}" data-do="answer-${l}">${l}</button>`).join("")}`);
  }
  function answer(l, b) {
    if (locked || line) return;
    clearTimeout(delayedVoice);
    attempt(data, mode === "fishing" ? 0 : 1, target, l === target);
    if (l !== target) {
      miss = true;
      b.animate([{ scale: "1" }, { scale: ".85" }, { scale: "1" }], {
        duration: 350,
      });
      say(voice);
      return;
    }
    if (mode === "fishing" && deep) {
      line = { b, pulls: 0 };
      world.animate("bite", +b.dataset.lane);
      speak("gulung");
      main.querySelector(".welcome").outerHTML = btn(
        "pull",
        data.tackle.rod === 2 ? "🎣 Gulung · 0/1" : "🎣 Gulung · 0/2",
        "welcome turq reel",
      );
      return;
    }
    reward(b);
  }
  function reward(b) {
    locked = true;
    if (cup) {
      score += miss ? 10 : 20;
      if (round === 4) submit?.(score);
      if (round === 4) data.record = Math.max(data.record, score);
    }
    const reeled = !!line;
    line = null;
    if (rare >= 0) {
      if (rare > 3) data.village.fish = Math.max(data.village.fish, rare - 3);
      else if (rare === 3) data.legend = true;
      else if (!data.rare.includes(rare)) data.rare.push(rare);
      bonus += 5;
      data.coins += 5;
      speak("langka26");
    } else if (mode === "fishing" && !data.catchBook.includes(round))
      data.catchBook.push(round);
    if (reeled)
      main.querySelector(".reel").outerHTML =
        '<div class="welcome">🐟 ' +
        (rare >= 0
          ? (rare >= 3 ? names[rare + 5] : rareNames[rare]) + " +5 🪙"
          : catchNames[round]) +
        "!</div>";
    world.animate(reeled ? "reel" : "win", +b.dataset.lane);
    b.classList.add("correct");
    chime([523, 659, 784]);
    data.coins += 2;
    data.stars++;
    learn(data, mode);
    save();
    main.querySelector("header b").textContent = "🪙 " + data.coins;
    main.querySelector(".rounds").textContent =
      "★".repeat(round + 1) + "☆".repeat(4 - round);
    round++;
    delay = setTimeout(() => {
      if (round < 5) return ask();
      if (cup && submit) return render("duo");
      if (cup)
        return shell(
          '<footer class="reward2"><strong>' +
            (score >= 90
              ? "🥇 Emas"
              : score >= 70
                ? "🥈 Perak"
                : "🥉 Perunggu") +
            " · " +
            score +
            "/100</strong><p>Rekor " +
            data.record +
            " · +" +
            (10 + bonus) +
            ' 🪙</p><div class="tools">' +
            btn("club", "🏆 Piala") +
            btn("tank", "🐠 Akuarium") +
            "</div></footer>",
        );
      const ready = !data.pet && data.stars >= 3;
      voice = ready ? "prize" : "won2";
      say(voice);
      shell(
        `<footer class="reward2"><strong>★★★★★　+${10 + bonus} 🪙</strong><p>${ready ? "Telur siap menetas!" : "Hebat, Uwi!"}</p><div class="tools">${mode === "fishing" && deep ? btn("album24", "🐠 Koleksi") : btn("repeat-game", "Ulang")}${btn(ready ? "nest" : "shop", ready ? "🥚 Buka telur" : "🛍️ Toko", "turq")}</div></footer>`,
      );
    }, 1150);
  }
  function detach(key) {
    data.slots = data.slots.map((v) => (v === key ? null : v));
  }
  function act(id, b) {
    if (dream.act(id, b)) return;
    if (id === "make29") {
      lot = dream.lot();
      return render("karya");
    }
    if (id === "home" && mode === "visit29")
      history.replaceState(null, "", location.pathname + location.search);

    if (id === "prev28" || id === "next28") {
      lot = (lot + (id === "prev28" ? 2 : 1)) % 3;
      return render("karya");
    }
    if (id === "build28") {
      if (!data.plans.includes(lot)) {
        round = 0;
        return render(jobs[lot]);
      }
      if (data.town[lot] === 2) return;
      if (data.coins < 5) {
        b.textContent = "Cari koin di Misi";
        return;
      }
      data.town[lot]++;
      data.coins -= 5;
      save();
      chime([523, 659, 784]);
      return render("karya");
    }
    if (id === "cup27") {
      cup = true;
      round = score = 0;
      return render("fishing");
    }
    if (id === "house27") {
      const cost = [12, 18][data.house];
      if (!cost) return;
      if (data.coins < cost) {
        b.textContent = "Kurang " + (cost - data.coins) + " koin";
        return;
      }
      data.coins -= cost;
      data.house++;
      save();
      chime([523, 659, 880]);
      return render("room", "");
    }
    if (id.startsWith("reef-")) {
      if (locked) return;
      const ok = id.slice(5) === task.target;
      const building = jobs.includes(mode);
      attempt(
        data,
        (building ? [2, 1, 3] : [0, 1, 3])[task.i],
        task.target,
        ok,
      );
      if (!ok) {
        b.disabled = true;
        main.querySelector("[role=status]").textContent = "Coba lagi, ya!";
        return;
      }
      locked = true;
      chime([523, 659, 784]);
      b.classList.add("correct");
      data.coins += 2;
      data.stars++;
      learn(data, "karang");
      const list = building ? data.plans : data.reef;
      const fresh = ++round === 5 && !list.includes(task.i);
      if (fresh) {
        list.push(task.i);
        data.coins += 5;
      }
      save();
      delay = setTimeout(() => {
        if (round < 5) return render(mode);
        if (building) {
          lot = task.i;
          return shell(
            '<article class="card27"><h3>📜 Gambar kerja · ' +
              buildings[lot] +
              "</h3><p>+" +
              (fresh ? 15 : 10) +
              " 🪙</p>" +
              btn("karya", "🏗️ Bangun") +
              "</article>",
          );
        }
        shell(
          '<article class="card27"><h3>🐚 ' +
            (data.reef.length === 3 ? "Terumbu pulih!" : "Misi berhasil!") +
            "</h3><p>★★★★★ · +" +
            (fresh ? 15 : 10) +
            " 🪙</p>" +
            btn("karang", "🪸 Pulau") +
            btn("club", "🏆 Misi") +
            "</article>",
        );
      }, 500);
      return;
    }
    if (id.startsWith("sky-")) return pick(id.slice(4), b);
    if (id.startsWith("grow-")) return pick(id.slice(5), b);
    if (id.startsWith("upgrade-")) {
      const key = id.slice(8);
      const ok = upgrade(data, key);
      notice = ok
        ? "Berhasil naik level!"
        : data.tackle[key] === 2
          ? "Sudah maksimal"
          : "Koin belum cukup";
      if (ok) {
        save();
        chime([554, 659, 880]);
      }
      return render("dock26", "");
    }
    if (id === "pull" && line) {
      if (++line.pulls === (data.tackle.rod === 2 ? 1 : 2))
        return reward(line.b);
      b.textContent = "🎣 Gulung · 1/2";
      world.animate("pull", +line.b.dataset.lane);
      chime([440, 554]);
      return;
    }
    if (id.startsWith("pick-")) return pick(b);
    if (id === "lightup" && data.missions.length === 3) {
      data.lit = true;
      if (!data.owned.includes("lantern")) data.owned.push("lantern");
      save();
      chime([523, 659, 784, 1046, 1318]);
      return render("festival");
    }
    if (id === "edit") focus = Object.keys(data.layout)[0];
    if (id.startsWith("item-") || id === "rotate" || id === "pack") {
      if (id === "pack") {
        detach(focus);
        delete data.layout[focus];
        focus = null;
      } else if (id === "rotate")
        data.layout[focus][2] =
          (data.layout[focus][2] + Math.PI / 4) % (Math.PI * 2);
      else {
        focus = id.slice(5);
        if (!data.layout[focus]) {
          const choices = [1, -0.6, 2.5].flatMap((z) =>
            [0, -1.45, 1.45, -2.88, 2.88].map((x) => [x, z, 0]),
          );
          data.layout[focus] =
            choices.find(([x, z]) =>
              Object.values(data.layout).every(
                ([a, b]) => Math.hypot(a - x, b - z) > 1.1,
              ),
            ) || choices[0];
        }
      }
      save();
      return render("edit", "");
    }
    if (id.startsWith("friend-")) {
      data.pet = id.slice(7);
      save();
      return render(albumBack);
    }
    if (id === "claim") {
      if (claim(data)) {
        save();
        chime([523, 659, 1046]);
        return render("harian", "bonus23");
      }
      return render("harian");
    }
    if (id === "left" || id === "right")
      return world.row(id === "left" ? -1 : 1);
    if (id.startsWith("sea-")) return pick(id.slice(4), b);
    if (id === "home") return leave();
    if (id === "repeat") {
      clearTimeout(delayedVoice);
      return replay(voice || "island");
    }
    if (id.startsWith("answer-")) return answer(id.slice(7), b);
    if (id.startsWith("walk-")) {
      const dest = id.slice(5),
        [x, z] =
          bays[dest] ||
          docks[dest] ||
          beds[dest] ||
          reefs[dest] ||
          ports[dest] ||
          sites[dest];
      round = 0;
      world.go(x, z + 0.89, () => render(dest, dest));
      return;
    }
    if (id.startsWith("visit-")) {
      const dest = id.slice(6);
      render(dest in ports ? "lentera" : "island", "");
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
    if (
      id.startsWith("adopt-") &&
      data.stars >= 3 * (1 + data.friends.filter((k) => !pets[k][3]).length)
    ) {
      data.pet = id.slice(6);
      data.friends.push(data.pet);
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
