// BRAIN LAB 학생 화면 — 홈 / 미션 8개 / 피드 / 내 카드. 입력은 폰에 바로 저장하고, 미션을 마칠 때 시트로 보낸다.
// ?c=수업코드(반 코드 포함) · ?demo(예시 자료, 저장 안 함 — 교안 캡처용 ?demo#warm 처럼 바로 연다)
(()=>{
const {FORM,esc,arr,obj,str,nn,M,PER,done,HARD,OX,TY,BAL,styleOf,WORDS,recall,KEY,rescued,cardsOf,quiz,WHEN,DO,MIN,DAY,FOE,LOAD,ST,line,BAD,rid,fetchRows,post,stamps}=B;
const Q=new URLSearchParams(location.search),DEMO=Q.has("demo"),$=id=>document.getElementById(id);
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
if(Q.get("c"))ls.set("brain_code",Q.get("c").trim().replace(/[^0-9A-Za-z가-힣_-]/g,"").slice(0,20));
const CODE=DEMO?"DEMO":ls.get("brain_code")||WS.code,K="brain_"+CODE;
let S={};if(DEMO)S=JSON.parse(JSON.stringify(DEMO_ROWS[0]));else try{S=obj(JSON.parse(ls.get(K)||"{}"))}catch(e){}
let ROWS=DEMO?DEMO_ROWS.slice(1):[],T=null,G=null;   // T=돌고 있는 타이머, G=진행 중인 게임
const save=()=>DEMO||ls.set(K,JSON.stringify(S)),app=$("app");
let tt;const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2400)};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const stop=()=>{clearInterval(T);clearTimeout(T);T=null};
// 폭죽: 미션을 끝냈을 때만
const pop=()=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const c=["#C6FF4A","#7C5CFF","#FF5FA2","#59D0FF","#FFB03A"];for(let i=0;i<26;i++){const s=document.createElement("i");s.className="cf";s.style.cssText=`left:${Math.random()*100}%;background:${c[i%5]};animation-delay:${Math.random()*.25}s;transform:rotate(${Math.random()*360}deg)`;document.body.append(s);setTimeout(()=>s.remove(),1900)}};

// ---------- 저장·전송
const row=()=>({"수업코드":CODE,"키":[CODE,S.ban,S.no].join("|"),"반":S.ban,"번호":S.no,"별명":S.nick||"","공부습관":S.style?TY[S.style.type].n:"","예측":S.meta?S.meta.p:"","실제":S.meta?S.meta.got:"","루틴":done(S,"rout")?line(S.rout):"",_json:JSON.stringify({...S,app:"brain"})});
async function send(){if(DEMO)return true;const ok=await post(row());if(!ok)toast("인터넷이 느려요. 답은 폰에 남아 있어요 — 홈에서 다시 보낼 수 있어요");S.unsent=!ok;save();return !!ok}
const sendSoon=(()=>{let t;return()=>{clearTimeout(t);t=setTimeout(send,1500)}})();
const finish=(k,v)=>{S[k]={...obj(S[k]),...v,at:Date.now()};save();send();pop();buzz(40)};
const load=async()=>{if(DEMO)return;try{ROWS=(await fetchRows(CODE)).filter(r=>rid(r)!==rid(S))}catch(e){}};
const go=h=>{stop();G=null;if(location.hash==="#"+h)render();else location.hash=h};

// ---------- 공통 조각
const hae=(k,t)=>`<div class="hae"><img src="img/${k}.png" alt="" onerror="this.remove()"><p>${t}</p></div>`;
const bar=(n,t)=>`<div class="seg" aria-hidden="true">${Array.from({length:t},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</div>`;
const page=(k,body,o={})=>{const m=M.find(x=>x.k===k);return `<section class="pg" style="--g:linear-gradient(150deg,${m.g})"><header><button class="x" data-go="home" aria-label="홈으로">✕</button><b>${m.e} ${m.t}</b>${o.r?`<span>${o.r}</span>`:""}</header>${o.bar||""}<div class="in">${body}</div></section>`};
const cta=(t,a,o="")=>`<button class="cta" data-a="${a}" ${o}>${t}</button>`;
const count=(sec,on,end)=>{stop();let n=sec;on(n);T=setInterval(()=>{n--;on(n);if(n<=0){stop();end()}},1000)};

const NA=["졸린","배고픈","느긋한","번쩍이는","말랑한","용감한","수상한","반짝이는","엉뚱한","날쌘"],NB=["해마","고양이","다람쥐","펭귄","수달","토끼","햄스터","여우","감자","젤리"];
const nick=()=>NA[Math.floor(Math.random()*NA.length)]+" "+NB[Math.floor(Math.random()*NB.length)];

const V={};
// ---------- 입장
V.gate=()=>{const n=S.nick||(S.nick=nick());return `<section class="gate"><div class="glow"></div><small>공부했는데 왜 다 까먹지?</small><h1>BRAIN<br>LAB</h1><p>오늘, 내 뇌를 해킹한다</p>
 <img class="m" src="img/h_idle.png" alt="" onerror="this.remove()"><div class="sheet"><label>별명 <em>친구들에게는 이것만 보여요</em></label><div class="nk"><input id="f_n" maxlength="10" value="${esc(n)}" aria-label="별명"><button data-a="nick" aria-label="다른 별명 뽑기">🎲</button></div>
 <div class="g3"><div><label for="f_g">학년</label><select id="f_g">${[1,2,3].map(g=>`<option ${str(S.ban).startsWith(g+"-")?"selected":""}>${g}</option>`).join("")}</select></div><div><label for="f_b">반</label><input id="f_b" inputmode="numeric" maxlength="2" value="${esc(str(S.ban).split("-")[1]||"")}" placeholder="예: 2"></div><div><label for="f_no">번호</label><input id="f_no" inputmode="numeric" maxlength="2" value="${esc(S.no||"")}" placeholder="예: 14"></div></div>
 ${cta("실험실 입장","enter")}</div></section>`};
