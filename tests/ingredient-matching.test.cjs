const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const code=fs.readFileSync(path.resolve(__dirname,'../dist/app.js'),'utf8');
const context=vm.createContext({});
vm.runInContext(code.slice(0,code.indexOf('let favorites;'))+'\nglobalThis.api={recipes,matchesIngredients,filterRecipes};',context);
const {recipes,matchesIngredients,filterRecipes}=context.api;
const recipe=(names,options={})=>({id:'test',title:'Chicken dinner',ingredients:names.map(n=>[1,'',n]),time:20,diet:['vegetarian'],mood:['quick'],...options});
const cases=[
 ['empty input shows recipes',['rice'],'',true],
 ['case and whitespace',['rice'],'  RICE  ',true],
 ['plural query',['egg'],'eggs',true],
 ['plural ingredient',['tomatoes'],'tomato',true],
 ['potatoes singular',['potatoes'],'potato',true],
 ['garbanzo alias',['chickpeas, drained'],'garbanzo beans',true],
 ['scallion alias',['spring onions'],'scallions',true],
 ['courgette alias',['zucchini'],'courgettes',true],
 ['accent normalization',['jalapeño'],'jalapeno',true],
 ['quantities',['eggs','rice'],'2 eggs, 1 cup rice',true],
 ['commas require every ingredient',['rice','eggs'],'rice, eggs',true],
 ['and separator',['rice','eggs'],'rice and eggs',true],
 ['whitespace-separated list',['rice','eggs'],'rice eggs',true],
 ['newline-separated list',['rice','eggs'],'rice\neggs',true],
 ['missing ingredient rejected',['rice'],'rice, eggs',false],
 ['unknown ingredient rejected',['rice'],'dragonfruit',false],
 ['substring false positive rejected',['champignon mushrooms'],'ham',false],
 ['another substring rejected',['rice vinegar'],'ice',false],
 ['title cannot invent an ingredient',['tofu'],'chicken',false],
 ['compound ingredient matched',['extra virgin olive oil'],'olive oil',true],
 ['compound cannot cross ingredients',['olive','sesame oil'],'olive oil',false],
 ['black rice is not black beans plus rice',['black beans','rice'],'black rice',false],
 ['explicit phrase stays together',['black beans','rice'],'black rice, beans',false],
 ['diet label is not an ingredient',['corn tortillas (gluten-free)'],'gluten',false],
 ['similar sauces are not aliases',['tamari'],'soy sauce',false],
 ['punctuation does not crash',['rice'],'!!!',false],
 ['units alone do not match everything',['rice'],'2 cups',false],
 ['extra ingredients are allowed',['rice','eggs','onion'],'rice, eggs',true]
];
for(const [name,names,query,expected] of cases) test(name,()=>assert.equal(matchesIngredients(recipe(names),query),expected));
test('diet, time, mood and saved filters remain combined with ingredients',()=>{
 const list=[recipe(['rice'],{id:'a',time:15,diet:['vegan'],mood:['quick']}),recipe(['rice'],{id:'b',time:40,diet:['vegetarian'],mood:['comfort']}),recipe(['eggs'],{id:'c',time:15,diet:['vegan'],mood:['quick']})];
 const ids=filterRecipes(list,'rice',{diet:'vegan',time:20,mood:'quick',savedIds:new Set(['a','b','c'])}).map(r=>r.id);
 assert.equal(JSON.stringify(ids),JSON.stringify(['a']));
 assert.equal(filterRecipes(list,'rice',{savedIds:new Set()}).length,0);
});
test('all published recipes have usable ingredient data',()=>{
 assert.ok(recipes.length>0);
 for(const r of recipes){assert.ok(r.id);assert.ok(Array.isArray(r.ingredients)&&r.ingredients.length>0);for(const i of r.ingredients){assert.equal(typeof i[2],'string');assert.ok(i[2].trim());assert.equal(matchesIngredients(r,i[2].replace(/\([^)]*\)/g,'').replace(/\bgluten[- ]free\b/gi,'')),true,`${r.id}: ${i[2]}`);}}
});
