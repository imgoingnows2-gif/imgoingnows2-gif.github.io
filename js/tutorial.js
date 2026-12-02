// 요청사항26 26-3 (2026-11-22): 1쪽 「교사 튜토리얼」 · 「학생 튜토리얼」
// 1쪽 위에 뜨는 모의 화면. 실제 쪽 · 방 · 학생 화면은 건드리지 않음 (그림 = media/tutorial/, 음성 = media/tutorial/v/, 기계 음성 ko-KR-SunHiNeural)
// 한 걸음 = 화면 하나 + 자막 + 빛나는 곳(hot). 빛나는 곳을 차례로 누르면 다음 걸음 (보여 줄 것이 있으면 보여 준 뒤 「다음」이 빛남)
// 화면이나 기능이 바뀌면 이 걸음(그림 · 자막 · 음성 글 say)도 함께 고침. 음성을 다시 만들면 TUT_VER 를 올림
const TUT_VER = 2; // 27-3 · 27-6 · 27-7 · 27-9 · 27-16 (2026-11-30): 자막과 음성 글을 같은 내용으로 맞추고 다시 만듦
const TUT_IMG = {
  // [파일, 원본 가로, 세로] · hot 의 r = 원본 픽셀 [왼, 위, 오른, 아래]
  main: ["main.webp", 1920, 1080], // 76쪽 도전 1 · 다 (27-22 수첩 배치 · 27-16 효과음 버튼으로 다시 찍음) · 맨 위 바
  mon: ["mon.webp", 1600, 900], // 보조 화면
  join: ["join.webp", 1280, 720], // 학생 입장 화면
  lobby: ["lobby.webp", 1280, 720],
  monitors: ["monitors.webp", 1600, 900],
  tvpad: ["tvpad.webp", 1600, 900],
  pad: ["pad.webp", 1600, 900],
  s1: ["../slides/slide-01.webp", 1600, 900],
  s2: ["../slides/slide-02.webp", 1600, 900],
  s3: ["../slides/slide-03.webp", 1600, 900],
};
const TUT_BAR = { 목차: [1266, 10, 1317, 45], 단서카드: [1331, 10, 1408, 46], QR: [1422, 12, 1468, 43], "학생 링크": [1482, 10, 1561, 45], "보조 링크": [1575, 10, 1654, 45], "새 방": [1668, 10, 1722, 45], 효과음: [1736, 10, 1815, 45], 전체화면: [1829, 10, 1904, 45] }; // 27-16: 「효과음 켬」이 들어와 다시 잼 (main.webp 다시 찍음)
const TUT_STUDENT = [
  { part: "학생 준비", img: "pad", text: "패드를 하나씩 꺼내 보세요.", say: "먼저 패드를 하나씩 꺼내 보세요." },
  { part: "학생 준비", img: "main", hot: [{ r: TUT_BAR.QR, show: "qr" }], text: "TV의 QR을 찍거나, 학급 소통방에 올라온 링크를 눌러 들어와 보세요.", say: "TV의 QR을 찍거나, 학급 소통방에 올라온 링크를 눌러 들어와 보세요." },
  { part: "학생 준비", img: "join", hot: [{ r: [911, 516, 1035, 566], stage: "lobby" }], text: "자기 번호를 누르고 입장해 보세요. 「수사실에 입장하셨습니다.」가 뜨면 잘 들어온 것입니다.", say: "자기 번호를 누르고 입장해 보세요. 수사실에 입장하셨습니다가 뜨면 잘 들어온 거예요." },
  {
    part: "학생 준비",
    card: `<h2>수사실 규칙</h2><ul class="tut-no"><li><s>남의 번호로 입장</s></li><li><s>새로고침</s></li><li><s>뒤로가기</s></li></ul><p>수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요.</p>`,
    text: "남의 번호로 들어가지 마세요. 새로고침과 뒤로가기를 누르면 수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요.",
    say: "남의 번호로 들어가지 마세요. 새로고침과 뒤로가기를 누르면 수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요.",
  },
  { part: "학생 준비", img: "tvpad", hot: [{ r: [56, 156, 884, 634], tip: "TV에 「패드를 보세요」가 뜨면 패드를 봅니다." }, { r: [978, 228, 1542, 565], tip: "패드에 이 글이 뜨면 TV를 봅니다." }], text: "TV에 「패드를 보세요」가 뜨면 패드를, 패드에 「선생님의 다음 안내를 기다려 주세요.」가 뜨면 TV를 보세요.", say: "TV에 패드를 보세요가 뜨면 패드를, 패드에 선생님의 다음 안내를 기다려 주세요가 뜨면 TV를 보세요." },
  { part: "학생 준비", img: "mon", hot: [{ r: [594, 82, 793, 126], tip: "다른 화면에 들어간 학생이 여기에 바로 나옵니다." }], text: "수사 중에 다른 화면에 들어가면 선생님 화면에 바로 나와요. 수사에 집중해 주세요.", say: "수사 중에 다른 화면에 들어가면 선생님이 바로 알 수 있어요. 수사에 집중해 주세요." },
];
const TUT = {
  teacher: {
    title: "사건 브리핑 · 교사용",
    steps: [
      { part: "브리핑", card: `<h2>사건 브리핑</h2><ol class="tut-parts"><li>1단계 준비물</li><li>2단계 수업 안내</li><li>3단계 보조 화면</li></ol>`, go: "브리핑 시작", text: "수업 전에 준비할 것과 수업을 이끄는 법을 세 단계로 알려 드립니다.", say: "사건 브리핑을 시작합니다. 수업 전에 준비할 것과 수업을 이끄는 법을 세 단계로 알려 드립니다." },
      { part: "1단계 준비물", img: "main", hot: [{ r: TUT_BAR.단서카드, show: "clue" }], text: "「단서카드」를 눌러 보세요. 단서 네 가지를 고르게 섞어, 학생 수만큼 미리 뽑아 둡니다. 뽑은 종이는 겹쳐서 반으로 접어 둡니다.", say: "첫 번째 준비물, 단서카드입니다. 단서카드를 눌러 보세요. 단서 네 가지를 고르게 섞어 학생 수만큼 미리 뽑아 두고, 뽑은 종이는 겹쳐서 반으로 접어 둡니다." },
      { part: "1단계 준비물", img: "monitors", hot: [{ r: [836, 176, 1524, 575], tip: "1쪽 「보조 화면 열기」로 새 창을 띄워 이 모니터로 옮깁니다." }], text: "모니터는 두 대가 기준입니다. 학생이 보는 화면에는 메인 화면을, 교사만 보는 화면에는 보조 화면을 띄웁니다.", say: "모니터는 두 대가 기준입니다. 학생이 보는 화면에는 메인 화면을, 교사만 보는 화면에는 보조 화면을 띄웁니다." },
      { part: "1단계 준비물", img: "main", hot: [{ r: TUT_BAR.QR, show: "qr" }, { r: TUT_BAR["학생 링크"], tip: "복사했습니다. (연습이라 실제로 복사하지는 않습니다)" }], text: "QR을 TV에 띄우거나, 학생 링크를 학급 소통방에 올립니다. QR과 학생 링크는 같은 주소입니다. 둘 중 편한 것 하나만 쓰면 됩니다.", say: "QR을 TV에 띄우거나, 학생 링크를 학급 소통방에 올려 학생이 들어오게 합니다. QR과 학생 링크는 같은 주소라서, 둘 중 편한 것 하나만 쓰면 됩니다." },
      { part: "1단계 준비물", img: "join", text: "학생마다 1~40번 가운데 번호 하나를 미리 정해 줍니다. 학생은 이 번호로 수사실에 들어옵니다.", say: "학생마다 1번부터 40번 가운데 번호 하나를 미리 정해 줍니다. 학생은 이 번호로 수사실에 들어옵니다." },
      ...TUT_STUDENT.map((s, i) => ({ ...s, part: "1단계 준비물 · 학생에게 안내할 것", v: "s" + (i + 1) })),
      {
        part: "2단계 수업 안내",
        img: "main",
        hot: [
          [TUT_BAR.목차, "목차: 쪽을 골라 바로 갑니다."],
          [TUT_BAR.단서카드, "단서카드: 출력본을 내려받습니다."],
          [TUT_BAR.QR, "QR: 학생 입장 QR을 크게 띄웁니다."],
          [TUT_BAR["학생 링크"], "학생 링크: 입장 주소를 복사합니다."],
          [TUT_BAR["보조 링크"], "보조 링크: 보조 화면 주소를 복사합니다."],
          [TUT_BAR["새 방"], "새 방: 방 코드를 새로 만듭니다. 수업 중에는 누르지 않습니다."],
          [TUT_BAR.효과음, "효과음 켬: 누르면 「효과음 끔」으로 바뀌고 효과음만 꺼집니다. 영상 소리는 그대로입니다."], // 27-16
          [TUT_BAR.전체화면, "전체화면: 메인 화면을 화면 가득 띄웁니다."],
        ].map(([r, tip]) => ({ r, tip })),
        text: "맨 위 바의 버튼을 하나씩 눌러 보세요. 「새 방」은 방 코드가 바뀌므로 수업 중에는 누르지 않습니다. 「효과음 켬」을 누르면 효과음만 꺼집니다.",
        say: "맨 위 바의 버튼을 하나씩 눌러 보세요. 새 방은 방 코드가 바뀌므로 수업 중에는 누르지 않습니다. 효과음 켬을 누르면 효과음만 꺼집니다.",
      },
      { part: "2단계 수업 안내", img: "s1", hot: [{ r: [1500, 400, 1580, 500], arrow: true, stage: "s2" }, { r: [1500, 400, 1580, 500], arrow: true, stage: "s3" }], text: "그림 쪽은 PPT처럼 ▶로 넘깁니다. ▶를 두 번 눌러 보세요.", say: "그림 쪽은 PPT처럼 오른쪽 화살표로 넘깁니다. 오른쪽 화살표를 두 번 눌러 보세요." },
      { part: "2단계 수업 안내", img: "main", hot: [{ r: [1854, 492, 1910, 588] }], text: "▶가 빛나면 넘어가도 된다는 뜻입니다. 스페이스 바, 엔터 키, 화살표 키, 클릭으로 넘깁니다.", say: "화살표가 빛나면 넘어가도 된다는 뜻입니다. 스페이스 바, 엔터 키, 화살표 키, 클릭으로 넘깁니다." },
      { part: "2단계 수업 안내", img: "main", hot: [{ r: [1315, 597, 1723, 653], tip: "아직 내지 않은 학생 수입니다. 0명이 되면 ▶가 빛납니다." }], text: "학생이 패드를 쓰는 쪽입니다. 오른쪽 수첩 「수사 안내」에 안내말과 입장, 제출, 아직 내지 않은 학생 수가 나옵니다.", say: "학생이 패드를 쓰는 쪽입니다. 오른쪽 수첩 수사 안내에 안내말과 입장, 제출, 아직 내지 않은 학생 수가 나옵니다." },
      { part: "2단계 수업 안내", img: "main", hot: [{ r: [164, 252, 1239, 925], tip: "학생 패드에 지금 떠 있는 화면입니다. 답과 번호는 나오지 않습니다." }], text: "왼쪽은 학생 패드에 떠 있는 화면입니다. 누가 무엇을 냈는지는 보조 화면에서 자세히 봅니다.", say: "왼쪽은 학생 패드에 떠 있는 화면입니다. 누가 무엇을 냈는지는 보조 화면에서 자세히 봅니다." },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [14, 83, 297, 340], tip: "4쪽부터 수업 타이머가 자동으로 시작합니다." }], text: "여기는 교사만 보는 보조 화면입니다. 메인 화면이 4쪽에 오면 수업 타이머가 저절로 시작합니다.", say: "여기는 교사만 보는 보조 화면입니다. 메인 화면이 4쪽에 오면 수업 타이머가 저절로 시작합니다." },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [45, 664, 283, 720], tip: "하늘색 칸: 지금 수업하고 있는 곳" }, { r: [14, 497, 44, 770], tip: "노란 선: 계획대로라면 지금 있어야 할 곳" }], text: "하늘색 칸은 지금 수업하고 있는 곳, 노란 선은 계획대로라면 지금 있어야 할 곳입니다. 노란 선이 하늘색 칸보다 아래에 있으면 수업이 늦은 것입니다.", say: "하늘색 칸은 지금 수업하고 있는 곳, 노란 선은 계획대로라면 지금 있어야 할 곳입니다. 노란 선이 하늘색 칸보다 아래에 있으면 수업이 늦은 것입니다." },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [330, 151, 1056, 615], tip: "현재 화면: 메인 화면에 지금 보이는 것" }, { r: [1069, 151, 1582, 509], tip: "다음 화면: ▶를 누르면 나올 것" }], text: "PPT 발표자 보기처럼, 지금 화면과 ▶를 누르면 나올 다음 화면을 함께 봅니다.", say: "PPT 발표자 보기와 같습니다. 지금 화면과, 화살표를 누르면 나올 다음 화면을 함께 봅니다." },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [462, 82, 585, 126], tip: "학생 현황: 학생별 진행" }, { r: [594, 82, 793, 126], tip: "딴짓 · 제외: 다른 화면에 간 학생, 수업에서 뺀 학생" }], text: "학생 현황 탭에서 학생별 진행을, 딴짓 · 제외 탭에서 다른 화면에 들어간 학생과 수업에서 뺀 학생을 봅니다.", say: "학생 현황 탭에서 학생별 진행을, 딴짓 제외 탭에서 다른 화면에 들어간 학생과 수업에서 뺀 학생을 봅니다." },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [1069, 521, 1582, 889], tip: "교사 진행 대본: 이 쪽에서 할 말" }, { r: [330, 628, 1056, 889], tip: "지금 할 일: 학생과 교사가 할 일이 따로 나옵니다." }], text: "쪽마다 할 말은 교사 진행 대본에, 학생과 교사가 할 일은 지금 할 일에 따로 나옵니다.", say: "쪽마다 할 말은 교사 진행 대본에, 학생과 교사가 할 일은 지금 할 일에 따로 나옵니다." },
      { part: "브리핑 끝", card: `<h2>브리핑 끝</h2><p>다시 찾아볼 때는 1쪽 「? 사용 안내」를 누릅니다.</p>`, go: "학생 튜토리얼로", goTo: "student", text: "다시 찾아볼 때는 1쪽 「? 사용 안내」를 누릅니다. 학생에게는 「학생 튜토리얼」을 TV에 띄워 함께 봅니다.", say: "브리핑을 마칩니다. 다시 찾아볼 때는 1쪽 사용 안내 버튼을 누르세요. 학생에게는 학생 튜토리얼을 TV에 띄워 함께 봅니다." },
    ],
  },
  student: {
    title: "수사관 브리핑",
    steps: [
      { part: "브리핑", card: `<h2>수사관 브리핑</h2><p>수사실 입장 규칙</p>`, go: "브리핑 시작", text: "수사를 시작하기 전에 수사실 입장 규칙을 알아봅시다.", say: "수사관 여러분, 수사를 시작하기 전에 수사실 입장 규칙을 알아봅시다." },
      ...TUT_STUDENT,
      { part: "브리핑 끝", card: `<h2>브리핑 끝</h2><p>이제 수사를 시작합니다.</p>`, go: "닫기", goTo: "close", text: "이제 수사를 시작합니다.", say: "브리핑 끝. 이제 수사를 시작합니다." },
    ],
  },
};
// 음성 파일 이름: 학생 걸음 = s1~s6 (두 튜토리얼이 함께 씀), 그 밖 = t0~ · u0, u7
TUT.teacher.steps.forEach((s, i) => (s.v = s.v || "t" + i));
TUT.student.steps.forEach((s, i) => (s.v = i === 0 || i === TUT.student.steps.length - 1 ? "u" + i : "s" + i));

