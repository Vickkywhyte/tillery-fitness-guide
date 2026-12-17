#!/usr/bin/env node
/**
 * Fetches exercise images from the wger.de API and saves them to public/exercises/.
 * Writes src/lib/exercise-image-map.ts with a mapping of exerciseId -> image paths.
 *
 * Usage: node scripts/fetch-exercise-images.mjs
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const PUBLIC_DIR = join(ROOT, "public", "exercises");
const IMAGE_MAP_PATH = join(ROOT, "src", "lib", "exercise-image-map.ts");

// Our exercise names from the library (parse them out)
const librarySource = readFileSync(
  join(ROOT, "src", "lib", "exercise-library.ts"),
  "utf-8"
);

const exercises = [];
const regex = /id:\s*"([^"]+)",\s*name:\s*"([^"]+)"/g;
let match;
while ((match = regex.exec(librarySource)) !== null) {
  exercises.push({ id: match[1], name: match[2] });
}

console.log(`Found ${exercises.length} exercises in library`);

// Normalize for fuzzy matching
function normalize(s) {
  return s
    .toLowerCase()
    .replace(/[-_()]/g, " ")
    .replace(/\b(bodyweight|dumbbell|db|bw)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function similarity(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.8;

  const wordsA = na.split(" ");
  const wordsB = nb.split(" ");
  const common = wordsA.filter((w) => wordsB.includes(w));
  const score = (2 * common.length) / (wordsA.length + wordsB.length);
  return score;
}

// Fetch all exercises from wger (paginated)
async function fetchAllExercises() {
  const all = [];
  let url =
    "https://wger.de/api/v2/exerciseinfo/?format=json&language=2&limit=100";
  let page = 0;
  while (url && page < 15) {
    console.log(`Fetching page ${page + 1}...`);
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`Failed to fetch: ${res.status}`);
      break;
    }
    const data = await res.json();
    all.push(...data.results);
    url = data.next;
    page++;
    // small delay to be polite
    await new Promise((r) => setTimeout(r, 300));
  }
  return all;
}

async function downloadImage(imageUrl, destPath) {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return false;
    const buffer = Buffer.from(await res.arrayBuffer());
    writeFileSync(destPath, buffer);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  console.log("Fetching wger exercise database...");
  const wgerExercises = await fetchAllExercises();
  console.log(`Fetched ${wgerExercises.length} exercises from wger`);

  // Build lookup: english name -> images
  const wgerLookup = [];
  for (const ex of wgerExercises) {
    const englishTranslation = ex.translations?.find(
      (t) => t.language === 2
    );
    if (!englishTranslation?.name) continue;
    if (!ex.images || ex.images.length === 0) continue;
    wgerLookup.push({
      name: englishTranslation.name,
      images: ex.images,
    });
  }
  console.log(`${wgerLookup.length} wger exercises have both name and images`);

  const imageMap = {};
  let downloaded = 0;

  for (const ourEx of exercises) {
    // Find best match
    let bestMatch = null;
    let bestScore = 0;
    for (const wgerEx of wgerLookup) {
      const score = similarity(ourEx.name, wgerEx.name);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = wgerEx;
      }
    }

    if (bestScore < 0.4 || !bestMatch) {
      console.log(`  ✗ No match for "${ourEx.name}" (best: ${bestScore.toFixed(2)})`);
      continue;
    }

    console.log(
      `  ✓ "${ourEx.name}" → "${bestMatch.name}" (score: ${bestScore.toFixed(2)}, ${bestMatch.images.length} images)`
    );

    const imgs = bestMatch.images.sort((a, b) =>
      a.is_main === b.is_main ? 0 : a.is_main ? -1 : 1
    );

    // Download up to 2 images (start/end)
    const paths = [];
    for (let i = 0; i < Math.min(2, imgs.length); i++) {
      const suffix = i === 0 ? "" : "-end";
      const url = imgs[i].image;
      const ext = url.match(/\.(png|jpg|jpeg|gif|webp)/i)?.[1] || "jpg";
      const filename = `${ourEx.id}${suffix}.${ext}`;
      const destPath = join(PUBLIC_DIR, filename);

      if (existsSync(destPath)) {
        paths.push(`/exercises/${filename}`);
        continue;
      }

      const ok = await downloadImage(url, destPath);
      if (ok) {
        paths.push(`/exercises/${filename}`);
        downloaded++;
        // polite delay
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    if (paths.length > 0) {
      imageMap[ourEx.id] = {
        start: paths[0],
        ...(paths[1] ? { end: paths[1] } : {}),
      };
    }
  }

  console.log(`\nDownloaded ${downloaded} new images`);
  console.log(`Mapped ${Object.keys(imageMap).length} of ${exercises.length} exercises`);

  // Write the TypeScript map
  const tsContent = `export const exerciseImageMap: Record<string, { start: string; end?: string }> = ${JSON.stringify(imageMap, null, 2)};\n`;
  writeFileSync(IMAGE_MAP_PATH, tsContent);
  console.log(`Wrote ${IMAGE_MAP_PATH}`);
}

main().catch(console.error);