// ---------- 홈
V.home=()=>{const n=M.filter(m=>done(S,m.k)).length,pc=Math.round(n/M.length*100),nx=M.find(m=>!done(S,m.k));
 const say=n===0?"왔네? 그럼 시작하지. 첫 카드부터 눌러.":n<4?"오, 생각보다 하네. 다음.":n<8?"솔직히 좀 놀랐어. 조금만 더.":"인정. 이제 네 뇌는 네가 다룬다.";
 return `<section class="home"><header><b class="lg">BRAIN LAB</b><span>${esc(S.nick)} · ${esc(S.ban)}</span></header>
 <div class="hero"><div class="ring" style="--p:${pc}"><b>${pc}<i>%</i></b><small>뇌 해킹률</small></div>${hae(n===8?"h_ok":"h_idle",say)}</div>
 ${S.unsent?`<button class="warn" data-a="resend">📡 아직 못 보낸 답이 있어요 — 눌러서 다시 보내기</button>`:""}
 ${[1,2,3,4].map(p=>`<h2>${PER[p]}</h2><div class="cards">${M.filter(m=>m.p===p).map(m=>`<button class="mc ${done(S,m.k)?"dn":""} ${m===nx?"nx":""}" data-go="${m.k}" style="--g:linear-gradient(150deg,${m.g})"><em>${m.e}</em><b>${m.t}</b><small>${m.s}</small>${done(S,m.k)?"<u>완료</u>":""}</button>`).join("")}${p===4?`<button class="mc ${n>=5?"":"lk"}" data-go="wrap" style="--g:linear-gradient(150deg,#C6FF4A,#59D0FF)"><em>📇</em><b>나의 뇌 사용 설명서</b><small>${n>=5?"결과 카드 · 복습 알림 · 2주 도장판":"미션 5개를 마치면 열려요"}</small></button>`:""}</div>`).join("")}
 <p class="ft">바로교육연구소 · 자기주도학습 진로 수업</p></section>`};

// ---------- 1. 뇌 상식: 카드를 밀거나 O·X 버튼
V.warm=()=>{const w=obj(S.warm);
 if(done(S,"warm")&&!G){const ok=arr(w.ox).filter(Boolean).length;return page("warm",`<div class="big">${ok}<i>/5</i></div><h2>${ok===5?"뇌과학자세요?":ok>=3?"꽤 아는데?":"오히려 좋아. 오늘 얻어 갈 게 많다는 뜻"}</h2><ul class="rv">${OX.map((q,i)=>`<li class="${arr(w.ox)[i]?"ok":"no"}"><b>${q[1]}</b><span>${q[0]}<small>${q[2]}</small></span></li>`).join("")}</ul>${cta("홈으로","home")}`)}
 if(!G)G={i:-1,ox:[],cb:0};
 if(G.i<0)return page("warm",`<h2 class="q">요즘 공부하면서<br>제일 답답한 순간은?</h2><div class="opt">${HARD.map((h,i)=>`<button data-a="hard" data-v="${i}">${h}</button>`).join("")}</div>`,{bar:bar(1,6)});
 const q=OX[G.i];return page("warm",`<div class="deck"><div class="sw ${G.r!=null?(G.r?"ok":"no"):""}" id="sw"><small>FACT CHECK ${G.i+1}</small><p>${q[0]}</p>${G.r!=null?`<div class="ans"><b>${G.r?"정답!":"땡!"} 답은 ${q[1]}</b><span>${q[2]}</span></div>`:`<div class="hint">← X &nbsp;&nbsp; 밀어서 답하기 &nbsp;&nbsp; O →</div>`}</div></div>
 ${G.r!=null?cta(G.i<4?"다음 카드":"결과 보기","oxn"):`<div class="oxb"><button data-a="ox" data-v="X" aria-label="아니다">✕</button><button data-a="ox" data-v="O" aria-label="그렇다">◯</button></div>`}`,{bar:bar(G.i+2,6),r:G.cb>1?`${G.cb}콤보 🔥`:""})};

