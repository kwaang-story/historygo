// 반 코드 랭킹 서버 주소. 비워 두면 "이 기기" 랭킹만 보인다. 켜는 방법: server/README.md
const RANK_SERVER='';

// 기존 저장 키는 첫 사용자가 그대로 쓴다. 열린 탭은 전환 전까지 같은 사용자에 묶인다.
const PROFILES=(()=>{
 const index='sillok-profiles-v1',base='sillok-player-v1';
 function read(key){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
 }
 function list(){
  const ids=read(index).ids;
  return ['',...new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)):[])];
 }
 const last=read(index).active,active=list().includes(last)?last:'';
 const key=(baseKey,id=active)=>id?baseKey+':'+id:baseKey;
 function select(id,name){
  const ids=list();
  if(name){
   id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
   localStorage.setItem(key(base,id),JSON.stringify({name,asked:true}));
   ids.push(id);
  }
  if(!ids.includes(id))return;
  localStorage.setItem(index,JSON.stringify({ids:ids.slice(1),active:id}));
  location.reload();
 }
 return {active,key,list,read,select,player:id=>read(key(base,id))};
})();
