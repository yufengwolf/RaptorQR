/*
 * App shell — top-level layout with hash-based tab navigation.
 */
import { useState, useEffect } from 'preact/hooks';
import { t, setLang, useLang } from '@/lib/i18n';
import { SenderPage } from '@/app/routes/sender';
import { ReceiverPage } from '@/app/routes/receiver';
import { SiteRail } from '@/app/site_rail';
import { readTheme, applyTheme, type Theme } from '@/lib/theme';

type Tab = 'sender' | 'receiver';

function getTabFromHash(): Tab {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'receiver') return 'receiver';
  return 'sender';
}

/**
 * Global design system. Shared with the yufeng homepage and qr-art:
 * same color tokens, font stacks, radii and spacing scale.
 */
const GLOBAL_CSS = `
:root {
  --bg: #0a0b0f;
  --bg-2: #0e1016;
  --surface: rgba(255,255,255,.04);
  --surface-2: rgba(255,255,255,.06);
  --surface-hover: rgba(255,255,255,.09);
  --border: rgba(255,255,255,.09);
  --border-2: rgba(255,255,255,.16);
  --text: #ECECF1;
  --text-soft: #A8ADB8;
  --muted: #A8ADB8;
  --faint: #6E747F;
  --accent: #a78bfa;
  --accent-2: #67e8f9;
  --grad: linear-gradient(120deg, #a78bfa 0%, #67e8f9 100%);
  --grad-soft: linear-gradient(120deg, rgba(167,139,250,.16), rgba(103,232,249,.16));
  --success: #4ade80;
  --danger: #fb7185;
  --warn-bg: rgba(245,190,80,.08);
  --warn-bd: rgba(245,190,80,.3);
  --warn-tx: #f2c46b;
  --radius: 20px;
  --radius-sm: 12px;
  --shadow: 0 22px 54px rgba(0,0,0,.42);
  --shadow-sm: 0 10px 28px rgba(0,0,0,.3);
  --font-display: "Sora", "PingFang SC", "Microsoft YaHei UI", "Segoe UI", sans-serif;
  --font-body: "Inter", "PingFang SC", "Microsoft YaHei UI", "Segoe UI", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
[data-theme="light"] {
  --bg: #f6f7fb;
  --bg-2: #eef0f6;
  --surface: rgba(255,255,255,.78);
  --surface-2: rgba(255,255,255,.92);
  --surface-hover: #ffffff;
  --border: rgba(15,18,30,.08);
  --border-2: rgba(15,18,30,.15);
  --text: #14161d;
  --text-soft: #464b57;
  --muted: #464b57;
  --faint: #80868f;
  --accent: #7c5cff;
  --accent-2: #0ea5b7;
  --grad: linear-gradient(120deg, #7c5cff 0%, #0ea5b7 100%);
  --grad-soft: linear-gradient(120deg, rgba(124,92,255,.12), rgba(14,165,183,.12));
  --success: #16a34a;
  --danger: #e11d48;
  --warn-bg: rgba(217,119,6,.08);
  --warn-bd: rgba(217,119,6,.28);
  --warn-tx: #b45309;
  --shadow: 0 22px 54px rgba(20,25,50,.1);
  --shadow-sm: 0 10px 26px rgba(20,25,50,.07);
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
}
::-webkit-scrollbar { width: 12px; height: 12px; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,.14); border-radius: 8px; border: 3px solid transparent; background-clip: content-box; }
::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,.24); background-clip: content-box; }
[data-theme="light"] ::-webkit-scrollbar-thumb { background: rgba(15,18,30,.18); background-clip: content-box; }
[data-theme="light"] ::-webkit-scrollbar-thumb:hover { background: rgba(15,18,30,.28); background-clip: content-box; }

/* ── Layout ───────────────────────────────────────────────────────────── */
.rq-shell { min-height: 100vh; display: flex; flex-direction: column; position: relative; z-index: 0; }
.rq-shell::before, .rq-shell::after {
  content: ""; position: fixed; width: 55vw; height: 55vw; border-radius: 50%;
  filter: blur(90px); pointer-events: none; z-index: 0;
}
.rq-shell::before { top: -16vw; left: -8vw; background: radial-gradient(circle, rgba(167,139,250,.18), transparent 65%); }
.rq-shell::after { bottom: -20vw; right: -10vw; background: radial-gradient(circle, rgba(103,232,249,.12), transparent 65%); }
[data-theme="light"] .rq-shell::before { background: radial-gradient(circle, rgba(124,92,255,.14), transparent 65%); }
[data-theme="light"] .rq-shell::after { background: radial-gradient(circle, rgba(14,165,183,.12), transparent 65%); }

.rq-header {
  position: sticky; top: 0; z-index: 20;
  display: flex; align-items: center; gap: 20px;
  height: 70px; padding: 0 28px;
  background: color-mix(in srgb, var(--bg) 72%, transparent);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}
.rq-logo {
  font-family: var(--font-display);
  font-size: 15px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase;
  background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent;
  display: flex; align-items: center; gap: 9px; white-space: nowrap;
}
.rq-main { max-width: 1280px; width: 100%; margin: 0 auto; padding: 44px 32px 72px; box-sizing: border-box; position: relative; z-index: 1; }
@media (max-width: 960px) { .rq-main { padding: 26px 16px 52px; } }
.rq-grid { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.05fr); gap: 22px; align-items: start; }
@media (max-width: 980px) { .rq-grid { grid-template-columns: 1fr; gap: 18px; } }
.rq-col { display: flex; flex-direction: column; gap: 18px; min-width: 0; }

/* ── Card ────────────────────────────────────────────────────────────── */
.rq-card {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow-sm);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
}
.rq-card-title { font-family: var(--font-display); font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .14em; color: var(--faint); margin-bottom: 18px; }
.rq-summary { padding: 14px 22px; font-size: 13px; color: var(--muted); }

/* ── Labels & rows ───────────────────────────────────────────────────── */
.rq-label { display: block; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .12em; color: var(--faint); margin-bottom: 9px; }
.rq-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.rq-row-between { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.rq-hint { font-size: 13px; color: var(--muted); margin-top: 10px; line-height: 1.6; }

/* ── Buttons ─────────────────────────────────────────────────────────── */
.rq-btn, .rq-btn-secondary, .rq-btn-stop {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border-radius: var(--radius-sm); font-weight: 700; cursor: pointer; font-size: 14px;
  border: none; transition: transform .12s ease, box-shadow .12s ease, border-color .12s ease, background .12s ease;
}
.rq-btn { padding: 11px 24px; background: var(--grad); color: #0a0b0f; box-shadow: 0 10px 24px rgba(167,139,250,.22); }
.rq-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 14px 30px rgba(167,139,250,.32); }
.rq-btn:disabled { opacity: .55; cursor: not-allowed; }
.rq-btn-secondary { padding: 11px 22px; background: var(--surface-2); color: var(--text); border: 1px solid var(--border); }
.rq-btn-secondary:hover:not(:disabled) { border-color: var(--border-2); background: var(--surface-hover); }
.rq-btn-secondary:disabled { opacity: .5; cursor: not-allowed; }
.rq-btn-stop { padding: 11px 22px; background: var(--danger); color: #0a0b0f; }
.rq-btn-stop:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(251,113,133,.35); }

/* ── Toggle group ────────────────────────────────────────────────────── */
.rq-toggle { display: flex; gap: 4px; background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; padding: 4px; }
.rq-toggle-btn { padding: 8px 16px; border: none; border-radius: 10px; background: transparent; color: var(--text-soft); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .15s; }
.rq-toggle-btn:hover { color: var(--text); }
.rq-toggle-btn.active { background: var(--grad); color: #0a0b0f; box-shadow: 0 4px 12px rgba(167,139,250,.25); }

/* ── Select & textarea ───────────────────────────────────────────────── */
.rq-select {
  width: 100%; background: var(--surface-2); color: var(--text);
  border: 1px solid var(--border); border-radius: 14px;
  padding: 11px 38px 11px 13px; font-size: 14px; cursor: pointer;
  appearance: none; -webkit-appearance: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2380868f' stroke-width='2'><path d='M6 9l6 6 6-6'/></svg>");
  background-repeat: no-repeat; background-position: right 12px center;
  transition: border-color .12s, box-shadow .12s;
}
.rq-select:focus { outline: none; border-color: var(--border-2); box-shadow: 0 0 0 3px rgba(167,139,250,.18); }
.rq-select option { background: #16181f; color: var(--text); }
[data-theme="light"] .rq-select option { background: #fff; color: #14161d; }
.rq-textarea {
  width: 100%; box-sizing: border-box; background: var(--surface-2); color: var(--text);
  border: 1px solid var(--border); border-radius: 14px; padding: 14px;
  font-size: 14px; font-family: var(--font-mono);
  resize: vertical; min-height: 150px; line-height: 1.6;
  transition: border-color .12s, box-shadow .12s;
}
.rq-textarea:focus { outline: none; border-color: var(--border-2); box-shadow: 0 0 0 3px rgba(167,139,250,.18); }

/* ── Range slider ────────────────────────────────────────────────────── */
.rq-range { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 999px; background: var(--grad); outline: none; }
.rq-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 18px; height: 18px; border-radius: 50%; background: #fff; border: 4px solid var(--accent); cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.3); transition: transform .12s; }
.rq-range::-webkit-slider-thumb:hover { transform: scale(1.12); }
.rq-range::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: #fff; border: 4px solid var(--accent); cursor: pointer; }
.rq-slider-labels { display: flex; justify-content: space-between; color: var(--faint); font-size: 12px; margin-top: 6px; }

/* ── Warn / status banners ───────────────────────────────────────────── */
.rq-warn { background: var(--warn-bg); border: 1px solid var(--warn-bd); color: var(--warn-tx); border-radius: 14px; padding: 11px 14px; font-size: 13px; margin-top: 10px; line-height: 1.6; }
.rq-status { margin-top: 12px; padding: 10px 14px; border-radius: 14px; background: var(--grad-soft); border: 1px solid var(--border-2); color: var(--text); font-size: 14px; }

/* ── Info grid (stats) ───────────────────────────────────────────────── */
.rq-info { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; }
.rq-info-cell { display: flex; flex-direction: column; gap: 3px; padding-bottom: 10px; border-bottom: 1px solid var(--border); }
.rq-info-k { font-size: 11px; text-transform: uppercase; letter-spacing: .1em; color: var(--faint); }
.rq-info-v { font-size: 13.5px; color: var(--text); font-family: var(--font-mono); word-break: break-all; }

/* ── Stats bar (receiver inline) ─────────────────────────────────────── */
.rq-stats { display: flex; gap: 8px 18px; align-items: center; font-size: 12px; color: var(--muted); margin-top: 12px; flex-wrap: wrap; }
.rq-stat-v { color: var(--text); font-weight: 700; font-family: var(--font-mono); font-size: 13px; }

/* ── Misc ────────────────────────────────────────────────────────────── */
.rq-filename { color: var(--text); font-size: 14px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rq-check { display: inline-flex; align-items: center; gap: 7px; color: var(--text); font-size: 13px; cursor: pointer; }
.rq-check input { width: 16px; height: 16px; accent-color: var(--accent); }
.rq-hidden { display: none; }

/* ── Drop zone & file list (sender) ──────────────────────────────────── */
.rq-dropzone {
  border: 1.5px dashed var(--border-2);
  border-radius: 16px;
  padding: 26px 18px;
  text-align: center;
  cursor: pointer;
  background: rgba(255,255,255,.015);
  transition: border-color .15s ease, background .15s ease, transform .15s ease;
}
.rq-dropzone:hover { border-color: var(--accent); background: var(--grad-soft); }
.rq-dropzone-active { border-color: var(--accent); background: var(--grad-soft); transform: scale(1.005); }
.rq-dropzone-icon { font-size: 26px; line-height: 1; color: var(--accent); margin-bottom: 8px; }
.rq-dropzone-title { font-size: 14px; font-weight: 600; color: var(--text); }
.rq-dropzone-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }

.rq-filelist { margin-top: 12px; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
.rq-filelist-head {
  display: flex; justify-content: space-between; gap: 12px;
  padding: 9px 12px; font-size: 12px; color: var(--muted);
  background: var(--surface); border-bottom: 1px solid var(--border);
}
.rq-filelist-row {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px; border-bottom: 1px solid var(--border);
}
.rq-filelist-row:last-child { border-bottom: 0; }
.rq-filelist-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--text); }
.rq-filelist-size { font-size: 12px; color: var(--muted); font-family: var(--font-mono); }
.rq-filelist-x {
  border: 0; background: transparent; color: var(--muted); font-size: 16px; line-height: 1;
  cursor: pointer; padding: 2px 6px; border-radius: 8px;
}
.rq-filelist-x:hover { color: var(--danger); background: rgba(251,113,133,.12); }
.rq-filelist-x:disabled { opacity: .4; cursor: not-allowed; }

/* ── Bundle result list (receiver) ───────────────────────────────────── */
.rq-bundle-list { display: flex; flex-direction: column; gap: 6px; }
.rq-bundle-row { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }
.rq-bundle-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--text); }
.rq-bundle-size { font-size: 12px; color: var(--muted); font-family: var(--font-mono); }
.rq-video { width: 100%; max-width: 560px; border-radius: 14px; background: #000; display: block; margin-top: 4px; }

/* ── QR stage (sender live preview) ──────────────────────────────────── */
.rq-stage { background: #fff; border-radius: var(--radius); padding: 18px; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow); position: relative; overflow: hidden; }
.rq-stage-canvas { image-rendering: pixelated; -webkit-image-rendering: pixelated; max-width: 100%; display: block; border-radius: 10px; }
.rq-stage-fullscreen { width: 100vw; height: 100vh; border-radius: 0; padding: 0; box-shadow: none; position: fixed; top: 0; left: 0; z-index: 9999; }
.rq-stage-fullscreen .rq-stage-canvas { width: 100%; height: 100%; object-fit: contain; }
.rq-stage-empty { min-height: 340px; border: 2px dashed var(--border-2); background: repeating-linear-gradient(45deg, rgba(127,127,127,.05), rgba(127,127,127,.05) 12px, rgba(127,127,127,.09) 12px, rgba(127,127,127,.09) 24px); box-shadow: none; }
.rq-stage-hint { color: var(--faint); font-size: 14px; text-align: center; padding: 0 24px; }

/* ── Spinner ─────────────────────────────────────────────────────────── */
.rq-spinner { width: 18px; height: 18px; border: 2px solid currentColor; border-top-color: transparent; border-radius: 50%; animation: rq-spin .8s linear infinite; display: inline-block; vertical-align: middle; margin-right: 8px; opacity: .85; }
@keyframes rq-spin { to { transform: rotate(360deg); } }

/* ── Tabs & language ─────────────────────────────────────────────────── */
.rq-tabs { display: flex; gap: 4px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 4px; }
.rq-tab { padding: 8px 18px; border-radius: 10px; border: none; background: transparent; color: var(--text-soft); font-size: 14px; font-weight: 600; cursor: pointer; transition: all .15s; }
.rq-tab:hover { color: var(--text); }
.rq-tab.active { background: var(--grad); color: #0a0b0f; box-shadow: 0 4px 12px rgba(167,139,250,.25); }
.rq-header-right { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.rq-lang { display: flex; gap: 4px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 3px; }
.rq-lang-btn { padding: 5px 12px; border: none; border-radius: 9px; background: transparent; color: var(--text-soft); font-size: 12px; font-weight: 700; cursor: pointer; transition: all .15s; }
.rq-lang-btn:hover { color: var(--text); }
.rq-lang-btn.active { background: var(--grad); color: #0a0b0f; }
.rq-theme { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); color: var(--text-soft); cursor: pointer; transition: color .15s, border-color .15s, background .15s; }
.rq-theme:hover { color: var(--text); border-color: var(--border-2); background: var(--surface-hover); }
.rq-theme svg { width: 17px; height: 17px; }
[data-theme="dark"] .rq-theme .moon { display: none; }
[data-theme="light"] .rq-theme .sun { display: none; }

/* ── 左侧作品导航 ────────────────────────────────────────────────────── */
:root { --rail-w: 236px; }
body { padding-left: var(--rail-w); transition: padding-left .28s ease; }
body.rq-rail-collapsed { --rail-w: 74px; }

.rq-rail {
  position: fixed; top: 0; bottom: 0; left: 0; z-index: 40;
  width: var(--rail-w);
  display: flex; flex-direction: column; gap: 18px;
  padding: 20px 14px 18px;
  background: color-mix(in srgb, var(--bg) 84%, transparent);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border-right: 1px solid var(--border);
  transition: width .28s ease, transform .28s ease;
  overflow: hidden;
}
.rq-rail-brand {
  display: flex; align-items: center; gap: 11px; padding: 2px 4px 0;
  color: var(--text); text-decoration: none;
  font-family: var(--font-display); font-weight: 800;
  font-size: 12px; letter-spacing: .12em; text-transform: uppercase; white-space: nowrap;
}
.rq-rail-mark {
  width: 32px; height: 32px; flex: 0 0 32px; border-radius: 10px 10px 10px 3px;
  background: var(--grad); color: #0a0b0f; display: grid; place-items: center;
  font-size: 15px; font-weight: 900;
}
.rq-rail-nav { display: flex; flex-direction: column; gap: 4px; overflow-y: auto; overflow-x: hidden; }
.rq-rail-item {
  display: flex; align-items: center; gap: 11px; padding: 10px;
  border-radius: 12px; border: 1px solid transparent;
  color: var(--text-soft); font-size: 13.5px; text-decoration: none; white-space: nowrap;
  transition: background .15s, color .15s, border-color .15s;
}
.rq-rail-item:hover { color: var(--text); background: var(--surface-hover); }
.rq-rail-item.current { color: var(--text); background: var(--grad-soft); border-color: var(--border-2); }
.rq-rail-icon { flex: 0 0 18px; width: 18px; height: 18px; display: grid; place-items: center; }
.rq-rail-icon svg { width: 18px; height: 18px; }
.rq-rail-label { overflow: hidden; text-overflow: ellipsis; }
.rq-rail-ext { margin-left: auto; display: inline-flex; color: var(--faint); }
.rq-rail-ext svg { width: 13px; height: 13px; }
.rq-rail-dot { margin-left: auto; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px rgba(167,139,250,.22); }
.rq-rail-collapse {
  margin-top: auto; display: flex; align-items: center; gap: 9px;
  padding: 9px 10px; border-radius: 12px; border: 1px solid var(--border);
  background: var(--surface); color: var(--text-soft);
  font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
}
.rq-rail-collapse:hover { color: var(--text); border-color: var(--border-2); background: var(--surface-hover); }
.rq-rail-collapse svg { flex: 0 0 15px; width: 15px; height: 15px; transition: transform .28s; }

body.rq-rail-collapsed .rq-rail-item { justify-content: center; padding-left: 0; padding-right: 0; }
body.rq-rail-collapsed .rq-rail-brand { justify-content: center; }
body.rq-rail-collapsed .rq-rail-label,
body.rq-rail-collapsed .rq-rail-ext { opacity: 0; width: 0; margin-left: 0; pointer-events: none; }
body.rq-rail-collapsed .rq-rail-collapse { justify-content: center; }
body.rq-rail-collapsed .rq-rail-collapse svg { transform: rotate(180deg); }

.rq-menu {
  display: none; width: 36px; height: 36px; flex: 0 0 auto;
  place-items: center; border-radius: 10px; border: 1px solid var(--border);
  background: var(--surface); color: var(--text-soft); cursor: pointer;
}
.rq-menu:hover { color: var(--text); border-color: var(--border-2); }
.rq-menu svg { width: 18px; height: 18px; }
.rq-rail-scrim { position: fixed; inset: 0; z-index: 35; background: rgba(4, 6, 12, .55); }

@media (max-width: 860px) {
  body, body.rq-rail-collapsed { padding-left: 0; }
  .rq-rail { width: 260px; transform: translateX(-100%); box-shadow: var(--shadow); }
  body.rq-rail-open .rq-rail { transform: translateX(0); }
  body.rq-rail-open { overflow: hidden; }
  body.rq-rail-collapsed .rq-rail-item { justify-content: flex-start; padding: 10px; }
  body.rq-rail-collapsed .rq-rail-brand { justify-content: flex-start; }
  body.rq-rail-collapsed .rq-rail-label,
  body.rq-rail-collapsed .rq-rail-ext { opacity: 1; width: auto; pointer-events: auto; }
  .rq-rail-collapse { display: none; }
  .rq-menu { display: grid; }
}
@media (max-width: 640px) {
  .rq-header { flex-wrap: wrap; gap: 10px; padding: 12px 16px; height: auto; }
  .rq-tabs { order: 3; width: 100%; }
}
`;

