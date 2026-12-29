import type { Config } from "./config";
import type { SectionId } from "./icons";
import type { Texts } from "./i18n";
import spotlightVentura from "./assets/spotlight-ventura.webp";

export type SpotlightTarget = "mascot-maker";

export interface FeatureAnnouncement {
  /** Stable unique identifier stored once the user opens or dismisses it. */
  id: string;
  /** Release that introduced this feature (newest entries go first). */
  since: string;
  /** Settings section to open when the user clicks the spotlight card. */
  section: SectionId;
  /** Optional focused sub-control inside the destination section to scroll to. */
  target?: SpotlightTarget;
  /** Optimized artwork background shown behind the minimalist typography. */
  backdrop: string;
  titleKey: keyof Texts;
  bodyKey: keyof Texts;
  /** Automatically skip if the user has already adopted the feature. */
  alreadyUsed?: (config: Config) => boolean;
}

/** Auto-rotation cadence when multiple release announcements are pending. */
export const SPOTLIGHT_ROTATE_MS = 5500;

/**
 * Curated high-impact features shown in the sidebar spotlight card.
 * Keep entries ordered newest-first; future releases only need a new item here.
 */
export const FEATURE_ANNOUNCEMENTS: readonly FeatureAnnouncement[] = [
  {
    id: "custom-mascots-0.1.55",
    since: "0.1.55",
    section: "dock",
    target: "mascot-maker",
    backdrop: spotlightVentura,
    titleKey: "whatsNewCustomMascotTitle",
    bodyKey: "whatsNewCustomMascotBody",
    alreadyUsed: (config) => Boolean(config.mascotDesign),
  },
];

const STORAGE_KEY = "muelle:whats-new-dismissed:v1";

export function loadDismissedAnnouncements(): string[] {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function saveDismissedAnnouncements(ids: readonly string[]): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    /* Storage may be unavailable in private/headless environments. */
  }
}

/**
 * Returns the ordered announcements the user has not dismissed and has not
 * already adopted, ready to cycle in the sidebar.
 */
export function pendingAnnouncements(
  config: Config,
  dismissed: readonly string[],
  catalog: readonly FeatureAnnouncement[] = FEATURE_ANNOUNCEMENTS,
): FeatureAnnouncement[] {
  const seen = new Set(dismissed);
  return catalog.filter(
    (item) => !seen.has(item.id) && !item.alreadyUsed?.(config),
  );
}
