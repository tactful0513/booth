// 응급 의료팀 출동 일지 전용 위젯: pick(카드 고르기) · relay(릴레이 게임) · vital(탭 측정) · triage(게임 기록 불러오기) · pad(그리기+사진+스티커) · show(발표 화면 미리보기)
window.WS.widgets=function({$,S,save,toast,esc,lab,ls,key,code,shot}){
const W=window.WS,E=window.ER,ik=id=>key+"_img_"+id,vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const IM={};const imgs=()=>{["badge","poster"].forEach(k=>IM[k]=IM[k]||ls.get(ik(k))||"");return IM};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let AC;const beep=(f,d=.12,t="sine")=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.12,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const on={};const changed=id=>(on[id]||[]).forEach(f=>f());  // 다른 칸이 바뀌면 미리보기도 새로 그린다
const R={};

R.pick=[it=>lab(it)+`<div class="pk pk${it.n||3} ${it.cls||""}" id="${it.id}">${it.opts.map(o=>`<button data-v="${o.v}" style="--c:${o.c||"#1554CA"}">${o.img?`<img src="${o.img}" alt="" loading="lazy">`:o.e?`<span>${o.e}</span>`:""}<b>${o.t}</b>${o.s?`<small>${o.s}</small>`:""}</button>`).join("")}</div>`,it=>{
 const bs=[...$(it.id).children],draw=()=>bs.forEach(b=>{const y=S[it.id]===b.dataset.v;b.classList.toggle("on",y);b.setAttribute("aria-pressed",y)});
 bs.forEach(b=>b.onclick=()=>{S[it.id]=b.dataset.v;save();draw();beep(660,.06)});draw()}];

// ---------- 의료팀 릴레이: 장소 6곳을 순서대로, 알맞은 의료진을 빨리 고르기
R.relay=[it=>`<div class="trk" id="rl_t"></div><div id="rl_b"></div>`,it=>{
 const N=W.RELAY.length;let i=-1,miss=0,t0=0,tm;
 const track=k=>$("rl_t").innerHTML=`<div class="amb" style="left:${(Math.min(Math.max(k,0),N-1)+.5)/N*100}%">🚑</div>`+W.RELAY.map((r,j)=>`<i class="${j<k?"ok":j===k?"now":""}" title="${r[0]}">${r[1]}</i>`).join("");
 const home=()=>{const d=S.relay;track(d?N:0);$("rl_b").innerHTML=(d?`<div class="big"><b>${d.t.toFixed(1)}초</b><span>환자가 무사히 집에 돌아갔어요! 🏠 헤맨 횟수 ${d.miss}번</span></div>${W.RELAY.map(r=>`<p class="tip" style="margin:4px 0">${r[1]} <b>${r[0]}</b> — ${r[2]}</p>`).join("")}`:`<div class="rlq"><small>구간 6곳 · 빠르고 정확하게</small><b>준비되면 출동!</b><p>틀리면 2초가 더해져요</p></div>`)+`<button class="btn o full" id="rl_s">${d?"🔁 기록 다시 도전":"🚨 출동하기"}</button>`;
  $("rl_s").onclick=()=>{i=0;miss=0;t0=performance.now();ask()}};
 const ask=()=>{track(i);const[p,e,a,d]=W.RELAY[i],o=shuffle([a,...shuffle(W.RELAY.map(r=>r[2]).filter(x=>x!==a)).slice(0,3)]);
  $("rl_b").innerHTML=`<div class="rlq"><small>${i+1} / ${N} 구간 · <span id="rl_c"></span></small><b>${e} ${p}</b><p>${d}</p></div><div class="opt">${o.map(x=>`<button>${x}</button>`).join("")}</div>`;
  const now=()=>(performance.now()-t0)/1000+miss*2;clearInterval(tm);tm=setInterval(()=>{const c=$("rl_c");c?c.textContent=now().toFixed(1)+"초":clearInterval(tm)},100);
  $("rl_b").querySelectorAll(".opt button").forEach(b=>b.onclick=()=>{if(b.disabled)return;
   if(b.textContent!==a){miss++;b.disabled=true;b.className="no";beep(170,.25,"sawtooth");vib(60);return}
   b.className="ok";$("rl_b").querySelectorAll("button").forEach(x=>x.disabled=true);beep(880);vib(25);i++;track(i);
   if(i<N)return setTimeout(ask,450);
   clearInterval(tm);const t=Math.round(now()*10)/10;S.relay=!S.relay||t<S.relay.t?{t,miss}:S.relay;save();setTimeout(()=>{beep(1320,.3);home();if(S.relay.t!==t)toast(`이번 기록 ${t.toFixed(1)}초 — 최고 기록은 그대로예요`)},600)})};
 home()}];

