// =====================================================================
// db.js · Supabase 클라이언트와 조회/저장 헬퍼
// - 테이블: rooms(code, current_case, phase, extra_open), responses(room_code, nickname, case_no, phase, answer)
// - responses 는 (room_code, nickname, case_no, phase) 조합당 1행 (upsert)
// - Rev.1: 보기 전용(VIEW_ONLY, 교사 보조 화면이 학생 화면을 비출 때)에서는 저장·갱신을 하지 않음
// =====================================================================

const cfg = window.APP_CONFIG || {};
const configured = Boolean(cfg.SUPABASE_URL) && !cfg.SUPABASE_URL.startsWith("PASTE_");
const sb = configured ? supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

const ANSWER_KEY = "room_code,nickname,case_no,phase";

// 보기 전용 모드 (main.js 가 ?view=1 로 켬)
window.VIEW_ONLY = window.VIEW_ONLY || false;

// ----- rooms -----

// 방 1건 (없으면 null)
async function fetchRoom(code) {
  const { data } = await sb.from("rooms").select("*").eq("code", code).single();
  return data;
}

// 방 존재 확인용 (없으면 null, 오류여도 null)
async function findRoom(code) {
  const { data, error } = await sb.from("rooms").select("*").eq("code", code).maybeSingle();
  return error ? null : data;
}

// 방 생성. 성공 시 null, 실패 시 error 객체
// Rev.1: 뷰어를 열 때 phase "ready"(활동 1 전 · 학생은 대기 화면)로 만들고, ① 자리에 도착하면 "pick"(첫 영상 고르기)으로 바뀜
async function createRoom(code, phase = "ready") {
  const { error } = await sb.from("rooms").insert({ code, current_case: 0, phase, extra_open: false });
  return error;
}

// 요청사항25 25-4 (2026-11-22): 메인 화면에서 「새 방」을 만들면 옛 방의 phase = "moved" → 열려 있던 학생 화면 · 보조 화면에 새 방 코드 칸
const ROOM_MOVED = "moved";
const ROOM_MOVED_TEXT = "방이 바뀌었습니다. 새 방 코드를 입력하세요.";

// 방 상태 변경 (phase, current_case, extra_open)
async function updateRoom(code, patch) {
  if (window.VIEW_ONLY) return;
  await sb.from("rooms").update(patch).eq("code", code);
}

// ----- responses -----

// 방·사례별 응답 전체 (phase 지정 시 그 단계만)
async function fetchResponses(code, caseNo, phase) {
  let query = sb.from("responses").select("*").eq("room_code", code).eq("case_no", caseNo);
  if (phase) query = query.eq("phase", phase);
  const { data } = await query;
  return data || [];
}

// 2026-11-11 요청사항10 10-19: 학생 하차 (보조 화면 「하차」 · 「복귀」). responses case 0 · phase "dropped" · answer "1" = 하차, "0" = 복귀
// 하차한 번호는 교사 화면 · 보조 화면의 인원 · 제출 수 · 목록 · 뽑기 · 집계에서 빠짐. 그 학생이 낸 답은 지우지 않고, 패드도 그대로
const DROP_PHASE = "dropped";
function droppedSet(rows) {
  return new Set(rows.filter((x) => x.case_no === 0 && x.phase === DROP_PHASE && x.answer === "1").map((x) => x.nickname));
}
function withoutDropped(rows, set) {
  return set.size ? rows.filter((x) => x.phase === DROP_PHASE || !set.has(x.nickname)) : rows;
}
// 교사 화면용 fetchResponses: 하차한 번호의 기록을 뺌
async function fetchActive(code, caseNo, phase) {
  const rows = await fetchResponses(code, caseNo, phase);
  const set = droppedSet(caseNo === 0 && !phase ? rows : await fetchResponses(code, 0, DROP_PHASE));
  return withoutDropped(rows, set);
}

// 방의 응답 전체 (사례 구분 없이 · Rev.1 보조 화면 진행률용)
async function fetchRoomResponses(code) {
  const { data } = await sb.from("responses").select("*").eq("room_code", code);
  return data || [];
}

// 특정 학생의 특정 단계 응답 1건 (없으면 null)
async function fetchAnswer(code, nick, caseNo, phase) {
  const { data } = await sb
    .from("responses")
    .select("answer")
    .eq("room_code", code)
    .eq("nickname", nick)
    .eq("case_no", caseNo)
    .eq("phase", phase)
    .maybeSingle();
  return data;
}

// 응답 저장 (같은 키가 있으면 덮어씀)
async function saveAnswer(code, nick, caseNo, phase, answer) {
  if (window.VIEW_ONLY) return;
  await sb
    .from("responses")
    .upsert({ room_code: code, nickname: nick, case_no: caseNo, phase, answer }, { onConflict: ANSWER_KEY });
}
