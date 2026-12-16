// =====================================================================
// sx-pages-1.js · Rev.23 SciFi HTML 쪽: 도입 1~13쪽 (규칙: js/sx.js 머리말, 쪽 자리 CSS = css/sx/sx-pages-1.css)
// - 글자는 Rev.23 그림의 글자 그대로. 그림 = media/sx/<키>-<이름>.webp (Rev.23 그림에서 오려냄)
// - 3~12쪽 움직임 때(초)와 한 번에 나오는 글자 조각은 js/fx-spec.js 의 SLIDE_FX 를 그대로 읽음 (값을 두 곳에 두지 않음)
// =====================================================================
SX_ICON_ADD.push(
  `<symbol id="i1-paw" viewBox="0 0 24 24"><path d="M12 13c-3 0-5.5 3-5.5 5.2 0 1.6 1.4 2.3 2.8 2.3 1.2 0 1.7-.6 2.7-.6s1.5.6 2.7.6c1.4 0 2.8-.7 2.8-2.3C17.5 16 15 13 12 13z"/><ellipse cx="5" cy="10.5" rx="1.8" ry="2.3"/><ellipse cx="9.3" cy="5.8" rx="1.8" ry="2.4"/><ellipse cx="14.7" cy="5.8" rx="1.8" ry="2.4"/><ellipse cx="19" cy="10.5" rx="1.8" ry="2.3"/></symbol>`,
  `<symbol id="i1-ffw" viewBox="0 0 36 24"><path d="M2 6l7 6-7 6zM13 6l7 6-7 6zM24 6l7 6-7 6z"/></symbol>`,
  `<symbol id="i1-door" viewBox="0 0 24 24"><path d="M14 21H4V3h10v5"/><path d="M14 16v5"/><path d="M10.5 12h.5"/><path d="M14 12h8M19 9l3 3-3 3"/></symbol>`,
  `<symbol id="i1-lock" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="11" rx="1.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><path d="M12 15v2.5"/></symbol>`,
  // 요청사항40 40-5: 3번 「쉿」 = 얼굴(감은 눈) + 입술 앞에 세운 검지 (전: 공용 i-shh 는 동그라미 속 사람으로 읽힘)
  `<symbol id="i1-shh" viewBox="0 0 24 24"><path d="M10 19.44A8.5 8.5 0 1 1 17.39 16.6"/><path d="M7.8 8.4h.01M14.2 8.4h.01"/><path d="M6.4 14.2h1.8M14.2 14.2h1.8"/><path d="M10 20.8V13.2a1.2 1.2 0 0 1 2.4 0v3.4h3.9a1.2 1.2 0 0 1 1.2 1.2v3a1.2 1.2 0 0 1-1.2 1.2h-5.1a1.2 1.2 0 0 1-1.2-1.2z"/></symbol>`
);
// 대사 줄 = fx-spec 의 units(한 번에 나타나는 글자 조각)를 span 으로 → 글자 자리가 처음부터 잡혀 가운데 맞춤이 흔들리지 않음
const sx1Line = (k, n, cls = "") => `<div class="ds-line sx1-say ${cls}" data-n="${n}">${SLIDE_FX[k].lines[n].units.map((u) => `<span>${u}</span>`).join("")}</div>`;
const sx1Wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
// 한 조각씩 보임 = deck.js fxTypeStart 와 같은 때: 줄은 delay 초에 시작, 조각마다 dur/조각 수 초, 글자 조각에 TYPE_VOICE 소리. 다음 줄은 앞 줄이 끝난 뒤
async function sx1Type(stage, k, ctx) {
  const t0 = performance.now();
  const voice = TYPE_VOICE[k];
  let prevEnd = t0, prevPlan = 0;
  for (const el of stage.querySelectorAll(".sx1-say[data-n]")) {
    const l = SLIDE_FX[k].lines[el.dataset.n];
    const step = (l.dur * 1000) / l.units.length;
    let due = Math.max(t0 + l.delay * 1000, prevEnd + Math.max(0, l.delay * 1000 - prevPlan));
    for (const s of el.children) {
      due += step;
      await sx1Wait(due - performance.now());
      if (!ctx.alive()) return false;
      s.classList.add("on");
      if (voice && typeof sfx !== "undefined" && /[^\s\[\]]/.test(s.textContent)) sfx.play(voice);
    }
    prevEnd = performance.now();
    prevPlan = (l.delay + l.dur) * 1000;
  }
  return true;
}
// 떠날 때 효과(fx-spec exit: fade · fadeall · typeout)는 deck.js fxExit 가 쪽 상자의 data-exit 를 보고 fx-exit-* 를 붙임
const sx1Exit = (stage, k) => { if (SLIDE_FX[k]?.exit) stage.parentElement.dataset.exit = SLIDE_FX[k].exit; };
// 대사 쪽: 한 조각씩 다 나오면 done (▶ 빛남 · 36-5 자동 넘김). ◀로 돌아오면 다 보인 채 바로
const sx1Talk = (k) => async (stage, done, ctx) => {
  sx1Exit(stage, k);
  if (ctx.back || (await sx1Type(stage, k, ctx))) done();
};
// 8~13쪽 바탕 = 원본 바탕 그림 (fx-spec 의 bg: 디지털 통로 사진 · 13쪽 빛 틀) 화면 가득 (37-5)
const sx1Bg = (k) => `<img class="sx1-bg" src="./media/slides/fx/${SLIDE_FX[k].bg}" alt="">`;

