import { GameLoop, init } from "kontra";
import { GameAudio } from "./audio";
import { hapticsService } from "./haptics";
import {
  BASE_DASH_COOLDOWN,
  DIFFICULTIES,
  KNIGHT_CLASSES,
  WAVE_DURATION_SECONDS,
  addedProjectile,
  attackDamageMultiplier,
  chapterGoldDropMultiplier,
  damageReductionFraction,
  dashCooldownSeconds,
  getBiomeForChapter,
  getChapterConfig,
  getChapterWaves,
  goldBonusMultiplier,
  isActFinalChapter,
  isFinalBossWave,
  isMiniBossWave,
  magnetRangeForLevel,
  orbitalDamageMultiplier,
  pyroBurnDamageMultiplier,
  pyroBurnDuration,
  reviveHealth,
  sentinelFireRateMultiplier,
  spectreCritBonus,
  spectreCritMultiplierBonus,
  startingHealth,
  titanBlastRadius,
  titanExplosionDamageMultiplier,
  upgradedFireRate,
  valkyrieChainDamageMultiplier,
  valkyrieChainTargets,
  valkyrieSpeedMultiplier,
  vanguardCloseDamageMultiplier,
  vanguardKillHealAmount,
  xpBonusMultiplier,
  type BiomeId,
  type ChapterId,
  type Difficulty,
  type GameMode,
  type KnightClass,
  type Save,
  type Upgrade,
} from "./rules";

export interface SupplyArrow {
  xPct: number;
  yPct: number;
  angle: number;
}

export type SupplyNotice = "incoming" | "heal" | "gold" | "overdrive" | "magnet";

export interface Stats {
  hp: number;
  maxHp: number;
  xp: number;
  xpMax: number;
  level: number;
  wave: number;
  kills: number;
  bossKills: number;
  gold: number;
  time: number;
  bossHp: number;
  bossMax: number;
  bossKind: "mini" | "final" | "endless" | null;
  warning: boolean;
  warningKind: "mini" | "final" | "act" | "endless" | null;
  slowed: boolean;
  overdriveTimer: number;
  magnetTimer: number;
  orbitalActive: boolean;
  orbitalTimer: number;
  droneActive: boolean;
  droneTimer: number;
  dashCooldown: number;
  dashMaxCooldown: number;
  dashActive: boolean;
  hasMoved: boolean;
  supplyNotice: SupplyNotice | null;
  supplyArrow: SupplyArrow | null;
}

export type EnemyTrait = "standard" | "fire" | "ice" | "acid" | "crimson";
export type MiniBossArchetype = "aegis" | "creeper" | "drone" | "acid" | "stalker";

export function miniBossArchetypeForTrait(trait: EnemyTrait): MiniBossArchetype {
  if (trait === "fire") return "creeper";
  if (trait === "ice") return "drone";
  if (trait === "acid") return "acid";
  if (trait === "crimson") return "stalker";
  return "aegis";
}

export function actBossPhaseForRatio(hpRatio: number): 1 | 2 | 3 | 4 {
  if (hpRatio <= 0.25) return 4;
  if (hpRatio <= 0.5) return 3;
  if (hpRatio <= 0.75) return 2;
  return 1;
}

type EnemyKind = "swarm" | "brute" | "drone" | "creeper" | "aegis" | "stalker" | "boss";
type BulletStyle =
  | "plasma"
  | "shotgun"
  | "laser"
  | "flame"
  | "lightning"
  | "rocket"
  | "hostile"
  | "fire"
  | "ice"
  | "acid";

interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
}

interface BossLaserState {
  phase: "aim" | "fire";
  angle: number;
  timer: number;
  sweepDir: 1 | -1;
}

interface BossChargeState {
  phase: "aim" | "dash";
  timer: number;
  angle: number;
  tx: number;
  ty: number;
}

interface BossCryoBeamState {
  phase: "aim" | "fire";
  baseAngle: number;
  timer: number;
  angles: number[];
}

interface StalkerState {
  phase: "aim" | "lunge";
  timer: number;
  angle: number;
  tx: number;
  ty: number;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  max: number;
  kind: EnemyKind;
  isFinal?: boolean;
  isActBoss?: boolean;
  miniArchetype?: MiniBossArchetype;
  elite?: boolean;
  trait?: EnemyTrait;
  r: number;
  timer: number;
  angle: number;
  flash: number;
  shieldFlash?: number;
  freeze?: number;
  stormSlow?: number;
  burnTimer?: number;
  burnDps?: number;
  burnTick?: number;
  fuse?: number;
  detonated?: boolean;
  aoeTimer?: number;
  laserTimer?: number;
  laserState?: BossLaserState | undefined;
  chargeTimer?: number;
  chargeState?: BossChargeState | undefined;
  spiralTimer?: number;
  spiralActive?: number;
  spiralTick?: number;
  spiralAngle?: number;
  lavaTimer?: number;
  cryoTimer?: number;
  cryoBeams?: BossCryoBeamState | undefined;
  sporeTimer?: number;
  miniSkillTimer?: number;
  miniFuse?: number;
  hivePhase?: 1 | 2 | 3 | 4;
  enraged?: boolean;
  enrageFxTimer?: number;
  stalkerTimer?: number;
  stalkerState?: StalkerState | undefined;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hostile: boolean;
  style: BulletStyle;
  damage: number;
  slow?: boolean;
  piercing?: boolean;
  guaranteedCrit?: boolean;
  isWeapon?: boolean;
  hit: Set<number>;
}

interface HazardPuddle {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  kind?: "acid" | "lava";
}

interface CryoTrap {
  x: number;
  y: number;
  r: number;
  elapsed: number;
  delay: number;
  damage: number;
}

interface SporePod {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  timer: number;
  maxTimer: number;
}

interface TelegraphZone {
  x: number;
  y: number;
  r: number;
  elapsed: number;
  delay: number;
  damage: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

interface SupplyPod {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  dropTimer: number;
  life: number;
}

interface WingmanDrone {
  x: number;
  y: number;
  aim: number;
  fire: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

interface Loot {
  x: number;
  y: number;
  gold: boolean;
  amount: number;
}

interface FloatText {
  x: number;
  y: number;
  text: string;
  life: number;
  crit: boolean;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

export const ARENA_WIDTH = 720;
export const ARENA_HEIGHT = 1100;
export const MAX_DEVICE_PIXEL_RATIO = 1.5;
export const DASH_COOLDOWN_SECONDS = BASE_DASH_COOLDOWN;
export const DASH_DURATION_SECONDS = 0.2;
export const DASH_INVULN_SECONDS = 0.4;
export const MAX_PARTICLES = 100;
export const MAX_FLOAT_TEXTS = 24;
export const MAX_LOOT = 150;

function compactInPlace<T>(items: T[], keep: (item: T) => boolean) {
  let write = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    if (keep(item)) items[write++] = item;
  }
  items.length = write;
}

export function pointToSegmentDistance(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function isFrontShieldHit(
  enemyFacingAngle: number,
  bulletIncomingFromAngle: number,
): boolean {
  const diff = Math.abs(
    Math.atan2(
      Math.sin(bulletIncomingFromAngle - enemyFacingAngle),
      Math.cos(bulletIncomingFromAngle - enemyFacingAngle),
    ),
  );
  return diff < 1.05;
}

export function orbitalCountForLevel(level: number): number {
  return level <= 0 ? 0 : Math.min(4, level + 1);
}

export function orbitalCycleForLevel(level: number): { active: number; cooldown: number } {
  if (level <= 0) return { active: 0, cooldown: 0 };
  if (level === 1) return { active: 12, cooldown: 9 };
  if (level === 2) return { active: 14, cooldown: 8 };
  return { active: 16, cooldown: 7 };
}

export function droneCycleForLevel(level: number): { active: number; cooldown: number } {
  if (level <= 0) return { active: 0, cooldown: 0 };
  if (level === 1) return { active: 13, cooldown: 9 };
  return { active: 16, cooldown: 7.5 };
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Arena {
  stats: Stats;
  paused = false;
  private dead = false;
  private won = false;
  private victoryDelay = 0;
  private loop: ReturnType<typeof GameLoop>;
  private ctx: CanvasRenderingContext2D;
  private width = 420;
  private height = 746;
  private scale = 1;
  private player = { x: 360, y: 560, aim: -Math.PI / 2, step: 0, hurt: 0 };
  private enemies: Enemy[] = [];
  private bullets: Bullet[] = [];
  private puddles: HazardPuddle[] = [];
  private particlePool: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    max: 1,
    color: "",
    size: 1,
  }));
  private particleCount = 0;
  private particleOverwriteIdx = 0;
  private loot: Loot[] = [];
  private textPool: FloatText[] = Array.from({ length: MAX_FLOAT_TEXTS }, () => ({
    x: 0,
    y: 0,
    text: "",
    life: 0,
    crit: false,
  }));
  private textCount = 0;
  private textOverwriteIdx = 0;
  private keys = new Set<string>();
  private joy: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  private observer: ResizeObserver;
  private palette: Record<string, string> = {};
  private time = 0;
  private fire = 0;
  private spawn = 0;
  private report = 0;
  private nextWave = WAVE_DURATION_SECONDS;
  private warningTimer = 0;
  private slowTimer = 0;
  private acidTick = 0;
  private nextId = 0;
  private projectiles: number;
  private rate: number;
  private speed: number;
  private aura = 0;
  private piercing: boolean;
  private critChance = 0.12;
  private critMult = 2;
  private regenRate = 0;
  private damageBonus = 1;
  private damageReduction = 0;
  private dashMaxCooldown = DASH_COOLDOWN_SECONDS;
  private xpMult = 1;
  private xpExact = 0;
  private closeDmgMult = 1;
  private killHeal = 0;
  private pyroBurnMult = 1;
  private pyroBurnDur = 2.4;
  private valkyrieChainMax = 3;
  private valkyrieArcMult = 1;
  private titanBlastMult = 1;
  private titanRadius = 112;
  private lightningArcs: LightningArc[] = [];
  private shake = 0;
  private camera = { x: 0, y: 0 };
  private floor: HTMLCanvasElement;
  private vignetteCanvas: HTMLCanvasElement | null = null;
  private accentGlowSprite: HTMLCanvasElement | null = null;
  private hiveCoreGlowSprite: HTMLCanvasElement | null = null;
  private mistSprite: HTMLCanvasElement | null = null;
  private shadowSprite: HTMLCanvasElement | null = null;
  private xpGemSprite: HTMLCanvasElement | null = null;
  private goldCoinSprite: HTMLCanvasElement | null = null;
  private beacons: Array<{ x: number; y: number; phase: number }> = [];
  private pulsePaths: Path2D[] = [];
  private motes: AmbientMote[] = [];
  private chapterCfg;
  private diffCfg;
  private classCfg;
  private biome: BiomeId;
  private totalWaves: number;
  private isActFinal: boolean;
  private endlessTraitCycle = 0;

  // Active abilities, evolutions, dash, events & game feel state
  private orbitalLevel = 0;
  private orbitalActive = false;
  private orbitalTimer = 0;
  private orbitalAngle = 0;
  private orbHitCooldown = new Map<number, number>();
  private droneLevel = 0;
  private droneActive = false;
  private droneTimer = 0;
  private wingmen: WingmanDrone[] = [];
  private novaLevel = 0;
  private novaTimer = 0;
  private critTaken = false;
  private evoStorm = false;
  private evoGlacial = false;
  private evoSniper = false;
  private dashTimer = 0;
  private dashInvuln = 0;
  private dashCooldown = 0;
  private dashAngle = -Math.PI / 2;
  private lastMoveAngle = -Math.PI / 2;
  private dashTrail: Array<{ x: number; y: number; aim: number; life: number; maxLife: number }> =
    [];
  private shockwaves: ShockwaveRing[] = [];
  private telegraphs: TelegraphZone[] = [];
  private cryoTraps: CryoTrap[] = [];
  private sporePods: SporePod[] = [];
  private supplyPod: SupplyPod | null = null;
  private supplyNoticeTimer = 0;
  private overdriveTimer = 0;
  private magnetTimer = 0;
  private slowMoTimer = 0;
  private lastCritSound = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private save: Save,
    private chapter: ChapterId,
    private difficulty: Difficulty,
    private mode: GameMode,
    private knightClass: KnightClass,
    private floorTag: string,
    private audio: GameAudio,
    private onStats: (s: Stats) => void,
    private onLevel: () => void,
    private onDeath: () => void,
    private onVictory: () => void,
    private onRadio: (kind: "wave1" | "wave10") => void,
  ) {
    const { context } = init(canvas);
    this.ctx = context;
    this.chapterCfg = getChapterConfig(chapter);
    this.biome = getBiomeForChapter(chapter);
    this.totalWaves = getChapterWaves(chapter);
    this.isActFinal = isActFinalChapter(chapter);
    this.diffCfg = DIFFICULTIES[difficulty];
    this.classCfg = KNIGHT_CLASSES[knightClass];

    const masteryLevel = save.classMastery?.[knightClass] ?? 1;
    this.projectiles = this.classCfg.baseProjectiles;
    this.rate =
      this.classCfg.fireRateMult *
      (knightClass === "sentinel" ? sentinelFireRateMultiplier(masteryLevel) : 1);
    this.speed =
      this.classCfg.speedMult *
      (knightClass === "valkyrie" ? valkyrieSpeedMultiplier(masteryLevel) : 1);
    this.piercing = this.classCfg.piercing;
    this.critChance = 0.12 + (knightClass === "spectre" ? spectreCritBonus(masteryLevel) : 0);
    this.critMult = 2 + (knightClass === "spectre" ? spectreCritMultiplierBonus(masteryLevel) : 0);
    this.damageReduction = damageReductionFraction(save.meta.health, knightClass, masteryLevel);
    this.dashMaxCooldown = dashCooldownSeconds(save.meta.magnet);
    this.xpMult = xpBonusMultiplier(save.meta.magnet);
    this.closeDmgMult =
      knightClass === "vanguard" ? vanguardCloseDamageMultiplier(masteryLevel) : 1;
    this.killHeal = knightClass === "vanguard" ? vanguardKillHealAmount(masteryLevel) : 0;
    this.pyroBurnMult = knightClass === "pyro" ? pyroBurnDamageMultiplier(masteryLevel) : 1;
    this.pyroBurnDur = knightClass === "pyro" ? pyroBurnDuration(masteryLevel) : 2.4;
    this.valkyrieChainMax = knightClass === "valkyrie" ? valkyrieChainTargets(masteryLevel) : 3;
    this.valkyrieArcMult =
      knightClass === "valkyrie" ? valkyrieChainDamageMultiplier(masteryLevel) : 1;
    this.titanBlastMult =
      knightClass === "titan" ? titanExplosionDamageMultiplier(masteryLevel) : 1;
    this.titanRadius = knightClass === "titan" ? titanBlastRadius(masteryLevel) : 112;

    const maxHp = startingHealth(save.meta.health, knightClass);
    this.stats = {
      hp: maxHp,
      maxHp,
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
      dashMaxCooldown: this.dashMaxCooldown,
      dashActive: false,
      hasMoved: false,
      supplyNotice: null,
      supplyArrow: null,
    };
    const style = getComputedStyle(canvas);
    for (const name of [
      "deck",
      "deck-line",
      "floor-accent",
      "metal",
      "metal-light",
      "metal-dark",
      "energy",
      "energy-soft",
      "danger",
      "gold",
      "ice",
      "ink",
      "text",
      "magma",
      "toxic",
      "crimson",
      "violet",
    ])
      this.palette[name] = style.getPropertyValue("--game-" + name).trim();
    this.floor = document.createElement("canvas");
    this.floor.width = ARENA_WIDTH;
    this.floor.height = ARENA_HEIGHT;
    this.initCachedSprites();
    this.paintFloor();
    this.initAmbientMotes();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    canvas.addEventListener("pointerdown", this.down);
    canvas.addEventListener("pointermove", this.move);
    canvas.addEventListener("pointerup", this.up);
    canvas.addEventListener("pointercancel", this.up);
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("blur", this.blur);
    this.loop = GameLoop({
      update: (dt) => this.update(dt),
      render: () => this.render(),
      clearCanvas: false,
      blur: true,
    });
    this.loop.start();
    this.audio.startPulse();
    this.onStats({ ...this.stats });
    this.onRadio("wave1");
  }

  private c(name: string) {
    return this.palette[name] || this.palette["energy"] || "#4ade80";
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = 420;
    this.height = (this.width * rect.height) / Math.max(1, rect.width);
    this.scale = Math.min(MAX_DEVICE_PIXEL_RATIO, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.width * this.scale);
    this.canvas.height = Math.round(this.height * this.scale);
    this.rebuildVignette();
  }

  private rebuildVignette() {
    const vw = Math.max(1, Math.ceil(this.width));
    const vh = Math.max(1, Math.ceil(this.height));
    const canvas = this.vignetteCanvas ?? document.createElement("canvas");
    canvas.width = vw;
    canvas.height = vh;
    const vctx = canvas.getContext("2d");
    if (vctx) {
      vctx.clearRect(0, 0, vw, vh);
      const grad = vctx.createRadialGradient(vw / 2, vh / 2, vw * 0.15, vw / 2, vh / 2, vh * 0.65);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(1, this.c("ink"));
      vctx.fillStyle = grad;
      vctx.fillRect(0, 0, vw, vh);
    }
    this.vignetteCanvas = canvas;
  }

