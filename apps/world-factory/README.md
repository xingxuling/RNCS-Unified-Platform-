# RNCS 多人世界工坊 0.13.0

角色工坊 0.3.0 新增「形态」。选择四足或六足灵兽，调整体型、步幅与毛色，在动作排练中查看步态。保存后返回世界。旧外观默认沿用人形。

新建川原聚落后从角色工坊进入「根系」，选择族群、地域和职业。可输入静止骨架的两个目标尺寸反求比例。角色 GLB 自带可回读的造型参数，详情见 characters/README.md。

## 0.11.0 本机角色工坊

使用 00-auto.json 或 00-bank.json 生成独立世界，启动房间并加入。点击顶部「角色工坊」，选择居民，调节外观后点「保存角色」。切回世界可见新造型。外观保存在当前浏览器和站点下，同一房间的其他设备不会自动收到修改。形象库支持 JSON 和 GLB 导出。离线单页与房间不共享存储，可用 JSON 迁移。详见角色工坊说明。

## 0.10.0 川原聚落

默认 00-auto.json 川原聚落。在桌面编辑器中修改 goals.settlement.resources（8 到 48 的整数），生成独立世界、启动房间、进入世界。保持 seed 不变可比较同一高度场。资源影响建站数量、仓容、初始物资、居民和道路。切换到 00-bank.json 可复验固定四站封路。详见 factory/SETTLEMENT.md。

## 0.9.0 河岸驿路

选择 00-bank.json，沿路可看到三名居民出发、往返。每完成两次访问，目的地增加一层塔饰和一个种植盆，最多四组。生成前可将 goals.bank.closed 从 -1 改成 0、1、2，分别关闭从出生端起的第一、二、三段。原有定时调度和玩家规则仍独立执行。详细说明见 factory/BANK.md。

## 0.8.0 河谷与居民

选择 00-living-valley.json。打开 RNCS-World-Factory.exe，点击「生成独立世界」「启动房间」「进入世界」。在水源、堰口、花园之间移动，查看居民的库存决策。地形、建筑、道路、河面共用区域几何页预算，居民按距离调节模型精度。详见源码 desktop/pmc/WORLD.md。

## 0.7.0 植被与晶簇分区生成

默认世界的过云桥两岸有新增植物，轨道世界生成晶簇。玩家移动时，工坊在当前 180 米区域内按位置更新细节页。暂未加载的簇显示简化形态。该层为装饰物，不改变碰撞或服务器库存。

生成后可用 `node factory/cli.cjs verify-stream 输出目录/compiled/world.json` 复算中心区细节页，与 compiled/stream-acceptance.json 对比。便携版使用 runtime/node.exe 代替 node。浏览器的 RNCSPlay.diagnostics().streaming 包含当前分区、已驻留页、待加载页、回收数和绘制统计。详见源码 desktop/pmc/STREAM.md。

## 0.6.3 屏幕空间细节切换

树木、飞檐与桥栏随相机投影大小切换细节。支持 WEBGL_multi_draw 时自动启用。近处保留完整网格，远处减少曲线采样与截面边数、跳过细枝。阴影、行走高度与存档逻辑保持原有规则。运行无需 UE。复验说明位于源码的 desktop/pmc/LEVELS.md。

## 双汛期保供

在 Windows 解压后打开 RNCS-World-Factory.exe，选择 00-storm.json。依次点击「生成独立世界」「启动房间」「进入世界」。第二位玩家使用另一个浏览器配置文件加入同一地址。打开世界目标，两人签署同一项选择。第五轮三地均分，第十轮山井蓄水。可以先按推荐路线走，再试试延迟调配。

根约束是各地容量、连通关系和总库存守恒。元操作包括主动调配和自然流转。阶目标指定各时刻的库存范围。中断只取消本次主动调配，自然流转照常推进，已尝试的调配仍计入代价。

在 goals.order.resilience 里，budget 表示最多允许的中断次数（1 到 4 且不超过回合数）。failAttempts 给出严格升序的演练编号，按调配尝试计数，等待不计数。默认 [1,3]。求解器仅使用预算，逐步比较成功与中断两种结果，选取最坏情况下尝试数最少的方案。房间按演练编号执行，读档从双签历史重算。故意偏离推荐可能失去保证，只有连无中断路径也不存在时才判定失败。