Object.assign(SX, {
  // 1쪽 (0a) 교사용 수업 안내: 튜토리얼 두 개가 주인공, 수업 전에 쓰는 버튼 셋 (deck.js guideMarkup 과 같은 글 · 같은 기능)
  "0a": {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>
  <div class="corner"><span class="ds-tag tone-quiet">교사용</span><button type="button" class="ds-btn is-sm tone-accent" onclick="guideOpen('common')" title="사용 안내">? 사용 안내</button></div>
  <div class="ds-head"><div class="ds-title">콩이 실종 사건</div><div class="ds-sub">PPT로 수업하고, 패드로 참여하는 수업입니다.</div></div>
  <div class="tuts">
    <button type="button" class="ds-card" onclick="tutOpen('teacher')"><b>교사 튜토리얼</b><span>수업 전 준비와 수업 이끄는 법 · 3분</span></button>
    <button type="button" class="ds-card tone-accent" onclick="tutOpen('student')"><b>학생 튜토리얼</b><span>TV에 띄워 학생과 함께 · 1분</span></button>
  </div>
  <p class="join-count" id="g2Count"></p>
  <div class="btns"><button type="button" class="ds-btn" onclick="deckQr()">학생 링크 · QR</button><button type="button" class="ds-btn" onclick="deckMonitor()">보조 화면 열기</button><button type="button" class="ds-btn" onclick="deckFullscreen()">전체화면</button></div>
</div>`,
    run: (stage) => { stage.querySelector('[onclick="deckMonitor()"]').disabled = !deckCode; }, // 방이 생기기 전에는 보조 화면을 열 수 없음 (guideMarkup 과 같음)
  },
  // 2쪽 (1) 수업 표지: 「확증편향 인지하기」가 제목(원본 글씨처럼 기울인 검은고딕, 37-4 · 38-9: 흰색 + 하늘색 한 색, 색번짐 없음), 「콩이 실종 사건」은 사건 이름. 삽화 = 빛이 새는 문과 발자국
  "1": `<div class="ds-stage">
  <div class="ds-frame"></div>
  <div class="ttl"><div class="ds-title">확증편향<svg class="ic"><use href="#i-find"/></svg></div><div class="ds-title"><em>인지하기</em></div></div>
  <div class="ds-strip name"><svg class="ic"><use href="#i1-paw"/></svg>콩이 실종 사건<svg class="ic ffw"><use href="#i1-ffw"/></svg></div>
  <div class="ds-box door"><img src="./media/sx/1-door.webp?v=1" alt="빛이 새어 나오는 문과 발자국"></div>
</div>`,
  // 3쪽 (2) 방탈출 전 약속 세 가지: 「중간에 나갈 수 없음」이 강조. 줄마다 0.15초 차례로 흐려졌다 나타남, 떠날 때 화면 전체가 흐려짐
  "2": {
    html: `<div class="ds-stage">
  <div class="ds-frame"></div>
  <div class="ds-head"><div class="ds-title is-h1 is-enter">곧 방탈출을 시작합니다.</div><div class="ds-rule"></div></div>
  <div class="ds-body rules">
    <div class="ds-box is-row is-enter"><span class="ds-count">1</span><svg class="ic"><use href="#i1-door"/></svg><span>화장실을 미리 다녀옵니다.<small class="is-enter">(방탈출 컨셉 상 중간에 나가실 수 없습니다.)</small></span></div>
    <div class="ds-box is-row is-enter"><span class="ds-count">2</span><svg class="ic"><use href="#i1-lock"/></svg><span>제한된 시간 내에 단서를 찾아 암호를<br><span class="is-enter">풀어야 합니다.</span></span></div>
    <div class="ds-box is-row is-enter"><span class="ds-count">3</span><svg class="ic"><use href="#i1-shh"/></svg><span>조용히 자리에 앉아 기다립니다.</span></div>
  </div>
  <p class="foot is-enter">※본 PPT에 사용된 이미지는 모두 Chat GPT(2026)로 생성된 것임을 알려드립니다.</p>
</div>`,
    run: (stage) => sx1Exit(stage, 2),
  },
  // 요청사항38 38-10: 아래 3 ~ 12 = 4쪽(키 3) 안의 장면 10개 (deck.js DECK_SCENES). 「N쪽」 = 합치기 전 쪽 번호
  // 4쪽 (3) 어둠 속 침묵: 대사 「[ ... ]」 한 조각씩
  "3": { later: true, run: sx1Talk(3), html: `<div class="ds-stage is-black">${sx1Line(3, 0, "sx1-low")}</div>` },
  // 5쪽 (4) 깨어나 묻는 말: 한 조각씩, 떠날 때 글자가 앞에서부터 지워짐
  "4": { later: true, run: sx1Talk(4), html: `<div class="ds-stage is-black">${sx1Line(4, 0, "sx1-low")}</div>` },
  // 6쪽 (5) 갇혔다는 깨달음: 한 조각씩
  "5": { later: true, run: sx1Talk(5), html: `<div class="ds-stage is-black">${sx1Line(5, 0, "sx1-low")}</div>` },
  // 7쪽 (6) 첫 선택지: 대사는 그대로, 0.5초 뒤 「▶ 주위를 둘러본다.」 버튼(현행 모양: 양 끝이 뾰족한 육각)이 나타나고 누르면 다음 쪽 (소리 select 는 deck.js SLIDE_SOUND_LATER)
  "6": {
    html: `<div class="ds-stage is-black">
  <div class="ds-line sx1-say sx1-low">[아무래도 어딘가에 갇힌 것 같군...]</div>
  <button type="button" class="ds-btn go" onclick="deckNav(1)" title="다음 쪽">▶ 주위를 둘러본다.</button>
</div>`,
    run: (stage, done, ctx) => { if (ctx.auto) setTimeout(done, 800); }, // Rev.23 과 같음: 자동 진행 중에만 줄이 다 나온 때(0.8초) 넘김
  },
  // 8쪽 (7) 디지털 세상에 접속: 「시스템 연결 중 ···」 + 막대가 기계 소리(3초)에 맞춰 0.5~3초에 참 · 글에 지직거림. 막대가 다 차면 done
  "7": {
    later: true,
    html: `<div class="ds-stage sx1-dawn" style="--dawn:1.5s">${sx1Bg(7)}
  <div class="ds-pixel is-text sys" data-t="시스템 연결 중 ···">시스템 연결 중 ···</div>
  <div class="ds-cut boot" aria-hidden="true"><i></i></div>
</div>`,
    run: (stage, done, ctx) => {
      sx1Exit(stage, 7);
      if (ctx.back) return done();
      stage.querySelector(".boot i").addEventListener("animationend", done, { once: true });
    },
  },
  // 9쪽 (8) 여기는 디지털 속: 빨간 대사 한 조각씩
  "8": { later: true, run: sx1Talk(8), html: `<div class="ds-stage">${sx1Bg(8)}${sx1Line(8, 0, "is-alert sx1-mid")}</div>` },
  // 10쪽 (9) 사건이 있다: 빨간 대사 두 줄
  "9": { later: true, run: sx1Talk(9), html: `<div class="ds-stage">${sx1Bg(9)}${sx1Line(9, 0, "is-alert sx1-l1")}${sx1Line(9, 1, "is-alert sx1-l2")}</div>` },
  // 11쪽 (10) 거래 제안: 빨간 대사 두 줄
  "10": { later: true, run: sx1Talk(10), html: `<div class="ds-stage">${sx1Bg(10)}${sx1Line(10, 0, "is-alert sx1-l1")}${sx1Line(10, 1, "is-alert sx1-l2")}</div>` },
  // 12쪽 (11) 방탈출인가 하는 생각: 흰 대사
  "11": { later: true, run: sx1Talk(11), html: `<div class="ds-stage">${sx1Bg(11)}${sx1Line(11, 0, "sx1-low")}</div>` },
  // 13쪽 (12) 행운을 빈다: 빛 틀 바탕 그림이 0.8초에 걸쳐 밝아지고 빨간 대사
  "12": { later: true, run: sx1Talk(12), html: `<div class="ds-stage sx1-dawn" style="--dawn:.8s">${sx1Bg(12)}${sx1Line(12, 0, "is-alert sx1-mid")}</div>` },
});
