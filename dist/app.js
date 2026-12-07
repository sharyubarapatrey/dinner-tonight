const photo=(id)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;
const recipes=[
{id:'pasta',title:'Lemony basil pasta',desc:'Bright, buttery, and a little bit of sunshine.',time:20,diet:['vegetarian'],mood:['quick','comfort'],img:'photo-1473093295043-cdd812d0e601',ingredients:[[180,'g','pasta'],[1,'','lemon'],[2,'tbsp','butter'],[30,'g','Parmesan'],[1,'handful','basil']],steps:['Cook the pasta in well-salted water until al dente. Save a mug of pasta water before draining.','Melt the butter in a large pan over low heat. Add the lemon zest and a splash of pasta water.','Toss in the pasta, grated Parmesan and lemon juice to taste. Add pasta water a little at a time until glossy.','Tear over the basil, season with black pepper, and serve.']},
{id:'chickpea',title:'Crispy chickpea bowls',desc:'Crunchy chickpeas, cool cucumber, creamy tahini.',time:30,diet:['vegan','vegetarian','gluten-free'],mood:['fresh'],img:'photo-1512621776951-a57141f2eefd',ingredients:[[1,'400g can','chickpeas, drained'],[150,'g','rice'],[0.5,'','cucumber'],[2,'tbsp','tahini'],[1,'','lemon'],[1,'tsp','smoked paprika'],[1,'tbsp','olive oil']],steps:['Heat the oven to 220°C / 425°F. Dry the chickpeas well, toss with oil, paprika and salt, then roast for 20–25 minutes until crisp.','Cook the rice according to the packet. Slice the cucumber.','Stir the tahini with lemon juice and a little water until pourable. Season to taste.','Divide the rice and cucumber into bowls, add the chickpeas, and drizzle with tahini dressing.']},
{id:'tacos',title:'Smoky black bean tacos',desc:'Big flavor. Small effort. Extra lime, please.',time:20,diet:['vegan','vegetarian','gluten-free'],mood:['quick'],img:'photo-1551504734-5ee1c4a1479b',ingredients:[[1,'400g can','black beans, drained'],[6,'','corn tortillas (gluten-free)'],[1,'','avocado'],[1,'','lime'],[1,'tsp','ground cumin'],[1,'tsp','smoked paprika'],[2,'tbsp','salsa']],steps:['Warm the beans in a pan with cumin, paprika, a splash of water and a pinch of salt for 5–7 minutes. Mash a few beans to thicken.','Warm the tortillas in a dry frying pan. Slice the avocado.','Fill tortillas with beans, avocado and salsa. Finish with lime juice.']},
{id:'salmon',title:'Miso salmon & greens',desc:'A sticky glaze and a tray full of greens.',time:25,diet:['gluten-free'],mood:['fresh','quick'],img:'photo-1467003909585-2f8a72700288',ingredients:[[2,'','salmon fillets'],[250,'g','broccoli'],[1,'tbsp','gluten-free white miso'],[1,'tbsp','gluten-free tamari'],[1,'tbsp','maple syrup'],[1,'tsp','olive oil']],steps:['Heat the oven to 200°C / 400°F. Toss the broccoli with oil and spread on a lined tray. Roast for 10 minutes.','Mix miso, tamari and maple syrup. Add the salmon to the tray and spread the glaze over it.','Roast for 12–15 minutes, until the thickest part of the salmon reaches 63°C / 145°F. Serve with the broccoli.']},
{id:'curry',title:'Cozy coconut chickpea curry',desc:'Your pantry’s answer to a long day.',time:30,diet:['vegan','vegetarian','gluten-free'],mood:['comfort','one-pot'],img:'photo-1603894584373-5ac82b2ae398',ingredients:[[1,'400g can','chickpeas, drained'],[1,'400ml can','coconut milk'],[1,'','onion'],[2,'tbsp','gluten-free curry paste'],[100,'g','spinach'],[1,'tbsp','oil']],steps:['Dice the onion. Heat oil in a saucepan and cook the onion for 5–7 minutes until soft.','Stir in the curry paste and cook for a minute. Add the chickpeas and coconut milk.','Simmer gently for 15 minutes, then stir in the spinach until wilted. Taste and season. Serve as is, or with rice.']},
{id:'rice',title:'Garlic mushroom fried rice',desc:'The best thing to happen to leftover rice.',time:15,diet:['vegetarian','gluten-free'],mood:['quick','one-pot'],img:'photo-1603133872878-684f208fb84b',ingredients:[[300,'g','cooked, chilled rice'],[200,'g','mushrooms'],[2,'','eggs'],[2,'cloves','garlic'],[2,'','spring onions'],[1,'tbsp','gluten-free tamari'],[1,'tbsp','oil']],steps:['Slice the mushrooms and spring onions, and mince the garlic. Heat oil in a large pan over medium-high heat.','Fry mushrooms for 5–6 minutes until browned. Add garlic and cook for 30 seconds.','Push mushrooms aside, crack in the eggs and scramble until set. Add chilled rice and stir-fry until steaming hot throughout.','Add tamari and spring onions, toss, and serve immediately. Use properly refrigerated leftover rice and reheat only once.']},
{id:'soup',title:'Tomato & white bean soup',desc:'One pot, a good loaf, a very happy evening.',time:35,diet:['vegan','vegetarian','gluten-free'],mood:['comfort','one-pot'],img:'photo-1547592180-85f173990554',ingredients:[[1,'400g can','white beans, drained'],[1,'400g can','chopped tomatoes'],[1,'','onion'],[2,'cloves','garlic'],[400,'ml','gluten-free vegetable stock'],[1,'tbsp','olive oil']],steps:['Chop onion and garlic. Soften onion in oil over medium heat for 7 minutes. Add garlic and cook for a minute.','Add tomatoes, beans and stock. Bring to a simmer and cook for 20 minutes.','Mash some beans in the pot for a thicker soup. Taste and season with salt and pepper.']},
{id:'chicken',title:'Lemon chicken traybake',desc:'Golden edges, tender potatoes, minimal washing up.',time:45,diet:['gluten-free'],mood:['comfort'],img:'photo-1532550907401-a500c9a57435',ingredients:[[2,'','boneless chicken thighs'],[350,'g','potatoes'],[1,'','lemon'],[2,'cloves','garlic'],[1,'tbsp','olive oil'],[1,'tsp','dried oregano']],steps:['Heat oven to 220°C / 425°F. Cut potatoes into small 2cm pieces and toss with oil, oregano and salt on a tray. Roast for 15 minutes.','Add chicken thighs, crushed garlic and sliced lemon, turning chicken in the tray juices.','Roast for a further 25 minutes, until potatoes are tender and chicken reaches 74°C / 165°F at the thickest point. Rest for 5 minutes before serving.']},
{id:'salad',title:'Mediterranean crunch salad',desc:'Fresh vegetables, salty feta, a bright lemon finish.',time:15,diet:['vegetarian','gluten-free'],mood:['fresh','quick'],img:'photo-1512621776951-a57141f2eefd',ingredients:[[1,'','cucumber'],[200,'g','cherry tomatoes'],[1,'400g can','chickpeas, drained'],[80,'g','feta'],[1,'','lemon'],[1,'tbsp','olive oil']],steps:['Chop the cucumber and halve the tomatoes. Rinse and drain the chickpeas.','Whisk olive oil with lemon juice, salt and pepper to taste.','Toss vegetables and chickpeas with the dressing, crumble over the feta and serve.']}
];
// Ingredient matching is shared by filtering and the surprise picker.
function ingredientTokens(value) {
  const aliases = {scallion:'spring onion',scallions:'spring onion',garbanzo:'chickpea',garbanzos:'chickpea',aubergine:'eggplant',aubergines:'eggplant',courgette:'zucchini',courgettes:'zucchini'};
  const irregular = {tomatoes:'tomato',potatoes:'potato',leaves:'leaf',loaves:'loaf',berries:'berry'};
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/\bchick\s+peas?\b/g,'chickpea').replace(/\bgarbanzo\s+beans?\b/g,'chickpea')
    .match(/[a-z]+/g)?.flatMap(word => (aliases[word] || irregular[word] || (word.length>3 && /s$/.test(word) && !/(ss|us|is)$/.test(word) ? word.slice(0,-1) : word)).split(' ')) || [];
}
function ingredientTerms(query) {
  const compounds = new Set(['black bean','white bean','green bean','kidney bean','olive oil','coconut milk','spring onion','curry paste','vegetable stock','chicken stock','tomato paste','peanut butter','black rice','brown rice','white rice','soy sauce','rice noodle','egg noodle','almond milk','oat milk','black pepper','chili powder','garlic powder']);
  const units = new Set(['g','kg','ml','l','oz','lb','cup','tbsp','tsp','tablespoon','teaspoon']);
  return String(query || '').split(/[,;\n&+]+|\band\b/i).flatMap(part => {
    const words = ingredientTokens(part).filter(w=>!units.has(w));
    // Explicit separators preserve multi-word ingredients as a single phrase.
    if (/[,;\n&+]|\band\b/i.test(query)) return words.length ? [words] : [];
    const terms=[];
    for(let i=0;i<words.length;i++) {
      if(compounds.has(words[i]+' '+words[i+1])) terms.push([words[i],words[++i]]);
      else terms.push([words[i]]);
    }
    return terms;
  });
}
function includesIngredientPhrase(words, term) {
  return words.some((_,i)=>term.every((word,j)=>words[i+j]===word));
}
function matchesIngredients(recipe, query) {
  if (!String(query || '').trim()) return true;
  const terms=ingredientTerms(query);
  if (!terms.length) return false;
  const ingredients=recipe.ingredients.map(i=>ingredientTokens(i[2].replace(/\([^)]*\)/g,'').replace(/\bgluten[- ]free\b/gi,'')));
  return terms.every(term=>ingredients.some(words=>includesIngredientPhrase(words,term)));
}
function filterRecipes(list, query, {time=Infinity,diet='all',mood='all',savedIds=null}={}) {
  return list.filter(r=>(!savedIds||savedIds.has(r.id)) && r.time<=time && (diet==='all'||r.diet.includes(diet)) && (mood==='all'||r.mood.includes(mood)) && matchesIngredients(r,query));
}
let favorites;try{favorites=new Set(JSON.parse(localStorage.getItem('dinner-saved')||'[]'))}catch{favorites=new Set()}
let mood='all',savedOnly=false,currentRecipe=null,servings=2;
const $=s=>document.querySelector(s);
$('#ingredients').placeholder='Ingredients you have: chickpeas, rice…';
$('#ingredients').setAttribute('aria-label','Ingredients you have');
$('.filters').insertAdjacentHTML('afterend','<p id="ingredient-help" style="font-size:.875rem;line-height:1.6;color:#666a5e">Separate ingredients with commas. Every item must appear in the recipe; other ingredients may still be needed.</p>');
$('#ingredients').setAttribute('aria-describedby','ingredient-help');
$('#ingredient-help').insertAdjacentHTML('afterend','<p id="web-search-row" hidden><a id="web-recipe-search" target="_blank" rel="noopener noreferrer" style="color:var(--red);font-weight:600">Search the web for these ingredients</a><span style="display:block;font-size:.875rem;margin-top:6px">Opens Google recipe results. Check each recipe’s ingredients and dietary suitability.</span></p>');
function updateWebSearch(){
  const input=$('#ingredients').value.trim();
  $('#web-search-row').hidden=!ingredientTerms(input).length;
  const diet=$('#diet').value==='all'?'':$('#diet').value;
  const time=+$('#time').value<99?`${$('#time').value} minute`:'';
  $('#web-recipe-search').href='https://www.google.com/search?'+new URLSearchParams({q:[input,diet,time,'dinner recipes'].filter(Boolean).join(' ')});
}

