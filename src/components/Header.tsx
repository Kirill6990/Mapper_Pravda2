import React from 'react';
import { Newspaper, PlusCircle, Globe2, Download, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  onOpenAddModal: () => void;
  onOpenCountriesModal: () => void;
  onOpenExportModal: () => void;
  totalNewsCount: number;
  crisisCount: number;
  isOnline?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAddModal,
  onOpenCountriesModal,
  onOpenExportModal,
  totalNewsCount,
  crisisCount,
  isOnline = true,
}) => {
  const currentDate = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());

  return (
    <header id="top" className="masthead">
      <div className="masthead-meta">
        <div className="masthead-inner">
          <div className="meta-left">
            <span className="live-indicator"><span className="live-dot" /> Независимая газета</span>
            <span className="meta-divider">/</span>
            <span className="capitalize">{currentDate}</span>
          </div>
          <div className="meta-right">
            <span>{totalNewsCount} публикаций</span>
            <span className="meta-divider">/</span>
            <span>{crisisCount} событий в фокусе</span>
            <span className="meta-divider">/</span>
            <span className="sync-status"><CheckCircle2 /> {isOnline ? 'Эфир активен' : 'Локальный режим'}</span>
          </div>
        </div>
      </div>
      <div className="masthead-body">
        <div className="masthead-inner masthead-main">
          <a className="brand-block" href="#top" aria-label="Мапперская Правда — на главную">
            <div className="brand-title-row">
              <span className="brand-mark"><Newspaper aria-hidden="true" /></span>
              <div>
                <span className="brand-overline">ХРОНИКА МИРА • ВЫПУСК ЕЖЕДНЕВНО</span>
                <h1>Мапперская Правда</h1>
              </div>
            </div>
            <p>История создаётся сейчас — мы фиксируем каждый поворот.</p>
          </a>
          <nav className="masthead-actions" aria-label="Действия редакции">
            <button id="add-news-btn" className="action-primary" onClick={onOpenAddModal}><PlusCircle /> <span>Новая публикация</span></button>
            <button id="countries-registry-btn" className="action-secondary" onClick={onOpenCountriesModal}><Globe2 /> <span>Государства</span></button>
            <button id="backup-btn" className="action-icon" onClick={onOpenExportModal} title="Импорт и экспорт данных" aria-label="Импорт и экспорт данных"><Download /></button>
          </nav>
        </div>
      </div>
      <div className="masthead-bottomline" />
    </header>
  );
};
