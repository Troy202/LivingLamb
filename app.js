const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORS=['#7a2b45','#8c4a2f','#a5762f','#3f4a80','#2f6a6d','#bd1029','#6d2a58','#4a6240','#b78a3a'];
let IDX={},ORDER=[],TOTAL=0;const cache={};
const DEFAULTS={ver:'BSB',voice:'grace',rate:.92,fs:1,web:1,paper:'vellum',red:1,nums:1,notes:1,last:null,marks:{},plans:[],read:{},note:{},opened:{},sleep:'',sync:{}};
let S=structuredClone(DEFAULTS);
try{S={...S,...JSON.parse(localStorage.getItem('living-lamb')||'{}')}}catch{}
S.rate={1:.92,.85:.82,1.15:1.05,1.3:1.2}[S.rate]??S.rate;
const keepLocal=()=>{try{localStorage.setItem('living-lamb',JSON.stringify(S))}catch{}};
const save=()=>{keepLocal();Cloud.queue()};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3800)};
// What the reader shows comes from loadBook, in the chosen version (VERSIONS in books.js).
// bsb() always stays the Berean Standard Bible. Text of a version whose ai is false must never reach an AI (Berea or the live voices).
const TEXT={get id(){return VERSIONS[S.ver]?S.ver:'BSB'},get ai(){return VERSIONS[this.id].ai},get n(){return VERSIONS[this.id].n}};
// Words the translators added are in [brackets] in the KJV files. They become two marker characters: slanted on the page, dropped everywhere else.
const mark=(k,v)=>typeof v==='string'?v.replace(/\[/g,'\ue000').replace(/\]/g,'\ue001'):v;
// Reads a JSON file once and keeps it.
const getJSON=(u,rev)=>cache[u]??=fetch(u).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>JSON.parse(t,rev)).catch(e=>{delete cache[u];throw e});
const book=(id,b)=>{const v=VERSIONS[id];return v.packs?getJSON(`data/${v.dir}${Math.floor(ORDER.indexOf(b)/7)}.json`).then(p=>p[b]):getJSON('data/'+v.dir+b+'.json',id==='KJV'?mark:undefined)};
const bare=t=>t.replace(/[\ue000\ue001]/g,''),slant=h=>h.replace(/\ue000/g,'<i>').replace(/\ue001/g,'</i>');
const bsb=b=>book('BSB',b),loadBook=b=>book(TEXT.id,b),bsbCh=async(b,c)=>(await bsb(b))[c-1];
const loadCh=async(b,c)=>(await loadBook(b))[c-1];
const nextCh=(b,c,d)=>{const i=ORDER.indexOf(b);c+=d;if(c<1)return i?[ORDER[i-1],IDX[ORDER[i-1]].words.length]:null;if(c>IDX[b].words.length)return ORDER[i+1]?[ORDER[i+1],1]:null;return[b,c]};
const chName=(b,c)=>(b==='PSA'?'Psalm':IDX[b].name)+' '+c,link=(b,c,v)=>`#read-${b.toLowerCase()}-${c}${v?'-'+v:''}`;
const fmt=(d,o)=>d.toLocaleDateString('en-US',o),num=n=>n.toLocaleString('en-US');
const today=()=>iso(new Date());

async function boot(){
 const raw=await(await fetch('data/index.json')).json();let w=0;
 for(const[id,name,vc,cw,red]of raw){const B=BOOKS.find(x=>x.id===id),tot=cw.reduce((a,x)=>a+x,0),starts=[];let s=w;for(const x of cw){starts.push(Math.floor(s/600)+1);s+=x}
  IDX[id]={...B,name,verses:vc,words:cw,red,tot,page:starts[0],pages:starts,from:w};ORDER.push(id);w+=tot}
 TOTAL=w;window.PAGES=Math.floor(w/600)+1;
 tidy();home();library();rail();applyOpts();Player.init();Ask.init();
 addEventListener('hashchange',()=>route());route(true);Cloud.init()}

function route(first){
 let h=location.hash.slice(1)||'home',[v,b,c,vs]=h.split('-');b=b?.toUpperCase();
 if(!['home','library','read','plans','today','admin'].includes(v))v='home';
 if(v==='read'&&!IDX[b]){[b,c]=S.last||['JHN',1]}
 const go=()=>{document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!=='v-'+v);
  document.querySelectorAll('#nav a').forEach(a=>a.dataset.r===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  route.now=v;$('footer').hidden=v==='read';document.title=v==='home'?'Living Lamb':({library:'Library',plans:'Plans',today:'Verse of the day',admin:'Admin'}[v]||chName(b,Math.min(+c||1,IDX[b].words.length)))+' | Living Lamb';
  if($('#dlg').open)$('#dlg').close();
  if(v==='plans')plans();if(v==='today')votd();if(v==='library')marks();if(v==='home')resume();if(v==='admin')admin();if(v!=='read'&&Ask.on)Ask.close();
  scrollTo(0,0);if(v==='read')return openCh(b,Math.min(Math.max(1,+c||1),IDX[b].words.length),+vs||0)};
 if(!first&&!calm&&document.startViewTransition&&route.now!==v)document.startViewTransition(()=>{go()});else go()}

