
import {
  CATEGORIES,
  CATEGORY_KEYS,
  DEFAULT_CATEGORY,
  loadCustomCategories,
  toCategoryMap,
} from "@/game/categories";

// What's saved between launches: the game setup from the home screen, and the interface
// preferences from settings.

export const INTERFACE_STORAGE_KEY = "imposter-game-interface";

// Kept apart from game settings so "Reset game settings" leaves them alone.
export type InterfacePrefs = {
  hideInfo: boolean;
  hideCustomCategories: boolean;
  hideBuiltinCategories: boolean;
};

export const DEFAULT_INTERFACE_PREFS: InterfacePrefs = {
  hideInfo: false,
  hideCustomCategories: false,
  hideBuiltinCategories: false,
};

export const loadInterfacePrefs = (): InterfacePrefs => {
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(INTERFACE_STORAGE_KEY) ?? "{}",
    ) as Partial<InterfacePrefs>;
    const prefs = { ...DEFAULT_INTERFACE_PREFS };
    for (const key of Object.keys(prefs) as (keyof InterfacePrefs)[]) {
      if (typeof parsed[key] === "boolean") prefs[key] = parsed[key];
    }
    // Hiding both would leave nothing to play with.
    if (prefs.hideCustomCategories && prefs.hideBuiltinCategories) {
      prefs.hideCustomCategories = false;
    }
    return prefs;
  } catch {
    return DEFAULT_INTERFACE_PREFS;
  }
};

export const SETTINGS_STORAGE_KEY = "imposter-game-settings";

export type PersistedSettings = {
  playersCount: number;
  impostersCount: number;
  selectedCategory: string;
  // The single category to go back to when leaving random mix.
  lastSingleCategory: string;
  prankProbability: number;
  revealFellowImposters: boolean;
  enableJester: boolean;
  // How many word-based hints the imposter sees on their card.
  imposterHintsCount: number;
  // Hide the category chip on the imposter's card, since it can give the word away.
  hideCategory: boolean;
  randomPool: Record<string, boolean>;
  // Custom names for players (indexed by player number - 1)
  playerNames: Record<string, string>;
};

export const DEFAULT_SETTINGS: PersistedSettings = {
  playersCount: 4,
  impostersCount: 1,
  selectedCategory: DEFAULT_CATEGORY,
  lastSingleCategory: DEFAULT_CATEGORY,
  prankProbability: 5,
  revealFellowImposters: false,
  enableJester: false,
  imposterHintsCount: 1,
  hideCategory: false,
  randomPool: Object.fromEntries(CATEGORY_KEYS.map((key) => [key, true])),
  playerNames: {},
};

// Only keep string entries like "1" -> "Sarah"; anything else falls back to no names.
export function sanitizeNames(
  value: unknown,
): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  const entries = Object.entries(value as Record<string, unknown>);
  const names: Record<string, string> = {};
  for (const [key, name] of entries) {
    if (typeof name === "string" && name.trim().length > 0) {
      names[key] = name.trim().slice(0, 20);
    }
  }
  return names;
}

export function loadSettings(): PersistedSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
    const clampInt = (
      value: unknown,
      min: number,
      max: number,
      fallback: number,
    ) =>
      typeof value === "number" && Number.isFinite(value)
        ? Math.min(max, Math.max(min, Math.round(value)))
        : fallback;
    const players = clampInt(
      parsed.playersCount,
      3,
      20,
      DEFAULT_SETTINGS.playersCount,
    );
    const customCategoryMap = toCategoryMap(loadCustomCategories());
    const isKnownCategory = (key: unknown): key is string =>
      typeof key === "string" &&
      Boolean(CATEGORIES[key] || customCategoryMap[key]);
    const category =
      parsed.selectedCategory === "random" ||
      isKnownCategory(parsed.selectedCategory)
        ? parsed.selectedCategory
        : DEFAULT_SETTINGS.selectedCategory;
    const lastSingleCategory = isKnownCategory(parsed.lastSingleCategory)
      ? parsed.lastSingleCategory
      : category !== "random"
        ? category
        : DEFAULT_SETTINGS.lastSingleCategory;
    return {
      playersCount: players,
      impostersCount: clampInt(
        parsed.impostersCount,
        1,
        Math.max(1, players - 1),
        DEFAULT_SETTINGS.impostersCount,
      ),
      selectedCategory: category,
      lastSingleCategory,
      prankProbability: clampInt(
        parsed.prankProbability,
        0,
        100,
        DEFAULT_SETTINGS.prankProbability,
      ),
      revealFellowImposters:
        typeof parsed.revealFellowImposters === "boolean"
          ? parsed.revealFellowImposters
          : DEFAULT_SETTINGS.revealFellowImposters,
      enableJester:
        typeof parsed.enableJester === "boolean"
          ? parsed.enableJester
          : DEFAULT_SETTINGS.enableJester,
      imposterHintsCount: clampInt(
        parsed.imposterHintsCount,
        1,
        3,
        DEFAULT_SETTINGS.imposterHintsCount,
      ),
      hideCategory:
        typeof parsed.hideCategory === "boolean"
          ? parsed.hideCategory
          : DEFAULT_SETTINGS.hideCategory,
      randomPool: {
        ...DEFAULT_SETTINGS.randomPool,
        ...(parsed.randomPool && typeof parsed.randomPool === "object"
          ? parsed.randomPool
          : {}),
      },
      playerNames: sanitizeNames(parsed.playerNames),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
