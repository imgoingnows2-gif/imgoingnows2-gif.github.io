// =====================================================================
// deck.js · 교사용 슬라이드 뷰어 (PDF 50쪽 + 추가 슬라이드 2장 + html 자리 4개 + 영상 칸 1개 = 50칸, 39·44·50쪽과 추가_02 제외, 끝에 추가 49-1·49-2)
// - 순서: PDF 1∼16 → 추가 16-1 → PDF 17∼18 → 추가 18-1·18-2·18-3 → PDF 19 → 추가 19-1 → PDF 21∼25 → ①활동 1 → PDF 27∼35 → 추가 35-1 → PDF 36∼38 → 추가 38-1·38-2 → PDF 40∼41 → ②활동 2(42 대신) → PDF 43 → ③활동 3(45∼48 대신) → CCTV 풀버전 → ④멈.추.다 복사본 → PDF 49 → 49-1·49-2
// - 22·23·24쪽(3·2·1)은 아래에서 위로 등장(0.4초) 후 0.5초, 25쪽(START)은 1초 머물고 자동으로 넘어감, 25쪽 뒤에는 확인 창 없이 바로 ①
// - Rev.1: 주소를 열면 방이 바로 만들어짐(phase "ready", 같은 PC 에 저장된 방이 살아 있으면 재사용). 학생은 미리 QR 로 들어와도
//   ① 자리에 도착하기 전까지 "선생님 화면을 보세요" 대기 화면만 보고, ① 도착 시 수사실 입장(번호 선택)이 열림. 상단 바 "새 방" 으로 방을 바꿀 수 있음
// - ①: 도착 즉시 활동 1 교사 화면 (첫 단계 "pick" = 학생 선택 확인 → 전원 시작)
// - ②③: 도착 즉시 해당 활동으로 자동 전환 (교사·학생 화면 모두)
// - html 자리에서 슬라이드로 나가면 학생 화면은 "선생님 화면을 보세요" 대기(phase = waiting), 다음 자리 도착 시 해제
// - html 자리 출입은 상단 바 버튼 + 확인 창, 자리 안에서는 좌우 버튼·키보드 넘김 없음
// - 주소를 열면 항상 PDF 1쪽부터 (마지막 위치를 기억하지 않음)
// - Rev.1: 상단 바에 "학생 링크"(입장 주소 복사)·"보조 링크"(두 번째 모니터용 보조 화면 주소 복사) 버튼, 22∼25쪽·49-2쪽 효과음(sound.js)
// =====================================================================

