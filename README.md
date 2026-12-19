# Pulau Uwais 3D Adventure v2.9

## Desa Impian Uwais

Dari beranda pilih **🪸 Karang → Desa Impian**. Layar utama desa tetap menyediakan misi gambar kerja rumah, sekolah dan menara dari v2.8. Progres lama dipertahankan. Tekan **🌳 Desa** untuk fitur berikut.

- **Tata desa** menampilkan lima lahan. Gunakan panah untuk memilih bangunan berbingkai biru, ketuk tanah kosong untuk memindahkan dan gunakan Putar untuk rotasi 90°. Posisi tersimpan otomatis. Bangunan tidak boleh bertumpuk, melewati batas pulau atau menutupi kebun. Setiap jenis bangunan tersedia satu kali.
- **Cari bahan** mengajak anak membaca nama lima benda. Setiap jawaban benar menghasilkan dua kayu dan satu batu. Pilih kios atau kincir di Tata desa. Setiap tahap (dinding, lalu atap) membutuhkan dua kayu dan satu batu. Tiga bangunan awal tetap menggunakan gambar kerja dan koin.
- **Kebun** memiliki satu petak pohon apel. Tanam, siram, beri pupuk dan panen untuk mendapatkan satu apel dan tiga koin. Ulangi sesuai keinginan.
- **Traktor** bisa dikendarai dengan joystick atau mengetuk tanah. Desa berganti antara cerah, hujan dan malam tiap 30 detik selama permainan. Cuaca bersifat visual.
- **Undang teman** membuat QR dan tautan berisi salinan susunan bangunan dan tahap tanaman. Penerima bisa menjelajah dengan joystick tanpa mengubah simpanan pemilik. Tautan tidak kedaluwarsa dan bisa diteruskan. Bagikan hanya kepada teman tepercaya. Kirim tautan baru setelah desa berubah. Nama, PIN, inventaris dan kunci cloud keluarga tidak disertakan.
- **Piala Desa** menyediakan ruang dua atau empat pemain. Pilih kapasitas, kirim QR atau tautan kepada satu atau tiga teman dengan browser terpisah. Tiap pemain menyelesaikan lima tangkapan. Lobi memperbarui skor akhir setiap lima detik. Semua tempat harus terisi dan semua skor harus masuk dalam 24 jam untuk menentukan juara. Skor tertinggi yang sama menghasilkan juara bersama. Pertandingan ini asinkron, tanpa obrolan atau simulasi perahu bersama.
- **Koleksi legendaris** bertambah secara berurutan dari Surya Emas ke Bulan Biru dan Bara Laut. Jawab empat soal turnamen langsung tepat untuk memunculkan satu ikan legendaris pada soal terakhir. Mode solo juga memerlukan rumah, sekolah dan menara selesai.

Jalankan `npm run test:desa` untuk simulasi empat browser sentuh. Konfigurasi GAME_URL sama dengan test:karya. Pengujian lokal memakai database dalam memori. Pada URL GitHub Pages tes membuat ruang pertandingan privat di layanan cloud.

## Riwayat v2.8

## Pulau Karya

1. Dari beranda ketuk **🪸 Karang → Pulau Karya → Misi**. Bantu Bimo mendapatkan gambar kerja rumah melalui Rima, sekolah melalui Urutan dan menara melalui Arti. Lima soal benar menghasilkan 10 koin ditambah bonus 5 saat pertama selesai.
2. Pilih lahan dengan panah. Bangun dinding lalu atap dengan biaya 5 koin per tahap. Bangunan menempati tiga lahan tetap dan tersimpan per profil.
3. Ketuk **Duo → Ruang baru** di perangkat pertama. Minta orang tua membagikan QR atau tautan hanya kepada satu teman. Buka di browser lain dengan profil tersendiri. Kedua pemain memilih **Mulai mancing** dan menyelesaikan lima tangkapan dalam 24 jam. Masing-masing bisa main pada waktu berbeda. Skor akhir diperbarui di lobi setiap lima detik. Jika jaringan terputus, buka kembali Duo dan ketuk Segarkan. Ruang baru menggantikan pintasan ke ruang sebelumnya.
4. Tiap ikan bernilai 10 poin dan jawaban pertama yang tepat memberi 10 poin tambahan. Empat jawaban pertama yang langsung tepat memunculkan ikan legendaris **Surya Emas** pada tangkapan kelima di Duo. Di turnamen solo, selesaikan tiga bangunan dahulu.
5. Buka **🐠 3D**. Ketuk ikan untuk melihat nama dan memperbesar model, lalu ketuk air untuk kembali. Koleksi delapan ikan biasa dan langka tetap tersedia di album. Surya Emas ditampilkan terpisah.

