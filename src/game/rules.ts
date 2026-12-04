export type Language = "en" | "tr";
export type MetaKey = "attack" | "health" | "magnet" | "gold";

export function detectDeviceLanguage(navLanguage?: string): Language {
  const lang =
    navLanguage ??
    (typeof navigator !== "undefined" ? navigator.language || navigator.languages?.[0] : "");
  return typeof lang === "string" && lang.toLowerCase().startsWith("tr") ? "tr" : "en";
}
export type Upgrade =
  | "projectile"
  | "rate"
  | "aura"
  | "pierce"
  | "speed"
  | "heal"
  | "crit"
  | "regen"
  | "damage"
  | "orbital"
  | "drone"
  | "nova"
  | "evoStorm"
  | "evoGlacial"
  | "evoSniper";
export type BiomeId = 1 | 2 | 3 | 4 | 5;
export type ChapterId = number;
export type Difficulty = "normal" | "hard" | "nightmare";
export type GameMode = "campaign" | "endless";
export type KnightClass = "sentinel" | "vanguard" | "spectre" | "pyro" | "valkyrie" | "titan";
export type QuestId = "kills" | "bosses" | "survive";

export interface ChapterConfig {
  id: ChapterId;
  act: BiomeId;
  biome: BiomeId;
  code: string;
  threatLevel: number;
  waves: number;
  isActFinal: boolean;
  victoryGold: number;
  goldDropScale: number;
  hpScale: number;
  speedScale: number;
}

export interface DifficultyConfig {
  id: Difficulty;
  enemyScale: number;
  goldScale: number;
}

export interface ClassConfig {
  id: KnightClass;
  cost: number;
  hpBonus: number;
  speedMult: number;
  damageMult: number;
  fireRateMult: number;
  baseProjectiles: number;
  spread: number;
  bulletSpeed: number;
  bulletLife: number;
  piercing: boolean;
  portrait: string;
}

export interface QuestConfig {
  id: QuestId;
  target: number;
  reward: number;
}

export interface DailyState {
  date: string;
  progress: Record<QuestId, number>;
  claimed: Record<QuestId, boolean>;
}

export interface LoginRewardState {
  day: number;
  lastClaimDate: string | null;
}

export interface EventSaveState {
  progress: Record<string, number>;
  claimed: Record<string, boolean>;
  meta?: Record<string, string | number | boolean>;
  updatedAt?: number;
}

export type ChapterClears = Record<ChapterId, Record<Difficulty, boolean>>;

export const SAVE_VERSION = 2;
export const TOTAL_ACTS = 5;
export const CHAPTERS_PER_ACT = 10;
export const TOTAL_CHAPTERS = TOTAL_ACTS * CHAPTERS_PER_ACT;
export const ACT_IDS: BiomeId[] = [1, 2, 3, 4, 5];
export const CHAPTER_WAVES = 10;
export const STANDARD_CHAPTER_WAVES = 7;
export const MINI_BOSS_WAVE = 5;
export const FINAL_BOSS_WAVE = 10;
export const WAVE_DURATION_SECONDS = 18;
export const BASE_META_LEVEL = 12;
export const MAX_META_LEVEL = 20;
export const BASE_DASH_COOLDOWN = 5;
export const MAX_CLASS_MASTERY = 5;
export const CLASS_MASTERY_COSTS = [0, 500, 900, 1500, 2400] as const;
export const LOGIN_REWARDS = [500, 1000, 1750, 2500, 4000, 6000, 12000] as const;

export function getActForChapter(chapter: ChapterId): BiomeId {
  const clamped = Math.min(TOTAL_CHAPTERS, Math.max(1, Math.floor(chapter || 1)));
  return Math.min(TOTAL_ACTS, Math.ceil(clamped / CHAPTERS_PER_ACT)) as BiomeId;
}

export function getBiomeForChapter(chapter: ChapterId): BiomeId {
  return getActForChapter(chapter);
}

export function isActFinalChapter(chapter: ChapterId): boolean {
  const clamped = Math.min(TOTAL_CHAPTERS, Math.max(1, Math.floor(chapter || 1)));
  return clamped % CHAPTERS_PER_ACT === 0;
}

