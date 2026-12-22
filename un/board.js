// 모의 UN 총회 상황실 — 선생님 발표 화면의 내용(공통 틀은 ../ws/stage.js). ?code=수업코드 · ?demo(예시 자료)
STAGE(({W,E,ls,CODE,DEMO,rows,idk,gal,render,clap,hidden})=>{
const {esc,flag,chip}=E,KEY=k=>"un_"+k+"_"+(DEMO?"demo":CODE),get=(k,d)=>{try{return JSON.parse(ls.get(KEY(k)))||d}catch(e){return d}},put=(k,v)=>ls.set(KEY(k),JSON.stringify(v));
const sh=n=>n.replace("사우디아라비아","사우디"),full=a=>Array.isArray(a)&&a.length===3&&a.every(x=>["A","B","C"].includes(x));
let cnt=get("cnt",8),CRI=-1,AFT=null,MAP={o:1,s:1,d:1},RN=0,OPEN={},DONE={},CON=false,OV=DEMO?{}:get("ov",{}),LOCK=DEMO?[]:get("lock",[]),ORD=get("ord",null),busy=0;
const OUT=["사우디아라비아","브라질"];                                        // 나라 수를 줄일 때 빼는 순서(교안과 같음)
const NS=()=>W.N.filter(n=>!OUT.slice(0,8-cnt).includes(n.n)),maj=()=>Math.floor(cnt/2)+1;
// 한 나라의 답 = 그 역할을 맡은 사람의 것, 없으면 가장 최근 것
const pick=(n,ok,role)=>rows().filter(r=>r.nat===n&&ok(r)).sort((a,b)=>(b.role===role)-(a.role===role)||new Date(b.at||0)-new Date(a.at||0))[0];
const btn=(x,t,on)=>`<button data-x="${x}" class="${on?"on":""}">${t}</button>`;

// 1. 책임 투표 — 기준 버튼으로 순위가 뒤집힌다
const resp=()=>{const a=rows().filter(r=>r.resp),f=rows().filter(r=>r.fair),C=CRI<0?{n:"우리 반의 투표",u:"표",d:Object.fromEntries(["중국","미국","인도","사우디아라비아"].map(n=>[n,a.filter(r=>r.resp===n).length]))}:W.CR[CRI],o=Object.keys(C.d).sort((x,y)=>C.d[y]-C.d[x]),mx=Math.max(1e-9,C.d[o[0]]);
 return {n:a.length,h:`<div class="stg dash un"><h2>🗳️ 누구의 책임일까?</h2><div class="bs">${btn("c-1","🙋 우리 반 투표",CRI<0)}${W.CR.map((c,i)=>btn("c"+i,`${c.e} ${c.n}`,CRI===i)).join("")}</div>
 <div class="rc">${o.map(n=>`<div data-k="r${n}" style="--c:${E.NB(n).c}">${flag(n)}<b>${sh(n)}</b><div><i data-k="w${n}" data-w style="width:${C.d[n]/mx*100}%"></i></div><em>${C.d[n]}<small>${C.u}</small></em></div>`).join("")}</div>
 <div class="foot">${CRI<0?"기준을 바꾸면 순위가 어떻게 달라질까요?":CRI===2?"누적 1위는 미국 — EU 27개국을 합치면 16.1%로 2위예요":`${C.n} 1위는 ${o[0]} — '공정한 책임'의 기준은 나라마다 달라요`}${f.length?`<br>우리 반이 고른 공정한 기준 — ${W.CR.map(c=>`${c.n.replace(" 배출량","")} ${f.filter(r=>r.fair===c.n).length}명`).join(" · ")} · 섞어서 ${f.filter(r=>r.fair==="섞어서").length}명`:""}</div></div>`}};

// 2. 나라 뽑기
const draw=()=>{const l=NS(),o=(ORD&&ORD.length===l.length&&ORD.every(n=>l.some(x=>x.n===n)))?ORD:null,s=(o||l.map(x=>x.n)).map(E.NB);
 return {n:new Set(rows().filter(r=>r.nat).map(r=>r.nat)).size,h:`<div class="stg dash un"><h2>🎰 우리 대표단이 맡을 나라는?</h2><div class="bs">${btn("draw",o?"🔁 다시 뽑기":"🎰 나라 뽑기",!o)}${btn("cnt",`참가국 ${cnt}개국`)}</div>
 <div class="nt8">${s.map((n,i)=>{const m=rows().filter(r=>r.nat===n.n);return `<div data-k="n${n.n}" style="--c:${n.c}"><u>${o?`${i+1}모둠`:"?"}</u>${flag(n.n)}<b>${n.n}</b><p>${W.ROLE.map(x=>{const k=m.filter(r=>r.role===x.v).length;return `<span class="${k?"on":""}">${x.e}${k>1?k:""}</span>`}).join("")}<em>${m.length?`${m.length}명 입장`:"기다리는 중"}</em></p></div>`}).join("")}</div><div class="foot">${o?"마음에 들지 않는 나라여도 괜찮아요 — 그 나라의 눈으로 세상을 보는 연습이에요":`버튼을 누르면 1모둠부터 ${cnt}모둠까지 나라가 정해져요`}</div></div>`}};
const shuffle=()=>{let k=9;busy=1;const go=()=>{const a=NS().map(x=>x.n);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}ORD=a;render();if(--k)setTimeout(go,170+(9-k)*28);else{busy=0;put("ord",ORD);clap()}};go()};

// 3. 입장 지도 — 조항마다 국기가 A·B·C 칸에 선다. 협상 전/뒤를 누르면 국기가 옮겨 간다
const posmap=()=>{const m=NS().map(({n})=>{const a=pick(n,r=>full(r.pos),"수석대표"),b=pick(n,r=>full(r.pos2),"수석대표");return [n,a&&a.pos,b&&b.pos2]}),aft=AFT==null?m.some(x=>x[2]):AFT;
 const v=m.map(([n,a,b])=>[n,aft?b||a:a,a]),no=v.filter(x=>!x[1]).map(x=>sh(x[0])),mv=aft?v.reduce((s,x)=>s+(x[1]&&x[2]?x[1].filter((y,i)=>y!==x[2][i]).length:0),0):0;
 return {n:m.filter(x=>x[1]||x[2]).length,h:`<div class="stg dash un"><h2>🧭 각국의 입장 지도</h2><div class="bs">${btn("aft0","협상 전",!aft)}${btn("aft1","협상·속보 뒤",aft)}</div>
 <div class="pm"><span></span>${W.OPT.map(o=>`<strong style="--c:${o[2]}">${o[0]} · ${o[1]}</strong>`).join("")}${W.ART.map((a,i)=>`<div class="an">${a.e}<b>${a.n}</b><small>${a.t}</small></div>${W.OPT.map((o,j)=>{const w=v.filter(x=>x[1]&&x[1][i]===o[0]);return `<div class="zn ${w.length>=maj()?"mj":""} ${w.length>4?"mn":""}" style="--c:${o[2]}"><small>${a.o[j]}</small><div>${w.map(x=>`<span data-k="p${i}${x[0]}" class="${aft&&x[2]&&x[2][i]!==o[0]?"mv":""}">${flag(x[0])}<em>${sh(x[0])}</em></span>`).join("")}</div>${w.length>=maj()?`<u>${w.length}개국 과반!</u>`:""}</div>`}).join("")}`).join("")}</div>
 <div class="foot">${no.length?`아직 입장을 정하는 중: ${no.join(", ")}`:mv?`협상으로 움직인 조항 ${mv}개 — 한 칸에 ${maj()}개국이 모이면 과반이에요`:`어느 조항에서 가장 많이 갈렸나요? 한 칸에 ${maj()}개국이 모이면 과반이에요`}</div></div>`}};

// 4. 기조연설
const speeches=()=>NS().map(n=>pick(n.n,r=>r.sp1&&!hidden("speech"+idk(r)),"수석대표")).filter(Boolean);

// 5. 협상 지도
const net=()=>{const l=NS(),N=l.length,XY=l.map((n,i)=>{const t=-Math.PI/2+i/N*2*Math.PI;return [50+37*Math.cos(t),50+37*Math.sin(t)]}),ix=n=>l.findIndex(x=>x.n===n),O={},ST=[],D={},TX=[],pr=(i,j)=>[i,j].sort().join("-");
 l.forEach((n,i)=>{const h=pick(n.n,r=>Object.values(r.hear).some(Boolean),"협상 담당");if(h)Object.entries(h.hear).forEach(([m,v])=>{const j=ix(m);if(j<0||j===i)return;if(v==="○")O[pr(i,j)]=(O[pr(i,j)]||0)+1;if(v==="★")ST.push([i,j])});
  const d=pick(n.n,r=>r.deals.length,"협상 담당");if(d)d.deals.forEach(([m,g,t])=>{const j=ix(m);if(j<0||j===i)return;D[pr(i,j)]=1;TX.push([n.n,m,g,t])})});
 const P=(i,j,k)=>{const[a,b]=[XY[i],XY[j]],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;return `M${a[0]} ${a[1]}Q${mx+(50-mx)*k} ${my+(50-my)*k} ${b[0]} ${b[1]}`},PK=(k,c)=>P(...k.split("-").map(Number),c);
 return {n:Object.keys(D).length,h:`<div class="stg dash un"><h2>🤝 협상 지도</h2><div class="bs">${btn("mo","🟢 비슷한 나라",MAP.o)}${btn("ms","⭐ 설득할 나라",MAP.s)}${btn("md","🤝 약속",MAP.d)}</div>
 <div class="nw"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true">${MAP.o?Object.keys(O).map(k=>`<path class="lo" style="stroke-width:${O[k]>1?1.1:.55}" d="${PK(k,.25)}"/>`).join(""):""}${MAP.s?ST.map(([i,j])=>`<path class="ls" d="${P(i,j,.55)}"/>`).join(""):""}${MAP.d?Object.keys(D).map(k=>`<path class="ld" d="${PK(k,.4)}"/>`).join(""):""}</svg>${l.map((n,i)=>`<div class="nd" style="left:${XY[i][0]}%;top:${XY[i][1]}%;--c:${n.c}">${flag(n.n)}<b>${sh(n.n)}${MAP.s&&ST.some(s=>s[1]===i)?` ⭐${ST.filter(s=>s[1]===i).length}`:""}</b></div>`).join("")}</div>
 <div class="tx"><h3>오간 약속 ${Object.keys(D).length}건</h3>${TX.length?TX.slice(-6).map(x=>`<p>${flag(x[0])}<b>${sh(x[0])}</b> ↔ ${flag(x[1])}<b>${sh(x[1])}</b><small>양보 ${esc(x[2])} · 얻음 ${esc(x[3])}</small></p>`).join(""):"<p>악수 버튼을 누르면 약속이 여기에 쌓여요</p>"}<div class="lg"><i class="a"></i>비슷한 입장<i class="b"></i>설득할 나라<i class="c"></i>약속</div></div></div></div>`}};

// 6. 결의안 — 서명국이 많은 순서. 표결 화면을 열면 번호가 고정된다
const resos=()=>{const l=NS().map(n=>pick(n.n,r=>full(r.reso)&&r.spons.length&&!hidden("reso"+idk(r)),"서기")).filter(Boolean),k=r=>{const i=LOCK.indexOf(idk(r));return i<0?9:i};l.sort((a,b)=>k(a)-k(b)||b.spons.length-a.spons.length||new Date(a.at||0)-new Date(b.at||0));l.forEach((r,i)=>r._no=i+1);return l};

// 7. 전광판 표결
const vote=()=>{const L=resos().slice(0,2);if(VT)L.forEach(r=>{if(!LOCK.includes(idk(r))&&LOCK.length<2){LOCK.push(idk(r));DEMO||put("lock",LOCK)}});const r=L[RN],l=NS(),op=OPEN[RN],ov=OV[RN]||{},k="v"+(RN+1),V=l.map(n=>{if(n.n in ov)return ov[n.n];const a=pick(n.n,x=>x[k],"수석대표");return a?a[k]:""}),c=x=>V.filter(y=>y===x).length,y=c("찬성"),no=c("반대"),ab=c("기권"),vn=V.filter(Boolean).length,win=CON?no===0&&y>0:y>=maj(),CL={"찬성":"#1FA463","반대":"#E0402F","기권":"#C99700"};
 return {n:vn,fast:1,h:`<div class="stg vtb"><div class="vh"><div class="bs">${[0,1].map(i=>btn("rn"+i,`결의안 ${i+1}호`,RN===i)).join("")}</div>${r?`<div class="vr">${W.ART.map((a,i)=>`<span>${a.n}${chip(r.reso[i])}</span>`).join("")}${r.art4?`<em>제4조 ${esc(r.art4)}</em>`:""}</div>`:'<div class="vr"><em>아직 제출된 결의안이 없어요</em></div>'}</div>
 <div class="vg">${l.map((x,i)=>{const v=V[i],t=op&&v;return `<button data-n="${x.n}" class="${t?(CON||DONE[RN]?"lit now":"lit"):v?"rdy":""}" style="--c:${t?CL[v]:"#3A4A78"};--d:${i*.22}s">${flag(x.n)}<b>${sh(x.n)}</b><i>${op?v||"미투표":v?"투표 완료":"기다리는 중"}</i></button>`}).join("")}</div>
 <div class="vt">${op?`<div style="--c:#27C178"><small>찬성</small><b>${y}</b></div><div style="--c:#FF6A58"><small>반대</small><b>${no}</b></div><div style="--c:#FFC93C"><small>기권</small><b>${ab}</b></div><div class="rs ${win?"ok":""}" style="--d:${CON||DONE[RN]?0:l.length*.22+.2}s"><small>${CON?"실제 기후 회의(COP)라면 — 반대가 한 나라도 없어야":`${cnt}개국 중 ${maj()}개국 이상 찬성하면 채택`}</small><b>${CON?(win?"합의 성공!":"합의 실패"):(win?"채택!":"부결")}</b></div>`:`<div class="wt"><b>${vn} / ${l.length}</b><small>개국 투표 완료 — 결과는 공개할 때까지 비밀이에요</small></div>`}</div>
 <div class="vc">${btn("open",op?"🙈 결과 가리기":"🔔 결과 공개",!op)}${op?btn("con",CON?"🗳️ 과반수로 보기":"🌍 모두 동의해야 한다면?"):""}${btn("clr","↺ 초기화")}</div></div>`}};
let VT=false;

// 8. 오늘의 한마디
const wall=()=>{const a=rows().filter(r=>r.key),g=rows().filter(r=>r.gap!=null),C=["#1F6FD6","#D9472B","#2E9E5B","#B7860B","#7A4FD0","#1789B5"];
 return {n:a.length,h:`<div class="stg dash un"><h2>🌱 협상에서 가장 중요한 것은 ○○이다</h2><p class="s">이제 '대표'가 아니라 '나'의 생각이에요${g.length?` · 나라의 입장과 내 생각이 달랐던 사람 ${g.filter(r=>r.gap<50).length}명, 같았던 사람 ${g.filter(r=>r.gap>50).length}명`:""}</p><div class="wl ${a.length>12?"mn":""}">${a.slice(-20).map((r,i)=>`<p style="--c:${C[i%6]};--r:${[-1.5,1,-.6,1.6,-1,.5][i%6]}deg">${flag(r.nat)}${esc(r.key)}${r.act?`<small>🌱 ${esc(r.act)}</small>`:""}</p>`).join("")||"<p>한 문장이 도착하면 여기에 붙어요</p>"}</div></div>`}};

const views=[["🗳️ 책임 투표",resp],["🎰 나라 뽑기",draw],["🧭 입장 지도",posmap],["🎤 기조연설",gal("speech",speeches,()=>0)],["🤝 협상 지도",net],["📜 결의안",gal("reso",resos,()=>0)],["🔔 표결",vote],["🌱 한마디",wall]];

// 기조연설 45초 시계(T 키)
let tm;const bell=()=>{try{const A=new(window.AudioContext||window.webkitAudioContext)();[0,.45,.9].forEach(d=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=1046;g.gain.setValueAtTime(.3,A.currentTime+d);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d+.42);o.connect(g).connect(A.destination);o.start(A.currentTime+d);o.stop(A.currentTime+d+.45)})}catch(e){}};
const t45=b=>{clearInterval(tm);if(b.classList.contains("go")){b.classList.remove("go","end");b.innerHTML="⏱ <span>45</span>초 시작";return}const t0=Date.now();b.classList.remove("end");b.classList.add("go");
 const f=()=>{if(!b.isConnected)return clearInterval(tm);const s=Math.max(0,Math.ceil(45-(Date.now()-t0)/1000));b.innerHTML=`⏱ <span>${s}</span>초`;b.style.setProperty("--p",(45-s)/45*100);if(!s){clearInterval(tm);b.classList.add("end");bell()}};tm=setInterval(f,200);f()};

const click=(s,on,b)=>{if("t45"in s){t45(b);return false}if(on||busy)return false;
 if(s.n){const o=OV[RN]=OV[RN]||{},k=["찬성","반대","기권"],i=k.indexOf(o[s.n]);if(i===2)delete o[s.n];else o[s.n]=k[i+1];DEMO||put("ov",OV);return true}   // 휴대폰이 없는 대표단: 나라를 눌러 명패 표를 직접 기록
 const x=s.x;if(!x)return false;
 if(/^c-?\d$/.test(x))CRI=+x.slice(1);else if(x==="draw"){shuffle();return false}
 else if(x==="cnt"){cnt=cnt===6?8:cnt-1;ORD=null;put("cnt",cnt);put("ord",ORD)}
 else if(/^aft/.test(x))AFT=x==="aft1";else if(/^m[osd]$/.test(x))MAP[x[1]]^=1;else if(/^rn/.test(x)){RN=+x[2];CON=false}
 else if(x==="open"){OPEN[RN]=!OPEN[RN];CON=false;const k=RN;DONE[k]=0;if(OPEN[k])setTimeout(()=>{if(OPEN[k])DONE[k]=1;if(OPEN[k]&&RN===k&&!CON&&document.querySelector(".vt .rs.ok"))clap()},cnt*220+500)}
 else if(x==="con")CON=!CON;
 else if(x==="clr"){if(!confirm("결의안 번호와 직접 누른 표를 지울까요? (학생이 보낸 표는 남아요)"))return false;OV={};LOCK=[];OPEN={};RN=0;CON=false;if(!DEMO){put("ov",OV);put("lock",LOCK)}}
 return true};
const tab=()=>{const t=location.hash==="#7";if(t!==VT){VT=t;if(t)setTimeout(render)}};addEventListener("hashchange",tab);tab();   // 표결 탭을 실제로 열었을 때만 번호를 고정한다
return {views,click,reset:()=>{OV={};LOCK=[];OPEN={};DONE={};RN=0;CON=false;ORD=null;put("ov",OV);put("lock",LOCK);put("ord",ORD)},speed:()=>busy?170:700,key:(e,on)=>{if(on&&/^t$/i.test(e.key)){const b=document.querySelector("#sc [data-t45]");if(b)t45(b)}},
 parse:o=>{o.deals=(Array.isArray(o.deals)?o.deals:[]).filter(Array.isArray);o.spons=(Array.isArray(o.spons)?o.spons:[]).filter(n=>E.NB(n));if(!o.hear||typeof o.hear!=="object")o.hear={};if(!E.NB(o.nat))o.nat="";if(!full(o.reso))o.reso=null}}});