Duo memakai penyimpanan terenkripsi yang sudah digunakan game dengan kunci acak terpisah. Data berisi ID pemain acak, batas waktu dan skor. Masa 24 jam berlaku di aplikasi, tidak menghapus catatan otomatis di server. Siapa pun yang memegang tautan dapat mengakses ruang. Skor dihitung di perangkat untuk permainan keluarga. Hindari membagikan tautan secara publik.

Jalankan `npm run test:karya` menggunakan Node 24+ dan Chrome. GAME_URL bawaan http://localhost:5193 memakai Worker lokal dengan SQLite dalam memori. Pada URL produksi tes menggunakan dua sesi browser tersendiri dan layanan online.

## Riwayat v2.7

## Pulau Karang

- Ketuk 🪸 di beranda. Jalan dengan joystick atau ketuk kerang untuk membantu Lala memulihkan terumbu. **Jejak** melatih huruf yang hilang, **Pasang** memasangkan suku kata dan **Cerita** melengkapi kalimat. Setiap misi berisi lima soal dengan hadiah 2 koin per jawaban benar dan bonus 5 koin saat pertama selesai.
- Buka **Misi & Piala → Ikut turnamen**. Turnamen solo memakai perahu dan joran milik profil aktif. Pancing lima ikan huruf dan gulung joran. Setiap tangkapan bernilai 10 poin dan jawaban langsung tepat memberi tambahan 10. Medali emas mulai 90, perak mulai 70 dan perunggu untuk skor lainnya. Rekor terbaik tersimpan.
- **Akuarium** menampilkan lima jenis ikan biasa dan tiga langka yang sudah ditangkap. Buka Dermaga Mekar untuk meningkatkan peralatan.
- Di **Rumah**, beli karpet seharga 12 koin lalu lampu hias seharga 18 koin. Progres pulau, level rumah dan rekor ikut tersimpan per profil dan dalam sinkronisasi cloud yang sudah aktif.
- Jalankan `npm run test:karang` dengan GAME_URL mengarah ke server yang diuji. Buat folder test-results dahulu jika belum ada.


Game literasi untuk TK B dan SD kelas 1. Pilih **Petualangan** untuk mengikuti cerita atau **Mini Game** untuk membuka empat latihan dasar, Latihan pintar dan Baca nyaring.

## Panduan keluarga v2.6

