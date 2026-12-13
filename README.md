# HitungCuan — landing page

Landing page `hitungcuan.studioharel.id`. React + Vite + TypeScript + Tailwind CSS v4, statis (tanpa backend/database),
di-prerender jadi HTML. Satu aksi: chat WhatsApp. Tidak ada form dan tidak ada cookie; statistik kunjungan lewat Umami.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/ (sudah di-prerender jadi HTML statis)
npm run preview  # cek hasil build
```

## Arah desain

`DESIGN.md` (token, tipografi, aturan ember, gerak, suara, aksesibilitas, dial) adalah sumber arah desain landing ini. Isinya
mengikuti `DESIGN.md` aplikasi (`shopee-profit-calc`). Bagian dial masih **inferensi** dan menunggu konfirmasi pemilik.
Kalau token di `src/index.css` berubah, ubah juga frontmatter `DESIGN.md` (nilainya harus sama).

## Susunan halaman

Bar atas → Hero (kartu contoh) → Masalah → **Simulator iklan** → Hasil yang kamu dapat → Tentang (siapa pembuatnya dan
kenapa angkanya bisa dipercaya) → Cara kerja (4 langkah, jalur menu Seller Centre di "Di mana dapatnya?") → Harga → FAQ →
CTA penutup → Footer.
Di HP ada bar CTA bawah yang muncul setelah hero. Komponen ada di `src/components/`.

## Landing 3 (branch `landing-3`)

Alternatif desain "Saring": halaman sebagai lembar kerja. Kode di `src/landing3/` (isi yang sering diganti di
`src/landing3/content.ts`), arah dan alasannya di `DESIGN.md` bagian "Landing 3". Berbeda dari landing 1 di atas: gerak
memakai GSAP + Lenis (dimuat setelah hidrasi), tidak ada simulator, harga, atau bar CTA bawah. Komponen landing 1 di
`src/components/` tetap ada tetapi tidak diimpor.

## Simulator

`src/lib/adsMath.ts` memakai rumus yang sama dengan aplikasi (`src/lib/adsMath.ts` di repo aplikasi). Jangan diubah di
sini saja: ubah dua-duanya. Persen admin 8,25% hanya **contoh**; potongan lain tetap (XTRA 4%, proses Rp1.250,
target untung 5%). Angka bawaan sudah dicek: 30.000/45.000/ROAS 6 → untung tipis Rp738, balik modal 5,46, target 7,52;
ROAS 5 → Takedown rugi Rp762; harga 59.000 → Aman, 2,87 dan 3,36.

## Animasi

Hanya `transform` dan `opacity`, tidak ada loop, tanpa dependensi animasi (CSS + `IntersectionObserver` +
`requestAnimationFrame`, lihat `src/index.css` dan `src/lib/hooks.ts`).

- Konten disembunyikan untuk animasi **hanya** kalau JavaScript jalan (`<html class="js">` di-set di `<head>`).
  Tanpa JS dan dengan `prefers-reduced-motion`, semua teks dan angka langsung tampil.
  Kalau JS aktif tetapi bundle belum berjalan setelah 4 detik (gagal muat atau jaringan lambat), skrip di `<head>`
  mencabut kelas `js` supaya semua konten tampil; `src/main.tsx` memasang `data-hc` di `<html>` begitu bundle berjalan.
- Gerak harus menandai sesuatu (jawaban datang, status berubah). Muncul saat digulir (`data-reveal`) hanya dipakai di dua blok:
  nota hasil yang "tercetak" baris demi baris dan stiker iklan yang "tersetempel". Blok teks tidak ikut bergerak.
- Tidak ada confetti dan judul tidak dianimasikan per kata (dibuang karena terbaca sebagai pola templat).
- Semua angka demo berlabel **Contoh**. Jangan tulis angka hasil, testimonial, atau klaim yang tidak ada datanya.

## Ganti nomor WhatsApp, harga, janji balasan

Semua di `src/config.ts` (`WA_NUMBER`, `PRICE_MONTHLY`, `PRICE_YEARLY`, `TRIAL_DAYS`, `REPLY_PROMISE`).
Selama nomornya masih placeholder, `npm run build` menampilkan peringatan.

## Kode sumber (`?src=`) dan pelacakan

**Landing v2** (`/v2/`, kode di `src/v2/`, entry `v2/index.html`) adalah halaman alternatif untuk diuji melawan landing
utama. Ikut di-prerender oleh `scripts/prerender.mjs`, diberi `noindex`, dan kodenya `HC-V2` (lihat DESIGN.md, bagian
"Landing v2").

Pesan WhatsApp ditutup dengan `Kode: HC-{SRC}`. `{SRC}` diambil dari `?src=` (huruf besar, A–Z, 0–9, `_`, `-`, maks.
24 karakter). Tanpa parameter → `HC-WEB`. Contoh: `https://hitungcuan.studioharel.id/?src=tt01` → `Kode: HC-TT01`.