// 요청사항16 16-1 (2026-11-14): 웹앱의 단계 하나 = 쪽 하나. 활동 3(예전 63쪽 한 쪽)은 도전별 단계 쪽 25개, 재수사(예전 61쪽)는 3개
// 단계 쪽 이름 = "app3:도전:단계" · "app3:clear" · "app2:start|watch|input" (slotOf = 원래 칸 이름 app3 · app2)
// 단계 목록은 teacher.js case3Steps 와 같아야 함 (도전 1 = 시작 · 핵심 · 영상, 도전 2 = 핵심, 도전 3 = 시작 · 실제 상황 · 핵심 · 적용 · 영상)
const APP3_STEPS = {
  1: ["intro", "start", "stop", "chu", "da", "reflect", "core", "video"],
  2: ["intro", "stop", "chu", "da", "reflect", "core"],
  3: ["intro", "start", "stop", "reflect", "real", "chu", "da", "core", "wrap", "video"] // 요청사항21 21-14 (2026-11-17): 결과 돌아보기를 멈 바로 뒤로 (88쪽)
};
const APP3_NAME = { intro: "소개", start: "시작", stop: "멈", real: "실제 상황", chu: "추", da: "다", reflect: "결과 돌아보기", core: "핵심", wrap: "적용", video: "영상", clear: "모든 도전 완료" };
const DECK_ORDER = [
  // 2026-11-06 Rev.2 쪽 배치 (Data/요청사항_메인.md): 전체 64쪽 (19번 ② 알고리즘 설정 칸 추가). 번호 = 이 목록의 차례
  // 2026-11-07 요청사항2_메인 29~35번: 활동 2 앞 슬라이드·영상 순서를 바꿔 전체 68쪽
  "0a", // 빈 쪽: 교사용 안내사항 페이지 자리 (14번). 내용은 나중에
  1, 2, 3, 13, 14, 15, // 1∼15 · 요청사항38 38-10 (2026-12-15): 4∼12 는 3(4쪽) 안의 장면으로 (DECK_SCENES) → 4∼13쪽이 한 쪽
  // 요청사항19 19-14 (2026-11-15): 17-17 의 새 쪽 2개(t16a · t16b, 이미지_47 · 48)를 지움 → 전체 100쪽
  // 요청사항19 19-18 (2026-11-15): 주의사항과 약속 다섯 쪽(18 · t20a · 18a · 18b · 18c)을 16쪽 뉴스 기사(15) 바로 뒤로, 그다음 단서카드 안내 세 쪽(16 · 16b · 16a)
  "t17a", // 요청사항20 20-10 (2026-11-15): 16쪽 뉴스 기사 뒤 새 쪽 「탈출 조건 안내」 (Data/이미지_57)
  18, // 17(패드 사용 시 주의할 점)은 아래 25b 뒤로 옮김 (3번)
  "t20a", // 요청사항17 17-18: SYSTEM NOTICE 와 음성 기록 약속 사이 새 쪽 (슬라이드 제공 예정)
  "18a", "18b", "18c", // 추가 슬라이드 (SLIDE_EXTRA): 18쪽 뒤 「음성 기록 약속」·「지킬 수 있습니까?」·녹음 (Data/이미지_04·05·07, 2026-11-04)
  16,
  "16b", // 16쪽 사본 (2번): 01 칸 네온 테두리 자리. 01 칸 확대 전환은 16쪽에서 이 사본으로 옮김
  "16a", // 추가 슬라이드 (SLIDE_EXTRA): 01 상자를 확대해 이어지는 「단서카드의 단서 보고 사건 추리하기」 (Data/이미지_06, 2026-11-04)
  19, "19a", // 19쪽 = 단서카드 지급 새 그림(Data/이미지_09), 뒤에 「카운트다운이 끝나면 단서카드 2쪽을 펼치고…」(이미지_11) (2026-11-04)
  // "19b"(이미지_10 「시작!」)와 PDF 20쪽(「주어진 시간 내에… 추리하여 써 보세요」)은 2026-11-04 사용자 요청으로 뷰어에서 제외 (그림은 작업용 파일함으로 옮김)
  21, 22, 23, 24, 25,
  "25a", // 1분 초시계 (Data/이미지_12_1∼3, 2026-11-04). START 1초 뒤 저절로 넘어와 바로 시작
  "16c", // 16쪽 사본 2 (5번): 02 칸 네온 테두리 자리
  "25b", // Data/이미지_13 「단서카드의 2쪽을 모두 정리했다면 이제 패드를 켜고 영상 수사를 시작하겠습니다」 (6번)
  17, // 패드 사용 시 주의할 점 (3번: 이미지_13 바로 뒤로 옮김)
  "25c", // Data/이미지_14 「영상은 딱 4개까지만…」 (6번)
  "app1a", // 2026-11-10 요청사항7 7-1: 36쪽 ① 첫 영상 고르기 = 웹앱 쪽 (가운데 = 이미지_15 「첫 번째로 살펴볼 영상을 선택하세요」 slide-25d). 「전원 시작」을 누르면 37쪽으로
  "t39a", // 요청사항27 27-1 (2026-11-30): 39쪽 그림 「02 영상 수사 시작」(Data/이미지_16 · slide-app1) = 「전원 시작」 뒤 메인 화면에만 있는 그림 쪽 (학생 패드는 고른 영상 재생 그대로) → 전체 102쪽
  "app1", // 40쪽 ① 활동 1 · 1차 수사 (가운데 「02 영상 수사 시작」은 27-1 로 앞 쪽 t39a 로 옮김)
  27, 28, // 27 = 활동 종료(그대로), 28 = Data/이미지_17 「추리 결과를 발표해 주세요 · 발표 방식」으로 교체 (7번)
  30, 29, // 탈출 실패 → 네 가지 시선 (8번: 순서 바꿈)
  "t41a", // 요청사항17 17-21: 네 가지 시선과 「멈추고 내 생각 확인하기」 사이 「함정」 새 쪽 (▶ 빛남) · 요청사항19 19-2: 그림 = Data/이미지_55
  "29a", // Data/이미지_18 「멈추고 내 생각 확인하기」 (12번)
  34, // Data/이미지_19 이유 네 줄 한 장으로 교체 (9번). 한 줄씩 늘던 31∼33 은 뷰어에서 뺌 (그림은 작업용 파일함으로)
  "35a", // 추가 슬라이드 (SLIDE_EXTRA): 「진짜 미션」 (Data/이미지_02.png, 2026-11-04)
  36, // 「02. 확증편향 알아보기」
  37, // Data/이미지_21 「사람은 처음 가진 생각을 잘 안 바꾸려 한다」(LIFE 하트 2개)로 교체 (29번)
  "37a", "37b", // Data/이미지_22 「보고 싶은 것만 보고…」 · 이미지_23 「이런 현상을 뭐라고 할까?」 (29번)
  38, // 「확증편향」 뜻: 지직거림 + 경고음 + 「영상으로 알아보기」 버튼 (30번)
  // 요청사항33 33-6 (2026-12-08): t54a(32-2)는 두 번째 영상(40a) 앞으로 옮김
  "36a", // 유튜브 영상 칸 0:25~2:13 (30번 · 요청사항7 7-6) — SLIDE_YT
  "t55a", // 요청사항34 34-9 (2026-12-09): t54b(이미지_85 「첫 번째 정답 획득!」)를 지우고 그 자리에 「진짜 미션」 + CLEAR 도장 · 35-1: 끝 모습 Data/이미지_101 (SLIDE_LAYERS) // 전: 요청사항32 32-1 t54b
  // 2026-11-10 요청사항7 7-7: 49 → 50 영상 → 51 영상(예전 52쪽) → 52 질문(예전 51쪽) → 53 멈추다
  // 요청사항21 21-19 · 21-20 (2026-11-17): 55쪽(t54a)을 지우고 차례를 36a(영상) → 38c → t52a → 40a(영상)로 → 전체 100쪽
  // 요청사항25 25-7 (2026-11-22): 54쪽 · 55쪽 맞바꿈 → 53쪽 영상, 54쪽 38a, 55쪽 38c, 56쪽 영상(40a)
  // 요청사항23 23-12 (2026-11-19): t52a 「확증편향에 갇혔는지 알아차리기 어려운데 어떻게 하나요?」(19-32)를 지우고, 그 자리에 38a 「알고리즘과 여론도…」를 옮김 (② 알고리즘 설정 뒤 → 여기) → 전체 99쪽
  // 요청사항33 33-7 (2026-12-08): 38a 「알고리즘과 여론도 확증편향을 더 강화한다」 지움 (그림은 Project_Rev.20에서 뺀 파일/)
  "t54a", // 요청사항32 32-2 · 33-6: 「확증편향의 위험성과 극복 방법을 영상을 통해 자세히 알아봅시다.」 = 두 번째 영상(40a) 바로 앞 (「영상으로 알아보기」)
  "40a", // 유튜브 영상 칸 3:03~3:41 (31번)
  "38c", // 요청사항13 13-14: 「확증편향을 알아차리지 못하면?」 · 33-8: 두 번째 영상(40a) 바로 뒤로 · 33-16: 그림 = Data/이미지_93
  "38d", // Data/이미지_24 「확증편향에서 벗어나기 위해서는 어떻게 해야 할까?」 (31번). 다음 쪽이 영상이 아니므로 ▶ 는 보통 모양
  "t57c", "t57d", // 요청사항24 24-3 (2026-11-19): 57쪽 바로 뒤 새 쪽 2개 (Data/이미지_73 「뒤집어서 생각하고…」, 이미지_74 「하지만 확증편향에 빠져 있을 땐…」) → 전체 101쪽
  "t62a", // 요청사항33 33-9 (2026-12-08): Data/이미지_90 「심지어 스스로가 확증편향에 빠질 리 없다고 생각합니다.」
  "t57a", // 요청사항17 17-24 새 쪽 · 33-10: 그림 = Data/이미지_91 「확증편향 인지하기」 · 33-12: t57b(탐정 소녀)를 지워 ▶ 옆 「스킬 획득하기」는 이 쪽으로
  "t63a", // 요청사항38 38-21 (2026-12-15): 「스스로가 확증편향에 빠졌는지 인지하기 위한 3가지 전략을 소개합니다!」 새 SciFi 쪽 (sx-pages-3.js)
  40, // 「멈추다」 (32번)
  "40c", // Data/이미지_25 「멈·추·다 전략」 (33번)
  "t65b", "t65a", // 요청사항38 38-22 (2026-12-15): t65b(「추천 영상밖에…」)를 앞으로 → 40c → t65b → t65a → 40d // 요청사항34 34-2 (2026-12-09): Data/이미지_95 「처음으로 볼 영상을 선택했던 순간…」, 이미지_96 「그 이후에는 어떤 영상들이 추천되었나요?」
  // 요청사항13 13-16: 「알고리즘과 여론도…」(38a)를 알고리즘 끄기 영상(40b) 뒤 · ② 알고리즘 설정 앞으로 옮김
  "40d", // Data/이미지_26 「알고리즘에 갇혀서 추가 정보가 안 나왔어요!」 + 「영상으로 알아보기」 (34번)
  "40b", // 유튜브 영상 칸 3:58~6:13: 알고리즘 끄는 법을 큰 화면으로 (34번 · 19번)
  "app2a", // ② 알고리즘 설정 (가운데 이미지_27 스틸컷, 학생: 활동 1 마지막 화면 + 설정 → 기록 사용 중지 → 기다림 안내)
  "t68a", // 요청사항34 34-2: Data/이미지_97 「이제 다양한 정보를 살펴볼 수 있게 되었습니다. 하지만 어떤 정보를 살펴볼지는 여전히 여러분의 선택입니다.」 (학생 화면은 41 처럼 기다림 그대로)
  41, // MISSION 02 「콩이 사건 다시 조사하기」 (35번 답변: 알고리즘 설정 뒤 · 재수사 앞. 학생 화면은 기다림 안내 그대로)
  // 요청사항20 20-6 (2026-11-15): 「② 재수사 시작 전」(app2:start) 쪽을 지움. 66쪽 MISSION 02 의 ▶(옆 설명 「재수사 시작하기」)로 바로 재수사
  "app2:watch", "app2:input", // ② 재수사 (16-1: 재수사 · 재수사 결과 입력 두 쪽)
  43, // 44쪽("확증편향을 강화시키는 요인들")은 2026-10-11 의뢰인 요청으로 뷰어에서 제외 (파일은 유지)
  "a3pre", // 요청사항36 36-25 (2026-12-13): 활동 3 소개 뒤 「멈·추·다 전략을 실제 상황에 적용해 봅시다.」 + 도전 셋 예고 (학생 패드 기다림)
  ...Object.entries(APP3_STEPS).flatMap(([n, steps]) => [`ch${n}pre`, ...steps.map((p) => `app3:${n}:${p}`)]), // ③ 활동 3 (16-1: 도전별 단계 쪽) · 36-25: 도전마다 소개 앞 첫 쪽 chNpre (슬라이드 = 학생 패드 기다림)
  "app3:clear", // ③ 모든 도전 완료
  "cctv", // 영상 칸: CCTV 풀버전 (SLIDE_VIDEO.cctv)
  "t98a", "t98b", // 요청사항34 34-2: Data/이미지_98 「여러분이 수사하면서 본 정보가 모두 거짓이었나요?」, 이미지_100 「…일상에서 접하는 정보의 진실을 이렇게 쉽게 확인할 수 있을까요?」
  "app4", // 활동 3 뒤 멈.추.다 복사본 (CCTV 뒤)
  "t100a", "t100b", // 요청사항43 43-6 · 43-7 (2026-12-18): 101쪽 「진짜 미션」 두 상자 CLEAR 도장 · 102쪽 「같은 결론이라고 진실인 것은 아님」 (sx-pages-4.js) → 전체 107쪽
  "classdiff", // 요청사항36 36-28: 「우리 반은 이렇게 달라졌습니다」 (학생 답 집계 막대 · teacher.js classDiffMarkup · 학생 패드 기다림)
  35, // Data/이미지_20 「MISSION RESULT · 경고가 해제되었습니다!」로 교체 (10번). 2026-11-07 요청사항3 49-1번: 옛 44쪽 → ④ 뒤 · 콩이 사진(66쪽) 앞으로 옮김 (65쪽)
  49, // 50쪽("느낀점..쓰는 시간?!" 메모)은 2026-10-11 의뢰인 요청으로 뷰어에서 제외 (파일은 유지)
  "49a", "49b" // 추가 슬라이드: 정리(나의 느낀 점 작성) → MISSION CLEAR
];
const APP_SLOTS = {
  // 2026-11-10 요청사항7 7-1: 활동 1 = 첫 영상 고르기(app1a, 36쪽) + 1차 수사(app1, 37쪽). 둘 다 case 0. 학생 화면은 phase 로 정해짐 (pick → activity1)
  app1a: { label: "① 첫 영상 고르기", cases: [0], start: { current_case: 0, phase: "pick" } },
  app1: { label: "① 활동 1", cases: [0], start: { current_case: 0, phase: "activity1" } }, // 요청사항20 20-16: 도착하면 방의 표시 = 이 쪽의 값 (1차 수사)
  // 19번 · 활동 2 = 알고리즘 설정(app2a) + 재수사(app2). 둘 다 활동 2(case 4)이고, 처음 도착하면 phase "algo". 재수사는 교사 「재수사 시작하기」로 phase "activity2"
  app2a: { label: "② 알고리즘 설정", cases: [4], start: { current_case: 4, phase: "algo" } },
  app4: { label: "④ 멈.추.다 (CCTV 뒤)", cases: [5], start: { current_case: 5, phase: "activity4" } }
};
// 요청사항16 16-1: 단계 쪽. stage = 보조 화면 대본의 단계 { caseNo, step }. group · rank = 재수사 묶음과 그 안의 차례 (재수사 1 → 결과 입력 2)
// 요청사항20 20-16 (2026-11-15): start = 그 쪽에 도착할 때 방에 쓰는 값 (학생 화면은 메인 화면이 있는 쪽의 화면). 지난 단계 쪽도 「보기만 · 학생 기다림」이 아님
Object.assign(APP_SLOTS, {
  "app2:watch": { label: "② 재수사", cases: [4], start: { current_case: 4, phase: "activity2", extra_open: false }, stage: { caseNo: 0, step: "watch" }, group: "act2", rank: 1 },
  "app2:input": { label: "② 재수사 결과 입력", cases: [4], start: { current_case: 4, phase: "activity2", extra_open: true }, stage: { caseNo: 0, step: "input" }, group: "act2", rank: 2 }
});
for (const [n, steps] of Object.entries(APP3_STEPS)) {
  for (const p of steps) APP_SLOTS[`app3:${n}:${p}`] = { label: `③ 도전 ${n} · ${APP3_NAME[p]}`, cases: [1, 2, 3], start: { current_case: Number(n), phase: p }, stage: { caseNo: Number(n), step: p } };
}
APP_SLOTS["app3:clear"] = { label: "③ 모든 도전 완료", cases: [1, 2, 3], start: { current_case: 3, phase: "clear" }, stage: { caseNo: 3, step: "clear" } };
// 단계 쪽 → 원래 칸 이름 (app3:1:stop → app3, app2:watch → app2). 그 밖의 쪽은 그대로
const slotOf = (e) => (typeof e === "string" && e.includes(":") ? e.split(":")[0] : e);
// 칸 · 도전 · 단계 → 단계 쪽 이름 (없으면 null)
function stageEntry(slot, caseNo, step) {
  const k = slot === "app2" ? `app2:${step}` : slot === "app3" ? (step === "clear" ? "app3:clear" : `app3:${caseNo}:${step || "intro"}`) : null;
  return k && APP_SLOTS[k] ? k : null;
}
// 방 상태 → 그 상태의 쪽 이름 (보조 화면이 쪽 기록을 못 받았을 때 · 메인 화면이 단계를 따라갈 때)
function stageEntryOf(room) {
  if (!room || room.phase === "ready" || room.phase === "waiting") return null;
  if (room.current_case === 0) return room.phase === "pick" ? "app1a" : "app1";
  if (room.current_case === 4) return room.phase === "algo" ? "app2a" : room.extra_open ? "app2:input" : "app2:watch";
  if (room.current_case === 5) return "app4";
  return stageEntry("app3", room.current_case, room.phase);
}
const WAIT_PHASE = "waiting";
const READY_PHASE = "ready"; // 뷰어가 ① 에 도착하기 전 (학생은 대기 화면)
// 요청사항13 13-5: 18쪽(16b) · 32쪽(16c) = 도착 2초 뒤 저절로 확대되며 다음 쪽으로 (2초 안에 ▶ 를 누르면 바로). ◀ 로 돌아왔을 때는 저절로 넘어가지 않음
const AUTO_NOBACK = new Set(["16b", "16c"]);
const ENTER_MS = 400;                                         // 등장 효과 길이
const AUTO_ADVANCE = { 22: 500, 23: 500, 24: 500, 25: 1000, "16b": 2000, "16c": 2000 };   // 쪽 → 등장 후 머무는 시간(ms): 3·2·1 은 0.5초, START 는 1초 뒤 1분 초시계(25a)로. 초시계 뒤 활동 1 은 교사가 넘김 (2026-11-04)
// 2026-11-11 요청사항10 10-21 (답변: 이 네 문장만 「페이지」): 「웹앱 화면」 → 「학생이 패드를 사용하는 페이지」
const PAD_PAGE = "학생이 패드를 사용하는 페이지";
function padPageIn(label) {
  const c = label.trim().slice(-1);
  const code = c.charCodeAt(0) - 0xac00;
  const batchim = code >= 0 && code <= 11171 ? code % 28 !== 0 : "013678".includes(c);
  return `${label}${batchim ? "은" : "는"} ${PAD_PAGE}입니다. 들어갈까요?`;
}
const ENTER_FLY = new Set(["35a"]); // 요청사항10 10-4 (2026-11-11): 44쪽 「진짜 미션」 = 오른쪽 밖에서 옆으로 날아와 멈춤 (약 0.6초, 앞 쪽에서 넘어올 때만 · ◀로 돌아오면 효과 없음). 「두둥」은 멈추는 순간
const ENTER_FLY_S = 0.6;
let deckFlyLast = null; // 마지막으로 그린 쪽 번호 (같은 쪽을 다시 그릴 때 · 뒤에서 돌아올 때는 날아오지 않음)
const ENTER_UP = new Set([22, 23, 24, 25]);                   // 아래에서 위로 올라오며 등장하는 쪽 (Canva 블록 · 들어갈 때 · 아래→위)
// 22∼25쪽 (2026-11-04): 틀이 21쪽보다 커서 넘어갈 때 틀이 갑자기 커져 보였음 → 21쪽과 같은 틀(글줄을 지운 fx/p21-frame.webp)을 그대로 두고
// 그 안쪽 상자 안에서 숫자(3·2·1·START, 예전 22∼25쪽에서 떼어 낸 fx/pNN-num.webp)만 아래에서 위로 올라옴. 상자 위치는 1600×900 기준 %
const SLIDE_COUNT = { 22: "p22-num.webp", 23: "p23-num.webp", 24: "p24-num.webp", 25: "p25-num.webp" };
const COUNT_BOX = { x: 3, y: 17.667, w: 93.875, h: 74.333 };
// Rev.1 · 효과음 (sound.js): 쪽 → 소리 이름. 22·23·24 = 카운트다운 틱, 25 = START, 49b = MISSION CLEAR
// 30 = 탈출 실패 경고음 (2026-11-04)
const SLIDE_SOUND = { 38: "warn", "35a": "dudung", 7: "boot", "16b": "select", "16c": "select", 22: "tick", 23: "tick", 24: "tick", 25: "start", 30: "fail", 35: "cleared", 40: "levelup", "49b": "clear" };
// 2026-11-10 요청사항7 7-4 · 7-5: 35a(44쪽 진짜 미션) = 낮고 묵직한 「두둥」(dudung), 38(49쪽 확증편향) = 거슬리지 않는 낮은 경고음(warn). 지직거림은 그대로
// 2026-11-06: 7 = 「시스템 연결 중」 기계 구동음(boot), 16b·16c = 네온 테두리가 켜질 때 고르는 소리, 35 = 이미지_20 경고 해제(cleared)
// 2026-11-07 요청사항3 42·49번: boot = 낮은 「우웅~」 합성음(약 2초), cleared(65쪽) = 짧은 「띠링」 합성음. 파일 소리(media/sfx/boot·cleared.mp3)는 쓰지 않음
// 35 = 경고 해제 "띠리리링", 40 = SPECIAL SKILL 레벨 업 (2026-11-04)
// 언더테일식 대사 소리 (2026-11-04): 한 글자씩 나오는 쪽은 글자가 나타날 때마다 짧게 "띠". [ ] 괄호·빈칸에는 소리 없음
// blip = 흰 글씨(주인공) 높은 목소리, blipLo = 빨간 글씨(시스템) 낮은 목소리
const TYPE_VOICE = { 3: "blip", 4: "blip", 5: "blip", 11: "blip", 8: "blipLo", 9: "blipLo", 10: "blipLo", 12: "blipLo" };
// 도착하고 조금 뒤에 나는 소리 (쪽 → [[소리, 초]]): 6쪽 선택지가 나타날 때 메뉴 소리, 15쪽 「속보」가 뜰 때 알림음
// 18-3쪽 녹음 시작 "삑"(0.2초)·다 찼을 때 "띠링"(3.2초)
const SLIDE_SOUND_LATER = { 6: [["select", 0.5]], 15: [["news", 0.55]], "18c": [["recStart", 0.2], ["recDone", 3.2]] };
// 도착할 때 화면이 1초 동안 지직거리는 쪽 (30쪽 탈출 실패, 2026-11-04). 끝나면 그림만 남음
const SLIDE_GLITCH = new Set([30, 38]); // 38 = 50쪽 「확증편향」 뜻 (2026-11-07 요청사항2_메인 30번, 40쪽과 같은 효과·소리)
// 2026-11-07 (30·31·34번) 「영상으로 알아보기」 버튼. 누르면 다음 쪽(영상) = ▶ 와 같음
// 자리 = 그림의 빈 곳 (슬라이드 % 위치). 50쪽은 31쪽 초시계 버튼과 같은 오른쪽 위, 52·57쪽은 오른쪽 위 LIFE 하트를 가리지 않게 그 아래 빈 곳
// 2026-11-10 요청사항7 7-8: 그림 위 버튼은 없애고, 그 쪽에서는 화면 오른쪽 ▶ 가 「영상으로 알아보기 ▶」 넓은 버튼으로 바뀌고 살짝 빛남 (누르는 동작은 ▶ 와 같음)
// 49쪽(38) → 50쪽 영상, 56쪽(40d) → 57쪽 영상. 52쪽(38d)은 7-7 뒤 다음 쪽이 영상이 아니므로 보통 ▶
const SLIDE_VIDBTN = {};
const SLIDE_VIDNEXT = new Set([38, "t54a", "40d"]); // 33-6 · 33-8: 영상(36a) 앞 = 38, 영상(40a) 앞 = t54a (38c 는 영상 뒤로) // 32-2: 영상(36a) 앞 쪽이 38 에서 t54a 로 // 25-7: 영상(40a) 앞 쪽이 38a 에서 38c 로 // 23-12: 영상(40a) 앞 쪽이 t52a 에서 38a 로 // 요청사항21 21-20: 영상(40a) 앞 쪽이 38c 에서 t52a 로 // 요청사항13 13-14: 50쪽 영상(36a) 다음이 38c 그림이 되어 36a 대신 38c // 다음 쪽이 영상인 쪽(49 · 50 · 56쪽): ▶ 옆 설명 「영상으로 알아보기」 (요청사항10 10-13)
// (2026-11-06) 확대는 16쪽 사본(16b) → 16a 로 옮김. 16 → 16b 는 그냥 넘어감
// 16쪽 → 16-1쪽 (2026-11-04 세 번째 설계): ▶ 로 16-1쪽에 갈 때 16쪽의 01 상자(번호 배지~상자 아래, x 2~32% · y 25.5~83.5%)가
// 화면 높이에 거의 꽉 차도록 0.6초 동안 확대된 뒤 0.3초 동안 어두워지며 사라지고(페이드 아웃), 이어서 16-1쪽이 0.5초 동안 나타남(페이드 인)
// z = 배율, x·y = 확대 뒤 01 상자가 화면 가운데 오도록 옮기는 양(%), ms = 확대+페이드 아웃 길이. to 가 아닌 쪽으로 갈 때는 효과 없음
const SLIDE_ZOOM_OUT = {
  // 요청사항15 15-3: 확대 0.6초 → 확대된 채 1초 → 어두워짐 0.3초 = 1.9초 (style.css deck-zoom-in · 요청사항14 14-9 의 1.5초에서 줄임)
  // 요청사항25 25-2 (2026-11-22): 새 그림(Data/이미지_78, 아래 분홍 띠 없음)은 상자가 y 25.5~93.9% 로 길어져 배율을 1.6 → 1.357 (위아래 3.6%씩 여백 그대로). x · y = 0.5 - z × 상자 가운데
  "16b": { to: "16a", z: 1.357, x: 27.1, y: -31.0, ms: 1900 }, // 01 상자 x 1.9~31.9%
  "16c": { to: "25b", z: 1.357, x: -17.4, y: -31.0, ms: 1900 } // 02 상자 x 34.1~65.3%
};
const SLIDE_FADE_IN = new Set(["16a", "25b"]); // 도착할 때 0.5초 페이드 인하는 쪽
// 2026-11-06 · 단서카드 사본 쪽의 네온 테두리 (게임에서 캐릭터를 고를 때처럼 켜지고 밝아졌다 어두워졌다 반복). 1600×900 px [x1, y1, x2, y2]
// 상자 테두리(01: x 33~510, 02: x 555~1045, y 258~751)보다 8px 바깥. 확대가 시작되면 테두리는 바로 사라짐
const NEON_FRONT = { "35a": [[240, 240], [325, 240], [354, 319], [126, 404]] }; // 요청사항22 22-1: 47쪽 네온 왼쪽 위가 콩이 사진 밑으로 지나가게, 사진 자리(1600×900 점)를 네온 위에 한 번 더 깖
const SLIDE_NEON = { "35a": [244, 294, 1370, 664], "16b": [22, 257, 518, 854], "16c": [537, 257, 1052, 854], 41: [522, 130, 1094, 854], c03: [1070, 257, 1576, 854], d41: [1095, 130, 1588, 854] }; // 25-2: 16b · 16c · c03 = 새 그림의 01 · 02 · 03 상자 둘레 (상자 선에서 8px 밖)
// 2026-11-10 요청사항7: c03 = 32쪽 그림(slide-16c)의 03 상자 (7-2 · 37쪽 1차 수사 결과가 처음 나오면 교사 화면 가운데), d41 = 59쪽 그림(slide-41)의 STEP 3 「다」 상자 (7-13 · 64쪽 가운데). teacher.js tvNeon // 41 = 59쪽 MISSION 02 STEP 2 「추」 상자 (2026-11-07 요청사항4 52번, 효과음 없음)
// 요청사항13 13-12: 35a = 44쪽 「진짜 미션」 아래 미션 목표 두 가지 (날아와 멈춘 뒤 켜짐) · 요청사항22 22-1: 새 그림의 두 칸 둘레
// 요청사항13 13-15: 54쪽(40c) 「멈·추·다 전략」에 앞 쪽에서 넘어올 때, 42쪽 그림(29a 「멈추고 내 생각 확인하기」)이 화면 가득 1초 뜬 뒤 작아지며 왼쪽 「활동 1」 칸으로 들어감
// box = 들어갈 칸 1600×900 px [x1, y1, x2, y2]
// 요청사항14 14-12: 새 그림이 아직 안 온 쪽 = 지금 그림 위 「수정 예정」 띠 + 수정계획 한 줄, 목차에서 다른 색. 그림이 오면 그 줄을 지움
// 2026-11-14: 요청사항16 16-1 ~ 16-3 은 요청사항17 17-1 ~ 17-3 으로 번호가 바뀜 · 2026-11-15: 남은 17-3 · 17-21 · 17-24 는 요청사항19 19-1 ~ 19-3 으로 옮김
// 요청사항19 (2026-11-15): 19-19 = 16쪽 뉴스 기사 쪽(15, 답변 「나」), 19-23 = 39쪽 첫 영상 고르기(app1a · 웹앱 쪽이라 가운데 그림 위에만, teacher.js tvLayout)
const SLIDE_TODO = {
  // 15(19-19) = 20-10 새 쪽 「탈출 조건 안내」가 들어와 지움 · "25c"(19-1) = 20-17 새 그림이 와서 지움 (2026-11-15)
  // app1a(19-23) = 21-18 새 그림이 와서 지움 · "app3:3:reflect"(20-14) = 21-14 로 쪽을 바꾸며 지움 (2026-11-17)
  // 요청사항21 21-25 (2026-11-17): 새 그림이 올 다섯 쪽
  // "25c"(21-25) = 37쪽에 Data/이미지_68 이 들어가 지움 (2026-11-19)
  // 47쪽(35a) · 59쪽(t57a) 띠는 붙이지 않음: 요청사항22 22-1 · 22-2 로 새 그림이 옴 (전달 md 2026-11-17)
  // 37(49쪽, 21-25) = 요청사항25 25-6 으로 띠를 뗌 (그림은 그대로, 2026-11-22)
  // 요청사항27 (2026-11-30): 그림 안의 글을 바꿀 세 쪽 (새 그림 = Data/이미지_79 부터)
  // t17a(27-18) · 18(27-19) · "38c"(21-25) = 요청사항30 30-14: 새 그림(Data/이미지_79 · 80 · 81)이 와서 지움 (2026-12-06)
  // "19a"(27-20) = 요청사항30 30-13: 그림을 고치지 않기로 해 띠를 뗌 (2026-12-06)
  // t41a(19-2) · t57b(19-3) = 그림이 와서 지움 (2026-11-15)
};
// 요청사항17 17-17 · 17-18 · 17-21 (2026-11-14): 그림이 아직 없는 새 쪽 = 어두운 빈 화면에 「슬라이드 제공 예정」 + 들어갈 내용 (그림이 오면 SLIDE_EXTRA 로 옮기고 여기서 지움)
// glow = 도착하자마자 화면 오른쪽 ▶ 가 빛남 (31쪽 초시계가 끝났을 때와 같은 모양)
const SLIDE_PENDING = {
  // t41a(19-2, 이미지_55) · t57b(19-3, 이미지_51) = 그림이 와서 SLIDE_EXTRA 로 옮김 (2026-11-15)
};
// 도착하자마자 화면 오른쪽 ▶ 가 빛나는 쪽 (17-21: 그림이 와도 그대로)
const SLIDE_GLOW = new Set(["t41a", "t39a"]); // 27-1: 39쪽 「02 영상 수사 시작」은 도착하면 바로 빛남
// 요청사항27 27-13 (2026-11-30): 대사가 한 글자씩 나오는 쪽(4~13쪽) = 글자가 나오는 동안 ▶ 는 빛나지 않고, 마지막 글자가 나온 뒤 크게 빛남 (fxTypeStart)
// 영상이 있는 쪽(15쪽 · 53 · 56 · 65쪽 유튜브 · 96쪽 CCTV · 99쪽) = 영상이 끝나면 크게 빛남. 8쪽 = 막대가 다 차면 (27-15). 빛나기 전에도 ▶ 는 누를 수 있음
const deckGlowLater = (e) => sxHas(e) ? Boolean(sxPage(e).later) : (typeof SLIDE_FX !== "undefined" && SLIDE_FX[e]?.lines.some((l) => l.cuts)) || Boolean(SLIDE_BOOT[e]) || Boolean(SLIDE_STEPS[e]); // 31-3: 상자가 다 나온 뒤 빛남 (◀로 돌아오면 다 보여 바로 빛남)
// 요청사항36 36-4 (2026-12-13): ▶ 빛남 대신 = 넘겨도 될 때 오른쪽 아래 넘김 표시(글 + 화살표). 36-5: 자동 진행 중이면 표시 없이 1.5초 뒤 다음 쪽
function deckGlowNext() {
  const e = deckSceneKey(); // 38-10: 합친 쪽은 지금 장면
  if (isAppEntry(e) || deckIndex >= DECK_ORDER.length - 1) return;
  if (nav36Auto && e !== AUTO36_LAST) {
    const at = deckIndex, sc = deckScene;
    clearTimeout(deckTimer);
    deckTimer = setTimeout(() => deckIndex === at && deckScene === sc && nav36Auto && !document.querySelector(NAV36_OPEN) && deckStep(1), AUTO36_HOLD); // 38-10: 다음 장면
    return;
  }
  if (e === AUTO36_LAST) nav36AutoStop(); // 13쪽에서 멈춤
  deckTipSet(deckNextTip(e, deckEntry(deckIndex + 1)) || "다음 쪽", "", false);
}
// 요청사항36 36-5: 4~13쪽(3 ~ 12) 자동 진행. 요청사항40 40-6: 4쪽에 들어오면 켜지고, 4쪽 안에서 누르기 · 키 · 스와이프로 앞뒤 장면을 넘겨도 그대로. 4쪽 밖으로 나가면 꺼짐 (전: 손으로 넘기면 꺼짐)
const AUTO36 = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const AUTO36_FIRST = 3;
const AUTO36_LAST = 12;
const AUTO36_HOLD = 1500; // 글자가 다 나온 뒤 머무는 시간
let nav36Auto = false;
function nav36AutoStop() {
  nav36Auto = false;
  document.querySelector(".nav36-auto")?.remove();
}
// 요청사항38 38-10 (2026-12-15): 4~13쪽을 한 쪽(키 3)으로 합침. 쪽 안의 장면 = 예전 쪽 키 → 효과음 · 글자 소리 · 7쪽 버튼 · 8쪽 막대 · 자동 진행(AUTO36)은 장면 키로 그대로
// 넘기면(누르기 · 키 · 리모컨) 다음 장면, ◀ 는 앞 장면, 마지막 장면에서 넘기면 다음 쪽. 다음 쪽에서 ◀ 로 오면 마지막 장면, 그 밖(▶ · 목차)은 첫 장면
const DECK_SCENES = { 3: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
let deckScene = 0;
const deckSceneKey = () => DECK_SCENES[deckEntry()]?.[deckScene] ?? deckEntry();
async function deckSceneGo(s) {
  if (deckBusy) return;
  deckBusy = true;
  deckBack = s < deckScene;
  if (typeof sfx !== "undefined") sfx.cancel();
  try {
    await fxExit(); // 떠나는 장면의 퇴장 효과 (쪽을 넘길 때와 같음)
    deckScene = s;
  } finally {
    deckBusy = false;
  }
  deckRender();
}
// 요청사항27 27-15: 8쪽 「시스템 연결 중 ···」 아래 막대 (1600×900 % 자리). 기계 소리(3초)가 끝날 때 가득 참 · 글에만 지직거림 (42 · 52쪽 지직거림과 같은 색 어긋남)
const SLIDE_BOOT = { 7: { line: "p07-l01.webp", bar: { x: 33.5, y: 30.2, w: 37.5, h: 2.6 }, from: 0.5, to: 3.0 } };
// 요청사항27 27-14: 7쪽 「▶ 주위를 둘러본다.」 줄을 누르면 다음 쪽 (화면 오른쪽 ▶ · 키보드와 같음)
const SLIDE_FX_GO = { 6: "p06-l02.webp" }; // 36-3: 누르면 deckNav(1) (화면 누르기와 같음)
// 요청사항17 17-24: ▶ 옆 설명이 따로 있는 쪽 (영상 앞 쪽의 「영상으로 알아보기」와 같은 모양). 그림이 와도 그대로
const SLIDE_NEXT_TIP = { "0a": "튜토리얼 스킵하기", t57a: "전략 알아보기" /* 36-23 (전: 「스킬 획득하기」) · 33-12: t57b 를 지워 t57a 로 */, 41: "재수사 시작하기", "18b": "음성 인식 시작" }; // 요청사항21 21-1: 21쪽 ▶ = 다음 쪽에서 음성 인식(녹음 움직임) // 요청사항20 20-6: 66쪽 MISSION 02 ▶ = 재수사 시작 (지운 「재수사 시작 전」 쪽의 ▶ 와 같은 동작)
const SLIDE_GO_BTN = { 15: "콩이 찾으러 가기" }; // 요청사항36 36-6: 16쪽 뉴스 기사 아래 가운데 버튼 = 다음 쪽 (화면 누르기 · 키 · 스와이프로도 넘어감)
const slideNextTip = (e) => SLIDE_NEXT_TIP[e] || (SLIDE_VIDNEXT.has(e) ? "영상으로 알아보기" : "");
const deckTodoHtml = (entry, cls = "") => (SLIDE_TODO[entry] ? `<div class="deck-todo${cls ? " " + cls : ""}"><b>수정 예정</b>${escapeHtml(SLIDE_TODO[entry])}</div>` : "");
function pendingMarkup(entry) {
  const p = SLIDE_PENDING[entry];
  if (!p) return null;
  return `<div class="fx-page pend-page"><div class="pend-box"><b>슬라이드 제공 예정</b>${p.lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("")}</div></div>`;
}
// 요청사항14 14-13: 44쪽 노란 테두리는 효과음(약 1.9초)이 끝난 뒤 켜짐
const NEON_DELAY = { "35a": 0.75 }; // 요청사항15 15-5: 소리 「따당~슉」의 「슉」(0.75초)에 켜짐 (요청사항14 14-13 의 1.9초에서 당김)
const SLIDE_SHRINK_IN = { "40c": { from: "29a", box: [69, 253, 618, 566], cut: 26 } }; // 요청사항21 21-26 · 요청사항22 22-3: box = 「활동 1」 칸 테두리 안쪽, cut = 칸의 깎인 모서리(px, 테두리를 가리지 않게) (45쪽 그림을 줄여 회색으로 남김. slide-40c.webp 에도 같은 끝 모습을 그려 둠 = scratch v22/slides.py)
// 요청사항13 13-30: 영상 쪽 앞 알림 (메인 화면). 도착하면 알림이 위에서 내려옴 → 알림이나 ▶ 를 누르면 닫히고 영상 재생. ◀ 로 돌아오면 알림 없이
const SLIDE_NOTICE = {
  cctv: { kind: "mail", tag: "새 메일", title: "탐정님, CCTV 전체 영상이 확보되었습니다.", body: "전체 영상을 확인한 뒤 다시 판단해 봅시다.", file: "CCTV 풀버전 영상" },
};
// 요청사항14 14-24: 66쪽(35)에서 ▶ → 쪽은 그대로, 지아강 메시지 (말풍선 → 「…」 1.5초 → 지아강이 보낸 「영상 보기」) → 「영상 보기」나 ▶ → 67쪽 영상. ◀ 로 돌아온 66쪽에서는 메시지 없이 바로 넘어감
const SLIDE_PRE_MSG = { 35: { from: "지아강", body: "탐정님, 콩이를 찾아주셔서 감사합니다! 🐶💛", go: "영상 보기", thumb: "./media/opening/p49-greeting-first.webp?v=1" } }; // 24-2: thumb = 다음 쪽 영상의 첫 장면 (영상 미리보기 말풍선)
// 2026-11-06 · ▶ 를 누를 때마다 한 줄씩 나타나는 쪽 (43쪽 = 이미지_19). bg = 줄과 구분선을 지운 그림 (31-3: 47쪽 = 상자 · 화살표를 지운 그림), bands(31-3부터 rects) = 줄(과 그 위 구분선)의 위·아래 px
// 도착하면 첫 줄만 보임(예전 36쪽과 같음). ◀ 는 마지막 줄부터 하나씩 숨기고, 다 숨기면 앞 쪽으로. 뒤 쪽에서 ◀ 로 돌아오면 네 줄 모두 보임
// 요청사항31 31-3 (2026-12-06): 47쪽 = Data/이미지_83. 도착하면 제목만, ▶마다 상자 하나씩(둘째 · 셋째 상자는 앞 화살표와 함께) 지직거리며. rects = 1600×900 [왼, 위, 오른, 아래]
const SLIDE_STEPS = { 34: { bg: "p34-bg.webp?v=4", rects: [[58, 240, 529, 772], [529, 240, 1029, 772], [1029, 240, 1542, 772]], shown: 0 } }; // 요청사항17 17-22 (2026-11-15): Data/이미지_46 으로 바꾸고 줄 자리를 다시 잼 (마지막 줄 = 분홍 두 줄)
let deckTimer = null;
// 2026-11-06 (요청사항_메인 13·19번) 유튜브 영상 칸: id = 유튜브 영상 번호(주소의 v= 뒤), start·end = 구간(초). id 가 비어 있으면 빈 영상 칸
// 도착하면 구간 처음부터 재생, 구간이 끝나면 멈춤, 영상을 누르면 일시정지 / 계속 (유튜브 플레이어 기본 동작). 수업 중 인터넷 연결 필요
const SLIDE_YT = {
  // 2026-11-07 요청사항2_메인 30·31번: https://www.youtube.com/watch?v=wJ6D0Srir_Y 의 두 구간. 34번: https://www.youtube.com/watch?v=bpMQn-FnCLA (유퀴즈 · 알고리즘 끄기, 59쪽 스틸컷과 같은 영상)
  // 2026-11-10 요청사항7 7-6: end = 마지막으로 보일 초 (그 초가 끝날 때까지 나옴. 예전에는 그 초 0.35초 전에 멈춰 3:41 이 3:40 에서 멈췄음)
  "36a": { title: "확증편향", id: "wJ6D0Srir_Y", start: 24, end: 132 }, // 0:24~2:12 (30번 · 7-6 · 요청사항14 14-14)
  "40a": { title: "확증편향 벗어나기", id: "wJ6D0Srir_Y", start: 183, end: 247 }, // 3:03~4:07 (31번 · 요청사항14 14-16)
  "40b": { title: "알고리즘 끄기", id: "bpMQn-FnCLA", start: 238, end: 373 }, // 3:58~6:13 (34번)
  // 2026-11-08 요청사항5 1-15: ③ 활동 3 도전 1 결과 돌아보기 다음, 교사 화면 가운데 칸 (teacher.js teacherReflect · 쪽 아님)
  c1v: { title: "편향을 깨는 사고법", id: "GNib2LYaZ88", start: 684, end: 743 }, // 11:24~12:23 (영상 길이 12:24)
  // 2026-11-08 요청사항6 6-8: 도전 3 결과 돌아보기 다음 (YTN 「AI가 내놓은 '오답', 이유는 당신의 '질문'」)
  c3v: { title: "AI가 내놓은 오답, 이유는 질문", id: "VHV-oXWm-Oo", start: 33, end: 121 } // 0:33~2:01 (영상 길이 2:20)
};
// 「영상으로 알아보기」 버튼 끼우기: 효과 쪽(fx-page)은 그 안에, 그림만 있는 쪽은 fx-page 로 감싸서
function vidBtnWrap(entry, markup) {
  if (!SLIDE_VIDBTN[entry]) return markup;
  const btn = `<button type="button" class="vid-btn" style="${SLIDE_VIDBTN[entry]}" onclick="event.stopPropagation();deckStep(1)">영상으로 알아보기 ▶</button>`;
  if (markup.startsWith('<div class="fx-page')) return markup.replace(/<\/div>$/, btn + "</div>");
  return `<div class="fx-page vidbtn-page"><img class="fx-bg" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}">${btn}</div>`;
}

// 유튜브 끝 장면에서 멈춤 (요청사항2_메인 30번): 구간 끝 0.35초 전에 일시정지 → 유튜브가 끝나고 띄우는 다른 영상 추천이 나오지 않음
// 유튜브 제어 스크립트(인터넷)를 못 받으면 주소의 end 값에서 유튜브가 스스로 멈춤
let ytTimer = null;
let ytApi = null;
function ytLoadApi() {
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve) => {
    if (window.YT?.Player) return resolve();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => resolve();
    document.head.append(s);
    setTimeout(resolve, 8000);
  });
  return ytApi;
}
// 2026-11-07 영상 재생 오류 안내 카드: 파일을 PC 에서 바로 열었을 때(유튜브 오류 153) · 유튜브가 오류를 알려 올 때 · 유튜브 연결 실패(8초)
// 영상 칸 가운데에만 뜸 (◀ ▶ · 상단 바 버튼은 그대로 쓸 수 있음). 버튼 = 새 창에서 구간 시작 시각부터 유튜브 재생
const ytClock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
function ytFail(page, v) {
  if (!page.isConnected || page.querySelector(".yt-fail")) return;
  clearInterval(ytTimer);
  const url = `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}&t=${v.start || 0}s`;
  const range = v.end ? `<p class="yt-range">볼 구간: ${ytClock(v.start || 0)} ~ ${ytClock(v.end)}</p>` : ""; // 링크(유튜브 사이트)는 끝 시각을 정할 수 없어 구간을 적어 둠
  page.classList.add("yt-failed");
  page.insertAdjacentHTML("beforeend", `<div class="yt-fail" role="alert" onclick="event.stopPropagation()"><h2>영상 재생에 오류가 발생했습니다.</h2><p>아래 링크를 열어 동영상을 재생해 주세요.</p>${range}<a class="btn green yt-open" href="${url}" target="_blank" rel="noopener">동영상 링크 열기 ▶</a></div>`);
}
async function ytStart(page, entry) {
  const v = SLIDE_YT[entry];
  if (v?.id && ytPre && ytPre.key === entry && location.protocol !== "file:") return ytPreShow(page, v); // 요청사항18 18-5: 앞 쪽에서 미리 불러 둔 재생기
  const f = page.querySelector("iframe");
  if (!v?.id || !f) return;
  if (location.protocol === "file:") return ytFail(page, v); // 파일로 열면 유튜브가 재생을 막음 (오류 153)
  await ytLoadApi();
  if (!f.isConnected) return;
  if (!window.YT?.Player) return ytFail(page, v); // 유튜브 연결 실패 (인터넷 끊김 등)
  const player = new YT.Player(f, { events: { onReady: (e) => e.target.setVolume?.(100), onError: () => ytFail(page, v), onStateChange: (e) => { if (e.data === 1) page.classList.add("yt-on"); if (e.data === 0 && f.isConnected) deckGlowNext(); } } }); // 27-13: 끝나면 ▶ 빛남 // 18-5: 재생이 시작되면 「불러오는 중」 그림을 가림
  setTimeout(() => page.classList.add("yt-on"), 6000); // 자동 재생이 막혀도 6초 뒤에는 유튜브 화면이 보여 직접 누를 수 있게
  page.ytPlayer = player; // 점검용
  clearInterval(ytTimer);
  if (!v.end) return;
  ytTimer = setInterval(() => {
    if (!f.isConnected) return clearInterval(ytTimer);
    try {
      const end = Math.min(v.end + 1, (player.getDuration?.() || v.end + 2) - 1); // end 초가 끝날 때까지 (7-6). 구간 끝이 영상 길이보다 길면 영상 끝 1초 전에서 멈춤 (유튜브가 알려 주는 길이는 실제보다 조금 김)
      if (player.getCurrentTime && player.getCurrentTime() >= end - 0.35) {
        player.pauseVideo();
        clearInterval(ytTimer);
        deckGlowNext(); // 27-13: 구간 끝
      }
    } catch {}
  }, 200);
}

