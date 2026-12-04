const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const FILE = path.join(__dirname, 'scores.json');
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' });
  next();
});
app.use(express.json({ limit: '2kb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '7d',
  setHeaders: (res, p) => { if (/\.(html|js|json)$/.test(p)) res.set('Cache-Control', 'no-cache'); }
}));

// Scores live in memory; disk writes are batched and atomic.
let scores = [];
try { scores = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
scores.sort((a, b) => b.wpm - a.wpm);
let timer = null;
const flush = () => {
  clearTimeout(timer); timer = null;
  const tmp = FILE + '.tmp';
  fs.writeFile(tmp, JSON.stringify(scores), (e) => { if (!e) fs.rename(tmp, FILE, () => {}); });
};
const queue = () => { if (!timer) timer = setTimeout(flush, 2000); };
const quit = () => { try { fs.writeFileSync(FILE, JSON.stringify(scores)); } catch {} process.exit(); };
process.on('SIGINT', quit); process.on('SIGTERM', quit);

// Simple per-IP rate limit: 10 posts per minute.
const hits = new Map();
setInterval(() => hits.clear(), 60000).unref();

app.get('/api/leaderboard', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(scores.slice(0, 20));
});

app.post('/api/score', (req, res) => {
  const n = (hits.get(req.ip) || 0) + 1; hits.set(req.ip, n);
  if (n > 10) return res.status(429).json({ error: 'Too many requests' });
  const { name, wpm, accuracy, mode } = req.body || {};
  const w = Number(wpm), a = Number(accuracy);
  if (!(w > 0 && w < 300) || !(a >= 0 && a <= 100)) return res.status(400).json({ error: 'Invalid score' });
  scores.push({
    name: String(name || 'Anonymous').replace(/[<>]/g, '').slice(0, 16) || 'Anonymous',
    wpm: Math.round(w), accuracy: Math.round(a), mode: String(mode || 'test').slice(0, 20), date: Date.now()
  });
  scores.sort((x, y) => y.wpm - x.wpm);
  scores.length = Math.min(scores.length, 200);
  queue();
  res.json({ ok: true });
});

app.use((err, req, res, next) => res.status(400).json({ error: 'Bad request' }));
app.listen(PORT, () => console.log(`TypeMaster running at http://localhost:${PORT}`));
