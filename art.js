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
// 아이콘과 장터 물건은 캐릭터처럼 짙은 갈색 외곽선(INK)에 한 단계 어두운 면으로 명암을 준다
const INK='stroke="#3b2417" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const ICON={
person:`<g ${INK}><path d="M11 77c1-15 11-22 29-22s28 7 29 22z" fill="#c9c6ea"/><path d="m28 56 12 13 12-13" fill="#fff"/><circle cx="19" cy="41" r="4.5" fill="#f3bd97"/><circle cx="61" cy="41" r="4.5" fill="#f3bd97"/><ellipse cx="40" cy="40" rx="20.5" ry="18.500" fill="#fbd6b4"/><ellipse cx="40" cy="25" rx="35" ry="6.500" fill="#2f3140"/><path d="M27 25 30 6q10-3 20 0l3 19q-13 4-26 0z" fill="#434658"/><path d="M28 18q12 4 24 0l1 7q-13 4-26 0z" fill="#d3372b"/></g><path d="M27 35q3-2 6-.5m14 0q3-1.500 6 .5" fill="none" stroke="#3b2417" stroke-width="2" stroke-linecap="round"/><ellipse cx="31" cy="41" rx="2.700" ry="3.700" fill="#241a18"/><ellipse cx="49" cy="41" rx="2.700" ry="3.700" fill="#241a18"/><circle cx="32" cy="39.500" r="1" fill="#fff"/><circle cx="50" cy="39.500" r="1" fill="#fff"/><ellipse cx="26" cy="47.500" rx="3.500" ry="2.400" fill="#f2a184"/><ellipse cx="54" cy="47.500" rx="3.500" ry="2.400" fill="#f2a184"/><path d="M35.500 48q4.500 4 9 0" fill="none" stroke="#a5342a" stroke-width="2.400" stroke-linecap="round"/>`,
palace:`<g ${INK}><path d="M12 63h56v7H12z" fill="#dfe4ec"/><path d="M19 43h42v20H19z" fill="#d3493a"/><path d="M33 50h14v13H33z" fill="#7a2018"/><path d="M19 43h42v6H19z" fill="#3f9c80"/><path d="M4 43q11-4 16-17h40q5 13 16 17-36 6-72 0z" fill="#3b62ad"/><path d="M17 21h46v6H17z" fill="#27406f"/></g><path d="M29 29l-5 14M36.500 29 35 44.500M43.500 29 45 44.500M51 29l5 14" stroke="#27406f" stroke-width="1.800" stroke-linecap="round"/><path d="M26 49v14M54 49v14" stroke="#9c2b20" stroke-width="2"/>`,
hangul:`<g ${INK}><path d="M6 23h68v47q-17-5-34 1-17-6-34-1z" fill="#2c5ba6"/><path d="M10 17q15-5 30 1 15-6 30-1v47q-15-5-30 1-15-6-30-1z" fill="#fffdf6"/><path d="M40 18v47"/></g><path d="M42 20q4-1.500 8-2v44.500q-4 .3-8 1.500z" fill="#e6dfd0"/><path d="M18 26h11v11M18 45h11v11H18zM51 26v11h11" fill="none" stroke="#173f8a" stroke-width="3.800" stroke-linejoin="round" stroke-linecap="round"/><circle cx="57" cy="50.500" r="5.700" fill="none" stroke="#173f8a" stroke-width="3.800"/>`,
book:`<g ${INK}><path d="M18 25h49v44H18z" fill="#c23a2c"/><path d="M12 15h51v46H12z" fill="#3b6fc0"/><path d="M54 15h9v46h-9z" fill="#2c5496"/><path d="M18 21h14v29H18z" fill="#fff"/></g><path d="M54 24h9M54 34h9M54 43h9M54 52h9" stroke="#fff" stroke-width="2"/><path d="M25 26.500v4m0 5v4m0 5v.5" stroke="#14233d" stroke-width="3.500" stroke-linecap="round"/>`,
ship:`<g ${INK}><path d="M29 60 24 72M41 60v12M53 60l5 12" fill="none"/><path d="M9 45h58l-8 18H18z" fill="#a9682f"/><path d="M19 34l-4-7 7 4M29 28l-2-8 6 7M40 26v-8.500l4 8M50 28l4-7.500.5 9M58 33l7-6-3 9" fill="#e8eef8"/><path d="M12 45q6-20 27-20t26 20z" fill="#4a9a7c"/><path d="M62 47c-1-12 0-19 7-22l8 6-5 3 5 3c-4 4-6 5-6 10z" fill="#f5b829"/></g><path d="M24 44l4-9 9-2 9 2 5 9M28 35l-4-3M37 33v-7M46 35l5-4" fill="none" stroke="#2d6f58" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 55h48" stroke="#7a461c" stroke-width="2"/><circle cx="27" cy="50" r="2.600" fill="#3b2417"/><circle cx="39" cy="50" r="2.600" fill="#3b2417"/><circle cx="51" cy="50" r="2.600" fill="#3b2417"/><circle cx="70.500" cy="31" r="1.500" fill="#3b2417"/><path d="M2 69q9-7 19 0t19 0 19 0 19 0v9H2z" fill="#6db3ea" ${INK}/>`,
fort:`<g ${INK}><path d="M12 54q12-24 28-22t28 22z" fill="#63a079"/><path d="M7 48h9v-6h9v6h10v-6h10v6h10v-6h9v6h9v22H7z" fill="#dfe4ec"/><path d="M32 70V58a8 8 0 0 1 16 0v12z" fill="#4b5670"/></g><path d="M7 58h24M49 58h24M18 49v9M62 49v9M25 58v11M55 58v11M13 58v11M67 58v11" stroke="#a4aec0" stroke-width="2"/>`,
gate:`<g ${INK}><path d="M8 46h64v24H8z" fill="#dfe4ec"/><path d="M30 70V60a10 10 0 0 1 20 0v10z" fill="#4b5670"/><path d="M19 36h42v10H19z" fill="#d3493a"/><path d="M8 36q10-3 14-11h36q4 8 14 11-32 5-64 0z" fill="#3b62ad"/><path d="M26 18h28v8H26z" fill="#d3493a"/><path d="M16 18q9-3 13-10h22q4 7 13 10-24 4-48 0z" fill="#3b62ad"/></g><path d="M29 41h22" stroke="#3f9c80" stroke-width="3"/><path d="M9 57h18M53 57h18M18 47v9M62 47v9" stroke="#a4aec0" stroke-width="2"/>`,
map:`<g ${INK}><path d="m9 16 21-6 20 6 21-6v54l-21 6-20-6-21 6z" fill="#fffdf6"/><path d="M30 10v54M50 16v54" fill="none" stroke="#c9c2b2"/><path d="M27.600 27 32 24l6-5.300 5.300 1 3.300-3.600 6.500-1.100-3.700 7.300-8.600 6.300-.9 3.100 4.100 3.600 4.100 7.300.5 6.200-2.100 4.200-5.700 2.100-5 1.500.5-6.200-.9-5.700 1.700-4.700-6.200-1-1.200-2.100 1.600-6.300z" fill="#63a079"/><ellipse cx="36.500" cy="62.500" rx="2.800" ry="1.300" fill="#63a079" stroke-width="1.600"/></g><circle cx="55" cy="40.500" r="1.500" fill="#3b2417"/><circle cx="59.500" cy="42" r="1.100" fill="#3b2417"/>`,
mix:`<g ${INK}><path d="M10 53h54v17H10z" fill="#fffdf6"/><path d="M16 36h54v17H16z" fill="#fffdf6"/><path d="M9 19h54v17H9z" fill="#fffdf6"/><path d="M10 53h54v4.500H10zM10 65.500h54V70H10z" fill="#3b6fc0"/><path d="M16 36h54v4.500H16zM16 48.500h54V53H16z" fill="#f5b829"/><path d="M9 19h54v4.500H9zM9 31.500h54V36H9z" fill="#d3493a"/></g><path d="M15 61.500h41M22 44.500h41M15 27.500h41" stroke="#c9c2b2" stroke-width="2"/>`};
const icon=k=>`<svg class="ic" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="#a9ccf7"/><g transform="translate(6 6) scale(.85)">${ICON[k]}</g></svg>`;

