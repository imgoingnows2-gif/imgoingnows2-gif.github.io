// =====================================================================
// feed.js · KONGI VIDEO 화면 (활동 1 · 1차 수사 / 활동 2 · 재수사)
// - mode "act1": 자료 4개까지만 열람 → 1차 수사 결과 제출
//   · Rev.1: 방 phase 가 "pick" 이면 로비에서 첫 영상을 "고르기만" 하고(responses phase kongi_pick), 교사가 시작하면 재생
// - mode "act2": 열람 제한 없음. "본 영상"은 재생을 시작한 순간 기록(Rev.1), 16개를 다 봤거나 교사가 열면 질문지 → 2차 판단
// - mode "act4": 활동 3 뒤 멈.추.다 복사본(studentActivity4)에서 여는 재수사. act2 와 같은 화면·기록, 자동 전환 없음
// - Rev.1: 영상 끝까지 보기 잠금 없음(①②④ 모두). 안내 문구만 남김. "← 멈.추.다 화면" 버튼 없음
// - code/nick 이 없으면 demo 모드 (홈 화면 "미팅용 화면 미리보기")
// =====================================================================

// ----- 가짜 댓글·추천 -----

// 자료 i 의 댓글 목록 (data.js feedCommentData). own 답글은 원 댓글 작성자 이름을 붙임
function feedComments(i) {
  return (feedCommentData[i] || []).map((c) => ({
    ...c,
    replies: (c.replies || []).map((r) => (r.own ? { ...r, name: c.name } : r))
  }));
}

