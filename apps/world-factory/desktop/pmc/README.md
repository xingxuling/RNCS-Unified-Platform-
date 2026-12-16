# 世界工坊 0.6.1 · 静态场景可见性

供体为本地 Three.js 0.180.0 的 Frustum.intersectsBox。extract.py 检查供体方法形状，再把人工抽象的选角和负距离判定交给 TaoX PMC 生成 RCL。原生编译器和虚拟机验证 34 个整数样本。Web 端使用从这两条 reckon 表达式生成的 JavaScript，浮点向量、相机平面、分组与批量绘制由工坊实现。运行游戏无需 Three.js、Python 或 PMC。

每 96 个连续三角形生成一个包围盒。主相机和倒影独立求交。随风摆动的顶点按着色器振幅放宽边界，其他特殊动画块保守保留。保持原有绘制顺序，最多留下 24 个连续区间。可用时使用 WEBGL_multi_draw，其他环境逐区间绘制。阴影烘焙和动态角色继续完整提交。

在工坊根目录运行以下命令。重建标量判定需提供本地供体、PMC 和原生 RCL 路径。仅跑渲染对比需要 Python Playwright 与 Chrome。

```sh
python desktop/pmc/extract.py THREE_DIR PMC_COMPILER_PY RCL_ROOT
node desktop/pmc/oracle.cjs THREE_DIR
node factory/cli.cjs generate examples/00-storm.json out
python desktop/pmc/render.py out/compiled/world.json
```

oracle.cjs 对照 64 个相机与 32768 个随机盒。render.py 在同一出生点取八个朝向，逐像素比较关闭和开启剔除后的静态画面。测试记录为 render.json。它测量提交量，不测整帧耗时或硬件吞吐。
