// 신분별 단계 수, 첫 승급 보상과 설명
const RANKS=[
{n:"천민",steps:3,bonus:0,d:"천민은 노비, 백정, 광대처럼 태어날 때 정해진 신분 때문에 차별받던 사람들이에요. 장영실처럼 재주를 인정받아 벼슬을 한 사람도 있었어요."},
{n:"평민",steps:10,bonus:30,d:"평민은 농사, 장사, 물건 만들기를 하며 세금을 내던 사람들이에요. 상민이라고도 해요."},
{n:"중인",steps:5,bonus:50,d:"중인은 의관, 역관처럼 전문 기술로 나랏일을 돕던 사람들이에요. 허준 같은 의관을 떠올려 보세요."},
{n:"양반",steps:8,bonus:80,d:"양반은 글공부를 하고 과거를 보아 벼슬을 하던 사람들이에요."},
{n:"왕",steps:4,bonus:120,d:"드디어 왕이에요! 이제 사관이 여러분의 말과 행동을 모두 기록할 거예요."}];
// 글자 ✕는 글꼴에 따라 깨지므로 닫기 표시도 그림으로 그린다
const CROSS='<svg class="cross" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
// 그림: 엽전, 단원 그림, 캐릭터, 일월오봉도 배경
const COIN=`<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#a86f0c"/><circle cx="20" cy="19" r="17.5" fill="#f5b829"/><circle cx="20" cy="19" r="14" fill="none" stroke="#a86f0c" stroke-width="1.5"/><path d="M14.500 13.500h11v11h-11z" fill="#fff3cf" stroke="#a86f0c" stroke-width="2"/></svg>`;
const BIGCOIN=`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#a86f0c"/><circle cx="50" cy="48" r="45" fill="#f5b829"/><circle cx="50" cy="48" r="38" fill="none" stroke="#a86f0c" stroke-width="2"/><path d="M38 36h24v24H38z" fill="#fff" stroke="#a86f0c" stroke-width="3"/></svg>`;
const FIRE=`<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><path d="M21 2c2 9 13 12 13 23a14 14 0 0 1-28 0c0-6 4-9 6-14 2 2 3 4 3 6 4-4 6-9 6-15z" fill="#ff7a45"/><path d="M20 20c1 5 6 6 6 11a6 6 0 0 1-12 0c0-4 4-6 6-11z" fill="#ffd45e"/></svg>`;
const star=on=>`<svg viewBox="0 0 24 24"><path d="m12 2 3 7 7 .6-5.400 4.700 1.700 7.200L12 17.600 5.700 21.500l1.700-7.200L2 9.600 9 9z" fill="${on?'#f5b829':'none'}" stroke="${on?'#a86f0c':'#8b9ab5'}" stroke-width="1.500"/></svg>`;
const ICON={
person:`<path d="M13 72q2-24 27-24t27 24" fill="#24645f"/><path d="m27 50 13 17 13-17" fill="#fff2cf"/><circle cx="40" cy="34" r="20" fill="#fad4ac"/><path d="M18 28Q19 11 40 11t22 17" fill="#273957"/><path d="M25 23 28 5h24l3 18" fill="#1c3046"/><rect x="7" y="21" width="66" height="6" rx="3" fill="#324768"/><circle cx="32" cy="35" r="2.5" fill="#202534"/><circle cx="48" cy="35" r="2.5" fill="#202534"/><path d="M35 43q5 5 10 0" fill="none" stroke="#a24733" stroke-width="2.5" stroke-linecap="round"/>`,
palace:`<path d="M8 42q8-3 12-14h40q4 11 12 14z" fill="#24395f"/><path d="M8 42h64v4H8z" fill="#2f8a6f"/><path d="M18 46h44v16H18z" fill="#c23a2c"/><path d="M34 48h12v14H34z" fill="#5b1a14"/><path d="M12 62h56v5H12z" fill="#d9dfe8"/>`,
hangul:`<rect x="17" y="14" width="46" height="52" rx="3" fill="#fff"/><path d="M17 14h6v52h-6z" fill="#c23a2c"/><path d="M31 25h20v14M33 48a8 8 0 1 0 16 0a8 8 0 1 0-16 0" fill="none" stroke="#173f8a" stroke-width="5"/>`,
book:`<path d="M14 24h52v40H14z" fill="#8d2a20"/><path d="M14 18h48v42H14z" fill="#24508f"/><path d="M22 18v42" stroke="#fff" stroke-dasharray="4 5" stroke-width="2"/><path d="M42 23h12v28H42z" fill="#fff"/><path d="M48 28v18" stroke="#14233d" stroke-width="3" stroke-dasharray="5 3"/>`,
ship:`<path d="M12 46h56l-8 16H20z" fill="#8a5426"/><path d="M14 46q26-28 52 0z" fill="#2f7a62"/><path d="m24 37 3-7 3 4 4-9 4 6 4-6 4 9 4-4 3 7" fill="none" stroke="#e8eef8" stroke-width="2.500"/><path d="M66 46q0-14 9-15l3 6-6 9z" fill="#f5b829"/><path d="M27 52h5m8 0h5m8 0h5" stroke="#2b1405" stroke-width="5"/><path d="M4 64q9-7 18 0t18 0 18 0 18 0v8H4z" fill="#5fa8e8"/>`,
fort:`<path d="M6 62q18-32 36-26t32 26z" fill="#4c7d64"/><path d="M8 48h8v-6h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v24H8z" fill="#cfd6e2"/><path d="M8 57h64M20 48v9m16-9v9m16-9v9M28 57v9m16-9v9m16-9v9" stroke="#8692a8" stroke-width="1.500"/><path d="M33 66V56a7 7 0 0 1 14 0v10z" fill="#37435c"/>`,
gate:`<path d="M10 66V44h60v22z" fill="#cfd6e2"/><path d="M31 66V56a9 9 0 0 1 18 0v10z" fill="#37435c"/><path d="M20 34h40v10H20z" fill="#c23a2c"/><path d="M12 35q8-3 11-9h34q3 6 11 9z" fill="#24395f"/><path d="M27 18h26v8H27z" fill="#c23a2c"/><path d="M20 19q7-2 10-8h20q3 6 10 8z" fill="#24395f"/>`,
map:`<path d="m10 18 20-5 20 5 20-5v50l-20 5-20-5-20 5z" fill="#fff"/><path d="M30 13v50m20-45v50" stroke="#b9c4d8" stroke-width="2"/><path d="M34 20q14-2 12 8 10 6 6 16 3 12-7 15-9-2-8-11-7-9-3-15-6-7 0-13z" fill="#5fa57f"/><path d="M42 22v32m0-18 8 4m-8 4-6 4" stroke="#1f5540" stroke-width="2" fill="none"/>`,
mix:`<path d="M22 12h40v52H22z" fill="#fff"/><path d="M18 9h48v7H18zM18 61h48v7H18z" fill="#8a5426"/><path d="M30 26h24M30 35h24M30 44h14" stroke="#24508f" stroke-width="3"/><circle cx="52" cy="51" r="7" fill="#d3372b"/>`};
const icon=k=>`<svg class="ic" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="#a9ccf7"/><g transform="translate(6 6) scale(.85)">${ICON[k]}</g></svg>`;

