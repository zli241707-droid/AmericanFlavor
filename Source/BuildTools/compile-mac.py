#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""compile-mac.py —— macOS 客户端模组编译入口（与 compile55.ps1 等价）

将本目录下的 Pocket.java、Stage.java 和 HarborMenu.java 编译为 Forge 1.20.1 客户端模组 afpocket，
沿用 compile55.ps1 的产物名称（相对本脚本所在目录）：
    build/afpocket-6.0.0.jar        （暂存目录 build/pocket56，内含
                                     META-INF/mods.toml 与 pack.mcmeta）

用法:
    python3 compile-mac.py --jdk <JDK17目录> --deps <依赖jar目录> [--dry-run]

    --jdk       JDK 17 的 Home 目录（须包含 bin/javac 与 bin/jar），例如
                amazon-corretto-17.jdk/Contents/Home
    --deps      依赖 jar 所在目录：Minecraft 1.20.1 Forge 47.4.29 客户端的
                libraries 目录，或其上级游戏目录（存在 libraries 子目录时会
                自动一并扫描）。按 deps55.ps1 相同的规则选取
                client-1.20.1-*-srg.jar、forge-1.20.1-47.4.29[-universal].jar、
                eventbus、brigadier、guava、authlib、datafixerupper、joml、
                lwjgl(-glfw)、gson、netty、fastutil、mergetool、slf4j-api、
                commons-lang3 等 jar。
    --dry-run   仅校验 JDK 与依赖并打印将执行的命令，不写出任何文件。

约束:
    * 不联网、不下载任何依赖；依赖缺失时明确报错并以非零码退出。
    * 不向仓库写入任何绝对路径：所有路径均由参数与本脚本所在目录推导。
    * 除 build/ 下的构建产物外，不修改任何原文件。

退出码: 0 成功；2 参数/用法错误；3 JDK 缺失或版本过低；
        4 依赖目录缺失或没有匹配的依赖 jar；5 源码缺失或 javac 编译失败；
        6 jar 打包失败。
