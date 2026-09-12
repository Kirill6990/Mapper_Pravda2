import React from 'react';
import { NewsArticle } from '../types';
import { Flame, ChevronRight, X } from 'lucide-react';

interface TickerBarProps {
  articles: NewsArticle[];
  onSelectArticle: (article: NewsArticle) => void;
  onRemoveBreaking?: (articleId: string) => void;
}

export const TickerBar: React.FC<TickerBarProps> = ({
  articles,
  onSelectArticle,
  onRemoveBreaking,
}) => {
  // Only display news with active BREAKING urgency
  const breakingArticles = articles.filter((a) => a.urgency === 'BREAKING');

  if (breakingArticles.length === 0) return null;

  return (
    <div className="bg-red-950/50 border-y border-red-900/60 py-2 px-4 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-600 text-white font-bold text-xs uppercase tracking-wider shrink-0 shadow-sm animate-pulse">
          <Flame className="w-3.5 h-3.5" />
          Молния
        </div>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-0.5 text-xs sm:text-sm text-slate-200">
          {breakingArticles.map((item) => (
            <div
              key={item.id}
              className="inline-flex items-center gap-2 px-2 py-0.5 rounded-lg bg-red-900/30 border border-red-800/40 hover:bg-red-900/50 transition-colors"
            >
              <button
                onClick={() => onSelectArticle(item)}
                className="inline-flex items-center gap-2 whitespace-nowrap hover:text-red-300 text-slate-200 transition-colors cursor-pointer text-left"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                <span className="font-semibold text-white truncate max-w-xs sm:max-w-md md:max-w-lg">
                  {item.title}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-red-400 shrink-0" />
              </button>

              {onRemoveBreaking && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveBreaking(item.id);
                  }}
                  title="Снять статус молнии (сделать обычной новостью)"
                  className="p-1 rounded text-red-400 hover:text-white hover:bg-red-700/60 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
