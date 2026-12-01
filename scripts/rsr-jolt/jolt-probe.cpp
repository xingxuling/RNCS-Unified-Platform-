#include <Jolt/Jolt.h>
#include <Jolt/Core/Factory.h>
#include <Jolt/Core/JobSystemSingleThreaded.h>
#include <Jolt/Core/TempAllocator.h>
#include <Jolt/Physics/Body/BodyCreationSettings.h>
#include <Jolt/Physics/Collision/BroadPhase/BroadPhaseLayerInterfaceTable.h>
#include <Jolt/Physics/Collision/BroadPhase/ObjectVsBroadPhaseLayerFilterTable.h>
#include <Jolt/Physics/Collision/ObjectLayerPairFilterTable.h>
#include <Jolt/Physics/Collision/Shape/BoxShape.h>
#include <Jolt/Physics/Collision/Shape/SphereShape.h>
#include <Jolt/Physics/Constraints/HingeConstraint.h>
#include <Jolt/Physics/PhysicsSystem.h>
#include <Jolt/RegisterTypes.h>

#include <iomanip>
#include <iostream>

using namespace JPH;

struct OffCenterImpulseFixture {
    int tick;
    float mass;
    float halfX;
    float halfY;
    float halfZ;
    float turnedYDegrees;
    float offsetX;
    float impulseY;
};

struct ProbeConfig {
    int stepHz;
    int ticks;
    float gravity;
    float fallY;
    float restY;
    float sphereRadius;
    float hingeLimitDegrees;
    float motorDegreesPerSecond;
    int reverseMotorTick;
    float penetrationSlop;
    float motorTorqueLimit;
    int impulseTick;
    float lightMass;
    float heavyMass;
    float impulseX;
    float impulseY;
    float impulseZ;
    OffCenterImpulseFixture offCenterImpulse;
};