/* Home */
function resume(){const a=$('#resume');if(S.last){a.href=link(...S.last);a.textContent='Continue in '+chName(...S.last)}}
function home(){
 resume();
 const txt=(s)=>`<h2>${s[0]}</h2><q class="${s[6]?'j':''}">${esc(s[5])}</q><a href="${link(s[2],s[3],s[4])}">Read ${chName(s[2],s[3])}</a>`;
 const pic=s=>`<img src="art/${s[1]}.webp" alt="Doré engraving: ${s[0]}">`;
 $('#codex').innerHTML=`<div class="base txt">${txt(STORY[0])}</div>`+STORY.map((s,i)=>`<div class="leaf" style="z-index:${20-i}"><div class="face pic">${pic(s)}</div>${STORY[i+1]?`<div class="face back txt">${txt(STORY[i+1])}</div>`:''}</div>`).join('');
 $('#cards').innerHTML=STORY.map((s,i)=>`<article class="card" style="--n:${i}">${pic(s)}<div class="cardt">${txt(s)}</div></article>`).join('');
 $('#mini').innerHTML=ORDER.map((b,i)=>`<i style="--w:${Math.sqrt(IDX[b].tot)|0};--h:${62+(i*37%34)}%;--c:${COLORS[IDX[b].s]}"></i>`).join('');
 const leaves=[...document.querySelectorAll('.leaf')],st=$('#story'),art=$('.heroart');let tick=0;
 const draw=()=>{tick=0;if(route.now!=='home'&&route.now)return;art.style.setProperty('--y',scrollY);
  const r=st.getBoundingClientRect();if(!r.height||r.bottom<-50||r.top>innerHeight*1.500)return;const p=Math.min(1,Math.max(0,(64-r.top)/(r.height-innerHeight+64)));$('#threadFill').style.transform=`scaleX(${p})`;
  const n=leaves.length-1,x=p*(n+.5);leaves.forEach((l,i)=>{if(i===n){l.style.transform='';return}let t=Math.min(1,Math.max(0,(x-i-.4)/.6));t=t*t*(3-2*t);l.style.transform=`rotateY(${-180*t}deg)`;l.style.zIndex=t>.5?30+i:20-i;l.style.pointerEvents=(i===Math.round(x-.1)||t>=.5)?'auto':'none'})};
 addEventListener('scroll',()=>tick||(tick=requestAnimationFrame(draw)),{passive:true});addEventListener('resize',draw);draw();
 const reds=[['MAT',11,28],['JHN',8,12],['JHN',14,6],['JHN',10,11],['MAT',5,9],['JHN',15,5],['MAT',7,7],['LUK',19,10],['MAT',19,26],['JHN',14,27]];let ri=-1;
 const next=async()=>{ri=(ri+1)%reds.length;const[b,c,v]=reds[ri];try{const t=verseRuns(await loadCh(b,c),v).filter(x=>x[0]==='j').map(x=>x[1].trim()).join(' ').replace(/^“|”$/g,'');const q=$('#redq');q.textContent='“'+t+'”';if(!calm)q.animate([{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'none'}],700);$('#redc').textContent=`Jesus, ${chName(b,c)}:${v}`;$('#redRead').href=link(b,c,v)}catch{$('#redq').textContent='This saying did not load.'}};
 $('#redNext').onclick=next;next()}
function verseRuns(ch,a,z=a){const o=[];let v=0;for(const bl of ch){const skip=/^(s1|s2|ms|qa|b|d|qr)$/.test(bl[0]);if(o.length)o.push(['t',' ']);for(const x of bl.slice(1)){if(typeof x==='number')v=x;else if(!skip&&v>=a&&v<=z){if(typeof x==='string')o.push(['t',bare(x)]);else if(x[0]==='j')o.push(['j',bare(x[1])])}}}return o}
const verseText=(ch,a,z)=>verseRuns(ch,a,z).map(x=>x[1]).join('').replace(/\s+/g,' ').trim();

/* Library */
function library(){
 const tot=ORDER.reduce((n,b)=>n+IDX[b].words.length,0);
 $('#libLead').textContent=`${ORDER.length} books, ${num(tot)} chapters, ${num(PAGES)} pages. The wider the spine, the longer the book.`;
 $('#shelves').innerHTML=SECTIONS.map((s,i)=>`${i===0?'<div class="test">Old Testament</div>':i===5?'<div class="test">New Testament</div>':''}<div class="shelf"><h2>${s[0]}</h2><p>${s[1]}</p><div class="row">${ORDER.filter(b=>IDX[b].s===i).map(b=>{const B=IDX[b];return`<button class="sp" data-b="${b}" style="--w:${Math.round(34+Math.sqrt(B.tot)*.36)}px;--h:${Math.max(168,B.name.length*11+66)}px;--c:${COLORS[i]}" aria-label="${B.name}, page ${B.page}"><span>${B.name}</span></button>`}).join('')}</div></div>`).join('');
 $('#shelves').onclick=e=>{const b=e.target.closest('.sp');if(b)bookInfo(b.dataset.b)};
 $('#refForm').onsubmit=e=>{e.preventDefault();const r=parseRef($('#refIn').value);if(r){location.hash=link(...r).slice(1);$('#refMsg').textContent=''}else $('#refMsg').textContent='No book by that name. Try something like Psalm 23 or Romans 8:28.'}}
function parseRef(q){const m=q.trim().toLowerCase().match(/^((?:[1-3]\s*)?[a-z][a-z ]*?)\.?\s*(\d+)?(?:\s*[:. ]\s*(\d+))?(?:\s*[-–]\s*\d+)?$/);if(!m)return;const n=m[1].replace(/\s/g,'');const alias={psalm:'PSA',ps:'PSA',songofsongs:'SNG',song:'SNG',jn:'JHN',mt:'MAT',mk:'MRK',lk:'LUK',rm:'ROM',phil:'PHP',jas:'JAS',revelations:'REV',jude:'JUD',judges:'JDG',phm:'PHM'};
 const b=alias[n]||ORDER.find(b=>b.toLowerCase()===n)||(n.length>1&&ORDER.find(b=>IDX[b].name.toLowerCase().replace(/\s/g,'').startsWith(n)));if(!b)return;const c=Math.min(Math.max(1,+m[2]||1),IDX[b].words.length);return[b,c,m[3]?Math.min(+m[3],IDX[b].verses[c-1]):0]}
