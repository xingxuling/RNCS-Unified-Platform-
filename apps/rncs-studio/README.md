# RNCS Studio · 0.1.0-alpha.1

Windows x64 创作预览版，整合 RNCS 世界工坊 0.13、角色工坊 0.3、Reality Studio 1.6 和 World Body Studio Bridge。

## 首次启动

解压到本机可写的 NTFS 短路径（例如 D:\RNCS），保留全部文件。双击 RNCS-Studio.exe，在默认浏览器使用。建议最新版 Edge 或 Chrome，开启 WebGL 2。无需 npm、Python 或外部服务。首启会为本地工作区创建目录联接。托盘图标可重新打开页面、定位输出目录或退出。关闭标签页时服务仍在运行，使用托盘菜单或「文件 → 退出工作台」结束进程。

## 用川原聚落试作

1. 左侧选中望江楼，F 聚焦。W 移动、E 旋转、R 缩放，按住模型中心或拖动三轴，松开时重建。拖动空白区域环绕，右键平移，滚轮缩放。
2. 底部资产双击添加，也可拖到地面。Ctrl+D 复制，Delete 删除，Ctrl+Z / Ctrl+Y 撤销与重做。大纲的眼睛控制是否编入场景。左下视图图层只影响工作视图。
3. 点击项目名编辑种子、地表、雾和协作目标。逻辑图展示生成的聚落库存和道路，点击节点定位。右侧「根」选类型和层数，「元」看网格和色调，「阶」检查落地、变换和三角面数。
4. 角色工坊中从左上切换居民，点击保存角色，再返回世界并保存工程。已保存的自定义造型随工程构建。未自定义的角色会随世界标识重新派生。
5. Ctrl+S 写入 RNCS-Projects/Current.rncs.json。多项目请用「文件 → 导出工程文件」保留独立副本。打开仅支持同版本川原聚落模板。运行预览使用独立存档，构建目录位于 RNCS-Projects/Builds。分发整个构建目录，Host.cmd 启动本机世界。
6. 「工作区 → 场景、行为与时间轴」投影当前可见物件到 Reality Studio，保留示例工程原有行为、UI 和基础空间体。该工程是单向副本，继续编辑请在原工作台另存。「文件 → 导出统一项目」可导出初始投影。资产创生、角色基因、动画和多人运行图仍用原工作台各自的会话。

## 范围

本版支持一个中心区、最多 64 个手工布景和 8 种生成资产。布景改变可见网格，暂不重算居民路线或游戏碰撞。World Body 候选验证使用独立平面和轴对齐的简化体，不含地形、真实网格碰撞和事件授权。随附旧工作台的独立功能可能需要额外的音视频工具或原始证据目录。工作台服务只监听本机，面向可信的本地工程。预览版未签名。

## 从仓库运行

在仓库根目录使用 Node.js 24 执行 npm ci --ignore-scripts、npm run build:world 和 node apps/rncs-studio/server.mjs。浏览器未自动打开时，访问终端所示地址。node apps/rncs-studio/tests/bridge.mjs 检查统一工程。Windows 下使用 python apps/rncs-studio/pack.py 输出目录 构建，python apps/rncs-studio/tests/screen.py 使用已安装的 Chrome 与 Playwright 做交互回归。
