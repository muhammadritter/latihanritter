# Latihan TOEFL ITP — Ritter

Situs latihan soal TOEFL ITP (Structure, Written Expression, Listening, Reading, Kosakata & Idiom) yang di-hosting di Cloudflare Pages: **https://latihanritter.pages.dev**.

## Kenapa soalnya selalu berubah

1. **Bank soal** (`data/bank.json`) diambil secara acak, dan soal yang paling jarang kamu kerjakan didahulukan.
2. **Generator** (`js/generators.js`) membuat soal Structure dan kosakata baru di setiap sesi dari pola yang sudah diperiksa.
3. **Written Expression** memakai kalimat yang sama dengan letak kesalahan berbeda-beda.
4. **Urutan pilihan jawaban** selalu diacak.
5. Setiap kali `data/bank.json` diperbarui di GitHub, Cloudflare Pages otomatis men-deploy ulang dalam 1–2 menit.

## Struktur folder

```
index.html            halaman utama
css/style.css         tampilan
js/generators.js      generator soal otomatis
js/app.js             logika latihan, timer, skor, riwayat (disimpan di browser)
data/bank.json        bank soal
data/extra/           soal tambahan mingguan
_headers              aturan cache Cloudflare (bank soal tidak di-cache lama)
```

## Format soal di `data/bank.json`

- `structure`: `{ id, topic, prompt (dengan ____), options [benar, salah, salah, salah], answer: 0, explain }`
- `written`: `{ id, topic, text (4 bagian dalam [kurung siku], semuanya benar), errors: [{ p: indeks bagian 0–3, w: bentuk salah, why }] }`
- `listening`: `{ id, dialog: [{ s: "W"|"M", t }], question, options, answer: 0, explain }`
- `reading`: `{ id, title, paragraphs [...], questions: [{ id, prompt, options, answer: 0, explain }] }`
- `vocab`: `[kata, kelas, arti, "sinonim1, sinonim2", "KLASTER|KLASTER"]`
- `idioms`: `[ungkapan, arti, klaster]`

Opsi pertama selalu jawaban benar; aplikasi mengacak urutannya. Setelah menambah soal, ubah `meta.updated`.

## Soal tambahan mingguan

Soal baru ditambahkan sebagai file terpisah di `data/extra/` (misalnya `data/extra/2026-12-07.json`) dengan format yang sama seperti `bank.json` (boleh hanya sebagian bagian), lalu nama filenya dicatat di `data/extra/index.json`:

```json
{ "files": ["2026-12-07.json"] }
```

Aplikasi menggabungkan semua file itu dengan bank soal utama saat halaman dibuka; soal dengan id yang sudah ada diabaikan.

## Menjalankan di komputer

```
python3 -m http.server 8000
```
lalu buka http://localhost:8000.