function dialog(html){const d=$('#dlg');d.innerHTML='<button class="icon dlx" aria-label="Close">✕</button><div class="dl">'+html+'</div>';d.querySelector('.dlx').onclick=()=>d.close();d.onclick=e=>{if(e.target===d||e.target.closest('a'))d.close()};if(!d.open)d.showModal();return d}
function chGrid(b){return`<div class="chs">${IDX[b].words.map((_,i)=>`<a href="${link(b,i+1)}" class="${IDX[b].red[i]?'r':''} ${S.read[b+'-'+(i+1)]?'done':''}" aria-label="${chName(b,i+1)}">${i+1}</a>`).join('')}</div>`}
function bookInfo(b){const B=IDX[b],i=ORDER.indexOf(b),m=Math.round(B.tot/WPM);
 dialog(`<h2>${B.name}</h2><p>${B.line}</p><div class="binfo"><div><b>${num(B.page)} to ${num(B.pages.at(-1))}</b>pages, of ${num(PAGES)}</div><div><b>Book ${i+1}</b>of 66, in ${SECTIONS[B.s][0]}</div><div><b>${esc(B.by)}</b>traditional author</div><div><b>${B.when}</b>written, roughly</div><div><b>${m<60?m+' min':Math.floor(m/60)+' hr '+m%60+' min'}</b>to read it all</div></div><p>${B.red.some(x=>x)?'Chapters in red contain words of Jesus. ':''}Gold means you have finished it.</p>${chGrid(b)}`)}
function picker(){const[b]=S.last||['JHN'];const d=dialog(`<h2>Choose a chapter</h2><p><select id="pkB" aria-label="Book">${ORDER.map(x=>`<option value="${x}" ${x===b?'selected':''}>${IDX[x].name}</option>`).join('')}</select></p><div id="pkC">${chGrid(b)}</div>`);$('#pkB').style.cssText='background:#fff';$('#pkB').onchange=e=>$('#pkC').innerHTML=chGrid(e.target.value)}
function marks(){const k=Object.entries(S.marks).sort((a,b)=>b[1].at-a[1].at);$('#marks').innerHTML='<h2>Your marked verses</h2>'+(k.length?'<div class="mk">'+k.map(([r,m])=>{const[b,c,v]=r.split('-');return`<a href="${link(b,c,v)}"><b>${chName(b,c)}:${esc(v)}</b>${esc(m.t)}</a>`}).join('')+'</div>':'<p>Tap any verse while reading to highlight it, bookmark it or copy it. It will be kept here.</p>')}

