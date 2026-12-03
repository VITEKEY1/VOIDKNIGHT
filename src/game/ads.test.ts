import { describe, expect, it, vi } from "vitest";
import { ADMOB_CONFIG, AdService, type CapacitorAdMobPlugin } from "./ads";

function createMockAdMob(overrides: Partial<CapacitorAdMobPlugin> = {}): CapacitorAdMobPlugin {
  return {
    initialize: vi.fn(async () => {}),
    prepareRewardVideoAd: vi.fn(async () => {}),
    showRewardVideoAd: vi.fn(async () => ({ type: "gold", amount: 1 })),
    prepareRewardInterstitialAd: vi.fn(async () => {}),
    showRewardInterstitialAd: vi.fn(async () => ({ type: "gold", amount: 1 })),
    prepareInterstitial: vi.fn(async () => {}),
    showInterstitial: vi.fn(async () => {}),
    addListener: vi.fn(() => ({ remove: vi.fn() })),
    ...overrides,
  };
}

describe("AdService", () => {
  it("uses production AdMob IDs with test mode disabled by default", () => {
    expect(ADMOB_CONFIG.androidAppId).toBe("ca-app-pub-7043667546691051~2845047262");
    expect(ADMOB_CONFIG.rewardedAdId).toBe("ca-app-pub-7043667546691051/7552477571");
    expect(ADMOB_CONFIG.interstitialAdId).toBe("ca-app-pub-7043667546691051/5275769484");
    expect(ADMOB_CONFIG.rewardedInterstitialAdId).toBe("ca-app-pub-7043667546691051/2629424840");
    expect(ADMOB_CONFIG.isTesting).toBe(false);
  });

  it("runs web simulation for rewarded ads when not in native Capacitor", async () => {
    const lifecycle: boolean[] = [];
    const service = new AdService({
      isNativePlatform: () => false,
      getAdMobPlugin: () => null,
      onAdLifecycle: (showing) => lifecycle.push(showing),
    });

    const earned = await service.showRewarded(async () => true);
    const cancelled = await service.showRewarded(async () => false);

    expect(earned).toBe("rewarded");
    expect(cancelled).toBe("cancelled");
    expect(lifecycle).toEqual([true, false, true, false]);
  });

  it("grants reward on native AdMob only when reward is verified, and rejects cancel/error", async () => {
    const rewardAd = createMockAdMob({
      showRewardVideoAd: vi.fn(async () => ({ type: "coins", amount: 1 })),
    });
    const serviceRewarded = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => rewardAd,
    });
    expect(await serviceRewarded.showRewarded(async () => true)).toBe("rewarded");
    expect(rewardAd.initialize).toHaveBeenCalledWith({ initializeForTesting: false });
    expect(rewardAd.prepareRewardVideoAd).toHaveBeenCalledWith({
      adId: "ca-app-pub-7043667546691051/7552477571",
      isTesting: false,
    });

    const cancelledAd = createMockAdMob({
      showRewardVideoAd: vi.fn(async () => undefined),
    });
    const serviceCancelled = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => cancelledAd,
    });
    expect(await serviceCancelled.showRewarded(async () => true)).toBe("cancelled");

    const failingAd = createMockAdMob({
      showRewardVideoAd: vi.fn(async () => {
        throw new Error("Ad failed to load");
      }),
    });
    const serviceError = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => failingAd,
    });
    expect(await serviceError.showRewarded(async () => true)).toBe("error");
  });

  it("grants reward when native AdMob fires onRewardedVideoAdReward listener", async () => {
    const listeners = new Map<string, (payload: unknown) => void>();
    const adMob = createMockAdMob({
      addListener: vi.fn((eventName, cb) => {
        listeners.set(eventName, cb);
        return { remove: vi.fn() };
      }),
      showRewardVideoAd: vi.fn(async () => {
        listeners.get("onRewardedVideoAdReward")?.({ type: "reward", amount: 1 });
        return undefined;
      }),
    });

    const service = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => adMob,
    });

    expect(await service.showRewarded(async () => false)).toBe("rewarded");
  });

  it("supports rewarded interstitial ads with production ID and listener/item verification", async () => {
    const listeners = new Map<string, (payload: unknown) => void>();
    const adMob = createMockAdMob({
      addListener: vi.fn((eventName, cb) => {
        listeners.set(eventName, cb);
        return { remove: vi.fn() };
      }),
      showRewardInterstitialAd: vi.fn(async () => {
        listeners.get("onRewardedInterstitialAdReward")?.({ type: "bonus", amount: 1 });
        return undefined;
      }),
    });

    const service = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => adMob,
    });

    expect(await service.showRewardedInterstitial(async () => false)).toBe("rewarded");
    expect(adMob.prepareRewardInterstitialAd).toHaveBeenCalledWith({
      adId: "ca-app-pub-7043667546691051/2629424840",
      isTesting: false,
    });

    const cancelledAd = createMockAdMob({
      showRewardInterstitialAd: vi.fn(async () => undefined),
    });
    const cancelledService = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => cancelledAd,
    });
    expect(await cancelledService.showRewardedInterstitial(async () => true)).toBe("cancelled");
  });

  it("enforces every-2-games cadence and 90-second cooldown for interstitial ads", async () => {
    let clock = 1_000_000;
    const adMob = createMockAdMob();
    const service = new AdService({
      now: () => clock,
      isNativePlatform: () => true,
      getAdMobPlugin: () => adMob,
    });

    // Game 1 ends -> should not show
    service.recordRunCompleted();
    expect(await service.maybeShowInterstitial()).toBe(false);

    // Game 2 ends -> first eligible interstitial shows
    service.recordRunCompleted();
    expect(await service.maybeShowInterstitial()).toBe(true);
    expect(adMob.prepareInterstitial).toHaveBeenCalledWith({
      adId: "ca-app-pub-7043667546691051/5275769484",
      isTesting: false,
    });
    expect(adMob.showInterstitial).toHaveBeenCalledTimes(1);

    // 2 quick games within 40 seconds (< 90s cooldown) -> blocked
    clock += 20_000;
    service.recordRunCompleted();
    expect(await service.maybeShowInterstitial()).toBe(false);

    clock += 20_000;
    service.recordRunCompleted();
    expect(await service.maybeShowInterstitial()).toBe(false);
    expect(adMob.showInterstitial).toHaveBeenCalledTimes(1);

    // Once 90s have elapsed since last interstitial -> shows on next check
    clock += 50_000;
    expect(await service.maybeShowInterstitial()).toBe(true);
    expect(adMob.showInterstitial).toHaveBeenCalledTimes(2);
  });

  it("requests UMP consent info and displays consent form only when required", async () => {
    const showConsentForm = vi.fn(async () => ({
      status: "OBTAINED" as const,
      isConsentFormAvailable: true,
      canRequestAds: true,
      privacyOptionsRequirementStatus: "REQUIRED" as const,
    }));
    const requestConsentInfo = vi.fn(async () => ({
      status: "REQUIRED" as const,
      isConsentFormAvailable: true,
      canRequestAds: false,
      privacyOptionsRequirementStatus: "REQUIRED" as const,
    }));

    const adMob = createMockAdMob({
      requestConsentInfo,
      showConsentForm,
    });
    const service = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => adMob,
    });

    const info = await service.requestConsentIfNeeded();
    expect(requestConsentInfo).toHaveBeenCalledWith({ tagForUnderAgeOfConsent: false });
    expect(showConsentForm).toHaveBeenCalledTimes(1);
    expect(info?.status).toBe("OBTAINED");
    expect(service.canServeAds()).toBe(true);
    expect(service.isPrivacyOptionsRequired()).toBe(true);
  });

  it("never runs web simulation on native Android even when AdMob plugin is missing", async () => {
    const simulateWebReward = vi.fn(async () => true);
    const service = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => null,
    });

    const outcome = await service.showRewarded(simulateWebReward);
    expect(outcome).toBe("error");
    expect(simulateWebReward).not.toHaveBeenCalled();
  });

  it("blocks rewarded and interstitial ads when UMP canRequestAds is false and refreshes after privacy options", async () => {
    let allowAds = false;
    const showPrivacyOptionsForm = vi.fn(async () => {
      allowAds = true;
    });
    const requestConsentInfo = vi.fn(async () => ({
      status: allowAds ? ("OBTAINED" as const) : ("REQUIRED" as const),
      isConsentFormAvailable: false,
      canRequestAds: allowAds,
      privacyOptionsRequirementStatus: "REQUIRED" as const,
    }));

    const adMob = createMockAdMob({
      requestConsentInfo,
      showPrivacyOptionsForm,
    });

    const service = new AdService({
      isNativePlatform: () => true,
      getAdMobPlugin: () => adMob,
    });

    await service.init();
    expect(service.canServeAds()).toBe(false);
    expect(await service.showRewarded(async () => true)).toBe("error");
    expect(adMob.prepareRewardVideoAd).not.toHaveBeenCalled();

    service.recordRunCompleted();
    service.recordRunCompleted();
    expect(await service.maybeShowInterstitial()).toBe(false);
    expect(adMob.prepareInterstitial).not.toHaveBeenCalled();

    expect(await service.showPrivacyOptions()).toBe(true);
    expect(showPrivacyOptionsForm).toHaveBeenCalledTimes(1);
    expect(service.canServeAds()).toBe(true);
    expect(await service.showRewarded(async () => true)).toBe("rewarded");
  });
});
