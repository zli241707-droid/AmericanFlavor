# macOS 开发构建

安装 Python 3.9+、Node.js 24 和与硬件相符的 JDK 17。Apple Silicon 用 arm64，Intel 用 x86_64。JAVA_HOME 指向 JDK 的 Contents/Home，PATH 中 java、javac 应来自同一 JDK。准备 Mojang 原版 1.20.1 server.jar 供离线校验，SHA-1 必须是 84194a2f286ef7c14ed7ce0090dba59902951553。

在仓库根目录执行，示例中的相对路径可替换。

```sh
export PATH="$JAVA_HOME/bin:$PATH"
python3 -B -m unittest discover -s Tests
python3 -B build.py --server ../server.jar
python3 -B build.py --server ../server.jar --deps ../libraries
python3 -B build.py --server ../server.jar --full --deps ../libraries
```

第一条构建命令仅生成世界、地图、地点和数据包，使用同版 6.0 客户端和本地 Harbor.zip。第二条构建命令同时编译开发模组。第三条构建命令还会打包发行资源。依赖包括已安装的 Forge 47.4.29 客户端 libraries（含唯一 client-1.20.1-*-srg.jar 与 forge-1.20.1-47.4.29-universal.jar），以及 Source/BuildTools/audio/audio.json 对应的十份已获授权本地 OGG。缺件时停止完整构建。没有音频下载步骤。

输出在 outputs 下。保留已有输出，重建前先移到独立目录。不要将新世界合并到旧存档。已在 Apple Silicon 上完成 dev.3 完整构建。仅 --full 需要十份 OGG。可用 python3 -B verify_pack.py outputs/AmericanFlavor-6.0.0-internal.7-full 重新校验。
