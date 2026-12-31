# Windows 与 PCL

使用 Python 3.9+、Node.js 24、JDK 17 和原版 Minecraft 1.20.1 server.jar。设置 JAVA_HOME 后，在仓库根目录用 PowerShell 执行以下命令。路径按本机实际位置调整。

```powershell
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
py -3 -B -m unittest discover -s Tests
py -3 -B build.py --server ..\server.jar
py -3 -B build.py --server ..\server.jar --deps ..\libraries
py -3 -B build.py --server ..\server.jar --full --deps ..\libraries
```

依赖版本与音频要求见 BUILD_MACOS.md。世界包解压至独立且同版的 6.0 实例的 saves，启用本次构建的 Harbor.zip。完整构建成功后才会生成 Client/AmericanFlavor-PCL.zip，导入时使用新实例并保持版本隔离。检查 Forge 47.4.29、唯一 afpocket 模组、Reel60-Definitive/level.dat 与内嵌 resources.zip。请勿覆盖 Reel56。

保留 compile55.ps1 和 deps55.ps1。本版未做 PCL 客户端实机测试，旧 Tests/import56.py 针对 5.6 格式，不能代替新版实机验收。
