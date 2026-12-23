import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

// Usage: node build.mjs <en|zh>, run in out/<lang> (render.sh does this).
const lang = process.argv[2];
if (lang !== "en" && lang !== "zh") throw new Error("usage: build.mjs <en|zh>");
const T = (en, zh) => (lang === "en" ? en : zh);
const script = JSON.parse(readFileSync(new URL(`./${lang}.json`, import.meta.url), "utf8"));
const VERSION = "0.12.119";

// Station lists and person stops (lights-on) as in tracks/<track>.yaml at v0.12.119.
const list = (s) => s.split(" ");
const TRACKS = {
  feature: {
    all: list("clarify propose amigos synthesizer spec-revise formal-model mockup spec-diagram readable-spec change-plan plan-review formal-proof setup implement change-digest test-first-proof test formal-ui ship quality drift accept mutation review impact change-brief merge forge tidy-checkout"),
    show: list("clarify propose readable-spec change-plan implement review change-brief forge"),
    stops: list("clarify change-brief"),
  },
  patch: {
    all: list("triage reproduce change-plan plan-review setup slice measure-slice implement change-digest test-first-proof test measure-final ship quality mutation review spec-diagram drift impact change-brief merge forge"),
    show: list("triage reproduce change-plan implement test review change-brief forge"),
    stops: list("triage change-brief"),
  },
  bootstrap: {
    all: list("clarify charter architecture amigos synthesizer architecture-revise readable-architecture setup materialize prepare doctor test ship forge"),
    show: list("clarify charter architecture readable-architecture materialize doctor forge"),
    stops: list("clarify readable-architecture"),
  },
  refactor: {
    all: list("clarify setup characterize characterize-proof change-plan plan-review implement change-digest test ship differential quality review change-brief merge forge"),
    show: list("clarify characterize change-plan implement differential review change-brief forge"),
    stops: list("clarify change-brief"),
  },
};
const TOOL = new Set(list("setup change-digest test-first-proof test ship quality drift mutation impact merge forge tidy-checkout"));
const WHEN_NEEDED = new Set(list("formal-model formal-proof formal-ui"));
const FEATURE = TRACKS.feature.all;
// The narration spells these numbers out: fail here rather than voice a stale one.
const spoken = JSON.stringify(script);
if (!spoken.includes(T("twenty-nine stations", "二十九個工作站")) || FEATURE.length !== 29)
  throw new Error("narration and feature station count differ");
const PAD = 0.6;
const r1 = (x) => Math.round(x * 10) / 10;
const N = script.scenes.length;

const timing = [];
let t = 0;
script.scenes.forEach((_, i) => {
  const d = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `scene-${i + 1}.wav`])
      .toString()
      .trim(),
  );
  const dur = r1(d + PAD);
  timing.push({ start: r1(t), dur });
  t = r1(t + dur);
});
const total = t;

const pad2 = (n) => String(n).padStart(2, "0");
const fig = (n, label) => `<div class="fig a0"><span>${T("SHEET", "圖")} ${pad2(n)} · ${label}</span><i></i></div>`;
const titleBlock = (n) => `<table class="tb">
  <tr><td>${T("Project", "專案")}</td><td>GRANADA</td></tr>
  <tr><td>${T("Release", "版本")}</td><td>V${VERSION}</td></tr>
  <tr><td>${T("Sheet", "圖號")}</td><td>${pad2(n)} / ${pad2(N)}</td></tr>
</table>`;

