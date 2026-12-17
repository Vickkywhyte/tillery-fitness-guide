#!/usr/bin/env node
import sharp from "sharp";
import { writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMG_DIR = join(__dirname, "..", "public", "exercises");
const MAX_DIM = 400;

const synonyms = {
  "bw-dead-bug": ["dead bug", "deadbug", "dead bugs"],
  "bw-mountain-climber": ["mountain climber", "mountain climbers", "mountainclimber", "running in place"],
  "bw-burpee": ["burpee", "burpees"],
};

async function fetchAllExercises() {
  const all = [];
  let url = "https://wger.de/api/v2/exerciseinfo/?format=json&language=2&limit=100";
  let page = 0;
  while (url && page < 15) {
    const res = await fetch(url);
    if (!res.ok) break;
    const data = await res.json();
    all.push(...data.results);
    url = data.next;
    page++;
    await new Promise((r) => setTimeout(r, 300));
  }
  return all;
}

async function main() {
  console.log("Fetching wger database...");
  const exercises = await fetchAllExercises();
  console.log(`Fetched ${exercises.length} exercises`);

  const lookup = [];
  for (const ex of exercises) {
    const en = ex.translations?.find((t) => t.language === 2);
    if (!en?.name || !ex.images?.length) continue;
    lookup.push({ name: en.name.toLowerCase(), images: ex.images });
  }
  console.log(`${lookup.length} with images\n`);

  const results = {};

  for (const [id, terms] of Object.entries(synonyms)) {
    let found = null;
    for (const term of terms) {
      found = lookup.find((e) => e.name === term || e.name.includes(term));
      if (found) break;
    }

    if (!found) {
      console.log(`✗ ${id}: no match for [${terms.join(", ")}]`);
      continue;
    }

    console.log(`✓ ${id}: matched "${found.name}" (${found.images.length} images)`);
    const paths = [];

    for (let i = 0; i < Math.min(2, found.images.length); i++) {
      const suffix = i === 0 ? "" : "-end";
      const filename = `${id}${suffix}.webp`;
      const dest = join(IMG_DIR, filename);

      if (existsSync(dest)) {
        console.log(`  already exists: ${filename}`);
        paths.push(`/exercises/${filename}`);
        continue;
      }

      try {
        const res = await fetch(found.images[i].image);
        if (!res.ok) continue;
        const srcBuf = Buffer.from(await res.arrayBuffer());
        const buf = await sharp(srcBuf)
          .resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();
        writeFileSync(dest, buf);
        paths.push(`/exercises/${filename}`);
        console.log(`  saved ${filename} (${(buf.length / 1024).toFixed(0)}KB)`);
      } catch (err) {
        console.log(`  failed: ${err.message}`);
      }
    }

    if (paths.length > 0) {
      results[id] = { start: paths[0], ...(paths[1] ? { end: paths[1] } : {}) };
    }
  }

  console.log("\nResults to add to exercise-image-map.ts:");
  console.log(JSON.stringify(results, null, 2));
}

main().catch(console.error);
