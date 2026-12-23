// 예시 자료(지어낸 답) — ?demo 화면과 교안 캡처에서만 쓴다
window.DEMO_ROWS=(()=>{const N=["졸린 해마","말랑한 수달","번쩍이는 감자","수상한 펭귄","배고픈 여우","느긋한 고양이","엉뚱한 젤리","날쌘 토끼","용감한 햄스터","반짝이는 다람쥐","졸린 감자","말랑한 젤리","수상한 고양이","배고픈 펭귄","느긋한 수달","엉뚱한 여우","날쌘 해마","용감한 토끼"];
const {HARD,WORDS,BAL,styleOf,WHEN,DO,DAY}=B,D=[["망각곡선을 발표한 사람은?","에빙하우스"],["기억을 넘겨 주는 뇌 부위는?","해마"],["숫자를 덩어리로 외우는 방법은?","묶기"],["예측이 정확했던 학생들은?","상위 0.1%"],["책 덮고 떠올리는 공부는?","인출 연습"],["들은 적 없는데 들었다고 느끼는 것은?","가짜 기억"]];
const W=["해마","청킹","단기 기억","장기 기억","망각","꺼내기","잠","가짜 기억","형광펜 착각","메타인지","상위 0.1%","4개"];
return N.map((n,i)=>{const r=k=>((i*7+k*13+i*i*3)%17)/17,bal=BAL.map((_,k)=>r(k)>.5?1:0),got=3+Math.floor(r(2)*6),p=Math.min(10,Math.max(1,got+[3,2,0,1,4,-1,2,0,3][i%9])),a=+(9+r(4)*5).toFixed(1),at=1e12+i;
 return {app:"brain",ban:"2-"+(1+i%3),no:String(i+3),nick:n,warm:{hard:HARD[[0,0,1,0,2,4,0,1,3][i%9]],ox:[r(1)>.6?1:0,r(2)>.5?1:0,1,r(3)>.2?1:0,r(5)>.55?1:0],at},num:{a:5+Math.floor(r(6)*3),b:8+Math.floor(r(7)*4),at},style:{a:bal,type:styleOf(bal).type,at},
  meta:{p,got,w:WORDS.filter((_,k)=>(k*3+i)%10<got),at},dump:{w:W.filter((_,k)=>(k*5+i*3)%12<5+i%5),at},card:{my:[{q:D[i%6][0],a:D[i%6][1]}],ok:4+Math.floor(r(8)*5),n:8,at},multi:{a,b:+(a*(1.4+r(9)*.8)).toFixed(1),at},
  rout:{when:WHEN[i%6],do:DO[(i*5+1)%6],min:[10,10,15,5,20,60][i%6],days:DAY.filter((_,k)=>[[0,2,4],[1,3],[0,1,2,3],[0,2,4,5],[1,3,5],[0,1,2,3,4,5,6]][i%6].includes(k)),foe:"📱 스마트폰",at},lk:Object.fromEntries(N.map((_,k)=>k).filter(k=>k!==i&&(k+i)%3===0).map(k=>["2-"+(1+k%3)+":"+(k+3),k%6===5?2:(k+i)%2]))}})})();
window.DEMO_DATA=()=>({rows:window.DEMO_ROWS,img:{}});