1. Buka **Orang tua → Profil dan kontrol**. Progres v2.5 tetap berada di profil pertama. Ubah nama panggilannya atau pilih **Tambah dan buka** untuk membuat profil kosong dengan progres, koleksi dan laporan tersendiri.
2. Atur batas menit aktif per anak (0 tanpa batas, berganti hari pukul 00.00 WIB). PIN opsional empat angka berlaku untuk laporan, pengaturan dan cloud semua anak di browser ini. Setelah lima kesalahan, tunggu 30 detik. PIN merupakan pengaman antarmuka. Menghapus data situs juga menghapus pengaturan dan progres lokal.
3. Untuk dua perangkat, buat profil yang sesuai di keduanya. Pasangkan satu kunci cloud berbeda untuk setiap anak. Atur lagi PIN, batas waktu dan izin mikrofon di masing-masing browser. Hindari bermain serentak pada simpanan yang sama.
4. Di **Mini Game → Latihan pintar**, lima soal menyesuaikan riwayat tujuh hari. Latihan memprioritaskan kategori dengan ketepatan di bawah 80% dari minimal dua percobaan dan huruf yang pernah keliru. Dua jawaban langsung benar menaikkan tingkat. Setelah anak memperbaiki jawaban keliru, soal berikutnya lebih mudah.
5. **Baca nyaring** memakai tombol gambar dan kata secara bawaan. Untuk latihan lisan di HTTPS atau localhost, aktifkan izin mikrofon di pengaturan orang tua. Ketuk **Mulai bicara** dan izinkan mikrofon browser. Pengenal bahasa Indonesia mencocokkan kata, tanpa menilai kualitas pelafalan. Jawaban lisan tidak dihitung dalam persentase ketepatan. Jika layanan tidak tersedia, gunakan tombol. Browser dapat mengirim suara ke penyedia pengenalan. Game tidak menyimpan audio atau transkrip.
6. Di Pulau Mekar ketuk **🔧 Upgrade**. Perahu dan joran masing-masing membutuhkan 10 koin untuk level 2 dan 18 lagi untuk level 3. Naikkan keduanya ke level 2 untuk Pari Bulan, lanjutkan perahu ke level 3 untuk Koi Pelangi, lalu maksimalkan joran untuk Naga Laut. Tiap tangkapan langka memberi bonus 5 koin.

Jalankan `npm run test:family` dengan GAME_URL mengarah ke server game. Pengujian Playwright menggunakan simulasi sentuh HP dan tablet serta respons pengenalan suara tiruan.

## Laporan orang tua

Ketuk **Orang tua** di beranda. Pilih **Hari ini** atau **7 hari terakhir**. Laporan membandingkan ketepatan dengan kemarin atau pekan sebelumnya jika datanya tersedia. Pencatatan dimulai pada v2.5. Skor permainan lama tetap tersimpan, tetapi riwayat kesalahan dan durasi yang belum pernah dicatat tidak bisa dihitung kembali.

- **Perkembangan membaca** menunjukkan jumlah pilihan pertama yang tepat dibandingkan langkah latihan yang dijawab. Jika anak salah dua kali lalu berhasil pada huruf A, laporan mencatat satu langkah yang keliru. Menyusun kata atau kalimat bisa mencakup beberapa langkah. Permainan memori dan pesanan makanan tidak masuk skor membaca.
- **Huruf untuk dilatih** mengurutkan huruf sasaran berdasarkan jumlah kesalahan, kemudian proporsi kesalahan. Ketuk huruf untuk memulai sesi Kembar dengan huruf tersebut. Kesalahan menjawab satu kata utuh tidak dibebankan ke semua hurufnya.
- **Waktu aktif** merupakan estimasi selama anak bermain atau menjelajah. Menu utama, laporan, dan tab tersembunyi tidak dihitung. Penghitungan berhenti setelah 60 detik tanpa interaksi dan berlanjut saat ada input. Grafik menampilkan tujuh hari berdasarkan WIB.
- Data agregat per hari mencakup 14 hari terakhir per profil. Pilih profil anak sebelum mulai bermain. Saat cloud keluarga aktif, dashboard yang terbuka ikut menerima pembaruan otomatis sekitar setiap 10 detik. Jangan membagikan tautan keluarga ke orang lain.

## Pulau Awan

Pilih **Awan** dan ketuk salah satu dari tiga balon. **Kembar** memasangkan huruf besar dan kecil dengan prioritas pada huruf yang perlu dilatih. **Ketuk** meminta anak menghitung suku kata. **Ujung** melatih huruf terakhir nama benda. Setiap permainan berisi lima soal. Jawaban benar memberi bintang, koin dan XP hewan aktif.

Jalankan `npm run test:awan` saat preview aktif di localhost port 5193 atau atur `GAME_URL`. Pengujian mencakup riwayat, akurasi, rotasi layar, latihan dari laporan serta pemuatan kembali. `npm run test:mekar` juga memeriksa pembaruan laporan antarperangkat.

## Pulau Mekar

Buka **Mekar**, lalu ketuk penanda di kebun. Di **Dengar**, cari gambar sesuai kata Pipi. Di **Embun**, bantu Toto mengisi huruf yang hilang. Di **Pita**, susun tiga kata bersama Mimi. Tiap misi terdiri dari lima soal. Tiga kebun yang mekar mengundang sembilan kupu-kupu. Misi dapat diulang.

