// 뉴로그램 선생님 화면 — board.html?code=수업코드 · ?demo(예시) · #탭이름. 10초마다 새로 읽는다.
(()=>{
const {Q,ls,esc,arr,obj,str,SW,SWK,TYPES,ADS,M,AWARDS,done,rid,fetchRows,post,posts,visual}=N;
const $=id=>document.getElementById(id),DEMO=Q.has("demo"),CODE=DEMO?"DEMO":(Q.get("code")||Q.get("c")||"JM1229").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"").slice(0,20);
// 학생 화면은 반마다 따로 모인다(JM1229 → 1학년 3반은 JM1229-13). 주소에 반이 없으면 위쪽에서 반을 골라 그 반만 읽는다
const CM=!DEMO&&!/-\d+$/.test(CODE),CK="neuro_board_cls_"+CODE,ALLB=[1,2,3].flatMap(g=>Array.from({length:15},(_,i)=>g+"-"+(i+1)));
const TABS=[["join","📱 참여 현황"],["type","🧠 스위치 유형"],["quiz","⚡ 퀴즈 랭킹"],["hunt","🎯 스위치 헌터"],["lab","🧪 실험실"],["battle","🤪 B급 배틀"],["card","🗞️ 카드뉴스 카피"],["plan","🎬 15초 광고 기획"],["judge","🏆 발표회 심사"]];
const HK="neuro_hide_"+CODE,stu=location.href.replace(/board\.html.*$/,"")+(DEMO?"?demo":"?c="+CODE);
let ALL=DEMO?window.DEMO_ROWS:[],TAB=TABS.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):"join",BAN=CM?(ls.get(CK)||""):"",ANS=false,sig="",HIDE=new Set();
try{HIDE=new Set(JSON.parse(ls.get(HK)||"[]"))}catch(e){}
const cnt=(list,keys)=>{const c=Object.fromEntries(keys.map(k=>[k,0]));list.forEach(v=>v in c&&c[v]++);return c};
// 막대: c={항목:수}. of를 주면 그 수를 100%로(여러 개 고르는 문항), 없으면 합계가 100%
const bars=(c,o={})=>{const tot=o.of||Object.values(c).reduce((a,b)=>a+b,0),mx=Math.max(0,...Object.values(c));
 return Object.keys(c).map(k=>`<div class="bar ${mx&&c[k]===mx?"mx":""}" style="--w:${o.w||150}px${o.col?";--c:"+o.col(k):""}"><span>${o.lab?o.lab(k):esc(k)}</span><div><i style="width:${tot?c[k]/tot*100:0}%"></i></div><b>${c[k]}</b></div>`).join("")};
const swBars=(lists,o={})=>bars(cnt(lists.flat(),SW.map(s=>s.k)),{of:lists.length,lab:k=>SWK[k].e+" "+SWK[k].n,col:k=>SWK[k].c,...o});
const who=r=>`${esc(r.av||"🙂")} ${esc(r.nick||"익명")} · ${esc(r.team)}모둠`;
const say=(t,r,id)=>`<div class="say"><span>“${esc(t)}”</span><small>${esc(r.nick||"")} <button data-hide="${esc(id)}" aria-label="숨기기">✕</button></small></div>`;
const none=t=>`<div class="none">${t||"아직 올라온 내용이 없어요."}</div>`;
const pcard=(p,i,medal)=>`<div class="pc ${medal&&i===0?"w1":""}">${medal&&i<3&&p.lk?`<span class="md">${["🥇","🥈","🥉"][i]}</span>`:""}<button class="hd" data-hide="${esc(p.id)}">숨기기</button>${visual(p)}<div class="mt"><span>${who(p.r)}</span><b>♥ ${p.lk}</b></div></div>`;
const OK={c:/코랄|분홍|핑크|빨강|빨간|레드|로즈|다홍|산호|pink|red|coral/i,p:/9[,.]?\s?900|구천\s*구백/,b:/moa|모아/i};

