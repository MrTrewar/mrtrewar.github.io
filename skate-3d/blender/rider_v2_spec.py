"""Measurements of rider v2, in game pixels (16 per world unit), game axes: y up, the body faces -z,
its right side is +x (the side the camera sees). Values were read off player_body_idle.png scaled to
a 50 px tall figure (1 game px = about 10 sprite px); lift() stretches them to the sprite's
proportions at 57 px (round 4). Only data lives here."""

PX = 1 / 16
DECK_TOP = 10.5
# Turn of the hips towards the camera (0 = profile, 90 = facing the camera). Round 4: the body rides
# side-on like the old pixel rider and the sprites' three-quarter view; only the head faces the camera.
BODY_YAW = 28
# The head keeps one world turn in every pose: the three-quarter face of all three sprites.
HEAD_YAW = 50
# Girth (x and z) of the body against the 50 px measurement; heights go through lift().
BODY_SCALE = 1.04
# Heights of the 50 px measurement → round 4 (old y, new y): ankle, knee, hip joint, head pivot.
# Measured on player_body_idle.png (498 px): crown to chin 28 %, chin to hip 37.5 %, hip to sole
# 34 %. The head (16 px from the band to the chin) moves without stretching, so the rolling
# figure stands 57 px tall (head to height 1:3.56, as on the sprite).
# Angel round 2 (2026-11-23, "der Hals sieht merkwürdig aus"): the stretch ends at the collar
# (44.6); collar to head pivot stays rigid, so the neck is as short as on the sprite, where the
# beard sits almost on the collar. Head and sole keep their heights (57 px, 1:3.56).
LIFT = [(10.5, 10.5), (14.0, 14.5), (20.5, 23.1), (28.5, 32.4), (44.6, 55.2), (51.0, 61.6)]
# The arms hang from the shoulder joint and only grow by this factor (the torso grows by 1.3).
ARM_STRETCH = 1.05
ARM_ROOT = 39.8
ARM_BONES = ("Shoulder", "UpperArm", "Forearm", "Hand")


def lift(y):
    """Old height → round-4 height (piecewise linear, rigid above the head pivot)."""
    for (old_low, new_low), (old_high, new_high) in zip(LIFT, LIFT[1:]):
        if y <= old_high:
            return new_low + (y - old_low) * (new_high - new_low) / (old_high - old_low)
    return y + LIFT[-1][1] - LIFT[-1][0]


def body(point, arm=False):
    """Body point of the 50 px measurement → round-4 body point."""
    x, y, z = point
    height = lift(ARM_ROOT) + (y - ARM_ROOT) * ARM_STRETCH if arm else lift(y)
    return (x * BODY_SCALE, height, z * BODY_SCALE)


def is_arm(bone):
    return bone.startswith(ARM_BONES)

# name, parent, head, tail (rest pose, body frame, feet on the deck)
BONES = [
    ("Hips", None, (0, 28.5, 0), (0, 33, 0)),
    ("Chest", "Hips", (0, 33, 0), (0, 44.5, 0)),
    ("Neck", "Chest", (0, 44.5, 0), (0, 47, 0)),
    ("Head", "Neck", (0, 47, 0), (0, 59, 0)),
]
for side, sign in (("L", -1), ("R", 1)):
    BONES += [
        ("Shoulder" + side, "Chest", (sign * 2, 42, 0), (sign * 8.2, 39.8, 0)),
        ("UpperArm" + side, "Shoulder" + side, (sign * 8.2, 39.8, 0), (sign * 9.2, 31.2, 0)),
        ("Forearm" + side, "UpperArm" + side, (sign * 9.2, 31.2, 0), (sign * 9.8, 23.2, -0.5)),
        ("Hand" + side, "Forearm" + side, (sign * 9.8, 23.2, -0.5), (sign * 10.0, 19.6, -0.8)),
        ("Thigh" + side, "Hips", (sign * 3.5, 28.5, 0), (sign * 3.5, 20.5, 0)),
        ("Shin" + side, "Thigh" + side, (sign * 3.5, 20.5, 0), (sign * 3.5, 14, 0)),
        ("Foot" + side, "Shin" + side, (sign * 3.5, 14, 0), (sign * 3.5, 11.5, -5)),
    ]

