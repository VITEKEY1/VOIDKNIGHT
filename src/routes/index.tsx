import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Crosshair,
  Shield,
  Magnet,
  Coins,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronDown,
  ChevronRight,
  Gift,
  Trophy,
  Zap,
  Heart,
  ChevronsRight,
  Plus,
  Flame,
  Radio,
  Skull,
  RotateCcw,
  Target,
  Video,
  ArrowUpRight,
  Lock,
  Check,
  Snowflake,
  Biohazard,
  Crown,
  Infinity as InfinityIcon,
  ClipboardList,
  Sparkles,
  HeartPulse,
  Swords,
  SlidersHorizontal,
  ShieldCheck,
  Orbit,
  Cpu,
  Package,
  Navigation,
  Vibrate,
  VibrateOff,
  Calendar,
  Settings as SettingsIcon,
  Globe,
  ShieldUser,
  LogOut,
  BookOpen,
  Image as ImageIcon,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { copy } from "@/game/copy";
import { GameAudio } from "@/game/audio";
import { adService } from "@/game/ads";
import { hapticsService } from "@/game/haptics";
import { saveStorage } from "@/game/storage";
import { getActCopy, getChapterStory } from "@/game/story";
import {
  ACT_IDS,
  AD_SECONDS,
  BASE_DASH_COOLDOWN,
  CHAPTERS_PER_ACT,
  CHEST_COOLDOWN,
  DAILY_QUESTS,
  DIFFICULTIES,
  KNIGHT_CLASSES,
  KNIGHT_CLASS_IDS,
  LOGIN_REWARDS,
  MAX_CLASS_MASTERY,
  MAX_META_LEVEL,
  REVIVE_SECONDS,
  TOTAL_CHAPTERS,
  buyMeta,
  canClaimLoginReward,
  canClaimQuest,
  chapterVictoryGold,
  choices,
  claimLoginReward,
  claimQuest,
  collectedGold,
  completeChapter,
  detectDeviceLanguage,
  getActForChapter,
  getBiomeForChapter,
  getChapterConfig,
  initialSave,
  isDifficultyUnlocked,
  isEndlessUnlocked,
  isEvolutionUpgrade,
  isOverclockTier,
  markStorySeen,
  masteryCost,
  masteryUpgradeSteps,
  metaCost,
  pyroBurnDamageMultiplier,
  pyroBurnDuration,
  recordRunProgress,
  shouldShowChapterBriefing,
  supplyChestGold,
  syncDailyState,
  titanBlastRadius,
  titanExplosionDamageMultiplier,
  unlockOrSelectClass,
  upgradeClassMastery,
  valkyrieChainDamageMultiplier,
  valkyrieChainTargets,
  valkyrieSpeedMultiplier,
  vanguardKillHealAmount,
  type BiomeId,
  type ChapterId,
  type Difficulty,
  type GameMode,
  type KnightClass,
  type MetaKey,
  type QuestId,
  type Save,
  type Upgrade,
} from "@/game/rules";
import type { Arena, Stats } from "@/game/engine";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Void Knight — Roguelike Survival" },
      {
        name: "description",
        content:
          "Deploy your cyber-knight into a relentless sci-fi arena. Survive enemy waves, defeat behemoths, and build your own arsenal in this touch-first roguelike.",
      },
      { property: "og:title", content: "Void Knight — Roguelike Survival" },
      {
        property: "og:description",
        content:
          "One knight. Endless enemies. A touch-first sci-fi survival game with evolving weapons and permanent upgrades.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type View = "lobby" | "briefing" | "battle" | "upgrade" | "pause" | "revive" | "over" | "victory";

const icons = { attack: Crosshair, health: Shield, magnet: Magnet, gold: Coins };
const biomeIcons: Record<BiomeId, typeof Radio> = {
  1: Radio,
  2: Flame,
  3: Snowflake,
  4: Biohazard,
  5: Crown,
};
const upgradeIcons: Record<Upgrade, typeof Plus> = {
  projectile: Plus,
  rate: ChevronsRight,
  aura: Zap,
  pierce: Target,
  speed: Flame,
  heal: Heart,
  crit: Sparkles,
  regen: HeartPulse,
  damage: Swords,
  orbital: Orbit,
  drone: Cpu,
  nova: Snowflake,
  evoStorm: Zap,
  evoGlacial: Snowflake,
  evoSniper: Crosshair,
};
const difficultyList: Difficulty[] = ["normal", "hard", "nightmare"];
const showcasePortraits: Array<{ src: string; alt: string }> = Array.from(
  new Map(
    KNIGHT_CLASS_IDS.map((classId) => {
      const cfg = KNIGHT_CLASSES[classId];
      const clsCopy = copy.en.classes[classId];
      return [
        cfg.portrait,
        {
          src: cfg.portrait,
          alt: `${clsCopy.name} — ${clsCopy.weapon}`,
        },
      ];
    }),
  ).values(),
);

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;

type StoreAssetGroup = "hybrid-tr" | "hybrid-en" | "tr" | "en" | "art";

interface StoreAssetItem {
  group: StoreAssetGroup;
  file: string;
  src: string;
  labelEn: string;
  labelTr: string;
  dims: string;
}

const STORE_ASSETS: StoreAssetItem[] = [
  // HYBRID TR — 6 Survivor.io-Style 3D Knight + Real 2D Gameplay Vertical Posters (9:16)
  {
    group: "hybrid-tr",
    file: "hybrid-tr-01-tek-parmakla-suruyu-bic.png",
    src: "/store-assets/hybrid-tr/01-tek-parmakla-suruyu-bic.png",
    labelEn: "Hybrid TR 1. One Finger. Mow The Horde!",
    labelTr: "Hibrit TR 1. Tek Parmakla Sürüyü Biç!",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-tr",
    file: "hybrid-tr-02-alti-essiz-siber-sovalye.png",
    src: "/store-assets/hybrid-tr/02-alti-essiz-siber-sovalye.png",
    labelEn: "Hybrid TR 2. 6 Unique Cyber Knights",
    labelTr: "Hibrit TR 2. 6 Eşsiz Siber Şövalye",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-tr",
    file: "hybrid-tr-03-silahlarini-evrimlestir.png",
    src: "/store-assets/hybrid-tr/03-silahlarini-evrimlestir.png",
    labelEn: "Hybrid TR 3. Evolve Your Weapons!",
    labelTr: "Hibrit TR 3. Silahlarını Evrimleştir!",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-tr",
    file: "hybrid-tr-04-devasa-boss-savaslari.png",
    src: "/store-assets/hybrid-tr/04-devasa-boss-savaslari.png",
    labelEn: "Hybrid TR 4. Colossal Boss Battles",
    labelTr: "Hibrit TR 4. Devasa Boss Savaşları",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-tr",
    file: "hybrid-tr-05-bes-biyom-elli-bolum.png",
    src: "/store-assets/hybrid-tr/05-bes-biyom-elli-bolum.png",
    labelEn: "Hybrid TR 5. 5 Biomes • 50 Sectors",
    labelTr: "Hibrit TR 5. 5 Biyom • 50 Bölüm",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-tr",
    file: "hybrid-tr-06-sonsuz-hiclik-modu.png",
    src: "/store-assets/hybrid-tr/06-sonsuz-hiclik-modu.png",
    labelEn: "Hybrid TR 6. Endless Void Survival!",
    labelTr: "Hibrit TR 6. Sonsuz Hiçlik Modunu Aç!",
    dims: "1080 × 1920 PNG",
  },
  // HYBRID EN — 6 Survivor.io-Style 3D Knight + Real 2D Gameplay Vertical Posters (9:16)
  {
    group: "hybrid-en",
    file: "hybrid-en-01-mow-down-the-horde.png",
    src: "/store-assets/hybrid-en/01-mow-down-the-horde.png",
    labelEn: "Hybrid EN 1. One Finger. Mow The Horde!",
    labelTr: "Hibrit EN 1. One Finger. Mow The Horde!",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-en",
    file: "hybrid-en-02-six-unique-cyber-knights.png",
    src: "/store-assets/hybrid-en/02-six-unique-cyber-knights.png",
    labelEn: "Hybrid EN 2. 6 Unique Cyber Knights",
    labelTr: "Hibrit EN 2. 6 Unique Cyber Knights",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-en",
    file: "hybrid-en-03-evolve-your-weapons.png",
    src: "/store-assets/hybrid-en/03-evolve-your-weapons.png",
    labelEn: "Hybrid EN 3. Evolve Your Weapons!",
    labelTr: "Hibrit EN 3. Evolve Your Weapons!",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-en",
    file: "hybrid-en-04-colossal-boss-battles.png",
    src: "/store-assets/hybrid-en/04-colossal-boss-battles.png",
    labelEn: "Hybrid EN 4. Colossal Boss Battles",
    labelTr: "Hibrit EN 4. Colossal Boss Battles",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-en",
    file: "hybrid-en-05-five-biomes-fifty-sectors.png",
    src: "/store-assets/hybrid-en/05-five-biomes-fifty-sectors.png",
    labelEn: "Hybrid EN 5. 5 Biomes • 50 Sectors",
    labelTr: "Hibrit EN 5. 5 Biomes • 50 Sectors",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "hybrid-en",
    file: "hybrid-en-06-endless-void-mode.png",
    src: "/store-assets/hybrid-en/06-endless-void-mode.png",
    labelEn: "Hybrid EN 6. Endless Void Survival!",
    labelTr: "Hibrit EN 6. Endless Void Survival!",
    dims: "1080 × 1920 PNG",
  },
  // TR — 8 Authentic 2D Vertical Store Screenshots (9:16)
  {
    group: "tr",
    file: "tr-01-hayatta-kalma-1080x1920.png",
    src: "/store-assets/tr/01-hayatta-kalma-1080x1920.png",
    labelEn: "TR 1. One Knight. Endless Horde (2D)",
    labelTr: "TR 1. Tek Şövalye. Sonsuz Sürü (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-02-alti-sinif-1080x1920.png",
    src: "/store-assets/tr/02-alti-sinif-1080x1920.png",
    labelEn: "TR 2. 6 Unique Knight Classes (2D)",
    labelTr: "TR 2. 6 Eşsiz Şövalye Sınıfı (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-03-silah-evrimi-1080x1920.png",
    src: "/store-assets/tr/03-silah-evrimi-1080x1920.png",
    labelEn: "TR 3. Evolve Your Arsenal (2D)",
    labelTr: "TR 3. Silahlarını Evrimleştir (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-04-boss-savaslari-1080x1920.png",
    src: "/store-assets/tr/04-boss-savaslari-1080x1920.png",
    labelEn: "TR 4. Dual-Phase Act Bosses (2D)",
    labelTr: "TR 4. Devasa Boss Savaşları (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-05-kalkan-dron-1080x1920.png",
    src: "/store-assets/tr/05-kalkan-dron-1080x1920.png",
    labelEn: "TR 5. Orbital Shields & Drones (2D)",
    labelTr: "TR 5. Kalkan, Dron & Kriyo Dalga (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-06-elli-bolum-hikaye-1080x1920.png",
    src: "/store-assets/tr/06-elli-bolum-hikaye-1080x1920.png",
    labelEn: "TR 6. 5 Biomes • 50 Story Sectors (2D)",
    labelTr: "TR 6. 5 Biyom • 50 Hikaye Bölümü (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-07-sonsuz-mod-1080x1920.png",
    src: "/store-assets/tr/07-sonsuz-mod-1080x1920.png",
    labelEn: "TR 7. Endless Void Abyss Mode (2D)",
    labelTr: "TR 7. Sonsuz Hiçlik Uçurumu (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "tr",
    file: "tr-08-overclock-cevrimdisi-1080x1920.png",
    src: "/store-assets/tr/08-overclock-cevrimdisi-1080x1920.png",
    labelEn: "TR 8. Overclock & Offline Power (2D)",
    labelTr: "TR 8. Overclock & Çevrimdışı Güç (2D)",
    dims: "1080 × 1920 PNG",
  },
  // EN — 8 Authentic 2D Vertical Store Screenshots (9:16)
  {
    group: "en",
    file: "en-01-endless-horde-1080x1920.png",
    src: "/store-assets/en/01-endless-horde-1080x1920.png",
    labelEn: "EN 1. One Knight. Endless Horde (2D)",
    labelTr: "EN 1. One Knight. Endless Horde (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-02-six-classes-1080x1920.png",
    src: "/store-assets/en/02-six-classes-1080x1920.png",
    labelEn: "EN 2. 6 Unique Knight Classes (2D)",
    labelTr: "EN 2. 6 Unique Knight Classes (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-03-weapon-evolution-1080x1920.png",
    src: "/store-assets/en/03-weapon-evolution-1080x1920.png",
    labelEn: "EN 3. Evolve Your Arsenal (2D)",
    labelTr: "EN 3. Evolve Your Arsenal (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-04-boss-battles-1080x1920.png",
    src: "/store-assets/en/04-boss-battles-1080x1920.png",
    labelEn: "EN 4. Dual-Phase Act Bosses (2D)",
    labelTr: "EN 4. Dual-Phase Act Bosses (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-05-shields-drones-1080x1920.png",
    src: "/store-assets/en/05-shields-drones-1080x1920.png",
    labelEn: "EN 5. Orbital Shields & Drones (2D)",
    labelTr: "EN 5. Orbital Shields & Drones (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-06-fifty-chapters-story-1080x1920.png",
    src: "/store-assets/en/06-fifty-chapters-story-1080x1920.png",
    labelEn: "EN 6. 5 Biomes • 50 Story Sectors (2D)",
    labelTr: "EN 6. 5 Biomes • 50 Story Sectors (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-07-endless-abyss-1080x1920.png",
    src: "/store-assets/en/07-endless-abyss-1080x1920.png",
    labelEn: "EN 7. Endless Void Abyss Mode (2D)",
    labelTr: "EN 7. Endless Void Abyss Mode (2D)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "en",
    file: "en-08-overclock-offline-1080x1920.png",
    src: "/store-assets/en/08-overclock-offline-1080x1920.png",
    labelEn: "EN 8. Overclock & Play Offline (2D)",
    labelTr: "EN 8. Overclock & Play Offline (2D)",
    dims: "1080 × 1920 PNG",
  },
  // Key Art, Icon & Feature Graphic
  {
    group: "art",
    file: "05-app-icon-512x512.png",
    src: "/store-assets/05-app-icon-512x512.png",
    labelEn: "App Icon — Sentinel Helmet (1:1)",
    labelTr: "Uygulama İkonu — Sentinel Kaskı (1:1)",
    dims: "512 × 512 PNG",
  },
  {
    group: "art",
    file: "02-feature-graphic-1024x500.png",
    src: "/store-assets/02-feature-graphic-1024x500.png",
    labelEn: "Feature Graphic Banner (1024×500)",
    labelTr: "Özellik Grafiği Afişi (1024×500)",
    dims: "1024 × 500 PNG",
  },
  {
    group: "art",
    file: "01-six-knights-squad-1080x1920.png",
    src: "/store-assets/01-six-knights-squad-1080x1920.png",
    labelEn: "Key Art — 6 Cyber Knights Squad (9:16)",
    labelTr: "Key Art — 6 Siber Şövalye Ekibi (9:16)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "art",
    file: "03-boss-battle-1080x1920.png",
    src: "/store-assets/03-boss-battle-1080x1920.png",
    labelEn: "Key Art — Colossal Boss Battles (9:16)",
    labelTr: "Key Art — Devasa Boss Savaşları (9:16)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "art",
    file: "04-weapon-evolution-1080x1920.png",
    src: "/store-assets/04-weapon-evolution-1080x1920.png",
    labelEn: "Key Art — Evolve Your Arsenal (9:16)",
    labelTr: "Key Art — Silahlarını Evrimleştir (9:16)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "art",
    file: "06-biomes-story-1080x1920.png",
    src: "/store-assets/06-biomes-story-1080x1920.png",
    labelEn: "Key Art — 5 Biomes & 50 Chapters (9:16)",
    labelTr: "Key Art — 5 Biyom & 50 Bölüm (9:16)",
    dims: "1080 × 1920 PNG",
  },
  {
    group: "art",
    file: "07-endless-overclock-1080x1920.png",
    src: "/store-assets/07-endless-overclock-1080x1920.png",
    labelEn: "Key Art — Endless & Overclock Lv 20 (9:16)",
    labelTr: "Key Art — Sonsuz Mod & Overclock Lv 20 (9:16)",
    dims: "1080 × 1920 PNG",
  },
];

const emptyStats: Stats = {
  hp: 100,
  maxHp: 100,
  xp: 0,
  xpMax: 7,
  level: 1,
  wave: 1,
  kills: 0,
  bossKills: 0,
  gold: 0,
  time: 0,
  bossHp: 0,
  bossMax: 0,
  bossKind: null,
  warning: false,
  warningKind: null,
  slowed: false,
  overdriveTimer: 0,
  magnetTimer: 0,
  orbitalActive: false,
  orbitalTimer: 0,
  droneActive: false,
  droneTimer: 0,
  dashCooldown: 0,
  dashMaxCooldown: BASE_DASH_COOLDOWN,
  dashActive: false,
  hasMoved: false,
  supplyNotice: null,
  supplyArrow: null,
};

function Meter({ value, max, className = "" }: { value: number; max: number; className?: string }) {
  return (
    <div
      className={`meter ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      style={{ "--fill": `${Math.min(100, Math.max(0, (value / max) * 100))}%` } as CSSProperties}
    >
      <i />
    </div>
  );
}

function Index() {
  const [save, setSave] = useState<Save>(initialSave);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("lobby");
  const [lobbyModal, setLobbyModal] = useState<
    | "none"
    | "quests"
    | "calendar"
    | "loadouts"
    | "privacy"
    | "settings"
    | "missions"
    | "codex"
    | "storeAssets"
  >("none");
  const [exitConfirm, setExitConfirm] = useState(false);
  const [browseChapter, setBrowseChapter] = useState<ChapterId>(1);
  const [browseAct, setBrowseAct] = useState<BiomeId>(1);
  const [codexAct, setCodexAct] = useState<BiomeId>(1);
  const [storeAssetTab, setStoreAssetTab] = useState<StoreAssetGroup>("hybrid-tr");
  const [activeChapter, setActiveChapter] = useState<ChapterId>(1);
  const [activeDifficulty, setActiveDifficulty] = useState<Difficulty>("normal");
  const [activeMode, setActiveMode] = useState<GameMode>("campaign");
  const [session, setSession] = useState(0);
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [cards, setCards] = useState<Upgrade[]>([]);
  const [countdown, setCountdown] = useState(REVIVE_SECONDS);
  const [ad, setAd] = useState(false);
  const [adPending, setAdPending] = useState(false);
  const [adProgress, setAdProgress] = useState(0);
  const [adNotice, setAdNotice] = useState<string | null>(null);
  const [privacyOptionsRequired, setPrivacyOptionsRequired] = useState(false);
  const [doubled, setDoubled] = useState(false);
  const [rerollUsed, setRerollUsed] = useState(false);
  const [now, setNow] = useState(0);
  const [radioMessage, setRadioMessage] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const arena = useRef<Arena | null>(null);
  const audio = useRef<GameAudio | null>(null);
  const webAdResolver = useRef<((completed: boolean) => void) | null>(null);
  const radioTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const adNoticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collectingRef = useRef(false);
  const revived = useRef(false);
  const runRecorded = useRef(false);
  const latestStats = useRef<Stats>(emptyStats);
  const viewRef = useRef<View>("lobby");
  const adBlockedRef = useRef(false);
  const backActionRef = useRef<() => void>(() => {});
  const startSave = useRef(save);
  const startChapterRef = useRef<ChapterId>(1);
  const startDiffRef = useRef<Difficulty>("normal");
  const startModeRef = useRef<GameMode>("campaign");
  const startClassRef = useRef<KnightClass>("sentinel");

  latestStats.current = stats;
  viewRef.current = view;
  adBlockedRef.current = ad || adPending;

  const t = copy[save.language];
  const remaining = Math.max(0, Math.ceil((save.chestAt + CHEST_COOLDOWN - now) / 1000));
  const endlessOpen = isEndlessUnlocked(save);
  const displayMode = view === "lobby" ? save.selectedMode : activeMode;
  const displayChapter = view === "lobby" ? browseChapter : activeChapter;
  const displayBiome = getBiomeForChapter(displayChapter);
  const chapterCfg = getChapterConfig(displayChapter);
  const chapterText = getChapterStory(displayChapter, save.language);
  const activeChapterText = getChapterStory(activeChapter, save.language);
  const ChapterIcon = displayMode === "endless" ? InfinityIcon : biomeIcons[displayBiome];
  const isChapterLocked = displayMode === "campaign" && browseChapter > save.unlockedChapter;
  const isDiffLocked =
    displayMode === "campaign" &&
    !isDifficultyUnlocked(save, browseChapter, save.selectedDifficulty);
  const isDeployLocked = isChapterLocked || isDiffLocked;
  const shortChapterName = chapterText.name.split(":")[0];
  const missionBarLabel =
    displayMode === "endless"
      ? t.endlessMode
      : `${t.chapterLabel} ${chapterCfg.code}: ${shortChapterName} • ${t.difficulties[save.selectedDifficulty]}`;
  const hasClaimableQuest = DAILY_QUESTS.some((q) => canClaimQuest(save, q.id));
  const hasLoginReward = canClaimLoginReward(save);
  const chestGold = supplyChestGold(save.unlockedChapter);

  useEffect(() => {
    let cancelled = false;
    const applyLoadedSave = (resolvedSave: Save) => {
      hapticsService.enabled = resolvedSave.haptics;
      setSave(resolvedSave);
      setBrowseChapter(resolvedSave.selectedChapter);
      setBrowseAct(getActForChapter(resolvedSave.selectedChapter));
      setCodexAct(getActForChapter(resolvedSave.unlockedChapter));
      setActiveChapter(resolvedSave.selectedChapter);
      setActiveDifficulty(resolvedSave.selectedDifficulty);
      setActiveMode(resolvedSave.selectedMode);
    };

    const localSnapshot = saveStorage.readLocal();
    if (localSnapshot) {
      applyLoadedSave(localSnapshot);
    } else {
      setSave((s) => ({ ...s, language: detectDeviceLanguage() }));
    }

    void saveStorage.hydrate().then((hydratedSave) => {
      if (cancelled) return;
      applyLoadedSave(hydratedSave);
      setLoaded(true);
    });

    setNow(Date.now());
    void adService.init().then(() => {
      if (!cancelled) {
        setPrivacyOptionsRequired(adService.isPrivacyOptionsRequired());
      }
    });
    adService.setLifecycleHandler((showing) => {
      if (showing) {
        arena.current?.setPaused(true);
        audio.current?.suspend();
      } else if (!document.hidden && viewRef.current !== "pause") {
        audio.current?.resume();
      }
    });
    const id = setInterval(() => {
      setNow(Date.now());
      setSave((s) => syncDailyState(s));
    }, 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
      adService.setLifecycleHandler(undefined);
    };
  }, []);

  useEffect(() => {
    hapticsService.enabled = save.haptics;
    if (loaded) {
      void saveStorage.persist(save);
    }
    if (audio.current) audio.current.muted = save.muted;
  }, [save, loaded]);

  function clearRadio() {
    if (radioTimer.current) {
      clearTimeout(radioTimer.current);
      radioTimer.current = null;
    }
    setRadioMessage(null);
  }

  function showRadio(
    kind: "wave1" | "wave10",
    chapter: ChapterId,
    mode: GameMode,
    lang: Save["language"],
  ) {
    if (radioTimer.current) clearTimeout(radioTimer.current);
    if (mode === "endless") {
      setRadioMessage(copy[lang].endlessRadio1);
    } else {
      const chCopy = getChapterStory(chapter, lang);
      setRadioMessage(kind === "wave1" ? chCopy.radioWave1 : chCopy.radioWave10);
    }
    radioTimer.current = setTimeout(() => {
      setRadioMessage(null);
      radioTimer.current = null;
    }, 3000);
  }

  function showAdNotice(message: string) {
    if (adNoticeTimer.current) clearTimeout(adNoticeTimer.current);
    setAdNotice(message);
    adNoticeTimer.current = setTimeout(() => {
      setAdNotice(null);
      adNoticeTimer.current = null;
    }, 3000);
  }

  function recordSessionQuests(finalStats: Stats, mode: GameMode) {
    if (runRecorded.current) return;
    runRecorded.current = true;
    setSave((s) => {
      const updated = recordRunProgress(s, finalStats.kills, finalStats.bossKills, finalStats.time);
      if (mode === "endless") {
        return {
          ...updated,
          bestEndlessWave: Math.max(updated.bestEndlessWave, finalStats.wave),
          best: Math.max(updated.best, finalStats.kills),
        };
      }
      return updated;
    });
  }

  useEffect(() => {
    if (!session || !canvas.current) return;
    let cancelled = false;
    let current: Arena | null = null;
    const element = canvas.current;
    const ch = startChapterRef.current;
    const diff = startDiffRef.current;
    const mode = startModeRef.current;
    const kClass = startClassRef.current;
    const lang = startSave.current.language;
    const floorTag =
      mode === "endless" ? copy[lang].endlessFloorTag : getChapterStory(ch, lang).floorTag;
    if (!audio.current) audio.current = new GameAudio();
    const sound = audio.current;
    sound.muted = startSave.current.muted;
    void import("@/game/engine").then(({ Arena }) => {
      if (cancelled) return;
      current = new Arena(
        element,
        startSave.current,
        ch,
        diff,
        mode,
        kClass,
        floorTag,
        sound,
        setStats,
        () => {
          setCards(
            choices(current?.getExcludedUpgrades() ?? [], current?.getAvailableEvolutions() ?? []),
          );
          setView("upgrade");
        },
        () => {
          setCountdown(REVIVE_SECONDS);
          if (revived.current) {
            recordSessionQuests(latestStats.current, mode);
            setView("over");
          } else {
            setView("revive");
          }
        },
        () => {
          clearRadio();
          recordSessionQuests(latestStats.current, mode);
          setView("victory");
        },
        (kind) => {
          showRadio(kind, ch, mode, startSave.current.language);
        },
      );
      arena.current = current;
    });
    return () => {
      cancelled = true;
      current?.dispose();
      arena.current = null;
    };
  }, [session]);

  useEffect(
    () => () => {
      if (radioTimer.current) clearTimeout(radioTimer.current);
      if (adNoticeTimer.current) clearTimeout(adNoticeTimer.current);
      webAdResolver.current?.(false);
      webAdResolver.current = null;
      audio.current?.dispose();
    },
    [],
  );

  useEffect(() => {
    if (view !== "revive" || ad || adPending) return;
    const id = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [view, ad, adPending]);

  useEffect(() => {
    if (view === "revive" && countdown === 0 && !ad && !adPending) {
      clearRadio();
      recordSessionQuests(latestStats.current, activeMode);
      setView("over");
    }
  }, [countdown, view, ad, adPending, activeMode]);

  useEffect(() => {
    if (!ad) return;
    const began = performance.now();
    const id = setInterval(() => {
      const progress = Math.min(1, (performance.now() - began) / (AD_SECONDS * 1000));
      setAdProgress(progress);
      if (progress >= 1) {
        clearInterval(id);
        const resolve = webAdResolver.current;
        webAdResolver.current = null;
        setAd(false);
        resolve?.(true);
      }
    }, 40);
    return () => clearInterval(id);
  }, [ad]);

  backActionRef.current = () => {
    if (ad || adPending) return;
    if (view === "lobby") {
      if (lobbyModal === "privacy") {
        setLobbyModal("settings");
      } else if (lobbyModal !== "none") {
        setLobbyModal("none");
      } else {
        setExitConfirm((prev) => !prev);
      }
      return;
    }
    if (view === "briefing") {
      setView("lobby");
      return;
    }
    if (view === "battle") {
      pause();
      return;
    }
    if (view === "pause") {
      resume();
      return;
    }
    if (view === "revive") {
      clearRadio();
      recordSessionQuests(latestStats.current, activeMode);
      setView("over");
      return;
    }
    if (view === "over") {
      void collect();
      return;
    }
    if (view === "victory") {
      void collectVictory();
    }
  };

  useEffect(() => {
    const handleAppActive = (active: boolean) => {
      if (!active) {
        audio.current?.suspend();
        if (viewRef.current === "battle") {
          arena.current?.setPaused(true);
          setView("pause");
        }
      } else if (!adBlockedRef.current && viewRef.current !== "pause") {
        audio.current?.resume();
      }
    };

    const onVisibilityChange = () => handleAppActive(!document.hidden);
    const onPageHide = () => handleAppActive(false);

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    const appPlugin = window.Capacitor?.Plugins?.App;
    const stateHandle = appPlugin?.addListener?.("appStateChange", ({ isActive }) => {
      if (typeof isActive === "boolean") handleAppActive(isActive);
    });
    const backHandle = appPlugin?.addListener?.("backButton", () => {
      backActionRef.current();
    });

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      if (stateHandle) void Promise.resolve(stateHandle).then((h) => h.remove());
      if (backHandle) void Promise.resolve(backHandle).then((h) => h.remove());
    };
  }, []);

  function soundOn() {
    if (!audio.current) audio.current = new GameAudio();
    audio.current.muted = save.muted;
    audio.current.unlock();
  }

  function selectChapter(ch: ChapterId) {
    if (ch > save.unlockedChapter) return;
    soundOn();
    setBrowseChapter(ch);
    setBrowseAct(getActForChapter(ch));
    setSave((s) => ({
      ...s,
      selectedMode: "campaign",
      selectedChapter: ch,
      selectedDifficulty: isDifficultyUnlocked(s, ch, s.selectedDifficulty)
        ? s.selectedDifficulty
        : "normal",
    }));
  }

  function selectDifficulty(diff: Difficulty) {
    if (!isDifficultyUnlocked(save, browseChapter, diff)) return;
    soundOn();
    setSave((s) => ({ ...s, selectedDifficulty: diff }));
  }

  function selectMode(mode: GameMode) {
    if (mode === "endless" && !endlessOpen) return;
    soundOn();
    setSave((s) => ({ ...s, selectedMode: mode }));
  }

  function launchCombat(resolvedSave: Save, chapter: ChapterId, diff: Difficulty, mode: GameMode) {
    soundOn();
    startSave.current = resolvedSave;
    startChapterRef.current = chapter;
    startDiffRef.current = diff;
    startModeRef.current = mode;
    startClassRef.current = resolvedSave.selectedClass;
    setActiveChapter(chapter);
    setActiveDifficulty(diff);
    setActiveMode(mode);
    revived.current = false;
    runRecorded.current = false;
    setDoubled(false);
    setRerollUsed(false);
    setExitConfirm(false);
    clearRadio();
    setStats({ ...emptyStats });
    setView("battle");
    setSession((s) => s + 1);
  }

  function start() {
    if (isDeployLocked) return;
    soundOn();
    const mode = save.selectedMode;
    const diff = mode === "endless" ? "normal" : save.selectedDifficulty;
    if (shouldShowChapterBriefing(save, browseChapter, mode)) {
      setActiveChapter(browseChapter);
      setActiveDifficulty(diff);
      setActiveMode(mode);
      setExitConfirm(false);
      setView("briefing");
      return;
    }
    launchCombat(save, browseChapter, diff, mode);
  }

  function confirmBriefing() {
    const updated = markStorySeen(save, activeChapter);
    setSave(updated);
    launchCombat(updated, activeChapter, activeDifficulty, activeMode);
  }

  async function reward(action: () => void) {
    if (ad || adPending || collectingRef.current) return;
    soundOn();
    setAdPending(true);
    try {
      const outcome = await adService.showRewarded(
        () =>
          new Promise<boolean>((resolve) => {
            webAdResolver.current = resolve;
            setAdProgress(0);
            setAd(true);
          }),
      );
      if (outcome === "rewarded") {
        action();
      } else if (outcome === "error") {
        showAdNotice(copy[save.language].adUnavailable);
      } else {
        showAdNotice(copy[save.language].adCancelled);
      }
    } finally {
      setAdPending(false);
    }
  }

  async function collect() {
    if (collectingRef.current) return;
    collectingRef.current = true;
    try {
      recordSessionQuests(stats, activeMode);
      setSave((s) => ({
        ...s,
        gold: s.gold + collectedGold(stats.gold, doubled),
        best: Math.max(s.best, stats.kills),
        bestEndlessWave:
          activeMode === "endless" ? Math.max(s.bestEndlessWave, stats.wave) : s.bestEndlessWave,
      }));
      clearRadio();
      setSession(0);
      setView("lobby");
      adService.recordRunCompleted();
      await adService.maybeShowInterstitial();
    } finally {
      collectingRef.current = false;
    }
  }

  async function collectVictory() {
    if (collectingRef.current) return;
    collectingRef.current = true;
    try {
      recordSessionQuests(stats, activeMode);
      const nextChapter = Math.min(TOTAL_CHAPTERS, activeChapter + 1) as ChapterId;
      const wasNewUnlock = activeChapter < TOTAL_CHAPTERS && save.unlockedChapter <= activeChapter;
      setSave((s) => {
        const updated = completeChapter(
          s,
          activeChapter,
          stats.gold,
          doubled,
          stats.kills,
          activeDifficulty,
        );
        return wasNewUnlock
          ? { ...updated, selectedChapter: nextChapter, selectedDifficulty: "normal" }
          : updated;
      });
      if (wasNewUnlock) {
        setBrowseChapter(nextChapter);
        setBrowseAct(getActForChapter(nextChapter));
      }
      clearRadio();
      setSession(0);
      setView("lobby");
      adService.recordRunCompleted();
      await adService.maybeShowInterstitial();
    } finally {
      collectingRef.current = false;
    }
  }

  function pause() {
    arena.current?.setPaused(true);
    audio.current?.suspend();
    setView("pause");
  }

  function resume() {
    soundOn();
    audio.current?.resume();
    arena.current?.setPaused(false);
    setView("battle");
  }

  const toggleLanguage = () =>
    setSave((s) => {
      const nextLang = s.language === "en" ? "tr" : "en";
      startSave.current = { ...startSave.current, language: nextLang };
      return { ...s, language: nextLang };
    });

  const toggleSound = () => {
    soundOn();
    setSave((s) => ({ ...s, muted: !s.muted }));
  };

  const toggleHaptics = () => {
    soundOn();
    setSave((s) => {
      const next = !s.haptics;
      hapticsService.enabled = next;
      if (next) void hapticsService.impact("LIGHT");
      return { ...s, haptics: next };
    });
  };

  function PauseQuickControls() {
    return (
      <>
        <Button
          variant="ghost"
          className="icon-control"
          onClick={toggleHaptics}
          aria-label={t.haptics}
          title={t.haptics}
        >
          {save.haptics ? <Vibrate /> : <VibrateOff />}
        </Button>
        <Button
          variant="ghost"
          className="icon-control"
          onClick={toggleSound}
          aria-label={t.sound}
          title={t.sound}
        >
          {save.muted ? <VolumeX /> : <Volume2 />}
        </Button>
        <Button
          variant="ghost"
          className="lang-control"
          onClick={toggleLanguage}
          aria-label={t.language}
        >
          <b>{save.language.toUpperCase()}</b>
          <span>/ {save.language === "en" ? "TR" : "EN"}</span>
        </Button>
      </>
    );
  }

  const bossLabel =
    stats.bossKind === "final"
      ? activeChapterText.finalBossName
      : stats.bossKind === "endless"
        ? t.endlessBossName
        : stats.bossKind === "mini"
          ? activeChapterText.miniBossName
          : t.elite;

  const victoryBonus = chapterVictoryGold(activeChapter, activeDifficulty);
  const victoryTotalGold = (stats.gold + victoryBonus) * (doubled ? 2 : 1);
  const shellBiomeAttr = displayMode === "endless" ? "endless" : String(displayBiome);

  const formatQuestProgress = (id: QuestId, val: number, target: number) =>
    id === "survive"
      ? `${formatTime(Math.min(val, target))} / ${formatTime(target)}`
      : `${Math.min(val, target)} / ${target}`;

  return (
    <main
      className="game-stage"
      data-chapter-code={displayMode === "endless" ? "∞" : chapterCfg.code}
    >
      <div className="game-shell" data-biome={shellBiomeAttr}>
        {view === "lobby" ? (
          <div className="lobby">
            <div className="hero-art">
              {showcasePortraits.map((portrait) => {
                const isActive = KNIGHT_CLASSES[save.selectedClass].portrait === portrait.src;
                return (
                  <img
                    key={portrait.src}
                    src={portrait.src}
                    alt={portrait.alt}
                    referrerPolicy="no-referrer"
                    aria-hidden={!isActive}
                    className={isActive ? "is-active" : ""}
                  />
                );
              })}
            </div>
            <header className="lobby-top">
              <Button
                variant="ghost"
                className="heroes-btn"
                onClick={() => {
                  soundOn();
                  setLobbyModal("loadouts");
                }}
                aria-label={t.loadouts}
                title={t.loadouts}
              >
                <ShieldUser />
                <span>{t.heroesBtn}</span>
              </Button>
              <div className="top-actions">
                <Button
                  variant="ghost"
                  className="quest-btn"
                  onClick={() => {
                    soundOn();
                    setLobbyModal("quests");
                  }}
                  aria-label={t.dailyQuests}
                  title={t.dailyQuests}
                >
                  <ClipboardList />
                  <span>{t.dailyQuests.split(" ")[0]}</span>
                  {hasClaimableQuest && <i className="quest-dot" />}
                </Button>
                <Button
                  variant="ghost"
                  className="icon-control codex-btn"
                  onClick={() => {
                    soundOn();
                    setCodexAct(getActForChapter(save.unlockedChapter));
                    setLobbyModal("codex");
                  }}
                  aria-label={t.codexTitle}
                  title={t.codexTitle}
                >
                  <BookOpen />
                </Button>
                <Button
                  variant="ghost"
                  className="icon-control calendar-btn"
                  onClick={() => {
                    soundOn();
                    setLobbyModal("calendar");
                  }}
                  aria-label={t.loginCalendar}
                  title={t.loginCalendar}
                >
                  <Calendar />
                  {hasLoginReward && <i className="quest-dot" />}
                </Button>
                <Button
                  variant="ghost"
                  className="icon-control settings-btn"
                  onClick={() => {
                    soundOn();
                    setLobbyModal("settings");
                  }}
                  aria-label={t.settingsTitle}
                  title={t.settingsTitle}
                >
                  <SettingsIcon />
                </Button>
              </div>
            </header>
            <section className="hero-copy">
              <h1 className="game-title">
                VOID
                <br />
                <span>KNIGHT</span>
              </h1>
              <button
                type="button"
                className="store-preview-btn"
                onClick={() => {
                  soundOn();
                  setLobbyModal("storeAssets");
                }}
              >
                <ImageIcon />
                <span>
                  {save.language === "tr" ? "MAĞAZA GÖRSELLERİ (GEÇİCİ)" : "STORE ASSETS (PREVIEW)"}
                </span>
              </button>
            </section>
            <div className="lobby-content">
              <button
                type="button"
                className={`mission-bar ${isDeployLocked ? "is-locked" : ""}`}
                onClick={() => {
                  soundOn();
                  setBrowseAct(getActForChapter(browseChapter));
                  setLobbyModal("missions");
                }}
                aria-label={t.missionSelectTitle}
              >
                <span className="mission-bar-main">
                  {isDeployLocked ? (
                    <Lock className="mission-bar-icon" />
                  ) : (
                    <ChapterIcon className="mission-bar-icon" />
                  )}
                  <span className="mission-bar-text">{missionBarLabel}</span>
                </span>
                <ChevronDown className="mission-bar-chevron" />
              </button>
              <Button
                className="deploy-button"
                onClick={start}
                disabled={!loaded || isDeployLocked}
              >
                {isDeployLocked ? <Lock /> : <Play />}
                {isDeployLocked ? t.locked : t.deploy}
                {!isDeployLocked && <ChevronRight className="ml-auto absolute right-4" />}
              </Button>
              <section>
                <div className="section-head">
                  <h2>{t.armory}</h2>
                  <div className="balance">
                    <Coins />
                    <span>{save.gold.toLocaleString(save.language)}</span>
                  </div>
                </div>
                <div className="upgrade-grid">
                  {(["attack", "health", "magnet", "gold"] as MetaKey[]).map((key) => {
                    const Icon = icons[key];
                    const lvl = save.meta[key];
                    const isMax = lvl >= MAX_META_LEVEL;
                    const isOverclock = isOverclockTier(lvl);
                    const cost = metaCost(lvl);
                    return (
                      <Button
                        variant="ghost"
                        key={key}
                        className={`meta-upgrade ${isOverclock ? "is-overclock" : ""}`}
                        disabled={isMax || save.gold < cost}
                        onClick={() => {
                          soundOn();
                          audio.current?.play("level");
                          setSave((s) => buyMeta(s, key));
                        }}
                        aria-label={`${t[key]} ${t.levelLabel} ${lvl} — ${isMax ? t.maxLevel : `${cost.toLocaleString(save.language)} ${t.coin}`}`}
                        title={
                          isOverclock ? `${t.overclockRange}: ${t.overclockBonus[key]}` : undefined
                        }
                      >
                        <span className="upgrade-symbol">
                          <Icon />
                        </span>
                        <div className="meta-detail">
                          <strong>{t[key]}</strong>
                          {isOverclock && (
                            <>
                              <span className="overclock-tag">{t.overclockRange}</span>
                              <span className="overclock-bonus">{t.overclockBonus[key]}</span>
                            </>
                          )}
                          <div className="meta-bottom">
                            <span>
                              {t.levelLabel} {String(lvl).padStart(2, "0")}/{MAX_META_LEVEL}
                            </span>
                            <b className="purchase-cost">
                              {isMax ? (
                                t.maxLevel
                              ) : (
                                <>
                                  <Coins />
                                  {cost.toLocaleString(save.language)}
                                  <Plus className="ml-1" />
                                </>
                              )}
                            </b>
                          </div>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </section>
              <div className="chest-strip">
                <div className="chest-detail">
                  <Gift />
                  <div>
                    <strong>{t.chest}</strong>
                    <span>
                      +{chestGold.toLocaleString(save.language)} {t.coin}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="reward-button"
                  disabled={remaining > 0 || !loaded}
                  onClick={() =>
                    reward(() =>
                      setSave((s) => ({
                        ...s,
                        gold: s.gold + supplyChestGold(s.unlockedChapter),
                        chestAt: Date.now(),
                      })),
                    )
                  }
                >
                  <Video />
                  {remaining > 0 ? formatTime(remaining) : t.watch}
                </Button>
              </div>
            </div>
          </div>
        ) : view === "briefing" ? (
          <div className="briefing-screen">
            {(() => {
              const cfg = getChapterConfig(activeChapter);
              const story = getChapterStory(activeChapter, save.language);
              const actCopy = getActCopy(cfg.act, save.language);
              const BriefingIcon = biomeIcons[cfg.biome];
              return (
                <section
                  className="briefing-card"
                  role="dialog"
                  aria-modal="true"
                  aria-label={story.name}
                >
                  <div className="briefing-top">
                    <span className="briefing-icon">
                      <BriefingIcon />
                    </span>
                    <div className="briefing-meta">
                      <span className="briefing-tag">{t.storyBriefingTag}</span>
                      <span className="briefing-sector">
                        {t.actLabel} {actCopy.code} · {t.chapterLabel} {cfg.code}/
                        {String(TOTAL_CHAPTERS).padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                  <h2 className="briefing-title">{story.name}</h2>
                  <p className="briefing-subtitle">{story.subtitle}</p>
                  <div className="briefing-comm-box">
                    <div className="briefing-speaker">
                      <Radio />
                      <span>{story.speaker}</span>
                    </div>
                    <p className="briefing-body">{story.briefing}</p>
                  </div>
                  <div className="briefing-pills">
                    <span className="chapter-badge">
                      {cfg.waves} {t.wave}
                    </span>
                    {cfg.isActFinal && (
                      <span className="chapter-badge act-finale">{t.actFinaleBadge}</span>
                    )}
                    <span className="chapter-badge">{t.difficulties[activeDifficulty]}</span>
                  </div>
                  <Button className="modal-primary" onClick={confirmBriefing}>
                    <Play />
                    {t.beginMission}
                  </Button>
                </section>
              );
            })()}
          </div>
        ) : (
          <div className="combat">
            <canvas
              ref={canvas}
              className="arena-canvas"
              aria-label={
                save.language === "en"
                  ? "Survival arena. Drag to move or use WASD and arrow keys."
                  : "Hayatta kalma arenası. Hareket etmek için sürükle veya yön tuşlarını kullan."
              }
            />
            <div
              className={`hud ${stats.bossHp > 0 && stats.bossKind === "final" ? "has-final-boss" : ""}`}
            >
              <div className="hud-top">
                <div className="hp-group">
                  <div className="hp-label">
                    <Heart />
                    {Math.ceil(stats.hp)} / {stats.maxHp}
                  </div>
                  <Meter value={stats.hp} max={stats.maxHp} />
                </div>
                <div className="hud-controls">
                  <span className="timer">{formatTime(stats.time)}</span>
                  <Button
                    variant="ghost"
                    className="icon-control"
                    onClick={pause}
                    aria-label={t.pause}
                    title={t.pause}
                  >
                    <Pause />
                  </Button>
                </div>
              </div>
              {stats.bossHp > 0 && stats.bossKind === "final" && (
                <div className="boss-health is-final" role="status" aria-live="polite">
                  <div className="boss-health-head">
                    <span className="boss-health-tag">
                      <Skull />
                      {bossLabel}
                    </span>
                    <span className="boss-health-pct">
                      {Math.max(1, Math.ceil((stats.bossHp / Math.max(1, stats.bossMax)) * 100))}%
                    </span>
                  </div>
                  <Meter value={stats.bossHp} max={stats.bossMax} />
                </div>
              )}
              {radioMessage && (
                <div className="radio-comm" role="status" aria-live="polite">
                  <span className="radio-comm-icon">
                    <Radio />
                  </span>
                  <div className="radio-comm-body">
                    <span className="radio-comm-tag">{t.radioTag}</span>
                    <p className="radio-comm-text">{radioMessage}</p>
                  </div>
                </div>
              )}
              {(stats.overdriveTimer > 0 ||
                stats.magnetTimer > 0 ||
                stats.orbitalTimer > 0 ||
                stats.droneTimer > 0) && (
                <div className="hud-buffs">
                  {stats.overdriveTimer > 0 && (
                    <span className="hud-buff overdrive">
                      <Zap />
                      {t.buffOverdrive} {Math.ceil(stats.overdriveTimer)}s
                    </span>
                  )}
                  {stats.magnetTimer > 0 && (
                    <span className="hud-buff magnet">
                      <Magnet />
                      {t.buffMagnet} {Math.ceil(stats.magnetTimer)}s
                    </span>
                  )}
                  {stats.orbitalTimer > 0 && (
                    <span
                      className={`hud-buff orbital ${stats.orbitalActive ? "" : "is-cooldown"}`}
                    >
                      <Orbit />
                      {t.buffOrbital} {Math.ceil(stats.orbitalTimer)}s
                    </span>
                  )}
                  {stats.droneTimer > 0 && (
                    <span className={`hud-buff drone ${stats.droneActive ? "" : "is-cooldown"}`}>
                      <Cpu />
                      {t.buffDrone} {Math.ceil(stats.droneTimer)}s
                    </span>
                  )}
                </div>
              )}
              <div className="hud-resources">
                <span>
                  <Crosshair />
                  {stats.kills}
                </span>
                <span className="text-gold">
                  <Coins />
                  {stats.gold.toLocaleString(save.language)}
                </span>
              </div>
              {stats.supplyNotice && (
                <div className="supply-banner" role="status" aria-live="polite">
                  <Package />
                  <span>
                    {stats.supplyNotice === "incoming"
                      ? t.supplyIncoming
                      : stats.supplyNotice === "heal"
                        ? t.supplyHeal
                        : stats.supplyNotice === "gold"
                          ? t.supplyGold
                          : stats.supplyNotice === "overdrive"
                            ? t.buffOverdrive
                            : t.buffMagnet}
                  </span>
                </div>
              )}
              {stats.supplyArrow && (
                <div
                  className="supply-arrow"
                  style={
                    {
                      left: `${stats.supplyArrow.xPct}%`,
                      top: `${stats.supplyArrow.yPct}%`,
                    } as CSSProperties
                  }
                >
                  <Package className="supply-arrow-crate" />
                  <Navigation
                    className="supply-arrow-dir"
                    style={
                      {
                        transform: `rotate(${stats.supplyArrow.angle + Math.PI / 2}rad)`,
                      } as CSSProperties
                    }
                  />
                </div>
              )}
              {stats.warning && (
                <div
                  className={`boss-warning ${stats.warningKind === "final" || stats.warningKind === "act" ? "is-final" : ""}`}
                >
                  {stats.warningKind === "act"
                    ? t.actBossWarning
                    : stats.warningKind === "final"
                      ? t.finalBossWarning
                      : stats.warningKind === "endless"
                        ? t.endlessBossWarning
                        : t.miniBossWarning}
                </div>
              )}
              <button
                type="button"
                className={`dash-btn ${stats.dashCooldown <= 0 ? "is-ready" : ""} ${stats.dashActive ? "is-dashing" : ""}`}
                disabled={stats.dashCooldown > 0}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  arena.current?.triggerDash();
                }}
                aria-label={t.dashLabel}
                title={t.dashLabel}
              >
                <svg className="dash-ring" viewBox="0 0 60 60" aria-hidden="true">
                  <circle className="dash-ring-track" cx="30" cy="30" r="26" />
                  <circle
                    className="dash-ring-fill"
                    cx="30"
                    cy="30"
                    r="26"
                    strokeDasharray={163.36}
                    strokeDashoffset={
                      163.36 *
                      Math.min(
                        1,
                        Math.max(
                          0,
                          stats.dashCooldown / (stats.dashMaxCooldown || BASE_DASH_COOLDOWN),
                        ),
                      )
                    }
                  />
                </svg>
                {stats.dashCooldown > 0 ? (
                  <strong className="dash-cd">{Math.ceil(stats.dashCooldown)}s</strong>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M3 8h6M2 12h5M4 16h5"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                    <path
                      d="M13.5 4.5 9.5 12h4.2l-1.7 7.5 8.5-9.5h-4.4l2.1-5.5Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                      fill="currentColor"
                      fillOpacity="0.22"
                    />
                  </svg>
                )}
              </button>
              <div className="hud-bottom">
                <div className="xp-label">
                  <span className="text-primary">
                    {t.levelLabel} {stats.level}
                  </span>
                  <span>
                    {stats.xp} / {stats.xpMax} XP
                  </span>
                </div>
                <Meter value={stats.xp} max={stats.xpMax} />
                <p className={`touch-hint ${stats.hasMoved ? "is-hidden" : ""}`}>{t.hint}</p>
              </div>
            </div>
          </div>
        )}
        {view === "lobby" && lobbyModal === "quests" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.dailyQuests}
            >
              <div className="eyebrow justify-center">
                <ClipboardList />
              </div>
              <h2 className="mt-2">{t.dailyQuests}</h2>
              <p>{t.dailySub}</p>
              <div className="quest-list">
                {DAILY_QUESTS.map((quest) => {
                  const prog = save.daily.progress[quest.id];
                  const isDone = prog >= quest.target;
                  const isClaimed = save.daily.claimed[quest.id];
                  return (
                    <div key={quest.id} className="quest-card">
                      <div className="quest-head">
                        <strong>{t.quests[quest.id]}</strong>
                        <span className="quest-reward-tag">
                          <Coins />+{quest.reward.toLocaleString(save.language)}
                        </span>
                      </div>
                      <div className="quest-progress-row">
                        <span>{formatQuestProgress(quest.id, prog, quest.target)}</span>
                        <span>{Math.min(100, Math.round((prog / quest.target) * 100))}%</span>
                      </div>
                      <Meter value={prog} max={quest.target} />
                      <div className="quest-actions">
                        <Button
                          variant="ghost"
                          className="quest-claim-btn primary"
                          disabled={!isDone || isClaimed}
                          onClick={() => {
                            soundOn();
                            audio.current?.play("coin");
                            setSave((s) => claimQuest(s, quest.id, false));
                          }}
                        >
                          {isClaimed ? t.claimed : t.claim}
                        </Button>
                        <Button
                          variant="ghost"
                          className="quest-claim-btn"
                          disabled={!isDone || isClaimed}
                          onClick={() =>
                            reward(() => {
                              audio.current?.play("level");
                              setSave((s) => claimQuest(s, quest.id, true));
                            })
                          }
                        >
                          <Video className="w-3 h-3 mr-1" />
                          {isClaimed ? t.claimed : t.doubleClaim}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "calendar" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.loginCalendar}
            >
              <div className="eyebrow justify-center">
                <Calendar />
              </div>
              <h2 className="mt-2">{t.loginCalendar}</h2>
              <p className="mb-2">{t.loginCalendarSub}</p>
              <div className="balance justify-center">
                <Coins />
                <span>{save.gold.toLocaleString(save.language)}</span>
              </div>
              <div className="login-grid">
                {LOGIN_REWARDS.map((amount, idx) => {
                  const currentDay = save.loginReward.day;
                  const completedWeekToday = !hasLoginReward && currentDay === 0;
                  const isClaimed = completedWeekToday || idx < currentDay;
                  const isReady = hasLoginReward && idx === currentDay;
                  const isNext = !hasLoginReward && currentDay > 0 && idx === currentDay;
                  const stateLabel = isClaimed
                    ? t.claimed
                    : isReady
                      ? t.loginReady
                      : isNext
                        ? t.loginNext
                        : "";
                  return (
                    <div
                      key={idx}
                      className={`login-day ${idx === LOGIN_REWARDS.length - 1 ? "is-grand" : ""} ${isClaimed ? "is-claimed" : ""} ${isReady ? "is-ready" : ""} ${isNext ? "is-next" : ""}`}
                    >
                      <span className="login-day-label">
                        {t.dayLabel} {idx + 1}
                      </span>
                      <strong className="login-day-amount">
                        <Coins />+{amount.toLocaleString(save.language)}
                      </strong>
                      {stateLabel ? <span className="login-day-state">{stateLabel}</span> : null}
                    </div>
                  );
                })}
              </div>
              {hasLoginReward ? (
                <div className="quest-actions mt-3">
                  <Button
                    variant="ghost"
                    className="quest-claim-btn primary"
                    onClick={() => {
                      soundOn();
                      audio.current?.play("coin");
                      setSave((s) => claimLoginReward(s, false));
                    }}
                  >
                    {t.loginClaim}
                  </Button>
                  <Button
                    variant="ghost"
                    className="quest-claim-btn"
                    onClick={() =>
                      reward(() => {
                        audio.current?.play("level");
                        setSave((s) => claimLoginReward(s, true));
                      })
                    }
                  >
                    <Video className="w-3 h-3 mr-1" />
                    {t.loginDoubleClaim}
                  </Button>
                </div>
              ) : (
                <div className="login-claimed-banner">
                  <strong>{t.loginClaimedToday}</strong>
                  <span>{t.loginComeBack}</span>
                </div>
              )}
              <Button
                variant="ghost"
                className="modal-secondary mt-3"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "loadouts" && !ad && (
          <div className="modal-backdrop">
            <section className="game-modal" role="dialog" aria-modal="true" aria-label={t.loadouts}>
              <div className="eyebrow justify-center">
                <SlidersHorizontal />
              </div>
              <h2 className="mt-2">{t.loadouts}</h2>
              <p className="mb-2">{t.loadoutSub}</p>
              <div className="balance justify-center">
                <Coins />
                <span>{save.gold.toLocaleString(save.language)}</span>
              </div>
              <div className="loadout-list">
                {KNIGHT_CLASS_IDS.map((classId) => {
                  const cfg = KNIGHT_CLASSES[classId];
                  const classCopy = t.classes[classId];
                  const unlocked = save.unlockedClasses.includes(classId);
                  const equipped = save.selectedClass === classId;
                  const mastery = save.classMastery[classId] ?? 1;
                  const steps = masteryUpgradeSteps(mastery);
                  const nextCost = masteryCost(mastery);
                  const isMasteryMax = mastery >= MAX_CLASS_MASTERY;
                  const activeBonusSummary =
                    steps === 0
                      ? t.masteryBaseTag
                      : classId === "sentinel"
                        ? save.language === "tr"
                          ? `Aktif: +%${steps * 6} Atış Hızı · +%${steps * 2} Hasar Azaltma`
                          : `Active: +${steps * 6}% Fire Rate · +${steps * 2}% DMG Reduction`
                        : classId === "vanguard"
                          ? save.language === "tr"
                            ? `Aktif: +%${steps * 10} Yakın Hasar · +${vanguardKillHealAmount(mastery)} Can Çalma`
                            : `Active: +${steps * 10}% Close DMG · +${vanguardKillHealAmount(mastery)} HP Kill Heal`
                          : classId === "spectre"
                            ? save.language === "tr"
                              ? `Aktif: +%${steps * 3} Kritik Şans · +${(steps * 0.15).toFixed(2)}× Kritik Hasar`
                              : `Active: +${steps * 3}% Crit · +${(steps * 0.15).toFixed(2)}× Crit DMG`
                            : classId === "pyro"
                              ? save.language === "tr"
                                ? `Aktif: +%${Math.round((pyroBurnDamageMultiplier(mastery) - 1) * 100)} Yanma Hasarı · ${pyroBurnDuration(mastery).toFixed(1)}sn Süre`
                                : `Active: +${Math.round((pyroBurnDamageMultiplier(mastery) - 1) * 100)}% Burn DMG · ${pyroBurnDuration(mastery).toFixed(1)}s Burn`
                              : classId === "valkyrie"
                                ? save.language === "tr"
                                  ? `Aktif: ${valkyrieChainTargets(mastery)} Hedef Sekme · +%${Math.round((valkyrieChainDamageMultiplier(mastery) - 1) * 100)} Ark Hasarı · +%${Math.round((valkyrieSpeedMultiplier(mastery) - 1) * 100)} Hız`
                                  : `Active: ${valkyrieChainTargets(mastery)}-Target Arc · +${Math.round((valkyrieChainDamageMultiplier(mastery) - 1) * 100)}% Arc DMG · +${Math.round((valkyrieSpeedMultiplier(mastery) - 1) * 100)}% SPD`
                                : save.language === "tr"
                                  ? `Aktif: +%${Math.round((titanExplosionDamageMultiplier(mastery) - 1) * 100)} Patlama · ${titanBlastRadius(mastery)}px Alan · +%${steps * 2} Zırh`
                                  : `Active: +${Math.round((titanExplosionDamageMultiplier(mastery) - 1) * 100)}% Blast · ${titanBlastRadius(mastery)}px AoE · +${steps * 2}% DR`;
                  return (
                    <div
                      key={classId}
                      data-character={classId}
                      className={`loadout-card ${equipped ? "active" : ""}`}
                    >
                      <div className="loadout-head">
                        <div className="loadout-id">
                          <div className="loadout-thumb">
                            <img
                              src={cfg.portrait}
                              alt={classCopy.name}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                            />
                          </div>
                          <div>
                            <span className="small-label">{classCopy.code}</span>
                            <strong>{classCopy.weapon}</strong>
                          </div>
                        </div>
                        {unlocked ? (
                          <span className={`mastery-badge ${isMasteryMax ? "is-max" : ""}`}>
                            {t.levelLabel} {mastery}/{MAX_CLASS_MASTERY}
                          </span>
                        ) : (
                          <span className="quest-reward-tag">
                            <Coins />
                            {cfg.cost.toLocaleString(save.language)}
                          </span>
                        )}
                      </div>
                      <p className="loadout-desc">{classCopy.desc}</p>
                      {unlocked && (
                        <div className="mastery-box">
                          <div className="mastery-top">
                            <span>
                              {t.masteryLabel} · {t.levelLabel} {mastery}/{MAX_CLASS_MASTERY}
                            </span>
                            <div className="mastery-pips" aria-hidden="true">
                              {[1, 2, 3, 4, 5].map((pip) => (
                                <i key={pip} className={pip <= mastery ? "filled" : ""} />
                              ))}
                            </div>
                          </div>
                          <div className="mastery-passive">
                            <span>{t.masteryPassive[classId]}</span>
                            <strong className="mastery-active-stat">{activeBonusSummary}</strong>
                          </div>
                          <Button
                            variant="ghost"
                            className="mastery-upgrade-btn"
                            disabled={isMasteryMax || save.gold < nextCost}
                            onClick={() => {
                              soundOn();
                              audio.current?.play("level");
                              setSave((s) => upgradeClassMastery(s, classId));
                            }}
                          >
                            {isMasteryMax ? (
                              t.masteryMax
                            ) : (
                              <>
                                <span>
                                  {t.upgradeMastery} (Lv {mastery}/{MAX_CLASS_MASTERY})
                                </span>
                                <Coins />
                                <span>{nextCost.toLocaleString(save.language)}</span>
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        className={`loadout-action-btn ${equipped ? "primary" : ""}`}
                        disabled={equipped || (!unlocked && save.gold < cfg.cost)}
                        onClick={() => {
                          soundOn();
                          audio.current?.play("level");
                          setSave((s) => unlockOrSelectClass(s, classId));
                        }}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-4 h-4 mr-1" />
                            {t.equipped}
                          </>
                        ) : unlocked ? (
                          t.equip
                        ) : (
                          <>
                            <Lock className="w-3 h-3 mr-1" />
                            {t.unlock} ({cfg.cost.toLocaleString(save.language)})
                          </>
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "privacy" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.privacyPolicy}
            >
              <div className="eyebrow justify-center">
                <ShieldCheck />
              </div>
              <h2 className="mt-2">{t.privacyPolicy}</h2>
              <p className="mb-0">{t.privacySub}</p>
              <div className="privacy-body">
                {t.privacySections.map((sec) => (
                  <div key={sec.title} className="privacy-section">
                    <h3>{sec.title}</h3>
                    <p>{sec.body}</p>
                  </div>
                ))}
                <span className="small-label text-center mt-1">{t.credits}</span>
              </div>
              {privacyOptionsRequired && (
                <Button
                  variant="ghost"
                  className="modal-secondary mt-3"
                  onClick={() => {
                    soundOn();
                    void adService.showPrivacyOptions().then(() => {
                      setPrivacyOptionsRequired(adService.isPrivacyOptionsRequired());
                    });
                  }}
                >
                  <ShieldCheck />
                  {t.manageAdPrivacy}
                </Button>
              )}
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("settings")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "settings" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.settingsTitle}
            >
              <div className="eyebrow justify-center">
                <SettingsIcon />
              </div>
              <h2 className="mt-2">{t.settingsTitle}</h2>
              <p className="mb-0">{t.settingsSub}</p>
              <div className="settings-list">
                <button type="button" className="settings-row" onClick={toggleSound}>
                  <span className="settings-row-info">
                    {save.muted ? <VolumeX /> : <Volume2 />}
                    <span>{t.soundLabel}</span>
                  </span>
                  <span className={`settings-state ${!save.muted ? "is-on" : ""}`}>
                    {save.muted ? t.statusOff : t.statusOn}
                  </span>
                </button>
                <button type="button" className="settings-row" onClick={toggleHaptics}>
                  <span className="settings-row-info">
                    {save.haptics ? <Vibrate /> : <VibrateOff />}
                    <span>{t.hapticsLabel}</span>
                  </span>
                  <span className={`settings-state ${save.haptics ? "is-on" : ""}`}>
                    {save.haptics ? t.statusOn : t.statusOff}
                  </span>
                </button>
                <div className="settings-row">
                  <span className="settings-row-info">
                    <Globe />
                    <span>{t.languageLabel}</span>
                  </span>
                  <div className="settings-lang-group" role="group" aria-label={t.language}>
                    {(["tr", "en"] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        className={`settings-lang-pill ${save.language === lang ? "active" : ""}`}
                        onClick={() => {
                          if (save.language !== lang) {
                            soundOn();
                            toggleLanguage();
                          }
                        }}
                      >
                        {lang.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                {privacyOptionsRequired && (
                  <button
                    type="button"
                    className="settings-row"
                    onClick={() => {
                      soundOn();
                      void adService.showPrivacyOptions().then(() => {
                        setPrivacyOptionsRequired(adService.isPrivacyOptionsRequired());
                      });
                    }}
                  >
                    <span className="settings-row-info">
                      <ShieldCheck />
                      <span>{t.manageAdPrivacy}</span>
                    </span>
                    <span className="settings-state is-on">{t.manageAdPrivacyAction}</span>
                  </button>
                )}
              </div>
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
              <div className="settings-privacy-footer">
                <button
                  type="button"
                  className="privacy-link"
                  onClick={() => {
                    soundOn();
                    setLobbyModal("privacy");
                  }}
                >
                  <ShieldCheck />
                  <span>{t.privacyPolicy}</span>
                </button>
              </div>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "missions" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.missionSelectTitle}
            >
              <div className="eyebrow justify-center">
                <ChapterIcon />
              </div>
              <h2 className="mt-2">{t.missionSelectTitle}</h2>
              <p className="mb-0">{t.missionSelectSub}</p>
              <div className="mode-tabs mission-modal-tabs">
                <button
                  type="button"
                  className={`mode-tab ${displayMode === "campaign" ? "active" : ""}`}
                  onClick={() => selectMode("campaign")}
                >
                  <Radio />
                  {t.campaignMode}
                </button>
                <button
                  type="button"
                  className={`mode-tab ${displayMode === "endless" ? "active" : ""}`}
                  disabled={!endlessOpen}
                  title={!endlessOpen ? t.endlessLocked : undefined}
                  onClick={() => selectMode("endless")}
                >
                  {endlessOpen ? <InfinityIcon /> : <Lock />}
                  {t.endlessMode}
                </button>
              </div>
              {displayMode === "campaign" ? (
                <>
                  <div className="act-tabs" role="tablist" aria-label={t.actLabel}>
                    {ACT_IDS.map((act) => {
                      const actCopy = getActCopy(act, save.language);
                      const firstInAct = (act - 1) * CHAPTERS_PER_ACT + 1;
                      const actLocked = firstInAct > save.unlockedChapter;
                      return (
                        <button
                          key={act}
                          type="button"
                          role="tab"
                          aria-selected={browseAct === act}
                          className={`act-tab ${browseAct === act ? "active" : ""} ${actLocked ? "is-locked" : ""}`}
                          onClick={() => {
                            soundOn();
                            setBrowseAct(act);
                          }}
                        >
                          <strong>
                            {t.actLabel} {actCopy.code}
                          </strong>
                          <span>{actCopy.rangeLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="act-banner">
                    <strong>{getActCopy(browseAct, save.language).name}</strong>
                    <span>{getActCopy(browseAct, save.language).subtitle}</span>
                  </div>
                  <div className="chapter-option-list">
                    {Array.from(
                      { length: CHAPTERS_PER_ACT },
                      (_, i) => (browseAct - 1) * CHAPTERS_PER_ACT + i + 1,
                    ).map((ch) => {
                      const cfg = getChapterConfig(ch);
                      const chText = getChapterStory(ch, save.language);
                      const ChIcon = biomeIcons[cfg.biome];
                      const locked = ch > save.unlockedChapter;
                      const cleared = Boolean(save.chapterClears[ch]?.[save.selectedDifficulty]);
                      const active = browseChapter === ch;
                      const chThreat = t.threatLevels[cfg.threatLevel - 1] ?? t.normal;
                      return (
                        <button
                          key={ch}
                          type="button"
                          disabled={locked}
                          className={`chapter-option ${active ? "active" : ""} ${locked ? "is-locked" : ""} ${cfg.isActFinal ? "is-act-final" : ""}`}
                          onClick={() => selectChapter(ch)}
                        >
                          <div className="mission-name">
                            <span className="mission-icon">{locked ? <Lock /> : <ChIcon />}</span>
                            <div className="chapter-meta-text">
                              <div className="chapter-top-line">
                                <span className="small-label">
                                  {t.chapterLabel} {cfg.code} · {cfg.waves}
                                  {t.wavesShort}
                                </span>
                                {cfg.isActFinal && (
                                  <span className="chapter-badge act-finale">
                                    <Crown />
                                    {t.actFinaleBadge}
                                  </span>
                                )}
                                {locked ? (
                                  <span className="chapter-badge locked">
                                    <Lock />
                                    {t.locked}
                                  </span>
                                ) : cleared ? (
                                  <span className="chapter-badge cleared">
                                    <Check />
                                    {t.cleared}
                                  </span>
                                ) : null}
                              </div>
                              <strong>{chText.name}</strong>
                            </div>
                          </div>
                          <div className="threat">
                            <strong>{chThreat}</strong>
                            <div className="threat-bars">
                              {[1, 2, 3, 4, 5].map((bar) => (
                                <i key={bar} className={bar <= cfg.threatLevel ? "active" : ""} />
                              ))}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="difficulty-pills">
                    {difficultyList.map((diff) => {
                      const unlocked = isDifficultyUnlocked(save, browseChapter, diff);
                      const cleared = Boolean(save.chapterClears[browseChapter]?.[diff]);
                      const mult = DIFFICULTIES[diff].goldScale;
                      return (
                        <button
                          key={diff}
                          type="button"
                          disabled={!unlocked}
                          className={`diff-pill ${save.selectedDifficulty === diff ? "active" : ""} ${!unlocked ? "is-locked" : ""}`}
                          onClick={() => selectDifficulty(diff)}
                        >
                          {!unlocked ? <Lock /> : cleared ? <Check /> : null}
                          <span>
                            {t.difficulties[diff]}
                            {mult > 1 ? ` ${mult}×` : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="chapter-panel">
                  <div className="chapter-selector">
                    <div className="chapter-center">
                      <div className="mission-name">
                        <span className="mission-icon">
                          <InfinityIcon />
                        </span>
                        <div className="chapter-meta-text">
                          <span className="small-label">{t.endlessMode}</span>
                          <strong>{t.endlessTitle}</strong>
                          <span className="small-label">{t.endlessSub}</span>
                        </div>
                      </div>
                      <div className="threat">
                        <span className="small-label">{t.bestWave}</span>
                        <strong>
                          {t.wave} {String(save.bestEndlessWave).padStart(2, "0")}
                        </strong>
                      </div>
                    </div>
                  </div>
                  <div className="endless-best-strip">
                    <span className="best-run">
                      <Trophy />
                      {t.best} <strong>{String(save.best).padStart(3, "0")}</strong>
                    </span>
                  </div>
                </div>
              )}
              {!endlessOpen && displayMode === "campaign" && (
                <span className="small-label text-center mt-2">{t.endlessLocked}</span>
              )}
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "codex" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.codexTitle}
            >
              <div className="eyebrow justify-center">
                <BookOpen />
                <span>
                  {save.unlockedChapter}/{TOTAL_CHAPTERS} {t.codexUnlockedCount}
                </span>
              </div>
              <h2 className="mt-2">{t.codexTitle}</h2>
              <p className="mb-3">{t.codexSub}</p>
              <div className="act-tabs" role="tablist" aria-label={t.actLabel}>
                {ACT_IDS.map((act) => {
                  const actCopy = getActCopy(act, save.language);
                  const firstInAct = (act - 1) * CHAPTERS_PER_ACT + 1;
                  const actLocked = firstInAct > save.unlockedChapter;
                  return (
                    <button
                      key={act}
                      type="button"
                      role="tab"
                      aria-selected={codexAct === act}
                      className={`act-tab ${codexAct === act ? "active" : ""} ${actLocked ? "is-locked" : ""}`}
                      onClick={() => {
                        soundOn();
                        setCodexAct(act);
                      }}
                    >
                      <strong>
                        {t.actLabel} {actCopy.code}
                      </strong>
                      <span>{actCopy.rangeLabel}</span>
                    </button>
                  );
                })}
              </div>
              <div className="act-banner">
                <strong>{getActCopy(codexAct, save.language).name}</strong>
                <span>{getActCopy(codexAct, save.language).subtitle}</span>
              </div>
              <div className="codex-list">
                {Array.from(
                  { length: CHAPTERS_PER_ACT },
                  (_, i) => (codexAct - 1) * CHAPTERS_PER_ACT + i + 1,
                ).map((ch) => {
                  const cfg = getChapterConfig(ch);
                  const story = getChapterStory(ch, save.language);
                  const isDecrypted =
                    ch <= save.unlockedChapter ||
                    save.seenStories.includes(ch) ||
                    save.completedChapters.includes(ch);
                  return (
                    <article
                      key={ch}
                      className={`codex-entry ${isDecrypted ? "" : "is-locked"} ${cfg.isActFinal ? "is-act-final" : ""}`}
                    >
                      <div className="codex-entry-head">
                        <span className="small-label">
                          {t.chapterLabel} {cfg.code}
                        </span>
                        {isDecrypted ? (
                          <span className="codex-speaker">{story.speaker}</span>
                        ) : (
                          <span className="chapter-badge locked">
                            <Lock />
                            {t.locked}
                          </span>
                        )}
                      </div>
                      {isDecrypted ? (
                        <>
                          <strong>{story.name}</strong>
                          <p>{story.briefing}</p>
                        </>
                      ) : (
                        <p className="codex-encrypted-text">{t.codexLocked}</p>
                      )}
                    </article>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "storeAssets" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Store Assets Gallery"
            >
              <div className="eyebrow justify-center">
                <ImageIcon />
                <span>GOOGLE PLAY ASSETS</span>
              </div>
              <h2 className="mt-2">
                {save.language === "tr" ? "MAĞAZA GÖRSELLERİ GALERİSİ" : "STORE ASSETS GALLERY"}
              </h2>
              <p className="mb-3">
                {save.language === "tr"
                  ? "public/store-assets/hybrid-tr, /hybrid-en ve 2D vitrin görsellerini inceleyip indirin."
                  : "Preview and download Hybrid 3D+2D posters, 2D screenshots, and store artwork in public/store-assets/."}
              </p>
              <div className="store-gallery-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={storeAssetTab === "hybrid-tr"}
                  className={`store-gallery-tab ${storeAssetTab === "hybrid-tr" ? "active" : ""}`}
                  onClick={() => setStoreAssetTab("hybrid-tr")}
                >
                  {save.language === "tr" ? "Hibrit TR (6)" : "Hybrid TR (6)"}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={storeAssetTab === "hybrid-en"}
                  className={`store-gallery-tab ${storeAssetTab === "hybrid-en" ? "active" : ""}`}
                  onClick={() => setStoreAssetTab("hybrid-en")}
                >
                  {save.language === "tr" ? "Hibrit EN (6)" : "Hybrid EN (6)"}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={storeAssetTab === "tr"}
                  className={`store-gallery-tab ${storeAssetTab === "tr" ? "active" : ""}`}
                  onClick={() => setStoreAssetTab("tr")}
                >
                  TR 2D (8)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={storeAssetTab === "en"}
                  className={`store-gallery-tab ${storeAssetTab === "en" ? "active" : ""}`}
                  onClick={() => setStoreAssetTab("en")}
                >
                  EN 2D (8)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={storeAssetTab === "art"}
                  className={`store-gallery-tab ${storeAssetTab === "art" ? "active" : ""}`}
                  onClick={() => setStoreAssetTab("art")}
                >
                  {save.language === "tr" ? "İkon & Afiş (7)" : "Icon & Art (7)"}
                </button>
              </div>
              <div className="store-gallery-list">
                {STORE_ASSETS.filter((asset) => asset.group === storeAssetTab).map((asset) => (
                  <article key={asset.src} className="store-gallery-card">
                    <div className="store-gallery-thumb">
                      <img
                        src={asset.src}
                        alt={save.language === "tr" ? asset.labelTr : asset.labelEn}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="store-gallery-meta">
                      <strong>{save.language === "tr" ? asset.labelTr : asset.labelEn}</strong>
                      <span className="small-label">
                        {asset.file} · {asset.dims}
                      </span>
                    </div>
                    <a href={asset.src} download={asset.file} className="store-download-btn">
                      <Download />
                      <span>{save.language === "tr" ? "İNDİR" : "DOWNLOAD"}</span>
                    </a>
                  </article>
                ))}
              </div>
              <Button
                variant="ghost"
                className="modal-secondary mt-4"
                onClick={() => setLobbyModal("none")}
              >
                {t.close}
              </Button>
            </section>
          </div>
        )}
        {view === "lobby" && lobbyModal === "none" && exitConfirm && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.exitTitle}
            >
              <div className="modal-emblem">
                <LogOut />
              </div>
              <h2>{t.exitTitle}</h2>
              <p>{t.exitSub}</p>
              <Button
                className="modal-primary"
                onClick={() => {
                  setExitConfirm(false);
                  void window.Capacitor?.Plugins?.App?.exitApp?.();
                }}
              >
                <LogOut />
                {t.exitConfirm}
              </Button>
              <Button
                variant="ghost"
                className="modal-secondary"
                onClick={() => setExitConfirm(false)}
              >
                {t.cancel}
              </Button>
            </section>
          </div>
        )}
        {view === "upgrade" && !ad && (
          <div className="modal-backdrop">
            <section className="game-modal" role="dialog" aria-modal="true" aria-label={t.level}>
              <div className="eyebrow justify-center">
                <Zap />
                {t.levelLabel} {stats.level}
              </div>
              <h2 className="mt-3">{t.level}</h2>
              <p>{t.levelSub}</p>
              <div className="upgrade-choices">
                {cards.map((card) => {
                  const Icon = upgradeIcons[card];
                  const isEvo = isEvolutionUpgrade(card);
                  return (
                    <Button
                      variant="ghost"
                      className={`upgrade-choice ${isEvo ? "is-evolution" : ""}`}
                      key={card}
                      onClick={() => {
                        arena.current?.apply(card);
                        setView("battle");
                      }}
                    >
                      <span className="choice-icon">
                        <Icon />
                      </span>
                      <div className="choice-copy">
                        {isEvo && <em className="evo-badge">{t.evoBadge}</em>}
                        <strong>{t[card]}</strong>
                        <span>{t[`${card}Desc`]}</span>
                      </div>
                      <ArrowUpRight />
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                className="modal-secondary reroll-btn mt-4"
                disabled={rerollUsed || adPending}
                onClick={() =>
                  reward(() => {
                    setRerollUsed(true);
                    setCards((prev) =>
                      choices(
                        arena.current?.getExcludedUpgrades() ?? [],
                        arena.current?.getAvailableEvolutions() ?? [],
                        prev,
                      ),
                    );
                  })
                }
              >
                {rerollUsed ? (
                  <Check className="w-4 h-4 mr-1.5" />
                ) : (
                  <Video className="w-4 h-4 mr-1.5" />
                )}
                {rerollUsed ? t.rerollUsed : t.rerollCards}
              </Button>
            </section>
          </div>
        )}
        {view === "pause" && !ad && (
          <div className="modal-backdrop">
            <section className="game-modal" role="dialog" aria-modal="true" aria-label={t.pause}>
              <div className="modal-emblem">
                <Pause />
              </div>
              <h2>{t.pause}</h2>
              <p>
                {activeMode === "endless" ? t.endlessTitle : activeChapterText.name} / {t.wave}{" "}
                {stats.wave}
              </p>
              <div className="flex justify-center gap-2 mb-5">
                <PauseQuickControls />
              </div>
              <Button className="modal-primary" onClick={resume}>
                <Play />
                {t.resume}
              </Button>
              <Button
                variant="ghost"
                className="modal-secondary"
                onClick={() => {
                  clearRadio();
                  audio.current?.resume();
                  recordSessionQuests(stats, activeMode);
                  setView("over");
                }}
              >
                {t.abandon}
              </Button>
            </section>
          </div>
        )}
        {view === "revive" && !ad && (
          <div className="modal-backdrop">
            <section className="game-modal" role="dialog" aria-modal="true" aria-label={t.chance}>
              <div className="modal-emblem">
                <RotateCcw />
              </div>
              <h2>{t.chance}</h2>
              <p>{t.reviveSub}</p>
              <div className="countdown">0{countdown}</div>
              <Button
                className="modal-primary"
                onClick={() =>
                  reward(() => {
                    revived.current = true;
                    arena.current?.revive();
                    setView("battle");
                  })
                }
              >
                <Video />
                {t.revive}
              </Button>
              <Button
                variant="ghost"
                className="modal-secondary"
                onClick={() => {
                  clearRadio();
                  recordSessionQuests(stats, activeMode);
                  setView("over");
                }}
              >
                {t.no}
              </Button>
            </section>
          </div>
        )}
        {view === "over" && !ad && (
          <div className="modal-backdrop">
            <section className="game-modal" role="dialog" aria-modal="true" aria-label={t.over}>
              <div className="modal-emblem">
                <Skull />
              </div>
              <div className="eyebrow justify-center mb-3">
                {activeMode === "endless"
                  ? t.endlessTitle
                  : `${activeChapterText.name} · ${t.difficulties[activeDifficulty]}`}
              </div>
              <h2>{t.over}</h2>
              <div className="run-results">
                <div>
                  <span className="small-label">{t.survived}</span>
                  <strong className="result-number">{formatTime(stats.time)}</strong>
                </div>
                <div>
                  <span className="small-label">{t.kills}</span>
                  <strong className="result-number">{stats.kills}</strong>
                </div>
                <div>
                  <span className="small-label">{t.wave}</span>
                  <strong className="result-number">{stats.wave}</strong>
                </div>
                <div>
                  <span className="small-label">{t.earned}</span>
                  <strong className="result-number gold">
                    {(stats.gold * (doubled ? 2 : 1)).toLocaleString(save.language)}
                  </strong>
                </div>
              </div>
              <Button
                className="modal-primary"
                disabled={doubled}
                onClick={() => reward(() => setDoubled(true))}
              >
                <Video />
                {t.double}
                {doubled ? " ✓" : ` / ${t.watch}`}
              </Button>
              <Button variant="ghost" className="modal-secondary" onClick={collect}>
                <Coins />
                {t.collect}
              </Button>
            </section>
          </div>
        )}
        {view === "victory" && !ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.chapterVictory}
            >
              <div className="modal-emblem victory-emblem">
                <Trophy />
              </div>
              <div className="eyebrow justify-center mb-3">
                {activeChapterText.name} · {t.difficulties[activeDifficulty]}
              </div>
              <h2>{t.chapterVictory}</h2>
              <p className="mb-0">{t.victorySub}</p>
              <div className="victory-unlock">
                <Check className="w-3 h-3" />
                {activeChapter < TOTAL_CHAPTERS ? t.nextUnlocked : t.campaignComplete}
              </div>
              <div className="run-results">
                <div>
                  <span className="small-label">{t.survived}</span>
                  <strong className="result-number">{formatTime(stats.time)}</strong>
                </div>
                <div>
                  <span className="small-label">{t.kills}</span>
                  <strong className="result-number">{stats.kills}</strong>
                </div>
                <div>
                  <span className="small-label">{t.chapterBonus}</span>
                  <strong className="result-number gold">
                    +{victoryBonus.toLocaleString(save.language)}
                  </strong>
                </div>
                <div>
                  <span className="small-label">{t.earned}</span>
                  <strong className="result-number gold">
                    {victoryTotalGold.toLocaleString(save.language)}
                  </strong>
                </div>
              </div>
              <Button
                className="modal-primary"
                disabled={doubled}
                onClick={() => reward(() => setDoubled(true))}
              >
                <Video />
                {t.doubleReward}
                {doubled ? " ✓" : ""}
              </Button>
              <Button variant="ghost" className="modal-secondary" onClick={collectVictory}>
                <Coins />
                {t.collect}
              </Button>
            </section>
          </div>
        )}
        {ad && (
          <div className="modal-backdrop">
            <section
              className="game-modal"
              role="dialog"
              aria-modal="true"
              aria-label={t.simulation}
            >
              <div className="ad-emblem">
                <Gift />
              </div>
              <h2>{t.simulation}</h2>
              <Meter value={adProgress} max={1} className="ad-progress" />
              <span className="ad-caption">
                {Math.round(adProgress * 100)}% / {AD_SECONDS}s
              </span>
            </section>
          </div>
        )}
        {adNotice && (
          <div className="ad-notice" role="status" aria-live="polite">
            {adNotice}
          </div>
        )}
      </div>
    </main>
  );
}
