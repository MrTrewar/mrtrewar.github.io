"""The 128×128 atlas of rider v2: the head is projected from player_body_idle.png and reduced to the
sprite palette, every other part gets a small painted swatch with three or four sprite tones."""
import bpy
import numpy as np

from rider_v2_spec import BODY_SCALE, PALETTE

SIZE = 128
# Texel rectangles (x, y, width, height), y counted from the top.
REGIONS = {
    "head": (0, 0, 64, 64),
    "hair": (64, 0, 16, 16),
    "skin": (80, 0, 16, 16),
    "shoe": (96, 0, 16, 16),
    "phones": (112, 0, 16, 16),
    "shirt": (64, 16, 32, 32),
    "pants": (96, 16, 32, 32),
    "deck": (0, 64, 32, 16),
    "wheel": (32, 64, 16, 16),
    "truck": (48, 64, 16, 16),
    "tread": (64, 64, 16, 16),
}
# Where the head pivot sits in the idle sprite, and sprite pixels per game pixel.
HEAD_IN_SPRITE = (155.0, 80.0)
SPRITE_PER_PX = 10.0 / BODY_SCALE
HEAD_CROP = 160


def rgb(hex_value):
    return np.array([int(hex_value[i : i + 2], 16) / 255 for i in (0, 2, 4)])


def tones(*names):
    return np.array([rgb(value) for name in names for value in PALETTE[name]])


def load_sprite(path):
    image = bpy.data.images.load(str(path))
    width, height = image.size
    pixels = np.array(image.pixels[:]).reshape(height, width, 4)[::-1]
    bpy.data.images.remove(image)
    return pixels


def head_crop(sprite):
    """Box-filter the square around the head pivot down to 64 texels, then snap to the palette."""
    cx, cy = HEAD_IN_SPRITE
    half = HEAD_CROP / 2
    out = np.zeros((64, 64, 4))
    step = HEAD_CROP / 64
    height, width = sprite.shape[:2]
    for row in range(64):
        for col in range(64):
            x0, y0 = int(cx - half + col * step), int(cy - half + row * step)
            x1, y1 = int(cx - half + (col + 1) * step), int(cy - half + (row + 1) * step)
            xs = slice(max(0, x0), max(0, min(width, x1)))
            ys = slice(max(0, y0), max(0, min(height, y1)))
            block = sprite[ys, xs].reshape(-1, 4)
            if not len(block):
                continue
            alpha = block[:, 3].sum()
            if alpha / len(block) < 0.5:
                continue
            out[row, col, :3] = (block[:, :3] * block[:, 3:4]).sum(0) / alpha
            out[row, col, 3] = 1
    palette = tones("skin", "hair", "highlight", "phones", "shirt")
    solid = out[..., 3] > 0
    colors = out[solid][:, :3]
    nearest = ((colors[:, None, :] - palette[None, :, :]) ** 2 * [1.2, 1.0, 0.8]).sum(-1).argmin(1)
    out[solid, :3] = palette[nearest]
    return dilate(out)


def dilate(region, rounds=8):
    """Grow the opaque head pixels outwards so the model's silhouette never samples emptiness."""
    for _ in range(rounds):
        solid = region[..., 3] > 0
        grown = region.copy()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            shifted = np.roll(np.roll(region, dy, 0), dx, 1)
            take = (~solid) & (shifted[..., 3] > 0) & (grown[..., 3] == 0)
            grown[take] = shifted[take]
        region = grown
    region[region[..., 3] == 0] = [*rgb(PALETTE["hair"][1]), 1]
    return region


def swatch(width, height, base, accents):
    """Base tone with a few deterministic accent texels: (tone, every n-th texel, row offset)."""
    out = np.zeros((height, width, 4))
    out[..., :3] = rgb(base)
    out[..., 3] = 1
    for tone, every, shift in accents:
        for row in range(height):
            for col in range(width):
                if (col * 3 + row * 5 + shift) % every == 0:
                    out[row, col, :3] = rgb(tone)
    return out


