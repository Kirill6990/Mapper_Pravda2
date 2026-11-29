import React, { useState } from 'react';
import { RPCountry } from '../types';
import { X, Globe, Plus, Trash2, Edit3, ShieldAlert, CheckCircle2, AlertTriangle, XCircle, MapPin } from 'lucide-react';

interface CountriesRegistryModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: RPCountry[];
  onSaveCountry: (country: RPCountry) => void;
  onDeleteCountry: (id: string) => void;
  onFilterByCountry: (countryName: string) => void;
}

export const CountriesRegistryModal: React.FC<CountriesRegistryModalProps> = ({
  isOpen,
  onClose,
  countries,
  onSaveCountry,
  onDeleteCountry,
  onFilterByCountry,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentCountry, setCurrentCountry] = useState<Partial<RPCountry>>({
    name: '',
    shortName: '',
    playerNick: '',
    status: 'active',
    statusLabel: 'Активное государство',
    description: '',
    territoryNotes: '',
    flagEmoji: '🚩'
  });

  if (!isOpen) return null;

  const handleEdit = (c: RPCountry) => {
    setCurrentCountry(c);
    setIsEditing(true);
  };

  const handleAddNew = () => {
    setCurrentCountry({
      id: `country-${Date.now()}`,
      name: '',
      shortName: '',
      playerNick: '',
      status: 'active',
      statusLabel: 'Активное государство',
      description: '',
      territoryNotes: '',
      flagEmoji: '🚩'
    });
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCountry.name?.trim()) {
      alert('Укажите название страны');
      return;
    }

    const countryToSave: RPCountry = {
      id: currentCountry.id || `country-${Date.now()}`,
      name: currentCountry.name.trim(),
      shortName: currentCountry.shortName?.trim() || currentCountry.name.trim(),
      playerNick: currentCountry.playerNick?.trim() || 'Не указан',
      status: currentCountry.status || 'active',
      statusLabel: currentCountry.statusLabel?.trim() || (currentCountry.status === 'dissolved' ? 'Ликвидирована' : 'Активна'),
      description: currentCountry.description?.trim() || '',
      territoryNotes: currentCountry.territoryNotes?.trim() || '',
      flagEmoji: currentCountry.flagEmoji || '🚩'
    };

    onSaveCountry(countryToSave);
    setIsEditing(false);
  };

  const getStatusBadge = (status: RPCountry['status'], label: string) => {
    switch (status) {
      case 'dissolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950/80 text-rose-400 border border-rose-800/60">
            <XCircle className="w-3.5 h-3.5" />
            {label || 'Ликвидирована'}
          </span>
        );
      case 'in_crisis':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950/80 text-amber-400 border border-amber-800/60">
            <AlertTriangle className="w-3.5 h-3.5" />
            {label || 'В кризисе'}
          </span>
        );
      case 'disputed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-950/80 text-purple-400 border border-purple-800/60">
            <ShieldAlert className="w-3.5 h-3.5" />
            {label || 'Спорная территория'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {label || 'Активна'}
          </span>
        );
    }
  };

  return (
    <div className="newspaper-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="newspaper-modal-panel bg-[#131720] border border-slate-700/80 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="newspaper-modal-header px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-950 text-sky-400 border border-sky-800/50">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-white">
                Реестр Государств и Игроков РП
              </h2>
              <p className="text-xs text-slate-400">
                «Новый маппер ворлд, кто не верит? Я не верю!»
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                onClick={handleAddNew}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Добавить страну
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="newspaper-modal-body p-6 overflow-y-auto space-y-6">
          {isEditing ? (
            /* Editing / Creating Form */
            <form onSubmit={handleSave} className="space-y-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
              <h3 className="text-base font-bold text-white mb-3">
                {currentCountry.id ? 'Редактировать государство' : 'Новое государство РП'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Название страны *
                  </label>
                  <input
                    type="text"
                    value={currentCountry.name || ''}
                    onChange={(e) => setCurrentCountry({ ...currentCountry, name: e.target.value })}
                    placeholder="Например: ФОР или ГПА"
                    required
                    className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Иконка / Флаг (эмодзи)
                  </label>
                  <input
                    type="text"
                    value={currentCountry.flagEmoji || '🚩'}
                    onChange={(e) => setCurrentCountry({ ...currentCountry, flagEmoji: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Игрок / Никнейм
                  </label>
                  <input
                    type="text"
                    value={currentCountry.playerNick || ''}
                    onChange={(e) => setCurrentCountry({ ...currentCountry, playerNick: e.target.value })}
                    placeholder="...?, ^_^dev^_^\, и др."
                    className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Статус фракции
                  </label>
                  <select
                    value={currentCountry.status || 'active'}
                    onChange={(e) => setCurrentCountry({ ...currentCountry, status: e.target.value as RPCountry['status'] })}
                    className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                  >
                    <option value="active">Активна</option>
                    <option value="in_crisis">Внутренний кризис / Протесты</option>
                    <option value="dissolved">Ликвидирована / Бан</option>
                    <option value="disputed">Спорный статус</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Текст статуса (бейдж)
                  </label>
                  <input
                    type="text"
                    value={currentCountry.statusLabel || ''}
                    onChange={(e) => setCurrentCountry({ ...currentCountry, statusLabel: e.target.value })}
                    placeholder="Ликвидирована / Протесты"
                    className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Краткая характеристика и события
                </label>
                <textarea
                  rows={3}
                  value={currentCountry.description || ''}
                  onChange={(e) => setCurrentCountry({ ...currentCountry, description: e.target.value })}
                  placeholder="История, текущее положение в мире РП, принятые решения..."
                  className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Территориальные заметки / Границы
                </label>
                <input
                  type="text"
                  value={currentCountry.territoryNotes || ''}
                  onChange={(e) => setCurrentCountry({ ...currentCountry, territoryNotes: e.target.value })}
                  placeholder="Статус территорий, аннулирование плебисцитов..."
                  className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow cursor-pointer"
                >
                  Сохранить
                </button>
              </div>
            </form>
          ) : (
            /* Countries List Cards */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {countries.map((country) => (
                <div
                  key={country.id}
                  className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex flex-col justify-between hover:border-slate-700 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{country.flagEmoji || '🚩'}</span>
                        <div>
                          <h4 className="font-bold text-lg text-white font-serif">
                            {country.name}
                          </h4>
                          <span className="text-xs text-slate-400">
                            Игрок: <strong className="text-sky-300">{country.playerNick}</strong>
                          </span>
                        </div>
                      </div>

                      {getStatusBadge(country.status, country.statusLabel)}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                      {country.description}
                    </p>

                    {country.territoryNotes && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-300/90 bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-900/30 mb-3">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{country.territoryNotes}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <button
                      onClick={() => {
                        onFilterByCountry(country.name);
                        onClose();
                      }}
                      className="text-xs font-medium text-sky-400 hover:text-sky-300 hover:underline cursor-pointer"
                    >
                      Смотреть новости страны →
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEdit(country)}
                        title="Редактировать"
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Удалить страну ${country.name}?`)) {
                            onDeleteCountry(country.id);
                          }
                        }}
                        title="Удалить"
                        className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-red-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#0e121a] flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Всего государств в базе: {countries.length}
          </span>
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
