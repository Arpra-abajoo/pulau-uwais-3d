import { active, settings } from "./profiles.js";
import { today, historyRows } from "./harian.js";
import { storeCollection } from "./koleksi.js";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const skills = ["Huruf", "Suku kata", "Kata", "Kalimat"];
const dateAt = (offset, now = Date.now()) => today(now - offset * 86400000);
// Per day: seconds, four pairs of [first try correct, total], then A–Z pairs.
const blank = () => Array(61).fill(0);
function entry(d) {
  const day = today();
  if (!d.reading?.[day]) {
    d.reading = historyRows(d.reading);
    d.reading[day] = blank();
  }
  return d.reading[day];
}
let missed = false;
export function resetTry() {
  missed = false;
}
export function attempt(d, skill, target, correct) {
  if (!missed) {
    const row = entry(d);
    const add = (i) => {
      if (row[i + 1] < 65535) {
        row[i + 1]++;
        if (correct) row[i]++;
      }
    };
    add(1 + skill * 2);
    if (/^[a-z]$/i.test(target))
      add(9 + alphabet.indexOf(target.toUpperCase()) * 2);
    storeCollection(d);
  }
  missed = !correct;
}
export function clock(d) {
  let last = 0,
    until = 0,
    remainder = 0,
    unsaved = 0;
  const game = () =>
    !document.querySelector("main nav,dialog[open]") && !document.hidden;
  function sample(flush = false) {
    const now = performance.now();
    if (last && until > last) {
      const dt = Math.min(now, until) - last;
      if (dt > 0 && dt < 15000) remainder += dt;
    }
    last = now;
    if (remainder >= 1000) {
      const s = Math.floor(remainder / 1000),
        row = entry(d);
      row[0] = Math.min(86400, row[0] + s);
      unsaved += s;
      remainder -= s * 1000;
    }
    if (!game() || flush) until = 0;
    if (unsaved && (unsaved >= 15 || !until)) {
      storeCollection(d);
      unsaved = 0;
    }
  }
  const active = () => {
    sample();
    if (game()) until = performance.now() + 60000;
  };
  for (const event of ["pointerdown", "keydown", "click"])
    window.addEventListener(event, active);
  window.addEventListener("pointermove", (e) => {
    if (e.buttons) active();
  });
  window.addEventListener("uwais-stop", () => sample(true));
  window.addEventListener("pagehide", () => sample(true));
  document.addEventListener("visibilitychange", () => sample(true));
  window.addEventListener("uwais-home", () => {
    sample(true);
    remainder = 0;
  });
  setInterval(() => sample(), 2000);
}
export function totals(d, count, offset = 0) {
  const sum = blank();
  for (let i = 0; i < count; i++)
    d.reading?.[dateAt(i + offset)]?.forEach((v, k) => (sum[k] += v));
  const breakdown = skills.map((name, i) => ({
    name,
    right: sum[1 + i * 2],
    total: sum[2 + i * 2],
  }));
  const letters = [...alphabet]
    .map((letter, i) => ({
      letter,
      total: sum[10 + 2 * i],
      wrong: sum[10 + 2 * i] - sum[9 + 2 * i],
    }))
    .filter((x) => x.wrong)
    .sort((a, b) => b.wrong - a.wrong || a.total - b.total);
  return {
    seconds: sum[0],
    breakdown,
    letters,
    right: breakdown.reduce((n, x) => n + x.right, 0),
    total: breakdown.reduce((n, x) => n + x.total, 0),
  };
}
const duration = (s) =>
  s < 60 ? s + " dtk" : Math.floor(s / 60) + " mnt " + (s % 60) + " dtk";
const percent = (x) =>
  x.total ? Math.round((x.right * 100) / x.total) + "%" : "—";
