// 뉴로그램 학생 화면 — 홈(미션) / 피드(하트·댓글) / 프로필. 입력은 기기에 바로 저장하고, 올리기·보내기 때 시트로 보낸다.
// ?c=수업코드 · ?demo(예시 자료, 저장하지 않음 — 교안 캡처에도 사용: ?demo#m-lab 처럼 화면을 바로 연다)
(()=>{
const {Q,ls,esc,arr,obj,str,SW,SWK,TYPES,TEST,SCALE,QUIZ,ADS,PRODS,M,KINDS,HOOKS,CUTS,AWARDS,done,typeOf,hookOf,rid,fetchRows,post,posts,visual}=N;
const $=id=>document.getElementById(id),DEMO=Q.has("demo");
if(Q.get("c"))ls.set("neuro_code",Q.get("c").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"").slice(0,16));
// 반마다 따로 모인다: 수업코드 JM1229 + 1학년 3반 → JM1229-13 (주소가 이미 JM1229-13처럼 반까지 정하면 그대로 쓴다)
const BASE=DEMO?"DEMO":(ls.get("neuro_code")||"JM1229"),K="neuro_state_"+BASE;let CODE=BASE;
// 전남미용고(JM1229) 기록은 2026-12-31 오전 9시에 시트에서 지운다 — 그 뒤에 이 화면을 열면 폰에 남은 기록(입력·그림)도 지운다
if(/^JM1229(-\d+)?$/.test(BASE)&&Date.now()>Date.parse("2026-12-31T09:00:00+09:00"))try{Object.keys(localStorage).filter(k=>k.startsWith(K)).forEach(k=>localStorage.removeItem(k))}catch(e){}
let S={};if(DEMO){S=JSON.parse(JSON.stringify(window.DEMO_ROWS[0]));if(Q.get("demo")==="mid")["card","plan","judge_at"].forEach(k=>delete S[k])}  // ?demo=mid: 3차시 직전 모습
else try{S=obj(JSON.parse(ls.get(K)||"{}"))}catch(e){}
if(!DEMO&&obj(S.plan).at)setTimeout(()=>stripSoon(),0);
const cc=()=>{CODE=DEMO||/-\d+$/.test(BASE)||!S.ban?BASE:BASE+"-"+str(S.ban).replace("-","")};cc();
let ROWS=DEMO?window.DEMO_ROWS.slice(1):[],FILTER="all",SORT="new",OPEN=new Set(DEMO?[window.DEMO_OPEN]:[]),timer=0,poll=0,sendT=0,QZ=null,lastC=0;
const save=()=>DEMO||ls.set(K,JSON.stringify(S));
const get=p=>p.split(".").reduce((a,k)=>a==null?a:a[k],S);
const set=(p,v)=>{const ks=p.split(".");let o=S;ks.slice(0,-1).forEach((k,i)=>{if(o[k]==null||typeof o[k]!=="object")o[k]=/^\d+$/.test(ks[i+1])?[]:{};o=o[k]});o[ks[ks.length-1]]=v;save()};
const AVS=["🦊","🐰","🐻","🐼","🐯","🦄","🐙","🐳","🍑","🍒","🌵","⚡"],PRAISE=["첫 3초에 멈췄어요 👀","카피 미쳤다 🔥","나도 사고 싶어요 🛒","병맛 인정 🤣","스위치 제대로 ⚡"];
// ponytail: 흔한 욕설만 거르는 단순 필터. 빠져나간 글은 선생님 화면의 '숨기기'로 가린다
const BAD=/(시발|씨발|ㅅㅂ|병신|ㅂㅅ|지랄|ㅈㄹ|좆|존나|ㅈㄴ|새끼|꺼져|죽어|미친놈|미친년|닥쳐|fuck|shit)/i;
console.assert(BAD.test("아 ㅅㅂ")&&!BAD.test("카피 미쳤다 🔥")&&typeOf([3,0,0,0,0,3,0,0,0,0]).type==="cur"&&typeOf([0,0,0,0,3,0,0,0,0,2]).type==="soc","필터·유형 채점 확인");
let tt;const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2600)};
const ago=t=>{const s=(Date.now()-t)/1000;return s<60?"방금":s<3600?Math.floor(s/60)+"분 전":s<86400?Math.floor(s/3600)+"시간 전":Math.floor(s/86400)+"일 전"};

// ---------- 시트로 보내기
const row=()=>({"수업코드":CODE,"키":[CODE,S.ban,S.no].join("|"),"반":S.ban,"번호":S.no,"모둠":S.team+"모둠","별명":S.nick||"","유형":S.type?TYPES[S.type].n:"","퀴즈점수":S.quiz?S.quiz.score:"",
 "B급카피":obj(S.battle).at?str(S.battle.copy):"","대표카피":obj(S.card).at?hookOf(S.card):"","광고제품":obj(S.plan).at?str(S.plan.prod):"",_json:JSON.stringify(S),...(IMG?{"캐릭터그림":IMG}:{})});
async function send(okMsg){
 if(DEMO){toast("예시 화면이라 저장하지 않아요");return true}
 if(!S.ban||!S.no){gate();return false}
 const ok=await post(row());toast(ok===2?(okMsg||"✅ 저장했어요"):ok?"📤 보냈어요 (안 보이면 한 번 더 눌러 주세요)":"⚠️ 인터넷 연결을 확인해 주세요. 내용은 이 기기에 남아 있어요");return !!ok}
