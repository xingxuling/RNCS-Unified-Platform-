"""Build the portable RNCS World Factory on Windows."""

import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile


APP = Path(__file__).resolve().parents[1]
SOURCE_DIRS = (
    "designs", "characters", "examples", "factory", "gameplay", "motion", "quotient",
    "resonance", "server", "synthesis", "vendor", "web",
)


def build(output: Path, node_path: Path) -> None:
    if os.name != "nt":
        raise SystemExit("Build the desktop launcher on Windows.")
    node_path = node_path.resolve(strict=True)
    version = subprocess.check_output([str(node_path), "--version"], text=True).strip()
    if not version.startswith("v24."):
        raise SystemExit(f"Choose the Windows x64 Node.js 24 executable (found {version}).")
    compiler = (
        Path(os.environ["WINDIR"])
        / "Microsoft.NET/Framework64/v4.0.30319/csc.exe"
    )
    if not compiler.is_file():
        raise SystemExit("The .NET Framework C# compiler is required to build the launcher.")

    output = output.resolve()
    if output.exists():
        raise SystemExit(f"Choose a new output directory: {output}")
    if any(output.is_relative_to(APP / folder) for folder in SOURCE_DIRS):
        raise SystemExit("Choose an output directory outside the packaged source folders.")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".rncs-world-factory-", dir=output.parent) as temp:
        stage = Path(temp) / output.name
        stage.mkdir()
        for folder in SOURCE_DIRS:
            shutil.copytree(APP / folder, stage / folder, ignore=shutil.ignore_patterns("node_modules","__pycache__"))
        for name in ("README.md", "package.json"):
            shutil.copy2(APP / name, stage / name)

        runtime = stage / "runtime"
        runtime.mkdir()
        shutil.copy2(node_path, runtime / "node.exe")
        subprocess.run(
            [
                str(compiler), "/nologo", "/optimize+", "/target:winexe",
                "/platform:x64", "/codepage:65001", "/r:System.Windows.Forms.dll",
                "/r:System.Drawing.dll", "/r:System.Web.Extensions.dll",
                f"/out:{stage / 'RNCS-World-Factory.exe'}",
                str(APP / "desktop/WorldFactory.cs"),
            ],
            check=True,
        )
        stage.rename(output)
    print(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--node", type=Path, default=shutil.which("node.exe"))
    args = parser.parse_args()
    if not args.node:
        parser.error("Pass --node with the path to a Windows x64 Node.js 24 executable.")
    build(args.output, args.node)
