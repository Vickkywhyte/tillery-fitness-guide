#!/usr/bin/env node
/**
 * Fetches missing start/end exercise image pairs from wger.de.
 * For exercises with only one image, tries to find the counterpart.
 * Re-verifies cleared entries. Optimizes to WebP (max 400px, <=80KB).
 * Updates src/lib/exercise-image-map.ts.
 *
 * Usage: node scripts/fetch-missing-pairs.mjs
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

// Our exercise IDs and their wger search terms (manual overrides for tricky ones)
const MANUAL_MATCHES = {
  "bw-squat": ["squat", "air squat", "bodyweight squat"],
  "bw-lunge": ["reverse lunge", "lunge", "lunges"],
  "bw-split-squat": ["bulgarian split squat", "split squat"],
  "bw-jump-squat": ["jump squat", "squat jump", "jump squats"],
  "bw-glute-bridge": ["glute bridge", "hip raise", "bridge"],
  "bw-single-leg-bridge": ["single leg glute bridge", "single-leg hip raise", "one leg bridge"],
  "bw-donkey-kick": ["donkey kick", "donkey kicks", "glute kickback"],
  "bw-rdl-single": ["single leg deadlift", "single-leg romanian deadlift", "one-leg deadlift"],
  "bw-good-morning": ["good morning", "good mornings"],
  "bw-calf-raise": ["calf raise", "standing calf raise", "calf raises"],
  "bw-push-up": ["push-up", "push up", "pushup", "push ups"],
  "bw-incline-push-up": ["incline push-up", "incline push up", "wall push up"],
  "bw-diamond-push-up": ["diamond push-up", "close grip push-up", "close-grip pushup", "narrow grip push-up"],
  "bw-superman": ["superman", "back extension", "hyperextension"],
  "bw-bird-dog": ["bird dog", "bird-dog"],
  "bw-plank": ["front plank", "plank"],
  "bw-dead-bug": ["dead bug", "deadbug"],
  "bw-mountain-climber": ["mountain climber", "mountain climbers"],
  "bw-bicycle-crunch": ["bicycle crunch", "bicycle crunches", "cross body crunch"],
  "bw-leg-raise": ["leg raise", "lying leg raise", "leg raises"],
  "bw-side-plank": ["side plank"],
  "bw-burpee": ["burpee", "burpees"],
  "bw-high-knees": ["high knees", "high knee"],
  "db-goblet-squat": ["goblet squat", "dumbbell squat"],
  "db-lunge": ["dumbbell lunge", "dumbbell reverse lunge", "lunge with dumbbells"],
  "db-rdl": ["dumbbell romanian deadlift", "romanian deadlift", "stiff-legged deadlift"],
  "db-row": ["dumbbell row", "one-arm dumbbell row", "bent over row", "bent-over row"],
  "db-overhead-press": ["overhead press", "shoulder press", "dumbbell shoulder press", "dumbbell press"],
  "db-lateral-raise": ["lateral raise", "side raise", "lateral raises"],
  "db-chest-press": ["dumbbell bench press", "dumbbell chest press", "floor press", "bench press"],
  "db-curl": ["bicep curl", "dumbbell curl", "biceps curl", "dumbbell bicep curl"],
  "db-tricep-ext": ["tricep extension", "overhead tricep extension", "french press", "triceps extension"],
  "db-sumo-squat": ["sumo squat", "sumo deadlift", "wide squat"],
  "db-deadlift": ["dumbbell deadlift", "deadlift"],
  "db-renegade-row": ["renegade row", "plank row"],
};

function normalize(s) {
  return s.toLowerCase().replace(/[-_()]/g, " ").replace(/\s+/g, " ").trim();
}

function matchScore(exerciseTerms, wgerName) {
  const name = normalize(wgerName);
  for (const term of exerciseTerms) {
    const t = normalize(term);
    if (name === t) return 1.0;
    if (name.includes(t) || t.includes(name)) return 0.85;
  }
  // Word overlap
  let bestScore = 0;
  for (const term of exerciseTerms) {
    const wordsA = normalize(term).split(" ");
    const wordsB = name.split(" ");
    const common = wordsA.filter((w) => wordsB.includes(w));
    const score = (2 * common.length) / (wordsA.length + wordsB.length);
    if (score > bestScore) bestScore = score;
  }
  return bestScore;
}

async function fetchAllExercises() {
  const all = [];
  let url = "https://wger.de/api/v2/exerciseinfo/?format=json&language=2&limit=100";
  let page = 0;
  while (url && page < 20) {
    console.log(`  Fetching page ${page + 1}...`);
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`  Failed: ${res.status}`);
      break;
    }
    const data = await res.json();
    all.push(...data.results);
    url = data.next;
    page++;
    await new Promise((r) => setTimeout(r, 400));
  }
  return all;
}

async function downloadAndOptimize(imageUrl, destPath) {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return false;
    const srcBuf = Buffer.from(await res.arrayBuffer());

    const img = sharp(srcBuf);
    const meta = await img.metadata();
    const longest = Math.max(meta.width ?? 0, meta.height ?? 0);

    let pipeline = sharp(srcBuf);
    if (longest > MAX_DIM) {
      pipeline = pipeline.resize({ width: MAX_DIM, height: MAX_DIM, fit: "inside", withoutEnlargement: true });
    }

    let buf = await pipeline.webp({ quality: 80 }).toBuffer();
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
    console.log(`    Download failed: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log("Fetching wger exercise database...\n");
  const wgerExercises = await fetchAllExercises();
  console.log(`\nFetched ${wgerExercises.length} exercises from wger\n`);

  // Build lookup
  const wgerLookup = [];
  for (const ex of wgerExercises) {
    const en = ex.translations?.find((t) => t.language === 2);
    if (!en?.name) continue;
    wgerLookup.push({
      name: en.name,
      images: ex.images || [],
      id: ex.id,
    });
  }
  console.log(`${wgerLookup.length} wger exercises have English names`);
  console.log(`${wgerLookup.filter((e) => e.images.length > 0).length} have at least one image\n`);

  // Current state from disk
  const imageMap = {};
  let newDownloads = 0;
  let fixedFromDisk = 0;

  for (const [ourId, searchTerms] of Object.entries(MANUAL_MATCHES)) {
    // Check what's already on disk
    const startPath = join(IMG_DIR, `${ourId}.webp`);
    const endPath = join(IMG_DIR, `${ourId}-end.webp`);
    const hasStartOnDisk = existsSync(startPath);
    const hasEndOnDisk = existsSync(endPath);

    // Find best wger match
    let bestMatch = null;
    let bestScore = 0;
    for (const wgerEx of wgerLookup) {
      const score = matchScore(searchTerms, wgerEx.name);
      if (score > bestScore && wgerEx.images.length > 0) {
        bestScore = score;
        bestMatch = wgerEx;
      }
    }

    const needsStart = !hasStartOnDisk;
    const needsEnd = !hasEndOnDisk;

    if (!needsStart && !needsEnd) {
      // Both images already exist on disk
      imageMap[ourId] = {
        start: `/exercises/${ourId}.webp`,
        end: `/exercises/${ourId}-end.webp`,
      };
      if (!hasStartOnDisk || !hasEndOnDisk) fixedFromDisk++;
      console.log(`✓ ${ourId}: both images on disk`);
      continue;
    }

    if (!needsStart && needsEnd && hasStartOnDisk) {
      // Has start, needs end — try to get from wger
      if (bestMatch && bestScore >= 0.4) {
        const sortedImgs = bestMatch.images.sort((a, b) =>
          a.is_main === b.is_main ? 0 : a.is_main ? -1 : 1
        );

        if (sortedImgs.length >= 2) {
          console.log(`↓ ${ourId}: has start, fetching end from "${bestMatch.name}" (${sortedImgs.length} images, score: ${bestScore.toFixed(2)})`);
          const ok = await downloadAndOptimize(sortedImgs[1].image, endPath);
          if (ok) {
            newDownloads++;
            imageMap[ourId] = {
              start: `/exercises/${ourId}.webp`,
              end: `/exercises/${ourId}-end.webp`,
            };
            await new Promise((r) => setTimeout(r, 300));
            continue;
          }
        } else {
          console.log(`– ${ourId}: "${bestMatch.name}" only has 1 image on wger, keeping start only`);
        }
      } else {
        console.log(`– ${ourId}: no good wger match (best: ${bestScore.toFixed(2)}), keeping start only`);
      }
      imageMap[ourId] = { start: `/exercises/${ourId}.webp` };
      continue;
    }

    if (needsStart && !needsEnd) {
      // Unusual case: has end but no start
      console.log(`! ${ourId}: has end on disk but no start, trying wger`);
    }

    // Both missing or only end exists — try fetching from wger
    if (bestMatch && bestScore >= 0.4) {
      const sortedImgs = bestMatch.images.sort((a, b) =>
        a.is_main === b.is_main ? 0 : a.is_main ? -1 : 1
      );
      console.log(`↓ ${ourId}: fetching from "${bestMatch.name}" (${sortedImgs.length} images, score: ${bestScore.toFixed(2)})`);

      const entry = {};

      // Download start
      if (needsStart && sortedImgs.length >= 1) {
        const ok = await downloadAndOptimize(sortedImgs[0].image, startPath);
        if (ok) {
          entry.start = `/exercises/${ourId}.webp`;
          newDownloads++;
          await new Promise((r) => setTimeout(r, 300));
        }
      } else if (!needsStart) {
        entry.start = `/exercises/${ourId}.webp`;
      }

      // Download end
      if (needsEnd && sortedImgs.length >= 2) {
        const ok = await downloadAndOptimize(sortedImgs[1].image, endPath);
        if (ok) {
          entry.end = `/exercises/${ourId}-end.webp`;
          newDownloads++;
          await new Promise((r) => setTimeout(r, 300));
        }
      } else if (!needsEnd) {
        entry.end = `/exercises/${ourId}-end.webp`;
      }

      if (entry.start) {
        imageMap[ourId] = entry;
      } else {
        console.log(`  ✗ Failed to download any images`);
        imageMap[ourId] = {};
      }
    } else {
      console.log(`✗ ${ourId}: no wger match (best: ${bestScore.toFixed(2)})`);
      imageMap[ourId] = {};
    }
  }

  // Stats
  const both = Object.values(imageMap).filter((e) => e.start && e.end).length;
  const startOnly = Object.values(imageMap).filter((e) => e.start && !e.end).length;
  const none = Object.values(imageMap).filter((e) => !e.start).length;

  console.log(`\n${"=".repeat(50)}`);
  console.log(`Results:`);
  console.log(`  Both start + end: ${both}`);
  console.log(`  Start only:       ${startOnly}`);
  console.log(`  No images:        ${none}`);
  console.log(`  New downloads:    ${newDownloads}`);
  console.log(`  Fixed from disk:  ${fixedFromDisk}`);

  // Write updated image map
  const entries = Object.entries(imageMap)
    .map(([id, val]) => {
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
