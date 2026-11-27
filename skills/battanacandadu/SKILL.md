---
name: battanacandadu
description: Reverse-engineers any reference video (.mp4) shot by shot using rea-video + multimodal frame/audio inspection, delivers a verified breakdown, and automatically extracts winning editing/motion/audio craft techniques to upgrade the motion-director skill and Remotion motion primitives. Use whenever the user says "battanacandadu" or asks to dissect a reference video.
---

# `battanacandadu` — Video Reverse-Engineering & Motion Self-Upgrade Skill

Workflow resmi untuk membedah video referensi apa pun per *shot*, lalu menyerap pola terbaiknya untuk meng-upgrade kualitas produksi video Remotion di **`battanasoting-video`**.

> Prasyarat: `ffmpeg` + `rea-video[ocr]` (`JuneYaooo/rea-video` Apache-2.0) sudah terpasang (lihat `scripts/setup.sh`). Untuk panduan mendalam per kategori dari upstream, pasang juga `npx skills add https://github.com/JuneYaooo/rea-video --skill rea-video` bila diperlukan.

---

## 1. Langkah Wajib Saat Dipicu (`battanacandadu`)

### Step 1 — Decompose Otomatis dengan `rea-video`
1. Pastikan file `.mp4` valid (`ls -lh <path>`).
2. Jalankan dekomposisi ke folder temporary terisolasi:
   ```sh
   rea-video --lang en decompose "<input.mp4>" -o /tmp/rea-<slug>
   ```
3. Jalankan ringkasan & generator tugas review:
   ```sh
   rea-video summary /tmp/rea-<slug>/breakdown.json
   rea-video review /tmp/rea-<slug>
   ```

### Step 2 — Audit Multimodal Langsung
Jangan hanya mengulang angka statistik tool:
1. **Struktur & Pacing:** Baca `VIDEO.md`, `video/rhythm.md` (`@frame` cut), `video/sound.md` (BPM, SFX count & timings), `video/content.md`, `video/packaging.md`, dan `review_tasks.json`.
2. **Inspeksi Visual:** Periksa `storyboard.jpg`, `audio.png`, dan setiap `shots/shot_XXX.jpg` — terutama shot berlabel `low confidence` / `disputed` (`AI` vs `live_action` vs `code_render`). Untuk detail gerakan cepat, tarik zoom frames via `rea-video tiles`.
3. **Inspeksi Audio:** Dengarkan `stems/vocals.wav` dan `stems/music.wav` untuk memastikan sumber vokal & kepadatan SFX.

### Step 3 — Gabungkan Hasil Review (`apply-review`)
1. Lengkapi `/tmp/rea-<slug>/review_answers.json` sesuai bukti visual nyata (`label_probs`, `evidence`, `description`, `narrative`, `embedded_assets`, `cast`, `story`, `aspects`). Tandai `"perlu konfirmasi"` bila bukti belum konklusif.
2. Merge ke laporan:
   ```sh
   rea-video apply-review /tmp/rea-<slug> --by agent
   rea-video summary /tmp/rea-<slug>/breakdown.json
   ```

### Step 4 — Laporan Terstruktur (Bahasa User)
Sajikan: Kesimpulan 1 kalimat → Alur Narasi & Hook → Tabel Per Shot → Audio & Packaging → Materi Nyata yang Dipakai → 2–4 Pola Unggulan untuk Diadopsi → Path `report.html` & `VIDEO.md`.

---

## 2. Siklus Wajib: Ekstrak Ilmu → Upgrade `motion-director`

Setiap selesai membedah video bagus:
1. Catat pola editing/motion baru ke bagian **"Extracted Reference Patterns"** di `skills/motion-director/SKILL.md`.
2. Jika pola visualnya reusable, tambahkan komponen Remotion deterministiknya ke `remotion-starter/src/motion/` dan verifikasi dengan `npx tsc --noEmit`.
3. Hapus folder `/tmp/rea-*` setelah selesai agar disk tetap bersih.
