import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { INITIAL_NEWS, INITIAL_COUNTRIES } from "./src/data/initialNews";
import { NewsArticle, RPCountry } from "./src/types";

interface DBData {
  news: NewsArticle[];
  countries: RPCountry[];
  lastUpdated: number;
}

const app = express();
const PORT = 3000;

// Body parser with 15mb limit to support base64 images/screenshots
app.use(express.json({ limit: "15mb" }));

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "store.json");

// Ensure data folder and storage file exist
function initStorage(): DBData {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.news) && Array.isArray(parsed.countries)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Error reading db file, reinitializing:", err);
  }

  const initialData: DBData = {
    news: INITIAL_NEWS,
    countries: INITIAL_COUNTRIES,
    lastUpdated: Date.now(),
  };
  saveStorage(initialData);
  return initialData;
}

function saveStorage(data: DBData) {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    data.lastUpdated = Date.now();
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to persist database to file:", err);
  }
}

let db = initStorage();

// API Routes
app.get("/api/status", (req, res) => {
  res.json({
    status: "ok",
    newsCount: db.news.length,
    countriesCount: db.countries.length,
    lastUpdated: db.lastUpdated,
  });
});

// GET all news
app.get("/api/news", (req, res) => {
  const sorted = [...db.news].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return (b.timestamp || 0) - (a.timestamp || 0);
  });
  res.json({
    news: sorted,
    lastUpdated: db.lastUpdated,
  });
});

