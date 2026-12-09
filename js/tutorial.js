// 요청사항26 26-3 (2026-11-22): 1쪽 「교사 튜토리얼」 · 「학생 튜토리얼」
// 1쪽 위에 뜨는 모의 화면. 실제 쪽 · 방 · 학생 화면은 건드리지 않음 (그림 = media/tutorial/, 음성 = media/tutorial/v/)
// 요청사항28 (2026-12-02) 다시 짬 · 요청사항29 (2026-12-03) 고침:
// - 걸음 = 화면 하나 + 글 조각(text 배열) + 빛나는 곳(hot). 글 조각마다 자막 = 음성 (음성 글 = tutSpeech(자막), 기호만 소리 나는 대로)
// - hot 두 가지: 누르는 곳(do · stage · tip · next, 노란 테두리 + 가리키는 화살표 + 「눌러 보세요」) / 보기만 하는 곳(see = 이름표, 하늘색)
//   누르는 곳: r = 그림 위 자리, sel = 연습 창(tut-big) 안의 버튼. due = 그 곳을 누를 차례가 되는 글 조각 (기본 = 누르는 차례 번호)
//   누르면 글 조각 due+1 로. 누를 차례인 곳을 누르기 전에는 ▶ · 키로 넘어가지 않음
//   보기만 하는 곳: seg = 그 글 조각에서만, after = 누른 수가 그만큼 된 뒤에만 (없으면 늘)
// - on = { 글 조각: 연습 창 효과 } (단서카드 접기 · 나눠 주기, "img:키" = 그 조각에서 그림을 바꿈) · hot.img = 그 hot 의 r 이 다른 그림 기준일 때 · hot.txt = 누를 곳 안에 빛나는 글(넣을 숫자)
// - go = 「…시작」 버튼 하나 또는 [[이름, 갈 곳], …] (갈 곳: more = 더 알아보기 카드, student, close)
// - more = 「더 알아보기」 항목 걸음 (그 항목의 마지막 걸음 뒤 · 첫 걸음의 ← = 더 알아보기 카드로)
// - 맨 위 진행 막대 네모 = 그 걸음으로 바로. 「나가기」 = 닫기
// 화면이나 기능이 바뀌면 이 걸음(그림 · hot 자리 · 글)도 함께 고치고 음성을 다시 만든 뒤 TUT_VER 를 올림
const TUT_VER = 7; // 요청사항34 (2026-12-09): 단서카드 묶음 · 학생 입장 장면 뺌 · 키 설명 한 번 · 도전 2 그림 // 요청사항33 (2026-12-08): ◀ ▶ · 교사 튜토리얼 음성 없앰(33-25) · 걸음 정리 // 30: 핵심 편 + 더 알아보기로 다시 짜고 음성 다시 만듦 (목소리는 28 과 같음)
const TUT_IMG = {
  // [파일, 원본 가로, 세로] · hot 의 r = 원본 픽셀 [왼, 위, 오른, 아래]
  main: ["main.webp", 1920, 1080], // 76쪽 도전 1 · 다 (29: 맨 위 바 「학생 링크 · QR」 · 방 코드 옆 새로고침 그림으로 다시 찍음)
  main2: ["main2.webp", 1920, 1080], // 29-19: 2쪽 (수업 전 화면) · 맨 위 바
  ch2: ["ch2.webp", 1920, 1080], // 34-8: 도전 2 첫 쪽 메인 화면
  main0: ["main0.webp", 1920, 1080], // 29-29: 76쪽 · 입장 24명 · 제출 24명 · 아직 0명 · ▶ 빛남
  p1: ["p1.webp", 1920, 1080], // 29-21: 1쪽
  mon: ["mon.webp", 1600, 900], // 보조 화면 (지금 화면 탭 · 「예시 화면」)
  monst: ["monst.webp", 1600, 900], // 「학생 현황」 탭 · 학생별
  monst2: ["monst2.webp", 1600, 900], // 29-32: 「학생 현황」 탭 · 답변별
  monoff: ["monoff.webp", 1600, 900], // 「딴짓 · 제외」 탭 (15번 딴짓, 9번 제외)
  monoff2: ["monoff2.webp", 1600, 900], // 29-35: 20번도 제외한 모습
  join: ["join.webp", 1280, 720], // 학생 입장 화면 (조금 내려 「입장」이 보이게)
  joinpick: ["joinpick.webp", 1280, 720], // 29-20: 5번을 누른 모습
  lobby: ["lobby.webp", 1280, 720], // 학생 첫 화면 「수사실에 입장하셨습니다.」
  monitors: ["monitors.webp", 1600, 900],
  tvpad: ["tvpad.webp", 1600, 900],
  conf: ["conf.webp", 1920, 1080], // 33-23 라: 패드 쓰는 쪽 · 아직 낸 학생이 남았을 때 ▶ → 확인 창
  pad: ["pad.webp", 1600, 900],
  nr0: ["nr0.webp", 1600, 900], // 30-7: 새 방 연습 (학생 패드 · 보조 화면 실제 화면, 둘 다 새 방 코드 칸)
  nr1: ["nr1.webp", 1600, 900], // 학생 패드에 새 방 코드를 넣은 모습
  nr2: ["nr2.webp", 1600, 900], // 보조 화면도 새 방으로 들어간 모습
  s1: ["../slides/slide-01.webp", 1600, 900],
  s2: ["../slides/slide-02.webp", 1600, 900],
  s3: ["../slides/slide-03.webp", 1600, 900],
};
// 29: 맨 위 바를 다시 잼 (「학생 링크 · QR」 하나, 「새 방」 = 방 코드 옆 새로고침 그림)
const TUT_BAR = { 새방: [133, 12, 165, 44], 목차: [1337, 10, 1387, 45], 단서카드: [1401, 10, 1479, 46], "학생 링크 · QR": [1493, 10, 1603, 45], "보조 링크": [1617, 10, 1696, 45], 효과음: [1710, 10, 1815, 45], 전체화면: [1829, 10, 1904, 45] };
const TUT_SW = [1768, 19, 1802, 37]; // main.webp 속 효과음 스위치 자리 (연습 화면에서 켜고 끄는 모양을 그 위에 겹침)
// 요청사항33 33-17 · 33-18 (2026-12-08): ▼ 대신 ◀ ▶ (대화창 오른쪽 끝에 둘) · 맨 위 막대 칸을 누르면 그 걸음으로
const TUT_KEYS = `<div class="tut-keys"><span><kbd>→</kbd><kbd>스페이스 바</kbd><kbd>엔터</kbd><kbd>▶</kbd>다음</span><span><kbd>←</kbd><kbd>◀</kbd>앞 장면</span><span><kbd>Esc</kbd>나가기</span></div><p class="tut-jump">맨 위 막대의 칸을 누르면 그 장면으로 바로 갑니다.</p>`;
const tutCard = (h, body) => `<h2>${h}</h2>${body}`;
const TUT_RULES = `<ul class="tut-no"><li><s>남의 번호로 입장</s></li><li><s>새로고침</s></li><li><s>뒤로가기</s></li></ul>`;
const TUT_JOIN_NO = [644, 320, 769, 371]; // join.webp 의 5번
const TUT_JOIN_GO = [112, 630, 180, 683]; // join.webp 의 「입장」
// 보조 화면 그림의 자리 (monoff · monoff2 = 번호 판을 내려 15번 딴짓 · 9번 제외 · 20번이 보이게 찍음. 20번을 제외하면 그 칸이 커져 판이 조금 올라감)
const TUT_MON = { prog: [462, 82, 585, 126], away: [594, 82, 793, 126], ans: [420, 208, 493, 238], n15: [555, 454, 647, 532], n9: [555, 366, 647, 444], n20: [453, 542, 545, 603], n20b: [453, 525, 545, 603], pend: [1084, 470, 1567, 502] };
// 29-36: 학생 튜토리얼 마지막 요약 한 장 (띄워 두고 학생이 들어오기를 기다림)
const TUT_SUM = `<div class="tut-sum"><div class="ts-list"><h2>수사실 입장 요약</h2><ol>
<li>QR을 찍거나 링크로 들어오기</li>
<li>자기 번호를 누르고 「입장」</li>
<li>하지 않을 것: 남의 번호, 새로고침, 뒤로가기</li>
<li>TV에 「패드를 보세요」면 패드, 패드에 기다리라는 글이면 TV</li>
<li>수사에 집중</li></ol></div><div class="ts-join" data-sumjoin></div></div>`;

