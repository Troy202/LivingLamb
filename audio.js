// Audio: recorded narrators (files in audio/) and, inside claude.ai, live voices for every chapter.
const VOICES={grace:{n:'Grace',d:'American woman, warm and unhurried',rec:1,like:'airy'},silas:{n:'Silas',d:'American man, low and gentle',rec:1,like:'rounded'},clare:{n:'Clare',d:'British woman, soft and steady',rec:1,like:'airy'},alban:{n:'Alban',d:'British man, calm and measured',rec:1,like:'rounded'},airy:{n:'Airy',d:'Live voice',live:1},buttery:{n:'Buttery',d:'Live voice',live:1},glassy:{n:'Glassy',d:'Live voice',live:1},rounded:{n:'Rounded',d:'Live voice',live:1}};
const RECS=Object.keys(VOICES).filter(k=>VOICES[k].rec);
const Player={on:false,b:'',c:0,mode:'',tts:undefined,rec:Object.fromEntries(RECS.map(k=>[k,{}])),token:0,el:new Audio(),ui(){},verse(){},say(){},
 async init(){
  await Promise.all(RECS.map(async v=>{try{this.rec[v]=await(await fetch('audio/'+v+'.json')).json()}catch{}}))
  const e=this.el;e.preload='auto';
  e.ontimeupdate=()=>{if(this.mode!=='rec')return;const m=this.rec[this.voice][this.key]?.m;if(m){let v=0;for(const[t,n]of m)if(t<=e.currentTime+.05)v=n;this.at=v;this.verse(this.b,this.c,v)}this.ui()};
  e.onplay=e.onpause=()=>this.ui();
  e.onended=()=>this.mode==='rec'?this.done():(this.on=false,this.mode='',this.ui());
  e.onerror=()=>{if(this.mode){this.say('That recording did not load. Try again.');this.stop()}};
  this.tts=null;this.ttsReady=(async()=>{try{return this.tts=await window.claude?.use?.('tts')||null}catch{return null}})();
  this.ttsReady.then(t=>{if(!t)return;t.onState(s=>{if(this.mode==='live'){this.live=s.state;if(s.state==='idle'&&s.reason==='viewer_stopped')this.stop();this.ui()}});t.onLine(l=>{if(this.mode==='live'&&l.id){this.at=+String(l.id).split('v')[1];this.verse(this.b,this.c,this.at);this.ui()}})})},
 get key(){return this.b+'-'+this.c},
 pick(b,c){const w=VOICES[S.voice];return w.rec&&TEXT.id==='BSB'&&this.rec[S.voice][b+'-'+c]?S.voice:w.live?S.voice:w.like},
 async play(b,c,from=0){
  this.halt();const my=++this.token;this.b=b;this.c=c;this.on=true;this.at=from;this.voice=this.pick(b,c);const e=this.el;
  if(VOICES[this.voice].rec){this.mode='rec';e.src=`audio/${this.voice}/${this.key}.mp3`;e.playbackRate=S.rate;const m=this.rec[this.voice][this.key].m;
   if(from>1){const t=m.find(x=>x[1]>=from)?.[0]||0;e.addEventListener('loadedmetadata',()=>e.currentTime=t,{once:true})}
   this.ui();try{await e.play()}catch{}return}
  if(!TEXT.ai){this.stop();return this.say('No recording of this chapter yet.')}
  this.mode='live';this.live='loading';this.ui();
  const t=this.tts||await Promise.race([this.ttsReady,new Promise(r=>setTimeout(r,8000))]);if(my!==this.token)return;
  if(!t){this.stop();this.say(TEXT.id==='BSB'?'This chapter is not recorded yet. Live voices need this page open in Claude.':'The narrators have only recorded the Berean. Live voices for the '+TEXT.id+' need this page open in Claude.');return}
  const lines=spokenLines(await loadCh(b,c),c,b).filter(l=>l.v>=from||l.end>=from).map(l=>({text:l.t,voice:this.voice,language:'en',id:'v'+l.v}));if(my!==this.token)return;
  try{await t.speak(lines,{voice:this.voice,rate:S.rate});if(my===this.token)this.done()}
  catch(x){if(my!==this.token)return;this.stop();if(x?.code&&!/stop|replac|cancel|abort/.test(x.code))this.say(x.code==='rate_limited'?'The live voices need a short rest. Try again in a minute.':x.code==='not_granted'?'Live voices are turned off for this page.':'The live voice could not start. Try again.')}},
 packs:{},
 // Daily verses come ten to a file, so today's can be ready before it is asked for.
 prep(v,i){const k=v+'/verses-'+Math.floor(i/10);return this.packs[k]??=fetch('audio/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>this.packs[k]=j).catch(()=>{delete this.packs[k];return null})},
 async clip(v,i){this.halt();const my=++this.token;this.on=false;this.mode='clip';this.ui();let p=this.prep(v,i);if(p.then)p=await p;if(my!==this.token)return;if(!p){this.mode='';return this.say('The recording did not load. Tap again.')}
  this.el.src='data:audio/mpeg;base64,'+p[i%10];this.el.playbackRate=S.rate;try{await this.el.play()}catch{if(my===this.token){this.mode='';this.say('The recording did not start. Tap again.')}}},
 // Reads one of Berea's answers.
 async aloud(t){const again=this.mode==='aloud';this.stop();if(again||!t)return;const my=++this.token,v=await Promise.race([this.ttsReady,new Promise(r=>setTimeout(r,8000))]);if(my!==this.token)return;if(!v)return this.say('Reading aloud needs this page open in Claude.');this.mode='aloud';const vo=VOICES[S.voice].live?S.voice:VOICES[S.voice].like;
  try{await v.speak(t.replace(/[*#]/g,'').split('\n').filter(x=>x.trim()).map(x=>({text:x.slice(0,1900),voice:vo,language:'en'})),{rate:S.rate})}catch(x){if(my===this.token&&x?.code&&!/stop|replac|cancel|abort/.test(x.code))this.say('The live voice could not start. Try again.')}if(my===this.token)this.mode=''},
 toggle(){if(this.mode==='rec')this.el.paused?this.el.play():this.el.pause();else if(this.mode==='live'&&this.tts){this.live==='paused'?this.tts.resume():this.tts.pause()}this.ui()},
 get playing(){return this.mode==='rec'?!this.el.paused:this.live==='speaking'||this.live==='loading'},
 rate(r){S.rate=r;save();if(this.mode==='rec')this.el.playbackRate=r;else if(this.mode==='live')try{this.tts?.setRate(r)}catch{}},
 halt(){this.token++;this.el.pause();if(this.mode==='live'||this.mode==='aloud')try{this.tts?.stop()}catch{}},
 stop(){this.halt();this.on=false;this.mode='';this.verse('',0,0);this.ui()},
 done(){const n=S.sleep==='chapter'||(this.sleepAt&&Date.now()>this.sleepAt)?null:nextCh(this.b,this.c,1);if(!n)return this.stop();this.onnext?.(...n);this.play(...n)}};
function spokenLines(ch,c,b){const u=[];let v=0;
 for(const bl of ch){if(['s1','s2','ms','qa','b','qr'].includes(bl[0]))continue;if(bl[0]==='d'&&!bl.some(x=>typeof x==='number'))continue;
  if(u.length)u[u.length-1].t+=' ';for(const x of bl.slice(1)){if(typeof x==='number'){v=x;u.push({v,t:''})}else{if(!u.length)u.push({v:0,t:''});u[u.length-1].t+=bare(typeof x==='string'?x:x[0]==='j'?x[1]:'')}}}
 const out=[{v:0,end:0,t:(b==='PSA'?'Psalm':IDX[b].name+', chapter')+' '+c+'.'}];
 for(const x of u.filter(x=>x.t.trim())){const l=out[out.length-1];if(out.length>1&&!/[.!?][”’"\s]*$/.test(l.t)&&l.t.length<900){l.t+=' '+x.t;l.end=x.v}else out.push({v:x.v,end:x.v,t:x.t})}
 return out.map(l=>({...l,t:l.t.replace(/\b[A-Z]{2,}\b/g,m=>m[0]+m.slice(1).toLowerCase()).replace(/\s+/g,' ').trim()}))}