const sendSoon=()=>{clearTimeout(sendT);sendT=setTimeout(()=>DEMO||post(row()),1500)};  // 하트·댓글은 모아서 보낸다

// ---------- 입력 도구
const val=p=>{const v=get(p);return v==null?"":v};
const T=(p,ph,max=40)=>`<input data-f="${p}" maxlength="${max}" placeholder="${esc(ph)}" value="${esc(val(p))}">`;
const A=(p,ph,max=100)=>`<textarea data-f="${p}" maxlength="${max}" placeholder="${esc(ph)}">${esc(val(p))}</textarea>`;
const C=(p,opts,max=1,cls="")=>`<div class="chips ${cls}" data-c="${p}" data-max="${max}">${opts.map(o=>{const[v,l]=Array.isArray(o)?o:[o,o],cur=get(p),on=max===1?cur===v:arr(cur).includes(v);return `<button type="button" data-v="${esc(v)}" class="${on?"on":""}">${l}</button>`}).join("")}</div>`;
const SWC=(p,max=5)=>C(p,SW.map(s=>[s.k,`${s.e} ${s.n}`]),max,"swc");
const L=(t,tip)=>`<label>${t}${tip?` <small>${tip}</small>`:""}</label>`;
const sec=(t,tip,inner)=>`<section class="bx"><h3>${t}${tip?`<small>${tip}</small>`:""}</h3>${inner}</section>`;
const g3=(a,c="")=>`<div class="g3 ${c}">${a.map(([t,p,ph,mx])=>`<div>${L(t)}${T(p,ph,mx||20)}</div>`).join("")}</div>`;
const page=(k,body,foot)=>{const m=M.find(x=>x.k===k);return `<header class="mh"><a href="#home" class="bk" aria-label="홈으로">‹</a><div><b>${m.e} ${m.t}</b><small>${m.cls} · ${m.who}</small></div></header><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:""}`};
const cover=m=>`<span class="cv" style="--g:${m.g}"><em>${m.e}</em><img src="img/${m.k}.jpg" alt="" loading="lazy" onerror="this.remove()"></span>`;
const typeCard=r=>{const t=TYPES[r.type],sc=arr(r.sc);return `<div class="tcard" style="--c:${SWK[r.type].c}"><span class="tl">나의 소비 스위치</span><div class="te">${t.e}</div><h2>${t.n}</h2><p>${t.d}</p>
 <div class="tb2"><div><small>지갑이 열리는 순간</small>${t.w}</div><div><small>디렉터가 된다면 강점</small>${t.s}</div></div>
 <div class="bars">${SW.map((s,i)=>`<span>${s.n}</span><div><i style="width:${(+sc[i]||0)/6*100}%"></i></div>`).join("")}</div><em>@${esc(r.nick||"")} · Neurogram</em></div>`};

