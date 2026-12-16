// 모의 UN 전용 위젯. 고르기·미리보기·도장은 ../er/kit.js의 것을 그대로 쓴다.
(function(){const base=window.WS.widgets;
window.WS.widgets=function(T){
const {$,S,save,toast,esc,lab}=T,W=window.WS,E=window.ER,R=base(T),vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const on=[],ping=()=>{save();on.forEach(f=>f());document.dispatchEvent(new Event("input"))};   // 나라·입장이 바뀌면 다른 칸과 미리보기도 새로 그린다
const me=()=>E.NB(S.nat),need='<p class="tip">🏳️ 2번 화면에서 우리나라를 먼저 골라요.</p>',sh=n=>n.replace("사우디아라비아","사우디"),arr=(k,n=0)=>{if(!Array.isArray(S[k]))S[k]=Array(n).fill("");return S[k]};
const bind=id=>{const e=$(id);e.value=S[id]||"";e.oninput=()=>{S[id]=e.value;save()}};

// ---------- 책임 투표 → 기준 버튼으로 순위 뒤집기
R.resp=[it=>`<label>가장 책임이 큰 나라에 투표해요</label><div class="pk pk4 flg" id="rs_v">${["중국","미국","인도","사우디아라비아"].map(n=>`<button data-v="${n}" style="--c:${E.NB(n).c}">${E.flag(n)}<b>${sh(n)}</b></button>`).join("")}</div>
 <div id="rs_w" hidden><label>🔀 기준을 바꿔 볼까요? 버튼을 눌러요</label><div class="seg" id="rs_c">${W.CR.map((c,i)=>`<button data-i="${i}">${c.e}<br>${c.n}</button>`).join("")}</div><div class="race" id="rs_b"></div><p class="slv" id="rs_t"></p></div>`,it=>{
 let k=-1;const names=Object.keys(W.CR[0].d);$("rs_b").innerHTML=names.map(n=>`<div data-n="${n}">${E.flag(n)}<b>${sh(n)}</b><i style="--c:${E.NB(n).c}"></i><em></em></div>`).join("");
 const draw=()=>{[...$("rs_v").children].forEach(b=>b.classList.toggle("on",b.dataset.v===S.resp));$("rs_w").hidden=!S.resp;if(!S.resp)return;
  [...$("rs_c").children].forEach((b,i)=>b.classList.toggle("on",i===k));const d=k<0?null:W.CR[k].d,o=d?names.slice().sort((a,b)=>d[b]-d[a]):names;
  [...$("rs_b").children].forEach(e=>{const n=e.dataset.n,r=o.indexOf(n);e.style.top=r*44+"px";e.classList.toggle("my",n===S.resp);e.children[2].style.width=d?`calc((100% - 178px)*${d[n]/d[o[0]]})`:"0";e.children[3].textContent=d?d[n]+W.CR[k].u:"?"});
  $("rs_t").textContent=d?`${W.CR[k].n} 1위는 ${o[0]}! 내가 고른 ${S.resp}${E.josa(S.resp,"은","는")} ${o.indexOf(S.resp)+1}위`:"어느 기준부터 볼까요?"};
 [...$("rs_v").children].forEach(b=>b.onclick=()=>{S.resp=b.dataset.v;save();draw()});
 [...$("rs_c").children].forEach((b,i)=>b.onclick=()=>{k=i;vib(20);draw()});draw()}];

// ---------- 나라와 훈령
R.nation=[it=>`<label>우리 대표단의 나라</label><div class="pk pk4 flg" id="nat">${W.N.map(n=>`<button data-v="${n.n}" style="--c:${n.c}">${E.flag(n.n)}<b>${sh(n.n)}</b></button>`).join("")}</div>`,it=>{
 const bs=[...$("nat").children],d=()=>bs.forEach(b=>b.classList.toggle("on",b.dataset.v===S.nat));bs.forEach(b=>b.onclick=()=>{S.nat=S.team=b.dataset.v;vib(30);if(S.ban)$("who").textContent=`${S.ban}반 ${S.no}번 · ${S.team} ✎`;ping();d()});d()}];
const tbl=n=>`<table class="ord"><tr><th></th>${W.OPT.map(o=>`<th>${o[0]}<small>${o[1]}</small></th>`).join("")}</tr>${W.ART.map((a,i)=>`<tr><th>${a.n}<small>${a.t}</small></th>${[...n.a[i]].map(x=>`<td class="${{g:"g",o:"o",x:"x","-":""}[x]}">${{g:"🎯 목표",o:"🙂 가능",x:"🚨 금지","-":"–"}[x]}</td>`).join("")}</tr>`).join("")}</table>`;
R.order=[it=>`<div id="order"></div>`,it=>{let open=!!S.order_seen;const d=()=>{const n=me();$("order").innerHTML=!n?need:!open?`<button class="env" id="od_o"><span>✉️</span><b>본국 훈령 도착</b><small>${sh(n.n)} 대표단만 열어 보세요</small></button>`:
  `<div class="odr" style="--c:${n.c}"><div class="oh">${E.flag(n.n)}<div><b>${n.n}</b><small>${n.en}</small></div><em>본국 훈령</em></div><div class="os"><span>1인당<b>${n.per}</b></span><span>한 해<b>${n.yr}</b></span>${n.cum?`<span>누적<b>${n.cum}</b></span>`:"<span>인구<b>약 1만 명</b></span>"}</div><ul>${n.p.map(x=>`<li>${x}</li>`).join("")}</ul>${tbl(n)}<p><b>🎁 양보 카드</b> ${n.give}</p><p><b>🎤 연설 힌트</b> “${n.hint}”</p><p class="tip">🚨 금지(레드라인)를 넘는 결의안에는 반대표! – 표시는 대표단이 판단해요.</p></div>`;
  const o=$("od_o");if(o)o.onclick=()=>{open=true;S.order_seen=1;vib([40,60,40]);save();d()}};let was=S.nat;on.push(()=>{if(S.nat!==was){was=S.nat;open=false;S.order_seen=0}d()});d()}];

// ---------- 조항별 A·B·C 버튼 + 본국의 반응 (입장문 pos · 협상 뒤 pos2 · 결의안 res)
R.stance=[it=>(it.label?lab(it):"")+`<div id="${it.id}"></div>`,it=>{
 if(it.why)arr(it.id+"_why",3);
 const d=()=>{const n=me(),v=S[it.id]||(it.from&&S[it.from])||[],old=it.from?S[it.from]||[]:null;if(!n&&it.id!=="reso"){$(it.id).innerHTML=need;return}
  const st=v.map((x,i)=>x&&n?n.a[i]["ABC".indexOf(x)]:""),red=st.includes("x"),cnt=v.filter(Boolean).length,pt=st.reduce((a,x)=>a+({g:2,o:1}[x]||0),0);
  $(it.id).innerHTML=W.ART.map((a,i)=>`<div class="sa"><h4>${a.e} ${a.n} <span>${a.t}</span>${old&&old[i]&&v[i]&&old[i]!==v[i]?`<em>${old[i]} → ${v[i]} 움직였어요!</em>`:""}</h4><div class="abc">${W.OPT.map((o,j)=>`<button data-i="${i}" data-v="${o[0]}" style="--c:${o[2]}" class="${v[i]===o[0]?"on":""}" aria-pressed="${v[i]===o[0]}"><b>${o[0]}</b><small>${a.o[j]}</small></button>`).join("")}</div>
   ${st[i]?`<p class="rx ${st[i]==="x"?"x":""}">${{g:"🎯 본국이 바라던 안이에요!",o:"🙂 받아들일 수 있는 안이에요",x:"🚨 삐— 레드라인! 본국이 절대 안 된다고 했어요","-":"🤔 훈령에 없는 안 — 대표단이 판단해요"}[st[i]]}</p>`:""}${it.why?`<input data-w="${i}" maxlength="50" placeholder="이유 (우리나라의 상황 · 근거)" value="${esc(S[it.id+"_why"][i])}">`:""}</div>`).join("")
   +(n?`<div class="mood ${red?"x":""}"><span>${red?"😡":cnt<3?"📡":pt>=5?"🤩":pt>=3?"😀":"😐"}</span><div><b>${sh(n.n)} 본국의 반응</b><small>${red?"레드라인을 넘었어요. 이대로면 반대표를 던져야 해요!":cnt<3?"세 조항을 모두 고르면 반응이 와요":pt>=5?"대단해요! 원하던 것을 거의 다 얻었어요":pt>=3?"좋아요. 서로 조금씩 양보한 안이에요":"아쉽지만 받아들일 수는 있어요"}</small><div class="mb"><i style="width:${red?100:pt/6*100}%"></i></div></div></div>`:"")
   +(it.from&&!S[it.id]?`<button class="btn w full" data-keep>👍 바꾸지 않고 그대로 가기</button>`:"");
  $(it.id).querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const a=S[it.id]=v.length?v.slice():["","",""];a[+b.dataset.i]=b.dataset.v;vib(n&&n.a[+b.dataset.i]["ABC".indexOf(b.dataset.v)]==="x"?[90,50,90]:20);ping()});
  $(it.id).querySelectorAll("[data-w]").forEach(e=>e.oninput=()=>{S[it.id+"_why"][+e.dataset.w]=e.value;save()});
  const k=$(it.id).querySelector("[data-keep]");if(k)k.onclick=()=>{if(!S[it.from])return toast("3번 화면에서 입장을 먼저 정해요");S[it.id]=S[it.from].slice();ping()}};
 on.push(d);d()}];

// ---------- 기조연설: 시작 문장 · 시간 막대 · 45초 프롬프터
R.speech=[it=>[["sp1","① 장면이나 숫자로 열기","듣는 사람이 고개를 들게"],["sp2","② 요구를 또렷하게","조항 번호와 안을 꼭 말하기"],["sp3","③ 제안으로 끝내기","손잡을 나라 부르기"]].map(([id,a,b],i)=>`<label>${a} <span class="tip">(${b})</span></label><textarea id="${id}" maxlength="110"></textarea><button class="stb" data-s="${i}">✨ 시작 문장 넣기</button>`).join("")
 +`<div class="tmb"><b id="sp_t"></b><div><i id="sp_i"></i><u></u></div></div><button class="btn o full" id="sp_go">🎬 프롬프터로 45초 연습하기</button><div id="prm" role="dialog" aria-modal="true"><div class="rg" id="pr_r"><b id="pr_c">45</b></div><div class="pt" id="pr_t"></div><div class="row2"><button class="btn w" id="pr_x">닫기</button><button class="btn o" id="pr_g">시작</button></div></div>`,it=>{
 const ids=["sp1","sp2","sp3"],k=[0,0,0],gauge=()=>{const c=ids.reduce((a,x)=>a+[...(S[x]||"")].length,0)+35,s=Math.round(c/200*45);$("sp_t").textContent=c<40?"문장을 쓰면 예상 시간이 나와요":`예상 ${s}초 ${s>50?"— 조금 길어요, 한 문장을 줄여요":s<25?"— 근거를 한 줄 더해요":"— 딱 좋아요!"}`;$("sp_i").style.width=Math.min(100,s/60*100)+"%";$("sp_i").className=s>50?"x":""};
 ids.forEach(id=>{bind(id);const o=$(id).oninput;$(id).oninput=()=>{o();gauge()}});
 const start=[()=>{const n=me();return [`우리나라 ${n.n}의 1인당 배출량은 ${n.per}입니다. `,S.stat?`여러분, ${S.stat}. 이 숫자를 기억해 주십시오.`:"",n.hint+" "]},
  ()=>{const p=S.pos||[],w=S.pos_why||[];return [0,1,2].filter(i=>p[i]).map(i=>`그래서 ${W.ART[i].n}는 ${p[i]}안을 지지합니다. ${w[i]?"이유는 이렇습니다. "+w[i]:"왜냐하면 "}`)},
  ()=>["같은 처지의 나라들에 제안합니다. 우리와 함께 ","우리도 한 걸음 양보하겠습니다. 대신 ","오늘 이 자리에서 "]];
 document.querySelectorAll(".stb").forEach(b=>b.onclick=()=>{const i=+b.dataset.s;if(!me())return toast("2번 화면에서 우리나라를 먼저 골라요");const l=start[i]().filter(Boolean);if(!l.length)return toast("3번 화면에서 조항별 입장을 먼저 골라요");
  const cur=(S[ids[i]]||"").trim();if(cur&&!l.some(x=>x.trim()===cur))return toast("이미 쓴 문장이 있어요. 지우면 시작 문장을 넣어 줄게요");const t=l[k[i]++%l.length];$(ids[i]).value=S[ids[i]]=t;b.textContent="🔄 다른 시작 문장";ping();gauge();$(ids[i]).focus()});
 let t0=0,tm;const stop=()=>{clearInterval(tm);t0=0;$("pr_g").textContent="시작"},ring=s=>{$("pr_c").textContent=Math.max(0,Math.ceil(45-s));$("pr_r").style.setProperty("--p",Math.min(100,s/45*100))};
 $("sp_go").onclick=()=>{if(!S.sp1)return toast("첫 문장부터 써 볼까요?");$("pr_t").innerHTML=["존경하는 의장님, 그리고 각국 대표 여러분.",S.sp1,S.sp2,S.sp3,"감사합니다."].filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join("");ring(0);$("prm").classList.add("on")};
 $("pr_x").onclick=()=>{stop();$("prm").classList.remove("on")};
 $("pr_g").onclick=()=>{if(t0){const s=Math.round((Date.now()-t0)/1000);stop();S.sp_sec=s;save();return toast(`${s}초! ${s>47?"조금만 줄여 볼까요?":s<30?"천천히, 또박또박 읽어 봐요":"딱 좋아요 👏"}`)}t0=Date.now();$("pr_g").textContent="끝!";tm=setInterval(()=>{const s=(Date.now()-t0)/1000;ring(s);if(s>=45&&s<45.3)vib([120,60,120])},200)};
 on.push(gauge);gauge()}];

// ---------- 연설 듣기: 누를 때마다 ○ → △ → ★
const MK=["","○","△","★"],MC={"○":"비슷해요","△":"달라요","★":"꼭 설득!"};
R.hear=[it=>`<p class="tip">○ 입장이 비슷한 나라 · △ 다른 나라 · ★ 꼭 설득할 나라</p><div class="hr" id="hear"></div>`,it=>{if(!S.hear||typeof S.hear!=="object")S.hear={};
 const d=()=>{$("hear").innerHTML=W.N.filter(n=>n.n!==S.nat).map(n=>{const m=S.hear[n.n]||"";return `<button data-n="${n.n}" class="m${MK.indexOf(m)}">${E.flag(n.n)}<b>${sh(n.n)}</b><i>${m||"?"}</i><small>${MC[m]||"눌러서 표시"}</small></button>`}).join("");
  [...$("hear").children].forEach(b=>b.onclick=()=>{const n=b.dataset.n;S.hear[n]=MK[(MK.indexOf(S.hear[n]||"")+1)%4];S.hear_s=W.N.filter(x=>S.hear[x.n]).map(x=>x.n+S.hear[x.n]).join(" ");vib(15);save();d()})};on.push(d);d()}];

// ---------- 협상 기록: 버튼 세 번 + 악수
const GIVE=["제1조","제2조","제3조","제4조"];
R.deal=[it=>`<label>누구와 약속했나요?</label><div class="pk pk4 flg sm" id="dl_n"></div><label>🎁 우리가 양보한 것</label><div class="chips" id="dl_g"></div><label>💎 우리가 얻은 것</label><div class="chips" id="dl_t"></div><button class="btn o full" id="dl_ok">🤝 악수하고 기록하기</button><div id="dl_l"></div>`,it=>{
 arr("deals");let n="",g="",t="";const d=()=>{$("dl_n").innerHTML=W.N.filter(x=>x.n!==S.nat).map(x=>`<button data-v="${x.n}" class="${n===x.n?"on":""}" style="--c:${x.c}">${E.flag(x.n)}<b>${sh(x.n)}</b></button>`).join("");
  $("dl_g").innerHTML=GIVE.concat("없음").map(x=>`<button class="${g===x?"on":""}">${x}</button>`).join("");$("dl_t").innerHTML=GIVE.concat("찬성표").map(x=>`<button class="${t===x?"on":""}">${x}</button>`).join("");
  $("dl_l").innerHTML=S.deals.map((x,i)=>`<div class="dl">${E.flag(x[0])}<p><b>${esc(x[0])}</b>양보 ${esc(x[1])} ↔ 얻음 ${esc(x[2])}</p><button data-x="${i}" aria-label="지우기">✕</button></div>`).join("");
  [...$("dl_n").children].forEach(b=>b.onclick=()=>{n=b.dataset.v;d()});[...$("dl_g").children].forEach(b=>b.onclick=()=>{g=b.textContent;d()});[...$("dl_t").children].forEach(b=>b.onclick=()=>{t=b.textContent;d()});
  $("dl_l").querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{S.deals.splice(+b.dataset.x,1);save();d()})};
 $("dl_ok").onclick=()=>{if(!n||!g||!t)return toast("나라, 양보한 것, 얻은 것을 모두 눌러요");if(S.deals.length>=6)return toast("약속은 6개까지 기록할 수 있어요");S.deals.push([n,g,t]);vib([30,40,30]);toast(`🤝 ${n}${E.josa(n,"과","와")} 악수했어요!`);n=g=t="";save();d()};on.push(d);d()}];

