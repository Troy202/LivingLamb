// Sign-in and saving. Identity comes from the page's host (Claude), never from anything typed here.
// Each person's reading data goes to a private space that only they can read. Site settings can be
// written by the owner alone, and that rule is enforced by the database, not by this file.
const GROUPS={prefs:['ver','voice','rate','fs','paper','red','nums','notes','last','web'],marks:['marks'],plans:['plans'],read:['read'],days:['note','opened']};
const Cloud={ready:false,user:null,db:null,id:'',name:'',owner:false,state:'checking',last:{},timer:0,busy:false,
 pack(g){return JSON.stringify(Object.fromEntries(GROUPS[g].map(k=>[k,S[k]])))},
 async init(){
  try{this.user=await window.claude?.use?.('user')||null;if(this.user){this.id=await this.user.id()||'';this.owner=(await this.user.isOwner())===true}}catch{}
  if(!this.id){this.state='local';return this.ui()}
  try{this.name=(await this.user.profiles([this.id]))?.[this.id]?.name||''}catch{}
  // Another person's data left in this browser is never mixed into this account.
  if(S.uid&&S.uid!==this.id){for(const k of Object.values(GROUPS).flat())S[k]=structuredClone(DEFAULTS[k]);S.sync={}}
  S.uid=this.id;S.sync||={};this.ui();
  try{this.db=await window.claude.use('db')}catch{}
  if(!this.db){this.state='local';return this.ui()}
  this.watch();this.state='saving';this.ui();
  const was=S.ver;try{for(const g in GROUPS)await this.pull(g);this.ready=true;this.state='saved';keepLocal();S.ver===was?applyOpts():showVer();if(route.now==='plans'&&Q===null)plans();if(route.now==='library')marks();if(route.now==='home')resume();this.queue()}
  catch{this.state='error';setTimeout(()=>this.retry(),20000)}
  this.ui()},
 async retry(){if(this.ready)return this.queue();try{for(const g in GROUPS)await this.pull(g);this.ready=true;this.queue()}catch{}},
 ref(g){return this.db.doc('data/users/'+this.id+'/'+g)},
 async pull(g){const s=await this.ref(g).get();if(!s.exists)return;const d=s.data(),at=+d.at||0;if(at<=(S.sync[g]||0)){this.last[g]=S.dirty?.[g]?'':this.pack(g);return}
  let r;try{r=JSON.parse(d.json)}catch{return}
  for(const k of GROUPS[g]){if(r[k]===undefined)continue;S[k]=!S.dirty?.[g]&&(S.sync[g]||g==='prefs')?r[k]:merge(k,S[k],r[k])}
  tidy();S.sync[g]=at;this.last[g]=JSON.stringify(r)},
 queue(){if(!this.ready)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.push(),1200)},
 async push(){if(this.busy)return this.queue();const todo=Object.keys(GROUPS).filter(g=>this.pack(g)!==this.last[g]);if(!todo.length)return;this.busy=true;this.state='saving';this.ui();
  try{for(const g of todo){const s=await this.ref(g).get();if(s.exists&&(+s.data().at||0)>(S.sync[g]||0)){(S.dirty||={})[g]=1;await this.pull(g)}
    const json=this.pack(g),at=Date.now();await this.ref(g).set({json,at});this.last[g]=json;S.sync[g]=at;if(S.dirty)delete S.dirty[g]}
   keepLocal();this.state='saved'}catch{this.state='error';for(const g of todo)(S.dirty||={})[g]=1;keepLocal();clearTimeout(this.timer);this.timer=setTimeout(()=>this.push(),20000)}
  this.busy=false;this.ui()},
 watch(){try{this.db.doc('site/settings').onSnapshot(s=>{Site=s.exists?s.data():{};applySite()},()=>{})}catch{}},
 ui(){const b=$('#acct');b.textContent=this.id?(this.name||'You').trim()[0].toUpperCase():'';b.classList.toggle('out',!this.id);b.setAttribute('aria-label',this.id?'Your account':'Account: not signed in');if($('#acctState'))$('#acctState').textContent=this.words()},
 words(){return{checking:'Checking your sign-in.',local:'Saved in this browser only.',saving:'Saving to your account.',saved:'Saved to your account.',error:'Your account could not be reached. Everything is safe in this browser and will be saved again shortly.'}[this.state]}};
let Site={};
function merge(k,a,b){if(k==='plans'){const o=new Map((b||[]).map(p=>[p.id,p]));for(const p of a||[]){const q=o.get(p.id);o.set(p.id,q?{...q,...p,done:{...q.done,...p.done}}:p)}return[...o.values()]}
 return a&&b&&typeof a==='object'&&!Array.isArray(a)?{...b,...a}:a??b}
