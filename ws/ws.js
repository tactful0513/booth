// 바로교육 웹 활동지 공용 엔진 — 수업별 cfg.js의 window.WS 설정으로 학생 화면을 만든다.
// 저장: 기기(localStorage) + 구글 시트(Apps Script, 수업코드|반|번호가 같으면 최신 내용으로 덮어씀). 선생님 화면은 board.html.
(function(){
const W=window.WS,API=W.api||"https://script.google.com/macros/s/AKfycbxyReqZUc3o6bZoR0HqrM5BaeHFM8tyLjgIRcJSzu1ym12ITjPUBRYZzrvZ74H0n75w/exec";
const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search);
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
if(Q.get("c"))ls.set(W.app+"_code",Q.get("c"));
const CODE=ls.get(W.app+"_code")||W.code,K=W.app+"_state_"+CODE;
let S={};try{S=JSON.parse(ls.get(K)||"{}")}catch(e){}
// ?s=3 → 3단계부터 열기 · ?shot → 예시 답안으로 채운 화면(교안 캡처용, 저장하지 않음)
const SHOT=Q.has("shot");if(SHOT)S={...((W.board||{}).demo||[{}])[0]};
const save=()=>SHOT||ls.set(K,JSON.stringify(S));
let tt;const toast=m=>{const t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(tt);tt=setTimeout(()=>t.style.display="none",2600)};
document.title=W.title.replace(/^\S+\s/,"");
// ---------- 화면 틀
const R={};  // 위젯 종류별 [html 만들기, 연결하기]
const H=[`<header><div><div class="top"><h1>${W.title}</h1><span class="pill" id="who"></span></div><p>${W.sub}</p></div></header>`,
 `<nav class="nav" id="nav">${W.steps.map(s=>`<button>${s.nav}</button>`).join("")}</nav><main>`];
const lab=it=>it.label?`<label>${it.label}${it.tip?` <span class="tip">(${it.tip})</span>`:""}</label>`:"";
R.html=[it=>it.html];
R.text=[it=>lab(it)+`<input id="${it.id}" maxlength="${it.max||60}" placeholder="${esc(it.ph||"")}">`,it=>bind(it.id)];
R.area=[it=>lab(it)+`<textarea id="${it.id}" placeholder="${esc(it.ph||"")}"${it.rows?` style="min-height:${it.rows*26}px"`:""}></textarea>`,it=>bind(it.id)];
R.fill=[it=>`<div class="card yel"><div class="fill">${it.pre||""} <input id="${it.id}" maxlength="${it.max||60}" placeholder="${esc(it.ph||"")}"> ${it.post||""}</div></div>`,it=>bind(it.id)];
function bind(id){$(id).value=S[id]||"";$(id).oninput=()=>{S[id]=$(id).value;save()}}
R.chips=[it=>lab(it)+`<div class="chips" id="${it.id}">${it.opts.map(o=>`<button>${esc(o)}</button>`).join("")}</div>`,it=>{
 const bs=[...$(it.id).children],cur=()=>it.multi?(S[it.id]||[]):[S[it.id]],draw=()=>bs.forEach(b=>b.classList.toggle("on",cur().includes(b.textContent)));
 bs.forEach(b=>b.onclick=()=>{const v=b.textContent;if(it.multi){let a=S[it.id]||[];a=a.includes(v)?a.filter(x=>x!==v):a.concat(v);if(it.max&&a.length>it.max)return toast(`최대 ${it.max}개까지 고를 수 있어요`);S[it.id]=a}else S[it.id]=v;save();draw()});draw()}];
R.slider=[it=>lab(it)+`<div class="sl"><span>${it.l}</span><input type="range" id="${it.id}" min="0" max="100" step="5"><span>${it.r}</span></div><p class="slv" id="${it.id}_v"></p>`,it=>{
 const e=$(it.id),d=()=>$(it.id+"_v").textContent=S[it.id]==null?"막대를 움직여 내 생각의 위치를 정해요":(S[it.id]==50?"딱 중간 (50)":S[it.id]<50?`${it.l} 쪽 (${100-S[it.id]})`:`${it.r} 쪽 (${S[it.id]})`);
 e.value=S[it.id]==null?50:S[it.id];e.oninput=()=>{S[it.id]=+e.value;save();d()};d()}];
R.ox=[it=>lab(it)+`<div id="${it.id}"></div><p class="qp" id="${it.id}_p"></p>`,it=>{
 S[it.id]=S[it.id]||[];const draw=()=>{$(it.id).innerHTML=it.qs.map(([q,a,x],i)=>{const v=S[it.id][i];return `<div class="q"><p><b>${i+1}.</b> ${q}</p><div class="oxb">${["O","X"].map(c=>`<button data-i="${i}" data-c="${c}" class="${v===c?(c===a?"ok":"no"):""}">${c}</button>`).join("")}</div>${v?`<div class="ex">${v===a?"⭕ 정답!":"❌ 아쉬워요!"} 정답은 <b>${a}</b> — ${x}</div>`:""}</div>`}).join("");
  $(it.id).querySelectorAll("button").forEach(b=>b.onclick=()=>{if(S[it.id][+b.dataset.i])return;S[it.id][+b.dataset.i]=b.dataset.c;save();draw()});
  const n=S[it.id].filter(Boolean).length,ok=it.qs.filter((q,i)=>S[it.id][i]===q[1]).length;$(it.id+"_p").textContent=n<it.qs.length?`${n} / ${it.qs.length} 문제`:`${it.qs.length}문제 중 ${ok}개 정답! ${ok===it.qs.length?"🏆 완벽해요":ok>=it.qs.length*0.6?"👍 훌륭해요":"🙂 지금부터 알아 가면 돼요"}`};draw()}];
R.scale=[it=>lab(it)+`<div id="${it.id}"></div><p class="qp" id="${it.id}_p"></p><div class="card" id="${it.id}_r" style="display:none"></div>`,it=>{
 const ks=Object.keys(it.types),n=it.qs.length;if(!Array.isArray(S[it.id])||S[it.id].length!==n)S[it.id]=Array(n).fill(null);
 $(it.id).innerHTML=it.qs.map((t,i)=>`<div class="q"><p><b>${i+1}.</b> ${t}</p><div class="sc">${it.sc.map((s,v)=>`<button data-i="${i}" data-v="${v}" class="${S[it.id][i]===v?"on":""}">${v}<small>${s}</small></button>`).join("")}</div></div>`).join("");
 const res=()=>{const a=S[it.id],d=a.filter(v=>v!==null).length;$(it.id+"_p").textContent=d<n?`${d} / ${n} 문항 — 모두 답하면 결과가 나와요`:`${n} / ${n} 문항 완료!`;
  if(d<n){S[it.id+"_type"]="";save();$(it.id+"_r").style.display="none";return}
  const sc=ks.map((k,c)=>a.reduce((x,v,i)=>x+(i%ks.length===c?v:0),0)),mx=Math.max(...sc),top=ks.filter((k,i)=>sc[i]===mx),full=n/ks.length*(it.sc.length-1);
  S[it.id+"_type"]=top.map(k=>it.types[k].n).join(" · ");S[it.id+"_sc"]=sc;save();
  $(it.id+"_r").innerHTML=`<label style="margin-top:0">🎉 ${it.rt||"나의 대표 유형"}</label>`+top.map(k=>{const t=it.types[k];return `<div class="ty" style="border-left:6px solid ${t.c}"><h3 style="color:${t.c}">${t.e||""} ${t.n}</h3><p>${t.d}</p>${(t.s||[]).map(x=>`<span class="tg" style="color:${t.c}">${x}</span>`).join("")}${t.j?`<p class="tip" style="margin-top:6px">${t.j}</p>`:""}</div>`}).join("")
   +`<div class="bars">${ks.map((k,i)=>`<span style="color:${it.types[k].c}">${it.types[k].n}</span><div><i style="width:${sc[i]/full*100}%;background:${it.types[k].c}"></i></div><span>${sc[i]}점</span>`).join("")}</div>`;
  $(it.id+"_r").style.display="block"};
 $(it.id).querySelectorAll("button").forEach(b=>b.onclick=()=>{S[it.id][+b.dataset.i]=+b.dataset.v;b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));res()});res()}];
