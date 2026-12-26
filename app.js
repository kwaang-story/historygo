{
const $=s=>document.querySelector(s), ROUND=15, SECONDS=300, KEY=PROFILES.key('sillok-quiz-v1');
const STEP=50, ROUND_REWARD=10, DAILY_REWARD=40, WEEK_REWARD=50, RHYTHM_REWARD=10;
const isWeek=n=>n>0&&n%7===0,isGift=n=>isWeek(n)||n===3||n===30; // 출석 선물이 있는 연속 일수
const DAYS=RANKS.reduce((sum,r)=>sum+r.steps,0);
const DAILY_GROWTH=STEP*2, PIECES=6, PUZZLE_REWARD=100;
const PUZZLES=[ // 모두 국립중앙박물관 공공누리 제1유형. 출처를 밝히는 조건이라 화면에 work와 relic(박물관 소장품 주소 번호)으로 출처를 꼭 적는다
 {id:'jakhodo',name:'작호도',ext:'webp',width:840,height:1399,work:'호랑이와 까치',relic:8450},
 {id:'seodangdo',name:'서당도',ext:'webp',width:1100,height:1283,work:'김홍도, 서당',relic:552},
 {id:'ilwolobongdo',name:'일월오봉도',ext:'webp',width:1200,height:1070,work:'일월오봉병',relic:183954},
 {id:'inwangjesaekdo',name:'인왕제색도',ext:'webp',width:1400,height:800,work:'정선, 인왕제색도',relic:36549667}
];
const PLAYER_KEY=PROFILES.key('sillok-player-v1'), NAME_LIMIT=16, SPEED_LIMIT=10;
const NAV={rank:RHYTHM.board,time:vTime,path:vPath,pick:vPick,sillok:vSillok,log:vLog,shop:vShop,puzzle:vPuzzle,speed:vSpeed};
const PARENT={speed:'rank',puzzle:'path',sillok:'path',pick:'path'}; // 메뉴에 없는 화면과 그 위 화면
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dnum=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
// 기존 문제는 오답 노트, 이어 풀기, 다른 과정과 리듬에서 계속 사용한다.
// 기존 600문항은 오답과 이어 풀기용으로 보존한다. 바뀐 문항은 새 번호만 쓴다.
const editorial=GRADE4;
const Q=id=>{const[u,i]=id.split('-');return UNITS[u]?.q[i]??STORY[id]?.q??editorial[id]?.q??RETIRED_GRADE4[id]};
const ALL=UNITS.flatMap((u,i)=>u.q.map((_,j)=>i+'-'+j)).filter(id=>
 Q(id)&&(typeof QUESTION_META==='undefined'||QUESTION_META[id]?.모드!=='리듬'));
// 실록 새 판에서만 검토본을 뽑는다. 전체 목록에는 예전 오답도 남긴다.
const storyIds=Object.keys(editorial);
ALL.push(...Object.keys(STORY),...Object.keys(RETIRED_GRADE4),...storyIds.filter(id=>!STORY[id]));
const MIX=UNITS.length;

const dayNo=b=>b?Math.max(1,dnum(day())-dnum(b)+1):1;
const growthLeft=()=>DAILY_GROWTH-(S.growthDay===day()?S.dailyGrowth:0);

/* ---------- 저장: 이 기기 + 계정(비공개) ---------- */
const int=(v,max=1e9)=>Math.max(0,Math.min(max,Math.floor(Number(v))||0));
function migrateGrowth(g){
 // 예전과 같은 신분에서 시작하도록 각 신분 안에서의 진행 비율을 옮긴다.
 let oldStart=0,start=0;
 for(const [i,steps] of [5,30,20,30,15].entries()){
  const end=oldStart+steps*STEP;
  if(g<end)return start+Math.floor((g-oldStart)*RANKS[i].steps/steps);
  oldStart=end;
  start+=RANKS[i].steps*STEP;
 }
 return DAYS*STEP;
}
function clean(o){ // 저장된 값은 모양을 확인하고 쓴다
 o=o&&typeof o==='object'?o:{};
 const s={rev:int(o.rev),uid:typeof o.uid==='string'?o.uid:'',xp:int(o.xp),coin:int(o.coin),streak:int(o.streak),best:int(o.best),charm:int(o.charm,3),last:/^\d{4}-\d\d-\d\d$/.test(o.last)?o.last:'',mute:!!o.mute,course:COURSES.some(c=>c.key===o.course)?o.course:'',days:{},seen:{},stars:{},own:[],wear:[]};
 for(const[k,v]of Object.entries(o.days||{}))if(/^\d{4}-\d\d-\d\d$/.test(k))s.days[k]=int(v);
 for(const[k,v]of Object.entries(o.seen||{}))if(/^\d+-\d+$/.test(k)&&Q(k)!==undefined&&Array.isArray(v))s.seen[k]=[int(v[0]),int(v[1]),v[2]?1:0];
 for(let i=0;i<=MIX;i++)s.stars[i]=int(o.stars?.[i],3);
 for(const k of Object.keys(ITEMS)){if(o.own?.includes?.(k))s.own.push(k);if(o.wear?.includes?.(k)&&o.own?.includes?.(k))s.wear.push(k)}
 // begin은 시작일, grow는 신분 상승에 반영된 엽전이다.
 s.begin=/^\d{4}-\d\d-\d\d$/.test(o.begin)?o.begin:o.grow===undefined?Object.keys(s.days).sort()[0]||'':'';
 const growth=o.grow===undefined
  ?Math.min(s.begin?STEP*Math.min(100,dayNo(s.begin)):0,Math.max(s.coin,STEP*Object.values(s.days).reduce((a,b)=>a+b,0)))
  :int(o.grow);
 s.progressVersion=2;
 s.rotation={하중:int(o.rotation?.하중),중상:int(o.rotation?.중상)};
 s.beat=/^\d{4}-\d\d-\d\d$/.test(o.beat)?o.beat:'';s.beats=int(o.beats);s.owed=Array.isArray(o.owed)?o.owed.map(n=>int(n)).filter(isGift):[]; // 리듬 출석: 마지막 날, 날 수, 다음 퀴즈 때 줄 선물
 s.drum=/^\d{4}-\d\d-\d\d$/.test(o.drum)?o.drum:''; // 리듬 엽전을 받은 마지막 날
 s.grow=o.progressVersion===2?Math.min(growth,STEP*DAYS):migrateGrowth(growth);
 s.promoted=Math.max(rank(s.grow).i,int(o.promoted,RANKS.length-1));
 s.growthDay=typeof o.growthDay==='string'?o.growthDay:s.last;
 s.dailyGrowth=o.dailyGrowth===undefined?Math.min(s.grow,STEP):int(o.dailyGrowth,DAILY_GROWTH);
 s.puzzleStage=int(o.puzzleStage??Math.floor(s.grow/STEP),DAYS);
 s.puzzles=Object.fromEntries(PUZZLES.map(({id})=>{
  const p=o.puzzles?.[id];
  const pieces=Array.isArray(p?.pieces)?[...new Set(p.pieces.filter(n=>Number.isInteger(n)&&n>=0&&n<PIECES))]:[];
  return [id,{pieces,duplicate:!!p?.duplicate}];
 }));
 s.kings=Math.max(int(o.kings),Number(s.promoted===RANKS.length-1));
 s.earned=int(o.earned??s.coin);
 s.legacy=o.legacy===undefined?!!(s.rev||s.coin||s.last):!!o.legacy;
 s.rewards=Array.isArray(o.rewards)?o.rewards.filter(e=>e&&typeof e.date==='string'&&typeof e.text==='string').map(e=>({date:e.date.slice(0,10),text:e.text.slice(0,500),coins:int(e.coins)})):[];
 s.review={};
 for(const [id,[,miss,pending]] of Object.entries(s.seen))if(miss){
  const old=o.review?.[id];
  s.review[id]={level:pending?0:int(old?.level??1,2),last:/^\d{4}-\d\d-\d\d$/.test(old?.last)?old.last:''};
 }
 if(Number.isSafeInteger(o.savedAt)&&o.savedAt>0)s.savedAt=o.savedAt;
 return s;
}
const HISTORY=KEY+':backups-v1',LIMIT=5;
let S=clean(),rawState=null,storageError=false,backupError=false,unsaved=false,notice='';
const browserOnly=()=>!signedIn&&!window.claude;
const countDays=s=>Object.values(s.days).filter(Boolean).length;
const countPlays=s=>Object.values(s.days).reduce((sum,n)=>sum+int(n),0)-int(s.beats); // 푼 퀴즈 판. 리듬으로 한 출석은 뺀다
const quizToday=()=>(S.days[day()]||0)-(S.beat===day()?1:0);
function validProgress(p){
 return p&&p.progressVersion===2&&Number.isInteger(p.grow)&&Number.isInteger(p.coin)&&
  p.days&&typeof p.days==='object'&&!Array.isArray(p.days)&&p.seen&&typeof p.seen==='object'&&!Array.isArray(p.seen)&&Array.isArray(p.rewards);
}
function snapshots(){
 try{
  const rows=JSON.parse(localStorage.getItem(HISTORY)??'[]');
  if(!Array.isArray(rows)||rows.some(r=>!r||!Number.isFinite(r.time)||!validProgress(r.progress)))throw Error();
  return rows;
 }catch{backupError=true;return []}
}
function checkpoint(state,reason){
 if(!state.rev&&!state.coin&&!countDays(state)&&!Object.keys(state.seen).length)return true;
 backupError=false;
 const rows=snapshots();
 if(backupError)return false;
 const progress={...state,uid:''};
 if(rows[0]&&JSON.stringify(rows[0].progress)===JSON.stringify(progress))return true;
 try{
  const row={time:Date.now(),reason,progress};
  localStorage.setItem(HISTORY,JSON.stringify([row,...rows].slice(0,LIMIT)));
  return true;
 }catch{backupError=true;return false}
}
// 이전 버전의 열린 탭은 빈 상태까지 저장할 수 있다. 최신 백업과 대조한다.
function readLatest(initial=false){
 try{
  const raw=localStorage.getItem(KEY);
  if(!initial&&raw===rawState)return true;
  if(unsaved){notice='다른 탭에 새 기록이 있어요. 현재 기록을 파일로 백업한 뒤 새로고침해 주세요.';return false}
  let value;
  try{
   value=JSON.parse(raw);
   if(raw!==null&&(!value||typeof value!=='object'||Array.isArray(value)||!('days' in value||'coin' in value||'grow' in value)))throw Error();
  }catch{value=null}
  const latest=browserOnly()?snapshots()[0]?.progress:null;
  const olderTab=latest&&value&&!value.savedAt&&
   (latest.rev===int(value.rev)&&latest.savedAt||latest.rewards.length>(value.rewards?.length??0));
  if(latest&&(!value||latest.rev>int(value.rev)||olderTab)){
   S=clean(latest);notice='이 브라우저의 최신 자동 백업을 불러왔어요.';
  }else if(raw!==null&&!value){
   storageError=true;notice='기록을 읽을 수 없어 덮어쓰기를 중지했어요. 기록에서 백업을 불러오세요.';return false;
  }else{
   S=clean(value);
   if(!initial)notice='다른 탭의 최신 기록을 불러왔어요.';
  }
  rawState=raw;storageError=false;return true;
 }catch{storageError=true;return false}
}
// 같은 프로필의 읽기 → 변경 → 저장을 한 번에 한 탭만 처리한다.
function changeProgress(action,repair=false){
 if(!browserOnly())return action();
 const run=()=>{
  if(!readLatest()){
   updateStatus();
   if(!repair||unsaved)return false;
   // 손상된 원본은 사용자가 파일 복구를 확정한 경우에만 교체한다.
   let damaged;
   try{damaged=localStorage.getItem(KEY)}catch{return false}
   return action(damaged);
  }
  return action();
 };
 return navigator.locks?.request?navigator.locks.request(KEY,run):run();
}
function syncTab(){
 if(!browserOnly()||unsaved)return;
 const before=rawState;
 if(!readLatest()){updateStatus();return}
 if(before!==rawState&&!R)render();
}
window.addEventListener('storage',e=>{
 if(e.key===KEY||e.key===null)syncTab();
 if(e.key===PLAYER_KEY&&browserOnly()){player=readPlayer();if(!R)render()}
});
window.addEventListener('pageshow',e=>{if(e.persisted)syncTab()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTab()});
let ref=null,ready=false,uid='',busy=false,again=false;
function local(){
 try{
  if(browserOnly()&&localStorage.getItem(KEY)!==rawState)throw Error();
  const raw=JSON.stringify(S);
  localStorage.setItem(KEY,raw);
  rawState=raw;storageError=false;unsaved=false;
  return true;
 }catch{storageError=true;unsaved=true;return false}
}
async function push(){
 if(!ref||!ready)return; if(busy){again=true;return}
 busy=true;try{await ref.set(JSON.parse(JSON.stringify(S)))}catch(e){console.warn('계정 저장 실패',e)}
 busy=false;if(again){again=false;push()}
}
let account=createAccountStore(),signedIn=false;
readLatest(true);
function accountPanel(){return account?.panel()||''}
function save(reason='학습 기록'){
 S.rev++;
 S.savedAt=Date.now();notice='';
 if(signedIn){
  try{account.queue({progress:S,name:player.name});storageError=false}catch{storageError=true}
 }else{
  S.uid=uid||S.uid;
  if(local()&&browserOnly()&&reason!=='소리 설정')checkpoint(S,reason);
  push()
 }
 updateStatus();
 return !storageError;
}
function updateStatus(){
 const el=$('#sync-status');
 if(!el)return;
 const fail=storageError||browserOnly()&&backupError;
 el.textContent=storageError?(notice||'저장 실패 · 기록에서 파일로 백업해 주세요'):signedIn?account.label():ready?'계정 연결됨':backupError?'자동 백업 실패 · 기록에서 파일로 백업해 주세요':notice;
 el.classList.toggle('fail',fail);
 if(fail)el.insertAdjacentHTML('beforeend','<button class="sub" id="to-backup">설정·백업 열기</button>'); // 어느 화면, 어느 탭에서든 보인다
}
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
function climb(head,from=99){ // 지금 신분의 칸과 끝에 선 다음 신분. from번째부터는 이번 판에 오른 칸
 const {i,k}=rank(S.grow),{n,steps}=RANKS[i],fin=isDone(),done=fin?steps:k-1,part=S.grow%STEP/STEP*100;
 return `<div class="climb">${head}<div class="cells" role="img" aria-label="${n} ${steps}칸 중 ${done}칸을 채웠어요">${Array.from({length:steps},(_,c)=>`<i class="${c>=from&&c<done?'new':''}" style="--n:${Math.max(0,c-from)}"><b style="width:${c<done?100:c===done?part:0}%"></b></i>`).join('')}</div>${RANKS[i+1]?`<span class="next" aria-hidden="true">${hero(i+1)}</span>`:''}</div>`;
}
const toStep=()=>STEP-S.grow%STEP; // 다음 칸까지 남은 엽전
function showClimb(){ // 신분 오르는 법
 const {i,k}=rank(S.grow),steps=RANKS[i].steps-k+1,fin=isDone();
 $('#climb-body').innerHTML=`<p><b>하루에 퀴즈 한 판이면 한 칸은 꼭 올라요.</b> 엽전 ${STEP}닢이 한 칸이에요.</p>
 <dl><dt>한 번에 맞힌 문제마다</dt><dd>2닢</dd><dt>다시 풀어 맞힌 문제마다</dt><dd>1닢</dd><dt>한 판을 마치면</dt><dd>10닢</dd><dt>그날 첫 퀴즈면</dt><dd>${DAILY_REWARD}닢 더</dd><dt>7일 이어서 할 때마다</dt><dd>${WEEK_REWARD}닢 더</dd></dl>
 <p>${fin?`${DAYS}단계를 모두 올랐어요.`:`${RANKS[i+1]?.n||'완주'}까지 <b>${steps}칸, ${(steps-1)*STEP+toStep()}닢</b> 남았어요.`}</p>
 <p>하루에 두 칸까지 올라요. 리듬 모드에서 받은 엽전으로는 안 올라요. 장터에서 엽전을 써도 내려가지 않아요.</p>`;
 $('#climb-rule').showModal();
}
function missed(){ // 지난번 뒤로 빠진 날: 부적으로 막은 날과 막지 못한 날
 const m=S.last?Math.max(0,dnum(day())-dnum(S.last)-1):0,used=Math.min(m,S.charm);return{used,lost:m-used};
}
function streakNow(){ // 부적으로 지킬 수 있으면 아직 살아 있는 기록
 if(!S.last)return 0;const miss=dnum(day())-dnum(S.last)-1;return miss<=S.charm?S.streak:0;
}
function attend(quiz=true){ // 리듬으로 출석하면 그날 걸린 선물은 owed에 맡겨 두었다가 다음 퀴즈 판에서 준다
 const t=day(),out={first:quiz&&!quizToday(),fresh:!S.days[t],due:[],used:0};
 if(out.fresh){const m=missed();out.used=m.used;S.charm-=m.used;
  S.streak=S.last&&!m.lost?S.streak+1:1;
  S.last=t;S.best=Math.max(S.best,S.streak);if(isGift(S.streak))S.owed.push(S.streak);
  if(!quiz){S.beat=t;S.beats++}}
 if(quiz){if(!S.begin)S.begin=t;out.due=S.owed;S.owed=[]}
 S.days[t]=(S.days[t]||0)+1;return out;
}
addEventListener('rhythm-end',()=>changeProgress(()=>{ // 리듬 한 판을 마치면 rhythm.js가 알린다. 엽전은 하루 한 번, 신분(S.grow)은 그대로
 if(S.drum===day())return true;
 const a=S.days[day()]?null:attend(false),box=$('#r-attend');
 S.drum=day();S.coin+=RHYTHM_REWARD;S.earned+=RHYTHM_REWARD;save('리듬 보상');if(!R)render();
 if(box)box.textContent=[`오늘 첫 리듬 판, ${RHYTHM_REWARD}닢을 받았어요!`,...a?[S.streak>1?`출석도 연속 ${S.streak}일째예요.`:'출석도 했어요.',a.used?`부적 ${a.used}장이 연속 기록을 지켜 주었어요.`:'',attendance()===100?'누적 100일, ‘실록 박사’ 칭호를 받았어요.':'',isGift(S.streak)?'출석 선물은 퀴즈 한 판을 마치면 받아요.':'']:[]].filter(Boolean).join(' ');
 return true;
}));
function collectPuzzlePieces(extra=false){
 const events=[],stage=Math.floor(S.grow/STEP);
 for(let n=extra?0:S.puzzleStage;n<(extra?1:stage);n++){
  const puzzle=PUZZLES.find(({id})=>S.puzzles[id].pieces.length<PIECES);
  if(!puzzle)break;
  const p=S.puzzles[puzzle.id];
  if(!extra&&p.pieces.length&&!p.duplicate&&Math.random()<.2){
   p.duplicate=true;
   events.push({puzzle,duplicate:true});
   continue;
  }
  const choices=Array.from({length:PIECES},(_,i)=>i).filter(i=>!p.pieces.includes(i));
  p.pieces.push(choices[Math.random()*choices.length|0]);
  events.push({puzzle,complete:p.pieces.length===PIECES});
 }
 if(!extra)S.puzzleStage=Math.max(S.puzzleStage,stage);
 return events;
}

/* ---------- 닉네임과 이 브라우저의 속도 기록 ---------- */
const nickname=v=>typeof v==='string'?[...v.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim()].slice(0,NAME_LIMIT).join(''):'';
const speedOrder=(a,b)=>a.ms-b.ms||b.correct-a.correct;
function readPlayer(id=PROFILES.active){
 const data=PROFILES.player(id);
 const name=nickname(data?.name);
 const ranks=RANKS.map((_,i)=>{
  const rows=data?.ranks?.[i];
  if(!Array.isArray(rows))return [];
  return rows.filter(r=>r&&nickname(r.name)&&Number.isInteger(r.ms)&&r.ms>0&&r.ms<=SECONDS*1000&&Number.isInteger(r.correct)&&r.correct>=ROUND*.8&&r.correct<=ROUND)
   .map(r=>({name:nickname(r.name),ms:r.ms,correct:r.correct})).sort(speedOrder).slice(0,SPEED_LIMIT);
 });
 return {name,asked:!!data?.asked||!!name,ranks};
}
let player=readPlayer(),speedRank=0,unnamed=null; // unnamed: 닉네임 없이 마친 판. 이름을 정하면 속도 랭킹에 올린다
function savePlayer(){try{localStorage.setItem(PLAYER_KEY,JSON.stringify(signedIn?{...readPlayer(),ranks:player.ranks}:player))}catch{storageError=true;updateStatus()}}
function recordSpeed(r,first,enough){
 if(!r.name||typeof r.u!=='number'||r.total!==ROUND||!enough||r.ms==null)return false;
 player=readPlayer();
 const rows=player.ranks[r.rank],entry={name:r.name,ms:r.ms,correct:first};
 const previous=rows.find(row=>row.name===entry.name);
 if(previous&&speedOrder(previous,entry)<=0)return false;
 const next=[...rows.filter(row=>row.name!==entry.name),entry].sort(speedOrder).slice(0,SPEED_LIMIT);
 if(!next.includes(entry))return false;
 player.ranks[r.rank]=next;
 savePlayer();
 return true;
}

/* ---------- 소리 ---------- */
let ac;function beep(...f){if(S.mute)return;try{ac??=new AudioContext();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.26)})}catch{}}

