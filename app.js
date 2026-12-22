{
const $=s=>document.querySelector(s), ROUND=15, SECONDS=300, KEY='sillok-quiz-v1', STEP=50, DAYS=100, DROP=5; // 엽전 50닢 = 1단계, 100단계, 하루 빠지면 5단계 하락
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dnum=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const Q=id=>{const[u,i]=id.split('-');return UNITS[u]?.q[i]};
const ALL=UNITS.flatMap((u,i)=>u.q.map((_,j)=>i+'-'+j));
const MIX=UNITS.length;

const dayNo=b=>b?Math.max(1,dnum(day())-dnum(b)+1):1;
const cap=b=>STEP*Math.min(DAYS,dayNo(b)); // 하루에 한 단계씩만 앞서 갈 수 있다

/* ---------- 저장: 이 기기 + 계정(비공개) ---------- */
const int=(v,max=1e9)=>Math.max(0,Math.min(max,Math.floor(Number(v))||0));
function clean(o){ // 저장된 값은 모양을 확인하고 쓴다
 o=o&&typeof o==='object'?o:{};
 const s={rev:int(o.rev),uid:typeof o.uid==='string'?o.uid:'',xp:int(o.xp),coin:int(o.coin),streak:int(o.streak),best:int(o.best),charm:int(o.charm,3),last:/^\d{4}-\d\d-\d\d$/.test(o.last)?o.last:'',mute:!!o.mute,days:{},seen:{},stars:{},own:[],wear:[]};
 for(const[k,v]of Object.entries(o.days||{}))if(/^\d{4}-\d\d-\d\d$/.test(k))s.days[k]=int(v);
 for(const[k,v]of Object.entries(o.seen||{}))if(Q(k)&&Array.isArray(v))s.seen[k]=[int(v[0]),int(v[1]),v[2]?1:0];
 for(let i=0;i<=MIX;i++)s.stars[i]=int(o.stars?.[i],3);
 for(const k of Object.keys(ITEMS)){if(o.own?.includes?.(k))s.own.push(k);if(o.wear?.includes?.(k)&&o.own?.includes?.(k))s.wear.push(k)}
 // 100일 프로젝트: begin 시작한 날, grow 신분을 올린 엽전. 예전 저장에는 없으므로 푼 판 수로 옮겨 준다
 s.begin=/^\d{4}-\d\d-\d\d$/.test(o.begin)?o.begin:o.grow===undefined?Object.keys(s.days).sort()[0]||'':'';
 s.grow=o.grow===undefined?Math.min(s.begin?cap(s.begin):0,Math.max(s.coin,STEP*Object.values(s.days).reduce((a,b)=>a+b,0))):int(o.grow,STEP*DAYS);
 return s;
}
let S; try{S=clean(JSON.parse(localStorage.getItem(KEY)))}catch{S=clean()}
let ref=null,ready=false,uid='',busy=false,again=false;
function local(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
async function push(){
 if(!ref||!ready)return; if(busy){again=true;return}
 busy=true;try{await ref.set(JSON.parse(JSON.stringify(S)))}catch(e){console.warn('계정 저장 실패',e)}
 busy=false;if(again){again=false;push()}
}
function save(){S.rev++;S.uid=uid||S.uid;local();push()}
async function connect(){
 try{
  const [db,user]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);
  if(!db||!user)return; uid=await user.id(); if(!uid)return;
  ref=db.collection('data/users/'+uid).doc('progress');
  ref.onSnapshot(snap=>{
   if(snap.metadata?.fromCache)return;
   const first=!ready;ready=true;
   const other=first&&S.uid&&S.uid!==uid; // 같은 기기를 쓰던 다른 사람의 기록은 섞지 않는다
   if(snap.exists){const r=clean(snap.data());
    if(other||r.rev>S.rev){S=r;S.uid=uid;local();if(!R)render();return}
    if(first&&S.rev>r.rev)push();
   }else if(other){S=clean();S.uid=uid;local();if(!R)render()}
   else if(first&&S.rev){S.uid=uid;local();push()}
  },e=>console.warn(e));
 }catch(e){console.warn(e)}
}

/* ---------- 신분과 연속 기록 ---------- */
function rank(g){ // 모은 엽전 → 신분과 단계
 const n=Math.min(DAYS,Math.floor(g/STEP)+1);let k=n,i=0;while(k>RANKS[i].steps)k-=RANKS[i++].steps;
 return{n,i,k,name:`${RANKS[i].n} ${k}단계`};
}
const isDone=()=>S.grow>=STEP*DAYS;
function missed(){ // 지난번 뒤로 빠진 날: 부적으로 막은 날과 막지 못한 날
 const m=S.last?Math.max(0,dnum(day())-dnum(S.last)-1):0,used=Math.min(m,S.charm);return{used,lost:m-used};
}
const growNow=()=>isDone()?S.grow:Math.max(0,S.grow-missed().lost*DROP*STEP); // 보여 줄 때 계산하고, 한 판을 마칠 때 저장한다
function streakNow(){ // 부적으로 지킬 수 있으면 아직 살아 있는 기록
 if(!S.last)return 0;const miss=dnum(day())-dnum(S.last)-1;return miss<=S.charm?S.streak:0;
}
function attend(){
 const t=day(),out={first:!S.days[t],week:false,used:0};
 if(out.first){const m=missed();S.grow=growNow();out.used=m.used;S.charm-=m.used;
  S.streak=S.last&&!m.lost?S.streak+1:1;if(!S.begin)S.begin=t;
  S.last=t;out.week=S.streak%7===0;S.best=Math.max(S.best,S.streak)}
 S.days[t]=(S.days[t]||0)+1;return out;
}

/* ---------- 소리 ---------- */
let ac;function beep(...f){if(S.mute)return;try{ac??=new AudioContext();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.26)})}catch{}}

