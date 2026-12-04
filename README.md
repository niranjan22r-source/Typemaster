# TypeMaster

TypeMaster is a small web app for learning touch typing, from home-row basics to speed drills. It runs as an Express server that serves a static frontend and keeps a simple shared leaderboard.

## Features

- **Guided lessons** across four tiers (Beginner, Intermediate, Advanced, Professional), with progressive unlocking.
- **Star ratings** per lesson (up to 3 stars) based on speed, with an 85% accuracy requirement to pass.
- **Speed tests** with selectable duration (30s, 60s, 120s) and text modes (common words, long words, quotes, code).
- **Live feedback** showing WPM, accuracy, elapsed/remaining time, and progress.
- **On-screen keyboard** with finger-zone coloring and next-key highlighting (can be toggled off).
- **Key sounds** with an on/off toggle.
- **Light/dark theme** toggle.
- **Progress tracking** saved in the browser (`localStorage`): session history, best/average WPM, day streak, lessons passed, and a recent-WPM chart.
- **Weak-key practice** that builds a drill from your most-missed keys.
- **Leaderboard** for posting and viewing top speed-test scores from the server.
- **PWA support** via a web manifest and service worker for installable, offline-friendly use.

## Tech stack

- **Backend:** Node.js, Express
- **Frontend:** Vanilla HTML, CSS, and JavaScript (no build step)
- **Storage:** Browser `localStorage` for personal progress; `scores.json` on the server for leaderboard scores

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) (includes npm)

### Install and run

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

To use a different port:

```bash
PORT=8080 npm start
```

## Project structure

```text
.
├── public/
│   ├── index.html      # App UI, styles, and client-side logic
│   ├── icon.svg        # App icon
│   ├── manifest.json   # PWA manifest
│   └── sw.js           # Service worker (stale-while-revalidate caching)
├── server.js           # Express server and leaderboard API
├── scores.json         # Persisted leaderboard scores
├── package.json
└── package-lock.json
```

## API

The server exposes a small leaderboard API:

- `GET /api/leaderboard` — returns the top 20 scores.
- `POST /api/score` — accepts a JSON body with `name`, `wpm`, `accuracy`, and `mode`.

Score submissions are validated and rate-limited (10 posts per minute per IP). Scores are kept in memory and written to `scores.json` in batches.

## Notes

- Personal progress (lessons, history, theme/sound preferences) is stored locally in your browser and is not synced between devices.
- The leaderboard is shared by everyone using the same server instance.