function matches(){return filterRecipes(recipes,$('#ingredients').value,{time:+$('#time').value,diet:$('#diet').value,mood,savedIds:savedOnly?favorites:null})}
let webTimer=null,webAbort=null,webSequence=0,webReady=false;
let onlineAbort=null;
let onlineSequence=0;
function render(){clearOnlineSearch();updateWebSearch();scheduleWebSearch();const list=matches();$('#count').textContent=favorites.size;$('#result-count').textContent=`${list.length} dinner${list.length===1?'':'s'} to discover`;$('#empty').hidden=!!list.length;$('#empty').textContent=savedOnly&&!favorites.size?'Your recipe collection starts here. Tap the heart on a dinner to save it.':'No recipes match all your ingredients and filters. Try fewer ingredients or reset your filters.';$('#recipes').innerHTML=list.map(r=>`<article class="recipe"><button class="recipe-image" data-open="${r.id}" aria-label="Open ${r.title}"><img src="${photo(r.img)}" alt="${r.title} serving inspiration" loading="lazy"></button><button class="save ${favorites.has(r.id)?'selected':''}" data-save="${r.id}" aria-label="${favorites.has(r.id)?'Unsave':'Save'} ${r.title}" aria-pressed="${favorites.has(r.id)}">${favorites.has(r.id)?'♥':'♡'}</button><div class="recipe-meta"><span>◷ ${r.time} minutes</span><span>· ${r.diet.includes('vegan')?'Plant-based':r.diet.includes('vegetarian')?'Vegetarian':'Everyday favorite'}</span></div><button class="recipe-title" data-open="${r.id}">${r.title}</button><p>${r.desc}</p></article>`).join('')}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2000)}
function save(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);try{localStorage.setItem('dinner-saved',JSON.stringify([...favorites]))}catch{toast('Saved for this visit. Browser storage is unavailable.')}render();if(currentRecipe)detail()}
function quantity(n){return Math.round(n*servings/2*100)/100}
function detail() {const r=currentRecipe;$('#recipe-detail').innerHTML=`<img class="detail-img" src="${photo(r.img)}" alt="${r.title} serving inspiration"><div class="detail-body"><div class="eyebrow">${r.time} MINUTES · ${r.diet.join(' · ')||'EVERYDAY FAVORITE'}</div><h2>${r.title}</h2><p>${r.desc}</p><div class="servings"><span>Servings</span><button data-serving="-1" aria-label="Fewer servings" ${servings<=1?'disabled':''}>−</button><b>${servings}</b><button data-serving="1" aria-label="More servings" ${servings>=8?'disabled':''}>+</button><button class="text-btn" data-save="${r.id}" style="width:auto;border:0;border-radius:0;background:none;margin-left:auto">${favorites.has(r.id)?'♥ Saved':'♡ Save recipe'}</button></div><div class="detail-grid"><div><h3>What you’ll need</h3><ul>${r.ingredients.map(([n,u,i])=>`<li>${quantity(n)} ${u} ${i}</li>`).join('')}</ul><p style="font-size:13px">Salt and pepper to taste. Photos are serving inspiration.</p></div><div><h3>Let’s make it</h3><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div></div></div>`}
function open(id){currentRecipe=recipes.find(r=>r.id===id);servings=2;detail();$('#recipe-dialog').showModal()}
document.addEventListener('click',e=>{const op=e.target.closest('[data-open]'),sv=e.target.closest('[data-save]'),sr=e.target.closest('[data-serving]');if(op)open(op.dataset.open);if(sv)save(sv.dataset.save);if(sr){servings=Math.min(8,Math.max(1,servings+ +sr.dataset.serving));detail()}});
$('#close').onclick=()=>$('#recipe-dialog').close();$('#recipe-dialog').addEventListener('close',()=>{currentRecipe=null});$('#recipe-dialog').addEventListener('click',e=>{if(e.target===e.currentTarget){const b=e.currentTarget.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.currentTarget.close()}});
$('#moods').onclick=e=>{const b=e.target.closest('[data-mood]');if(!b)return;mood=b.dataset.mood;$('#moods').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render()};['ingredients','time','diet'].forEach(id=>$('#'+id).addEventListener(id==='ingredients'?'input':'change',render));
function reset(){mood='all';$('#ingredients').value='';$('#time').value='99';$('#diet').value='all';$('#moods').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.mood==='all'));render()}
$('#reset').onclick=reset;function view(saved){savedOnly=saved;$('#list-title').textContent=saved?'Your saved recipes':'What are you in the mood for?';$('#browse').classList.toggle('nav-active',!saved);$('#saved').classList.toggle('nav-active',saved);reset();$('#finder').scrollIntoView({behavior:'smooth'})}$('#saved').onclick=()=>view(true);$('#browse').onclick=()=>view(false);
let lastPick;$('#surprise').onclick=()=>{let list=matches();if(!list.length){toast('No matches yet. Try resetting your filters.');$('#finder').scrollIntoView();return}if(list.length>1)list=list.filter(r=>r.id!==lastPick);const pick=list[Math.floor(Math.random()*list.length)];lastPick=pick.id;open(pick.id)};render();
// Live recipe search is enabled only after production API access is configured.
function clearOnlineSearch(){
  onlineSequence++;
  if(onlineAbort)onlineAbort.abort();
  onlineAbort=null;
  const results=$('#online-results'),status=$('#online-status'),button=$('#find-online');
  if(results)results.replaceChildren();
  if(status)status.textContent='';
  if(button){button.disabled=false;button.textContent='Find more recipes online';}
}
function onlineElement(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
function showOnlineRecipe(meal){
  const article=onlineElement('article');article.className='recipe';
  if(meal.image){const img=onlineElement('img');img.src=meal.image;img.alt=meal.title;img.loading='lazy';img.style.cssText='width:100%;aspect-ratio:1.45;object-fit:cover;border-radius:5px';article.append(img);}
  const title=onlineElement('h3',meal.title);title.style.cssText='font:500 1.5rem Georgia,serif;margin:16px 0 10px';article.append(title);
  article.append(onlineElement('p','Cooking time and dietary suitability are not verified. Other ingredients may be needed.'));
  const details=onlineElement('details');details.style.marginTop='12px';details.append(onlineElement('summary','Ingredients and method'));
  const list=onlineElement('ul');for(const item of meal.ingredients)list.append(onlineElement('li',[item.measure,item.name].filter(Boolean).join(' ')));details.append(list);
  const instructions=onlineElement('p',meal.instructions);instructions.style.cssText='white-space:pre-wrap;line-height:1.7';details.append(instructions);article.append(details);
  const source=onlineElement('a','Recipe and image: TheMealDB');source.href=meal.url;source.target='_blank';source.rel='noopener noreferrer';source.style.cssText='display:inline-block;margin-top:15px;color:var(--red)';article.append(source);
  return article;
}
async function findOnlineRecipes(){
  clearOnlineSearch();
  const query=$('#ingredients').value.trim(),status=$('#online-status'),button=$('#find-online');
  if(!ingredientTerms(query).length){status.textContent='Enter ingredients first, separated by commas.';return;}
  if(+$('#time').value<99||$('#diet').value!=='all'||mood!=='all'||savedOnly){
    status.textContent='Online recipes do not include verified time, dietary, or mood information. Choose Any time, Anything goes, All the good stuff, and Find your dinner to search online.';return;
  }
  const sequence=onlineSequence;onlineAbort=new AbortController();
  button.disabled=true;button.textContent='Finding recipes…';status.textContent='Checking online recipe ingredient lists…';
  try{
    const response=await fetch('/api/recipes?'+new URLSearchParams({q:query}),{signal:onlineAbort.signal});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'Online recipe search is unavailable.');
    if(sequence!==onlineSequence)return;
    const matches=(data.recipes||[]).filter(meal=>matchesIngredients({ingredients:meal.ingredients.map(i=>[1,'',i.name])},query));
    $('#online-results').replaceChildren(...matches.map(showOnlineRecipe));
    status.textContent=matches.length?`${matches.length} online recipe${matches.length===1?'':'s'} containing all listed ingredients. Review the full ingredient lists before cooking.`:'No matches found in the online recipes checked. Try fewer ingredients.';
    if(data.limited)status.textContent+=' This search checked a limited selection of recipes.';
  }catch(error){if(sequence===onlineSequence&&error.name!=='AbortError')status.textContent=error.message||'Online search failed. Please try again.';}
  finally{if(sequence===onlineSequence){onlineAbort=null;button.disabled=false;button.textContent='Find more recipes online';}}
}
function setupOnlineSearch(){
  const section=onlineElement('section');section.id='online-search';section.hidden=true;section.style.marginTop='32px';
  section.append(onlineElement('h2','More recipes from the web'));
  const intro=onlineElement('p','Search TheMealDB by ingredients. Separate items with commas; results appear here.');intro.style.lineHeight='1.6';section.append(intro);
  const button=onlineElement('button','Find more recipes online');button.id='find-online';button.className='primary';button.onclick=findOnlineRecipes;section.append(button);
  const status=onlineElement('p');status.id='online-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.style.lineHeight='1.6';section.append(status);
  const results=onlineElement('div');results.id='online-results';results.className='recipes';section.append(results);$('#finder').append(section);
  fetch('/api/recipes?status=1').then(r=>r.ok?r.json():null).then(data=>{if(data&&data.enabled)section.hidden=false;}).catch(()=>{});
}
setupOnlineSearch();

