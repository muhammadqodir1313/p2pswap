"""Compatibility entry point for the isolated Stage 3.3 browser suite.

The old external BASE_URL flow is intentionally retired. This entry point
starts the demo emulators through npm; it never connects to a supplied server.
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

if os.environ.get("BASE_URL"):
    sys.exit("BASE_URL overrides are unsupported. Use npm run test:e2e with local emulators.")
npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
if not npm:
    sys.exit("npm is required. See e2e/README.md.")
sys.exit(subprocess.call([npm, "run", "test:e2e"], cwd=Path(__file__).resolve().parents[1]))
