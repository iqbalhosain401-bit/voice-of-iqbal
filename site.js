(()=>{
const CATS=['সারাদেশ','রাজনীতি','নির্বাচন','প্রশিকা ও এনজিও','খেলাধুলা','শোক সংবাদ','অন্যান্য'];
const $=(s,r=document)=>r.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const top=$('.top span');
if(top)top.textContent=new Date().toLocaleDateString('bn-BD',{timeZone:'Asia/Dhaka',weekday:'long',day:'numeric',month:'long',year:'numeric'});
const q=new URLSearchParams(location.search),cat=q.get('cat')||'';
const menu=$('.menu');
if(menu){
  menu.textContent='';
  [['প্রচ্ছদ',''],...CATS.map(c=>[c,c])].forEach(([n,c])=>{const a=el('a',c===cat?'on':'',n);a.href=c?'./?cat='+encodeURIComponent(c):'./';menu.append(a)});
}
const article=$('article.full'),grid=$('.grid');

function ticker(items){
  const box=$('.ticker div');if(!box||!items.length)return;
  box.textContent='';
  for(let i=0;i<2;i++){
    const s=el('span');
    items.slice(0,8).forEach(n=>{const a=el('a','',n.title);a.href=n.url;s.append(a,el('i','','◆'))});
    s.style.animationDuration=Math.max(18,s.textContent.length/7)+'s';
    box.append(s);
  }
}
const read=root=>[...root.querySelectorAll('.grid a.card')].map(a=>({url:a.getAttribute('href'),title:$('h2',a).textContent,img:$('img',a)?.getAttribute('src'),date:$('time',a)?.textContent||'',cat:$('time',a)?.dataset.cat||'',node:a}));
function list(heading,items){
  const box=el('section','more');const h=el('h3','section');h.append(el('span','',heading));box.append(h);
  items.forEach(n=>{const a=el('a','row');a.href=n.url;
    if(n.img){const im=el('img');im.src=n.img;im.alt='';im.loading='lazy';im.onerror=()=>im.remove();a.append(im)}
    const d=el('div');d.append(el('h4','',n.title),el('time','',n.date));a.append(d);box.append(a)});
  return box;
}

if(grid){
  const items=read(document);ticker(items);
  items.forEach(n=>{if(n.cat){const t=$('time',n.node);t.textContent=n.cat+' • '+n.date}});
  const search=el('input','search');search.type='search';search.placeholder='খবর খুঁজুন...';search.setAttribute('aria-label','খবর খুঁজুন');
  const head=$('#latest');head.before(search);
  if(cat)$('span',head).textContent=cat;
  const none=el('p','none','এখানে এখনো কোনো খবর নেই।');grid.after(none);
  const filter=()=>{const s=search.value.trim().toLowerCase();let count=0;
    items.forEach(n=>{const show=(!cat||n.cat===cat)&&(!s||n.node.textContent.toLowerCase().includes(s));n.node.hidden=!show;n.node.classList.toggle('lead',show&&!count);if(show)count++});
    none.hidden=count>0};
  grid.classList.add('js');search.oninput=filter;filter();
}

const banner=$('.banner');
if(banner){
  const tips=['সত্য বলুন, যদিও তা কঠিন হয়।','যাচাই না করে কোনো খবর ছড়াবেন না।','মানুষের উপকার করুন, প্রতিদানের আশা ছাড়াই।','সততাই সবচেয়ে বড় সম্পদ।','কথা বলার আগে ভাবুন, আপনার কথা কাউকে কষ্ট দিচ্ছে কি না।','আজকের কাজ আজই শেষ করুন।','মতের অমিল হলেও মানুষকে সম্মান করুন।'];
  const box=el('div','tip');const t=el('p','',tips[0]);box.append(el('span','','আজকের উপদেশ'),t);banner.append(box);
  let i=0;setInterval(()=>{i=(i+1)%tips.length;t.textContent=tips[i]},6000);
}

const foot=$('footer');
if(foot&&!$('.contact',foot)){
  const p=el('div','contact','যোগাযোগ ও বিজ্ঞাপন: ');const m=el('a','','iqbalhosain401@gmail.com');m.href='mailto:iqbalhosain401@gmail.com';p.append(m);
  $('b',foot).after(p);
}

if(article){
  const url=location.origin+location.pathname;
  const share=$('.share',article);
  if(share){
    const b=el('button','','লিঙ্ক কপি');b.type='button';
    b.onclick=async()=>{try{await navigator.clipboard.writeText(url);b.textContent='কপি হয়েছে ✓'}catch(e){prompt('লিঙ্ক কপি করুন',url)}};
    const w=el('a','wa','হোয়াটসঅ্যাপ');w.href='https://wa.me/?text='+encodeURIComponent(document.title+' '+url);
    share.append(w,b);
  }
  fetch('index.html',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{
    const items=read(new DOMParser().parseFromString(t,'text/html'));ticker(items);
    const here=location.pathname.split('/').pop().replace(/\.html$/,'');
    const rest=items.filter(n=>n.url.replace(/\.html$/,'')!==here);
    if(rest.length)$('.content').append(list('আরও খবর',rest.slice(0,6)));
  }).catch(()=>{});
}

// view counts (abacus.jasoncameron.dev); the owner's own phone is not counted
(()=>{
  const API='https://abacus.jasoncameron.dev',NS='voi-iqbal-news';
  const key=u=>u.split('?')[0].split('/').pop().replace(/\.html$/,'');
  const get=(mode,k)=>fetch(`${API}/${mode}/${NS}/${k}`,{cache:'no-store'}).then(r=>r.status===404?{value:0}:r.ok?r.json():null).catch(()=>null);
  const label=n=>'👁 '+n.toLocaleString('bn-BD')+' বার পড়া হয়েছে';
  const show=(node,d)=>{if(d&&node)node.append(el('span','views',label(d.value)))};
  if(article){
    const k=key(location.pathname),mark='voi_seen_'+k;
    let mode='hit';
    try{if(localStorage.getItem('voi_token')||sessionStorage.getItem(mark))mode='get';else sessionStorage.setItem(mark,'1')}catch(e){}
    get(mode,k).then(d=>show($('.meta',article),d));
  }
  // first 12 only: the service limits how fast one reader may ask
  if(grid)[...grid.querySelectorAll('a.card')].slice(0,12).forEach(c=>get('get',key(c.getAttribute('href'))).then(d=>show(c,d)));
})();
})();