把两个里程碑改到第 1、6 轮，点击「最小顺延并生成」。工坊按顺序尝试统一顺延 0、1、2… 轮，保留相邻目标间隔，最迟第 24 轮。只处理初态无可行轨迹的情况。这个例子最早能在第 3、8 轮实现。原规格不会被修改。

命令行可使用 `node factory/cli.cjs repair-order input.json output/repaired`。生成目录的 compiled/order-acceptance.json 记录独立正向验算及演练路径，compiled/world.json 的 order.proof.resilience 记录各预算的代价和分层摘要。该保证只适用于所定义的离散调配模型。

## 从仓库运行

在工坊源码目录使用 Node.js 24。生成目录可单独复制给另一台装有 Node.js 24 的主机。

```sh
cd apps/world-factory
npm test
node factory/cli.cjs generate examples/00-connected-world.json output/connected-world
node factory/open-world.cjs output/connected-world
```

打开终端显示的地址，用两个浏览器配置文件分别加入。按 Ctrl+C 保存并退出，再运行最后一条命令可恢复进度。

## 构建 Windows 便携版

在仓库根目录使用 Windows x64、Python 3.11、Node.js 24 和 .NET Framework C# 编译器。

```powershell
python apps/world-factory/desktop/build.py dist/RNCS-World-Factory-0.6.0
```

命令会在新目录内编译桌面程序并随包带上本机的 Node.js。使用 `--node` 可指定另一份 Node.js 24 可执行文件。双击目录里的 `RNCS-World-Factory.exe` 即可开始。

## 世界目标和运行手册

默认的「00-connected-world.json」用 `goals.routing` 声明要生成的库存调度族、目标置换、等容量地点、一个空缓冲口和允许的连接。工坊逐层求出缺失调度，寻找物理连接数最少的解，再从阶方程逆求玩家行动。把 `mode` 设为 `exact` 会同时检查缺少和多出的调度。每轮结束都要求缓冲口归零。生成物的 `compiled/cycle-acceptance.json` 记录实际运行时对全部干净输入的检验。

单独求解可运行 `node factory/cli.cjs solve-cycle routing.json`。输入为规格的 `goals.routing` 对象。每个地点用零起始索引表示，缓冲口排最后。`destination[i]` 是地点 i 的最终去向。求解器支持 2 至 5 个可见地点、各口容量 1 至 4。`fixed` 为必须保留的无向连接，`available` 为允许使用的连接，`maxLinks` 是工程约束。带预算的失败回执列出具体缺失调度。运行 `node factory/cli.cjs verify-cycle 生成目录/compiled/world.json` 可在生成后重验。

选择「00-world-order.json」可直接生成一座按阶方程验收的世界。输入包含库存容量、世界自然变化的观测，以及指定回合必须满足的目标。工坊反求相容的初态和可行操作，再用独立的正向核验器计算全部状态的结果。生成后的「compiled/order-acceptance.json」保存每层逆像和一条可复演轨迹，「compiled/order-witness.rcl」可在原生 RCL 上运行。

两位玩家加入后，点击画面左侧的「世界目标」。一人提议，另一人签署，共同推进一轮。走近库存地点后按 G，会优先显示从当地出发的调配。「推演这个选择」显示下一轮库存，以及余下目标是否仍可达。达成最终目标会打通一个实际世界区域。库存、已签名提案和目的地状态共用房主存档。世界仍实时运行地形场与生态，受目标约束的库存按共同签署的轮次演化。

命令行入口为 `node factory/cli.cjs generate 目标.json 新目录`。复验已生成的世界可使用 `node factory/cli.cjs verify-order 新目录/compiled/world.json`。输入目标允许时间、库存区间与总量约束，世界规则由观测反求。观测不足会返回能区分规律的输入，无相容初态会返回各层逆像的大小。

## 其他已支持的世界目标

浏览器用房主同步的位置计算远端角色的步幅、静止呼吸和起停过渡。绘制时会在相邻姿势之间连续采样，两个世界可复用同一份角色数据。该后端只改变客户端表现。独立领取、交付和房主恢复使用原有的共享状态。