// 요청사항13 13-17 · 13-24: 영상 목록 순서 = 목줄(a) · 자작극(c) · 학대(d) · 납치(b) 한 개씩 네 번 (모든 학생 같음, 첫 영상 = a-4 「잠깐 놓쳤을 뿐인데…」)
// 4열 화면에서는 한 열에 한 주제. 카드 번호(01 ~ 16)는 교사 화면 · 보조 화면과 맞추려고 원래 번호 그대로
const FEED_ORDER = [3, 8, 12, 4, 0, 9, 13, 5, 1, 10, 14, 6, 2, 11, 15, 7];
// 13-18: 추천 영상 순서 섞기. 학생 · 영상마다 늘 같은 순서 (같은 영상 화면을 다시 그려도 바뀌지 않음)
function feedMix(list, seed) {
  const h = (s) => {
    let x = 2166136261;
    for (const ch of s) x = Math.imul(x ^ ch.charCodeAt(0), 16777619);
    x = Math.imul(x ^ (x >>> 15), 2246822507);
    return (x ^ (x >>> 13)) >>> 0;
  };
  return list.map((j) => [h(`${seed}|${j}`), j]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
}
// 자료 i 의 추천 영상 3개 (같은 4개 묶음 안에서 순환 → 비슷한 자료만 추천되는 구조)
function feedRelated(i) {
  const block = Math.floor(i / 4) * 4;
  return [1, 2, 3, 4]
    .map((d) => block + ((i - block + d) % 4))
    .filter((j) => j !== i)
    .slice(0, 3);
}

// ----- demo 모드 열람 기록 (sessionStorage) -----

function getDemoState() {
  try {
    return JSON.parse(sessionStorage.getItem("kongi_demo") || '{"viewed":[],"viewed2":[]}');
  } catch {
    return { viewed: [], viewed2: [] };
  }
}

function setDemoState(state) {
  sessionStorage.setItem("kongi_demo", JSON.stringify(state));
}

// ----- 열람 기록 (수업 모드는 Supabase, demo 모드는 sessionStorage) -----
// - 활동 1 열람: responses phase "kongi_viewed"  (4개 제한·교사 집계에 쓰임)
// - 활동 2 열람: responses phase "kongi_viewed2" (썸네일 "이미 시청한 영상" 표시·질문지/2차 판단 시점용, 제한 없음)

// Rev.1 · 학생이 지금 보는 화면 기록 (보조 화면이 같은 화면을 비추기 위한 것). phase "screen", answer "종류|인자|…"
// 보기 전용(VIEW_ONLY) 복제 화면에서는 db.js 가 저장을 막으므로 원본 학생의 기록만 남음
const SCREEN_PHASE = "screen";
function trackScreen(code, nick, desc) {
  if (!code || !nick || !sb || window.VIEW_ONLY) return;
  saveAnswer(code, nick, 0, SCREEN_PHASE, desc);
}

const VIEWED_PHASE = { act1: "kongi_viewed", act2: "kongi_viewed2", act4: "kongi_viewed2" };
const DEMO_KEY = { act1: "viewed", act2: "viewed2", act4: "viewed2" };
const PICK_PHASE = "kongi_pick"; // Rev.1 · 활동 1 첫 영상 선택 (answer = 자료 번호)
const PICK_OK_PHASE = "kongi_pick_ok"; // 요청사항19 19-22: 첫 영상 「확정」 (answer = 확정한 자료 번호). 확정한 뒤에는 바꿀 수 없음

async function saveViewed(code, nick, viewed, mode = "act1") {
  if (!code || !nick || !sb) {
    const state = getDemoState();
    state[DEMO_KEY[mode]] = viewed;
    return setDemoState(state);
  }
  await saveAnswer(code, nick, 0, VIEWED_PHASE[mode], viewed.join(","));
}

async function loadViewed(code, nick, mode = "act1") {
  if (!code || !nick || !sb) return getDemoState()[DEMO_KEY[mode]] || [];
  const row = await fetchAnswer(code, nick, 0, VIEWED_PHASE[mode]);
  return row?.answer ? row.answer.split(",").filter(Boolean).map(Number) : [];
}

let demoPick = null; // 29-6 연습 화면에서 고른 영상 (저장 없음)
async function loadPick(code, nick) {
  if (!code || !nick || !sb) return window.DEMO_PICK ? demoPick : null;
  const row = await fetchAnswer(code, nick, 0, PICK_PHASE);
  return row?.answer != null && row.answer !== "" ? Number(row.answer) : null;
}

async function loadPickOk(code, nick) {
  if (!code || !nick || !sb) return null;
  const row = await fetchAnswer(code, nick, 0, PICK_OK_PHASE);
  return row?.answer != null && row.answer !== "" ? Number(row.answer) : null;
}

// 활동 1 + 활동 2 에서 한 번이라도 본 자료 번호 (중복 제거)
async function loadAllSeen(code, nick) {
  const a = await loadViewed(code, nick, "act1");
  const b = await loadViewed(code, nick, "act2");
  return [...new Set([...a, ...b])];
}

// 재수사 "본 영상" 수: 활동 1 에서 본 영상 + 재수사에서 재생한 영상 (중복은 1개로)
function seenCount(viewed, viewed2) {
  return new Set([...viewed, ...viewed2]).size;
}

// 유튜브식 시청 표시 (썸네일 어둡게 + 하단 진행 바 + 라벨). 활동 2 는 "이미 시청" 이 "1차 수사 때 시청" 보다 우선 (요청사항41 41-4: 「활동1에서 시청한 영상」 → 「1차 수사 때 시청했던 영상」)
function seenMark(i, act1, viewed, viewed2) {
  if (!act1 && viewed2.includes(i)) return `<div class="seen-mark now"><span class="seen-label">이미 시청한 영상</span><i class="seen-bar"></i></div>`;
  if (viewed.includes(i)) return `<div class="seen-mark ${act1 ? "now" : "prev"}"><span class="seen-label">${act1 ? "이미 시청한 영상" : "1차 수사 때 시청했던 영상"}</span><i class="seen-bar"></i></div>`;
  return "";
}

// ----- 썸네일 -----

function feedThumb(item, i, mini = false) {
  if (item.placeholder) {
    return `<div class="${mini ? "mini-placeholder" : "placeholder-thumb"}"><span>VIDEO</span><b>${pad2(i + 1)}</b></div>`;
  }
  return `<img src="${item.img}" alt="">`;
}

// Rev.2 · 학생 카드 해시태그 (data.js feedCardTags · 요청사항 23번)
function feedCardTagHtml(i) {
  return (feedCardTags[i] || [feedTag(i)]).map((t) => `<span>${escapeHtml(t)}</span>`).join("");
}

// 요청사항2 39번 · 재수사(활동 2) 화면 맨 위 경고 띠 (목록·영상 화면) + 재수사를 처음 열 때 한 번 팝업
const ACT2_WARN = "확증편향에서 벗어나기 위해 첫 번째 수사할 때 봤던 영상과는 다른 내용의 영상을 보려고 노력해 보세요.";
function act2WarnBand(mode) {
  return mode === "act2" ? `<div class="warn-banner">${ACT2_WARN}</div>` : "";
}
function act2WarnPopup(mode, code, nick) {
  if (mode !== "act2" || window.VIEW_ONLY) return false;
  const key = `k_warn2_${code || ""}_${nick || ""}`;
  if (sessionStorage.getItem(key)) return false;
  sessionStorage.setItem(key, "1");
  const tour = Boolean(app.querySelector(".recommend-side")) && act2TourNeed(code, nick); // 요청사항41 41-3: 영상 화면이면 「확인」 뒤 추천 영상 보여 주기 (true = 영상은 그 뒤에 재생)
  app.querySelector(".kongi-app")?.insertAdjacentHTML("beforeend", `<div class="kv-modal act2-warn" role="dialog" aria-modal="true"><div class="kv-dialog">
  <h2>재수사를 시작합니다.</h2>
  <p>${ACT2_WARN}</p>
  <div class="kv-dialog-actions"><button class="kv-dialog-btn primary" onclick="${tour ? `act2Tour(${ctxArgs(code, nick)})` : "kvModalClose()"}">확인</button></div>
</div></div>`);
  return tour;
}

// 요청사항41 41-3: 재수사 첫 화면 창의 「확인」 뒤 = 추천 영상 칸 끝까지 내려가(3초) 머물고(1초) 맨 위로 돌아옴(1초). 그동안 터치를 막고 한 줄 안내(36-9 시범과 같은 장치)
// 영상은 돌아온 뒤 재생. 학생마다 한 번(이 기기 · 36-9 시범과 같은 기억 방식): 다시 들어오면 움직임 없이 바로 영상
const act2TourKey = (code, nick) => `act2tour|${code}|${nick}`;
function act2TourNeed(code, nick) {
  try { return !localStorage.getItem(act2TourKey(code, nick)); } catch { return false; }
}
async function act2Tour(code, nick) {
  kvModalClose();
  try { localStorage.setItem(act2TourKey(code, nick), "1"); } catch {}
  const box = app.querySelector(".kongi-app");
  const rec = box?.querySelector(".recommend-side");
  const video = box?.querySelector(".main-video video");
  if (rec) {
    document.body.insertAdjacentHTML("beforeend", `<div class="pad36-block"></div><p class="pad36-cap">추천 영상이 많아졌어요. 다른 내용의 영상도 골라 보세요.</p>`);
    const block = document.body.querySelector(".pad36-block");
    const cap = document.body.querySelector(".pad36-cap");
    document.body.classList.add("pad36-sim");
    try {
      const y0 = app.scrollTop;
      rec.scrollIntoView({ block: "end" }); // 추천 영상 칸 끝이 화면 아래 끝에 오는 자리를 재고 바로 돌려놓음
      const y1 = app.scrollTop;
      app.scrollTop = y0;
      cap.style.top = `${app.getBoundingClientRect().bottom - 16 - cap.offsetHeight}px`;
      await appScrollTo(y1, 3000);
      await new Promise((r) => setTimeout(r, 1000));
      await appScrollTo(0, 1000);
    } finally {
      block.remove();
      cap.remove();
      document.body.classList.remove("pad36-sim");
    }
  }
  if (box?.isConnected) video?.play().catch(() => {});
}

// 활동 2: 질문지·2차 판단을 다 낸 뒤 다시 수사할 때, 영상 목록·재생 화면 상단의 "내 답으로 돌아가기" 버튼
async function mineButton(mode, code, nick) {
  if (mode !== "act2" || !code || !nick) return "";
  if (!(await loadVerdict(code, nick, 2))) return "";
  return `<button class="kv-mine" onclick="feedJudgment(${ctxArgs(code, nick)},2)">내 답으로 돌아가기</button>`;
}

// ----- 화면 1 · 자료 16개 목록 -----
// opts.pick = true: 활동 1 선택 단계 (카드를 누르면 재생 대신 "선택", 교사가 시작할 때까지 바꿀 수 있음)

async function feedLobby(mode = "act1", code = null, nick = null, opts = {}) {
  const viewed = await loadViewed(code, nick);
  const act1 = mode === "act1";
  if (act1 && !opts.pick && viewed.length >= 4) return feedJudgment(code, nick);
  // 활동 2: 로비에 올 때 질문지·2차 판단이 열려야 하면 그쪽으로
  if (mode === "act2" && (await maybeAdvanceAct2(code, nick))) return;
  const viewed2 = act1 ? [] : await loadViewed(code, nick, mode);
  const pickOk = opts.pick ? await loadPickOk(code, nick) : null; // 19-22
  const pick = pickOk !== null ? pickOk : opts.pick ? await loadPick(code, nick) : null;
  const ctx = ctxArgs(code, nick);
  const mineBtn = await mineButton(mode, code, nick);
  const hint = opts.pick && code && !window.VIEW_ONLY && !pickHintGone; // 요청사항41 41-1: 수업 중 학생 패드만 (38쪽 시범 · 연습 화면 · 보조 화면 보기 전용은 그대로)

  let counter;
  if (opts.pick) counter = pick === null ? `첫 영상을 <b>1개</b> 고르세요` : pickOk !== null ? `확정 완료 · 선생님을 기다리는 중` : `고르는 중 · 「확정」을 누르세요`; // 19-22
  else if (act1) counter = `남은 조사 기회 <b>${4 - viewed.length}</b>`;
  else counter = `본 영상 <b>${seenCount(viewed, viewed2)}</b> / ${feedItems.length}`;

  const cards = FEED_ORDER.map((i) => [feedItems[i], i])
    .map(([item, i]) => {
      const mark = seenMark(i, act1, viewed, viewed2);
      const picked = opts.pick && pick === i;
      const onclick = opts.pick ? (pickOk !== null ? "" : `pickVideo(${i},${ctx})`) : `feedWatch(${i},'${mode}',${ctx})`; // 19-22: 확정한 뒤에는 카드를 눌러도 바뀌지 않음
      return `<button class="kongi-card ${mark ? "seen" : ""}${picked ? " picked" : ""}" onclick="${onclick}"><div class="kongi-thumb">${feedThumb(item, i)}<span class="card-no">${pad2(i + 1)}</span>${mark}${picked ? `<span class="pick-badge">선택함</span>` : ""}</div><div class="kongi-card-title">${escapeHtml(item.title)}</div><div class="kongi-card-tag">${feedCardTagHtml(i)}</div></button>`;
    })
    .join("");

  const pickBanner = opts.pick
    ? `<div class="pick-banner">${pick === null
        ? `<b>신중히 선택하세요.</b><span>아직까진 바꿀 수 있습니다.</span>`
        : pickOk !== null
          ? `<b>${pad2(pick + 1)}번 영상을 확정했습니다.</b><span>선생님이 시작하면 이 영상이 재생됩니다.</span>`
          : `<b>${pad2(pick + 1)}번 영상을 골랐습니다.</b><span>창의 「확정」을 누르세요. 바꾸려면 다른 영상을 누르세요.</span>`}</div>` // 19-22
    : "";

  app.innerHTML = `<div class="kongi-app${mode === "act2" ? " has-warn" : ""}">
  <div class="kv-head">
    <button class="kv-logo" onclick="feedLobby('${mode}',${ctx}${opts.pick ? ",{pick:true}" : ""})"><span class="kv-mark">K</span><span>콩이 비디오</span></button>
    <div class="kv-search">콩이 실종 사건 수사 자료</div>
    <div class="kv-end"><div class="kv-counter">${counter}</div>${mineBtn}</div>
    ${act2WarnBand(mode)}
  </div>
  <div class="kongi-intro">
    <span class="tag">${act1 ? "ACTIVITY 1 · 1차 수사" : "ACTIVITY 2 · 재수사"}</span>
    <h1>${act1 ? "콩이에게 무슨 일이 있었는지 수사하라!" : "멈.추.다로 콩이 사건을 다시 수사하라!"}</h1>
    <p>${opts.pick ? "먼저 <b>첫 번째로 볼 영상 1개</b>를 고르세요." : act1 ? "16개의 영상 중 사건 해결에 도움이 될 것 같은 자료를 직접 골라 확인하세요. <b>4개의 자료만 확인할 수 있습니다.</b>" : "1차 수사 때의 판단을 떠올리고, 이번에는 놓친 정보와 다른 가능성을 의식적으로 찾아보세요."}</p>
    ${opts.pick ? `<p class="kv-four">영상은 모두 4개까지 볼 수 있습니다.</p>` : ""} <!-- 요청사항27 27-21 (2026-11-30): 첫 영상을 고르는 동안 = 먼저 1개만 고른다는 말 (4개를 한꺼번에 고르는 것으로 읽히지 않게) -->
    ${mode === "act2" ? `<p class="kv-rule">16개를 모두 보면 결과 입력으로 넘어갑니다. 선생님이 먼저 넘길 수도 있어요.</p>` : ""}
  </div>
  ${pickBanner}
  <div class="kongi-grid">${cards}</div>
  ${opts.pick && pick !== null && (pickOk !== null || pickModalHidden !== pick) ? pickModalHtml(pick, pickOk !== null, ctx) : ""}
</div>${hint ? `<div class="pick-scroll-hint">아래로 스크롤해 보세요<i></i></div>` : ""}`; // 요청사항41 41-1: 콩이 비디오 칸(overflow 숨김) 밖 = 화면(#app) 아래 끝에 붙음
  trackScreen(code, nick, `lobby|${mode}|${opts.pick ? 1 : 0}`);
  act2WarnPopup(mode, code, nick);
  if (opts.pick && code && !window.VIEW_ONLY && !pickLockSeen) pickLockAlert(); // 요청사항38 38-3
  if (hint) app.addEventListener("scroll", pickHintScroll); // 41-1
}

// 요청사항41 41-1: 첫 영상 고르기 화면 아래 가운데 「아래로 스크롤해 보세요」 + 위아래로 움직이는 화살표. 화면을 내리면 사라지고 다시 그려도 뜨지 않음
// 잠김 창(38-3) · 고른 뒤의 확정 창이 떠 있는 동안은 가림(style.css). 재수사 영상 목록에는 없음
let pickHintGone = false;
function pickHintScroll() {
  if (app.scrollTop < 40) return;
  pickHintGone = true;
  app.querySelector(".pick-scroll-hint")?.remove();
  app.removeEventListener("scroll", pickHintScroll);
}

// 요청사항38 38-3: 영상 고르기 화면으로 바뀔 때 상태 창 먼저 (뒤 화면은 어둡게 · 「확인」 = 고르기 화면). 학생마다 한 번, 새로 고침하면 다시
// 입장 직후의 「새로 고침…」 창(joinNow)이 떠 있으면 그 창을 닫은 뒤에 띄움
const PICK_LOCK_TEXT = "아직 영상이 잠겨 있습니다.\n동시에 같은 시간 동안 수사하기 위해, 볼 영상을 모두가 선택해야만 영상이 열립니다.\n신중히 선택해 주세요.";
let pickLockSeen = false;
function pickLockAlert() {
  pickLockSeen = true;
  const show = () => {
    if (!app.querySelector(".pick-banner")) return; // 그사이 고르기가 끝남 (선생님이 시작)
    if (document.getElementById("uiConfirm")) return setTimeout(show, 300);
    uiAlert(PICK_LOCK_TEXT);
    const watch = setInterval(() => { // 끝 점검: 창이 떠 있는데 고르기 화면이 사라지면(앞 쪽으로 · 전원 시작) 창도 닫음
      const box = document.getElementById("uiConfirm");
      if (!box || !box.textContent.includes("아직 영상이 잠겨")) return clearInterval(watch);
      if (!app.querySelector(".pick-banner")) { clearInterval(watch); box.querySelector("button")?.click(); }
    }, 500);
  };
  setTimeout(show, 0);
}

// Rev.1 · 활동 1 선택 단계: 카드를 누르면 선택만 저장 (교사가 시작하면 studentActivity1 이 이 영상을 엶)
async function pickVideo(i, code, nick) {
  if (window.DEMO_PICK) {
    demoPick = i; // 29-6: 연습 화면 = 실제와 같이 창이 뜸 (저장 없음)
    pickModalHidden = null;
    return feedLobby("act1", null, null, { pick: true });
  }
  if (!code || !nick || !sb) return feedWatch(i, "act1"); // demo 모드는 바로 재생
  if ((await loadPickOk(code, nick)) !== null) return feedLobby("act1", code, nick, { pick: true }); // 19-22: 확정한 뒤에는 바꾸지 않음
  pickModalHidden = null;
  await saveAnswer(code, nick, 0, PICK_PHASE, String(i));
  feedLobby("act1", code, nick, { pick: true });
}

// Rev.2 · 첫 영상을 누르면 바로 선택되고 창이 뜸 (요청사항 20·21번). 「다시 선택」= 창만 닫고 다른 영상을 고를 수 있음
// 재생 시작은 교사의 메인 화면 버튼(전원 시작). 다시 들어오면(새로 고침 등) 창이 다시 뜸
// 요청사항19 19-22: 「다시 선택」 옆에 「확정」(노란 버튼). 확정하면 버튼 없는 창이 늘 떠 있고 영상을 바꿀 수 없음 (메인 화면 ▶ = 모두 확정하면)
let pickModalHidden = null;
function pickModalHtml(i, ok = false, ctx = "") {
  const item = feedItems[i];
  const card = `<div class="pick-dialog-card"><div class="kongi-thumb">${feedThumb(item, i)}<span class="card-no">${pad2(i + 1)}</span></div><b>${escapeHtml(item.title)}</b></div>`;
  if (ok) return `<div class="kv-modal" role="dialog" aria-modal="true"><div class="kv-dialog pick-dialog">
  <h2>첫 영상을 확정했습니다.</h2>
  ${card}
  <p>선생님이 시작하면 이 영상이 재생됩니다. 기다려 주세요.</p>
</div></div>`;
  return `<div class="kv-modal" role="dialog" aria-modal="true"><div class="kv-dialog pick-dialog">
  <h2>첫 영상이 선택되었습니다.</h2>
  ${card}
  <p class="kv-dialog-warn">확정하면 바꿀 수 없습니다.</p>
  <div class="kv-dialog-actions"><button class="kv-dialog-btn" onclick="pickReselect(${i})">다시 선택</button><button class="kv-dialog-btn pick-ok" onclick="pickConfirm(${i},${ctx})">확정</button></div>
</div></div>`;
}

async function pickConfirm(i, code, nick) {
  if (window.DEMO_PICK) return demoPickDone();
  if (window.VIEW_ONLY || !code || !nick) return;
  await saveAnswer(code, nick, 0, PICK_OK_PHASE, String(i));
  feedLobby("act1", code, nick, { pick: true });
}

// 29-6: 연습 화면에서 「확정」 = 끝 창 → 「처음으로」 누르면 처음 모습
function demoPickDone() {
  app.querySelector(".kv-modal")?.remove();
  app.insertAdjacentHTML("beforeend", `<div class="kv-modal" role="dialog" aria-modal="true"><div class="kv-dialog pick-dialog"><h2>연습이 끝났습니다.</h2><div class="kv-dialog-actions"><button class="kv-dialog-btn pick-ok" onclick="demoPick=null;pickModalHidden=null;feedLobby('act1',null,null,{pick:true});app.scrollTop=0">처음으로</button></div></div></div>`);
}
// 화면(#app)을 ms 동안 부드럽게 y 까지 굴림 (33-3 시범 · 41-3 재수사 첫 화면)
const appScrollTo = (y, ms) => new Promise((done) => {
  const y0 = app.scrollTop, t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    app.scrollTop = y0 + (y - y0) * e;
    k < 1 ? requestAnimationFrame(step) : done();
  };
  requestAnimationFrame(step);
});
// 요청사항33 33-3 (2026-12-08): 38쪽 시범 = 저절로 되풀이 (약 10초: 쉬기 2 · 내려가기 3 · 고르기 1.5 · 「확정」 1.5 · 확정된 모습 2). 사람 손은 막음
function demoPickAuto() {
  document.body.classList.add("demo-auto");
  for (const ev of ["click", "wheel", "touchstart", "touchmove", "keydown", "mousedown"]) document.addEventListener(ev, (e) => e.isTrusted && (e.stopImmediatePropagation(), e.preventDefault()), { capture: true, passive: false });
  const cur = document.createElement("div");
  cur.className = "demo-cursor";
  document.body.append(cur);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pointAt = (el) => {
    const r = el.getBoundingClientRect();
    const b = document.body.getBoundingClientRect(), k = b.width / document.body.offsetWidth || 1; // 34-1: 메인 화면 태블릿 안에서는 body 가 줄어 있음(transform) → 화면 자리를 body 안 자리로 바꿔야 손가락 표시가 그 칸 위에 옴
    cur.style.left = (r.left + r.width / 2 - b.left) / k + "px";
    cur.style.top = (r.top + r.height / 2 - b.top) / k + "px";
    cur.classList.add("on");
  };
  const tap = async (el) => {
    pointAt(el);
    await wait(700);
    pointAt(el); // 34-1: 창 그림이 늦게 그려져 버튼 자리가 바뀌어도 그 위에서 누름
    cur.classList.add("tap");
    await wait(250);
    cur.classList.remove("tap");
  };
  let looped = false;
  (async () => {
    for (;;) {
      demoPick = null;
      pickModalHidden = null;
      feedLobby("act1", null, null, { pick: true });
      app.scrollTop = 0;
      cur.classList.remove("on");
      await wait(2000);
      const card = app.querySelectorAll(".kongi-grid .kongi-card")[6];
      const pick = FEED_ORDER[6]; // 요청사항34 34-1: 목록은 섞인 차례 → 7번째 칸에 놓인 영상 번호로 창을 띄움
      if (!card) { await wait(1000); continue; }
      await appScrollTo(Math.max(0, card.offsetTop - app.clientHeight * 0.35), 3000);
      await tap(card);
      pickVideo(pick);
      const bn = app.querySelector(".pick-banner"); // 요청사항41 41-14: 29쪽 작은 틀에서는 고른 뒤 안내 「N번 영상을 골랐습니다」가 위로 밀려 잘림 → 안내가 보이게 올림
      if (bn && app.scrollTop > bn.offsetTop) await appScrollTo(bn.offsetTop, 300);
      await wait(600);
      await Promise.all([...app.querySelectorAll(".kv-modal img")].map((im) => im.decode().catch(() => {}))); // 34-1: 창 그림이 다 그려진 뒤 「확정」 자리를 잼
      const ok = app.querySelector(".pick-ok");
      if (ok) await tap(ok);
      app.querySelector(".kv-modal")?.remove();
      app.insertAdjacentHTML("beforeend", pickModalHtml(pick, true));
      cur.classList.remove("on");
      await wait(2000);
      if (!looped && window.parent !== window) window.parent.postMessage({ demoLoop: 1 }, "*"); // 요청사항35 35-4: 첫 바퀴가 끝나면 메인 화면에 「패드를 보세요」
      looped = true;
    }
  })();
}
function pickReselect(i) {
  pickModalHidden = i;
  app.querySelector(".kv-modal")?.remove();
}