def ramp(width, height, tones_light_to_dark):
    """Four vertical stripes, light to dark: body faces pick their stripe by the light (round 4)."""
    out = np.ones((height, width, 4))
    stripe = width // len(tones_light_to_dark)
    for index, tone in enumerate(tones_light_to_dark):
        out[:, index * stripe : (index + 1) * stripe, :3] = rgb(tone)
    return out


def wheel_cap():
    out = np.zeros((16, 16, 4))
    out[..., 3] = 1
    white, blue, dark = (rgb(value) for value in PALETTE["wheel"])
    for row in range(16):
        for col in range(16):
            dx, dy = col - 7.5, row - 7.5
            radius = (dx * dx + dy * dy) ** 0.5
            cross = min(abs(dx), abs(dy)) < 1.6 and radius < 4
            out[row, col, :3] = dark if radius > 6.6 or radius < 1 else blue if cross else white
    return out


def cup(phones):
    """Ear cup: dark centre with the lighter rim of the sprite."""
    out = np.zeros((16, 16, 4))
    out[..., 3] = 1
    for row in range(16):
        for col in range(16):
            radius = ((col - 7.5) ** 2 + (row - 7.5) ** 2) ** 0.5
            out[row, col, :3] = rgb(phones[0] if 5.2 < radius < 7 else phones[1])
    return out


def deck_ramp():
    out = np.ones((16, 32, 4))
    out[11:, :, :3] = 0.55
    return out


def paint_atlas(sprite_path):
    atlas = np.zeros((SIZE, SIZE, 4))
    hair, skin, shirt, pants = (PALETTE[name] for name in ("hair", "skin", "shirt", "pants"))
    shoe, phones = PALETTE["shoe"], PALETTE["phones"]
    painted = {
        "head": head_crop(load_sprite(sprite_path)),
        "hair": swatch(16, 16, hair[2], [(hair[1], 5, 0), (hair[0], 11, 3)]),
        "skin": ramp(16, 16, skin),
        "shoe": ramp(16, 16, [shoe[0], shoe[0], shoe[1], shoe[2]]),
        "phones": cup(phones),
        "shirt": ramp(32, 32, shirt),
        "pants": ramp(32, 32, pants),
        "deck": deck_ramp(),
        "wheel": wheel_cap(),
        "truck": swatch(16, 16, PALETTE["truck"][0], [(PALETTE["truck"][1], 4, 0)]),
        "tread": swatch(16, 16, PALETTE["wheel"][0], []),
    }
    for name, pixels in painted.items():
        x, y, width, height = REGIONS[name]
        atlas[y : y + height, x : x + width] = pixels
    image = bpy.data.images.new("Rider v2 atlas", SIZE, SIZE, alpha=True)
    image.pixels = atlas[::-1].reshape(-1).tolist()
    image.pack()
    return image, atlas


def region_uv(name, u, v):
    """u, v in 0..1 inside the region (v from the top) → Blender UV (v from the bottom)."""
    x, y, width, height = REGIONS[name]
    inset_u = min(max(u, 0.02), 0.98)
    inset_v = min(max(v, 0.02), 0.98)
    return ((x + inset_u * width) / SIZE, 1 - (y + inset_v * height) / SIZE)


def head_uv(screen_x, screen_y):
    """Projected game-pixel offset from the head pivot → atlas UV inside the head region."""
    sprite_x = HEAD_IN_SPRITE[0] + screen_x * SPRITE_PER_PX
    sprite_y = HEAD_IN_SPRITE[1] - screen_y * SPRITE_PER_PX
    left = HEAD_IN_SPRITE[0] - HEAD_CROP / 2
    top = HEAD_IN_SPRITE[1] - HEAD_CROP / 2
    return region_uv("head", (sprite_x - left) / HEAD_CROP, (sprite_y - top) / HEAD_CROP)
