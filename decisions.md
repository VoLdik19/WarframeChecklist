# Rozhodnutí (decisions)

Vlastní rozhodnutí učiněná při stavbě aplikace, která nebyla explicitně v zadání.

## Stack a build
- **SvelteKit 3 + Svelte 5 (runes) + Vite 8 + Tailwind 4** – nejnovější verze z npm. SvelteKit 3 už nepoužívá `svelte.config.js`
  (konfigurace je v `vite.config.ts` v `sveltekit({...})`) a nahradil alias `$lib` za Node subpath import `#lib/*`
  (`package.json → imports`). Importy proto mají explicitní příponu (`#lib/stores/progress.svelte.ts`).
- **Statický web**: `@sveltejs/adapter-static`, všechny stránky jsou prerenderované jako SPA shell (`ssr = false`,
  `prerender = true`, `trailingSlash = 'always'`) → funguje na GitHub Pages / Netlify / Cloudflare Pages bez serveru.
  `404.html` slouží jako SPA fallback. Pro hosting v podsložce nastav `BASE_PATH=/nazev`.
- **Env proměnné** se čtou přes `import.meta.env` (`envPrefix: ['VITE_', 'PUBLIC_']`), aby chybějící Supabase klíče
  nerozbily build – aplikace pak běží v lokálním režimu.

## Data (WFItems)
- **Lokální datový build**: `scripts/build-data.mjs` používá oficiální API balíčku `@wfcd/items`
  (`new Items({ category: [...] })` včetně `resolveComponents`) a zapíše jen potřebná pole do `static/data/*.json`
  (~240 kB místo desítek MB celého balíčku). `@wfcd/items` je jen devDependency – do prohlížeče se nedostane.
  Spouští se automaticky v `npm run build`; `static/data` je v `.gitignore` (generovaný artefakt).
- **Prime součástka** = komponenta receptu s `primeSellingPrice` (ducaty). Tím se vyřadí Orokin Cell apod.
  Díly potřebné vícekrát (např. Kronen Prime Blade ×2) mají počítadlo 0…N.
- **Prime itemy bez dílů** (Excalibur/Lato/Skana Prime – founders) se v Prime parts nezobrazují; nejsou to díly k farmení.
- **Akimbo zbraně** vyžadující celou zbraň (např. Aklex Prime → 2× Lex Prime) ukazují jen vlastní ducatové díly.
- **Taby** (`src/lib/config/item-tabs.js`): Warframes, Primary, Secondary, Melee, Archwing (vč. Arch-gun/Arch-melee),
  Companions (sentinely, peti, companion zbraně), Necramechs, Modular (Zaw/Kitgun/K-Drive). Prázdné taby se nezobrazují.
  Soubor je čisté JS, aby ho sdílel Node build skript i aplikace.
- **Mastery** = všechny položky s `masterable: true`, deduplikované podle jména.
- **Helminth**: WFItems nemá pole „subsume ability“, proto je mapování ručně v `scripts/data-config.mjs`
  (`HELMINTH_ABILITIES`) a build ho validuje proti skutečným schopnostem warframu (varování v konzoli).
  U novějších warframů, kde jsem si nebyl jistý, je `null`
  a uživatel si schopnost vybere z rozbalovacího seznamu (uloží se do `meta`). Excalibur Umbra a Helminth jsou vyřazeni.
- **Skupiny speciálních modů** jsou deklarativní predikáty v `MOD_GROUPS` (Open/Closed – přidání skupiny = jeden záznam):
  Nightmare (drop „Nightmare Mode Rewards“), Orokin Vault/Corrupted („Derelict Vault“), Acolyte (ruční seznam – drop
  tabulky Acolytů už v datech nejsou), Eidolon (jen mody padající *výhradně* z Eidolonů), Arbitration, Primed,
  Galvanized, Archon, Umbral & Sacrificial, Amalgam. Mod ve více skupinách (např. Focus Energy) sdílí jeden stav.
- **ID položek** jsou čitelné slugy (`rhino-prime/chassis`, `heavy-caliber`) – stabilní napříč buildy a čitelné v DB.
- **Obrázky** z oficiálního WFCD CDN (`cdn.warframestat.us/img/<imageName>`), lazy loading, fallback na iniciály.

## Worldstate
- Zdroj: `https://api.warframestat.us/{platform}/?language=en` (CORS povolen), obnova každých 60 s, odpočty tikají
  z jednoho sdíleného 1s časovače (`clock`).
- Dashboard: cykly (Cetus, Vallis, Cambion, Earth, Zariman, Duviri), Baro Ki'Teer, Varzia (Prime Resurgence),
  eventy + Teshin Steel Path odměna, Sortie, Archon Hunt, Void Fissures (normal / Steel Path / Void Storm), Nightwave.
- **Slevy z obchodu jsou možné**: API vrací Darvo deal (`dailyDeals`) a `flashSales`. Zobrazuji jen položky s
  `discount > 0`, které právě platí – ostatní záznamy ve `flashSales` jsou trvalé cenové přepisy, ne slevy.
