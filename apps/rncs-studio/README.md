# RNCS Studio · 0.1.0-alpha.1

Windows x64 创作预览版，整合 RNCS 世界工坊 0.13、角色工坊 0.3、Reality Studio 1.6 和 World Body Studio Bridge。

## 首次启动

解压到本机可写的 NTFS 短路径（例如 D:\RNCS），保留全部文件。双击 RNCS-Studio.exe，在默认浏览器使用。建议最新版 Edge 或 Chrome，开启 WebGL 2。无需 npm、Python 或外部服务。首启会为本地工作区创建目录联接。托盘图标可重新打开页面、定位输出目录或退出。关闭标签页时服务仍在运行，使用托盘菜单或「文件 → 退出工作台」结束进程。

## 用川原聚落试作

1. 左侧选中望江楼，F 聚焦。W 移动、E 旋转、R 缩放，按住模型中心或拖动三轴，松开时重建。拖动空白区域环绕，右键平移，滚轮缩放。
2. 底部资产双击添加，也可拖到地面。Ctrl+D 复制，Delete 删除，Ctrl+Z / Ctrl+Y 撤销与重做。大纲的眼睛控制是否编入场景。左下视图图层只影响工作视图。
3. 点击项目名编辑种子、地表、雾和协作目标。逻辑图每 4 个模拟步采样一次，拖动时间轴回看第 0–192 步的聚落库存、道路与居民去向。点击节点定位。右侧「根」选类型和层数，「元」看网格和色调，「阶」检查落地、变换和三角面数。
4. 角色工坊中从左上切换居民，点击保存角色，再返回世界并保存工程。已保存的自定义造型随工程构建。未自定义的角色会随世界标识重新派生。
5. Ctrl+S 写入 RNCS-Projects/Current.rncs.json。多项目请用「文件 → 导出工程文件」保留独立副本。打开仅支持同版本川原聚落模板。运行预览使用独立存档，构建目录位于 RNCS-Projects/Builds。分发整个构建目录，Host.cmd 启动本机世界。
6. 「工作区 → 场景、行为与时间轴」投影当前可见物件到 Reality Studio，保留示例工程原有行为、UI 和基础空间体。该工程是单向副本，继续编辑请在原工作台另存。「文件 → 导出统一项目」可导出初始投影。资产创生、角色基因、动画和多人运行图仍用原工作台各自的会话。

## 范围

本版支持一个中心区、最多 256 个手工布景和 13 种生成资产（驿馆详见 INNS.md）。布景改变可见网格，暂不重算居民路线或游戏碰撞。World Body 候选验证使用独立平面和轴对齐的简化体，不含地形、真实网格碰撞和事件授权。随附旧工作台的独立功能可能需要额外的音视频工具或原始证据目录。工作台服务只监听本机，面向可信的本地工程。预览版未签名。

## 从仓库运行

在仓库根目录使用 Node.js 24 执行 npm ci --ignore-scripts、npm run build:world 和 node apps/rncs-studio/server.mjs。浏览器未自动打开时，访问终端所示地址。node apps/rncs-studio/tests/bridge.mjs 检查统一工程。Windows 下使用 python apps/rncs-studio/pack.py 输出目录 构建，python apps/rncs-studio/tests/screen.py 使用已安装的 Chrome 与 Playwright 做交互回归。
## 角色工坊 R9

Studio 服务根路径打开新版工坊，/index.html 保留旧版场景编辑器，供原有离线导出流程使用。角色定制 → 体相 → 动作检视中选择奔跑，点击急停回弹，或选择 0、80、200、500 ms。读数表示局部弹簧通道相对目标的绝对偏移，单位为毫米。头发采用发束权重，衣料采用局部接触近似。附加动态未烘焙到 GLB。

在仓库根目录运行测试，需要 Chrome、Python Playwright、Node 和 esbuild 0.25.10、three 0.180.0。可通过 NODE_PATH 指向独立安装的 node_modules。下列测试共用临时文件，请依次运行。

    python apps/rncs-studio/tests/pose.py
    python apps/rncs-studio/tests/chain_test.py
    python apps/rncs-studio/tests/spring_test.py

独立角色页用 node apps/world-factory/characters/preview.cjs 重建。桌面入口 web/atelier.html 内嵌 R9 快照，修改独立页不会自动刷新这个快照。
