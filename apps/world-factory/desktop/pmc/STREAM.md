# 0.7.0 · 分区生成与几何簇

本次把 PCG、World Partition 和 Nanite 的有限机制组合到同一套运行逻辑中。供体为本机 UE 5.9.0 CL 61469031。运行包不包含 UE 源码或二进制。

## 根

180 米区域内设置 12×12 格。每格 4×4 个候选点，按 2×2 小组形成最多四簇。根网格始终驻留。工坊按最密格的实际点数、每点三角形上界和每顶点 48 字节计算页长 P。设根网格字节 R、顶点缓冲预算 B、单帧上传上限 U、静止后允许帧数 F。可用页数由内存和时间同时约束。

- L = min(3, floor(U/P))
- M = min(floor((B-R)/P), F×L, 144)
- 在 (2r+1)² ≤ M 下取最大的非负整数 r。无解则拒绝分配。

默认 B 为 2 MiB，U 为 166000 字节，F 为 9。仅约束该装饰层的顶点缓冲及细节上传量，不涵盖首次根网格上传、JS 堆、纹理、阴影、主场景或整个进程。

## 元

PCG 用格点坐标和区域种子确定独立随机序列，执行密度淘汰、格内偏移、高程投影、坡度及建筑避让。World Partition 提供居中网格坐标映射。几何页按距离排序，离开窗口的页槽回收到池内，不反复创建 WebGL 缓冲。每个可见簇选择一个表示，缺页使用根网格。当前仅覆盖装饰植物与晶簇，不能改变碰撞、存档或 NPC 行为。

## 阶

每帧依次更新驻留集、上传最近的待加载页、分别为主视图与倒影计算误差、选择绘制区间。Nanite 部分采用叶节点的父误差与最小误差判定。工坊以包围球距离区间近似投影边界，细节误差取零，父误差是造型尺度估算。切换使用 4 和 4.6 像素的滞回，单步超过半格时清除旧选择。该实现是两级 CPU 选择和 WebGL 绘制，未移植 Nanite 的完整图结构、硬件光栅器或虚拟纹理。高分辨率远处仍可能受驻留窗口约束。

## 复验

在源码根目录执行。重建供体对照需要可信的本地 UE Engine 目录、TaoX PMC compiler.py、RCL 原生工具链、Zig 0.16 Windows x64。

1. python desktop/pmc/stream.py UE_ENGINE PMC_COMPILER_PY RCL_ROOT
2. python desktop/pmc/stream-oracle.py UE_ENGINE ZIG_EXE
3. npm test
4. node factory/cli.cjs generate examples/00-storm.json out
5. node factory/cli.cjs verify-stream out/compiled/world.json
6. python desktop/pmc/stream-render.py out/compiled/world.json

PMC 编译人工抽象的密度、边界与叶节点规则。第 2 步使用临时 C++ 类型适配器和着色器标量条件，测试随机序列、网格坐标、给定误差输入的叶节点决策。没有启动完整 UE 编辑器或执行 GPU 着色器。第 3 步复验两种环境、三个区域的缓存、回收与重建。第 6 步通过 Chrome SwiftShader 比较固定时间、同一镜头跨格往返的 RGBA 画面中 RGB 三通道，分辨率 480×270。该项只检验静态场景。
