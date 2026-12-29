// Plan library, the questions, and the scheduler that turns answers into dated readings.
const WPM=200; // an easy reading pace
const all=(...ids)=>ids.flatMap(id=>IDX[id].words.map((_,i)=>id+'-'+(i+1)));
const refs=s=>s.split(' ').flatMap(r=>{const[id,c]=r.split('.');const[a,z]=c.split('-');return Array.from({length:(+z||+a)-a+1},(_,i)=>id+'-'+(+a+i))});
const ids=(from,to)=>BOOKS.slice(BOOKS.findIndex(b=>b.id===from),BOOKS.findIndex(b=>b.id===to)+1).map(b=>b.id);
const PLANS=[
 {id:'year',t:'The whole Bible in a year',d:'Genesis to Revelation, straight through.',year:1,s:()=>[all(...ids('GEN','REV'))],tags:['whole','consistent']},
 {id:'mix',t:'The Bible in a year, woven',d:'Some Old Testament, some New Testament and a psalm or proverb, so the hard stretches never come alone.',year:1,s:()=>[all(...ids('GEN','JOB'),...ids('ECC','MAL')),all(...ids('MAT','REV')),all('PSA','PRO')],tags:['whole','stuck']},
 {id:'story',t:'The Bible in story order',d:'Books arranged roughly by when they happened, prophets beside their kings.',s:()=>[all('GEN','JOB','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1CH','PSA','1KI','PRO','ECC','SNG','2KI','JON','AMO','HOS','ISA','MIC','NAM','ZEP','HAB','JER','LAM','OBA','JOL','2CH','DAN','EZK','EZR','HAG','ZEC','EST','NEH','MAL','LUK','MRK','MAT','JHN','ACT','JAS','GAL','1TH','2TH','1CO','2CO','ROM','EPH','COL','PHM','PHP','1TI','TIT','1PE','2TI','2PE','HEB','JUD','1JN','2JN','3JN','REV')],tags:['whole','stuck']},
 {id:'small',t:'Small beginnings',d:'Starts with a few minutes and grows week by week until reading feels normal. Mark, favorite psalms, John, a few short letters and the first half of Acts.',ramp:1,s:()=>[refs('MRK.1-16 PSA.1 PSA.8 PSA.19 PSA.23 PSA.27 PSA.34 PSA.46 PSA.63 PSA.91 PSA.103 PSA.121 PSA.139 PHP.1-4 JAS.1-5 JHN.1-21 RUT.1-4 EPH.1-6 JON.1-4 1JN.1-5 ACT.1-12')],tags:['habit','new','gospel']},
 {id:'arc',t:'The big story in 40 readings',d:'Forty key chapters that carry the whole story from creation to new creation.',one:1,s:()=>[refs('GEN.1 GEN.3 GEN.6 GEN.12 GEN.22 GEN.37 GEN.45 EXO.3 EXO.12 EXO.14 EXO.20 DEU.6 JOS.1 RUT.1 1SA.16-17 2SA.7 1KI.18 2KI.25 ISA.6 ISA.53 JER.31 EZK.37 DAN.6 NEH.8 LUK.2 MAT.5 MRK.4 LUK.15 JHN.11 JHN.13 LUK.23-24 ACT.2 ACT.9 ROM.8 EPH.2 HEB.11 REV.5 REV.21')],tags:['new','stuck','whole','consistent']},
 {id:'john',t:'Meet Jesus in John',d:'One chapter at a time through the Gospel written so you may believe.',one:1,s:()=>[all('JHN')],tags:['jesus','new','gospel']},
 {id:'gospels',t:'The four Gospels',d:'Matthew, Mark, Luke and John: the life of Jesus four times over.',s:()=>[all('MAT','MRK','LUK','JHN')],tags:['jesus','gospel','consistent']},
 {id:'red',t:'The words in red',d:'Every chapter where Jesus does much of the talking, in Bible order.',s:()=>[Object.values(IDX).flatMap(b=>b.red.flatMap((r,i)=>r>=250?[b.id+'-'+(i+1)]:[]))],tags:['jesus','gospel']},
 {id:'nt',t:'The New Testament',d:'From the birth of Jesus to the new creation.',s:()=>[all(...ids('MAT','REV'))],tags:['nt','consistent','jesus']},
 {id:'letters',t:'Letters to the church',d:'Romans to Jude: how the first Christians learned to live.',s:()=>[all(...ids('ROM','JUD'))],tags:['nt','grow']},
 {id:'comfort',t:'Fourteen days of comfort',d:'For grief, worry and long nights.',one:1,s:()=>[refs('PSA.23 PSA.46 ISA.40 MAT.6 PSA.34 JHN.14 PSA.42 ROM.8 LAM.3 PSA.121 2CO.4 PSA.91 PHP.4 REV.21')],tags:['comfort','psalms']},
 {id:'proverbs',t:'A proverb a day',d:'Thirty-one chapters, one for each day of the month.',one:1,s:()=>[all('PRO')],tags:['grow','habit','psalms']},
 {id:'songs',t:'Psalms and Proverbs',d:'Prayer and wisdom side by side.',s:()=>[all('PSA'),all('PRO')],tags:['psalms','comfort','grow']},
 {id:'book',t:'Deep in one book',d:'',s:a=>[all(a.book||'ROM')],tags:['book']}];
