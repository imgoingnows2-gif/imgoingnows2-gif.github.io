// =====================================================================
// sx.js · Rev.23 SciFi: 슬라이드 그림 쪽을 디자인 시스템(css/sx) HTML 쪽으로 그림
// - 쪽 내용 = js/sx-pages.js 의 SX[키] (.ds-stage 한 장). 자리 = css/sx/sx-pages.css
// - SX 에 있는 쪽은 그림 대신 HTML 을 띄움. 효과음(SLIDE_SOUND) · 자동 넘김(AUTO_ADVANCE) · 들어오는 움직임(ENTER_FLY)은 그대로
// - 예전 그림 효과(SLIDE_FX 줄 · 네온 · 지직거림 · 겹 그림 …)는 이 쪽에서 쓰지 않음 → 같은 움직임은 run 과 CSS 로 다시 만듦
// - 아이콘 = 아래 SX_ICONS (선 그림, 글자색을 따름). <svg class="ic"><use href="#i-이름"/></svg>
// =====================================================================
const SX = {};
const SX_SHOT = new Set(); // js/sx-shots.js 가 채움: media/sx/shot/<키>.webp 를 찍은 쪽 (목차 · 보조 화면 · 미리 받기의 작은 그림)
const sxKey = (e) => String(e).replace(/:/g, "-");
const sxHas = (e) => Object.prototype.hasOwnProperty.call(SX, String(e));
const sxPage = (e) => (typeof SX[e] === "string" ? { html: SX[e] } : SX[e]); // SX[키] = HTML 글 또는 { html, later?, run? }
const sxShotSrc = (e) => `./media/sx/shot/${sxKey(e)}.webp?v=${SX_SHOT_VER}`;
const SX_SHOT_VER = 8; // 요청사항43 갈래 P: 68쪽(a3pre, 43-2 묻는 문장 · 43-1 노랑) · 69 · 78 · 85쪽(ch1~3pre 제목 「도전 N」 노랑) 다시 찍고 101 · 102쪽(t100a · t100b) 새로 찍음 // 요청사항42 갈래 B: 바뀐 8장 다시 찍음 (2 · 38 · 39 · 41 · 46 · 47 · 59 · 60쪽) // 요청사항40 갈래 F1: 1쪽(0a) 「교사 튜토리얼 · 3분」으로 다시 찍음 // 요청사항40 갈래 B: 바뀐 16장 다시 찍음 (2 · 3 · 14 · 15 · 25 · 39 · 41 · 46 · 47 · 55 · 56 · 57 · 58 · 59 · 60 · 68쪽) // 요청사항38 끝 점검: 53쪽 t62a · 59쪽 t65a 다시 찍음 // 요청사항38: 바뀐 23장 다시 찍음 (3 = 합친 4쪽의 장면 10개 모음, t63a 새 쪽) // 요청사항37 마무리: 74장 다시 찍음
function sxMarkup(entry, fly) {
  if (!sxHas(entry)) return null;
  return `<div class="fx-page sx-page${fly ? " enter-fly" : ""}" data-e="${escapeHtml(String(entry))}">${sxPage(entry).html}</div>`;
}
// 도착한 뒤 움직임: run(stage, done, ctx). done() = 다 나옴 (▶ 빛남 · 36-5 자동 넘김). ctx = { back(◀로 돌아옴), prev(바로 앞 쪽에서 넘어옴, 37-19), auto, alive() }
// later = true 인 쪽은 done() 전까지 ▶ 가 빛나지 않음. run 이 없고 later 나 auto 면 .is-enter 차례가 끝날 때 done
function sxStart(fresh, entry, glow, ctx) {
  const p = sxPage(entry);
  const stage = fresh.querySelector(".ds-stage") || fresh;
  const items = stage.querySelectorAll(".is-enter");
  items.forEach((el, i) => el.style.setProperty("--i", i));
  if (ctx.back) stage.classList.add("is-back"); // ◀로 돌아오면 다 보인 채로
  let ended = false;
  const done = () => { if (!ended && ctx.alive()) { ended = true; glow(); } };
  if (p.run) p.run(stage, done, ctx);
  else if (p.later || ctx.auto) setTimeout(done, ctx.back ? 0 : items.length * 250 + 600);
}
// 한 글자씩 (data-type 이 붙은 요소). 글자마다 sfx(voice), 빈칸 · 문장부호는 소리 없음
function sxType(el, { cps = 14, voice = null, alive = () => true } = {}) {
  return new Promise((res) => {
    const text = el.textContent;
    el.textContent = "";
    el.style.visibility = "visible";
    let i = 0;
    const step = () => {
      if (!alive()) return res(false);
      if (i >= text.length) return res(true);
      const ch = text[i++];
      el.textContent += ch;
      if (voice && typeof sfx !== "undefined" && !/[\s\[\].,!?…]/.test(ch)) sfx.play(voice);
      setTimeout(step, 1000 / cps);
    };
    step();
  });
}
const SX_ICONS = `<svg width="0" height="0" style="position:absolute"><defs>
<symbol id="i-warn" viewBox="0 0 24 24"><path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18v.5"/></symbol>
<symbol id="i-shh" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8.5"/><path d="M8 8.5v1M14 8.5v1"/><path d="M8.5 14.5h5"/><rect x="10" y="10.5" width="2" height="11" rx="1"/></symbol>
<symbol id="i-nopad" viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M11 18.5h2"/><path d="M3 3l18 18"/></symbol>
<symbol id="i-sound" viewBox="0 0 24 24"><path d="M3 6.5h3.5L11 3v11L6.5 10.5H3z"/><path d="M14 6.5a3 3 0 0 1 0 4"/><path d="M3 20h2M7 20h2" stroke-width="3"/><path d="M11 20h2M15 20h2M19 20h2" opacity=".35" stroke-width="3"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></symbol>
<symbol id="i-aim" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1"/></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></symbol>
<symbol id="i-find" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></symbol>
<symbol id="i-people" viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.5"/><path d="M2 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.8"/><path d="M15 14.4c3.6-.6 7 1.8 7 5.6"/></symbol>
<symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4M9 11h7M9 15h7M9 19h4"/></symbol>
<symbol id="i-bulb" viewBox="0 0 24 24"><path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-4 11.6c.7.6 1 1.4 1 2.4h6c0-1 .3-1.8 1-2.4A6.5 6.5 0 0 0 12 2.5z"/></symbol>
</defs></svg>`;
const SX_ICON_ADD = []; // 쪽 파일마다 아이콘을 더함: SX_ICON_ADD.push(`<symbol id="i-이름" viewBox="0 0 24 24">…</symbol>`)
document.addEventListener("DOMContentLoaded", () => document.body.insertAdjacentHTML("afterbegin", SX_ICONS.replace("</defs>", SX_ICON_ADD.join("") + "</defs>")));