export function getChapterWaves(chapter: ChapterId): number {
  return isActFinalChapter(chapter) ? CHAPTER_WAVES : STANDARD_CHAPTER_WAVES;
}

export const CHAPTERS: ChapterConfig[] = Array.from({ length: TOTAL_CHAPTERS }, (_, idx) => {
  const id = idx + 1;
  const act = getActForChapter(id);
  const t = (id - 1) / (TOTAL_CHAPTERS - 1);
  const isActFinal = isActFinalChapter(id);
  const hpScale = Number((1 + 3.2 * t + 5.3 * Math.pow(t, 1.85)).toFixed(2));
  const speedScale = Number((1 + 0.38 * Math.pow(t, 0.8)).toFixed(2));
  const rawVictory =
    400 + (id - 1) * 120 + Math.pow(t, 1.8) * 10000 + (isActFinal ? act * 1000 : 0);
  const victoryGold = Math.round(rawVictory / 50) * 50;
  const goldDropScale = Number((1 + 3.0 * t + 11.0 * Math.pow(t, 1.75)).toFixed(2));
  return {
    id,
    act,
    biome: act,
    code: String(id).padStart(2, "0"),
    threatLevel: act,
    waves: getChapterWaves(id),
    isActFinal,
    victoryGold,
    goldDropScale,
    hpScale,
    speedScale,
  };
});

export const CHAPTER_IDS: ChapterId[] = CHAPTERS.map((chapter) => chapter.id);

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  normal: { id: "normal", enemyScale: 1.0, goldScale: 1.0 },
  hard: { id: "hard", enemyScale: 1.5, goldScale: 1.5 },
  nightmare: { id: "nightmare", enemyScale: 2.2, goldScale: 2.2 },
};

export const KNIGHT_CLASSES: Record<KnightClass, ClassConfig> = {
  sentinel: {
    id: "sentinel",
    cost: 0,
    hpBonus: 0,
    speedMult: 1,
    damageMult: 1,
    fireRateMult: 1,
    baseProjectiles: 1,
    spread: 0.12,
    bulletSpeed: 560,
    bulletLife: 0.95,
    piercing: false,
    portrait: "/void-knight.webp",
  },
  vanguard: {
    id: "vanguard",
    cost: 10000,
    hpBonus: 30,
    speedMult: 0.96,
    damageMult: 0.78,
    fireRateMult: 0.85,
    baseProjectiles: 5,
    spread: 0.16,
    bulletSpeed: 490,
    bulletLife: 0.44,
    piercing: false,
    portrait: "/vanguard.webp",
  },
  spectre: {
    id: "spectre",
    cost: 25000,
    hpBonus: -10,
    speedMult: 1.12,
    damageMult: 1.25,
    fireRateMult: 1.05,
    baseProjectiles: 1,
    spread: 0.08,
    bulletSpeed: 980,
    bulletLife: 0.72,
    piercing: true,
    portrait: "/spectre.webp",
  },
  pyro: {
    id: "pyro",
    cost: 50000,
    hpBonus: 15,
    speedMult: 1.02,
    damageMult: 0.62,
    fireRateMult: 2.35,
    baseProjectiles: 3,
    spread: 0.22,
    bulletSpeed: 420,
    bulletLife: 0.52,
    piercing: true,
    portrait: "/pyro.webp",
  },
  valkyrie: {
    id: "valkyrie",
    cost: 100000,
    hpBonus: 0,
    speedMult: 1.18,
    damageMult: 1.05,
    fireRateMult: 1.12,
    baseProjectiles: 1,
    spread: 0.1,
    bulletSpeed: 840,
    bulletLife: 0.72,
    piercing: false,
    portrait: "/valkyrie.webp",
  },
  titan: {
    id: "titan",
    cost: 250000,
    hpBonus: 80,
    speedMult: 0.86,
    damageMult: 1.65,
    fireRateMult: 0.68,
    baseProjectiles: 2,
    spread: 0.16,
    bulletSpeed: 460,
    bulletLife: 0.95,
    piercing: false,
    portrait: "/titan.webp",
  },
};

