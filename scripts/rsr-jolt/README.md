# RSR and Jolt Physics differential

The probe compares free fall, a sphere resting on a box, both stops of a driven hinge, and the motion of two different masses under the same linear impulse. It samples both engines for 120 ticks at 60 Hz. It also replays RSR from a serialized impact checkpoint and checks each subsequent state root.

The fixtures use matching gravity, dimensions, hinge limits, commanded angular velocity, masses and impulse vectors. Each engine uses its native motor torque parameter. The checks allow Jolt's transient hinge overshoot and compare the settled stops after each direction of drive. The receipt records the fixtures, tolerances, observations, Jolt source revision and executable SHA-256. This comparison covers selected physics cases under the current World Body verification verdict.

Build with a clean Jolt Physics `v5.3.0` checkout and CMake 3.20 or later. The CMake target checks the source commit before building the external reference.

```bash
git clone --branch v5.3.0 --depth 1 https://github.com/jrouwe/JoltPhysics.git /tmp/jolt-v5.3.0
cmake -S scripts/rsr-jolt -B /tmp/rncs-jolt -DCMAKE_BUILD_TYPE=Release -DJOLT_SOURCE_DIR=/tmp/jolt-v5.3.0
cmake --build /tmp/rncs-jolt --parallel
npm run verify:rsr-jolt -- /tmp/rncs-jolt/rncs_jolt_probe
```

The default receipt path is `artifacts/rsr-jolt.json`. Pass a second argument to choose another path. The command exits with an error when an observation falls outside its declared tolerance.
