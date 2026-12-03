/**
 * 跨站作品配置 —— 左侧导航中的作品清单。
 * 与 yufeng 仓库的 PROJECTS、qr-art 仓库的 SITES 手动保持同步。
 *
 *   id:      唯一标识
 *   zh/en:   中英文名称
 *   url:     站点地址（yufeng 主页固定为 https://yufeng-8x3.pages.dev/）
 *   type:    'internal'（yufeng 仓库内的简单页面）| 'external'（独立部署站点）
 *   current: true 表示当前所在站点（高亮且不可点击）
 *   icon:    24×24 线性图标的内部路径
 */
import type { Lang } from '@/lib/i18n';

export const HOME_URL = 'https://yufeng-8x3.pages.dev/';

export interface SiteLink {
  id: string;
  zh: string;
  en: string;
  url: string;
  type: 'internal' | 'external';
  current?: boolean;
  icon: string;
}

export const SITES: SiteLink[] = [
  {
    id: 'yufeng',
    zh: '御风主页',
    en: 'Yufeng Home',
    url: HOME_URL,
    type: 'internal',
    icon: '<path d="M4 10.5 12 4l8 6.5"></path><path d="M6 9.5V20h12V9.5"></path>',
  },
  {
    id: 'img-cropper',
    zh: '多平台配图裁剪',
    en: 'Image Cropper',
    url: 'https://img-cropper-1bm.pages.dev/',
    type: 'external',
    icon: '<rect x="3.5" y="5" width="17" height="14" rx="2"></rect><path d="M8 9h8M8 13h5"></path>',
  },
  {
    id: 'qr-art',
    zh: '艺术二维码生成器',
    en: 'Art QR Generator',
    url: 'https://qr-art.pages.dev/',
    type: 'external',
    icon: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM20 14v2M14 20h2M19 19h2v2h-2z"></path>',
  },
  {
    id: 'raptorqr',
    zh: '二维码文件传输',
    en: 'QR File Transfer',
    url: 'https://raptorqr-9ve.pages.dev/',
    type: 'external',
    current: true,
    icon: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"></path><path d="M20 4v4h-4"></path><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"></path><path d="M4 20v-4h4"></path>',
  },
  {
    id: 'astro-blog',
    zh: '星野笔记',
    en: 'Starry Notes',
    url: 'https://astro-blog-eqt.pages.dev/',
    type: 'external',
    icon: '<circle cx="12" cy="12" r="7"></circle><path d="M12 2v4M12 18v4M4 12h4M16 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8"></path>',
  },
];

const THEME_KEY = 'yf-theme';

/** 读取跨站传递的主题（本应用为深色界面，仅原样传递给其他站点）。 */
function readRelayTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const urlTheme = new URLSearchParams(window.location.search).get('theme');
    if (urlTheme === 'light' || urlTheme === 'dark') {
      localStorage.setItem(THEME_KEY, urlTheme);
      return urlTheme;
    }
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // localStorage 不可用时退回默认深色
  }
  return 'dark';
}

export const relayTheme = readRelayTheme();

/** 给跳转链接追加 lang/theme 参数，让目标站继承当前语言与主题。 */
export function relayUrl(url: string, lang: Lang): string {
  const [base, ...hashParts] = url.split('#');
  const hash = hashParts.length ? '#' + hashParts.join('#') : '';
  const sep = base.indexOf('?') === -1 ? '?' : '&';
  return `${base}${sep}lang=${lang}&theme=${relayTheme}${hash}`;
}
