"""Diagnostics helper for the backend environment.

Run this with the backend virtualenv python to verify model/tokenizer and GPU.

Example:
  .venv\Scripts\python.exe check_env.py
"""
from pathlib import Path
import sys


def human_size(n: int) -> str:
    for unit in ['B','KB','MB','GB','TB']:
        if n < 1024:
            return f"{n:.1f}{unit}"
        n /= 1024
    return f"{n:.1f}PB"


def main() -> int:
    base = Path(__file__).resolve().parent
    filesfm = base / "filesfm"
    model = filesfm / "ft_ckpt.pt"
    vocab = filesfm / "vocab.json"
    merges = filesfm / "merges.txt"

    print(f"Backend folder: {base}")

    if model.exists():
        print("Model: OK", model.name, human_size(model.stat().st_size))
    else:
        print("Model: MISSING", model)

    if vocab.exists():
        print("Tokenizer vocab: OK", vocab.name, human_size(vocab.stat().st_size))
    else:
        print("Tokenizer vocab: MISSING", vocab)

    if merges.exists():
        print("Tokenizer merges: OK", merges.name, human_size(merges.stat().st_size))
    else:
        print("Tokenizer merges: MISSING", merges)

    try:
        import torch

        print("torch version:", getattr(torch, "__version__", "unknown"))
        try:
            cuda_ok = torch.cuda.is_available()
            print("cuda available:", cuda_ok)
            if cuda_ok:
                print("cuda device count:", torch.cuda.device_count())
                try:
                    print("device name:", torch.cuda.get_device_name(0))
                except Exception:
                    pass
        except Exception as e:
            print("cuda check error:", e)
    except Exception as e:
        print("torch not importable:", e)

    print('\nTo run the server:')
    print('  .venv\\Scripts\\Activate.ps1  # (PowerShell)')
    print("  node server.js")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