THIGH = lift(28.5) - lift(20.5)
SHIN = lift(20.5) - lift(14.0)
BONES = [(name, parent, body(head, is_arm(name)), body(tail, is_arm(name))) for name, parent, head, tail in BONES]


def body_parts():
    """Rigid pieces: (name, bone, kind, parameters, texture region)."""
    parts = [
        ("Neck", "Neck", "tube", dict(points=[(0, 43.5, 0.3), (0, 48, 0.3)], radius=(3.4, 3.2), seg=8), "skin"),
        (
            "Shirt",
            "Chest",
            "loft",
            dict(
                rings=[
                    ((0, 26.8, -0.1), 6.9, 5.4),
                    ((0, 30, -0.3), 7.0, 5.8),
                    ((0, 35, -0.5), 7.1, 5.8),
                    ((0, 39.8, -0.2), 6.9, 5.4),
                    ((0, 42.8, 0), 6.3, 5.0),
                    ((0, 44.4, 0.1), 5.0, 4.2),
                    ((0, 45.2, 0.2), 3.9, 3.6),
                ],
                seg=14,
            ),
            "shirt",
        ),
        (
            "Pants",
            "Hips",
            "loft",
            dict(rings=[((0, 23.6, 0), 5.6, 4.6), ((0, 26.2, 0), 6.1, 5.0), ((0, 29.5, 0), 6.2, 5.0)], seg=12),
            "pants",
        ),
    ]
    for side, sign in (("L", -1), ("R", 1)):
        x = lambda value: sign * value  # noqa: E731
        parts += [
            ("ShoulderPad" + side, "Shoulder" + side, "ellipsoid", dict(center=(x(7.6), 40.3, 0), radii=(3.3, 3.3, 3.6), seg=10, rings=6), "shirt"),
            ("Sleeve" + side, "UpperArm" + side, "tube", dict(points=[(x(8.2), 41.2, 0), (x(9.0), 33.6, 0)], radius=(3.5, 3.2), seg=10), "shirt"),
            ("Arm" + side, "UpperArm" + side, "tube", dict(points=[(x(8.8), 34.8, 0), (x(9.2), 30.8, 0)], radius=(2.3, 2.2), seg=8), "skin"),
            ("Forearm" + side, "Forearm" + side, "tube", dict(points=[(x(9.2), 31.8, 0), (x(9.8), 23.2, -0.5)], radius=(2.2, 1.9), seg=8), "skin"),
            ("Hand" + side, "Hand" + side, "ellipsoid", dict(center=(x(10.0), 21.2, -0.7), radii=(1.8, 2.7, 2.3), seg=8, rings=6), "skin"),
            ("Thigh" + side, "Thigh" + side, "tube", dict(points=[(x(3.4), 29.0, 0), (x(3.5), 20.3, 0)], radius=(3.2, 3.2), seg=10), "pants"),
            ("Shin" + side, "Shin" + side, "tube", dict(points=[(x(3.5), 21.2, 0), (x(3.5), 13.6, 0)], radius=(3.3, 3.0), seg=10), "pants"),
            (
                "Shoe" + side,
                "Foot" + side,
                "loft_z",
                dict(rings=[((x(3.5), 12.6, 2.4), 2.0, 1.9), ((x(3.5), 12.9, 0.2), 2.3, 2.3), ((x(3.5), 12.5, -3.2), 2.3, 1.95), ((x(3.5), 11.9, -5.6), 1.8, 1.35)], seg=10),
                "shoe",
            ),
        ]
    return [(name, bone, kind, scaled(params, is_arm(bone)), region) for name, bone, kind, params, region in parts]


