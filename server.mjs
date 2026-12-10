import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {support,waste} from './logic.mjs';
import {AppError} from './ai.mjs';
const publicDir=new URL('./public/',import.meta.url);
const assets={'/':'index.html','/support':'support.html','/waste':'waste.html','/style.css':'style.css','/app.js':'app.js'};
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8'};
export function createServer({supportFn=support,wasteFn=waste,limit=20}={}){
 let hits=0,windowStart=Date.now(),active=0;
 return http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' blob: data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'");
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(req.method==='GET'&&path==='/api/health')return send(200,{configured:!!process.env.GEMINI_API_KEY});
 if(req.method==='GET'&&Object.hasOwn(assets,path)){const f=assets[path];res.writeHead(200,{'Content-Type':mime[f.split('.').pop()]});return res.end(await readFile(new URL(f,publicDir)))}
 if(req.method!=='POST'||!['/api/support','/api/waste'].includes(path))return send(404,{error:'Not found'});
 if(req.headers.origin&&req.headers.origin!==('https://'+req.headers.host)&&req.headers.origin!==('http://'+req.headers.host))return send(403,{error:'Cross-origin requests forbidden'});
 if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'JSON required'});
 if(Date.now()-windowStart>=60000){hits=0;windowStart=Date.now()}
 if(hits>=limit||active>=2)return send(429,{error:'Demo rate limit reached. Try again shortly.'});
 hits++;active++;
 try{
 let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>3000000){send(413,{error:'Request too large'});return}chunks.push(chunk)}
 let body;try{body=JSON.parse(Buffer.concat(chunks))}catch{throw new AppError(400,'Malformed JSON')}
 const result=await (path==='/api/support'?supportFn:wasteFn)(body);send(200,result)
 }finally{active--}
 }catch(e){if(!res.headersSent)send(e.status||500,{error:e instanceof AppError?e.message:'Unexpected server error.'});else res.end()}
 });
}
if(process.argv[1]===fileURLToPath(import.meta.url))createServer().listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Portfolio server ready'));