const V={
join(R){const tm=cnt(R.map(r=>str(r.team)),["1","2","3","4","5","6","7","8"]);
 return `<div class="cols cj"><div class="pn2" style="text-align:center"><h2>📱 QR로 입장해요</h2><div id="qr"></div><div class="url">${esc(stu.replace(/^https?:\/\//,""))}</div><p style="color:var(--sub);margin-top:8px">카메라로 QR 찍기 → 반 · 번호 · 모둠 · 별명 쓰기</p></div>
 <div class="pn2"><h2>지금 참여 중</h2><div><span class="big">${R.length}</span> <b style="font-size:30px">명</b></div><div class="tm">${Object.keys(tm).filter(k=>tm[k]).map(k=>`<span>${k}모둠 ${tm[k]}명</span>`).join("")}</div>
 <h2 style="margin-top:22px">미션별 완료</h2>${bars(Object.fromEntries(M.map(m=>[m.k,R.filter(r=>done(r,m.k)).length])),{of:R.length,w:330,lab:k=>{const m=M.find(x=>x.k===k);return `${m.e} ${m.t} <small>${m.cls}</small>`}})}</div></div>`},
type(R){const T=R.filter(r=>TYPES[r.type]);return `<h1>우리 반의 소비 스위치 <small>${T.length}명 참여</small></h1><div class="cols c5">${SW.map(s=>{const t=TYPES[s.k],a=T.filter(r=>r.type===s.k);
 return `<div class="ty" style="--c:${s.c}"><div class="e">${t.e}</div><h3>${t.n}</h3><div class="n">${a.length}</div><p>${a.map(r=>esc(r.nick)).join(" · ")||"&nbsp;"}</p></div>`}).join("")}</div>
 <div class="pn2" style="margin-top:18px"><h2>💡 생각해 볼 질문</h2><p>가장 많은 유형은 무엇인가요? 우리 반에 광고를 한다면 어떤 스위치를 먼저 켜야 할까요?</p></div>`},
quiz(R){const a=R.filter(r=>r.quiz).sort((x,y)=>(+y.quiz.score||0)-(+x.quiz.score||0)),tm={};a.forEach(r=>(tm[r.team]=tm[r.team]||[]).push(+r.quiz.score||0));
 const avg=Object.fromEntries(Object.keys(tm).sort().map(k=>[k,Math.round(tm[k].reduce((x,y)=>x+y,0)/tm[k].length)]));
 return `<h1>스위치 퀴즈 랭킹 <small>${a.length}명 도전</small></h1>${a.length?`<div class="cols c2"><div class="pn2"><table><tr><th>순위</th><th>별명</th><th>모둠</th><th class="r">정답</th><th class="r">콤보</th><th class="r">점수</th></tr>
 ${a.slice(0,10).map((r,i)=>`<tr class="m${i+1}"><td>${["🥇","🥈","🥉"][i]||i+1}</td><td>${esc(r.av||"")} ${esc(r.nick)}</td><td>${esc(r.team)}모둠</td><td class="r">${+r.quiz.ok||0}/10</td><td class="r">${+r.quiz.combo||0}</td><td class="r">${+r.quiz.score||0}</td></tr>`).join("")}</table></div>
 <div class="pn2"><h2>모둠 평균 점수</h2>${bars(avg,{of:Math.max(...Object.values(avg)),w:90,lab:k=>esc(k)+"모둠"})}</div></div>`:none("아직 도전한 사람이 없어요.")}`},
hunt(R,P){const H=P.filter(p=>p.k==="hunt");return `<h1>스위치 헌터 <small>광고마다 켜진 스위치 · ${H.length}팀 제출</small></h1>${H.length?`<div class="cols c4">${ADS.map((n,i)=>{const a=H.map(p=>[p,obj(arr(p.r.hunt)[i])]).filter(x=>arr(x[1].sw).length||x[1].t);
 return `<div class="pn2"><h2>${n}</h2>${swBars(a.map(x=>arr(x[1].sw)),{w:128})}${a.filter(x=>x[1].t).slice(0,4).map(x=>say(str(x[1].t),x[0].r,x[0].id)).join("")}</div>`}).join("")}</div>`:none()}`},
lab(R){const L=R.map(r=>obj(r.lab)),E=L.filter(l=>str(l.e1c)||str(l.e1p)||str(l.e1b)),pc=(k,f)=>E.length?Math.round(E.filter(l=>OK[k].test(str(l[f]))).length/E.length*100):0;
 const v=(f,ks)=>cnt(L.map(l=>str(f(l))),ks),ab=o=>({w:44,...o});
 return `<h1>실험실 <small>${R.filter(r=>r.lab_at).length}명 제출</small></h1>
 <div class="pn2" style="margin-top:16px"><h2>실험 1 · 3초 광고 기억 테스트 <small>${E.length}명 응답 · 맞힌 비율</small> <button data-ans style="float:right;font-size:16px;font-weight:700;background:#f0f1f5;border-radius:99px;padding:6px 14px">${ANS?"정답 가리기":"정답 공개"}</button></h2>
 <div class="cols c3">${[["c","e1c","무슨 색 제품?","코랄 로즈"],["p","e1p","가격은?","9,900원"],["b","e1b","브랜드 이름은?","MOA"]].map(([k,f,q,ans])=>`<div class="rate"><div class="big">${pc(k,f)}%</div><p>${q}</p><em>${ANS?"정답: "+ans:""}</em></div>`).join("")}</div></div>
 <div class="cols c2"><div class="pn2"><h2>실험 2 · 같은 틴트, 다른 옷 <small>A 블랙+골드 · B 화이트+그린 · C 핑크+코랄 · D 블루+실버</small></h2><div class="vs">${["가장 비싸 보이는 것","가장 순해 보이는 것","10대에게 잘 팔릴 것","수분감이 좋아 보이는 것"].map((q,i)=>`<div><h3>${q}</h3>${bars(v(l=>arr(l.e2)[i],["A","B","C","D"]),ab())}</div>`).join("")}</div></div>
 <div class="pn2"><h2>실험 3 · 샴푸 고르기 <small>B가 생기자 선택이 바뀌었을까?</small></h2><div class="vs"><div><h3>1차 투표 (A · C)</h3>${bars(v(l=>l.e3a,["A","C"]),ab())}</div><div><h3>2차 투표 (A · B · C)</h3>${bars(v(l=>l.e3b,["A","B","C"]),ab())}</div></div>
 <h2 style="margin-top:20px">내가 본 적 있는 가격 심리</h2>${bars(cnt(L.flatMap(l=>arr(l.psy)),["왼쪽 자리 효과","미끼 효과","닻 내림 효과"]),{of:L.filter(l=>arr(l.psy).length).length,w:170})}</div></div>
 <div class="pn2" style="margin-top:18px"><h2>나의 광고 공식 <small>꼭 쓰고 싶은 것</small></h2>${bars(v(l=>l.f,["3초 안에 붙잡기","색은 3가지 이내","시선의 길 만들기","한 장에 한 메시지"]),{w:230})}</div>`},
battle(R,P){const a=P.filter(p=>p.k==="battle").sort((x,y)=>y.lk-x.lk||x.at-y.at);return `<h1>B급 한 줄 광고 배틀 <small>하트순 · ${a.length}편</small></h1>${a.length?`<div class="cols c4">${a.map((p,i)=>pcard(p,i,1)).join("")}</div>`:none()}`},
card(R,P){const a=P.filter(p=>p.k==="card").sort((x,y)=>y.lk-x.lk||x.at-y.at);return `<h1>뷰티 카드뉴스 대표 카피 <small>하트순 · ${a.length}편</small></h1>${a.length?`<div class="cols c3">${a.map((p,i)=>pcard(p,i,1)).join("")}</div>`:none()}`},
plan(R,P){const a=P.filter(p=>p.k==="plan").sort((x,y)=>(+x.r.team||0)-(+y.r.team||0)||y.at-x.at).filter((p,i,l)=>!i||l[i-1].r.team!==p.r.team);  // 모둠마다 가장 최근 것 하나
 return `<h1>15초 광고 기획서 <small>${a.length}개 모둠</small></h1>${a.length?`<div class="cols c4">${a.map(p=>pcard(p)).join("")}</div>`:none()}`},
judge(R){const J=R.filter(r=>r.judge_at&&!HIDE.has("judge:"+rid(r)));if(!J.length)return `<h1>발표회 심사</h1>`+none();
 const mode=a=>{const c={};a.forEach(x=>x&&(c[x]=(c[x]||0)+1));return Object.keys(c).sort((x,y)=>c[y]-c[x])[0]||""};
 return `<h1>발표회 심사 <small>${J.length}명 참여</small></h1><div class="cols c4">${AWARDS.map(([n,d],i)=>{const c=cnt(J.map(r=>str(arr(obj(r.judge).aw)[i])),["1","2","3","4","5","6","7"]),top=Object.keys(c).sort((x,y)=>c[y]-c[x]),mx=c[top[0]];
  return `<div class="aw"><h3>🏆 ${n}</h3><small>${d}</small><div class="w">${mx?top.filter(k=>c[k]===mx).map(k=>k+"모둠").join(" · "):"—"}</div><div class="o">${top.filter(k=>c[k]).map(k=>`${k}모둠 ${c[k]}표`).join(" · ")}</div></div>`}).join("")}</div>
 <div class="cols c4">${[0,1,2,3,4,5,6].map(i=>{const a=J.map(r=>[r,obj(arr(obj(r.judge).t)[i])]).filter(x=>arr(x[1].sw).length||str(x[1].cm));if(!a.length)return "";
  return `<div class="pn2"><h2>${i+1}모둠 <small>${esc(mode(a.map(x=>str(x[1].prod).trim())))}</small></h2>${swBars(a.map(x=>arr(x[1].sw)),{w:128})}${a.filter(x=>str(x[1].cm)).slice(0,3).map(x=>say(str(x[1].cm),x[0],"judge:"+rid(x[0]))).join("")}</div>`}).join("")}</div>`}};

