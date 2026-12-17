const directory = "pulau-uwais.profiles.v26";
function read() {
  try {
    const saved =
      typeof window !== "undefined" &&
      JSON.parse(localStorage.getItem(directory));
    if (saved?.kids?.[saved.active]) return saved;
  } catch {}
  return {
    active: "first",
    kids: { first: { name: "Uwais", limit: 0, voice: false } },
  };
}
const family = read();
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key !== directory) return;
    const fresh = read();
    if (
      fresh.active !== family.active ||
      fresh.pin !== family.pin ||
      JSON.stringify(fresh.kids) !== JSON.stringify(family.kids)
    )
      location.reload();
    else Object.assign(family, fresh);
  });
export const active = family.kids[family.active];
const prefix =
  family.active === "first" ? "" : "profile-" + family.active + ".";
export const vault = {
  getItem: (k) => localStorage.getItem(prefix + k),
  setItem: (k, v) => localStorage.setItem(prefix + k, v),
  removeItem: (k) => localStorage.removeItem(prefix + k),
};
function commit() {
  localStorage.setItem(directory, JSON.stringify(family));
}
export function popup(title) {
  const el = document.createElement("dialog");
  el.className = "family26";
  el.innerHTML =
    '<header><b></b><button aria-label="Tutup" type="button">×</button></header><section></section><p role="status"></p>';
  el.querySelector("b").textContent = title;
  el.querySelector("button").onclick = () => el.close();
  el.onclose = () => el.remove();
  document.body.append(el);
  el.showModal();
  return el;
}
const bytes = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
async function digest(pin, salt) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: enc.encode(salt),
      iterations: 200000,
    },
    k,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
const field =
  '<input type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off">';
export function guard(fn) {
  if (!family.pin) return fn();
  const el = popup("PIN orang tua");
  el.querySelector("section").innerHTML =
    "<form><label>Masukkan 4 angka" +
    field +
    '</label><button class="primary26">Buka</button></form>';
  const input = el.querySelector("input"),
    msg = el.querySelector("[role=status]");
  input.required = true;
  input.focus();
  el.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    const wait = (family.until || 0) - Date.now();
    if (wait > 0) {
      msg.textContent = "Coba lagi dalam " + Math.ceil(wait / 1000) + " detik.";
      return;
    }
    const valid = (await digest(input.value, family.salt)) === family.pin;
    if (!el.open) return;
    input.value = "";
    if (!valid) {
      family.misses = (family.misses || 0) + 1;
      if (family.misses >= 5) {
        family.until = Date.now() + 30000;
        family.misses = 0;
      }
      msg.textContent = "PIN belum cocok.";
      commit();
      return;
    }
    family.misses = family.until = 0;
    commit();
    el.close();
    fn();
  };
}
export function settings() {
  const el = popup("Profil dan kontrol");
  const area = el.querySelector("section"),
    msg = el.querySelector("[role=status]");
  area.innerHTML =
    '<div class="kids26"></div><form id="add26"><label>Profil baru<input maxlength="16" required placeholder="Nama panggilan"></label><button>Tambah dan buka</button></form><form id="prefs26"><label>Nama profil aktif<input name="nick" required maxlength="16"></label><label>Batas bermain per hari (menit)<input name="minutes" type="number" min="0" max="1440" required></label><small>0 berarti tanpa batas. Waktu berganti pukul 00.00 WIB.</small><label><input type="checkbox" name="voice"> Izinkan latihan mikrofon</label><small>Browser bisa mengirim suara ke layanan pengenalan. Game tidak menyimpan rekaman atau transkrip.</small><label>PIN orang tua baru (4 angka)' +
    field +
    "</label><label>Ulangi PIN" +
    field +
    '</label><small>Kosongkan kedua kolom untuk mempertahankan PIN. PIN berlaku untuk semua profil di browser ini.</small><button class="primary26">Simpan pengaturan</button></form><p>Hubungkan cloud terpisah untuk tiap anak. Nama, PIN dan aturan hanya tersimpan di browser ini.</p>';
  const save = () => {
    try {
      commit();
      location.reload();
    } catch {
      msg.textContent = "Penyimpanan browser tidak tersedia.";
    }
  };
  for (const [id, k] of Object.entries(family.kids)) {
    const b = document.createElement("button");
    b.textContent = (id === family.active ? "✓ " : "") + k.name;
    b.disabled = id === family.active;
    b.onclick = () => {
      family.active = id;
      save();
    };
    area.querySelector(".kids26").append(b);
  }
  const add = area.querySelector("#add26");
  add.onsubmit = (e) => {
    e.preventDefault();
    const name = add.querySelector("input").value.trim();
    if (
      !name ||
      Object.values(family.kids).some(
        (k) => k.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      msg.textContent = "Pilih nama lain.";
      return;
    }
    family.active = bytes();
    family.kids[family.active] = { name, limit: 0, voice: false };
    save();
  };
  const prefs = area.querySelector("#prefs26"),
    { nick, minutes, voice } = prefs.elements;
  nick.value = active.name;
  minutes.value = active.limit;
  voice.checked = active.voice;
  prefs.onsubmit = async (e) => {
    e.preventDefault();
    const [pin, repeat] = [...prefs.querySelectorAll("[type=password]")].map(
      (i) => i.value,
    );
    if (
      !nick.value.trim() ||
      Object.values(family.kids).some(
        (k) =>
          k !== active &&
          k.name.toLowerCase() === nick.value.trim().toLowerCase(),
      )
    ) {
      msg.textContent = "Pilih nama lain.";
      return;
    }
    if (pin !== repeat) {
      msg.textContent = "Kedua PIN harus sama.";
      return;
    }
    if (pin) {
      const salt = bytes();
      const hash = await digest(pin, salt);
      if (!el.open) return;
      family.salt = salt;
      family.pin = hash;
    }
    Object.assign(active, {
      name: nick.value.trim(),
      limit: Number(minutes.value),
      voice: voice.checked,
    });
    save();
  };
}
export function limits(d, day) {
  const reached = () =>
    active.limit > 0 && d.reading?.[day()]?.[0] >= active.limit * 60;
  function rest() {
    if (document.querySelector("#rest26")) return;
    const el = popup("Waktunya istirahat");
    el.id = "rest26";
    el.querySelector("section").innerHTML =
      '<p>Batas bermain hari ini sudah tercapai. Sampai besok!</p><button class="primary26">Orang tua</button>';
    el.querySelector("section button").onclick = () => guard(settings);
  }
  document.addEventListener(
    "click",
    (e) => {
      if (!reached() || e.target.closest("dialog,.parents,.linkGo,#sound"))
        return;
      e.stopImmediatePropagation();
      e.preventDefault();
      rest();
    },
    true,
  );
  setInterval(() => {
    if (!reached() || document.querySelector(".parents,#rest26")) return;
    window.dispatchEvent(new Event("uwais-stop"));
    location.reload();
  }, 1000);
  window.addEventListener("uwais-home", () => {
    if (reached()) rest();
  });
  if (reached()) rest();
}
