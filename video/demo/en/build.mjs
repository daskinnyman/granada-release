import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const script = JSON.parse(readFileSync("script.json", "utf8"));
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
const fig = (n, label) => `<div class="fig a0"><span>SHEET ${pad2(n)} · ${label}</span><i></i></div>`;
const titleBlock = (n) => `<table class="tb">
  <tr><td>Project</td><td>GRANADA</td></tr>
  <tr><td>Release</td><td>V0.12.25</td></tr>
  <tr><td>Sheet</td><td>${pad2(n)} / ${pad2(N)}</td></tr>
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
  <g class="lbl"><path d="M960 200 L1060 120 H1180" stroke="#7cc8ff" stroke-width="1.5"/><text x="1190" y="116">A · tool stations</text><text class="s" x="1190" y="146">WORKTREE, TESTS, SHIP, MERGE</text></g>
  <g class="lbl"><path d="M700 290 L480 150 H360" stroke="#7cc8ff" stroke-width="1.5"/><text text-anchor="end" x="350" y="146">B · agent stations</text><text class="s" text-anchor="end" x="350" y="176">your host agent thinks here</text></g>
  <g class="lbl"><path d="M960 360 L1010 420 H1180" stroke="#7cc8ff" stroke-width="1.5"/><text x="1190" y="416">C · the track</text><text class="s" x="1190" y="446">fixed order, checked answers</text></g>
</svg>`;

const FEATURE = [
  ["clarify", "agent", 1], ["sizing", "agent", 1], ["propose", "agent"], ["amigos", "agent"], ["synthesizer", "agent"],
  ["spec-revise", "agent"], ["mockup", "agent"], ["readable-spec", "agent", 1], ["spec-diagram", "agent"], ["change-plan", "agent"],
  ["plan-review", "agent"], ["setup", "tool"], ["implement", "agent"], ["change-digest", "tool"], ["test-first-proof", "tool"],
  ["test", "tool"], ["accept", "agent"], ["ship", "tool"], ["quality", "tool"], ["mutation", "tool"], ["review", "agent"],
  ["drift", "tool"], ["ui", "off"], ["impact", "tool"], ["change-brief", "agent"], ["merge", "tool"], ["forge", "tool"],
  ["tidy-checkout", "tool"],
];
const stationGrid = FEATURE.map(([name, kind, human], i) => {
  const row = Math.floor(i / 7);
  const k = i % 7;
  const col = row % 2 === 0 ? k + 1 : 7 - k;
  const label = kind === "off" ? "tool · off" : kind;
  return `<div class="st ${kind}" style="grid-row:${row + 1};grid-column:${col}"><span class="no">${pad2(i + 1)} · ${label}</span>${name}${human ? '<b class="dot"></b>' : ""}</div>`;
}).join("");

const chain = (names, humans = []) =>
  names.map((s) => `<span class="mini${humans.includes(s) ? " h" : ""}">${s}</span>`).join('<span class="ln"></span>');

