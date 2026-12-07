# Dinner Tonight

A buildless dinner inspiration site with recipe filters, saved recipes, and serving adjustments.

Live site: https://dinner-tonight-kitchen.mark-hickok-2405.chatgpt.site/

Instagram: https://www.instagram.com/sharyu.chef/

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist`, then open http://localhost:8000. No build or dependencies are required.

## Instagram

The site links to @sharyu.chef and embeds three selected public Instagram posts. These embeds depend on Instagram permitting embeds and the visitor’s browser settings. Each has a direct post link as a fallback. This is a curated selection, not an automatically synchronized feed. Update the post URLs in `dist/index.html` to change the selection. No Instagram credentials or access tokens are stored.

## Hosting

`.openai/hosting.json` identifies the existing Sites deployment. GitHub is a source copy; pushing to this repository does not automatically deploy the live Site. Publish changes through Sites.

Recipe favorites are stored in the visitor’s browser. Recipe imagery is loaded from Unsplash; fonts from Google Fonts.
