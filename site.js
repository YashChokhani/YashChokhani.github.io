// Portfolio site script.
// All content comes from site.json (profile, projects, colours, contact) and posts.json (build log).
// Edit them with admin.html, or by hand.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https:\/\/|media\/)/.test(u||'')?u:'';

let S={projects:[],focus:[],contact:{}},posts=[],filter='All';
const isVid=f=>/\.(mp4|webm|mov)$/i.test(f);
const ytId=u=>(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/.exec(u||'')||[])[1];
const okSrc=f=>/^(https:\/\/|media\/)/.test(f)?f:'media/'+f;
const parseDate=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const fmt=d=>{const x=parseDate(d);return x?x.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):esc(d||'')};
const projOf=p=>p.project||p.tag||'';
function media(f){
  if(ytId(f))return `<a class="yt" href="${esc(f)}" target="_blank" rel="noopener">▶ Watch on YouTube</a>`;
  const u=esc(okSrc(f));
  return isVid(f)?`<video src="${u}" controls playsinline preload="metadata"></video>`:`<img src="${u}" alt="" loading="lazy">`;
}
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null;

function applySite(){
  const t=(id,v)=>{if(v!=null&&v!==''&&$(id))$(id).textContent=v};
  t('brand',S.name);t('kick',S.kicker);t('headline',S.headline);t('subhead',S.subhead);
  t('heroCap',S.heroCaption);t('contactLead',S.contactLead);t('foot',S.footer);
  if(S.name)document.title=S.name+' — Portfolio';
  const hi=safeUrl(S.heroImage);if(hi)$('heroImg').src=hi;
  const ph=safeUrl(S.photo);if(ph){$('aboutPhoto').src=ph;$('aboutPhoto').hidden=false}else $('aboutPhoto').hidden=true;
  if(Array.isArray(S.about)&&S.about.length)$('aboutText').innerHTML=S.about.map(p=>`<p>${esc(p)}</p>`).join('');
  $('focus').innerHTML=(S.focus||[]).map(f=>`<div><b>${esc(f.label)}</b><span>${esc(f.detail)}</span></div>`).join('');
  const c=S.colors||{},r=document.documentElement.style;
  if(hex(c.main))r.setProperty('--em',c.main);
  if(hex(c.main)){const n=parseInt(c.main.slice(1),16),L=(0.2126*(n>>16)+0.7152*((n>>8)&255)+0.0722*(n&255))/255;r.setProperty('--onem',L<0.5?'#fff':'#04140d')}
  if(hex(c.second))r.setProperty('--pk',`light-dark(${c.second},color-mix(in srgb,${c.second} 22%,#04140d))`);
}

function renderProjects(){
  $('pgrid').innerHTML=(S.projects||[]).map(p=>{
    const n=posts.filter(x=>projOf(x)===p.title).length,img=safeUrl(p.image);
    return `<article class="pc">${img?`<img class="cov" src="${esc(img)}" alt="" loading="lazy">`:''}<h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="tags">${(p.tags||[]).map(k=>`<span>${esc(k)}</span>`).join('')}</div><button data-proj="${esc(p.title)}">Posts${n?` (${n})`:''}</button></article>`;
  }).join('');
}

function render(){
  const tags=['All',...new Set(posts.map(projOf).filter(Boolean))];
  if(filter!=='All'&&!tags.includes(filter))tags.push(filter);
  $('chips').innerHTML=tags.map(t=>`<button class="chip" aria-pressed="${t===filter}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  renderProjects();
  const shown=posts.filter(p=>filter==='All'||projOf(p)===filter);
  if(!shown.length){$('feed').innerHTML=`<p class="empty">${filter!=='All'?'No posts for this project yet.':'No posts yet. Check back soon.'}</p>`;return}
  $('feed').innerHTML=shown.map(p=>{
    const md=p.media||[];
    const wide=md.map((f,k)=>k===0||isVid(f)||!!ytId(f)),small=wide.map((w,k)=>w?-1:k).filter(k=>k>=0);
    if(small.length%2)wide[small[small.length-1]]=true;
    const gal=md.length?`<div class="gal">${md.map((f,k)=>`<div${wide[k]?' class="wide"':''}>${media(f)}</div>`).join('')}</div>`:'';
    const body=p.text??p.body;
    return `<article class="post" id="post-${esc(p.id)}"><div class="ph"><div class="meta">${projOf(p)?`<span class="tag">${esc(projOf(p))}</span>`:''}<span>${fmt(p.date)}</span></div><h3><a href="#post-${esc(p.id)}">${esc(p.title)}</a></h3></div>${gal}${body?`<div class="txt">${esc(body)}</div>`:'<div style="height:18px"></div>'}</article>`;
  }).join('');
  if(location.hash.startsWith('#post-')&&!render.j){const el=document.getElementById(location.hash.slice(1));if(el){render.j=1;el.scrollIntoView()}}
}

function renderLinks(){
  const c=S.contact||{},L=[];
  if(c.email)L.push([`mailto:${c.email}`,'Email',c.email]);
  for(const [k,n] of [['linkedin','LinkedIn'],['github','GitHub'],['instagram','Instagram'],['youtube','YouTube'],['resume','Resume']])
    if(/^https:\/\//.test(c[k]||''))L.push([c[k],n,'']);
  $('links').innerHTML=L.length?L.map(([h,n,v])=>`<a href="${esc(h)}" target="_blank" rel="noopener">${esc(n)}${v?`<span class="val">&nbsp;${esc(v)}</span>`:''}</a>`).join(''):'<p style="opacity:.8;margin:0">Contact links coming soon.</p>';
}

$('pgrid').addEventListener('click',e=>{const b=e.target.closest('[data-proj]');if(b){filter=b.dataset.proj;render();$('log').scrollIntoView()}});
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){filter=b.dataset.t;render()}});
$('feed').addEventListener('click',e=>{const im=e.target.closest('.gal img');if(im){$('lb').querySelector('img').src=im.src;$('lb').classList.add('on')}});
$('lb').addEventListener('click',()=>{$('lb').classList.remove('on');$('lb').querySelector('img').removeAttribute('src')});
addEventListener('keydown',e=>{if(e.key==='Escape')$('lb').classList.remove('on')});

Promise.all([
  fetch('site.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({})),
  fetch('posts.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>null)
]).then(([s,p])=>{
  S=Object.assign(S,s||{});
  if(!S.contact||typeof S.contact!=='object')S.contact={};
  for(const k of ['email','linkedin','github','instagram','youtube','resume'])if(s&&s[k]&&!S.contact[k])S.contact[k]=s[k];
  applySite();renderLinks();
  if(p===null){$('feed').innerHTML='<p class="empty">Could not load posts.json. Check it for a missing comma or quote.</p>';renderProjects();return}
  posts=(Array.isArray(p)?p:[]).map((x,i)=>({...x,id:x.id||String(i)})).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  render();
});
}
