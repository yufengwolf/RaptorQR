/**
 * 明暗主题：与 yufeng / qr-art 共用 localStorage 键 `yf-theme`，
 * 并支持通过 URL `?theme=dark|light` 从其他站点接力。
 */
export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'yf-theme';

export function readTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const urlTheme = new URLSearchParams(window.location.search).get('theme');
    if (urlTheme === 'light' || urlTheme === 'dark') {
      try { localStorage.setItem(STORAGE_KEY, urlTheme); } catch { /* 忽略 */ }
      return urlTheme;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // localStorage 不可用时退回默认深色
  }
  return 'dark';
}

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f7fb' : '#0a0b0f');
  try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* 忽略 */ }
}

/** 当前实际生效的主题（供跨站跳转拼接参数）。 */
export function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}
