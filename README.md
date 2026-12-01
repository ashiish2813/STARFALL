# STARFALL — Shooting Star Moments

> **Every little moment deserves to shine.**  
> *PS09 – Shooting Star Moments (Domain 03: Constellation)*

---

## 1. Project Introduction

**STARFALL** is a collaborative, real-time cosmic social experience where people share small, happy moments from their everyday lives. Each submitted moment transforms into a luminous animated shooting star that streaks across a shared night sky visible to everyone visiting the site. Visitors can explore the constellation, zoom and pan through the sky, click any star to read someone's joyful memory, send positive reactions in real time, and relive an entire day's moments in **Daily Sky Replay**.

---

## 2. Features

- **Cosmic Landing Experience**: Animated drifting starfield, ambient shooting stars, live telemetry counters (*Total Moments Shared*, *Total Stars Shining*, *Total Reactions Received*), *Featured Moment of the Day*, *Most Loved Stars*, and *Recent Shining Moments*.
- **Interactive Shared Night Sky (`/sky`)**:
  - Full-viewport interactive sky canvas with smooth pan (drag) and zoom (mouse wheel + HUD controls) plus **Reset View**.
  - Visually balanced star placement with varied sizes, cosmic tints, twinkling halos, and subtle category constellation lines.
  - Hover tooltips showing author, category, snippet, and reaction count.
  - Real-time Socket.IO synchronization: newly posted stars animate across every connected visitor's screen with shooting-star trails and instant counter updates.
  - Filter tabs (**All Moments**, **Today**, **Most Loved**, **Recent**, **Popular**), category filters, live search, and **One Random Star** discovery.
- **Share a Moment (`/share` & Modal)**:
  - Display name, 200-character happy moment with live counter and validation, optional category, optional mood, and optional location.
  - Launches a shooting star animation and broadcasts to all connected users.
- **Star Detail & Real-Time Positivity Reactions**:
  - Glassmorphism modal showing author, timestamp, category, mood, location, and live counts for **❤️ Love**, **✨ Inspiring**, **🌟 Amazing**, and **😊 Made Me Smile**.
  - Database-enforced duplicate reaction prevention (`UNIQUE(moment_id, user_id, reaction_type)`) and real-time reaction count updates.
- **Daily Sky Replay (`/replay`)** *(Competition Bonus Feature)*:
  - Animated chronological replay of all shooting stars shared on a given day (`PLAY REPLAY` / `PAUSE` / `RESTART`, `1x`/`2x` speed).
  - Synchronized moment cards appear alongside stars entering the sky.
  - Daily telemetry (*Moments Shared*, *Total Reactions*, *Most Active Category*, *Most Loved Moment*) plus date selector to browse previous days.
- **User Authentication & Profile (`/login`, `/register`, `/profile`)**:
  - Secure password hashing with `bcryptjs` and JWT authentication.
  - Guests can explore the sky and read moments; logged-in users can post stars, react, customize their profile avatar glow & bio, and manage **MY SHINING MOMENTS**.
- **About & Custom 404 Pages**: Dedicated mission/story page and cosmic 404 recovery screen.

---

## 3. Technologies Used

### Frontend
- **React.js** + **Vite** (JavaScript)
- **React Router** (`react-router-dom`)
- **Framer Motion** (animations & shooting-star transitions)
- **Lucide React** (icons)
- **Socket.IO Client** (real-time star & reaction updates)
- **HTML5 Canvas & CSS3** (glassmorphism, cosmic gradients, responsive layout)

### Backend & Database
- **Node.js** + **Express.js**
- **Socket.IO** (real-time WebSocket broadcasting)
- **SQLite** via **Better-SQLite3** (persistent storage with foreign keys & indexes)
- **bcryptjs** + **jsonwebtoken** (authentication & security)
- **dotenv** & **cors**

---

## 4. Project Structure