- Platforma je konfigurovatelná `PUBLIC_WF_PLATFORM` (výchozí `pc`).
- Názvy typu „M P V Sevagoth…“ z API se zobrazují spojené („MPV Sevagoth…“).

## Supabase a ukládání
- **Jedna generická tabulka** `user_progress (user_id, kind, item_key, value, meta)` s RLS (každý vidí jen svoje).
  Nový typ trackingu nevyžaduje migraci. SQL: `supabase/migrations/0001_user_progress.sql`.
- **Přihlášení magic linkem** (e-mail OTP) – nepotřebuje server ani heslo, funguje na statickém hostingu.
- **Local-first**: bez přihlášení/konfigurace se ukládá do `localStorage`. Po prvním přihlášení se lokální záznamy
  nahrají do účtu (jen ty, které v účtu ještě nejsou) a lokální kopie se smaže.
- **Optimistické ukládání** s rollbackem při chybě; stav synchronizace je vidět v hlavičce.
- **Supabase SDK se načítá dynamicky** (`import()`), takže v lokálním režimu se ~220 kB vůbec nestahuje.
- Hodnota 0 = řádek se maže (v DB je jen to, co uživatel má).

## Architektura (SOLID)
- `types/` (doménové typy) → `services/` (I/O: API, data, Supabase, repozitáře) → `stores/` (reaktivní stav, runes)
  → `domain/` (pravidla: kompletnost prime setu, helminth schopnost, souhrny) → `components/` → `routes/`.
- `ProgressRepository` rozhraní s implementacemi `LocalProgressRepository` a `SupabaseProgressRepository`
  (Dependency Inversion – store neví, kam se ukládá). `WorldStateSource` rozhraní pro API.
- Komponenty: `ui/` atomy bez znalosti domény (Card, Badge, ProgressBar, Countdown, Stepper, CheckButton, TabNav, …),
  `tracker/` znovupoužitelné bloky trackerů (toolbar, grid, tile, completion header), doménové složky
  `worldstate/`, `primes/`, `helminth/`, `mods/`, `layout/`, `account/`.
- UI je v češtině, názvy z hry zůstávají anglicky (tak jak jsou ve hře).

## Úpravy 2. kolo
- **Header**: na desktopu jeden řádek (logo · hlavní navigace s ikonami a zlatým podtržením aktivní sekce · tlačítko
  účtu se stavem synchronizace). „Účet“ už není mezi záložkami, je to samostatné tlačítko vpravo.
  Na mobilu je nahoře jen logo a účet, navigace je spodní tab bar (lépe dosažitelná palcem, nic se nezalamuje).
- Ikony jsou vlastní inline SVG v `components/ui/icons.ts` (žádná další závislost); logika aktivního odkazu je
  sdílená v `utils/nav.ts` pro hlavní navigaci i pod-taby.
- **Nasazení**: zvolen GitHub Pages přes GitHub Actions (zdarma, automatický deploy po pushi + týdenní rebuild kvůli novým
  datům WFItems). `BASE_PATH` se bere z názvu repozitáře, Supabase klíče z GitHub Secrets. Alternativy popsány v `DEPLOY.md`.
- `static/.nojekyll`, aby GitHub Pages nikdy neignoroval složku `_app`.

## Úpravy 3. kolo
- Novější Supabase projekty nedávají API rolím automaticky práva k nové tabulce (chyba `permission denied for table
  user_progress`). Přidán explicitní `GRANT` pro roli `authenticated` (`0002_grants.sql`, doplněno i do `0001`);
  roli `anon` jsou práva odebrána, protože nepřihlášený uživatel ukládá jen lokálně. Řádky dál chrání RLS.

## Úpravy 4. kolo
- **Sub-menu** (kategorie v Prime parts a Mastery) má stejný styl jako hlavní header: podtržené záložky na celé šířce
  místo „pilulek“ s rámečkem, které se v posuvném řádku ořezávaly. Každá kategorie ukazuje živý stav `hotovo/celkem`.
- Na mobilu se řádek posouvá vodorovně, aktivní záložka se automaticky posune do středu a okraje mají jemný přechod,
  aby bylo vidět, že řádek pokračuje.

## Úpravy 5. kolo – Discord přihlášení
- Discord přes Supabase OAuth (`signInWithOAuth`), Client ID/Secret žije jen v Supabase, do frontendu nic tajného nejde.
  Po přihlášení se Discord vrací na `/account/` (stejná Redirect URL jako u magic linku).
- Poskytovatelé jsou deklarativní seznam `OAUTH_PROVIDERS` v `src/lib/config/auth.ts` (Open/Closed – další provider
  = jeden záznam). Magic link zůstává jako alternativa pod tlačítkem.
- V hlavičce a na stránce Účet se zobrazuje Discord jméno (`global_name`) a avatar; u e-mailu část adresy před `@`.
- Lokální progress se po přihlášení Discordem nahraje do účtu stejně jako u e-mailu.

## Úpravy 6. kolo – velikost obrázků
- WFCD CDN (`cdn.warframestat.us/img`) obrázky nezmenšuje – přesměruje na plné PNG v repozitáři warframe-items
  (~100 kB/kus, 512 px) a parametry velikosti ignoruje.
