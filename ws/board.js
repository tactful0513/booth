// 바로교육 웹 활동지 공용 선생님 화면 — 수업별 cfg.js의 window.WS(steps·board) 설정으로 만든다. ?code=수업코드, ?demo 로 예시 보기.
(function(){
const W=window.WS,B=W.board,$=id=>document.getElementById(id),Q=new URLSearchParams(location.search),DEMO=Q.has("demo");
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
let API=ls.get(W.app+"b_api")||W.api||"https://script.google.com/macros/s/AKfycbxyReqZUc3o6bZoR0HqrM5BaeHFM8tyLjgIRcJSzu1ym12ITjPUBRYZzrvZ74H0n75w/exec";
let CODE=Q.get("code")||ls.get(W.app+"b_code")||W.code,ROWS=[],BAN="전체",VIEW=0,L=[],CUT=0,SEQ=0;   // CUT: 리셋 시각(시트의 표식 줄, 키 = 수업코드|__reset)
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const IT={};W.steps.forEach(s=>s.items.forEach(it=>{if(it.id)IT[it.id]=it}));
// 답안 한 칸을 글로: 위젯 종류에 맞춰 풀어 쓴다
const fmt=(r,id)=>{const it=IT[id]||{},v=r[id];if(v==null||v===""||(Array.isArray(v)&&!v.length))return "";
 if(it.t==="ox"){const n=it.qs.filter((q,i)=>v[i]===q[1]).length;return v.filter(Boolean).length?`${it.qs.length}문제 중 ${n}개 정답`:""}
 if(it.t==="scale")return r[id+"_type"]||"";
 if(it.t==="chart")return `${it.target}년 예측 ${v}${it.u2||""}`+(r[id+"_a"]?"\n"+r[id+"_a"]:"");
 if(it.t==="shop")return v.join(", ")+(r[id+"_ok"]!=null?`\n→ 시험 ${it.tests.length}개 중 ${r[id+"_ok"]}개 통과`:"");
 if(it.t==="slider")return v==50?"중간 (50)":v<50?`${it.l} 쪽 (${100-v})`:`${it.r} 쪽 (${v})`;
 if(it.t==="flash")return v.filter(c=>c[0]&&c[1]).map(c=>`Q. ${c[0]} → ${c[1]}`).join("\n")+(r[id+"_ok"]?`\n테스트 ${r[id+"_ok"]}`:"");
 return Array.isArray(v)?v.join(", "):String(v)};
const lbl=id=>(B.labels||{})[id]||(IT[id]||{}).label||id,idn=r=>`<span class="idn">${esc(r.ban)}반 ${esc(r.no)}번${r.team?" · "+esc(r.team):""}</span>`;
document.title="선생님 화면 — "+W.title.replace(/^\S+\s/,"");
document.body.className="board";
document.body.innerHTML=`<div class="bar"><h1>${W.title}</h1><span class="pill" id="code"></span><span class="pill" id="cnt"></span><span class="pill" id="upd"></span><span class="sp"></span>
<button id="bRm">🏫 반 코드</button><button id="bRs">🧹 리셋</button><button id="bRu" style="display:none">↩ 리셋 취소</button><button id="bAn">번호 가리기</button><button id="bQR">학생 QR</button><button id="bRe">새로고침</button><button id="bSet">설정</button></div>
<div class="tabs"><span id="tabs" style="display:contents"></span><i></i><span id="views" style="display:contents"></span></div>
<div class="wrap"><div class="side">${B.ranks.map((k,i)=>`<div class="card"><h3>${k.t}</h3><div class="rank" id="rk${i}"></div></div>`).join("")}
<div class="card"><p class="tip" style="margin:0">카드를 누르면 한 학생의 답안 전체를 크게 볼 수 있어요. 15초마다 자동으로 새로 불러와요.</p></div></div><div><div class="grid" id="grid"></div></div></div>
<div class="overlay" id="ov"><div id="big"></div></div>
<div class="modal" id="mQR"><div class="card"><h2 style="margin-top:0">📱 학생 입장 QR</h2><div id="qrBox"></div><p id="qrUrl"></p><button class="btn full" onclick="this.closest('.modal').classList.remove('on')">닫기</button></div></div>
<div class="modal" id="mSet"><div class="card"><h2 style="margin-top:0">⚙️ 설정</h2><label>수업 코드 (학생 QR과 같아야 해요)</label><input id="iCode"><label>구글 시트 웹 앱 주소 (Apps Script)</label><input id="iApi">
<p class="tip">기본 주소가 이미 들어 있어요. 학교별로 시트를 나누고 싶을 때만 바꾸세요.</p><button class="btn full" id="sOk">저장</button></div></div>`;
const studentURL=()=>location.href.replace(/board\.html.*$/,"").replace(/[?#].*$/,"")+(CODE===W.code?"":"index.html?c="+encodeURIComponent(CODE));
async function load(){
 if(DEMO){ROWS=(B.demo||[]).map(x=>({...x,at:new Date()}));return render()}
 try{const my=++SEQ,r=await fetch(API+"?code="+encodeURIComponent(CODE)+"&t="+Date.now()),j=await r.json();if(my!==SEQ)return;
  const all=(j.rows||[]).map(x=>{let o={};try{o=JSON.parse(x.json)||{}}catch(e){}o.at=x.at;return o});let cut=0;all.forEach(o=>{if("reset"in o&&!o.ban)cut=o.reset?+new Date(o.at)||0:0});CUT=cut;
  ROWS=all.filter(o=>o.ban&&o.no&&(!cut||+new Date(o.at)>cut));$("bRu").style.display=cut?"":"none";
  $("upd").textContent="업데이트 "+new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"});render()}
 catch(e){$("upd").textContent="불러오기 실패 — 인터넷/설정 확인"}}
function rank(el,arr){const m={};arr.flat().forEach(v=>v&&(m[v]=(m[v]||0)+1));const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,7),mx=top[0]?top[0][1]:1;
 el.innerHTML=top.length?top.map(([k,v])=>`<div>${esc(k)}<i style="width:${v/mx*100}%"></i></div><em>${v}</em>`).join(""):'<span class="tip">아직 없어요</span>'}
function render(){
 const bans=["전체",...[...new Set(ROWS.map(r=>r.ban))].sort()];if(!bans.includes(BAN))BAN="전체";
 $("tabs").innerHTML=bans.map(b=>`<button class="${b===BAN?"on":""}">${b==="전체"?"전체":esc(b)+"반"}</button>`).join("");
 $("tabs").querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{BAN=bans[i];render()});
 $("views").innerHTML=B.views.map((v,i)=>`<button class="${i===VIEW?"on":""}">${v.t}</button>`).join("");
 $("views").querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{VIEW=i;render()});
 L=ROWS.filter(r=>BAN==="전체"||r.ban===BAN).sort((a,b)=>a.ban<b.ban?-1:a.ban>b.ban?1:a.no-b.no);
 $("cnt").textContent="제출 "+L.length+"명";$("code").textContent="수업 "+CODE+(DEMO?" (예시 데이터)":"");
 B.ranks.forEach((k,i)=>rank($("rk"+i),L.map(r=>{const v=IT[k.id]&&IT[k.id].t==="scale"?(r[k.id+"_type"]||"").split(" · "):r[k.id];return Array.isArray(v)?v:[v]})));
 const v=B.views[VIEW],col=["#1554CA","#FF6B35","#33394C","#14A06F"][VIEW%4];
 const h=L.map((r,i)=>{const body=v.ids.map(id=>[lbl(id),fmt(r,id)]).filter(x=>x[1]);if(!body.length)return "";
  if(v.one)return `<div class="one" data-i="${i}">${v.pre||""}<span style="color:var(--b)">${esc(body[0][1])}</span>${v.post||""}<small>${idn(r)}</small></div>`;
  return `<div class="tm pfc" data-i="${i}"><div class="hd" style="background:${col}"><div><small>${idn(r)}</small><b>${esc(v.head&&fmt(r,v.head)||v.t)}</b></div><span>${v.e||""}</span></div>
  <div class="bd">${body.filter(x=>!v.head||x[0]!==lbl(v.head)).map(([a,b])=>`<b>${esc(a)}</b><p style="white-space:pre-wrap">${esc(b)}</p>`).join("")}</div></div>`}).join("");
 $("grid").innerHTML=h||`<div class="empty">${L.length?"이 보기에 해당하는 답안이 아직 없어요.":"아직 제출한 학생이 없어요.<br>학생들이 활동지에서 「저장하고 다음으로」를 누르면 여기에 나타나요."}</div>`;
 $("grid").querySelectorAll("[data-i]").forEach(c=>c.onclick=()=>big(L[+c.dataset.i]))}
function big(r){
 $("big").innerHTML=`<div class="hd" style="background:#1554CA"><div><small>${idn(r)}</small><h2>${esc(B.title?fmt(r,B.title)||"답안":"답안")}</h2></div></div><div class="cvs">
 ${W.steps.map((s,n)=>s.items.filter(it=>it.id&&!(B.hide||[]).includes(it.id)).map(it=>[`${"①②③④⑤⑥⑦⑧"[n]} ${lbl(it.id)}`,fmt(r,it.id)]).filter(x=>x[1]).map(([a,b])=>`<div class="${b.length>40?"w":""}"><b>${esc(a)}</b>${esc(b)}</div>`).join("")).join("")}</div>
 <p class="tip" style="padding:0 28px 18px">화면을 누르면 닫혀요</p>`;$("ov").classList.add("on")}
$("ov").onclick=()=>$("ov").classList.remove("on");$("bRe").onclick=load;
$("bAn").onclick=()=>{$("bAn").textContent=document.body.classList.toggle("anon")?"번호 보이기":"번호 가리기"};
$("bQR").onclick=()=>{$("qrBox").innerHTML="";new QRCode($("qrBox"),{text:studentURL(),width:280,height:280});$("qrUrl").textContent=studentURL();$("mQR").classList.add("on")};
$("bSet").onclick=()=>{$("iCode").value=CODE;$("iApi").value=API;$("mSet").classList.add("on")};
$("sOk").onclick=()=>{const c=$("iCode").value.trim(),a=$("iApi").value.trim();if(!c||!a)return alert("두 칸을 모두 적어 주세요.");CODE=c;API=a;ls.set(W.app+"b_code",c);ls.set(W.app+"b_api",a);$("mSet").classList.remove("on");load()};
// 리셋(기록은 시트에 남고 화면에서만 비운다) · 반 코드(수업코드-반 코드로 따로 모으기)
const hold=v=>["bRs","bRu"].forEach(k=>$(k).disabled=!!v),mark=async on=>{hold(1);$("upd").textContent="저장 중… (10초쯤 걸려요)";let ok=0;for(let i=0;i<2&&!ok;i++)try{const j=await(await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({"수업코드":CODE,"키":CODE+"|__reset","_json":JSON.stringify({reset:on?1:0})})})).json();ok=j.ok}catch(e){}hold(0);if(!ok){alert("저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.");return load()}await load()};
if(DEMO)["bRm","bRs"].forEach(k=>$(k).style.display="none");
$("bRs").onclick=()=>{const N=ROWS.length;if(confirm(`지금까지 모인 기록 ${N}건을 선생님 화면에서 비울까요?\n\n· 수업 ${CODE}의 모든 선생님 화면에서 함께 비워져요.\n· 지금부터 학생이 새로 보내는 답만 보여요.\n· 「리셋 취소」를 누르면 되돌릴 수 있어요.`))mark(1)};
$("bRu").onclick=()=>{if(confirm("리셋을 취소하고, 리셋 전에 모인 기록을 다시 보일까요?"))mark(0)};
$("bRm").onclick=()=>{const B0=CODE.split("-")[0],v=prompt("반 코드를 적어 주세요 (예: 1, 2, A)\n\n· 반 코드마다 기록이 따로 모여요.\n· 정한 뒤에는 학생들이 이 화면의 「학생 QR」로 들어와야 해요.\n· 비우고 확인을 누르면 반 구분 없이 모아요.",CODE.slice(B0.length+1));if(v==null)return;const r=v.replace(/[^0-9A-Za-z가-힣]/g,"").replace(/반$/,"").slice(0,8);CODE=B0+(r?"-"+r:"");ls.set(W.app+"b_code",CODE);
 Q.set("code",CODE);history.replaceState(null,"",location.pathname+"?"+Q);ROWS=[];render();load();$("bQR").click()};
load();if(!DEMO)setInterval(load,15000);
})();
