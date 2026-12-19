import { sites29, readVillage, snapshot, okPlace } from "./plots.js";
import QRCode from "qrcode";
import { joystick } from "./stick.js";
import { attempt } from "./report.js";
import { learn } from "./harian.js";
export function desa({ data, btn, main, save, chime, render }) {
  let selected = 0,
    index = 0,
    summary = "",
    question;
  const tasks = [
    ["🪵", "KAYU", "BATU"],
    ["🪨", "BATU", "KAYU"],
    ["🪚", "GERGAJI", "PALU"],
    ["🔨", "PALU", "PAKU"],
    ["🪜", "TANGGA", "PINTU"],
  ];
  function show(mode, card, shell, world, setStick) {
    const v = data.village;
    const tools = (s) => '<div class="tools">' + s + "</div>";
    const welcome = (s) =>
      '<div class="welcome"><span id="sky29">☀️</span> ' + s + "</div>";
    const step = selected < 3 ? data.town[selected] : v.extra[selected - 3];
    if (mode === "desa29") {
      card(
        "<h3>🏡 Desa Impian Uwais</h3><p>🪵 " +
          v.wood +
          " · 🪨 " +
          v.stone +
          " · 🍎 " +
          v.fruit +
          "</p>" +
          btn("move29", "🏗️ Tata desa", "turq") +
          btn("garden29", "🌱 Kebun") +
          btn("mine29", "🪵 Cari bahan") +
          btn("ride29", "🚜 Traktor") +
          btn("share29", "💌 Undang teman") +
          btn("duo", "🏆 Piala Desa") +
          "<p>Bangun kios dan kincir dari kayu serta batu. Panen apel untuk mendapatkan koin.</p>",
      );
    } else if (mode === "move29") {
      world.mark(selected);
      shell(
        welcome(
          sites29[selected] + " · " + ["Lahan", "Dinding", "Jadi"][step],
        ) +
          '<footer class="build28"><strong id="note29">Ketuk tanah untuk memindahkan lahan</strong>' +
          tools(
            btn("less29", "◀") +
              btn("rotate29", "↻ Putar") +
              btn("more29", "▶"),
          ) +
          tools(
            (step < 2
              ? btn(
                  "make29",
                  selected < 3 ? "🔨 Karya" : "🔨 2 🪵 + 1 🪨",
                  "turq",
                )
              : "") + btn("karya", "Selesai"),
          ) +
          "</footer>",
      );
    } else if (mode === "mine29") {
      question = tasks[index % tasks.length];
      card(
        "<h3>Nama benda · " +
          ((index % 5) + 1) +
          '/5</h3><div class="image27">' +
          question[0] +
          "</div>" +
          question
            .slice(1)
            .sort(() => Math.random() - 0.5)
            .map((x) => btn("raw29-" + x, x))
            .join("") +
          '<p id="note29">🪵 ' +
          v.wood +
          " · 🪨 " +
          v.stone +
          "</p>" +
          btn("move29", "🏗️ Tata desa"),
      );
    } else if (mode === "garden29") {
      shell(
        welcome("Kebun apel · " + v.fruit + " 🍎") +
          '<footer class="build28"><strong>' +
          (summary ||
            [
              "Tanam pohon apel",
              "Siram bibitmu",
              "Rawat pohon",
              "Apel siap dipetik",
            ][v.crop]) +
          "</strong>" +
          tools(
            btn(
              "plant29",
              ["🌱 Tanam", "💧 Siram", "🌿 Beri pupuk", "🍎 Panen"][v.crop],
              "turq",
            ) + btn("desa29", "Desa"),
          ) +
          "</footer>",
      );
    } else if (mode === "ride29" || mode === "visit29") {
      if (mode === "visit29" && !readVillage()) {
        card("Undangan tidak terbaca. " + btn("home", "Beranda"));
        return true;
      }
      shell(
        welcome(mode === "ride29" ? "Jelajah dengan traktor" : "Desa teman") +
          '<div class="joystick"><i></i></div><div class="dock">' +
          btn(mode === "ride29" ? "desa29" : "home", "Selesai") +
          "</div>",
      );
      setStick(joystick(main.querySelector(".joystick"), world.direction));
    } else if (mode === "share29") {
      card(
        '<h3>💌 Undangan desa</h3><p>Bagikan salinan desa saat ini hanya kepada teman. Tamu bisa berkeliling tanpa mengubah desamu.</p><canvas style="position:static;display:block;margin:auto;width:190px;height:190px"></canvas><input readonly aria-label="Tautan desa"><button id="copy29">Salin</button>',
      );
      const link = snapshot(data),
        input = main.querySelector(".card27 input");
      input.value = link;
      QRCode.toCanvas(main.querySelector(".card27 canvas"), link, {
        width: 190,
      }).catch(() => input.select());
      main.querySelector("#copy29").onclick = async (e) => {
        try {
          await navigator.clipboard.writeText(link);
          e.target.textContent = "Disalin";
        } catch {
          input.select();
        }
      };
    } else return false;
    return true;
  }
  function act(id, button) {
    const v = data.village;
    summary = "";
    if (id === "less29" || id === "more29") {
      selected = (selected + (id === "more29" ? 1 : 4)) % 5;
      render("move29");
    } else if (id === "rotate29") {
      v.lots[selected][2] = (v.lots[selected][2] + 1) % 4;
      save();
      render("move29");
    } else if (id === "plant29") {
      v.crop = (v.crop + 1) % 4;
      if (!v.crop) {
        v.fruit = Math.min(99, v.fruit + 1);
        data.coins += 3;
        summary = "Panen berhasil! +3 🪙";
      }
      save();
      chime([440, 660, 880]);
      render("garden29");
    } else if (id.startsWith("raw29-")) {
      const ok = id.slice(6) === question[1];
      attempt(data, 2, question[1], ok);
      if (!ok) {
        button.disabled = true;
        main.querySelector("#note29").textContent = "Coba lagi, ya!";
        return true;
      }
      v.wood = Math.min(99, v.wood + 2);
      v.stone = Math.min(99, v.stone + 1);
      data.stars++;
      learn(data, "desa");
      save();
      chime([523, 784]);
      index++;
      render(index % 5 ? "mine29" : "desa29");
    } else if (id === "make29") {
      if (selected < 3) return false;
      if (v.extra[selected - 3] === 2) return true;
      if (v.wood < 2 || !v.stone) {
        main.querySelector("#note29").textContent =
          "Cari bahan dahulu di menu Desa";
        return true;
      }
      v.wood -= 2;
      v.stone--;
      v.extra[selected - 3]++;
      save();
      chime([523, 659, 784]);
      render("move29");
    } else return false;
    return true;
  }
  function move(point) {
    if (!point) return;
    const x = +point.x.toFixed(2),
      z = +point.z.toFixed(2),
      lots = data.village.lots;
    if (!okPlace(lots, selected, x, z)) {
      main.querySelector("#note29").textContent =
        "Pilih tanah kosong di dalam pulau";
      return;
    }
    lots[selected] = [x, z, lots[selected][2]];
    save();
    render("move29");
    chime([440, 660]);
  }
  return { show, act, move, lot: () => selected };
}