Ketuk **Pancing** di Mekar untuk memancing dengan gulungan. Geser perahu dengan tombol panah, pilih ikan dengan huruf yang diminta, lalu ketuk **Gulung** dua kali. Tidak ada batas waktu. Ketuk ikon ikan untuk membuka koleksi lima jenis ikan. Mode sekali ketuk tetap tersedia di Mutiara dan Pelangi.

## Cloud keluarga

1. Di perangkat yang menyimpan permainan terbaru, buka **☁️ → Aktifkan cloud keluarga**. Simpan tautan keluarga secara pribadi. Kunci pada tautan memberi akses baca dan tulis. Jangan memposting QR atau tautan tersebut.
2. Di perangkat lain, pindai QR keluarga atau buka tautan keluarga. Periksa ringkasan lalu pilih **Gunakan cloud**. Perangkat menyimpan cadangan sebelum mengganti data. Hubungkan sekali untuk masing-masing browser. QR manual v2.3 hanya untuk memindahkan satu salinan.
3. Perubahan otomatis diunggah setelah penyimpanan lokal. Perangkat lain memeriksa progres saat kembali ke beranda, saat fokus, dan setiap sepuluh detik selama beranda terbuka. Tutup panel cloud agar perangkat dapat menerima pembaruan. Progres tidak diganti di tengah permainan. Tunggu status tersinkron di beranda sebelum berganti perangkat. Gunakan satu tab per perangkat.
4. Jika jaringan putus saat bermain, progres lokal tetap tersimpan dan unggahan dicoba kembali saat online. Bila dua perangkat mengubah versi yang sama, buka menu awan pada perangkat bertanda peringatan, lalu pilih salinan yang ingin dipakai. Kedua versi tidak digabung. Satu cadangan lokal tersedia di **QR manual → Buka cadangan**.
5. **Putuskan perangkat** menghentikan sinkronisasi lokal. Ini tidak menghapus data server atau mencabut akses pemegang tautan. Bila kunci tersebar, putuskan perangkat lalu aktifkan keluarga baru dari perangkat tepercaya dan hubungkan kembali perangkat lain. Tidak ada pemulihan kunci melalui email.