export const KNIGHT_CLASS_IDS = Object.keys(KNIGHT_CLASSES) as KnightClass[];

export function isValidKnightClass(value: unknown): value is KnightClass {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(KNIGHT_CLASSES, value);
}

export const DAILY_QUESTS: QuestConfig[] = [
  { id: "kills", target: 250, reward: 600 },
  { id: "bosses", target: 2, reward: 1000 },
  { id: "survive", target: 300, reward: 800 },
];

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createDailyState(date = getTodayKey()): DailyState {
  return {
    date,
    progress: { kills: 0, bosses: 0, survive: 0 },
    claimed: { kills: false, bosses: false, survive: false },
  };
}

export function createInitialClassMastery(): Record<KnightClass, number> {
  const mastery = {} as Record<KnightClass, number>;
  for (const id of KNIGHT_CLASS_IDS) {
    mastery[id] = 1;
  }
  return mastery;
}

export function createInitialLoginReward(): LoginRewardState {
  return { day: 0, lastClaimDate: null };
}

export function createEmptyClears(): ChapterClears {
  const clears = {} as ChapterClears;
  for (const ch of CHAPTER_IDS) {
    clears[ch] = { normal: false, hard: false, nightmare: false };
  }
  return clears;
}

export function getChapterConfig(id: ChapterId): ChapterConfig {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0]!;
}

export interface Save {
  version: number;
  updatedAt?: number;
  gold: number;
  best: number;
  bestEndlessWave: number;
  language: Language;
  muted: boolean;
  haptics: boolean;
  chestAt: number;
  meta: Record<MetaKey, number>;
  unlockedChapter: ChapterId;
  completedChapters: ChapterId[];
  chapterClears: ChapterClears;
  selectedChapter: ChapterId;
  selectedDifficulty: Difficulty;
  selectedMode: GameMode;
  unlockedClasses: KnightClass[];
  selectedClass: KnightClass;
  classMastery: Record<KnightClass, number>;
  daily: DailyState;
  loginReward: LoginRewardState;
  seenStories: ChapterId[];
  events: Record<string, EventSaveState>;
}

export const initialSave: Save = {
  version: SAVE_VERSION,
  gold: 0,
  best: 0,
  bestEndlessWave: 0,
  language: "en",
  muted: false,
  haptics: true,
  chestAt: 0,
  meta: { attack: 0, health: 0, magnet: 0, gold: 0 },
  unlockedChapter: 1,
  completedChapters: [],
  chapterClears: createEmptyClears(),
  selectedChapter: 1,
  selectedDifficulty: "normal",
  selectedMode: "campaign",
  unlockedClasses: ["sentinel"],
  selectedClass: "sentinel",
  classMastery: createInitialClassMastery(),
  daily: createDailyState(),
  loginReward: createInitialLoginReward(),
  seenStories: [],
  events: {},
};

export const CHEST_GOLD = 500;
export const CHEST_COOLDOWN = 300_000;
export const REVIVE_SECONDS = 5;
export const AD_SECONDS = 2;

export function supplyChestGold(unlockedChapter: ChapterId | number): number {
  const ch = clampChapter(unlockedChapter);
  const act = getActForChapter(ch);
  return CHEST_GOLD + (act - 1) * 1000 + (ch - 1) * 150;
}

export function chapterGoldDropMultiplier(
  chapter: ChapterId,
  mode: GameMode = "campaign",
  endlessWave = 1,
): number {
  if (mode === "endless") {
    return Number((1 + Math.min(14, Math.max(0, endlessWave - 1) * 0.45)).toFixed(2));
  }
  return getChapterConfig(clampChapter(chapter)).goldDropScale;
}

export const metaCost = (level: number) =>
  level >= BASE_META_LEVEL ? 1000 + (level - BASE_META_LEVEL) * 400 : 100 + level * 75;
export const isOverclockTier = (level: number) => level >= BASE_META_LEVEL;
export const overclockLevelCount = (level: number) => Math.max(0, level - BASE_META_LEVEL);

export const attackDamageMultiplier = (level: number) =>
  1 + Math.min(BASE_META_LEVEL, level) * 0.12 + overclockLevelCount(level) * 0.15;

