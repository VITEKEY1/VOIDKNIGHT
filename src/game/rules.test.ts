import { describe, expect, it } from "vitest";
import {
  ACT_IDS,
  AD_SECONDS,
  BASE_META_LEVEL,
  CHAPTERS,
  CHAPTER_IDS,
  CHAPTER_WAVES,
  CHEST_GOLD,
  KNIGHT_CLASSES,
  KNIGHT_CLASS_IDS,
  LOGIN_REWARDS,
  MAX_CLASS_MASTERY,
  MAX_META_LEVEL,
  REVIVE_SECONDS,
  SAVE_VERSION,
  STANDARD_CHAPTER_WAVES,
  TOTAL_CHAPTERS,
  addedProjectile,
  attackDamageMultiplier,
  bossWave,
  buyMeta,
  canClaimLoginReward,
  canClaimQuest,
  chapterGoldDropMultiplier,
  chapterVictoryGold,
  choices,
  claimLoginReward,
  claimQuest,
  collectedGold,
  completeChapter,
  createFreshSave,
  damageReductionFraction,
  dashCooldownSeconds,
  detectDeviceLanguage,
  evolutionUpgrades,
  getActForChapter,
  getBiomeForChapter,
  getChapterWaves,
  goldBonusMultiplier,
  initialSave,
  isActFinalChapter,
  isDifficultyUnlocked,
  isEndlessUnlocked,
  isEvolutionUpgrade,
  isFinalBossWave,
  isMiniBossWave,
  loadSave,
  markStorySeen,
  masteryCost,
  metaCost,
  migrateSave,
  pyroBurnDamageMultiplier,
  pyroBurnDuration,
  recordRunProgress,
  reviveHealth,
  sentinelFireRateMultiplier,
  shouldShowChapterBriefing,
  isChapterCompleted,
  spectreCritBonus,
  spectreCritMultiplierBonus,
  startingHealth,
  supplyChestGold,
  syncDailyState,
  titanBlastRadius,
  titanExplosionDamageMultiplier,
  unlockOrSelectClass,
  upgradeClassMastery,
  upgradedFireRate,
  upgrades,
  valkyrieChainDamageMultiplier,
  valkyrieChainTargets,
  valkyrieSpeedMultiplier,
  vanguardCloseDamageMultiplier,
  vanguardKillHealAmount,
  xpBonusMultiplier,
} from "./rules";
import { ACTS_COPY, getAllStories, getChapterStory } from "./story";

describe("requested game rules", () => {
  it("increases fire rate by 20 percent", () => {
    expect(upgradedFireRate(2)).toBe(2.4);
  });
  it("adds one projectile per upgrade", () => {
    expect(addedProjectile(3)).toBe(4);
  });
  it("doubles collected run gold only after the reward", () => {
    expect(collectedGold(37, true)).toBe(74);
    expect(collectedGold(37, false)).toBe(37);
  });
  it("spawns a boss every 3 waves", () => {
    expect([1, 2, 3, 4, 5, 6].filter(bossWave)).toEqual([3, 6]);
  });
  it("revives with 50 percent health", () => {
    expect(reviveHealth(140)).toBe(70);
  });
  it("offers scaled gold in the free chest across 50 chapters", () => {
    expect(CHEST_GOLD).toBe(500);
    expect(supplyChestGold(1)).toBe(500);
    expect(supplyChestGold(2)).toBe(650);
    expect(supplyChestGold(5)).toBe(1100);
    expect(supplyChestGold(11)).toBe(3000);
    expect(supplyChestGold(50)).toBe(11850);
  });
  it("offers a 5 second second chance", () => {
    expect(REVIVE_SECONDS).toBe(5);
  });
  it("simulates a 2 second rewarded ad", () => {
    expect(AD_SECONDS).toBe(2);
  });
  it("cannot buy upgrades without gold", () => {
    expect(buyMeta(initialSave, "attack")).toBe(initialSave);
  });
  it("deducts a purchase and increases just the chosen upgrade", () => {
    const s = buyMeta({ ...initialSave, gold: 250 }, "attack");
    expect(s.gold).toBe(150);
    expect(s.meta).toEqual({ attack: 1, health: 0, magnet: 0, gold: 0 });
  });
});

