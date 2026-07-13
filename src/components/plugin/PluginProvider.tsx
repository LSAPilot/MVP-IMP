import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { PLUGIN_STORAGE_KEY, readPluginEnabled, writePluginEnabled } from '../../lib/plugin-storage';

interface PluginContextValue {
  /** Ob das Legit-Plugin gerade Highlights/Tooltip/Drawer einblendet. */
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

const PluginContext = createContext<PluginContextValue | null>(null);

/**
 * Globaler Plugin-Zustand: gilt über alle Templates hinweg (eine React-Instanz,
 * kein Reload zwischen Routen) und wird zusätzlich in `localStorage` gespiegelt,
 * damit er auch einen harten Seiten-Reload auf einer einzelnen Vorlage übersteht.
 */
export function PluginProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState<boolean>(() => readPluginEnabled());

  function setEnabled(value: boolean) {
    setEnabledState(value);
    writePluginEnabled(value);
  }

  // Hält mehrere Tabs/Fenster synchron (z. B. Vorlage in zwei Tabs offen).
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === PLUGIN_STORAGE_KEY) {
        setEnabledState(readPluginEnabled());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return <PluginContext.Provider value={{ enabled, setEnabled }}>{children}</PluginContext.Provider>;
}

export function usePlugin(): PluginContextValue {
  const ctx = useContext(PluginContext);
  if (ctx === null) {
    throw new Error('usePlugin muss innerhalb von <PluginProvider> verwendet werden.');
  }
  return ctx;
}