// 꺾은선 그래프 + 미래 예측: data [[x,y]…], 학생이 target 연도 값을 예측 → 전체 추세·최근 추세 직선 연장과 비교
R.chart=[it=>lab(it)+`<div class="ch" id="${it.id}_c"></div><p class="tip">${it.src||""}</p>${it.q?`<label>${it.q}</label><textarea id="${it.id}_a" placeholder="${esc(it.qph||"")}"></textarea>`:""}
 <label>🔮 ${it.target}년에는 얼마가 될까요? 막대를 움직여 예측해요</label><div class="sl"><span>${it.min}</span><input type="range" id="${it.id}" min="${it.min}" max="${it.max}" step="${it.step}"><span>${it.max}</span></div>
 <p class="slv" id="${it.id}_v"></p><button class="btn o full" id="${it.id}_b">📈 데이터의 추세선과 비교하기</button><div class="ex" id="${it.id}_x" style="display:none"></div>`,it=>{
 const d=it.data,fit=a=>{const n=a.length,mx=a.reduce((s,p)=>s+p[0],0)/n,my=a.reduce((s,p)=>s+p[1],0)/n,b=a.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/a.reduce((s,p)=>s+(p[0]-mx)**2,0);return x=>my+b*(x-mx)};
 const f1=fit(d),f2=fit(d.slice(-(it.recent||3))),p1=f1(it.target),p2=f2(it.target),r=v=>(+v).toFixed(it.dp==null?1:it.dp);
 const draw=()=>{const X0=d[0][0],X1=it.target,ys=d.map(p=>p[1]).concat(S[it.id+"_seen"]?[p1,p2]:[],S[it.id]!=null?[S[it.id]]:[]),Y0=Math.min(...ys,it.min),Y1=Math.max(...ys,it.max);
  const px=x=>44+(x-X0)/(X1-X0)*296,py=y=>170-(y-Y0)/(Y1-Y0)*150,ln=(f,c)=>`<line x1="${px(d[0][0])}" y1="${py(f(d[0][0]))}" x2="${px(X1)}" y2="${py(f(X1))}" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/>`;
  $(it.id+"_c").innerHTML=`<svg viewBox="0 0 360 200" role="img" aria-label="${esc(it.label||"그래프")}">${[0,.25,.5,.75,1].map(k=>{const y=Y0+(Y1-Y0)*k;return `<line x1="44" x2="340" y1="${py(y)}" y2="${py(y)}" stroke="#E2E7F0"/><text x="38" y="${py(y)+4}" text-anchor="end" font-size="10" fill="#5B6475">${r(y)}</text>`}).join("")}
   <rect x="${px(d[d.length-1][0])}" y="20" width="${px(X1)-px(d[d.length-1][0])}" height="150" fill="#FFF8E1"/><text x="${(px(d[d.length-1][0])+px(X1))/2}" y="32" text-anchor="middle" font-size="10" fill="#B8860B">미래</text>
   ${S[it.id+"_seen"]?ln(f1,"#8A94A6")+ln(f2,"#E03B3B"):""}<polyline fill="none" stroke="#1554CA" stroke-width="3" points="${d.map(p=>px(p[0])+","+py(p[1])).join(" ")}"/>
   ${d.map(p=>`<circle cx="${px(p[0])}" cy="${py(p[1])}" r="4" fill="#1554CA"/>`).join("")}${d.filter((p,i)=>i%2===(d.length-1)%2).map(p=>`<text x="${px(p[0])}" y="188" text-anchor="middle" font-size="10" fill="#5B6475">${p[0]}</text>`).join("")}
   <text x="${px(X1)}" y="188" text-anchor="middle" font-size="10" font-weight="700" fill="#FF6B35">${X1}</text>${S[it.id]!=null?`<circle cx="${px(X1)}" cy="${py(S[it.id])}" r="7" fill="#FF6B35" stroke="#fff" stroke-width="2"/>`:""}<text x="44" y="14" font-size="10" fill="#5B6475">${it.unit}</text></svg>`;
  $(it.id+"_v").textContent=S[it.id]==null?"아직 예측하지 않았어요":`내 예측: ${r(S[it.id])}${it.u2||""} (주황 점)`;
  if(S[it.id+"_seen"]){$(it.id+"_x").style.display="block";$(it.id+"_x").innerHTML=`<b>회색 점선</b> 전체 기간의 추세가 이어지면 → <b>${r(p1)}${it.u2||""}</b><br><b>빨간 점선</b> 최근 추세가 이어지면 → <b>${r(p2)}${it.u2||""}</b><br>내 예측 <b>${r(S[it.id])}${it.u2||""}</b>${it.note?"<br><br>"+it.note:""}`}};
 const e=$(it.id);e.value=S[it.id]==null?(it.min+it.max)/2:S[it.id];e.oninput=()=>{S[it.id]=+e.value;save();draw()};
 $(it.id+"_b").onclick=()=>{if(S[it.id]==null)return toast("먼저 막대를 움직여 예측해 보세요");S[it.id+"_seen"]=1;save();draw()};if(it.q)bind(it.id+"_a");draw()}];
