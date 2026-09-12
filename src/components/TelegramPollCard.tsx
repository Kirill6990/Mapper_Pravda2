import React from 'react';
import { TelegramPollData } from '../types';
import { Check } from 'lucide-react';

interface TelegramPollCardProps {
  poll: TelegramPollData;
  interactive?: boolean;
  onVote?: (optionIndex: number) => void;
}

export const TelegramPollCard: React.FC<TelegramPollCardProps> = ({ poll }) => {
  return (
    <div className="my-4 max-w-md mx-auto sm:mx-0 bg-[#54759e]/20 p-3 sm:p-4 rounded-2xl border border-sky-500/20 backdrop-blur-sm">
      {/* Telegram Chat Bubble Simulation */}
      <div className="relative bg-[#ffffff] dark:bg-[#212d3b] text-[#1c242c] dark:text-[#f5f5f5] rounded-2xl rounded-bl-sm p-4 shadow-lg border border-sky-100 dark:border-sky-900/40">
        
        {/* Header Question */}
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h4 className="font-bold text-[17px] leading-snug tracking-tight text-slate-900 dark:text-white">
            {poll.question}
          </h4>
        </div>

        {/* Sub-row: Poll label + avatars preview */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Poll</span>
          <div className="flex -space-x-1.5 items-center">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-200 border border-white dark:border-[#212d3b] text-[10px]" title="Голосующий 1">
              🐱
            </span>
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-300 border border-white dark:border-[#212d3b] text-[10px]" title="Голосующий 2">
              🐹
            </span>
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-300 border border-white dark:border-[#212d3b] text-[10px]" title="Голосующий 3">
              🌍
            </span>
          </div>
        </div>

        {/* Options List */}
        <div className="space-y-3">
          {poll.options.map((option, idx) => {
            const isHighest = option.percentage > 50;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 font-medium">
                    <span className="text-slate-700 dark:text-slate-200 font-bold min-w-[34px]">
                      {option.percentage}%
                    </span>
                    <span className="text-slate-900 dark:text-slate-100 font-semibold">
                      {option.text}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <span>{option.votes}</span>
                    {option.isChosen && (
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-sky-500 text-white text-[10px]">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar with Telegram styling */}
                <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700/60 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHighest 
                        ? 'bg-[#2481cc] dark:bg-[#4ea4f5]' 
                        : 'bg-slate-400 dark:bg-slate-500'
                    }`}
                    style={{ width: `${Math.max(option.percentage, 2)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info: View Results & Timestamp */}
        <div className="mt-4 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80">
          <span className="text-xs font-medium text-[#2481cc] dark:text-[#4ea4f5] cursor-pointer hover:underline">
            View Results
          </span>
          <div className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-400">
            <span>{poll.time || '10:56 PM'}</span>
          </div>
        </div>
      </div>

      <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-400">
        <span className="flex items-center gap-1 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
          Верифицированный скриншот опроса группы
        </span>
        <span>Всего голосов: {poll.totalVotes}</span>
      </div>
    </div>
  );
};
