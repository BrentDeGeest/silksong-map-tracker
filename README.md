# Silksong Map Tracker

An unofficial companion app for the game *Hollow Knight: Silksong*: an interactive map that helps players find every item, boss and shortcut, and track what they've already collected. It runs in the browser on PC and as an Android app, fully offline.

I built it for friends who play together, including a parent playing with their young child, so every text is written for people who don't usually play games.

<p>
  <img src="docs/screenshots/map.jpg" alt="Map view with pins and search" width="260">
  <img src="docs/screenshots/menu.jpg" alt="Main menu with version history" width="260">
</p>

**Try it:** [download the Android app or open the web version](https://github.com/BrentDeGeest/Silksong-Tracker-Releases/releases) (44+ releases).

> Fan project, not affiliated with Team Cherry. This public repository contains the code and data only: the game's map and artwork are not included, so the app will show empty images if you run it from this copy.

## Features

- Interactive map with pins for collectibles, bosses, benches, levers, breakable walls and one-way doors.
- Plain-language cards for every pin: when you can get it, how to get there, and why it matters.
- Progress tracking per area, stored locally on the device (no account, no server).
- Search, filters, "what can I get now" suggestions and a built-in helper.
- Several visual styles, with an option to turn moving effects off.
- In-app update check, "what's new" pop-ups with screenshots, and a bug-report form.

## How it's built

| Part | Technology |
|---|---|
| App | Plain HTML, CSS and JavaScript (no framework), service worker for offline use |
| Android | Capacitor wraps the web app as an APK |
| Releases | GitHub Actions: every push builds the APK; a publish run picks the next version number, signs it and releases it, and the app offers the update |
| Data | Areas, items, routes and tips as JavaScript data files |
| Tools | Node and Python scripts to check the data (broken links, missing text) and to align pins with the map using OpenCV image matching |

## Run it locally

```bash
npx serve www        # or any static file server, then open the printed address
```

Android build: see [TESTING.md](TESTING.md). Requires Node.js 22+, Android Studio and Java 21.

## How I worked

I directed AI coding agents (Claude Code) to write most of the code, and focused on what to build, writing the rules for the texts, testing every release on my own phone and fixing bugs that friends reported through the in-app form.

## License

Code: [MIT](LICENSE). *Hollow Knight: Silksong* and its artwork belong to Team Cherry.