// 장터 물건. d는 백과사전과 실록에서 확인한 유래만 쓴다. spot이 같으면 한 번에 하나만 걸치고, back은 캐릭터 뒤에 그린다
const ITEMS={
moon:{n:"달빛 노리개",reward:true,d:"30일 연속 공부하면 받아요. 노리개는 조선 시대 여성들이 저고리 고름이나 치마허리에 차던 장신구예요.",v:"103 147 44 72",a:`
 <g transform="translate(125 154)" ${INK}>
 <path d="M0 0v12" stroke="#c98a1e" stroke-width="4"/>
 <path d="M0 32Q-9 42-8 58Q0 62 8 58Q9 42 0 32Z" fill="#2fb09c"/>
 <path d="M-3 43-4 58M3 43l1 15M0 41v18" fill="none" stroke="#17705f" stroke-width="1.500"/>
 <path d="M-5 32h10v5H-5z" fill="#d3493a"/>
 <circle cy="21" r="12" fill="#ffd56b"/><circle cy="21" r="8" fill="#2c5496" stroke-width="1.500"/>
 <path d="M2 15A6 6 0 1 0 6 24Q-2 25 2 15" fill="#fff6bf" stroke="none"/>
 </g>`},
fan:{n:"부채",p:60,spot:'hand',d:"접었다 펴는 부채는 ‘접선’이라고 해요. 조선의 임금은 단옷날 신하들에게 부채를 나누어 주었어요.",a:`
 <g transform="translate(163 158)">
  <path d="M0 0-15-24M0 0-8-27M0 0V-28M0 0 8-27M0 0 15-24" fill="none" stroke="#3b2417" stroke-width="4.200" stroke-linecap="round"/><path d="M0 0-15-24M0 0-8-27M0 0V-28M0 0 8-27M0 0 15-24" fill="none" stroke="#d9a35c" stroke-width="2" stroke-linecap="round"/>
  <path d="M-12.500-20-25-39Q0-57 25-39L12.500-20Q0-29-12.500-20Z" fill="#fff8e8" ${INK}/>
  <path d="M-8-23.500-15.500-44.500 -20-42 -10.300-22ZM-3-25.300-5.500-47.500 -10.500-46.500 -5.500-24.600ZM3-25.300 5.500-47.500 0-48V-25.500ZM8-23.500 15.500-44.500 10.500-46.500 5.500-24.600Z" fill="#eadcc0"/>
  <path d="M-18-34q6-8 11-4t10-2 14 6" fill="none" stroke="#3b6fc0" stroke-width="2.400" stroke-linecap="round"/><circle cx="9" cy="-44.500" r="2.200" fill="#d3493a"/>
  <circle r="3" fill="#8a5426" ${INK}/>
 </g>`,v:"133 104 60 62"},
magpie:{n:"까치",p:120,d:"아침에 까치가 울면 반가운 사람이 온다고 믿었어요. 그래서 좋은 소식을 알리는 새로 여겼어요.",a:`
 <g transform="translate(31 119)" ${INK}>
  <path d="M-3 8-25 27-20 33 8 14Z" fill="#2f4f86"/>
  <path d="M2 10Q-24 6-31-30Q-6-22 6-5ZM10 7Q8-18 26-39Q33-12 20 6Z" fill="#3a5a92"/>
  <path d="M0 4Q-17-1-24-19Q-10-15 2-4ZM13 0Q12-14 24-28Q25-12 18 1Z" fill="#fff" stroke="none"/>
  <ellipse cx="6" cy="9" rx="15" ry="10.500" fill="#fff"/>
  <path d="M-7 7Q-2-7 18-4Q18 8 5 9Z" fill="#33363f" stroke="none"/>
  <path d="m25-8 10 3.500-10 3z" fill="#5b5f6b"/>
  <circle cx="18" cy="-5" r="9.500" fill="#33363f"/><circle cx="20.500" cy="-6.500" r="2.800" fill="#fff" stroke="none"/><circle cx="21" cy="-6.300" r="1.600" fill="#1a1512" stroke="none"/>
 </g>`,v:"-6 75 78 82"},
kite:{n:"방패연",p:200,back:true,d:"가운데 구멍으로 바람이 빠져요. 정월 대보름이면 연줄을 끊어 연을 날려 보내며 나쁜 일도 떠나보냈어요.",a:`
 <g>
  <path d="M176 47C197 82 177 117 150 147" fill="none" stroke="#fff5df" stroke-width="3.500" stroke-linecap="round"/>
  <path d="M176 47C197 82 177 117 150 147" fill="none" stroke="#3b2417" stroke-width="1.500" stroke-linecap="round"/>
  <g transform="translate(169 40) rotate(20)" stroke-linejoin="round">
   <path d="M-20-26H20V26H-20Z M-7 0A7 7 0 1 0 7 0A7 7 0 1 0-7 0Z" fill="#fff8e8" fill-rule="evenodd"/>
   <path d="M-20 0h13a7 7 0 0 0 2 5L-20 20Z" fill="#d3493a"/>
   <path d="M-20 20-5 5A7 7 0 0 0 0 7v19h-20Z" fill="#3b6fc0"/>
   <path d="M0 7a7 7 0 0 0 5-2L20 20v6H0Z" fill="#4a9a7c"/>
   <path d="M5 5A7 7 0 0 0 7 0h13v20Z" fill="#f5b829"/>
   <path d="M-8-26a8 8 0 0 0 16 0Z" fill="#33363f"/>
   <path d="M-20-26H20V26H-20Z M-7 0A7 7 0 1 0 7 0A7 7 0 1 0-7 0Z" fill="none" ${INK}/>
  </g>
 </g>`,v:"137 7 64 74"},
lantern:{n:"청사초롱",p:300,spot:'hand',d:"조선 후기에 왕세손이 쓰던 등이에요. 백성들은 혼례 날 신랑 신부가 가는 길을 이 등으로 밝혔어요.",a:`
 <path d="M152 160 197 116" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.4"/><path d="M152 160 197 116" fill="none" stroke="#c98a4b" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(7 -22)"><path d="M184 141v9" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/>
<path d="M172 153h24v31h-24z" fill="#3b6fc0" ${INK}/><path d="M172 153h24v8h-24zM172 176h24v8h-24z" fill="#d3493a" ${INK}/><path d="M180 161v15M188 161v15" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.3"/><path d="M175.500 164.500q1.500-1.500 3 0v8q-1.500 1-3 0z" fill="#9fc3f2"/><path d="M176 149.500h16l2 3.500h-20z" fill="#8a5426" ${INK}/><path d="M178 184h12v3h-12z" fill="#8a5426" ${INK}/><path d="M184 187v5M181 192h6l1 9h-8z" fill="#f5b829" ${INK} stroke-width="1.600"/></g>`,v:"142 108 66 76"},
tiger:{n:"아기 호랑이",p:400,d:"1405년 어느 밤에는 호랑이가 경복궁 근정전 뜰까지 들어왔어요. 이 녀석은 순해요!",a:`
 <g transform="translate(34 200)">
  <path d="M-16 32C-31 30-33 14-25 6" fill="none" stroke="#3b2417" stroke-width="11" stroke-linecap="round"/><path d="M-16 32C-31 30-33 14-25 6" fill="none" stroke="#f3a23c" stroke-width="7" stroke-linecap="round"/><path d="M-31 19l6 2M-28 28l5-3" stroke="#3b2417" stroke-width="2.600" stroke-linecap="round"/>
  <g ${INK}><path d="M-17 38C-23 20-13 6 2 6S27 20 21 38Z" fill="#f3a23c"/><ellipse cx="2" cy="27" rx="10" ry="12" fill="#fff8e8"/>
  <path d="M-13 39a7 6 0 0 1 14 0ZM3 39a7 6 0 0 1 14 0Z" fill="#fff8e8"/>
  <circle cx="-15" cy="-25" r="7" fill="#f3a23c"/><circle cx="19" cy="-25" r="7" fill="#f3a23c"/>
  <path d="M2-32C18-32 27-22 27-11S16 9 2 9-23 0-23-11-14-32 2-32Z" fill="#f7ae4c"/></g>
  <circle cx="-15" cy="-25" r="3" fill="#f2a184"/><circle cx="19" cy="-25" r="3" fill="#f2a184"/>
  <path d="M2-3C6-7 15-5 14 1S6 7 2 7-9 7-10 1-2-7 2-3Z" fill="#fff8e8"/>
  <path d="M-4-27h12M-2-22h8M2-27v9M-22-13l7 2M-21-5l6 0M26-13l-7 2M25-5l-6 0M-19 17l7 2M23 17l-7 2M-19 25l6 1M23 25l-6 1" stroke="#3b2417" stroke-width="2.600" stroke-linecap="round"/>
  <ellipse cx="-8" cy="-10" rx="2.900" ry="4" fill="#241a18"/><ellipse cx="12" cy="-10" rx="2.900" ry="4" fill="#241a18"/><circle cx="-7" cy="-11.500" r="1.100" fill="#fff"/><circle cx="13" cy="-11.500" r="1.100" fill="#fff"/>
  <ellipse cx="-14" cy="-2" rx="3.500" ry="2.300" fill="#ee7d5a"/><ellipse cx="18" cy="-2" rx="3.500" ry="2.300" fill="#ee7d5a"/>
  <path d="M-1.500-4.500h7L2-.5Z" fill="#a5342a" stroke="#3b2417" stroke-width="1.400" stroke-linejoin="round"/><path d="M-3 2.500Q0 5 2 1.500 4 5 7 2.500" fill="none" stroke="#3b2417" stroke-width="1.800" stroke-linecap="round"/>
 </g>`,v:"0 164 66 78"},
sundial:{n:"앙부일구",p:500,spot:'ground',d:"세종 때 만든 해시계예요. 글을 모르는 백성도 시간을 알 수 있게 동물 그림을 넣어 길가에 두었어요.",a:`
 <path d="M142 226q-4 5-2 8h8l3-9zM196 226q4 5 2 8h-8l-3-9zM165 228h8v8h-8z" fill="#7d6a4c" ${INK}/>
<path d="M139 204h60q0 26-30 27-30-1-30-27z" fill="#a58a5c" ${INK}/><ellipse cx="169" cy="204" rx="31.500" ry="10.500" fill="#c4a873" ${INK}/><ellipse cx="169" cy="205" rx="25" ry="7.600" fill="#4a5568" ${INK} stroke-width="1.600"/>
<path d="M147 207q22 6 44 0M151 202.500q18 5 36 0M158 199.500l-3 10M169 198v14M180 199.500l3 10" fill="none" stroke="#e8dcc0" stroke-width="1.100"/><path d="M169 209 178 192" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/><path d="M169 209 178 192" stroke="#f5d27a" stroke-width="1.700" stroke-linecap="round"/><path d="M147 217q3 5 9 8" fill="none" stroke="#d9c190" stroke-width="2.400" stroke-linecap="round"/>`,v:"133 180 70 58"},
monkey:{n:"원숭이",p:700,spot:'ground',d:"성종 때 외국에서 바친 원숭이예요. 추위에 얼어 죽지 않게 흙집을 지어 주고 사슴 가죽을 입히자는 말이 나왔어요.",a:`
 <path d="M190 222q12-4 9-18-1-6-6-4" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"/><path d="M190 222q12-4 9-18-1-6-6-4" fill="none" stroke="#a8703f" stroke-width="3" stroke-linecap="round"/>
<path d="M150 209q-3 26 6 27h24q9-1 6-27-8-10-18-10t-18 10z" fill="#a8703f" ${INK}/><path d="M151 205q17-9 34 0l2 18q-7 5-13 3l-6-12-6 12q-6 2-13-3z" fill="#dcae74" ${INK}/><path d="M156 211l2 5M178 212l2 5M160 219l1 3" stroke="#fff3d6" stroke-width="2" stroke-linecap="round"/>
<path d="M149 236q-3-8 6-9 9 1 8 9zM187 236q3-8-6-9-9 1-8 9z" fill="#c98d58" ${INK}/>
<circle cx="146" cy="184" r="7.500" fill="#a8703f" ${INK}/><circle cx="190" cy="184" r="7.500" fill="#a8703f" ${INK}/><circle cx="146" cy="184" r="3.300" fill="#f0b48d"/><circle cx="190" cy="184" r="3.300" fill="#f0b48d"/>
<path d="M168 162q20 0 20 21 0 20-20 20t-20-20q0-21 20-21z" fill="#a8703f" ${INK}/><path d="M168 176q-4-6-10-3-6 4-3 11-3 3-1 8 4 8 14 8t14-8q2-5-1-8 3-7-3-11-6-3-10 3z" fill="#f8cda6" ${INK} stroke-width="1.600"/>
<ellipse cx="161" cy="182" rx="2.700" ry="3.400" fill="#1a1512"/><ellipse cx="175" cy="182" rx="2.700" ry="3.400" fill="#1a1512"/><circle cx="162" cy="180.800" r="1" fill="#fff"/><circle cx="176" cy="180.800" r="1" fill="#fff"/><path d="M166.500 188.500h3" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.800"/><path d="M162.500 192.500q5.500 4.500 11 0" fill="none" stroke="#3b2417" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.700"/><circle cx="156.500" cy="189.500" r="2.600" fill="#f08d70" opacity=".75"/><circle cx="179.500" cy="189.500" r="2.600" fill="#f08d70" opacity=".75"/>`,v:"132 160 70 80"},
elephant:{n:"코끼리",p:1000,back:true,d:"1411년에 일본 국왕이 보낸, 조선에 처음 온 코끼리예요. 하루에 콩을 네댓 말씩 먹었어요.",a:`
 <g transform="translate(-24 0)"><path d="M22 150q34-20 62 4 10 12 8 40l-1 42H70l-2-24H44l-2 24H20z" fill="#8f9db3" ${INK}/><path d="M20 236v-6h22v6zM70 236v-6h21v6z" fill="#dfe6ef" ${INK} stroke-width="1.600"/>
<path d="M28 128q-16-12-29 2-9 14-1 32 8 10 20 6z" fill="#a9b6c9" ${INK}/><path d="M22 134q-10-6-17 3-5 9 0 19" fill="none" stroke="#e7b7bd" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path d="M12 140q2-20 24-21 24 1 26 24 1 20-13 27-3 2-3 9 0 13-8 20-8 6-15 1-4-4 0-8 6 1 8-4 3-6 2-14-19-6-21-34z" fill="#a9b6c9" ${INK}/>
<path d="M50 132q14-13 26 1 7 14-1 30-9 9-20 3-6-16-5-34z" fill="#a9b6c9" ${INK}/><path d="M57 138q8-6 13 2 4 9-1 18" fill="none" stroke="#e7b7bd" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path d="M27 168q-5 8 1 13 4-3 4-10zM47 168q6 7 1 13-5-2-5-9z" fill="#fffaf0" ${INK} stroke-width="1.600"/><ellipse cx="25" cy="147" rx="2.900" ry="3.700" fill="#1a1512"/><ellipse cx="46" cy="147" rx="2.900" ry="3.700" fill="#1a1512"/><circle cx="26" cy="145.700" r="1.100" fill="#fff"/><circle cx="47" cy="145.700" r="1.100" fill="#fff"/><circle cx="20" cy="156" r="3.200" fill="#f08d70" opacity=".6"/><circle cx="51.500" cy="156" r="3.200" fill="#f08d70" opacity=".6"/><path d="M31 172q5 2 9 0M31.500 179q4 2 8 0" fill="none" stroke="#6f7d94" stroke-width="1.500" stroke-linecap="round"/></g>`,v:"-38 114 108 126"}
};
const CHARM=`<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M11 4h38v72H11z" fill="#ffd45e" ${INK}/><path d="M16 9h28v62H16z" fill="none" stroke="#d3372b" stroke-width="2"/><circle cx="30" cy="19" r="5" fill="none" stroke="#d3372b" stroke-width="3"/><path d="M21 30h18M21 36h18M21 42h18M30 48l9 9-9 9-9-9z" fill="none" stroke="#d3372b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="57" r="2.200" fill="#d3372b"/></svg>`;

