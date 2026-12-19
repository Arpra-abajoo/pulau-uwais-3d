import { active, guard, limits } from "./profiles.js";
import { today } from "./harian.js";
import { coach } from "./coach.js";
import "./karang.css";
import voiceLines from "./voice26.json";
import { pelangi } from "./pelangi.js";
import { learn } from "./harian.js";
import { syncPanel } from "./sync.js";
import { startCloud, cloudPanel } from "./cloud.js";
import { attempt, resetTry, report, clock } from "./report.js";

import skyLines from "./awan.json";
import bloomLines from "./mekar.json";
import "./mekar.css";
import seaLines from "./mutiara.json";
import "./mutiara.css";
import { collection, storeCollection } from "./koleksi.js";
import nightLines from "./lentera.json";
import audioIsland from "./pelangi.json";
import { adventure } from "./adventure.js";
import lines from "./cerita.json";
import { load } from "./episode.js";
import narration from "./narasi.json";
import "./style.css";
import "./report.css";
import "./family.css";
import { setup } from "./stage.js";

const main = document.querySelector("main");
const sound = document.querySelector("#sound");
for (let i = 0; i < 110; i++) {
  document
    .querySelector("#waves")
    .insertAdjacentHTML(
      "beforeend",
      `<ellipse cx="${(i * 313) % 1440}" cy="${445 + ((i * 173) % 456)}" rx="${6 + (i % 23)}" ry="2" opacity=".38"/>`,
    );
}
const icon = (on = true) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9h4l6-5v16l-6-5H2z"/><path d="${on ? "M15 8q4 4 0 8 M18 5q7 7 0 14" : "M16 9l6 6m0-6l-6 6"}" stroke="#20749e" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
const back =
  '<button class="round" id="back" aria-label="Kembali"><svg class="icon" viewBox="0 0 24 24"><path d="M11 3L1 12l10 9v-6h11V9H11Z"/></svg></button>';
let wallet, storySave;
let muted = false,
  audio,
  current = "",
  stage,
  state,
  timeout,
  grade;