// ---------- 활력징후: 박동마다 탭 → 정해진 시간이 지나면 1분 값으로 계산
R.vital=[it=>{const M=R.vital.M;return M.map(m=>`<div class="vt"><b>${m.n}<small>${m.s}</small></b><input id="${m.id}" inputmode="numeric" maxlength="3" placeholder="회/분" aria-label="${m.n} 1분당 횟수"><button class="btn${m.id==="hr2"?" o":""}" data-m="${m.id}">${m.b}</button></div>`).join("")+`<p class="tip">몸이 불편하면 뛰지 말고 쉬어요. 오늘은 '진단'이 아니라 숫자를 읽는 연습이에요.</p><div class="cmp" id="vt_c"></div>
 <div id="tapv" role="dialog" aria-modal="true"><h3 id="tv_h"></h3><p id="tv_p"></p><button class="hb" id="tv_b"><span id="tv_e"></span></button><div class="ct" id="tv_c"></div><div class="row2"><button class="btn w" id="tv_x">닫기</button><button class="btn g" id="tv_k">다시 재기</button></div></div>`},it=>{
 const M=R.vital.M,bar=()=>{const a=[["뛰기 전",S.hr1,""],["뛴 뒤",S.hr2,"h"]].filter(x=>x[1]);$("vt_c").innerHTML=a.map(([n,v,c])=>`<span>${n}</span><div><i class="${c}" style="width:${Math.min(100,v/2)}%"></i></div><span>${v}회</span>`).join("")+(S.hr1&&S.hr2?`<span></span><b style="color:var(--r)">${S.hr2>=S.hr1?"▲ "+(S.hr2-S.hr1)+"회 올랐어요":"▼ "+(S.hr1-S.hr2)+"회 내려갔어요"}</b><span></span>`:"")};
 M.forEach(m=>{const e=$(m.id);e.value=S[m.id]||"";e.oninput=()=>{const v=parseInt(e.value);S[m.id]=v>=m.lo&&v<=m.hi?v:"";save();bar()};e.onchange=()=>{if(e.value&&!S[m.id]){e.value="";toast("숫자를 다시 확인해 주세요")}}});bar();
 let m,n,t0,raf,st;const V=$("tapv"),B=$("tv_b"),set=(h,p,e,c)=>{$("tv_h").textContent=h;$("tv_p").textContent=p;$("tv_e").textContent=e;$("tv_c").textContent=c};
 const end=()=>{cancelAnimationFrame(raf);B.style.setProperty("--p",0)};
 const ready=()=>{end();st="ready";n=0;$("tv_k").style.visibility="hidden";set(m.n,m.g,m.e,"첫 번째부터 탭!")};
 const run=()=>{st="jump";end();$("tv_k").style.visibility="hidden";set("30초 제자리 뛰기","하트를 누르면 시작해요. 무리하지 말고 가볍게!","🏃","30")};
 const tick=sec=>{const p=(performance.now()-t0)/1000;B.style.setProperty("--p",Math.min(100,p/sec*100));
  if(st==="jumping")$("tv_c").textContent=Math.max(0,Math.ceil(sec-p));else $("tv_c").textContent=n+"번 · "+Math.max(0,Math.ceil(sec-p))+"초";
  if(p<sec)return raf=requestAnimationFrame(()=>tick(sec));
  beep(1320,.35);vib([80,60,80]);if(st==="jumping")return ready();
  st="done";const v=n*60/m.sec;$("tv_k").style.visibility="visible";
  if(v<m.lo||v>m.hi)return set("다시 한번 재 볼까요?",`${m.sec}초 동안 ${n}번이면 1분에 ${v}회예요. 손가락 위치를 바꿔 다시 재 봐요.`,"🤔",v+"회/분");
  S[m.id]=v;save();$(m.id).value=v;bar();set(m.n+" 완료!",`${m.sec}초 동안 ${n}번 × ${60/m.sec} = 1분에 ${v}회`,"✅",v+"회/분")};
 B.onpointerdown=e=>{e.preventDefault();
  if(st==="jump"){st="jumping";t0=performance.now();beep(880);return tick(30)}
  if(st==="ready"){st="run";t0=performance.now();n=1;beep(520,.05);tick(m.sec)}else if(st==="run"){n++;beep(520,.05)}else return;
  B.classList.remove("t");void B.offsetWidth;B.classList.add("t")};
 $("tv_x").onclick=()=>{end();st="";V.classList.remove("on")};$("tv_k").onclick=ready;
 document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{m=M.find(x=>x.id===b.dataset.m);V.classList.add("on");m.jump?run():ready()})}];
