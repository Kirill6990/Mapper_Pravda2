import React from 'react';
import { Newspaper, PlusCircle, Globe2, Download, RefreshCw, Radio, CheckCircle2, ShieldAlert } from 'lucide-react';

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
  lastSyncText = 'Только что',
  isOnline = true,
}) => {
  const currentDate = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  return (
    <header className="border-b border-slate-800 bg-[#12161f]/95 backdrop-blur sticky top-0 z-30">
      {/* Top Meta Bar */}
      <div className="bg-[#0b0e14] border-b border-slate-800/80 px-4 py-1.5 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              ПРЯМОЙ ЭФИР РП
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <span className="capitalize">{currentDate}</span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline text-slate-300">
              Статей в выпуске: <strong className="text-white">{totalNewsCount}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-300">
              Группа: <strong className="text-sky-400">«Новый маппер ворлд, кто не верит? Я не верю!»</strong>
            </span>
            <span className="hidden lg:inline text-slate-500">|</span>
            <span className="hidden lg:inline text-amber-400/90 font-mono text-[11px]">
              Кризисы: {crisisCount}
            </span>
            <span className="text-slate-600">|</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {isOnline ? 'Cloud Firestore: Live' : 'Оффлайн-кэш'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Masthead Banner */}
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-red-950/80 border border-red-800/60 rounded-xl text-red-400 shadow-inner">
                <Newspaper className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-serif text-white uppercase drop-shadow-sm flex items-center gap-3">
                  Мапперская Правда
                </h1>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mt-0.5">
              Официальный и независимый вестник мира РП по странам в телеграмм-группе <span className="text-slate-200 font-medium">«Новый маппер ворлд, кто не верит? Я не верю!»</span>
            </p>
          </div>

          {/* Quick Action Buttons & Live Sync Control */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Live Refresh & Status Badge */}
            <div className="flex items-center gap-1.5 p-1 px-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs shadow-inner">
              <button
                id="manual-refresh-btn"
                onClick={onManualRefresh}
                disabled={isSyncing}
                title="Принудительно обновить новости с сервера"
                className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer py-1 px-1.5 rounded-lg hover:bg-slate-800"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-sky-400' : 'text-slate-400'}`} />
                <span className="font-medium hidden sm:inline">
                  {isSyncing ? 'Загрузка...' : 'Обновить'}
                </span>
              </button>
              
              <span className="text-slate-700">|</span>

              <button
                onClick={onToggleAutoRefresh}
                title={autoRefresh ? 'Автообновление включено (каждые 10 сек). Нажмите для отключения.' : 'Автообновление выключено. Нажмите для включения.'}
                className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                  autoRefresh ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60' : 'bg-slate-800 text-slate-400'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                <span>{autoRefresh ? 'Авто (10с)' : 'Авто: выкл'}</span>
              </button>
            </div>

            <button
              id="add-news-btn"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-red-950/50 transition-all active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Добавить новость</span>
            </button>

            <button
              id="countries-registry-btn"
              onClick={onOpenCountriesModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white text-xs sm:text-sm font-medium border border-slate-700/80 transition-all cursor-pointer"
            >
              <Globe2 className="w-4 h-4 text-sky-400" />
              <span>Страны РП</span>
            </button>

            <button
              id="backup-btn"
              onClick={onOpenExportModal}
              title="Экспорт / Импорт новостей"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white text-xs sm:text-sm border border-slate-700/60 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden xl:inline">База</span>
            </button>

            <button
              id="reset-btn"
              onClick={onResetToDefaults}
              title="Сбросить к первоначальным новостям"
              className="p-2 rounded-xl bg-slate-800/40 hover:bg-slate-800 text-slate-400 hover:text-amber-400 border border-slate-800 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
