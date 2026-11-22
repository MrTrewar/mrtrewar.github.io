// Fixed chunks of the "Erste Line" (spec 10: the guided first run on a fixed chunk order). Every
// lesson opens with a long platform (time to read), then repeats its action. meta/tutorial.mjs
// plays them in this order; they never appear in the random course.
const lesson = (id, pieces) =>
  Object.freeze({
    id: `lesson-${id}`,
    world: "jungle",
    role: "lesson",
    difficulty: 1,
    minStage: Infinity,
    tags: ["lesson"],
    inputs: Object.freeze(
      ["push", "brake"].filter((input) =>
        pieces.some((piece) => piece.startsWith(input)),
      ),
    ),
    pieces: Object.freeze(pieces),
  });

export const LESSON_CHUNKS = Object.freeze([
  lesson("jump", ["rest", "rest", "rest"]),
  lesson("push", ["rest", "push", "push"]),
  lesson("brake", ["rest", "brake2", "rest", "brake"]),
  lesson("grind", ["rest", "rail", "rest", "rail", "rest"]),
  lesson("flip", ["rest", "rest", "rest", "rest"]),
  lesson("line", ["rest", "push", "rest", "brake", "rest", "rail", "rest", "rest"]),
]);