// 예산 안에서 고르기 + 시험: items [{n,e,c,d,s:{stat:점수}}], stats [[key,이름]], tests [{n,e,need:{stat:기준},win,lose}]
R.shop=[it=>lab(it)+`<div class="bud" id="${it.id}_b"></div><div class="shop" id="${it.id}"></div><div class="gau" id="${it.id}_g"></div>${it.tests?`<button class="btn o full" id="${it.id}_t">${it.tbtn||"⚡ 시험해 보기"}</button><div id="${it.id}_r"></div>`:""}`,it=>{
 S[it.id]=S[it.id]||[];const sel=()=>it.items.filter(x=>S[it.id].includes(x.n)),cost=()=>sel().reduce((a,x)=>a+x.c,0),stat=k=>sel().reduce((a,x)=>a+((x.s||{})[k]||0),0);
 const mx=k=>it.smax||Math.max(...it.tests?it.tests.map(t=>t.need[k]||0):[0],6)+2;
 const draw=()=>{const c=cost();$(it.id+"_b").innerHTML=`<b>${it.bl||"예산"}</b> <span class="${c>it.budget?"over":""}">${c} / ${it.budget}${it.unit}</span><div><i style="width:${Math.min(100,c/it.budget*100)}%"></i></div>`;
  $(it.id).innerHTML=it.items.map((x,i)=>`<button data-i="${i}" class="${S[it.id].includes(x.n)?"on":""}"><span>${x.e}</span><b>${x.n}</b><em>${x.c}${it.unit}</em><small>${x.d}</small></button>`).join("");
  $(it.id).querySelectorAll("button").forEach(b=>b.onclick=()=>{const x=it.items[+b.dataset.i];if(S[it.id].includes(x.n))S[it.id]=S[it.id].filter(n=>n!==x.n);else{if(cost()+x.c>it.budget)return toast(`${it.bl||"예산"}이 부족해요! 다른 것을 빼고 골라 보세요`);S[it.id].push(x.n)}S[it.id+"_res"]="";save();draw()});
  $(it.id+"_g").innerHTML=it.stats.map(([k,n])=>`<span>${n}</span><div><i style="width:${Math.min(100,stat(k)/mx(k)*100)}%"></i></div><em>${stat(k)}${it.tests&&it.tword?"/"+Math.max(...it.tests.map(t=>t.need[k]||0)):""}</em>`).join("");
  if(it.tests)$(it.id+"_r").innerHTML=S[it.id+"_res"]||""};
 if(it.tests)$(it.id+"_t").onclick=()=>{if(!S[it.id].length)return toast("먼저 하나 이상 골라 보세요");let ok=0;
  const h=it.tests.map(t=>{const pass=Object.keys(t.need).every(k=>stat(k)>=t.need[k]);ok+=pass;return `<div class="ex ${pass?"win":"lose"}"><b>${t.e} ${t.n}</b> — ${pass?"✅ "+t.win:(it.lico||"💥")+" "+t.lose}</div>`}).join("");
  S[it.id+"_ok"]=ok;S[it.id+"_res"]=h+`<p class="qp">${it.tests.length}개 ${it.tword||"시험"} 중 ${ok}개 통과 ${ok===it.tests.length?"🏆":""}</p>`;save();draw()};draw()}];