// ----- 요청사항18 18-5: 유튜브 미리 불러 두기 -----
// 영상 쪽의 바로 앞 쪽에 오면, 보이지 않는 칸(#ytPre, 무대 뒤 · 투명)에 다음 영상 재생기를 만들어 소리 없이 잠깐 재생 → 시작 지점에서 멈춰 둠
// 영상 쪽에 오면 그 칸을 영상 자리 위로 옮겨(같은 크기) 보이게 하고 처음부터 재생. iframe 은 옮기면 다시 불러오므로 칸의 위치만 바꿈
// 준비가 덜 됐으면 아래의 「불러오는 중」(영상 그림 + 글)이 보이다가 재생이 시작되면 덮임
let ytPre = null; // { key, box, player, ready, page, follow }
const ytPoster = (v) => `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg`;
const YT_WAIT_TEXT = "영상을 불러오는 중입니다";
// 쪽 이름 → 유튜브 칸 이름 (슬라이드 쪽 = 그대로, 활동 3 영상 단계 쪽 = 그 도전의 영상)
function ytKeyOf(e) {
  if (e === null || e === undefined) return null;
  if (SLIDE_YT[e]?.id) return e;
  const m = /^app3:(\d+):video$/.exec(String(e));
  const k = m && typeof cases !== "undefined" ? cases[Number(m[1]) - 1]?.video : null;
  return k && SLIDE_YT[k]?.id ? k : null;
}
function ytPreDrop() {
  if (!ytPre) return;
  clearInterval(ytPre.follow);
  try { ytPre.player?.destroy?.(); } catch {}
  ytPre.box.remove();
  ytPre = null;
}
// 쪽이 바뀔 때마다 (deckRender): 지금 쪽이 영상 앞 쪽이면 다음 영상을 미리, 영상 쪽이 아니면 지움
function ytPreSync() {
  const cur = deckEntry();
  const next = deckIndex < DECK_ORDER.length - 1 ? deckEntry(deckIndex + 1) : null;
  const here = ytKeyOf(cur);
  if (here) {
    if (ytPre && ytPre.key !== here) ytPreDrop(); // 목차로 바로 온 영상 쪽 = 예전처럼 그 자리에서 불러옴
    return;
  }
  const k = ytKeyOf(next);
  if (!k) return ytPreDrop();
  if (ytPre?.key === k && !ytPre.page) return;
  ytPreDrop();
  ytPrewarm(k);
}
async function ytPrewarm(key) {
  const v = SLIDE_YT[key];
  if (!v?.id || location.protocol === "file:") return;
  const box = document.createElement("div");
  box.id = "ytPre";
  box.className = "yt-pre";
  const q = new URLSearchParams({ autoplay: "0", mute: "1", rel: "0", playsinline: "1", enablejsapi: "1", start: String(v.start || 0) });
  if (v.end) q.set("end", String(v.end + 1));
  box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?${q}" title="${escapeHtml(v.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  document.body.appendChild(box);
  const me = (ytPre = { key, box, player: null, ready: false, page: null, follow: null, t0: performance.now() });
  await ytLoadApi();
  if (ytPre !== me || !window.YT?.Player) return;
  me.player = new YT.Player(box.querySelector("iframe"), {
    events: {
      onReady: (e) => {
        if (ytPre !== me || me.page) return;
        e.target.mute();
        e.target.playVideo(); // 소리 없이 잠깐 재생 → 영상 앞부분을 받아 둠
      },
      onStateChange: (e) => {
        if (ytPre !== me) return;
        if (e.data === 1 && !me.page && !me.ready && !me.warm) {
          me.warm = true; // 1.5초 더 소리 없이 재생해 앞부분을 넉넉히 받은 뒤 시작 지점으로 되돌려 멈춤
          setTimeout(() => {
            if (ytPre !== me || me.page) return;
            e.target.pauseVideo();
            e.target.seekTo(v.start || 0, true);
            me.ready = true;
            me.readyMs = Math.round(performance.now() - me.t0); // 점검용
          }, 1500);
        }
        if (e.data === 1 && me.page) {
          me.box.classList.add("on");
          me.page.classList.add("yt-on");
        }
        if (e.data === 0 && me.page?.isConnected) deckGlowNext(); // 27-13: 끝나면 ▶ 빛남
      },
      onError: () => { if (me.page) ytFail(me.page, v); }
    }
  });
}
// 영상 쪽에 도착: 미리 만든 칸을 영상 자리에 겹치고 재생 (자리는 0.3초마다 다시 맞춤 · 전체화면 · 창 크기 바뀜)
function ytPreShow(page, v) {
  const me = ytPre;
  me.page = page;
  clearInterval(me.follow);
  const place = () => {
    if (me.page !== page) return;
    if (!page.isConnected) return ytPre === me && ytPreDrop();
    const r = frameRect(page); // 25-10: 틀 안 좌표
    Object.assign(me.box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  };
  place();
  me.box.classList.add("show");
  me.follow = setInterval(place, 300);
  const go = () => {
    const p = me.player;
    if (!p?.playVideo) return setTimeout(() => ytPre === me && go(), 150);
    try {
      if (!me.ready || Math.abs((p.getCurrentTime?.() || 0) - (v.start || 0)) > 1) p.seekTo(v.start || 0, true); // 이미 시작 지점에 멈춰 있으면 다시 찾지 않음 (받아 둔 앞부분을 그대로 씀)
      p.unMute();
      p.setVolume?.(100); // 요청사항19 19-13: 유튜브 다섯 곳은 -17 ~ -24 LUFS (재생기 소리 크기는 100 위로 올릴 수 없음 → 모두 100으로 고정)
      p.playVideo();
    } catch {}
    page.ytPlayer = p; // 점검용
    clearInterval(ytTimer);
    if (!v.end) return;
    ytTimer = setInterval(() => {
      if (ytPre !== me) return clearInterval(ytTimer);
      try {
        const end = Math.min(v.end + 1, (p.getDuration?.() || v.end + 2) - 1);
        if (p.getCurrentTime && p.getCurrentTime() >= end - 0.35) {
          p.pauseVideo();
          clearInterval(ytTimer);
          if (me.page === page && page.isConnected) deckGlowNext(); // 27-13: 구간 끝
        }
      } catch {}
    }, 200);
  };
  if (me.ready) me.box.classList.add("on"); // 준비됨 = 바로 보임 (이미 시작 장면에 멈춰 있음)
  setTimeout(() => ytPre === me && me.box.classList.add("on"), 6000); // 재생이 시작되지 않아도 6초 뒤에는 보여 직접 누를 수 있게
  go();
}

function ytMarkup(entry) {
  const v = SLIDE_YT[entry];
  if (!v) return "";
  const wait = v.id ? `<div class="yt-wait"><img src="${ytPoster(v)}" alt=""><p>${YT_WAIT_TEXT}</p></div>` : "";
  if (v.id && ytPre?.key === entry && location.protocol !== "file:") return `<div class="yt-page pre">${wait}</div>`; // 18-5: 재생기는 #ytPre 칸
  if (!v.id) return `<div class="yt-page"><div class="yt-empty"><div class="yt-play">▶</div><h2>유튜브 영상 자리 · ${escapeHtml(v.title)}</h2><p>영상 주소와 구간을 받으면 이 자리에 나옵니다.</p></div></div>`;
  const q = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", enablejsapi: "1", start: String(v.start || 0) });
  if (v.end) q.set("end", String(v.end + 1)); // 7-6: end 초까지 보이게
  return `<div class="yt-page">${wait}<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?${q}" title="${escapeHtml(v.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
}

// 슬라이드 위에 겹쳐 재생하는 영상 (쪽 → 파일과 화면 안 위치 %, 1600×900 기준). 도착하면 자동 재생, 끝나면 마지막 장면에서 멈춤, 영상을 누르면 멈춤 / 이어서 (29-11)
// 14쪽: 폰 화면 안에 "제발 찾아주세요! 동기유발.mp4"(720×1280, 6초). 슬라이드 이미지가 첫 장면과 같아 겹침이 보이지 않음
// 49쪽: 사진 자리(1280×720, 검은 테두리 안)에 "지아강 인사.mp4"(1280×720, 10초). 사진이 첫 장면과 같음
// cctv: 슬라이드 없이 영상만 있는 칸(full). 길어서 누르면 일시정지/이어서(click: "toggle"), 끝나면 마지막 장면 유지
const SLIDE_VIDEO = {
  // 요청사항27 27-17 (2026-11-30): 15쪽 = 휴대폰 그림의 화면(1600×900 에서 x 617~983 · y 53~847, 모서리 반지름 30px)에 꼭 맞춤 (예전 값은 아래로 8~24px 어긋났음) · 누르면 멈춤 / 이어서
  14: { src: "./media/opening/p14-live.mp4", x: 38.5625, y: 5.889, w: 22.875, h: 88.222, radius: "8.2% / 3.78%", click: "toggle" },
  49: { src: "./media/opening/p49-greeting.mp4", x: 10, y: 10, w: 80, h: 80 },
  cctv: { src: "./media/opening/cctv-full.mp4", full: true, click: "toggle", label: "CCTV 풀버전" }
};

let deckIndex = 0;      // DECK_ORDER 위치 (0부터)
let deckBack = false;   // 마지막 이동이 뒤로였는지
let deckCode = null;    // 방 코드 (①에서 "교사 화면"을 누르기 전까지 null)
let deckBusy = false;   // 전환 처리 중 중복 클릭 방지
// Rev.1 · 보조 화면이 메인 화면의 지금 쪽을 알 수 있게, 쪽이 바뀔 때마다 responses 에 한 줄 남김 (nickname "교사", phase "deck", answer = 칸 이름)
// 학생 목록·집계는 phase 로 거르므로 이 줄은 섞이지 않음. 교사 화면은 이 줄의 변경으로 다시 그리지 않음 (teacher.js subscribeTeacher)
const DECK_POS_NICK = "교사";
const DECK_POS_PHASE = "deck";
let deckPosSent = "";
function deckReportPos() {
  if (!deckCode || !configured) return;
  const key = `${deckCode}|${deckEntry()}`;
  if (key === deckPosSent) return;
  deckPosSent = key;
  saveAnswer(deckCode, DECK_POS_NICK, 0, DECK_POS_PHASE, String(deckEntry()));
}

const deckEntry = (i = deckIndex) => DECK_ORDER[i];
// PDF 쪽 번호가 아닌 추가 슬라이드 (이름 → 파일·라벨). 의뢰인 "페이지 추가_01/02.png"(2026-10-11) 을 38쪽 뒤에 삽입
const SLIDE_EXTRA = {
  // 2026-11-06 Rev.2 쪽 배치 (Data/요청사항_메인.md)
  "0a": { file: "slide-0a.webp", label: "안내" },    // 빈 쪽: 안내사항 페이지 자리 (14번)
  "16b": { file: "slide-16b.webp?v=3", label: "16-2쪽" }, // 25-2: Data/이미지_78 (16 · 16b · 16c 같은 그림) // 요청사항17 17-1 · 17-2: Data/이미지_45 (16 · 16b · 16c 같은 그림) // 16쪽 사본 (2번)
  "16c": { file: "slide-16c.webp?v=3", label: "16-3쪽" }, // 16쪽 사본 2 (5번)
  "25b": { file: "slide-25b.webp", label: "25-2쪽" }, // Data/이미지_13 (6번)
  "25c": { file: "slide-25c.webp?v=4", label: "25-3쪽" }, // 33-2: Data/이미지_88 「영상 선택 · 처음으로 볼 영상을 고르겠습니다.」 // 2026-11-19 사용자 지시: 37쪽 = Data/이미지_68 「4개만 볼 수 있으므로 영상을 신중하게 선택하세요.」 · Data/이미지_14 (6번) · 요청사항20 20-17: Data/이미지_58
  "25d": { file: "slide-25d.webp?v=3", label: "25-4쪽" }, // 2026-11-19 사용자 지시: 38쪽 가운데 = Data/이미지_73 「첫 번째로 살펴볼 영상을 선택하세요.」 (이미지_68 은 37쪽으로) · Data/이미지_15 (6번)
  "29a": { file: "slide-29a.webp?v=3", label: "29-1쪽" }, // 요청사항31 31-6: Data/이미지_82 「SKILL 01 | 멈추기」 // Data/이미지_18 「멈추고 내 생각 확인하기」 (12번) · 요청사항21 21-30: Data/이미지_66
  "36a": { file: "slide-36a.webp", label: "36-1쪽" }, // 빈 쪽: 확증편향 영상 자리 (13번)
  "40a": { file: "slide-40a.webp", label: "40-1쪽" }, // 빈 쪽: 영상 하나 더 자리 (13번)
  "40b": { file: "slide-40b.webp", label: "40-2쪽" }, // 빈 쪽: 알고리즘 끄는 퍼포먼스 자리 (19번)
  "35a": { file: "slide-35a.webp?v=3", label: "35-1쪽" }, // 요청사항31 31-4: Data/이미지_84 (두 칸 차례 · 글 바뀜, 네온 자리 그대로 맞음) // 요청사항22 22-1: Data/이미지_70 「진짜 미션」 · Data/이미지_02.png "진짜 미션" (2026-11-04)
  "16a": { file: "slide-16a.webp", label: "16-1쪽" }, // Data/이미지_06 "단서카드의 단서 보고 사건 추리하기" (2026-11-04)
  "18a": { file: "slide-18a.webp", label: "18-1쪽" }, // Data/이미지_04 "수사 주의사항을 지키겠다는 여러분의 약속을 음성 기록으로" (2026-11-04)
  "18b": { file: "slide-18b.webp?v=2", label: "18-2쪽" }, // 요청사항21 21-1: Data/이미지_64 「잠시 후 음성 인식을 진행합니다.」 · // Data/이미지_05 "모든 수사 주의사항을 지킬 수 있습니까?" (2026-11-04)
  "18c": { file: "slide-18c.webp?v=4", label: "18-3쪽" }, // 요청사항35 35-3: 「음성 인식을 진행합니다.」 가운데 · 「음성 인식 중」 // 요청사항21 21-1: 목차 그림 = 새 21쪽 그림 + 파란 상자 · // Data/이미지_07 = 18-2쪽과 같은 그림에 대사 상자만 파랗게 찬 것 (2026-11-04). 뷰어에서는 SLIDE_REC 로 그림
  "19a": { file: "slide-19a.webp?v=2", label: "19-1쪽" }, // 24쪽. Data/이미지_11 "카운트다운이 끝나면 단서카드 2쪽을 펼치고 1분동안 추리를 하시오" (2026-11-04 교체, 처음 그림은 이미지_08)
  "19b": { file: "slide-19b.webp", label: "19-2쪽" }, // Data/이미지_10 "시작!" (2026-11-04)
  "25a": { file: "slide-25a.webp", label: "25-1쪽" }, // 1분 초시계. 빈 시계 그림(목차용). 뷰어에서는 SLIDE_TIMER 로 그림
  "38c": { file: "slide-38c.webp?v=3", label: "38-1쪽" }, // 33-16: Data/이미지_93 // 30-14: Data/이미지_81 (맨 아랫줄 뺌) // 페이지 추가_03.png "확증편향을 알아차리지 못하면?" (2026-10-11). 2026-11-07 뷰어에서 뺌 (31번) → 2026-11-14 요청사항13 13-14 로 다시 넣음 (51쪽)
  "37a": { file: "slide-37a.webp?v=2", label: "37-1쪽" }, // Data/이미지_22 (29번) · 요청사항20 20-18: 존댓말 그림 Data/이미지_60
  "37b": { file: "slide-37b.webp?v=2", label: "37-2쪽" }, // Data/이미지_23 (29번) · 20-18: Data/이미지_61
  "38d": { file: "slide-38d.webp?v=2", label: "38-4쪽" }, // Data/이미지_24 (31번) · 20-18: Data/이미지_62
  "40c": { file: "slide-40c.webp?v=5", label: "40-3쪽" }, // 33-11: Data/이미지_92 (아래 두 줄 「첫 번째 단계를 실천했습니다! · 이제 2단계」, 「활동 1」 칸 자리 · 어둡기는 그대로) // 31-6: 「활동 1」 칸 = 새 46쪽 그림, 불 꺼진 모습(밝기 45% · 채도 70%) // 요청사항22 22-3: Data/이미지_72 + 회색 45쪽 칸 · Data/이미지_25 (33번)
  "40d": { file: "slide-40d.webp", label: "40-4쪽" }, // Data/이미지_26 (34번)
  "38b": { file: "slide-38b.webp", label: "38-3쪽" }, // 페이지 추가_02.png "확증편향은 나의 생각을 더 굳게 만든다" (뷰어 순서에서 제외)
  "49a": { file: "slide-49a.webp", label: "49-1쪽" }, // 페이지 추가_04.png "지금까지의 추리를 돌아보고, 나의 느낀 점을 적어보세요" (2026-10-11)
  "49b": { file: "slide-49b.webp", label: "49-2쪽" },  // 페이지 추가_05.png "MISSION CLEAR! 확증편향에서 벗어나기 성공" (2026-10-11)
  // 2026-11-15 요청사항17 (요청사항18 18-22 와 같은 그림): 그림이 온 새 쪽 (SLIDE_PENDING 에서 옮김)
  // t16a · t16b (17-17, 이미지_47 · 48) = 요청사항19 19-14 로 지움 (그림 = Data/반영 완료/Project_Rev.10에서 뺀 파일/media/slides)
  t20a: { file: "slide-t20a.webp", label: "새 쪽" }, // 23쪽 Data/이미지_50 「여러분은 탐정들이지만 지금은 수업시간입니다」 (17-18)
  // t54a (55쪽, 이미지_51) = 요청사항21 21-19 로 쪽을 지움 · 그림은 Data/반영 완료/Project_Rev.11에서 뺀 파일/ 로 (2026-11-17)
  // t54a: { file: "slide-t54a.webp", label: "새 쪽" }, // 55쪽 Data/이미지_51 「우리는 확증편향에 빠졌다는 사실조차…」 (17-26)
  t54a: { file: "slide-t54a.webp?v=2", label: "새 쪽" }, // 36 그림 교체 · 32-2: Data/이미지_86
  t55a: { file: "slide-t55a.webp", label: "새 쪽" }, // 35-1: 바탕 = 끝 모습 Data/이미지_101, 처음 모습 겹은 SLIDE_LAYERS // 34-9: t54b 를 지우고 넣은 쪽
  t57c: { file: "slide-t57c.webp", label: "새 쪽" }, // 24-3: 58쪽 Data/이미지_73 「뒤집어서 생각하고, 다양한 가능성을 살펴봐야 합니다.」
  t57d: { file: "slide-t57d.webp", label: "새 쪽" }, // 24-3: 59쪽 Data/이미지_74 「하지만 확증편향에 빠져 있을 땐 다른 가능성이 눈에 들어오지 않습니다.」
  t57a: { file: "slide-t57a.webp?v=3", label: "새 쪽" }, // 33-10: Data/이미지_91 「확증편향 인지하기」 // 요청사항22 22-2: Data/이미지_71 · 59쪽 Data/이미지_52 「수사 포인트 · 인지하기!」 (17-24 새 쪽 1)
  // 요청사항19 (2026-11-15): 그림이 온 새 쪽
  t41a: { file: "slide-t41a.webp?v=2", label: "새 쪽" }, // 33-4: Data/이미지_89 「수사를 방해한 의문의 함정」 // 43쪽 Data/이미지_55 「여러분은 지금 함정에 빠졌습니다. 함정에서 빠져나오기 위해서는…」 (19-2)
  t52a: { file: "slide-t52a.webp", label: "새 쪽" }, // 53쪽 Data/이미지_56 「확증편향에 갇혔는지 알아차리기 어려운데 어떻게 하나요?」 (19-32)
  t17a: { file: "slide-t17a.webp?v=2", label: "새 쪽" }, // 30-14: Data/이미지_79 (「같은 결론」) // 요청사항20 20-10: 17쪽 Data/이미지_57 「탈출 조건 안내」
  t39a: { file: "slide-app1.webp", label: "새 쪽" }, // 요청사항27 27-1: 39쪽 「02 영상 수사 시작」 (Data/이미지_16, 예전 1차 수사 쪽 가운데 그림)
  t65a: { file: "slide-t65a.webp?v=2", label: "새 쪽" }, // 35-2: 끝 모습 = Data/이미지_102 (아래 띠), 띠 없는 겹은 SLIDE_LAYERS // 34-2: Data/이미지_95
  t65b: { file: "slide-t65b.webp", label: "새 쪽" }, // 34-2: Data/이미지_96
  t68a: { file: "slide-t68a.webp", label: "새 쪽" }, // 34-2: Data/이미지_97
  t98a: { file: "slide-t98a.webp?v=2", label: "새 쪽" }, // 36-27 그림 교체 · 34-2: Data/이미지_98
  t98b: { file: "slide-t98b.webp?v=2", label: "새 쪽" }, // 36-27 그림 교체 · 34-2: Data/이미지_100
  // 요청사항36 36-25 (2026-12-13): 활동 3 예고 · 도전마다 첫 쪽 (그림 = 작업 E)
  a3pre: { file: "slide-a3pre.webp", label: "새 쪽" },
  ch1pre: { file: "slide-ch1pre.webp", label: "새 쪽" },
  ch2pre: { file: "slide-ch2pre.webp", label: "새 쪽" },
  ch3pre: { file: "slide-ch3pre.webp", label: "새 쪽" },
  t63a: { file: "../sx/shot/t63a.webp", label: "새 쪽" }, // 요청사항38 38-21: 그림 쪽으로 (목차 · 보조 화면 그림 = SX_SHOT)
  t100a: { file: "../sx/shot/t100a.webp", label: "새 쪽" }, // 요청사항43 43-6 (목차 · 보조 화면 그림 = SX_SHOT)
  t100b: { file: "../sx/shot/t100b.webp", label: "새 쪽" }, // 요청사항43 43-7
  t62a: { file: "slide-t62a.webp", label: "새 쪽" } // 33-9: Data/이미지_90 · 33-12: t57b 지움 (그림은 Project_Rev.20에서 뺀 파일/) // 59쪽 Data/이미지_51 (54쪽 t54a 와 같은 그림, 19-3 답변 칸 비어 있어 「가」 = 두 쪽 모두에) · ▶ 옆 「스킬 획득하기」 그대로
};
// 요청사항35 35-4 (2026-12-09): 38쪽 태블릿 시범(feed.js demoPickAuto)이 첫 바퀴를 마치면 그때 큰 알림 「패드를 보세요」(2초, 한 번)
window.addEventListener("message", (e) => {
  if (e.data?.demoLoop !== 1 || deckEntry() !== "app1a") return;
  const sides = document.querySelector(".deck-sides");
  if (sides && !sides.querySelector(".pad-alert")) sides.insertAdjacentHTML("beforeend", `<div class="pad-alert" aria-hidden="true">패드를 보세요</div>`);
});
const isAppEntry = (e) => typeof e === "string" && e in APP_SLOTS;
const isImageEntry = (e) => typeof e === "number" || e in SLIDE_EXTRA;
// 같은 파일 이름으로 바꾼 슬라이드는 여기 번호를 올려 브라우저가 새 그림을 받게 함
const SLIDE_VER = { 17: 2, 29: 2, 43: 3, 37: 3, 16: 4, 18: 5, 19: 3, 22: 2, 23: 2, 24: 2, 25: 2, 28: 3, 30: 2, 34: 6, 35: 2, 13: 2, 36: 2, 40: 2, 41: 2 }; // 요청사항36 (2026-12-13): 34 · 40 · 41 · 13 · 36 · 43 그림 교체로 1씩 // 31-3: 34 = Data/이미지_83 // 요청사항30 30-14: 18 = Data/이미지_80 (「시작 전 단서카드를 열어 보지 않기!」) // 2026-11-15 요청사항17: 16 = Data/이미지_45 (17-1), 18 = 이미지_44 (17-8), 34 = 이미지_46 (17-22) // 34 = 43쪽, 2026-11-10 Data/이미지_30 으로 교체 // 43 = 61쪽, 2026-11-08 Data/이미지_28 로 교체 (요청사항6 6-9) // 28·34·35 = 2026-11-06 Data/이미지_17·19·20 으로 교체 // 22∼25 = 21쪽 틀 + 숫자로 다시 만든 그림(목차용, 2026-11-04)
// 이전 메모: // 16쪽 CASE FILE 단서카드 지급 수정본 (2026-11-01) · 18쪽 단서 카드 안내, 30쪽 탈출 실패 (Data/이미지_03·01), 19쪽 단서카드 지급 (Data/이미지_09) (2026-11-04)
// 요청사항24 24-10 (2026-11-19): 웹앱 쪽 · 41쪽(원 그래프) = 메인 화면 캡처본 (media/slides/cap-<쪽 이름>.webp, 1920×1080 을 960×540 으로). 영상 단계 쪽은 빼고 영상의 작은 그림 그대로
// 보조 화면 「현재 화면」 · 「▶ 다음 화면」 · 목차의 작은 그림이 씀. 메인 화면 배치나 글이 바뀌면 다시 찍고 CAP_VER 를 올림
const CAP_VER = 21; // 요청사항43: 전체 107쪽(43-6 · 43-7) · 도전 탭 · 「도전 N」 노랑(43-1) · 도전 쪽 수첩 화살표 · 「지금」 · 수첩 머리(43-3) · 학생 단계 꼬리표 그림으로 30장 다시 찍음 // 요청사항42: 29쪽 수첩 버튼 없음(42-11) · 31쪽 「단서카드 3쪽」 동그라미(42-14) · 66쪽 한 단계 입력 화면(42-23) · CCTV 뒤 멈.추.다 패드 그림(보류 · 확신 -)으로 4장 다시 찍음 (나머지 26장은 같아 그대로) // 요청사항41: 패드 크기 · 패드 속 그림(41-14) · 수첩 안 버튼(41-17 · 41-19)으로 수첩 쪽 19장 다시 찍음 (나머지 11장은 같아 그대로) // 요청사항40 끝 점검: 도전 2 다 · 도전 3 멈 학생 화면 그림(위 끝까지 든 칸)으로 2장 다시 찍음 (cap-app3-2-da · cap-app3-3-stop) // 요청사항40: 학생 화면 글 크기(40-20) · 맨 위 바 도전 탭 · 수첩 아래 멈추다 열기(40-19) · 도전 상자(40-18) · 수첩 형광(40-21) · 62쪽 글(40-16)로 28장 다시 찍음 (cap-app1 · cap-28 은 같아 그대로) // 요청사항39: 제출 고리 없앰(39-12) · 넘김 표시 구석으로 · 도전 2 추 · 다, 활동 4 패드 그림(39-9)으로 30장 다시 찍음 // 요청사항38 38-26 마저: cap-app3-3-reflect (89쪽 결과 상자 크게) // 요청사항38 끝 점검: cap-app4 (패드 그림 app4 다시 찍음) // 요청사항38: 새 쪽 번호(105쪽) · 수첩 형광 · 도전 버튼 줄 · 현행 학생 화면 그림으로 30장 다시 찍음 // 요청사항37 마무리 (2026-12-13): 웹앱 쪽 무대 남색(37-21) · SciFi 학생 화면 그림 · 102쪽 알림 판으로 30장 다시 찍음 // 요청사항36 (2026-12-13): ◀ ▶ 없앰 · 넘김 표시 · 수첩 안내말 · 새 버튼 모양 · 학생 화면 그림(새 화살표 · 선택지)으로 30장 다시 찍음 // 요청사항34 (2026-12-09): 새 쪽 다섯으로 전체 108쪽 · 38쪽 시범 글씨로 30장 다시 찍음 // 요청사항33 (2026-12-08): 전체 103쪽 · 38쪽 시범 패드 · 71쪽 패드 가운데 · 발표자 뽑기 설명으로 30장 다시 찍음 // 요청사항32 (2026-12-06): 새 쪽 둘로 쪽 번호(N / 104쪽)가 바뀌어 30장 다시 찍음 // 요청사항30 (2026-12-06): 수첩 글씨체 · 맨 위 바 쪽 번호 자리로 30장 다시 찍음 // 요청사항29 (2026-12-03): 맨 위 바 · 38쪽 연습 화면 · 수첩 한 줄 · 도전 소개 틀로 30장 다시 찍음 // 요청사항28 28-10 (2026-12-02): 맨 위 바 효과음 스위치로 30장 다시 찍음 // 요청사항27 (2026-11-30): 30장 모두 다시 찍음 (27-1 로 쪽 수 102 · 27-16 효과음 버튼 · 27-22 수첩 · 27-23 학생 화면 · 27-26 결과 돌아보기) // 26-4 (2026-11-22): 학생이 패드를 쓰는 쪽 19장을 새 배치(왼쪽 학생 화면 · 오른쪽 안내말과 학생 수)로 다시 찍음
const deckHasCap = (e) => (typeof APP_SLOTS !== "undefined" && APP_SLOTS[e] && APP_SLOTS[e]?.stage?.step !== "video") || (typeof R39_ENTRY !== "undefined" && String(e) === String(R39_ENTRY));
const deckCapSrc = (e) => `./media/slides/cap-${String(e).replace(/:/g, "-")}.webp?v=${CAP_VER}`;
const deckSlideSrc = (n) => SX_SHOT.has(String(n)) ? sxShotSrc(n) : (SLIDE_EXTRA[n] ? `./media/slides/${SLIDE_EXTRA[n].file}` : `./media/slides/slide-${pad2(n)}.webp${SLIDE_VER[n] ? `?v=${SLIDE_VER[n]}` : ""}`);
// 쪽 번호 = 뷰어 순서 (2026-11-04): 화면 위·목차·보조 화면·다음 쪽 버튼의 "N쪽"이 모두 1∼57 차례 번호. "16-1쪽" 같은 쪽 이름은 쓰지 않음
// (SLIDE_EXTRA 의 label 과 파일 이름의 번호는 원래 PDF 쪽 번호로, 화면에는 나오지 않음)
const entryNo = (e) => DECK_ORDER.findIndex((x) => String(x) === String(e)) + 1;
const entryName = (e) => (isAppEntry(e) ? APP_SLOTS[e].label : typeof e === "string" && SLIDE_VIDEO[e] ? SLIDE_VIDEO[e].label : e === "classdiff" ? "우리 반의 변화" : ""); // 36-28: 목차 칸 이름 // 웹앱 칸·영상 칸만 이름이 붙음
const entryLabel = (e) => `${entryNo(e)}쪽${entryName(e) ? " · " + entryName(e) : ""}`;

// ----- 열기 / 연결 / 제거 -----

// 주소를 열었을 때: 뷰어를 띄우고 방을 준비 (저장된 방이 살아 있으면 그 방, 아니면 새 방 · phase "ready")
async function deckOpen() {
  deckCode = null;
  deckIndex = 0; // 주소를 열면 항상 PDF 1쪽부터
  deckMount();
  deckRender();
  fxPreload();
  if (typeof sfx !== "undefined" && sfx.preload) sfx.preload(); // 7-3: 탈출 실패 소리 파일을 미리 받아 둠
  if (!configured) return;
  // 저장된 방은 오늘 만든 방일 때만 다시 씀 (오래된 방은 자동 정리로 수업 중에 지워질 수 있으므로 새 방)
  const saved = localStorage.getItem("teacher_room");
  const room = saved ? await findRoom(saved) : null;
  const today = room?.created_at && new Date(room.created_at).toDateString() === new Date().toDateString();
  deckCode = today ? saved : await newRoom("ready");
  // 2026-11-06 · 다시 쓰는 방이 활동 중(ready·waiting 이 아님)으로 남아 있으면, 학생이 들어오자마자 그 활동을 보지 않도록 대기 화면으로 돌려 둠.
  // 지금 단계는 기억해 두고, 교사가 그 활동 칸에 다시 도착하면 deckEnterSlot 이 그 단계부터 이어 줌
  if (today && room && ![READY_PHASE, WAIT_PHASE].includes(room.phase)) {
    localStorage.setItem("deck-resume:" + saved, room.phase);
    await updateRoom(saved, { phase: WAIT_PHASE });
  }
  deckRender();
}

// 상단 바 "새 방": 지금 방을 버리고 새 방 코드 (학생은 새 QR 로 다시 들어와야 함)
async function deckNewRoom() {
  if (!configured) return;
  const msg = deckCode
    ? `새 방을 만들까요?\n지금 방(코드 ${deckCode})에 접속한 학생 번호와 제출한 답이 모두 초기화되고, 학생 화면과 보조 화면에서 새 방 코드를 입력해야 합니다.` // 30-8: 「초기화」
    : "새 방을 만들까요?";
  if (!(await uiConfirm(msg))) return;
  await deckMakeRoom();
}
async function deckMakeRoom() {
  const old = deckCode;
  const code = await newRoom("ready");
  if (!code) return;
  if (teacherChannel) sb.removeChannel(teacherChannel);
  if (old) updateRoom(old, { phase: ROOM_MOVED }); // 25-4: 옛 방에 열려 있던 학생 화면 · 보조 화면 = 새 방 코드 칸
  deckCode = code;
  if (isAppEntry(deckEntry())) await deckEnterSlot(deckEntry());
  deckRender();
  flash(`새 방 ${code} 을 만들었습니다. 학생 화면과 보조 화면에 새 방 코드를 입력해 주세요.`);
}

// 2∼12쪽 효과 이미지(배경·글줄)를 미리 받아 해독해 둠 → 쪽을 넘길 때 검은 화면 없이 바로 그려짐
const fxCache = [];
function fxPreload() {
  if (typeof SLIDE_FX === "undefined" || fxCache.length) return;
  for (const fx of Object.values(SLIDE_FX)) {
    for (const name of [fx.bg, ...fx.lines.map((l) => l.img)]) {
      const im = new Image();
      im.src = "./media/slides/fx/" + name;
      if (im.decode) im.decode().catch(() => {});
      fxCache.push(im);
    }
  }
}

// 교사 화면이 그려질 때마다 호출: 방 코드를 뷰어에 연결
function deckAttach(code) {
  if (deckCode === code && document.getElementById("deck")) return;
  const firstAttach = !deckCode;
  deckCode = code;
  deckMount();
  deckRender();
  // html 자리에서 방이 막 만들어졌으면 그 자리의 활동으로 맞춤 (①에서는 이미 pick 이라 변화 없음)
  if (firstAttach && isAppEntry(deckEntry())) deckEnterSlot(deckEntry());
}

function deckMount() {
  if (!document.getElementById("deck")) {
    const host = document.createElement("div");
    host.id = "deck";
    document.body.append(host);
  }
  document.body.classList.add("deck-on");
  if (location.protocol !== "file:") ytLoadApi(); // 요청사항18 18-5: 유튜브 재생기 스크립트를 뷰어를 열 때 미리 받음
}

function deckDetach() {
  document.getElementById("deck")?.remove();
  document.body.classList.remove("deck-on", "deck-slide");
  deckCode = null;
}

// ----- 이동 -----

// 좌우 버튼·키보드: 다음 칸이 html 자리면 확인 창
async function deckStep(d) {
  if (document.getElementById("uiConfirm")) return;
  if (d > 0 && deckNoticeOpen()) return;
  if (d > 0 && deckPreMsg()) return;
  if (deckStepReveal(d)) return;
  const sc = DECK_SCENES[deckEntry()]; // 38-10: 합친 쪽 안에서는 장면을 넘김
  if (sc && sc[deckScene + d] !== undefined) return deckSceneGo(deckScene + d);
  const i = deckIndex + d;
  if (i < 0 || i >= DECK_ORDER.length) return;
  if (d < 0 && deckEntry() === "t39a" && typeof tvBackFromT39a === "function") return tvBackFromT39a(); // 27-1: 38쪽으로 = 40쪽에서 ◀ 를 누를 때와 같은 확인
  deckGo(i, d); // 요청사항15 15-10 (안내 창 A-13): 패드 쪽으로 들어갈 때 묻는 창 없앰. ▶ 옆 설명 「학생 패드가 열립니다」
}

// html 자리에서 나가기: 확인 창
// pending · what: 아직 제출하지 않은 학생이 있을 때 확인 창 첫 줄 「아직 N명이 ○○을 제출하지 않았습니다.」 (「그래도 다음 쪽」 · 웹앱 쪽 ▶)
async function deckLeave(i, pending = 0, what = "") {
  if (document.getElementById("uiConfirm")) return;
  if (i < 0 || i >= DECK_ORDER.length) return;
  // what 에 「N명」이 들어 있으면 그 문장을 그대로 씀 (예: 「아직 N명이 시청 기록을 끄지 않았습니다.」)
  const josa = (w) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? "을" : "를");
  const head = pending > 0 && what ? (what.includes("N명") ? what.replace("N명", `${pending}명`) : `아직 ${pending}명이 ${what}${josa(what)} 제출하지 않았습니다.`) + "\n" : "";
  // 2026-11-07 요청사항4 54번: ③ 활동 3 → 바로 다음 CCTV 풀버전은 학생에게 보여 주는 「새 소식」 카드 (TV 에 보임)
  if (deckEntry() === "app3:clear" && deckEntry(i) === "cctv" && i === deckIndex + 1) {
    if (head && !(await uiConfirm(`${head}그래도 다음 쪽으로 넘길까요?`))) return;
    // 요청사항13 13-30: 7-12 메신저 창 대신 CCTV 쪽에 도착하면 메일 알림 (SLIDE_NOTICE · 확인 창 없이 바로 넘어감)
    return deckGo(i);
  }
  // 19번 · 웹앱 칸끼리(② 알고리즘 설정 ↔ ② 재수사)는 학생 화면이 그대로이므로 안내만 다르게
  if (!head && i > deckIndex) return deckGo(i); // 15-10 (A-12): 안 낸 학생이 없으면 다음 쪽으로 창 없이 (◀로 나갈 때는 그대로 묻기)
  const msg = deckHoldThrough(deckEntry(), i) ? `${PAD_PAGE}를 나가고 ${entryLabel(deckEntry(i))} 슬라이드로 이동할까요?\n${deckEntry() === "app4" ? "학생 화면은 그대로입니다." : "학생 화면은 기다림 안내 그대로입니다."}` : isAppEntry(deckEntry(i)) ? `${entryLabel(deckEntry(i))} 페이지로 이동할까요?` : `${PAD_PAGE}를 나가고 ${entryLabel(deckEntry(i))} 슬라이드로 이동할까요?\n학생 화면은 기다림 화면으로 바뀝니다.`;
  if (!(await uiConfirm(head + msg))) return;
  deckGo(i);
}

// ----- 2026-11-07 요청사항4 56번 (다시): 웹앱 쪽 좌우 ◀ ▶ = 수업 흐름 -----
// 교사 화면(teacher.js tvFlowSet)이 지금 단계의 흐름을 알려 줌: next(▶ = 오른쪽 바의 다음 단계 버튼과 같은 동작) · nextOff(그 버튼을 누를 수 없음)
// · prev(◀ = 되돌릴 수 있는 앞 단계) · block(되돌릴 수 없으면 안내 창 문구). 흐름이 없으면 쪽 이동(앞 · 다음 쪽 확인 창)
// 25-3: 학생이 패드에서 고르거나 입력해야 하는 쪽 (38 · 39 · 66 · 68 · 69쪽, 도전의 시작 · 멈 · 실제 상황 · 추 · 다 · 적용, ④). 함께 보는 쪽(41쪽, 소개, 결과 돌아보기, 핵심, 영상, 모든 도전 완료)은 빼고
const PAD_ENTRIES = new Set(["app1a", "app1", "app2a", "app2:watch", "app2:input", "app4"]);
const PAD_STEPS = new Set(["start", "stop", "real", "chu", "da", "wrap"]);
const isPadEntry = (e) => PAD_ENTRIES.has(String(e)) || (typeof APP_SLOTS !== "undefined" && PAD_STEPS.has(APP_SLOTS[e]?.stage?.step));
const deckFlow = () => (typeof tvFlow !== "undefined" && tvFlow && tvFlow.entry === deckEntry() ? tvFlow : null);
async function deckAppSide(d) {
  if (document.getElementById("uiConfirm")) return;
  const f = deckFlow();
  if (d > 0) {
    if (f?.nextOff) return;
    if (f?.next) return f.next();
    return deckLeave(deckIndex + 1);
  }
  if (f?.block) return deckSideNote(f.block); // 15-10 (A-10): 창 대신 ◀ 옆에 2초
  if (f?.prev) return f.prev();
  return deckLeave(deckIndex - 1);
}
// 요청사항15 15-10 (A-10): ◀ 옆에 2초 뜨는 작은 글
function deckSideNote(text) {
  const box = document.querySelector(".deck-sides");
  if (!box) return;
  box.querySelector(".deck-side-note")?.remove();
  box.insertAdjacentHTML("beforeend", `<div class="deck-side-note">${escapeHtml(text)}</div>`);
  const el = box.lastElementChild;
  setTimeout(() => el.remove(), 2000);
}
// 좌우 버튼을 누를 수 있는지 다시 맞춤 (교사 화면이 새로 그려질 때)
// 36-3 · 36-4 (2026-12-13): 버튼이 없어져 넘김 표시만 맞춤. 넘겨도 될 때(흐림 · 막힘이 아닐 때)만 표시, 아직이면 표시 없음 (누르면 「아직 N명이 …」 확인 창)
function deckSidesSync() {
  if (!isAppEntry(deckEntry())) return;
  const f = deckFlow();
  deckTipSet(f?.tip && !f.dull && !f.nextOff ? f.tip : "", "", false); // 25-8: 웹앱 쪽 = 오른쪽 아래 고리 왼쪽 (deck-tip.app)
  document.querySelector(".deck-sides .deck-tip")?.classList.toggle("nav36-blink", Boolean(f?.blink)); // 9-1 · 7-9: 결과 돌아보기 「핵심」 차례
}
// 36-3: 예전 ◀ ▶ 버튼을 누를 수 있던 때 (막혀 있으면 누르기 · 스와이프 · 키도 막음. 예: 38쪽 모두 확정하기 전)
function deckCanGo(d) {
  const f = deckFlow();
  if (d > 0) return !f?.nextOff && (Boolean(f?.next) || deckIndex < DECK_ORDER.length - 1);
  return Boolean(f?.block || f?.prev) || deckIndex > 0;
}
// 36-3: 손으로 넘기기 (화면 누르기 · 스와이프 · 키 · 넘김 표시) = 예전 ◀ ▶ 와 같은 일 (슬라이드 쪽 deckStep, 웹앱 쪽 deckAppSide)
function deckNav(d) {
  if (document.getElementById("uiConfirm")) return;
  if (DECK_SCENES[deckEntry()]?.[deckScene + d] !== undefined) nav36Auto = true; // 40-6: 4쪽 안에서 장면을 넘기면 자동 진행 이어 감 (전: 첫 장면에서 넘길 때만)
  else nav36AutoStop(); // 4쪽 밖으로 (첫 장면에서 ◀ · 마지막 장면에서 ▶ · 다른 쪽)
  if (!isAppEntry(deckEntry())) return deckStep(d);
  if (deckCanGo(d)) deckAppSide(d);
}
// 36-3: 누르면 다음 쪽. 넘어가지 않는 곳 = 버튼 · 영상 · 초시계 · 패드 쪽 학생 화면 그림 · 오른쪽 수첩 · 맨 위 바 · 열린 창
const NAV36_OPEN = "#uiConfirm, #deckToc, #joinQr, #guideModal, #tut, #tvPick, .pre-fly";
const NAV36_NOCLICK = "button, a, input, textarea, select, label, video, iframe, [role=button], [onclick], .deck-bar, .tv5-pad, .tv5-side, .timer-page, .yt-page, .tv-yt, .yt-fail, #fsGate";
const nav36Here = (t) => Boolean(document.getElementById("deck")) && !document.body.classList.contains("monitor-on") && !document.querySelector(NAV36_OPEN) && Boolean(t.closest?.(".deck-stage, #app"));
let nav36SwipeAt = 0;
let nav36Touch = null;
document.addEventListener("click", (e) => {
  if (e.button || Date.now() - nav36SwipeAt < 500 || !nav36Here(e.target) || e.target.closest(NAV36_NOCLICK)) return;
  if (String(window.getSelection?.() || "")) return; // 글을 끌어 고른 것
  deckNav(1);
});
// 36-3: 스와이프 = 오른쪽에서 왼쪽으로 밀면 다음 쪽, 반대면 앞 쪽 (가로로 60px 넘게, 세로보다 1.5배 넘게)
document.addEventListener("touchstart", (e) => {
  const t = e.touches[0];
  nav36Touch = e.touches.length === 1 && nav36Here(e.target) && !e.target.closest("input, textarea, select, iframe, video, .deck-bar") ? { x: t.clientX, y: t.clientY } : null;
}, { passive: true });
document.addEventListener("touchend", (e) => {
  const s = nav36Touch;
  nav36Touch = null;
  const t = e.changedTouches[0];
  if (!s || !t) return;
  const dx = t.clientX - s.x, dy = t.clientY - s.y;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  nav36SwipeAt = Date.now();
  deckNav(dx < 0 ? 1 : -1);
}, { passive: true });
// ▶ 옆 설명 (슬라이드 쪽 = 영상 앞 「영상으로 알아보기」, 웹앱 쪽 = 누르면 일어날 일 + 「아직 N명…」)
// 슬라이드 쪽 ▶ 옆 기본 설명 (요청사항18 18-19 에서 함수로 묶음)
function deckNextTip(entry, next) {
  return next === null ? "" : slideNextTip(entry) ? slideNextTip(entry) : isAppEntry(next) ? "학생 패드가 열립니다" : "";
}
function deckTipSet(tip, sub, dull) {
  const el = document.querySelector(".deck-sides .deck-tip");
  if (!el) return;
  el.hidden = !tip;
  el.classList.toggle("dull", dull);
  el.classList.toggle("app", isAppEntry(deckEntry())); // 25-8 검수: 웹앱 쪽 = 오른쪽 아래 제출 고리 왼쪽 (▶ 왼쪽은 화면 글을 가림)
  el.classList.toggle("pad", isPadEntry(deckEntry())); // 26-4: 학생이 패드를 쓰는 쪽 = 오른쪽 칸 아래
  el.innerHTML = tip ? `${escapeHtml(tip)}<i class="nav36-arrow" aria-hidden="true"></i>` : ""; // 36-4: 글 + 화살표 (버튼 모양이 아님 · 눌러도 됨)
}

// 2026-11-07 (요청사항2_메인 35번) ② 알고리즘 설정에서 바로 다음 쪽(60쪽 MISSION 02, 다음이 ② 재수사)으로 갈 때는 학생 화면을 대기로 바꾸지 않음 → 기다림 안내 그대로
// 14-18: 사이에 슬라이드가 둘(59쪽 알고리즘과 여론 · 60쪽 MISSION 02)이어도 다음 웹앱 칸이 ② 재수사면 그대로
// 요청사항43 43-6: 100쪽(④)에서 바로 다음 101쪽(t100a)으로 갈 때도 학생 패드는 제출 뒤 화면 그대로 (102쪽으로 갈 때 기다림, deckGo)
const deckHoldThrough = (from, i) => (from === "app4" && i === deckIndex + 1 && deckEntry(i) === "t100a") || (from === "app2a" && i === deckIndex + 1 && DECK_ORDER.slice(i).find(isAppEntry) === "app2:watch") || (deckEntry(i) === "t39a" && (from === "app1a" || from === "app1")); // 20-6: 다음 웹앱 칸 = 재수사 · 27-1: 39쪽 그림(t39a)으로 갈 때도 학생 패드는 영상 재생 그대로

async function deckGo(i, d = 0) { // d < 0 = ◀ (38-10: 합친 쪽에 ◀ 로 오면 마지막 장면)
  if (deckBusy) return;
  i = Math.min(DECK_ORDER.length - 1, Math.max(0, Number(i) || 0));
  const from = deckEntry();
  const to = deckEntry(i);
  deckBusy = true;
  if (from !== to && typeof tvC03Z !== "undefined") tvC03Z = null; // 17-13: 40쪽 03 칸 확대는 그 쪽에 있는 동안만
  if (from !== to && typeof nb42T !== "undefined") nb42T = 0; // 요청사항42 42-14: 31쪽 수첩 동그라미는 쪽에 들어올 때마다 한 번 그려짐 (teacher.js nb42Circ)
  if (from !== to && typeof tvWrapRung !== "undefined") tvWrapRung = null; // 요청사항18 18-18: 적용 쪽 알림음은 도착할 때마다 한 번
  if (from !== to) document.getElementById("tvPick")?.remove(); // 요청사항21 21-2: 발표자 창은 그 쪽에 있는 동안만
  deckBack = i < deckIndex; // 뒤로 돌아온 것인지 (한 줄씩 쪽은 줄을 모두 보여 줌)
  if (typeof sfx !== "undefined") sfx.cancel(); // 떠나는 쪽의 남은 소리(대사 글자 소리 등) 끊기
  const split = SLIDE_SPLIT_IN.has(to) && i === deckIndex + 1 ? deckSplitTake() : null; // 요청사항18 18-21
  if (split) await split.ready; // 복사본 그림이 다 그려질 때까지 (복사본이 앞 화면 위에 똑같이 겹쳐 있어 보이는 것은 그대로)
  try {
    await fxExit(to); // 떠나는 쪽에 퇴장 효과가 있으면 재생 (보통 0.4초, 16쪽 확대 0.65초)
    if (from === "t39a" && i === deckIndex + 1) await deckSlideLeft(); // 요청사항29 29-7
    if (deckCode && ((isAppEntry(from) && !isAppEntry(to) && !deckHoldThrough(from, i)) || (from === "t100a" && to !== from && !isAppEntry(to)))) await deckPause(); // 43-7: 101쪽에서 나가면 그때 기다림
    if (i !== deckIndex) deckScene = d < 0 && DECK_SCENES[to] ? DECK_SCENES[to].length - 1 : 0;
    deckIndex = i;
    if (deckCode && isAppEntry(to)) await deckEnterSlot(to);
  } finally {
    deckBusy = false;
  }
  deckRender();
  if (split) deckSplitRun(split);
  // 요청사항29 29-7 (2026-12-03): 39쪽 그림 「02 영상 수사 시작」은 3초 뒤 저절로 40쪽 (◀ · 목차로 다시 와도 같음. 그 전에 ▶ · 키를 누르면 바로)
  clearTimeout(deckAutoT);
  if (to === "t39a") deckAutoT = setTimeout(() => deckEntry() === "t39a" && !document.getElementById("deckToc") && !document.getElementById("tut") && deckStep(1), 3000);
  if (from === "t39a" && to === "app1") document.getElementById("app")?.animate([{ transform: "translateX(100%)" }, { transform: "none" }], { duration: 500, easing: "ease-out" });
}
let deckAutoT = 0;
// 29-7: 39쪽 그림이 왼쪽으로 수평으로 밀려 나감 (그 뒤 40쪽이 오른쪽에서 들어옴)
function deckSlideLeft() {
  const el = document.querySelector(".deck-stage > :last-child");
  if (!el) return Promise.resolve();
  return el.animate([{ transform: "none" }, { transform: "translateX(-100%)" }], { duration: 500, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
}

// 요청사항18 18-21: ▶로 들어올 때 앞 화면이 가운데 세로선에서 반으로 갈라져 양옆으로 밀려 나간 뒤 보이는 쪽 (◀ · 목차로 올 때는 효과 없음)
const SLIDE_SPLIT_IN = new Set([35]); // 99쪽 「MISSION RESULT · 경고가 해제되었습니다!」 (앞 = 98쪽 멈.추.다 위치 보내기)
const SPLIT_MS = 800;
// 지금 화면(웹앱 쪽 = #app, 슬라이드 쪽 = 무대)을 복사해 두 반쪽으로
function deckSplitTake() {
  const src = isAppEntry(deckEntry()) ? document.getElementById("app") : document.querySelector(".deck-stage");
  if (!src) return null;
  const r = frameRect(src); // 25-10
  const bg = getComputedStyle(document.body).backgroundColor || "#020818";
  const wrap = document.createElement("div");
  wrap.className = "deck-split"; // 화면 전체 크기 · transform 이 있어 안의 position:fixed(오른쪽 바 등)도 이 칸 기준 = 화면과 같은 자리
  ["l", "r"].forEach((side) => {
    const half = document.createElement("div");
    half.className = `deck-split-half ${side}`;
    half.style.background = bg;
    const copy = src.cloneNode(true); // id 는 그대로 둠 (#app 모양 CSS). 0.8초 뒤 지움 · 문서 앞쪽의 원래 것이 먼저 찾힘
    // 쪽이 슬라이드로 바뀌면 body 이름표(deck-slide)가 바뀌어 #app · .tv-stage · .tv-bar 모양이 달라짐 → 지금 모양을 복사본에 그대로 적어 둠
    copy.style.display = getComputedStyle(src).display;
    const fix = ".tv-stage, .tv-bar";
    const orig = [...src.querySelectorAll(fix)];
    [...copy.querySelectorAll(fix)].forEach((el, k) => {
      const cs = orig[k] && getComputedStyle(orig[k]);
      if (cs) Object.assign(el.style, { width: cs.width, paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight, flex: "none" });
    });
    copy.querySelectorAll("iframe, video, audio").forEach((el) => el.remove());
    Object.assign(copy.style, { position: "absolute", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", margin: "0" });
    half.appendChild(copy);
    wrap.appendChild(half);
  });
  wrap.style.visibility = "hidden"; // 복사본 그림이 풀릴 때까지 숨김 (그동안은 원래 화면이 보임)
  document.body.appendChild(wrap);
  const imgs = [...wrap.querySelectorAll("img")];
  const ready = Promise.race([Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : null))), new Promise((res) => setTimeout(res, 400))]).then(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  return { wrap, ready: ready.then(() => { wrap.style.visibility = ""; }) };
}
// 새 쪽 그림이 풀린 뒤 갈라지기 시작 (그 전에는 복사본이 앞 화면 그대로 덮고 있음, 최대 0.8초)
function deckSplitRun({ wrap }) {
  const page = document.querySelector(".deck-stage > :last-child");
  const imgs = page ? (page.matches("img") ? [page] : [...page.querySelectorAll("img")]) : [];
  Promise.race([Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : null))), new Promise((res) => setTimeout(res, 800))]).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add("go")));
    setTimeout(() => wrap.remove(), SPLIT_MS + 100);
  });
}

// 요청사항10 10-1 의 「이 방은 이미 영상 수사를 시작한 방입니다. 새 방으로 처음부터 시작할까요?」 창은 요청사항27 27-27 (2026-11-30)로 없앰: 늘 지금 방을 이어서 함 (처음부터 = 맨 위 바 「새 방」)

// ----- 2026-11-11 요청사항10 10-2 · 10-3: 39쪽(28) = 그림 대신 「우리 반의 추리 결과」 원 그래프 + 항목별 발표자 뽑기 (예전 그림 slide-28 은 media 에 그대로 보관) -----
// 사람 수 = 1차 수사 결과(kongi_judgment)를 낸 학생(하차 제외). 발표자 = 그 항목에서 확신이 가장 높은 학생(같으면 무작위), 「다음 학생」 = 뽑힌 학생 빼고 그다음
// 뽑은 기록은 이 TV 창에만(sessionStorage tv_r39), 항목마다 마지막으로 뽑힌 학생 = 활동 1 발표자(tv_p39 → 60쪽 한 명 뽑기에서 뺌, teacher.js tvPickDo)
const R39_ENTRY = 28;
const R39_COLORS = ["#52d9ff", "#ffd84a", "#ff8fb1", "#9b8cff"];
const r39Key = () => `tv_r39:${deckCode}`;
function r39State() {
  try {
    return JSON.parse(sessionStorage.getItem(r39Key())) || {};
  } catch {
    return {};
  }
}
const r39Votes = (resp) => resp.filter((x) => x.phase === "kongi_judgment").map((x) => ({ nick: x.nickname, v: parseVerdict(x.answer) })).filter((x) => x.v);
function r39Markup(entry) {
  if (entry !== R39_ENTRY) return null;
  return `<div class="fx-page r39-page"><div class="r39"><h2>'콩이에게 무슨 일이 있었는지' <b>우리 반의 추리 결과</b></h2><div class="r39-body"></div><div class="r39-foot"></div><p class="r39-note">발표를 거부하면 「다음 학생」을 누릅니다. 그렇게 추리한 이유를 들어 봅시다.</p></div></div>`; // 요청사항38 38-14: 노란 글 바꿈 // 요청사항17 17-16 · 요청사항21 21-2: 둘째 문장은 팝업 창으로 · 21-3: 단서카드 줄
}
// 조각 가운데 글자 자리 (위에서 시계 방향, 반지름 32 %). 5 % 아래 조각은 글자 없음
const r39LabelPos = (from, frac) => {
  const t = (from + frac / 2) * 2 * Math.PI;
  return { left: 50 + 32 * Math.sin(t), top: 50 - 32 * Math.cos(t) };
};
async function r39Fill(el) {
  const body = el.querySelector(".r39-body");
  const foot = el.querySelector(".r39-foot");
  if (!deckCode) {
    body.innerHTML = `<p class="r39-none">방이 연결되지 않아 결과를 보일 수 없습니다.</p>`;
    return;
  }
  const resp = await fetchActive(deckCode, 0);
  if (!el.isConnected) return;
  const joined = resp.filter((x) => x.phase === "joined").length;
  const votes = r39Votes(resp);
  const N = votes.length;
  const st = r39State();
  let at = 0;
  const stops = [];
  const labels = [];
  const rows = verdictOptions
    .map((name, i) => {
      const who = votes.filter((x) => x.v.choice === i);
      const f = N ? who.length / N : 0;
      if (f > 0) {
        stops.push(`${R39_COLORS[i]} ${(at * 100).toFixed(2)}% ${((at + f) * 100).toFixed(2)}%`);
        if (f >= 0.05) {
          const p = r39LabelPos(at, f);
          labels.push(`<span style="left:${p.left.toFixed(1)}%;top:${p.top.toFixed(1)}%">${Math.round(f * 100)} %</span>`);
        }
      }
      at += f;
      const mine = (st[i] || []).filter((n) => who.some((x) => x.nick === n));
      const last = who.find((x) => x.nick === mine[mine.length - 1]);
      const all = mine.length >= who.length;
      const btn = !who.length
        ? `<span class="r39-pk none">—</span>`
        : last
          ? `<button type="button" class="r39-pk got" onclick="r39Pick(${i})" ${all ? "disabled" : ""}>${escapeHtml(last.nick)} · 확신 ${last.v.pct} %<em>${all ? "모두 뽑음" : "다음 학생 ▸"}</em></button>`
          : `<button type="button" class="r39-pk" onclick="r39Pick(${i})">발표자 뽑기</button>`;
      return `<div class="r39-row${who.length ? "" : " zero"}"><i style="background:${R39_COLORS[i]}"></i><b>${escapeHtml(name)}</b><span class="r39-num">${who.length}명 <small>· ${Math.round(f * 100)} %</small></span>${btn}</div>`;
    })
    .join("");
  body.innerHTML = `<div class="r39-pie" style="background:${stops.length ? `conic-gradient(${stops.join(",")})` : "#0f2840"}">${labels.join("")}</div><div class="r39-list">${rows}</div>`;
  foot.textContent = `제출 ${N} / ${joined}명 · 비율은 1차 수사 결과를 낸 학생 기준`;
}
// 항목 i 의 다음 발표자 (뽑힌 학생 빼고 확신이 가장 높은 학생, 같으면 무작위)
function r39Next(who, picked) {
  const left = who.filter((x) => !picked.includes(x.nick));
  if (!left.length) return null;
  const top = Math.max(...left.map((x) => x.v.pct));
  const pool = left.filter((x) => x.v.pct === top);
  return pool[Math.floor(Math.random() * pool.length)].nick;
}
async function r39Pick(i) {
  if (!deckCode) return;
  const who = r39Votes(await fetchActive(deckCode, 0)).filter((x) => x.v.choice === i);
  const st = r39State();
  const mine = st[i] || [];
  const nick = r39Next(who, mine);
  if (!nick) return;
  st[i] = [...mine, nick];
  sessionStorage.setItem(r39Key(), JSON.stringify(st));
  sessionStorage.setItem(`tv_p39:${deckCode}`, JSON.stringify(Object.values(st).map((a) => a[a.length - 1])));
  const el = document.querySelector(".deck-stage .r39-page");
  if (el) r39Fill(el);
  r39Pop(i, who.find((x) => x.nick === nick), st[i].length < who.length); // 요청사항21 21-2
}
// 요청사항21 21-2 (2026-11-17): 뽑으면 팝업 창 (69쪽 발표자 창과 같은 모양). 닫아도 그 항목 칸에는 뽑힌 번호가 남음
function r39Pop(i, x, more) {
  document.getElementById("tvPick")?.remove();
  if (!x) return;
  const box = document.createElement("div");
  box.id = "tvPick";
  box.className = "ui-modal pick";
  box.innerHTML = `<div class="ui-dialog tv-pick" role="dialog" aria-modal="true">
  <div class="tv-pick-no">${escapeHtml(x.nick)}<span class="tv-pick-say">탐정님께서 강하게 확신한 근거(영상 또는 댓글)를 알려주세요.</span></div>
  <div class="tv-pick-flow"><div><span>추리 결과</span><b>${escapeHtml(verdictOptions[i])} · 확신 ${x.v.pct} %</b></div></div>
  <div class="ui-row"><button type="button" class="btn alt" data-v="next"${more ? "" : " disabled"}>${more ? "다음 학생" : "모두 뽑음"}</button><button type="button" class="btn green" data-v="close">닫기</button></div>
</div>`;
  box.querySelector('[data-v="next"]').onclick = () => r39Pick(i);
  box.querySelector('[data-v="close"]').onclick = () => box.remove();
  document.body.appendChild(box);
}

// html 자리 도착: 방의 표시(활동 · 단계 · 결과 입력 열림)를 이 쪽의 값으로 다시 씀 (요청사항20 20-16, 2026-11-15)
// 학생 화면은 메인 화면이 있는 쪽의 화면. 앞에서 켜 둔 표시가 남지 않고, 학생이 낸 답은 그대로 (같은 칸에 다시 내면 덮어씀)
// (예전 16-1 「이미 지난 단계의 쪽 = 메인 화면은 보기만, 학생 패드는 기다림」은 없앰)
async function deckEnterSlot(slot) {
  const room = await fetchRoom(deckCode);
  if (!room) return;
  const s = APP_SLOTS[slot];
  const want = { extra_open: false, ...s.start };
  if (Object.keys(want).some((k) => room[k] !== want[k])) await updateRoom(deckCode, want);
  await teacher(deckCode);
}

// 16-1: 단계 쪽에서 ▶ · ◀ · 도전 탭으로 방의 단계가 바뀌면 메인 화면도 그 단계의 쪽으로 (쪽 번호가 따라 바뀜). 바뀌었으면 true
function deckFollow(room) {
  if (!document.getElementById("deck")) return false;
  const e = deckEntry();
  const slot = slotOf(e);
  if (slot !== "app3" && slot !== "app2") return false;
  const k = stageEntryOf(room);
  if (!k || k === e || slotOf(k) !== slot) return false;
  const i = DECK_ORDER.indexOf(k);
  if (i < 0) return false;
  deckIndex = i;
  deckRender();
  return true;
}
// 16-1 목차: 단계 쪽은 가장 멀리 열었던 단계까지 + 그다음 차례 하나만 (이 브라우저에 방마다 기억)
const deckFarKey = () => `deck-far:${deckCode}`;
function deckFar() {
  try {
    return JSON.parse(localStorage.getItem(deckFarKey())) || {};
  } catch {
    return {};
  }
}
function deckFarMark() {
  const slot = slotOf(deckEntry());
  if (!deckCode || (slot !== "app2" && slot !== "app3")) return;
  const far = deckFar();
  if ((far[slot] ?? -1) >= deckIndex) return;
  far[slot] = deckIndex;
  localStorage.setItem(deckFarKey(), JSON.stringify(far));
}
// 목차에서 고를 수 있는 마지막 쪽 (단계 쪽이 아니면 null = 어디든)
function deckFarLimit(e) {
  const slot = slotOf(e);
  if (slot === e || (slot !== "app2" && slot !== "app3")) return null;
  const first = DECK_ORDER.findIndex((x) => slotOf(x) === slot);
  const far = deckFar()[slot];
  const open = far === undefined ? first : DECK_ORDER.findIndex((x, j) => j > far && slotOf(x) === slot); // 36-25: 도전 사이 첫 쪽(chNpre)을 건너 그다음 단계 쪽
  return Math.max(first, open, slotOf(deckEntry()) === slot ? deckIndex : -1);
}

// html 자리에서 나감: 현재 단계를 기억해 두고 학생을 대기 화면으로
async function deckPause() {
  const room = await fetchRoom(deckCode);
  if (!room || room.phase === WAIT_PHASE) return;
  localStorage.setItem("deck-resume:" + deckCode, room.phase);
  await updateRoom(deckCode, { phase: WAIT_PHASE });
}

// ----- 그리기 -----

function deckRender() {
  const host = document.getElementById("deck");
  if (!host) return;
  const entry = deckSceneKey(); // 38-10: 합친 쪽은 지금 장면의 키 (쪽 번호 · 목차 · 보조 화면은 deckEntry = 3)
  const isApp = isAppEntry(entry);
  document.body.classList.toggle("deck-slide", !isApp);
  if (!AUTO36.has(entry)) nav36Auto = false;
  else if (deckFlyLast !== deckIndex) nav36Auto = true; // 40-6: 4쪽에 들어오면 자동 진행 (앞에서 · ◀ 로 5쪽에서 · 목차. 같은 쪽 안 장면 바꿈은 deckNav 가 정함) (전: 앞에서 올 때만)

  // 자동 넘김·효과음은 이 쪽의 그림이 준비되어 화면에 그려진 뒤(deckStartFx)에 시작. 다른 칸으로 가면 취소
  clearTimeout(deckTimer);
  clearInterval(ytTimer); // 앞 쪽 유튜브 끝 장면 감시 멈춤
  if (typeof sfx !== "undefined") sfx.cancel();
  deckTypeRun++; // 앞 쪽의 한 글자씩 효과 멈춤
  const at = deckIndex;
  const fly = ENTER_FLY.has(entry) && deckFlyLast !== null && deckFlyLast < deckIndex;
  const shrink = SLIDE_SHRINK_IN[entry] && deckFlyLast === deckIndex - 1 ? SLIDE_SHRINK_IN[entry] : null; // 13-15: 바로 앞 쪽에서 넘어올 때만
  const stampGo = Boolean(SLIDE_LAYERS[entry]) && deckFlyLast === deckIndex - 1; // 34-9 · 35-1 · 35-2: 바로 앞 쪽에서 넘어올 때만 겹 움직임
  const sxPrev = deckFlyLast === deckIndex - 1; // Rev.24 37-19: 바로 앞 쪽에서 옴 (SciFi 쪽 run 의 ctx.prev)
  deckFlyLast = deckIndex;
  const deckStartFx = (fresh) => {
    if (deckIndex !== at || (fresh && !fresh.isConnected)) return;
    if (fresh) {
      fresh.classList.remove("fx-hold"); // 멈춰 두었던 CSS 효과 시작
      fxTypeStart(fresh); // 한 글자씩 나오는 줄 (글자 경계에서만 열림) · 27-13: 다 나오면 ▶ 빛남
      fresh.querySelector(".boot-bar i")?.addEventListener("animationend", () => deckIndex === at && deckGlowNext()); // 27-15: 막대가 다 차면
      timerStart(fresh, entry); // 1분 초시계
      if (fresh.classList.contains("sx-page")) sxStart(fresh, entry, () => deckIndex === at && deckGlowNext(), { back: deckBack, prev: sxPrev, auto: nav36Auto && AUTO36.has(entry), alive: () => deckIndex === at && fresh.isConnected }); // SciFi: HTML 쪽 움직임
      if (nav36Auto && AUTO36.has(entry) && !deckGlowLater(entry) && !sxHas(entry)) { // 36-5: 7쪽처럼 끝 알림이 없는 쪽 = 줄 움직임이 끝나는 때
        const run = deckTypeRun;
        setTimeout(() => run === deckTypeRun && deckIndex === at && deckGlowNext(), Math.max(0, ...SLIDE_FX[entry].lines.map((l) => (l.delay + l.dur) * 1000)));
      }
    }
    if (SLIDE_SOUND[entry] && typeof sfx !== "undefined") sfx.play(SLIDE_SOUND[entry]); // 14-13: 44쪽도 들어오기 시작할 때 바로
    deckSfxSchedule(entry); // 대사 글자 소리·늦게 나는 소리
    if (AUTO_ADVANCE[entry] && !(AUTO_NOBACK.has(entry) && deckBack)) {
      deckTimer = setTimeout(() => {
        if (deckIndex === at) deckGo(at + 1);
      }, AUTO_ADVANCE[entry] + (ENTER_UP.has(entry) ? ENTER_MS : 0));
    }
  };

  // html 자리인데 방이 없으면 홈 화면, 방이 있으면 교사 화면(#app 에 그려져 있음)
  if (isApp && !deckCode) homeMenu();

  const prev = deckIndex > 0 ? deckEntry(deckIndex - 1) : null;
  const next = deckIndex < DECK_ORDER.length - 1 ? deckEntry(deckIndex + 1) : null;
  const codeLabel = deckCode ? `방 코드 <b>${escapeHtml(deckCode)}</b>` : "콩이 실종 사건";
  // 요청사항29 29-5 (2026-12-03): 「새 방」 버튼 = 방 코드 옆 새로고침 그림 (연결 전에는 누를 수 없음)
  const newRoomBtn = `<button class="deck-newroom" onclick="deckNewRoom()" ${configured ? "" : "disabled"} title="새 방을 만듭니다. 방 코드가 바뀌고, 접속한 학생 번호와 제출한 답이 모두 초기화됩니다." aria-label="새 방 만들기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  // 요청사항30 30-3 (2026-12-06): 쪽 번호 = 늘 「목차」 바로 왼쪽. 쪽 이름(그림 쪽) · 단계 이름(웹앱 쪽, .deck-head-t)은 쪽 번호 왼쪽에 붙음 (이름이 길어도 쪽 번호는 그 자리)
  const pos = `${!isApp && entryName(entry) ? `<span class="deck-pos-n">${escapeHtml(entryName(entry))} · </span>` : ""}${deckIndex + 1} / ${DECK_ORDER.length}쪽`; // 24-4: 웹앱 쪽은 앞 .deck-head 에 단계 이름 (teacher.js tvLayout)

  // 상단 바·좌우 버튼은 매번 새로 그리고, 무대(.deck-stage)는 유지함
  // → 새 슬라이드 이미지가 준비될 때까지 이전 슬라이드를 그대로 두어 검은 화면이 끼어들지 않음
  if (!host.querySelector(".deck-stage")) {
    host.innerHTML = `<nav class="deck-bar"></nav><div class="deck-sides"></div><section class="deck-stage"></section>`;
  }
  host.querySelector(".deck-bar").innerHTML = `<span class="deck-code">${codeLabel}</span>${newRoomBtn}
  ${isApp ? `<span class="deck-head">${typeof tvHeadNow !== "undefined" && tvHeadNow ? tvHeadNow : `<span class="deck-head-t">${escapeHtml(entryName(entry) || "")}</span>`}</span>` : ""}<span class="deck-pos">${pos}</span>
  <button class="deck-btn alt" onclick="deckToc()">목차</button>
  <a class="deck-btn alt" href="./media/clue-cards.pdf?v=4" download="단서카드_출력본.pdf" title="단서카드 출력본(PDF)을 내려받습니다">단서카드</a>
  <button class="deck-btn alt" onclick="deckQr()" title="학생 입장 QR과 주소를 띄웁니다">학생 링크 · QR</button>
  <button class="deck-btn alt" onclick="deckMonitor()" ${deckCode ? 'title="보조 화면을 새 창으로 엽니다."' : 'disabled title="Supabase 연결 뒤에 열 수 있습니다"'}>보조 링크</button>
  ${deckSfxBtn()}
  <button class="deck-btn alt" onclick="deckFullscreen()">전체화면</button>`;
  // 요청사항36 36-3 (2026-12-13): 양옆 ◀ ▶ 버튼은 없앰 = 화면 누르기 · 스와이프 · 키 (deckNav). 36-5: 자동 진행 중 = 왼쪽 위 · 38-10: 노란 딱지로 크게 + 앞에 깜빡이는 점 (마지막 장면에서 글이 다 나오면 사라지고 넘김 표시)
  host.querySelector(".deck-sides").innerHTML = nav36Auto ? `<div class="nav36-auto"><i aria-hidden="true"></i>자동 진행 중</div>` : "";
  host.querySelector(".deck-sides").insertAdjacentHTML("beforeend", `<button type="button" class="deck-tip nav36-go" hidden onclick="deckNav(1)"></button>${SLIDE_TODO[entry] && !isApp ? deckTodoHtml(entry) : ""}`);
  // 요청사항25 25-3 (2026-11-22): 학생이 패드로 고르거나 입력하는 쪽 = 도착할 때 가운데 큰 알림 「패드를 보세요」(2초) + 위쪽 가운데 딱지 「패드로 활동 중」(그 쪽에 있는 동안)
  if (isPadEntry(entry)) host.querySelector(".deck-sides").insertAdjacentHTML("beforeend", `${entry === "app1a" ? "" : `<div class="pad-alert" aria-hidden="true">패드를 보세요</div>`}<div class="pad-chip">패드로 활동 중</div>`); // 요청사항35 35-4: 38쪽 큰 알림은 시범 한 바퀴 뒤 (아래 demoLoop) // 14-12 · 웹앱 쪽은 teacher.js tvLayout 이 가운데 그림 위에
  const ready = next !== null && (SLIDE_PENDING[entry]?.glow || SLIDE_GLOW.has(entry) || (SLIDE_STEPS[entry] && deckBack)); // 36-4: 예전 ▶ 가 도착하자마자 빛나던 쪽
  if (!isApp) deckTipSet(SLIDE_NOTICE[entry] && !deckBack ? "영상 보기" : deckNextTip(entry, next) || (ready ? "다음 쪽" : ""), "", false); // 15-10 (A-13) · 요청사항18 18-19: 알림 카드가 떠 있는 동안 = 「영상 보기」(▶ = 영상 재생)
  if (isApp) deckSidesSync(); // 웹앱 쪽: 교사 화면이 알려 준 수업 흐름대로 (이미 그려져 있으면)
  fsGateSync(); // 25-9

  const stage = host.querySelector(".deck-stage");
  stage.hidden = isApp;
  if (isApp) {
    stage.innerHTML = "";
    deckStartFx(null);
  } else {
    const markup0 = sxMarkup(entry, fly) || ytMarkup(entry) || guideMarkup(entry) || stepsMarkup(entry) || fxMarkup(entry) || videoMarkup(entry) || glitchMarkup(entry) || newsMarkup(entry) || zoomMarkup(entry) || layerPageMarkup(entry, stampGo) || neonPageMarkup(entry, fly) || shrinkMarkup(entry, shrink) || recMarkup(entry) || timerMarkup(entry) || countMarkup(entry) || r39Markup(entry) || classDiffMarkup(entry) || pendingMarkup(entry) || `<img class="${fly ? "enter-fly" : ENTER_UP.has(entry) ? "enter-up" : SLIDE_FADE_IN.has(entry) ? "enter-fade" : ""}" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}">`;
    const goBtn = SLIDE_GO_BTN[entry] ? `<button type="button" class="btn green nav36-btn" onclick="deckNav(1)">${escapeHtml(SLIDE_GO_BTN[entry])}</button>` : ""; // 36-6
    const markup = goBtn ? vidBtnWrap(entry, markup0).replace(/<\/div>$/, goBtn + "</div>") : vidBtnWrap(entry, markup0);
    const old = [...stage.children];
    stage.insertAdjacentHTML("beforeend", markup);
    const fresh = stage.lastElementChild;
    fresh.classList.add("fx-hold"); // 그림이 준비될 때까지 효과를 멈춰 둠
    deckWhenReady(fresh, () => deckStartFx(fresh));
    if (fresh.classList.contains("vid-page")) videoStart(fresh);
    if (fresh.classList.contains("yt-page")) ytStart(fresh, entry);
    if (fresh.classList.contains("r39-page")) r39Fill(fresh);
    if (fresh.classList.contains("nav36-cd-page")) classDiffFill(fresh); // 36-28
    const img = fresh.matches("img") ? fresh : fresh.querySelector(".fx-bg");
    const keep = fresh.classList.contains("enter-fade") ? 500 : 0; // 페이드 인하는 동안 앞 쪽을 남겨 둠 (앞 쪽이 페이드 아웃했으면 이미 안 보임)
    const settle = () => (keep ? setTimeout(() => old.forEach((el) => el.remove()), keep) : old.forEach((el) => el.remove()));
    if (!img || img.complete) settle();
    else {
      img.addEventListener("load", settle, { once: true });
      img.addEventListener("error", settle, { once: true });
    }
    if (fresh.querySelector("#g2Count")) joinCountWatch(deckCode, "g2Count"); // 23-1: 1쪽 인원. 27-5: 앞 1쪽(같은 id)을 지운 뒤에 셈 (인원 줄이 늘 있어 먼저 부르면 옛 줄에 씀)
  }

  if (typeof tvLiveSync === "function") tvLiveSync(); // 29-6: 38쪽을 떠나면 연습 학생 화면을 지움
  deckReportPos(); // 보조 화면에 지금 쪽 알림
  ytPreSync(); // 요청사항18 18-5: 다음 쪽이 유튜브 영상이면 미리 불러 둠
  deckFarMark(); // 16-1: 목차에서 고를 수 있는 단계 쪽

  // 다음 슬라이드 미리 받아 두기 (영상이 있는 쪽이면 영상도)
  if (next !== null && !isAppEntry(next)) {
    if (isImageEntry(next)) {
      const im = new Image();
      im.src = deckSlideSrc(next);
    }
    if (SLIDE_VIDEO[next]) videoPreload(SLIDE_VIDEO[next].src);
    if (SLIDE_NEWS[next]) newsImages(next).forEach((src) => { const im = new Image(); im.src = src; });
    if (SLIDE_REC[next]) recImages(next).forEach((src) => { const im = new Image(); im.src = src; });
    if (SLIDE_LAYERS[next]) SLIDE_LAYERS[next].forEach(([f]) => { const im = new Image(); im.src = `./media/slides/fx/${f}?v=2`; }); // 35-1 · 35-2: 겹 그림도 미리 받아 둠
    if (SLIDE_TIMER[next]) timerImages(next).forEach((src) => { const im = new Image(); im.src = src; });
    if (SLIDE_COUNT[next]) ["p21-frame.webp", SLIDE_COUNT[next]].forEach((f) => { const im = new Image(); im.src = "./media/slides/fx/" + f; });
  }
}

// 요청사항27 27-16 (2026-11-30): 효과음만 끄고 켜는 버튼 (sound.js sfxOff). 끄면 지금 울리는 효과음도 바로 끊음
// 요청사항28 28-10 (2026-12-02): 글 「효과음」 + 밀어 켜는 스위치 (켬 = 동그라미 오른쪽 · 초록, 끔 = 왼쪽 · 회색). 글을 눌러도 같음
const deckSfxBtn = () => { const off = localStorage.getItem(SFX_OFF_KEY) === "1"; return `<button class="deck-btn alt sfx-btn${off ? " off" : ""}" role="switch" aria-checked="${!off}" onclick="deckSfxToggle(this)" title="${off ? "효과음을 다시 켭니다" : "효과음만 끕니다 (영상 소리는 그대로)"}">효과음<i class="sfx-sw" aria-hidden="true"></i></button>`; };
function deckSfxToggle(btn) {
  const off = localStorage.getItem(SFX_OFF_KEY) !== "1";
  localStorage.setItem(SFX_OFF_KEY, off ? "1" : "0");
  if (off && typeof sfx !== "undefined") sfx.cancel();
  btn.outerHTML = deckSfxBtn();
}

// 요청사항29 29-4 (2026-12-03): 보조 화면을 새 창으로 (1쪽 「보조 화면 열기」와 같음). 브라우저가 새 창을 막으면 주소를 알려 줌
function deckMonitor() {
  if (!deckCode) return;
  const url = monitorUrl(deckCode);
  if (window.open(url, "kongiMonitor")) return;
  prompt("브라우저가 새 창을 막았습니다. 아래 보조 화면 주소를 두 번째 모니터의 브라우저 주소창에 붙여 넣으세요.", url);
}

// ----- 슬라이드 위 영상 (SLIDE_VIDEO) -----

const videoCache = {};
function videoPreload(src) {
  if (videoCache[src]) return;
  const v = document.createElement("video");
  v.preload = "auto";
  v.muted = true;
  v.src = src;
  videoCache[src] = v;
}

// 배경 = 슬라이드 이미지(.fx-bg 로 두어 기존 교체 로직을 그대로 씀) + 그 위에 <video>
// full 칸은 슬라이드 없이 검은 바탕에 영상만 (16:9 안에 맞춤)
function videoMarkup(entry) {
  const v = SLIDE_VIDEO[entry];
  if (!v) return null;
  const style = v.full ? "left:0;top:0;width:100%;height:100%" : `left:${v.x}%;top:${v.y}%;width:${v.w}%;height:${v.h}%;border-radius:${v.radius || 0}`;
  const bg = v.full ? "" : `<img class="fx-bg" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}">`;
  return `<div class="fx-page vid-page${v.full ? " vid-full" : ""}" data-click="${v.click || "replay"}">${bg}<video class="vid-overlay" src="${v.src}" playsinline preload="auto" style="${style}"${v.full ? ` onplaying="this.parentNode.classList.add('vid-on')" onwaiting="this.parentNode.classList.remove('vid-on')"` : ""}></video>${v.full ? `<div class="yt-wait vid-wait"><p>${YT_WAIT_TEXT}</p></div>` : ""}<button class="vid-play" style="${style}" aria-label="재생">▶</button>${deckBack ? "" : noticeMarkup(entry)}</div>`;
}
// 13-30 · 알림 카드 (메일 = 제목 · 본문 · 첨부, 메시지 = 보낸 사람 · 말풍선). 아래 「영상 보기」 = 알림을 눌러도 같음
function noticeMarkup(entry) {
  const n = SLIDE_NOTICE[entry];
  if (!n) return "";
  const inner = n.kind === "mail"
    ? `<div class="vn-title">${escapeHtml(n.title)}</div><div class="vn-body">${escapeHtml(n.body)}</div><div class="vn-file">첨부 · ${escapeHtml(n.file)}</div>`
    : `<div class="vn-from">${escapeHtml(n.from)}</div><div class="vn-bubble">${escapeHtml(n.body)}</div>`;
  return `<div class="vid-notice ${n.kind}" role="button" tabindex="0"><div class="vn-card"><div class="vn-head"><i class="vn-ic" aria-hidden="true"></i><b>${escapeHtml(n.tag)}</b><span>지금</span></div>${inner}<span class="vn-go">영상 보기</span></div></div>`;
}
// 14-24 · 다음 쪽 앞 메시지: 처음 ▶ = 메시지를 띄움, 「영상 보기」까지 나온 뒤 ▶ = 다음 쪽, 나오는 중 ▶ = 무시 (모두 true)
function deckPreMsg() {
  const m = SLIDE_PRE_MSG[deckEntry()];
  const stage = document.querySelector(".deck-stage");
  if (!m || deckBack || !stage) return false;
  const old = stage.querySelector(".pre-msg");
  if (old) {
    if (old.classList.contains("ready") && !old.classList.contains("flying")) preMsgFly(old);
    return true; // 24-2: 움직이는 중에 ▶ = 무시
  }
  stage.insertAdjacentHTML("beforeend", `<div class="vid-notice msg pre-msg"><div class="vn-card"><div class="vn-head"><i class="vn-ic" aria-hidden="true"></i><b>새 메시지</b><span>지금</span></div><div class="vn-from">${escapeHtml(m.from)}</div><div class="pm-body"></div></div></div>`);
  const box = stage.querySelector(".pre-msg");
  const body = box.querySelector(".pm-body");
  const run = deckTypeRun; // 쪽을 넘기면 멈춤
  const later = (ms, fn) => setTimeout(() => run === deckTypeRun && box.isConnected && fn(), ms);
  later(900, () => body.insertAdjacentHTML("beforeend", `<div class="vn-bubble">${escapeHtml(m.body)}</div>`));
  later(1500, () => body.insertAdjacentHTML("beforeend", `<div class="vn-bubble typing"><i></i><i></i><i></i></div>`));
  later(3000, () => {
    body.querySelector(".typing")?.remove();
    // 요청사항24 24-2 (2026-11-19): 글자 말풍선 「영상 보기」 대신 영상 미리보기 말풍선 (첫 장면 그림 + 동그란 ▶ + 작은 글 「영상 보기」)
    body.insertAdjacentHTML("beforeend", m.thumb ? `<button type="button" class="vn-bubble pm-go pm-vid" aria-label="${escapeHtml(m.go)}"><span class="pm-thumb"><img src="${m.thumb}" alt=""><i class="pm-play" aria-hidden="true"></i></span><small>${escapeHtml(m.go)}</small></button>` : `<button type="button" class="vn-bubble pm-go">${escapeHtml(m.go)}</button>`);
    body.querySelector(".pm-go").addEventListener("click", () => {
      if (!box.classList.contains("flying")) preMsgFly(box);
    });
    box.classList.add("ready");
  });
  return true;
}
// 24-2: 미리보기 그림이 제자리에서 다음 쪽 영상 자리로 커지며 날아감 (약 1.2초, 메시지 창과 96쪽 그림은 어두워지며 사라짐)
// → 0.3초 멈춤 → 다음 쪽(영상 재생). 커진 그림 = 영상 첫 장면이라 끊김 없이 이어짐. 움직임 줄이기를 켠 기기 = 커지는 움직임 없이 서서히 바뀜
const PRE_FLY_MS = 1200;
const PRE_HOLD_MS = 300;
function preMsgFly(box) {
  const m = SLIDE_PRE_MSG[deckEntry()];
  const img = box.querySelector(".pm-thumb img");
  const nextE = deckEntry(deckIndex + 1);
  const v = typeof SLIDE_VIDEO !== "undefined" ? SLIDE_VIDEO[nextE] : null;
  const page = [...(document.querySelector(".deck-stage")?.children || [])].filter((el) => !el.classList.contains("pre-msg")).pop(); // 96쪽 그림 (메시지 창은 그 뒤에 붙어 있음)
  if (!m?.thumb || !img || !v || !page) return deckGo(deckIndex + 1);
  box.classList.add("flying");
  const a = frameRect(img); // 25-10: 틀 안 좌표
  const p = frameRect(page);
  const b = { left: p.left + (p.width * v.x) / 100, top: p.top + (p.height * v.y) / 100, width: (p.width * v.w) / 100, height: (p.height * v.h) / 100 };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fly = document.createElement("div");
  fly.className = "pre-fly";
  fly.innerHTML = `<div class="pre-fly-dim"></div><img class="pre-fly-img" src="${m.thumb}" alt="">`;
  document.body.appendChild(fly);
  const dim = fly.querySelector(".pre-fly-dim");
  const pic = fly.querySelector(".pre-fly-img");
  Object.assign(pic.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" });
  dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: PRE_FLY_MS, easing: "ease-in", fill: "forwards" });
  if (reduce) pic.animate([{ opacity: 0 }, { opacity: 1 }], { duration: PRE_FLY_MS, easing: "ease", fill: "forwards" });
  else {
    const sx = a.width / b.width;
    const sy = a.height / b.height;
    pic.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${sx}, ${sy})`, borderRadius: "14px" }, { transform: "none", borderRadius: "0px" }], { duration: PRE_FLY_MS, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" });
  }
  const at = deckIndex;
  setTimeout(() => {
    if (deckIndex !== at) return fly.remove();
    preFlyWait = fly;
    deckGo(at + 1);
    setTimeout(() => preFlyDone(fly), 2500); // 영상이 늦게 뜨더라도 덮개는 거둠
  }, PRE_FLY_MS + PRE_HOLD_MS);
}
let preFlyWait = null;
// 다음 쪽 영상이 첫 장면을 그리면 덮개(어둠 + 커진 그림)를 서서히 거둠
function preFlyDone(fly) {
  if (!fly?.isConnected || fly.dataset.out) return;
  fly.dataset.out = "1";
  if (preFlyWait === fly) preFlyWait = null;
  fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).onfinish = () => fly.remove();
}
// 지금 쪽에 닫히지 않은 알림이 있으면 닫고 영상 재생 → true (▶ · 키보드 →)
function deckNoticeOpen() {
  const page = document.querySelector(".deck-stage > .vid-page:last-child");
  if (!page || !page.querySelector(".vid-notice") || !page._noticeOpen) return false;
  page._noticeOpen();
  return true;
}

// 도착 즉시 재생. 브라우저가 소리 있는 자동 재생을 막으면 ▶ 버튼을 보여 주고 누르면 재생
// 영상 클릭: 일시정지 / 이어서 (끝난 뒤 누르면 처음부터). 29-11 로 replay(처음부터 다시)는 없앰
function videoStart(page) {
  const video = page.querySelector("video");
  const play = page.querySelector(".vid-play");
  if (preFlyWait) {
    // 24-2: 96쪽 미리보기에서 날아와 도착 = 첫 장면이 그려지면 덮개를 거둠
    const f = preFlyWait;
    const done = () => preFlyDone(f);
    video.addEventListener("playing", done, { once: true });
    video.addEventListener("error", done, { once: true });
    play.addEventListener("click", done, { once: true });
  }
  const run = () => {
    play.hidden = true;
    video.play().catch(() => {
      play.hidden = false;
    });
  };
  video.addEventListener("ended", () => page.isConnected && deckGlowNext()); // 27-13
  video.addEventListener("click", () => {
    if (!video.ended) { // 요청사항29 29-11 (2026-12-03): 모든 영상 쪽 = 누르면 멈춤 / 이어서, 끝난 뒤 누르면 처음부터
      if (video.paused) run();
      else {
        video.pause();
        play.hidden = false; // 27-17: 멈춘 동안 영상 가운데 재생 표시 (누르면 이어서)
      }
      return;
    }
    video.currentTime = 0;
    run();
  });
  play.addEventListener("click", run);
  const notice = page.querySelector(".vid-notice");
  if (notice) {
    play.hidden = true;
    page._noticeOpen = () => {
      notice.remove();
      run();
      deckTipSet(deckNextTip(deckEntry(), deckIndex < DECK_ORDER.length - 1 ? deckEntry(deckIndex + 1) : null), "", false); // 18-19: 영상이 시작되면 원래 설명
    };
    notice.addEventListener("click", page._noticeOpen);
    return;
  }
  run();
}

// ----- 2∼12쪽 등장 효과 (fx-spec.js 의 SLIDE_FX) -----

// 효과가 있는 쪽이면 배경 + 글줄 레이어 마크업, 없으면 null
// 쪽의 그림이 모두 읽히고 풀린(decode) 뒤, 화면에 한 번 그려지고 나서 run (2026-11-04)
// 예전에는 쪽에 도착한 순간 효과 시계가 돌기 시작해서, 그림이 늦게 그려지면 한 글자씩 나와야 할 줄이 통째로 나타났음(9·10쪽 둘째 줄)
function deckWhenReady(el, run) {
  const imgs = el.matches("img") ? [el] : [...el.querySelectorAll("img")];
  let done = false;
  let ran = false;
  const once = () => {
    if (ran) return;
    ran = true;
    run();
  };
  const go = () => {
    if (done) return;
    done = true;
    requestAnimationFrame(() => requestAnimationFrame(once)); // 한 번 그려진 뒤
    setTimeout(once, 150); // 창이 가려져 그리기가 멈춰 있어도 시작
  };
  Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))).then(go);
  setTimeout(go, 1500); // 그림을 못 읽어도 1.5초 뒤에는 시작
}

// ----- 효과음 예약 (Rev.1 · 2026-11-04) -----
// 소리를 오디오 시계로 미리 예약 (sfx.play(이름, 초)). 다른 칸으로 가면 sfx.cancel() 로 한꺼번에 끊김
function deckSfxSchedule(entry) {
  if (typeof sfx === "undefined") return;
  const at = (name, s) => sfx.play(name, s);
  (SLIDE_SOUND_LATER[entry] || []).forEach(([name, s]) => at(name, s));
  // 대사 글자 소리(TYPE_VOICE)는 미리 예약하지 않고, 글자가 실제로 나타나는 순간 fxTypeStart 가 냄
}

// 15쪽 뉴스 (2026-11-04): 배경·제목은 그대로, 흰 기사 화면이 오른쪽에서 밀려 들어와 살짝 튕기며 자리 잡음(0.55초)
// → 「속보」 표시가 튀어나와 깜빡임 + 알림음 → 아래 「※현재 경찰은…」 줄이 나타남. 그림은 slide-15.webp 를 배경·기사·아랫줄로 나눈 것
const SLIDE_NEWS = {
  15: {
    bg: "p15-bg.webp",
    panel: { img: "p15-panel.webp", x: 5.125, y: 18.111, w: 89.5, h: 74.111 },
    badge: { img: "p15-badge.webp", x: 83.75, y: 15.111, w: 10.5, h: 7.333 },
    foot: { img: "p15-foot.webp", x: 58.125, y: 93.111, w: 40.625, h: 4.444 }
  }
};
const newsImages = (entry) => { const n = SLIDE_NEWS[entry]; return [n.bg, n.panel.img, n.badge.img, n.foot.img].map((f) => "./media/slides/fx/" + f); };
function newsMarkup(entry) {
  const n = SLIDE_NEWS[entry];
  if (!n) return null;
  const [bg, panel, badge, foot] = newsImages(entry);
  const box = (p) => `left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%`;
  return `<div class="fx-page news-page"><img class="fx-bg" src="${bg}" alt="슬라이드 ${entryLabel(entry)}"><img class="news-panel" src="${panel}" style="${box(n.panel)}" alt=""><img class="news-badge" src="${badge}" style="${box(n.badge)}" alt="속보"><img class="news-foot" src="${foot}" style="${box(n.foot)}" alt=""></div>`;
}

// 지직거림 쪽 (SLIDE_GLITCH): 슬라이드 + 빨강·청록으로 어긋난 복사본 2장. 1초 동안 흔들리고 찢어진 뒤 복사본은 사라짐
function glitchMarkup(entry) {
  if (!SLIDE_GLITCH.has(entry)) return null;
  const src = deckSlideSrc(entry);
  return `<div class="fx-page glitch-page"><img class="fx-bg" src="${src}" alt="슬라이드 ${entryLabel(entry)}"><img class="gl gl-a" src="${src}" alt="" aria-hidden="true"><img class="gl gl-b" src="${src}" alt="" aria-hidden="true"><i class="gl-noise" aria-hidden="true"></i></div>`;
}

function fxMarkup(entry) {
  if (typeof SLIDE_FX === "undefined" || !SLIDE_FX[entry]) return null;
  const fx = SLIDE_FX[entry];
  const base = "./media/slides/fx/";
  const lines = fx.lines
    .map((l) => {
      const cls = l.fx === "type" ? (l.cuts ? "fx-line fx-typecut" : "fx-line fx-type") : l.fx === "fade" ? "fx-line fx-fade" : "fx-line";
      const style = `left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%;--delay:${l.delay}s;--dur:${l.dur}s;--steps:${l.steps || 1}`;
      const voiced = l.units ? l.units.map((u) => (/[^\s\[\]]/.test(u) ? 1 : 0)).join("") : "";
      const cuts = l.cuts ? ` data-cuts="${l.cuts.join(",")}" data-voiced="${voiced}" data-delay="${l.delay}" data-dur="${l.dur}"` : "";
      const go = SLIDE_FX_GO[entry] === l.img ? ` role="button" tabindex="0" title="다음 쪽" onclick="deckNav(1)"` : ""; // 27-14 · 36-5: 자동 진행도 멈춤
      const boot = SLIDE_BOOT[entry]?.line === l.img;
      const gl = boot ? ["gl-a", "gl-b"].map((g) => `<img class="fx-line boot-gl ${g}" src="${base}${l.img}" style="${style}" alt="" aria-hidden="true">`).join("") : ""; // 27-15: 글 복사본 2장 (빨강 · 청록)
      return `<img class="${cls}${go ? " fx-go" : ""}${boot ? " boot-txt" : ""}" src="${base}${l.img}" style="${style}"${cuts}${go} alt="">${gl}`;
    })
    .join("");
  const b = SLIDE_BOOT[entry];
  const bar = b ? `<div class="boot-bar" style="left:${b.bar.x}%;top:${b.bar.y}%;width:${b.bar.w}%;height:${b.bar.h}%;--from:${b.from}s;--len:${b.to - b.from}s" aria-hidden="true"><i></i></div>` : "";
  const bgClass = fx.bg_fade ? "fx-bg fx-fade" : "fx-bg";
  const bgStyle = fx.bg_fade ? `--dur:${fx.bg_fade}s;--delay:0s` : "";
  return `<div class="fx-page${b ? " boot-page" : ""}" data-exit="${fx.exit || ""}"><img class="${bgClass}" src="${base}${fx.bg}" style="${bgStyle}" alt="슬라이드 ${entryLabel(entry)}">${lines}${bar}</div>`;
}

// 현재 쪽의 퇴장 효과 재생 (fade: 글줄만, fadeall: 화면 전체, typeout: 글자가 앞에서부터 지워짐)
// 18-3쪽 녹음 (2026-11-04): 도착하면 0.2초 뒤부터 3초 동안 대사 상자가 왼쪽→오른쪽으로 파랗게 차오르고(이미지_07 의 상자 부분이 드러남),
// 같은 3초 동안만 마이크 양옆 녹음바의 막대가 하나씩 따로 오르내림. 3초가 지나면 막대는 원래 높이로 돌아와 멈추고, 상자는 찬 채로 남음
// 위치는 1600×900 기준 px. 녹음바는 막대를 지운 배경(p18c-bg) 위에 막대만 있는 그림(p18c-wave-*)을 cuts 경계로 잘라 한 칸씩 움직임
const SLIDE_REC = {
  "18c": {
    bg: "p18c-bg2.webp?v=3", // 요청사항35 35-3 (2026-12-09): 「잠시 후」 지우고 가운데, 마이크 아래 「음성 인식 중」 (그림 안 글자를 옮겨 붙임) // 요청사항21 21-1 (2026-11-17): 바탕 = 21쪽 새 그림 (Data/이미지_64). 녹음바는 새 그림의 점선 자리(y 336)로
    fill: { img: "p18c-fill.webp", x: 96, y: 570, w: 1408, h: 316 },
    waves: [
      {img: "p18c-wave-l.webp", x: 376, y: 336, w: 280, h: 112, cuts: [0, 20, 33, 37, 41, 50, 57, 67, 73, 83, 89, 99, 104, 118, 130, 136, 145, 152, 160, 166, 175, 181, 190, 198, 206, 216, 225, 231, 241, 246, 260, 280]},
      {img: "p18c-wave-r.webp", x: 944, y: 336, w: 280, h: 112, cuts: [0, 22, 34, 41, 50, 57, 66, 75, 84, 91, 100, 107, 116, 122, 131, 136, 145, 151, 160, 164, 179, 191, 198, 207, 214, 224, 230, 243, 260, 280]}
    ]
  }
};
const recImages = (entry) => { const r = SLIDE_REC[entry]; return [r.bg, r.fill.img, ...r.waves.map((w) => w.img)].map((f) => "./media/slides/fx/" + f); };
function recMarkup(entry) {
  const r = SLIDE_REC[entry];
  if (!r) return null;
  const base = "./media/slides/fx/";
  const pc = (x, y, w, h) => `left:${(x / 16).toFixed(3)}%;top:${(y / 9).toFixed(3)}%;width:${(w / 16).toFixed(3)}%;height:${(h / 9).toFixed(3)}%`;
  const D = [0.3, 0.375, 0.5, 0.6, 0.75]; // 막대 한 번 오르내리는 시간(초): 모두 3초를 나눠떨어지게 해서 3초에 딱 원래 높이로 끝남
  let i = 0;
  const bars = r.waves.map((wv) => wv.cuts.slice(0, -1).map((c0, k) => {
    const c1 = wv.cuts[k + 1];
    const sw = c1 - c0;
    const d = D[(i * 7 + 3) % 5];
    const lo = (0.25 + ((i * 37) % 30) / 100).toFixed(2);
    const hi = (1.1 + ((i * 53) % 30) / 100).toFixed(2);
    i++;
    const bx = wv.w > sw ? ((c0 / (wv.w - sw)) * 100).toFixed(3) : 0;
    return `<i class="rec-bar" style="${pc(wv.x + c0, wv.y, sw, wv.h)};background-image:url(${base}${wv.img});background-size:${((wv.w / sw) * 100).toFixed(3)}% 100%;background-position:${bx}% 0;--d:${d}s;--n:${Math.round(3 / d)};--lo:${lo};--hi:${hi}"></i>`;
  }).join("")).join("");
  const f = r.fill;
  return `<div class="fx-page rec-page"><img class="fx-bg" src="${base}${r.bg}" alt="슬라이드 ${entryLabel(entry)}"><img class="rec-fill" src="${base}${f.img}" style="${pc(f.x, f.y, f.w, f.h)}" alt="">${bars}</div>`;
}

// ----- 1분 초시계 (25a, 2026-11-04) -----
// 그림은 모두 이미지_12_3(꽉 찬 시계) 한 장에서 만듦(둘레 그림 일치): 빈 시계 바탕(bg), 하늘색 원판(fill), 테두리 빛(ring), 시계 전체 조각(watch)
// 원판은 12시부터 시계 방향으로 60초 동안 차오름(canvas, 경계는 매끈한 선). 시간은 실제 흐른 시간으로 계산 → PC가 잠깐 멈춰도 끝나는 시각이 늦어지지 않음
// 1초마다 똑딱(마지막 10초는 크게 + 테두리 깜빡임), 60초에 삐삐삐 알람 + 시계 흔들림. 끝나면 꽉 찬 채로 멈춤. 위치는 1600×900 기준 px
const SLIDE_TIMER = {
  "25a": {
    secs: 60,
    bg: "p25a-bg.webp",
    fill: { img: "p25a-fill.webp", x: 609, y: 297, w: 381, h: 373, cx: 190, cy: 186 }, // cx·cy = 원판 안 중심(px)
    ring: { img: "p25a-ring.webp", x: 568, y: 158, w: 464, h: 556 },
    watch: { img: "p25a-watch.webp", x: 528, y: 118, w: 544, h: 636 },
    cell: 0, // 원판이 차오르는 경계 계단 크기(px). 0 = 계단 없이 매끈한 부채꼴 (12 → 3 → 0, 2026-11-04 사용자 요청: 더 매끈하게)
    digits: { x: 800, y: 787, px: 10 } // 남은 시간 「0:42」: 시계 아래 가운데, 점 하나 10px (시계 그림의 점 크기에 맞춤)
  }
};
const timerImages = (entry) => { const t = SLIDE_TIMER[entry]; return [t.bg, t.fill.img, t.ring.img, t.watch.img].map((f) => "./media/slides/fx/" + f); };
const fxPc = (x, y, w, h) => `left:${(x / 16).toFixed(3)}%;top:${(y / 9).toFixed(3)}%;width:${(w / 16).toFixed(3)}%;height:${(h / 9).toFixed(3)}%`;
function timerMarkup(entry) {
  const t = SLIDE_TIMER[entry];
  if (!t) return null;
  const base = "./media/slides/fx/";
  const f = t.fill, r = t.ring, w = t.watch, d = t.digits;
  const dw = 4 * 6 * d.px, dh = 7 * d.px; // 「0:00」 4칸 × (5점 + 1점 띄움)
  return `<div class="fx-page timer-page"><img class="fx-bg" src="${base}${t.bg}" alt="슬라이드 ${entryLabel(entry)}">`
    + `<canvas class="timer-fill" width="${f.w}" height="${f.h}" data-src="${base}${f.img}" style="${fxPc(f.x, f.y, f.w, f.h)}"></canvas>`
    + `<img class="timer-ring" src="${base}${r.img}" style="${fxPc(r.x, r.y, r.w, r.h)}" alt="">`
    + `<img class="timer-watch" src="${base}${w.img}" style="${fxPc(w.x, w.y, w.w, w.h)}" alt="">`
    + `<canvas class="timer-digits" width="${dw}" height="${dh}" style="${fxPc(d.x - dw / 2, d.y - dh / 2, dw, dh)}"></canvas>`
    + `<i class="timer-hit" style="${fxPc(w.x, w.y, w.w, w.h)}" title="누르면 일시정지 / 계속"></i>`
    + `<button type="button" class="timer-btn">일시정지</button></div>`;
}
// 5×7 점 글꼴 (그림의 점 그림 느낌에 맞춤)
const TIMER_FONT = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"]
};
function timerDraw(cv, left, px) {
  const g = cv.getContext("2d");
  g.clearRect(0, 0, cv.width, cv.height);
  g.fillStyle = "#ffffff";
  [...`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`].forEach((ch, i) =>
    TIMER_FONT[ch].forEach((row, y) => [...row].forEach((b, x) => b === "1" && g.fillRect((i * 6 + x) * px, y * px, px, px)))
  );
}
function timerStart(page, entry) {
  const t = SLIDE_TIMER[entry];
  if (!t || !page) return;
  const run = deckTypeRun; // 쪽을 넘기면 deckTypeRun 이 바뀌어 멈춤
  const fill = page.querySelector(".timer-fill");
  const fg = fill.getContext("2d");
  const fimg = new Image();
  fimg.src = fill.dataset.src;
  const F = t.fill, C = t.cell;
  let lastDeg = -1;
  // 원판 그림을 그린 뒤, 12px 칸 중 중심 각도가 지난 칸만 남김 (경계가 계단 모양)
  const drawFill = (deg) => {
    if (!fimg.complete || !fimg.naturalWidth) return false;
    fg.globalCompositeOperation = "source-over";
    fg.clearRect(0, 0, F.w, F.h);
    fg.drawImage(fimg, 0, 0, F.w, F.h);
    fg.globalCompositeOperation = "destination-in";
    fg.fillStyle = "#000";
    fg.beginPath();
    if (!C) {
      // 매끈한 부채꼴: 12시(-90°)부터 시계 방향으로 deg 만큼
      const r = Math.hypot(Math.max(F.cx, F.w - F.cx), Math.max(F.cy, F.h - F.cy)) + 2;
      if (deg >= 360) fg.rect(0, 0, F.w, F.h);
      else if (deg > 0) {
        fg.moveTo(F.cx, F.cy);
        fg.arc(F.cx, F.cy, r, -Math.PI / 2, -Math.PI / 2 + (deg * Math.PI) / 180);
        fg.closePath();
      }
    } else for (let y = 0; y < F.h; y += C)
      for (let x = 0; x < F.w; x += C) {
        const a = (Math.atan2(x + C / 2 - F.cx, F.cy - (y + C / 2)) * 180) / Math.PI;
        if ((a + 360) % 360 < deg || deg >= 360) fg.rect(x, y, C, C);
      }
    fg.fill();
    return true;
  };
  const cv = page.querySelector(".timer-digits");
  const btn = page.querySelector(".timer-btn");
  let t0 = performance.now();
  let shown = -1, done = false, iv = 0;
  // 2026-11-06 · 일시정지(우상단 버튼 또는 시계 그림을 누름): 멈춘 동안의 시간은 빼고 셈
  // 요청사항15 15-2: 끝나면 같은 버튼이 「다시」(누르면 1분부터 다시) · 다음 쪽은 화면 오른쪽 ▶ 하나, 끝나면 ▶가 빛남
  let pausedAt = 0, pausedSum = 0;
  const sideGo = (on) => deckTipSet(on ? `다음 쪽 · ${deckIndex + 2}쪽` : "", "", false); // 36-4: 끝나면 넘김 표시
  const restart = () => {
    t0 = performance.now();
    pausedAt = pausedSum = 0;
    shown = lastDeg = -1;
    done = false;
    page.classList.remove("timer-done", "timer-last");
    btn.textContent = "일시정지";
    sideGo(false);
    iv = setInterval(step, 250);
    step();
  };
  const toggle = () => {
    if (run !== deckTypeRun) return;
    if (done) return restart();
    if (pausedAt) { pausedSum += performance.now() - pausedAt; pausedAt = 0; }
    else pausedAt = performance.now();
    page.classList.toggle("timer-paused", !!pausedAt);
    btn.textContent = pausedAt ? "계속" : "일시정지";
    btn.classList.toggle("resume", !!pausedAt);
  };
  btn.addEventListener("click", toggle);
  page.querySelector(".timer-hit").addEventListener("click", () => { if (!done) toggle(); });
  const snd = (n) => typeof sfx !== "undefined" && sfx.play(n);
  const step = () => {
    if (done) return;
    if (run !== deckTypeRun || !page.isConnected) { done = true; clearInterval(iv); return; }
    if (pausedAt) { requestAnimationFrame(step); return; }
    const s = Math.min((performance.now() - t0 - pausedSum) / 1000, t.secs);
    const deg = (s / t.secs) * 360;
    if (Math.abs(deg - lastDeg) >= 0.5 || (deg >= 360 && lastDeg < 360)) {
      if (drawFill(deg)) lastDeg = deg;
    }
    const left = Math.ceil(t.secs - s - 1e-6);
    if (left !== shown) {
      if (shown !== -1 && left > 0 && left <= 10) snd("clockHi"); // 2026-11-07 요청사항3 47번: 60~11초는 소리 없음, 마지막 10초 「삑」만
      shown = left;
      timerDraw(cv, left, t.digits.px);
      page.classList.toggle("timer-last", left <= 10 && left > 0);
    }
    if (s >= t.secs) {
      done = true;
      clearInterval(iv);
      page.classList.add("timer-done");
      btn.textContent = "다시";
      sideGo(true);
      snd("alarm");
      return;
    }
    requestAnimationFrame(step);
  };
  iv = setInterval(step, 250); // 그리기가 멈춰 있어도 초·소리는 흘러감
  step();
}

// 22∼25쪽 카운트다운 (SLIDE_COUNT): 21쪽 틀은 가만히, 안쪽 상자 안에서 숫자만 0.4초 동안 아래→위로 올라옴
function countMarkup(entry) {
  const f = SLIDE_COUNT[entry];
  if (!f) return null;
  const b = COUNT_BOX;
  const base = "./media/slides/fx/";
  return `<div class="fx-page cd-page"><img class="fx-bg" src="${base}p21-frame.webp" alt="슬라이드 ${entryLabel(entry)}"><div class="cd-box" style="left:${b.x}%;top:${b.y}%;width:${b.w}%;height:${b.h}%"><img class="cd-num" src="${base}${f}" alt=""></div></div>`;
}

// 확대하며 떠나는 쪽 (SLIDE_ZOOM_OUT): 슬라이드를 fx-page 로 감싸 두고, 떠날 때 fx-exit-zoom 으로 확대
function zoomMarkup(entry) {
  const z = SLIDE_ZOOM_OUT[entry];
  if (!z) return null;
  return `<div class="fx-page zoom-page" data-exit="zoom" data-exit-to="${z.to}" data-exit-ms="${z.ms}" style="--zz:${z.z};--zx:${z.x}%;--zy:${z.y}%;--zms:${z.ms / 1000}s"><img class="fx-bg" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}">${neonMarkup(entry)}</div>`;
}