/* ---------- 화면 ---------- */
let view='path',month=0;
const starRow=n=>`<div class="stars" role="img" aria-label="별 3개 중 ${n}개">${[1,2,3].map(i=>star(i<=n)).join('')}</div>`;
function nextUnit(){for(let s=0;s<3;s++)for(let i=0;i<=MIX;i++)if((S.stars[i]||0)<=s)return i;return MIX}
const unitName=i=>i===MIX?'실록 종합 한 판':UNITS[i].name;
function render(){
 $('#fire').innerHTML=FIRE+`<span aria-label="연속 ${streakNow()}일">${streakNow()}일</span>`;
 $('#purse').innerHTML=COIN+`<span aria-label="상평통보 ${S.coin}닢">${S.coin.toLocaleString()}닢</span>`;
 for(const v of['rank','time','path','log','shop'])$('#n-'+v).setAttribute('aria-current',v===view);
 $('#main').innerHTML={rank:RHYTHM.board,time:vTime,path:vPath,log:vLog,shop:vShop}[view]();if(view==='path')RHYTHM.paint();
}
function vPath(){
 const g=growNow(),lv=rank(g),l=lv.i,n=nextUnit(),done=S.days[day()]||0,fin=isDone(),{used,lost}=missed(),full=g>=cap(S.begin);
 const pc=fin||full?100:g%STEP/STEP*100;
 const tell=fin?'100일 프로젝트를 완주했어요!':done?(full?'오늘 오를 만큼 다 올랐어요. 내일 또 만나요!':`다음 단계까지 ${STEP-g%STEP}닢`):lost?`${lost}일 빠져서 ${rank(S.grow).n>lv.n?`${rank(S.grow).n-lv.n}단계 내려갔어요`:'연속 기록이 끊겼어요'}. 다시 올라가 봐요!`:used?'빠진 날은 부적이 지켜 주었어요. 오늘도 한 판!':S.last?`오늘 빠지면 ${DROP}단계 내려가요`:'하루 한 판이면 한 단계씩 올라가요';
 return `<div class="hero">${SCENE}${hero(l,S.wear,'me')}<div class="call"><small>100일 프로젝트 ${Math.min(DAYS,dayNo(S.begin))}일째</small><h2>나는 ${lv.name}!</h2><div class="bar"><i style="width:${pc}%"></i></div>
 <small class="${lost&&!done&&!fin?'warn':''}">${tell}</small>
 <div class="two-go"><button class="go" data-unit="${n}">${done?'5분 더 풀기':'오늘의 5분'}</button><button class="sub" id="to-rhythm">리듬 모드</button></div></div></div>
 <div class="ranks"><ol class="wrap">${RANKS.map((r,i)=>`<li class="${i<=l?'on':''} ${i===l?'now':''}">${hero(i)}<b>${r.n}</b><small>1~${r.steps}단계</small></li>`).join('')}</ol><div class="wrap"><div class="road" role="img" aria-label="100단계 중 ${lv.n}단계">${RANKS.map((r,i)=>`<div style="flex:${r.steps}"><i style="width:${i<l?100:i>l?0:lv.k/r.steps*100}%"></i></div>`).join('')}</div><p class="row"><span>100단계 중 <b>${lv.n}단계</b></span>${fin?'<button class="sub" id="anew">새 100일 시작하기</button>':`<span>엽전 ${STEP}닢마다 한 단계</span>`}</p></div></div>
 <section class="wrap"><h2>실록 배움길</h2><p class="soft">한 판은 5분, 최대 ${ROUND}문제예요. 80% 이상 맞히면 별을 하나 받아요.</p>
 <div class="path">${[...UNITS,{name:unitName(MIX),kings:'모든 시대',years:'1392~1863',icon:'mix'}].map((u,i)=>`<button class="unit ${i===n?'next':''}" data-unit="${i}">${icon(u.icon)}<div><h3>${u.name}${i===n?'<em>다음 차례</em>':''}</h3><span>${u.kings}</span><span>${u.years}년</span>${starRow(S.stars[i]||0)}</div></button>`).join('')}</div>
 <p class="soft" style="margin-top:20px"><small>신분 오르기는 놀이예요. 실제 조선에서는 태어난 집안에 따라 신분이 정해져 바꾸기가 아주 어려웠어요.</small></p></section>${RHYTHM.view()}`;
}
function vTime(){
 return `<section class="wrap"><h2>조선 연표</h2><p class="soft" style="margin-bottom:18px">퀴즈에 나오는 큰 사건을 일어난 순서대로 모았어요.</p>${UNITS.map((u,i)=>`<div class="era"><div class="who">${icon(u.icon)}<div><h3>${u.name}</h3><small class="soft">${u.kings}<br>${u.years}년</small></div></div><ol>${TIMELINE[i].map(([y,t])=>`<li><b>${y}년</b><span>${t}</span></li>`).join('')}</ol><button class="sub" data-unit="${i}">이 시대 문제 풀기</button></div>`).join('')}</section>`;
}
const wrongs=()=>ALL.filter(i=>S.seen[i]?.[2]);
const answer=q=>q[1]==='c'?q[3]:q[1]==='o'?(q[3]?'O':'X'):q[1]==='s'?q[3].join(' → '):q[3].map(p=>p.join(' – ')).join(', ');
function vLog(){
 const now=new Date(),m=new Date(now.getFullYear(),now.getMonth()+month,1),y=m.getFullYear(),mo=m.getMonth(),len=new Date(y,mo+1,0).getDate();
 let c='일월화수목금토'.split('').map(d=>`<div class="h">${d}</div>`).join('')+'<div></div>'.repeat(m.getDay());
 for(let d=1;d<=len;d++){const k=day(new Date(y,mo,d)),n=S.days[k];c+=`<div class="${n?'d':''} ${k===day()?'t':''}" ${n?`title="${n}판"`:''}>${n?BIGCOIN:''}<span>${d}</span></div>`}
 const cat=['시대','사건','인물'].map(k=>{let a=0,b=0;for(const i in S.seen)if(Q(i)[0]===k){a+=S.seen[i][0];b+=S.seen[i][0]+S.seen[i][1]}return[k,b?Math.round(a/b*100):0,b]});
 const w=wrongs(),plays=Object.values(S.days).reduce((a,b)=>a+b,0);
 return `<section class="wrap"><div class="row"><h2>나의 기록</h2><button class="sub" id="mute">${S.mute?'소리 켜기':'소리 끄기'}</button></div>
 <div class="nums"><div><b>${streakNow()}</b>연속 일수</div><div><b>${S.best}</b>최고 연속</div><div><b>${plays}</b>푼 판</div><div><b>${rank(growNow()).n}</b>100단계 중</div></div>
 <div class="two"><div><div class="row"><button class="sub" id="prev" aria-label="이전 달">◀</button><h3>${y}년 ${mo+1}월</h3><button class="sub" id="next" aria-label="다음 달" ${month>=0?'disabled':''}>▶</button></div><div class="cal">${c}</div></div>
 <div><h3>무엇을 잘 알고 있나요?</h3>${cat.map(([k,p,b])=>`<div class="skill"><div class="row"><span>${k}</span><span>${b?`정답률 ${p}%`:'아직 기록이 없어요'}</span></div><div class="bar"><i style="width:${p}%"></i></div></div>`).join('')}
 <p style="margin-top:18px">전체 ${ALL.length}문제 가운데 <b>${Object.keys(S.seen).length}문제</b>를 만나 보았어요.</p></div></div>
 <div class="row" style="margin-top:34px"><h2>오답 노트</h2>${w.length?`<button class="go" data-unit="wrong" style="font-size:18px">다시 풀기</button>`:''}</div>
 ${w.length?`<p class="soft" style="margin-bottom:10px">맞히면 노트에서 사라져요. 지금 ${w.length}문제 남았어요.</p>`+w.map(i=>{const q=Q(i);return`<details><summary>${q[2]}</summary><p><b>${answer(q)}</b></p><p>${q.at(-1)}</p></details>`}).join(''):'<p class="soft">틀린 문제가 없어요. 문제를 풀다가 틀리면 여기에 모아 둘게요.</p>'}</section>`;
}
function vShop(){
 const b=(id,p,own,on)=>own?`<button class="sub" data-wear="${id}">${on?'벗어 두기':'꾸미기'}</button>`:`<button data-buy="${id}" ${S.coin<p?'disabled':''}>${COIN} ${p}닢${S.coin<p?` (${p-S.coin}닢 더 필요)`:'에 사기'}</button>`;
 return `<section class="wrap"><h2>한양 장터</h2><p class="soft">상평통보는 숙종 때인 1678년부터 널리 쓰인 동전이에요. 문제를 풀어 모은 엽전으로 물건을 사 보세요.</p>
 <div class="shop"><div class="good">${CHARM}<div><h3>연속 부적 (${S.charm}/3장)</h3><p>하루 빠져도 연속 기록과 신분을 지켜 줘요. 빠진 날마다 한 장씩 저절로 쓰여요.</p>${S.charm>=3?'<button disabled>가득 찼어요</button>':b('charm',80)}</div></div>
 ${Object.entries(ITEMS).map(([k,i])=>`<div class="good"><svg viewBox="${i.v}" aria-hidden="true">${i.a}</svg><div><h3>${i.n}</h3><p>${i.d}</p>${b(k,i.p,S.own.includes(k),S.wear.includes(k))}</div></div>`).join('')}</div>
 <div class="hero" style="border-radius:22px;margin-top:20px;height:300px">${SCENE}${hero(rank(growNow()).i,S.wear,'me').replace('class="me"','class="me" style="left:50%;bottom:4px;height:90%;transform:translateX(-50%)"')}</div>
 <h2 style="margin-top:28px">엽전 모으는 법</h2><p>한 번에 맞히면 2닢, 다시 풀어 맞히면 1닢, 한 판을 마치면 10닢, 그날 첫 판에는 20닢을 더 받아요. 7일 연속마다 50닢 선물이 있어요. 장터에서 엽전을 써도 신분은 내려가지 않아요.</p>
 <h2 style="margin-top:28px">신분 오르는 법</h2><p>엽전 50닢을 얻을 때마다 한 단계 올라요. 하루에 한 판이면 한 단계쯤 오르고, 100일을 채우면 왕 15단계로 완주해요. 하루 빠질 때마다 5단계 내려가지만, 한 판을 더 풀면 따라잡을 수 있어요. 시작한 날부터 센 날짜보다 앞서 오를 수는 없어요.</p></section>`;
}

