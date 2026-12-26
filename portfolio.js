const $=id=>document.getElementById(id);
let D={accent:'#34d399',brand:'Your name',title:'Minecraft plugins built to run fast',intro:'I develop high-performance plugins, custom systems and gameplay experiences. Commissions are open.',cta:'Commission me',photo:'',
hWork:'Plugins',work:[{t:'Plugin name',d:'What it does, which server versions it supports and what makes it fast.',img:'',url:''},{t:'Plugin name',d:'Describe a custom system you built and the problem it solved.',img:'',url:''},{t:'Plugin name',d:'Add a screenshot and a link to the download or repository.',img:'',url:''}],
hSkills:'Skills',skills:['Java','Paper API','Spigot','SQL','Redis','Performance profiling'],
hServices:'Services',services:[{t:'Custom plugins',d:'Built from your idea, to your server’s needs.'},{t:'Optimisation',d:'Finding and fixing what causes lag.'},{t:'Gameplay systems',d:'Economies, minigames, progression and more.'}],
hProcess:'How a commission works',process:[{t:'1. Talk',d:'You describe the idea and we agree the scope.'},{t:'2. Build',d:'You get progress updates and test builds.'},{t:'3. Deliver',d:'Final files, setup help and fixes.'}],
hContact:'Start a project',contact:'Tell me what your server needs. Discord: yourname',email:'you@example.com'};
let db=null,assets=null,loaded=false,edit=false,pick=null,first=true,adminAvailable=false;

const textFields=['brand','title','intro','cta','hWork','hSkills','hServices','hProcess','hContact','contact','email'];
const hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
function isRecord(value){return value!==null&&typeof value==='object'&&!Array.isArray(value)}
function boundedText(value,fallback,max=2000){
 if(value===undefined)return fallback;
 if(typeof value!=='string'||value.length>max)throw new Error('Portfolio text is invalid or too long.');
 return value
}
function safeHttpsUrl(value){
 if(typeof value!=='string'||value.length>2048)return '';
 try{const url=new URL(value);return url.protocol==='https:'&&url.hostname&&!url.username&&!url.password?url.href:''}
 catch{return ''}
}
function safeImageUrl(value){
 if(typeof value!=='string'||value.length>2048)return '';
 if(value.startsWith('/_blob/')){try{const url=new URL(value,location.origin);return url.origin===location.origin&&url.pathname.startsWith('/_blob/')?url.href:''}catch{return ''}}
 return safeHttpsUrl(value)
}
function safeEmail(value){return typeof value==='string'&&value.length<=254&&/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)}
function safeAccent(value){return typeof value==='string'&&/^#[\da-f]{6}$/i.test(value)}
function normalizeCards(value,fallback,withLinks=false){
 if(value===undefined)return fallback;
 if(!Array.isArray(value)||value.length>30)throw new Error('Portfolio card list is invalid.');
 return value.map((item,index)=>{
  if(!isRecord(item))throw new Error('Portfolio card is invalid.');
  const normalized={t:boundedText(item.t,fallback[index]?.t||'Item',200),d:boundedText(item.d,fallback[index]?.d||'',2000)};
  if(withLinks){
   const image=boundedText(item.img,fallback[index]?.img||'',2048),url=boundedText(item.url,fallback[index]?.url||'',2048);
   if(image&&!safeImageUrl(image))throw new Error('Portfolio image URL must use HTTPS or a local upload.');
   if(url&&!safeHttpsUrl(url))throw new Error('Plugin links must use HTTPS.');
   normalized.img=image;normalized.url=url
  }
  return normalized
 })
}
function normalizeContent(raw){
 if(typeof raw!=='string'||raw.length>100000)throw new Error('Saved portfolio data is invalid or too large.');
 const value=JSON.parse(raw);
 if(!isRecord(value))throw new Error('Saved portfolio data must be an object.');
 const next={...D};
 for(const key of textFields)next[key]=boundedText(value[key],D[key]);
 if(value.accent!==undefined){if(!safeAccent(value.accent))throw new Error('Saved accent color is invalid.');next.accent=value.accent.toLowerCase()}
 if(value.skills!==undefined){
  if(!Array.isArray(value.skills)||value.skills.length>50)throw new Error('Portfolio skills are invalid.');
  next.skills=value.skills.map(skill=>boundedText(skill,'',100))
 }
 next.work=normalizeCards(value.work,D.work,true);
 next.services=normalizeCards(value.services,D.services);
 next.process=normalizeCards(value.process,D.process);
 return next
}

function el(tag,cls,parent){const e=document.createElement(tag);if(cls)e.className=cls;if(parent)parent.append(e);return e}
function text(tag,obj,k,parent,cls){const e=el(tag,cls,parent);e.textContent=obj[k];if(edit){e.contentEditable='plaintext-only';e.oninput=()=>obj[k]=e.textContent}return e}
function tool(label,parent,fn){const b=el('button','tool',parent);b.type='button';b.textContent=label;b.onclick=ev=>{ev.preventDefault();fn()};return b}
function pic(obj,k,parent,alt){const p=el('div','pic',parent),v=safeImageUrl(obj[k]);if(v){const i=el('img','',p);i.src=v;i.alt=alt}
 if(edit){tool(v?'Change picture':'Add picture',p,()=>{if(!assets){$('msg').textContent='Picture uploads aren’t available in this view.';return}pick=[obj,k];$('file').click()})}}
function sec(id,key,parent){const s=el('section',first?'in':'',parent);s.id=id;text('h2',D,key,s);return s}
function cards(id,hk,list,parent,extra){const s=sec(id,hk,parent),g=el('div','grid',s);
 list.forEach((it,n)=>{const c=el('article','card',g);if(extra)pic(it,'img',c,it.t);text('h3',it,'t',c);text('p',it,'d',c);
  c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')};
  const url=safeHttpsUrl(it.url);if(extra&&!edit&&url){const a=el('a','btn ghost',c);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='View plugin'}
  if(edit){if(extra)tool('Set link',c,()=>ask('Plugin link (https://…)','url',v=>{it.url=v;render()},it.url));tool('Remove',c,()=>{list.splice(n,1);render()})}});
  if(edit)tool('Add card',s,()=>{if(list.length>=30){$('msg').textContent='A section can contain at most 30 cards.';return}list.push({t:'New title',d:'Description',img:'',url:''});render()})}
function render(){const a=$('app');a.textContent='';document.documentElement.style.setProperty('--a',safeAccent(D.accent)?D.accent:'#34d399');
 const nav=el('nav','',a);text('b',D,'brand',nav);[['work','hWork'],['skills','hSkills'],['services','hServices'],['contact','hContact']].forEach(([id,k])=>{const l=el('a','',nav);l.href='#'+id;l.textContent=D[k]});
 const h=el('section','hero'+(first?' in':''),a),left=el('div','',h);text('h1',D,'title',left);const p=text('p',D,'intro',left);p.style.margin='20px 0 26px';
 const c=text('a',D,'cta',left,'btn');if(!edit)c.href='#contact';pic(D,'photo',h,D.brand);
 cards('work','hWork',D.work,a,true);
 const s=sec('skills','hSkills',a),t=el('div','tags',s);D.skills.forEach((_,n)=>{const w=el('span','tag',t);text('span',D.skills,n,w);if(edit)tool('×',w,()=>{D.skills.splice(n,1);render()})});if(edit)tool('Add skill',s,()=>{if(D.skills.length>=50){$('msg').textContent='Add up to 50 skills.';return}D.skills.push('New skill');render()});
 cards('services','hServices',D.services,a);cards('process','hProcess',D.process,a);
 const k=sec('contact','hContact',a);text('p',D,'contact',k).style.marginBottom='18px';
 const m=text('a',D,'email',k,'btn');if(!edit&&safeEmail(D.email))m.href='mailto:'+D.email;
 const f=el('footer','',a);text('span',D,'brand',f);if(adminAvailable){const lock=el('button','link',f);lock.textContent='Admin';lock.onclick=unlock}
 first=false}

let submit=null;
function ask(title,type,fn,val){$('dt').textContent=title;$('key').type=type==='url'?'text':type;$('key').value=val||'';$('err').textContent='';$('go').textContent=type==='url'?'Set link':'Unlock';submit=fn;$('dlg').showModal()}
$('go').onclick=async()=>{const v=$('key').value.trim();if(await submit(v)!==false)$('dlg').close()};
$('key').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('go').click()}};
function start(){edit=true;document.body.classList.add('edit');$('bar').hidden=false;$('color').value=D.accent;$('msg').textContent='Click any outlined text to edit it.';render()}
async function unlock(){
 let saved=null;
 try{if(!db||!loaded)throw 0;const s=await db.doc('site/admin').get();saved=s.exists?s.data().hash:null}
 catch(e){ask('Admin unavailable','password',()=>true);$('err').textContent='Saved data can’t be reached here. Sign in, open the published page and try again.';return}
 ask(saved?'Admin key':'Choose your admin key','password',async v=>{
  if(!saved&&v.length<6){$('err').textContent='Use at least 6 characters.';return false}
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(saved&&hash!==saved){$('err').textContent='That key is wrong.';return false}
  if(!saved){try{await db.doc('site/admin').set({hash})}catch(e){$('err').textContent='Only the site owner can set the key.';return false}}
  start()})}
