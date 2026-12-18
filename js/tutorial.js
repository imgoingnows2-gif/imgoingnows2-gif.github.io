// 요청사항26 26-3 (2026-11-22): 1쪽 「교사 튜토리얼」 · 「학생 튜토리얼」
// 1쪽 위에 뜨는 모의 화면. 실제 쪽 · 방 · 학생 화면은 건드리지 않음 (그림 = media/tutorial/, 음성 = media/tutorial/v/)
// 요청사항28 (2026-12-02) 다시 짬 · 요청사항29 (2026-12-03) 고침:
// - 걸음 = 화면 하나 + 글 조각(text 배열) + 빛나는 곳(hot). 글 조각마다 자막 = 음성 (음성 글 = tutSpeech(자막), 기호만 소리 나는 대로)
// - hot 두 가지: 누르는 곳(do · stage · tip · next, 노란 테두리 + 가리키는 화살표 + 「눌러 보세요」) / 보기만 하는 곳(see = 이름표, 하늘색)
//   누르는 곳: r = 그림 위 자리, sel = 연습 창(tut-big) 안의 버튼. due = 그 곳을 누를 차례가 되는 글 조각 (기본 = 누르는 차례 번호)
//   누르면 글 조각 due+1 로. 누를 차례인 곳을 누르기 전에는 ▶ · 키로 넘어가지 않음
//   보기만 하는 곳: seg = 그 글 조각에서만, after = 누른 수가 그만큼 된 뒤에만 (없으면 늘)
// - on = { 글 조각: 연습 창 효과 } (단서카드 접기 · 나눠 주기, "img:키" = 그 조각에서 그림을 바꿈) · hot.img = 그 hot 의 r 이 다른 그림 기준일 때 · hot.txt = 누를 곳 안에 빛나는 글(넣을 숫자)
// - go = 「…시작」 버튼 하나 또는 [[이름, 갈 곳], …] (갈 곳: close, deck2)
// - more = 고르는 화면(menu)에서 고른 것의 걸음 (그 마지막 걸음 뒤 · 첫 걸음의 ← = 고르는 화면으로, 셋 다 보면 끝 카드 end 로)
// - 맨 위 진행 막대 네모 = 그 걸음으로 바로. 「나가기」 = 닫기
// 요청사항38 38-7 (2026-12-15): 교사 튜토리얼 = 시작(전체화면 · 목차 · 효과음) → 버튼 셋(준비물 · 보조 화면 · 메인 화면)을 골라 보고 돌아옴 → 셋 다 보면 끝 카드. 「브리핑」 · MISSION · 단계 표기와 더 알아보기를 뺌
// 화면이나 기능이 바뀌면 이 걸음(그림 · hot 자리 · 글)도 함께 고치고 음성을 다시 만든 뒤 TUT_VER 를 올림
const TUT_VER = 19; // 요청사항43 끝 점검 (2026-12-18): 전체 107쪽(43-6 · 43-7)으로 p1 · main2 · 보조 화면 다섯 장(74쪽 작은 그림에 수첩 화살표 · 「지금」 43-3)과 두 화면 합성 그림을 같은 때 다시 찍음, 자리 값 다시 재어 같음 // 요청사항42 끝 점검 (2026-12-18): 2쪽 제목 자리(42-9)로 main2 · 보조 화면 다섯 장과 두 화면 합성 그림을 같은 때 통째로 다시 찍음(노란 화살표 42-3), sky · plan 다시 잼 // 요청사항42 (2026-12-18): 단서카드 장면 움직임(42-1 · 42-2) · 보조 화면 그림 다시 찍음(42-3 노란 화살표) · 학생 링크 · QR 창 그림(42-5) · 학생 음성 u1-0 · u3-1 다시 만듦(42-6 · 42-8) · 학생 튜토리얼 저절로 넘김(42-7) // 요청사항41 다시 찍기 (2026-12-17): 보조 화면 그림 다섯 장 · 두 화면 합성 그림 속 74쪽(패드 크기 · 수첩 안 버튼)으로 다시 찍음, 자리 값 그대로 // 요청사항40 다시 찍기 (2026-12-16): 2쪽 문 그림(40-4) · 학생 화면 글 크기(40-20) · 보조 화면 그림으로 그림 다시 찍고 자리 값 다시 잼 // 요청사항40 (2026-12-16): 교사 튜토리얼 시작 = 맨 위 바 그림 한 장 + 설명 셋(40-1) · 「메인 화면」 묶음 · 「학생 튜토리얼로」 뺌 · 학생 「수사실 규칙」 접속 끊김 글 음성 다시 만듦(40-2) // 요청사항39 (2026-12-16): 교사 튜토리얼 시작에 「새 방」 장면(39-15) · 입장 화면(39-1) · 보조 화면(39-12 고리 없앰) · 목차 그림 다시 찍음 // 요청사항38 마무리 (2026-12-16): 장면 그림 14장을 38 반영 화면(105쪽 · 2쪽 제목 · 멈/추/다 열기 줄 · 보조 화면 칸 · 학생 화면 세로 가운데)으로 다시 찍고 자리 값 다시 잼 (음성은 그대로) // 요청사항38 (2026-12-15): 교사 튜토리얼 다시 짬(38-7) · 학생 걸음 둘 뺌(38-8) · 학생 음성 다시 만듦 // 요청사항37 마무리 (2026-12-13): 장면 그림 20장을 SciFi 화면(웹앱 쪽 남색 무대 · 학생 화면 · 맨 위 바)으로 다시 찍고 자리 값 다시 잼 (음성은 그대로) // 요청사항36 (2026-12-13): 장면 그림 20장 다시 찍음(◀ ▶ 없음 · 새 버튼 모양 · 보조 화면 칸 이름 · 113쪽) · 그림에도 ?v= 를 붙임 · 자리 값 다시 잼 (음성은 그대로) // 요청사항36 (2026-12-13): 교사 튜토리얼 네 단계로 다시 짬(36-14) · 학생 「수사실 규칙」 새로고침 글(36-13) 음성 다시 만듦 // 요청사항34 (2026-12-09): 단서카드 묶음 · 학생 입장 장면 뺌 · 키 설명 한 번 · 도전 2 그림 // 요청사항33 (2026-12-08): ◀ ▶ · 교사 튜토리얼 음성 없앰(33-25) · 걸음 정리 // 30: 핵심 편 + 더 알아보기로 다시 짜고 음성 다시 만듦 (목소리는 28 과 같음)
const TUT_IMG = {
  // [파일, 원본 가로, 세로] · hot 의 r = 원본 픽셀 [왼, 위, 오른, 아래]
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
  mainqr: ["mainqr.webp", 1920, 1080], // 42-5: 2쪽 + 「학생 링크 · QR」 창이 열린 모습 (방 코드 0000)
};
// 29: 맨 위 바를 다시 잼 (「학생 링크 · QR」 하나, 「새 방」 = 방 코드 옆 새로고침 그림) · 39-15: 새방 = main2 의 새로고침 그림 (DOM 에서 잼)
const TUT_BAR = { 새방: [152, 12, 184, 44], 목차: [1357, 10, 1406, 45], 단서카드: [1420, 10, 1495, 46], "학생 링크 · QR": [1509, 10, 1612, 45], "보조 링크": [1626, 10, 1701, 45], 효과음: [1715, 10, 1818, 45], 전체화면: [1832, 10, 1904, 45] };
const TUT_SW = [1771, 19, 1805, 37]; // main2.webp 속 효과음 스위치 자리
// 40-1: 교사 튜토리얼 시작 = main2 한 장 위에 화살표 셋 + 설명 글 셋 (눌러 보게 하지 않음). [이름, 가리킬 곳(main2 픽셀), 글 상자 [왼 %, 폭 %], 글]
const TUT_NOTES = [
  ["새 방", TUT_BAR.새방, [2, 38], "다른 반 수업을 시작할 때만 누릅니다. 들어온 학생 번호와 낸 답이 모두 지워지고 방 코드가 바뀝니다."],
  ["목차", TUT_BAR.목차, [44, 30], "모든 쪽이 한눈에 보입니다. 쪽을 누르면 그 쪽으로 갑니다."],
  ["효과음", TUT_SW, [76, 22], "스위치로 효과음을 켜고 끕니다. 영상 소리는 그대로 납니다."],
];
const TUT_NOTE_TOP = 16; // 글 상자 위 끝 (화면 높이 %) · 화살표는 가리킬 곳 아래 끝에서 여기까지 · 맨 위 바 아래 쪽 그림은 어둡게 (글 상자 뒤 쪽 제목이 끊겨 보이지 않게)
const TUT_NOTE_HTML = `<div style="position:absolute;z-index:1;left:0;right:0;top:5.1%;bottom:0;background:rgba(4,9,18,.82);pointer-events:none"></div>` + TUT_NOTES.map(([n, r, [l, w], t]) => {
  const x = ((r[0] + r[2]) / 2 / 1920) * 100, b = (r[3] / 1080) * 100 + 0.3;
  return `<div style="position:absolute;z-index:2;left:${x}%;top:${b}%;height:${TUT_NOTE_TOP - b}%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none"><i style="border:solid transparent;border-width:0 .8cqw 1.2cqw;border-bottom-color:#36c8ff;filter:drop-shadow(0 0 .4cqw #36c8ff)"></i><u style="flex:1;width:.25cqw;background:#36c8ff"></u></div><div style="position:absolute;z-index:2;left:${l}%;top:${TUT_NOTE_TOP}%;width:${w}%;box-sizing:border-box;padding:.7cqw 1cqw;border:.15cqw solid #36c8ff;border-radius:.5cqw;background:#0b1626;color:#e8f2ff;font-size:1.1cqw;font-weight:700;line-height:1.5;text-align:left;pointer-events:none"><b style="display:block;margin-bottom:.2cqw;color:#36c8ff;font-size:1.2cqw;font-weight:900">${n}</b>${t}</div>`;
}).join("");
// 42-5: 그림 위 하늘색 화살표 + 끝에 이름 상자 (40-1 TUT_NOTE_HTML 과 같은 모양, 눌러 보게 하지 않음 · 창이 열린 그림이라 버튼이 어두워 이름을 적음). r = main 그림 픽셀, seg = 그 글 조각에서만 (tutMark 가 data-seg 로 숨김)
const tutArrow = (r, seg, name) => `<div data-seg="${seg}" hidden><div style="position:absolute;z-index:2;left:${((r[0] + r[2]) / 2 / 1920) * 100}%;top:${(r[3] / 1080) * 100 + 0.3}%;height:18%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none"><i style="border:solid transparent;border-width:0 .8cqw 1.2cqw;border-bottom-color:#36c8ff;filter:drop-shadow(0 0 .4cqw #36c8ff)"></i><u style="flex:1;width:.25cqw;background:#36c8ff"></u><b style="padding:.4cqw .8cqw;border:.15cqw solid #36c8ff;background:#0b1626;color:#36c8ff;font-size:1.2cqw;font-weight:900;white-space:nowrap">${name}</b></div></div>`;
const tutCard = (h, body) => `<h2>${h}</h2>${body}`;
const TUT_RULES = `<ul class="tut-no"><li><s>남의 번호로 입장</s></li><li><s>새로고침</s></li><li><s>뒤로 가기</s></li></ul>`;
const TUT_JOIN_NO = [643, 303, 770, 351]; // join.webp 의 5번 (38: 화면 가운데 아래로 내려와 「눌러 보세요」는 아래에서 · 위에 두면 붉은 경고 글을 가림)
const TUT_JOIN_GO = [112, 576, 195, 643]; // join.webp 의 「입장」 (39-1: 번호 버튼이 작아져 스크롤 없이 한 화면 · 40-20: 글이 커져 버튼이 커짐)
// 보조 화면 그림의 자리 (monoff · monoff2 = 번호 판을 내려 15번 딴짓 · 9번 제외 · 20번이 보이게 찍음. 20번을 제외하면 그 칸이 커져 판이 조금 올라감)
const TUT_MON = { prog: [468, 82, 586, 126], away: [596, 82, 781, 126], ans: [429, 208, 500, 238], n15: [567, 442, 659, 519], n9: [567, 355, 659, 432], n20: [465, 529, 557, 589], n20b: [465, 512, 557, 589], pend: [1084, 470, 1567, 500], sky: [83, 646, 304, 702], plan: [26, 722, 82, 755] }; // 42 끝 점검: mon 다섯 장을 같은 때 통째로 다시 찍어(스크롤 막대 없음, 수업 흐름 목록 끝까지) sky · plan 다시 잼 // 42-3: 수업 흐름 칸을 노란 화살표로 다시 찍어 sky · plan 다시 잼 (mon*.webp 다섯 장에 같은 칸을 붙임) // 38-7: sky = 수업 흐름 하늘색 칸, plan = 노란 화살표 「계획」(42-3)
// 29-36: 학생 튜토리얼 마지막 요약 한 장 (띄워 두고 학생이 들어오기를 기다림)
const TUT_SUM = `<div class="tut-sum"><div class="ts-list"><h2>수사실 입장 요약</h2><ol>
<li>QR을 찍거나 링크로 들어오기</li>
<li>자기 번호를 누르고 「입장」</li>
<li>하지 않을 것: 남의 번호, 새로고침, 뒤로가기</li>
<li>수사에 집중</li></ol></div><div class="ts-join" data-sumjoin></div></div>`;

