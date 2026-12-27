// 뉴로그램(뉴로 마케팅 디렉터 웹 활동지) — 학생 화면(app.js)과 선생님 화면(board.js)이 함께 쓰는 내용·도구
// 저장: 구글 시트 Apps Script(1명 = 1줄, 키 = 수업코드|반|번호). 하트·댓글은 각자 자기 줄의 lk·cm에 넣고, 읽을 때 모아서 센다.
window.N=(()=>{
const API="https://script.google.com/macros/s/AKfycbxyReqZUc3o6bZoR0HqrM5BaeHFM8tyLjgIRcJSzu1ym12ITjPUBRYZzrvZ74H0n75w/exec";
const Q=new URLSearchParams(location.search);
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const arr=v=>Array.isArray(v)?v:[],obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{},str=v=>typeof v==="string"?v:typeof v==="number"?String(v):"";

const SW=[{k:"cur",n:"호기심",e:"❓",c:"#5B5BF0"},{k:"sen",n:"감각",e:"🎧",c:"#FF6B35"},{k:"mir",n:"따라 하는 뇌",e:"🪞",c:"#1FA463"},{k:"sca",n:"희소성",e:"⏳",c:"#D99A00"},{k:"soc",n:"사회적 증거",e:"👥",c:"#EE2A7B"}];
const SWK=Object.fromEntries(SW.map(s=>[s.k,s]));
const TYPES={
 cur:{n:"호기심 탐험가",e:"🔍",d:"‘이게 뭐지?’를 못 참는 타입이에요. 질문으로 시작하는 광고, 결말을 숨기는 영상에 끝까지 붙잡혀요.",w:"“이거 진짜 될까?” 궁금해서 사 볼 때",s:"첫 3초를 붙잡는 후킹 카피"},
 sen:{n:"오감 미식가",e:"🎧",d:"소리·색·질감에 먼저 반응하는 타입이에요. 지글지글 소리, 촉촉한 발색 클로즈업에 약해요.",w:"영상만 봤는데 맛과 촉감이 느껴질 때",s:"클로즈업과 소리로 감각을 깨우는 연출"},
 mir:{n:"따라쟁이 거울",e:"🪞",d:"남이 하는 걸 보면 나도 하고 싶어지는 타입이에요. 맛있게 먹는 표정, 톡톡 바르는 동작에 몸이 먼저 반응해요.",w:"좋아하는 사람이 쓰는 걸 봤을 때",s:"따라 하고 싶은 동작과 표정을 잡아내는 눈"},
 sca:{n:"한정판 사냥꾼",e:"⏳",d:"‘오늘만’, ‘품절 임박’에 심장이 뛰는 타입이에요. 놓치면 손해라는 느낌에 빠르게 결정해요.",w:"남은 수량이 줄어드는 걸 볼 때",s:"지금 움직이게 만드는 마지막 한 줄"},
 soc:{n:"리뷰 탐정",e:"🕵️",d:"남들의 선택을 믿는 타입이에요. 별점, 판매량, ‘요즘 다들 쓰는’이라는 말에 마음이 놓여요.",w:"리뷰 1,000개와 별점 4.9를 봤을 때",s:"숫자와 후기로 믿음을 주는 구성"}};
// 테스트 10문항(스위치마다 2문항, 0~3점)
const TEST=[["‘이거 뭐지?’ 싶은 썸네일은 일단 눌러 본다","cur"],["먹방·ASMR 영상을 보면 나도 모르게 침이 고인다","sen"],["좋아하는 사람이 쓰는 제품은 나도 써 보고 싶다","mir"],["‘오늘만 이 가격’이라는 말에 마음이 급해진다","sca"],["살 때 리뷰 개수와 별점을 가장 먼저 본다","soc"],
 ["결말을 안 알려 주는 광고는 끝까지 보게 된다","cur"],["발색·질감 클로즈업을 보면 바로 써 보고 싶다","sen"],["누가 맛있게 먹는 걸 보면 같은 메뉴를 시킨다","mir"],["‘품절 임박’을 보면 일단 장바구니에 담는다","sca"],["‘요즘 다들 쓰는’ 제품이라면 믿음이 간다","soc"]];
const SCALE=["전혀 아니다","조금 그렇다","꽤 그렇다","완전 나다"];
const QUIZ=[["“이 틴트, 왜 또 품절일까?”로 시작하는 광고","cur","질문으로 시작하면 답이 궁금해서 계속 봐요"],["탄산 따르는 ‘치익—’ 소리를 3초 동안 들려준다","sen","소리만으로도 뇌는 맛을 떠올려요"],
 ["모델이 한 입 먹고 눈이 커지는 장면","mir","표정을 보면 거울 뉴런이 같이 반응해요"],["“오늘 단 하루, 준비 수량 소진 시 종료”","sca","놓치기 싫은 마음을 건드려요"],["“누적 판매 100만 개 · 리뷰 4.9점”","soc","남들도 샀다는 숫자가 믿음을 줘요"],
 ["“절대 혼자 먹지 마세요” — 이유는 맨 끝에 알려 준다","cur","빈칸이 생기면 뇌는 채우고 싶어 해요"],["크림을 손등에 펴 바르는 초근접 클로즈업","sen","질감이 눈으로 만져지는 느낌을 줘요"],["“1초에 1개씩 팔리는 샴푸”","soc","많이 팔린다는 말이 곧 증거가 돼요"],
 ["“시즌 한정 컬러, 재입고 없음”","sca","지금 아니면 못 산다는 신호예요"],["거울 앞에서 톡톡 바르는 모델을 보다가 나도 입술을 만진다","mir","동작을 보면 따라 하고 싶어져요"]];
const ADS=["1탄 · 15초 틴트 광고","2탄 · 샴푸 광고","3탄 · B급 광고 ①","4탄 · B급 광고 ②"];
// B급 배틀 가상 제품(실제 제품 아님)
const PRODS=[["🍬","졸음 순삭 껌","씹는 순간 눈이 번쩍 떠지는 껌","#ff9a3c,#ff3d77"],["💇","앞머리 사수 스프레이","태풍이 와도 앞머리만은 지키는 스프레이","#7f5af0,#2cb9ff"],["🧖","3초 건조 헤어 타월","두르면 3초 만에 머리가 마르는 타월","#00c9a7,#3a7bd5"],["🧦","발 냄새 실종 양말","체육 시간이 끝나도 향기로운 양말","#f7971e,#ffd200"],
 ["🥤","월요병 퇴치 음료","한 모금이면 월요일이 금요일 같아지는 음료","#ee2a7b,#6228d7"],["💄","급식 무적 틴트","짜장면을 먹어도 그대로인 틴트","#ff5f6d,#ffc371"],["🪮","정전기 제로 빗","겨울에도 머리가 차분해지는 빗","#11998e,#38ef7d"],["🌙","다크서클 지우개","시험 기간의 흔적을 지워 주는 컨실러","#4b6cb7,#182848"]];
const M=[{k:"test",t:"나의 소비 스위치 테스트",s:"10문항 · 나는 어떤 광고에 약할까?",cls:"1차시",who:"개인",e:"🧠",g:"#ff8a00,#e52e71"},{k:"hunt",t:"스위치 헌터",s:"광고 4편에서 켜진 스위치 찾기",cls:"1차시",who:"모둠",e:"🎯",g:"#7f5af0,#2cb9ff"},
 {k:"quiz",t:"스위치 퀴즈 게임",s:"10문제 · 콤보로 점수 올리기",cls:"1차시",who:"개인",e:"⚡",g:"#f9ce34,#ee2a7b"},{k:"lab",t:"실험실 기록",s:"시선 · 색 · 가격 실험",cls:"2차시",who:"개인",e:"🧪",g:"#00c9a7,#3a7bd5"},
 {k:"battle",t:"B급 한 줄 광고 배틀",s:"제품 뽑고 병맛 카피 쓰기",cls:"2차시",who:"모둠",e:"🤪",g:"#ee2a7b,#6228d7"},{k:"card",t:"뷰티 카드뉴스 기획서",s:"타깃 · 후킹 카피 · 4장 스케치",cls:"3차시",who:"개인",e:"🗞️",g:"#ff5f6d,#ffc371"},
 {k:"plan",t:"15초 광고 기획서",s:"3 · 7 · 5 스토리보드 4컷",cls:"4차시",who:"모둠",e:"🎬",g:"#4b6cb7,#182848"},{k:"judge",t:"발표회 심사표",s:"스위치 찾고 광고상 뽑기",cls:"5차시",who:"개인",e:"🏆",g:"#f7971e,#ffd200"}];
const KINDS={hunt:["🎯","스위치 헌터"],battle:["🤪","B급 배틀"],card:["🗞️","카드뉴스"],plan:["🎬","광고 기획"]};
const HOOKS=[["c1","호기심형"],["c2","공감형"],["c3","숫자 · 꿀팁형"]],CUTS=[["붙잡기","3초"],["매력","4초"],["매력","3초"],["행동","5초"]],AWARDS=[["후킹상","처음 3초에 멈춘 광고"],["감각상","가장 생생한 광고"],["카피상","한 줄이 귀에 남는 광고"],["스위치상","스위치를 가장 잘 켠 광고"]];
const done=(r,k)=>!!({test:r.type,hunt:r.hunt_at,quiz:r.quiz,lab:r.lab_at,battle:obj(r.battle).at,card:obj(r.card).at,plan:obj(r.plan).at,judge:r.judge_at})[k];
// 테스트 답 10개 → 스위치별 점수(0~6)와 유형. 동점이면 앞 스위치
const typeOf=a=>{const sc=SW.map(s=>TEST.reduce((x,q,i)=>x+(q[1]===s.k?+arr(a)[i]||0:0),0));return{sc,type:SW[sc.indexOf(Math.max(...sc))].k}};
const hookOf=c=>str(obj(c)[obj(c).pick||"c1"])||str(obj(c).c1)||str(obj(c).c2)||str(obj(c).c3);

// 시트 줄 → 학생 기록(깨진 줄, 같은 코드를 쓰는 다른 활동지의 줄은 버린다)
const okImg=u=>typeof u==="string"&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u)?u:"";  // 시트에서 온 그림은 이 형식만 화면에 넣는다
const parse=rows=>arr(rows).map(r=>{try{const j=JSON.parse(r.json);if(!(j&&j.app==="neuro"&&j.ban&&j.no))return null;if(okImg(r.img))Object.defineProperty(j,"_img",{value:r.img,enumerable:false,writable:true});return j}catch(e){return null}}).filter(Boolean);
const rid=r=>r.ban+":"+r.no;
// 선생님이 리셋하면 시트에 표식 줄(키 = 수업코드|__reset)이 생긴다. 그 시각 전에 온 기록은 선생님·학생 화면 모두에서 숨긴다(시트에는 남음)
async function fetchRows(code){const j=await(await fetch(API+"?code="+encodeURIComponent(code),{cache:"no-store",signal:AbortSignal.timeout?AbortSignal.timeout(25000):undefined})).json();if(!j.ok)throw new Error("load");
 let cut=0;arr(j.rows).forEach(x=>{try{const o=JSON.parse(x.json);if(o&&"reset"in o&&!o.ban)cut=o.reset?+new Date(x.at)||0:0}catch(e){}});
 const R=parse(cut?arr(j.rows).filter(x=>+new Date(x.at)>cut):j.rows);R.cut=cut;return R}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function post(row,tries=3){  // 여러 명이 한꺼번에 보내면 시트가 잠깐 잠기므로 쉬었다 다시 보낸다
 const opt={method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(row)};
 for(let i=0;i<tries;i++){try{const j=await(await fetch(API,opt)).json();if(j.ok)return 2}catch(e){}if(i<tries-1)await wait(800+Math.random()*2200)}
 try{await fetch(API,{...opt,mode:"no-cors"});return 1}catch(e){return 0}}
// 게시물 모으기 + 하트·댓글 세기
function posts(R){
 const P=[];R.forEach(r=>{const id=rid(r);
  if(r.hunt_at)P.push({id:"hunt:"+id,k:"hunt",r,at:+r.hunt_at});
  ["battle","card","plan"].forEach(k=>obj(r[k]).at&&P.push({id:k+":"+id,k,r,at:+r[k].at}))});
 const by=Object.fromEntries(P.map(p=>[p.id,p]));P.forEach(p=>{p.lk=0;p.cm=[]});
 R.forEach(r=>{Object.keys(obj(r.lk)).forEach(i=>by[i]&&r.lk[i]&&by[i].lk++);arr(r.cm).forEach(c=>c&&by[c.p]&&str(c.m)&&by[c.p].cm.push({m:str(c.m).slice(0,40),at:+c.at||0,nick:str(r.nick),av:str(r.av),who:rid(r)}))});
 P.forEach(p=>p.cm.sort((a,b)=>a.at-b.at));return P}
const chips=ks=>arr(ks).filter(k=>SWK[k]).map(k=>`<span class="sw" style="--c:${SWK[k].c}">${SWK[k].e} ${SWK[k].n}</span>`).join("");
// 게시물 그림 부분(피드·선생님 화면 공용)
function visual(p){const r=p.r;
 if(p.k==="battle"){const b=r.battle,pr=PRODS[+b.prod]||PRODS[0];return `<div class="vz vb" style="--g:${pr[3]}"><div class="em">${pr[0]}</div><small>${esc(pr[1])}</small><blockquote>“${esc(str(b.copy))}”</blockquote>${b.scene?`<p>🎬 ${esc(str(b.scene))}</p>`:""}<div class="sws">${chips(b.sw)}</div></div>`}
 if(p.k==="card"){const c=r.card;return `<div class="vz vc"><span class="tagc">1장 · 표지</span><blockquote>${esc(hookOf(c))}</blockquote><p>${esc(str(c.item))}${c.worry?` · “${esc(str(c.worry))}”`:""}</p><div class="dots">${["col1","col2","col3"].map(k=>c[k]?`<i>${esc(str(c[k]))}</i>`:"").join("")}</div></div>`}
 if(p.k==="hunt")return `<div class="vz vh">${arr(r.hunt).map((h,i)=>h&&(arr(h.sw).length||h.t)?`<div><b>${ADS[i]||""}</b><div class="sws">${chips(h.sw)}</div>${h.t?`<p>“${esc(str(h.t))}”</p>`:""}</div>`:"").join("")}</div>`;
 const pl=r.plan;return `<div class="vz vp"><small>🎬 ${esc(str(pl.co)||"우리 제작사")}</small><h4>${esc(str(pl.prod))}</h4><div class="sws">${chips(pl.sw)}</div>${okImg(r._img)?`<img class="sb" src="${r._img}" alt="4컷 스토리보드">`:""}<ol>${CUTS.map((c,i)=>{const x=obj(arr(pl.cuts)[i]);return `<li><b>${c[0]} ${c[1]}</b><span>${esc(str(x.line))||"—"}</span></li>`}).join("")}</ol></div>`}
return {API,Q,ls,esc,arr,obj,str,SW,SWK,TYPES,TEST,SCALE,QUIZ,ADS,PRODS,M,KINDS,HOOKS,CUTS,AWARDS,done,typeOf,hookOf,parse,rid,fetchRows,post,posts,chips,visual}})();