const bodies = [
  // 1
  `<div class="hero">
     ${fig(1, 'General arrangement · <em>host-native software factory</em>')}
     <h1 class="title a1">GRANADA</h1>
     <p class="sub a2">INTENT <span>→</span> DRAFT PULL REQUEST</p>
   </div>
   <svg class="globe a3" viewBox="0 0 200 200" fill="none" stroke="#7cc8ff" stroke-opacity=".55">
     <circle cx="100" cy="100" r="90"/><ellipse cx="100" cy="100" rx="40" ry="90"/><ellipse cx="100" cy="100" rx="75" ry="90"/>
     <ellipse cx="100" cy="100" rx="90" ry="30"/><ellipse cx="100" cy="100" rx="90" ry="62"/><path d="M10 100 H190 M100 10 V190"/>
   </svg>
   ${crater}`,
  // 2
  `<div class="wrap">
     ${fig(2, "What it is")}
     <h2 class="h2 a1">One line in. A draft PR out.</h2>
     <div class="hosts a2"><span>Claude Code</span><span>Codex</span><span>Cursor</span></div>
     <div class="three">
       <div class="box a3"><div class="num">01</div><h3>Granada owns the track</h3><p>Which station comes next, what each one hands back, and the checks every answer must pass.</p></div>
       <div class="box a3"><div class="num">02</div><h3>Your agent does the thinking</h3><p>It writes the answer at each agent station. An answer that fails its check goes back.</p></div>
       <div class="box a3"><div class="num">03</div><h3>Tool stations run on their own</h3><p>Worktree, tests, ship, quality, mutation, drift, merge, forge.</p></div>
     </div>
   </div>`,
  // 3
  `<div class="wrap tight">
     ${fig(3, "Tracks")}
     <h2 class="h2 a1">Three tracks ship with Granada.</h2>
     <div class="tracks">
       <div class="track a2"><div class="tn">feature<code>/granada-feature</code></div><p>Writes the spec, reviews it, then builds it in a worktree. 28 stations.</p>
         <div class="chain">${chain(["clarify", "sizing", "propose", "readable-spec", "change-plan", "implement", "review", "forge"], ["clarify", "sizing", "readable-spec"])}<span class="more">… 28</span></div></div>
       <div class="track a2"><div class="tn">patch<code>/granada-patch</code></div><p>Fixes one bug. It reproduces the bug before it fixes it. 19 stations.</p>
         <div class="chain">${chain(["triage", "reproduce", "change-plan", "implement", "test", "review", "forge"], ["triage"])}<span class="more">… 19</span></div></div>
       <div class="track a2"><div class="tn">bootstrap<code>/granada-bootstrap</code></div><p>Creates a project from nothing. A large project starts as a skeleton. 15 stations.</p>
         <div class="chain">${chain(["clarify", "sizing", "charter", "architecture", "materialize", "doctor", "forge"], ["clarify", "sizing", "charter"])}<span class="more">… 15</span></div></div>
     </div>
   </div>`,
  // 4
  `<div class="wrap wide tight">
     ${fig(4, "How it works")}
     <h2 class="h2 a1">The feature track, station by station.</h2>
     <div class="board a2"><div class="grid7">${stationGrid}</div></div>
     <div class="legend a3"><span><i class="lg agent"></i>agent station</span><span><i class="lg tool"></i>tool station</span><span><b class="dot inl"></b>you decide here</span><span><i class="lg off"></i>off by default (ui)</span></div>
   </div>`,
  // 5
  `<div class="wrap wide tight">
     ${fig(5, "Checks")}
     <h2 class="h2 a1">Every answer must pass its checks.</h2>
     <div class="checks">
       ${[
         ["schema", "Structured output", "Every file a station hands back must fit its zod schema"],
         ["test-first-proof", "Test-first proof", "The tests must fail on the old code first"],
         ["test · ship", "Tests and ship checks", "lint, typecheck, test, build"],
         ["mutation", "Mutation testing", "Mutates only the lines this change touched"],
         ["review", "Code review", "Correctness, security, spec conformance, test quality"],
         ["drift", "Scope drift", "The change must stay inside the planned scope"],
       ]
         .map(([k, a, b]) => `<div class="ck"><span class="ckk">${k}</span><span class="cka">${a}</span><span class="ckb">${b}</span><span class="pass">PASS</span></div>`)
         .join("")}
     </div>
     <p class="warnline">Fails <span>→</span> back to the agent, fix it, then go on</p>
   </div>`,
  // 6
  `<div class="wrap split6">
     <div class="left">
       ${fig(6, "You stay in charge")}
       <h2 class="h2 a1">Every decision<br/>gets one page.</h2>
       <p class="lead a2">The track stops for you at a few points: clarify, sizing and the readable spec, triage on a patch, the charter and the architecture on a bootstrap.</p>
       <div class="cmd a3">granada station set feature change-brief --human true</div>
     </div>
     <div class="sheet a2">
       ${["The decision and its risk", "The change in plain words", "Why it is made", "What it touches", "The change in the order it is built", "The words it uses, explained"]
         .map(
           (s, i) =>
             `<div class="sec"><span class="cn">${i + 1}</span><b>${s}</b>${
               i === 3
                 ? `<svg viewBox="0 0 420 70" fill="none" stroke="#7cc8ff" stroke-width="2"><rect x="10" y="6" width="80" height="22"/><rect x="10" y="42" width="80" height="22"/><rect x="170" y="24" width="80" height="22" stroke="#ffcf5a" fill="rgba(255,207,90,.2)"/><rect x="320" y="24" width="80" height="22"/><path d="M90 17 L170 35 M90 53 L170 35 M250 35 H320"/></svg>`
                 : `<i style="width:${[78, 92, 70, 0, 85, 60][i]}%"></i><i style="width:${[55, 64, 48, 0, 72, 40][i]}%"></i>`
             }</div>`,
         )
         .join("")}
       <div class="cap">Decision page · layout, not to scale</div>
     </div>
   </div>`,
  // 7
  `<div class="wrap">
     ${fig(7, "Agent setup")}
     <h2 class="h2 a1">Let your agent set it up.</h2>
     <p class="lead a2">In your repository, paste this line into your agent. It runs the Node check, install, host sync and host doctor.</p>
     <div class="prompt a2"><span>Read https://daskinnyman.github.io/granada-release/setup-prompt.md and follow it.</span><b class="copy">Copy line</b></div>
     <div class="runline a3"><span class="ps">›</span>/granada-feature add a dark mode toggle to the settings page</div>
     <div class="extras a3"><span>Cost report</span><span>Quality report</span><span>Lessons from earlier runs</span></div>
     <p class="foot a4">GRANADA — named after a city that builds machines in a crater on the Moon.</p>
   </div>`,
];