// ----- 화면 2 · 자료 재생 (영상 자리 + 댓글 + 추천) -----

async function feedWatch(i, mode = "act1", code = null, nick = null) {
  const viewed = await loadViewed(code, nick);
  const act1 = mode === "act1";
  const review = mode === "review"; // Rev.2 · 1차 제출 뒤 내가 본 영상 다시 보기 (기록 안 함)
  const algo = mode === "algo"; // 2026-11-06 (요청사항_메인 19번) 활동 2 · 알고리즘 설정: 활동 1 마지막 화면 그대로, 설정 버튼만 누를 수 있음 (기록 안 함)
  if (act1 && !viewed.includes(i) && viewed.length >= 4) return feedJudgment(code, nick);
  if (act1) {
    if (!viewed.includes(i)) {
      viewed.push(i);
      await saveViewed(code, nick, viewed);
    }
  }
  // 활동 2: 다른 영상으로 옮겨 가는 순간에도 질문지·2차 판단이 열려야 하면 그쪽으로 (영상 중간에는 끊지 않음)
  if (mode === "act2" && (await maybeAdvanceAct2(code, nick))) return;
  // 재수사(act2/act4) 기록: 영상이 있는 자료는 재생을 시작할 때(아래 play 처리), 영상이 없는 자료는 여는 즉시
  let viewed2 = [];
  if (!act1 && !review && !algo) {
    viewed2 = await loadViewed(code, nick, mode);
    if (!item_has_video(i) && !viewed2.includes(i)) {
      viewed2.push(i);
      await saveViewed(code, nick, viewed2, mode);
    }
  }

  const item = feedItems[i];
  // 19번 · 시청 기록 사용을 끈 학생은 추천 영상이 지금 영상을 뺀 15개 (끄기 전에는 같은 묶음 3개)
  const algoOff = !act1 && !review && (await loadAlgoOff(code, nick));
  const related = review ? viewed.filter((j) => j !== i) : feedMix(algoOff ? feedItems.map((_, j) => j).filter((j) => j !== i) : feedRelated(i), `${nick || ""}|${i}`);
  const comments = feedComments(i);
  const locked = act1 && viewed.length >= 4;
  const ctx = ctxArgs(code, nick);
  // 활동 1 은 영상을 고른 뒤 로비(16개)로 돌아갈 수 없음 (추천 영상으로만 이동) → 로고 클릭 무효
  // 요청사항17 17-10: 활동 1 영상 중에는 로고를 누르면 안내 창 (목록으로는 가지 않음 · 뒤로가기도 같은 창, 15-6)
  const backTo = algo ? "" : review ? `feedReview(${ctx})` : locked ? `feedJudgment(${ctx})` : act1 ? "act1LogoNotice()" : `feedLobby('${mode}',${ctx})`;

  const counter = act1 || algo ? `확인 ${viewed.length} / 4` : "";
  const algoSet = algo && !algoOff ? `<button class="kv-me pad36-go" onclick="algoSettings('mypage',${ctx})">${ICON_ME}<span>내 페이지</span></button>` : ""; // 요청사항4 57번 · 스틸컷 ① 내 페이지
  // 재수사: 로고 옆 "전체 영상 목록" 버튼 (로고가 목록으로 가는 버튼인지 모르는 학생용) · 본 영상 수를 함께 표시
  const mineBtn = act1 ? "" : await mineButton(mode, code, nick);
  const allBtn = review ? `<button class="kv-all" onclick="feedReview(${ctx})">◀ 내가 본 영상 목록</button>` : act1 || algo ? "" : `<button class="kv-all" onclick="feedLobby('${mode}',${ctx})">◀ 전체 영상 목록 · 본 영상 <b>${seenCount(viewed, viewed2)}</b>/${feedItems.length}</button>`;

  // 영상이 연결된 자료는 <video>, 없으면 이미지, 둘 다 없으면 placeholder
  const mainVideo = item.video
    ? `<video controls playsinline preload="metadata" poster="${item.img}" src="${item.video}" title="${escapeHtml(item.title)}"></video>`
    : item.placeholder
      ? `<div class="video-placeholder"><span>VIDEO ${pad2(i + 1)}</span><h2>${escapeHtml(item.title)}</h2><p>완성된 MP4 영상으로 교체될 자리입니다.</p><div class="fake-play">▶</div></div>`
      : `<div class="image-video"><img src="${item.img}" alt="${escapeHtml(item.title)}"><span class="fake-play overlay">▶</span></div>`;

  const limitBanner = locked
    ? `<div class="limit-banner only-btn"><button class="btn green pad36-go${act1Glow(code, nick) ? " glow-in" : ""}" onclick="feedJudgment(${ctx})">수사 결과 입력 →</button></div>` // 요청사항7 7-14 · 17-11 작성 → 입력 · 19-29: 4번째 영상이 끝나면 테두리 반짝임 (누를 때까지)
    : review ? reviewBackBanner(ctx) : "";

  const commentList = comments
    .map((c) => {
      const replies = c.replies.length
        ? `<details><summary>답글 ${c.replies.length}개 보기</summary>${c.replies.map((r) => `<div class="reply"><div class="avatar">${r.name[0].toUpperCase()}</div><div><b>${r.name}${r.own ? `<em class="author-badge">작성자</em>` : ""}</b><p>${escapeHtml(r.text)}</p><span>좋아요 ${r.likes}　 답글</span></div></div>`).join("")}</details>`
        : "";
      return `<div class="comment-thread"><div class="comment"><div class="avatar">${c.name[0].toUpperCase()}</div><div><b>${c.name}</b><p>${escapeHtml(c.text)}</p><span>좋아요 ${c.likes}　 답글</span></div></div>${replies}</div>`;
    })
    .join("");

  const recommendList = related
    .map((j) => `<button class="recommend-card" ${locked ? 'disabled title="조사 기회를 모두 사용했습니다."' : algo ? "disabled" : ""} onclick="feedWatch(${j},'${mode}',${ctx})"><div class="recommend-thumb">${feedThumb(feedItems[j], j, true)}${review ? "" : seenMark(j, act1, viewed, viewed2)}</div><div><b>${escapeHtml(feedItems[j].title)}</b><div class="kongi-card-tag rec-tags">${feedCardTagHtml(j)}</div><span>조회수 ${feedStats[j][0]} · ${(j % 5) + 1}일 전</span></div></button>`) // 요청사항10 10-6: 추천 영상에도 해시태그
    .join("");

  app.innerHTML = `<div class="kongi-app${locked || review ? " has-limit" : ""}${mode === "act2" ? " has-warn" : ""}">
  <div class="kv-head${allBtn ? " with-all" : ""}${allBtn && mineBtn ? " has-end" : ""}">
    <button class="kv-logo${backTo ? "" : " static"}" ${backTo ? `onclick="${backTo}"` : "disabled"}><span class="kv-mark">K</span><span>콩이 비디오</span></button>
    ${allBtn}
    <div class="kv-search">콩이 실종 사건 수사 자료</div>
    ${algoSet ? `<div class="kv-end"><div class="kv-counter">${counter}</div>${algoSet}</div>` : counter ? `<div class="kv-counter">${counter}</div>` : mineBtn}
    ${limitBanner}
    ${act2WarnBand(mode)}
  </div>
  <div class="watch-layout${algo ? " algo-lock" : ""}"> <!-- 요청사항13 13-19: 왼쪽 = 영상 + 추천 영상 3칸, 오른쪽 = 댓글 전체 · 칸 안 스크롤 없음 -->
    <section class="watch-main">
      <div class="main-video">${mainVideo}</div>
      ${item.video && !algo ? `<p class="play-hint">▶ 영상을 끝까지 본 뒤에 다음 영상을 고르는 것이 좋아요. 중요한 단서는 뒤에 나올 수 있어요.</p>` : ""}
      <h2 class="watch-title">${escapeHtml(item.title)}</h2>
      <div class="kongi-card-tag watch-tags">${feedCardTagHtml(i)}</div>
      <div class="watch-meta"><span>조회수 ${feedStats[i][0]} · ${(i % 5) + 1}일 전</span><span>♡ ${feedStats[i][1]}　↗ 공유</span></div>
      <section class="recommend-side">
        <h3>${review ? "내가 본 영상" : "추천 영상"}${algoOff ? ` <em class="rec-n">${related.length}</em>` : ""}</h3>
        <div class="rec-grid">${recommendList}</div>
        ${locked ? `<p class="recommend-lock">🔒 조사 기회를 모두 사용해 다른 영상으로 이동할 수 없습니다.</p>` : ""}
      </section>
    </section>
    <aside class="comments-side">
      <div class="comments-under">
        <h3>댓글 ${feedCommentCounts[i % 4]}개</h3>
        ${commentList}
      </div>
    </aside>

  </div>
</div>`;

  trackScreen(code, nick, `watch|${mode}|${i}`);
  scrollTopAll(); // Rev.2 · 영상을 열면 영상 자리부터 보이게 (요청사항 24번)
  const tourWait = act2WarnPopup(mode, code, nick); // 41-3: true = 「확인」 뒤 추천 영상을 보여 준 다음 재생
  if (item.video) {
    const video = app.querySelector(".main-video video");
    video?.addEventListener("play", () => onWatchStarted(i, mode, code, nick), { once: true });
    video?.addEventListener("ended", () => onWatchEnded(i, mode, code, nick), { once: true });
    // 요청사항10 10-7 (2026-11-11): 영상 화면이 열리면 바로 재생 (알고리즘 설정 때 뒤에 깔린 영상 · 보조 화면의 보기 전용 복제는 제외)
    // 브라우저가 소리 나는 자동 재생을 막으면 지금처럼 재생 버튼을 눌러 시작함
    if (video && !algo && !window.VIEW_ONLY) act1 && code && viewed.length === 1 && padSimNeed(code, nick) ? padSim(video, code, nick) : tourWait || video.play().catch(() => {}); // 요청사항36 36-9: 첫 영상은 시범 뒤에 재생 · 41-3: 재수사 첫 화면은 추천 영상을 보여 준 뒤
    // 요청사항19 19-29: 4번째 영상 뒤 창(10-8 「다른 곳을 누르면 그때 창」 포함)은 없앰 → 끝나면 오른쪽 위 「수사 결과 입력」 테두리 반짝임
  }
}