- Proto se obrázky načítají přes **wsrv.nl** (open-source resize proxy na Cloudflare, zdarma, bez registrace):
  zmenšení na přesnou velikost políčka, převod do WebP, bez zvětšování malých obrázků.
- `srcset` s variantami 1×/2×/3× podle hustoty pixelů displeje (běžný monitor stáhne 48 px, retina/mobil 96–144 px).
  Velikost je daná velikostí komponenty `ItemImage` (sm 32 / md 48 / lg 80 CSS px), plus `width`/`height` proti
  poskakování layoutu a `loading="lazy"`.
- Výsledek: stránka s 66 viditelnými warframy stáhne ~127 kB místo ~6,6 MB.
- Když proxy selže, komponenta spadne na originální obrázek a teprve pak na iniciály – web tedy na proxy nezávisí.

## Úpravy 7. kolo – Helminth
- Doplněny schopnosti od uživatele: Follie – Self Portrait, Koumei – Omamori, Oraxia – Webbed Embrace,
  Temple – Pyrotechnics, Uriel – Remedium, Narin – Neote. Žádný warframe už není neověřený
  (ruční výběr schopnosti v UI zůstává jako záloha pro budoucí nové warframy).
- **Sirius & Orion jsou rozděleni na 2 samostatné položky**: „Sirius & Orion (Sirius)“ – Jade Stars a
  „Sirius & Orion (Orion)“ – Astral Shell; každá se subsumuje zvlášť, celkem je tedy 67 položek.
  V `HELMINTH_ABILITIES` to zapisuje pole `[{ name, source }]`, build z něj vytvoří samostatné záznamy.
- Astral Shell ve WFItems u Sirius & Orion chybí – popis je proto doplněný ručně v `data-config.mjs` (vlastní shrnutí podle oficiální stránky warframe.com); build ho použije jen tam, kde WFItems popis nemá.
- Případný dřívější lokální záznam „sirius-orion“ (nerozdělený) se už nezobrazuje; stačí znovu zaškrtnout.

## Úpravy 8. kolo – speciální mody podle Warframe wiki
- **Zdroj pravdy je wiki** (URL u každé skupiny v `scripts/data-config.mjs`); WFItems dodává jen obrázek, raritu a typ.
  Build hlásí varování, když počet nalezených modů nesedí s wiki seznamem (teď sedí všechny).
- Žádné další submenu – skupiny se dělí jen nadpisy uvnitř sekce:
  - **podle zdroje**: Nightmare (Skupina A/B/C dle planety), Eidolon (Teralyst/Gantulyst/Hydrolyst),
    Arbitration (odměny z misí / Arbitration Honors), Umbral & Sacrificial (set), Amalgam (Thermia Fractures / Ropalolyst),
  - **podle druhu** (Warframe → Primary → Secondary → Melee → Companion → Archwing): Corrupted, Acolyte, Primed, Galvanized,
  - Archon bez podnadpisů (všech 5 jsou Warframe mody).
- Primary zahrnuje i shotgun/sniper mody (wiki je u Corrupted a Acolyte vede v primárních tabulkách); prázdné druhy se nezobrazují.
- Rozdíly proti dřívějšímu automatickému výběru: Nightmare bez Fury (není na wiki), Acolyte nově 20 modů
  (např. Guided Ordnance, Laser Sight, Focused Defense; bez Spring-Loaded Blade), Corrupted bez Fortitude/Rage,
  Eidolon všech 21 modů, Arbitration 15 (bez Galvanized – mají vlastní skupinu), Primed 66 dle wiki
  (bez Primed Chamber, Charged Chamber, Blunderbuss, Electrified Barrel, Fast Deflection, Streamline, které wiki do seznamu nepočítá).
- Přiřazení Nightmare modů do skupin A/B/C odpovídá drop tabulkám WFItems; planety u skupin jsou podle wiki.
- Odkazy na skupiny mají `scroll-margin`, aby po skoku nebyl nadpis schovaný pod sticky headerem.
- Uložený progress modů zůstává (ID = slug názvu); mody, které ze skupin vypadly, se jen nezobrazují.

## Úpravy 9. kolo – chyba 500 a sbalování
- **Chyba 500 na produkci (stránka Mody)**: GitHub Pages posílá soubory s `Cache-Control: max-age=600`, takže prohlížeč po
  nasazení spojil nový kód se starým `mods.json` (bez `sections`) a vykreslení spadlo. Oprava:
  - URL dat má `?v=<hash obsahu static/data>` (počítá `vite.config.ts` při buildu) → nový deploy = nová URL, žádná stará cache;
  - `ItemDataRepository` normalizuje starší formát (mody bez sekcí, Helminth s `ability` místo `grants`), takže ani případná
    stará data stránku neshodí.
- **Sbalování**: každá skupina modů jde sbalit kliknutím na nadpis; u Nightmare navíc jednotlivé Skupiny A/B/C.
  Které skupiny mají sbalovací podsekce, určuje příznak `collapsibleSections` v `MOD_GROUPS` (teď jen Nightmare).
