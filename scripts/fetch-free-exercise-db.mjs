#!/usr/bin/env node
/**
 * Fetches paired start/end exercise images from free-exercise-db
 * (https://github.com/yuhonas/free-exercise-db).
 * Each exercise has an `images` array with paths like "Exercise_Name/0.jpg" (start)
 * and "Exercise_Name/1.jpg" (end).
 *
 * Downloads, converts to optimized WebP, and updates exercise-image-map.ts.
 */

import sharp from "sharp";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const IMG_DIR = join(ROOT, "public", "exercises");
const MAP_PATH = join(ROOT, "src", "lib", "exercise-image-map.ts");
const MAX_DIM = 400;
const MAX_BYTES = 80 * 1024;

const BASE_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

// Map our exercise IDs to search terms for free-exercise-db matching
const EXERCISE_SEARCHES = {
  "bw-squat": ["bodyweight squat", "air squat", "squat"],
  "bw-lunge": ["reverse lunge", "lunge", "bodyweight lunge"],
  "bw-split-squat": ["bulgarian split squat", "split squat", "single leg split squat"],
  "bw-jump-squat": ["jump squat", "squat jump", "jump squats"],
  "bw-glute-bridge": ["glute bridge", "bridge", "hip raise"],
  "bw-single-leg-bridge": ["single leg glute bridge", "single leg bridge", "one leg bridge", "single leg hip raise"],
  "bw-donkey-kick": ["donkey kick", "donkey kicks", "glute kickback", "kneeling kickback"],
  "bw-rdl-single": ["single leg deadlift", "single leg romanian deadlift", "one leg deadlift"],
  "bw-good-morning": ["good morning", "good mornings"],
  "bw-calf-raise": ["calf raise", "standing calf raise", "calf raises", "bodyweight standing calf raise"],
  "bw-push-up": ["push up", "push-up", "pushup"],
  "bw-incline-push-up": ["incline push up", "incline push-up", "incline pushup"],
  "bw-diamond-push-up": ["diamond push up", "diamond push-up", "close grip push up", "close-grip pushup"],
  "bw-superman": ["superman", "superman hold", "back extension lying", "hyperextension"],
  "bw-bird-dog": ["bird dog", "bird-dog"],
  "bw-plank": ["plank", "front plank"],
  "bw-dead-bug": ["dead bug", "deadbug"],
  "bw-mountain-climber": ["mountain climber", "mountain climbers"],
  "bw-bicycle-crunch": ["bicycle crunch", "bicycle crunches", "cross body crunch"],
  "bw-leg-raise": ["lying leg raise", "leg raise", "flat bench lying leg raise"],
  "bw-side-plank": ["side plank", "side bridge"],
  "bw-burpee": ["burpee", "burpees"],
  "bw-high-knees": ["high knees", "high knee", "run in place"],
  "db-goblet-squat": ["goblet squat", "dumbbell squat"],
  "db-lunge": ["dumbbell lunge", "dumbbell reverse lunge", "lunge with dumbbells"],
  "db-rdl": ["dumbbell romanian deadlift", "romanian deadlift", "stiff leg deadlift", "stiff-legged deadlift"],
  "db-row": ["dumbbell row", "bent over dumbbell row", "one arm dumbbell row", "bent over row"],
  "db-overhead-press": ["dumbbell shoulder press", "overhead press", "shoulder press", "dumbbell press standing"],
  "db-lateral-raise": ["lateral raise", "dumbbell lateral raise", "side raise"],
  "db-chest-press": ["dumbbell bench press", "dumbbell chest press", "dumbbell floor press", "bench press"],
  "db-curl": ["bicep curl", "dumbbell curl", "dumbbell bicep curl", "biceps curl"],
  "db-tricep-ext": ["tricep extension", "overhead tricep extension", "dumbbell tricep extension", "french press"],
  "db-sumo-squat": ["sumo squat", "sumo deadlift", "wide squat", "dumbbell sumo squat"],
  "db-deadlift": ["dumbbell deadlift", "deadlift", "conventional deadlift"],
  "db-renegade-row": ["renegade row", "plank row"],
};

function normalize(s) {
  return s.toLowerCase()
    .replace(/[-_()\/,]/g, " ")
    .replace(/\b(bodyweight|bw|db|dumbbell|barbell|with)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function matchScore(searchTerms, dbName) {
  const name = normalize(dbName);
  for (const term of searchTerms) {
    const t = normalize(term);
    if (name === t) return 1.0;
  }
  for (const term of searchTerms) {
    const t = normalize(term);
    if (name.includes(t) || t.includes(name)) return 0.85;
  }
  // Word overlap
  let best = 0;
  for (const term of searchTerms) {
    const wordsA = normalize(term).split(" ").filter(Boolean);
    const wordsB = name.split(" ").filter(Boolean);
    const common = wordsA.filter((w) => wordsB.some((b) => b === w || b.includes(w) || w.includes(b)));
    const score = (2 * common.length) / (wordsA.length + wordsB.length);
    if (score > best) best = score;
  }
  return best;
}

async function downloadAndOptimize(imageUrl, destPath) {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      console.log(`    HTTP ${res.status} for ${imageUrl.split("/").slice(-2).join("/")}`);
      return false;
    }
    const srcBuf = Buffer.from(await res.arrayBuffer());

    let buf = await sharp(srcBuf)
      .resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    if (buf.length > MAX_BYTES) {
      buf = await sharp(srcBuf)
        .resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 60 })
        .toBuffer();
    }
    if (buf.length > MAX_BYTES) {
      buf = await sharp(srcBuf)
        .resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 40 })
        .toBuffer();
    }

    writeFileSync(destPath, buf);
    console.log(`    Saved ${destPath.split("/").pop()} (${(buf.length / 1024).toFixed(0)}KB)`);
    return true;
  } catch (err) {
    console.log(`    Error: ${err.message}`);
    return false;
  }
}

