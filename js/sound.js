// =====================================================================
// sound.js · 효과음 (Rev.1 · 수정계획 Ver.2 §1-끝, F-3)
// - 교사 화면(뷰어)에서만 재생. 22·23·24쪽 = 카운트다운 틱, 25쪽 = START, 30쪽(탈출 실패) = 경고음, 49-2쪽(MISSION CLEAR) = 팡파르
// - fail(30쪽) = media/sfx/fail.mp3: Mixkit 무료 음원(Mixkit License, 출처 표기 불필요) "Wrong answer bass buzzer"(#954) + "Glitch static"(#2563) 앞 1.5초를 겹쳐 만듦 (2026-11-04)
// - 외부 음원 파일 없이 WebAudio 로 합성. 파일을 쓰고 싶으면 SFX_FILES 에 경로를 넣으면 그 파일을 대신 재생
// - 브라우저 정책상 첫 클릭/키 입력 뒤에만 소리가 남 (교사가 뷰어를 넘기는 동작이면 충분)
// =====================================================================

const SFX_FILES = { tick: null, start: null, clear: null, fail: "./media/sfx/fail.mp3", boot: "./media/sfx/boot-b.mp3", cleared: null, dudung: "./media/sfx/dudung.mp3", warn: "./media/sfx/warn.mp3", monologue: "./media/sfx/monologue.mp3" };
// 요청사항19 19-30 (2026-11-15, 답 「N으로 가자」): monologue = 38쪽 남자 독백 · 요청사항20 20-21: 대사 「수사 결과를 입력한 학생들은 단서카드 3쪽에 수사 결과를 정리하세요.」, 첫 학생이 1차 판단을 냈을 때 (시안 N: 글 읽기 목소리 현수, 보통 속도, 목소리 가장 낮게, 동굴 울림 약, -16 LUFS · 시안 Data/반영 완료/시안_19-30_독백.html)
// 2026-11-14 요청사항13 13-12 · 13-13: dudung(44쪽 진짜 미션) = Data/효과음_44쪽_진짜미션.wav(3초), warn(49쪽 확증편향) = Data/효과음_49쪽_확증편향.wav(2.5초) → mp3. 둘 다 -16 LUFS 라 boot 와 같이 0.5. 예전 합성음 synth.dudung · synth.warn 은 남겨 둠
// 2026-11-10 요청사항7 7-3: 파일 소리 크기 (1 = 파일 그대로). fail.mp3 는 -11 LUFS 로 다른 소리(합성음 약 -22~-25 LUFS)보다 훨씬 커서 0.3 (≈ -22 LUFS)
// 파일은 뷰어를 열 때 미리 받아 풀어 둠(sfx.preload) → 40쪽 지직거림이 시작될 때 바로 남 (예전에는 쪽에 도착한 뒤 받기 시작해서 늦게 났음)
// 요청사항19 19-13 (2026-11-15): 효과음 파일을 모두 -16 LUFS로 다시 만들고(media/sfx, 예전 파일 = Data/반영 완료/Project_Rev.10에서 뺀 파일/media/sfx), 재생할 때 줄이는 값을 하나로 = 0.63 (-4 dB, 약 -20 LUFS)
// 예전 값 fail 0.3 · boot 0.5 · dudung 0.5 · warn 1 (요청사항14 14-13) 은 없앰
const SFX_FILE_GAIN = 0.63;
const SFX_GAIN = { fail: SFX_FILE_GAIN, boot: SFX_FILE_GAIN, dudung: SFX_FILE_GAIN, warn: SFX_FILE_GAIN, cleared: SFX_FILE_GAIN, monologue: 1 }; // 독백은 말소리라 영상과 같은 -16 그대로
// 19-13: 웹앱이 만들어 내는 소리(합성음)를 효과음 파일과 같은 크기로 = 소리마다 곱하는 값. 잰 값: 가장 큰 0.1초의 K 가중 크기를 효과음 파일 4개 평균(-16.5)에 맞춤 (찢어지지 않게 가장 큰 순간 0.89 아래)
const SYNTH_GAIN = { alarm: 2.59, blip: 8.13, blipLo: 6.61, clear: 0.87, cleared: 1.09, clockHi: 3.99, clockTick: 12.8, clockTock: 13.37, levelup: 2.9, msg: 1.7, news: 1.41, recDone: 1.81, recStart: 2.21, select: 4.28, start: 1.09, tick: 2.51, unlock: 3.65 };
// 2026-11-11 요청사항10 10-17 (답변 「B로 반영」): boot(8쪽 「시스템 연결 중」) = 작업용 파일함/작업 완료/8쪽 효과음 요소/b_09-1+09-3_합본.wav (3초) → media/sfx/boot-b.mp3. -16 LUFS 라 0.5 (≈ -22 LUFS). 예전 합성음 synth.boot 는 남겨 둠
// 2026-11-07 요청사항3 42·49번: boot · cleared 를 파일 대신 합성음으로 (아래 synth.boot · synth.cleared)
// 2026-11-06 · boot(8쪽 「시스템 연결 중」) = Mixkit "Futuristic machine starting"(#2688) 앞 3초, cleared(44쪽 경고 해제) = Mixkit "Cybernetic technology affirmation"(#2950) 앞 4.2초 (Mixkit License, 출처 표기 불필요) // 예: { tick: "./media/sfx/tick.mp3", ... }

