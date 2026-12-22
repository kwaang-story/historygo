// 리듬 모드. 기존 문제 은행(UNITS)의 객관식만 읽어 쓰고, 기존 기록(sillok-quiz-v1)은 읽기만 한다(소리 설정).
const RHYTHM=(()=>{
const KEY='sillok-rhythm-v2', COUNT=10, LEAD=4, ANSWER=5, REVEAL=3, NEAR=.17, AHEAD=.13, SPEEDS=[100,120,140];
const LONG=20;    // 이보다 길면 보여 주는 시간이 4박 → 8박
const TOOLONG=40; // 이보다 길거나 줄바꿈(지문·사료)이 있으면 리듬 모드에서 뺀다
// 문제 은행의 오답은 정답이 아님을 확인해 둔 것이라 그대로 쓰고,
// 정답과 종류나 시대가 어긋난 것만 문제 은행에 이미 나온 이름으로 바꾼다.
const SWAP={
 '0-0':['왕건','이방원','이방과'],
 '0-2':['왕자의 난','계유정난','중종반정'],
 '1-0':['태종','단종','성종'],
 '1-3':['박연','황희','이종무'],
 '2-3':['생육신','사관','암행어사'],
 '4-3':['최명길','김육','이괄'],
 '4-6':['선조','광해군','인조'], // 숙종 초에도 북벌 논의가 있어 뺐다
};
const units=(...n)=>id=>n.includes(+id.split('-')[0]), kind=k=>(id,q)=>q[0]===k;
const MENUS=[
 {k:'all',n:'전체 섞기',d:'모든 시대에서 골고루',icon:'mix',f:()=>true},
 {k:'people',n:'인물',d:'왕, 신하, 장군, 학자',icon:'hangul',f:kind('인물')},
 {k:'event',n:'사건과 제도',d:'싸움, 제도, 책, 발명품',icon:'book',f:kind('사건')},
 {k:'early',n:'조선 전기',d:'태조 ~ 명종',icon:'palace',f:units(0,1,2)},
 {k:'middle',n:'조선 중기',d:'선조 ~ 경종',icon:'ship',f:units(3,4)},
 {k:'late',n:'조선 후기',d:'영조 ~ 철종',icon:'gate',f:units(5,6)}];
const BANK=UNITS.flatMap((u,i)=>u.q.map((q,j)=>[i+'-'+j,q])).filter(([,q])=>q[1]==='c'&&q[2].length<=TOOLONG&&!q[2].includes('\n'));
const pool=m=>BANK.filter(([id,q])=>m.f(id,q)).map(x=>x[0]);
const quiz=id=>{const[u,i]=id.split('-');return UNITS[u].q[i]};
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
 return{best,bpm:SPEEDS.includes(o.bpm)?o.bpm:120,name:nick(o.name),rank:ranks(Array.isArray(o.rank)?o.rank:[]),menu:MENUS.some(m=>m.k===o.menu)?o.menu:'all'}})();
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};
const muted=()=>{try{return!!JSON.parse(localStorage.getItem('sillok-quiz-v1'))?.mute}catch{return false}};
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
function view(){
 return `<section class="wrap" id="rhythm-home"><h2>리듬 모드</h2><p class="soft">박자에 맞춰 ${COUNT}문제! 문제를 보고 먼저 떠올린 다음, 보기가 나오면 골라요.</p>
 <h3 class="r-h">어떤 문제로 할까요?</h3><div class="path r-menus">${MENUS.map(m=>`<button class="unit" data-rmenu="${m.k}">${icon(m.icon)}<div><h3>${m.n}</h3><span>${m.d}</span><span data-rbest="${m.k}"></span></div></button>`).join('')}</div>
 <h3 class="r-h">빠르기</h3><div class="r-speed">${SPEEDS.map((b,i)=>`<button class="sub" data-rbpm="${b}">${['보통','빠르게','아주 빠르게'][i]}<small>${b} BPM</small></button>`).join('')}</div>
 <button class="go r-go" data-rstart="new">시작하기</button>
 <p class="soft"><small>정답 100점, 박자에 딱 맞추면 50점 더! 연속으로 맞히면 최대 50점을 더 받아요. 엽전과 신분은 배움길에서만 올라요.${muted()?' 지금은 소리가 꺼져 있어요. 기록 화면에서 켤 수 있어요.':''}</small></p></section>`;
}
let tab=0,ours=ONLINE.on;
const show=()=>{$('#main').innerHTML=board()};ONLINE.redraw=show;
function board(){
 const both=ONLINE.on?`<div class="tabs pair">${[[1,'우리 반'],[0,'이 기기']].map(([v,n])=>`<button class="sub" data-rours="${v}" aria-pressed="${!!v===ours}">${n}</button>`).join('')}</div>`:'';
 if(ours){queueMicrotask(ONLINE.load);return`<section class="wrap"><h2>리듬 랭킹</h2>${both}${ONLINE.view(MENUS,SPEEDS,saved.name)}</section>`}
 const list=saved.rank.filter(r=>!tab||r.bpm===tab).slice(0,TOP);
 return `<section class="wrap"><h2>리듬 랭킹</h2><p class="soft">이 기기에서 세운 기록의 순위예요. 가족이나 친구와 번갈아 하며 겨뤄 보세요.</p>${both}
 <div class="tabs">${[0,...SPEEDS].map(b=>`<button class="sub" data-rtab="${b}" aria-pressed="${b===tab}">${b?b+' BPM':'모두'}</button>`).join('')}</div>
 ${list.length?`<ol class="board">${list.map((r,i)=>`<li class="g${i+1}"><b>${i+1}</b><div><strong>${esc(r.name||'나그네')}</strong><small class="soft">${MENUS.find(m=>m.k===r.menu).n} · ${r.bpm} BPM${r.day?` · <span style="white-space:nowrap">${r.day.slice(5).split('-').map(Number).join('월 ')}일</span>`:''}</small></div><em>${r.score.toLocaleString()}점</em></li>`).join('')}</ol>`
 :`<div class="hero" style="border-radius:22px;height:260px">${SCENE}</div><h3 style="margin-top:18px">아직 기록이 없어요</h3><p class="soft">배움길에서 리듬 모드를 한 판 하면 여기에 이름이 올라가요.</p>`}</section>`;
}
function paint(){
 document.querySelectorAll('[data-rmenu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rmenu===saved.menu));
 document.querySelectorAll('[data-rbpm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rbpm===saved.bpm));
 document.querySelectorAll('[data-rbest]').forEach(b=>{const v=best(b.dataset.rbest,saved.bpm);b.textContent=v?`최고 ${v.toLocaleString()}점`:'아직 기록 없음'});
}

/* ---------- 한 판 ---------- */
const INK=['#173f8a','#a8281d','#0f6a5b','#6b2f8a','#944600','#0b5f86','#8c1f55','#4a5310'];
const FROM=[['0','-90px','0deg'],['110px','0','12deg'],['0','90px','0deg'],['-110px','0','-12deg'],['80px','-80px','25deg'],['-80px','80px','-25deg']];
let run=null,raf=0,timer=0,last=[];
const beatNow=()=>run?((run.paused??performance.now())-run.start)/run.ms:0;
function start(ids){
 const m=MENUS.find(x=>x.k===saved.menu),ranked=!ids;
 if(!ids){const all=shuffle(pool(m));ids=shuffle([...all.filter(i=>!last.includes(i)),...all.filter(i=>last.includes(i))].slice(0,COUNT));last=ids}
 let from=LEAD;
 const list=ids.map(id=>{const q=quiz(id),P=q[2].length>LONG?8:4,L=P+ANSWER+REVEAL,c={id,q,P,L,from,opts:shuffle([q[3],...(SWAP[id]||q[4])]),done:false};from+=L;return c});
 stop();audioOn();
 run={menu:m.k,name:m.n,bpm:saved.bpm,ms:60000/saved.bpm,ranked,list,beats:from,at:-1,stage:'',score:0,combo:0,max:0,right:0,near:0,miss:[],log:[],paused:null,off:null,next:0,start:performance.now()+400};
 const el=$('#rhythm');el.hidden=false;el.className='';el.style.background=INK[7];document.body.style.overflow='hidden';
 el.innerHTML=`<i class="r-orb" id="r-orb"></i><div class="r-top"><button id="r-pause" aria-label="멈춤">❚❚</button><span id="r-no">준비</span><span id="r-combo"></span><b id="r-score">0점</b></div>
 <div class="r-stage" id="r-stage"><div class="r-count" id="r-count"></div></div><div class="r-info"><div class="r-dots" id="r-dots"></div><div class="r-time" id="r-time" hidden><i id="r-bar"></i></div><p id="r-say" aria-live="polite"></p></div><div class="r-opts" id="r-opts"></div>
 <div class="r-rest" id="r-rest" hidden><h2>잠깐 멈췄어요</h2><button class="go" id="r-resume">계속하기</button><button class="sub" id="r-quit">그만하기</button></div>`;
 $('#main').inert=$('header').inert=true;$('#r-pause').focus({preventScroll:true});
 timer=setInterval(schedule,25);raf=requestAnimationFrame(frame);
}
function stop(){cancelAnimationFrame(raf);clearInterval(timer);hush();run=null}
function frame(){
 const r=run;if(!r||r.paused!==null)return;
 raf=requestAnimationFrame(frame);
 const b=beatNow();
 if(!calm.matches)$('#r-orb').style.transform=`scale(${1+(b>0?.09*Math.exp(-(b%1)*5):0)})`;
 if(b<LEAD){const n=b<0?'':LEAD-Math.floor(b),c=$('#r-count');if(c.textContent!==String(n)){c.textContent=n;c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}return}
 while(r.at<0||b>=r.list[r.at].from+r.list[r.at].L){
  if(r.at>=0&&!r.list[r.at].done)judge(null);
  if(++r.at>=r.list.length)return finish();
  ask();
 }
 const c=r.list[r.at],x=b-c.from;
 if(r.stage==='think'){[...$('#r-dots').children].forEach((d,i)=>d.classList.toggle('on',i<=x));if(x>=c.P)choices()}
 if(!c.done&&x>=c.P+ANSWER)judge(null);
 if(!c.done&&r.stage==='pick'){const left=Math.max(0,1-(x-c.P)/ANSWER);$('#r-bar').style.transform=`scaleX(${calm.matches?Math.ceil(left*ANSWER)/ANSWER:left})`}
 if(!c.out&&x>=c.L-1){c.out=true;$('#r-stage').classList.add('out')}
}
function ask(){
 const r=run,c=r.list[r.at],f=FROM[r.at%FROM.length],s=$('#r-stage');r.stage='think';
 $('#rhythm').style.background=INK[r.at%INK.length];$('#r-no').textContent=`${r.at+1} / ${r.list.length}`;
 $('#r-opts').innerHTML='';$('#r-say').textContent='';$('#r-time').hidden=true;$('#r-dots').hidden=false;$('#r-dots').innerHTML='<i></i>'.repeat(c.P);
 s.className='r-stage';s.style.cssText=`--x:${f[0]};--y:${f[1]};--r:${f[2]};--ox:${['0','-130vw','130vw'][r.at%3]};--oy:${r.at%3?'0':'-110vh'};--fly:${r.ms*.9}ms`;
 const h=document.createElement('h2');h.setAttribute('aria-label',c.q[2]);let n=0;const gap=Math.min(45,r.ms*2/c.q[2].length);
 for(const w of c.q[2].split(' ')){const e=document.createElement('span');e.className='w';e.ariaHidden='true';for(const ch of w){const i=document.createElement('span');i.textContent=ch;i.style.animationDelay=n++*gap+'ms';e.append(i)}h.append(e,' ')}
 s.replaceChildren(h);fit();h.classList.add('in');
}
function choices(){
 const r=run,c=r.list[r.at];r.stage='pick';$('#r-dots').hidden=true;$('#r-time').hidden=false;
 $('#r-opts').replaceChildren(...c.opts.map((t,i)=>{const b=document.createElement('button'),k=document.createElement('i'),s=document.createElement('span');b.dataset.ropt=i;k.textContent=i+1;s.textContent=t;b.append(k,s);return b}));fit();
}
function answer(i,ts){
 const r=run;if(!r||r.paused!==null||r.stage!=='pick')return;const c=r.list[r.at];if(c.done||!c.opts[i])return;
 const now=performance.now(),t=ts<=now&&now-ts<250?ts:now,x=(t-r.start)/r.ms-c.from;
 if(x<c.P||x>=c.P+ANSWER)return;
 judge(i,Math.abs(x-Math.round(x)));
}
function judge(i,gap){ // i가 null이면 시간 초과
 const r=run,c=r.list[r.at],ok=i!==null&&c.opts[i]===c.q[3];c.done=true;r.log.push(ok?gap<=NEAR?2:1:0);let say;
 if(ok){r.combo++;r.right++;r.max=Math.max(r.max,r.combo);const near=gap<=NEAR,plus=Math.min(50,(r.combo-1)*10),p=100+(near?50:0)+plus;if(near)r.near++;r.score+=p;
  say=`정답! +${p}점${near?' 박자까지 딱!':''}`}
 else{r.combo=0;r.miss.push(c.id);say=i===null?'시간 초과!':'아쉬워요!'}
 if(r.stage!=='pick')choices();r.stage='done';
 document.querySelectorAll('[data-ropt]').forEach((b,n)=>{b.disabled=true;b.className=c.opts[n]===c.q[3]?'good1':n===i?'bad':'dim'});
 $('#r-time').hidden=true;$('#r-say').textContent=say;$('#r-score').textContent=r.score.toLocaleString()+'점';$('#r-combo').textContent=r.combo>1?`${r.combo}연속`:'';
 hit(ok);
}
function fit(){ // 글자가 넘치지 않을 때까지 줄인다(움직임의 영향을 받지 않는 크기로 잰다)
 const s=$('#r-stage'),h=s?.querySelector('h2');
 if(h){let z=Math.min(76,innerWidth*.13);const wide=()=>[...h.querySelectorAll('.w')].some(w=>w.offsetWidth>h.clientWidth);do h.style.fontSize=z+'px';while((wide()||h.offsetHeight>s.clientHeight)&&(z-=2)>18)}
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
 const r=run,key=r.menu+'-'+r.bpm,old=best(r.menu,r.bpm),fresh=r.ranked&&r.score>old;if(fresh)saved.best[key]=r.score;
 let mine=null,place=-1;if(r.ranked&&r.score>0){const d=new Date();mine={name:saved.name,score:r.score,menu:r.menu,bpm:r.bpm,day:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const all=[...saved.rank,mine].sort((x,y)=>y.score-x.score),same=all.filter(x=>x.bpm===r.bpm);place=same.indexOf(mine);if(place<TOP)saved.rank=all.filter(x=>x.bpm!==r.bpm||same.indexOf(x)<TOP);else mine=null}
 store();entry=mine;
 stop();done=r;const el=$('#rhythm');el.style.background=INK[0];
 el.innerHTML=`<div class="r-end"><h2>${r.right===r.list.length?'모두 맞혔어요!':'한 판 끝!'}</h2><p>${r.ranked?r.name:'틀린 문제만 다시'} · ${r.bpm} BPM</p><p class="r-total">${r.score.toLocaleString()}점</p>${fresh?'<p class="r-new">새 최고 기록!</p>':''}
 ${mine?`<div class="r-name"><label for="r-name">${r.bpm} BPM 랭킹 ${place+1}위! 별명을 적어 주세요</label><input id="r-name" maxlength="8" autocomplete="off" placeholder="나그네" value="${esc(saved.name)}"><small>진짜 이름 대신 별명을 써요. 적는 대로 저장돼요.</small></div>`:''}
 <dl><div><dt>맞힌 수</dt><dd>${r.right}/${r.list.length}</dd></div><div><dt>최고 기록</dt><dd>${best(r.menu,r.bpm).toLocaleString()}점</dd></div><div><dt>최고 연속</dt><dd>${r.max}</dd></div><div><dt>박자 딱!</dt><dd>${r.near}</dd></div></dl>
 <p id="r-class" aria-live="polite"></p>
 ${r.ranked?'':'<p>다시 풀기 점수는 최고 기록에 넣지 않아요.</p>'}
 <div class="r-btns">${r.miss.length?'<button class="go" data-rstart="miss">틀린 문제만 다시</button>':''}<button class="go" data-rstart="new">한 판 더</button><button class="sub" id="r-home">메뉴로</button></div>
 ${r.miss.length?`<h3>틀린 문제 ${r.miss.length}개</h3><ul>${r.miss.map(i=>`<li>${quiz(i)[2].replace(/</g,'&lt;')}<b>${quiz(i)[3]}</b></li>`).join('')}</ul>`:''}</div>`;
 el.scrollTop=0;el.querySelector('.r-btns button').focus({preventScroll:true});
 if(r.ranked&&r.score>0)ONLINE.submit(r,saved.name,t=>{const e=$('#r-class');if(e&&done===r)e.textContent=t});
}
let done=null,entry=null;
function close(){stop();const el=$('#rhythm');el.hidden=true;el.innerHTML='';document.body.style.overflow='';$('#main').inert=$('header').inert=false;paint();$('[data-rstart]')?.focus({preventScroll:true})}

/* ---------- 입력 ---------- */
document.addEventListener('change',e=>{if(e.target.id==='r-name')ONLINE.rename(saved.name)});
document.addEventListener('input',e=>{if(e.target.id==='r-name'&&entry){entry.name=saved.name=nick(e.target.value);store()}});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-ropt]');if(b&&e.button===0)answer(+b.dataset.ropt,e.timeStamp)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ropt){if(e.detail===0)answer(+d.ropt,e.timeStamp)} // 자판·보조 기기로 누른 경우
 else if(d.rmenu){saved.menu=d.rmenu;store();paint()}
 else if(d.rbpm){saved.bpm=+d.rbpm;store();paint()}
 else if(d.rstart)start(d.rstart==='miss'?shuffle(done.miss):null);
 else if(d.rours){ours=d.rours==='1';show()}
 else if(d.rtab){tab=+d.rtab;show();$(`[data-rtab="${tab}"]`).focus()}
 else if(b.id==='r-pause')pause();
 else if(b.id==='r-resume')resume();
 else if(b.id==='r-quit'||b.id==='r-home')close();
});
document.addEventListener('keydown',e=>{if(!run||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(/^[1-4]$/.test(e.key))answer(e.key-1,e.timeStamp);
 else if(e.key==='Escape'||e.key==='p'){e.preventDefault();run.paused===null?pause():resume()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('pagehide',pause);
addEventListener('resize',()=>{if(run)fit()});
return{view,paint,board,get run(){return run},MENUS,pool,SWAP};
})();
