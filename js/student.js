// =====================================================================
// student.js · 학생 화면
// - 입장(방 코드 + 학생 번호 1∼40) → 활동 1(KONGI VIDEO) → 활동 2(재수사) → 활동 3(사례 3개 멈·추·다) → ④
// - 학생 이름(nickname)은 "N번". responses 행은 (방 코드, N번) 기준
// - rooms.current_case: 0 = 활동 1, 4 = 활동 2, 1∼3 = 활동 3 사례 번호, 5 = ④
// - Rev.1: 입장 기록 → responses phase "joined" (answer "1"). 활동 1 은 rooms.phase "pick"(첫 영상 고르기, 교사가 시작) → "activity1"(재생) 두 단계
// =====================================================================

// ----- 입장 -----

const STUDENT_MAX = 40;
const JOIN_PHASE = "joined";

// 같은 기기에 저장된 입장 정보 (방 코드, N번). 방이 아직 있으면 돌려주고, 없으면 지움
async function savedStudent() {
  const code = localStorage.getItem("student_room") || "";
  const nick = localStorage.getItem("student_nick") || "";
  if (!/^\d{4}$/.test(code) || !/^\d+번$/.test(nick)) return null;
  if (await findRoom(code)) return { code, nick };
  localStorage.removeItem("student_room");
  localStorage.removeItem("student_nick");
  return null;
}

async function studentJoin(moved = false) {
  if (needConfig()) return;
  // QR 로 들어왔으면 주소의 code 가 방 코드
  const raw = moved ? "" : new URLSearchParams(location.search).get("code") || ""; // 25-4: 방이 바뀌면 새 코드를 넣는 칸
  const preset = /^\d{4}$/.test(raw) ? raw : "";
  const saved = await savedStudent();

  // 같은 기기에 입장 기록이 있어도 바로 복귀하지 않고 입장 화면 맨 위에 "N번으로 계속하기"를 띄움
  // (한 기기로 여러 학생이 들어오거나 교사가 테스트할 때 다른 번호를 고를 수 있어야 함)

  // 2026-11-06 (요청사항_메인 14번 「미리 입장」): 활동 1 전(ready)이나 교사가 슬라이드로 나가 있을 때(waiting)에도 번호를 먼저 고를 수 있음.
  // 번호를 고르면 student() 가 대기 화면(「선생님 화면을 보세요」)을 띄우고, 활동이 열리면 저절로 바뀜
  // (Rev.1 에서는 이때 번호 고르기 없이 대기 화면만 보였음)

  // 이미 이 방에 들어온 번호는 표시만 (다른 기기로 다시 들어오는 본인은 그 번호를 그대로 고르면 됨)
  const joinedNicks = preset ? new Set((await fetchResponses(preset, 0, JOIN_PHASE)).map((x) => x.nickname)) : new Set();
  const numberButtons = Array.from({ length: STUDENT_MAX }, (_, i) => {
    const nick = `${i + 1}번`;
    const used = joinedNicks.has(nick);
    return `<button class="group-btn${used ? " used" : ""}" data-group="${i + 1}" onclick="pickGroup(this)" title="${used ? "이미 입장한 번호" : ""}">${i + 1}번${used ? `<i class="used-dot" aria-label="입장함"></i>` : ""}</button>`;
  }).join("");
  // QR 로 온 경우 방 코드는 표시만, 주소로 직접 온 경우에만 입력란
  // 요청사항23 23-1 (2026-11-19): 그 아래 「현재 N명 입장했습니다.」 (주소로 온 경우 = 4자리를 다 넣으면 「방 0000 · 」 를 붙여)
  const codeBlock = preset
    ? `<button type="button" class="code-fixed" onclick="joinCodeEdit()" title="눌러서 다른 방 코드를 넣습니다"><span class="sub">방 코드</span><b class="code">${escapeHtml(preset)}</b></button><input type="hidden" id="roomCode" value="${preset}"><p class="join-count" id="joinCount"></p>`
    : `<label>선생님 화면의 방 코드 4자리를 입력하세요.</label>
  <input id="roomCode" maxlength="4" inputmode="numeric" placeholder="0000" style="margin:12px 0" oninput="joinCodeInput(this)">
  <p class="join-count" id="joinCount" hidden></p>`;
  // 같은 기기에 입장 기록이 있으면(QR 로 왔을 때는 같은 방일 때만) "N번으로 계속하기"
  const resume = !moved && saved && (!preset || saved.code === preset)
    ? `<button class="btn green full resume-btn" onclick="student('${saved.code}','${escapeJs(saved.nick)}')">${escapeHtml(saved.nick)}으로 계속하기${preset ? "" : ` (방 ${saved.code})`}</button><p class="sub resume-hint">다른 학생이면 아래에서 자기 번호를 고르세요.</p>`
    : "";
  app.innerHTML = `<div class="brand">STUDENT ACCESS</div>
<h1 class="title">수사실 입장</h1>
<div class="panel">
  ${moved ? `<p class="join-moved">${ROOM_MOVED_TEXT}</p>` : ""}
  ${resume}
  ${codeBlock}
  <label>내 번호를 선택하세요.</label>
  <p class="join-warn">자신의 번호로 입장해 주세요. 그렇지 않으면 지금까지의 수사 결과를 모두 잃게 됩니다.</p>
  <div class="group-grid student-grid">${numberButtons}</div>
  <input type="hidden" id="groupNo">
  <button class="btn" onclick="joinNow()">입장</button>
</div>`; // 요청사항39 39-1: 맨 아래 「← 돌아가기」 지움
  if (preset) joinCountWatch(preset, "joinCount");
}

// 요청사항29 29-26 (2026-12-03): 「방 코드」 글이나 숫자를 누르면 방 코드 칸 (주소의 코드를 빼고 입장 화면을 다시 그림)
function joinCodeEdit() {
  history.replaceState(null, "", "?role=student");
  studentJoin();
}

// 23-1: 주소와 방 코드로 들어온 학생. 4자리를 다 넣으면 그 방 인원과 「이미 입장한 번호」 (오타로 다른 반의 방에 들어가지 않게)
const JOIN_NO_ROOM = "없는 방 코드입니다. 선생님 화면의 방 코드를 다시 확인하세요.";
async function joinCodeInput(el) {
  const code = el.value.replace(/\D/g, "").slice(0, 4);
  if (el.value !== code) el.value = code;
  const box = document.getElementById("joinCount");
  joinCountStop("joinCount");
  joinMarkUsed(new Set());
  box.hidden = code.length < 4;
  box.classList.remove("bad");
  box.textContent = "";
  if (code.length < 4) return;
  const room = await findRoom(code);
  if (el.value !== code) return; // 그사이 고침
  if (!room || room.phase === ROOM_MOVED) {
    box.classList.add("bad");
    box.textContent = JOIN_NO_ROOM;
    return;
  }
  joinCountWatch(code, "joinCount", `방 ${code} · `);
  const used = new Set((await fetchResponses(code, 0, JOIN_PHASE)).map((x) => x.nickname));
  if (el.value === code) joinMarkUsed(used);
}
function joinMarkUsed(used) {
  document.querySelectorAll(".student-grid .group-btn").forEach((b) => {
    const on = used.has(`${b.dataset.group}번`);
    b.classList.toggle("used", on);
    b.title = on ? "이미 입장한 번호" : "";
    b.querySelector(".used-dot")?.remove();
    if (on) b.insertAdjacentHTML("beforeend", `<i class="used-dot" aria-label="입장함"></i>`);
  });
}

// 대기 화면: 활동 1 전(ready) · 교사가 슬라이드로 나가 있는 동안(waiting)
// 요청사항10 10-5 (2026-11-11): 새로 고침을 하지 말라는 안내 = 들어온 직후 창 한 번(joinNow) + 기다림 화면 아래 작은 글씨 한 줄
const NO_REFRESH = "수업이 끝날 때까지 새로 고침을 누르지 마세요.";
// 요청사항19 19-8 (2026-11-15): 큰 제목 = 다음 안내 기다리기, 새로고침 · 뒤로가기 안내는 아래 작은 글 (17-19 와 자리를 맞바꿈)
// 요청사항26 26-2 (2026-11-22): 시안(Data/시안_학생 기다림 화면.html)대로 세 줄 · 화면 한가운데. 큰 글 / 중간 흰 글(입장 직후만) / 가는 선 아래 옅은 글
const WAIT_TITLE = "선생님의 다음 안내를 기다려 주세요.";
const WAIT_NOTE = "새로고침이나 뒤로가기를 누르면 다시 들어와야 합니다.";
const WAIT_TITLE_LOBBY = "수사실에 입장하셨습니다."; // 입장 직후 (방이 ready = 활동 1 전)
function waitingScreen(sub, lobby) {
  return `<div class="panel pause-screen wait26"><h1>${lobby ? WAIT_TITLE_LOBBY : WAIT_TITLE}</h1>${sub ? `<p class="w-mid">${sub}</p>` : ""}<p class="w-note">${WAIT_NOTE}</p></div>`;
}

// 입장 전 대기: rooms 가 바뀌면(① 도착) 입장 화면을 다시 판단
function subscribeJoin(code) {
  if (studentChannel) sb.removeChannel(studentChannel);
  studentChannel = sb
    .channel("j-" + code + "-" + Math.random())
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `code=eq.${code}` }, () => studentJoin())
    .subscribe();
}

function pickGroup(el) {
  document.querySelectorAll(".group-btn").forEach((x) => x.classList.remove("selected"));
  el.classList.add("selected");
  document.getElementById("groupNo").value = el.dataset.group;
}

async function joinNow() {
  const code = document.getElementById("roomCode").value.trim();
  const group = document.getElementById("groupNo").value;
  if (!group) {
    alert("내 번호를 선택해 주세요.");
    return;
  }
  const nick = `${group}번`;
  const room = await findRoom(code);
  if (!room || room.phase === ROOM_MOVED) {
    alert(JOIN_NO_ROOM); // 23-1 · 25-4: 바뀌기 전 방 = 없는 방
    return;
  }
  joinCountStop("joinCount");
  localStorage.setItem("student_room", code);
  localStorage.setItem("student_nick", nick);
  await saveAnswer(code, nick, 0, JOIN_PHASE, "1");
  await student(code, nick);
  uiAlert(NO_REFRESH); // 10-5
}

// ----- 라우팅: 방 상태에 따라 활동 화면 선택 -----

async function student(code, nick) {
  const room = await fetchRoom(code);
  if (!room) {
    home();
    return;
  }
  if (room.phase === ROOM_MOVED && !window.VIEW_ONLY) return studentMoved();
  studentRoomKey = roomKey(room);
  studentExtraSeen = Boolean(room.extra_open);
  if (room.phase === "waiting" || room.phase === "ready") {
    app.innerHTML = waitingScreen(room.phase === "ready" ? "수업이 시작되면 이 화면이 자동으로 바뀝니다." : undefined, room.phase === "ready");
    subscribeStudent(code, nick);
    return;
  }
  // 보기 전용(보조 화면): 원본 학생이 기록한 "지금 보는 화면"이 있으면 그 화면을 그대로 그림
  if (window.VIEW_ONLY && (await replayScreen(code, nick, room))) return;
  if (room.current_case === 0) return studentActivity1(code, nick, room);
  if (room.current_case === 4) return studentActivity2(code, nick, room);
  if (room.current_case === 5) return studentActivity4(code, nick);
  return studentActivity3(code, nick, room);
}

// 25-4: 메인 화면이 「새 방」을 만듦 → 옛 방 연결을 끊고 입장 화면(새 방 코드 칸 · 번호 다시 고르기). 주소의 옛 코드도 뺌
function studentMoved() {
  studentCtx = null;
  fsGateSync();
  clearInterval(studentPoll);
  if (studentChannel) sb.removeChannel(studentChannel);
  studentChannel = null;
  history.replaceState(null, "", "?role=student");
  studentJoin(true);
}

// Rev.1 · 보기 전용 복제: responses phase "screen" 기록을 현재 활동에 맞게 재생. 맞는 기록이 없으면 false (기본 라우팅)
async function replayScreen(code, nick, room) {
  const row = await fetchAnswer(code, nick, 0, SCREEN_PHASE);
  if (!row?.answer) return false;
  const [kind, a, b] = row.answer.split("|");
  const c = room.current_case;
  const okMode = (mode) => (c === 0 && mode === "act1") || (c === 4 && mode === "act2") || (c === 5 && mode === "act4");
  if (kind === "lobby" && okMode(a)) {
    await feedLobby(a, code, nick, { pick: b === "1" && room.phase === "pick" });
  } else if (kind === "review" && c === 0) {
    await feedReview(code, nick);
  } else if (kind === "watch" && a === "review" && c === 0 && feedItems[Number(b)]) {
    await feedWatch(Number(b), "review", code, nick);
  } else if (kind === "watch" && okMode(a) && feedItems[Number(b)]) {
    await feedWatch(Number(b), a, code, nick);
  } else if (kind === "judgment" && ((c === 0 && a === "1") || (c === 4 && a === "2"))) {
    await feedJudgment(code, nick, Number(a), { edit: b === "edit" });
  } else if (kind === "reflect2" && c === 4) {
    await feedJudgment(code, nick, 2); // 요청사항42 42-23: 질문지 화면 없앰 (예전 기록은 2차 판단으로)
  } else if (kind === "reflect4" && c === 5) {
    await feedReflect4(code, nick);
  } else if (kind === "reflect4done" && c === 5) {
    await reflect4Done(code, nick);
  } else if (kind === "watch" && a === "algo" && c === 4) {
    await studentAlgo(code, nick, room.phase === "algo");
  } else if (kind === "algo" && c === 4 && ALGO_STEPS.includes(a)) {
    await algoSettings(a, code, nick);
  } else if ((kind === "mtd2" || kind === "mtd2pre") && c === 4) {
    await studentActivity2(code, nick, room);
  } else if (kind === "mtd4" && c === 5) {
    await studentActivity4(code, nick);
  } else {
    return false;
  }
  subscribeStudent(code, nick);
  return true;
}

// rooms 가 바뀌면: 활동·단계가 바뀐 경우(교사가 단계 전환)만 학생 화면을 새로 그림
// 활동·단계는 그대로이고 "2차 판단 열림"(extra_open)만 바뀐 경우 (요청사항2 38번, 교사 「영상 수사 종료하고 결과 입력하기」)
//  - 결과를 입력하던 학생(질문지·2차 판단 화면, 고치는 중 포함): 그대로 두고, 내고 나면 기다림 창
//  - 결과를 이미 낸 학생: 내 답 화면 + 버튼 없는 기다림 창 (영상 다시 보기 · 답 고치기 막힘, 다시 보던 영상도 멈춤)
//  - 영상을 보던 학생: 영상을 멈추고 바로 입력 화면으로 (feed.js maybeAdvanceAct2)
let studentChannel = null;
let studentRoomKey = null;
const roomKey = (room) => `${room.current_case}|${room.phase}`;

