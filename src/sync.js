import QRCode from "qrcode";
import { zlibSync, unzlibSync, strToU8, strFromU8 } from "fflate";
import { pets, goods, missions, storeCollection } from "./koleksi.js";
import { save, paths } from "./episode.js";
import { normalize, games } from "./harian.js";
const backup = "pulau-uwais.backup.v23";
function encode(p, d) {
  const bytes = zlibSync(strToU8(JSON.stringify([23, Date.now(), p, d])));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
function check(ok) {
  if (!ok) throw Error("Data tidak valid");
}
function number(v, max = Number.MAX_SAFE_INTEGER) {
  check(Number.isSafeInteger(v) && v >= 0 && v <= max);
  return v;
}
function member(v, keys) {
  check(keys.includes(v));
  return v;
}
function list(a, keys) {
  check(Array.isArray(a) && a.length === new Set(a).size);
  return a.map((k) => member(k, keys));
}
export function decode(token) {
  check(/^[\w-]{1,2600}$/.test(token));
  const bytes = Uint8Array.from(
    atob(token.replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
  const raw = unzlibSync(bytes, { out: new Uint8Array(8192) });
  check(raw.length < 8192);
  const [version, time, p, d] = JSON.parse(strFromU8(raw));
  check(version === 23 && p.version === 1 && d.version === 1);
  const step = (s) => ({
    step: number(s.step, 5),
    path: member(s.path, [
      ...Object.keys(paths),
      ...(s.step <= 2 ? [null] : []),
    ]),
  });
  const hats = list(p.hats, Object.keys(paths));
  const story = {
    version: 1,
    tk: step(p.tk),
    sd: step(p.sd),
    hats,
    wear: member(p.wear, [null, ...hats]),
  };
  const owned = list(d.owned, Object.keys(goods)),
    friends = list(d.friends, Object.keys(pets));
  check(d.slots.length === 3);
  const layout = {},
    xp = {};
  for (const id of owned) {
    const a = d.layout[id];
    if (!a) continue;
    check(
      Array.isArray(a) &&
        a.length === 3 &&
        a.every(Number.isFinite) &&
        Math.abs(a[0]) <= 3 &&
        a[1] >= -1 &&
        a[1] <= 3 &&
        Math.abs(a[2]) <= 7,
    );
    layout[id] = a;
  }
  for (const id of friends) xp[id] = number(d.xp[id] ?? 0, 45);
  const q = d.daily;
  check(typeof q.day === "string" && /^\d{4}-\d\d-\d\d$/.test(q.day));
  const wallet = normalize({
    version: 1,
    coins: number(d.coins),
    stars: number(d.stars),
    owned,
    layout,
    friends,
    xp,
    pet: member(d.pet, [null, ...friends]),
    slots: d.slots.map((x) => member(x, [null, ...owned])),
    lit: d.lit === true,
    missions: list(d.missions, missions),
    pearls: list(d.pearls, games),
    daily: {
      day: q.day,
      answers: number(q.answers, 5),
      fish: number(q.fish, 3),
      pearl: number(q.pearl, 1),
      claimed: q.claimed === true,
    },
  });
  return [new Date(number(time, 8640000000000000)), story, wallet];
}
export async function syncPanel(p, d) {
  if (document.querySelector("#sync23")) return;
  const incoming = location.hash.slice(7);
  history.replaceState(null, "", location.pathname + location.search);
  const dialog = document.createElement("dialog");
  dialog.id = "sync23";
  dialog.innerHTML =
    '<button id="close23">Tutup ×</button><h2>Sinkronkan progres</h2><section></section><p role="status"></p>';
  document.body.append(dialog);
  const get = (s) => dialog.querySelector(s),
    body = get("section"),
    status = get("[role=status]");
  get("#close23").onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  const summary = (s, w) =>
    "⭐ " +
    w.stars +
    " · 🪙 " +
    w.coins +
    " · 🐾 " +
    w.friends.length +
    " · Desa " +
    (s.tk.step + s.sd.step) +
    "/10";
  const token = encode(p, d);
  function preview(code) {
    try {
      const [date, s, w] = decode(code);
      body.innerHTML =
        "<h3>Perangkat ini</h3>" +
        summary(p, d) +
        "<h3>Progres masuk</h3>" +
        summary(s, w) +
        "<p>" +
        date.toLocaleString("id-ID") +
        '</p><p>Ganti semua progres di sini? Progres lama dicadangkan satu kali. Data tidak digabung.</p><button id="accept23">Gunakan progres ini</button>';
      get("#accept23").onclick = () => {
        try {
          localStorage.setItem(backup, token);
          if (!save(s) || !storeCollection(w)) {
            save(p);
            storeCollection(d);
            throw Error();
          }
          location.reload();
        } catch {
          status.textContent =
            "Gagal menyimpan. Periksa ruang penyimpanan browser.";
        }
      };
      return true;
    } catch {
      status.textContent = "Tautan tidak valid. Progres tetap aman.";
      return false;
    }
  }
  if (incoming && preview(incoming)) return;
  const url = location.origin + location.pathname + "#uwais=" + token;
  body.innerHTML =
    '<p>Pindai lewat kamera perangkat lain atau kirim tautan baru setiap kali pindah. Hanya bagikan dengan keluarga.</p><canvas></canvas><input aria-label="Tautan progres" readonly><button id="copy23">Salin tautan</button><button id="undo23">Buka cadangan</button>';
  get("input").value = url;
  get("input").onclick = (e) => e.target.select();
  get("#copy23").onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Tautan disalin.";
    } catch {
      get("input").select();
      status.textContent = "Pilih Salin di perangkatmu.";
    }
  };
  get("#undo23").onclick = () => {
    try {
      const old = localStorage.getItem(backup);
      if (old) preview(old);
      else status.textContent = "Belum ada cadangan.";
    } catch {
      status.textContent = "Cadangan tidak tersedia.";
    }
  };
  try {
    await QRCode.toCanvas(get("canvas"), url, {
      errorCorrectionLevel: "L",
      scale: 6,
    });
    get("canvas").removeAttribute("style");
  } catch {
    status.textContent = "Gunakan tautan untuk memindahkan progres.";
  }
}
