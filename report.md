# Report – TL;DR

- Založena statická aplikace **SvelteKit 3 + Svelte 5 + TypeScript + Tailwind 4** (adapter-static, prerender všech stránek).
- **Lokální build dat z `@wfcd/items`** (`scripts/build-data.mjs` + `scripts/data-config.mjs`): jen potřebná pole → `static/data/*.json` (~240 kB).
- **Přehled (dashboard)** z Warframe Status API: den/noc a další cykly (Cetus, Vallis, Cambion, Earth, Zariman, Duviri) s živými odpočty, Baro Ki'Teer (kdy přiletí / inventář), Varzia, Sortie, Archon Hunt, Void Fissures, Nightwave, eventy + Steel Path odměna; auto-refresh 60 s.
- **Slevy v obchodě**: Darvo deal + aktivní slevy z Marketu (`flashSales` s `discount`).
- **Prime parts**: hlavní tab s přehledem + taby Warframes / Primary / Secondary / Melee / Archwing / Companions; každý díl zaškrtávací, vícenásobné díly s počítadlem, tlačítko „Vše“, vaulted badge, ducaty, hledání a filtr Vše/Chybí/Hotovo.
- **Mastery**: všechny masterovatelné položky codexu v tabech (vč. Necramechs a Modular), hledání, filtry, procenta.
- **Helminth**: subsumnuté warframy + schopnost, kterou dávají (kurátorované mapování validované proti datům, u neověřených výběr), souhrn dostupných schopností.
- **Speciální mody**: Nightmare, Orokin Vault (Corrupted), Acolyte, Eidolon, Arbitration, Primed, Galvanized, Archon, Umbral/Sacrificial, Amalgam – s progress barem pro každou skupinu.
- **Supabase**: tabulka `user_progress` s RLS (migrace v `supabase/`), přihlášení magic linkem, optimistické ukládání, automatický import lokálního progressu po přihlášení; bez konfigurace běží lokálně (localStorage). SDK se načítá líně.
- **Architektura**: vrstvy types → services (repozitáře za rozhraními) → stores (runes) → domain → atomické komponenty (`ui/`, `tracker/`, doménové složky) → routes.
- **Ověřeno**: `svelte-check` 0 chyb / 0 varování, `npm run build` projde, ručně otestováno v prohlížeči (dashboard, prime parts vč. počítadla a persistence po reloadu, mastery, helminth vč. výběru schopnosti, mody, účet).
- Vlastní rozhodnutí sepsána v `decisions.md`, návod ke spuštění v `README.md`.

## 2. kolo
- Přepracovaný header: jednořádková navigace s ikonami a podtržením aktivní sekce, samostatné tlačítko účtu se stavem synchronizace; na mobilu spodní tab bar.
- Přidán `DEPLOY.md` (Supabase, GitHub, GitHub Pages / Cloudflare / Netlify) a workflow `.github/workflows/deploy.yml` pro automatický deploy na GitHub Pages.
- Ověřeno: `svelte-check` 0 chyb, build projde i s `BASE_PATH` (podsložka GitHub Pages), header otestován na desktopu i mobilu.

## 3. kolo
- Oprava chyby Supabase `permission denied for table user_progress`: nová migrace `supabase/migrations/0002_grants.sql` s právy pro přihlášené uživatele, návod doplněn v `DEPLOY.md`.

## 4. kolo
- Sub-menu Prime parts / Mastery přestylováno na podtržené záložky jako hlavní header, s počtem `hotovo/celkem` u každé kategorie; na mobilu se aktivní záložka sama posune do viditelné části.
- Projekt založen jako git repozitář a nahrán na GitHub.

## 5. kolo
- Přidáno přihlášení přes Discord (Supabase OAuth) vedle magic linku; v hlavičce a na stránce Účet se ukazuje Discord jméno a avatar.
- Ověřeno: `svelte-check` 0 chyb, tlačítko přes Supabase správně přesměruje na Discord login. Celé přihlášení až do konce testovat nemohu (vyžaduje tvůj Discord účet).
- Návod k nastavení Discord provideru doplněn v `DEPLOY.md`.

## 6. kolo
- Obrázky se stahují zmenšené podle zobrazené velikosti a hustoty pixelů displeje (`srcset` 1×/2×/3×, WebP přes resize proxy wsrv.nl) místo plného rozlišení; ~2 kB místo ~100 kB na ikonu. Při výpadku proxy se načte originál.