"""

import argparse
import hashlib
import json
import random
import struct
import zlib
import tempfile
import os
import platform
import re
import subprocess
import sys
from pathlib import Path

# 与 deps55.ps1 的 $jars 过滤规则一一对应（PowerShell -match 为不区分大小写的搜索匹配）
DEP_PATTERNS = (
    r"^client-1\.20\.1-.*-srg\.jar",
    r"47\.4\.29(?:-universal)?\.jar",
    r"^eventbus-6\.2",
    r"^brigadier-1\.1",
    r"^guava-31",
    r"^authlib-4",
    r"datafixerupper-6",
    r"^joml-1\.10\.5",
    r"^lwjgl(?:-glfw)?-3\.3\.1\.jar",
    r"^gson-",
    r"^netty-",
    r"^fastutil-",
    r"^mergetool-.*api",
    r"^slf4j-api",
    r"^commons-lang3",
)
_DEP_RES = [re.compile(p, re.IGNORECASE) for p in DEP_PATTERNS]

OUT_JAR = "afpocket-6.0.0.jar"   # 与 compile55.ps1 相同的产物名
STAGE_DIR = "pocket56"            # 与 compile55.ps1 相同的暂存目录
PACK_MCMETA = '{"pack":{"pack_format":15,"description":"American Flavor Pocket"}}'


def fail(code, msg):
    sys.stderr.write("compile-mac: 错误: %s\n" % msg)
    sys.exit(code)


def norm_arch(value):
    value = (value or "").strip().lower()
    return {"aarch64": "arm64", "amd64": "x86_64",
            "x86_64": "x86_64", "arm64": "arm64"}.get(value, value)


def detect_machine_arch():
    arch = platform.machine() or ""
    if not arch:
        try:
            arch = subprocess.run(["uname", "-m"],
                                  capture_output=True, text=True).stdout
        except OSError:
            arch = ""
    return norm_arch(arch)


def probe_jdk_arch(java_bin):
    """用 JDK 自带的 java 探测其 os.arch。"""
    try:
        props = subprocess.run(
            [str(java_bin), "-XshowSettings:properties", "-version"],
            capture_output=True, text=True)
        out = (props.stdout or "") + (props.stderr or "")
        match = re.search(r"os\.arch\s*=\s*(\S+)", out)
        return norm_arch(match.group(1)) if match else ""
    except OSError as exc:
        fail(3, "无法运行 java 探测架构: %s" % exc)


def validate_jdk(jdk_dir):
    root = Path(jdk_dir).expanduser().resolve()
    if not root.is_dir():
        fail(3, "JDK 目录不存在: %s（请传入 JDK 17 的 Home 目录，"
                "例如 amazon-corretto-17.jdk/Contents/Home）" % root)
    javac = root / "bin" / ("javac.exe" if os.name == "nt" else "javac")
    jar = root / "bin" / ("jar.exe" if os.name == "nt" else "jar")
    java = root / "bin" / ("java.exe" if os.name == "nt" else "java")
    if not javac.is_file():
        fail(3, "在 %s 下找不到 javac，请传入 JDK 17 的 Home 目录（须包含 bin/javac）" % root)
    if not jar.is_file():
        fail(3, "在 %s 下找不到 jar 工具，请传入 JDK 17 的 Home 目录（须包含 bin/jar）" % root)
    try:
        proc = subprocess.run([str(javac), "-version"],
                              capture_output=True, text=True)
    except OSError as exc:
        fail(3, "无法运行 javac（%s）: %s" % (javac, exc))
    # 部分平台的 javac -version 写 stdout、部分写 stderr，两者合并读取
    ver = ((proc.stdout or "") + (proc.stderr or "")).strip()
    if not ver:
        fail(3, "无法获取 javac 版本：javac -version 无输出（退出码 %d）"
                % proc.returncode)
    match = re.search(r"\b(\d+)", ver)
    major = int(match.group(1)) if match else 0
    if major < 17:
        fail(3, "JDK 版本过低：javac 报告 %r，需要 Java 17 或更高"
                "（compile55.ps1 使用 --release 17）" % ver)
    arch = probe_jdk_arch(java)
    return javac, jar, major, arch


def collect_deps(deps_dir):
    root = Path(deps_dir).expanduser().resolve()
    if not root.is_dir():
        fail(4, "依赖目录不存在: %s（请指向 Minecraft 1.20.1 Forge 47.4.29 客户端的 "
                "libraries 目录或其上级游戏目录）" % root)
    roots = [root]
    lib = root / "libraries"
    if lib.is_dir():
        roots.append(lib)
    matched = set()
    scanned = 0
    for base in roots:
        for path in base.rglob("*.jar"):
            if not path.is_file():
                continue
            scanned += 1
            if any(p.search(path.name) for p in _DEP_RES):
                matched.add(path)
    if not matched:
        fail(4, "在 %s 下共扫描到 %d 个 jar，但没有一个匹配 deps55.ps1 所需依赖。\n"
                "    需要 Minecraft 1.20.1 Forge 47.4.29 客户端的 libraries 目录，"
                "至少应包含：\n"
                "    client-1.20.1-*-srg.jar、forge-1.20.1-47.4.29[-universal].jar 及\n"
                "    eventbus/brigadier/guava/authlib/datafixerupper/joml/lwjgl(-glfw)/\n"
                "    gson/netty/fastutil/mergetool/slf4j-api/commons-lang3 等配套 jar。\n"
                "    本脚本不会联网下载依赖，请先将对应版本游戏安装到 macOS（或其 "
                "libraries 目录复制到本机），再通过 --deps 传入。" % (root, scanned))
    for pattern in (r"client-1\.20\.1-.*-srg\.jar", r"forge-1\.20\.1-47\.4\.29-universal\.jar"):
        if len([p for p in matched if re.fullmatch(pattern, p.name)]) != 1:
            fail(4, "需要唯一匹配的客户端依赖 " + pattern)
    return sorted(matched)


def build(javac, jar_bin, jars, dry_run):
    here = Path(__file__).resolve().parent
    if dry_run:
        return compile_into(here / "build" / STAGE_DIR, javac, jar_bin, jars, True)
    (here / "build").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=here / "build") as tmp:
        return compile_into(Path(tmp) / STAGE_DIR, javac, jar_bin, jars, False)


def compile_into(stage, javac, jar_bin, jars, dry_run):
    here = Path(__file__).resolve().parent
    out = here / "build" / OUT_JAR
    for name in ("Pocket.java", "Stage.java", "HarborMenu.java", "Cast.java", "CastHeads.java", "Griddle.java", "Keepsake.java", "mods.toml"):
        if not (here / name).is_file():
            fail(5, "源码文件缺失: %s（本脚本需与 compile55.ps1 位于同一目录）"
                    % (here / name))
    classpath = os.pathsep.join(str(p) for p in jars)
    javac_cmd = [str(javac), "-encoding", "UTF-8", "-proc:none", "--release", "17",
                 "-classpath", classpath, "-d", str(stage),
                 str(here / "Pocket.java"), str(here / "Stage.java"), str(here / "HarborMenu.java"),
                 str(here / "Cast.java"), str(here / "CastHeads.java"), str(here / "Griddle.java"), str(here / "Keepsake.java")]
    jar_cmd = [str(jar_bin), "--create", "--file", str(stage.parent / OUT_JAR),
               "-C", str(stage), "."]
    print("compile-mac: 工作目录 %s" % here)
    print("compile-mac: 依赖 jar 共 %d 个" % len(jars))
    if dry_run:
        print("compile-mac: [dry-run] 将执行：")
        print("  " + subprocess.list2cmdline(javac_cmd))
        print("  " + subprocess.list2cmdline(jar_cmd))
        print("compile-mac: [dry-run] 未写出任何文件（产物路径 %s）" % out)
        return 0
    # 与 compile55.ps1 一致：-Force 建目录（不清空暂存目录），覆盖 mods.toml 与 pack.mcmeta
    stage.mkdir(parents=True, exist_ok=True)
    meta = stage / "META-INF"
    meta.mkdir(parents=True, exist_ok=True)
    (meta / "mods.toml").write_bytes((here / "mods.toml").read_bytes())
    (stage / "pack.mcmeta").write_text(PACK_MCMETA, encoding="utf-8")
    proc = subprocess.run(javac_cmd, cwd=str(here))
    if proc.returncode:
        fail(5, "javac 编译失败（退出码 %d），详见上方 javac 输出" % proc.returncode)
    menu_assets(stage, here)
    proc = subprocess.run(jar_cmd, cwd=str(here))
    if proc.returncode:
        fail(6, "jar 打包失败（退出码 %d），详见上方 jar 输出" % proc.returncode)
    (stage.parent / OUT_JAR).replace(out)
    print("compile-mac: 完成 -> %s" % out)
    return 0


def menu_assets(stage, here):
    assets = stage / "assets" / "afpocket"
    gui = assets / "textures" / "gui"
    gui.mkdir(parents=True)
    save = here / "menu-save.txt"
    package = stage / "af" / "pocket"
    if save.is_file():
        name = save.read_text(encoding="utf-8").strip()
        if not re.fullmatch(r"Reel60-[a-zA-Z0-9_-]+", name):
            fail(6, "Invalid packaged world name")
        (package / save.name).write_text(name, encoding="ascii")
    theme = here / "audio" / "theme.ogg"
    if theme.is_file():
        expected = json.loads((here / "audio" / "audio.json").read_text(encoding="utf-8"))
        data = theme.read_bytes()
        if hashlib.sha256(data).hexdigest() != expected["theme"]["sha256"]:
            fail(6, "Menu theme hash mismatch")
        (assets / "sounds").mkdir()
        (assets / "sounds" / theme.name).write_bytes(data)
        (assets / "sounds.json").write_text(
            '{"theme":{"sounds":[{"name":"afpocket:theme","stream":true,"volume":0.55}]}}',
            encoding="utf-8")
        (package / "theme.flag").write_text("afpocket:theme", encoding="ascii")
    cast = assets/'textures'/'cast'
    cast.mkdir()
    source = here/'cast' if (here/'cast').is_dir() else here.parent/'Assets'/'Cast'
    for key in ('wan','xiao','jiale','okie'):
        name = key+'.png'
        data = (source/name).read_bytes()
        if data[:8] != bytes.fromhex('89504e470d0a1a0a') or struct.unpack('>II',data[16:24]) != (512,256):
            fail(6, 'Invalid head UV sheet '+key)
        (cast/name).write_bytes(data)
    paint(gui)


def paint(gui):
    """Original pixel artwork. Rasterize once at build time, never during a frame."""
    rng = random.Random(327)
    pixels = [[None]*128 for _ in range(37)]

    def rect(x, y, w, h, color):
        for row in pixels[max(0, y):max(0, y+h)]:
            for col in range(max(0, x), min(len(row), x+w)):
                row[col] = color

    def png(name):
        def chunk(kind, data):
            return (struct.pack(">I", len(data)) + kind + data +
                    struct.pack(">I", zlib.crc32(kind+data)))
        raw = bytearray()
        for row in pixels:
            raw.append(0)
            for c in row:
                raw.extend((c*256+255 if c is not None else 0).to_bytes(4, "big"))
        header = struct.pack(">2I5B", len(pixels[0]), len(pixels), 8, 6, 0, 0, 0)
        (gui/name).write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) +
                               chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))

    def mix(a,b,t):
        return sum(round((a>>i & 255)*(1-t)+(b>>i & 255)*t)<<i for i in (16,8,0))

    def letters(text,x,y,sx,sy,color):
        glyph = dict(A="699F999",M="9FF9999",E="F88E88F",R="E99EA99",I="F66666F",
                     C="7888887",N="9DDDBB9",F="F88E888",L="888888F",V="9999996",
                     O="6999996",P="E99E888")
        for c in text:
            for i,mask in enumerate(glyph[c]):
                for bit in range(4):
                    if int(mask,16) & (8 >> bit):
                        rect(x+bit*sx,y+i*sy,sx,sy,color)
            x += 5*sx

    letters("AMERICAN",0,0,3,2,0xffedcf)
    letters("FLAVOR",0,16,4,3,0xffab61)
    rect(121,0,6,6,0x92dfd8)
    rect(121,8,6,29,0xff744d)
    png("logo.png")
    pixels = [[0x19192d]*320 for _ in range(240)]
    ink = 0x14182a
    # Waterfront. Three layers of apartments and their reflections.
    for y in range(110):
        rect(0,y,320,1,mix(0x162542,0x699ca0,y/110))
    for layer in range(3):
        x=0
        while x<320:
            w=rng.randint(10,27)
            y=rng.randint(32+layer*21,73+layer*11)
            base=[0x3f6279,0x28445f,0x1c314b][layer]
            rect(x,y,w,110-y,base)
            rect(x+2,y-3,w//2,3,base)
            if rng.randrange(3)==0:
                rect(x+4,y-11,1,10,base)
                rect(x+4,y-12,1,1,0xff8055)
            for i in range(x+2,x+w-2,4):
                for j in range(y+3,105,5):
                    if rng.randrange(3)==1:
                        rect(i,j,2,2,rng.choice([0x71939a,0xf0a963,0x657e91,0x9bdfcd]))
            x+=w+1
    for y in range(110,142):
        rect(0,y,320,1,mix(0x356177,0x1d3046,(y-110)/32))
        for _ in range(45):
            x=rng.randrange(320)
            rect(x,y,rng.randint(1,6),1,mix(pixels[y][x],pixels[217-y][x],rng.random()))
    # Window casings, amber neon, striped awning.
    for x in [0,90,180,270,309]:
        rect(x,0,8,146,ink)
        rect(x+7,0,1,143,0x875049)
    rect(0,139,320,13,ink)
    rect(0,142,320,2,0x9d5640)
    rect(0,149,320,4,0x492c32)
    for x in range(0,320,16):
        red=x%32==0
        rect(x,0,16,24,0x853339 if red else 0xb87952)
        rect(x+2,24,12,3,0x692338 if red else 0x96604a)
        rect(x,21,16,3,0x6a2b3a if red else 0x996147)
    for x in (201,264):
        rect(x,20,2,19,ink)
    rect(191,37,92,29,ink)
    rect(193,39,88,24,0xfc695d)
    rect(194,40,86,22,0x612945)
    letters("OPEN",199,44,4,2,0xffdeb2)
    # Pendant lights and a dark booth reflected against the sill.
    for x in (51,126,294):
        rect(x-1,0,2,71,ink)
        rect(x-4,68,8,5,0x442834)
        for dy in range(15):
            r=5+dy
            rect(x-r,72+dy,r*2,1,mix(0x703442,0xd86035,dy/15))
        rect(x-20,87,40,2,0xffc16d)
        rect(x-13,89,26,2,0xffecd5)
        for y in range(90,182):
            radius=int((y-89)*.38)+15
            for xx in range(max(0,x-radius),min(320,x+radius)):
                pixels[y][xx]=mix(pixels[y][xx],0xffbf63,.31*(1-(y-90)/92))
    for x in (0,77,145,280):
        rect(x,119,62,72,ink)
        rect(x+2,121,58,67,0x682937)
        rect(x+2,122,58,2,0xe66f45)
        for j in range(x+5,x+60,10):
            rect(j,126,2,62,0x421f32)
    # The sixth chair, noticeably pulled away from the other seats.
    rect(205,108,63,56,ink)
    rect(208,111,57,49,0x924337)
    rect(210,111,54,2,0xff9951)
    rect(212,116,49,4,0x572330)
    rect(212,122,49,32,ink)
    for i in range(218,261,10):
        rect(i,121,4,35,0xb25634)
        rect(i,121,1,35,0xe78040)
    rect(0,155,320,85,0x4a2631)
    for y in range(157,240):
        rect(0,y,320,1,mix(0xb45f39,0x412537,(y-157)/84))
        if y in (164,175,192,216):
            rect(0,y,320,1,0x472533)
        else:
            for _ in range(9):
                x=rng.randrange(320)
                rect(x,y,rng.randint(4,25),1,mix(pixels[y][x],0xffb770,.13))
    def oval(x,y,w,h,c):
        for dy in range(-h,h+1):
            r=round(w*(1-(dy/(h+.5))**2)**.5)
            rect(x-r,y+dy,r*2,1,c)
    for x,y,r in [(58,173,25),(133,176,26),(79,214,41),(235,176,29),(320,197,40),(212,230,48)]:
        oval(x,y+4,r+5,r//4,0x472936)
        oval(x,y+2,r,r//4,0xb88569)
        oval(x,y,r,r//4,0xffd796)
        oval(x,y,r-4,r//4-2,0x58404a)
        oval(x,y,r-6,r//4-3,0xe6ae7e)
        rect(x-r+3,y+r//4+6,r*2,1,0xf6ba64)
        rect(x-r,y+r//4+8,r*2,1,0xde8941)
    for x in [133,188,285]:
        rect(x-6,162,16,4,0x543033)
        rect(x-7,150,14,14,0xffdda8)
        rect(x-6,151,12,3,0x592937)
        rect(x-5,156,2,6,0xfff0bd)
        rect(x+7,153,4,8,0xfbc184)
    rect(247,197,36,16,0x361f31)
    rect(250,188,30,21,0xffd894)
    rect(251,189,28,19,0x813636)
    for x,rows in [(254,"6999996"),(265,"688E996")]:
        for y,m in enumerate(rows):
            for i in range(4):
                if int(m,16)&(8>>i):
                    rect(x+i*2,192+y*2,2,2,0xffd993)
    png("diner.png")


def main(argv=None):
    if sys.version_info < (3, 9):
        sys.stderr.write("compile-mac: 需要 Python 3.9 或更高版本\n")
        return 2
    parser = argparse.ArgumentParser(
        description="macOS 客户端模组编译入口（等价于 compile55.ps1，Forge 1.20.1 / Java 17）",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="退出码: 0 成功；2 参数错误；3 JDK 缺失或版本过低；"
               "4 依赖缺失；5 源码缺失或 javac 失败；6 jar 打包失败。\n"
               "不联网、不下载依赖、不改原文件（仅写 build/ 产物）。")
    parser.add_argument("--jdk", required=True, metavar="JDK17_HOME",
                        help="JDK 17 的 Home 目录（须包含 bin/javac 与 bin/jar）")
    parser.add_argument("--deps", required=True, metavar="LIBS_DIR",
                        help="依赖 jar 目录：Minecraft 1.20.1 Forge 47.4.29 的 "
                             "libraries 目录或其上级游戏目录")
    parser.add_argument("--dry-run", action="store_true",
                        help="仅校验 JDK 与依赖并打印将执行的命令，不写出任何文件")
    args = parser.parse_args(argv)
    javac, jar_bin, major, arch = validate_jdk(args.jdk)
    machine = detect_machine_arch()
    print("compile-mac: 本机架构 %s · JDK 架构 %s · Java %d"
          % (machine or "未知", arch or "未知", major))
    if machine and arch and machine != arch:
        print("compile-mac: 警告: JDK 架构与本机不一致（Rosetta 下或可运行，"
              "建议改用与本机一致架构的 JDK）")
    jars = collect_deps(args.deps)
    return build(javac, jar_bin, jars, args.dry_run)


if __name__ == "__main__":
    sys.exit(main())
