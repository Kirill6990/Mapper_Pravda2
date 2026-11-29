import React, { useState } from 'react';
import { NewsArticle, ArticleUpdate, ArticleComment } from '../types';
import { TelegramPollCard } from './TelegramPollCard';
import { 
  X, Calendar, User, Eye, Share2, Printer, Edit2, Pin, Globe, 
  AlertOctagon, PlusCircle, Clock, Zap, Check, Send, Flame, 
  Trash2, MessageSquare 
} from 'lucide-react';

interface ArticleModalProps {
  article: NewsArticle | null;
  onClose: () => void;
  onEdit: (article: NewsArticle) => void;
  onAddUpdate?: (articleId: string, update: { time?: string; title?: string; text: string }) => Promise<void> | void;
  onDeleteUpdate?: (articleId: string, updateId: string) => Promise<void> | void;
  onAddComment?: (articleId: string, comment: { author: string; text: string; role?: string; flagEmoji?: string }) => Promise<void> | void;
  onDeleteComment?: (articleId: string, commentId: string) => Promise<void> | void;
  onToggleUrgency?: (articleId: string, urgency: NewsArticle['urgency']) => Promise<void> | void;
  onTogglePin?: (articleId: string, isPinned: boolean) => Promise<void> | void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({ 
  article, 
  onClose, 
  onEdit, 
  onAddUpdate,
  onDeleteUpdate,
  onAddComment,
  onDeleteComment,
  onToggleUrgency,
  onTogglePin,
}) => {
  const [isAddingUpdate, setIsAddingUpdate] = useState(false);
  const [updateTime, setUpdateTime] = useState('');
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateText, setUpdateText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Comments state
  const [commentAuthor, setCommentAuthor] = useState(() => {
    return localStorage.getItem('rp_comment_author') || '';
  });
  const [commentRole, setCommentRole] = useState(() => {
    return localStorage.getItem('rp_comment_role') || '';
  });
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);

