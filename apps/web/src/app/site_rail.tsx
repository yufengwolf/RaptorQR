/**
 * 左侧作品导航栏：返回御风主页 + 其他作品站入口。
 * 桌面端可收起为纯图标，移动端变为抽屉；链接自动携带 lang/theme 参数。
 */
import { useEffect, useState } from 'preact/hooks';
import { t, useLang } from '@/lib/i18n';
import { HOME_URL, SITES, relayUrl } from '@/lib/sites';

const COLLAPSE_KEY = 'yf-rail-collapsed';

const EXTERNAL_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg>';

interface SiteRailProps {
  open: boolean;
  onClose: () => void;
}

export function SiteRail({ open, onClose }: SiteRailProps) {
  const lang = useLang();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.body.classList.toggle('rq-rail-collapsed', collapsed);
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {
      // 隐私模式下忽略
    }
  }, [collapsed]);

  useEffect(() => {
    document.body.classList.toggle('rq-rail-open', open);
    return () => document.body.classList.remove('rq-rail-open');
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const icon = (paths: string) => (
    <span
      className="rq-rail-icon"
      dangerouslySetInnerHTML={{
        __html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`,
      }}
    />
  );

  return (
    <>
      <aside className="rq-rail" aria-label={t('rail.aria')}>
        <a className="rq-rail-brand" href={relayUrl(HOME_URL, lang)} aria-label="御风 YUFENG">
          <span className="rq-rail-mark">Y</span>
          <span className="rq-rail-label">御风 YUFENG</span>
        </a>
        <nav className="rq-rail-nav">
          {SITES.map((site) => {
            const label = lang === 'zh' ? site.zh : site.en;
            if (site.current) {
              return (
                <span key={site.id} className="rq-rail-item current" aria-current="page" title={label}>
                  {icon(site.icon)}
                  <span className="rq-rail-label">{label}</span>
                  <span className="rq-rail-dot" aria-hidden="true" />
                </span>
              );
            }
            return (
              <a
                key={site.id}
                className="rq-rail-item"
                href={relayUrl(site.url, lang)}
                title={label}
                onClick={onClose}
              >
                {icon(site.icon)}
                <span className="rq-rail-label">{label}</span>
                {site.type === 'external' && (
                  <span className="rq-rail-ext" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EXTERNAL_ICON }} />
                )}
              </a>
            );
          })}
        </nav>
        <button
          className="rq-rail-collapse"
          type="button"
          aria-label={t(collapsed ? 'rail.expand' : 'rail.collapse')}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((v) => !v)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 6l-6 6 6 6" />
            <path d="M19 6l-6 6 6 6" />
          </svg>
          <span className="rq-rail-label">{t(collapsed ? 'rail.expand' : 'rail.collapse')}</span>
        </button>
      </aside>
      {open && <div className="rq-rail-scrim" onClick={onClose} />}
    </>
  );
}
