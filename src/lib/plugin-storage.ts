/** localStorage-Schlüssel für den Plugin-An/Aus-Zustand (geräteweit, seitenübergreifend). */
export const PLUGIN_STORAGE_KEY = 'legit:plugin-enabled';

export function readPluginEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(PLUGIN_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    // z. B. Private-Browsing mit deaktiviertem Storage – Default: aktiviert.
    return true;
  }
}

export function writePluginEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(PLUGIN_STORAGE_KEY, String(enabled));
  } catch {
    // Zustand bleibt dann nur In-Memory für die aktuelle Sitzung.
  }
}
