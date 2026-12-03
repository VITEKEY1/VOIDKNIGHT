/**
 * Centralized Advertising Abstraction Layer for Web Preview & Android (Capacitor + AdMob).
 *
 * GOOGLE PLAY PRODUCTION CONFIGURATION:
 * - AdMob App ID is configured below and injected into android/app/src/main/AndroidManifest.xml
 *   by `.github/workflows/android-build.yml`.
 * - Test mode (`isTesting`) defaults to `false` for Google Play production releases.
 */

import type { CapacitorHapticsPlugin } from "./haptics";

export interface AdMobConfig {
  /** Your Google AdMob App ID (also configured in AndroidManifest.xml). */
  readonly androidAppId: string;
  /** Ad Unit ID for Rewarded Video ads. */
  readonly rewardedAdId: string;
  /** Ad Unit ID for Interstitial ads. */
  readonly interstitialAdId: string;
  /** Ad Unit ID for Rewarded Interstitial ads. */
  readonly rewardedInterstitialAdId: string;
  /** Set to `false` in production builds for Google Play. */
  readonly isTesting: boolean;
  /** Show an interstitial at most once every N completed runs. */
  readonly interstitialEveryGames: number;
  /** Minimum cooldown between interstitial ads in milliseconds (90 seconds). */
  readonly interstitialCooldownMs: number;
}

export const PRODUCTION_ADMOB_IDS = {
  androidAppId: "ca-app-pub-7043667546691051~2845047262",
  rewardedAdId: "ca-app-pub-7043667546691051/7552477571",
  interstitialAdId: "ca-app-pub-7043667546691051/5275769484",
  rewardedInterstitialAdId: "ca-app-pub-7043667546691051/2629424840",
} as const;

function readEnvString(key: string): string | undefined {
  const env = import.meta.env as Record<string, string | boolean | undefined> | undefined;
  const val = env?.[key];
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : undefined;
}

function readEnvTestingFlag(): boolean {
  const env = import.meta.env as Record<string, string | boolean | undefined> | undefined;
  const raw = env?.["VITE_ADMOB_TESTING"];
  if (typeof raw === "boolean") return raw;
  if (typeof raw === "string") {
    const normalized = raw.trim().toLowerCase();
    if (normalized === "true" || normalized === "1" || normalized === "yes") return true;
    if (normalized === "false" || normalized === "0" || normalized === "no") return false;
  }
  return false;
}

export function resolveAdMobConfig(): AdMobConfig {
  return {
    androidAppId: readEnvString("VITE_ADMOB_APP_ID") ?? PRODUCTION_ADMOB_IDS.androidAppId,
    rewardedAdId: readEnvString("VITE_ADMOB_REWARDED_ID") ?? PRODUCTION_ADMOB_IDS.rewardedAdId,
    interstitialAdId:
      readEnvString("VITE_ADMOB_INTERSTITIAL_ID") ?? PRODUCTION_ADMOB_IDS.interstitialAdId,
    rewardedInterstitialAdId:
      readEnvString("VITE_ADMOB_REWARDED_INTERSTITIAL_ID") ??
      PRODUCTION_ADMOB_IDS.rewardedInterstitialAdId,
    isTesting: readEnvTestingFlag(),
    interstitialEveryGames: 2,
    interstitialCooldownMs: 90_000,
  };
}

export const ADMOB_CONFIG: AdMobConfig = resolveAdMobConfig();

export interface AdMobRewardItem {
  type?: string;
  amount?: number;
}

export interface AdPluginListenerHandle {
  remove: () => Promise<void> | void;
}

export type AdMobConsentStatus = "NOT_REQUIRED" | "OBTAINED" | "REQUIRED" | "UNKNOWN";

export interface AdMobConsentInfo {
  status: AdMobConsentStatus;
  isConsentFormAvailable?: boolean;
  canRequestAds: boolean;
  privacyOptionsRequirementStatus?: "NOT_REQUIRED" | "REQUIRED" | "UNKNOWN";
}

export interface AdMobConsentRequestOptions {
  debugGeography?: number;
  testDeviceIdentifiers?: string[];
  tagForUnderAgeOfConsent?: boolean;
}

