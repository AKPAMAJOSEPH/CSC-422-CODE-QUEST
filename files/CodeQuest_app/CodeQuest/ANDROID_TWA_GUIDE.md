# Turning CodeQuest into an Android App (PWABuilder / TWA)

This guide takes the existing **CodeQuest** PWA and turns it into an installable **Android
app** that opens and runs in **Android Studio** and can be published to Google Play —
using **Trusted Web Activity (TWA)**.

> **What is a TWA?** A Trusted Web Activity lets an Android app open your PWA full-screen
> using the device's Chrome engine (not a basic WebView), with no browser address bar.
> Google supports this officially for the Play Store. The catch: the app and the website
> must be proven to belong to the same owner via **Digital Asset Links**.

There are two ways to do it. **Option A (PWABuilder GUI)** is the easiest. **Option B
(Bubblewrap CLI)** gives you a project you build directly in Android Studio. Both produce
the same kind of TWA project.

---

## Before you start — prerequisites

1. **The PWA must be hosted on a public HTTPS URL.** TWA cannot wrap files on your computer
   (`file://`) — it points at a live site. (See *Step 1*.)
2. **It must pass the PWA bar:** valid `manifest.json`, a registered **service worker**,
   served over **HTTPS**, and a **Lighthouse PWA score of ~80+**. CodeQuest already ships a
   manifest, a service worker, and 192/512/maskable icons, so it qualifies once hosted.
3. **Tools (only for Option B / building locally):** Android Studio, JDK 17+, and Node.js.
4. **For publishing only:** a Google Play developer account (one-time **$25** fee).

---

## Step 1 — Host the PWA (required)

The fastest free option is **GitHub Pages**.

1. Create a GitHub repo (e.g. `codequest`) and push the **contents of the `CodeQuest/`
   folder** to it (so `index.html` sits at the repo root).
2. Repo → **Settings → Pages** → *Build and deployment* → **Deploy from a branch** →
   select `main` and `/ (root)` → **Save**.
3. After a minute you'll get a URL like:
   `https://YOURNAME.github.io/codequest/`
4. Open it on your phone and confirm the game loads and you can "Add to Home screen" —
   that proves the PWA is installable.

> Netlify or Vercel work too (drag-and-drop the folder). Any HTTPS static host is fine.

**One tweak for hosting in a sub-folder:** in `manifest.json`, relative paths (`"."`,
`assets/...`) already work under `…/codequest/`. If you host at a domain **root** instead,
they still work. No change needed for GitHub Pages.

---

## Option A — PWABuilder (GUI, easiest) ★ recommended