function unlock() {
  if (!muted && window.AudioContext) {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
  }
}
// Reuse the same player after the first user gesture on mobile.
const player = new Audio();
let playback = 0;
function say(key) {
  const request = ++playback;
  current = key;
  player.pause();
  window.speechSynthesis?.cancel();
  if (muted || !key) return;
  player.src = import.meta.env.BASE_URL + "audio/" + key + ".mp3";
  player.play().catch(() => {
    if (request !== playback || muted || !window.speechSynthesis) return;
    const voice = speechSynthesis
      .getVoices()
      .find((v) => /^id(?:[-_]|$)/i.test(v.lang));
    if (!voice) return;
    const u = new SpeechSynthesisUtterance(
      narration[key] ||
        lines[key] ||
        audioIsland[key] ||
        nightLines[key] ||
        seaLines[key] ||
        bloomLines[key] ||
        skyLines[key] ||
        voiceLines[key],
    );
    u.lang = "id-ID";
    u.voice = voice;
    u.rate = 0.9;
    speechSynthesis.speak(u);
  });
}
function chime(notes) {
  if (muted || !audio) return;
  notes.forEach((hz, i) => {
    const o = audio.createOscillator(),
      v = audio.createGain(),
      t = audio.currentTime + i * 0.125;
    o.frequency.value = hz;
    o.connect(v).connect(audio.destination);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(0.042, t + 0.014);
    v.gain.exponentialRampToValueAtTime(0.0001, t + 0.39);
    o.start(t);
    o.stop(t + 0.4);
  });
}
sound.innerHTML = icon();
sound.onclick = () => {
  muted = !muted;
  sound.innerHTML = icon(!muted);
  sound.setAttribute("aria-label", muted ? "Aktifkan suara" : "Matikan suara");
  if (muted) audio?.suspend();
  unlock();
  say(current);
};
const titles = ["Kenal Huruf", "Suku Kata", "Susun Kata", "Isi Kalimat"];
const words = ["apel", "bola", "buku", "topi", "rumah"];
const sentences = [
  "Uwi makan",
  "Uwi main",
  "Uwi membaca",
  "Uwi memakai",
  "Uwi pulang ke",
];
const syllables = ["bo la", "bu ku", "to pi", "ba ta", "me ja"];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function menu(title, options, goBack, done = false) {
  clearTimeout(timeout);
  state = null;
  say("");

  stage.render(done ? { done: true } : null);
  main.innerHTML =
    (goBack ? back : "") +
    (title
      ? `<h2>${title}</h2>`
      : "<h1>Pulau <span>Uwais</span> <small>3D</small></h1>") +
    "<nav>" +
    options
      .map(
        ([badge, name, sub], i) =>
          `<button class="card" style="--accent:${i ? "#fa7152" : "#04b49f"}"><b>${badge}</b><span><strong>${name}</strong>${sub}</span><i>›</i></button>`,
      )
      .join("") +
    "</nav>";
  if (done)
    main.insertAdjacentHTML("beforeend", "<div class=medals>★ ★ ★ ★ ★</div>");
  if (goBack) document.querySelector("#back").onclick = goBack;
  main.querySelectorAll(".card").forEach(
    (b, i) =>
      (b.onclick = () => {
        unlock();
        chime([523, 659]);
        options[i][3]();
      }),
  );
}
let story, expansion;
function shortcut(
  title = "Pulau Pelangi",
  subtitle = "Berlayar & bermain",
  target = "sail",
) {
  const nav = main.querySelector("nav");
  nav.classList.add("trio", "four");
  nav.insertAdjacentHTML(
    "beforeend",
    `<button class="card sailNow"><b>⛵</b><span><strong>${title}</strong>${subtitle}</span><i>›</i></button>`,
  );
  nav.lastElementChild.onclick = () => {
    unlock();
    expansion.enter(target);
  };
  nav.insertAdjacentHTML(
    "beforeend",
    '<button class="card nightStart"><b>🏮</b><span><strong>Pulau Lentera</strong>Misi mercusuar</span></button>',
  );
  nav.lastElementChild.onclick = () => {
    unlock();
    expansion.enter(target === "sail" ? "lentera" : "nightmap");
  };
}
function openSync() {
  guard(() => syncPanel(storySave, wallet, cloudPanel));
}
function home() {
  menu("", [
    ["🧭", "Petualangan", "Desa Uwais", () => classes(true)],
    ["Aa", "Mini Game", "Latihan membaca", () => classes(false)],
  ]);
  main.insertAdjacentHTML(
    "beforeend",
    '<button class="round hut" aria-label="Rumah Uwi">🏡</button>',
  );
  shortcut();
  main.insertAdjacentHTML(
    "beforeend",
    '<button class="parents">📊 Orang tua</button><div class="newSea"><button class="reefGo" aria-label="Pulau Karang">🪸<span> Karang</span></button><button class="skyGo">🎈 Awan</button><button class="bloomGo">🌷 Mekar</button><button class="seaGo">🦪 Mutiara</button><button class="todayGo" aria-label="Misi harian">🎁<span> Harian</span></button><button class="linkGo" aria-label="Sinkronisasi progres">☁️</button></div>',
  );
  main.querySelector(".parents").textContent =
    "📊 " + active.name + " · Orang tua";
  main.querySelector(".parents").onclick = () =>
    guard(() =>
      report(wallet, (letter) => {
        unlock();
        expansion.enter("kembar", letter);
      }),
    );
  main.querySelector(".reefGo").onclick = () => {
    unlock();
    expansion.enter("karang");
  };
  main.querySelector(".skyGo").onclick = () => {
    unlock();
    expansion.enter("awan");
  };
  main.querySelector(".bloomGo").onclick = () => {
    unlock();
    expansion.enter("mekar");
  };
  main.querySelector(".seaGo").onclick = () => {
    unlock();
    expansion.enter("mutiara");
  };
  main.querySelector(".todayGo").onclick = () => {
    unlock();
    expansion.enter("harian");
  };
  main.querySelector(".linkGo").onclick = () => openSync();
  window.dispatchEvent(new Event("uwais-home"));
  main.querySelector(".hut").onclick = () => {
    unlock();
    story.enter("tk", true);
  };
}
function classes(trip) {
  const slots = load();
  menu(
    trip ? "Petualangan" : "Mini Game",
    ["tk", "sd"].map((g, i) => {
      const step = slots[g].step;
      const sub =
        trip && step
          ? step === 5
            ? "Piknik selesai"
            : "Lanjutkan · " + step + "/5"
          : i
            ? "6–7 tahun"
            : "5–6 tahun";
      return [
        i ? "📖" : "Aa",
        i ? "SD Kelas 1" : "TK B",
        sub,
        () => (trip ? story.enter(g) : levels(i * 2)),
      ];
    }),
    home,
  );
  if (!trip) {
    shortcut("Pulau Pelangi", "Pancing & balap", "destinations");
    main.insertAdjacentHTML(
      "beforeend",
      '<div class="modes26"><button id="smart26">✨ Latihan pintar</button><button id="voice26">🎙️ Baca nyaring</button></div>',
    );
    for (const id of ["smart26", "voice26"])
      main.querySelector("#" + id).onclick = () => {
        unlock();
        say("");
        coach({
          main,
          data: wallet,
          say,
          chime,
          voice: id === "voice26",
          exit: () => classes(false),
        });
      };
  }
  say("pilih");
}
function levels(g) {
  grade = g;
  menu(
    g ? "SD Kelas 1" : "TK B",
    [0, 1].map((i) => [
      i + 1,
      titles[g + i],
      "5 soal",
      () => question(g + i, 0),
    ]),
    () => classes(false),
  );
  say("menu");
}
function question(mode, n) {
  resetTry();
  let word = words[n],
    prompt,
    answer,
    pool,
    board;
  if (mode === 0) {
    word = "AIUEO"[n];
    prompt = "Cari huruf " + word;

    answer = [word];
    board = [null];
    pool = shuffle([
      word,
      ...shuffle([..."AIUEO"].filter((l) => l !== word)).slice(0, 2),
    ]);
  } else if (mode === 1) {
    const [a, b] = syllables[n].split(" ");
    word = a + b;
    prompt = "Lengkapi kata …" + b;

    answer = [a];
    board = [null, b];
    pool = shuffle([
      a,
      ...shuffle(
        ["ba", "bi", "bu", "ma", "mi", "mu", "to"].filter((v) => v !== a),
      ).slice(0, 2),
    ]);
  } else if (mode === 2) {
    prompt = "Susun kata " + word.toUpperCase();

    answer = [...word.toUpperCase()];
    board = answer.map(() => null);
    do {
      pool = shuffle(answer);
    } while (pool.join("") === answer.join(""));
  } else {
    prompt = sentences[n] + " …";
    answer = [word];
    board = [null];
    pool = shuffle([
      word,
      ...shuffle(words.filter((v) => v !== word)).slice(0, 2),
    ]);
  }
  const voice = "ask" + mode + n;
  state = { mode, n, word, answer, pool, board };
  main.innerHTML =
    back +
    `<div class="stars" aria-label="${n} dari 5"><em>${"★".repeat(n)}</em>${"★".repeat(5 - n)}</div><div class="prompt"><span>${prompt}</span><button aria-label="Putar Ulang Suara">${icon()}</button></div><div class="sr"></div>`;
  document.querySelector("#back").onclick = () => levels(grade);
  document.querySelector(".prompt button").onclick = () => {
    if (!state.won) current = voice;
    muted ? sound.click() : say(current);
  };
  draw();
  say(voice);
}
function draw() {
  stage.render(state);
  document.querySelector(".sr").innerHTML = state.pool
    .map((l, i) => (l ? `<button data-choice="${i}">${l}</button>` : ""))
    .join("");
  document
    .querySelectorAll("[data-choice]")
    .forEach((b) => (b.onclick = () => choose(+b.dataset.choice)));
}
function choose(i) {
  if (!state || state.won || !state.pool[i]) return;
  unlock();
  const { pool, board, mode, n, word, answer } = state;
  const index = board.indexOf(null),
    l = pool[i];
  attempt(wallet, mode, answer[index], l === answer[index]);
  if (l !== answer[index]) {
    stage.bump(i);
    return;
  }
  board[index] = l;
  pool[i] = null;
  if (board.includes(null)) {
    say(l);
    chime([523]);
    draw();
    return;
  }
  state.won = true;
  learn(wallet, "latihan");
  storeCollection(wallet);
  pool.fill(null);
  stage.win();
  draw();
  document.querySelector(".stars").innerHTML =
    "<em>" + "★".repeat(n + 1) + "</em>" + "★".repeat(4 - n);
  document
    .querySelector(".stars")
    .setAttribute("aria-label", n + 1 + " dari 5");
  const complete =
    mode === 3
      ? sentences[n] + " " + word
      : mode === 1
        ? l + ". " + word
        : word;
  document.querySelector(".prompt span").textContent = complete;
  say("ok" + mode + n);
  chime([523, 659, 784]);
  timeout = setTimeout(
    () => {
      if (n < 4) return question(mode, n + 1);
      menu(
        "Hebat, kamu berhasil!",
        [
          ["↻", "Main Lagi", "5 soal", () => question(mode, 0)],
          ["⌂", "Beranda", "Pilih kelas", home],
        ],
        () => levels(grade),
        true,
      );
      say("finish");
      chime([523, 659, 784, 1046]);
    },
    muted ? 1900 : 3300,
  );
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape")
    document
      .querySelector("#back,[data-act=exit],.rainbow header button")
      ?.click();
  if (/^[1-5]$/.test(e.key)) choose(+e.key - 1);
});
setup(choose)
  .then((s) => {
    stage = s;
    const progress = load();
    const data = collection(progress);
    wallet = data;
    storySave = progress;
    const shared = {
      main,
      stage,
      home,
      say,
      unlock,
      chime,
      replay(key) {
        current = key;
        if (muted) sound.click();
        else say(key);
      },
    };
    expansion = pelangi({ ...shared, data, progress });
    story = adventure({
      ...shared,
      data: progress,
      wallet: data,
      decorate: () => expansion.enter("room"),
    });
    home();
    clock(wallet);
    limits(wallet, today);
    startCloud(storySave, wallet);
    if (
      /^#duo=[a-f0-9]{64}$/.test(location.hash) &&
      !document.querySelector("#rest26")
    )
      expansion.enter("duo");
    if (
      location.hash.startsWith("#desa=") &&
      !document.querySelector("#rest26")
    )
      expansion.enter("visit29");
    if (/^#(uwais|family)=/.test(location.hash)) openSync();
    window.addEventListener("hashchange", () => {
      if (/^#(desa|duo)=/.test(location.hash)) {
        location.reload();
        return;
      }
      if (
        /^#(uwais|family)=/.test(location.hash) &&
        document.querySelector(".linkGo")
      )
        openSync();
    });
  })
  .catch((error) => {
    console.error(error);
    main.innerHTML = "<h2>Periksa WebGL dan aset, lalu muat ulang.</h2>";
  });