Statistik memakai **Umami Cloud** (skrip di akhir `<body>` di `index.html`, tanpa cookie). `data-domains` membatasi
pencatatan ke `hitungcuan.studioharel.id`, jadi `npm run dev`, `npm run preview`, dan URL preview Cloudflare tidak ikut
terhitung. Skripnya dimuat setelah bundle; `src/lib/track.ts` menahan peristiwa sampai skrip siap. Kalau mengganti atau
menambah analitik, perbarui `/privasi/` dulu.

Peristiwa (semua juga dikirim sebagai `CustomEvent('hc:track')`):

| Peristiwa | Kapan | Properti |
|---|---|---|
| `kunjungan` | sekali per pemuatan halaman | `sumber` |
| `cta_click` | klik WhatsApp **pertama** per pemuatan halaman | `lokasi` (`bar_atas`, `menu` (landing 3), `hero`, `simulator`, `harga`, `faq`, `penutup`, `bar_bawah`, `footer`), `sumber` |
| `salin_nomor` | tombol "Salin nomor admin" (hanya muncul di browser bawaan TikTok, Threads, dsb.) | `lokasi`, `sumber` |
| `simulator_used` | pertama kali simulator diubah | `sumber` |
| `scroll_depth` | 25/50/75/100% | `persen` |

`sumber` = kode `?src=` dalam huruf besar (sama dengan `Kode: HC-...` di pesan WhatsApp), atau `WEB` tanpa parameter.
Di Landing v2 (`/v2/`) kode halamannya ditaruh di depan: `V2` tanpa parameter, `V2-TT01` untuk `/v2/?src=tt01`.

**CTR per sumber = jumlah `cta_click` ÷ jumlah `kunjungan`**, dengan `sumber` yang sama. Di dashboard Umami, buka
peristiwa `kunjungan` dan `cta_click` lalu lihat rincian properti `sumber`. Karena `cta_click` hanya dihitung sekali per
pemuatan halaman, angka ini setara "pengunjung yang menekan tombol WhatsApp ÷ pengunjung". Klik bukan chat: chat yang
benar-benar masuk dihitung dari `Kode: HC-...` di pesan WhatsApp.

Kuota: Umami menghitung setiap peristiwa dan setiap properti sebagai satu event. Satu kunjungan memakai kira-kira 3
sampai 16 event (tampilan halaman, `kunjungan`, gulir, klik).

**Tautan per platform:** pakai kode berbeda per platform atau per video, misalnya `/?src=tt01` (TikTok) dan `/?src=th01`
(Threads). Browser bawaan TikTok dan Threads sering tidak mengirim halaman asal, jadi tanpa kode kunjungan tercatat
sebagai langsung. Untuk video tentang simulator: `/?src=tt02#simulator`.

## Alamat pendek /coba dan /kartu

`hitungcuan.studioharel.id/coba` (bio TikTok) dan `hitungcuan.studioharel.id/kartu` (QR di kartu paket) meneruskan
pengunjung ke link uji coba aplikasi (`https://app.studioharel.id/#/coba?kode=...`). Alamat pendeknya sudah dicetak dan
**tidak boleh berubah**; yang berganti tiap ±30 hari (atau setelah 50 orang daftar) hanya link tujuannya.

Kedua link tujuan ada di satu tempat: **`public/_redirects`**, baris `/coba` dan `/kartu`.

**Cara mengganti (1 langkah):** buka `public/_redirects`, ganti link di baris `/coba` (dengan link "Bio TikTok" dari halaman
Pengelola) atau di baris `/kartu` (dengan link "Kartu Harel"), lalu commit ke main. Cloudflare deploy ulang otomatis dan
alamat pendek langsung menuju link baru. Baris `/coba/` dan `/kartu/` di bawahnya tidak perlu diubah.

- Redirect-nya 302 (sementara), bukan 301: 301 disimpan browser, sehingga orang yang pernah membuka alamat itu akan terus
  dikirim ke link lama.
- Bagian `#/coba?kode=...` ikut sampai tujuan. Kalau TikTok menambah parameter (misalnya `/coba?ttclid=...`), parameter itu
  ditaruh sebelum `#`, jadi `kode` tidak terganggu.
- Tidak ada halaman HTML di `/coba` atau `/kartu` (Cloudflare langsung menjawab 302), jadi tidak ada yang bisa diindeks,
  dan kunjungan ke dua alamat ini tidak tercatat di Umami.
- Selama link masih placeholder (`kode=GANTI-...`), `npm run build` menampilkan peringatan.

## Halaman Syarat Layanan dan Kebijakan Privasi

