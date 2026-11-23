// Neon district enemies of the angel section (round 2 of 2026-11-23): a camera drone, a scooter
// rider, a flying food truck, a subway car and the big patrol robot with its jet form. Original
// designs, no film or toy figures, no logos. Sizes match angel/kinds.mjs; the scooter faces left
// (the actors mirror it), the jet points down.
import { ShapeBuilder } from "./shape-builder.mjs";

const NEON = Object.freeze({
  black: "#1a1024",
  hull: "#6a5fb0",
  hullLight: "#a89ce8",
  rotor: "#5ce1ff",
  eye: "#ff3b5c",
  jacket: "#e84a8a",
  helmet: "#f4f0ff",
  deck: "#3a3550",
  wheel: "#0f0c18",
  truck: "#ff5fa8",
  truckDark: "#a82e6a",
  awning: "#fff3ac",
  window: "#9fe8ff",
  car: "#a9b8d8",
  carDark: "#5f6d92",
  stripe: "#4d7cff",
  light: "#fff3ac",
  armor: "#3d4fb8",
  armorDark: "#232c70",
  plate: "#e6ecff",
  visor: "#5ce1ff",
  siren: "#ff3b5c",
});
const C = NEON;

export function droneShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.6, 0.05, 1.2, 0.1, C.hullLight);
  for (const x of [-0.5, 0.5]) {
    shape.rect(x - 0.04, 0.1, 0.08, 0.15, C.hullLight);
    shape.rect(x - 0.3, 0.25, 0.6, 0.08, C.rotor);
  }
  shape.disc(0, -0.05, 0.36, C.hull, 10);
  shape.rect(-0.3, -0.5, 0.06, 0.25, C.hullLight);
  shape.rect(0.24, -0.5, 0.06, 0.25, C.hullLight);
  shape.disc(0, -0.1, 0.14, C.black, 8);
  shape.disc(0, -0.1, 0.07, C.eye, 6);
  return shape.build();
}

// The drone's blinking warning light, drawn over the drone while it is about to fire.
export function droneFlashShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, -0.1, 0.3, C.eye, 10);
  shape.disc(0, -0.1, 0.14, C.light, 8);
  return shape.build();
}

// Rider on an electric scooter, facing left (screen −x).
export function scooterShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.95, -0.62, 1.7, 0.14, C.deck);
  shape.rect(-0.9, -0.5, 0.1, 1.05, C.deck);
  shape.rect(-1.05, 0.5, 0.35, 0.09, C.deck);
  shape.disc(-0.8, -0.68, 0.18, C.wheel, 8);
  shape.disc(0.6, -0.68, 0.18, C.wheel, 8);
  shape.rect(0.1, -0.5, 0.18, 0.55, C.black);
  shape.rect(0.32, -0.5, 0.18, 0.5, C.black);
  shape.quad({
    left: -0.05,
    right: 0.6,
    bottom: 0.0,
    top: 0.6,
    topLeft: -0.25,
    topRight: 0.4,
    hex: C.jacket,
  });
  shape.quad({
    left: -0.25,
    right: -0.05,
    bottom: 0.35,
    top: 0.55,
    topLeft: -0.75,
    topRight: -0.25,
    hex: C.jacket,
  });
  shape.disc(-0.02, 0.78, 0.26, C.helmet, 10);
  shape.rect(-0.28, 0.7, 0.2, 0.1, C.window);
  return shape.build();
}

export function foodtruckShape() {
  const shape = new ShapeBuilder();
  shape.rect(-1.8, -0.7, 3.6, 1.5, C.truck);
  shape.rect(-1.8, -0.7, 3.6, 0.22, C.truckDark);
  shape.rect(-1.55, -0.2, 0.7, 0.6, C.window);
  shape.rect(-0.6, 0.05, 2.1, 0.5, C.black);
  shape.rect(-0.55, 0.1, 2.0, 0.35, C.awning);
  for (let index = 0; index < 5; index++)
    shape.rect(
      -0.6 + index * 0.44,
      0.55,
      0.22,
      0.25,
      index % 2 ? C.awning : C.truckDark,
    );
  shape.disc(0.45, 0.95, 0.22, C.awning, 8);
  shape.rect(0.27, 0.92, 0.36, 0.06, C.truckDark);
  shape.disc(-1.1, -0.82, 0.28, C.wheel, 10);
  shape.disc(1.1, -0.82, 0.28, C.wheel, 10);
  shape.disc(-1.1, -0.82, 0.1, C.car, 6);
  shape.disc(1.1, -0.82, 0.1, C.car, 6);
  return shape.build();
}

export function subwayShape() {
  const shape = new ShapeBuilder();
  shape.rect(-5.2, -0.85, 10.4, 1.8, C.car);
  shape.rect(-5.2, -0.85, 10.4, 0.3, C.carDark);
  shape.rect(-5.2, -0.3, 10.4, 0.16, C.stripe);
  for (let index = 0; index < 8; index++)
    shape.rect(-4.6 + index * 1.2, 0.05, 0.75, 0.55, C.window);
  shape.rect(-5.2, 0.85, 10.4, 0.12, C.carDark);
  shape.rect(-5.2, -0.6, 0.2, 0.35, C.light);
  shape.rect(5.0, -0.6, 0.2, 0.35, C.light);
  for (const x of [-4, -2.8, 2.8, 4]) shape.disc(x, -0.95, 0.16, C.wheel, 8);
  return shape.build();
}

// The patrol robot: blocky armour, a visor, a siren light on the helmet.
export function robotShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.75, -1.7, 0.5, 0.9, C.armorDark);
  shape.rect(0.25, -1.7, 0.5, 0.9, C.armorDark);
  shape.rect(-1.0, -0.9, 2.0, 1.5, C.armor);
  shape.rect(-0.6, -0.65, 1.2, 0.95, C.plate);
  shape.rect(-0.12, -0.55, 0.24, 0.75, C.stripe);
  shape.rect(-1.3, -0.8, 0.32, 1.3, C.armorDark);
  shape.rect(0.98, -0.8, 0.32, 1.3, C.armorDark);
  shape.rect(1.0, -1.0, 0.3, 0.25, C.black);
  shape.rect(-0.55, 0.6, 1.1, 0.8, C.armor);
  shape.rect(-0.45, 0.85, 0.9, 0.22, C.visor);
  shape.rect(-0.15, 1.4, 0.3, 0.3, C.siren);
  return shape.build();
}

// The same robot folded into a jet, nose down.
export function jetShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-1.3, 0.9, 0], [1.3, 0.9, 0], [0, -1.7, 0], C.armor);
  shape.triangle([-0.5, 1.4, 0], [0.5, 1.4, 0], [0, -1.2, 0], C.armorDark);
  shape.triangle([-0.18, 0.2, 0], [0.18, 0.2, 0], [0, -0.9, 0], C.visor);
  shape.rect(-0.12, 0.9, 0.24, 0.5, C.stripe);
  shape.rect(-0.45, 1.4, 0.3, 0.3, C.siren);
  shape.rect(0.15, 1.4, 0.3, 0.3, C.light);
  return shape.build();
}
