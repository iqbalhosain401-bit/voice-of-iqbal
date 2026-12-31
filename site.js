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

const bar=el('form','tools');bar.action='./';
const inp=el('input');inp.type='search';inp.name='q';inp.value=q.get('q')||'';inp.placeholder='খবর খুঁজুন...';inp.setAttribute('aria-label','খবর খুঁজুন');
const go=el('button','','খুঁজুন');bar.append(inp,go);$('.top')?.after(bar);
if(grid)bar.onsubmit=e=>e.preventDefault();
const mast=$('.banner');
if(mast){
  // the header photo has its own file, so the banner button on the posting page cannot replace it
  mast.textContent='';mast.classList.add('photo');
  const brand=el('div','brand');const spin=el('span','spin'),cube=el('span','logo');spin.setAttribute('aria-label','VOI');['front','back','left','right'].forEach(f=>cube.append(el('i',f,f==='front'||f==='back'?'VOI':'')));spin.append(cube);
  brand.append(spin,el('span','name','Voice of Iqbal'),el('span','motto','সত্য ও ন্যায়ের পথে'));
  const me=el('img');me.src='header2.jpg';me.alt='ইকবাল হোসাইন';mast.append(brand,me);
}

// view counts (abacus.jasoncameron.dev); the owner's own phone is not counted
const API='https://abacus.jasoncameron.dev',NS='voi-iqbal-news',counts=new Map();
const key=u=>u.split('?')[0].split('/').pop().replace(/\.html$/,'');
const count=(k,mode='get')=>{if(!counts.has(k))counts.set(k,fetch(`${API}/${mode}/${NS}/${k}`,{cache:'no-store'}).then(r=>r.status===404?0:r.ok?r.json().then(d=>d.value):null).catch(()=>null));return counts.get(k)};
const label=n=>'👁 '+n.toLocaleString('bn-BD')+' বার পড়া হয়েছে';
const show=(node,n)=>{if(n!=null&&node)node.append(el('span','views',label(n)))};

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
function picture(n){const im=el('img');im.src=n.img;im.alt='';im.loading='lazy';im.onerror=()=>im.remove();return im}
function related(items){
  const box=el('section','more');const h=el('h3','section');h.append(el('span','','আরও সংবাদ পড়ুন'));box.append(h);
  items.forEach(n=>{const a=el('a','over');a.href=n.url;if(n.img)a.append(picture(n));a.append(el('h4','',n.title));box.append(a)});
  return box;
}
function tabs(items){
  const box=el('section','tabs'),head=el('div','heads'),body=el('div');box.append(head,body);
  const fill=rows=>{body.textContent='';rows.forEach(n=>{const a=el('a','row');a.href=n.url;if(n.img)a.append(picture(n));a.append(el('h4','',n.title));body.append(a)})};
  const names=[['সর্বশেষ',async()=>items.slice(0,8)],['জনপ্রিয়',async()=>{const pool=items.slice(0,12),c=await Promise.all(pool.map(n=>count(key(n.url))));return pool.map((n,i)=>[n,c[i]||0]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0])}]];
  let current;
  names.forEach(([name,rows],i)=>{const b=el('button','',name);b.type='button';b.onclick=async()=>{current=b;[...head.children].forEach(x=>x.classList.toggle('on',x===b));const r=await rows();if(current===b)fill(r)};head.append(b);if(!i)b.onclick()});
  return box;
}

if(grid){
  const items=read(document);ticker(items);
  items.forEach(n=>{if(n.cat){const t=$('time',n.node);t.textContent=n.cat+' • '+n.date}});
  const search=$('.tools input')||el('input');
  const head=$('#latest');
  if(cat)$('span',head).textContent=cat;
  const none=el('p','none','এখানে এখনো কোনো খবর নেই।');grid.after(none);
  const filter=()=>{const s=search.value.trim().toLowerCase();let count=0;
    items.forEach(n=>{const show=(!cat||n.cat===cat)&&(!s||n.node.textContent.toLowerCase().includes(s));n.node.hidden=!show;n.node.classList.toggle('lead',show&&!count);if(show)count++});
    none.hidden=count>0};
  grid.classList.add('js');search.oninput=filter;filter();
  if(items.length)$('.content').append(tabs(items));
}

