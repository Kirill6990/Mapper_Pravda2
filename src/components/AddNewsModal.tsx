import React, { useState, useEffect } from 'react';
import { NewsArticle, TelegramPollData } from '../types';
import { X, Plus, Trash2, Image, BarChart2, Check, Sparkles, AlertCircle } from 'lucide-react';

interface AddNewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (article: NewsArticle) => void;
  initialArticle?: NewsArticle | null;
  existingCountries: string[];
}

export const AddNewsModal: React.FC<AddNewsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialArticle,
  existingCountries,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<NewsArticle['category']>('Политика и Власть');
  const [urgency, setUrgency] = useState<NewsArticle['urgency']>('REGULAR');
  const [date, setDate] = useState('');
  const [author, setAuthor] = useState('Редакция «Мапперская Правда»');
  const [countriesText, setCountriesText] = useState('');
  const [figuresText, setFiguresText] = useState('');
  const [contentText, setContentText] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  // Image attachment state
  const [imageUrl, setImageUrl] = useState('');
  const [imageCaption, setImageCaption] = useState('');

  // Poll attachment state
  const [hasPoll, setHasPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollTime, setPollTime] = useState('10:56 PM');
  const [pollOptions, setPollOptions] = useState<Array<{ text: string; votes: number; percentage: number; isChosen: boolean }>>([
    { text: 'Нет', votes: 1, percentage: 17, isChosen: false },
    { text: 'Да', votes: 5, percentage: 83, isChosen: true },
  ]);

  useEffect(() => {
    if (initialArticle) {
      setTitle(initialArticle.title);
      setSubtitle(initialArticle.subtitle || '');
      setCategory(initialArticle.category);
      setUrgency(initialArticle.urgency);
      setDate(initialArticle.date);
      setAuthor(initialArticle.author);
      setCountriesText(initialArticle.countriesInvolved.join(', '));
      setFiguresText(initialArticle.figuresInvolved.join(', '));
      setContentText(initialArticle.content.join('\n\n'));
      setIsPinned(initialArticle.isPinned || false);
      setImageUrl(initialArticle.imageUrl || '');
      setImageCaption(initialArticle.imageCaption || '');
      
      if (initialArticle.poll) {
        setHasPoll(true);
        setPollQuestion(initialArticle.poll.question);
        setPollTime(initialArticle.poll.time || '10:56 PM');
        setPollOptions(
          initialArticle.poll.options.map(o => ({
            text: o.text,
            votes: o.votes,
            percentage: o.percentage,
            isChosen: !!o.isChosen
          }))
        );
      } else {
        setHasPoll(false);
      }
    } else {
      // Default new article
      const now = new Date();
      const timeString = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      setTitle('');
      setSubtitle('');
      setCategory('Политика и Власть');
      setUrgency('REGULAR');
      setDate(`Сегодня, ${timeString}`);
      setAuthor('Редакция «Мапперская Правда»');
      setCountriesText('');
      setFiguresText('');
      setContentText('');
      setIsPinned(false);
      setImageUrl('');
      setImageCaption('');
      setHasPoll(false);
      setPollQuestion('ГПА диктатор?');
    }
  }, [initialArticle, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPollOption = () => {
    setPollOptions([...pollOptions, { text: `Вариант ${pollOptions.length + 1}`, votes: 0, percentage: 0, isChosen: false }]);
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length <= 2) {
      alert('Минимум 2 варианта ответа');
      return;
    }
    setPollOptions(pollOptions.filter((_, i) => i !== index));
  };

  const updatePollOption = (index: number, field: string, value: any) => {
    const next = [...pollOptions];
    next[index] = { ...next[index], [field]: value };
    
    // Auto recalculate percentage if votes were edited
    if (field === 'votes') {
      const total = next.reduce((sum, opt) => sum + (Number(opt.votes) || 0), 0);
      if (total > 0) {
        next.forEach(opt => {
          opt.percentage = Math.round(((Number(opt.votes) || 0) / total) * 100);
        });
      }
    }
    setPollOptions(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Пожалуйста, укажите заголовок новости');
      return;
    }

    const paragraphs = contentText
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const countries = countriesText
      .split(',')
      .map(c => c.trim())
      .filter(c => c.length > 0);

    const figures = figuresText
      .split(',')
      .map(f => f.trim())
      .filter(f => f.length > 0);

    let pollData: TelegramPollData | undefined = undefined;
    if (hasPoll && pollQuestion.trim()) {
      const totalVotes = pollOptions.reduce((acc, opt) => acc + (Number(opt.votes) || 0), 0);
      pollData = {
        question: pollQuestion.trim(),
        totalVotes: totalVotes || 1,
        time: pollTime || '10:56 PM',
        options: pollOptions.map(o => ({
          text: o.text,
          votes: Number(o.votes) || 0,
          percentage: Number(o.percentage) || 0,
          isChosen: o.isChosen
        }))
      };
    }

    const newArticle: NewsArticle = {
      id: initialArticle ? initialArticle.id : `news-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      category,
      urgency,
      date: date.trim() || 'Сегодня',
      timestamp: initialArticle ? initialArticle.timestamp : Date.now(),
      author: author.trim() || 'Редакция',
      countriesInvolved: countries.length > 0 ? countries : ['Мир РП'],
      figuresInvolved: figures,
      content: paragraphs.length > 0 ? paragraphs : [subtitle.trim() || title.trim()],
      imageUrl: imageUrl.trim() || undefined,
      imageCaption: imageCaption.trim() || undefined,
      poll: pollData,
      isPinned,
      viewsCount: initialArticle?.viewsCount || Math.floor(Math.random() * 20) + 1,
      updates: initialArticle?.updates || [],
      comments: initialArticle?.comments || [],
    };

    onSave(newArticle);
    onClose();
  };

  return (
    <div className="newspaper-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div 
        className="newspaper-modal-panel bg-[#141822] border border-slate-700/90 rounded-3xl w-full max-w-4xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="newspaper-modal-header px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-red-500" />
              {initialArticle ? 'Редактировать выпуск' : 'Опубликовать новую новость'}
            </h2>
            <p className="text-xs text-slate-400">
              Мапперская Правда • «Новый маппер ворлд, кто не верит? Я не верю!»
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="newspaper-modal-body p-6 overflow-y-auto space-y-6">
          {/* Title & Subtitle */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Заголовок статьи <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например: Протесты против админа «...?» (ГПА) или Бан игрока ^_^dev^_^"
                required
                className="w-full px-4 py-3 bg-[#0a0d14] border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-red-500 text-base font-serif"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Подзаголовок / Краткое резюме (лид)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Краткое описание сути события для главной полосы"
                className="w-full px-4 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 text-sm"
              />
            </div>
          </div>

          {/* Grid: Category, Urgency, Date, Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Рубрика
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsArticle['category'])}
                className="w-full px-3 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-red-500"
              >
                <option value="Политика и Власть">Политика и Власть</option>
                <option value="Опросы и Протесты">Опросы и Протесты</option>
                <option value="Администрация">Администрация</option>
                <option value="Война и Правила">Война и Правила</option>
                <option value="Территории и Дипломатия">Территории и Дипломатия</option>
                <option value="Срочно">Срочно</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Статус срочности
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as NewsArticle['urgency'])}
                className="w-full px-3 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-red-500"
              >
                <option value="REGULAR">Обычный выпуск</option>
                <option value="BREAKING">Срочная молния</option>
                <option value="OFFICIAL">Официальный указ</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Дата публикации
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="Сегодня, 22:56"
                className="w-full px-3 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Автор / Корреспондент
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Редакция"
                className="w-full px-3 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Countries & Figures */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Вовлеченные страны (через запятую)
              </label>
              <input
                type="text"
                value={countriesText}
                onChange={(e) => setCountriesText(e.target.value)}
                placeholder="ГПА, Ша-О-Дев, ФОР"
                className="w-full px-3 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-red-500"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {existingCountries.map(c => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => {
                      if (!countriesText.includes(c)) {
                        setCountriesText(countriesText ? `${countriesText}, ${c}` : c);
                      }
                    }}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    + {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Участники / Никнеймы (через запятую)
              </label>
              <input
                type="text"
                value={figuresText}
                onChange={(e) => setFiguresText(e.target.value)}
                placeholder="...?, ^_^dev^_^, Администрация"
                className="w-full px-3 py-2.5 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Content Body */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Текст статьи (каждый абзац с новой строки)
            </label>
            <textarea
              rows={5}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Подробный текст новости о событиях в мире РП..."
              className="w-full px-4 py-3 bg-[#0a0d14] border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 text-sm leading-relaxed"
            />
          </div>

          {/* Section: Attach Telegram Poll */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 font-bold text-sm text-sky-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPoll}
                  onChange={(e) => setHasPoll(e.target.checked)}
                  className="rounded border-slate-700 text-red-600 focus:ring-0 w-4 h-4"
                />
                <BarChart2 className="w-4 h-4" />
                Прикрепить Telegram-опрос / скрин голосования
              </label>
              {hasPoll && (
                <span className="text-xs text-slate-400">Формат интерактивного Telegram опроса</span>
              )}
            </div>

            {hasPoll && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Вопрос опроса
                    </label>
                    <input
                      type="text"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      placeholder="ГПА диктатор?"
                      className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Время опроса
                    </label>
                    <input
                      type="text"
                      value={pollTime}
                      onChange={(e) => setPollTime(e.target.value)}
                      placeholder="10:56 PM"
                      className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-slate-300">
                    Варианты ответа и голоса:
                  </label>
                  {pollOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-[#0a0d14] p-2 rounded-lg border border-slate-800">
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => updatePollOption(idx, 'text', e.target.value)}
                        placeholder={`Вариант ${idx + 1}`}
                        className="flex-1 bg-transparent text-white text-xs focus:outline-none"
                      />
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400">Голосов:</span>
                        <input
                          type="number"
                          value={opt.votes}
                          onChange={(e) => updatePollOption(idx, 'votes', e.target.value)}
                          className="w-14 px-1.5 py-0.5 bg-slate-800 text-white text-xs rounded border border-slate-700"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400">%:</span>
                        <input
                          type="number"
                          value={opt.percentage}
                          onChange={(e) => updatePollOption(idx, 'percentage', e.target.value)}
                          className="w-14 px-1.5 py-0.5 bg-slate-800 text-white text-xs rounded border border-slate-700"
                        />
                      </div>
                      <label className="flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer ml-1">
                        <input
                          type="checkbox"
                          checked={opt.isChosen}
                          onChange={(e) => updatePollOption(idx, 'isChosen', e.target.checked)}
                          className="rounded text-sky-500"
                        />
                        Победитель
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemovePollOption(idx)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddPollOption}
                    className="text-xs text-sky-400 hover:text-sky-300 font-medium inline-flex items-center gap-1 py-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Добавить вариант
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section: Attach Image or Screenshot */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Image className="w-4 h-4 text-emerald-400" />
                Скриншот / Изображение к новости
              </span>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs text-red-400 hover:underline"
                >
                  Удалить фото
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Загрузить файл с устройства:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Или ссылка на изображение (URL):
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-xs"
                />
              </div>
            </div>

            {imageUrl && (
              <div className="pt-2">
                <label className="block text-xs text-slate-400 mb-1">
                  Подпись к скриншоту / фото:
                </label>
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Скриншот переписки / опроса..."
                  className="w-full px-3 py-1.5 bg-[#0a0d14] border border-slate-700 rounded-lg text-white text-xs"
                />
                <div className="mt-2 rounded-xl overflow-hidden border border-slate-700 max-h-48 bg-black flex items-center justify-center">
                  <img src={imageUrl} alt="Preview" className="max-h-48 object-contain" />
                </div>
              </div>
            )}
          </div>

          {/* Pin option */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPinnedCheck"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="rounded border-slate-700 text-red-600 focus:ring-0 w-4 h-4"
            />
            <label htmlFor="isPinnedCheck" className="text-sm text-slate-300 font-medium cursor-pointer">
              Закрепить на главной полосе вверху (Важная новость)
            </label>
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-sm font-bold shadow-lg shadow-red-950/50 transition-all cursor-pointer"
            >
              {initialArticle ? 'Сохранить изменения' : 'Опубликовать в выпуск'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