// 학생 튜토리얼 (학생에게 하는 말)
const TUT_STUDENT = [
  { part: "학생 준비", img: "pad", text: ["패드를 하나씩 꺼내 보세요."] },
  { part: "학생 준비", img: "main2", hot: [{ r: TUT_BAR["학생 링크 · QR"], do: "qrReal" }], text: ["TV의 QR을 찍거나, 학급 소통방에 올라온 링크를 눌러 들어와 보세요."] }, // 29-19 · 29-38: 지금 방의 실제 QR
  { part: "학생 준비", img: "join", hot: [{ r: TUT_JOIN_NO, stage: "joinpick" }, { r: TUT_JOIN_GO, stage: "lobby" }], text: ["자기 번호를 눌러 보세요.", "이번에는 「입장」을 눌러 보세요.", "이 화면이 뜨면 잘 들어온 거예요. 수업이 시작되면 TV의 진행에 맞춰 패드 화면도 자동으로 바뀌어요."] }, // 29-20 · 30-6
  { part: "학생 준비", card: tutCard("수사실 규칙", `${TUT_RULES}<p>수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요.</p>`), text: ["남의 번호로 들어가지 마세요. 새로고침과 뒤로가기를 누르면 수사 결과를 잃을 수 있어요. 실수로 눌렀다면 자기 번호로 다시 들어오세요."] },
  { part: "학생 준비", img: "tvpad", hot: [{ r: [56, 156, 884, 634], see: "TV에 「패드를 보세요」", seg: 0 }, { r: [978, 228, 1542, 565], see: "패드에 기다려 달라는 글", seg: 1 }], text: ["TV에 「패드를 보세요」가 뜨면 패드를 보고 활동해요.", "패드에 「선생님의 다음 안내를 기다려 주세요.」가 뜨면 TV를 보세요."] }, // 29-22
  { part: "학생 준비", card: tutCard("수사에 집중", `<p>수사 중에 다른 화면에 들어가거나 패드를 덮으면<br>선생님 화면에 바로 나와요.</p>`), text: ["수사 중에 다른 화면에 들어가거나 패드를 덮으면 선생님 화면에 바로 나와요. 수사에 집중해 주세요."] }, // 28-15
  { part: "학생 준비", card: TUT_SUM, mute: true, text: [""] }, // 29-36: 음성 없음 · ▼ = 수사 개시
];
// 요청사항30 30-12 (2026-12-06): 교사 튜토리얼 = 핵심 편(차례대로 다 봄) + 「더 알아보기」(끝에서 골라 봄)
// 핵심 편: 모르면 수업을 시작하거나 진행할 수 없는 것 · 「더 알아보기」: 필요할 때 찾아봐도 되는 것. 진행 막대 · STEP 은 핵심 편만 셈
// 30-11: 한 가지는 한 번만, 한 조각은 한두 문장, 이음말(「다음은」 등)과 화면에 보이는 것을 되풀이하는 말은 뺌
const TUT_NR_PAD = [121, 400, 691, 429]; // nr0 · nr1 의 학생 패드 방 코드 칸
const TUT_NR_MON = [1128, 410, 1252, 444]; // nr0 · nr1 의 보조 화면 방 코드 칸
const TUT_LEFT = [1315, 597, 1723, 653]; // main · main0 수첩의 「아직」 줄
const TUT_NEXT = [1854, 492, 1910, 588]; // main · main0 의 ▶
const TUT_CONF = [680, 431, 1240, 650]; // 33-23 라: conf.webp 의 확인 창 (79쪽 도전 1 · 다에서 ▶, 「아직 6명이 다를 내지 않았습니다」)
const TUT_TABS = [245, 14, 307, 41]; // 33-23 나: main.webp 맨 위 바 「도전 2」
// 더 알아보기 (항목 이름 = 고르는 카드의 버튼)
const TUT_MORE = [
  // 33-20 · 33-21: 「목차」는 핵심 편 2단계로, 「보조 링크」는 1단계 준비물로 옮김
  [
    "새 방",
    [
      // 30-7 · 30-8: 언제 쓰는지를 맨 먼저, 「초기화」라고 말함 · 확인 창의 「확인」 = 학생 패드와 보조 화면 연습 화면으로
      { img: "main", hot: [{ r: TUT_BAR.새방, do: "newroom" }, { sel: ".tut-nrok", next: true }], text: ["새 방은 새로운 수업을 시작할 때 만듭니다. 방 코드 옆 새로고침 그림을 눌러 보세요.", "새 방 만들기는 초기화입니다. 접속한 학생 번호와 제출한 답이 모두 초기화됩니다. 수업 중에는 누르지 않습니다. 「확인」을 눌러 보세요."] },
      // 실제 화면을 찍은 그림 (nr0 = 둘 다 새 방 코드 칸 · nr1 = 패드에 넣음 · nr2 = 보조 화면도 넣음). 넣을 숫자는 칸 안에 빛나게
      { img: "nr0", hot: [{ r: TUT_NR_PAD, stage: "nr1", txt: "4821" }, { r: TUT_NR_MON, stage: "nr2", txt: "4821" }], text: ["학생 패드와 보조 화면에 새 방 코드 칸이 뜹니다. 학생 패드의 칸에 새 방 코드를 넣어 보세요.", "보조 화면의 칸에도 넣어 보세요.", "칸이 닫혀 있으면 「방 코드」 글이나 숫자를 누르면 열립니다."] },
    ],
  ],
  ["효과음", [{ img: "main", hot: [{ r: TUT_BAR.효과음, do: "sfx" }], text: ["스위치가 초록색이면 효과음이 켜진 것, 회색이면 꺼진 것입니다. 영상 소리는 그대로 납니다. 눌러 보세요."] }]],
  // 33-23 마: 「학생에게 알려 줄 규칙」은 학생 튜토리얼과 같아 뺌
  ["도전 탭", [{ img: "main", hot: [{ r: TUT_TABS, stage: "ch2" }], text: ["활동 3에서는 맨 위 바의 도전 탭을 눌러 그 도전의 첫 쪽으로 바로 갑니다. 「도전 2」를 눌러 보세요.", "도전 2의 첫 쪽으로 왔습니다."] }]], // 33-23 나 · 34-8: 누르면 그림이 도전 2 첫 쪽(ch2)으로
  ["수업 타이머", [{ img: "mon", hot: [{ r: [14, 83, 297, 340], see: "수업 타이머", lab: "in" }], text: ["메인 화면이 4쪽에 오면 보조 화면의 수업 타이머가 저절로 시작합니다."] }]],
];

