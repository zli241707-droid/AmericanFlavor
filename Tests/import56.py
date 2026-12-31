"""American Flavor 5.6.0 — PCL 导入前后检查（Python 3.9+，无需安装依赖）。

在仓库根目录运行 python3 Tests/import56.py
首次启动前可加 --instance 指向含 mods 和 saves 的游戏目录。
也可指定自己构建的 PCL ZIP 路径，此时仅检查内容，不核对发行版摘要。
全程只读，不解压，不启动游戏。退出码 0 通过，1 检查失败，2 参数错误。
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import zipfile
import zlib

ROOT = Path(__file__).resolve().parents[1]
RELEASE = "Client/AmericanFlavor-PCL.zip"
WORLD = "saves/Reel56/"
MOD = "mods/afpocket-5.6.0.jar"
PREFIX = "overrides/"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        h.update(chunk)
    return h.hexdigest()


def check_release(path):
    lines = (ROOT / "SHA256.txt").read_text(encoding="utf-8-sig").splitlines()
    expected = [line.split("  ", 1)[0] for line in lines if line.endswith("  " + RELEASE)]
    with path.open("rb") as stream:
        require(expected == [digest(stream)], "发行包与 SHA256.txt 不一致，请核对下载版本")


def metadata(archive, name):
    require(archive.getinfo(name).file_size <= 1024 * 1024, f"{name} 超出大小限制")
    data = json.loads(archive.read(name))
    require(isinstance(data, dict) and data.get("version") == "5.6.0",
            f"{name} 需要整合包版本 5.6.0")
    return data


def check_versions(archive):
    manifest = metadata(archive, "manifest.json")
    game = manifest.get("minecraft")
    require(manifest.get("overrides") == "overrides", "manifest.json 的 overrides 路径错误")
    require(isinstance(game, dict) and game.get("version") == "1.20.1",
            "manifest.json 需要 Minecraft 1.20.1")
    require(game.get("modLoaders") == [{"id": "forge-47.4.29", "primary": True}],
            "manifest.json 需要 Forge 47.4.29")
    addons = metadata(archive, "mcbbs.packmeta").get("addons")
    require(isinstance(addons, list) and len(addons) == 2 and
            {"id": "game", "version": "1.20.1"} in addons and
            {"id": "forge", "version": "47.4.29"} in addons,
            "mcbbs.packmeta 与 Minecraft 1.20.1 / Forge 47.4.29 不一致")


def check_archive(archive, instance):
    seen = set()
    files = {}
    total = 0
    mods = []
    for item in archive.infolist():
        name = item.filename
        parts = name.rstrip("/").split("/")
        require("\\" not in name and ":" not in name and
                not any(p in ("", ".", "..") or p.endswith((" ", ".")) for p in parts),
                f"非法包路径 {name!r}")
        key = name.rstrip("/").casefold()
        require(key not in seen, f"重复路径 {name}")
        seen.add(key)
        require((item.external_attr >> 16) & 0o170000 != 0o120000, f"不接受符号链接 {name}")
        if item.is_dir():
            continue
        total += item.file_size
        require(total <= 2 * 1024**3, "解压总大小超出 2 GiB 限制")
        require(parts[-1].lower() != "session.lock", f"存档含运行锁 {name}")
        if key.startswith("overrides/mods/afpocket") and key.endswith(".jar"):
            mods.append(name)
        if key.endswith("/level.dat"):
            require(name == PREFIX + WORLD + "level.dat", f"世界目录错位或重复嵌套 {name}")
        if name.startswith(PREFIX):
            files[name[len(PREFIX):]] = item

    for rel in (MOD, WORLD + "level.dat", WORLD + "resources.zip",
                WORLD + "datapacks/af/pack.mcmeta"):
        require(rel in files and files[rel].file_size, f"缺失或空文件 {PREFIX}{rel}")
    require(mods == [PREFIX + MOD], "整合包内存在冲突的 afpocket 模组")
    check_versions(archive)
    if instance:
        require(instance.is_dir(), f"找不到实例目录 {instance}")
        require(not (instance / WORLD / "session.lock").exists(), "实例已有运行锁，请在首次启动前检查")
        for jar in (instance / "mods").iterdir():
            require(not (jar.name.lower().startswith("afpocket") and jar.suffix.lower() == ".jar") or jar.name == Path(MOD).name,
                    f"检测到其他版本模组 {jar.name}，请使用独立实例")

    checked = 0
    for item in archive.infolist():
        if item.is_dir():
            continue
        with archive.open(item) as stream:
            expected = digest(stream)  # 读到结尾触发 ZIP CRC 检查
        if instance and item.filename.startswith((PREFIX + WORLD, PREFIX + "mods/")):
            rel = item.filename[len(PREFIX):]
            target = (instance / rel).resolve()
            require(instance in target.parents and target.is_file(), f"实例缺失或路径越界 {rel}")
            with target.open("rb") as stream:
                require(digest(stream) == expected, f"实例内容不同 {rel}，请核对是否为首次启动前的副本")
            checked += 1
    return checked


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("package", nargs="?", type=Path, help="自建的 PCL ZIP")
    parser.add_argument("--instance", type=Path, help="首次启动前的独立游戏目录")
    args = parser.parse_args()
    package = args.package or ROOT / RELEASE
    try:
        if args.package is None:
            check_release(package)
        with zipfile.ZipFile(package) as archive:
            count = check_archive(archive, args.instance.resolve() if args.instance else None)
    except (OSError, KeyError, ValueError, RuntimeError, zipfile.BadZipFile, EOFError, zlib.error) as error:
        print(f"检查失败：{error}", file=sys.stderr)
        return 1
    print("5.6.0 包结构和 CRC 通过。", "已核对发行包 SHA256。" if not args.package else "未核对发行包 SHA256。")
    print(f"实例中 {count} 个模组及存档文件与包一致。" if count else "未指定实例，尚未验证导入。")
    print("仍需启动游戏验证实际玩法和联机。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