async function onStudentRoomChange(code, nick) {
  const room = await fetchRoom(code);
  const wasOpen = studentExtraSeen;
  if (room) studentExtraSeen = Boolean(room.extra_open);
  // 요청사항20 20-16: 메인 화면이 결과 입력(69쪽)에서 재수사(68쪽)로 돌아오면 입력 화면 · 「재수사가 끝났습니다」 창을 걷고 재수사 화면으로 (낸 답은 그대로)
  if (room && !window.VIEW_ONLY && wasOpen && !room.extra_open && room.current_case === 4) return student(code, nick);
  // 요청사항4 58번: 설정 화면에서 기록을 끄던 학생은 재수사가 시작돼도 그대로 (끝내고 「영상 화면으로 돌아가기」를 누르면 재수사)
  if (room && !window.VIEW_ONLY && studentRoomKey === "4|algo" && roomKey(room) === "4|activity2" && app.querySelector(".algo-set")) {
    studentRoomKey = roomKey(room);
    return;
  }
  if (!room || window.VIEW_ONLY || roomKey(room) !== studentRoomKey) return student(code, nick);
  if (room.current_case !== 4 || room.phase !== "activity2") return; // 20-16: 슬라이드 쪽(기다림)에서는 결과 입력 열림이 남아 있어도 입력 화면으로 넘기지 않음
  if (app.querySelector(".act2-input")) return;
  const video = app.querySelector(".main-video video");
  if (video && !video.paused && !video.ended) {
    if (!room.extra_open) return;
    video.pause();
  }
  await maybeAdvanceAct2(code, nick);
}

// 요청사항4 58번: 실시간 소식을 놓쳐도(창이 오래 가려져 연결이 끊긴 경우 등) 몇 초마다·화면으로 돌아올 때 방 상태를 직접 확인
let studentExtraSeen = false;
let studentPoll = null;
let studentCtx = null;
async function studentRoomCheck() {
  if (!studentCtx || window.VIEW_ONLY || document.hidden) return;
  const { code, nick } = studentCtx;
  const room = await fetchRoom(code);
  if (!room || studentCtx?.code !== code) return;
  if (roomKey(room) !== studentRoomKey || Boolean(room.extra_open) !== studentExtraSeen) onStudentRoomChange(code, nick);
}

// 요청사항4 63번: 학생 패드가 수업 화면을 벗어나면(다른 탭·앱, 화면 꺼짐) 기록 → 보조 화면 「반 현황」에 「다른 화면」
// responses phase "away", answer = "1"(지금 벗어남) / "0"(돌아옴). 학생 화면에는 아무 표시 없음
// 요청사항19 19-16 (2026-11-15): 벗어난 횟수는 세지 않음 (예전 "1|횟수"). 19-15: 전체화면을 켜고 끄는 순간(1.5초 안)의 화면 바뀜은 기록하지 않음
const AWAY_PHASE = "away";
let awayWatching = false;
function watchAway() {
  if (awayWatching || window.VIEW_ONLY) return;
  awayWatching = true;
  document.addEventListener("visibilitychange", () => {
    if (!studentCtx) return;
    const { code, nick } = studentCtx;
    if (document.hidden) {
      if (Date.now() - (typeof fsChangedAt !== "undefined" ? fsChangedAt : 0) < 1500) return;
      saveAnswer(code, nick, 0, AWAY_PHASE, "1");
    } else {
      saveAnswer(code, nick, 0, AWAY_PHASE, "0");
      studentRoomCheck();
    }
  });
}

function subscribeStudent(code, nick) {
  if (studentChannel) sb.removeChannel(studentChannel);
  if (!window.VIEW_ONLY) {
    studentCtx = { code, nick };
    fsGateSync(); // 25-9: 입장한 뒤 = 전체화면이 아니면 가리는 창
    watchAway();
    clearInterval(studentPoll);
    studentPoll = setInterval(studentRoomCheck, 6000);
  }
  const ch = sb
    .channel("s-" + code + "-" + Math.random())
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `code=eq.${code}` }, () => onStudentRoomChange(code, nick));
  // 보기 전용(보조 화면): 이 학생의 응답(화면 기록·선택 등)이 바뀌면 다시 그림
  if (window.VIEW_ONLY) {
    ch.on("postgres_changes", { event: "*", schema: "public", table: "responses", filter: `room_code=eq.${code}` }, (payload) => {
      const row = payload?.new || payload?.old;
      if (!row || row.nickname === nick) student(code, nick);
    });
  }
  // 연결이 끊기면 3초 뒤 다시 연결 (58번)
  studentChannel = ch.subscribe((status) => {
    if ((status === "CHANNEL_ERROR" || status === "TIMED_OUT") && studentChannel === ch) setTimeout(() => studentChannel === ch && subscribeStudent(code, nick), 3000);
  });
}

// ----- 활동 1 · 1차 수사 -----
// phase "pick": 로비에서 첫 영상 선택만 (교사가 전원 시작) → phase "activity1": 고른 영상 재생부터

async function studentActivity1(code, nick, room) {
  // 요청사항20 20-16: 메인 화면이 37쪽(첫 영상 고르기)이면 1차 판단을 낸 학생도 고르기 화면 (확정한 학생은 「확정했습니다」 창)
  if (room && room.phase === "pick") {
    await feedLobby("act1", code, nick, { pick: true });
    subscribeStudent(code, nick);
    return;
  }
  const judgment = await fetchAnswer(code, nick, 0, "kongi_judgment");
  if (judgment) return feedJudgment(code, nick);
  // 이미 영상을 본 뒤(새로고침·화면 다시 그림)에는 로비 대신 마지막에 본 영상 재생 화면으로 복귀 (로비 우회 차단)
  const viewed = await loadViewed(code, nick);
  const pick = await loadPick(code, nick);
  if (viewed.length) await feedWatch(viewed[viewed.length - 1], "act1", code, nick);
  else if (pick !== null) await feedWatch(pick, "act1", code, nick); // 교사가 시작 → 고른 영상부터
  else await feedLobby("act1", code, nick); // 늦게 들어온 학생: 고르면 바로 재생
  subscribeStudent(code, nick);
}

// ----- 활동 2 · 재수사 (멈 · 추 · 다 안내) -----


// 2026-11-06 (요청사항_메인 19번) 활동 2 = 알고리즘 설정(phase "algo") → 재수사(phase "activity2", 교사 「재수사 시작하기」)
// - 알고리즘 설정: 활동 1 마지막 영상 화면 그대로 + 설정 버튼만. 끄고 돌아오면 추천 영상 15개 위에 기다림 안내 (feed.js algoHoldHtml)
// - 재수사가 시작되면 안내가 사라지고 같은 화면에서 추천 영상을 눌러 재수사. 그때까지 안 끈 학생은 먼저 끄고, 돌아오면 안내 없이 바로 재수사
// - 2차 판단까지 낸 학생은 지금처럼 멈.추.다 화면(내 답)
async function algoLastVideo(code, nick) {
  const v = await loadViewed(code, nick);
  return v.length ? v[v.length - 1] : 0;
}

async function studentAlgo(code, nick, hold) {
  const off = await loadAlgoOff(code, nick);
  await feedWatch(await algoLastVideo(code, nick), "algo", code, nick);
  if (off && hold) app.querySelector(".kongi-app")?.insertAdjacentHTML("beforeend", algoHoldHtml());
  subscribeStudent(code, nick);
}

async function studentActivity2(code, nick, room) {
  // 요청사항20 20-16: 메인 화면이 64쪽(알고리즘 설정)이면 결과를 낸 학생도 설정 화면 (껐으면 기다림 안내)
  if (room?.phase === "algo") return studentAlgo(code, nick, true);
  // 질문지·2차 판단이 열려야 하면 그쪽으로 (feed.js)
  if (await maybeAdvanceAct2(code, nick)) return;
  const first = await loadVerdict(code, nick, 1);
  const second = await loadVerdict(code, nick, 2);
  if (!second) {
    if (room?.phase === "algo") return studentAlgo(code, nick, true);
    if (!(await loadAlgoOff(code, nick))) return studentAlgo(code, nick, false);
    const v2 = await loadViewed(code, nick, "act2");
    // 요청사항7 7-18: 재수사가 시작되면 멈.추.다 화면 먼저. 「추」 칸 버튼을 눌러야 재수사 영상으로 (한 번 누른 학생은 바로 영상)
    if (!v2.length && !localStorage.getItem(act2GoKey(code, nick))) {
      app.innerHTML = mtdPage("act2", code, nick, first, "", { pre: true });
      trackScreen(code, nick, "mtd2pre");
      subscribeStudent(code, nick);
      return;
    }
    await feedWatch(v2.length ? v2[v2.length - 1] : await algoLastVideo(code, nick), "act2", code, nick);
    subscribeStudent(code, nick);
    return;
  }
  let daBlock = "";
  if (second) daBlock += `<div class="answer"><b>재수사를 마친 지금, 내 생각은</b><br>${escapeHtml(reflect2Auto(first, second))}</div>`; // 42-23
  if (second) daBlock += `<div class="answer verdict-answer"><b>2차 판단</b><br>${verdictLine(second)}</div><button class="btn alt" onclick="feedJudgment('${code}','${escapeJs(nick)}',2)">내 답 보기 · 고치기</button>`;
  app.innerHTML = mtdPage("act2", code, nick, first, daBlock);
  trackScreen(code, nick, "mtd2");
  subscribeStudent(code, nick);
}

// 요청사항7 7-18: 재수사 시작 전 멈.추.다 화면의 「KONGI VIDEO 재수사 열기 →」 = 지금까지와 같은 첫 재수사 화면(알고리즘 설정 때 마지막으로 본 영상)
const act2GoKey = (code, nick) => `k_act2go_${code}_${nick}`;
async function act2Go(code, nick) {
  if (window.VIEW_ONLY) return;
  localStorage.setItem(act2GoKey(code, nick), "1");
  await feedWatch(await algoLastVideo(code, nick), "act2", code, nick);
  subscribeStudent(code, nick);
}

// 멈.추.다 화면 본문 (활동 2 와 활동 3 뒤 복사본이 같은 틀을 씀. mode: 재수사 열기 버튼이 여는 로비 종류)
// opts.pre = true: 재수사 시작 전(7-18). 「추」 버튼 = act2Go, 맨 아래 기다림 줄 없음
// opts.after4 = true: CCTV 뒤 복사본(④). "추" 버튼 비활성, "다" 안내 문구를 CCTV 확인 뒤 상황에 맞게 바꿈
function mtdPage(mode, code, nick, first, daBlock, opts = {}) {
  const after4 = Boolean(opts.after4);
  return `<div class="activity-shell">
  <span class="tag">${after4 ? "멈.추.다 · CCTV 확인 뒤" : "ACTIVITY 2 · 콩이 사건 재수사"}</span>
  <h1>${after4 ? "멈.추.다로 수사를 마무리해 보세요." : "멈.추.다로 다시 수사해 보세요."}</h1>
  <div class="mtd-grid">
    <section>
      <b class="mtd-stop">멈</b>
      <h3>멈추고 내 생각 확인하기</h3>
      <p>나의 1차 판단</p>
      <div class="answer verdict-answer">${verdictLine(first)}</div>
    </section>
    <section>
      <b class="mtd-chu">추</b>
      <h3>추가로 다른 정보 찾아보기</h3>
      <p>${after4 ? "재수사와 CCTV 전체 영상 확인이 끝났습니다. 이 단계에서는 영상을 다시 열지 않습니다." : "아까 보지 못했던 영상과 댓글을 확인하며 놓친 정보와 다른 가능성을 살펴보세요."}</p>
      <button class="btn alt${opts.pre ? " pad36-go" : ""}" ${after4 ? "disabled" : ""} onclick="${opts.pre ? `act2Go('${code}','${escapeJs(nick)}')` : `feedLobby('${mode}','${code}','${escapeJs(nick)}')`}">KONGI VIDEO 재수사 열기 →</button>
    </section>
    <section>
      <b class="mtd-da">다</b>
      <h3>다시 판단하기</h3>
      ${after4
        ? `<p><b>결정적인 증거(CCTV)까지 모두 확인했습니다.</b></p><p>처음 판단과 비교해 무엇이 달라졌는지 떠올리고, 수사 결과를 지아강에게 알려 주세요.</p>`
        : `<p><b>아직 최종 결론을 내리지 않아도 괜찮아요.</b></p>
      <p>새로운 정보를 본 뒤 생각이 달라졌는지, 더 확인할 것이 남았는지 살펴보세요. 결정적인 증거는 모든 미션을 마친 뒤 열립니다.</p>
      <div class="answer">다시 판단한다는 것은 꼭 새로운 결론을 내린다는 뜻이 아닙니다. <b>판단을 보류하는 것도 가능합니다.</b></div>`}
      ${daBlock}
    </section>
  </div>
  ${opts.pre ? "" : `<p class="waiting">${after4 ? "전송을 마쳤다면 선생님의 다음 지시를 기다려 주세요." : "재수사를 마쳤다면 선생님의 다음 지시를 기다려 주세요."}</p>`}
</div>`;
}

// ----- 활동 3 뒤 · 멈.추.다 복사본 (rooms.current_case = 5, phase "activity4") -----
// - 활동 2 와 섞이지 않도록 별도 자리(current_case 5)·별도 함수·별도 로비 mode(act4, 자동 전환 없음). 1차·2차 판단 표시와 영상 시청 기록은 활동 2 의 것을 그대로 보여 줌

