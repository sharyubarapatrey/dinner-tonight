const {test}=require('node:test');
const assert=require('node:assert/strict');
const api=require('../api/recipes.js');
const fixture=(id,ingredient1,ingredient2)=>({idMeal:id,strMeal:'Test meal',strMealThumb:'https://www.themealdb.com/images/media/meals/example.jpg',strIngredient1:ingredient1,strMeasure1:'1 cup',strIngredient2:ingredient2,strMeasure2:'2',strInstructions:'Cook the ingredients.',strSource:'javascript:alert(1)'});
function mockProvider(meals){const calls=[];return {calls,fetcher:async url=>{calls.push(url);let data;if(url.includes('list.php'))data=[{strIngredient:'Rice'},{strIngredient:'Eggs'},{strIngredient:'Chickpeas'}];else if(url.includes('filter.php'))data=meals.map(m=>({idMeal:m.idMeal}));else data=meals.filter(m=>url.endsWith('i='+m.idMeal));return {ok:true,json:async()=>({meals:data})};}};}
test('full ingredient lookups reject partial matches and ignore recipe title',async()=>{
 const p=mockProvider([fixture('1','Rice','Eggs'),fixture('2','Rice','Chicken')]);
 const result=await api.searchRecipes('rice, eggs',{key:'test-full',fetcher:p.fetcher});
 assert.deepEqual(result.recipes.map(r=>r.id),['1']);assert.ok(p.calls.some(u=>u.includes('lookup.php')));assert.ok(p.calls.every(u=>u.startsWith('https://www.themealdb.com/api/json/v2/')));
 assert.equal(result.recipes[0].time,null);assert.equal(result.recipes[0].diet,null);
});
test('online matching handles garbanzo aliases',async()=>{const p=mockProvider([fixture('3','Chickpeas','Rice')]);const r=await api.searchRecipes('garbanzo beans, rice',{key:'test-alias',fetcher:p.fetcher});assert.equal(r.recipes.length,1);});
test('unknown ingredients do not broaden the query',async()=>{const p=mockProvider([fixture('4','Rice','Eggs')]);const r=await api.searchRecipes('rice, dragonfruit',{key:'test-unknown',fetcher:p.fetcher});assert.equal(r.recipes.length,0);assert.equal(p.calls.length,1);});
test('unsafe external links are discarded and measures remain intact',()=>{const m=api.convertMeal(fixture('5','Rice','Eggs'));assert.equal(m.source,null);assert.equal(m.ingredients[0].measure,'1 cup');assert.equal(m.url,'https://www.themealdb.com/meal/5');});
test('provider failure is handled',async()=>{await assert.rejects(api.searchRecipes('rice',{key:'test-fail',fetcher:async()=>({ok:false})}));});
test('queries are bounded',async()=>{await assert.rejects(api.searchRecipes('a,b,c,d,e,f,g',{key:'test-bounds',fetcher:async()=>{throw new Error('must not fetch');}}),/invalid query/);});
test('status reports disabled without a production key; no key is returned',async()=>{
 const previous=process.env.MEALDB_API_KEY;delete process.env.MEALDB_API_KEY;
 try{let body;const res={setHeader(){},status(code){this.code=code;return this;},json(value){body=value;}};await api({method:'GET',query:{status:'1'}},res);assert.equal(res.code,200);assert.deepEqual(body,{enabled:false});await api({method:'GET',query:{q:'rice'}},res);assert.equal(res.code,503);}finally{if(previous===undefined)delete process.env.MEALDB_API_KEY;else process.env.MEALDB_API_KEY=previous;}
});
test('authentication failures are identified without returning provider URLs',async()=>{await assert.rejects(api.searchRecipes('rice',{key:'test-auth',fetcher:async()=>({ok:false,status:403})}),e=>e.code==='provider_auth'&&!e.message.includes('test-auth'));});
test('non-JSON provider errors are identified without revealing response contents',async()=>{await assert.rejects(api.searchRecipes('rice',{key:'test-format',fetcher:async()=>({ok:true,json:async()=>{throw new Error('private provider response');}})}),e=>e.code==='provider_format'&&!e.message.includes('private'));});

test('unreachable provider does not advertise an available online search',async()=>{
 const previous=process.env.MEALDB_API_KEY,originalFetch=global.fetch;process.env.MEALDB_API_KEY='fixture-production';global.fetch=async()=>({ok:false,status:404});
 try{let body;const res={setHeader(){},status(code){this.code=code;return this;},json(value){body=value;}};await api({method:'GET',query:{status:'1'}},res);assert.equal(body.enabled,false);assert.equal(body.providerStatus,404);assert.equal(JSON.stringify(body).includes('fixture-production'),false);}finally{global.fetch=originalFetch;if(previous===undefined)delete process.env.MEALDB_API_KEY;else process.env.MEALDB_API_KEY=previous;}
});
