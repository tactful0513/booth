// 발표 카드(16:9): speech(기조연설) · reso(공동 결의안). ../er/cards.js의 도구(esc·fit)를 이어서 쓴다.
(function(){
const W=window.WS,E=window.ER,{esc,fit}=E;
E.NB=n=>W.N.find(x=>x.n===n);
E.flag=(n,c="")=>{const x=E.NB(n);return x?`<img class="fl ${c}" src="f/${x.id}.png" alt="${x.n}">`:""};
E.chip=(v,s="")=>{const o=W.OPT.find(x=>x[0]===v);return o?`<b class="ch" style="--c:${o[2]}">${v}${s}</b>`:`<b class="ch no">–${s}</b>`};
E.speech=r=>{const n=E.NB(r.nat)||{n:"우리나라",en:"DELEGATION",c:"#1F5FBF"},p=r.pos||[];
 return `<div class="stg cSp" style="--c:${n.c}"><div class="lf">${E.flag(n.n)||'<span class="ph">🌐</span>'}<h2 style="font-size:${fit(n.n,5.4,3.6,5)}cqw">${esc(n.n)}</h2><small>${n.en} 대표단</small><div class="st3">${W.ART.map((a,i)=>`<span>${a.n}${E.chip(p[i])}<i>${a.t}</i></span>`).join("")}</div></div>
 <div class="rt"><div class="by">🎤 기조연설<a class="t45" role="button" data-t45>⏱ <span>45</span>초 시작</a></div>${r.sp1?`<q style="font-size:${fit(r.sp1,4,2.4,36)}cqw">${esc(r.sp1)}</q>`:'<q style="font-size:3cqw;opacity:.6">첫 문장은 장면이나 숫자로!</q>'}
 ${r.sp2?`<p><b>요구</b><span>${esc(r.sp2)}</span></p>`:""}${r.sp3?`<p><b>제안</b><span>${esc(r.sp3)}</span></p>`:""}</div></div>`};
E.reso=(r,im)=>{const p=r.reso||[],s=r.spons||[],k=s.length>4;return `<div class="stg cRe"><div class="pp"><div class="hd"><span>🌐 모의 UN 총회</span><h2>공동 결의안${r._no?` 제${r._no}호`:""}</h2><small>의제: 기후위기 대응을 위한 국제 사회의 공동 행동</small></div>
 ${W.ART.map((a,i)=>`<div class="ar"><b>${a.n}</b>${E.chip(p[i])}<p><i>${a.t}</i>${p[i]?a.o["ABC".indexOf(p[i])]:"아직 정하지 않았어요"}</p></div>`).join("")}
 <div class="ar f4"><b>제4조</b><b class="ch" style="--c:#7A4FD0">💡</b><p><i>우리의 새 아이디어</i>${esc(r.art4||"____________")}</p></div>
 <div class="sg"><small>공동 제안국<br><b>${s.length}개국</b></small>${s.map(n=>`<span class="${k?"k":""}">${E.flag(n)}<em>${esc(n.replace("사우디아라비아","사우디"))}</em></span>`).join("")}</div></div></div>`};
})();