// ---------- 2. 숫자 해킹: 그냥 외우기 → 묶어서 외우기
const chunk=s=>{const o=[];for(let i=0;i<s.length;){const n=s.length-i===4?4:Math.min(3,s.length-i);o.push(s.slice(i,i+n));i+=n}return o};
const digits=n=>{let s="";while(s.length<n){const d=String(Math.floor(Math.random()*10));if(d!==s.slice(-1))s+=d}return s};
V.num=()=>{const d=obj(S.num);
 if(done(S,"num")&&!G)return page("num",`<div class="vs"><div><small>그냥 외우기</small><b>${d.a}<i>자리</i></b></div><span>→</span><div class="hot"><small>묶어서 외우기</small><b>${d.b}<i>자리</i></b></div></div><h2>${d.b>d.a?`묶었을 뿐인데 +${d.b-d.a}자리!`:d.b===d.a?"이미 머릿속에서 묶고 있었을지도?":"오늘은 컨디션 탓! 한 번 더 해 볼까?"}</h2><p class="tx">뇌가 한 번에 붙잡는 건 4개 안팎. 전화번호를 '010-1234-5678'로 끊어 읽는 이유예요.</p>${cta("다시 도전","numgo")}<button class="gh" data-go="home">홈으로</button>`);
 if(!G)return page("num",`${hae("h_tip","숫자가 잠깐 나왔다 사라져. 그대로 눌러. 틀리면 끝.")}<ol class="how"><li><b>1라운드</b> 그냥 외우기</li><li><b>2라운드</b> 세 자리씩 묶어서 외우기</li></ol><p class="tx">맞힐 때마다 한 자리씩 늘어나요.</p>${cta("시작","numgo")}`);
 if(G.st==="show")return page("num",`<p class="lv">${G.rd===1?"1라운드 · 그냥 외우기":"2라운드 · 묶어서 외우기"} — ${G.s.length}자리</p><div class="dg ${G.rd===2?"ch":""}">${(G.rd===2?chunk(G.s):[...G.s]).map(x=>`<b>${x}</b>`).join("")}</div><div class="tb"><i style="animation-duration:${G.ms}ms"></i></div>`);
 if(G.st==="mid")return page("num",`<div class="big">${G.a}<i>자리</i></div><h2>그냥 외우면 여기까지</h2><p class="tx">이번에는 숫자가 세 자리씩 묶여서 나와요. 소리 내듯 끊어 읽어요.</p>${cta("2라운드 시작","num2")}`);
 return page("num",`<p class="lv">방금 본 숫자 ${G.s.length}자리</p><div class="in6">${[...G.s].map((_,i)=>`<i class="${i<G.v.length?"on":""}">${G.v[i]||""}</i>`).join("")}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,"⌫",0].map(x=>`<button data-a="key" data-v="${x}" ${x==="⌫"?'aria-label="지우기"':""}>${x}</button>`).join("")}</div>`)};
const numShow=()=>{G.s=digits(G.n);G.v="";G.st="show";G.ms=1400+G.n*420;render();T=setTimeout(()=>{G.st="in";render()},G.ms)};
const numKey=v=>{if(G.st!=="in")return;if(v==="⌫")G.v=G.v.slice(0,-1);else G.v+=v;if(G.v.length<G.s.length)return render();
 const ok=G.v===G.s;buzz(ok?20:120);if(ok)G.best=G.n;if(ok&&G.n<14){G.n++;toast("정답! 한 자리 추가");return numShow()}
 const best=G.best||G.n-1;if(G.rd===1){G.a=best;G.st="mid";toast("여기까지!");return render()}
 finish("num",{a:G.a,b:best});G=null;render()};

// ---------- 3. 밸런스 게임
V.style=()=>{const s=obj(S.style);
 if(done(S,"style")&&!G){const t=TY[s.type],r=styleOf(s.a);return page("style",`<div class="ty" style="--c:${t.c}"><em>${t.e}</em><small>지금 나의 공부 습관</small><h2>${t.n}</h2><p>${t.d}</p></div><dl class="tyd"><dt>🪤 자주 빠지는 함정</dt><dd>${t.trap}</dd><dt>💊 하나만 더하면</dt><dd>${t.rx}</dd></dl><div class="hb">${Object.keys(TY).map(k=>`<span>${TY[k].n}</span><div><i style="width:${r.s[k]*25}%;background:${TY[k].c}"></i></div>`).join("")}</div><p class="tx">타고난 유형이 아니라 '요즘 습관'이에요. 습관은 바꿀 수 있어요.</p>${cta("다시 고르기","stre")}<button class="gh" data-go="home">홈으로</button>`)}
 if(!G)G={a:[]};const i=G.a.length,q=BAL[i];return page("style",`<h2 class="q">${q[0]}</h2><div class="bal"><button data-a="bal" data-v="0">${q[1]}</button><span>VS</span><button data-a="bal" data-v="1">${q[3]}</button></div>`,{bar:bar(i+1,8),r:`${i+1}/8`})};

// ---------- 4. 예측 적중 실험
V.meta=()=>{const m=obj(S.meta);
 if(done(S,"meta")&&!G){const d=Math.abs(m.p-m.got);return page("meta",`<div class="vs"><div><small>내 예측</small><b>${m.p}<i>개</i></b></div><span>→</span><div class="hot"><small>실제 기억</small><b>${m.got}<i>개</i></b></div></div><h2>${d===0?"소름. 예측 적중!":d===1?"오차 1개. 메타인지 꽤 정확해요":`오차 ${d}개 — ${m.p>m.got?"'안다'는 느낌에 속았어요":"나를 너무 낮게 봤어요"}`}</h2><div class="wd">${WORDS.map(w=>`<span class="${arr(m.w).includes(w)?"on":""}">${w}</span>`).join("")}</div><p class="tx">많이 외운 사람이 아니라, 예측이 정확한 사람이 이 실험의 승자!</p>${cta("홈으로","home")}`)}
 if(m.p==null||G&&G.re){const v=G&&G.v!=null?G.v:5;return page("meta",`<h2 class="q">낱말 10개를 30초 동안 봐요.<br>몇 개나 기억할 것 같아요?</h2><div class="big" id="pv">${v}<i>개</i></div><input type="range" id="pr" min="0" max="10" value="${v}" aria-label="예측 개수"><p class="tx">솔직하게! 이 예측이 오늘의 핵심이에요.</p>${cta("이걸로 예측 확정","pred")}`,{bar:bar(1,2)})}
 return page("meta",`<p class="lv">내 예측 ${m.p}개 — 이제 바꿀 수 없어요</p><h2 class="q">교실 화면이 끝나면<br>기억나는 낱말을 다 적어요</h2><textarea id="mw" rows="5" placeholder="낱말 사이는 띄어 써요&#10;예: 낱말 낱말 낱말">${esc(obj(G).t||"")}</textarea>${cta("채점하기","chk")}`,{bar:bar(2,2)})};

