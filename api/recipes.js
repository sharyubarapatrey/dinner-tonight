// TheMealDB production key stays in Vercel's server environment.
const BASE='https://www.themealdb.com/api/json/v2/';
let ingredientCache=null;
const words=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z]+/g)||[];
function normalize(value){return words(value).join(' ').replace(/\bgarbanzo beans?\b/g,'chickpeas').replace(/\bchick peas?\b/g,'chickpeas').replace(/\bscallions?\b/g,'spring onions').replace(/\baubergines?\b/g,'eggplant').replace(/\bcourgettes?\b/g,'zucchini').split(' ').map(w=>({tomatoes:'tomato',potatoes:'potato',leaves:'leaf'}[w]||((w.length>3&&/s$/.test(w)&&!/(ss|us|is)$/.test(w))?w.slice(0,-1):w))).join(' ');}
function contains(haystack,needle){return (' '+normalize(haystack)+' ').includes(' '+normalize(needle)+' ');}
function parseIngredients(query){return [...new Set(String(query||'').split(/[,;\n&+]+|\band\b/i).map(x=>x.trim()).filter(Boolean))];}
function safeUrl(value,host){try{const u=new URL(value);return u.protocol==='https:'&&(!host||u.hostname===host)?u.href:null;}catch{return null;}}
function convertMeal(meal){
 const ingredients=[];
 for(let i=1;i<=20;i++){const name=String(meal['strIngredient'+i]||'').trim();if(name)ingredients.push({name,measure:String(meal['strMeasure'+i]||'').trim()});}
 return {id:String(meal.idMeal),title:String(meal.strMeal||''),image:safeUrl(meal.strMealThumb,'www.themealdb.com'),url:`https://www.themealdb.com/meal/${encodeURIComponent(meal.idMeal)}`,source:safeUrl(meal.strSource),ingredients,instructions:String(meal.strInstructions||''),category:String(meal.strCategory||''),cuisine:String(meal.strArea||''),license:String(meal.strCreativeCommonsConfirmed||''),time:null,diet:null};
}
async function getData(endpoint,key,fetcher){
 const response=await fetcher(BASE+encodeURIComponent(key)+'/'+endpoint,{signal:AbortSignal.timeout(12000)});
 if(!response.ok){const error=new Error('provider unavailable');error.code=[401,403].includes(response.status)?'provider_auth':'provider_http';error.status=response.status;throw error;}
 let data;try{data=await response.json();}catch{const error=new Error('invalid response');error.code='provider_format';throw error;}
 if(!data||!('meals'in data)){const error=new Error('invalid response');error.code='provider_format';throw error;}if(data.meals!==null&&!Array.isArray(data.meals)){const error=new Error('invalid recipe data');error.code='provider_format';throw error;}return data.meals||[];
}
async function searchRecipes(query,{key,fetcher=fetch}={}){
 const terms=parseIngredients(query);
 if(!terms.length||terms.length>6||query.length>250)throw new Error('invalid query');
 if(!ingredientCache||ingredientCache.key!==key||ingredientCache.expires<Date.now()){
  const entries=await getData('list.php?i=list',key,fetcher);
  ingredientCache={key,expires:Date.now()+3600000,entries};
 }
 const names=ingredientCache.entries.map(x=>x.strIngredient).filter(Boolean);
 const candidates=terms.map(term=>{
  const exact=names.filter(name=>normalize(name)===normalize(term));
  return exact.length?exact:names.filter(name=>contains(name,term)).slice(0,3);
 });
 if(candidates.some(c=>!c.length))return {recipes:[],limited:false};
 // Start with one ingredient, then verify every term against full ingredient lists.
 const summaries=(await Promise.all(candidates[0].map(name=>getData('filter.php?i='+encodeURIComponent(name),key,fetcher)))).flat();
 const ids=[...new Set(summaries.map(m=>String(m.idMeal)))];
 const selected=ids.slice(0,24),details=[];
 for(let i=0;i<selected.length;i+=4){
  const batch=await Promise.all(selected.slice(i,i+4).map(id=>getData('lookup.php?i='+encodeURIComponent(id),key,fetcher)));
  details.push(...batch.flat().map(convertMeal));
 }
 return {recipes:details.filter(meal=>terms.every(term=>meal.ingredients.some(i=>contains(i.name,term)))).slice(0,9),limited:ids.length>24};
}
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 const key=process.env.MEALDB_API_KEY?.trim();
 const enabled=Boolean(key&&key!=='1');
 if(req.query.status==='1'){
  if(!enabled)return res.status(200).json({enabled:false});
  try{
   const entries=await getData('list.php?i=list',key,fetch);
   ingredientCache={key,expires:Date.now()+3600000,entries};
   return res.status(200).json({enabled:true});
  }catch(error){return res.status(200).json({enabled:false,code:error.code||'provider_connection',...(error.status?{providerStatus:error.status}:{})});}
 }
 if(!enabled)return res.status(503).json({error:'Online recipe search is not available yet. Please try again later.'});
 const query=typeof req.query.q==='string'?req.query.q:'';
 if(!query.trim()||query.length>250||parseIngredients(query).length>6)return res.status(400).json({error:'Enter one to six ingredients, separated by commas.'});
 try{const result=await searchRecipes(query,{key});res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=300');return res.status(200).json(result);}
 catch(error){const code=error.code||(['TimeoutError','AbortError'].includes(error.name)?'provider_timeout':'provider_connection');return res.status(502).json({error:'The recipe service is unavailable. Please try again.',code,...(error.status?{providerStatus:error.status}:{})});}
}
module.exports=handler;
module.exports.searchRecipes=searchRecipes;
module.exports.parseIngredients=parseIngredients;
module.exports.convertMeal=convertMeal;