R.draw=[it=>lab(it)+`<div class="dr" id="${it.id}_c">${it.empty||"버튼을 눌러 카드를 뽑아요"}</div><button class="btn w full" id="${it.id}">${it.btn||"🎴 카드 뽑기"}</button>`,it=>{
 const show=()=>{if(S[it.id])$(it.id+"_c").innerHTML=`<b>${esc(S[it.id])}</b>`};$(it.id).onclick=()=>{let c;do c=it.cards[Math.floor(Math.random()*it.cards.length)];while(c===S[it.id]&&it.cards.length>1);S[it.id]=c;save();show()};show()}];
R.flash=[it=>lab(it)+`<div id="${it.id}"></div><button class="btn o full" id="${it.id}_t">🧠 안 보고 꺼내기 테스트</button><div id="${it.id}_q"></div>`,it=>{
 const n=it.n||5;if(!Array.isArray(S[it.id]))S[it.id]=Array.from({length:n},()=>["",""]);
 $(it.id).innerHTML=S[it.id].map((c,i)=>`<div class="fc"><b>${i+1}</b><input data-i="${i}" data-j="0" placeholder="앞면: 질문 (예: 망각곡선을 만든 사람은?)" value="${esc(c[0])}"><input data-i="${i}" data-j="1" placeholder="뒷면: 답" value="${esc(c[1])}"></div>`).join("");
 $(it.id).querySelectorAll("input").forEach(e=>e.oninput=()=>{S[it.id][+e.dataset.i][+e.dataset.j]=e.value;save()});
 $(it.id+"_t").onclick=()=>{const cs=S[it.id].filter(c=>c[0].trim()&&c[1].trim());if(cs.length<2)return toast("카드를 2장 이상 만들어 주세요");let i=0,ok=0;const q=$(it.id+"_q");
  const next=()=>{if(i>=cs.length){S[it.id+"_ok"]=ok+"/"+cs.length;save();q.innerHTML=`<div class="ex win"><b>${cs.length}장 중 ${ok}장 성공!</b> 틀린 카드는 내일 한 번 더 — 그게 '간격 반복'이에요.</div>`;return}
   q.innerHTML=`<div class="dr"><small>${i+1} / ${cs.length}</small><b>${esc(cs[i][0])}</b><p id="fa" style="visibility:hidden">${esc(cs[i][1])}</p></div><button class="btn full" id="fs">답 떠올렸으면 → 뒤집기</button>`;
   $("fs").onclick=()=>{$("fa").style.visibility="visible";$("fs").outerHTML=`<div class="row2"><button class="btn g" id="fo">⭕ 맞혔어요</button><button class="btn w" id="fx">❌ 틀렸어요</button></div>`;$("fo").onclick=()=>{ok++;i++;next()};$("fx").onclick=()=>{i++;next()}}};next()}}];
