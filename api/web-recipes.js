// Search credentials stay on the server. Results must have verifiable Recipe data.
const https=require('node:https');
const dns=require('node:dns').promises;
const net=require('node:net');
function publicAddress(ip){
 if(net.isIP(ip)===4){const [a,b]=ip.split('.').map(Number);return !(a===0||a===10||a===127||a>=224||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&(b===168||b===0))||(a===198&&(b===18||b===19)));}
 // Only globally routed IPv6; exclude documentation and transition ranges.
 return net.isIP(ip)===6&&/^[23]/i.test(ip)&&!/^2001:(?:db8|0:|2:|10:|20:)/i.test(ip)&&!/^2002:/i.test(ip);
}
function safeUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&!net.isIP(u.hostname)&&u.hostname.includes('.')?u.href:null;}catch{return null;}}
async function readPage(value,redirects=0){
 const url=safeUrl(value);if(!url||redirects>3)throw new Error('Unsupported source');
 const u=new URL(url),addresses=await dns.lookup(u.hostname,{all:true});
 if(!addresses.length||addresses.some(a=>!publicAddress(a.address)))throw new Error('Unsupported source');
 const pinned=addresses[0];
 return new Promise((resolve,reject)=>{
  const request=https.get(u,{headers:{'User-Agent':'DinnerTonightRecipeFinder/1.0','Accept':'text/html','Accept-Encoding':'identity'},signal:AbortSignal.timeout(4500),lookup:(_host,options,cb)=>options.all?cb(null,[pinned]):cb(null,pinned.address,pinned.family)},response=>{
   if([301,302,303,307,308].includes(response.statusCode)){response.resume();resolve(readPage(new URL(response.headers.location||'',u).href,redirects+1));return;}
   if(response.statusCode!==200||!String(response.headers['content-type']).includes('text/html')){response.resume();reject(new Error('Unavailable source'));return;}
   let size=0;const chunks=[];response.on('data',chunk=>{size+=chunk.length;if(size>1500000){response.destroy();reject(new Error('Source too large'));}else chunks.push(chunk);});
   response.on('end',()=>resolve({html:Buffer.concat(chunks).toString('utf8'),url}));response.on('error',reject);
  });
  request.setTimeout(4500,()=>request.destroy(new Error('Source timed out')));request.on('error',reject);
 });
}
function plain(value){return String(value||'').replace(/<[^>]*>/g,' ').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{const c=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):+n;return c>0&&c<=0x10ffff?String.fromCodePoint(c):'';}).replace(/&(amp|quot|apos|lt|gt|nbsp);/g,(_,n)=>({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '}[n])).replace(/\s+/g,' ').trim();}
function extractRecipes(html,url){
 const found=[];let nodes=0;
 function walk(value,depth=0){if(!value||typeof value!=='object'||depth>15||++nodes>3000)return;if(Array.isArray(value)){value.forEach(v=>walk(v,depth+1));return;}
  const types=Array.isArray(value['@type'])?value['@type']:[value['@type']];
  if(types.some(t=>/(^|[/#])Recipe$/.test(String(t)))&&Array.isArray(value.recipeIngredient)){
   const ingredients=value.recipeIngredient.filter(i=>typeof i==='string').slice(0,100).map(i=>({name:plain(i).slice(0,500),measure:''})).filter(i=>i.name);
   const title=plain(value.name).slice(0,180);if(title&&ingredients.length)found.push({id:url+'#'+found.length,title,url,source:new URL(url).hostname.replace(/^www\./,''),ingredients});
  }
  for(const key of ['@graph','mainEntity','itemListElement','item'])walk(value[key],depth+1);
 }
 const scripts=html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi);
 for(const match of scripts){try{walk(JSON.parse(match[1]));}catch{/* Skip malformed publisher data. */}}
 return found;
}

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

async function searchWebRecipes(query,{key,fetcher=fetch,pageReader=readPage}={}){
 const terms=ingredientTerms(query);
 if(!terms.length||terms.length>6||query.length>250)throw new Error('Enter one to six ingredients, separated by commas.');
 const search=new URL('https://api.search.brave.com/res/v1/web/search');
 search.search=new URLSearchParams({q:terms.map(t=>'"'+t.join(' ')+'"').join(' ')+' recipe ingredients',count:'12',safesearch:'strict'});
 const response=await fetcher(search,{headers:{Accept:'application/json','X-Subscription-Token':key},signal:AbortSignal.timeout(6000)});
 if(!response.ok)throw new Error('Web search is unavailable. Please try again later.');
 const data=await response.json();
 if(!data.web||!Array.isArray(data.web.results))throw new Error('Web search returned an invalid response.');
 const urls=[...new Set(data.web.results.map(r=>safeUrl(r.url)).filter(Boolean))].slice(0,8);
 const recipes=[],seen=new Set();let unavailable=0;
 for(let i=0;i<urls.length;i+=4){
  const pages=await Promise.allSettled(urls.slice(i,i+4).map(url=>pageReader(url)));
  pages.forEach(page=>{
   if(page.status!=='fulfilled'){unavailable++;return;}
   const extracted=extractRecipes(page.value.html,page.value.url);
   if(!extracted.length)unavailable++;
   for(const recipe of extracted){if(!seen.has(recipe.url)&&matchesIngredients({ingredients:recipe.ingredients.map(i=>[1,'',i.name])},query)){seen.add(recipe.url);recipes.push(recipe);}}
  });
 }
 return {recipes:recipes.slice(0,9),checked:urls.length,unavailable,limited:true};
}
const requests=new Map();
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 const key=process.env.BRAVE_SEARCH_API_KEY?.trim();
 if(req.query.status==='1')return res.status(200).json({enabled:Boolean(key),provider:'Brave Search'});
 if(!key)return res.status(503).json({error:'Live web search is being connected. Browse our dinner ideas while it is set up.'});
 const query=typeof req.query.q==='string'?req.query.q.trim():'';
 if(!query||query.length>250||!ingredientTerms(query).length||ingredientTerms(query).length>6)return res.status(400).json({error:'Enter one to six ingredients, separated by commas.'});
 const client=String(req.headers?.['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',').pop().trim();
 const now=Date.now(),bucket=requests.get(client);
 if(bucket&&bucket.until>now&&bucket.count>=15){res.setHeader('Retry-After','60');return res.status(429).json({error:'Please wait a minute before searching again.'});}
 if(requests.size>500)requests.clear();
 requests.set(client,bucket&&bucket.until>now?{...bucket,count:bucket.count+1}:{until:now+60000,count:1});
 try{return res.status(200).json(await searchWebRecipes(query,{key}));}
 catch{return res.status(502).json({error:'Web search could not finish. Please try again.'});}
}
module.exports=handler;
module.exports.searchWebRecipes=searchWebRecipes;
module.exports.extractRecipes=extractRecipes;
module.exports.publicAddress=publicAddress;
module.exports.safeUrl=safeUrl;
module.exports.matchesIngredients=matchesIngredients;