R.vital.M=[{id:"hr1",n:"뛰기 전 맥박",s:"15초 × 4",b:"❤️ 재기",e:"❤️",sec:15,lo:36,hi:220,g:"손목에 검지·중지를 대고, 뛸 때마다 하트를 탭하세요. 첫 탭부터 15초를 재요."},
 {id:"hr2",n:"뛴 뒤 맥박",s:"30초 뛰고 바로",b:"🏃 뛰고 재기",e:"❤️",sec:15,lo:36,hi:220,jump:true,g:"앉자마자 바로! 맥박이 뛸 때마다 하트를 탭하세요."},
 {id:"br",n:"호흡수",s:"30초 × 2",b:"🫁 재기",e:"🫁",sec:30,lo:4,hi:60,g:"짝이 눈치채지 않게, 가슴이 올라올 때마다 탭하세요. 첫 탭부터 30초를 재요."}];

// ---------- 트리아지 판정: 게임(../triage)이 이 기기에 남긴 기록을 자동으로 불러온다. 못 불러오면 직접 고르기
R.triage=[it=>`<a class="gamebtn" href="../triage/?from=er"><img src="../triage/scene.jpg" alt="체육관 사고 현장 그림"><div><b>트리아지 출동</b><span>1단계 · 환자 8명 · 1명에 30초</span><br><em>▶ 게임 시작</em></div></a><p class="qp" id="tr_s"></p><div class="tri" id="tr_g"></div><button class="btn o full" id="tr_ok">🔍 정답 확인하기</button>`,it=>{
 const tag=c=>{const t=E.TAG(c);return t?`<span class="tag" style="--c:${t.c}">${t.t}</span>`:'<span class="tag" style="--c:#8A94A6">시간 초과</span>'};
 const draw=()=>{const a=S.tri||[],n=a.filter(Boolean).length,ok=W.PT.filter((p,i)=>a[i]===p.c).length,sh=S.tri_ok;
  $("tr_s").textContent=sh?`8명 중 ${ok}명 정확! ${ok===8?"🏆 트리아지 마스터":ok>=6?"👍 믿음직한 응급요원":"💪 근거를 다시 살펴봐요"}${S.tri_sc?` · 게임 ${S.tri_sc}점`:""}`:n?`${n} / 8명 판정`:"게임을 마치면 자동으로 채워져요 (직접 눌러도 돼요)";
  $("tr_ok").style.display=!sh&&n===8?"block":"none";
  $("tr_g").innerHTML=W.PT.map((p,i)=>{const t=E.TAG(p.c);return `<div class="p" style="${sh?`border-color:${t.c}`:""}"><img src="${p.img}" alt="${esc(p.f[0])}" loading="lazy"><div class="n"><span>${i+1}. ${p.n}<small>${p.a}</small></span>${sh?(a[i]===p.c?"✅":"❌"):""}</div>${sh?`<div class="w">내 판정 ${tag(a[i])}${a[i]===p.c?"":` → 정답 ${tag(p.c)}`}<br>${p.why}</div>`:`<div class="w">${p.f.join("<br>")}</div><div class="dots">${W.TAGS.map(g=>`<button data-i="${i}" data-c="${g.v}" style="--c:${g.c}" class="${a[i]===g.v?"on":""}" aria-label="${p.n} ${g.t}">${g.t[0]}</button>`).join("")}</div>`}</div>`}).join("");
  $("tr_g").querySelectorAll(".dots button").forEach(b=>b.onclick=()=>{S.tri=S.tri||Array(8).fill("");S.tri[+b.dataset.i]=b.dataset.c;save();draw()});
  const pt=$("pt");pt&&[...pt.children].forEach((b,i)=>b.classList.toggle("miss",!!sh&&a[i]!==W.PT[i].c))};
 const load=()=>{let g;try{g=JSON.parse(ls.get("triage_log0")||"null")}catch(e){}if(shot||!g||!Array.isArray(g.picks)||g.picks.length!==8||g.at<=(S.tri_at||0))return;
  // 첫 판정이 '내 생각'이라 그대로 두고, 다시 한 게임은 점수만 올린다
  if(!S.tri_ok){S.tri=g.picks.map(c=>"RYGK".includes(c)?c:"-");S.tri_ok=1;toast("🎮 게임 판정을 불러왔어요!")}S.tri_sc=Math.max(S.tri_sc||0,+g.score||0);S.tri_at=g.at;save();draw()};
 $("tr_ok").onclick=()=>{S.tri_ok=1;save();draw()};addEventListener("pageshow",load);document.addEventListener("visibilitychange",load);setTimeout(()=>{draw();load()})}];

