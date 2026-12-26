import type { InvitationState } from '../types/invitation';

function escapeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/<\/script/gi, '<\\/script');
}

export function generateCleanExportHtml(state: InvitationState): string {
  const safeJson = escapeJsonForScript(state);

  return `<!DOCTYPE html>
<html lang="gu">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="robots" content="noindex, nofollow" />
  <title>UTSAV — ${escapeHtmlText(state.config.groomName)} &amp; ${escapeHtmlText(state.config.brideName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Hind+Vadodara:wght@400;500;600;700&family=Noto+Serif+Gujarati:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --plum-navy: #140D1E;
      --plum-surface: #1F152E;
      --gold: #D8B05A;
      --gold-light: #F3DC9B;
      --gold-dark: #9E782B;
      --ivory: #FFFDF7;
      --maroon: #8A1F31;
      --saffron: #E89D1E;
      --ink-dark: #2A1916;
      --font-head: 'Noto Serif Gujarati', serif;
      --font-body: 'Hind Vadodara', sans-serif;
      --font-display: 'Cormorant Garamond', serif;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%;
      background: radial-gradient(circle at 50% 20%, #241736 0%, #100A18 70%, #09060E 100%);
      color: var(--ivory); font-family: var(--font-body);
      overflow: hidden; -webkit-font-smoothing: antialiased; user-select: none;
    }
    .app-shell { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative; }
    .stage {
      position: relative; height: 100vh; width: min(100vw, calc(100vh * 9 / 16));
      max-width: 420px; aspect-ratio: 9 / 16; background: var(--plum-navy); overflow: hidden;
      box-shadow: 0 24px 72px rgba(0,0,0,0.78), 0 0 0 1px rgba(216,176,90,0.32);
    }
    @media (min-width: 480px) {
      .stage { height: min(94vh, 820px); width: calc(min(94vh, 820px) * 9 / 16); border-radius: 22px; }
    }
    #fxCanvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 35; }
    .sample-watermark {
      position: absolute; inset: 0; pointer-events: none; z-index: 40;
      display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.25s ease;
    }
    .sample-watermark.visible { opacity: 1; }
    .sample-watermark::before {
      content: "SAMPLE DEMO  •  SAMPLE DEMO  •  SAMPLE DEMO";
      font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; letter-spacing: 3.5px;
      color: rgba(216,176,90,0.24); white-space: nowrap; transform: rotate(-32deg);
      border-top: 1px dashed rgba(216,176,90,0.3); border-bottom: 1px dashed rgba(216,176,90,0.3); padding: 6px 20px;
    }
    .audio-btn {
      position: absolute; top: 12px; right: 12px; z-index: 48; width: 38px; height: 38px; border-radius: 50%;
      border: 1px solid rgba(216,176,90,0.6); background: rgba(20,13,30,0.85); color: var(--gold-light);
      display: none; align-items: center; justify-content: center; cursor: pointer;
    }
    .audio-btn.has-audio { display: flex; }
    .audio-btn.playing svg { animation: spinSlow 6s linear infinite; }
    .opening-cover {
      position: absolute; inset: 0; z-index: 60;
      background: radial-gradient(circle at 50% 45%, #27193B 0%, var(--plum-navy) 72%);
      display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;
      opacity: 1; transition: opacity 0.55s ease 0.15s;
    }
    .opening-cover.opening { pointer-events: none; opacity: 0; }
    .lotus-iris { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
    .lotus-petal {
      position: absolute; width: 124px; height: 240px; background: rgba(36,22,54,0.92);
      border: 1.5px solid rgba(216,176,90,0.48); border-radius: 50% 50% 50% 50% / 74% 74% 26% 26%;
      transform-origin: center 88%; opacity: 0; transform: rotate(calc(var(--i) * 45deg)) scale(0.35);
      transition: transform 0.68s cubic-bezier(0.22,1,0.36,1), opacity 0.4s ease;
    }
    .opening-cover.opening .lotus-petal { opacity: 0.95; transform: rotate(calc(var(--i) * 45deg)) translate3d(0,-240px,0) scale(1.45); }
    .diya-trigger {
      position: relative; z-index: 5; background: none; border: none; cursor: pointer;
      display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 16px;
      transition: transform 0.45s ease, opacity 0.4s ease;
    }
    .opening-cover.opening .diya-trigger { transform: scale(1.25); opacity: 0; }
    .diya-halo-ring {
      position: relative; width: 164px; height: 164px; border-radius: 50%;
      border: 1.5px solid rgba(216,176,90,0.55); background: rgba(216,176,90,0.08);
      display: flex; align-items: center; justify-content: center;
    }
    .diya-halo-ring::before {
      content: ""; position: absolute; inset: -10px; border-radius: 50%;
      border: 1.5px dashed rgba(243,220,155,0.45); animation: spinSlow 20s linear infinite;
    }
    .diya-halo-ring::after {
      content: ""; position: absolute; inset: 0; border-radius: 50%;
      border: 2px solid rgba(232,157,30,0.5); animation: haloPulse 2.1s ease-out infinite;
    }
    @keyframes haloPulse { 0% { transform: scale(1); opacity: 0.75; } 100% { transform: scale(1.26); opacity: 0; } }
    .diya-flame { transform-origin: 100px 96px; animation: flameSoft 1.4s ease-in-out infinite alternate; }
    @keyframes flameSoft { 0% { transform: scale(0.96) rotate(-2deg); } 100% { transform: scale(1.05) rotate(2deg); } }
    @keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes swayGentle { 0%,100% { transform: translate3d(0,0,0) rotate(-1.6deg); } 50% { transform: translate3d(0,-5px,0) rotate(1.6deg); } }
    @keyframes floatGentle { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(0,-5px,0); } }
    .scenes-container { position: relative; width: 100%; height: 100%; }
    .scene {
      position: absolute; inset: 0; width: 100%; height: 100%; overflow: hidden;
      opacity: 0; visibility: hidden; pointer-events: none; transform: translate3d(0,18px,0) scale(0.98); z-index: 1;
      transition: opacity 0.42s cubic-bezier(0.22,1,0.36,1), transform 0.42s cubic-bezier(0.22,1,0.36,1), visibility 0.42s linear;
    }
    .scene.active { opacity: 1; visibility: visible; pointer-events: auto; transform: translate3d(0,0,0) scale(1); z-index: 10; }
    .bg-full-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: none; }
    .bg-full-img.loaded { display: block; }
    .blend-multiply { mix-blend-mode: multiply; }
    .scene-1 { background: radial-gradient(circle at 50% 42%, #26183A 0%, var(--plum-navy) 74%); }
    .s1-orbital { position: absolute; top: 50%; left: 50%; width: 92%; transform: translate(-50%,-50%); opacity: 0.25; pointer-events: none; }
    .s1-orbital-spin { transform-origin: 180px 180px; animation: spinSlow 42s linear infinite; }
    .s1-safe { position: relative; z-index: 5; width: 100%; height: 100%; padding: 24% 20px 26%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
    .s1-card { width: 100%; max-width: 336px; background: rgba(20,13,30,0.86); border: 1px solid rgba(216,176,90,0.52); border-radius: 18px; padding: 18px 18px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .scene-2 { background: linear-gradient(170deg, #221533 0%, var(--plum-navy) 65%, #1D122C 100%); }
    .s2-safe { position: relative; z-index: 5; width: 100%; height: 100%; padding: 22% 18px 26%; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .s2-card { width: 100%; max-width: 344px; background: rgba(255,253,247,0.95); color: var(--ink-dark); border: 1.5px solid var(--gold); border-radius: 18px; padding: 18px 16px; text-align: center; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 14px 32px rgba(0,0,0,0.32); }
    .scene-3 { background: linear-gradient(165deg, #FFF8E6 0%, #FCE2A2 55%, #E89D1E 100%); color: #3A2005; }
    .s3-wrap { position: relative; z-index: 5; width: 100%; height: 100%; padding: 28px 20px 68px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; }
    .haldi-arch-outer { width: 76%; max-width: 264px; aspect-ratio: 1 / 1; border-radius: 50% 50% 20px 20px / 36% 36% 20px 20px; padding: 5px; background: linear-gradient(135deg, #FFF5CC, #D8B05A, #8C5308); box-shadow: 0 14px 30px rgba(120,62,6,0.28); }
    .haldi-arch-inner { width: 100%; height: 100%; border-radius: inherit; border: 2px solid #FFF8E6; overflow: hidden; background: #FFF6DC; display: flex; align-items: center; justify-content: center; }
    .haldi-arch-inner img { width: 100%; height: 100%; object-fit: cover; display: none; }
    .haldi-arch-inner img.loaded { display: block; }
    .haldi-info-card { width: 100%; background: rgba(255,253,247,0.94); border: 1px solid rgba(216,176,90,0.7); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .scene-4 { background: radial-gradient(circle at 50% 42%, #291642 0%, var(--plum-navy) 72%); color: var(--ivory); }
    .s4-wrap { position: relative; z-index: 5; width: 100%; height: 100%; padding: 28px 20px 68px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; }
    .garba-medallion { width: 244px; height: 244px; border-radius: 50%; background: var(--ivory); border: 3px solid var(--gold); box-shadow: 0 0 0 6px rgba(216,176,90,0.16), 0 16px 36px rgba(0,0,0,0.48); padding: 14px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .garba-medallion img { max-width: 96%; max-height: 96%; object-fit: contain; display: none; animation: swayGentle 3.4s ease-in-out infinite; }
    .garba-medallion img.loaded { display: block; }
    .garba-info-card { width: 100%; background: rgba(31,21,46,0.92); border: 1px solid rgba(216,176,90,0.45); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .scene-5 { background: linear-gradient(180deg, #221533 0%, var(--plum-navy) 65%, #1A1028 100%); color: var(--ivory); }
    .s5-wrap { position: relative; z-index: 5; width: 100%; height: 100%; padding: 20px 16px 68px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 8px; }
    .lagan-medallion { width: 148px; height: 148px; border-radius: 50% 50% 16px 16px / 44% 44% 16px 16px; background: var(--ivory); border: 2.5px solid var(--gold); padding: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden; animation: floatGentle 4.2s ease-in-out infinite; }
    .lagan-medallion img { max-width: 96%; max-height: 96%; object-fit: contain; display: none; }
    .lagan-medallion img.loaded { display: block; }
    .ev-tabs { width: 100%; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
    .ev-tab { border: 1px solid rgba(216,176,90,0.38); background: rgba(255,253,247,0.06); color: var(--gold-light); font-family: var(--font-body); font-size: 0.66rem; font-weight: 600; padding: 7px 3px; border-radius: 8px; cursor: pointer; }
    .ev-tab.active { background: var(--gold); color: var(--plum-navy); border-color: var(--gold); font-weight: 700; }
    .ev-panel { width: 100%; background: rgba(31,21,46,0.94); border: 1px solid rgba(216,176,90,0.45); border-radius: 14px; padding: 11px 13px; text-align: left; }
    .cd-row { width: 100%; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .cd-box { background: rgba(255,253,247,0.07); border: 1px solid rgba(216,176,90,0.36); border-radius: 10px; padding: 6px 4px; text-align: center; }
    .cd-val { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; color: var(--gold-light); line-height: 1.1; font-variant-numeric: tabular-nums; }
    .cd-lbl { font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.8px; opacity: 0.78; }
    .s5-actions { width: 100%; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
    .act-btn { border: 1px solid rgba(216,176,90,0.55); background: rgba(31,21,46,0.9); color: var(--ivory); font-family: var(--font-body); font-size: 0.74rem; font-weight: 600; padding: 7px 12px; border-radius: 10px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; }
    .act-btn.primary { background: var(--gold); color: var(--plum-navy); font-weight: 700; }
    .stage-nav { position: absolute; left: 12px; right: 12px; bottom: 12px; z-index: 45; display: flex; align-items: center; justify-content: space-between; pointer-events: none; opacity: 0; transition: opacity 0.3s ease; }
    .stage-nav.visible { opacity: 1; }
    .nav-circle-btn { pointer-events: auto; width: 40px; height: 40px; border-radius: 50%; border: 1px solid rgba(216,176,90,0.55); background: rgba(20,13,30,0.88); color: var(--gold-light); font-size: 1.2rem; display: flex; align-items: center; justify-content: center; cursor: pointer; }
    .nav-center-pill { pointer-events: auto; display: inline-flex; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 999px; background: rgba(20,13,30,0.88); border: 1px solid rgba(216,176,90,0.42); }
    .nav-dots { display: flex; align-items: center; gap: 6px; }
    .nav-dot { width: 8px; height: 8px; border-radius: 99px; border: none; background: rgba(243,220,155,0.34); cursor: pointer; transition: width 0.25s ease, background-color 0.25s ease; }
    .nav-dot.active { width: 22px; background: var(--gold); }
    .nav-play-btn { border: none; background: none; color: var(--gold-light); font-size: 0.78rem; font-weight: 700; cursor: pointer; }
    .modal { position: fixed; inset: 0; background: rgba(8,5,14,0.78); z-index: 960; display: none; align-items: center; justify-content: center; padding: 16px; }
    .modal.open { display: flex; }
    .modal-card { width: 100%; max-width: 360px; background: var(--plum-surface); border: 1.5px solid var(--gold); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 12px; }
    .f-group { display: flex; flex-direction: column; gap: 4px; }
    .f-group label { font-size: 0.76rem; color: #DFD2C3; }
    .f-group input, .f-group select { width: 100%; background: rgba(0,0,0,0.42); border: 1px solid rgba(216,176,90,0.34); border-radius: 8px; padding: 8px 10px; color: var(--ivory); font-family: var(--font-body); font-size: 0.84rem; }
    .btn-gold { width: 100%; padding: 10px; border-radius: 10px; border: none; background: linear-gradient(135deg, var(--gold-light), var(--gold)); color: var(--plum-navy); font-weight: 700; font-size: 0.84rem; cursor: pointer; text-align: center; text-decoration: none; }
    .btn-outline { padding: 10px 14px; border-radius: 10px; border: 1px solid rgba(216,176,90,0.55); background: rgba(255,253,247,0.06); color: var(--ivory); font-weight: 600; font-size: 0.82rem; cursor: pointer; }
    .toast { position: fixed; top: 16px; left: 50%; transform: translate3d(-50%,-14px,0); background: var(--plum-surface); color: var(--gold-light); border: 1px solid var(--gold); padding: 8px 16px; border-radius: 999px; font-size: 0.78rem; z-index: 9999; opacity: 0; pointer-events: none; transition: opacity 0.25s ease, transform 0.25s ease; }
    .toast.show { opacity: 1; transform: translate3d(-50%,0,0); }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
  </style>
</head>
<body>
  <main class="app-shell">
    <div class="stage" id="stage">
      <button id="btnAudio" class="audio-btn" type="button" aria-label="Toggle Background Music">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
      </button>
      <canvas id="fxCanvas"></canvas>
      <div class="sample-watermark" id="sampleWatermark"></div>
      <div class="opening-cover" id="openingCover">
        <div class="lotus-iris" aria-hidden="true">
          <div class="lotus-petal" style="--i:0"></div><div class="lotus-petal" style="--i:1"></div>
          <div class="lotus-petal" style="--i:2"></div><div class="lotus-petal" style="--i:3"></div>
          <div class="lotus-petal" style="--i:4"></div><div class="lotus-petal" style="--i:5"></div>
          <div class="lotus-petal" style="--i:6"></div><div class="lotus-petal" style="--i:7"></div>
        </div>
        <button id="btnLightDiya" class="diya-trigger" type="button" aria-label="Light Diya and Open Invitation">
          <div class="diya-halo-ring">
            <svg width="108" height="108" viewBox="0 0 200 200" aria-hidden="true">
              <g class="diya-flame">
                <path d="M100,32 C116,58 122,78 100,98 C78,78 84,58 100,32 Z" fill="#E89D1E" />
                <path d="M100,54 C109,70 111,82 100,94 C89,82 91,70 100,54 Z" fill="#FFFDF7" />
              </g>
              <path d="M40,104 Q100,122 160,104 Q146,144 100,148 Q54,144 40,104 Z" fill="#D8B05A" stroke="#F3DC9B" stroke-width="2" />
              <ellipse cx="100" cy="104" rx="58" ry="10" fill="#5A2B0C" stroke="#F3DC9B" stroke-width="1.5" />
              <path d="M74,148 L126,148 L134,160 L66,160 Z" fill="#9E782B" />
            </svg>
          </div>
          <div style="font-family:var(--font-head);font-size:1.06rem;font-weight:700;color:var(--gold-light);">દીવો પ્રગટાવો • કંકોત્રી ખોલો</div>
          <div style="font-family:var(--font-display);font-size:0.8rem;letter-spacing:2.2px;text-transform:uppercase;color:rgba(255,253,247,0.72);">Tap to Open</div>
        </button>
      </div>
      <div class="scenes-container">
        <section class="scene scene-1" data-idx="0">
          <img id="imgCover" class="bg-full-img" alt="" />
          <svg class="s1-orbital" viewBox="0 0 360 360" aria-hidden="true"><g class="s1-orbital-spin"><circle cx="180" cy="180" r="164" fill="none" stroke="#D8B05A" stroke-width="1" stroke-dasharray="5 6" /><circle cx="180" cy="180" r="136" fill="none" stroke="#F3DC9B" stroke-width="0.9" /></g></svg>
          <div class="s1-safe">
            <div class="s1-card">
              <p id="txtShloka" style="font-family:var(--font-head);font-size:0.68rem;color:var(--gold-light);line-height:1.55;"></p>
              <div style="width:44px;height:1px;background:var(--gold);opacity:0.6;"></div>
              <h1 id="txtFamily" style="font-family:var(--font-head);font-size:1.5rem;font-weight:800;color:var(--gold-light);"></h1>
              <p id="txtWelcome" style="font-size:0.78rem;opacity:0.88;"></p>
              <div style="margin:6px 0 2px;">
                <div id="txtGroom" style="font-family:var(--font-head);font-size:1.78rem;font-weight:800;color:var(--ivory);"></div>
                <div style="color:var(--gold);font-size:0.82rem;margin:2px 0;">ના શુભ લગ્ન</div>
                <div id="txtBride" style="font-family:var(--font-head);font-size:1.78rem;font-weight:800;color:var(--ivory);"></div>
              </div>
              <div id="txtWeddingDate" style="margin-top:4px;font-family:var(--font-head);font-size:0.84rem;font-weight:700;color:var(--gold-light);border-top:1px solid rgba(216,176,90,0.4);padding-top:8px;"></div>
            </div>
          </div>
        </section>
        <section class="scene scene-2" data-idx="1">
          <img id="imgVivah" class="bg-full-img" alt="" />
          <div class="s2-safe">
            <div class="s2-card">
              <h2 style="font-family:var(--font-head);font-size:1.45rem;font-weight:800;color:var(--maroon);">શુભ વિવાહ</h2>
              <p id="txtKuldevi" style="font-size:0.78rem;line-height:1.55;"></p>
              <div style="height:1px;background:rgba(216,176,90,0.45);margin:2px 24px;"></div>
              <div><strong style="font-size:0.76rem;color:var(--maroon);">વરપક્ષ</strong><p id="txtGroomParents" style="font-size:0.78rem;"></p></div>
              <div><strong style="font-size:0.76rem;color:var(--maroon);">કન્યાપક્ષ</strong><p id="txtBrideParents" style="font-size:0.78rem;"></p></div>
              <div id="txtVivahCouple" style="font-family:var(--font-head);font-size:1.15rem;font-weight:800;color:var(--maroon);margin-top:4px;"></div>
            </div>
          </div>
        </section>
        <section class="scene scene-3" data-idx="2">
          <div class="s3-wrap">
            <div>
              <div style="font-family:var(--font-display);font-size:0.78rem;letter-spacing:2.4px;text-transform:uppercase;color:#8A4506;font-weight:700;">Ceremony I</div>
              <h2 style="font-family:var(--font-head);font-size:1.68rem;font-weight:800;color:#5C2204;">હલ્દી રસમ</h2>
            </div>
            <div class="haldi-arch-outer"><div class="haldi-arch-inner">
              <img id="imgHaldi" alt="Haldi Ceremony" />
              <svg id="svgHaldiFb" width="84%" height="84%" viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="95" fill="#FCE5A2" /><circle cx="88" cy="88" r="22" fill="#E6B48E" /><path d="M56,194 C58,136 118,136 120,194 Z" fill="#F2B429" /><circle cx="152" cy="94" r="20" fill="#E6B48E" /><path d="M122,194 C126,140 182,140 186,194 Z" fill="#E89D1E" /><ellipse cx="120" cy="166" rx="22" ry="9" fill="#9E782B" /></svg>
            </div></div>
            <div class="haldi-info-card">
              <div id="txtHaldiDateTime" style="font-weight:700;font-size:0.84rem;color:var(--maroon);"></div>
              <div id="txtHaldiVenue" style="font-size:0.78rem;color:#4A2605;"></div>
              <div id="txtHaldiDress" style="font-size:0.74rem;color:#783C06;font-weight:600;"></div>
              <a id="lnkHaldiMap" class="act-btn" href="#" target="_blank" rel="noopener noreferrer" style="background:var(--maroon);color:var(--ivory);border-color:var(--maroon);margin-top:4px;">Open Map</a>
            </div>
          </div>
        </section>
        <section class="scene scene-4" data-idx="3">
          <div class="s4-wrap">
            <div>
              <div style="font-family:var(--font-display);font-size:0.78rem;letter-spacing:2.4px;text-transform:uppercase;color:var(--gold);font-weight:700;">Ceremony II</div>
              <h2 style="font-family:var(--font-head);font-size:1.68rem;font-weight:800;color:var(--gold-light);">રાસ ગરબા</h2>
            </div>
            <div class="garba-medallion">
              <img id="imgGarba" class="blend-multiply" alt="Raas Garba Couple" />
              <svg id="svgGarbaFb" width="84%" height="84%" viewBox="0 0 260 220" aria-hidden="true"><line x1="68" y1="44" x2="110" y2="88" stroke="#E89D1E" stroke-width="5" stroke-linecap="round" /><line x1="192" y1="44" x2="150" y2="88" stroke="#8A1F31" stroke-width="5" stroke-linecap="round" /><circle cx="94" cy="88" r="19" fill="#E6B48E" /><path d="M56,196 L94,112 L132,196 Z" fill="#8A1F31" /><circle cx="166" cy="84" r="19" fill="#E6B48E" /><path d="M138,196 L166,110 L194,196 Z" fill="#1F152E" /></svg>
            </div>
            <div class="garba-info-card">
              <div id="txtGarbaDateTime" style="font-weight:700;font-size:0.84rem;color:var(--gold-light);"></div>
              <div id="txtGarbaVenue" style="font-size:0.78rem;opacity:0.9;"></div>
              <div id="txtGarbaDress" style="font-size:0.74rem;color:var(--gold);font-weight:600;"></div>
              <a id="lnkGarbaMap" class="act-btn primary" href="#" target="_blank" rel="noopener noreferrer" style="margin-top:4px;">Open Map</a>
            </div>
          </div>
        </section>
        <section class="scene scene-5" data-idx="4">
          <div class="s5-wrap">
            <div style="text-align:center;">
              <div style="font-family:var(--font-display);font-size:0.74rem;letter-spacing:2.2px;text-transform:uppercase;color:var(--gold);">Mangal Parinay</div>
              <h2 style="font-family:var(--font-head);font-size:1.34rem;font-weight:800;color:var(--gold-light);">શુભ લગ્ન અને મંગલ પરિણય</h2>
            </div>
            <div class="lagan-medallion">
              <img id="imgLagan" class="blend-multiply" alt="Lagan Couple" />
              <svg id="svgLaganFb" width="84%" height="84%" viewBox="0 0 200 170" aria-hidden="true"><circle cx="76" cy="54" r="18" fill="#E6B48E" /><path d="M46,154 C48,96 104,96 106,154 Z" fill="#F2E2C4" stroke="#D8B05A" stroke-width="2" /><circle cx="126" cy="58" r="17" fill="#E6B48E" /><path d="M98,154 C102,98 154,98 158,154 Z" fill="#8A1F31" stroke="#F3DC9B" stroke-width="2" /></svg>
            </div>
            <div style="width:100%;display:flex;flex-direction:column;gap:6px;">
              <div class="ev-tabs" id="evTabs">
                <button type="button" class="ev-tab active" data-ev="0"></button>
                <button type="button" class="ev-tab" data-ev="1"></button>
                <button type="button" class="ev-tab" data-ev="2"></button>
                <button type="button" class="ev-tab" data-ev="3"></button>
              </div>
              <div class="ev-panel">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong id="evTitle" style="font-family:var(--font-head);font-size:0.94rem;color:var(--gold-light);"></strong>
                  <a id="evMap" class="act-btn primary" href="#" target="_blank" rel="noopener noreferrer" style="padding:4px 10px;font-size:0.68rem;">Map</a>
                </div>
                <div id="evTime" style="font-size:0.76rem;color:var(--gold);font-weight:600;margin-top:4px;"></div>
                <div id="evVenue" style="font-size:0.73rem;opacity:0.88;margin-top:2px;"></div>
              </div>
            </div>
            <div class="cd-row">
              <div class="cd-box"><div class="cd-val" id="cdD">--</div><div class="cd-lbl">Days</div></div>
              <div class="cd-box"><div class="cd-val" id="cdH">--</div><div class="cd-lbl">Hrs</div></div>
              <div class="cd-box"><div class="cd-val" id="cdM">--</div><div class="cd-lbl">Min</div></div>
              <div class="cd-box"><div class="cd-val" id="cdS">--</div><div class="cd-lbl">Sec</div></div>
            </div>
            <div class="s5-actions">
              <button id="btnIcs" class="act-btn" type="button">Calendar</button>
              <button id="btnRsvp" class="act-btn primary" type="button">WhatsApp RSVP</button>
              <a id="lnkCallGroom" class="act-btn" href="#">વરપક્ષ</a>
              <a id="lnkCallBride" class="act-btn" href="#">કન્યાપક્ષ</a>
            </div>
          </div>
        </section>
      </div>
      <nav class="stage-nav" id="stageNav" aria-label="Scene Controls">
        <button id="btnPrev" class="nav-circle-btn" type="button" aria-label="Previous Scene">‹</button>
        <div class="nav-center-pill">
          <div class="nav-dots">
            <button type="button" class="nav-dot active" data-dot="0" aria-label="Scene 1"></button>
            <button type="button" class="nav-dot" data-dot="1" aria-label="Scene 2"></button>
            <button type="button" class="nav-dot" data-dot="2" aria-label="Scene 3"></button>
            <button type="button" class="nav-dot" data-dot="3" aria-label="Scene 4"></button>
            <button type="button" class="nav-dot" data-dot="4" aria-label="Scene 5"></button>
          </div>
          <button id="btnAutoToggle" class="nav-play-btn" type="button" aria-label="Toggle Auto-Play">❚❚</button>
        </div>
        <button id="btnNext" class="nav-circle-btn" type="button" aria-label="Next Scene">›</button>
      </nav>
    </div>
  </main>
  <div class="modal" id="rsvpModal" role="dialog" aria-modal="true" aria-label="WhatsApp RSVP">
    <div class="modal-card">
      <h3 style="font-family:var(--font-head);color:var(--gold-light);font-size:1.12rem;">WhatsApp RSVP મોકલો</h3>
      <div class="f-group"><label for="rsvpName">આપનું શુભ નામ (Guest Name)</label><input type="text" id="rsvpName" placeholder="દા.ત. શ્રી અજયભાઈ પટેલ" /></div>
      <div class="f-group"><label for="rsvpAttend">હાજરી (Attending)</label><select id="rsvpAttend"><option value="સહર્ષ પધારીશું (Yes, Attending)">સહર્ષ પધારીશું</option><option value="હાર્દિક શુભેચ્છાઓ (Sending Blessings)">હાર્દિક શુભેચ્છાઓ</option></select></div>
      <div class="f-group"><label for="rsvpCount">મહેમાનોની સંખ્યા (Guests)</label><input type="text" id="rsvpCount" value="2" /></div>
      <div style="display:flex;gap:8px;margin-top:4px;">
        <a id="lnkSendRsvp" class="btn-gold" href="#" target="_blank" rel="noopener noreferrer">WhatsApp પર મોકલો</a>
        <button id="btnCloseRsvp" class="btn-outline" type="button">રદ</button>
      </div>
    </div>
  </div>
  <div class="toast" id="toast"></div>
  <audio id="bgAudio" loop preload="auto"></audio>
  <script>
    window.EMBEDDED_SMOOTH_STATE = ${safeJson};
    (function () {
      var STATE = window.EMBEDDED_SMOOTH_STATE;
      var SCENE_MS = [8000, 8500, 8000, 8000, 10500];
      var stage = document.getElementById("stage");
      var openingCover = document.getElementById("openingCover");
      var stageNav = document.getElementById("stageNav");
      var scenes = Array.from(document.querySelectorAll(".scene"));
      var navDots = Array.from(document.querySelectorAll(".nav-dot"));
      var btnAutoToggle = document.getElementById("btnAutoToggle");
      var btnAudio = document.getElementById("btnAudio");
      var bgAudio = document.getElementById("bgAudio");
      var toastEl = document.getElementById("toast");
      var isOpened = false, currentScene = 0, isAutoPlay = true, isAudioPlaying = false, autoTimer = null, activeEvTab = 0;

      function showToast(msg) {
        toastEl.textContent = msg; toastEl.classList.add("show");
        clearTimeout(showToast._t); showToast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2000);
      }
      function updateRsvpHref() {
        var name = document.getElementById("rsvpName").value.trim() || "મહેમાન";
        var attend = document.getElementById("rsvpAttend").value;
        var guests = document.getElementById("rsvpCount").value.trim() || "2";
        var msg = "નમસ્તે " + STATE.config.familyTitle + "\\n" + STATE.config.groomName + " & " + STATE.config.brideName + " ના શુભ લગ્ન માટે RSVP:\\nનામ: " + name + "\\nહાજરી: " + attend + "\\nસંખ્યા: " + guests;
        var phone = STATE.config.whatsapp.replace(/\\D/g, "");
        document.getElementById("lnkSendRsvp").href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(msg);
      }
      function renderEventTab(idx) {
        activeEvTab = idx;
        var ev = STATE.config.events[idx] || STATE.config.events[0];
        document.querySelectorAll(".ev-tab").forEach(function (b, i) { b.classList.toggle("active", i === idx); });
        document.getElementById("evTitle").textContent = ev.title;
        document.getElementById("evTime").textContent = ev.time;
        document.getElementById("evVenue").textContent = ev.venue;
        document.getElementById("evMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ev.venue);
      }
      function renderAll() {
        var c = STATE.config, a = STATE.assets;
        document.getElementById("txtShloka").textContent = c.shloka;
        document.getElementById("txtFamily").textContent = c.familyTitle;
        document.getElementById("txtWelcome").textContent = c.welcomeLine;
        document.getElementById("txtGroom").textContent = c.groomName;
        document.getElementById("txtBride").textContent = c.brideName;
        document.getElementById("txtWeddingDate").textContent = c.weddingDateText;
        document.getElementById("txtKuldevi").textContent = c.kuldeviLine;
        document.getElementById("txtGroomParents").textContent = c.groomParents;
        document.getElementById("txtBrideParents").textContent = c.brideParents;
        document.getElementById("txtVivahCouple").textContent = c.groomName + " સંગ " + c.brideName;
        document.getElementById("txtHaldiDateTime").textContent = c.haldiDateTime;
        document.getElementById("txtHaldiVenue").textContent = c.haldiVenue;
        document.getElementById("txtHaldiDress").textContent = c.haldiDress;
        document.getElementById("lnkHaldiMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.haldiVenue);
        document.getElementById("txtGarbaDateTime").textContent = c.garbaDateTime;
        document.getElementById("txtGarbaVenue").textContent = c.garbaVenue;
        document.getElementById("txtGarbaDress").textContent = c.garbaDress;
        document.getElementById("lnkGarbaMap").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.garbaVenue);
        document.getElementById("lnkCallGroom").href = "tel:" + c.callGroom;
        document.getElementById("lnkCallBride").href = "tel:" + c.callBride;
        document.querySelectorAll(".ev-tab").forEach(function (b, i) { b.textContent = (c.events[i] && c.events[i].title) || ""; });
        function applyImg(id, src, fbId) {
          var el = document.getElementById(id); el.src = src || ""; el.classList.toggle("loaded", !!src);
          if (fbId) document.getElementById(fbId).style.display = src ? "none" : "block";
        }
        applyImg("imgCover", a.cover); applyImg("imgVivah", a.vivah);
        applyImg("imgHaldi", a.haldi, "svgHaldiFb"); applyImg("imgGarba", a.garba, "svgGarbaFb"); applyImg("imgLagan", a.lagan, "svgLaganFb");
        document.getElementById("imgGarba").classList.toggle("blend-multiply", !!STATE.blendGarba);
        document.getElementById("imgLagan").classList.toggle("blend-multiply", !!STATE.blendLagan);
        document.getElementById("sampleWatermark").classList.toggle("visible", !!STATE.showWatermark);
        if (a.audio) { bgAudio.src = a.audio; btnAudio.classList.add("has-audio"); }
        renderEventTab(activeEvTab); updateRsvpHref();
      }
      function clearAuto() { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } }
      function scheduleAuto() {
        clearAuto(); if (!isOpened || !isAutoPlay) return;
        autoTimer = setTimeout(function () { goToScene((currentScene + 1) % scenes.length); }, SCENE_MS[currentScene]);
      }
      function goToScene(idx) {
        clearAuto(); currentScene = ((idx % scenes.length) + scenes.length) % scenes.length;
        scenes.forEach(function (sc, i) { sc.classList.toggle("active", i === currentScene); });
        navDots.forEach(function (d, i) { d.classList.toggle("active", i === currentScene); });
        if (isAutoPlay) scheduleAuto();
      }
      function fadeInAudio() {
        if (!STATE.assets.audio) return;
        bgAudio.volume = 0; var p = bgAudio.play(); if (p && p.catch) p.catch(function () {});
        isAudioPlaying = true; btnAudio.classList.add("playing");
        var v = 0, iv = setInterval(function () { v = Math.min(0.65, v + 0.05); bgAudio.volume = v; if (v >= 0.65) clearInterval(iv); }, 90);
      }
      document.getElementById("btnLightDiya").addEventListener("click", function () {
        if (isOpened) return; isOpened = true; openingCover.classList.add("opening");
        if (STATE.assets.audio && !isAudioPlaying) fadeInAudio();
        goToScene(0); stageNav.classList.add("visible");
        setTimeout(function () { openingCover.style.display = "none"; }, 700);
      });
      document.getElementById("btnPrev").addEventListener("click", function () { goToScene(currentScene - 1); });
      document.getElementById("btnNext").addEventListener("click", function () { goToScene(currentScene + 1); });
      navDots.forEach(function (d) { d.addEventListener("click", function () { goToScene(Number(d.dataset.dot)); }); });
      document.querySelectorAll(".ev-tab").forEach(function (b) { b.addEventListener("click", function () { renderEventTab(Number(b.dataset.ev)); }); });
      btnAutoToggle.addEventListener("click", function () {
        isAutoPlay = !isAutoPlay; btnAutoToggle.textContent = isAutoPlay ? "❚❚" : "▶";
        if (isAutoPlay) scheduleAuto(); else clearAuto();
      });
      btnAudio.addEventListener("click", function () {
        if (!STATE.assets.audio) return;
        if (isAudioPlaying) { bgAudio.pause(); isAudioPlaying = false; btnAudio.classList.remove("playing"); } else fadeInAudio();
      });
      var tsX = 0, tsY = 0, skipSwipe = false;
      stage.addEventListener("touchstart", function (e) {
        skipSwipe = !isOpened || !!e.target.closest("button, a, input, select, .modal");
        if (!skipSwipe) { tsX = e.changedTouches[0].clientX; tsY = e.changedTouches[0].clientY; }
      }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (skipSwipe) return;
        var dx = e.changedTouches[0].clientX - tsX, dy = e.changedTouches[0].clientY - tsY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) goToScene(dx < 0 ? currentScene + 1 : currentScene - 1);
      }, { passive: true });
      document.addEventListener("keydown", function (e) {
        if (!isOpened || e.target.closest("input, select")) return;
        if (e.key === "ArrowRight") goToScene(currentScene + 1);
        if (e.key === "ArrowLeft") goToScene(currentScene - 1);
      });
      function updateCountdown() {
        var diff = Math.max(0, new Date(STATE.config.weddingDateISO).getTime() - Date.now());
        document.getElementById("cdD").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
        document.getElementById("cdH").textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
        document.getElementById("cdM").textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
        document.getElementById("cdS").textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      }
      document.getElementById("btnIcs").addEventListener("click", function () {
        var c = STATE.config, st = new Date(c.weddingDateISO), en = new Date(st.getTime() + 3 * 3600000);
        function pad(n) { return String(n).padStart(2, "0"); }
        function fmt(dt) { return dt.getUTCFullYear() + pad(dt.getUTCMonth()+1) + pad(dt.getUTCDate()) + "T" + pad(dt.getUTCHours()) + pad(dt.getUTCMinutes()) + "00Z"; }
        var ics = ["BEGIN:VCALENDAR","VERSION:2.0","BEGIN:VEVENT","DTSTART:"+fmt(st),"DTEND:"+fmt(en),"SUMMARY:"+c.groomName+" & "+c.brideName+" — શુભ લગ્ન","LOCATION:"+(c.events[2]?c.events[2].venue:""),"END:VEVENT","END:VCALENDAR"].join("\\r\\n");
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "shubh-lagan.ics"; a.click();
        showToast("Calendar (.ics) downloaded");
      });
      var rsvpModal = document.getElementById("rsvpModal");
      document.getElementById("btnRsvp").addEventListener("click", function () { updateRsvpHref(); rsvpModal.classList.add("open"); });
      document.getElementById("btnCloseRsvp").addEventListener("click", function () { rsvpModal.classList.remove("open"); });
      ["rsvpName","rsvpAttend","rsvpCount"].forEach(function (id) { document.getElementById(id).addEventListener("input", updateRsvpHref); document.getElementById(id).addEventListener("change", updateRsvpHref); });
      document.getElementById("lnkSendRsvp").addEventListener("click", function () { rsvpModal.classList.remove("open"); });
      var canvas = document.getElementById("fxCanvas"), ctx = canvas.getContext("2d"), cw = 0, ch = 0, parts = [];
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      function resize() { var dpr = Math.min(window.devicePixelRatio || 1, 1.25); cw = stage.clientWidth; ch = stage.clientHeight; canvas.width = Math.floor(cw * dpr); canvas.height = Math.floor(ch * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      function mk(ry) { var cols = ["#F3DC9B","#D8B05A","#E89D1E","#FFFDF7"]; return { x: Math.random()*cw, y: ry?Math.random()*ch:-10, r: 2.2+Math.random()*2.6, vx: (Math.random()-0.5)*0.45, vy: 0.45+Math.random()*0.65, rot: Math.random()*Math.PI*2, vrot: (Math.random()-0.5)*0.03, c: cols[Math.floor(Math.random()*cols.length)], a: 0.32+Math.random()*0.42 }; }
      function tick() {
        if (!reduced && !document.hidden) {
          ctx.clearRect(0, 0, cw, ch);
          for (var i = 0; i < parts.length; i++) {
            var p = parts[i]; p.x += p.vx + Math.sin(p.y * 0.018) * 0.25; p.y += p.vy; p.rot += p.vrot;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.2, p.r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            if (p.y > ch + 12 || p.x < -12 || p.x > cw + 12) parts[i] = mk(false);
          }
        }
        requestAnimationFrame(tick);
      }
      window.addEventListener("resize", resize);
      renderAll(); updateCountdown(); setInterval(updateCountdown, 1000);
      resize(); parts = Array.from({ length: 20 }, function () { return mk(true); }); tick();
    })();
  </script>
</body>
</html>`;
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
