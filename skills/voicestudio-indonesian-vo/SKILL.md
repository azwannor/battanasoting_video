---
name: voicestudio-indonesian-vo
description: Playbook for generating natural, non-robotic Indonesian tech-creator voiceovers locally using VoiceStudio (k2-fsa/OmniVoice on Apple Silicon MPS), including phonetic scripting rules, audio QA checks, and lo-fi BGM mixing for Remotion.
---

# Natural Indonesian Voiceover with VoiceStudio (Local MPS)

Panduan menghasilkan voiceover Bahasa Indonesia yang luwes, ritmis, dan tidak terdengar kaku menggunakan **VoiceStudio** lokal + template `scripts/generate-vo.mjs`.

---

## 1. Persiapan VoiceStudio Lokal

- **Local HTTP API:** `http://localhost:3900` (cek health via `curl -sS http://localhost:3900/health`).
- **Pilih / Buat Profil Suara:** Jalankan `curl -sS http://localhost:3900/profiles` untuk mengambil `profile_id` milikmu sendiri (hasil *Voice Clone* rekaman suaramu atau *Voice Design*), lalu jalankan generator lewat env `VOICESTUDIO_PROFILE_ID`.
- **Parameter rekomendasi (Preset F1):**
  - `language`: **`Indonesian`** *(selalu eksplisit, jangan `Auto` pada naskah campur ID/EN)*
  - `speed`: **`1.05`** (atau `1.06` untuk Motion v5 cepat)
  - `num_step`: **`48`**
  - `seed`: **`42`**

---

## 2. Aturan Naskah & Glosarium Fonetik

1. **Generate per scene** (jangan digabung 1 menit penuh) agar bebas napas panjang dan durasinya langsung sinkron per scene Remotion.
2. **Pakai bahasa lisan natural** (*"Biar nggak gampang nge-hang..."* alih-alih *"Agar sistem tidak mengalami kegagalan..."*).
3. **Hindari mengawali kalimat dengan `"Nah,"`** — sering menimbulkan helaan napas di awal klip.
4. **Glosarium Fonetik Istilah Teknis:**

| Teks Asli | Tulis di Naskah VO | Alasan |
|---|---|---|
| `QR` / `QRIS` | `kyu-ar` / `kuris` | Mencegah pelafalan `"kuar"` |
| `Tag 01 / 54` | `Teg nol-satu` / `teg lima-empat` | `Tag` sering terbaca `"tak"` |
| `SET` / `SET LOCAL` (SQL kapital) | `perintah set biasa` / `set lokal` | Huruf kapital `SET` terbaca `"es-et"` |
| `CRC16` / `TLV` | `si ar si enam-belas` / `T L V` | Mencegah kata terseret |
| `API` / `AI` | `A P I` / `A I` (spasi) | Lebih stabil di mode `Indonesian` |
| `Cobain` | `Coba langsung` | Sering terbaca `"Kobain"` |

---

## 3. Audio QA & Dual Export

- **Cek Audio Wajib:** Dengarkan setiap `.wav` hasil generate (`remotion-starter/public/vo/`) sebelum render penuh; kalau ada 1 segmen janggal, hapus hanya file `.wav` segmen itu lalu jalankan ulang.
- **Sync Frame:** Pakai `Math.ceil(durationSec * 30) + pad` + `TransitionSeries` `10–12f` fade + `voDelay` `4–7f`.
- **Clean vs BGM:** Export versi **Clean** (VO + micro-SFX) untuk TikTok agar bebas bentrok copyright/sound trending, dan **BGM** (`scripts/generate-lofi-bgm.py` di `~0.115` volume dengan fade-in/out) untuk Threads, LinkedIn, dan Reels.