let tut = null; // { kind, i, h, audio }
const tutVoiceOn = () => localStorage.getItem("tut_voice") !== "0";

function tutOpen(kind) {
  tutClose();
  const box = document.createElement("div");
  box.id = "tut";
  box.className = "tut";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  document.body.append(box);
  tut = { kind, i: 0, h: 0, audio: new Audio() };
  box.addEventListener("click", tutClick);
  window.addEventListener("keydown", tutKey, true);
  tutRender();
}
function tutClose() {
  if (!tut) return;
  tut.audio.pause();
  window.removeEventListener("keydown", tutKey, true);
  document.getElementById("tut")?.remove();
  tut = null;
}
// 튜토리얼이 떠 있는 동안 키보드로 실제 쪽이 넘어가지 않게 (스페이스 바 · 엔터 · → = 다음, ← = 이전, Esc = 닫기)
function tutKey(e) {
  if (!tut) return;
  e.stopImmediatePropagation();
  if (e.target.closest?.("button") && (e.key === "Enter" || e.key === " ")) return; // 초점 있는 버튼은 그 버튼
  if (["ArrowRight", "PageDown", "Enter", " "].includes(e.key)) tutGo(1);
  else if (["ArrowLeft", "PageUp"].includes(e.key)) tutGo(-1);
  else if (e.key === "Escape") tutClose();
  else return;
  e.preventDefault();
}
function tutGo(d) {
  const steps = TUT[tut.kind].steps;
  const j = tut.i + d;
  if (j < 0) return;
  if (j >= steps.length) return tutClose();
  tut.i = j;
  tut.h = 0;
  tutRender();
}
function tutStage(src) {
  const [f] = TUT_IMG[src];
  const img = document.querySelector("#tut .tut-img");
  if (img) img.src = `./media/tutorial/${f}`;
}
function tutRender() {
  const box = document.getElementById("tut");
  const { title, steps } = TUT[tut.kind];
  const s = steps[tut.i];
  const hot = s.hot || [];
  let stage;
  if (s.card) stage = `<div class="tut-card">${s.card}${s.go ? `<button class="tut-go tut-on" data-go>${s.go}</button>` : ""}</div>`;
  else {
    const [f, W, H] = TUT_IMG[s.img];
    stage = `<img class="tut-img" src="./media/tutorial/${f}" alt="">${hot
      .map(({ r, arrow }, k) => `<button class="tut-hot${arrow ? " arrow" : ""}" data-h="${k}" style="left:${(r[0] / W) * 100}%;top:${(r[1] / H) * 100}%;width:${((r[2] - r[0]) / W) * 100}%;height:${((r[3] - r[1]) / H) * 100}%" aria-label="여기를 누르세요">${arrow ? "▶" : ""}</button>`)
      .join("")}<div class="tut-pop" hidden></div>`;
  }
  // 27-7 (2026-11-30): 게임 화면 겉모습 (시안 Data/반영 완료/시안_27-7_튜토리얼 겉모습.html) = 위 「MISSION n / 3」 + 걸음 진행 막대(하늘색 지난 걸음 · 노랑 지금) + 하늘색 테두리 화면 + 「브리핑」 이름표 대화창
  const mis = (p) => (/^(\d)단계 /.exec(p) || [])[1];
  const m = mis(s.part);
  box.innerHTML = `<div class="tut-box" aria-label="${title}">
  <div class="tut-head"><span class="tut-ms">${m ? `MISSION ${m} / 3` : "BRIEFING"}</span><span class="tut-part">${m ? s.part.replace(/^\d단계 /, "") : s.part}</span><span class="tut-no-step">STEP ${String(tut.i + 1).padStart(2, "0")} / ${steps.length}</span></div>
  <div class="tut-pg">${steps.map((x, k) => `<s class="${k < tut.i ? "d" : k === tut.i ? "c" : ""}${k + 1 < steps.length && mis(steps[k + 1].part) !== mis(x.part) ? " g" : ""}"></s>`).join("")}</div>
  <div class="tut-stage">${stage}</div>
  <div class="tut-dlg"><span class="tut-who">브리핑</span><p class="tut-text">${escapeHtml(s.text)}<span class="tut-cur"> ▼</span></p>
  <div class="tut-btns"><button class="deck-btn alt" data-b="prev" ${tut.i ? "" : "disabled"}>이전</button><button class="deck-btn" data-b="next">다음</button><button class="deck-btn alt" data-b="voice">${tutVoiceOn() ? "음성 끄기" : "음성 켜기"}</button><button class="deck-btn alt" data-b="close">닫기</button></div></div>
</div>`;
  tutMark();
  tut.audio.pause();
  if (tutVoiceOn()) {
    tut.audio.src = `./media/tutorial/v/${s.v}.mp3?v=${TUT_VER}`;
    tut.audio.play().catch(() => {}); // 소리가 막혀도 튜토리얼은 그대로
  }
}
// 빛나는 곳 = 아직 안 누른 첫 hot. 다 누르면(또는 hot 이 없으면) 「다음」이 빛남
function tutMark() {
  const s = TUT[tut.kind].steps[tut.i];
  const n = (s.hot || []).length;
  document.querySelectorAll("#tut .tut-hot").forEach((b, k) => {
    b.classList.toggle("tut-on", k === tut.h);
    b.classList.toggle("done", k < tut.h);
    b.hidden = (Boolean(s.hot[k].arrow) && k !== tut.h) || (k < tut.h && Boolean(s.hot[k].stage)); // 넘기는 ▶ 는 하나만 · 화면이 바뀐 뒤에는 옛 자리 테두리를 지움
  });
  document.querySelector('#tut [data-b="next"]')?.classList.toggle("tut-on", !s.go && tut.h >= n);
}
function tutPop(html, r) {
  const pop = document.querySelector("#tut .tut-pop");
  const [, W, H] = TUT_IMG[TUT[tut.kind].steps[tut.i].img];
  pop.innerHTML = html;
  pop.hidden = false;
  pop.className = "tut-pop" + (r ? "" : " big");
  if (r) {
    // 누른 곳 아래(아래쪽이면 위)에 붙임
    const low = r[3] / H > 0.6;
    pop.style.left = `${Math.min(70, Math.max(2, (r[0] / W) * 100))}%`;
    pop.style.top = low ? "" : `${(r[3] / H) * 100 + 2}%`;
    pop.style.bottom = low ? `${100 - (r[1] / H) * 100 + 2}%` : "";
  } else pop.style.left = pop.style.top = pop.style.bottom = "";
}
function tutClick(e) {
  const b = e.target.closest("button");
  if (!b) return;
  const s = TUT[tut.kind].steps[tut.i];
  if (b.dataset.b === "prev") return tutGo(-1);
  if (b.dataset.b === "next") return tutGo(1);
  if (b.dataset.b === "close") return tutClose();
  if (b.dataset.b === "voice") {
    localStorage.setItem("tut_voice", tutVoiceOn() ? "0" : "1");
    b.textContent = tutVoiceOn() ? "음성 끄기" : "음성 켜기";
    if (tutVoiceOn()) tut.audio.play().catch(() => {});
    else tut.audio.pause();
    return;
  }
  if ("go" in b.dataset) {
    if (s.goTo === "student") return tutOpen("student");
    if (s.goTo === "close") return tutClose();
    return tutGo(1);
  }
  if (!("h" in b.dataset) || Number(b.dataset.h) !== tut.h) return;
  const h = s.hot[tut.h];
  tut.h++;
  if (h.stage) tutStage(h.stage);
  if (h.show === "clue") tutPop(`<img src="./media/tutorial/clue.webp" alt="단서카드 출력본 첫 장"><small>단서카드 출력본 첫 장 (연습이라 내려받지 않습니다)</small>`);
  else if (h.show === "qr") tutPop(`<div class="tut-qr">${typeof joinQrSvg === "function" ? joinQrSvg("0000", 8) : ""}</div><small>보기용 QR입니다. 실제 QR은 맨 위 바 「QR」로 띄웁니다.</small>`);
  else if (h.tip) tutPop(escapeHtml(h.tip), h.r);
  else if (tut.h >= s.hot.length && !h.stage) return tutGo(1); // 보여 줄 것이 없는 마지막 곳 = 바로 다음 걸음
  tutMark();
}