function item_has_video(i) {
  return Boolean(feedItems[i]?.video);
}

// Rev.1 · 재생을 시작한 순간 "본 영상"으로 기록 (재수사 act2/act4 만. 활동 1 은 여는 즉시 기록)
async function onWatchStarted(i, mode, code, nick) {
  if (mode === "act1" || mode === "review" || mode === "algo") return;
  const viewed2 = await loadViewed(code, nick, mode);
  if (!viewed2.includes(i)) {
    viewed2.push(i);
    await saveViewed(code, nick, viewed2, mode);
    const el = app.querySelector(".kv-all b, .kv-counter b");
    if (el) el.textContent = seenCount(await loadViewed(code, nick), viewed2);
  }
}

// 영상이 끝났을 때: 활동 2 는 질문지·2차 판단이 열려야 하면 그쪽으로 (영상 중간에 끊지 않으려고 끝난 뒤에 이동)
async function onWatchEnded(i, mode, code, nick) {
  if (mode === "act1") return act1EndedNotice(i, code, nick);
  if (mode !== "act2") return;
  if (await maybeAdvanceAct2(code, nick)) return;
  // 질문지로 넘어가지 않으면: 다음 영상을 고르러 가도록 "전체 영상 목록" 버튼을 잠깐 깜빡임
  app.querySelector(".kv-all")?.classList.add("pulse");
}

// ----- 2026-11-06 (요청사항_메인 19번) 활동 2 · 알고리즘 설정 -----
// - 「시청 기록 사용」을 끄면 responses phase "algo_off" (answer "1"). 끈 학생은 재수사(act2·act4) 추천 영상이 15개
// - 설정 화면 순서 = 59쪽 스틸컷(Data/이미지_27, 실제 유튜브)을 줄인 것 (2026-11-07 결정): 설정 → 「전체 기록 관리」 → 「제어」 탭 → 「사용 중지」 → 「기록 일시중지」 확인 창 [취소 / 일시중지]
//   (스틸컷의 ① 내 페이지 · ② 설정 = 머리 줄 「설정」 버튼 하나)
// - step: "set"(설정 목록) → "manage"(전체 기록 관리 · 기록 탭) → "control"(제어 탭 · 사용 중) → "confirm"(기록 일시중지 창) → "done"(일시중지됨 · 영상 화면으로 돌아가기)
const ALGO_PHASE = "algo_off";
// 요청사항4 57번 (2026-11-07): 스틸컷 다섯 단계와 같은 버튼 · ① 머리 줄 사람 모양 「내 페이지」 → ② 톱니바퀴(글자 없음) → ③ 시계 모양 「전체 기록 관리」 → ④ 「제어」 탭 → ⑤ 파란 글씨 「사용 중지」
const ALGO_STEPS = ["mypage", "set", "manage", "control", "confirm", "done"];
const ICON_ME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM7.07 18.28c.43-.9 3.05-1.78 4.93-1.78s4.51.88 4.93 1.78C15.57 19.36 13.86 20 12 20s-3.57-.64-4.93-1.72zm11.29-1.45c-1.43-1.74-4.9-2.33-6.36-2.33s-4.93.59-6.36 2.33C4.62 15.49 4 13.82 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8c0 1.82-.62 3.49-1.64 4.83zM12 6c-1.94 0-3.5 1.56-3.5 3.5S10.06 13 12 13s3.5-1.56 3.5-3.5S13.94 6 12 6zm0 5c-.83 0-1.5-.67-1.5-1.5S11.17 8 12 8s1.5.67 1.5 1.5S12.83 11 12 11z"/></svg>';
const ICON_GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>';
const ICON_HIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>';

async function loadAlgoOff(code, nick) {
  if (!code || !nick || !sb) return sessionStorage.getItem("k_algo_off") === "1";
  return Boolean((await fetchAnswer(code, nick, 0, ALGO_PHASE))?.answer);
}

// 요청사항15 15-6: 학생 패드의 뒤로가기(브라우저 ◀ · 아이패드 밀기) = 영상 화면에서는 「콩이 비디오」를 누른 것과 같게, 다른 화면에서는 그대로 머묾(앱 밖으로 나가지 않음)
// 크롬은 사용자가 누르지 않고 넣은 기록 칸을 뒤로가기에서 건너뛰므로, 화면을 누를 때마다 막는 칸을 한 칸 넣어 둠
if (new URLSearchParams(location.search).get("role") === "student" && new URLSearchParams(location.search).get("view") !== "1") {
  let backGuard = false;
  document.addEventListener("pointerdown", () => {
    if (backGuard) return;
    history.pushState({ kvBack: 1 }, "");
    backGuard = true;
  }, true);
  window.addEventListener("popstate", () => {
    backGuard = false;
    if (document.querySelector(".kv-modal, #uiConfirm, .sns-modal-bg")) return; // 창이 떠 있으면 아무 일 없음
    if (document.querySelector(".watch-layout")) document.querySelector(".kongi-app .kv-logo:not([disabled])")?.click();
  });
}