- Stav sbalení se pamatuje v `localStorage` (per prohlížeč, nesynchronizuje se do Supabase – je to jen UI preference).
- Při hledání se vše dočasně rozbalí, aby výsledky nebyly schované ve sbalené skupině.
- Znovupoužitelný atom `ui/Collapsible.svelte` + store `stores/collapsed.svelte.ts`.

## Úpravy 10. kolo – kompaktní mody
- Dlaždice modů jsou jen textové (bez obrázků): název + rarita · druh (bez slova „Mod“). Menší padding a mezery,
  mřížka 2 / 3 / 4 / 5 sloupců podle šířky (`components/mods/grid.ts`) → na obrazovku se vejde zhruba 2–3× víc modů
  a stránka nestahuje ~200 obrázků.
- `TrackableTile` má volitelný obrázek a variantu `compact`, Mastery/Prime/Helminth zůstávají s obrázky beze změny.
- Šipky sbalování jsou větší (skupina 32 px, podskupina 24 px) s hover pozadím, aby se na ně dalo snadno trefit.

## Úpravy 11. kolo – podskupiny ve sloupcích
- Podskupiny (Skupina A/B/C, Warframe/Primary/…, Teralyst/…) jsou vedle sebe jako sloupce; v každém sloupci jsou mody
  pod sebou. Počet sloupců podle počtu podskupin a šířky obrazovky (na mobilu 1 sloupec), třídy v `components/mods/grid.ts`.
- **Primed** zůstává bez sloupců (`sectionLayout: 'stacked'` v `MOD_GROUPS`) – podskupiny pod sebou,
  každá v mřížce až s 5 sloupci; u 66 modů by sloupce byly nevyvážené a úzké.
- Kompaktní dlaždice názvy zalamují místo ořezání („Primed Bane Of Cor…“ se už neusekne).

## Úpravy 12. kolo – jazyk, vzhled, odkazy na wiki
- **Čeština / angličtina**: vlastní malý i18n modul (`src/lib/i18n/`) místo knihovny – dva slovníky, `t('klíč', { parametry })`.
  `en.ts` je typovaný proti klíčům z `cs.ts`, takže chybějící překlad je chyba při kompilaci.
  Texty z dat (skupiny modů, podskupiny, cykly) mají tvar `{ cs, en }` a vybírají se přes `tr()`;
  herní názvy (mody, zbraně, Warframy, mise) zůstávají anglicky v obou jazycích, jak jsou ve hře.
- Výchozí jazyk podle prohlížeče (čeština pro `cs*`, jinak angličtina), volba se pamatuje v `localStorage`;
  data a čísla se formátují podle jazyka (`cs-CZ` / `en-GB`).
- **Světlý / tmavý režim**: volba Tmavý / Světlý / Podle systému v nastavení účtu. Implementováno výměnou palety
  přes CSS proměnné (`:root[data-theme='light']` v `app.css`) – komponenty se neměnily. Text na zlatých a zelených
  prvcích používá barvu `ink`, která zůstává tmavá. Inline skript v `app.html` nastaví motiv i jazyk před vykreslením,
  takže stránka neproblikne. Výchozí je tmavý (původní vzhled).
- Jazyk a vzhled jsou nastavení prohlížeče (localStorage), nesynchronizují se do Supabase.
- **Odkazy na wiki („i“)**: u prime itemů a jejich součástek, u položek Mastery a u modů; u Helminthu ne.
  Odkaz vede přes vyhledávání wiki s „Go“, které otevře přesnou stránku a opraví velikost písmen
  (WFItems „Primed Bane Of Corpus“ → wiki „Primed Bane of Corpus“). Součástky nemají vlastní wiki stránky,
  proto vedou na stránku itemu (tam jsou relicy pro každý díl).
- Dlaždice s odkazem: přepínací tlačítko pokrývá celou dlaždici a obsah je nad ním, takže odkaz není vnořený
  v tlačítku (validní HTML) a vzhled zůstal stejný.

## Úpravy 13. kolo – nový název
- Aplikace se jmenuje **Warframe Checklist** (dřív WFComp / „Warframe companion“), aby se nepletla s oficiální
  aplikací Warframe Companion. Změněno: titulek stránky, logo v hlavičce, README, název balíčku, dokumentace.
- Klíče v `localStorage` (`wfcomp.*`) a tabulka v Supabase zůstaly beze změny – přejmenování by uživatelům
  bez přihlášení smazalo uložený progress a nastavení; uživatel je nevidí.
- GitHub repozitář (`WarframeCompanion`) a tím i adresa webu zůstaly; přejmenování repozitáře je ruční krok na GitHubu.
  Později byl repozitář přejmenován na `WarframeChecklist` – web běží na `https://voldik19.github.io/WarframeChecklist/`
  (`BASE_PATH` bere deploy workflow z názvu repozitáře, v kódu se nic měnit nemuselo).

## Úpravy 14. kolo – wiki odkazy jen u prime itemů
- Ikonka „i“ je u Prime parts jen u celého itemu (Warframe/zbraň), u součástek ne – vedla na stejnou stránku jako odkaz nad nimi.
- Logo pro Discord aplikaci: `branding/logo-512.png` (+ SVG), generuje `node scripts/render-logo.mjs` bez dalších závislostí.