/* Search */
let sTok=0;
$('#openSearch').onclick=()=>{dialog(`<h2>Search the ${TEXT.n}</h2><form class="sbox"><input id="sq" autocomplete="off" placeholder="A word, a phrase or a reference" aria-label="Search"><button class="btn wine">Search</button></form><p class="msg" id="sm" role="status"></p><div class="hits" id="sh"></div>`);$('#sq').focus();$('#dlg form').onsubmit=e=>{e.preventDefault();find($('#sq').value)}};
async function find(q){q=q.trim();const r=/\d/.test(q)&&parseRef(q);if(r){location.hash=link(...r).slice(1);return}if(q.length<3){$('#sm').textContent='Type at least three letters.';return}
 const my=++sTok,re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['’]").replace(/\s+/g,'\\s+'),'i');let n=0;$('#sh').innerHTML='';
 for(let i=0;i<ORDER.length;i++){const b=ORDER[i];let bk;try{bk=await loadBook(b)}catch{$('#sm').textContent='Some books did not load. Search again.';return}if(my!==sTok||!$('#sh'))return;let h='';
  for(let ci=0;ci<bk.length;ci++){const by={};let v=0;for(const bl of bk[ci]){if(/^(s1|s2|ms|qa|b|d|qr)$/.test(bl[0])){for(const x of bl)if(typeof x==='number')v=x;continue}if(v)by[v]=(by[v]||'')+' ';for(const x of bl.slice(1)){if(typeof x==='number')v=x;else if(typeof x==='string'||x[0]==='j')by[v]=(by[v]||'')+bare(typeof x==='string'?x:x[1])}}
   for(const k in by){const t=by[k].replace(/\s+/g,' ').trim(),m=re.exec(t);if(m){n++;if(n<=150)h+=`<a href="${link(b,ci+1,k)}"><b>${chName(b,ci+1)}:${k}</b>${esc(t.slice(0,m.index))}<mark>${esc(m[0])}</mark>${esc(t.slice(m.index+m[0].length))}</a>`}}}
  if(h)$('#sh').insertAdjacentHTML('beforeend',h);$('#sm').textContent=i<65?`Searching ${IDX[b].name}. ${num(n)} found so far.`:n?`${num(n)} verse${n===1?'':'s'} found${n>150?', showing the first 150':''}.`:'Nothing found. Try fewer words, or a different form of the word.'}}

/* Reader */
function rail(){$('#rail').innerHTML=ORDER.map(b=>`<i data-b="${b}" style="--w:${IDX[b].tot};--c:${COLORS[IDX[b].s]}"></i>`).join('')}
const vkey=(b,c,v)=>b+'-'+c+'-'+v;
function chapter(b,c,ch){
 let v=0,h='',cap=false;const P=PLATES[b+'-'+c];
 for(const bl of ch){const s=bl[0];if(s==='b'){h+='<div class="gap"></div>';continue}
  let i='',open=false;const close=()=>{if(open)i+='</span>';open=false},start=()=>{if(!open&&v){const m=S.marks[vkey(b,c,v)];i+=`<span class="vs ${m?(m.h?'h'+m.h:'bm'):''}" data-v="${v}">`;open=true}};
  const head=/^(s1|s2|ms|qa|qr)$/.test(s);
  for(const x of bl.slice(1)){
   if(typeof x==='number'){close();v=x;start();if(!(v===1&&!cap&&s!=='d'))i+=`<sup>${v}</sup>`;continue}
   if(!head)start();
   if(x[0]==='n'&&Array.isArray(x)){i+=`<button class="nt" data-n="${esc(x[1])}" aria-label="Footnote">✦</button>`;continue}
   const j=Array.isArray(x)&&x[0]==='j';let t=j?x[1]:x;
   if(!cap&&s!=='p'&&!head&&s!=='d'&&t.trim())cap=true;
   if(!cap&&s==='p'&&t.trim()){const m=t.trimStart().replace(/^\ue000([^\ue001]*)\ue001/,'$1').match(/^([“‘"]*)(\S)([\s\S]*)$/);cap=true;i+=`<span class="${j?'j':''}"><span class="cap ${j?'cj':''}">${esc(m[2])}</span>${slant(esc(m[3]))}</span>`;continue}
   i+=j?`<span class="j">${slant(esc(t))}</span>`:slant(esc(t))}
  close();
  h+=s==='s1'?`<h3>${i}</h3>`:s==='s2'?`<h4>${i}</h4>`:`<p class="${s}">${i}</p>`}
 const el=document.createElement('article');el.className='ch';el.dataset.b=b;el.dataset.c=c;
 const min=Math.max(1,Math.round(IDX[b].words[c-1]/WPM));
 el.innerHTML=`<header><h2>${chName(b,c)}</h2><p>Page ${num(IDX[b].pages[c-1])} of ${num(PAGES)}, about ${min} min</p></header>${P?`<figure class="plate"><img src="art/${P[0]}.webp" alt="Engraving: ${esc(P[1])}" loading="lazy"><figcaption>${esc(P[1])}, engraving by Gustave Doré</figcaption></figure>`:''}${h}<div class="donebar"></div>`;
 doneBar(el);return el}
function doneBar(el){const{b,c}=el.dataset,k=b+'-'+c,d=S.read[k],p=S.plans.find(p=>p.days.some((x,i)=>!p.done[i]&&x.includes(k)));
 el.querySelector('.donebar').innerHTML=`<button class="btn small wine" data-done="${k}">${d?'Finished. Undo':'Mark as finished'}</button><span>${d?'Well done.':p?'Part of your plan: '+esc(p.t):'End of '+chName(b,+c)}</span>`}
let bottom=null,busy=false,rTok=0;
async function openCh(b,c,v){const my=++rTok;const T=$('#text');T.innerHTML='';bottom=null;busy=true;setPos(b,c);
 try{const ch=await loadCh(b,c);if(my!==rTok)return;T.append(chapter(b,c,ch));bottom=[b,c]}catch{if(my!==rTok)return;T.innerHTML='<p style="padding:60px 0">This chapter did not load. Check your connection and open it again.</p>';$('#more').hidden=true;busy=false;return}
 busy=false;const p=nextCh(b,c,-1);$('#prevCh').hidden=!p;if(p){$('#prevCh').textContent='Previous: '+chName(...p);$('#prevCh').onclick=()=>location.hash=link(...p).slice(1)}
 $('#more').hidden=!nextCh(b,c,1);
 if(v){const e=T.querySelector(`[data-v="${v}"]`);if(e){e.scrollIntoView({block:'center'});flash(b,c,v,1)}}}
function setPos(b,c){S.last=[b,c];save();if(Ask.on&&!Ask.ctl&&!Ask.vs.size&&(Ask.b!==b||Ask.c!==c)){Ask.b=b;Ask.c=c;Ask.head();if(Ask.tab==='dig')Ask.dig()}$('#pick').textContent=chName(b,c);$('#where').textContent=`Page ${num(IDX[b].pages[c-1])} of ${num(PAGES)}, ${Math.round((IDX[b].from+IDX[b].words.slice(0,c-1).reduce((a,x)=>a+x,0))/TOTAL*100)}% through the Bible`;document.querySelectorAll('#rail i').forEach(i=>i.classList.toggle('on',i.dataset.b===b));$('#rail').setAttribute('aria-label',IDX[b].name+' in the whole Bible')}
async function extend(){if(busy||!bottom||route.now!=='read')return;const n=nextCh(...bottom,1);if(!n){$('#more').hidden=true;return}busy=true;const my=rTok;
 try{const ch=await loadCh(...n);if(my===rTok){$('#text').append(chapter(...n,ch));bottom=n;$('#more').hidden=!nextCh(...n,1)}}catch{$('#more').textContent='The next chapter did not load. Scroll again to retry.'}busy=false}
addEventListener('scroll',()=>{if(route.now!=='read'||!bottom)return;if(scrollY+innerHeight>document.documentElement.scrollHeight-900)extend();
 for(const e of document.querySelectorAll('.ch')){const r=e.getBoundingClientRect();if(r.top<=200&&r.bottom>200){const b=e.dataset.b,c=+e.dataset.c;if(S.last?.[0]!==b||S.last[1]!==c){setPos(b,c);try{history.replaceState(null,'',link(b,c))}catch{}}break}}},{passive:true});
function flash(b,c,v,once){document.querySelectorAll('.vs.now').forEach(x=>x.classList.remove('now'));if(!v)return;const el=document.querySelector(`.ch[data-b="${b}"][data-c="${c}"]`);if(!el)return;const s=el.querySelectorAll(`[data-v="${v}"]`);s.forEach(x=>x.classList.add('now'));if(once)setTimeout(()=>s.forEach(x=>x.classList.remove('now')),2600);return s[0]}
let lastV='';Player.verse=(b,c,v)=>{const k=b+c+'-'+v;if(k===lastV)return;lastV=k;const e=flash(b,c,v);if(e&&route.now==='read'){const r=e.getBoundingClientRect();if(r.top<130||r.bottom>innerHeight-190)e.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}};
Player.onnext=(b,c)=>{if(route.now==='read'&&!document.querySelector(`.ch[data-b="${b}"][data-c="${c}"]`))location.hash=link(b,c).slice(1)};
Player.say=toast;
$('#text').onclick=e=>{const n=e.target.closest('.nt');if(n){dialog(`<h2>Footnote</h2><p style="font-family:var(--serif);font-size:19px">${esc(n.dataset.n)}</p>`);return}
 const d=e.target.closest('[data-done]');if(d){finish(d.dataset.done,!S.read[d.dataset.done]);return}
 const v=e.target.closest('.vs');if(!v||String(getSelection()))return;const a=v.closest('.ch'),b=a.dataset.b,c=+a.dataset.c,n0=+v.dataset.v;if(Ask.on)Ask.pick(b,c,n0);else verseMenu(b,c,n0)};
async function verseMenu(b,c,v){const t=verseText(await loadCh(b,c),v),k=vkey(b,c,v),m=S.marks[k];
 dialog(`<h2>${chName(b,c)}:${v}</h2><p style="font:20px/1.500 var(--serif)">${esc(t)}</p><div class="btns" id="vm"><button class="btn wine askbtn" data-a="ask">Ask Berea about this</button><button class="btn wine" data-a="listen">Listen from here</button><button class="btn wine" data-a="copy">Copy</button></div><div class="btns"><button class="btn" style="background:#f3d27a" data-a="1">Gold</button><button class="btn" style="background:#e3a6c0" data-a="2">Rose</button><button class="btn" style="background:#bcd8a2" data-a="3">Olive</button><button class="btn dark" data-a="bm">Bookmark</button>${m?'<button class="btn dark" data-a="x">Remove mark</button>':''}</div>`);
 $('#dlg').querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{const a=x.dataset.a;$('#dlg').close();if(a==='ask'){Ask.vs.clear();Ask.tab='ask';return Ask.open(b,c,v)}if(a==='listen')return Player.play(b,c,v);if(a==='copy')return copy(`${t} (${chName(b,c)}:${v}, ${TEXT.id})`);if(a==='x')delete S.marks[k];else S.marks[k]={t,at:Date.now(),h:+a||0};save();
  document.querySelectorAll(`.ch[data-b="${b}"][data-c="${c}"] [data-v="${v}"]`).forEach(s=>s.className='vs '+(a==='x'?'':+a?'h'+a:'bm'));toast(a==='x'?'Mark removed':'Saved in your library')})}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('Copying is blocked here. Select the text instead.')}}
function finish(k,on){if(on)S.read[k]=today();else delete S.read[k];
 for(const p of S.plans)p.days.forEach((d,i)=>{if(!d.includes(k))return;const all=d.every(x=>S.read[x]&&S.read[x]>=p.start);if(on&&all&&!p.done[i]&&i===p.days.findIndex((_,n)=>!p.done[n])){p.done[i]=today();toast('That finishes a reading in '+p.t)}else if(!on)delete p.done[i]});
 save();document.querySelectorAll('.ch').forEach(doneBar)}
// Choosing a version. The reader keeps its place.
function versions(){const[b,c]=S.last||['JHN',3],q=encodeURIComponent(chName(b,c));
 dialog(`<h2>Choose a version</h2><p>Here is John 3:16 in each, so you can hear the difference.</p><div class="vjump">${[...VGROUPS,'Not on the shelf yet'].map((g,i)=>`<button class="chip" data-jump="${i}">${g}</button>`).join('')}</div>${VGROUPS.map((g,i)=>`<h3 id="vg${i}" tabindex="-1">${g}</h3><div class="vers">${Object.entries(VERSIONS).filter(([,v])=>v.g===i).map(([k,v])=>`<button data-ver="${k}" aria-pressed="${k===TEXT.id}"><b>${k}</b><span><strong>${v.n}</strong><small>${v.y}</small></span><em class="j">${v.s}</em><span class="vd">${v.d}</span></button>`).join('')}</div>`).join('')}<h3 id="vg${VGROUPS.length}" tabindex="-1">Not on the shelf yet</h3>${WANTED.map(([k,n,w])=>`<p class="want"><b>${n} (${k})</b><br>${w} <a href="https://www.biblegateway.com/passage/?search=${q}&version=${k}" target="_blank" rel="noopener noreferrer">Read ${chName(b,c)} in the ${k} at Bible Gateway</a></p>`).join('')}`);
 $('#dlg').querySelectorAll('[data-jump]').forEach(x=>x.onclick=()=>{const h=$('#vg'+x.dataset.jump);h.scrollIntoView({behavior:calm?'auto':'smooth'});h.focus({preventScroll:true})});
 $('#dlg').querySelectorAll('[data-ver]').forEach(x=>x.onclick=()=>{$('#dlg').close();if(x.dataset.ver!==TEXT.id){S.ver=x.dataset.ver;save();showVer();toast(TEXT.n)}})}
function showVer(){if(Player.on||Player.mode)Player.stop();applyOpts();if(route.now==='today')votd(vd||today());if(route.now!=='read'||!S.last)return;
 const at=[...document.querySelectorAll('.vs')].find(e=>e.getBoundingClientRect().bottom>180),top=at&&scrollY>260,a=at?.closest('.ch');
 if(a)openCh(a.dataset.b,+a.dataset.c,top?+at.dataset.v:0).then(()=>{if(Ask.on)Ask.paint()});else openCh(...S.last)}
$('#ver').onclick=versions;$('#pick').onclick=picker;$('#rail').onclick=()=>location.hash='library';
$('#listen').onclick=()=>{const[b,c]=S.last;Player.on&&Player.b===b&&Player.c===c?Player.toggle():Player.play(b,c)};
function applyOpts(){$('#ver').textContent=TEXT.id;$('#ver').setAttribute('aria-label','Bible version: '+TEXT.n);const p=$('#page');p.dataset.paper=S.paper;p.style.setProperty('--fs',S.fs);p.classList.toggle('nored',!S.red);p.classList.toggle('nonum',!S.nums);p.classList.toggle('nonote',!S.notes);
 const c=(k,v,l)=>`<button class="chip" data-k="${k}" data-v="${v}" aria-pressed="${String(S[k])===String(v)}">${l}</button>`,t=(k,l)=>`<button class="chip" data-t="${k}" aria-pressed="${!!S[k]}">${l}</button>`;
 $('#optbox').innerHTML=`<fieldset><legend>Text</legend>${c('fs',.88,'Small')}${c('fs',1,'Medium')}${c('fs',1.180,'Large')}${c('fs',1.420,'Largest')}</fieldset><fieldset><legend>Page</legend>${c('paper','vellum','Vellum')}${c('paper','white','White')}${c('paper','codex','Purple codex')}</fieldset><fieldset><legend>Show</legend>${t('red','Words of Jesus in red')}${t('nums','Verse numbers')}${t('notes','Footnotes')}</fieldset><fieldset><legend>Narrator</legend><button class="chip" data-voices>${VOICES[S.voice].n}, change</button></fieldset>`}
$('#optbox').onclick=e=>{const x=e.target.closest('.chip');if(!x)return;if('voices'in x.dataset)return voices();if(x.dataset.t)S[x.dataset.t]=S[x.dataset.t]?0:1;else S[x.dataset.k]=x.dataset.k==='fs'?+x.dataset.v:x.dataset.v;save();applyOpts()};
$('#opts').onclick=()=>{const o=$('#optbox');o.hidden=!o.hidden;$('#opts').setAttribute('aria-expanded',!o.hidden);if(!o.hidden)scrollTo({top:0})};

/* Player bar */
Player.ui=()=>{const p=$('#player');p.hidden=!Player.on;document.body.classList.toggle('playing',Player.on);if(!Player.on)return;$('#pName').textContent=chName(Player.b,Player.c);const v=VOICES[Player.voice];
 $('#pVoice').textContent=Player.mode==='live'?(Player.live==='loading'?'Starting the live voice':'Live voice '+v.n+(VOICES[S.voice].rec?`. ${VOICES[S.voice].n} has not recorded this one`:'')):'Read by '+v.n;
 $('#pIcon').setAttribute('href',Player.playing?'#i-pause':'#i-play');$('#pPlay').setAttribute('aria-label',Player.playing?'Pause':'Play');
 const s=$('#pSeek');if(document.activeElement!==s||!s.matches(':active'))s.value=Player.mode==='rec'?(Player.el.duration?Player.el.currentTime/Player.el.duration*1000:0):(Player.at||0)/IDX[Player.b].verses[Player.c-1]*1000};
$('#pPlay').onclick=()=>Player.toggle();$('#pClose').onclick=()=>Player.stop();
for(const[id,d]of[['#pPrev',-1],['#pNext',1]])$(id).onclick=()=>{const n=nextCh(Player.b,Player.c,d);if(n){Player.onnext(...n);Player.play(...n)}};
$('#pSeek').onchange=e=>{const f=e.target.value/1000;if(Player.mode==='rec')Player.el.currentTime=f*(Player.el.duration||0);else Player.play(Player.b,Player.c,Math.max(1,Math.round(f*IDX[Player.b].verses[Player.c-1])))};
$('#pVoices').onclick=voices;
const SAMPLE=2; // daily verse used to try a narrator
function voices(){const n=Object.keys(Player.rec.grace).length;const vb=k=>`<button data-vo="${k}" aria-pressed="${S.voice===k}"><b>${VOICES[k].n}</b>${VOICES[k].d}</button>`;
 dialog(`<h2>Choose a voice</h2><h3>Recorded narrators</h3><p>Recorded for ${n} chapters so far and every verse of the day. Each verse lights up as it is read. Tap one to hear it.</p><div class="vo">${RECS.map(vb).join('')}</div><h3>Live voices</h3><p>These read any chapter in the Bible while you are in Claude.</p><div class="vo">${['airy','buttery','glassy','rounded'].map(vb).join('')}</div><h3>Pace</h3><p>Turn the dial.</p><div id="vDial" class="dbox"></div><h3>Stop playing</h3><select id="sl" style="background:#fff" aria-label="Sleep timer"><option value="">Keep going to the next chapter</option><option value="chapter">At the end of this chapter</option><option value="15">After about 15 minutes</option><option value="30">After about 30 minutes</option></select>`);
 $('#sl').value=S.sleep;$('#sl').onchange=e=>{S.sleep=e.target.value;save();Player.sleepAt=+S.sleep?Date.now()+S.sleep*6e4:0};
 $('#dlg').querySelectorAll('[data-vo]').forEach(x=>x.onclick=()=>{S.voice=x.dataset.vo;save();applyOpts();voices();if(Player.on)Player.play(Player.b,Player.c,Player.at||0);else if(VOICES[S.voice].rec)Player.clip(S.voice,SAMPLE);else if(Player.mode)Player.stop()});
 makeDial($('#vDial'))}
if(+S.sleep)S.sleep='';

/* Plans */
let Q=null,A={};
const range=d=>{const o=[];for(const k of d){const[b,c]=k.split('-'),l=o.at(-1);if(l&&l.b===b&&l.z===c-1)l.z=+c;else o.push({b,a:+c,z:+c})}return o};
const rlinks=d=>range(d).map(r=>`<a href="${link(r.b,r.a)}">${chName(r.b,r.a)}${r.z>r.a?' to '+r.z:''}</a>`).join('');
function plans(){const el=$('#plans');if(Q===null&&S.plans.length)return myPlans(el);if(Q===null)Q=0;Q<QUIZ.length?quiz(el):results(el)}
function quiz(el){const q=QUIZ[Q];
 el.innerHTML=`<div class="qz"><div class="qprog" role="img" aria-label="Question ${Q+1} of ${QUIZ.length}">${QUIZ.map((_,i)=>`<i class="${i<=Q?'on':''}"></i>`).join('')}</div><div class="qstep"><h1>${q.q}</h1><p class="lead">${q.h}</p><div class="ans">${q.o.map((o,i)=>`<button data-i="${i}" aria-pressed="${A[q.k]===o[0]}"><b>${o[1]}</b>${o[2]}</button>`).join('')}</div>${q.k==='where'?`<p><label for="bk">For one book, choose it here: </label><select id="bk">${ORDER.map(b=>`<option value="${b}" ${b===(A.book||'ROM')?'selected':''}>${IDX[b].name}</option>`).join('')}</select></p>`:''}</div><p class="btns">${Q?'<button class="btn line" id="qb">Back</button>':''}${S.plans.length?'<button class="btn line" id="qm">My plans</button>':''}</p></div>`;
 el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{A[q.k]=q.o[b.dataset.i][0];if(q.k==='where')A.book=$('#bk').value;Q++;plans();scrollTo(0,0)});
 if($('#bk'))$('#bk').onchange=e=>{A.book=e.target.value;A.where='book';Q++;plans()};
 if(Q)$('#qb').onclick=()=>{Q--;plans()};if($('#qm'))$('#qm').onclick=()=>{Q=null;plans()}}
function results(el){
 const L=recommend(A);
 el.innerHTML=`<div class="qz"><h1>Plans made for you</h1><p class="lead">Built from your answers. Change the time or the days and every plan recalculates.</p><div class="tune"><label for="tm">Minutes <select id="tm">${QUIZ[3].o.map(o=>`<option value="${o[0]}" ${o[0]===A.mins?'selected':''}>${o[1]}</option>`).join('')}</select></label><label for="td">Days a week <select id="td">${QUIZ[4].o.map(o=>`<option value="${o[0]}" ${o[0]===A.dpw?'selected':''}>${o[1]}</option>`).join('')}</select></label></div>${L.map((p,i)=>card(p,i)).join('')}<p class="btns"><button class="btn line" id="again">Start the questions over</button>${S.plans.length?'<button class="btn line" id="qm">My plans</button>':''}</p></div>`;
 $('#tm').onchange=e=>{A.mins=+e.target.value;results(el)};$('#td').onchange=e=>{A.dpw=+e.target.value;results(el)};
 $('#again').onclick=()=>{Q=0;A={};plans()};if($('#qm'))$('#qm').onclick=()=>{Q=null;plans()};
 el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=PLANS.find(x=>x.id===b.dataset.p);S.plans.unshift({id:p.id+Date.now(),t:title(p),days:schedule(p,A),dpw:A.dpw,how:A.how,start:today(),anchor:[0,today()],done:{}});save();Q=null;plans();scrollTo(0,0);toast('Your plan is ready')})}