// ---------- 그리기 판: 바탕(색·사진) 위에 펜·스티커. 저장은 작은 JPEG 한 장(시트 한 칸 5만 자 한도)
const SK=["😷","🩺","🚑","❤️","⭐","💉","💊","🧬","🔬","🏥","👩‍⚕️","👨‍🚒","🤝","⚖️","🌈","🔥","💪","😎","👑","✨"],CL=["#16203A","#D93A2B","#FF6B35","#F2B600","#2E9E5B","#1554CA","#8B5CF6","#FFFFFF"],BG=["#FFFFFF","#FFF3D6","#DDEBFF","#E2F6E9","#FFE3E0","#16244F"];
R.pad=[it=>lab(it)+`<p class="tip" style="margin:0">사진에 얼굴이 나오면 😷 같은 스티커로 가려 주세요. 교실 화면에 크게 떠요.</p>
 <div class="pad" id="${it.id}_p" style="width:100%;max-width:${it.w>it.h?560:400}px;aspect-ratio:${it.w}/${it.h}"><canvas id="${it.id}_b" width="${it.w}" height="${it.h}"></canvas><canvas id="${it.id}_k" width="${it.w}" height="${it.h}"></canvas></div>
 <div class="tl"><button data-a="photo">📷 사진</button><button data-a="undo">↩️ 되돌리기</button><button data-a="er">🧽 지우개</button><button data-a="sz">● 굵기</button><button data-a="clr">🗑️ 처음부터</button></div>
 <div class="tl" data-r="c">${CL.map(c=>`<button class="cl" data-c="${c}" style="--c:${c}" aria-label="펜 색 ${c}"></button>`).join("")}<span class="tip">바탕</span>${BG.map(c=>`<button class="cl" data-g="${c}" style="--c:${c};border-radius:9px" aria-label="바탕색 ${c}"></button>`).join("")}</div>
 <div class="tl" data-r="s">${SK.map(s=>`<button class="sk" data-s="${s}">${s}</button>`).join("")}</div><input type="file" id="${it.id}_f" accept="image/*" hidden>
 <div class="prev" id="${it.id}_v"></div>`,it=>{
 const b=$(it.id+"_b"),k=$(it.id+"_k"),bx=b.getContext("2d"),kx=k.getContext("2d"),card=$(it.id+"_p").parentNode,F=$(it.id+"_f"),w=it.w,h=it.h;
 let col=CL[0],mode="pen",sk="",sz=1,hist=[],last,tm;const SZ=[5,11,24];
 const fill=c=>{bx.fillStyle=c;bx.fillRect(0,0,w,h)};fill("#FFFFFF");kx.lineCap=kx.lineJoin="round";
 const old=ls.get(ik(it.id));if(old){const i=new Image();i.onload=()=>bx.drawImage(i,0,0,w,h);i.src=old}
 const snap=()=>{hist.push([bx.getImageData(0,0,w,h),kx.getImageData(0,0,w,h)]);if(hist.length>10)hist.shift()};
 const pack=()=>{const c=document.createElement("canvas");let s=1,u="";for(let n=0;n<12;n++){c.width=Math.round(w*s);c.height=Math.round(h*s);const x=c.getContext("2d");x.drawImage(b,0,0,c.width,c.height);x.drawImage(k,0,0,c.width,c.height);const q=.82-.12*(n%4);u=c.toDataURL("image/jpeg",q);if(u.length<=it.lim)break;if(n%4===3)s*=.8}return u};
 const prev=()=>{imgs();$(it.id+"_v").innerHTML=`<label>📺 교실 화면에는 이렇게 보여요</label>${E[it.kind](S,IM)}<p class="tip">눌러서 크게 보기</p>`;$(it.id+"_v").querySelector(".stg").onclick=()=>full(it.kind)};
 const keep=()=>{clearTimeout(tm);tm=setTimeout(()=>{IM[it.id]=pack();ls.set(ik(it.id),IM[it.id]);S[it.id+"_at"]=Date.now();save();prev();changed("img")},500)};
 const pos=e=>{const r=k.getBoundingClientRect();return[(e.clientX-r.left)/r.width*w,(e.clientY-r.top)/r.height*h]};
 const line=(a,c)=>{kx.globalCompositeOperation=mode==="er"?"destination-out":"source-over";kx.strokeStyle=col;kx.lineWidth=SZ[sz]*(mode==="er"?2.4:1);kx.beginPath();kx.moveTo(...a);kx.lineTo(...c);kx.stroke();kx.globalCompositeOperation="source-over"};
 k.onpointerdown=e=>{e.preventDefault();snap();const p=pos(e);if(mode==="sk"){kx.font=`${[60,96,150][sz]}px sans-serif`;kx.textAlign="center";kx.textBaseline="middle";kx.fillStyle="#000";kx.fillText(sk,...p);beep(740,.06);return keep()}k.setPointerCapture(e.pointerId);last=p;line(p,[p[0]+.1,p[1]])};
 k.onpointermove=e=>{if(!last)return;(e.getCoalescedEvents?e.getCoalescedEvents():[e]).concat(e).forEach(x=>{const p=pos(x);line(last,p);last=p})};
 k.onpointerup=k.onpointercancel=()=>{if(last){last=null;keep()}};
 const ui=()=>card.querySelectorAll(".tl button").forEach(x=>x.classList.toggle("on",mode==="pen"&&x.dataset.c===col||mode==="er"&&x.dataset.a==="er"||mode==="sk"&&x.dataset.s===sk));
 card.querySelectorAll(".tl button").forEach(x=>x.onclick=()=>{const d=x.dataset;
  if(d.c){col=d.c;mode="pen"}else if(d.s){sk=d.s;mode="sk";toast(`${sk} 붙일 곳을 그림 위에서 눌러요`)}else if(d.g){snap();fill(d.g);keep()}
  else if(d.a==="er")mode=mode==="er"?"pen":"er";else if(d.a==="sz"){sz=(sz+1)%3;x.textContent=["•","●","⬤"][sz]+" 굵기"}
  else if(d.a==="undo"){const p=hist.pop();if(!p)return toast("되돌릴 것이 없어요");bx.putImageData(p[0],0,0);kx.putImageData(p[1],0,0);keep()}
  else if(d.a==="clr"){snap();fill("#FFFFFF");kx.clearRect(0,0,w,h);keep()}else if(d.a==="photo")F.click();ui()});
 F.onchange=()=>{const f=F.files[0];F.value="";if(!f)return;const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{snap();const s=Math.max(w/i.width,h/i.height);bx.drawImage(i,(w-i.width*s)/2,(h-i.height*s)/2,i.width*s,i.height*s);URL.revokeObjectURL(u);keep();toast("사진을 넣었어요. 위에 그리고 스티커를 붙여 보세요!")};i.onerror=()=>{URL.revokeObjectURL(u);toast("이 사진은 열 수 없어요. 다른 사진을 골라 주세요")};i.src=u};
 ui();prev();document.addEventListener("input",()=>{clearTimeout(it.p);it.p=setTimeout(prev,300)});card.parentNode.addEventListener("click",e=>{if(e.target.closest(".pk"))setTimeout(prev)})}];