// ---------- 화면
const V={
home(){const n=M.filter(m=>done(S,m.k)).length;return `<header class="top"><b class="logo">Neurogram</b><span class="pill">수업 ${esc(CODE)}</span></header>
 <div class="stories">${M.map(m=>`<a href="#m-${m.k}" class="st ${done(S,m.k)?"seen":""}"><span class="ring">${cover(m)}</span><small>${m.t.split(" ").slice(-2).join(" ")}</small></a>`).join("")}</div>
 <div class="hello"><div><b>${esc(S.nick||"디렉터")}</b> 님, 오늘의 미션 <b>${n}</b> / ${M.length}</div><div class="prog"><i style="width:${n/M.length*100}%"></i></div></div>
 <div class="grid">${M.map(m=>`<a class="mc" href="#m-${m.k}">${cover(m)}<span class="bd">${m.cls}</span>${done(S,m.k)?`<span class="ck">✓</span>`:""}<b>${m.t}</b><small>${m.s}</small><i class="who ${m.who==="모둠"?"t":""}">${m.who}</i></a>`).join("")}</div>
 <p class="foot">바로교육연구소 · 뉴로 마케팅 디렉터</p>`},
test(){const a=arr(S.test);if(S.type&&a.length===TEST.length)return page("test",typeCard(S)+`<button class="btn ghost" data-act="retest">🔄 다시 하기</button>`,`<a class="btn" href="#home">홈으로</a>`);
 const i=a.length;return page("test",`<div class="prog"><i style="width:${i*10}%"></i></div><p class="qn">${i+1} / ${TEST.length}</p><h2 class="q">${TEST[i][0]}</h2><div class="scale">${SCALE.map((s,v)=>`<button data-ans="${v}"><b>${"●".repeat(v+1)}</b>${s}</button>`).join("")}</div><p class="tip c">정답은 없어요. 떠오르는 대로 눌러요.</p>`)},
hunt(){return page("hunt",`<p class="tip">교실 화면으로 광고를 보고, 켜진 스위치를 모두 골라요. 모둠에서 의논해서 올려요.</p>`+ADS.map((n,i)=>sec(n,"켜진 스위치 모두",SWC(`hunt.${i}.sw`)+T(`hunt.${i}.t`,"기억나는 장면 한 줄 (예: 3초쯤 입술 클로즈업)",40))).join(""),`<button class="btn" data-act="post" data-k="hunt">피드에 올리기</button>`)},
quiz(){const q=S.quiz;return page("quiz",`<div class="qstart"><div class="big">⚡</div><h2>스위치 퀴즈 게임</h2><p>광고 문구·장면을 보고 어떤 스위치인지 맞혀요.<br>빨리 맞힐수록, 연속으로 맞힐수록 점수가 커져요.</p>${q?`<div class="best">내 최고 점수 <b>${+q.score||0}</b>점 · ${+q.ok||0}/10 정답 · 최고 ${+q.combo||0}콤보</div>`:""}<button class="btn" data-act="qgo">${q?"다시 도전":"게임 시작"}</button></div>`)},
lab(){const sb=`<button class="btn sm" data-act="sendm" data-k="lab" data-stay>✔ 여기까지 보내기</button>`;return page("lab",
 sec("실험 1 · 시선 — 3초 광고","기억나는 대로 (틀려도 괜찮아요)",g3([["무슨 색 제품?","lab.e1c","예: 파랑",12],["가격은?","lab.e1p","예: 5,000원",12],["브랜드 이름은?","lab.e1b","모르면 비워요",12]],"s")+L("브랜드 이름을 기억하게 하려면, 나라면")+T("lab.e1fix","예: 카피 바로 옆에 크게 쓴다",50)+sb)
 +sec("실험 2 · 색 — 같은 틴트, 다른 옷","A~D 가운데 하나씩",`<div class="tints">${[["A","#1a1a1a","#c9a24b","블랙+골드"],["B","#ffffff","#7dbe9b","화이트+그린"],["C","#f7a6b5","#e8577e","핑크+코랄"],["D","#3d6fd6","#c4cad6","블루+실버"]].map(t=>`<div><i style="--b:${t[1]};--cap:${t[2]}"></i><b>${t[0]}</b><small>${t[3]}</small></div>`).join("")}</div>`
  +["가장 비싸 보이는 것","가장 순해 보이는 것","10대에게 잘 팔릴 것","수분감이 좋아 보이는 것"].map((q,i)=>L(q)+C(`lab.e2.${i}`,["A","B","C","D"],1,"abcd")).join("")+g3([["내 아이템의 주인공 색","lab.col","예: 코랄",12],["이유","lab.colwhy","예: 생기 있어 보여서",30]])+sb)
 +sec("실험 3 · 가격 — 샴푸 고르기","두 번 투표해요",L("1차 투표")+C("lab.e3a",[["A","A · 300mL 12,000원"],["C","C · 500mL 20,000원"]])+L("2차 투표","하나가 더 생겼어요")+C("lab.e3b",[["A","A · 300mL 12,000원"],["B","B · 450mL 19,500원"],["C","C · 500mL 20,000원"]])
  +L("선택이 바뀌었다면, 그 이유")+T("lab.e3why","예: B보다 500원만 더 내면 돼서",50)+L("내가 본 적 있는 가격 심리","모두 골라요")+C("lab.psy",["왼쪽 자리 효과","미끼 효과","닻 내림 효과"],3)+sb)
 +sec("나의 광고 공식","꼭 쓰고 싶은 것 하나",C("lab.f",["3초 안에 붙잡기","색은 3가지 이내","시선의 길 만들기","한 장에 한 메시지"])+L("내 광고에 이렇게 쓴다")+A("lab.fuse","예: 첫 장에 가장 큰 사진과 질문 한 줄을 넣는다",80)),
 `<button class="btn" data-act="sendm" data-k="lab">선생님께 보내기</button>`)},
battle(){const b=obj(S.battle),pr=b.prod!=null&&b.prod!==""?PRODS[+b.prod]:null;return page("battle",`<p class="tip">가상 제품을 뽑고, 스위치 2개를 켜는 병맛 한 줄 광고를 써요. 하트를 가장 많이 받은 모둠이 우승!</p>
 <div class="draw ${pr?"has":""}" style="--g:${pr?pr[3]:"#c7cbd6,#9aa0b3"}"><div class="em">${pr?pr[0]:"🎁"}</div><h2>${pr?pr[1]:"제품 카드를 뽑아요"}</h2><p>${pr?pr[2]:"어떤 제품이 나올까요?"}</p><button class="btn white" data-act="draw">${pr?"🔄 다시 뽑기":"🎲 제품 뽑기"}</button></div>`
 +sec("켤 스위치","최대 2개",SWC("battle.sw",2))+sec("병맛 한 줄 카피","25자 이내",T("battle.copy","예: 씹었더니 훈화 말씀이 4K로 보인다",25))+sec("3초 장면 아이디어","첫 장면을 한 줄로",T("battle.scene","예: 졸던 학생이 껌을 씹자 눈이 번쩍",40))
 +`<p class="tip r">가상 제품이라 과장해도 괜찮아요. 진짜 제품 광고에서는 과장 금지!</p>`,`<button class="btn" data-act="post" data-k="battle">피드에 올리기</button>`)},
card(){return page("card",sec("① 무엇을 알릴까?","헤어 · 메이크업 · 네일 · 피부 · 나의 숍",T("card.item","예: 앞머리 볼륨 3분 살리기",30))
 +sec("② 누구에게 말할까?","타깃은 ‘한 사람’으로",g3([["나이 · 학년","card.age","예: 고1"],["지금 상황","card.sit","예: 등교 10분 전",25],["가장 큰 고민","card.worry","예: 앞머리가 갈라짐",25]]))
 +sec("③ 후킹 카피 배틀","2분 동안 3개",HOOKS.map(([k,n],i)=>L(n)+T("card."+k,["예: 앞머리 망한 날, 3분이면 살아난다고?","예: 아침마다 갈라지는 앞머리, 나만 그래?","예: 드라이 없이 볼륨 살리는 3단계"][i],40)).join("")+L("⭐ 대표 카피 고르기","내 카드뉴스의 첫 장이 돼요")+C("card.pick",HOOKS))
 +sec("④ 카드뉴스 4장 스케치","장마다 글은 3줄 이내",[["1장 · 표지","후킹 카피 + 가장 큰 그림"],["2장 · 문제","타깃의 고민 “이런 적 있죠?”"],["3장 · 해결","방법 · 제품 · 순서"],["4장 · 행동","저장 · 예약 · 팔로우 가운데 하나"]].map(([t,ph],i)=>L(t)+A("card.p"+(i+1),ph,80)).join(""))
 +sec("⑤ 디자인 약속","색은 3가지 이내",g3([["주인공 색","card.col1","예: 코랄",10],["보조 색","card.col2","예: 아이보리",10],["강조 색","card.col3","예: 진분홍",10]],"s")+L("올리기 전 윤리 체크","모두 확인해요")+C("card.eth",["“100%”, “무조건” 같은 과장 표현이 없어요","“치료”, “완치”처럼 약으로 오해할 말이 없어요","비포 & 애프터를 보정으로 바꾸지 않았어요","얼굴은 허락받았고, 남의 사진은 출처를 적었어요"],4,"col")),
 `<button class="btn" data-act="post" data-k="card">대표 카피 피드에 올리기</button>`)},
plan(){return page("plan",sec("우리 광고 제작사","",L("제작사 이름")+T("plan.co","예: 레이저 필름",15)+L("모둠원 · 역할","별명으로 적어요")+T("plan.roles","예: 감독 ○○ / 배우 ○○ / 촬영 ○○ / 카피·소품 ○○",60))
 +sec("① 제품 분석","뇌가 좋아하게 소개하려면?",L("제품명")+T("plan.prod","예: 바삭칩 / 촉촉 틴트",20)+g3([["감각 포인트","plan.sense","예: 바삭한 소리",25],["특별한 점","plan.special","예: 손에 안 묻는다",25],["타깃","plan.target","예: 쉬는 시간의 고1",25]]))
 +sec("② 뇌 스위치 고르기","최대 2개",SWC("plan.sw",2))
 +sec("③ 15초 스토리보드","3 · 7 · 5",CUTS.map((c,i)=>`<div class="cut"><h4>CUT ${i+1} · ${c[0]} <small>${c[1]}</small></h4>${C(`plan.cuts.${i}.ang`,["클로즈업","손","얼굴","전체"],4)}<div class="pad" data-pad="${i}"><canvas width="270" height="480" aria-label="CUT ${i+1} 장면 그림판"></canvas><div class="pt"><button type="button" data-pen="#16161d" class="on" style="--c:#16161d" aria-label="검정 펜"></button><button type="button" data-pen="#ed4956" style="--c:#ed4956" aria-label="빨강 펜"></button><button type="button" data-pen="#2b5ce6" style="--c:#2b5ce6" aria-label="파랑 펜"></button><button type="button" data-pen="#ff9f1c" style="--c:#ff9f1c" aria-label="주황 펜"></button><button type="button" data-pen="er" aria-label="지우개">🧽</button><button type="button" data-undo aria-label="되돌리기">↶</button><button type="button" data-clr aria-label="모두 지우기">🗑</button></div></div><p class="tip">장면을 손가락으로 그려요 — 사람은 동그라미 얼굴 + 막대 몸이면 충분해요</p>${T(`plan.cuts.${i}.line`,"대사 · 내레이션",40)}${T(`plan.cuts.${i}.snd`,"소리 (효과음 · BGM)",30)}</div>`).join(""))
 +sec("촬영 전 체크","",C("plan.chk",["사실만 말했어요 (과장 · 허위 X)","친구 얼굴 촬영에 동의받았어요"],2,"col")),`<button class="btn" data-act="post" data-k="plan">기획서 피드에 올리기</button>`)},
judge(){return page("judge",`<p class="tip">광고를 보면서 켜진 스위치를 찾고, 장면을 콕 짚어 한 줄 평을 써요.</p>`+[1,2,3,4,5,6,7].map((n,i)=>sec(`${n}모둠${String(S.team)===String(n)?" <small>우리 모둠</small>":""}`,"",T(`judge.t.${i}.prod`,"제품",15)+SWC(`judge.t.${i}.sw`)+T(`judge.t.${i}.cm`,"한 줄 평 (예: 3초의 바삭 소리가 최고였어요)",40))).join("")
 +sec("오늘의 광고상","내가 뽑는다면",AWARDS.map(([a,d],i)=>L(a,d)+C(`judge.aw.${i}`,[1,2,3,4,5,6,7].map(n=>[String(n),n+"모둠"]),1,"abcd")).join(""))+sec("우리 모둠 광고 돌아보기","다시 만든다면 바꾸고 싶은 한 가지",A("judge.re","예: 첫 장면을 더 가까이에서 찍고 싶다",80)),
 `<button class="btn" data-act="sendm" data-k="judge">선생님께 보내기</button>`)},
feed(){const all=posts(merged()),list=all.filter(p=>FILTER==="all"||p.k===FILTER).sort(SORT==="new"?(a,b)=>b.at-a.at:(a,b)=>b.lk-a.lk||b.at-a.at);
 return `<header class="top"><b class="logo">피드</b><button class="ib" data-act="reload" aria-label="새로고침">↻</button></header>
 <div class="fbar">${[["all","전체"]].concat(Object.entries(KINDS).map(([k,v])=>[k,v[0]+" "+v[1]])).map(([k,n])=>`<button data-flt="${k}" class="${FILTER===k?"on":""}">${n}</button>`).join("")}<button data-act="sort" class="srt">${SORT==="new"?"최신순":"하트순"} ⇅</button></div>
 <div id="plist">${list.length?list.map(postHtml).join(""):`<div class="empty"><div>📭</div>아직 게시물이 없어요.<br>미션을 끝내고 첫 게시물을 올려 보세요!</div>`}</div>`},
me(){const mine=posts(merged()).filter(p=>rid(p.r)===rid(S)),hearts=mine.reduce((a,p)=>a+p.lk,0),[g,b]=str(S.ban).split("-");
 return `<header class="top"><b class="logo">프로필</b><button class="ib" data-act="gate" aria-label="정보 수정">✎</button></header>
 <div class="pf"><span class="av xl">${esc(S.av||"🙂")}</span><div class="stat"><div><b>${mine.length}</b>게시물</div><div><b>${hearts}</b>받은 하트</div><div><b>${S.quiz?+S.quiz.score||0:"-"}</b>퀴즈 점수</div></div></div>
 <div class="pn"><b>${esc(S.nick||"")}</b><small>${esc(g)}학년 ${esc(b)}반 ${esc(S.no)}번 · ${esc(S.team)}모둠</small></div><button class="btn ghost" data-act="gate">정보 수정</button>
 ${S.type?typeCard(S):`<a class="btn" href="#m-test">🧠 내 소비 스위치 알아보기</a>`}
 <h3 class="sh">미션 진행</h3><div class="ml">${M.map(m=>`<a href="#m-${m.k}"><span>${m.e} ${m.t}</span><i class="${done(S,m.k)?"d":""}">${done(S,m.k)?"완료 ✓":"하러 가기 ›"}</i></a>`).join("")}</div>
 <h3 class="sh">내 게시물</h3>${mine.length?mine.map(p=>`<div class="mine"><small>${KINDS[p.k][0]} ${KINDS[p.k][1]} · ♥ ${p.lk} · 💬 ${p.cm.length}</small>${visual(p)}</div>`).join(""):`<p class="tip c">아직 올린 게시물이 없어요.</p>`}`}};