export const orbitalDamageMultiplier = (level: number) =>
  1 + Math.min(BASE_META_LEVEL, level) * 0.1 + overclockLevelCount(level) * 0.15;

export const goldBonusMultiplier = (level: number) =>
  1 + Math.min(BASE_META_LEVEL, level) * 0.1 + overclockLevelCount(level) * 0.15;

export const magnetRangeForLevel = (level: number) => 80 + Math.min(BASE_META_LEVEL, level) * 22;

export const dashCooldownSeconds = (magnetLevel: number) =>
  Math.max(2, BASE_DASH_COOLDOWN - overclockLevelCount(magnetLevel) * 0.25);

export const xpBonusMultiplier = (magnetLevel: number) =>
  1 + overclockLevelCount(magnetLevel) * 0.03;

export const bossWave = (wave: number) => wave > 0 && wave % 3 === 0;
export const isMiniBossWave = (wave: number) => wave === MINI_BOSS_WAVE;
export const isFinalBossWave = (wave: number, chapter: ChapterId = 10) =>
  wave === getChapterWaves(chapter);
export const chapterVictoryGold = (chapter: ChapterId, difficulty: Difficulty = "normal") =>
  Math.round(getChapterConfig(chapter).victoryGold * DIFFICULTIES[difficulty].goldScale);
export const reviveHealth = (max: number) => max * 0.5;
export const startingHealth = (level: number, classId: KnightClass = "sentinel") =>
  Math.max(
    50,
    100 +
      Math.min(BASE_META_LEVEL, level) * 20 +
      overclockLevelCount(level) * 35 +
      KNIGHT_CLASSES[classId].hpBonus,
  );
export const upgradedFireRate = (rate: number) => rate * 1.2;
export const addedProjectile = (count: number) => count + 1;
export const collectedGold = (gold: number, doubled: boolean) => gold * (doubled ? 2 : 1);

export function masteryCost(level: number): number {
  if (level < 1 || level >= MAX_CLASS_MASTERY) return 0;
  return CLASS_MASTERY_COSTS[level] ?? 0;
}

export function masteryUpgradeSteps(masteryLevel: number): number {
  return Math.max(0, Math.min(MAX_CLASS_MASTERY, masteryLevel) - 1);
}

export function sentinelFireRateMultiplier(masteryLevel: number): number {
  return 1 + masteryUpgradeSteps(masteryLevel) * 0.06;
}

export function vanguardCloseDamageMultiplier(masteryLevel: number): number {
  return 1 + masteryUpgradeSteps(masteryLevel) * 0.1;
}

export function vanguardKillHealAmount(masteryLevel: number): number {
  const steps = masteryUpgradeSteps(masteryLevel);
  if (steps <= 0) return 0;
  if (steps === 1) return 1;
  if (steps <= 3) return 2;
  return 3;
}

export function spectreCritBonus(masteryLevel: number): number {
  return masteryUpgradeSteps(masteryLevel) * 0.03;
}

export function spectreCritMultiplierBonus(masteryLevel: number): number {
  return masteryUpgradeSteps(masteryLevel) * 0.15;
}

export function pyroBurnDamageMultiplier(masteryLevel: number): number {
  return 1 + masteryUpgradeSteps(masteryLevel) * 0.15;
}

export function pyroBurnDuration(masteryLevel: number): number {
  return 2.4 + masteryUpgradeSteps(masteryLevel) * 0.4;
}

export function valkyrieChainTargets(masteryLevel: number): number {
  const steps = masteryUpgradeSteps(masteryLevel);
  return 3 + (steps >= 4 ? 2 : steps >= 2 ? 1 : 0);
}

export function valkyrieChainDamageMultiplier(masteryLevel: number): number {
  return 1 + masteryUpgradeSteps(masteryLevel) * 0.1;
}

export function valkyrieSpeedMultiplier(masteryLevel: number): number {
  return 1 + masteryUpgradeSteps(masteryLevel) * 0.04;
}

export function titanExplosionDamageMultiplier(masteryLevel: number): number {
  return 1 + masteryUpgradeSteps(masteryLevel) * 0.12;
}

