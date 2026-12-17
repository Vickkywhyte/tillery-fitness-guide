#!/usr/bin/env node
/**
 * Fixes specific bad image matches from the bulk fetch:
 * - bw-push-up end: replace "Clock Push-Up" with standard "Pushups"
 * - bw-diamond-push-up end: replace "Pushups" with "Push-Ups - Close Triceps Position"
 * - bw-high-knees end: remove bad "Decline Crunch" match
 *
 * Also downloads burpee from wger direct image URLs since free-exercise-db has 0 images.
 */

import sharp from "sharp";
import { writeFileSync, unlinkSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMG_DIR = join(__dirname, "..", "public", "exercises");
const MAX_DIM = 400;
const MAX_BYTES = 80 * 1024;

const BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

async function downloadAndOptimize(imageUrl, destPath) {
  const res = await fetch(imageUrl);
  if (!res.ok) {
    console.log(`  HTTP ${res.status} for ${imageUrl}`);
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
  console.log(`  Saved ${destPath.split("/").pop()} (${(buf.length / 1024).toFixed(0)}KB)`);
  return true;
}

async function main() {
  // Fix 1: bw-push-up — download both start+end from "Pushups"
  console.log("Fixing bw-push-up (using Pushups from free-exercise-db)...");
  await downloadAndOptimize(`${BASE}Pushups/0.jpg`, join(IMG_DIR, "bw-push-up.webp"));
  await downloadAndOptimize(`${BASE}Pushups/1.jpg`, join(IMG_DIR, "bw-push-up-end.webp"));

  // Fix 2: bw-diamond-push-up — download from "Push-Ups - Close Triceps Position"
  console.log("Fixing bw-diamond-push-up (using Push-Ups Close Triceps Position)...");
  await downloadAndOptimize(
    `${BASE}Push-Ups_-_Close_Triceps_Position/0.jpg`,
    join(IMG_DIR, "bw-diamond-push-up.webp")
  );
  await downloadAndOptimize(
    `${BASE}Push-Ups_-_Close_Triceps_Position/1.jpg`,
    join(IMG_DIR, "bw-diamond-push-up-end.webp")
  );

  // Fix 3: bw-high-knees end — the "Decline Crunch" match was wrong, remove it
  const badHighKneesEnd = join(IMG_DIR, "bw-high-knees-end.webp");
  if (existsSync(badHighKneesEnd)) {
    unlinkSync(badHighKneesEnd);
    console.log("Removed bad bw-high-knees-end.webp (Decline Crunch mismatch)");
  }

  // Fix 4: Try to find burpee images from wger direct
  // wger exercise base 325 is "Burpees" - try fetching its images
  console.log("Trying wger for burpee...");
  try {
    const res = await fetch("https://wger.de/api/v2/exerciseinfo/345/?format=json");
    if (res.ok) {
      const data = await res.json();
      const en = data.translations?.find((t) => t.language === 2);
      console.log(`  wger exercise 345: "${en?.name}" (${data.images?.length} images)`);
      if (data.images?.length >= 2) {
        const sorted = data.images.sort((a, b) => (a.is_main === b.is_main ? 0 : a.is_main ? -1 : 1));
        await downloadAndOptimize(sorted[0].image, join(IMG_DIR, "bw-burpee.webp"));
        await downloadAndOptimize(sorted[1].image, join(IMG_DIR, "bw-burpee-end.webp"));
      }
    }
  } catch (e) {
    console.log(`  wger burpee failed: ${e.message}`);
  }

  // Also try wger for bird-dog since free-exercise-db didn't have it
  console.log("Trying wger for bird-dog end...");
  try {
    const res = await fetch("https://wger.de/api/v2/exerciseinfo/?format=json&language=2&limit=100&offset=0");
    if (res.ok) {
      const data = await res.json();
      for (const ex of data.results) {
        const en = ex.translations?.find((t) => t.language === 2);
        if (en?.name?.toLowerCase().includes("bird dog") && ex.images?.length >= 2) {
          console.log(`  Found bird dog: "${en.name}" (${ex.images.length} images)`);
          const sorted = ex.images.sort((a, b) => (a.is_main === b.is_main ? 0 : a.is_main ? -1 : 1));
          await downloadAndOptimize(sorted[1].image, join(IMG_DIR, "bw-bird-dog-end.webp"));
          break;
        }
      }
    }
  } catch (e) {
    console.log(`  wger bird-dog failed: ${e.message}`);
  }

  // Also try more wger pages for bird-dog
  for (let page = 1; page <= 10; page++) {
    if (existsSync(join(IMG_DIR, "bw-bird-dog-end.webp"))) break;
    try {
      const res = await fetch(`https://wger.de/api/v2/exerciseinfo/?format=json&language=2&limit=100&offset=${page * 100}`);
      if (!res.ok) break;
      const data = await res.json();
      for (const ex of data.results) {
        const en = ex.translations?.find((t) => t.language === 2);
        if (en?.name?.toLowerCase().includes("bird") && ex.images?.length >= 2) {
          console.log(`  Found: "${en.name}" (${ex.images.length} images)`);
          const sorted = ex.images.sort((a, b) => (a.is_main === b.is_main ? 0 : a.is_main ? -1 : 1));
          await downloadAndOptimize(sorted[1].image, join(IMG_DIR, "bw-bird-dog-end.webp"));
          break;
        }
      }
      if (!data.next) break;
      await new Promise((r) => setTimeout(r, 400));
    } catch {
      break;
    }
  }

  console.log("\nDone! Check counts:");
  const { readdirSync } = await import("fs");
  const files = readdirSync(IMG_DIR).filter((f) => f.endsWith(".webp"));
  const starts = files.filter((f) => !f.includes("-end"));
  const ends = files.filter((f) => f.includes("-end"));
  console.log(`  ${starts.length} start images, ${ends.length} end images, ${files.length} total`);
}

main().catch(console.error);