// ---------- 피드
const merged=()=>S.ban&&S.no?ROWS.filter(r=>rid(r)!==rid(S)).concat([S]):ROWS;
function postHtml(p){const r=p.r,on=obj(S.lk)[p.id],open=OPEN.has(p.id),cm=open?p.cm:p.cm.slice(-2),me=rid(S);
 return `<article class="post" data-id="${esc(p.id)}"><div class="ph"><span class="av">${esc(r.av||"🙂")}</span><div><b>${esc(r.nick||"익명")}</b><small>${esc(r.team)}모둠 · ${KINDS[p.k][0]} ${KINDS[p.k][1]}</small></div><time>${ago(p.at)}</time></div>
 <div class="pv">${visual(p)}<i class="pop">♥</i></div>
 <div class="pa"><button class="hb ${on?"on":""}" data-act="like" aria-label="하트">${on?"♥":"♡"}</button><button class="cb" data-act="cmt" aria-label="댓글 달기">💬</button><span>하트 <b>${p.lk}</b>개${p.cm.length?` · 댓글 ${p.cm.length}개`:""}</span></div>
 ${p.cm.length>2&&!open?`<button class="more" data-act="cmt">댓글 ${p.cm.length}개 모두 보기</button>`:""}
 <div class="cms">${cm.map(c=>`<p><b>${esc(c.av)} ${esc(c.nick)}</b> ${esc(c.m)}${c.who===me?` <button class="del" data-act="delc" data-at="${c.at}" aria-label="내 댓글 지우기">✕</button>`:""}</p>`).join("")}</div>
 ${open?`<div class="cmi"><div class="pr">${PRAISE.map(x=>`<button data-act="praise">${x}</button>`).join("")}</div><div class="ci"><input maxlength="40" placeholder="칭찬 댓글 달기 (40자)" aria-label="댓글"><button data-act="addc">게시</button></div></div>`:""}</article>`}