export function report(d, practice) {
  const panel = document.createElement("dialog");
  panel.id = "parent25";
  document.body.append(panel);
  panel.onclose = () => panel.remove();
  let selected = 7;
  panel.addEventListener("uwais-report", () => {
    const top = panel.scrollTop,
      open = panel.querySelector("details").open;
    draw(selected);
    panel.querySelector("details").open = open;
    panel.scrollTop = top;
  });
  function draw(count) {
    selected = count;
    const cur = totals(d, count),
      prev = totals(d, count, count);
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = dateAt(6 - i);
      return [day, d.reading?.[day]?.[0] || 0];
    });
    const peak = Math.max(1, ...days.map((x) => x[1]));
    panel.innerHTML = `<header><div><small>PULAU UWAIS · WIB</small><h3>Laporan orang tua</h3></div><button aria-label="Tutup laporan" id="close25">×</button></header>
 <button id="control26">⚙ Profil dan kontrol</button><div id="who26"></div><div class="period">${[1, 7].map((n) => '<button data-days="' + n + '" aria-pressed="' + (n === count) + '">' + (n === 1 ? "Hari ini" : "7 hari terakhir") + "</button>").join("")}</div>
 <div class="highlights"><div>Waktu aktif<b id="elapsed25">${duration(cur.seconds)}</b></div><div>Pilihan pertama<b id="score25">${percent(cur)}</b>${cur.right} dari ${cur.total} tepat</div></div>
 <p>${prev.total ? "Ketepatan " + (count === 1 ? "kemarin" : "7 hari sebelumnya") + " " + percent(prev) + " dari " + prev.total + " pilihan." : "Belum ada data pembanding untuk periode sebelumnya."}</p>
 <h4>Perkembangan membaca</h4>
 ${cur.breakdown.map((x) => '<div class="skill25"><span>' + x.name + '</span><progress max="' + (x.total || 1) + '" value="' + x.right + '"></progress><span>' + (x.total ? x.right + " / " + x.total : "—") + "</span></div>").join("")}
 <h4>Huruf untuk dilatih</h4>
 ${cur.letters.length ? '<p>Ketuk huruf untuk berlatih. Angka menunjukkan pilihan pertama yang keliru.</p><div class="letters25">' + cur.letters.map((x) => '<button data-letter="' + x.letter + '"><b>' + x.letter + "</b> " + x.wrong + " dari " + x.total + "</button>").join("") + "</div>" : "<p>Belum ada kekeliruan huruf yang tercatat. Coba latihan Kembar di Pulau Awan.</p>"}
 <h4>Waktu aktif · 7 hari terakhir</h4><div class="week25">${days.map(([date, s]) => '<div title="' + duration(s) + '"><small>' + (s >= 60 ? Math.floor(s / 60) + "m" : s + "d") + '</small><i style="height:' + Math.max(2, (s / peak) * 64) + 'px"></i>' + date.slice(8) + "/" + date.slice(5, 7) + "</div>").join("")}</div>
 <p>m = menit, d = detik. Waktu berhenti di menu, saat tab tersembunyi, atau setelah 60 detik tanpa interaksi.</p>
 <details><summary>Cara membaca laporan</summary><p>Satu langkah dinilai dari pilihan pertamanya. Percobaan ulang, permainan memori, dan pesanan makanan tidak dinilai. Huruf yang dicatat adalah huruf yang diminta. Data sejak v2.5 mencakup profil ini selama 14 hari.</p></details>`;
    panel.querySelector("#control26").onclick = settings;
    panel.querySelector("#who26").textContent =
      active.name +
      " · " +
      (active.limit ? active.limit + " menit per hari" : "Tanpa batas waktu");
    panel.querySelector("#close25").onclick = () => panel.close();
    panel
      .querySelectorAll("[data-days]")
      .forEach((b) => (b.onclick = () => draw(+b.dataset.days)));
    panel.querySelectorAll("[data-letter]").forEach(
      (b) =>
        (b.onclick = () => {
          panel.close();
          practice(b.dataset.letter);
        }),
    );
  }
  draw(7);
  panel.showModal();
}
