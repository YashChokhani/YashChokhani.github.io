// Portfolio site script. Posts come from posts.json, contact links from site.json.
// You normally only edit those two JSON files (and the PROJECTS list below).
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const FOCUS=[['Flight control','Custom FCs, IMUs, PID'],['Embedded','ESP32-S3, STM32, Teensy'],['Power electronics','ESCs, SMPS, buck converters'],['RC and radio','ELRS / CRSF, PPM, RadioMaster'],['Fabrication','3D printing, PCB design'],['Certification','Working toward DGCA RPC']];

// Project cards. The "t" title must match the "project" field you use in posts.json.
const PROJECTS=[
 {t:'Drone charging station',img:'media/charging-5.jpg',d:'A landing-pad charging station for drones: SMPS and buck converters, relay switching, and LCD and watt-meter readouts of voltage and current.',k:['Power electronics','ESP32','Drones']},
 {t:'3D-printed micro quadcopter',img:'media/drone3d-5.jpg',d:'A micro quad on a 3D-printed frame with built-in prop guards, coreless motors, and a flight controller I hand-wired on perfboard.',k:['Drones','3D printing','Embedded']},
 {t:'ESP32-S3 RC flight controller',img:'media/esp32fc-1.jpg',d:'A tiny flight controller on an ESP32-S3 Zero that reads an ELRS receiver over CRSF and drives servos and an ESC for RC planes.',k:['ELRS','IMU','ESP32-S3']},
 {t:'Green foam RC plane',img:'media/plane-1.jpg',d:'A hand-launch foam glider converted to RC with twin coreless motors on the wing and servos for the ailerons and elevator.',k:['Fixed-wing','Coreless']},
 {t:'F-22 foam RC jet',img:'media/f22-4.jpg',d:'A foam-board F-22 Raptor RC model, built and flown at the Birla Gliding Club.',k:['Fixed-wing','Scratch build']},
 {t:'Gimbal flight stick',img:'',d:'A heavy-duty gimbal joystick on 20x20 extrusion for flight sims, also feeding a RadioMaster Pocket as a PPM trainer input.',k:['HID','ESP32-S3']},
 {t:'Peltier cooler',img:'media/fridge-5.jpg',d:'A thermoelectric cooler with a water block, finned heatsink and fan, run from an SMPS with digital temperature and power readouts.',k:['Thermal','Power']},
 {t:'Custom UAV flight controller',img:'',d:'In progress: an STM32/Teensy flight controller and a crash-tolerant fixed-wing test rig for control-algorithm research.',k:['Controls','Embedded']},
 {t:'Ducted EDF',img:'',d:'In progress: a 3D-printed ducted fan on a D1804 2480KV motor with a 5-blade prop and rear stator fins to cancel torque.',k:['Propulsion','3D printing']},
 {t:'Coreless thrust stand and brushed ESC',img:'',d:'In progress: a thrust stand for 716 to 8520 coreless motors, and a DIY brushed ESC on my own PCB.',k:['Test rig','Power','PCB']}
];

let posts=[],filter='All',info={};
const isVid=f=>/\.(mp4|webm|mov)$/i.test(f);
const okSrc=f=>/^(https:\/\/|media\/)/.test(f)?f:'media/'+f;
const parseDate=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const fmt=d=>{const x=parseDate(d);return x?x.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):esc(d||'')};
const ytId=u=>(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/.exec(u||'')||[])[1];
function media(f){
  const u=esc(okSrc(f));
  if(ytId(f))return `<a class="yt" href="${esc(f)}" target="_blank" rel="noopener">▶ Watch on YouTube</a>`;
  return isVid(f)?`<video src="${u}" controls playsinline preload="metadata"></video>`:`<img src="${u}" alt="" loading="lazy">`;
}

$('focus').innerHTML=FOCUS.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('');