const banner=$('.banner');
if(banner){
  // a new piece of advice every 3 seconds
  const tips=['সত্য বলুন, যদিও তা কঠিন হয়।', 'সবার উপরে মানুষ সত্য, তাহার উপরে নাই। — চণ্ডীদাস', 'যাচাই না করে কোনো খবর ছড়াবেন না।', 'মানুষের উপকার করুন, প্রতিদানের আশা ছাড়াই।', 'সততাই সবচেয়ে বড় সম্পদ।', 'জীবে প্রেম করে যেই জন, সেই জন সেবিছে ঈশ্বর। — স্বামী বিবেকানন্দ', 'কথা বলার আগে ভেবে নিন।', 'আজকের কাজ আজই শেষ করুন।', 'মতের অমিল হলেও মানুষকে সম্মান করুন।', 'সকলের তরে সকলে আমরা, প্রত্যেকে আমরা পরের তরে। — কামিনী রায়', 'মা-বাবার সেবা করুন।', 'রাগের সময় চুপ থাকুন।', 'সময়ের মূল্য দিন।', 'নিজেকে জানো। — সক্রেটিস', 'প্রতিশ্রুতি দিলে তা রক্ষা করুন।', 'অন্যের দোষ খোঁজার আগে নিজেকে দেখুন।', 'বিপদে ধৈর্য ধরুন।', 'যার চরিত্র উত্তম, সেই উত্তম। — হাদিস', 'হাসিমুখে কথা বলুন।', 'প্রতিবেশীর খোঁজ রাখুন।', 'পরিশ্রমকে ভয় পাবেন না।', 'ভুল হলে স্বীকার করুন।', 'ছোটদের স্নেহ করুন, বড়দের সম্মান করুন।', 'আমানত রক্ষা করুন।', 'প্রতিদিন নতুন কিছু শিখুন।', 'অহংকার থেকে দূরে থাকুন।', 'ক্ষমা করতে শিখুন।', 'গাছ লাগান, পরিবেশ বাঁচান।', 'চারপাশ পরিষ্কার রাখুন।', 'অপচয় করবেন না।', 'কৃতজ্ঞ থাকতে শিখুন।', 'অসহায় মানুষের পাশে দাঁড়ান।', 'ভালো বন্ধু বেছে নিন।', 'গুজবে কান দেবেন না।', 'ন্যায়ের পক্ষে থাকুন।', 'নিজের স্বাস্থ্যের যত্ন নিন।'];
  const box=el('div','tip'),t=el('p');box.append(el('span','','আজকের উপদেশ'),t);banner.append(box);
  let n=Math.floor(Math.random()*tips.length);
  const next=()=>{const [text,by]=tips[n++%tips.length].split(' — ');t.textContent=text;if(by)t.append(el('small','','— '+by));t.classList.remove('in');void t.offsetWidth;t.classList.add('in')};
  next();setInterval(next,3000);
}

const foot=$('footer');
if(foot&&!$('.contact',foot)){
  const fb=el('a','fb','ফেসবুকে আমাদের সাথে থাকুন');fb.href='https://www.facebook.com/share/1AMPvVW3Bx/';fb.target='_blank';fb.rel='noopener';
  const nav=el('nav','flinks');[['প্রচ্ছদ',''],...CATS.map(c=>[c,c])].forEach(([n,c])=>{const a=el('a','',n);a.href=c?'./?cat='+encodeURIComponent(c):'./';nav.append(a)});
  $('b',foot).after(el('div','who','পরিচালনায়: ইকবাল হোসাইন'),el('div','addr','ঠিকানা: নয়নপুর, সালদানদী, কসবা, ব্রাহ্মণবাড়িয়া'),fb,nav);
  const p=el('div','contact','যোগাযোগ ও বিজ্ঞাপন: ');const m=el('a','','iqbalhosain401@gmail.com');m.href='mailto:iqbalhosain401@gmail.com';p.append(m);
  nav.before(p);
}

if(article){
  const url=location.origin+location.pathname;
  const share=$('.share',article);
  if(share){
    const b=el('button','','লিঙ্ক কপি');b.type='button';
    b.onclick=async()=>{try{await navigator.clipboard.writeText(url);b.textContent='কপি হয়েছে ✓'}catch(e){prompt('লিঙ্ক কপি করুন',url)}};
    const w=el('a','wa','হোয়াটসঅ্যাপ');w.href='https://wa.me/?text='+encodeURIComponent(document.title+' '+url);
    const link=(c,n,h)=>{const a=el('a',c,n);a.href=h;return a};
    const x=link('x','X','https://twitter.com/intent/tweet?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(document.title));
    const tg=link('tg','টেলিগ্রাম','https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(document.title));
    share.querySelector('a[href="./"]')?.remove();
    share.append(w,x,tg,b);share.before(el('h3','sharehead','সংবাদটি শেয়ার করুন'));
  }
  // reading settings: text size and print
  const set=el('div','reading'),body=$('.body',article);
  let size=17;try{size=+localStorage.getItem('voi_size')||17}catch(e){}
  const apply=()=>{body.style.fontSize=size+'px';try{localStorage.setItem('voi_size',size)}catch(e){}};apply();
  [['অ−',()=>{size=Math.max(15,size-2);apply()}],['অ+',()=>{size=Math.min(27,size+2);apply()}],['🖨 প্রিন্ট',()=>print()]].forEach(([n,f])=>{const btn=el('button','',n);btn.type='button';btn.onclick=f;set.append(btn)});
  body.before(set);
  fetch('index.html',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{
    const items=read(new DOMParser().parseFromString(t,'text/html'));ticker(items);
    const here=location.pathname.split('/').pop().replace(/\.html$/,'');
    const rest=items.filter(n=>n.url.replace(/\.html$/,'')!==here);
    if(rest.length)$('.content').append(related(rest.slice(0,5)),tabs(rest));
  }).catch(()=>{});
}

if(article){
  const k=key(location.pathname),mark='voi_seen_'+k;
  let mode='hit';
  try{if(localStorage.getItem('voi_token')||sessionStorage.getItem(mark))mode='get';else sessionStorage.setItem(mark,'1')}catch(e){}
  count(k,mode).then(n=>show($('.meta',article),n));
}
// first 12 only: the service limits how fast one reader may ask
if(grid)[...grid.querySelectorAll('a.card')].slice(0,12).forEach(c=>count(key(c.getAttribute('href'))).then(n=>show(c,n)));
})();
