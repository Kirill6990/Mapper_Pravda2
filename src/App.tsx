import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NewsArticle, RPCountry, ArticleUpdate } from './types';
import { INITIAL_NEWS, INITIAL_COUNTRIES } from './data/initialNews';
import { Header } from './components/Header';
import { TickerBar } from './components/TickerBar';
import { NewsCard } from './components/NewsCard';
import { ArticleModal } from './components/ArticleModal';
import { AddNewsModal } from './components/AddNewsModal';
import { CountriesRegistryModal } from './components/CountriesRegistryModal';
import { ExportImportModal } from './components/ExportImportModal';
import { RPWorldSidebar } from './components/RPWorldSidebar';
import { Search, Filter, Sparkles, AlertCircle, X, Newspaper, Shield, FileText, CheckCircle2, Bell, Clock, TrendingUp, PlusCircle, Globe2, Download } from 'lucide-react';
import {
  subscribeToNews,
  subscribeToCountries,
  saveArticleToServer,
  deleteArticleFromServer,
  addArticleUpdateToServer,
  deleteArticleUpdateFromServer,
  addArticleCommentToServer,
  deleteArticleCommentFromServer,
  toggleArticleUrgency,
  toggleArticlePin,
  saveCountryToServer,
  deleteCountryFromServer,
  syncAllToServer
} from './api';

const STORAGE_KEY_NEWS = 'mapperskaya_pravda_news_v1';
const STORAGE_KEY_COUNTRIES = 'mapperskaya_pravda_countries_v1';

