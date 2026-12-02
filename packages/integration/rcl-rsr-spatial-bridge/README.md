# RCL → RSR Spatial Command Bridge

`@taowind/rcl-rsr-spatial-bridge` is the explicit candidate-only lowering seam between the existing RCL native authority plan, the Kernel command envelope, and the existing RSR/VSR engine session.

The current RCL compiler does not have a first-class typed spatial command primitive. Until that gap is resolved, a bounded RCL source may declare commands through the `rncs.spatial.command.<alias>.*` facet namespace. The RCL control plane validates those declarations into `rncs.rcl-spatial-command-plan.v0.1` and the rooted `rcl.physical-command-profile.v0.1`; this package verifies those roots, creates a candidate `rncs.entity-command-batch.v0.1`, and lowers it to the existing `SpatialCommand` path.

```text
RCL native self-host execution
  → rooted RCL spatial command plan
  → candidate Kernel entity command batch (source/profile/target roots)
  → explicit candidate lowering receipt
  → existing RSR/VSR engine session
  → candidate simulation and replay
```

Profile `0.1.0` covers `patch-heightfield` and `set-velocity`. Plans containing `set-joint-motor` use `0.1.1` and bind its profile root in the RCL source evidence. The motor command names the RSR hinge with `joint_id`, takes a signed integer `motor_speed_mdeg_per_second`, and accepts an optional nonnegative integer `max_motor_torque` in native solver units. RSR applies the command and the authored hinge limits. VSR presents the resulting candidate state. Canonical commits require explicit RNCS authority.

Plans containing `apply-impulse` use profile `0.1.2`. Each command names a dynamic RSR body with `body_id` and supplies the signed integer components `impulse_x`, `impulse_y` and `impulse_z`. RSR applies the linear impulse at the body's center on the declared tick and computes the velocity change using the body's inverse mass.

Plans containing `teleport` use profile `0.1.3`. Each command names an RSR body with `body_id` and sets its position in millimeters with `position_x`, `position_y`, and `position_z`. Supply all three `rotation_x_mdeg`, `rotation_y_mdeg`, and `rotation_z_mdeg` fields to set its rotation in millidegrees. When they are omitted, the command preserves the body's rotation at the time of relocation.

An `apply-impulse` declaration with `world_point_x`, `world_point_y`, and `world_point_z` uses profile `0.1.4`. The point is expressed in world-space millimeters. For a body with authored `inertiaQ`, RSR applies inverse inertia in the body's current orientation and stores the resulting angular velocity in the candidate snapshot.

Plans containing `set-listener` use profile `0.1.5`. The command names an RSR listener with `listener_id` and sets its world position in millimeters with `position_x`, `position_y`, and `position_z`. Supply all three `forward_x_q`, `forward_y_q`, and `forward_z_q` fields to update its forward vector in millionths. Omit them to preserve the current forward vector. The command updates the listener on the declared replay tick.

Plans containing `move-character` or `jump-character` use profile `0.1.6`. Both target an authored `character_id`. Movement requires `direction_x_q`, `direction_y_q`, and `direction_z_q` in millionths and accepts an optional `speed_q` multiplier.

Plans containing `set-angular-velocity` use profile `0.1.7`. The command targets a rotatable dynamic or kinematic `body_id`. It takes signed integer `angular_velocity_x_mdeg_per_second`, `angular_velocity_y_mdeg_per_second`, and `angular_velocity_z_mdeg_per_second` values. RSR replaces the body's angular velocity before integration on the command tick. Three zero values clear the current angular velocity.

Profile `0.1.8` adds `apply-angular-impulse` for rotatable dynamic bodies with authored `inertiaQ`. It takes the signed integer fields `angular_impulse_x_micro_newton_meter_seconds`, `angular_impulse_y_micro_newton_meter_seconds`, and `angular_impulse_z_micro_newton_meter_seconds`. RSR uses the body's current orientation and inertia tensor to add angular velocity. Linear velocity is preserved by the command.

```bash
npm test --workspace @taowind/rcl-rsr-spatial-bridge
```