  if (!article) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Ссылка на новость скопирована в буфер обмена!');
  };

  const handleCreateComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !commentAuthor.trim()) return;

    setIsSubmittingComment(true);
    try {
      localStorage.setItem('rp_comment_author', commentAuthor.trim());
      if (commentRole.trim()) {
        localStorage.setItem('rp_comment_role', commentRole.trim());
      }
      if (onAddComment) {
        await onAddComment(article.id, {
          author: commentAuthor.trim(),
          role: commentRole.trim() || undefined,
          text: commentText.trim(),
        });
      }
      setCommentText('');
      setCommentSuccess(true);
      setTimeout(() => setCommentSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to submit comment', err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleCreateUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateText.trim()) return;

    setIsSubmitting(true);
    try {
      const timeStr = updateTime.trim() || new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      if (onAddUpdate) {
        await onAddUpdate(article.id, {
          time: timeStr,
          title: updateTitle.trim() || undefined,
          text: updateText.trim(),
        });
      }
      setUpdateText('');
      setUpdateTitle('');
      setUpdateTime('');
      setIsAddingUpdate(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      console.error('Failed to submit update', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="newspaper-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="newspaper-modal-panel bg-[#131720] border border-slate-700/80 rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="newspaper-modal-header px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-950/80 text-red-400 border border-red-800/40">
              {article.category}
            </span>
            {article.urgency === 'BREAKING' ? (
              <button
                type="button"
                onClick={() => onToggleUrgency?.(article.id, 'REGULAR')}
                title="Нажмите, чтобы снять статус «Молния» с этой новости"
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600 hover:bg-red-700 text-white cursor-pointer transition-colors group"
              >
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>МОЛНИЯ</span>
                <span className="text-red-200 group-hover:text-white font-mono text-[10px] ml-0.5">✕ снять</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onToggleUrgency?.(article.id, 'BREAKING')}
                title="Пометить как срочную новость (Молнию)"
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 hover:bg-red-950/50 hover:text-red-300 text-slate-400 border border-slate-700 cursor-pointer transition-colors"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Сделать Молнией</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => onTogglePin?.(article.id, !article.isPinned)}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                article.isPinned
                  ? 'text-red-400 bg-red-950/40 hover:bg-red-900/60'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title={article.isPinned ? 'Открепить новость' : 'Закрепить новость'}
            >
              <Pin className={`w-4 h-4 ${article.isPinned ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => onEdit(article)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Редактировать статью"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Поделиться"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Закрыть"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Article Scrollable Content */}
        <div className="newspaper-modal-body p-6 sm:p-8 overflow-y-auto space-y-6">
          {/* Main Title */}
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
              {article.title}
            </h1>
            {article.subtitle && (
              <p className="mt-3 text-base sm:text-lg text-slate-300 font-medium leading-relaxed">
                {article.subtitle}
              </p>
            )}
          </div>

          {/* Meta Information Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-slate-800 text-xs sm:text-sm text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <User className="w-4 h-4 text-red-400" />
                {article.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-500" />
                {article.date}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500">РП-проект:</span>
              <span className="text-sky-400 font-medium">Новый маппер ворлд</span>
            </div>
          </div>

          {/* Countries & Actors tags */}
          <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800/80 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
              Фигуранты события:
            </span>
            {article.countriesInvolved.map((country, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-sky-950/60 text-sky-300 border border-sky-800/40"
              >
                🚩 Страна: {country}
              </span>
            ))}
            {article.figuresInvolved.map((figure, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700"
              >
                👤 Участник / Ник: {figure}
              </span>
            ))}
          </div>

          {/* Telegram Poll Widget if present */}
          {article.poll && (
            <div className="my-6">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-sky-400" />
                Официальный опрос в Telegram-группе:
              </div>
              <TelegramPollCard poll={article.poll} />
            </div>
          )}

          {/* Image / Screenshot preview */}
          {article.imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-700 my-4 shadow-xl">
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full max-h-[480px] object-contain bg-black"
                referrerPolicy="no-referrer"
              />
              {article.imageCaption && (
                <div className="p-3 bg-slate-900 text-xs text-slate-300 border-t border-slate-800">
                  {article.imageCaption}
                </div>
              )}
            </div>
          )}

          {/* Article Body Paragraphs */}
          <div className="space-y-4 text-base sm:text-lg text-slate-200 leading-relaxed font-sans">
            {article.content.map((paragraph, idx) => (
              <p key={idx} className="tracking-normal">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Live Updates / Хроника развития событий */}
          <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Zap className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    Хроника событий и оперативные обновления
                    {article.updates && article.updates.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300">
                        {article.updates.length}
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Лента развития ситуации по мере поступления сообщений в Telegram-группу
                  </p>
                </div>
              </div>

              {!isAddingUpdate && onAddUpdate && (
                <button
                  onClick={() => setIsAddingUpdate(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
                  + Добавить обновление
                </button>
              )}
            </div>

            {savedNotice && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in duration-150">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Обновление успешно добавлено и сохранено в базе данных!</span>
              </div>
            )}

            {/* In-place Form to Add Update */}
            {isAddingUpdate && (
              <form
                onSubmit={handleCreateUpdate}
                className="p-4 rounded-2xl bg-[#0e121a] border border-amber-500/30 space-y-3 animate-in fade-in zoom-in-98 duration-150"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-amber-400 border-b border-slate-800 pb-2">
                  <span>Новое оперативное сообщение к статье</span>
                  <button
                    type="button"
                    onClick={() => setIsAddingUpdate(false)}
                    className="text-slate-500 hover:text-white"
                  >
                    Отмена
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Время события (ЧЧ:ММ)
                    </label>
                    <input
                      type="text"
                      placeholder="Например: 23:45"
                      value={updateTime}
                      onChange={(e) => setUpdateTime(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#141822] border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Заголовок сводки (необязательно)
                    </label>
                    <input
                      type="text"
                      placeholder="Например: Реакция игроков или нота протеста"
                      value={updateTitle}
                      onChange={(e) => setUpdateTitle(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#141822] border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Текст оперативного обновления *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Что нового произошло в телеграмм-группе по этой теме..."
                    value={updateText}
                    onChange={(e) => setUpdateText(e.target.value)}
                    className="w-full px-3 py-2 bg-[#141822] border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingUpdate(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                  >
                    Отменить
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !updateText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    {isSubmitting ? 'Сохранение...' : 'Опубликовать обновление'}
                  </button>
                </div>
              </form>
            )}

            {/* List of updates */}
            {article.updates && article.updates.length > 0 ? (
              <div className="space-y-3 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
                {article.updates.map((upd) => (
                  <div key={upd.id} className="relative pl-8 group">
                    <span className="absolute left-2 top-1.5 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-amber-500 ring-2 ring-[#131720]"></span>
                    <div className="p-3.5 rounded-xl bg-[#0f131c] border border-slate-800 hover:border-slate-700 transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                            <Clock className="w-3 h-3" />
                            {upd.time}
                          </span>
                          {upd.title && (
                            <span className="text-xs font-bold text-slate-200">
                              {upd.title}
                            </span>
                          )}
                        </div>

                        {onDeleteUpdate && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm('Удалить это оперативное обновление хроники?')) {
                                onDeleteUpdate(article.id, upd.id);
                              }
                            }}
                            title="Удалить оперативное обновление"
                            className="opacity-40 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                        {upd.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#0e121a] border border-slate-800/80 text-center text-xs text-slate-500">
                Пока нет оперативных обновлений по данному материалу. При развитии ситуации вы можете оперативно дополнить статью через кнопку выше.
              </div>
            )}
          </div>

          {/* 💬 СЕКЦИЯ КОММЕНТАРИЕВ И ОБСУЖДЕНИЯ */}
          <div className="mt-8 pt-8 border-t border-slate-800/80 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif font-bold text-lg text-white">
                  Комментарии игроков {article.comments && article.comments.length > 0 ? `(${article.comments.length})` : ''}
                </h3>
              </div>
              <span className="text-xs text-slate-400 hidden sm:inline">
                Открытое обсуждение событий РП
              </span>
            </div>

            {/* Форма добавления комментария */}
            <form onSubmit={handleCreateComment} className="p-4 sm:p-5 rounded-2xl bg-[#0e121a] border border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                Оставить комментарий к новости:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Ваш никнейм / Государство <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="Например: Кайзер, Президент Польши..."
                    required
                    className="w-full px-3 py-2 text-xs bg-[#161b24] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Роль / Должность (необязательно)
                  </label>
                  <input
                    type="text"
                    value={commentRole}
                    onChange={(e) => setCommentRole(e.target.value)}
                    placeholder="Например: МИД, Военный совет, Гражданин..."
                    className="w-full px-3 py-2 text-xs bg-[#161b24] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Текст комментария <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Выскажите позицию своего государства, задайте вопрос или прокомментируйте событие..."
                  rows={3}
                  required
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-[#161b24] border border-slate-700/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-[11px] text-slate-500">
                  {commentSuccess && (
                    <span className="text-emerald-400 font-medium flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Комментарий опубликован!
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingComment || !commentText.trim() || !commentAuthor.trim()}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmittingComment ? 'Отправка...' : 'Отправить комментарий'}
                </button>
              </div>
            </form>

            {/* Список комментариев */}
            {article.comments && article.comments.length > 0 ? (
              <div className="space-y-3">
                {article.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-4 rounded-2xl bg-[#0f131c] border border-slate-800/80 hover:border-slate-700 transition-colors space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-amber-400">
                          {comment.author.slice(0, 1).toUpperCase()}
                        </div>
                        <span className="text-xs font-bold text-white">
                          {comment.author}
                        </span>
                        {comment.role && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-sky-300 border border-slate-700">
                            {comment.role}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-500">
                          • {comment.date}
                        </span>
                      </div>

                      {onDeleteComment && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Удалить комментарий от ${comment.author}?`)) {
                              onDeleteComment(article.id, comment.id);
                            }
                          }}
                          title="Удалить комментарий"
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line pl-8">
                      {comment.text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#0e121a] border border-slate-800 text-center space-y-1">
                <p className="text-xs font-medium text-slate-400">
                  Пока нет комментариев к этому выпуску.
                </p>
                <p className="text-[11px] text-slate-500">
                  Выскажите позицию своего государства первым через форму выше!
                </p>
              </div>
            )}
          </div>

          {/* Disclaimer Banner */}
          <div className="article-disclaimer p-4 rounded-2xl bg-amber-950/20 border border-amber-900/30 flex items-start gap-3 text-xs text-amber-300/90 mt-8">
            <AlertOctagon className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-200">Мапперская Правда — Хроника РП</p>
              <p className="mt-0.5 text-slate-400">
                Все материалы выпуска строго фиксируют события внутриигрового мира и решения участников ролевой игры «Новый маппер ворлд, кто не верит? Я не верю!».
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#0e121a] flex items-center justify-between">
          <span className="text-xs text-slate-500 font-mono">
            ID: {article.id}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Закрыть выпуск
          </button>
        </div>
      </div>
    </div>
  );
};