const redraw=id=>{const el=[...document.querySelectorAll(".post")].find(x=>x.dataset.id===id),p=posts(merged()).find(x=>x.id===id);if(el&&p)el.outerHTML=postHtml(p)};
function like(id,onlyOn){S.lk=obj(S.lk);if(S.lk[id]&&onlyOn)return;if(S.lk[id])delete S.lk[id];else S.lk[id]=1;save();sendSoon()}
function addc(id,m){m=m.trim().slice(0,40);if(!m)return;if(BAD.test(m))return toast("고운 말로 다시 써 주세요 🙏");
 if(Date.now()-lastC<3000)return toast("조금만 천천히 써 주세요");if(arr(S.cm).some(c=>c.p===id&&c.m===m))return toast("같은 댓글을 이미 달았어요");
 lastC=Date.now();S.cm=arr(S.cm).concat({p:id,m,at:lastC}).slice(-30);save();sendSoon();OPEN.add(id);redraw(id)}
async function reload(quiet){if(DEMO)return quiet||toast("예시 화면이에요");try{ROWS=await fetchRows(CODE)}catch(e){return quiet||toast("⚠️ 불러오지 못했어요. 인터넷을 확인해 주세요")}
 const a=document.activeElement;if(cur()==="feed"&&!(a&&a.tagName==="INPUT"&&a.value))show();else if(cur()==="me")show();quiet||toast("새로 불러왔어요")}

