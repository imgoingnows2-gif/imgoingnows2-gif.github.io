// =====================================================================
// teacher.js · 교사 화면
// - 방 생성 → 활동 1(선택 확인·전원 시작 → 1차 판단 집계) → 활동 2(2차 판단 열기 · 집계) → 활동 3(사례별 멈·추·다 단계 제어 + CASE 탭) → ④(전송 집계)
// - rooms.current_case: 0 = 활동 1, 4 = 활동 2, 1∼3 = 활동 3 사례 번호, 5 = ④
// - Rev.1 변경: 활동 1 "pick" 단계(학생 선택을 16개 격자로 확인, 전원 시작 버튼),
//   활동 2 "2차 판단 열기" 버튼(rooms.extra_open), 활동 3 CASE 탭 · FINAL EVIDENCE 삭제, ④ 전용 집계(정답 표시 없음)
// =====================================================================

// ----- 방 생성 -----

// 새 방 코드(4자리)를 만들어 저장. phase: "ready"(뷰어가 열 때) 또는 "pick"(① 자리에서 바로 시작). 실패하면 null
async function newRoom(phase = "ready") {
  let code;
  for (let i = 0; i < 10; i++) {
    code = String(Math.floor(1000 + Math.random() * 9000));
    if (!(await findRoom(code))) break;
  }
  const error = await createRoom(code, phase);
  if (error) {
    alert(error.message);
    return null;
  }
  localStorage.setItem("teacher_room", code);
  return code;
}

// 홈 화면 "교사 화면" 버튼 (뷰어 없이 쓸 때)
async function teacherStart() {
  if (needConfig()) return;
  const code = await newRoom("pick");
  if (code) teacher(code);
}

// ----- 라우팅: 방 상태에 따라 활동 화면 선택 -----

async function teacher(code) {
  const room = await fetchRoom(code);
  if (!room) {
    home();
    return;
  }
  deckAttach(code); // 슬라이드 뷰어 (deck.js)
  if (tvDeckOn() && typeof deckFollow === "function") deckFollow(room); // 요청사항16 16-1: 단계가 바뀌면 메인 화면도 그 단계의 쪽으로
  if (room.current_case === 0) return teacherActivity1(code, room);
  if (room.current_case === 4) return (tvDeckOn() ? deckEntry() === "app2a" : room.phase === "algo") ? teacherAlgo(code, room) : teacherActivity2(code, room);
  if (room.current_case === 5) return teacherActivity4(code, room);
  return teacherActivity3(code, room);
}

// responses 또는 rooms 가 바뀌면 교사 화면을 다시 그림
let teacherChannel = null;
function subscribeTeacher(code) {
  if (teacherChannel) sb.removeChannel(teacherChannel);
  teacherChannel = sb
    .channel("t-" + code + "-" + Math.random())
    .on("postgres_changes", { event: "*", schema: "public", table: "responses", filter: `room_code=eq.${code}` }, (payload) => {
      if (payload?.new?.phase === "deck" || payload?.new?.phase === TVBAR_PHASE || payload?.new?.phase === HINT40_PHASE) return; // 뷰어의 쪽 기록 · 23-7 바 내용(보조 화면용) · 40-3 설명 창 표시는 무시
      teacher(code);
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `code=eq.${code}` }, () => teacher(code))
    .subscribe();
}

// 2026-11-08 요청사항6 6-1 (답변 「메인화면에서만 한명 뽑기」, 60쪽 ② 재수사만): 결과 입력을 연 뒤 오른쪽 바 「한 명 뽑기」
// → 2차 판단을 낸 학생 중 한 명(모두 한 번씩 뽑힐 때까지 겹치지 않게) → TV 팝업. 차례는 아래 42-23
// 팝업: 번호 · 1차 판단 → 2차 판단 · 「재수사를 마친 지금, 내 생각은」 답 · [다시 뽑기] [닫기]. 「왜 이렇게 생각이 바뀌었나요?」는 교사가 말로(보조 대본)
const tvPickKey = (code) => `tv_pick:${code}`;
async function tvPickDo(code) {
  const resp = await fetchActive(code, 0);
  const firstOf = Object.fromEntries(resp.filter((x) => x.phase === "kongi_judgment").map((x) => [x.nickname, x.answer]));
  const seconds = resp.filter((x) => x.phase === "kongi_judgment2");
  // 요청사항42 42-23: 뽑는 차례 = 판단을 바꾸거나 보류한 학생(0) → 확신이 1차보다 낮아진 학생(1, 보류는 확신 비교에 넣지 않음) → 나머지(2)
  // (전 10-16: 확신이 낮아진 학생 중 39쪽에서 발표하지 않은 학생만)
  const pool = seconds.map((x) => {
    const v1 = parseVerdict(firstOf[x.nickname]);
    const v2 = parseVerdict(x.answer);
    return { nick: x.nickname, tier: v2 && (v2.hold || (v1 && v1.choice !== v2.choice)) ? 0 : v1 && v2 && v2.pct < v1.pct ? 1 : 2 };
  });
  if (!pool.length) return; // 15-10 (A-14): 알림 창 없앰 (그때는 버튼이 이미 꺼져 있음)
  let hist = [];
  try {
    hist = JSON.parse(sessionStorage.getItem(tvPickKey(code))) || [];
  } catch {}
  let left = pool.filter((x) => !hist.includes(x.nick));
  if (!left.length) {
    hist = []; // 모두 한 번씩 뽑았으면 처음부터
    left = pool;
  }
  const top = Math.min(...left.map((x) => x.tier));
  const from = left.filter((x) => x.tier === top);
  const nick = from[Math.floor(Math.random() * from.length)].nick;
  sessionStorage.setItem(tvPickKey(code), JSON.stringify([...hist, nick]));
  await tvPickShow(code, nick);
}
async function tvPickShow(code, nick) {
  const [j1, j2] = await Promise.all([fetchAnswer(code, nick, 0, "kongi_judgment"), fetchAnswer(code, nick, 0, "kongi_judgment2")]);
  const r2 = reflect2Auto(j1?.answer, j2?.answer); // 요청사항42 42-23: 질문지 대신 1차 · 2차 판단으로 정한 글
  document.getElementById("tvPick")?.remove();
  const box = document.createElement("div");
  box.id = "tvPick";
  box.className = "ui-modal pick";
  box.innerHTML = `<div class="ui-dialog tv-pick" role="dialog" aria-modal="true">
  <div class="tv-pick-no">${escapeHtml(nick)}<span class="tv-pick-say">그렇게 생각한 이유를 발표해 주세요.</span></div>
  <div class="tv-pick-flow"><div><span>1차 판단</span><b>${j1 ? verdictLine(j1.answer) : "—"}</b></div><div class="tv-pick-arrow">→</div><div><span>2차 판단</span><b>${j2 ? verdictLine(j2.answer) : "—"}</b></div></div>
  ${r2 ? `<div class="tv-pick-q"><span>재수사를 마친 지금, 내 생각은</span><b>${escapeHtml(r2)}</b></div>` : ""}
  <div class="ui-row"><button type="button" class="btn alt" data-v="again">다시 뽑기</button><button type="button" class="btn green" data-v="close">닫기</button></div>
</div>`;
  box.querySelector('[data-v="again"]').onclick = () => tvPickDo(code);
  box.querySelector('[data-v="close"]').onclick = () => box.remove();
  document.body.appendChild(box);
}

// ----- 단계 전환 -----

async function setPhase(code, phase) {
  await updateRoom(code, { phase, extra_open: false });
  teacher(code);
}

async function nextCase(code, n) {
  await updateRoom(code, { current_case: n, phase: "intro", extra_open: false });
  teacher(code);
}

async function startActivity2(code) {
  await updateRoom(code, { current_case: 4, phase: "algo", extra_open: false }); // 19번: 알고리즘 설정부터
  teacher(code);
}

// 19번 · 57쪽 ② 재수사 「재수사 시작하기」: 학생 기다림 안내가 사라지고 재수사 시작
async function startReinvestigation(code) {
  // 요청사항15 15-10 (안내 창 A-9): 「재수사를 시작할까요?」 창 없앰. ▶ 옆 설명 「재수사 시작하기」
  await updateRoom(code, { phase: "activity2" });
  teacher(code);
}

async function startActivity3(code) {
  await updateRoom(code, { current_case: 1, phase: "intro", extra_open: false });
  teacher(code);
}

// Rev.1 · 활동 1: 학생 선택 확인 뒤 전원 시작 (phase pick → activity1)
async function startWatching(code, noAsk = false) { // 요청사항41 41-19: noAsk = 수첩 안 어두운 버튼 (확정하지 않은 학생이 있어도 확인 창 없이)
  if (!noAsk && !(await uiConfirm("전원 시작할까요?\n학생 패드에서 고른 영상이 재생됩니다."))) return; // 2026-11-07 요청사항4 56번 (다시) · 요청사항20 20-16: 「되돌릴 수 없습니다」 뺌 (앞 쪽으로 돌아갈 수 있음)
  await updateRoom(code, { phase: "activity1" });
  if (tvDeckOn() && deckEntry() === "app1a") return deckGo(DECK_ORDER.indexOf("t39a")); // 7-1: 38쪽에서 누르면 · 27-1: 39쪽 그림 「02 영상 수사 시작」으로 (▶ → 40쪽 1차 수사)
  teacher(code);
}

// 활동 2 「영상 수사 종료하고 결과 입력하기」(36번, 예전 「재수사 결과 입력하기」): 모든 학생에게 재수사 결과 입력(질문지 → 2차 판단)을 엶 (rooms.extra_open)
async function openSecondVerdict(code, noAsk = false) {
  if (!noAsk && !(await uiConfirm("아직 영상을 다 보지 않은 학생도 재수사 결과 입력 화면으로 넘어갑니다."))) return; // 16-1: 모두 냈으면 창 없이 · 20-16: 「되돌릴 수 없습니다」 뺌
  await updateRoom(code, { extra_open: true });
  teacher(code);
}

// ----- 공통 조각 -----

// 상단 줄 (브랜드 · 태그 · 방 코드 · 학생 입장 QR). qrCell 이 클수록 QR 이 큼
function topline(brand, tag, code, qrCell = 3) {
  return `<div class="topline"><div><div class="brand">${brand}</div><div class="tag">${tag}</div></div><div class="join-box"><div><span class="sub">방 코드</span><div class="code">${code}</div></div>${joinQrBlock(code, qrCell)}</div></div>`;
}

// ----- 학생 입장 QR · 링크 -----

// 학생 입장 주소: 지금 열린 주소 + ?role=student&code=방코드 (code 가 없으면 ?role=student 만 → 학생이 방 코드를 직접 입력)
function studentJoinUrl(code) {
  const u = new URL(location.href);
  u.search = "";
  u.hash = "";
  u.searchParams.set("role", "student");
  if (code) u.searchParams.set("code", code);
  return u.href;
}