const crater = `<svg class="crater" viewBox="0 0 1920 470" fill="none">
  <path class="draw" pathLength="1" d="M0 250 L180 240 L330 200 L420 70 L470 80 L560 230 L640 340 L1280 340 L1360 230 L1450 80 L1500 70 L1590 200 L1740 240 L1920 250" stroke="#cfe9ff" stroke-width="2.5"/>
  <path class="draw" pathLength="1" d="M420 30 H1500" stroke="#7cc8ff" stroke-opacity=".6" stroke-width="1.5"/>
  <path class="draw" pathLength="1" d="M420 20 V40 M1500 20 V40" stroke="#7cc8ff" stroke-opacity=".6" stroke-width="1.5"/>
  <path class="draw" pathLength="1" d="M780 340 A180 180 0 0 1 1140 340" stroke="#7cc8ff" stroke-width="2"/>
  <path class="draw" pathLength="1" d="M840 340 A120 120 0 0 1 1080 340" stroke="#7cc8ff" stroke-opacity=".5" stroke-dasharray="1" stroke-width="1.5"/>
  <path class="draw" pathLength="1" d="M640 340 A65 65 0 0 1 770 340 M1150 340 A65 65 0 0 1 1280 340" stroke="#7cc8ff" stroke-width="2"/>
  <g class="bld" stroke="#7cc8ff" stroke-width="2">
    <rect x="890" y="230" width="30" height="110"/><rect x="930" y="190" width="26" height="150"/>
    <rect x="966" y="250" width="38" height="90"/><rect x="1014" y="220" width="24" height="120"/>
    <rect x="675" y="300" width="20" height="40"/><rect x="705" y="290" width="26" height="50"/>
    <rect x="1185" y="300" width="22" height="40"/><rect x="1215" y="285" width="28" height="55"/>
    <circle cx="943" cy="180" r="5" stroke="#ffcf5a"/>
  </g>
  <path class="draw" pathLength="1" d="M600 356 H1320" stroke="#ffcf5a" stroke-width="3" stroke-dasharray="1"/>
  <g class="lbl"><path d="M960 200 L1040 120 H1090" stroke="#7cc8ff" stroke-width="1.5"/><text x="1100" y="116">${T("A · tool stations", "A · 工具工作站")}</text><text class="s" x="1100" y="146">${T("WORKTREE, TESTS, SHIP, MERGE", "WORKTREE、測試、SHIP、MERGE")}</text></g>
  <g class="lbl"><path d="M1230 300 L1320 330 H1420" stroke="#7cc8ff" stroke-width="1.5"/><text x="1430" y="326">${T("B · agent stations", "B · 代理工作站")}</text><text class="s" x="1430" y="356">${T("your host agent thinks here", "由你的代理思考")}</text></g>
  <g class="lbl"><path d="M960 360 L1010 420 H1180" stroke="#7cc8ff" stroke-width="1.5"/><text x="1190" y="416">${T("C · the track", "C · 產線")}</text><text class="s" x="1190" y="446">${T("fixed order, checked answers", "固定順序，每個答案都要通過檢查")}</text></g>
</svg>`;

const COLS = 6;
const stationGrid = FEATURE.map((name, i) => {
  const row = Math.floor(i / COLS);
  const k = i % COLS;
  const col = row % 2 === 0 ? k + 1 : COLS - k;
  const kind = TOOL.has(name) ? "tool" : "agent";
  const cls = WHEN_NEEDED.has(name) ? "off" : kind;
  return `<div class="st ${cls}" style="grid-row:${row + 1};grid-column:${col}"><span class="no">${pad2(i + 1)} · ${kind}</span>${name}${TRACKS.feature.stops.includes(name) ? '<b class="dot"></b>' : ""}</div>`;
}).join("");

const chain = (names, humans = []) =>
  names.map((s) => `<span class="mini${humans.includes(s) ? " h" : ""}">${s}</span>`).join('<span class="ln"></span>');

const trackRow = (name, desc) => {
  const t = TRACKS[name];
  return `<div class="track a2"><div class="tn">${name}<code>/granada-${name}</code><p>${desc} ${T(`${t.all.length} stations.`, `${t.all.length} 個工作站。`)}</p></div>
         <div class="chain">${chain(t.show, t.stops)}<span class="more">… ${t.all.length}</span></div></div>`;
};