async function main() {
  // Fetch the exercise database JSON
  console.log("Fetching free-exercise-db exercises.json...");
  const res = await fetch("https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json");
  if (!res.ok) {
    console.error(`Failed to fetch: ${res.status}`);
    process.exit(1);
  }
  const dbExercises = await res.json();
  console.log(`Fetched ${dbExercises.length} exercises from free-exercise-db\n`);

  // Load current image map to know what already has both images
  const currentMapSrc = readFileSync(MAP_PATH, "utf-8");

  // Parse current map entries
  const currentMap = {};
  const mapRegex = /"([^"]+)":\s*\{([^}]*)\}/g;
  let m;
  while ((m = mapRegex.exec(currentMapSrc)) !== null) {
    const id = m[1];
    const body = m[2];
    const startMatch = body.match(/"start":\s*"([^"]+)"/);
    const endMatch = body.match(/"end":\s*"([^"]+)"/);
    currentMap[id] = {
      start: startMatch?.[1] || undefined,
      end: endMatch?.[1] || undefined,
    };
  }

  // Exercises that need images (missing start, end, or both)
  const needsWork = Object.entries(EXERCISE_SEARCHES).filter(([id]) => {
    const entry = currentMap[id];
    return !entry || !entry.start || !entry.end;
  });

  console.log(`${needsWork.length} exercises need start and/or end images\n`);

  let newDownloads = 0;
  let upgraded = 0;

  for (const [ourId, searchTerms] of needsWork) {
    const current = currentMap[ourId] || {};
    const needsStart = !current.start;
    const needsEnd = !current.end;

    // Find best match in free-exercise-db
    let bestMatch = null;
    let bestScore = 0;
    for (const dbEx of dbExercises) {
      const score = matchScore(searchTerms, dbEx.name);
      if (score > bestScore && dbEx.images && dbEx.images.length >= 2) {
        bestScore = score;
        bestMatch = dbEx;
      }
    }

    // If we only need end, also consider single-image matches with 1+ image
    if (!needsStart && needsEnd && !bestMatch) {
      for (const dbEx of dbExercises) {
        const score = matchScore(searchTerms, dbEx.name);
        if (score > bestScore && dbEx.images && dbEx.images.length >= 1) {
          bestScore = score;
          bestMatch = dbEx;
        }
      }
    }

    if (!bestMatch || bestScore < 0.4) {
      console.log(`✗ ${ourId}: no match in free-exercise-db (best: ${bestScore.toFixed(2)})`);
      continue;
    }

    console.log(`✓ ${ourId}: matched "${bestMatch.name}" (${bestMatch.images.length} images, score: ${bestScore.toFixed(2)})`);

    // Sort images: 0.jpg first, 1.jpg second
    const sortedImages = [...bestMatch.images].sort();
    const startImagePath = sortedImages[0];
    const endImagePath = sortedImages.length >= 2 ? sortedImages[1] : null;

    const startUrl = `${BASE_URL}${encodeURI(startImagePath)}`;
    const endUrl = endImagePath ? `${BASE_URL}${encodeURI(endImagePath)}` : null;

    let gotStart = !needsStart;
    let gotEnd = !needsEnd;

    if (needsStart && startImagePath) {
      const dest = join(IMG_DIR, `${ourId}.webp`);
      gotStart = await downloadAndOptimize(startUrl, dest);
      if (gotStart) newDownloads++;
      await new Promise((r) => setTimeout(r, 200));
    }

    if (needsEnd && endUrl) {
      const dest = join(IMG_DIR, `${ourId}-end.webp`);
      gotEnd = await downloadAndOptimize(endUrl, dest);
      if (gotEnd) newDownloads++;
      await new Promise((r) => setTimeout(r, 200));
    }

    // Update map
    if (gotStart) currentMap[ourId] = { ...currentMap[ourId], start: `/exercises/${ourId}.webp` };
    if (gotEnd) currentMap[ourId] = { ...currentMap[ourId], end: `/exercises/${ourId}-end.webp` };
    if (gotStart || gotEnd) upgraded++;
  }

  // Stats
  const both = Object.values(currentMap).filter((e) => e.start && e.end).length;
  const startOnly = Object.values(currentMap).filter((e) => e.start && !e.end).length;
  const none = Object.values(currentMap).filter((e) => !e.start && !e.end).length;

  console.log(`\n${"=".repeat(50)}`);
  console.log(`Results:`);
  console.log(`  Both start + end: ${both}`);
  console.log(`  Start only:       ${startOnly}`);
  console.log(`  No images:        ${none}`);
  console.log(`  New downloads:    ${newDownloads}`);
  console.log(`  Exercises upgraded: ${upgraded}`);

  // Write updated image map
  const allIds = Object.keys(EXERCISE_SEARCHES);
  const entries = allIds
    .map((id) => {
      const val = currentMap[id] || {};
      if (!val.start && !val.end) return `  "${id}": {}`;
      const parts = [];
      if (val.start) parts.push(`    "start": "${val.start}"`);
      if (val.end) parts.push(`    "end": "${val.end}"`);
      return `  "${id}": {\n${parts.join(",\n")}\n  }`;
    })
    .join(",\n");

  const tsContent = `export const exerciseImageMap: Record<string, { start?: string; end?: string }> = {\n${entries}\n};\n`;
  writeFileSync(MAP_PATH, tsContent);
  console.log(`\nWrote ${MAP_PATH}`);
}

main().catch(console.error);