def scaled(params, arm=False):
    out = dict(params)
    if "center" in out:
        out["center"] = body(out["center"], arm)
    if "points" in out:
        out["points"] = [body(p, arm) for p in out["points"]]
    if isinstance(out.get("rings"), list):
        out["rings"] = [(body(c, arm), a * BODY_SCALE, b * BODY_SCALE) for c, a, b in out["rings"]]
    for key in ("radii", "radius"):
        if isinstance(out.get(key), tuple):
            out[key] = tuple(v * BODY_SCALE for v in out[key])
        elif key in out:
            out[key] = out[key] * BODY_SCALE
    if "tube" in out:
        out["tube"] *= BODY_SCALE
    return out


# The head is authored in the camera frame of the rolling pose (sx right, sy up, d towards the
# camera; game px around the head pivot), where it must cover player_body_idle.png: skull, beard,
# nose, the big near ear cup, a sliver of the far cup and the band over the hair.
HEAD_PIVOT = (0, 51.0, -0.4)  # body frame before BODY_SCALE
HEAD_PARTS = [
    ("Skull", "ellipsoid", dict(center=(0, 0.6, 0), radii=(6.0, 7.2, 6.0), seg=16, rings=12), "head"),
    ("Jaw", "ellipsoid", dict(center=(1.8, -4.4, 0.8), radii=(4.5, 3.0, 4.6), seg=12, rings=6), "head"),
    ("Nose", "ellipsoid", dict(center=(5.6, -2.4, 1.2), radii=(1.2, 1.5, 1.4), seg=6, rings=4), "head"),
    ("CupNear", "tube", dict(points=[(-4.7, -1.9, 1.6), (-4.7, -1.9, 4.6)], radius=(3.3, 3.1), seg=14), "head-phones"),
    ("CupFar", "tube", dict(points=[(5.0, -0.6, -4.4), (5.0, -0.6, -1.6)], radius=(2.5, 2.5), seg=12), "head-phones"),
    (
        "Band",
        "path",
        dict(points=[(-5.4, 1.2, 1.6), (-5.4, 4.8, 0.6), (-3.0, 7.4, 0), (0.6, 8.2, -0.4), (3.8, 7.0, -1.2), (5.6, 3.6, -2.2)], radius=0.85, sides=5),
        "head-phones",
    ),
]


def board_parts():
    """Board pieces in the board frame (centred, wheels on y = 0); deck runs along z."""
    parts = [
        (
            "Deck",
            "deck",
            "deck",
            dict(path=[(-22.5, 11.9), (-18.6, 9.9), (-16, 9.3), (16, 9.3), (18.6, 9.9), (22.5, 11.9)], width=4.6, thick=2.5),
            "deck",
        )
    ]
    for z in (-12.5, 12.5):
        parts.append(("Truck", "gear", "box", dict(center=(0, 7.6, z), size=(7.6, 1.6, 2.2)), "truck"))
        for sign in (-1, 1):
            parts.append(("Wheel", "gear", "tube", dict(points=[(sign * 2.6, 3.5, z), (sign * 4.9, 3.5, z)], radius=(3.5, 3.5), seg=12), "wheel"))
    return parts


# Sprite palette (spec section 8), light to dark, as sRGB hex.
PALETTE = {
    "skin": ["f1a74a", "e49234", "cc7526", "a15b19"],
    "shirt": ["115464", "104855", "0f3b46", "113136"],
    "pants": ["b79a47", "ac8d38", "91752d", "725a24"],
    "hair": ["95591b", "714718", "5a3411", "362816"],
    "shoe": ["563514", "362816", "281f13"],
    "highlight": ["ebcb6d"],
    "phones": ["4f3619", "281e13", "1b150e"],
    "deck": ["f88b22"],
    "wheel": ["f4f1ea", "3a7fc4", "1d1f1e"],
    "truck": ["7a7f7c", "4b4f4d"],
}