const bodies = [
  // 1
  `<div class="hero">
     ${fig(1, T("General arrangement · <em>host-native software factory</em>", "總配置圖 · <em>在你的 CLI 裡執行的軟體工廠</em>"))}
     <h1 class="title a1">GRANADA</h1>
     <p class="sub a2">${T("INTENT", "需求")} <span>→</span> DRAFT PULL REQUEST</p>
   </div>
   <svg class="globe a3" viewBox="0 0 200 200" fill="none" stroke="#7cc8ff" stroke-opacity=".55">
     <circle cx="100" cy="100" r="90"/><ellipse cx="100" cy="100" rx="40" ry="90"/><ellipse cx="100" cy="100" rx="75" ry="90"/>
     <ellipse cx="100" cy="100" rx="90" ry="30"/><ellipse cx="100" cy="100" rx="90" ry="62"/><path d="M10 100 H190 M100 10 V190"/>
   </svg>
   ${crater}`,
  // 2
  `<div class="wrap">
     ${fig(2, T("What it is", "這是什麼"))}
     <h2 class="h2 a1">${T("One line in. A draft PR out.", "輸入一行，產出一個 draft PR。")}</h2>
     <div class="hosts a2"><span>Claude Code</span><span>Cursor</span></div>
     <div class="three">
       <div class="box a3"><div class="num">01</div><h3>${T("Granada owns the track", "Granada 掌管產線")}</h3><p>${T("Which station comes next, what each one hands back, and the checks every answer must pass.", "決定下一個工作站、每站交回什麼，以及每個答案必須通過的檢查。")}</p></div>
       <div class="box a3"><div class="num">02</div><h3>${T("Your agent does the thinking", "你的代理負責思考")}</h3><p>${T("It writes the answer at each agent station. An answer that fails its check goes back.", "在每個代理工作站寫出答案。沒通過檢查的答案會退回。")}</p></div>
       <div class="box a3"><div class="num">03</div><h3>${T("Tool stations run on their own", "工具工作站自動執行")}</h3><p>${T("Worktree, tests, ship, quality, mutation, drift, merge, forge.", "worktree、測試、ship、品質、mutation、drift、merge、forge。")}</p></div>
     </div>
   </div>`,
  // 3
  `<div class="wrap wide tight">
     ${fig(3, T("Tracks", "產線"))}
     <h2 class="h2 a1">${T("Four tracks ship with Granada.", "Granada 內建四條產線。")}</h2>
     <div class="tracks">
       ${trackRow("feature", T("Writes a spec, reviews it, builds it in a worktree.", "撰寫規格、審查，然後在 worktree 中實作。"))}
       ${trackRow("patch", T("Fixes one bug. It reproduces the bug before it fixes it.", "修正一個 bug。先重現，才開始修正。"))}
       ${trackRow("bootstrap", T("A new project from nothing. A large one starts as a skeleton.", "從零建立一個專案。大型專案先做骨架。"))}
       ${trackRow("refactor", T("Changes code without changing what it does.", "改寫程式，但不改變行為。"))}
     </div>
   </div>`,
  // 4
  `<div class="wrap wide tight">
     ${fig(4, T("How it works", "運作方式"))}
     <h2 class="h2 a1">${T("The feature track, station by station.", "feature 產線，逐站說明。")}</h2>
     <div class="board a2"><div class="grid7">${stationGrid}</div></div>
     <div class="legend a3"><span><i class="lg agent"></i>${T("agent station", "代理工作站")}</span><span><i class="lg tool"></i>${T("tool station", "工具工作站")}</span><span><b class="dot inl"></b>${T("you decide here (lights-on)", "由你決定（lights-on）")}</span><span><i class="lg off"></i>${T("only when the change needs it", "改動需要時才跑")}</span></div>
   </div>`,
  // 5
  `<div class="wrap wide tight">
     ${fig(5, T("Checks", "檢查"))}
     <h2 class="h2 a1">${T("Every answer must pass its checks.", "每個答案都要通過檢查。")}</h2>
     <div class="checks">
       ${T(
         [
           ["schema", "Structured output", "Every file a station hands back must fit its zod schema"],
           ["test-first-proof", "Test-first proof", "The tests must fail on the old code first"],
           ["test · ship", "Tests and ship checks", "lint, typecheck, test, build"],
           ["mutation", "Mutation testing", "Mutates only the lines this change touched"],
           ["review", "Code review", "Correctness, security, spec conformance, test quality"],
           ["drift", "Scope drift", "The change must stay inside the planned scope"],
         ],
         [
           ["schema", "結構化輸出", "每站交回的檔案都要符合 zod schema"],
           ["test-first-proof", "測試先行證明", "測試必須先在舊程式碼上失敗"],
           ["test · ship", "測試與 ship 檢查", "lint、typecheck、test、build"],
           ["mutation", "Mutation 測試", "只對這次改動的行做突變"],
           ["review", "程式審查", "正確性、安全、規格符合度、測試品質"],
           ["drift", "範圍漂移", "改動不能超出計畫的範圍"],
         ],
       )
         .map(([k, a, b]) => `<div class="ck"><span class="ckk">${k}</span><span class="cka">${a}</span><span class="ckb">${b}</span><span class="pass">PASS</span></div>`)
         .join("")}
     </div>
     <p class="warnline">${T("Fails", "沒通過")} <span>→</span> ${T("back to the agent, fix it, then go on", "退回給代理，修好再走")}</p>
   </div>`,
  // 6
  `<div class="wrap split6">
     <div class="left">
       ${fig(6, T("You stay in charge", "決定權在你"))}
       <h2 class="h2 a1">${T("Every decision<br/>gets one page.", "每個決定都<br/>只看一頁。")}</h2>
       <p class="lead a2">${T("A lights-on run stops for you at a few points: clarify and the final decision page on a feature or refactor, triage and the decision page on a patch, clarify and the architecture on a bootstrap.", "lights-on 的執行會在幾個點停下來等你：feature 和 refactor 是 clarify 和最後的決策頁，patch 是 triage 和決策頁，bootstrap 是 clarify 和架構。")}</p>
       <div class="cmd a3">granada station set feature<br/>change-brief --human false</div>
     </div>
     <div class="sheet a2">
       ${T(
         ["The decision and its risk", "The change in plain words", "Why it is made", "What it touches", "The change in the order it is built", "The words it uses, explained"],
         ["這個決定的風險", "用白話說明這個改動", "為什麼要改", "會影響哪些地方", "依實作順序列出的改動", "用到的術語解釋"],
       )
         .map(
           (s, i) =>
             `<div class="sec"><span class="cn">${i + 1}</span><b>${s}</b>${
               i === 3
                 ? `<svg viewBox="0 0 420 70" fill="none" stroke="#7cc8ff" stroke-width="2"><rect x="10" y="6" width="80" height="22"/><rect x="10" y="42" width="80" height="22"/><rect x="170" y="24" width="80" height="22" stroke="#ffcf5a" fill="rgba(255,207,90,.2)"/><rect x="320" y="24" width="80" height="22"/><path d="M90 17 L170 35 M90 53 L170 35 M250 35 H320"/></svg>`
                 : `<i style="width:${[78, 92, 70, 0, 85, 60][i]}%"></i><i style="width:${[55, 64, 48, 0, 72, 40][i]}%"></i>`
             }</div>`,
         )
         .join("")}
       <div class="cap">${T("Decision page · layout, not to scale", "決策頁 · 僅示意，非實際比例")}</div>
     </div>
   </div>`,
  // 7
  `<div class="wrap">
     ${fig(7, T("Agent setup", "代理安裝"))}
     <h2 class="h2 a1">${T("Let your agent set it up.", "讓你的代理幫你安裝。")}</h2>
     <p class="lead a2">${T("In your repository, paste this line into your agent. It runs the Node check, install, host sync and host doctor.", "在儲存庫裡，把這一行貼給你的代理。它會檢查 Node、安裝、host sync、host doctor。")}</p>
     <div class="prompt a2"><span>${T("Read https://daskinnyman.github.io/granada-release/setup-prompt.md and follow it.", "請讀取 https://daskinnyman.github.io/granada-release/zh/setup-prompt.md 並照著步驟執行。")}</span><b class="copy">${T("Copy line", "複製這行")}</b></div>
     <div class="runline a3"><span class="ps">›</span>/granada-feature ${T("add a dark mode toggle to the settings page", "在設定頁加上深色模式開關")}</div>
     <div class="extras a3"><span>${T("Cost report", "成本報告")}</span><span>${T("Quality report", "品質報告")}</span><span>${T("Lessons you approve", "由你核准的教訓")}</span></div>
     <p class="foot a4">${T("GRANADA — named after a city that builds machines in a crater on the Moon.", "GRANADA — 名稱取自一座在月球隕石坑裡製造機械的城市。")}</p>
   </div>`,
];