// 요청사항35 35-1 · 35-2 (2026-12-09): 바탕 = 끝 모습 그림 한 장, 그 위에 처음 모습 조각(겹)을 얹어 두었다가 차례로 걷어 냄 → 끝 모습과 어긋나는 곳 없음
// 겹 = [파일(media/slides/fx), x1, y1, x2, y2(1600×900 기준), 효과 이름(style.css .ly-…)]. 바로 앞 쪽에서 넘어올 때만 움직임, ◀ · 목차로 오면 끝 모습(still)
// 55쪽(t55a, Data/이미지_101): 「함정의 정체: 확증편향」 띠가 왼쪽부터(0.3~1.1초) → 왼쪽 칸 파란색 → 회색(1.3~1.9초) → CLEAR 도장(2.1~2.4초, 흔들림). 노란 테두리 · 소리 없음
// 66쪽(t65a, Data/이미지_102 · 띠 없는 모습 이미지_103): 1초 뒤 아래 띠가 왼쪽에서 미끄러져 들어옴(0.6초)
const SLIDE_LAYERS = {
  t55a: [["p55b-cover.webp", 73, 605, 1547, 884, "ly-wipe"], ["p55b-gray.webp", 242, 265, 803, 622, "ly-gray"], ["p55b-blue.webp", 242, 265, 803, 622, "ly-blue"], ["p55b-stamp.webp", 417, 372, 671, 585, "ly-mark"]],
  t65a: [["p66-under.webp", 11, 683, 1586, 874, "ly-under"], ["p66-band.webp", 11, 683, 1586, 874, "ly-band"]],
};
function layerPageMarkup(entry, go) {
  const ls = SLIDE_LAYERS[entry];
  if (!ls) return null;
  const img = ([f, x1, y1, x2, y2, cls]) => `<img class="ly ${cls}" src="./media/slides/fx/${f}?v=2" style="left:${x1 / 16}%;top:${y1 / 9}%;width:${(x2 - x1) / 16}%;height:${(y2 - y1) / 9}%" alt="">`;
  return `<div class="fx-page ly-page${go ? "" : " still"}" data-e="${entry}"><img class="fx-bg" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}">${ls.map(img).join("")}</div>`;
}