export interface CapacitorAdMobPlugin {
  initialize(options?: {
    testingDevices?: string[];
    initializeForTesting?: boolean;
  }): Promise<void>;
  requestConsentInfo?(options?: AdMobConsentRequestOptions): Promise<AdMobConsentInfo>;
  showConsentForm?(): Promise<AdMobConsentInfo>;
  showPrivacyOptionsForm?(): Promise<void>;
  prepareRewardVideoAd(options: { adId: string; isTesting?: boolean }): Promise<unknown>;
  showRewardVideoAd(): Promise<AdMobRewardItem | undefined>;
  prepareRewardInterstitialAd?(options: { adId: string; isTesting?: boolean }): Promise<unknown>;
  showRewardInterstitialAd?(): Promise<AdMobRewardItem | undefined>;
  prepareInterstitial(options: { adId: string; isTesting?: boolean }): Promise<unknown>;
  showInterstitial(): Promise<void>;
  addListener?(
    eventName: string,
    listenerFunc: (info: unknown) => void,
  ): Promise<AdPluginListenerHandle> | AdPluginListenerHandle;
}

export interface CapacitorAppPlugin {
  addListener?(
    eventName: string,
    listenerFunc: (info: { isActive?: boolean; canGoBack?: boolean }) => void,
  ): Promise<AdPluginListenerHandle> | AdPluginListenerHandle;
  exitApp?: () => Promise<void> | void;
}

export interface CapacitorPreferencesPlugin {
  get(options: { key: string }): Promise<{ value: string | null }>;
  set(options: { key: string; value: string }): Promise<void>;
  remove(options: { key: string }): Promise<void>;
}

export interface CapacitorBridge {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: {
    AdMob?: CapacitorAdMobPlugin;
    App?: CapacitorAppPlugin;
    Haptics?: CapacitorHapticsPlugin;
    Preferences?: CapacitorPreferencesPlugin;
  };
}

declare global {
  interface Window {
    Capacitor?: CapacitorBridge;
  }
}

export type RewardOutcome = "rewarded" | "cancelled" | "error";

export interface AdServiceDependencies {
  config?: AdMobConfig;
  now?: () => number;
  getAdMobPlugin?: () => CapacitorAdMobPlugin | null;
  isNativePlatform?: () => boolean;
  onAdLifecycle?: (showing: boolean) => void;
}

function defaultGetCapacitor(): CapacitorBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return window.Capacitor;
}

function defaultIsNativePlatform(): boolean {
  const cap = defaultGetCapacitor();
  if (!cap) return false;
  if (typeof cap.isNativePlatform === "function") return cap.isNativePlatform();
  const platform = cap.getPlatform?.();
  return platform === "android" || platform === "ios";
}

function defaultGetAdMobPlugin(): CapacitorAdMobPlugin | null {
  return defaultGetCapacitor()?.Plugins?.AdMob ?? null;
}

function isValidRewardItem(item: AdMobRewardItem | undefined): boolean {
  if (!item || typeof item !== "object") return false;
  if (typeof item.amount === "number") return item.amount > 0;
  return typeof item.type === "string" && item.type.length > 0;
}

export class AdService {
  private readonly config: AdMobConfig;
  private readonly now: () => number;
  private readonly getAdMobPlugin: () => CapacitorAdMobPlugin | null;
  private readonly isNativePlatform: () => boolean;
  private onAdLifecycle?: ((showing: boolean) => void) | undefined;

  private initialized = false;
  private consentChecked = false;
  private canRequestAds = true;
  private privacyOptionsRequired = false;
  private gamesSinceInterstitial = 0;
  private lastInterstitialAt = 0;
  private activeRewardPromise: Promise<RewardOutcome> | null = null;

  constructor(deps: AdServiceDependencies = {}) {
    this.config = deps.config ?? ADMOB_CONFIG;
    this.now = deps.now ?? (() => Date.now());
    this.getAdMobPlugin = deps.getAdMobPlugin ?? defaultGetAdMobPlugin;
    this.isNativePlatform = deps.isNativePlatform ?? defaultIsNativePlatform;
    this.onAdLifecycle = deps.onAdLifecycle;
  }

  setLifecycleHandler(handler: ((showing: boolean) => void) | undefined) {
    this.onAdLifecycle = handler;
  }

  isNative(): boolean {
    return this.isNativePlatform() && this.getAdMobPlugin() !== null;
  }

