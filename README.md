# Dinner Tonight

A buildless dinner inspiration site with recipe filters, saved recipes, and serving adjustments.

Live site: https://dinner-tonight-gamma.vercel.app/

Original Sites version: https://dinner-tonight-kitchen.mark-hickok-2405.chatgpt.site/

Instagram: https://www.instagram.com/sharyu.chef/

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist`, then open http://localhost:8000. No build or dependencies are required.

## Instagram

The site links to @sharyu.chef and embeds three selected public Instagram posts. These embeds depend on Instagram permitting embeds and the visitor’s browser settings. Each has a direct post link as a fallback. This is a curated selection, not an automatically synchronized feed. Update the post URLs in `dist/index.html` to change the selection. No Instagram credentials or access tokens are stored.

## Hosting

The Vercel project is connected to this GitHub repository. Push changes to `main` to update the production site automatically. Other branches receive preview deployments. `vercel.json` serves `dist` directly without an install or build step.

Edit `dist/index.html`, `dist/style.css`, or `dist/app.js`, commit, and push to `main`. Check the Vercel deployment status before expecting the live page to update.

`.openai/hosting.json` identifies the original Sites deployment. The original `chatgpt.site` URL is separate and does not update from GitHub pushes.

Recipe favorites are stored in the visitor’s browser. Recipe imagery is loaded from Unsplash; fonts from Google Fonts.