/* ---------- 한 판 ---------- */
let R=null,tick=null,cur=null;
function pick(u){
 const pool=u==='wrong'?wrongs():u===MIX?ALL:ALL.filter(i=>+i.split('-')[0]===u);
 const score=i=>{const s=S.seen[i];return(s?s[2]?0:2+Math.min(3,s[0]):1)+Math.random()*1.500};
 return shuffle(pool.map(i=>[score(i),i]).sort((a,b)=>a[0]-b[0]).slice(0,ROUND).map(x=>x[1]));
}
function start(u){const ids=pick(u);if(!ids.length)return;
 R={u,queue:ids,total:ids.length,at:0,left:SECONDS,res:{},state:'q'};open()}
function open(){
 $('#play').hidden=false;document.body.style.overflow='hidden';
 $('#play').innerHTML=`<div class="top wrap"><button class="sub" id="x" aria-label="그만하기">✕</button><div class="bar" role="progressbar" aria-label="진행"><i id="pg"></i></div><span class="clock" id="clock"></span></div><div class="body" id="body"></div><div id="fb" aria-live="polite"></div>`;
 clearInterval(tick);let last=Date.now();
 tick=setInterval(()=>{const n=Date.now(),d=(n-last)/1000;last=n;if(!document.hidden&&!$('#quit').open&&R)R.left=Math.max(0,R.left-Math.min(d,2));clock()},250);
 clock();ask();
}
function clock(){const e=$('#clock');if(!e||!R)return;const s=Math.ceil(R.left);e.textContent=s?`${s/60|0}:${String(s%60).padStart(2,'0')}`:'마지막 문제'}
function ask(){
 const id=R.queue[R.at],q=Q(id),again=R.at>=R.total;R.state='q';
 $('#pg').style.width=R.at/R.queue.length*100+'%';$('#fb').innerHTML='';
 cur={id,q,again,miss:0,sel:null,seq:[],hit:0};
 let o='';
 if(q[1]==='c'){cur.list=shuffle([q[3],...q[4]]);o=`<div class="opts">${cur.list.map((t,i)=>`<button data-c="${i}"><span class="k">${i+1}</span>${t}</button>`).join('')}</div>`}
 if(q[1]==='o'){cur.list=[true,false];o=`<div class="opts ox"><button data-c="0" style="color:var(--blue)" aria-label="맞다">O</button><button data-c="1" style="color:var(--no)" aria-label="아니다">X</button></div>`}
 if(q[1]==='s'){do cur.list=shuffle(q[3]);while(cur.list.join()===q[3].join());o=`<div class="opts">${cur.list.map((t,i)=>`<button data-s="${i}"><span class="k"></span>${t}</button>`).join('')}</div><button class="go" id="check" disabled style="margin-top:20px;width:100%">순서 확인</button>`}
 if(q[1]==='m'){cur.a=shuffle([0,1,2,3]);cur.b=shuffle([0,1,2,3]);o=`<div class="opts pair">${[0,1,2,3].map(i=>`<button data-m="a${cur.a[i]}">${q[3][cur.a[i]][0]}</button><button data-m="b${cur.b[i]}">${q[3][cur.b[i]][1]}</button>`).join('')}</div>`}
 $('#body').innerHTML=`<div class="q pop"><span class="tag ${q[0]}">${q[0]}</span>${again?' <span class="soft">다시 풀어 봐요</span>':''}<h2 tabindex="-1">${q[2]}</h2>${o}</div>`;$('#body').scrollTop=0;
}
function judge(ok){
 R.state='fb';const{id,q,again}=cur;
 document.querySelectorAll('#body button').forEach(b=>b.disabled=true);if($('#check'))$('#check').remove();
 if(!again){R.res[id]=ok?2:0;if(!ok)R.queue.push(id)}else if(ok)R.res[id]=1;
 ok?beep(660,880):beep(240,200);
 $('#pg').style.width=(R.at+1)/R.queue.length*100+'%';
 $('#fb').innerHTML=`<div class="fb ${ok?'':'x'}"><div class="wrap"><div><h3>${ok?['얼씨구, 맞았어요!','참 잘했소!','정답이오!'][Math.random()*3|0]:'아쉬워요!'}</h3>${ok||q[1]==='m'?'':`<p><b>정답: ${answer(q)}</b></p>`}<p>${q.at(-1)}</p></div><button class="go" id="cont">계속</button></div></div>`;
 $('#cont').focus({preventScroll:true});
}
function advance(){if(!R||R.state!=='fb')return;R.at++;if(R.left<=0||R.at>=R.queue.length)finish();else ask()}
function tap(b){
 if(!R||R.state!=='q'||b.disabled)return;const{q}=cur;
 if(b.dataset.c){const v=cur.list[b.dataset.c],ok=v===q[3];b.classList.add(ok?'good1':'bad');if(!ok)document.querySelector(`[data-c="${cur.list.indexOf(q[3])}"]`).classList.add('good1');judge(ok)}
 else if(b.dataset.s){const i=+b.dataset.s,p=cur.seq.indexOf(i);p<0?cur.seq.push(i):cur.seq.splice(p,1);
  document.querySelectorAll('[data-s]').forEach(e=>{const n=cur.seq.indexOf(+e.dataset.s);e.classList.toggle('sel',n>=0);e.firstChild.textContent=n<0?'':n+1});$('#check').disabled=cur.seq.length<4}
 else if(b.dataset.m){const[k,n]=b.dataset.m;
  if(cur.sel&&cur.sel.dataset.m[0]!==k){const a=cur.sel;a.classList.remove('sel');cur.sel=null;
   if(a.dataset.m[1]===n){for(const e of[a,b]){e.classList.add('good1');e.disabled=true}beep(700);if(++cur.hit===4)judge(cur.miss<2)}
   else{cur.miss++;beep(240);for(const e of[a,b]){e.classList.add('bad');setTimeout(()=>e.classList.remove('bad'),500)}}}
  else{cur.sel?.classList.remove('sel');cur.sel=cur.sel===b?null:b;cur.sel?.classList.add('sel')}}
}
function checkOrder(){const ok=cur.seq.every((i,n)=>cur.list[i]===cur.q[3][n]);document.querySelectorAll('[data-s]').forEach(e=>{const n=cur.seq.indexOf(+e.dataset.s);e.classList.remove('sel');e.classList.add(cur.list[+e.dataset.s]===cur.q[3][n]?'good1':'bad')});judge(ok)}
function finish(){
 clearInterval(tick);const r=R,ids=Object.keys(r.res),first=ids.filter(i=>r.res[i]===2).length,second=ids.filter(i=>r.res[i]===1).length,was=rank(growNow()),fin0=isDone();
 for(const i of ids){const s=S.seen[i]??=[0,0,0],ok=r.res[i]===2;s[ok?0:1]++;s[2]=ok?0:1}
 const a=attend(),coins=first*2+second+10+(a.first?20:0)+(a.week?50:0);
 S.coin+=coins;S.grow=Math.max(S.grow,Math.min(cap(S.begin),S.grow+coins));
 const enough=first/r.total>=.8,got=typeof r.u==='number'&&enough&&(S.stars[r.u]||0)<3;if(got)S.stars[r.u]=(S.stars[r.u]||0)+1;
 const lv=rank(S.grow),now=lv.i,up=now>was.i,step=lv.n-was.n,fin=isDone()&&!fin0,full=S.grow>=cap(S.begin);R=null;save();beep(...(up||fin?[523,659,784,1047]:[523,659,784]));
 const miss=ids.filter(i=>r.res[i]!==2);
 $('#play').innerHTML=`<div class="body"><div class="end">${hero(now,S.wear,'pop')}<h2>${fin?'100일 프로젝트 완주!':up?`이제 ${RANKS[now].n}이 되었어요!`:step>0?`${lv.name}로 올랐어요!`:'한 판 끝! 수고했소'}</h2>
 ${up?`<p class="up">${RANKS[now].d}</p>`:''}<div class="nums"><div><b>${first}/${ids.length}</b>한 번에 정답</div><div><b>+${coins}</b>상평통보</div><div><b>${step>0?'+'+step:lv.n}</b>${step>0?'단계 상승':'지금 단계'}</div></div>
 <p>${[`연속 ${S.streak}일째 공부했어요.`,a.first?'오늘의 첫 판 선물 20닢을 받았어요.':'',a.week?'7일 연속 선물 50닢도 받았어요!':'',a.used?`부적 ${a.used}장이 연속 기록을 지켜 주었어요.`:'',got?`'${unitName(r.u)}' 별을 하나 얻었어요.`:'',fin||fin0?'':full?'오늘 오를 만큼 다 올랐어요. 남은 엽전은 장터에서 써요.':`다음 단계까지 ${STEP-S.grow%STEP}닢 남았어요.`].filter(Boolean).join(' ')}</p>
 ${miss.length?`<ul>${miss.map(i=>`<li>${Q(i)[2]}<br><b style="color:var(--ok)">${answer(Q(i))}</b></li>`).join('')}</ul>`:''}
 <button class="go" id="home" style="margin-top:14px">돌아가기</button></div></div>`;$('#home').focus({preventScroll:true});
}
function close(){clearInterval(tick);R=null;$('#play').hidden=true;$('#play').innerHTML='';document.body.style.overflow='';render()}