## 7. kolo
- Helminth: doplněny schopnosti Follie, Koumei, Oraxia, Temple, Uriel a Narin (Neote); Sirius & Orion rozděleni na dvě samostatné položky – (Sirius) Jade Stars a (Orion) Astral Shell.
- Doplněn popis schopnosti Astral Shell (ve WFItems chyběl).

## 8. kolo
- Nové README pro GitHub: odkaz na živou aplikaci, badge stavu nasazení, přehled funkcí, rychlý start, konfigurace, architektura a poděkování.
- `npm run dev` si teď před startem sám vygeneruje data (`predev`), takže čistý klon funguje hned.

## 9. kolo – mody podle wiki
- Všechny skupiny speciálních modů sladěny se seznamy na Warframe wiki (Nightmare 19, Corrupted 24, Acolyte 20, Eidolon 21, Arbitration 15, Primed 66, Galvanized 12, Archon 5, Umbral & Sacrificial 5, Amalgam 9).
- Uvnitř skupin podnadpisy bez submenu: Nightmare podle skupin A/B/C, Eidolon/Arbitration/Amalgam/Umbral podle zdroje, Corrupted/Acolyte/Primed/Galvanized podle druhu.
- Skok z odkazu na skupinu už neschová nadpis pod hlavičkou; upravené texty popisů.

## 10. kolo
- Opravena chyba 500 na stránce Mody po nasazení (stará data v cache prohlížeče): verze dat v URL + tolerance starého formátu.
- Skupiny modů lze sbalit; u Nightmare i jednotlivé Skupiny A/B/C. Stav se pamatuje, při hledání se vše rozbalí.

## 11. kolo
- Mody bez obrázků v kompaktní mřížce (až 5 sloupců), větší šipky pro sbalování.

## 12. kolo
- Podskupiny modů ve sloupcích vedle sebe; Primed ponechány pod sebou v mřížce.

## 13. kolo
- Přepínání češtiny a angličtiny a světlého/tmavého režimu v nastavení účtu; celá aplikace přeložena.
- Ikonka „i“ u prime itemů, součástek, Mastery a modů otevře stránku na Warframe wiki (u Helminthu ne).

## 14. kolo
- Aplikace přejmenována na **Warframe Checklist** (titulek, logo, README, dokumentace); uložený progress zůstává.
- README přeloženo do angličtiny; logo 512×512 pro Discord v `branding/`.
- Odkaz „i“ u Prime parts jen u celého itemu, ne u součástek.
- Cykly v přehledu se dopočítávají i když API vrací stará data (místo „probíhá aktualizace…“).
- Výpadky Warframe Status API: obejití zacachované chyby, rychlejší opakování, zobrazení posledních uložených dat.
- Prime parts: tab Všechno se všemi prime itemy a hledáním i podle součástek; přehled je pod nadpisem Prime parts.
- Přehledy Prime parts a Mastery mají nahoře celkový ukazatel Všechno; Mastery má tab Všechno a odkaz v nadpisu jako Prime parts. Hlavička se vejde i na tablet.
- **Landing Craft**: součástky všech lodí (Blueprint, Avionics, Engines, Fuselage; Liset a Skaut jen „Vlastním“) a Air Support schopnost každé lodi, nahoře souhrn odemčených schopností.
- **Zápisky**: volný zápisník se záložkami (Nový / přepínání / přejmenování / mazání), ukládá se automaticky a synchronizuje s účtem (vyžaduje migraci `0003_more_kinds.sql`).
- **Helminth**: schopnosti opravené podle wiki, kompaktní dlaždice a 13 vlastních schopností Helmintha; počítadlo sedí s hrou.
- **Landing Craft**: rozdělení na lodě ze součástek a bez součástek, kompaktnější karty.
- **Mody**: drop šance i u Corrupted, Eidolon, Arbitration (podle rotace) a Ropalolysta; ceny u Arbitration Honors, Galvanized a Archon modů; body u Thermia Fractures.
- **Mody**: bez zastaralých Acolyte a Umbral skupin; Primed mody s cenou u Bara (d/c); typ modu jen když neopakuje sekci.
- **Primed mody**: datum poslední návštěvy Bara (z wiki, aktualizuje se při každém buildu), přehlednější dlaždice.
