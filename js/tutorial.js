// 요청사항26 26-3 (2026-11-22): 1쪽 「교사 튜토리얼」 · 「학생 튜토리얼」
// 1쪽 위에 뜨는 모의 화면. 실제 쪽 · 방 · 학생 화면은 건드리지 않음 (그림 = media/tutorial/, 음성 = media/tutorial/v/)
// 요청사항28 (2026-12-02) 다시 짬:
// - 걸음 = 화면 하나 + 글 조각(text 배열) + 빛나는 곳(hot). 글 조각마다 자막 = 음성 (음성 글 = tutSpeech(자막), 기호만 소리 나는 대로)
// - hot 두 가지: 누르는 곳(do · stage · tip, 노란 테두리 + 가리키는 화살표 + 「눌러 보세요」) / 보기만 하는 곳(see = 이름표, 하늘색, 도착하면 함께 빛남)
// - 누르는 곳을 k번 누르면 글 조각 text[k] 가 나옴. 다 누르면 대화창 ▼ 가 빛나고, ▼ = 남은 글 조각 → 다음 걸음 (다 누르기 전에는 넘어가지 않음)
// - 맨 위 진행 막대 네모 = 그 걸음으로 바로. 「나가기」 = 닫기
// 화면이나 기능이 바뀌면 이 걸음(그림 · hot 자리 · 글)도 함께 고치고 음성을 다시 만든 뒤 TUT_VER 를 올림
const TUT_VER = 3; // 28: 목소리 ko-KR-InJoonNeural (조금 느리고 낮게 + 울림), 자막과 글자 그대로 같은 음성
const TUT_IMG = {
  // [파일, 원본 가로, 세로] · hot 의 r = 원본 픽셀 [왼, 위, 오른, 아래]
  main: ["main.webp", 1920, 1080], // 76쪽 도전 1 · 다 (28-10 효과음 스위치로 다시 찍음) · 맨 위 바
  mon: ["mon.webp", 1600, 900], // 보조 화면 (지금 화면 탭)
  monst: ["monst.webp", 1600, 900], // 28-12: 「학생 현황」 탭 예시
  monoff: ["monoff.webp", 1600, 900], // 28-12: 「딴짓 · 제외」 탭 예시 (3번 딴짓, 7번 제외)
  join: ["join.webp", 1280, 720], // 학생 입장 화면
  lobby: ["lobby.webp", 1280, 720], // 학생 첫 화면 「수사실에 입장하셨습니다.」
  monitors: ["monitors.webp", 1600, 900],
  tvpad: ["tvpad.webp", 1600, 900],
  pad: ["pad.webp", 1600, 900],
  s1: ["../slides/slide-01.webp", 1600, 900],
  s2: ["../slides/slide-02.webp", 1600, 900],
  s3: ["../slides/slide-03.webp", 1600, 900],
};
const TUT_BAR = { 목차: [1240, 10, 1291, 45], 단서카드: [1305, 10, 1382, 46], QR: [1396, 12, 1442, 43], "학생 링크": [1456, 10, 1535, 45], "보조 링크": [1549, 10, 1628, 45], "새 방": [1642, 10, 1696, 45], 효과음: [1710, 10, 1815, 45], 전체화면: [1829, 10, 1904, 45] }; // 28-10 스위치로 다시 잼
const TUT_SW = [1768, 19, 1802, 37]; // main.webp 속 효과음 스위치 자리 (연습 화면에서 켜고 끄는 모양을 그 위에 겹침)
const TUT_KEYS = `<div class="tut-keys"><span><kbd>→</kbd><kbd>스페이스 바</kbd><kbd>엔터</kbd><kbd>▼</kbd>다음</span><span><kbd>←</kbd>앞 걸음</span><span><kbd>Esc</kbd>나가기</span></div>`;
const tutCard = (h, body) => `<h2>${h}</h2>${body}`;
const TUT_RULES = `<ul class="tut-no"><li><s>남의 번호로 입장</s></li><li><s>새로고침</s></li><li><s>뒤로가기</s></li></ul>`;