// 네온 테두리만 있는 쪽 (확대 전환 없음, 2026-11-07 요청사항4 52번: 59쪽 STEP 2 「추」)
function neonPageMarkup(entry, fly = false) {
  if (!SLIDE_NEON[entry] || SLIDE_ZOOM_OUT[entry]) return null;
  return `<div class="fx-page neon-page${fly ? " enter-fly" : ""}"${fly && NEON_DELAY[entry] ? ` style="--nd:${NEON_DELAY[entry]}s"` : ""}><img class="fx-bg" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}">${neonMarkup(entry)}</div>`;
}

// 13-15: 앞 그림이 화면 가득 → 작아지며 칸 자리로 (CSS .shrink-in). 옮길 양 = 칸 가운데 - 화면 가운데 (그림 크기 기준 %)
// 요청사항21 21-26 (2026-11-17): 들어간 그림은 사라지지 않고 흑백으로 칸 안에 남음. ◀ · 목차로 오면 움직임 없이 흑백 칸(still)
function shrinkMarkup(entry, fly) {
  const s = SLIDE_SHRINK_IN[entry];
  if (!s) return null;
  const [x1, y1, x2, y2] = s.box;
  const sc = Math.min((x2 - x1) / 1600, (y2 - y1) / 900);
  const tx = (((x1 + x2) / 2 - 800) / 16).toFixed(2);
  const ty = (((y1 + y2) / 2 - 450) / 9).toFixed(2);
  const back = `left:${(x1 / 16).toFixed(3)}%;top:${(y1 / 9).toFixed(3)}%;width:${((x2 - x1) / 16).toFixed(3)}%;height:${((y2 - y1) / 9).toFixed(3)}%`;
  const cut = `--cx:${(((s.cut || 0) / (x2 - x1)) * 100).toFixed(2)}%;--cy:${(((s.cut || 0) / (y2 - y1)) * 100).toFixed(2)}%`;
  return `<div class="fx-page shrink-page${fly ? "" : " still"}" style="${cut}"><img class="fx-bg" src="${deckSlideSrc(entry)}" alt="슬라이드 ${entryLabel(entry)}"><div class="shrink-back" style="${back}"></div><img class="shrink-in" src="${deckSlideSrc(s.from)}" style="--sx:${tx}%;--sy:${ty}%;--sc:${sc.toFixed(3)}" alt=""></div>`;
}

