// 바로교육 선생님 발표 화면 공용 틀 — 수업별 board.js가 STAGE(도구=>({views,click,parse,key}))로 화면 내용만 넣는다.
// ?code=수업코드 · ?demo(예시 자료) · 발표 중 키: ←/→ 이동, Space 박수, H 숨기기, F 전체 화면, Esc 닫기
// views: [이름, ()=>({n,h}) 한 장 현황판 | gal(종류, 목록, 정렬) 발표 카드 모음] · click(dataset, 무대 위인지) → true면 다시 그린다
window.STAGE=function(make){
const W=window.WS,E=window.ER,{esc,okImg}=E,$=id=>document.getElementById(id),Q=new URLSearchParams(location.search),DEMO=Q.has("demo");
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const API="https://script.google.com/macros/s/AKfycbxyReqZUc3o6bZoR0HqrM5BaeHFM8tyLjgIRcJSzu1ym12ITjPUBRYZzrvZ74H0n75w/exec";
const CODE=(Q.get("code")||Q.get("c")||W.code).trim(),HK=W.app+"_hide_"+CODE,BASE=CODE.split("-")[0];
let CUT=0,SEQ=0;   // 리셋 시각: 시트의 표식 줄(키 = 수업코드|__reset)이 가진 시각보다 먼저 온 기록은 보이지 않는다
let ROWS=[],IMG={},BAN="",V=0,HIDE=new Set(JSON.parse(ls.get(HK)||"[]")),CUR=-1,LIST=[];
const idk=r=>r.ban+"|"+r.no,im=r=>IMG[idk(r)]||{},avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
const idn=r=>`<span class="idn">${esc(r.ban)}반 ${esc(r.no)}번</span>`,nm=r=>r.nick?esc(r.nick):idn(r);
const rows=()=>ROWS.filter(r=>!BAN||r.ban===BAN),num=(v,a,b)=>(v=+v)>=a&&v<=b?v:0;

const gal=(kind,f,sort)=>()=>{const l=f().filter(r=>!HIDE.has(kind+idk(r)));l.sort(sort||((a,b)=>a.ban<b.ban?-1:a.ban>b.ban?1:a.no-b.no));return {n:l.length,kind,l}};
const app=make({W,E,$,ls,CODE,DEMO,rows,im,idk,idn,nm,num,avg,gal,show:f=>show(f),render:()=>render(),clap:()=>clap(),hidden:k=>HIDE.has(k)}),VW=app.views;

document.body.innerHTML=`<div class="tbar"><h1>${W.title}</h1><span class="pl" id="code">수업 ${esc(CODE)}${DEMO?" · 예시":""}</span><span class="pl" id="upd"></span><span class="sp"></span><select id="ban" aria-label="반 고르기"></select><button id="rnd" class="hot">🎲 발표자 뽑기</button><button id="anon">번호 가리기</button><button id="unh">숨김 해제</button><button id="rm">🏫 반 코드</button><button id="rs">🧹 리셋</button><button id="ru" style="display:none">↩ 리셋 취소</button><button id="qrb">학생 QR</button><button id="re">새로고침</button><button id="fs">⛶ 전체 화면</button></div>
<div class="vw" id="vw"></div><div id="main"></div><div id="stage"><div id="sc" style="display:contents"></div><div class="ctl"><button id="pv">◀</button><span id="pos"></span><button id="nx">▶</button><button id="cl">👏 박수</button><button id="hi">🙈 숨기기</button><button id="ex">✕ 닫기</button></div></div>
<div id="mq"><div><h2>📱 활동지 들어가기</h2><div id="qr"></div><p id="qu"></p></div></div>`;

function render(){
 const D=VW.map(v=>v[1]()),bans=[...new Set(ROWS.map(r=>r.ban))].sort();
 $("ban").innerHTML=`<option value="">전체 ${ROWS.length}명</option>`+bans.map(b=>`<option value="${esc(b)}"${b===BAN?" selected":""}>${esc(b)}반</option>`).join("");
 $("vw").innerHTML=VW.map((v,i)=>`<button class="${i===V?"on":""}">${v[0]}<em>${D[i].n}</em></button>`).join("");
 [...$("vw").children].forEach((b,i)=>b.onclick=()=>{V=i;location.hash=i+1;render()});
 const d=D[V];LIST=d.l||[];$("rnd").style.display=d.l?"":"none";$("unh").style.display=HIDE.size?"":"none";$("ru").style.display=CUT?"":"none";
 const h=d.l?(d.l.length?`<div class="gal">${d.l.map((r,i)=>`<button data-i="${i}" aria-label="크게 보기" style="animation-delay:${Math.min(i,12)*.04}s">${E[d.kind](r,im(r))}</button>`).join("")}</div>`:'<div class="none">아직 도착한 작품이 없어요.<br>활동지에서 「저장하고 다음으로」를 누르면 여기에 나타나요.</div>'):`<div class="one">${d.h}</div>`;
 FAST=d.fast;if(h!==last){const o=snap();$("main").innerHTML=h;last=h;slide(o)}   // 새 답안이 없으면 화면을 건드리지 않는다
}
let last="",FAST=0,SPEED=700;
// data-k가 같은 조각은 이전 자리에서 새 자리로 미끄러지듯 움직인다(data-w가 있으면 너비도)
const snap=()=>{const m={};document.querySelectorAll("#main [data-k]").forEach(e=>m[e.dataset.k]=e.getBoundingClientRect());return m};
const slide=o=>document.querySelectorAll("#main [data-k]").forEach(e=>{const a=o[e.dataset.k];if(!a||!e.animate)return;const b=e.getBoundingClientRect(),x=a.left-b.left,y=a.top-b.top,t={duration:app.speed?app.speed():SPEED,easing:"cubic-bezier(.3,1.1,.4,1)"};
 if("w"in e.dataset){if(Math.abs(a.width-b.width)>1)e.animate([{width:a.width+"px"},{width:b.width+"px"}],t)}else if(Math.abs(x)+Math.abs(y)>2)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:"translate(0,0)"}],t)});