async function algoSettings(step, code = null, nick = null) {
  const ctx = ctxArgs(code, nick);
  const go = (s) => `onclick="algoSettings('${s}',${ctx})"`;
  let crumb = "설정";
  let body;
  // 요청사항15 15-18: 실제 유튜브 설정처럼 다른 메뉴도 보이되 흐리고 누를 수 없음(algo-dim). 눌러야 할 것만 빛남(algo-go) + 「여기를 누르세요」
  const tip = `<span class="algo-tip">여기를 누르세요</span>`;
  const dim = (names) => names.map((n) => { const [t, sub = ""] = n.split("|"); return `<div class="algo-li algo-dim"><span>${t}</span><small>${sub}</small></div>`; }).join("");
  const viewed = step === "set" || step === "confirm" ? [] : await loadViewed(code, nick);
  if (step === "mypage") {
    crumb = "내 페이지";
    body = `<div class="algo-me"><span class="algo-av">${escapeHtml(nick || "나")}</span><div><h2>내 페이지</h2><p class="algo-note">채널 보기 ›</p></div><button class="algo-gear algo-go" ${go("set")} aria-label="설정">${ICON_GEAR}</button>${tip}</div>
      <div class="algo-list">${dim([`기록|본 영상 ${viewed.length}개`, "재생목록", "내 동영상", "오프라인 저장 동영상", "나중에 볼 동영상", "좋아요 표시한 동영상"])}</div>`;
  } else if (step === "set") {
    body = `<h2>설정</h2>
      <div class="algo-list">${dim(["일반", "계정 전환", "시청 시간 관리", "자동재생|사용", "동영상 화질|자동", "다운로드", "알림"])}<button class="algo-li algo-go" ${go("manage")}><span>${ICON_HIST}전체 기록 관리${tip}</span><small>›</small></button>${dim(["개인정보 보호", "자막", "접근성", "정보"])}</div>`;
  } else {
    crumb = "설정 › 전체 기록 관리";
    const ctl = step !== "manage";
    const off = step === "done";
    const tabs = `<div class="algo-tabs"><button class="algo-tab${ctl ? " algo-dim" : " on"}" disabled>기록</button><button class="algo-tab${ctl ? " on" : " algo-go"}" ${ctl ? "disabled" : go("control")}>제어</button>${ctl ? "" : tip}</div>`;
    const pane = ctl
      ? `<div class="algo-row"><div><b>시청 기록</b><p>${off ? "꺼짐 · 내가 본 영상과 상관없이 모든 영상이 추천됩니다." : "사용 중 · 내가 본 영상과 비슷한 영상만 추천됩니다."}</p></div>${off ? `<span class="algo-state">일시중지됨</span>` : `<span class="algo-act"><button class="algo-stop${step === "control" ? " algo-go" : ""}" ${step === "control" ? go("confirm") : "disabled"}>일시중지</button>${step === "control" ? tip : ""}</span>`}</div>
      ${off ? `<p class="algo-done">기록을 일시중지했습니다. 이제 추천 영상이 바뀝니다.</p><button class="btn green algo-back" onclick="student(${ctx})">영상 화면으로 돌아가기</button>` : ""}
      <div class="algo-row algo-dim"><div><b>자동 삭제</b><p>사용 안함</p></div></div><div class="algo-row algo-dim"><div><b>검색 기록 포함</b><p>켜짐</p></div></div><div class="algo-row algo-dim"><div><b>시청 기록 포함</b><p>켜짐</p></div></div>`
      : `<div class="algo-dim"><div class="algo-li algo-search">기록 검색</div><p class="algo-day">오늘</p>${viewed.map((j) => `<div class="algo-li">${escapeHtml(feedItems[j]?.title || "")}</div>`).join("")}</div>`;
    body = `<h2>전체 기록 관리</h2>${tabs}${pane}`;
  }
  const dialog = step === "confirm"
    ? `<div class="kv-modal" role="dialog" aria-modal="true"><div class="kv-dialog">
  <h2>기록 일시중지</h2>
  <p>기록을 일시중지하면 내가 본 영상과 상관없이 모든 영상이 추천됩니다.</p>
  <div class="kv-dialog-actions"><button class="kv-dialog-btn" ${go("control")}>취소</button><button class="kv-dialog-btn primary pad36-go" onclick="algoTurnOff(${ctx})">일시중지</button></div>
</div></div>`
    : "";
  app.innerHTML = `<div class="kongi-app">
  <div class="kv-head">
    <button class="kv-logo static" disabled><span class="kv-mark">K</span><span>콩이 비디오</span></button>
    <div class="kv-search">${crumb}</div>
  </div>
  <div class="algo-set one">
    <section class="algo-panel">
      ${body}
    </section>
  </div>
  ${dialog}
</div>`;
  scrollTopAll();
  trackScreen(code, nick, `algo|${step}`);
}

async function algoTurnOff(code = null, nick = null) {
  if (window.VIEW_ONLY) return;
  if (!code || !nick || !sb) sessionStorage.setItem("k_algo_off", "1");
  else await saveAnswer(code, nick, 0, ALGO_PHASE, "1");
  algoSettings("done", code, nick);
}

// 끄고 돌아온 화면 위에 띄우는 기다림 안내 (버튼 없음). 교사가 「재수사 시작하기」를 누르면 학생 화면이 새로 그려지며 사라짐
function algoHoldHtml() {
  return `<div class="kv-modal algo-hold" role="dialog" aria-modal="true"><div class="kv-dialog">
  <h2>알고리즘 설정이 완료되었습니다.</h2>
  <p>선생님 화면을 보세요.</p>
</div></div>`;
}

// ----- Rev.2 · 활동 1 영상이 끝났을 때 안내 창 (영상 중간에는 띄우지 않음) -----
// - 첫 영상(본 영상 1개)이 끝나면 「이제 영상을 3개 더 살펴보세요.」(요청사항 25번). 확인 → 추천 영상으로 내려감
// - 4번째 영상이 끝나면: 요청사항19 19-29 (2026-11-15) 창 대신 오른쪽 위 「수사 결과 입력 →」 테두리가 반짝임 (누를 때까지, 다시 그려도 유지)
const act1GlowKey = (code, nick) => `act1glow|${code || ""}|${nick || ""}`;
function act1Glow(code, nick) {
  try { return sessionStorage.getItem(act1GlowKey(code, nick)) === "1"; } catch { return false; }
}
async function act1EndedNotice(i, code, nick) {
  const viewed = await loadViewed(code, nick);
  const ctx = ctxArgs(code, nick);
  let body = "";
  if (viewed.length === 1 && viewed[0] === i) {
    body = `<h2>이제 영상을 3개 더 살펴보세요.</h2>
  <div class="kv-dialog-actions"><button class="kv-dialog-btn primary" onclick="kvModalClose('.recommend-side')">확인</button></div>`;
  } else if (viewed.length >= 4 && viewed[viewed.length - 1] === i) {
    try { sessionStorage.setItem(act1GlowKey(code, nick), "1"); } catch {}
    app.querySelector(".kv-head .limit-banner .btn")?.classList.add("glow-in");
    return;
  } else return;
  app.querySelector(".kv-modal")?.remove();
  app.querySelector(".kongi-app")?.insertAdjacentHTML("beforeend", `<div class="kv-modal" role="dialog" aria-modal="true"><div class="kv-dialog">${body}</div></div>`);
}

// 요청사항17 17-10: 1차 수사 영상 화면에서 「콩이 비디오」(뒤로가기)를 누르면. 영상은 멈추지 않고, 「닫기」= 창만 닫힘
function act1LogoNotice() {
  app.querySelector(".kv-modal")?.remove();
  app.querySelector(".kongi-app")?.insertAdjacentHTML("beforeend", `<div class="kv-modal" role="dialog" aria-modal="true"><div class="kv-dialog"><h2>수사 중에는 영상 목록으로 돌아갈 수 없습니다.</h2>
  <p>이 화면에 있는 영상에서 골라 살펴보세요. 확인이 끝나면 수사 결과를 패드에 입력하세요.</p>
  <div class="kv-dialog-actions"><button class="kv-dialog-btn primary" onclick="kvModalClose()">닫기</button></div></div></div>`);
}
// 요청사항17 17-9: 다시 보기 화면의 「제출 화면으로 돌아가기 →」 = 「수사 결과 입력 →」와 같은 자리 · 같은 모양
const reviewBackBanner = (ctx) => `<div class="limit-banner only-btn"><button class="btn green" onclick="feedJudgment(${ctx})">제출 화면으로 돌아가기 →</button></div>`;

