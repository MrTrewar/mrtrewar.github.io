// The one full-screen pass that assembles a frame at device resolution (spec section 7):
// backdrop, play layer shifted by the scroll remainder with its depth outline, the landing shadow,
// the rider sprite with its own outline, the overlay, then linear → sRGB.
// Every layer is sampled per game pixel; only the play layer moves between game pixels.

export const COMPOSITE_VERTEX = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

export const COMPOSITE_FRAGMENT = /* glsl */ `
precision highp float;
uniform highp sampler2D tBack;
uniform highp sampler2D tPlay;
uniform highp sampler2D tDepth;
uniform highp sampler2D tOver;
uniform highp sampler2D tRider;
uniform vec2 gameSize;
uniform float pixelScale;
uniform float playShift;
uniform vec3 outlineColor;
uniform float depthThreshold;
uniform bool acesToneMapping;
uniform bool riderVisible;
uniform vec2 riderOrigin;
uniform float riderSize;
uniform vec4 shadowRect;
uniform float shadowAlpha;

vec4 layer(sampler2D map, vec2 texel) {
  return texture2D(map, (texel + 0.5) / gameSize);
}

float depthAt(vec2 texel) {
  return texture2D(tDepth, (clamp(texel, vec2(0.0), gameSize - 1.0) + 0.5) / gameSize).r;
}

float riderAlpha(vec2 texel) {
  if (any(lessThan(texel, vec2(0.0))) || any(greaterThanEqual(texel, vec2(riderSize)))) return 0.0;
  return texture2D(tRider, (texel + 0.5) / riderSize).a;
}

vec3 acesFilm(vec3 color) {
  color *= 0.6;
  return clamp((color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14), 0.0, 1.0);
}

vec3 toSRGB(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(linear, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, step(linear, vec3(0.0031308)));
}

void main() {
  vec2 gamePos = gl_FragCoord.xy / pixelScale;
  vec2 texel = floor(gamePos);
  vec3 color = layer(tBack, texel).rgb;

  // Play layer: drawn at the snapped scroll, moved here by the remainder (device pixels).
  vec2 playTexel = clamp(floor(gamePos + vec2(playShift, 0.0)), vec2(0.0), gameSize - 1.0);
  vec4 play = layer(tPlay, playTexel);
  color = play.rgb + color * (1.0 - play.a);
  float depth = depthAt(playTexel);
  float nearest = min(
    min(depthAt(playTexel + vec2(1.0, 0.0)), depthAt(playTexel - vec2(1.0, 0.0))),
    min(depthAt(playTexel + vec2(0.0, 1.0)), depthAt(playTexel - vec2(0.0, 1.0))));
  // The farther pixel next to a nearer one carries the line, so outlines sit outside shapes.
  color = mix(color, outlineColor, step(depthThreshold, depth - nearest));

  if (all(greaterThanEqual(texel, shadowRect.xy)) && all(lessThan(texel, shadowRect.zw)))
    color = mix(color, outlineColor, shadowAlpha);

  if (riderVisible) {
    vec2 local = texel - riderOrigin;
    if (riderAlpha(local) > 0.5) {
      color = texture2D(tRider, (local + 0.5) / riderSize).rgb;
    } else {
      float around = max(
        max(riderAlpha(local + vec2(1.0, 0.0)), riderAlpha(local - vec2(1.0, 0.0))),
        max(riderAlpha(local + vec2(0.0, 1.0)), riderAlpha(local - vec2(0.0, 1.0))));
      if (around > 0.5) color = outlineColor;
    }
  }

  vec4 over = layer(tOver, texel);
  color = over.rgb + color * (1.0 - over.a);
  if (acesToneMapping) color = acesFilm(color);
  gl_FragColor = vec4(toSRGB(clamp(color, 0.0, 1.0)), 1.0);
}`;
