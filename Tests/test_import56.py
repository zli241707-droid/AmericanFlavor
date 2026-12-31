"""import56.py 回归测试（unittest，Python 3.9+，无第三方依赖）。

被测脚本与测试同目录，通过 subprocess 调用：
    sys.executable -B import56.py <包.zip> [--instance <游戏目录>]
退出码 0 表示通过，1 表示无效。每个用例在测试文件所在目录的
TemporaryDirectory 中独立构造 ZIP / 实例夹具。
"""

import hashlib
import json
from pathlib import Path
import shutil
import os
import posixpath
import subprocess
import sys
import tempfile
import unittest
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "import56.py")

VERSION = "5.6.0"
MC_VERSION = "1.20.1"
FORGE = "47.4.29"
JAR_NAME = "afpocket-5.6.0.jar"
WORLD = "Reel56"
MOD_BYTES = JAR_NAME.encode("utf-8") + b"\n"


def _manifest(version=VERSION, mc=MC_VERSION, loaders=None):
    return {
        "version": version,
        "overrides": "overrides",
        "minecraft": {
            "version": mc,
            "modLoaders": loaders if loaders is not None
            else [{"id": "forge-" + FORGE, "primary": True}],
        },
    }


def _packmeta(version=VERSION, game=MC_VERSION, forge=FORGE):
    return {
        "version": version,
        "addons": [
            {"id": "game", "version": game},
            {"id": "forge", "version": forge},
        ],
    }


def _world_files(base):
    return {
        posixpath.join(base, "level.dat"): b"level.dat\n",
        posixpath.join(base, "resources.zip"): b"resources.zip\n",
        posixpath.join(base, "datapacks", "af", "pack.mcmeta"): b'{"pack":{"pack_format":15}}\n',
    }


def _package_files(manifest=None, packmeta=None, mod_bytes=MOD_BYTES):
    """有效包（zip 内条目 -> 内容），可覆盖 manifest / packmeta / mod jar 内容。"""
    files = {
        "manifest.json": json.dumps(manifest or _manifest()),
        "mcbbs.packmeta": json.dumps(packmeta or _packmeta()),
        posixpath.join("overrides", "mods", JAR_NAME): mod_bytes,
    }
    files.update(_world_files(posixpath.join("overrides", "saves", WORLD)))
    return files


def _instance_files(mod_bytes=MOD_BYTES):
    """有效实例：去掉 overrides/ 前缀的布局。"""
    files = {os.path.join("mods", JAR_NAME): mod_bytes}
    files.update(_world_files(os.path.join("saves", WORLD)))
    return files


def _write_zip(path, files):
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as zf:
        for name, data in files.items():
            zf.writestr(name, data)


