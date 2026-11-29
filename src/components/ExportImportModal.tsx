import React, { useState } from 'react';
import { NewsArticle, RPCountry } from '../types';
import { X, Download, Upload, Copy, Check, FileJson, AlertCircle } from 'lucide-react';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  news: NewsArticle[];
  countries: RPCountry[];
  onImportData: (data: { news: NewsArticle[]; countries: RPCountry[] }) => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  news,
  countries,
  onImportData,
}) => {
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  if (!isOpen) return null;

  const fullData = {
    appName: 'Мапперская Правда',
    rpWorld: 'Новый маппер ворлд, кто не верит? Я не верю!',
    exportedAt: new Date().toISOString(),
    news,
    countries,
  };

  const jsonString = JSON.stringify(fullData, null, 2);

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mapperskaya-pravda-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          processImport(parsed);
        } catch (err: any) {
          setImportError('Ошибка чтения JSON-файла: ' + err.message);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleTextImport = () => {
    try {
      setImportError('');
      const parsed = JSON.parse(importText);
      processImport(parsed);
    } catch (err: any) {
      setImportError('Некорректный формат JSON: ' + err.message);
    }
  };

  const processImport = (data: any) => {
    if (!data || (!Array.isArray(data.news) && !Array.isArray(data))) {
      setImportError('JSON должен содержать массив новостей (news) или быть массивом');
      return;
    }

    const importedNews: NewsArticle[] = Array.isArray(data.news) ? data.news : Array.isArray(data) ? data : [];
    const importedCountries: RPCountry[] = Array.isArray(data.countries) ? data.countries : countries;

    onImportData({ news: importedNews, countries: importedCountries });
    alert(`Успешно загружено новостей: ${importedNews.length}, стран: ${importedCountries.length}!`);
    onClose();
  };

  return (
    <div className="newspaper-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="newspaper-modal-panel bg-[#131720] border border-slate-700/80 rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="newspaper-modal-header px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-800 text-sky-400">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-white">
                Экспорт & Импорт базы новостей
              </h2>
              <p className="text-xs text-slate-400">
                Сохранение всех выпусков и стран на устройство
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="newspaper-modal-body p-6 overflow-y-auto space-y-6">
          {/* Export section */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-400" />
              1. Сохранить / Экспортировать данные
            </h3>
            <p className="text-xs text-slate-400">
              Скачайте файл со всеми статьями, опросами и странами, чтобы не потерять историю вашего РП-проекта.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleDownload}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Скачать backup.json
              </button>
              <button
                onClick={handleCopy}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 border border-slate-700 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Скопировано!' : 'Скопировать JSON'}
              </button>
            </div>
          </div>

          {/* Import section */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-sky-400" />
              2. Загрузить / Импортировать данные
            </h3>
            <p className="text-xs text-slate-400">
              Загрузите ранее сохраненный JSON файл или вставьте код:
            </p>

            <div>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-900/80 file:text-sky-200 hover:file:bg-sky-800 cursor-pointer"
              />
            </div>

            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Или вставьте текст JSON напрямую:
              </label>
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='{"news": [...], "countries": [...]}'
                className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500"
              />
              {importError && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {importError}
                </p>
              )}
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleTextImport}
                  disabled={!importText.trim()}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  Применить импорт
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#0e121a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
