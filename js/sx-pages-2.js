// =====================================================================
// sx-pages-2.js · Rev.23 SciFi HTML 쪽: 활동 1 앞 14~28쪽 (규칙: js/sx.js 머리말, 쪽 자리 CSS = css/sx/sx-pages-2.css)
// - 글자는 Rev.23 그림의 글자 그대로. 그림 = media/sx/<키>-<이름>.webp (Rev.23 그림에서 오려냄)
// =====================================================================
// 새 아이콘 (선 그림, 이 묶음 전용 = i2-)
SX_ICON_ADD.push(`<symbol id="i2-ask" viewBox="0 0 24 24"><circle cx="5.5" cy="15" r="2"/><circle cx="12" cy="14" r="2.3"/><circle cx="18.5" cy="15" r="2"/><path d="M2 21.5c0-2 1.5-3.5 3.5-3.5M8.3 21.5c0-2.3 1.6-4 3.7-4s3.7 1.7 3.7 4M22 21.5c0-2-1.5-3.5-3.5-3.5"/><path d="M2.5 2.5h6.5v5H6.5L4.5 9V7.5h-2z"/><path d="M15 2.5h6.5v5h-2V9l-2-1.5H15z"/><path d="M5 4.3a.8.8 0 1 1 .9.8v.6M18 4.3a.8.8 0 1 1 .9.8v.6"/></symbol>
<symbol id="i2-agree" viewBox="0 0 24 24"><circle cx="5.5" cy="15" r="2"/><circle cx="12" cy="14" r="2.3"/><circle cx="18.5" cy="15" r="2"/><path d="M2 21.5c0-2 1.5-3.5 3.5-3.5M8.3 21.5c0-2.3 1.6-4 3.7-4s3.7 1.7 3.7 4M22 21.5c0-2-1.5-3.5-3.5-3.5"/><path d="M7.5 2h9v6h-3L12 9.8 10.5 8h-3z"/><path d="M9.8 5l1.6 1.4 2.8-2.8"/></symbol>
<symbol id="i2-exit" viewBox="0 0 24 24"><path d="M12.5 21V3h9v18"/><path d="M12.5 3l5 2.5v13.5l-5 2"/><circle cx="6" cy="5.5" r="1.8"/><path d="M6 8.3 4.6 13.5l3 2.2 1 5.3M4.6 13.5 2.3 17M6 8.3l3 2.5 2.3-1M5.6 9.6 2.8 11"/></symbol>
<symbol id="i2-paw" viewBox="0 0 24 24"><g fill="currentColor" stroke="none"><path d="M12 12.5c2.6 0 5 2.4 5 4.6 0 1.6-1.3 2.4-2.6 2.4-1 0-1.6-.5-2.4-.5s-1.4.5-2.4.5C8.3 19.5 7 18.7 7 17.1c0-2.2 2.4-4.6 5-4.6z"/><ellipse cx="6" cy="10.5" rx="1.7" ry="2.1"/><ellipse cx="9.5" cy="6.5" rx="1.7" ry="2.2"/><ellipse cx="14.5" cy="6.5" rx="1.7" ry="2.2"/><ellipse cx="18" cy="10.5" rx="1.7" ry="2.1"/></g></symbol>
<symbol id="i2-note" viewBox="0 0 24 24"><path d="M4 3h11v18H4z"/><path d="M7 7.5h5M7 11.5h5M7 15.5h3"/><path d="M20.8 8.2l-6.6 6.6-.9 3 3-.9 6.6-6.6z"/></symbol>
<symbol id="i2-clap" viewBox="0 0 24 24"><path d="M3 10h18v10.5H3z"/><path d="M3 10 2.3 6.2 19.6 3l.7 3.8z"/><path d="M7 5.5l2.5 3.6M12 4.6l2.5 3.6M17 3.7l2.4 3.4"/><path d="M10 13.2v4.6l4-2.3z"/></symbol>
<symbol id="i2-noshare" viewBox="0 0 24 24"><circle cx="7" cy="13" r="2.2"/><circle cx="17" cy="13" r="2.2"/><path d="M2.8 21.5c0-2.4 1.8-4.2 4.2-4.2s4.2 1.8 4.2 4.2M12.8 21.5c0-2.4 1.8-4.2 4.2-4.2s4.2 1.8 4.2 4.2"/><path d="M8 2.5h8v5h-3.5L11 9V7.5H8z"/><path d="M10 5h.1M12 5h.1M14 5h.1"/><path d="M21.5 2.5 2.5 21.5" style="stroke:var(--c-danger)" stroke-width="2.6"/></symbol>
<symbol id="i2-alert" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v6.5M12 16.5v.5"/></symbol>
<symbol id="i2-cam" viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/></symbol>
<symbol id="i2-phone" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></symbol>
<symbol id="i2-heart" viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/></symbol>
<symbol id="i2-spk" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></symbol>
<symbol id="i2-mark" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></symbol>
<symbol id="i2-share" viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></symbol>
<symbol id="i2-print" viewBox="0 0 24 24"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="1"/><path d="M6 14h12v7H6z"/></symbol>`);

