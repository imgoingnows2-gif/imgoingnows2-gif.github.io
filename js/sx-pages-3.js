// =====================================================================
// sx-pages-3.js · Rev.23 SciFi HTML 쪽: 활동 2 49~74쪽 (규칙: js/sx.js 머리말, 쪽 자리 CSS = css/sx/sx-pages-3.css)
// - 글자는 Rev.23 그림의 글자 그대로. 그림 = media/sx/<키>-<이름>.webp (Rev.23 그림에서 오려냄)
// =====================================================================
SX_ICON_ADD.push(
  `<symbol id="i3-folder" viewBox="0 0 24 24"><path d="M3 6h6l2 2.5h10V19H3z"/></symbol>`,
  `<symbol id="i3-eye" viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></symbol>`,
  `<symbol id="i3-speaker" viewBox="0 0 24 24"><path d="M3.5 9h4l5-4v14l-5-4h-4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></symbol>`,
  `<symbol id="i3-check" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></symbol>`,
  `<symbol id="i3-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>`,
  `<symbol id="i3-chat" viewBox="0 0 24 24"><path d="M3.5 4.5h17v11.5H10l-5 4v-4H3.5z"/><path d="M8.5 10.3h.01M12 10.3h.01M15.5 10.3h.01"/></symbol>`,
  `<symbol id="i3-ask" viewBox="0 0 24 24"><path d="M3.5 4.5h17v11.5H10l-5 4v-4H3.5z"/><path d="M10 8.6a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9v.3M12 13.5h.01"/></symbol>`,
  `<symbol id="i3-say" viewBox="0 0 24 24"><path d="M3.5 4.5h17v11.5H10l-5 4v-4H3.5z"/><path d="M12 7.5v3.8M12 13.5h.01"/></symbol>`,
  `<symbol id="i3-play" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="1.5"/><path d="M10 9v6l5-3z"/></symbol>`,
  `<symbol id="i3-image" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="1.5"/><circle cx="8" cy="9.5" r="1.5"/><path d="M3 18l6-6 4 4 3-3 5 5"/></symbol>`,
  `<symbol id="i3-pause" viewBox="0 0 24 24"><path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z"/><path d="M10 9v6M14 9v6"/></symbol>`,
  `<symbol id="i3-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="1"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3M12 14.5v2"/></symbol>`,
  `<symbol id="i3-thumb" viewBox="0 0 24 24"><path d="M7 10.5v9.5H3.5v-9.5z"/><path d="M7 10.5l4-7.5c1.6 0 2.5 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7"/></symbol>`,
  `<symbol id="i3-person" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/></symbol>`,
  `<symbol id="i3-heart" viewBox="0 0 24 24"><path d="M12 20.5s-8.5-5-8.5-11A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.9c0 6-8.5 11-8.5 11z"/></symbol>`
);
// 37-2 맨 위 표기: 왼쪽 활동 탭(41쪽 모양). 38-17: 오른쪽 위 = LIFE + 같은 모양 하트 셋(꽉 찬 둘 + 빈 하나, 같은 간격), MISSION 은 지움. sx-pages-4.js 도 SX_LIFE 를 씀
const SX3_TAB = `<div class="ds-label is-left"><span><b>활동 2.</b> 확증편향 알아보기</span></div>`;
const SX_LIFE = `<div class="ds-hud is-right">LIFE<span class="hp">${'<svg class="ic"><use href="#i3-heart"/></svg>'.repeat(2)}<svg class="ic off"><use href="#i3-heart"/></svg></span></div>`;
const SX3_HUD = `${SX3_TAB}${SX_LIFE}`;
const sx3Ic = (id) => `<svg class="ic"><use href="#${id}"/></svg>`;
// 「활동 2 확증편향 알아보기」 표지 (36 · t54a 같은 모양, 아랫줄만 다름). 맨 위: 49쪽 표지 = 가운데 탭, 56쪽 = 안쪽 쪽이라 활동 탭 (37-2)
const sx3Cover = (sub, top) => `<div class="ds-stage">
  <div class="ds-frame"></div>${top}
  <div class="ds-body is-center is-full">
    <div class="ds-title tone-accent act"><em>활동 2</em></div>
    <div class="ds-title is-h1">확증편향 알아보기</div>
    <div class="ds-rule tone-accent"></div>
    <p class="ds-text lede">${sub}</p>
  </div>
</div>`;
// 떠 있는 정보 카드 (t62a · t57a): 아이콘 + 글 줄 자리
const sx3Card = (ic, x, y, deg, lines = 0) => `<div class="card ds-cut is-flat tone-magenta" style="left:calc(var(--u) * ${x});top:calc(var(--u) * ${y});transform:rotate(${deg}deg)">${sx3Ic(ic)}${lines ? `<p>${"<i></i>".repeat(lines)}</p>` : ""}</div>`;
// 64쪽 멈·추·다 카드 01 · 02 (65쪽이 같은 카드를 받아 크게 둠, 37-19)
const SX3_STEP = [
  `<div class="ds-box step tone-magenta"><span class="ds-no">01</span><small>///STEP</small><div class="lt"><strong>멈</strong>${sx3Ic("i3-pause")}</div><div class="lb">일단 멈추기</div><div class="qa">${sx3Ic("i3-say")}<p>나는 지금<br><b>무엇을 믿고 있지?</b></p></div></div>`,
  `<div class="ds-box step"><span class="ds-no">02</span><small>///STEP</small><div class="lt"><strong>추</strong>${sx3Ic("i-find")}</div><div class="lb">추가로 <b>다른 의견</b> 찾아보기</div><div class="qa">${sx3Ic("i3-ask")}<p>다른 의견이나<br><b>놓친 정보</b>는 없을까?</p></div></div>`,
];
// 72쪽 「추」 카드 둘레 네온 (카드 자리 = sx-pages-3.css 41 .c2: 577~1023 × 268~800 을 5 바깥으로)
const SX3_NEON = "594,263 1006,263 1028,285 1028,783 1006,805 594,805 572,783 572,285";

