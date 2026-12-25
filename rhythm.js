// 리듬 모드. 기존 문제 은행(UNITS)의 객관식만 읽어 쓰고, 기존 기록(sillok-quiz-v1)은 읽기만 한다(소리 설정).
const RHYTHM=(()=>{
const KEY=PROFILES.key('sillok-rhythm-v2'), COUNT=10, LEAD=4, ANSWER=5, REVEAL=3, NEAR=.17, AHEAD=.13, SPEEDS=[100,120,140];
const LONG=20;    // 이보다 길면 보여 주는 시간이 4박 → 8박
const TOOLONG=40; // 이보다 길거나 줄바꿈(지문·사료)이 있으면 리듬 모드에서 뺀다
const units=(...n)=>id=>n.includes(+id.split('-')[0]), kind=(...k)=>(id,q)=>k.includes(q[0]);
const MENUS=[
 {k:'all',n:'전체 섞기',d:'모든 시대에서 골고루',icon:'mix',f:()=>true},
 {k:'people',n:'인물',d:'왕, 신하, 장군, 학자',icon:'person',f:kind('인물')},
 {k:'event',n:'사건과 제도',d:'싸움, 제도, 책, 발명품',icon:'book',f:kind('사건','제도·문화')},
 {k:'early',n:'조선 전기',d:'태조 ~ 명종',icon:'palace',f:units(0,1,2)},
 {k:'middle',n:'조선 중기',d:'선조 ~ 경종',icon:'ship',f:units(3,4)},
 {k:'late',n:'조선 후기',d:'영조 ~ 철종',icon:'gate',f:units(5,6)}];
const BANK=UNITS.flatMap((u,i)=>u.q.map((q,j)=>{
 const id=i+'-'+j,meta=typeof QUESTION_META==='undefined'?null:QUESTION_META[id];
 if(!q||meta?.모드==='일반'||q[1]!=='c')return null;
 const text=meta?.리듬질문||q[2];
 return text.length<=TOOLONG&&!/[\r\n]/.test(text)?[id,[q[0],q[1],text,...q.slice(3)]]:null;
})).filter(Boolean);
const byId=new Map(BANK);
const pool=m=>BANK.filter(([id,q])=>inStory(id)&&m.f(id,q)).map(x=>x[0]);
let course=null;
const coursePool=c=>courseIds(c,"beat").filter(id=>byId.has(id));
function quiz(id){
 const q=byId.get(id),short=typeof QUESTION_META!=="undefined"&&QUESTION_META[id]?.수정?null:course?.clues?.[id];
 return short?[q[0],q[1],short,...q.slice(3)]:q;
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)');

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');

/* ---------- 저장 ---------- */
const TOP=10, nick=s=>typeof s==='string'?[...s.replace(/\s+/g,' ').trim()].slice(0,8).join(''):'';
function ranks(a){ // 순위: 빠르기마다 10등까지 남긴다. 같은 점수면 먼저 세운 기록이 위
 const v=a.filter(r=>r&&SPEEDS.includes(r.bpm)&&MENUS.some(m=>m.k===r.menu)&&r.score>0&&r.score<1e6).map(r=>({name:nick(r.name),score:Math.floor(r.score),menu:r.menu,bpm:r.bpm,day:/^\d{4}-\d\d-\d\d$/.test(r.day)?r.day:''})).sort((x,y)=>y.score-x.score);
 return v.filter(r=>v.filter(x=>x.bpm===r.bpm).indexOf(r)<TOP);
}
const saved=(()=>{let o={};try{o=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 const best={};for(const m of MENUS)for(const b of SPEEDS){const v=Math.floor(Number(o.best?.[m.k+'-'+b]));if(v>0&&v<1e6)best[m.k+'-'+b]=v}
 return{best,bpm:SPEEDS.includes(o.bpm)?o.bpm:SPEEDS[0],name:nick(o.name),rank:ranks(Array.isArray(o.rank)?o.rank:[]),menu:MENUS.some(m=>m.k===o.menu)?o.menu:'all'}})();
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};
const muted=()=>!!PROFILES.read(PROFILES.key('sillok-quiz-v1')).mute;
const best=(m,b)=>saved.best[m+'-'+b]||0;

/* ---------- 소리: 모두 AudioContext 시각에 예약 ---------- */
const CHORDS=[[220,261.63,329.63],[174.61,220,261.63],[261.63,329.63,392],[196,246.94,293.66]]; // Am F C G
let ac,out,noise,live=new Set;
function audioOn(){
 if(muted())return;
 try{
  if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination);
   noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  ac.resume();
 }catch{ac=null}
}
function voice(src,t,vol,len,filter){
 const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);
 if(filter){const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=filter;src.connect(f).connect(g)}else src.connect(g);
 g.connect(out);live.add(src);src.onended=()=>live.delete(src);src.start(t);src.stop(t+len+.02);
}
function tone(type,f,t,vol,len,to){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);voice(o,t,vol,len)}
function hiss(t,vol,len,f){const s=ac.createBufferSource();s.buffer=noise;voice(s,t,vol,len,f)}
function hush(){for(const s of live)try{s.stop()}catch{}live.clear()}
function step(h,t,spb){ // h: 8분음표 번호. 박 번호는 1부터 센다
 hiss(t,h%2?.05:.08,.045,7500);if(h%2)return;
 const b=h/2+1;
 if(b%2===0)tone('sine',150,t,.75,.2,45);
 else{hiss(t,.28,.14,1400);tone('triangle',190,t,.16,.09)}
 if(b%4===1){const c=CHORDS[(b-1)/4%4];for(const f of c)tone('triangle',f,t,.085,spb*3.8);tone('sine',c[0]/2,t,.25,spb*3.6)}
}
function hit(ok){
 if(!ac||ac.state!=='running')return;const t=ac.currentTime;
 if(ok){const c=CHORDS[Math.floor(beatNow()/4)%4];tone('triangle',c[1]*2,t,.3,.16);tone('triangle',c[2]*2,t+.08,.3,.28)}
 else tone('sawtooth',170,t,.16,.38,60);
}
function schedule(){
 const r=run;if(!r||r.paused||!ac||ac.state!=='running')return;
 // performance.now() → AudioContext 시각. 측정값의 잔떨림은 고르게 하고, 크게 벌어지면 바로 맞춘다
 const now=performance.now(),est=ac.currentTime-now/1000-Math.min(.1,ac.outputLatency||0);
 r.off=r.off===null||Math.abs(est-r.off)>.03?est:r.off+(est-r.off)*.05;
 for(;r.next<r.beats*2;r.next++){
  const t=r.off+(r.start+r.next*r.ms/2)/1000;if(t>=ac.currentTime+AHEAD)break;
  if(t>ac.currentTime-.03)step(r.next,Math.max(t,ac.currentTime),r.ms/1000);
 }
}