// ---------- 속보 (수업용 가상 뉴스)
R.news=[it=>`<div id="nw"></div>`,it=>{const d=()=>{$("nw").innerHTML=S.news_seen?`<div class="nws on"><b>🚨 BREAKING NEWS</b><h3>초대형 사이클론, 남태평양 섬나라 강타</h3><p>투발루 수도 푸나푸티 절반 침수 · 주민 긴급 대피 — 국제 사회에 지원 호소</p><p class="tel">📠 본국의 긴급 전문: “국제 여론이 '빠른 합의'를 요구하고 있다. <b>조항 1개에서 한 단계 양보</b>해도 좋다.”</p><small>※ 수업을 위해 만든 가상 뉴스입니다</small></div>`:`<button class="nws" id="nw_b"><b>🚨 속보 대기 중</b><span>선생님이 신호하면 누르세요</span></button>`;
 const b=$("nw_b");if(b)b.onclick=()=>{S.news_seen=1;vib([150,80,150,80,150]);save();d()}};d()}];

// ---------- 공동 제안국 · 표결
R.spons=[it=>lab(it)+`<div class="pk pk4 flg" id="spons">${W.N.map(n=>`<button data-v="${n.n}" style="--c:${n.c}">${E.flag(n.n)}<b>${sh(n.n)}</b></button>`).join("")}</div>`,it=>{arr("spons");const bs=[...$("spons").children],d=()=>bs.forEach(b=>b.classList.toggle("on",S.spons.includes(b.dataset.v)));
 bs.forEach(b=>b.onclick=()=>{const v=b.dataset.v;S.spons=S.spons.includes(v)?S.spons.filter(x=>x!==v):S.spons.concat(v);vib(15);ping();d()});d()}];
const VT=[["찬성","👍","이 결의안을 지지합니다","#1FA463"],["반대","👎","레드라인을 넘었습니다","#D93A2B"],["기권","✋","찬성도 반대도 어렵습니다","#E0A800"]];
R.vote=[it=>[1,2].map(k=>`<div class="vb"><label>🗳️ 결의안 ${k}호</label><div class="v3" id="v${k}">${VT.map(([v,e,s,c])=>`<button data-v="${v}" style="--c:${c}"><span>${e}</span><b>${v}</b><small>${s}</small></button>`).join("")}</div><button class="btn full" data-send data-stay>📮 ${k}호 투표함에 넣기</button></div>`).join("")+`<div id="vt_o"></div>`,it=>{
 const d=()=>{[1,2].forEach(k=>[...$("v"+k).children].forEach(b=>b.classList.toggle("on",S["v"+k]===b.dataset.v)));const n=me();$("vt_o").innerHTML=n?`<label>📄 던지기 전에 — ${sh(n.n)} 훈령 확인</label>${tbl(n)}`:need};
 [1,2].forEach(k=>[...$("v"+k).children].forEach(b=>b.onclick=()=>{S["v"+k]=b.dataset.v;vib(30);save();d()}));on.push(d);d()}];
return R}})();
