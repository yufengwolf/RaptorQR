import type { PreloadProgress } from './preload';
import { t } from '@/lib/i18n';

interface BootScreenProps {
  error: string;
  progress: PreloadProgress;
  onRetry: () => void;
}

/** 启动页样式定义在 index.html 中，与应用共享御风主题变量。 */
export function BootScreen({ error, progress, onRetry }: BootScreenProps) {
  const percent = progress.total > 0
    ? Math.round((progress.completed / progress.total) * 100)
    : 0;

  return (
    <main className="boot-shell">
      <section className="boot-panel" aria-label="RaptorQR startup">
        <h1 className="boot-title">RaptorQR</h1>
        <p className="boot-body">
          {t('boot.preparing')}
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="boot-progress"
        >
          <div className="boot-progress-fill" style={{ width: `${percent}%`, transition: 'width 160ms ease' }} />
        </div>
        <div className="boot-meta">
          <span>{t('boot.runtime')}</span>
          <span>{percent}%</span>
        </div>
        {error && (
          <>
            <div className="boot-error">{error}</div>
            <button type="button" className="boot-retry" onClick={onRetry}>
              {t('common.retry')}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