// ---------- 퀴즈 게임
function qShow(){const z=QZ,q=QUIZ[z.ord[z.i]];$("main").innerHTML=page("quiz",`<div class="qhud"><span>${z.i+1} / ${QUIZ.length}</span><span>🔥 ${z.combo} 콤보</span><b>${z.score}점</b></div><div class="tbar"><i id="tb"></i></div>
 <div class="qcard"><small>이 광고가 켠 스위치는?</small><h2>${q[0]}</h2></div><div class="qopts">${SW.map(s=>`<button data-qa="${s.k}" style="--c:${s.c}">${s.e}<b>${s.n}</b></button>`).join("")}</div><p class="qx" id="qx"></p>`);
 z.left=100;clearInterval(timer);timer=setInterval(()=>{z.left--;const b=$("tb");if(b)b.style.width=z.left+"%";if(z.left<=0)qAns(null)},100)}  // 한 문제 10초
function qAns(k){const z=QZ,q=QUIZ[z.ord[z.i]];if(z.lock)return;z.lock=1;clearInterval(timer);const ok=k===q[1];
 if(ok){z.combo++;z.ok++;z.best=Math.max(z.best,z.combo);z.score+=100+Math.round(z.left/2)+(z.combo-1)*20}else z.combo=0;
 document.querySelectorAll("[data-qa]").forEach(b=>{b.disabled=true;b.classList.add(b.dataset.qa===q[1]?"ok":b.dataset.qa===k?"no":"dim")});
 $("qx").innerHTML=(ok?"⭕ 정답! ":k?"❌ 아쉬워요! ":"⏰ 시간 초과! ")+`<b>${SWK[q[1]].n}</b> — ${q[2]}`;
 timer=setTimeout(()=>{z.lock=0;z.i++;z.i<QUIZ.length?qShow():qEnd()},1700)}
function qEnd(){const z=QZ,old=S.quiz,rec=!old||z.score>(+old.score||0);if(rec){S.quiz={score:z.score,ok:z.ok,combo:z.best};save();DEMO||post(row())}QZ=null;
 $("main").innerHTML=page("quiz",`<div class="qstart"><div class="big">${z.ok>=8?"🏆":z.ok>=5?"👍":"🙂"}</div><h2>${z.score}점</h2><p>${QUIZ.length}문제 중 <b>${z.ok}</b>개 정답 · 최고 <b>${z.best}</b>콤보${rec?"<br>🎉 내 최고 기록이에요! 선생님 화면 랭킹에 올라가요.":""}</p><button class="btn" data-act="qgo">다시 도전</button><a class="btn ghost" href="#home">홈으로</a></div>`)}

// ---------- 스토리보드 그림판: 그림은 이 기기에만 저장하고(K+"_pad"+컷), 기획서를 올릴 때 4컷을 한 장(가로 띠)으로 합쳐 시트의 그림 열로 보낸다
const PK=i=>K+"_pad"+i;let IMG="";
function pads(){document.querySelectorAll("[data-pad]").forEach(w=>{const i=+w.dataset.pad,cv=w.querySelector("canvas"),x=cv.getContext("2d"),U=[];let pen="#16161d",dn=false,lx=0,ly=0;
 const blank=()=>{x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height)};blank();
 const load=u=>{if(!u)return;const im=new Image();im.onload=()=>{blank();x.drawImage(im,0,0,cv.width,cv.height)};im.src=u};load(ls.get(PK(i)));
 const keep=()=>{ls.set(PK(i),cv.toDataURL("image/png"));if(obj(S.plan).at)stripSoon()};
 const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);U.push(cv.toDataURL("image/png"));if(U.length>15)U.shift();dn=true;[lx,ly]=pt(e);x.beginPath();x.arc(lx,ly,(pen==="er"?14:4)/2,0,7);x.fillStyle=pen==="er"?"#fff":pen;x.fill()};
 cv.onpointermove=e=>{if(!dn)return;const[nx,ny]=pt(e);x.strokeStyle=pen==="er"?"#fff":pen;x.lineWidth=pen==="er"?14:4;x.lineCap=x.lineJoin="round";x.beginPath();x.moveTo(lx,ly);x.lineTo(nx,ny);x.stroke();lx=nx;ly=ny};
 cv.onpointerup=cv.onpointercancel=()=>{if(dn){dn=false;keep()}};
 w.querySelector(".pt").onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.pen){pen=b.dataset.pen;w.querySelectorAll("[data-pen]").forEach(z=>z.classList.toggle("on",z===b))}
  else if("undo"in b.dataset){const u=U.pop();if(u){load(u);setTimeout(keep,50)}}
  else if("clr"in b.dataset&&confirm(`CUT ${i+1} 그림을 모두 지울까요?`)){U.push(cv.toDataURL("image/png"));blank();keep()}}})}