```text
STARFALL/
├── package.json                 # Root orchestration scripts (install:all, dev, build, db:init, db:seed)
├── .env.example                 # Root environment configuration template
├── .gitignore
├── README.md
├── START_HERE.txt               # Beginner-friendly VS Code launch guide
├── server/
│   ├── server.js                # Express + HTTP + Socket.IO entry point
│   ├── package.json
│   ├── .env.example
│   ├── database/
│   │   ├── db.js                # SQLite connection, schema creation & indexes
│   │   ├── init.js              # Standalone DB schema initialization script
│   │   └── seed.js              # Starter moments/reactions seed script (runs automatically if DB is empty)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── momentController.js
│   │   ├── reactionController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── momentRoutes.js
│   │   ├── reactionRoutes.js
│   │   └── userRoutes.js
│   └── socket/
│       └── socket.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js           # Dev proxy for /api and /socket.io -> http://localhost:5000
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles/
        │   └── index.css
        ├── services/
        │   ├── api.js
        │   └── constants.js
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── SocketContext.jsx
        │   └── ToastContext.jsx
        ├── components/
        │   ├── AnimatedCounter.jsx
        │   ├── Footer.jsx
        │   ├── MomentModal.jsx
        │   ├── Navbar.jsx
        │   ├── Navbar.css
        │   ├── ShareMomentModal.jsx
        │   ├── ShootingStarOverlay.jsx
        │   └── StarfieldBackground.jsx
        └── pages/
            ├── AboutPage.jsx
            ├── AuthPage.jsx
            ├── DailyReplayPage.jsx
            ├── ExploreSkyPage.jsx
            ├── LandingPage.jsx
            ├── NotFoundPage.jsx
            ├── ProfilePage.jsx
            └── SharePage.jsx
```

---

## 5. Prerequisites

- **Node.js** v18 or higher (tested on Node.js v24.13.0)
- **npm** v9 or higher (tested on npm 11.6.2)

---

## 6. Installation Instructions

1. Extract `STARFALL-FullStack-Project.zip` and open the `STARFALL` folder.
2. Copy `.env.example` to `server/.env` (optional for local development; recommended for custom `PORT` or `JWT_SECRET`):
   ```bash
   cp server/.env.example server/.env
   ```
3. Install all dependencies (root, server, and client):
   ```bash
   npm run install:all
   ```

---

## 7. How to Run the Backend

From the `STARFALL` root folder:
```bash
npm --prefix server run dev
```
Or for production mode:
```bash
npm --prefix server start
```
The Express + Socket.IO server runs on **http://localhost:5000** (or your configured `PORT`).

---

## 8. How to Run the Frontend

From the `STARFALL` root folder:
```bash
npm --prefix client run dev
```
The Vite React app runs on **http://localhost:5173** and automatically proxies `/api` and `/socket.io` requests to `http://localhost:5000`.

**Shortcut — Run Both Together:**
```bash
npm run dev
```

---

## 9. Database Setup

SQLite is configured automatically using `better-sqlite3` (`server/database/starfall.db`).

- **Automatic setup:** Starting the server automatically creates the `users`, `moments`, and `reactions` tables and seeds initial cosmic moments if the database is empty.
- **Manual initialization / reset:**
  ```bash
  npm run db:init
  npm run db:seed
  ```
- To reset and re-seed from scratch:
  ```bash
  node server/database/seed.js --force
  ```

---

## 10. How to Test Real-Time Functionality

1. Start both servers using `npm run dev`.
2. Open **two separate browser windows or tabs** at `http://localhost:5173/sky`.
3. Notice the live viewer indicator in the top-right navbar updates to **`2 live`**.
4. In **Tab 1**, sign up or log in, click **Share a Moment**, write a happy moment, and click **POST YOUR STAR**.
5. Immediately look at **Tab 2** (without refreshing):
   - A shooting star animation streaks across the sky and settles into the constellation.
   - A live toast notification announces the new star.
   - The total star counter updates instantaneously.
6. Click the newly appeared star in **Tab 2** and click **❤️ Love** — the reaction count updates simultaneously in both tabs!
