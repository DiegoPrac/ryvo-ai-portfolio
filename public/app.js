const $=id=>document.getElementById(id);
const status=$('status');
const setStatus=(text,kind='')=>{status.textContent=text;status.className='status'+(kind?' '+kind:'')};
let busy=false, latest='', image=null, selection=0;
fetch('/api/health').then(r=>r.json()).then(x=>{if(!busy&&!status.classList.contains('verified'))setStatus(x.configured?'● AI configured · Ready':'○ AI key not configured')}).catch(()=>{if(!busy)setStatus('○ Server unavailable')});
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
const chat=$('chat'),file=$('file');
const initialChat=chat?.innerHTML,initialSources=$('sources')?.innerHTML,initialResult=$('result')?.innerHTML;
function message(text,user=false){
 const row=el('div','message '+(user?'user':'assistant'));
 if(!user)row.append(el('span','avatar small','✦'));
 const bubble=el('div','bubble',text);row.append(bubble);chat.append(row);chat.scrollTop=chat.scrollHeight;return bubble;
}
function showSources(data){
 const target=$('sources');target.replaceChildren();
 for(const s of data.sources){const card=el('div','source');card.append(el('strong','',s.title),el('span','',s.text));target.append(card)}
 if(!data.sources.length)target.append(el('div','source','No relevant policy retrieved.'));
 $('escalation').hidden=false;
 $('escalation').textContent=data.result.escalate?'Human review recommended.':'Answer generated from demo policy context.';
}
function lock(state){busy=state;$('submit').disabled=state||!!file&&!image;if(chat){$('reset').disabled=state;$('question').disabled=state;document.querySelectorAll('.chip').forEach(b=>b.disabled=state)}if(file){file.disabled=state;$('remove').disabled=state}}
document.querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>{$('question').value=b.textContent;$('question').focus()}));
$('reset')?.addEventListener('click',()=>{chat.innerHTML=initialChat;$('sources').innerHTML=initialSources;$('escalation').hidden=true;$('copy').disabled=true;$('question').value='';$('feedback').textContent='';latest='';$('question').focus()});
$('copy')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(latest);$('feedback').textContent='Answer copied.'}catch{$('feedback').textContent='Select the answer manually to copy.'}});
function clearImage(){selection++;image=null;file.value='';$('preview').removeAttribute('src');$('previewwrap').hidden=true;$('dropzone').hidden=false;$('result').innerHTML=initialResult;$('uploadfeedback').textContent='';lock(false)}
function selectFile(f){if(busy||!f)return;clearImage();const token=selection;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>2097152||f.size===0){$('uploadfeedback').textContent='Choose a JPEG, PNG or WebP image up to 2 MB.';return}const reader=new FileReader();reader.onload=()=>{if(token!==selection)return;image={mime:f.type,data:String(reader.result).split(',')[1]};$('preview').src=reader.result;$('filename').textContent=f.name;$('previewwrap').hidden=false;$('dropzone').hidden=true;$('uploadfeedback').textContent='Image ready for analysis.';lock(false)};reader.onerror=()=>{$('uploadfeedback').textContent='Could not read image.'};reader.readAsDataURL(f)}
if(file){
 file.addEventListener('change',()=>selectFile(file.files[0]));
 $('remove').addEventListener('click',clearImage);
 const zone=$('dropzone');zone.tabIndex=0;zone.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!busy)file.click()}});
 for(const type of ['dragenter','dragover'])zone.addEventListener(type,e=>{e.preventDefault();if(!busy)zone.classList.add('drag')});
 for(const type of ['dragleave','drop'])zone.addEventListener(type,e=>{e.preventDefault();zone.classList.remove('drag');if(type==='drop')selectFile(e.dataTransfer.files[0])});
}
function displayWaste(data){const r=data.result,parent=$('result');parent.replaceChildren();parent.append(el('span','category-badge '+r.category.toLowerCase(),r.category),el('h3','classification',r.item));for(const [label,value] of [['Visual reasoning',r.reason],['Recommended next step',r.action]]){const box=el('div','detail');box.append(el('b','',label),el('p','',value));parent.append(box)}parent.append(el('p','note','Model: '+data.model+' · '+data.provider))}
$('form')?.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;const question=$('question')?.value.trim(),body=file?image:{question};if(file?!image:!question)return;
 lock(true);setStatus('● Analyzing with AI…','busy');let pending;
 if(chat){message(question,true);$('question').value='';pending=message('Thinking…');$('copy').disabled=true;$('feedback').textContent='';$('escalation').hidden=true;$('sources').replaceChildren(el('div','source','Retrieving policy context…'))}else{$('result').replaceChildren(el('div','empty','✦ Analyzing your image…'))}
 try{
 const res=await fetch(file?'/api/waste':'/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Request failed');
 if(chat){pending.textContent=data.result.answer;latest=data.result.answer;showSources(data);$('copy').disabled=false;chat.scrollTop=chat.scrollHeight}else displayWaste(data);
 setStatus('● Live AI response · '+data.model,'verified');
 }catch(err){if(chat){pending.textContent=err.message;pending.classList.add('error');$('sources').replaceChildren(el('div','source','No new policy result.'))}else $('result').replaceChildren(el('div','notice',err.message));setStatus('○ Request failed · Try again')}
 finally{lock(false);if(chat)$('question').focus()}
});