/* ---------- 화면 ---------- */
let view='path',month=0;
if(ONLINE.solo)$('#n-rank span').textContent='최고 기록';
const starRow=n=>`<div class="stars" role="img" aria-label="별 3개 중 ${n}개">${[1,2,3].map(i=>star(i<=n)).join('')}</div>`;
function nextUnit(){for(let s=0;s<3;s++)for(let i=0;i<=MIX;i++)if((S.stars[i]||0)<=s)return i;return MIX}
const unitName=i=>i===MIX?'실록 종합 한 판':UNITS[i].name;
function render(){
 const keepOpen=$('#storage-panel')?.open;
 updateStatus();
 $('#fire').innerHTML=FIRE+`<span aria-label="연속 ${streakNow()}일">${streakNow()}일</span>`;
 $('#purse').innerHTML=COIN+`<span aria-label="상평통보 ${S.coin}닢">${S.coin.toLocaleString()}닢</span>`;
 const tab=PARENT[view]||view;
 for(const v of ['rank','time','path','log','shop'])$('#n-'+v).setAttribute('aria-current',v===tab);
 $('#main').innerHTML=NAV[view]();
 if(keepOpen&&$('#storage-panel'))$('#storage-panel').open=true;
}
// 화면 넘기기: 메뉴는 그대로 두고 가운데만 짧게 민다. 오른쪽 메뉴나 안쪽 화면은 오른쪽에서, 돌아올 때는 왼쪽에서 들어온다
const calm=matchMedia('(prefers-reduced-motion:reduce)'),TABS=['rank','time','path','log','shop'];
function turn(from){
 if(calm.matches||from===view)return;
 const tab=v=>TABS.indexOf(PARENT[v]||v),way=from&&CSS.supports('overflow','clip')?Math.sign(tab(view)-tab(from)||!!PARENT[view]-!!PARENT[from]):0; // 문제 풀기를 닫을 때는 제자리에서 밝아진다
 $('#main').animate([{opacity:.15,transform:`translateX(${way*28}px)`},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'});
}
// 누를 때 반응: 그림만 잠깐 움직이고 저장이나 자리에는 손대지 않는다. ‘움직임 줄이기’를 켠 기기에서는 가만히 있다
function react(e,...moves){
 if(!e||calm.matches)return;
 const t=getComputedStyle(e).transform,base=t==='none'?'':t;
 e.animate(['',...moves,''].map(m=>({transform:`${base} ${m}`.trim()||'none'})),{duration:110*(moves.length+1),easing:'ease-out'});
}
const hop=e=>react(e,'scale(1.04,.95)','translateY(-9%) rotate(-3deg)','scale(1.03,.97)'),bump=e=>react(e,'scale(1.2)','scale(.95)');
document.addEventListener('touchstart',()=>{},{passive:true}); // 옛 아이폰은 이 줄이 있어야 누르는 동안 단추가 들어간다
document.addEventListener('click',e=>{const stage=e.target.closest('.stage');if(stage)hop(stage.querySelector('.me'))}); // 캐릭터 그림을 누르면 폴짝 뛴다
function show(v){const from=view;if(from!=='sillok'||v!=='time')delete PARENT.time;view=v;month=logTab=0;render();seeNow();turn(from)}
const courseNormal=c=>courseIds(c).filter(id=>ALL.includes(id));
const isOpen=c=>!!(courseNormal(c).length||RHYTHM.coursePool(c).length);
/* 첫 화면의 그림 띠. 배움길마다 다른 그림으로 보여 준다 */
function roadBand(n,l,pick){ // 실록 배움길: 별을 받은 시대는 금색, 지금 차례에는 내 캐릭터가 서 있다
 const at=[...Array(MIX+1)].map((_,i)=>[9+i*(82/MIX),i%2?92:112]);
 const line='M-4 104 '+at.map(([x,y],i)=>{const [a,b]=i?at[i-1]:[-4,104],h=(x-a)/2;return `C${a+h} ${b} ${x-h} ${y} ${x} ${y}`}).join('')+'S98 100 104 100';
 return `<button class="band road-band land${l}" ${pick?'data-pick=""':'data-view="sillok"'}><svg viewBox="0 0 100 136" preserveAspectRatio="none" aria-hidden="true"><path class="h0" d="M0 74C13 44 23 52 36 72S64 40 77 58 95 60 100 50V136H0z"/><path class="h1" d="M0 96C15 74 28 92 44 88S77 66 100 84V136H0z"/><path class="rd" d="${line}"/><path class="rd dash" d="${line}"/></svg>
 ${at.map(([x,y],i)=>i===n?`<span class="walker" style="left:${x}%;--y:${130-y}" aria-hidden="true">${hero(l)}</span>`:`<i class="${S.stars[i]?'on':''}" style="left:${x}%;--y:${136-y}"></i>`).join('')}
 <span class="tx"><b>실록 배움길</b>${pick?`<small>다음은 ${unitName(n)}</small>`:''}</span>${pick&&!myCourse()?NOW_TAG:`<em>${star(true)}<span aria-label="별 ${(MIX+1)*3}개 중 ${starTotal()}개">${starTotal()}/${(MIX+1)*3}</span></em>`}</button>`;
}
const NOW_TAG='<strong class="now-tag">지금 배우는 중</strong>';
const myCourse=()=>COURSES.find(c=>c.key===S.course&&isOpen(c)); // 고른 배움길. 없으면 실록 배움길
function courseBand(c,i,pick){ // 풀 문제가 있는 배움길. 누르면 일반 퀴즈, 오른쪽 위 글씨는 리듬 복습
 const quiz=courseNormal(c).length,beat=RHYTHM.coursePool(c).length,who=c.key==='figures';
 const art=who?`<span class="shades" aria-hidden="true">${[2,0,3,1].map(k=>hero(k)).join('')}<em>?</em></span>`:`<svg class="big" viewBox="0 0 80 80" aria-hidden="true">${ICON[c.art]}</svg>`;
 const body=`${art}<span class="tx"><b>${c.name}</b><small>${who?'이 사람은 누구일까요?':c.desc}</small></span>`;
 if(pick)return `<div class="band course-band tone${i%4}"><button data-pick="${c.key}">${body}</button>${myCourse()===c?NOW_TAG:''}</div>`;
 return `<div class="band course-band tone${i%4}">${quiz?`<button data-course="${c.key}">${body}</button>${beat?`<button class="beat" data-course-beat="${c.key}" aria-label="${c.name} 리듬으로 복습하기">♫ 리듬으로</button>`:''}`:`<button data-course-beat="${c.key}">${body}</button>`}</div>`;
}
const DRUM=`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#7c3f1d"/><circle cx="100" cy="100" r="88" fill="#fbeecb"/>${[...Array(20)].map((_,i)=>`<circle cx="100" cy="7" r="3.4" fill="#f5b829" transform="rotate(${i*18} 100 100)"/>`).join('')}<g transform="translate(100 100)">${['#d3372b','#1b4fa8','#f5b829'].map((c,i)=>`<path transform="rotate(${i*120})" d="M0 0A27 27 0 0 1 0-54A54 54 0 0 1 46.800 27A27 27 0 0 0 0 0z" fill="${c}"/>`).join('')}</g></svg>`;
const drumBand=()=>`<button class="band drum-band" id="to-rhythm">${DRUM}<span class="tx"><b>리듬 모드</b></span></button>`;
function paintBand(){
 const p=PUZZLES.find(({id})=>S.puzzles[id].pieces.length<PIECES),n=p&&PIECES-S.puzzles[p.id].pieces.length;
 return `<button class="band paint-band" data-view="puzzle"><span class="canvas">${puzzleBoard(p||PUZZLES[0])}</span><span class="tx"><b>명화 퍼즐</b><small>${p?`${p.name}, ${n}조각 남음`:`${PUZZLES.length}점을 모두 모았어요`}</small></span></button>`;
}
const LOCK='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="8" width="13" height="10" rx="2.5"/><path d="M6 8V6a4 4 0 0 1 8 0v2"/></svg>';
function soonTile(c,i,one){ // 아직 문제가 없는 배움길. 누를 수 없고 이름과 그림만 보여 준다
 return `<div class="soon tone${i%4} ${one?'one':''}"><svg class="big" viewBox="0 0 80 80" aria-hidden="true">${ICON[c.art]}</svg><b>${c.name}</b><small>${c.desc}</small><em>${LOCK}출시 예정</em></div>`;
}
const toneOf=c=>COURSES.indexOf(c)+2;
const GROUPS=[...new Set(COURSES.map(c=>c.group))]; // 입문·시대순, 주제별, 한능검 대비
function groupList(){ // 묶음마다 과정을 모두 보여 준다. 배움길 고르기와 넓은 첫 화면이 같이 쓴다
 return `<section class="groups" aria-label="다른 배움길">${GROUPS.map(group=>{
  const list=COURSES.filter(c=>c.group===group),wait=list.filter(c=>!isOpen(c));
  return `<div class="group"><h3 tabindex="-1">${group}</h3>${list.map(c=>{const tone=toneOf(c);return isOpen(c)?courseBand(c,tone,true):soonTile(c,tone,wait.length%2&&c===wait[wait.length-1])}).join('')}</div>`}).join('')}</section>`;
}
const groupGates=()=>`<section class="gates" aria-label="다른 배움길">${GROUPS.map((group,i)=>`<button class="book" data-view="pick" data-group="${i}"><span>${group}</span></button>`).join('')}</section>`; // 좁은 첫 화면: 누르면 고르기 화면의 그 묶음으로 간다
function vPick(){ // 배움길 고르기
 return `${courseTop('배움길 고르기')}<div class="bands picking">${roadBand(nextUnit(),rank(S.grow).i,true)}</div>${groupList()}`;
}
const starTotal=()=>Object.values(S.stars).reduce((sum,n)=>sum+n,0);
function dailyLine(){ // 날짜마다 하나씩, 일곱 개를 차례로
 if(typeof DAILY==='undefined')return ''; // 새로 올린 직후 옛 questions.js가 남은 브라우저에서도 첫 화면은 나온다
 const [line,more,when,title,id]=DAILY[Date.parse(day())/864e5%DAILY.length];
 return `<details class="more daily"><summary><span><small><i>오늘의 </i>실록 한 줄</small><b>${line}</b></span></summary><p>${more}</p><a class="from" href="https://sillok.history.go.kr/id/${id}" target="_blank" rel="noopener">출처: 조선왕조실록 ${when} ‘${title}’</a></details>`;
}
function vPath(){
 const lv=rank(S.grow),n=nextUnit(),done=quizToday(),fin=isDone(),{used,lost}=missed(),full=growthLeft()===0;
 const goal=fin?`${DAYS}단계 도전 완주!`:full?'오늘은 다 올랐어요':`다음 칸까지 <b>${toStep()}닢</b>`;
 const tell=done||fin?'':lost?'연속 기록이 끊겼어요. 오늘부터 다시 이어 가요.':used?'빠진 날은 부적이 지켜 주었어요. 오늘도 한 판!':'';
 const mine=myCourse(),go=!mine?`data-unit="${n}"`:courseNormal(mine).length?`data-course="${mine.key}"`:`data-course-beat="${mine.key}"`,name=mine?mine.name:'실록 배움길',era=mine?'':unitName(n),redo=wrongs().length;
 return `<div class="first"><div class="home">${dailyLine()}<div class="stage">${scene(lv.i)}${hero(lv.i,S.wear,'me')}</div>
 <div class="status wrap">${PROFILES.list().length>1&&player.name?`<small class="who">${esc(player.name)}</small>`:''}${climb(`<div class="row"><h2>${lv.name}</h2><button id="to-climb" aria-label="${goal.replace(/<.?b>/g,'')}. 신분 오르는 법 보기"><span>${goal}</span><i aria-hidden="true">?</i></button></div>`)}
 ${tell?`<p>${tell}</p>`:''}<button class="pick" data-view="pick" aria-label="배움길 바꾸기. 지금은 ${name}${era&&', '+era}"><svg viewBox="0 0 80 80" aria-hidden="true">${ICON[mine?mine.art:'palace']}</svg>${name}<small>${era}</small><i></i></button><div class="start"><button class="go" ${go}>${done?'5분 더 풀기':'오늘의 5분 시작'}</button>${redo?`<button class="redo" data-unit="wrong" aria-label="틀린 문제 ${redo}개 다시 풀기">틀린 문제<b>${redo}개</b></button>`:''}</div>${fin?'<button class="sub" id="anew">새 도전 시작하기</button>':''}${canPaste()?'<button class="sub" id="paste-start">하던 기록 붙여넣기</button><small>사파리에서 ‘기록 복사’를 먼저 눌러 주세요.</small>':''}</div></div>
 <div class="bands">${mine?courseBand(mine,toneOf(mine)):roadBand(n,lv.i)}${drumBand()}${paintBand()}${groupGates()}</div></div>
 ${mine?'<div class="wrap other"><button class="sub" data-pick="">실록 배움길로 바꾸기</button></div>':''}
 <div class="spread">${groupList()}</div>
 ${canInstall()?'<ul class="list wrap"><li><button id="to-install"><img src="assets/icon-180.png" alt="" width="42" height="42"><span><b>홈 화면에 추가하기</b><small>아이폰에서 오래 쉬면 기록이 지워질 수 있어요</small></span></button></li></ul>':''}
 ${practiceIds.length?`<div class="wrap" style="margin-top:24px">${customPractice()}</div>`:''}
 <p class="foot wrap">신분 오르기는 놀이예요. 실제 조선에서는 태어난 집안에 따라 신분이 정해져 바꾸기가 아주 어려웠어요.</p>`;
}
/* 실록 배움길: 시대 여덟 곳을 잇는 꼬불꼬불한 길. 높이는 index.html의 .path와 맞춘다 */
const STOP=138,NOW=286,TOP=22,SIDE=[25,75];
function pathLand(count,n){
 const H=TOP+STOP*(count-1)+NOW+40,at=[];
 for(let i=0,y=TOP;i<count;i++){at.push([SIDE[i%2],y+(i===n?NOW-94:STOP/2)]);y+=i===n?NOW:STOP}
 let hills='';
 for(let i=0,y=150;y<H;i++,y+=128)hills+=`<path class="h${i%3}" d="M0 ${y+20}C${i%2?'14 '+(y-30)+' 34 '+(y-34)+' 52 '+(y+8)+'S84 '+(y+34)+' 100 '+(y-14):'16 '+(y+36)+' 30 '+(y+26)+' 48 '+(y-4)+'S82 '+(y-40)+' 100 '+(y+12)}V${H}H0Z"/>`;
 const line=`M${at[0]}`+at.slice(1).map(([x,y],i)=>{const [a,b]=at[i],m=(y-b)*.55;return `C${a} ${b+m} ${x} ${y-m} ${x} ${y}`}).join('');
 return `<svg class="land" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${hills}</svg><i class="sun"></i><svg class="way" viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="height:${H}px" aria-hidden="true"><path d="${line}"/><path class="dash" d="${line}"/></svg>`;
}
const TREE='<svg class="tree" viewBox="0 0 40 60" aria-hidden="true"><path d="M17 34h6v24h-6z"/><ellipse cx="20" cy="22" rx="18" ry="21"/></svg>';
function pathNode(u,i,n,l,done){
 const stars=S.stars[i]||0,era=i===MIX?'':`<button class="era" data-era="${i}" aria-label="${u.name} 연표 보기">연표 보기</button>`,label=`<b>${u.name}</b><small>${u.kings}</small>`;
 if(i===n)return `<li class="now ${i%2?'r':''}"><div class="stand">${hero(l,S.wear)}</div><div class="say">${label}<small>${u.years}년</small>${starRow(stars)}${era}</div><button class="go" data-unit="${i}">${done?'5분 더 풀기':'오늘의 5분 시작'}</button></li>`;
 return `<li class="${i%2?'r':''}">${TREE}<button class="stop" data-unit="${i}"><span class="disc">${icon(u.icon)}</span><span class="tagline">${label}${starRow(stars)}</span></button>${era}</li>`;
}
const courseTop=(title,side='')=>`<div class="course-top"><div class="wrap"><button class="back" data-view="path" aria-label="배움길로 돌아가기"><svg viewBox="0 0 9 16" aria-hidden="true"><path d="M8 1 1 8l7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h2>${title}</h2>${side}</div></div>`;
function vSillok(){
 const l=rank(S.grow).i,n=nextUnit(),done=quizToday(),units=[...UNITS,{name:unitName(MIX),kings:'모든 시대',years:'1392~1863',icon:'mix'}];
 return `${courseTop('실록 배움길',`<span class="tally" role="img" aria-label="별 ${units.length*3}개 중 ${starTotal()}개">${star(true)}${starTotal()}/${units.length*3}</span>`)}
 <p class="soft wrap" style="padding-block:10px">한 판은 5분, 최대 ${ROUND}문제예요. 80% 이상 맞히면 별을 하나 받아요.</p>
 <section class="map land${l}" aria-label="시대별 길">${pathLand(units.length,n)}<ol class="path">${units.map((u,i)=>pathNode(u,i,n,l,done)).join('')}</ol></section>`;
}
function seeNow(){ // 이번 차례가 첫 화면에 안 보이면 그 자리로 옮긴다
 scrollTo(0,0);
 const b=view==='sillok'&&$('.now .go');if(!b)return;
 const nav=$('nav'),bottom=getComputedStyle(nav).position==='fixed'?innerHeight-nav.offsetHeight-34:innerHeight-12;
 if(b.getBoundingClientRect().bottom>bottom)scrollTo(0,b.closest('li').getBoundingClientRect().top-STOP-56); // 위에 붙어 있는 제목 칸만큼 덜 내린다
}
function vTime(){ // 길 하나로 이어진 연표. 사건 사이의 간격은 실제 햇수를 따른다
 let last=0;
 return `<section class="years"><div class="wrap"><h2>조선 연표</h2></div>${UNITS.map((u,i)=>`<div class="age land${[1,2,3,0][i%4]}"><svg class="big" viewBox="0 0 80 80" aria-hidden="true">${ICON[u.icon]}</svg><h3 tabindex="-1">${u.name}</h3><small>${u.kings}<br>${u.years}년</small><ol>${TIMELINE[i].map(([y,t])=>{const gap=last?y-last:0;last=y;return `<li style="--gap:${Math.min(gap,40)*1.5}px">${gap>=20?`<i>${gap}년 뒤</i>`:''}<b>${y}</b><span>${t}</span></li>`}).join('')}</ol><button data-unit="${i}">이 시대 문제 풀기</button></div>`).join('')}</section>`;
}
const attendance=()=>Object.values(S.days).filter(Boolean).length;
// 창제 원리 문항은 오답 노트에서 읽을 수 있지만 새 복습 판에는 넣지 않는다.
const retiredReview=new Set(['1-57','1-69','1-72','1-82','1-93','1-99',...Object.keys(RETIRED_GRADE4)]);
const wrongs=(level)=>ALL.filter(i=>S.review[i]&&(level===undefined?!retiredReview.has(i)&&S.review[i].level<2:S.review[i].level===level)).sort((a,b)=>S.seen[b][1]-S.seen[a][1]);
function bonuses(due,fresh){
 const gifts=[];
 let coins=0;
 for(const n of due){
  if(n===3){coins+=20;gifts.push('3일 연속 엽전 20닢')}
  if(n===14){
   if(S.charm<3){S.charm++;gifts.push('14일 연속 부적 1장')}
   else{coins+=80;gifts.push('부적이 가득 차서 엽전 80닢')}
  }
  if(n===30&&!S.own.includes('moon')){
   S.own.push('moon');S.wear.push('moon');gifts.push('30일 연속 달빛 노리개 착용')
  }
 }
 if(fresh&&attendance()===100)gifts.push('누적 100일 칭호 ‘실록 박사’');
 return {coins,gifts};
}
const answer=q=>q[1]==='c'?q[3]:q[1]==='o'?(q[3]?'O':'X'):q[1]==='s'?q[3].join(' → '):q[3].map(p=>p.join(' – ')).join(', ');
function ladder(){
 const lv=rank(S.grow);
 return `<div class="stairs">${RANKS.map((r,i)=>`<button class="s${i} ${i<=lv.i?'on':''} ${i===lv.i?'now':''}" data-rank="${i}" aria-pressed="${i===lv.i}" ${i>lv.i?'disabled':''}>${hero(i,i===lv.i?S.wear:[])}<span><b>${r.n}</b><small>${i===lv.i?lv.k+'/':''}${r.steps}단계</small></span></button>`).join('')}</div>
 <p class="wrap climbed">${DAYS}단계 중 <b>${lv.n}단계</b>예요. 도전 ${dayNo(S.begin)}일째이고, 하루에 최대 2단계씩 올라요.</p>
 <p class="wrap climbed" id="rank-story" aria-live="polite">${RANKS[lv.i].d}</p>${lv.i?'<p class="wrap climbed">계단을 누르면 지나온 신분 이야기도 볼 수 있어요.</p>':''}`;
}
let logTab=0; // 0 성장, 1 오답 노트, 2 설정·백업
function openLog(i){
 logTab=i;
 document.querySelectorAll('[data-log]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.log===i));
 document.querySelectorAll('[data-page]').forEach(p=>p.hidden=+p.dataset.page!==i);
}
function vLog(){
 const now=new Date(),m=new Date(now.getFullYear(),now.getMonth()+month,1),y=m.getFullYear(),mo=m.getMonth(),len=new Date(y,mo+1,0).getDate();
 let c='일월화수목금토'.split('').map(d=>`<div class="h">${d}</div>`).join('')+'<div></div>'.repeat(m.getDay());
 for(let d=1;d<=len;d++){const k=day(new Date(y,mo,d)),n=S.days[k];c+=`<div class="${n?'d':''} ${k===day()?'t':''}" ${n?`title="${n}판"`:''}>${n?BIGCOIN:''}<span>${d}</span></div>`}
 const cat=['시대','사건','제도·문화','인물'].map(k=>{let a=0,b=0;for(const i in S.seen)if(Q(i)?.[0]===k){a+=S.seen[i][0];b+=S.seen[i][0]+S.seen[i][1]}return[k,b?Math.round(a/b*100):0,b]});
 const plays=countPlays(S);
 const name=esc(player.name)||'나그네',run=streakNow(),met=storyIds.filter(id=>S.seen[id]).length;
 return `<div class="now-book"><section class="wrap logbook"><div class="row"><h2>${name}의 기록</h2>${canSwitch()?'<button class="sub" id="switch-user">사용자 바꾸기</button>':''}</div>
 <div class="month"><button id="prev" aria-label="이전 달">◀</button><h3>${y}년 ${mo+1}월</h3><button id="next" aria-label="다음 달" ${month>=0?'disabled':''}>▶</button></div><div class="cal">${c}</div>
 <p class="told annal"><small>사관은 적는다</small>${attendance()?`${name}${closed(name)?'이':'가'} <b>${attendance()}일</b> 나와 ${plays?`<b>${plays}판</b>을 풀었다.`:'리듬을 익혔다.'} ${run>1?`<b>${run}일째</b> 하루도 거르지 않았다.`:S.days[day()]?'오늘도 나왔다.':'오늘은 아직 나오지 않았다.'}`:'아직 적을 것이 없다. 첫 판을 마치면 달력에 엽전이 찍힌다.'}</p></section>
 <section class="rise">${ladder()}</section></div>
 <div class="tabs logtabs wrap" role="group" aria-label="기록 나누어 보기">${['성장','오답 노트','설정·백업'].map((t,i)=>`<button data-log="${i}" aria-pressed="${i===logTab}">${t}</button>`).join('')}</div>
 <section class="wrap logbook" data-page="0" ${logTab===0?'':'hidden'}>${summaryPanel()}
 <div class="ledger"><h2>무엇을 잘 알고 있나요?</h2>${cat.map(([k,p,b])=>`<div class="skill"><div class="row"><span>${k}</span><span>${b?`정답률 ${p}%`:'아직 기록이 없어요'}</span></div><div class="bar"><i style="width:${p}%"></i></div></div>`).join('')}
 <p>실록 배움길 ${storyIds.length}문제 가운데 <b>${met}문제</b>를 만나 보았어요.</p>
 ${Object.keys(S.seen).length>met?`<p>기존 문제와 다른 배움길에서 만난 ${Object.keys(S.seen).length-met}문제도 누적 기록에 포함돼요.</p>`:''}</div></section>
 <section class="wrap logbook" data-page="1" ${logTab===1?'':'hidden'}>${reviewPanel()}</section>
 <section class="wrap logbook" data-page="2" ${logTab===2?'':'hidden'}><div class="ledger"><div class="row"><h2>설정</h2><button class="sub" id="mute">${S.mute?'소리 켜기':'소리 끄기'}</button></div>${storagePanel()}</div></section>`;
}
function summaryPanel(){
 const counts=Object.values(S.seen),total=counts.reduce((n,s)=>n+s[0]+s[1],0),correct=counts.reduce((n,s)=>n+s[0],0);
 const milestones=[[3,'20닢'],[7,'50닢'],[14,'부적 1장'],[21,'새 퍼즐 조각'],[30,'달빛 노리개'],[100,'실록 박사']];
 const title=attendance()>=100?'실록 박사 · ':'';
 return `<div class="ledger">
 <div class="row"><h2>${title}평생 기록</h2><strong>${S.days[day()]?'오늘 출석 완료':'첫 판을 마치면 출석!'}</strong></div>
 <dl>${[['최고 연속',S.best+'일'],['문제 풀이',total+'회'],['첫 정답률',total?Math.round(100*correct/total)+'%':'—'],['왕 달성',S.kings+'회'],['모은 엽전',S.earned.toLocaleString()+'닢'],['가진 부적',S.charm+'장'],['꾸미기',S.own.length+'개'],['명화 완성',PUZZLES.filter(p=>S.puzzles[p.id].pieces.length===PIECES).length+'점']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 ${S.legacy?'<small>예전 기록은 남아 있던 엽전과 이번 도전의 왕 달성부터 집계해요.</small>':''}
 <div class="row"><h2>출석 선물</h2><button class="sub" id="n-puzzle">명화 퍼즐</button></div>
 <p>매일 첫 퀴즈에 40닢, 7일 연속마다 50닢을 더 받아요. 리듬 모드도 한 판 하면 출석이고, 그날 첫 판에는 ${RHYTHM_REWARD}닢을 받아요.${S.owed.length?' <b>맡아 둔 선물이 있어요. 퀴즈 한 판을 마치면 받아요.</b>':''}</p>
 <div class="gifts">${milestones.map(([n,label])=>{const done=n===100?attendance()>=100:n===30?S.own.includes('moon'):streakNow()>=n&&!S.owed.includes(n);
 return `<div class="${done?'got':''}">${done?'✓ ':''}${n===100?'누적':'연속'} ${n}일<b>${label}</b></div>`}).join('')}</div>
 <small>부적이 가득 차면 80닢, 명화를 모두 모으면 새 조각 대신 100닢을 드려요. 노리개와 칭호는 한 번만 받아요.</small>
 <details><summary>받은 보상 보기 · ${S.rewards.length}판</summary><div class="receipts">${S.rewards.slice().reverse().map(e=>`<p><b>${esc(e.date)} · +${e.coins}닢</b><br>${esc(e.text)}</p>`).join('')||'다음 판부터 받은 보상이 여기에 쌓여요.'}</div></details>
 </div>`;
}
function reviewPanel(){
 const active=wrongs();
 return `<div class="ledger"><h2>오답 노트</h2>
 <p>다른 두 판에서 연속으로 한 번에 맞히면 ‘익혔어요’로 옮겨요. 다시 틀리면 처음부터 복습해요.</p>
 <div class="controls">${active.length?'<button class="sub" data-unit="wrong">다시 풀기</button>':''}
 ${active.some(id=>S.seen[id][1]>=2)?'<button class="sub" data-unit="frequent">두 번 이상 틀린 문제 풀기</button>':''}</div>
 ${['다시 풀어요','복습 중','익혔어요'].map((name,level)=>{
 const ids=wrongs(level);
 return `<details ${!level&&ids.length?'open':''}><summary>${name} · ${ids.length}문제</summary>
 ${ids.map(id=>{const q=Q(id);return `<details><summary>${esc(q[2])}<br><small>틀린 횟수 ${S.seen[id][1]}회 · ${S.review[id].last?'마지막 복습 '+S.review[id].last:'복습 날짜 없음'}</small></summary><b>${esc(answer(q))}</b><p>${esc(q.at(-1))}</p>${q[1]==='c'?q[4].map(o=>[o,whyNot(id,o)]).filter(x=>x[1]).map(([o,w])=>`<p class="why"><b>${esc(o)}</b> ${esc(w)}</p>`).join(''):''}</details>`}).join('')||'아직 문제가 없어요.'}</details>`
 }).join('')}</div>`;
}
function storagePanel(){
 const rows=browserOnly()?snapshots():[];
 const label=storageError?'저장 실패':signedIn?account.label():ready?'계정 연결됨':S.savedAt?'저장됨 · '+new Date(S.savedAt).toLocaleString('ko-KR'):'이 브라우저';
 return `<details id="storage-panel" open><summary>기록 저장 및 복원 · ${esc(label)}</summary>
 ${browserOnly()?`<h3>자동 백업 · ${rows.length} / ${LIMIT}</h3>
 <p>이 사용자만의 최근 기록 5개를 이 브라우저에 보관해요. 사이트 데이터를 지우면 백업도 사라져요.${apple&&!installed?' 아이폰 사파리는 일주일 넘게 쉬면 저절로 지울 수도 있어요. 홈 화면에 추가하면 더 오래 남아요.':''}</p>
 ${rows.map(({time,progress:p,reason})=>`<div class="row snapshot">
 <div><strong>${esc(new Date(time).toLocaleString('ko-KR'))}</strong> · ${esc(reason)}
 <small>출석 ${countDays(p)}일 · ${countPlays(p)}판 · 엽전 ${p.coin}닢</small></div>
 <button class="sub" data-recover="${time}-${int(p.rev)}">복구</button></div>`).join('')||'<p>첫 판을 끝내면 자동으로 백업돼요.</p>'}
 <h3>파일 백업</h3>`:''}
 <p>다른 기기에서 이어 하려면 백업 파일을 옮겨서 불러오세요. 닉네임과 학습 기록이 들어 있으니 소중히 보관해 주세요. 속도 기록은 이 기기에 남아요.</p>
 <div class="controls"><button class="sub" id="backup">백업 받기</button><button class="sub" id="restore">불러오기</button></div>
 <p>파일이 불편하면 기록을 글로 복사해서 옮길 앱이나 기기에 붙여넣어도 돼요.</p>
 <div class="controls"><button class="sub" id="copy-record">기록 복사</button><button class="sub" id="paste-record">붙여넣기</button></div>
 ${accountPanel()}</details>`;
}
const backupText=()=>JSON.stringify({format:'historygo-1',name:player.name,progress:{...S,uid:''}});
function backup(){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([backupText()],{type:'application/json'}));
 a.href=url;a.download='historygo-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function applyBackup(progress,name,expected,damaged,from='log'){
 const next=clean(progress);
 if(R||view!==from)return;
 if(S.rev!==expected){render();alert('다른 탭에서 기록이 바뀌었어요. 최신 기록을 확인한 뒤 다시 선택해 주세요.');return}
 if(!confirm(`${nickname(name)||player.name||'내'} 기록으로 복구할까요?\n출석 ${countDays(next)}일 · 엽전 ${next.coin}닢\n${browserOnly()?'현재 학습 기록도 자동 백업에 남겨요.':'현재 기록은 먼저 파일로 백업해 주세요.'}`))return;
 if(browserOnly()&&!checkpoint(S,'복구 직전')){
  updateStatus();alert('복구 직전 기록을 백업하지 못해 중단했어요. 저장 공간을 확인해 주세요.');return;
 }
 const previous=S,previousRaw=rawState;
 if(damaged!==undefined)rawState=damaged;
 next.rev=Math.max(next.rev,S.rev);next.uid=S.uid;S=next;
 const oldName=player.name,restoredName=nickname(name);
 if(name!==undefined&&!nameTaken(restoredName))player.name=restoredName;
 if(!save('복구 완료')){
  S=previous;rawState=previousRaw;player.name=oldName;unsaved=false;
  notice='복구에 실패해 기존 기록을 유지했어요.';render();return;
 }
 if(name!==undefined){player.asked=true;savePlayer()}
 notice='선택한 학습 기록을 복구했어요.';render();
 if($('#storage-panel')){openLog(2);$('#storage-panel').open=true}
}
async function restore(read,sorry){
 const expected=S.rev,from=view;
 try{
  const data=JSON.parse(await read()),p=data.progress;
  if(data.format!=='historygo-1'||!validProgress(p))throw Error();
  await changeProgress(damaged=>applyBackup(p,data.name,expected,damaged,from),true);
 }catch{alert(sorry)}
}
async function copyRecord(b){
 try{await navigator.clipboard.writeText(backupText());b.textContent='복사했어요'}
 catch{alert('복사하지 못했어요. 기록에서 ‘백업 받기’로 파일을 받아 주세요.')}
}
async function pasteRecord(){
 let text;
 try{text=await navigator.clipboard.readText()}catch{text=prompt('복사한 기록을 여기에 붙여넣어 주세요.')}
 if(text!==null)await restore(()=>text,'복사한 기록을 찾지 못했어요. 먼저 하던 곳에서 ‘기록 복사’를 눌러 주세요.');
}
document.addEventListener('click',e=>{
 const id=e.target.closest('button')?.id;
 const token=e.target.closest('button')?.dataset.recover;
 if(token&&browserOnly()){
  const expected=S.rev;
  changeProgress(()=>{
   const row=snapshots().find(r=>r.time+'-'+int(r.progress.rev)===token);
   if(row)applyBackup(row.progress,undefined,expected);
   else{render();alert('백업 목록이 바뀌었어요. 다시 선택해 주세요.')}
  });
 }
 if(id==='backup')backup();
 if(id==='restore'){
  const input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=()=>{const file=input.files[0];if(file)restore(()=>file.text(),'백업을 읽지 못했어요. HistoryGo에서 받은 JSON 파일을 골라 주세요.')};input.click();
 }
 if(id==='copy-record')copyRecord(e.target.closest('button'));
 if(id==='paste-record'||id==='paste-start')pasteRecord();
});

function puzzleBoard({id,name,ext,width,height}){
 const {pieces}=S.puzzles[id],src=`assets/puzzles/${id}.${ext}`;
 return pieces.length===PIECES
  ?`<img class="puzzle-complete" style="--ratio:${width/height}" src="${src}" width="${width}" height="${height}" alt="${name}">`
  :`<span class="puzzle-board" style="--art:url('${src}');--ratio:${width/height};aspect-ratio:${width}/${height}" aria-hidden="true">${Array.from({length:PIECES},(_,i)=>`<span class="piece ${pieces.includes(i)?'found':''}" style="background-position:${i%3*50}% ${Math.floor(i/3)*100}%"></span>`).join('')}</span>`;
}
function vPuzzle(){
 const cards=PUZZLES.map(p=>{
  const count=S.puzzles[p.id].pieces.length;
  return `<article class="puzzle-card"><div class="row"><h3>${p.name}</h3><b>${count===PIECES?'완성!':`${count}/${PIECES}조각`}</b></div><div class="hang">${puzzleBoard(p)}</div><a class="from" href="https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?schM=view&searchId=search&relicId=${p.relic}" target="_blank" rel="noopener">출처: 국립중앙박물관 ‘${p.work}’, 공공누리 제1유형</a></article>`;
 }).join('');
 return `${courseTop('명화 퍼즐')}<section class="wrap" style="padding-top:14px"><p class="soft">새 단계에 오를 때마다 조각을 한 개 받아요. 같은 조각이 한 번 나올 수도 있어요. 그림 한 장을 완성하면 ${PUZZLE_REWARD}닢을 받아요.</p><div class="puzzle-gallery">${cards}</div></section>`;
}
function vSpeed(){
 if(ONLINE.solo){ // 신분마다 가장 빠른 판 하나씩
  const mine=RANKS.map((r,i)=>[r.n,readPlayer().ranks[i][0]]).filter(([,r])=>r);
  return `<div class="wall"><h2>내 최고 기록</h2><div class="tabs two"><button id="n-rank-board" aria-pressed="false">리듬 모드</button><button aria-pressed="true">신분별 속도</button></div><div class="sheet">
 <p class="soft">${ROUND}문제를 모두 풀고 첫 시도에 80% 이상 맞히면, 퀴즈를 시작할 때의 신분에 가장 빠른 기록이 남아요.</p>
 <p class="row speed-name"><span>내 닉네임 <b>${esc(player.name)||'없음'}</b></span><button class="sub" id="edit-name">${player.name?'바꾸기':'정하기'}</button></p>
 ${mine.length?`<table class="speed-table"><thead><tr><th scope="col">신분</th><th scope="col">시간</th><th scope="col">정답</th></tr></thead><tbody>${mine.map(([n,r])=>`<tr><th scope="row">${n}</th><td>${(r.ms/1000).toFixed(1)}초</td><td>${r.correct}/${ROUND}</td></tr>`).join('')}</tbody></table>`:'<div class="none"><b>아직 기록이 없어요</b></div>'}</div></div>`;
 }
 const rows=PROFILES.list().flatMap(id=>readPlayer(id).ranks[speedRank]).sort(speedOrder).slice(0,SPEED_LIMIT);
 const results=rows.map((r,i)=>`<tr><td>${i+1}</td><th scope="row">${esc(r.name)}</th><td>${(r.ms/1000).toFixed(1)}초</td><td>${r.correct}/${ROUND}</td></tr>`).join('');
 return `<div class="wall"><h2>랭킹</h2><div class="tabs two"><button id="n-rank-board" aria-pressed="false">리듬 랭킹</button><button aria-pressed="true">신분별 속도</button></div><div class="sheet">
 <p class="soft">퀴즈를 시작할 때의 신분으로 기록해요. ${ROUND}문제를 모두 풀고 첫 시도에 80% 이상 맞히면, 닉네임별 가장 빠른 기록이 남아요.</p>
 <p class="row speed-name"><span>내 닉네임 <b>${esc(player.name)||'없음'}</b></span><button class="sub" id="edit-name">${player.name?'바꾸기':'정하기'}</button></p>
 <div class="pills" role="group" aria-label="신분">${RANKS.map((r,i)=>`<button data-speed="${i}" aria-pressed="${i===speedRank}">${r.n}</button>`).join('')}</div>
 ${rows.length?`<table class="speed-table"><thead><tr><th scope="col">순위</th><th scope="col">닉네임</th><th scope="col">시간</th><th scope="col">정답</th></tr></thead><tbody>${results}</tbody></table>`:'<div class="none"><b>아직 기록이 없어요</b></div>'}</div></div>`;
}
/* 아이폰 사파리는 7일 동안 안 쓰면 저장한 기록을 지운다. 홈 화면에 추가한 앱은 그렇지 않지만 저장 공간이 따로라서 기록을 옮겨야 한다 */
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const installed=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const inApp=/KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
const canPaste=()=>apple&&installed&&!countPlays(S); // 홈 화면 앱을 처음 열었을 때 사파리 기록을 옮긴다
const canInstall=()=>apple&&!installed&&!window.claude;
function showInstall(){
 const share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 $('#install-body').innerHTML=`<p>앱처럼 바로 열리고, 오래 쉬어도 기록이 잘 남아요.</p><ol>
 ${S.rev?'<li>지금까지 한 기록을 복사해요.<button class="sub" id="copy-record">기록 복사하기</button></li>':''}
 ${inApp?'<li>지금은 다른 앱 안에서 보고 있어요. 메뉴에서 ‘Safari로 열기’를 눌러요.</li>':''}
 <li>공유 버튼 ${share} 을 누르고 ‘홈 화면에 추가’를 골라요. 공유 버튼이 안 보이면 점 세 개(⋯)를 먼저 눌러요.</li>
 <li>홈 화면에 생긴 ‘실록 한 판’을 열${S.rev?'고 ‘하던 기록 붙여넣기’를 눌러요':'어서 시작해요'}.</li></ol>`;
 $('#install').showModal();
}
const canSwitch=()=>!signedIn&&!ready&&!window.claude;
function nameTaken(name,adding=false){
 return name&&canSwitch()&&PROFILES.list().some(id=>(adding||id!==PROFILES.active)&&nickname(PROFILES.player(id).name).toLowerCase()===name.toLowerCase());
}
function showProfiles(){
 if(!canSwitch())return;
 $('#profile-list').innerHTML=PROFILES.list().map(id=>{
  const current=id===PROFILES.active;
  const state=current?S:clean(PROFILES.read(PROFILES.key('sillok-quiz-v1',id)));
  const level=rank(current?S.grow:state.grow);
  const name=nickname(PROFILES.player(id).name)||'나그네';
  return `<button data-profile="${id}" ${current?'disabled':''}>${hero(level.i,state.wear)}<span><strong>${esc(name)}</strong><small>${Object.values(state.days).filter(Boolean).length}일 출석 · 엽전 ${state.coin}닢</small></span><small>${current?'사용 중':'선택'}</small></button>`;
 }).join('');
 $('#profile-dialog').showModal();
}
function switchTo(id,name){
 try{PROFILES.select(id,name)}catch{alert('사용자를 저장하지 못했어요. 브라우저의 저장 설정과 남은 공간을 확인해 주세요.')}
}
function showNickname(adding=false){
 const form=$('#nickname-form');
 form.dataset.adding=adding?'1':'';
 $('#nickname-value').setCustomValidity('');
 $('#later-name').textContent=adding||player.asked?'취소':'나중에';
 $('#nickname-note').textContent=adding?'새 기록으로 시작해요. 지금 쓰는 기록은 그대로 남아요.':'이 브라우저에 기록이 저장돼요. 다른 사람은 기록에서 ‘사용자 바꾸기’를 눌러 주세요.';
 if(adding){
  $('#nickname-title').textContent='새 사용자 추가';
  $('#nickname-value').value='';
  $('#nickname-dialog').showModal();return;
 }
 $('#nickname-title').textContent=player.name?'닉네임 바꾸기':'닉네임을 정해요';
 if(!player.asked)$('#nickname-note').textContent='‘나중에’를 누르면 ‘나그네’로 시작해요. 이름은 기록에서 언제든 바꿀 수 있어요.';
 if(signedIn||ready)$('#nickname-note').textContent='닉네임을 바꿔도 계정에 저장된 공부 기록은 그대로예요.';
 $('#nickname-value').value=player.name;
 $('#nickname-dialog').showModal();
}
const CHARM_HELD=`<g transform="translate(141 92) rotate(9) scale(.8)">${CHARM.replace(/<\/?svg[^>]*>/g,'')}</g>`; // 손에 든 부적
let goodsPick='',putOff=''; // putOff: 방금 벗어 둔 물건
const DRAPE=`<svg class="drape" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true">${[0,1,2,3].map(i=>`<g transform="translate(${i*100})"><path class="c" d="M0 0H100V20Q92 42 50 42T0 20Z"/><path class="f" d="M10 3Q22 32 50 35M90 3Q78 32 50 35M26 3Q34 22 50 25M74 3Q66 22 50 25"/></g>`).join('')}${[0,1,2,3,4].map(i=>`<path class="t" d="M${i*100-5} 0h10l2 34-7 8-7-8z"/>`).join('')}</svg>`; // 무명 휘장과 비단 끈
const wearWith=k=>[...S.wear.filter(w=>w!==k&&!(ITEMS[k].spot&&ITEMS[w].spot===ITEMS[k].spot)),k]; // 같은 자리 물건은 바꿔 든다
function vShop(){ // 좌판에서 물건을 고르면 캐릭터가 걸쳐 보고, 그림 아래 종이에 설명과 값이 나온다
 const {i}=rank(S.grow);
 const goods=[['charm',{n:'연속 부적',p:80,d:'빠진 날마다 한 장씩 쓰여 연속 기록을 지켜 줘요. 조선에서는 단옷날 나쁜 일을 막으려고 대궐 문에 부적을 붙였어요.'},CHARM],
  ...Object.entries(ITEMS).map(([k,x])=>[k,x,`<svg viewBox="${x.v}" aria-hidden="true">${x.a}</svg>`])];
 const [id,x]=goods.find(([k])=>k===goodsPick)||goods.find(([k,x])=>k!=='charm'&&!x.reward&&!S.own.includes(k))||goods[0];
 const worn=S.wear.includes(id),trying=id!=='charm'&&!worn&&id!==putOff;
 const act=id==='charm'&&S.charm>=3?'<button disabled>가득 찼어요</button>':S.own.includes(id)?`<button class="sub" data-wear="${id}" aria-pressed="${worn}">${worn?'벗어 두기':'꾸미기'}</button>`
  :x.reward?'<b>30일 연속 출석 선물</b>':`<button data-buy="${id}" ${S.coin<x.p?'disabled':''}>${S.coin<x.p?`${(x.p-S.coin).toLocaleString()}닢 더 필요`:x.p.toLocaleString()+'닢에 사기'}</button>`;
 const state=(k,x)=>k==='charm'?x.p+'닢':S.wear.includes(k)?'착용 중':S.own.includes(k)?'내 것':x.reward?'선물':x.p.toLocaleString()+'닢';
 return `<div class="market"><div class="stage">${scene(i)}${hero(i,trying?wearWith(id):S.wear,'me',id==='charm'?CHARM_HELD:'')}</div><div class="chosen" aria-live="polite"><h3>${x.n}${id==='charm'?` ${S.charm}/3장`:''}</h3><p>${x.d}</p><div class="act">${act}</div></div>
 <div class="stall">${DRAPE}<h2>한양 장터</h2><div class="shelves">${[goods.slice(0,5),goods.slice(5)].map(list=>`<div class="shelf">${list.map(([k,x,art])=>`<button data-goods="${k}" aria-pressed="${k===id}" aria-label="${x.n}, ${state(k,x)}">${art}<span class="price">${state(k,x)}</span></button>`).join('')}</div>`).join('')}</div></div></div>
 <section class="wrap shop-help"><details class="more"><summary><span>엽전 모으는 법</span></summary><p>한 번에 맞히면 2닢, 다시 풀어 맞히면 1닢, 한 판을 마치면 ${ROUND_REWARD}닢을 받아요. 매일 첫 퀴즈를 마치면 학습 보상 ${DAILY_REWARD}닢, 7일 연속 출석할 때마다 선물 ${WEEK_REWARD}닢을 더 받아요. 리듬 모드는 그날 첫 판에 ${RHYTHM_REWARD}닢을 줘요.</p>
 <p>새 신분이 될 때마다 기념 엽전도 받아요. ${RANKS.slice(1).map(r=>`${r.n} ${r.bonus}닢`).join(', ')}이에요.</p></details>
 <details class="more"><summary><span>신분 오르는 법</span></summary><p>퀴즈 보상 엽전 ${STEP}닢마다 한 단계, 하루에 최대 두 단계 올라요. 리듬 모드에서 받은 엽전으로는 안 올라요. 하루 쉬거나 장터에서 엽전을 써도 신분은 내려가지 않아요. 쉬면 연속 기록만 다시 세요.</p></details>
 <p class="soft">상평통보는 숙종 때인 1678년부터 널리 쓰인 동전이에요.</p></section>`;
}

/* ---------- 한 판 ---------- */
let R=null,tick=null,cur=null;
// 새로고침하거나 브라우저가 화면을 비워도 오늘 풀던 판은 이어서 풀 수 있게 남긴다.
const ROUND_KEY=PROFILES.key('sillok-round-v1');
function keepRound(){
 if(R&&R.state!=='saving')try{localStorage.setItem(ROUND_KEY,JSON.stringify({day:day(),R}))}catch{}
}
function dropRound(){try{localStorage.removeItem(ROUND_KEY)}catch{}}
const solved=r=>r.at+(r.state==='fb'?1:0);
function keptRound(){
 try{
  const {day:d,R:r}=JSON.parse(localStorage.getItem(ROUND_KEY));
  if(d===day()&&r.queue.every(Q)&&r.at<r.queue.length&&solved(r)>0&&r.left>=0&&r.res)return r;
 }catch{}
}
function resumeRound(r){R=r;if(R.state==='fb')R.at++;R.at>=R.queue.length?finish():open()}
addEventListener('pagehide',keepRound);
document.addEventListener('visibilitychange',()=>{if(document.hidden)keepRound()});
// 출제 도구에서 검토한 문항만 대상으로 하는 별도 연습. 기존 125문제에는 등급을 임의로 부여하지 않는다.
const practiceMeta=typeof QUESTION_META==='undefined'?{}:QUESTION_META;
const practiceIds=ALL.filter(id=>practiceMeta[id]&&(window.authorIds?window.authorIds.includes(id):practiceMeta[id].추가!==false));
const filters=['주제','난이도','대상','단계','과정'];
function customPractice(){
 if(!practiceIds.length)return '';
 return `<div class="practice"><h2>맞춤 연습</h2><p>새로 넣은 문제만 골라 풀어요. 연습은 기록과 보상에 반영되지 않아요.</p>
 <div class="controls">${filters.map(k=>{
  const values=[...new Set(practiceIds.map(id=>practiceMeta[id][k]))].sort((a,b)=>String(a).localeCompare(String(b),'ko',{numeric:true}));
  return `<label>${k}<select data-filter="${k}"><option value="">전체</option>${values.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label>`
 }).join('')}</div><button class="sub" id="practice-start">${Math.min(ROUND,practiceIds.length)}문제 연습하기</button></div>`;
}
function practicePool(){
 const fields=[...document.querySelectorAll('[data-filter]')];
 return practiceIds.filter(id=>fields.every(f=>!f.value||String(practiceMeta[id][f.dataset.filter])===f.value));
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-filter]'))return;
 const n=practicePool().length,b=$('#practice-start');b.disabled=!n;
 b.textContent=n?Math.min(ROUND,n)+'문제 연습하기':'조건에 맞는 문제가 없어요';
});
// 천민, 평민 전반·후반, 중인, 양반 전반·후반, 왕 순서
const levels=['하','하','하중','중','중상','상','왕'];

function currentBand(){
 const {i,k}=rank(S.grow);
 return [0,k<=5?1:2,3,k<=4?4:5,6][i];
}
function quotas(b){
 const l=levels[b],n=S.rotation[l]%2?7:8;
 return l==='왕'?{'비교':4,'원인과 결과':4,'자료 읽기':4,'복습':3}:l.length===1?{[l]:15}:{[l[0]]:n,[l[1]]:15-n};
}
function storyPick(u,b){
 const pool=storyIds.filter(id=>u===MIX||parseInt(id)===u);
 const chosen=[],topics=new Set(),answers=new Set(),readings=new Set();
 // 같은 짧은 글로 만든 두 문제는 한 판에 함께 내지 않는다.
 function take(ids,n,review=false){
  const tries=id=>S.seen[id]?1+S.seen[id][0]+S.seen[id][1]:0;
  const sorted=review?ids:shuffle(ids).sort((a,b)=>tries(a)-tries(b));
  for(let pass=0;pass<2&&n;pass++)for(const id of sorted){
   const m=editorial[id],topic=m?.topic||Q(id)[2],answer=Q(id)[1]==='c'?Q(id)[3]:null;
   const reading=Q(id)[2].split('\n')[0];
   if(chosen.includes(id)||readings.has(reading))continue;
   if(!pass&&(topics.has(topic)||answer&&answers.has(answer)))continue;
   chosen.push(id);topics.add(topic);if(answer)answers.add(answer);
   readings.add(reading);
   if(!--n)break;
  }
 }
 if(b===6)take(wrongs().filter(id=>editorial[id]&&(u===MIX||parseInt(id)===u)),3,true);
 for(const [k,n] of Object.entries(quotas(b))){
  if(k==='복습')continue;
  take(pool.filter(id=>(b===6?editorial[id].kind:editorial[id].level)===k),n);
 }
 if(b===6)take(pool.filter(id=>editorial[id].level==='상'),ROUND-chosen.length);
 return shuffle(chosen);
}
function pick(u){
 if(typeof u==='number')return storyPick(u,currentBand());
 const course=COURSES.find(c=>c.key===u);
 if(course)return shuffle(courseNormal(course)).slice(0,10);
 if(u==='practice')return shuffle(practicePool()).slice(0,ROUND);
 const pool=u==='frequent'?wrongs().filter(i=>S.seen[i][1]>=2).slice(0,ROUND):wrongs();
 const score=i=>{const s=S.seen[i];return(s?s[2]?0:2+Math.min(3,s[0]):1)+Math.random()*1.500};
 return shuffle(pool.map(i=>[score(i),i]).sort((a,b)=>a[0]-b[0]).slice(0,ROUND).map(x=>x[1]));
}
function start(u){const ids=pick(u);if(!ids.length)return alert('아직 풀 수 있는 문제가 없어요.');
 const level=typeof u==='number'?levels[currentBand()]:'';
 R={u,mix:level.length===2?level:null,queue:ids,total:ids.length,at:0,left:SECONDS,res:{},state:'q',rank:rank(S.grow).i,name:player.name};open()}
function open(){
 $('#play').hidden=false;document.body.style.overflow='hidden';
 const i=R.rank??rank(S.grow).i;
 $('#play').innerHTML=`<div class="top wrap"><button class="sub" id="x" aria-label="그만하기">${CROSS}</button><div class="bar" id="quiz-progress" role="progressbar" aria-label="퀴즈 진행" aria-valuenow="0"><i id="pg"></i></div><span class="clock" id="clock"></span></div>
 <div class="trail-wrap wrap"><div class="quiz-trail" id="quiz-trail">${scene(i)}<div class="trail-track"><div class="trail-mover">${hero(i,S.wear)}</div></div><p class="trail-speech" id="trail-speech" role="status"></p></div></div>
 <div class="body" id="body"></div><div id="fb" aria-live="polite"></div>`;
 clearInterval(tick);let last=Date.now();
 tick=setInterval(()=>{const n=Date.now(),d=(n-last)/1000;last=n;if(!document.hidden&&!$('#quit').open&&R)R.left=Math.max(0,R.left-Math.min(d,2));clock()},250);
 clock();ask();
}
function clock(){const e=$('#clock');if(!e||!R)return;const s=Math.ceil(R.left);e.textContent=s?`${s/60|0}:${String(s%60).padStart(2,'0')}`:'마지막 문제'}
function trail(motion,message=''){
 const percent=(R.at+(motion==='walk'?0:1))/R.queue.length*100;
 const path=$('#quiz-trail');
 $('#pg').style.width=percent+'%';
 $('#quiz-progress').setAttribute('aria-valuenow',Math.round(percent));
 path.style.setProperty('--trail-progress',percent+'%');
 path.dataset.motion=motion;
 path.dataset.side=percent<50?'right':'left';
 $('#trail-speech').textContent=message;
}
function ask(){
 const id=R.queue[R.at],q=Q(id),again=R.at>=R.total;R.state='q';
 $('#play').classList.remove('tight','bare');trail('walk');$('#fb').innerHTML='';
 cur={id,q,again,miss:0,sel:null,seq:[],hit:0};
 let o='';
 if(q[1]==='c'){cur.list=shuffle([q[3],...q[4]]);o=`<div class="opts">${cur.list.map((t,i)=>`<button data-c="${i}"><span class="k">${i+1}</span>${esc(t)}</button>`).join('')}</div>`}
 if(q[1]==='o'){cur.list=[true,false];o=`<div class="opts ox"><button data-c="0" style="color:var(--blue)" aria-label="맞다">O</button><button data-c="1" style="color:var(--no)" aria-label="아니다">X</button></div>`}
 if(q[1]==='s'){do cur.list=shuffle(q[3]);while(cur.list.join()===q[3].join());o=`<div class="opts">${cur.list.map((t,i)=>`<button data-s="${i}"><span class="k"></span>${esc(t)}</button>`).join('')}</div><button class="go" id="check" disabled style="margin-top:20px;width:100%">순서 확인</button>`}
 if(q[1]==='m'){const indices=q[3].map((_,i)=>i);cur.a=shuffle(indices);do cur.b=shuffle(indices);while(indices.length>2&&cur.a.every((n,i)=>cur.b[i]===n));o=`<div class="opts pair">${indices.map(i=>`<button data-m="a${cur.a[i]}">${esc(q[3][cur.a[i]][0])}</button><button data-m="b${cur.b[i]}">${esc(q[3][cur.b[i]][1])}</button>`).join('')}</div>`}
 const [intro,question]=editorial[id]?q[2].split('\n'):[q[2]];
 $('#body').innerHTML=`<div class="q"><span class="tag ${q[0]}">${q[0]}</span>${editorial[id]?` <span class="soft">${again?"복습":(R.at+1)+"/"+R.total}</span>`:""}${again?' <span class="soft">다시 풀어 봐요</span>':''}${question?`<p class="story-line">${esc(intro)}</p>`:""}<h2 tabindex="-1">${esc(question||intro)}</h2>${practiceMeta[id]?.그림?`<img style="display:block;max-width:100%;max-height:30vh;margin:0 auto 12px" src="${esc(practiceMeta[id].그림)}" alt="${esc(practiceMeta[id].그림설명||'문제 그림')}">`:''}${o}</div>`;$('#body').scrollTop=0;keepRound();
}
function judge(ok,pick){ // pick: 고른 보기. 틀린 객관식이면 그 보기가 무엇인지도 알려 준다
 R.state='fb';const{id,q,again}=cur,why=!ok&&pick&&whyNot(id,pick);
 document.querySelectorAll('#body button').forEach(b=>b.disabled=true);if($('#check'))$('#check').remove();
 if(!again){R.res[id]=ok?2:0;if(!ok)R.queue.push(id)}else if(ok)R.res[id]=1;
 if(R.at===R.queue.length-1)R.ms=Math.max(1,Math.round((SECONDS-R.left)*1000));
 ok?beep(660,880):beep(240,200);
 trail(ok?'jump':'encourage',ok?'':'괜찮아요! 다시 해 봐요.');
 $('#fb').innerHTML=`<div class="fb ${ok?'':'x'}"><div class="wrap"><div><h3>${ok?['얼씨구, 맞았어요!','참 잘했소!','정답이오!'][Math.random()*3|0]:'아쉬워요!'}</h3>${ok||q[1]==='m'?'':`<p><b>정답: ${esc(answer(q))}</b></p>`}<p>${esc(q.at(-1))}</p>${why?`<p class="why"><b>${esc(pick)}</b> ${esc(why)}</p>`:''}</div><button class="go" id="cont">계속</button></div></div>`;
 $('#cont').focus({preventScroll:true});makeRoom();keepRound();
}
function makeRoom(){ // 설명 칸이 올라와도 보기가 모두 보이게 한다
 const play=$('#play'),body=$('#body'),opts=$('#body .opts'),over=()=>opts.offsetTop+opts.offsetHeight+10-body.clientHeight;
 if(over()>0)play.classList.add('tight');
 if(opts.offsetHeight+20>body.clientHeight)play.classList.add('bare');
 body.scrollTop=Math.max(0,over());
}
function advance(){if(!R||R.state!=='fb')return;R.at++;if(R.left<=0||R.at>=R.queue.length)finish();else ask()}
function tap(b){
 if(!R||R.state!=='q'||!b||b.disabled)return;const{q}=cur;
 if(b.dataset.c){const v=cur.list[b.dataset.c],ok=v===q[3];b.classList.add(...(ok?['good1','hit']:['bad']));if(!ok){const a=document.querySelector(`[data-c="${cur.list.indexOf(q[3])}"]`);a.style.setProperty('--n',3);a.classList.add('good1')}judge(ok,q[1]==='c'?v:'')}
 else if(b.dataset.s){const i=+b.dataset.s,p=cur.seq.indexOf(i);p<0?cur.seq.push(i):cur.seq.splice(p,1);
  document.querySelectorAll('[data-s]').forEach(e=>{const n=cur.seq.indexOf(+e.dataset.s);e.classList.toggle('sel',n>=0);e.firstChild.textContent=n<0?'':n+1});$('#check').disabled=cur.seq.length<q[3].length;bump(b.firstChild)}
 else if(b.dataset.m){const[k,n]=b.dataset.m;
  if(cur.sel&&cur.sel.dataset.m[0]!==k){const a=cur.sel;a.classList.remove('sel');cur.sel=null;
   if(a.dataset.m[1]===n){for(const e of[a,b]){e.classList.add('good1','hit');e.disabled=true;e.insertAdjacentHTML('afterbegin',`<span class="k">${cur.hit+1}</span>`)}beep(700);if(++cur.hit===q[3].length)judge(cur.miss<(q[3].length===2?1:2))}
   else{cur.miss++;beep(240);for(const e of[a,b]){e.classList.add('bad');setTimeout(()=>e.classList.remove('bad'),500)}}}
  else{cur.sel?.classList.remove('sel');cur.sel=cur.sel===b?null:b;cur.sel?.classList.add('sel')}}
}
function checkOrder(){const ok=cur.seq.every((i,n)=>cur.list[i]===cur.q[3][n]);document.querySelectorAll('[data-s]').forEach(e=>{const n=cur.seq.indexOf(+e.dataset.s);e.classList.remove('sel');e.style.setProperty('--n',n);e.classList.add(cur.list[+e.dataset.s]===cur.q[3][n]?'good1':'bad')});judge(ok)}
// 사관의 한마디: 이번 판의 결과만 적는다. 문제 은행에 없는 역사 이야기를 지어내지 않는다.
const COUNT=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두','열세','열네','열다섯'];
const HOW=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열','열하나','열둘','열셋','열넷','열다섯'];
const closed=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&c%28>0}; // 받침이 있는지
const eul=w=>w+(closed(w)?'을':'를');
function topic(u){
 const c=COURSES.find(c=>c.key===u);
 if(c)return c.name.replace(' 배움길','')+' 이야기';
 if(typeof u!=='number')return '지난번에 놓친 문제';
 if(u===MIX)return '조선 온 시대의 일';
 const k=UNITS[u].kings.split(/ [·~] /),a=k[0],z=k.at(-1);
 return k.length===2&&UNITS[u].kings.includes('·')?`${a}${closed(a)?'과':'와'} ${z} 때의 일`:`${a}부터 ${z}까지의 일`;
}
function annal(r,first,second){
 const ids=Object.keys(r.res),n=ids.length,miss=n-first,most=first/n>=.8;
 const stuck=ids.filter(i=>r.res[i]!==2&&Q(i)[1]==='c').map(i=>Q(i)[3]).find(a=>a.length<10&&a.split(' ').length<3);
 const said=!miss?'하나도 막힘이 없었다.'+(n<10?'':' 듣던 이들이 모두 감탄하였다.')
  :(first?`${eul(HOW[first])} 단번에 답하였다.`:'단번에 답한 것이 없었다.')+(most?` 어찌 기특하지 않으랴.${stuck?` 다만 ${esc(stuck)} 앞에서 붓을 멈추었다.`:''}`
  :second?` 막힌 것을 다시 물으니 ${second===miss?'모두':eul(HOW[second])} 답하였다.`:' 배움은 본디 막히며 나아가는 법이다.');
 return `${esc(player.name)||'나그네'}에게 ${topic(r.u)} ${COUNT[n]} 가지를 물으니 ${said}`;
}
function endScreen(i,html){
 $('#play').hidden=false;document.body.style.overflow='hidden';
 $('#play').innerHTML=`<div class="finish"><div class="body"><div class="stage">${scene(i)}${hero(i,S.wear,'me')}</div><div class="report">${html}</div></div><div class="last"><button class="go" id="home">계속</button></div></div>`;
 const stage=$('.finish .stage');stage.style.cssText=`flex:none;height:${stage.offsetHeight}px`; // 펼쳐 봐도 그림 크기는 그대로
 $('#home').focus({preventScroll:true});
 setTimeout(()=>hop($('.finish .me')),260);
}
async function finish(){
 if(!R||R.state==='saving')return;
 const round=R;round.state='saving';clearInterval(tick);
 if($('#cont'))$('#cont').disabled=true;
 if($('#x'))$('#x').disabled=true;
 if(round.u==='practice'){finishRound();return}
 const ok=await changeProgress(()=>{if(R===round)finishRound();return true});
 if(ok===false&&R===round){close();alert('저장소에 접근할 수 없어 기록을 덮어쓰지 않았어요. 기록에서 백업을 확인해 주세요.')}
}
function finishRound(){
 clearInterval(tick);const r=R,ids=Object.keys(r.res),first=ids.filter(i=>r.res[i]===2).length,second=ids.filter(i=>r.res[i]===1).length,was=rank(S.grow),fin0=isDone();
 const course=COURSES.find(c=>c.key===r.u);
 if(r.u==='practice'||(course&&r.total<10)){
  R=null;dropRound();
  endScreen(was.i,`<h2>맞춤 연습 완료!</h2><p>${ids.length}문제 중 ${first}문제를 한 번에 맞혔어요. 다시 맞힌 문제는 ${second}개예요.</p>`);return;
 }
 for(const i of ids){const s=S.seen[i]??=[0,0,0],ok=r.res[i]===2;s[ok?0:1]++;s[2]=ok?0:1;
  const prev=S.review[i];
  if(!ok||prev)S.review[i]={level:ok?Math.min(2,prev.level+1):0,last:prev?day():''};
 }
 // 처음 시작한 구간을 기준으로, 끝낸 혼합 판만 다음 비율로 바꾼다.
 if(r.mix==='하중'||r.mix==='중상')S.rotation[r.mix]++;
 const a=attend(),week=a.due.filter(isWeek).length*WEEK_REWARD,earned=first*2+second+ROUND_REWARD+(a.first?DAILY_REWARD:0)+week;
 const before=S.grow,gained=Math.min(growthLeft(),earned,STEP*DAYS-before);
 if(S.growthDay!==day()){S.growthDay=day();S.dailyGrowth=0}
 S.grow+=gained;S.dailyGrowth+=gained;
 const enough=first/r.total>=.8,got=typeof r.u==='number'&&enough&&(S.stars[r.u]||0)<3;if(got)S.stars[r.u]=(S.stars[r.u]||0)+1;
 const lv=rank(S.grow),now=lv.i,up=now>was.i,step=Math.floor(S.grow/STEP)-Math.floor(before/STEP),fin=isDone()&&!fin0,full=growthLeft()===0;
 const promotions=RANKS.slice(S.promoted+1,now+1);
 const pieces=[];
 let {coins:extra,gifts}=bonuses(a.due,a.fresh);
 if(a.due.includes(21)){
  const bonus=collectPuzzlePieces(true);
  pieces.push(...bonus);
  gifts.push(bonus.length?'21일 연속 새 퍼즐 조각 1개':'21일 연속 퍼즐 완성 기념 100닢');
  if(!bonus.length)extra+=100;
 }
 pieces.push(...collectPuzzlePieces());
 const coins=earned+extra+promotions.reduce((sum,r)=>sum+r.bonus,0)+pieces.filter(e=>e.complete).length*PUZZLE_REWARD;
 const ranked=recordSpeed(r,first,enough);
 unnamed=r.name?null:[r,first,enough];
 S.promoted=Math.max(S.promoted,now);
 if(promotions.includes(RANKS.at(-1)))S.kings++;
 S.coin+=coins;S.earned+=coins;
 const labels=[`퀴즈 ${first*2+second+ROUND_REWARD}닢`,a.first&&'첫 판 40닢',week&&`7일마다 ${week}닢`,...gifts,
  ...promotions.map(p=>p.n+' 승급 '+p.bonus+'닢'),
  ...pieces.map(p=>p.puzzle.name+(p.complete?' 완성 100닢':p.duplicate?' 중복 조각':' 조각'))];
 S.rewards.push({date:day(),text:labels.filter(Boolean).join(' · '),coins});
 R=null;save('퀴즈 완료');dropRound();
 if(browserOnly()&&!/Firefox/.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{}); // 저장 공간이 모자라도 먼저 지우지 않게 부탁한다
 beep(...(up||fin?[523,659,784,1047]:[523,659,784]));
 const miss=ids.filter(i=>r.res[i]!==2);
 const fresh=pieces.filter(p=>!p.duplicate).length,has=word=>gifts.some(g=>g.includes(word));
 const haul=[coins+'닢',got&&'별 하나',fresh&&'그림 조각 '+(HOW[fresh]||fresh+'개'),has('부적 1장')&&'부적 한 장',has('노리개')&&'달빛 노리개',has('칭호')&&'실록 박사 칭호'].filter(Boolean).join(', ');
 const more=[`연속 ${S.streak}일째 나왔어요.`,a.used?`부적 ${a.used}장이 연속 기록을 지켜 주었어요.`:'',fin||fin0?'':full?'오늘 오를 만큼 다 올랐어요. 남은 엽전은 장터에서 써요.':`다음 단계까지 ${STEP-S.grow%STEP}닢 남았어요.`,browserOnly()&&!storageError&&!backupError?'기록 저장과 자동 백업도 마쳤어요.':''];
 endScreen(now,`<h2>${fin?`${DAYS}단계 도전 완주!`:up?`이제 ${RANKS[now].n}이 되었어요!`:step>0?`${lv.name}가 되었어요`:'한 판 끝! 수고했소'}</h2>
 ${fin0?'':climb(`<p>${fin?`${RANKS[now].n} ${RANKS[now].steps}칸을 모두 채웠어요`:full?'오늘 오를 수 있는 <b>2칸</b>을 다 올랐어요':step?`이번 판 <b>${gained}닢</b>으로 <b>${step}칸</b> 올랐어요`:`이번 판 ${gained}닢, 다음 칸까지 <b>${toStep()}닢</b>`}</p>`,up?0:was.k-1)}
 <p>${ids.length}문제 중 ${first}문제를 한 번에 맞혔어요.${ranked?ONLINE.solo?' 신분별 속도 기록도 남았어요!':' 속도 랭킹에도 올랐어요!':''}</p>${up?`<p>${RANKS[now].d}</p>`:''}
 <p class="annal"><small>사관은 적는다</small>${annal(r,first,second)}${fin?` 이날 ${DAYS}단계를 모두 올랐다.`:up?` 이날 ${RANKS[now].n}이 되었다.`:''}</p>
 ${browserOnly()&&(storageError||backupError)?`<p role="status" style="color:var(--no)"><b>${storageError?'저장 실패 · 기록에서 파일로 백업해 주세요':'학습 기록 저장됨 · 자동 백업 실패'}</b></p>`:''}
 <details class="more"><summary>${COIN}<span>${eul(haul)} 받았어요</span></summary><ul>${labels.filter(Boolean).map(t=>`<li>${t}</li>`).join('')}<li>${more.filter(Boolean).join(' ')}</li></ul>${pieces.length?'<button class="sub" id="reward-puzzle">명화 퍼즐 보기</button>':''}</details>
 ${miss.length?`<details class="more"><summary><span>틀린 문제 ${miss.length}개 보기</span></summary><ul>${miss.map(i=>`<li>${esc(Q(i)[2])}<b>${esc(answer(Q(i)))}</b></li>`).join('')}</ul></details>`:''}
 ${course&&RHYTHM.coursePool(course).length?`<button class="line" data-course-beat="${course.key}">♫ ${course.name} 리듬으로 복습하기</button>`:''}`);
}
function close(){clearInterval(tick);R=null;dropRound();$('#play').hidden=true;$('#play').innerHTML='';document.body.style.overflow='';render();if(view==='sillok')seeNow();turn();track()}