  canServeAds(): boolean {
    return this.canRequestAds;
  }

  isPrivacyOptionsRequired(): boolean {
    return this.privacyOptionsRequired;
  }

  /**
   * Requests Google UMP (GDPR/privacy) consent status on native Android and
   * presents the consent form automatically when required.
   */
  async requestConsentIfNeeded(): Promise<AdMobConsentInfo | null> {
    if (!this.isNativePlatform()) return null;
    const adMob = this.getAdMobPlugin();
    if (!adMob?.requestConsentInfo) return null;

    try {
      let info = await adMob.requestConsentInfo({
        tagForUnderAgeOfConsent: false,
      });
      if (info?.status === "REQUIRED" && info.isConsentFormAvailable && adMob.showConsentForm) {
        info = await adMob.showConsentForm();
      }
      this.canRequestAds = info?.canRequestAds ?? true;
      this.privacyOptionsRequired = info?.privacyOptionsRequirementStatus === "REQUIRED";
      this.consentChecked = true;
      return info;
    } catch {
      return null;
    }
  }

  async showPrivacyOptions(): Promise<boolean> {
    if (!this.isNativePlatform()) return false;
    const adMob = this.getAdMobPlugin();
    if (!adMob?.showPrivacyOptionsForm) return false;
    try {
      await adMob.showPrivacyOptionsForm();
      await this.requestConsentIfNeeded();
      return true;
    } catch {
      return false;
    }
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    if (!this.isNativePlatform()) {
      this.initialized = true;
      return;
    }
    const adMob = this.getAdMobPlugin();
    if (!adMob) return;
    try {
      if (!this.consentChecked) {
        await this.requestConsentIfNeeded();
      }
      await adMob.initialize({
        initializeForTesting: this.config.isTesting,
      });
      this.initialized = true;
    } catch {
      /* Allow retry on next ad request if AdMob init failed transiently. */
    }
  }

  /**
   * Shows a Rewarded Video ad.
   * - On Android/Capacitor: uses @capacitor-community/admob and returns "rewarded" ONLY when
   *   the reward callback or resolved AdMobRewardItem confirms completion.
   * - On Web Preview: delegates to `simulateWebReward()` (2-second reward modal simulation).
   */
  async showRewarded(simulateWebReward: () => Promise<boolean>): Promise<RewardOutcome> {
    if (this.activeRewardPromise) return this.activeRewardPromise;

    const run = async (): Promise<RewardOutcome> => {
      this.onAdLifecycle?.(true);
      try {
        if (!this.isNativePlatform()) {
          const completed = await simulateWebReward();
          return completed ? "rewarded" : "cancelled";
        }

        await this.init();
        if (!this.canServeAds()) {
          await this.requestConsentIfNeeded();
        }
        if (!this.canServeAds()) {
          return "error";
        }
        const adMob = this.getAdMobPlugin();
        if (!adMob) return "error";

        let rewardEarned = false;
        let failed = false;
        const listeners: AdPluginListenerHandle[] = [];

        const register = async (event: string, cb: (payload: unknown) => void) => {
          if (!adMob.addListener) return;
          const handle = await adMob.addListener(event, cb);
          if (handle) listeners.push(handle);
        };

        try {
          await register("onRewardedVideoAdReward", () => {
            rewardEarned = true;
          });
          await register("onRewardedVideoAdFailedToLoad", () => {
            failed = true;
          });
          await register("onRewardedVideoAdFailedToShow", () => {
            failed = true;
          });

          await adMob.prepareRewardVideoAd({
            adId: this.config.rewardedAdId,
            isTesting: this.config.isTesting,
          });
          if (failed) return "error";

          const rewardItem = await adMob.showRewardVideoAd();
          if (failed) return "error";

          if (rewardEarned || isValidRewardItem(rewardItem)) {
            return "rewarded";
          }
          return "cancelled";
        } catch {
          return "error";
        } finally {
          await Promise.allSettled(listeners.map((listener) => Promise.resolve(listener.remove())));
        }
      } finally {
        this.onAdLifecycle?.(false);
        this.activeRewardPromise = null;
      }
    };

    this.activeRewardPromise = run();
    return this.activeRewardPromise;
  }