describe("50-chapter campaign, difficulty & balance rules", () => {
  it("defines 50 chapters (5 acts x 10) with 7 waves on intermediate chapters and 10 on act finales", () => {
    expect(TOTAL_CHAPTERS).toBe(50);
    expect(CHAPTERS).toHaveLength(50);
    expect(STANDARD_CHAPTER_WAVES).toBe(7);
    expect(CHAPTER_WAVES).toBe(10);
    expect(getChapterWaves(1)).toBe(7);
    expect(getChapterWaves(9)).toBe(7);
    expect(getChapterWaves(10)).toBe(10);
    expect(getChapterWaves(50)).toBe(10);
    expect(getActForChapter(1)).toBe(1);
    expect(getActForChapter(11)).toBe(2);
    expect(getBiomeForChapter(25)).toBe(3);
    expect(isActFinalChapter(10)).toBe(true);
    expect(isActFinalChapter(20)).toBe(true);
    expect(isActFinalChapter(7)).toBe(false);
  });
  it("spawns a mini-boss on wave 5 and chapter/act boss on wave 7 or 10", () => {
    const standardWaves = Array.from({ length: STANDARD_CHAPTER_WAVES }, (_, i) => i + 1);
    expect(standardWaves.filter(isMiniBossWave)).toEqual([5]);
    expect(standardWaves.filter((w) => isFinalBossWave(w, 1))).toEqual([7]);

    const finalWaves = Array.from({ length: CHAPTER_WAVES }, (_, i) => i + 1);
    expect(finalWaves.filter(isMiniBossWave)).toEqual([5]);
    expect(finalWaves.filter((w) => isFinalBossWave(w, 10))).toEqual([10]);
  });
  it("unlocks difficulty tiers sequentially per chapter and scales bonus gold", () => {
    expect(isDifficultyUnlocked(initialSave, 1, "normal")).toBe(true);
    expect(isDifficultyUnlocked(initialSave, 1, "hard")).toBe(false);
    expect(isDifficultyUnlocked(initialSave, 1, "nightmare")).toBe(false);
    expect(isEndlessUnlocked(initialSave)).toBe(false);

    const clearedNormal = completeChapter(initialSave, 1, 50, false, 120, "normal");
    expect(clearedNormal.unlockedChapter).toBe(2);
    expect(isDifficultyUnlocked(clearedNormal, 1, "hard")).toBe(true);
    expect(isDifficultyUnlocked(clearedNormal, 1, "nightmare")).toBe(false);
    expect(isEndlessUnlocked(clearedNormal)).toBe(true);

    const clearedHard = completeChapter(clearedNormal, 1, 100, false, 150, "hard");
    expect(isDifficultyUnlocked(clearedHard, 1, "nightmare")).toBe(true);
    expect(chapterVictoryGold(1, "normal")).toBe(400);
    expect(chapterVictoryGold(1, "hard")).toBe(600);
    expect(chapterVictoryGold(1, "nightmare")).toBe(880);
    expect(chapterVictoryGold(50, "normal")).toBe(21300);
    expect(chapterGoldDropMultiplier(1)).toBe(1);
    expect(chapterGoldDropMultiplier(50)).toBe(15);
    expect(chapterGoldDropMultiplier(1, "endless", 10)).toBeGreaterThan(1);
  });
  it("caps permanent upgrades at max level 20", () => {
    expect(BASE_META_LEVEL).toBe(12);
    expect(MAX_META_LEVEL).toBe(20);
    const maxed = {
      ...initialSave,
      gold: 99999,
      meta: { ...initialSave.meta, attack: MAX_META_LEVEL },
    };
    expect(buyMeta(maxed, "attack")).toBe(maxed);
  });
  it("includes crit, regen, damage upgrades and excludes already-taken one-time cards", () => {
    expect(upgrades).toContain("crit");
    expect(upgrades).toContain("regen");
    expect(upgrades).toContain("damage");
    for (let i = 0; i < 20; i++) {
      expect(choices(["pierce"])).not.toContain("pierce");
    }
  });
});

