# 世界工坊 0.6.2 · 连续曲线与截面扫掠

供体为 Blender 4.3 的 Curve to Mesh 与 Three.js 0.180.0 的 CatmullRomCurve3。前者参考 https://github.com/blender/blender/blob/v4.3.0/source/blender/blenkernel/intern/curve_to_mesh_convert.cc ，后者使用本地 three 包。引擎源码、编译器和中间测试程序不随运行包分发。

工坊使用开曲线、均匀 Catmull-Rom 插值、闭合正多边形截面及可选端盖。沿相邻切线的平分方向运送截面，顶点共享径向法线，端盖使用独立法线。工坊自行构造截面坐标系与三角化，并在生成时写入原静态网格。桥面碰撞函数沿用原有定义。未覆盖闭合路径、任意截面、重合控制点或极端回折下的自相交处理。

PMC 接受人工归纳的三个标量函数，生成 RCL，并在原生 VM 上验证。连续曲线求值、截面旋转和组网由工坊实现。下列命令从工坊目录运行。重建标量和对照摘要使用 Windows、.NET Framework C#、Python、原生 RCL、TaoX PMC 和本地供体路径。供体适配器只应读取可信的上游版本。

1. python desktop/pmc/curves.py curve_to_mesh_convert.cc THREE_DIR PMC_COMPILER_PY RCL_ROOT
2. blender --background --factory-startup --python-exit-code 1 --python desktop/pmc/blender_check.py
3. node desktop/pmc/compare.cjs THREE_DIR
4. node factory/cli.cjs generate examples/00-storm.json out
5. python desktop/pmc/render.py out/compiled/world.json bridge.png

第 1 步用临时 C# 适配器计算各组面角索引摘要。第 2 步由 Blender 4.3.2 实际创建节点图，对照同一批摘要。第 3 步检查工坊面角索引，直接调用 Three.js 对照采样点，并检查三角形方向。拓扑对照不涵盖 Blender 顶点位置或材质。第 5 步使用 Playwright 和 Chrome SwiftShader，从桥头导出 1280×720 的静态画面，在出生点八个方位进行 480×270 剔除对比。