// ---------- 5. 브레인 덤프 2분
V.dump=()=>{const d=obj(S.dump);
 if(done(S,"dump")&&!G){const h=rescued(d.w),n=h.filter(Boolean).length;return page("dump",`<div class="big">${n}<i>/12</i></div><h2>${n>=9?"이 정도면 복습 끝":n>=5?"절반쯤 건져 올렸어요":"괜찮아요. 비어 있는 칸이 오늘 복습할 곳!"}</h2><div class="kw">${KEY.map((k,i)=>`<div class="${h[i]?"on":""}"><b>${h[i]?k[0]:"?"}</b><small>${k[2]}</small></div>`).join("")}</div><p class="tx">? 칸을 보고 짝과 맞혀 봐요. 여기만 다시 보면 돼요.</p>${cta("홈으로","home")}`)}
 if(!G)return page("dump",`${hae("h_run","지금부터 아무것도 보지 마. 1~2교시에 배운 걸 2분 안에 전부 꺼내.")}<p class="tx">낱말 하나씩 적고 <b>꺼내기</b>를 눌러요. 순서도, 맞춤법도 상관없어요.</p>${cta("2분 시작","dgo")}`);
 return page("dump",`<div class="clock" id="ck">${G.n}</div><div class="dw">${G.w.map(w=>`<span>${esc(w)}</span>`).join("")||"<em>떠오르는 것 아무거나!</em>"}</div><form class="df" data-f="dw"><input id="dw" maxlength="16" autocomplete="off" enterkeyhint="send" placeholder="예: 숫자 게임" aria-label="떠오른 낱말"><button>꺼내기</button></form><button class="gh" data-a="dend">여기까지 하고 채점</button>`)};

// ---------- 6. 카드 배틀
V.card=()=>{const c=obj(S.card),my=arr(c.my);
 if(G&&G.q){const q=G.q[G.i];return page("card",`<p class="lv">${q.by?`@${esc(q.by)} 님이 낸 문제`:"BRAIN LAB 문제"}</p><h2 class="q">${esc(q.q)}</h2><div class="opt ab">${q.o.map((o,i)=>`<button data-a="ans" data-v="${i}" class="${G.r==null?"":o===q.a?"ok":i===G.r?"no":"dm"}">${esc(o)}</button>`).join("")}</div>${G.r!=null?cta(G.i<G.q.length-1?"다음 문제":"결과 보기","cn"):""}`,{bar:bar(G.i+1,G.q.length),r:G.cb>1?`${G.cb}콤보 🔥`:`${G.ok}점`})}
 if(G&&G.make||my.length<1)return page("card",`<h2 class="q">친구들을 시험할<br>문제 2개를 만들어요</h2><p class="tx">정답은 한두 낱말로! 다른 친구들의 정답이 오답 보기로 섞여요.</p>${[0,1].map(i=>`<div class="mk"><b>${i+1}</b><input id="q${i}" maxlength="40" value="${esc(obj(my[i]).q||"")}" placeholder="${["예: 기억을 넘겨 주는 뇌 부위는?","예: 숫자를 덩어리로 외우는 방법은?"][i]}" aria-label="문제 ${i+1}"><input id="a${i}" maxlength="12" value="${esc(obj(my[i]).a||"")}" placeholder="정답 (12자 이내)" aria-label="정답 ${i+1}"></div>`).join("")}${cta("문제 등록하기","mkcard")}`,{bar:bar(1,2)});
 const cls=cardsOf([...ROWS,S],rid(S));return page("card",`${c.n?`<div class="big">${c.ok}<i>/${c.n}</i></div>`:""}<h2>${c.n?"또 붙을래?":"문제 등록 완료!"}</h2><p class="tx">지금 우리 반이 만든 문제 <b>${cls.length}개</b>. 틀린 문제는 끝에 한 번 더 나와요 — 틀린 카드를 더 자주 보는 게 요령!</p><div class="mine">${my.map(x=>`<span>Q. ${esc(x.q)}<b>${esc(x.a)}</b></span>`).join("")}</div>${cta("배틀 시작","cgo")}<button class="gh" data-a="cedit">내 문제 고치기</button>`,{bar:bar(2,2)})};