describe("daily quests and knight loadouts", () => {
  it("tracks daily quest progress, resets on a new date, and supports 2x claims", () => {
    const progressed = recordRunProgress(initialSave, 260, 2, 310, "2026-12-02");
    expect(canClaimQuest(progressed, "kills")).toBe(true);
    expect(canClaimQuest(progressed, "bosses")).toBe(true);
    expect(canClaimQuest(progressed, "survive")).toBe(true);

    const claimed = claimQuest(progressed, "kills", true);
    expect(claimed.gold).toBe(1200);
    expect(canClaimQuest(claimed, "kills")).toBe(false);

    const nextDay = syncDailyState(claimed, "2026-12-03");
    expect(nextDay.daily.progress.kills).toBe(0);
    expect(nextDay.daily.claimed.kills).toBe(false);
  });

  it("unlocks and equips Vanguard and Spectre classes with gold", () => {
    const rich = { ...initialSave, gold: 40000 };
    const withVanguard = unlockOrSelectClass(rich, "vanguard");
    expect(withVanguard.gold).toBe(30000);
    expect(withVanguard.selectedClass).toBe("vanguard");
    expect(withVanguard.unlockedClasses).toContain("vanguard");

    const withSpectre = unlockOrSelectClass(withVanguard, "spectre");
    expect(withSpectre.gold).toBe(5000);
    expect(withSpectre.selectedClass).toBe("spectre");

    // Re-selecting an already unlocked class costs nothing
    const backToSentinel = unlockOrSelectClass(withSpectre, "sentinel");
    expect(backToSentinel.gold).toBe(5000);
    expect(backToSentinel.selectedClass).toBe("sentinel");
  });

  it("persists and loads unlocked chapters, difficulties, classes, and endless wave", () => {
    localStorage.setItem(
      "void-knight-save",
      JSON.stringify({
        gold: 500,
        bestEndlessWave: 14,
        unlockedChapter: 3,
        completedChapters: [1, 2],
        selectedChapter: 2,
        selectedDifficulty: "hard",
        selectedMode: "endless",
        unlockedClasses: ["sentinel", "vanguard"],
        selectedClass: "vanguard",
      }),
    );
    const loaded = loadSave();
    expect(loaded.unlockedChapter).toBe(3);
    expect(loaded.bestEndlessWave).toBe(14);
    expect(loaded.selectedDifficulty).toBe("hard");
    expect(loaded.selectedMode).toBe("endless");
    expect(loaded.selectedClass).toBe("vanguard");
    expect(loaded.chapterClears[1]?.normal).toBe(true);
    localStorage.removeItem("void-knight-save");
  });
});

