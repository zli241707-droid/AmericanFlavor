# 跨设备开发约定

每次先执行 `git fetch origin --tags`，检查 `git status -sb`、远程 main、开发分支和最新标签，再读 HANDOFF.md。取不到最新状态时保留本地工作并注明限制。保护其他设备上的提交、历史标签、发行文件和玩家存档，不强推。

以 Source/BuildTools 为生成源。客户端改动同步 Source/Mods，地形改动同步 Source/Structures。请用根目录 build.py 在新目录构建。旧 publish.cjs、sync.cjs 与 pack.cjs 为 5.6 工作流，不能用于发布 6.0。保留既有曲目和音频哈希。禁止提交依赖、账号、令牌、本机路径和游玩存档。

委派前写清接口、文件范围与验收条件。独立复查并重跑测试，分别记录编写、编译、打包、运行、实测、通关与远程同步状态。仅在正式版验收后更新 main，核对远程提交与新标签再发布。