// AI 심사: W.ai(Apps Script 프록시 주소)로 it.fields의 답을 보내 {tests:[{n,pass,why}],sum,q:[]}를 받는다. 주소가 없거나 실패하면 it.tests 기준으로 서로 심사한다.
R.ai=[it=>lab(it)+`<div class="ex">${it.tests.map(t=>`<div><b>${t.e} ${t.n}</b> — ${t.q}</div>`).join("")}</div><button class="btn o full" id="${it.id}_t"></button><div id="${it.id}_r"></div>`,it=>{
 const mx=it.max||3,b=$(it.id+"_t"),used=()=>S[it.id+"_n"]||0;
 const draw=()=>{const r=S[it.id];b.textContent=!W.ai?"🤝 옆 모둠과 서로 심사해요":used()>=mx?"AI 심사를 모두 썼어요":`${it.btn||"🤖 AI 심사 받기"} (${mx-used()}번 남음)`;b.disabled=!W.ai||used()>=mx;
  $(it.id+"_r").innerHTML=!r?"":r.tests.map((t,i)=>`<div class="ex ${t.pass?"win":"lose"}"><b>${(it.tests[i]||{}).e||""} ${esc(t.n)}</b> — ${t.pass?"✅":"💡"} ${esc(t.why)}</div>`).join("")+`<div class="ex"><b>🧑‍⚖️ 총평</b> — ${esc(r.sum)}${(r.q||[]).map(q=>`<div>❓ ${esc(q)}</div>`).join("")}</div><p class="tip">AI의 예상일 뿐이에요. 맞는지 모둠에서 따져 보고, 아래에 고친 점을 적어요.</p>`};
 b.onclick=async()=>{const miss=(it.need||[]).find(k=>!String(S[k]||"").trim());if(miss)return toast(`먼저 '${it.fields[miss]}'을(를) 적어 주세요`);
  const f={};Object.keys(it.fields).forEach(k=>f[k]=val(S[k]).slice(0,200));b.disabled=true;b.textContent="🤖 AI가 설계를 읽는 중… (10초쯤 걸려요)";
  try{const j=await(await fetch(W.ai,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({app:W.app,f})})).json();
   if(!j.ok||!j.r||!Array.isArray(j.r.tests)||!j.r.tests.length)throw j.error||"";
   S[it.id]={tests:j.r.tests.slice(0,it.tests.length).map(t=>({n:String(t.n||""),pass:!!t.pass,why:String(t.why||"")})),sum:String(j.r.sum||""),q:(j.r.q||[]).slice(0,2).map(String)};
   S[it.id+"_sum"]=S[it.id].sum;S[it.id+"_ok"]=S[it.id].tests.filter(t=>t.pass).length;S[it.id+"_n"]=used()+1;save()}
  catch(e){toast(String(e).includes("limit")||String(e).includes("429")?"AI가 지금 바빠요. 30초 뒤에 다시 눌러 주세요":"AI 연결이 안 돼요. 위 기준으로 옆 모둠과 서로 심사해요")}draw()};draw()}];