// 신분 순서대로 캐릭터와 배경 그림을 맞춘다.
const RANK_ART=['cheonmin','pyeongmin','jungin','yangban','king'];
const scene=i=>`<img class="scene scene-${RANK_ART[i]}" src="assets/scenes/${RANK_ART[i]}.jpg" alt="">`;
function hero(i,items=[],cls='',extra=''){ // extra: 장터에서 부적을 들어 보일 때처럼 한 번만 얹는 그림
 const overlay=content=>content?`<svg viewBox="0 0 200 244" aria-hidden="true">${content}</svg>`:'';
 const equipped=Object.keys(ITEMS).filter(k=>items.includes(k));
 const fit={fan:'translate(-12 -12) rotate(18 163 158)',magpie:equipped.includes('elephant')?'translate(-30 -28)':'translate(1 10)'}; // 코끼리가 있으면 까치는 그 머리 위에 앉는다
 const item=k=>`<g data-equipped="${k}"${fit[k]?` transform="${fit[k]}"`:''}>${ITEMS[k].a}</g>`;
 const layer=back=>equipped.filter(k=>!!ITEMS[k].back===back).map(item).join('');
 const outfit=equipped.length?`, ${equipped.map(k=>ITEMS[k].n).join(', ')} 꾸미기`:'';
 return `<div class="character ${cls}" role="img" aria-label="${RANKS[i].n} 캐릭터${outfit}">
 ${overlay(layer(true))}
 <img src="assets/characters/${RANK_ART[i]}.png" alt="" width="400" height="488" draggable="false">
 ${overlay(layer(false)+extra)}</div>`;
}