`public/syarat/index.html` dan `public/privasi/index.html` adalah halaman statis tanpa JavaScript (disalin apa adanya ke
`dist/`), dilayani di `/syarat/` dan `/privasi/`. Harga sengaja tidak ditulis di sana; ubah aturan dan tanggal
"Terakhir diperbarui" di file itu kalau kebijakannya berubah.

Isi `/privasi/` dicocokkan dengan kode aplikasi (repo `shopee-profit-calc`) dan landing ini. Perbarui kalau salah satu
berubah, terutama: memasang analitik atau cookie di landing, mengganti penyedia database, mengubah kolom yang disimpan
aplikasi, atau dua seller berbagi satu database (saat ini tiap seller memakai database sendiri).

## Ikon, favicon, dan logo

Berkas sumber dari pemilik ada di `assets/` (logo, ikon, favicon, dan `head-snippet.html`). Yang dilayani situs disalin ke
`public/`: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
`site.webmanifest`, dan `public/logo/` (dipakai header dan footer). Tag `<head>` di `index.html` mengikuti
`assets/head-snippet.html`.

**Mengunggah atau mengganti berkas di `assets/` tidak mengubah situs.** Hanya isi `public/` yang ikut ke `dist/` dan
di-deploy; `assets/` cuma arsip sumber. Setelah mengganti berkas di `assets/`, salin ulang ke `public/`:
`assets/favicon/favicon.ico` dan `favicon.svg` ke `public/`; `assets/icons/apple-touch-icon.png`, `icon-192.png`,
`icon-512.png`, `icon-maskable-512.png`, dan `site.webmanifest` ke `public/`; `assets/logo/logo-horizontal.svg` dan
`logo-horizontal-on-dark.svg` ke `public/logo/`. Kalau proporsi logo berubah (viewBox), sesuaikan juga atribut `width` dan
`height` pada `<img>` logo di `Bars.tsx`, `Footer.tsx`, dan header `public/syarat/` serta `public/privasi/`.

Jangan menaruh berkas tanpa hash di `public/assets/`: `public/_headers` menyimpan semuanya di bawah `/assets/` selama
satu tahun.

## Gambar share / Open Graph

`public/og.png` (1200×630). Versi sekarang (Okt 2026) memakai judul hero "Tokomu sebenarnya cuan atau boncos?" dan
tombol "Coba gratis 30 hari", dirender dari HTML dengan font dan logo yang sama dengan halaman. Kalau judul hero berubah,
ganti gambar ini juga. WhatsApp, Threads, dan Facebook menyimpan gambar share berdasarkan URL lengkapnya, jadi setiap kali
`og.png` diganti, naikkan `?v=` di `og:image` (`index.html`). Tautan yang sudah pernah dibagikan bisa tetap menampilkan
gambar lama sampai cache mereka habis.

## Deploy ke Cloudflare

Repo ini punya `wrangler.jsonc` (aset statis dari `dist/`), jadi cocok untuk dua alur:

**Workers Builds (Create → Workers → Import a repository)**:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: kosongkan.

**Pages (Create → Pages → Connect to Git):** build command `npm run build`, output directory `dist`.

Jangan hapus `wrangler.jsonc`: tanpanya, `wrangler deploy` menjalankan autoconfig yang menyisipkan
`@cloudflare/vite-plugin` ke `vite.config.ts` dan merusak langkah prerender. Versi Node dibaca dari `.node-version` (22).
Setiap push ke branch produksi otomatis deploy ulang. `public/_headers` mengatur cache aset ber-hash selama 1 tahun.
Blok `"previews": {}` di dalamnya juga jangan dihapus: Workers Builds menjalankan `npx wrangler preview` untuk branch selain
main (termasuk branch pull request), dan tanpa blok itu build gagal dengan galat "Your Wrangler configuration is missing a
`previews` block". Blok boleh kosong. Jangan menambah `not_found_handling`: `/syarat/` dan `/privasi/` adalah halaman statis
sungguhan dan 404 harus tetap 404.

## Pasang custom domain `hitungcuan.studioharel.id`

1. Di project Cloudflare (Workers & Pages) → **Settings → Domains & Routes** (di Pages: **Custom domains**) → **Set up a custom domain** → isi `hitungcuan.studioharel.id`.
2. Kalau DNS `studioharel.id` sudah dikelola Cloudflare: klik **Activate domain**, record CNAME dibuat otomatis.
3. Kalau DNS di penyedia lain: tambahkan record
   `CNAME  hitungcuan  →  <nama-project>.pages.dev`
   di penyedia DNS-mu, lalu tunggu status di Cloudflare jadi **Active** (SSL otomatis).

URL kanonik dan Open Graph (`index.html`) sudah menunjuk ke `https://hitungcuan.studioharel.id/`.
