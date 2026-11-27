"""
Generate a royalty-free warm lo-fi Rhodes + soft sub-bass audio bed (~92 BPM, 45s loop)
for background mixing in BGM video exports.

Requires only Python 3 + numpy (stdlib wave).
Usage: python3 scripts/generate-lofi-bgm.py remotion-starter/public/sfx/lofi-bed.wav
"""
import sys
import wave
from pathlib import Path
import numpy as np


def synthesize_lofi(out_path: Path, duration_sec: float = 48.0, sr: int = 44100):
    n = int(sr * duration_sec)
    t = np.linspace(0.0, duration_sec, n, endpoint=False)

    # Smooth neo-soul 7th chord progression @ 92 BPM (bar = 2.6087s)
    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [293.66, 349.23, 440.00, 523.25],  # Dm7
        [246.94, 293.66, 392.00, 493.88],  # G6/9
    ]
    roots = [130.81, 110.00, 146.83, 98.00]
    bar_sec = 60.0 / 92.0 * 4.0

    signal = np.zeros(n, dtype=np.float64)
    for i, root in enumerate(roots):
        # repeat 4-bar cycle across duration
        cycle_len = bar_sec * len(roots)
        phase_in_cycle = np.mod(t, cycle_len)
        mask = (phase_in_cycle >= i * bar_sec) & (phase_in_cycle < (i + 1) * bar_sec)
        local_t = np.mod(phase_in_cycle - i * bar_sec, bar_sec)
        env = np.exp(-local_t * 1.15) * (1.0 - np.exp(-local_t * 35.0))

        chord_wave = sum(0.14 * np.sin(2 * np.pi * f * t) + 0.03 * np.sin(4 * np.pi * f * t) for f in chords[i])
        bass_wave = 0.22 * np.sin(2 * np.pi * (root / 2.0) * t)
        signal[mask] += (chord_wave[mask] + bass_wave[mask]) * env[mask]

    # Simple single-pole low-pass warmth (~2.8 kHz)
    alpha = 0.32
    filtered = np.empty_like(signal)
    prev = 0.0
    for idx in range(n):
        prev = prev + alpha * (signal[idx] - prev)
        filtered[idx] = prev

    peak = np.max(np.abs(filtered)) or 1.0
    pcm = np.int16(np.clip(filtered / peak * 0.72, -1.0, 1.0) * 32767)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"Synthesized {out_path} ({duration_sec}s @ {sr}Hz)")


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("remotion-starter/public/sfx/lofi-bed.wav")
    synthesize_lofi(target)
