// =====================================================================
// ui.js · 공통 렌더링 도우미
// =====================================================================

// 모든 화면이 그려지는 루트 요소
const app = document.getElementById("app");

// HTML 특수문자 이스케이프 (사용자 입력을 innerHTML 에 넣을 때 필수)
function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
}

// onclick 문자열 안의 작은따옴표 인자용 이스케이프
function escapeJs(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

// 1 → "01"
function pad2(n) {
  return String(n).padStart(2, "0");
}

// onclick 인자 문자열 "'code','nick'" (demo 모드처럼 값이 없으면 빈 문자열)
function ctxArgs(code, nick) {
  return `'${code || ""}','${escapeJs(nick || "")}'`;
}

// 2026-11-07 (요청사항2_메인 36번 답변) 확인 창: 브라우저 창(confirm) 대신 웹앱 안 팝업 → 전체화면이 풀리지 않음
// 확인 = true, 취소 · Esc · 바깥 누르기 = false. Enter = 확인
// kind = "news" → 학생에게 알려 주는 「새 소식」 카드 모양 (2026-11-07 요청사항4 54번)
function uiConfirm(message, ok = "확인", cancel = "취소", kind = "") {
  return new Promise((resolve) => {
    document.getElementById("uiConfirm")?.remove();
    const box = document.createElement("div");
    box.id = "uiConfirm";
    box.className = kind ? `ui-modal ${kind}` : "ui-modal";
    box.innerHTML = `<div class="ui-dialog" role="dialog" aria-modal="true"><p class="ui-msg"></p><div class="ui-row"><button type="button" class="btn alt" data-v="0"></button><button type="button" class="btn green" data-v="1"></button></div></div>`;
    box.querySelector(".ui-msg").textContent = message;
    box.querySelector('[data-v="0"]').textContent = cancel;
    box.querySelector('[data-v="1"]').textContent = ok;
    if (kind === "alert") box.querySelector('[data-v="0"]').remove(); // 안내 창: 「확인」 하나
    const done = (v) => {
      window.removeEventListener("keydown", onKey, true);
      box.remove();
      resolve(v);
    };
    const onKey = (e) => {
      e.stopImmediatePropagation();
      if (e.key === "Escape") { e.preventDefault(); done(false); }
      else if (e.key === "Enter") { e.preventDefault(); done(true); }
    };
    box.addEventListener("click", (e) => {
      if (e.target === box) return done(false);
      const b = e.target.closest("[data-v]");
      if (b) done(b.dataset.v === "1");
    });
    window.addEventListener("keydown", onKey, true);
    document.body.append(box);
    box.querySelector('[data-v="1"]').focus();
  });
}

// 2026-11-10 요청사항7 7-12 · 메신저처럼 도착하는 확인 창 (③ 활동 3 → 63쪽 CCTV 풀버전, deck.js deckLeave)
// 화면 위에서 「새 메시지」 알림이 내려옴 → 대화창이 열리고 lines 가 말풍선으로 하나씩(입력 중 점 뒤) → 마지막 말풍선 뒤 버튼
// 확인 = true, 취소 · Esc · 바깥 누르기 = false, Enter = 확인 (uiConfirm 과 같음). 보낸 사람 이름은 적지 않음
function uiMessenger(lines, ok = "확인", cancel = "취소") {
  return new Promise((resolve) => {
    document.getElementById("uiConfirm")?.remove();
    const box = document.createElement("div");
    box.id = "uiConfirm";
    box.className = "ui-modal msgr";
    box.innerHTML = `<div class="msgr-noti" aria-hidden="true"><span class="msgr-ic"></span><div class="msgr-noti-t"><b>새 메시지</b><span></span></div></div>
<div class="ui-dialog msgr-win" role="dialog" aria-modal="true"><div class="msgr-body"></div><div class="ui-row"><button type="button" class="btn alt" data-v="0"></button><button type="button" class="btn green" data-v="1"></button></div></div>`;
    box.querySelector(".msgr-noti-t span").textContent = lines[0] || "";
    box.querySelector('[data-v="0"]').textContent = cancel;
    box.querySelector('[data-v="1"]').textContent = ok;
    const body = box.querySelector(".msgr-body");
    const timers = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    // 차례: 알림 0초 → 대화창 1.2초 → 말풍선마다 입력 중 0.6초 + 말풍선 → 버튼
    later(1200, () => box.classList.add("open"));
    lines.forEach((line, i) => {
      const t = 1600 + i * 1100;
      later(t, () => {
        const b = document.createElement("div");
        b.className = "msgr-bubble typing";
        b.innerHTML = "<i></i><i></i><i></i>";
        body.append(b);
        later(600, () => {
          b.classList.remove("typing");
          b.textContent = line;
        });
      });
    });
    later(1600 + lines.length * 1100, () => {
      box.classList.add("ready");
      box.querySelector('[data-v="1"]').focus();
    });
    const done = (v) => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey, true);
      box.remove();
      resolve(v);
    };
    const onKey = (e) => {
      e.stopImmediatePropagation();
      if (e.key === "Escape") { e.preventDefault(); done(false); }
      else if (e.key === "Enter") { e.preventDefault(); done(true); }
    };
    box.addEventListener("click", (e) => {
      if (e.target === box) return done(false);
      const b = e.target.closest("[data-v]");
      if (b) done(b.dataset.v === "1");
    });
    window.addEventListener("keydown", onKey, true);
    document.body.append(box);
  });
}