const title=p=>p.id==='book'?'Deep in '+IDX[A.book||'ROM'].name:p.t;
const mins=d=>Math.max(1,Math.round(d.reduce((n,k)=>n+words(k),0)/WPM));
function card(p,i){const d=schedule(p,A),due=dueDates(d.length,A.dpw,today()),avg=Math.max(1,Math.round(d.reduce((n,x)=>n+x.reduce((m,k)=>m+words(k),0),0)/WPM/d.length)),w=why(p,A);
 return`<article class="pl ${i?'':'first'}">${i?'':'<p><b>Best match</b></p>'}<h2>${title(p)}</h2><p>${p.id==='book'?IDX[A.book||'ROM'].line:p.d}</p><div class="facts"><div><b>${num(d.length)}</b>reading days</div><div><b>${avg} min</b>on a typical day</div><div><b>${fmt(day(due.at(-1)),{month:'short',day:'numeric',year:'numeric'})}</b>finish date</div></div>${w.length?'<ul>'+w.map(x=>`<li>${x}</li>`).join('')+'</ul>':''}<div class="days">${d.slice(0,3).map((x,n)=>`<div class="dy"><span>${fmt(day(due[n]),{weekday:'short',month:'short',day:'numeric'})}</span><div>${rlinks(x)}</div><span>${mins(x)} min</span></div>`).join('')}</div><button class="btn wine" data-p="${p.id}">Start this plan</button></article>`}
