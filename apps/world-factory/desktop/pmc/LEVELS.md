# 0.6.3 · 屏幕空间细节

源自本地 UE 5.9.0 CL 61469031 的 SceneManagement.cpp 中 ComputeBoundsScreenRadiusSquared 与 ComputeStaticMeshLOD。按视口投影和包围球计算投影半径平方，以屏幕直径阈值确定细节层次。运行时由工坊独立实现。只迁移两档静态网格决策，没有集成 Nanite 或 UE 运行库。压缩包不含 UE 源码或二进制。

## 工坊的调整

PMC 把人工抽象的阈值规则编译到 RCL。投影运算和简化网格由工坊生成。树木阈值 0.11，扫掠构件阈值 0.16。回到高细节时要求投影直径比降档阈值大 20%，使边界附近来回移动时档位保持稳定。主视图和倒影分别记忆档位。已被部分剔除的构件保留原范围。静态阴影仍用全精度网格。无 WEBGL_multi_draw 或区间过多时回退到原有绘制路径。

## 复验

在工坊根目录运行。源码比对仅适用于可信本地安装，需自备 UE、Zig 0.16 Windows x64、PMC 与 RCL。UE_ROOT 指安装中的 Engine 目录。测试把本地的两个 C++ 函数体放到最小类型适配器中短暂编译，完成对照后释放，未启动编辑器。用例采用两档、最小档 0、缩放因子 1。滞回是工坊附加规则，单独测试。

1. python desktop/pmc/project.py UE_ROOT PMC_COMPILER_PY RCL_ROOT
2. python desktop/pmc/ue-check.py UE_ROOT ZIG_EXE
3. npm test
4. node factory/cli.cjs generate examples/00-storm.json out
5. python desktop/pmc/render.py out/compiled/world.json bridge.png
6. python desktop/pmc/levels-render.py out/compiled/world.json

第 5 步关闭分级，对照视锥剔除。第 6 步在开启剔除的前提下对照细节切换。使用 Chrome SwiftShader、480×270、出生点八个方向以及桥头镜头，保持固定时刻和相机。九个主视图合计提交量 622328 降至 544236。最大单镜头平均每通道绝对误差约 0.0362（0 到 255）。新加静态顶点缓冲 646272 字节。多绘制扩展把多个区间作为一个 API 请求发送，不保证底层绘制次数或帧时间下降。未测试硬件 GPU 帧率。