// 네온 테두리 (SLIDE_NEON): 모서리를 비스듬히 깎은 상자 모양 선 + 빛
function neonMarkup(entry) {
  const b = SLIDE_NEON[entry];
  if (!b) return "";
  const [x1, y1, x2, y2] = b;
  const c = 22;
  const pts = [[x1 + c, y1], [x2 - c, y1], [x2, y1 + c], [x2, y2 - c], [x2 - c, y2], [x1 + c, y2], [x1, y2 - c], [x1, y1 + c]].map((p) => p.join(",")).join(" ");
  const front = NEON_FRONT[entry] ? `<img class="fx-bg neon-front" src="${deckSlideSrc(entry)}" style="clip-path:polygon(${NEON_FRONT[entry].map(([x, y]) => `${x / 16}% ${y / 9}%`).join(",")})" alt="">` : "";
  return `<svg class="neon-sel" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><polygon class="neon-glow" points="${pts}"/><polygon class="neon-core" points="${pts}"/></svg>${front}`;
}

// ----- ▶ 로 한 줄씩 나타나는 쪽 (SLIDE_STEPS, 2026-11-06) -----
// 바탕 = 줄을 지운 그림, 그 위에 원래 그림을 줄 높이만 잘라 겹침 → 켜면 그 줄만 원래대로 보임
function stepsMarkup(entry) {
  const st = SLIDE_STEPS[entry];
  if (!st) return null;
  const src = deckSlideSrc(entry);
  const shown = deckBack ? st.rects.length : st.shown;
  const bands = st.rects
    .map(([x0, y0, x1, y1], k) => `<img class="step-band${k < shown ? " on" : ""}" src="${src}" style="clip-path:inset(${(y0 / 9).toFixed(3)}% ${((1600 - x1) / 16).toFixed(3)}% ${((900 - y1) / 9).toFixed(3)}% ${(x0 / 16).toFixed(3)}%)" alt="">`)
    .join("");
  return `<div class="fx-page steps-page" data-min="${st.shown}"><img class="fx-bg" src="./media/slides/fx/${st.bg}" alt="슬라이드 ${entryLabel(entry)}">${bands}</div>`;
}
// ▶(d=1): 아직 안 보인 줄이 있으면 한 줄 보이고 true. ◀(d=-1): 처음보다 더 보인 줄이 있으면 마지막 줄을 숨기고 true
function deckStepReveal(d) {
  const page = document.querySelector(".deck-stage > .steps-page:last-child");
  if (!page || isAppEntry(deckEntry())) return false;
  const bands = [...page.querySelectorAll(".step-band")];
  const on = bands.filter((b) => b.classList.contains("on")).length;
  if (d > 0 && on < bands.length) {
    bands[on].classList.add("on"); // 33-5: 지직거림 · 서서히 나타남 없이 바로
    if (on + 1 === bands.length) deckGlowNext(); // 다 나오면 ▶ 빛남
    return true;
  }
  if (d < 0 && on > Number(page.dataset.min || 0)) {
    bands[on - 1].classList.remove("on");
    deckTipSet("", "", false); // 36-4: 넘김 표시를 거둠
    return true;
  }
  return false;
}

