// Render App ke HTML statis setelah `vite build`, supaya konten langsung tampil
// tanpa menunggu JavaScript (LCP lebih cepat, crawler & preview link bisa baca).
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const ssrDir = new URL('../dist-ssr/', import.meta.url)
const { render, renderV2, WA_NUMBER } = await import(new URL('entry-server.js', ssrDir))

// Preload font yang dipakai di layar pertama (judul hero, sub-judul, tombol).
const assets = await readdir(new URL('assets/', dist))
const preloads = ['parkinsans-latin-800-normal', 'plus-jakarta-sans-latin-400-normal', 'plus-jakarta-sans-latin-600-normal']
  .map((prefix) => assets.find((f) => f.startsWith(prefix) && f.endsWith('.woff2')))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ')

// Landing utama (/) dan Landing v2 (/v2/).
for (const [file, renderPage] of [
  ['index.html', render],
  ['v2/index.html', renderV2],
]) {
  const url = new URL(file, dist)
  let html = await readFile(url, 'utf8')
  if (!html.includes('<!--app-->')) throw new Error(`Placeholder <!--app--> tidak ditemukan di dist/${file}`)
  html = html.replace('</title>', `</title>\n    ${preloads}`).replace('<!--app-->', renderPage())
  await writeFile(url, html)
  console.log(`prerender: dist/${file} (${(html.length / 1024).toFixed(1)} KB)`)
}
await rm(ssrDir, { recursive: true, force: true })

if (!/^62\d{8,13}$/.test(WA_NUMBER)) {
  console.warn(`\n⚠️  WA_NUMBER di src/config.ts masih "${WA_NUMBER}". Semua tombol WhatsApp belum bisa dipakai.\n`)
}

// Alamat pendek /coba dan /kartu (public/_redirects): ingatkan selama link tujuannya masih placeholder.
const redirects = await readFile(new URL('_redirects', dist), 'utf8')
for (const [, path, to] of redirects.matchAll(/^(\/(?:coba|kartu))\s+(\S+)\s+302\s*$/gm)) {
  if (!/^https:\/\/app\.studioharel\.id\/#\/coba\?kode=[A-Za-z0-9_-]+$/.test(to) || to.includes('GANTI-')) {
    console.warn(`\n⚠️  ${path} di public/_redirects masih menuju "${to}". Tempel link dari halaman Pengelola.\n`)
  }
}