1. Go to **https://www.pwabuilder.com**.
2. Paste your hosted URL (e.g. `https://YOURNAME.github.io/codequest/`) and click **Start**.
   It scans your manifest/service worker and shows a report card. Fix anything flagged red
   (CodeQuest should pass; if the maskable icon is flagged, it's already included).
3. Click **Package for stores → Android → Google Play**.
4. In the options dialog set:
   - **Package ID** — a unique reverse-domain id, e.g. `com.yourgroup.codequest`
     (lowercase, no spaces; this is permanent once published).
   - **App name** — `CodeQuest`.
   - **Launcher name** — `CodeQuest`.
   - Leave signing as **"Create new"** the first time (PWABuilder generates a signing key).
5. Click **Generate / Download**. You receive a **`.zip`** containing:
   - `app-release-signed.apk` — install this on a device/emulator to test.
   - `app-release-bundle.aab` — upload **this** to Google Play.
   - **`signing.keystore`** + a `signing-key-info.txt` — **back these up safely**; you need
     the same key for every future update.
   - **`assetlinks.json`** — used in *Step 3* to remove the URL bar.
   - The full **Android Studio project source** (so you can open and customize it).

Now jump to **Step 2** (open in Android Studio) and **Step 3** (asset links).

---

## Option B — Bubblewrap (CLI, build it yourself in Android Studio)

Use this if you want to generate and build the Android Studio project locally.

```bash
# 1. Generate the Android project from your hosted manifest
npx @bubblewrap/cli init --manifest=https://YOURNAME.github.io/codequest/manifest.json
#    → it asks for app name, package id (com.yourgroup.codequest), colors, etc.
#    → on first run it offers to download the JDK and Android SDK for you.

# 2. Build a signed APK (it creates/asks for a signing key)
npx @bubblewrap/cli build
#    → outputs app-release-signed.apk (for testing) and an .aab (for Play)

# 3. (later) after you change the web app, refresh the wrapper
npx @bubblewrap/cli update
```

The folder Bubblewrap creates **is** an Android Studio project — open it as in Step 2.

---

## Step 2 — Open and run it in Android Studio

1. **Unzip** the PWABuilder download (Option A) or use the Bubblewrap project folder (Option B).
2. Android Studio → **File → Open…** → select the project folder → **OK**.
3. Let **Gradle sync** finish. If it prompts to upgrade the Android Gradle Plugin or download
   an SDK, accept it.
4. Pick a device: a connected phone (USB debugging on) or **Device Manager → create an emulator**.
5. Press **▶ Run**. The app installs and launches CodeQuest full-screen.

> On first launch before Step 3 is done, you may briefly see a Chrome URL bar at the top.
> That disappears once Digital Asset Links verify (next step).

---

## Step 3 — Digital Asset Links (removes the URL bar)

TWA only hides the browser bar when the website confirms it trusts your app.

1. Open the **`assetlinks.json`** that PWABuilder generated (or generate it from your signing
   key's **SHA-256 fingerprint**). It looks like:

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.yourgroup.codequest",
    "sha256_cert_fingerprints": ["AB:CD:EF:…:99"]
  }
}]
```

2. Put that file in your hosted site at exactly:
   ```
   https://YOURNAME.github.io/codequest/.well-known/assetlinks.json
   ```
   (Create a `.well-known` folder in your repo and commit `assetlinks.json` inside it.)
3. Reinstall/relaunch the app — the URL bar should be gone.

> If you publish to Play and use **Play App Signing**, Google re-signs your app, so add the
> **SHA-256 from the Play Console** (App integrity → App signing) to `assetlinks.json` too.

---

## Step 4 — Publish to Google Play (optional)

1. Create a Google Play **developer account** ($25 one-time).
2. Play Console → **Create app** → fill in details (name, category *Education*, etc.).
3. Upload the **`.aab`** to a testing track first (Internal testing is fastest).
4. Add the Play App Signing SHA-256 to `assetlinks.json` (see note above) and re-deploy it.
5. Complete the store listing (icon, screenshots, privacy policy) and roll out.

---

## CodeQuest-specific notes

- **Suggested package id:** `com.yourgroup.codequest` (replace `yourgroup`). Pick it once —
  it can't change after publishing.
- **Icons:** already provided (`assets/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`)
  and referenced in `manifest.json`, so PWABuilder/Bubblewrap will use them automatically.
- **Offline:** the service worker caches the app shell, so the TWA works offline after first
  launch — good for a classroom/demo setting.
- **Updating the app:** because it's a TWA, **most updates need no new APK** — just push new
  files to your hosted site and users get them instantly. You only rebuild/re-upload the
  Android package when you change the icon, name, or package settings.
- **Save data:** `localStorage` works inside the TWA exactly as in the browser.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| URL/address bar still shows | `assetlinks.json` missing, wrong package id, or wrong SHA-256. Verify it's reachable at `/.well-known/assetlinks.json` and matches your signing key (and Play signing key if published). |
| PWABuilder report card fails | Ensure the site is HTTPS, `manifest.json` loads, and the service worker registers (it only registers over http/https, not `file://`). |
| Gradle sync errors in Android Studio | Accept the AGP/SDK upgrade prompts; install the SDK platform it asks for. |
| App shows a blank screen | The hosted `start_url` is wrong/unreachable — open the URL in the phone's Chrome to confirm it loads. |
| Want App Store (iOS) too | Apple rejects PWAs as "repackaged websites." For iOS you'd wrap with Capacitor or rebuild natively; TWA is Android/Play only. |

---

## Which to choose?

- **Just need it on a phone / to demo for the project →** Option A (PWABuilder), install the
  `.apk`. Fastest.
- **Need to open & build it in Android Studio yourself →** Option A's downloaded project, or
  Option B (Bubblewrap).
- **Publishing to Google Play →** upload the `.aab`, set up asset links with the Play signing key.

*CodeQuest — Realm of the Cascade · CSC 422 Software Project Management.*