function kvModalClose(scrollTo) {
  app.querySelector(".kv-modal")?.remove();
  if (scrollTo) app.querySelector(scrollTo)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ----- Rev.2 · 1차 수사 결과를 낸 뒤 「내가 본 영상 다시 보기」 (요청사항 27번) -----
// 활동 1 에서 본 영상(최대 4개)만 다시 봄. 열람 기록·집계에 더하지 않고, 낸 판단도 바뀌지 않음
async function feedReview(code, nick) {
  const viewed = await loadViewed(code, nick);
  const ctx = ctxArgs(code, nick);
  const cards = viewed
    .map((i) => `<button class="kongi-card" onclick="feedWatch(${i},'review',${ctx})"><div class="kongi-thumb">${feedThumb(feedItems[i], i)}<span class="card-no">${pad2(i + 1)}</span></div><div class="kongi-card-title">${escapeHtml(feedItems[i].title)}</div><div class="kongi-card-tag">${feedCardTagHtml(i)}</div></button>`)
    .join("");
  app.innerHTML = `<div class="kongi-app has-limit">
  <div class="kv-head">
    <button class="kv-logo" onclick="feedReview(${ctx})"><span class="kv-mark">K</span><span>콩이 비디오</span></button>
    <div class="kv-search">콩이 실종 사건 수사 자료</div>
    ${reviewBackBanner(ctx)}
  </div>
  <div class="kongi-intro">
    <span class="tag">ACTIVITY 1 · 다시 보기</span>
    <h1>내가 본 영상</h1>
    <p>활동 1에서 본 영상 ${viewed.length}개입니다.</p>
  </div>
  <div class="kongi-grid">${cards}</div>
</div>`;
  scrollTopAll();
  trackScreen(code, nick, "review");
}

// ----- 활동 2 · 질문지 / 2차 판단이 열리는 조건 (Rev.1) -----
// - 입력 화면은 16개를 모두 봤거나(활동 1 + 활동 2), 교사가 열었을 때(rooms.extra_open)만 열림. 그 전에는 영상만 자유롭게 봄
// - 순서: 질문지(3지선다) → 2차 판단(5지선다 + 확신 %)
// 열렸으면 그 화면으로 이동하고 true, 아니면 false

async function judgment2Open(code, nick) {
  if (!code || !nick || !sb) return false;
  const room = await fetchRoom(code);
  if (!room || room.current_case !== 4) return false;
  if (room.extra_open) return true;
  return (await loadAllSeen(code, nick)).length >= feedItems.length;
}

// 요청사항2 38번: 교사가 「영상 수사 종료하고 결과 입력하기」를 누른 뒤(extra_open)에는 결과를 낸 학생도 영상·고치기로 못 돌아가고 내 답 화면 + 기다림 창
async function maybeAdvanceAct2(code, nick) {
  if (!code || !nick || !sb) return false;
  if (!(await judgment2Open(code, nick))) return false;
  const reflect = await loadReflect2(code, nick);
  if (reflect === null) {
    feedReflect2(code, nick, await loadVerdict(code, nick, 1), null);
    return true;
  }
  if (!(await loadVerdict(code, nick, 2))) {
    feedJudgment(code, nick, 2);
    return true;
  }
  if ((await fetchRoom(code))?.extra_open) {
    feedJudgment(code, nick, 2);
    return true;
  }
  return false;
}

// ----- 화면 3 · 추리 결과 선택 + 확신 % (1차 = 활동 1 종료 시, 2차 = 활동 2 재수사 뒤) -----
// - 저장: responses phase "kongi_judgment"(1차) / "kongi_judgment2"(2차), answer = "선택번호|||확신%"
// - 2차 선택지는 verdictOptions2 (보류 포함, 번호 4)
// - demo 모드(방 코드 없음)는 sessionStorage k_judgment / k_judgment2

const VERDICT_PHASE = { 1: "kongi_judgment", 2: "kongi_judgment2" };
const VERDICT_DEMO_KEY = { 1: "k_judgment", 2: "k_judgment2" };
// 2차 판단 뒤 질문지: phase "kongi_reflect2", answer = 선택 번호 (demo 는 sessionStorage k_reflect2)
const REFLECT2_PHASE = "kongi_reflect2";
const REFLECT2_DEMO_KEY = "k_reflect2";

// "1|||80" → { choice: 1, pct: 80, label: "납치" } (형식이 다르면 null). 번호 4 = 보류(2차만)
function parseVerdict(answer) {
  const parts = String(answer || "").split("|||");
  const choice = Number(parts[0]);
  const pct = Number(parts[1]);
  if (!Number.isInteger(choice) || !verdictOptions2[choice] || !Number.isFinite(pct)) return null;
  return { choice, pct: Math.round(pct), label: verdictOptions2[choice], hold: choice === verdictOptions.length };
}

// "납치 · 확신 80 %" (옛 자유 서술 답은 그대로 표시)
function verdictLine(answer) {
  if (!answer) return "아직 내지 않았습니다"; // 요청사항20 20-16: 늦게 들어온 학생 등 앞 답이 없으면 빈칸 대신
  const v = parseVerdict(answer);
  return v ? `${escapeHtml(v.label)} · 확신 ${v.pct} %` : escapeHtml(String(answer || "").split("|||")[0]);
}

async function loadVerdict(code, nick, round = 1) {
  if (!code || !nick || !sb) return sessionStorage.getItem(VERDICT_DEMO_KEY[round]);
  const row = await fetchAnswer(code, nick, 0, VERDICT_PHASE[round]);
  return row?.answer || null;
}

async function loadReflect2(code, nick) {
  if (!code || !nick || !sb) return sessionStorage.getItem(REFLECT2_DEMO_KEY);
  const row = await fetchAnswer(code, nick, 0, REFLECT2_PHASE);
  return row?.answer ?? null;
}

async function saveReflect2(code, nick, answer) {
  if (!code || !nick || !sb) return sessionStorage.setItem(REFLECT2_DEMO_KEY, answer);
  await saveAnswer(code, nick, 0, REFLECT2_PHASE, answer);
}

function reflect2Text(answer) {
  return reflect2Options[Number(answer)] || "";
}

async function saveVerdict(code, nick, round, answer) {
  if (!code || !nick || !sb) return sessionStorage.setItem(VERDICT_DEMO_KEY[round], answer);
  await saveAnswer(code, nick, 0, VERDICT_PHASE[round], answer);
}

// 화면 상태 (선택 전·슬라이더 조작 전에는 제출 불가)
let verdictPick = null;
let verdictPctTouched = false;

// opts.edit = true (2차만): 이미 낸 2차 판단을 고치는 화면 (지금 답이 선택된 채로 열림)
async function feedJudgment(code, nick, round = 1, opts = {}) {
  const ctx = ctxArgs(code, nick);
  const edit = round === 2 && Boolean(opts.edit);
  if (round === 1 && !window.VIEW_ONLY) try { sessionStorage.removeItem(act1GlowKey(code, nick)); } catch {} // 19-29: 누르면 반짝임 끝
  trackScreen(code, nick, `judgment|${round}${edit ? "|edit" : ""}`);
  const done = await loadVerdict(code, nick, round);
  const first = round === 2 ? await loadVerdict(code, nick, 1) : null;

  // 2차: 질문지(생각의 변화)가 먼저. 아직이면 질문지로
  const reflect = round === 2 ? await loadReflect2(code, nick) : null;
  if (round === 2 && reflect === null) return feedReflect2(code, nick, first, done);

  // 2차 판단을 낸 뒤: "내 답" 화면 (영상 다시 보러 가기 · 답 고치기)
  // 38번: 교사가 결과 입력으로 넘긴 뒤(extra_open)에는 두 버튼과 안내를 빼고 버튼 없는 기다림 창
  if (done && round === 2 && !edit) {
    const locked = Boolean(code && sb && (await fetchRoom(code))?.extra_open);
    app.innerHTML = `<div class="activity-shell">
  <span class="tag">ACTIVITY 2 · 내 답</span>
  <h1>2차 판단이 제출되었습니다.</h1>
  <div class="answer"><b>1차 판단</b><br>${verdictLine(first)}</div>
  <div class="answer"><b>재수사를 마친 지금, 내 생각은</b><br>${escapeHtml(reflect2Text(reflect))}</div>
  <div class="answer verdict-answer"><b>2차 판단</b><br>${verdictLine(done)}</div>
  ${locked ? `<div class="kv-modal algo-hold act2-done" role="dialog" aria-modal="true"><div class="kv-dialog">
  <h2>재수사가 끝났습니다.</h2>
  <p>선생님의 다음 지시를 기다려 주세요.</p>
</div></div>` : `<div class="guide-box">영상을 더 살펴보고 생각이 달라지면 <b>언제든 답을 고칠 수 있어요.</b></div>
  <div class="mine-actions">
    <button class="btn" onclick="feedLobby('act2',${ctx})">영상 다시 보러 가기</button>
    <button class="btn alt" onclick="feedReflect2(${ctx},null,null)">답 고치기</button>
  </div>
  <p class="waiting">선생님의 다음 지시를 기다려 주세요.</p>`}
</div>`;
    if (code) subscribeStudent(code, nick);
    return;
  }

  if (done && !edit) {
    app.innerHTML = `<div class="activity-shell">
  ${round === 1 ? `<h1 class="pad36-card">단서카드 3쪽을 작성하세요</h1><button class="btn green pad36-ref" onclick="feedReview(${ctx})">내가 본 영상과 댓글 참고하기</button>` : ""} <!-- 요청사항36 36-11 -->
  <span class="tag">${round === 1 ? "ACTIVITY 1 · COMPLETE" : "ACTIVITY 2 · 재수사 결과"}</span>
  <h1>${round === 1 ? "1차 수사 결과가 제출되었습니다." : "2차 판단이 제출되었습니다."}</h1>
  ${round === 2 ? `<div class="answer"><b>1차 판단</b><br>${verdictLine(first)}</div>` : ""}
  <div class="answer verdict-answer"><b>${round === 1 ? "나의 판단" : "2차 판단"}</b><br>${verdictLine(done)}</div>
  ${round === 2 ? `<div class="answer"><b>재수사를 마친 지금, 내 생각은</b><br>${escapeHtml(reflect2Text(reflect))}</div>` : ""}
  <p class="waiting">🔒 선생님의 다음 지시를 기다려 주세요.</p>
</div>`;
    if (code) subscribeStudent(code, nick);
    return;
  }

  // 고치기: 지금 답을 미리 선택해 둠
  const prev = edit ? parseVerdict(done) : null;
  verdictPick = prev ? prev.choice : null;
  verdictPctTouched = Boolean(prev);
  const viewed = round === 1 ? await loadViewed(code, nick) : [];
  const options = round === 2 ? verdictOptions2 : verdictOptions;
  const choices = options
    .map((o, i) => `<button class="choice verdict-choice${i === verdictOptions.length ? " hold" : ""}${prev && prev.choice === i ? " selected" : ""}" id="vc${i}" onclick="pickVerdict(${i})"><span class="vc-name">${escapeHtml(o)}</span>${verdictNotes[i] ? `<small class="vc-note">${escapeHtml(verdictNotes[i])}</small>` : ""}</button>`) // 10-9: 선택지 옆 작은 설명
    .join("");

  app.innerHTML = `<div class="activity-shell pad36-judge${round === 2 ? " act2-input" : ""}">
  <span class="tag">${round === 1 ? "1차 수사 종료" : "ACTIVITY 2 · 재수사 결과"}</span>
  <h1>${round === 1 ? "확인할 수 있는 자료를 모두 확인했습니다." : "재수사 결과를 바탕으로 다시 판단해 보세요."}</h1>
  ${round === 1
    ? `<p class="sub">방금 확인한 ${viewed.length}개의 자료를 바탕으로 <b>나의 추리 결과를 고르고, 얼마나 확신하는지 표시하세요.</b></p><div class="review-row"><button class="btn green review-btn small" onclick="feedJudgmentReview(${ctx})">내가 본 영상 및 댓글 다시 보기</button><span class="review-hint">◀ 기억나지 않는다면 다시 확인하기!</span></div>` // 요청사항20 20-1: 낸 뒤의 화면과 같은 작은 버튼 + 오른쪽 글
    : `<div class="act2-was"><div class="answer"><span class="was-tag">1차 판단</span><b>${verdictLine(first)}</b></div><div class="answer"><span class="was-tag">재수사를 마친 지금, 내 생각은</span><b>${escapeHtml(reflect2Text(reflect))}</b></div></div><p class="sub">재수사에서 본 영상과 댓글을 떠올리며 <b>지금의 생각을 다시 골라 주세요.</b></p>`} <!-- 요청사항41 41-10: 두 상자 좌우(꼬리표 + 큰 글), 안내 한 줄 -->
  <div><label class="field-label">콩이에게 무슨 일이 있었다고 생각하나요?</label> ${PAD36_PICK}</div> <!-- 요청사항38 38-2: 질문과 「하나를 골라 누르세요」를 한 줄로 (카드가 세로로 늘어날 때) -->
  <div class="pad36-choices">${choices}</div>
  <label class="field-label">그 결과를 얼마나 확신하나요?</label>
  <div class="verdict-slider">
    ${PAD36_SLIDE}
    <input type="range" id="vPct" min="0" max="100" step="1" value="${prev ? prev.pct : 50}" oninput="onVerdictPct(this.value)">
    <div class="pct-row"><span>0 %</span><b id="vPctText" class="pct-big">${prev ? `${prev.pct} %` : "— %"}</b><span>100 %</span></div>
  </div>
  <button class="btn green full pad36-go" id="vSubmit" ${prev ? "" : "disabled"} onclick="submitFeedJudgment(${ctx},${round})">${round === 1 ? "수사 결과 제출하기" : edit ? "고친 재수사 결과 제출하기" : "재수사 결과 제출하기"}</button>
  ${edit ? `<button class="btn alt full mine-cancel" onclick="feedJudgment(${ctx},2)">취소 · 내 답으로 돌아가기</button>` : ""}
</div>`;
  applyHoldSlider(); // 37번: 보류로 낸 답을 고칠 때도 막대 0 % 고정
  // 요청사항7 7-15: 다시 보고 돌아오면 고르던 판단 · 확신을 그대로
  if (round === 1 && !done && verdictDraft1) {
    const d = verdictDraft1;
    verdictDraft1 = null;
    if (d.pick !== null) pickVerdict(d.pick);
    const r = document.getElementById("vPct");
    if (d.touched && r && !r.disabled) {
      r.value = d.pct;
      onVerdictPct(d.pct);
    }
  }
  if (code) subscribeStudent(code, nick);
}

// 2차 질문지: 재수사 뒤 생각의 변화 (3지선다, 정답 없음)
// 2차 판단까지 낸 뒤 다시 열면 "고치기": 지금 답이 선택된 채로 열리고, 고르면 2차 판단 고치기로 이어짐
async function feedReflect2(code, nick, first, second) {
  const ctx = ctxArgs(code, nick);
  if (first == null) first = await loadVerdict(code, nick, 1);
  if (second == null) second = await loadVerdict(code, nick, 2);
  const edit = Boolean(second);
  const cur = edit ? await loadReflect2(code, nick) : null;
  trackScreen(code, nick, "reflect2");
  const choices = reflect2Options
    .map((o, i) => `<button class="choice${cur !== null && String(i) === String(cur) ? " selected" : ""}" onclick="submitReflect2(${ctx},${i})">${escapeHtml(o)}</button>`)
    .join("");
  app.innerHTML = `<div class="activity-shell act2-input">
  <span class="tag">ACTIVITY 2 · 재수사 결과</span>
  <h1>재수사를 마친 지금, 내 생각은 어떻게 바뀌었나요?</h1> <!-- 요청사항27 27-28 (2026-11-30): 「어디에 있나요?」 → 「어떻게 바뀌었나요?」 -->
  <div class="answer"><b>1차 판단</b> ${verdictLine(first)}${second ? ` → <b>2차 판단</b> ${verdictLine(second)}` : ""}</div>
  <p class="sub">새로 본 영상과 댓글을 떠올려 보세요. <b>정답은 없습니다.</b> 지금 내 생각과 가장 가까운 것을 하나 고르세요.${edit ? " 고르면 2차 판단 고치기로 이어집니다." : ""}</p>
  ${PAD36_PICK}
  ${choices}
  ${edit ? `<button class="btn alt full mine-cancel" onclick="feedJudgment(${ctx},2)">취소 · 내 답으로 돌아가기</button>` : ""}
</div>`;
  if (code) subscribeStudent(code, nick);
}

// 질문지 제출 → 2차 판단 (이미 낸 2차 판단이 있으면 고치기 화면으로)
async function submitReflect2(code, nick, i) {
  await saveReflect2(code, nick, String(i));
  if (await loadVerdict(code, nick, 2)) return feedJudgment(code, nick, 2, { edit: true });
  if (await judgment2Open(code, nick)) return feedJudgment(code, nick, 2);
  return feedLobby("act2", code, nick); // (16개 미만 · 교사 미개방이면 여기로 오지 않음)
}

// ----- ④ 질문지 · 지아강에게 콩이 위치 전송 (CCTV 풀버전 뒤 멈.추.다 복사본의 "다" 버튼) -----
// - 의뢰인 샘플 "cctv 확인 이후 질문지.png" 를 현재 테마로 재구성: 개념 이름(주관식) + 콩이 위치(선택) → "전송"
// - 저장 phase "kongi_reflect4", answer = "개념이름|||장소번호" (demo 는 sessionStorage k_reflect4)

const REFLECT4_PHASE = "kongi_reflect4";
const REFLECT4_DEMO_KEY = "k_reflect4";

async function loadReflect4(code, nick) {
  if (!code || !nick || !sb) return sessionStorage.getItem(REFLECT4_DEMO_KEY);
  const row = await fetchAnswer(code, nick, 0, REFLECT4_PHASE);
  return row?.answer ?? null;
}

async function saveReflect4(code, nick, answer) {
  if (!code || !nick || !sb) return sessionStorage.setItem(REFLECT4_DEMO_KEY, answer);
  await saveAnswer(code, nick, 0, REFLECT4_PHASE, answer);
}

// "확증편향|||3" → { concept: "확증편향", place: 3, placeName: "동물병원" }
function parseSend4(answer) {
  const parts = String(answer || "").split("|||");
  const place = Number(parts[1]);
  return { concept: parts[0] || "", place, placeName: kongiPlaces[place] || "" };
}

// 틀린 횟수 기록 (교사 보조 화면용) phase "kongi_try4", answer = 횟수. demo 는 sessionStorage
const TRY4_PHASE = "kongi_try4";
let send4Tries = 0;
async function loadTries4(code, nick) {
  if (!code || !nick || !sb) return Number(sessionStorage.getItem("k_try4") || 0);
  const row = await fetchAnswer(code, nick, 0, TRY4_PHASE);
  return Number(row?.answer || 0);
}
async function saveTries4(code, nick, n) {
  if (!code || !nick || !sb) return sessionStorage.setItem("k_try4", String(n));
  await saveAnswer(code, nick, 0, TRY4_PHASE, String(n));
}

function normConcept(s) {
  return String(s || "").replace(/\s+/g, "").toLowerCase();
}
function conceptCorrect(s) {
  const v = normConcept(s);
  return SEND4_ANSWER.concepts.some((a) => normConcept(a) === v);
}

async function feedReflect4(code, nick) {
  const ctx = ctxArgs(code, nick);
  if ((await loadReflect4(code, nick)) !== null) return reflect4Done(code, nick);
  trackScreen(code, nick, "reflect4");
  send4Tries = await loadTries4(code, nick);
  const options = kongiPlaces.map((p, i) => `<option value="${i}">${escapeHtml(p)}</option>`).join("");
  app.innerHTML = `<div class="activity-shell">
  <span class="tag">멈.추.다 · 다시 판단하기</span>
  <h1>지아강에게 콩이의 위치를 알려 주세요.</h1>
  <p class="sub">CCTV 전체 영상까지 확인한 지금, 수사 결과를 정리해 지아강에게 보냅니다. <b>두 답이 모두 맞아야 전송됩니다.</b></p>
  <label class="field-label" for="s4Concept">내 생각과 맞는 정보만 받아들이려는 경향을 무엇이라고 할까요?</label>
  <input id="s4Concept" maxlength="20" placeholder="수업에서 배운 개념 이름" autocomplete="off" oninput="refreshSend4()">
  <p class="field-msg" id="s4ConceptMsg"></p>
  <label class="field-label" for="s4Place">CCTV 전체 영상을 보고, 콩이가 있는 장소를 고르세요.</label>
  <select id="s4Place" onchange="refreshSend4()"><option value="">장소 선택</option>${options}</select>
  <p class="field-msg" id="s4PlaceMsg"></p>
  <button class="btn green full" id="s4Send" disabled onclick="submitReflect4(${ctx})">지아강에게 위치 알려주기</button>
</div>`;
}

// 두 칸이 채워지면 버튼 켜기 (맞는지는 누를 때 검사). 고치는 동안 빨간 표시는 지움
function refreshSend4() {
  const concept = document.getElementById("s4Concept");
  const place = document.getElementById("s4Place");
  const btn = document.getElementById("s4Send");
  if (!concept || !place || !btn) return;
  btn.disabled = !(concept.value.trim() && place.value !== "");
  concept.classList.remove("wrong");
  place.classList.remove("wrong");
}

async function submitReflect4(code, nick) {
  const conceptEl = document.getElementById("s4Concept");
  const placeEl = document.getElementById("s4Place");
  const concept = conceptEl?.value.trim() || "";
  const place = placeEl?.value ?? "";
  if (!concept || place === "") {
    alert("개념 이름을 적고, 콩이가 있는 장소를 골라 주세요.");
    return;
  }
  const okConcept = conceptCorrect(concept);
  const okPlace = Number(place) === SEND4_ANSWER.place;
  if (!okConcept || !okPlace) {
    send4Tries += 1;
    saveTries4(code, nick, send4Tries);
    const hint = send4Tries >= SEND4_ANSWER.hintAfter;
    conceptEl.classList.toggle("wrong", !okConcept);
    placeEl.classList.toggle("wrong", !okPlace);
    document.getElementById("s4ConceptMsg").textContent = okConcept ? "" : `다시 생각해 보세요.${hint ? " " + SEND4_ANSWER.conceptHint : ""}`;
    document.getElementById("s4PlaceMsg").textContent = okPlace ? "" : `다시 생각해 보세요.${hint ? " " + SEND4_ANSWER.placeHint : ""}`;
    return;
  }
  await saveReflect4(code, nick, `${concept}|||${place}`);
  return reflect4Done(code, nick);
}

// 전송 완료: 보낸 메시지를 말풍선으로 보여 줌
async function reflect4Done(code, nick) {
  const ctx = ctxArgs(code, nick);
  trackScreen(code, nick, "reflect4done");
  const v = parseSend4(await loadReflect4(code, nick));
  app.innerHTML = `<div class="activity-shell">
  <span class="tag">멈.추.다 · 전송 완료</span>
  <h1>지아강에게 메시지를 보냈습니다.</h1>
  <div class="msg-bubble">
    <div class="msg-to">To. 지아강</div>
    <p>콩이는 <b>${escapeHtml(v.placeName || "-")}</b>에 있어요.</p>
    <p>처음에 우리의 수사를 방해한 함정은 <b>${escapeHtml(v.concept)}</b>이었어요.</p>
  </div>
  <p class="waiting">🔒 선생님의 다음 지시를 기다려 주세요.</p>
</div>`;
  if (code) subscribeStudent(code, nick);
}

// 요청사항7 7-15: 1차 수사 결과를 내기 전에 「내가 본 영상 다시 보기」(27번과 같은 화면). 고르던 것은 잠시 기억
let verdictDraft1 = null;
function feedJudgmentReview(code, nick) {
  verdictDraft1 = { pick: verdictPick, touched: verdictPctTouched, pct: Number(document.getElementById("vPct")?.value || 50) };
  feedReview(code, nick);
}

function pickVerdict(i) {
  verdictPick = i;
  document.querySelectorAll(".verdict-choice").forEach((el, j) => el.classList.toggle("selected", j === i));
  applyHoldSlider();
  refreshVerdictSubmit();
}

// 요청사항2 37번: 2차 판단에서 「보류」를 고르면 확신 막대가 0 %로 가고 흐려져 움직이지 않음 (막대를 건드리지 않아도 제출 가능)
// 다른 선택지를 다시 고르면 막대가 다시 움직이고, 확신을 새로 표시해야 제출 가능
function applyHoldSlider() {
  const range = document.getElementById("vPct");
  const text = document.getElementById("vPctText");
  if (!range) return;
  const hold = verdictPick !== null && Boolean(document.getElementById(`vc${verdictPick}`)?.classList.contains("hold"));
  if (hold) {
    range.value = 0;
    range.disabled = true;
    verdictPctTouched = true;
    if (text) text.textContent = "0 %";
  } else if (range.disabled) {
    range.disabled = false;
    range.value = 50;
    verdictPctTouched = false;
    if (text) text.textContent = "— %";
  }
  range.closest(".verdict-slider")?.classList.toggle("held", hold);
}

function onVerdictPct(v) {
  verdictPctTouched = true;
  const el = document.getElementById("vPctText");
  if (el) el.textContent = `${Number(v)} %`;
  refreshVerdictSubmit();
}

function refreshVerdictSubmit() {
  const btn = document.getElementById("vSubmit");
  if (btn) btn.disabled = !(verdictPick !== null && verdictPctTouched);
}

async function submitFeedJudgment(code, nick, round = 1) {
  const pct = Number(document.getElementById("vPct")?.value);
  if (verdictPick === null || !verdictPctTouched || !Number.isFinite(pct)) {
    alert("추리 결과를 고르고, 확신 정도를 슬라이더로 표시해 주세요.");
    return;
  }
  await saveVerdict(code, nick, round, `${verdictPick}|||${Math.round(pct)}`);
  return feedJudgment(code, nick, round);
}

// ----- 요청사항36 (2026-12-13) · 학생 패드 공통 표시 -----
// 36-8 눌러야 할 버튼에 움직이는 화살표: 화면에 보이고 눌러지는 .pad36-go(알고리즘 끄기는 반짝이는 .algo-go) 가운데 첫째 하나에만.
//  누르면 화면이 바뀌므로 화살표가 다음 버튼으로 옮겨 가거나 사라짐. 꺼진 버튼(고르기 전 「제출」 등) · 창에 가린 버튼은 건너뜀
// 36-10 퍼센트 막대: 손잡이 위에 지금 값(.pad36-val), 막대 어디를 눌러도 그 값으로 (아이패드는 막대를 눌러도 손잡이가 오지 않음)
const PAD36_PICK = `<p class="pad36-pick">하나를 골라 누르세요</p>`;
const PAD36_SLIDE = `<p class="pad36-slide">버튼을 좌우로 움직여 맞춰 보세요.</p><b class="pad36-val"></b>`;
const PAD36_THUMB = 40; // style.css .verdict-slider 손잡이 크기와 같게
if (new URLSearchParams(location.search).get("role") === "student") {
  const arrow = document.createElement("div");
  arrow.className = "pad36-arrow";
  arrow.innerHTML = "<i></i>";
  const set = (el, k, v) => { if (el.style[k] !== v) el.style[k] = v; };
  const tick = () => {
    requestAnimationFrame(tick);
    for (const s of document.querySelectorAll(".verdict-slider")) {
      const inp = s.querySelector("input[type=range]");
      const val = s.querySelector(".pad36-val");
      if (!inp || !val) continue;
      const p = (inp.value - inp.min) / (inp.max - inp.min || 1);
      set(val, "left", `${inp.offsetLeft + PAD36_THUMB / 2 + p * (inp.offsetWidth - PAD36_THUMB)}px`);
      set(val, "top", `${inp.offsetTop - val.offsetHeight}px`);
      const text = s.querySelector(".pct-big")?.textContent || `${inp.value} %`;
      if (val.textContent !== text) val.textContent = text;
    }
    let el = null;
    if (!document.body.classList.contains("pad36-sim")) {
      for (const b of document.querySelectorAll(".pad36-go, .algo-go")) {
        if (b.disabled) continue;
        const r = b.getBoundingClientRect();
        if (!r.width) continue;
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit && b.contains(hit)) { el = b; break; }
      }
    }
    if (!el) return arrow.remove();
    if (!arrow.isConnected) document.body.append(arrow);
    const r = el.getBoundingClientRect();
    const bb = document.body.getBoundingClientRect(), k = bb.width / document.body.offsetWidth || 1; // 메인 화면 태블릿 안에서는 body 가 줄어 있음 (demoPickAuto 와 같은 셈)
    // 버튼 왼쪽 → 위 → 아래 → 오른쪽 가운데 글 · 다른 버튼과 겹치지 않는 첫 자리 (모두 막히면 왼쪽, 왼쪽이 화면 밖이면 위)
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const box = app.getBoundingClientRect(); // 패드 틀(위아래 검은 띠 안쪽) 밖에는 놓지 않음
    const free = (px, py) => {
      if (px < box.left || px > box.right || py < box.top || py > box.bottom) return false;
      const e = document.elementFromPoint(px, py);
      return Boolean(e) && !e.closest("button, input, textarea, select, a, label") && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    };
    const spots = [["l", r.left - 30, cy, -1, 0], ["u", cx, r.top - 30, 0, -1], ["d", cx, r.bottom + 30, 0, 1], ["r", r.right + 30, cy, 1, 0]];
    const ok = (s) => [-20, 0, 20].every((d) => free(s[1] + s[3] * d, s[2] + s[4] * d));
    const [dir, x, y] = spots.find(ok) || (r.left > 70 ? spots[0] : spots[1]);
    if (arrow.dataset.dir !== dir) arrow.dataset.dir = dir;
    set(arrow, "left", `${(x - bb.left) / k}px`);
    set(arrow, "top", `${(y - bb.top) / k}px`);
  };
  requestAnimationFrame(tick);
  let drag = null;
  const slideTo = (inp, x) => {
    const r = inp.getBoundingClientRect();
    const t = PAD36_THUMB * (r.width / (inp.offsetWidth || 1)); // #app zoom 만큼
    const min = Number(inp.min) || 0, max = Number(inp.max) || 100, step = Number(inp.step) || 1;
    const p = Math.min(1, Math.max(0, (x - r.left - t / 2) / (r.width - t || 1)));
    const v = String(min + Math.round((p * (max - min)) / step) * step);
    if (inp.value === v) return;
    inp.value = v;
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  };
  document.addEventListener("pointerdown", (e) => {
    const inp = e.target.closest?.(".verdict-slider input[type=range]");
    if (!inp || inp.disabled || window.VIEW_ONLY) return;
    drag = inp;
    slideTo(inp, e.clientX);
  }, true);
  document.addEventListener("pointermove", (e) => drag && slideTo(drag, e.clientX), true);
  for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => (drag = null), true);
}

