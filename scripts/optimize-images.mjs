#!/usr/bin/env node
/**
 * Resizes all exercise images to max 400px on longest side and converts to WebP.
 * Replaces originals in public/exercises/ and updates exercise-image-map.ts.
 *
 * Usage: node scripts/optimize-images.mjs
 */

import sharp from "sharp";
import { readdirSync, readFileSync, writeFileSync, unlinkSync, statSync } from "fs";
import { join, dirname, extname, basename } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMG_DIR = join(__dirname, "..", "public", "exercises");
const MAP_PATH = join(__dirname, "..", "src", "lib", "exercise-image-map.ts");
const MAX_DIM = 400;
const MAX_BYTES = 80 * 1024;

async function main() {
  const files = readdirSync(IMG_DIR).filter(
    (f) => /\.(png|jpg|jpeg|gif|webp)$/i.test(f)
  );

  let totalBefore = 0;
  let totalAfter = 0;
  const renames = new Map(); // old filename -> new filename

  console.log(`Processing ${files.length} images...\n`);

  for (const file of files) {
    const src = join(IMG_DIR, file);
    const beforeSize = statSync(src).size;
    totalBefore += beforeSize;

    const stem = basename(file, extname(file));
    const newName = `${stem}.webp`;
    const dest = join(IMG_DIR, newName);

    try {
      const img = sharp(src);
      const meta = await img.metadata();
      const longest = Math.max(meta.width ?? 0, meta.height ?? 0);

      let pipeline = img;
      if (longest > MAX_DIM) {
        pipeline = pipeline.resize({
          width: MAX_DIM,
          height: MAX_DIM,
          fit: "inside",
          withoutEnlargement: true,
        });
      }

      // First pass: quality 80
      let buf = await pipeline.webp({ quality: 80 }).toBuffer();

      // If still over target, reduce quality
      if (buf.length > MAX_BYTES) {
        const img2 = sharp(src);
        let p2 = img2;
        if (longest > MAX_DIM) {
          p2 = p2.resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true });
        }
        buf = await p2.webp({ quality: 60 }).toBuffer();
      }

      // If STILL over, go lower
      if (buf.length > MAX_BYTES) {
        const img3 = sharp(src);
        let p3 = img3;
        if (longest > MAX_DIM) {
          p3 = p3.resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true });
        }
        buf = await p3.webp({ quality: 40 }).toBuffer();
      }

      writeFileSync(dest, buf);
      totalAfter += buf.length;

      // Remove original if extension changed
      if (file !== newName) {
        unlinkSync(src);
        renames.set(file, newName);
      }

      const pct = ((1 - buf.length / beforeSize) * 100).toFixed(0);
      console.log(
        `  ${file} → ${newName}  ${(beforeSize / 1024).toFixed(0)}KB → ${(buf.length / 1024).toFixed(0)}KB  (${pct}% smaller)`
      );
    } catch (err) {
      console.error(`  ✗ ${file}: ${err.message}`);
      totalAfter += beforeSize;
    }
  }

  console.log(`\nBefore: ${(totalBefore / 1024 / 1024).toFixed(1)}MB`);
  console.log(`After:  ${(totalAfter / 1024 / 1024).toFixed(1)}MB`);
  console.log(`Saved:  ${((totalBefore - totalAfter) / 1024 / 1024).toFixed(1)}MB (${((1 - totalAfter / totalBefore) * 100).toFixed(0)}%)\n`);

  // Update the image map
  if (renames.size > 0) {
    let mapContent = readFileSync(MAP_PATH, "utf-8");
    for (const [oldName, newName] of renames) {
      const oldPath = `/exercises/${oldName}`;
      const newPath = `/exercises/${newName}`;
      mapContent = mapContent.replaceAll(oldPath, newPath);
    }
    writeFileSync(MAP_PATH, mapContent);
    console.log(`Updated ${MAP_PATH} with ${renames.size} path changes`);
  }
}

main().catch(console.error);