R.review=[it=>lab(it)+`<input id="${it.id}" maxlength="40" placeholder="${esc(it.ph||"")}"><div class="rv" id="${it.id}_d"></div>`,it=>{
 const d=()=>{const t=new Date(),f=n=>{const x=new Date(t);x.setDate(x.getDate()+n);return `${x.getMonth()+1}/${x.getDate()}(${"일월화수목금토"[x.getDay()]})`};
  $(it.id+"_d").innerHTML=S[it.id]?[[0,"오늘 자기 전","10분 백지 복습"],[1,"1일 뒤","5분"],[7,"1주 뒤","5분"],[30,"1달 뒤","3분"]].map(([n,a,b])=>`<div><b>${f(n)}</b><span>${a}</span><em>${b}</em></div>`).join(""):""};
 bind(it.id);const o=$(it.id).oninput;$(it.id).oninput=()=>{o();d()};d()}];
// 수업 전용 위젯: cfg 쪽에서 W.widgets(도구)로 위젯을 더할 수 있다 (예: er/kit.js)
if(W.widgets)Object.assign(R,W.widgets({$,S,save,toast,esc,lab,ls,R,key:K,code:CODE,shot:SHOT}));
W.steps.forEach((s,i)=>{H.push(`<section><h2><b>${i+1}</b>${s.h}</h2>${s.lead?`<p class="lead">${s.lead}</p>`:""}`);
 let open=false;s.items.forEach(it=>{const raw=it.t==="html"||it.t==="fill"||it.card===false;if(raw&&open){H.push("</div>");open=false}if(!raw&&(!open||it.newcard)){if(open)H.push("</div>");H.push('<div class="card">');open=true}H.push(R[it.t][0](it))});
 if(open)H.push("</div>");H.push(`<button class="btn full" data-send>${i<W.steps.length-1?"💾 저장하고 다음으로":"📤 최종 제출 — 선생님께 보내기"}</button>`);
 if(i===W.steps.length-1&&W.form)H.push(`<a class="btn o full" target="_blank" rel="noopener" href="${W.form}">📝 만족도 조사 하러 가기</a>`);H.push("</section>")});