// Ingredient entry automatically searches the web after a short typing pause.
function scheduleWebSearch(){
 clearTimeout(webTimer);webSequence++;if(webAbort)webAbort.abort();webAbort=null;
 const results=$('#live-web-results'),status=$('#live-web-status');
 if(!results)return;
 results.replaceChildren();$('#retry-web').disabled=false;
 const query=$('#ingredients').value.trim();
 if(!query){status.textContent='Enter ingredients above to search recipe websites.';return;}
 if(savedOnly){status.textContent='Switch to Find your dinner to search the web. Saved recipes are filtered below.';return;}
 if(!webReady){status.textContent='Live web search is being connected. You can browse dinner ideas below or open the web search link.';return;}
 if(+$('#time').value<99||$('#diet').value!=='all'||mood!=='all'){
  status.textContent='Choose Any time, Anything goes, and All the good stuff to search the web. Web recipes have unverified time and dietary information.';return;
 }
 if(!ingredientTerms(query).length||ingredientTerms(query).length>6||query.length>250){status.textContent='Enter one to six ingredients, separated by commas.';return;}
 status.textContent='Waiting for you to finish typing…';
 webTimer=setTimeout(findWebRecipes,1200);
}
async function findWebRecipes(){
 clearTimeout(webTimer);
 if(!webReady)return;
 const sequence=++webSequence;if(webAbort)webAbort.abort();webAbort=new AbortController();
 const status=$('#live-web-status'),button=$('#retry-web'),query=$('#ingredients').value.trim();
 status.textContent='Searching the web and checking recipe ingredient lists…';button.disabled=true;
 try{
  const response=await fetch('/api/web-recipes?'+new URLSearchParams({q:query}),{signal:webAbort.signal});
  const data=await response.json();if(sequence!==webSequence)return;
  if(!response.ok)throw new Error(data.error||'Web search is unavailable.');
  const matches=(data.recipes||[]).filter(r=>matchesIngredients({ingredients:r.ingredients.map(i=>[1,'',i.name])},query));
  $('#live-web-results').replaceChildren(...matches.map(recipe=>{
   const card=onlineElement('article');card.className='recipe';
   const title=onlineElement('h3',recipe.title);title.style.cssText='font:500 1.5rem Georgia,serif;margin:16px 0 10px';card.append(title);
   card.append(onlineElement('p','All your entered ingredients appear in this recipe’s ingredient list. Additional ingredients may be needed.'));
   const details=onlineElement('details');details.append(onlineElement('summary','See ingredients'));
   const list=onlineElement('ul');recipe.ingredients.forEach(i=>list.append(onlineElement('li',i.name)));details.append(list);card.append(details);
   const link=onlineElement('a','View full recipe at '+recipe.source);link.href=recipe.url;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='display:inline-block;color:var(--red);margin:16px 0';card.append(link);
   return card;
  }));
  status.textContent=matches.length?`${matches.length} verified ingredient match${matches.length===1?'':'es'} from the web. Cooking time and dietary suitability are unverified.`:'No verified ingredient matches found in the pages checked. Try fewer ingredients or search again.';
  status.textContent+=' Search covers a limited selection of pages; blocked pages and pages without ingredient data are skipped.';
 }catch(error){if(sequence===webSequence&&error.name!=='AbortError')status.textContent=error.message||'Web search failed. Please try again.';}
 finally{if(sequence===webSequence){webAbort=null;button.disabled=false;}}
}
function setupWebSearch(){
 const section=onlineElement('section');section.id='live-web-search';section.style.cssText='margin:28px 0 40px';
 section.append(onlineElement('h2','Recipes from the web'));
 const status=onlineElement('p','Connecting web search…');status.id='live-web-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.style.lineHeight='1.6';section.append(status);
 const button=onlineElement('button','Search again');button.id='retry-web';button.className='text-btn';button.hidden=true;button.onclick=()=>scheduleWebSearch();section.append(button);
 const results=onlineElement('div');results.id='live-web-results';results.className='recipes';section.append(results);
 $('#ingredient-help').after(section);
 fetch('/api/web-recipes?status=1').then(r=>r.ok?r.json():null).then(data=>{webReady=Boolean(data&&data.enabled);button.hidden=!webReady;scheduleWebSearch();}).catch(()=>{webReady=false;scheduleWebSearch();});
}
setupWebSearch();
