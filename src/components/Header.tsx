import React from 'react';
import { Newspaper, PlusCircle, Globe2, Download, Radio } from 'lucide-react';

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
      <div className="masthead-inner masthead-main">
        <a className="brand-block" href="#top" aria-label="Мапперская Правда — на главную">
          <span className="brand-mark"><Newspaper aria-hidden="true" /></span>
          <span className="brand-copy"><span className="brand-overline">INDEPENDENT WORLD DESK</span><strong>Мапперская<br className="brand-break" /> Правда</strong></span>
        </a>
        <div className="header-edition"><span>РП • ГЕОПОЛИТИЧЕСКАЯ ЛЕНТА</span><time>{currentDate}</time></div>
        <nav className="masthead-actions" aria-label="Действия редакции">
          <button id="add-news-btn" className="action-primary" onClick={onOpenAddModal}><PlusCircle /> <span>Опубликовать</span></button>
          <button id="countries-registry-btn" className="action-secondary" onClick={onOpenCountriesModal}><Globe2 /> <span>Государства <b>{crisisCount}</b></span></button>
          <button id="backup-btn" className="action-icon" onClick={onOpenExportModal} title="Импорт и экспорт данных" aria-label="Импорт и экспорт данных"><Download /></button>
        </nav>
      </div>
      <div className="statusbar">
        <div className="statusbar-inner"><span className="live-indicator"><span className="live-dot" /> LIVE DESK</span><span><Radio /> {isOnline ? 'СИНХРОНИЗАЦИЯ АКТИВНА' : 'ЛОКАЛЬНЫЙ РЕЖИМ'}</span><span>{totalNewsCount} МАТЕРИАЛОВ В АРХИВЕ</span><span className="status-date">{currentDate}</span></div>
      </div>
    </header>
  );
};
