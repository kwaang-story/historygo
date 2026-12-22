// 반 코드 랭킹 서버 (Cloudflare Workers + D1)
// 저장하는 것: 반 코드, 무작위 기기 번호, 별명, 점수. 이름·학교·연락처·IP는 저장하지 않는다.
const SPEEDS=[100,120,140], MENUS=['all','people','event','early','middle','late'];
const QUESTIONS=10, WAIT=40e3, CLASS_MAX=200, KEEP=120*864e5; // 한 판은 가장 빨라도 약 52초라 40초 안의 재등록은 거절
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 헷갈리는 I L O 0 1 제외
const BAD=['시발','씨발','ㅅㅂ','병신','ㅂㅅ','개새','새끼','지랄','ㅈㄹ','꺼져','좆','존나','섹스','보지','자지','엿먹','느금','니애미','니엄마','fuck','shit','sex','bitch'];

const random=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>ABC[b%ABC.length]).join('');
class Refuse extends Error{constructor(status,code){super(code);this.status=status}}
const need=(ok,code,status=400)=>{if(!ok)throw new Refuse(status,code)};
export function nick(v){
 const s=typeof v==='string'?[...v.normalize('NFC').replace(/[\p{C}\s]+/gu,' ').trim()].slice(0,8).join(''):'';
 const flat=s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 return BAD.some(w=>flat.includes(w))||/\d{4}/.test(flat)?'':s; // 나쁜 말이나 전화번호 같은 숫자는 '나그네'로 보인다
}
export function points(log){ // 점수는 받지 않고 문제별 결과(0 오답, 1 정답, 2 박자까지 정답)로 서버가 계산한다
 need(Array.isArray(log)&&log.length===QUESTIONS&&log.every(x=>x===0||x===1||x===2),'bad_log');
 let s=0,c=0;for(const x of log){c=x?c+1:0;if(x)s+=100+(x===2?50:0)+Math.min(50,(c-1)*10)}return s;
}
const isCode=c=>typeof c==='string'&&/^[A-HJKMNP-Z2-9]{6}$/.test(c), isPlayer=p=>typeof p==='string'&&/^[0-9a-f]{32}$/.test(p);
async function room(db,code){need(isCode(code),'no_class',404);const r=await db.prepare('SELECT code,key FROM classes WHERE code=?').bind(code).first();need(r,'no_class',404);return r}

const API={
 async make(b,db,now){
  for(let i=0;i<5;i++){const code=random(6),key=random(24);
   const r=await db.prepare('INSERT OR IGNORE INTO classes(code,key,used) VALUES(?,?,?)').bind(code,key,now).run();if(r.meta.changes)return{code,key}}
  throw new Refuse(503,'try_again');
 },
 async join(b,db){await room(db,b.code);return{code:b.code}},
 async score(b,db,now){
  need(isPlayer(b.player)&&SPEEDS.includes(b.bpm)&&MENUS.includes(b.menu),'bad_input');const score=points(b.log);need(score>0,'bad_log');
  await room(db,b.code);
  const old=await db.prepare('SELECT score,sent FROM scores WHERE code=? AND bpm=? AND player=?').bind(b.code,b.bpm,b.player).first();
  if(old)need(now-old.sent>=WAIT,'too_fast',429);
  else{const n=await db.prepare('SELECT COUNT(*) n FROM scores WHERE code=? AND bpm=?').bind(b.code,b.bpm).first();need(n.n<CLASS_MAX,'class_full',409)}
  await db.batch([
   db.prepare(`INSERT INTO scores(code,bpm,player,rid,name,menu,score,sent) VALUES(?1,?2,?3,?4,?5,?6,?7,?8)
    ON CONFLICT(code,bpm,player) DO UPDATE SET name=excluded.name,sent=excluded.sent,menu=CASE WHEN excluded.score>score THEN excluded.menu ELSE menu END,score=MAX(score,excluded.score)`)
    .bind(b.code,b.bpm,b.player,random(12),nick(b.name),b.menu,score,now),
   db.prepare('UPDATE classes SET used=? WHERE code=?').bind(now,b.code)]);
  return{score};
 },
 async name(b,db){need(isPlayer(b.player)&&isCode(b.code),'bad_input');await db.prepare('UPDATE scores SET name=? WHERE code=? AND player=?').bind(nick(b.name),b.code,b.player).run();return{name:nick(b.name)}},
 async rank(b,db){
  need(SPEEDS.includes(b.bpm),'bad_input');await room(db,b.code);
  const r=await db.prepare('SELECT rid,player,name,menu,score FROM scores WHERE code=? AND bpm=? ORDER BY score DESC,sent LIMIT 30').bind(b.code,b.bpm).all();
  return{list:r.results.map(x=>({rid:x.rid,name:x.name,menu:x.menu,score:x.score,me:x.player===b.player}))}; // 기기 번호는 돌려주지 않는다
 },
 async remove(b,db){const c=await room(db,b.code);need(typeof b.key==='string'&&b.key===c.key,'not_owner',403);
  await db.prepare('DELETE FROM scores WHERE code=? AND rid=?').bind(b.code,String(b.rid)).run();return{}},
};

export default{
 async fetch(req,env){
  const origin=req.headers.get('Origin')||'',ok=(env.ALLOW||'').split(',').map(s=>s.trim()).includes(origin);
  const head={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',Vary:'Origin',...(ok?{'Access-Control-Allow-Origin':origin}:{})};
  const send=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:head});
  try{
   const url=new URL(req.url),f=url.pathname.slice(1);
   if(req.method==='GET'&&!f)return send({ok:true});
   need(req.method==='POST'&&Object.hasOwn(API,f),'not_found',404);need(ok,'bad_origin',403);
   const ip=req.headers.get('CF-Connecting-IP')||'';
   if(env.LIMIT)need((await env.LIMIT.limit({key:ip})).success,'too_many',429);
   if(env.MAKE_LIMIT&&(f==='make'||f==='join'))need((await env.MAKE_LIMIT.limit({key:ip})).success,'too_many',429);
   const text=await req.text();need(text.length<2000,'too_big',413);
   let b;try{b=JSON.parse(text)}catch{}need(b&&typeof b==='object','bad_input');
   return send(await API[f](b,env.DB,Date.now()));
  }catch(e){if(e instanceof Refuse)return send({error:e.message},e.status);console.error(e);return send({error:'server'},500)}
 },
 async scheduled(_,env){const old=Date.now()-KEEP; // 120일 동안 쓰지 않은 기록과 반은 지운다
  await env.DB.batch([env.DB.prepare('DELETE FROM scores WHERE sent<?').bind(old),env.DB.prepare('DELETE FROM classes WHERE used<?').bind(old)])},
};