const TUT = {
  teacher: {
    title: "사건 브리핑 · 교사용",
    steps: [
      { part: "브리핑", card: tutCard("사건 브리핑", `<ol class="tut-parts"><li>1단계 준비물</li><li>2단계 수업 안내</li><li>3단계 보조 화면</li></ol>${TUT_KEYS}`), go: "브리핑 시작", text: ["사건 브리핑을 시작합니다. 수업 준비와 진행 방법을 세 단계로 안내합니다.", "▶나 오른쪽 화살표 키로 넘기고, ◀나 왼쪽 화살표 키로 돌아갑니다. Esc 키는 나가기입니다.", "맨 위 막대의 칸을 누르면 그 장면으로 바로 갑니다."] }, // 33-17 · 33-18 · 2026-12-09: 화면 글 「걸음」은 번역체라 「장면」으로
      {
        part: "1단계 준비물",
        img: "main2",
        hot: [{ r: TUT_BAR.단서카드, do: "clue" }, { sel: ".tut-print", do: "print" }], // 29-15
        on: { 3: "fold3", 4: "stack" }, // 30-5 접기 · 30-4 나눠 주기
        text: ["「단서카드」를 눌러 보세요.", "「프린트」를 눌러 보세요.", "「양면 인쇄」로 학생 수만큼 뽑습니다.", "2쪽과 3쪽이 안으로 가게 반으로 접습니다. 겉에는 4쪽이, 뒤집으면 1쪽이 보입니다.", "여러 장을 한꺼번에 겹쳐 접어 두고, 바깥쪽 카드부터 한 장씩 빼서 나눠 줍니다."],
      },
      { part: "1단계 준비물", img: "monitors", hot: [{ r: [836, 176, 1524, 575], see: "보조 화면 (교사만 봄)" }], text: ["학생이 보는 TV에는 메인 화면을, 교사 모니터에는 보조 화면을 띄웁니다."] },
      { part: "1단계 준비물", img: "main2", hot: [{ r: TUT_BAR["보조 링크"], do: "monwin", tip: "보조 링크: 보조 화면을 새 창으로 엽니다." }], text: ["「보조 링크」를 누르면 보조 화면이 새 창으로 열립니다. 그 창을 교사 모니터로 옮깁니다. 눌러 보세요."] }, // 33-21: 더 알아보기에서 옮김
      // 34-5: 패드 나눠 주기 · 학생 링크 · QR = 「1단계 준비물」 끝 (「1단계 학생 입장」 이름 없앰)
      { part: "1단계 준비물", img: "pad", on: { 1: "img:p1" }, hot: [{ img: "p1", r: [976, 495, 1665, 702], see: "", seg: 1 }], text: ["학생에게 패드를 나눠 줍니다.", "학생과 함께 준비하려면 1쪽의 「학생 튜토리얼」을 TV에 띄웁니다."] },
      {
        part: "1단계 준비물",
        img: "main2", // 29-17 · 29-19
        hot: [{ r: TUT_BAR["학생 링크 · QR"], do: "qr" }, { sel: ".tut-qrlink", do: "qrlink" }, { sel: ".tut-qrcopy", do: "qrcopy" }],
        text: ["「학생 링크 · QR」을 눌러 보세요.", "학생은 이 QR을 찍어 들어옵니다. QR 아래 주소를 누르면 바로 접속됩니다. 주소를 눌러 보세요.", "「복사」로 주소를 복사해 학급 소통방에 올려도 됩니다. 「복사」를 눌러 보세요."],
      },
      // 요청사항34 34-5: 학생 입장 화면 장면(번호 → 「입장」)은 학생 튜토리얼에만
      // 33-19: 「패드를 보세요 · 기다려 주세요」 걸음은 학생 튜토리얼에만
      { part: "2단계 수업 안내", img: "s1", hot: [{ r: [1500, 400, 1580, 500], arrow: true, stage: "s2" }, { r: [1500, 400, 1580, 500], arrow: true, stage: "s3" }], text: ["수업 쪽도 튜토리얼과 같은 키로 넘깁니다. 그림 쪽과 웹앱 쪽 모두 같습니다. ▶를 눌러 보세요.", "영상 쪽도 영상이 멈춘 뒤 이렇게 넘깁니다. 한 번 더 눌러 보세요."] }, // 30-10 · 33-22 · 33-23 가 · 34-6: 키 이름은 첫 카드에만
      { part: "2단계 수업 안내", img: "main", hot: [{ r: TUT_BAR.목차, do: "toc", tip: "목차: 쪽 그림 목록에서 골라 바로 갑니다." }], text: ["목차에서는 쪽 그림 목록에서 골라 바로 갑니다. 「목차」를 눌러 보세요."] }, // 33-20: 더 알아보기에서 옮김
      // 30-10: 패드를 쓰는 쪽 = 두 조각 (둘째 조각에서 그림이 「아직 0명」 · ▶ 빛남으로 바뀜)
      { part: "2단계 수업 안내", img: "main", on: { 1: "img:conf", 2: "img:main0" }, hot: [{ r: TUT_LEFT, see: "아직 내지 않은 학생 수", seg: 0 }, { img: "conf", r: TUT_CONF, see: "확인 창", seg: 1 }, { r: TUT_LEFT, see: "아직 0명", seg: 2 }, { r: TUT_NEXT, next: true, due: 2 }], text: ["학생이 패드를 쓰는 쪽입니다. 「수사 안내」에 아직 내지 않은 학생 수가 나옵니다.", "아직 내지 않은 학생이 있을 때 ▶를 누르면 확인 창이 뜹니다. 창의 오른쪽 버튼(여기서는 「열기」)을 누르면 그대로 넘어갑니다.", "모두 내면 ▶가 빛납니다. ▶를 눌러 보세요."] }, // 33-23 라: 확인 창
      { part: "2단계 수업 안내", img: "main", hot: [{ r: TUT_BAR.전체화면, do: "fs" }, { r: TUT_BAR.전체화면, do: "fs" }], text: ["수업은 전체화면으로 합니다. 「전체화면」을 눌러 보세요.", "한 번 더 누르면 풀립니다. 한 번 더 눌러 보세요."] }, // 30-9
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [45, 664, 283, 720], see: "하늘색 칸: 지금 수업하고 있는 곳" }, { r: [14, 497, 44, 770], see: "노란 선: 계획대로라면 지금 있어야 할 곳" }], text: ["교사만 보는 보조 화면입니다. 하늘색 칸은 지금 수업하고 있는 곳, 노란 선은 계획대로라면 지금 있어야 할 곳입니다.", "노란 선이 하늘색 칸보다 아래에 있으면 수업이 늦은 것입니다."] },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: [330, 151, 1056, 615], see: "현재 화면", seg: 0 }, { r: [1069, 151, 1582, 509], see: "다음 화면", seg: 0 }, { r: [1069, 521, 1582, 889], see: "교사 진행 대본", seg: 1 }, { r: [330, 628, 1056, 889], see: "지금 할 일", seg: 1 }], text: ["PPT 발표자 보기처럼 지금 화면과 다음 화면을 함께 봅니다.", "할 말은 「교사 진행 대본」에, 지금 할 일은 「지금 할 일」에 나옵니다."] },
      { part: "3단계 보조 화면", img: "mon", hot: [{ r: TUT_MON.prog, stage: "monst" }, { r: TUT_MON.ans, stage: "monst2" }], text: ["「학생 현황」 탭을 눌러 보세요.", "학생마다 낸 답과 상태가 나옵니다. 「답변별」을 눌러 보세요.", "같은 답을 낸 학생끼리 묶여 나옵니다. 아직 내지 않은 학생은 그 아래에 번호순으로 나옵니다."] }, // 29-32
      {
        part: "3단계 보조 화면",
        img: "mon",
        // 29-33 · 29-34 · 29-35: 딴짓 · 제외 설명, 20번을 눌러 제외해 보고 다시 눌러 되돌림 (30-11: 딴짓은 여기서만 설명)
        hot: [
          { r: TUT_MON.away, stage: "monoff" },
          { r: TUT_MON.n15, see: "", seg: 1 },
          { r: TUT_MON.n9, see: "", seg: 2 },
          { r: TUT_MON.n20, stage: "monoff2", due: 2, pt: "below" },
          { r: TUT_MON.away, see: "", seg: 3 },
          { r: TUT_MON.pend, see: "", seg: 3 },
          { r: TUT_MON.n20b, stage: "monoff", due: 3, pt: "below" },
        ],
        text: ["「딴짓 · 제외」 탭을 눌러 보세요.", "딴짓: 학생이 수업 화면을 벗어나서 다른 사이트로 가거나 패드를 덮으면, 그 번호가 붉은 테두리와 「다른 화면」 딱지로 나옵니다.", "제외: 쓰지 않는 번호나 수업을 그만둔 학생은, 그 번호를 눌러 총 인원과 답변 제출 수에서 제외시킬 수 있습니다. 20번을 눌러 보세요.", "한 번 더 누르면 제외가 취소됩니다. 20번을 다시 눌러 보세요."],
      },
      { part: "브리핑 끝", card: tutCard("브리핑 끝", `<p>전체 사용 설명서: 1쪽 「? 사용 안내」</p>`), go: [["더 알아보기", "more"], ["학생 튜토리얼로", "student"], ["나가기", "close"]], text: ["브리핑을 마칩니다. 전체 사용 설명서는 1쪽 「? 사용 안내」에 있습니다."] },
      { part: "더 알아보기", menu: true, card: tutCard("더 알아보기", `<div class="tut-more">${TUT_MORE.map(([n]) => `<button type="button" class="tut-mi" data-more="${n}">${n}</button>`).join("")}</div>`), go: [["학생 튜토리얼로", "student"], ["나가기", "close"]], text: ["더 알아볼 것을 고르세요. 고른 것만 보고 이 화면으로 돌아옵니다."] },
      ...TUT_MORE.flatMap(([n, steps]) => steps.map((s) => ({ ...s, part: "더 알아보기", more: n }))),
    ],
  },
  student: {
    title: "수사관 브리핑",
    steps: [
      { part: "브리핑", card: tutCard("수사관 브리핑", `<p>수사실 입장 규칙</p>`), go: "브리핑 시작", text: ["수사관 여러분, 수사를 시작하기 전에 수사실 입장 규칙을 알아봅시다."] }, // 29-37: 키 안내 뺌
      ...TUT_STUDENT,
      { part: "수사 개시", fx: "start", card: `<span class="ts-tag">수사 개시</span><h2 class="ts-h">이제 곧 수사를 시작합니다.</h2><div class="ts-bar"><i></i></div>`, go: "수사 시작", goTo: "deck2" /* 33-24: 닫고 2쪽으로 */, text: ["이제 곧 수사를 시작합니다."] }, // 28-16
    ],
  },
};
// 음성 파일 = media/tutorial/v/<교사 t · 학생 u><걸음 번호>-<글 조각 번호>.mp3
for (const [k, p] of [["teacher", "t"], ["student", "u"]]) TUT[k].steps.forEach((s, i) => (s.v = p + i));
// 28-4: 음성 글 = 자막 글. 기호만 소리 나는 대로 (「」 = 읽지 않음, ▶ = 오른쪽 화살표, ▼ = 아래 화살표, 1~40번 = 1번부터 40번, 29-28: 0명 = 영 명)
const tutSpeech = (t) => t.replace(/[「」]/g, "").replace(/▶/g, "오른쪽 화살표").replace(/▼/g, "아래 화살표").replace(/(\d+)~(\d+)번/g, "$1번부터 $2번").replace(/(^|\D)0명/g, "$1영 명").replace(/ · /g, ", ");

