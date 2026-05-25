# CodeQuest — Realm of the Cascade

A gamified web app that teaches **HTML & CSS** through a fantasy RPG. Learners write
**real code** to clear quests, watch it render live, and earn XP, coins, and unlockable
gear (robes, weapons, hats) that visibly equip onto their hero — in the spirit of
*Flexbox Froggy*, but as an adventure with progression and loot.

Built for the **CSC 422 — Software Project Management** project.

---

## Table of contents
1. [What it is](#what-it-is)
2. [Features](#features)
3. [File structure](#file-structure)
4. [Running it](#running-it)
5. [Installing as a mobile app (PWA)](#installing-as-a-mobile-app-pwa)
6. [How the game works](#how-the-game-works)
7. [How validation works](#how-validation-works)
8. [Adding quests and gear](#adding-quests-and-gear)
9. [Saving & resetting progress](#saving--resetting-progress)
10. [Tech stack](#tech-stack)
11. [Known limitations & roadmap](#known-limitations--roadmap)

---

## What it is
CodeQuest is a **client-side** single-page web app — no backend, no build step, no
frameworks. It runs entirely in the browser using vanilla HTML, CSS, and JavaScript.
Everything (quests, scoring, inventory, save data) lives on the device.

The story: the *Realm of the Cascade* has fallen to **Chaos Markup**. The player is a
coder-mage who restores order one quest at a time by writing the correct HTML/CSS.

---

## Features
- **12 quests across 3 acts** — Act I *Markup Caves* (HTML), Act II *Color Crypts* (CSS
  basics), Act III *Flex Dungeon* (Flexbox), ending in a boss gate.
- **Live code editor + preview** — type code, see it render instantly in a sandboxed frame.
- **Automatic validation** — each quest checks the rendered result and gives pass/fail
  feedback in-character.
- **Progression** — XP, coin economy, hero levels (Apprentice → Mage → Sorcerer → Archmage).
- **Boosters** — Hint Scroll (show the hint), Reveal Rune (auto-fill the solution),
  Double Coins (2× next reward).
- **Loot & equipment** — unlock and equip 13 gear items; a layered **SVG avatar** updates
  to show your robe, weapon, and hat.
- **Shop** — spend coins on gear and boosters.
- **Quest Map** — jump between unlocked quests; replay cleared ones.
- **Persistence** — progress saved locally between sessions.
- **Installable PWA** — works offline and can be added to a phone home screen.

---

## File structure
```
CodeQuest/
├── index.html            # Markup & app shell; links the CSS/JS and registers the SW
├── manifest.json         # PWA metadata (name, icons, colors, display mode)
├── service-worker.js     # Offline caching of the app shell
├── README.md             # This file
├── css/
│   └── styles.css         # All styling + responsive/mobile + PWA tweaks
├── js/
│   ├── data.js            # Game DATA: gear catalog, avatar SVG art, BASE styles, LEVELS
│   └── game.js            # ENGINE: state, rendering, economy, modals, events, boot
└── assets/
    ├── icon-192.png       # App icon (Android/home screen)
    ├── icon-512.png       # App icon (large)
    └── icon-maskable-512.png  # Maskable icon (adaptive shapes)
```

**Why two JS files?** `data.js` is the *content* (what the game contains) and `game.js`
is the *logic* (how it behaves). They are plain classic scripts loaded in order, so the
constants in `data.js` (e.g. `LEVELS`, `OUTFITS`, `avatarSVG`) are visible to `game.js`.
To add or edit content you almost always only touch `data.js`.

---

## Running it

### Quickest (no install)
Double-click **`index.html`** to open it in any modern browser. The full game works this
way. *(Service-worker/offline-install features are disabled on `file://` — see below.)*

### Recommended (local server — enables PWA install/offline)
From inside the `CodeQuest/` folder:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000

# …or Node
npx serve .
```

### Hosting it online (free options)
Because it's static, you can drop the folder on any static host:
- **GitHub Pages** — push the folder to a repo, enable Pages.
- **Netlify / Vercel** — drag-and-drop the folder.
Any of these serve over HTTPS, which is required for installing it as a mobile app.

---

## Installing as a mobile app (PWA)
Once the app is served over **http(s)** (localhost or a host — *not* `file://`):

- **Android (Chrome):** open the URL → menu (⋮) → **Add to Home screen / Install app**.
- **iOS (Safari):** open the URL → **Share** → **Add to Home Screen**.
- **Desktop (Chrome/Edge):** an **install icon** appears in the address bar.

After installing, it launches full-screen with its own icon and works **offline** (the
service worker caches the app shell on first load).

---

## How the game works
1. The player names their hero on the intro screen and begins.
2. Each quest shows a **story**, a **task**, and reward chips (coins/XP/loot).
3. The player writes code in the **Spellforge** editor; the preview updates live.
4. **✨ Cast Spell** runs the quest's validator:
   - **Pass** → coins + XP awarded, confetti, possible loot, level-ups; quest marked cleared.
   - **Fail** → an in-character hint about what's still wrong (the panel shakes).
5. Coins are spent in the **Shop**; gear is equipped in the **Armory**; the **Map** lets
   players move between quests.

State machine per quest: `Story → write Code → Cast → (Pass → Reward | Fail → retry)`.

---

## How validation works
This is the core engine and the most important part to understand.

- The editor's code is injected into a **sandboxed `<iframe>`** (`sandbox="allow-same-origin"`,
  no script execution) together with a shared `BASE` stylesheet and a per-level scaffold.
- For **CSS quests**, the scene HTML is fixed and the player's CSS is appended.
- For **HTML quests**, the player's markup is inserted into a styled scene.
- After the iframe loads, the level's **`check(doc, win)`** function inspects the *rendered
  result* — not the text of the code. It uses:
  - `document.querySelector(...)` / `querySelectorAll(...)` for **structure** (HTML quests), and
  - `window.getComputedStyle(el)` for **applied styles** (CSS quests).

This means many correct answers pass (e.g. `red`, `#f00`, and `crimson` all satisfy a
"make it red" check), exactly like *Flexbox Froggy* validates against computed properties.

Example (the "Ignite the Torch" CSS quest):
```js
check: (d, w) => {
  const e = d.querySelector(".torch");
  const c = num(w.getComputedStyle(e).backgroundColor); // -> [r,g,b]
  return (c[0] > 170 && c[1] < 100 && c[2] < 100)
    ? ok("The torch blazes crimson!")
    : no("Still cold — make the background red.");
}
```

---

## Adding quests and gear
Everything content-related lives in **`js/data.js`**.

### Add a new quest
Append an object to the `LEVELS` array:
```js
{
  id: "l13",                       // unique id (used for save data)
  act: "Act IV — The Grid Keep",   // grouping shown on the Map
  lang: "css",                     // "css" or "html"
  title: "Raise the Ramparts",
  story: "Narrative shown to the player…",
  task: "Instruction (HTML allowed, e.g. <code>display: grid</code>).",

  // CSS quests: a fixed scene + optional scaffold CSS
  scene: `<div class="wall">🧱</div>`,
  scaffoldCSS: ``,                 // extra CSS applied before the player's code
  // HTML quests instead use: sceneBefore / sceneAfter wrapping the player's markup

  starter: `.wall {\n  \n}`,       // code prefilled in the editor
  hint: "Try display: grid;",
  solution: `.wall {\n  display: grid;\n}`,
  reward: { coins: 30, xp: 50, loot: "some_item_id" },  // loot optional

  check: (d, w) => {
    const e = d.querySelector(".wall");
    return w.getComputedStyle(e).display === "grid"
      ? ok("The ramparts rise!")
      : no("Use display: grid.");
  }
}
```
If your scene needs new base styles, add them to the `BASE` string.

### Add a new gear item
Add an entry to `OUTFITS`, `WEAPONS`, or `HATS`:
```js
armor_frost: { name: "Frostplate", type: "outfit", rar: RAR.epic, cost: 250,
               robe: "#5fa8ff", trim: "#dbeeff", aura: "#9fd0ff" }
```
- `cost: 0` means it's a default/starter item.
- A non-zero `cost` makes it appear in the **Shop**.
- Reference its `id` in a quest's `reward.loot` to make it a **loot drop**.
- Weapons/hats also need a small SVG drawn in `weaponSVG()` / `hatSVG()` (optional — they
  fall back to defaults if omitted).

---

## Saving & resetting progress
- Progress is stored in `localStorage` under the key **`codequest_v1`**.
- To reset: clear site data in the browser, or run `localStorage.removeItem("codequest_v1")`
  in the console and refresh.
- In **Incognito/Private** mode or on `file://` where storage is blocked, the game still
  runs but won't persist between reloads.

---

## Tech stack
| Layer            | Technology                                             |
|------------------|--------------------------------------------------------|
| Structure        | HTML5                                                  |
| Styling          | CSS3 (variables, grid/flex, animations), Google Fonts  |
| Logic            | Vanilla JavaScript (ES6) — no frameworks               |
| Avatar art       | Inline parametric SVG                                   |
| Validation       | Sandboxed `<iframe>` + `getComputedStyle` / DOM queries|
| Persistence      | `localStorage`                                         |
| Mobile / install | PWA — Web App Manifest + Service Worker                |
| Tooling (project)| Git/GitHub, Figma, Jira/Trello                         |

No dependencies, no build step. Total app weight is a few small files.

---

## Known limitations & roadmap
**Current limitations**
- Single-player, single-device (no accounts or cloud sync).
- The hero must add `display: flex` itself in flex quests; checks are intentionally lenient.
- Fancy fonts load from Google Fonts; offline they fall back to a system serif.

**Planned next**
- **Act IV — JavaScript** and a **CSS Grid** act.
- Editor upgrades: syntax highlighting and line numbers (e.g. CodeMirror).
- Optional backend so instructors can author quests and track learners.
- Sound effects, daily streaks, and leaderboards.

---

*CodeQuest — Realm of the Cascade · CSC 422 Software Project Management.*