// CREATE article
app.post("/api/news", (req, res) => {
  try {
    const article: NewsArticle = req.body;
    if (!article || !article.title) {
      res.status(400).json({ error: "Title is required" });
      return;
    }

    const existsIndex = db.news.findIndex((item) => item.id === article.id);
    if (existsIndex >= 0) {
      db.news[existsIndex] = article;
    } else {
      db.news.unshift(article);
    }
    saveStorage(db);
    res.status(201).json({ article, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to save article" });
  }
});

// UPDATE article
app.put("/api/news/:id", (req, res) => {
  try {
    const { id } = req.params;
    const updated: NewsArticle = req.body;
    const index = db.news.findIndex((n) => n.id === id);
    if (index >= 0) {
      db.news[index] = { ...db.news[index], ...updated, id };
      saveStorage(db);
      res.json({ article: db.news[index], lastUpdated: db.lastUpdated });
    } else {
      // create if not found
      db.news.unshift(updated);
      saveStorage(db);
      res.status(201).json({ article: updated, lastUpdated: db.lastUpdated });
    }
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to update article" });
  }
});

// ADD LIVE UPDATE / ХРОНИКА к новости
app.post("/api/news/:id/updates", (req, res) => {
  try {
    const { id } = req.params;
    const { time, text, title } = req.body;
    if (!text) {
      res.status(400).json({ error: "Text is required for update" });
      return;
    }
    const index = db.news.findIndex((n) => n.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Article not found" });
      return;
    }

    const newUpdate = {
      id: `upd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: time || new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      title: title || undefined,
      text,
      timestamp: Date.now(),
    };

    const targetArticle = db.news[index];
    const currentUpdates = targetArticle.updates || [];
    targetArticle.updates = [newUpdate, ...currentUpdates];
    db.news[index] = targetArticle;
    saveStorage(db);

    res.status(201).json({ article: targetArticle, update: newUpdate, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to add update" });
  }
});

// DELETE LIVE UPDATE / ХРОНИКА
app.delete("/api/news/:id/updates/:updateId", (req, res) => {
  try {
    const { id, updateId } = req.params;
    const index = db.news.findIndex((n) => n.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Article not found" });
      return;
    }
    const targetArticle = db.news[index];
    targetArticle.updates = (targetArticle.updates || []).filter((u) => u.id !== updateId);
    db.news[index] = targetArticle;
    saveStorage(db);
    res.json({ article: targetArticle, success: true, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to delete update" });
  }
});

// ADD COMMENT
app.post("/api/news/:id/comments", (req, res) => {
  try {
    const { id } = req.params;
    const { author, text, role, flagEmoji } = req.body;
    if (!text || !text.trim()) {
      res.status(400).json({ error: "Comment text is required" });
      return;
    }
    const index = db.news.findIndex((n) => n.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Article not found" });
      return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    const dateStr = `Сегодня, ${timeStr}`;

    const newComment = {
      id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: (author && author.trim()) || "Игрок РП",
      role: role ? role.trim() : undefined,
      text: text.trim(),
      date: dateStr,
      timestamp: Date.now(),
      flagEmoji: flagEmoji || undefined,
    };

    const targetArticle = db.news[index];
    const currentComments = targetArticle.comments || [];
    targetArticle.comments = [...currentComments, newComment];
    db.news[index] = targetArticle;
    saveStorage(db);

    res.status(201).json({ article: targetArticle, comment: newComment, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to add comment" });
  }
});

// DELETE COMMENT
app.delete("/api/news/:id/comments/:commentId", (req, res) => {
  try {
    const { id, commentId } = req.params;
    const index = db.news.findIndex((n) => n.id === id);
    if (index === -1) {
      res.status(404).json({ error: "Article not found" });
      return;
    }
    const targetArticle = db.news[index];
    targetArticle.comments = (targetArticle.comments || []).filter((c) => c.id !== commentId);
    db.news[index] = targetArticle;
    saveStorage(db);
    res.json({ article: targetArticle, success: true, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to delete comment" });
  }
});

// DELETE article
app.delete("/api/news/:id", (req, res) => {
  try {
    const { id } = req.params;
    db.news = db.news.filter((item) => item.id !== id);
    saveStorage(db);
    res.json({ success: true, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to delete article" });
  }
});

// COUNTRIES
app.get("/api/countries", (req, res) => {
  res.json({
    countries: db.countries,
    lastUpdated: db.lastUpdated,
  });
});

app.post("/api/countries", (req, res) => {
  try {
    const country: RPCountry = req.body;
    if (!country || !country.name) {
      res.status(400).json({ error: "Country name is required" });
      return;
    }
    const index = db.countries.findIndex((c) => c.id === country.id);
    if (index >= 0) {
      db.countries[index] = country;
    } else {
      db.countries.push(country);
    }
    saveStorage(db);
    res.status(201).json({ country, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to save country" });
  }
});

app.put("/api/countries/:id", (req, res) => {
  try {
    const { id } = req.params;
    const updated: RPCountry = req.body;
    const index = db.countries.findIndex((c) => c.id === id);
    if (index >= 0) {
      db.countries[index] = { ...db.countries[index], ...updated, id };
      saveStorage(db);
      res.json({ country: db.countries[index], lastUpdated: db.lastUpdated });
    } else {
      db.countries.push(updated);
      saveStorage(db);
      res.status(201).json({ country: updated, lastUpdated: db.lastUpdated });
    }
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to update country" });
  }
});

app.delete("/api/countries/:id", (req, res) => {
  try {
    const { id } = req.params;
    db.countries = db.countries.filter((c) => c.id !== id);
    saveStorage(db);
    res.json({ success: true, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to delete country" });
  }
});

// BULK SYNC / IMPORT
app.post("/api/sync", (req, res) => {
  try {
    const { news, countries } = req.body;
    if (Array.isArray(news)) {
      db.news = news;
    }
    if (Array.isArray(countries)) {
      db.countries = countries;
    }
    saveStorage(db);
    res.json({ success: true, lastUpdated: db.lastUpdated, news: db.news, countries: db.countries });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to sync" });
  }
});

// RESET to defaults
app.post("/api/reset", (req, res) => {
  try {
    db.news = [...INITIAL_NEWS];
    db.countries = [...INITIAL_COUNTRIES];
    saveStorage(db);
    res.json({ success: true, news: db.news, countries: db.countries, lastUpdated: db.lastUpdated });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "Failed to reset" });
  }
});

// VITE OR STATIC SERVING
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