## Úpravy 15. kolo – cykly se dopočítávají
- Warframe Status API občas vrací zastaralý worldstate (např. snapshot 1,5 h starý), takže konec cyklu byl v minulosti
  a karta ukazovala „probíhá aktualizace…“ až do opravy API. Cykly běží na pevných časovačích, proto se z posledního
  snapshotu dopočítají dopředu (`domain/cycles.ts`): délky stavů jsou v `config/cycles.ts` (Cetus/Cambion 100+50 min,
  Orb Vallis 6:40+20 min, Earth 4+4 h, Zariman 2,5+2,5 h, Duviri 5 nálad po 2 h, pořadí podle hry).
- Karta Duviri teď ukazuje i další náladu.

## Úpravy 16. kolo – výpadky Warframe Status API
- API posílá i chybové odpovědi (404) s `Cache-Control: max-age=120`, takže krátký výpadek zůstal v cache prohlížeče
  ještě 2 minuty po obnovení API. Při chybě se požadavek jednou zopakuje s `cache: 'reload'` (mimo cache prohlížeče).
- Po chybě se další pokus dělá za 15 s místo 60 s.
- Poslední úspěšný worldstate se ukládá do `localStorage` (`wfcomp.worldstate.v1`, ~170 kB); při výpadku se zobrazí
  s upozorněním a cykly se dál dopočítávají. Chyba přes celou stránku jen když nejsou žádná data.

## Úpravy 17. kolo – Prime parts „Všechno“
- Nový tab **Všechno** (`/primes/all`) se všemi prime itemy ze všech kategorií (seřazené podle názvu) – hledání
  a filtr Vše/Chybí/Hotovo přes celou sbírku. Seznam s hledáním je sdílená komponenta `PrimeTracker`
  (stejná pro taby kategorií i pro Všechno).
- Tab „Přehled“ zmizel; přehled kategorií otevře klik na nadpis **Prime parts** (`PageHeader` má volitelné `href`).
- Hledání u prime itemů prohledává i názvy součástek a všechny trackery hledají po slovech v libovolném pořadí
  („ash neuro“ najde Ash Prime podle Neuroptics).

## Úpravy 18. kolo – „Všechno“ i v přehledech a v Mastery
- V přehledu Prime parts i Mastery je nad dlaždicemi kategorií široká dlaždice **Všechno** s celkovým postupem
  (u Prime parts i řádek se součástkami); vede na tab Všechno.
- **Mastery** má stejnou úpravu jako Prime parts: tab Všechno (`/mastery/all`, celý codex s hledáním a filtrem),
  místo tabu Přehled vede na přehled nadpis „Mastery“. Seznam je sdílená komponenta `MasteryTracker`,
  sloučení tabů dělá obecné `mergeTabItems` (`utils/collections.ts`).
- Hlavička na tabletech (768–1023 px): delší logo „Warframe Checklist“ se tam s menu nevešlo, proto jsou ikony menu
  vidět až od šířky 1024 px a tlačítko účtu tam ukazuje jen avatar (stav je v tooltipu). Popisky se nezalamují.

## Úpravy 19. kolo – Specter mody a drop šance
- Nová skupina **Specter mody** hned za Nightmare: sekce Orphid / Knave / Feyarch Specter (sbalovací jako u Nightmare),
  mody podle tabulky „Mod Drops“ na wiki stránkách jednotlivých Silver Grove Specterů.
- `bySource` nově bere mod i jako `[název, šance]`; šance se ukládá do `ModEntry.chance` a zobrazuje se vpravo na dlaždici
  (dvě desetinná místa, podle jazyka). Doplněno pro Specter i Nightmare (A/B/C podle wiki tabulky Drop Locations).
- Uvnitř sekce se řadí od nejčastějšího dropu (jako na wiki), pak podle typu a názvu.

## Úpravy 20. kolo – Landing Craft a Zápisky
- **Landing Craft** (`/landing-craft`): lodě z WFItems (typ `Orbiter` pod `/Lotus/Types/Items/Ships/` – Liset, Mantis,
  Nightwave, Parallax, Scimitar, Skaut, Xiphos). Součástky z Foundry (Blueprint, Avionics, Engines, Fuselage; Orokin Cell
  je surovina, tu nesledujeme). Liset a Skaut součástky nemají, mají jen řádek „Vlastním“.
  Air Support schopnosti (název + popis cs/en) jsou ručně v `LANDING_CRAFT_ABILITIES` podle tabulky na wiki.
  Nahoře souhrn odemčených schopností – každou odemčenou schopnost jde použít z jakékoli lodi.
- **Zápisky** (`/notes`): volný zápisník se záložkami. Tlačítkem „Nový“ vznikne čistá stránka, mezi záložkami se
  překlikává, křížkem se záložka smaže (u neprázdné s potvrzením). Název záložky = první řádek textu, jinak „Strana N“.
  Každý zápisek je položka progresu (`kind: note`, klíč = id zápisku, text a čas vytvoření v `meta`), takže se
  synchronizuje s účtem stejně jako checklist; i prázdný zápisek zůstává uložený. Ukládá se 0,7 s po psaní,
  při opuštění pole, přepnutí záložky a zavření stránky. První zápisek má id `main`.
