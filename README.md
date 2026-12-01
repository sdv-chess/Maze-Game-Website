# Deep Delve 🌀

*A maze you carry with you.*

Deep Delve is a browser-based maze game with no backtracking — you get a limited budget of hints and "unwinds" to escape dead ends, and once you reach the torch, your run is saved to your account for good. Built as a single-page app in vanilla HTML/CSS/JS, with [Supabase](https://supabase.com) handling accounts, progress and sync.

**[▶ Play Deep Delve](https://sdv-chess.github.io/Maze-Game-Website/)**

---

## Features

### Playing
- **Procedurally generated mazes** — a new layout every run, in Small, Medium or Large presets, or a fully Custom size (5–300 cells per side, with your own hint, unwind and time-limit settings)
- **No-backtrack gameplay** — walk into a dead end and the run is over, unless you spend one of your limited **Unwinds** (step back one cell) or use a **Peek** (briefly reveals the way forward). Budgets scale with maze size
- **Sprint & Marathon** — an 8×8 maze against a 1:00 clock, or a sprawling 60×60 grind. Small mazes also run on a 2:30 limit
- **Level Mode** — an endless staircase of mazes that grows wider, taller and tougher every level (difficulty tops out at level 250), with Prev/Next stepping and jump-to-level navigation
- **Daily Maze** — one shared maze per day, seeded from the date so everyone gets the same layout, with a **leaderboard** of today's fastest signed-in solvers (ranked by time, then moves) and evolving **Champion crowns** for winning daily titles
- **Braided paths & collectibles** — optional extras that make dead ends less punishing: braiding opens some dead ends into loops, while collectibles add unwind crystals, blink charges and anchors, plus — with fog of war on — torches, lanterns, compass shards and trapper's kits, and occasionally a key-and-gate pair that blocks the route to the exit until you fetch its key
- **Fog of war** — optional setting that only lights the cave near your character, leaving the rest dark until explored (with a mini-map)
- **Controls for everywhere** — arrow keys / WASD, on-screen arrows, or swipe anywhere on the maze; pause, restart and new-maze actions; light and dark modes

### Streaks, tokens & the Shop
- **🔥 Streak flame** — solve at least one maze a day, in any mode, to keep your flame lit and your streak growing. Just playing without finishing doesn't count. The flame sits in the header of every screen and turns grey if you haven't solved a maze yet today
- **❄️ Streak freezes** — you start with 3. Each fully missed day uses one automatically so your streak survives; with none left, the streak resets
- **Flame evolution** — every 10 days the flame changes colour: Ember → Gilded → Verdant → Glacial → Azure → Amethyst → Nebula → Starfire → Prismatic (animated rainbow at 80+ days)
- **🪙 Tokens & Shop** — everyone starts with 10 tokens. Spend them on extra Peeks (1), Unwinds (1) and Streak Freezes (3)
- **🎒 Stash** — bought peeks and unwinds are banked; draw as many as you want into the maze you're playing from the stash panel on the game screen, and the rest stay banked

### Multiplayer & social
- **Live races** — host a room code or join one; everyone solves the exact same maze at once and you can see each other move. Host-controlled fog, braided paths and collectibles, a host "Start race" button, rematches, and a roster with live move counts
- **Chat, voice & camera** — text chat in the room, plus optional peer-to-peer voice chat and camera
- **Battle history** — a log of your past races
- **Friends** — add players by username, accept or decline requests, and race a friend straight from your friends list; requests, acceptances and race invites show up as live toasts if they're online
- **Challenge a friend** — pack your current maze (layout + settings, no progress) into a shareable link; whoever opens it drops straight into the same maze
- **Share cards** — turn any win into a card you can download as an image, copy as text, or send through your device's share sheet

### Progress & collecting
- **Accounts that sync everywhere** — sign in to save solve history (grouped by maze category), resume mazes in progress, and keep **everything** in step across the app, the website on a phone and the website on a laptop (see [Cross-device sync](#cross-device-sync))
- **Recovery email & password reset** — connect an email to your account so you can reset a forgotten password
- **Replay & practice** — step or play back any solved run, then click into the maze to practice from any point, separate from your recorded path
- **Achievements & flair** — badges across bronze, silver, gold, platinum, diamond and mythic ranks (including "Deep Completionist," which needs every Level Mode level from 1–100 solved with none skipped), each unlocking an equippable flair
- **Themes** — cosmetic cave themes: five free (Deep Delve, Sunset Dunes, Neon Arcade, Frostbite, Forest Glade), an always-free colorblind-friendly **Clear Sight**, and six that unlock in strict order as you clear Level Mode (levels 10, 25, 50, 100, 200 and 250)
- **Explorers** — play as a Fox, Cat, Human, Human (Male), Camel, Robot, Penguin or Owl, or upload your own image
- **Insights** — mazes solved, day streak, best streak, clean-solve rate, badges and themes unlocked, Level Mode progress, and best/average times per maze type
- **In-app manual** — a 13-page "How to Play" guide covering every feature, plus a Feedback form

## Cross-device sync

Everything below is saved to your account, so progress made anywhere shows up everywhere:

- solves, history, badges, flair, friends, and your in-progress maze
- your **streak, best streak and streak freezes**
- your **tokens and stash**
- your **settings**: sound, fog of war, braided paths, collectibles, race options, theme and light/dark mode

Local storage stays as a fast local copy. Changes are pushed to your account a moment after they happen, and each device pulls on sign-in, when the tab or app comes back to the foreground, and every 30 seconds. Writes are guarded by a revision number so two devices can't silently overwrite each other; if they collide, the streak keeps whichever device is furthest ahead and the best streak is always the maximum. Signing out saves your latest changes first and then clears the device's local copy, so the next person to sign in starts clean. Custom explorer images are the one thing that isn't synced.

## Tech stack

- Vanilla HTML, CSS and JavaScript — no build step, no framework
- HTML5 Canvas for maze rendering and animation
- [Supabase](https://supabase.com) for authentication, accounts, solve history, progress, friendships, leaderboards and real-time signaling
- WebRTC for peer-to-peer race syncing, voice chat and camera
- Installable as a PWA, and wrapped as an Android app with Capacitor
- Deployed via **GitHub Pages**

## Running locally

Deep Delve is a single static HTML file, so there's nothing to build:

1. Clone the repo:
   ```bash
   git clone https://github.com/sdv-chess/Maze-Game-Website.git
   cd Maze-Game-Website
   ```
2. Open `index.html` directly in a browser, or serve it locally:
   ```bash
   python3 -m http.server 8000
   ```
   then visit `http://localhost:8000`.

Account features (sign-in, saved progress, sync, badges) require a connected Supabase project. Without one, the game still works in guest mode, but progress won't be saved.

## Supabase setup

Run these once in your Supabase project's SQL editor:

| File | What it sets up |
| --- | --- |
| [`daily_leaderboard_setup.sql`](./daily_leaderboard_setup.sql) | The `daily_scores` table behind the Daily Maze leaderboard (kept apart from the private `accounts` table since a leaderboard has to read everyone's scores) |
| [`friends_setup.sql`](./friends_setup.sql) | The `friendships` table for the Friends feature (a friendship involves two players, so either side must be able to read and write it) |
| [`game_sync_setup.sql`](./game_sync_setup.sql) | The `game_state` column that syncs streak, freezes, tokens, stash and settings across devices, plus the `battle_history` column |

The Daily Champion crowns also use a small `daily_leaders` table — its definition is in a comment in `index.html` next to `CHAMPION_TIERS`. Password reset by recovery email uses an optional `login_email` column on `accounts` and a `get_login_email` function; the game falls back gracefully if they aren't set up.

> **Important:** until `game_sync_setup.sql` has been run, the game shows a message saying cloud sync isn't set up and keeps everything on the device.

## Updating the Android app

The Android app loads the hosted GitHub Pages site, so pushing a new `index.html` to GitHub updates it — no rebuild or cable needed. Fully close and reopen the app after a push (give GitHub Pages a minute or two to publish).

## Project structure

```
index.html                     # the entire app — markup, styles, game logic and in-app manual
daily_leaderboard_setup.sql    # one-time Supabase setup for the Daily Maze leaderboard
friends_setup.sql              # one-time Supabase setup for the Friends feature
game_sync_setup.sql            # one-time Supabase setup for cross-device sync
```

## Feedback

There's a feedback form built into the app (Feedback in the menu), or you can reach out directly at sairajvernekar@yahoo.com.

## License

No license has been specified yet — all rights reserved by default.