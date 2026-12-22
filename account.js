// Supabase 프로젝트의 공개 설정만 입력합니다.
const ACCOUNT_URL='', ACCOUNT_PUBLIC_KEY='';
function createAccountStore(){
 if(!ACCOUNT_URL||!ACCOUNT_PUBLIC_KEY||window.claude)return null;
 let client,user,version=0,saving=false,conflict=false,changed=false;
 const status=text=>{const el=document.querySelector('#sync-status');if(el)el.textContent=text};
 const checked=({error,data})=>{if(error)throw error;return data};
 async function init(){
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  client=createClient(ACCOUNT_URL,ACCOUNT_PUBLIC_KEY);
  user=checked(await client.auth.getSession()).session?.user;
  if(!user)return;
  const row=checked(await client.from('historygo_progress').select('version,payload').eq('id',user.id).maybeSingle());
  version=row?.version||0;
  const cached=JSON.parse(localStorage.getItem(key())||'null');
  if(cached){
   conflict=cached.version!==version;
   changed=true;
   return cached.payload;
  }
  return row?.payload||{};
 }
 const key=()=>'historygo-pending-'+user.id;
 function queue(payload){
  localStorage.setItem(key(),JSON.stringify({version,payload}));
  changed=true;
  flush();
 }
 async function flush(){
  if(saving||conflict||!changed)return;
  saving=true;
  try{
   while(changed){
    status('계정에 저장 중');
    const pending=JSON.parse(localStorage.getItem(key()));
    if(!pending||pending.version!==version){conflict=true;break}
    const entry={id:user.id,version:version+1,payload:pending.payload};
    const table=client.from('historygo_progress');
    const query=version?table.update(entry).eq('id',user.id).eq('version',version):table.insert(entry);
    const {data,error}=await query.select('version').maybeSingle();
    if(error&&error.code!=='23505')throw error;
    if(!data){conflict=true;break}
    version=data.version;
    const latest=JSON.parse(localStorage.getItem(key()));
    if(!latest||latest.version!==version-1){conflict=true;break}
    changed=JSON.stringify(latest.payload)!==JSON.stringify(pending.payload);
    if(changed)localStorage.setItem(key(),JSON.stringify({...latest,version}));
    else localStorage.removeItem(key());
   }
   status(label());
  }catch{status('계정 저장 보류 · 기록에서 재시도해 주세요')}
  finally{saving=false}
 }
 function label(){return conflict?'다른 기기의 기록과 달라요. 먼저 백업해 주세요.':changed?'계정 저장 대기 중':'계정 연결됨'}
 function panel(){
  if(!client)return '<p>계정에 연결할 수 없어요. 새로고침해 주세요.</p>';
  if(user)return `<div class="controls"><button class="sub" id="sync-again">${conflict?'계정 기록으로 되돌리기':'저장 재시도'}</button><button class="sub" id="signout">로그아웃</button></div>`;
  return `<p>보호자와 함께 이메일 인증으로 가입하거나 이어 하세요. 한 주소에 한 명의 기록을 저장해요. 공용 기기에서는 꼭 로그아웃하세요.</p>
  <input type="email" id="email" placeholder="보호자 이메일" aria-label="보호자 이메일">
  <button class="sub" id="send-code">인증번호 받기</button>
  <input id="otp" autocomplete="one-time-code" inputmode="numeric" placeholder="이메일로 받은 인증번호" aria-label="인증번호">
  <button class="sub" id="verify">가입 또는 로그인</button>`;
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b||!['send-code','verify','signout','sync-again'].includes(b.id))return;
  b.disabled=true;
  try{
   const email=document.querySelector('#email')?.value.trim();
   if(b.id==='send-code'){
    checked(await client.auth.signInWithOtp({email}));
    alert('이메일에서 인증번호를 확인해 주세요.');
   }else if(b.id==='verify'){
    checked(await client.auth.verifyOtp({email,token:document.querySelector('#otp').value.trim(),type:'email'}));
    location.reload();
   }else if(b.id==='signout'){
    if(changed&&!confirm('저장 대기 중인 기록이 이 기기에 남아요. 로그아웃할까요?'))return;
    checked(await client.auth.signOut({scope:'local'}));location.reload();
   }else if(!conflict)await flush();
   else if(confirm('이 기기의 저장 대기 기록을 지우고 서버 기록을 불러올까요? 백업을 먼저 받아 주세요.')){
    localStorage.removeItem(key());location.reload();
   }
  }catch{alert('계정 요청을 마치지 못했어요. 이메일과 인증번호, 연결 상태를 확인해 주세요.')}
  finally{b.disabled=false}
 });
 window.addEventListener('online',()=>{if(user)flush()});
 return {init,queue,flush,label,panel};
}
