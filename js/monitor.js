// =====================================================================
// monitor.js · 교사용 보조 화면 (Rev.1 · 수정계획 Ver.2 §1-1, F-4 · 2026-11-04 재구성)
// - 주소: ?role=monitor&code=방코드. 뷰어 상단 "보조 링크" 버튼이 이 주소를 새 창으로 엶 (29-4) → 두 번째 모니터로 옮겨 씀
// - 왼쪽: 탭 「반 현황」(진행률 · 학생별 표 · 활동 1 첫 영상 격자) / 「학생 화면」(고른 번호의 화면, iframe ?view=1 보기 전용)
// - 요청사항9 9-5 (2026-11-10): 파워포인트 발표자 보기처럼. 머리 줄 시각 · 지난 시간 / 왼쪽 탭 「지금 화면」 추가 / 오른쪽 위 「▶ 누르면」(다음 쪽 · 다음 단계) / 오른쪽 아래 대본(가− 가+) / 맨 아래 쪽 이동
// - 오른쪽: 교사 대본 (cue.js). 메인 화면의 지금 쪽·단계를 따라감 (뷰어가 쪽을 넘길 때 responses 에 남기는 phase "deck" 기록)
//   · 위쪽 쪽 버튼(「(미리보기)」 표기) · 단계 탭은 대본 미리 보기만 (메인 화면은 바뀌지 않음).
//     「메인 화면 쪽으로 / 단계로 돌아가기」를 누르거나 메인 화면이 움직이면 메인 화면의 쪽·단계로 돌아옴
//   · 「한 명 뽑기」: 보조 화면에서만 뽑고 보여 줌 (TV 에는 나오지 않음)
// - 조작 구분: 쪽 넘기기 · 도전 · 멈추다 열기는 메인 화면에서만. 보조 화면은 자기 안의 탭 · 학생 고르기 · 미리 보기 · 뽑기만
// =====================================================================

let monCode = null;
let monNick = null;
let monChannel = null;
let monTabName = "now"; // "now" | "away" | "drop" (요청사항20 20-3: 「반 현황」 탭 없앰 · 요청사항21 21-27: 「학생 화면」 탭 없앰, 「제외 N명」 탭)
let monView = null; // 대본 미리 보기 { idx, caseNo, step } (null = 메인 화면 따라감)
let monNowKey = ""; // 메인 화면의 지금 쪽·단계 (바뀌면 미리 보기를 풂)
let monData = null; // 마지막으로 받은 방·응답 (대본 탭을 누를 때 다시 받지 않고 그림)
let monSeq = 0;
let monNowPaneKey = ""; // 새로 받기가 겹치면 마지막 것만 그림 (늦게 도착한 옛 기록이 화면을 덮지 않게)

async function monitorOpen(code) {
  if (!/^\d{4}$/.test(code)) {
    app.innerHTML = `<div class="brand">TEACHER MONITOR</div><h1 class="title">교사용 보조 화면</h1>
<div class="panel"><label>방 코드 4자리</label><input id="monCodeInput" maxlength="4" inputmode="numeric" placeholder="0000" style="margin:12px 0">
<button class="btn" onclick="location.search='?role=monitor&code='+document.getElementById('monCodeInput').value.trim()">열기</button></div>`;
    return;
  }
  const room = await findRoom(code);
  if (!room) {
    app.innerHTML = `<div class="panel"><h2>방 ${escapeHtml(code)} 을 찾을 수 없습니다.</h2><p class="sub">교사 화면에서 방을 먼저 만들어 주세요.</p></div>`;
    return;
  }
  monCode = code;
  monTabName = sessionStorage.getItem("mon_tab:" + code) || "now";
  document.body.classList.add("monitor-on");
  // 요청사항24 24-5 · 24-7 (2026-11-19): 머리 줄 / 왼쪽 세로 「수업 흐름」 칸 / 오른쪽 = 탭 줄 + 상자 넷(왼쪽 「현재 화면」 · 「교사 체크리스트」, 오른쪽 「▶ 다음 화면」 · 「교사 진행 대본」)
  // 탭을 누르면 「현재 화면」 상자 자리만 바뀜. 예전 가로 타임라인(monLine) · 맨 아래 쪽 넘겨 보기 줄(monFoot)은 없앰
  app.innerHTML = `<div class="mon mon2">
  <header class="mon-head">
    <h1 class="mon-title">콩이 실종 사건</h1>
    <span class="mon-badge">교사용 보조 화면</span>
    <button type="button" class="mon-code" onclick="monCodeAsk(false)" title="다른 방 코드를 넣어 방을 바꿉니다">방 코드 <b>${escapeHtml(code)}</b></button> <!-- 25-4 -->
    <span id="monState" class="mon-state"></span>
    <span class="mon-now">지금 <b id="monNowT"></b></span>
    <span class="mon-headbtns">${guideBtnHtml("common")}${fsButtonHtml()}</span> <!-- 요청사항19 19-12 ? 버튼 · 19-15 전체화면 -->
  </header>
  <div class="mon-main">
    <aside id="monFlow" class="mon-flow"></aside>
    <div class="mon-work">
      <div class="mon-ltabs">
        <button type="button" class="mon-ltab" data-tab="now" onclick="monitorTab('now')">지금 화면</button>
        <button type="button" class="mon-ltab" data-tab="prog" onclick="monitorTab('prog')">학생 현황</button> <!-- 24-6: 「학생 진행」 → 「학생 현황」 -->
        <button type="button" class="mon-ltab" data-tab="away" onclick="monitorTab('away')"><span class="mon36-tabt">딴짓 0명 · 제외 0명</span><b class="mon36-badge" hidden></b></button> <!-- 23-9 -->
      </div>
      <div class="mon-grid4">
        <div class="mon-col">
          <section class="mbox mon-cur"><h3 id="monCurHead"></h3>
            <div id="monNowPane" class="mon-pane mon-in"><div id="monNowPic"></div></div>
            <div id="monProgPane" class="mon-pane mon-in"></div>
            <div id="monAwayPane" class="mon-pane mon-in mon-awaypane"></div>
          </section>
          <section class="mbox mon-todo" id="monTodo"></section>
        </div>
        <div class="mon-col" id="monCue"></div>
      </div>
    </div>
  </div>
</div>`;
  monClockStart();
  monitorTab(monTabName);
  await monitorRefresh();
  monitorSubscribe();
}

// 왼쪽 탭 (보조 화면 안에서만 바뀜) · 24-5: 「현재 화면」 상자 자리만 바뀜
function monitorTab(name) {
  monTabName = name === "drop" || name === "away" ? "away" : name === "prog" ? "prog" : "now"; // 23-9: 예전 「제외」 탭 = 합친 탭
  sessionStorage.setItem("mon_tab:" + monCode, monTabName);
  document.querySelectorAll(".mon-ltabs .mon-ltab").forEach((b) => b.classList.toggle("on", b.dataset.tab === monTabName));
  const panes = { now: "monNowPane", prog: "monProgPane", away: "monAwayPane" };
  for (const [k, id] of Object.entries(panes)) {
    const el = document.getElementById(id);
    if (el) el.hidden = monTabName !== k;
  }
  monCurHead();
}
// 「현재 화면」 상자 제목 줄 (탭마다)
function monCurHead() {
  const h = document.getElementById("monCurHead");
  const d = monData;
  if (!h) return;
  if (monTabName === "prog") h.innerHTML = monProgHead || "학생 현황";
  else if (monTabName === "away") h.innerHTML = `딴짓 · 제외 <small>${d ? `딴짓 ${d.nicks.filter((n) => monIsAway(n)).length}명 · 제외 ${d.dropped.length}명` : ""}</small>`;
  else {
    const e = d && d.nowIdx >= 0 ? DECK_ORDER[d.nowIdx] : null;
    h.innerHTML = `현재 화면${e !== null ? ` <small>${entryNo(e)}쪽</small>${isPadEntry(e) ? `<span class="r"><span class="mini pad">패드로 활동 중</span></span>` : ""}` : ""}`; // 25-3 딱지 · 25-8: 「PPT 쪽」 · 「웹앱 쪽」 딱지는 뺌
  }
}

// 요청사항21 21-27 (2026-11-17): 「학생 화면」 탭(학생마다 화면 띄우기 · 붉은 테두리 · 「다른 화면」 딱지)은 없앰