Object.assign(SX, {
  // 49쪽 활동 2 표지: 무엇을 알아볼지 알림, 「활동 2」 강조
  "36": sx3Cover("우리가 빠졌던 확증편향이 무엇인지 알아봅시다.", `<div class="ds-label"><i></i>DIGITAL ESCAPE MISSION<i></i></div>`),
  // 요청사항42 42-18: 제목 = 다른 쪽 제목 크기(.ds-title.is-plain = var(--fs-h1)), 한 줄에 들어가 그림 · 말풍선 자리 그대로 (전: var(--fs-h2))
  // 37 (41쪽) · 요청사항40 40-9: 아이 그림을 원본(slide-37)에서 다시 오려 냄 = 머리 오른쪽 · 사슬 양 끝 · 둘레 여백 (?v=3, 크기 = sx-pages-3.css)
  "37": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-head"><div class="ds-title is-plain">사람은 처음 가진 생각을 <b style="color:var(--c-line)">잘 안 바꾸려 합니다.</b></div></div>
  <svg class="hit" viewBox="0 0 1600 900" aria-hidden="true">
    <path d="M415 330 C 500 340, 550 380, 590 430" stroke="var(--c-line)"/><path class="x" d="M592 418 l24 24 M616 418 l-24 24" stroke="var(--c-line)"/>
    <path d="M415 620 C 500 610, 550 570, 590 530" stroke="var(--c-magenta)"/><path class="x" d="M592 518 l24 24 M616 518 l-24 24" stroke="var(--c-magenta)"/>
    <path d="M1185 330 C 1100 340, 1050 380, 1010 430" stroke="var(--c-green)"/><path class="x" d="M984 418 l24 24 M1008 418 l-24 24" stroke="var(--c-green)"/>
    <path d="M1185 620 C 1100 610, 1050 570, 1010 530" stroke="var(--c-accent)"/><path class="x" d="M984 518 l24 24 M1008 518 l-24 24" stroke="var(--c-accent)"/>
  </svg>
  <img class="boy" src="./media/sx/37-boy.webp?v=3" alt="생각을 잠근 아이">
  <div class="say">이미 답을 찾았어.</div><div class="dots"><i style="left:0;top:0;width:calc(var(--u) * 22);height:calc(var(--u) * 22)"></i><i style="left:calc(var(--u) * 20);top:calc(var(--u) * 34);width:calc(var(--u) * 13);height:calc(var(--u) * 13)"></i></div>
  <div class="info ds-cut is-flat" style="left:calc(var(--u) * 160);top:calc(var(--u) * 230)"><small>NEW INFO</small><svg class="ic"><use href="#i-find"/></svg><span>새로운 증거</span></div>
  <div class="info ds-cut is-flat tone-magenta" style="left:calc(var(--u) * 160);top:calc(var(--u) * 520)"><small>NEW INFO</small><svg class="ic"><use href="#i-people"/></svg><span>다른 의견</span></div>
  <div class="info ds-cut is-flat tone-green" style="right:calc(var(--u) * 160);top:calc(var(--u) * 230)"><small>NEW INFO</small><svg class="ic"><use href="#i-doc"/></svg><span>반대 정보</span></div>
  <div class="info ds-cut is-flat tone-accent" style="right:calc(var(--u) * 160);top:calc(var(--u) * 520)"><small>NEW INFO</small><svg class="ic"><use href="#i-bulb"/></svg><span>또 다른 가능성</span></div>
</div>`,
  // 51쪽 보고 싶은 것만 보고 듣고 싶은 것만 들으면 생각이 강화됨: 받아들인 정보(✓)와 버린 정보(✕), 「강화」 강조
  "37a": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-head"><div class="ds-title is-plain">보고 싶은 것만 보고, 듣고 싶은 것만 들으면서<br>생각은 점점 더 <b>강화</b>됩니다.</div></div>
  <svg class="flow" viewBox="0 0 1600 900" aria-hidden="true">
    <path d="M478 410 C 550 420, 600 470, 640 560" stroke="var(--c-magenta)"/><path d="M478 690 C 550 700, 600 695, 650 680" stroke="var(--c-magenta)"/>
    <path d="M1122 410 C 1050 420, 1000 470, 960 560" stroke="var(--c-green)"/><path d="M1122 690 C 1050 700, 1000 695, 950 680" stroke="var(--c-magenta)"/>
  </svg>
  <div class="ds-box tone-magenta l1"><span class="ds-no">${sx3Ic("i3-eye")}</span><img src="./media/sx/37a-pic.webp?v=2" alt="보고 싶은 그림"></div>
  <div class="ds-box tone-quiet off l2"><span class="ds-no">${sx3Ic("i3-eye")}</span><span class="pw"><img src="./media/sx/37a-pic.webp?v=2" alt="보지 않은 그림"><b class="no">${sx3Ic("i3-x")}</b></span></div>
  <div class="ds-box tone-green r1"><span class="ds-no">${sx3Ic("i3-speaker")}</span><img src="./media/sx/37b-talk.webp?v=1" alt="듣고 싶은 말"></div>
  <div class="ds-box tone-quiet off r2"><span class="ds-no">${sx3Ic("i3-speaker")}</span><span class="pw"><img src="./media/sx/37b-talk.webp?v=2" alt="듣지 않은 말"><b class="no">${sx3Ic("i3-x")}</b></span></div>
  <img class="think" src="./media/sx/37a-think.webp?v=2" alt="점점 커지는 생각">
  <img class="boy" src="./media/sx/37a-boy.webp?v=2" alt="팔짱 낀 아이">
</div>`,
  // 52쪽 이런 현상을 뭐라고 할까요: 보는 것 · 듣는 것 두 생각 사이에서 묻기, 「할까요?」 강조
  "37b": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box ask"><span class="ds-title is-plain">이런 현상을 뭐라고 <em>할까요?</em></span><i class="tail"></i></div>
  <div class="ds-box cloud l"><img src="./media/sx/37b-pic.webp?v=1" alt="보고 싶은 그림"><div class="ds-strip">보고 싶은 것만 보고</div></div>
  <div class="ds-box cloud r tone-green"><img src="./media/sx/37b-talk.webp?v=1" alt="듣고 싶은 말"><div class="ds-strip">듣고 싶은 것만 들으면</div></div>
  <img class="boy" src="./media/sx/37b-boy.webp?v=1" alt="생각하는 아이">
  <div class="ds-pixel tone-accent q">?</div>
</div>`,
  // 53쪽(38): 37-14 원본 그림 쪽으로 되돌림 (SX 등록 없음 → deck.js SLIDE_GLITCH · SLIDE_SOUND warn · SLIDE_VIDNEXT 그대로)
  // 요청사항42 42-17: 제목 글씨(과녁 그림 포함) 1.3배, 위에서 126 (전: 기본 크기, 110). 150 이면 글자 아래 끝(276)이 두 칸 둥근 표시 위(257)에 닿아 닿지 않는 만큼만 내림(글자 아래 끝 252). 도장 자리 그대로
  // 55쪽 진짜 미션: 함정의 정체를 밝힘(CLEAR 도장), 「확증편향」 강조. 앞 쪽에서 오면 띠 걷힘 → 왼쪽 칸 회색 → 도장 (Rev.23 SLIDE_LAYERS 와 같은 때)
  t55a: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_TAB}
  <img class="pic" src="./media/sx/35a-photo.webp?v=1" alt="콩이 사진" style="left:calc(var(--u) * 34);top:calc(var(--u) * 136);width:calc(var(--u) * 200);transform:rotate(-4deg)">
  <img class="pic" src="./media/sx/35a-file.webp?v=1" alt="사건 파일" style="right:calc(var(--u) * 60);top:calc(var(--u) * 90);width:calc(var(--u) * 280)">
  <div class="ds-head" style="top:calc(var(--u) * 126)"><div class="ds-title" style="display:flex;align-items:center;gap:var(--sp-xl);font-size:calc(var(--fs-display) * 1.3)"><svg class="ic" style="font-size:.7em;color:var(--c-text)"><use href="#i-aim"/></svg>진짜 <em>미션</em></div></div>
  <div class="goals">
    <div class="ds-box done"><span class="ds-no">${sx3Ic("i-warn")}</span><p>탈출을 방해한<br><b>함정의 정체</b>를 밝히고</p></div>
    <div class="ds-box"><span class="ds-no">${sx3Ic("i-pin")}</span><p>콩이의<br><b>정확한 위치</b>를 찾아</p></div>
  </div>
  <div class="stamp"><svg viewBox="0 0 200 200" aria-label="CLEAR"><polygon class="o" points="58.6,0 141.4,0 200,58.6 200,141.4 141.4,200 58.6,200 0,141.4 0,58.6"/><polygon class="i" points="63.5,12 136.5,12 188,63.5 188,136.5 136.5,188 63.5,188 12,136.5 12,63.5"/><polygon class="r" points="67.3,21 132.7,21 179,67.3 179,132.7 132.7,179 67.3,179 21,132.7 21,67.3"/><path class="s" d="M66.0 40.0 68.9 48.0 77.4 48.3 70.8 53.5 73.1 61.7 66.0 57.0 58.9 61.7 61.2 53.5 54.6 48.3 63.1 48.0zM100.0 40.0 102.9 48.0 111.4 48.3 104.8 53.5 107.1 61.7 100.0 57.0 92.9 61.7 95.2 53.5 88.6 48.3 97.1 48.0zM134.0 40.0 136.9 48.0 145.4 48.3 138.8 53.5 141.1 61.7 134.0 57.0 126.9 61.7 129.2 53.5 122.6 48.3 131.1 48.0zM66.0 136.0 68.9 144.0 77.4 144.3 70.8 149.5 73.1 157.7 66.0 153.0 58.9 157.7 61.2 149.5 54.6 144.3 63.1 144.0zM100.0 136.0 102.9 144.0 111.4 144.3 104.8 149.5 107.1 157.7 100.0 153.0 92.9 157.7 95.2 149.5 88.6 144.3 97.1 144.0zM134.0 136.0 136.9 144.0 145.4 144.3 138.8 149.5 141.1 157.7 134.0 153.0 126.9 157.7 129.2 149.5 122.6 144.3 131.1 144.0z"/><rect class="b" x="21" y="76" width="158" height="48"/><text x="100" y="114" textLength="134" lengthAdjust="spacingAndGlyphs">CLEAR</text></svg></div>
  <div class="ds-strip tone-magenta band"><span class="ds-title">함정의 정체: <em>확증편향</em></span></div>
</div>`,
  // 56쪽 영상 앞 안내 (38-18: 표지가 아닌 41쪽 짜임 = 왼쪽 위 활동 탭 + 가름선 사이 두 줄). ▶ 옆 「영상으로 알아보기」 = deck.js SLIDE_VIDNEXT
  t54a: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_TAB}
  <div class="ds-body is-full is-center">
    <div class="ds-rule"></div><div class="ds-pixel is-text">확증편향의 위험성과 극복 방법을<br>영상을 통해 자세히 알아봅시다.</div><div class="ds-rule"></div>
  </div>
</div>`,
  // 58쪽 확증편향을 알아차리지 못하면: 같은 말만 맴도는 화면 속 아이, 「알아차리지」「잘못된 판단」 강조. 37-16: 카드 셋 = 사실(좋아요 많음) · 오해 · 갈등
  "38c": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-title head">확증편향을<br><em class="tone-danger">알아차리지</em> 못하면?</div>
  <div class="ds-rule tone-danger rl"></div>
  <div class="ds-box is-row tone-danger r1">${sx3Ic("i-warn")}<span>사실을 놓치고,<br><b>잘못된 판단</b>을 굳힐 수 있어요.</span></div>
  <div class="post ds-cut is-flat tone-danger" style="left:calc(var(--u) * 1060);top:calc(var(--u) * 100)">${sx3Ic("i3-play")}<p>이게 진짜 사실이야!</p><small>${sx3Ic("i3-thumb")}12.4만</small></div>
  <div class="post ds-cut is-flat tone-magenta" style="left:calc(var(--u) * 790);top:calc(var(--u) * 285)"><span class="ds-tag tone-magenta tag">오해</span>${sx3Ic("i3-person")}<p>쟤가 그랬대!</p></div>
  <div class="post ds-cut is-flat tone-danger" style="left:calc(var(--u) * 1200);top:calc(var(--u) * 285)"><span class="ds-tag tone-danger tag">갈등</span>${sx3Ic("i3-person")}<p>너는 왜 <span class="nb">내 말을</span> 안 믿어?</p></div>
  <img class="boy" src="./media/sx/38c-boy.webp?v=2" alt="머리를 긁는 아이">
  <span class="ds-pixel tone-danger qq" style="left:calc(var(--u) * 1110);top:calc(var(--u) * 400)">?</span><span class="ds-pixel tone-danger qq" style="left:calc(var(--u) * 1300);top:calc(var(--u) * 430)">?</span>
</div>`,
  // 59쪽 확증편향에서 벗어나려면: 질문 하나, 수사 책상 그림. 「확증편향」「벗어나기」「어떻게」 강조
  "38d": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box ask"><span class="ds-title is-plain"><em>확증편향</em>에서 <em>벗어나기</em> 위해서는<br><b>어떻게</b> 해야 할까요?</span><i class="tail"></i></div>
  <img class="scene" src="./media/sx/38d-scene.webp?v=1" alt="사건 파일, 돋보기, 단서 게시판, 확인 목록, THINK 책과 전구">
</div>`,
  // 60쪽 뒤집어서 생각하기: 여러 가능성을 살피는 탐정, 「뒤집어서」「다양한 가능성」 강조
  t57c: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box ask"><span class="ds-title is-plain"><em>뒤집어서</em> 생각하고,<br><em>다양한 가능성</em>을 살펴봐야 합니다.</span><i class="tail"></i></div>
  <img class="scene" src="./media/sx/t57c-scene.webp?v=3" alt="사진 세 장을 살피는 탐정, 사건 파일, THINK 책과 전구">
</div>`,
  // 61쪽 확증편향에 빠지면 다른 가능성이 안 보임: 생각 방울에 갇힌 아이와 밖의 가능성 카드, 「다른 가능성」 강조
  t57d: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box ask"><span class="ds-title is-plain">하지만 확증편향에 빠져 있을 땐<br><em>다른 가능성</em>이 눈에 들어오지 않습니다.</span><i class="tail"></i></div>
  <div class="ds-strip tone-magenta why">내 생각에만 갇혀 있기 때문이죠.</div>
  <div class="orb ds-cut tone-magenta"></div>
  <img class="boy" src="./media/sx/t57d-boy.webp?v=1" alt="생각에 갇힌 아이">
  <img class="kc" src="./media/sx/t57d-dog.webp?v=1" alt="강아지 가능성" style="left:calc(var(--u) * 270);top:calc(var(--u) * 475)">
  <img class="kc" src="./media/sx/t57d-collar.webp?v=1" alt="목줄 가능성" style="left:calc(var(--u) * 210);top:calc(var(--u) * 655)">
  <img class="kc" src="./media/sx/t57d-walk.webp?v=1" alt="사람 가능성" style="left:calc(var(--u) * 1090);top:calc(var(--u) * 470)">
  <img class="kc" src="./media/sx/t57d-paw.webp?v=1" alt="발자국 가능성" style="left:calc(var(--u) * 1140);top:calc(var(--u) * 640)">
</div>`,
  // 62쪽 이럴 때 가장 필요한 것은..: 귀를 막은 아이, 「가장 필요한 것」 강조 → 다음 63쪽 「확증편향 인지하기」가 답 (38-20: 아래 상자 지움, 그림 키움)
  t62a: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box ask"><span class="ds-title is-plain">이럴 때 <em>가장 필요한 것</em>은..</span><i class="tail"></i></div>
  <div class="orb"></div>
  ${sx3Card("i3-play", 95, 370, -6)}${sx3Card("i3-image", 70, 590, 4, 3)}${sx3Card("i-people", 1215, 375, 5, 3)}${sx3Card("i3-chat", 1240, 595, -4)}
  <img class="boy" src="./media/sx/t62a-boy.webp?v=1" alt="귀를 막은 아이">
</div>`,
  // 55쪽(38-21 새 쪽) 세 가지 전략 소개: 41쪽 짜임, 「3가지 전략」 강조. 아래 빈 칸 셋(멈 · 추 · 다 색, 「?」)이 차례로 켜져 64쪽 「멈 · 추 · 다」로 이어짐 (효과음 없음)
  t63a: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_TAB}
  <div class="ds-body is-full is-center">
    <div class="ds-rule"></div><div class="ds-pixel is-text">스스로가 확증편향에 빠졌는지 인지하기 위한<br><span class="ds-hl">3가지 전략</span>을 소개합니다!</div><div class="ds-rule"></div>
    <div class="qs"><div class="ds-box tone-magenta">?</div><div class="ds-box">?</div><div class="ds-box tone-green">?</div></div>
  </div>