const ITEMS={
moon:{n:"달빛 노리개",reward:true,d:"30일 연속 공부하면 받는 특별한 노리개예요.",v:"105 147 45 70",a:`
 <g transform="translate(125 154)" stroke="#714522" stroke-width="1.6" stroke-linejoin="round">
 <path d="M0 0v21" stroke="#d19a32" stroke-width="4"/>
 <path d="M0 29Q-7 40-7 52Q0 56 7 52Q7 40 0 29" fill="#26b3a0"/>
 <path d="M0 36v17M-2 37l-2 15M2 37l2 15" stroke="#14665c"/>
 <circle cy="23" r="11" fill="#ffd56b"/><circle cy="23" r="8" fill="#234c83"/>
 <path d="M2 17A6 6 0 1 0 6 26Q-2 27 2 17" fill="#fff6bf" stroke="none"/>
 </g>`},
fan:{n:"부채",p:60,d:"바람도 부치고 멋도 부려요. 접었다 펴는 부채를 '접선'이라고 해요.",a:`
 <g transform="translate(163 158)" stroke-linecap="round" stroke-linejoin="round">
  <path d="M0 0-22-37Q0-53 23-37Z" fill="#fff4db" stroke="#775234" stroke-width="2"/>
  <path d="M0-1-14-41M0-1-7-43M0-1 0-45M0-1 8-43M0-1 15-41" fill="none" stroke="#b38b54" stroke-width="1.3"/>
  <path d="M-5-9 0 2 6-10" fill="none" stroke="#775234" stroke-width="2"/>
 </g>`,v:"135 102 58 64"},
magpie:{n:"까치",p:120,d:"좋은 소식을 물어다 준다는 새예요. 날개를 활짝 펴고 날아요.",a:`
 <g transform="translate(31 119)">
  <path d="M-3 8-22 27-19 31 7 14Z" fill="#233958"/>
  <path d="M2 10Q-22 6-30-29Q-6-21 6-5ZM10 7Q8-17 25-37Q31-12 20 6Z" fill="#223345" stroke="#152234" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M1 5Q-16 0-23-18Q-9-15 3-4ZM13 1Q12-13 23-26Q24-12 18 1Z" fill="#edf1f2"/>
  <ellipse cx="6" cy="8" rx="14" ry="10" fill="#fff"/>
  <path d="M-6 7Q-1-6 18-4Q16 9 3 11Z" fill="#192938"/>
  <circle cx="18" cy="-5" r="8" fill="#192938"/><path d="m25-7 9 3-9 3Z" fill="#d4902f"/><circle cx="20" cy="-7" r="1.5" fill="#fff"/>
 </g>`,v:"-3 77 73 78"},
kite:{n:"방패연",p:200,d:"가운데 구멍이 뚫린 우리 연이에요. 줄을 잡고 하늘에 띄워요.",a:`
 <g>
  <path d="M176 47C197 82 177 117 150 147" fill="none" stroke="#fff5df" stroke-width="3" stroke-linecap="round"/>
  <path d="M176 47C197 82 177 117 150 147" fill="none" stroke="#805f35" stroke-width="1.4" stroke-linecap="round"/>
  <g transform="translate(169 40) rotate(29)" stroke-linejoin="round">
   <path d="M-9 24C-5 35-20 38-21 49M0 25C7 38-13 41-14 54M9 24C14 39-6 45-7 52" fill="none" stroke="#cda23f" stroke-width="2" stroke-linecap="round"/>
   <path d="M-20-26H20V26H-20Z M-6 0A6 6 0 1 0 6 0A6 6 0 1 0-6 0Z" fill="#fff2d1" fill-rule="evenodd"/>
   <path d="M-20 0h14a6 6 0 0 0 1.8 4.2L-20 19Z" fill="#ca6042"/>
   <path d="M-20 19-4.2 4.2A6 6 0 0 0 0 6v20h-20Z" fill="#365b96"/>
   <path d="M0 6a6 6 0 0 0 4.2-1.8L20 19v7H0Z" fill="#547e58"/>
   <path d="M4.2 4.2A6 6 0 0 0 6 0h14v19Z" fill="#dfb744"/>
   <path d="M-20-26H20V26H-20Z M-6 0A6 6 0 1 0 6 0A6 6 0 1 0-6 0Z" fill="none" stroke="#745637" stroke-width="1.5"/>
   <path d="M0-26V-6M-20-26-4-4M20-26 4-4" fill="none" stroke="#a18a65" stroke-width="1"/>
  </g>
 </g>`,v:"119 3 82 149"},
tiger:{n:"아기 호랑이",p:400,d:"실록에는 한양에 호랑이가 나타났다는 기록이 여러 번 나와요. 이 녀석은 순해요!",a:`<g transform="translate(34 200)"><path d="M-20 30q-14-8-9-24" fill="none" stroke="#e98a24" stroke-width="7" stroke-linecap="round"/><ellipse cx="0" cy="20" rx="22" ry="17" fill="#f39a32"/><ellipse cx="2" cy="25" rx="11" ry="11" fill="#fff"/><circle cx="-13" cy="-19" r="7" fill="#e98a24"/><circle cx="17" cy="-19" r="7" fill="#e98a24"/><circle cx="2" cy="-6" r="21" fill="#f39a32"/><ellipse cx="2" cy="3" rx="12" ry="8" fill="#fff"/><path d="M-4-24h12M-2-19H6M-19-7h7m-6 6h7M23-7h-7m6 6h-7M-20 17h8m-7 7h7" stroke="#3b2210" stroke-width="3" stroke-linecap="round"/><circle cx="-6" cy="-8" r="2.600"/><circle cx="10" cy="-8" r="2.600"/><path d="M-1-2h6l-3 4z" fill="#d3372b"/><path d="M-10 36h9m6 0h9" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`,v:"-4 160 74 82"}
};
const CHARM=`<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M12 4h36v72H12z" fill="#f5c93f"/><path d="M17 9h26v62H17z" fill="none" stroke="#d3372b" stroke-width="2"/><path d="M22 18h16M30 18v16M22 34h16l-16 12h16L22 60h16" fill="none" stroke="#d3372b" stroke-width="3.500"/></svg>`;