int runProbe(const ProbeConfig &config) {
    constexpr ObjectLayer isolated = 0;
    constexpr ObjectLayer solid = 1;
    BroadPhaseLayerInterfaceTable broadphase(2, 1);
    ObjectLayerPairFilterTable pairs(2);
    pairs.EnableCollision(solid, solid);
    ObjectVsBroadPhaseLayerFilterTable broadphaseFilter(broadphase, 1, pairs, 2);
    PhysicsSystem world;
    world.Init(32, 0, 64, 64, broadphase, broadphaseFilter, pairs);
    world.SetGravity(Vec3(0, config.gravity, 0));
    PhysicsSettings physicsSettings = world.GetPhysicsSettings();
    physicsSettings.mPenetrationSlop = config.penetrationSlop;
    world.SetPhysicsSettings(physicsSettings);
    TempAllocatorImpl allocator(8 * 1024 * 1024);
    JobSystemSingleThreaded jobs(cMaxPhysicsJobs);
    BodyInterface &bodies = world.GetBodyInterface();

    const auto addBody = [&](const Shape *shape, RVec3Arg position, EMotionType motion, ObjectLayer layer,
                             float gravity = 1.0f, float mass = 1.0f, QuatArg rotation = Quat::sIdentity()) {
        BodyCreationSettings settings(shape, position, rotation, motion, layer);
        settings.mLinearDamping = 0;
        settings.mAngularDamping = 0;
        settings.mRestitution = 0;
        settings.mAllowSleeping = false;
        settings.mGravityFactor = gravity;
        settings.mOverrideMassProperties = EOverrideMassProperties::CalculateInertia;
        settings.mMassPropertiesOverride.mMass = mass;
        Body *body = bodies.CreateBody(settings);
        bodies.AddBody(body->GetID(), motion == EMotionType::Static ? EActivation::DontActivate : EActivation::Activate);
        return body;
    };
    RefConst<Shape> sphere = new SphereShape(config.sphereRadius);
    RefConst<Shape> jointSphere = new SphereShape(0.1f);
    RefConst<Shape> floor = new BoxShape(Vec3(5, 0.5f, 5));
    const BodyID fall = addBody(sphere, RVec3(0, config.fallY, 0), EMotionType::Dynamic, isolated)->GetID();
    const BodyID rest = addBody(sphere, RVec3(20, config.restY, 0), EMotionType::Dynamic, solid)->GetID();
    addBody(floor, RVec3(20, -0.5f, 0), EMotionType::Static, solid);
    Body *base = addBody(jointSphere, RVec3(-20, 3, 0), EMotionType::Static, isolated);
    Body *arm = addBody(jointSphere, RVec3(-20, 3, 0), EMotionType::Dynamic, isolated, 0);
    HingeConstraintSettings settings;
    settings.mPoint1 = settings.mPoint2 = RVec3(-20, 3, 0);
    settings.mLimitsMin = DegreesToRadians(-config.hingeLimitDegrees);
    settings.mLimitsMax = DegreesToRadians(config.hingeLimitDegrees);
    settings.mMotorSettings.SetTorqueLimit(config.motorTorqueLimit);
    Ref<HingeConstraint> hinge = static_cast<HingeConstraint *>(settings.Create(*base, *arm));
    hinge->SetTargetAngularVelocity(DegreesToRadians(config.motorDegreesPerSecond));
    hinge->SetMotorState(EMotorState::Velocity);
    world.AddConstraint(hinge);

    BodyID light, heavy;
    if (config.impulseTick > 0) {
        light = addBody(sphere, RVec3(40, 2, 0), EMotionType::Dynamic, isolated, 0, config.lightMass)->GetID();
        heavy = addBody(sphere, RVec3(43, 2, 0), EMotionType::Dynamic, isolated, 0, config.heavyMass)->GetID();
    }
    const OffCenterImpulseFixture &offset = config.offCenterImpulse;
    BodyID aligned, turned;
    if (offset.tick > 0) {
        RefConst<Shape> box = new BoxShape(Vec3(offset.halfX, offset.halfY, offset.halfZ));
        aligned = addBody(box, RVec3(60, 10, 0), EMotionType::Dynamic, isolated, 0, offset.mass)->GetID();
        const Quat rotation = Quat::sRotation(Vec3::sAxisY(), DegreesToRadians(offset.turnedYDegrees));
        turned = addBody(box, RVec3(72, 10, 0), EMotionType::Dynamic, isolated, 0, offset.mass, rotation)->GetID();
    }
    const Vec3 impulse(config.impulseX, config.impulseY, config.impulseZ);
    const auto writeVector = [](const auto &value) {
        std::cout << '[' << value.GetX() << ',' << value.GetY() << ',' << value.GetZ() << ']';
    };
    std::cout << "{\"version\":\"" << JPH_VERSION_MAJOR << '.' << JPH_VERSION_MINOR << '.' << JPH_VERSION_PATCH
              << "\",\"commit\":\"" << RNCS_JOLT_COMMIT << "\",\"samples\":[";
    std::cout << std::fixed << std::setprecision(7);
    for (int tick = 1; tick <= config.ticks; ++tick) {
        if (tick == config.reverseMotorTick) hinge->SetTargetAngularVelocity(DegreesToRadians(-config.motorDegreesPerSecond));
        if (tick == config.impulseTick) {
            bodies.AddImpulse(light, impulse);
            bodies.AddImpulse(heavy, impulse);
        }
        if (tick == offset.tick) {
            const Vec3 offCenterImpulse(0, offset.impulseY, 0);
            const RVec3 offsetFromCenter(offset.offsetX, 0, 0);
            bodies.AddImpulse(aligned, offCenterImpulse, bodies.GetCenterOfMassPosition(aligned) + offsetFromCenter);
            bodies.AddImpulse(turned, offCenterImpulse, bodies.GetCenterOfMassPosition(turned) + offsetFromCenter);
        }
        if (world.Update(1.0f / config.stepHz, 1, &allocator, &jobs) != EPhysicsUpdateError::None) return 1;
        if (tick != 1) std::cout << ',';
        std::cout << "{\"tick\":" << tick
                  << ",\"fallYMetres\":" << bodies.GetPosition(fall).GetY()
                  << ",\"fallVyMetresPerSecond\":" << bodies.GetLinearVelocity(fall).GetY()
                  << ",\"restYMetres\":" << bodies.GetPosition(rest).GetY()
                  << ",\"restVyMetresPerSecond\":" << bodies.GetLinearVelocity(rest).GetY()
                  << ",\"hingeAngleDegrees\":" << RadiansToDegrees(hinge->GetCurrentAngle())
                  << ",\"hingeVelocityDegreesPerSecond\":" << RadiansToDegrees(bodies.GetAngularVelocity(arm->GetID()).GetY());
        if (config.impulseTick > 0) {
            std::cout << ",\"lightPositionMetres\":";
            writeVector(bodies.GetPosition(light));
            std::cout << ",\"heavyPositionMetres\":";
            writeVector(bodies.GetPosition(heavy));
            std::cout << ",\"lightVelocityMetresPerSecond\":";
            writeVector(bodies.GetLinearVelocity(light));
            std::cout << ",\"heavyVelocityMetresPerSecond\":";
            writeVector(bodies.GetLinearVelocity(heavy));
        }
        if (offset.tick > 0) {
            constexpr float degreesPerRadian = 180.0f / JPH_PI;
            std::cout << ",\"alignedAngularVelocityDegreesPerSecond\":";
            writeVector(bodies.GetAngularVelocity(aligned) * degreesPerRadian);
            std::cout << ",\"turnedAngularVelocityDegreesPerSecond\":";
            writeVector(bodies.GetAngularVelocity(turned) * degreesPerRadian);
            std::cout << ",\"alignedLinearVelocityMetresPerSecond\":";
            writeVector(bodies.GetLinearVelocity(aligned));
            std::cout << ",\"turnedLinearVelocityMetresPerSecond\":";
            writeVector(bodies.GetLinearVelocity(turned));
        }
        std::cout << '}';
    }
    std::cout << "]}\n";
    world.RemoveConstraint(hinge);
    return 0;
}

