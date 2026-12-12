export const photo=(id)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;
export { recipes } from "./featured.mjs";

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

export function recipePath(recipe) {
  return `/recipes/${recipe.slug}/`;
}

export function recipeCard(recipe, saved = false) {
  const href = recipePath(recipe);
  const id = escapeHtml(recipe.id);
  const title = escapeHtml(recipe.title);
  const diet = recipe.diet.includes('vegan') ? 'Plant-based' :
    recipe.diet.includes('vegetarian') ? 'Vegetarian' : 'Everyday favorite';

  return `<article class="recipe">
  <a class="recipe-image" href="${href}" data-open="${id}" aria-label="Open ${title}">
    <img src="${escapeHtml(photo(recipe.img))}" alt="" loading="lazy">
  </a>
  <button class="save${saved ? ' selected' : ''}" data-save="${id}" aria-label="${saved ? 'Unsave' : 'Save'} ${title}" aria-pressed="${saved}">${saved ? '♥' : '♡'}</button>
  <div class="recipe-meta"><span>◷ ${recipe.time} minutes</span><span>· ${diet}</span></div>
  <h3><a class="recipe-title" href="${href}" data-open="${id}">${title}</a></h3>
  <p>${escapeHtml(recipe.desc)}</p>
</article>`;
}

const usMeasures = {
  g: [28.349523125, 'oz'],
  kg: [0.45359237, 'lb'],
  ml: [29.5735295625, 'US fl oz'],
  l: [0.2365882365, 'US cups'],
  cm: [2.54, 'in']
};

export function dualUnits(text) {
  return text.replace(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l|cm)\b/gi, (metric, amount, unit) => {
    const [divisor, label] = usMeasures[unit.toLowerCase()];
    const converted = Number((Number(amount) / divisor).toPrecision(3));
    return metric + ' (≈ ' + converted + ' ' + label + ')';
  });
}
