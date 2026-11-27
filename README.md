# battanasoting-video

Workflow end-to-end **Faceless AI & Code Motion Video Studio** berbasis **Remotion** + **VoiceStudio lokal** + **skill `battanacandadu`** (reverse-engineering video referensi per frame via [`JuneYaooo/rea-video`](https://github.com/JuneYaooo/rea-video)).

---

## Kenapa `battanasoting-video` Dibuat?

Banyak developer ingin membuat video vertikal (`1080×1920`) TikTok / Reels / Threads yang rapi tanpa kamera & tanpa terlihat seperti template AI generik. `battanasoting-video` menyatukan 6 tahap produksi dalam 1 repositori:

```text
[1. Video Referensi] ─► [2. Bedah (`battanacandadu`)] ─► [3. Scripting & Fonetik]
                                                                    │
[6. QA & Dual Export] ◄─ [5. Remotion Motion v4/v5] ◄─ [4. VoiceStudio / SFX / Aset]
```

1. **Bedah Video Referensi (`skills/battanacandadu/`):** Menggunakan upstream [`rea-video`](https://github.com/JuneYaooo/rea-video) untuk memotong video referensi per *shot*, memisahkan stem suara (VO/Musik/SFX), mencatat cut `@frame`, dan otomatis menyarikan pola animasi terbaik ke skill produksi kita.
2. **Design & Motion Director (`skills/motion-director/`):** Panduan ketat tipografi 2 baris, zona aman UI TikTok/Reels, *Problem-First Live Simulation*, dan standar Motion v4–v5.
3. **Voiceover Natural (`skills/voicestudio-indonesian-vo/`):** Glosarium ejaan fonetik Bahasa Indonesia agar TTS lokal (VoiceStudio MPS / OmniVoice) terdengar seperti *tech creator* manusia + generator manifest durasi `ffprobe`.
4. **Remotion Motion Starter Kit (`remotion-starter/`):** Komponen animasi deterministik siap pakai (`kit.tsx`, `interactiveKit.tsx`, `proKit.tsx`, `motionV4.tsx`, `motionV5.tsx`) lengkap dengan micro-SFX & pipeline **Dual Export** (*Clean* untuk TikTok & *With BGM* untuk Threads/LinkedIn/FB Reels).

---

## Cepat Mulai (Quickstart)

### 1. Setup Environment
Butuh Node.js ≥ 20, Python ≥ 3.10, dan `ffmpeg`:

```bash
git clone https://github.com/azwannor/battanasoting_video.git
cd battanasoting_video
bash scripts/setup.sh
```

Script di atas otomatis menyiapkan `ffmpeg`, engine [`rea-video`](https://github.com/JuneYaooo/rea-video) terisolasi, dependensi `remotion-starter/`, serta mensintesis track BGM lo-fi bebas copyright.

### 2. Pasang Skills ke AI Coding Agent (Antigravity / Claude Code / Codex)
Salin isi folder `skills/` ke direktori skill proyek atau home agent kamu:

```bash
mkdir -p ~/.agents/skills
cp -R skills/* ~/.agents/skills/
```

*(Opsional: jika ingin memasang skill upstream `rea-video` secara penuh, jalankan `npx skills add https://github.com/JuneYaooo/rea-video --skill rea-video`; untuk skill resmi Remotion, jalankan `npx skills add remotion-dev/skills`.)*

### 3. Preview & Render Video Starter di Remotion

```bash
cd remotion-starter
npm run dev                 # buka Remotion Studio di browser
npm run verify-stills       # verifikasi TypeScript + still keyframes sebelum render penuh
npx remotion render DemoExplainer out/demo-clean.mp4 --crf=16
npx remotion render DemoExplainerBgm out/demo-bgm.mp4 --crf=16
```

### 4. Generate Voiceover Lokal (Opsional, VoiceStudio)
Nyalakan aplikasi **VoiceStudio** di `http://localhost:3900`, lalu jalankan:

```bash
VOICESTUDIO_PROFILE_ID=<id-profil-anda> node scripts/generate-vo.mjs
```

Durasi `.wav` otomatis diukur dan disimpan ke `remotion-starter/src/vo-manifest.json`.

### 5. Bedah Video Referensi (`battanacandadu`)
```bash
rea-video --lang en decompose path/to/reference.mp4 -o /tmp/rea-ref
```
Jika menggunakan coding agent yang sudah terpasang skill `battanacandadu`, cukup lampirkan `.mp4` referensi dan ketik **`battanacandadu`**.

---

## Struktur Repositori

```text
battanasoting-video/
├── README.md
├── LICENSE                        # MIT License untuk kit, komponen Motion & skill original
├── NOTICE                         # Atribusi upstream JuneYaooo/rea-video (Apache-2.0)
├── scripts/
│   ├── setup.sh                   # Installer ffmpeg + rea-video + npm install
│   ├── generate-vo.mjs            # Generator VO VoiceStudio + ffprobe manifest
│   ├── generate-lofi-bgm.py       # Synthesizer BGM lo-fi 92 BPM bebas copyright
│   └── verify-stills.mjs          # Cek TypeScript & still keyframes Remotion
├── skills/
│   ├── battanacandadu/            # Skill bedah video -> audit visual -> upgrade skill motion
│   ├── motion-director/           # Playbook Motion v1–v5, TikTok safe zones, & QA checklist
│   └── voicestudio-indonesian-vo/ # Tuning fonetik Bahasa Indonesia & Dual Clean/BGM audio
└── remotion-starter/              # Proyek Remotion 4 siap pakai + 6 micro-SFX WAV
```

---

## Kredit & Lisensi
- **Kode original `battanasoting-video` (komponen Remotion `motionV4`/`motionV5`, starter kit, skrip, dan skill workflow):** Lisensi **MIT** ([LICENSE](LICENSE)).
- **Engine Analisis Video (`JuneYaooo/rea-video`):** Lisensi **Apache-2.0** oleh JuneYaooo ([NOTICE](NOTICE)). Repo ini tidak melakukan *white-labeling* atas kode upstream; `rea-video` diinstal dan dipakai sebagai dependensi resmi.
