// 요청사항26 26-3 (2026-11-22): 1쪽 「교사 튜토리얼」 · 「학생 튜토리얼」
// 1쪽 위에 뜨는 모의 화면. 실제 쪽 · 방 · 학생 화면은 건드리지 않음 (그림 = media/tutorial/, 음성 = media/tutorial/v/)
// 요청사항28 (2026-12-02) 다시 짬 · 요청사항29 (2026-12-03) 고침:
// - 걸음 = 화면 하나 + 글 조각(text 배열) + 빛나는 곳(hot). 글 조각마다 자막 = 음성 (음성 글 = tutSpeech(자막), 기호만 소리 나는 대로)
// - hot 두 가지: 누르는 곳(do · stage · tip · next, 노란 테두리 + 가리키는 화살표 + 「눌러 보세요」) / 보기만 하는 곳(see = 이름표, 하늘색)
//   누르는 곳: r = 그림 위 자리, sel = 연습 창(tut-big) 안의 버튼. due = 그 곳을 누를 차례가 되는 글 조각 (기본 = 누르는 차례 번호)
//   누르면 글 조각 due+1 로. 누를 차례인 곳을 누르기 전에는 ▶ · 키로 넘어가지 않음
//   보기만 하는 곳: seg = 그 글 조각에서만, after = 누른 수가 그만큼 된 뒤에만 (없으면 늘)
// - on = { 글 조각: 연습 창 효과 } (단서카드 접기 · 나눠 주기, "img:키" = 그 조각에서 그림을 바꿈) · hot.img = 그 hot 의 r 이 다른 그림 기준일 때 · hot.txt = 누를 곳 안에 빛나는 글(넣을 숫자)
// - go = 「…시작」 버튼 하나 또는 [[이름, 갈 곳], …] (갈 곳: student, close, deck2)
// - more = 고르는 화면(menu)에서 고른 것의 걸음 (그 마지막 걸음 뒤 · 첫 걸음의 ← = 고르는 화면으로, 셋 다 보면 끝 카드 end 로)
// - 맨 위 진행 막대 네모 = 그 걸음으로 바로. 「나가기」 = 닫기
// 요청사항38 38-7 (2026-12-15): 교사 튜토리얼 = 시작(전체화면 · 목차 · 효과음) → 버튼 셋(준비물 · 보조 화면 · 메인 화면)을 골라 보고 돌아옴 → 셋 다 보면 끝 카드. 「브리핑」 · MISSION · 단계 표기와 더 알아보기를 뺌
// 화면이나 기능이 바뀌면 이 걸음(그림 · hot 자리 · 글)도 함께 고치고 음성을 다시 만든 뒤 TUT_VER 를 올림
const TUT_VER = 13; // 요청사항39 (2026-12-16): 교사 튜토리얼 시작에 「새 방」 장면(39-15) · 입장 화면(39-1) · 보조 화면(39-12 고리 없앰) · 목차 그림 다시 찍음 // 요청사항38 마무리 (2026-12-16): 장면 그림 14장을 38 반영 화면(105쪽 · 2쪽 제목 · 멈/추/다 열기 줄 · 보조 화면 칸 · 학생 화면 세로 가운데)으로 다시 찍고 자리 값 다시 잼 (음성은 그대로) // 요청사항38 (2026-12-15): 교사 튜토리얼 다시 짬(38-7) · 학생 걸음 둘 뺌(38-8) · 학생 음성 다시 만듦 // 요청사항37 마무리 (2026-12-13): 장면 그림 20장을 SciFi 화면(웹앱 쪽 남색 무대 · 학생 화면 · 맨 위 바)으로 다시 찍고 자리 값 다시 잼 (음성은 그대로) // 요청사항36 (2026-12-13): 장면 그림 20장 다시 찍음(◀ ▶ 없음 · 새 버튼 모양 · 보조 화면 칸 이름 · 113쪽) · 그림에도 ?v= 를 붙임 · 자리 값 다시 잼 (음성은 그대로) // 요청사항36 (2026-12-13): 교사 튜토리얼 네 단계로 다시 짬(36-14) · 학생 「수사실 규칙」 새로고침 글(36-13) 음성 다시 만듦 // 요청사항34 (2026-12-09): 단서카드 묶음 · 학생 입장 장면 뺌 · 키 설명 한 번 · 도전 2 그림 // 요청사항33 (2026-12-08): ◀ ▶ · 교사 튜토리얼 음성 없앰(33-25) · 걸음 정리 // 30: 핵심 편 + 더 알아보기로 다시 짜고 음성 다시 만듦 (목소리는 28 과 같음)
const TUT_IMG = {
  // [파일, 원본 가로, 세로] · hot 의 r = 원본 픽셀 [왼, 위, 오른, 아래]
  main: ["main.webp", 1920, 1080], // 74쪽 도전 1 · 다 (38 · 36: 다시 찍음) (29: 맨 위 바 「학생 링크 · QR」 · 방 코드 옆 새로고침 그림으로 다시 찍음)
  main2: ["main2.webp", 1920, 1080], // 29-19: 2쪽 (수업 전 화면) · 맨 위 바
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
  conf: ["conf.webp", 1920, 1080], // 33-23 라: 패드 쓰는 쪽 · 아직 낸 학생이 남았을 때 ▶ → 확인 창
};
// 29: 맨 위 바를 다시 잼 (「학생 링크 · QR」 하나, 「새 방」 = 방 코드 옆 새로고침 그림) · 39-15: 새방 = main2 의 새로고침 그림 (DOM 에서 잼)
const TUT_BAR = { 새방: [152, 12, 184, 44], 목차: [1357, 10, 1406, 45], 단서카드: [1420, 10, 1495, 46], "학생 링크 · QR": [1509, 10, 1612, 45], "보조 링크": [1626, 10, 1701, 45], 효과음: [1715, 10, 1818, 45], 전체화면: [1832, 10, 1904, 45] };
const TUT_SW = [1771, 19, 1805, 37]; // main2.webp 속 효과음 스위치 자리 (연습 화면에서 켜고 끄는 모양을 그 위에 겹침)
const tutCard = (h, body) => `<h2>${h}</h2>${body}`;
const TUT_RULES = `<ul class="tut-no"><li><s>남의 번호로 입장</s></li><li><s>새로고침</s></li><li><s>뒤로 가기</s></li></ul>`;
const TUT_JOIN_NO = [643, 306, 770, 354]; // join.webp 의 5번 (38: 화면 가운데 아래로 내려와 「눌러 보세요」는 아래에서 · 위에 두면 붉은 경고 글을 가림)
const TUT_JOIN_GO = [112, 585, 179, 639]; // join.webp 의 「입장」 (39-1: 번호 버튼이 작아져 스크롤 없이 한 화면)
// 보조 화면 그림의 자리 (monoff · monoff2 = 번호 판을 내려 15번 딴짓 · 9번 제외 · 20번이 보이게 찍음. 20번을 제외하면 그 칸이 커져 판이 조금 올라감)
const TUT_MON = { prog: [468, 82, 586, 126], away: [596, 82, 781, 126], ans: [429, 208, 500, 238], n15: [567, 442, 659, 519], n9: [567, 355, 659, 432], n20: [465, 529, 557, 589], n20b: [465, 512, 557, 589], pend: [1084, 470, 1567, 500], sky: [57, 657, 304, 713], plan: [22, 493, 52, 754] }; // 38-7: sky = 수업 흐름 하늘색 칸, plan = 노란 선
// 29-36: 학생 튜토리얼 마지막 요약 한 장 (띄워 두고 학생이 들어오기를 기다림)
const TUT_SUM = `<div class="tut-sum"><div class="ts-list"><h2>수사실 입장 요약</h2><ol>
<li>QR을 찍거나 링크로 들어오기</li>
<li>자기 번호를 누르고 「입장」</li>
<li>하지 않을 것: 남의 번호, 새로고침, 뒤로가기</li>
<li>수사에 집중</li></ol></div><div class="ts-join" data-sumjoin></div></div>`;

