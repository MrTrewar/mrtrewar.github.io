"""Pose solver for rider v2. A pose names the hip position, body lean, head direction, ankle targets on
the deck (two-bone IK) and arm directions; the solver turns it into one world rotation per bone in
game axes (y up, body faces -z before the yaw towards the camera)."""
import math

from mathutils import Quaternion, Vector

from rider_v2_spec import BODY_SCALE, BODY_YAW, BONES, HEAD_YAW, SHIN, THIGH, lift

REST = {name: (Vector(head), Vector(tail), parent) for name, parent, head, tail in BONES}
ANKLE_REST = lift(14.0)


def yaw(degrees):
    """Turn towards the camera (+x) by the given angle."""
    return Quaternion((0, 1, 0), math.radians(-degrees))


def pitch(degrees):
    """Lean forward (top towards -z) by the given angle."""
    return Quaternion((1, 0, 0), math.radians(-degrees))


def roll(degrees):
    """Tilt sideways, top towards +x (the camera side)."""
    return Quaternion((0, 0, 1), math.radians(-degrees))


def rest_direction(name):
    head, tail, _ = REST[name]
    return (tail - head).normalized()


def aim(name, body, direction):
    """Rotation that carries the bone with the body turn, then swings it onto the direction."""
    turned = body @ rest_direction(name)
    return turned.rotation_difference(Vector(direction).normalized()) @ body


def solve_leg(hip, ankle, knee_hint):
    offset = ankle - hip
    distance = min(offset.length, THIGH + SHIN - 0.05)
    along = offset.normalized()
    cosine = (THIGH * THIGH + distance * distance - SHIN * SHIN) / (2 * THIGH * distance)
    cosine = max(-1.0, min(1.0, cosine))
    side = (knee_hint - along * knee_hint.dot(along)).normalized()
    knee = hip + (along * cosine + side * math.sqrt(1 - cosine * cosine)) * THIGH
    target = hip + along * distance
    return (knee - hip).normalized(), (target - knee).normalized()


def screen(vector):
    """Direction read off the sprite: (right, up, towards the camera) → game axes."""
    right, up, near = vector
    return Vector((near, up, -right))


def solve(pose):
    """pose → {bone: world rotation} and the world position of the hips."""
    turn = yaw(BODY_YAW + pose.get("turn", 0))
    hips = turn @ pitch(pose.get("lean", 0)) @ roll(pose.get("tilt", 0))
    chest = hips @ pitch(pose.get("chest", 0)) @ yaw(pose.get("chest_turn", 0))
    head = yaw(HEAD_YAW + pose.get("head_turn", 0)) @ pitch(pose.get("head", 0))
    rotations = {"Hips": hips, "Chest": chest, "Head": head, "Neck": chest.slerp(head, 0.5)}
    hip_position = Vector(pose["hips"])
    # Knees point to screen right like on the sprites, slightly towards the camera and up.
    knee_hint = screen(pose.get("knee", (1, 0.3, 0.35)))
    for side in ("L", "R"):
        rotations["Shoulder" + side] = chest
        upper, fore = pose["arms"][side]
        rotations["UpperArm" + side] = aim("UpperArm" + side, chest, screen(upper))
        rotations["Forearm" + side] = aim("Forearm" + side, chest, screen(fore))
        rotations["Hand" + side] = rotations["Forearm" + side]
        joint = hip_position + hips @ (REST["Thigh" + side][0] - REST["Hips"][0])
        foot = pose["feet"][side]
        ankle = Vector((foot[0] * BODY_SCALE, ANKLE_REST + foot[2] * BODY_SCALE, foot[1] * BODY_SCALE))
        thigh, shin = solve_leg(joint, ankle, knee_hint)
        rotations["Thigh" + side] = aim("Thigh" + side, turn, thigh)
        rotations["Shin" + side] = aim("Shin" + side, turn, shin)
        rotations["Foot" + side] = yaw(BODY_YAW * 0.6) @ pitch(-foot[3] if len(foot) > 3 else 0)
    return rotations, hip_position


