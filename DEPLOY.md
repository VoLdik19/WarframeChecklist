# Nasazení: Supabase → GitHub → internet

Postup ve třech krocích. Supabase je volitelné – bez něj aplikace funguje, jen se progress ukládá do prohlížeče.

---

## 1. Supabase (ukládání progressu do účtu)

1. Zaregistruj se na <https://supabase.com> a klikni na **New project** (free tier stačí). Vyber region blízko (např. Frankfurt)
   a zvol si heslo k databázi (aplikace ho nepotřebuje).
2. Vytvoř tabulku: v levém menu **SQL Editor → New query**, vlož celý obsah
   [`supabase/migrations/0001_user_progress.sql`](supabase/migrations/0001_user_progress.sql) a klikni na **Run**.
   V **Table Editor** pak uvidíš tabulku `user_progress`.
   Pokud jsi tabulku vytvořil dřív a aplikace hlásí `permission denied for table user_progress`, spusť ještě
   [`supabase/migrations/0002_grants.sql`](supabase/migrations/0002_grants.sql). Novější Supabase projekty totiž
   nepřidělují práva k nové tabulce automaticky.
   Pak spusť i [`supabase/migrations/0003_more_kinds.sql`](supabase/migrations/0003_more_kinds.sql) – povolí ukládání
   Landing Craft součástek a zápisků (bez ní se přihlášenému uživateli neuloží a aplikace hlásí chybu ukládání).
   Pro sdílení postupu odkazem spusť [`supabase/migrations/0004_share_links.sql`](supabase/migrations/0004_share_links.sql)
   (tabulka `share_links` a funkce `get_shared_progress`; bez ní karta Sdílení na stránce Účet hlásí, že není nastavené).
3. Zjisti klíče: **Project Settings → API** (případně **API Keys**):
   - **Project URL** (`https://xxxx.supabase.co`) → `PUBLIC_SUPABASE_URL`
   - **anon / publishable key** → `PUBLIC_SUPABASE_ANON_KEY`

   Tenhle klíč je veřejný a patří do frontendu. Data chrání Row Level Security (každý uživatel vidí jen svoje řádky).
   **Nikdy** nepoužívej `service_role` / secret klíč.
4. Nastav přihlašování: **Authentication → URL Configuration**
   - **Site URL**: adresa, kde web poběží, např. `https://<github-uzivatel>.github.io/WarframeChecklist/`
   - **Redirect URLs**: přidej
     - `http://localhost:5173/account/` (lokální vývoj)
     - `https://<github-uzivatel>.github.io/WarframeChecklist/account/` (produkce)
   
   Přihlášení e-mailem (magic link) je zapnuté ve výchozím stavu (**Authentication → Providers → Email**).
   Vestavěný e-mailový server Supabase pošle jen pár e-mailů za hodinu. Pro osobní použití to stačí; jinak nastav
   vlastní SMTP v **Authentication → Emails → SMTP Settings**.
5. **Přihlášení přes Discord** (volitelné):
   - V [Discord Developer Portal](https://discord.com/developers/applications) → tvoje aplikace → **OAuth2**
     zkopíruj **Client ID** a **Client Secret** a do **Redirects** přidej
     `https://<tvuj-projekt>.supabase.co/auth/v1/callback` (přesnou adresu ukazuje Supabase u Discord provideru).
   - V Supabase **Authentication → Providers → Discord** zapni provider a vlož Client ID a Client Secret.
   - Návrat zpět do aplikace řídí Redirect URLs z kroku 4 (`.../account/`), nic dalšího se nastavovat nemusí.
   - Další poskytovatele (Google, GitHub…) přidáš jedním záznamem v `src/lib/config/auth.ts`.
6. Lokální test: zkopíruj `.env.example` jako `.env`, doplň obě hodnoty a spusť `npm run dev`.
   Na stránce **Účet** zadej e-mail, klikni na odkaz v e-mailu a v hlavičce by se mělo objevit „Synchronizováno“.

---

## 2. GitHub (uložení kódu)

1. Na <https://github.com/new> vytvoř **prázdný** repozitář (např. `WarframeChecklist`, bez README a .gitignore).
   Může být public i private (GitHub Pages zdarma je jen pro public repozitáře, pokud nemáš placený plán).
2. V PowerShellu ve složce projektu:

```powershell
git init -b main
```

```powershell
git add .
```

```powershell
git commit -m "Initial commit"
```

```powershell
git remote add origin https://github.com/<github-uzivatel>/WarframeChecklist.git
```

```powershell
git push -u origin main
```

`.env` (tvoje klíče), `node_modules`, `build` a vygenerovaná data se díky `.gitignore` nenahrají.

---

## 3. Internet – GitHub Pages (zdarma, automaticky)

Projekt obsahuje workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), který po každém pushi
do `main` (a jednou týdně kvůli novým datům z WFItems) web sestaví a nasadí.

1. V repozitáři: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → New repository secret** – přidej:
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`
   
   (Volitelně v záložce **Variables** `PUBLIC_WF_PLATFORM` = `pc` / `ps4` / `xb1` / `swi`.)
3. **Actions → Deploy to GitHub Pages → Run workflow** (nebo stačí další push).
4. Za 1–2 minuty běží web na `https://<github-uzivatel>.github.io/WarframeChecklist/`. Tuto adresu musíš mít v Supabase
   (krok 1.4).

Workflow nastaví `BASE_PATH` na název repozitáře automaticky. Pokud repozitář přejmenuješ, uprav i Redirect URLs v Supabase.

### Alternativy (vlastní/hezčí doména, bez BASE_PATH)

**Cloudflare Pages / Netlify / Vercel**: připoj GitHub repozitář a nastav:
- Build command: `npm run build`
- Output directory: `build`
- Environment variables: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` (a **nenastavuj** `BASE_PATH`)
- Node verze 22 nebo novější

Web pak běží na kořeni domény (např. `warframe-checklist.pages.dev`). Tu adresu (`.../account/`) přidej do Redirect URLs v Supabase.

**Nejrychlejší test bez GitHubu**: spusť `npm run build` a složku `build` přetáhni na <https://app.netlify.com/drop>.
Supabase klíče se v tom případě vezmou z tvého lokálního `.env`.