- Při přihlášení se lokální zápisek, jehož id už účet má, ale s jiným textem, nahraje jako nová strana –
  dřív se přeskočil a s vymazáním lokální kopie se text ztratil.
- Nové druhy progresu `landing_part` a `note` vyžadují migraci `0003_more_kinds.sql` (tabulka má check na `kind`).
- Hlavička se 7 odkazy: text loga se mezi 768–1023 px skryje (zůstane znak), ikony menu a jméno u účtu jsou vidět
  až od 1280 px. Spodní lišta na mobilu má 7 sloupců s menším písmem.

## Úpravy 21. kolo – Helminth podle wiki, kompaktní Helminth tab, vzhled Landing Craft
- Subsume schopnosti opraveny podle tabulky „Subsumable Ability Checklist“ na wiki (Baruuk Lull, Cyte-09 Evade,
  Dagath Wyrd Scythes, Equinox Rest & Rage, Hydroid Tempest Barrage, Inaros Desiccation, Nova Null Star,
  Qorvex Chyrinka Pillar, Trinity Well of Life, Xaku Xata's Whisper). Název schopnosti se bere z configu (pravopis
  wiki), WFItems dodává jen popis.
- Helminth tab je kompaktní mřížka dlaždic: obrázek warframu, jméno, schopnost, checkbox (bez popisů schopností).
- Na začátku je 13 vlastních schopností Helmintha (Metamorphosis, `config/helminth.ts`) s jednotným zvětšeným
  znakem Helmintha. Ukládají se pod druhem `subsumed` s klíčem `helminth/…` – bez nové migrace.
  Hlavní počítadlo „Dostupné Helminth schopnosti“ = vlastní + subsumnuté, aby sedělo s počtem ve hře;
  pod ním počet subsumnutých warframů. Souhrn čipů se schopnostmi z Helminth tabu zmizel (jména jsou na dlaždicích).
- Landing Craft: dvě sekce „Stavba ve Foundry“ a „Bez součástek“; součástky jako mřížka 2×2 přepínačů dole
  v kartě, Air Support název pod jménem lodi.
- **Zápisky – vlastní názvy záložek** (doplněno): záložku přejmenuješ tužkou nebo dvojklikem (Enter uloží, Esc zruší).
  Název se ukládá do `meta.title` zápisku, prázdný název vrací výchozí „Strana N“. Název se už neodvozuje
  z prvního řádku textu. Editor textu ukládá jen text, název zůstane zachovaný.

## Úpravy 22. kolo – drop šance a ceny u dalších modů
- `ModEntry.chance` nahradilo `chances: { label, percent }[]` (label = rotace u Arbitrations) a `note` (cena/podmínka).
  Starší data bundle se převádí v `ItemDataRepository`.
- Šance se berou z oficiálních drop tabulek ve WFItems (`dropsFrom` – regex na místo dropu): Corrupted (Derelict Vault,
  každý 4,17 %), Eidolon (Teralyst/Gantulyst/Hydrolyst), Arbitration odměny (A/B/C rotace), Ropalolyst (20 %).
  Ruční šance (Nightmare, Specter) mají přednost.
- Ceny/podmínky (`note`) podle wiki: Arbitration Honors 20 Vitus Essence (Preparation, Aerial Ace, Mending Shot,
  Energizing Shot 30), Galvanized 20 Vitus Essence, Archon 40 Stock u Chippera (Rank 3: Fort), Thermia Fractures
  jednorázově za 25/50 bodů (šance neexistuje).
- Acolyte: podle wiki dnes Acolyti dropují 6 modů Primary/Secondary Merciless, Dexterity, Deadhead (každý 16,67 %),
  ne mody ze skupiny „Acolyte mody“ (ty jsou dnes z Cambion Drift bounty apod.). Šance proto nedoplněny – čeká na rozhodnutí.
- Baro Ki'Teer: Warframe Status API má ceny jen u aktuálního inventáře během návštěvy, ne ceník Primed modů → nedoplněno.

## Úpravy 23. kolo – bez Acolyte a Umbral, ceny u Bara
- Skupiny **Acolyte** (zastaralý seznam – Acolyti dnes dropují arcany) a **Umbral & Sacrificial** odebrány.
  Uložená zaškrtnutí těch modů zůstávají v datech, jen se nezobrazují.
- **Primed mody**: cena u Baro Ki'Teera – dukáty žlutě „d“, kredity světle modře „c“. Zdroj: datový modul wiki
  `Module:Baro/data` (DucatCost/CreditCost), uloženo v `PRIMED_BARO_PRICES`. Ceny jsou u předmětu pevné.
  Primed Fury, Vigor, Shred a Sure Footed Baro neprodává → „Daily Tribute“. API ceny nemá (jen aktuální inventář).
