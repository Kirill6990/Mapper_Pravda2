import React from 'react';
import { Newspaper, PlusCircle, Globe2, Download, RefreshCw, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  onOpenAddModal: () => void;
  onOpenCountriesModal: () => void;
  onOpenExportModal: () => void;
  onResetToDefaults: () => void;
  totalNewsCount: number;
  crisisCount: number;
  isSyncing?: boolean;
  onManualRefresh?: () => void;
  autoRefresh?: boolean;
  onToggleAutoRefresh?: () => void;
  lastSyncText?: string;
  isOnline?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAddModal,
  onOpenCountriesModal,
  onOpenExportModal,
  onResetToDefaults,
  totalNewsCount,
  crisisCount,
  isSyncing = false,
  onManualRefresh,
  autoRefresh = true,
  onToggleAutoRefresh,
  isOnline = true,
}) => {
  const currentDate = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());

  return (
    <header className="masthead sticky top-0 z-30">
      <div className="masthead-meta">
        <div className="masthead-inner">
          <div className="meta-left">
            <span className="live-indicator"><span className="live-dot" /> Редакция • прямой эфир</span>
            <span className="meta-divider">/</span>
            <span className="capitalize">{currentDate}</span>
          </div>
          <div className="meta-right">
            <span>{totalNewsCount} публикаций</span>
            <span className="meta-divider">/</span>
            <span>{crisisCount} кризисных событий</span>
            <span className="meta-divider">/</span>
            <span className="sync-status"><CheckCircle2 /> {isOnline ? 'Синхронизация активна' : 'Локальный режим'}</span>
          </div>
        </div>
      </div>
      <div className="masthead-body">
        <div className="masthead-inner masthead-main">
          <div className="brand-block">
            <div className="brand-rule"><span>НЕЗАВИСИМАЯ ГАЗЕТА</span><span>МИР РП • ЕЖЕДНЕВНО</span></div>
            <div className="brand-title-row">
              <Newspaper className="brand-icon" aria-hidden="true" />
              <h1>Мапперская Правда</h1>
            </div>
            <p>Хроника событий и решений мира «Новый маппер ворлд»</p>
          </div>
          <div className="masthead-actions">
            <div className="sync-controls">
              <button id="manual-refresh-btn" onClick={onManualRefresh} disabled={isSyncing} title="Обновить новости">
                <RefreshCw className={isSyncing ? 'animate-spin' : ''} /> <span>{isSyncing ? 'Обновление' : 'Обновить'}</span>
              </button>
              <button onClick={onToggleAutoRefresh} className={`auto-refresh ${autoRefresh ? 'is-on' : ''}`} title={autoRefresh ? 'Отключить автообновление' : 'Включить автообновление'}>
                <span className="live-dot" /> {autoRefresh ? 'Авто · 10 сек' : 'Авто выкл.'}
              </button>
            </div>
            <button id="add-news-btn" className="action-primary" onClick={onOpenAddModal}><PlusCircle /> <span>Опубликовать</span></button>
            <button id="countries-registry-btn" className="action-secondary" onClick={onOpenCountriesModal}><Globe2 /> <span>Страны</span></button>
            <button id="backup-btn" className="action-icon" onClick={onOpenExportModal} title="Экспорт / импорт"><Download /></button>
            <button id="reset-btn" className="action-icon" onClick={onResetToDefaults} title="Сбросить данные"><RefreshCw /></button>
          </div>
        </div>
      </div>
      <div className="masthead-bottomline" />
    </header>
  );
};