function subtitles(text, start, dur, n) {
  const parts = text.split(T(/(?<=\.)\s+/, /(?<=。)/)).filter((s) => s.trim());
  const chunks = [];
  for (const p of parts) {
    const last = chunks[chunks.length - 1];
    if (last && (last + T(" ", "") + p).length <= T(78, 34)) chunks[chunks.length - 1] = last + T(" ", "") + p;
    else chunks.push(p);
  }
  const totalLen = chunks.reduce((a, c) => a + c.length, 0);
  let s = start;
  return chunks
    .map((c, i) => {
      const d = i === chunks.length - 1 ? r1(start + dur - s) : r1((c.length / totalLen) * dur);
      const html = `<p id="sub-${n}-${i + 1}" class="clip subtitle" data-start="${r1(s)}" data-duration="${d}" data-track-index="1">${c}</p>`;
      s = r1(s + d);
      return html;
    })
    .join("\n");
}

const clips = script.scenes
  .map((sc, i) => {
    const n = i + 1;
    const { start, dur } = timing[i];
    return `<section id="scene-${n}" class="clip scene" data-start="${start}" data-duration="${dur}" data-track-index="0">
${bodies[i]}
${titleBlock(n)}
</section>
${subtitles(sc.narration, start, dur, n)}
<audio id="voice-${n}" class="clip" src="scene-${n}.wav" data-start="${start}" data-duration="${dur}" data-track-index="2"></audio>`;
  })
  .join("\n");