function leave(){close();if(!player.asked&&attendance())showNickname()} // 결과 화면을 닫는다. 첫 판 뒤에 한 번만 닉네임을 묻는다

/* ---------- 휴대폰의 뒤로 가기 ---------- */
// 첫 화면에서 벗어나면 방문 기록을 한 칸 쌓아 두고, 뒤로 가기를 누르면 게임을 나가는 대신 열린 것부터 하나씩 닫는다.
let deep=!!history.state?.deep,skip=false;
history.scrollRestoration='manual';
const opened=()=>[...document.querySelectorAll('dialog[open]')].at(-1);
const inside=()=>view!=='path'||!$('#play').hidden||!$('#rhythm').hidden||!!opened();
function track(){
 try{
  if(inside()&&!deep){history.pushState({deep:1},'');deep=true}
  else if(!inside()&&deep&&parent===window){deep=false;skip=true;history.back()} // 다른 사이트 안에 담겨 있을 때는 바깥 화면을 건드리지 않는다
 }catch{}
}
function goBack(){
 const box=opened();
 if(box)box.close();
 else if(!$('#rhythm').hidden)RHYTHM.back();
 else if(!$('#play').hidden){if(!R)leave();else if(R.state!=='saving')$('#quit').showModal()}
 else show(PARENT[view]||'path');
}
addEventListener('popstate',()=>{
 deep=false;
 if(skip)skip=false;
 else if(inside())goBack();
 else return history.back();
 track();
});