// 4컷을 가로 띠 한 장으로 — 시트 칸 하나에 들어가게 45,000자 아래로 줄인다
function strip(){const us=[0,1,2,3].map(i=>ls.get(PK(i)));if(!us.some(Boolean))return Promise.resolve("");
 return Promise.all(us.map(u=>new Promise(ok=>{if(!u)return ok(null);const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=u}))).then(ims=>{
  for(const sc of [1,.8,.65,.5]){const w=Math.round(180*sc),h=Math.round(320*sc),g=6,c=document.createElement("canvas");c.width=4*w+5*g;c.height=h+2*g;const x=c.getContext("2d");x.fillStyle="#eef0f5";x.fillRect(0,0,c.width,c.height);
   ims.forEach((im,i)=>{const X=g+i*(w+g);x.fillStyle="#fff";x.fillRect(X,g,w,h);if(im)x.drawImage(im,X,g,w,h);x.fillStyle="#ee2a7b";x.font=`bold ${Math.round(15*sc)}px sans-serif`;x.fillText("CUT "+(i+1),X+6,g+Math.round(18*sc))});
   for(const q of [.75,.6,.45]){const u=c.toDataURL("image/jpeg",q);if(u.length<45000)return u}}
  return ""})}
let stT=0;const stripSoon=()=>{clearTimeout(stT);stT=setTimeout(()=>strip().then(u=>{Object.defineProperty(S,"_img",{value:u,enumerable:false,writable:true,configurable:true})}),400)};

// ---------- 화면 이동
const cur=()=>{const h=location.hash.slice(1);return h==="feed"||h==="me"?h:h.startsWith("m-")&&M.some(m=>m.k===h.slice(2))?h.slice(2):"home"};
function show(){const v=cur(),tab=v==="home"||v==="feed"||v==="me";document.body.classList.toggle("inm",!tab);$("main").innerHTML=V[v]();if(v==="plan")pads();
 document.querySelectorAll("#tab a").forEach(a=>a.classList.toggle("on",a.dataset.t===v))}
function route(){clearInterval(timer);clearTimeout(timer);clearInterval(poll);QZ=null;show();window.scrollTo(0,0);
 const v=cur();if((v==="feed"||v==="me")&&!DEMO){reload(true);if(v==="feed")poll=setInterval(()=>document.hidden||reload(true),15000)}}
function gate(){const[g,b]=str(S.ban).split("-"),G=$("gate");let av=S.av||AVS[Math.floor(Math.random()*AVS.length)];
 G.innerHTML=`<div class="gbox"><b class="logo big">Neurogram</b><p>뉴로 마케팅 디렉터 · 수업 ${esc(CODE)}</p>
 <div class="g4"><label>학년<select id="g_g">${[1,2,3].map(x=>`<option${String(g)===String(x)?" selected":""}>${x}</option>`).join("")}</select></label><label>반<input id="g_b" inputmode="numeric" maxlength="2" value="${esc(b||"")}"></label>
 <label>번호<input id="g_n" inputmode="numeric" maxlength="2" value="${esc(S.no||"")}"></label><label>모둠<select id="g_t">${[1,2,3,4,5,6,7,8].map(x=>`<option${String(S.team)===String(x)?" selected":""}>${x}</option>`).join("")}</select></label></div>
 <label>별명 <small>실명 말고, 8자 이내</small><input id="g_k" maxlength="8" placeholder="예: 틴트요정" value="${esc(S.nick||"")}"></label>
 <label>프로필 그림</label><div class="avs">${AVS.map(a=>`<button type="button" data-av="${a}" class="${a===av?"on":""}">${a}</button>`).join("")}</div>
 <button class="btn" id="g_ok">${S.ban?"저장":"시작하기"}</button><small class="fine">반 · 번호는 선생님 확인용이에요. 친구들에게는 별명과 모둠만 보여요.</small></div>`;
 G.classList.add("on");
 G.onclick=e=>{const a=e.target.closest("[data-av]");if(a){av=a.dataset.av;G.querySelectorAll("[data-av]").forEach(x=>x.classList.toggle("on",x===a))}};
 $("g_ok").onclick=()=>{const bn=parseInt($("g_b").value),n=parseInt($("g_n").value),nk=$("g_k").value.trim();
  if(!(bn>0)||!(n>0))return toast("반과 번호를 숫자로 적어 주세요");if(!nk)return toast("별명을 적어 주세요");if(BAD.test(nk))return toast("별명을 다시 지어 주세요 🙏");
  S.app="neuro";S.ban=$("g_g").value+"-"+bn;S.no=n;S.team=$("g_t").value;S.nick=nk;S.av=av;save();const old=CODE;cc();if(CODE!==old)ROWS=[];G.classList.remove("on");show();if(!DEMO){post(row());reload(true)}}}