// ---------- 7. 멀티태스킹 테스트
const SEQ=[["1","2","3","4","5","6","7","8","가","나","다","라","마","바","사","아"],["1","가","2","나","3","다","4","라","5","마","6","바","7","사","8","아"]];
V.multi=()=>{const d=obj(S.multi),f=x=>(+x).toFixed(1);
 if(done(S,"multi")&&!G){const x=d.b/d.a;return page("multi",`<div class="vs"><div><small>한 가지씩</small><b>${f(d.a)}<i>초</i></b></div><span>→</span><div class="hot"><small>번갈아</small><b>${f(d.b)}<i>초</i></b></div></div><h2>${x>=1.1?`같은 16칸인데 ${x.toFixed(1)}배 느려졌어요`:"거의 비슷! 순서를 바꿔 한 번 더 해 볼까요?"}</h2><p class="tx">뇌는 두 가지를 동시에 하는 게 아니라 빠르게 왔다 갔다 해요. 바꿀 때마다 시간이 새어 나가요.</p>${cta("다시 하기","mgo")}<button class="gh" data-go="home">홈으로</button>`)}
 if(!G)return page("multi",`${hae("h_wow","메신저 하면서 숙제하는 거, 진짜 빠를까? 재 보자.")}<ol class="how"><li><b>1라운드</b> 1 → 8 다 누르고, 가 → 아</li><li><b>2라운드</b> 1 → 가 → 2 → 나 → 3 → 다 …</li></ol><p class="tx">두 번 다 똑같이 16칸이에요.</p>${cta("시작","mgo")}`);
 if(G.st==="mid")return page("multi",`<div class="big">${f(G.a)}<i>초</i></div><h2>한 가지씩 할 때 기록</h2><p class="tx">이번엔 번갈아 눌러요.<br><b>1 → 가 → 2 → 나 → 3 → 다 …</b></p>${cta("2라운드 시작","m2")}`);
 return page("multi",`<p class="lv">다음에 누를 칸 <b class="nxt">${SEQ[G.rd-1][G.i]}</b></p><div class="grid16">${G.t.map(x=>`<button data-a="mt" data-v="${x}" class="${SEQ[G.rd-1].indexOf(x)<G.i?"on":""}">${x}</button>`).join("")}</div>`,{bar:bar(G.i,16),r:G.rd+"라운드"})};

// ---------- 8. 루틴 조립소
const R=()=>S.rout=obj(S.rout);
const chips=(k,o,f)=>`<div class="ch">${o.map((x,i)=>{const v=f?x:x,on=k==="days"?arr(R().days).includes(x):String(R()[k])===String(v);return `<button data-a="rs" data-k="${k}" data-v="${esc(v)}" class="${on?"on":""}" aria-pressed="${on}">${f?f(x):esc(x)}</button>`}).join("")}</div>`;
const week=r=>`<div class="wk">${DAY.map(d=>{const on=arr(r.days).includes(d);return `<div class="${on?"on":""}"><b>${d}</b>${on?`<span>${+r.min||"?"}분</span>`:"<span>쉼</span>"}</div>`}).join("")}</div>`;
V.rout=()=>{const r=R(),l=LOAD(r);
 if(done(S,"rout")&&!(G&&G.ed)){const c=stamps(ROWS,rid(S));return page("rout",`<div class="post me"><small>@${esc(S.nick)}</small><p>만약 <b>${esc(r.when)}</b>,<br><b>${esc(r.do)}</b> ${+r.min}분!</p>${week(r)}<div class="stc">${ST.map((s,i)=>`<span>${s[0]} ${c[i]}</span>`).join("")}</div></div>${cta("친구들 루틴 보러 가기","feed")}<button class="gh" data-a="red">루틴 고치기</button>`)}
 const step=(n,t,h)=>`<div class="stp"><h3><i>${n}</i>${t}</h3>${h}</div>`,cu=(k,ph)=>`<input class="cu" data-cu="${k}" maxlength="24" placeholder="${ph}" value="${esc((k==="when"?WHEN:DO).includes(r[k])?"":r[k]||"")}" aria-label="직접 쓰기">`;
 return page("rout",`<div class="mix"><p>만약 <b class="${r.when?"":"e"}">${esc(r.when||"언제")}</b>,<br><b class="${r.do?"":"e"}">${esc(r.do||"무엇을")}</b> <b class="${r.min?"":"e"}">${r.min?r.min+"분":"몇 분"}</b>!</p><div class="lo l${l.l}">${l.t}</div></div>
 ${step(1,"언제? 이미 매일 하는 일 뒤에 붙여요",chips("when",WHEN)+cu("when","직접 쓰기 (예: 간식을 먹고 나면)"))}${step(2,"무엇을? 꺼내는 공부로",chips("do",DO)+cu("do","직접 쓰기 (예: 수학 공식 떠올려 쓰기)"))}${step(3,"몇 분?",chips("min",MIN,x=>x+"분"))}${step(4,"무슨 요일? 쉬는 날도 꼭",chips("days",DAY)+week(r))}${step(5,"방해꾼과 막을 방법",`<div class="foe">${FOE.map(x=>`<button data-a="rs" data-k="foe" data-v="${esc(x[0])}" class="${r.foe===x[0]?"on":""}" aria-pressed="${r.foe===x[0]}"><b>${x[0]}</b><small>${x[1]}</small></button>`).join("")}</div>`)}
 <p class="tx">하루 빠졌다면? 다음 날 딱 3분만. <b>이틀 연속으로만 안 빠지면</b> 돼요.</p>${cta("루틴 올리기","rput")}`)};