// 신분 순서대로 캐릭터와 배경 그림을 맞춘다.
const RANK_ART=['cheonmin','pyeongmin','jungin','yangban','king'];
const scene=i=>`<img class="scene scene-${RANK_ART[i]}" src="assets/scenes/${RANK_ART[i]}.jpg" alt="">`;
function hero(i,items=[],cls=''){
 const overlay=content=>content?`<svg viewBox="0 0 200 244" aria-hidden="true">${content}</svg>`:'';
 const equipped=Object.keys(ITEMS).filter(k=>items.includes(k));
 const fit={fan:'translate(-12 -12) rotate(18 163 158)',magpie:'translate(12 25)'};
 const item=k=>`<g data-equipped="${k}"${fit[k]?` transform="${fit[k]}"`:''}>${ITEMS[k].a}</g>`;
 const foreground=equipped.filter(k=>k!=='kite').map(item).join('');
 const outfit=equipped.length?`, ${equipped.map(k=>ITEMS[k].n).join(', ')} 꾸미기`:'';
 return `<div class="character ${cls}" role="img" aria-label="${RANKS[i].n} 캐릭터${outfit}">
 ${overlay(equipped.includes('kite')?item('kite'):'')}
 <img src="assets/characters/${RANK_ART[i]}.png" alt="" width="400" height="488" draggable="false">
 ${overlay(foreground)}</div>`;
}