describe("active upgrades and combat helpers", () => {
  it("includes orbital, drone, and nova in upgrade pool", () => {
    expect(upgrades).toContain("orbital");
    expect(upgrades).toContain("drone");
    expect(upgrades).toContain("nova");
  });

  it("scales orbital shield count, cyclic durations, and laser segment distance", async () => {
    const {
      droneCycleForLevel,
      orbitalCountForLevel,
      orbitalCycleForLevel,
      pointToSegmentDistance,
    } = await import("./engine");
    expect(orbitalCountForLevel(0)).toBe(0);
    expect(orbitalCountForLevel(1)).toBe(2);
    expect(orbitalCountForLevel(2)).toBe(3);
    expect(orbitalCountForLevel(3)).toBe(4);
    expect(orbitalCycleForLevel(1)).toEqual({ active: 12, cooldown: 9 });
    expect(orbitalCycleForLevel(3)).toEqual({ active: 16, cooldown: 7 });
    expect(droneCycleForLevel(1)).toEqual({ active: 13, cooldown: 9 });
    expect(droneCycleForLevel(2)).toEqual({ active: 16, cooldown: 7.5 });
    expect(pointToSegmentDistance(5, 3, 0, 0, 10, 0)).toBeCloseTo(3);
  });

  it("offers available evolution cards and validates Aegis front shield angles", async () => {
    const { isFrontShieldHit } = await import("./engine");
    expect(evolutionUpgrades).toEqual(["evoStorm", "evoGlacial", "evoSniper"]);
    expect(isEvolutionUpgrade("evoStorm")).toBe(true);
    expect(isEvolutionUpgrade("orbital")).toBe(false);

    const picked = choices([], ["evoStorm"]);
    expect(picked).toHaveLength(3);
    expect(picked).toContain("evoStorm");
    expect(choices(["evoStorm"], ["evoStorm"])).not.toContain("evoStorm");

    // Bullet coming straight at Aegis front (same direction as Aegis faces) is blocked
    expect(isFrontShieldHit(0, 0.1)).toBe(true);
    // Bullet coming from behind Aegis (opposite angle PI) bypasses shield
    expect(isFrontShieldHit(0, Math.PI)).toBe(false);
  });

  it("triggers Capacitor haptics only when native and enabled", async () => {
    const { HapticsService } = await import("./haptics");
    let calls = 0;
    const svc = new HapticsService({
      isNativePlatform: () => true,
      getHapticsPlugin: () => ({
        impact: async () => {
          calls += 1;
        },
      }),
    });
    await svc.impact("LIGHT");
    expect(calls).toBe(1);

    svc.enabled = false;
    await svc.impact("HEAVY");
    expect(calls).toBe(1);

    const webSvc = new HapticsService({
      isNativePlatform: () => false,
      getHapticsPlugin: () => null,
    });
    await expect(webSvc.impact("MEDIUM")).resolves.toBeUndefined();
  });
});