// 요청사항27 27-16 (2026-11-30): 메인 화면 맨 위 바 「효과음 켬 / 끔」. 이 컴퓨터에 기억. 메인 화면(뷰어)의 효과음만 (영상 · 튜토리얼 음성 · 학생 패드 소리는 그대로)
const SFX_OFF_KEY = "sfx_off";
const sfxOff = () => localStorage.getItem(SFX_OFF_KEY) === "1" && Boolean(document.getElementById("deck"));
const sfx = (() => {
  let ctx = null;
  let bus = null;   // 지금 쪽의 소리가 모이는 곳. 쪽을 넘기면 끊어서 남은(예약된) 소리를 없앰
  let base = 0;     // play(name, at) 의 at: 소리 전체를 at 초 뒤로 미룸 (오디오 시계로 예약 → 정확, 창이 가려져도 밀리지 않음)
  let mul = 1;      // 19-13: 지금 합성하는 소리의 크기 곱 (SYNTH_GAIN)
  let audios = [];  // 파일 소리 (끊을 때 멈춤)
  const bufs = {};  // 미리 풀어 둔 파일 소리 (7-3)
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  // 단음: freq Hz, at 초 뒤 시작, dur 초, 파형, 크기
  function tone(freq, at, dur, type = "sine", gain = 0.25) {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    const t0 = c.currentTime + base + at;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain * mul, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    if (!bus) {
      bus = c.createGain();
      bus.connect(c.destination);
    }
    o.connect(g).connect(bus);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  // 8쪽 「시스템 연결 중」 (2026-11-07 요청사항3 42번): 낮은 「우웅~」 기계음 약 2초. 작게 시작 → 커짐 → 사라짐, 음높이가 살짝 올라감(기계가 도는 느낌)
  // 노트북·TV 스피커에서도 들리도록 110Hz 대 + 배음(낮은 소리만 쓰지 않음)
  function hum() {
    const c = ac();
    const t0 = c.currentTime + base;
    if (!bus) {
      bus = c.createGain();
      bus.connect(c.destination);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.2 * mul, t0 + 0.6);
    g.gain.setValueAtTime(0.2 * mul, t0 + 1.2);
    g.gain.linearRampToValueAtTime(0, t0 + 2.0);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(380, t0);
    lp.frequency.linearRampToValueAtTime(900, t0 + 1.1);
    lp.connect(g).connect(bus);
    [[1, "sawtooth", 1], [2, "sine", 0.5], [1.005, "sawtooth", 0.6]].forEach(([mul, type, vol]) => {
      const o = c.createOscillator();
      const v = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(92 * mul, t0);
      o.frequency.exponentialRampToValueAtTime(118 * mul, t0 + 1.2);
      v.gain.value = vol;
      o.connect(v).connect(lp);
      o.start(t0);
      o.stop(t0 + 2.05);
    });
  }
  function out() {
    const c = ac();
    if (!bus) {
      bus = c.createGain();
      bus.connect(c.destination);
    }
    return c;
  }
  // 2026-11-10 요청사항7 7-4: 낮은 「둥」 한 번 (at 초 뒤, dur 초, 크기 g). 낮은 사인 + 걸러 낸 톱니파(노트북 · TV 스피커에서도 들리게), 음높이가 살짝 내려감
  function thud(at, dur, g) {
    const c = out();
    const t0 = c.currentTime + base + at;
    const v = c.createGain();
    v.gain.setValueAtTime(0.0001, t0);
    v.gain.linearRampToValueAtTime(g * mul, t0 + 0.005);
    v.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    v.connect(bus);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    lp.connect(v);
    [[65, 45, "sine", 1, v], [130, 90, "sawtooth", 0.56, lp]].forEach(([f0, f1, type, vol, to]) => {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.6);
      og.gain.value = vol;
      o.connect(og).connect(to);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    });
  }
  const synth = {
    // 2026-11-10 요청사항7 7-4: 44쪽 진짜 미션 「두둥」 (약 1.5초, 다른 소리와 비슷한 크기 ≈ -22 LUFS)
    dudung() { thud(0, 0.35, 0.34); thud(0.3, 1.2, 0.41); },
    // 2026-11-10 요청사항7 7-5: 49쪽 확증편향 = 거슬리지 않는 낮은 경고음 (내려가는 두 음, 약 0.8초, ≈ -22 LUFS). 높고 날카로운 삐용 소리는 쓰지 않음
    warn() { tone(622, 0, 0.28, "triangle", 0.4); tone(466, 0.26, 0.55, "triangle", 0.4); tone(233, 0.26, 0.55, "sine", 0.24); },
    tick() { tone(880, 0, 0.14, "square", 0.22); },
    boot() { hum(); },
    // 65쪽 경고 해제 (2026-11-07 요청사항3 49번): 짧고 밝은 「띠링」 한 번 (0.7초)
    cleared() { tone(1319, 0, 0.16, "triangle", 0.3); tone(1760, 0.11, 0.85, "triangle", 0.28); },
    start() { tone(1320, 0, 0.3, "square", 0.26); tone(1760, 0.14, 0.55, "square", 0.22); },
    // 2026-11-04 · 언더테일식 대사 소리(blip 주인공 · blipLo 시스템), 6쪽 선택지(select), 35쪽 경고 해제(unlock), 40쪽 스킬(levelup), 15쪽 속보(news)
    blip() { tone(560, 0, 0.045, "square", 0.12); },
    blipLo() { tone(220, 0, 0.06, "square", 0.14); },
    select() { tone(988, 0, 0.07, "square", 0.12); tone(1319, 0.06, 0.09, "square", 0.1); },
    unlock() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.12, "square", 0.11)); },
    levelup() {
      [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.06, 0.1, "square", 0.11));
      tone(1568, 0.32, 0.35, "square", 0.1);
    },
    news() {
      tone(1047, 0, 0.16, "triangle", 0.3);
      tone(1568, 0.11, 0.16, "triangle", 0.3);
      tone(2093, 0.22, 0.45, "triangle", 0.26);
    },
    // 요청사항18 18-18 (답 「A로 바꿔줘」, 예전 I 파일은 뺌): 94쪽 도전 3 적용 메시지 알림음 = 높은 「띵」 두 번 약 0.6초 (시안 Data/반영 완료/시안_18-18_알림음.html 의 A)
    msg() { tone(1175, 0, 0.09, "sine", 0.3); tone(1568, 0.11, 0.22, "sine", 0.28); },
    // 18-3쪽 녹음 시작 "삑" · 다 찼을 때 "띠링" (2026-11-04)
    recStart() { tone(1046, 0, 0.18, "sine", 0.28); },
    recDone() { tone(1319, 0, 0.12, "triangle", 0.28); tone(1760, 0.1, 0.3, "triangle", 0.26); },
    // 1분 초시계 (2026-11-04): 똑·딱 번갈아, 마지막 10초는 더 크고 높게, 끝나면 삐삐삐 두 번
    clockTick() { tone(1500, 0, 0.035, "square", 0.07); },
    clockTock() { tone(1150, 0, 0.035, "square", 0.07); },
    clockHi() { tone(1760, 0, 0.07, "square", 0.16); },
    alarm() { [0, 0.14, 0.28, 0.62, 0.76, 0.9].forEach((t) => tone(2093, t, 0.1, "square", 0.2)); },
    clear() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.32, "triangle", 0.3));
      tone(1319, 0.6, 1.0, "triangle", 0.32);
      tone(1047, 0.6, 1.0, "sine", 0.18);
    }
  };
  function play(name, at = 0) {
    if (sfxOff() && name !== "monologue") return; // 27-16: 효과음 끔 (38쪽 남자 독백은 말소리라 그대로)
    try {
      if (SFX_FILES[name]) {
        const g = SFX_GAIN[name] ?? 1;
        if (bufs[name]) {
          // 미리 풀어 둔 소리: 오디오 시계로 바로 (7-3)
          const c = out();
          const src = c.createBufferSource();
          const v = c.createGain();
          src.buffer = bufs[name];
          v.gain.value = g;
          src.connect(v).connect(bus);
          src.start(c.currentTime + at);
          return;
        }
        const a = new Audio(SFX_FILES[name]); // 아직 못 받았거나 파일로 열었을 때
        a.volume = Math.min(1, g);
        audios.push(a);
        a.play().catch(() => {});
        return;
      }
      base = at;
      mul = SYNTH_GAIN[name] ?? 1;
      synth[name]?.();
    } catch {
      /* 소리는 실패해도 수업 진행에 영향 없음 */
    } finally {
      base = 0;
      mul = 1;
    }
  }
  // 쪽을 떠날 때: 울리는 중이거나 예약된 소리를 모두 끊음
  function cancel() {
    try {
      if (bus) bus.disconnect();
    } catch {}
    bus = null;
    audios.forEach((a) => { try { a.pause(); } catch {} });
    audios = [];
  }
  // 첫 사용자 입력에서 오디오 컨텍스트를 깨워 둠
  const wake = () => { try { ac(); } catch {} };
  document.addEventListener("pointerdown", wake, { once: true });
  document.addEventListener("keydown", wake, { once: true });
  // 파일 소리를 미리 받아 풀어 둠 (7-3). 실패하면 예전처럼 그때 받아서 재생
  // 요청사항15 15-16: index.html 을 파일로 바로 열면 fetch 가 막혀 미리 받기가 안 됨 → sfx-data.js 에 담아 둔 글자를 풂
  function preload() {
    Object.entries(SFX_FILES).forEach(([name, url]) => {
      if (!url || bufs[name]) return;
      const b64 = typeof SFX_DATA !== "undefined" && SFX_DATA[name];
      (b64 ? Promise.resolve(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)).buffer) : fetch(url).then((r) => r.arrayBuffer()))
        .then((b) => ac().decodeAudioData(b))
        .then((buf) => { bufs[name] = buf; })
        .catch(() => {});
    });
  }
  return { play, cancel, preload };
})();
