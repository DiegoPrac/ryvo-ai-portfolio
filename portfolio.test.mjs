import test from 'node:test';
import assert from 'node:assert/strict';
import {retrieve} from './knowledge.mjs';
import {support,waste} from './logic.mjs';
import {generate} from './ai.mjs';
import {createServer} from './server.mjs';
test('retrieve return policy',()=>assert.equal(retrieve('Can I return an item?')[0].id,'returns'));
test('validate question',async()=>assert.rejects(support({question:''}),{status:400}));
test('support grounds model request and returns source',async()=>{
 const out=await support({question:'shipping'},async(parts)=>{assert.match(parts[0].text,/3–5 business days/);return {result:{answer:'Sample mocked reply',escalate:false}}});
 assert.equal(out.sources[0].id,'shipping');
});
test('unknown context escalates',async()=>assert.equal((await support({question:'xyzzy'},async()=>({result:{answer:'Mock',escalate:false}}))).result.escalate,true));
test('reject invalid image',async()=>assert.rejects(waste({mime:'image/png',data:'aGVsbG8='}),{status:400}));
test('vision request includes image bytes (mock)',async()=>{
 const data='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP2QAAAAASUVORK5CYII=';
 const out=await waste({mime:'image/png',data},async(parts)=>{assert.equal(parts[1].inlineData.data,data);return {result:{item:'Mock item',category:'Unknown',reason:'Mock reason',action:'Mock action'}}});
 assert.equal(out.result.category,'Unknown');
});
test('Gemini request authenticates server-side and parses output (mock)',async()=>{
 const result=await generate([{text:'hello'}],'system',{}, {key:'test-only',fetcher:async(url,opts)=>{assert.match(url,/gemini-3.5-flash-lite:generateContent/);assert.equal(opts.headers['x-goog-api-key'],'test-only');return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:'{"answer":"mock"}'}]}}]})}}});
 assert.equal(result.result.answer,'mock');
});
test('missing key fails without fake inference',async()=>assert.rejects(generate([], '', {},{key:''}),{status:503}));
test('quota error is explicit',async()=>assert.rejects(generate([],'',{}, {key:'test',fetcher:async()=>({ok:false,status:429})}),{status:429}));
test('HTTP integration: pages, assets, validation, mock response',async t=>{
 const server=createServer({supportFn:async body=>({result:{answer:body.question}})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());
 const base='http://127.0.0.1:'+server.address().port;
 for(const path of ['/','/support','/waste','/style.css','/app.js','/api/health'])assert.equal((await fetch(base+path)).status,200);
 assert.equal((await fetch(base+'/.env')).status,404);
 const res=await fetch(base+'/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'hello'})});
 assert.equal((await res.json()).result.answer,'hello');
 const invalid=await fetch(base+'/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:'broken'});
 assert.equal(invalid.status,400);
});
