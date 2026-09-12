import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { NewsArticle, RPCountry, ArticleUpdate, ArticleComment } from './types';
import { INITIAL_NEWS, INITIAL_COUNTRIES } from './data/initialNews';

const STORAGE_KEY_NEWS = 'mapperskaya_pravda_news_v1';
const STORAGE_KEY_COUNTRIES = 'mapperskaya_pravda_countries_v1';

// Clean document helper to avoid Firestore 'undefined' errors
function sanitizeForFirestore(obj: any): any {
  if (obj === null || obj === undefined) return null;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore);
  }
  if (typeof obj === 'object') {
    const res: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        res[key] = sanitizeForFirestore(value);
      }
    }
    return res;
  }
  return obj;
}

// REALTIME SUBSCRIBER FOR ALL DEVICES: NEWS
export function subscribeToNews(
  onData: (news: NewsArticle[]) => void,
  onError?: (err: any) => void
): () => void {
  const newsCol = collection(db, 'news');
  
  const unsubscribe = onSnapshot(
    newsCol,
    async (snapshot) => {
      if (snapshot.empty) {
        // If Firestore is completely empty on first launch, seed with INITIAL_NEWS
        try {
          console.log('Seeding initial news to Firestore...');
          const batch = writeBatch(db);
          for (const item of INITIAL_NEWS) {
            const dRef = doc(db, 'news', item.id);
            batch.set(dRef, sanitizeForFirestore({ ...item, updatedAt: Date.now() }));
          }
          await batch.commit();
        } catch (e) {
          console.warn('Could not auto-seed news to Firestore:', e);
        }
        return;
      }

      const items: NewsArticle[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as NewsArticle);
      });

      // Sort: pinned first, then by newest date / timestamp descending
      items.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        const timeA = a.timestamp || 0;
        const timeB = b.timestamp || 0;
        return timeB - timeA;
      });

      // Cache locally
      try {
        localStorage.setItem(STORAGE_KEY_NEWS, JSON.stringify(items));
      } catch {}

      onData(items);
    },
    (err) => {
      console.error('Firestore news subscription error:', err);
      // Fallback from local storage or server
      fetchNewsFallback().then((cached) => onData(cached));
      if (onError) onError(err);
    }
  );

  return unsubscribe;
}

// REALTIME SUBSCRIBER FOR ALL DEVICES: COUNTRIES
export function subscribeToCountries(
  onData: (countries: RPCountry[]) => void,
  onError?: (err: any) => void
): () => void {
  const countriesCol = collection(db, 'countries');

  const unsubscribe = onSnapshot(
    countriesCol,
    async (snapshot) => {
      if (snapshot.empty) {
        // Seed INITIAL_COUNTRIES
        try {
          console.log('Seeding initial countries to Firestore...');
          const batch = writeBatch(db);
          for (const c of INITIAL_COUNTRIES) {
            const dRef = doc(db, 'countries', c.id);
            batch.set(dRef, sanitizeForFirestore({ ...c, updatedAt: Date.now() }));
          }
          await batch.commit();
        } catch (e) {
          console.warn('Could not auto-seed countries to Firestore:', e);
        }
        return;
      }

      const items: RPCountry[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as RPCountry);
      });

      try {
        localStorage.setItem(STORAGE_KEY_COUNTRIES, JSON.stringify(items));
      } catch {}

      onData(items);
    },
    (err) => {
      console.error('Firestore countries subscription error:', err);
      fetchCountriesFallback().then((cached) => onData(cached));
      if (onError) onError(err);
    }
  );

  return unsubscribe;
}