H.push(`</main><div id="gate"><div class="card"><h2 style="margin-top:0">👋 나의 정보</h2><div class="row3"><div><label>학년</label><select id="g_grade"><option>1</option><option>2</option><option>3</option></select></div>
<div><label>반</label><input id="g_ban" inputmode="numeric" maxlength="2" placeholder="예: 3"></div><div><label>번호</label><input id="g_no" inputmode="numeric" maxlength="2" placeholder="예: 12"></div></div>
${W.team?`<label>모둠 <span class="tip">(모둠 활동일 때)</span></label>${W.teams?`<select id="g_team"><option value="">없음</option>${Array.from({length:W.teams},(_,i)=>`<option>${i+1}모둠</option>`).join("")}</select>`:'<input id="g_team" maxlength="10" placeholder="예: 3모둠">'}`:""}<label>이름 <span class="tip">(선택)</span></label><input id="g_name" maxlength="10" placeholder="적지 않아도 돼요">
<p class="tip">선생님 화면에는 반·번호로만 보여요. 이름은 화면에 나오지 않아요.</p><button class="btn full" id="g_ok">시작하기</button></div></div><div class="toast" id="toast"></div><footer>${W.foot}</footer>`);
document.body.innerHTML=H.join("");
W.steps.forEach(s=>s.items.forEach(it=>R[it.t][1]&&R[it.t][1](it)));
// ---------- 단계 이동 · 반/번호 · 보내기
const secs=[...document.querySelectorAll("section")],navs=[...document.querySelectorAll("#nav button")];
const go=n=>{secs.forEach((s,i)=>s.classList.toggle("on",i===n));navs.forEach((b,i)=>b.classList.toggle("on",i===n));S.step=n;save();navs[n].scrollIntoView({block:"nearest",inline:"center"});window.scrollTo(0,0)};
navs.forEach((b,i)=>b.onclick=()=>go(i));go(Math.max(0,Math.min(Q.get("s")?Q.get("s")-1:S.step||0,secs.length-1)));
const who=()=>$("who").textContent=S.ban&&S.no?`${S.ban}반 ${S.no}번${S.team?" · "+S.team:""} ✎`:"반·번호 설정 ✎";
const gate=()=>{const[g,b]=(S.ban||"-").split("-");if(g)$("g_grade").value=g;$("g_ban").value=b||"";$("g_no").value=S.no||"";if(W.team)$("g_team").value=S.team||"";$("g_name").value=ls.get(W.app+"_name")||"";$("gate").style.display="flex"};
$("g_ok").onclick=()=>{const b=parseInt($("g_ban").value),n=parseInt($("g_no").value);if(!(b>0)||!(n>0))return toast("반과 번호를 숫자로 적어 주세요");S.ban=$("g_grade").value+"-"+b;S.no=n;if(W.team)S.team=$("g_team").value.trim();save();ls.set(W.app+"_name",$("g_name").value.trim());who();$("gate").style.display="none"};
$("who").onclick=gate;who();if(!S.ban||!S.no)gate();
const val=v=>Array.isArray(v)?v.map(x=>Array.isArray(x)?x.filter(Boolean).join(" → "):x).filter(Boolean).join(", "):v==null?"":String(v);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function post(r,tries=3){  // 여러 명이 한꺼번에 보내면 시트가 잠깐 잠기므로, 잠시 쉬었다 다시 보낸다
 const body=JSON.stringify(r),opt={method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body};
 for(let i=0;i<tries;i++){try{const j=await(await fetch(API,opt)).json();if(j.ok)return 2}catch(e){}if(i<tries-1)await wait(800+Math.random()*2200)}
 try{await fetch(API,{...opt,mode:"no-cors"});return 1}catch(e){return 0}}
async function send(btn){
 if(!S.ban||!S.no){gate();return toast("반·번호를 먼저 적어 주세요")}
 const next=secs.indexOf(btn.closest("section"))+1,r={"수업코드":CODE,"키":[CODE,S.ban,S.no].join("|"),"반":S.ban,"번호":S.no,"이름":ls.get(W.app+"_name")||"","모둠":S.team||""};
 Object.entries(W.cols||{}).forEach(([k,id])=>r[k]=val(S[id]));r._json=JSON.stringify(S);
 const t=btn.textContent;btn.disabled=true;btn.textContent="보내는 중…";const ok=await post(r);
 toast(ok===2?"✅ 선생님께 보냈어요!":ok?"📤 보냈어요! (선생님 화면에 안 보이면 다시 눌러 주세요)":"보내기 실패: 인터넷 연결을 확인해 주세요 (내용은 이 기기에 저장돼 있어요)");
 if(ok&&W.sent)W.sent(next-1,post,r);
 btn.disabled=false;btn.textContent=t;if(ok&&next<secs.length&&!("stay"in btn.dataset))go(next)}
document.querySelectorAll("[data-send]").forEach(b=>b.onclick=()=>send(b));
})();
