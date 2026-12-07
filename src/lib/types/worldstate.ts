/** Subset of the warframestat.us worldstate the app reads. */

interface Timed {
  id?: string;
  activation: string;
  expiry: string;
}

export interface CycleState extends Timed {
  state: string;
}

export interface VoidTrader extends Timed {
  character: string;
  location: string;
  inventory: { item: string; uniqueName?: string; ducats: number | null; credits: number | null }[];
}

export interface SortieVariant {
  missionType: string;
  modifier: string;
  node: string;
}

export interface Sortie extends Timed {
  boss?: string;
  faction?: string;
  variants: SortieVariant[];
}

export interface ArchonHunt extends Timed {
  boss?: string;
  missions: { node: string; type: string }[];
}

export interface Fissure extends Timed {
  node: string;
  missionType: string;
  enemy: string;
  tier: string;
  tierNum: number;
  isStorm: boolean;
  isHard: boolean;
}

export interface NightwaveChallenge extends Timed {
  title: string;
  desc: string;
  reputation: number;
  isDaily: boolean;
  isElite: boolean;
}

export interface Nightwave extends Timed {
  season: number;
  activeChallenges: NightwaveChallenge[];
}

export interface DailyDeal extends Timed {
  item: string;
  originalPrice: number;
  salePrice: number;
  discount: number;
  total: number;
  sold: number;
}

export interface FlashSale extends Timed {
  item: string;
  discount?: number;
  premiumOverride?: number;
  regularOverride?: number;
}

export interface WorldEvent extends Timed {
  description: string;
  node?: string;
  tooltip?: string;
}

export interface SteelPath extends Timed {
  currentReward?: { name: string; cost: number };
}

export interface WorldState {
  timestamp: string;
  earthCycle?: CycleState;
  cetusCycle?: CycleState;
  vallisCycle?: CycleState;
  cambionCycle?: CycleState;
  zarimanCycle?: CycleState;
  duviriCycle?: CycleState;
  voidTrader?: VoidTrader;
  vaultTrader?: VoidTrader;
  sortie?: Sortie;
  archonHunt?: ArchonHunt;
  fissures?: Fissure[];
  nightwave?: Nightwave;
  dailyDeals?: DailyDeal[];
  flashSales?: FlashSale[];
  events?: WorldEvent[];
  steelPath?: SteelPath;
}
