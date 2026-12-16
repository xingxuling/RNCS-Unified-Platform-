# RNCS Studio · 通用场景资产开发版

以 rncs-studio-v0.1.0-alpha.1 为基线。浏览器版请在桌面 Chrome 或 Edge 里打开 RNCS-Studio-Assets.html，使用 WebGL。默认选中第 65 个物件。编辑右侧半径、转速后按 Tab 应用。转速为 0 时静止，负值反转。双击下方缩略图添加物件。F 聚焦，W 移动，E 旋转，R 缩放。Ctrl+Z 和 Ctrl+Y 撤销与重做。

“保存”只记住当前浏览器里最后一个工程，切换示例前请点“导出工程”另存。切换示例可打开北岸灯会，已达 256 件上限，删除一个物件后才可新增。文件菜单可以重新导入导出的 .rncs.json。

## 范围

两个示例使用同一份川原聚落地形和生产模拟，布局与物件数量不同。离线版只重建手工物件，固定环境参数和居民快照。修改地形及聚落参数、其他工作台、联机和正式构建需要完整仓库版。LOCAL-PREVIEW 只代表预览，不作为正式世界编号。旧版桌面编译器不接受新增类型，需先应用源码变更。

本次把群岛工坊的参数编辑方式做成通用资产定义，原有八种继续使用。环岛支持半径与岸高，摩天轮支持半径与角速度，星塔支持楼高与半径，灯塔支持塔高。所有类型共用位置、旋转、缩放、三种色调和可见性。几何使用局部坐标，参数写入 studio.objects 后参与编译和世界标识。场景上限 256 指手工物件总数，含隐藏物件。未测试 256 座动态摩天轮或目标设备帧率。

环岛是布景，部分可能与地形相交，可调 Y 轴。World Body 使用简化包围盒，未加入游玩碰撞、路网重算、通用座舱乘坐或建筑内部。原海梦星城任务、30 岛路网和乘坐逻辑仍属于游戏项目。没有启动或验收完整桌面服务。

## 在源码仓库复验

在对应发行标签的干净工作树中应用附带补丁，或使用已经包含改动的工作树。按仓库说明准备 Node.js 24 和工作区依赖。若预构建包缺失，按 Studio README 构建工作区。浏览器测试需 Chrome 和 Python Playwright。使用一个新的输出目录运行下列命令。

```sh
node apps/rncs-studio/tests/assets.mjs tmp/asset-run
node apps/rncs-studio/offline.mjs tmp/asset-run
python apps/rncs-studio/tests/offline.py tmp/asset-run
node apps/rncs-studio/tests/roundtrip.mjs tmp/asset-run
```

最后一条将浏览器导出的工程编译到 ES module 父目录，使用生成目录自带的 CLI 验证世界和流送页，并比对所有物件参数。若只复验包内已编译示例，在 compiled-example 目录执行下列命令。

```sh
node factory/cli.cjs verify compiled/world.json
node factory/cli.cjs verify-stream compiled/world.json
```

本次 World Body 测试使用发行包已构建依赖，未重新构建整个工作区。编译示例未包含 Node.js 运行时。代码遵循仓库 LICENSE。