$("main").onclick=e=>{const t=e.target.closest("button");if(!t)return;if(t.dataset.i)return open(+t.dataset.i);if(app.click&&app.click(t.dataset,false,t))render()};
let DRAW=null,hid;
function show(f){DRAW=f;$("sc").innerHTML=f();$("stage").classList.add("on");const l=CUR>=0;["pv","nx","pos","hi","cl"].forEach(k=>$(k).style.display=l?"":"none")}
function open(i){if(!LIST.length)return;CUR=(i+LIST.length)%LIST.length;const r=LIST[CUR],k=VW[V][1]().kind;$("pos").textContent=`${CUR+1} / ${LIST.length}`;show(()=>E[k](r,im(r)))}
const close=()=>{$("stage").classList.remove("on");CUR=-1;render()};
const wake=()=>{$("stage").classList.add("mv");clearTimeout(hid);hid=setTimeout(()=>$("stage").classList.remove("mv"),2500)};
// 박수 소리: 짧은 잡음 70번을 2초에 흩뿌려 만든다(소리 파일 없이). 소리가 막힌 기기에서는 조용히 넘어간다
let AC;const applause=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();const n=Math.floor(AC.sampleRate*2.2),bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0);
 for(let k=0;k<70;k++){const s=Math.floor(Math.random()*(n-2600)),g=.2+Math.random()*.4;for(let i=0;i<2400;i++)d[s+i]+=(Math.random()*2-1)*g*Math.exp(-i/330)}
 const src=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();f.type="bandpass";f.frequency.value=1700;f.Q.value=.5;v.gain.setValueAtTime(.9,AC.currentTime);v.gain.linearRampToValueAtTime(0,AC.currentTime+2.2);
 src.buffer=bf;src.connect(f).connect(v).connect(AC.destination);src.start()}catch(e){}};
const clap=()=>{applause();for(let i=0;i<36;i++){const s=document.createElement("div");s.className="cf";s.textContent=["👏","🎉","⭐","❤️","🎊"][i%5];s.style.left=Math.random()*98+"vw";s.style.animationDuration=2+Math.random()*2+"s";s.style.animationDelay=Math.random()*.6+"s";document.body.append(s);setTimeout(()=>s.remove(),4800)}};
const hideIt=()=>{if(CUR<0)return;HIDE.add(VW[V][1]().kind+idk(LIST[CUR]));ls.set(HK,JSON.stringify([...HIDE]));close()};
$("stage").onmousemove=wake;$("stage").onclick=e=>{const t=e.target.closest("#sc button,#sc [role=button]");if(t&&app.click){if(app.click(t.dataset,true,t))$("sc").innerHTML=DRAW();return}if(e.target.id==="stage")close();wake()};
$("pv").onclick=()=>open(CUR-1);$("nx").onclick=()=>open(CUR+1);$("ex").onclick=close;$("cl").onclick=clap;$("hi").onclick=hideIt;
$("unh").onclick=()=>{HIDE.clear();ls.set(HK,"[]");render()};
$("rnd").onclick=()=>{if(!LIST.length)return;let n=0,k=12+Math.floor(Math.random()*LIST.length);const g=()=>{open(n);if(n++<k)setTimeout(g,60+n*n*1.1);else clap()};g()};
const full=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()};
$("fs").onclick=full;$("re").onclick=()=>load();$("ban").onchange=e=>{BAN=e.target.value;render()};$("anon").onclick=()=>{$("anon").textContent=document.body.classList.toggle("anon")?"번호 보이기":"번호 가리기"};
const stu=location.href.replace(/board\.html.*$/,"")+"?c="+encodeURIComponent(CODE);
$("qrb").onclick=()=>{$("qr").innerHTML="";if(window.QRCode)new QRCode($("qr"),{text:stu,width:420,height:420});$("qu").textContent=stu.replace(/^https?:\/\//,"");$("mq").classList.add("on")};$("mq").onclick=()=>$("mq").classList.remove("on");
// 리셋(기록은 시트에 남고 화면에서만 비운다) · 반 코드(수업코드-반 코드로 따로 모으기)
const hold=v=>["rs","ru"].forEach(k=>$(k).disabled=!!v),mark=async on=>{hold(1);$("upd").textContent="저장 중… (10초쯤 걸려요)";let ok=0;for(let i=0;i<2&&!ok;i++)try{const j=await(await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({"수업코드":CODE,"키":CODE+"|__reset","_json":JSON.stringify({reset:on?1:0})})})).json();ok=j.ok}catch(e){}hold(0);if(!ok){alert("저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.");return load()}
 if(on){HIDE.clear();ls.set(HK,"[]");if(app.reset)app.reset()}await load()};