let tut = null; // { kind, i, h(누른 수), seg(지금 글 조각), audio, lastM }
const tutVoiceOn = () => localStorage.getItem("tut_voice") !== "0";
const tutFast = () => localStorage.getItem("tut_fast") === "1"; // 29-30 「대사 바로 보기」
const tutStep = () => TUT[tut.kind].steps[tut.i];
const tutClicks = (s) => (s.hot || []).map((h, k) => ("see" in h ? -1 : k)).filter((k) => k >= 0); // see: "" = 이름표 없이 테두리만
const tutDue = (s, k) => s.hot[k].due ?? Math.min(tutClicks(s).indexOf(k), s.text.length - 1); // 글 조각보다 누를 곳이 많으면 남은 곳은 마지막 조각에서 차례로
const tutDone = () => tut.h >= tutClicks(tutStep()).length;
// 지금 누를 차례인 곳 (차례가 된 글 조각에 왔을 때만)
const tutCur = () => {
  const s = tutStep();
  const k = tutClicks(s)[tut.h];
  return k !== undefined && tutDue(s, k) <= tut.seg ? k : undefined;
};
const tutMis = (p) => (/^(\d)단계 /.exec(p) || [])[1];
const tutCore = (steps) => steps.filter((x) => !x.more && !x.menu); // 진행 막대 · STEP = 핵심 편
const tutMenuIdx = () => TUT[tut.kind].steps.findIndex((x) => x.menu);
const tutGos = (s) => (Array.isArray(s.go) ? s.go : s.go ? [[s.go, s.goTo || ""]] : []);
const TUT_DOOR = `<svg class="tut-door" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h9v15H5z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M5 17.5l5-2V4.5l-5-2" fill="currentColor" opacity=".35"/><circle cx="11.6" cy="10.4" r="1.1" fill="currentColor"/></svg>`;
// 29-13: 「음성 끄기」 = 스피커, 「음성 켜기」 = 빗금 친 스피커
const tutSpk = (on) => `<svg class="tut-door" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3.2L10.5 4v12l-4.3-3.5H3z" fill="currentColor"/>${on ? `<path d="M13.2 7.2a4 4 0 0 1 0 5.6M15.4 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>` : `<path d="M13 7l5 6M18 7l-5 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`}</svg>`;
const tutVoiceBtn = () => `${tutSpk(tutVoiceOn())}${tutVoiceOn() ? "음성 끄기" : "음성 켜기"}`;

