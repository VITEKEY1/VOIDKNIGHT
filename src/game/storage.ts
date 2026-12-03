import type { CapacitorPreferencesPlugin } from "./ads";
import { createFreshSave, getTodayKey, parseSaveJson, SAVE_VERSION, type Save } from "./rules";

export const SAVE_STORAGE_KEY = "void-knight-save";

export interface SaveStorageDependencies {
  getLocalStorage?: () => Storage | null;
  getPreferencesPlugin?: () => CapacitorPreferencesPlugin | null;
  now?: () => number;
  today?: () => string;
}

function defaultGetLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function defaultGetPreferencesPlugin(): CapacitorPreferencesPlugin | null {
  if (typeof window === "undefined") return null;
  return window.Capacitor?.Plugins?.Preferences ?? null;
}

function saveProgressScore(save: Save): number {
  const metaSum = save.meta.attack + save.meta.health + save.meta.magnet + save.meta.gold;
  const masterySum = Object.values(save.classMastery).reduce((sum, lv) => sum + lv, 0);
  return (
    save.unlockedChapter * 10_000 +
    save.completedChapters.length * 5_000 +
    save.unlockedClasses.length * 2_000 +
    masterySum * 500 +
    metaSum * 200 +
    save.bestEndlessWave * 50 +
    save.best +
    save.gold
  );
}

function pickPreferredSave(localSave: Save | null, nativeSave: Save | null): Save | null {
  if (localSave && !nativeSave) return localSave;
  if (nativeSave && !localSave) return nativeSave;
  if (!localSave || !nativeSave) return null;

  const localTs = localSave.updatedAt ?? 0;
  const nativeTs = nativeSave.updatedAt ?? 0;
  if (localTs !== nativeTs) {
    return nativeTs > localTs ? nativeSave : localSave;
  }
  return saveProgressScore(nativeSave) > saveProgressScore(localSave) ? nativeSave : localSave;
}

/**
 * Dual-layer offline Save Storage:
 * - Primary fast store: browser/WebView `localStorage`
 * - Native backup store: Capacitor `@capacitor/preferences` (`SharedPreferences` on Android)
 * Automatically restores missing WebView storage from native Preferences and keeps both in sync.
 */
export class SaveStorage {
  private readonly getLocalStorage: () => Storage | null;
  private readonly getPreferencesPlugin: () => CapacitorPreferencesPlugin | null;
  private readonly now: () => number;
  private readonly today: () => string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(deps: SaveStorageDependencies = {}) {
    this.getLocalStorage = deps.getLocalStorage ?? defaultGetLocalStorage;
    this.getPreferencesPlugin = deps.getPreferencesPlugin ?? defaultGetPreferencesPlugin;
    this.now = deps.now ?? (() => Date.now());
    this.today = deps.today ?? (() => getTodayKey());
  }

  readLocal(): Save | null {
    const storage = this.getLocalStorage();
    if (!storage) return null;
    try {
      return parseSaveJson(storage.getItem(SAVE_STORAGE_KEY), this.today());
    } catch {
      return null;
    }
  }

  private writeLocal(payload: string): void {
    const storage = this.getLocalStorage();
    if (!storage) return;
    try {
      storage.setItem(SAVE_STORAGE_KEY, payload);
    } catch {
      /* Offline storage may be restricted by the host. */
    }
  }

  private async readNative(): Promise<Save | null> {
    const prefs = this.getPreferencesPlugin();
    if (!prefs) return null;
    try {
      const { value } = await prefs.get({ key: SAVE_STORAGE_KEY });
      return parseSaveJson(value, this.today());
    } catch {
      return null;
    }
  }

  private writeNative(payload: string): Promise<void> {
    const prefs = this.getPreferencesPlugin();
    if (!prefs) return Promise.resolve();
    this.writeQueue = this.writeQueue
      .then(() => prefs.set({ key: SAVE_STORAGE_KEY, value: payload }))
      .catch(() => {
        /* Ignore native storage write errors on restricted devices. */
      });
    return this.writeQueue;
  }

  /**
   * Loads and reconciles `localStorage` and Capacitor `Preferences`.
   * If WebView storage was evicted, restores from native `Preferences` automatically.
   */
  async hydrate(): Promise<Save> {
    const today = this.today();
    const localSave = this.readLocal();
    const nativeSave = await this.readNative();
    const chosen = pickPreferredSave(localSave, nativeSave);

    if (!chosen) {
      return createFreshSave(today);
    }

    const normalized: Save = { ...chosen, version: SAVE_VERSION };
    const payload = JSON.stringify(normalized);

    if (!localSave || chosen === nativeSave) {
      this.writeLocal(payload);
    }
    if (this.getPreferencesPlugin() && (!nativeSave || chosen === localSave)) {
      await this.writeNative(payload);
    }

    return normalized;
  }

  /**
   * Persists the save synchronously to `localStorage` and mirrors it to Capacitor `Preferences`.
   */
  persist(save: Save): Promise<void> {
    const stamped: Save = {
      ...save,
      version: SAVE_VERSION,
      updatedAt: this.now(),
    };
    const payload = JSON.stringify(stamped);
    this.writeLocal(payload);
    return this.writeNative(payload);
  }
}

export const saveStorage = new SaveStorage();