function dues(p){const from=dueDates(p.days.length-p.anchor[0],p.dpw,p.anchor[1]);return p.days.map((_,i)=>i<p.anchor[0]?'':from[i-p.anchor[0]])}
function myPlans(el){const t=today();
 el.innerHTML=`<div class="qz"><h1>My plans</h1>${S.plans.map((p,pi)=>{const due=dues(p),n=Object.keys(p.done).length,next=p.days.findIndex((_,i)=>!p.done[i]),late=next<0?0:due.filter((d,i)=>d&&d<t&&!p.done[i]).length,from=Math.max(0,next-1),show=p.days.slice(from,from+(p.open?60:6));
  return`<article class="pl ${pi?'':'first'}"><h2>${esc(p.t)}</h2><div class="bar" role="img" aria-label="${n} of ${p.days.length} readings done"><i style="width:${n/p.days.length*100}%"></i></div>${next<0?'<p><b>Finished.</b> Every reading is done.</p>':`<p>${n} of ${num(p.days.length)} readings done. On this pace you finish ${fmt(day(due.at(-1)),{month:'long',day:'numeric',year:'numeric'})}.</p>${late?`<p><b>${late===1?'One reading is':late+' readings are'} waiting.</b> No need to rush. <button class="btn small wine" data-move="${pi}">Pick up from today</button></p>`:''}<p class="btns"><a class="btn wine" href="${link(...p.days[next][0].split('-'))}">Read ${chName(...p.days[next][0].split('-'))}</a><button class="btn line" data-hear="${pi}">Listen</button></p>`}<div class="days">${show.map((d,k)=>{const i=from+k;return`<div class="dy ${i===next?'today':''}"><input type="checkbox" id="d${pi}-${i}" data-pi="${pi}" data-di="${i}" ${p.done[i]?'checked':''} aria-label="Done"><span>${due[i]?fmt(day(due[i]),{weekday:'short',month:'short',day:'numeric'}):'Done'}</span><div>${rlinks(d)}</div><span>${mins(d)} min</span></div>`}).join('')}</div><p class="btns">${p.days.length-from>6?`<button class="btn small line" data-open="${pi}">${p.open?'Show fewer days':'Show more days'}</button>`:''}<button class="btn small line" data-del="${pi}">${p.ask?'Tap again to remove it':'Remove plan'}</button></p></article>`}).join('')}<p class="btns"><button class="btn" id="newp">Add another plan</button></p></div>`;
 $('#newp').onclick=()=>{Q=0;A={};plans();scrollTo(0,0)};const re=()=>{save();myPlans(el)};
 el.querySelectorAll('[data-di]').forEach(x=>x.onchange=()=>{const p=S.plans[x.dataset.pi],i=x.dataset.di;if(x.checked){p.done[i]=t;p.days[i].forEach(k=>S.read[k]=t)}else{delete p.done[i];p.days[i].forEach(k=>delete S.read[k])}re()});
 el.querySelectorAll('[data-move]').forEach(x=>x.onclick=()=>{const p=S.plans[x.dataset.move];p.anchor=[p.days.findIndex((_,i)=>!p.done[i]),t];re();toast('Every date moved. You are right on time.')});
 el.querySelectorAll('[data-open]').forEach(x=>x.onclick=()=>{const p=S.plans[x.dataset.open];p.open=!p.open;re()});
 el.querySelectorAll('[data-hear]').forEach(x=>x.onclick=()=>{const p=S.plans[x.dataset.hear],d=p.days.find((_,i)=>!p.done[i]),[b,c]=d[0].split('-');location.hash=link(b,c).slice(1);Player.play(b,+c)});
 el.querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{const p=S.plans[x.dataset.del];if(p.ask)S.plans.splice(x.dataset.del,1);else p.ask=1;save();plans()})}

