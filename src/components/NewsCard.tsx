import React from 'react';
import { NewsArticle } from '../types';
import { TelegramPollCard } from './TelegramPollCard';
import { Calendar, Eye, User, Pin, Edit2, Trash2, ArrowUpRight, BarChart2, Image as ImageIcon, MessageSquare, Flame } from 'lucide-react';

interface NewsCardProps {
  article: NewsArticle;
  onRead: (article: NewsArticle) => void;
  onEdit: (article: NewsArticle) => void;
  onDelete: (id: string) => void;
  onToggleUrgency?: (id: string, urgency: NewsArticle['urgency']) => void;
  onTogglePin?: (id: string, isPinned: boolean) => void;
  featured?: boolean;
}

export const NewsCard: React.FC<NewsCardProps> = ({
  article,
  onRead,
  onEdit,
  onDelete,
  onToggleUrgency,
  onTogglePin,
  featured = false,
}) => {
  const getCategoryColor = (cat: NewsArticle['category']) => {
    switch (cat) {
      case 'Опросы и Протесты':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Администрация':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'Война и Правила':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'Территории и Дипломатия':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      default:
        return 'bg-slate-700/30 text-slate-300 border-slate-700';
    }
  };

  return (
    <article
      className={`news-card group relative rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden bg-[#161b24] hover:bg-[#1a212c] ${
        featured
          ? 'border-red-600/40 shadow-xl shadow-red-950/20 md:col-span-2'
          : 'border-slate-800/80 hover:border-slate-700'
      }`}
    >
      {/* Top badges & actions */}
      <div className="p-5 sm:p-6 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            {article.isPinned && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePin?.(article.id, false);
                }}
                title="Нажмите, чтобы открепить новость"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 cursor-pointer transition-colors"
              >
                <Pin className="w-3 h-3 fill-current" />
                Закреплено
              </button>
            )}
            
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(
                article.category
              )}`}
            >
              {article.category}
            </span>

            {article.urgency === 'BREAKING' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleUrgency?.(article.id, 'REGULAR');
                }}
                title="Нажмите, чтобы снять статус «Молния»"
                className="news-breaking-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600 hover:bg-red-700 text-white tracking-wider uppercase transition-colors cursor-pointer group/urg"
              >
                <Flame className="w-3 h-3 fill-current" />
                Молния
                <span className="text-red-200 group-hover/urg:text-white font-mono text-[10px]">✕</span>
              </button>
            )}

            {article.urgency === 'OFFICIAL' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                Официально
              </span>
            )}

            {article.updates && article.updates.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                ⚡ {article.updates.length} {article.updates.length === 1 ? 'обновление' : 'обновления'}
              </span>
            )}
          </div>

          {/* Quick Edit/Delete/Toggle controls */}
          <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleUrgency?.(
                  article.id,
                  article.urgency === 'BREAKING' ? 'REGULAR' : 'BREAKING'
                );
              }}
              title={
                article.urgency === 'BREAKING'
                  ? 'Снять статус «Молния»'
                  : 'Сделать экстренной молнией'
              }
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                article.urgency === 'BREAKING'
                  ? 'text-red-400 bg-red-950/50 hover:bg-red-900/60'
                  : 'text-slate-400 hover:text-amber-400 hover:bg-slate-700'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin?.(article.id, !article.isPinned);
              }}
              title={article.isPinned ? 'Открепить' : 'Закрепить'}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                article.isPinned
                  ? 'text-red-400 bg-red-950/40 hover:bg-red-900/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Pin className={`w-3.5 h-3.5 ${article.isPinned ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(article);
              }}
              title="Редактировать статью"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Удалить новость "${article.title}"?`)) {
                  onDelete(article.id);
                }
              }}
              title="Удалить новость"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={() => onRead(article)}
          className={`font-serif font-bold text-white leading-snug cursor-pointer group-hover:text-red-400 transition-colors ${
            featured ? 'text-xl sm:text-2xl md:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          {article.title}
        </h3>

        {/* Subtitle / Excerpt */}
        {article.subtitle && (
          <p className="mt-2 text-sm text-slate-400 leading-relaxed line-clamp-2">
            {article.subtitle}
          </p>
        )}

        {/* Content Preview */}
        {!article.subtitle && article.content.length > 0 && (
          <p className="mt-2 text-sm text-slate-400 leading-relaxed line-clamp-3">
            {article.content[0]}
          </p>
        )}

        {/* Embedded Poll preview if present in featured mode */}
        {article.poll && (
          <div className="mt-4">
            <TelegramPollCard poll={article.poll} />
          </div>
        )}

        {/* Attached Custom Image / Screenshot if present and no poll */}
        {article.imageUrl && !article.poll && (
          <div className="mt-4 rounded-xl overflow-hidden border border-slate-800 relative max-h-64">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {article.imageCaption && (
              <div className="p-2 bg-slate-900/90 text-xs text-slate-400 border-t border-slate-800">
                {article.imageCaption}
              </div>
            )}
          </div>
        )}

        {/* Tags: Countries & Figures */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {article.countriesInvolved.map((country, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800/80 text-sky-300 border border-sky-900/40"
            >
              🚩 {country}
            </span>
          ))}

          {article.figuresInvolved.map((figure, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"
            >
              👤 {figure}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Meta & Read Button */}
      <div className="p-5 sm:p-6 pt-3 mt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {article.date}
          </span>
          <span className="hidden sm:flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            {article.author}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRead(article);
            }}
            title="Обсуждение и комментарии"
            className="inline-flex items-center gap-1 text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{article.comments?.length || 0}</span>
          </button>
        </div>

        <button
          onClick={() => onRead(article)}
          className="inline-flex items-center gap-1 font-semibold text-red-400 hover:text-red-300 transition-colors group/btn cursor-pointer"
        >
          Читать статью
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </button>
      </div>
    </article>
  );
};
