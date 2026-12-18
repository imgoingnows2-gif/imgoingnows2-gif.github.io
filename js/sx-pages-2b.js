// =====================================================================
// sx-pages-2b.js · Rev.23 SciFi HTML 쪽: 활동 1 뒤 29~48쪽 (규칙: js/sx.js 머리말, 쪽 자리 CSS = css/sx/sx-pages-2b.css)
// - 글자는 Rev.23 그림의 글자 그대로. 그림 = media/sx/<키>-<이름>.webp (Rev.23 그림에서 오려냄)
// =====================================================================
// 새 아이콘 (선 그림, 이 묶음 전용 = i2b-)
SX_ICON_ADD.push(`<symbol id="i2b-cam" viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="13" height="11" rx="1.5"/><path d="M15.5 10.5 21.5 7v10l-6-3.5z"/></symbol>
<symbol id="i2b-clap" viewBox="0 0 24 24"><path d="M3 10h18v10.5H3z"/><path d="M3 10 2.3 6.2 19.6 3l.7 3.8z"/><path d="M7 5.5l2.5 3.6M12 4.6l2.5 3.6M17 3.7l2.4 3.4"/><path d="M10 13.2v4.6l4-2.3z"/></symbol>
<symbol id="i2b-like" viewBox="0 0 24 24"><path d="M7 10.5v10H3.5v-10z"/><path d="M7 10.5 11 3c1.6 0 2.5 1.2 2.2 2.8L12.6 9h6a2 2 0 0 1 2 2.4l-1.4 7.2a2 2 0 0 1-2 1.6H7"/></symbol>
<symbol id="i2b-chat" viewBox="0 0 24 24"><path d="M3.5 4.5h17v11H10l-5 4v-4H3.5z"/><path d="M8.5 10h.1M12 10h.1M15.5 10h.1" stroke-width="2.8"/></symbol>
<symbol id="i2b-heart" viewBox="0 0 24 24"><path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/></symbol>
<symbol id="i2b-findq" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15.2 15.2l6 6"/><path d="M8.2 8.3a1.8 1.8 0 1 1 2.4 1.7c-.4.2-.6.5-.6 1"/><path d="M10 13.2v.1"/></symbol>
<symbol id="i2b-cards" viewBox="0 0 24 24"><path d="M9 4.6 3.6 5.8 6.3 19.5l3.2-.7"/><rect x="9" y="3.5" width="11.5" height="17" rx="1"/><path d="M12.9 9.6a1.9 1.9 0 1 1 2.4 1.8c-.5.2-.6.5-.6 1"/><path d="M14.7 15.3v.1"/></symbol>
<symbol id="i2b-check" viewBox="0 0 24 24"><path d="M12 5.5h8.5v15.5H8v-5"/><path d="M14.5 10h3.5M14.5 13.5h3.5M11 17.5h7"/><circle cx="7.5" cy="8.5" r="5"/><path d="M5.2 8.7l1.6 1.6 3-3.3"/><path d="M4 12.3 1.5 15"/></symbol>
<symbol id="i2b-talk" viewBox="0 0 24 24"><path d="M2.5 3h11v7.5H7l-3 2.5v-2.5H2.5z"/><path d="M5 6h6M5 8h4"/><path d="M10.5 12.5h11V20H20v2.5L17 20h-6.5z"/><path d="M14.5 14.5l3 3.5M17.5 14.5l-3 3.5"/></symbol>`);
// 맨 위 표기 (37-2): 29~48쪽 = 왼쪽 활동 1 탭 (41쪽 모양). 가운데 「02」 탭은 지움(가운데 = 도전 · 표지 탭 자리, 활동 탭과 겹침). 웹앱 쪽(app1a · app1)과 원본 그림 쪽(43쪽 = 30)은 없음
const SX2B_TAB = `<div class="ds-label is-left"><span><b>활동 1.</b> 확증편향 경험하기</span></div>`;
// 29~32쪽 3 · 2 · 1 · START (37-10): 원본 숫자 그림(slide-22~25 누끼, 빛 번짐 포함) = media/sx/<키>-num.webp. h = 그림 높이(u), SciFi 숫자 크기에 맞춤
// 21쪽과 같은 틀은 그대로, 안쪽 칸에서 숫자만 0.4초 동안 아래→위 (deck.js SLIDE_COUNT · AUTO_ADVANCE 그대로)
const sx2bCount = (k, n, h) => `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="cd"><div class="num"><img src="./media/sx/${k}-num.webp?v=1" alt="${n}" style="height:calc(var(--u) * ${h})"></div></div>
</div>`;
// 45쪽 네 가지 시선 카드 한 장
const sx2bView = (n, tone, cap, tags, alt) => `<div class="ds-box${tone}"><span class="ds-no is-text">시선 ${n}</span><p class="cap">${cap}</p>
    <div class="win"><i></i><img src="./media/sx/29-v${n}.webp?v=1" alt="${alt}"></div>
    <div class="react"><span class="ds-cut is-flat"><svg class="ic"><use href="#i2b-like"/></svg></span><span class="ds-cut is-flat"><svg class="ic"><use href="#i2b-chat"/></svg></span><span class="ds-cut is-flat"><svg class="ic"><use href="#i2b-heart"/></svg></span></div>
    <p class="tags">${tags.join("<br>")}</p></div>`;