const E = "power3.out";
const anim = timing
  .map(({ start, dur }, i) => {
    const n = i + 1;
    const S = `#scene-${n}`;
    const at = (x) => r1(start + x);
    const L = [
      `tl.from("${S} .a0", { opacity: 0, x: -40, duration: 0.5, ease: "${E}" }, ${at(0)});`,
      `tl.from("${S} .a1", { opacity: 0, y: 40, duration: 0.7, ease: "${E}" }, ${at(0.15)});`,
      `tl.from("${S} .a2", { opacity: 0, y: 30, duration: 0.6, stagger: 0.15, ease: "${E}" }, ${at(0.6)});`,
      `tl.from("${S} .a3", { opacity: 0, y: 30, duration: 0.6, stagger: 0.18, ease: "${E}" }, ${at(1.1)});`,
      `tl.from("${S} .a4", { opacity: 0, duration: 0.8 }, ${at(2)});`,
      `tl.from("${S} .tb", { opacity: 0, duration: 0.5 }, ${at(0.2)});`,
    ];
    if (n === 1) {
      L.push(`tl.fromTo("${S} .draw", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, stagger: 0.25, ease: "power2.inOut" }, ${at(0.4)});`);
      L.push(`tl.from("${S} .bld > *", { opacity: 0, scaleY: 0, transformOrigin: "50% 100%", duration: 0.5, stagger: 0.08, ease: "${E}" }, ${at(1.6)});`);
      L.push(`tl.from("${S} .lbl", { opacity: 0, x: -20, duration: 0.5, stagger: 0.4 }, ${at(2.6)});`);
      L.push(`tl.to("${S} .globe", { rotation: 25, duration: ${dur}, ease: "none" }, ${at(0)});`);
    }
    if (n === 3) {
      L.push(`tl.from("${S} .mini", { opacity: 0, duration: 0.25, stagger: 0.06 }, ${at(1.3)});`);
    }
    if (n === 4) {
      const step = Math.round(((dur - 3.2) / FEATURE.length) * 100) / 100;
      L.push(`tl.fromTo("${S} .st", { opacity: 0.18 }, { opacity: 1, duration: 0.25, stagger: ${step} }, ${at(1.2)});`);    }
    if (n === 5) {
      const step = r1((dur - 4) / 6);
      L.push(`tl.from("${S} .ck", { opacity: 0, x: -50, duration: 0.45, stagger: ${step}, ease: "${E}" }, ${at(1.2)});`);
      L.push(`tl.from("${S} .pass", { opacity: 0, scale: 1.6, duration: 0.3, stagger: ${step} }, ${at(1.6)});`);
      L.push(`tl.from("${S} .warnline", { opacity: 0, duration: 0.5 }, ${at(dur - 2.6)});`);
    }
    if (n === 6) {
      L.push(`tl.from("${S} .sec", { opacity: 0, y: 20, duration: 0.4, stagger: 0.35 }, ${at(1.2)});`);
    }
    return L.join("\n      ");
  })
  .join("\n      ");

