import sharp from "sharp";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "..", "public");

const BG = "#09090b";
const TEXT = "#ec4899";

async function generateIcon(size, filename) {
  const fontSize = Math.round(size * 0.36);
  const svg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${size}" height="${size}" rx="${Math.round(size * 0.18)}" fill="${BG}"/>
    <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
      font-family="system-ui, -apple-system, sans-serif" font-weight="700"
      font-size="${fontSize}" fill="${TEXT}">TF</text>
  </svg>`;

  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(join(publicDir, filename));

  console.log(`Generated ${filename} (${size}x${size})`);
}

await generateIcon(192, "icon-192.png");
await generateIcon(512, "icon-512.png");
console.log("Done.");
