#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""compile-mac.py —— macOS 客户端模组编译入口（与 compile55.ps1 等价）

将本目录下的 Pocket.java 与 Stage.java 编译为 Forge 1.20.1 客户端模组 afpocket，
沿用 compile55.ps1 的产物名称（相对本脚本所在目录）：
    build/afpocket-5.6.0.jar        （暂存目录 build/pocket56，内含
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

OUT_JAR = "afpocket-5.6.0.jar"   # 与 compile55.ps1 相同的产物名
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
    for name in ("Pocket.java", "Stage.java", "mods.toml"):
        if not (here / name).is_file():
            fail(5, "源码文件缺失: %s（本脚本需与 compile55.ps1 位于同一目录）"
                    % (here / name))
    classpath = os.pathsep.join(str(p) for p in jars)
    javac_cmd = [str(javac), "-encoding", "UTF-8", "-proc:none", "--release", "17",
                 "-classpath", classpath, "-d", str(stage),
                 str(here / "Pocket.java"), str(here / "Stage.java")]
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
    proc = subprocess.run(jar_cmd, cwd=str(here))
    if proc.returncode:
        fail(6, "jar 打包失败（退出码 %d），详见上方 jar 输出" % proc.returncode)
    (stage.parent / OUT_JAR).replace(out)
    print("compile-mac: 完成 -> %s" % out)
    return 0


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
