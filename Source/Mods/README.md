# 6.0 客户端模组

Minecraft Java 1.20.1，Forge 47.4.29，JDK 17。这里是 Java 源码镜像。构建入口在仓库根目录的 `build.py`，请修改 `Source/BuildTools` 里的文件并同步这里同名的文件。构建过程从 `Source/Assets/Cast` 复制四张头部图集。具体依赖见[离线构建](../../BUILD_MACOS.md)。

- `Pocket.java` 和 `Stage.java` 负责交互界面、引导和对话，`HarborMenu.java` 负责主菜单。
- `Cast.java` 和 `CastHeads.java` 负责头像映射与头部渲染。角色标记由配套的故事数据包写入。只有当前客户端操控的主角使用 Okie 的头部，不改账户皮肤。
- `Griddle.java` 负责餐台，进度、结算和距离检查由服务器端 `oklahoma.cjs` 生成。
- `Keepsake.java` 绘制合影正反面。照片的剧情状态和每位玩家的留餐选择分别读取。

联机时每台客户端都要带同版模组。服务器使用该版本导出的地图和数据包。旧版 5.6 发布脚本只用于旧版本。