// 학생 튜토리얼 (학생에게 하는 말)
const TUT_STUDENT = [
  { part: "학생 준비", img: "pad", text: ["패드를 하나씩 꺼내 보세요."] },
  { part: "학생 준비", img: "main", hot: [{ r: TUT_BAR.QR, do: "qr" }], text: ["TV의 QR을 찍거나, 학급 소통방에 올라온 링크를 눌러 들어와 보세요."] },
  { part: "학생 준비", img: "join", hot: [{ r: [911, 516, 1035, 566], stage: "lobby" }], text: ["자기 번호를 누르고 「입장」을 눌러 보세요.", "이 화면이 뜨면 잘 들어온 거예요. 수업이 시작되면 화면이 저절로 바뀌어요."] }, // 28-14
  { part: "학생 준비", card: tutCard("수사실 규칙", `${TUT_RULES}<p>수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요.</p>`), text: ["남의 번호로 들어가지 마세요. 새로고침과 뒤로가기를 누르면 수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요."] },
  { part: "학생 준비", img: "tvpad", hot: [{ r: [56, 156, 884, 634], see: "TV에 「패드를 보세요」 → 패드를 봄" }, { r: [978, 228, 1542, 565], see: "패드에 기다려 달라는 글 → TV를 봄" }], text: ["TV에 「패드를 보세요」가 뜨면 패드를, 패드에 「선생님의 다음 안내를 기다려 주세요.」가 뜨면 TV를 보세요."] },
  { part: "학생 준비", card: tutCard("수사에 집중", `<p>수사 중에 다른 화면에 들어가거나 패드를 덮으면<br>선생님 화면에 바로 나와요.</p>`), text: ["수사 중에 다른 화면에 들어가거나 패드를 덮으면 선생님 화면에 바로 나와요. 수사에 집중해 주세요."] }, // 28-15: 보조 화면 그림 대신 카드
];
// 28-8: 교사 튜토리얼의 학생 입장 걸음 = 교사에게 하는 말
const TUT_TEACH_STU = [
  { img: "pad", text: ["학생에게 패드를 하나씩 나눠 줍니다."] },
  { img: "main", hot: [{ r: TUT_BAR.QR, see: "QR" }], text: ["학생은 TV의 QR을 찍거나, 학급 소통방에 올린 링크를 눌러 들어옵니다."] },
  { img: "join", hot: [{ r: [911, 516, 1035, 566], stage: "lobby" }], text: ["학생은 자기 번호를 누르고 「입장」을 누릅니다. 「입장」을 눌러 보세요.", "이 화면 「수사실에 입장하셨습니다.」가 뜨면 잘 들어온 것입니다. 수업이 시작되면 이 화면은 저절로 바뀝니다."] },
  { card: tutCard("학생에게 알려 줄 규칙", `${TUT_RULES}<p>실수로 눌렀다면 자기 번호로 다시 들어오면 됩니다.</p>`), text: ["학생에게 남의 번호로 들어가지 말고, 새로고침과 뒤로가기를 누르지 말라고 알려 주세요. 실수로 눌렀다면 자기 번호로 다시 들어오면 됩니다."] },
  { img: "tvpad", hot: [{ r: [56, 156, 884, 634], see: "TV에 「패드를 보세요」 → 학생은 패드를 봄" }, { r: [978, 228, 1542, 565], see: "패드에 기다려 달라는 글 → 학생은 TV를 봄" }], text: ["TV에 「패드를 보세요」가 뜨면 학생은 패드를, 패드에 「선생님의 다음 안내를 기다려 주세요.」가 뜨면 TV를 봅니다."] },
  { img: "mon", hot: [{ r: [594, 82, 793, 126], see: "딴짓 탭" }], text: ["학생이 수업 중에 다른 화면에 들어가면 보조 화면 「딴짓」 탭에 바로 나옵니다."] },
].map((s) => ({ ...s, part: "1단계 준비물 · 학생 입장" }));