// 학생 튜토리얼 (학생에게 하는 말)
const TUT_STUDENT = [
  { part: "학생 준비", img: "main2", hot: [{ r: TUT_BAR["학생 링크 · QR"], do: "qrReal" }], text: ["패드를 꺼내 TV의 QR을 찍어 보세요."] }, // 29-19 · 29-38: 지금 방의 실제 QR · 38-8: 「패드 꺼내기」 걸음을 합침
  { part: "학생 준비", img: "join", hot: [{ r: TUT_JOIN_NO, stage: "joinpick", pt: "below" }, { r: TUT_JOIN_GO, stage: "lobby" }], text: ["자기 번호를 눌러 보세요.", "이번에는 「입장」을 눌러 보세요.", "이 화면이 뜨면 잘 들어온 거예요. 수업이 시작되면 TV의 진행에 맞춰 패드 화면도 자동으로 바뀌어요."] }, // 29-20 · 30-6
  { part: "학생 준비", card: tutCard("수사실 규칙", `${TUT_RULES}<p>새로고침이나 뒤로 가기를 누르면 수사실 밖으로 나가게 돼요.<br>자기 번호로 다시 들어오면 하던 곳으로 돌아와요.</p>`), text: ["남의 번호로 들어가지 마세요.", "새로고침이나 뒤로 가기를 누르면 수사실 밖으로 나가게 돼요. 그럴 때는 자기 번호로 다시 들어와 보세요. 하던 곳으로 돌아와요."] }, // 36-13
  { part: "학생 준비", card: tutCard("수사에 집중", `<p>수사 중에 다른 화면에 들어가거나 패드를 덮으면<br>선생님 화면에 바로 나와요.</p>`), text: ["수사 중에 다른 화면에 들어가거나 패드를 덮으면 선생님 화면에 바로 나와요. 수사에 집중해 주세요."] }, // 28-15
  { part: "학생 준비", card: TUT_SUM, mute: true, text: [""] }, // 29-36: 음성 없음 · ▼ = 수사 개시
];
// 교사 튜토리얼 (38-7, 전: 30-12 핵심 편 + 더 알아보기): 시작 걸음(차례대로) + 고르는 화면(menu)의 버튼 셋(more = 이름) + 끝 카드(end). 진행 막대 · STEP = 시작 걸음, 고른 것 안에서는 그것의 걸음
// 30-11: 한 가지는 한 번만, 한 조각은 한두 문장, 이음말(「다음은」 등)과 화면에 보이는 것을 되풀이하는 말은 뺌
const TUT_LEFT = [1315, 706, 1723, 762]; // main 수첩의 「아직」 줄
const TUT_CONF = [680, 431, 1240, 650]; // 33-23 라: conf.webp 의 확인 창 (74쪽 도전 1 · 다에서 넘김, 「아직 6명이 다를 내지 않았습니다」)
const TUT_P1_STU = [978, 545, 1620, 752]; // p1 의 「학생 튜토리얼」
// 38-7: 고르는 화면의 버튼 셋 (이름 = 버튼 글). 고른 것을 다 보면 고르는 화면으로, 셋 다 보면 끝 카드로
const TUT_PARTS = [
  [
    "준비물",
    [
      { img: "main2", hot: [{ r: TUT_BAR.단서카드, do: "clue" }], text: ["준비물은 단서카드, 학생 패드, 보조 화면 세 가지입니다. 「단서카드」를 눌러 보세요.", "양면으로 학생 수 ÷ 4 장(나머지가 있으면 한 장 더)을 인쇄합니다. 인쇄한 종이를 여러 장 겹쳐 한꺼번에 반으로 접고, 바깥쪽 카드부터 한 장씩 빼서 나눠 줍니다."] },
      { img: "p1", on: { 2: "img:join" }, hot: [{ r: TUT_P1_STU, see: "", seg: 0 }, { r: TUT_P1_STU, see: "", seg: 1 }, { img: "join", r: TUT_JOIN_NO, see: "", seg: 2 }], text: ["수업 전에 학생에게 패드를 나눠 주고, 1쪽 「학생 튜토리얼」을 TV에 틀어 줍니다. 학생은 QR을 찍고 자기 번호로 들어옵니다.", "수업 전에 교사도 학생 튜토리얼을 한 번 보기를 추천합니다.", "접속이 끊긴 학생은 같은 QR로 들어와 자기 번호를 다시 누르게 합니다. 하던 곳부터 이어집니다."] },
      // 보조 화면 띄우기 = TV와 모니터 그림(monitors) → 맨 위 바 「보조 링크」(main2) 한 장면. 누를 곳 자리는 main2 기준이라 걸음 그림 = main2, 첫 조각에서 monitors 로 바꿈
      { img: "main2", on: { 0: "img:monitors", 1: "img:main2" }, hot: [{ img: "monitors", r: [836, 176, 1524, 575], see: "보조 화면 (교사만 봄)", seg: 0 }, { r: TUT_BAR["보조 링크"], do: "monwin", tip: "보조 링크: 보조 화면을 새 창으로 엽니다.", due: 1 }], text: ["학생이 보는 TV에는 메인 화면을, 교사 모니터에는 보조 화면을 띄웁니다.", "「보조 링크」를 누르면 보조 화면이 새 창으로 열립니다. 그 창을 교사 모니터로 옮깁니다. 눌러 보세요."] },
    ],
  ],
  [
    "보조 화면",
    [
      // 38-7: 수업 흐름을 가장 먼저 (전: 더 알아보기 「수업 타이머」) · 이름표는 지난 구간 줄 위에 (노란 선 화살표가 가리키는 줄 · 「계획보다 N분 늦음」을 가리지 않게)
      { img: "mon", hot: [{ r: TUT_MON.sky, see: "하늘색 칸: 지금 수업하고 있는 곳", lab: "up" }, { r: TUT_MON.plan, see: "노란 선: 계획대로라면 지금 있어야 할 곳", lab: "in" }], text: ["「수업 흐름」의 하늘색 칸은 지금 수업하고 있는 곳, 노란 선은 계획대로라면 지금 있어야 할 곳입니다.", "노란 선이 하늘색 칸보다 아래에 있으면 수업이 늦은 것입니다."] },
      { img: "mon", hot: [{ r: [341, 151, 1061, 611], see: "현재 화면", seg: 0 }, { r: [1073, 151, 1582, 507], see: "다음 화면", seg: 0 }, { r: [1073, 520, 1582, 889], see: "교사 진행 대본", seg: 1 }, { r: [341, 624, 1061, 889], see: "교사 체크리스트", seg: 1 }], text: ["「지금 화면」 탭은 PPT 발표자 보기처럼 현재 화면과 다음 화면을 함께 봅니다.", "할 말은 「교사 진행 대본」에, 확인하고 지도할 일은 「교사 체크리스트」에 나옵니다."] }, // 36-16
      { img: "mon", hot: [{ r: TUT_MON.prog, stage: "monst" }, { r: TUT_MON.ans, stage: "monst2" }], text: ["「학생 현황」 탭을 눌러 보세요.", "학생마다 낸 답과 상태가 나옵니다. 「답변별」을 눌러 보세요.", "같은 답을 낸 학생끼리 묶여 나옵니다. 아직 내지 않은 학생은 그 아래에 번호순으로 나옵니다."] }, // 29-32
      {
        img: "mon",
        // 29-33 · 29-34 · 29-35: 딴짓 · 제외 설명, 20번을 눌러 제외해 보고 다시 눌러 되돌림 · 36-17: 제외는 언제 쓰는지 예를 듦
        hot: [
          { r: TUT_MON.away, stage: "monoff" },
          { r: TUT_MON.n15, see: "", seg: 1 },
          { r: TUT_MON.n9, see: "", seg: 2 },
          { r: TUT_MON.n20, stage: "monoff2", due: 3, pt: "below" },
          { r: TUT_MON.away, see: "", seg: 4 },
          { r: TUT_MON.pend, see: "", seg: 4 },
          { r: TUT_MON.n20b, stage: "monoff", due: 4, pt: "below" },
        ],
        text: ["「딴짓 · 제외」 탭을 눌러 보세요.", "딴짓: 학생이 수업 화면을 벗어나서 다른 사이트로 가거나 패드를 덮으면, 그 번호가 붉은 테두리와 「다른 화면」 딱지로 나옵니다.", "제외: 들어와 있지만 수업에 참여할 수 없는 학생을 기다리지 않게 합니다. 예를 들어 지각한 학생의 패드를 조원이 미리 켜 두었는데 학생이 오지 않을 때 씁니다.", "그 번호를 누르면 총 인원과 답변 제출 수에서 빠집니다. 20번을 눌러 보세요.", "한 번 더 누르면 제외가 취소됩니다. 20번을 다시 눌러 보세요."],
      },
    ],
  ],
  // 38-7: 넘기는 법 설명은 뺌. 「아직」 → 확인 창 (33-23 라)
  ["메인 화면", [{ img: "main", on: { 2: "img:conf" }, hot: [{ r: TUT_LEFT, see: "", seg: 0 }, { r: TUT_LEFT, see: "", seg: 1 }, { img: "conf", r: TUT_CONF, see: "확인 창", seg: 2 }], text: ["「아직」은 들어와 있지만 아직 답을 내지 않은 학생 수입니다. 0명이 되면 「모두 제출하였습니다!」가 뜹니다.", "누가 아직인지는 보조 화면 「학생 현황」에서 봅니다.", "아직 내지 않은 학생이 있을 때 넘기면 확인 창이 뜹니다. 창의 오른쪽 버튼(여기서는 「열기」)을 누르면 그대로 넘어갑니다."] }]],
];