const lab=b=>b.replace("-","학년 ")+"반";
function draw(){const bans=CM?ALLB:[...new Set(ALL.map(r=>str(r.ban)))].sort();if(BAN&&!bans.includes(BAN))BAN="";
 $("code").textContent=DEMO?"예시 화면":"수업 "+CODE+(CM&&BAN?" · "+lab(BAN):"");
 $("ban").innerHTML=`<option value="">${CM?"우리 반 고르기":"전체 반"}</option>`+bans.map(b=>`<option value="${esc(b)}"${b===BAN?" selected":""}>${esc(b.replace("-","학년 "))}반</option>`).join("");
 $("tabs").innerHTML=TABS.map(([k,n])=>`<button data-tab="${k}" class="${k===TAB?"on":""}">${n}</button>`).join("");
 $("unhide").hidden=!HIDE.size;$("unhide").textContent=`숨긴 글 ${HIDE.size}개 되돌리기`;
 const R=ALL.filter(r=>CM||!BAN||r.ban===BAN),P=posts(R).filter(p=>!HIDE.has(p.id));$("bd").innerHTML=CM&&!BAN&&TAB!=="join"?`<div class="none">👆 위쪽에서 우리 반을 골라 주세요 — 반마다 답이 따로 모여요</div>`:V[TAB](R,P);
 if(TAB==="join"&&window.QRCode)new QRCode($("qr"),{text:stu,width:320,height:320,correctLevel:QRCode.CorrectLevel.M})}