// 맨 위 표기 (37-2): 표지 = 가운데 「DIGITAL ESCAPE MISSION」 탭, 활동 1 쪽(16~48쪽) = 왼쪽 활동 탭 (41쪽 모양)
const SX2_COVER = `<div class="ds-label"><i></i>DIGITAL ESCAPE MISSION<i></i></div>`;
const SX2_TAB = `<div class="ds-label is-left"><span><b>활동 1.</b> 확증편향 경험하기</span></div>`;
// 21 · 22쪽 음성 인식 판 = 현행 채용 (37-7): 제목 · 마이크와 양옆 소리 막대 · 상태 글 · 아래 띠. 두 쪽이 같은 자리라 넘어갈 때 판이 그대로 있음
// 22쪽 = .rec 가 0.2초부터 3초 동안 막대를 오르내리고 아래 띠를 왼쪽부터 채움 (현행 .hx-rec, 소리 recStart · recDone = deck.js SLIDE_SOUND_LATER)
const SX2_WAVE = `<span class="wave" aria-hidden="true">${"<i></i>".repeat(14)}</span>`;
const sx2Voice = (rec, title, status, say) => `<div class="ds-stage${rec ? " rec" : ""}">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-body is-full is-center has-foot">
    <p class="ds-text t-h1">${title}</p>
    <div class="mic">${SX2_WAVE}<img class="ds-pic" src="./media/sx/18b-mic.webp?v=1" alt="마이크">${SX2_WAVE}</div>
    <p class="ds-text t-lead status">${status}</p>
  </div>
  <div class="ds-foot"><div class="ds-strip is-lg say"><span>${say}</span></div></div>
</div>`;
// 23 · 24쪽 단서카드 지급 판 = 34쪽(16c, sx-pages-2b) 과 같은 짜임. pick = 노란 빛 칸 (0 = 없음, 1 = 01 칸, 2 = 02 칸) = tone-accent sx-pick (CSS = sx-pages-2.css 공용)
const sx2Case = (pick) => {
  const box = (n, body, img, alt) => `<div class="ds-box is-fig t-body${pick === n ? " tone-accent sx-pick" : ""}"><span class="ds-no">0${n}</span><p>${body}</p><img src="./media/sx/16-${img}.webp?v=1" alt="${alt}"></div>`;
  return `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-head"><div class="ds-title">CASE FILE <em>단서카드 지급</em></div><div class="ds-sub">사건을 해결하기 위해 단서카드를 지급합니다!</div></div>
  <div class="ds-body is-cols">
    ${box(1, "2쪽의 단서 내용을<br>자세히 읽고,<br><b>내 생각</b>을 적어요.", "cards", "단서카드 2쪽")}
    <span class="ds-arrow">»</span>
    ${box(2, "태블릿으로<br>총 <b>4개</b>의 영상을<br>끝까지 시청해요.", "tablet", "영상 4개가 뜬 패드")}
    <span class="ds-arrow">»</span>
    ${box(3, "영상을 다 보고 나서<br>단서카드 3쪽에<br><b>최종 의견</b>과 <b>그 근거</b>를 작성해요.", "sheet", "단서카드 3쪽")}
  </div>
</div>`;
};
// 24 · 34쪽 떠날 때: 고른 칸을 화면 가운데로 0.6초 확대 → 0.3초 사라지며 다음 쪽(to)으로 (현행 hxBoxZoom 채용, 37-8)
// deck.js fxExit 가 data-exit 를 읽어 .fx-exit-sxzoom 을 붙이고 0.9초 기다림 (◀ 등 다른 쪽으로 갈 때는 확대 없음). 넘어가는 때 = deck.js AUTO_ADVANCE
const sxPickZoom = (to) => (stage) => {
  const page = stage.parentElement, s = stage.getBoundingClientRect(), b = stage.querySelector(".sx-pick").getBoundingClientRect();
  const cx = ((b.left + b.width / 2 - s.left) / s.width) * 100, cy = ((b.top + b.height / 2 - s.top) / s.height) * 100;
  Object.assign(page.dataset, { exit: "sxzoom", exitTo: to, exitMs: "900" });
  page.style.setProperty("--zo", `${cx}% ${cy}%`);
  page.style.setProperty("--zx", `${50 - cx}%`);
  page.style.setProperty("--zy", `${50 - cy}%`);
  page.style.setProperty("--zz", (Math.min(s.width / b.width, s.height / b.height) * 0.92).toFixed(3));
};
// 요청사항40 40-7: 7쪽(15) 안내 글 상자 = 기사가 들어온 뒤 가운데에 떴다가 흐려지며 사라짐 (때 = sx-pages-2.css .sx2-hint). 요청사항42 42-10: 다 뜬 뒤 1.5초만 떠 있음 (전: 4초)
// 떠 있는 동안 화면 어디를 눌러도 바로 사라지고 쪽은 그대로 (onclick 이 있어 deck.js 화면 누르기에서 빠짐). ◀ 로 오면 띄우지 않음
const sx2Hint = (stage, done, ctx) => {
  if (ctx.back) return;
  stage.insertAdjacentHTML("beforeend", `<div class="sx2-hint" onclick="this.remove()"><div class="ds-box">기사 전체를 읽기보다는 상황만 간략히 파악하고 넘어갑니다.</div></div>`);
  const el = stage.lastElementChild;
  el.addEventListener("animationend", (e) => e.animationName === "sx2-hint-out" && el.remove());
};
// 26 · 27쪽 단서카드 더미 (앞 카드에 발자국)
const sx2Cards = `<div class="ds-cards"><span class="ds-cut"><svg class="ic"><use href="#i2-paw"/></svg></span><span class="ds-cut"><svg class="ic"><use href="#i2-paw"/></svg></span><span class="ds-cut"><svg class="ic"><use href="#i2-paw"/></svg></span></div>`;