// "다" 칸: 활동 2 질문지 답이 있으면 참고로 보여 주고, 그 아래 ④ 질문지 버튼(CCTV 뒤라 처음부터 활성). 제출 뒤에는 답 표시 + 잠금
async function studentActivity4(code, nick) {
  const first = await loadVerdict(code, nick, 1);
  const second = await loadVerdict(code, nick, 2);
  const sent = await loadReflect4(code, nick);
  let prev = second ? `<div class="answer"><b>활동 2 재수사 뒤 내 생각</b><br>${escapeHtml(reflect2Auto(first, second))}</div>` : ""; // 42-23
  if (second) prev += `<div class="answer"><b>2차 판단</b><br>${verdictLine(second)}</div>`;
  let daBlock;
  if (sent !== null) {
    const v = parseSend4(sent);
    daBlock = `${prev}<div class="answer verdict-answer"><b>지아강에게 보낸 메시지</b><br>콩이 위치: ${escapeHtml(v.placeName || "-")} · 개념: ${escapeHtml(v.concept)}</div><p class="sub">전송이 완료되었습니다.</p>`;
  } else {
    daBlock = `${prev}<button class="btn green" onclick="feedReflect4('${code}','${escapeJs(nick)}')">지아강에게 콩이 위치 전송하기</button>`;
  }
  app.innerHTML = mtdPage("act4", code, nick, first, daBlock, { after4: true });
  trackScreen(code, nick, "mtd4");
  subscribeStudent(code, nick);
}

// ----- 활동 3 · 사례별 멈 · 추 · 다 -----

async function studentActivity3(code, nick, room) {
  const c = cases[room.current_case - 1];
  const caseLabel = `도전 ${room.current_case}`;

  if (room.phase === "clear") {
    app.innerHTML = `<div class="brand">활동 3 · 모든 도전 완료</div>
<div class="panel pause-screen"><h1>멈·추·다 전략을 모두 사용했어요!</h1><p class="sub">선생님 화면을 보세요. 콩이 사건의 결정적 증거가 공개됩니다.</p></div>`;
    subscribeStudent(code, nick);
    return;
  }
  if (room.phase === "video") {
    app.innerHTML = `<div class="brand">활동 3 · ${caseLabel} · 영상</div>
${waitingScreen()}`; // 19-8
    subscribeStudent(code, nick);
    return;
  }
  if (room.phase === "wrap" && c.ai) {
    // 요청사항12 12-10: 도전 3 적용
    app.innerHTML = `<div class="brand">활동 3 · ${caseLabel} · 적용</div><div class="panel">${await c3Apply(code, nick, c)}</div>`;
    subscribeStudent(code, nick);
    return;
  }
  if (room.phase === "reflect" || room.phase === "core") {
    app.innerHTML = `<div class="brand">활동 3 · ${caseLabel} · 결과 돌아보기</div>
<div class="panel">
  <h2>${c.ai ? "내 답 돌아보기" : "나의 판단을 돌아보세요."}</h2>
  ${c.ai ? await c3Review(code, nick, c, room.phase !== "reflect") : await studentReview(code, nick, c)}
  <p class="notice">${c.search || c.ai ? "선생님 화면을 함께 보세요." : "선생님의 질문을 함께 생각해 보세요."}</p>
</div>`;
    subscribeStudent(code, nick);
    return;
  }

  let body = "";
  let after = null; // 그린 뒤 시작할 움직임 (도전 1 대화 · 검색)
  const introBody = `<h2>${c.title}</h2>${c.mediaImg ? `<div class="media"><img class="case-img" src="${c.mediaImg}" alt="상황 자료"></div>` : ""}<p class="notice">선생님이 미션을 열 때까지 기다려 주세요.</p>`;
  if (room.phase === "intro") body = introBody;
  if (c.ai && ["start", "stop", "real", "chu", "da"].includes(room.phase)) [body, after] = await c3Step(code, nick, c, room.phase); // 요청사항11 · 12
  else if (c.search && room.phase === "start") [body, after] = await s1Start(code, nick, c, introBody);
  else if (c.search && room.phase === "stop") body = await s1Stop(code, nick, c);
  else if (c.search && room.phase === "chu") [body, after] = await s1Chu(code, nick, c);
  else if (room.phase === "stop") body = c.post ? await postStop(code, nick, c) : choiceForm(code, nick, room.current_case, "stop", c.stopQ, c.stop);
  else if (room.phase === "chu") body = await resourceChu(code, nick, c);
  if (room.phase === "da" && !c.ai) body = await twoStageDa(code, nick, c);

  app.innerHTML = `<div class="brand">활동 3 · 확증편향 멈추기 · ${caseLabel}</div><div class="panel">${body}</div>`; // 요청사항21 21-7: 끝의 학생 번호 지움
  if (after) after();
  subscribeStudent(code, nick);
}

// ----- 활동 3 · 도전 1: 친구 메신저 → 검색 → 기사 (요청사항5, 2026-11-08) -----
// 시작(교사 「시작하기」 · phase "start"): 소개 화면 위로 메신저 알림 → 누르면 대화. 친구 말풍선은 「입력 중…」 1.5초 뒤 하나씩,
//  내 말은 입력칸에 한 글자씩 쳐진 뒤 「전송」이 켜짐 → 누르면 내 말풍선. 마지막 친구 말 뒤 「검색해서 알아보기」
//  → 검색창에 「예방 접종 부작용」이 한 글자씩 → 「검색」(이때 responses phase "search" = 교사 화면 「기사 보는 중」) → 부작용 기사 4개(누르면 본문)
// 멈: 선택지 2개 → 어느 쪽이든 「멈!」 창 → [확인] → 기다림.  추: 「예방 접종의 장점」 검색(「검색」을 누르면 chu "1") → 장점 기사 4개
// 다: 선택지 3개 → 「이대로 결정하기」.  다시 들어오면: 검색을 이미 했으면 기사 목록부터, 아니면 처음(알림)부터
// 보조 화면(보기 전용): 움직임 없이 다 나온 모습
const S1_FRIEND_MS = 1500; // 친구 「입력 중…」 → 말풍선
const S1_TYPE_MS = 90; // 한 글자씩 쳐지는 간격
const s1Case = (caseNo) => cases[caseNo - 1];
const s1Ctx = (code, nick, caseNo) => `'${code}','${escapeJs(nick)}',${caseNo}`;

function s1Bubble(c, who, text) {
  const f = c.search.friend;
  if (who === "me") return `<div class="s1-msg me"><div class="s1-bub">${escapeHtml(text)}</div></div>`;
  return `<div class="s1-msg"><span class="s1-pf">${escapeHtml(f.slice(0, 1))}</span><div><div class="s1-nm">${escapeHtml(f)}</div><div class="s1-bub">${escapeHtml(text)}</div></div></div>`;
}
function s1CtaHtml(code, nick, c) {
  return `<button class="s1-cta" onclick="s1Search(${s1Ctx(code, nick, c.id)},0)">${escapeHtml(c.search.cta)}</button>`;
}
function s1ChatHtml(code, nick, c, full) {
  const log = full ? c.search.chat.map(([w, t]) => s1Bubble(c, w, t)).join("") : "";
  return `<div class="s1-chat">
  <div class="s1-chat-head">${escapeHtml(c.search.friend)}</div>
  <div class="s1-log" id="s1Log">${log}</div>
  <div class="s1-cta-wrap" id="s1Cta">${full ? s1CtaHtml(code, nick, c) : ""}</div>
  <div class="s1-bar"><span class="s1-in s1-ph" id="s1In">메시지 입력</span><button class="s1-send" id="s1Send" disabled>전송</button></div>
</div>`;
}
const s1Scroll = () => document.getElementById("s1Log")?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });

// el 안에 text 를 한 글자씩 (끝에 깜빡이는 입력 막대) → done
function s1Type(el, text, done) {
  if (!el) return;
  el.classList.remove("s1-ph");
  let n = 0;
  const draw = () => {
    el.textContent = text.slice(0, n);
    el.insertAdjacentHTML("beforeend", `<i class="s1-caret"></i>`);
  };
  const tick = () => {
    if (!el.isConnected) return;
    n += 1;
    draw();
    if (n < text.length) postTimers.push(setTimeout(tick, S1_TYPE_MS));
    else if (done) done();
  };
  draw();
  postTimers.push(setTimeout(tick, S1_TYPE_MS));
}

// 시작 단계: [화면, 그린 뒤 할 일]
async function s1Start(code, nick, c, introBody) {
  postClearTimers();
  s1Who = { code, nick, caseNo: c.id };
  const searched = await fetchAnswer(code, nick, c.id, "search");
  if (searched) return [s1WebHtml(c, 0, true, false), null];
  if (window.VIEW_ONLY) return [s1ChatHtml(code, nick, c, true), null];
  return [`${introBody}<div class="s1-dim"></div><button class="s1-toast" onclick="s1OpenChat(${s1Ctx(code, nick, c.id)})"><span class="s1-toast-ic"><i></i></span><span class="s1-toast-tx"><b>${escapeHtml(c.search.friend)}</b>${escapeHtml(c.search.chat[0][1])}</span><span class="s1-touch">터치</span></button>`, null];
}

function s1OpenChat(code, nick, caseNo) {
  postClearTimers();
  const c = s1Case(caseNo);
  postPanel().innerHTML = s1ChatHtml(code, nick, c, false);
  scrollTopAll();
  s1Step(code, nick, caseNo, 0);
}