// 학생 튜토리얼 (학생에게 하는 말)
const TUT_STUDENT = [
  { part: "학생 준비", img: "main2", hot: [{ r: TUT_BAR["학생 링크 · QR"], do: "qrReal", auto: "start" }], text: ["선생님이 학급 소통 공간에 미리 올려 주신 링크에 접속하거나 QR코드를 스캔하세요."] }, // 29-19 · 29-38: 지금 방의 실제 QR · 38-8: 「패드 꺼내기」 걸음을 합침 · 42-6: 링크 또는 QR · 42-7: auto "start" = 글이 나오고 1초 뒤 손가락이 눌러 QR을 띄운 채 말함
  { part: "학생 준비", img: "join", hot: [{ r: TUT_JOIN_NO, stage: "joinpick", pt: "below" }, { r: TUT_JOIN_GO, stage: "lobby" }], text: ["자기 번호를 눌러 보세요.", "이번에는 「입장」을 눌러 보세요.", "이 화면이 뜨면 잘 들어온 거예요. 수업이 시작되면 TV의 진행에 맞춰 패드 화면도 자동으로 바뀌어요."] }, // 29-20 · 30-6
  { part: "학생 준비", card: tutCard("수사실 규칙", `${TUT_RULES}<p>새로고침, 뒤로 가기, 접속 끊김: 수사실에서 나가게 돼요.<br>링크나 QR코드로 다시 접속해 「○○번으로 계속하기」나 자기 번호를 누르면 돌아와요.</p>`), text: ["남의 번호로 들어가지 마세요.", "새로고침이나 뒤로 가기를 누르거나 접속이 끊기면 수사실에서 나가게 돼요. 그럴 때는 링크나 QR코드로 다시 접속해 주세요.", "「○○번으로 계속하기」 버튼이나 자기 번호를 누르면 하던 곳으로 돌아올 수 있어요."] }, // 36-13 · 40-2: 접속이 끊긴 때도 (교사 튜토리얼에서 옮김) · 42-8: 링크나 QR코드로 다시 접속 (음성: 「○○번」 = 「자기 번호로」, 한 조각 18초라 두 조각으로)
  { part: "학생 준비", card: tutCard("수사에 집중", `<p>수사 중에 다른 화면에 들어가거나 패드를 덮으면<br>선생님 화면에 바로 나와요.</p>`), text: ["수사 중에 다른 화면에 들어가거나 패드를 덮으면 선생님 화면에 바로 나와요. 수사에 집중해 주세요."] }, // 28-15
  { part: "학생 준비", card: TUT_SUM, mute: true, text: [""] }, // 29-36: 음성 없음 · ▼ = 수사 개시
];
// 교사 튜토리얼 (38-7, 전: 30-12 핵심 편 + 더 알아보기): 시작 걸음(차례대로) + 고르는 화면(menu)의 버튼 셋(more = 이름) + 끝 카드(end). 진행 막대 · STEP = 시작 걸음, 고른 것 안에서는 그것의 걸음
// 30-11: 한 가지는 한 번만, 한 조각은 한두 문장, 이음말(「다음은」 등)과 화면에 보이는 것을 되풀이하는 말은 뺌
const TUT_P1_STU = [978, 545, 1620, 752]; // p1 의 「학생 튜토리얼」
// 38-7: 고르는 화면의 버튼 (이름 = 버튼 글, 40-1: 「메인 화면」을 빼고 둘). 고른 것을 다 보면 고르는 화면으로, 셋 다 보면 끝 카드로
const TUT_PARTS = [
  [
    "준비물",
    [
      // 42-1 · 42-2: 글 둘(인쇄 · 접어 나눠 주기)에 맞춰 움직임을 그 장면부터 (clueAt = { 글 조각: 움직임 장면 }, tutClue)
      { img: "main2", hot: [{ r: TUT_BAR.단서카드, do: "clue" }], clueAt: { 1: 0, 2: 4 }, text: ["준비물은 단서카드, 학생 패드, 보조 화면 세 가지입니다. 「단서카드」를 눌러 보세요.", "단서카드는 총 4종으로 한 면에 2쪽씩 배치되어 있습니다. 학생 수를 4로 나누어 올림한 수만큼 종류별로 양면 인쇄합니다(30명 기준 각 8매씩 총 32매).", "1쪽과 4쪽이 바깥으로 오도록 여러 장을 겹쳐 반으로 접은 뒤 바깥쪽부터 한 장씩 빼서 소책자로 만듭니다. 학생이 종류를 고르지 않도록 모둠별이나 앉은 줄 순서대로 나오게 하여 4종을 차례로 배부하면 가까이 앉은 학생들이 서로 다른 단서카드를 받을 수 있습니다."] },
      { img: "p1", on: { 1: "img:mainqr", 2: "img:p1" }, hot: [{ r: TUT_P1_STU, see: "", seg: [0, 2] }, { img: "mainqr", r: TUT_BAR["학생 링크 · QR"], see: "", seg: 1 }], over: tutArrow(TUT_BAR["학생 링크 · QR"], 1, "학생 링크 · QR"), text: ["수업 전에 학생에게 패드를 나눠 주고, 1쪽 「학생 튜토리얼」을 TV에 틀어 줍니다. 학생은 QR을 찍고 자기 번호로 들어옵니다.", "학생용 QR코드 외에도 접속 링크를 복사해 학급 소통 공간에 미리 올려 두면 학생들이 편리하게 접속할 수 있습니다.", "수업 전에 교사도 학생 튜토리얼을 한 번 보기를 추천합니다."] }, // 40-2: 접속이 끊긴 학생 글 · 번호 고르기 그림은 학생 튜토리얼로 옮김 · 42-5: 둘째 글 = 「학생 링크 · QR」 창 그림 위 화살표 (눌러 보게 하지 않음, 40-1 방식)
      // 보조 화면 띄우기 = TV와 모니터 그림(monitors) → 맨 위 바 「보조 링크」(main2) 한 장면. 누를 곳 자리는 main2 기준이라 걸음 그림 = main2, 첫 조각에서 monitors 로 바꿈
      { img: "main2", on: { 0: "img:monitors", 1: "img:main2" }, hot: [{ img: "monitors", r: [836, 176, 1524, 575], see: "보조 화면 (교사만 봄)", seg: 0 }, { r: TUT_BAR["보조 링크"], do: "monwin", tip: "보조 링크: 보조 화면을 새 창으로 엽니다.", due: 1 }], text: ["학생이 보는 TV에는 메인 화면을, 교사 모니터에는 보조 화면을 띄웁니다.", "「보조 링크」를 누르면 보조 화면이 새 창으로 열립니다. 그 창을 교사 모니터로 옮깁니다. 눌러 보세요."] },
    ],
  ],
  [
    "보조 화면",
    [
      // 38-7: 수업 흐름을 가장 먼저 (전: 더 알아보기 「수업 타이머」) · 이름표는 지난 구간 줄 위에 (노란 화살표가 가리키는 줄 · 「계획보다 N분 늦음」을 가리지 않게) · 42-3: 노란 선 → 노란 화살표, 그 이름표는 화살표 아래(lab "dn" = 기본 자리, 위는 하늘색 칸)
      { img: "mon", hot: [{ r: TUT_MON.sky, see: "하늘색 칸: 실제 수업 진행 위치", lab: "up" }, { r: TUT_MON.plan, see: "노란 화살표: 계획상 수업 진행 위치", lab: "dn" }], text: ["하늘색 칸은 실제 수업 진행 위치를, 노란 화살표는 계획상 수업 진행 위치를 나타냅니다.", "두 위치를 비교하여 수업이 계획보다 빠른지 늦은지 확인할 수 있습니다."] }, // 40-1: 클라이언트 글로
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
        text: ["「딴짓 · 제외」 탭을 눌러 보세요.", "딴짓: 학생이 수업 화면을 벗어나서 다른 사이트로 가거나 패드를 덮으면, 그 번호가 붉은 테두리와 「다른 화면」 딱지로 나옵니다.", "제외: 접속은 되어 있지만 수업에 참여할 수 없는 학생을 집계에서 제외하는 기능입니다. 예를 들어 수업 도중 조퇴한 학생에게 사용합니다. 해당 학생을 제외하면 참여 현황에 집계되지 않아 응답을 기다리지 않고 수업을 진행할 수 있습니다.", "20번을 눌러 제외해 보세요.", "한 번 더 누르면 제외가 취소됩니다. 20번을 다시 눌러 보세요."],
      },
    ],
  ],
];