V.feed=()=>{const l=[...ROWS].filter(r=>done(r,"rout")).sort((a,b)=>b.rout.at-a.rout.at),all=[...ROWS,S];return `<section class="pg fd" style="--g:linear-gradient(150deg,#59D0FF,#7C5CFF)"><header><button class="x" data-go="home" aria-label="홈으로">✕</button><b>📆 우리 반 루틴</b><button class="re" data-a="reload" aria-label="새로고침">↻</button></header><div class="in"><p class="tx w">도장을 하나씩 찍어 줘요. 솔직하게 — '욕심 과다'도 친구를 돕는 말!</p>${l.map(r=>{const id=rid(r),me=nn(obj(S.lk)[id]),c=stamps(all,id);return `<article class="post"><small>@${esc(r.nick)}${r.style?` · ${TY[r.style.type]?TY[r.style.type].e+" "+TY[r.style.type].n:""}`:""}</small><p>만약 <b>${esc(r.rout.when)}</b>,<br><b>${esc(r.rout.do)}</b> ${+r.rout.min||0}분!</p>${week(r.rout)}<div class="stb">${ST.map((s,i)=>`<button data-a="lk" data-id="${esc(id)}" data-v="${i}" class="${me===i?"on":""}" aria-pressed="${me===i}">${s[0]}<span>${s[1]}</span><i>${c[i]}</i></button>`).join("")}</div></article>`}).join("")||'<div class="nil">아직 올라온 루틴이 없어요.<br>↻ 를 눌러 새로고침!</div>'}</div></section>`};

// ---------- 결과 카드(9:16 그림) · 복습 알림 · 2주 도장판
const TH=[["#15131F","#C6FF4A","#FFFFFF","#7C5CFF"],["#7C5CFF","#C6FF4A","#FFFFFF","#5537E0"],["#FFE3EF","#E0347C","#2A1420","#FFFFFF"],["#D9F4FF","#1F63E0","#10203A","#FFFFFF"]];
function draw(cv){const x=cv.getContext("2d"),[bg,ac,fg,bx]=TH[S.th||0],t=TY[obj(S.style).type]||TY.P,F="Pretendard,'Malgun Gothic',sans-serif",W=1080;cv.width=W;cv.height=1920;
 const tx=(s,X,Y,z,c=fg,w=800,al="left")=>{x.font=`${w} ${z}px ${F}`;x.fillStyle=c;x.textAlign=al;x.fillText(s,X,Y)},rr=(X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h);x.fill()};
 const wrap=(s,X,Y,z,mw,lh,c=fg,w=700)=>{x.font=`${w} ${z}px ${F}`;let l="";s.split(" ").forEach(k=>{if(x.measureText(l+k).width>mw&&l){tx(l.trim(),X,Y,z,c,w);Y+=lh;l=""}l+=k+" "});tx(l.trim(),X,Y,z,c,w);return Y+lh};
 rr(0,0,W,1920,0,bg);tx("BRAIN LAB",80,130,44,ac,900);tx("나의 뇌 사용 설명서",80,232,76,fg,900);tx("@"+str(S.nick),W-80,130,38,fg,700,"right");
 rr(80,290,920,420,48,bx);const f2=bx==="#FFFFFF"?"#15131F":"#FFFFFF";x.font=`150px ${F}`;x.textAlign="right";x.fillText(t.e,940,480);tx("#"+t.tag,130,370,40,bx==="#FFFFFF"?ac:"#C6FF4A",800);tx(t.n,130,470,80,f2,900);wrap(t.d,130,555,40,820,58,f2,600);
 const dm=done(S,"dump")?rescued(S.dump.w).filter(Boolean).length:null,sm=done(S,"multi")?(S.multi.b/S.multi.a).toFixed(1):null;
 const st=[["숫자 해킹",done(S,"num")?S.num.b+"자리":"—"],["예측 오차",done(S,"meta")?Math.abs(S.meta.p-S.meta.got)+"개":"—"],["꺼낸 핵심어",dm==null?"—":dm+"/12"],["번갈아 하면",sm?sm+"배 시간":"—"]];
 st.forEach((s,i)=>{const X=80+i%2*470,Y=750+Math.floor(i/2)*200;x.strokeStyle=ac;x.lineWidth=5;x.beginPath();x.roundRect?x.roundRect(X,Y,450,172,36):x.rect(X,Y,450,172);x.stroke();tx(s[0],X+40,Y+62,34,fg,600);tx(s[1],X+40,Y+134,66,ac,900)});
 tx("사용 시 주의",80,1225,40,ac,900);let Y=wrap("⚠ "+t.trap,80,1285,42,920,58);tx("처방",80,Y+30,40,ac,900);Y=wrap("✓ "+t.rx,80,Y+90,42,920,58);
 if(done(S,"rout")){rr(80,1538,920,216,40,ac);const c=bg==="#15131F"||bg==="#7C5CFF"?"#15131F":"#FFFFFF";tx("나의 루틴",125,1596,30,c,700);wrap("만약 "+line(S.rout),125,1656,42,830,56,c,800)}
 tx("어울리는 일  "+t.job.join(" · "),80,1830,34,fg,600);return cv}
