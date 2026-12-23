// 배움길은 기존 문제 번호를 참조한다. 단원과 별 기록은 그대로 둔다.
const COURSES=[
 {key:'intro',group:'입문·시대순',name:'처음 만나는 한국사',desc:'그림과 이야기로 시작해요',art:'hangul',tint:'mint'},
 {key:'timeline',group:'입문·시대순',name:'한국사 대모험',desc:'선사 시대부터 현대까지 순서대로',art:'map',tint:'sand'},
 {key:'figures',group:'주제별',name:'인물 배움길',desc:'이름과 업적을 연결해요',art:'person',tint:'rose',clues:{
  '0-0':'조선을 세운 사람은?',
  '1-0':'훈민정음을 만든 왕은?',
  '1-3':'자격루를 만든 사람은?',
  '2-14':'풀과 벌레를 그린 이이의 어머니는?',
  '3-2':'난중일기를 쓴 장군은?',
  '3-11':'동의보감을 쓴 의관은?',
  '5-7':'수원 화성의 거중기를 만든 학자는?',
  '5-9':'〈서당〉과 〈씨름〉을 그린 화가는?',
  '5-11':'흉년에 제주 백성을 도운 상인은?',
  '6-5':'대동여지도를 만든 사람은?'
 }},
 {key:'heritage',group:'주제별',name:'문화유산 배움길',desc:'그림과 건축물 속 역사를 찾아요',art:'gate',tint:'mint'},
 {key:'basic',group:'한능검 대비',name:'한능검 기본',desc:'시대별 핵심 개념과 사건 익히기',art:'book',tint:'rose'},
 {key:'advanced',group:'한능검 대비',name:'한능검 심화',desc:'사료를 읽고 시대별 특징 비교하기',art:'mix',tint:'sand'}
];
if(typeof COURSE_CONFIG!=='undefined'){
 const clues=COURSES.find(c=>c.key==='figures').clues;
 COURSES.splice(0,COURSES.length,...COURSE_CONFIG.map(c=>c.key==='figures'?{...c,clues}:c));
}
function inStory(id){
 return typeof QUESTION_META==='undefined'||!QUESTION_META[id]?.배움길||QUESTION_META[id].배움길.includes('실록 배움길');
}
function courseIds(course,mode='normal'){
 if(course[mode])return course[mode];
 const meta=typeof QUESTION_META==='undefined'?{}:QUESTION_META;
 return [...new Set([...Object.keys(course.clues||{}),...Object.keys(meta).filter(id=>meta[id].과정===course.name)])];
}
