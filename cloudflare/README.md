# Dinner Tonight on Cloudflare Pages

[Live site](https://dinner-tonight-kitchen.pages.dev/) · [Recipe archive](https://dinner-tonight-kitchen.pages.dev/archive/) · [Meal plans](https://dinner-tonight-kitchen.pages.dev/meal-plans/)

## Build and publish

1. Check out the cloudflare-pages branch and run `node cloudflare/build-cloudflare.mjs` from the repository root with Node.js 22. No package installation is needed.
2. Serve `cloudflare/cloudflare-build/dist/` as the web root to preview the site. Only upload the contents of this directory to Cloudflare Pages.
3. The ZIP in this folder is the December 12, 2026 deployment snapshot. Rebuild after editing the source to get a fresh release. GitHub commits do not update the direct upload on Cloudflare.

## Updating the menu

Add dated editions-YYYY-MM-DD.json and publisher-picks-YYYY-MM-DD.json files here. Weekly meal-plans-YYYY-MM-DD.json files use the Monday date in Los Angeles. Keep previous files and recipe slugs for the archive. The build recreates the scripts and dist directories in cloudflare-build. To refresh feeds, run `python3 cloudflare/cloudflare-build/scripts/refresh-publishers.py` after building, review the generated publisher picks, copy them back here with the publisher-picks- prefix, and rebuild.

The repository's top-level dist and api folders belong to the separate Vercel project.