// 2026-11-07 · 안내 창 (버튼 「확인」 하나). 웹앱 쪽 ◀ 로 되돌릴 수 없는 단계일 때 등
function uiAlert(message) {
  return uiConfirm(message, "확인", "", "alert");
}

// ----- 요청사항19 19-15 (2026-11-15): 전체화면 버튼 (메인 화면 · 학생 화면 · 보조 화면 같은 동작) -----
// 전체화면을 쓸 수 없는 기기(아이폰 등)에서는 버튼을 그리지 않음. 다시 누르면 풀림. 새로고침 · 다른 앱에 다녀오면 브라우저가 풂
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
// 요청사항25 25-10 (2026-11-22): 메인 화면 · 학생 화면 = 16:9 틀 (기준 w×h 로 그리고 창에 맞춰 통째로 키우고 줄임, style.css html.frame16). 보조 화면은 틀 없음
function frameOn(w, h) {
  const root = document.documentElement;
  root.classList.add("frame16");
  root.style.setProperty("--fw", w + "px");
  root.style.setProperty("--fh", h + "px");
  const fit = () => root.style.setProperty("--k", String(Math.min(innerWidth / w, innerHeight / h)));
  fit();
  addEventListener("resize", fit);
  new ResizeObserver(fit).observe(root); // 창 크기가 resize 이벤트 없이 바뀌는 경우(기기 회전 등)도
  // Netlify 로고(배포 주소에서 body 끝에 붙는 iframe)는 틀과 상관없이 창 구석 = 틀 밖으로 옮김
  const badge = () => {
    const f = document.getElementById("nl-badge-frame");
    if (f && f.parentNode === document.body) root.appendChild(f);
  };
  new MutationObserver(badge).observe(document.body, { childList: true });
  badge();
}
// 틀 안 좌표(px)로 바꾼 크기 · 자리 (틀이 없으면 getBoundingClientRect 그대로). position:fixed 로 겹쳐 그릴 때 씀
function frameRect(el) {
  const r = el.getBoundingClientRect();
  if (!document.documentElement.classList.contains("frame16")) return r;
  const b = document.body.getBoundingClientRect();
  const k = b.width / document.body.offsetWidth || 1;
  return { left: (r.left - b.left) / k, top: (r.top - b.top) / k, width: r.width / k, height: r.height / k, right: (r.right - b.left) / k, bottom: (r.bottom - b.top) / k };
}
// 화면 맨 위로 (틀 안에서는 body 가 넘어감)
function scrollTopAll() {
  window.scrollTo(0, 0);
  document.body.scrollTop = 0;
  const a = document.getElementById("app");
  if (a) a.scrollTop = 0;
}
function fsSupported() {
  const d = document.documentElement;
  return Boolean((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (d.requestFullscreen || d.webkitRequestFullscreen));
}
let fsChangedAt = 0; // 전체화면을 켜고 끈 때 (그 순간의 화면 바뀜을 「다른 화면」으로 세지 않으려고, student.js watchAway)
for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => {
  fsChangedAt = Date.now();
  document.querySelectorAll(".fs-btn").forEach((b) => b.classList.toggle("on", Boolean(fsEl())));
});
// 요청사항25 25-9 (2026-11-22): 전체화면이 아니면 안내. 메인 화면 = 2쪽부터 위쪽 띠(수업은 막지 않음), 학생 화면 = 번호로 입장한 뒤 화면을 가리는 창(눌러야 활동 화면)
// 1쪽 · 학생 입장 화면 · 보조 화면 · 전체화면을 쓸 수 없는 기기에서는 띄우지 않음. 풀리면(Esc, 쓸기, 다른 앱, 새로고침) 다시 뜸
function fsGateSync() {
  const main = Boolean(document.getElementById("deck")) && typeof deckIndex !== "undefined" && deckIndex >= 1 && !document.body.classList.contains("monitor-on");
  const pad = document.body.classList.contains("role-student") && !window.VIEW_ONLY && typeof studentCtx !== "undefined" && Boolean(studentCtx);
  const need = (main || pad) && fsSupported() && !fsEl();
  let el = document.getElementById("fsGate");
  if (!need) return el?.remove();
  const kind = main ? "band" : "cover";
  if (el?.dataset.kind === kind) return;
  el?.remove();
  document.body.insertAdjacentHTML("beforeend", main
    ? `<div id="fsGate" class="fs-band" data-kind="band"><span>전체화면으로 수업해 주세요.</span><button type="button" class="deck-btn" onclick="fsToggle()">전체화면</button></div>`
    : `<div id="fsGate" class="fs-cover" data-kind="cover"><div class="fs-cover-box"><p>전체화면으로 바꿔 주세요.</p><button type="button" class="btn green" onclick="fsToggle()">전체화면</button></div></div>`);
}
for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => fsGateSync());