const ics=()=>{const p=n=>String(n).padStart(2,"0"),d=k=>{const x=new Date();x.setDate(x.getDate()+k);return `${x.getFullYear()}${p(x.getMonth()+1)}${p(x.getDate())}`},ev=[[1,"내일 복습 — 백지에 3줄 떠올리기"],[7,"1주일 복습 — 헷갈린 것만 다시"],[30,"한 달 복습 — 셀프 테스트"]];
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//BRAIN LAB//KO",...ev.flatMap(([k,t])=>["BEGIN:VEVENT",`UID:brain-${d(k)}@booth`,`DTSTAMP:${d(0)}T000000Z`,`DTSTART:${d(k)}T200000`,`DTEND:${d(k)}T201000`,"SUMMARY:🧠 "+t,"BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:"+t,"END:VALARM","END:VEVENT"]),"END:VCALENDAR"].join("\r\n")};
const dl=(href,name)=>{const a=document.createElement("a");a.href=href;a.download=name;document.body.append(a);a.click();a.remove()};
const day=k=>{const x=new Date(S.d0||Date.now());x.setDate(x.getDate()+k);return x},key=x=>`${x.getMonth()+1}/${x.getDate()}`;
V.wrap=()=>{const n=M.filter(m=>done(S,m.k)).length;if(n<5)return `<section class="pg" style="--g:linear-gradient(150deg,#C6FF4A,#59D0FF)"><header><button class="x" data-go="home" aria-label="홈으로">✕</button><b>📇 나의 뇌 사용 설명서</b></header><div class="in">${hae("h_idle",`아직이야. 미션 ${5-n}개만 더 하고 와.`)}${cta("홈으로","home")}</div></section>`;
 if(!S.d0){S.d0=Date.now();save()}const sp=obj(S.sp);return `<section class="pg wr" style="--g:linear-gradient(150deg,#15131F,#7C5CFF)"><header><button class="x" data-go="home" aria-label="홈으로">✕</button><b>📇 나의 뇌 사용 설명서</b></header><div class="in"><img id="cvi" alt="나의 뇌 사용 설명서 결과 카드"><div class="th">${TH.map((t,i)=>`<button data-a="th" data-v="${i}" class="${(S.th||0)===i?"on":""}" style="background:linear-gradient(135deg,${t[0]} 50%,${t[1]} 50%)" aria-label="배경 ${i+1}"></button>`).join("")}</div>${cta("이미지로 저장","png")}<p class="tx w">저장이 안 되면 그림을 길게 눌러요.</p>
 <a class="cta pk" href="${FORM}" target="_blank" rel="noopener">⭐ 만족도 조사 하러 가기</a>
 <div class="box"><h3>⏰ 복습 알림 3번 예약</h3><p>내일 · 1주일 뒤 · 한 달 뒤, 저녁 8시. 간격을 넓혀 가며 꺼내면 오래 남아요.</p><button class="gh" data-a="ics">내 캘린더에 넣기</button></div>
 <div class="box"><h3>🗓️ 2주 도장판</h3><p>오늘부터 2주. 루틴을 한 날을 눌러요. 수업이 끝나도 같은 주소로 들어오면 남아 있어요.</p><div class="sp">${Array.from({length:14},(_,i)=>{const k=key(day(i));return `<button data-a="sp" data-v="${k}" class="${sp[k]?"on":""}" aria-pressed="${!!sp[k]}"><small>${k}</small>${sp[k]?"💜":"○"}</button>`}).join("")}</div></div></div></section>`};

// ---------- 그리기
let LAST="";   // 같은 화면을 다시 그릴 때는 등장 효과를 되풀이하지 않는다
function render(){let h=location.hash.slice(1)||"home";if(!S.ban||!S.no)h="gate";if(!V[h])h="home";document.body.className="v-"+h+(h===LAST?" still":"");LAST=h;app.innerHTML=V[h]();
 if(h==="warm"&&G&&G.i>=0&&G.r==null)swipe($("sw"));if(h==="dump"&&G){const e=$("dw");if(e)e.focus()}
 if(h==="wrap"&&$("cvi")){const f=()=>{const im=$("cvi");if(im)im.src=draw(document.createElement("canvas")).toDataURL("image/png")};document.fonts&&document.fonts.load?document.fonts.load("800 40px Pretendard").then(f,f):f()}}
function swipe(el){let x0=null,dx=0;el.onpointerdown=e=>{x0=e.clientX;el.setPointerCapture(e.pointerId);el.style.transition="none"};el.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;el.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;el.dataset.d=dx>60?"O":dx<-60?"X":""};
 el.onpointerup=el.onpointercancel=()=>{x0=null;el.style.transition="";if(Math.abs(dx)>90)return answer(dx>0?"O":"X");el.style.transform="";el.dataset.d="";dx=0}}
const answer=v=>{if(!G||G.r!=null)return;const ok=OX[G.i][1]===v;G.r=ok;G.ox.push(ok?1:0);G.cb=ok?G.cb+1:0;buzz(ok?20:100);render()};
const dumpEnd=()=>{const w=G.w;G=null;finish("dump",{w,hit:rescued(w).filter(Boolean).length});render()};