/* ---------- 메뉴 화면 ---------- */
function openCourse(key){
 const next=COURSES.find(c=>c.key===key);
 if(!next||!coursePool(next).length)return;
 course=next;open();
}
const art=k=>`<svg class="ic" viewBox="0 0 80 80" aria-hidden="true">${ICON[k]}</svg>`;
function open(){ // 랭킹에 오르는 메뉴 여섯. 배움길의 ‘리듬으로’에서 오면 그 배움길 복습만 보인다
 stop();const el=shell();el.style.background='var(--drum)';
 el.innerHTML=`<div class="r-set"><div class="r-head"><h2>${course?'리듬으로 복습':'리듬 모드'}</h2><button class="sub" id="r-close" aria-label="닫기">${CROSS}</button></div>
 <p class="soft">문제를 보고 먼저 떠올린 다음, 보기가 나오면 박자에 맞춰 골라요.</p>
 <p class="soft r-sound">${muted()?'지금은 게임 소리가 꺼져 있어요.':'소리를 켜면 더 재미있어요.'} 소리가 없어도 번호가 금색일 때 누르면 박자가 맞아요.</p>
 ${course?`<div class="r-course">${art(course.art)}<b>${course.name}</b>${Math.min(COUNT,coursePool(course).length)}문제<br>${ONLINE.solo?'최고 기록에는 안 남아요':'랭킹에는 안 올라가요'}</div>`:`<div class="r-menus">${MENUS.map(m=>`<button data-rmenu="${m.k}">${art(m.icon)}<span><b>${m.n}</b><small>${m.d}</small><small data-rbest="${m.k}"></small></span></button>`).join('')}</div>`}
 <div class="r-speed" role="group" aria-label="빠르기">${SPEEDS.map((b,i)=>`<button data-rbpm="${b}">${['보통','빠르게','아주 빠르게'][i]}<small>${b} BPM</small></button>`).join('')}</div>
 <div class="r-start"><button class="sub" data-rstart="try">연습 2문제</button><button class="go r-go" data-rstart="new">시작하기</button></div></div>`;
 paint();el.scrollTop=0;$('.r-go').focus({preventScroll:true});
}
function shell(){const el=$('#rhythm');el.hidden=false;el.className='';document.body.style.overflow='hidden';$('#main').inert=$('header').inert=true;return el}
let tab=0,ours=ONLINE.on;
const show=()=>{$('#main').innerHTML=board()};ONLINE.redraw=show;
function deviceRanks(){
 return PROFILES.list().flatMap(id=>{
  if(id===PROFILES.active)return saved.rank;
  const rows=PROFILES.read(PROFILES.key('sillok-rhythm-v2',id)).rank;
  return Array.isArray(rows)?ranks(rows):[];
 }).sort((a,b)=>b.score-a.score);
}
function board(){ // 벽에 붙은 방처럼 종이 한 장에 이름을 적는다
 const solo=ONLINE.solo,kinds=`<h2>${solo?'내 최고 기록':'랭킹'}</h2><div class="tabs two"><button aria-pressed="true">${solo?'리듬 모드':'리듬 랭킹'}</button><button id="n-speed" aria-pressed="false">신분별 속도</button></div>`;
 const both=ONLINE.on?`<div class="tabs pair">${[[1,'우리 반'],[0,'이 기기']].map(([v,n])=>`<button class="sub" data-rours="${v}" aria-pressed="${!!v===ours}">${n}</button>`).join('')}</div>`:'';
 if(ours){queueMicrotask(ONLINE.load);return`<div class="wall">${kinds}${both}<div class="sheet">${ONLINE.view(MENUS,SPEEDS,saved.name)}</div></div>`}
 const list=deviceRanks().filter(r=>!tab||r.bpm===tab).slice(0,TOP);
 return `<div class="wall">${kinds}${both}<div class="sheet"><p class="soft">${solo?'이 기기에서 세운 기록이에요.':'이 기기에서 세운 기록이에요. 가족이나 친구와 번갈아 하며 겨뤄 보세요.'}</p>
 <div class="tabs by">${[0,...SPEEDS].map(b=>`<button data-rtab="${b}" aria-pressed="${b===tab}">${b?b+' BPM':'모두'}</button>`).join('')}</div>
 ${list.length?`<ol class="board">${list.map((r,i)=>`<li class="g${i+1}"><b>${i+1}</b><div><strong>${solo?MENUS.find(m=>m.k===r.menu).n:esc(r.name||'나그네')}</strong><small class="soft">${solo?r.name&&r.name!==saved.name?esc(r.name)+' · ':'':MENUS.find(m=>m.k===r.menu).n+' · '}${r.bpm} BPM${r.day?` · <span style="white-space:nowrap">${r.day.slice(5).split('-').map(Number).join('월 ')}일</span>`:''}</small></div><em>${r.score.toLocaleString()}점</em></li>`).join('')}</ol>`
 :`<div class="none"><b>${solo?'아직 기록이 없어요':'첫 이름을 기다려요'}</b><p class="soft">리듬 모드를 한 판 하면 여기에 ${solo?'점수가 남아요':'이름이 올라가요'}.</p></div>`}</div></div>`;
}
function paint(){
 document.querySelectorAll('[data-rmenu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rmenu===saved.menu));
 document.querySelectorAll('[data-rbpm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rbpm===saved.bpm));
 document.querySelectorAll('[data-rbest]').forEach(b=>{const v=best(b.dataset.rbest,saved.bpm);b.textContent=v?`최고 ${v.toLocaleString()}점`:'아직 기록 없음'});
}

/* ---------- 한 판 ---------- */
const INK=['#173f8a','#a8281d','#0f6a5b','#6b2f8a','#944600','#0b5f86','#8c1f55','#4a5310'];
/* 입체 무대: 눈높이(지평선) 아래에만 그려서 문제 글자와 겹치지 않는다. 길의 줄은 정확히 박자에 앞쪽 선에 닿는다 */
let cv,cx;
function sizeStage(){cv=$('#r-road');if(!cv)return;const d=Math.min(2,devicePixelRatio||1);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;cx=cv.getContext('2d');cx.setTransform(d,0,0,d,0,0)}
function drawStage(b,goal){ // b: 지금 박, goal: 보기가 나오는 박(금색 줄)
 if(!cv)return;const W=cv.clientWidth,H=cv.clientHeight,N=1.15,D=9,half=Math.min(W*.44,H*.95),mid=W/2,k=d=>N/(d+N),y=d=>H*.86*k(d),x=(d,s)=>mid+s*half*k(d);
 cx.clearRect(0,0,W,H);
 const quad=(a,z,s,t,c)=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(x(z,s),y(z));cx.lineTo(x(z,t),y(z));cx.lineTo(x(a,t),y(a));cx.lineTo(x(a,s),y(a));cx.fill()};
 const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.25,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,.42)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 const first=Math.floor(b-.6),pulse=b<0?0:Math.exp(-(((b%1)+1)%1)*5);
 for(let i=first+D;i>=first;i--){const d=i-b,near=Math.max(d,-.6),fade=Math.min(1,(D-d)/4);if(d+1<=-.6)continue;
  quad(near,d+1,-1,1,`rgba(255,255,255,${(i%2?.1:.24)*fade})`);
  if(d>-.6){quad(d-.045,d+.045,-1,1,i===goal?'#ffd45e':`rgba(255,255,255,${.75*fade})`);if(d<6)for(const s of[-1,1])lantern(x(d,s*1.13),y(d),H*.62*k(d),i%2?'#2f6fe0':'#e2402f',Math.min(1,(6-d)/2),k(d))}}
 for(const s of[-1,1])quad(-.6,D-1,s*1.0,s*1.035,'rgba(255,212,94,.85)');
 cx.globalAlpha=.55+.45*pulse;quad(-.05-.05*pulse,.05+.05*pulse,-1.04,1.04,'#ffd45e');cx.globalAlpha=1;
}
function lantern(x,y,h,c,a,k){ // 청사초롱: 기둥 높이가 눈높이를 넘지 않는다
 const w=h*.34,t=y-h*.98;cx.globalAlpha=a;cx.fillStyle='#3b2413';cx.fillRect(x-1.6*k-.4,t,3.2*k+.8,h*.98);
 cx.fillStyle=c;cx.fillRect(x-w/2,t+h*.1,w,h*.22);cx.fillStyle=c==='#e2402f'?'#2f6fe0':'#e2402f';cx.fillRect(x-w/2,t+h*.32,w,h*.16);
 cx.fillStyle='rgba(255,236,170,.55)';cx.fillRect(x-w*.18,t+h*.13,w*.36,h*.32);cx.fillStyle='#ffd45e';cx.fillRect(x-w*.56,t+h*.07,w*1.12,h*.04);cx.fillRect(x-w*.56,t+h*.48,w*1.12,h*.04);cx.globalAlpha=1;
}
const FROM=[['0','-90px','0deg'],['110px','0','12deg'],['0','90px','0deg'],['-110px','0','-12deg'],['80px','-80px','25deg'],['-80px','80px','-25deg']];
let run=null,raf=0,timer=0,last=[];
const beatNow=()=>run?((run.paused??performance.now())-run.start)/run.ms:0;
function start(ids,trial=false){ // trial: 두 문제 연습. 점수, 기록, 출석, 엽전 어디에도 남지 않는다
 if(trial){const all=shuffle(course?coursePool(course):pool(MENUS.find(x=>x.k===saved.menu))),short=all.filter(id=>quiz(id)[2].length<=LONG);ids=[...short,...all.filter(id=>!short.includes(id))].slice(0,2)}
 if(course&&!ids)ids=shuffle(coursePool(course)).slice(0,COUNT);
 const m=MENUS.find(x=>x.k===saved.menu),ranked=!ids&&pool(m).length>=COUNT;
 if(!ids){const all=shuffle(pool(m));ids=shuffle([...all.filter(i=>!last.includes(i)),...all.filter(i=>last.includes(i))].slice(0,COUNT));last=ids}
 if(!ids.length)return alert('아직 풀 수 있는 문제가 없어요.');
 let from=LEAD;
 const list=ids.map(id=>{const q=quiz(id),P=q[2].length>LONG?8:4,L=P+ANSWER+REVEAL,c={id,q,P,L,from,opts:shuffle([q[3],...q[4]]),done:false};from+=L;return c});
 stop();audioOn();
 run={trial,menu:m.k,name:m.n,bpm:saved.bpm,ms:60000/saved.bpm,ranked,list,beats:from,at:-1,stage:'',score:0,combo:0,max:0,right:0,near:0,miss:[],log:[],paused:null,off:null,next:0,start:performance.now()+400};
 const el=shell();el.style.background=INK[0];
 el.innerHTML=`<div class="r-top"><button id="r-pause" aria-label="멈춤">❚❚</button><span id="r-no">준비</span><span id="r-combo"></span><b id="r-score">${trial?'연습':'0점'}</b></div>${trial?'<p class="r-guide" id="r-guide">숫자가 끝나면 문제가 나와요</p>':''}
 <div class="r-stage" id="r-stage"><div class="r-count" id="r-count"></div></div><div class="r-low"><canvas id="r-road" aria-hidden="true"></canvas><div class="r-info"><div class="r-dots" id="r-dots"></div><div class="r-time" id="r-time" hidden><i id="r-bar"></i>${'<u></u>'.repeat(ANSWER-1)}</div><p id="r-say" aria-live="polite"></p></div><div class="r-opts" id="r-opts"></div></div>
 <div class="r-rest" id="r-rest" hidden><h2>잠깐 멈췄어요</h2><button class="go" id="r-resume">계속하기</button><button class="sub" id="r-quit">그만하기</button></div>`;
 sizeStage();drawStage(0);$('#r-pause').focus({preventScroll:true});
 timer=setInterval(schedule,25);raf=requestAnimationFrame(frame);
}
function stop(){cancelAnimationFrame(raf);clearInterval(timer);hush();run=null}
function frame(){
 const r=run;if(!r||r.paused!==null)return;
 raf=requestAnimationFrame(frame);
 const b=beatNow();
 if(!calm.matches){const c=r.list[Math.max(0,r.at)];drawStage(b,c.from+c.P);$('#r-opts').style.transform=`translateY(${b>0?-5*Math.exp(-(b%1)*6):0}px)`}
 { // 박자를 눈으로: 고리가 번호에 닿는 때가 박자이고, ‘박자까지 딱!’이 되는 동안(NEAR) 번호가 금색이다
  const p=((b%1)+1)%1,e=$('.r-low').style;e.setProperty('--ring',calm.matches?0:p.toFixed(3));e.setProperty('--gold',p<=NEAR||p>=1-NEAR?1:calm.matches?0:Math.max(0,1-(p-NEAR)/.2).toFixed(3))}
 if(b<LEAD){const n=b<0?'':LEAD-Math.floor(b),c=$('#r-count');if(c.textContent!==String(n)){c.textContent=n;c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}return}
 while(r.at<0||b>=r.list[r.at].from+r.list[r.at].L){
  if(r.at>=0&&!r.list[r.at].done)judge(null);
  if(++r.at>=r.list.length)return finish();
  ask();
 }
 const c=r.list[r.at],x=b-c.from;
 if(r.stage==='think'){[...$('#r-dots').children].forEach((d,i)=>{d.classList.toggle('on',i<=x);d.classList.toggle('now',i===Math.floor(x))});if(x>=c.P)choices()}
 if(!c.done&&x>=c.P+ANSWER)judge(null);
 if(!c.done&&r.stage==='pick'){const left=Math.max(0,1-(x-c.P)/ANSWER);$('#r-bar').style.transform=`scaleX(${calm.matches?Math.ceil(left*ANSWER)/ANSWER:left})`}
 if(!c.out&&x>=c.L-1){c.out=true;$('#r-stage').classList.add('out')}
}
function ask(){
 const r=run,c=r.list[r.at],f=FROM[r.at%FROM.length],s=$('#r-stage');r.stage='think';
 $('#rhythm').style.background=INK[r.at%INK.length];$('#r-no').textContent=`${r.at+1} / ${r.list.length}`;guide('문제를 읽고 답을 떠올려요');
 $('#r-opts').innerHTML='';$('#r-opts').classList.remove('live');$('#r-say').textContent='';$('#r-time').hidden=true;$('#r-dots').hidden=false;$('#r-dots').innerHTML='<i></i>'.repeat(c.P);
 s.className='r-stage';s.style.cssText=`--x:${f[0]};--y:${f[1]};--r:${f[2]};--ox:${['0','-130vw','130vw'][r.at%3]};--oy:${r.at%3?'0':'-110vh'};--fly:${r.ms*.9}ms`;
 const h=document.createElement('h2');h.setAttribute('aria-label',c.q[2]);let n=0;const gap=Math.min(45,r.ms*2/c.q[2].length);
 for(const w of c.q[2].split(' ')){const e=document.createElement('span');e.className='w';e.ariaHidden='true';for(const ch of w){const i=document.createElement('span');i.textContent=ch;i.style.animationDelay=n++*gap+'ms';e.append(i)}h.append(e,' ')}
 s.replaceChildren(h);fit();h.classList.add('in');
}
const guide=t=>{const e=$('#r-guide');if(e)e.textContent=t};
function choices(){
 const r=run,c=r.list[r.at];r.stage='pick';guide('번호가 금색일 때 답을 눌러요');$('#r-opts').classList.add('live');$('#r-dots').hidden=true;$('#r-time').hidden=false;
 $('#r-opts').replaceChildren(...c.opts.map((t,i)=>{const b=document.createElement('button'),k=document.createElement('i'),s=document.createElement('span');b.dataset.ropt=i;k.textContent=i+1;s.textContent=t;b.append(k,s);return b}));fit();
}
function answer(i,ts){
 const r=run;if(!r||r.paused!==null||r.stage!=='pick')return;const c=r.list[r.at];if(c.done||!c.opts[i])return;
 const now=performance.now(),t=ts<=now&&now-ts<250?ts:now,x=(t-r.start)/r.ms-c.from;
 if(x<c.P||x>=c.P+ANSWER)return;
 judge(i,x-Math.round(x));
}
function judge(i,off){ // i가 null이면 시간 초과. off: 박자보다 빠르면 음수, 늦으면 양수
 const r=run,c=r.list[r.at],ok=i!==null&&c.opts[i]===c.q[3],gap=Math.abs(off);c.done=true;r.log.push(ok?gap<=NEAR?2:1:0);let say;
 if(ok){r.combo++;r.right++;r.max=Math.max(r.max,r.combo);const near=gap<=NEAR,plus=Math.min(50,(r.combo-1)*10),p=100+(near?50:0)+plus;if(near)r.near++;r.score+=p;
  say=r.trial?near?'정답! 박자까지 딱!':`정답! 박자보다 조금 ${off<0?'빨랐어요':'늦었어요'}`:`정답! +${p}점${near?' 박자까지 딱!':''}`}
 else{r.combo=0;r.miss.push(c.id);say=i===null?'시간 초과!':'아쉬워요!'}
 if(r.stage!=='pick')choices();r.stage='done';$('#r-opts').classList.remove('live');guide('초록색이 정답이에요');
 document.querySelectorAll('[data-ropt]').forEach((b,n)=>{b.disabled=true;b.className=c.opts[n]===c.q[3]?'good1':n===i?'bad':'dim'});
 $('#r-time').hidden=true;$('#r-say').textContent=say;if(!r.trial)$('#r-score').textContent=r.score.toLocaleString()+'점';$('#r-combo').textContent=r.combo>1?`${r.combo}연속`:'';
 hit(ok);
}
function fit(){ // 글자가 넘치지 않을 때까지 줄인다(움직임의 영향을 받지 않는 크기로 잰다)
 const s=$('#r-stage'),h=s?.querySelector('h2');
 if(h){let z=Math.min(72,innerWidth*.112);const wide=()=>[...h.querySelectorAll('.w')].some(w=>w.offsetWidth>h.clientWidth);do h.style.fontSize=z+'px';while((wide()||h.offsetHeight>s.clientHeight)&&(z-=2)>18)}
 const o=[...document.querySelectorAll('[data-ropt] span')];
 if(o.length){let z=Math.min(34,innerWidth*.07);do o.forEach(e=>e.style.fontSize=z+'px');while(o.some(e=>e.scrollWidth>e.clientWidth||e.offsetHeight>e.parentNode.clientHeight-10)&&(z-=1)>14)}
}
function pause(){
 const r=run;if(!r||r.paused!==null)return;r.paused=performance.now();cancelAnimationFrame(raf);hush();ac?.suspend();
 $('#rhythm').classList.add('rest');$('#r-rest').hidden=false;$('#r-resume').focus();
}
function resume(){
 const r=run;if(!r||r.paused===null)return;
 r.start+=performance.now()-r.paused;r.paused=null;r.off=null;r.next=Math.max(0,Math.ceil(beatNow()*2));audioOn();
 $('#rhythm').classList.remove('rest');$('#r-rest').hidden=true;raf=requestAnimationFrame(frame);
}
function finish(){
 if(run.trial){
  const r=run,el=$('#rhythm');stop();el.style.background=INK[0];
  el.innerHTML=`<div class="r-end r-tried"><h2>연습 끝!</h2><p>${r.list.length}문제 중 ${r.right}문제를 맞혔어요.${r.near?` 박자에도 ${r.near}번 딱 맞았어요.`:''}</p><div class="r-btns"><button class="go" data-rstart="new">시작하기</button><button class="sub" data-rstart="try">한 번 더 연습</button><button class="sub" id="r-home">메뉴로</button></div></div>`;
  return el.querySelector('.go').focus({preventScroll:true});
 }
 const r=run,key=r.menu+'-'+r.bpm,old=best(r.menu,r.bpm),fresh=r.ranked&&r.score>old;if(fresh)saved.best[key]=r.score;
 if(ONLINE.solo||!ONLINE.on&&!saved.name)saved.name=nick(PROFILES.player().name)||saved.name;
 let mine=null,place=-1;if(r.ranked&&r.score>0){const d=new Date();mine={name:saved.name,score:r.score,menu:r.menu,bpm:r.bpm,day:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const all=[...saved.rank,mine].sort((x,y)=>y.score-x.score),same=all.filter(x=>x.bpm===r.bpm);place=same.indexOf(mine);if(place<TOP)saved.rank=all.filter(x=>x.bpm!==r.bpm||same.indexOf(x)<TOP);else mine=null}
 if(mine){
  place=deviceRanks().filter(row=>row.bpm===r.bpm).indexOf(mine);
  if(place<0||place>=TOP)mine=null;
 }
 store();entry=mine;
 stop();done=r;const el=$('#rhythm');el.style.background=INK[0];
 el.innerHTML=`<div class="r-end"><p class="r-sub">${r.ranked?r.name:'연습 (최고 기록에는 넣지 않아요)'} · ${r.bpm} BPM</p><h2>${r.right===r.list.length?'모두 맞혔어요!':'한 판 끝!'}</h2><p class="r-total">${r.score.toLocaleString()}점${fresh?'<span class="r-new">새 최고 기록!</span>':''}</p>
 <dl><div><dt>맞힌 수</dt><dd>${r.right}/${r.list.length}</dd></div><div><dt>최고 기록</dt><dd>${best(r.menu,r.bpm).toLocaleString()}</dd></div><div><dt>최고 연속</dt><dd>${r.max}</dd></div><div><dt>박자 딱!</dt><dd>${r.near}</dd></div></dl>
 ${mine&&!ONLINE.solo?`<div class="r-name"><label for="r-name">랭킹 ${place+1}위!<small>진짜 이름 말고 별명</small></label><input id="r-name" maxlength="8" autocomplete="off" placeholder="나그네" value="${esc(saved.name)}"></div>`:''}<p id="r-class" aria-live="polite"></p><p id="r-attend" aria-live="polite"></p>
 <div class="r-miss" tabindex="0" role="region" aria-label="틀린 문제">${r.miss.length?`<h3>틀린 문제 ${r.miss.length}개</h3><ul>${r.miss.map(i=>`<li>${quiz(i)[2].replace(/</g,'&lt;')}<b>${esc(quiz(i)[3])}</b></li>`).join('')}</ul>`:'<h3>틀린 문제가 없어요. 참 잘했소!</h3>'}</div>
 <div class="r-btns"><button class="go" data-rstart="new">한 판 더</button>${r.miss.length?'<button class="sub" data-rstart="miss">틀린 문제만 다시</button>':''}<button class="sub" id="r-home">메뉴로</button></div></div>`;
 if(course){
  el.querySelector('.r-sub').textContent=course.name+' 복습 · '+r.bpm+' BPM';
  el.querySelector('dl').children[1].innerHTML='<dt>정답률</dt><dd>'+Math.round(100*r.right/r.list.length)+'%</dd>';
 }
 el.scrollTop=0;el.querySelector('.r-btns button').focus({preventScroll:true});
 if(r.right)dispatchEvent(new Event('rhythm-end')); // 하나라도 맞힌 판은 출석이다. 기록은 app.js가 한다
 if(r.ranked&&r.score>0)ONLINE.submit(r,saved.name,t=>{const e=$('#r-class');if(e&&done===r)e.textContent=t});
}
let done=null,entry=null;
function close(){stop();const el=$('#rhythm');el.hidden=true;el.innerHTML='';document.body.style.overflow='';$('#main').inert=$('header').inert=false;if(!calm.matches)$('#main').animate([{opacity:.15},{opacity:1}],{duration:200});
 const target=course&&document.querySelector(`[data-course-beat="${course.key}"]`);course=null;
 (target||$('#to-rhythm'))?.focus({preventScroll:true})}

function back(){ // 휴대폰 뒤로 가기: 놀이 중이면 멈추고, 멈췄거나 끝났으면 메뉴로, 메뉴면 닫는다
 if(run&&run.paused===null)pause();else if(run||document.querySelector('.r-end'))open();else close();
}

/* ---------- 입력 ---------- */
document.addEventListener('change',e=>{if(e.target.id==='r-name')ONLINE.rename(saved.name)});
document.addEventListener('input',e=>{if(e.target.id==='r-name'&&entry){entry.name=saved.name=nick(e.target.value);store()}});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-ropt]');if(b&&e.button===0)answer(+b.dataset.ropt,e.timeStamp)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ropt){if(e.detail===0)answer(+d.ropt,e.timeStamp)} // 자판·보조 기기로 누른 경우
 else if(d.rmenu){saved.menu=d.rmenu;store();paint()}
 else if(d.rbpm){saved.bpm=+d.rbpm;store();paint()}
 else if(d.rstart)start(d.rstart==='miss'?shuffle(done.miss):null,d.rstart==='try');
 else if(d.rours){ours=d.rours==='1';show()}
 else if(d.rtab){tab=+d.rtab;show();$(`[data-rtab="${tab}"]`).focus()}
 else if(b.id==='r-pause')pause();
 else if(b.id==='r-resume')resume();
 else if(b.id==='to-rhythm'||b.id==='r-quit'||b.id==='r-home')open();
 else if(b.id==='r-close')close();
});
document.addEventListener('keydown',e=>{if(!run||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(/^[1-4]$/.test(e.key))answer(e.key-1,e.timeStamp);
 else if(e.key==='Escape'||e.key==='p'){e.preventDefault();run.paused===null?pause():resume()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('pagehide',pause);
addEventListener('resize',()=>{if(run){sizeStage();drawStage(calm.matches?0:beatNow());fit()}});
function preview(ids,bpm){
 course=null;
 const batch=ids.filter(id=>byId.has(id)).slice(0,COUNT);
 if(!batch.length)return;
 if(SPEEDS.includes(bpm))saved.bpm=bpm;
 start(batch);
}
return{board,back,get run(){return run},MENUS,pool,preview,openCourse,coursePool};
})();