const ff = (fam, w) => `@font-face { font-family: "${fam}"; font-weight: ${w}; src: url("fonts/${fam.replace(/ /g, "")}-${w}.woff2") format("woff2"); }`;

const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
    <style>
      ${ff("IBM Plex Mono", 300)} ${ff("IBM Plex Mono", 400)} ${ff("IBM Plex Mono", 600)}
      ${ff("IBM Plex Sans Condensed", 300)} ${ff("IBM Plex Sans Condensed", 600)}
      @font-face { font-family: "PingFang TC"; src: local("PingFang TC"); }
      :root { --navy:#061528; --navy2:#0a1e38; --navy3:#0d2647; --ink:#cfe9ff; --line:#7cc8ff; --rule:rgba(124,200,255,.35);
        --rule2:rgba(124,200,255,.22); --faint:rgba(124,200,255,.12); --dim:#7d9fc2; --hi:#fff; --warn:#ffcf5a; --ok:#9dffcf;
        --mono:"IBM Plex Mono","PingFang TC",monospace; --cond:"IBM Plex Sans Condensed","PingFang TC",sans-serif; }
      html, body { margin:0; background:var(--navy); color:var(--ink); font-family:var(--mono); }
      #root { position:relative; width:1920px; height:1080px; overflow:hidden; background-color:var(--navy);
        background-image: linear-gradient(rgba(124,200,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(124,200,255,.12) 1px, transparent 1px),
          linear-gradient(rgba(124,200,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(124,200,255,.05) 1px, transparent 1px);
        background-size: 160px 160px, 160px 160px, 32px 32px, 32px 32px; }
      #frame { position:absolute; inset:18px; border:1px solid var(--rule2); pointer-events:none; }
      #brand { position:absolute; top:40px; left:56px; font-family:var(--mono); font-weight:600; font-size:20px; letter-spacing:5px; color:var(--hi); }
      #nav { position:absolute; top:42px; right:56px; font-size:17px; letter-spacing:2px; color:var(--dim); display:flex; gap:34px; }
      .star { position:absolute; width:4px; height:4px; background:var(--line); opacity:.5; border-radius:50%; }
      .scene { position:absolute; inset:0; }
      .fig { display:flex; align-items:center; gap:22px; font-size:20px; letter-spacing:4px; color:var(--dim); margin-bottom:22px; }
      .fig em { font-style:normal; color:var(--warn); }
      .fig i { flex:1; height:1px; background:var(--rule2); }
      .wrap { position:absolute; top:110px; left:260px; right:260px; }
      .wrap.wide { left:150px; right:150px; }
      .wrap.tight .h2 { font-size:80px; margin-bottom:24px; }
      .h2 { font-family:var(--cond); font-weight:300; font-size:96px; letter-spacing:4px; color:var(--hi); margin:0 0 36px; line-height:1.15; }
      .lead { font-size:28px; line-height:1.7; color:var(--ink); margin:0 0 30px; max-width:1100px; }
      .hero { position:absolute; top:110px; left:260px; right:260px; }
      .title { font-family:var(--cond); font-weight:300; font-size:220px; letter-spacing:8px; color:var(--hi); margin:0; line-height:1; }
      .sub { font-family:var(--mono); font-weight:600; font-size:44px; letter-spacing:10px; color:var(--line); margin:24px 0 0; }
      .sub span { padding:0 14px; }
      .globe { position:absolute; top:150px; right:230px; width:260px; height:260px; }
      .crater { position:absolute; left:0; bottom:190px; width:1920px; height:470px; transform:scale(.86); transform-origin:50% 100%; }
      .crater .draw { stroke-dasharray:1; }
      .crater text { font-family:var(--mono); font-size:22px; font-weight:600; fill:var(--hi); letter-spacing:2px; }
      .crater text.s { font-weight:400; font-size:${T(15, 18)}px; fill:var(--dim); }
      .tb { position:absolute; right:40px; bottom:40px; border-collapse:collapse; font-size:16px; letter-spacing:2px; background:var(--navy); }
      .tb td { border:1px solid var(--rule); padding:8px 16px; color:var(--dim); }
      .tb td + td { color:var(--hi); font-weight:600; }
      .hosts { display:flex; gap:28px; margin-bottom:48px; }
      .hosts span { font-size:30px; font-weight:600; color:var(--hi); padding:16px 34px; border:1px solid var(--line); background:var(--navy2); }
      .three { display:flex; gap:36px; }
      .box { flex:1; border:1px solid var(--rule); background:var(--navy2); padding:38px 40px 44px; }
      .num { font-family:var(--cond); font-weight:300; font-size:72px; color:var(--line); line-height:1; }
      .box h3 { font-size:34px; font-weight:600; color:var(--hi); margin:22px 0 16px; }
      .box p { font-size:25px; line-height:1.65; color:var(--ink); margin:0; }
      .tracks { display:flex; flex-direction:column; gap:14px; }
      .track { border:1px solid var(--rule); background:var(--navy2); padding:12px 30px 16px; }
      .tn { margin-bottom:12px; font-size:34px; font-weight:600; color:var(--warn); display:flex; align-items:baseline; gap:28px; }
      .tn code { white-space:nowrap; font-family:var(--mono); font-size:24px; font-weight:400; color:var(--line); border:1px solid var(--rule2); padding:4px 14px; }
      .track p { white-space:nowrap; font-size:21px; font-weight:400; color:var(--ink); margin:0; }
      .chain { display:flex; align-items:center; flex-wrap:nowrap; }
      .mini { font-size:19px; color:var(--ink); border:1px solid var(--warn); background:rgba(255,207,90,.08); padding:6px 12px; position:relative; white-space:nowrap; }
      .mini.h::after { content:""; position:absolute; top:-6px; right:-6px; width:12px; height:12px; border-radius:50%; background:var(--warn); }
      .ln { width:22px; height:1px; background:var(--rule); }
      .more { margin-left:18px; font-size:20px; color:var(--dim); }
      .board { border:1px solid var(--rule); background:rgba(10,30,56,.6); padding:26px 36px; }
      .grid7 { display:grid; grid-template-columns:repeat(${COLS}, 1fr); grid-template-rows:repeat(5, 74px); gap:18px 30px; }
      .st { position:relative; border:1.5px solid var(--warn); background:rgba(255,207,90,.10); padding:10px 14px; font-size:21px; white-space:nowrap; color:var(--hi); display:flex; flex-direction:column; justify-content:center; gap:6px; }
      .st .no { font-size:15px; color:var(--dim); letter-spacing:1px; }
      .st.tool { border:1.5px dashed var(--line); background:rgba(124,200,255,.10); }
      .st.off { border:1.5px dashed var(--rule2); background:transparent; color:var(--dim); }
      .dot { position:absolute; top:10px; right:10px; width:16px; height:16px; border-radius:50%; background:var(--warn); }
      .dot.inl { position:static; display:inline-block; vertical-align:middle; margin-right:12px; }
      .legend { display:flex; gap:44px; margin-top:24px; font-size:21px; color:var(--dim); }
      .lg { display:inline-block; width:34px; height:18px; vertical-align:middle; margin-right:12px; border:1.5px solid var(--warn); }
      .lg.tool { border:1.5px dashed var(--line); } .lg.off { border:1.5px dashed var(--rule2); }
      .checks { display:flex; flex-direction:column; border-top:1px solid var(--rule); }
      .ck { display:grid; grid-template-columns:${T("240px 380px 1fr 110px", "300px 300px 1fr 120px")}; align-items:center; padding:20px 10px; border-bottom:1px solid var(--rule2); font-size:27px; }
      .ckk { color:var(--line); font-size:${T(19, 22)}px; letter-spacing:${T(1, 2)}px; }
      .cka { color:var(--hi); font-weight:600; white-space:nowrap; }
      .ckb { color:var(--ink); font-size:${T(21, 23)}px; white-space:nowrap; }
      .pass { justify-self:end; color:var(--navy); background:var(--ok); font-weight:600; font-size:20px; letter-spacing:3px; padding:6px 14px; }
      .warnline { margin:30px 0 0; font-size:30px; color:var(--warn); letter-spacing:2px; }
      .warnline span { padding:0 10px; }
      .split6 { display:flex; gap:80px; }
      .split6 .left { flex:1; }
      .split6 .h2 { font-size:${T(76, 96)}px; }
      .split6 .lead { font-size:${T(25, 27)}px; }
      .cmd { border:1px solid var(--rule); background:var(--navy2); padding:20px 26px; font-size:22px; color:var(--ink); }
      .sheet { width:740px; flex:none; margin-top:10px; background:var(--navy2); border:1.5px solid var(--line); padding:26px 28px 18px; transform:rotate(-2deg);
        box-shadow: 18px 18px 0 var(--navy3); }
      .sec { border:1px solid var(--rule2); padding:14px 18px 16px 70px; margin-bottom:14px; position:relative; }
      .sec .cn { position:absolute; left:16px; top:12px; width:34px; height:34px; border:1px solid var(--line); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px; color:var(--line); }
      .sec b { display:block; font-size:22px; color:var(--hi); margin-bottom:10px; }
      .sec i { display:block; height:6px; background:rgba(124,200,255,.3); margin-top:8px; }
      .sec svg { width:420px; height:70px; display:block; }
      .sec:first-child { border-color:var(--warn); }
      .cap { text-align:right; font-size:16px; color:var(--dim); letter-spacing:2px; margin-top:6px; }
      .prompt { display:flex; align-items:stretch; border:1.5px solid var(--warn); background:var(--navy2); margin:10px 0 30px; }
      .prompt span { flex:1; padding:26px 30px; font-size:24px; color:var(--hi); }
      .prompt .copy { background:var(--warn); color:var(--navy); font-size:24px; padding:0 34px; display:flex; align-items:center; letter-spacing:2px; }
      .runline { border:1px solid var(--rule); background:#04101f; padding:22px 30px; font-size:26px; color:var(--ink); }
      .ps { color:var(--warn); margin-right:18px; }
      .extras { display:flex; gap:20px; margin-top:34px; }
      .extras span { font-size:23px; border:1px solid var(--rule); padding:10px 22px; color:var(--line); }
      .foot { margin-top:40px; font-size:21px; color:var(--dim); letter-spacing:2px; }
      .subtitle { position:absolute; bottom:52px; left:${T(300, 260)}px; right:${T(300, 260)}px; text-align:center; font-size:${T(30, 34)}px; line-height:1.5; margin:0; color:var(--hi);
        padding:12px 24px; background:rgba(6,21,40,.88); border:1px solid var(--rule2); letter-spacing:1px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="explain" data-width="1920" data-height="1080">
      <div id="frame"></div>
      <div id="brand">GRANADA</div>
      <div id="nav">${T(list("HOW_IT_WORKS TRACKS TOOLS AGENT_SETUP INSTALL GITHUB"), list("運作方式 產線 工具 代理安裝 手動安裝 GITHUB")).map((x) => `<span>${x.replace(/_/g, " ")}</span>`).join("")}</div>
      ${[[120, 300], [1700, 160], [880, 110], [1500, 520], [320, 640], [1800, 760], [640, 220]].map(([x, y]) => `<span class="star" style="left:${x}px;top:${y}px"></span>`).join("")}
${clips}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      ${anim}
      tl.set({}, {}, ${total});
      window.__timelines["explain"] = tl;
    </script>
  </body>
</html>
`;

writeFileSync("index.html", html);
console.log("total", total, timing);