- Typ modu se na dlaždici nezobrazuje, když jen opakuje nadpis sekce („Melee“ pod Melee); Shotgun v sekci Primary
  nebo Arch-Gun v Archwing zůstávají vidět.

## Úpravy 24. kolo – pořadí skupin modů a filtr Chybí
- Pořadí skupin podle přání: Nightmare, Corrupted, Specter, Galvanized, Arbitration, Archon, Amalgam, Eidolon, Primed
  (pořadí v `MOD_GROUPS`).
- S filtrem **Chybí** zmizí skupina, kterou máš celou posbíranou (nadpis i odkaz v rychlé navigaci).
  S filtrem Vše/Hotovo se zobrazuje dál.

## Úpravy 25. kolo – poslední návštěva Bara u Primed modů
- Ceny a datum poslední návštěvy se berou z wiki modulu `Module:Baro/data` při každém buildu (`scripts/baro.mjs`):
  poslední datum z `OfferingDates` (cross-platform) a `PcOfferingDates`. Když wiki není dostupná, použije se
  `scripts/baro-snapshot.json` (commitnutý; `npm run data` ho obnoví). Natvrdo zapsaný ceník v data-config zmizel.
- Aktualizace: build běží po každém pushi, v pondělí (nová herní data) a nově i v sobotu, aby se po páteční návštěvě
  Bara datum projevilo ještě během ní. Závisí to i na tom, kdy wiki editoři modul doplní.
- Dlaždice Primed modu: řádek 1 název, řádek 2 cena (d žlutě, c modře, případně typ jako Shotgun),
  řádek 3 „Naposledy u Bara …“.
- Rarita ani druh modu (Shotgun, Melee…) se u dlaždic už nevypisují nikde. Rarita je vidět jen jako barva názvu
  jako ve hře: Common bronzová, Uncommon stříbrná, Rare zlatá, Legendary fialová; navíc vlastní „rarity“ Galvanized (šedá)
  a Archon (červená) podle začátku názvu – ve hře jsou to Rare / Legendary. Druh určuje sekce, ve které mod je.
  Nad seznamem je legenda „Barva názvu = rarita: Common Uncommon Rare Legendary“ v těch barvách.
  Šance / cena / odznak je vpravo na řádku s názvem (na úzkých dlaždicích se zalomí pod něj, zarovnaná vpravo);
  Primed mody od Bara mají pevné 3 řádky (název, cena, poslední návštěva). Dlaždice v řádku mřížky mají stejnou výšku.
  Zaškrtnutý mod už nemá zelený název – stav ukazuje zelený rámeček a zatržítko.

## Úpravy 26. kolo – dokončené skupiny modů dole
- Skupina, ve které máš zaškrtnuté všechny mody, se přesune na konec seznamu (i v odkazech nahoře); ostatní si drží
  pořadí. S filtrem „Chybí“ dokončené skupiny dál úplně mizí.
- Supabase SDK (~220 kB) se stahuje jen tomu, kdo může být přihlášený (uložená session `sb-…` v localStorage nebo
  návrat z přihlašovacího odkazu v URL), jinak až po kliknutí na přihlášení. Nepřihlášení návštěvníci ho nestahují.
- Záloha na stránce Účet: „Stáhnout zálohu“ uloží celý postup včetně zápisků jako JSON, „Nahrát zálohu“ jen doplní,
  co chybí (nic nesmaže ani nepřepíše; zápisek s jiným textem přidá jako novou stránku – stejná logika jako při
  přihlášení). Soubor bez `app: "warframe-checklist"` se odmítne, neznámé druhy záznamů se přeskočí.

## Úpravy 27. kolo – Přehled jako rozcestník
- Karty postupu: Prime sety, Mastery, Helminth, Mody a nově Landing Craft (postavené lodě). Každá ukazuje procenta,
  kolik zbývá a celá karta vede na danou záložku rovnou s filtrem „Chybí“ (`?filter=missing`; čte ho
  `TrackerToolbar` až v prohlížeči, stránky jsou prerenderované). Hotová kategorie je zelená a vede bez filtru.
- „Nejblíž dokončení“: rozdělaná, nedokončená skupina s nejvyšším podílem hotového (při shodě ta, kde zbývá méně) –
  skupiny modů, kategorie Prime parts a Mastery, Helminth, Landing Craft. Odkaz na skupinu modů ji i rozbalí.

## Úpravy 28. kolo – Prime parts, Mastery Rank, Helminth
- Primed mody: Daily Tribute má odznak vlevo pod názvem a řádek „Odměna za přihlašování“, takže všechny Primed dlaždice
  mají 3 řádky jako Baro mody. Mřížka max. 3 sloupce, aby se dlouhé názvy vešly na řádek (na mobilu 2 sloupce,
  dlouhé názvy se zalomí, dlaždice v řádku mají stejnou výšku).