Object.assign(SX, {
  // 14쪽 활동 1 표지: 활동 이름과 이야기 한 줄, 「활동 1」 강조
  "13": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_COVER}
  <div class="ds-body is-full is-center">
    <div class="ds-title no"><em>활동 1</em></div>
    <div class="ds-title is-h1">확증편향 경험하기</div>
    <div class="ds-rule"></div>
    <p class="ds-text t-lead">디지털 방에 갇힌 우리, 진실을 밝혀야 나갈 수 있습니다.</p>
  </div>
</div>`,
  // 15쪽 지아강 라이브 방송 (맨 위 표기 없음): 휴대폰 화면(영상과 같은 9:16)에서 영상이 바로 재생 (누르면 멈춤 / 이어서, 끝나면 넘김 표시 = deck.js videoStart)
  "14": {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>
  <div class="phone"><video class="vid-overlay" src="./media/opening/p14-live.mp4" poster="./media/sx/14-screen.webp?v=1" playsinline preload="auto"></video><button type="button" class="vid-play" aria-label="재생">▶</button></div>
</div>`,
    run(stage) { videoStart(stage.parentElement); }, // deck.js 의 영상 장치를 그대로 부름 (vid-page 가 아니어서 deck 이 스스로 부르지 않음)
  },
  // 16쪽 뉴스 기사: 콩이 실종 사건 소개, 「실종 사건」 강조. 기사 화면이 오른쪽에서 밀려 들어옴 → 「속보」 깜빡임 → 아랫줄 (Rev.23 SLIDE_NEWS 와 같은 때)
  "15": {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-pixel is-text ttl">배우 ‘지아강’의 반려견 ‘콩이’ <span class="red">실종 사건</span></div>
  <p class="note">※현존하지 않는 가상 속 인물입니다.</p>
  <div class="news">
    <p class="crumb"><b>연예</b> &gt; 연예일반</p>
    <h3>배우 지아강, 반려견 ‘콩이’ 실종… “애타게 찾고 있어요”</h3>
    <p class="meta">입력 20XX. X. X. 10:30 | 수정 20XX. X. X. 11:08</p>
    <div class="tools"><svg class="ic"><use href="#i2-spk"/></svg><span>가</span><svg class="ic"><use href="#i2-mark"/></svg><svg class="ic"><use href="#i2-share"/></svg><svg class="ic"><use href="#i2-print"/></svg></div>
    <p class="lede">20XX년 X월X일 오후 5시경, 한강공원 산책 중 사라져<br>팬들 SNS·전단지로 수색 동참…경찰에 수사 접수</p>
    <img class="main" src="./media/sx/15-main.webp?v=1" alt="콩이를 안은 지아강">
    <div class="body1">
      <p>배우 지아강 씨의 반려견 '콩이'가 산책 중 사라져 팬들과 시민들의 걱정이 커지고 있다.</p>
      <p>지아강 씨는 20XX년 X월X일 자신의 SNS를 통해 "20XX년 X월X일 오후 5시경, 한강공원에서 콩이와 산책을 하던 중 잠시 목줄이 풀린 틈에 뛰어갔고, 이후 보이지 않았다"며 "지금도 애타게 찾고 있다. 꼭 다시 만나고 싶다"고 호소했다.</p>
      <p>지아강 씨는 평소 SNS를 통해 콩이에 대한 애정을 자주 드러내며 "가족 같은 존재", "내 삶의 이유"라고 표현해 왔다.</p>
      <p>실종 소식이 전해지자 팬들은 SNS에 수색 게시물을 올리고, 한강공원 일대에 전단지를 부착하는 등 자발적으로 찾기에 나섰다. 관련 게시글은 실시간으로 확산되며 많은 이들의 관심과 응원을 받고 있다.</p>
    </div>
    <p class="cap">실종된 반려견 '콩이'와 배우 지아강 / 사진=지아강 인스타그램</p>
    <div class="body2">
      <p>경찰에도 수사 접수가 빗발치고 있다. 해당 경찰서는 "현재 주변 CCTV 확인 및 목격자 탐문 등 수사를 진행 중"이라고 밝혔다.</p>
      <p>콩이는 흰색 비숑 프리제 종으로, 몸무게 4kg 가량이며 분홍색 하네스를 착용하고 있을 당시 실종된 것으로 알려졌다.</p>
      <p>지아강 씨는 "작은 제보라도 큰 힘이 된다"며 "끝까지 포기하지 않고 찾겠다"고 밝혔다.</p>
    </div>
    <div class="side">
      <h4>많이 본 뉴스</h4>
      <ol><li>“믿기지 않아”…배우 지아강 반려견 실종 소식에 팬들 충격</li><li>지아강 소속사 “현재 모든 스케줄 중단, 찾는 데 집중”</li><li>한강공원 산책로 일대 수색 강화…<br>시민 제보 이어져</li><li>반려견 전문가 “실종 후 24시간이 가장 중요”</li><li>#콩이를찾습니다 해시태그 트렌드 1위</li></ol>
      <h4>함께 보면 좋은 뉴스</h4>
      <div class="thumbs">
        <figure><img src="./media/sx/15-th1.webp?v=1" alt=""><figcaption>지아강과 콩이, 늘 함께한 일상<small>SNS 속 다정한 모습 화제</small></figcaption></figure>
        <figure><img src="./media/sx/15-th2.webp?v=1" alt=""><figcaption>팬들이 만든 수색 전단지<small>한강공원 일대에 부착</small></figcaption></figure>
        <figure><img src="./media/sx/15-th3.webp?v=1" alt=""><figcaption>한강공원 산책 시 주의사항<small>반려견 목줄 착용 꼭 지켜주세요</small></figcaption></figure>
      </div>
    </div>
    <div class="poster">
      <h5><span class="red">콩이</span>를 찾습니다</h5>
      <p class="when">실종 일시: 20XX년 X월X일 오후 5시경<br>실종 장소: 서울 한강공원 (뚝섬유원지 인근)</p>
      <ul><li>견종: 비숑 프리제</li><li>성별: 수컷(중성화)</li><li>나이: 3살</li><li>몸무게: 4kg</li><li>특징: 흰색 털,<br>분홍색 하네스 착용</li></ul>
      <img class="dog" src="./media/sx/15-dog.webp?v=1" alt="콩이 사진">
      <p class="reward">결정적 제보해 주신 분께 사례하겠습니다.<br><b>제보: 010-XXXX-XXXX</b></p>
    </div>
    <div class="tips">
      <h4>실종 반려견 발견 시 주의사항</h4>
      <div><span><svg class="ic"><use href="#i2-alert"/></svg>무리하게<br>따라가거나<br>잡으려 하지 마세요</span><span><svg class="ic"><use href="#i2-cam"/></svg>사진을 찍어<br>위치와 시간을<br>기록해 주세요</span><span><svg class="ic"><use href="#i2-phone"/></svg>위 연락처로<br>즉시 제보해<br>주세요</span><span><svg class="ic"><use href="#i2-heart"/></svg>따뜻한 관심과<br>도움이 콩이를<br>돌아오게 합니다</span></div>
      <small>팬들의 자발적으로 제작한 찾아요 전단지</small>
    </div>
  </div>
  <b class="badge">속보</b>
  <p class="foot">※현재 경찰은 인근 CCTV 영상을 확보하여 분석 중입니다.</p>
</div>`,
    run: sx2Hint, // 40-7
  },
  // 17쪽 탈출 조건 안내: 모두가 같은 결론이어야 탈출, 「같은 결론」 강조. 왼쪽 원본 문 그림(37-6) · 오른쪽 큰 세 줄 · 세 단계 + 실패 조건 경고
  "t17a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-head"><div class="ds-title"><em class="tone-magenta">탈출</em> 조건 <em>안내</em></div></div>
  <div class="ds-box panel">
    <img class="door" src="./media/sx/t17a-door.webp?v=1" alt="자물쇠로 잠긴 문">
    <p class="msg">이번 방탈출은<br>모두가 <b class="ds-mark">같은 결론</b>에 도달해야만<br>탈출할 수 있습니다!</p>
    <div class="steps">
      <div class="ds-box"><svg class="ic"><use href="#i2-ask"/></svg><span>각자 정보를<br>확인하고</span></div>
      <span class="ds-arrow">»</span>
      <div class="ds-box"><svg class="ic"><use href="#i2-agree"/></svg><span>같은 결론으로<br>의견을 모은 뒤</span></div>
      <span class="ds-arrow">»</span>
      <div class="ds-box tone-accent"><svg class="ic"><use href="#i2-exit"/></svg><span>탈출에 성공!</span></div>
    </div>
  </div>
  <div class="ds-strip is-warn tone-danger warn"><span>결론이 여러 개로 나뉘면, <b>탈출할 수 없습니다!</b></span></div>
</div>`,
  // 18쪽 SYSTEM NOTICE: 단서카드 → 3·2·1 → 1분 조사 순서, 「1분간 조사」 강조 + 시작 전 열지 않기 경고
  "18": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-head"><div class="ds-title">SYSTEM NOTICE</div><div class="ds-rule"></div></div>
  <div class="ds-body is-split has-foot">
    <div class="ds-cards"><span class="ds-cut"></span><span class="ds-cut"></span><span class="ds-cut">?</span></div>
    <div>
      <p class="ds-text t-lead">설명이 끝나면 단서 카드를 나누어 드리겠습니다.</p>
      <p class="ds-text t-h2">카운트다운 후, <b>1분간 조사</b>합니다.</p>
      <div class="flow">
        <div class="ds-stack"><span class="ds-chip">시작 카운트다운</span><div><span class="ds-count">3</span><span class="ds-count">2</span><span class="ds-count">1</span></div></div>
        <span class="ds-arrow">»</span>
        <div class="ds-stack"><span class="ds-chip">조사 시간</span><div class="ds-timer"><img src="./media/sx/18-watch.webp?v=1" alt="초시계">01:00</div></div>
      </div>
    </div>
  </div>
  <div class="ds-foot"><div class="ds-strip is-warn tone-danger is-lg"><span>시작 전 <span class="ds-hl">단서카드</span>를 열어 보지 않기!</span></div></div>
</div>`,
  // 19쪽 수업시간 약속 = 현행 채용 (37-7): 가운데 두 줄 글 · 약속하는 손 그림
  "t20a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-body is-full is-center">
    <p class="ds-text t-h1">여러분은 탐정들이지만 지금은 <span class="ds-hl">수업시간</span>입니다.</p><div class="ds-rule"></div>
    <p class="ds-text t-h2">수업시간에 소리를 지르거나 떠들지 않겠다고 <span class="ds-mark">약속할 수 있나요?</span></p>
    <img class="ds-pic" src="./media/sx/t20a-promise.webp?v=1" alt="새끼손가락을 걸고 약속하는 두 손">
  </div>
</div>`,
  // 20쪽 음성 기록 안내 = 현행 채용 (37-7): 체크 목록과 방패 그림 · 가운데 글
  "18a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-body is-full is-center">
    <img class="ds-pic" src="./media/sx/18a-record.webp?v=1" alt="체크 목록과 방패">
    <p class="ds-text t-h1">수사 주의사항을 지키겠다는 여러분의 약속을 <span class="ds-hl">음성 기록</span>으로 남기겠습니다.</p>
  </div>
</div>`,
  // 21쪽 음성 인식 대기 = 현행 채용 (37-7): 곧 외칠 말 안내, 「라고 외칠 것!」 강조 (▶ = 「음성 인식 시작」, deck.js SLIDE_NEXT_TIP)
  "18b": sx2Voice(false, "잠시 후 음성 인식을 진행합니다.", "음성 인식 대기 중…", `“네, 지킬 수 있습니다!”<span class="ds-hl">라고 외칠 것!</span>`),
  // 22쪽 음성 인식 중 = 현행 채용 (37-7): 0.2초부터 3초 동안 막대가 오르내리고 아래 띠가 왼쪽부터 참. 다 차면(3.2초) 넘김 표시
  "18c": {
    later: true,
    html: sx2Voice(true, "음성 인식을 진행합니다.", "음성 인식 중", `“네, 지킬 수 있습니다!”`),
    run: (stage, done, ctx) => setTimeout(() => ctx.alive() && done(), ctx.back ? 0 : 3200),
  },
  // 23쪽 단서카드 지급: 세 단계(단서 읽고 생각 쓰기 → 영상 4개 → 최종 의견과 근거)
  "16": sx2Case(0),
  // 24쪽 단서카드 지급 (01 칸 고름) = 현행 움직임 채용 (37-8): 01 칸 노란 빛 지지직 → 2초 뒤(AUTO_ADVANCE) 01 칸으로 확대하며 16a. 소리 select = deck.js SLIDE_SOUND
  "16b": { html: sx2Case(1), run: sxPickZoom("16a") },
  // 25쪽 01 단서카드 보고 추리하기: 단서 → 내 추리 쓰기 → 영상자료 수사 예고, 「사건 추리하기」 강조 (0.5초 페이드 인)
  "16a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}<span class="ds-no top">01</span>
  <div class="ds-head"><div class="ds-title is-h1">단서카드의 단서 보고 <em>사건 추리하기</em></div></div>
  <img class="cards" src="./media/sx/16a-cards.webp?v=1" alt="단서카드 1쪽과 2쪽">
  <div class="ds-box guide">
    <div class="row"><span class="ds-count"><svg class="ic"><use href="#i-find"/></svg></span><p>단서카드에는 콩이의 행방에 대한<br><span class="ds-hl">단서</span>가 있습니다.</p></div>
    <div class="row"><span class="ds-count"><svg class="ic"><use href="#i2-note"/></svg></span><p>카드를 받으면 단서를 자세히 살펴보고,<br>그 아래에 <span class="ds-hl">여러분의 추리</span>를 정리해 써 보세요.</p></div>
    <div class="row ds-box tone-magenta"><svg class="ic"><use href="#i2-clap"/></svg><p>정리가 끝나면 <span class="ds-hl">영상자료 수사</span>를<br>시작할 것입니다.</p></div>
  </div>
</div>`,
  // 26쪽 단서카드 나눠 주기: 순서대로 한 명씩 나오기, 「순서대로」 강조
  "19": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  ${sx2Cards}
  <div class="ds-body is-center lines">
    <p class="ds-text"><b>단서카드</b>를 지급하겠습니다.</p>
    <p class="ds-text">앞으로 <span class="ds-hl">순서대로</span> 한 명씩 나와주세요.</p>
  </div>
</div>`,
  // 27쪽 1분 추리 안내: 단서카드 2쪽을 1분 동안, 친구와 공유 금지 강조
  "19a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-box top"><p class="ds-text t-h2">카운트다운이 끝나면</p><p class="ds-text t-h2"><b>단서카드</b> <span class="ds-hl">2쪽</span>을 펼치고 <span class="ds-hl">1분동안</span> 추리를 하시오.</p></div>
  ${sx2Cards}
  <div class="ds-box is-row bottom"><svg class="ic"><use href="#i2-noshare"/></svg><p><span class="ds-text t-lead">다른 친구와 단서에 대한 내용을</span><span class="ds-text t-h2 ds-hl">공유해선 안 됩니다.</span></p></div>
</div>`,
  // 28쪽 카운트다운 예고: 두 줄 안내 (가름선 사이)
  "21": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX2_TAB}
  <div class="ds-body is-full is-center">
    <div class="ds-rule"></div>
    <div class="ds-pixel is-text">카운트 다운을 하겠습니다.</div>
    <div class="ds-rule"></div>
    <div class="ds-pixel is-text">행운을 빕니다.</div>
    <div class="ds-rule"></div>
  </div>
</div>`,
});