// 25-4: 방 코드 칸 (머리 줄 「방 코드」를 누름 · 방이 바뀜). 4자리를 넣으면 그 방의 보조 화면으로 (바뀐 방은 닫을 수 없음)
function monCodeAsk(moved) {
  if (document.getElementById("monCodeBox")) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="ui-modal" id="monCodeBox"><div class="ui-dialog mon-codebox">
<p class="ui-msg">${moved ? ROOM_MOVED_TEXT : "다른 방의 코드 4자리를 입력하세요."}</p>
<input id="monCodeNew" maxlength="4" inputmode="numeric" placeholder="0000" oninput="monCodeTry(this)">
<p class="join-count bad" id="monCodeMsg" hidden></p>
${moved ? "" : `<div class="ui-btns"><button class="btn alt" onclick="document.getElementById('monCodeBox').remove()">취소</button></div>`}
</div></div>`);
  document.getElementById("monCodeNew").focus();
}
async function monCodeTry(el) {
  const code = el.value.replace(/\D/g, "").slice(0, 4);
  if (el.value !== code) el.value = code;
  const msg = document.getElementById("monCodeMsg");
  msg.hidden = true;
  if (code.length < 4) return;
  const room = await findRoom(code);
  if (el.value !== code) return;
  if (!room || room.phase === ROOM_MOVED) {
    msg.textContent = JOIN_NO_ROOM;
    msg.hidden = false;
    return;
  }
  location.search = "?role=monitor&code=" + code;
}

function monitorSubscribe() {
  if (monChannel) sb.removeChannel(monChannel);
  monChannel = sb
    .channel("m-" + monCode + "-" + Math.random())
    .on("postgres_changes", { event: "*", schema: "public", table: "responses", filter: `room_code=eq.${monCode}` }, () => monitorRefresh())
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rooms", filter: `code=eq.${monCode}` }, () => monitorRefresh())
    .subscribe();
}

// 단계 이름 (교사용 표시)
function stageName(room) {
  if (room.phase === "ready") return "활동 1 전 · 학생 대기";
  if (room.phase === "waiting") return "대기 중 (선생님 화면 보기)";
  if (room.current_case === 0) return room.phase === "pick" ? "① 활동 1 · 첫 영상 선택" : "① 활동 1 · 1차 수사";
  if (room.current_case === 4) return room.phase === "algo" ? "② 활동 2 · 알고리즘 설정" : "② 활동 2 · 재수사"; // 요청사항20 20-6: 「재수사 시작 전」 쪽을 지움
  if (room.current_case === 5) return "④ CCTV 뒤 · 지아강에게 전송";
  const ph = { intro: "소개", start: "시작", stop: "멈", real: "실제 상황", chu: "추", da: "다", reflect: "결과 돌아보기", video: "영상", core: "핵심", wrap: "적용", clear: "모든 도전 완료" }[room.phase] || room.phase;
  return `③ 활동 3 · 도전 ${room.current_case} · ${ph}`;
}

// ----- 메인 화면의 지금 쪽 · 단계 -----

// 지금 쪽 (DECK_ORDER 위치). 뷰어 기록이 없으면 방 상태로 짐작, 그래도 모르면 -1
function monNowIndex(room, resp) {
  const pos = resp.find((x) => x.nickname === DECK_POS_NICK && x.phase === DECK_POS_PHASE);
  if (pos) {
    const i = DECK_ORDER.findIndex((e) => String(e) === pos.answer);
    if (i >= 0) return i;
  }
  if (room.phase === "ready" || room.phase === "waiting") return -1;
  const slot = room.current_case === 4 && room.phase === "algo" ? "app2a" : stageEntryOf(room); // 16-1: 단계 쪽
  return DECK_ORDER.indexOf(slot);
}

// 웹앱 칸의 지금 단계 { caseNo, step } (방이 그 칸의 활동이 아니면 null)
function monNowStep(entry, room, d) {
  if (!APP_SLOTS[entry] || !APP_SLOTS[entry].cases.includes(room.current_case) || room.phase === "ready" || room.phase === "waiting") return null;
  if (entry === "app1a") return { caseNo: 0, step: "pick" }; // 요청사항7 7-1: 36쪽 첫 영상 고르기
  if (entry === "app1") return { caseNo: 0, step: "watch" };
  if (entry === "app2a") return { caseNo: 0, step: "algo" };
  if (slotOf(entry) === "app2") return { caseNo: 0, step: room.extra_open || d.allDone2 ? "input" : "watch" }; // 20-6: 「재수사 시작 전」 단계 없음
  if (entry === "app4") return { caseNo: 0, step: "send" };
  return { caseNo: room.current_case, step: room.phase };
}

// 칸의 단계 목록 (app3 은 도전별)
function cueSteps(entry, caseNo) {
  const c = CUES[slotOf(entry)]; // 16-1: 단계 쪽은 원래 칸의 대본
  if (!c || Array.isArray(c)) return null;
  if (c.cases) return c.cases[caseNo] || c.cases[1];
  return c.steps;
}

// ----- 새로 받기 · 그리기 -----

async function monitorRefresh() {
  const seq = ++monSeq;
  const room = await fetchRoom(monCode);
  if (!room) return;
  if (room.phase === ROOM_MOVED) return monCodeAsk(true); // 25-4: 메인 화면이 새 방을 만듦
  const raw = await fetchRoomResponses(monCode);
  if (seq !== monSeq) return;
  // 요청사항10 10-19: 하차한 번호는 셈에서 뺌 (d.dropped = 하차 묶음). 「학생 화면」 탭의 번호 목록에는 그대로 둠 · 요청사항19 19-17: 화면 글 「하차」 → 「제외」
  const dropSet = droppedSet(raw);
  const resp = withoutDropped(raw, dropSet);
  const allJoined = raw.filter((x) => x.case_no === 0 && x.phase === "joined").sort(groupSort).map((x) => x.nickname);
  const joined = resp.filter((x) => x.case_no === 0 && x.phase === "joined").sort(groupSort);
  const nicks = joined.map((x) => x.nickname);
  const has = (phase, nick, caseNo = 0) => resp.some((x) => x.case_no === caseNo && x.phase === phase && x.nickname === nick);
  const get = (phase, nick, caseNo = 0) => resp.find((x) => x.case_no === caseNo && x.phase === phase && x.nickname === nick)?.answer;
  const d = { room, resp, joined, nicks, N: nicks.length, has, get, dropped: allJoined.filter((n) => dropSet.has(n)) };
  d.allDone2 = d.N > 0 && nicks.every((n) => has("kongi_judgment2", n));
  monData = d;

  d.allJoined = allJoined; // 21-27: 「제외 N명」 탭의 번호 (제외한 번호 포함)

  // 메인 화면의 지금 쪽·단계가 바뀌면 미리 보기를 풀고 따라감
  const nowIdx = monNowIndex(room, resp);
  const now = nowIdx >= 0 ? monNowStep(DECK_ORDER[nowIdx], room, d) : null;
  const key = `${nowIdx}|${now ? now.caseNo + ":" + now.step : ""}`;
  if (key !== monNowKey) {
    monNowKey = key;
    monView = null;
  }
  d.nowIdx = nowIdx;
  d.now = now;
  // 9-5 의 「메인 화면 쪽이 바뀌면 왼쪽 탭을 저절로」는 요청사항20 20-3 으로 없앰 (탭은 교사가 고른 그대로)

  // 24-5: 머리 줄 = 메인 화면 쪽 번호 · 구간 이름 (수업 흐름 칸의 큰 묶음)
  const grp = monPlanNow()?.group || "";
  document.getElementById("monState").innerHTML = nowIdx >= 0 ? `메인 화면 <b>${nowIdx + 1} / ${DECK_ORDER.length}쪽</b>${grp ? ` · ${escapeHtml(grp)}` : ""}` : "메인 화면 쪽 정보 없음";

  // 요청사항10 10-12 의 머리 줄 붉은 글 「다른 화면 N명 · 번호들」은 요청사항20 20-4 로 지움 → 「딴짓 N명」 탭
  monitorNowPane(d);
  monitorProgPane(d);
  monitorAway(d);
  // 요청사항40 40-3: 메인 화면 29쪽 설명 창이 떠 있는 동안(+ 닫은 뒤 3초) 「학생 현황」 탭 노란 테두리 깜박임 (teacher.js tvHint29 · 메인 화면이 29쪽에 있을 때만)
  document.querySelector('.mon-ltab[data-tab="prog"]')?.classList.toggle("mon40-blink", DECK_ORDER[nowIdx] === "app1a" && raw.some((x) => x.nickname === DECK_POS_NICK && x.phase === HINT40_PHASE && x.answer === "1"));
  monitorCue();
  monCurHead();
  monClockAuto(d);
  monFlowDraw();
}

// ----- 「학생 현황」 (요청사항23 23-7 · 23-8 → 요청사항24 24-6, 2026-11-19) -----
// 메인 화면 웹앱 쪽이 그릴 때마다 남기는 내용(teacher.js tvBarReport · responses 「교사」 · phase tvbar)으로 번호별 표 두 개
// 상태 = 끝남(하늘색 「확정」 · 「제출」 등) / 하는 중(노란 「진행 중」, 줄 바탕도 옅은 노랑) / 시작 안 함(붉은 「미확정」 · 「미제출」 등)
// 제목 줄 = 「학생 현황」 · 단계 이름 · 요약 딱지 셋. 23-8 의 숫자 칸 · 안내 글은 요약 딱지로 줄임 (나머지 숫자는 뺌)
const MON_PROG_NONE = "지금은 학생 패드를 쓰지 않는 쪽입니다.";
let monProgHead = "";
function monProgState(r) {
  const [, text, wait, , alert] = r;
  if (!wait) return "ok";
  return alert || /^(아직|대기|—|-)/.test(String(text)) ? "no" : "ing";
}
function monitorProgPane(d) {
  const el = document.getElementById("monProgPane");
  if (!el) return;
  const entry = d.nowIdx >= 0 ? String(DECK_ORDER[d.nowIdx]) : "";
  const row = d.resp.find((x) => x.nickname === DECK_POS_NICK && x.phase === TVBAR_PHASE);
  let t = null;
  try {
    t = row ? JSON.parse(row.answer) : null;
  } catch (e) {
    t = null;
  }
  if (!entry || !APP_SLOTS[entry] || !t || t.entry !== entry) {
    monProgHead = "학생 현황";
    el.innerHTML = `<p class="mon-awaynone">${MON_PROG_NONE}</p>`;
    return;
  }
  const [okW, noW] = t.words || ["제출", "미제출"];
  const rows = (t.rows || []).filter((r) => !d.dropped.includes(r[0])).map((r) => [r, monProgState(r)]); // 「제외」한 번호는 넣지 않음
  const cnt = (k) => rows.filter((x) => x[1] === k).length;
  const word = { ok: okW, ing: "진행 중", no: noW };
  const stage = String(t.head || "").replace(/^[①②③④] [^·]+· /, "");
  monProgHead = `학생 현황 <small>${escapeHtml(stage)}</small><span class="r sum"><span class="ok">${escapeHtml(okW)} ${cnt("ok")}</span><span class="ing">진행 중 ${cnt("ing")}</span><span class="no">${escapeHtml(noW)} ${cnt("no")}</span></span>`;
  const col = String(t.listTitle || "").replace(/^학생별\s*/, "") || "진행";
  const hg = monHistGroup(entry); // 36-19: 묶음이 바뀌면 펼친 줄을 모두 접음
  if (hg !== monHistGrp) {
    monHistGrp = hg;
    monHistOpen.clear();
  }
  const tr = ([r, k]) => {
    const open = Boolean(hg) && monHistOpen.has(r[0]);
    const exp = hg ? `<button type="button" class="mon36-exp${open ? " on" : ""}" onclick="monHistToggle('${escapeJs(r[0])}')" aria-expanded="${open}" title="이 활동에서 낸 답 보기">${open ? "▾" : "▸"}</button>` : "";
    return `<div class="tr${k === "ing" ? " wait" : ""}"><b>${exp}${escapeHtml(r[0])}</b><span title="${escapeHtml(r[1])}">${k === "no" && /^아직/.test(String(r[1])) ? "–" : escapeHtml(r[1])}</span><span class="bd ${k}">${escapeHtml(word[k])}</span></div>${open ? monHistHtml(hg, r[0]) : ""}`;
  };
  // 번호를 반으로 나눠 왼쪽 · 오른쪽 표, 표 안에서는 아직 끝나지 않은 학생이 위 (진행 중 → 시작 안 함 → 끝남)
  const byNo = [...rows].sort((a, b) => parseInt(a[0][0]) - parseInt(b[0][0]));
  const half = Math.ceil(byNo.length / 2);
  const rank = { ing: 0, no: 1, ok: 2 };
  const part = (list) => list.map((x, i) => [x, i]).sort((a, b) => rank[a[0][1]] - rank[b[0][1]] || a[1] - b[1]).map(([x]) => x);
  const tbl = (list) => `<div class="tbl"><div class="tr h"><span>번호</span><span>${escapeHtml(col)}</span><span>상태</span></div><div class="tb">${list.map(tr).join("")}</div></div>`;
  // 요청사항29 29-32 (2026-12-03): 「학생별」(지금 표) / 「답변별」(같은 답을 낸 학생끼리, 아직 내지 않은 학생은 아래에 번호순)
  const mode = sessionStorage.getItem("mon_pmode") === "ans" ? "ans" : "no";
  const sw = `<div class="mon-pmode">${[["no", "학생별"], ["ans", "답변별"]].map(([k, w]) => `<button type="button" class="${mode === k ? "on" : ""}" onclick="monProgMode('${k}')">${w}</button>`).join("")}</div>`;
  const groups = {};
  byNo.filter((x) => x[1] === "ok").forEach(([r]) => (groups[r[1]] = groups[r[1]] || []).push(r[0]));
  const keys = Object.keys(groups);
  const free = keys.length > 8; // shortcut: 답이 8가지 넘게 갈리면 글로 쓰는 답으로 보고 묶지 않음 (객관식은 4가지 이하)
  const chip = (n) => `<span class="pn">${escapeHtml(n)}</span>`;
  const grp = (title, list, cls = "") => `<div class="pg${cls}"><h4>${escapeHtml(title)} · ${list.length}명</h4><div class="pns">${list.map(chip).join("")}</div></div>`;
  const left = byNo.filter((x) => x[1] !== "ok").map(([r]) => r[0]);
  const byAns = `<div class="pgs">${keys.sort((a, b) => groups[b].length - groups[a].length).map((k) => grp(k, groups[k])).join("")}${left.length ? grp("아직 내지 않음", left, " left") : ""}</div>`;
  const tables = `<div class="tbls">${tbl(part(byNo.slice(0, half)))}${tbl(part(byNo.slice(half)))}</div>`;
  // 요청사항42 42-23: 재수사 쪽 = 표 위에 세 줄(판단을 정한 학생들의 평균 확신도 · ○○% · 응답 ○명 · 판단 보류 ○명), 2차 판단이 하나라도 들어온 뒤
  const sec42 = slotOf(entry) === "app2" ? d.nicks.map((n) => d.get("kongi_judgment2", n)).filter(Boolean) : [];
  const conf42 = sec42.length ? `<div class="mon42-conf">${conf2Lines(conf2Sum(sec42)).map((x) => `<span>${escapeHtml(x)}</span>`).join("")}</div>` : "";
  el.innerHTML = rows.length ? conf42 + sw + (mode === "ans" && !free ? byAns : tables) : `<p class="mon-awaynone">아직 입장한 학생이 없습니다.</p>`;
}
// 요청사항36 36-19: 학생 줄 ▸ = 같은 묶음(첫 수사와 재수사 / 도전 1 / 도전 2 / 도전 3) 안에서 낸 답을 차례로. 다음 묶음 쪽으로 가면 앞 묶음은 안 보임
// 묶음 = 메인 화면 지금 쪽으로 정함 (위치 전송 ④ 등 묶음 밖 쪽은 ▸ 없음). 답 = 이미 받는 responses 기록 (한 명 뽑기 카드 cuePickResult 와 같은 글)
const monHistOpen = new Set();
let monHistGrp = "";
function monHistGroup(entry) {
  const s = slotOf(entry);
  if (["app1a", "app1", "app2a", "app2"].includes(s)) return "act2";
  return s === "app3" ? `c${APP_SLOTS[entry].stage.caseNo}` : "";
}
function monHistHtml(grp, n) {
  const d = monData;
  const items =
    grp === "act2"
      ? [["1차 수사", "kongi_judgment"], ["재수사", "kongi_judgment2"]].filter(([, ph]) => d.get(ph, n)).map(([w, ph]) => `${w}: ${verdictLine(d.get(ph, n))}`)
      : cuePickResult(grp, n).card.filter((x) => x.replace(/^[^:]*:/, "").replace(/—|→|버전|처음|AI와 대화한 뒤|\s/g, "")); // 아직 내지 않은 칸(— 만 남는 줄)은 뺌
  return `<div class="mon36-hist">${items.length ? items.map((x) => `<div>${x}</div>`).join("") : `<div class="none">아직 낸 답이 없습니다.</div>`}</div>`;
}
function monHistToggle(n) {
  if (!monHistOpen.delete(n)) monHistOpen.add(n);
  if (monData) monitorProgPane(monData);
}
function monProgMode(m) {
  sessionStorage.setItem("mon_pmode", m);
  if (monData) monitorProgPane(monData);
}

// ----- 왼쪽 · 딴짓 N명 · 제외 N명 (요청사항23 23-9, 2026-11-19) -----
// 요청사항20 20-3 · 20-4 의 「딴짓 N명」 탭과 21-27 의 「제외 N명」 탭을 하나로. 들어온 번호를 모두 한 판에:
// 지금 다른 화면 = 붉은 테두리 + 「다른 화면」 딱지, 제외 = 흐리게 + 「제외」 딱지. 누르면 제외, 다시 누르면 제외 취소
let monAwayPrev = null; // 36-18: 지난번 딴짓 번호 (새로 생겼는지 견줌)
function monitorAway(d) {
  const awayNow = d.nicks.filter((n) => monIsAway(n));
  const tab = document.querySelector('.mon-ltab[data-tab="away"]');
  if (tab) {
    tab.querySelector(".mon36-tabt").textContent = `딴짓 ${awayNow.length}명 · 제외 ${d.dropped.length}명`;
    tab.classList.toggle("hot", awayNow.length > 0);
    // 요청사항36 36-18: 오른쪽 위 빨간 동그라미 = 딴짓 학생 수. 새로 딴짓 학생이 생기면 3초 깜빡임 (소리 없음 · 보조 화면을 처음 열 때는 깜빡이지 않음)
    const bd = tab.querySelector(".mon36-badge");
    bd.textContent = awayNow.length;
    bd.hidden = !awayNow.length;
    if (monAwayPrev && awayNow.some((n) => !monAwayPrev.includes(n))) {
      bd.classList.remove("mon36-blink");
      void bd.offsetWidth; // 깜빡임을 처음부터 다시
      bd.classList.add("mon36-blink");
    }
    monAwayPrev = awayNow;
  }
  const el = document.getElementById("monAwayPane");
  if (!el) return;
  const cell = (n) => {
    const off = d.dropped.includes(n);
    const away = !off && awayNow.includes(n);
    return `<button type="button" class="mon-dropnum${off ? " off" : ""}${away ? " away" : ""}" onclick="monDrop('${escapeJs(n)}',${off ? "false" : "true"})" title="${off ? "누르면 제외 취소" : "누르면 제외"}">${escapeHtml(n)}${off ? "<small>제외</small>" : away ? "<small>다른 화면</small>" : ""}</button>`;
  };
  el.innerHTML = `<p class="mon36-dropwhy"><b>제외</b>: 접속은 되어 있지만 수업에 참여할 수 없는 학생을 집계에서 제외합니다. 예: 수업 도중 조퇴한 학생</p><!-- 36-17, 42-4 -->
<div class="mon-sec mon-awaybox">
  <p>붉은 번호: 패드에 수업 화면이 보이지 않습니다. 패드를 덮거나 화면을 꺼도 잡히니 먼저 확인해 보세요.</p>
  <p>번호를 누르면 인원과 제출 수에서 빠집니다. 다시 누르면 돌아옵니다.</p>
</div>
${d.allJoined.length ? `<div class="mon-awaynums mon-dropnums">${d.allJoined.map(cell).join("")}</div>` : `<p class="mon-awaynone">아직 들어온 학생이 없습니다.</p>`}`;
}

// 63번 · 번호 옆 「다른 화면」(지금 벗어남). 요청사항19 19-16 (2026-11-15): 벗어난 횟수는 세지 않음 (「벗어남 N번」 뺌)
// answer 첫 글자 = 지금 상태 ("1" 벗어남). 예전 기록 "1|횟수"도 같은 뜻으로 읽음
function monIsAway(n) {
  return String(monData?.get("away", n) || "").split("|")[0] === "1";
}
function monAwayCell(n) {
  return monIsAway(n) ? `<span class="away-tag">다른 화면</span>` : "";
}

// 10-19: 하차 · 복귀 (보조 화면에서만. 확인 창 → responses "dropped") · 19-17: 화면 글 = 제외 · 제외 취소
async function monDrop(nick, on) {
  // 21-27: 확인 창 없이 바로 (다시 누르면 제외 취소)
  await saveAnswer(monCode, nick, 0, DROP_PHASE, on ? "1" : "0");
  monitorRefresh();
}

// ----- 오른쪽 · 대본 -----

// 24-5: 다른 쪽 · 다른 단계 대본 미리 보기(cueGo · cueNow · cueStep)는 없앰
// 지금 보여 줄 칸·단계 (미리 보기 중이면 그것, 아니면 메인 화면의 지금)
function cueViewState() {
  const d = monData;
  const nowIdx = d && d.nowIdx >= 0 ? d.nowIdx : 0;
  const base = monView || { idx: nowIdx, caseNo: null, step: null };
  const entry = DECK_ORDER[base.idx];
  let caseNo = base.caseNo;
  let step = base.step;
  if (APP_SLOTS[entry]?.stage) {
    // 16-1: 단계 쪽(활동 3 · 재수사) = 그 쪽의 도전 · 단계
    caseNo = APP_SLOTS[entry].stage.caseNo;
    step = APP_SLOTS[entry].stage.step;
  } else if (APP_SLOTS[entry]) {
    const now = base.idx === d?.nowIdx ? d?.now : null;
    if (caseNo === null || caseNo === undefined) caseNo = now ? now.caseNo : 0;
    const steps = cueSteps(entry, caseNo) || [];
    if (!step || !steps.some((s) => s.key === step)) step = now && now.caseNo === caseNo && steps.some((s) => s.key === now.step) ? now.step : steps[0]?.key;
  }
  return { idx: base.idx, entry, caseNo, step };
}

function monitorCue() {
  const box = document.getElementById("monCue");
  const d = monData;
  if (!box || !d) return;
  monView = null; // 요청사항24 24-5: 다른 쪽 대본 미리 보기 없앰 (대본 = 늘 메인 화면이 있는 쪽)
  const v = cueViewState();
  const total = DECK_ORDER.length;
  const next = v.idx < total - 1 ? DECK_ORDER[v.idx + 1] : null;

  let lines = [];
  let btn = null;
  let steps = [];
  let s = null;
  const now = d.now;
  if (APP_SLOTS[v.entry]) {
    steps = cueSteps(v.entry, v.caseNo) || [];
    s = steps.find((x) => x.key === v.step) || steps[0] || null;
    if (s) {
      lines = s.lines;
      btn = s.btn;
    }
  } else {
    lines = Array.isArray(CUES[v.entry]) ? CUES[v.entry] : [];
  }

  // 요청사항21 21-36 (2026-11-17): 대본 칸 = 소리 내어 읽을 말만. 「교사 · 」 「학생 · 」 줄 · 기록 안내 · 그림식 설명 · 한 명 뽑기 = 「교사 체크리스트」 상자
  const all = [...(v.idx === 0 ? CUE_PREP : []), ...lines].flatMap((l) => (l && typeof l === "object" && l.live ? cueLive(l.live) : [l]));
  const isSay = (l) => typeof l === "string" && l.startsWith("「");
  const says = all.filter(isSay);
  monitorTodo(all.filter((l) => !isSay(l)));
  const body = cueAlertHtml(v, s) + says.map((l) => cueLineHtml(l)).join(""); // 21-5 · 24-5: 대본이 없으면 비워 둠
  const nx = monNextHtml(v, steps, s, btn, next, now);
  box.innerHTML = `<section class="mbox mv-next"><h3>다음 화면${nx.no ? ` <small>${nx.no}쪽</small>` : ""}</h3>${nx.html}</section>
<section class="mbox mv-script"><h3>교사 진행 대본<span class="r mv-fs"><button type="button" class="mini" onclick="monFont(-1)">가−</button><button type="button" class="mini" onclick="monFont(1)">가+</button></span></h3>${monModeHtml(v.entry)}<div class="cue-script" style="--cue-scale:${monFontScale()}">${body}</div></section>`;
}
// 요청사항36 36-20: 대본 칸 맨 위 = 학생이 패드를 쓰는 쪽(deck.js isPadEntry: PAD_ENTRIES · 활동 3 PAD_STEPS)이면 「지켜보는 쪽」, 그 밖(슬라이드 · 영상 · 활동 3 소개 · 결과 돌아보기 · 핵심)은 「설명하는 쪽」
function monModeHtml(e) {
  const [k, w, s] = e === "25a" || e === "49a" ? ["s", "지켜보는 쪽", "학생이 단서카드에 씁니다. 돌아다니며 확인합니다."] : isPadEntry(e) ? ["s", "지켜보는 쪽", "학생이 패드로 활동합니다. 돌아다니며 확인합니다."] : ["t", "설명하는 쪽", "교사가 앞에 나서서 설명합니다."];
  return `<div class="mon36-mode ${k}"><b>${w}</b><span>${s}</span></div>`;
}
// 21-36: 「교사 체크리스트」 (교사 · 학생 딱지, 한 줄에 한 문장). 24-5: 할 일이 없으면 상자는 비워 두고 자리는 그대로
function monitorTodo(items) {
  const el = document.getElementById("monTodo");
  if (!el) return;
  el.innerHTML = `<h3>교사 체크리스트</h3><div class="todo-in">${items.map((l) => cueTodoHtml(l)).join("")}</div>`;
}
function cueTodoHtml(l) {
  if (l && typeof l === "object") {
    if (l.pick) return cuePickHtml(l.pick);
    if (l.box === "debate") return cueDebateHtml();
    if (l.hot) return `<div class="todo-row hot"><span>${escapeHtml(l.hot)}</span></div>`; // 요청사항41 41-18: 노란 글 한 줄
    return "";
  }
  const s = cuePages(String(l));
  const m = s.match(/^(교사|학생) · (.*)$/s);
  if (m) return `<div class="todo-row ${m[1] === "교사" ? "t" : "s"}"><span class="todo-tag">${m[1]}</span><span>${escapeHtml(m[2])}</span></div>`;
  return `<div class="todo-row note"><span>${escapeHtml(s.replace(/^\(|\)$/g, ""))}</span></div>`;
}
// 21-42 (2026-11-17): 41쪽 「토론은 되고, 결론 모으기는 안 됨」 그림식 설명 (글과 칸으로 그림)
function cueDebateHtml() {
  return `<div class="cue-debate">
  <div class="cd-row"><div class="cd-ok"><b>○ 토론</b><span>서로 자기 의견이 맞다고 말하기</span></div><div class="cd-no"><b>× 토의</b><span>하나의 결론으로 모으기</span></div></div>
  <div class="cd-down" aria-hidden="true"></div>
  <div class="cd-why"><b>까닭</b><span>결론이 달라야 이어지는 ‘탈출 실패’를 설명할 수 있습니다.</span></div>
  <div class="cd-warn"><b>학생들이 결론을 하나로 모으면</b><span>“패드에 각각 다르게 입력한 결과가 이미 전송되었습니다.”라고 말합니다.</span></div>
</div>`;
}
// 21-5 (2026-11-17): 재수사 쪽에서 모든 학생이 1차 수사 때 보지 않은 영상을 3개 이상 더 보면 대본 칸 맨 위 알림 (메인 화면 학생 현황 칸과 같은 글 · teacher.js REINV_ENOUGH)
function cueAlertHtml(v, s) {
  const d = monData;
  if (slotOf(v.entry) !== "app2" || s?.key !== "watch" || !d?.N || typeof REINV_ENOUGH === "undefined") return "";
  const list = (ph, n) => String(d.get(ph, n) || "").split(",").filter(Boolean);
  const ok = d.nicks.every((n) => list("kongi_viewed2", n).filter((k) => !list("kongi_viewed", n).includes(k)).length >= REINV_ENOUGH);
  return ok ? `<div class="cue-alert">${escapeHtml(REINV_ENOUGH_TEXT)}</div>` : "";
}
// "@{키}" = 그 키의 지금 쪽 번호 (쪽 차례가 바뀌어도 맞게 · 21-19 · 21-20)
const cuePages = (s) => s.replace(/@\{([^}]+)\}/g, (_, k) => String(entryNo(DECK_ORDER.find((e) => String(e) === k) ?? k)));

// ----- 9-5 · 「▶ 다음 화면」 상자 (파워포인트의 「다음 슬라이드」) -----
// 24-5: 다음 쪽 그림(16:9) 한 장 + 그 아래 짧은 안내(다음 화면 예고 · ▶를 누르는 때 · 아직 안 낸 학생). 단계 줄 · 도전 탭(미리 보기용)은 없앰
// 돌려주는 값 { no: 다음 쪽 번호, html }
function monNextHtml(v, steps, s, btn, next, now) {
  const card = (e, meta) => (e === null || e === undefined ? { no: 0, html: `<p class="mv-note">마지막 쪽입니다.</p>` } : { no: entryNo(e), html: `<div class="mv-nxpic">${monEntryPic(e)}</div><div class="mv-nxmeta"><b>${escapeHtml(entryLabel(e))}</b>${meta}</div>` });
  if (!APP_SLOTS[v.entry]) {
    if (AUTO_ADVANCE[v.entry]) return card(next, `<span class="mv-note">자동으로 넘어갑니다.</span>`);
    const tw = typeof deckNextTip !== "undefined" ? deckNextTip(v.entry, next) : ""; // 36-4: 메인 화면 넘김 표시와 같은 글 (영상 앞 「영상으로 알아보기」, 다음이 웹앱 쪽이면 「학생 패드가 열립니다」 등)
    const tip = tw ? `<span class="mv-note mv-vidnext">메인 화면 넘김 표시 <span class="mon36-nav">${escapeHtml(tw)} <i aria-hidden="true">→</i></span></span>` : ""; // 17-24 · 36-4: ▶ 옆 설명 → 넘김 표시 글
    return card(next, tip);
  }
  const isNow = (k) => Boolean(now && now.caseNo === v.caseNo && now.step === k);
  const i = steps.findIndex((x) => x.key === s?.key);
  let nxE = null;
  if (slotOf(v.entry) === "app3") {
    if (i >= 0 && i < steps.length - 1) nxE = stageEntry("app3", v.caseNo, steps[i + 1].key);
    else if (v.caseNo < cases.length) nxE = next; // 36-25: 도전 마지막 단계 다음 = 덱의 다음 쪽 (다음 도전 소개 앞 새 쪽 ch2pre · ch3pre 포함)
  }
  const when = s?.when ? `<span class="mv-when"><b>넘기는 때</b> · ${escapeHtml(s.when)}</span>` : "";
  if (slotOf(v.entry) !== "app3") return card(next, `<span class="cue-next">${cueNextHtml(v, btn, next)}</span>${when}`); // 활동 1 · 2 · ④
  if (nxE) return card(nxE, `${when}${isNow(s?.key) ? monPending(v.caseNo, s.key) : ""}`);
  // 활동 3 마지막 단계 → 다음 쪽
  const { submitted, total } = cueGateCount(v);
  const left = total - submitted;
  const pend = isNow(s?.key) && total > 0 ? (left > 0 ? `<div class="mv-pend">아직 ${left}명이 도전 3 질문을 내지 않았습니다.</div>` : `<div class="mv-done">모두 냈습니다.</div>`) : "";
  return card(next, `${when}${pend}`);
}

// 아직 안 낸 학생 수 (메인 화면 ▶가 빛나는 기준과 같음: 도전 1 시작 = 기사 목록까지, 도전 2 멈 = 「추!」,
// 도전 3 (요청사항8 8-1) 멈 = 사건 3 까지 대화 끝 · 추 = 비교 끝 · 다 = 질문을 냄)
function monPending(caseNo, key) {
  const d = monData;
  const c = cases[caseNo - 1] || {};
  const map = c.ai
    ? {
        // 요청사항11 · 12: 메인 화면 ▶가 빛나는 기준과 같음
        start: ["talk_end", "「대화 종료」를 누르지 않았습니다", "모두 대화를 끝냈습니다."], // 요청사항21 21-24
        stop: ["conf2", "멈을 내지 않았습니다", "모두 냈습니다."],
        real: ["real", "실제 상황을 끝까지 보지 않았습니다", "모두 끝까지 봤습니다."],
        chu: ["chu", "추를 끝까지 하지 않았습니다", "모두 끝까지 봤습니다."],
        da: ["da_judgment", "다를 내지 않았습니다", "모두 냈습니다."],
        wrap: ["apply_send", "질문을 보내지 않았습니다", "모두 보냈습니다."] // 21-16
      }
    : {
        start: ["read", "기사를 하나도 열지 않았습니다", "모두 기사를 하나 이상 열었습니다."], // 요청사항18 18-2 (메인 화면 ▶ 빛남과 같음)
        stop: c.post ? ["chu_ready", "「추!」를 누르지 않았습니다", "모두 「추!」를 눌렀습니다."] : ["stop", "멈을 내지 않았습니다", "모두 냈습니다."],
        chu: c.resources?.length ? ["read_done", "「다 읽었어요!」를 누르지 않았습니다", "모두 다 읽었습니다."] : ["chu", "추를 내지 않았습니다", "모두 냈습니다."], // 21-11
        da: ["da_judgment", "다를 내지 않았습니다", "모두 냈습니다."]
      };
  const m = map[key];
  if (!m || !d || !d.N) return "";
  const done = (n) => (m[0] === "real" ? d.get("real", n, caseNo) === "1" : d.has(m[0], n, caseNo));
  const left = d.nicks.filter((n) => !done(n)).length;
  return left ? `<div class="mv-pend">아직 ${left}명이 ${m[1]}.</div>` : `<div class="mv-done">${m[2]}</div>`;
}

// 쪽 그림 (슬라이드 = 그림, 유튜브 쪽 = 영상 썸네일, 웹앱 · 영상 쪽 = 이름 카드)
function monEntryPic(e) {
  if (e === null || e === undefined) return "";
  if (deckHasCap(e)) return `<img src="${deckCapSrc(e)}" alt="">`; // 24-10: 웹앱 쪽 · 41쪽 = 메인 화면 캡처본 (960×540, deck.js deckCapSrc)
  if (isImageEntry(e)) return `<img src="${deckSlideSrc(e)}" alt="">`;
  if (typeof SLIDE_PENDING !== "undefined" && SLIDE_PENDING[e]) return `<div class="mv-mini"><span>슬라이드 제공 예정</span><b>${escapeHtml(SLIDE_PENDING[e].lines[0])}</b></div>`; // 요청사항17 새 쪽
  if (slotOf(e) === "app3" && APP_SLOTS[e]?.stage?.step === "video") return monStepPic(APP_SLOTS[e].stage.caseNo, "video"); // 24-10: 영상 쪽은 영상의 작은 그림 그대로
  const yt = typeof SLIDE_YT !== "undefined" ? SLIDE_YT[e] : null;
  if (yt) return `<img src="https://i.ytimg.com/vi/${yt.id}/mqdefault.jpg" alt=""><span class="mv-pic-cap">영상 · ${escapeHtml(yt.title || "")} ${monSec(yt.start)} ~ ${monSec(yt.end)}</span>`;
  return `<div class="mv-mini"><span>${typeof e === "string" && SLIDE_VIDEO[e] ? "영상 쪽" : "메인 화면"}</span><b>${escapeHtml(entryName(e) || entryLabel(e))}</b></div>`; // 36-28: classdiff = 「메인 화면 · 우리 반의 변화」 (deck.js entryName)
}
const monSec = (t) => `${Math.floor(Number(t) / 60)}:${String(Math.floor(Number(t) % 60)).padStart(2, "0")}`;

// 활동 3 단계 그림: 시작 · 멈 · 추 · 다 = 학생 화면 사진, 소개 = 메인 화면 가운데 그림, 나머지 = 메인 화면 가운데를 작게 (9-5 정할 것 안 A)
const MON_TV_MINI = {
  1: { reflect: ["선생님과 생각해 보기", "왜 검색 결과가 한쪽으로 치우쳤을까요?"], core: ["핵심 발견", "검색의 편향"] },
  2: { reflect: ["선생님과 생각해 보기", "추가 정보를 확인했는데도 처음과 생각이 같은 학생이 있나요?"], core: ["핵심 발견", "생각을 꼭 바꾸어야 하는 것은 아닙니다."] },
  3: { intro: ["썸네일", "AI와 대화"], real: ["실제 상황 · 안내 글", "실제 상황은 어땠을까요?"], reflect: ["도전 3 · 우리 반 결과", "처음 생각 · AI와 대화한 후의 생각 · 평균 확신"] /* 21-14 */, core: ["도전 3 · 핵심", "AI에게 어떻게 질문할까요?"], wrap: ["적용 · 카톡 + 질문 3개", "이번에는 AI한테 어떻게 물어볼까?"], clear: ["ALL MISSIONS CLEAR", "멈·추·다 전략을 모두 사용했습니다!"] } // 요청사항11 11-4 · 요청사항12
};
function monStepPic(caseNo, key) {
  const c = cases[caseNo - 1] || {};
  const label = { start: "시작", stop: "멈", chu: "추", da: "다" }[key];
  // 요청사항23 23-10: 메인 화면과 같은 16:9 패드 (태블릿 테두리 안에 캡처본을 가로로 채워 위에 붙임)
  if (label) return `<div class="mv-pad"><div class="tv-scr"><img src="./media/case${caseNo}/screen-${key}.webp?v=${typeof TV_SHOT_VER !== "undefined" ? TV_SHOT_VER[caseNo] || 3 : 3}" alt=""></div></div><span class="mv-pic-cap">학생 화면 · ${label}</span>`;
  if (key === "intro" && (c.tvImg || c.mediaImg)) return `<img src="${c.tvImg || c.mediaImg}" alt=""><span class="mv-pic-cap">메인 화면 가운데 · 소개</span>`;
  if (key === "video" && c.video && typeof SLIDE_YT !== "undefined" && SLIDE_YT[c.video]) {
    const yt = SLIDE_YT[c.video];
    return `<img src="https://i.ytimg.com/vi/${yt.id}/mqdefault.jpg" alt=""><span class="mv-pic-cap">메인 화면 가운데 · 영상 ${monSec(yt.start)} ~ ${monSec(yt.end)}</span>`;
  }
  const m = MON_TV_MINI[caseNo]?.[key];
  return `<div class="mv-mini"><span>메인 화면 가운데</span>${m ? `<small>${escapeHtml(m[0])}</small><b>${escapeHtml(m[1])}</b>` : ""}</div>`;
}

// 왼쪽 「지금 화면」 = 메인 화면의 지금 쪽 (미리보기와 상관없이 늘 지금)
function monitorNowPane(d) {
  const pane = document.getElementById("monNowPane");
  if (!pane) return;
  const e = d.nowIdx >= 0 ? DECK_ORDER[d.nowIdx] : null;
  const key = `${d.nowIdx}|${slotOf(e) === "app3" && d.now ? d.now.caseNo + ":" + d.now.step : ""}`;
  if (key === monNowPaneKey) return;
  monNowPaneKey = key;
  if (e === null) {
    (document.getElementById("monNowPic") || pane).innerHTML = `<p class="mv-cap">메인 화면의 쪽 정보가 아직 없습니다.</p>`;
    return;
  }
  const pic = monEntryPic(e); // 24-10: 활동 3 단계도 그 쪽의 메인 화면 캡처본 (예전: 학생 패드 사진)
  const picBox = document.getElementById("monNowPic") || pane;
  // 2026-11-19 사용자 지시: 1쪽은 시간표만 (10-11 답변). 24-10: 그림 아래 「메인 화면 N쪽 (지금 학생들이 보는 화면)」 글은 뺌 (상자 제목 줄과 겹침)
  picBox.innerHTML = d.nowIdx === 0 ? monPlanTable() : `<div class="mv-nowpic">${deckHasCap(e) && !["core", "clear"].includes(APP_SLOTS[e]?.stage?.step) ? `<span class="mv-ex">예시 화면</span>` : ""}${pic}</div>`; // 요청사항29 29-12: 캡처본(학생 수 · 답이 보기용 숫자) 위쪽에 「예시 화면」
}

// 요청사항15 15-14 · 19-10 의 1쪽 그림 안내(monGuideHtml)는 2026-11-19 사용자 지시로 지움: 사용 안내 창(? 버튼)과 같은 글이라

// 대본 글자 크기 (가− 가+, 이 컴퓨터에 기억)
function monFontScale() {
  return Math.min(1.6, Math.max(0.8, Number(localStorage.getItem("mon_fs")) || 1));
}
function monFont(dir) {
  localStorage.setItem("mon_fs", String(Math.round((monFontScale() + dir * 0.1) * 10) / 10));
  monitorCue();
}

// ----- 2026-11-11 요청사항10 10-11: 80분 시간 배분 (숫자는 여기만 고치면 됨 · 쪽 번호 = 메인 화면 위쪽 바의 「N / 69쪽」) -----
// 실제 수업으로 잰 값이 아니라 쪽 내용 · 영상 길이로 어림한 값. 활동 3(63쪽)은 도전 1 · 2 · 3 으로 더 나눠서 견줌
// 2026-11-14 요청사항13 13-14: 51쪽 그림이 하나 늘어 45쪽 뒤 구간의 쪽 번호가 하나씩 밀림 (분은 그대로)
// 요청사항16 16-1 · 요청사항17 새 쪽 4개 (2026-11-14): 쪽 번호가 바뀌어도 그대로 맞도록 구간 끝을 쪽 이름(DECK_ORDER 값)으로 적음. 표에는 그때의 쪽 번호가 나옴
// 요청사항19 19-7 (2026-11-15): 도입 = 1~13쪽 5분(수업 전 안내, 사건 소개). 14~38쪽은 활동 1의 첫 줄 「활동 1 준비」 (도입에서 줄인 6분, 합 78분 그대로)
const TIME_PLAN = [
  // 요청사항26 26-1 (2026-11-22): 14칸. 이름 = 의뢰인의 글 그대로 ((1) (2) 는 ① ②). 「③ 수사 결과 정리」는 답변대로 지움(그 2분은 ② 영상 수사로 → 활동 1 20분 그대로)
  // 26-1 답변 「목차를 타임테이블에 맞게」: CCTV(96쪽) · 다시 판단하기(97쪽) = 정리 묶음 (deck.js TOC_PARTS 도 96쪽부터). 활동 3 21분 · 정리 9분
  // group = 큰 묶음 (보조 화면 머리 줄의 구간 이름). 묶음 경계 = 목차 묶음과 같음
  { group: "도입", name: "도입", to: 3 /* 요청사항38 38-10: 4~13쪽을 한 쪽(키 3)으로 합침 (전: 12) */, work: "수업 전 안내, 사건 소개", min: 5 },
  { group: "활동 1", name: "활동1. ① 추리 (단서 카드 2쪽)", to: "25b", work: "01. 확증편향 경험하기, 영상, 뉴스 기사, 주의사항과 약속, 단서카드, 1분 추리", min: 5 },
  { group: "활동 1", name: "활동1. ② 영상 수사", to: "app1", work: "패드 사용 주의점, 첫 영상 고르기, 영상 4개, 수사 결과 제출, 단서카드 3쪽 쓰기", min: 10 },
  { group: "활동 1", name: "활동1 돌아보기", to: "35a", work: "추리 결과와 발표, 왜 결론이 다를까, 진짜 미션", min: 5 },
  { group: "활동 2", name: "활동2. 확증편향의 정의와 문제점", to: "t54a", work: "02. 확증편향 알아보기, 영상" /* 33-8: 38c 가 두 번째 영상 뒤로 가서 끝 = t54a */, min: 5 },
  { group: "활동 2", name: "활동2. 멈추다 전략", to: "t65a" /* 38-22: t65b 가 t65a 앞으로 와서 끝 = t65a (전: t65b) · 38-21 새 쪽 t63a 도 이 구간 · 34-2: 새 쪽 둘 */, work: "영상 「확증편향 벗어나기」, 멈·추·다 정리", min: 4 },
  { group: "활동 2", name: "활동2. 알고리즘 끄기", to: 41, work: "알고리즘에 갇힘, 시청 기록 끄기, MISSION 02", min: 5 },
  { group: "활동 2", name: "활동2. 영상 재수사", to: "app2:input", work: "영상 16개, 결과 입력, 발표자 뽑기", min: 11 },
  { group: "활동 3", name: "활동3. 도전1", to: "app3:1:video", work: "03. 확증편향 멈추기, 도전 1 (검색)", min: 7 },
  { group: "활동 3", name: "활동3. 도전2", to: "app3:2:core", work: "도전 2 (SNS)", min: 6 },
  { group: "활동 3", name: "활동3. 도전3", to: "app3:clear", work: "도전 3 (AI 채팅), 모든 도전 완료", min: 8 },
  { group: "정리", name: "정리. CCTV 풀버전 확인", to: "t98b" /* 34-2: 새 쪽 둘 */, work: "CCTV 영상(52초)", min: 2 },
  { group: "정리", name: "정리. 다시 판단하기", to: "app4", work: "위치 보내기", min: 2 },
  { group: "정리", name: "정리. 단서 카드 4쪽", to: "49b", work: "진짜 미션 해결, 같은 결론과 진실, 우리 반의 변화, MISSION RESULT, 단서카드 4쪽, 마무리" /* 36-28: classdiff · 43-6 · 43-7: app4 뒤 새 쪽 둘(t100a · t100b)도 이 구간 */, min: 5 }
].map((s, i) => ({ ...s, toKey: s.to, get from() { return i ? TIME_PLAN[i - 1].to + 1 : 1; }, get to() { return entryNo(this.toKey); } }));
// 요청사항36 36-25 · 36-28: 구간 시작 = 앞 구간 끝 다음 쪽 (예전 from 키는 늘 이 값과 같았음). 구간 사이에 새 쪽(a3pre · ch1~3pre · classdiff)이 들어가도 빈틈 없이 다음 구간에 들어감
// 지금 구간 { i, group, name, start, end } (분). 쪽 정보가 없으면 null
function monPlanNow() {
  const d = monData;
  if (!d || d.nowIdx < 0) return null;
  const p = d.nowIdx + 1;
  let start = 0;
  for (let i = 0; i < TIME_PLAN.length; i++) {
    const s = TIME_PLAN[i];
    if (p >= s.from && p <= s.to) return { i, group: s.group, name: s.name, start, end: start + s.min };
    start += s.min;
  }
  return null;
}
// 시간표 (1쪽 수업 전 안내의 「지금 화면」 · 지난 시간을 누르면 펼침). 지금 구간 강조
function monPlanTable() {
  const cur = monPlanNow();
  const base = monClockBase(); // 26-7: 시작한 뒤 = 끝나는 시각
  let end = 0;
  const rows = TIME_PLAN.map((s, i) => {
    end += s.min;
    return `<tr class="${cur && cur.i === i ? "on" : ""}"><td>${escapeHtml(s.name)}</td><td>${s.from === s.to ? s.from : `${s.from} ~ ${s.to}`}</td><td>${escapeHtml(s.work)}</td><td>${s.min}분</td><td>${base === null ? `${end}분` : monHm(base + end * 60000)}</td></tr>`;
  }).join("");
  return `<div class="mon-plan"><div class="tag">80분 시간 배분 (안) · 쪽 내용과 영상 길이로 어림한 값</div>
<table class="mon-table mon-plan-t"><thead><tr><th>구간</th><th>슬라이드</th><th>하는 일</th><th>계획</th><th>끝나는 때</th></tr></thead><tbody>${rows}</tbody></table>
<p class="sub">${80 - end > 0 ? `남는 ${80 - end}분은 여유입니다. ` : ""}왼쪽 「수업 흐름」 칸의 「시작」을 누르면 지난 시간이 흐르고, 쉬는 시간에는 「멈춤」을 누르면 됩니다.</p></div>`;
}
function monPlanToggle() {
  const box = document.getElementById("monPlanPop");
  if (box) return box.remove();
  const pop = document.createElement("div");
  pop.id = "monPlanPop";
  pop.className = "mon-plan-pop";
  pop.innerHTML = `${monPlanTable()}<button type="button" class="btn alt" onclick="monPlanToggle()">닫기</button>`;
  document.querySelector(".mon")?.appendChild(pop);
}

// 지난 시간 (「시작」을 누르면 흐름 → 「멈춤」, 멈춘 뒤에는 「재생」(쉬는 시간), 「리셋」으로 되돌림(26-6, 예전 「0으로」). 방마다 이 컴퓨터에 기억
let monClockTimer = null;
function monClockState() {
  try {
    return JSON.parse(localStorage.getItem("mon_clock:" + monCode)) || { acc: 0, at: null };
  } catch {
    return { acc: 0, at: null };
  }
}
function monClockToggle() {
  const st = monClockState();
  if (st.at) {
    st.t0 = st.at - st.acc; // 26-7: 멈춘 동안은 도착 시각을 그대로 두고, 「재생」 때 다시 계산
    st.acc += Date.now() - st.at;
    st.at = null;
  } else st.at = Date.now();
  localStorage.setItem("mon_clock:" + monCode, JSON.stringify(st));
  monFlowDraw();
}
// 요청사항25 25-5 (2026-11-22): 메인 화면이 4쪽(또는 그 뒤)에 있으면, 한 번도 켜지 않은 타이머(지난 시간 0)를 저절로 시작. 멈춰 둔 타이머는 그대로
function monClockAuto(d) {
  const st = monClockState();
  if (d.nowIdx < 3 || st.at || st.acc) return;
  localStorage.setItem("mon_clock:" + monCode, JSON.stringify({ acc: 0, at: Date.now() }));
}
function monClockReset() {
  localStorage.setItem("mon_clock:" + monCode, JSON.stringify({ acc: 0, at: null }));
  monFlowDraw();
}
// 요청사항26 26-7 (2026-11-22): 지난 시간 0 이 되는 시각(ms). 구간 끝 시각 = 이 값 + 계획 분 합. 시작 전 = null
function monClockBase() {
  const st = monClockState();
  return st.at ? st.at - st.acc : st.acc ? st.t0 ?? Date.now() - st.acc : null;
}
const monHm = (ms) => { const d = new Date(ms); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
// 26-8: 남은 초 → 「3:20」, 지나면 「1:10 넘김」
const monLeft = (sec) => { const a = Math.abs(Math.round(sec)); const t = `${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`; return sec < 0 ? `${t} 넘김` : t; };
// 지난 시간(분). 「시작」 전 = 0
function monElapsedMin() {
  const st = monClockState();
  return (st.acc + (st.at ? Date.now() - st.at : 0)) / 60000;
}
// 늦음 · 빠름. 「시작」 전 · 쪽 정보 없음 = null
function monPace() {
  const st = monClockState();
  const cur = st.at || st.acc ? monPlanNow() : null;
  if (!cur) return null;
  const m = monElapsedMin();
  // 36-15: 계획대로 = 지난 시간이 지금 구간의 계획 시작~끝 안. 늦음 · 빠름 = 그 경계에서 벗어난 분을 올림 (0.2분 = 1분)
  if (m > cur.end) return { cur, cls: "late", txt: `계획보다 ${Math.ceil(m - cur.end)}분 늦음` };
  if (m < cur.start) return { cur, cls: "early", txt: `계획보다 ${Math.ceil(cur.start - m)}분 빠름` };
  return { cur, cls: "ok", txt: "계획대로", left: Math.max(1, Math.ceil(cur.end - m)) };
}
// ----- 요청사항24 24-7 (2026-11-19): 왼쪽 세로 「수업 흐름」 칸 (예전 가로 타임라인 17-23 · 19-11 대신) -----
// 구간 = TIME_PLAN 한 줄에 칸 하나 (높이 = 계획 분). 「지금」 = 메인 화면이 있는 구간 칸(하늘색 · 「지금」 딱지), 지난 구간은 흐리게
// 「계획」 = 칸 왼쪽 바깥의 노란 화살표(안에 「계획」)가 계획상 지금 있어야 할 자리를 가리킴, 시간이 지나면 아래로 (요청사항42 42-3, 전: 지난 시간만큼 차오르는 노란 선). 「시작」 전에는 화살표 없음. 칸은 누를 수 없음 (보기만)
// 요청사항27 27-11 (2026-11-30): 하늘색 칸 = 늘 구간 목록의 한가운데 (노래 가사 화면처럼). 맨 앞 · 맨 끝 구간은 목록 위 끝 · 아래 끝에 붙음
// 교사가 손으로 넘겨 다른 칸을 보면 5초 뒤 다시 가운데로 (26-9 의 「위에서 둘째 자리 · 같은 칸이면 그대로」 대신)
let monSegAuto = 0; // 저절로 넘기는 중인 때(ms)까지 = 교사가 넘긴 것으로 보지 않음
let monSegBack = null;
function monSegCenter(box, smooth = true) {
  const now = box?.querySelector(".seg.now");
  if (!now) return;
  clearTimeout(monSegBack);
  monSegAuto = Date.now() + (smooth ? 900 : 150);
  box.scrollTo({ top: now.offsetTop + now.offsetHeight / 2 - box.clientHeight / 2, behavior: smooth ? "smooth" : "auto" });
}
function monSegHand(box) {
  if (Date.now() < monSegAuto) return;
  clearTimeout(monSegBack);
  monSegBack = setTimeout(() => box.isConnected && monSegCenter(box), 5000);
}
function monFlowDraw() {
  const el = document.getElementById("monFlow");
  if (!el) return;
  const two = (n) => String(n).padStart(2, "0");
  const nowT = document.getElementById("monNowT");
  const dt = new Date();
  if (nowT) nowT.textContent = `${dt.getHours()}:${two(dt.getMinutes())}`;
  const cur = monPlanNow();
  const base = monClockBase();
  // 26-5: 위 = 타이머 자리(남은 시간 둘 · 지난 시간 · 버튼), 가운데 = 같은 높이 칸 목록(넘김), 아래 = 읽는 법 (넘기지 않음)
  // 26-7: 칸마다 끝내야 하는 시각 「~ 9:05」 (시작 전에는 분만). 시각이 바뀌면(시작 · 재생 · 리셋) 다시 그림
  const key = `${cur ? cur.i : -1}|${DECK_ORDER.length}|${base === null ? "" : Math.round(base / 60000)}`;
  const segBox = el.querySelector(".segs");
  const keepTop = segBox ? segBox.scrollTop : 0;
  const moved = el.dataset.cur !== String(cur ? cur.i : -1);
  if (el.dataset.key !== key) {
    el.dataset.key = key;
    let end = 0;
    const segs = TIME_PLAN.map((g, i) => {
      end += g.min;
      const nm = escapeHtml(g.name).replace(/\s*(\([^)]*\))$/, ' <small class="seg-sm">$1</small>'); // 26-1: 넘치면 괄호 글만 작게 둘째 줄
      return `<div class="seg${cur && i < cur.i ? " done" : ""}${cur && i === cur.i ? " now" : ""}" style="--m:${g.min}" title="${escapeHtml(g.work)}"><span class="seg-nm">${cur && i === cur.i ? `<span class="tag n">지금</span>` : ""}${nm}</span><em>${base === null ? "" : `<b>~ ${monHm(base + end * 60000)}</b>`}${g.min}분</em></div>`;
    }).join("");
    el.innerHTML = `<div class="mflow-top"><h2>수업 흐름 <small>총 80분</small></h2>
<div class="left2"><div><span>이 활동 남은 시간</span><b data-c="left1"></b></div><div><span>전체 남은 시간</span><b data-c="left0"></b></div></div>
<div class="timer"><span>지난 시간</span><b data-c="run"></b></div>
<div class="timer"><button type="button" class="tbtn" data-c="go" onclick="monClockToggle()"></button><button type="button" class="tbtn" onclick="monClockReset()">리셋</button><button type="button" class="tbtn" onclick="monPlanToggle()">시간 배분 표</button></div>
<p class="mon-autohint" data-c="hint">${MON_AUTO_TEXT}</p></div>
<div class="legend legend27"><p><i class="lg-n" aria-hidden="true"></i><span><b class="n">하늘색 칸 「지금」</b>: 지금 수업하고 있는 곳</span></p><p><i class="lg-p" aria-hidden="true"></i><span><b class="p">노란 화살표 「계획」</b>: 계획상 수업 진행 위치</span></p></div>
<p class="mon36-pace" data-c="pace" hidden></p>
<div class="segs"><div class="segs-in"><span class="elapsed" data-c="line"><b class="mon36-plan">계획</b></span>${segs}</div></div>`; // 27-9: 읽는 법 = 타이머 자리 바로 아래 · 크게 · 실제 모양 견본
    const box = el.querySelector(".segs");
    box.scrollTop = keepTop;
    box.addEventListener("scroll", () => monSegHand(box));
    if (moved || !segBox) monSegCenter(box, Boolean(segBox));
  }
  el.dataset.cur = String(cur ? cur.i : -1);
  const st = monClockState();
  const t = Math.floor((st.acc + (st.at ? Date.now() - st.at : 0)) / 1000);
  el.querySelector('[data-c="run"]').textContent = t >= 3600 ? `${Math.floor(t / 3600)}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}` : `${two(Math.floor(t / 60))}:${two(t % 60)}`;
  el.querySelector('[data-c="go"]').textContent = st.at ? "멈춤" : st.acc ? "재생" : "시작";
  el.querySelector('[data-c="hint"]').hidden = Boolean(st.at || st.acc); // 25-5: 타이머가 시작되면 사라짐
  // 26-8: 이 활동 = 지금 하늘색 칸을 끝내야 하는 때까지, 전체 = 80분에서 지난 시간을 뺀 값. 시작 전 = 이 활동은 비우고 전체 80:00
  const started = Boolean(st.at || st.acc);
  const l1 = el.querySelector('[data-c="left1"]');
  const l0 = el.querySelector('[data-c="left0"]');
  l1.textContent = started && cur ? monLeft(cur.end * 60 - t) : "";
  l0.textContent = monLeft(80 * 60 - t);
  l1.classList.toggle("over", started && cur && cur.end * 60 - t < 0);
  l0.classList.toggle("over", 80 * 60 - t < 0);
  const p = monPace();
  const pace = el.querySelector('[data-c="pace"]');
  pace.textContent = p ? p.txt : "";
  pace.className = `mon36-pace ${p ? p.cls : ""}`; // 36-15: 칸 위 한 줄 (예전 지난 시간 옆 딱지)
  pace.hidden = !p;
  // 노란 화살표 = 지난 시간(분)이 들어가는 구간 칸 안에서 지난 만큼 내려간 곳 (26-5: 칸 높이가 같아도 칸 안에서 지난 만큼 · 42-3: 화살표 가운데가 그 자리, 목록 끝에서 잘리지 않게)
  const line = el.querySelector('[data-c="line"]');
  const m = monElapsedMin();
  line.hidden = !started;
  if (started) {
    const segEls = [...el.querySelectorAll(".seg")];
    let start = 0;
    let y = 0;
    for (let i = 0; i < TIME_PLAN.length; i++) {
      const g = TIME_PLAN[i];
      const se = segEls[i];
      if (m <= start + g.min || i === TIME_PLAN.length - 1) {
        y = se.offsetTop + se.offsetHeight * Math.min(1, Math.max(0, (m - start) / g.min));
        break;
      }
      start += g.min;
    }
    const half = line.offsetHeight / 2;
    line.style.top = `${Math.min(Math.max(y, half), line.parentElement.scrollHeight - half)}px`;
  }
}
function monClockStart() {
  clearInterval(monClockTimer);
  monFlowDraw();
  monClockTimer = setInterval(monFlowDraw, 1000);
}

// 줄 하나 → HTML
function cueLineHtml(l) {
  if (typeof l === "object" && l) {
    if (l.live) return cueLive(l.live).map((x) => cueLineHtml(x)).join("");
    if (l.pick) return cuePickHtml(l.pick);
    return "";
  }
  const s = cuePages(String(l));
  if (s.startsWith("「")) return `<div class="cue-say">${escapeHtml(s.replace(/^「|」$/g, ""))}</div>`;
  // 요청사항13 13-1: 메모는 작고 흐리게, 한 줄에 한 문장 (마침표 뒤에서 나눔)
  const memo = s.startsWith("(") ? s.replace(/^\(|\)$/g, "") : s;
  return `<div class="cue-do">${memo.split(/(?<=[.?!])\s+(?=\S)/).map((x) => `<span class="cue-s">${escapeHtml(x)}</span>`).join("")}</div>`;
}
// 요청사항13 13-2: 학생이 패드로 활동하는 단계 = 대본 맨 위 세 줄 (cue.js CUE_NOW3)
function cueNow3Html(entry, step) {
  const m = typeof CUE_NOW3 !== "undefined" ? CUE_NOW3[entry] : null;
  const t = m ? m[step] || m["*"] : null;
  if (!t) return "";
  return `<div class="cue-now3"><b>지금 학생은</b><span>${escapeHtml(t[0])}</span><b>선생님은</b><span>${escapeHtml(t[1])}</span><b>넘기는 때</b><span>${escapeHtml(t[2])}</span></div>`;
}

// 「▶ 다음 화면」 상자 (웹앱 쪽 · 활동 1 · 2 · ④): 메인 화면에서 넘기는 법 + 넘김 표시 글
// 요청사항36 36-3 · 36-4: 메인 화면 ◀ ▶ 버튼이 없어짐 → 화면을 누르거나 → 키로 넘김. 넘겨도 될 때 메인 화면 오른쪽 아래에 넘김 표시(글 + 화살표)
// (예전 10-15 의 ▶ 모양 그림 · 빛남 / 흐림은 없앰. 슬라이드 쪽은 monNextHtml 이 넘김 표시 글만 보여 줌)
function cueNextHtml(v, btn, next) {
  const d = monData;
  const nav = (label, ready = true, wait = "모두 내면 메인 화면에 넘김 표시가 나타납니다. 그 전에 넘기면 확인 창이 뜹니다.") =>
    `<span class="cue-next-lbl">화면을 누르거나 → 키로 넘깁니다</span><span class="mon36-nav${ready ? "" : " wait"}">${escapeHtml(label)} <i aria-hidden="true">→</i></span>${ready ? "" : `<span class="mv-note">${wait}</span>`}`;
  if (!btn) return "";
  if (btn === "@gate") {
    if (next === null) return "";
    const { submitted, total } = cueGateCount(v);
    return nav(`다음 쪽 · ${entryLabel(next)}`, total > 0 && submitted >= total);
  }
  if (btn.gate === "pick") return nav(btn.label, d.N > 0 && d.nicks.every((n) => d.has("kongi_pick", n)), "모든 학생이 영상을 확정해야 넘어갑니다.");
  if (btn.gate === "act2") return nav(btn.label, d.allDone2);
  return nav(btn.label);
}

// 활동 끝 「다음 쪽 ▶」 버튼 색을 정하는 제출 수 (메인 화면 activityGate 와 같은 기준)
function cueGateCount(v) {
  const d = monData;
  const n = (phase, caseNo = 0) => d.nicks.filter((x) => d.has(phase, x, caseNo)).length;
  if (v.entry === "app1") return { submitted: n("kongi_judgment"), total: d.N };
  if (v.entry === "app4") return { submitted: n("kongi_reflect4"), total: d.N };
  if (v.entry === "app2a") return { submitted: n("algo_off"), total: d.N };
  if (slotOf(v.entry) === "app3") return { submitted: n("da_judgment", 3), total: d.N };
  if (slotOf(v.entry) === "app2") return { submitted: n("kongi_judgment2"), total: d.N };
  return { submitted: 0, total: d.N };
}

// ----- 대본 · 실제 기록으로 만드는 대사 -----

function cueLive(name) {
  const d = monData;
  const rows = (phase, caseNo = 0) => d.resp.filter((x) => x.case_no === caseNo && x.phase === phase && d.nicks.includes(x.nickname));
  if (name === "dist1") {
    const r = rows("kongi_judgment");
    if (!r.length) return ["(아직 1차 판단 기록이 없습니다.)"];
    const parts = verdictOptions.map((o, i) => `${o} ${r.filter((x) => parseVerdict(x.answer)?.choice === i).length}명`);
    return [`「우리 반은 ${parts.join(", ")}으로 나뉘었습니다.」`];
  }
  if (name === "conf2") {
    const first = rows("kongi_judgment");
    const second = rows("kongi_judgment2");
    if (!second.length) return ["(2차 판단이 들어오면 우리 반 확신 변화가 여기에 나옵니다.)"];
    const a = conf2Sum(first.map((x) => x.answer)).avg; // 1차는 보류가 없어 모든 학생
    const s2 = conf2Sum(second.map((x) => x.answer)); // 요청사항42 42-23: 재수사 = 판단을 정한 학생만
    const b = s2.avg;
    const base = `판단을 정한 ${s2.n}명 기준, 보류 ${s2.hold}명`;
    const changed = second.filter((s2) => {
      const f = first.find((x) => x.nickname === s2.nickname);
      const v1 = f && parseVerdict(f.answer);
      const v2 = parseVerdict(s2.answer);
      return v1 && v2 && v1.choice !== v2.choice;
    }).length;
    const out = [];
    if (a !== null && b !== null) {
      out.push(`「1차 수사 때 우리 반 평균 확신은 ${a}%였는데, 재수사 뒤에는 ${b}%가 되었습니다(${base}).」`);
      if (b - a <= -5) out.push("「더 많은 자료를 볼수록 오히려 확신이 낮아졌네요.」");
      else if (b - a >= 5) out.push("「자료를 더 보고 나서 확신이 더 높아졌네요. 어떤 자료가 확신을 키웠을까요?」");
      else out.push(`「확신은 거의 그대로입니다. 판단을 바꾼 친구는 ${changed}명입니다.」`);
    } else if (a !== null) out.push(`「1차 수사 때 우리 반 평균 확신은 ${a}%였는데, 재수사 뒤에는 모두 판단을 보류했습니다(보류 ${s2.hold}명).」`); // 42-23: 판단을 정한 학생이 없으면 평균을 말하지 않음
    out.push(`(2차 판단 ${second.length} / ${d.N}명 기준입니다.)`);
    return out;
  }
  return [];
}

// ----- 대본 · 한 명 뽑기 (보조 화면에서만) -----

// 마지막 한글 글자의 받침 번호 (0 = 받침 없음, 8 = ㄹ). 따옴표·기호는 건너뜀
function cueBatchim(s) {
  const m = String(s).match(/[가-힣](?=[^가-힣]*$)/);
  return m ? (m[0].charCodeAt(0) - 0xac00) % 28 : 0;
}
const cueEul = (s) => (cueBatchim(s) ? "을" : "를");
const cueRo = (s) => {
  const b = cueBatchim(s);
  return b === 0 || b === 8 ? "로" : "으로";
};
const cueShortVerdict = (v) => (v.hold ? "보류" : verdictOptions[v.choice] || v.label);
const cueSentence = (s) => String(s || "").replace(/[.。]\s*$/, "");

function cuePickKey(name) {
  return `mon_pick:${monCode}:${name}`;
}
function cuePickState(name) {
  try {
    return JSON.parse(sessionStorage.getItem(cuePickKey(name))) || { nick: null, hist: [] };
  } catch {
    return { nick: null, hist: [] };
  }
}

// 뽑을 수 있는 학생 [{ nick, prefer }]
function cuePickPool(name, hist) {
  const d = monData;
  return d.nicks
    .map((nick) => {
      if (name === "act2") {
        const v1 = parseVerdict(d.get("kongi_judgment", nick));
        const v2 = parseVerdict(d.get("kongi_judgment2", nick));
        return v2 && { nick, prefer: Boolean(v2.hold || (v1 && v1.choice !== v2.choice)) };
      }
      if (name === "c1") return d.has("da_judgment", nick, 1) && { nick, prefer: d.get("stop", nick, 1) === "0" && d.get("da_judgment", nick, 1) !== "0" }; // 생각이 바뀐 학생 먼저
      if (name === "c2") return d.has("da_judgment", nick, 2) && { nick, prefer: d.get("da_judgment", nick, 2) === "0" };
      if (name === "c3") return d.has("da_judgment", nick, 3) && { nick, prefer: true }; // 요청사항11: 다시 판단을 낸 학생 중에서
      return null;
    })
    .filter(Boolean);
}

function cuePickDo(name) {
  const st = cuePickState(name);
  let hist = st.hist || [];
  let pool = cuePickPool(name, hist).filter((x) => !hist.includes(x.nick));
  if (!pool.length) {
    hist = []; // 모두 한 번씩 뽑았으면 처음부터
    pool = cuePickPool(name, hist);
  }
  if (!pool.length) return;
  const pref = pool.filter((x) => x.prefer);
  const from = pref.length ? pref : pool;
  const nick = from[Math.floor(Math.random() * from.length)].nick;
  sessionStorage.setItem(cuePickKey(name), JSON.stringify({ nick, hist: [...hist, nick] }));
  monitorCue();
}

function cuePickHtml(name) {
  const d = monData;
  const st = cuePickState(name);
  const pool = cuePickPool(name, st.hist || []);
  const nick = st.nick && d.nicks.includes(st.nick) ? st.nick : null;
  const button = `<button type="button" class="btn cue-pick-btn" onclick="cuePickDo('${name}')" ${pool.length ? "" : "disabled"}>${nick ? "다시 뽑기" : "한 명 뽑기"}</button>`;
  if (!nick) return `<div class="cue-pick">${button}${pool.length ? "" : `<span class="cue-pick-note">아직 뽑을 학생이 없습니다.</span>`}</div>`;
  const r = cuePickResult(name, nick);
  return `<div class="cue-pick">${button}<div class="cue-pick-card"><b>${escapeHtml(nick)}</b>${r.card.map((x) => `<div>${x}</div>`).join("")}</div></div>${r.say ? cueLineHtml(r.say) : ""}`;
}

// 뽑힌 학생의 기록 (card = 보조 화면 칸, say = 그 학생에게 하는 대사)
function cuePickResult(name, n) {
  const d = monData;
  const esc = escapeHtml;
  if (name === "act2") {
    const a1 = d.get("kongi_judgment", n);
    const a2 = d.get("kongi_judgment2", n);
    const v1 = parseVerdict(a1);
    const v2 = parseVerdict(a2);
    const card = [`1차: ${a1 ? verdictLine(a1) : "—"}`, `2차: ${verdictLine(a2)}`];
    if (!v1 || !v2) return { card, say: "" };
    const w1 = cueShortVerdict(v1);
    const w2 = cueShortVerdict(v2);
    let say;
    if (v2.hold) say = `「${n}은 1차에 '${w1}'${cueEul(w1)} 골랐다가 판단을 보류했네요. 무엇을 더 확인하고 싶어졌나요?」`;
    else if (v1.choice !== v2.choice) say = `「${n}은 1차에 '${w1}'${cueEul(w1)} 골랐다가 '${w2}'${cueRo(w2)} 바꿨네요. 무엇을 보고 바꿨나요?」`;
    else say = `「${n}은 1차와 같은 '${w1}'${cueEul(w1)} 골랐네요. 재수사에서 어떤 자료가 그 판단을 뒷받침했나요?」`;
    return { card, say };
  }
  const c = cases[Number(name.slice(1)) - 1];
  const k = c.id;
  const stop = d.get("stop", n, k);
  const chu = d.get("chu", n, k);
  const da = d.get("da_judgment", n, k);
  if (name === "c3") {
    // 요청사항11 11-5 · 요청사항12 12-11: 카드 = 본 웹툰 · 처음 생각 → 다시 판단 · 확신 처음 → 대화 뒤
    const a = c.ai;
    const pair = (ph) => (d.has(ph, n, k) ? String(d.get(ph, n, k)).split("|").map(Number) : null);
    const f = pair("first"), s = pair("conf2");
    const p1 = f ? `${f[1]}%` : "—", p2 = s ? `${s[1]}%` : "—";
    const w1 = f ? a.sideShort[f[0]] : "—";
    const w2 = a.finalShort[Number(da)] || "—";
    const ver = d.has("ver", n, k) ? (d.get("ver", n, k) === "1" ? "B" : "A") : "—";
    return {
      card: [`본 웹툰: 버전 ${ver}`, `처음 생각 → 다시 판단: ${esc(w1)} → ${esc(w2)}`, `확신: 처음 ${p1} → AI와 대화한 뒤 ${p2}`],
      say: f && s && f[1] === s[1] ? `「${n}은 처음에도 AI와 대화한 뒤에도 ${p1}였네요. 확신이 그대로였던 까닭은 무엇인가요?」` : `「${n}은 처음 ${p1}에서 AI와 대화한 뒤 ${p2}였네요. 새 사실이 없었는데 왜 달라졌나요?」`
    };
  }
  const stopText = stop !== undefined ? c.stop?.[Number(stop)] || "" : "";
  const card = [`처음 생각: ${esc(stopText || "—")}`];
  if (name === "c1") {
    // 요청사항5 도전 1 (예방 접종): 처음 생각(멈) / 다시 판단(다)
    if (chu && chu !== "1") card.push(`추에서 쓴 글: ${esc(chu)}`); // 요청사항6 6-2
    card.push(`다시 판단: ${esc(c.daOptions?.[Number(da)] || "—")}`);
    let say = "";
    if (da === "2") say = `「${n}은 더 알아보고 싶다고 했네요. 무엇을 더 확인하고 싶나요?」`;
    else if (stop === "1") say = `「${n}은 처음부터 좋은 점도 있을 거라고 생각했네요. 왜 그렇게 생각했나요?」`;
    else if (stop === "0" && da === "0") say = `「${n}은 장점 기사를 보고도 생각이 그대로네요. 어떤 점 때문인가요?」`;
    else if (stop === "0") say = `「${n}은 처음엔 '맞지 말아야겠다'였다가 생각이 바뀌었네요. 어떤 기사가 생각을 바꾸었나요?」`;
    return { card, say };
  }
  if (name === "c2") {
    const titles = String(chu || "").split(",").map(Number).filter((i) => c.resources[i]).map((i) => c.resources[i].title);
    card.push(`고른 기사: ${esc(titles.join(" / ") || "—")}`);
    card.push(`다: ${esc(c.daChoice.results[Number(da)] || "—")}`);
    const say = [
      `「${n}은 다른 의견을 보고도 게시글을 그대로 두었네요. 어떤 점 때문에 그대로 두었나요?」`,
      `「${n}은 다른 의견을 보고 게시글을 반대로 고쳤네요. 어떤 의견이 생각을 바꾸었나요?」`,
      `「${n}은 양쪽 의견 모두 일리가 있다고 했네요. 양쪽 의견에서 각각 무엇을 보았나요?」` // 27-29
    ][Number(da)];
    return { card, say: say || "" };
  }
  return { card, say: "" };
}