// Drop anything malformed before it reaches the page.
function tidy(){const chOk=k=>{const m=/^([1-3A-Z]{3})-(\d{1,3})$/.exec(k);return!!m&&!!IDX[m[1]]&&+m[2]>=1&&+m[2]<=IDX[m[1]].words.length},obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
 S.marks=Object.fromEntries(Object.entries(obj(S.marks)).filter(([k,m])=>/-\d{1,3}$/.test(k)&&chOk(k.replace(/-\d+$/,''))&&m&&typeof m.t==='string').map(([k,m])=>[k,{t:m.t.slice(0,1500),at:+m.at||0,h:[1,2,3].includes(m.h)?m.h:0}]));
 S.read=Object.fromEntries(Object.entries(obj(S.read)).filter(([k,d])=>chOk(k)&&/^\d{4}-\d\d-\d\d$/.test(d)));S.note=obj(S.note);S.opened=obj(S.opened);
 S.plans=(Array.isArray(S.plans)?S.plans:[]).filter(p=>p&&Array.isArray(p.days)&&p.days.length&&p.days.every(d=>Array.isArray(d)&&d.length&&d.every(chOk))&&ONDAYS[p.dpw]&&Array.isArray(p.anchor)&&Number.isInteger(p.anchor[0])&&/^\d{4}-\d\d-\d\d$/.test(p.anchor[1])).map(p=>({...p,done:obj(p.done)}));
 if(!Object.hasOwn(VERSIONS,S.ver))S.ver='BSB';if(!VOICES[S.voice])S.voice='grace';if(!(S.rate>=PMIN&&S.rate<=PMAX))S.rate=DEFAULTS.rate;if(!(S.fs>=.8&&S.fs<=1.5))S.fs=1;if(!['vellum','white','codex'].includes(S.paper))S.paper='vellum';
 if(!(Array.isArray(S.last)&&chOk(S.last.join('-'))))S.last=null}
function applySite(){const n=$('#notice'),t=typeof Site.notice==='string'?Site.notice.slice(0,400):'';n.hidden=!t;n.textContent=t;document.body.classList.toggle('noask',Site.assistant===false);if(Site.assistant===false&&window.Ask?.on)Ask.close();if(route.now==='today')votd(vd||today());if(route.now==='admin')admin()}
$('#acct').onclick=()=>{dialog(`<h2>${Cloud.id?esc(Cloud.name||'Your account'):'You are not signed in'}</h2><p>${Cloud.id?'You are signed in through your Claude account, so there is no extra password to keep safe.'+(Cloud.owner?' <b>You are the administrator, the only one.</b>':''):'Open this page while signed in to Claude and your plans, notes and highlights will follow you to every device.'}</p><p id="acctState" role="status">${Cloud.words()}</p><h3>What is saved</h3><p>Your place, plans, finished chapters, highlights, bookmarks, daily notes and settings. They are private to you. Conversations with Berea are not saved.</p><p class="btns">${Cloud.owner?'<a class="btn wine" href="#admin">Open admin</a>':''}<button class="btn line" style="color:inherit;border-color:var(--wine)" id="wipe">Clear this browser</button></p>`);
 $('#wipe').onclick=e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent=Cloud.id?'Tap again. Your account keeps its copy':'Tap again to erase it for good';return}clearTimeout(Cloud.timer);Cloud.ready=false;try{localStorage.removeItem('living-lamb')}catch{}S=structuredClone(DEFAULTS);location.hash='home';setTimeout(()=>location.reload(),150)}};
function admin(){const el=$('#adminBox');if(!Cloud.owner){el.innerHTML='<h1>Admin</h1><p class="lead">This page is for the administrator.</p>';return}
 el.innerHTML=`<h1>Admin</h1><p class="lead">You are the one and only administrator. Nobody else can change anything on this page.</p>
 <article class="pl"><h2>Message on the home page</h2><p>Everyone sees it above the picture. Leave it empty for none.</p><textarea id="aNotice" rows="2" maxlength="400" aria-label="Message on the home page"></textarea><p class="btns"><button class="btn wine" id="aSave">Save message</button></p></article>
 <article class="pl"><h2>Today's verse</h2><p>Choose one for today, or let the calendar pick.</p><select id="aPin" aria-label="Today's verse"><option value="">Let the calendar pick</option></select></article>
 <article class="pl"><h2>Berea, the study companion</h2><p>Turning it off hides it for everyone.</p><button class="btn wine" id="aAsk">${Site.assistant===false?'Turn Berea on':'Turn Berea off'}</button></article><p class="msg" id="aMsg" role="status"></p>`;
 $('#aNotice').value=typeof Site.notice==='string'?Site.notice:'';
 const put=async(x,m)=>{try{if(!Cloud.db)throw 0;await Cloud.db.doc('site/settings').set({...Site,...x});Site={...Site,...x};applySite();$('#aMsg').textContent=m}catch{$('#aMsg').textContent='That did not save. Try again.'}};
 $('#aSave').onclick=()=>put({notice:$('#aNotice').value.trim()},'Message saved.');$('#aAsk').onclick=()=>put({assistant:Site.assistant===false},'Saved.');
 verses().then(V=>{const s=$('#aPin');if(!s)return;V.forEach((v,i)=>s.add(new Option(`${chName(v[0],v[1])}:${v[2]}`,i)));s.value=Site.pin?.d===today()?String(Site.pin.i):'';s.onchange=()=>put({pin:s.value===''?null:{d:today(),i:+s.value}},'Today\'s verse is set.')}).catch(()=>{})}