const QUIZ=[
 {k:'goal',q:'What brings you to the Bible right now?',h:'Pick the one that is most true today.',o:[['new','I am new, or starting over','Begin where it is easiest to begin'],['habit','I want to be consistent','Grow a habit slowly'],['whole','I want to read all of it','Every book, start to finish'],['jesus','I want to know Jesus better','Stay close to His life and words'],['comfort','I need comfort or peace','For a heavy season'],['grow','I want wisdom for daily life','Practical and honest']]},
 {k:'where',q:'Where would you like to spend your time?',h:'You can choose one book and go deep.',o:[['any','Choose for me','Based on my other answers'],['whole','The whole Bible','Old and New Testament'],['nt','The New Testament','Matthew to Revelation'],['gospel','The Gospels','The life of Jesus'],['psalms','Psalms and wisdom','Prayer, songs and sayings'],['book','One book of the Bible','Pick it below']]},
 {k:'now',q:'How often have you been reading lately?',h:'No wrong answer. It only sets the starting pace.',o:[['never','Almost never','We start very small'],['some','Now and then','We build from there'],['most','Most days','We can go further']]},
 {k:'mins',q:'How long can you give on a reading day?',h:'An honest five minutes beats a planned thirty.',o:[[5,'5 minutes','About a chapter, if it is short'],[10,'10 minutes','A chapter or two'],[15,'15 minutes','Two or three chapters'],[25,'25 minutes','Three or four chapters'],[40,'40 minutes','A long, slow sitting']]},
 {k:'dpw',q:'How many days a week?',h:'Days off are part of the plan, not a failure.',o:[[3,'3 days','Monday, Wednesday, Friday'],[5,'5 days','Weekdays, weekends to catch up'],[6,'6 days','With one day of rest'],[7,'Every day','No gaps']]},
 {k:'snag',q:'What usually gets in the way?',h:'We shape the plan around it.',o:[['forget','I forget, or lose the rhythm','Shorter first weeks'],['stuck','I get lost in the hard parts','More variety, less Leviticus at once'],['behind','I fall behind and give up','Dates that move with you'],['nothing','Nothing in particular','A steady pace']]},
 {k:'how',q:'How do you like to take it in?',h:'You can always switch.',o:[['read','Reading','On the page'],['listen','Listening','Spoken aloud'],['both','Both together','Follow along while it reads']]}];
const words=k=>{const[b,c]=k.split('-');return IDX[b].words[c-1]};
function schedule(p,a){
  const S=p.s(a),tot=S.flat().reduce((n,k)=>n+words(k),0),longest=Math.max(...S.map(s=>s.length));
  if(p.one)return S[0].map(k=>[k]);
  const ramp=p.ramp||(!p.year&&(a.now==='never'||a.snag==='forget'));
  let D=p.year?Math.round(365*a.dpw/7):Math.max(1,Math.ceil(tot/(a.mins*WPM)));
  const W=n=>Array.from({length:n},(_,i)=>{const wk=Math.floor(i/a.dpw);return ramp?[.4,.6,.8][wk]??1:1});
  if(ramp){let s=0,i=0;while(s<tot/(a.mins*WPM)){s+=[.4,.6,.8][Math.floor(i/a.dpw)]??1;i++}D=i}
  D=Math.min(D,longest);
  const w=W(D),sum=w.reduce((x,y)=>x+y,0),edge=[];w.reduce((x,y,i)=>edge[i]=x+y/sum,0);
  const days=Array.from({length:D},()=>[]);
  for(const s of S){const T=s.reduce((n,k)=>n+words(k),0);let c=0,i=0;for(const k of s){const m=(c+words(k)/2)/T;while(i<D-1&&edge[i]<m)i++;days[i].push(k);c+=words(k)}}
  return days.filter(d=>d.length)}
const ONDAYS={3:[1,3,5],5:[1,2,3,4,5],6:[1,2,3,4,5,6],7:[0,1,2,3,4,5,6]};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=s=>{const[y,m,d]=s.split('-');return new Date(+y,m-1,+d)};
function dueDates(n,dpw,from){const out=[],d=day(from);while(out.length<n){if(ONDAYS[dpw].includes(d.getDay()))out.push(iso(d));d.setDate(d.getDate()+1)}return out}
function recommend(a){
  const sc=p=>{let s=0;const T=p.tags;
    if(a.where==='book')s+=p.id==='book'?100:0;else if(p.id==='book')return -99;
    if(a.where!=='any'&&T.includes(a.where))s+=8;
    if(T.includes(a.goal))s+=5;
    if(a.snag==='stuck'&&T.includes('stuck'))s+=3;
    if(a.snag==='forget'&&(p.ramp||p.one))s+=2;
    if(a.now==='never'){if(p.year)s-=4;if(p.ramp||p.one)s+=3}
    if(a.now==='most'&&T.includes('consistent'))s+=2;
    if(p.year&&a.mins<10&&a.goal!=='whole')s-=3;
    if(p.id==='year'&&a.snag==='stuck')s-=3;
    if(p.id==='story'&&a.mins<15)s-=2;
    if(a.goal==='habit'&&p.id==='small')s+=4;
    return s};
  return PLANS.map(p=>[sc(p),p]).sort((x,y)=>y[0]-x[0]).slice(0,4).map(x=>x[1])}
function why(p,a){const w=[];
  if(p.year)w.push('Finishes in a year whatever your pace; the minutes shown are what that takes.');
  if(p.ramp||(!p.year&&!p.one&&(a.now==='never'||a.snag==='forget')))w.push('The first three weeks are lighter so the habit can take hold.');
  if(a.snag==='behind')w.push('Miss a day and one tap moves every date forward.');
  if(a.snag==='stuck'&&p.tags.includes('stuck'))w.push('Laws and lists are balanced with story, so you are less likely to stall.');
  if(p.one)w.push('One chapter each reading day, nothing more to track.');
  if(a.how!=='read')w.push('Every reading has a listen button.');
  return w}
