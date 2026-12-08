<div align="center">

# Warframe Checklist

**A live overview of the Origin System and a tracker for your Warframe progress – in one fast static app.**

[![Deploy](https://github.com/VoLdik19/WarframeChecklist/actions/workflows/deploy.yml/badge.svg)](https://github.com/VoLdik19/WarframeChecklist/actions/workflows/deploy.yml)
![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-auth%20%2B%20sync-3FCF8E?logo=supabase&logoColor=white)

[**▶ Open the app**](https://voldik19.github.io/WarframeChecklist/) · [Deployment](DEPLOY.md) · [Decisions](decisions.md)

</div>

---

## ✨ Features

| | |
|---|---|
| 📊 **Progress hub** | Completion of every tracker on the overview, a "closest to done" strip and one-click links to what you are missing |
| 🌍 **World overview** | Day/night and other cycles (Cetus, Vallis, Cambion, Earth, Zariman, Duviri) with live countdowns, Sortie, Archon Hunt, Void Fissures, Nightwave, Steel Path |
| 🛒 **Baro & Varzia** | Their current stock with a gold dot on everything you don't have yet (for a Relic: it drops a part you still need); Prime Resurgence shows just the prime items and their Relics, owned ones struck through |
| 🏷️ **Sales** | Darvo's deal and active Market sales |
| 🔱 **Prime parts** | Every prime part tracked separately (click anywhere on the row), tabs Warframes / Primary / Secondary / Melee / Archwing / Companions, counters for parts needed ×2, ducats, vaulted status, the Relics each part drops from |
| 🪙 **Crafted & ducats** | Mark an item as *Crafted* and keep counting extra dropped parts – the surplus is added up as ducats for Baro; filter *Crafted / Not crafted / Ducats* |
| 🎖️ **Mastery** | Every masterable Codex item by category, plus Star Chart, Junctions, Railjack / Drifter Intrinsics and Plexus – with an estimated Mastery Rank |
| 🧬 **Helminth** | Helminth's own abilities and every subsumed Warframe in two collapsible groups, so the total matches the in-game ability count |
| 💎 **Special mods** | Nightmare, Silver Grove Specters, Orokin Vault (Corrupted), Eidolon, Arbitration, Primed, Galvanized, Archon, Amalgam – with drop chances, Baro Ki'Teer prices, last visit and shop costs; finished groups move to the end |
| 🚀 **Landing Craft** | Foundry parts of every Landing Craft and the Air Support ability each one unlocks |
| 📝 **Notes** | A free notepad for anything the checklist does not cover, saved and synced like the rest |
| ☁️ **Sync** | Sign in with **Discord** or e-mail; without an account everything is stored locally in the browser |
| 🔗 **Sharing** | A read-only link to your progress (notes stay private) – create or revoke it on the Account page |
| 💾 **Backup** | Download all progress as a file and import it on another browser or device |
| 🌗 **Settings** | Czech / English, light / dark theme (or follow the system) |
| ℹ️ **Wiki** | Every item and mod links to its page on the Warframe wiki |

Search, sorting and an *All / Missing / Done* filter everywhere, fully responsive (bottom navigation on mobile).

## ⚡ Quick start

```bash
npm install
npm run dev        # http://localhost:5173 (data from @wfcd/items is generated automatically)
```

| Command | |
|---|---|
| `npm run dev` | development server |
| `npm run build` | data + static site into `build/` |
| `npm run data` | regenerate `static/data/*.json` only |
| `npm run check` | type check (`svelte-check`) |

### Configuration (`.env`, optional)

| Variable | Description |
|---|---|
| `PUBLIC_SUPABASE_URL` | Supabase project URL |
| `PUBLIC_SUPABASE_ANON_KEY` | public anon / publishable key |
| `PUBLIC_WF_PLATFORM` | `pc` (default), `ps4`, `xb1`, `swi` |

Without Supabase the app runs in local mode. Step-by-step database, Discord login and deployment setup → **[DEPLOY.md](DEPLOY.md)** (in Czech).

## 🧱 How it works

```
Warframe Status API ──► worldstate (live, every minute)
@wfcd/items ──► scripts/build-data.mjs ──► static/data/*.json (only the fields that are used)
Supabase ◄──► progress (RLS, everyone sees only their own; share links via an RPC)   |   localStorage when signed out
```

- **Static site** – SvelteKit `adapter-static`, no server; hosted on GitHub Pages (auto-deploy from `main` + a weekly rebuild for new game data).
- **Data built locally** – the official `@wfcd/items` package never reaches the browser; the build script keeps only what the app displays.
- **Light images** – icons are downloaded resized to the display size and pixel density (WebP, `srcset`), not at full resolution.
- **Lazy loading** – the Supabase SDK is not downloaded in local mode, the trader item index only while Baro or Varzia is in a relay.

<details>
<summary><b>Project structure</b></summary>

```
scripts/            data build from @wfcd/items + curated config (Helminth, mod groups)
supabase/           SQL migrations (user_progress + RLS, share_links + get_shared_progress)
src/lib/
  types/            domain types
  services/         I/O – Warframe API, data, Supabase, progress repositories
  stores/           reactive state (Svelte 5 runes)
  domain/           rules – prime sets and ducats, mastery rank, trader stock, Helminth, summaries
  i18n/             Czech and English dictionaries
  components/
    ui/             atomic, domain-agnostic components
    tracker/        reusable tracker building blocks
    worldstate/ primes/ helminth/ mods/ account/ layout/
src/routes/         pages (/, /primes, /mastery, /helminth, /mods, /landing-craft, /notes, /account, /share)
```

</details>

## 🙏 Data and credits

- [Warframe Status API](https://docs.warframestat.us) and [@wfcd/items](https://github.com/WFCD/warframe-items) by the **WFCD** community
- Images from the WFCD CDN, resized via [wsrv.nl](https://wsrv.nl)

<sub>Unofficial fan project. Warframe and related content © Digital Extremes Ltd.; this project is not affiliated with them.</sub>
