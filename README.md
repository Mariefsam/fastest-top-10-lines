# Fastest Top-10 Most Frequent Lines

[![make.fun · u-kin-fastest-top-10-most-frequent-lines-b60a8497](https://make.fun/badge/u-kin-fastest-top-10-most-frequent-lines-b60a8497.svg)](https://make.fun/bounty/u-kin-fastest-top-10-most-frequent-lines-b60a8497)
[![rank](https://make.fun/badge/u-kin-fastest-top-10-most-frequent-lines-b60a8497/Mariefsam/fastest-top-10-lines/rank.svg)](https://make.fun/bounty/u-kin-fastest-top-10-most-frequent-lines-b60a8497/leaderboard)
[![reward](https://make.fun/badge/u-kin-fastest-top-10-most-frequent-lines-b60a8497/Mariefsam/fastest-top-10-lines/reward.svg)](https://make.fun/bounty/u-kin-fastest-top-10-most-frequent-lines-b60a8497)

make.fun bounty `u-kin-fastest-top-10-most-frequent-lines-b60a8497`
($2 reward, 3 tempat: 1st $1,00 / 2nd $0,60 / 3rd $0,40 — per `competition.yaml`
kit; entry fee $0,20 sekali per akun. Tenggat 6 Des 2026 19:00 UTC /
**7 Des 2026 02:00 WIB**. Skor live, ranking oleh CPU time terkecil di antara
entry yang lulus semua hidden test.)

## Entry

`main.ts` — Node 22, standard library saja, tanpa dependensi.

Untuk tiap case: baca file tunggal di `/input` (`<id>.in`), tulis jawaban ke
`/output/<id>.out`: maks 10 baris `count line` (count dulu, tepat satu spasi,
lalu baris verbatim); count tertinggi dulu, count sama urut baris dalam
byte order (baris lebih pendek yang prefix datang dulu).

Aturan yang diikuti (dari `competition.yaml` / `RULES.txt` kit):
- Baris dipisah hanya pada byte LF; baris terakhir boleh tanpa LF; teks
  berakhir LF tidak punya baris kosong tambahan; teks kosong tidak punya baris.
- Baris kosong (nol byte) diabaikan dan tidak dihitung — tapi baris kosong di
  antara baris jawaban menggagalkan, jadi jawaban tidak pernah berisi baris kosong.
- Baris dibanding byte-for-byte, case-sensitive, whitespace signifikan, tanpa
  trimming; byte CR adalah bagian dari baris (`done` dan `done\r` dua baris beda).
- Jawaban valid UTF-8, tiap baris jawaban diakhiri LF.

## Metode

Baca seluruh file sebagai Buffer, jalan di posisi LF dengan `Buffer.indexOf`
(scan native, tanpa split string per baris yang mahal), decode tiap baris
sekali sebagai Latin-1 dan hitung di `Map<string, number>`. Latin-1 adalah
bijeksi byte-per-byte, jadi dua baris sama sebagai string iff sama sebagai
byte, dan `<` JS pada string Latin-1 **adalah** byte order (beda dengan urutan
UTF-16, yang menaruh emoji sebelum U+E000–U+FFFF). Jawaban ditulis kembali
lewat Latin-1, jadi byte output = byte input verbatim. Top-10 dijaga dengan
array insert 10 slot — seluruh set distinct tidak pernah di-sort. Tanpa jam,
tanpa acak, tanpa network: dua run atas input yang sama menulis byte identik.

## Cara jalan / tes

```sh
./build.sh   # jalan dari folder entry ini; exit 0 = semua lolos
```

`build.sh` menjalankan tiap contoh kit satu case per run (seperti grader),
cek determinisme (dua run byte-identik), lalu menilai dengan scorer kit.

## Hasil tes lokal (Node v22.23.4, versi yang di-pin grader)

- Kit examples (scorer kit): **100/100, passed=1, 4/4 case**
  (ex1-brief, ex2-brief, ex4-lines-and-ties, ex5-practice).
- `grade-local --driver process` (docker tidak tersedia di VM):
  **skor 100/100, passed=1, 4/4, L1 regrade reproduced byte for byte**,
  `result_sha256 0dda5dc57d8a6eee9109ccedd8a46c62bd8e5c0d4a2d50595c58a61a90765517`.
- Determinisme: dua run byte-identik (dicek `build.sh` per case + manual di
  stress t9/t10).
- Stress test (bentuk hidden test, diverifikasi lawan referensi Python
  independen — semua MATCH):
  | Bentuk | Ukuran | CPU | Cap hidden |
  |---|---|---|---|
  | ~98 rb baris, hampir semua distinct (tes 8) | 1,6 MB | ~272 ms | 3,13 dtk |
  | ~440 rb baris, ~21 rb distinct, 25% CR (tes 9) | 6,1 MB | ~378 ms | 2,97 dtk |
  | 700 baris panjang, prefix sama, maks 17 KB (tes 10) | 6,3 MB | ~192 ms | 1,15 dtk |
  | ex5-practice kit | 4,7 MB | ~199 ms wall (termasuk startup Node) | 2,53 dtk |
- Edge case 10/10 lolos lawan referensi Python: input kosong, hanya LF,
  baris CR saja, tanpa LF akhir, `__proto__`/`constructor`/`toString`,
  emoji vs U+FF5E (byte order, bukan UTF-16), é precomposed vs decomposed,
  spasi/tab di awal-akhir baris, prefix (`ab` vs `abc`), baris 70 KB.
- Varian `toString('latin1')` seluruh buffer + `split('\n')` diuji dan
  ditolak: lebih lambat di tes 9 (430 ms vs ~378 ms CPU).

## Batasan yang diketahui

- Waktu di atas diukur di VM ini; grader make.fun (gVisor, shared node) bisa
  lebih lambat dan menghitung startup Node ke dalam cap — margin ke cap
  hidden masih ~8x di tes terbesar.
- Hidden test tidak ada di kit; bentuknya hanya diketahui dari deskripsi
  RULES.txt (10 tes, total 15,2 MB). Stress di atas meniru bentuk itu, bukan
  datanya.

## Masih kurang untuk submit (Sam yang submit sendiri)

- Akun make.fun + wallet Solana Sam dan entry fee $0,20 (sekali per akun).
  **Catatan 4 Des 20:00 WIB: akun + wallet Sam sudah daftar dan konek ("dah").**
- Repo GitHub publik BARU (dibuat setelah bounty dibuka 3 Des 2026 11:12 UTC),
  satu commit berisi `main.ts` + `README.md` + `LICENSE` (+ `.makefun/owner.json`
  berisi wallet payout Sam bila login GitHub tidak ter-link), About repo:
  website = halaman bounty make.fun, topic = `makefun`.
- Bundle transkrip sesi agent yang membangun entry ini
  (`node cli/makefun.mjs bundle` dari kit) — `transcripts_required: true`.
- Submit via kit CLI paling lambat 1 jam sebelum tenggat (7 Des 01:00 WIB).
- Ukuran repo submit (4 file di bawah): **11.944 byte**, jauh di bawah cap 1 MiB.
  Folder kerja ini juga berisi `out/` + `scores/` hasil tes lokal — BUKAN isi repo.
