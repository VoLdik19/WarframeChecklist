<div align="center">

# WFComp · Warframe Companion

**Živý přehled Origin systému a tracker tvého progressu ve Warframe – v jedné rychlé statické aplikaci.**

[![Deploy](https://github.com/VoLdik19/WarframeCompanion/actions/workflows/deploy.yml/badge.svg)](https://github.com/VoLdik19/WarframeCompanion/actions/workflows/deploy.yml)
![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-auth%20%2B%20sync-3FCF8E?logo=supabase&logoColor=white)

[**▶ Otevřít aplikaci**](https://voldik19.github.io/WarframeCompanion/) · [Nasazení](DEPLOY.md) · [Rozhodnutí](decisions.md)

</div>

---

## ✨ Co umí

| | |
|---|---|
| 🌍 **Přehled světa** | Den/noc a cykly (Cetus, Vallis, Cambion, Earth, Zariman, Duviri) s živým odpočtem, Baro Ki'Teer, Varzia, Sortie, Archon Hunt, Void Fissures, Nightwave, Steel Path |
| 🏷️ **Slevy** | Darvo deal a aktivní slevy v Marketu |
| 🔱 **Prime parts** | Každá prime součástka zvlášť, taby Warframes / Primary / Secondary / Melee / Archwing / Companions, počítadla pro díly ×2, ducaty, vaulted |
| 🎖️ **Mastery** | Všechny masterovatelné položky codexu po kategoriích |
| 🧬 **Helminth** | Subsumnuté warframy a schopnosti, které tím získáváš |
| 💎 **Speciální mody** | Nightmare, Orokin Vault (Corrupted), Acolyte, Eidolon, Arbitration, Primed, Galvanized, Archon, Umbral, Amalgam |
| ☁️ **Synchronizace** | Přihlášení přes **Discord** nebo e-mail; bez účtu se vše ukládá lokálně v prohlížeči |
| 🌗 **Nastavení** | Čeština / English, světlý / tmavý režim (nebo podle systému) |
| ℹ️ **Wiki** | U každé položky a modu odkaz na její stránku na Warframe wiki |

Hledání a filtr *Vše / Chybí / Hotovo* všude, plně responzivní (na mobilu spodní navigace).

## ⚡ Rychlý start

```bash
npm install
npm run dev        # http://localhost:5173 (data z @wfcd/items se vygenerují samy)
```

| Příkaz | |
|---|---|
| `npm run dev` | vývojový server |
| `npm run build` | data + statický web do `build/` |
| `npm run data` | jen přegeneruje `static/data/*.json` |
| `npm run check` | typová kontrola (`svelte-check`) |

### Konfigurace (`.env`, volitelné)

| Proměnná | Popis |
|---|---|
| `PUBLIC_SUPABASE_URL` | URL Supabase projektu |
| `PUBLIC_SUPABASE_ANON_KEY` | veřejný anon / publishable klíč |
| `PUBLIC_WF_PLATFORM` | `pc` (výchozí), `ps4`, `xb1`, `swi` |

Bez Supabase běží aplikace v lokálním režimu. Nastavení databáze, Discord loginu a nasazení krok za krokem → **[DEPLOY.md](DEPLOY.md)**.

## 🧱 Jak to funguje

```
Warframe Status API ──► worldstate (živě, každou minutu)
@wfcd/items ──► scripts/build-data.mjs ──► static/data/*.json (~240 kB, jen potřebná pole)
Supabase ◄──► progress (RLS, každý vidí jen svoje)   |   localStorage bez přihlášení
```

- **Statický web** – SvelteKit `adapter-static`, žádný server; hostuje se na GitHub Pages (auto-deploy z `main` + týdenní rebuild kvůli novým datům).
- **Lokální build dat** – oficiální balíček `@wfcd/items` se do prohlížeče nedostane, z build skriptu jde jen to, co aplikace zobrazuje.
- **Lehké obrázky** – ikony se stahují zmenšené podle velikosti a hustoty pixelů displeje (WebP, `srcset`), ne v plném rozlišení.
- **Supabase SDK se načítá líně** – v lokálním režimu se vůbec nestahuje.

<details>
<summary><b>Struktura projektu</b></summary>

```
scripts/            build dat z @wfcd/items + kurátorovaná konfigurace (Helminth, skupiny modů)
supabase/           SQL migrace (tabulka user_progress + RLS)
src/lib/
  types/            doménové typy
  services/         I/O – Warframe API, data, Supabase, repozitáře progressu
  stores/           reaktivní stav (Svelte 5 runes)
  domain/           pravidla – kompletnost prime setů, Helminth, souhrny
  components/
    ui/             atomické komponenty bez znalosti domény
    tracker/        znovupoužitelné bloky trackerů
    worldstate/ primes/ helminth/ mods/ account/ layout/
src/routes/         stránky (/, /primes, /mastery, /helminth, /mods, /account)
```

</details>

## 🙏 Data a poděkování

- [Warframe Status API](https://docs.warframestat.us) a [@wfcd/items](https://github.com/WFCD/warframe-items) od komunity **WFCD**
- Obrázky z WFCD CDN, zmenšované přes [wsrv.nl](https://wsrv.nl)

<sub>Neoficiální fanouškovský projekt. Warframe a související obsah © Digital Extremes Ltd.; projekt s nimi nijak nesouvisí.</sub>