$('save').onclick=async()=>{$('msg').textContent='Saving…';try{D=normalizeContent(JSON.stringify(D));await db.doc('site/content').set({json:JSON.stringify(D)});$('msg').textContent='Saved.'}catch(e){console.error('Could not save portfolio content',e);$('msg').textContent='Not saved: '+e.message}};
$('exit').onclick=()=>{edit=false;document.body.classList.remove('edit');$('bar').hidden=true;render()};
$('color').oninput=e=>{D.accent=e.target.value;document.documentElement.style.setProperty('--a',D.accent)};
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!/^image\/(png|jpeg|gif|webp|avif)$/.test(f.type)||f.size>10*1024*1024){$('msg').textContent='Choose a PNG, JPEG, GIF, WebP or AVIF image under 10 MB.';return}$('msg').textContent='Uploading…';try{const r=await assets.upload(f),url=safeImageUrl(r.url);if(!url)throw new Error('The upload returned an unsafe image URL.');pick[0][pick[1]]=url;render();$('msg').textContent='Picture added. Save changes to keep it.'}catch(x){console.error('Could not upload portfolio image',x);$('msg').textContent='Upload failed: '+x.message}};
render();
(async()=>{if(!window.claude||typeof window.claude.use!=='function')return;
 try{assets=await window.claude.use('assets');db=await window.claude.use('db');if(!db)return;adminAvailable=true;render();
  db.doc('site/content').onSnapshot(s=>{loaded=true;if(s.exists&&!edit){D=normalizeContent(s.data().json);render()}},error=>{loaded=false;console.error('Could not load portfolio content',error)})
 }catch(error){console.error('Portfolio editing services are unavailable',error)}})();