// ---------- 누르기·입력
document.addEventListener("input",e=>{const f=e.target.dataset.f;if(f)set(f,e.target.value)});
let lastTap=[0,""];
document.addEventListener("click",async e=>{const t=e.target;
 const chip=t.closest(".chips[data-c] button");
 if(chip){const box=chip.parentNode,p=box.dataset.c,mx=+box.dataset.max,v=chip.dataset.v;
  if(mx===1){set(p,get(p)===v?"":v);[...box.children].forEach(x=>x.classList.toggle("on",x===chip&&get(p)===v))}
  else{let a=arr(get(p));if(a.includes(v))a=a.filter(x=>x!==v);else{if(a.length>=mx)return toast(`최대 ${mx}개까지 고를 수 있어요`);a=a.concat(v)}set(p,a);chip.classList.toggle("on",a.includes(v))}return}
 const ans=t.closest("[data-ans]");
 if(ans){S.test=arr(S.test).concat(+ans.dataset.ans);if(S.test.length===TEST.length){Object.assign(S,typeOf(S.test));save();show();window.scrollTo(0,0);send("🎉 결과를 저장했어요")}else{save();show()}return}
 const qa=t.closest("[data-qa]");if(qa&&QZ)return qAns(qa.dataset.qa);
 const flt=t.closest("[data-flt]");if(flt){FILTER=flt.dataset.flt;return show()}
 const pv=t.closest(".pv");
 if(pv){const id=pv.closest(".post").dataset.id,now=Date.now();if(now-lastTap[0]<320&&lastTap[1]===id){like(id,true);pv.querySelector(".pop").classList.add("go");setTimeout(()=>redraw(id),650);lastTap=[0,""]}else lastTap=[now,id];return}
 const b=t.closest("[data-act]");if(!b)return;const act=b.dataset.act,k=b.dataset.k,art=b.closest(".post"),id=art&&art.dataset.id;
 if(act==="like"){like(id);return redraw(id)}
 if(act==="cmt"){OPEN.has(id)?OPEN.delete(id):OPEN.add(id);redraw(id);const i=[...document.querySelectorAll(".post")].find(x=>x.dataset.id===id);i&&i.querySelector(".ci input")&&i.querySelector(".ci input").focus();return}
 if(act==="praise")return addc(id,b.textContent);
 if(act==="addc")return addc(id,art.querySelector(".ci input").value);
 if(act==="delc"){S.cm=arr(S.cm).filter(c=>!(c.p===id&&String(c.at)===b.dataset.at));save();sendSoon();return redraw(id)}
 if(act==="sort"){SORT=SORT==="new"?"hot":"new";return show()}
 if(act==="reload"){b.classList.add("spin");await reload();return}
 if(act==="gate")return gate();
 if(act==="retest"){S.test=[];save();return show()}
 if(act==="draw"){let n;do n=Math.floor(Math.random()*PRODS.length);while(String(n)===String(obj(S.battle).prod));set("battle.prod",n);return show()}
 if(act==="qgo"){QZ={i:0,score:0,combo:0,best:0,ok:0,lock:0,ord:QUIZ.map((_,i)=>i).sort(()=>Math.random()-.5)};return qShow()}
 if(act==="sendm"){S[k+"_at"]=S[k+"_at"]||Date.now();save();b.disabled=true;const ok=await send("✅ 선생님께 보냈어요");b.disabled=false;if(ok&&!("stay"in b.dataset))location.hash="#home";return}
 if(act==="post"){const x=obj(S[k]);
  if(k==="hunt"&&!arr(S.hunt).some(h=>arr(obj(h).sw).length))return toast("광고 한 편 이상, 켜진 스위치를 골라 주세요");
  if(k==="battle"&&(x.prod==null||x.prod===""||!str(x.copy).trim()))return toast("제품을 뽑고 카피를 써 주세요");
  if(k==="card"&&(!str(x.item).trim()||!hookOf(x).trim()))return toast("아이템과 후킹 카피를 하나 이상 써 주세요");
  if(k==="plan"&&(!str(x.prod).trim()||!str(obj(arr(x.cuts)[0]).line).trim()))return toast("제품명과 CUT 1 대사를 써 주세요");
  if(BAD.test(JSON.stringify(k==="hunt"?S.hunt:x)))return toast("고운 말로 다시 써 주세요 🙏");
  if(k==="hunt")S.hunt_at=S.hunt_at||Date.now();else set(k+".at",x.at||Date.now());save();b.disabled=true;if(k==="plan"){IMG=await strip();Object.defineProperty(S,"_img",{value:IMG,enumerable:false,writable:true,configurable:true})}const ok=await send("🎉 피드에 올렸어요");IMG="";b.disabled=false;if(ok){FILTER=k;location.hash="#feed"}return}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.closest(".ci")){const art=e.target.closest(".post");addc(art.dataset.id,e.target.value)}});

document.body.innerHTML=`<div id="app"><main id="main"></main><nav id="tab">${[["home","홈","M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"],["feed","피드","M12 21s-8-5.2-8-11.2A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8 3.2C20 15.8 12 21 12 21z"],["me","프로필","M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-8 9a8 8 0 0 1 16 0z"]].map(([k,n,d])=>`<a href="#${k}" data-t="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><small>${n}</small></a>`).join("")}</nav></div><div id="toast" role="status"></div><div id="gate"></div>`;
window.addEventListener("hashchange",route);route();if(Q.has("gate")||(!DEMO&&(!S.ban||!S.no||!S.nick)))gate();
})();
