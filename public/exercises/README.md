# Exercise Images

Images sourced from [wger.de](https://wger.de/) exercise database (open-source, CC-licensed).

## To regenerate images

```bash
node scripts/fetch-exercise-images.mjs
```

This fetches exercise images from the wger API, fuzzy-matches them against
our exercise library, and saves them here. It also writes `src/lib/exercise-image-map.ts`.

Images not in the map will show a colored placeholder with the exercise name.
