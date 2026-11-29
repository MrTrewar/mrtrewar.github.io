// Pixel comparison of two capture folders (ImageMagick).
// node skate-3d/tools/capture/compare.mjs <vorher> <nachher> [--diff <ordner>]
import { execFile } from "node:child_process";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs, promisify } from "node:util";

const run = promisify(execFile);

async function differingPixels(before, after, diffFile) {
  try {
    await run("magick", [
      "compare",
      "-metric",
      "AE",
      before,
      after,
      diffFile || "null:",
    ]);
    return 0;
  } catch (error) {
    // compare exits with 1 when images differ and writes the metric to stderr.
    const count = Number.parseFloat(String(error.stderr).trim().split(/\s/)[0]);
    if (error.code === 1 && Number.isFinite(count)) return count;
    throw new Error(
      `Vergleich fehlgeschlagen für ${path.basename(before)}: ${error.stderr || error.message}`,
    );
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { diff: { type: "string" } },
  });
  if (positionals.length !== 2)
    throw new Error("Aufruf: compare.mjs <vorher> <nachher> [--diff <ordner>]");
  const [beforeDir, afterDir] = positionals.map((dir) => path.resolve(dir));
  if (values.diff) await mkdir(values.diff, { recursive: true });
  const beforeFiles = (await readdir(beforeDir))
    .filter((name) => name.endsWith(".png"))
    .sort();
  const afterFiles = new Set(
    (await readdir(afterDir)).filter((name) => name.endsWith(".png")),
  );
  const rows = [];
  for (const name of beforeFiles) {
    if (!afterFiles.has(name)) {
      rows.push({ name, pixels: "fehlt" });
      continue;
    }
    const diffFile = values.diff ? path.join(values.diff, name) : null;
    rows.push({
      name,
      pixels: await differingPixels(
        path.join(beforeDir, name),
        path.join(afterDir, name),
        diffFile,
      ),
    });
  }
  for (const name of afterFiles)
    if (!beforeFiles.includes(name)) rows.push({ name, pixels: "neu" });
  const width = Math.max(...rows.map((row) => row.name.length));
  process.stdout.write(
    rows.map((row) => `${row.name.padEnd(width)}  ${row.pixels}`).join("\n") +
      "\n",
  );
  if (rows.some((row) => row.pixels !== 0)) process.exitCode = 1;
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(2);
});