const TUT = {
  teacher: {
    title: "사건 브리핑 · 교사용",
    steps: [
      { part: "브리핑", card: tutCard("사건 브리핑", `<ol class="tut-parts"><li>1단계 준비물</li><li>2단계 수업 안내</li><li>3단계 보조 화면</li></ol>${TUT_KEYS}`), go: "브리핑 시작", text: ["사건 브리핑을 시작합니다. 수업 전에 준비할 것과 수업을 이끄는 법을 세 단계로 알려 드립니다.", "오른쪽 화살표 키, 스페이스 바, 엔터 키나 대화창의 ▼로 다음으로 넘어갑니다. 왼쪽 화살표 키는 앞 걸음, Esc 키는 나가기입니다."] }, // 28-5
      { part: "1단계 준비물", img: "main", hot: [{ r: TUT_BAR.단서카드, do: "clue" }], text: ["「단서카드」를 눌러 보세요.", "양면 인쇄로 학생 수에 맞춰 뽑은 단서카드는 겹쳐서 반으로 접어 둡니다. 1쪽과 4쪽이 바깥쪽에 나와야 합니다."] }, // 28-7
      { part: "1단계 준비물", img: "monitors", hot: [{ r: [836, 176, 1524, 575], see: "보조 화면 (교사만 봄)" }], text: ["모니터는 두 대가 기준입니다. 학생이 보는 화면에는 메인 화면을, 교사만 보는 화면에는 보조 화면을 띄웁니다.", "보조 화면은 1쪽 「보조 화면 열기」로 새 창을 띄워 교사 쪽 모니터로 옮깁니다."] },
      { part: "1단계 준비물", img: "main", hot: [{ r: TUT_BAR.QR, do: "qr" }, { r: TUT_BAR["학생 링크"], do: "copyJoin" }], text: ["학생이 들어오는 방법은 두 가지입니다. 먼저 「QR」을 눌러 보세요.", "QR을 TV에 띄워 학생이 찍게 합니다. 이번에는 「학생 링크」를 눌러 보세요.", "학생 링크를 학급 소통방에 올려도 됩니다. QR과 학생 링크는 같은 주소입니다. 둘 중 편한 것 하나만 쓰면 됩니다."] },
      { part: "1단계 준비물", img: "join", text: ["학생마다 1~40번 가운데 번호 하나를 미리 정해 줍니다. 학생은 이 번호로 수사실에 들어옵니다."] },
      ...TUT_TEACH_STU,
      {
        part: "2단계 수업 안내",
        img: "main",
        // 28-9: 1단계에서 눌러 본 단서카드 · QR · 학생 링크는 빼고, 누르면 실제와 같은 일이 연습 화면에서 일어남 + 그 버튼에 붙은 말풍선
        hot: [
          { r: TUT_BAR.목차, do: "toc", tip: "목차: 쪽 그림 목록에서 골라 바로 갑니다." },
          { r: TUT_BAR["보조 링크"], do: "copyMon", tip: "보조 링크: 보조 화면 주소를 복사합니다." },
          { r: TUT_BAR["새 방"], do: "newroom", tip: "새 방: 방 코드를 새로 만듭니다." },
          { r: TUT_BAR.효과음, do: "sfx", tip: "효과음: 효과음만 켜고 끕니다." },
          { r: TUT_BAR.전체화면, do: "fs", tip: "전체화면: 화면을 가득 채웁니다." },
        ],
        text: [
          "맨 위 바의 버튼을 직접 눌러 보겠습니다. 먼저 「목차」를 눌러 보세요.",
          "목차에서는 쪽 그림 목록에서 골라 바로 갑니다. 다음은 「보조 링크」를 눌러 보세요.",
          "보조 링크는 보조 화면 주소를 복사합니다. 교사 쪽 모니터의 브라우저 주소창에 붙여 넣습니다. 다음은 「새 방」을 눌러 보세요.",
          "새 방은 방 코드를 새로 만듭니다. 다른 반 수업을 처음부터 할 때 씁니다. 누르면 학생과 보조 화면은 새 방 코드를 다시 넣어야 하고, 앞 방에서 낸 답은 넘어오지 않습니다. 수업 중에는 누르지 않습니다. 다음은 「효과음」 스위치를 눌러 보세요.",
          "스위치가 회색이면 효과음이 꺼진 것, 초록색이면 켜진 것입니다. 영상 소리는 그대로 납니다. 마지막으로 「전체화면」을 눌러 보세요.",
          "전체화면을 한 번 더 누르면 풀립니다. 수업은 전체화면으로 합니다.",
        ],
      },
      { part: "2단계 수업 안내", img: "s1", hot: [{ r: [1500, 400, 1580, 500], arrow: true, stage: "s2" }, { r: [1500, 400, 1580, 500], arrow: true, stage: "s3" }], text: ["그림 쪽은 PPT처럼 ▶로 넘깁니다. ▶를 두 번 눌러 보세요."] },
      { part: "2단계 수업 안내", img: "main", hot: [{ r: [1854, 492, 1910, 588], see: "▶ 빛남" }], text: ["▶가 빛나면 넘어가도 된다는 뜻입니다. 스페이스 바, 엔터 키, 화살표 키, 클릭으로 넘깁니다."] },
      { part: "2단계 수업 안내", img: "main", hot: [{ r: [1315, 597, 1723, 653], see: "아직 내지 않은 학생 수" }], text: ["학생이 패드를 쓰는 쪽입니다. 오른쪽 수첩 「수사 안내」에 안내말과 입장, 제출, 아직 내지 않은 학생 수가 나옵니다. 아직 내지 않은 학생이 0명이 되면 ▶가 빛납니다."] },
      { part: "2단계 수업 안내", img: "main", hot: [{ r: [164, 252, 1239, 925], see: "학생 패드의 화면" }], text: ["왼쪽은 학생 패드에 떠 있는 화면입니다. 각 학생이 어떤 답을 했는지는 보조 화면의 「학생 현황」 탭에서 자세히 확인할 수 있습니다."] }, // 28-11
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [14, 83, 297, 340], see: "수업 타이머" }], text: ["여기는 교사만 보는 보조 화면입니다. 메인 화면이 4쪽에 오면 수업 타이머가 저절로 시작합니다."] },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [45, 664, 283, 720], see: "하늘색 칸: 지금 수업하고 있는 곳" }, { r: [14, 497, 44, 770], see: "노란 선: 계획대로라면 지금 있어야 할 곳" }], text: ["하늘색 칸은 지금 수업하고 있는 곳, 노란 선은 계획대로라면 지금 있어야 할 곳입니다.", "노란 선은 시간이 흐르는 대로 아래로 내려오고, 하늘색 칸은 수업 진도에 맞춰 아래로 내려옵니다. 노란 선이 하늘색 칸보다 아래에 있으면 수업이 늦은 것입니다."] }, // 28-12
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [330, 151, 1056, 615], see: "현재 화면" }, { r: [1069, 151, 1582, 509], see: "다음 화면" }], text: ["PPT 발표자 보기처럼, 지금 화면과 ▶를 누르면 나올 다음 화면을 함께 봅니다."] }, // 28-12: 두 칸 함께 빛남
      {
        part: "3단계 보조 화면",
        img: "mon",
        hot: [{ r: [462, 82, 585, 126], stage: "monst" }, { r: [594, 82, 793, 126], stage: "monoff" }], // 28-12: 탭을 누르면 그 탭의 예시 그림
        text: [
          "「학생 현황」 탭을 눌러 보세요.",
          "학생 현황 탭에서는 학생마다 지금 단계에서 낸 답과 상태를 봅니다. 아직 내지 않은 학생이 위에 나옵니다. 이번에는 「딴짓 · 제외」 탭을 눌러 보세요.",
          "딴짓: 학생이 수업 화면을 벗어나 다른 앱이나 탭으로 가거나 패드를 덮으면, 그 번호가 붉은 테두리와 「다른 화면」 딱지로 나옵니다.",
          "제외: 중간에 수업을 그만둔 학생이나, 실수로 쓰지 않는 번호를 누른 경우에 씁니다. 그 번호를 누르면 인원과 제출 수에서 빠집니다. 빼지 않으면 그 번호가 수업 내내 「아직 내지 않음」으로 남습니다.",
        ],
      },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [1069, 521, 1582, 889], see: "교사 진행 대본" }, { r: [330, 628, 1056, 889], see: "지금 할 일" }], text: ["쪽마다 할 말은 「교사 진행 대본」에, 교사와 학생이 지금 할 일은 「지금 할 일」에 따로 나옵니다."] }, // 28-12
      { part: "브리핑 끝", card: tutCard("브리핑 끝", `<p>전체 사용 설명서: 1쪽 「? 사용 안내」</p>`), go: "학생 튜토리얼로", goTo: "student", text: ["1쪽의 「? 사용 안내」를 누르면 전체 사용 설명서를 글로 확인할 수 있습니다. 학생에게는 수업 전에 「학생 튜토리얼」을 TV에 띄워 줍니다."] }, // 28-13
    ],
  },
  student: {
    title: "수사관 브리핑",
    steps: [
      { part: "브리핑", card: tutCard("수사관 브리핑", `<p>수사실 입장 규칙</p>${TUT_KEYS}`), go: "브리핑 시작", text: ["수사관 여러분, 수사를 시작하기 전에 수사실 입장 규칙을 알아봅시다."] },
      ...TUT_STUDENT,
      { part: "수사 개시", fx: "start", card: `<span class="ts-tag">수사 개시</span><h2 class="ts-h">이제 곧 수사를 시작합니다.</h2><div class="ts-bar"><i></i></div>`, go: "수사 시작", goTo: "close", text: ["이제 곧 수사를 시작합니다."] }, // 28-16
    ],
  },
};
// 음성 파일 = media/tutorial/v/<교사 t · 학생 u><걸음 번호>-<글 조각 번호>.mp3
for (const [k, p] of [["teacher", "t"], ["student", "u"]]) TUT[k].steps.forEach((s, i) => (s.v = p + i));
// 28-4: 음성 글 = 자막 글. 기호만 소리 나는 대로 (「」 = 읽지 않음, ▶ = 오른쪽 화살표, ▼ = 아래 화살표, 1~40번 = 1번부터 40번)
const tutSpeech = (t) => t.replace(/[「」]/g, "").replace(/▶/g, "오른쪽 화살표").replace(/▼/g, "아래 화살표").replace(/(\d+)~(\d+)번/g, "$1번부터 $2번").replace(/ · /g, ", ");