</div>`,
  // 63쪽 확증편향 인지하기: 내 생각을 들여다보기(돋보기 든 머리), 「확증편향」「시작」 강조. ▶ 옆 「전략 알아보기」 = deck.js
  t57a: `<div class="ds-stage">
  <div class="ds-frame"></div>
  ${SX3_TAB}
  <div class="ds-box ttl"><div class="ds-title"><em>확증편향</em> 인지하기</div></div>
  <div class="ds-strip tone-magenta subl">잠시 멈추고 내가 <span class="ds-hl">확증편향</span>에 빠진 것은 아닌지 살펴보기.</div>
  <div class="orb"></div>
  ${sx3Card("i3-play", 195, 392, -5)}${sx3Card("i3-image", 170, 562, 4, 3)}${sx3Card("i-people", 1150, 392, 5, 3)}${sx3Card("i3-chat", 1125, 562, -4)}
  <img class="head" src="./media/sx/t57a-head.webp?v=2" alt="돋보기로 들여다보는 생각">
  <div class="ds-box is-row foot">${sx3Ic("i-aim")}<span>알아차리는 것이 확증편향에서 벗어나는 <span class="ds-hl">시작</span>입니다.</span></div>
</div>`,
  // 64쪽 멈·추·다 전략: 세 단계 카드, 단계마다 색 (효과음 levelup = deck.js SLIDE_SOUND)
  "40": `<div class="ds-stage">
  <div class="ds-frame"></div>
  ${SX3_TAB}
  <div class="ds-title mcd"><em class="tone-magenta">멈</em>·<em>추</em>·<em class="tone-green">다</em></div>
  <div class="ds-strip subl">확증편향 인지하기를 실천하는 <b>전략</b></div>
  <div class="steps">
    ${SX3_STEP[0]}
    <div class="ds-arrow">›</div>
    ${SX3_STEP[1]}
    <div class="ds-arrow">›</div>
    <div class="ds-box step tone-green"><span class="ds-no">03</span><small>///STEP</small><div class="lt"><strong>다</strong>${sx3Ic("i-bulb")}</div><div class="lb"><b>다시</b> 판단하기</div><div class="qa">${sx3Ic("i3-ask")}<p>이제<br><b>내 생각</b>은?</p></div></div>
  </div>