export function App() {
  const [tab, setTab] = useState<Tab>(getTabFromHash);
  const [railOpen, setRailOpen] = useState(false);
  const [theme, setThemeState] = useState<Theme>(() => readTheme());
  const lang = useLang();

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => setTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (t: Tab) => {
    window.location.hash = t;
    setTab(t);
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div className="rq-shell">
        <SiteRail open={railOpen} onClose={() => setRailOpen(false)} />
        <header className="rq-header">
          <button
            className="rq-menu"
            type="button"
            aria-label={t('rail.open')}
            onClick={() => setRailOpen(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span className="rq-logo">◈ RaptorQR</span>
          <nav className="rq-tabs">
            <button
              className={tab === 'sender' ? 'rq-tab active' : 'rq-tab'}
              onClick={() => navigate('sender')}
            >
              📤 {t('app.nav.sender')}
            </button>
            <button
              className={tab === 'receiver' ? 'rq-tab active' : 'rq-tab'}
              onClick={() => navigate('receiver')}
            >
              📥 {t('app.nav.receiver')}
            </button>
          </nav>
          <div className="rq-header-right">
            <button
              className="rq-theme"
              type="button"
              aria-label={t('theme.aria')}
              onClick={() => setThemeState(theme === 'dark' ? 'light' : 'dark')}
            >
              <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8l1.8-1.8M18 6l1.8-1.8" />
              </svg>
              <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
                <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
              </svg>
            </button>
            <span className="rq-lang">
              <button
                className={lang === 'zh' ? 'rq-lang-btn active' : 'rq-lang-btn'}
                onClick={() => setLang('zh')}
              >
                中
              </button>
              <button
                className={lang === 'en' ? 'rq-lang-btn active' : 'rq-lang-btn'}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </span>
          </div>
        </header>
        <main className="rq-main">
          {tab === 'sender' ? <SenderPage /> : <ReceiverPage />}
        </main>
      </div>
    </>
  );
}
