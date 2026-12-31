# 美国风味 · 这次我真的到了

正式基线为 v5.6.0（5ba3a5b），开发版本为 6.0.0-dev.1，目标分支 codex/af60-dinner。尚未正式发行。先核对远程及本地分支，避免把 main 的 5.6 包当作开发版。

## 进度与入口

- Source/BuildTools/dinner.cjs 扩展北海道酒窖。选择关机后，玩家取袋、搬椅、坐下、提问、点烛。服务器按房间、阶段、距离和实际乘坐者校验，暂离保留进度。共享场景只允许一人坐在该椅子上。#kept60 影响再见曹子的台词。
- Pocket.java 与 Source/Mods 镜像同步。M 在关机时打开队伍回城选项，N 提示手机已关。music.cjs、night.cjs 和 score56.cjs 限制战斗抢歌并允许在普通夜间场景停止音乐。
- Java 17 + Node 24 + Python 3.9，Minecraft 1.20.1，Forge 47.4.29。保留 afpocket 5.6.0 的文件名、模组版本和 AF55 状态接口。只在新实例使用本次编译的 JAR，勿与同名旧版混装。
- 用 `python3 -B build.py --server ../server.jar --deps ../libraries` 生成开发模组和独立世界。省略 --deps 仅生成世界和数据包。完整发行构建另加 --full。平台细节见 BUILD_MACOS.md 和 BUILD_WINDOWS.md。
- macOS arm64 已编译客户端和 QA，嵌入式单人、双人均连续跑完两个周目。QA 通过程序移动玩家并触发交互，不验证真人步行、图形、声音和网络。见 TEST_REPORT.md。

## 下一步

当前机器缺少本地授权音轨，完整发行构建停在 theme.ogg。核对 audio/audio.json 的十个本地 OGG 后运行 --full。禁止从旧版本归档复制未经核对的产物。根目录 SHA256.txt 和 Client、Server、World 下的正式归档仍属于 5.6，开发产物使用自己的 SHA256.txt。

优先验证独立实例中的酒窖提示、鼠标点选、队友重连和旧存档隔离，再验证 PCL、Modrinth、macOS 与独立服务器。Windows 仍保留旧 PowerShell 编译接口，尚无新版实测。逐章核对剧情、世界与手机功能，继续补足开发计划，3—8 人联机及真人通关待做。不得将模拟测试换算为游玩时长。
