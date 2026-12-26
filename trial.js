// 홍보용 체험판. 정식판의 프로필·계정·저장소·랭킹과 연결하지 않는다.
(()=>{
'use strict';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)'),SECONDS=300;
const prefix='historygo-trial-v1:',memory=new Map();
let temporary=false;
function read(k){
 try{return JSON.parse(localStorage.getItem(prefix+k))??memory.get(k)}catch{temporary=true;return memory.get(k)}
}
function write(k,v){
 memory.set(k,v);
 try{if(v==null)localStorage.removeItem(prefix+k);else localStorage.setItem(prefix+k,JSON.stringify(v))}catch{temporary=true}
}
const S={wear:[],mute:!!read('mute')};
const count=mode=>read(mode+2)?2:read(mode+1)?1:0;
const Q=id=>editorial[id],bump=e=>{if(!calm.matches)e.animate([{transform:'scale(1.3)'},{transform:'scale(1)'}],200)};
const stages=[
 [
  "0-51",
  "0-122",
  "0-20",
  "0-24",
  "0-107",
  "0-45",
  "0-32",
  "0-106",
  "0-125",
  "0-124",
  "0-40",
  "0-54",
  "0-111",
  "0-33",
  "0-113"
 ],
 [
  "1-50",
  "1-118",
  "1-119",
  "1-26",
  "1-47",
  "1-107",
  "1-109",
  "1-120",
  "1-35",
  "1-36",
  "1-121",
  "1-30",
  "1-108",
  "1-105",
  "1-45"
 ]
];
const editorial={
 "0-51": [
  "인물",
  "c",
  "조선을 세우고 첫 번째 왕이 된 사람은 누구일까요?",
  "이성계",
  [
   "정몽주",
   "정도전",
   "최영"
  ],
  "왕이 된 뒤 태조라고 불린 사람은 이성계예요. 정도전과 이방원도 조선 건국에 힘을 보탰어요."
 ],
 "0-122": [
  "제도·문화",
  "c",
  "조선 바로 앞의 나라는?",
  "고려",
  [
   "신라",
   "백제"
  ],
  "고려 다음에 조선이 세워졌어요."
 ],
 "0-20": [
  "사건",
  "c",
  "태조가 1394년에 새 도읍으로 정한 곳은?",
  "한양",
  [
   "개경",
   "평양",
   "경주"
  ],
  "한양은 지금의 서울이에요. 나라 한가운데에 있고 한강이 흘러 교통이 편했어요."
 ],
 "0-24": [
  "사건",
  "c",
  "한양에서 배에 곡식을 싣고 서해 쪽으로 가려 해요. 한양 남쪽을 흐르는 큰 강은?",
  "한강",
  [
   "두만강",
   "낙동강",
   "압록강"
  ],
  "한양은 한강을 통해 여러 지방에서 물자를 받아들였어요."
 ],
 "0-107": [
  "제도·문화",
  "c",
  "한양의 남대문은 숭례문이에요. 성의 어느 쪽 문일까요?",
  "남쪽",
  [
   "북쪽",
   "동쪽"
  ],
  "남대문은 남쪽에 있는 큰 문이에요."
 ],
 "0-45": [
  "제도·문화",
  "c",
  "왕의 곁에서 말과 행동을 기록한 관리를 무엇이라고 할까요?",
  "사관",
  [
   "역관",
   "의관",
   "암행어사"
  ],
  "사관이 쓴 기록인 '사초'는 실록을 만드는 중요한 자료가 되었어요."
 ],
 "0-32": [
  "제도·문화",
  "c",
  "태종이 억울한 백성의 사연을 듣겠다며 궁궐 앞에 단 북은?",
  "신문고",
  [
   "자격루",
   "측우기",
   "봉수"
  ],
  "억울한 일이 있으면 북을 쳐서 알리게 했어요. 하지만 실제로 치기까지는 절차가 까다로웠어요."
 ],
 "0-106": [
  "사건",
  "c",
  "왕이 되기 전 이성계는 군사를 이끌었어요. 그때 맡은 일은?",
  "장군",
  [
   "농부",
   "상인"
  ],
  "장군으로서 나라를 지켰어요."
 ],
 "0-125": [
  "제도·문화",
  "o",
  "조선을 세운 태조가 곧 세종이다.",
  false,
  "태조는 첫 번째, 세종은 네 번째 임금이에요."
 ],
 "0-124": [
  "제도·문화",
  "m",
  "한양의 길에서 만나는 곳을 이어요.",
  [
   [
    "궁궐",
    "왕이 지내는 곳"
   ],
   [
    "시장",
    "물건을 파는 곳"
   ],
   [
    "나루",
    "배를 타는 곳"
   ]
  ],
  "사람들은 볼일에 따라 다른 곳을 찾아갔어요."
 ],
 "0-40": [
  "사건",
  "c",
  "경복궁 정문 앞에서 친구를 만나기로 했어요. 어느 문으로 가야 할까요?",
  "광화문",
  [
   "흥인지문",
   "숭례문",
   "돈의문"
  ],
  "광화문은 궁궐의 문이고 나머지 셋은 한양도성의 문이에요."
 ],
 "0-54": [
  "인물",
  "c",
  "오늘날의 신분증처럼 자신이 누구인지 밝히려고 지닌 작은 표는?",
  "호패",
  [
   "마패",
   "홍패",
   "공명첩"
  ],
  "호패에는 이름 등 주인의 정보가 담겼어요. 마패는 공무로 말을 빌릴 때 보였어요."
 ],
 "0-111": [
  "사건",
  "c",
  "정몽주는 고려를 지키려 했어요. 새 나라를 세우는 일에 찬성했을까요?",
  "반대했어요",
  [
   "찬성했어요"
  ],
  "고려를 그대로 이어 가고 싶었어요."
 ],
 "0-33": [
  "시대",
  "s",
  "새 나라가 서기까지  ·  먼저 일어난 일부터 놓으세요.",
  [
   "위화도 회군",
   "조선 건국",
   "한양으로 도읍을 옮김"
  ],
  "고려의 장수 이성계가 군대를 돌려 돌아왔어요. 뒤에 조선을 세우고 수도를 옮겼어요."
 ],
 "0-113": [
  "인물",
  "c",
  "이방원은 조선의 세 번째 임금이 됐어요. 태조, 정종 다음 임금은?",
  "태종",
  [
   "세종",
   "영조"
  ],
  "이방원이 바로 태종이에요."
 ],
 "1-50": [
  "인물",
  "c",
  "백성을 위해 훈민정음을 만든 왕은?",
  "세종",
  [
   "태종",
   "성종",
   "정조"
  ],
  "세종은 글을 몰라 억울한 일을 당하는 백성을 위해 새 글자를 만들었어요."
 ],
 "1-118": [
  "제도·문화",
  "c",
  "훈민정음을 오늘날 부르는 이름은?",
  "한글",
  [
   "한자",
   "영어"
  ],
  "우리가 지금 쓰는 한글이에요."
 ],
 "1-119": [
  "제도·문화",
  "o",
  "세종은 조선의 첫 번째 임금이었다.",
  false,
  "세종은 태조, 정종, 태종에 이어 네 번째로 왕이 됐어요."
 ],
 "1-26": [
  "제도·문화",
  "c",
  "비가 내린 양을 재는 기구는?",
  "측우기",
  [
   "혼천의",
   "거중기",
   "앙부일구"
  ],
  "세종의 아들인 세자(뒷날 문종)가 비의 양을 재는 연구를 했다고 실록에 나와요."
 ],
 "1-47": [
  "인물",
  "c",
  "노비 출신이었지만 재주를 인정받아 물시계 자격루를 만든 사람은?",
  "장영실",
  [
   "박연",
   "김정호",
   "허준"
  ],
  "세종은 신분보다 재주를 보고 장영실에게 벼슬을 주었어요."
 ],
 "1-107": [
  "제도·문화",
  "c",
  "《농사직설》은 농부들의 경험을 모은 책이에요. 어떤 내용이 들어 있을까요?",
  "벼 기르는 법",
  [
   "집 짓는 법",
   "글씨 쓰는 법"
  ],
  "우리 땅에서 농사를 잘 짓는 법을 모았어요."
 ],
 "1-109": [
  "인물",
  "c",
  "세종이 새 글자를 만들어 가장 돕고 싶었던 사람은?",
  "글을 몰라 불편한 백성",
  [
   "한자를 가르치는 이웃 나라 선생님"
  ],
  "백성 누구나 자기 생각을 글로 쓰기를 바랐어요."
 ],
 "1-120": [
  "제도·문화",
  "m",
  "붓글씨 도구를 짝지어요.",
  [
   [
    "붓",
    "글씨 쓰기"
   ],
   [
    "벼루",
    "먹 갈기"
   ],
   [
    "종이",
    "글을 담는 바탕"
   ]
  ],
  "먹을 갈아 붓에 묻히고 종이에 써요."
 ],
 "1-35": [
  "제도·문화",
  "c",
  "농부가 “우리 마을은 한 달째 비가 오지 않아요”라고 했어요. 임금이 먼저 살필 일은?",
  "가뭄으로 논과 밭이 말랐는지",
  [
   "큰물에 다리가 떠내려갔는지",
   "서리 때문에 열매가 얼었는지",
   "강풍에 지붕이 날아갔는지"
  ],
  "비가 오래 오지 않으면 농작물이 마르고 먹을 것이 부족해질 수 있어요."
 ],
 "1-36": [
  "사건",
  "c",
  "장영실이 만든 자격루를 움직이는 데 꼭 필요한 것은?",
  "흐르는 물",
  [
   "햇빛",
   "바람",
   "밀물"
  ],
  "물이 차오르며 부표가 움직이고 시각을 알리는 장치가 작동해요."
 ],
 "1-121": [
  "제도·문화",
  "o",
  "장영실이 만든 물시계는 비가 온 양을 재는 기구다.",
  false,
  "물시계는 시각을, 측우기는 비의 양을 알려 줘요."
 ],
 "1-30": [
  "제도·문화",
  "c",
  "세종은 책을 읽어도 모르는 것이 있으면 신하들과 이야기했어요. 이런 공부에 가장 잘 어울리는 모습은?",
  "같은 글을 읽고 서로 물어봐요",
  [
   "책의 겉표지만 보고 골라요",
   "책을 펴지 않고 제목만 외워요",
   "답을 듣기 전에 토론을 끝내요"
  ],
  "왕과 신하들이 책을 읽고 나랏일을 의논하는 자리를 경연이라고 해요."
 ],
 "1-108": [
  "제도·문화",
  "c",
  "황희는 세종을 도와 나랏일을 의논했어요. 황희는 왕과 어떤 사이였나요?",
  "왕과 신하",
  [
   "스승과 제자만",
   "형과 아우"
  ],
  "황희는 세종 때 중요한 일을 맡은 신하예요."
 ],
 "1-105": [
  "제도·문화",
  "m",
  "세종 때 만든 것과 그 쓰임을 이어요.",
  [
   [
    "훈민정음",
    "우리말 적기"
   ],
   [
    "측우기",
    "비의 양 재기"
   ],
   [
    "자격루",
    "시간 알리기"
   ]
  ],
  "글자와 여러 기구가 사람들의 생활에 도움을 주었어요."
 ],
 "1-45": [
  "제도·문화",
  "c",
  "세종이 집현전 학자에게 독서 휴가를 주었어요. 이 기간에 힘쓸 일은 무엇일까요?",
  "책을 읽고 학문 연구하기",
  [
   "왕명을 관청에 전달하기",
   "외국 사신 통역하기",
   "과거 시험 답안 채점하기"
  ],
  "일상 업무에서 벗어나 공부에 집중하도록 시간을 주었어요."
 ]
};
const beats=[
 [
  "",
  "c",
  "조선을 세운 사람은?",
  "이성계",
  [
   "이순신",
   "장영실",
   "허준"
  ]
 ],
 [
  "",
  "c",
  "조선의 수도가 된 곳은?",
  "한양",
  [
   "경주",
   "평양",
   "부산"
  ]
 ],
 [
  "",
  "c",
  "세종이 만든 글자는?",
  "훈민정음",
  [
   "한자",
   "알파벳",
   "숫자"
  ]
 ],
 [
  "",
  "c",
  "비의 양을 재는 기구는?",
  "측우기",
  [
   "물시계",
   "해시계",
   "나침반"
  ]
 ],
 [
  "",
  "c",
  "이순신이 이끈 군대는?",
  "수군",
  [
   "기병",
   "보병",
   "궁궐 경비대"
  ]
 ],
 [
  "",
  "c",
  "김정호가 만든 것은?",
  "지도",
  [
   "배",
   "시계",
   "궁궐"
  ]
 ],
 [
  "",
  "c",
  "서당에서 글을 가르치는 사람은?",
  "훈장",
  [
   "사관",
   "의원",
   "장군"
  ]
 ],
 [
  "",
  "c",
  "수원 화성을 세운 임금은?",
  "정조",
  [
   "태조",
   "선조",
   "인조"
  ]
 ],
 [
  "",
  "c",
  "허준이 쓴 의학책은?",
  "동의보감",
  [
   "난중일기",
   "목민심서",
   "농사직설"
  ]
 ],
 [
  "",
  "c",
  "조선의 첫 번째 궁궐은?",
  "경복궁",
  [
   "창덕궁",
   "창경궁",
   "덕수궁"
  ]
 ],
 [
  "",
  "c",
  "거북선을 이끌고 싸운 장군은?",
  "이순신",
  [
   "권율",
   "김유신",
   "강감찬"
  ]
 ],
 [
  "",
  "c",
  "왕의 말과 행동을 기록한 사람은?",
  "사관",
  [
   "장수",
   "농부",
   "의원"
  ]
 ],
 [
  "",
  "c",
  "한양 남쪽에 흐르는 큰 강은?",
  "한강",
  [
   "금강",
   "낙동강",
   "압록강"
  ]
 ],
 [
  "",
  "c",
  "물시계 자격루를 만든 사람은?",
  "장영실",
  [
   "정약용",
   "김정호",
   "정도전"
  ]
 ],
 [
  "",
  "c",
  "억울한 일을 알리던 북은?",
  "신문고",
  [
   "장구",
   "징",
   "꽹과리"
  ]
 ],
 [
  "",
  "c",
  "김홍도의 그림 속 힘겨루기는?",
  "씨름",
  [
   "활쏘기",
   "줄다리기",
   "말타기"
  ]
 ],
 [
  "",
  "c",
  "임진왜란 때 침략한 나라는?",
  "일본",
  [
   "명",
   "청",
   "몽골"
  ]
 ],
 [
  "",
  "c",
  "판소리에서 고수가 치는 악기는?",
  "북",
  [
   "피리",
   "가야금",
   "대금"
  ]
 ],
 [
  "",
  "c",
  "거중기로 들어 올린 것은?",
  "무거운 돌",
  [
   "연",
   "빗물",
   "돛"
  ]
 ],
 [
  "",
  "c",
  "이순신이 전쟁 중 쓴 일기는?",
  "난중일기",
  [
   "열하일기",
   "승정원일기",
   "연산군일기"
  ]
 ]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let ac;function beep(...f){if(S.mute)return;try{ac??=new AudioContext();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.26)})}catch{}}