function subtitles(text, start, dur, n) {
  const parts = text.split(/(?<=\.)\s+/).filter((s) => s.trim());
  const chunks = [];
  for (const p of parts) {
    const last = chunks[chunks.length - 1];
    if (last && (last + " " + p).length <= 78) chunks[chunks.length - 1] = last + " " + p;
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
      const step = Math.round(((dur - 3.2) / 28) * 100) / 100;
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
      .crater { position:absolute; left:0; bottom:150px; width:1920px; height:470px; transform:scale(.86); transform-origin:50% 100%; }
      .crater .draw { stroke-dasharray:1; }
      .crater text { font-family:var(--mono); font-size:22px; font-weight:600; fill:var(--hi); letter-spacing:2px; }
      .crater text.s { font-weight:400; font-size:18px; fill:var(--dim); }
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
      .tracks { display:flex; flex-direction:column; gap:20px; }
      .track { border:1px solid var(--rule); background:var(--navy2); padding:18px 36px 22px; }
      .tn { font-size:40px; font-weight:600; color:var(--warn); display:flex; align-items:baseline; gap:28px; }
      .tn code { font-family:var(--mono); font-size:24px; font-weight:400; color:var(--line); border:1px solid var(--rule2); padding:4px 14px; }
      .track p { font-size:24px; color:var(--ink); margin:6px 0 12px; }
      .chain { display:flex; align-items:center; flex-wrap:nowrap; }
      .mini { font-size:19px; color:var(--ink); border:1px solid var(--warn); background:rgba(255,207,90,.08); padding:6px 12px; position:relative; white-space:nowrap; }
      .mini.h::after { content:""; position:absolute; top:-6px; right:-6px; width:12px; height:12px; border-radius:50%; background:var(--warn); }
      .ln { width:22px; height:1px; background:var(--rule); }
      .more { margin-left:18px; font-size:20px; color:var(--dim); }
      .board { border:1px solid var(--rule); background:rgba(10,30,56,.6); padding:34px 36px; }
      .grid7 { display:grid; grid-template-columns:repeat(7, 1fr); grid-template-rows:repeat(4, 86px); gap:26px 30px; }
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
      .ck { display:grid; grid-template-columns:240px 380px 1fr 110px; align-items:center; padding:20px 10px; border-bottom:1px solid var(--rule2); font-size:27px; }
      .ckk { color:var(--line); font-size:19px; letter-spacing:1px; }
      .cka { color:var(--hi); font-weight:600; white-space:nowrap; }
      .ckb { color:var(--ink); font-size:21px; white-space:nowrap; }
      .pass { justify-self:end; color:var(--navy); background:var(--ok); font-weight:600; font-size:20px; letter-spacing:3px; padding:6px 14px; }
      .warnline { margin:30px 0 0; font-size:30px; color:var(--warn); letter-spacing:2px; }
      .warnline span { padding:0 10px; }
      .split6 { display:flex; gap:80px; }
      .split6 .left { flex:1; }
      .split6 .h2 { font-size:76px; }
      .split6 .lead { font-size:25px; }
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
      .subtitle { position:absolute; bottom:52px; left:300px; right:300px; text-align:center; font-size:30px; line-height:1.5; margin:0; color:var(--hi);
        padding:12px 24px; background:rgba(6,21,40,.88); border:1px solid var(--rule2); letter-spacing:1px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="explain" data-width="1920" data-height="1080">
      <div id="frame"></div>
      <div id="brand">GRANADA</div>
      <div id="nav"><span>HOW IT WORKS</span><span>TRACKS</span><span>AGENT SETUP</span><span>INSTALL</span><span>GITHUB</span></div>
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