export function titanBlastRadius(masteryLevel: number): number {
  return 112 + masteryUpgradeSteps(masteryLevel) * 12;
}

export function damageReductionFraction(
  healthLevel: number,
  classId: KnightClass = "sentinel",
  masteryLevel = 1,
): number {
  const healthDr = overclockLevelCount(healthLevel) * 0.015;
  const classDr =
    classId === "sentinel" || classId === "titan" ? masteryUpgradeSteps(masteryLevel) * 0.02 : 0;
  return Math.min(0.6, healthDr + classDr);
}

export function clampChapter(value: unknown): ChapterId {
  if (typeof value === "number" && Number.isFinite(value)) {
    const n = Math.min(TOTAL_CHAPTERS, Math.max(1, Math.floor(value)));
    return n as ChapterId;
  }
  return 1;
}

export function isDifficultyUnlocked(
  save: Save,
  chapter: ChapterId,
  difficulty: Difficulty,
): boolean {
  if (chapter > save.unlockedChapter) return false;
  if (difficulty === "normal") return true;
  if (difficulty === "hard") return Boolean(save.chapterClears[chapter]?.normal);
  return Boolean(save.chapterClears[chapter]?.hard);
}

export function isEndlessUnlocked(save: Save): boolean {
  return Boolean(save.chapterClears[1]?.normal) || save.completedChapters.includes(1);
}

export function syncDailyState(save: Save, today = getTodayKey()): Save {
  if (save.daily.date === today) return save;
  return { ...save, daily: createDailyState(today) };
}

export function recordRunProgress(
  save: Save,
  kills: number,
  bossKills: number,
  seconds: number,
  today = getTodayKey(),
): Save {
  const synced = syncDailyState(save, today);
  return {
    ...synced,
    daily: {
      ...synced.daily,
      progress: {
        kills: synced.daily.progress.kills + Math.max(0, Math.floor(kills)),
        bosses: synced.daily.progress.bosses + Math.max(0, Math.floor(bossKills)),
        survive: synced.daily.progress.survive + Math.max(0, Math.floor(seconds)),
      },
    },
  };
}

export function canClaimQuest(save: Save, questId: QuestId): boolean {
  const cfg = DAILY_QUESTS.find((q) => q.id === questId);
  if (!cfg) return false;
  return !save.daily.claimed[questId] && save.daily.progress[questId] >= cfg.target;
}

export function claimQuest(save: Save, questId: QuestId, doubled: boolean): Save {
  const cfg = DAILY_QUESTS.find((q) => q.id === questId);
  if (!cfg || !canClaimQuest(save, questId)) return save;
  return {
    ...save,
    gold: save.gold + collectedGold(cfg.reward, doubled),
    daily: {
      ...save.daily,
      claimed: { ...save.daily.claimed, [questId]: true },
    },
  };
}

export function canClaimLoginReward(save: Save, today = getTodayKey()): boolean {
  return save.loginReward.lastClaimDate !== today;
}

export function currentLoginRewardAmount(save: Save): number {
  const index = Math.max(0, Math.min(LOGIN_REWARDS.length - 1, save.loginReward.day));
  return LOGIN_REWARDS[index] ?? LOGIN_REWARDS[0];
}

export function claimLoginReward(save: Save, doubled: boolean, today = getTodayKey()): Save {
  if (!canClaimLoginReward(save, today)) return save;
  const award = collectedGold(currentLoginRewardAmount(save), doubled);
  return {
    ...save,
    gold: save.gold + award,
    loginReward: {
      day: (save.loginReward.day + 1) % LOGIN_REWARDS.length,
      lastClaimDate: today,
    },
  };
}

export function unlockOrSelectClass(save: Save, classId: KnightClass): Save {
  if (save.unlockedClasses.includes(classId)) {
    return { ...save, selectedClass: classId };
  }
  const cost = KNIGHT_CLASSES[classId].cost;
  if (save.gold < cost) return save;
  return {
    ...save,
    gold: save.gold - cost,
    unlockedClasses: [...save.unlockedClasses, classId],
    selectedClass: classId,
  };
}

