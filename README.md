# Break Room Blitz

Break Room Blitz is an immersive, pub‑themed trivia game built for fans of **The Office**.  Play solo, host a live match with friends or explore detailed hubs for community groups.  This rebuild modernises the codebase, cleans up the architecture and adds new features like an interactive explore tab and a simple admin panel.

## Features

* **Solo Mode** – Choose a question pack, pick how many questions you want and play at your own pace.  Your scores are stored locally and shown on a leaderboard.
* **Live Matches** – Host a real‑time trivia game with friends without any backend.  The host opens a match, invites players with a code and manages rounds.  Scores are calculated based on correctness, speed and first‑correct bonuses.
* **Community Hubs** – Dive into themed pages for Creed Thoughts, Office Addicts and The Paper.  Each hub contains trending discussions, highlights, featured members, mod info and resource links.
* **Explore Tab** – Navigate an interactive map of Dunder Mifflin’s Scranton branch, learning trivia and uncovering Easter eggs along the way.
* **Admin Panel** – Protected by a passcode, the admin screen lets you toggle question packs on/off and reset local solo scores.

## Directory Structure

The updated project lives entirely within the `BreakroomBlitz_updated` directory:

```text
BreakroomBlitz_updated/
  css/            # Shared stylesheets
  js/             # All JavaScript modules
  packs/          # List of question packs (referencing remote JSON files)
  index.html      # Home page with navigation and overview
  solo.html       # Solo play interface
  live.html       # Host/join live matches
  room.html       # Player view during live matches
  leaderboard.html# Displays local solo scores
  explore.html    # Interactive exploration of the office
  about-*.html    # Group hub pages (Creed Thoughts, Office Addicts, The Paper)
  admin.html      # Admin panel with passcode
  contact.html    # Contact information
  store.html      # Placeholder store page
  README.md       # This file
```

## Installation

Break Room Blitz is a static web application and requires no backend services.  You can run it locally in several ways:

### 1. Open directly in your browser

If you simply want to test the game, open `index.html` in your favourite modern browser.  Some browsers restrict the `fetch` API for local files, so if you encounter errors loading question packs, use a local server instead (see below).

### 2. Serve with a local web server

A lightweight way to serve the app locally is to use the [http‑server](https://www.npmjs.com/package/http-server) package:

```bash
npm install --global http-server
cd BreakroomBlitz_updated
http-server -p 8080
```

Then open `http://localhost:8080` in your browser.  This method avoids CORS issues when loading the remote question pack JSON files.

## Deployment

Because the game is 100% client‑side, deployment to production is straightforward.  Two recommended options are:

### GitHub Pages

1. Create a new repository on GitHub and copy the contents of `BreakroomBlitz_updated` into the root.
2. Commit and push the files to the `main` branch.
3. In your repository’s Settings → Pages, choose the `main` branch as the source and set the folder to `/` (root).
4. Save and wait a minute for GitHub to deploy.  Your site will be served at `https://<username>.github.io/<repo>/`.

### Netlify or Vercel

1. Sign up for a free account at Netlify or Vercel.
2. Drag and drop the `BreakroomBlitz_updated` folder into their deployment dashboard or connect your GitHub repository.
3. Both services auto‑detect static sites and will deploy immediately.  You can customise the domain name from their control panel.

## Customisation

* **Question packs** – The list of available packs is defined in `packs/index.js`.  Each entry points to a remote JSON file on GitHub.  You can add your own packs by hosting a JSON file (with an array of questions containing `prompt`, `answers` and `correctIndex` fields) and adding a new entry to the array.
* **Admin passcode** – Change the `OWNER_PASSCODE` value in `js/config.js` to secure the admin panel.  You can also override it at runtime by defining a `ADMIN_PASSCODE` global before loading `config.js`.
* **Styling** – All visual styles live in `css/styles.css`.  Feel free to adjust colours, spacing and typography to suit your preference.

## Self‑Testing

To confirm everything works as intended:

1. Launch the app locally using the instructions above.
2. Play a solo game via **Solo Play** and verify that scores are recorded on the **Leaderboard**.
3. Host a live match in one tab and join it in a second tab.  Ensure that questions open/close properly and that scores update when players answer.
4. Explore the community hubs and explore tab to check for broken links and hidden Easter eggs.
5. Log in to the **Admin** panel using your passcode and toggle pack availability or reset scores.  Verify that changes persist when reloading the page.

Enjoy testing your Scranton savvy!