// 36-9 활동 1 첫 영상 화면 시범 (약 10초): 터치를 막고 화면이 저절로 움직이며 ① 영상 ② 댓글 ③ 추천 영상 ④ 「수사 결과 입력」 자리를 차례로 짚음 → 맨 위로 돌아와 영상을 처음부터 재생
// 시범 시간이 모두 같아서 「전원 시작」으로 함께 열린 학생들은 거의 같은 때 영상이 시작됨. 한 번 본 학생(이 기기)은 다시 들어와도 시범 없이 바로 재생
const padSimKey = (code, nick) => `pad36sim|${code}|${nick}`;
function padSimNeed(code, nick) {
  try { return !localStorage.getItem(padSimKey(code, nick)); } catch { return false; }
}
async function padSim(video, code, nick) {
  try { localStorage.setItem(padSimKey(code, nick), "1"); } catch {}
  const box = app.querySelector(".kongi-app");
  const head = box?.querySelector(".kv-head");
  if (!box || !head) return video.play().catch(() => {});
  // 막는 판과 설명 줄은 body 에 (#app 의 글씨 확대(zoom)와 상관없이 화면 자리로 놓으려고). 화면이 바뀌면(.kongi-app 이 사라짐) 그만둠
  document.body.insertAdjacentHTML("beforeend", `<div class="pad36-block"></div><p class="pad36-cap"></p>`);
  head.insertAdjacentHTML("beforeend", `<div class="limit-banner only-btn pad36-ghost" hidden><button class="btn green" disabled>수사 결과 입력 →</button></div>`);
  const block = document.body.querySelector(".pad36-block");
  const cap = document.body.querySelector(".pad36-cap");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const steps = [
    [".main-video", "① 먼저 영상을 끝까지 살펴보세요"],
    [".comments-side", "② 댓글도 읽어 보세요"],
    [".recommend-side", "③ 여기서 다른 영상도 살펴보세요"],
    [".pad36-ghost", "④ 영상 4개를 모두 보면 이처럼 「수사 결과 입력」 버튼이 나타납니다. 수사가 끝나면 누르고 결과를 입력하세요", 1000] // 요청사항39 39-3: 글이 길어 1초 더
  ];
  document.body.classList.add("pad36-sim");
  try {
    for (const [sel, text, more = 0] of steps) {
      if (!box.isConnected) return; // 그사이 화면이 바뀜 (교사가 쪽을 넘김 등)
      const el = box.querySelector(sel);
      if (!el) continue;
      el.hidden = false;
      box.querySelectorAll(".pad36-spot").forEach((x) => x.classList.remove("pad36-spot"));
      el.classList.add("pad36-spot");
      if (sel === ".pad36-ghost") app.scrollTo({ top: 0, behavior: "smooth" });
      else el.scrollIntoView({ behavior: "smooth", block: "center" });
      cap.textContent = "";
      await wait(600);
      // 설명 줄 = 짚은 곳과 겹치지 않게, 짚은 곳이 화면 아래쪽이면 위에 · 위쪽이면 아래에
      const r = el.getBoundingClientRect(), a = app.getBoundingClientRect();
      cap.textContent = text;
      cap.style.top = `${r.top + r.bottom > a.top + a.bottom ? a.top + 16 : a.bottom - 16 - cap.offsetHeight}px`;
      await wait(1800 + more);
    }
    if (!box.isConnected) return;
    box.querySelector(".pad36-ghost")?.remove();
    box.querySelectorAll(".pad36-spot").forEach((x) => x.classList.remove("pad36-spot"));
    scrollTopAll();
    video.currentTime = 0;
    video.play().catch(() => {});
  } finally {
    block.remove();
    cap.remove();
    document.body.classList.remove("pad36-sim");
  }
}