/* Verse of the day */
let V=null,vd=null;const TART=['093','063','011','091','057','092','068','019','078','083'];
const verses=async()=>V??=await(await fetch('data/votd.json')).json();
let vTok=0;
async function votd(d=today()){const my=++vTok;
 try{await verses()}catch{$('#todayDate').textContent='The verse did not load. Open this page again.';return}
 vd=d;const n=Math.round((day(d)-new Date(2026,0,1))/864e5),pin=Site.pin?.d===d&&V[Site.pin.i]?Site.pin.i:-1,i=pin>=0?pin:((n%V.length)+V.length)%V.length,[b,c,a,z,own]=V[i],ref=`${chName(b,c)}:${a}${z>a?'-'+z:''}`,view=$('#v-today'),isT=d===today();let runs=own,vid='BSB';
 if(TEXT.id!=='BSB')try{const r=verseRuns(await loadCh(b,c),a,z);if(r.some(x=>x[1].trim())){runs=r;vid=TEXT.id}}catch{}
 if(my!==vTok)return;
 view.classList.remove('lit');$('#todayTitle').textContent=isT?'Verse of the day':'An earlier verse';$('#todayDate').textContent=fmt(day(d),{weekday:'long',month:'long',day:'numeric'});
 $('#todayArt').style.backgroundImage=`url(art/${TART[((n%10)+10)%10]}.webp)`;
 let w=0;$('#todayVerse').innerHTML=runs.map(([k,t])=>t.split(/(\s+)/).map(x=>x.trim()?`<span class="${k==='j'?'j':''}" style="--i:${w++}">${esc(x)}</span>`:x).join('')).join('');
 $('#todayRef').textContent=ref+', '+vid;$('#tRead').href=link(b,c,a);const text=runs.map(r=>r[1]).join('').replace(/\s+/g,' ').trim();
 $('#tCopy').onclick=()=>copy(`${text} (${ref}, ${vid})`);
 const tv=()=>VOICES[S.voice].rec?S.voice:'grace';if(vid==='BSB')Player.prep(tv(),i);$('#tListen').onclick=()=>vid==='BSB'?Player.clip(tv(),i):VERSIONS[vid].ai?Player.aloud(text+'\n'+ref+'.'):toast('No recording in this version yet.');
 $('#note').value=S.note[d]||'';$('#note').oninput=e=>{S.note[d]=e.target.value;save()};$('label[for=note]').textContent=isT?'Your note for today':'Your note for this day';
 const open=S.opened[d]||!isT;$('#after').hidden=!open;if(open){view.classList.add('lit')}
 $('#seal').onclick=()=>{S.opened[d]=1;save();view.classList.add('lit');burst();setTimeout(()=>$('#after').hidden=false,calm?0:1500);const w=$('#week button');w.lastChild.textContent=chName(b,c)+':'+a};
 $('#week').innerHTML=Array.from({length:7},(_,k)=>{const x=new Date();x.setDate(x.getDate()-k);const s=iso(x),m=Math.round((day(s)-new Date(2026,0,1))/864e5),e=V[((m%V.length)+V.length)%V.length];return`<button data-d="${s}" aria-pressed="${s===d}"><b>${k?fmt(x,{weekday:'long'}):'Today'}</b>${k||S.opened[s]?chName(e[0],e[1])+':'+e[2]:'Still sealed'}</button>`}).join('');
 $('#week').onclick=e=>{const x=e.target.closest('[data-d]');if(x){votd(x.dataset.d);scrollTo({top:0,behavior:'smooth'})}}}
