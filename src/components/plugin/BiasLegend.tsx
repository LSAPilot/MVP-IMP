import { BIAS_DIRECTIONS, BIAS_TAXONOMY } from '../../lib/bias-taxonomy';
import { usePlugin } from './PluginProvider';

/**
 * Kurzer, vom Plugin eingeblendeter Hinweis + Farb-Legende.
 * Verschwindet vollständig, wenn das Plugin deaktiviert ist.
 */
export function BiasLegend() {
  const { enabled } = usePlugin();
  if (!enabled) return null;

  return (
    <aside className="mb-10 rounded-ui border border-ui-border bg-ui-panel px-4 py-3.5 font-ui">
      <p className="text-[12.5px] leading-snug text-ui-muted">
        <span className="font-semibold text-ui-text">Hinweis von Legit:</span> Markierte Stellen
        sind potenziell gefärbt. Mit der Maus darüberfahren zeigt die Richtung – ein Klick öffnet die
        Einordnung mit Positionen im Vergleich und Quellen.
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {BIAS_DIRECTIONS.map((direction) => {
          const meta = BIAS_TAXONOMY[direction];
          return (
            <li key={direction} className="flex items-center gap-1.5 text-[11.5px] text-ui-muted">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px]"
                style={{ backgroundColor: meta.bg, borderColor: meta.text }}
              />
              {meta.label}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