describe("endgame progression: Overclock (13-20), Class Mastery (1-5), 7-Day Login", () => {
  it("calculates Overclock tier costs and stat bonuses accurately", () => {
    expect(metaCost(11)).toBe(925);
    expect(metaCost(12)).toBe(1000);
    expect(metaCost(13)).toBe(1400);
    expect(metaCost(19)).toBe(3800);

    expect(attackDamageMultiplier(12)).toBeCloseTo(2.44);
    expect(attackDamageMultiplier(13)).toBeCloseTo(2.59);
    expect(attackDamageMultiplier(20)).toBeCloseTo(3.64);

    expect(startingHealth(12, "sentinel")).toBe(340);
    expect(startingHealth(13, "sentinel")).toBe(375);
    expect(startingHealth(20, "sentinel")).toBe(620);

    expect(damageReductionFraction(12, "sentinel", 1)).toBeCloseTo(0);
    expect(damageReductionFraction(20, "sentinel", 1)).toBeCloseTo(0.12);

    expect(dashCooldownSeconds(12)).toBe(5);
    expect(dashCooldownSeconds(16)).toBe(4);
    expect(dashCooldownSeconds(20)).toBe(3);

    expect(xpBonusMultiplier(12)).toBeCloseTo(1);
    expect(xpBonusMultiplier(20)).toBeCloseTo(1.24);

    expect(goldBonusMultiplier(12)).toBeCloseTo(2.2);
    expect(goldBonusMultiplier(20)).toBeCloseTo(3.4);

    const atTwelve = {
      ...initialSave,
      gold: 5000,
      meta: { ...initialSave.meta, attack: 12 },
    };
    const atThirteen = buyMeta(atTwelve, "attack");
    expect(atThirteen.meta.attack).toBe(13);
    expect(atThirteen.gold).toBe(4000);
  });

  it("upgrades Class Mastery up to Lv 5 with exact costs and applies passive formulas", () => {
    expect(masteryCost(1)).toBe(500);
    expect(masteryCost(2)).toBe(900);
    expect(masteryCost(3)).toBe(1500);
    expect(masteryCost(4)).toBe(2400);
    expect(masteryCost(5)).toBe(0);

    // Locked class cannot be upgraded
    const rich = { ...initialSave, gold: 10000 };
    expect(upgradeClassMastery(rich, "vanguard")).toBe(rich);

    // Sentinel Lv 1 -> Lv 5
    let s = rich;
    for (let i = 1; i < MAX_CLASS_MASTERY; i++) {
      s = upgradeClassMastery(s, "sentinel");
    }
    expect(s.classMastery.sentinel).toBe(5);
    expect(s.gold).toBe(10000 - (500 + 900 + 1500 + 2400));
    expect(upgradeClassMastery(s, "sentinel")).toBe(s);

    expect(sentinelFireRateMultiplier(5)).toBeCloseTo(1.24);
    expect(damageReductionFraction(12, "sentinel", 5)).toBeCloseTo(0.08);
    expect(vanguardCloseDamageMultiplier(5)).toBeCloseTo(1.4);
    expect(vanguardKillHealAmount(1)).toBe(0);
    expect(vanguardKillHealAmount(2)).toBe(1);
    expect(vanguardKillHealAmount(5)).toBe(3);
    expect(spectreCritBonus(5)).toBeCloseTo(0.12);
    expect(spectreCritMultiplierBonus(5)).toBeCloseTo(0.6);
  });

  it("supports cumulative 7-day login rewards with 2x ad option and cycle wrap", () => {
    expect(LOGIN_REWARDS).toEqual([500, 1000, 1750, 2500, 4000, 6000, 12000]);
    let s = initialSave;
    expect(canClaimLoginReward(s, "2026-12-01")).toBe(true);

    // Day 1 normal claim
    s = claimLoginReward(s, false, "2026-12-01");
    expect(s.gold).toBe(500);
    expect(s.loginReward.day).toBe(1);
    expect(canClaimLoginReward(s, "2026-12-01")).toBe(false);

    // Missed several days -> still continues from Day 2 without resetting
    expect(canClaimLoginReward(s, "2026-12-10")).toBe(true);
    s = claimLoginReward(s, true, "2026-12-10");
    expect(s.gold).toBe(500 + 2000);
    expect(s.loginReward.day).toBe(2);

    // Advance to Day 7 (index 6) and claim 2x -> wraps back to Day 1 (index 0)
    s = { ...s, loginReward: { day: 6, lastClaimDate: "2026-12-11" } };
    s = claimLoginReward(s, true, "2026-12-12");
    expect(s.gold).toBe(2500 + 24000);
    expect(s.loginReward.day).toBe(0);
  });

  it("safely migrates legacy saves missing classMastery or loginReward", () => {
    localStorage.setItem(
      "void-knight-save",
      JSON.stringify({
        gold: 900,
        meta: { attack: 15, health: 12, magnet: 0, gold: 0 },
      }),
    );
    const loaded = loadSave("2026-12-03");
    expect(loaded.meta.attack).toBe(15);
    expect(loaded.classMastery).toEqual({
      sentinel: 1,
      vanguard: 1,
      spectre: 1,
      pyro: 1,
      valkyrie: 1,
      titan: 1,
    });
    expect(loaded.loginReward).toEqual({ day: 0, lastClaimDate: null });
    localStorage.removeItem("void-knight-save");
  });

  it("unlocks Vanguard, Spectre, Pyro, Valkyrie, Titan at prestige costs and scales mastery Lv 1..5", () => {
    expect(KNIGHT_CLASSES.vanguard.cost).toBe(10000);
    expect(KNIGHT_CLASSES.spectre.cost).toBe(25000);
    expect(KNIGHT_CLASSES.pyro.cost).toBe(50000);
    expect(KNIGHT_CLASSES.valkyrie.cost).toBe(100000);
    expect(KNIGHT_CLASSES.titan.cost).toBe(250000);
    expect(KNIGHT_CLASSES.pyro.portrait).toBe("/pyro.webp");
    expect(KNIGHT_CLASSES.valkyrie.portrait).toBe("/valkyrie.webp");
    expect(KNIGHT_CLASSES.titan.portrait).toBe("/titan.webp");

    expect(startingHealth(0, "pyro")).toBe(115);
    expect(startingHealth(0, "valkyrie")).toBe(100);
    expect(startingHealth(0, "titan")).toBe(180);

    // Day-1 baseline login + early chapter clear without ads/quests cannot unlock Vanguard immediately
    let dayOne = claimLoginReward(initialSave, false, "2026-12-01");
    dayOne = completeChapter(dayOne, 1, 200, false, 100, "normal");
    expect(dayOne.gold).toBeLessThan(KNIGHT_CLASSES.vanguard.cost);
    expect(unlockOrSelectClass(dayOne, "vanguard")).toBe(dayOne);

    // Insufficient gold cannot unlock PYRO
    const poor = { ...initialSave, gold: 40000 };
    expect(unlockOrSelectClass(poor, "pyro")).toBe(poor);

    // Unlock all 3 high-tier characters sequentially
    let s = { ...initialSave, gold: 450000 };
    s = unlockOrSelectClass(s, "pyro");
    expect(s.gold).toBe(400000);
    expect(s.selectedClass).toBe("pyro");

    s = unlockOrSelectClass(s, "valkyrie");
    expect(s.gold).toBe(300000);
    expect(s.selectedClass).toBe("valkyrie");

    s = unlockOrSelectClass(s, "titan");
    expect(s.gold).toBe(50000);
    expect(s.selectedClass).toBe("titan");
    expect(s.unlockedClasses).toEqual(["sentinel", "pyro", "valkyrie", "titan"]);

    // Mastery upgrades work for new classes
    s = { ...s, gold: 20000 };
    for (let i = 1; i < MAX_CLASS_MASTERY; i++) {
      s = upgradeClassMastery(s, "pyro");
      s = upgradeClassMastery(s, "valkyrie");
      s = upgradeClassMastery(s, "titan");
    }
    expect(s.classMastery.pyro).toBe(5);
    expect(s.classMastery.valkyrie).toBe(5);
    expect(s.classMastery.titan).toBe(5);

    expect(pyroBurnDamageMultiplier(5)).toBeCloseTo(1.6);
    expect(pyroBurnDuration(5)).toBeCloseTo(4.0);
    expect(valkyrieChainTargets(1)).toBe(3);
    expect(valkyrieChainTargets(3)).toBe(4);
    expect(valkyrieChainTargets(5)).toBe(5);
    expect(valkyrieChainDamageMultiplier(5)).toBeCloseTo(1.4);
    expect(valkyrieSpeedMultiplier(5)).toBeCloseTo(1.16);
    expect(titanExplosionDamageMultiplier(5)).toBeCloseTo(1.48);
    expect(titanBlastRadius(5)).toBe(160);
    expect(damageReductionFraction(12, "titan", 5)).toBeCloseTo(0.08);
  });
});

