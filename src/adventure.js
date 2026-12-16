import { attempt, resetTry } from "./report.js";
import { learn } from "./harian.js";
import { storeCollection } from "./koleksi.js";
import { joystick } from "./stick.js";
import { stops, paths, save } from "./episode.js";
import lines from "./cerita.json";
import "./adventure.css";

const button = (id, text, css = "") =>
  `<button data-act="${id}" class="${css}">${text}</button>`;

export function adventure({
  main,
  stage,
  home,
  say,
  unlock,
  chime,
  replay,
  data,
  wallet,
  decorate,
}) {
  let unbind;
  let world, grade, progress, phase, voice, task, routeBack, position;
  let persistent = true;
  function persist() {
    persistent = save(data);
  }
  function exit() {
    unbind?.();
    world.jump(-5);
    stage.leave();
    main.onclick = null;
    main.className = "";
    document.body.classList.remove("playing");
    home();
  }
  function screen(name, key, body, overlay = false) {
    unbind?.();
    unbind = null;
    phase = name;
    voice = key;
    const stars = progress.step;
    main.className = "adventure " + name;
    main.innerHTML = `<div class="journal">${button("exit", "🏠", "exit")}${name === "closet" ? "" : button("map", "🗺️", "atlas")}<strong>★ ${stars}/5</strong>${button("voice", "↻", "again")}</div>
 ${overlay ? body : `<section class="speech">${body}</section>`}`;
    for (const [id, label] of Object.entries({
      exit: "Beranda",
      map: "Peta desa",
      voice: "Ulangi suara",
    })) {
      main
        .querySelector('[data-act="' + id + '"]')
        ?.setAttribute("aria-label", label);
    }
    if (name === "walking") main.querySelector(".atlas").disabled = true;
    if (name === "reward" || name === "finish") {
      main.insertAdjacentHTML(
        "beforeend",
        '<div class="burst" aria-hidden="true">' +
          Array.from(
            { length: 9 },
            (_, i) =>
              '<i style="--x:' +
              (i + 1) * 10 +
              "%;--d:" +
              (i % 3) * 0.11 +
              's">★</i>',
          ).join("") +
          "</div>",
      );
    }
    if (name === "map") {
      const m = main.querySelector(".atlas");
      m.textContent = "×";
      m.setAttribute("aria-label", "Tutup peta");
    }
    if (!persistent)
      main.insertAdjacentHTML(
        "beforeend",
        '<small class="storage">Progres hanya tersimpan selama tab terbuka</small>',
      );
    if (key) say(key);
  }
  function enter(g, closet = false) {
    grade = g;
    progress = data[g];
    task = null;
    phase = null;
    routeBack = null;
    world = stage.enter(tap);
    document.body.classList.add("playing");
    main.onclick = (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      unlock();
      act(b.dataset.act);
    };
    world.companion(wallet.pet);
    world.sync(progress, data.wear);
    position = progress.step ? progress.step - 1 : -1;
    world.jump(closet ? -5 : position < 0 ? -3.9 : stops[position].x - 1.21);
    if (closet) return wardrobe();
    if (progress.step === 5) return finish();
    if (progress.step) return map();
    screen(
      "intro",
      "kisah",
      `<b>📖 Piknik di Seberang Sungai</b><p>${lines.kisah}</p>${button("map", "Buka peta 🗺️", "go")}`,
    );
  }
  function wardrobe() {
    screen(
      "closet",
      "lemari",
      `<b>Rumah Uwi</b>${button("decorate", "🪴 Hias rumah", "go")}<p>${data.hats.length ? "Pilih topi untuk perjalananmu" : "Selesaikan misi Bukit Angin untuk mendapat topi."}</p><div class="row">${button("bare", "Tanpa topi")}${data.hats.map((h) => button("wear-" + h, paths[h] + " " + (h === "bunga" ? "Bunga" : "Kupu-kupu"), h === data.wear ? "go" : "")).join("")}</div>`,
    );
  }
  function map() {
    if (phase === "map" && routeBack) return routeBack();
    const before = phase;
    routeBack = () => {
      routeBack = null;
      if (before === "free") return act("explore");
      if (before === "quiz") return quiz();
      if (before === "visit") return revisit();
      if (before === "book") return book();
      if (before === "finish" || progress.step === 5) return finish();
      if (before === "fork") return fork();
      if (before === "reward") return reward();
      if (before === "dialog") return dialog();
      roam();
    };
    const n = progress.step;
    const coords = [
      [19, 81],
      [68, 68],
      [30, 47],
      [72, 30],
      [34, 13],
    ];
    const pins = stops
      .map((s, i) => {
        const [x, y] = coords[i];
        return `<button class="pin ${n === i ? "next" : ""}" style="left:${x}%;top:${y}%" data-act="to-${i}" ${i > n ? "disabled" : ""}><span>${s.symbol}</span><small>${i < n ? "✓" : i === n ? "★" : "🔒"} ${s.place}</small></button>`;
      })
      .join("");
    screen(
      "map",
      "peta",
      `<div class="chart"><b>Desa Uwais</b>
 <div class="isle"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <path fill="#ffdc87" stroke="#fff1c3" stroke-width="2" d="M7 90Q-3 74 14 60Q-1 36 18 27Q10 0 44 3Q71 -1 70 12Q99 12 94 42Q85 54 93 71Q92 91 64 87Q34 104 7 90Z"/>
 <path fill="#a4df65" d="M10 86Q2 70 18 59Q3 33 22 28Q14 2 44 5Q67 1 69 15Q94 14 90 40Q79 53 90 70Q87 86 64 83Q33 98 10 86Z"/>
 <path d="M0 59Q35 50 57 58T100 56" stroke="#4ddbe3" stroke-width="6" fill="none"/>
 <path d="M19 81Q53 88 68 68L30 47Q38 26 72 30Q64 8 34 13" fill="none" stroke="#fff4cc" stroke-width="4" stroke-linecap="round"/>
 <path d="M19 81Q53 88 68 68L30 47Q38 26 72 30Q64 8 34 13" fill="none" stroke="#b67534" stroke-width=".9" stroke-dasharray="2 2"/>
 </svg>${pins}</div>
 <div class="choicesMap">${button("explore", "🕹️ Jelajah")}${button("to-" + Math.min(4, n), n === 5 ? "Piknik lagi" : "Ke " + stops[n].place + " ➜", "go")}</div></div>`,
      true,
    );
  }
  function roam() {
    screen(
      "roam",
      "jalan",
      `<b>${position < 0 ? "Desa Uwais" : stops[position].place}</b><div class="row">${position >= 0 ? button("talk", "💬 " + stops[position].npc) : ""}${button("next", stops[progress.step].place + " ➜", "go")}</div>`,
    );
  }
  function travel(index) {
    routeBack = null;
    const crossing = progress.step === 2 && !progress.path && index === 2;
    const dest = crossing ? 16 : stops[index].x - 1.21;
    screen(
      "walking",
      "",
      `<b>👣 ${crossing ? "Menyeberangi sungai" : stops[index].place}</b>`,
    );
    world.walk(dest, () => {
      position = index;
      if (crossing) return fork();
      if (progress.step === 5 && index === 4) return finish();
      if (index === progress.step) dialog();
      else revisit();
    });
  }
  function fork() {
    screen(
      "fork",
      "cabang",
      `<b>Pilih jalan ke bukit</b><div class="row">${button("bunga", "🌸 Bunga")}${button("kupu", "🦋 Kupu-kupu")}</div>`,
    );
  }
  function revisit() {
    screen(
      "visit",
      "teman",
      `<b>${stops[position].npc}</b><p>${lines.teman}</p><div class="row">${position === 3 ? button("roll", "⚽ Main") : ""}${button("next", "Lanjut ➜", "go")}</div>`,
    );
  }
  function dialog() {
    const n = progress.step;
    screen(
      "dialog",
      "v" + n,
      `<b>${stops[n].npc} · ${stops[n].place}</b><p>${lines["v" + n]}</p>${button("help", "Ayo bantu!", "go")}`,
    );
  }
  function quiz() {
    const n = progress.step;
    const [prompt, target, ...choices] = stops[n][grade];
    if (!task) resetTry();
    task ??= { used: [], miss: 0 };
    const answer = target.split(" ");
    const expected = answer[task.used.length];
    const left = choices.filter((l) => !task.used.includes(l));
    const keep = [expected, left.find((l) => l !== expected)];
    const tiles = choices
      .map((l) => {
        if (task.used.includes(l) || (task.miss >= 2 && !keep.includes(l)))
          return "";
        const picture =
          n === 4 && grade === "sd"
            ? {
                meja: '<svg width="38" height="25" viewBox="0 0 38 25"><path d="M5 7v17m28-17v17" stroke="#984425" stroke-width="5"/><rect y="2" width="38" height="7" rx="2" fill="#d3742e"/></svg>',
                apel: "🍎",
                bola: "⚽",
              }[l]
            : "";
        return button(
          "pick-" + l,
          picture ? `<span>${picture}</span>${l}` : l,
          "token " + (task.miss >= 3 && l === expected ? "hint" : ""),
        );
      })
      .join("");
    const placed =
      answer.length > 1
        ? answer.map((_, i) => task.used[i] || "＿").join(" ")
        : "";
    screen(
      "quiz",
      task.miss >= 3 ? "bantu" : grade + n,
      `<b>${prompt}</b>${placed ? `<div class="placed">${placed}</div>` : ""}<div class="row tokens t${n}">${tiles}</div>`,
    );
  }
  function pick(l) {
    const n = progress.step,
      answer = stops[n][grade][1].split(" ");
    attempt(
      wallet,
      grade === "tk" ? (n ? 1 : 0) : n === 0 ? 2 : n === 1 ? 1 : 3,
      answer[task.used.length],
      l === answer[task.used.length],
    );
    if (l !== answer[task.used.length]) {
      task.miss++;
      quiz();
      const wrong = main.querySelector('[data-act="pick-' + l + '"]');
      wrong?.animate(
        [{ transform: "translateY(-12px)" }, { transform: "translateY(0)" }],
        { duration: 350 },
      );
      return;
    }
    task.used.push(l);
    task.miss = 0;
    chime([523, 659]);
    if (task.used.length < answer.length) {
      quiz();
      if (l.length === 1) say(l);
      return;
    }
    task = null;
    progress.step++;
    wallet.coins += 4;
    learn(wallet, "desa");
    storeCollection(wallet);
    if (n === 3) world.roll();
    if (n === 2) {
      if (!data.hats.includes(progress.path)) data.hats.push(progress.path);
      data.wear = progress.path;
    }
    persist();
    world.sync(progress, data.wear, true);
    reward();
  }
  function reward() {
    const n = progress.step - 1;
    screen(
      "reward",
      "r" + n,
      `<b>⭐ ${stops[n].item.toUpperCase()} · +4 🪙</b><p>${lines["r" + n]}</p><div class="row">${n === 3 ? button("roll", "⚽ Main") : ""}${button("next", n === 4 ? "Piknik!" : n === 1 ? "Seberangi sungai ➜" : "Lanjut ➜", "go")}</div>`,
    );
  }
  function finish() {
    screen(
      "finish",
      "selesai",
      `<b>🎉 Piknik kita siap!</b><p>★★★★★　20 🪙　${paths[progress.path]}</p><div class="row">${button("roll", "⚽ Main")}${button("book", "📖 Cerita", "go")}${button("restart", "Ulang")}</div>`,
    );
  }
  function book() {
    const key = progress.path === "bunga" ? "bukuB" : "bukuK";
    screen(
      "book",
      key,
      `<b>📖 Buku Ajaib ${paths[progress.path]}</b><p>${lines[key]}</p>${button("next", "Kembali", "go")}`,
    );
  }
  function act(id) {
    if (id === "decorate") {
      exit();
      decorate();
      return;
    }
    if (id === "explore") {
      screen(
        "free",
        "jalan",
        '<div class="joystick" aria-label="Joystick Uwi"><i></i></div>' +
          button("next", "Misi ➜", "go"),
        true,
      );
      position = -1;
      unbind = joystick(main.querySelector(".joystick"), world.direction);
      return;
    }
    if (id === "exit") return exit();
    if (id === "voice") return replay(voice || "jalan");
    if (id === "map") {
      if (phase === "walking" || phase === "closet") return;
      return map();
    }
    if (id.startsWith("to-")) return travel(+id.slice(3));
    if (id === "help") return quiz();
    if (id === "talk") return position === progress.step ? dialog() : revisit();
    if (id === "next")
      return progress.step === 5 && position === 4
        ? finish()
        : travel(Math.min(4, progress.step));
    if (id === "roll") {
      say("guling");
      world.roll();
      chime([392, 523]);
      return;
    }
    if (id === "book") return book();
    if (id === "restart") {
      data[grade] = { step: 0, path: null };
      persist();
      return enter(grade);
    }
    if (id === "bunga" || id === "kupu") {
      progress.path = id;
      persist();
      world.sync(progress, data.wear);
      say(id);
      return travel(2);
    }
    if (id.startsWith("pick-")) return pick(id.slice(5));
    if (id === "bare" || id.startsWith("wear-")) {
      data.wear = id === "bare" ? null : id.slice(5);
      persist();
      world.sync(progress, data.wear);
      wardrobe();
    }
  }
  function tap(e) {
    const { npc, item, x } = world.tap(e);
    if (
      phase === "quiz" &&
      grade === "sd" &&
      progress.step === 4 &&
      item === 4 &&
      task.used.length === 1
    )
      return pick("meja");
    if (item === 3 && progress.step >= 4) {
      world.roll();
      return;
    }
    if (
      !["free", "roam", "dialog", "visit", "reward", "finish"].includes(phase)
    )
      return;
    if (npc >= 0 && npc <= progress.step) return travel(npc);
    if (item === progress.step) return travel(progress.step);
    const last =
      progress.step === 2 && !progress.path
        ? 11
        : stops[Math.min(progress.step, 4)].x - 1.21;
    const dest = Math.max(-5, Math.min(last, x));
    if (progress.step === 5) return;
    if (Math.abs(dest - last) < 0.3) return travel(progress.step);
    screen("walking", "", "<b>👣 Desa Uwais</b>");
    world.walk(dest, () => {
      position = -1;
      roam();
    });
  }
  return { enter, exit };
}