「07-river-ward.json」可直接用作第一座世界。其输入列出库存变化前后的读数。工坊反求能解释这些读数的转运顺序，再把转运关系用于生成仓亭和步道。进房后，左下角显示最近仓亭及距离。走近可按 G 取货，携货走到另一座仓亭再按 G 交付。F 打开当地手记。地图上的浅金色方点是仓亭，连线是供货关系。房主会按实际位置判断库存操作。

在 `goals.dynamics.observations.rows` 中，`before` 和 `after` 按 `stocks` 顺序填写库存，`steps` 表示间隔演算步数。`after` 可用 `null` 表示未观测。每行独立重置至指定初态。工坊在公开的容量、操作数量、单次流量和搜索预算内枚举有序转运。候选、剩余误差、最短性范围和能区分候选的输入保存在 `compiled/world.json` 的 `dynamics.evidence.observations`。预算耗尽时，结果会标明枚举进度。

工坊接受可编辑的世界规格，求解多人协作、物质生产和场传输规律，生成能独立启动的世界目录。在 Windows x64 上解压整个发布包，打开 `RNCS-World-Factory.exe`。发布包内含 Node.js 24.15.0，玩家端使用支持 WebGL 的浏览器。

## 从规格生成房间

首次使用可从「05-river-basin.json」开始。它要求物资在五步内送达。打开「06-phase-orbit.json」可以要求库存往复振荡。可以独立更换资源、容量、初值、目标、观察范围、主体需求和美术参数。

房主启动后，每位玩家用自己的浏览器加入房间。用 W、A、S、D 移动，拖动画面转身。出生点附近可见根据居民需求和感知范围生成的振翅生物，走近可调查。按 J 打开「因果手记」，观察库存、取出、归还或调拨。拟定一条需要两人签署的调拨规律，再让另一位玩家在自己的手记里签署。到达触发步且具备资源时，房主实际结算，手记会记录数量和时间。居民会记得谁改变过其家园物资，并会在以后的选址中使用这段经验。

在手记里打开「推演场走势」，可预览不同步数和局部脉冲。浏览器校准其可用计算后端，推演发生在本机。声场需要点击声音按钮开启。世界目录中的 `compiled/resident-*.glb` 自带形态动画，可以用 glTF 2.0 查看器打开。浏览器直接根据世界规格重建居民。

## 替换世界规律

`goals.dynamics.stocks` 声明容量和初值。`probes` 接受定时交付及周期振荡的观测目标。`agents` 描述居民的家园、物资目标与可感知的库存。当前求解器在有界搜索内报告误差、候选和失败原因。单向调拨与需要记住方向的反馈环在相同资源和配色下也能产生不同的轨迹。

批量生成命令为 `.\runtime\node.exe factory/sweep.cjs designs/changing-worlds.json my-series 8`。在同一目录重复执行会在已有成果之后继续。工坊一并输出中心场的 JavaScript、WebAssembly、WGSL 和单格 RCL 表达。RCL 文件可交给独立的 RCL 原生服务。

1. 左侧选择示例，或打开自己的 JSON 规格。可以直接编辑种子、协作目标、运输和生产目标、地形和表现参数。
2. 点击「生成独立世界」。右侧显示世界 ID、反演状态和协作目标残差，输出在“文档”目录下的 `TaoWind/RNCS-Worlds`。每次生成都会创建新的文件夹。
3. 点击「启动房间」后，点击「进入世界」。要和同一局域网的其他设备联机，先勾选「允许同一局域网的设备加入」，再启动，把房间列出的局域网地址交给其他玩家。实际连通性取决于本机和网络配置。
4. 房间内用 WASD 移动，在世界手册查看区域、法则依赖和材料工序。靠近标记后调谐；需要多人同时协作的组，要让不同身份的玩家各自抵达一个位置。世界手册会显示当前规格实际要求的人数与顺序。
5. 用「保存并关闭」结束服务。也可将独立世界目录复制给另一位房主，使用里面的 `Host.cmd` 或 `Host-LAN.cmd` 运行。存档与该世界清单绑定。

## 编译什么