// 요청사항23 23-1 (2026-11-19): 학생용 짧은 주소 = 웹앱 주소 + /s (배포할 때 함께 올리는 _redirects 가 ?role=student 로 보냄). 파일로 열면 없음
function studentShortUrl() {
  if (!/^https?:$/.test(location.protocol)) return "";
  return location.host + location.pathname.replace(/[^/]*$/, "") + "s";
}
// 23-1: 주소 · 방 코드 · 「현재 N명 입장했습니다.」 (메인 화면 1쪽 01 카드, QR 창). id = 인원 줄 (joinCountWatch 가 채움)
// 요청사항29 29-3 (2026-12-03): 주소 = 누르면 새 창으로 그 주소(방 코드 포함), 옆 「복사」 = 주소 복사
function joinLinkHtml(code) {
  const url = studentJoinUrl(code);
  return `<a class="join-link" href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(studentShortUrl() || url)}</a><button type="button" class="btn alt compact join-copy" onclick="copyJoinLink('${escapeJs(code || "")}')">복사</button>`;
}
function joinInfoHtml(code, id) {
  return `<div class="join-info"><span>주소</span><b class="join-addr">${joinLinkHtml(code)}</b><span>방 코드</span><b class="code">${escapeHtml(code || "")}</b></div><p class="join-count" id="${id}"></p>`;
}
// 23-1: 인원 = 입장 기록 - 제외한 번호. 그 줄(id)이 화면에 있는 동안 학생이 들어오거나 제외되면 바로 다시 셈
const joinCountChs = {};
function joinCountStop(id) {
  if (joinCountChs[id]) sb.removeChannel(joinCountChs[id]);
  delete joinCountChs[id];
}
function joinCountWatch(code, id, prefix = "") {
  if (!configured || !code) return;
  const paint = async () => {
    const el = document.getElementById(id);
    if (!el) return joinCountStop(id);
    const [joined, drops] = await Promise.all([fetchResponses(code, 0, JOIN_PHASE), fetchResponses(code, 0, DROP_PHASE)]);
    const off = droppedSet(drops);
    const n = new Set(joined.map((x) => x.nickname).filter((nk) => !off.has(nk))).size;
    if (joinCountChs[id] === ch && document.getElementById(id) === el) el.textContent = `${prefix}현재 ${n}명 입장했습니다.`;
  };
  joinCountStop(id);
  const ch = sb
    .channel(`jc-${id}-${code}-${Math.random()}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "responses", filter: `room_code=eq.${code}` }, (p) => {
      if ([JOIN_PHASE, DROP_PHASE].includes(p?.new?.phase)) paint();
    })
    .subscribe();
  joinCountChs[id] = ch;
  paint();
}

// Rev.1 · 교사용 보조 화면 주소 (monitor.js)
function monitorUrl(code) {
  const u = new URL(location.href);
  u.search = "";
  u.hash = "";
  u.searchParams.set("role", "monitor");
  u.searchParams.set("code", code);
  return u.href;
}

// Rev.1 · 학생 입장 주소를 클립보드로 (뷰어 상단 "학생 링크" 버튼)
async function copyJoinLink(code) {
  const url = studentJoinUrl(code);
  try {
    await navigator.clipboard.writeText(url);
    flash("학생 입장 주소를 복사했습니다.");
  } catch {
    prompt("아래 주소를 복사하세요.", url);
  }
}

// 화면 위에 잠깐 뜨는 안내
function flash(text) {
  document.getElementById("flash")?.remove();
  const el = document.createElement("div");
  el.id = "flash";
  el.className = "flash";
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 1800);
}

// QR SVG (js/vendor/qrcode.js 가 없으면 빈 문자열)
function joinQrSvg(code, cell) {
  if (typeof qrcode !== "function") return "";
  const q = qrcode(0, "M");
  q.addData(studentJoinUrl(code));
  q.make();
  return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
}

function joinQrBlock(code, cell) {
  const svg = joinQrSvg(code, cell);
  if (!svg) return "";
  return `<div class="join-qr"><div class="join-qr-img" style="width:${cell * 40}px">${svg}</div><button class="btn alt compact" onclick="showJoinQr('${escapeJs(code)}')">QR 크게 보기</button></div>`;
}

// 화면 가득 QR + 방 코드 (스캔용). code 가 없으면 방 코드 없는 입장 QR (학생이 코드를 직접 입력)
function showJoinQr(code) {
  closeJoinQr();
  const box = document.createElement("div");
  box.id = "joinQr";
  box.className = "qr-modal";
  const codeLine = code
    ? `${joinInfoHtml(code, "qrCount")}<p class="sub">QR을 찍거나 주소와 방 코드를 넣고 내 번호를 고르세요</p>` // 23-1
    : `<div class="join-info"><span>주소</span><b class="join-addr">${joinLinkHtml("")}</b></div><p class="sub">아직 방이 없습니다. QR을 찍으면 방 코드 입력 화면이 열립니다.</p>`;
  box.innerHTML = `<div class="qr-dialog"><h1>학생 입장</h1><div class="qr-big">${joinQrSvg(code, 8)}</div>${codeLine}<div class="row" style="justify-content:center"><button class="btn" onclick="closeJoinQr()">닫기</button></div></div>`;
  document.body.append(box);
  if (code) joinCountWatch(code, "qrCount");
  box.addEventListener("click", (e) => { if (e.target === box) closeJoinQr(); });
}

function closeJoinQr() {
  document.getElementById("joinQr")?.remove();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeJoinQr();
});

// 학생 번호 순 정렬 ("3번" → 3)
function groupSort(a, b) {
  return parseInt(a.nickname) - parseInt(b.nickname);
}

// 선택지별 응답 수 막대
function bars(rows, opts = []) {
  return opts
    .map((o, i) => {
      const n = rows.filter((x) => x.answer === String(i)).length;
      const p = rows.length ? Math.round((n / rows.length) * 100) : 0;
      return `<div style="margin-top:12px"><div class="sub">${escapeHtml(o)} · ${n}명 (${p}%)</div><div class="bar"><div class="fill" style="width:${p}%"></div></div></div>`;
    })
    .join("");
}

// 도전 2 · 다: 그대로 둠 / 수정함 학생 수
function daChoiceSummary(rows, d) {
  return d.results.map((o, i) => `<div class="stat"><div class="big">${rows.filter((x) => x.answer === String(i)).length}</div><div class="sub">${o}</div></div>`).join("");
}

// "처음과 비교하면" 선택지별 학생 수
function changeSummary(rows) {
  return changeOptions.map((o, i) => `<div class="stat"><div class="big">${rows.filter((x) => x.answer === String(i)).length}</div><div class="sub">${o}</div></div>`).join("");
}

// 학생이 고른 자료 제목 (CASE 03 은 질문 1개, 나머지는 "제목 / 제목")
function resourceNames(c, answer) {
  if (c.id === 3) {
    const i = Number(answer);
    return c.resources[i] ? escapeHtml(c.resources[i].title) : "";
  }
  const ids = String(answer || "").split(",").map(Number).filter((i) => Number.isInteger(i) && c.resources[i]);
  return ids.map((i) => escapeHtml(c.resources[i].title)).join(" / ");
}

function renderResourceAnswers(rows, c) {
  if (!rows.length) return `<p class="sub">아직 응답이 없습니다.</p>`;
  return rows.sort(groupSort).map((x) => `<div class="answer"><b>${escapeHtml(x.nickname)}</b> · ${resourceNames(c, x.answer)}</div>`).join("");
}

function renderJudgments(judges, changes, c) {
  if (!judges.length) return `<p class="sub">아직 응답이 없습니다.</p>`;
  return judges
    .sort(groupSort)
    .map((j) => {
      const ch = changes.find((x) => x.nickname === j.nickname);
      const text = c?.daOptions ? c.daOptions[Number(j.answer)] || "" : c?.daChoice ? c.daChoice.results[Number(j.answer)] || "" : j.answer;
      return `<div class="answer"><b>${escapeHtml(j.nickname)}</b> · ${escapeHtml(text)}${ch ? `<div class="sub">↳ ${escapeHtml(changeOptions[Number(ch.answer)] || "")}</div>` : ""}</div>`;
    })
    .join("");
}

// 접을 수 있는 학생별 목록 (기본 접힘 · 제목에 인원 수). 펼치면 안쪽에서 스크롤
// 교사 화면은 응답이 올 때마다 다시 그려지므로, 펼친 상태를 제목별로 기억해 두었다가 다시 적용
// (<details> 는 flex 높이 제한이 안 먹어 안쪽 스크롤이 안 되므로 div + 버튼으로 구현)
const foldOpen = new Set();
function foldList(title, count, html) {
  const open = foldOpen.has(title);
  return `<div class="fold${open ? " open" : ""}" data-fold="${escapeHtml(title)}"><button type="button" class="fold-head" onclick="toggleFold(this)"><span>${title}</span><em>${count}명</em><i class="fold-hint">${open ? "접기" : "펼치기"}</i></button><div class="scroll-list">${html}</div></div>`;
}
function toggleFold(btn) {
  const box = btn.closest(".fold");
  const open = !box.classList.contains("open");
  box.classList.toggle("open", open);
  btn.querySelector(".fold-hint").textContent = open ? "접기" : "펼치기";
  if (open) foldOpen.add(box.dataset.fold);
  else foldOpen.delete(box.dataset.fold);
}

// ----- 2026-11-06 (요청사항_메인 15·16번) 교사 메인 화면 = 가운데 슬라이드 + 오른쪽 바 -----
// 모든 활동이 같은 틀: 가운데(슬라이드 그림 · 학생 화면 사진 · 토론 내용) / 오른쪽 바(제목 · 큰 상태 한 줄 · 숫자 칸 · 학생별 목록 · 교사 버튼)
// 학생별 목록은 15번 답변 「안 2」대로 학생별 답까지 (TV 에 보임). 긴 답은 줄여서(TV_SHORT) 두 줄 칸에 들어가게
const TV_CENTER = {
  pick: "./media/slides/slide-25d.webp?v=3", // 2026-11-19: Data/이미지_73 「첫 번째로 살펴볼 영상을 선택하세요.」 (21-18 의 이미지_68 은 37쪽으로) · 2026-11-10 요청사항7 7-1: 첫 영상 고르는 동안 = 36쪽 그림 Data/이미지_15 「첫 번째로 살펴볼 영상을 선택하세요」
  app1: "./media/slides/slide-app1.webp", // Data/이미지_16 「02 영상 수사 시작」 (16번) — 「전원 시작」 뒤에만
  app2: "./media/slides/slide-41.webp?v=2", // 55쪽 「콩이 사건 다시 조사하기」 그림을 한 번 더 (시안 정할 것 1) · 14-20 뒤로는 재수사 시작 전 · 결과 입력 때만
  app2watch: "./media/slides/tv-act2-lobby.webp?v=13", // 요청사항41 끝 점검: 딱지 글 keep-all(「1차 수사 때 / 시청했던 영상」)로 다시 찍음 // 요청사항41 41-14 · 41-4: 928 폭 틀로 찍어 글을 키우고 첫 줄 영상 카드(「1차 수사 때 시청했던 영상」 딱지)까지 내린 자리 // 요청사항40: 학생 화면 글 크기(40-20)로 다시 찍음 // 요청사항38: 현행 학생 화면(콩이 비디오 = 원본 모양)으로 다시 찍음 // 요청사항37 마무리: SciFi 학생 화면 모양으로 다시 찍음 // 요청사항36 (2026-12-13): 새 버튼 · 선택지 모양으로 다시 찍음 // 27-23: 1280×720 학생 화면에서 양옆 · 위 빈 띠를 뺀 1111×678 로 다시 찍음 // 23-10: 1180×664 로 다시 찍음 // 요청사항20 20-9: 아래 검은 띠 30px 잘라 냄 (태블릿 테두리) // 요청사항17 17-12: a-4 새 제목으로 다시 찍음 // 요청사항15 15-20: c-1 새 제목 · 작은 그림으로 다시 찍음 // 요청사항14 14-20: 재수사 중 = 학생 패드 KONGI VIDEO 영상 목록 (재수사 · 본 영상 0 / 16, 1180 폭에서 찍음)
  app2input: "./media/slides/tv-act2-input.webp?v=9", // 요청사항42 42-23: 한 단계 입력 화면(위 「1차 판단」 한 줄 · 질문 하나)으로 다시 찍음, 질문 · 선택지 화면이라 1280×720 틀 그대로(1152 틀부터 위 이름표가 잘림) // 요청사항41 41-10: 66쪽 = 재수사 결과로 다시 판단하는 화면(1차 판단 · 지금 내 생각 두 상자 나란히)으로 다시 찍음 // 요청사항40: 학생 화면 글 크기(40-20)로 다시 찍음 // 요청사항38: 현행 학생 화면 · 카드가 화면을 채움(38-2)으로 다시 찍음 // 요청사항37 마무리: SciFi 학생 화면 모양으로 다시 찍음 // 요청사항36 (2026-12-13): 새 선택지 모양으로 다시 찍음 // 요청사항33 33-15: 카드를 패드 화면 위아래 가운데로 (위 빈 곳 101px) // 27-23 · 27-28: 새 제목 「…어떻게 바뀌었나요?」로 1111×678 다시 찍음 // 요청사항20 20-8: 69쪽 재수사 결과 입력 = 학생 패드 「재수사를 마친 지금, 내 생각은 어디에 있나요?」 캡처 (1차 판단을 낸 학생)
  algo: "./media/slides/algo-still.webp" // 요청사항20 20-9: 학생 화면 캡처가 아닌 방송 장면이라 태블릿 테두리 없음 · 59쪽 ② 알고리즘 설정 스틸컷 = Data/이미지_27 (1920×1200 비율 그대로 · 요청사항2_메인 35번)
};
// 학생 화면 사진(media/caseN/screen-단계.webp) 아래쪽 빈 곳을 잘라 보이던 TV_SHOT_H 는 요청사항23 23-10 으로 없앰 (16:9 틀 · tvPad)
// 요청사항26 26-4 (2026-11-22): 학생이 패드를 쓰는 쪽(deck.js isPadEntry)의 가운데 = 그 쪽의 학생 화면 (보기용 캡처 1280×720, 답 · 번호 없음)
// 이미 학생 화면 사진이 있는 쪽(도전 멈 · 추 · 다, 재수사, 재수사 결과)은 그 사진. 66쪽 알고리즘 설정은 학생이 따라 하는 끄는 순서 그림(방송 장면)이라 그대로. 「2」 = 가장 먼저 낸 학생이 가 있는 단계 (그 쪽에서 한 명이라도 낸 뒤)
const PAD_SHOT_VER = 10; // 요청사항42: app1-input = 하늘색 「내가 본 영상 다시 보기」(42-13) · app4 = 보류 학생 「보류 · 확신 -」(42-23)로 다시 찍음 (나머지 6장은 같아 그대로) // 요청사항41 41-14: 본문이 작은 화면을 작은 틀(app1 768 · app1a 928 · c1-start2 880 · c3-start2 928 · c3-real 896)로 다시 찍어 메인 화면에서 글이 26px 넘게 · 41-11 c3-real = 두 웹툰 나란히 화면 // 요청사항40: 학생 화면 글 크기(40-20) · 막대 글(40-23)로 8장 다시 찍음 (app1 = 38-12 꾸민 그림 그대로 다시 꾸밈) // 요청사항39 39-9: app4 = 멈.추.다 세 칸 여백 · 큰 글자 옆 제목으로 다시 찍음 // 요청사항38 끝 점검: app4 = 「지아강에게 콩이 위치 전송하기」(38-5 노랑)가 틀 아래로 잘려 다시 찍음 // 요청사항38: 현행 학생 화면 · 가운데 배치 · 선택지 크기 하나(38-1 · 38-2)로 7장 다시 찍음 (app1 = 38-12 꾸민 그림) // 요청사항37 마무리: SciFi 학생 화면 모양(css/sx/app.css)으로 8장 다시 찍음 // 요청사항36 (2026-12-13): 새 화살표 · 선택지 · 버튼 모양으로 8장 다시 찍음 (app1 = 첫 영상 화면) // 27-23: 모두 1111×678 (1280×720 학생 화면의 내용 칸) 로 다시 찍음 · 27-24 app1-input 새로
const PAD_SHOT = Object.fromEntries(["app1a", "app1", "app1-input", "c1-start2", "c3-start2", "c3-real", "c3-wrap", "app4"].map((k) => [k, `./media/pad/${k}.webp?v=${PAD_SHOT_VER}`]));
// 학생 화면 사진 버전 (사진을 다시 찍으면 올림)
const TV_SHOT_VER = { 1: 11, 2: 12, 3: 15 }; // 요청사항43: 학생 단계 꼬리표 26px(43-3)로 도전 1 · 2 멈 · 추 · 다, 도전 3 다(43-5 알림 상자가 다 창 뒤에 놓임) 7장 다시 찍음 (같은 틀, 나머지는 같아 그대로) // 요청사항41 41-14: 도전 1 시작(992 틀) · 41-12 도전 3 추(896 틀) 다시 찍음. 질문 · 선택지 화면은 1280×720 틀 그대로 // 요청사항40 끝 점검: 도전 2 다(맨 위 「활동 3 · … · 도전 2」 줄) · 도전 3 멈(창 위 테두리)이 자른 칸 밖이라 1280×720 틀의 위 끝부터 1180×720 칸으로 잘라 다시 넣음 // 요청사항40: 학생 화면 글 크기(40-20) · 도전 2 다 배치(40-22) · 도전 3 막대 글(40-23) · 추 창 줄 바꿈(40-24)으로 11장 다시 찍음 // 요청사항39 39-9: 도전 2 추(기사 상자 높이) · 다(세 칸 배치) 2장 다시 찍음 // 요청사항38: 현행 학생 화면 · 가운데 배치 · 선택지 크기 하나로 11장 다시 찍음 // 요청사항37 마무리: SciFi 학생 화면 모양으로 11장 다시 찍음 // 요청사항36 (2026-12-13): 새 선택지 · 버튼 모양 · 36-29 도전 2 멈 선택지 글로 11장 다시 찍음 // 27-23: 도전 1~3 모두 1111×678 로 다시 찍음 (5 · 5 · 8) // 23-10: 도전 1 시작 · 도전 2 다 를 1180×664 로 다시 찍음 (4) // 도전 3 = 7 (요청사항12 · 웹툰 없이, 대화와 처음 고른 쪽 줄은 흐리게 · 고른 버튼 표시 없이 찍음)
const TV_SHORT = {
  stop: { 1: ["맞지 말아야겠다", "좋은 점도 있지 않나"], 2: ["나쁠 건 없다", "꼭 좋지는 않다"] }, // 도전 3 = data.js ai.sideShort (요청사항11)
  da1: ["맞아선 안 된다", "맞아야 한다", "더 알아보고 싶다"], // 도전 1 다 선택지 (요청사항5)
  res: { 2: ["설탕", "충치", "단맛 습관", "물 대신"] },
  change: ["생각이 달라짐", "같지만 다른 정보도 확인", "아직 판단 어려움"],
  place: ["산책로", "벤치", "골목", "동물병원"]
};

function tvDeckOn() {
  return typeof deckCode !== "undefined" && Boolean(deckCode) && Boolean(document.getElementById("deck"));
}

// o: { code, tag(뷰어 없이 쓸 때 위 줄), center, top(바 맨 위: 도전 탭), head, status, statusCls("" 노랑 | "done" 초록), stats: [[큰 글자, 설명]], listTitle, rows: [[번호, 글자, 아직이면 true]], action }
// 요청사항23 23-7 · 23-8 (2026-11-19): 메인 화면 바 = 맨 위 줄 · 「제출 N / 전체」 큰 숫자와 진행 막대 · 버튼만.
// 숫자 칸(stats) · 안내 글(note) · 학생별 줄(rows)은 보조 화면 「학생 진행」 탭으로 (tvBarReport → responses 「교사」 · phase tvbar)
// 진행 = 학생별 줄에서 다 한 학생(아직 아님) 수. o.progLabel = 그 이름 (없으면 「제출」), o.progCount = false 면 막대 없이 「입장 N명」
const TVBAR_PHASE = "tvbar";
let tvBarSent = "";
function tvBarReport(o) {
  if (!configured || !o.code || !tvDeckOn() || window.VIEW_ONLY) return;
  const rank = (r) => (r[4] ? 0 : r[2] ? 1 : 2); // 내지 않은 학생이 위 (빨간 줄이 맨 위)
  const rows = o.rows.map((r, i) => [r, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([r]) => r);
  const s = JSON.stringify({ entry: String(deckEntry()), head: o.head, status: o.status, stats: o.stats, note: o.note || "", noteCls: o.noteCls || "", listTitle: o.listTitle, rows, words: o.words || null }); // 24-6: words = 보조 화면 「학생 현황」 상태 딱지 [끝남, 시작 안 함]
  if (s === tvBarSent) return;
  tvBarSent = s;
  saveAnswer(o.code, DECK_POS_NICK, 0, TVBAR_PHASE, s);
}
// 요청사항25 25-8 (2026-11-22): 뷰어(메인 화면) 웹앱 쪽 = PPT 쪽 슬라이드와 같은 자리 · 크기(16:9, 화면 가득). 요청사항24 24-4 의 오른쪽 칸 · 아래 띠는 없앰
// 화면 위에 작게 겹침: 오른쪽 아래 구석 제출 고리는 요청사항39 39-12로 없앰 (수첩 「입장, 제출, 아직」과 같은 수), 아래 가운데 = 자막(노란 상태 글 · 안내 글) + 버튼
// 도전 스티커 · 단계 이름 = 맨 위 바(deck.js .deck-head). 단계 줄은 뺌. ▶ 옆 설명 = deck.js deckSidesSync (PPT 쪽과 같은 자리)
let tvHeadNow = "";
function tvLayout(o) {
  tvBarReport(o);
  if (tvDeckOn()) {
    tvHeadNow = `${o.top || ""}<span class="deck-head-t">${o.head}</span>`;
    const plain = String(o.status || "").replace(/<[^>]+>/g, "");
    const countOnly = /\d+\s*\/\s*\d+\s*$/.test(plain); // 「다시 판단 18 / 24」처럼 제출 수만 말하는 상태 글 = 고리와 같은 내용이라 뺌
    const say = `${countOnly ? "" : `<b class="tv-sub-st${o.statusCls ? " " + o.statusCls : ""}">${o.status}</b>`}${o.statusSub ? `<span class="tv-sub-tx">${o.statusSub}</span>` : ""}`;
    const act = String(o.action || "");
    const btns = act.includes("tv-strip") ? "" : act; // 단계 줄(case3Strip)은 뺌
    setTimeout(() => {
      const h = document.querySelector(".deck-bar .deck-head");
      if (h) h.innerHTML = tvHeadNow;
    }, 0);
    const todo = typeof deckTodoHtml === "function" && isAppEntry(deckEntry()) ? deckTodoHtml(deckEntry(), "in-stage") : "";
    // 26-4: 학생이 패드를 쓰는 쪽 = 왼쪽 학생 화면(태블릿 테두리) + 남는 오른쪽에 안내말 · 학생 수 세 줄 · 버튼 (25-8 의 자막 · 고리는 여기로 합침)
    if (typeof isPadEntry === "function" && isPadEntry(deckEntry())) {
      const total = o.rows.length;
      const done = o.rows.filter((r) => !r[2]).length;
      const nm = o.numNames || ["입장", "제출", "아직"]; // 요청사항41 41-17: 65쪽만 「3개 이상 본 학생」 · 「아직 3개를 못 본 학생」
      const nums = o.progCount === false ? [[nm[0], total]] : [[nm[0], total], [nm[1], done], [nm[2], total - done]];
      // 요청사항27 27-22 (2026-11-30): 연한 하늘색 바탕 + 오른쪽 = 고리 달린 수첩 틀 「수사 안내」 (돋보기 · 안내말 · 학생 수 · ▶ 를 누르면 일어날 일). 시안 Data/반영 완료/시안_27-22_패드 쓰는 쪽 바탕과 탐정 노트.html
      const fl = typeof tvFlow !== "undefined" && tvFlow?.entry === deckEntry() ? tvFlow : null; // 넘김 표시(deck-tip)는 이 쪽에서 수첩 아래로
      const go = Boolean(fl?.tip && !fl.dull && !fl.nextOff); // 요청사항36 36-4: 넘겨도 될 때만 넘김 표시
      const allIn = go && total > 0 && o.progCount !== false && !o.keepSay; // 36-4: 모두 내면 안내말 자리에 「모두 제출하였습니다!」
      const big = allIn ? "모두 제출하였습니다!" : o.say ? o.say : countOnly || !plain ? "패드를 보세요" : String(o.status).replace(/\s*·\s*\d+명 남음$/, ""); // 「N명 남음」은 아래 「아직」 줄과 같음 · 36-20: o.say = 학생이 할 행동 한 줄
      // 요청사항38 38-13: 형광 = 쪽마다 정한 낱말만 (NB38_MARK, "" = 형광 없음). 표에 없는 쪽 · 그 낱말이 없는 글 · 「모두 제출하였습니다!」 = 지금대로 한 줄 전체
      const mk = allIn ? undefined : NB38_MARK[deckEntry()];
      // 요청사항41 41-19: 「입장, 제출, 아직」이 있는 쪽 = 수첩 안 맨 아래 버튼 (모두 내기 전 · 입장 0명 = 어두운 버튼, 확인 창 없이 tvForceNext / 모두 내면 노란 채움 = ▶ 와 같음). 넘김 표시(nav36-nb) · nb-warn 자리를 대신함. 41-17: 65쪽 = o.nbBtn [글, onclick] · o.nbNote
      const all41 = go && total > 0;
      const nb41 = o.progCount === false || o.nbOff || !fl ? "" : `${o.nbNote ? `<p class="nb41-note">${o.nbNote}</p>` : ""}<button type="button" class="nb41-go ds-btn ${all41 ? "is-fill tone-accent" : "tone-quiet"}" onclick="${o.nbBtn ? o.nbBtn[1] : all41 ? "deckNav(1)" : "tvForceNext()"}">${o.nbBtn ? o.nbBtn[0] : all41 ? "다음으로 넘어가기" : "아직 안 낸 학생이 있어도 다음으로 넘어가기"}</button>`;
      const sayIn = mk === "" ? big : mk && big.includes(mk) ? big.replace(mk, `<u>${mk}</u>`) : `<u>${big}</u>`; // <u> 는 span 안 글줄 = 줄마다 형광 (전: <u> 가 수첩 칸의 한 덩이라 여러 줄이면 맨 아래 줄에만 칠해짐)
      return `<div class="tv-split tv4 tv5">
  <div class="tv-stage"><div class="tv5-pad">${o.padLive ? TV_LIVE_HTML : o.pad ? tvShot(o.pad, o.padCap || "학생 화면") : o.center}</div><div class="tv5-side nb27"><div class="nb-cover">수사 안내</div><div class="nb-rings" aria-hidden="true">${"<s></s>".repeat(9)}</div>${o.now || ""}<p class="tv5-say${allIn ? " done" : o.statusCls && !countOnly ? " " + o.statusCls : ""}${tvSayCls(big)}">${TV_LOUPE}<span>${sayIn}</span></p>${o.statusSub ? `<p class="tv5-tx">${o.statusSub}</p>` : ""}<ul class="tv5-n${o.numNames ? " long" : ""}">${nums.map(([k, v], i) => `<li${i === 2 && v > 0 ? ' class="left"' : ""}><span>${k}</span><b>${v}명</b></li>`).join("")}</ul>${nb41 || o.steps?.includes("nb43-arrow") /* 43-3: 화살표가 버튼을 가리킴 */ ? "" : go ? `<button type="button" class="nav36-go nav36-nb" onclick="deckNav(1)">${escapeHtml(fl.tip)}<i class="nav36-arrow" aria-hidden="true"></i></button>` : fl?.sub ? `<div class="nb-warn">${escapeHtml(fl.sub)}</div>` : ""}${btns ? `<div class="tv-act tv5-act">${btns}</div>` : ""}${nb41}${o.steps ? `<div class="nb-steps">${o.steps}</div>` : ""}</div>${todo}</div>
</div>`;
    }
    return `<div class="tv-split tv4">
  <div class="tv-stage">${o.center}${todo}${say || btns ? `<div class="tv-sub">${say ? `<div class="tv-sub-say">${say}</div>` : ""}${btns ? `<div class="tv-act tv-sub-act">${btns}</div>` : ""}</div>` : ""}</div>
</div>`;
  }

  const stats = o.stats.map(([big, sub, cls]) => `<div class="stat${cls ? " " + cls : ""}"><div class="big">${big}</div><div class="sub">${sub}</div></div>`).join(""); // 요청사항21 21-12: 셋째 값 = 칸 이름 (예: keep)
  const rows = o.rows.length
    ? o.rows.map(([nick, text, wait, cut, alert]) => `<div class="tv-row${wait ? " wait" : ""}${alert ? " alert" : ""}"><b>${escapeHtml(nick)}</b><span${cut ? ' class="cut"' : ""} title="${escapeHtml(text)}">${escapeHtml(text)}</span></div>`).join("")
    : `<p class="sub">아직 입장한 학생이 없습니다.</p>`;
  return `${topline("TEACHER CONTROL", o.tag, o.code)}
<div class="tv-split">
  <div class="tv-stage">${o.center}</div>
  <aside class="tv-bar">
    ${o.top || ""}
    <div class="tv-bar-head">${o.head}</div>
    <div class="tv-status${o.statusCls ? " " + o.statusCls : ""}">${o.status}</div>
    ${o.statusSub ? `<div class="tv-status-sub">${o.statusSub}</div>` : ""}
    <div class="tv-stats n${o.stats.length}">${stats}</div>
    ${o.note ? `<div class="tv-note${o.noteCls ? " " + o.noteCls : ""}">${o.note}</div>` : ""}
    <div class="tv-list"><div class="tv-list-head">${o.listTitle}</div><div class="tv-list-grid${o.rows.length > 24 ? " many" : ""}">${rows}</div></div>
    <div class="tv-act">${o.action}</div>
  </aside>
</div>`; // 뷰어가 없을 때(예전 교사 화면)만 숫자 칸 · 목록
}

const tvSlide = (src) => `<div class="tv-slide"><img src="${src}" alt=""></div>`;
// 27-22: 수첩 제목 옆 돋보기 (글자 그림이 아닌 작은 그림)
const TV_LOUPE = `<svg class="nb-loupe" viewBox="0 0 40 40" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="#dff1ff" stroke="#3a2c1c" stroke-width="3.5"/><path d="M24 24 L36 36" stroke="#3a2c1c" stroke-width="5" stroke-linecap="round"/><path d="M10.5 14.5a6 6 0 0 1 5-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
// 2026-11-10 요청사항7 7-2 · 7-13: 그림 + 네온 테두리 (deck.js SLIDE_NEON, 16 · 32 · 59쪽과 같은 깜빡임)
// 요청사항17 17-13 (2026-11-15): 40쪽 첫 1차 수사 결과 뒤 = 03 칸 테두리 그림. 교사가 멘트 뒤 그림을 누르면 03 칸 확대 (이 쪽에 있는 동안 그대로)
// 확대 그림 = Data/이미지_49 「03 활동지 작성 안내」 (요청사항18 18-22 와 같은 그림)
let tvC03Z = null; // 확대한 방 코드 (쪽을 떠나면 deck.js deckGo 가 지움)
let tvC03T = 0, tvMonoEnd = 0; // 요청사항41 41-16: 저절로 확대할 때까지의 타이머 · 첫 제출 독백이 끝나는 때(Date.now 기준)
function tvC03Center(code) {
  const src = "./media/slides/slide-16c.webp?v=3"; // 25-2
  if (tvC03Z !== code) return `<div class="tv-c03" onclick="tvC03Z='${code}';teacher('${code}')">${tvNeon(src, "c03")}<p class="tv-c03-hint">멘트 뒤 그림을 누르면 03 칸이 크게 보입니다</p></div>`;
  return tvSlide("./media/slides/tv-c03-zoom.webp?v=2"); // 요청사항42 42-14: 1 · 2 · 3 줄머리 노란 작대기 지움 (옛 그림 Data/반영 완료/Project_Rev.27에서 뺀 파일/media/slides (42 전))
}
// 요청사항42 42-14: 굵은 글 + 빨간 색연필 동그라미 (손으로 그린 듯 조금 삐뚠 타원, 끝이 시작을 살짝 지나 겹침, 선 가장자리를 잡음으로 흔들어 색연필 결 · css/sx/app.css .nb42-circ)
// 쪽에 들어와 처음 그릴 때부터 0.6초 동안 한 번 그려짐. 이 쪽에 있는 동안 수첩을 다시 그려도(학생이 낼 때마다) 처음 때부터 이어서 그리고, 다 그린 뒤에는 그대로 (--d = 남은 기다림, 음수 = 이미 지난 시간)
let nb42T = 0;
function nb42Circ(text) {
  if (!nb42T) nb42T = performance.now(); // 쪽을 옮기면 deck.js deckGo 가 0 으로
  return `<b class="nb42-circ" style="--d:${(0.3 - (performance.now() - nb42T) / 1000).toFixed(3)}s">${text}<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><filter id="nb42Pencil"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter><path filter="url(#nb42Pencil)" pathLength="1" d="M18 13C60 2 150 0 186 13C204 21 201 44 170 53C120 63 50 62 17 50C-2 42 2 21 30 11C50 5 76 4 94 5"/></svg></b>`;
}
const tvNeon = (src, key) => `<div class="tv-slide neon-tv"><img src="${src}" alt="">${typeof neonMarkup === "function" ? neonMarkup(key) : ""}</div>`;

// 학생 화면 사진 + 이름표 (활동 3)
// 요청사항20 20-12: 도전 소개 그림 + 위쪽 한 줄 (노란 딱지 「검색」 · 「SNS」 · 「AI」 + 흰 굵은 문장)
function tvIntroSlide(src, line, alt, no) {
  const p = line ? `<p class="tv-img-line">${no ? `<span class="tv-ch-no sxc tone-accent">도전 ${no}</span>` : ""}<b class="tv-line-tag">${escapeHtml(line[0])}</b>${escapeHtml(line[1])}</p>` : ""; // 요청사항40 40-18: 노란 낱말 앞 「도전 N」 상자 (68쪽 도전 상자 위 초록 라벨과 같은 모양)
  // 요청사항29 29-9 (2026-12-03): 도전 1 · 2 · 3 소개 그림 = 같은 크기의 16:9 틀 (그림은 잘리지 않게 틀 안에, 남는 곳은 같은 그림을 흐리게)
  if (line) return `<div class="tv-slide lined"><div class="tv-intro-frame" style="--bg:url('${new URL(src, location.href).href}')"><img src="${src}" alt="${escapeHtml(alt)}"></div>${p}</div>`;
  return `<div class="tv-slide"><img src="${src}" alt="${escapeHtml(alt)}">${p}</div>`; // 요청사항21 21-6: 한 줄은 그림 바깥 위 (style.css .tv-slide.lined)
}
// 요청사항23 23-10 (2026-11-19): 태블릿 테두리 안 화면(.tv-scr) = 모든 쪽에서 같은 크기의 16:9. 캡처본은 가로를 꽉 채워 위에 붙이고, 남는 아래는 학생 화면 바탕색
// (예전 TV_SHOT_H 로 아래 빈 곳을 잘라 내던 것은 없앰. 16:9 보다 높은 캡처본은 1180×664 로 다시 찍음)
// 요청사항29 29-8 · 29-10 (2026-12-03): 수첩 안내말 = 한 줄 (한글 7~9자는 글씨를 조금 줄임, 10자 넘는 문장은 예전처럼 두 줄)
// 요청사항38 38-13 (2026-12-15): 수첩 안내말 형광 자리 (쪽 키 → 형광 낱말, "" = 형광 없음). 표에 없는 쪽은 한 줄 전체
const NB38_MARK = {
  app1: "수사를 시작하세요", app2a: "시청 기록을 끄세요", "app2:watch": "보지 않은 영상", "app2:input": "", app4: "",
  "app3:1:start": "기사를 열어", "app3:1:stop": "", "app3:1:chu": "다른 정보", "app3:1:da": "다시 판단하세요", "app3:2:stop": "", "app3:2:chu": "", "app3:2:da": "", // 40-21: 80 · 81쪽 형광 없음
  "app3:3:start": "", "app3:3:stop": "", "app3:3:real": "실제 상황", "app3:3:chu": "반대 가능성", "app3:3:da": ""
};
const tvSayCls = (t) => { const n = (String(t).match(/[가-힣]/g) || []).length; return n > 9 ? " wrap" : n > 6 ? " long" : ""; };
// 요청사항29 29-6 (2026-12-03): 38쪽 태블릿 안 = 내려 보고 눌러 볼 수 있는 연습 학생 화면 (iframe ?role=student&demo=pick · 저장 없음)
// 교사 화면은 학생이 낼 때마다 다시 그려지므로, iframe 은 body 에 한 번 만들어 두고 태블릿 화면 자리(.tv-live-slot) 위에 겹쳐 맞춤 (옮기면 다시 불러옴)
// 요청사항33 33-3 (2026-12-08): 태블릿 안 = 저절로 되풀이되는 시범 (내려가기 → 영상 고르기 → 「확정」, &auto=1 · 누를 수 없음) · 위 글 「영상 선택하는 방법」
const TV_LIVE_HTML = `<div class="tv-slide shot"><div class="shot-cap demo-cap">영상 선택하는 방법</div><div class="tv-tablet"><div class="tv-scr tv-live-slot"></div></div></div>`;
function tvLiveSync() {
  const slot = document.querySelector("#app .tv-live-slot");
  let box = document.getElementById("tvLive");
  if (!slot || !document.body.classList.contains("deck-on") || document.body.classList.contains("deck-slide") || deckEntry() !== "app1a") return box?.remove();
  if (!box) {
    box = document.createElement("div");
    box.id = "tvLive";
    box.innerHTML = `<iframe src="?role=student&demo=pick&auto=1" title="영상 선택하는 방법 시범" tabindex="-1"></iframe>`; // 33-3
    document.body.append(box);
  }
  const r = frameRect(slot);
  Object.assign(box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
}
const tvPad = (src, alt) => `<div class="tv-tablet"><div class="tv-scr"><img class="tv-shot-img" src="${src}" alt="${escapeHtml(alt)}"></div></div>`;
function tvShot(src, cap) {
  return `<div class="tv-slide shot"><div class="shot-cap">${escapeHtml(cap)}</div>${tvPad(src, cap)}</div>`; // 요청사항20 20-9: 태블릿 테두리
}
// 요청사항20 20-8 · 20-9: 학생 화면 캡처본 = 태블릿 테두리 + 위 이름표 「학생 화면」 (재수사 · 재수사 결과 입력)
const tvTablet = (src) => `<div class="tv-slide shot"><div class="shot-cap">학생 화면</div>${tvPad(src, "학생 화면")}</div>`;

// 입장한 학생 번호 순 [번호, 글자, 아직?] (fn(nick) → [글자, 아직?])
// 10-15: 웹앱 쪽 ▶ 설명은 오른쪽 바 맨 아래(예전 버튼 자리)에 · 화살표가 화면 오른쪽 ▶를 가리킴 (▶ 바로 옆에 두면 학생 목록을 가림)
function tvTipHtml() {
  const f = tvDeckOn() ? tvFlow : null;
  if (!f?.tip) return "";
  return `<div class="tv-tip${f.dull ? " dull" : ""}">${escapeHtml(f.tip)}${f.sub ? `<small>${escapeHtml(f.sub)}</small>` : ""}</div>`;
}
function tvRows(joined, fn) {
  return [...joined].sort(groupSort).map((x) => [x.nickname, ...fn(x.nickname)]);
}

// "납치 80%" · 보류는 "보류 · 확신 -" (요청사항42 42-23, 전: 요청사항4 62번 「보류 0%」)
function verdictShort(answer) {
  const v = parseVerdict(answer);
  if (v?.hold) return "보류 · 확신 -";
  return v ? `${v.hold ? "보류" : v.label} ${v.pct}%` : String(answer || "").split("|||")[0]; // 요청사항4 62번: 보류도 「보류 0%」 (답과 % 사이는 줄이 안 바뀌는 칸)
}

const tvCount = (n, total) => `${n} / ${total}`;

// 학생 번호 칩 목록 ("3번, 7번" → 작은 칩). cls 로 색 구분
function nickChips(nicks, cls = "") {
  return nicks.length ? nicks.map((n) => `<span class="chip ${cls}">${escapeHtml(n)}</span>`).join("") : `<span class="sub">없음</span>`;
}

// ----- 활동 1 · 선택 확인(pick) → 1차 수사 집계 -----

async function teacherActivity1(code, room) {
  const resp = await fetchActive(code, 0);
  const joined = resp.filter((x) => x.phase === "joined").sort(groupSort);
  const picks = resp.filter((x) => x.phase === "kongi_pick");
  const pickOks = resp.filter((x) => x.phase === "kongi_pick_ok"); // 19-22 확정
  const viewed = resp.filter((x) => x.phase === "kongi_viewed");
  const judges = resp.filter((x) => x.phase === "kongi_judgment");

  // 요청사항20 20-16: 37쪽(app1a)에 오면 방이 첫 영상 고르기(pick)로 바뀜 (deck.js deckEnterSlot). 예전 「보기만」 화면은 없앰
  const atPick = tvDeckOn() && deckEntry() === "app1a";
  if (room.phase === "pick" || room.phase === "ready" || atPick) return teacherPick(code, joined, picks, pickOks);

  // 2026-11-06 (15·16번) 가운데 이미지_16 + 오른쪽 바. 바: 상태 한 줄(17번 「지금부터 수사를 시작하세요」) · 입장 · 1차 판단 제출 · 학생별 진행(본 영상 N / 4 → 1차 판단)
  const viewOf = Object.fromEntries(viewed.map((x) => [x.nickname, String(x.answer || "").split(",").filter(Boolean).length]));
  const judgeOf = Object.fromEntries(judges.map((x) => [x.nickname, x.answer]));
  const allDone = joined.length > 0 && judges.length >= joined.length;
  // 2026-11-10 요청사항7 7-2: 학생 한 명이라도 1차 수사 결과(1차 판단)를 내면 가운데 = 32쪽 그림의 03 상자 네온 테두리 + 고르는 소리 한 번 (그 뒤로는 계속 이 화면, 소리는 다시 안 남)
  // 요청사항20 20-21: 남자 독백(19-30)은 첫 학생이 1차 판단을 냈을 때 고르는 소리 뒤에 한 번 (예전: 이 쪽에 처음 왔을 때)
  const c03 = judges.length > 0;
  if (c03 && !localStorage.getItem("tv-c03:" + code)) {
    localStorage.setItem("tv-c03:" + code, "1");
    if (typeof sfx !== "undefined") {
      sfx.play("select");
      sfx.play("monologue", 0.8);
      tvMonoEnd = Date.now() + 8000; // 41-16: 0.8초 뒤 + 독백 7.2초
    }
  }
  // 요청사항41 41-16: 모두 내면 소리(첫 제출 때 고르는 소리 · 독백)가 끝난 뒤, 적어도 2초(「모두 제출하였습니다!」를 보는 시간) 뒤에 가운데 = 「활동지 작성 안내」(03 칸 확대). 쪽을 떠날 때까지 그대로 (deckGo 가 tvC03Z 를 지움)
  if (allDone && tvC03Z !== code && !tvC03T && tvDeckOn()) tvC03T = setTimeout(() => { tvC03T = 0; if (tvDeckOn() && deckEntry() === "app1") { tvC03Z = code; teacher(code); } }, Math.max(2000, tvMonoEnd - Date.now()));
  // 요청사항27 27-24 (2026-11-30): 가장 먼저 영상 4개를 본 학생의 패드가 결과 입력 화면(feed.js feedJudgment · 화면 기록 「judgment|1」)으로 바뀌면 메인 화면 왼쪽도 결과 입력 화면 (이 방에서 한 번 바뀌면 그대로)
  const atInput = !c03 && (localStorage.getItem("tv-in1:" + code) || resp.some((x) => x.phase === SCREEN_PHASE && String(x.answer).startsWith("judgment|1")));
  if (atInput) localStorage.setItem("tv-in1:" + code, "1");
  tvFlowSet({ next: tvNextPage(gateCond("1차 판단", judges.length, joined.length)), prev: () => deckGo(deckIndex - 1), ...tvGate(gateCond("1차 판단", judges.length, joined.length)) }); // 16-1 · 27-1: ◀ = 39쪽 그림 「02 영상 수사 시작」(학생 패드 그대로라 확인 없음). 38쪽으로 갈 때의 확인은 39쪽 ◀ (tvBackFromT39a)
  app.innerHTML = tvLayout({
    code,
    tag: "ACTIVITY 1 · 확증편향 경험하기",
    center: c03 ? tvC03Center(code) : tvSlide(TV_CENTER.app1),
    pad: c03 ? null : atInput ? PAD_SHOT["app1-input"] : PAD_SHOT.app1, // 26-4: 처음 1차 판단을 낸 학생이 생기면 그 학생이 가 있는 단계(단서카드 3쪽 쓰기) = 03 칸 그림 그대로
    head: "① 활동 1 · 1차 수사",
    status: allDone ? "모두 제출했습니다" : atInput ? "수사 결과를 패드에 입력하세요" : "지금부터 수사를 시작하세요",
    statusCls: allDone ? "done" : "", // 요청사항38 38-13: 수첩 형광 초록은 모두 냈을 때만 (전: 늘 "done")
    statusSub: `수사가 끝나면 <b>패드에 결과를 입력</b>한 후,<br>${nb42Circ("단서카드 3쪽")}에 수사 결과를 정리하세요.`, // 요청사항19 19-31: 모두 낸 뒤에도 남김 // 요청사항42 42-14: 빨간 색연필 동그라미
    stats: [[joined.length, "입장"], [tvCount(judges.length, joined.length), "1차 판단 제출"]],
    progLabel: "1차 판단 제출", // 23-8
    listTitle: "학생별 진행 · 1차 판단",
    rows: tvRows(joined, (n) => (n in judgeOf ? [verdictShort(judgeOf[n]), false] : [`본 영상 ${viewOf[n] || 0} / 4`, true])),
    action: activityGate(`<button class="btn green" onclick="startActivity2('${code}')">활동 2 · 콩이 사건 재수사 시작 →</button>`, "② 활동 2", gateCond("1차 판단", judges.length, joined.length))
  });
  subscribeTeacher(code);
}

// Rev.1 · 16개 격자에 고른 첫 영상별 학생 번호 칩 (보조 화면 기본 화면. monitor.js 가 호출)
function pickGrid(joined, picks) {
  const pickOf = Object.fromEntries(picks.map((x) => [x.nickname, Number(x.answer)]));
  return feedItems
    .map((item, i) => {
      const who = joined.filter((x) => pickOf[x.nickname] === i);
      const chips = who.map((x) => `<span class="chip">${escapeHtml(x.nickname)}</span>`).join("");
      return `<div class="pick-card${who.length ? " has" : ""}"><div class="pick-thumb"><img src="${item.img}" alt=""><span class="card-no">${pad2(i + 1)}</span></div><div class="pick-title">${escapeHtml(item.title)}</div><div class="pick-tag">${feedTag(i)}</div><div class="pick-chips">${chips || `<span class="sub">—</span>`}</div></div>`;
    })
    .join("");
}

// 선택 확인 화면 (2026-11-06 · 15·16번): 가운데 이미지_16, 바에 상태 한 줄 · 입장 · 아직 안 고름 · 학생별 고른 영상 · 전원 시작. 영상별 격자는 보조 화면에
// 요청사항19 19-22: ▶ = 모든 학생이 「확정」을 누르면. 목록 = 확정 「NN번 영상 · 확정」 / 고르기만 「고르는 중」 / 「아직 안 고름」
function teacherPick(code, joined, picks, pickOks = []) {
  const pickOf = Object.fromEntries(picks.map((x) => [x.nickname, Number(x.answer)]));
  const okOf = Object.fromEntries(pickOks.map((x) => [x.nickname, Number(x.answer)]));
  const notPicked = joined.filter((x) => !(x.nickname in okOf)).map((x) => x.nickname); // 아직 확정하지 않은 학생
  const pickRow = (n) => (n in okOf ? [`${pad2(okOf[n] + 1)}번 영상 · 확정`, false] : n in pickOf ? ["고르는 중", true] : ["아직 안 고름", true]);
  const canStart = joined.length > 0 && notPicked.length === 0;
  // 요청사항14 14-8: 입장한 학생이 0명이면(교사 검토) ▶ = 다음 쪽만 (전원 시작은 하지 않음 · 확인 창 없음)
  if (!joined.length) tvFlowSet({ next: () => deckGo(deckIndex + 1), prev: tvPrevPage, tip: `다음 쪽 · ${deckIndex + 2}쪽 (입장한 학생 없음)` });
  else tvFlowSet({ next: () => startWatching(code), force: () => startWatching(code, true), nextOff: !canStart, prev: tvPrevPage, dull: !canStart, tip: "전원 시작 · 고른 영상 재생", sub: canStart ? "" : `아직 ${notPicked.length}명이 확정하지 않았습니다` });

  app.innerHTML = tvLayout({
    code,
    tag: "ACTIVITY 1 · 첫 영상 선택 확인",
    center: tvSlide(TV_CENTER.pick), // 7-1
    pad: PAD_SHOT.app1a, // 26-4
    padLive: true, // 요청사항29 29-6
    nbOff: true, // 요청사항42 42-11: 29쪽 수첩에는 41-19 버튼(「아직 안 낸 학생이 있어도…」 · 「다음으로 넘어가기」) 없음 → 41-19 전처럼 넘김 표시 · 「아직 N명이 확정하지 않았습니다」, 넘기는 것은 화면 넘김(모두 확정해야 영상이 열림)
    head: "① 활동 1 · 첫 영상 고르기",
    status: canStart ? "모두 확정했습니다" : `확정 ${joined.length - notPicked.length} / ${joined.length}`,
    statusCls: canStart ? "done" : "",
    say: "처음 볼 영상을 하나 골라 「확정」을 누르세요.", // 요청사항36 36-26 (전: 「영상 수사하는 법」) · 요청사항33 33-3: 수첩 = 안내말 + 설명 한 문장 (입장 · 제출 · 아직 · 버튼은 그대로)
    statusSub: "같은 시간 동안 함께 수사하기 위해, 모든 탐정이 영상을 확정하면 영상이 열립니다.", // 요청사항38 38-3 (전: 「모두 같은 때에 수사를 시작합니다. 모든 탐정이 확정하면 영상이 열립니다.」) · 36-26 (전: 「스크롤을 내려 수사하고 싶은 영상을 선택하고, 바꿀 생각이 없다면 '확정'을 누릅니다.」) // 전: 「첫 번째로 볼 영상 1개를 고르세요」 // 요청사항27 27-21: 「패드를 보세요」 아래 한 줄 (수첩 폭에서 「고르세요」만 따로 떨어지지 않게 줄을 나눔)
    stats: [[joined.length, "입장"], [notPicked.length, "아직 확정 안 함"]],
    note: canStart ? "모두 확정했습니다. ▶를 눌러 시작하세요." : "학생들이 첫 번째로 수사할 영상을 선택하는 중입니다. 모든 학생이 영상을 확정하면 다음 슬라이드로 이동하여 영상을 재생시키세요.", // 요청사항13 13-9 · 요청사항14 14-10
    noteCls: canStart ? "done" : "",
    progLabel: "영상 확정", // 23-8
    words: ["확정", "미확정"], // 24-6
    listTitle: "학생별 고른 영상",
    rows: tvRows(joined, pickRow),
    action: tvDeckOn() ? "" : `<button class="btn green" ${canStart ? "" : "disabled"} onclick="startWatching('${code}')">▶ 전원 시작 · 고른 영상 재생</button>${canStart ? "" : `<span class="sub">${joined.length ? "모든 학생이 확정하면 활성화됩니다." : "아직 입장한 학생이 없습니다."}</span>`}`
  });
  tvLiveSync(); // 29-6
  requestAnimationFrame(tvLiveSync);
  tvHint29(code); // 40-3
  subscribeTeacher(code);
}

// 요청사항40 40-3 (2026-12-16): 29쪽에 처음 들어올 때 수첩 「입장, 제출, 아직」 설명 창. 방마다 한 번(새 방이면 다시, ◀ · 목차로 다시 와도 안 뜸)
// 떠 있는 동안 보조 화면 「학생 현황」 탭이 깜박임: responses 「교사」 · phase hint29 = "1", 닫고 3초 뒤 "0" (monitor.js monitorRefresh). 학생 패드는 그대로
const HINT40_PHASE = "hint29";
const HINT40_ROWS = [["입장", "지금 접속한 학생 수"], ["제출", "답변을 마친 학생 수"], ["아직", "아직 답변을 제출하지 않은 학생 수"]];
function tvHint29(code) {
  if (document.getElementById("tvHint29")) return;
  if (!tvDeckOn() || deckEntry() !== "app1a" || window.VIEW_ONLY || localStorage.getItem("tv-hint29:" + code)) return;
  localStorage.setItem("tv-hint29:" + code, "1");
  const box = document.createElement("div");
  box.id = "tvHint29";
  box.className = "hint40";
  box.innerHTML = `<div class="hint40-hole"></div>${HINT40_ROWS.map(() => `<i class="hint40-arr" aria-hidden="true"></i>`).join("")}<div class="ui-dialog hint40-dlg" role="dialog" aria-modal="true">${HINT40_ROWS.map(([k, t]) => `<p class="hint40-row"><b>${k}:</b> ${t}</p>`).join("")}<p class="hint40-tx">아직 다 끝내지 못한 학생이 있어도 필요하면 다음 화면으로 넘길 수 있습니다. 다음 쪽부터는 수첩의 버튼으로 넘길 수 있습니다.</p><p class="hint40-tx">누가 아직인지는 보조 화면의 <b>「학생 현황」</b>에 나옵니다.</p><div class="ui-row"><button type="button" class="btn green">확인</button></div></div>`;
  const tick = setInterval(tvHint29Pos, 250); // 수첩이 다시 그려지거나 글꼴이 늦게 들어와 줄 자리가 바뀌어도 화살표가 따라감
  const close = () => {
    clearInterval(tick);
    removeEventListener("keydown", onKey, true);
    box.remove();
    setTimeout(() => saveAnswer(code, DECK_POS_NICK, 0, HINT40_PHASE, "0"), 3000); // 닫은 뒤 3초에 깜박임 멈춤
  };
  const onKey = (e) => { e.stopImmediatePropagation(); e.preventDefault(); close(); }; // 창이 떠 있는 동안 키(리모컨)는 창 닫기만
  box.querySelector(".btn").onclick = close;
  addEventListener("keydown", onKey, true);
  document.body.append(box);
  saveAnswer(code, DECK_POS_NICK, 0, HINT40_PHASE, "1");
  requestAnimationFrame(tvHint29Pos);
}
// 수첩 세 줄(.tv5-n li)의 자리에 맞춰 밝은 칸 · 화살표 · 창(줄마다 같은 높이) 을 놓음 (16:9 틀 좌표 = frameRect)
function tvHint29Pos() {
  const box = document.getElementById("tvHint29");
  const r = [...document.querySelectorAll("#app .tv5-n li")].map(frameRect);
  if (!box || r.length < 3) return;
  const x = r[0].left, gap = 110;
  Object.assign(box.querySelector(".hint40-hole").style, { left: x - 12 + "px", top: r[0].top - 6 + "px", width: r[2].right - x + 24 + "px", height: r[2].bottom - r[0].top + 12 + "px" });
  box.querySelectorAll(".hint40-arr").forEach((a, i) => Object.assign(a.style, { left: x - gap + "px", top: r[i].top + r[i].height / 2 + "px", width: gap - 30 + "px" }));
  const dlg = box.querySelector(".hint40-dlg");
  dlg.style.setProperty("--rh", r[0].height + "px");
  Object.assign(dlg.style, { right: document.body.offsetWidth - (x - gap) + "px", top: r[0].top - 24 + "px" });
}

// 제출된 판단들의 평균 확신 % ("—" = 없음). 요청사항42 42-23: 보류(확신 없음)는 뺌 = 판단을 정한 학생만
function avgConfidence(rows) {
  const v = rows.map((x) => parseVerdict(x.answer)).filter((x) => x && !x.hold);
  return v.length ? `${Math.round(v.reduce((a, b) => a + b.pct, 0) / v.length)} %` : "—";
}

// 1차 → 2차 변화 한 줄 (선택이 바뀌면 "선택 변경", 보류면 "보류", 같으면 확신 증감)
function verdictChange(a1, a2) {
  const v1 = parseVerdict(a1);
  const v2 = parseVerdict(a2);
  if (!v1 || !v2) return "";
  if (v2.hold) return `판단 보류 (1차 ${escapeHtml(v1.label)})`;
  if (v1.choice !== v2.choice) return `선택 변경 (${escapeHtml(v1.label)} → ${escapeHtml(v2.label)})`;
  const d = v2.pct - v1.pct;
  return d === 0 ? "선택·확신 그대로" : `같은 선택, 확신 ${d > 0 ? "+" : "−"}${Math.abs(d)} %p`;
}

// 「활동 N 마치기」: 확인 창 하나(미제출 인원이 있으면 함께 알림) → 다음 쪽(슬라이드)으로. 학생 패드는 대기 화면
async function finishActivity(i, pending, name, what) {
  if (!(pending > 0)) return deckGo(i); // 15-10 (A-12): 모두 냈으면 창 없이
  const head = `아직 ${pending}명이 ${what}를 내지 않았습니다.\n`;
  if (!(await uiConfirm(`${head}${name}를 마칠까요?\n학생 패드는 대기 화면으로 바뀝니다.`))) return;
  deckGo(i);
}

// 활동 끝의 다음 행동 안내 (Rev.1): 뷰어가 켜져 있으면 "다음 쪽 ▶" 버튼(상단 바 ▶ 와 같은 동작 · 한 쪽씩 넘김), 뷰어가 없으면 원래 전환 버튼
// cond: { done, submitted, total, what } — 전원 제출(done)이면 "…모두 제출되었으므로, 다음 쪽으로 넘기세요", 아니면 "아직 N명 미제출" + 그래도 넘길 수 있는 버튼
// nextSlot: 다음 웹앱 자리 이름(그 사이 슬라이드를 거쳐 도착함)
function activityGate(button, nextSlot, cond) {
  const deckOn = typeof deckCode !== "undefined" && Boolean(deckCode) && document.getElementById("deck");
  if (!deckOn) return `<div class="teacher-gate"><b>활동 전환은 교사만 할 수 있습니다.</b>${button}</div>`;
  return ""; // 2026-11-11 요청사항10 10-15: 뷰어에서는 「다음 쪽 ▶」 버튼 대신 화면 오른쪽 ▶ + 옆 설명 (tvGate)
}

// 전원 제출 조건 (입장한 학생 기준)
function gateCond(what, submitted, total) {
  return { what, submitted, total, done: total > 0 && submitted >= total };
}

// ----- 활동 2 · 재수사 집계 + 2차 판단 열기 -----

// 요청사항21 21-5: 재수사 알림 기준 (영상 3개 더) · 글은 보조 화면 대본 칸 맨 위에도 (monitor.js)
const REINV_ENOUGH = 3;
const REINV_ENOUGH_TEXT = "모든 학생이 영상을 3개 이상 더 봤습니다. 결과 입력으로 넘어가도 좋습니다.";
async function teacherActivity2(code, room) {
  const resp = await fetchActive(code, 0);
  const joined = resp.filter((x) => x.phase === "joined");
  const second = resp.filter((x) => x.phase === "kongi_judgment2");
  const first = resp.filter((x) => x.phase === "kongi_judgment");

  // 2026-11-06 (15·16번) 가운데 55쪽 그림 + 오른쪽 바 (학생별 1차 → 2차 판단)
  // 버튼은 한 번에 하나: 재수사 중 「재수사 결과 입력하기」 → 누른 뒤(또는 전원 제출) 「활동 2 마치기」
  const total = joined.length;
  const allDone = total > 0 && second.length >= total;
  const deckOn = tvDeckOn();
  const nextIdx = deckOn ? deckIndex + 1 : -1;
  // 요청사항16 16-1: 단계 = 메인 화면의 쪽(재수사 시작 전 0 · 재수사 1 · 결과 입력 2). 뷰어가 없으면 방 상태
  const pg = deckOn ? APP_SLOTS[deckEntry()] : null;
  const rk = pg?.group === "act2" ? pg.rank : room.phase === "algo" ? 0 : room.extra_open ? 2 : 1;
  const firstOf = Object.fromEntries(first.map((x) => [x.nickname, x.answer]));
  const secondOf = Object.fromEntries(second.map((x) => [x.nickname, x.answer]));
  const label1 = (n) => {
    const v = parseVerdict(firstOf[n]);
    return v ? verdictShort(firstOf[n]) : "—"; // 요청사항4 62번: 1차도 %
  };
  const center = rk === 1 ? `<div class="tv-algo"><p class="tv-algo-cap">다양한 관점의 영상과 각 영상의 댓글도 살펴보세요</p>${tvTablet(TV_CENTER.app2watch)}</div>` : rk === 0 ? tvNeon(TV_CENTER.app2, 41) : tvTablet(TV_CENTER.app2input); // 20-8: 결과 입력 = 학생 화면 캡처본 // 14-20 · 요청사항17 17-27: 재수사 시작 전 = STEP 2 칸 노란 테두리 (소리 없음)
  const stats = [[tvCount(second.length, total), "2차 판단 제출"], [`<span class="tv-avg">${avgConfidence(first).replace(" %", "%")} → ${avgConfidence(second).replace(" %", "%")}</span>`, "평균 확신 1차 → 재수사(판단을 정한 학생)"]]; // 요청사항42 42-23: 「질문지 제출」 없앰, 재수사 평균은 보류 뺌
  // 요청사항21 21-5 (2026-11-17): 재수사에서 1차 수사 때 보지 않은 영상을 3개 이상 더 본 학생 수 (제외한 학생은 fetchActive 에서 빠짐)
  const listOf = (ph) => Object.fromEntries(resp.filter((x) => x.phase === ph).map((x) => [x.nickname, String(x.answer || "").split(",").filter(Boolean)]));
  const v1Of = listOf("kongi_viewed");
  const v2Of = listOf("kongi_viewed2");
  const moreOf = (n) => (v2Of[n] || []).filter((k) => !(v1Of[n] || []).includes(k)).length;
  const short3 = joined.filter((x) => moreOf(x.nickname) < REINV_ENOUGH).length;
  const enough3 = total > 0 && short3 === 0;
  const rows = tvRows(joined, (n) => (n in secondOf ? [`${label1(n)} → ${verdictShort(secondOf[n])}`, false] : rk === 1 ? [`${label1(n)} → 재수사 · ${moreOf(n)}개 더 봄`, moreOf(n) < REINV_ENOUGH] : [`${label1(n)} → ${rk === 0 ? "대기" : "재수사 중"}`, true]));
  let action;
  if (!deckOn || nextIdx >= DECK_ORDER.length) {
    action = activityGate(`<button class="btn green" onclick="startActivity3('${code}')">활동 3 · 확증편향 멈추기 시작 →</button>`, "③ 활동 3", gateCond("2차 판단", second.length, total));
  } else if (rk < 2) {
    action = ""; // 요청사항2_메인 36번 (예전 이름 「재수사 결과 입력하기」)
  } else {
    // 요청사항6 6-1: 결과 입력을 연 뒤 「한 명 뽑기」 (2차 판단을 낸 학생이 없으면 누를 수 없음)
    action = `<button class="btn tv-pick-btn" onclick="tvPickDo('${code}')"${second.length ? "" : " disabled"}>발표자 뽑기</button><p class="tv-pick-help">누르면 발표할 학생을 한 명 뽑습니다. 발표를 거부하면 「다시 뽑기」를 누릅니다.</p>`; // 요청사항33 33-23 다: 버튼 바로 아래 설명 한 줄 (창의 버튼 이름 = 「다시 뽑기」) // 요청사항13 13-23: 39쪽과 같은 이름 // 10-15: 오른쪽 바에 남는 버튼은 이것 하나
  }
  // 16-1: ▶ = 다음 쪽(재수사 시작 · 결과 입력 열기 · 활동 2 마치기), ◀ = 앞 쪽 (재수사 · 결과 입력에서는 안 낸 학생이 있을 때만 창)
  const left2 = total - second.length;
  if (rk === 0) tvFlowSet({ next: () => startReinvestigation(code), prev: tvPrevPage, tip: deckOn ? `재수사 시작하기 · ${deckIndex + 2}쪽` : "재수사 시작하기" });
  else if (rk === 1) tvFlowSet({ next: () => openSecondVerdict(code, allDone), prev: tvIrrevBack(left2), tip: deckOn ? `영상 수사 종료하고 결과 입력하기 · ${deckIndex + 2}쪽` : "영상 수사 종료하고 결과 입력하기", dull: !enough3, sub: enough3 || !total ? "" : `아직 ${short3}명이 3개를 보지 않았습니다` }); // 21-5: 흐려도 누를 수 있음
  else tvFlowSet({ next: () => finishActivity(nextIdx, allDone ? 0 : left2, "활동 2", "재수사 결과"), prev: tvIrrevBack(left2), ...tvGate(gateCond("2차 판단", second.length, total)), tip: `활동 2 마치기 · ${deckIndex + 2}쪽` });

  app.innerHTML = tvLayout({
    code,
    tag: "ACTIVITY 2 · 확증편향 알아보기",
    center,
    head: rk === 0 ? "② 활동 2 · 재수사 시작 전" : rk === 1 ? "② 활동 2 · 콩이 사건 재수사" : "② 활동 2 · 재수사 결과 입력",
    status: rk === 0 ? "재수사 시작 전" : allDone ? "모두 제출했습니다" : rk === 2 ? "재수사 결과 입력 중" : enough3 ? REINV_ENOUGH_TEXT : "재수사 중",
    statusCls: (allDone && rk > 0) || (rk === 1 && enough3) ? "done" : "",
    // 요청사항4 61번: 평균 확신 1차 → 2차 (요청사항42 42-23: 보류는 빼고 셈)
    stats,
    statusSub: rk === 2 && allDone ? `<span class="nb42-conf">${conf2Lines(conf2Sum(second.map((x) => x.answer))).join("<br>")}</span>` : "", // 42-23: 모두 낸 뒤 수첩에 세 줄
    listTitle: "학생별 1차 → 2차 판단",
    say: rk === 1 ? (enough3 ? REINV_ENOUGH_TEXT : "보지 않은 영상을 3개 이상 더 보세요") : rk === 2 ? "재수사 결과를 패드에 입력하세요" : "", // 요청사항36 36-20 (전: 「재수사 중」 · 「재수사 결과 입력 중」)
    numNames: rk === 1 ? ["입장", "3개 이상 본 학생", "아직 3개를 못 본 학생"] : null, // 요청사항41 41-17 (세는 것 = 1차 수사 때 보지 않은 영상을 3개 넘게 본 학생, 그대로)
    nbNote: rk === 1 ? "영상을 다 보지 않아도 괜찮습니다." : "", // 41-17: 수첩 안 버튼 바로 위
    nbBtn: rk === 1 ? ["재수사 결과 입력하기", `openSecondVerdict('${code}',true)`] : null, // 41-17: 확인 창 없이 결과 입력 열기 → 66쪽 (▶ 와 같은 곳)
    keepSay: rk === 1, // 재수사는 낼 것이 없어 「모두 제출하였습니다!」 대신 위 글
    progLabel: rk === 1 ? `영상 ${REINV_ENOUGH}개 더 봄` : "2차 판단 제출", progCount: rk !== 0, // 23-8: 재수사 시작 전 = 입장 N명
    rows,
    action
  });
  subscribeTeacher(code);
}

// ----- 2026-11-06 (요청사항_메인 19번) ② 알고리즘 설정 (56쪽) -----
// 가운데 스틸컷(제공 예정), 바 = 끄는 중 N / M · 학생별 껐음 / 아직 켜짐 · 다음 쪽(57쪽 ② 재수사). 학생은 끄고 나면 기다림 안내
async function teacherAlgo(code, room) {
  const resp = await fetchActive(code, 0);
  const joined = resp.filter((x) => x.phase === "joined");
  const offOf = new Set(resp.filter((x) => x.phase === ALGO_PHASE).map((x) => x.nickname));
  const off = joined.filter((x) => offOf.has(x.nickname)).length;
  const total = joined.length;
  const done = total > 0 && off >= total;
  // 2026-11-07 요청사항4 51번: 스틸컷 바로 위 문구 한 줄
  const center = TV_CENTER.algo ? `<div class="tv-algo"><p class="tv-algo-cap em40">재수사를 위하여, <b>알고리즘을 꺼 봅시다.</b></p>${tvSlide(TV_CENTER.algo)}</div>` : `<div class="tv-slide html card"><h1>스틸컷 자리</h1><p>알고리즘 끄는 화면 사진이 이 자리에 나옵니다. (제공 예정)</p></div>`;
  let action;
  const nextIdx = tvDeckOn() ? deckIndex + 1 : -1;
  if (nextIdx < 0 || nextIdx >= DECK_ORDER.length) {
    action = `<button class="btn green" onclick="startReinvestigation('${code}')">재수사 시작하기</button>`;
  } else {
    action = ""; // 10-15
  }
  tvFlowSet({ next: tvNextPage({ done, total, submitted: off, what: "아직 N명이 시청 기록을 끄지 않았습니다." }), prev: tvPrevPage, ...tvGate({ done, total, submitted: off }, "끄지 않았습니다") });
  app.innerHTML = tvLayout({
    code,
    tag: "ACTIVITY 2 · 알고리즘 설정",
    center,
    head: "② 활동 2 · 알고리즘 설정",
    status: done ? "모두 껐습니다" : `끄는 중 ${tvCount(off, total)}`,
    statusCls: done ? "done" : "",
    stats: [[total - off, "아직 켜짐"], [off, "꺼짐"]], // 요청사항10 10-14
    say: "패드의 「설정」에서 시청 기록을 끄세요", // 요청사항36 36-20 (전: 「패드를 보세요」)
    progLabel: "시청 기록 끔", // 23-8
    words: ["끔", "안 끔"], // 24-6
    listTitle: "학생별 시청 기록 사용",
    rows: tvRows(joined, (n) => (offOf.has(n) ? ["꺼짐", false] : ["아직 켜짐", true])),
    action
  });
  subscribeTeacher(code);
}

// ----- ④ · 지아강에게 콩이 위치 전송 집계 (Rev.1 전용 화면, 정답 표시 없음) -----

async function teacherActivity4(code, room) {
  const resp = await fetchActive(code, 0);
  const joined = resp.filter((x) => x.phase === "joined");
  const sent = resp.filter((x) => x.phase === "kongi_reflect4");
  const sentOf = Object.fromEntries(sent.map((x) => [x.nickname, parseSend4(x.answer)]));
  const allDone = joined.length > 0 && sent.length >= joined.length;

  // 2026-11-06 (15·16번) 가운데 글자 카드(정답이 TV 에 보이지 않게, 시안 정할 것 3) + 오른쪽 바 (장소별 수 · 학생별 장소 · 개념)
  tvFlowSet({ next: tvNextPage(gateCond("위치 전송", sent.length, joined.length)), prev: tvPrevPage, ...tvGate(gateCond("위치 전송", sent.length, joined.length), "보내지 않았습니다") });
  const center = tvNeon("./media/slides/slide-41.webp?v=2", "d41"); // 2026-11-10 요청사항7 7-13: 59쪽 그림 · STEP 3 「다」 네온 테두리 (소리 없음). 예전 글 카드는 뺌
  app.innerHTML = tvLayout({
    code,
    tag: "④ 멈.추.다 · CCTV 확인 뒤",
    center,
    head: "④ 지아강에게 콩이 위치 전송",
    pad: PAD_SHOT.app4, // 26-4
    status: allDone ? "모두 보냈습니다" : `전송 ${tvCount(sent.length, joined.length)}`,
    statusCls: allDone ? "done" : "",
    stats: kongiPlaces.map((o, i) => [sent.filter((x) => parseSend4(x.answer).place === i).length, escapeHtml(o)]),
    say: "콩이 위치를 골라 지아강에게 전송하세요", // 요청사항36 36-20 (전: 「패드를 보세요」)
    progLabel: "위치 전송", // 23-8
    listTitle: "학생별 위치 · 개념",
    rows: tvRows(joined, (n) => (sentOf[n] ? [`${TV_SHORT.place[sentOf[n].place] || sentOf[n].placeName || "-"} · ${sentOf[n].concept}`, false] : ["아직", true])),
    action: activityGate("", null, gateCond("위치 전송", sent.length, joined.length))
  });
  subscribeTeacher(code);
}

// ----- 활동 3 · 사례별 단계 제어 + 실시간 집계 -----

// 2026-11-10 요청사항9 9-4: 도전 탭은 누를 수 없는 표시(지금 도전만 강조). 도전 사이도 화면 오른쪽 ▶ · 왼쪽 ◀ 로 넘어감
function caseTabs(code, current, phase) {
  // 요청사항13 13-31: 교사 검토용으로 다시 누를 수 있게 · 누르면 확인 창 뒤 그 도전의 소개로 (수업 중 잘못 눌러 학생 화면이 바뀌지 않게)
  const tabs = `<div class="case-tabs">${cases.map((c) => `<button type="button" class="case-tab${c.id === current ? " on" : ""}" onclick="caseTabGo('${code}',${c.id})">도전 ${c.id}</button>`).join("")}</div>`;
  return `<div class="case-nav">${tabs}</div>`;
}
// 요청사항38 38-24 → 요청사항40 40-19 (2026-12-16): 「멈 열기」 「추 열기」 「다 열기」 = 지금 도전의 그 단계 쪽으로. 맨 위 바(도전 탭 아래)에서 수첩 바로 아래로 옮김 (tvLayout o.steps · 수첩이 있는 쪽만)
// 색 = 56쪽 멈 · 추 · 다 (tone-magenta · 기본 파랑 · tone-green), 지금 단계 = 채움, 나머지 = 테두리. 큰 글자 + 작은 「열기」
// 요청사항43 43-3: 채운 버튼 위 「지금」. 다음 쪽이 멈 · 추 · 다인 쪽 = 그 버튼을 노란 화살표가 가리킴(누르면 확인 창 없이 열림), 안 낸 학생이 있으면 화살표 아래 「아직 다 못 했어도 N 열기」, 모두 내면 글 없이 큰 화살표가 깜박임
function caseSteps(code, current, phase, allIn) {
  const steps = case3Steps(current);
  const to = ["stop", "chu", "da"].find((k) => k === steps[steps.indexOf(phase) + 1]) || "";
  const NM = { stop: "멈", chu: "추", da: "다" };
  return [["stop", "멈", "tone-magenta"], ["chu", "추", ""], ["da", "다", "tone-green"]].map(([k, nm, tone]) => `<button type="button" class="case-step sxc${tone ? " " + tone : ""}${k === phase ? " on" : ""}" onclick="case3Open('${code}',${current},'${phase}','${k}'${k === to ? ",true" : ""})"><b>${nm}</b><small>열기</small></button>`).join("") + (NM[phase] ? `<em class="nb43-tag at-${phase}">지금</em>` : "") + (to ? `<i class="nb43-arrow at-${to}${allIn ? " big" : ""}" aria-hidden="true"></i>` : "") + (to && !allIn ? `<p class="nb43-go at-${to}">아직 다 못 했어도 ${NM[to]} 열기</p>` : ""); // 버튼은 깎은 틀(clip-path)이라 꼬리표 · 화살표는 버튼 밖 (자리 = at-단계)
}
// 43-3: 수첩 머리 「지금: 멈 · 멈추고 내 생각 확인하기」 (단계 이름 = 학생 화면 꼬리표 · 29a 쪽의 말, 멈 · 추 · 다 밖은 단계 이름만)
const CASE43_NOW = { stop: "멈 · 멈추고 내 생각 확인하기", chu: "추 · 추가로 다른 정보 찾아보기", da: "다 · 다시 판단하기" };
const caseNow = (phase) => `<p class="nb43-now${{ stop: " t-stop", chu: " t-chu", da: " t-da" }[phase] || ""}">지금: ${CASE43_NOW[phase] || CASE3_STEP_NAME[phase] || ""}</p>`;
// 38-24: 앞 단계로 건너뛰면 ▶ 와 같은 확인 창(아직 안 낸 학생 · 여는 단계 이름), 뒤 단계로는 ◀ 처럼 창 없이. 방의 단계가 바뀌면 메인 화면도 그 단계 쪽으로 (deck.js deckFollow)
async function case3Open(code, n, phase, to, noAsk) { // 43-3: noAsk = 화살표가 가리키는 버튼 (확인 창 없이)
  if (phase === to) return;
  const steps = case3Steps(n);
  const warn = !noAsk && steps.indexOf(to) > steps.indexOf(phase) ? case3Warn(n, phase, tvFlow?.left, to) : "";
  if (warn && !(await uiConfirm(warn, "열기", "취소"))) return;
  setPhase(code, to);
}
async function caseTabGo(code, n) {
  const i = tvDeckOn() ? DECK_ORDER.indexOf(`ch${n}pre`) : -1; // 요청사항36 36-25: 뷰어에서는 그 도전의 첫 쪽(슬라이드 · 학생 패드 기다림)으로
  if (i >= 0) return (await uiConfirm(`도전 ${n} 첫 쪽(${i + 1}쪽)으로 이동할까요?\n학생 패드는 기다림 화면으로 바뀝니다.`, "이동", "취소")) && deckGo(i);
  if (await uiConfirm(`도전 ${n} 소개로 이동할까요?\n학생 패드도 도전 ${n} 소개 화면으로 바뀝니다.`, "이동", "취소")) setCasePhase(code, n, "intro");
}

async function teacherActivity3(code, room) {
  const c = cases[room.current_case - 1];
  const resp = await fetchActive(code, room.current_case);
  const stops = resp.filter((x) => x.phase === "stop");
  const chus = resp.filter((x) => x.phase === "chu");
  const judges = resp.filter((x) => x.phase === "da_judgment");
  const changes = resp.filter((x) => x.phase === "da_change");
  const joined = await fetchActive(code, 0, "joined");

  if (["reflect", "core", "wrap", "clear", "video"].includes(room.phase)) return teacherReflect(code, room, resp, joined);

  // 2026-11-06 (15·16번) 가운데 = 지금 학생 화면 사진(소개: 상황 그림 · 도입 글, 멈·추·다: 그 단계 첫 화면 캡처) → 단계가 바뀌면 사진도 바뀜
  // 2026-11-10 요청사항9 9-1: 오른쪽 바의 진행 버튼은 없앰 → 누를 수 없는 단계 줄 + 「▶ 다음 · ○」. 진행은 화면 오른쪽 ▶ (키보드 → 도 같음)
  const n = room.current_case;
  const stepName = CASE3_STEP_NAME[room.phase] || "";
  const isStep = ["stop", "chu", "da"].includes(room.phase) || ((c.search || c.ai) && room.phase === "start") || (c.ai && room.phase === "real");
  const searches = resp.filter((x) => x.phase === "search");
  // 요청사항18 18-2: 도전 1 = 연 기사 수 (read = 부작용 기사 · 시작, read2 = 장점 기사 · 추)
  const reads = resp.filter((x) => x.phase === "read" && Number(x.answer) > 0);
  const read2Of = Object.fromEntries(resp.filter((x) => x.phase === "read2" && Number(x.answer) > 0).map((x) => [x.nickname, Number(x.answer)]));
  const center = c.ai && room.phase === "real"
    ? `<div class="tv-slide html mid"><div class="teacher-prompt c3-real-tv">${c.ai.real.tv.map((x, i) => (i ? `<h2>${escapeHtml(x)}</h2>` : `<p>${escapeHtml(x)}</p>`)).join("")}</div></div>` // 요청사항12 12-7: 실제 상황 = 안내 글 한 장 (그림은 학생 패드에서)
    : isStep
    ? tvShot(`./media/case${n}/screen-${room.phase}.webp?v=${TV_SHOT_VER[n] || 3}`, room.phase === "start" ? "패드의 알림을 확인하세요" : `학생 화면 · ${stepName}`) // 요청사항15 15-19: 시작 단계 이름표
    : c.tvImg
      ? tvIntroSlide(c.tvImg, c.tvLine, `도전 ${n} 첫 화면`, n) // 도전 1 (요청사항6 6-10) · 도전 2 · 18-1 · 요청사항20 20-12 그림 위 한 줄
      : c.ai
        ? c.ai.thumb
          ? tvIntroSlide(c.ai.thumb, c.ai.tvLine, c.title, n) // 도전 3 (요청사항12 12-2 · 요청사항20 20-19): 썸네일 그림
          : `<div class="tv-slide html mid"><div class="teacher-prompt"><h2 class="c3-thumb-title">${escapeHtml(c.title)}</h2></div></div>`
        : c.mediaImg
          ? tvShot(c.mediaImg, c.title) // 요청사항13 13-27: 이름표 = 도전 제목
          : `<div class="tv-slide html mid"><div class="teacher-prompt"><h2>첫 화면 준비 중</h2></div></div>`;
  const total = joined.length;
  const readies = resp.filter((x) => x.phase === "chu_ready");
  // 요청사항12 12-11: 도전 3 = 시작 · 대화 끝(talk 3) / 멈 = 생각 · 확신을 냄(conf2 "쪽|확신") / 실제 상황 = 끝까지 봄(real "1") / 추 = 마지막 한마디까지 봄(chu) / 다 = 고름(da_judgment)
  const talkDone = c.ai ? resp.filter((x) => x.phase === "talk_end") : []; // 요청사항21 21-24: 「대화 종료」를 누른 학생
  const confs = c.ai ? resp.filter((x) => x.phase === "conf2") : [];
  const reals = c.ai ? resp.filter((x) => x.phase === "real" && x.answer === "1") : [];
  const applies = c.ai ? resp.filter((x) => x.phase === "apply") : [];
  const pairOf = (ph) => Object.fromEntries(resp.filter((x) => x.phase === ph).map((x) => [x.nickname, String(x.answer).split("|").map(Number)]));
  const firstOf = c.ai ? pairOf("first") : {};
  const conf2Of = c.ai ? pairOf("conf2") : {};
  const readyMode = Boolean(c.post) && room.phase === "stop";
  // 요청사항21 21-11 (2026-11-17): 도전 2 추 = 「다 읽었어요!」를 누른 학생 (read_done)
  const readMode = Boolean(c.resources?.length) && !c.ai && room.phase === "chu"; // 끝 점검: 도전 1 resources = [] (빈 목록) 이면 추 = 보낸 글(chu)로 셈
  const readDones = readMode ? resp.filter((x) => x.phase === "read_done") : [];
  const readDoneOf = Object.fromEntries(readDones.map((x) => [x.nickname, 1]));
  // 9-1 · 9-2 · 8-1: 지금 단계에서 세는 것. 입장한 학생이 모두 냈으면 ▶가 빛나고, 아니면 ▶를 누를 때 확인 창
  // (도전 1 시작 = 기사 목록까지 감, 멈 = 멈을 냄 / 도전 2 멈 = 「추!」를 누름 / 도전 3 멈 = 대화 끝 · 추 = 비교 끝 · 다 = 질문을 냄)
  const gateRows = { start: c.ai ? talkDone : c.search ? reads : searches, stop: c.ai ? confs : c.post ? readies : stops, real: reals, chu: readMode ? readDones : chus, da: judges }[room.phase];
  const gateSet = new Set((gateRows || []).map((x) => x.nickname));
  const left = gateRows ? joined.filter((x) => !gateSet.has(x.nickname)).length : 0;
  const allIn = Boolean(gateRows) && total > 0 && left === 0;
  let status = !isStep ? "미션 열기 전" : allIn ? `${stepName} 모두 응답` : `${stepName} 응답 중`;
  if (room.phase === "start") status = c.ai ? (allIn ? "모두 대화 끝" : "AI와 대화 중") : allIn ? "모두 기사를 열어 봄" : "대화 · 기사 보는 중";
  if (room.phase === "stop" && c.post && allIn) status = "모두 추! 준비";
  if (readMode) status = allIn ? "모두 다 읽음" : "자료 읽는 중"; // 21-11
  if (isStep && !allIn && total > 0) status += ` · ${left}명 남음`; // 9-2: 「멈 응답 중 · 3명 남음」
  // 9-1: ▶가 빛나는 때 = 예전 오른쪽 바 버튼이 빛나던 때 (도전 2 · 3 소개는 처음부터, 도전 1 소개는 빛나지 않음)
  const of = (rows) => Object.fromEntries(rows.map((x) => [x.nickname, x.answer]));
  const stopOf = of(stops), chuOf = of(chus), daOf = of(judges), chOf = of(changes), searchOf = of(searches), readyOf = of(readies);
  const talkOf = of(talkDone);
  const readOf = of(reads);
  const realOf = of(reals);
  const sideTiny = (f) => (f ? `${c.ai.finalTiny[f[0]] || "—"} ${f[1]}%` : "—");
  const stopRow = (f, s) => (f && f[0] === s[0] ? `${c.ai.finalTiny[f[0]] || "—"} ${f[1]}→${s[1]}%` : `${sideTiny(f)} → ${sideTiny(s)}`); // 생각이 같으면 한 번만 (세 열 목록에서 잘리지 않게)
  const stopText = (a) => TV_SHORT.stop[n]?.[Number(a)] || c.stop?.[Number(a)] || "";
  const chuText = (a) => String(a || "").split(",").map(Number).map((i) => TV_SHORT.res[n]?.[i] || c.resources?.[i]?.title || "").filter(Boolean).join(", ");
  const daText = (nick) => {
    const a = daOf[nick];
    if (c.daOptions) return TV_SHORT.da1[Number(a)] || c.daOptions[Number(a)] || "";
    if (c.daChoice) return c.daChoice.results[Number(a)] || "";
    return nick in chOf ? TV_SHORT.change[Number(chOf[nick])] || "" : String(a || "");
  };
  const list = c.ai
    ? {
        start: ["학생별 진행", (nk) => (nk in talkOf ? ["대화 끝", false] : ["대화 중", true])],
        stop: ["학생별 생각 처음 → 대화 뒤", (nk) => (nk in conf2Of ? [stopRow(firstOf[nk], conf2Of[nk]), false] : ["아직", true])],
        real: ["학생별 실제 상황", (nk) => (nk in realOf ? ["끝까지 봄", false] : ["아직", true])],
        chu: ["학생별 추 응답", (nk) => (nk in chuOf ? ["끝까지 봄", false] : ["아직", true])],
        da: ["학생별 다시 판단", (nk) => (nk in daOf ? [c.ai.finalTiny[Number(daOf[nk])] || "—", false] : ["아직", true])]
      }[room.phase] || ["학생별 진행", () => ["—", true]]
    : {
    // 요청사항18 18-2: 「대화 중」 / 「기사 안 봄」(맨 위 · 빨간 칸) / 「기사 N개 봄」
    start: ["학생별 진행", (nk) => (nk in readOf ? [`기사 ${readOf[nk]}개 봄`, false] : nk in searchOf ? ["기사 안 봄", true, false, true] : ["대화 중", true])],
    chu: c.search
      ? ["학생별 추 응답", (nk) => (nk in chuOf ? (nk in read2Of ? [String(chuOf[nk]), false, true] : [`기사 안 봄 · ${chuOf[nk]}`, false, true, true]) : ["아직", true])] // 요청사항15 15-9: 「씀」 대신 쓴 글 (칸보다 길면 뒤를 「…」) · 18-2: 장점 기사를 하나도 안 열었으면 앞에 「기사 안 봄」
      : ["학생별 추 · 고른 자료", (nk) => (nk in chuOf ? [chuText(chuOf[nk]) + (nk in readDoneOf ? " · 다 읽음" : ""), !(nk in readDoneOf) && readMode] : ["아직", true])], // 21-11: 「다 읽음」
    da: ["학생별 다 · 다시 판단", (nk) => (nk in daOf ? [daText(nk), false] : ["아직", true])]
  }[room.phase] || ["학생별 멈 응답", (nk) => (nk in stopOf ? [stopText(stopOf[nk]) + (readyMode && nk in readyOf ? " · 추! 준비" : "") + (nk in talkOf ? " · 대화 끝" : ""), false] : ["아직", true])];

  tvFlowSet(case3Flow(code, n, room.phase, { dull: room.phase !== "intro" && !allIn, left, ...(readMode && left > 0 ? { sub: `아직 ${left}명이 읽는 중입니다` } : {}) })); // 10-18: 소개는 언제 넘겨도 됨 · 21-11
  app.innerHTML = tvLayout({
    code,
    tag: `활동 3 · 확증편향 멈추기 · 도전 ${n}`,
    center,
    top: caseTabs(code, n, room.phase),
    steps: caseSteps(code, n, room.phase, allIn), // 40-19: 수첩 아래 멈 · 추 · 다 열기 (지금 단계 = 채운 버튼) · 43-3 화살표
    now: caseNow(room.phase), // 43-3: 수첩 머리 「지금: …」
    nbOff: true, // 43-3: 도전 쪽 = 41-19 수첩 안 넘어가기 버튼 없음 (화살표 쪽은 넘김 표시도 없음, 그 밖은 넘김 표시)
    head: `③ 활동 3 · 도전 ${n} · ${stepName}`,
    // 26-4: 실제 상황 = 학생 화면, 시작 = 한 명이라도 끝내면 그 학생이 가 있는 단계(도전 1 기사 목록 · 도전 3 AI 대화)
    pad: c.ai && room.phase === "real" ? PAD_SHOT["c3-real"] : room.phase === "start" && gateRows?.length && (n === 1 || n === 3) ? PAD_SHOT[`c${n}-start2`] : null,
    padCap: room.phase === "start" ? "학생 화면 · 시작" : room.phase === "real" ? "학생 화면 · 실제 상황" : "",
    status,
    statusCls: status.includes("모두") ? "done" : "",
    say: NB36_SAY[n]?.[room.phase], // 요청사항36 36-20 (전: 「멈 응답 중」처럼 상태만)
    // 11-5 · 12-11: 평균 확신 칸(처음 → 대화 뒤 두 점)은 멈을 모두 낸 뒤에만 (아직 고르는 학생이 따라가지 않게)
    stats: c.ai
      ? [[tvCount(talkDone.length, total), "대화 끝"], [tvCount(confs.length, total), "멈"], [tvCount(reals.length, total), "실제 상황"], [tvCount(chus.length, total), "추"], [tvCount(judges.length, total), "다"], [tvCount(applies.length, total), "적용"], ...(total > 0 && confs.length >= total ? [c3AvgCell(Object.values(firstOf), Object.values(conf2Of))] : [])]
      : readyMode
        ? [[tvCount(stops.length, total), "멈"], [tvCount(readies.length, total), "추! 준비"], [tvCount(chus.length, total), "추"], [tvCount(judges.length, total), "다"]]
        : [[tvCount(stops.length, total), "멈"], [tvCount(chus.length, total), "추"], ...(readMode ? [[tvCount(readDones.length, total), "다 읽음"]] : []), [tvCount(judges.length, total), "다"]], // 21-11
    listTitle: list[0],
    // 23-8: 미션 열기 전 = 입장 N명
    progLabel: room.phase === "start" ? (c.ai ? "대화 끝" : "기사 열어 봄") : readMode ? "다 읽음" : c.ai && room.phase === "real" ? "끝까지 봄" : c.ai && room.phase === "chu" ? "추 끝까지 봄" : room.phase === "da" ? "다시 판단 제출" : `${stepName} 제출`,
    progCount: isStep,
    rows: tvRows(joined, list[1]).sort((a, b) => Boolean(b[4]) - Boolean(a[4])), // 18-2: 「기사 안 봄」 학생을 맨 위로
    action: case3Strip(n, room.phase)
  });
  subscribeTeacher(code);
}

// 요청사항36 36-20 (2026-12-13): 학생이 패드를 쓰는 단계의 수첩 안내말 = 학생이 할 행동 한 줄 (도전 · 단계별)
const NB36_SAY = {
  1: { start: "검색 결과에서 기사를 열어 읽으세요", stop: "지금 드는 솔직한 생각을 고르세요", chu: "다른 정보를 찾을 검색어를 쓰세요", da: "장점 기사까지 읽고 다시 판단하세요" },
  2: { stop: "생각을 골라 글을 올리고, 달린 댓글을 읽어 보세요", chu: "다른 쪽 기사 2개를 골라 읽으세요", da: "내 게시글을 어떻게 할지 고르세요" }, // 요청사항40 40-21: 「끝까지」 뺌 · 요청사항38 38-25 (전: 멈 「내 생각을 고르고 댓글을 읽은 뒤 「추!」를 누르세요」, 추 「기사 2개를 골라 읽고 「다 읽었어요!」를 누르세요」)
  3: { start: "AI와 대화한 뒤 「대화 종료」를 누르세요", stop: "내 생각과 확신을 다시 골라 「확인」을 누르세요", real: "실제 상황을 끝까지 보세요", chu: "AI에게 반대 가능성을 물은 뒤 「대화 종료」를 누르세요", da: "다시 판단을 골라 「확인」을 누르세요", wrap: "질문을 골라 「이대로 질문하기」를 누르세요" }
};

// ----- 활동 3 · 결과 돌아보기 (reflect / core) -----

// 요청사항27 27-26 (2026-11-30): 결과 돌아보기(76 · 83 · 88쪽) = 하늘색 테두리 틀(위 「DIGITAL ESCAPE MISSION」) + 노란 딱지 「선생님과 생각해 보기」 + 질문 두 줄(둘째 줄 노랑). 질문 글은 그대로 (시안 Data/반영 완료/시안_27-26_76쪽 결과 돌아보기.html)
const tvThink = (q1, q2, extra = "") => `<div class="tv-think${q1.length + q2.length > 24 ? " long" : ""}"><span class="tt-em">DIGITAL ESCAPE MISSION</span><div class="tt-dv"><span class="tt-tag">선생님과 생각해 보기</span></div><h2 class="tt-q">${escapeHtml(q1)}<br><b>${escapeHtml(q2)}</b></h2>${extra}</div>`;
// 2026-11-06 (15·16번) 가운데 = 지금 있는 토론 내용(질문 · 핵심 발견), 바 = 상태 · 숫자 · 학생별 목록 · 단계 줄
let tvWrapRung = null; // 요청사항18 18-18: 적용 쪽 알림음을 낸 방 (쪽을 떠나면 null)
async function teacherReflect(code, room, resp, joined) {
  const n = room.current_case;
  const c = cases[n - 1];
  const changes = resp.filter((x) => x.phase === "da_change");
  const judges = resp.filter((x) => x.phase === "da_judgment");
  // 도전 1 · 2 · 3 은 「처음과 비교」가 없으므로 다(da_judgment) 제출 수로 셈 (도전 3 = 쓴 질문)
  const daRows = c?.ai || c?.daChoice || c?.daOptions ? judges : changes;
  const daDone = daRows.length;
  const total = joined.length;
  const allDone = total > 0 && daDone >= total;
  const daOf = Object.fromEntries(daRows.map((x) => [x.nickname, x.answer]));
  const applies = resp.filter((x) => x.phase === "apply"); // 요청사항12 12-10: 도전 3 적용
  const sends = resp.filter((x) => x.phase === "apply_send"); // 요청사항21 21-16: 「이대로 질문하기」를 누름
  let center, stats, rowText = () => "", listTitle = "학생별 다시 판단", reflectRows = null; // reflectRows = 21-14 도전 3 결과 돌아보기 학생별 줄

  let centerHtml = null;
  if (n === 1) {
    // 2026-11-08 요청사항5 · 6 6-3: 결과 돌아보기 = 질문만 → 핵심(core) = 비교 두 줄 + 「검색의 편향」 → 영상(video) → 도전 2
    if (room.phase === "reflect") {
      center = tvThink("왜 검색 결과가", "한쪽으로 치우쳤을까요?"); // 27-26
    } else {
      // 7-9: 핵심 화면은 넓게 쓰도록 위의 질문을 한 줄로
      center = `<div class="teacher-prompt one"><h2>왜 검색 결과가 한쪽으로 치우쳤을까요?</h2></div>
<div class="s1-hint">
  <div><span>처음 검색어</span><b>「${escapeHtml(c.search.q[0])}」</b><i>→</i><em>부작용 기사만</em></div>
  <div><span>추에서 검색어</span><b>「${escapeHtml(c.search.q[1])}」</b><i>→</i><em>장점 기사도 찾아보기!</em></div>
</div>
<div class="core-box s1-core after">
  <div class="tag">핵심 발견</div>
  <h2>검색의 편향</h2>
  <p>검색할 때부터 한 쪽 입장에 치우친 정보를 찾으면<br>확증편향에 갇히기 쉬워요.</p>
</div>`;
    }
    stats = c.daOptions.map((o, i) => [judges.filter((x) => x.answer === String(i)).length, TV_SHORT.da1[i]]);
    rowText = (a) => TV_SHORT.da1[Number(a)] || "";
  } else if (n === 2) {
    const core = room.phase === "core"
      ? `<div class="core-box">
  <div class="tag">핵심 발견</div>
  <h2>생각을 꼭 바꾸어야 하는 것은 아닙니다.</h2>
  <p>내 생각과 맞지 않는 정보까지 살펴본 뒤에도 처음 생각이 더 타당하다고 판단할 수 있습니다.</p>
  <div class="compare">
    <div><b>다른 정보는 보지 않은 채</b><br>“내 생각이 맞아!”</div>
    <div class="arrow">≠</div>
    <div><b>다른 정보까지 충분히 살펴본 뒤</b><br>“그래도 나는 이렇게 판단해.”</div>
  </div>
  <p class="core-line">확증편향에서 벗어나는 것은 생각을 바꾸는 것이 아니라,<br><b>다른 가능성도 살펴본 뒤 다시 판단하는 것</b>입니다.</p>
</div>`
      : "";
    center = core
      ? `<div class="teacher-prompt one"><h2>추가 정보를 확인했는데도 처음과 생각이 같은 학생이 있나요?</h2></div>
${core}` // 7-9: 핵심 화면은 위의 질문을 한 줄로
      : tvThink("추가 정보를 확인했는데도", "처음과 생각이 같은 학생이 있나요?", `<p>그럼 처음 생각과 달라지지 않았으니<br><span class="nowrap">멈.추.다.</span>를 제대로 하지 못한 걸까요?</p>`); // 27-26
    stats = c.daChoice.results.map((o, i) => [judges.filter((x) => x.answer === String(i)).length, o, room.phase === "core" && i === 0 ? "keep" : ""]); // 요청사항21 21-12: 84쪽 핵심 = 「그대로 둠」 노랑
    rowText = (a) => c.daChoice.results[Number(a)] || "";
  } else if (room.phase === "clear") {
    // 모든 도전 완료 페이지 (도전 3 결과 화면과 분리)
    center = `<div class="final-clear big">
  <div class="tag">ALL MISSIONS CLEAR</div>
  <h2>멈·추·다 전략을 모두 사용했습니다!</h2>
  <p>다음 쪽에서 콩이 사건의 결정적 증거(CCTV)가 공개됩니다.</p>
</div>`;
    stats = [[tvCount(daDone, total), "다 제출"]];
    rowText = (a) => c.ai.finalTiny[Number(a)] || "";
  } else {
    // 요청사항11 11-4 · 요청사항12 12-10 · 12-11: 결과 돌아보기 = 우리 반 결과(확신 두 점 + 버전별 한 줄 + 질문) / 핵심 = 확증편향이 담긴 질문 ↔ 멈·추·다로 하는 질문 / 적용(wrap) = 카톡 + 질문 3개 (고른 사람 수 · 정답 표시 없음)
    const a = c.ai;
    const pair = (ph) => resp.filter((x) => x.phase === ph).map((x) => [x.nickname, ...String(x.answer).split("|").map(Number)]);
    const firsts = pair("first").map((x) => x.slice(1));
    const confs = pair("conf2").map((x) => x[2]);
    const verOf = Object.fromEntries(resp.filter((x) => x.phase === "ver").map((x) => [x.nickname, x.answer]));
    if (room.phase === "core") {
      const L = a.lesson;
      center = `<div class="c3-lesson">
  <div class="tag">도전 3 · 핵심</div>
  <h2>${escapeHtml(L.q)}</h2>
  <div class="c3-lesson-row"><div class="c3-lesson-box"><b>${escapeHtml(L.leftTitle)}</b>${L.left.map(c3LessonItem).join("")}${L.leftNote ? `<p class="c3-arrow">→ ${escapeHtml(L.leftNote)}</p>` : ""}</div>
  <div class="c3-lesson-box open"><b>${escapeHtml(L.rightTitle)}</b>${L.right.map(c3LessonItem).join("")}${L.rightNote ? `<p class="c3-arrow">→ ${escapeHtml(L.rightNote)}</p>` : ""}</div></div>
  <p class="core-line">${escapeHtml(L.line)}</p>
</div>`;
    } else if (room.phase === "wrap" && !resp.some((x) => (x.phase === "apply_open" || x.phase === "apply") && joined.some((j) => j.nickname === x.nickname))) {
      // 요청사항18 18-18: 학생 한 명이라도 패드의 알림을 누르기 전에는 메시지를 가림 (메시지 내용이 미리 보이지 않게)
      center = `<div class="c3-noti"><div class="c3-noti-card" aria-hidden="true"><i class="c3-noti-ic"></i><span class="c3-noti-tx"><small>메시지<em>지금</em></small><s></s><s></s></span></div><h2>친구에게 메시지가 왔습니다</h2><p>패드의 알림을 눌러 메시지를 읽고, AI에게 할 질문을 골라 보세요.</p></div>`; // 요청사항37 37-24: 휴대폰 알림 모양(보낸 사람 · 메시지는 회색 줄로 가림 = 18-18) + 안내 두 줄. 판 크기 = 다른 쪽 패드 자리 (css/sx/app.css)
    } else if (room.phase === "wrap") {
      const w = a.apply;
      center = `<div class="c3-wrap">
  <div class="tag">새 메시지 도착!</div>
  <div class="c3-msg"><b>${escapeHtml(w.from)}</b><p>${escapeHtml(w.msg)}</p></div>
  <h2>${escapeHtml(w.q)}</h2>
  <div class="c3-aqs">${w.qs.map((q) => `<p>“${escapeHtml(q)}”</p>`).join("")}</div>
  <p class="sub">${escapeHtml(w.note)}</p>
</div>`;
    } else {
      // 요청사항21 21-14 (2026-11-17): 멈 바로 뒤. 오른쪽 = AI와 대화한 후의 생각(멈에서 낸 생각), 버전별 줄 · 질문 대신 평균 확신에 따른 글 한 줄
      const bar = (label, nn, all) => `<div class="c3-res-row"><span>${escapeHtml(label)}</span><b>${nn}명</b><i style="--w:${all ? Math.round((nn / all) * 100) : 0}%"></i></div>`;
      const sides2 = pair("conf2").map((x) => x[1]);
      const av1 = c3Avg(firsts.map((f) => f[1])), av2 = c3Avg(confs);
      const msg = Number.isFinite(av1) && Number.isFinite(av2) ? (av2 > av1 ? a.reflectUp : a.reflectDown) : "";
      center = `<div class="tv-think res"><span class="tt-em">DIGITAL ESCAPE MISSION</span><div class="c3-result">
  <div class="tag">도전 3 · 우리 반 결과</div>
  <div class="c3-res-grid">
    <div class="c3-res-box"><h3>처음 생각</h3>${a.sideShort.map((o, i) => bar(o, firsts.filter((f) => f[0] === i).length, firsts.length)).join("")}</div>
    <div class="c3-res-box"><h3>${escapeHtml(a.reflectRight)}</h3>${a.sideShort.map((o, i) => bar(o, sides2.filter((s) => s === i).length, sides2.length)).join("")}</div>
  </div>
  <div class="c3-res-avg"><span>우리 반 평균 확신</span><b><em>처음 ${av1}%</em> → <em>AI와 대화한 뒤 ${av2}%</em></b></div>
  ${msg ? `<p class="c3-res-q">${escapeHtml(msg)}</p>` : ""}
</div></div>`; // 27-26: 88쪽도 같은 틀 (안의 우리 반 결과는 그대로)
    }
    stats = a.finalTiny.map((o, i) => [judges.filter((x) => x.answer === String(i)).length, o]);
    rowText = (x) => a.finalTiny[Number(x)] || "";
    if (room.phase === "reflect") {
      // 21-14: 아직 다 전이라 바 = 멈 낸 수 · 평균 확신, 학생별 = 처음 → 대화 뒤
      const p1 = Object.fromEntries(pair("first").map((x) => [x[0], x.slice(1)]));
      const p2 = Object.fromEntries(pair("conf2").map((x) => [x[0], x.slice(1)]));
      const tiny = (f) => (f ? `${a.finalTiny[f[0]] || "—"} ${f[1]}%` : "—");
      stats = [[tvCount(Object.keys(p2).length, total), "멈"], c3AvgCell(Object.values(p1), Object.values(p2))];
      listTitle = "학생별 생각 처음 → 대화 뒤";
      reflectRows = (nk) => (nk in p2 ? [p1[nk] && p1[nk][0] === p2[nk][0] ? `${a.finalTiny[p1[nk][0]] || "—"} ${p1[nk][1]}→${p2[nk][1]}%` : `${tiny(p1[nk])} → ${tiny(p2[nk])}`, false] : ["아직", true]);
    }
  }
  const applyMode = c?.ai && room.phase === "wrap";
  // 요청사항18 18-18: 적용 쪽에 오면 메인 화면에서만 메시지 알림음 한 번 (같은 쪽에서 다시 그릴 때는 안 남, 쪽을 떠나면 deckGo 가 지움)
  if (!applyMode) tvWrapRung = null; // 다른 단계(핵심 · 영상)로 가면 다시 올 때 또 울림
  else if (tvWrapRung !== code && typeof sfx !== "undefined") {
    tvWrapRung = code;
    sfx.play("msg");
  }
  if (applyMode) {
    stats = [[tvCount(applies.length, total), "적용 · 질문 고름"], [tvCount(sends.length, total), "질문 보냄"]]; // 21-16
    listTitle = "학생별 적용";
  }

  // 결과 돌아보기 다음 영상 (도전 1 = 요청사항5 1-15, 도전 3 = 요청사항6 6-8): 가운데 칸 유튜브, 끝 장면에서 멈춤
  const applyLeft = applyMode ? joined.filter((x) => !sends.some((y) => y.nickname === x.nickname)).length : 0; // 21-16: 보낸 학생을 셈
  const flow = case3Flow(code, n, room.phase, { cond: gateCond("도전 3 다", daDone, total), blink: room.phase === "reflect" && n !== 3, dull: (room.phase === "clear" && !allDone) || applyLeft > 0, left: room.phase === "clear" ? total - daDone : applyLeft });
  if (room.phase === "video" && c.video) {
    if (app.querySelector(`.tv-yt[data-yt="${c.video}"] iframe`) || (typeof ytPre !== "undefined" && ytPre?.key === c.video && ytPre.page?.isConnected)) { // 18-5: 미리 불러 둔 재생기(#ytPre)로 재생 중
      // 이미 재생 중 → 다시 그리지 않음 (다시 그리면 영상이 처음부터 다시 나옴)
      tvFlowSet(flow);
      subscribeTeacher(code);
      return;
    }
    centerHtml = `<div class="tv-slide tv-yt" data-yt="${c.video}">${typeof ytMarkup === "function" ? ytMarkup(c.video) : ""}</div>`;
  }

  const applyOf = Object.fromEntries(applies.map((x) => [x.nickname, 1]));
  const sendOf = Object.fromEntries(sends.map((x) => [x.nickname, 1]));
  const openOf = Object.fromEntries(resp.filter((x) => x.phase === "apply_open").map((x) => [x.nickname, 1])); // 18-18 알림을 누름
  const rows = applyMode ? tvRows(joined, (nk) => (nk in sendOf ? ["보냄", false] : nk in applyOf ? ["고름", true] : nk in openOf ? ["메시지 봄", true] : ["아직", true])) : tvRows(joined, reflectRows || ((nk) => (nk in daOf ? [rowText(daOf[nk]), false] : ["아직", true])));
  tvFlowSet(flow);
  app.innerHTML = tvLayout({
    code,
    tag: `도전 ${n} · 결과 돌아보기`,
    center: centerHtml || `<div class="tv-slide html${n === 1 ? " mid" : ""}${room.phase === "reflect" ? " think" : ""}">${center}</div>`,
    top: caseTabs(code, n, room.phase),
    steps: caseSteps(code, n, room.phase), // 40-19: 수첩 아래 멈 · 추 · 다 열기 (지금 단계 = 채운 버튼)
    now: caseNow(room.phase), // 43-3
    nbOff: true, // 43-3: 도전 쪽 = 41-19 수첩 안 버튼 없음
    pad: applyMode && resp.some((x) => (x.phase === "apply_open" || x.phase === "apply") && joined.some((j) => j.nickname === x.nickname)) ? PAD_SHOT["c3-wrap"] : null, // 26-4: 적용 = 알림을 누른 학생이 생기면 그 학생의 화면. 그 전에는 18-18 대로 글만 (알림에 메시지가 보임)
    padCap: "학생 화면 · 적용",
    say: applyMode ? NB36_SAY[3].wrap : "", // 요청사항36 36-20 (전: 「적용 응답 중」)
    head: room.phase === "clear" ? "③ 활동 3 · 모든 도전 완료" : room.phase === "video" ? `③ 활동 3 · 도전 ${n} · 영상` : `③ 활동 3 · 도전 ${n} · ${CASE3_STEP_NAME[room.phase] || "결과 돌아보기"}`,
    status: room.phase === "video" ? "영상 보기" : c?.ai && room.phase === "reflect" ? "결과 돌아보기" : applyMode ? (applyLeft ? `적용 응답 중 · ${applyLeft}명 남음` : "적용 모두 보냄") : allDone ? "다시 판단 모두 제출" : `다시 판단 ${tvCount(daDone, total)}`,
    statusCls: (applyMode ? !applyLeft : allDone && !(c?.ai && room.phase === "reflect")) || room.phase === "video" ? "done" : "",
    stats,
    listTitle,
    progLabel: applyMode ? "질문 보냄" : reflectRows ? "멈 제출" : "다시 판단 제출", // 23-8
    progCount: !["core", "video", "clear"].includes(room.phase), // 25-8: 핵심 · 영상 · 모든 도전 완료 = 낼 것이 없어 고리 없음
    rows,
    action: case3Strip(n, room.phase)
  });
  if (centerHtml && typeof ytStart === "function") ytStart(app.querySelector(".tv-yt .yt-page"), c.video);
  subscribeTeacher(code);
}

// ----- 요청사항36 36-28 (2026-12-13): app4 뒤 쪽 「우리 반은 이렇게 달라졌습니다」 (deck.js classdiff) -----
// 이미 저장되는 학생 답만 셈. TV 에는 숫자만 (학생별 답 없음). 칸마다 처음 · 나중 막대
// 도전 1 판정: 추에서 쓴 검색어(chu)에 반대쪽 낱말(장점 · 좋은 · 효과 · 도움 · 안전 · 필요 · 괜찮 · 보호 · 반대 · 다른 의견 …)이 있거나, 「부작용」과 「없 · 적 · 드물 · 낮」이 함께 있으면 반대쪽 정보를 찾는 검색어
const CD36_OPP = /장점|좋은|좋다|좋아|좋을|이점|효과|도움|안전|필요|괜찮|긍정|효능|맞아야|보호|반대|다른\s*(의견|정보|입장|점|쪽)/;
const cd36Opp = (t) => CD36_OPP.test(t) || (/부작용/.test(t) && /없|적|드물|낮/.test(t));
// 43-8: 도전 3 [바꾸거나 헷갈림, 그대로] = AI와 대화한 뒤(conf2 「쪽|확신」) 고른 쪽과 반대 가능성을 물은 뒤(da_judgment 0 · 1 · 2 헷갈림) 고른 답이 다른 학생 · 같은 학생. 둘 다 낸 학생만 셈
function cd43Moved(conf2, das) {
  const side = Object.fromEntries(conf2.map((x) => [x.nickname, Number(String(x.answer).split("|")[0])]));
  const both = das.filter((x) => x.nickname in side);
  const moved = both.filter((x) => Number(x.answer) !== side[x.nickname]).length;
  return [moved, both.length - moved];
}
// 자체 점검: 그대로(가) · 바꿈(나) · 헷갈림(다) · 멈만 냄(라) · 다만 냄(마) → 바꾸거나 헷갈림 2명, 그대로 1명
console.assert(String(cd43Moved([{ nickname: "가", answer: "0|70" }, { nickname: "나", answer: "1|50" }, { nickname: "다", answer: "0|60" }, { nickname: "라", answer: "1|80" }], [{ nickname: "가", answer: "0" }, { nickname: "나", answer: "0" }, { nickname: "다", answer: "2" }, { nickname: "마", answer: "2" }])) === "2,1", "cd43Moved");
function classDiffMarkup(entry) {
  if (entry !== "classdiff") return null;
  return `<div class="fx-page nav36-cd-page"><div class="nav36-cd"><h2>우리 반은 이렇게 달라졌습니다</h2><div class="nav36-cd-grid"></div><p class="nav36-cd-foot"></p></div></div>`;
}
async function classDiffFill(el) {
  const grid = el.querySelector(".nav36-cd-grid");
  if (!deckCode) {
    grid.innerHTML = `<p class="nav36-cd-none">방이 연결되지 않아 결과를 보일 수 없습니다.</p>`;
    return;
  }
  const [r0, r1, r2, r3] = await Promise.all([0, 1, 2, 3].map((n) => fetchActive(deckCode, n)));
  if (!el.isConnected) return;
  const ph = (r, p) => r.filter((x) => x.phase === p);
  const N = ph(r0, "joined").length;
  const w = (v) => (N ? Math.round((Math.min(v, N) / N) * 100) : 0);
  // 활동 1: 평균 확신(avgConfidence) · 판단을 바꾸거나 보류(verdictChange 의 「선택 변경」 · 「판단 보류」)
  const first = ph(r0, "kongi_judgment"), second = ph(r0, "kongi_judgment2");
  const a1 = avgConfidence(first), a2 = avgConfidence(second); // 42-23: a2 = 판단을 정한 학생만
  const changed = first.filter((f) => { const s = second.find((x) => x.nickname === f.nickname); return s && /^(선택 변경|판단 보류)/.test(verdictChange(f.answer, s.answer)); }).length;
  // 도전 1: 시작 검색어는 모두 같은 한쪽 검색어(처음 0명), 추에서 쓴 검색어
  const c1 = ph(r1, "chu").filter((x) => cd36Opp(String(x.answer || ""))).length;
  // 도전 2: 멈에서 고른 생각과 반대쪽 기사(chuOpposite)를 추에서 1개 이상 고른 학생 (처음 = 멈에서는 내 생각 쪽 게시글만, 0명)
  const stopOf = Object.fromEntries(ph(r2, "stop").map((x) => [x.nickname, Number(x.answer)]));
  const c2 = ph(r2, "chu").filter((x) => String(x.answer).split(",").map(Number).some((i) => cases[1].chuOpposite[stopOf[x.nickname]]?.includes(i))).length;
  // 도전 3 (요청사항43 43-8): 생각을 바꾸거나 헷갈림을 고른 학생 (처음 = AI와 대화한 뒤에는 0명, 작은 글 = 그대로 고른 학생)
  const [moved3, keep3] = cd43Moved(ph(r3, "conf2"), ph(r3, "da_judgment"));
  const bar = (k, label, text, pc) => `<div class="nav36-cd-bar ${k}"><span>${label}</span><i><s style="width:${pc}%"></s></i><b>${text}</b></div>`;
  const box = (title, what, rows, note = "") => `<section class="nav36-cd-box"><h3>${title}</h3><p class="nav36-cd-what">${what}</p>${rows.join("")}${note ? `<p class="nav36-cd-note">${note}</p>` : ""}</section>`;
  grid.innerHTML = [
    box("활동 1 · 첫 수사와 재수사", "평균 확신", [bar("a", "처음 · 첫 수사", a1.replace(" ", ""), parseInt(a1, 10) || 0), bar("b", "나중 · 재수사(판단을 정한 학생)", a2.replace(" ", ""), parseInt(a2, 10) || 0)], `${conf2Lines(conf2Sum(second.map((x) => x.answer))).join("<br>")}<br>판단을 바꾸거나 보류한 학생 <b>${changed}명</b>`), // 요청사항42 42-23: 세 줄 표기
    box("도전 1 · 검색", "반대쪽 정보를 찾는 검색어를 쓴 학생", [bar("a", "처음 · 시작 검색", "0명", 0), bar("b", "나중 · 추 검색", `${c1}명`, w(c1))]),
    box("도전 2 · SNS", "다른 쪽 기사를 고른 학생", [bar("a", "처음 · 멈", "0명", 0), bar("b", "나중 · 추", `${c2}명`, w(c2))]),
    box("도전 3 · AI 대화", "생각을 바꾸거나 헷갈림을 고른 학생", [bar("a", "처음 · AI와 대화한 뒤", "0명", 0), bar("b", "나중 · 반대 가능성을 물은 뒤", `${moved3}명`, w(moved3))], `한쪽 생각을 그대로 고른 학생 <b>${keep3}명</b>`) // 43-8 (전: 제목 「한쪽 생각을 그대로 고른 학생」, 작은 글 = 바꾸거나 헷갈림)
  ].join("");
  el.querySelector(".nav36-cd-foot").textContent = `입장한 학생 ${N}명 기준입니다.`;
}

// 2026-11-07 요청사항4 53번: 오른쪽 바 학생 목록 글씨 자동 맞춤 — 칸을 넘치는 글이 있으면 0.5px 씩 줄임(한 줄 13px 까지),
// 그래도 넘치면 두 줄로 쓰고 필요하면 11px 까지 더 줄임. 교사 화면이 새로 그려질 때와 창 크기가 바뀔 때마다 다시 맞춤
function tvFit() {
  document.querySelectorAll(".tv-list-grid").forEach((g) => {
    g.classList.remove("wrap", "c3");
    g.style.removeProperty("--tv-fs");
    g.style.removeProperty("grid-auto-rows");
    const all = [...g.querySelectorAll(".tv-row span")];
    if (!all.length) return;
    const spans = all.filter((s) => !s.classList.contains("cut")); // 15-9: 학생이 쓴 글(cut)은 한 줄 「…」 그대로, 글자 맞춤에서 뺌
    // 2026-11-11 요청사항10 10-20: 칸보다 길면 스크롤 대신 줄 높이 · 글자를 줄이고, 줄이 22px 보다 낮아지면 세 열로
    if (g.scrollHeight > g.clientHeight + 1) {
      const rowH = (cols) => Math.floor((g.clientHeight - 5 * (Math.ceil(all.length / cols) - 1)) / Math.ceil(all.length / cols));
      let h = rowH(2);
      if (h < 22) {
        g.classList.add("c3");
        h = rowH(3);
      }
      h = Math.max(16, h);
      g.style.gridAutoRows = `${h}px`;
      const fs0 = Math.min(parseFloat(getComputedStyle(all[0]).fontSize), h * 0.62);
      g.style.setProperty("--tv-fs", `${fs0}px`);
      for (let fs = fs0; fs > 10 && spans.some((s) => s.scrollWidth > s.clientWidth + 1); fs -= 0.5) g.style.setProperty("--tv-fs", `${fs}px`);
      return; // 높이를 맞춘 목록은 두 줄(wrap)로 바꾸지 않음 (넘치는 글은 … 으로)
    }
    const over = () => spans.some((s) => s.scrollWidth > s.clientWidth + 1 || s.scrollHeight > s.clientHeight + 3);
    let fs = parseFloat(getComputedStyle(all[0]).fontSize);
    const shrink = (min) => {
      while (over() && fs > min) {
        fs -= 0.5;
        g.style.setProperty("--tv-fs", `${fs}px`);
      }
    };
    shrink(13); // 한 줄로 13px 까지
    if (!over()) return;
    g.classList.add("wrap"); // 두 줄로
    shrink(11); // 두 줄로도 넘치면 11px 까지
  });
}
// 2026-11-10 요청사항7 7-9: 가운데 글자 칸(.tv-slide.html)은 스크롤 없이 칸 안에 다 들어가게 크기를 맞춤 (작으면 키우고 넘치면 줄임, 0.55 ~ 1.5배)
// 내용을 .tv-fit 로 감싸 zoom 을 바꿔 가며 칸에 꼭 맞는 가장 큰 배율을 찾음. 그래도 넘치면(0.55배) 칸 안 스크롤은 그대로 남음
function tvCenterFit() {
  document.querySelectorAll(".tv-stage .tv-slide.html:not(.think)").forEach((el) => { // 27-26: 결과 돌아보기 틀(think)은 CSS 로 크기를 정함
    let inner = el.firstElementChild;
    if (!inner || !inner.classList.contains("tv-fit") || el.children.length > 1) {
      inner = document.createElement("div");
      inner.className = "tv-fit";
      inner.append(...el.childNodes);
      el.append(inner);
    }
    const fits = () => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1;
    el.style.overflow = "hidden"; // 재는 동안 스크롤 막대가 생겼다 없어지며 줄바꿈이 달라지지 않게
    let lo = 0.55, hi = 1.5;
    inner.style.zoom = hi;
    if (!fits()) {
      for (let k = 0; k < 10; k++) {
        const mid = (lo + hi) / 2;
        inner.style.zoom = mid;
        if (fits()) lo = mid;
        else hi = mid;
      }
      inner.style.zoom = lo * 0.98; // 조금 여유
    }
    el.style.overflow = "";
  });
}
let tvFitRaf = 0;
const tvFitSoon = () => {
  cancelAnimationFrame(tvFitRaf);
  tvFitRaf = requestAnimationFrame(() => {
    tvFit();
    tvCenterFit();
  });
};
new MutationObserver(tvFitSoon).observe(app, { childList: true, subtree: true });
window.addEventListener("resize", tvFitSoon);

// ----- 2026-11-07 요청사항4 56번 (다시): 웹앱 쪽 좌우 ◀ ▶ 의 수업 흐름 (deck.js deckAppSide) -----
// ▶ = 오른쪽 바의 다음 단계 버튼과 같은 동작(같은 확인 창). ◀ = 되돌릴 수 있는 곳만 앞 단계로, 되돌릴 수 없으면 안내 창
let tvFlow = null;
function tvFlowSet(o) {
  tvFlow = tvDeckOn() ? { entry: deckEntry(), ...o } : null;
  if (typeof deckSidesSync === "function") deckSidesSync();
}
// 요청사항41 41-19: 수첩 안 「아직 안 낸 학생이 있어도 다음으로 넘어가기」 = ▶ 와 같은 곳으로, 확인 창 없이 (force · 없으면 ▶ 와 같음)
function tvForceNext() {
  const f = tvFlow?.entry === deckEntry() ? tvFlow : null;
  if (!f || document.getElementById("uiConfirm")) return;
  (f.force || f.next)?.();
}
// 요청사항16 16-1: 1차 수사 · 재수사 · 재수사 결과 입력에서 ◀ = 앞 쪽. 아직 안 낸 학생이 있을 때만 창
// 요청사항20 20-16 (2026-11-15): 앞 쪽으로 가면 학생 패드도 앞 쪽의 화면 (낸 답은 그대로, 내지 않고 입력하던 것만 사라짐). 예전 「보기만 · 학생 패드는 기다림」 화면(teacherView)은 없앰
const tvIrrevBack = (pending) => async () => {
  if (pending > 0 && !(await uiConfirm(`아직 ${pending}명이 내지 않았습니다.\n앞 쪽으로 가면 학생 패드도 앞 쪽 화면으로 바뀌고, 내지 않고 입력하던 내용은 사라집니다.`, "앞 쪽으로", "취소"))) return;
  deckGo(deckIndex - 1);
};
// 요청사항27 27-1 (2026-11-30): 39쪽 그림(t39a)에서 ◀ = 38쪽 첫 영상 고르기. 예전 1차 수사 쪽의 ◀ 와 같은 확인 (아직 1차 판단을 내지 않은 학생이 있으면)
async function tvBackFromT39a() {
  let pending = 0;
  if (deckCode) {
    const resp = await fetchActive(deckCode, 0);
    pending = resp.filter((x) => x.phase === "joined").length - resp.filter((x) => x.phase === "kongi_judgment").length;
  }
  return tvIrrevBack(pending)();
}
// 다음 쪽으로 (아직 안 낸 학생이 있으면 확인 창 첫 줄에 인원)
const tvNextPage = (cond) => () => deckLeave(deckIndex + 1, cond && !cond.done ? cond.total - cond.submitted : 0, cond?.what || "");
const tvPrevPage = () => deckLeave(deckIndex - 1);
// 2026-11-11 요청사항10 10-15 · 10-18: ▶ 옆 설명(tip · sub) + 아직 곤란하면 흐림(dull), 아니면 빛남 (deck.js deckSidesSync)
const tvNextTip = () => `다음 쪽 · ${deckIndex + 2}쪽`;
const tvGate = (cond, verb = "제출하지 않았습니다") => ({ force: () => deckLeave(deckIndex + 1) /* 41-19: 안 낸 학생 수 없이 = 확인 창 없이 다음 쪽 */, dull: !cond.done, tip: tvNextTip(), sub: cond.done ? "" : cond.total ? `아직 ${cond.total - cond.submitted}명이 ${verb}` : "아직 입장한 학생이 없습니다" });
// 활동 3 한 단계: 도전 n 의 phase 로
async function setCasePhase(code, n, phase) {
  await updateRoom(code, { current_case: n, phase, extra_open: false });
  teacher(code);
}
// 활동 3 흐름: 도전마다 소개 → 멈 → 추 → 다 → 결과 돌아보기 (→ 핵심 → 영상) → 다음 도전 / 도전 3 → 모든 도전 완료 → 다음 쪽
// 도전 1 (요청사항5 · 6): 소개 → 시작 → 멈 → 추 → 다 → 결과 돌아보기 → 핵심 → 영상 → 도전 2
// 도전 2: … → 결과 돌아보기 → 핵심 → 도전 3. 도전 3 (요청사항6 6-8 · 요청사항8 8-1): … → 결과 돌아보기 → 영상 → 모든 도전 완료 → 다음 쪽
const CASE3_STEP_NAME = { intro: "소개", start: "시작", stop: "멈", real: "실제 상황", chu: "추", da: "다", reflect: "결과 돌아보기", core: "핵심", wrap: "적용", video: "영상", clear: "모든 도전 완료" };
function case3Steps(n) {
  const c = cases[n - 1] || {};
  if (c.ai) return ["intro", "start", "stop", "reflect", "real", "chu", "da", "core", "wrap", ...(c.video ? ["video"] : [])]; // 요청사항21 21-14 (2026-11-17): 도전 3 결과 돌아보기 = 멈 바로 뒤 (deck.js APP3_STEPS 와 같게)
  return ["intro", ...(c.search ? ["start"] : []), "stop", "chu", "da", "reflect", ...(c.search || n === 2 ? ["core"] : []), ...(c.video ? ["video"] : [])]; // 도전 3 (요청사항11 11-1): 시작 · 핵심 · 마무리
}
// 2026-11-10 요청사항9 9-1: 오른쪽 바 맨 아래 = 누를 수 없는 단계 줄(지금 단계 강조) + 「▶ 다음 · ○」 (도전 끝 = 다음 도전, 맨 끝 = 다음 쪽 번호)
function case3Strip(n, phase) {
  const steps = [...case3Steps(n), ...(n === cases.length ? ["clear"] : [])];
  const i = steps.indexOf(phase);
  // 10-15: 「▶ 다음 · ○」 한 줄은 바 맨 아래 ▶ 설명(tvTipHtml)이 대신함
  // 요청사항13 13-29: 줄을 단계 묶음마다 나눔 (소개 · 시작 / 멈 · 추 · 다 / 결과 돌아보기 뒤)
  const chip = (k) => `<span class="tv-st${k === phase ? " now" : ""}${Math.abs(steps.indexOf(k) - i) <= 1 ? " near" : ""}">${CASE3_STEP_NAME[k]}</span>`; // 24-4: near = 띠가 좁을 때 남는 단계 (지금과 앞뒤)
  const mid = ["stop", "real", "chu", "da", ...(cases[n - 1]?.ai ? ["reflect"] : [])]; // 21-14: 도전 3 결과 돌아보기는 멈 · 추 · 다 묶음 안
  const groups = [steps.filter((k) => ["intro", "start"].includes(k)), steps.filter((k) => mid.includes(k)), steps.filter((k) => !["intro", "start", ...mid].includes(k))].filter((g) => g.length);
  return `<div class="tv-strip">${groups.map((g, i) => `<div class="tv-sg">${g.map(chip).join("<i>›</i>")}</div>`).join("")}</div>`;
}
// 2026-11-10 요청사항9 9-2 · 요청사항8 8-1: 아직 안 낸 학생이 있을 때 ▶ → 확인 창 [취소] [열기]. 그 밖의 넘김과 ◀ 는 창 없이
function case3Warn(n, phase, left, to) { // to = 38-24 단계 버튼으로 여는 단계 (없으면 다음 단계)
  if (!(left > 0)) return "";
  const c = cases[n - 1] || {};
  const who = `아직 ${left}명이`;
  // 요청사항21 21-14: 다음 단계 이름은 단계 차례에서 (도전 3 멈 다음 = 결과 돌아보기, 다 다음 = 핵심)
  const nx = to ? CASE3_STEP_NAME[to] : case3NextName(n, phase);
  const nxo = nx + ((nx.charCodeAt(nx.length - 1) - 0xac00) % 28 ? "을" : "를");
  if (n === 2 && phase === "chu" && c.resources) return `${who} 읽는 중입니다.\n그래도 ${nxo} 열까요?`; // 요청사항21 21-11
  if (phase === "start") return c.ai ? `${who} AI와 대화를 끝내지 않았습니다.\n그래도 ${nxo} 열까요?\n끝내지 않은 학생은 남은 대화를 건너뜁니다.` : `${who} 기사를 보지 않았습니다.\n그래도 ${nxo} 열까요?\n안 본 학생은 기사를 건너뜁니다.`;
  if (phase === "stop") {
    if (c.post) return `${who} 「추!」를 누르지 않았습니다.\n그래도 ${nxo} 열까요?`;
    return `${who} 멈을 내지 않았습니다.\n그래도 ${nxo} 열까요?\n안 낸 학생은 멈을 건너뜁니다.`;
  }
  if (phase === "chu") return c.ai ? `${who} 추를 끝까지 하지 않았습니다.\n그래도 ${nxo} 열까요?\n끝내지 않은 학생은 추를 건너뜁니다.` : `${who} 추를 내지 않았습니다.\n그래도 ${nxo} 열까요?\n안 낸 학생은 추를 건너뜁니다.`;
  if (phase === "da") return `${who} 다를 내지 않았습니다.\n그래도 ${nxo} 열까요?\n안 낸 학생은 다를 건너뜁니다.`;
  if (phase === "real") return `${who} 실제 상황을 끝까지 보지 않았습니다.\n그래도 ${nxo} 열까요?\n안 본 학생은 실제 상황을 건너뜁니다.`; // 요청사항12 12-7
  if (phase === "wrap" && c.ai) return `${who} 질문을 보내지 않았습니다.\n그래도 영상을 열까요?`; // 12-10 적용 · 21-16 「이대로 질문하기」
  return "";
}
// o: { cond(모든 도전 완료 → 다음 쪽 확인 창 인원), left(지금 단계에서 아직 안 낸 학생 수), glow(▶ 빛남), blink(▶ 밝은 하늘색으로 깜빡임 · 7-9 · 14-22) }
function case3Flow(code, n, phase, o = {}) {
  const steps = case3Steps(n);
  const last = (k) => case3Steps(k).slice(-1)[0];
  const i = steps.indexOf(phase);
  let next;
  if (phase === "clear") next = tvNextPage(o.cond);
  else if (i >= 0 && i < steps.length - 1) next = () => setPhase(code, steps[i + 1]);
  else if (n === cases.length) next = () => setPhase(code, "clear");
  else next = tvDeckOn() ? () => deckLeave(deckIndex + 1) : () => nextCase(code, n + 1); // 36-25: 뷰어에서는 다음 도전 첫 쪽(chNpre, 학생 패드 기다림) → 그 뒤 ▶ 로 소개
  const warn = phase === "clear" ? "" : case3Warn(n, phase, o.left);
  const force = next; // 41-19: 확인 창 없는 다음 (수첩 안 어두운 버튼)
  if (warn) {
    const go = next;
    next = async () => {
      if (await uiConfirm(warn, "열기", "취소")) go();
    };
  }
  let prev;
  if (phase === "clear") prev = () => setPhase(code, last(n));
  else if (i > 0) prev = () => setPhase(code, steps[i - 1]);
  else if (n > 1 && !tvDeckOn()) prev = () => setCasePhase(code, n - 1, last(n - 1)); // 도전 n 소개 → 앞 도전의 마지막 단계 (36-25: 뷰어에서는 앞 쪽 = 도전 첫 쪽)
  else prev = tvPrevPage;
  const nm = case3NextName(n, phase);
  const toVideo = steps[i + 1] === "video"; // 요청사항21 21-9: 다음 단계가 영상이면 ▶ 옆 「영상으로 알아보기」 (77쪽 · 93쪽)
  return { force, left: o.left /* 38-24 */, next, prev, dull: Boolean(o.dull), blink: Boolean(o.blink), tip: toVideo ? "영상으로 알아보기" : `다음 · ${nm}${tvDeckOn() && !nm.endsWith("쪽") ? ` · ${deckIndex + 2}쪽` : ""}`, sub: o.sub ?? (o.dull && o.left > 0 ? `아직 ${o.left}명 남음` : "") }; // 16-1: 「다음 · 멈 · 71쪽」 · o.sub = 21-11 등 따로 쓴 글
}
// 핵심 칸 한 줄: [멈·추·다 표시(없으면 ""), 글, 따옴표 예(있으면)]
// [단계, 큰 글, 예시들, 작은 글] (작은 글 = 요청사항18 18-17 멈 「한쪽으로만 쏠려 있지 않은지…」)
const c3LessonItem = ([k, x, qs, small]) => `<div class="c3-li">${k ? `<span class="c3-step">${k}</span>` : `<span class="c3-dot"></span>`}<div>${x ? `<p class="c3-lq">${escapeHtml(x)}</p>` : ""}${small ? `<p class="c3-lsmall">${escapeHtml(small)}</p>` : ""}${(qs || []).map((q) => `<p class="c3-quote">${escapeHtml(q)}</p>`).join("")}</div></div>`;
// 오른쪽 바 평균 확신 칸: 처음 → 대화 뒤 ([쪽, 확신] 목록 두 개)
const c3AvgCell = (firsts, conf2s) => [`<span class="tv-avg">${c3Avg(firsts.map((f) => f[1]))}% → ${c3Avg(conf2s.map((f) => f[1]))}%</span>`, "평균 확신 처음 → 대화 뒤"];
// 12-11 결과 돌아보기 버전별 한 줄 (처음 생각 기준): firsts = [번호, 쪽, 확신]
function c3VerLine(a, firsts, verOf) {
  const part = (v, side) => {
    const seen = firsts.filter((f) => verOf[f[0]] === String(v));
    return `버전 ${v ? "B" : "A"}를 본 <b>${seen.length}명</b> 가운데 <b>${seen.filter((f) => f[1] === side).length}명</b>이 ‘${escapeHtml(a.sideShort[side])}’`;
  };
  const lines = [part(0, 0), part(1, 1)].filter((_, v) => firsts.some((f) => verOf[f[0]] === String(v))); // 27-30: 모두 버전 A 라 「버전 B를 본 0명」 줄은 뺌
  return `처음 생각<br>${(lines.length ? lines : [part(0, 0)]).join("<br>")}`;
}
// 평균 (반올림, 값이 없으면 —)
const c3Avg = (arr) => {
  const v = arr.filter((x) => Number.isFinite(x));
  return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : "—";
};
function case3NextName(n, phase) {
  const steps = [...case3Steps(n), ...(n === cases.length ? ["clear"] : [])];
  const i = steps.indexOf(phase);
  return i >= 0 && i < steps.length - 1 ? CASE3_STEP_NAME[steps[i + 1]] : n < cases.length ? `도전 ${n + 1}` : tvDeckOn() ? `${deckIndex + 2}쪽` : "다음 쪽";
}