// 자동으로 읽을 때는 앞의 읽기가 끝나지 않았으면 건너뛰고, 버튼을 누르면 새로 읽는다. 늦게 온 예전 응답(SEQ가 다른 것)은 버린다
const cur=()=>CM?(BAN?CODE+"-"+BAN.replace("-",""):""):CODE,tell=t=>$("st").textContent=t,RE=$("re").textContent;
let SEQ=0,BUSY=0,CUT=0,reT=0;
const rst=()=>{$("rs").hidden=DEMO||!cur();$("ru").hidden=DEMO||!cur()||!CUT};
const btn=(t,off,back)=>{clearTimeout(reT);$("re").textContent=t;$("re").disabled=!!off;if(back)reT=setTimeout(()=>btn(RE),1500)};
async function load(man){
 if(!cur()){SEQ++;BUSY=0;ALL=[];CUT=0;sig="";rst();if(man)tell("👆 우리 반을 먼저 골라 주세요");return draw()}
 if(DEMO){if(man)btn("✓ 예시 화면이에요",0,1);if(!sig){sig="demo";draw()}return}
 if(BUSY&&!man)return;
 const q=++SEQ;BUSY=1;if(man)btn("불러오는 중…",1);
 try{const a=await fetchRows(cur());if(q!==SEQ)return;ALL=a;CUT=a.cut;tell(new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})+" 기준");if(man)btn("✓ 새로 불러왔어요",0,1)}
 catch(e){if(q!==SEQ)return;tell("⚠️ 불러오지 못했어요. 인터넷을 확인해 주세요");if(man)btn("↻ 다시 시도");return}
 finally{if(q===SEQ)BUSY=0}
 rst();const s=CUT+JSON.stringify(ALL);if(s!==sig){sig=s;draw()}}