function renderProjects(){
  $('pgrid').innerHTML=PROJECTS.map(p=>{const n=posts.filter(x=>x.project===p.t).length;return `<article class="pc">${p.img?`<img class="cov" src="${esc(p.img)}" alt="" loading="lazy">`:''}<h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><div class="tags">${p.k.map(k=>`<span>${esc(k)}</span>`).join('')}</div><button data-proj="${esc(p.t)}">Posts${n?` (${n})`:''}</button></article>`}).join('');
}

function render(){
  const tags=['All',...new Set(posts.map(p=>p.project).filter(Boolean))];
  if(filter!=='All'&&!tags.includes(filter))tags.push(filter);
  $('chips').innerHTML=tags.map(t=>`<button class="chip" aria-pressed="${t===filter}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  renderProjects();
  const img=posts.find(p=>(p.media||[]).some(f=>!isVid(f)&&!ytId(f)));
  if(false){const f=img.media.find(f=>!isVid(f)&&!ytId(f));$('hero').innerHTML=`<img src="${esc(okSrc(f))}" alt=""><span class="cap">Latest: ${esc(img.title)}</span>`}
  const shown=posts.filter(p=>filter==='All'||p.project===filter);
  if(!shown.length){$('feed').innerHTML=`<p class="empty">${filter!=='All'?'No posts for this project yet.':'No posts yet. Check back soon.'}</p>`;return}
  $('feed').innerHTML=shown.map(p=>{
    const md=p.media||[];
    const gal=md.length?`<div class="gal"><div class="track">${md.map(f=>`<div class="slide">${media(f)}</div>`).join('')}</div>${md.length>1?`<button class="nav l" data-d="-1" aria-label="Previous">‹</button><button class="nav r" data-d="1" aria-label="Next">›</button><span class="count">${md.length} items</span>`:''}</div>`:'';
    return `<article class="post" id="post-${esc(p.id)}"><div class="ph"><div class="meta">${p.project?`<span class="tag">${esc(p.project)}</span>`:''}<span>${fmt(p.date)}</span></div><h3><a href="#post-${esc(p.id)}">${esc(p.title)}</a></h3></div>${gal}${p.text?`<div class="txt">${esc(p.text)}</div>`:'<div style="height:18px"></div>'}</article>`;
  }).join('');
  if(location.hash.startsWith('#post-')){const el=document.getElementById(location.hash.slice(1));el&&el.scrollIntoView()}
}

function renderLinks(){
  const L=[];
  if(info.email)L.push([`mailto:${info.email}`,'Email',info.email]);
  for(const [k,n] of [['linkedin','LinkedIn'],['github','GitHub'],['instagram','Instagram'],['youtube','YouTube'],['resume','Resume']])
    if(/^https:\/\//.test(info[k]||''))L.push([info[k],n,'']);
  $('links').innerHTML=L.length?L.map(([h,n,v])=>`<a href="${esc(h)}" target="_blank" rel="noopener">${esc(n)}${v?`<span class="val">&nbsp;${esc(v)}</span>`:''}</a>`).join(''):'<p style="opacity:.8;margin:0">Contact links coming soon.</p>';
}

$('pgrid').addEventListener('click',e=>{const b=e.target.closest('[data-proj]');if(b){filter=b.dataset.proj;render();$('log').scrollIntoView()}});
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){filter=b.dataset.t;render()}});
$('feed').addEventListener('click',e=>{const n=e.target.closest('.nav');if(n){const tr=n.parentElement.querySelector('.track');tr.scrollBy({left:tr.clientWidth*(+n.dataset.d),behavior:'smooth'})}});

renderProjects();renderLinks();
fetch('posts.json',{cache:'no-cache'}).then(r=>r.json()).then(a=>{
  posts=(Array.isArray(a)?a:[]).map((p,i)=>({...p,id:p.id||String(i)})).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  render();
}).catch(()=>{$('feed').innerHTML='<p class="empty">Could not load posts.json. Check it for a missing comma or quote.</p>'});
fetch('site.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{info=j||{};renderLinks()}).catch(()=>{});
}
