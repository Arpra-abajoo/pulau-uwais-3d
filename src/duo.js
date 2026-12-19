import { request } from "./cloud.js";
import QRCode from "qrcode";
import { vault } from "./profiles.js";
const random = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
const key = "uwais.duo28";
export function lobby(panel, play) {
  const get = (s) => panel.querySelector(s);
  const invite = location.hash.match(/^#duo=([a-f0-9]{64})$/)?.[1];
  let me = JSON.parse(vault.getItem(key) || "null");
  if (invite && me?.secret !== invite) me = null;
  let working = false;
  const status = (t) => (get("p").textContent = t);
  let timer;
  const room = async (create = false) => {
    if (working || !panel.isConnected) return;
    working = true;
    clearTimeout(timer);
    try {
      if (create) {
        get(".play28").hidden = true;
        get("aside").hidden = true;
        const secret = random(),
          id = random();
        const res = await request(
          secret,
          0,
          JSON.stringify({
            until: Date.now() + 86400000,
            players: [id, ...Array(create - 1).fill(null)],
            scores: Array(create).fill(null),
          }),
          true,
        );
        if (res.conflict) throw Error();
        me = { secret, id };
      }
      if (!me && !invite) return;
      const secret = me?.secret || invite;
      const { data: d, rev } = await request(secret, 0, null, true);
      if (!panel.isConnected) return;
      if (!Number.isFinite(d.until) || Date.now() > d.until)
        return status("Pertandingan sudah berakhir.");
      let i = d.players.indexOf(me?.id);
      if (i < 0) {
        if (!d.players.includes(null)) return status("Ruang sudah penuh.");
        me = { secret, id: random() };
        i = d.players.indexOf(null);
        d.players[i] = me.id;
        if ((await request(secret, rev, JSON.stringify(d), true)).conflict) {
          timer = setTimeout(() => room(), 500);
          return;
        }
        history.replaceState(null, "", location.pathname + location.search);
      }
      vault.setItem(key, JSON.stringify(me));
      if (me.pending != null && d.scores[i] == null) {
        d.scores[i] = me.pending;
        if ((await request(secret, rev, JSON.stringify(d), true)).conflict) {
          timer = setTimeout(() => room(), 500);
          return;
        }
      }
      const labels = ["🐳 Biru", "🦀 Merah", "🐢 Hijau", "🐡 Kuning"];
      const end = d.scores.every((v) => v !== null);
      const winners = labels.filter(
        (_, j) => d.scores[j] === Math.max(...d.scores),
      );
      status(
        d.players
          .map((id, j) => labels[j] + " " + (id ? (d.scores[j] ?? "…") : "–"))
          .join(" · ") +
          " — " +
          (end
            ? winners.length === d.players.length
              ? "Seri!"
              : "Juara " + winners.join(" & ")
            : d.players.includes(null)
              ? "Menunggu teman"
              : "Menunggu hasil"),
      );
      get("strong").textContent =
        "Kamu " +
        labels[i] +
        " · " +
        d.players.filter(Boolean).length +
        "/" +
        d.players.length;
      const start = get(".play28");
      start.hidden = d.scores[i] != null;
      start.onclick = () =>
        play((points) => {
          me.pending = points;
          vault.setItem(key, JSON.stringify(me));
        });
      get("aside").hidden = !!i || !d.players.includes(null);
      if (!i && d.players.includes(null)) {
        const link = location.href.split("#")[0] + "#duo=" + secret;
        get("input").value = link;
        await QRCode.toCanvas(get("canvas"), link, { width: 150 });
        get(".copy28").onclick = async () => {
          try {
            await navigator.clipboard.writeText(link);
            status("Tautan disalin");
          } catch {
            get("input").select();
          }
        };
      }
      if (!end && panel.isConnected) timer = setTimeout(() => room(), 5000);
    } catch {
      status("Belum terhubung. Ketuk Segarkan untuk mencoba lagi.");
    } finally {
      working = false;
    }
  };
  panel.innerHTML =
    '<h3>🏆 Piala Desa</h3><strong></strong><p>Undang 1 atau 3 teman. Pancing 5 ikan dalam 24 jam.</p><aside hidden><canvas style="position:static;width:145px;height:145px;display:block;margin:auto"></canvas><input readonly aria-label="Tautan pertandingan"><button class="copy28">Salin</button></aside><button hidden class="play28 turq">Mulai mancing</button><button class="refresh28">Segarkan</button><button class="create28">2 pemain</button><button class="four29">4 pemain</button>';
  get(".create28").onclick = () => {
    if (invite)
      history.replaceState(null, "", location.pathname + location.search);
    room(2);
  };
  get(".four29").onclick = () => {
    if (invite)
      history.replaceState(null, "", location.pathname + location.search);
    room(4);
  };
  get(".refresh28").onclick = () => room();
  if (invite || me) room();
}