const full=kind=>{let o=$("rot");if(!o){o=document.createElement("div");o.id="rot";document.body.append(o);o.onclick=()=>o.classList.remove("on")}o.innerHTML=E[kind](S,imgs());o.classList.add("on")};
R.show=[it=>`<div class="card"><div class="prev" id="${it.id}" style="margin:0"></div></div>`,it=>{
 const d=()=>{$(it.id).innerHTML=`<label style="margin-top:0">📺 발표 화면 미리보기</label>${E[it.kind](S,imgs())}<p class="tip">${it.tip||"누르면 크게 — 짝에게 30초 동안 설명해 봐요"}</p>`;$(it.id).querySelector(".stg").onclick=()=>full(it.kind)};
 let t;document.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(d,300)});(on.img=on.img||[]).push(d);
 const f=()=>{if(!S.r_job&&S.job){S.r_job=S.job;save();const e=$("r_job");if(e)e.value=S.job}d()};setTimeout(f);document.addEventListener("click",e=>{if(e.target.closest("#nav,[data-send]"))setTimeout(f,60)})}];

// ---------- 보낸 뒤: 바뀐 그림을 따로 보내고(그림 1장 = 시트 1줄), 임무 완료 도장
W.sent=async(step,post,row)=>{
 const ok=S.ok=S.ok||[];if(!ok.includes(step))ok.push(step);save();marks();
 let o=$("stamp");if(!o){o=document.createElement("div");o.id="stamp";document.body.append(o)}o.innerHTML=`<div>임무 ${step+1} 완료!<small>${ok.length} / ${W.steps.length} ${W.stamp||"출동 도장"}</small></div>`;o.classList.remove("on");void o.offsetWidth;o.classList.add("on");setTimeout(()=>o.classList.remove("on"),1300);beep(220,.18,"square");vib(40);
 for(const id of["badge","poster"]){const at=S[id+"_at"],u=ls.get(ik(id));const sent=at+"|"+row["키"];if(!at||!u||S[id+"_sent"]===sent)continue;
  const r={"수업코드":code,"키":row["키"]+"|"+id,"반":S.ban,"번호":S.no,"모둠":S.team||"","캐릭터그림":u,"_json":JSON.stringify({img:id,ban:S.ban,no:S.no})};
  if(await post(r)){S[id+"_sent"]=sent;save()}else toast("그림은 아직 못 보냈어요. 저장 버튼을 한 번 더 눌러 주세요")}};
const marks=()=>document.querySelectorAll("#nav button").forEach((b,i)=>b.classList.toggle("ok",(S.ok||[]).includes(i)));setTimeout(marks);
return R};
