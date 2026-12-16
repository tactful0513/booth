// 발표용 카드(16:9) — 학생 화면 미리보기와 선생님 발표 화면이 같은 그림을 쓴다. 크기는 모두 cqw라 작은 칸에도, 전체 화면에도 그대로 맞는다.
(function(){
const W=window.WS,esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const jong=s=>{const c=String(s).trim().slice(-1).charCodeAt(0);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28>0:null};
const josa=(s,a,b)=>{const j=jong(s);return j==null?`${a}(${b})`:j?a:b};           // 을/를처럼 받침에 맞는 조사
const fit=(s,max,min,n)=>{const l=[...String(s||"")].length;return l<=n?max:Math.max(min,max*n/l)};  // 글이 길면 글자를 줄인다
// 밖에서 들어온 그림은 JPEG 데이터만 그린다(예시 화면의 SVG는 이 파일 안에서만 만든다)
const okImg=u=>typeof u==="string"&&(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u)||DEMO.has(u))?u:"";
const DEMO=new Set(),svg=(a,bg,w=640,h=480)=>{const u="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${a.map(([e,x,y,s])=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${e}</text>`).join("")}</svg>`);DEMO.add(u);return u};
const T=v=>W.TYPES.find(t=>t.v===v)||{e:"🏥",t:"",s:"",j:"",c:"#1554CA"},TAG=v=>W.TAGS.find(t=>t.v===v);
const ecg=`<svg class="ecg" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path d="${[0,1,2,3].map(i=>`${i?"L":"M"}${i*300} 40h110l14-12 14 12h30l10 10 16-48 18 70 12-32h26l16-10 16 10h18`).join("")}"/></svg>`;
const face=(img,r)=>okImg(img)?`<img src="${okImg(img)}" alt="학생이 만든 그림">`:`<span class="ph">${T(r.type).e}</span>`;
const by=r=>`<span class="idn">${esc(r.ban)}반 ${esc(r.no)}번</span>${r.team?`<span class="tm">${esc(r.team)}</span>`:""}`;

function badge(r,im={}){const t=T(r.type);return `<div class="stg cBadge" style="--c:${t.c}">${ecg}<div class="lan"></div><div class="idc"><div class="hd">응급 의료팀<i></i></div><div class="pic">${face(im.badge,r)}</div><h3 style="font-size:${fit(r.nick||"이름 없음",4,2.4,7)}cqw">${esc(r.nick||"이름 없음")}</h3><p>${esc(r.job||"직무 탐색 중")}</p><div class="bar"></div></div>
 <div class="tx"><div class="by">${by(r)}</div><small>미래의</small><h2 style="font-size:${fit(r.job||"의료진",7.4,3.4,7)}cqw">${esc(r.job||"의료진")}</h2>${t.t?`<div class="ty">${t.e} <b>${t.t}</b> ${t.s}</div>`:""}${r.why?`<q style="font-size:${fit(r.why,2.9,2.1,28)}cqw">${esc(r.why)}</q>`:""}</div></div>`}

function poster(r,im={}){const p=okImg(im.poster);return `<div class="stg cPoster${p?"":" np"}">${p?`<figure><img src="${p}" alt="모둠이 만든 포스터 그림"></figure>`:""}<div class="tx"><div class="by">${r.team?`<b>${esc(r.team)}</b> 윤리위원회`:`<span class="idn">${esc(r.ban)}반 ${esc(r.no)}번</span> 윤리위원회`}</div>
 <h2>우리 병원은<br><em style="font-size:${fit(r.rule||"____",p?6.6:9,p?3.4:5,p?7:10)}cqw">${esc(r.rule||"____")}</em>${r.rule?josa(r.rule,"을","를"):"을"}<br>가장 먼저 본다.</h2>${r.rule_why?`<p>왜냐하면 <b>${esc(r.rule_why)}</b> 때문이다.</p>`:""}
 <div class="eth">${W.ETH.map(e=>`<span class="${r.eth===e.v?"on":""}">${e.e} ${e.t}</span>`).join("")}</div>${r.twist?`<div class="tw">조건이 바뀐다면? <b>${r.twist==="그대로"?"⭕ 그대로 둔다":"✏️ 고친다"}</b>${r.twist_why?` — ${esc(r.twist_why)}`:""}</div>`:""}</div></div>`}

const STOP=[["🎒","지금","#1554CA"],["🏫","진학","#FF6B35"],["📜","자격","#33394C"],["🏥","직무","#2E9E5B"],["🚀","그다음","#D93A2B"]],SX=[12,31,50,69,88],SY=[32.6,28,32.6,28,32.6];
function road(r,im={}){const job=r.r_job||r.job||"나의 길",v=[[r.now1,r.now2,r.now3].filter(Boolean),[r.r_edu],[r.r_lic],[r.r_work],[r.r_next]].map(a=>a.filter(Boolean));
 return `<div class="stg cRoad"><div class="av">${face(im.badge,r)}</div><div class="ti"><div class="by">${by(r)}</div><h2 style="font-size:${fit(job,4.8,3,14)}cqw"><span>${esc(r.nick||"나")}의 로드맵</span>${esc(job)}</h2></div>
 <svg class="rd" viewBox="0 0 1000 562" aria-hidden="true"><path class="r1" d="M-20 340C60 345 80 326 120 326S240 280 310 280S440 326 500 326S620 280 690 280S820 326 880 326S980 290 1020 270"/><path class="r2" d="M-20 340C60 345 80 326 120 326S240 280 310 280S440 326 500 326S620 280 690 280S820 326 880 326S980 290 1020 270"/></svg>
 ${STOP.map(([e,n,c],i)=>`<div class="pin" style="left:${SX[i]}cqw;top:${SY[i]}cqw;--c:${c}">${e}</div><div class="st ${i%2?"up":"dn"}" style="left:${SX[i]}cqw;--c:${c}"><b>${n}</b>${v[i].length?(i?`<p>${esc(v[i][0])}</p>`:`<ul>${v[0].map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`):'<p class="no">아직 비어 있어요</p>'}</div>`).join("")}
 ${r.me?`<div class="me">나는 <b>${esc(r.me)}</b>한 사람이라서 이 길이 맞다.</div>`:""}</div>`}
window.ER={esc,josa,fit,okImg,svg,T,TAG,ecg,by,badge,poster,road};
})();