const TUT = {
  teacher: {
    title: "교사 튜토리얼",
    tag: "TUTORIAL",
    who: "안내",
    steps: [
      // 38-7: 시작하자마자 전체화면 → 목차 → 효과음 (39-15: → 새 방)
      { part: "시작", img: "main2", hot: [{ r: TUT_BAR.전체화면, do: "fs" }], text: ["수업은 전체화면으로 합니다. 「전체화면」을 눌러 보세요.", "한 번 더 누르면 전체화면이 풀립니다."] },
      { part: "시작", img: "main2", hot: [{ r: TUT_BAR.목차, do: "toc" }], text: ["「목차」를 눌러 보세요.", "모든 쪽이 한눈에 보입니다. 쪽을 누르면 그 쪽으로 갑니다."] },
      { part: "시작", img: "main2", hot: [{ r: TUT_BAR.효과음, do: "sfx" }], text: ["「효과음」 스위치를 눌러 보세요.", "스위치가 하늘색이면 효과음이 켜진 것, 어두우면 꺼진 것입니다. 영상 소리는 그대로 납니다."] },
      // 39-15: 「새 방」 (전: 30-7 더 알아보기). 연습 확인 창의 「확인」 = 다음(고르는 화면). 「새 방 코드」 장면은 넣지 않음 · 「확인」의 「눌러 보세요」는 아래에서(위에 두면 창 글을 가림)
      { part: "시작", img: "main2", hot: [{ r: TUT_BAR.새방, do: "newroom" }, { sel: ".tut-nrok", next: true, pt: "below" }], text: ["새 방은 새로운 수업을 시작할 때 만듭니다. 방 코드 옆 새로고침 그림을 눌러 보세요.", "새 방을 만들면 지금 방에 들어온 학생 번호와 낸 답이 모두 지워지고 방 코드가 바뀝니다. 다른 반 수업을 시작할 때만 누릅니다."] },
      { part: "준비물 · 보조 화면 · 메인 화면", menu: true, card: tutCard("교사 튜토리얼", `<div class="tut-more" style="grid-template-columns:repeat(3, 1fr);width:70%">${TUT_PARTS.map(([n]) => `<button type="button" class="tut-mi" data-more="${n}">${n}</button>`).join("")}</div>`), text: ["「준비물」, 「보조 화면」, 「메인 화면」을 하나씩 골라 보세요. 고른 것을 보고 이 화면으로 돌아옵니다."] },
      { part: "끝", end: true, card: tutCard("교사 튜토리얼 끝", `<p>전체 사용 설명서: 1쪽 「? 사용 안내」</p>`), go: [["학생 튜토리얼로", "student"], ["나가기", "close"]], text: ["교사 튜토리얼을 마칩니다. 전체 사용 설명서는 1쪽 「? 사용 안내」에 있습니다."] },
      ...TUT_PARTS.flatMap(([n, steps]) => steps.map((s) => ({ ...s, part: n, more: n }))),
    ],
  },
  student: {
    title: "수사관 브리핑",
    tag: "BRIEFING",
    who: "브리핑",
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

let tut = null; // { kind, i, h(누른 수), seg(지금 글 조각), audio, seen(끝까지 본 버튼 이름) }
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
const tutCore = (steps) => steps.filter((x) => !x.more && !x.menu && !x.end); // 진행 막대 · STEP = 시작 걸음
const tutMenuIdx = () => TUT[tut.kind].steps.findIndex((x) => x.menu);
const tutEndIdx = () => TUT[tut.kind].steps.findIndex((x) => x.end);
const tutAllSeen = () => new Set(TUT[tut.kind].steps.map((x) => x.more).filter(Boolean)).size <= tut.seen.size; // 38-7: 버튼 셋을 다 봄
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
  tut = { kind, i: 0, h: 0, seg: 0, audio: new Audio(), sfxOff: false, seen: new Set() };
  box.addEventListener("click", tutClick);
  window.addEventListener("keydown", tutKey, true);
  tutRender();
}
function tutClose() {
  if (!tut) return;
  tut.audio.pause();
  clearInterval(tut.tw);
  clearTimeout(tut.fxT);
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
  if (s.menu) return tutAllSeen() && tutGo(tutEndIdx()); // 고르는 화면 = 버튼을 골라야 함 (셋 다 본 뒤에는 끝 카드로)
  if (s.go) return tutGoBtn();
  const nx = TUT[tut.kind].steps[tut.i + 1];
  if (s.more && (!nx || nx.more !== s.more)) return tut.seen.add(s.more), tutGo(tutAllSeen() ? tutEndIdx() : tutMenuIdx()); // 38-7: 고른 것을 끝까지 보면 고르는 화면으로, 셋 다 보면 끝 카드로
  tutGo(tut.i + 1);
}
// ← 키: 앞 걸음 (고른 것의 첫 걸음 = 고르는 화면)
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
  if (img) img.src = `./media/tutorial/${f}?v=${TUT_VER}`;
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
  if (typeof joinCountStop === "function") joinCountStop("tutCount");
  let stage;
  if (s.card) stage = `<div class="tut-card${s.fx ? " fx-" + s.fx : ""}">${s.card}${tutGos(s).length ? `<div class="tut-gos">${tutGos(s).map(([n, to]) => `<button class="tut-go" data-go data-to="${to}" disabled>${n}</button>`).join("")}</div>` : ""}</div>`;
  else {
    const [f, W, H] = TUT_IMG[s.img];
    const sw = hot.some((h) => h.do === "sfx") ? `<i class="sfx-sw tut-sw" style="${tutPct(TUT_SW, W, H)}"></i>` : "";
    stage = `<img class="tut-img" src="./media/tutorial/${f}?v=${TUT_VER}" alt="">${sw}${hot
      .map((h, k) =>
        h.sel
          ? ""
          : "see" in h
            ? `<div class="tut-see" data-k="${k}" style="${tutPct(h.r, ...TUT_IMG[h.img || s.img].slice(1))}">${h.see ? `<span class="tut-lab${h.lab ? " " + h.lab : (h.r[3] - h.r[1]) / H > 0.3 ? " in" : h.up || h.r[3] / H > 0.8 ? " up" : ""}${h.r[0] / W > 0.6 ? " rt" : ""}">${escapeHtml(h.see)}</span>` : ""}</div>`
            : `<button class="tut-hot${h.arrow ? " arrow" : ""}${h.txt ? " tx" : ""}" data-h="${k}" style="${tutPct(h.r, W, H)}" aria-label="여기를 누르세요">${h.arrow ? "▶" : h.txt ? `<span>${escapeHtml(h.txt)}</span>` : ""}</button>`
      )
      .join("")}<div class="tut-point" hidden><i></i><u></u><b>눌러 보세요</b></div><div class="tut-pop" hidden></div><div class="tut-big" hidden></div><div class="tut-toast" hidden></div>`;
  }
  // 38-7: MISSION · 단계 표기를 뺌. 진행 막대 = 시작 걸음, 고른 것 안에서는 그것의 걸음 (고르는 화면 · 끝 카드 = 다 지난 것으로)
  const bar = s.more ? steps.filter((x) => x.more === s.more) : tutCore(steps);
  const at = bar.indexOf(s);
  box.innerHTML = `<div class="tut-box" aria-label="${title}">
  <div class="tut-head"><span class="tut-ms">${TUT[tut.kind].tag}</span><span class="tut-part">${escapeHtml(s.part)}</span><span class="tut-no-step">${at < 0 ? "" : `STEP ${String(at + 1).padStart(2, "0")} / ${bar.length}`}</span></div>
  <div class="tut-pg">${bar.map((x, k) => `<button type="button" class="tut-sq ${at < 0 || k < at ? "d" : k === at ? "c" : ""}" data-j="${steps.indexOf(x)}" title="${k + 1}. ${escapeHtml(x.part)}" aria-label="${k + 1}번째 장면으로"></button>`).join("")}</div>
  <div class="tut-stage">${stage}</div>
  <div class="tut-dlg"><span class="tut-who">${TUT[tut.kind].who}</span><div class="tut-btns">${tut.kind === "teacher" ? "" : `<button class="deck-btn alt tut-exit" data-b="voice">${tutVoiceBtn()}</button>`}<button class="deck-btn alt tut-fast${tutFast() ? " on" : ""}" data-b="fast" aria-pressed="${tutFast()}">대사 바로 보기</button><button class="deck-btn alt tut-exit" data-b="close">${TUT_DOOR}나가기</button></div><p class="tut-text"></p><div class="tut-nav"><button class="tut-pv" data-b="prev" aria-label="앞 장면"${tut.i === 0 ? " disabled" : ""}>◀</button><button class="tut-nx" data-b="next" aria-label="다음">▶</button></div></div>
</div>`;
  tutGlitch(); // 28-3: 걸음이 바뀌면 화면이 짧게 지직거림 (38-7: 「MISSION n」 띠는 뺌)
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
  if (s.on?.[n]) tutStage(s.on[n].slice(4)); // "img:키" = 그 조각에서 그림을 바꿈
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
  if (nx && s.fx !== "start") nx.classList.toggle("tut-on", ready && (!last || !s.go) && (!s.menu || tutAllSeen()));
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
// 38-7: 단서카드 설명 한 화면 = 출력본 첫 장 + 겹쳐 접은 묶음에서 바깥쪽 카드부터 빠지는 모습(34-4) + 할 일 세 줄 (전: 「프린트」 → 인쇄 창 → 접기 → 나눠 주기를 차례로)
const TUT_CLUE = `<div style="display:grid;grid-template-columns:1.3fr 1fr;gap:1.2cqw;align-items:center"><img src="${TUT_FRONT}" alt="단서카드 출력본 첫 장" style="background:#fff"><div class="tut-stack2" style="height:16cqw"><span class="s2-to" style="left:0">학생에게</span><div class="s2-pile" style="left:auto;right:8%;width:9cqw">${[0.9, 0.35, 1.2, 0.6, 1.5, 0.2].map((w, k) => `<i class="s2-in" style="right:-${w}cqw;top:${(k % 3) * 0.12}cqw"></i>`).join("")}<i class="s2-top" style="background-image:url('${TUT_FRONT}');background-position:right center"></i><i class="s2-out" style="background-image:url('${TUT_FRONT}');background-position:right center"></i></div></div></div>
<ol style="margin:.8cqw 0 0;padding-left:2.2cqw;text-align:left;font-size:1.35cqw;font-weight:800;line-height:1.6"><li>양면으로 학생 수 ÷ 4 장 인쇄 (나머지가 있으면 한 장 더)</li><li>여러 장 겹쳐 한꺼번에 반으로 접기</li><li>바깥쪽 카드부터 한 장씩 빼서 나눠 주기</li></ol><small>연습이라 인쇄되지 않습니다.</small>`;
// 연습용 QR + 주소(누르면 알림) + 「복사」 (29-17) · real = 지금 방의 실제 QR · 주소 · 복사 (29-38, 학생 튜토리얼)
function tutQrHtml(real) {
  const code = real && typeof deckCode !== "undefined" ? deckCode : null;
  const qr = typeof joinQrSvg === "function" ? joinQrSvg(code || "0000", 8) : "";
  if (code && typeof joinLinkHtml === "function") return `<div class="tut-qr">${qr}</div><div class="tut-qrrow">${joinLinkHtml(code)}</div><p class="tut-qrcode">방 코드 <b>${escapeHtml(code)}</b></p>`;
  const addr = typeof studentShortUrl === "function" ? studentShortUrl() || studentJoinUrl("0000") : "";
  return `<div class="tut-qr">${qr}</div><div class="tut-qrrow"><button type="button" class="tut-qrlink">${escapeHtml(addr)}</button><button type="button" class="btn alt compact tut-qrcopy">복사</button></div><small>${real ? "연결 뒤에 실제 QR이 나옵니다." : "연습용 QR입니다."}</small>`;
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
  if (h.do === "clue") tutBig(TUT_CLUE, "wide"); // 38-7: 인쇄 · 접기 · 나눠 주기를 한 화면에 (「프린트」는 눌러 보게 하지 않음)
  else if (h.do === "qrReal") tutBig(tutQrHtml(true), "qrbox");
  else if (h.do === "toc") tutBig(`<img src="./media/tutorial/toc.webp?v=${TUT_VER}" alt="목차 창"><small>목차 창 (연습이라 쪽은 움직이지 않습니다)</small>`);
  else if (h.do === "monwin") tutBig(`<div class="tut-win"><div class="tw-bar"><i></i><i></i><i></i><span>보조 화면 · 새 창</span></div><img src="./media/tutorial/mon.webp?v=${TUT_VER}" alt="보조 화면"></div><small>연습이라 창은 열리지 않습니다.</small>`, "win"); // 29-24
  else if (h.do === "sfx") tutSfx();
  else if (h.do === "newroom") tutBig(`<div class="ui-dialog tut-dlgx"><p class="ui-msg">새 방을 만들까요?\n지금 방(코드 0000)에 접속한 학생 번호와 제출한 답이 모두 초기화되고, 학생 화면과 보조 화면에서 새 방 코드를 입력해야 합니다.</p><div class="ui-row"><button type="button" class="btn alt">취소</button><button type="button" class="btn tut-nrok" data-h="1">확인</button></div></div><small>연습이라 방은 바뀌지 않습니다.</small>`); // 39-15 (전 30-8): 실제 확인 창(deckNewRoom)과 같은 글 · 「확인」 = 다음 걸음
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