| 规格 | 决定的运行行为 |
| --- | --- |
| `goals.transport` | 四个数依次为扩散比例、留存比例、X 与 Y 方向迁移。求解器输出真实更新拓扑与场程序。 |
| `goals.cooperation` | 指定 2–4 个独立参与者，以及同时性、因果深度、持续性目标。输出节点、并行组和前置关系。同一套执行器运行这些关系。 |
| `goals.production` | 可选。输入任意命名商品、初始和目标库存、转换关系及代价。支持一进一出和守恒多投入配方。求解器给出最低代价及同代价下最低步数，无法到达时返回见证；超出搜索预算会明确退出。 |
| `goals.landscape` | 起伏、植被、聚落的连续控制量。地图按访问区域生成，休眠区域会保存。 |
| `palette` 与 `appearance` | 两个现有资产库作为起点。天空、地面色彩、雾和建筑混合比例可独立变化。角色骨骼和扫描材质有明确的外部供体。 |
| `limits` | 可指定 `maxCooperationError` 和 `maxTransportError`。需要严格满足的目标可将相应误差设为 0。 |

四份示例只包含数据。01 和 02 使用同一种子与资产库，分别要求双人同时调谐和顺序接力。03 使用三个独立参与者。04 包含两种材料必须同时具备才能生产的工序。编辑 `resources` 与 `links` 就能替换商品和配方。

## 从资源目标合成规则

在左侧选「从资源目标合成新规则」。编辑资源名、初始库存、目标库存和体验约束，再按「生成独立世界」。这条入口省去填写转换关系的步骤，工坊会搜索能够达成目标的守恒配方并交给同一个世界编译器。生成结果可照常开房。共享库存允许多人接力，每次工序需要的材料、工序能否由一人执行及多人探索节点的参与人数是不同约束。

命令行入口为 `.\runtime\node.exe synthesis/synthesize.cjs synthesis/design-space.json my-invented-world`。源码根目录也可以运行 `npm run world:synthesize -- <请求文件> <新目录>`。可编辑示例与支持的搜索范围见 `synthesis/README.md`。

要检查一座已生成世界的生产进度是否可以压缩，可运行 `.\runtime\node.exe quotient/inspect.cjs my-invented-world/compiled/world.json my-machine`。工具给所有已声明操作保留输入，只观测目标是否完成。它在可达集闭合时输出原状态到商状态的映射和可执行观察器；状态或边预算不足时返回限制原因。这条结论不覆盖库存 UI、玩家身份、网络或三维画面。

## 批量生成与续跑

在解压后的 Windows 工坊目录运行：

```powershell
.\runtime\node.exe factory/cli.cjs generate examples/04-alloy.json my-alloy
.\runtime\node.exe factory/sweep.cjs designs/frontier.json my-catalog 8
.\runtime\node.exe factory/sweep.cjs designs/frontier.json my-catalog 8
.\runtime\node.exe factory/self-check.cjs
```

第一条生成自带运行时的独立目录。第二、三条向同一目录连续写入 8 个行为签名不同的世界。批量模式共享工坊的 Node 运行时；从工坊运行 `.\runtime\node.exe my-catalog/world-000001/server/host.cjs --spec my-catalog/world-000001/compiled/world.json --web my-catalog/world-000001/web --data my-catalog/world-000001/saves` 即可开其中一座。独立分发可用各自的 `source-goals.json` 重新执行第一条命令。设计空间耗尽或超出本轮抽样预算时，程序报告实际新增数量，不会靠改名字填数。

在完整 RNCS 源码根目录也可使用 `npm run world:generate -- <规格文件> <新目录>`、`npm run world:sweep -- <设计空间> <目录> <新增数>` 和 `npm run world:host -- --spec <生成清单> --data <存档目录>`。源码版复验使用 Node.js 24。

## 生成物与边界

`compiled/world.json` 是带目标和约束的清单，`center-field.cjs` 是中心区的独立更新程序，`sector-index.json` 是附近区域索引，`build-receipt.json` 记录共享源码与资源的摘要。地图使用驿站切换，边界几何及场量交换可单独复验。一个生成结果的语义反演成功，不会给该世界授予 3A 质量认证。