function tutOpen(kind) {
  tutClose();
  const box = document.createElement("div");
  box.id = "tut";
  box.className = "tut";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  document.body.append(box);
  tut = { kind, i: 0, h: 0, seg: 0, audio: new Audio(), lastM: null, sfxOff: false, seen: new Set() };
  box.addEventListener("click", tutClick);
  window.addEventListener("keydown", tutKey, true);
  tutRender();
}
function tutClose() {
  if (!tut) return;
  tut.audio.pause();
  clearInterval(tut.tw);
  clearTimeout(tut.fxT);
  clearInterval(tut.cyc);
  if (typeof joinCountStop === "function") joinCountStop("tutCount");
  window.removeEventListener("keydown", tutKey, true);
  document.getElementById("tut")?.remove();
  tut = null;
}
// 튜토리얼이 떠 있는 동안 키보드로 실제 쪽이 넘어가지 않게 (스페이스 바 · 엔터 · → = 다음, ← = 앞 걸음, Esc = 나가기)
function tutKey(e) {
  if (!tut) return;
  e.stopImmediatePropagation();
  if (e.target.closest?.("button") && (e.key === "Enter" || e.key === " ")) return; // 초점 있는 버튼은 그 버튼
  if (["ArrowRight", "PageDown", "Enter", " "].includes(e.key)) tutNext();
  else if (["ArrowLeft", "PageUp"].includes(e.key)) tutBack();
  else if (e.key === "Escape") tutClose();
  else return;
  e.preventDefault();
}
// ▼ · 다음 키: 남은 글 조각 → 다음 걸음. 누를 차례인 곳을 누르기 전에는 넘어가지 않음 (28-6)
function tutNext() {
  const s = tutStep();
  if (s.fx === "start" && document.querySelector("#tut [data-go]")?.disabled) return;
  if (tutCur() !== undefined) return tutNudge();
  if (tut.seg < s.text.length - 1) return tutSay(tut.seg + 1);
  if (!tutDone()) return tutNudge();
  if (s.menu) return; // 더 알아보기 카드 = 항목을 골라야 함
  if (s.go) return tutGoBtn();
  const nx = TUT[tut.kind].steps[tut.i + 1];
  if (s.more && (!nx || nx.more !== s.more)) return tutGo(tutMenuIdx()); // 30-12: 항목을 다 보면 더 알아보기 카드로
  tutGo(tut.i + 1);
}
// ← 키: 앞 걸음 (더 알아보기 항목의 첫 걸음 = 카드, 카드 = 브리핑 끝)
function tutBack() {
  const steps = TUT[tut.kind].steps;
  const s = tutStep();
  if (s.more && steps[tut.i - 1]?.more !== s.more) return tutGo(tutMenuIdx());
  tutGo(tut.i - 1);
}
function tutNudge() {
  const p = document.querySelector("#tut .tut-point");
  if (!p) return;
  p.classList.remove("nudge");
  void p.offsetWidth;
  p.classList.add("nudge");
}
function tutGoBtn(to) {
  const s = tutStep();
  if (document.querySelector("#tut [data-go]")?.disabled) return tutNudge();
  if (to === undefined) to = tutGos(s)[0]?.[1] || "";
  if (to === "student") return tutOpen("student");
  if (to === "close") return tutClose();
  if (to === "deck2") return tutClose(), typeof deckGo === "function" && deckGo(1); // 33-24: 학생 튜토리얼 「수사 시작」 = 2쪽
  if (to === "more") return tutGo(tutMenuIdx());
  tutGo(tut.i + 1);
}
function tutGo(j) {
  const steps = TUT[tut.kind].steps;
  if (j < 0) return;
  if (j >= steps.length) return tutClose();
  tut.i = j;
  tut.h = 0;
  if (steps[j].more) tut.seen.add(steps[j].more);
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
  clearInterval(tut.cyc);
  if (typeof joinCountStop === "function") joinCountStop("tutCount");
  let stage;
  if (s.card) stage = `<div class="tut-card${s.fx ? " fx-" + s.fx : ""}">${s.card}${tutGos(s).length ? `<div class="tut-gos">${tutGos(s).map(([n, to]) => `<button class="tut-go" data-go data-to="${to}" disabled>${n}</button>`).join("")}</div>` : ""}</div>`;
  else {
    const [f, W, H] = TUT_IMG[s.img];
    const sw = hot.some((h) => h.do === "sfx") ? `<i class="sfx-sw tut-sw" style="${tutPct(TUT_SW, W, H)}"></i>` : "";
    stage = `<img class="tut-img" src="./media/tutorial/${f}" alt="">${sw}${hot
      .map((h, k) =>
        h.sel
          ? ""
          : "see" in h
            ? `<div class="tut-see" data-k="${k}" style="${tutPct(h.r, ...TUT_IMG[h.img || s.img].slice(1))}">${h.see ? `<span class="tut-lab${h.lab ? " " + h.lab : (h.r[3] - h.r[1]) / H > 0.3 ? " in" : h.up || h.r[3] / H > 0.8 ? " up" : ""}${h.r[0] / W > 0.6 ? " rt" : ""}">${escapeHtml(h.see)}</span>` : ""}</div>`
            : `<button class="tut-hot${h.arrow ? " arrow" : ""}${h.txt ? " tx" : ""}" data-h="${k}" style="${tutPct(h.r, W, H)}" aria-label="여기를 누르세요">${h.arrow ? "▶" : h.txt ? `<span>${escapeHtml(h.txt)}</span>` : ""}</button>`
      )
      .join("")}<div class="tut-point" hidden><i></i><u></u><b>눌러 보세요</b></div><div class="tut-pop" hidden></div><div class="tut-big" hidden></div><div class="tut-toast" hidden></div>`;
  }
  const m = tutMis(s.part);
  const core = tutCore(steps);
  const extra = s.more || s.menu; // 30-12: 더 알아보기 = STEP · 진행 막대에서 셈하지 않음
  box.innerHTML = `<div class="tut-box" aria-label="${title}">
  <div class="tut-head"><span class="tut-ms">${extra ? "MORE" : m ? `MISSION ${m} / 3` : "BRIEFING"}</span><span class="tut-part">${s.more ? `더 알아보기 · ${escapeHtml(s.more)}` : m ? s.part.replace(/^\d단계 /, "") : s.part}</span><span class="tut-no-step">${extra ? "" : `STEP ${String(tut.i + 1).padStart(2, "0")} / ${core.length}`}</span></div>
  <div class="tut-pg">${core.map((x, k) => `<button type="button" class="tut-sq ${extra || k < tut.i ? "d" : k === tut.i ? "c" : ""}${k + 1 < core.length && tutMis(core[k + 1].part) !== tutMis(x.part) ? " g" : ""}" data-j="${k}" title="${k + 1}. ${escapeHtml(x.part)}" aria-label="${k + 1}번째 장면으로"></button>`).join("")}</div>
  <div class="tut-stage">${stage}</div>
  <div class="tut-dlg"><span class="tut-who">브리핑</span><div class="tut-btns">${tut.kind === "teacher" ? "" : `<button class="deck-btn alt tut-exit" data-b="voice">${tutVoiceBtn()}</button>`}<button class="deck-btn alt tut-fast${tutFast() ? " on" : ""}" data-b="fast" aria-pressed="${tutFast()}">대사 바로 보기</button><button class="deck-btn alt tut-exit" data-b="close">${TUT_DOOR}나가기</button></div><p class="tut-text"></p><div class="tut-nav"><button class="tut-pv" data-b="prev" aria-label="앞 장면"${tut.i === 0 ? " disabled" : ""}>◀</button><button class="tut-nx" data-b="next" aria-label="다음">▶</button></div></div>
</div>`;
  // 28-3: 단계가 바뀌면 가운데에 「MISSION n」 이 크게 떴다가 올라감 · 걸음이 바뀌면 화면이 짧게 지직거림
  if (m && m !== tut.lastM) box.querySelector(".tut-box").insertAdjacentHTML("beforeend", `<div class="tut-ban"><b>MISSION ${m}</b><span>${escapeHtml(s.part.replace(/^\d단계 /, ""))}</span></div>`);
  tut.lastM = m;
  tutGlitch();
  box.querySelectorAll(".tut-mi").forEach((b) => b.classList.toggle("seen", tut.seen.has(b.dataset.more)));
  const sumJoin = box.querySelector("[data-sumjoin]");
  if (sumJoin) tutSumJoin(sumJoin); // 29-36
  if (s.fx === "start") {
    // 28-16: 어두워졌다가 글이 지직거리며 나타나고, 막대가 다 차면 「수사 시작」이 빛남
    if (typeof sfx !== "undefined") sfx.play("boot");
    tut.fxT = setTimeout(() => {
      const b = box.querySelector("[data-go]");
      if (b) (b.disabled = false), b.classList.add("tut-on");
      box.querySelector(".tut-nx")?.classList.add("tut-on");
    }, 3600);
  }
  tutSay(0);
}
// 글 조각 n 을 대화창에: 음성을 틀고 그 길이에 맞춰 한 글자씩 (음성을 끄면 일정한 속도). 대화창을 누르면 바로 다 나옴. 29-30: 「대사 바로 보기」면 한 번에
function tutSay(n) {
  const s = tutStep();
  const text = s.text[n];
  if (text == null) return;
  tut.seg = n;
  if (s.on?.[n]) tutClueFx(s.on[n]);
  else if (s.on && n > 0 && s.on[n - 1] && !String(s.on[n - 1]).startsWith("img:")) clearInterval(tut.cyc);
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
    if (tutFast()) return fin();
    tut.tw = setInterval(() => (++c >= text.length ? fin() : (p.textContent = text.slice(0, c))), ms);
  };
  const a = tut.audio;
  a.pause();
  tutMark();
  if (s.mute || !text) return fin();
  if (!tutVoiceOn() || tut.kind === "teacher") return start(40); // 33-25: 교사 튜토리얼은 음성 없음
  if (tutFast()) fin();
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
}
// 누를 곳 / 보기만 하는 곳의 자리 (그림 위 % · sel 이면 연습 창 안 버튼의 자리)
function tutHotPct(h) {
  if (h.r) {
    const [, W, H] = TUT_IMG[h.img || tutStep().img];
    return { l: (h.r[0] / W) * 100, t: (h.r[1] / H) * 100, r: (h.r[2] / W) * 100, b: (h.r[3] / H) * 100, bar: h.r[3] / H < 0.06 };
  }
  const el = document.querySelector(`#tut .tut-stage ${h.sel}`);
  const st = document.querySelector("#tut .tut-stage");
  if (!el || !st) return null;
  const a = el.getBoundingClientRect(), b = st.getBoundingClientRect();
  return { l: ((a.left - b.left) / b.width) * 100, t: ((a.top - b.top) / b.height) * 100, r: ((a.right - b.left) / b.width) * 100, b: ((a.bottom - b.top) / b.height) * 100, bar: false };
}
// 빛나는 곳: 누를 차례인 곳 하나 (화살표 + 「눌러 보세요」). 누를 곳을 다 누르고 마지막 글 조각이면 ▼ · 「…시작」 버튼이 빛남. 눌러 본 곳에는 표시를 남기지 않음 (28-9)
function tutMark() {
  const s = tutStep();
  const clicks = tutClicks(s);
  const cur = tutCur();
  document.querySelectorAll("#tut .tut-hot").forEach((b) => {
    const k = Number(b.dataset.h);
    const pressed = clicks.indexOf(k) < tut.h;
    b.classList.toggle("tut-on", k === cur);
    b.hidden = k !== cur && !(pressed && !s.hot[k].stage); // 아직 차례가 아닌 곳은 숨김 · 눌러 본 바 버튼(스위치)은 다시 누를 수 있게 남김
  });
  document.querySelectorAll("#tut .tut-big [data-h]").forEach((b) => b.classList.toggle("tut-on", Number(b.dataset.h) === cur));
  document.querySelectorAll("#tut .tut-see").forEach((el) => {
    const h = s.hot[Number(el.dataset.k)];
    el.hidden = (h.seg !== undefined && h.seg !== tut.seg) || (h.after !== undefined && tut.h < h.after);
  });
  const pt = document.querySelector("#tut .tut-point");
  if (pt) {
    const p = cur === undefined ? null : tutHotPct(s.hot[cur]);
    pt.hidden = !p;
    if (p) {
      const up = s.hot[cur].pt === "below" || p.t < 45; // 위쪽이면 아래에서 위를 가리킴 (pt: "below" = 늘 아래에서)
      pt.className = "tut-point" + (up ? " up" : " down") + (p.bar ? " long" : ""); // 맨 위 바 = 줄을 길게 (앞 버튼 말풍선 아래로 「눌러 보세요」)
      const x = (p.l + p.r) / 2;
      pt.style.left = `${x}%`;
      pt.classList.toggle("edge", x > 90); // 오른쪽 끝 = 「눌러 보세요」를 화살표 왼쪽으로
      pt.style.top = up ? `${p.b + 1}%` : "";
      pt.style.bottom = up ? "" : `${100 - p.t + 1}%`;
    }
  }
  const last = tut.seg >= s.text.length - 1;
  const ready = cur === undefined && (!last || tutDone());
  const nx = document.querySelector("#tut .tut-nx");
  if (nx && s.fx !== "start") nx.classList.toggle("tut-on", ready && (!last || !s.go));
  if (s.fx !== "start")
    document.querySelectorAll("#tut [data-go]").forEach((g, k) => {
      g.disabled = !(last && tutDone()); // 29-14: 마지막 글 조각까지 본 뒤에 켜짐
      g.classList.toggle("tut-on", !g.disabled && k === 0);
    });
}
// 누른 버튼 바로 아래에 꼬리 달린 말풍선 (그 버튼의 설명)
function tutTip(text, r) {
  const pop = document.querySelector("#tut .tut-pop");
  const [, W, H] = TUT_IMG[tutStep().img];
  pop.textContent = text;
  pop.hidden = false;
  const left = r[0] / W < 0.3; // 왼쪽 버튼(새로고침 그림) = 버튼 왼쪽 끝에 맞춰 오른쪽으로 펼침
  // 오른쪽 버튼 = 버튼 오른쪽 끝에 맞춰 왼쪽으로 펼침 (오른쪽의 다음 버튼 · 「눌러 보세요」와 겹치지 않게)
  pop.className = "tut-pop tail" + (left ? "" : " rt");
  pop.style.left = left ? `${(r[0] / W) * 100}%` : "";
  pop.style.right = left ? "" : `${Math.max(1, 100 - (r[2] / W) * 100)}%`;
  pop.style.top = `${(r[3] / H) * 100 + 3}%`;
  pop.style.setProperty("--tw", `${Math.max(0.4, ((r[2] - r[0]) / 2 / W) * 63 - 0.7)}cqw`); // 꼬리 = 버튼 가운데 (화면 칸 폭 63cqw)
}
function tutBig(html, cls = "") {
  const big = document.querySelector("#tut .tut-big");
  big.className = "tut-big" + (cls ? " " + cls : "");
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
const TUT_FRONT = "./media/tutorial/clue-front.webp";
const TUT_BACK = "./media/tutorial/clue-back.webp";
// 연습용 QR + 주소(누르면 알림) + 「복사」 (29-17) · real = 지금 방의 실제 QR · 주소 · 복사 (29-38, 학생 튜토리얼)
function tutQrHtml(real) {
  const code = real && typeof deckCode !== "undefined" ? deckCode : null;
  const qr = typeof joinQrSvg === "function" ? joinQrSvg(code || "0000", 8) : "";
  if (code && typeof joinLinkHtml === "function") return `<div class="tut-qr">${qr}</div><div class="tut-qrrow">${joinLinkHtml(code)}</div><p class="tut-qrcode">방 코드 <b>${escapeHtml(code)}</b></p>`;
  const addr = typeof studentShortUrl === "function" ? studentShortUrl() || studentJoinUrl("0000") : "";
  return `<div class="tut-qr">${qr}</div><div class="tut-qrrow"><button type="button" class="tut-qrlink" data-h="1">${escapeHtml(addr)}</button><button type="button" class="btn alt compact tut-qrcopy" data-h="2">복사</button></div><small>${real ? "연결 뒤에 실제 QR이 나옵니다." : "연습용 QR입니다."}</small>`;
}
// 29-15: 연습용 인쇄 창 (브라우저 인쇄 창을 본뜸 · 「양면 인쇄」 칸이 빛남)
const TUT_PRINT = `<div class="tut-pd"><div class="pd-prev"><img src="${TUT_FRONT}" alt=""></div><div class="pd-side"><h3>인쇄</h3>
<p><span>대상</span><b>교실 프린터</b></p><p><span>페이지</span><b>모두</b></p><p><span>매수</span><b>학생 수만큼</b></p><p><span>레이아웃</span><b>가로</b></p>
<p class="pd-on"><span>양면</span><b><i></i>양면 인쇄</b></p><div class="pd-btns"><span>취소</span><span class="ok">인쇄</span></div></div></div><small>연습 화면이라 실제로 인쇄되지 않습니다.</small>`;
// 30-5: 펼친 2쪽 · 3쪽 → 반으로 접음(겉 4쪽) → 뒤집음(1쪽)을 되풀이 · 30-4 → 34-4: 한꺼번에 접은 묶음에서 겉 종이부터 왼쪽으로 빠짐
// 단서카드 파일: 앞면 = 4쪽 | 1쪽, 뒷면 = 2쪽 | 3쪽
function tutClueFx(kind) {
  const half = (side, src = TUT_FRONT) => `background-image:url('${src}');background-position:${side} center`;
  clearInterval(tut.cyc);
  if (kind.startsWith("img:")) return tutStage(kind.slice(4));
  if (kind === "fold3") {
    const pg = (side, src, n, cls) => `<div class="f3-p ${cls}" style="${half(side, src)}"><b>${n}쪽</b></div>`;
    tutBig(`<div class="tut-f3" data-s="1"><div class="f3-card">${pg("left", TUT_BACK, 2, "l")}${pg("right", TUT_BACK, 3, "r")}${pg("left", TUT_FRONT, 4, "o4")}${pg("right", TUT_FRONT, 1, "o1")}</div><p class="f3-cap"><span class="c1">펼친 면: 2쪽 · 3쪽</span><span class="c2">반으로 접으면 겉에 4쪽</span><span class="c3">뒤집으면 1쪽</span></p></div>`, "wide");
    const el = document.querySelector("#tut .tut-f3");
    let k = 1;
    tut.cyc = setInterval(() => {
      k = k % 3 + 1;
      if (k === 1) el.classList.add("rs"), void el.offsetWidth; // 처음으로 = 움직임 없이 되돌림
      el.dataset.s = k;
      if (k === 1) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("rs")));
    }, 2400);
    return;
  }
  // 요청사항34 34-4 (2026-12-09): 여러 장을 한꺼번에 반으로 접은 묶음 = 왼쪽은 겉 종이 한 장이 감싼 접힌 등, 오른쪽은 안쪽 종이 끝이 삐죽삐죽. 겉 종이(1쪽이 앞)부터 왼쪽 「학생에게」로 빠짐
  if (kind === "stack") return tutBig(`<div class="tut-stack2"><span class="s2-to">학생에게</span><div class="s2-pile">${[0.9, 0.35, 1.2, 0.6, 1.5, 0.2].map((w, k) => `<i class="s2-in" style="right:-${w}cqw;top:${(k % 3) * 0.12}cqw"></i>`).join("")}<i class="s2-top" style="${half("right")}"></i><i class="s2-out" style="${half("right")}"></i></div></div>`, "wide");

}
// 29-36: 요약 장 오른쪽 = 지금 방의 실제 QR · 주소 · 「현재 N명 입장했습니다.」
function tutSumJoin(el) {
  const code = typeof deckCode !== "undefined" ? deckCode : null;
  el.innerHTML = `${tutQrHtml(true)}<p class="join-count" id="tutCount"></p>`;
  if (code && typeof joinCountWatch === "function") joinCountWatch(code, "tutCount");
}
// 28-9: 누르면 실제와 같은 일 (연습이라 쪽 · 방 · 복사는 그대로)
function tutDo(h) {
  document.querySelector("#tut .tut-toast")?.setAttribute("hidden", "");
  if (h.do === "clue") tutBig(`<div class="tut-cluebox"><img src="${TUT_FRONT}" alt="단서카드 출력본 첫 장"><button type="button" class="btn tut-print" data-h="1">프린트</button></div><small>단서카드 출력본 (연습이라 내려받지 않습니다)</small>`, "clue");
  else if (h.do === "print") tutBig(TUT_PRINT, "wide");
  else if (h.do === "qr") tutBig(tutQrHtml(false), "qrbox");
  else if (h.do === "qrReal") tutBig(tutQrHtml(true), "qrbox");
  else if (h.do === "qrlink") tutToast("연습 화면입니다.");
  else if (h.do === "qrcopy") tutToast("학생 입장 주소를 복사했습니다.");
  else if (h.do === "toc") tutBig(`<img src="./media/tutorial/toc.webp" alt="목차 창"><small>목차 창 (연습이라 쪽은 움직이지 않습니다)</small>`);
  else if (h.do === "monwin") tutBig(`<div class="tut-win"><div class="tw-bar"><i></i><i></i><i></i><span>보조 화면 · 새 창</span></div><img src="./media/tutorial/mon.webp" alt="보조 화면"></div><small>연습이라 창은 열리지 않습니다.</small>`, "win"); // 29-24
  else if (h.do === "newroom") tutBig(`<div class="ui-dialog tut-dlgx"><p class="ui-msg">새 방을 만들까요?\n지금 방(코드 0000)에 접속한 학생 번호와 제출한 답이 모두 초기화되고, 학생 화면과 보조 화면에서 새 방 코드를 입력해야 합니다.</p><div class="ui-row"><button type="button" class="btn alt">취소</button><button type="button" class="btn tut-nrok" data-h="1">확인</button></div></div><small>연습이라 방은 바뀌지 않습니다.</small>`); // 30-8: 실제 확인 창과 같은 글 · 「확인」 = 다음 걸음
  else if (h.do === "sfx") tutSfx();
  else if (h.do === "fs") {
    const d = document.documentElement;
    (document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen()).catch(() => tutToast("이 브라우저에서는 전체화면을 쓸 수 없습니다.")); // 실제 전체화면 (fsToggle 의 알림 창은 튜토리얼 위를 가려서 안 씀)
  }
  if (["sfx", "fs"].includes(h.do) || h.stage) document.querySelector("#tut .tut-big")?.setAttribute("hidden", "");
}
function tutSfx() {
  tut.sfxOff = !tut.sfxOff;
  document.querySelector("#tut .tut-sw")?.classList.toggle("off", tut.sfxOff);
}
function tutClick(e) {
  const b = e.target.closest("button,[data-h]");
  if (!b) {
    if (e.target.closest(".tut-dlg")) tut.full?.(); // 대화창 = 글을 바로 다 보여 줌
    return;
  }
  const s = tutStep();
  if ("j" in b.dataset) return tutGo(Number(b.dataset.j)); // 28-5: 진행 막대 네모
  if ("x" in b.dataset) return (document.querySelector("#tut .tut-big").hidden = true);
  if (b.dataset.b === "next") return tutNext();
  if (b.dataset.b === "prev") return tutBack(); // 33-17
  if (b.dataset.b === "close") return tutClose();
  if (b.dataset.b === "voice") {
    localStorage.setItem("tut_voice", tutVoiceOn() ? "0" : "1");
    b.innerHTML = tutVoiceBtn();
    if (tutVoiceOn()) tut.audio.play().catch(() => {});
    else tut.audio.pause();
    return;
  }
  if (b.dataset.b === "fast") {
    localStorage.setItem("tut_fast", tutFast() ? "0" : "1");
    b.classList.toggle("on", tutFast());
    b.setAttribute("aria-pressed", String(tutFast()));
    if (tutFast()) tut.full?.();
    return;
  }
  if ("go" in b.dataset) return tutGoBtn(b.dataset.to);
  if (b.dataset.more) return tutGo(TUT[tut.kind].steps.findIndex((x) => x.more === b.dataset.more)); // 30-12: 더 알아보기 항목
  if (!("h" in b.dataset)) return;
  const k = Number(b.dataset.h);
  const h = s.hot[k];
  const clicks = tutClicks(s);
  if (clicks.indexOf(k) < tut.h) {
    if (h.do === "sfx") tutSfx(); // 눌러 본 뒤에도 스위치는 켜고 끌 수 있음
    return;
  }
  if (k !== tutCur()) return tutNudge();
  tut.h++;
  document.querySelectorAll("#tut .tut-sel").forEach((x) => x.classList.remove("tut-sel"));
  if (!h.stage && !h.sel) b.classList.add("tut-sel");
  if (h.stage) tutStage(h.stage);
  tutDo(h);
  if (h.tip) tutTip(h.tip, h.r);
  else if (!h.sel) document.querySelector("#tut .tut-pop").hidden = true;
  if (h.next) return tutGo(tut.i + 1); // 29-29: 빛나는 ▶ = 다음 걸음
  const n = tutDue(s, k) + 1;
  if (s.text[n] != null) tutSay(n);
  else tutMark();
}
