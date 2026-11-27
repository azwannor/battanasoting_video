#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
echo "==> Setting up battanasoting-video from: $ROOT"

# 1. Check ffmpeg
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  echo "⚠ ffmpeg/ffprobe not found on PATH."
  if command -v brew >/dev/null 2>&1; then
    echo "-> Installing ffmpeg via Homebrew..."
    brew install ffmpeg
  else
    echo "Please install ffmpeg manually (macOS: brew install ffmpeg | Ubuntu: sudo apt install ffmpeg)."
    exit 1
  fi
fi

# 2. Install upstream rea-video[ocr] in an isolated venv (or via uv)
REA_VENV="$HOME/.local/share/rea-video/venv"
if ! command -v rea-video >/dev/null 2>&1; then
  if command -v uv >/dev/null 2>&1; then
    mkdir -p "$HOME/.local/share/rea-video" "$HOME/.local/bin"
    uv venv --python 3.13 "$REA_VENV"
    uv pip install --python "$REA_VENV/bin/python" "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video"
    ln -sf "$REA_VENV/bin/rea-video" "$HOME/.local/bin/rea-video"
    echo "✓ Installed rea-video to $REA_VENV (symlinked to ~/.local/bin/rea-video)"
  elif command -v pipx >/dev/null 2>&1; then
    pipx install "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video"
  else
    python3 -m venv "$REA_VENV"
    "$REA_VENV/bin/python" -m pip install "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video"
    mkdir -p "$HOME/.local/bin"
    ln -sf "$REA_VENV/bin/rea-video" "$HOME/.local/bin/rea-video"
  fi
fi

# 3. Install Remotion dependencies
echo "==> Installing remotion-starter npm dependencies..."
cd "$ROOT/remotion-starter"
npm install

# 4. Generate optional copyright-free lo-fi bed WAV if numpy is present
if python3 -c "import numpy" >/dev/null 2>&1; then
  python3 "$ROOT/scripts/generate-lofi-bgm.py" "$ROOT/remotion-starter/public/sfx/lofi-bed.wav"
fi

echo ""
echo "✓ Setup complete!"
echo "Next steps:"
echo "  1. Copy skills/ folders into your agent's .agents/skills/ or ~/.claude/skills/ directory."
echo "  2. Preview Demo: cd $ROOT/remotion-starter && npm run dev"
echo "  3. Dissect a reference video: rea-video --lang en decompose ref.mp4 -o /tmp/rea-ref"