if(DEMO)["rm","rs"].forEach(k=>$(k).style.display="none");
$("rs").onclick=()=>{const N=ROWS.length;if(confirm(`지금까지 모인 기록 ${N}건을 선생님 화면에서 비울까요?\n\n· 수업 ${CODE}의 모든 선생님 화면에서 함께 비워져요.\n· 지금부터 학생이 새로 보내는 답만 보여요.\n· 「리셋 취소」를 누르면 되돌릴 수 있어요.`))mark(1)};
$("ru").onclick=()=>{if(confirm("리셋을 취소하고, 리셋 전에 모인 기록을 다시 보일까요?"))mark(0)};
$("rm").onclick=()=>{const v=prompt("반 코드를 적어 주세요 (예: 1, 2, A)\n\n· 반 코드마다 기록이 따로 모여요.\n· 정한 뒤에는 학생들이 이 화면의 「학생 QR」로 들어와야 해요.\n· 비우고 확인을 누르면 반 구분 없이 모아요.",CODE.slice(BASE.length+1));if(v==null)return;const r=v.replace(/[^0-9A-Za-z가-힣]/g,"").replace(/반$/,"").slice(0,8);Q.delete("c");Q.set("code",BASE+(r?"-"+r:""));Q.set("qr","1");location.search=Q.toString()};
if(Q.has("qr")){Q.delete("qr");history.replaceState(null,"",location.pathname+"?"+Q+location.hash);setTimeout(()=>$("qrb").click(),400)}
document.onkeydown=e=>{const on=$("stage").classList.contains("on");if(e.key==="Escape"){$("mq").classList.remove("on");if(on)close()}if(/^f$/i.test(e.key)&&!e.ctrlKey)full();if(app.key)app.key(e,on);if(!on)return;
 if(CUR>=0){if(e.key==="ArrowRight"||e.key==="PageDown")open(CUR+1);if(e.key==="ArrowLeft"||e.key==="PageUp")open(CUR-1);if(e.key===" "){e.preventDefault();clap()}if(/^h$/i.test(e.key))hideIt()}};

async function load(){
 if(DEMO){const d=window.DEMO_DATA(E);ROWS=d.rows;IMG=d.img;return render()}
 try{const my=++SEQ,j=await(await fetch(API+"?code="+encodeURIComponent(CODE)+"&t="+Date.now())).json(),R=[],G={};if(my!==SEQ)return;
  let cut=0;(j.rows||[]).forEach(x=>{try{const o=JSON.parse(x.json);if(o&&"reset"in o&&!o.ban)cut=o.reset?+new Date(x.at)||0:0}catch(e){}});CUT=cut;
  (j.rows||[]).forEach(x=>{let o;try{o=JSON.parse(x.json)}catch(e){return}if(!o||!o.ban||!o.no)return;if(cut&&!(+new Date(x.at)>cut))return;if(app.parse)app.parse(o);if(o.img){const u=okImg(x.img);if(u)(G[idk(o)]=G[idk(o)]||{})[o.img]=u}else R.push({...o,at:x.at})});
  ROWS=R;IMG=G;$("upd").textContent="업데이트 "+new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"});if(!$("stage").classList.contains("on"))render()}
 catch(e){$("upd").textContent="불러오기 실패 — 인터넷 연결 확인";if(!ROWS.length)render()}}
V=Math.min(Math.max((parseInt(location.hash.slice(1))||1)-1,0),VW.length-1);
load();let tk=0;if(!DEMO)setInterval(()=>{if(FAST||++tk%4===0)load()},5000);   // 보통 20초, 표결처럼 급한 화면은 5초마다
};
