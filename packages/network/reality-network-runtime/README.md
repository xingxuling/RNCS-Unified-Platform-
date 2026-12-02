# Reality Network Runtime v0.2.0-alpha.1

网络运行时现在直接复用 RSR v0.7 权威状态协议：

- `rsr.authoritative-state.v0.7` 完整快照与增量；
- 基线不匹配增量隔离，等待完整快照恢复；
- AAF delegation、客户端预测、重演、丢包与乱序故障注入；
- VSR v0.6 可直接消费网络权威包进行时间投影；
- Iris 风格 Observer Relevance View：按空间半径、语义标签、因果/焦点主体和对象预算生成确定性观察者视图；视图只读，不改变 RSR 权威快照；
- RFE 网络证据、RBF 恢复候选与 Gateway v0.3 调用。
- URRF/Reality Transport Fabric semantic seam：Loopback 将 `input/ack/rejection/delta/snapshot` 分别映射为 `CONTROL/ACK/NACK/STATE_DELTA` candidate packets，保留 profile/packet/fabric roots；该绑定不获得 canonical world write authority。
- `network.session-checkpoint.v0.1` 候选：复用 RSR `SpatialEmbodimentWorld.fromSnapshot()`、玩家绑定、AAF delegation、未消费输入、幂等序列、收据和有限 authority history，在新 Runtime/Node 进程边界恢复同一 State Root；checkpoint 只有完整性根，不授予 commit 或生产恢复权。
- Node-only `@taowind/reality-network-runtime/node` 暴露 `NetworkSessionCheckpointStore`，复用共享 `@taowind/rncs-durable-store` 的临时文件同步、原子 rename、目录同步、主文件优先恢复和故障注入；Network 自己仍负责 checkpoint 验证、语义 receipt 与 authority 边界。

```bash
npm test --workspace @taowind/reality-network-runtime
npm run benchmark --workspace @taowind/reality-network-runtime
npm run demo:network
```

观察者相关性入口：`pullObserverView({ sessionId, observerId, position, radius, semanticTags, causalBodyIds, focusBodyIds, maxObjects })`。
它返回 `sourceStateRoot`、`authorityFrameRoot`、选中对象、优先级和 `viewRoot`；这是复制/呈现前的相关性合同，不是客户端权威状态替代品。

`HttpAuthorityClient.tick(n)` 会处理批次中每个已执行输入的确认，并在增量缺少基准帧时用批次末尾的已验证快照收敛。恢复已有会话时，`join()` 使用服务端返回的 `nextInputSequence` 继续分配编号。Loopback 重试已执行的输入会收到绑定当前权威快照的确认，仍在等待执行的输入会继续留在队列中。

`HttpAuthorityClient.delta()` 随请求发送客户端最近确认的 tick 和状态根。服务端保有基准时可跨多刻返回增量，基准不可用时客户端改取完整快照。两种情况下都校验收到的状态，并在已确认状态上重新应用尚未确认的本地输入。

传入 `{compact: true}` 可请求只含 RSR 增量与网络收据的 `network.delta.rsr.v0.1`。Headless HTTP 客户端可用 `representation=rsr` 加上 `base_tick` 和 `base_state_root` 请求同样的格式。

轮询时，客户端也发送最近确认状态的 ETag。若 tick、状态根和 ETag 均与权威端相同，服务端直接返回 `304`，客户端返回 `{packet: null, applied: null}`。
HTTP 输入响应丢失后，可调用 `retryPendingInputs()` 重发原始输入和序号。服务端会返回该输入的排队状态或已执行确认。
客户端并发调用 `join()` 时，以最后发起的加入请求为准。新会话加入后，旧会话迟到的 HTTP 响应仍返回给原调用方，客户端只用当前会话的响应更新预测和同步指标。
客户端插值读取经过验证的 RSR 快照，并在确认、增量和恢复后更新。外推使用服务器的 tick 频率，对象的出现和移除遵循插值延迟。
每个权威 tick 的 `rejectedInputRoot` 按接收顺序记录上一 tick 完成后产生的拒绝回执。会话从该时间点的 checkpoint 恢复时，下一 tick 生成同一拒绝根。

创建会话时可传 `historyTicks`，把完整快照和增量的保留窗口限制在最近的指定 tick 数。检查点会保存窗口设置。恢复时传入新的窗口可调整后续保留范围。

会话候选恢复入口：

```js
const checkpoint = runtime.createCheckpoint({sessionId});
const recovered = new RealityNetworkRuntime();
await recovered.createSessionFromCheckpoint({checkpoint});
```

持久化候选入口（仅 Node 环境）：

```js
import {NetworkSessionCheckpointStore} from '@taowind/reality-network-runtime/node';

const store = new NetworkSessionCheckpointStore({filePath: '/absolute/path/session.json'});
await store.save(checkpoint);
const {checkpoint: restored, receipt} = await store.recover();
```

传入 `sessionId` 可将文件限定到指定会话。保存、读取和恢复都会验证会话 ID，恢复只会提升属于该会话的有效临时文件。

这条路径已用序列化 JSON、独立 Node 进程、临时文件同步/原子 rename、主文件优先和注入式故障恢复验证；它仍不是实际断电、WAN failover、TLS、跨节点 leader 选举、密钥托管或生产会话恢复证明。共享存储只提供候选 artifact 持久化能力，不授予 canonical state 写权限。带 Studio Network Compilation 的 checkpoint 只保存 source roots，恢复时必须重新提供并验证原始 compilation。Loopback 的 URRF binding 也不是 WebSocket/UDP/QUIC/TLS 或真实第二网络证明。
