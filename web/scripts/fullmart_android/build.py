"""Package the compiled FullMart browser demo as an unsigned Android template."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdk", type=Path, default=os.environ.get("ANDROID_HOME"))
    parser.add_argument("--java-home", type=Path, default=os.environ.get("JAVA_HOME"))
    args = parser.parse_args()
    if not args.sdk or not args.java_home:
        parser.error("Set --sdk and --java-home to your Android SDK and JDK directories.")
    sdk = args.sdk.resolve()
    java_home = args.java_home.resolve()
    tools = sdk / "build-tools/36.0.0"
    android = sdk / "platforms/android-36/android.jar"
    source = Path(__file__).resolve().parent
    web = source.parents[1]
    output = web / "server/assets/fullmart-android.apk"
    env = {**os.environ, "JAVA_HOME": str(java_home)}

    def run(*parts, cwd=None):
        subprocess.run([str(part) for part in parts], env=env, cwd=cwd, check=True)

    with tempfile.TemporaryDirectory(prefix="fullmart-apk-") as directory:
        work = Path(directory)
        package_assets = work / "assets"
        app = package_assets / "fullmart-preview"
        shutil.copytree(web / "public/fullmart-preview", app)
        shutil.copyfile(source / "android-setup.js", app / "android-setup.js")
        index = app / "index.html"
        index.write_text(index.read_text().replace(
            '<script src="flutter_bootstrap.js" async></script>',
            '<div id="setup-status" role="status" style="position:fixed;inset:0;z-index:99999;display:grid;'
            'place-items:center;padding:24px;text-align:center;background:#fff;font:16px system-ui">Opening your FullMart demo…</div>\n'
            '  <script src="android-setup.js"></script>\n  <script src="flutter_bootstrap.js" async></script>',
        ))
        res = work / "res/drawable"
        res.mkdir(parents=True)
        shutil.copyfile(web / "public/img/logo-512.png", res / "fullmart.png")
        resources = work / "resources.zip"
        unsigned = work / "unsigned.apk"
        classes = work / "classes"
        classes.mkdir()
        run(tools / "aapt2", "compile", "--dir", res.parent, "-o", resources)
        run(tools / "aapt2", "link", "-o", unsigned, "-I", android, "--manifest",
            source / "AndroidManifest.xml", "-A", package_assets, resources)
        run(java_home / "bin/javac", "--release", "8", "-cp", android, "-d", classes, source / "MainActivity.java")
        run(tools / "d8", "--release", "--min-api", "24", "--lib", android, "--output", work,
            *sorted(classes.rglob("*.class")))
        run("zip", "-q", unsigned, "classes.dex", cwd=work)
        output.parent.mkdir(parents=True, exist_ok=True)
        run(tools / "zipalign", "-f", "4", unsigned, output)
    print(f"Built {output.name} ({output.stat().st_size / 1048576:.1f} MiB).")


if __name__ == "__main__":
    main()