  private coords(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * this.width) / r.width,
      y: ((e.clientY - r.top) * this.height) / r.height,
    };
  }

  private down = (e: PointerEvent) => {
    if (this.joy || this.paused) return;
    if (!this.stats.hasMoved) this.stats.hasMoved = true;
    this.canvas.setPointerCapture(e.pointerId);
    const p = this.coords(e);
    this.joy = { id: e.pointerId, ...p, dx: 0, dy: 0 };
  };

  private move = (e: PointerEvent) => {
    if (this.joy?.id !== e.pointerId) return;
    if (!this.stats.hasMoved) this.stats.hasMoved = true;
    const p = this.coords(e);
    const dx = p.x - this.joy.x;
    const dy = p.y - this.joy.y;
    const d = Math.hypot(dx, dy);
    const limit = Math.max(1, d / 42);
    this.joy.dx = dx / limit;
    this.joy.dy = dy / limit;
  };

  private up = (e: PointerEvent) => {
    if (this.joy?.id === e.pointerId) this.joy = null;
  };

  private keyDown = (e: KeyboardEvent) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key))
      e.preventDefault();
    if (e.key === " " || e.key === "Shift") {
      this.triggerDash();
    }
    this.keys.add(e.key.toLowerCase());
  };

  private keyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  private blur = () => {
    this.keys.clear();
    this.joy = null;
  };

  setPaused(value: boolean) {
    this.paused = value;
    this.audio.setPulsePaused(value);
    this.joy = null;
    this.keys.clear();
  }

  private currentMoveInput(): { dx: number; dy: number } {
    let dx =
      (this.keys.has("d") || this.keys.has("arrowright") ? 1 : 0) -
      (this.keys.has("a") || this.keys.has("arrowleft") ? 1 : 0);
    let dy =
      (this.keys.has("s") || this.keys.has("arrowdown") ? 1 : 0) -
      (this.keys.has("w") || this.keys.has("arrowup") ? 1 : 0);
    if (this.joy) {
      dx = this.joy.dx / 42;
      dy = this.joy.dy / 42;
    }
    return { dx, dy };
  }

  triggerDash(): boolean {
    if (this.paused || this.dead || this.won || this.victoryDelay > 0 || this.dashCooldown > 0) {
      return false;
    }
    const { dx, dy } = this.currentMoveInput();
    this.dashAngle = Math.hypot(dx, dy) > 0.12 ? Math.atan2(dy, dx) : this.player.aim;
    this.dashTimer = DASH_DURATION_SECONDS;
    this.dashInvuln = DASH_INVULN_SECONDS;
    this.dashCooldown = this.dashMaxCooldown;
    this.stats.dashCooldown = this.dashMaxCooldown;
    this.stats.dashActive = true;
    this.audio.play("dash");
    void hapticsService.impact("LIGHT");
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      r: 8,
      maxR: 64,
      life: 0.25,
      maxLife: 0.25,
      color: this.c("energy"),
      width: 3,
    });
    this.directionalBurst(
      this.player.x,
      this.player.y,
      this.dashAngle + Math.PI,
      this.c("energy"),
      14,
      0.85,
    );
    this.onStats({ ...this.stats });
    return true;
  }

  getExcludedUpgrades(): Upgrade[] {
    const excluded: Upgrade[] = [];
    if (this.piercing) excluded.push("pierce");
    if (this.orbitalLevel >= 3) excluded.push("orbital");
    if (this.droneLevel >= 2) excluded.push("drone");
    if (this.novaLevel >= 3) excluded.push("nova");
    if (this.evoStorm) excluded.push("evoStorm");
    if (this.evoGlacial) excluded.push("evoGlacial");
    if (this.evoSniper) excluded.push("evoSniper");
    return excluded;
  }

  getAvailableEvolutions(): Upgrade[] {
    const ready: Upgrade[] = [];
    if (!this.evoStorm && this.orbitalLevel > 0 && this.aura > 0) ready.push("evoStorm");
    if (!this.evoGlacial && this.novaLevel > 0 && this.piercing) ready.push("evoGlacial");
    if (!this.evoSniper && this.droneLevel > 0 && this.critTaken) ready.push("evoSniper");
    return ready;
  }

  apply(upgrade: Upgrade) {
    if (upgrade === "projectile") {
      this.projectiles =
        this.knightClass === "vanguard" ? this.projectiles + 2 : addedProjectile(this.projectiles);
    }
    if (upgrade === "rate") this.rate = upgradedFireRate(this.rate);
    if (upgrade === "speed") this.speed *= 1.15;
    if (upgrade === "aura") this.aura++;
    if (upgrade === "pierce") this.piercing = true;
    if (upgrade === "crit") {
      this.critTaken = true;
      this.critChance = Math.min(0.85, this.critChance + 0.15);
    }
    if (upgrade === "regen") this.regenRate += 2;
    if (upgrade === "damage") this.damageBonus += 0.25;
    if (upgrade === "heal") {
      this.stats.maxHp += 25;
      this.stats.hp = this.stats.maxHp;
    }
    if (upgrade === "orbital") {
      this.orbitalLevel = Math.min(3, this.orbitalLevel + 1);
      this.orbitalActive = true;
      this.orbitalTimer = orbitalCycleForLevel(this.orbitalLevel).active;
      this.stats.orbitalActive = true;
      this.stats.orbitalTimer = this.orbitalTimer;
    }
    if (upgrade === "drone") {
      this.droneLevel = Math.min(2, this.droneLevel + 1);
      this.droneActive = true;
      this.droneTimer = droneCycleForLevel(this.droneLevel).active;
      this.stats.droneActive = true;
      this.stats.droneTimer = this.droneTimer;
      while (this.wingmen.length < this.droneLevel) {
        const side = this.wingmen.length === 0 ? -1 : 1;
        this.wingmen.push({
          x: this.player.x + side * 34,
          y: this.player.y - 24,
          aim: this.player.aim,
          fire: 0.2,
        });
      }
    }
    if (upgrade === "nova") {
      this.novaLevel = Math.min(3, this.novaLevel + 1);
      this.novaTimer = 0.25;
    }
    if (upgrade === "evoStorm") {
      this.evoStorm = true;
      this.orbitalActive = true;
      this.orbitalTimer = orbitalCycleForLevel(this.orbitalLevel).active;
      this.stats.orbitalActive = true;
      this.stats.orbitalTimer = this.orbitalTimer;
    }
    if (upgrade === "evoGlacial") {
      this.evoGlacial = true;
      this.novaTimer = Math.min(this.novaTimer, 0.35);
    }
    if (upgrade === "evoSniper") {
      this.evoSniper = true;
      this.droneActive = true;
      this.droneTimer = droneCycleForLevel(this.droneLevel).active;
      this.stats.droneActive = true;
      this.stats.droneTimer = this.droneTimer;
    }
    this.setPaused(false);
    this.audio.play("level");
    this.onStats({ ...this.stats });
  }

  revive() {
    this.dead = false;
    this.slowTimer = 0;
    this.stats.slowed = false;
    this.puddles = [];
    this.telegraphs = [];
    this.cryoTraps = [];
    this.sporePods = [];
    this.bullets = [];
    const activeFinal = this.enemies.find((e) => e.isFinal);
    if (activeFinal) {
      activeFinal.laserState = undefined;
      activeFinal.chargeState = undefined;
      activeFinal.cryoBeams = undefined;
      const dx = activeFinal.x - this.player.x;
      const dy = activeFinal.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 220) {
        const a = Math.atan2(dy || 1, dx || 1);
        activeFinal.x = Math.max(80, Math.min(640, this.player.x + Math.cos(a) * 260));
        activeFinal.y = Math.max(80, Math.min(1020, this.player.y + Math.sin(a) * 260));
      }
      this.enemies = [activeFinal];
      this.stats.bossHp = activeFinal.hp;
      this.stats.bossMax = activeFinal.max;
      this.stats.bossKind = "final";
    } else {
      this.enemies = [];
      this.stats.bossHp = 0;
      this.stats.bossMax = 0;
      this.stats.bossKind = null;
    }
    this.stats.hp = reviveHealth(this.stats.maxHp);
    this.player.hurt = 3;
    this.setPaused(false);
    this.burst(this.player.x, this.player.y, this.c("energy"), 40);
    this.onStats({ ...this.stats });
  }

  dispose() {
    this.audio.stopPulse();
    this.loop.stop();
    this.observer.disconnect();
    this.canvas.removeEventListener("pointerdown", this.down);
    this.canvas.removeEventListener("pointermove", this.move);
    this.canvas.removeEventListener("pointerup", this.up);
    this.canvas.removeEventListener("pointercancel", this.up);
    window.removeEventListener("keydown", this.keyDown);
    window.removeEventListener("keyup", this.keyUp);
    window.removeEventListener("blur", this.blur);
  }

  private effectiveTrait(e?: Enemy): "standard" | "fire" | "ice" | "acid" | "crimson" {
    if (e?.trait) return e.trait;
    if (this.mode === "endless") {
      const traits = ["standard", "fire", "ice", "acid", "crimson"] as const;
      return traits[this.endlessTraitCycle % traits.length] ?? "crimson";
    }
    if (this.biome === 2) return "fire";
    if (this.biome === 3) return "ice";
    if (this.biome === 4) return "acid";
    if (this.biome === 5) return "crimson";
    return "standard";
  }

  private addEnemy(kind?: EnemyKind, isFinal = false) {
    const angle = Math.random() * Math.PI * 2;
    const p = this.player;
    const trait = this.effectiveTrait();
    const isActBoss = isFinal && this.mode === "campaign" && this.isActFinal;
    const ch3Plus = this.biome >= 3 || (this.mode === "endless" && this.stats.wave >= 4);
    const droneBias = trait === "ice" ? 0.28 : 0.2;
    const roll = Math.random();
    const type: EnemyKind =
      kind ??
      (this.stats.wave > 1 && roll < droneBias
        ? "drone"
        : this.stats.wave > 1 && roll < droneBias + 0.14
          ? "creeper"
          : ch3Plus && roll < droneBias + 0.27
            ? "stalker"
            : ch3Plus && roll < droneBias + 0.39
              ? "aegis"
              : roll < droneBias + 0.54
                ? "brute"
                : "swarm");
    const r =
      type === "boss"
        ? isActBoss
          ? 58
          : isFinal
            ? 50
            : 44
        : type === "aegis"
          ? 24
          : type === "brute"
            ? 23
            : type === "drone"
              ? 17
              : type === "stalker"
                ? 16
                : type === "creeper"
                  ? 15
                  : 14;
    const baseHp =
      type === "boss"
        ? isActBoss
          ? 1450
          : isFinal
            ? 980
            : 680
        : type === "aegis"
          ? 112
          : type === "brute"
            ? 92
            : type === "drone"
              ? 42
              : type === "stalker"
                ? 40
                : type === "creeper"
                  ? 28
                  : 23;
    const hpScale = this.mode === "endless" ? 1.15 : this.chapterCfg.hpScale;
    const waveScale = 1 + this.stats.wave * (this.mode === "endless" ? 0.16 : 0.13);
    const hp = baseHp * hpScale * this.diffCfg.enemyScale * waveScale;
    const spawnX = Math.max(r + 14, Math.min(706 - r, p.x + Math.cos(angle) * 300));
    const spawnY = Math.max(r + 14, Math.min(1086 - r, p.y + Math.sin(angle) * 400));
    const enemy: Enemy = {
      id: this.nextId++,
      x: spawnX,
      y: spawnY,
      hp,
      max: hp,
      kind: type,
      isFinal,
      isActBoss,
      elite: this.mode === "endless" ? type === "boss" || this.stats.wave >= 10 : this.biome === 5,
      trait,
      r,
      timer: Math.random() * 1.8,
      angle: Math.atan2(p.y - spawnY, p.x - spawnX),
      flash: 0,
    };
    if (type === "boss") {
      enemy.aoeTimer = isFinal ? 3.2 : 4.2;
      if (!isFinal) {
        enemy.miniArchetype = miniBossArchetypeForTrait(trait);
        enemy.miniSkillTimer = 2.6;
      }
      if (isActBoss) {
        enemy.laserTimer = 5.5;
        enemy.chargeTimer = 3.2;
        enemy.spiralTimer = 2.5;
        enemy.spiralAngle = 0;
        enemy.lavaTimer = 2.8;
        enemy.cryoTimer = 3.0;
        enemy.sporeTimer = 2.6;
        enemy.hivePhase = 1;
      }
    }
    if (type === "stalker") {
      enemy.stalkerTimer = 1.4 + Math.random() * 1.4;
    }
    this.enemies.push(enemy);
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    color: string,
    size: number,
  ) {
    let slot: Particle;
    if (this.particleCount < MAX_PARTICLES) {
      slot = this.particlePool[this.particleCount++]!;
    } else {
      slot = this.particlePool[this.particleOverwriteIdx]!;
      this.particleOverwriteIdx = (this.particleOverwriteIdx + 1) % MAX_PARTICLES;
    }
    slot.x = x;
    slot.y = y;
    slot.vx = vx;
    slot.vy = vy;
    slot.life = life;
    slot.max = life;
    slot.color = color;
    slot.size = size;
  }

  private spawnText(x: number, y: number, text: string, life: number, crit: boolean) {
    let slot: FloatText;
    if (this.textCount < MAX_FLOAT_TEXTS) {
      slot = this.textPool[this.textCount++]!;
    } else {
      slot = this.textPool[this.textOverwriteIdx]!;
      this.textOverwriteIdx = (this.textOverwriteIdx + 1) % MAX_FLOAT_TEXTS;
    }
    slot.x = x;
    slot.y = y;
    slot.text = text;
    slot.life = life;
    slot.crit = crit;
  }

  private updateParticles(dt: number) {
    for (let i = 0; i < this.particleCount;) {
      const particle = this.particlePool[i]!;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
      if (particle.life <= 0) {
        const lastIdx = --this.particleCount;
        if (i !== lastIdx) {
          this.particlePool[i] = this.particlePool[lastIdx]!;
          this.particlePool[lastIdx] = particle;
        }
      } else {
        i++;
      }
    }
    if (this.particleOverwriteIdx >= this.particleCount) {
      this.particleOverwriteIdx = 0;
    }
  }

  private updateTexts(dt: number) {
    for (let i = 0; i < this.textCount;) {
      const t = this.textPool[i]!;
      t.y -= dt * 26;
      t.life -= dt;
      if (t.life <= 0) {
        const lastIdx = --this.textCount;
        if (i !== lastIdx) {
          this.textPool[i] = this.textPool[lastIdx]!;
          this.textPool[lastIdx] = t;
        }
      } else {
        i++;
      }
    }
    if (this.textOverwriteIdx >= this.textCount) {
      this.textOverwriteIdx = 0;
    }
  }

  private burst(x: number, y: number, color: string, count: number) {
    const budget = Math.min(count, MAX_PARTICLES);
    for (let i = 0; i < budget; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 30 + Math.random() * 120;
      const life = 0.2 + Math.random() * 0.5;
      this.spawnParticle(
        x,
        y,
        Math.cos(a) * v,
        Math.sin(a) * v,
        life,
        color,
        1 + Math.random() * 4,
      );
    }
  }

  private directionalBurst(
    x: number,
    y: number,
    dirAngle: number,
    color: string,
    count: number,
    spread = 0.65,
  ) {
    const budget = Math.min(count, MAX_PARTICLES);
    for (let i = 0; i < budget; i++) {
      const a = dirAngle + (Math.random() - 0.5) * spread * 2;
      const v = 95 + Math.random() * 145;
      const life = 0.16 + Math.random() * 0.28;
      this.spawnParticle(
        x,
        y,
        Math.cos(a) * v,
        Math.sin(a) * v,
        life,
        color,
        2 + Math.random() * 2.6,
      );
    }
  }

  private spawnPuddle(
    x: number,
    y: number,
    radius = 34,
    kind: "acid" | "lava" = "acid",
    duration = 5.5,
  ) {
    if (this.puddles.length >= 16) this.puddles.shift();
    this.puddles.push({
      x,
      y,
      r: radius,
      life: duration,
      maxLife: duration,
      kind,
    });
  }

  private spawnSporePod(originX: number, originY: number) {
    if (this.sporePods.length >= 4) return;
    const angle = Math.random() * Math.PI * 2;
    const dist = 110 + Math.random() * 110;
    const px = Math.max(70, Math.min(ARENA_WIDTH - 70, originX + Math.cos(angle) * dist));
    const py = Math.max(90, Math.min(ARENA_HEIGHT - 90, originY + Math.sin(angle) * dist));
    this.sporePods.push({
      x: px,
      y: py,
      hp: 4,
      maxHp: 4,
      timer: 3.0,
      maxTimer: 3.0,
    });
    this.burst(px, py, this.c("toxic"), 10);
  }

  private destroySporePod(pod: SporePod, hatched: boolean) {
    if (hatched) {
      this.audio.play("boom");
      this.burst(pod.x, pod.y, this.c("toxic"), 20);
      this.shockwaves.push({
        x: pod.x,
        y: pod.y,
        r: 8,
        maxR: 72,
        life: 0.3,
        maxLife: 0.3,
        color: this.c("toxic"),
        width: 3.5,
      });
      if (this.enemies.length < 70) {
        const trait = this.effectiveTrait();
        const hpScale = this.mode === "endless" ? 1.15 : this.chapterCfg.hpScale;
        const waveScale = 1 + this.stats.wave * (this.mode === "endless" ? 0.16 : 0.13);
        const kinds: EnemyKind[] = ["swarm", "creeper"];
        for (let k = 0; k < 2; k++) {
          const kind = kinds[k % kinds.length] ?? "swarm";
          const baseHp = kind === "creeper" ? 28 : 23;
          const hp = baseHp * hpScale * this.diffCfg.enemyScale * waveScale;
          const ox = Math.max(30, Math.min(ARENA_WIDTH - 30, pod.x + (k === 0 ? -16 : 16)));
          const oy = Math.max(40, Math.min(ARENA_HEIGHT - 40, pod.y));
          this.enemies.push({
            id: this.nextId++,
            x: ox,
            y: oy,
            hp,
            max: hp,
            kind,
            trait,
            r: kind === "creeper" ? 15 : 14,
            timer: 0,
            angle: Math.atan2(this.player.y - oy, this.player.x - ox),
            flash: 0,
          });
        }
      }
    } else {
      this.audio.play("coin");
      this.burst(pod.x, pod.y, this.c("energy"), 16);
      this.loot.push({ x: pod.x, y: pod.y, gold: false, amount: 2 });
      this.spawnText(
        pod.x,
        pod.y - 12,
        this.save.language === "tr" ? "İMHA!" : "CLEARED!",
        0.7,
        true,
      );
    }
  }

  private spawnSupplyPod() {
    if (this.supplyPod) return;
    let sx = 120 + Math.random() * (ARENA_WIDTH - 240);
    let sy = 150 + Math.random() * (ARENA_HEIGHT - 300);
    for (let tries = 0; tries < 6; tries++) {
      if (Math.hypot(sx - this.player.x, sy - this.player.y) > 190) break;
      sx = 120 + Math.random() * (ARENA_WIDTH - 240);
      sy = 150 + Math.random() * (ARENA_HEIGHT - 300);
    }
    this.supplyPod = {
      x: sx,
      y: sy,
      hp: 3,
      maxHp: 3,
      dropTimer: 0.85,
      life: 28,
    };
    this.stats.supplyNotice = "incoming";
    this.supplyNoticeTimer = 2.6;
    this.audio.play("supply", 0.85);
  }

  private openSupplyPod(pod: SupplyPod) {
    this.supplyPod = null;
    this.audio.play("supply");
    this.shake = Math.max(this.shake, 5);
    this.shockwaves.push({
      x: pod.x,
      y: pod.y,
      r: 10,
      maxR: 120,
      life: 0.4,
      maxLife: 0.4,
      color: this.c("gold"),
      width: 4,
    });
    this.burst(pod.x, pod.y, this.c("gold"), 26);

    const lowHp = this.stats.hp < this.stats.maxHp * 0.82;
    const roll = Math.random();
    if (lowHp && roll < 0.36) {
      this.stats.hp = this.stats.maxHp;
      this.stats.supplyNotice = "heal";
      this.supplyNoticeTimer = 2.6;
      this.burst(this.player.x, this.player.y, this.c("energy"), 20);
    } else if (roll < 0.64) {
      this.stats.supplyNotice = "gold";
      this.supplyNoticeTimer = 2.6;
      const coinAmount = Math.round(
        18 *
          chapterGoldDropMultiplier(this.chapter, this.mode, this.stats.wave) *
          goldBonusMultiplier(this.save.meta.gold) *
          this.diffCfg.goldScale,
      );
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        this.loot.push({
          x: pod.x + Math.cos(a) * 20,
          y: pod.y + Math.sin(a) * 20,
          gold: true,
          amount: coinAmount,
        });
      }
    } else if (roll < 0.84) {
      this.overdriveTimer = 8.0;
      this.stats.overdriveTimer = 8.0;
      this.stats.supplyNotice = "overdrive";
      this.supplyNoticeTimer = 2.6;
    } else {
      this.magnetTimer = 8.0;
      this.stats.magnetTimer = 8.0;
      this.stats.supplyNotice = "magnet";
      this.supplyNoticeTimer = 2.6;
    }
  }

  private detonateCreeper(e: Enemy, hurtPlayer: boolean) {
    if (e.detonated) return;
    e.detonated = true;
    e.hp = 0;
    const blastR = 88;
    this.audio.play("boom");
    this.shake = Math.max(this.shake, 7);
    this.burst(e.x, e.y, this.c("magma"), 26);
    this.shockwaves.push({
      x: e.x,
      y: e.y,
      r: 8,
      maxR: blastR,
      life: 0.32,
      maxLife: 0.32,
      color: this.c("magma"),
      width: 4,
    });
    if (hurtPlayer && Math.hypot(this.player.x - e.x, this.player.y - e.y) < 68) {
      this.hurt(20 * (0.75 + Math.min(2.4, this.diffCfg.enemyScale) * 0.25));
    }
    const blastDmg = 45 * (this.mode === "endless" ? 1.2 : this.chapterCfg.hpScale);
    for (const other of this.enemies) {
      if (other.id === e.id || other.hp <= 0) continue;
      if (Math.hypot(other.x - e.x, other.y - e.y) < blastR + other.r) {
        this.damageEnemy(other, blastDmg);
      }
    }
  }

  private enemyAccentColor(e: Enemy): string {
    if (e.kind === "creeper") return this.c("magma");
    if (e.kind === "aegis") return this.c("ice");
    if (e.kind === "stalker") return this.c("danger");
    const trait = this.effectiveTrait(e);
    if (trait === "fire") return this.c("magma");
    if (trait === "ice") return this.c("ice");
    if (trait === "acid") return this.c("toxic");
    if (trait === "crimson") return this.c("crimson");
    return this.c(e.kind === "brute" ? "magma" : e.kind === "drone" ? "ice" : "danger");
  }

  private damageEnemy(
    e: Enemy,
    damage: number,
    opts: {
      guaranteedCrit?: boolean;
      impactAngle?: number;
      skipDirectionalSpark?: boolean;
      isWeapon?: boolean;
    } = {},
  ) {
    const closeToPlayer =
      this.knightClass === "vanguard"
        ? Math.hypot(e.x - this.player.x, e.y - this.player.y) <= 220
        : false;
    const effectiveDamage =
      opts.isWeapon && closeToPlayer && this.closeDmgMult > 1 ? damage * this.closeDmgMult : damage;
    const crit = Boolean(opts.guaranteedCrit) || Math.random() < this.critChance;
    const value = Math.round(effectiveDamage * (crit ? this.critMult : 1));
    e.hp -= value;
    e.flash = 0.08;
    if (crit && this.time - this.lastCritSound > 0.065) {
      this.lastCritSound = this.time;
      this.audio.play("crit");
      this.shake = Math.max(this.shake, 1.8);
    }
    this.spawnText(e.x, e.y - 20, crit ? "CRIT " + value : "" + value, 0.65, crit);
    if (opts.impactAngle !== undefined && !opts.skipDirectionalSpark) {
      this.directionalBurst(
        e.x,
        e.y,
        opts.impactAngle,
        crit ? this.c("gold") : this.enemyAccentColor(e),
        crit ? 7 : 5,
      );
    } else {
      this.burst(e.x, e.y, crit ? this.c("gold") : this.enemyAccentColor(e), crit ? 5 : 3);
    }
    if (e.kind === "boss" && e.hp > 0) {
      const trait = this.effectiveTrait(e);
      if (e.isActBoss && trait === "crimson") {
        const nextPhase = actBossPhaseForRatio(e.hp / Math.max(1, e.max));
        const prevPhase = e.hivePhase ?? 1;
        if (nextPhase > prevPhase) {
          e.hivePhase = nextPhase;
          if (nextPhase >= 3) e.enraged = true;
          e.enrageFxTimer = 1.15;
          e.chargeState = undefined;
          e.cryoBeams = undefined;
          e.spiralActive = 0;
          const phaseColor =
            nextPhase === 2 ? this.c("magma") : nextPhase === 3 ? this.c("ice") : this.c("gold");
          const phaseLabel =
            this.save.language === "tr"
              ? nextPhase === 2
                ? "FAZ II: CEHENNEM!"
                : nextPhase === 3
                  ? "FAZ III: MUTLAK SIFIR!"
                  : "FINAL FAZ: OMEGA!"
              : nextPhase === 2
                ? "PHASE II: INFERNO!"
                : nextPhase === 3
                  ? "PHASE III: ZERO!"
                  : "FINAL PHASE: OMEGA!";
          this.shake = Math.max(this.shake, 13);
          this.audio.play("nova");
          void hapticsService.impact("HEAVY");
          this.shockwaves.push({
            x: e.x,
            y: e.y,
            r: 16,
            maxR: 260,
            life: 0.6,
            maxLife: 0.6,
            color: phaseColor,
            width: 7,
          });
          this.burst(e.x, e.y, phaseColor, 34);
          this.spawnText(e.x, e.y - e.r - 16, phaseLabel, 1.15, true);
        }
      } else if (!e.enraged && e.hp <= e.max * 0.5) {
        e.enraged = true;
        e.enrageFxTimer = 1.15;
        const rageColor = e.isFinal ? this.c("gold") : this.c("danger");
        this.shake = Math.max(this.shake, e.isFinal ? 12 : 8);
        this.audio.play("nova");
        void hapticsService.impact("MEDIUM");
        this.shockwaves.push({
          x: e.x,
          y: e.y,
          r: 14,
          maxR: e.isFinal ? 230 : 170,
          life: 0.55,
          maxLife: 0.55,
          color: rageColor,
          width: e.isFinal ? 6 : 5,
        });
        this.burst(e.x, e.y, rageColor, 28);
        this.spawnText(
          e.x,
          e.y - e.r - 14,
          this.save.language === "tr" ? "ÖFKE FAZI!" : "PHASE II!",
          1.0,
          true,
        );
      }
    }
    if (e.hp <= 0) {
      this.stats.kills++;
      if (closeToPlayer && this.killHeal > 0 && this.stats.hp < this.stats.maxHp) {
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + this.killHeal);
      }

      if (e.kind === "boss") {
        this.stats.bossKills++;
        this.slowMoTimer = 0.8;
        this.telegraphs = [];
        this.cryoTraps = [];
        e.laserState = undefined;
        e.chargeState = undefined;
        e.cryoBeams = undefined;
        this.shockwaves.push({
          x: e.x,
          y: e.y,
          r: 18,
          maxR: e.isFinal ? 360 : 250,
          life: 0.72,
          maxLife: 0.72,
          color: e.isFinal ? this.c("gold") : this.c("danger"),
          width: e.isFinal ? 8 : 6,
        });
        this.audio.play("nova");
        void hapticsService.impact("MEDIUM");
      }

      if (this.evoGlacial && (e.freeze ?? 0) > 0) {
        const shardCount = 6;
        const shardDmg = 28 * this.damageBonus * (this.overdriveTimer > 0 ? 2 : 1);
        this.burst(e.x, e.y, this.c("ice"), 16);
        for (let s = 0; s < shardCount; s++) {
          const sa = (s * Math.PI * 2) / shardCount + Math.random() * 0.25;
          this.bullets.push({
            x: e.x + Math.cos(sa) * 10,
            y: e.y + Math.sin(sa) * 10,
            vx: Math.cos(sa) * 460,
            vy: Math.sin(sa) * 460,
            life: 0.45,
            hostile: false,
            style: "ice",
            damage: shardDmg,
            piercing: true,
            hit: new Set([e.id]),
          });
        }
      }

      this.shake = Math.max(this.shake, e.isFinal ? 18 : e.kind === "boss" ? 13 : 2);
      this.audio.play(e.kind === "swarm" ? "hit" : "boom");
      this.burst(e.x, e.y, this.enemyAccentColor(e), e.isFinal ? 90 : e.kind === "boss" ? 56 : 14);
      if (e.kind === "creeper" && !e.detonated) {
        this.detonateCreeper(e, false);
      }
      const trait = this.effectiveTrait(e);
      if (trait === "acid" || (trait === "crimson" && e.kind !== "swarm")) {
        this.spawnPuddle(
          e.x,
          e.y,
          e.kind === "boss" ? 56 : e.kind === "brute" || e.kind === "aegis" ? 40 : 28,
        );
      }
      this.loot.push({
        x: e.x,
        y: e.y,
        gold: false,
        amount: e.isFinal
          ? 20
          : e.kind === "boss"
            ? 12
            : e.kind === "brute" || e.kind === "aegis"
              ? 3
              : 1,
      });
      this.loot.push({
        x: e.x + 8,
        y: e.y + 8,
        gold: true,
        amount: Math.round(
          (e.isFinal
            ? 120
            : e.kind === "boss"
              ? 55
              : e.kind === "brute" || e.kind === "aegis"
                ? 5
                : 2) *
            chapterGoldDropMultiplier(this.chapter, this.mode, this.stats.wave) *
            goldBonusMultiplier(this.save.meta.gold) *
            this.diffCfg.goldScale,
        ),
      });
      if (this.mode === "campaign" && e.isFinal && !this.won && this.victoryDelay <= 0) {
        this.victoryDelay = 0.95;
        this.bullets = [];
        this.puddles = [];
        this.telegraphs = [];
        this.cryoTraps = [];
        this.sporePods = [];
        for (const other of this.enemies) {
          if (other.id !== e.id && other.hp > 0) {
            other.hp = 0;
            this.burst(other.x, other.y, this.enemyAccentColor(other), 10);
          }
        }
      }
    }
  }

  private hurt(amount: number, ignoreInvuln = false) {
    if (
      this.dashInvuln > 0 ||
      (!ignoreInvuln && this.player.hurt > 0) ||
      this.dead ||
      this.won ||
      this.victoryDelay > 0
    )
      return;
    const mitigated = Math.max(1, amount * (1 - this.damageReduction));
    this.stats.hp = Math.max(0, this.stats.hp - mitigated);
    if (!ignoreInvuln) this.player.hurt = 0.7;
    this.shake = Math.max(this.shake, ignoreInvuln ? 3 : 7);
    this.audio.play("hit");
    this.burst(this.player.x, this.player.y, this.c(ignoreInvuln ? "toxic" : "danger"), 8);
    if (this.stats.hp <= 0) {
      this.dead = true;
      this.paused = true;
      this.audio.setPulsePaused(true);
      this.onStats({ ...this.stats });
      this.onDeath();
    }
  }

  private update(rawDt: number) {
    if (this.paused || this.dead || this.won) return;

    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
    }
    const dt = this.slowMoTimer > 0 ? rawDt * 0.25 : rawDt;

    if (this.victoryDelay > 0) {
      this.victoryDelay -= rawDt;
      this.updateParticles(dt);
      for (const sw of this.shockwaves) {
        sw.life -= rawDt;
        const prog = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = sw.maxR * prog;
      }
      compactInPlace(this.shockwaves, (sw) => sw.life > 0);
      this.shake = Math.max(0, this.shake - rawDt * 14);
      if (this.victoryDelay <= 0) {
        this.won = true;
        this.paused = true;
        this.audio.stopPulse();
        this.stats.bossHp = 0;
        this.stats.bossMax = 0;
        this.stats.bossKind = null;
        this.audio.play("level");
        this.onStats({ ...this.stats });
        this.onVictory();
      }
      return;
    }

    this.time += dt;
    this.stats.time = this.time;
    this.player.hurt = Math.max(0, this.player.hurt - dt);
    this.shake = Math.max(0, this.shake - rawDt * 20);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.stats.slowed = this.slowTimer > 0;
    this.acidTick = Math.max(0, this.acidTick - dt);
    this.overdriveTimer = Math.max(0, this.overdriveTimer - rawDt);
    this.magnetTimer = Math.max(0, this.magnetTimer - rawDt);
    this.dashCooldown = Math.max(0, this.dashCooldown - rawDt);
    this.dashInvuln = Math.max(0, this.dashInvuln - dt);
    this.stats.overdriveTimer = this.overdriveTimer;
    this.stats.magnetTimer = this.magnetTimer;
    this.stats.dashCooldown = this.dashCooldown;
    this.stats.dashActive = this.dashInvuln > 0;

    for (const ghost of this.dashTrail) {
      ghost.life -= rawDt;
    }
    compactInPlace(this.dashTrail, (g) => g.life > 0);

    if (this.supplyNoticeTimer > 0) {
      this.supplyNoticeTimer -= rawDt;
      if (this.supplyNoticeTimer <= 0) {
        this.stats.supplyNotice = null;
      }
    }

    if (this.regenRate > 0 && this.stats.hp < this.stats.maxHp) {
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + this.regenRate * dt);
    }

    const p = this.player;
    let { dx, dy } = this.currentMoveInput();
    const length = Math.max(1, Math.hypot(dx, dy));
    dx /= length;
    dy /= length;
    if (Math.hypot(dx, dy) > 0.1) {
      this.lastMoveAngle = Math.atan2(dy, dx);
    }
    const overdriveSpeedMult = this.overdriveTimer > 0 ? 1.25 : 1;
    const overdriveFireMult = this.overdriveTimer > 0 ? 1.35 : 1;
    const overdriveDmgMult = this.overdriveTimer > 0 ? 2 : 1;
    const slowMult = this.slowTimer > 0 ? 0.58 : 1;

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      p.x = Math.max(32, Math.min(688, p.x + Math.cos(this.dashAngle) * 740 * dt));
      p.y = Math.max(42, Math.min(1058, p.y + Math.sin(this.dashAngle) * 740 * dt));
      this.dashTrail.push({
        x: p.x,
        y: p.y,
        aim: p.aim,
        life: 0.24,
        maxLife: 0.24,
      });
      if (this.dashTrail.length > 10) this.dashTrail.shift();
      this.spawnParticle(
        p.x + (Math.random() - 0.5) * 14,
        p.y + (Math.random() - 0.5) * 14,
        -Math.cos(this.dashAngle) * 110,
        -Math.sin(this.dashAngle) * 110,
        0.28,
        this.c("ice"),
        3.5,
      );
    } else {
      p.x = Math.max(
        32,
        Math.min(688, p.x + dx * 125 * this.speed * slowMult * overdriveSpeedMult * dt),
      );
      p.y = Math.max(
        42,
        Math.min(1058, p.y + dy * 125 * this.speed * slowMult * overdriveSpeedMult * dt),
      );
    }
    if (dx || dy) {
      if (!this.stats.hasMoved) this.stats.hasMoved = true;
      p.step += dt * 12;
      if (Math.random() < 0.45)
        this.spawnParticle(
          p.x - dx * 16 + (Math.random() - 0.5) * 8,
          p.y - dy * 16,
          -dx * 35,
          -dy * 35,
          0.25,
          this.overdriveTimer > 0
            ? this.c("gold")
            : this.slowTimer > 0
              ? this.c("ice")
              : this.c("energy"),
          3,
        );
    }

    const canAdvanceWave = this.mode === "endless" || this.stats.wave < this.totalWaves;
    if (canAdvanceWave && this.time >= this.nextWave) {
      this.stats.wave++;
      if (this.stats.wave % 2 === 0 && !this.supplyPod) {
        this.spawnSupplyPod();
      }
      if (this.mode === "endless") {
        this.nextWave += WAVE_DURATION_SECONDS;
        if (this.stats.wave % 5 === 0) {
          this.endlessTraitCycle++;
          this.addEnemy("boss", false);
          this.stats.warning = true;
          this.stats.warningKind = "endless";
          this.warningTimer = 3.0;
          this.shake = 9;
          this.audio.play("siren");
          void hapticsService.impact("HEAVY");
        }
      } else {
        if (this.stats.wave < this.totalWaves) {
          this.nextWave += WAVE_DURATION_SECONDS;
        } else {
          this.nextWave = Infinity;
        }
        if (isMiniBossWave(this.stats.wave)) {
          this.addEnemy("boss", false);
          this.stats.warning = true;
          this.stats.warningKind = "mini";
          this.warningTimer = 3.0;
          this.audio.play("siren");
          void hapticsService.impact("HEAVY");
        } else if (isFinalBossWave(this.stats.wave, this.chapter)) {
          this.onRadio("wave10");
          this.addEnemy("boss", true);
          this.stats.warning = true;
          this.stats.warningKind = this.isActFinal ? "act" : "final";
          this.warningTimer = 3.5;
          this.shake = 10;
          this.audio.play("siren");
          void hapticsService.impact("HEAVY");
        }
      }
    }

    if (this.warningTimer > 0) {
      this.warningTimer -= dt;
      if (this.warningTimer <= 0) {
        this.stats.warning = false;
        this.stats.warningKind = null;
      }
    }

    this.spawn -= dt;
    const maxEnemies = this.mode === "campaign" && this.stats.wave === this.totalWaves ? 42 : 65;
    if (this.spawn <= 0 && this.enemies.length < maxEnemies) {
      this.addEnemy();
      this.spawn = Math.max(
        0.2,
        1.0 -
          this.stats.wave * 0.055 -
          (this.biome - 1) * 0.035 -
          ((this.chapter - 1) % 10) * 0.004,
      );
    }

    let nearest: Enemy | undefined;
    let distance = Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < distance) {
        distance = d;
        nearest = e;
      }
    }

    this.fire -= dt;
    const aimRange =
      this.knightClass === "vanguard" ? 310 : this.knightClass === "pyro" ? 280 : 470;
    const shotDamage =
      19 *
      attackDamageMultiplier(this.save.meta.attack) *
      this.classCfg.damageMult *
      this.damageBonus *
      overdriveDmgMult *
      (this.knightClass === "pyro" ? this.pyroBurnMult : 1);
    if (nearest && distance < aimRange) {
      const target = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      const diff = Math.atan2(Math.sin(target - p.aim), Math.cos(target - p.aim));
      p.aim += diff * Math.min(1, dt * 15);
      if (this.fire <= 0) {
        this.fire = 0.42 / (this.rate * overdriveFireMult);
        this.audio.play("shot");
        const count = Math.min(12, this.projectiles);
        const bulletStyle: BulletStyle =
          this.knightClass === "vanguard"
            ? "shotgun"
            : this.knightClass === "spectre"
              ? "laser"
              : this.knightClass === "pyro"
                ? "flame"
                : this.knightClass === "valkyrie"
                  ? "lightning"
                  : this.knightClass === "titan"
                    ? "rocket"
                    : "plasma";
        for (let i = 0; i < count; i++) {
          const jitter = this.knightClass === "pyro" ? (Math.random() - 0.5) * 0.08 : 0;
          const a = p.aim + (i - (count - 1) / 2) * this.classCfg.spread + jitter;
          const lateral = this.knightClass === "titan" ? (i - (count - 1) / 2) * 14 : 0;
          const perpX = -Math.sin(p.aim) * lateral;
          const perpY = Math.cos(p.aim) * lateral;
          this.bullets.push({
            x: p.x + Math.cos(a) * 27 + perpX,
            y: p.y + Math.sin(a) * 27 + perpY,
            vx: Math.cos(a) * this.classCfg.bulletSpeed,
            vy: Math.sin(a) * this.classCfg.bulletSpeed,
            life: this.classCfg.bulletLife,
            hostile: false,
            style: bulletStyle,
            damage: shotDamage,
            isWeapon: true,
            hit: new Set(),
          });
        }
        this.burst(
          p.x + Math.cos(p.aim) * 30,
          p.y + Math.sin(p.aim) * 30,
          this.c(
            this.knightClass === "spectre" || this.knightClass === "valkyrie"
              ? "ice"
              : this.knightClass === "vanguard"
                ? "gold"
                : this.knightClass === "pyro"
                  ? "magma"
                  : this.knightClass === "titan"
                    ? "violet"
                    : "energy",
          ),
          4,
        );
      }
    }

    // Active Ability 1: Orbital Plasma Shields (cyclic active duration + cooldown)
    const orbCount = orbitalCountForLevel(this.orbitalLevel);
    if (orbCount > 0) {
      this.orbitalTimer -= dt;
      if (this.orbitalTimer <= 0) {
        this.orbitalActive = !this.orbitalActive;
        const cycle = orbitalCycleForLevel(this.orbitalLevel);
        this.orbitalTimer = this.orbitalActive ? cycle.active : cycle.cooldown;
        if (!this.orbitalActive) {
          this.orbHitCooldown.clear();
          this.burst(p.x, p.y, this.c("ice"), 8);
        } else {
          this.burst(p.x, p.y, this.c("energy"), 12);
        }
      }
      this.stats.orbitalActive = this.orbitalActive;
      this.stats.orbitalTimer = Math.max(0, this.orbitalTimer);

      if (this.orbitalActive) {
        this.orbitalAngle += dt * (2.6 + this.orbitalLevel * 0.28);
        for (const [eid, cd] of this.orbHitCooldown.entries()) {
          if (cd - dt <= 0) this.orbHitCooldown.delete(eid);
          else this.orbHitCooldown.set(eid, cd - dt);
        }
        const orbDmg =
          26 * orbitalDamageMultiplier(this.save.meta.attack) * this.damageBonus * overdriveDmgMult;
        for (let i = 0; i < orbCount; i++) {
          const a = this.orbitalAngle + (i * Math.PI * 2) / orbCount;
          const ox = p.x + Math.cos(a) * 60;
          const oy = p.y + Math.sin(a) * 60;
          for (const e of this.enemies) {
            if (e.hp <= 0 || this.orbHitCooldown.has(e.id)) continue;
            if (Math.hypot(e.x - ox, e.y - oy) < e.r + 13) {
              this.orbHitCooldown.set(e.id, 0.35);
              this.damageEnemy(e, orbDmg);
              if (e.kind !== "boss") {
                const kd = Math.max(1, Math.hypot(e.x - p.x, e.y - p.y));
                e.x += ((e.x - p.x) / kd) * 10;
                e.y += ((e.y - p.y) / kd) * 10;
              }
            }
          }
          for (let spIdx = this.sporePods.length - 1; spIdx >= 0; spIdx--) {
            const pod = this.sporePods[spIdx];
            if (!pod) continue;
            if (Math.hypot(pod.x - ox, pod.y - oy) < 28) {
              pod.hp--;
              this.burst(pod.x, pod.y, this.c("toxic"), 5);
              if (pod.hp <= 0) {
                this.sporePods.splice(spIdx, 1);
                this.destroySporePod(pod, false);
              }
            }
          }
          for (const b of this.bullets) {
            if (!b.hostile || b.life <= 0) continue;
            if (Math.hypot(b.x - ox, b.y - oy) < 16) {
              b.life = 0;
              this.burst(b.x, b.y, this.c("ice"), 4);
            }
          }
        }
      }
    }

    // Active Ability 2: Autonomous Wingman Drones (cyclic active duration + cooldown)
    if (this.wingmen.length > 0 && this.droneLevel > 0) {
      this.droneTimer -= dt;
      if (this.droneTimer <= 0) {
        this.droneActive = !this.droneActive;
        const cycle = droneCycleForLevel(this.droneLevel);
        this.droneTimer = this.droneActive ? cycle.active : cycle.cooldown;
        for (let idx = 0; idx < this.wingmen.length; idx++) {
          const drone = this.wingmen[idx];
          if (!drone) continue;
          const side = idx === 0 ? -1 : 1;
          if (this.droneActive) {
            drone.x = p.x + side * 34;
            drone.y = p.y - 24;
            drone.fire = 0.15;
            this.burst(drone.x, drone.y, this.c("ice"), 6);
          } else {
            this.burst(drone.x, drone.y, this.c("metal-light"), 5);
          }
        }
      }
      this.stats.droneActive = this.droneActive;
      this.stats.droneTimer = Math.max(0, this.droneTimer);

      if (this.droneActive) {
        const droneDmg =
          (this.evoSniper ? 19 : 14) *
          attackDamageMultiplier(this.save.meta.attack) *
          this.damageBonus *
          overdriveDmgMult;
        for (let idx = 0; idx < this.wingmen.length; idx++) {
          const drone = this.wingmen[idx];
          if (!drone) continue;
          const side = idx === 0 ? -1 : 1;
          const targetX = p.x + side * 34;
          const targetY = p.y - 24 + Math.sin(this.time * 4 + idx * 2.1) * 5;
          drone.x += (targetX - drone.x) * Math.min(1, dt * 10);
          drone.y += (targetY - drone.y) * Math.min(1, dt * 10);
          drone.fire -= dt;
          let dNearest: Enemy | undefined;
          let dBest = this.evoSniper ? 520 : 430;
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const ed = Math.hypot(e.x - drone.x, e.y - drone.y);
            if (ed < dBest) {
              dBest = ed;
              dNearest = e;
            }
          }
          if (dNearest) {
            drone.aim = Math.atan2(dNearest.y - drone.y, dNearest.x - drone.x);
            if (drone.fire <= 0) {
              drone.fire = (this.evoSniper ? 0.62 : 0.56) / overdriveFireMult;
              const speed = this.evoSniper ? 860 : 620;
              this.bullets.push({
                x: drone.x + Math.cos(drone.aim) * 12,
                y: drone.y + Math.sin(drone.aim) * 12,
                vx: Math.cos(drone.aim) * speed,
                vy: Math.sin(drone.aim) * speed,
                life: 0.78,
                hostile: false,
                style: this.evoSniper ? "shotgun" : "laser",
                damage: droneDmg,
                piercing: this.evoSniper,
                guaranteedCrit: this.evoSniper,
                hit: new Set(),
              });
            }
          }
        }
      }
    }

    // Active Ability 3: Cryo Shockwave (Frost Nova every 7s -> freezes enemies for 2s)
    if (this.novaLevel > 0) {
      this.novaTimer -= dt;
      if (this.novaTimer <= 0) {
        const cooldown = this.novaLevel === 3 ? 5.0 : this.novaLevel === 2 ? 6.0 : 7.0;
        this.novaTimer = cooldown;
        const maxR = 160 + (this.novaLevel - 1) * 32;
        const novaDmg = (22 + (this.novaLevel - 1) * 14) * this.damageBonus * overdriveDmgMult;
        this.shockwaves.push({
          x: p.x,
          y: p.y,
          r: 14,
          maxR,
          life: 0.48,
          maxLife: 0.48,
          color: this.c("ice"),
          width: 5,
        });
        this.audio.play("nova");
        this.burst(p.x, p.y, this.c("ice"), 22);
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) <= maxR + e.r) {
            e.freeze = e.kind === "boss" ? 1.4 : 2.0;
            this.damageEnemy(e, novaDmg);
          }
        }
      }
    }

    // Supply Drop update & edge directional arrow
    if (this.supplyPod) {
      const pod = this.supplyPod;
      if (pod.dropTimer > 0) {
        pod.dropTimer = Math.max(0, pod.dropTimer - dt);
        if (pod.dropTimer === 0) {
          this.burst(pod.x, pod.y, this.c("gold"), 14);
        }
      } else {
        pod.life -= dt;
        if (Math.hypot(p.x - pod.x, p.y - pod.y) < 38 || pod.hp <= 0) {
          this.openSupplyPod(pod);
        } else if (pod.life <= 0) {
          this.supplyPod = null;
        }
      }
    }
    if (this.supplyPod) {
      const sx = this.supplyPod.x - this.camera.x;
      const sy = this.supplyPod.y - this.camera.y;
      const margin = 30;
      const offscreen =
        sx < margin || sx > this.width - margin || sy < margin || sy > this.height - margin;
      if (offscreen) {
        const cx = Math.max(margin, Math.min(this.width - margin, sx));
        const cy = Math.max(92, Math.min(this.height - 96, sy));
        this.stats.supplyArrow = {
          xPct: (cx / this.width) * 100,
          yPct: (cy / this.height) * 100,
          angle: Math.atan2(sy - this.height / 2, sx - this.width / 2),
        };
      } else {
        this.stats.supplyArrow = null;
      }
    } else {
      this.stats.supplyArrow = null;
    }

    // Update enemies (including Aegis Brute, Stalker, Volatile Creeper & Boss)
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const ex = p.x - e.x,
        ey = p.y - e.y,
        d = Math.max(1, Math.hypot(ex, ey));
      const targetAngle = Math.atan2(ey, ex);
      if (e.kind === "aegis" || (e.kind === "boss" && e.miniArchetype === "aegis")) {
        // Limited rotation speed so flanking or dashing behind the front shield works cleanly
        const diff = Math.atan2(Math.sin(targetAngle - e.angle), Math.cos(targetAngle - e.angle));
        const maxTurn = (e.kind === "boss" ? 1.85 : 1.45) * dt;
        e.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));
      } else if (e.kind === "boss" && e.chargeState) {
        e.angle = e.chargeState.angle;
      } else if (e.kind !== "stalker" || !e.stalkerState) {
        e.angle = targetAngle;
      }
      e.flash = Math.max(0, e.flash - dt);
      e.shieldFlash = Math.max(0, (e.shieldFlash ?? 0) - dt);
      e.freeze = Math.max(0, (e.freeze ?? 0) - dt);
      e.stormSlow = Math.max(0, (e.stormSlow ?? 0) - dt);
      if ((e.enrageFxTimer ?? 0) > 0) {
        e.enrageFxTimer = Math.max(0, (e.enrageFxTimer ?? 0) - dt);
      }
      if ((e.burnTimer ?? 0) > 0) {
        e.burnTimer = Math.max(0, (e.burnTimer ?? 0) - dt);
        e.burnTick = (e.burnTick ?? 0) + dt;
        if (e.burnTick >= 0.35) {
          e.burnTick -= 0.35;
          this.damageEnemy(e, (e.burnDps ?? 10) * 0.35, { skipDirectionalSpark: true });
          if (e.hp <= 0) continue;
        }
        if (Math.random() < 0.22) {
          this.spawnParticle(
            e.x + (Math.random() - 0.5) * e.r,
            e.y + (Math.random() - 0.5) * e.r,
            (Math.random() - 0.5) * 18,
            -32 - Math.random() * 24,
            0.28,
            Math.random() < 0.5 ? this.c("magma") : this.c("gold"),
            3,
          );
        }
      }

      const frozen = (e.freeze ?? 0) > 0;
      const stormMult = (e.stormSlow ?? 0) > 0 ? (e.kind === "boss" ? 0.72 : 0.52) : 1;
      const freezeMoveMult = (frozen ? (e.kind === "boss" ? 0.35 : 0) : 1) * stormMult;

      if (!frozen) {
        e.timer += dt;
      }

      const trait = this.effectiveTrait(e);
      const baseSpeed =
        e.kind === "swarm"
          ? (48 + this.stats.wave * 1.8) * (trait === "fire" ? 1.24 : 1)
          : e.kind === "creeper"
            ? 68 + this.stats.wave * 2.0
            : e.kind === "stalker"
              ? 52 + this.stats.wave * 1.5
              : e.kind === "aegis"
                ? 24
                : e.kind === "brute"
                  ? 26
                  : e.kind === "boss"
                    ? e.laserState || e.cryoBeams || e.chargeState
                      ? 4
                      : e.miniArchetype === "stalker"
                        ? 34
                        : e.isFinal
                          ? 24
                          : 21
                    : 34;
      const speedCap =
        this.mode === "endless"
          ? Math.min(1.45, 1 + this.stats.wave * 0.015)
          : this.chapterCfg.speedScale;
      const rageSpeedMult = e.kind === "boss" && e.enraged ? 1.15 : 1;
      const moveSpeed = baseSpeed * speedCap * freezeMoveMult * rageSpeedMult;

      if (e.kind === "stalker") {
        if (frozen) {
          e.stalkerState = undefined;
        } else if (e.stalkerState) {
          e.stalkerState.timer -= dt;
          if (e.stalkerState.phase === "aim") {
            e.angle = e.stalkerState.angle;
            if (e.stalkerState.timer <= 0) {
              e.stalkerState.phase = "lunge";
              e.stalkerState.timer = 0.34;
              this.audio.play("dash", 1.25);
            }
          } else {
            e.x = Math.max(
              e.r + 14,
              Math.min(ARENA_WIDTH - e.r - 14, e.x + Math.cos(e.stalkerState.angle) * 560 * dt),
            );
            e.y = Math.max(
              e.r + 14,
              Math.min(ARENA_HEIGHT - e.r - 14, e.y + Math.sin(e.stalkerState.angle) * 560 * dt),
            );
            if (Math.random() < 0.65) {
              this.spawnParticle(
                e.x,
                e.y,
                -Math.cos(e.stalkerState.angle) * 60,
                -Math.sin(e.stalkerState.angle) * 60,
                0.22,
                this.c("danger"),
                3.5,
              );
            }
            if (e.stalkerState.timer <= 0) {
              e.stalkerState = undefined;
              e.stalkerTimer = 2.8;
            }
          }
        } else {
          e.x += (ex / d) * moveSpeed * dt;
          e.y += (ey / d) * moveSpeed * dt;
          e.stalkerTimer = (e.stalkerTimer ?? 2.2) - dt;
          if (e.stalkerTimer <= 0 && d < 285 && d > 55) {
            const aimAngle = Math.atan2(ey, ex);
            e.stalkerState = {
              phase: "aim",
              timer: 1.0,
              angle: aimAngle,
              tx: Math.max(36, Math.min(ARENA_WIDTH - 36, e.x + Math.cos(aimAngle) * 235)),
              ty: Math.max(46, Math.min(ARENA_HEIGHT - 46, e.y + Math.sin(aimAngle) * 235)),
            };
          }
        }
      } else if (e.kind === "boss" && e.chargeState) {
        if (frozen && !e.isActBoss) {
          e.chargeState = undefined;
        } else {
          e.chargeState.timer -= dt;
          if (e.chargeState.phase === "aim") {
            if (e.chargeState.timer <= 0) {
              e.chargeState.phase = "dash";
              e.chargeState.timer = e.isActBoss ? 0.46 : 0.38;
              this.audio.play("dash", 0.9);
            }
          } else {
            const dashSpd = e.isActBoss ? 680 : 610;
            e.x = Math.max(
              e.r + 14,
              Math.min(ARENA_WIDTH - e.r - 14, e.x + Math.cos(e.chargeState.angle) * dashSpd * dt),
            );
            e.y = Math.max(
              e.r + 14,
              Math.min(ARENA_HEIGHT - e.r - 14, e.y + Math.sin(e.chargeState.angle) * dashSpd * dt),
            );
            if (Math.random() < 0.75) {
              this.spawnParticle(
                e.x,
                e.y,
                -Math.cos(e.chargeState.angle) * 80,
                -Math.sin(e.chargeState.angle) * 80,
                0.24,
                e.isActBoss ? this.c("gold") : this.c("crimson"),
                4,
              );
            }
            if (e.chargeState.timer <= 0) {
              const impactColor = e.isActBoss ? this.c("danger") : this.c("crimson");
              const blastR = e.isActBoss ? 155 : 105;
              this.audio.play("boom");
              this.shake = Math.max(this.shake, e.isActBoss ? 11 : 7);
              this.burst(e.x, e.y, impactColor, e.isActBoss ? 28 : 16);
              this.shockwaves.push({
                x: e.x,
                y: e.y,
                r: 14,
                maxR: blastR,
                life: 0.42,
                maxLife: 0.42,
                color: impactColor,
                width: e.isActBoss ? 5.5 : 4,
              });
              if (e.isActBoss && Math.hypot(p.x - e.x, p.y - e.y) < blastR * 0.85) {
                this.hurt(26 * (0.75 + Math.min(2.4, this.diffCfg.enemyScale) * 0.25));
              }
              e.chargeState = undefined;
              e.chargeTimer = e.hivePhase === 4 ? 4.4 : 5.4;
              e.miniSkillTimer = 3.2;
            }
          }
        }
      } else if (e.kind !== "drone" || d > 200) {
        e.x += (ex / d) * moveSpeed * dt;
        e.y += (ey / d) * moveSpeed * dt;
      }

      // Volatile Creeper fuse & explosion
      if (e.kind === "creeper" && !frozen) {
        if (e.fuse === undefined && d < 92) {
          e.fuse = 0.72;
        }
        if (e.fuse !== undefined) {
          e.fuse -= dt;
          if (e.fuse <= 0) {
            this.detonateCreeper(e, true);
            continue;
          }
        }
      }

      const dmgScale = Math.min(2.4, this.diffCfg.enemyScale);
      if (d < e.r + 16) {
        if (e.kind === "creeper") {
          this.detonateCreeper(e, true);
          continue;
        }
        this.hurt(
          (e.isFinal
            ? 34
            : e.kind === "boss"
              ? 26
              : e.kind === "aegis"
                ? 20
                : e.kind === "brute"
                  ? 18
                  : e.kind === "stalker"
                    ? 16
                    : 11) *
            (0.75 + dmgScale * 0.25),
        );
      }

      // Boss Telegraphed Attacks & Biome Signature Skills
      if (e.kind === "boss" && !frozen) {
        e.aoeTimer = (e.aoeTimer ?? 4.2) - dt;
        if (e.aoeTimer <= 0) {
          e.aoeTimer = e.isFinal ? 3.8 : 4.8;
          const zoneCount = e.isFinal ? 3 : 2;
          const zoneDmg = (e.isFinal ? 30 : 24) * (0.75 + dmgScale * 0.25);
          for (let z = 0; z < zoneCount; z++) {
            const spreadA = (z - (zoneCount - 1) / 2) * 1.1 + Math.random() * 0.6;
            const spreadDist = z === 0 ? 18 : 75 + Math.random() * 45;
            this.telegraphs.push({
              x: Math.max(60, Math.min(ARENA_WIDTH - 60, p.x + Math.cos(spreadA) * spreadDist)),
              y: Math.max(60, Math.min(ARENA_HEIGHT - 60, p.y + Math.sin(spreadA) * spreadDist)),
              r: e.isFinal ? 58 : 50,
              elapsed: 0,
              delay: 1.5,
              damage: zoneDmg,
            });
          }
        }

        // Wave-5 Mini-Boss Biome Specializations
        if (!e.isFinal && e.miniArchetype) {
          if (e.miniArchetype === "creeper") {
            if (e.miniFuse !== undefined) {
              e.miniFuse -= dt;
              if (e.miniFuse <= 0) {
                e.miniFuse = undefined;
                e.miniSkillTimer = 4.6;
                this.audio.play("boom");
                this.shake = Math.max(this.shake, 9);
                this.burst(e.x, e.y, this.c("magma"), 30);
                this.shockwaves.push({
                  x: e.x,
                  y: e.y,
                  r: 14,
                  maxR: 155,
                  life: 0.42,
                  maxLife: 0.42,
                  color: this.c("magma"),
                  width: 5,
                });
                if (d < 140) {
                  this.hurt(24 * (0.75 + dmgScale * 0.25));
                }
                for (let k = 0; k < 10; k++) {
                  const fa = (k * Math.PI * 2) / 10;
                  this.bullets.push({
                    x: e.x,
                    y: e.y,
                    vx: Math.cos(fa) * 175,
                    vy: Math.sin(fa) * 175,
                    life: 4.5,
                    hostile: true,
                    style: "fire",
                    damage: 18 * (0.75 + dmgScale * 0.25),
                    hit: new Set(),
                  });
                }
              }
            } else {
              e.miniSkillTimer = (e.miniSkillTimer ?? 3.5) - dt;
              if (e.miniSkillTimer <= 0 && d < 280) {
                e.miniFuse = 1.05;
              }
            }
          } else if (e.miniArchetype === "stalker" && !e.chargeState) {
            e.miniSkillTimer = (e.miniSkillTimer ?? 3.0) - dt;
            if (e.miniSkillTimer <= 0 && d < 320 && d > 65) {
              const aimA = Math.atan2(ey, ex);
              e.chargeState = {
                phase: "aim",
                timer: 0.9,
                angle: aimA,
                tx: Math.max(54, Math.min(ARENA_WIDTH - 54, e.x + Math.cos(aimA) * 265)),
                ty: Math.max(54, Math.min(ARENA_HEIGHT - 54, e.y + Math.sin(aimA) * 265)),
              };
            }
          } else if (e.miniArchetype === "acid") {
            e.miniSkillTimer = (e.miniSkillTimer ?? 3.2) - dt;
            if (e.miniSkillTimer <= 0) {
              e.miniSkillTimer = 3.6;
              this.spawnPuddle(e.x, e.y, 44, "acid", 5.0);
              for (let k = -2; k <= 2; k++) {
                const aa = e.angle + k * 0.22;
                this.bullets.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(aa) * 155,
                  vy: Math.sin(aa) * 155,
                  life: 4.5,
                  hostile: true,
                  style: "acid",
                  damage: 16 * (0.75 + dmgScale * 0.25),
                  hit: new Set(),
                });
              }
            }
          }
        }

        // Act Final Boss Biome Signature Mechanics (Chapters 10, 20, 30, 40, 50)
        if (e.isActBoss) {
          const phase = e.hivePhase ?? 1;
          const useCharge =
            trait === "standard" || (trait === "crimson" && (phase === 1 || phase === 4));
          const useInferno =
            trait === "fire" || (trait === "crimson" && (phase === 2 || phase === 4));
          const useCryo = trait === "ice" || (trait === "crimson" && phase === 3);
          const usePlague = trait === "acid" || (trait === "crimson" && phase === 4);

          if (useCharge && !e.chargeState && !e.cryoBeams && !e.laserState) {
            e.chargeTimer = (e.chargeTimer ?? 4.0) - dt;
            if (e.chargeTimer <= 0) {
              const aimA = Math.atan2(ey, ex);
              e.chargeState = {
                phase: "aim",
                timer: 1.0,
                angle: aimA,
                tx: Math.max(64, Math.min(ARENA_WIDTH - 64, e.x + Math.cos(aimA) * 320)),
                ty: Math.max(70, Math.min(ARENA_HEIGHT - 70, e.y + Math.sin(aimA) * 320)),
              };
            }
          }

          if (useInferno) {
            if ((e.spiralActive ?? 0) > 0) {
              e.spiralActive = Math.max(0, (e.spiralActive ?? 0) - dt);
              e.spiralTick = (e.spiralTick ?? 0) - dt;
              if (e.spiralTick <= 0) {
                e.spiralTick = 0.19;
                e.spiralAngle = (e.spiralAngle ?? 0) + 0.36;
                const arms = 3;
                const spiralDmg = (18 + (this.biome - 1) * 2) * (0.75 + dmgScale * 0.25);
                for (let s = 0; s < arms; s++) {
                  const sa = e.spiralAngle + (s * Math.PI * 2) / arms;
                  this.bullets.push({
                    x: e.x + Math.cos(sa) * 24,
                    y: e.y + Math.sin(sa) * 24,
                    vx: Math.cos(sa) * 165,
                    vy: Math.sin(sa) * 165,
                    life: 4.5,
                    hostile: true,
                    style: "fire",
                    damage: spiralDmg,
                    hit: new Set(),
                  });
                }
              }
            } else {
              e.spiralTimer = (e.spiralTimer ?? 3.2) - dt;
              if (e.spiralTimer <= 0) {
                e.spiralActive = 2.0;
                e.spiralTick = 0;
                e.spiralTimer = trait === "crimson" ? 4.4 : 3.6;
              }
            }

            e.lavaTimer = (e.lavaTimer ?? 3.2) - dt;
            if (e.lavaTimer <= 0) {
              e.lavaTimer = 3.6;
              const px = Math.max(60, Math.min(ARENA_WIDTH - 60, p.x + (Math.random() - 0.5) * 90));
              const py = Math.max(
                70,
                Math.min(ARENA_HEIGHT - 70, p.y + (Math.random() - 0.5) * 90),
              );
              this.spawnPuddle(px, py, 44, "lava", 3.0);
              this.spawnPuddle(e.x, e.y, 46, "lava", 3.0);
            }
          }

          if (useCryo) {
            if (!e.cryoBeams) {
              e.cryoTimer = (e.cryoTimer ?? 3.4) - dt;
              if (e.cryoTimer <= 0) {
                const base = Math.atan2(ey, ex);
                e.cryoBeams = {
                  phase: "aim",
                  baseAngle: base,
                  timer: 1.05,
                  angles: [base - 0.36, base, base + 0.36],
                };
                // Also spawn a Shrinking Ice Trap centered on the player
                this.cryoTraps.push({
                  x: Math.max(96, Math.min(ARENA_WIDTH - 96, p.x)),
                  y: Math.max(96, Math.min(ARENA_HEIGHT - 96, p.y)),
                  r: 92,
                  elapsed: 0,
                  delay: 1.85,
                  damage: 26 * (0.75 + dmgScale * 0.25),
                });
              }
            } else {
              e.cryoBeams.timer -= dt;
              if (e.cryoBeams.phase === "aim") {
                if (e.cryoBeams.timer <= 0) {
                  e.cryoBeams.phase = "fire";
                  e.cryoBeams.timer = 1.35;
                  this.audio.play("nova");
                }
              } else {
                const beamLen = 520;
                for (let idx = 0; idx < e.cryoBeams.angles.length; idx++) {
                  const ba = (e.cryoBeams.angles[idx] ?? 0) + (idx - 1) * 0.14 * dt;
                  e.cryoBeams.angles[idx] = ba;
                  const bx = e.x + Math.cos(ba) * beamLen;
                  const by = e.y + Math.sin(ba) * beamLen;
                  if (pointToSegmentDistance(p.x, p.y, e.x, e.y, bx, by) < 18) {
                    this.slowTimer = Math.max(this.slowTimer, 2.0);
                    this.hurt(24 * (0.75 + dmgScale * 0.25));
                  }
                }
                if (e.cryoBeams.timer <= 0) {
                  e.cryoBeams = undefined;
                  e.cryoTimer = 4.2;
                }
              }
            }
          }

          if (usePlague) {
            e.sporeTimer = (e.sporeTimer ?? 2.8) - dt;
            if (e.sporeTimer <= 0) {
              e.sporeTimer = trait === "crimson" ? 4.8 : 4.2;
              this.spawnSporePod(e.x, e.y);
              if (trait === "acid" && this.sporePods.length < 3) {
                this.spawnSporePod(p.x, p.y);
              }
            }
          }
        }

        // Wave 10 Act Final Boss Sweeping Laser (< 50% HP for Act I, II, IV & Act V Phase 4)
        const allowSweepLaser =
          e.isActBoss &&
          e.hp <= e.max * 0.5 &&
          trait !== "ice" &&
          (trait !== "crimson" || (e.hivePhase ?? 1) === 4) &&
          !e.chargeState &&
          !e.cryoBeams;
        if (allowSweepLaser) {
          if (!e.laserState) {
            e.laserTimer = (e.laserTimer ?? 5.0) - dt;
            if (e.laserTimer <= 0) {
              const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
              e.laserState = {
                phase: "aim",
                angle: e.angle - dir * 0.55,
                timer: 1.1,
                sweepDir: dir,
              };
            }
          } else {
            e.laserState.timer -= dt;
            if (e.laserState.phase === "aim") {
              if (e.laserState.timer <= 0) {
                e.laserState.phase = "fire";
                e.laserState.timer = 2.0;
                this.audio.play("nova");
              }
            } else {
              e.laserState.angle += e.laserState.sweepDir * 0.65 * dt;
              const beamLen = 540;
              const bx = e.x + Math.cos(e.laserState.angle) * beamLen;
              const by = e.y + Math.sin(e.laserState.angle) * beamLen;
              if (pointToSegmentDistance(p.x, p.y, e.x, e.y, bx, by) < 22) {
                this.hurt(26 * (0.75 + dmgScale * 0.25));
              }
              if (Math.random() < 0.35) {
                const distSpark = 80 + Math.random() * 340;
                this.burst(
                  e.x + Math.cos(e.laserState.angle) * distSpark,
                  e.y + Math.sin(e.laserState.angle) * distSpark,
                  this.c("danger"),
                  1,
                );
              }
              if (e.laserState.timer <= 0) {
                e.laserState = undefined;
                e.laserTimer = 5.8;
              }
            }
          }
        }
      }

      const baseFireInterval =
        e.kind === "boss" && e.miniArchetype === "drone"
          ? 1.75
          : e.isFinal
            ? 2.4
            : e.kind === "boss"
              ? 3.0
              : trait === "crimson"
                ? 2.6
                : 3.2;
      const fireInterval =
        e.kind === "boss" && e.enraged ? baseFireInterval * 0.85 : baseFireInterval;
      if ((e.kind === "drone" || e.kind === "boss") && !frozen && e.timer > fireInterval) {
        e.timer = 0;
        if (e.kind === "boss" && e.miniArchetype === "drone") {
          // Giant Twin-Laser Drone: twin parallel cryo-laser streams
          const perpX = -Math.sin(e.angle) * 14;
          const perpY = Math.cos(e.angle) * 14;
          const twinDmg = 18 * (0.75 + dmgScale * 0.25);
          for (const side of [-1, 1]) {
            this.bullets.push({
              x: e.x + perpX * side + Math.cos(e.angle) * 18,
              y: e.y + perpY * side + Math.sin(e.angle) * 18,
              vx: Math.cos(e.angle) * 235,
              vy: Math.sin(e.angle) * 235,
              life: 4.5,
              hostile: true,
              style: "ice",
              damage: twinDmg,
              slow: true,
              hit: new Set(),
            });
          }
        } else {
          const count = e.isFinal ? 12 : e.kind === "boss" ? 8 : trait === "crimson" ? 3 : 1;
          for (let j = 0; j < count; j++) {
            const a =
              e.kind === "boss"
                ? e.angle + (j * Math.PI * 2) / count
                : trait === "crimson"
                  ? e.angle + (j - 1) * 0.24
                  : e.angle;
            let style: BulletStyle = "hostile";
            let slow = false;
            let dmg =
              (14 + (this.biome - 1) * 2.5 + ((this.chapter - 1) % 10) * 0.25) *
              (0.75 + dmgScale * 0.25);
            let bulletSpeed = 135;

            if (trait === "fire") {
              style = "fire";
              dmg += 3;
              bulletSpeed = 160;
            } else if (trait === "ice") {
              style = "ice";
              slow = true;
              bulletSpeed = 145;
            } else if (trait === "acid") {
              style = "acid";
            } else if (trait === "crimson") {
              style = j % 2 === 0 ? "fire" : "ice";
              slow = style === "ice";
              bulletSpeed = 165;
            }

            this.bullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(a) * bulletSpeed,
              vy: Math.sin(a) * bulletSpeed,
              life: 5,
              hostile: true,
              style,
              damage: dmg,
              slow,
              hit: new Set(),
            });
          }
        }
        if (trait === "acid" && e.kind === "boss") {
          this.spawnPuddle(e.x, e.y, 44);
        }
      }

      if (this.aura && d < 78 + this.aura * 10) {
        this.damageEnemy(e, dt * 28 * this.aura * this.damageBonus * overdriveDmgMult, {
          skipDirectionalSpark: true,
        });
      }
      if (this.evoStorm && this.orbitalActive && orbCount > 0 && d < 92) {
        e.stormSlow = 1.15;
        this.damageEnemy(e, dt * 34 * this.damageBonus * overdriveDmgMult, {
          skipDirectionalSpark: true,
        });
      }
    }

    // Update Telegraphed AoE zones
    for (const tz of this.telegraphs) {
      tz.elapsed += dt;
      if (tz.elapsed >= tz.delay) {
        this.audio.play("boom");
        this.shake = Math.max(this.shake, 9);
        this.burst(tz.x, tz.y, this.c("danger"), 28);
        this.shockwaves.push({
          x: tz.x,
          y: tz.y,
          r: 10,
          maxR: tz.r,
          life: 0.35,
          maxLife: 0.35,
          color: this.c("danger"),
          width: 4,
        });
        if (Math.hypot(p.x - tz.x, p.y - tz.y) < tz.r + 6) {
          this.hurt(tz.damage);
        }
      }
    }
    compactInPlace(this.telegraphs, (tz) => tz.elapsed < tz.delay);

    // Update Act III / Act V Shrinking Ice Traps
    for (const trap of this.cryoTraps) {
      trap.elapsed += dt;
      if (trap.elapsed >= trap.delay) {
        this.audio.play("nova");
        this.shake = Math.max(this.shake, 8);
        this.burst(trap.x, trap.y, this.c("ice"), 24);
        this.shockwaves.push({
          x: trap.x,
          y: trap.y,
          r: 10,
          maxR: trap.r,
          life: 0.38,
          maxLife: 0.38,
          color: this.c("ice"),
          width: 4.5,
        });
        if (Math.hypot(p.x - trap.x, p.y - trap.y) < trap.r + 6) {
          this.slowTimer = Math.max(this.slowTimer, 2.5);
          this.hurt(trap.damage);
        }
      }
    }
    compactInPlace(this.cryoTraps, (tr) => tr.elapsed < tr.delay);

    // Update Act IV / Act V Spore Pods (hatch after 3s unless destroyed)
    for (let i = this.sporePods.length - 1; i >= 0; i--) {
      const pod = this.sporePods[i]!;
      pod.timer -= dt;
      if (pod.timer <= 0) {
        this.sporePods.splice(i, 1);
        this.destroySporePod(pod, true);
      }
    }

    for (const puddle of this.puddles) {
      puddle.life -= dt;
      const isLava = puddle.kind === "lava";
      if (Math.random() < 0.08) {
        this.spawnParticle(
          puddle.x + (Math.random() - 0.5) * puddle.r * 1.2,
          puddle.y + (Math.random() - 0.5) * puddle.r * 1.2,
          (Math.random() - 0.5) * 14,
          -18 - Math.random() * 14,
          0.35,
          this.c(isLava ? "gold" : "toxic"),
          3,
        );
      }
      if (Math.hypot(p.x - puddle.x, p.y - puddle.y) < puddle.r + 8 && this.acidTick <= 0) {
        this.acidTick = 0.65;
        this.hurt((isLava ? 12 : 9) * (0.75 + this.diffCfg.enemyScale * 0.25), true);
      }
    }
    compactInPlace(this.puddles, (pd) => pd.life > 0);

    for (const b of this.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.hostile) {
        if (Math.hypot(b.x - p.x, b.y - p.y) < 18) {
          if (b.slow) {
            this.slowTimer = 2.2;
            this.burst(p.x, p.y, this.c("ice"), 10);
          }
          this.hurt(b.damage);
          b.life = 0;
        }
      } else {
        if (
          this.supplyPod &&
          this.supplyPod.dropTimer <= 0 &&
          this.supplyPod.hp > 0 &&
          Math.hypot(b.x - this.supplyPod.x, b.y - this.supplyPod.y) < 24
        ) {
          this.supplyPod.hp--;
          this.directionalBurst(b.x, b.y, Math.atan2(-b.vy, -b.vx), this.c("gold"), 6);
          if (!this.piercing && !b.piercing) b.life = 0;
          if (this.supplyPod.hp <= 0) {
            this.openSupplyPod(this.supplyPod);
          }
          continue;
        }
        let hitPod = false;
        for (let spIdx = this.sporePods.length - 1; spIdx >= 0; spIdx--) {
          const pod = this.sporePods[spIdx]!;
          if (Math.hypot(b.x - pod.x, b.y - pod.y) < 24) {
            pod.hp--;
            this.directionalBurst(b.x, b.y, Math.atan2(-b.vy, -b.vx), this.c("toxic"), 5);
            if (!this.piercing && !b.piercing) {
              b.life = 0;
              hitPod = true;
            }
            if (pod.hp <= 0) {
              this.sporePods.splice(spIdx, 1);
              this.destroySporePod(pod, false);
            }
            break;
          }
        }
        if (hitPod) continue;
        for (const e of this.enemies) {
          if (e.hp <= 0 || b.hit.has(e.id) || b.life <= 0) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 5) {
            b.hit.add(e.id);
            const isPiercing = this.piercing || Boolean(b.piercing);
            const incomingFrom = Math.atan2(-b.vy, -b.vx);
            const hasFrontShield =
              e.kind === "aegis" || (e.kind === "boss" && e.miniArchetype === "aegis");
            const blockedFront =
              hasFrontShield && !isPiercing && isFrontShieldHit(e.angle, incomingFrom);
            const hitDamage = blockedFront ? b.damage * 0.5 : b.damage;
            if (blockedFront) {
              e.shieldFlash = 0.14;
              this.directionalBurst(
                e.x + Math.cos(e.angle) * (e.r + 3),
                e.y + Math.sin(e.angle) * (e.r + 3),
                e.angle,
                this.c("ice"),
                7,
              );
            }
            const directDamage = b.style === "rocket" ? hitDamage * this.titanBlastMult : hitDamage;
            this.damageEnemy(e, directDamage, {
              ...(b.guaranteedCrit ? { guaranteedCrit: true } : {}),
              ...(b.isWeapon ? { isWeapon: true } : {}),
              impactAngle: Math.atan2(b.vy, b.vx),
            });
            if (b.style === "flame" && e.hp > 0) {
              e.burnTimer = this.pyroBurnDur;
              e.burnDps = Math.max(e.burnDps ?? 0, hitDamage * 0.9);
            }
            if (b.style === "lightning") {
              let sourceX = e.x;
              let sourceY = e.y;
              const visited = new Set<number>([e.id]);
              const maxBounces = Math.max(0, this.valkyrieChainMax - 1);
              const arcDmg = hitDamage * 0.78 * this.valkyrieArcMult;
              for (let jump = 0; jump < maxBounces; jump++) {
                let nextTarget: Enemy | undefined;
                let bestDist = 215;
                for (const other of this.enemies) {
                  if (other.hp <= 0 || visited.has(other.id)) continue;
                  const dist = Math.hypot(other.x - sourceX, other.y - sourceY);
                  if (dist < bestDist) {
                    bestDist = dist;
                    nextTarget = other;
                  }
                }
                if (!nextTarget) break;
                visited.add(nextTarget.id);
                b.hit.add(nextTarget.id);
                this.lightningArcs.push({
                  x1: sourceX,
                  y1: sourceY,
                  x2: nextTarget.x,
                  y2: nextTarget.y,
                  life: 0.16,
                  maxLife: 0.16,
                });
                this.damageEnemy(nextTarget, arcDmg, { skipDirectionalSpark: true });
                this.burst(nextTarget.x, nextTarget.y, this.c("ice"), 4);
                sourceX = nextTarget.x;
                sourceY = nextTarget.y;
              }
            }
            if (b.style === "rocket") {
              const blastR = this.titanRadius;
              const splashDmg = hitDamage * 0.85 * this.titanBlastMult;
              this.audio.play("boom");
              this.shake = Math.max(this.shake, 4.5);
              this.burst(b.x, b.y, this.c("violet"), 16);
              this.burst(b.x, b.y, this.c("gold"), 8);
              this.shockwaves.push({
                x: b.x,
                y: b.y,
                r: 10,
                maxR: blastR,
                life: 0.32,
                maxLife: 0.32,
                color: this.c("violet"),
                width: 4.5,
              });
              for (const other of this.enemies) {
                if (other.id === e.id || other.hp <= 0) continue;
                if (Math.hypot(other.x - b.x, other.y - b.y) <= blastR + other.r) {
                  b.hit.add(other.id);
                  this.damageEnemy(other, splashDmg, { skipDirectionalSpark: true });
                }
              }
            }
            if (!isPiercing) b.life = 0;
          }
        }
      }
    }

    compactInPlace(this.enemies, (e) => e.hp > 0);
    compactInPlace(this.bullets, (b) => b.life > 0);

    const boss = this.enemies.find((e) => e.isFinal) ?? this.enemies.find((e) => e.kind === "boss");
    this.audio.setBossPulse(Boolean(boss));
    this.stats.bossHp = boss?.hp ?? 0;
    this.stats.bossMax = boss?.max ?? 0;
    this.stats.bossKind = boss
      ? boss.isFinal
        ? "final"
        : this.mode === "endless"
          ? "endless"
          : "mini"
      : null;

    const magnet = this.magnetTimer > 0 ? 1500 : magnetRangeForLevel(this.save.meta.magnet);
    const pullSpeed = this.magnetTimer > 0 ? 520 : 260;
    compactInPlace(this.loot, (l) => {
      const lx = p.x - l.x,
        ly = p.y - l.y,
        d = Math.hypot(lx, ly);
      if (d < magnet) {
        l.x += (lx / Math.max(1, d)) * pullSpeed * dt;
        l.y += (ly / Math.max(1, d)) * pullSpeed * dt;
      }
      if (d < 22) {
        if (l.gold) {
          this.stats.gold += l.amount;
          this.audio.play("coin");
        } else {
          this.xpExact += l.amount * this.xpMult;
          this.stats.xp = Math.floor(this.xpExact);
        }
        return false;
      }
      return true;
    });
    if (this.loot.length > MAX_LOOT) this.loot.splice(0, this.loot.length - MAX_LOOT);

    if (this.xpExact >= this.stats.xpMax && !this.dead && this.victoryDelay <= 0) {
      this.xpExact -= this.stats.xpMax;
      this.stats.xp = Math.floor(this.xpExact);
      this.stats.level++;
      this.stats.xpMax = Math.round(this.stats.xpMax * 1.35);
      this.paused = true;
      this.audio.setPulsePaused(true);
      this.joy = null;
      this.audio.play("level");
      this.onStats({ ...this.stats });
      this.onLevel();
    }

    for (const sw of this.shockwaves) {
      sw.life -= rawDt;
      const prog = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = sw.maxR * prog;
    }
    compactInPlace(this.shockwaves, (sw) => sw.life > 0);

    for (const arc of this.lightningArcs) {
      arc.life -= rawDt;
    }
    compactInPlace(this.lightningArcs, (a) => a.life > 0);

    this.updateParticles(dt);
    this.updateTexts(dt);

    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.phase += dt * 3;
      if (m.x < 16) m.x = ARENA_WIDTH - 16;
      else if (m.x > ARENA_WIDTH - 16) m.x = 16;
      if (m.y < 16) m.y = ARENA_HEIGHT - 16;
      else if (m.y > ARENA_HEIGHT - 16) m.y = 16;
    }

    this.report -= rawDt;
    if (this.report <= 0) {
      this.onStats({ ...this.stats });
      this.report = 0.08;
    }
  }

  private path(points: number[][], fill: string, stroke?: string) {
    const c = this.ctx;
    c.beginPath();
    points.forEach(([x = 0, y = 0], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 1;
      c.stroke();
    }
  }

  private createGlowSprite(color: string, radius: number): HTMLCanvasElement {
    const size = radius * 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const gctx = canvas.getContext("2d");
    if (gctx) {
      const grad = gctx.createRadialGradient(radius, radius, 1, radius, radius, radius);
      grad.addColorStop(0, color);
      grad.addColorStop(0.45, color);
      grad.addColorStop(1, "transparent");
      gctx.globalAlpha = 0.85;
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, size, size);
    }
    return canvas;
  }

  private createMistSprite(color: string): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 200;
    canvas.height = 90;
    const mctx = canvas.getContext("2d");
    if (mctx) {
      mctx.save();
      mctx.scale(2.2, 1);
      const grad = mctx.createRadialGradient(45, 45, 4, 45, 45, 44);
      grad.addColorStop(0, color);
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, "transparent");
      mctx.globalAlpha = 0.3;
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, 92, 90);
      mctx.restore();
    }
    return canvas;
  }

  private createShadowSprite(): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 48;
    const sctx = canvas.getContext("2d");
    if (sctx) {
      sctx.save();
      sctx.scale(1, 0.72);
      const grad = sctx.createRadialGradient(32, 33, 4, 32, 33, 28);
      grad.addColorStop(0, this.c("ink"));
      grad.addColorStop(0.65, this.c("ink"));
      grad.addColorStop(1, "transparent");
      sctx.globalAlpha = 0.78;
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 66);
      sctx.restore();
    }
    return canvas;
  }

  private createXpGemSprite(): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 26;
    canvas.height = 26;
    const xctx = canvas.getContext("2d");
    if (xctx) {
      const ice = this.c("ice");
      const grad = xctx.createRadialGradient(13, 13, 1, 13, 13, 12);
      grad.addColorStop(0, ice);
      grad.addColorStop(0.45, ice);
      grad.addColorStop(1, "transparent");
      xctx.globalAlpha = 0.45;
      xctx.fillStyle = grad;
      xctx.fillRect(0, 0, 26, 26);

      xctx.globalAlpha = 1;
      xctx.fillStyle = ice;
      xctx.beginPath();
      xctx.moveTo(13, 7);
      xctx.lineTo(17, 13);
      xctx.lineTo(13, 20);
      xctx.lineTo(9, 13);
      xctx.closePath();
      xctx.fill();
    }
    return canvas;
  }

  private createGoldCoinSprite(): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 26;
    canvas.height = 26;
    const cctx = canvas.getContext("2d");
    if (cctx) {
      const gold = this.c("gold");
      const grad = cctx.createRadialGradient(13, 13, 1, 13, 13, 12);
      grad.addColorStop(0, gold);
      grad.addColorStop(0.45, gold);
      grad.addColorStop(1, "transparent");
      cctx.globalAlpha = 0.45;
      cctx.fillStyle = grad;
      cctx.fillRect(0, 0, 26, 26);

      cctx.globalAlpha = 1;
      cctx.fillStyle = gold;
      cctx.beginPath();
      cctx.arc(13, 13, 5, 0, Math.PI * 2);
      cctx.fill();
      cctx.strokeStyle = this.c("magma");
      cctx.lineWidth = 1;
      cctx.stroke();
      cctx.fillStyle = this.c("ink");
      cctx.fillRect(12, 10, 2, 6);
    }
    return canvas;
  }

  private initCachedSprites() {
    const accent = this.c("floor-accent");
    this.accentGlowSprite = this.createGlowSprite(accent, 22);
    this.shadowSprite = this.createShadowSprite();
    this.xpGemSprite = this.createXpGemSprite();
    this.goldCoinSprite = this.createGoldCoinSprite();
    if (this.mode !== "endless" && this.biome === 5) {
      this.hiveCoreGlowSprite = this.createGlowSprite(this.c("crimson"), 20);
    }
    if (this.mode !== "endless" && this.biome === 3) {
      this.mistSprite = this.createMistSprite(this.c("ice"));
    }
  }

  private initAmbientMotes() {
    const rng = createRng(this.mode === "endless" ? 999 : this.chapter * 137);
    const count = 20;
    const isCryo = this.mode !== "endless" && this.biome === 3;
    const isMagma = this.mode !== "endless" && this.biome === 2;
    const isSwamp = this.mode !== "endless" && this.biome === 4;
    const isHive = this.mode !== "endless" && this.biome === 5;
    const isEndless = this.mode === "endless";

    const color = isEndless
      ? this.c("gold")
      : isMagma
        ? this.c("magma")
        : isCryo
          ? this.c("ice")
          : isSwamp
            ? this.c("toxic")
            : isHive
              ? this.c("crimson")
              : this.c("energy");

    this.motes = [];
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: 24 + rng() * (ARENA_WIDTH - 48),
        y: 24 + rng() * (ARENA_HEIGHT - 48),
        vx: isCryo ? 12 + rng() * 14 : (rng() - 0.5) * 14,
        vy: isMagma || isSwamp ? -(16 + rng() * 20) : isCryo ? 18 + rng() * 18 : (rng() - 0.5) * 12,
        size: isCryo ? 2 + rng() * 2.5 : isSwamp ? 2.5 + rng() * 3 : 1.8 + rng() * 2.2,
        alpha: 0.25 + rng() * 0.4,
        phase: rng() * Math.PI * 2,
        color: isMagma && i % 3 === 0 ? this.c("gold") : color,
      });
    }
  }

  private paintTechFloor(c: CanvasRenderingContext2D) {
    const rng = createRng(101 + this.chapter * 17);
    const accent = this.c("floor-accent");
    this.beacons = [];

    // Asymmetric modular armored hull plates
    const colWidths = [120, 160, 160, 160, 120];
    let curX = 0;
    for (let col = 0; col < colWidths.length; col++) {
      const w = colWidths[col] ?? 144;
      let curY = 0;
      while (curY < ARENA_HEIGHT) {
        const h = Math.min(ARENA_HEIGHT - curY, col === 2 ? 110 : 88 + Math.floor(rng() * 3) * 44);
        if (rng() > 0.45) {
          c.fillStyle = this.c("metal-dark");
          c.globalAlpha = 0.35;
          c.fillRect(curX + 3, curY + 3, w - 6, h - 6);
          c.globalAlpha = 1;
        }
        c.strokeStyle = this.c("deck-line");
        c.lineWidth = 2;
        c.strokeRect(curX + 2, curY + 2, w - 4, h - 4);
        c.fillStyle = this.c("metal");
        c.fillRect(curX + 7, curY + 7, 3, 3);
        c.fillRect(curX + w - 10, curY + 7, 3, 3);
        c.fillRect(curX + 7, curY + h - 10, 3, 3);
        c.fillRect(curX + w - 10, curY + h - 10, 3, 3);
        curY += h;
      }
      curX += w;
    }

    // Sub-floor recessed power cable conduits
    for (const cx of [145, 575]) {
      c.fillStyle = this.c("ink");
      c.fillRect(cx - 10, 24, 20, ARENA_HEIGHT - 48);
      c.strokeStyle = accent;
      c.globalAlpha = 0.3;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(cx - 3, 24);
      c.lineTo(cx - 3, ARENA_HEIGHT - 24);
      c.moveTo(cx + 3, 24);
      c.lineTo(cx + 3, ARENA_HEIGHT - 24);
      c.stroke();
      c.globalAlpha = 1;
      c.fillStyle = this.c("metal-dark");
      for (let gy = 48; gy < ARENA_HEIGHT - 48; gy += 32) {
        c.fillRect(cx - 11, gy, 22, 6);
      }
    }

    // Horizontal tactical hazard corridor stripes
    for (const hy of [220, 880]) {
      c.fillStyle = this.c("gold");
      c.globalAlpha = 0.16;
      for (let sx = 32; sx < ARENA_WIDTH - 48; sx += 24) {
        c.beginPath();
        c.moveTo(sx, hy);
        c.lineTo(sx + 10, hy);
        c.lineTo(sx + 2, hy + 12);
        c.lineTo(sx - 8, hy + 12);
        c.closePath();
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // Blast scorch marks & battle damage debris
    for (let i = 0; i < 6; i++) {
      const sx = 90 + rng() * (ARENA_WIDTH - 180);
      const sy = 100 + rng() * (ARENA_HEIGHT - 200);
      const sr = 18 + rng() * 22;
      const grad = c.createRadialGradient(sx, sy, 2, sx, sy, sr);
      grad.addColorStop(0, this.c("ink"));
      grad.addColorStop(1, "transparent");
      c.globalAlpha = 0.55;
      c.fillStyle = grad;
      c.beginPath();
      c.arc(sx, sy, sr, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.6;
      c.strokeStyle = this.c("metal-light");
      c.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        const ang = rng() * Math.PI * 2;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + Math.cos(ang) * sr * 0.9, sy + Math.sin(ang) * sr * 0.9);
        c.stroke();
      }
      c.globalAlpha = 1;
    }

    // Warning beacons positions for live blinking
    for (const [bx, by, phase] of [
      [34, 34, 0],
      [ARENA_WIDTH - 34, 34, 1.5],
      [34, 550, 0.8],
      [ARENA_WIDTH - 34, 550, 2.3],
      [34, ARENA_HEIGHT - 34, 1.5],
      [ARENA_WIDTH - 34, ARENA_HEIGHT - 34, 0],
    ] as const) {
      this.beacons.push({ x: bx, y: by, phase });
    }
  }

  private paintMagmaFloor(c: CanvasRenderingContext2D) {
    const rng = createRng(202 + this.chapter * 17);
    this.pulsePaths = [];

    // Jittered basalt stone slabs (no square grid!)
    const cols = 8;
    const rows = 12;
    const cw = ARENA_WIDTH / cols;
    const ch = ARENA_HEIGHT / rows;
    const pts: Array<Array<[number, number]>> = [];
    for (let r = 0; r <= rows; r++) {
      const rowPts: Array<[number, number]> = [];
      for (let col = 0; col <= cols; col++) {
        const jitterX = col === 0 || col === cols ? 0 : (rng() - 0.5) * cw * 0.46;
        const jitterY = r === 0 || r === rows ? 0 : (rng() - 0.5) * ch * 0.46;
        rowPts.push([col * cw + jitterX, r * ch + jitterY]);
      }
      pts.push(rowPts);
    }

    for (let r = 0; r < rows; r++) {
      const rowA = pts[r];
      const rowB = pts[r + 1];
      if (!rowA || !rowB) continue;
      for (let col = 0; col < cols; col++) {
        const p1 = rowA[col];
        const p2 = rowA[col + 1];
        const p3 = rowB[col + 1];
        const p4 = rowB[col];
        if (!p1 || !p2 || !p3 || !p4) continue;
        c.beginPath();
        c.moveTo(p1[0], p1[1]);
        c.lineTo(p2[0], p2[1]);
        c.lineTo(p3[0], p3[1]);
        c.lineTo(p4[0], p4[1]);
        c.closePath();
        c.fillStyle = rng() > 0.5 ? this.c("metal-dark") : this.c("deck");
        c.globalAlpha = 0.25 + rng() * 0.45;
        c.fill();
        c.globalAlpha = 0.85;
        c.strokeStyle = this.c("ink");
        c.lineWidth = 2.5;
        c.stroke();
        c.globalAlpha = 1;
      }
    }

    // Glowing jagged magma fissures with cached Path2D for pulse animation
    const fissureY = [145, 430, 680, 955];
    for (const baseY of fissureY) {
      const path = new Path2D();
      let fx = 28;
      let fy = baseY + (rng() - 0.5) * 35;
      path.moveTo(fx, fy);
      while (fx < ARENA_WIDTH - 40) {
        fx += 34 + rng() * 38;
        fy += (rng() - 0.5) * 44;
        path.lineTo(Math.min(ARENA_WIDTH - 24, fx), fy);
      }
      this.pulsePaths.push(path);

      c.save();
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = this.c("ink");
      c.lineWidth = 9;
      c.stroke(path);
      c.strokeStyle = this.c("magma");
      c.globalAlpha = 0.55;
      c.lineWidth = 5;
      c.stroke(path);
      c.strokeStyle = this.c("gold");
      c.globalAlpha = 0.8;
      c.lineWidth = 1.8;
      c.stroke(path);
      c.restore();
    }

    // Diagonal mine rail tracks with sleepers
    const drawRail = (x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len;
      const ny = dx / len;
      const steps = Math.floor(len / 20);
      c.strokeStyle = this.c("metal-dark");
      c.lineWidth = 5;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const cx = x1 + dx * t;
        const cy = y1 + dy * t;
        c.beginPath();
        c.moveTo(cx - nx * 16, cy - ny * 16);
        c.lineTo(cx + nx * 16, cy + ny * 16);
        c.stroke();
      }
      c.strokeStyle = this.c("metal-light");
      c.lineWidth = 2.5;
      for (const offset of [-11, 11]) {
        c.beginPath();
        c.moveTo(x1 + nx * offset, y1 + ny * offset);
        c.lineTo(x2 + nx * offset, y2 + ny * offset);
        c.stroke();
      }
    };

    drawRail(44, 180, 320, 30);
    drawRail(410, 1070, 680, 910);
  }

  private paintCryoFloor(c: CanvasRenderingContext2D) {
    const rng = createRng(303 + this.chapter * 17);
    const ice = this.c("ice");

    // Deep under-floor coolant pipes beneath frosted glass panels
    c.save();
    for (const px of [125, 360, 595]) {
      c.strokeStyle = this.c("metal");
      c.lineWidth = 14;
      c.globalAlpha = 0.35;
      c.beginPath();
      c.moveTo(px, 24);
      c.lineTo(px, ARENA_HEIGHT - 24);
      c.stroke();
      c.strokeStyle = ice;
      c.lineWidth = 4;
      c.globalAlpha = 0.25;
      c.stroke();
    }
    c.restore();

    // Frosted translucent cryo glass bays
    const bays = [
      [44, 52, 290, 210],
      [386, 52, 290, 210],
      [44, 380, 632, 340],
      [44, 838, 290, 210],
      [386, 838, 290, 210],
    ] as const;

    for (const [bx, by, bw, bh] of bays) {
      c.fillStyle = ice;
      c.globalAlpha = 0.08;
      c.fillRect(bx, by, bw, bh);
      c.globalAlpha = 0.35;
      c.strokeStyle = ice;
      c.lineWidth = 2;
      c.strokeRect(bx, by, bw, bh);
      // Frost sheen diagonal highlight
      c.fillStyle = this.c("text");
      c.globalAlpha = 0.06;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + bw * 0.45, by);
      c.lineTo(bx, by + bh * 0.45);
      c.closePath();
      c.fill();
      c.globalAlpha = 1;
    }

    // Sharp glacial crack networks
    for (let i = 0; i < 14; i++) {
      let cx = 60 + rng() * (ARENA_WIDTH - 120);
      let cy = 60 + rng() * (ARENA_HEIGHT - 120);
      c.strokeStyle = i % 2 === 0 ? this.c("text") : ice;
      c.globalAlpha = 0.26 + rng() * 0.22;
      c.lineWidth = 1.2 + rng() * 1.1;
      c.beginPath();
      c.moveTo(cx, cy);
      const segs = 3 + Math.floor(rng() * 4);
      for (let s = 0; s < segs; s++) {
        cx += (rng() - 0.5) * 90;
        cy += (rng() - 0.5) * 90;
        c.lineTo(cx, cy);
      }
      c.stroke();
    }
    c.globalAlpha = 1;

    // Etched 6-point frost crystal rosettes
    for (const [rx, ry, rad] of [
      [96, 155, 22],
      [624, 155, 22],
      [96, 945, 22],
      [624, 945, 22],
    ] as const) {
      c.strokeStyle = ice;
      c.globalAlpha = 0.35;
      c.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        c.beginPath();
        c.moveTo(rx - Math.cos(a) * rad, ry - Math.sin(a) * rad);
        c.lineTo(rx + Math.cos(a) * rad, ry + Math.sin(a) * rad);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }

  private paintSwampFloor(c: CanvasRenderingContext2D) {
    const rng = createRng(404 + this.chapter * 17);
    const toxic = this.c("toxic");

    // Organic curved mud & moss islands (zero grid!)
    for (let i = 0; i < 16; i++) {
      const cx = 50 + rng() * (ARENA_WIDTH - 100);
      const cy = 50 + rng() * (ARENA_HEIGHT - 100);
      const rx = 38 + rng() * 64;
      const ry = 28 + rng() * 52;
      c.beginPath();
      const lobes = 10;
      for (let j = 0; j <= lobes; j++) {
        const a = (j / lobes) * Math.PI * 2;
        const wave = 0.8 + rng() * 0.35;
        const px = cx + Math.cos(a) * rx * wave;
        const py = cy + Math.sin(a) * ry * wave;
        if (j === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fillStyle = i % 3 === 0 ? this.c("metal-dark") : this.c("deck-line");
      c.globalAlpha = 0.35;
      c.fill();
      c.strokeStyle = toxic;
      c.globalAlpha = 0.14;
      c.lineWidth = 2;
      c.stroke();
    }
    c.globalAlpha = 1;

    // Decorative muted bio-sludge pools (subtle so gameplay puddles stand out clearly)
    for (const [px, py, pr] of [
      [115, 225, 44],
      [605, 470, 50],
      [110, 660, 42],
      [590, 930, 48],
    ] as const) {
      const grad = c.createRadialGradient(px, py, 6, px, py, pr);
      grad.addColorStop(0, toxic);
      grad.addColorStop(0.7, this.c("deck-line"));
      grad.addColorStop(1, "transparent");
      c.globalAlpha = 0.24;
      c.fillStyle = grad;
      c.beginPath();
      c.arc(px, py, pr, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.22;
      c.strokeStyle = toxic;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(px, py, pr * 0.82, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;

    // Leaking corroded bio-pipes protruding from walls
    for (const [x1, y1, x2, y2] of [
      [18, 225, 86, 225],
      [ARENA_WIDTH - 18, 470, ARENA_WIDTH - 96, 470],
      [18, 660, 82, 660],
      [ARENA_WIDTH - 18, 930, ARENA_WIDTH - 88, 930],
    ] as const) {
      c.strokeStyle = this.c("metal");
      c.lineWidth = 12;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      c.strokeStyle = this.c("metal-dark");
      c.lineWidth = 4;
      c.stroke();
    }

    // Bioluminescent mutant mushroom clusters
    for (let i = 0; i < 12; i++) {
      const mx = 65 + rng() * (ARENA_WIDTH - 130);
      const my = 65 + rng() * (ARENA_HEIGHT - 130);
      for (let k = 0; k < 3; k++) {
        c.fillStyle = toxic;
        c.globalAlpha = 0.38;
        c.beginPath();
        c.arc(mx + (k - 1) * 7, my + (k % 2) * 5, 3.5 + rng() * 3, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  private paintHiveFloor(c: CanvasRenderingContext2D) {
    const rng = createRng(505 + this.chapter * 17);
    const crimson = this.c("crimson");
    this.pulsePaths = [];

    // Organic chitin hex-cell carapace texture
    const hexR = 46;
    const dx = hexR * 1.5;
    const dy = hexR * Math.sqrt(3);
    for (let col = -1; col <= Math.ceil(ARENA_WIDTH / dx) + 1; col++) {
      for (let row = -1; row <= Math.ceil(ARENA_HEIGHT / dy) + 1; row++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const vx = cx + Math.cos(a) * (hexR - 3);
          const vy = cy + Math.sin(a) * (hexR - 3);
          if (k === 0) c.moveTo(vx, vy);
          else c.lineTo(vx, vy);
        }
        c.closePath();
        c.fillStyle = rng() > 0.5 ? this.c("metal-dark") : this.c("deck");
        c.globalAlpha = 0.25 + rng() * 0.35;
        c.fill();
        c.strokeStyle = this.c("deck-line");
        c.globalAlpha = 0.65;
        c.lineWidth = 2;
        c.stroke();
      }
    }
    c.globalAlpha = 1;

    // Radiating biomechanical artery / vein network cached as Path2D for heartbeat pulse
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2 + 0.12;
      const vein = new Path2D();
      const ctrlX = 360 + Math.cos(ang + (a % 2 === 0 ? 0.35 : -0.35)) * 190;
      const ctrlY = 550 + Math.sin(ang + (a % 2 === 0 ? 0.35 : -0.35)) * 250;
      const endX = 360 + Math.cos(ang) * 355;
      const endY = 550 + Math.sin(ang) * 520;
      vein.moveTo(360, 550);
      vein.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      this.pulsePaths.push(vein);

      c.strokeStyle = this.c("ink");
      c.lineWidth = 8;
      c.stroke(vein);
      c.strokeStyle = crimson;
      c.globalAlpha = 0.42;
      c.lineWidth = 3.5;
      c.stroke(vein);
      c.globalAlpha = 1;
    }

    // Organic spore nodes along hive floor
    for (let i = 0; i < 16; i++) {
      const sx = 60 + rng() * (ARENA_WIDTH - 120);
      const sy = 60 + rng() * (ARENA_HEIGHT - 120);
      c.fillStyle = this.c("ink");
      c.beginPath();
      c.arc(sx, sy, 6 + rng() * 5, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = crimson;
      c.globalAlpha = 0.45;
      c.lineWidth = 1.5;
      c.stroke();
      c.globalAlpha = 1;
    }
  }

  private paintEndlessFloor(c: CanvasRenderingContext2D) {
    const rng = createRng(999);
    const gold = this.c("gold");

    // Subtle void stardust + astral coordinate circles
    for (let i = 0; i < 85; i++) {
      const sx = 24 + rng() * (ARENA_WIDTH - 48);
      const sy = 24 + rng() * (ARENA_HEIGHT - 48);
      c.fillStyle = i % 4 === 0 ? gold : this.c("ice");
      c.globalAlpha = 0.16 + rng() * 0.32;
      const s = rng() > 0.7 ? 2.5 : 1.5;
      c.fillRect(sx, sy, s, s);
    }

    c.strokeStyle = gold;
    c.lineWidth = 2;
    c.globalAlpha = 0.2;
    for (let r = 165; r <= 435; r += 90) {
      c.beginPath();
      c.arc(360, 550, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 0.16;
    c.strokeStyle = this.c("ice");
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = 360 + Math.cos(a) * 255;
      const py = 550 + Math.sin(a) * 255;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.stroke();
    c.globalAlpha = 1;
  }

  private paintFloor() {
    const c = this.floor.getContext("2d");
    if (!c) return;
    c.fillStyle = this.c("deck");
    c.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

    const accent = this.c("floor-accent");
    if (this.mode === "endless") {
      this.paintEndlessFloor(c);
    } else if (this.biome === 2) {
      this.paintMagmaFloor(c);
    } else if (this.biome === 3) {
      this.paintCryoFloor(c);
    } else if (this.biome === 4) {
      this.paintSwampFloor(c);
    } else if (this.biome === 5) {
      this.paintHiveFloor(c);
    } else {
      this.paintTechFloor(c);
    }

    // Outer arena containment frame
    c.strokeStyle = this.c("metal");
    c.lineWidth = 14;
    c.strokeRect(10, 10, ARENA_WIDTH - 20, ARENA_HEIGHT - 20);

    c.strokeStyle = accent;
    c.lineWidth = 2;
    for (let x = 30; x < ARENA_WIDTH - 30; x += 36) {
      c.beginPath();
      c.moveTo(x, 18);
      c.lineTo(x + 12, 30);
      c.stroke();
      c.beginPath();
      c.moveTo(x, ARENA_HEIGHT - 18);
      c.lineTo(x + 12, ARENA_HEIGHT - 30);
      c.stroke();
    }

    for (let y = 90; y < ARENA_HEIGHT - 50; y += 180) {
      c.fillStyle = accent;
      c.globalAlpha = 0.28;
      c.fillRect(12, y - 3, 10, 44);
      c.fillRect(ARENA_WIDTH - 22, y - 3, 10, 44);
      c.globalAlpha = 1;
      c.fillRect(15, y, 4, 38);
      c.fillRect(ARENA_WIDTH - 19, y, 4, 38);
    }

    // Central sector ring & watermark
    c.strokeStyle = this.c("deck-line");
    c.lineWidth = 2;
    c.beginPath();
    c.arc(360, 550, 120, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(360, 550, 105, 0, Math.PI * 2);
    c.stroke();

    c.font = "bold 22px monospace";
    c.fillStyle = accent;
    c.globalAlpha = 0.28;
    c.textAlign = "center";
    c.fillText(this.floorTag.split("//")[0]?.trim() ?? "SECTOR 07", 360, 546);
    c.font = "12px monospace";
    c.fillText(this.floorTag.split("//")[1]?.trim() ?? "CONTAINMENT ZONE", 360, 572);
    c.globalAlpha = 1;
  }

  private hero() {
    const c = this.ctx,
      p = this.player;
    const trimColor =
      this.knightClass === "vanguard"
        ? this.c("gold")
        : this.knightClass === "spectre" || this.knightClass === "valkyrie"
          ? this.c("ice")
          : this.knightClass === "pyro"
            ? this.c("magma")
            : this.knightClass === "titan"
              ? this.c("violet")
              : this.c("energy");
    c.save();
    c.translate(p.x, p.y);
    if (this.knightClass === "titan") {
      c.scale(1.14, 1.14);
    }
    if (this.shadowSprite) {
      c.drawImage(this.shadowSprite, -24, -8, 48, 30);
    } else {
      c.fillStyle = this.c("ink");
      c.beginPath();
      c.ellipse(0, 7, 21, 13, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (p.hurt > 0 && Math.floor(p.hurt * 16) % 2 === 0) c.globalAlpha = 0.55;

    // Class-specific back gear (wings / fuel tanks / rocket pods)
    if (this.knightClass === "valkyrie") {
      const wingPulse = Math.sin(this.time * 6) * 2.5;
      c.save();
      for (const side of [-1, 1]) {
        c.globalAlpha = 0.42;
        this.path(
          [
            [side * 8, -7],
            [side * (31 + wingPulse), -24],
            [side * (26 + wingPulse * 0.6), -6],
            [side * (20 + wingPulse * 0.4), 5],
            [side * 9, 3],
          ],
          this.c("ice"),
          this.c("gold"),
        );
        c.globalAlpha = 0.9;
        c.strokeStyle = this.c("gold");
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(side * 8, -5);
        c.lineTo(side * (27 + wingPulse), -19);
        c.stroke();
      }
      c.restore();
    } else if (this.knightClass === "pyro") {
      for (const side of [-1, 1]) {
        c.fillStyle = this.c("metal-dark");
        c.strokeStyle = this.c("magma");
        c.lineWidth = 1.5;
        c.fillRect(side * 12 - 4, -18, 8, 17);
        c.strokeRect(side * 12 - 4, -18, 8, 17);
        c.fillStyle = this.c("magma");
        c.fillRect(side * 12 - 3, -15, 6, 3);
      }
    } else if (this.knightClass === "titan") {
      for (const side of [-1, 1]) {
        c.fillStyle = this.c("metal-dark");
        c.strokeStyle = this.c("violet");
        c.lineWidth = 1.6;
        c.fillRect(side * 17 - 5, -19, 10, 15);
        c.strokeRect(side * 17 - 5, -19, 10, 15);
        c.fillStyle = this.c("violet");
        c.fillRect(side * 17 - 3, -21, 2, 3);
        c.fillRect(side * 17 + 1, -21, 2, 3);
      }
    }

    const leg = Math.sin(p.step) * 4;
    this.path(
      [
        [-11, 8],
        [-3, 8],
        [-2, 22 + leg],
        [-12, 22 + leg],
        [-14, 18 + leg],
      ],
      this.c("metal-dark"),
      this.c("metal"),
    );
    this.path(
      [
        [3, 8],
        [11, 8],
        [14, 18 - leg],
        [12, 22 - leg],
        [2, 22 - leg],
      ],
      this.c("metal-dark"),
      this.c("metal"),
    );
    this.path(
      [
        [-14, -12],
        [-20, -7],
        [-18, 6],
        [-11, 9],
        [11, 9],
        [18, 6],
        [20, -7],
        [14, -12],
      ],
      this.c("metal"),
      this.knightClass === "sentinel" ? this.c("metal-light") : trimColor,
    );
    this.path(
      [
        [-9, -14],
        [9, -14],
        [12, -4],
        [8, 11],
        [-8, 11],
        [-12, -4],
      ],
      this.c("metal-dark"),
      this.c("metal-light"),
    );
    this.path(
      [
        [-6, -10],
        [6, -10],
        [8, 1],
        [0, 7],
        [-8, 1],
      ],
      this.knightClass === "valkyrie" ? this.c("gold") : this.c("metal"),
      this.knightClass === "sentinel" ? this.c("metal-light") : trimColor,
    );
    this.path(
      [
        [-18, -9],
        [-12, -13],
        [-9, -4],
        [-17, 0],
      ],
      this.knightClass === "valkyrie" ? this.c("gold") : this.c("metal-light"),
    );
    this.path(
      [
        [18, -9],
        [12, -13],
        [9, -4],
        [17, 0],
      ],
      this.knightClass === "valkyrie" ? this.c("gold") : this.c("metal-light"),
    );
    this.path(
      [
        [-8, -16],
        [-4, -21],
        [4, -21],
        [8, -16],
        [7, -5],
        [0, -1],
        [-7, -5],
      ],
      this.c("metal-dark"),
      this.knightClass === "sentinel" ? this.c("metal-light") : trimColor,
    );
    const visorColor = this.slowTimer > 0 ? this.c("ice") : trimColor;
    const prevAlpha = c.globalAlpha;
    c.globalAlpha = prevAlpha * 0.28;
    this.path(
      [
        [-8, -14],
        [0, -11],
        [8, -14],
        [7, -7],
        [0, -4],
        [-7, -7],
      ],
      visorColor,
    );
    c.globalAlpha = prevAlpha;
    this.path(
      [
        [-6, -13],
        [0, -10],
        [6, -13],
        [5, -8],
        [0, -6],
        [-5, -8],
      ],
      visorColor,
    );
    c.save();
    c.rotate(p.aim);
    this.path(
      [
        [3, -5],
        [17, -7],
        [23, -5],
        [23, 5],
        [17, 7],
        [3, 5],
      ],
      this.c("metal-dark"),
      this.c("metal-light"),
    );
    c.fillStyle = this.c("metal-light");
    if (this.knightClass === "spectre") {
      c.fillRect(18, -3, 24, 6);
      c.fillStyle = trimColor;
      c.fillRect(22, -1, 20, 2);
    } else if (this.knightClass === "vanguard") {
      c.fillRect(17, -7, 14, 14);
      c.fillStyle = trimColor;
      c.fillRect(23, -5, 8, 2);
      c.fillRect(23, 3, 8, 2);
    } else if (this.knightClass === "pyro") {
      c.fillRect(17, -6, 17, 4);
      c.fillRect(17, 2, 17, 4);
      c.fillStyle = trimColor;
      c.fillRect(32, -5, 4, 2);
      c.fillRect(32, 3, 4, 2);
      c.fillStyle = this.c("gold");
      c.beginPath();
      c.arc(38, 0, 3.2 + Math.sin(this.time * 24) * 0.8, 0, Math.PI * 2);
      c.fill();
    } else if (this.knightClass === "valkyrie") {
      c.fillStyle = this.c("gold");
      c.fillRect(16, -2, 12, 4);
      const valkAlpha = c.globalAlpha;
      c.globalAlpha = valkAlpha * 0.3;
      this.path(
        [
          [24, -6],
          [46, 0],
          [24, 6],
        ],
        trimColor,
      );
      c.globalAlpha = valkAlpha;
      this.path(
        [
          [26, -4],
          [43, 0],
          [26, 4],
        ],
        trimColor,
      );
    } else if (this.knightClass === "titan") {
      c.fillStyle = this.c("metal");
      c.fillRect(15, -8, 18, 6);
      c.fillRect(15, 2, 18, 6);
      c.fillStyle = trimColor;
      c.fillRect(28, -7, 6, 4);
      c.fillRect(28, 3, 6, 4);
    } else {
      c.fillRect(18, -6, 17, 3);
      c.fillRect(18, 3, 17, 3);
      c.fillStyle = trimColor;
      c.fillRect(25, -5, 11, 1);
      c.fillRect(25, 4, 11, 1);
    }
    c.restore();
    if (this.slowTimer > 0) {
      c.strokeStyle = this.c("ice");
      c.lineWidth = 2;
      c.globalAlpha = 0.6;
      c.beginPath();
      c.arc(0, 0, 26, 0, Math.PI * 2);
      c.stroke();
    }
    if (this.overdriveTimer > 0) {
      c.strokeStyle = this.c("gold");
      c.lineWidth = 2.5;
      c.globalAlpha = 0.55 + 0.35 * Math.sin(this.time * 12);
      c.beginPath();
      c.arc(0, 0, 31, 0, Math.PI * 2);
      c.stroke();
    }
    if (this.dashInvuln > 0) {
      c.strokeStyle = this.c("ice");
      c.lineWidth = 3;
      c.globalAlpha = 0.8;
      c.beginPath();
      c.arc(0, 0, 29, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  private monster(e: Enemy) {
    const c = this.ctx;
    const chGlow = this.enemyAccentColor(e);
    const trait = this.effectiveTrait(e);
    c.save();
    c.translate(e.x, e.y);
    c.rotate(e.angle + Math.PI / 2);
    if (this.shadowSprite) {
      c.drawImage(this.shadowSprite, -e.r * 1.15, 4 - e.r * 0.8, e.r * 2.3, e.r * 1.6);
    } else {
      c.fillStyle = this.c("ink");
      c.beginPath();
      c.ellipse(0, 4, e.r, e.r * 0.7, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (e.flash > 0) c.globalAlpha = 0.6;

    if (e.elite) {
      c.strokeStyle = this.c("gold");
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(0, 0, e.r + 3, 0, Math.PI * 2);
      c.stroke();
    }

    if (e.kind === "swarm") {
      c.strokeStyle = this.c("metal-light");
      c.lineWidth = 2;
      for (let j = 0; j < 3; j++)
        for (const side of [-1, 1]) {
          const s = Math.sin(this.time * 15 + j * 2) * 4;
          c.beginPath();
          c.moveTo(side * 6, j * 7 - 8);
          c.lineTo(side * (16 + s), j * 7 - 13);
          c.lineTo(side * (19 + s), j * 7 - 4);
          c.stroke();
        }
      this.path(
        [
          [0, -19],
          [-5, -12],
          [-9, -7],
          [-8, 7],
          [-4, 14],
          [0, 10],
          [4, 14],
          [8, 7],
          [9, -7],
          [5, -12],
        ],
        this.c("metal-dark"),
        trait === "standard" ? this.c("metal-light") : chGlow,
      );
      this.path(
        [
          [0, -10],
          [-4, -3],
          [0, 8],
          [4, -3],
        ],
        chGlow,
      );
      c.fillStyle = chGlow;
      c.fillRect(-6, -10, 3, 3);
      c.fillRect(3, -10, 3, 3);
    } else if (e.kind === "drone") {
      const ringColor =
        trait === "fire"
          ? this.c("magma")
          : trait === "acid"
            ? this.c("toxic")
            : trait === "crimson"
              ? this.c("crimson")
              : this.c("ice");
      c.rotate(this.time);
      c.strokeStyle = ringColor;
      const baseAlpha = c.globalAlpha;
      c.beginPath();
      c.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
      c.globalAlpha = baseAlpha * 0.25;
      c.lineWidth = 5;
      c.stroke();
      c.globalAlpha = baseAlpha;
      c.lineWidth = 2;
      c.stroke();
      c.rotate(-this.time);
      this.path(
        [
          [-15, -3],
          [-7, -12],
          [7, -12],
          [15, -3],
          [8, 10],
          [-8, 10],
        ],
        this.c("metal"),
        this.c("metal-light"),
      );
      c.fillStyle = e.timer > 2.2 ? this.c("danger") : ringColor;
      c.beginPath();
      c.arc(0, -2, e.timer > 2.2 ? 7 : 4, 0, Math.PI * 2);
      c.fill();
    } else if (e.kind === "creeper") {
      const blink = e.fuse !== undefined && Math.floor(this.time * 22) % 2 === 0;
      const coreColor = blink ? this.c("text") : this.c("magma");
      if (e.fuse !== undefined) {
        c.strokeStyle = this.c("danger");
        c.lineWidth = 1.5;
        c.globalAlpha = 0.55;
        c.beginPath();
        c.arc(0, 0, 24 + (0.72 - e.fuse) * 58, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = 1;
      }
      for (const side of [-1, 1]) {
        c.strokeStyle = this.c("metal-light");
        c.lineWidth = 2;
        for (let k = -1; k <= 1; k += 2) {
          c.beginPath();
          c.moveTo(side * 6, k * 5);
          c.lineTo(side * 16, k * 10);
          c.stroke();
        }
      }
      this.path(
        [
          [0, -15],
          [11, -5],
          [13, 6],
          [0, 14],
          [-13, 6],
          [-11, -5],
        ],
        this.c("metal-dark"),
        this.c("magma"),
      );
      c.fillStyle = coreColor;
      c.beginPath();
      c.arc(0, 2, e.fuse !== undefined ? 7 : 5, 0, Math.PI * 2);
      c.fill();
    } else if (e.kind === "stalker") {
      // Sleek swept-wing Stalker assassin
      for (const side of [-1, 1]) {
        this.path(
          [
            [side * 4, -15],
            [side * 17, 2],
            [side * 11, 14],
            [side * 3, 6],
          ],
          this.c("metal"),
          this.c("danger"),
        );
      }
      this.path(
        [
          [0, -19],
          [7, -4],
          [5, 13],
          [0, 17],
          [-5, 13],
          [-7, -4],
        ],
        this.c("metal-dark"),
        e.stalkerState ? this.c("gold") : this.c("danger"),
      );
      c.fillStyle = e.stalkerState ? this.c("gold") : this.c("danger");
      c.fillRect(-3, -11, 6, 4);
    } else if (e.kind === "aegis") {
      // Heavy Shieldbearer Brute + glowing front energy barrier
      this.path(
        [
          [-15, -14],
          [15, -14],
          [19, -2],
          [14, 15],
          [-14, 15],
          [-19, -2],
        ],
        this.c("metal-dark"),
        this.c("metal-light"),
      );
      this.path(
        [
          [-9, -10],
          [9, -10],
          [11, 6],
          [-11, 6],
        ],
        this.c("metal"),
        this.c("ice"),
      );
      c.fillStyle = this.c("ice");
      c.fillRect(-7, -14, 14, 4);
      // Curved front energy shield facing local -Y (which maps to e.angle)
      const flash = (e.shieldFlash ?? 0) > 0;
      const shieldAlpha = c.globalAlpha;
      c.strokeStyle = flash ? this.c("text") : this.c("ice");
      c.beginPath();
      c.arc(0, 0, e.r + 5, -Math.PI / 2 - 1.0, -Math.PI / 2 + 1.0);
      c.globalAlpha = shieldAlpha * 0.28;
      c.lineWidth = flash ? 11 : 8;
      c.stroke();
      c.globalAlpha = shieldAlpha;
      c.lineWidth = flash ? 5 : 3.5;
      c.stroke();
    } else if (e.kind !== "boss") {
      // Standard Brute silhouette
      const coreColor =
        trait === "ice"
          ? this.c("ice")
          : trait === "acid"
            ? this.c("toxic")
            : trait === "crimson"
              ? this.c("crimson")
              : this.c("magma");
      for (const side of [-1, 1]) {
        this.path(
          [
            [side * 8, 9],
            [side * 19, 8],
            [side * 19, 21],
            [side * 7, 21],
          ],
          this.c("metal-dark"),
          this.c("metal"),
        );
        this.path(
          [
            [side * 10, -14],
            [side * 23, -9],
            [side * 25, 8],
            [side * 12, 11],
          ],
          this.c("metal"),
          this.c("metal-light"),
        );
      }
      this.path(
        [
          [-12, -17],
          [12, -17],
          [16, -8],
          [12, 15],
          [-12, 15],
          [-16, -8],
        ],
        this.c("metal-dark"),
        this.c("metal-light"),
      );
      this.path(
        [
          [-9, -10],
          [-2, -3],
          [-5, 3],
          [2, 8],
          [5, 15],
          [8, 0],
          [2, -5],
          [4, -13],
        ],
        coreColor,
      );
      this.path(
        [
          [-8, -20],
          [8, -20],
          [10, -12],
          [5, -6],
          [-5, -6],
          [-10, -12],
        ],
        this.c("metal"),
        this.c("metal-light"),
      );
      c.fillStyle = this.c("danger");
      c.fillRect(-6, -14, 12, 3);
    } else if (!e.isFinal && e.miniArchetype) {
      // Wave-5 Mini-Bosses (scaled 2.0x)
      c.scale(2.0, 2.0);
      const arch = e.miniArchetype;
      if (arch === "aegis") {
        // Biome 1: Giant Aegis Shielded
        this.path(
          [
            [-17, -15],
            [17, -15],
            [21, -2],
            [15, 17],
            [-15, 17],
            [-21, -2],
          ],
          this.c("metal-dark"),
          this.c("metal-light"),
        );
        this.path(
          [
            [-10, -11],
            [10, -11],
            [12, 8],
            [-12, 8],
          ],
          this.c("metal"),
          this.c("ice"),
        );
        c.fillStyle = this.c("ice");
        c.fillRect(-8, -15, 16, 4);
        const flash = (e.shieldFlash ?? 0) > 0;
        const shieldAlpha = c.globalAlpha;
        c.strokeStyle = flash ? this.c("text") : this.c("ice");
        c.beginPath();
        c.arc(0, 0, 25, -Math.PI / 2 - 1.05, -Math.PI / 2 + 1.05);
        c.globalAlpha = shieldAlpha * 0.3;
        c.lineWidth = flash ? 8 : 6;
        c.stroke();
        c.globalAlpha = shieldAlpha;
        c.lineWidth = flash ? 4 : 2.6;
        c.stroke();
      } else if (arch === "creeper") {
        // Biome 2: Giant Volatile Creeper
        const blink = e.miniFuse !== undefined && Math.floor(this.time * 20) % 2 === 0;
        if (e.miniFuse !== undefined) {
          c.strokeStyle = this.c("danger");
          c.lineWidth = 1.6;
          c.globalAlpha = 0.7;
          c.beginPath();
          c.arc(0, 0, 24 + (1.05 - e.miniFuse) * 32, 0, Math.PI * 2);
          c.stroke();
          c.globalAlpha = 1;
        }
        c.strokeStyle = this.c("magma");
        c.lineWidth = 2.2;
        for (const side of [-1, 1]) {
          for (let k = -1; k <= 1; k++) {
            c.beginPath();
            c.moveTo(side * 8, k * 6);
            c.lineTo(side * 20, k * 10 - 2);
            c.stroke();
          }
        }
        this.path(
          [
            [0, -18],
            [14, -7],
            [16, 8],
            [0, 17],
            [-16, 8],
            [-14, -7],
          ],
          this.c("metal-dark"),
          this.c("magma"),
        );
        c.fillStyle = blink ? this.c("text") : this.c("gold");
        c.beginPath();
        c.arc(0, 1, e.miniFuse !== undefined ? 7.5 : 5.5, 0, Math.PI * 2);
        c.fill();
      } else if (arch === "drone") {
        // Biome 3: Giant Twin-Laser Drone
        c.save();
        c.rotate(this.time * 1.4);
        c.strokeStyle = this.c("ice");
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2);
        c.stroke();
        c.rotate(-this.time * 2.8);
        c.beginPath();
        c.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
        for (const side of [-1, 1]) {
          c.fillStyle = this.c("metal-light");
          c.fillRect(side * 7 - 2, -21, 4, 14);
          c.fillStyle = this.c("ice");
          c.fillRect(side * 7 - 1.5, -22, 3, 4);
        }
        this.path(
          [
            [-14, -6],
            [-7, -14],
            [7, -14],
            [14, -6],
            [10, 12],
            [-10, 12],
          ],
          this.c("metal"),
          this.c("ice"),
        );
        c.fillStyle = this.c("ice");
        c.beginPath();
        c.arc(0, -1, 5, 0, Math.PI * 2);
        c.fill();
      } else if (arch === "acid") {
        // Biome 4: Giant Acid Harvester
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * 10, -8],
              [side * 23, -18],
              [side * 19, 2],
              [side * 11, 4],
            ],
            this.c("metal-light"),
            this.c("toxic"),
          );
          c.fillStyle = this.c("toxic");
          c.beginPath();
          c.arc(side * 12, 8, 6, 0, Math.PI * 2);
          c.fill();
        }
        this.path(
          [
            [0, -18],
            [12, -8],
            [13, 12],
            [0, 18],
            [-13, 12],
            [-12, -8],
          ],
          this.c("metal-dark"),
          this.c("toxic"),
        );
        c.fillStyle = this.c("energy");
        c.beginPath();
        c.arc(0, -2, 5.5, 0, Math.PI * 2);
        c.fill();
      } else {
        // Biome 5: Giant Swift Stalker
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * 5, -16],
              [side * 22, 2],
              [side * 14, 16],
              [side * 4, 7],
            ],
            this.c("metal"),
            this.c("crimson"),
          );
        }
        this.path(
          [
            [0, -21],
            [9, -5],
            [7, 15],
            [0, 19],
            [-7, 15],
            [-9, -5],
          ],
          this.c("metal-dark"),
          e.chargeState ? this.c("gold") : this.c("crimson"),
        );
        c.fillStyle = e.chargeState ? this.c("gold") : this.c("crimson");
        c.fillRect(-4, -12, 8, 4);
      }
    } else {
      // Chapter Final Boss / 5 Act Final Bosses
      const f = e.isActBoss ? 2.65 : 2.25;
      c.scale(f, f);
      const coreColor =
        trait === "ice"
          ? this.c("ice")
          : trait === "acid"
            ? this.c("toxic")
            : trait === "crimson"
              ? this.c("crimson")
              : trait === "fire"
                ? this.c("magma")
                : this.c("energy");

      if (e.isActBoss && trait === "standard") {
        // Act I: Cyber-Behemoth MK-I (Dual Shoulder Rocket Pods)
        for (const side of [-1, 1]) {
          c.fillStyle = this.c("metal-dark");
          c.strokeStyle = this.c("energy");
          c.lineWidth = 1.5;
          c.fillRect(side * 19 - 5, -15, 10, 18);
          c.strokeRect(side * 19 - 5, -15, 10, 18);
          c.fillStyle = this.c("danger");
          for (let cell = 0; cell < 3; cell++) {
            c.fillRect(side * 19 - 3, -12 + cell * 5, 6, 3);
          }
        }
        this.path(
          [
            [-14, -18],
            [14, -18],
            [18, -6],
            [14, 17],
            [-14, 17],
            [-18, -6],
          ],
          this.c("metal-dark"),
          this.c("energy"),
        );
        this.path(
          [
            [-8, -11],
            [8, -11],
            [10, 8],
            [-10, 8],
          ],
          this.c("metal"),
          this.c("metal-light"),
        );
        c.fillStyle = e.chargeState ? this.c("danger") : this.c("energy");
        c.beginPath();
        c.arc(0, -1, 5.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = this.c("danger");
        c.fillRect(-7, -16, 14, 3);
      } else if (e.isActBoss && trait === "fire") {
        // Act II: Inferno Colossus (Rotating Molten Core Ring)
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * 12, -15],
              [side * 24, -10],
              [side * 22, 10],
              [side * 11, 14],
            ],
            this.c("metal-dark"),
            this.c("magma"),
          );
        }
        this.path(
          [
            [0, -20],
            [15, -10],
            [15, 11],
            [0, 19],
            [-15, 11],
            [-15, -10],
          ],
          this.c("metal-dark"),
          this.c("gold"),
        );
        c.save();
        c.rotate(this.time * 2.1);
        c.strokeStyle = this.c("magma");
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, 0, 11, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = this.c("gold");
        for (let k = 0; k < 4; k++) {
          const ka = (k * Math.PI) / 2;
          c.fillRect(Math.cos(ka) * 10 - 2, Math.sin(ka) * 10 - 2, 4, 4);
        }
        c.restore();
        c.fillStyle = this.c("gold");
        c.beginPath();
        c.arc(0, 0, 5, 0, Math.PI * 2);
        c.fill();
      } else if (e.isActBoss && trait === "ice") {
        // Act III: Absolute Zero Mech (Hexagonal Ice Crystal + 3 Orbiting Crystal Shields)
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 - Math.PI / 6;
          const vx = Math.cos(a) * 17;
          const vy = Math.sin(a) * 17;
          if (k === 0) c.moveTo(vx, vy);
          else c.lineTo(vx, vy);
        }
        c.closePath();
        c.fillStyle = this.c("metal-dark");
        c.fill();
        c.strokeStyle = this.c("ice");
        c.lineWidth = 1.8;
        c.stroke();
        this.path(
          [
            [0, -11],
            [9, 0],
            [0, 11],
            [-9, 0],
          ],
          this.c("ice"),
          this.c("text"),
        );
        // 3 orbiting crystal shield plates
        for (let s = 0; s < 3; s++) {
          const sa = this.time * 1.6 + (s * Math.PI * 2) / 3;
          c.save();
          c.rotate(sa);
          this.path(
            [
              [-5, -25],
              [5, -25],
              [8, -21],
              [-8, -21],
            ],
            this.c("ice"),
            this.c("text"),
          );
          c.restore();
        }
      } else if (e.isActBoss && trait === "acid") {
        // Act IV: Plague Queen (Articulated Tentacles + Pulsing Spore Sacs)
        c.strokeStyle = this.c("toxic");
        c.lineWidth = 2.4;
        for (const side of [-1, 1]) {
          for (let t = 0; t < 2; t++) {
            const wave = Math.sin(this.time * 4.5 + t * 1.8 + side) * 4;
            c.beginPath();
            c.moveTo(side * 10, -2 + t * 8);
            c.quadraticCurveTo(side * 19, 3 + t * 9 + wave, side * 24, 12 + t * 7 - wave);
            c.stroke();
          }
          const sacR = 4.5 + Math.sin(this.time * 5 + side) * 0.9;
          c.fillStyle = this.c("toxic");
          c.beginPath();
          c.arc(side * 12, 8, sacR, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = this.c("energy");
          c.beginPath();
          c.arc(side * 12, 8, sacR * 0.45, 0, Math.PI * 2);
          c.fill();
        }
        this.path(
          [
            [0, -20],
            [13, -9],
            [11, 15],
            [0, 19],
            [-11, 15],
            [-13, -9],
          ],
          this.c("metal-dark"),
          this.c("toxic"),
        );
        c.fillStyle = this.c("energy");
        c.fillRect(-5, -13, 10, 4);
      } else if (e.isActBoss && trait === "crimson") {
        // Act V: Omega Hive Nexus (Gold-Crimson Crown + Counter-Rotating Energy Rings)
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * 8, -14],
              [side * 24, -4],
              [side * 20, 14],
              [side * 9, 10],
            ],
            this.c("metal-dark"),
            this.c("crimson"),
          );
        }
        // Counter-rotating energy rings
        c.save();
        c.rotate(this.time * 1.7);
        c.strokeStyle = this.c("crimson");
        c.lineWidth = 2;
        c.setLineDash([8, 5]);
        c.beginPath();
        c.arc(0, 0, 22, 0, Math.PI * 2);
        c.stroke();
        c.rotate(-this.time * 3.4);
        c.strokeStyle = this.c("gold");
        c.setLineDash([6, 6]);
        c.beginPath();
        c.arc(0, 0, 18, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.restore();
        // Core & Gold-Crimson Crown Crest
        this.path(
          [
            [0, -22],
            [12, -10],
            [14, 8],
            [0, 18],
            [-14, 8],
            [-12, -10],
          ],
          this.c("metal-dark"),
          this.c("gold"),
        );
        this.path(
          [
            [-11, -14],
            [-6, -24],
            [0, -18],
            [6, -24],
            [11, -14],
          ],
          this.c("gold"),
          this.c("crimson"),
        );
        c.fillStyle = this.c("crimson");
        c.beginPath();
        c.arc(0, 0, 5.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = this.c("gold");
        c.beginPath();
        c.arc(0, 0, 2.5, 0, Math.PI * 2);
        c.fill();
      } else {
        // Intermediate Chapter Final Bosses (1..9, 11..19, etc.)
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * 8, 9],
              [side * 19, 8],
              [side * 19, 21],
              [side * 7, 21],
            ],
            this.c("metal-dark"),
            this.c("metal"),
          );
          this.path(
            [
              [side * 10, -14],
              [side * 23, -9],
              [side * 25, 8],
              [side * 12, 11],
            ],
            this.c("metal"),
            this.c("metal-light"),
          );
        }
        this.path(
          [
            [-12, -17],
            [12, -17],
            [16, -8],
            [12, 15],
            [-12, 15],
            [-16, -8],
          ],
          this.c("metal-dark"),
          coreColor,
        );
        this.path(
          [
            [-9, -10],
            [-2, -3],
            [-5, 3],
            [2, 8],
            [5, 15],
            [8, 0],
            [2, -5],
            [4, -13],
          ],
          coreColor,
        );
        this.path(
          [
            [-8, -20],
            [8, -20],
            [10, -12],
            [5, -6],
            [-5, -6],
            [-10, -12],
          ],
          this.c("metal"),
          this.c("metal-light"),
        );
        const eyeAlpha = c.globalAlpha;
        c.fillStyle = this.c("gold");
        c.globalAlpha = eyeAlpha * 0.28;
        c.fillRect(-8, -15, 16, 5);
        c.globalAlpha = eyeAlpha;
        c.fillRect(-6, -14, 12, 3);
        for (const side of [-1, 1]) {
          c.fillStyle = this.c("metal-light");
          c.fillRect(side * 18 - 3, -26, 6, 21);
          c.fillStyle = coreColor;
          c.fillRect(side * 18 - 2, -27, 4, 4);
        }
        c.strokeStyle = coreColor;
        c.strokeRect(-22, -8, 9, 16);
        c.strokeRect(13, -8, 9, 16);
      }
    }

    // Biome-specific vector body accents on normal enemies (no shadowBlur)
    if (e.kind !== "boss" && trait !== "standard") {
      const sideOffset = e.r * 0.72;
      if (trait === "fire") {
        // Magma shoulder spikes
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * sideOffset, -4],
              [side * (sideOffset + 6), -8],
              [side * (sideOffset + 2), 3],
            ],
            this.c("magma"),
            this.c("gold"),
          );
        }
      } else if (trait === "ice") {
        // Angular crystal armor plates
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * (sideOffset - 1), -7],
              [side * (sideOffset + 5), -2],
              [side * (sideOffset + 3), 6],
              [side * (sideOffset - 2), 3],
            ],
            this.c("ice"),
            this.c("text"),
          );
        }
      } else if (trait === "acid") {
        // Glowing toxic acid sacs
        for (const side of [-1, 1]) {
          c.fillStyle = this.c("toxic");
          c.beginPath();
          c.arc(side * (sideOffset + 1), 2, 3.6, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = this.c("energy");
          c.fillRect(side * (sideOffset + 1) - 1, 1, 2, 2);
        }
      } else if (trait === "crimson") {
        // Swept crimson hive fins
        for (const side of [-1, 1]) {
          this.path(
            [
              [side * (sideOffset - 2), -5],
              [side * (sideOffset + 7), 4],
              [side * (sideOffset + 2), 9],
              [side * (sideOffset - 2), 4],
            ],
            this.c("crimson"),
            this.c("gold"),
          );
        }
      }
    }

    if ((e.burnTimer ?? 0) > 0) {
      c.strokeStyle = this.c("magma");
      c.fillStyle = this.c("magma");
      c.globalAlpha = 0.28;
      c.beginPath();
      c.arc(0, 0, e.r + 2, 0, Math.PI * 2);
      c.fill();
    }
    if ((e.freeze ?? 0) > 0) {
      c.strokeStyle = this.c("ice");
      c.fillStyle = this.c("ice");
      c.globalAlpha = 0.35;
      c.beginPath();
      c.arc(0, 0, e.r + 2, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.85;
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
    if (e.kind === "boss" && e.enraged) {
      const auraColor = e.isFinal ? this.c("gold") : this.c("danger");
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 10);
      c.save();
      c.strokeStyle = auraColor;
      c.beginPath();
      c.arc(e.x, e.y, e.r + 7 + pulse * 4, 0, Math.PI * 2);
      c.globalAlpha = (0.35 + pulse * 0.35) * 0.32;
      c.lineWidth = 8 + pulse * 2;
      c.stroke();
      c.globalAlpha = 0.35 + pulse * 0.35;
      c.lineWidth = 2.5 + pulse * 1.5;
      c.stroke();
      if ((e.enrageFxTimer ?? 0) > 0) {
        const fxProg = 1 - (e.enrageFxTimer ?? 0) / 1.15;
        c.globalAlpha = Math.max(0, 0.9 * (1 - fxProg));
        c.lineWidth = 4;
        c.beginPath();
        c.arc(e.x, e.y, e.r + 10 + fxProg * 42, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }
    if (e.kind === "boss" && !e.isFinal && e.hp > 0) {
      const barW = Math.max(82, e.r * 2.15);
      const barH = 7;
      const bx = e.x - barW / 2 + 5;
      const by = Math.max(18, e.y - e.r - 18);
      const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.max)));

      // Small boss crown/skull badge directly left of the Mini Boss health bar
      const iconX = bx - 9;
      const iconY = by + barH / 2;
      c.fillStyle = this.c("ink");
      c.fillRect(iconX - 5, iconY - 5, 10, 10);
      c.strokeStyle = this.c("danger");
      c.lineWidth = 1;
      c.strokeRect(iconX - 5, iconY - 5, 10, 10);
      this.path(
        [
          [iconX - 3.5, iconY + 2.5],
          [iconX - 3.5, iconY - 2],
          [iconX - 1.5, iconY],
          [iconX, iconY - 3],
          [iconX + 1.5, iconY],
          [iconX + 3.5, iconY - 2],
          [iconX + 3.5, iconY + 2.5],
        ],
        this.c("gold"),
      );

      c.fillStyle = this.c("ink");
      c.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
      c.strokeStyle = this.c("danger");
      c.lineWidth = 1.2;
      c.strokeRect(bx - 1, by - 1, barW + 2, barH + 2);
      c.fillStyle = this.c("danger");
      c.fillRect(bx, by, barW * pct, barH);
      if (pct > 0) {
        c.fillStyle = this.c("gold");
        c.globalAlpha = 0.45;
        c.fillRect(bx, by, barW * pct, 1.5);
        c.globalAlpha = 1;
      }
    }
    if (
      e.hp < e.max &&
      e.kind !== "boss" &&
      (e.kind === "brute" || e.kind === "aegis" || e.elite)
    ) {
      const barW = Math.max(30, e.r * 2.1);
      const bx = e.x - barW / 2;
      const by = e.y - e.r - 12;
      const pct = Math.max(0, e.hp / e.max);
      c.fillStyle = this.c("ink");
      c.fillRect(bx - 1, by - 1, barW + 2, 6);
      c.strokeStyle = e.elite ? this.c("gold") : this.c("metal-light");
      c.lineWidth = 1;
      c.strokeRect(bx - 1, by - 1, barW + 2, 6);
      c.fillStyle = e.elite
        ? this.c("gold")
        : e.kind === "aegis"
          ? this.c("ice")
          : this.c("danger");
      c.fillRect(bx, by, barW * pct, 4);
    }
  }

  private render() {
    const c = this.ctx;
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    c.fillStyle = this.c("deck");
    c.fillRect(0, 0, this.width, this.height);
    this.camera.x = Math.max(0, Math.min(720 - this.width, this.player.x - this.width / 2));
    this.camera.y = Math.max(
      0,
      Math.min(Math.max(0, 1100 - this.height), this.player.y - this.height / 2),
    );
    c.save();
    c.translate(
      -this.camera.x + (Math.random() - 0.5) * this.shake,
      -this.camera.y + (Math.random() - 0.5) * this.shake,
    );
    c.drawImage(this.floor, 0, 0);

    // Lightweight animated floor overlays (cached Path2D & pre-rendered glow/mist sprites)
    if (this.mode === "endless") {
      c.save();
      c.translate(360, 550);
      c.rotate(this.time * 0.18);
      c.strokeStyle = this.c("gold");
      c.globalAlpha = 0.22;
      c.lineWidth = 1.5;
      c.setLineDash([14, 10]);
      c.beginPath();
      c.arc(0, 0, 138, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    } else if (this.biome === 1 && this.accentGlowSprite) {
      for (const b of this.beacons) {
        if (
          b.x < this.camera.x - 30 ||
          b.x > this.camera.x + this.width + 30 ||
          b.y < this.camera.y - 30 ||
          b.y > this.camera.y + this.height + 30
        )
          continue;
        const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(this.time * 3.8 + b.phase));
        c.globalAlpha = pulse * 0.75;
        c.drawImage(this.accentGlowSprite, b.x - 22, b.y - 22);
      }
      c.globalAlpha = 1;
    } else if (this.biome === 2 && this.pulsePaths.length > 0) {
      c.save();
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = this.c("gold");
      c.lineWidth = 3;
      c.globalAlpha = 0.22 + 0.2 * Math.sin(this.time * 2.5);
      for (const p of this.pulsePaths) c.stroke(p);
      c.restore();
    } else if (this.biome === 3 && this.mistSprite) {
      c.save();
      for (let i = 0; i < 3; i++) {
        const mx = ((this.time * (18 + i * 6) + i * 260) % (ARENA_WIDTH + 240)) - 120;
        const my = 180 + i * 320;
        if (my + 90 < this.camera.y || my > this.camera.y + this.height) continue;
        c.globalAlpha = 0.24;
        c.drawImage(this.mistSprite, mx, my);
      }
      c.restore();
    } else if (this.biome === 5 && this.pulsePaths.length > 0) {
      const beat = Math.pow(Math.max(0, Math.sin(this.time * 2.6)), 3);
      c.save();
      c.strokeStyle = this.c("crimson");
      c.lineWidth = 4;
      c.globalAlpha = 0.14 + beat * 0.42;
      for (const p of this.pulsePaths) c.stroke(p);
      if (this.hiveCoreGlowSprite) {
        c.globalAlpha = 0.25 + beat * 0.4;
        c.drawImage(this.hiveCoreGlowSprite, 340, 530);
      }
      c.restore();
    }

    // Viewport-culled ambient atmospheric motes
    for (const m of this.motes) {
      if (
        m.x < this.camera.x - 12 ||
        m.x > this.camera.x + this.width + 12 ||
        m.y < this.camera.y - 12 ||
        m.y > this.camera.y + this.height + 12
      )
        continue;
      c.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
      c.fillStyle = m.color;
      c.fillRect(m.x - m.size * 0.5, m.y - m.size * 0.5, m.size, m.size);
    }
    c.globalAlpha = 1;

    const viewLeft = this.camera.x - 40;
    const viewRight = this.camera.x + this.width + 40;
    const viewTop = this.camera.y - 40;
    const viewBottom = this.camera.y + this.height + 40;

    for (const puddle of this.puddles) {
      if (
        puddle.x + puddle.r < viewLeft ||
        puddle.x - puddle.r > viewRight ||
        puddle.y + puddle.r < viewTop ||
        puddle.y - puddle.r > viewBottom
      )
        continue;
      const fade = Math.min(1, puddle.life / 1.0);
      const isLava = puddle.kind === "lava";
      c.fillStyle = this.c(isLava ? "magma" : "toxic");
      c.globalAlpha = (isLava ? 0.24 : 0.16) * fade;
      c.beginPath();
      c.arc(puddle.x, puddle.y, puddle.r + 5, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = (isLava ? 0.56 : 0.45) * fade;
      c.beginPath();
      c.arc(puddle.x, puddle.y, puddle.r, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.8 * fade;
      c.strokeStyle = this.c(isLava ? "gold" : "energy");
      c.lineWidth = isLava ? 2 : 1.5;
      c.stroke();
    }
    c.globalAlpha = 1;

    const xpSprite = this.xpGemSprite;
    const goldSprite = this.goldCoinSprite;
    for (const l of this.loot) {
      if (l.x < viewLeft || l.x > viewRight || l.y < viewTop || l.y > viewBottom) continue;
      if (l.gold) {
        if (goldSprite) {
          const sx = 0.65 + 0.35 * Math.abs(Math.cos(this.time * 4 + l.x));
          c.drawImage(goldSprite, l.x - 13 * sx, l.y - 13, 26 * sx, 26);
        }
      } else if (xpSprite) {
        c.drawImage(xpSprite, l.x - 13, l.y - 13);
      }
    }

    // Boss Telegraphed Red Danger Zones
    for (const tz of this.telegraphs) {
      const prog = Math.min(1, tz.elapsed / tz.delay);
      c.save();
      c.fillStyle = this.c("danger");
      c.globalAlpha = 0.14 + prog * 0.22;
      c.beginPath();
      c.arc(tz.x, tz.y, tz.r, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.8;
      c.strokeStyle = this.c("danger");
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 0.34;
      c.beginPath();
      c.arc(tz.x, tz.y, tz.r * prog, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Act III / Act V Shrinking Ice Traps
    for (const trap of this.cryoTraps) {
      const prog = Math.min(1, trap.elapsed / trap.delay);
      const shrinkR = trap.r * (1.75 - 0.75 * prog);
      c.save();
      c.fillStyle = this.c("ice");
      c.globalAlpha = 0.1 + prog * 0.2;
      c.beginPath();
      c.arc(trap.x, trap.y, trap.r, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.85;
      c.strokeStyle = this.c("ice");
      c.lineWidth = 2.5;
      c.stroke();
      // Contracting outer frost cage ring
      c.strokeStyle = this.c("text");
      c.setLineDash([10, 6]);
      c.globalAlpha = 0.75;
      c.beginPath();
      c.arc(trap.x, trap.y, shrinkR, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }

    // Act IV / Act V Spore Pods (hatch after 3s unless shot & destroyed)
    for (const pod of this.sporePods) {
      const pulse = 1 + 0.12 * Math.sin(this.time * 10);
      const timerRatio = Math.max(0, pod.timer / pod.maxTimer);
      c.save();
      c.translate(pod.x, pod.y);
      // 3-second countdown ring
      c.strokeStyle = timerRatio < 0.35 ? this.c("danger") : this.c("toxic");
      c.lineWidth = 3;
      c.globalAlpha = 0.9;
      c.beginPath();
      c.arc(0, 0, 23, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timerRatio);
      c.stroke();
      // Organic spore sac body
      c.scale(pulse, pulse);
      c.fillStyle = this.c("metal-dark");
      c.strokeStyle = this.c("toxic");
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 15, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = timerRatio < 0.35 ? this.c("gold") : this.c("energy");
      c.beginPath();
      c.arc(0, 0, 7, 0, Math.PI * 2);
      c.fill();
      c.scale(1 / pulse, 1 / pulse);
      if (pod.hp < pod.maxHp) {
        c.fillStyle = this.c("ink");
        c.fillRect(-14, -29, 28, 4);
        c.fillStyle = this.c("energy");
        c.fillRect(-14, -29, 28 * (pod.hp / pod.maxHp), 4);
      }
      c.restore();
    }

    // Supply Drop Pod & orbital light beam
    if (this.supplyPod) {
      const pod = this.supplyPod;
      c.save();
      if (pod.dropTimer > 0) {
        const dropProgress = 1 - pod.dropTimer / 0.85;
        c.strokeStyle = this.c("gold");
        c.lineWidth = 14 * (1 - dropProgress * 0.5);
        c.globalAlpha = 0.35;
        c.beginPath();
        c.moveTo(pod.x, pod.y - 380);
        c.lineTo(pod.x, pod.y);
        c.stroke();
        c.globalAlpha = 0.9;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(pod.x, pod.y, 38 * (1 - dropProgress), 0, Math.PI * 2);
        c.stroke();
      } else {
        c.translate(pod.x, pod.y);
        c.strokeStyle = this.c("gold");
        c.globalAlpha = 0.45 + 0.3 * Math.sin(this.time * 5);
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, 26, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = 1;
        this.path(
          [
            [-14, -14],
            [14, -14],
            [18, 0],
            [14, 14],
            [-14, 14],
            [-18, 0],
          ],
          this.c("metal-dark"),
          this.c("gold"),
        );
        c.fillStyle = this.c("gold");
        c.fillRect(-7, -3, 14, 6);
        c.fillRect(-3, -7, 6, 14);
        if (pod.hp < pod.maxHp) {
          c.fillStyle = this.c("ink");
          c.fillRect(-16, -24, 32, 4);
          c.fillStyle = this.c("gold");
          c.fillRect(-16, -24, 32 * (pod.hp / pod.maxHp), 4);
        }
      }
      c.restore();
    }

    if (this.aura) {
      c.save();
      c.translate(this.player.x, this.player.y);
      c.strokeStyle = this.c("ice");
      c.beginPath();
      const r = 78 + this.aura * 10;
      for (let j = 0; j <= 32; j++) {
        const a = (j / 32) * Math.PI * 2;
        const radius = r + Math.sin(j * 3 + this.time * 18) * 5;
        if (j) c.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        else c.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
      }
      c.globalAlpha = 0.2;
      c.lineWidth = 6;
      c.stroke();
      c.globalAlpha = 0.7;
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }

    // Shockwave rings (Frost Nova, Supply Drop, Boss Finisher, Telegraphed Explosions)
    for (const sw of this.shockwaves) {
      c.save();
      c.strokeStyle = sw.color;
      c.lineWidth = sw.width;
      c.globalAlpha = Math.max(0, sw.life / sw.maxLife) * 0.85;
      c.beginPath();
      c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    for (const e of this.enemies) {
      if (
        e.kind !== "boss" &&
        !e.stalkerState &&
        (e.x + e.r < viewLeft ||
          e.x - e.r > viewRight ||
          e.y + e.r < viewTop ||
          e.y - e.r > viewBottom)
      )
        continue;
      if (e.kind === "stalker" && e.stalkerState?.phase === "aim") {
        c.save();
        c.strokeStyle = this.c("danger");
        c.lineWidth = 2.5;
        c.globalAlpha = 0.6 + 0.35 * Math.sin(this.time * 24);
        c.setLineDash([8, 6]);
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.lineTo(e.stalkerState.tx, e.stalkerState.ty);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        c.arc(e.stalkerState.tx, e.stalkerState.ty, 9, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
      if (e.kind === "boss" && e.chargeState?.phase === "aim") {
        const cs = e.chargeState;
        c.save();
        c.lineCap = "round";
        c.strokeStyle = this.c("danger");
        c.lineWidth = e.r * 1.45;
        c.globalAlpha = 0.16 + 0.1 * Math.sin(this.time * 22);
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.lineTo(cs.tx, cs.ty);
        c.stroke();
        c.lineWidth = 2.5;
        c.globalAlpha = 0.85;
        c.setLineDash([10, 6]);
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.lineTo(cs.tx, cs.ty);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        c.arc(cs.tx, cs.ty, e.r * 0.65, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
      this.monster(e);
      if (e.kind === "boss" && e.cryoBeams) {
        const cb = e.cryoBeams;
        const beamLen = 520;
        c.save();
        for (const ba of cb.angles) {
          const bx = e.x + Math.cos(ba) * beamLen;
          const by = e.y + Math.sin(ba) * beamLen;
          if (cb.phase === "aim") {
            c.strokeStyle = this.c("ice");
            c.lineWidth = 2;
            c.globalAlpha = 0.55 + 0.35 * Math.sin(this.time * 24);
            c.setLineDash([8, 6]);
            c.beginPath();
            c.moveTo(e.x, e.y);
            c.lineTo(bx, by);
            c.stroke();
            c.setLineDash([]);
          } else {
            c.lineCap = "round";
            c.strokeStyle = this.c("ice");
            c.lineWidth = 14;
            c.globalAlpha = 0.42;
            c.beginPath();
            c.moveTo(e.x, e.y);
            c.lineTo(bx, by);
            c.stroke();
            c.strokeStyle = this.c("text");
            c.lineWidth = 4.5;
            c.globalAlpha = 0.95;
            c.stroke();
          }
        }
        c.restore();
      }
      if (e.kind === "boss" && e.laserState) {
        const ls = e.laserState;
        const beamLen = 540;
        const bx = e.x + Math.cos(ls.angle) * beamLen;
        const by = e.y + Math.sin(ls.angle) * beamLen;
        c.save();
        if (ls.phase === "aim") {
          c.strokeStyle = this.c("danger");
          c.lineWidth = 2;
          c.globalAlpha = 0.55 + 0.35 * Math.sin(this.time * 24);
          c.setLineDash([8, 6]);
          c.beginPath();
          c.moveTo(e.x, e.y);
          c.lineTo(bx, by);
          c.stroke();
        } else {
          c.lineCap = "round";
          c.strokeStyle = this.c("danger");
          c.lineWidth = 18;
          c.globalAlpha = 0.45;
          c.beginPath();
          c.moveTo(e.x, e.y);
          c.lineTo(bx, by);
          c.stroke();
          c.strokeStyle = this.c("gold");
          c.lineWidth = 7;
          c.globalAlpha = 0.95;
          c.stroke();
          c.strokeStyle = this.c("text");
          c.lineWidth = 2.5;
          c.stroke();
        }
        c.restore();
      }
    }

    // Neon Dash afterimages
    for (const ghost of this.dashTrail) {
      const alpha = (ghost.life / ghost.maxLife) * 0.42;
      c.save();
      c.translate(ghost.x, ghost.y);
      c.globalAlpha = alpha;
      c.fillStyle = this.c("ice");
      c.beginPath();
      c.arc(0, 0, 16, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = this.c("energy");
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }

    this.hero();

    // Render Wingman Drones (only while active; blink softly in final 2s)
    if (this.droneLevel > 0 && this.droneActive) {
      const droneFade =
        this.droneTimer < 2.0 ? 0.45 + 0.55 * Math.abs(Math.sin(this.time * 16)) : 1;
      for (const drone of this.wingmen) {
        c.save();
        c.globalAlpha = droneFade;
        c.translate(drone.x, drone.y);
        c.rotate(drone.aim);
        this.path(
          [
            [11, 0],
            [-7, -7],
            [-4, 0],
            [-7, 7],
          ],
          this.c("metal"),
          this.evoSniper ? this.c("gold") : this.c("ice"),
        );
        c.fillStyle = this.evoSniper ? this.c("gold") : this.c("energy");
        c.fillRect(-1, -2, 6, 4);
        c.restore();
      }
    }

    // Render Orbital Plasma Shield Spheres (+ Magnetic Storm electric arcs)
    const orbCount = orbitalCountForLevel(this.orbitalLevel);
    if (orbCount > 0 && this.orbitalActive) {
      const orbFade = this.orbitalTimer < 2.0 ? 0.4 + 0.6 * Math.abs(Math.sin(this.time * 16)) : 1;
      c.save();
      c.strokeStyle = this.evoStorm ? this.c("gold") : this.c("ice");
      c.globalAlpha = (this.evoStorm ? 0.28 : 0.16) * orbFade;
      c.lineWidth = this.evoStorm ? 2 : 1.5;
      c.beginPath();
      c.arc(this.player.x, this.player.y, 60, 0, Math.PI * 2);
      c.stroke();

      const orbCoords: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < orbCount; i++) {
        const a = this.orbitalAngle + (i * Math.PI * 2) / orbCount;
        orbCoords.push({
          x: this.player.x + Math.cos(a) * 60,
          y: this.player.y + Math.sin(a) * 60,
        });
      }

      if (this.evoStorm && orbCoords.length >= 2) {
        c.strokeStyle = this.c("ice");
        c.lineWidth = 2.5;
        c.globalAlpha = 0.85 * orbFade;
        for (let i = 0; i < orbCoords.length; i++) {
          const a = orbCoords[i]!;
          const b = orbCoords[(i + 1) % orbCoords.length]!;
          const midX = (a.x + b.x) * 0.5 + (Math.random() - 0.5) * 14;
          const midY = (a.y + b.y) * 0.5 + (Math.random() - 0.5) * 14;
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(midX, midY);
          c.lineTo(b.x, b.y);
          c.stroke();
        }
      }

      for (const pos of orbCoords) {
        c.globalAlpha = 0.35 * orbFade;
        c.fillStyle = this.evoStorm ? this.c("gold") : this.c("ice");
        c.beginPath();
        c.arc(pos.x, pos.y, 13, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 0.95 * orbFade;
        c.fillStyle = this.c("energy");
        c.beginPath();
        c.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = this.c("text");
        c.beginPath();
        c.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    for (const arc of this.lightningArcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      const midX = (arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 18;
      const midY = (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 18;
      c.strokeStyle = this.c("ice");
      c.beginPath();
      c.moveTo(arc.x1, arc.y1);
      c.lineTo(midX, midY);
      c.lineTo(arc.x2, arc.y2);
      c.globalAlpha = alpha * 0.28;
      c.lineWidth = 7;
      c.stroke();
      c.globalAlpha = alpha;
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = this.c("text");
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.globalAlpha = 1;

    for (const b of this.bullets) {
      if (b.x < viewLeft || b.x > viewRight || b.y < viewTop || b.y > viewBottom) continue;
      const bulletColor =
        b.style === "fire" || b.style === "flame"
          ? this.c("magma")
          : b.style === "ice" || b.style === "laser" || b.style === "lightning"
            ? this.c("ice")
            : b.style === "acid"
              ? this.c("toxic")
              : b.style === "shotgun"
                ? this.c("gold")
                : b.style === "rocket"
                  ? this.c("violet")
                  : b.hostile
                    ? this.c("danger")
                    : this.c("energy");
      if (b.style === "flame") {
        const radius = 5 + (0.52 - Math.min(0.52, b.life)) * 18;
        c.fillStyle = bulletColor;
        c.globalAlpha = Math.min(0.9, b.life * 2.5);
        c.beginPath();
        c.arc(b.x, b.y, radius, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = this.c("gold");
        c.beginPath();
        c.arc(b.x, b.y, radius * 0.45, 0, Math.PI * 2);
        c.fill();
      } else if (b.style === "rocket") {
        c.save();
        c.translate(b.x, b.y);
        c.rotate(Math.atan2(b.vy, b.vx));
        c.fillStyle = bulletColor;
        c.globalAlpha = 0.28;
        c.beginPath();
        c.arc(0, 0, 11, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 1;
        c.fillStyle = this.c("metal-light");
        c.fillRect(-8, -3, 14, 6);
        c.fillStyle = bulletColor;
        c.beginPath();
        c.moveTo(9, 0);
        c.lineTo(3, -4);
        c.lineTo(3, 4);
        c.closePath();
        c.fill();
        c.fillStyle = this.c("gold");
        c.beginPath();
        c.arc(-9, 0, 3 + Math.random() * 1.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
      } else {
        const isBeam = b.style === "laser" || b.style === "lightning";
        const baseWidth = b.hostile ? 4 : isBeam ? 4 : 3;
        const tailScale = isBeam ? 0.038 : 0.025;
        c.strokeStyle = bulletColor;
        c.beginPath();
        c.moveTo(b.x, b.y);
        c.lineTo(b.x - b.vx * tailScale, b.y - b.vy * tailScale);
        c.globalAlpha = 0.28;
        c.lineWidth = baseWidth + 4;
        c.stroke();
        c.globalAlpha = 1;
        c.lineWidth = baseWidth;
        c.stroke();
        if (b.style === "lightning") {
          c.strokeStyle = this.c("gold");
          c.lineWidth = 1.4;
          c.stroke();
        }
        if (b.hostile) {
          const orbR = b.style === "ice" || b.style === "fire" ? 6 : 5;
          c.fillStyle = bulletColor;
          c.globalAlpha = 0.25;
          c.beginPath();
          c.arc(b.x, b.y, orbR + 3, 0, Math.PI * 2);
          c.fill();
          c.globalAlpha = 1;
          c.beginPath();
          c.arc(b.x, b.y, orbR, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    c.globalAlpha = 1;

    for (let i = 0; i < this.particleCount; i++) {
      const q = this.particlePool[i]!;
      if (q.x < viewLeft || q.x > viewRight || q.y < viewTop || q.y > viewBottom) continue;
      c.globalAlpha = Math.max(0, q.life / q.max);
      c.fillStyle = q.color;
      c.fillRect(q.x - q.size * 0.5, q.y - q.size * 0.5, q.size, q.size);
    }
    c.globalAlpha = 1;
    c.textAlign = "center";
    if (this.textCount > 0) {
      let hasCrit = false;
      c.font = "11px monospace";
      c.fillStyle = this.c("text");
      for (let i = 0; i < this.textCount; i++) {
        const t = this.textPool[i]!;
        if (t.crit) {
          hasCrit = true;
          continue;
        }
        if (t.x < viewLeft || t.x > viewRight || t.y < viewTop || t.y > viewBottom) continue;
        c.globalAlpha = Math.min(1, t.life * 3);
        c.fillText(t.text, t.x, t.y);
      }
      if (hasCrit) {
        c.font = "bold 14px monospace";
        c.fillStyle = this.c("gold");
        for (let i = 0; i < this.textCount; i++) {
          const t = this.textPool[i]!;
          if (!t.crit) continue;
          if (t.x < viewLeft || t.x > viewRight || t.y < viewTop || t.y > viewBottom) continue;
          c.globalAlpha = Math.min(1, t.life * 3);
          c.fillText(t.text, t.x, t.y);
        }
      }
    }
    c.globalAlpha = 1;
    c.restore();

    if (this.vignetteCanvas) {
      c.globalAlpha = 0.48;
      c.drawImage(this.vignetteCanvas, 0, 0, this.width, this.height);
      c.globalAlpha = 1;
    }

    if (this.joy) {
      const j = this.joy;
      c.save();
      c.globalAlpha = 0.3;
      c.strokeStyle = this.c("text");
      c.fillStyle = this.c("metal");
      c.lineWidth = 1;
      c.beginPath();
      c.arc(j.x, j.y, 44, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.globalAlpha = 0.65;
      c.fillStyle = this.c("energy");
      c.beginPath();
      c.arc(j.x + j.dx, j.y + j.dy, 16, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }
}