// ----- 1쪽 수업 전 안내 -----
// 요청사항18 18-23 (2026-11-15): 두 열 여섯 칸(약 15줄)을 「세 가지만 확인」 카드 3개로 줄임 (참고 시안 = Data/반영 완료/이미지_53). 웹앱이 글자로 그리는 화면
// 요청사항19 (2026-11-15): 19-4 차례 = 학생 화면 준비 · 보조 화면 열기 · 수업 진행 (참고 시안 = Data/반영 완료/이미지_54), 카드마다 그 일을 바로 하는 버튼(위쪽 바와 같은 동작)
//   요청사항23 (2026-11-19): 23-1 01 카드에 주소 · 방 코드 · 「현재 N명 입장했습니다.」, 23-3 03 카드에 PPT 쪽 · 웹앱 쪽 한 줄
//   19-5 01 카드 글 · 19-9 「수업 시작하기 ▶」 지움(2쪽 = 화면 오른쪽 ▶) · 19-10 「교사용」 옆 동그라미 ? = 사용 안내 창(ui.js guideOpen, 1쪽에만)
// 요청사항25 25-5 (2026-11-22): 수업 타이머 안내 (보조 화면 「시작」 아래. 26-3: 1쪽 카드는 없앰 → 교사 튜토리얼 3단계)
// 요청사항27 27-3 (2026-11-30): 1쪽 · 교사 튜토리얼 · 사용 안내에 같은 문장
const MON_AUTO_TEXT = "4쪽부터 수업 타이머가 자동으로 시작합니다. 그 이전부터 켜고 싶으면 미리 켜고 시작하세요.";
function guideMarkup(entry) {
  if (entry !== "0a") return null;
  // 요청사항26 26-3 (2026-11-22): 카드 세 장 → 튜토리얼 버튼 둘(js/tutorial.js) + 수업 전에 바로 쓰는 것만. 카드의 설명은 교사 튜토리얼 1단계로 옮김
  return `<div class="fx-page guide-page"><div class="guide2">
  <div class="g2-corner"><span class="g2-badge">교사용</span>${guideBtnHtml("common", "g2-q")}</div>
  <h1>콩이 실종 사건</h1>
  <p class="g2-sub">PPT로 수업하고, 패드로 참여하는 수업입니다.</p>
  <div class="g3-tut"><button class="g3-big" onclick="tutOpen('teacher')"><b>교사 튜토리얼</b><span>수업 전 준비와 수업 이끄는 법 · 3분</span></button><button class="g3-big stu" onclick="tutOpen('student')"><b>학생 튜토리얼</b><span>TV에 띄워 학생과 함께 · 1분</span></button></div>
  <p class="join-count" id="g2Count"></p>
  <div class="g2-btns"><button class="deck-btn" onclick="deckQr()">학생 링크 · QR</button><button class="deck-btn" onclick="deckMonitor()" ${deckCode ? "" : "disabled"}>보조 화면 열기</button><button class="deck-btn" onclick="deckFullscreen()">전체화면</button></div>
</div></div>`; // 27-5: 인원 줄은 방이 생기기 전에도 자리를 잡아 둠 (글이 떠도 아래가 밀리지 않게) · 27-3: QR = 학생 링크
}
// 한 글자씩 나오는 줄 (fx-typecut): 줄 그림을 글자 오른쪽 끝(cuts)까지 차례로 엶. 글자가 반쯤 잘려 보이는 순간이 없음
// (2026-11-04 다시 만듦) 시간으로 돌리는 애니메이션 대신, 한 글자를 보이게 한 뒤 그 모습이 화면에 실제로 그려진 것을 확인하고 나서
// 다음 글자로 넘어감 → PC가 잠깐 바빠도 글자를 건너뛰지 않음(그 순간만 조금 느려짐). 둘째 줄은 첫 줄이 다 나온 뒤에 시작.
// 글자 소리도 글자가 나타나는 순간에 냄. 쪽을 넘기면(deckTypeRun 이 바뀌면) 멈춤
let deckTypeRun = 0;
const fxWait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
// 바꾼 모습이 한 번 그려질 때까지 (창이 가려져 그리기가 멈춰 있으면 0.12초 뒤 그냥 진행)
const fxPainted = () =>
  new Promise((r) => {
    let d = false;
    const f = () => {
      if (!d) { d = true; r(); }
    };
    requestAnimationFrame(() => requestAnimationFrame(f));
    setTimeout(f, 120);
  });