  /**
   * Shows a Rewarded Interstitial ad for optional bonus transitions.
   * - On Android/Capacitor: uses @capacitor-community/admob and returns "rewarded" ONLY when
   *   the reward callback or resolved AdMobRewardItem confirms completion.
   * - On Web Preview: delegates to `simulateWebReward()`.
   */
  async showRewardedInterstitial(
    simulateWebReward: () => Promise<boolean>,
  ): Promise<RewardOutcome> {
    if (this.activeRewardPromise) return this.activeRewardPromise;

    const run = async (): Promise<RewardOutcome> => {
      this.onAdLifecycle?.(true);
      try {
        if (!this.isNativePlatform()) {
          const completed = await simulateWebReward();
          return completed ? "rewarded" : "cancelled";
        }

        await this.init();
        if (!this.canServeAds()) {
          await this.requestConsentIfNeeded();
        }
        if (!this.canServeAds()) {
          return "error";
        }
        const adMob = this.getAdMobPlugin();
        if (!adMob?.prepareRewardInterstitialAd || !adMob?.showRewardInterstitialAd) {
          return "error";
        }

        let rewardEarned = false;
        let failed = false;
        const listeners: AdPluginListenerHandle[] = [];

        const register = async (event: string, cb: (payload: unknown) => void) => {
          if (!adMob.addListener) return;
          const handle = await adMob.addListener(event, cb);
          if (handle) listeners.push(handle);
        };

        try {
          await register("onRewardedInterstitialAdReward", () => {
            rewardEarned = true;
          });
          await register("onRewardedInterstitialAdFailedToLoad", () => {
            failed = true;
          });
          await register("onRewardedInterstitialAdFailedToShow", () => {
            failed = true;
          });

          await adMob.prepareRewardInterstitialAd({
            adId: this.config.rewardedInterstitialAdId,
            isTesting: this.config.isTesting,
          });
          if (failed) return "error";

          const rewardItem = await adMob.showRewardInterstitialAd();
          if (failed) return "error";

          if (rewardEarned || isValidRewardItem(rewardItem)) {
            return "rewarded";
          }
          return "cancelled";
        } catch {
          return "error";
        } finally {
          await Promise.allSettled(listeners.map((listener) => Promise.resolve(listener.remove())));
        }
      } finally {
        this.onAdLifecycle?.(false);
        this.activeRewardPromise = null;
      }
    };

    this.activeRewardPromise = run();
    return this.activeRewardPromise;
  }

  /**
   * Records a completed run (end-of-chapter, game over, or retry) and determines
   * whether an Interstitial ad is eligible (every N games AND >= 90s cooldown).
   */
  recordRunCompleted(): void {
    this.gamesSinceInterstitial += 1;
  }

  canShowInterstitial(currentTime = this.now()): boolean {
    if (this.gamesSinceInterstitial < this.config.interstitialEveryGames) {
      return false;
    }
    if (this.lastInterstitialAt > 0) {
      return currentTime - this.lastInterstitialAt >= this.config.interstitialCooldownMs;
    }
    return true;
  }

  getInterstitialState() {
    return {
      gamesSinceInterstitial: this.gamesSinceInterstitial,
      lastInterstitialAt: this.lastInterstitialAt,
    };
  }

  /**
   * Checks eligibility (every 2 games + 90s cooldown) and displays an Interstitial ad
   * when running in Capacitor Android. Returns true if an interstitial was displayed.
   */
  async maybeShowInterstitial(): Promise<boolean> {
    const currentTime = this.now();
    if (!this.canShowInterstitial(currentTime)) {
      return false;
    }

    if (!this.isNativePlatform()) {
      return false;
    }

    const adMob = this.getAdMobPlugin();
    if (!adMob) return false;

    this.onAdLifecycle?.(true);
    try {
      await this.init();
      if (!this.canServeAds()) {
        await this.requestConsentIfNeeded();
      }
      if (!this.canServeAds()) {
        return false;
      }
      await adMob.prepareInterstitial({
        adId: this.config.interstitialAdId,
        isTesting: this.config.isTesting,
      });
      await adMob.showInterstitial();
      this.gamesSinceInterstitial = 0;
      this.lastInterstitialAt = this.now();
      return true;
    } catch {
      return false;
    } finally {
      this.onAdLifecycle?.(false);
    }
  }
}

export const adService = new AdService();