const answer=q=>q[1]==='c'?q[3]:q[1]==='o'?(q[3]?'O':'X'):q[1]==='s'?q[3].join(' → '):q[3].map(p=>p.join(' – ')).join(', ');
const DRUM=`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#7c3f1d"/><circle cx="100" cy="100" r="88" fill="#fbeecb"/>${[...Array(20)].map((_,i)=>`<circle cx="100" cy="7" r="3.4" fill="#f5b829" transform="rotate(${i*18} 100 100)"/>`).join('')}<g transform="translate(100 100)">${['#d3372b','#1b4fa8','#f5b829'].map((c,i)=>`<path transform="rotate(${i*120})" d="M0 0A27 27 0 0 1 0-54A54 54 0 0 1 46.800 27A27 27 0 0 0 0 0z" fill="${c}"/>`).join('')}</g></svg>`;
let R=null,cur=null,tick;
const slots=(n,unit)=>[1,2].map(i=>`<span class="${i<=n?'past':i===n+1?'now':''}">${i<=n?'✓ ':''}${i}${unit}${i<=n?' 완료':''}</span>`).join('');
function pending(n){
 const r=read('pending'+n);
 return r&&r.number===n&&Array.isArray(r.queue)&&r.queue.every(id=>Object.hasOwn(editorial,id))&&r.at>=0&&r.at<r.queue.length?r:null;
}
function home(){
 const a=count('quiz'),b=count('beat'),n=a+b,done=n===4,keep=a<2&&pending(a+1);
 $('#sound').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="${S.mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14'}"/></svg>${S.mute?'소리 켜기':'소리 끄기'}`;
 $('#main').innerHTML=`<div class="banner">${scene(0)}${hero(0,done?['fan']:[])}
 <div class="words"><small>체험 진행 · ${n} / 4</small><h2>${done?'모두 해냈어요!':n?'이어서 도전해요!':'조선으로 떠나요!'}</h2>
 <p>${done?'천민 두 단계와 리듬 두 판을 모두 마쳤어요.':a===2?'이제 박자에 맞춰 문제를 풀어 봐요.':b===2?'실록 퀴즈로 천민 2단계까지 도전해요.':'실록 퀴즈와 리듬 게임 중 먼저 해 볼 놀이를 골라요.'}</p></div></div>
 <div class="modes"><div class="mode"><div class="sig">${icon('book')}</div><div class="title"><h2>실록 퀴즈</h2><p>천민 1·2단계 · 한 판 5분</p></div>
 <div class="steps">${slots(a,'단계')}</div>
 <button class="go" id="quiz" ${a===2?'disabled':''}>${a===2?'두 단계 완료':`천민 ${a+1}단계 ${keep?'이어 풀기':'시작'}`}</button></div>
 <div class="mode music"><div class="sig">${DRUM}</div><div class="title"><h2>리듬 모드</h2><p>두 판 · 한 판에 10문제</p></div>
 <div class="steps">${slots(b,'판')}</div>
 <button class="go" id="beat" ${b===2?'disabled':''}>${b===2?'두 판 완료':`리듬 ${b+1}판 시작`}</button></div></div>
 <p class="note">${temporary?'저장 공간을 쓸 수 없어 이 탭에서만 기록돼요.':'체험 기록은 이 브라우저에만 저장돼요.'}</p>`;
}
function summary(title,metric,note){
 home();
 const d=$('#summary');
 d.innerHTML=hero(0,['fan'])+`<h2 id="headline">${title}</h2><div class="score"><strong>${metric}</strong></div><p>${note}</p><button class="go" id="return">체험 홈으로</button>`;
 d.showModal();
}
function visible(el,on){
 el.hidden=!on;document.body.style.overflow=on?'hidden':'';
 $('#main').inert=$('header').inert=on;
 if(on&&!history.state?.trial)history.pushState({trial:true},'');
 if(!on&&history.state?.trial)history.back();
}
function quizStart(){
 const number=count('quiz')+1;
 if(number>2||R||!$('#rhythm').hidden)return;
 R=pending(number)||{number,rank:0,queue:stages[number-1].slice(),at:0,total:15,left:SECONDS,state:'q',res:{}};
 visible($('#play'),true);
 if(R.state==='fb'){R.at++;if(R.left<=0||R.at===R.queue.length)return finish()}
 open();
}
function keepRound(){if(R&&!read('quiz'+R.number))write('pending'+R.number,R)}
function closeQuiz(){
 clearInterval(tick);R=null;cur=null;visible($('#play'),false);$('#play').innerHTML='';home();
}
function finish(){
 const n=R.number,first=Object.values(R.res).filter(x=>x===2).length,solved=Object.keys(R.res).length;
 if(!read('quiz'+n))write('quiz'+n,{first,solved});
 write('pending'+n,null);closeQuiz();
 summary('천민 '+n+'단계 완료!',solved+'문제 중 '+first+'개 첫 정답',n===1?'이제 천민 2단계에서 세종을 만나 보세요.':count('beat')<2?'두 단계를 마쳤어요. 리듬 모드에도 도전해 보세요.':'네 가지 체험을 모두 마쳤어요!');
}
function open(){
 $('#play').hidden=false;document.body.style.overflow='hidden';
 const i=0;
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
 $('#body').innerHTML=`<div class="q"><span class="tag ${q[0]}">천민 ${R.number}단계</span>${editorial[id]?` <span class="soft">${q[0]} · ${again?"복습":(R.at+1)+"/"+R.total}</span>`:""}${again?' <span class="soft">다시 풀어 봐요</span>':''}${question?`<p class="story-line">${esc(intro)}</p>`:""}<h2 tabindex="-1">${esc(question||intro)}</h2>${o}</div>`;$('#body').scrollTop=0;keepRound();
}
function judge(ok,pick){ // pick: 고른 보기. 틀린 객관식이면 그 보기가 무엇인지도 알려 준다
 R.state='fb';const{id,q,again}=cur,why=false;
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
const rhythm=(()=>{
 const LEAD=4,ANSWER=5,REVEAL=3,NEAR=.17,AHEAD=.13,LONG=20;
 const muted=()=>S.mute,quiz=id=>beats[id];
 let number;
 function shell(){const el=$('#rhythm');el.className='';visible(el,true);return el}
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
 function start(){
  if(run||R||count('beat')>=2)return;
  number=count('beat')+1;
  const ids=shuffle(Array.from({length:10},(_,i)=>i+(number-1)*10)),trial=false;
   let from=LEAD;
 const list=ids.map(id=>{const q=quiz(id),P=q[2].length>LONG?8:4,L=P+ANSWER+REVEAL,c={id,q,P,L,from,opts:shuffle([q[3],...q[4]]),done:false};from+=L;return c});
 stop();audioOn();
 run={trial,bpm:100,ms:600,list,beats:from,at:-1,stage:'',score:0,combo:0,max:0,right:0,near:0,miss:[],log:[],paused:null,off:null,next:0,start:performance.now()+400};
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
 function leave(){stop();visible($('#rhythm'),false);$('#rhythm').innerHTML='';home()}
 function finish(){
  const r=run;
  if(!read('beat'+number))write('beat'+number,{right:r.right,score:r.score});
  leave();
  summary('리듬 '+number+'판 완료!',r.score.toLocaleString()+'점 · '+r.right+'/10 정답',number===1?'두 번째 판에는 새로운 문제가 나와요.':count('quiz')<2?'두 판을 마쳤어요. 이제 실록 퀴즈에 도전해 보세요.':'네 가지 체험을 모두 마쳤어요!');
 }
 document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-ropt]');if(b&&e.button===0)answer(+b.dataset.ropt,e.timeStamp)});
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ropt&&e.detail===0)answer(+b.dataset.ropt,e.timeStamp);
  if(b.id==='r-pause')pause();
  if(b.id==='r-resume')resume();
  if(b.id==='r-quit')leave();
 });
 document.addEventListener('keydown',e=>{if(!run||e.repeat)return;
  if(/^[1-4]$/.test(e.key))answer(+e.key-1,e.timeStamp);
  if(e.key==='Escape'){e.preventDefault();run.paused===null?pause():resume()}
 });
 addEventListener('resize',()=>{if(run){sizeStage();drawStage(beatNow());fit()}});
 return {start,pause,leave,number:()=>run?number:0};
})();
function sync(){
 if(R&&read('quiz'+R.number))closeQuiz();
 if(rhythm.number()&&read('beat'+rhythm.number()))rhythm.leave();
 if(!R&&!rhythm.number())home();
}
addEventListener('pageshow',sync);
addEventListener('popstate',()=>{
 if(history.state?.trial)return;
 if(R){
  $('#quit').close();keepRound();closeQuiz();
 }else if(rhythm.number())rhythm.leave();
});
addEventListener('storage',e=>{if(e.key?.startsWith(prefix))sync()});
addEventListener('pagehide',()=>{keepRound();rhythm.pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keepRound();rhythm.pause()}else sync()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 switch(b.id){
  case 'sound':S.mute=!S.mute;write('mute',S.mute);home();break;
  case 'quiz':quizStart();break;
  case 'beat':{
   if(count('beat')===2)return;
   const d=$('#summary');d.innerHTML=`<div style="width:90px;margin:auto">${DRUM}</div><h2 id="headline">리듬 ${count('beat')+1}판</h2><p>문제를 읽고 보기가 나타나면 답을 눌러요. 번호가 금색일 때 맞히면 보너스 점수!</p><p class="soft">10문제 · 100 BPM<br>끝까지 진행한 판만 횟수에 포함돼요.</p><button id="begin" class="go">박자에 맞춰 시작</button><button id="return" style="margin-top:12px">돌아가기</button>`;d.showModal();break;
  }
  case 'begin':$('#summary').close();rhythm.start();break;
  case 'return':$('#summary').close();home();break;
  case 'x':$('#quit').showModal();break;
  case 'stay':$('#quit').close();break;
  case 'exit':$('#quit').close();keepRound();closeQuiz();break;
  case 'cont':advance();break;
  case 'check':checkOrder();break;
  default:if(b.closest('#body'))tap(b);
 }
});
document.addEventListener('keydown',e=>{if(!R||$('#quit').open||e.repeat)return;
 if(e.key==='Escape'){e.preventDefault();$('#quit').showModal()}
 else if(/^[1-4]$/.test(e.key))tap(document.querySelector(`[data-c="${e.key-1}"],[data-s="${e.key-1}"]`));
});
home();
})();
