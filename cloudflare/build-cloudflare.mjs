import { copyFile, mkdir, readdir } from 'node:fs/promises';

const source = new URL('./', import.meta.url);
const output = new URL('./cloudflare-build/', source);
const groups = ['editions', 'publisher-picks', 'meal-plans'];

async function copy(name, destination) {
  await copyFile(new URL(name, source), new URL(destination, output));
}

await mkdir(new URL('dist/', output), { recursive: true });
const files = await readdir(source);
for (const group of groups) {
  await mkdir(new URL(`scripts/${group}/`, output), { recursive: true });
  for (const file of files) {
    if (!file.startsWith(group + '-')) continue;
    const dateFile = file.slice(group.length + 1);
    if (/^\d{4}-\d{2}-\d{2}\.json$/.test(dateFile)) {
      await copy(file, `scripts/${group}/${dateFile}`);
    }
  }
}
for (const file of ['app.js', 'style.css', 'recipes.mjs']) await copy(file, 'dist/' + file);
for (const file of ['home.html', 'build-pages.mjs', 'refresh-publishers.py']) await copy(file, 'scripts/' + file);
await import('./cloudflare-build/scripts/build-pages.mjs');