int main() {
    ProbeConfig config{};
    if (!(std::cin >> config.stepHz >> config.ticks >> config.gravity >> config.fallY >> config.restY
          >> config.sphereRadius >> config.hingeLimitDegrees >> config.motorDegreesPerSecond
          >> config.reverseMotorTick >> config.penetrationSlop >> config.motorTorqueLimit)
        || config.stepHz <= 0 || config.ticks <= 0 || config.sphereRadius <= 0) {
        std::cerr << "Invalid differential fixture input\n";
        return 2;
    }
    std::cin >> std::ws;
    if (!std::cin.eof() && (!(std::cin >> config.impulseTick >> config.lightMass >> config.heavyMass
          >> config.impulseX >> config.impulseY >> config.impulseZ) || config.impulseTick <= 0
        || config.impulseTick > config.ticks || config.lightMass <= 0 || config.heavyMass <= 0)) {
        std::cerr << "Invalid linear impulse fixture input\n";
        return 2;
    }
    OffCenterImpulseFixture &offset = config.offCenterImpulse;
    std::cin >> std::ws;
    if (!std::cin.eof() && (!(std::cin >> offset.tick >> offset.mass >> offset.halfX >> offset.halfY
         >> offset.halfZ >> offset.turnedYDegrees >> offset.offsetX >> offset.impulseY)
        || offset.tick <= 0 || offset.tick > config.ticks || offset.mass <= 0
        || offset.halfX <= 0 || offset.halfY <= 0 || offset.halfZ <= 0)) {
        std::cerr << "Invalid off-center impulse fixture input\n";
        return 2;
    }
    RegisterDefaultAllocator();
    Factory::sInstance = new Factory();
    RegisterTypes();
    const int result = runProbe(config);
    UnregisterTypes();
    delete Factory::sInstance;
    Factory::sInstance = nullptr;
    return result;
}