</div>`,
  // 65쪽 멈·추·다 2단계로: 37-19 S1 자리 = 64쪽 카드 01 · 02 를 크게. 64쪽에서 넘어오면(ctx.prev) 1차 = 두 카드가 64쪽 자리에서 커지며 옴(0.6초)
  // → 2차 = 카드 01 어두워짐(1.2초부터 0.6초, 현행 40c 의 밝기 · 채도). ◀ · 목차로 오면 움직임 없이 끝 모습 (CSS = sx-pages-3.css)
  "40c": {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_TAB}
  <div class="ds-box ttl"><span class="ds-title"><em class="tone-magenta">멈</em>·<em>추</em>·<em class="tone-green">다</em> 전략</span></div>
  <div class="mv m1">${SX3_STEP[0]}</div><div class="ds-arrow go">›</div><div class="mv m2">${SX3_STEP[1]}</div>
  <div class="ds-strip tone-magenta c1">여러분은 아까 이미 <b>첫 번째 단계</b>를 실천했습니다!</div>
  <div class="ds-strip c2">이제 <b>2단계</b>를 해 볼 차례입니다.</div>
  <div class="prog"><div class="ds-box tone-magenta">${sx3Ic("i3-check")}멈</div><span class="ds-arrow tone-magenta">›</span><div class="ds-box now">추</div><span class="ds-arrow tone-quiet">›</span><div class="ds-box tone-quiet">다</div></div>
</div>`,
    run(stage, done, ctx) { if (!ctx.prev) stage.classList.add("is-still"); }, // shortcut: ctx.prev 가 없는 deck.js 면 늘 끝 모습
  },
  // 66쪽 처음 영상은 내가 골랐음: 영상을 고르던 순간 떠올리기, 「내가 직접 선택한 것」 강조
  // 38-22: 차례 40c → t65b → t65a. 앞 쪽(t65b)에서 오면(ctx.prev) 말풍선 먼저 → 그림 · 질문 → 띠가 왼쪽에서 → 띠 아래 한 줄. ◀ · 목차로 오면 .is-still = 끝 모습
  // 요청사항40 40-14: 2초 간격 (2초 그림 · 질문, 4초 띠, 6초 아래 한 줄), 말풍선 · 질문 글 바꿈 (전: 0.6 · 1.6 · 2.2초, 「그럼 알고리즘 때문이잖아요!」, 「처음으로 볼 영상을 / 선택했던 순간을 / 떠올려 봅시다.」 「그 영상은 알고리즘이 / …」)
  // 요청사항42 42-21: 말풍선 · 둘째 상자 · 아래 띠 글 바꿈, 띠 아래 한 줄 없앰. 강조 = 「직접 선택한 것」 노랑, 「확증편향이 작용」 붉은 분홍. 차례 · 2초 간격 그대로
  //   (전: 「그럼 확증편향이 아니고 …」, 「첫 영상을 선택했던 순간을 / 떠올려 봅시다.」 「그 영상도 알고리즘이 / 추천해 준 영상이었나요?」, 「첫 영상은 단서 카드의 내용을 바탕으로 추측한 뒤, / 내가 직접 선택한 것이었습니다.」, 「이미 카드의 내용만 믿고 …」)
  t65a: {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box say"><span>그럼 확증편향이 아니라<br>알고리즘 때문이잖아요!</span><i class="tail"></i></div>
  <img class="scene" src="./media/sx/t65a-scene.webp?v=1" alt="영상을 고르는 아이">
  <div class="ds-box ask"><p>첫 영상은 알고리즘의 추천이 아니라<br>여러분이 <span class="ds-hl">직접 선택한 것</span>이었습니다.<br>그때 어떤 생각으로 영상을 골랐나요?</p></div>
  <div class="ds-box is-row tone-magenta band"><img class="aim" src="./media/sx/t65a-aim.webp?v=1" alt=""><span>내 추측이 맞다는 정보만 찾고 싶었다면,<br>첫 선택부터 <b>확증편향이 작용</b>했을 수 있습니다.</span></div>
</div>`,
    run(stage, done, ctx) { if (!ctx.prev) stage.classList.add("is-still"); },
  },
  // 38-22: 65쪽 바로 뒤(40c → t65b → t65a). 학생 말 말풍선 + 고름 → 알고리즘 → 비슷한 영상 흐름 + 알고리즘 설명 띠, 「확증편향을 강화하기 쉽습니다」 강조
  // 요청사항40 40-13: 아래 상자 = 왼쪽에서 미끄러져 들어옴(0.6초, sx-pages-3.css), 첫 줄 「알고리즘」 노랑. 넘김 표시 = 상자가 다 나온 뒤(later + done). ◀ · 목차 = .is-still 끝 모습 · 바로
  // 요청사항42 42-20: 상자가 쪽이 뜨고 0.8초 뒤에 들어옴 → 넘김 표시 1.4초 (전: 2초, 2.6초)
  t65b: {
    later: true,
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box ask"><span>추천 영상밖에 볼 수 없어서 다양한 자료를 못 봤어요!</span><i class="tail"></i></div>
  <img class="scene" src="./media/sx/t65b-flow.webp?v=3" alt="고른 영상과 비슷한 영상만 추천되는 흐름">
  <div class="ds-box tone-magenta foot"><p><span class="ds-hl">알고리즘</span>을 체험한 것입니다.<br>알고리즘은 내가 클릭한 영상과 비슷한 내용을 추천하여,<br><b>확증편향을 강화하기 쉽습니다.</b></p></div>
</div>`,
    run(stage, done, ctx) {
      if (!ctx.prev) { stage.classList.add("is-still"); return done(); }
      setTimeout(() => ctx.alive() && done(), 1400);
    },
  },
  // 68쪽 알고리즘에 갇혀 추가 정보가 안 나옴: 알고리즘 고리 속 아이 (▶ 옆 「영상으로 알아보기」 = deck.js SLIDE_VIDNEXT)
  // 요청사항40 40-15: 제목(학생 말) · 말풍선(교사 말) 글 바꿈, 강조 = 「비슷한 정보만」 · 「알고리즘」 · 「새로운 정보」 붉은 분홍 (전: 「알고리즘에 갇혀서 / 추가 정보가 안 나왔어요!」, 「어떻게 추가 정보를 볼 수 있을까요?」)
  // 요청사항42 42-22: 글 세 덩어리 = 제목(학생 말) · 가운데 상자 · 말풍선(교사 말), 그 아래 그림 80%. 강조 = 「추」 56쪽 추의 파랑, 「보지 못한 자료」 「새로운 자료」 붉은 분홍
  //   (전: 「처음 선택한 영상 이후, / 비슷한 정보만 계속 보이기 시작했어요!」, 「알고리즘 때문입니다. / 그렇다면 다른 새로운 정보는 어떻게 볼 수 있을까요?」)
  "40d": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-title is-plain head">비슷한 영상만 추천되는데,<br>다른 의견은 어떻게 찾아보나요?</div>
  <div class="ds-box sx3-mid"><span>‘<em>추</em>’를 실천하려면<br>지금까지 <b>보지 못한 자료</b>도 살펴봐야 합니다.</span></div>
  <div class="ds-box ask"><span>알고리즘이 추천하는 비슷한 영상에서 벗어나<br><b>새로운 자료</b>를 찾아보려면 어떻게 해야 할까요?</span><i class="tail"></i></div>
  <img class="scene" src="./media/sx/40d-scene.webp?v=1" alt="알고리즘 원통 속 영상 카드, 고민하는 아이, 생각 구름">