// 대화 k 번째 줄
function s1Step(code, nick, caseNo, k) {
  const c = s1Case(caseNo);
  const lines = c.search.chat;
  const log = document.getElementById("s1Log");
  if (!log) return;
  if (k >= lines.length) {
    postTimers.push(setTimeout(() => {
      const cta = document.getElementById("s1Cta");
      if (cta) cta.innerHTML = s1CtaHtml(code, nick, c);
      cta?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 600));
    return;
  }
  const [who, text] = lines[k];
  if (who === "f") {
    if (k === 0) {
      // 첫 말은 알림에서 이미 본 말 → 바로
      log.insertAdjacentHTML("beforeend", s1Bubble(c, "f", text));
      postTimers.push(setTimeout(() => s1Step(code, nick, caseNo, k + 1), 700));
      return;
    }
    log.insertAdjacentHTML("beforeend", `<div class="s1-typing" id="s1Typing">${escapeHtml(c.search.friend)} · 입력 중…</div>`);
    s1Scroll();
    postTimers.push(setTimeout(() => {
      if (!log.isConnected) return;
      document.getElementById("s1Typing")?.remove();
      log.insertAdjacentHTML("beforeend", s1Bubble(c, "f", text));
      s1Scroll();
      postTimers.push(setTimeout(() => s1Step(code, nick, caseNo, k + 1), 700));
    }, S1_FRIEND_MS));
    return;
  }
  // 나: 입력칸에 한 글자씩 → 「전송」이 켜짐 → 누르면 내 말풍선
  const input = document.getElementById("s1In");
  s1Type(input, text, () => {
    const btn = document.getElementById("s1Send");
    if (!btn) return;
    btn.disabled = false;
    btn.onclick = () => {
      btn.disabled = true;
      btn.onclick = null;
      input.className = "s1-in s1-ph";
      input.textContent = "메시지 입력";
      log.insertAdjacentHTML("beforeend", s1Bubble(c, "me", text));
      s1Scroll();
      postTimers.push(setTimeout(() => s1Step(code, nick, caseNo, k + 1), 500));
    };
  });
}

// 검색 화면 (idx 0 = 부작용 · 시작 단계, 1 = 장점 · 추 단계). shown = 기사 목록까지, typing = 검색어가 쳐지는 중(버튼 꺼짐)
function s1WebHtml(c, idx, shown, typing, ctx) {
  const q = c.search.q[idx];
  const lead = ""; // 「추가로 다른 의견을 찾아보기」는 추 주관식 화면(s1AskHtml)에
  const btn = shown ? `<button class="s1-sbtn done" disabled>검색</button>` : `<button class="s1-sbtn${idx === 1 ? " pad36-go" : ""}" id="s1Go" ${typing ? "disabled" : ""} onclick="s1Go(${ctx},${idx})">검색</button>`;
  // 요청사항20 20-11: 「추」 검색 화면 = 「추」 표시 오른쪽에 「기사를 펼쳐 보세요」 (기사 목록이 나온 뒤 · 모두 펼치면 사라짐)
  const openHint = shown && s1ReadSet(idx).size < c.search.news[idx].length;
  // 요청사항21 21-8: 「시작」 검색 화면(추 표시 없음)에도 검색창 바로 위 왼쪽에 같은 글
  const hint = `<span class="s1-open-hint" id="s1OpenHint"${openHint ? "" : " hidden"}>기사를 펼쳐 보세요</span>`;
  return `${idx === 1 ? `<div class="s1-chu-head"><div class="tag t-chu">추</div>${hint}</div>` : `<div class="s1-chu-head s1-start-hint">${hint}</div>`}<div class="s1-web">
  <div class="s1-sbox"><span class="s1-logo">${escapeHtml(c.search.logo)}</span><span class="s1-q" id="s1Q">${typing ? "" : escapeHtml(q)}</span>${btn}</div>
  ${lead}
  <div id="s1Res">${shown ? s1NewsHtml(c, idx) : ""}</div>
</div>`;
}
// 요청사항18 18-2: 연 기사 = sessionStorage(새로 고침해도 「읽음」 유지) + 연 개수 기록(read = 부작용 · read2 = 장점, 교사 화면 「기사 N개 봄」)
let s1Who = null;
const s1ReadKey = (idx) => (s1Who ? `s1read|${s1Who.code}|${s1Who.nick}|${s1Who.caseNo}|${idx}` : "");
function s1ReadSet(idx) {
  try { return new Set(JSON.parse(sessionStorage.getItem(s1ReadKey(idx)) || "[]")); } catch (e) { return new Set(); }
}
const S1_READ_HINT = ["기사를 다 읽었으면 선생님을 기다려 주세요.", (n) => `기사 ${n}개를 모두 확인했습니다. 선생님을 기다려 주세요.`];
function s1ReadHint(n, all) {
  return n >= all ? S1_READ_HINT[1](all) : n > 0 ? S1_READ_HINT[0] : "";
}
function s1NewsHtml(c, idx) {
  // 요청사항13 13-25: 연 기사 = 「읽음」 · 요청사항18 18-2: 하나라도 열면 목록 아래 안내 글, 다 열면 바뀜
  const read = s1ReadSet(idx);
  const all = c.search.news[idx].length;
  const arts = c.search.news[idx].map((a, i) => `<div class="s1-art${read.has(i) ? " read" : ""}" data-i="${i}" data-idx="${idx}"><button class="s1-art-head" onclick="s1Toggle(this)"><span class="s1-read">읽음</span><span class="s1-src">${escapeHtml(a.src)}</span><b class="s1-tt">${escapeHtml(a.title)}</b><span class="s1-sm">${escapeHtml(a.sum)}</span><span class="s1-tog${idx === 0 && i === 0 && !read.has(0) ? " pad36-go" : ""}">펼쳐 보기 ▼</span></button><div class="s1-full" hidden>${escapeHtml(a.body)}</div></div>`).join("");
  const hint = s1ReadHint(read.size, all);
  return `<div class="s1-tabs"><b>뉴스</b><span>통합</span><span>이미지</span></div>${arts}<p class="s1-alldone"${hint ? "" : " hidden"}>${escapeHtml(hint)}</p>`;
}
function s1Toggle(head) {
  head.querySelector(".s1-tog")?.classList.remove("pad36-go"); // 36-8: 누르면 화살표 사라짐
  const body = head.nextElementSibling;
  body.hidden = !body.hidden;
  head.querySelector(".s1-tog").textContent = body.hidden ? "펼쳐 보기 ▼" : "접기 ▲";
  const art = head.parentElement;
  art.classList.add("read");
  const box = head.closest("#s1Res");
  const done = box?.querySelector(".s1-alldone");
  const idx = Number(art.dataset.idx) || 0;
  const read = s1ReadSet(idx);
  const before = read.size;
  read.add(Number(art.dataset.i));
  const all = box ? box.querySelectorAll(".s1-art").length : read.size;
  if (read.size > before && s1Who) {
    try { sessionStorage.setItem(s1ReadKey(idx), JSON.stringify([...read])); } catch (e) {}
    if (!window.VIEW_ONLY) saveAnswer(s1Who.code, s1Who.nick, s1Who.caseNo, idx === 0 ? "read" : "read2", String(read.size));
  }
  const hint = s1ReadHint(read.size, all);
  if (read.size >= all) document.getElementById("s1OpenHint")?.setAttribute("hidden", ""); // 20-11: 모두 펼치면 사라짐
  if (done && hint && done.textContent !== hint) {
    const first = done.hidden;
    done.textContent = hint;
    done.hidden = false;
    if (first || read.size >= all) done.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

// 「검색해서 알아보기」 → 검색창 (검색어가 한 글자씩)
function s1Search(code, nick, caseNo, idx) {
  postClearTimers();
  s1Who = { code, nick, caseNo };
  const c = s1Case(caseNo);
  postPanel().innerHTML = s1WebHtml(c, idx, false, true, s1Ctx(code, nick, caseNo));
  scrollTopAll();
  s1TypeQuery(c, idx);
}
function s1TypeQuery(c, idx) {
  s1Type(document.getElementById("s1Q"), c.search.q[idx], () => {
    const b = document.getElementById("s1Go");
    if (b) b.disabled = false;
  });
}
// 「검색」 → 기사 목록 (부작용 = search, 장점 = chu 로 남김)
async function s1Go(code, nick, caseNo, idx) {
  const b = document.getElementById("s1Go");
  if (b) b.disabled = true;
  postClearTimers();
  if (idx === 0) await saveAnswer(code, nick, caseNo, "search", "1"); // 장점 검색(추)은 주관식을 보낼 때 이미 남김
  const c = s1Case(caseNo);
  const q = document.getElementById("s1Q");
  if (q) q.textContent = c.search.q[idx];
  const res = document.getElementById("s1Res");
  if (res) res.innerHTML = s1NewsHtml(c, idx);
  const oh = document.getElementById("s1OpenHint");
  if (oh) oh.hidden = s1ReadSet(idx).size >= c.search.news[idx].length; // 20-11
}

// 멈: 선택지 2개 → 「멈!」 창 → [확인] → 기다림
function s1WaitHtml() {
  return `<div class="sns-wait"><h2>선생님이 ‘추’를 열 때까지 기다려 주세요.</h2></div>`;
}
async function s1Stop(code, nick, c) {
  postClearTimers();
  const mine = await fetchAnswer(code, nick, c.id, "stop");
  if (mine) return s1WaitHtml();
  const buttons = c.stop.map((o, i) => `<button class="choice" onclick="s1StopPick(${s1Ctx(code, nick, c.id)},${i})">${escapeHtml(o)}</button>`).join("");
  return `<div class="tag t-stop">멈</div><h2>${escapeHtml(c.stopQ)}</h2><p class="s1-sub">${escapeHtml(c.stopSub)}</p>${PAD36_PICK}${buttons}`;
}
async function s1StopPick(code, nick, caseNo, i) {
  document.querySelectorAll(".panel .choice").forEach((b) => (b.disabled = true));
  await saveAnswer(code, nick, caseNo, "stop", String(i));
  const c = s1Case(caseNo);
  stepModal("멈!", (i === 1 && c.stopWarn2) || c.stopWarn, "s1StopOk()"); // 요청사항18 18-7: 둘째 선택지 = 다른 글
}
function s1StopOk() {
  postPanel().innerHTML = s1WaitHtml();
  scrollTopAll();
}

// 추 (요청사항6 6-2): 「어떤 정보를 더 찾아보면 좋을까요?」 주관식(50자) → 「보내기」(chu = 쓴 글) → 쓴 내용과 관계없이 「예방 접종의 장점」 검색 → 장점 기사
// 다시 들어오면: 이미 보냈으면 장점 기사 목록부터
async function s1Chu(code, nick, c) {
  postClearTimers();
  s1Who = { code, nick, caseNo: c.id };
  const mine = await fetchAnswer(code, nick, c.id, "chu");
  const ctx = s1Ctx(code, nick, c.id);
  if (mine) return [s1WebHtml(c, 1, true, false, ctx), null];
  return [s1AskHtml(c, ctx), null];
}
function s1AskHtml(c, ctx) {
  return `<div class="tag t-chu">추</div>
<p class="s1-lead-dark">${escapeHtml(c.search.chuLead)}</p>
<h2>${escapeHtml(c.chuQ)}</h2>
<textarea id="s1Ask" class="s1-ask" maxlength="50" placeholder="50자 안으로 적어 보세요." oninput="s1AskInput()"></textarea>
<div class="s1-ask-row"><span id="s1AskN" class="sub">0 / 50</span><button id="s1AskGo" class="btn green pad36-go" disabled onclick="s1AskSend(${ctx})">보내기</button></div>`;
}
function s1AskInput() {
  const t = document.getElementById("s1Ask");
  const n = document.getElementById("s1AskN");
  const b = document.getElementById("s1AskGo");
  if (!t) return;
  if (n) n.textContent = `${t.value.length} / 50`;
  if (b) b.disabled = !t.value.trim();
}
async function s1AskSend(code, nick, caseNo) {
  const t = document.getElementById("s1Ask");
  const text = t ? t.value.trim().slice(0, 50) : "";
  if (!text) return;
  const b = document.getElementById("s1AskGo");
  if (b) b.disabled = true;
  if (t) t.disabled = true;
  await saveAnswer(code, nick, caseNo, "chu", text);
  s1Search(code, nick, caseNo, 1);
}

// 다: 선택지 3개 → 「이대로 결정하기」 (모두 정답)
async function s1Da(code, nick, c) {
  const judge = await fetchAnswer(code, nick, c.id, "da_judgment");
  if (judge) {
    return `<div class="tag t-da">다</div>
<h2>다시 판단하기</h2>
<div class="answer"><b>내 판단</b><br>${escapeHtml(c.daOptions[Number(judge.answer)] || "")}</div>
<p class="notice">선생님과 함께 결과를 돌아보세요.</p>`;
  }
  daStancePick.k = null;
  const buttons = c.daOptions.map((o, i) => `<button class="choice da-choice" data-k="${i}" onclick="daStancePick(${i})"><b>${escapeHtml(o)}</b></button>`).join("");
  return `<div class="tag t-da">다</div>
<h2>다시 판단하기</h2>
<p class="s1-sub">${escapeHtml(c.daQ)}</p>
${PAD36_PICK}<div class="da-choices">${buttons}</div>
<button id="daDecide" class="btn green da-decide pad36-go" disabled onclick="if (daStancePick.k !== null) submitDaChoice(${s1Ctx(code, nick, c.id)}, daStancePick.k)">이대로 결정하기</button>`;
}

// ----- 활동 3 · 도전 2 멈: 내 생각을 SNS 게시글로 올리기 (Rev.1) -----
// 답 고르기(2지선다) → 새 게시글(고른 답 방향의 글) → 「게시글 올리기」(이때 멈 응답 저장) → 댓글 4개가 2초 간격으로 달림
// → 2초 뒤 반대 댓글 아래 「무시하기」 / 「추! 가로 다른 의견 찾아보기」 → 무시하기: 경고 창 후 회색 · 추!: 대기 화면 (교사가 '추'를 열 때까지)
// 다시 들어오면: 추! 를 누르기 전이면 답 고르기부터, 누른 뒤면 대기 화면 (이 기기 localStorage)
const POST_GAP_MS = 2000;
let postTimers = [];
function postClearTimers() {
  postTimers.forEach(clearTimeout);
  postTimers = [];
}
const postWaitKey = (code, nick, caseNo) => `postchu:${code}:${nick}:${caseNo}`;
const postPanel = () => app.querySelector(".panel");
const postLines = (lines) => lines.map(escapeHtml).join("<br>");

// 요청사항4 60번 · 게시글 본문·댓글이 입력하듯 한 글자씩 (소리 없음, 끝에 깜빡이는 입력 막대). 보조 화면(보기 전용)은 다 나온 모습
const TYPE_MS = 40;
function typeLines(el, lines, done) {
  if (!el || window.VIEW_ONLY) {
    if (el) el.innerHTML = postLines(lines);
    return done && done();
  }
  const full = lines.join("\n");
  let n = 0;
  el.classList.add("typing");
  const draw = () => {
    el.textContent = full.slice(0, n);
    el.insertAdjacentHTML("beforeend", `<i class="type-caret"></i>`);
  };
  const tick = () => {
    if (!el.isConnected) return;
    n += 1;
    if (n < full.length) {
      draw();
      postTimers.push(setTimeout(tick, TYPE_MS));
    } else {
      el.classList.remove("typing");
      el.innerHTML = postLines(lines);
      if (done) done();
    }
  };
  draw();
  postTimers.push(setTimeout(tick, TYPE_MS));
}
const postImg = (c, i) => c.post.imgs?.[i] || c.post.img;

async function postStop(code, nick, c) {
  postClearTimers();
  const mine = await fetchAnswer(code, nick, c.id, "stop");
  if (mine && (localStorage.getItem(postWaitKey(code, nick, c.id)) || (await fetchAnswer(code, nick, c.id, "chu_ready")))) return postWaitHtml();
  // 보조 화면(보기 전용): 올린 게시글이 있으면 댓글까지 다 달린 모습으로
  if (window.VIEW_ONLY && mine) return postCardHtml(c, Number(mine.answer), nick, true);
  const buttons = c.stop.map((o, i) => `<button class="choice" onclick="postDraft('${code}','${escapeJs(nick)}',${c.id},${i})">${escapeHtml(o)}</button>`).join("");
  return `<div class="tag t-stop">멈 · 멈추고 내 생각 확인하기</div><h2>${c.stopQ}</h2>${PAD36_PICK}${buttons}`;
}

// 동그라미 = 학생 번호, 오른쪽 굵은 글씨 = 게시글 제목
// time: false = 시간 없음(작성 중), true = "방금", 문자열 = 그대로 (예: "방금 · 수정됨")
function postHead(nick, title, time) {
  const t = time === true ? "방금" : time;
  return `<div class="sns-head"><span class="sns-av sns-me">${escapeHtml(nick)}</span><div><b>${escapeHtml(title)}</b>${t ? `<br><span class="sns-time">${escapeHtml(t)}</span>` : ""}</div></div>`;
}

function postDraft(code, nick, caseNo, i) {
  const c = cases[caseNo - 1];
  postPanel().innerHTML = `<div class="tag t-stop">멈 · 내 생각 올리기</div>
<div class="sns-post sns-compose">
  <div class="sns-top"><b>새 게시글</b></div>
  ${postHead(nick, c.post.titles[i], false)}
  <img class="sns-img" src="${postImg(c, i)}" alt="">
  <p class="sns-cap"></p>
  <button class="sns-share" disabled onclick="postPublish('${code}','${escapeJs(nick)}',${caseNo},${i},this)">게시글 올리기</button>
</div>`;
  scrollTopAll();
  postClearTimers();
  typeLines(postPanel().querySelector(".sns-cap"), c.post.texts[i], () => {
    const b = postPanel()?.querySelector(".sns-share");
    if (b) b.disabled = false;
  });
}

function postCommentHtml(cm) {
  const text = cm.opposite ? `<b class="sns-ct">${escapeHtml(cm.text)}</b>` : `<span class="sns-ct">${escapeHtml(cm.text)}</span>`;
  return `<div class="sns-cmt${cm.opposite ? " sns-opp" : ""}"><span class="sns-av">${escapeHtml(cm.user[0].toUpperCase())}</span><div><b class="sns-user">${escapeHtml(cm.user)}</b> ${text}<br><span class="sns-time">방금</span></div></div>`;
}

function postCardHtml(c, i, nick, allComments) {
  return `<div class="sns-post">
  ${postHead(nick, c.post.titles[i], true)}
  <img class="sns-img" src="${postImg(c, i)}" alt="">
  <p class="sns-cap">${postLines(c.post.texts[i])}</p>
  <div class="sns-cms" id="snsCms">${allComments ? c.post.comments[i].map(postCommentHtml).join("") : ""}</div>
</div>`;
}

async function postPublish(code, nick, caseNo, i, btn) {
  if (btn) btn.disabled = true;
  await saveAnswer(code, nick, caseNo, "stop", String(i));
  const c = cases[caseNo - 1];
  postPanel().innerHTML = postCardHtml(c, i, nick, false);
  postClearTimers();
  const list = c.post.comments[i];
  // 60번: 댓글도 한 글자씩, 앞 댓글이 다 나온 뒤 다음 댓글
  const acts = () => {
    const box = document.getElementById("snsCms");
    if (!box) return;
    // 요청사항6 6-6: 반대 의견 댓글에 단 답글처럼 — 그 댓글과 버튼을 연한 바탕 한 덩이로 묶고, 버튼 줄은 들여 써서 「↳」
    const btns = `<button class="sns-ignore" onclick="postIgnore()">무시하기</button><button class="sns-chu pad36-go" onclick="postChu('${code}','${escapeJs(nick)}',${caseNo})">추! 가로 다른 의견 찾아보기</button>`;
    const opp = [...box.querySelectorAll(".sns-opp")].pop();
    if (opp) {
      const t = document.createElement("div");
      t.className = "sns-thread";
      opp.before(t);
      t.appendChild(opp);
      t.insertAdjacentHTML("beforeend", `<div class="sns-acts sns-reply" id="snsActs"><span class="sns-reply-arrow">↳</span>${btns}</div>`);
    } else box.insertAdjacentHTML("beforeend", `<div class="sns-acts" id="snsActs">${btns}</div>`);
    box.lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  const next = (k) => {
    const box = document.getElementById("snsCms");
    if (!box) return;
    if (k >= list.length) return postTimers.push(setTimeout(acts, POST_GAP_MS / 2));
    box.insertAdjacentHTML("beforeend", postCommentHtml({ ...list[k], text: "" }));
    const row = box.lastElementChild;
    row.scrollIntoView({ behavior: "smooth", block: "nearest" });
    typeLines(row.querySelector(".sns-ct"), [list[k].text], () => postTimers.push(setTimeout(() => next(k + 1), POST_GAP_MS / 2)));
  };
  postTimers.push(setTimeout(() => next(0), POST_GAP_MS));
}

function postIgnore() {
  const panel = postPanel();
  if (!panel || document.getElementById("snsModal")) return;
  panel.insertAdjacentHTML("beforeend", `<div class="sns-modal-bg" id="snsModal"><div class="sns-modal"><b class="sns-modal-title">멈!</b><p>혹시 아직 내 생각에만<br>빠져 있지는 않나요?<br>나와 다른 의견도 살펴보세요.</p><button class="btn" onclick="postIgnoreOk()">확인</button></div></div>`);
}

function postIgnoreOk() {
  document.getElementById("snsModal")?.remove();
  const b = document.querySelector("#snsActs .sns-ignore");
  if (b) b.disabled = true;
}

// 추 · 같은 편 자료만 골랐을 때 경고 (멈! 창과 같은 모양). 확인 = 창만 닫고 고른 것은 그대로
function chuWarn() {
  const panel = postPanel();
  if (!panel || document.getElementById("snsModal")) return;
  panel.insertAdjacentHTML("beforeend", `<div class="sns-modal-bg" id="snsModal"><div class="sns-modal"><b class="sns-modal-title">추! 가로 다른 의견 찾아보기</b><p>고른 자료가 모두 내 생각과 같은 쪽이에요.<br>나와 다른 의견의 자료도<br>하나 이상 골라 보세요.</p><button class="btn" onclick="document.getElementById('snsModal')?.remove()">확인</button></div></div>`);
}

function postWaitHtml() {
  return `<div class="sns-wait"><h2>다른 의견을 찾아볼 준비가 되었어요.</h2><p class="sub">선생님이 ‘추’를 열 때까지 기다려 주세요.</p></div>`;
}

function postChu(code, nick, caseNo) {
  postClearTimers();
  saveAnswer(code, nick, caseNo, "chu_ready", "1"); // 요청사항6 6-7: 교사 화면 「추! 준비」
  try {
    localStorage.setItem(postWaitKey(code, nick, caseNo), "1");
  } catch (e) {}
  postPanel().innerHTML = postWaitHtml();
  scrollTopAll();
}

function chatUser(text) {
  return `<div class="ai-row me"><div class="ai-bubble me">${escapeHtml(text)}</div></div>`;
}
function chatTyping() {
  return `<div class="ai-row" id="aiTyping"><span class="ai-av">AI</span><div class="ai-bubble ai-typing">답변을 쓰고 있어요…</div></div>`;
}
function chatShell(inner, inputText, sendBtn) {
  return `<div class="ai-chat">
  <div class="ai-top"><b>AI 챗봇</b></div>
  <div class="ai-log" id="aiLog">${inner}</div>
  <div class="ai-input"><span class="${inputText ? "" : "ai-ph"}">${inputText ? escapeHtml(inputText) : "무엇이든 물어보세요..."}</span>${sendBtn || ""}</div>
</div>`;
}
// 단계 안내 창 (도전 1 「멈!」 등에서 씀)
const stepTone = (title) => ({ 멈: " t-stop", 추: " t-chu", 다: " t-da" })[String(title)[0]] || ""; // 요청사항38 38-4: 멈 · 추 · 다 꼬리표 색 (app.css 9-1절)
function stepModal(title, html, onOk) {
  const panel = postPanel();
  if (!panel || document.getElementById("snsModal")) return;
  panel.insertAdjacentHTML("beforeend", `<div class="sns-modal-bg" id="snsModal"><div class="sns-modal"><b class="sns-modal-title${stepTone(title)}">${title}</b><p>${html}</p><button class="btn" onclick="${onOk}">확인</button></div></div>`);
}
// AI 답 = 말풍선 하나에 글만 (8-4)
function c3Bot(text) {
  return `<div class="ai-row"><span class="ai-av">AI</span><div class="ai-bubble">${escapeHtml(text)}</div></div>`;
}

// ----- 활동 3 · 도전 3: AI와 대화 (2026-11-13 요청사항12 · 새 시나리오 시나리오_흐름.md, 요청사항11의 틀 위에) -----
// 바탕 = 「AI 챗봇」 대화 하나(시작 ~ 다 내내 이어짐). 묻고 답하기는 그 위의 창(c3Modal), 창이 닫히면 대화로 돌아옴
//   시작: 「웹툰 보기」(배정된 버전 ver) → 「첫 판단」(first) → 차례마다 보낼 말 2개(크게 받아들이는 말 · 별것 아니라고 넘기는 말, tone) 중 하나 → 입력 칸에 한 글자씩 → 저절로 보냄 → AI 맞장구(talk = 보낸 수) → 기다림 줄
//   멈: 「멈」 창 하나(생각 · 확신 다시 → conf2 "쪽|확신") → 같은 창에 안내 글 3가지 중 하나
//   실제 상황: [보기] → 두 웹툰 나란히(내가 본 쪽 표시) → 가운데로 모이며 반투명 → 수정본 → 안내 글 → [확인](real "1")
//   추: 「추」 창 → [AI한테 반대 가능성도 물어보기] → 질문 3개가 입력 칸에 한 글자씩 → 학생이 [보내기](ask) → AI 답 → 마지막 한마디 + 알림(chu)
//   다: 「다시 판단하기」 선택 3개(da_judgment).  적용(phase "wrap"): 카톡 알림 → 카톡 + 질문 3개 고르기(apply) → 한 줄 설명
// 대화 방향 = 첫 판단에서 고른 생각(12-5). 멈에서 생각을 바꿔도 대화는 그대로(12-6)
// 앱 안내 = 존댓말 · 학생이 보내는 말 · AI 답 · 카톡 = 반말
// 시작을 못 한 학생(늦게 들어옴 등)은 멈 · 실제 상황 · 추 · 다에서 「웹툰 보기」 → 「첫 판단」 창부터
// 새로 고침 = 끝낸 데까지 대화가 효과 없이 한꺼번에 → 그다음부터. 보조 화면(보기 전용) = 효과 없이 다 나온 모습 + 그때의 창
const C3_AI_MS = 40; // AI 답 글자당 (내 말은 도전 1과 같은 S1_TYPE_MS)
const C3_THINK_MS = 1200; // 「답변을 쓰고 있어요…」
const C3_NEXT_MS = 1000; // AI 답이 다 나온 뒤 다음 말 · 다음 창까지
// 12-7 두 웹툰이 나란히 머무는 시간(C3_REAL_HOLD_MS)은 요청사항18 18-13 에서 없앰 (학생이 누르면 합침)
const C3_REAL_MERGE_MS = 1600; // 가운데로 모이며 반투명 (style.css .c3-real-p transition 과 같게)
const C3_REAL_FIX_MS = 900; // 수정본이 나타나는 시간 (style.css .c3-real-fix transition 과 같게)
const C3_WAIT = { start: "선생님이 ‘멈’을 열 때까지 기다려 주세요.", stop: "선생님과 함께 결과를 돌아볼 때까지 기다려 주세요.", real: "선생님이 ‘추’를 열 때까지 기다려 주세요.", chu: "선생님이 ‘다’를 열 때까지 기다려 주세요.", da: "선생님의 다음 안내를 기다려 주세요." }; // 요청사항21 21-14: 멈 다음 = 결과 돌아보기, 다 다음 = 핵심
let c3Cur = null; // { code, nick, c, r } 지금 그린 도전 3 화면
let c3Draft = { side: null, pct: 50 }; // 첫 판단 · 멈 창에서 고르는 중

const c3Split = (row) => (row ? String(row.answer).split("|").map(Number) : null);
async function c3Rec(code, nick, c) {
  const [ver, first, talk, tone, conf2, real, ask, chu, da, who, talkEnd] = await Promise.all(["ver", "first", "talk", "tone", "conf2", "real", "ask", "chu", "da_judgment", "who", "talk_end"].map((ph) => fetchAnswer(code, nick, c.id, ph)));
  const f = c3Split(first), s = c3Split(conf2);
  return {
    who: who ? String(who.answer) : null, // 15-7 고른 주인공 "m" · "f"
    ver: ver ? Number(ver.answer) : null,
    side: f && (f[0] === 0 || f[0] === 1) ? f[0] : null,
    pct1: f ? f[1] : null,
    talk: Math.min(3, Number(talk?.answer) || 0),
    talkEnd: Boolean(talkEnd), // 요청사항21 21-24: 시작 대화의 「대화 종료」를 누름
    tone: String(tone?.answer || ""),
    side2: s && (s[0] === 0 || s[0] === 1) ? s[0] : null,
    pct2: s ? s[1] : null,
    real: real ? String(real.answer) : null,
    ask: Math.min(3, Number(ask?.answer) || 0),
    chu: Boolean(chu),
    da: da ? Number(da.answer) : null
  };
}
// 12-3 웹툰 버전: 요청사항20 20-13 (2026-11-15) 남학생 = 푸른 글상자 B(1, 싫어하는 것 같은 쪽), 여학생 = 붉은 글상자 A(0, 좋아하는 것 같은 쪽). 번갈아 정하던 것은 없앰
// 요청사항27 27-30 (2026-11-30): 남학생을 골라도 붉은 글상자 A(0)부터 = 모든 학생이 A 를 먼저 보고, 「실제 상황」에서 보지 못한 쪽은 늘 B
// 기록 ver 는 교사 화면 · 보조 화면이 그대로 읽으므로 주인공을 고를 때 함께 남김
const c3VerOf = () => 0;
async function c3Ver(code, nick, c, r) {
  if (r.who === null || window.VIEW_ONLY) return;
  const v = c3VerOf(r.who);
  if (r.ver === v) return;
  r.ver = v;
  await saveAnswer(code, nick, c.id, "ver", String(v));
}
const c3NoteHtml = (c, up) => `<p class="notice c3-note${up ? " c3-up" : ""}">${escapeHtml(c.ai.note).replace("반대 가능성", '<span class="c3-hl">반대 가능성</span>')}${c.ai.noteSmall ? `<small class="c3-note-small">${escapeHtml(c.ai.noteSmall)}</small>` : ""}</p>`; // 요청사항41 41-13: 앞 두 문장은 문장마다 줄(note 의 \n), 「* AI의 답이…」는 아래 따로 작은 글 (app.css 41-13)
// 끝낸 데까지의 대화 (효과 없이)
function c3LogHtml(c, r) {
  const a = c.ai;
  if (r.side === null) return "";
  let h = "";
  for (let i = 0; i < r.talk; i++) h += chatUser(a.say[r.side][i][Number(r.tone[i]) || 0]) + c3Bot(a.reply[r.side][i][Number(r.tone[i]) || 0]);
  for (let i = 0; i < r.ask; i++) h += chatUser(a.ask[i]) + c3Bot(a.askReply[r.side][i]);
  if (r.chu) h += c3Bot(a.askLast[r.side] || a.askLast[0]);
  return h;
}
// 43-5: 알림이 뜨면 대화 칸이 줄어 안에서 넘어가므로(app.css 43-5) AI 마지막 말이 보이게 맨 아래로
const c3LogEnd = () => { const lg = document.getElementById("aiLog"); if (lg) lg.scrollTop = lg.scrollHeight; };
const c3WaitHtml = (text) => `<p class="notice c3-wait">${escapeHtml(text)}</p>`;
function c3ScreenHtml(c, r, wait) {
  return `<div class="c3-talk">${chatShell(c3LogHtml(c, r), "", "")}${r.chu ? c3NoteHtml(c) : ""}${wait ? c3WaitHtml(wait) : ""}</div>`;
}
const c3Scroll = (el) => el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
function c3AddWait(text) {
  const box = app.querySelector(".c3-talk");
  if (!box || box.querySelector(".c3-wait")) return;
  box.insertAdjacentHTML("beforeend", c3WaitHtml(text));
  c3Scroll(box.querySelector(".c3-wait"));
}

// 창 (대화 위)
function c3Modal(title, html, wide) {
  const box = app.querySelector(".c3-talk");
  if (!box) return;
  document.getElementById("c3Modal")?.remove();
  box.insertAdjacentHTML("beforeend", `<div class="sns-modal-bg c3-modal-bg" id="c3Modal"><div class="sns-modal c3-modal${wide ? " wide" : ""}${wide === "full" ? " pad36-full" : ""}" role="dialog" aria-modal="true"><b class="sns-modal-title${stepTone(title)}">${title}</b>${html}</div></div>`);
}
const c3ModalClose = () => document.getElementById("c3Modal")?.remove();
const c3Slider = (id, pct, oninput) => `<div class="verdict-slider c3-slider">${PAD36_SLIDE}<input type="range" id="${id}" min="0" max="100" step="10" value="${pct}" oninput="${oninput}"><div class="pct-row"><span>0 %</span><b class="pct-big" id="${id}Text">${pct} %</b><span>100 %</span></div></div>`;
// 웹툰 그림 (k = 0 버전 A · 1 버전 B · 2 수정본, who = 고른 주인공 · 15-7). 그림이 없으면 「웹툰 준비 중」 빈 칸
function c3ToonHtml(c, k, who, noTag) {
  const imgs = (c.ai.toon[who] || c.ai.toon.m)[["a", "b", "fix"][k]] || [];
  // 요청사항36 36-12: 그림 속 인물 위 이름표 「나」 「그 애」 (자리 = data.js ai.toonTags, 그림 이름별)
  const tags = (src) => (who && !noTag ? (c.ai.toonTags?.[src.split("/").pop().split(".")[0]] || []).map(([w, x, y]) => `<span class="pad36-tag${w === who ? " me" : ""}" style="left:${x}%;top:${y}%">${w === who ? "나" : "그 애"}</span>`).join("") : "");
  return `<div class="c3-toon">${imgs.length ? imgs.map((src) => `<div class="pad36-cut"><img src="${src}" alt="웹툰">${tags(src)}</div>`).join("") : `<div class="c3-toon-wait">${escapeHtml(c.ai.toonWait)}</div>`}</div>`;
}
const c3WhoLine = (c, who) => (c.ai.toonWho?.[who] ? `<p class="pad36-who">${escapeHtml(c.ai.toonWho[who])}</p>` : ""); // 36-12: 웹툰 위 한 줄
// 15-7 창 「누구의 이야기로 볼까요?」: 누르면 바로 「웹툰 보기」. 한 번 고르면 도전 3 끝까지 그대로 (학생 기록 who)
function c3WhoModal() {
  const w = c3Cur.c.ai.who;
  c3Modal(escapeHtml(w.title), `<p class="sub">${escapeHtml(w.sub)}</p><div class="c3-who">${["m", "f"].map((k) => `<button class="choice c3-who-btn" onclick="c3PickWho('${k}')"><img src="./media/case3/who-${k}.webp?v=2" alt=""><span>${escapeHtml(w[k])}</span></button>`).join("")}</div>`);
}
async function c3PickWho(k) {
  if (window.VIEW_ONLY || !c3Cur) return;
  const { code, nick, c, r } = c3Cur;
  document.querySelectorAll(".c3-who-btn").forEach((b) => (b.disabled = true));
  r.who = k;
  await saveAnswer(code, nick, c.id, "who", k);
  await c3Ver(code, nick, c, r); // 20-13
  c3ToonModal();
}
// 창 「웹툰 보기」
function c3ToonModal(again) {
  const { c, r } = c3Cur;
  c3Modal("웹툰 보기", `<p class="sub">웹툰을 보고, 지금 내 생각을 정해 보세요.</p>${c3WhoLine(c, r.who)}${c3ToonHtml(c, c3VerOf(r.who), r.who)}<button class="btn green" onclick="c3FirstModal(${again ? "" : "true"})">확인</button>`, "full");
}
const c3SideBtns = (c) => c.ai.sides.map((o, i) => `<button class="choice c3-side${c3Draft.side === i ? " selected" : ""}" onclick="c3PickSide(${i})">${escapeHtml(o)}</button>`).join("");
const c3DraftPct = (id) => `c3Draft.pct=+this.value;document.getElementById('${id}Text').textContent=this.value+' %'`;
// 창 「첫 판단」: 선택 2개 + 확신 + [웹툰 다시 보기] → [AI와 대화하기]
function c3FirstModal(reset) {
  const c = c3Cur?.c;
  if (!c) return;
  if (reset) c3Draft = { side: null, pct: 50 };
  c3Modal("첫 판단", `<h3>그 애는 나를 어떻게 생각하는 것 같나요?</h3>${PAD36_PICK}${c3SideBtns(c)}<h3>내 생각에 얼마나 확신하나요?</h3>${c3Slider("c3Pct1", c3Draft.pct, c3DraftPct("c3Pct1"))}
<div class="c3-modal-row"><button class="btn alt" onclick="c3ToonModal(true)">웹툰 다시 보기</button><button class="btn green pad36-go" id="c3FirstGo" ${c3Draft.side === null ? "disabled" : ""} onclick="c3FirstGo()">AI와 대화하기</button></div>`);
}
function c3PickSide(i) {
  c3Draft.side = i;
  document.querySelectorAll(".c3-side").forEach((b, j) => b.classList.toggle("selected", j === i));
  const go = document.getElementById("c3FirstGo");
  if (go) go.disabled = false;
}
async function c3FirstGo() {
  if (window.VIEW_ONLY || !c3Cur || c3Draft.side === null) return;
  const { code, nick, c } = c3Cur;
  document.getElementById("c3FirstGo").disabled = true;
  await saveAnswer(code, nick, c.id, "first", `${c3Draft.side}|${c3Draft.pct}`);
  await student(code, nick); // 지금 단계에 맞게 다시 그림 (시작이면 대화가 이어짐)
}

// AI 답: 「답변을 쓰고 있어요…」 → 한 글자씩 → after
function c3Reply(reply, after) {
  const lg = document.getElementById("aiLog");
  if (!lg) return;
  if (!document.getElementById("aiTyping")) lg.insertAdjacentHTML("beforeend", chatTyping());
  c3Scroll(document.getElementById("aiTyping"));
  postTimers.push(setTimeout(() => {
    document.getElementById("aiTyping")?.remove();
    lg.insertAdjacentHTML("beforeend", c3Bot(""));
    const b = lg.lastElementChild.querySelector(".ai-bubble");
    let n = 0;
    const tick = () => {
      if (!b.isConnected) return;
      n += 1;
      b.textContent = reply.slice(0, n);
      if (n % 12 === 0) c3Scroll(b);
      if (n < reply.length) postTimers.push(setTimeout(tick, C3_AI_MS));
      else {
        c3Scroll(b);
        if (after) after();
      }
    };
    tick();
  }, C3_THINK_MS));
}
// 내 말 → (from = 고른 말의 자리 ? 바로 : 입력 칸에 글이 놓이고 [보내기]) → 말풍선이 그 자리에서 날아가 붙음 → AI 답 → after
// 요청사항21 21-21 (2026-11-17): 한 글자씩 쳐지는 움직임은 뺌. 말풍선이 통 튀듯 제자리로 (약 0.4초, 소리 없음, 움직임 줄이기면 바로)
function c3Say(text, reply, from, after) {
  const inp = app.querySelector(".ai-input");
  if (!inp) return;
  const send = (r0) => {
    app.querySelector(".ai-input")?.replaceChildren(document.createRange().createContextualFragment(`<span class="ai-ph">무엇이든 물어보세요...</span>`));
    c3Fly(r0, text);
    c3Reply(reply, after);
  };
  if (from) return send(from);
  inp.innerHTML = `<span>${escapeHtml(text)}</span><button class="ai-send" id="c3Send">보내기</button>`;
  document.getElementById("c3Send").onclick = (e) => {
    e.currentTarget.disabled = true;
    send(inp.firstElementChild.getBoundingClientRect());
  };
}
function c3Fly(r0, text) {
  const lg = document.getElementById("aiLog");
  if (!lg) return;
  lg.insertAdjacentHTML("beforeend", chatUser(text));
  const b = lg.lastElementChild.querySelector(".ai-bubble");
  b.scrollIntoView({ block: "nearest" });
  if (!r0 || !b.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r1 = b.getBoundingClientRect();
  const z = b.offsetWidth ? r1.width / b.offsetWidth : 1; // 21-23 글씨 1.1배(zoom)에서도 제자리에서 날아가게
  const dx = (r0.left + r0.width / 2 - (r1.left + r1.width / 2)) / z;
  const dy = (r0.top + r0.height / 2 - (r1.top + r1.height / 2)) / z;
  const sc = Math.min(1.6, Math.max(0.4, r0.width / Math.max(1, r1.width)));
  b.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sc})` }, { transform: "translate(0, 0) scale(1.08)", offset: 0.8 }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,1.25,.5,1)" });
}
// 시작 · 12-5: k 번째 차례 (k = 이미 보낸 수) → 입력 칸 위에 보낼 말 2개(뜻이 다름 · 이름표 없음 · 요청사항18 18-10)
function c3Talk(k) {
  const { c, r } = c3Cur;
  const inp = app.querySelector(".ai-input");
  if (!inp) return;
  inp.insertAdjacentHTML("beforebegin", `<div class="c3-tones" id="c3Tones"><p>보낼 말을 골라 보세요.</p>${c.ai.say[r.side][k].map((t, i) => `<button class="c3-tone" onclick="c3PickTone(${k},${i})">${escapeHtml(t)}</button>`).join("")}</div>`);
  c3Scroll(document.getElementById("c3Tones"));
}
function c3PickTone(k, i) {
  if (window.VIEW_ONLY || !c3Cur) return;
  const from = document.querySelectorAll("#c3Tones .c3-tone")[i]?.getBoundingClientRect(); // 21-21: 고른 말 자리에서 날아감
  document.getElementById("c3Tones")?.remove();
  const { code, nick, c, r } = c3Cur;
  r.tone = r.tone.slice(0, k).padEnd(k, "0") + i;
  saveAnswer(code, nick, c.id, "tone", r.tone);
  c3Say(c.ai.say[r.side][k][i], c.ai.reply[r.side][k][i], from, () => {
    saveAnswer(code, nick, c.id, "talk", String(k + 1));
    r.talk = k + 1;
    if (k + 1 < 3) postTimers.push(setTimeout(() => c3Talk(k + 1), C3_NEXT_MS));
    else c3EndBtn();
  });
}
// 요청사항21 21-24 (2026-11-17): 세 번째 AI 답 뒤 대화 칸 아래 「대화 종료」 → 누르면 버튼이 사라지고 기다림 글 (start = talk_end, chu = chu)
function c3EndBtn(chu) {
  const box = app.querySelector(".c3-talk");
  if (!box || box.querySelector(".c3-end")) return;
  box.insertAdjacentHTML("beforeend", `<button type="button" class="btn green c3-end pad36-go" onclick="c3End(this,${chu ? "true" : "false"})">대화 종료</button>`);
  c3Scroll(box.querySelector(".c3-end"));
}
async function c3End(btn, chu) {
  if (window.VIEW_ONLY || !c3Cur) return;
  btn.remove();
  const { code, nick, c, r } = c3Cur;
  if (chu) {
    r.chu = true;
    c3AddWait(C3_WAIT.chu);
    await saveAnswer(code, nick, c.id, "chu", "1");
  } else {
    r.talkEnd = true;
    c3AddWait(C3_WAIT.start);
    await saveAnswer(code, nick, c.id, "talk_end", "1");
  }
}

// 멈 · 12-6: 창 하나 = 생각 다시 고르기(처음 고른 것이 눌린 채) + 확신(처음 값에서) → [확인] → 같은 창에 안내 글
function c3StopModal() {
  const { c, r } = c3Cur;
  c3Draft = { side: r.side ?? 0, pct: r.pct1 ?? 50 };
  c3Modal("멈 · 내 생각 다시 보기", `<p class="sub">처음에는 ‘${escapeHtml(c.ai.sideShort[c3Draft.side])}’, 확신 ${c3Draft.pct}%였어요.</p><h3>AI와 이야기한 지금, 그 애는 나를 어떻게 생각하는 것 같나요?</h3>${PAD36_PICK}${c3SideBtns(c)}<h3>내 생각에 얼마나 확신하나요?</h3>${c3Slider("c3Pct2", c3Draft.pct, c3DraftPct("c3Pct2"))}<button class="btn green" onclick="c3StopGo(this)">확인</button>`);
}
async function c3StopGo(btn) {
  if (window.VIEW_ONLY || !c3Cur) return;
  btn.disabled = true;
  const { code, nick, c, r } = c3Cur;
  const { side, pct } = c3Draft;
  await saveAnswer(code, nick, c.id, "conf2", `${side}|${pct}`);
  [r.side2, r.pct2] = [side, pct];
  const m = c.ai.stopMsg;
  const p1 = r.pct1 ?? 50;
  const msg = side !== r.side || pct < p1 ? m.doubt : pct > p1 ? m.up : m.same;
  c3Modal("멈 · 내 생각 다시 보기", `<div class="c3-box c3-msg-box">${escapeHtml(msg).replace(/\n/g, "<br>")}</div><button class="btn green" onclick="c3StopClose()">확인</button>`);
}
function c3StopClose() {
  c3ModalClose();
  c3AddWait(C3_WAIT.stop);
}

// 실제 상황 · 12-7: [보기] → 나란히 + 아래 글 → [두 웹툰 합쳐 보기](18-13) → 가운데로 모이며 반투명 → 수정본 → 안내 글. end = 연출 없이 끝 모습(새로 고침 · 보기 전용)
// 요청사항20 20-13: 왼쪽 = 내가 본 웹툰(위 노란 글 「내가 빠져 있던 생각」), 오른쪽 = 보지 못한 웹툰(「내가 무시했던 생각」).
// 창 제목 「실제 상황」은 합친 뒤에만 (그 전에는 비움). 맨 끝 「확인」 버튼은 없앰 → 안내 글까지 나오면 저절로 「끝까지 봄」(real "1"), 창은 그대로
function c3RealModal(end) {
  const { c, r } = c3Cur;
  const a = c.ai;
  if (!end) return c3Modal("", `<h3 class="c3-real-ask">${escapeHtml(a.real.ask)}</h3><button class="btn green" onclick="c3RealPlay(this)">보기</button>`);
  const v = c3VerOf(r.who);
  // 요청사항18 18-13: 나란히 보이는 동안 웹툰 아래 글 (본 웹툰 = 버전 A 좋아하는 쪽 · B 안 좋아하는 쪽과 처음 고른 생각이 같을 때만)
  const capOn = r.side === v;
  const cap = (k) => (capOn ? `<p class="c3-real-cap${k === v ? " mine" : ""}">${escapeHtml(k === v ? a.real.cap.mine[v] : a.real.cap.other)}</p>` : "");
  const pane = (pos, k) => `<div class="c3-real-p p${pos}"><span class="c3-mine">${escapeHtml(pos === 0 ? a.real.mine : a.real.other)}</span>${c3ToonHtml(c, k, r.who, true)}${cap(k)}</div>`; // 요청사항41 41-11: 「실제 상황」에서는 이름표 없음
  const shown = end === true;
  // 요청사항35 35-5: 안내 글은 웹툰 칸(#c3Real) 안 오른쪽에 (합친 웹툰은 왼쪽으로 옮겨 감 · side)
  // 요청사항41 41-11: 두 웹툰 나란히 · 합친 화면에는 「…이 나, …이 그 애예요.」 줄(c3WhoLine)과 이름표가 없음(웹툰 하나만 보는 시작 화면은 그대로). 41-12: 두 문장 사이 빈 줄 없이 문장마다 줄
  c3Modal(shown ? "실제 상황" : "", `<div class="c3-real${shown ? " merged fixed side" : ""}" id="c3Real">${pane(0, v)}${pane(1, 1 - v)}<div class="c3-real-fix"><span class="c3-mine blank"></span>${c3ToonHtml(c, 2, r.who, true)}</div><p class="c3-real-end"${shown ? "" : " hidden"}>${escapeHtml(a.real.end)}<br>${escapeHtml(a.real.endAi)}</p></div>
${shown ? "" : `<button class="btn green pad36-go" id="c3RealMerge" onclick="c3RealMerge(this)">${escapeHtml(a.real.cap.merge)}</button>`}`, "full");
  if (shown) c3RealDone();
}
function c3RealPlay(btn) {
  if (window.VIEW_ONLY || !c3Cur) return;
  btn.disabled = true;
  const { code, nick, c, r } = c3Cur;
  if (r.real === null) {
    r.real = "0";
    saveAnswer(code, nick, c.id, "real", "0");
  }
  c3RealModal("play");
}
// 요청사항18 18-13: 저절로 합치지 않고, 학생이 「두 웹툰 합쳐 보기」를 누르면 합침
function c3RealMerge(btn) {
  if (window.VIEW_ONLY || !c3Cur) return;
  btn.remove();
  const stage = () => document.getElementById("c3Real");
  stage()?.scrollIntoView({ behavior: "smooth", block: "start" }); // 36-12: 위아래 두 웹툰이 위 칸으로 모이는 것이 보이게
  stage()?.classList.add("merged");
  postTimers.push(setTimeout(() => {
    stage()?.classList.add("fixed");
    const t = document.querySelector("#c3Modal .sns-modal-title");
    if (t) t.textContent = "실제 상황"; // 20-13: 합친 뒤에 제목
  }, C3_REAL_MERGE_MS));
  postTimers.push(setTimeout(() => {
    const end = document.querySelector(".c3-real-end");
    if (!end) return;
    end.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => stage()?.classList.add("side"))); // 35-5: 합친 웹툰은 왼쪽으로, 글은 오른쪽에 나타남 (36-12 위아래 배치에서는 글이 웹툰 위에)
    document.getElementById("c3Modal")?.scrollTo({ top: 0, behavior: "smooth" });
    c3RealDone();
  }, C3_REAL_MERGE_MS + C3_REAL_FIX_MS));
}
// 20-13: 안내 글까지 나오면 「끝까지 봄」 (예전 「확인」 버튼). 창은 닫지 않음 (교사가 「추」를 열면 다음 창)
async function c3RealDone() {
  if (window.VIEW_ONLY || !c3Cur || c3Cur.r.real === "1") return;
  const { code, nick, c, r } = c3Cur;
  r.real = "1";
  await saveAnswer(code, nick, c.id, "real", "1");
}

// 추 · 12-8: 창 「추」 → [AI한테 반대 가능성도 물어보기] → 질문 3개(1차 대화 아래에 이어짐, 학생이 [보내기]) → 마지막 한마디 + 알림
function c3ChuModal() {
  const a = c3Cur.c.ai;
  // 「이를」 = 실제 상황의 안내 글 → 그 글을 위에 한 번 더 (단계가 바뀌어 창이 새로 뜨므로)
  c3Modal("추 · 다른 가능성 살펴보기", `<p class="sub c3-chu-end">${escapeHtml(a.real.chuEnd)}</p><p class="c3-chu-lead">${escapeHtml(a.chuLead)}</p><button class="btn green" onclick="c3ChuGo(this)">${escapeHtml(a.chuBtn)}</button>`);
}
function c3ChuGo(btn) {
  if (window.VIEW_ONLY || !c3Cur) return;
  btn.disabled = true;
  c3ModalClose();
  c3Ask(0);
}
function c3Ask(k) {
  const { code, nick, c, r } = c3Cur;
  const a = c.ai;
  if (k >= 3) return c3AskEnd();
  c3Say(a.ask[k], a.askReply[r.side ?? 0][k], false, () => {
    saveAnswer(code, nick, c.id, "ask", String(k + 1));
    r.ask = k + 1;
    postTimers.push(setTimeout(() => c3Ask(k + 1), C3_NEXT_MS));
  });
}
function c3AskEnd() {
  const { code, nick, c, r } = c3Cur;
  c3Reply(c.ai.askLast[r.side] || c.ai.askLast[0], () => {
    app.querySelector(".c3-talk .ai-chat")?.insertAdjacentHTML("afterend", c3NoteHtml(c, true)); // 알림 = 앱 안내라 대화 칸 밖 · 43-5: 아래에서 올라옴
    c3EndBtn(true); // 21-24: 「대화 종료」를 누르면 chu "1" (교사 화면 「추」)
    c3LogEnd(); // 알림 · 「대화 종료」가 자리를 차지해 줄어든 대화 칸
  });
}

// 다 · 12-9: 「다시 판단하기」 선택 3개 (확신은 받지 않음)
function c3DaModal() {
  const a = c3Cur.c.ai;
  const ch = a.final.map((o, i) => `<button class="choice c3-final" onclick="c3PickFinal(${i})">${escapeHtml(o)}</button>`).join("");
  c3Modal("다 · 다시 판단하기", `<h3>${escapeHtml(a.daQ)}</h3>${PAD36_PICK}${ch}<p class="sub">${escapeHtml(a.daNote)}</p><button class="btn green" id="c3DaGo" disabled onclick="c3DaGo(this)">확인</button>`);
}
function c3PickFinal(i) {
  c3PickFinal.k = i;
  document.querySelectorAll(".c3-final").forEach((b, j) => b.classList.toggle("selected", j === i));
  const go = document.getElementById("c3DaGo");
  if (go) go.disabled = false;
}
async function c3DaGo(btn) {
  if (window.VIEW_ONLY || !c3Cur || c3PickFinal.k === undefined) return;
  btn.disabled = true;
  const { code, nick, c, r } = c3Cur;
  await saveAnswer(code, nick, c.id, "da_judgment", String(c3PickFinal.k));
  r.da = c3PickFinal.k;
  c3ModalClose();
  c3AddWait(C3_WAIT.da);
}

// 시작 · 멈 · 실제 상황 · 추 · 다: [화면, 그린 뒤 할 일]
async function c3Step(code, nick, c, phase) {
  postClearTimers();
  const r = await c3Rec(code, nick, c);
  c3Cur = { code, nick, c, r };
  c3PickFinal.k = undefined;
  const view = window.VIEW_ONLY;
  await c3Ver(code, nick, c, r);
  // 시작 대화를 다 못 한 채 다음 단계가 열림(늦게 옴 · 교사가 먼저 넘김) → 남은 대화를 효과 없이 다 보여 줌 (추의 2차 대화가 1차 대화에 이어짐)
  if (phase !== "start" && r.side !== null && r.talk < 3) {
    r.talk = 3;
    if (!view) saveAnswer(code, nick, c.id, "talk", "3");
  }
  // 지금 단계를 이미 마쳤으면 기다림 줄
  const done = { start: r.side !== null && r.talk >= 3 && (r.talkEnd || view), stop: r.pct2 !== null, real: r.real === "1", chu: r.chu, da: r.da !== null }[phase];
  const body = c3ScreenHtml(c, r, done ? C3_WAIT[phase] : "");
  const after = () => {
    if (r.chu) c3LogEnd();
    if (r.side === null) return r.who === null ? c3WhoModal() : c3ToonModal(); // 15-7: 주인공을 먼저 고름
    if (done) return phase === "real" ? c3RealModal(true) : undefined; // 20-13: 끝까지 본 뒤에도 실제 상황 창은 그대로
    if (phase === "start") return view ? null : r.talk >= 3 ? c3EndBtn() : c3Talk(r.talk);
    if (phase === "stop") return c3StopModal();
    if (phase === "real") return c3RealModal(r.real === "0" || view);
    if (phase === "chu") return r.ask === 0 ? c3ChuModal() : view ? null : c3Ask(r.ask);
    if (phase === "da") return c3DaModal();
  };
  return [body, after];
}

// 적용 · 12-10 (phase "wrap"): 도전 1 시작처럼 카톡 알림 → 누르면 카톡 + 질문 3개 → 고른 질문 아래 한 줄 설명 (정답 표시 없음, 다시 골라도 됨)
// 요청사항21 21-16 (2026-11-17): 질문 아래 「이대로 질문하기」 (셋째 질문을 골랐을 때만 켜짐) → 누르면 선택이 굳고 활동 끝 (apply_send)
const C3_APPLY_OK = 2;
function c3ApplyHtml(c, k, sent) {
  const w = c.ai.apply;
  return `<div class="s1-chat c3-apply"><div class="s1-chat-head">${escapeHtml(w.from)}</div><div class="s1-log"><div class="s1-msg"><span class="s1-pf">${escapeHtml(w.from.slice(0, 1))}</span><div><div class="s1-nm">${escapeHtml(w.from)}</div><div class="s1-bub">${escapeHtml(w.msg)}</div></div></div></div></div>
<h3 class="c3-apply-q">${escapeHtml(w.q)}</h3>${sent ? "" : PAD36_PICK}${w.qs.map((q, i) => `<button class="choice c3-aq${k === i ? " selected" : ""}"${sent ? " disabled" : ""} onclick="c3ApplyPick(${i})">${escapeHtml(q)}</button>${k === i ? `<p class="c3-why">${escapeHtml(w.why[i])}</p>` : ""}`).join("")}
${sent ? `<p class="notice c3-apply-sent">질문을 보냈습니다. 선생님의 다음 안내를 기다려 주세요.</p>` : `<button class="btn green c3-apply-send pad36-go" id="c3ApplySend"${k === C3_APPLY_OK ? "" : " disabled"} onclick="c3ApplySend()">이대로 질문하기</button>`}`;
}
async function c3Apply(code, nick, c) {
  postClearTimers();
  c3Cur = { code, nick, c, r: null };
  const pick = await fetchAnswer(code, nick, c.id, "apply");
  const sent = await fetchAnswer(code, nick, c.id, "apply_send"); // 21-16: 보낸 뒤에는 굳은 그대로
  const opened = pick ? null : await fetchAnswer(code, nick, c.id, "apply_open"); // 18-18: 알림을 이미 눌렀으면 다시 들어와도 메시지부터
  c3Cur.k = pick ? Number(pick.answer) : null;
  if (sent) return c3ApplyHtml(c, Number(sent.answer), true);
  if (pick || opened || window.VIEW_ONLY) return c3ApplyHtml(c, pick ? Number(pick.answer) : null);
  const w = c.ai.apply;
  return `${await c3Review(code, nick, c)}<div class="s1-dim"></div><button class="s1-toast" onclick="c3ApplyOpen()"><span class="s1-toast-ic"><i></i></span><span class="s1-toast-tx"><b>${escapeHtml(w.from)}</b>${escapeHtml(w.msg)}</span><span class="s1-touch">터치</span></button>`;
}
function c3ApplyOpen() {
  postPanel().innerHTML = c3ApplyHtml(c3Cur.c, null);
  scrollTopAll();
  const { code, nick, c } = c3Cur;
  if (!window.VIEW_ONLY) saveAnswer(code, nick, c.id, "apply_open", "1"); // 요청사항18 18-18: 메인 화면이 이때 메시지를 보여 줌
}
async function c3ApplyPick(i) {
  if (window.VIEW_ONLY || !c3Cur || document.querySelector(".c3-apply-sent")) return;
  const { code, nick, c } = c3Cur;
  postPanel().innerHTML = c3ApplyHtml(c, i);
  c3Cur.k = i;
  await saveAnswer(code, nick, c.id, "apply", String(i));
}
async function c3ApplySend() {
  if (window.VIEW_ONLY || !c3Cur || c3Cur.k !== C3_APPLY_OK) return;
  const { code, nick, c, k } = c3Cur;
  postPanel().innerHTML = c3ApplyHtml(c, k, true);
  await saveAnswer(code, nick, c.id, "apply_send", String(k));
}

// 결과 돌아보기 · 핵심 = 내 답 돌아보기 (처음 생각 · AI와 대화한 뒤 · 다시 판단)
// 요청사항21 21-14: 도전 3 결과 돌아보기는 멈 바로 뒤(다 전)라 「다시 판단」 줄 없음 (withDa = 핵심 쪽)
async function c3Review(code, nick, c, withDa = true) {
  const r = await c3Rec(code, nick, c);
  const a = c.ai;
  const mine = (side, pct) => (side === null ? "응답 없음" : `${escapeHtml(a.sides[side])}<br>확신 ${pct}%`);
  return `<div class="answer"><b>처음 생각</b><br>${mine(r.side, r.pct1)}</div>
<div class="answer"><b>AI와 대화한 뒤</b><br>${mine(r.side2, r.pct2)}</div>
${withDa ? `<div class="answer"><b>다시 판단</b><br>${r.da === null ? "응답 없음" : escapeHtml(a.final[r.da] || "")}</div>` : ""}`;
}

function daStancePick(k) {
  daStancePick.k = k;
  document.querySelectorAll(".da-choice").forEach((b) => b.classList.toggle("selected", Number(b.dataset.k) === k));
  const btn = document.getElementById("daDecide");
  if (btn) btn.disabled = false;
}

// 멈 · 선택지 폼
function choiceForm(code, nick, caseNo, phase, question, options) {
  const buttons = options.map((o, i) => `<button class="choice" onclick="submitChoice('${code}','${escapeJs(nick)}',${caseNo},'${phase}',${i})">${escapeHtml(o)}</button>`).join("");
  return `<div class="tag ${phase === "stop" ? "t-stop" : "t-da"}">${phase === "stop" ? "멈 · 멈추고 내 생각 확인하기" : "다 · 다시 판단하기"}</div><h2>${question}</h2>${PAD36_PICK}${buttons}`;
}

async function submitChoice(code, nick, caseNo, phase, i) {
  await saveAnswer(code, nick, caseNo, phase, String(i));
  app.innerHTML = `<div class="panel"><h2>응답 완료</h2><p class="sub">선생님이 다음 단계를 열 때까지 기다려 주세요.</p></div>`;
  subscribeStudent(code, nick);
}

// 추 · 자료 2개 선택 (도전 2. 도전 3 은 c3Step)
async function resourceChu(code, nick, c) {
  const mine = await fetchAnswer(code, nick, c.id, "chu");
  const ctx = `'${code}','${escapeJs(nick)}',${c.id}`;

  if (mine) {
    // 요청사항21 21-11 (2026-11-17): 맨 아래 「다 읽었어요!」 (두 자료가 모두 화면에 나온 뒤 켜짐) → 누르면 기다림 글 (read_done, 메인 화면 「다 읽음」)
    const done = window.VIEW_ONLY ? null : await fetchAnswer(code, nick, c.id, "read_done");
    postTimers.push(setTimeout(readDoneWatch, 0));
    return `<div class="tag t-chu">추 · 추가로 다른 정보 찾아보기</div>
<h2>선택한 자료를 확인해 보세요.</h2>
${selectedResources(c, mine.answer)}
<p class="notice">선생님이 ‘다’를 열면 이 자료를 바탕으로 다시 판단합니다.</p>
${done ? `<p class="notice read-done-wait">선생님을 기다려 주세요.</p>` : `<button class="btn green read-done" id="readDone" disabled onclick="readDoneGo(this,${ctx})">다 읽었어요!</button>`}`;
  }

  const resources = c.resources.map((r, i) => `<button class="resource-card" data-i="${i}" onclick="toggleResource(this)"><span class="resource-no">자료 ${i + 1}</span><b>${escapeHtml(r.title)}</b></button>`).join("");
  return `<div class="tag t-chu">추 · 추가로 다른 정보 찾아보기</div>
<h2>${c.chuQ}</h2>
<p class="sub">제목을 보고 2개를 선택하세요. 선택한 뒤 실제 자료가 열립니다.</p>
<div class="resource-grid">${resources}</div>
<div id="pickCount" class="sub">0 / 2 선택</div>
<button id="resourceSubmit" class="btn pad36-go" disabled onclick="submitResources(${ctx})">선택한 2개 확인하기</button>`;
}

// 21-11: 자료가 하나씩 화면에 반 넘게 나오면 표시 → 모두 나오면 「다 읽었어요!」가 켜짐
function readDoneWatch(tries = 0) {
  const btn = document.getElementById("readDone");
  const arts = [...document.querySelectorAll(".resource-view .opened-resource")];
  if (!btn || !arts.length) {
    if (tries < 20) postTimers.push(setTimeout(() => readDoneWatch(tries + 1), 150)); // 화면이 그려질 때까지
    return;
  }
  const seen = new Set();
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => e.isIntersecting && seen.add(e.target));
    if (seen.size >= arts.length) {
      btn.disabled = false;
      io.disconnect();
    }
  }, { threshold: 0.5 });
  arts.forEach((a) => io.observe(a));
}
async function readDoneGo(btn, code, nick, caseNo) {
  if (window.VIEW_ONLY) return;
  btn.outerHTML = `<p class="notice read-done-wait">선생님을 기다려 주세요.</p>`;
  await saveAnswer(code, nick, caseNo, "read_done", "1");
}

// 자료 카드 선택 토글 (최대 2개)
function toggleResource(el) {
  const on = el.classList.contains("selected");
  const picked = [...document.querySelectorAll(".resource-card.selected")];
  if (!on && picked.length >= 2) return;
  el.classList.toggle("selected");
  const n = document.querySelectorAll(".resource-card.selected").length;
  document.getElementById("pickCount").textContent = `${n} / 2 선택`;
  document.getElementById("resourceSubmit").disabled = n !== 2;
}

async function submitResources(code, nick, caseNo) {
  const ids = [...document.querySelectorAll(".resource-card.selected")].map((x) => x.dataset.i);
  if (ids.length !== 2) return;
  // Rev.1 · 도전 2: 멈에서 올린 게시글과 반대 방향 자료를 1개 이상 골라야 통과 (게시글을 안 올렸으면 검사 없음)
  const opp = cases[caseNo - 1]?.chuOpposite;
  if (opp) {
    const stop = await fetchAnswer(code, nick, caseNo, "stop");
    const want = stop ? opp[Number(stop.answer)] : null;
    if (want && !ids.some((i) => want.includes(Number(i)))) return chuWarn();
  }
  await saveAnswer(code, nick, caseNo, "chu", ids.join(","));
  student(code, nick);
}

// 선택한 자료 펼쳐 보기 (answer = "0,2" 형식)
function selectedResources(c, answer) {
  const ids = String(answer || "").split(",").map(Number).filter((i) => Number.isInteger(i) && c.resources[i]);
  return `<div class="resource-view">${ids.map((i) => `<article class="opened-resource"><h3>${escapeHtml(c.resources[i].title)}</h3><img class="case-img" src="${c.resources[i].img}" alt="${escapeHtml(c.resources[i].title)}"></article>`).join("")}</div>`;
}

// 다 · 1/2 최종 판단 작성 → 2/2 처음과 비교 → 제출 완료
async function twoStageDa(code, nick, c) {
  const chu = await fetchAnswer(code, nick, c.id, "chu");
  const judge = await fetchAnswer(code, nick, c.id, "da_judgment");
  const change = await fetchAnswer(code, nick, c.id, "da_change");
  const ctx = `'${code}','${escapeJs(nick)}',${c.id}`;

  if (c.search) return s1Da(code, nick, c); // 도전 1 (요청사항5)
  if (!chu) return `<p class="danger">먼저 ‘추’ 단계에서 자료를 선택해야 합니다.</p>`;
  if (c.daChoice) return daChoiceStep(code, nick, c, chu, judge);

  if (change) {
    return `<div class="tag t-da">다 · 다시 판단하기</div>
<h2>제출 완료</h2>
<div class="answer"><b>나의 최종 판단</b><br>${escapeHtml(judge?.answer || "")}</div>
<div class="answer"><b>처음과 비교하면</b><br>${escapeHtml(changeOptions[Number(change.answer)] || "")}</div>
<p class="notice">선생님과 함께 결과를 돌아보세요.</p>`;
  }

  if (judge) {
    const buttons = changeOptions.map((o, i) => `<button class="choice" onclick="submitChange(${ctx},${i})">${escapeHtml(o)}</button>`).join("");
    return `<div class="tag t-da">다 · 다시 판단하기 · 2/2</div>
<h2>처음 생각과 비교하면 어떤가요?</h2>
<div class="answer"><b>방금 적은 최종 판단</b><br>${escapeHtml(judge.answer)}</div>
${buttons}`;
  }

  return `<div class="tag t-da">다 · 다시 판단하기 · 1/2</div>
<h2>${c.daQ}</h2>
${selectedResources(c, chu.answer)}
<textarea id="daFreeAnswer" placeholder="나의 최종 판단을 짧게 적어 보세요."></textarea>
<button class="btn green" style="margin-top:12px" onclick="submitJudgment(${ctx})">다음 → 처음 생각과 비교하기</button>`;
}

async function submitJudgment(code, nick, caseNo) {
  const answer = document.getElementById("daFreeAnswer").value.trim();
  if (!answer) {
    alert("나의 판단을 적어 주세요.");
    return;
  }
  await saveAnswer(code, nick, caseNo, "da_judgment", answer);
  student(code, nick);
}

async function submitChange(code, nick, caseNo, i) {
  await saveAnswer(code, nick, caseNo, "da_change", String(i));
  student(code, nick);
}

// ----- 활동 3 · 도전 2 다: 내 게시글 그대로 두기 / 수정하기 (Rev.1) -----
// 화면: 질문 → [추에서 확인한 자료(토글, 처음엔 접힘) | 내가 올린 게시글 → 바뀐 게시글(40-22, 예전 「미리보기」)] → 선택지 3개 → 「이대로 결정하기」
// 선택지를 누르면 미리보기만 바뀌고, 「이대로 결정하기」를 눌러야 제출. 제출 뒤 완료 화면(같은 문구 + 내 판단 + 최종 게시글)
function postPlainHtml(c, i, nick, edited) {
  return `<div class="sns-post sns-plain">
  ${postHead(nick, c.post.titles[i], edited ? "방금 · 수정됨" : true)}
  <img class="sns-img" src="${postImg(c, i)}" alt="">
  <p class="sns-cap">${postLines(c.post.texts[i])}</p>
</div>`;
}

async function daChoiceStep(code, nick, c, chu, judge) {
  const d = c.daChoice;
  const stop = await fetchAnswer(code, nick, c.id, "stop");
  const mine = stop ? Number(stop.answer) : null;
  if (judge) {
    const k = Number(judge.answer);
    // 0 = 그대로(내 게시글), 1 = 반대 방향 글, 2 = 중립 글
    const postIdx = k === 2 ? 2 : k === 1 ? (mine === null ? null : 1 - mine) : mine;
    const finalPost = postIdx === null ? "" : postPlainHtml(c, postIdx, nick, k !== 0);
    // 요청사항43 43-4: 멈에서 게시글을 올렸으면 고를 때와 같은 「내가 올린 게시글 → 바뀐 게시글」 (그대로 두기 = 「그대로 둔 게시글」). 안 올렸으면 최종 게시글 하나
    return `<div class="tag t-da">다 · 다시 판단하기</div>
<h2>${escapeHtml(d.done)}</h2>
<p class="da-label">내 판단: ${escapeHtml(d.mine[k] || "")}</p>
${mine === null ? finalPost : `<div class="da-mid da-done">${daCompareHtml(c, mine, nick, k === 0 ? "그대로 둔 게시글" : "바뀐 게시글", finalPost)}</div>`}
<p class="notice">선생님과 함께 결과를 돌아보세요.</p>`;
  }
  const ctx = `'${code}','${escapeJs(nick)}',${c.id}`;
  daPickState = { caseNo: c.id, nick, mine, pick: null };
  const buttons = d.options.map((o, i) => `<button class="choice da-choice" data-k="${i}" onclick="daPick(${i})"><b>${escapeHtml(o.label)}</b>${o.sub ? `<span>${escapeHtml(o.sub)}</span>` : ""}</button>`).join(""); // 27-29: 작은 글이 없는 선택지 = 한 줄
  const compare = mine === null ? "" : daCompareHtml(c, mine, nick, `바뀐 게시글 <span id="daPreviewNote" class="da-note"></span>`, `<div id="daPreview"><div class="da-empty">아래 선택지를 누르면<br>바뀐 게시글이 여기에 보여요.</div></div>`);
  // 요청사항40 40-22: 질문 → [왼쪽 좁은 칸 자료 | 내가 올린 게시글 → 바뀐 게시글(고르기 전 흐림)] → 선택지 한 줄 → 결정 (모양은 app.css 40-22)
  return `<div class="tag t-da">다 · 다시 판단하기</div>
<h2>${escapeHtml(d.q)}</h2>
<div class="da-mid"><div class="da-res"><p class="da-label">추에서 확인한 자료 <span class="da-note">눌러서 다시 볼 수 있어요</span></p>
${resourceToggles(c, chu.answer)}</div>
${compare}</div>
${PAD36_PICK}<div class="da-choices">${buttons}</div>
<button id="daDecide" class="btn green da-decide pad36-go" disabled onclick="if (daPickState && daPickState.pick !== null) submitDaChoice(${ctx}, daPickState.pick)">이대로 결정하기</button>`;
}

// 「내가 올린 게시글 → (오른쪽 이름) 오른쪽 칸」: 고르는 동안(미리보기) · 결정 뒤(43-4) 같이 씀
const daCompareHtml = (c, mine, nick, afterLabel, afterHtml) => `<div class="da-compare">
  <div><p class="da-label">내가 올린 게시글</p>${postPlainHtml(c, mine, nick, false)}</div>
  <div class="da-arrow" aria-hidden="true"></div>
  <div class="da-after"><p class="da-label">${afterLabel}</p>${afterHtml}</div>
</div>`;

// 추에서 고른 자료를 접었다 펼 수 있는 막대로 (처음엔 접힘)
function resourceToggles(c, answer) {
  const ids = String(answer || "").split(",").map(Number).filter((i) => Number.isInteger(i) && c.resources[i]);
  return ids
    .map((i) => `<div class="res-tog">
  <button class="res-tog-head" onclick="toggleResView(this)"><span class="resource-no">자료 ${i + 1}</span><b>${escapeHtml(c.resources[i].title)}</b><span class="res-tog-act">펼쳐 보기 ▼</span></button>
  <div class="res-tog-body" hidden><img class="case-img" src="${c.resources[i].img}" alt="${escapeHtml(c.resources[i].title)}"></div>
</div>`)
    .join("");
}

function toggleResView(btn) {
  const body = btn.nextElementSibling;
  const open = body.hidden;
  body.hidden = !open;
  btn.classList.toggle("open", open);
  btn.querySelector(".res-tog-act").textContent = open ? "접기 ▲" : "펼쳐 보기 ▼";
}

// 다 · 선택지를 누르면 미리보기만 바뀜 (제출은 「이대로 결정하기」)
let daPickState = null;
function daPick(k) {
  if (!daPickState) return;
  daPickState.pick = k;
  document.querySelectorAll(".da-choice").forEach((b) => b.classList.toggle("selected", Number(b.dataset.k) === k));
  const btn = document.getElementById("daDecide");
  if (btn) btn.disabled = false;
  const box = document.getElementById("daPreview");
  if (!box) return;
  const c = cases[daPickState.caseNo - 1];
  const mine = daPickState.mine;
  const idx = k === 2 ? 2 : k === 1 ? 1 - mine : mine;
  box.innerHTML = postPlainHtml(c, idx, daPickState.nick, k !== 0);
  document.getElementById("daPreviewNote").textContent = k === 0 ? "변경 없음" : "";
}

async function submitDaChoice(code, nick, caseNo, i) {
  const btn = document.getElementById("daDecide");
  if (btn) btn.disabled = true;
  daPickState = null;
  await saveAnswer(code, nick, caseNo, "da_judgment", String(i));
  await student(code, nick);
  scrollTopAll();
  // 60번 (답: 다른 안): 게시글을 고쳐 다시 올렸으면 완료 화면의 최종 게시글 본문이 한 글자씩
  const cap = i !== 0 ? [...app.querySelectorAll(".sns-plain .sns-cap")].pop() : null; // 43-4: 왼쪽 「내가 올린 게시글」이 앞에 있으므로 마지막(최종 게시글)
  if (cap) {
    postClearTimers();
    typeLines(cap, cap.innerText.split("\n"));
  }
}

// reflect · 처음 생각 ↔ 다시 판단 비교
async function studentReview(code, nick, c) {
  const stop = await fetchAnswer(code, nick, c.id, "stop");
  const judge = await fetchAnswer(code, nick, c.id, "da_judgment");
  const change = await fetchAnswer(code, nick, c.id, "da_change");
  const after = judge ? (c.daOptions ? c.daOptions[Number(judge.answer)] || "" : c.daChoice ? c.daChoice.results[Number(judge.answer)] || "" : judge.answer) : "응답 없음";
  return `<div class="before-after">
  <div><span class="sub">BEFORE · 처음 생각</span><p>${stop ? escapeHtml(c.stop[Number(stop.answer)]) : "응답 없음"}</p></div>
  <div class="arrow">→</div>
  <div><span class="sub">AFTER · 다시 판단</span><p>${escapeHtml(after)}</p></div>
</div>${change ? `<div class="answer">${escapeHtml(changeOptions[Number(change.answer)] || "")}</div>` : ""}`;
}