// 리셋: 기록은 시트에 그대로 두고 화면에서만 비운다. 저장됐는지 다시 읽어서 확인한다
async function mark(on){const c=cur(),old=CUT;["rs","ru","re"].forEach(k=>$(k).disabled=true);tell("저장 중… (10초쯤 걸려요)");
 await post({"수업코드":c,"키":c+"|__reset","_json":JSON.stringify({reset:on?1:0})});
 ["rs","ru","re"].forEach(k=>$(k).disabled=false);if(c!==cur())return;await load(1);
 if(c===cur()&&(on?CUT<=old:CUT))alert("아직 저장되지 않았어요. 인터넷 연결을 확인하고 다시 눌러 주세요.")}
document.addEventListener("click",e=>{const t=e.target.closest("[data-tab],[data-hide],[data-ans],#re,#rs,#ru,#unhide");if(!t)return;
 if(t.dataset.tab){TAB=t.dataset.tab;history.replaceState(null,"","#"+TAB)}else if(t.dataset.hide){HIDE.add(t.dataset.hide);ls.set(HK,JSON.stringify([...HIDE]))}else if("ans"in t.dataset)ANS=!ANS;else if(t.id==="unhide"){HIDE.clear();ls.set(HK,"[]")}else if(t.id==="rs"){if(confirm(`${CM?lab(BAN):"수업 "+CODE}의 기록 ${ALL.length}명분을 화면에서 비울까요?\n\n· 선생님 화면과 학생들의 피드가 함께 비워져요. 다른 반은 그대로예요.\n· 이미 입장한 학생이 다시 저장하면, 전에 쓴 답도 함께 다시 올라와요.\n· 「리셋 취소」를 누르면 되돌릴 수 있어요.`))mark(1);return}
 else if(t.id==="ru"){if(confirm("리셋을 취소하고, 리셋 전에 모인 기록을 다시 보일까요?"))mark(0);return}else return load(1);
 draw();window.scrollTo(0,0)});
$("ban").onchange=e=>{BAN=e.target.value;if(CM){ls.set(CK,BAN);ALL=[];CUT=0;sig="";SEQ++;BUSY=0;btn(RE);tell("");rst();draw();load()}else draw()};
draw();load();if(!DEMO)setInterval(()=>document.hidden||load(),10000);
})();
