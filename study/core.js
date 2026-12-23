// BRAIN LAB(뇌과학 공부 전략 웹 활동지) — 학생 화면(app.js)과 선생님 화면(board.js)이 함께 쓰는 내용·채점
// 저장: 구글 시트 Apps Script(1명 = 1줄, 키 = 수업코드|반|번호). 스탬프는 각자 자기 줄(lk)에 넣고 읽을 때 모아서 센다.
window.WS={app:"brain",code:"HD1231",title:"🧪 BRAIN LAB"};
window.B=(()=>{
const API="https://script.google.com/macros/s/AKfycbxyReqZUc3o6bZoR0HqrM5BaeHFM8tyLjgIRcJSzu1ym12ITjPUBRYZzrvZ74H0n75w/exec";
const FORM="https://docs.google.com/forms/d/e/1FAIpQLSeDMZ5nw9zXiSI-efRdgm5fMDwmsW4YAI6qOnmehaVVkBcqLg/viewform";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const arr=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{},str=v=>typeof v==="string"?v:typeof v==="number"?String(v):"";
const nn=v=>v==null||v===""||isNaN(+v)?null:+v;

const M=[
 {k:"warm",p:1,e:"👆",t:"뇌 상식 팩트체크",s:"넘기면 바로 정답 — 콤보를 이어 봐요",g:"#7C5CFF,#FF5FA2"},
 {k:"num",p:1,e:"🔢",t:"숫자 해킹",s:"내 뇌는 몇 자리까지 버틸까?",g:"#0FB5A6,#59D0FF"},
 {k:"style",p:2,e:"⚖️",t:"공부 습관 밸런스 게임",s:"둘 중 하나! 8번 고르면 결과가 나와요",g:"#FF8A3D,#FF5FA2"},
 {k:"meta",p:2,e:"🎯",t:"예측 적중 실험",s:"몇 개 기억할지 먼저 걸고 시작",g:"#2F6BFF,#7C5CFF"},
 {k:"dump",p:3,e:"🧠",t:"브레인 덤프 2분",s:"아무것도 안 보고 몽땅 꺼내기",g:"#15131F,#7C5CFF"},
 {k:"card",p:3,e:"🃏",t:"카드 배틀",s:"우리 반이 만든 문제로 붙어요",g:"#FF5FA2,#FFB03A"},
 {k:"multi",p:3,e:"⚡",t:"멀티태스킹 테스트",s:"동시에 하면 정말 빠를까?",g:"#12B886,#A6E22E"},
 {k:"rout",p:4,e:"📆",t:"루틴 조립소",s:"칩을 골라 붙이면 루틴 완성",g:"#59D0FF,#7C5CFF"}];
const PER=["","1교시 · 뇌와 기억","2교시 · 나의 공부 습관","3교시 · 꺼내는 공부","4교시 · 나만의 루틴"];
const done=(r,k)=>!!obj(r[k]).at;

// ---------- 1. 뇌 상식
const HARD=["외워도 금방 까먹는다","집중이 안 된다","계획을 세워도 못 지킨다","뭐부터 할지 모르겠다","시험만 보면 생각이 안 난다","공부할 마음이 안 생긴다"];
const OX=[["형광펜으로 밑줄을 많이 그을수록 잘 외워진다","X","밑줄은 '공부한 느낌'만 줘요. 밑줄 친 내용을 안 보고 떠올려야 진짜 기억!"],
 ["여러 번 다시 읽는 것이 가장 좋은 암기법이다","X","눈에 익을 뿐이에요. 책을 덮고 꺼내 보는 쪽이 훨씬 오래 남아요."],
 ["벼락치기로 외운 것은 시험이 끝나면 대부분 사라진다","O","한꺼번에 넣은 기억은 빨리 사라져요. 여러 날에 나눠야 오래가요."],
 ["자는 동안에도 뇌는 낮에 배운 것을 정리한다","O","잠은 공부의 마지막 단계예요. 밤샘은 저장 버튼을 안 누르는 것!"],
 ["가사 있는 노래를 들으며 글을 읽어도 이해하는 정도는 같다","X","노래 가사도 뇌에게는 '글'이에요. 좋아하는 노래여도 이해를 방해했다는 실험이 있어요."]];

// ---------- 3. 공부 습관(타고난 유형이 아니라 지금 자주 쓰는 습관)
const TY={P:{n:"계획형 설계자",e:"🗓️",c:"#2F6BFF",tag:"체크리스트_수집가",d:"할 일을 정리하면 마음이 놓여요. 시작 전 준비가 탄탄한 편!",trap:"계획표를 예쁘게 꾸미다 하루가 끝난다",rx:"'오늘 꼭 할 것 1개'만 정하고 바로 시작",job:["학습코치","행사 기획자","프로젝트 매니저"]},
 F:{n:"몰입형 집중러",e:"🔥",c:"#FF7A2F",tag:"한우물_파는_중",d:"꽂히면 시간 가는 줄 몰라요. 깊이 파고드는 힘이 있어요.",trap:"좋아하는 과목만 하다가 나머지가 밀린다",rx:"덜 좋아하는 과목은 10분 타이머로 짧게 먼저",job:["연구원","게임 개발자","영상 편집자"]},
 U:{n:"이해형 탐구자",e:"🔍",c:"#7C5CFF",tag:"왜요?_장인",d:"'왜?'가 풀려야 외워져요. 설명을 잘하는 편!",trap:"이해했으니 외웠다고 착각한다",rx:"이해한 뒤 책을 덮고 백지에 3줄 써 보기",job:["교육 콘텐츠 기획자","과학 커뮤니케이터","상담교사"]},
 C:{n:"실전형 도전자",e:"🎯",c:"#12A56F",tag:"일단_풀고_봄",d:"직접 부딪치며 배워요. 문제를 풀 때 힘이 나요.",trap:"틀린 문제를 그냥 넘긴다",rx:"틀린 문제 옆에 '왜 틀렸는지' 한 줄 쓰기",job:["에듀테크 기획자","응급구조사","운동 지도자"]}};
const BAL=[["시험 2주 전, 나는?","계획표부터 만든다","P","꽂힌 과목부터 판다","F"],["새 단원을 만나면?","'왜 그렇지?'가 궁금하다","U","문제부터 풀어 본다","C"],
 ["공부하다 막히면?","표시하고 계획대로 넘어간다","P","이해될 때까지 찾아본다","U"],["공부가 잘되는 순간은?","시간 가는 줄 모르고 빠졌을 때","F","문제를 연달아 맞힐 때","C"],
 ["시험 전날 밤에는?","체크리스트를 하나씩 지운다","P","모의 문제로 실전 연습","C"],["좋아하는 과목이라면?","몇 시간이고 계속한다","F","친구에게 설명하고 싶다","U"],
 ["공부 장소는?","늘 같은 시간, 같은 자리","P","집중되는 곳이면 어디든","F"],["틀린 문제를 보면?","어디서 잘못 생각했는지 따진다","U","비슷한 문제를 바로 더 푼다","C"]];
const styleOf=a=>{const s={P:0,F:0,U:0,C:0};arr(a).forEach((v,i)=>BAL[i]&&(v===0||v===1)&&s[BAL[i][v?4:2]]++);const o=Object.keys(s).sort((x,y)=>s[y]-s[x]);return{s,type:o[0],second:o[1]}};

// ---------- 4. 예측 적중 실험(낱말은 교실 화면에 나온다)
const WORDS=["사과","우산","기린","연필","바다","시계","구름","피아노","운동화","달력"];
const tok=t=>str(t).split(/[\s,./·]+/).map(x=>x.trim()).filter(Boolean);
const recall=t=>{const g=tok(t);return WORDS.filter(w=>g.includes(w))};

// ---------- 5. 브레인 덤프: 1~2교시 핵심어 12개. [이름, 찾는 말, 한 줄 힌트]
const KEY=[["해마",/해마/,"기억을 장기 기억으로 넘겨 주는 뇌 부위"],["단기 기억",/단기|작업\s*기억/,"잠깐만 붙잡아 두는 기억"],["장기 기억",/장기/,"오래 저장된 기억"],["묶기(청킹)",/묶|청킹|덩어리/,"긴 숫자를 외우게 해 준 비법"],
 ["4개 안팎",/(^|[^0-9])(4|네)\s*(개|가지)|마법의\s*숫자/,"묶지 않고 붙잡을 수 있는 개수"],["망각",/망각|까먹|잊/,"고장이 아니라 뇌의 정리 기능"],["꺼내기(인출)",/꺼내|인출|떠올/,"기억을 단단하게 만드는 공부"],["잠",/잠|수면|자는/,"배운 것을 정리하는 시간"],
 ["가짜 기억",/가짜|거짓|없던/,"듣지 않은 낱말에 벌떡 일어난 이유"],["익숙함의 착각",/착각|익숙|밑줄|형광펜|느낌/,"안다고 느꼈는데 모르는 것"],["메타인지",/메타/,"내가 얼마나 아는지 아는 힘"],["0.1% 학생",/0\.1|상위|영점일/,"예측이 정확했던 사람들"]];
const rescued=w=>{const g=arr(w).map(str);return KEY.map(k=>g.some(x=>k[1].test(x)))};

// ---------- 6. 카드 배틀 기본 카드(반 친구 카드와 섞는다)
const DECK=[["기억을 장기 기억으로 넘겨 주는 뇌 부위는?","해마"],["긴 숫자를 덩어리로 나눠 외우는 방법은?","묶기"],["내가 얼마나 아는지 아는 힘은?","메타인지"],["책을 덮고 스스로 떠올리는 공부는?","인출 연습"],["망각곡선을 발표한 독일 심리학자는?","에빙하우스"],
 ["배운 직후부터 가장 빨리 줄어드는 것은?","기억"],["복습 간격은 점점 어떻게?","넓게"],["배운 것을 정리하는 밤 시간은?","잠"],["묶지 않고 붙잡을 수 있는 개수는?","4개 안팎"],["오래 저장된 기억의 이름은?","장기 기억"]];
const cardsOf=(rows,me)=>{const seen=new Set(DECK.map(c=>c[0])),out=[];rows.forEach(r=>arr(obj(r.card).my).forEach(c=>{const q=str(obj(c).q).trim(),a=str(obj(c).a).trim();if(q.length>3&&a&&!BAD.test(q+a)&&!seen.has(q)){seen.add(q);out.push({q,a,by:str(r.nick),mine:me&&rid(r)===me})}}));return out};
// 4지선다: 오답 보기는 다른 카드의 정답에서 뽑는다(같은 답은 빼고)
const norm=s=>str(s).replace(/\s|\(.*?\)/g,"");
const quiz=(cls,n=8,rnd=Math.random)=>{const sh=a=>a.map(x=>[rnd(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),base=DECK.map(([q,a])=>({q,a,by:""})),mix=[...sh(cls.filter(c=>!c.mine)).slice(0,Math.ceil(n*.6))];
 const pick=[...mix,...sh(base)].slice(0,n),pool=[...new Set([...cls,...base].map(c=>c.a))];
 return sh(pick).map(c=>({...c,o:sh([c.a,...sh(pool.filter(a=>norm(a)!==norm(c.a))).slice(0,3)])}))};

// ---------- 8. 루틴
const WHEN=["저녁을 먹고 나면","학원에 다녀오면","씻고 나면","책상에 앉으면","등굣길 버스에 타면","자기 전 침대에 앉으면"];
const DO=["백지에 3줄 떠올려 쓰기","카드 5장 넘기기","오답 3문제 다시 풀기","가족에게 1분 설명하기","헷갈린 것만 다시 보기","영어 단어 안 보고 쓰기"];
const MIN=[5,10,15,20,30,60],DAY=["월","화","수","목","금","토","일"];
const FOE=[["📱 스마트폰","거실 충전기에 꽂아 두기"],["💬 메신저 알림","25분 동안 알림 끄기"],["😴 졸음","일어서서 소리 내어 읽기"],["🎮 게임·영상","끝난 뒤 보상으로 미루기"],["🌀 뭐부터 할지 모름","할 것 1개만 미리 적어 두기"]];
const LOAD=r=>{const t=(+r.min||0)*arr(r.days).length,d=arr(r.days).length;
 return !t?{l:0,t:"시간과 요일을 고르면 난이도가 나와요"}:d===7?{l:2,t:"7일 내내? 쉬는 날도 계획이에요 — 하루는 비워요"}:+r.min>=60||t>210?{l:2,t:"욕심 과다 — 사흘 뒤가 걱정돼요. 시간을 줄여 봐요"}:t>120?{l:1,t:"조금 빡빡해요. 반으로 줄이면 더 오래가요"}:{l:0,t:"현실 가능! 이 정도가 오래가요"}};
const ST=[["🔥","갓생 인정"],["👍","현실적"],["🧃","욕심 과다"],["👀","나도 할래"]];
const line=r=>`${str(r.when)} ${str(r.do)} ${+r.min||0}분`;

const BAD=/(시발|씨발|ㅅㅂ|병신|ㅂㅅ|지랄|ㅈㄹ|좆|존나|ㅈㄴ|새끼|꺼져|죽어|미친놈|미친년|닥쳐|fuck|shit)/i;   // ponytail: 흔한 욕설만. 나머지는 선생님 화면 '숨기기'로
const rid=r=>r.ban+":"+r.no;
const parse=rows=>arr(rows).map(r=>{try{const j=JSON.parse(r.json);return j&&j.app==="brain"&&j.ban&&j.no?j:null}catch(e){return null}}).filter(Boolean);
async function fetchRows(code){const j=await(await fetch(API+"?code="+encodeURIComponent(code)+"&t="+Date.now())).json();if(!j.ok)throw new Error("load");
 let cut=0;arr(j.rows).forEach(x=>{try{const o=JSON.parse(x.json);if(o&&"reset"in o&&!o.ban)cut=o.reset?+new Date(x.at)||0:0}catch(e){}});   // 선생님이 리셋했으면 그 전 기록은 학생 화면에서도 숨긴다
 return parse(arr(j.rows).filter(x=>!cut||+new Date(x.at)>cut))}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function post(row,tries=3){const opt={method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(row)};
 for(let i=0;i<tries;i++){try{const j=await(await fetch(API,opt)).json();if(j.ok)return 2}catch(e){}if(i<tries-1)await wait(800+Math.random()*2200)}
 return 0}
const stamps=(R,id)=>{const c=ST.map(()=>0);R.forEach(r=>{const v=nn(obj(r.lk)[id]);if(v!=null&&c[v]!=null)c[v]++});return c};
return {API,FORM,esc,arr,obj,str,nn,M,PER,done,HARD,OX,TY,BAL,styleOf,WORDS,recall,KEY,rescued,DECK,cardsOf,quiz,WHEN,DO,MIN,DAY,FOE,LOAD,ST,line,BAD,rid,parse,fetchRows,post,stamps}})();
// 채점 자체 점검
console.assert(B.styleOf([0,0,0,0,0,0,0,0]).type==="P"&&B.styleOf([1,1,1,1,1,1,1,1]).type==="C"&&B.recall("사과, 우산 바다\n기린").length===4&&B.rescued(["청킹","잠자기"]).filter(Boolean).length===2&&B.quiz([]).every(q=>new Set(q.o).size===4&&q.o.includes(q.a))&&B.LOAD({min:60,days:["월"]}).l===2,"채점 확인");
