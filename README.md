# WFComp – Warframe companion

Statická webová aplikace (SvelteKit + TypeScript + Tailwind) se živým přehledem Warframe worldstate a trackerem progressu
(prime součástky, mastery, Helminth, speciální mody). Data o itemech pochází z lokálního buildu `@wfcd/items`,
progress se ukládá do Supabase (nebo lokálně do prohlížeče).

## Spuštění

```bash
npm install
npm run data      # vygeneruje static/data/*.json z @wfcd/items
npm run dev
```

Produkční build (statické soubory do `build/`): `npm run build` (spouští i `npm run data`).

## Supabase (volitelné)

1. Vytvoř projekt na supabase.com a spusť SQL ze `supabase/migrations/0001_user_progress.sql`.
2. V Authentication → URL Configuration přidej URL webu (např. `https://tvoje-domena/account/`) do Redirect URLs.
3. Zkopíruj `.env.example` do `.env` a vyplň `PUBLIC_SUPABASE_URL` a `PUBLIC_SUPABASE_ANON_KEY`.

Bez těchto hodnot aplikace běží v lokálním režimu (localStorage).

## Nasazení

Výstup `build/` je čistě statický. Pro hosting v podsložce (např. GitHub Pages `/<repo>`) builduj s `BASE_PATH=/<repo>`.
Krok za krokem (Supabase, GitHub, GitHub Pages / Netlify / Cloudflare) viz [DEPLOY.md](DEPLOY.md).
Detaily rozhodnutí viz [decisions.md](decisions.md), shrnutí práce viz [report.md](report.md).