- Wiki „i“ je kreslené SVG místo kurzívního písmene, které se podle fontu a pozice posouvalo mimo střed kroužku.
- Prime parts: Blueprint je vždy první, zbraně potřebné na craft (Bronco Prime u Akbronco) vždy poslední. Akimbo zbraně mají jako součástku zbraň, ze které se craftí (Akbronco Prime:
  Bronco Prime ×2) – WFItems ji uvádí dvakrát bez ceny v ducatech, sloučí se do jednoho řádku s počítadlem.
  Kavasa Prime Kubrow Collar přidán do Companions (`EXTRA_PRIMES` v data-config, ve WFItems je jako „Skin“).
  Každá vlastněná součástka má zelený řádek, rozdělaná (1/2) jantarový.
- Řazení: Prime parts Výchozí / A–Z / Nejméně chybí (hotové na konec); Mastery Výchozí / A–Z / Nemasterované první.
- Mastery Rank z vyplněných položek pod kartami na stránce Mastery: MR N = 2 500 × N² XP, po MR 30 každý Legendary
  rank +147 500 (wiki). XP za položku se počítá při buildu: 200 × max. rank pro warframy, companiony, Archwingy,
  Necramechy a K-Drivy, 100 × max. rank pro zbraně (max. rank 40 u Kuva/Tenet/Coda, Paracesis a Necramechů).
  Star chart, junctions a intrinsics se nepočítají – je to napsané pod odhadem.
- Daily Tribute Primed mody: „Odměna za přihlášení ve dny 200, 400, 600, 900“ (Primed Sure Footed až od dne 400; wiki).
- Součástku prime itemu odklikneš kliknutím kamkoli na řádek: jednu přepne, u 2× jen přidává kus (max. do
  potřebného počtu, ubrat jde jen tlačítkem −). Checkbox / počítadlo dál fungují; zkratka na řádku je jen pro myš a dotyk, klávesnice používá ovládání vpravo.
- Helminth: dvě sbalitelné skupiny (Helminth schopnosti, Subsume schopnosti); hotová skupina se přesune dolů.

## Úpravy 29. kolo – mastery mimo codex
- Pod odhadem Mastery Ranku jsou další zdroje (wiki, Total Mastery): Star Chart (všechny nody 14 569 XP, jedno políčko,
  protože ne každý nod dává XP), Junctions 0–13 × 1 000, totéž pro Steel Path; Railjack Intrinsics (Tactical, Piloting,
  Gunnery, Engineering, Command) a Drifter Intrinsics (Combat, Riding, Opportunity, Endurance) 0–10 × 1 500 za rank;
  Plexus 6 000 (není v datech WFItems). Ukládají se jako `mastered` s klíčem `source:<id>` a hodnotou = počet,
  takže není potřeba migrace v Supabase.
- Do Codexu (Modular) přibyly Amp prismy (8) a sekundární Kitguny Sporelacer a Vermisplicer – WFItems je nemá
  označené jako masterable (`EXTRA_MASTERY`). Drobné rozdíly vůči wiki zůstávají (robotické zbraně, exkluzivní věci).

## Úpravy 30. kolo – Crafted, ducaty, relikvie, obchodníci, sdílení
- Prime parts: tlačítko „Vše“ je „Crafted“. Crafted item má zelený rámeček (zlatý, až když má přebytečné součástky) a řádky součástek se přepnou na počítání
  navíc dropnutých kusů (klíč `<součástka>/extra`, 0–999); nahoře je řádek „Přebytečné součástky: N · X ducatů“.
  Filtr Vše / Crafted / Necrafted / Ducaty (crafted s přebytky). Crafted se počítá jako kompletní.
- Relikvie u součástek (z dropů WFItems, rarita podle Intact) jsou schované pod „▸ Relics“ (pojem Relic se nepřekládá), aby karty nebyly přecpané;
  čip odkazuje na wiki, vaultované jsou zašedlé a řazené až za dostupné.
- Baro a Varzia: při buildu vzniká `store-index.json` (poslední část cesty itemu → prime / mod / mastery / relikvie),
  stahuje se jen když je obchodník na stanici. Zlatá tečka = ještě nemáš (u relikvie: padá z ní díl, který ti chybí),
  v hlavičce „Chybí ti: N“; u Bara jsou chybějící věci nahoře.
- Prime Resurgence ukazuje jen prime itemy a vedle nich Relics (bez balíčků a kosmetiky), každá s „i“ na wiki, bez cen
  (Varzia prodává za Aya, API je vrací v polích ducats/credits).
- Sdílení: migrace `0004_share_links.sql` (tabulka `share_links` + RPC `get_shared_progress`, bez zápisků).
  Odkaz `/share/?id=…` přepne aplikaci do režimu jen pro čtení (sessionStorage, modrý pruh nahoře, „Zpět na můj postup“).
  Odkaz vytvoříš / zrušíš na stránce Účet (jen přihlášený).
- Sdílený odkaz: záložka Zápisky je skrytá (a stránka napíše, že se nesdílí); v režimu jen pro čtení se checkboxy,
  dlaždice, řádky součástek ani počítadla při najetí myší nezvýrazní (varianta `edit-hover` v app.css, třída `read-only` na `<html>`).
- Prime Resurgence: věc, kterou už máš (a Relic, ze které ti nic nechybí), je přeškrtnutá bez tečky; odznak „Právě tady“
  u Varzie není (je tam skoro pořád).