export function upgradeClassMastery(save: Save, classId: KnightClass): Save {
  if (!save.unlockedClasses.includes(classId)) return save;
  const current = save.classMastery[classId] ?? 1;
  if (current >= MAX_CLASS_MASTERY) return save;
  const cost = masteryCost(current);
  if (cost <= 0 || save.gold < cost) return save;
  return {
    ...save,
    gold: save.gold - cost,
    classMastery: {
      ...save.classMastery,
      [classId]: current + 1,
    },
  };
}

export function markStorySeen(save: Save, chapter: ChapterId): Save {
  const clamped = clampChapter(chapter);
  if (save.seenStories.includes(clamped)) return save;
  return {
    ...save,
    seenStories: [...save.seenStories, clamped].sort((a, b) => a - b),
  };
}

export function isChapterCompleted(save: Save, chapter: ChapterId): boolean {
  const clamped = clampChapter(chapter);
  if (save.completedChapters.includes(clamped)) return true;
  const clears = save.chapterClears[clamped];
  return Boolean(clears?.normal || clears?.hard || clears?.nightmare);
}

export function shouldShowChapterBriefing(
  save: Save,
  chapter: ChapterId,
  mode: GameMode = save.selectedMode,
): boolean {
  if (mode !== "campaign") return false;
  const clamped = clampChapter(chapter);
  if (clamped > save.unlockedChapter) return false;
  if (isChapterCompleted(save, clamped)) return false;
  if (save.seenStories.includes(clamped)) return false;
  return true;
}

export function completeChapter(
  save: Save,
  chapter: ChapterId,
  runGold: number,
  doubled: boolean,
  kills: number,
  difficulty: Difficulty = "normal",
): Save {
  const totalAward = collectedGold(runGold + chapterVictoryGold(chapter, difficulty), doubled);
  const completed = Array.from(new Set([...save.completedChapters, chapter])).sort((a, b) => a - b);
  const nextUnlocked = clampChapter(
    Math.max(save.unlockedChapter, Math.min(TOTAL_CHAPTERS, chapter + 1)),
  );
  const existingClear = save.chapterClears[chapter] ?? {
    normal: false,
    hard: false,
    nightmare: false,
  };
  const clears: ChapterClears = {
    ...save.chapterClears,
    [chapter]: {
      ...existingClear,
      [difficulty]: true,
    },
  };
  return {
    ...save,
    gold: save.gold + totalAward,
    best: Math.max(save.best, kills),
    completedChapters: completed,
    chapterClears: clears,
    unlockedChapter: nextUnlocked,
  };
}

export function buyMeta(save: Save, key: MetaKey): Save {
  if (save.meta[key] >= MAX_META_LEVEL) return save;
  const cost = metaCost(save.meta[key]);
  if (save.gold < cost) return save;
  return { ...save, gold: save.gold - cost, meta: { ...save.meta, [key]: save.meta[key] + 1 } };
}

export function createFreshSave(
  today = getTodayKey(),
  language: Language = detectDeviceLanguage(),
): Save {
  return {
    ...initialSave,
    version: SAVE_VERSION,
    language,
    meta: { ...initialSave.meta },
    completedChapters: [],
    chapterClears: createEmptyClears(),
    unlockedClasses: ["sentinel"],
    classMastery: createInitialClassMastery(),
    daily: createDailyState(today),
    loginReward: createInitialLoginReward(),
    seenStories: [],
    events: {},
  };
}

