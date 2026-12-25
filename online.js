// 반 코드 랭킹(선택 기능). RANK_SERVER가 비어 있으면 아무 데도 접속하지 않는다.
const ONLINE=(()=>{
const KEY=PROFILES.key('sillok-class-v1'), on=/^https?:\/\//.test(RANK_SERVER), $=s=>document.querySelector(s);
const solo=!on&&PROFILES.list().length===1; // 서버도 없고 사용자도 한 명이면 겨룰 상대가 없으니 ‘내 최고 기록’으로 보여 준다
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const SAY={no_class:'그런 반 코드가 없어요. 다시 확인해 주세요.',too_many:'잠시 뒤에 다시 해 주세요.',class_full:'이 반은 자리가 가득 찼어요.',not_owner:'반을 만든 기기에서만 지울 수 있어요.'};
let C;{let o={};try{o=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 C={code:/^[A-Z2-9]{6}$/.test(o.code)?o.code:'',key:typeof o.key==='string'?o.key:'',player:/^[0-9a-f]{32}$/.test(o.player)?o.player:'',wait:Array.isArray(o.wait)?o.wait.slice(0,3):[]}}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(C))}catch{}};
async function call(f,b){ // text/plain으로 보내 사전 확인 요청을 줄인다
 const r=await fetch(RANK_SERVER.replace(/\/+$/,'')+'/'+f,{method:'POST',body:JSON.stringify({...b,code:b.code||C.code,player:C.player}),signal:AbortSignal.timeout(8000)});
 const o=await r.json();if(!r.ok)throw Object.assign(new Error(o.error),{refused:r.status<500&&r.status!==429});return o;
}
const why=e=>SAY[e.message]||'랭킹에 연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.';
function enter(code,key=''){C.code=code;C.key=key;C.wait=[];C.player||=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');store()}

/* ---------- 점수 보내기: 실패하면 빠르기마다 가장 좋은 판을 남겨 다음에 다시 보낸다 ---------- */
async function flush(name){
 for(const w of [...C.wait]){
  try{await call('score',{...w,name})}catch(e){if(!e.refused)throw e;C.wait=C.wait.filter(x=>x!==w);store();throw e}
  C.wait=C.wait.filter(x=>x!==w);store();
 }
}
async function submit(run,name,say){
 if(!on||!C.code)return;const w={bpm:run.bpm,menu:run.menu,log:run.log,score:run.score},old=C.wait.find(x=>x.bpm===w.bpm);
 if(!old||w.score>old.score)C.wait=[...C.wait.filter(x=>x!==old),w];store();
 say('우리 반 랭킹에 보내는 중…');
 try{await flush(name);say('우리 반 랭킹에 보냈어요!')}catch(e){say(e.refused?why(e):'지금은 못 보냈어요. 랭킹 화면을 열면 다시 보낼게요.')}
}
const rename=name=>{if(on&&C.code)call('name',{name}).catch(()=>{})};

/* ---------- 화면 ---------- */
let bpm=120,menus=[],speeds=[],name='',turn=0;
function view(m,s,n){menus=m;speeds=s;name=n;
 return C.code?`<div class="class-top"><div><small class="soft">우리 반 코드</small><b>${C.code}</b></div><button class="sub" id="c-again">새로 고침</button><button class="sub" id="c-out">반 나가기</button></div>
 <div class="tabs three">${speeds.map(b=>`<button class="sub" data-cbpm="${b}" aria-pressed="${b===bpm}">${b} BPM</button>`).join('')}</div><div id="c-list" aria-live="polite"><p class="soft">불러오는 중…</p></div>
 <p class="soft" style="margin-top:16px"><small>${C.key?'내가 만든 반이에요. 곤란한 별명은 지울 수 있어요. ':''}별명과 점수만 저장하고, 120일 동안 쓰지 않으면 지워요.</small></p>`
 :`<div class="class-in"><h3>반 코드로 친구와 겨뤄요</h3><p>선생님이나 친구에게 받은 여섯 글자를 적어 주세요.</p><form id="c-form"><input id="c-code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="반 코드" placeholder="반 코드"><button class="go">들어가기</button></form>
 <p id="c-say" role="alert"></p><button class="sub" id="c-make">새 반 만들기</button><p class="soft"><small>별명과 점수만 저장해요. 진짜 이름, 학교, 전화번호는 적지 마세요.</small></p></div>`;
}
async function load(){
 if(!C.code||!$('#c-list'))return;const my=++turn;let html;
 try{await flush(name).catch(()=>{});const{list}=await call('rank',{bpm});
  html=list.length?`<ol class="board">${list.map((r,i)=>`<li class="g${i+1} ${r.me?'me':''}"><b>${i+1}</b><div><strong>${esc(r.name||'나그네')}${r.me?' <span class="mine">나</span>':''}</strong><small class="soft">${esc(menus.find(m=>m.k===r.menu)?.n||'')}</small></div><div class="r-side"><em>${Number(r.score).toLocaleString()}점</em>${C.key?`<button class="sub" data-crid="${esc(r.rid)}" aria-label="${esc(r.name||'나그네')} 기록 지우기">지우기</button>`:''}</div></li>`).join('')}</ol>`:'<div class="none"><b>첫 이름을 기다려요</b><p class="soft">리듬 모드를 한 판 하면 여기에 이름이 올라가요.</p></div>';
 }catch(e){html=`<p>${why(e)}</p>`}
 if(my===turn&&$('#c-list'))$('#c-list').innerHTML=html;
}
let redraw=()=>{};
async function go(f,b){const s=$('#c-say');s.textContent='잠깐만요…';try{const r=await call(f,b);enter(r.code,r.key);redraw()}catch(e){if($('#c-say'))$('#c-say').textContent=why(e)}}
document.addEventListener('submit',e=>{if(e.target.id!=='c-form')return;e.preventDefault();const code=$('#c-code').value.trim().toUpperCase();if(/^[A-Z2-9]{6}$/.test(code))go('join',{code});else $('#c-say').textContent='반 코드는 여섯 글자예요.'});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='c-make')go('make',{});
 else if(b.id==='c-again')load();
 else if(b.id==='c-out'){if(b.dataset.sure){enter('');redraw()}else{b.dataset.sure=1;b.textContent=C.key?'나가면 관리할 수 없어요. 나갈까요?':'정말 나갈까요?'}}
 else if(b.dataset.cbpm){bpm=+b.dataset.cbpm;redraw()}
 else if(b.dataset.crid){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='정말 지울까요?';return}b.disabled=true;try{await call('remove',{key:C.key,rid:b.dataset.crid});load()}catch(e){b.textContent=why(e)}}
});
return{on,solo,view,load,submit,rename,set redraw(f){redraw=f}};
})();
