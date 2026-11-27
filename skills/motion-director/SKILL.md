---
name: motion-director
description: Playbook for building aesthetic 1080x1920 vertical motion videos with Remotion (Light Mode & Dark Mode), combining problem-first simulations, crisp UI Retina captures, Motion v4/v5 primitives, dense micro-SFX, and TikTok/Reels safe layouts.
---

# Motion Director Playbook (Remotion 1080×1920)

Playbook standar di dalam **`battanasoting-video`** untuk membangun video pendek vertikal (`1080×1920`, `30 fps`) yang terasa seperti produk nyata — bukan rekaman layar pecah dan bukan template statis.

---

## 0. Hard Rules

1. **Zero Stretched Screen Recordings:** Gunakan screenshot UI Retina (`deviceScaleFactor: 2/3`) via Playwright atau komponen React native di Remotion. Pertahankan rasio asli (jangan `objectFit: "cover"` pada mockup app yang memotong UI penting).
2. **Problem-First Live Simulation (Scene 1):** Selalu buka Scene 1 dengan simulasi visual masalah/bug terjadi secara nyata sebelum solusi muncul (`DepthStage` `dangerTint`, `GlassCardV4` `shakeAt`, `ShockwaveRing`, + SFX dampak).
3. **Strict 2-Line Headlines:** Tulis setiap baris `TitleBlock` pendek (`<= ~16` karakter pada font display ~88px). Jangan biarkan headline terbungkus ke baris ke-3 dan menabrak kartu konten di `top: 485`.
4. **TikTok / Reels Safe Margins:**
   - Top title zone: `y = 170..450`
   - Main stage: `y = 485..1380`
   - Hindari menaruh teks penting di kolom tombol kanan `x > 960` dan di area `350px` terbawah (`y > 1570`, tertutup caption/UI platform).
   - Anchor `SceneDockV4` di `top: 1410` atau `WordHighlightCaption` di `top: 1495` agar area bawah tidak pernah tampak kosong melompong.
5. **Deterministic Remotion Only:** Seluruh animasi harus berbasis `useCurrentFrame()`, `spring()`, `interpolate()`, dan `random(seed)`. Dilarang menggunakan `Math.random()` atau CSS transitions. Matikan ligatur (`fontVariantLigatures: "none"`) pada operator kode `===`, `=>`, `!=`.
6. **Mandatory Closing & Duration Target:** Akhiri setiap video dengan `<BrandEndCard />`. Jaga durasi:
   - **45–55 detik** untuk explainer cepat (*Motion v5 High-Retention*).
   - **70–88 detik** untuk deep engineering breakdown (*Motion v4*, tetap `< 90s` supaya muat IG/FB Reels & TikTok).

---

## 1. Motion Library (`remotion-starter/src/motion/`)

- **Base Kit (`kit.tsx`):** `LightStage`, `TitleBlock`, `Kicker`, `Headline`, `Phone`, `BrowserWindow`, `DetailCard`, `Tap`, `Chip`, `Whoosh`, `useEnter`
- **Interactive (`interactiveKit.tsx`):** `ScanViewfinder`, `HexOdometer`, `InteractiveCursor`, `CodeDiffSpotlight`
- **Pro Kit (`proKit.tsx`):** `CameraRig`, `FlowLink`, `TerminalLog`, `RollingDigits`, `HashScramble`, `StampBadge`, `Sfx`
- **Motion v4 (`motionV4.tsx`):** `DepthStage`, `GlassCardV4`, `ShockwaveRing`, `SceneDockV4`
- **Motion v5 (`motionV5.tsx`):** `WordHighlightCaption`, `NleTimelineTrack`, `TypewriterCopyBox`, `SideBySideSync`

---

## 2. Extracted Reference Patterns (Updated via `battanacandadu`)

- **Dense Micro-SFX Choreography (~0.5–0.75 hit/detik):** Taruh micro-SFX lembut (`whoosh`, `switch`, `mouse-click`, `page-turn`, `ding` di volume `0.08–0.15`) tepat di momen pop badge, perpindahan step checklist, tombol `Copy → ✓ Tersalin`, dan keyword CTA.
- **Word-by-Word Highlight Caption (`WordHighlightCaption`):** Sorot kata yang sedang aktif diucapkan dengan warna aksen hangat/teal di atas latar dock bersih.
- **Timeline Playhead + Side-by-Side Sync:** Gunakan `NleTimelineTrack` dan `SideBySideSync` (`Asli` vs `Remake`) untuk pembuktian visual yang instan dipahami dalam hitungan detik.

---

## 3. Build & QA Checklist

1. `cd remotion-starter && npx tsc --noEmit` (wajib 0 error).
2. **Pre-Render Still Check:** Jalankan `node scripts/verify-stills.mjs <CompId> <f1,f2,...>` dan inspeksi gambar before/after secara visual untuk mengecek wrapping 3 baris, pill yang meluber (`whiteSpace: "nowrap"`), serta posisi kursor.
3. **Dual-Version Render:**
   - Clean (untuk TikTok + trending sound): `npx remotion render <CompId> out/<slug>-clean.mp4 --crf=16`
   - BGM (untuk Threads / LinkedIn / Reels): `npx remotion render <CompId>Bgm out/<slug>-bgm.mp4 --crf=16`
4. **Final Verification:** Jalankan `npx remotion ffprobe` (pastikan `1080×1920`, `30/1`, `h264 + aac`, `< 90s`).