// SAVE ARTICLE (Instant sync to Cloud Firestore + mirror to local server)
export async function saveArticleToServer(article: NewsArticle): Promise<boolean> {
  try {
    const dRef = doc(db, 'news', article.id);
    await setDoc(dRef, sanitizeForFirestore({
      ...article,
      updatedAt: Date.now(),
    }), { merge: true });

    // Also mirror to local express server
    fetch(`/api/news/${encodeURIComponent(article.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(article),
    }).catch(() => {});

    return true;
  } catch (err) {
    console.error('Failed to save article to Firestore:', err);
    // Fallback to Express backend
    try {
      const res = await fetch(`/api/news/${encodeURIComponent(article.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(article),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

// DELETE ARTICLE (Instantly removes for ALL devices in Cloud Firestore)
export async function deleteArticleFromServer(id: string): Promise<boolean> {
  try {
    const dRef = doc(db, 'news', id);
    await deleteDoc(dRef);

    fetch(`/api/news/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    return true;
  } catch (err) {
    console.error('Failed to delete article from Firestore:', err);
    try {
      const res = await fetch(`/api/news/${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return false;
    }
  }
}

// ADD LIVE UPDATE / ХРОНИКА к новости (Syncs to all devices)
export async function addArticleUpdateToServer(
  articleId: string,
  update: { time?: string; text: string; title?: string }
): Promise<NewsArticle | null> {
  try {
    const newUpdate: ArticleUpdate = {
      id: `upd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: update.time || new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      title: update.title,
      text: update.text,
      timestamp: Date.now(),
    };

    // Get current doc from firestore
    const dRef = doc(db, 'news', articleId);
    let currentArticle: NewsArticle | null = null;
    
    // We can also call the express route or directly update Firestore
    const res = await fetch(`/api/news/${encodeURIComponent(articleId)}/updates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
    });

    if (res.ok) {
      const data = await res.json();
      currentArticle = data.article;
      if (currentArticle) {
        await setDoc(dRef, sanitizeForFirestore(currentArticle), { merge: true });
        return currentArticle;
      }
    }

    return null;
  } catch (err) {
    console.error('Failed to add article update:', err);
    return null;
  }
}

// DELETE LIVE UPDATE (Syncs to all devices)
export async function deleteArticleUpdateFromServer(
  articleId: string,
  updateId: string
): Promise<NewsArticle | null> {
  try {
    const dRef = doc(db, 'news', articleId);
    let updatedArticle: NewsArticle | null = null;

    // Express backend call
    const res = await fetch(`/api/news/${encodeURIComponent(articleId)}/updates/${encodeURIComponent(updateId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = await res.json();
      updatedArticle = data.article;
    }

    // Direct Firestore sync
    const snap = await getDoc(dRef);
    if (snap.exists()) {
      const current = snap.data() as NewsArticle;
      const filteredUpdates = (current.updates || []).filter((u) => u.id !== updateId);
      const nextArticle = { ...current, updates: filteredUpdates, updatedAt: Date.now() };
      await setDoc(dRef, sanitizeForFirestore(nextArticle), { merge: true });
      return nextArticle;
    }

    return updatedArticle;
  } catch (err) {
    console.error('Failed to delete article update:', err);
    return null;
  }
}

// ADD COMMENT TO ARTICLE (Syncs to all devices via Cloud Firestore)
export async function addArticleCommentToServer(
  articleId: string,
  comment: { author: string; text: string; role?: string; flagEmoji?: string }
): Promise<NewsArticle | null> {
  try {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const newComment: ArticleComment = {
      id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: comment.author.trim() || 'Игрок РП',
      role: comment.role ? comment.role.trim() : undefined,
      text: comment.text.trim(),
      date: `Сегодня, ${timeStr}`,
      timestamp: Date.now(),
      flagEmoji: comment.flagEmoji,
    };

    const dRef = doc(db, 'news', articleId);

    // Call express route
    fetch(`/api/news/${encodeURIComponent(articleId)}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(comment),
    }).catch(() => {});

    // Sync to Firestore
    const snap = await getDoc(dRef);
    if (snap.exists()) {
      const current = snap.data() as NewsArticle;
      const currentComments = current.comments || [];
      const updatedArticle: NewsArticle = {
        ...current,
        comments: [...currentComments, newComment],
        updatedAt: Date.now() as any,
      };
      await setDoc(dRef, sanitizeForFirestore(updatedArticle), { merge: true });
      return updatedArticle;
    }

    return null;
  } catch (err) {
    console.error('Failed to add comment:', err);
    return null;
  }
}

// DELETE COMMENT FROM ARTICLE
export async function deleteArticleCommentFromServer(
  articleId: string,
  commentId: string
): Promise<NewsArticle | null> {
  try {
    const dRef = doc(db, 'news', articleId);

    // Call Express
    fetch(`/api/news/${encodeURIComponent(articleId)}/comments/${encodeURIComponent(commentId)}`, {
      method: 'DELETE',
    }).catch(() => {});

    // Sync to Firestore
    const snap = await getDoc(dRef);
    if (snap.exists()) {
      const current = snap.data() as NewsArticle;
      const filteredComments = (current.comments || []).filter((c) => c.id !== commentId);
      const updatedArticle: NewsArticle = {
        ...current,
        comments: filteredComments,
        updatedAt: Date.now() as any,
      };
      await setDoc(dRef, sanitizeForFirestore(updatedArticle), { merge: true });
      return updatedArticle;
    }

    return null;
  } catch (err) {
    console.error('Failed to delete comment:', err);
    return null;
  }
}

// QUICK TOGGLE BREAKING / URGENCY (e.g. снять молнию)
export async function toggleArticleUrgency(
  articleId: string,
  urgency: NewsArticle['urgency']
): Promise<boolean> {
  try {
    const dRef = doc(db, 'news', articleId);
    await setDoc(dRef, { urgency, updatedAt: Date.now() }, { merge: true });

    fetch(`/api/news/${encodeURIComponent(articleId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urgency }),
    }).catch(() => {});

    return true;
  } catch (err) {
    console.error('Failed to toggle urgency:', err);
    return false;
  }
}

// QUICK TOGGLE PIN
export async function toggleArticlePin(
  articleId: string,
  isPinned: boolean
): Promise<boolean> {
  try {
    const dRef = doc(db, 'news', articleId);
    await setDoc(dRef, { isPinned, updatedAt: Date.now() }, { merge: true });

    fetch(`/api/news/${encodeURIComponent(articleId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPinned }),
    }).catch(() => {});

    return true;
  } catch (err) {
    console.error('Failed to toggle pin:', err);
    return false;
  }
}

// SAVE COUNTRY (Instant sync to all devices)
export async function saveCountryToServer(country: RPCountry): Promise<boolean> {
  try {
    const dRef = doc(db, 'countries', country.id);
    await setDoc(dRef, sanitizeForFirestore({ ...country, updatedAt: Date.now() }), { merge: true });

    fetch(`/api/countries/${encodeURIComponent(country.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(country),
    }).catch(() => {});

    return true;
  } catch (err) {
    console.error('Failed to save country to Firestore:', err);
    try {
      const res = await fetch(`/api/countries/${encodeURIComponent(country.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(country),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

// DELETE COUNTRY (Instant sync)
export async function deleteCountryFromServer(id: string): Promise<boolean> {
  try {
    const dRef = doc(db, 'countries', id);
    await deleteDoc(dRef);
    fetch(`/api/countries/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    return true;
  } catch (err) {
    console.error('Failed to delete country from Firestore:', err);
    return false;
  }
}

// RESET DATA (Reseeds Firestore with default news & countries)
export async function resetServerData(): Promise<{ news: NewsArticle[]; countries: RPCountry[] } | null> {
  try {
    // Delete all current docs in news and countries
    const newsSnap = await getDocs(collection(db, 'news'));
    const countriesSnap = await getDocs(collection(db, 'countries'));

    const batch = writeBatch(db);
    newsSnap.forEach((d) => batch.delete(d.ref));
    countriesSnap.forEach((d) => batch.delete(d.ref));

    // Seed defaults
    for (const item of INITIAL_NEWS) {
      batch.set(doc(db, 'news', item.id), sanitizeForFirestore({ ...item, updatedAt: Date.now() }));
    }
    for (const c of INITIAL_COUNTRIES) {
      batch.set(doc(db, 'countries', c.id), sanitizeForFirestore({ ...c, updatedAt: Date.now() }));
    }
    await batch.commit();

    // Also reset local backend
    await fetch('/api/reset', { method: 'POST' }).catch(() => {});

    return { news: INITIAL_NEWS, countries: INITIAL_COUNTRIES };
  } catch (err) {
    console.error('Failed to reset Firestore:', err);
    // Fallback to Express
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        return { news: data.news, countries: data.countries };
      }
    } catch {}
    return null;
  }
}

// BULK SYNC / IMPORT
export async function syncAllToServer(news: NewsArticle[], countries: RPCountry[]): Promise<boolean> {
  try {
    const batch = writeBatch(db);
    for (const item of news) {
      batch.set(doc(db, 'news', item.id), sanitizeForFirestore({ ...item, updatedAt: Date.now() }), { merge: true });
    }
    for (const c of countries) {
      batch.set(doc(db, 'countries', c.id), sanitizeForFirestore({ ...c, updatedAt: Date.now() }), { merge: true });
    }
    await batch.commit();

    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ news, countries }),
    }).catch(() => {});

    return true;
  } catch (err) {
    console.error('Failed to sync to Firestore:', err);
    return false;
  }
}

// FALLBACKS
async function fetchNewsFallback(): Promise<NewsArticle[]> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_NEWS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return INITIAL_NEWS;
}

async function fetchCountriesFallback(): Promise<RPCountry[]> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_COUNTRIES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return INITIAL_COUNTRIES;
}