const A={
 nick(){S.nick=nick();$("f_n").value=S.nick},
 enter(){const g=$("f_g").value,b=$("f_b").value.replace(/\D/g,""),n=$("f_no").value.replace(/\D/g,""),k=$("f_n").value.trim();if(!+b||!+n)return toast("반과 번호를 적어 주세요");if(!k||BAD.test(k))return toast("별명을 다시 정해 주세요");S.ban=g+"-"+ +b;S.no=String(+n);S.nick=k;save();send();go("home")},
 home(){go("home")},resend(){toast("다시 보내는 중…");send().then(ok=>{if(ok)toast("보냈어요!");render()})},
 hard(d){S.warm={...obj(S.warm),hard:HARD[+d.v]};save();G.i=0;G.r=null;render()},ox(d){answer(d.v)},
 oxn(){if(G.i<4){G.i++;G.r=null;return render()}const ox=G.ox;G=null;finish("warm",{ox});render()},
 numgo(){G={rd:1,n:4,best:0};numShow()},num2(){G={...G,rd:2,n:Math.max(4,G.a-1),best:0,st:""};numShow()},key(d){numKey(d.v)},
 bal(d){G.a.push(+d.v);if(G.a.length<8)return render();const a=G.a;G=null;finish("style",{a,type:styleOf(a).type});render()},stre(){G={a:[]};render()},
 pred(){S.meta={p:+$("pr").value};save();G=null;sendSoon();render()},
 chk(){const t=$("mw").value;if(!t.trim())return toast("기억나는 낱말을 적어 주세요");const w=recall(t);finish("meta",{w,got:w.length});G=null;render()},
 dgo(){G={w:[],n:120};render();count(120,n=>{G.n=n;const c=$("ck");if(c){c.textContent=n;c.classList.toggle("hot",n<=10)}},dumpEnd)},dend(){stop();dumpEnd()},
 mkcard(){const my=[0,1].map(i=>({q:$("q"+i).value.trim(),a:$("a"+i).value.trim()})).filter(c=>c.q&&c.a);if(!my.length)return toast("문제와 정답을 하나 이상 적어 주세요");if(my.some(c=>BAD.test(c.q+c.a)))return toast("친구가 봐도 괜찮은 말로 바꿔 주세요");if(my.some(c=>c.q.length<4))return toast("문제를 조금 더 길게 써 주세요");S.card={...obj(S.card),my};save();G=null;send();load().then(render);toast("등록 완료!");render()},
 cedit(){G={make:1};render()},async cgo(){toast("문제 섞는 중…");await load();G={q:quiz(cardsOf([...ROWS,S],rid(S))),i:0,ok:0,cb:0,n:0};render()},
 ans(d){if(G.r!=null)return;const q=G.q[G.i],ok=q.o[+d.v]===q.a;G.r=+d.v;buzz(ok?20:100);if(!q.re){G.n++;if(ok)G.ok++;else G.q.push({...q,re:1})}G.cb=ok?G.cb+1:0;render()},
 cn(){if(G.i<G.q.length-1){G.i++;G.r=null;return render()}const {ok,n}=G;G=null;finish("card",{ok,n});render()},
 mgo(){G={rd:1,i:0,t:shuffle(SEQ[0]),t0:0};render()},m2(){G={rd:2,a:G.a,i:0,t:shuffle(SEQ[0]),t0:0};render()},
 mt(d,el){if(d.v!==SEQ[G.rd-1][G.i]){buzz(60);el.classList.remove("sh");void el.offsetWidth;el.classList.add("sh");return}if(!G.i)G.t0=performance.now();G.i++;if(G.i<16)return render();const s=Math.round((performance.now()-G.t0)/100)/10;if(G.rd===1){G.a=s;G.st="mid";return render()}const a=G.a;G=null;finish("multi",{a,b:s});render()},
 rs(d){const r=R(),y=scrollY;if(d.k==="days"){const s=new Set(arr(r.days));s.has(d.v)?s.delete(d.v):s.add(d.v);r.days=DAY.filter(x=>s.has(x))}else r[d.k]=d.k==="min"?+d.v:d.v;save();render();scrollTo(0,y)},
 rput(){const r=R();if(!r.when||!r.do||!r.min||!arr(r.days).length)return toast("언제 · 무엇을 · 몇 분 · 요일을 모두 골라요");if(BAD.test(r.when+r.do))return toast("친구가 봐도 괜찮은 말로 바꿔 주세요");G=null;finish("rout",{});render();scrollTo(0,0)},
 red(){G={ed:1};render()},feed(){go("feed");load().then(render)},reload(){toast("새로고침 중…");load().then(render)},
 lk(d){S.lk=obj(S.lk);const v=+d.v,y=scrollY;if(nn(S.lk[d.id])===v)delete S.lk[d.id];else{S.lk[d.id]=v;buzz(15)}save();sendSoon();render();scrollTo(0,y)},
 th(d){S.th=+d.v;save();const y=scrollY;render();scrollTo(0,y)},png(){dl($("cvi").src,"나의_뇌_사용_설명서.png")},ics(){dl(URL.createObjectURL(new Blob([ics()],{type:"text/calendar"})),"복습알림.ics");toast("파일을 열면 캘린더에 들어가요")},
 sp(d){S.sp=obj(S.sp);S.sp[d.v]?delete S.sp[d.v]:S.sp[d.v]=1;save();const y=scrollY;render();scrollTo(0,y)}};
document.addEventListener("click",e=>{const t=e.target.closest("[data-a],[data-go]");if(!t)return;if(t.dataset.go)return go(t.dataset.go);A[t.dataset.a](t.dataset,t)});
document.addEventListener("submit",e=>{e.preventDefault();if(!G||!G.w)return;const v=$("dw").value.trim();if(v&&!BAD.test(v)&&!G.w.includes(v)&&G.w.length<40)G.w.push(v);render()});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="pr"){(G=G||{}).v=+t.value;$("pv").innerHTML=t.value+"<i>개</i>"}else if(t.id==="mw")(G=G||{}).t=t.value,G.v=undefined;else if(t.dataset.cu){R()[t.dataset.cu]=t.value.trim();save();const b=document.querySelectorAll(".mix b")[t.dataset.cu==="when"?0:1];b.textContent=t.value||"직접 쓰기";b.className=""}});
addEventListener("hashchange",()=>{stop();G=null;render();scrollTo(0,0);if(location.hash==="#feed"||location.hash==="#rout"||location.hash==="#card")load().then(()=>{if(!G)render()})});
window.__set=g=>{stop();G=g;render()};   // 교안 화면 캡처에서 게임 중간 장면을 만들 때만 쓴다
render();if(S.unsent)send();
})();