export default function App() {
  const [news, setNews] = useState<NewsArticle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NEWS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load news from storage', e);
    }
    return INITIAL_NEWS;
  });

  const [countries, setCountries] = useState<RPCountry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COUNTRIES);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load countries from storage', e);
    }
    return INITIAL_COUNTRIES;
  });

  // Sync & live status states
  const [isOnline, setIsOnline] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(msg);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  // Save to localStorage as backup
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NEWS, JSON.stringify(news));
    } catch {}
  }, [news]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COUNTRIES, JSON.stringify(countries));
    } catch {}
  }, [countries]);

  // Real-time Cloud Firestore synchronization across all devices & users
  useEffect(() => {
    const unsubscribeNews = subscribeToNews((updatedNews) => {
      setNews((prev) => {
        if (prev.length > 0 && updatedNews.length > prev.length) {
          showToast(`🔔 Получены свежие новости (${updatedNews.length} статей)`);
        }
        return updatedNews;
      });
      setIsOnline(true);
    }, (err) => {
      console.warn('News realtime sync warning:', err);
      setIsOnline(false);
    });

    const unsubscribeCountries = subscribeToCountries((updatedCountries) => {
      setCountries(updatedCountries);
      setIsOnline(true);
    }, (err) => {
      console.warn('Countries realtime sync warning:', err);
    });

    return () => {
      unsubscribeNews();
      unsubscribeCountries();
    };
  }, [showToast]);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'popular' | 'oldest'>('newest');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const [readingArticle, setReadingArticle] = useState<NewsArticle | null>(null);
  const [isCountriesModalOpen, setIsCountriesModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Handlers for Articles
  const handleSaveArticle = async (article: NewsArticle) => {
    // Optimistic UI update
    setNews((prev) => {
      const exists = prev.some((item) => item.id === article.id);
      if (exists) {
        return prev.map((item) => (item.id === article.id ? article : item));
      } else {
        return [article, ...prev];
      }
    });

    // If currently reading this article, update modal view
    if (readingArticle?.id === article.id) {
      setReadingArticle(article);
    }

    // Persist to server
    const success = await saveArticleToServer(article);
    if (success) {
      showToast('✅ Статья успешно сохранена на сервере и доступна всем пользователям!');
    } else {
      showToast('💾 Статья сохранена локально (оффлайн)');
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setNews((prev) => prev.filter((item) => item.id !== id));
    if (readingArticle?.id === id) {
      setReadingArticle(null);
    }
    await deleteArticleFromServer(id);
    showToast('🗑️ Новость удалена из базы данных');
  };

  const handleEditArticle = (article: NewsArticle) => {
    setEditingArticle(article);
    setIsAddModalOpen(true);
  };

  // Live update / timeline for an article
  const handleAddArticleUpdate = async (
    articleId: string,
    update: { time?: string; title?: string; text: string }
  ) => {
    const updated = await addArticleUpdateToServer(articleId, update);
    if (updated) {
      setNews((prev) => prev.map((a) => (a.id === articleId ? updated : a)));
      if (readingArticle?.id === articleId) {
        setReadingArticle(updated);
      }
      showToast('⚡ Оперативное обновление сохранено и добавлено в хронологию');
    } else {
      // Fallback local update
      const newUpdate: ArticleUpdate = {
        id: `upd-${Date.now()}`,
        time: update.time || new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        title: update.title,
        text: update.text,
        timestamp: Date.now(),
      };
      setNews((prev) =>
        prev.map((a) => {
          if (a.id === articleId) {
            const next = { ...a, updates: [newUpdate, ...(a.updates || [])] };
            if (readingArticle?.id === articleId) setReadingArticle(next);
            return next;
          }
          return a;
        })
      );
      showToast('⚡ Оперативное обновление добавлено локально');
    }
  };

  // Delete an operational update from article
  const handleDeleteArticleUpdate = async (articleId: string, updateId: string) => {
    const updated = await deleteArticleUpdateFromServer(articleId, updateId);
    if (updated) {
      setNews((prev) => prev.map((a) => (a.id === articleId ? updated : a)));
      if (readingArticle?.id === articleId) setReadingArticle(updated);
    } else {
      setNews((prev) =>
        prev.map((a) => {
          if (a.id === articleId) {
            const next = { ...a, updates: (a.updates || []).filter((u) => u.id !== updateId) };
            if (readingArticle?.id === articleId) setReadingArticle(next);
            return next;
          }
          return a;
        })
      );
    }
    showToast('🗑️ Оперативное обновление удалено');
  };

  // Add a player comment to article
  const handleAddArticleComment = async (
    articleId: string,
    comment: { author: string; text: string; role?: string; flagEmoji?: string }
  ) => {
    const updated = await addArticleCommentToServer(articleId, comment);
    if (updated) {
      setNews((prev) => prev.map((a) => (a.id === articleId ? updated : a)));
      if (readingArticle?.id === articleId) setReadingArticle(updated);
    } else {
      const newComment = {
        id: `comm-${Date.now()}`,
        author: comment.author,
        role: comment.role,
        text: comment.text,
        date: `Сегодня, ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`,
        timestamp: Date.now(),
      };
      setNews((prev) =>
        prev.map((a) => {
          if (a.id === articleId) {
            const next = { ...a, comments: [...(a.comments || []), newComment] };
            if (readingArticle?.id === articleId) setReadingArticle(next);
            return next;
          }
          return a;
        })
      );
    }
    showToast('💬 Комментарий успешно опубликован!');
  };

  // Delete a player comment from article
  const handleDeleteArticleComment = async (articleId: string, commentId: string) => {
    const updated = await deleteArticleCommentFromServer(articleId, commentId);
    if (updated) {
      setNews((prev) => prev.map((a) => (a.id === articleId ? updated : a)));
      if (readingArticle?.id === articleId) setReadingArticle(updated);
    } else {
      setNews((prev) =>
        prev.map((a) => {
          if (a.id === articleId) {
            const next = { ...a, comments: (a.comments || []).filter((c) => c.id !== commentId) };
            if (readingArticle?.id === articleId) setReadingArticle(next);
            return next;
          }
          return a;
        })
      );
    }
    showToast('🗑️ Комментарий удален');
  };

  // Toggle Urgency (Молния) on/off for any article (including initial news)
  const handleToggleUrgency = async (articleId: string, urgency: NewsArticle['urgency']) => {
    setNews((prev) =>
      prev.map((a) => {
        if (a.id === articleId) {
          const next = { ...a, urgency };
          if (readingArticle?.id === articleId) setReadingArticle(next);
          return next;
        }
        return a;
      })
    );
    const target = news.find((a) => a.id === articleId);
    if (target) {
      await saveArticleToServer({ ...target, urgency });
    } else {
      await toggleArticleUrgency(articleId, urgency);
    }
    showToast(urgency === 'BREAKING' ? '⚡ Статус «Молния» присвоен' : '✅ Статус «Молния» снят с новости');
  };

  // Toggle Pin on/off for any article
  const handleTogglePin = async (articleId: string, isPinned: boolean) => {
    setNews((prev) =>
      prev.map((a) => {
        if (a.id === articleId) {
          const next = { ...a, isPinned };
          if (readingArticle?.id === articleId) setReadingArticle(next);
          return next;
        }
        return a;
      })
    );
    const target = news.find((a) => a.id === articleId);
    if (target) {
      await saveArticleToServer({ ...target, isPinned });
    } else {
      await toggleArticlePin(articleId, isPinned);
    }
    showToast(isPinned ? '📌 Новость закреплена на главной' : '📌 Новость откреплена');
  };

  // Handlers for Countries
  const handleSaveCountry = async (country: RPCountry) => {
    setCountries((prev) => {
      const exists = prev.some((c) => c.id === country.id);
      if (exists) {
        return prev.map((c) => (c.id === country.id ? country : c));
      } else {
        return [...prev, country];
      }
    });
    await saveCountryToServer(country);
    showToast(`✅ Страна «${country.name}» сохранена в реестре`);
  };

  const handleDeleteCountry = async (id: string) => {
    setCountries((prev) => prev.filter((c) => c.id !== id));
    await deleteCountryFromServer(id);
    showToast('🗑️ Страна удалена из реестра');
  };

  // Import Data
  const handleImportData = async (data: { news: NewsArticle[]; countries: RPCountry[] }) => {
    if (data.news && data.news.length > 0) setNews(data.news);
    if (data.countries && data.countries.length > 0) setCountries(data.countries);
    await syncAllToServer(data.news || news, data.countries || countries);
    showToast('📥 Данные успешно импортированы и сохранены на сервере');
  };

  // Filtered news logic
  const filteredNews = news.filter((item) => {
    const matchesQuery =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.content.some((p) => p.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.countriesInvolved.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.figuresInvolved.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = !selectedCategory || item.category === selectedCategory;

    const matchesCountry =
      !selectedCountry ||
      item.countriesInvolved.some((c) => c.toLowerCase().includes(selectedCountry.toLowerCase()));

    return matchesQuery && matchesCategory && matchesCountry;
  });

  const crisisCount = countries.filter((c) => c.status === 'in_crisis' || c.status === 'dissolved').length;
  const existingCountryNames = countries.map((c) => c.name);

  // Helper to sort news items (newest first by default)
  const sortArticles = (list: NewsArticle[]) => {
    return [...list].sort((a, b) => {
      if (sortOrder === 'oldest') {
        return (a.timestamp || 0) - (b.timestamp || 0);
      }
      if (sortOrder === 'popular') {
        return (b.viewsCount || 0) - (a.viewsCount || 0);
      }
      // 'newest' (новые сначала)
      return (b.timestamp || 0) - (a.timestamp || 0);
    });
  };

  // Split into pinned / lead and regular, sorted newest first
  const pinnedNews = sortArticles(filteredNews.filter((n) => n.isPinned));
  const regularNews = sortArticles(filteredNews.filter((n) => !n.isPinned));
  const breakingCount = news.filter((item) => item.urgency === 'BREAKING').length;
  const categories = ['Все события', 'Политика и Власть', 'Опросы и Протесты', 'Администрация', 'Война и Правила', 'Территории и Дипломатия', 'Срочно'];

  return (
    <div className="newspaper-app min-h-screen flex flex-col font-sans selection:bg-red-700 selection:text-white">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="newspaper-toast fixed bottom-6 right-6 z-50 max-w-md p-3.5 rounded-2xl flex items-center gap-3 text-xs animate-in slide-in-from-bottom-4 fade-in duration-200">
          <span className="p-1 rounded-lg bg-red-950/80 text-red-400 border border-red-800/40">
            <Bell className="w-4 h-4" />
          </span>
          <p className="font-medium flex-1">{toastMessage}</p>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-500 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <Header />

      {/* Breaking News Ticker */}
      <TickerBar
        articles={news}
        onSelectArticle={(a) => setReadingArticle(a)}
        onRemoveBreaking={(id) => handleToggleUrgency(id, 'REGULAR')}
      />

      <main className="newspaper-main mx-auto w-full flex-1">
        <section className="edition-intro" aria-label="Сводка выпуска">
          <div className="edition-copy">
            <div className="edition-kicker"><span /> WORLD DESK <span className="edition-kicker-date">{new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</span></div>
            <h2>Мир меняется.<br /><em>Мы следим за каждым событием.</em></h2>
            <p>Оперативная хроника государств, дипломатии и решений в РП-мире.</p>
          </div>
          <div className="edition-index">
            <div><strong>{news.length.toString().padStart(2, '0')}</strong><span>В АРХИВЕ</span></div>
            <div><strong>{crisisCount.toString().padStart(2, '0')}</strong><span>В ФОКУСЕ</span></div>
            <div><strong>{breakingCount.toString().padStart(2, '0')}</strong><span>СРОЧНО</span></div>
          </div>
        </section>
        <div className="editor-tools" aria-label="Инструменты редакции">
          <button type="button" className="editor-tool-primary" onClick={() => { setEditingArticle(null); setIsAddModalOpen(true); }}><PlusCircle aria-hidden="true" /> Опубликовать материал</button>
          <button type="button" className="editor-tool" onClick={() => setIsCountriesModalOpen(true)}><Globe2 aria-hidden="true" /> Государства <span>{crisisCount}</span></button>
          <button type="button" className="editor-tool" onClick={() => setIsExportModalOpen(true)}><Download aria-hidden="true" /> Импорт и экспорт</button>
        </div>
        <div className="newspaper-grid">
          <nav className="desk-nav" aria-label="Фильтр новостной ленты">
            <div className="desk-nav-heading">РАЗДЕЛЫ</div>
            {categories.map((category, index) => {
              const active = (category === 'Все события' && !selectedCategory) || selectedCategory === category;
              const value = category === 'Все события' ? '' : category;
              const count = value ? news.filter((item) => item.category === value).length : news.length;
              return <button key={category} type="button" className={active ? 'desk-nav-link active' : 'desk-nav-link'} onClick={() => setSelectedCategory(value)}><span className="desk-nav-index">{String(index + 1).padStart(2, '0')}</span><span>{category}</span><span className="desk-nav-count">{count}</span></button>;
            })}
            <div className="desk-nav-divider" />
            <button type="button" className={selectedCountry ? 'desk-country active' : 'desk-country'} onClick={() => setSelectedCountry('')}><Shield />{selectedCountry ? `Сбросить: ${selectedCountry}` : `Все государства · ${countries.length}`}</button>
            <div className="desk-nav-note"><span className="live-dot" /> РЕДАКЦИЯ В ЭФИРЕ<br /><small>{isOnline ? 'Данные обновляются' : 'Работаем в локальном режиме'}</small></div>
          </nav>
          <div className="newspaper-feed">
            <div className="newspaper-controls">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по новостям, странам, никам..."
                  className="w-full pl-10 pr-4 py-2 bg-[#0a0d14] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Active Filter Chips */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                {selectedCategory && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-red-950/80 text-red-300 border border-red-800/60">
                    <span>{selectedCategory}</span>
                    <button
                      onClick={() => setSelectedCategory('')}
                      className="hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {selectedCountry && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-sky-950/80 text-sky-300 border border-sky-800/60">
                    <span>🚩 {selectedCountry}</span>
                    <button
                      onClick={() => setSelectedCountry('')}
                      className="hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {(searchQuery || selectedCategory || selectedCountry) && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('');
                      setSelectedCountry('');
                    }}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Сбросить всё
                  </button>
                )}
              </div>
            </div>

            {/* If no articles found */}
            {filteredNews.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[#141822] border border-slate-800/80 space-y-4">
                <FileText className="w-12 h-12 text-slate-600 mx-auto" />
                <div>
                  <h3 className="text-lg font-bold text-white">Статей по данному запросу не найдено</h3>
                  <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
                    Попробуйте изменить параметры поиска или добавьте новую сводку через кнопку публикации.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setSelectedCountry('');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Показать все статьи
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Section: Top / Pinned News (e.g. Dictator Poll & Dev Ban) */}
                {pinnedNews.length > 0 && (
                  <div className="space-y-4">
                    <div className="section-heading section-heading-breaking">
                      <span className="section-heading-mark" />
                      <h2 className="text-xs font-bold uppercase tracking-widest text-red-400">
                        Главная полоса • Экстренные события
                      </h2>
                    </div>

                    <div className="lead-grid">
                      {pinnedNews.map((article) => (
                        <NewsCard
                          key={article.id}
                          article={article}
                          onRead={(a) => setReadingArticle(a)}
                          onEdit={(a) => handleEditArticle(a)}
                          onDelete={(id) => handleDeleteArticle(id)}
                          onToggleUrgency={handleToggleUrgency}
                          onTogglePin={handleTogglePin}
                          featured={true}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Section: Other RP News Feed */}
                {regularNews.length > 0 && (
                  <div className="space-y-4 pt-2">
                    <div className="section-heading section-heading-archive">
                      <div className="section-title-group">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          {selectedCategory === 'Территории и Дипломатия'
                            ? 'Дипломатические сводки и соглашения'
                            : 'Хроника событий и дипломатические сводки'}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
                          {sortOrder === 'newest' ? 'Сначала новейшие' : sortOrder === 'popular' ? 'По просмотрам' : 'Сначала старые'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <span className="text-xs text-slate-500">
                          Всего: {regularNews.length}
                        </span>

                        {/* Sort Controls */}
                        <div className="sort-control">
                          <button
                            type="button"
                            onClick={() => setSortOrder('newest')}
                            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                              sortOrder === 'newest'
                                ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title="Сначала новейшие публикации хроники и дипломатии"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Новейшие</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSortOrder('popular')}
                            className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                              sortOrder === 'popular'
                                ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            title="Сначала популярные по просмотрам"
                          >
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Популярные</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="news-grid">
                      {regularNews.map((article) => (
                        <NewsCard
                          key={article.id}
                          article={article}
                          onRead={(a) => setReadingArticle(a)}
                          onEdit={(a) => handleEditArticle(a)}
                          onDelete={(id) => handleDeleteArticle(id)}
                          onToggleUrgency={handleToggleUrgency}
                          onTogglePin={handleTogglePin}
                          featured={false}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar Column (4 cols on large screens) */}
          <div className="newspaper-rail">
            <RPWorldSidebar
              countries={countries}
              articles={news}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedCountry={selectedCountry}
              onSelectCountry={setSelectedCountry}
              onOpenAddNews={() => {
                setEditingArticle(null);
                setIsAddModalOpen(true);
              }}
              onOpenCountriesModal={() => setIsCountriesModalOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="newspaper-footer mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-red-950 text-red-400 border border-red-900/50">
              <Newspaper className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold font-serif text-slate-200">МАППЕРСКАЯ ПРАВДА</span>
              <p className="text-[11px] text-slate-500">
                РП-проект «Новый маппер ворлд, кто не верит? Я не верю!»
              </p>
            </div>
          </div>

          <div className="text-center md:text-right text-[11px] text-slate-400 space-y-0.5">
            <p>
              Все права на отыгрыш принадлежат участникам и государствам мира РП.
            </p>
            <p className="text-slate-600">
              Сайт настроен для регулярного добавления новых выпусков и сохранения истории.
            </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {readingArticle && (
        <ArticleModal
          article={readingArticle}
          onClose={() => setReadingArticle(null)}
          onEdit={(a) => {
            setReadingArticle(null);
            handleEditArticle(a);
          }}
          onAddUpdate={handleAddArticleUpdate}
          onDeleteUpdate={handleDeleteArticleUpdate}
          onAddComment={handleAddArticleComment}
          onDeleteComment={handleDeleteArticleComment}
          onToggleUrgency={handleToggleUrgency}
          onTogglePin={handleTogglePin}
        />
      )}

      {isAddModalOpen && (
        <AddNewsModal
          isOpen={isAddModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingArticle(null);
          }}
          onSave={handleSaveArticle}
          initialArticle={editingArticle}
          existingCountries={existingCountryNames}
        />
      )}

      {isCountriesModalOpen && (
        <CountriesRegistryModal
          isOpen={isCountriesModalOpen}
          onClose={() => setIsCountriesModalOpen(false)}
          countries={countries}
          onSaveCountry={handleSaveCountry}
          onDeleteCountry={handleDeleteCountry}
          onFilterByCountry={(c) => setSelectedCountry(c)}
        />
      )}

      {isExportModalOpen && (
        <ExportImportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          news={news}
          countries={countries}
          onImportData={handleImportData}
        />
      )}
    </div>
  );
}