function burst(){if(calm)return;const c=$('#dust'),x=c.getContext('2d'),w=c.width=c.clientWidth,h=c.height=c.clientHeight,r=$('#seal').getBoundingClientRect(),o=c.getBoundingClientRect(),X=r.left+r.width/2-o.left,Y=r.top+r.height/2-o.top;
 const wax=Array.from({length:26},()=>({a:Math.random()*7,s:3+Math.random()*9,z:5+Math.random()*16,r:Math.random()*6})),au=Array.from({length:170},()=>({a:Math.random()*6.300,s:1+Math.random()*9,z:.8+Math.random()*2.600}));const t0=performance.now();
 const f=t=>{const p=(t-t0)/3600;x.clearRect(0,0,w,h);if(p>=1)return;const q=1-Math.pow(1-p,3);
  x.fillStyle='#ffd98a';for(const d of au){x.globalAlpha=(1-p)*(.5+.5*Math.sin(t/90+d.a*9));x.beginPath();x.arc(X+Math.cos(d.a)*d.s*62*q,Y+Math.sin(d.a)*d.s*42*q-p*50,d.z,0,7);x.fill()}
  x.fillStyle='#c4122c';for(const d of wax){x.globalAlpha=Math.max(0,1-p*1.900);x.save();x.translate(X+Math.cos(d.a)*d.s*36*q,Y+Math.sin(d.a)*d.s*26*q+p*p*900);x.rotate(d.r+p*7);x.beginPath();x.moveTo(-d.z,-d.z*.6);x.lineTo(d.z*.8,-d.z);x.lineTo(d.z,d.z*.7);x.lineTo(-d.z*.5,d.z);x.fill();x.restore()}
  requestAnimationFrame(f)};requestAnimationFrame(f)}