/* ---------- 누르기와 자판 ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id.startsWith('n-')){view=b.id.slice(2);month=0;render();scrollTo(0,0)}
 else if(b.id==='to-rhythm')$('#rhythm-home').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 else if(d.unit)start(d.unit==='wrong'?'wrong':+d.unit);
 else if(d.c||d.s||d.m)tap(b);
 else if(b.id==='check')checkOrder();
 else if(b.id==='cont')advance();
 else if(b.id==='x')$('#quit').showModal();
 else if(b.id==='q-stay')$('#quit').close();
 else if(b.id==='q-leave'){$('#quit').close();close()}
 else if(b.id==='home')close();
 else if(b.id==='prev'||b.id==='next'){month+=b.id==='prev'?-1:1;render()}
 else if(b.id==='anew'){S.grow=0;S.begin=S.days[day()]?day():'';save();render();scrollTo(0,0)}
 else if(b.id==='mute'){S.mute=!S.mute;save();render()}
 else if(d.buy){const k=d.buy,p=k==='charm'?80:ITEMS[k].p;if(S.coin<p)return;S.coin-=p;if(k==='charm')S.charm++;else{S.own.push(k);S.wear.push(k)}save();beep(784,1047);render()}
 else if(d.wear){const i=S.wear.indexOf(d.wear);i<0?S.wear.push(d.wear):S.wear.splice(i,1);save();render()}
});
document.addEventListener('keydown',e=>{if(!R||$('#quit').open||e.repeat||e.ctrlKey||e.metaKey)return;
 if(/^[1-4]$/.test(e.key)){const b=document.querySelector(`[data-c="${e.key-1}"],[data-s="${e.key-1}"]`);if(b)tap(b)}
 else if(/^[oxOX]$/.test(e.key)&&cur.q[1]==='o')tap(document.querySelector(`[data-c="${/o/i.test(e.key)?0:1}"]`));
 else if(e.key==='Escape')$('#quit').showModal()});
const hot=window.claude?.hot;
function boot(d){render();if(d?.R?.queue?.every(Q)){R=d.R;if(R.state==='fb')R.at++;R.at>=R.queue.length?finish():open()}else if(['rank','time','log','shop'].includes(d?.view)){view=d.view;render()}connect()}
hot?.snapshot?.(()=>({R,view}));
hot?.ready?hot.ready(boot):boot(hot?.data);
}
