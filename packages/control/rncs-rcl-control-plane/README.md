# RNCS RCL Control Plane v0.2

将 RNCS 的 11 个核心语义模块编译为单份 AOT RCL 控制平面：Core、RFE、AAF、Reality Branch、Reality Behavior、ICAR、CNP、Living Artifact、HNAC、Runtime Registry 与 Gateway。

RCL native self-host compiler 现在是该控制平面的生产编译权威；JavaScript 只作为 reference parity oracle，旧 JavaScript/Python/Rust 实现继续作为 Provider/adapter。控制平面可通过长驻 daemon 或 `librclvm` 同进程热执行，提交回执记录 compiler artifact、bytecode、domain state 与 parity 证据。

空间命令通过 `rncs.spatial.command.<alias>.*` facet 声明，由 native RCL 提取为 `rncs.rcl-spatial-command-plan.v0.1`，并绑定 `rcl.physical-command-profile.v0.1` 根。Profile `0.1.0` 支持 `patch-heightfield` 和 `set-velocity`。包含 `set-joint-motor` 的计划使用 profile `0.1.1`，提供 `joint_id`、以毫度每秒表示的有符号整数 `motor_speed_mdeg_per_second`，以及可选的非负整数 `max_motor_torque`（RSR 求解器参数）。`@taowind/rcl-rsr-spatial-bridge` 把来源、profile 和目标根写入 `rncs.entity-command-batch.v0.1`，交给 RSR 执行候选仿真与回放。

包含 `apply-impulse` 的计划使用 profile `0.1.2`。命令通过 `body_id` 选择动态刚体，以 `impulse_x`、`impulse_y`、`impulse_z` 提供三个有符号整数分量，由 RSR 在命令 tick 按物体质量计算速度变化。

包含 `teleport` 的计划使用 profile `0.1.3`。用 `body_id` 选择刚体，用 `position_x`、`position_y` 和 `position_z` 指定毫米坐标。可同时提供 `rotation_x_mdeg`、`rotation_y_mdeg` 和 `rotation_z_mdeg`，以千分之一度指定旋转。省略这三个旋转分量时，RSR 在移动瞬间沿用刚体的当前旋转。

当 `apply-impulse` 同时提供 `world_point_x`、`world_point_y` 和 `world_point_z` 时，计划使用 profile `0.1.4`，并在指定的世界坐标施加冲量。点坐标以毫米计。刚体设置 `inertiaQ` 后，RSR 会按当前姿态变换惯量并计算角速度变化。

包含 `set-listener` 的计划使用 profile `0.1.5`。用 `listener_id` 选择监听器，用 `position_x`、`position_y` 和 `position_z` 指定毫米坐标。可同时提供 `forward_x_q`、`forward_y_q` 和 `forward_z_q` 更新朝向，方向分量采用百万倍定点整数。省略三个方向分量时，监听器沿用当前朝向。

包含 `move-character` 或 `jump-character` 的计划使用 profile `0.1.6`，由 `character_id` 选择 RSR 角色。移动需要 `direction_x_q`、`direction_y_q` 和 `direction_z_q` 三个定点分量，`speed_q` 是可选的非负移动速度倍率，`1000000` 表示默认速度。RSR 使用 XZ 平面方向控制移动。跳跃由 RSR 的接地判定和跳跃缓冲规则执行。

```bash
npm test
npm run demo
npm run benchmark
```

当前边界：尚未迁移底层数据库、网络、GPU、文件系统和设备驱动；这些应继续作为 Provider。
