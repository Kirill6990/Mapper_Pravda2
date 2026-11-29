import React from 'react';
import { RPCountry, NewsArticle } from '../types';
import { Shield, AlertTriangle, XCircle, CheckCircle2, MessageSquare, BookOpen, Send, TrendingUp, Info } from 'lucide-react';

interface RPWorldSidebarProps {
  countries: RPCountry[];
  articles?: NewsArticle[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  onOpenAddNews: () => void;
  onOpenCountriesModal: () => void;
}

export const RPWorldSidebar: React.FC<RPWorldSidebarProps> = ({
  countries,
  articles,
  selectedCategory,
  onSelectCategory,
  selectedCountry,
  onSelectCountry,
  onOpenAddNews,
  onOpenCountriesModal,
}) => {
  const categories = [
    'Все рубрики',
    'Политика и Власть',
    'Опросы и Протесты',
    'Администрация',
    'Война и Правила',
    'Территории и Дипломатия',
    'Срочно',
  ];

  return (
    <aside className="world-sidebar">
      {/* Telegram RP Project Identity Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#182232] to-[#121822] border border-sky-900/40 shadow-xl relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-sky-500/10 rounded-full blur-xl pointer-events-none"></div>

        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 font-bold">
            <Send className="w-5 h-5 -rotate-12 translate-x-0.5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white font-serif leading-tight">
              Телеграмм РП-Проект
            </h3>
            <span className="text-[11px] text-sky-400 font-medium">
              Маппинг-сообщество
            </span>
          </div>
        </div>

        <div className="bg-[#0b0f17]/80 p-3 rounded-2xl border border-slate-800 mb-3">
          <p className="text-xs text-slate-200 font-medium leading-relaxed">
            «Новый маппер ворлд, кто не верит? Я не верю!»
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Ролевой мир, где каждый игрок возглавляет своё государство, ведёт дипломатию, издаёт указы и решает судьбу территорий.
          </p>
        </div>

        <button
          onClick={onOpenAddNews}
          className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-red-950/40 transition-all active:scale-95 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Подать сводку в газету
        </button>
      </div>

      {/* Geopolitical Status Overview */}
      <div className="p-5 rounded-3xl bg-[#141822] border border-slate-800/80 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif font-bold text-sm text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            Геополитическая Сводка РП
          </h3>
          <button
            onClick={onOpenCountriesModal}
            className="text-[11px] text-sky-400 hover:underline cursor-pointer"
          >
            Все страны ({countries.length})
          </button>
        </div>

        <div className="space-y-2.5">
          {countries.map((c) => {
            const isSelected = selectedCountry === c.name;
            return (
              <div
                key={c.id}
                onClick={() => onSelectCountry(isSelected ? '' : c.name)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-950/60 border-sky-500/60'
                    : 'bg-[#0d1017] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span>{c.flagEmoji || '🚩'}</span>
                    <span className="font-bold text-xs text-white">{c.name}</span>
                  </div>
                  {c.status === 'dissolved' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-900/50">
                      Ликвидирована
                    </span>
                  )}
                  {c.status === 'in_crisis' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-900/50">
                      Диктатура / Протесты
                    </span>
                  )}
                  {c.status === 'active' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-900/50">
                      Активна
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Игрок: <strong className="text-slate-300">{c.playerNick}</strong></span>
                  <span className="text-sky-400 text-[10px]">
                    {isSelected ? 'Сбросить фильтр' : 'Фильтровать'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Navigation */}
      <div className="p-5 rounded-3xl bg-[#141822] border border-slate-800/80 shadow-lg">
        <h3 className="font-serif font-bold text-sm text-white mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-red-400" />
          Рубрики газеты
        </h3>

        <div className="space-y-1">
          {categories.map((cat) => {
            const isCatActive = (cat === 'Все рубрики' && !selectedCategory) || selectedCategory === cat;
            const count = articles
              ? cat === 'Все рубрики'
                ? articles.length
                : articles.filter((a) => a.category === cat).length
              : null;

            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat === 'Все рубрики' ? '' : cat)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                  isCatActive
                    ? 'bg-red-600/20 text-red-300 border border-red-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span>{cat}</span>
                <div className="flex items-center gap-1.5">
                  {typeof count === 'number' && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                        isCatActive
                          ? 'bg-red-500/30 text-red-200'
                          : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                  {isCatActive && <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Note */}
      <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400 space-y-1.5">
        <div className="flex items-center gap-1.5 text-slate-300 font-bold">
          <Info className="w-3.5 h-3.5 text-sky-400" />
          Правила Редакции
        </div>
        <p className="leading-relaxed text-[11px]">
          «Мапперская Правда» публикует исключительно достоверные события РП-мира, подтверждённые опросами, заявлениями участников и указами руководства проекта.
        </p>
      </div>
    </aside>
  );
};