def _write_tree(root, files):
    for rel, data in files.items():
        path = os.path.join(root, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as fh:
            fh.write(data if isinstance(data, bytes) else data.encode("utf-8"))


class Import56Test(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory(dir=HERE)
        self.tmp = self._tmp.name
        self.package = os.path.join(self.tmp, "afpocket-5.6.0.zip")

    def tearDown(self):
        self._tmp.cleanup()

    def _run(self, instance=None):
        cmd = [sys.executable, "-B", SCRIPT, self.package]
        if instance is not None:
            cmd += ["--instance", instance]
        return subprocess.run(cmd, capture_output=True, timeout=60)

    def _make_instance(self, files=None):
        instance = tempfile.mkdtemp(dir=self.tmp)
        _write_tree(instance, _instance_files() if files is None else files)
        return instance

    def _ok(self, proc):
        self.assertEqual(0, proc.returncode,
                         "应退出 0，实际 %d；stderr=%s"
                         % (proc.returncode, proc.stderr.decode("utf-8", "replace")))

    def _bad(self, proc):
        self.assertNotIn(b"Traceback", proc.stderr)
        self.assertTrue(proc.stderr.strip())
        self.assertEqual(1, proc.returncode,
                         "应退出 1，实际 %d；stderr=%s"
                         % (proc.returncode, proc.stderr.decode("utf-8", "replace")))

    # ---- 有效场景 ----

    def test_valid_package(self):
        _write_zip(self.package, _package_files())
        self._ok(self._run())

    def test_valid_instance(self):
        _write_zip(self.package, _package_files())
        self._ok(self._run(self._make_instance()))

    # ---- 无效场景 ----

    def test_wrong_version(self):
        cases = {
            "manifest.version": _package_files(manifest=_manifest("5.5.9")),
            "manifest.minecraft": _package_files(manifest=_manifest(mc="1.19.2")),
            "manifest.modLoaders": _package_files(
                manifest=_manifest(loaders=[{"id": "fabric-0.14.21", "primary": True}])),
            "packmeta.version": _package_files(packmeta=_packmeta(version="5.5.9")),
            "packmeta.game": _package_files(packmeta=_packmeta(game="1.19.2")),
            "packmeta.forge": _package_files(packmeta=_packmeta(forge="47.4.28")),
        }
        for label, files in cases.items():
            with self.subTest(case=label):
                _write_zip(self.package, files)
                self._bad(self._run())

    def test_missing_file(self):
        cases = {
            "manifest.json": "manifest.json",
            "mcbbs.packmeta": "mcbbs.packmeta",
            "mods/afpocket-5.6.0.jar": posixpath.join("overrides", "mods", JAR_NAME),
            "saves/Reel56/level.dat": posixpath.join("overrides", "saves", WORLD, "level.dat"),
        }
        for label, key in cases.items():
            with self.subTest(missing=label):
                files = _package_files()
                del files[key]
                _write_zip(self.package, files)
                self._bad(self._run())

    def test_corrupted_zip(self):
        cases = {"garbage": b"this is not a zip archive"}
        _write_zip(self.package, _package_files())
        with open(self.package, "rb") as fh:
            cases["truncated"] = fh.read()[:-10]
        for label, data in cases.items():
            with self.subTest(case=label):
                with open(self.package, "wb") as fh:
                    fh.write(data)
                self._bad(self._run())

    def test_double_decker_world(self):
        # 世界目录内再嵌套一层同名目录：overrides/saves/Reel56/Reel56/...
        files = _package_files()
        prefix = posixpath.join("overrides", "saves", WORLD)
        for key in [k for k in files if k.startswith(prefix + "/")]:
            files[posixpath.join(prefix, WORLD, key[len(prefix) + 1:])] = files.pop(key)
        _write_zip(self.package, files)
        self._bad(self._run())

    def test_session_lock(self):
        for label, side in (("包内", True), ("实例内", False)):
            with self.subTest(case=label):
                if side:
                    files = _package_files()
                    files[posixpath.join("overrides", "saves", WORLD, "session.lock")] = b"locked\n"
                    _write_zip(self.package, files)
                    proc = self._run()
                else:
                    _write_zip(self.package, _package_files())
                    instance = self._make_instance()
                    with open(os.path.join(instance, "saves", WORLD, "session.lock"), "wb") as fh:
                        fh.write(b"locked\n")
                    proc = self._run(instance)
                self._bad(proc)

    def test_path_traversal(self):
        files = _package_files()
        files["../evil.txt"] = b"evil\n"
        files[posixpath.join("overrides", "..", "evil2.txt")] = b"evil2\n"
        _write_zip(self.package, files)
        self._bad(self._run())

    def test_release_digest(self):
        root = Path(self.tmp)
        script = root / "Tests" / "import56.py"
        script.parent.mkdir()
        shutil.copyfile(SCRIPT, script)
        package = root / "Client" / "AmericanFlavor-PCL.zip"
        package.parent.mkdir()
        _write_zip(package, _package_files())
        sha = hashlib.sha256(package.read_bytes()).hexdigest()
        (root / "SHA256.txt").write_text(sha + "  Client/AmericanFlavor-PCL.zip\n")
        cmd = [sys.executable, "-B", script]
        self._ok(subprocess.run(cmd, capture_output=True, timeout=60))
        with zipfile.ZipFile(package, "a") as zf:
            zf.writestr("extra.txt", b"changed")
        self._bad(subprocess.run(cmd, capture_output=True, timeout=60))

    def test_crc(self):
        path = Path(self.package)
        with zipfile.ZipFile(path, "w", zipfile.ZIP_STORED) as zf:
            for name, data in _package_files().items():
                zf.writestr(name, data)
        raw = path.read_bytes()
        self.assertIn(MOD_BYTES, raw)
        path.write_bytes(raw.replace(MOD_BYTES, b"x" * len(MOD_BYTES), 1))
        self._bad(self._run())

    def test_changed_region(self):
        files = _package_files()
        rel = "saves/Reel56/region/r.0.0.mca"
        files["overrides/" + rel] = b"original"
        _write_zip(self.package, files)
        instance = self._make_instance()
        _write_tree(instance, {rel: b"modified"})
        self._bad(self._run(instance))

    def test_instance_mod_mismatch(self):
        wrong_name = _instance_files()
        wrong_name.pop(os.path.join("mods", JAR_NAME))
        wrong_name[os.path.join("mods", "afpocket-5.5.9.jar")] = MOD_BYTES
        cases = {
            "内容不同": _instance_files(mod_bytes=b"tampered\n"),
            "名称不同": wrong_name,
        }
        for label, files in cases.items():
            with self.subTest(case=label):
                _write_zip(self.package, _package_files())
                self._bad(self._run(self._make_instance(files)))


if __name__ == "__main__":
    unittest.main()
