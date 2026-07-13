import { Link } from 'react-router-dom';
import { Switch } from '@base-ui/react/switch';
import { usePlugin } from './PluginProvider';

/**
 * Simuliert eine von einer Browser-Erweiterung injizierte Kontrollleiste.
 * Bewusst optisch vom jeweiligen Host-Template abgesetzt (eigenes ui-Theme,
 * eigene Typografie, immer oberste Ebene) – sie soll erkennbar NICHT Teil
 * der jeweiligen Website sein, sondern von außen "darüber gelegt".
 *
 * Steht bewusst UNTER dem Drawer (siehe `BiasDrawer`, z-[70]), damit der
 * Drawer beim Öffnen nicht von dieser Leiste abgeschnitten wird.
 */
export function PluginBar() {
  const { enabled, setEnabled } = usePlugin();

  return (
    <div className="sticky top-0 z-40 flex h-11 items-center gap-3 border-b border-ui-border bg-ui-bg px-4 font-ui text-ui-text">
      <Link
        to="/"
        aria-label="Zurück zur Legit-Startseite"
        className="flex shrink-0 items-center gap-2 rounded-ui focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-accent"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-ui bg-ui-accent text-[12.5px] font-bold text-ui-accent-foreground">
          L
        </span>
        <span className="text-[13px] font-semibold tracking-tight">Legit</span>
      </Link>
      <span className="hidden shrink-0 rounded-full border border-ui-border px-2 py-0.5 text-[10.5px] text-ui-muted sm:inline-flex">
        Browser-Erweiterung · Beta
      </span>

      <span className="ml-auto truncate text-[12px] text-ui-muted">
        {enabled ? 'Markiert Bias auf dieser Seite' : 'Deaktiviert – Inhalt unverändert'}
      </span>

      <Switch.Root
        checked={enabled}
        onCheckedChange={setEnabled}
        aria-label="Legit-Plugin ein- oder ausschalten"
        className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-ui-border bg-ui-panel transition-colors data-[checked]:border-ui-accent data-[checked]:bg-ui-accent"
      >
        <Switch.Thumb className="block h-3.5 w-3.5 translate-x-0.5 rounded-full bg-white transition-transform data-[checked]:translate-x-[18px]" />
      </Switch.Root>
    </div>
  );
}