async function fsToggle() {
  fsChangedAt = Date.now();
  const d = document.documentElement;
  try {
    if (!fsEl()) await (d.requestFullscreen ? d.requestFullscreen() : d.webkitRequestFullscreen());
    else await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
  } catch {
    uiAlert("이 브라우저에서는 전체화면을 쓸 수 없습니다.");
  }
}
const fsButtonHtml = (cls = "") => (fsSupported() ? `<button type="button" class="fs-btn ${cls}" onclick="fsToggle()" title="전체화면 켜기 · 끄기">전체화면</button>` : "");

// ----- 요청사항19 19-10 · 19-12 (2026-11-15): 「사용 안내」 창 (메인 화면 1쪽 ? 버튼 · 보조 화면 머리 줄 ? 버튼) -----
// 글 = cue.js GUIDE_TABS 한 곳 (보조 화면 1쪽 「지금 화면」 그림 안내도 같은 글). 닫기 = 「닫기」 · 창 바깥 · Esc
const guideLiHtml = (l) => { const [head, body] = String(l).split(/: (.*)/s); return `<li${/^[①-⑳]/.test(head) ? ' class="no"' : ""}><b>${escapeHtml(head)}</b>${body ? `<span>${escapeHtml(body)}</span>` : ""}</li>`; };
// 요청사항21 21-32 (2026-11-17): ==글== = 노란 바탕 굵은 글씨
const guideMark = (s) => escapeHtml(s).replace(/==(.+?)==/g, "<mark>$1</mark>");
const GUIDE_NO = "①②③④⑤⑥⑦⑧⑨⑩";
// 요청사항20 20-2: 탭 맨 위 묶음 (top = { title, intro, lines }) · 21-32: 설명 = 번호마다 네모 칸 (boxes)
function guideLinesHtml(t) {
  const top = t.top ? `<section class="gd-top"><h5>${escapeHtml(t.top.title)}</h5><p>${escapeHtml(t.top.intro)}</p><ol class="gd-lines">${t.top.lines.map(guideLiHtml).join("")}</ol></section>` : "";
  const boxes = (t.boxes || []).map((b) => `<section class="gd-box"${b.no ? ` data-no="${b.no}"` : ""}><h5>${b.no ? `<span class="gd-no">${GUIDE_NO[b.no - 1]}</span>` : ""}${escapeHtml(b.name)}</h5>${b.lines.map((l) => `<p>${guideMark(l)}</p>`).join("")}</section>`).join("");
  return `${top}<div class="gd-boxes">${boxes}</div>`;
}
// 그림 + 그림 위 번호 자리(누르면 그 번호 칸으로 내려가 잠깐 노랗게 빛남)
function guideTabHtml(t) {
  if (!t.img) return guideLinesHtml(t);
  const marks = (t.marks || []).map(([no, x, y]) => `<button type="button" class="gd-mark" data-no="${no}" style="left:${x}%;top:${y}%" title="${GUIDE_NO[no - 1]} 설명 보기" aria-label="${no}번 설명 보기"></button>`).join("");
  // 요청사항23 23-5 (2026-11-19): 그림 바로 위 안내 한 줄 + 번호 자리에 노란 동그라미 테두리 (세 탭 같은 모양)
  return `<div class="gd-two"><div class="gd-side"><p class="gd-hint">번호를 누르면 그 설명으로 이동합니다.</p><div class="gd-pic"><img src="${t.img}" alt="${escapeHtml(t.title)} 안내 그림">${marks}</div></div><div class="gd-col">${guideLinesHtml(t)}</div></div>`; // 2026-11-19 사용자 지시: 「시간 계획과 맞추기」와 ①~⑧ 칸을 한 묶음으로 (오른쪽 칸)
}
// 번호 칸으로 (안내 창 · 보조 화면 1쪽 그림 안내 모두)
function guideJump(btn) {
  const root = btn.closest(".gd-two") || btn.closest(".gd-body") || document;
  const box = root.querySelector(`.gd-box[data-no="${btn.dataset.no}"]`);
  if (!box) return;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
  box.classList.remove("gd-lit");
  void box.offsetWidth;
  box.classList.add("gd-lit");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.(".gd-mark");
  if (b) guideJump(b);
});
function guideOpen(first = "common") {
  document.getElementById("guideModal")?.remove();
  const box = document.createElement("div");
  box.id = "guideModal";
  box.className = "gd-modal";
  box.innerHTML = `<div class="gd-win" role="dialog" aria-modal="true" aria-label="사용 안내">
  <div class="gd-head"><b>사용 안내</b><div class="gd-tabs">${GUIDE_TABS.map((t) => `<button type="button" class="gd-tab" data-k="${t.key}">${escapeHtml(t.title)}</button>`).join("")}</div><button type="button" class="gd-close">닫기</button></div>
  <div class="gd-body"></div>
</div>`;
  const show = (k) => {
    const t = GUIDE_TABS.find((x) => x.key === k) || GUIDE_TABS[0];
    box.querySelectorAll(".gd-tab").forEach((b) => b.classList.toggle("on", b.dataset.k === t.key));
    box.querySelector(".gd-body").innerHTML = `<p class="gd-sub">${escapeHtml(t.sub)}</p>${guideTabHtml(t)}`;
    box.querySelector(".gd-body").scrollTop = 0;
  };
  const close = () => {
    window.removeEventListener("keydown", onKey, true);
    box.remove();
  };
  const onKey = (e) => {
    e.stopImmediatePropagation();
    if (e.key === "Escape") { e.preventDefault(); close(); }
  };
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".gd-close")) return close();
    const tab = e.target.closest(".gd-tab");
    if (tab) show(tab.dataset.k);
  });
  window.addEventListener("keydown", onKey, true);
  document.body.append(box);
  show(first);
}
// 요청사항27 27-4 (2026-11-30): 동그라미 「?」 → 글이 있는 버튼 「? 사용 안내」 (노란 테두리 · 1쪽과 보조 화면 머리 줄)
const guideBtnHtml = (first, cls = "") => `<button type="button" class="gd-q ${cls}" onclick="guideOpen('${first}')" title="사용 안내">? 사용 안내</button>`;
