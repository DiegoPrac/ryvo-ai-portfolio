export class AppError extends Error {
 constructor(status,message){super(message);this.status=status}
}
export async function generate(parts,system,schema,{key=process.env.GEMINI_API_KEY,model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite',fetcher=fetch}={}){
 if(!key)throw new AppError(503,'AI not configured. Set GEMINI_API_KEY on the server.');
 if(!/^[a-z0-9.-]+$/.test(model))throw new AppError(503,'Invalid server model configuration.');
 let res;
 try {res=await fetcher('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
 method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(45000),
 body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseSchema:schema,maxOutputTokens:2048}})
 });}catch{throw new AppError(502,'AI service unreachable. Try again shortly.')}
 if(!res.ok)throw new AppError(res.status===429?429:502,res.status===429?'AI quota reached. Try later.':'AI provider rejected the request. Check model access and key on the server.');
 try {const data=await res.json(); const content=data.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text||'').join('');return {result:JSON.parse(content),model,provider:'Gemini'};}
 catch{throw new AppError(502,'AI returned an unreadable result. Try again.')}
}