function sanitizeEventMap(rawEvents: unknown): Record<string, EventSaveState> {
  if (!rawEvents || typeof rawEvents !== "object" || Array.isArray(rawEvents)) {
    return {};
  }
  const result: Record<string, EventSaveState> = {};
  for (const [eventId, rawEntry] of Object.entries(rawEvents as Record<string, unknown>)) {
    if (!eventId || !rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;
    const entry = rawEntry as Partial<EventSaveState>;
    const progress: Record<string, number> = {};
    if (entry.progress && typeof entry.progress === "object") {
      for (const [k, v] of Object.entries(entry.progress)) {
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
          progress[k] = Math.floor(v);
        }
      }
    }
    const claimed: Record<string, boolean> = {};
    if (entry.claimed && typeof entry.claimed === "object") {
      for (const [k, v] of Object.entries(entry.claimed)) {
        if (typeof v === "boolean") claimed[k] = v;
      }
    }
    const meta: Record<string, string | number | boolean> = {};
    if (entry.meta && typeof entry.meta === "object") {
      for (const [k, v] of Object.entries(entry.meta)) {
        if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
          meta[k] = v;
        }
      }
    }
    result[eventId] = {
      progress,
      claimed,
      ...(Object.keys(meta).length > 0 ? { meta } : {}),
      ...(typeof entry.updatedAt === "number" &&
      Number.isFinite(entry.updatedAt) &&
      entry.updatedAt >= 0
        ? { updatedAt: Math.floor(entry.updatedAt) }
        : {}),
    };
  }
  return result;
}

/**
 * Migrates any legacy (pre-versioned) or partially shaped save payload into the
 * current `SAVE_VERSION` schema without losing player progress.
 */
export function migrateSave(
  raw: unknown,
  today = getTodayKey(),
  defaultLanguage: Language = detectDeviceLanguage(),
): Save {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return createFreshSave(today, defaultLanguage);
  }

  const s = raw as Partial<Save> & Record<string, unknown>;
  const clean = (v: unknown, max = Infinity) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0;
  const cleanMastery = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.min(MAX_CLASS_MASTERY, Math.max(1, Math.floor(v)))
      : 1;

  const sourceVersion = clean(s.version);
  // Stepwise v1 (5-chapter) -> v2 (50-chapter + seenStories) lossless migration
  const rawCompleted = Array.isArray(s.completedChapters)
    ? (Array.from(
        new Set(
          s.completedChapters.filter(
            (c): c is ChapterId =>
              typeof c === "number" && Number.isInteger(c) && c >= 1 && c <= TOTAL_CHAPTERS,
          ),
        ),
      ).sort((a, b) => a - b) as ChapterId[])
    : [];

  const clears = createEmptyClears();
  for (const ch of CHAPTER_IDS) {
    const rawCh = s.chapterClears?.[ch];
    clears[ch] = {
      normal: rawCh?.normal === true || rawCompleted.includes(ch),
      hard: rawCh?.hard === true,
      nightmare: rawCh?.nightmare === true,
    };
  }

  const maxClearedChapter = rawCompleted.reduce((max, c) => Math.max(max, c), 0);
  const unlockedChapter = clampChapter(
    Math.max(clampChapter(s.unlockedChapter), Math.min(TOTAL_CHAPTERS, maxClearedChapter + 1)),
  );
  const completedChapters = rawCompleted;

  const selectedRaw = clampChapter(s.selectedChapter);
  const selectedChapter = selectedRaw <= unlockedChapter ? selectedRaw : unlockedChapter;
  const selectedDifficulty: Difficulty =
    s.selectedDifficulty === "hard" || s.selectedDifficulty === "nightmare"
      ? s.selectedDifficulty
      : "normal";

  const unlockedClasses: KnightClass[] = Array.isArray(s.unlockedClasses)
    ? Array.from(new Set(["sentinel" as const, ...s.unlockedClasses.filter(isValidKnightClass)]))
    : ["sentinel"];

  const selectedClass: KnightClass =
    s.selectedClass && unlockedClasses.includes(s.selectedClass) ? s.selectedClass : "sentinel";

  const classMastery = createInitialClassMastery();
  for (const classId of KNIGHT_CLASS_IDS) {
    classMastery[classId] = cleanMastery(s.classMastery?.[classId]);
  }

  const dailyRaw = s.daily;
  const daily: DailyState =
    dailyRaw && dailyRaw.date === today
      ? {
          date: today,
          progress: {
            kills: clean(dailyRaw.progress?.kills),
            bosses: clean(dailyRaw.progress?.bosses),
            survive: clean(dailyRaw.progress?.survive),
          },
          claimed: {
            kills: dailyRaw.claimed?.kills === true,
            bosses: dailyRaw.claimed?.bosses === true,
            survive: dailyRaw.claimed?.survive === true,
          },
        }
      : createDailyState(today);

  const rawLogin = s.loginReward;
  const lastClaimDate =
    typeof rawLogin?.lastClaimDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(rawLogin.lastClaimDate)
      ? rawLogin.lastClaimDate
      : null;
  const loginReward: LoginRewardState = {
    day: clean(rawLogin?.day, LOGIN_REWARDS.length - 1),
    lastClaimDate,
  };

  const seenStories: ChapterId[] =
    sourceVersion >= 2 && Array.isArray(s.seenStories)
      ? Array.from(
          new Set(
            s.seenStories.filter(
              (c): c is ChapterId =>
                typeof c === "number" && Number.isInteger(c) && c >= 1 && c <= TOTAL_CHAPTERS,
            ),
          ),
        ).sort((a, b) => a - b)
      : [];

  const endlessAllowed = Boolean(clears[1]?.normal) || completedChapters.includes(1);
  const selectedMode: GameMode =
    s.selectedMode === "endless" && endlessAllowed ? "endless" : "campaign";

  const updatedAt = clean(s.updatedAt);

  return {
    version: SAVE_VERSION,
    ...(updatedAt > 0 ? { updatedAt } : {}),
    gold: clean(s.gold),
    best: clean(s.best),
    bestEndlessWave: clean(s.bestEndlessWave),
    language: s.language === "tr" ? "tr" : s.language === "en" ? "en" : defaultLanguage,
    muted: s.muted === true,
    haptics: s.haptics !== false,
    chestAt: clean(s.chestAt),
    meta: {
      attack: clean(s.meta?.attack, MAX_META_LEVEL),
      health: clean(s.meta?.health, MAX_META_LEVEL),
      magnet: clean(s.meta?.magnet, MAX_META_LEVEL),
      gold: clean(s.meta?.gold, MAX_META_LEVEL),
    },
    unlockedChapter,
    completedChapters,
    chapterClears: clears,
    selectedChapter,
    selectedDifficulty,
    selectedMode,
    unlockedClasses,
    selectedClass,
    classMastery,
    daily,
    loginReward,
    seenStories,
    events: sanitizeEventMap(s.events),
  };
}