Object.assign(SX, {
  // 29쪽 카운트다운 3 · 30쪽 2 · 31쪽 1 · 32쪽 START: 숫자 하나만 크게, 칸 안에서 올라옴
  "22": sx2bCount("22", "3", 607),
  "23": sx2bCount("23", "2", 590),
  "24": sx2bCount("24", "1", 601),
  "25": sx2bCount("25", "START", 380),
  // 33쪽 1분 초시계 (37-11 현행 채용): 도트 시계 그림 + 원판 · 남은 시간 · 일시정지 버튼 (현행 hx-pages-center.js 25a, 그림 = 현행 media/hx/25a-*)
  // deck.js timerStart 가 .timer-fill · .timer-digits · .timer-btn · .timer-hit 를 그대로 움직임 (끝나면 알람 + 넘김 표시). .timer-page = 빈 곳을 눌러도 넘어가지 않음 (NAV36_NOCLICK)
  "25a": `<div class="ds-stage timer-page">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-body is-full is-center">
    <div class="watch"><img src="./media/sx/25a-watch.webp?v=1" alt="초시계"><canvas class="timer-fill" width="381" height="373" data-src="./media/sx/25a-fill.webp?v=1"></canvas><i class="timer-hit" title="누르면 일시정지 / 계속"></i></div>
    <canvas class="timer-digits" width="240" height="70" aria-label="남은 시간"></canvas>
    <button type="button" class="ds-btn timer-btn">일시정지</button>
  </div>
</div>`,
  // 34쪽 단서카드 안내 (02 칸 강조, 37-8 현행 움직임): 23 · 24쪽(16 · 16b, sx-pages-2.js)과 같은 판 · 같은 글. 02 칸 노란 빛 지지직 켜짐 → 2초 뒤 02 칸으로 확대하며 25b 로 (sxPickZoom, 2초 = deck.js AUTO_ADVANCE)
  "16c": { html: sx2Case(2), run: sxPickZoom("25b") },
  // 35쪽 영상 수사 시작 안내: 두 줄 안내, 「패드를 켜고 영상 수사」 강조 + 영상 4개 패드 그림 (0.5초 페이드 인)
  "25b": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-box msg"><p>단서카드의 2쪽을 모두 정리했다면 이제<br><b>패드를 켜고 영상 수사</b>를 시작하겠습니다.</p></div>
  <img class="pad" src="./media/sx/25b-tablet.webp?v=2" alt="영상 수사 화면이 켜진 패드">
</div>`,
  // 37쪽 영상 선택: 12개 중 처음 볼 영상 하나 고르기, 「신중하게 선택」 강조 (37-12: 아래 상자 그림 = 원본 클래퍼보드 누끼, 강조는 글 색만)
  "25c": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-box scr"><div class="tab"><svg class="ic"><use href="#i-find"/></svg><span class="ds-cut is-flat"><svg class="ic"><use href="#i2b-cam"/></svg>영상 선택</span></div><img src="./media/sx/25c-grid.webp?v=1" alt="영상 12개 가운데 하나를 고르는 화면"></div>
  <div class="ds-box is-row say"><img class="clap" src="./media/sx/25c-clap.webp?v=1" alt="재생 표시가 있는 클래퍼보드"><p>처음으로 볼 영상을 고르겠습니다.<br><span class="ds-hl">신중하게 선택</span>하세요.</p></div>
</div>`,
  // 39쪽 02 영상 수사 시작: 큰 제목 하나, 「시작」 강조 (도착하면 바로 넘김 표시, 3초 뒤 저절로 = deck.js). 37-13: 판 · 클래퍼보드 선 굵게, 열쇠구멍 없음
  "t39a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <img class="photo" src="./media/sx/t39a-photo.webp?v=2" alt="영상 사진"><svg class="ic pin"><use href="#i-pin"/></svg>
  <img class="note" src="./media/sx/t39a-note.webp?v=1" alt="물음표 쪽지">
  <span class="ds-no">02</span>
  <div class="ds-box plate"><div class="ds-title">영상 수사 <em>시작</em></div></div>
  <svg class="ic clap"><use href="#i2b-clap"/></svg>
</div>`,
  // 41쪽 활동 종료: 두 문장, 「활동이 종료되었습니다.」 강조
  "27": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-body is-full is-center">
    <div class="ds-rule"></div><div class="ds-pixel is-text ds-hl">활동이 종료되었습니다.</div>
    <div class="ds-rule"></div><div class="ds-pixel is-text">화면을 끄고 바른 자세로 앉아주세요.</div><div class="ds-rule"></div>
  </div>
</div>`,
  // 38-14: 아래 노란 글 = 「발표를 거부하면 … 들어 봅시다.」 (발표자 뽑기 설명은 보조 화면 체크리스트로)
  // 42쪽 우리 반의 추리 결과: 1차 수사 결과 원 그래프 + 항목별 발표자 뽑기, 「우리 반의 추리 결과」 강조 (채우기 · 뽑기 = deck.js r39Fill · r39Pick, .r39-page 안의 .r39-body · .r39-foot 를 씀)
  // 37-13: 그래프와 범례를 두른 테두리 판은 없음
  "28": {
    html: `<div class="ds-stage r39-page">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-head"><div class="ds-title is-h1">'콩이에게 무슨 일이 있었는지' <em>우리 반의 추리 결과</em></div></div>
  <div class="res"><div class="r39-body"></div></div>
  <div class="r39-foot"></div>
  <p class="note">발표를 거부하면 「다음 학생」을 누릅니다. 그렇게 추리한 이유를 들어 봅시다.</p>
</div>`,
    run(stage) {
      r39Fill(stage); // 뽑기(r39Pick)는 .deck-stage .r39-page = 이 stage 를 다시 채움
    },
  },
  // 44쪽 네 가지 시선: 같은 사건, 네 가지 결론. 질문 「왜 결론이 모두 다를까요?」 강조
  "29": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}<div class="ds-hud mis">MISSION</div>
  <div class="ds-head"><div class="ds-title">같은 사건을 조사했는데 <em>왜 결론이 모두 다를까요?</em></div><div class="mag"><i class="ds-rule is-plain"></i><svg class="ic"><use href="#i2b-findq"/></svg><i class="ds-rule is-plain"></i></div></div>
  <div class="views">
    ${sx2bView(1, "", "목줄이 문제야!", ["#목줄품질문제", "#목줄브랜드논란", "#무책임한업체"], "목줄이 풀린 강아지")}
    ${sx2bView(2, " tone-magenta", "납치일 수도 있어!", ["#강아지실종", "#납치의심", "#목격자를찾습니다"], "밤길에 문이 열린 승합차")}
    ${sx2bView(3, " tone-accent", "주인이 꾸민 사건?", ["#의심해봐야", "#자작극가능성", "#이상한점들"], "화면을 보며 의심하는 아이")}
    ${sx2bView(4, " tone-green", "학대받았을 거야!", ["#동물학대", "#제발멈춰주세요", "#강아지도소중해"], "웅크린 강아지")}
  </div>
</div>`,
  // 45쪽 수사를 방해한 의문의 함정: 함정을 알려면 수사 과정을 되돌아봐야 함, 「수사 과정」 강조 (도착하면 바로 넘김 표시 = deck.js). 37-15: 덫 그림 = 현행 t41a-trap
  "t41a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-head"><div class="ds-title tone-danger">수사를 방해한 <em>의문의 함정</em></div></div>
  <div class="ds-box is-row tone-danger msg"><img class="trap" src="./media/sx/t41a-trap.webp?v=1" alt="물음표가 뜬 덫"><p>함정이 무엇인지 알아보기 위해서는<br>여러분의 <span class="ds-mark">수사 과정</span>을 다시 살펴볼 필요가 있습니다.</p></div>
  <img class="scene" src="./media/sx/t41a-scene.webp?v=1" alt="지나온 단서 장면을 되감아 보는 탐정">
</div>`,
  // 46쪽 멈추기: 「멈추고」 + 스스로에게 던질 질문 두 개. 37-15: 멈춤 그림 = 현행 29a-pause
  "29a": `<div class="ds-stage tone-magenta">
  <div class="ds-frame"></div>${SX2B_TAB}
  <img class="stop" src="./media/sx/29a-pause.webp?v=1" alt="멈춤 표시">
  <div class="ds-box ttl"><div class="ds-title"><em>멈추고</em> 내 생각 확인하기</div></div>
  <div class="ds-box is-row q q1"><span class="ds-cut">?</span><span>지금 나는 <b>어떤 생각</b>에 빠져 있나요?</span></div>
  <div class="ds-box is-row q q2"><span class="ds-cut">?</span><span><b>다른 가능성</b>을 놓치고 있지는 않은가요?</span></div>
</div>`,
  // 47쪽 우리의 수사 과정에서 발견된 공통점: 확증편향 행동 셋. 도착하면 제목만, ▶ 마다 상자 하나씩 (deck.js SLIDE_STEPS · deckStepReveal)
  // 요청사항42 42-16: 첫 상자 형광 = 「의심 없이」 (전: 「그와 맞는 / 자료만」)
  "34": {
    later: true,
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-head"><div class="ds-title">우리의 수사 과정에서 발견된 <em>공통점</em></div><div class="ds-rule"></div></div>
  <div class="step-band s1"><div class="ds-box"><svg class="ic"><use href="#i2b-cards"/></svg><p>단서카드의<br>이야기만 믿고,<br><span class="ds-mark">의심 없이</span> 그와 맞는<br>자료만 찾았습니다.</p></div></div>
  <div class="step-band s2"><span class="ds-arrow">»</span><div class="ds-box"><svg class="ic"><use href="#i2b-check"/></svg><p>내 생각과 <span class="ds-mark">일치하는</span><br>정보에 더<br>주목하였습니다.</p></div></div>
  <div class="step-band s3"><span class="ds-arrow">»</span><div class="ds-box"><svg class="ic"><use href="#i2b-talk"/></svg><p>내 생각과 다른<br>댓글은 <span class="ds-mark">무시하거나</span><br><span class="ds-mark">가볍게</span> 여겼습니다.</p></div></div>
</div>`,
    // deckStepReveal 은 .steps-page 안의 .step-band 를 하나씩 켬 (on). ◀로 돌아오면 셋 다 켠 채로 (Rev.23 stepsMarkup 과 같음)
    run(stage, done, ctx) {
      stage.parentElement.classList.add("steps-page");
      stage.parentElement.dataset.min = "0";
      if (ctx.back) stage.querySelectorAll(".step-band").forEach((b) => b.classList.add("on"));
    },
  },
  // 36쪽 패드 사용 시 주의할 점. 37-12: 줄 앞 아이콘 = 현행 그림 셋 (media/hx/17-*)
  "17": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <div class="ds-head tone-danger"><div class="ds-title is-h1" style="display:flex;align-items:center;gap:var(--sp-xl)"><svg class="ic warn-ic"><use href="#i-warn"/></svg><em>패드 사용 시 주의할 점</em><svg class="ic warn-ic"><use href="#i-warn"/></svg></div></div>
  <div class="ds-body rules" style="top:calc(var(--u) * 228);bottom:calc(var(--u) * 90)">
    <div class="ds-box is-row"><img src="./media/sx/17-quiet.webp?v=1" alt="쉿 하는 얼굴"><span>수사 내용은 다른 친구에게는 <b>비밀</b>로 합니다.</span></div>
    <div class="ds-box is-row"><img src="./media/sx/17-pad.webp?v=1" alt="사선을 그은 태블릿"><span>패드로 <b>장난치거나 딴짓</b>을 하지 않습니다.</span></div>
    <div class="ds-box is-row"><img src="./media/sx/17-sound.webp?v=1" alt="소리 나는 스피커"><span>영상을 <b>너무 큰 소리</b>로 듣지 않습니다.</span></div>
  </div>
</div>`,
  // 35a (39쪽) · 요청사항40 40-25: 제목 「진짜 미션」 40 아래로 (전: 위에서 120)
  // 요청사항42 42-17: 제목 글씨(과녁 그림 포함) 1.3배, 위에서 185 (전: 기본 크기, 160). 아래 두 칸 둥근 표시 위(347)에 닿지 않음
  "35a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2B_TAB}
  <img class="pic" src="./media/sx/35a-photo.webp?v=1" alt="콩이 사진" style="left:calc(var(--u) * 70);top:calc(var(--u) * 122);width:calc(var(--u) * 240);transform:rotate(-4deg)">
  <img class="pic" src="./media/sx/35a-file.webp?v=1" alt="사건 파일" style="right:calc(var(--u) * 60);top:calc(var(--u) * 90);width:calc(var(--u) * 280)">
  <div class="ds-head" style="top:calc(var(--u) * 185)"><div class="ds-title" style="display:flex;align-items:center;gap:var(--sp-xl);font-size:calc(var(--fs-display) * 1.3)"><svg class="ic" style="font-size:.7em;color:var(--c-text)"><use href="#i-aim"/></svg>진짜 <em>미션</em></div></div>
  <div class="goals">
    <div class="ds-box"><span class="ds-no tone-accent"><svg class="ic"><use href="#i-warn"/></svg></span><p>탈출을 방해한<br><b>함정의 정체</b>를 밝히고</p></div>
    <div class="ds-box"><span class="ds-no"><svg class="ic"><use href="#i-pin"/></svg></span><p>콩이의<br><b>정확한 위치</b>를 찾아</p></div>
  </div>
  <div class="ds-strip go"><svg class="ic"><use href="#i-send"/></svg>지아강에게 전송하라!</div>
</div>`,
});