const TUT = {
  teacher: {
    title: "교사 튜토리얼",
    tag: "TUTORIAL",
    who: "안내",
    steps: [
      // 40-1: 시작 = 그림 한 장 위에 새 방 · 목차 · 효과음 설명 (전: 전체화면 · 목차 · 효과음 · 새 방을 차례로 눌러 보기, 38-7 · 39-15)
      { part: "시작", img: "main2", hot: TUT_NOTES.map(([, r]) => ({ r, see: "" })), over: TUT_NOTE_HTML, text: ["맨 위 바에서 알아 둘 세 곳입니다."] },
      { part: "준비물 · 보조 화면", menu: true, card: tutCard("교사 튜토리얼", `<div class="tut-more" style="grid-template-columns:repeat(2, 1fr);width:47%">${TUT_PARTS.map(([n]) => `<button type="button" class="tut-mi" data-more="${n}">${n}</button>`).join("")}</div>`), text: ["「준비물」, 「보조 화면」을 하나씩 골라 보세요. 고른 것을 보고 이 화면으로 돌아옵니다."] },
      { part: "끝", end: true, card: tutCard("교사 튜토리얼 끝", `<p>전체 사용 설명서: 1쪽 「? 사용 안내」</p>`), go: [["나가기", "close"]], /* 40-1: 「학생 튜토리얼로」 뺌 */ text: ["교사 튜토리얼을 마칩니다. 전체 사용 설명서는 1쪽 「? 사용 안내」에 있습니다."] },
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
const tutSpeech = (t) => t.replace(/[「」]/g, "").replace(/▶/g, "오른쪽 화살표").replace(/▼/g, "아래 화살표").replace(/(\d+)~(\d+)번/g, "$1번부터 $2번").replace(/(^|\D)0명/g, "$1영 명").replace(/ · /g, ", ").replace(/○○번으로/g, "자기 번호로"); // 42-8: 「○○번으로 계속하기」 = 「자기 번호로 계속하기」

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
const tutAllSeen = () => new Set(TUT[tut.kind].steps.map((x) => x.more).filter(Boolean)).size <= tut.seen.size; // 38-7: 고르는 버튼을 다 봄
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
  tut = { kind, i: 0, h: 0, seg: 0, audio: new Audio(), seen: new Set(), sid: 0 }; // sid = 지금 글 조각 번호표 (42-7: 넘긴 뒤 옛 타이머가 또 넘기지 않게)
  box.addEventListener("click", tutClick);
  window.addEventListener("keydown", tutKey, true);
  tutRender();
}
function tutClose() {
  if (!tut) return;
  tut.audio.pause();
  clearInterval(tut.tw);
  clearTimeout(tut.fxT);
  clearTimeout(tut.autoT); // 42-7: 닫은 뒤 저절로 넘김 · 손가락 · 단서카드 움직임이 남지 않게
  clearTimeout(tut.tapT);
  clearTimeout(tut.clueT);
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
  clearTimeout(tut.clueT);
  if (typeof joinCountStop === "function") joinCountStop("tutCount");
  let stage;
  if (s.card) stage = `<div class="tut-card${s.fx ? " fx-" + s.fx : ""}">${s.card}${tutGos(s).length ? `<div class="tut-gos">${tutGos(s).map(([n, to]) => `<button class="tut-go" data-go data-to="${to}" disabled>${n}</button>`).join("")}</div>` : ""}</div>`;
  else {
    const [f, W, H] = TUT_IMG[s.img];
    stage = `<img class="tut-img" src="./media/tutorial/${f}?v=${TUT_VER}" alt="">${hot
      .map((h, k) =>
        h.sel
          ? ""
          : "see" in h
            ? `<div class="tut-see" data-k="${k}" style="${tutPct(h.r, ...TUT_IMG[h.img || s.img].slice(1))}">${h.see ? `<span class="tut-lab${h.lab ? " " + h.lab : (h.r[3] - h.r[1]) / H > 0.3 ? " in" : h.up || h.r[3] / H > 0.8 ? " up" : ""}${h.r[0] / W > 0.6 ? " rt" : ""}">${escapeHtml(h.see)}</span>` : ""}</div>`
            : `<button class="tut-hot${h.arrow ? " arrow" : ""}${h.txt ? " tx" : ""}" data-h="${k}" style="${tutPct(h.r, W, H)}" aria-label="여기를 누르세요">${h.arrow ? "▶" : h.txt ? `<span>${escapeHtml(h.txt)}</span>` : ""}</button>`
      )
      .join("")}${s.over || ""}<div class="tut-point" hidden><i></i><u></u><b>눌러 보세요</b></div><div class="tut-pop" hidden></div><div class="tut-big" hidden></div><i class="tut-tap"></i>`; // 42-7: tut-tap = 저절로 누르는 손가락
  }
  // 38-7: MISSION · 단계 표기를 뺌. 진행 막대 = 시작 걸음, 고른 것 안에서는 그것의 걸음 (고르는 화면 · 끝 카드 = 다 지난 것으로)
  const bar = s.more ? steps.filter((x) => x.more === s.more) : tutCore(steps);
  const at = bar.indexOf(s);
  box.innerHTML = `<div class="tut-box" aria-label="${title}">
  <div class="tut-head"><span class="tut-ms">${TUT[tut.kind].tag}</span><span class="tut-part">${escapeHtml(s.part)}</span><span class="tut-no-step">${at < 0 ? "" : `STEP ${String(at + 1).padStart(2, "0")} / ${bar.length}`}</span></div>
  <div class="tut-pg">${bar.map((x, k) => `<button type="button" class="tut-sq ${at < 0 || k < at ? "d" : k === at ? "c" : ""}" data-j="${steps.indexOf(x)}" title="${k + 1}. ${escapeHtml(x.part)}" aria-label="${k + 1}번째 장면으로"></button>`).join("")}</div>
  <div class="tut-stage">${stage}${tutAuto() ? `<p class="tut-pz" hidden>멈춤 · 화면을 누르면 이어 갑니다</p>` : ""}</div>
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
  tutAutoStop();
  const id = ++tut.sid;
  tut.autoMs = null;
  tut.paused = false;
  document.querySelector("#tut .tut-pz")?.setAttribute("hidden", "");
  if (s.on?.[n]) tutStage(s.on[n].slice(4)); // "img:키" = 그 조각에서 그림을 바꿈
  if (s.clueAt?.[n] != null) tutClue(s.clueAt[n], true); // 42-2: 글에 맞는 움직임 장면부터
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
    tut.tw = setInterval(() => tut.paused || (++c >= text.length ? fin() : (p.textContent = text.slice(0, c))), ms); // 42-7: 멈춤 = 글도 멈춤
  };
  const a = tut.audio;
  a.pause();
  tutMark();
  const hs = tutCur();
  if (tutAuto() && hs !== undefined && s.hot[hs].auto === "start") tut.tapT = setTimeout(() => tutAutoTap(id, hs), 1000); // 42-7: 글과 함께 보여 줄 곳(QR)은 먼저 누름
  if (s.mute || !text) return fin(), tutAutoArm(id, 6000); // 42-7: 음성 없는 요약 카드 = 6초
  if (!tutVoiceOn() || tut.kind === "teacher") return start(40), tutAutoArm(id, tutReadMs(text)); // 33-25: 교사 튜토리얼은 음성 없음 (저절로 넘기지 않음, tutAutoArm 이 거름)
  if (tutFast()) fin();
  let go = false;
  const t0 = setTimeout(() => !go && ((go = true), start(45)), 800);
  a.onloadedmetadata = () => {
    if (go) return;
    go = true;
    clearTimeout(t0);
    start(Math.max(20, Math.min(110, (a.duration * 900) / text.length)));
  };
  tut.aid = id;
  a.onended = () => tutAutoArm(id, 1000); // 42-7: 음성 끝 1초 뒤
  a.onerror = () => tutAutoArm(id, tutReadMs(text));
  a.src = `./media/tutorial/v/${s.v}-${n}.mp3?v=${TUT_VER}`;
  a.play().catch(() => tutAutoArm(id, tutReadMs(text))); // 소리가 막혀도 튜토리얼은 그대로 (42-7: 글 길이 시간으로 넘김)
}
// 42-7: 학생 튜토리얼 = 저절로 넘김 (음성 끝 1초 뒤 · 음성을 끄면 글자당 0.12초, 3초 이상 · 음성 없는 요약 카드 6초). 누를 곳(번호 · 「입장」 · QR)은 손가락이 눌러 줌
// 화면을 누르면 멈춤 · 다시 누르면 이어 감. 키 · ◀ ▶ 로 손으로 넘기는 것은 그대로. 「브리핑 시작」 · 「수사 시작」 카드는 교사가 누름. 교사 튜토리얼은 손으로만
const tutAuto = () => tut?.kind === "student";
const tutReadMs = (t) => Math.max(3000, t.length * 120);
function tutAutoStop() {
  clearTimeout(tut.autoT);
  clearTimeout(tut.tapT);
  document.querySelector("#tut .tut-tap")?.classList.remove("on", "tap");
}
// ms 뒤 다음으로 (누를 차례인 곳이 있으면 그곳을 누름). id 가 지금 글 조각이 아니면(이미 넘김) 아무것도 안 함
function tutAutoArm(id, ms) {
  if (!tutAuto() || id !== tut.sid) return;
  tut.autoMs = ms;
  clearTimeout(tut.autoT);
  if (tut.paused) return;
  tut.autoT = setTimeout(() => {
    if (!tut || id !== tut.sid || tut.paused) return;
    const s = tutStep();
    const k = tutCur();
    if (k !== undefined) return tutAutoTap(id, k, true);
    if (s.go && tut.seg >= s.text.length - 1) return; // 「…시작」 버튼 = 교사가 누름
    tutNext();
  }, ms);
}
// 손가락이 그곳에 가서 0.7초 뒤 누름. after = 누른 뒤 더 나올 글이 없으면 3초 머물고 넘김 (글과 함께 먼저 누른 곳은 음성 끝에서 넘어감)
function tutAutoTap(id, k, after) {
  if (!tut || id !== tut.sid || tut.paused) return;
  const f = document.querySelector("#tut .tut-tap");
  const p = tutHotPct(tutStep().hot[k]);
  if (!f || !p) return;
  f.style.left = `${(p.l + p.r) / 2}%`;
  f.style.top = `${(p.t + p.b) / 2}%`;
  f.classList.add("on");
  const ok = () => tut && id === tut.sid && !tut.paused;
  tut.tapT = setTimeout(() => {
    if (!ok()) return;
    f.classList.add("tap");
    tut.tapT = setTimeout(() => {
      if (!ok()) return;
      f.classList.remove("on", "tap");
      document.querySelector(`#tut [data-h="${k}"]`)?.click();
      if (after && tut?.sid === id) tutAutoArm(id, 3000); // 누른 뒤 새 글 조각이 시작되지 않음
    }, 250);
  }, 700);
}
// 화면을 누르면 멈춤 · 다시 누르면 이어 감
function tutPause() {
  tut.paused = !tut.paused;
  document.querySelector("#tut .tut-pz")?.toggleAttribute("hidden", !tut.paused);
  const a = tut.audio;
  if (tut.paused) return clearTimeout(tut.autoT), clearTimeout(tut.tapT), document.querySelector("#tut .tut-tap")?.classList.remove("on", "tap"), a.pause();
  if (tut.aid === tut.sid && tutVoiceOn() && a.currentTime > 0 && !a.ended) return a.play().catch(() => tutAutoArm(tut.sid, 1000)); // 음성이 끝나면 onended 가 넘김
  tutAutoArm(tut.sid, tut.autoMs ?? 1000);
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
    el.hidden = (h.seg !== undefined && ![].concat(h.seg).includes(tut.seg)) || (h.after !== undefined && tut.h < h.after); // 42-5: seg = 번호 또는 [번호, …]
  });
  document.querySelectorAll("#tut [data-seg]").forEach((el) => (el.hidden = Number(el.dataset.seg) !== tut.seg)); // 42-5: 그 글 조각에서만 보이는 화살표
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
const TUT_FRONT = "./media/tutorial/clue-front.webp";
// 42-1 · 42-2: 단서카드 설명 = 움직임 (인쇄 창에서 매수 8 → 「인쇄」 → 2쪽 · 3쪽 면 → 여러 장 겹침 → 한꺼번에 반으로 접힘(1쪽 · 4쪽 바깥) → 바깥쪽부터 한 장씩 「학생에게」) + 할 일 네 줄
// 장면 = .p0 ~ .p9 (TUT_CLUE_AT = 장면 시작 ms), 10초 뒤 2초 쉬고 처음부터. 누르는 곳 = 손가락 표시. 지금 장면의 할 일 줄이 빛남 (css .tclue) (전 38-7 · 34-4: 출력본 첫 장 + 접은 묶음에서 빠지는 모습만)
const TUT_BACK = "./media/tutorial/clue-back.webp"; // 42-2: 출력본 둘째 쪽 = 2쪽 | 3쪽 면 (clue-cards.pdf 2쪽)
const TUT_CLUE_AT = [0, 900, 1700, 2400, 3000, 4300, 5500, 6800, 7500, 8700];
const TUT_CLUE_END = 10000;
const TUT_CLUE = `<div class="tclue"><div class="tc-sc">${[3, 2, 1].map((k) => `<i class="tc-u tc-u${k}"></i>`).join("")}<div class="tc-sh"><i class="tc-l" style="background-image:url('${TUT_BACK}')"><b class="tc-pg">2쪽</b></i><i class="tc-r" style="background-image:url('${TUT_BACK}')"><b class="tc-pg">3쪽</b></i><i class="tc-cv" style="background-image:url('${TUT_FRONT}')"><b class="tc-pg">1쪽</b></i></div>
<div class="tc-bk">${[0.9, 0.35, 1.2, 0.6, 1.5].map((w, k) => `<i class="tc-in" style="right:-${w}cqw;top:${(k % 3) * 0.12}cqw"></i>`).join("")}<i class="tc-o" style="background-image:url('${TUT_FRONT}')"></i><i class="tc-o tc-o2" style="background-image:url('${TUT_FRONT}')"></i><i class="tc-o tc-o1" style="background-image:url('${TUT_FRONT}')"><b class="tc-pg">1쪽 · 뒷면 4쪽</b></i></div><span class="tc-to">학생에게</span>
<div class="tc-pr"><p class="tc-hd"><b>인쇄</b><span>용지 <em class="tc-sw"><i>4</i><i>32</i></em>장</span></p><p><span>프린터</span><em>교실 프린터</em></p><p><span>매수</span><em class="tc-n"><i>1</i><i>8</i><u class="tc-tap"></u></em></p><p><span>양면</span><em>양면 인쇄</em></p><p class="tc-bt"><em>취소</em><em class="tc-go">인쇄<u class="tc-tap"></u></em></p></div></div>
<ol class="tc-do"><li>4종을 종류마다 학생 수 ÷ 4(올림) 매씩 양면 인쇄</li><li>1쪽과 4쪽이 바깥으로 오게 여러 장 겹쳐 반으로 접기</li><li>바깥쪽부터 한 장씩 빼서 소책자로</li><li>모둠이나 줄 순서대로 4종을 차례로 배부</li></ol></div><small>연습이라 인쇄되지 않습니다.</small>`;
// k 장면으로 (jump = 움직임 없이 바로, 처음으로 돌아갈 때 · 글이 바뀔 때). 타이머는 걸음 · 닫기마다 tutRender · tutClose 가 지움
function tutClue(k, jump) {
  clearTimeout(tut.clueT);
  const el = document.querySelector("#tut .tclue");
  if (!el) return;
  el.className = "tclue" + (jump ? " rs" : "") + TUT_CLUE_AT.slice(0, k + 1).map((_, i) => ` p${i}`).join("");
  if (jump) void el.offsetWidth, el.classList.remove("rs");
  const nx = k + 1;
  tut.clueT = setTimeout(() => (nx < TUT_CLUE_AT.length ? tutClue(nx) : tutClue(0, true)), (nx < TUT_CLUE_AT.length ? TUT_CLUE_AT[nx] : TUT_CLUE_END + 2000) - TUT_CLUE_AT[k]);
}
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
  if (h.do === "clue") tutBig(TUT_CLUE, "wide"); // 38-7: 인쇄 · 접기 · 나눠 주기를 한 화면에 (「프린트」는 눌러 보게 하지 않음)
  else if (h.do === "qrReal") tutBig(tutQrHtml(true), "qrbox");
  else if (h.do === "monwin") tutBig(`<div class="tut-win"><div class="tw-bar"><i></i><i></i><i></i><span>보조 화면 · 새 창</span></div><img src="./media/tutorial/mon.webp?v=${TUT_VER}" alt="보조 화면"></div><small>연습이라 창은 열리지 않습니다.</small>`, "win"); // 29-24
  if (h.stage) document.querySelector("#tut .tut-big")?.setAttribute("hidden", "");
}
function tutClick(e) {
  const b = e.target.closest("button,[data-h]");
  if (!b) {
    if (e.target.closest(".tut-dlg")) tut.full?.(); // 대화창 = 글을 바로 다 보여 줌
    else if (tutAuto() && e.target.closest(".tut-stage")) tutPause(); // 42-7: 화면 = 멈춤 · 이어 감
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
    return tutSay(tut.seg); // 42-7: 그 글을 음성 켬 · 끔에 맞춰 다시 (넘기는 시간도 다시 셈)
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
  if (clicks.indexOf(k) < tut.h) return;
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