async function fxTypeStart(root) {
  if (!root || !root.querySelectorAll) return;
  const lines = [...root.querySelectorAll(".fx-typecut")];
  if (!lines.length) return;
  const run = deckTypeRun;
  const voice = TYPE_VOICE[deckSceneKey()];
  const t0 = performance.now();
  let prevEnd = t0; // 앞 줄이 실제로 끝난 시각
  let prevPlan = 0; // 앞 줄이 원래 끝나기로 한 시각(ms, 쪽 도착 기준)
  for (const el of lines) {
    const cuts = el.dataset.cuts.split(",").map(Number);
    const voiced = el.dataset.voiced || "";
    const delay = Number(el.dataset.delay) * 1000;
    const dur = Number(el.dataset.dur) * 1000;
    const step = dur / cuts.length;
    // 원래 시작 시각, 그리고 앞 줄이 늦게 끝났으면 원래 쉬는 틈만큼 뒤
    let due = Math.max(t0 + delay, prevEnd + Math.max(0, delay - prevPlan));
    for (let k = 0; k < cuts.length; k++) {
      due += step;
      await fxWait(due - performance.now());
      if (run !== deckTypeRun || !el.isConnected) return;
      el.style.clipPath = `inset(0 ${((1 - cuts[k]) * 100).toFixed(2)}% 0 0)`;
      if (voice && voiced[k] === "1" && typeof sfx !== "undefined") sfx.play(voice);
      await fxPainted();
      if (run !== deckTypeRun) return;
      if (performance.now() > due) due = performance.now(); // 늦어졌으면 그 자리부터 다시 같은 간격으로
    }
    prevEnd = performance.now();
    prevPlan = delay + dur;
  }
  if (run === deckTypeRun) deckGlowNext(); // 27-13: 마지막 글자가 나온 뒤
}

function fxExit(to) {
  const page = document.querySelector(".deck-stage > .fx-page:last-child");
  if (!page || !page.dataset.exit) return Promise.resolve();
  if (page.dataset.exitTo && page.dataset.exitTo !== String(to)) return Promise.resolve();
  deckTypeRun++; // 한 글자씩 효과를 지금 모습에서 멈춤 (퇴장 효과 typeout 등은 CSS 로 그 위에 걸림)
  page.classList.add("fx-exit-" + page.dataset.exit);
  return new Promise((r) => setTimeout(r, Number(page.dataset.exitMs) || 420));
}

async function deckFullscreen() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    alert("이 브라우저에서는 전체화면을 쓸 수 없습니다.");
  }
}

// 키보드 ← → (html 자리와 입력란에서는 무시)
document.addEventListener("keydown", (e) => {
  if (document.getElementById("joinQr") && e.key === "Escape") return closeJoinQr();
  if (document.getElementById("deckToc")) {
    if (e.key === "Escape") deckTocClose();
    return;
  }
  if (!document.getElementById("deck")) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
  // 요청사항21 21-33 (2026-11-17): 엔터 · 스페이스바 = ▶ (버튼에 초점이 있으면 그 버튼, 창이 떠 있으면 그 창의 기본 버튼)
  const fwd = e.key === "Enter" || e.key === " ";
  if (fwd) {
    if (e.target.closest?.("button, a, [role=button]") || document.getElementById("guideModal")) return;
    const pop = document.querySelector(".ui-modal");
    if (pop) {
      e.preventDefault();
      pop.querySelector(".btn.green:not([disabled])")?.click();
      return;
    }
  }
  // 요청사항36 36-3: PPT 와 같은 키 (→ ↓ PageDown 엔터 스페이스 = 다음, ← ↑ PageUp Backspace = 앞). 발표용 리모컨 = PageDown · PageUp
  // 웹앱 쪽은 수업 흐름 (9-1 · 16-1: 안 낸 학생이 있으면 확인 창) = deckNav
  const d = fwd || ["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key) ? -1 : 0;
  if (!d) return;
  e.preventDefault();
  if (e.repeat) return; // 길게 누르면 여러 단계가 한꺼번에 넘어가지 않게
  deckNav(d);
});

// ----- 상단 바 QR: 어느 칸에서든 학생 입장 QR 을 크게 띄움 -----
// 방이 있으면 방 코드가 든 QR(재입장용), 아직 방이 없으면 방 코드 없는 QR
function deckQr() {
  if (typeof showJoinQr !== "function") return;
  if (document.getElementById("joinQr")) return closeJoinQr();
  showJoinQr(deckCode || null);
}

// ----- 목차 (전체 칸 썸네일 격자, 눌러서 바로 이동) -----

// 요청사항20 20-7 (2026-11-15): 목차 묶음 (시작 쪽 이름). 경계 = 보조 화면 타임라인(monitor.js TIME_PLAN)과 같음
const TOC_PARTS = [["도입", "0a"], ["활동 1", 13], ["활동 2", 36], ["활동 3", 43], ["정리", "cctv"]]; // 요청사항26 26-1: 정리 = 96쪽 CCTV부터 (수업 흐름 칸과 같게)
function deckToc() {
  deckTocClose();
  const starts = TOC_PARTS.map(([, k]) => entryNo(k) - 1);
  const items = DECK_ORDER.map((e, i) => {
    const thumb = deckHasCap(e)
      ? `<img src="${deckCapSrc(e)}" alt="" loading="lazy">` // 24-10
      : isImageEntry(e)
      ? `<img src="${deckSlideSrc(e)}" alt="" loading="lazy">`
      : SLIDE_PENDING[e]
        ? `<div class="toc-box pend">슬라이드 제공 예정</div>`
        : `<div class="toc-box ${isAppEntry(e) ? "app" : "video"}">${escapeHtml(entryLabel(e))}</div>`;
    const lim = deckFarLimit(e);
    const locked = lim !== null && i > lim; // 16-1: 아직 열지 않은 단계 쪽은 흐리게 · 눌리지 않음
    const p = starts.indexOf(i);
    const part = p < 0 ? "" : `<div class="toc-part"><b>${TOC_PARTS[p][0]}</b><span>${i + 1}~${p + 1 < starts.length ? starts[p + 1] : DECK_ORDER.length}쪽</span></div>`;
    return `${part}<button class="toc-item${i === deckIndex ? " current" : ""}${SLIDE_TODO[e] ? " todo" : ""}${locked ? " locked" : ""}" onclick="deckJump(${i})"${locked ? " disabled" : ""}><div class="toc-thumb">${thumb}</div><div class="toc-cap"><b>${i + 1}쪽</b>${entryName(e) ? " · " + escapeHtml(entryName(e)) : ""}${SLIDE_TODO[e] ? `<em class="toc-todo">수정 예정</em>` : ""}</div></button>`;
  }).join("");
  const box = document.createElement("div");
  box.id = "deckToc";
  box.className = "deck-toc";
  box.innerHTML = `<div class="toc-head"><b>목차</b><span class="sub">누르면 그 칸으로 바로 이동 · 현재 ${deckIndex + 1} / ${DECK_ORDER.length}</span><button class="deck-btn" onclick="deckTocClose()">닫기</button></div><div class="toc-grid">${items}</div>`;
  box.addEventListener("click", (e) => { if (e.target === box) deckTocClose(); });
  document.body.append(box);
  box.querySelector(".toc-item.current")?.scrollIntoView({ block: "center" });
}

function deckTocClose() {
  document.getElementById("deckToc")?.remove();
}

// 목차에서 고른 칸으로 이동. html 자리를 나가거나 들어갈 때는 좌우 이동과 같은 확인 창
async function deckJump(i) {
  deckTocClose();
  if (i === deckIndex || i < 0 || i >= DECK_ORDER.length) return;
  const from = deckEntry();
  const to = deckEntry(i);
  const lim = deckFarLimit(to);
  if (lim !== null && i > lim) return;
  // 16-1: 재수사의 다음 차례 단계 = 가장 멀리 연 단계 쪽으로 간 뒤 ▶ 와 같게 (같은 확인 창)
  const far = deckFar()[slotOf(to)];
  if (APP_SLOTS[to]?.group === "act2" && far !== undefined && i === far + 1) {
    if (deckIndex !== far) await deckGo(far);
    return deckAppSide(1);
  }
  if (isAppEntry(from) && !isAppEntry(to)) {
    if (!(await uiConfirm(`${PAD_PAGE}를 나가고 ${entryLabel(to)} 슬라이드로 이동할까요?
학생 화면은 기다림 화면으로 바뀝니다.`))) return;
  } // 15-10 (A-13): 패드 쪽으로 들어갈 때는 창 없음
  deckGo(i);
}