/* ---------- 누르기와 자판 ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.view){show(d.view);if(d.group){const h=document.querySelectorAll('.group h3')[d.group];h.scrollIntoView();h.focus({preventScroll:true})}}
 else if(d.era!==undefined){PARENT.time='sillok';show('time');const h=document.querySelectorAll('.age h3')[d.era];h.parentNode.scrollIntoView();h.focus({preventScroll:true})} // 뒤로 가면 배움길로 돌아온다
 else if(d.rank!==undefined){document.querySelectorAll('[data-rank]').forEach(e=>e.setAttribute('aria-pressed',e===b));$('#rank-story').textContent=RANKS[d.rank].d}
 else if(d.log)openLog(+d.log);
 else if(b.id==='to-backup'){show('log');openLog(2);$('.logtabs').scrollIntoView()}
 else if(d.pick!==undefined)changeProgress(()=>{S.course=d.pick;save('배움길 고르기');show('path');$('.pick').focus({preventScroll:true})});
 else if(d.course)start(d.course);
 else if(d.courseBeat){
  if(!$('#play').hidden)close();
  RHYTHM.openCourse(d.courseBeat);
 }
 else if(d.speed){speedRank=+d.speed;render();$(`[data-speed="${speedRank}"]`).focus({preventScroll:true})}
 else if(b.id==='practice-start')start('practice');
 else if(b.id==='n-rank-board')show('rank');
 else if(b.id.startsWith('n-')){
  if(b.id==='n-speed'){if(!signedIn)player=readPlayer();speedRank=rank(S.grow).i}
  show(b.id.slice(2));
 }
 else if(b.id==='to-install')showInstall();
 else if(b.id==='install-close')$('#install').close();
 else if(b.id==='to-climb')showClimb();
 else if(b.id==='climb-close')$('#climb-rule').close();
 else if(b.id==='again-yes'){const r=keptRound();$('#again').close();if(r)resumeRound(r)}
 else if(b.id==='again-no'){dropRound();$('#again').close()}
 else if(d.unit)start(['wrong','frequent'].includes(d.unit)?d.unit:+d.unit);
 else if(d.c||d.s||d.m)tap(b);
 else if(b.id==='check')checkOrder();
 else if(b.id==='cont')advance();
 else if(b.id==='x')$('#quit').showModal();
 else if(b.id==='q-stay')$('#quit').close();
 else if(b.id==='q-leave'){$('#quit').close();close()}
 else if(b.id==='home')leave();
 else if(b.id==='reward-puzzle'){view='puzzle';leave();seeNow()}
 else if(b.id==='switch-user')showProfiles();
 else if(b.id==='profile-close')$('#profile-dialog').close();
 else if(b.id==='profile-add')showNickname(true);
 else if(d.profile!==undefined&&canSwitch())switchTo(d.profile);
 else if(b.id==='edit-name'||b.id==='profile-rename'){$('#profile-dialog').close();showNickname()}
 else if(b.id==='later-name')$('#nickname-dialog').close();
 else if(b.id==='prev'||b.id==='next'){month+=b.id==='prev'?-1:1;render()}
 else if(b.id==='anew')changeProgress(()=>{S.grow=0;S.promoted=0;S.puzzleStage=0;S.begin=S.days[day()]?day():'';save('새 도전');render();scrollTo(0,0)});
 else if(b.id==='mute')changeProgress(()=>{S.mute=!S.mute;save('소리 설정');render()});
 else if(d.buy)changeProgress(()=>{
  const k=goodsPick=d.buy,price=k==='charm'?80:ITEMS[k]?.p;
  if(!price||S.coin<price||(k==='charm'?S.charm>=3:S.own.includes(k)))return;
  S.coin-=price;
  if(k==='charm')S.charm++;else{S.own.push(k);S.wear=wearWith(k)}
  save('장터 구입');beep(784,1047);render();hop($('.stage .me'));bump($('#purse svg'));
  $(k==='charm'?'[data-buy="charm"]':`[data-wear="${k}"]`)?.focus({preventScroll:true});
 });
 else if(d.goods){goodsPick=d.goods;putOff='';render();hop($('.stage .me'));$(`[data-goods="${d.goods}"]`).focus({preventScroll:true})}
 else if(d.wear)changeProgress(()=>{
  if(!S.own.includes(d.wear))return;goodsPick=d.wear;putOff=S.wear.includes(d.wear)?d.wear:'';
  const i=S.wear.indexOf(d.wear);
  if(i<0)S.wear=wearWith(d.wear);else S.wear.splice(i,1);
  save('꾸미기');render();hop($('.stage .me'));$(`[data-wear="${d.wear}"]`)?.focus({preventScroll:true});
 });
});
document.addEventListener('click',track);
document.addEventListener('close',track,true); // Esc로 닫은 창
$('#nickname-value').addEventListener('input',e=>e.target.setCustomValidity(''));
$('#nickname-form').addEventListener('submit',e=>{
 e.preventDefault();
 const input=$('#nickname-value'),name=nickname(input.value);
 if(!name){input.value='';input.reportValidity();return}
 const adding=!!e.target.dataset.adding;
 if(nameTaken(name,adding)){input.setCustomValidity('이미 쓰고 있는 닉네임이에요. 다른 이름을 골라 주세요.');input.reportValidity();return}
 if(adding){if(canSwitch())switchTo(null,name);return}
 player=readPlayer();player.name=name;player.asked=true;savePlayer();
 if(unnamed){unnamed[0].name=name;recordSpeed(...unnamed);unnamed=null}
 if(signedIn)save();
 $('#nickname-dialog').close();render();
});
$('#nickname-dialog').addEventListener('close',()=>{
 if(!player.asked){player.asked=true;savePlayer();notice='‘나그네’로 시작해요. 이름은 기록에서 바꿀 수 있어요.';updateStatus()}
});
document.addEventListener('keydown',e=>{if(!R||$('#quit').open||e.repeat||e.ctrlKey||e.metaKey)return;
 if(/^[1-4]$/.test(e.key)){const b=document.querySelector(`[data-c="${e.key-1}"],[data-s="${e.key-1}"]`);if(b)tap(b)}
 else if(/^[oxOX]$/.test(e.key)&&cur.q[1]==='o')tap(document.querySelector(`[data-c="${/o/i.test(e.key)?0:1}"]`));
 else if(e.key==='Escape')$('#quit').showModal()});
const hot=window.claude?.hot;
function boot(d){
 render();
 const kept=keptRound();
 if(d?.R?.queue?.every(Q))resumeRound(d.R);
 else{
  if(Object.hasOwn(NAV,d?.view)){view=d.view;render()}
  if(kept){$('#again-text').textContent=`${kept.total}문제 중 ${Math.min(solved(kept),kept.total)}문제를 풀었어요. 이어서 풀까요?`;$('#again').showModal()}
 }
 connect();
}
hot?.snapshot?.(()=>({R,view}));
async function begin(){
 const status=document.createElement('div');
 status.id='sync-status';status.role='status';status.className='wrap soft';
 $('#main').before(status);
 if(account){
  document.body.inert=true;status.textContent='계정 기록을 불러오는 중이에요.';
  try{
   const data=await account.init();
   if(data){
    signedIn=true;
    if(data.progress){S=clean(data.progress);player.name=nickname(data.name);player.asked=true;account.flush()}
    else{
     if(!S.rev||!confirm('이 기기의 학습 기록과 닉네임을 새 계정에 복사할까요? 취소하면 빈 계정으로 시작해요.')){
      S=clean();player.name='';player.asked=false;
     }
     S.uid='';save();
    }
   }
  }catch{account=null;alert('계정 연결에 실패했어요. 이 브라우저의 별도 기록으로 시작해요.')}
  finally{document.body.inert=false}
 }
 if(browserOnly()&&!storageError&&S.rev&&!snapshots().length){
  await changeProgress(()=>checkpoint(S,'기존 기록'));
 }
 hot?.ready?hot.ready(boot):boot(hot?.data);
}
begin();
}
