import { vault } from "./profiles.js";
import QRCode from "qrcode";
import { encode, decode } from "./sync.js";
const api = "https://pulau-uwais-cloud-arpra.punya-zidan-2467.chatgpt.site/v1";
const config = "pulau-uwais.family.v24",
  backup = "pulau-uwais.backup.v23";
const stateKeys = ["pulau-uwais.piknik.v1", "pulau-uwais.koleksi.v1"];
const hex = (bytes) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
let family,
  story,
  wallet,
  busy = false,
  dirtySeq = 0,
  conflict = false,
  note = "",
  timer;
const storage = () => vault.setItem(config, JSON.stringify(family));
function status(message) {
  note = message;
  const label = document.querySelector("#cloudNote");
  if (label) label.textContent = note;
  const icon = document.querySelector(".linkGo");
  if (icon) {
    icon.textContent = conflict
      ? "⚠️"
      : family?.dirty
        ? "⏳"
        : family
          ? "☁️✓"
          : "☁️";
    icon.title = message;
  }
}
export async function request(secret, revision, token, match = false) {
  if (!/^[0-9a-f]{64}$/.test(secret)) throw Error();
  const bytes = Uint8Array.from(secret.match(/../g), (s) => parseInt(s, 16));
  const key = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
  const access = hex(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
  );
  const packet = { access };
  if (token) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(token),
    );
    packet.rev = revision;
    packet.payload = btoa(
      String.fromCharCode(...iv, ...new Uint8Array(cipher)),
    );
  }
  const controller = new AbortController(),
    cancel = setTimeout(() => controller.abort(), 13000);
  try {
    const res = await fetch(api, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      body: JSON.stringify(packet),
      signal: controller.signal,
      keepalive: true,
    });
    if (res.status === 409) return { conflict: true };
    if (!res.ok) throw Error();
    const remote = await res.json();
    if (!Number.isSafeInteger(remote.rev) || remote.rev < 1) throw Error();
    if (!token) {
      const bin = Uint8Array.from(atob(remote.payload), (c) => c.charCodeAt(0));
      const raw = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: bin.slice(0, 12) },
        key,
        bin.slice(12),
      );
      remote.data = (match ? JSON.parse : decode)(
        new TextDecoder().decode(raw),
      );
    }
    return remote;
  } finally {
    clearTimeout(cancel);
  }
}
function install(secret, remote) {
  const [, p, d] = remote.data;
  const old = [story, wallet];
  vault.setItem(backup, encode(...old));
  const next = { secret, rev: remote.rev, dirty: false };
  try {
    vault.setItem(stateKeys[0], JSON.stringify(p));
    vault.setItem(stateKeys[1], JSON.stringify(d));
    vault.setItem(config, JSON.stringify(next));
  } catch (e) {
    old.forEach((v, i) => vault.setItem(stateKeys[i], JSON.stringify(v)));
    throw e;
  }
  Object.assign(story, p);
  Object.assign(wallet, d);
  document
    .querySelector("#parent25[open]")
    ?.dispatchEvent(new Event("uwais-report"));
  family = next;
  conflict = false;
  status("Progres diterima · versi " + family.rev);
}
function atHome() {
  return (
    !!document.querySelector(".linkGo") &&
    !document.querySelector("dialog[open]:not(#parent25)")
  );
}
async function tick() {
  if (!family || busy || conflict || (!family.dirty && !atHome())) return;
  const seq = dirtySeq,
    link = family;
  busy = true;
  try {
    if (link.dirty) {
      const remote = await request(
        link.secret,
        link.rev,
        encode(story, wallet),
      );
      if (link !== family) return;
      if (remote.conflict) {
        conflict = true;
        status("Dua perangkat berubah. Pilih progres di menu awan.");
        return;
      }
      link.rev = remote.rev;
      link.dirty = seq !== dirtySeq;
      storage();
    } else {
      const remote = await request(link.secret);
      if (link !== family || seq !== dirtySeq || !atHome()) return;
      if (remote.rev > link.rev) install(link.secret, remote);
    }
    status(
      family.dirty ? "Menunggu unggahan" : "Tersinkron · versi " + family.rev,
    );
  } catch {
    status("Belum terhubung. Mencoba lagi otomatis.");
  } finally {
    busy = false;
    if (family?.dirty && seq !== dirtySeq && !conflict) {
      clearTimeout(timer);
      timer = setTimeout(tick, 400);
    }
  }
}
export function startCloud(p, d) {
  story = p;
  wallet = d;
  try {
    family = JSON.parse(vault.getItem(config));
  } catch {}
  window.addEventListener("uwais-save", () => {
    if (!family) return;
    dirtySeq++;
    family.dirty = true;
    storage();
    status("Menyimpan…");
    clearTimeout(timer);
    timer = setTimeout(tick, 400);
  });
  window.addEventListener("online", tick);
  window.addEventListener("pagehide", () => {
    if (family?.dirty) tick();
  });
  window.addEventListener("focus", tick);
  window.addEventListener("uwais-home", () => {
    status(note);
    tick();
  });
  setInterval(() => {
    if (!document.hidden) tick();
  }, 10000);
  status(family ? "Menghubungkan…" : "Cloud belum aktif");
  if (!location.hash) tick();
}
export function cloudPanel(dialog, invite) {
  const box = document.createElement("div");
  const area = dialog.querySelector("section");
  dialog.insertBefore(box, area);
  const summary = (d) =>
    "⭐ " + d.stars + " · 🪙 " + d.coins + " · 🌷 " + d.blooms.length + "/3";
  const error = () => {
    box.querySelector("#cloudNote").textContent =
      "Gagal terhubung. Periksa internet atau tautan keluarga.";
  };
  async function show() {
    box.innerHTML = '<p id="cloudNote"></p>';
    const button = (id, text, fn) => {
      const b = document.createElement("button");
      b.id = id;
      b.textContent = text;
      b.onclick = async () => {
        b.disabled = true;
        try {
          await fn();
        } catch {
          error();
        } finally {
          b.disabled = false;
        }
      };
      box.append(b);
    };
    const label = box.querySelector("#cloudNote");
    label.textContent = note;
    if (invite || conflict) {
      area.hidden = true;
      const secret = invite || family.secret;
      label.textContent = "Membaca progres keluarga…";
      const remote = await request(secret);
      label.textContent =
        "Di sini " +
        summary(wallet) +
        " · Cloud " +
        summary(remote.data[2]) +
        ". Pilih progres. Salinan lain dicadangkan di perangkat ini.";
      button("take24", "Gunakan cloud", () => {
        install(secret, remote);
        dialog.close();
      });
      if (!invite)
        button("keep24", "Gunakan perangkat ini", async () => {
          vault.setItem(backup, encode(remote.data[1], remote.data[2]));
          family.rev = remote.rev;
          family.dirty = true;
          storage();
          conflict = false;
          dialog.close();
          await tick();
        });
      return;
    }
    if (!family) {
      button("create24", "☁️ Aktifkan cloud keluarga", async () => {
        if (!navigator.onLine) throw Error();
        const secret = hex(crypto.getRandomValues(new Uint8Array(32)));
        const remote = await request(secret, 0, encode(story, wallet));
        if (!dialog.open) return;
        if (remote.conflict) throw Error();
        family = { secret, rev: remote.rev, dirty: false };
        storage();
        status("Cloud aktif");
        await show();
      });
      return;
    }
    area.hidden = true;
    const url =
      location.origin + location.pathname + "#family=" + family.secret;
    const help = document.createElement("p");
    help.textContent =
      "Pindai sekali untuk menghubungkan perangkat. Siapa pun dengan tautan ini bisa membaca dan mengganti progres. Simpan dalam keluarga.";
    const canvas = document.createElement("canvas"),
      field = document.createElement("input");
    field.readOnly = true;
    field.value = url;
    field.id = "familyLink";
    field.onclick = () => field.select();
    box.append(help, canvas, field);
    button("copy24", "Salin tautan keluarga", async () => {
      try {
        await navigator.clipboard.writeText(url);
        label.textContent = "Tersalin";
      } catch {
        field.select();
      }
    });
    button("stop24", "Putuskan perangkat", () => {
      family = null;
      vault.removeItem(config);
      conflict = false;
      status("Cloud belum aktif");
      dialog.close();
    });
    button("manual24", "QR manual", () => {
      box.hidden = true;
      area.hidden = false;
    });
    await QRCode.toCanvas(canvas, url, { scale: 6 });
    canvas.removeAttribute("style");
  }
  show().catch(error);
}