export function parseSaveJson(
  rawJson: string | null | undefined,
  today = getTodayKey(),
): Save | null {
  if (!rawJson) return null;
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return migrateSave(parsed, today);
  } catch {
    return null;
  }
}

export function loadSave(today = getTodayKey()): Save {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem("void-knight-save") ?? "null");
    return migrateSave(raw, today);
  } catch {
    return createFreshSave(today);
  }
}

export const upgrades: Upgrade[] = [
  "projectile",
  "rate",
  "aura",
  "pierce",
  "speed",
  "heal",
  "crit",
  "regen",
  "damage",
  "orbital",
  "drone",
  "nova",
];

export const evolutionUpgrades: Upgrade[] = ["evoStorm", "evoGlacial", "evoSniper"];

export function isEvolutionUpgrade(upgrade: Upgrade): boolean {
  return evolutionUpgrades.includes(upgrade);
}

export function choices(
  excluded: Upgrade[] = [],
  readyEvolutions: Upgrade[] = [],
  avoid: Upgrade[] = [],
): Upgrade[] {
  const availableEvos = readyEvolutions.filter((u) => !excluded.includes(u));
  const pool = upgrades.filter((u) => !excluded.includes(u));
  const freshPool = pool.filter((u) => !avoid.includes(u));
  const pickPool = freshPool.length >= 3 ? freshPool : pool;
  if (availableEvos.length > 0) {
    const freshEvos = availableEvos.filter((u) => !avoid.includes(u));
    const evoPool = freshEvos.length > 0 ? freshEvos : availableEvos;
    const pickedEvo = [...evoPool].sort(() => Math.random() - 0.5).slice(0, 1);
    const regularSource = freshPool.length >= 2 ? freshPool : pool;
    const regular = [...regularSource].sort(() => Math.random() - 0.5).slice(0, 2);
    return [...pickedEvo, ...regular].sort(() => Math.random() - 0.5);
  }
  return [...pickPool].sort(() => Math.random() - 0.5).slice(0, 3);
}
