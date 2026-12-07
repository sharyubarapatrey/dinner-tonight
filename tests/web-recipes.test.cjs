const {test}=require('node:test');
const assert=require('node:assert/strict');
const api=require('../api/web-recipes.js');
const html=(name,ingredients)=>'<script type="application/ld+json">'+JSON.stringify({'@graph':[{'@type':['Thing','Recipe'],name,recipeIngredient:ingredients}]})+'</script>';
const pages={
 'https://recipes.example/both':html('Egg rice',['2 cups rice','2 eggs']),
 'https://recipes.example/title-only':html('Egg rice',['rice','chicken']),
 'https://recipes.example/no-data':'<h1>Egg rice</h1>'
};
const provider=async()=>({ok:true,json:async()=>({web:{results:Object.keys(pages).map(url=>({url}))}})});
test('web search checks full ingredient lists, not titles or search snippets',async()=>{
 let sent;const result=await api.searchWebRecipes('rice, eggs',{key:'fixture-secret',fetcher:async(u,o)=>{sent={u,o};return provider();},pageReader:async url=>({html:pages[url],url})});
 assert.equal(result.recipes.length,1);assert.equal(result.recipes[0].url,'https://recipes.example/both');assert.equal(result.checked,3);assert.equal(result.unavailable,1);
 assert.equal(sent.o.headers['X-Subscription-Token'],'fixture-secret');assert.equal(sent.u.hostname,'api.search.brave.com');assert.ok(!JSON.stringify(result).includes('fixture-secret'));
});
test('blocked and malformed pages are skipped without inventing results',async()=>{
 const r=await api.searchWebRecipes('rice, eggs',{key:'fixture',fetcher:provider,pageReader:async()=>{throw new Error('blocked');}});assert.deepEqual(r.recipes,[]);assert.equal(r.unavailable,3);
});
test('aliases work and compound ingredients remain distinct',()=>{
 assert.ok(api.matchesIngredients({ingredients:[[1,'','chickpeas'],[1,'','spring onions']]},'garbanzo beans, scallions'));
 assert.equal(api.matchesIngredients({ingredients:[[1,'','black rice'],[1,'','white beans']]},'black beans'),false);
});
test('Recipe graphs support multiple records and ignore malformed JSON',()=>{
 const found=api.extractRecipes('<script type="application/ld+json">broken</script>'+html('Safe &amp; simple',['rice','eggs']),'https://recipes.example/a');assert.equal(found[0].title,'Safe & simple');assert.equal(found[0].ingredients.length,2);
});
test('unsafe URLs and nonpublic addresses are rejected',()=>{
 for(const url of ['http://example.com','https://localhost/','https://127.0.0.1/','https://user:pass@example.com/','https://example.com:123/','javascript:alert(1)'])assert.equal(api.safeUrl(url),null);
 for(const ip of ['127.0.0.1','10.1.1.1','169.254.169.254','172.16.0.2','192.168.1.1','100.64.0.1','0.0.0.0','::1','fc00::1','::ffff:127.0.0.1','2001:db8::1'])assert.equal(api.publicAddress(ip),false,ip);
 assert.equal(api.publicAddress('8.8.8.8'),true);
});
test('search failures are surfaced and oversized queries never call provider',async()=>{
 await assert.rejects(api.searchWebRecipes('rice',{key:'x',fetcher:async()=>({ok:false})}),/unavailable/);
 await assert.rejects(api.searchWebRecipes('rice,eggs,onions,peas,carrots,garlic,ginger',{key:'x',fetcher:()=>{throw new Error('must not fetch');}}),/one to six/);
});
test('missing connection is reported honestly without exposing credentials',async()=>{
 const old=process.env.BRAVE_SEARCH_API_KEY;delete process.env.BRAVE_SEARCH_API_KEY;
 try{let body;const res={setHeader(){},status(c){this.code=c;return this;},json(b){body=b;}};await api({method:'GET',query:{status:'1'}},res);assert.equal(body.enabled,false);await api({method:'GET',query:{q:'rice'}},res);assert.equal(res.code,503);}finally{if(old===undefined)delete process.env.BRAVE_SEARCH_API_KEY;else process.env.BRAVE_SEARCH_API_KEY=old;}
});
