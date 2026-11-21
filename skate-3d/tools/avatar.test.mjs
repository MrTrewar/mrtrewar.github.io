// Rider v2 (spec section 8): one skinned figure with the baked clips, the board in two pieces,
// one 128×128 atlas in the sprite palette with nearest sampling.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { LAYERS, LOOPING, ONE_SHOTS } from "../rider/clip-state.mjs";

const buffer = readFileSync(new URL("../assets/rider-v2.glb", import.meta.url));
const gltf = JSON.parse(
  buffer.subarray(20, 20 + buffer.readUInt32LE(12)).toString(),
);
const binary = buffer.subarray(28 + buffer.readUInt32LE(12));

const EXPECTED_BONES = [
  "Hips",
  "Chest",
  "Neck",
  "Head",
  ...["L", "R"].flatMap((side) =>
    ["Shoulder", "UpperArm", "Forearm", "Hand", "Thigh", "Shin", "Foot"].map(
      (part) => part + side,
    ),
  ),
];

function accessorValues(index) {
  const accessor = gltf.accessors[index];
  const view = gltf.bufferViews[accessor.bufferView];
  const width = { SCALAR: 1, VEC3: 3, VEC4: 4 }[accessor.type];
  const offset = (view.byteOffset || 0) + (accessor.byteOffset || 0);
  return new Float32Array(
    binary.buffer.slice(
      binary.byteOffset + offset,
      binary.byteOffset + offset + accessor.count * width * 4,
    ),
  );
}

function rotationChannel(clipName, boneName) {
  const clip = gltf.animations.find((animation) => animation.name === clipName);
  const channel = clip.channels.find(
    (entry) =>
      entry.target.path === "rotation" &&
      gltf.nodes[entry.target.node].name === boneName,
  );
  return accessorValues(clip.samplers[channel.sampler].output);
}

test("rider v2 has the figure and the board as separate meshes", () => {
  const names = gltf.nodes.map((node) => node.name);
  for (const name of ["Rider", "Board.Deck", "Board.Gear"])
    assert.ok(names.includes(name), name);
});

test("rider v2 has an 18-bone skeleton", () => {
  const joints = gltf.skins[0].joints.map((index) => gltf.nodes[index].name);
  assert.deepEqual([...joints].sort(), [...EXPECTED_BONES].sort());
});

test("rider v2 bakes every clip the state machine and the trick layer ask for", () => {
  const clips = gltf.animations.map((animation) => animation.name);
  for (const name of [...LOOPING, ...ONE_SHOTS, ...LAYERS])
    assert.ok(clips.includes(name), name);
});

test("rider v2 stays inside the triangle budget", () => {
  const triangles = gltf.meshes
    .flatMap((mesh) => mesh.primitives)
    .reduce(
      (sum, primitive) => sum + gltf.accessors[primitive.indices].count / 3,
      0,
    );
  assert.ok(triangles <= 2400, `triangles: ${triangles}`);
});

test("rider v2 carries one embedded 128×128 atlas with nearest sampling", () => {
  assert.equal(gltf.images.length, 1);
  assert.ok(
    gltf.images.every((image) => image.bufferView !== undefined && !image.uri),
  );
  const png = binary.subarray(
    gltf.bufferViews[gltf.images[0].bufferView].byteOffset,
  );
  assert.equal(png.readUInt32BE(16), 128);
  assert.equal(png.readUInt32BE(20), 128);
  assert.ok(gltf.samplers.every((sampler) => sampler.magFilter === 9728));
  const materials = gltf.materials.map((material) => material.name);
  assert.deepEqual([...materials].sort(), ["Deck paint", "Rider atlas"]);
});

test("looping clips end on their first pose, so the loop has no jump", () => {
  for (const clip of LOOPING) {
    for (const bone of ["Hips", "Chest", "ThighL", "UpperArmR"]) {
      const values = rotationChannel(clip, bone);
      const first = values.slice(0, 4);
      const last = values.slice(-4);
      const dot = Math.abs(
        first.reduce((sum, value, i) => sum + value * last[i], 0),
      );
      assert.ok(dot > 0.9999, `${clip} ${bone}: ${dot}`);
    }
  }
});

test("landing ends on the rolling pose, so the follow-up clip starts without a jump", () => {
  for (const bone of ["Hips", "Chest", "ThighL", "ShinR"]) {
    const land = rotationChannel("land", bone).slice(-4);
    const roll = rotationChannel("roll", bone).slice(0, 4);
    const dot = Math.abs(
      land.reduce((sum, value, i) => sum + value * roll[i], 0),
    );
    assert.ok(dot > 0.9999, `${bone}: ${dot}`);
  }
});
