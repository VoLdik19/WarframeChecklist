/** Czech UI texts – the reference dictionary. Every key here must exist in en.ts (enforced by its type). */
export const cs = {
  // common
  'common.all': 'Vše',
  'common.missing': 'Chybí',
  'common.done': 'Hotovo',
  'common.loading': 'Načítám…',
  'common.nothingHere': 'Nic tu není.',
  'common.noMatch': 'Nic neodpovídá filtru.',
  'common.statusFilter': 'Filtr stavu',
  'common.search': 'Hledat…',
  'common.updating': 'probíhá aktualizace…',
  'common.add': 'Přidat',
  'common.remove': 'Ubrat',
  'common.openWiki': 'Otevřít {name} na Warframe wiki',
  'common.owned': '{done}/{total} vlastním',
  'common.subsumed': 'Subsumed',
  'common.vaulted': 'Vaulted',
  'common.everythingTab': 'Všechno',

  // navigation & layout
  'nav.main': 'Hlavní navigace',
  'nav.overview': 'Přehled',
  'nav.primes': 'Prime parts',
  'nav.mastery': 'Mastery',
  'nav.helminth': 'Helminth',
  'nav.mods': 'Mody',
  'nav.account': 'Účet',
  'footer.data': 'Data:',
  'footer.disclaimer': 'Neoficiální fan projekt, nesouvisí s Digital Extremes.',

  // sync state
  'sync.error': 'Chyba ukládání',
  'sync.loading': 'Načítám…',
  'sync.saving': 'Ukládám…',
  'sync.synced': 'Synchronizováno',
  'sync.local': 'Lokální režim',
  'sync.idle': 'Připraveno',
  'storage.local': 'Lokálně (tento prohlížeč)',
  'storage.supabase': 'Supabase (synchronizováno)',

  // dashboard
  'dash.title': 'Přehled',
  'dash.description': "Živý stav Origin systému – cykly open world map, Baro Ki'Teer, sortie, fisury a slevy.",
  'dash.updated': 'Aktualizováno {time}',
  'dash.error': 'Nepodařilo se načíst worldstate: {error} Zkusím to znovu za chvíli.',
  'dash.stale': 'Zobrazuji poslední načtená data, zkusím to znovu za chvíli. {error}',
  'dash.loading': 'Načítám worldstate…',
  'overview.primeSets': 'Kompletní prime sety',
  'overview.mastered': 'Masterováno',
  'overview.subsumed': 'Subsumnuto (Helminth)',
  'overview.mods': 'Speciální mody',

  'cycle.nextIn': '{state} za',
  'cycle.changeIn': 'Změna za',

  'trader.here': 'Právě tady',
  'trader.onTheWay': 'Na cestě',
  'trader.leavesIn': 'Odlétá za',
  'trader.arrivesIn': 'Přiletí za',
  'trader.showLess': 'Zobrazit méně',
  'trader.showAll': 'Zobrazit vše ({count})',

  'events.title': 'Eventy & rotace',
  'events.none': 'Žádný aktivní event.',
  'mission.reset': 'Reset',
  'fissures.none': 'Žádné aktivní fisury.',
  'fissures.typeLabel': 'Typ fisur',
  'nightwave.season': 'Sezóna {season}',
  'nightwave.ends': 'Konec',
  'nightwave.daily': 'Denní',
  'nightwave.weekly': 'Týdenní',
  'market.title': 'Slevy v obchodě',
  'market.subtitle': 'Darvo + aktivní slevy v Marketu',
  'market.sold': 'prodáno {sold}/{total}',
  'market.ends': 'končí',
  'market.none': 'Momentálně žádné slevy v Marketu.',

  // prime parts
  'primes.description': 'Zapiš si každou získanou prime součástku. Díly, které recept potřebuje vícekrát, mají počítadlo.',
  'primes.tabsLabel': 'Kategorie prime itemů',
  'primes.everythingLabel': 'Všechny prime itemy',
  'primes.completeSets': '{label} – kompletní sety',
  'primes.parts': 'Součástky: {done}/{total} ({percent} %)',
  'primes.emptyCategory': 'V této kategorii nejsou žádné prime itemy.',
  'primes.collected': '{label}: získané součástky',
  'primes.search': 'Hledat prime item nebo součástku…',
  'primes.clear': 'Vymazat',
  'primes.all': 'Vše',

  // mastery
  'mastery.description':
    'Označ vše, co máš masterované – warframy, zbraně, companiony, archwingy, necramechy i modulární vybavení z codexu.',
  'mastery.tabsLabel': 'Kategorie mastery',
  'mastery.everythingLabel': 'Celý codex',
  'mastery.mastered': '{label}: masterováno',
  'mastery.emptyCategory': 'V této kategorii nejsou žádné položky.',
  'mastery.search': 'Hledat v codexu…',

  // helminth
  'helminth.description': 'Warframy, které jsi subsumnul Helminthovi, a schopnosti, které tím získáváš.',
  'helminth.subsumedFrames': 'Subsumnuté warframy',
  'helminth.availableAbilities': 'Dostupné Helminth schopnosti',
  'helminth.abilityCount': '{count}× schopnost',
  'helminth.pickAbility': 'Schopnost (neověřeno – vyber):',
  'helminth.search': 'Hledat warframe nebo schopnost…',

  // mods
  'mods.title': 'Speciální mody',
  'mods.description': 'Mody, které nepadají běžně – podle seznamů na Warframe wiki. Zaškrtni, co už máš.',
  'mods.owned': 'Vlastněné speciální mody',
  'mods.groupsLabel': 'Skupiny modů',
  'mods.search': 'Hledat mod…',
  'mods.noMatch': 'Žádné mody neodpovídají filtru.',

  // account & settings
  'account.title': 'Účet a nastavení',
  'account.description':
    'Bez přihlášení se progress ukládá jen do tohoto prohlížeče. Po přihlášení se uloží do Supabase a lokální záznamy se automaticky nahrají do účtu.',
  'account.storage': 'Úložiště',
  'account.status': 'Stav: {status}',
  'account.login': 'Přihlášení',
  'account.notConfigured': 'Supabase není nakonfigurováno (chybí {vars}). Aplikace běží v lokálním režimu.',
  'account.signOut': 'Odhlásit',
  'account.orEmail': 'nebo e-mailem',
  'account.email': 'E-mail',
  'account.sending': 'Odesílám…',
  'account.sendLink': 'Poslat přihlašovací odkaz',
  'account.linkSent': 'Odkaz byl odeslán – zkontroluj e-mail.',
  'account.discord': 'Přihlásit přes Discord',
  'account.redirecting': 'Přesměrovávám…',
  'account.providerEmail': 'E-mail',
  'account.settings': 'Nastavení',
  'account.language': 'Jazyk',
  'account.theme': 'Vzhled',
  'theme.dark': 'Tmavý',
  'theme.light': 'Světlý',
  'theme.system': 'Podle systému',

  // errors
  'error.dataLoad': 'Nepodařilo se načíst data „{name}“ ({status}).',
  'error.worldstate': 'Warframe Status API odpověděla {status}.',
  'error.supabaseMissing': 'Supabase není nakonfigurováno nebo ještě není připravené.'
} as const;

export type MessageKey = keyof typeof cs;
