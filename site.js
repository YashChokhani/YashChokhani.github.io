// Portfolio site script.
// Content comes from site.json (profile, projects, colours, contact) and posts.json (build log).
// Edit them with admin.html, or by hand.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https:\/\/|media\/)/.test(u||'')?u:'';
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null;
const lum=c=>{const n=parseInt(c.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f((n>>8)&255)+.0722*f(n&255)};

let S={projects:[],focus:[],contact:{}},posts=[],filter='All';
const isVid=f=>/\.(mp4|webm|mov)$/i.test(f);
const ytId=u=>(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/.exec(u||'')||[])[1];
const src=f=>/^(https:\/\/|media\/)/.test(f)?f:'media/'+f;
const parseDate=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const projOf=p=>p.project||p.tag||'';
const postsFor=t=>posts.filter(p=>projOf(p)===t);

// ---------- site text & colours ----------
function applySite(){
  const t=(id,v)=>{if(v!=null&&v!==''&&$(id))$(id).textContent=v};
  t('brand',S.name);t('kick',S.kicker);t('headline',S.headline);t('subhead',S.subhead);
  t('contactLead',S.contactLead);t('foot',S.footer);
  if(S.name)document.title=S.name+' — Portfolio';
  const hi=safeUrl(S.heroImage);if(hi)$('heroImg').src=hi;
  if(S.heroCaption)$('heroCap').textContent=S.heroCaption;else $('heroCap').hidden=true;
  const ph=safeUrl(S.photo);if(ph){$('aboutPhoto').src=ph;$('aboutPhoto').alt=S.name||'';$('aboutPhoto').hidden=false}
  $('meLine').textContent=[S.name,S.kicker].filter(Boolean).join(' · ');
  if(Array.isArray(S.about)&&S.about.length)$('aboutText').innerHTML=S.about.map(p=>`<p>${esc(p)}</p>`).join('');
  $('focus').innerHTML=(S.focus||[]).map(f=>`<div><b>${esc(f.label)}</b><span>${esc(f.detail)}</span></div>`).join('');
  $('focus').hidden=!(S.focus||[]).length;
  const c=S.colors||{},r=document.documentElement.style;
  if(hex(c.main)){r.setProperty('--accent',c.main);r.setProperty('--on-accent',lum(c.main)>.42?'#0e1116':'#ffffff')}
  if(hex(c.second))r.setProperty('--soft',c.second);
  if(hex(c.third)){r.setProperty('--hi',c.third);r.setProperty('--on-hi',lum(c.third)>.42?'#0e1116':'#ffffff')}
  if(hex(c.dark))r.setProperty('--ink',c.dark);
  const cv=S.contact&&/^https:\/\//.test(S.contact.resume||'')?S.contact.resume:'';
  if(cv){$('navResume').href=cv;$('navResume').hidden=false}
}

function renderStats(){
  const media=posts.reduce((n,p)=>n+(p.media||[]).length,0);
  const years=posts.map(p=>parseDate(p.date)).filter(Boolean).map(d=>d.getFullYear());
  const items=[[S.projects.length,'projects'],[posts.length,'build log posts'],[media,'photos and videos']];
  if(years.length)items.push([Math.min(...years),'building since']);
  $('stats').innerHTML=items.filter(([n])=>n).map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('');
}

// ---------- projects ----------
function renderProjects(){
  $('pgrid').innerHTML=(S.projects||[]).map(p=>{
    const n=postsFor(p.title).length,img=safeUrl(p.image),wip=/^in progress/i.test(p.description||'');
    return `<button class="pc" data-proj="${esc(p.title)}" aria-label="Open project: ${esc(p.title)}"><div class="im">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:`<div class="ph">${esc((p.title||'?').trim()[0]||'?')}</div>`}${wip?'<span class="wip">In progress</span>':''}</div><div class="bd"><h3>${esc(p.title)}</h3><p>${esc((p.description||'').replace(/^in progress:\s*/i,''))}</p><div class="tg">${(p.tags||[]).map(k=>`<span>${esc(k)}</span>`).join('')}</div><div class="ft"><span>${n?`${n} post${n>1?'s':''}`:'Notes coming soon'}</span><b>View →</b></div></div></button>`;
  }).join('');
}
$('pgrid').addEventListener('click',e=>{const b=e.target.closest('[data-proj]');if(b)location.hash='project-'+slug(b.dataset.proj)});

// ---------- awards ----------
function renderAwards(){
  const A=(S.awards||[]).filter(a=>a&&a.title);
  $('awards').hidden=!A.length;$('navAwards').hidden=!A.length;
  $('agrid').innerHTML=A.map((a,i)=>{const img=safeUrl(a.image);return `<article class="aw">${img?`<button data-award="${i}" aria-label="View photo: ${esc(a.title)}"><img src="${esc(img)}" alt="" loading="lazy"></button>`:'<div></div>'}<div>${a.date?`<p class="when">${esc(a.date)}</p>`:''}<h3>${esc(a.title)}</h3>${a.org?`<p class="org">${esc(a.org)}</p>`:''}${a.detail?`<p class="d">${esc(a.detail)}</p>`:''}</div></article>`}).join('');
}
$('agrid').addEventListener('click',e=>{const b=e.target.closest('[data-award]');if(!b)return;const A=(S.awards||[]).filter(a=>a&&a.title);const imgs=A.filter(a=>safeUrl(a.image));const a=A[+b.dataset.award];openLB({media:imgs.map(x=>x.image),title:'Awards'},imgs.indexOf(a))});

// ---------- gallery ----------
function gallery(p){
  const md=p.media||[];if(!md.length)return '';
  const n=md.length,cls=n===1?'n1':n===2?'n2':n===3?'n3':'n4';
  // in the 4-column layout, stretch the last tile so the grid ends in a full row
  let lastSpan=1;
  if(n>=4){const s=n-1;if(s<=4){if(s%2)lastSpan=2}else{const rem=(s-4)%4;if(rem)lastSpan=5-rem}}
  return `<div class="gal ${cls}">${md.map((f,k)=>{
    let inner;
    if(ytId(f))inner=`<img src="https://i.ytimg.com/vi/${esc(ytId(f))}/hqdefault.jpg" alt="" loading="lazy"><span class="play"></span>`;
    else if(isVid(f))inner=`<video src="${esc(src(f))}#t=0.5" muted playsinline preload="metadata"></video><span class="play"></span>`;
    else inner=`<img src="${esc(src(f))}" alt="" loading="lazy">`;
    const span=k===n-1&&lastSpan>1&&k>0?` style="grid-column:span ${lastSpan};aspect-ratio:${lastSpan}/1"`:'';
    return `<button class="tile" data-post="${esc(p.id)}" data-i="${k}"${span} aria-label="Open ${isVid(f)||ytId(f)?'video':'photo'} ${k+1} of ${n}">${inner}</button>`;
  }).join('')}</div>`;
}
function postHTML(p,inSheet){
  const d=parseDate(p.date),proj=projOf(p);
  const day=d?d.toLocaleDateString(undefined,{day:'numeric',month:'short'}):esc(p.date||'');
  const yr=d?d.getFullYear():'';
  const body=p.text??p.body;
  return `<article class="post" id="${inSheet?'s':''}post-${esc(p.id)}"><div class="dt"><b>${day}</b><span>${yr}</span></div><div class="bd">${proj&&!inSheet?`<button class="tag" data-filter="${esc(proj)}">${esc(proj)}</button>`:''}<h3><a href="#post-${esc(p.id)}">${esc(p.title)}</a></h3>${body?`<p class="tx">${esc(body)}</p>`:''}${gallery(p)}</div></article>`;
}

// ---------- build log ----------
function renderLog(){
  const tags=['All',...new Set(posts.map(projOf).filter(Boolean))];
  if(!tags.includes(filter))filter='All';
  $('chips').innerHTML=tags.map(t=>`<button class="chip" aria-pressed="${t===filter}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  const shown=posts.filter(p=>filter==='All'||projOf(p)===filter);
  $('feed').innerHTML=shown.length?shown.map(p=>postHTML(p)).join(''):'<p class="empty">No posts yet. Check back soon.</p>';
}
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){filter=b.dataset.t;renderLog()}});
document.addEventListener('click',e=>{
  const tg=e.target.closest('[data-filter]');if(tg){filter=tg.dataset.filter;renderLog();$('log').scrollIntoView();return}
  const tile=e.target.closest('.tile');if(tile){const p=posts.find(x=>String(x.id)===tile.dataset.post);if(p)openLB(p,+tile.dataset.i)}
});

// ---------- contact ----------
function renderLinks(){
  const c=S.contact||{},L=[];
  if(c.email)L.push([`mailto:${c.email}`,'Email',c.email]);
  if(c.bitsEmail)L.push([`mailto:${c.bitsEmail}`,'BITS email',c.bitsEmail]);
  for(const [k,n] of [['linkedin','LinkedIn'],['github','GitHub'],['resume','Resume'],['youtube','YouTube'],['instagram','Instagram']])
    if(/^https:\/\//.test(c[k]||''))L.push([c[k],n,'']);
  $('links').innerHTML=L.length?L.map(([h,n,v])=>`<a href="${esc(h)}" target="_blank" rel="noopener">${esc(n)}${v?` <small>${esc(v)}</small>`:''} ↗</a>`).join(''):'<p style="margin:0;opacity:.85">Contact links coming soon.</p>';
}

// ---------- project page ----------
let lastFocus=null;
function openSheet(title){
  const p=S.projects.find(x=>x.title===title);if(!p)return closeSheet(true);
  const ps=postsFor(title),img=safeUrl(p.image);
  $('shTitle').textContent=p.title;
  $('shBody').innerHTML=`<div class="head">${img?`<img src="${esc(img)}" alt="">`:''}<div><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p><div class="tg">${(p.tags||[]).map(k=>`<span class="pill">${esc(k)}</span>`).join('')}</div></div></div><div class="feed" style="padding-bottom:80px">${ps.length?ps.map(x=>postHTML(x,true)).join(''):'<p class="empty">No posts for this project yet. Photos and notes are coming soon.</p>'}</div>`;
  if(!$('sheet').classList.contains('on'))lastFocus=document.activeElement;
  $('sheet').classList.add('on');$('sheet').scrollTop=0;document.body.style.overflow='hidden';$('shClose').focus();
  document.title=p.title+' — '+(S.name||'Portfolio');
}
function closeSheet(silent){
  $('sheet').classList.remove('on');document.body.style.overflow='';
  if(S.name)document.title=S.name+' — Portfolio';
  if(!silent&&location.hash.startsWith('#project-'))history.pushState('',document.title,location.pathname);
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
$('shClose').onclick=()=>closeSheet();
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  if(h.startsWith('project-')){const p=S.projects.find(x=>slug(x.title)===h.slice(8));if(p)return openSheet(p.title)}
  if($('sheet').classList.contains('on'))closeSheet(true);
  if(h.startsWith('post-')){const el=document.getElementById(h);if(el)el.scrollIntoView()}
}
addEventListener('hashchange',route);

// ---------- lightbox ----------
let LB={md:[],i:0,title:''};
function drawLB(){
  const f=LB.md[LB.i],st=$('lbStage');
  let m;
  if(ytId(f))m=`<a class="ytl" href="${esc(f)}" target="_blank" rel="noopener">▶ Watch on YouTube ↗</a>`;
  else if(isVid(f))m=`<video src="${esc(src(f))}" controls autoplay playsinline></video>`;
  else m=`<img src="${esc(src(f))}" alt="">`;
  st.innerHTML=m+(LB.md.length>1?'<button class="ar l" data-d="-1" aria-label="Previous">‹</button><button class="ar r" data-d="1" aria-label="Next">›</button>':'');
  $('lbCnt').textContent=LB.md.length>1?`${LB.i+1} / ${LB.md.length}`:'';
  $('lbCap').textContent=LB.title;
  const nx=LB.md[(LB.i+1)%LB.md.length];if(nx&&!isVid(nx)&&!ytId(nx)){const im=new Image();im.src=src(nx)}
}
function openLB(p,i){LB={md:p.media||[],i,title:p.title};if(!$('lb').classList.contains('on'))lastFocus=document.activeElement;$('lb').classList.add('on');document.body.style.overflow='hidden';drawLB();$('lbX').focus()}
function closeLB(){$('lb').classList.remove('on');$('lbStage').innerHTML='';if(!$('sheet').classList.contains('on'))document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
const step=d=>{if(LB.md.length<2)return;LB.i=(LB.i+d+LB.md.length)%LB.md.length;drawLB()};
$('lbX').onclick=closeLB;
$('lb').addEventListener('click',e=>{const a=e.target.closest('.ar');if(a){step(+a.dataset.d);return}if(e.target.id==='lbStage'||e.target.id==='lb')closeLB()});
addEventListener('keydown',e=>{
  if($('lb').classList.contains('on')){if(e.key==='Escape')closeLB();else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1);return}
  if(e.key==='Escape'&&$('sheet').classList.contains('on'))closeSheet();
});
let tx=null;
$('lb').addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
$('lb').addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50)step(dx<0?1:-1)});

// ---------- load ----------
Promise.all([
  fetch('site.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).catch(()=>({})),
  fetch('posts.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).catch(()=>null)
]).then(([s,p])=>{
  S=Object.assign(S,s||{});
  if(!S.contact||typeof S.contact!=='object')S.contact={};
  for(const k of ['email','linkedin','github','instagram','youtube','resume'])if(s&&s[k]&&!S.contact[k])S.contact[k]=s[k];
  posts=(Array.isArray(p)?p:[]).map((x,i)=>({...x,id:x.id||String(i)})).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  applySite();renderLinks();renderAwards();renderProjects();renderStats();
  if(p===null)$('feed').innerHTML='<p class="empty">Could not load posts.json. Check it for a missing comma or quote.</p>';else renderLog();
  route();
});
}