# Arm directions (upper arm, forearm) as seen on the sprite: (right, up, towards the camera).
# The right arm (R) is the near one on the screen-left side.
HANG = {"L": ((0.3, -1, -0.1), (0.0, -1, 0.2)), "R": ((-0.28, -1, 0.15), (0.06, -1, 0.25))}
# Feet: (x, z, lift, toe pitch) of the ankle; the left foot is the front foot.
STAND = {"L": (-0.6, -6.8, 0), "R": (0.6, 7.2, 0)}
WIDE = {"L": (-0.6, -8.8, 0), "R": (0.6, 9.2, 0)}


def pose(hips_y, lean=6, chest=4, head=0, arms=None, feet=None, hips_z=0, **extra):
    data = {
        "hips": (0, lift(hips_y), hips_z * BODY_SCALE),
        "lean": lean,
        "chest": chest,
        "head": head,
        "arms": arms or HANG,
        "feet": feet or STAND,
    }
    data.update(extra)
    return data


# player_body_idle.png: chest almost frontal, arms hanging off the sides, knees soft.
ROLL = pose(26.3)
ROLL_LOW = pose(25.8, lean=7)
# player_body_pushing.png: chest towards the profile, far arm forward with a fist, near arm back,
# front knee bent, back leg pushing far behind on the ground.
PUSH_ARMS_FORWARD = {"L": ((0.85, -0.45, 0), (0.9, 0.35, 0)), "R": ((-0.25, -1, 0.2), (-0.05, -1, 0.15))}
PUSH_ARMS_BACK = {"L": ((0.7, -0.7, 0), (0.95, 0.15, 0)), "R": ((-0.35, -1, 0.2), (-0.15, -1, 0.15))}
PUSH_FEET_DOWN = {"L": (-0.4, -5.0, 0), "R": (0.8, 14.0, -9.5, -25)}
PUSH_FEET_BACK = {"L": (-0.4, -5.0, 0), "R": (0.8, 16.5, -7.0, -20)}
PUSH_FEET_UP = {"L": (-0.4, -5.0, 0), "R": (0.8, 8.5, -1.5, -5)}
PUSH = dict(turn=-12, lean=20, chest=8, head=-2)
# player_body_jumping.png: deep squat, knees forward, both arms reaching forward and down.
CROUCH_ARMS = {"L": ((0.45, -0.85, -0.2), (0.35, -0.9, -0.1)), "R": ((0.1, -1, 0.4), (0.4, -0.9, 0.3))}
SQUAT_ARMS = {"L": ((0.55, -0.8, -0.2), (0.45, -0.9, -0.1)), "R": ((0.05, -1, 0.4), (0.25, -1, 0.35))}
# Round 4: thighs level and shins upright (feet in front of and behind the hips), so both knees stand
# out in front of the shirt; the sprite's squat has longer legs than its idle pose, so this is the
# readable compromise at game size.
CROUCH = pose(20.0, lean=16, chest=4, head=-4, arms=SQUAT_ARMS, hips_z=4.6, knee=(1, 0.6, 0.3), feet={"L": (-0.6, -6.6, 0), "R": (0.6, 7.8, 0)})
AIR_FEET = {"L": (-0.6, -7.4, 0.5), "R": (0.6, 7.8, 0.5)}
# Round 4: the flight pose stays long (hips higher, side-on), so flips read as a figure on a board.
AIR = pose(22.6, lean=12, chest=6, head=-2, arms=CROUCH_ARMS, hips_z=2.4, feet=AIR_FEET)
SPREAD_ARMS = {"L": ((0.85, -0.5, -0.2), (0.9, -0.15, -0.1)), "R": ((-0.85, -0.5, 0.3), (-0.9, -0.15, 0.2))}
AIR_SPREAD = pose(22.3, lean=13, chest=6, head=-2, arms=SPREAD_ARMS, hips_z=2.4, feet=AIR_FEET)
EXTEND = pose(27.6, lean=8, chest=4, head=-2, arms={"L": ((0.7, -0.2, -0.2), (0.8, 0.4, -0.1)), "R": ((0.6, -0.3, 0.4), (0.7, 0.3, 0.3))})
BRAKE = pose(25.8, lean=-10, chest=-4, head=2, turn=6, arms={"L": ((0.7, -0.5, -0.2), (0.9, 0.1, -0.1)), "R": ((0.6, -0.6, 0.4), (0.8, 0, 0.3))}, feet=WIDE)