</div>`,
  // 71쪽 어떤 정보를 볼지는 여러분의 선택: 여러 화면 앞에서 고르는 아이, 「여러분의 선택입니다」 강조
  t68a: `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_HUD}
  <div class="ds-box say"><p><b>이제 다양한 정보를</b><br>살펴볼 수 있게<br>되었습니다.</p><p>하지만 어떤 정보를<br>살펴볼지는 여전히<br><span class="ds-hl">여러분의 선택입니다.</span></p></div>
  <img class="scene" src="./media/sx/t68a-scene.webp?v=2" alt="여러 정보 화면 앞에서 고르는 아이">
</div>`,
  // 38-23: STEP 1 그림 = 44쪽 네 가지 시선 그림 넷(목줄 사고 · 납치 · 자작극 · 학대), STEP 2 「다른」 노랑, STEP 3 「아직 모르겠다」
  // 72쪽 콩이 사건 다시 조사하기: 37-22 멈·추·다 세 카드(STEP · 큰 글자 · 제목 / 질문 한 줄 / 작은 그림 하나), 지금 할 「추」 카드에 노란 네온 (Rev.23 SLIDE_NEON 41). ▶ 옆 「재수사 시작하기」 = deck.js
  "41": `<div class="ds-stage">
  <div class="ds-frame"></div>${SX3_TAB}
  <div class="ds-title is-plain head">콩이 사건 <em>다시 조사하기</em></div>
  <p class="lead">지금까지의 단서만으로 내린 첫 생각을 멈추고, 다른 정보를 확인한 후 다시 판단해 봅시다.</p>
  <div class="ds-tag strat">전략 : 멈·추·다</div>
  <svg class="neon tone-accent" viewBox="0 0 1600 900" aria-hidden="true"><polygon class="glow" points="${SX3_NEON}"/><polygon class="core" points="${SX3_NEON}"/></svg>
  <div class="ds-box col c1 tone-magenta"><span class="ds-no is-text">STEP 1</span>
    <div class="hd"><strong>멈</strong><span>멈추고 내 생각 확인하기</span></div>
    <div class="q">${sx3Ic("i3-ask")}<p>처음에 나는 무엇을 믿고 있었나요?</p></div>
    <div class="ph four">${[[1, "목줄 사고"], [2, "납치"], [3, "자작극"], [4, "학대"]].map(([n, t]) => `<figure><img src="./media/sx/29-v${n}.webp?v=1" alt=""><figcaption>${t}</figcaption></figure>`).join("")}</div>
  </div>
  <div class="ds-arrow a1">›</div>
  <div class="ds-box col c2"><span class="ds-no is-text">STEP 2</span>
    <div class="hd"><strong>추</strong><span>추가로 <span class="ds-hl">다른</span> 의견 찾아보기</span></div>
    <div class="q">${sx3Ic("i-find")}<p>아까 보지 못한 영상과 댓글을 확인해요.</p></div>
    <div class="ph"><img src="./media/sx/41-walk.webp?v=1" alt="추가 영상: 콩이를 데리고 걷는 사람"></div>
  </div>
  <div class="ds-arrow a2">›</div>
  <div class="ds-box col c3 tone-green"><span class="ds-no is-text">STEP 3</span>
    <div class="hd"><strong>다</strong><span>다시 판단하기</span></div>
    <div class="q">${sx3Ic("i3-ask")}<p>처음 생각과 같나요, 달라졌나요?</p></div>
    <div class="pick"><span>같다</span><span>달라졌다</span><span>아직 모르겠다</span></div>
  </div>
</div>`,
});
