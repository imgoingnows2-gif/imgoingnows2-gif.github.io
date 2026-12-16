// =====================================================================
// main.js · 홈 화면과 시작
// - URL ?role=student → 학생 입장 화면
// - URL ?role=student&code=…&nick=N번&view=1 → 보기 전용 학생 화면 (교사 보조 화면이 iframe 으로 띄움, 저장 없음)
// - URL ?role=monitor&code=… → 교사용 보조 화면 (monitor.js)
// - 그 외 → 교사 슬라이드 뷰어 (PDF 1쪽부터)
// =====================================================================

function needConfig() {
  if (!configured) {
    alert("먼저 Supabase 연결이 필요해요.");
    return true;
  }
  return false;
}

function home() {
  deckDetach(); // 교사 슬라이드 뷰어가 떠 있으면 제거 (deck.js)
  const params = new URLSearchParams(location.search);
  const role = params.get("role");
  if (role === "student") {
    document.body.classList.add("role-student");
    if (params.get("view") !== "1") frameOn(...(params.get("demo") === "pick" ? [896, 546] : [1280, 720])); // 25-10 // 요청사항41 41-14: 메인 화면 29쪽 태블릿 안 시범만 작은 틀(태블릿 화면 칸 1238:755 비율) → 1600×900 에서 본문 26px 넘게 // 요청사항18 18-6: 오른쪽 아래 Netlify 표시만큼 아래 빈 자리
    // 요청사항19 19-15 (2026-11-15): 오른쪽 위 「전체화면」 (입장 화면부터 늘 · 보조 화면에 비치는 보기 전용 학생 화면에는 넣지 않음 · 쓸 수 없는 기기는 버튼 없음)
    // 요청사항29 29-6: 메인 화면 38쪽 태블릿 안의 연습 화면 (첫 영상 고르기만 · 저장 없음 · 전체화면 버튼 없음)
    if (params.get("demo") === "pick") {
      window.DEMO_PICK = true;
      document.body.classList.add("demo-pick");
      feedLobby("act1", null, null, { pick: true });
      if (params.get("auto") === "1") demoPickAuto(); // 요청사항33 33-3: 메인 화면 38쪽 시범 (feed.js)
      return;
    }
    if (params.get("view") !== "1") document.body.insertAdjacentHTML("beforeend", fsButtonHtml("fs-student"));
    const code = params.get("code") || "";
    const nick = params.get("nick") || "";
    if (params.get("view") === "1" && /^\d{4}$/.test(code) && /^\d+번$/.test(nick)) {
      window.VIEW_ONLY = true;
      document.body.classList.add("view-only");
      // 조작(클릭·키 입력·입력란)만 막고 스크롤은 그대로 (보조 화면에서 학생 화면을 끝까지 볼 수 있게)
      for (const ev of ["click", "dblclick", "keydown", "keypress", "input", "change", "submit", "contextmenu"]) {
        document.addEventListener(ev, (e) => { e.stopImmediatePropagation(); if (ev !== "keydown") e.preventDefault(); }, true);
      }
      if (needConfig()) return;
      student(code, nick);
      return;
    }
    studentJoin();
    return;
  }
  if (role === "monitor") {
    if (needConfig()) return;
    monitorOpen(params.get("code") || "");
    return;
  }
  frameOn(1920, 1080); // 25-10
  deckOpen();
}

// 홈 화면: 슬라이드 26 자리에 표시됨. "교사 화면"을 누르면 방이 만들어지고 교사 제어 화면으로
function homeMenu() {
  app.innerHTML = `<div class="hero-v2">
  <span class="eyebrow">확증편향 인지하기</span>
  <div class="hero-kicker">DIGITAL ESCAPE ROOM</div>
  <h1>콩이 실종 사건</h1>
  <p>콩이에게 무슨 일이 있었는지 수사하라!</p>
</div>
${!configured ? `<div class="panel"><b class="notice">Supabase 연결이 필요합니다.</b></div>` : ""}
<div class="panel">
  <h2>LIVE 수업 입장</h2>
  <p class="sub">교사 화면을 열면 방이 만들어지고, 학생은 교사 화면의 QR로 입장합니다.</p>
  <div class="row">
    <button class="btn" onclick="teacherStart()">교사 화면</button>
  </div>
</div>
<div class="panel demo-panel">
  <h3>미팅용 화면 미리보기</h3>
  <div class="row">
    <button class="btn alt" onclick="sessionStorage.removeItem('kongi_demo');feedLobby('act1')">KONGI VIDEO 16개 자료 보기</button>
    <button class="btn alt" onclick="studentJoin()">학생 입장 화면 (테스트용)</button>
  </div>
</div>`;
}

home();