def grind(hips_y, lean, feet=STAND, **extra):
    return pose(hips_y, lean=lean, chest=8, head=-2, arms=SPREAD_ARMS, feet=feet, **extra)


FIFTY = grind(23.6, 14, hips_z=1)
FIVE_O = grind(24.6, -8, feet={"L": (-0.6, -6.0, 1.8), "R": (0.6, 8.0, 0)}, hips_z=2)
NOSE = grind(24.0, 26, feet={"L": (-0.6, -7.6, 0), "R": (0.6, 6.0, 1.8)}, hips_z=-1.5)
BOARD = grind(23.2, 12, feet={"L": (-2.8, -5.6, 0), "R": (2.8, 5.8, 0)}, turn=18)

CLIPS = {
    "roll": [(0.0, ROLL), (0.5, ROLL_LOW), (1.0, ROLL)],
    "push": [
        (0.0, pose(24.8, arms=PUSH_ARMS_BACK, feet=PUSH_FEET_UP, **PUSH)),
        (0.25, pose(24.2, arms=PUSH_ARMS_FORWARD, feet=PUSH_FEET_DOWN, **PUSH)),
        (0.5, pose(24.5, arms=PUSH_ARMS_FORWARD, feet=PUSH_FEET_BACK, **PUSH)),
        (0.75, pose(24.8, arms=PUSH_ARMS_BACK, feet=PUSH_FEET_UP, **PUSH)),
    ],
    "brake": [(0.0, BRAKE), (0.5, BRAKE)],
    "crouch": [(0.0, CROUCH), (0.25, CROUCH)],
    "takeoff": [(0.0, CROUCH), (0.12, EXTEND), (0.25, AIR)],
    "air": [(0.0, AIR), (0.25, AIR_SPREAD), (0.5, AIR)],
    "land": [(0.0, AIR), (0.08, CROUCH), (0.33, ROLL)],
    "bail": [
        (0.0, ROLL),
        (0.17, pose(24, lean=-18, chest=-10, head=8, arms=SPREAD_ARMS, tilt=10)),
        (0.5, pose(21, lean=30, chest=16, head=-4, arms=CROUCH_ARMS, tilt=-8, hips_z=2)),
    ],
    "grind-fifty": [(0.0, FIFTY), (0.5, grind(23.3, 15, hips_z=1, tilt=3)), (1.0, FIFTY)],
    "grind-five-o": [(0.0, FIVE_O), (1.0, FIVE_O)],
    "grind-nose": [(0.0, NOSE), (1.0, NOSE)],
    "grind-board": [(0.0, BOARD), (1.0, BOARD)],
    # Additive layers for the trick poses (reference: the first key of "air").
    "layer-tuck": [(0.0, pose(20.4, lean=16, chest=6, head=-2, arms=CROUCH_ARMS, hips_z=3.4, feet={"L": (-0.6, -6.8, 2.5), "R": (0.6, 7.0, 2.5)}))],
    "layer-reach": [(0.0, pose(21.4, lean=28, chest=14, head=-2, arms={"L": ((0.3, -1, -0.2), (0.1, -1, -0.1)), "R": ((0.2, -1, 0.3), (0.1, -1, 0.2))}, hips_z=2.4, feet=AIR_FEET))],
    "layer-spread": [(0.0, pose(22.6, lean=12, chest=6, head=-2, arms={"L": ((1, 0.2, -0.1), (1, 0.4, 0)), "R": ((-1, 0.2, 0.2), (-1, 0.4, 0.1))}, hips_z=2.4, feet=AIR_FEET))],
    "layer-legs": [(0.0, pose(22.6, lean=12, chest=6, head=-2, arms=CROUCH_ARMS, hips_z=2.4, feet={"L": (-0.6, -10.5, 1), "R": (0.6, 11, 1)}))],
}