Layanan [Sites](https://pulau-uwais-cloud-arpra.punya-zidan-2467.chatgpt.site) menjalankan Worker dan Cloudflare D1 terpisah dari GitHub Pages. Browser memakai kunci acak 256 bit dan AES-GCM dengan IV baru. Kunci keluarga berada di fragmen URL dan penyimpanan lokal. Permintaan membawa pengenal akses turunan. D1 menyimpan hash pengenal, versi, dan muatan terenkripsi. Perangkat yang belum mengaktifkan fitur tidak mengunggah progres. Simpanan server tidak memiliki batas waktu otomatis.

Kode Worker dan migrasi SQL berada di `cloud/`. Workflow Pages hanya menerbitkan game. Perubahan Worker harus diterbitkan terpisah melalui Sites dengan binding `DB`. Jika berpindah domain, sesuaikan origin di Worker dan URL API di `src/cloud.js`. Jalankan `npm run test:mekar` di Node 24 atau lebih baru dengan preview di localhost port 5193. Tes lokal menjalankan Worker dengan SQLite dalam memori. Untuk memeriksa produksi pakai variabel `GAME_URL` yang berisi URL GitHub Pages. Tes itu membuat satu simpanan keluarga uji terpisah.

## Pulau Mutiara

Ketuk **Pulau Mutiara**, lalu ketuk kerang atau gerakkan Uwi dengan joystick. Masing-masing sesi terdiri dari lima soal. **Awal** melatih huruf pertama, **Rima** memasangkan kata berdasarkan suku kata terakhir, dan **Jejak** mengurutkan suku kata. Selesaikan ketiganya untuk mendapat tiga mutiara. Permainan bisa diulang.

- **Naik perahu** membuka permainan memancing. Gunakan panah kiri dan kanan untuk menggeser perahu. Dengarkan huruf lalu ketuk ikan atau huruf yang sesuai. Joran akan menarik ikan ke perahu. Memancing di Pulau Pelangi juga menggunakan perahu.
- **Harian** mencatat lima jawaban benar, tiga ikan dan satu sesi kerang yang selesai. Jawaban memancing juga dihitung sebagai latihan. Klaim 12 koin sekali per hari. Penghitung berganti saat aktivitas pertama setelah pukul 00.00 WIB, mengikuti jam perangkat.
- Teman aktif mendapat 1 XP per soal benar atau misi desa yang selesai. Setiap 5 XP naik satu level, sampai level 10. Buka **Harian → Sarang** atau **Koleksi** untuk melihat level dan mengganti teman. XP setiap hewan tersimpan terpisah.

### Sinkronisasi manual antarperangkat

1. Buka beranda pada perangkat yang berisi progres terbaru dan ketuk **📲**. Pindai QR dengan kamera perangkat kedua atau salin tautannya. Gunakan tautan baru setiap kali berpindah.
2. Bandingkan ringkasan lalu ketuk **Gunakan progres ini** pada perangkat penerima. Tekan **Tutup** untuk membatalkan. Progres desa, koin, koleksi, dekorasi, XP dan status harian diganti bersama. Soal yang sedang berjalan tidak disertakan.
3. Untuk membatalkan penggantian, buka **📲 → Buka cadangan** pada perangkat penerima. Hanya tersedia satu cadangan lokal, yang diganti saat pemulihan atau impor berikutnya.

Data terkompresi berada setelah tanda pagar di tautan. Siapa pun yang menerima tautan dapat membaca dan menyalin progres, jadi bagikan secara pribadi. Mode QR manual tidak mengaktifkan cloud. Gunakan satu perangkat secara bergantian dan tutup tab lain sebelum menerima progres. Jika tautan lama dipakai lagi, progres lama juga dapat kembali.

Jalankan `npm run test:mutiara` dengan server di port 5186 atau variabel `GAME_URL`. Tes menjalankan dua profil Chrome terpisah, memeriksa hadiah, XP, rotasi, memancing, impor dan pemulihan.

## Pulau Lentera

Pilih **Pulau Lentera** di beranda. Ketuk penanda atau buka **Misi** untuk memilih tujuan. Selesaikan tiga misi dalam urutan apa saja.

- **Kartu** bersama Lumi si kucing. Buka dua kartu untuk memasangkan gambar dengan kata. Cari lima pasangan.
- **Kedai** bersama Moka si beruang. Ikuti urutan dua bahan untuk setiap pesanan.
- **Eja** bersama Nala si koala. Ketuk huruf sesuai urutan dari kiri ke kanan.

Setiap pasangan atau soal benar memberi dua koin dan satu bintang. Selesaikan lima soal dalam satu permainan untuk menyalakan lentera di kios dan membuka teman baru. Keluar di tengah permainan akan mengulang soal dari awal saat kembali. Koin dan bintang tetap tersimpan. Setelah ketiganya selesai, ketuk **Nyalakan mercusuar** untuk mendapatkan lentera rumah. Hadiah koleksi hanya diberikan sekali.

Di **Koleksi**, pilih hewan yang sudah terbuka untuk diajak berjalan. Kiki, Lulu dan Bimo bisa diadopsi satu per satu pada 3, 6 dan 9 bintang. Bintang tidak berkurang.

Di **Rumah**, ketika sudah punya dekorasi, ketuk **Atur bebas**. Pilih ikon barang, geser garis di sekeliling barang dengan satu jari, lalu gunakan **Putar** atau **Simpan**. Ketuk **Selesai** untuk melihat hasil. Semua tujuh barang dapat dipasang sekaligus. Barang bisa bertumpuk, pilih ikonnya lagi untuk memindahkan yang tertutup. Posisi disimpan otomatis di browser yang sama, termasuk saat pertama kali memindahkan barang dari tiga posisi lama.

Jalankan `npm run test:lentera` dengan server lokal di port 5186 atau atur variabel lingkungan `GAME_URL` ke alamat permainan. Tes menggunakan emulasi sentuh Chrome pada ukuran 390 × 844 dan 1024 × 768 beserta orientasi sebaliknya.

## Pulau Pelangi

1. Ketuk **Pulau Pelangi** di beranda untuk naik perahu. Geser joystick dengan satu jari, ketuk tanah, atau gunakan tombol panah maupun WASD. Ketuk penanda tempat untuk berjalan ke sana. Tombol **Peta** menampilkan semua tujuan. Joystick juga tersedia di **Petualangan → Peta → Jelajah** pada bagian desa yang sudah terbuka.
2. Di **Memancing**, dengarkan bunyi vokal dan ketuk huruf atau ikan yang sesuai. Di **Balapan**, pilih jalur dengan suku kata yang melengkapi nama benda. Ada lima soal per permainan. Setiap jawaban benar memberi dua koin dan satu bintang. Hadiah masuk langsung, termasuk bila permainan dihentikan sebelum soal kelima.
3. Setelah tiga bintang terkumpul, kunjungi **Sarang** untuk memilih teman pertama. Kiki, Lulu atau Bimo bisa diberi makan, diajak bermain bola, dan menemani Uwi di pulau serta desa.
4. Beli dekorasi seharga 4–10 koin di **Toko**. Di **Rumah**, ketuk barang lalu pilih kiri, tengah atau kanan. Memindahkan dua barang yang sudah terpasang akan menukar tempatnya. Gunakan ikon kotak untuk menyimpan kembali dekorasi. Barang yang dibeli tetap menjadi milik pemain.
5. Saldo awal berasal dari empat koin per misi piknik yang tercatat di simpanan lama. Setiap misi berikutnya memberi empat koin. Koin hanya untuk bermain, tanpa pembayaran. Koleksi, saldo, bintang dan teman disimpan lokal pada browser yang sama, bersama untuk kedua jenjang. Gunakan satu tab untuk menghindari penimpaan simpanan.

## Piknik di Seberang Sungai

1. Pilih jenjang, buka peta Desa Uwais dan ketuk lokasi berbintang. Uwi berjalan ke sana. Ketuk jalan untuk bergerak di area terbuka atau ketuk penduduk untuk mengajaknya bicara. Tombol panah melingkar mengulang suara.
2. Bantu Mimi memetik apel, bangun jembatan bersama Toto, lalu pilih jalan bunga atau kupu-kupu. Temui Pipi untuk mendapatkan topi bertema jalurmu. Mainkan bola di lapangan dan siapkan piknik. Setiap misi memberikan satu bintang dan empat koin skor. Koin berlaku di Toko Pelangi.
3. Dengarkan cerita di Buku Ajaib setelah kelima misi selesai. Ketuk ikon rumah di beranda untuk mencoba topi yang sudah terkumpul. Main ulang untuk menemukan jalur satunya. Pilihan TK B berfokus pada huruf awal dan suku kata, sedangkan SD mencakup penyusunan kata dan instruksi dua langkah.

Progres petualangan per jenjang, jalur dan koleksi tersimpan di localStorage browser ini setelah misi atau pilihan jalur. Menutup halaman di tengah soal mengulang soal itu. Menghapus data situs menghapus simpanan. Tombol Ulang memulai ulang episode jenjang tersebut dan tetap menyimpan koleksi topi. Mini Game selalu memulai sesi baru. Tidak diperlukan akun.

[Mainkan Pulau Uwais 3D](https://arpra-abajoo.github.io/pulau-uwais-3d/) di HP, tablet, atau komputer.

## Struktur proyek

```text
pulau-uwais-3d/
├── .github/workflows/deploy.yml
├── .gitattributes
├── .gitignore
├── blender/generate_assets.py
├── public/audio/
├── public/models/pulau.glb
├── docs/petualangan-uwi.md
├── src/
│   ├── archipelago.js
│   ├── koleksi.js
│   ├── pelangi.css
│   ├── pelangi.js
│   ├── pelangi.json
│   ├── stick.js
│   ├── adventure.css
│   ├── adventure.js
│   ├── cerita.json
│   ├── episode.js
│   ├── village.js
│   ├── layout.js
│   ├── main.js
│   ├── narasi.json
│   ├── stage.js
│   └── style.css
├── tests/adventure.mjs
├── tests/play.mjs
├── tests/pelangi.mjs
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

## Menyiapkan aset

1. Buka terminal di folder proyek ini. Gunakan Node.js 24 LTS dan npm. Untuk mengambil sumber dari GitHub, pasang Git LFS sebelum melakukan clone. Jika sudah terlanjur clone, jalankan `git lfs install` dan `git lfs pull`.
2. Aset hasil ekspor sudah disertakan. Jika ingin membuat ulang, pasang Blender 4.5 LTS dan pastikan perintah `blender` tersedia. Jalankan di proses baru karena skrip memulai ulang scene kosong.

```sh
blender --background --python blender/generate_assets.py
```

Contoh PowerShell jika memakai Blender portabel dari sesi pembuatan proyek dan folder sementara masih tersedia.

```powershell
& "$env:TEMP/blender-4.5.3-windows-x64/blender.exe" --background --python-exit-code 1 --python blender/generate_assets.py
```

3. Pastikan `public/models/pulau.glb` dihasilkan dan log menampilkan DracoEncoder. Berkas glTF 2.0 ini berisi model yang masing-masing punya origin di dasar dan skala satu meter per unit. Semua model disimpan di pusat koordinat agar dapat dikloning berdasarkan nama. Saat mengimpor koleksi langsung ke Blender, sembunyikan model lain untuk melihat satu objek. Three.js mengatur tata letak, kamera ortografis, cahaya dan bayangan saat game berjalan.

## Menjalankan dan menguji

```sh
npm ci
npm run dev -- --port 5186 --strictPort
```

Buka [game di komputer lokal](http://localhost:5186/). Jika server sudah berjalan, cukup buka tautan. Pada jaringan lokal tepercaya, jalankan `npm run dev -- --host` dan buka alamat Network yang ditampilkan Vite dari tablet. Gunakan browser dengan WebGL 2 aktif.

| Jenjang | Level | Latihan |
| --- | --- | --- |
| TK B | Kenal Huruf | Cocokkan A, I, U, E, O dengan suara dan model |
| TK B | Suku Kata | Lengkapi bo-la, bu-ku, to-pi, ba-ta, me-ja |
| SD 1 | Susun Kata | Susun apel, bola, buku, topi, rumah dari kiri |
| SD 1 | Isi Kalimat | Pilih kata berdasarkan adegan Uwi dan benda |

Pada HP tegak, kamera mendekat agar karakter dan balok terlihat lebih besar. Pilihan kata terbagi dua baris pada layar sempit. Putar perangkat untuk mengubah tata letak tanpa mengulang soal.

Ketuk balok atau gunakan tombol angka 1–5 sesuai posisi awal. Panah kiri atau Escape kembali ke menu sebelumnya. Ikon pengeras suara di samping soal mengulang instruksi. Tombol kanan atas mengaktifkan dan mematikan audio. Narasi menggunakan 246 klip MP3 sintetis bahasa Indonesia yang dibuat dengan Google Translate TTS. Teksnya ada di src/narasi.json, src/cerita.json, src/pelangi.json, src/lentera.json, src/mutiara.json, src/mekar.json, src/awan.json dan src/voice26.json. Jika mengubah teks, ganti juga MP3 dengan nama yang sesuai di public/audio. Game mengambil audio dari situs ini tanpa mengirim teks ke layanan suara eksternal. Jika MP3 gagal diputar, game mencoba suara Indonesia dari Web Speech API. Efek nada memakai Web Audio. Mikrofon hanya dipakai untuk latihan lisan atas pilihan keluarga.

Untuk uji otomatis, pasang Google Chrome di komputer pengembang dan jalankan `npm test` di terminal kedua. Playwright memainkan 20 soal di empat ukuran layar, mengecek jawaban salah dan benar, progres serta navigasi. Jalankan `npm run test:adventure` untuk mencoba kedua jenjang, pilihan jalur, peta, bantuan, perubahan orientasi, simpanan lokal dan koleksi. Jalankan `npm run test:pelangi` untuk simulasi sentuh dan rotasi di Pulau Pelangi, penetasan, pembelian, perubahan tata letak, pemuatan ulang serta perolehan koin desa. Gambar tes tersimpan di `test-results/`. Dengarkan suara dan coba sentuhan pada tablet asli sebelum digunakan di kelas.

Untuk menguji versi produksi, jalankan perintah berikut.

```sh
npm run build
npm run preview -- --port 5193 --strictPort
```

Di PowerShell lain, jalankan `$env:GAME_URL='http://localhost:5193'` lalu `npm test`. Vite membuat URL relatif agar berfungsi di subfolder Pages. Sajikan folder dist melalui HTTP.

## Arsitektur dan pengembangan

- `src/archipelago.js` memuat adegan Pulau Pelangi, perjalanan laut, rumah, ikan dan mobil. Renderer serta model GLB dipakai bersama dengan mode lama.
- `src/pelangi.js` mengatur navigasi, mini game dan hadiah. `src/stick.js` mengelola kontrol sentuh dan keyboard. `src/koleksi.js` mengatur dompet, transaksi dan penempatan dekorasi.

- `src/episode.js` memuat data misi dan simpanan lokal berversi. Setiap tantangan memuat petunjuk, urutan jawaban yang dipisahkan spasi, lalu pilihan ketukan.
- `src/village.js` membangun dunia Three.js, kamera yang mengikuti Uwi, animasi anggota tubuh serta interaksi objek. Pepohonan dan dekorasi dikelompokkan per bagian desa untuk mengurangi pekerjaan GPU.
- `src/adventure.js` mengelola peta, percakapan, tahapan misi, bantuan, hadiah dan lemari topi.

- `src/main.js` menyimpan urutan materi, mengacak pilihan dan mengelola sesi. Setiap jawaban benar mengisi slot kosong pertama. Huruf yang sama pada BUKU tetap memiliki indeks masing-masing.
- `src/stage.js` memuat koleksi GLB dengan DRACOLoader, mendeteksi ketukan melalui raycasting dan membatasi pergerakan kamera. Rasio piksel dibatasi untuk mengurangi beban GPU.
- `index.html` dan `src/style.css` menyediakan latar, navigasi, tombol suara dan indikator bintang. Font disertakan melalui paket npm.
- Untuk materi baru, selaraskan nama benda dan daftar labels di skrip Blender dengan soal di main.js dan jawaban di tests/play.mjs. Buat ulang GLB lalu jalankan pengujian.

## GitHub dan Pages

1. Buat repositori GitHub kosong bernama `pulau-uwais-3d`. Gunakan folder proyek ini sebagai akar repositori agar GitHub menemukan workflow. Jika berada di dalam repositori game lain, ekstrak ZIP proyek ke lokasi terpisah.
2. Pasang Git LFS, buka terminal pada akar proyek dan ganti NAMA_AKUN berikut dengan akun GitHub. Jalankan sampai pemeriksaan LFS.

```sh
git init -b main
git lfs install --local
git add .
git status --short
git lfs ls-files
```

3. Pastikan pulau.glb muncul di daftar LFS dan node_modules serta dist tidak masuk commit. Simpan versi pertama dan sambungkan remote.

```sh
git commit -m "Tambahkan Pulau Uwais 3D"
git remote add origin https://github.com/NAMA_AKUN/pulau-uwais-3d.git
```

4. Pilih **Settings → Pages → Build and deployment → Source → GitHub Actions**. Jalankan `git push -u origin main`. Jika pengaturan Pages baru tersedia setelah push pertama, aktifkan lalu jalankan ulang workflow lewat tab Actions.
5. Periksa tab **Actions → Pulau Uwais 3D**. Setiap push ke main mengambil berkas LFS, menjalankan npm ci dan build, mengecek header GLB dan memublikasikan dist. Gunakan tautan environment github-pages untuk menguji hasil. Blender tidak dibutuhkan pada runner. Pantau penggunaan penyimpanan LFS jika aset sering diganti.
