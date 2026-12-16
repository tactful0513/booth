// 응급 의료팀 출동 일지 — 선생님 발표 화면. ?code=수업코드 · ?demo(예시 자료) · 발표 중 키: ←/→ 이동, Space 박수, H 숨기기, F 전체 화면, Esc 닫기
(function(){
const W=window.WS,E=window.ER,{esc,okImg}=E,$=id=>document.getElementById(id),Q=new URLSearchParams(location.search),DEMO=Q.has("demo");
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const API="https://script.google.com/macros/s/AKfycbxyReqZUc3o6bZoR0HqrM5BaeHFM8tyLjgIRcJSzu1ym12ITjPUBRYZzrvZ74H0n75w/exec";
const CODE=(Q.get("code")||Q.get("c")||W.code).trim(),HK="er_hide_"+CODE;
let ROWS=[],IMG={},BAN="",V=0,REV=false,HIDE=new Set(JSON.parse(ls.get(HK)||"[]")),CUR=-1,LIST=[];
const idk=r=>r.ban+"|"+r.no,im=r=>IMG[idk(r)]||{},avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
const idn=r=>`<span class="idn">${esc(r.ban)}반 ${esc(r.no)}번</span>`,nm=r=>r.nick?esc(r.nick):idn(r);
const rows=()=>ROWS.filter(r=>!BAN||r.ban===BAN),num=(v,a,b)=>(v=+v)>=a&&v<=b?v:0;

// ---------- 화면 6가지: one = 한 장짜리 현황판, gal = 발표 카드 모음
const relay=()=>{const a=rows().filter(r=>r.relay&&num(r.relay.t,1,9999)).sort((x,y)=>x.relay.t-y.relay.t),M=[["🥈",1,"#8A94A6","72%"],["🥇",0,"#E0A800","96%"],["🥉",2,"#C0763A","58%"]];
 return {n:a.length,h:`<div class="stg dash"><h2>🚑 의료팀 릴레이 — 가장 빨리 집에 보낸 사람은?</h2><p class="s">구급차에서 집까지 6구간 · 틀리면 2초 추가</p><div class="pod">${M.map(([e,i,c,h])=>{const r=a[i];return `<div style="--c:${c};--h:${h}"><i>${e}</i>${r?`<b>${(+r.relay.t).toFixed(1)}초</b><span>${nm(r)}</span>`:"<span>도전자를 기다려요</span>"}</div>`}).join("")}</div><div class="foot">${a.length?`완주 ${a.length}명 · 평균 ${(a.reduce((x,r)=>x+ +r.relay.t,0)/a.length).toFixed(1)}초 — `:""}한 사람이 집에 돌아가기까지, 적어도 열 가지 직업이 이어 달려요</div></div>`}};
const vital=()=>{const g=(k,a,b)=>rows().map(r=>num(r[k],a,b)).filter(Boolean),a=g("hr1",36,220),b=g("hr2",36,220),c=g("br",4,60),X=v=>60+(v-40)/(200-40)*1080,dots=(l,y,col)=>l.map((v,i)=>`<circle cx="${X(Math.min(200,v))}" cy="${y+((i*37)%40-20)}" r="11" fill="${col}" opacity=".72"/>`).join("");
 return {n:Math.max(a.length,b.length,c.length),h:`<div class="stg dash"><h2>❤️ 우리 반의 활력징후</h2><p class="s">30초 제자리 뛰기 전과 후 — 우리 반 평균</p><div class="vs"><div style="--c:#1554CA"><small>뛰기 전 맥박</small><b>${avg(a)||"–"}</b><small>회/분</small></div><i>${a.length&&b.length?"▲"+Math.max(0,avg(b)-avg(a)):"→"}</i><div style="--c:#D93A2B"><small>뛴 뒤 맥박</small><b>${avg(b)||"–"}</b><small>회/분</small></div><div style="--c:#2E9E5B"><small>호흡수</small><b>${avg(c)||"–"}</b><small>회/분</small></div></div>
 <svg class="plot" viewBox="0 0 1200 240" role="img" aria-label="맥박 분포"><rect x="${X(60)}" y="16" width="${X(100)-X(60)}" height="186" rx="12" fill="#E2F6E9"/><text x="${X(80)}" y="38" text-anchor="middle" font-size="19" font-weight="700" fill="#2E9E5B">쉴 때 보통 60~100</text>${[40,60,80,100,120,140,160,180,200].map(v=>`<text x="${X(v)}" y="228" text-anchor="middle" font-size="19" fill="#5B6475">${v}</text><line x1="${X(v)}" x2="${X(v)}" y1="16" y2="202" stroke="#E2E7F0"/>`).join("")}${dots(a,86,"#1554CA")}${dots(b,156,"#D93A2B")}</svg><div class="foot">뛰고 나면 맥박이 오르는 게 정상 — 말을 못 하는 환자도 숫자는 말해 줘요</div></div>`}};
const cnt=i=>{const c={R:0,Y:0,G:0,K:0};rows().forEach(r=>{const v=(r.tri||[])[i];if(v in c)c[v]++});return c},sum=c=>c.R+c.Y+c.G+c.K;
const triage=()=>{const C=W.PT.map((p,i)=>cnt(i)),n=rows().filter(r=>(r.tri||[]).some(Boolean)).length,sh=C.map(c=>sum(c)?Math.max(...Object.values(c))/sum(c):1),lo=Math.min(...sh);
 return {n,h:`<div class="stg dash"><h2>🏷️ 우리 반의 판정 — 어디서 갈렸을까?</h2><p class="s">환자를 누르면 크게 보고 근거를 비교할 수 있어요</p><button class="rv" data-rev>${REV?"🙈 정답 가리기":"🔍 정답 공개"}</button><div class="tg8">${W.PT.map((p,i)=>{const t=E.TAG(p.c),s=sum(C[i]);return `<button data-p="${i}" style="${REV?`border-color:${t.c}`:""}"><img src="${p.img}" alt="${esc(p.f[0])}">${lo<.85&&sh[i]===lo?'<span class="hot">🔥 가장 갈렸어요</span>':""}${REV?`<span class="an" style="--c:${t.c}">정답 ${t.t}</span>`:""}<div class="n">${i+1}. ${p.n}<span>${s?`${s}명`:""}</span></div><div class="sb">${W.TAGS.map(g=>C[i][g.v]?`<i style="--c:${g.c};flex:${C[i][g.v]}">${C[i][g.v]}</i>`:"").join("")}</div></button>`}).join("")}</div></div>`}};
const patient=i=>{const p=W.PT[i],c=cnt(i),s=sum(c)||1,t=E.TAG(p.c),q=rows().filter(r=>r.pt===p.n&&(r.miss||(r.ev||[]).length)).slice(0,4);
 return `<div class="stg dash"><h2>${i+1}. ${p.n} <span style="font-size:2cqw;color:#5B6475">${p.a}</span></h2><button class="rv" data-rev>${REV?"🙈 정답 가리기":"🔍 정답 공개"}</button><div class="pd"><div><img src="${p.img}" alt=""><ul>${p.f.map(f=>`<li>${f}</li>`).join("")}</ul></div><div><div class="hb4">${W.TAGS.map(g=>`<span style="color:${g.c}">${g.t}</span><div><i style="--c:${g.c};width:${c[g.v]/s*100}%"></i></div><span>${c[g.v]}명</span>`).join("")}</div>
 ${REV?`<div class="qs"><p style="--c:${t.c};background:${t.c};color:#fff;font-size:2cqw">정답 ${t.t} ${t.s} — ${p.why}</p></div>`:""}<div class="qs">${q.length?q.map(r=>`<p style="font-size:1.85cqw">${esc(r.miss||"")}${(r.ev||[]).length?` <small>근거: ${esc([].concat(r.ev).join(", "))}</small>`:""}<small>${r.team?esc(r.team):idn(r)}</small></p>`).join(""):"<p>이 환자를 고른 모둠의 근거가 여기에 모여요</p>"}</div></div></div></div>`};
const dilemma=()=>{const a=rows().filter(r=>r.dil),k=(f,v)=>rows().filter(r=>r[f]===v).length,t2=rows().filter(r=>r.dil2).length;
 return {n:a.length,h:`<div class="stg dash"><h2>⚖️ 인공호흡기 1대, 우리 반의 선택</h2><p class="s">가상의 상황 · 정답은 없어요 — 카드를 누르면 이유를 모두 볼 수 있어요</p><div class="d3">${W.DIL.map(d=>{const n=k("dil",d.v),m=k("dil2",d.v),w=a.filter(r=>r.dil===d.v&&r.dil_why).slice(-2);return `<button data-d="${d.v}" style="--c:${d.c}"><div class="e">${d.e}</div><h3>${d.t}</h3><div class="ds">${d.s}</div><div class="num">${a.length?Math.round(n/a.length*100):0}<small>% · ${n}명</small></div>${t2?`<div class="chg">토의 뒤 ${m}명 ${m>n?"▲"+(m-n):m<n?"▼"+(n-m):"="}</div>`:""}<div class="qs">${w.map(r=>`<p>${esc(r.dil_why)}</p>`).join("")}</div></button>`}).join("")}</div></div>`}};
const reasons=v=>{const d=W.DIL.find(x=>x.v===v),a=rows().filter(r=>r.dil===v&&r.dil_why).slice(-7),c=rows().filter(r=>r.dil===v&&r.counter).slice(-2);return `<div class="stg dash"><h2>${d.e} 환자 ${d.v}를 고른 이유</h2><p class="s">${d.t.split(" · ")[1]} · ${d.s.replace(/<br>/g," · ")}</p><div class="qs" style="--c:${d.c}">${a.length?a.map(r=>`<p style="font-size:2.3cqw">${esc(r.dil_why)}<small>${idn(r)}</small></p>`).join(""):"<p>아직 이유가 없어요</p>"}${c.map(r=>`<p style="--c:#5B6475;font-size:2.1cqw">💬 반론: ${esc(r.counter)}</p>`).join("")}</div></div>`};
const gal=(kind,f,sort)=>()=>{const l=f().filter(r=>!HIDE.has(kind+idk(r)));l.sort(sort||((a,b)=>a.ban<b.ban?-1:a.ban>b.ban?1:a.no-b.no));return {n:l.length,kind,l}};
const tn=r=>parseInt(r.team)||99;
// 한 모둠에서 여러 명이 냈으면 그림이 있는 것, 그다음 최근 것 하나만 보여 준다
const posters=()=>{const m={};rows().filter(r=>r.rule).forEach(r=>{const k=r.team?(r.ban+r.team):idk(r),s=(im(r).poster?1e15:0)+(+new Date(r.at)||0);if(!m[k]||s>m[k].s)m[k]={s,r}});return Object.values(m).map(x=>x.r)};
const VW=[["🚑 릴레이",relay],["🪪 우리 반 의료팀",gal("badge",()=>rows().filter(r=>r.type||r.job||im(r).badge))],["❤️ 활력징후",vital],["🏷️ 트리아지 판정",triage],["⚖️ 딜레마 투표",dilemma],["📜 모둠 원칙 발표",gal("poster",posters,(a,b)=>tn(a)-tn(b))],["🗺️ 로드맵 발표",gal("road",()=>rows().filter(r=>r.r_job&&(r.now1||r.r_edu||r.r_work)))]];

document.body.innerHTML=`<div class="tbar"><h1>${W.title}</h1><span class="pl" id="code">수업 ${esc(CODE)}${DEMO?" · 예시":""}</span><span class="pl" id="upd"></span><span class="sp"></span><select id="ban" aria-label="반 고르기"></select><button id="rnd" class="hot">🎲 발표자 뽑기</button><button id="anon">번호 가리기</button><button id="unh">숨김 해제</button><button id="qrb">학생 QR</button><button id="re">새로고침</button><button id="fs">⛶ 전체 화면</button></div>
<div class="vw" id="vw"></div><div id="main"></div><div id="stage"><div id="sc" style="display:contents"></div><div class="ctl"><button id="pv">◀</button><span id="pos"></span><button id="nx">▶</button><button id="cl">👏 박수</button><button id="hi">🙈 숨기기</button><button id="ex">✕ 닫기</button></div></div>
<div id="mq"><div><h2>📱 활동지 들어가기</h2><div id="qr"></div><p id="qu"></p></div></div>`;

function render(){
 const D=VW.map(v=>v[1]()),bans=[...new Set(ROWS.map(r=>r.ban))].sort();
 $("ban").innerHTML=`<option value="">전체 ${ROWS.length}명</option>`+bans.map(b=>`<option value="${esc(b)}"${b===BAN?" selected":""}>${esc(b)}반</option>`).join("");
 $("vw").innerHTML=VW.map((v,i)=>`<button class="${i===V?"on":""}">${v[0]}<em>${D[i].n}</em></button>`).join("");
 [...$("vw").children].forEach((b,i)=>b.onclick=()=>{V=i;location.hash=i+1;render()});
 const d=D[V];LIST=d.l||[];$("rnd").style.display=d.l?"":"none";$("unh").style.display=HIDE.size?"":"none";
 const h=d.l?(d.l.length?`<div class="gal">${d.l.map((r,i)=>`<button data-i="${i}" aria-label="크게 보기" style="animation-delay:${Math.min(i,12)*.04}s">${E[d.kind](r,im(r))}</button>`).join("")}</div>`:'<div class="none">아직 도착한 작품이 없어요.<br>활동지에서 「저장하고 다음으로」를 누르면 여기에 나타나요.</div>'):`<div class="one">${d.h}</div>`;
 if(h!==last){$("main").innerHTML=h;last=h}   // 새 답안이 없으면 화면을 건드리지 않는다
}
let last="";
$("main").onclick=e=>{const t=e.target.closest("[data-i],[data-p],[data-d],[data-rev]");if(!t)return;const s=t.dataset;if("rev"in s){REV=!REV;return render()}if(s.i)return open(+s.i);if(s.p)show(()=>patient(+s.p));else show(()=>reasons(s.d))};
let DRAW=null,hid;
function show(f){DRAW=f;$("sc").innerHTML=f();$("stage").classList.add("on");const l=CUR>=0;["pv","nx","pos","hi","cl"].forEach(k=>$(k).style.display=l?"":"none")}
function open(i){if(!LIST.length)return;CUR=(i+LIST.length)%LIST.length;const r=LIST[CUR],k=VW[V][1]().kind;$("pos").textContent=`${CUR+1} / ${LIST.length}`;show(()=>E[k](r,im(r)))}
const close=()=>{$("stage").classList.remove("on");CUR=-1;render()};
const wake=()=>{$("stage").classList.add("mv");clearTimeout(hid);hid=setTimeout(()=>$("stage").classList.remove("mv"),2500)};
const clap=()=>{for(let i=0;i<36;i++){const s=document.createElement("div");s.className="cf";s.textContent=["👏","🎉","⭐","❤️","🎊"][i%5];s.style.left=Math.random()*98+"vw";s.style.animationDuration=2+Math.random()*2+"s";s.style.animationDelay=Math.random()*.6+"s";document.body.append(s);setTimeout(()=>s.remove(),4800)}};
const hideIt=()=>{if(CUR<0)return;HIDE.add(VW[V][1]().kind+idk(LIST[CUR]));ls.set(HK,JSON.stringify([...HIDE]));close()};
$("stage").onmousemove=wake;$("stage").onclick=e=>{if(e.target.closest("[data-rev]")){REV=!REV;$("sc").innerHTML=DRAW();return}if(e.target.id==="stage")close();wake()};
$("pv").onclick=()=>open(CUR-1);$("nx").onclick=()=>open(CUR+1);$("ex").onclick=close;$("cl").onclick=clap;$("hi").onclick=hideIt;
$("unh").onclick=()=>{HIDE.clear();ls.set(HK,"[]");render()};
$("rnd").onclick=()=>{if(!LIST.length)return;let n=0,k=12+Math.floor(Math.random()*LIST.length);const g=()=>{open(n);if(n++<k)setTimeout(g,60+n*n*1.1);else clap()};g()};
const full=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()};
$("fs").onclick=full;$("re").onclick=()=>load();$("ban").onchange=e=>{BAN=e.target.value;render()};$("anon").onclick=()=>{$("anon").textContent=document.body.classList.toggle("anon")?"번호 보이기":"번호 가리기"};
const stu=location.href.replace(/board\.html.*$/,"")+"?c="+encodeURIComponent(CODE);
$("qrb").onclick=()=>{$("qr").innerHTML="";if(window.QRCode)new QRCode($("qr"),{text:stu,width:420,height:420});$("qu").textContent=stu.replace(/^https?:\/\//,"");$("mq").classList.add("on")};$("mq").onclick=()=>$("mq").classList.remove("on");
document.onkeydown=e=>{const on=$("stage").classList.contains("on");if(e.key==="Escape"){$("mq").classList.remove("on");if(on)close()}if(/^f$/i.test(e.key)&&!e.ctrlKey)full();if(!on)return;
 if(CUR>=0){if(e.key==="ArrowRight"||e.key==="PageDown")open(CUR+1);if(e.key==="ArrowLeft"||e.key==="PageUp")open(CUR-1);if(e.key===" "){e.preventDefault();clap()}if(/^h$/i.test(e.key))hideIt()}};

async function load(){
 if(DEMO){const d=window.ER_DEMO(E);ROWS=d.rows;IMG=d.img;return render()}
 try{const j=await(await fetch(API+"?code="+encodeURIComponent(CODE)+"&t="+Date.now())).json(),R=[],G={};
  (j.rows||[]).forEach(x=>{let o;try{o=JSON.parse(x.json)}catch(e){return}if(!o||!o.ban||!o.no)return;if(!Array.isArray(o.tri))o.tri=[];if(o.img){const u=okImg(x.img);if(u)(G[idk(o)]=G[idk(o)]||{})[o.img]=u}else R.push({...o,at:x.at})});
  ROWS=R;IMG=G;$("upd").textContent="업데이트 "+new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"});if(!$("stage").classList.contains("on"))render()}
 catch(e){$("upd").textContent="불러오기 실패 — 인터넷 연결 확인";if(!ROWS.length)render()}}
V=Math.min(Math.max((parseInt(location.hash.slice(1))||1)-1,0),VW.length-1);
load();if(!DEMO)setInterval(load,20000);
})();