let tut = null; // { kind, i, h(누른 수), seg(지금 글 조각), audio, lastM }
const tutVoiceOn = () => localStorage.getItem("tut_voice") !== "0";
const tutStep = () => TUT[tut.kind].steps[tut.i];
const tutClicks = (s) => (s.hot || []).map((h, k) => (h.see ? -1 : k)).filter((k) => k >= 0);
const tutDone = () => tut.h >= tutClicks(tutStep()).length;
const tutMis = (p) => (/^(\d)단계 /.exec(p) || [])[1];
const TUT_DOOR = `<svg class="tut-door" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h9v15H5z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M5 17.5l5-2V4.5l-5-2" fill="currentColor" opacity=".35"/><circle cx="11.6" cy="10.4" r="1.1" fill="currentColor"/></svg>`;

function tutOpen(kind) {
  tutClose();
  const box = document.createElement("div");
  box.id = "tut";
  box.className = "tut";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  document.body.append(box);
  tut = { kind, i: 0, h: 0, seg: 0, audio: new Audio(), lastM: null, sfxOff: false };
  box.addEventListener("click", tutClick);
  window.addEventListener("keydown", tutKey, true);
  tutRender();
}
function tutClose() {
  if (!tut) return;
  tut.audio.pause();
  clearInterval(tut.tw);
  clearTimeout(tut.fxT);
  window.removeEventListener("keydown", tutKey, true);
  document.getElementById("tut")?.remove();
  tut = null;
}
// 튜토리얼이 떠 있는 동안 키보드로 실제 쪽이 넘어가지 않게 (스페이스 바 · 엔터 · → = 다음, ← = 앞으로, Esc = 나가기)
function tutKey(e) {
  if (!tut) return;
  e.stopImmediatePropagation();
  if (e.target.closest?.("button") && (e.key === "Enter" || e.key === " ")) return; // 초점 있는 버튼은 그 버튼
  if (["ArrowRight", "PageDown", "Enter", " "].includes(e.key)) tutNext();
  else if (["ArrowLeft", "PageUp"].includes(e.key)) tutGo(tut.i - 1);
  else if (e.key === "Escape") tutClose();
  else return;
  e.preventDefault();
}
// ▼ · 다음 키: 남은 글 조각 → 다음 걸음. 누를 곳을 다 누르기 전에는 넘어가지 않음 (28-6)
function tutNext() {
  const s = tutStep();
  if (s.fx === "start" && document.querySelector("#tut [data-go]")?.disabled) return;
  if (!tutDone()) return tutNudge();
  if (tut.seg < s.text.length - 1) return tutSay(tut.seg + 1);
  if (s.go) return tutGoBtn();
  tutGo(tut.i + 1);
}
function tutNudge() {
  const p = document.querySelector("#tut .tut-point");
  if (!p) return;
  p.classList.remove("nudge");
  void p.offsetWidth;
  p.classList.add("nudge");
}
function tutGoBtn() {
  const s = tutStep();
  if (s.goTo === "student") return tutOpen("student");
  if (s.goTo === "close") return tutClose();
  tutGo(tut.i + 1);
}
function tutGo(j) {
  const steps = TUT[tut.kind].steps;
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
  tutGlitch();
}
function tutGlitch() {
  const st = document.querySelector("#tut .tut-stage");
  if (!st) return;
  st.classList.remove("gl");
  void st.offsetWidth;
  st.classList.add("gl");
}
const tutPct = (r, W, H) => `left:${(r[0] / W) * 100}%;top:${(r[1] / H) * 100}%;width:${((r[2] - r[0]) / W) * 100}%;height:${((r[3] - r[1]) / H) * 100}%`;
function tutRender() {
  const box = document.getElementById("tut");
  const { title, steps } = TUT[tut.kind];
  const s = tutStep();
  const hot = s.hot || [];
  clearTimeout(tut.fxT);
  let stage;
  if (s.card) stage = `<div class="tut-card${s.fx ? " fx-" + s.fx : ""}">${s.card}${s.go ? `<button class="tut-go${s.fx ? "" : " tut-on"}" data-go${s.fx === "start" ? " disabled" : ""}>${s.go}</button>` : ""}</div>`;
  else {
    const [f, W, H] = TUT_IMG[s.img];
    const sw = hot.some((h) => h.do === "sfx") ? `<i class="sfx-sw tut-sw" style="${tutPct(TUT_SW, W, H)}"></i>` : "";
    stage = `<img class="tut-img" src="./media/tutorial/${f}" alt="">${sw}${hot
      .map((h, k) =>
        h.see
          ? `<div class="tut-see" style="${tutPct(h.r, W, H)}"><span class="tut-lab${(h.r[3] - h.r[1]) / H > 0.15 ? " in" : h.r[3] / H > 0.8 ? " up" : ""}${h.r[0] / W > 0.6 ? " rt" : ""}">${escapeHtml(h.see)}</span></div>`
          : `<button class="tut-hot${h.arrow ? " arrow" : ""}" data-h="${k}" style="${tutPct(h.r, W, H)}" aria-label="여기를 누르세요">${h.arrow ? "▶" : ""}</button>`
      )
      .join("")}<div class="tut-point" hidden><i></i><u></u><b>눌러 보세요</b></div><div class="tut-pop" hidden></div><div class="tut-big" hidden></div><div class="tut-toast" hidden></div>`;
  }
  const m = tutMis(s.part);
  box.innerHTML = `<div class="tut-box" aria-label="${title}">
  <div class="tut-head"><span class="tut-ms">${m ? `MISSION ${m} / 3` : "BRIEFING"}</span><span class="tut-part">${m ? s.part.replace(/^\d단계 /, "") : s.part}</span><span class="tut-no-step">STEP ${String(tut.i + 1).padStart(2, "0")} / ${steps.length}</span></div>
  <div class="tut-pg">${steps.map((x, k) => `<button type="button" class="tut-sq ${k < tut.i ? "d" : k === tut.i ? "c" : ""}${k + 1 < steps.length && tutMis(steps[k + 1].part) !== tutMis(x.part) ? " g" : ""}" data-j="${k}" title="${k + 1}. ${escapeHtml(x.part)}" aria-label="${k + 1}번째 걸음으로"></button>`).join("")}</div>
  <div class="tut-stage">${stage}</div>
  <div class="tut-dlg"><span class="tut-who">브리핑</span><div class="tut-btns"><button class="deck-btn alt" data-b="voice">${tutVoiceOn() ? "음성 끄기" : "음성 켜기"}</button><button class="deck-btn alt tut-exit" data-b="close">${TUT_DOOR}나가기</button></div><p class="tut-text"></p><button class="tut-nx" data-b="next" aria-label="다음">▼</button></div>
</div>`;
  // 28-3: 단계가 바뀌면 가운데에 「MISSION n」 이 크게 떴다가 올라감 · 걸음이 바뀌면 화면이 짧게 지직거림
  if (m && m !== tut.lastM) box.querySelector(".tut-box").insertAdjacentHTML("beforeend", `<div class="tut-ban"><b>MISSION ${m}</b><span>${escapeHtml(s.part.replace(/^\d단계 /, ""))}</span></div>`);
  tut.lastM = m;
  tutGlitch();
  if (s.fx === "start") {
    // 28-16: 어두워졌다가 글이 지직거리며 나타나고, 막대가 다 차면 「수사 시작」이 빛남
    if (typeof sfx !== "undefined") sfx.play("boot");
    tut.fxT = setTimeout(() => {
      const b = box.querySelector("[data-go]");
      if (b) (b.disabled = false), b.classList.add("tut-on");
      box.querySelector(".tut-nx")?.classList.add("tut-on");
    }, 3600);
  }
  tutMark();
  tutSay(0);
}
// 글 조각 n 을 대화창에: 음성을 틀고 그 길이에 맞춰 한 글자씩 (음성을 끄면 일정한 속도). 대화창을 누르면 바로 다 나옴
function tutSay(n) {
  const s = tutStep();
  const text = s.text[n];
  if (text == null) return;
  tut.seg = n;
  const p = document.querySelector("#tut .tut-text");
  clearInterval(tut.tw);
  let c = 0;
  const fin = () => {
    clearInterval(tut.tw);
    p.textContent = text;
    tut.full = null;
  };
  tut.full = fin;
  p.textContent = "";
  const start = (ms) => {
    clearInterval(tut.tw);
    tut.tw = setInterval(() => (++c >= text.length ? fin() : (p.textContent = text.slice(0, c))), ms);
  };
  const a = tut.audio;
  a.pause();
  if (!tutVoiceOn()) return start(40);
  let go = false;
  const t0 = setTimeout(() => !go && ((go = true), start(45)), 800);
  a.onloadedmetadata = () => {
    if (go) return;
    go = true;
    clearTimeout(t0);
    start(Math.max(20, Math.min(110, (a.duration * 900) / text.length)));
  };
  a.src = `./media/tutorial/v/${s.v}-${n}.mp3?v=${TUT_VER}`;
  a.play().catch(() => {}); // 소리가 막혀도 튜토리얼은 그대로
  tutMark();
}
// 빛나는 곳: 누를 곳 = 아직 안 누른 첫 곳 (화살표 + 「눌러 보세요」). 다 누르면 ▼ 가 빛남. 누른 곳에는 표시를 남기지 않음 (28-9)
function tutMark() {
  const s = tutStep();
  const clicks = tutClicks(s);
  const cur = clicks[tut.h];
  document.querySelectorAll("#tut .tut-hot").forEach((b) => {
    const k = Number(b.dataset.h);
    b.classList.toggle("tut-on", k === cur);
    b.hidden = (Boolean(s.hot[k].arrow) && k !== cur) || (clicks.indexOf(k) < tut.h && Boolean(s.hot[k].stage)); // 넘기는 ▶ 는 하나만 · 화면이 바뀐 뒤에는 옛 자리 테두리를 지움
  });
  const pt = document.querySelector("#tut .tut-point");
  if (pt) {
    pt.hidden = cur === undefined;
    if (cur !== undefined) {
      const [, W, H] = TUT_IMG[s.img];
      const r = s.hot[cur].r;
      const up = r[1] / H < 0.45; // 위쪽이면 아래에서 위를 가리킴
      pt.className = "tut-point" + (up ? " up" : " down") + (r[3] / H < 0.06 ? " long" : ""); // 맨 위 바 = 줄을 길게 (앞 버튼 말풍선 아래로 「눌러 보세요」)
      const x = ((r[0] + r[2]) / 2 / W) * 100;
      pt.style.left = `${x}%`;
      pt.classList.toggle("edge", x > 90); // 오른쪽 끝 = 「눌러 보세요」를 화살표 왼쪽으로
      pt.style.top = up ? `${(r[3] / H) * 100 + 1}%` : "";
      pt.style.bottom = up ? "" : `${100 - (r[1] / H) * 100 + 1}%`;
    }
  }
  const more = s.text.length - 1 > tut.seg;
  const nx = document.querySelector("#tut .tut-nx");
  if (nx && s.fx !== "start") nx.classList.toggle("tut-on", tutDone() && (more || !s.go));
}
// 누른 버튼 바로 아래에 꼬리 달린 말풍선 (그 버튼의 설명) · 말풍선이 떠 있는 동안 그 버튼도 빛남
function tutTip(text, r) {
  const pop = document.querySelector("#tut .tut-pop");
  const [, W, H] = TUT_IMG[tutStep().img];
  pop.textContent = text;
  pop.hidden = false;
  // 말풍선은 그 버튼의 오른쪽 끝에 맞춰 왼쪽으로 펼침 (오른쪽의 다음 버튼 · 「눌러 보세요」와 겹치지 않게)
  pop.className = "tut-pop tail rt";
  pop.style.left = "";
  pop.style.right = `${Math.max(1, 100 - (r[2] / W) * 100)}%`;
  pop.style.top = `${(r[3] / H) * 100 + 3}%`;
  pop.style.setProperty("--tw", `${Math.max(0.4, ((r[2] - r[0]) / 2 / W) * 63 - 0.7)}cqw`); // 꼬리 = 버튼 가운데 (화면 칸 폭 63cqw)
}
function tutBig(html) {
  const big = document.querySelector("#tut .tut-big");
  big.innerHTML = html;
  big.hidden = false;
}
function tutToast(text) {
  const el = document.querySelector("#tut .tut-toast");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(tut.toastT);
  tut.toastT = setTimeout(() => el && (el.hidden = true), 2600);
}
// 28-9: 누르면 실제와 같은 일 (연습이라 쪽 · 방 · 복사는 그대로)
function tutDo(h) {
  document.querySelector("#tut .tut-toast")?.setAttribute("hidden", "");
  if (h.do === "clue") tutBig(`<img src="./media/tutorial/clue.webp" alt="단서카드 출력본 첫 장"><small>단서카드 출력본 첫 장 (연습이라 내려받지 않습니다)</small>`);
  else if (h.do === "qr") tutBig(`<div class="tut-qr">${typeof joinQrSvg === "function" ? joinQrSvg("0000", 8) : ""}</div><small>보기용 QR입니다. 실제 QR은 맨 위 바 「QR」로 띄웁니다.</small>`);
  else if (h.do === "toc") tutBig(`<img src="./media/tutorial/toc.webp" alt="목차 창"><small>목차 창 (연습이라 쪽은 움직이지 않습니다)</small>`);
  else if (h.do === "copyJoin") tutToast("학생 입장 주소를 복사했습니다.");
  else if (h.do === "copyMon") tutToast("보조 화면 주소를 복사했습니다. 두 번째 모니터의 브라우저 주소창에 붙여 넣으세요.");
  else if (h.do === "newroom") tutBig(`<div class="ui-dialog tut-dlgx"><p class="ui-msg">새 방을 만들까요?\n지금 방(코드 0000)의 학생 기록과 연결이 끊어지고, 학생 화면과 보조 화면에서 새 방 코드를 입력해야 합니다.</p><div class="ui-row"><button type="button" class="btn alt" data-x>취소</button><button type="button" class="btn" data-x>확인</button></div></div><small>연습이라 방은 바뀌지 않습니다.</small>`);
  else if (h.do === "sfx") tutSfx();
  else if (h.do === "fs") {
    const d = document.documentElement;
    (document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen()).catch(() => tutToast("이 브라우저에서는 전체화면을 쓸 수 없습니다.")); // 실제 전체화면 (fsToggle 의 알림 창은 튜토리얼 위를 가려서 안 씀)
  }
  if (h.do !== "toc" && h.do !== "newroom" && h.do !== "clue" && h.do !== "qr") document.querySelector("#tut .tut-big")?.setAttribute("hidden", "");
}
function tutSfx() {
  tut.sfxOff = !tut.sfxOff;
  document.querySelector("#tut .tut-sw")?.classList.toggle("off", tut.sfxOff);
}
function tutClick(e) {
  const b = e.target.closest("button");
  if (!b) {
    if (e.target.closest(".tut-dlg")) tut.full?.(); // 대화창 = 글을 바로 다 보여 줌
    else if (e.target.closest(".tut-big")) document.querySelector("#tut .tut-big").hidden = true;
    return;
  }
  const s = tutStep();
  if ("j" in b.dataset) return tutGo(Number(b.dataset.j)); // 28-5: 진행 막대 네모
  if ("x" in b.dataset) return (document.querySelector("#tut .tut-big").hidden = true);
  if (b.dataset.b === "next") return tutNext();
  if (b.dataset.b === "close") return tutClose();
  if (b.dataset.b === "voice") {
    localStorage.setItem("tut_voice", tutVoiceOn() ? "0" : "1");
    b.textContent = tutVoiceOn() ? "음성 끄기" : "음성 켜기";
    if (tutVoiceOn()) tut.audio.play().catch(() => {});
    else tut.audio.pause();
    return;
  }
  if ("go" in b.dataset) return tutGoBtn();
  if (!("h" in b.dataset)) return;
  const k = Number(b.dataset.h);
  const h = s.hot[k];
  const clicks = tutClicks(s);
  if (clicks.indexOf(k) < tut.h) {
    if (h.do === "sfx") tutSfx(); // 눌러 본 뒤에도 스위치는 켜고 끌 수 있음
    return;
  }
  if (k !== clicks[tut.h]) return;
  tut.h++;
  document.querySelectorAll("#tut .tut-sel").forEach((x) => x.classList.remove("tut-sel"));
  if (!h.stage) b.classList.add("tut-sel");
  if (h.stage) tutStage(h.stage);
  tutDo(h);
  if (h.tip) tutTip(h.tip, h.r);
  else document.querySelector("#tut .tut-pop").hidden = true;
  if (s.text[tut.h] != null) tutSay(tut.h);
  tutMark();
}
