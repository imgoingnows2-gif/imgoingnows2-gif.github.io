// =====================================================================
// sx-pages-4.js · Rev.23 SciFi HTML 쪽: 활동 3과 정리 75~113쪽 (규칙: js/sx.js 머리말, 쪽 자리 CSS = css/sx/sx-pages-4.css)
// - 113쪽(49b)은 37-14 로 원본 그림 쪽 (SX 등록 없음)
// - 글자는 Rev.23 그림의 글자 그대로. 그림 = media/sx/<키>-<이름>.webp (Rev.23 그림에서 오려냄)
// =====================================================================
SX_ICON_ADD.push(
  `<symbol id="i4-shield" viewBox="0 0 24 24"><path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"/><path d="m8 12 3 3 5-6"/></symbol>`,
  `<symbol id="i4-folder" viewBox="0 0 24 24"><path d="M2.5 6.5a1.5 1.5 0 0 1 1.5-1.5h5l2 2.5h9a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5z"/></symbol>`,
  `<symbol id="i4-chev" viewBox="0 0 24 24"><path d="m5 5 7 7-7 7M12 5l7 7-7 7"/></symbol>`,
  `<symbol id="i4-pencil" viewBox="0 0 24 24"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="m14.5 5.5 3 3"/><path d="M13 21h8"/></symbol>`
);
// 37-2: 76~104쪽 SX 쪽 왼쪽 위 활동 탭 (웹앱 쪽 app3:… 은 탭 없음)
const sx4A3 = `<div class="ds-label is-left"><span><b>활동 3.</b> 확증편향 멈추기</span></div>`;
// 도전 1 · 2 · 3 첫 쪽(ch1pre · ch2pre · ch3pre)은 한 틀: 가운데 도전 탭 · 제목과 안내 줄(37-23 현행 hxBoxCh) · 멈 · 추 · 다 세 줄 · 요청사항43 43-1: 제목 「도전 N」 노랑 (전: 초록 = 다 색)
const sx4Ch = (n, name, scene, [m, c, d]) => `<div class="ds-stage">
  <div class="ds-frame"></div>${sx4A3}<div class="ds-label"><i></i>도전 ${n}<i></i></div>
  <div class="ds-head"><div class="ds-title tone-accent"><em>도전 ${n}</em> ${name}</div><div class="ds-sub">${scene}</div></div>
  <div class="rows">
    <div class="ds-box is-row tone-magenta"><strong>멈</strong><span>${m}</span></div>
    <div class="ds-box is-row"><strong>추</strong><span>${c}</span></div>
    <div class="ds-box is-row tone-green"><strong>다</strong><span>${d}</span></div>
  </div>
</div>`;
// 요청사항43 43-2 · 43-7: 차례로 나오는 칸(.step-band)을 47쪽(34)처럼 deck.js deckStepReveal 이 켬 = 화면을 누르면 바로 다음 칸.
// 도착 first ms 뒤부터 gap ms 마다 저절로 (그사이 눌러 켰으면 그때부터 gap 을 다시 기다림). ◀로 돌아오면 다 켠 채로. ◀ = 늘 앞 쪽 (켠 칸을 거두지 않음)
const sx4Steps = (first, gap) => (stage, done, ctx) => {
  const page = stage.parentElement;
  const n = stage.querySelectorAll(".step-band").length;
  const on = () => stage.querySelectorAll(".step-band.on").length;
  page.classList.add("steps-page");
  page.dataset.min = n;
  if (ctx.back) {
    stage.querySelectorAll(".step-band").forEach((b) => b.classList.add("on"));
    return done();
  }
  let seen = 0;
  const tick = () => {
    if (!ctx.alive()) return;
    if (on() === seen) deckStepReveal(1); // 마지막 칸이 켜지면 deckStepReveal 이 넘김 표시를 띄움
    seen = on();
    if (seen < n) setTimeout(tick, gap);
  };
  setTimeout(tick, first);
};
// 101쪽(t100a) 도장 = 46쪽(t55a) 도장 그대로
const sx4Stamp = SX.t55a.match(/<div class="stamp">[\s\S]*?<\/div>/)[0];
// 49a 왼쪽 위 탭: 「정리. 나의 느낀 점 작성하기 ›››」
const sx4Tab = `<div class="ds-label is-left tab"><span><svg class="ic"><use href="#i4-folder"/></svg><b>정리.</b> 나의 느낀 점 작성하기</span></div><svg class="ic chev"><use href="#i4-chev"/></svg>`;
Object.assign(SX, {
  // 75쪽 활동 3 여는 쪽: 「활동 3」 · 「확증편향 멈추기」 이름, 한 줄 다짐
  "43": `<div class="ds-stage">
  <div class="ds-frame"></div><div class="ds-label"><i></i>DIGITAL ESCAPE MISSION<i></i></div>
  <div class="ds-body is-center tone-green">
    <div class="ds-title no"><em>활동 3</em></div>
    <div class="ds-title is-h1 name">확증편향 멈추기</div>
    <div class="ds-rule"></div>
    <p class="ds-text t-lead sx4-sub">확증편향을 멈추고, 더 넓게 생각해 봅시다.</p>
  </div>
</div>`,
  // 76쪽 활동 3 안내: 멈·추·다를 세 도전(검색 · SNS · AI 대화)에 적용, 도전 카드 셋 강조
  // 요청사항43 43-1: 「활동 3」 상자 · 「도전 N」 꼬리표 = 노랑 (멈 · 추 · 다 색과 겹치지 않게, 전: 초록)
  // 요청사항43 43-2: 68쪽 먼저 가운데 묻는 문장 → 2.5초 뒤(누르면 바로) 문장이 위로 작아지며 올라가고 제목 · 카드 · 띠(.step-band)가 나옴. ◀ = 다 뜬 모습
  "a3pre": {
    later: true,
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>${sx4A3}
  <p class="sx4-ask">콩이 사건에서 연습한 <b class="sx4-m">멈</b>·<b class="sx4-c">추</b>·<b class="sx4-d">다</b>를,<br>우리가 매일 만나는 <b class="sx4-y">검색·SNS·AI</b>에서도 사용할 수 있을까요?</p>
  <div class="step-band">
  <div class="ds-head"><span class="ds-chip tone-accent">활동 3</span><div class="ds-title is-plain"><b>멈·추·다</b> 전략을 실제 상황에 적용해 봅시다.</div></div>
  <div class="cards">
    <div class="ds-box"><span class="ds-no is-text tone-accent">도전 1</span><strong>검색</strong><p>예방 접종, 맞아도 될까?</p></div>
    <div class="ds-box"><span class="ds-no is-text tone-accent">도전 2</span><strong>SNS</strong><p>제로 음료, 정말 건강에 좋을까?</p></div>
    <div class="ds-box"><span class="ds-no is-text tone-accent">도전 3</span><strong>AI 대화</strong><p>그 애는 나를 어떻게<br>생각하고 있을까?</p></div>
  </div>
  <div class="ds-foot"><div class="ds-strip">도전마다 멈·추·다를 차례로 해 봅니다.</div></div>
  </div>
</div>`,
    run: sx4Steps(2500, 2500),
  },
  // 77쪽 도전 1 검색: 상황 한 줄 + 멈 · 추 · 다 할 일 세 줄
  ch1pre: sx4Ch(1, "검색", "친구와 예방 접종 이야기를 하다 궁금한 것을 검색했습니다.", ["기사를 읽고, 지금 드는 내 생각을 골라 보세요.", "다른 정보를 찾을 수 있는 검색어를 써 보세요.", "새로 나온 기사까지 읽고 다시 판단해 보세요."]),
  // 86쪽 도전 2 SNS: 같은 틀
  ch2pre: sx4Ch(2, "SNS", "제로 음료에 대한 내 생각을 SNS에 글로 올립니다.", ["내 생각을 골라 글을 올리고, 달린 댓글을 읽어 보세요.", "내 생각과 다른 쪽 기사도 골라 읽어 보세요.", "내 글을 그대로 둘지, 고칠지 다시 판단해 보세요."]),
  // 93쪽 도전 3 AI 대화: 같은 틀
  ch3pre: sx4Ch(3, "AI 대화", "웹툰을 보고, 그 애가 나를 좋아하는지 AI와 이야기합니다.", ["AI와 대화한 뒤 내 생각과 확신 정도를 다시 골라 보세요.", "AI에게 반대 가능성도 물어보세요.", "다른 가능성까지 살펴보고 다시 판단해 보세요."]),
  // 106쪽 질문과 답: 「본 정보가 모두 거짓이었나?」 → 단서는 맞았고 확증편향에 갇혔던 것 (답 둘째 줄 강조)
  t98a: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX_LIFE}
  <div class="ask ds-box is-row">여러분이 수사하면서 본 정보가 모두 거짓이었나요?</div>
  <img class="art" src="./media/sx/t98a-scene.webp?v=2" alt="조각 단서들과 CCTV 전체 영상을 맞춰 보는 아이" style="left:calc(var(--u) * 40);top:calc(var(--u) * 232);width:calc(var(--u) * 1532)">
  <div class="ans ds-box">단서에 틀린 내용은 없었습니다. 일부 정보에 살이 붙어 사실이 부풀려졌고,<br><b>우리는 내 생각과 맞는 자료만 찾아보며 확증편향에 갇혔던 것입니다.</b></div>
</div>`,
  // 107쪽 일상으로 넓히기: 이번엔 CCTV 원본으로 확인했지만 일상(SNS · 기사 · AI)은 증거가 없음 → 더 조심 (노란 줄 강조)
  t98b: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX_LIFE}
  <div class="say ds-box">이번 사건에서는 CCTV 원본을 통해<br><b>진실을 확인할 수 있었습니다.</b><i class="tail"></i></div>
  <img class="art" src="./media/sx/t98b-scene.webp?v=1" alt="CCTV 원본과 SNS · 기사 · AI 사이에서 고민하는 아이" style="left:calc(var(--u) * 36);top:calc(var(--u) * 230);width:calc(var(--u) * 1522)">
  <div class="ans ds-box"><p>하지만 우리가 일상에서 접하는 정보의 진실을 <span class="ds-hl">이렇게 쉽게 확인할 수 있을까요?</span><br>일상에는 CCTV 원본 같은 분명한 증거가 없는 일이 많습니다. <span class="ds-hl">그래서 더 조심해야 합니다.</span></p></div>
</div>`,
  // 요청사항43 43-6: 101쪽 진짜 미션 해결 = 39쪽(35a) 모양 + 46쪽(t55a) CLEAR 도장. 첫 상자는 처음부터 색을 낮춘 채 도장,
  // 1초 뒤 둘째 상자에 도장(46쪽과 같은 움직임 · 소리 없음) → 색 낮춤 → 상자 아래 답. ◀ = 끝 모습. 학생 패드 = 100쪽 제출 뒤 화면 그대로 (deck.js deckHoldThrough)
  t100a: `<div class="ds-stage">
  <div class="ds-frame"></div>
  <img class="pic" src="./media/sx/35a-photo.webp?v=1" alt="콩이 사진" style="left:calc(var(--u) * 70);top:calc(var(--u) * 112);width:calc(var(--u) * 240);transform:rotate(-4deg)">
  <img class="pic" src="./media/sx/35a-file.webp?v=1" alt="사건 파일" style="right:calc(var(--u) * 60);top:calc(var(--u) * 90);width:calc(var(--u) * 280)">
  <div class="ds-head"><div class="ds-title"><svg class="ic"><use href="#i-aim"/></svg>진짜 <em>미션</em></div></div>
  <div class="goals">
    <div class="goal"><div class="ds-box done"><span class="ds-no tone-accent"><svg class="ic"><use href="#i-warn"/></svg></span><p>탈출을 방해한<br><b>함정의 정체</b>를 밝히고</p></div>${sx4Stamp}<p class="got">확증편향</p></div>
    <div class="goal g2"><div class="ds-box done"><span class="ds-no"><svg class="ic"><use href="#i-pin"/></svg></span><p>콩이의<br><b>정확한 위치</b>를 찾아</p></div>${sx4Stamp}<p class="got">동물병원</p></div>
  </div>
  <div class="ds-strip go"><svg class="ic"><use href="#i-send"/></svg>지아강에게 전송 완료!</div>
</div>`,
  // 요청사항43 43-7: 102쪽 같은 결론이라고 진실인 것은 아님. 세 문장이 위에서부터 2초 간격(누르면 바로 다음 문장). ◀ = 다 뜬 모습. 학생 패드 = 기다림
  t100b: {
    later: true,
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>
  <div class="sx4-says">
    <p class="s1">처음에는 같은 결론을 내려야 한다고 했습니다.</p>
    <p class="s2 step-band">하지만 같은 결론이라고 해서 <em>진실인 것은 아닙니다.</em></p>
    <p class="s3 step-band ds-box tone-accent">중요한 것은 <b>다른 가능성과 근거</b>까지 확인했는가입니다.</p>
  </div>
</div>`,
    run: sx4Steps(2000, 2000),
  },
  // 110쪽 MISSION RESULT: 경고 해제, 결과가 달랐던 이유 = 확증편향 (해제 초록, 확증편향 보색 분홍 강조 37-27)
  // 도착 소리(cleared) · 앞 쪽이 갈라지며 들어옴(SLIDE_SPLIT_IN) · ▶ 때 지아강 메시지(SLIDE_PRE_MSG)는 deck.js 가 그대로 함
  "35": `<div class="ds-stage">
  <div class="ds-frame"></div><div class="ds-label"><i></i>MISSION RESULT<i></i></div>
  <svg class="ring" viewBox="0 0 600 500" aria-hidden="true">
    <defs><clipPath id="sx4-35-cut"><path d="M480 70 120 430 0 500H600V0z"/></clipPath></defs>
    <circle cx="300" cy="250" r="232" class="tick"/><circle cx="300" cy="250" r="214" class="thin"/>
    <path d="M86 250A214 214 0 0 1 300 36" class="arc"/><path d="M300 36A214 214 0 0 1 478 131" class="arc g"/>
    <circle cx="300" cy="250" r="178" class="thin"/><circle cx="300" cy="250" r="160" class="tick2"/>
    <path d="M300 128 412 330H188z" class="tri off"/><path d="M300 188v70M300 288v6" class="tri off"/>
    <g clip-path="url(#sx4-35-cut)"><path d="M300 128 412 330H188z" class="tri on"/><path d="M300 188v70M300 288v6" class="tri on"/></g>
    <path d="M480 70 120 430" class="slash"/>
    <path d="M520 62 548 34M536 92 574 82M506 40 512 6" class="burst"/>
  </svg>
  <div class="sx4-ban ds-strip"><div class="ds-title is-h1 tone-green">경고가 <em>해제</em>되었습니다!</div></div>
  <div class="why ds-box is-row tone-green"><svg class="ic"><use href="#i4-shield"/></svg><span>조사 결과가 달랐던 이유: <b>확증편향</b></span></div>
</div>`,
  // 111쪽 지아강 인사 영상: 사진 자리에 영상(SLIDE_VIDEO[49] 과 같은 자리 · 같은 파일). 110쪽 메시지의 미리보기 그림이 이 자리로 날아옴
  // 재생 · 누르면 멈춤/이어서 · 끝나면 ▶ 빛남 = deck.js videoStart 그대로 (HTML 쪽이라 deck.js 가 부르지 않아 run 에서 부름)
  "49": {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>
  <div class="screen ds-cut is-flat"></div>
  <video class="vid-overlay" src="./media/opening/p49-greeting.mp4" poster="./media/opening/p49-greeting-first.webp?v=1" playsinline preload="auto" style="left:10%;top:10%;width:80%;height:80%"></video>
  <button class="vid-play" style="left:10%;top:10%;width:80%;height:80%" aria-label="재생">▶</button>
</div>`,
    run: (stage) => videoStart(stage.closest(".sx-page")),
  },
  // 112쪽 정리: 지금까지의 추리를 돌아보고 느낀 점 쓰기 (단서 카드 뒷면에), 「나의 느낀 점」 · 「적어보세요」 강조. 오른쪽 = 실제 단서카드 4쪽 그림(38-27, 접으면 겉에 오는 뒷면) + 연필
  "49a": `<div class="ds-stage">
  <div class="ds-frame"></div>${sx4Tab}
  <div class="sx4-side ds-cut is-flat"></div>
  <div class="ds-title is-plain head">지금까지의<br>추리를 돌아보고,<br><em>나의 느낀 점</em>을<br><em>적어보세요.</em></div>
  <div class="ds-rule sx4-bar"></div>
  <div class="how ds-box is-row"><svg class="ic"><use href="#i4-pencil"/></svg><span><b>단서 카드 뒷면에</b><br>이번 활동을 하며 느낀 점을<br><b>자유롭게 작성해 주세요.</b></span></div>
  <img class="card4" src="./media/sx/49a-card4.webp?v=1" alt="단서카드 4쪽: 잠깐, 내 생각 돌아보기">
  <svg class="ic pen"><use href="#i4-pencil"/></svg>
</div>`,
});
