import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
const editionRoot = new URL('./editions/', import.meta.url);
const latestEdition = (await readdir(editionRoot)).filter(name => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().at(-1);
const featured = JSON.parse(await readFile(new URL(latestEdition, editionRoot), 'utf8'));
await writeFile(new URL('../dist/featured.mjs', import.meta.url), 'export const recipes = ' + JSON.stringify(featured, null, 2) + ';\n');
const { dualUnits, escapeHtml, photo, recipeCard, recipePath, recipes } = await import('../dist/recipes.mjs');

const origin = 'https://eattonight.pages.dev';
const siteName = 'Dinner Tonight';
const heroPhotos = [
  ['photo-1532550907401-a500c9a57435', 'Chicken dinner'],
  ['photo-1473093295043-cdd812d0e601', 'Pasta with basil and tomatoes'],
  ['photo-1512621776951-a57141f2eefd', 'Colorful vegetable bowl'],
  ['photo-1603133872878-684f208fb84b', 'Fried rice with vegetables'],
];
const editionDay = Date.parse(latestEdition.slice(0, 10)) / 86400000;
const [heroPhoto, heroAlt] = heroPhotos[(editionDay + 1) % heroPhotos.length];
const heroImage = photo(heroPhoto);
const quickPath = '/quick-dinner-ideas/';
const pantryPath = '/pantry-dinner-ideas/';
const pagePaths = [];

function head({ title, description, path, image = heroImage }) {
  const url = origin + path;
  const tags = {
    description,
    'og:type': 'website',
    'og:site_name': siteName,
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:image': image,
    'twitter:card': 'summary_large_image',
  };
  const meta = Object.entries(tags).map(([key, value]) => {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    return `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;
  }).join('\n');

  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
${meta}
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="stylesheet" href="/style.css">`;
}

function recipeData(recipe, ingredients) {
  return {
    '@context': 'https://schema.org', '@type': 'Recipe',
    name: recipe.title, recipeCategory: 'Dinner', recipeYield: '2 servings',
    totalTime: 'PT' + recipe.time + 'M', recipeIngredient: ingredients,
    recipeInstructions: recipe.steps.map(text => ({ '@type': 'HowToStep', text: dualUnits(text) })),
    author: { '@type': 'Organization', name: siteName, url: origin + '/' },
  };
}

function editorialPage(metadata, content) {
  const url = origin + metadata.path;
  const name = metadata.title.split(' | ')[0];
  const crumbs = [['Dinner Tonight', '/']];
  if (metadata.path.startsWith('/recipes/')) crumbs.push(['Recipe archive', '/archive/']);
  if (metadata.path.startsWith('/meal-plans/20')) crumbs.push(['Weekly meal plans', '/meal-plans/']);
  if (metadata.path.endsWith('/dense-bean-salad/')) crumbs.push(['Week of ' + metadata.path.split('/')[2], metadata.path.replace('dense-bean-salad/', '')]);
  crumbs.push([name, metadata.path]);
  const items = [...new Set(Array.from(content.matchAll(/href="(\/(?:recipes|meal-plans)\/[^"#]+)"/g), m => m[1]))];
  const page = { '@type': items.length && !metadata.data ? 'CollectionPage' : 'WebPage', url, name,
    description: metadata.description, isPartOf: { '@type': 'WebSite', name: siteName, url: origin + '/' },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name,path],i)=>({
      '@type':'ListItem', position:i+1, name, item:origin+path })) } };
  if (metadata.data) page.mainEntity = { ...metadata.data, mainEntityOfPage: url };
  else if (items.length) page.mainEntity = { '@type':'ItemList', itemListElement:items.map((path,i)=>({
    '@type':'ListItem', position:i+1, url:origin+path })) };
  metadata.data = { '@context':'https://schema.org', ...page };
  return `<!doctype html>
<html lang="en">
<head>
${head(metadata)}
${metadata.data ? '<script type="application/ld+json">' + JSON.stringify(metadata.data).replaceAll('<', '\\u003c') + '</script>' : ''}
</head>
<body>
<header>
  <a class="brand" href="/" aria-label="Dinner Tonight home">dinner<span>tonight<span class="brand-dot" aria-hidden="true">✳</span></span></a>
  <a class="instagram-link" href="/#finder">Find your dinner</a>
</header>
<main class="editorial-page">
${content}
</main>
<footer><a class="footer-brand" href="/">Dinner Tonight</a></footer>
</body>
</html>
`;
}

const editionsDirectory = new URL('./editions/', import.meta.url);
const editions = [];
const catalog = new Map();
for (const file of (await readdir(editionsDirectory)).filter(name => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().reverse()) {
  const entries = JSON.parse(await readFile(new URL(file, editionsDirectory), 'utf8'));
  const date = file.slice(0, 10);
  const label = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  editions.push({ date, label, entries });
  for (const entry of entries) {
    if (!catalog.has(entry.slug)) catalog.set(entry.slug, entry);
  }
}
for (const entry of recipes) catalog.set(entry.slug, entry);
const sidebar = `<aside class="archive-rail" aria-label="Archive and social links"><a href="/meal-plans/">Weekly meal plan</a><a href="/archive/">Recipe archive</a><a class="rail-week" href="/archive/#week-${editions[0].date}">${editions[0].label}</a><a class="rail-social" href="https://www.instagram.com/sharyu.chef/">Instagram</a><a class="rail-social" href="https://substack.com/sharyubarapatrey">Substack</a><a class="rail-social" href="https://darkpastry.pages.dev/">Dark Pastry · Coming soon</a></aside>`;

async function writePage(path, markup) {
  const directory = new URL(`../dist${path}`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), markup.replace('<body>', '<body>' + sidebar));
  pagePaths.push(path);
}

function recipeLink(id) {
  const recipe = [...catalog.values()].find(candidate => candidate.id === id);
  return `<a href="${recipePath(recipe)}">${escapeHtml(recipe.title)}</a>`;
}

const publisherSections = new Map();
const publisherPicks = new Map();
for (const edition of editions) {
  let picks;
  try {
    picks = JSON.parse(await readFile(new URL('./publisher-picks/' + edition.date + '.json', import.meta.url), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') continue;
    throw error;
  }
  publisherPicks.set(edition.date, picks);
  const lists = Object.entries(picks).map(([publisher, links]) =>
    `<h3>${escapeHtml(publisher)}</h3><ul class="recipe-links">${links.map(link =>
      `<li><a href="${escapeHtml(link.url)}">${escapeHtml(link.title)}</a></li>`).join('')}</ul>`);
  publisherSections.set(edition.date, `<section class="dinner-guides"><h2>From other kitchens</h2>${lists.join('')}</section>`);
}
const home = await readFile(new URL('./home.html', import.meta.url), 'utf8');
const siteData = { '@context':'https://schema.org', '@graph':[
  { '@type':'WebSite', '@id':origin+'/#site', name:siteName, url:origin+'/', creator: {"@type": "Person", "name": "Sharyu Barapatrey", "sameAs": ["https://www.instagram.com/sharyu.chef/", "https://substack.com/sharyubarapatrey"]} },
  { '@type':'CollectionPage', name:'Dinner ideas for two', url:origin+'/', isPartOf:{'@id':origin+'/#site'},
    dateModified:editions[0].date, mainEntity:{'@type':'ItemList',name:'Dinners for two · '+editions[0].label,
    itemListElement:recipes.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.title,url:origin+recipePath(r)}))} }
] };
await writePage('/', home
  .replaceAll('{{hero-photo}}', heroPhoto)
  .replace('{{hero-alt}}', heroAlt)
  .replace('<!-- publisher-picks -->', publisherSections.get(editions[0].date) || '')
  .replace('<!-- page-head -->', head({
    title: 'What Should I Eat for Dinner? Recipe Picker for Two | Dinner Tonight',
    description: 'Find what to eat tonight with a dinner picker for two. Filter by ingredients, time or diet, browse daily recipes, or plan a week of dinners with one grocery shop.',
    path: '/',
  }) + `\n<script type="application/ld+json">${JSON.stringify(siteData)}</script>`)
  .replace('<!-- quick-answer -->', [...recipes].sort((a,b)=>a.time-b.time).slice(0,3).map(r => '<li>'+recipeLink(r.id)+' · '+r.time+' minutes. '+escapeHtml(r.desc)+'</li>').join(''))
  .replace('<!-- recipe-count -->', `${recipes.length} dinners to discover`)
  .replace('<!-- recipe-cards -->', recipes.map(recipe =>
    recipeCard(recipe).replace('<button class="save', '<button disabled class="save')).join('\n')));

for (const recipe of catalog.values()) {
  const path = recipePath(recipe);
  const ingredients = recipe.ingredients.map(parts => dualUnits(parts.filter(part => part !== '').join(' ')));
  const image = photo(recipe.img);
  const similar = recipes.filter(candidate => candidate.id !== recipe.id &&
    candidate.mood.some(mood => recipe.mood.includes(mood))).slice(0, 3);

  await writePage(path, editorialPage({
    title: `${recipe.title} Recipe (${recipe.time} Minutes) | Dinner Tonight`,
    description: `Make ${recipe.title.toLowerCase()} for two in ${recipe.time} minutes. ${recipe.desc} See the ingredients and step-by-step directions.`,
    path,
    data: { ...recipeData(recipe, [...ingredients, "Salt and pepper to taste"]), description: recipe.desc, datePublished: editions.findLast(e => e.entries.some(r => r.slug === recipe.slug))?.date, url: origin + path },
    image,
  }, `<article>
  ${editions.filter(edition => edition.entries.some(entry => entry.slug === recipe.slug)).slice(0, 1).map(edition =>
    `<a class="recipe-edition-link" href="/archive/#week-${edition.date}">${edition.label} edition</a>`).join('')}
  <h1>${escapeHtml(recipe.title)}</h1>
  <p>${recipe.time} minutes · 2 servings${recipe.diet.length ? ' · ' + escapeHtml(recipe.diet.join(', ')) : ''}</p>
  <p>${escapeHtml(recipe.desc)}</p>
  <figure class="recipe-photo">
    <img src="${escapeHtml(image)}" alt="" fetchpriority="high">
    <figcaption>Serving inspiration</figcaption>
  </figure>
  <div class="detail-grid">
    <section>
      <h2>Ingredients</h2>
      <ul>${ingredients.map(ingredient => `<li>${escapeHtml(ingredient)}</li>`).join('')}<li>Salt and pepper to taste</li></ul>
    </section>
    <section>
      <h2>Directions</h2>
      <ol>${recipe.steps.map(step => `<li>${escapeHtml(dualUnits(step))}</li>`).join('')}</ol>
    </section>
  </div>
  <h2>More dinner ideas</h2>
  <ul class="recipe-links">${similar.map(candidate => `<li>${recipeLink(candidate.id)}</li>`).join('')}</ul>
  <p><a href="/">Try the dinner picker</a></p>
</article>`));
}

function archiveRow(title, href, detail) {
  return `<li><a href="${escapeHtml(href)}"><span>${escapeHtml(title)}</span><small>${escapeHtml(detail)}</small></a></li>`;
}

function archiveEdition({ date, label, entries }) {
  const originals = entries.map(recipe =>
    archiveRow(recipe.title, recipePath(recipe), recipe.time + ' min')).join('');
  const picks = Object.entries(publisherPicks.get(date) || {}).flatMap(([publisher, links]) =>
    links.map(link => archiveRow(link.title, link.url, publisher))).join('');
  return `<section id="week-${date}" class="menu-edition">
    <h2><time datetime="${date}">${label}</time></h2>
    <div class="edition-columns">
      <section><h3>Dinner Tonight recipes</h3><ul class="edition-list">${originals}</ul></section>
      ${picks ? `<section><h3>From other kitchens</h3><ul class="edition-list">${picks}</ul></section>` : ''}
    </div>
  </section>`;
}

const planDir = new URL('./meal-plans/', import.meta.url);
const planFiles = (await readdir(planDir)).filter(file => /^\d{4}-\d{2}-\d{2}\.json$/.test(file)).sort().reverse();
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const list = items => items.map(item => '<li>' + escapeHtml(item) + '</li>').join('');
const weeklyPlans = [];
for (const file of planFiles) {
  const week = file.slice(0, 10);
  const plan = JSON.parse(await readFile(new URL(file, planDir), 'utf8'));
  if (plan.dinners.length !== 7 || plan.dinners.filter(([slug]) => slug === 'salad').length !== 1)
    throw new Error('Expected seven dinners including a dense bean salad for ' + week);
  const salad = plan.salad;
  const id = 'salad-' + week;
  const dinners = plan.dinners.map(([slug, note], index) => {
    const recipe = slug === 'salad' ? salad : catalog.get(slug);
    if (!recipe) throw new Error('Unknown meal plan recipe ' + slug);
    const href = slug === 'salad' ? '/meal-plans/' + week + '/dense-bean-salad/' : recipePath(recipe);
    return `<li><strong>${weekdays[index]}</strong> · <a href="${href}">${escapeHtml(recipe.title)}</a> · ${recipe.time} min<p>${escapeHtml(note)}</p></li>`;
  });
  const path = '/meal-plans/' + week + '/';
  const saladPath = path + 'dense-bean-salad/';
  const saladBody = `<p>${salad.time} minutes · 2 servings</p><h2>Ingredients</h2><ul>${list(salad.ingredients.map(dualUnits))}</ul><h2>Method</h2><ol>${list(salad.steps.map(dualUnits))}</ol>`;
  await writePage(saladPath, editorialPage({
    title: salad.title + ' for Two | Dinner Tonight', path: saladPath,
    description: `Make ${salad.title.toLowerCase()} in ${salad.time} minutes. Includes quantities for two and step-by-step directions.`,
    data: { ...recipeData(salad, salad.ingredients.map(dualUnits)), description: salad.title + " for two in " + salad.time + " minutes.", datePublished: week, url: origin + saladPath },
  }, `<p><a href="${path}">Week of ${week} meal plan</a></p><h1>${escapeHtml(salad.title)}</h1>${saladBody}`));
  const menu = `<p>${escapeHtml(plan.intro)}</p><ol class="edition-list">${dinners.join('')}</ol>
    <p id="${id}"><a href="${saladPath}">${escapeHtml(salad.title)} recipe</a></p>`;
  await writePage(path, editorialPage({title: plan.theme + ' | Weekly Meal Plan for Two', description: plan.intro, path},
    `<a href="/meal-plans/">Weekly meal plans</a><h1>${escapeHtml(plan.theme)}</h1><p>Week of ${week} · Seven dinners for two</p>${menu}`));
  weeklyPlans.push(`<section class="menu-edition" id="week-${week}"><p>Week of ${week} · Serves two</p><h2><a href="${path}">${escapeHtml(plan.theme)}</a></h2>${file === planFiles[0] ? menu : '<p>' + escapeHtml(plan.intro) + '</p><a id="' + id + '" href="' + saladPath + '">' + escapeHtml(salad.title) + '</a>'}</section>`);
}
await writePage('/meal-plans/', editorialPage({title: 'Weekly Meal Plans for Two | Dinner Tonight', description: 'Seven dinners that share ingredients, including a different dense bean salad each week.', path: '/meal-plans/'}, '<h1>Weekly meal plans</h1>' + weeklyPlans.join('')));

await writePage('/archive/', editorialPage({
  title: 'Daily Recipe Archive | Dinner Tonight',
  description: 'Browse daily editions with Dinner Tonight recipes, cooking times, and picks from other kitchens.',
  path: '/archive/',
}, `<h1>Recipe archive</h1><p>Browse ${catalog.size} recipes for two by date. Each Dinner Tonight recipe includes quantities, cooking time and steps. Links under “From other kitchens” go to the original publishers.</p>
<details class="edition-index"><summary>Browse by date</summary><ul>
${editions.map(({date, label}) => `<li><a href="#week-${date}">${label}</a></li>`).join('')}
</ul></details>
${editions.map(archiveEdition).join('')}`));

await writePage(quickPath, editorialPage({
  title: 'Quick Dinner Ideas in 30 Minutes or Less | Dinner Tonight',
  description: 'Find quick dinners for two, from garlic mushroom fried rice and black bean tacos to miso salmon and coconut chickpea curry.',
  path: quickPath,
}, `<h1>Quick dinner ideas in 30 minutes or less</h1>
<p>Pick a dinner based on how much time you have and what’s already in the fridge. These recipes serve two.</p>
<h2>15 minutes</h2>
<ul class="recipe-links">
  <li>${recipeLink('rice')} uses cold cooked rice, eggs and mushrooms in one pan.</li>
  <li>${recipeLink('salad')} is a no-cook dinner with chickpeas, cucumber, tomatoes and feta.</li>
</ul>
<h2>20 minutes</h2>
<ul class="recipe-links">
  <li>${recipeLink('pasta')} turns lemon, butter and a splash of pasta water into a glossy sauce.</li>
  <li>${recipeLink('tacos')} starts with canned black beans and finishes with avocado, salsa and lime.</li>
</ul>
<h2>25 to 30 minutes</h2>
<ul class="recipe-links">
  <li>${recipeLink('salmon')} pairs a maple-miso glaze with broccoli on one tray.</li>
  <li>${recipeLink('curry')} simmers chickpeas in coconut milk with curry paste and spinach.</li>
  <li>${recipeLink('chickpea')} pairs roasted chickpeas with rice, cucumber and tahini.</li>
</ul>
<p><a href="/#finder">Find a dinner by ingredient or diet</a> or browse <a href="${pantryPath}">pantry dinner ideas</a>.</p>`));

await writePage(pantryPath, editorialPage({
  title: 'Pantry Dinner Ideas for What You Have | Dinner Tonight',
  description: 'Make dinner from what you already have. Find simple recipes for canned chickpeas, white beans, black beans, pasta or leftover cooked rice.',
  path: pantryPath,
}, `<h1>Dinner ideas from pantry staples</h1>
<p>Start with what you have most of. A can of beans, a box of pasta or leftover rice can take dinner in very different directions.</p>
<h2>Canned beans</h2>
<ul class="recipe-links">
  <li>Chickpeas and coconut milk make ${recipeLink('curry')}. Stir spinach in at the end and serve it with rice if you have some.</li>
  <li>White beans, canned tomatoes and stock make ${recipeLink('soup')}. Mash a few beans in the pot to thicken it.</li>
  <li>Black beans and tortillas make ${recipeLink('tacos')}. Mash some beans as they warm so the filling holds together.</li>
</ul>
<h2>Pasta or rice</h2>
<ul class="recipe-links">
  <li>Dry pasta, a lemon and butter get you most of the way to ${recipeLink('pasta')}. Save the cooking water for the sauce.</li>
  <li>Cold cooked rice, eggs and mushrooms make ${recipeLink('rice')}. Keep the pan hot so the mushrooms brown before you add the rice.</li>
</ul>
<p><a href="/#finder">Search recipes by another ingredient</a> or see <a href="${quickPath}">dinners you can cook in 30 minutes or less</a>.</p>`));

await writeFile(new URL('../dist/sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagePaths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`);
await writeFile(new URL('../dist/robots.txt', import.meta.url), `User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`);