describe("v1.1+ architecture: portraits, dynamic registries, save migration & dual storage", () => {
  it("assigns dedicated portraits to all 6 classes and derives dynamic registries", () => {
    expect(CHAPTER_IDS).toHaveLength(50);
    expect(CHAPTER_IDS[0]).toBe(1);
    expect(CHAPTER_IDS[49]).toBe(50);
    expect(ACT_IDS).toEqual([1, 2, 3, 4, 5]);
    expect(KNIGHT_CLASS_IDS).toEqual([
      "sentinel",
      "vanguard",
      "spectre",
      "pyro",
      "valkyrie",
      "titan",
    ]);
    expect(KNIGHT_CLASSES.vanguard.portrait).toBe("/vanguard.webp");
    expect(KNIGHT_CLASSES.spectre.portrait).toBe("/spectre.webp");
    const portraits = KNIGHT_CLASS_IDS.map((id) => KNIGHT_CLASSES[id].portrait);
    expect(new Set(portraits).size).toBe(KNIGHT_CLASS_IDS.length);
  });

  it("migrates legacy saves with version stamping and preserves valid event states", () => {
    const migrated = migrateSave(
      {
        gold: 1250,
        events: {
          "winter-2026": {
            progress: { kills: 42.9, bad: -5 },
            claimed: { tier1: true },
            meta: { tier: "gold", active: true },
            updatedAt: 1700000000000,
          },
          broken: "invalid",
        },
      },
      "2026-12-03",
    );

    expect(migrated.version).toBe(SAVE_VERSION);
    expect(migrated.gold).toBe(1250);
    expect(migrated.events).toEqual({
      "winter-2026": {
        progress: { kills: 42 },
        claimed: { tier1: true },
        meta: { tier: "gold", active: true },
        updatedAt: 1700000000000,
      },
    });
  });

  it("reconciles localStorage and Capacitor Preferences, restoring evicted localStorage", async () => {
    const { SaveStorage, SAVE_STORAGE_KEY } = await import("./storage");
    const localMap = new Map<string, string>();
    const nativeMap = new Map<string, string>();

    const mockLocalStorage = {
      getItem: (k: string) => localMap.get(k) ?? null,
      setItem: (k: string, v: string) => {
        localMap.set(k, v);
      },
      removeItem: (k: string) => {
        localMap.delete(k);
      },
      clear: () => localMap.clear(),
      key: (idx: number) => Array.from(localMap.keys())[idx] ?? null,
      get length() {
        return localMap.size;
      },
    } as Storage;

    const mockPreferences = {
      get: async ({ key }: { key: string }) => ({ value: nativeMap.get(key) ?? null }),
      set: async ({ key, value }: { key: string; value: string }) => {
        nativeMap.set(key, value);
      },
      remove: async ({ key }: { key: string }) => {
        nativeMap.delete(key);
      },
    };

    const store = new SaveStorage({
      getLocalStorage: () => mockLocalStorage,
      getPreferencesPlugin: () => mockPreferences,
      now: () => 2_000_000,
      today: () => "2026-12-03",
    });

    await store.persist({ ...initialSave, gold: 777, unlockedChapter: 3 });
    expect(localMap.has(SAVE_STORAGE_KEY)).toBe(true);
    expect(nativeMap.has(SAVE_STORAGE_KEY)).toBe(true);

    // Simulate Android WebView localStorage eviction while native SharedPreferences survived
    localMap.clear();
    const restored = await store.hydrate();
    expect(restored.gold).toBe(777);
    expect(restored.unlockedChapter).toBe(3);
    expect(restored.version).toBe(SAVE_VERSION);
    expect(localMap.has(SAVE_STORAGE_KEY)).toBe(true);
  });

  it("migrates v1 5-chapter saves to v2 50-chapter format losslessly and tracks seenStories", () => {
    const v1Migrated = migrateSave(
      {
        version: 1,
        gold: 4200,
        unlockedChapter: 5,
        completedChapters: [1, 2, 3, 4, 5],
        chapterClears: {
          1: { normal: true, hard: true, nightmare: false },
          5: { normal: true, hard: false, nightmare: false },
        },
        selectedChapter: 5,
      },
      "2026-12-03",
    );

    expect(v1Migrated.version).toBe(2);
    expect(v1Migrated.unlockedChapter).toBe(6);
    expect(v1Migrated.completedChapters).toEqual([1, 2, 3, 4, 5]);
    expect(v1Migrated.chapterClears[1]).toEqual({ normal: true, hard: true, nightmare: false });
    expect(v1Migrated.chapterClears[5]?.normal).toBe(true);
    expect(v1Migrated.seenStories).toEqual([]);

    const once = markStorySeen(v1Migrated, 5);
    expect(once.seenStories).toEqual([5]);
    const twice = markStorySeen(once, 5);
    expect(twice).toBe(once);
    const ordered = markStorySeen(once, 1);
    expect(ordered.seenStories).toEqual([1, 5]);

    expect(isChapterCompleted(v1Migrated, 1)).toBe(true);
    expect(isChapterCompleted(v1Migrated, 6)).toBe(false);
    expect(shouldShowChapterBriefing(v1Migrated, 1, "campaign")).toBe(false);
    expect(shouldShowChapterBriefing(v1Migrated, 6, "campaign")).toBe(true);
    expect(shouldShowChapterBriefing(markStorySeen(v1Migrated, 6), 6, "campaign")).toBe(false);
    expect(shouldShowChapterBriefing(initialSave, 1, "campaign")).toBe(true);
    expect(shouldShowChapterBriefing(initialSave, 1, "endless")).toBe(false);
  });

  it("provides full EN and TR story briefings, boss names, and Act headers for all 50 chapters", () => {
    for (const lang of ["en", "tr"] as const) {
      expect(ACTS_COPY[lang]).toBeDefined();
      const stories = getAllStories(lang);
      expect(stories).toHaveLength(50);
      for (const ch of CHAPTER_IDS) {
        const s = getChapterStory(ch, lang);
        expect(s.name.length).toBeGreaterThan(2);
        expect(s.briefing.length).toBeGreaterThan(10);
        expect(s.miniBossName.length).toBeGreaterThan(2);
        expect(s.finalBossName.length).toBeGreaterThan(2);
      }
    }
  });

  it("detects Turkish device language on fresh save while keeping English fallback for others", () => {
    expect(detectDeviceLanguage("tr")).toBe("tr");
    expect(detectDeviceLanguage("tr-TR")).toBe("tr");
    expect(detectDeviceLanguage("TR_tr")).toBe("tr");
    expect(detectDeviceLanguage("en-US")).toBe("en");
    expect(detectDeviceLanguage("de-DE")).toBe("en");
    expect(detectDeviceLanguage("")).toBe("en");

    expect(createFreshSave("2026-12-03", detectDeviceLanguage("tr-TR")).language).toBe("tr");
    expect(createFreshSave("2026-12-03", detectDeviceLanguage("en-US")).language).toBe("en");
    // Explicit saved language preference is preserved regardless of device language
    expect(migrateSave({ language: "en" }, "2026-12-03", "tr").language).toBe("en");
    expect(migrateSave({ gold: 500 }, "2026-12-03", "tr").language).toBe("tr");
  });

  it("maps each biome trait to its Wave-5 mini-boss archetype and computes Act V phase thresholds", async () => {
    const { actBossPhaseForRatio, miniBossArchetypeForTrait } = await import("./engine");
    expect(miniBossArchetypeForTrait("standard")).toBe("aegis");
    expect(miniBossArchetypeForTrait("fire")).toBe("creeper");
    expect(miniBossArchetypeForTrait("ice")).toBe("drone");
    expect(miniBossArchetypeForTrait("acid")).toBe("acid");
    expect(miniBossArchetypeForTrait("crimson")).toBe("stalker");

    expect(actBossPhaseForRatio(1.0)).toBe(1);
    expect(actBossPhaseForRatio(0.76)).toBe(1);
    expect(actBossPhaseForRatio(0.75)).toBe(2);
    expect(actBossPhaseForRatio(0.51)).toBe(2);
    expect(actBossPhaseForRatio(0.5)).toBe(3);
    expect(actBossPhaseForRatio(0.26)).toBe(3);
    expect(actBossPhaseForRatio(0.25)).toBe(4);
    expect(actBossPhaseForRatio(0.05)).toBe(4);
  });
});
