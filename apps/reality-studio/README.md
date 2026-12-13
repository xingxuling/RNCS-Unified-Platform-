# Reality Studio v1.6

**资产创生与统一制造原生版**：将 RAGF v0.5 资产生产与角色基因 Provider、RSR v0.9 稳定具身和 VSR v0.8 完整 PBR 投影接入同一制造环境。

## Character Genome Forge v0.1

运行中的 Studio 服务在 `/character-genome.html` 提供角色基因工作台。控件直接调用 Character Genome Runtime 与 Phenotype Compiler，中央视口绘制生成网格，右侧显示影响范围、验证、证据、谱系和许可证，并可把同一个封存 Character Asset Family 绑定到 Anime Forge。这是实时工作台，不是静态页面。

## 核心闭环

```text
资产意图
→ balanced / mobile / cinematic候选
→ 真实网格、材质、Prefab和物理预览
→ 选择或定点再生成
→ 严格连续性验收
→ 放入场景
→ 自动建立RSR身体与角色绑定
```

## 启动

```bash
node src/cli.mjs serve
```

打开 `/asset-forge.html` 使用资产创生工作台；或运行：

```bash
npm run asset-forge-demo
```

离线入口：`Reality_Studio_v1.5_资产创生工作台_离线版.html`。

## 增量资产数据库

v1.4 资产数据库把源目录扫描、变化计划、稳定资产身份和内容寻址缓存
接成一条可审计的重导入链：

```bash
npm run asset-database-plan
npm run asset-database-sync
node src/cli.mjs asset-database-watch --project examples/冰境试炼.unified-project.json \
  --source-root examples/assets --auto-sync --duration 10000
```

变更计划和同步回执只携带源根 ID、相对路径和内容哈希；本地缓存文件不会
被再次当成项目资产扫描，删除的源文件会保留为 `missing` 记录等待修复。

运行时加载现在也使用同一份内容寻址缓存：

```bash
npm run asset-stream
node src/cli.mjs asset-stream --project examples/冰境试炼.unified-project.json \\
  --cache-dir output/asset-cache --assets asset:local:<id>
```

`asset-stream` 会把资产记录、依赖图和缓存 payload 转成 VSR
`vsr.spatial-asset-streaming.v0.1`，按依赖优先异步读取，校验字节 SHA-256，输出
`asset_streaming_receipt`。缓存缺失、哈希错误和被依赖阻断都会进入收据，不会被
静默当成已加载；它是 RNCS 的运行时加载边界，浏览器 fetch、GPU 上传和平台缓存
策略仍由具体执行器实现。

## 受控运行时热更新

统一会话提供 RNCS 边界内的行为程序热更新事务。候选先在当前 tick 和实体
状态上生成，经过程序校验与确定性重放后才可授权和提交；未提交候选不会改变
当前运行态，提交会保留 tick、实体变量和可验证的状态根。

```text
live-update propose
→ deterministic simulation
→ explicit resolver authorization
→ explicit commit confirmation
```

服务端统一会话命令使用 `live-update`，`phase` 依次取 `propose`、`authorize`
和 `commit`；提交请求必须带 `confirmed: true`。当前 v0.1 范围是行为程序的
JSON 点路径 patch，候选过期时会因项目根、程序根或运行态根变化而拒绝提交。

## 验证

```bash
npm test
npm run verify:v15
```

## 诚实边界

内置RAGF Provider用于验证资产生产协议和运行时闭环，不等同于电影级模型、专业重拓扑、复杂UV、面部绑定、布料或动作捕捉。外部生成模型和DCC仍需通过Provider接入。

### 空间回放 HTTP 接口

从 Studio 主页进入「场景编辑器」（`/index.html`），在「三维具身」视图选择「检查回放档案」。打开导出的空间回放 JSON 后，可拖动时间轴或逐刻查看已校验的参考画面、状态根、帧根与因果根。

在同一视图选择「开始录制」，推进场景并执行动作，然后选择「保存回放」下载档案。

通过本地 `POST /api/unified/session/command` 操作空间回放。请求携带 `session_id`、下表的 `command` 和对应字段。

| Command | 请求字段 | 返回内容 |
|---|---|---|
| `spatial-replay-create` | `options` 中传入 `ticks`、`checkpointEvery` 和 `commands` | 当前空间状态生成的回放包 |
| `spatial-replay-record-start` | 可选 `options.label` 和 `options.checkpointEvery` | 录制 ID 与起止 tick |
| `spatial-replay-record-finish` | `recording_id` | 已逐刻核对状态根的回放包 |
| `spatial-replay-record-cancel` | `recording_id` | 取消收据 |
| `spatial-replay-sample` | `bundle` 和绝对 `tick` | 校验状态及该 tick 的状态、帧与因果数据 |
| `spatial-replay-open` | `bundle` | 完整校验后返回 `bundle_root`、`first_tick` 和 `last_tick` |
| `spatial-replay-seek` | `bundle_root`、区间内的绝对 `tick`，可选 `preview: true` | 默认返回完整采样。预览返回场景及同一份根哈希收据 |
| `spatial-replay-close` | `bundle_root` | 关闭收据 |
| `spatial-replay-branch` | 父 `bundle` 和含 `fromTick` 或 `fromCheckpoint` 的 `options` | 分叉回放包 |
| `spatial-replay-compare` | `left`、`right` 和可选的 `options.atTick` | 状态与帧差异 |
| `spatial-replay-verify-branch` | `parent` 和 `branch` | 分叉来源校验收据 |

客户端保存与传回生成的回放包，以便在另一个会话继续检查。每个 Studio 会话可以打开一个回放包，成功打开新包会替换旧包。打开后可按任意顺序反复查看区间内的 tick，直到关闭。查看、分叉和比较均使用独立于实时场景的状态。

录制从实时场景当前 tick 开始，捕获随后推进的刻及实际执行的命令。回放包记录每刻的状态根，加载时会逐刻校验。重置、恢复快照、变更物理配置或撤销项目历史会结束当前段。已录制的片段可以导出，后续操作从新的运行状态继续。
