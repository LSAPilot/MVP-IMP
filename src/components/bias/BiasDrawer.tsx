import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Tabs } from '@base-ui/react/tabs';
import type { BiasAnnotation, BiasPosition, BiasSource, PositionKey } from '../../types/article';
import type { PositionLoader } from '../../lib/mock-llm';
import { getBiasMeta } from '../../lib/bias-taxonomy';
import { POSITION_KEYS, POSITION_META } from '../../lib/positions';
import { SkeletonText } from './SkeletonText';

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ui-muted">
      {children}
    </h3>
  );
}

function SourceList({ sources }: { sources: BiasSource[] }) {
  if (sources.length === 0) {
    return <p className="text-[12.5px] italic text-ui-muted">Für diese Position sind keine Quellen hinterlegt.</p>;
  }
  return (
    <ul className="space-y-2">
      {sources.map((source) => (
        <li key={source.url}>
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer noopener"
            className="group flex items-start gap-2 rounded-ui border border-ui-border bg-ui-bg px-3 py-2.5 text-[13px] leading-snug text-ui-text transition-colors hover:border-ui-accent hover:bg-ui-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-accent"
          >
            <span aria-hidden="true" className="mt-0.5 text-ui-muted transition-colors group-hover:text-ui-accent">
              ↗
            </span>
            <span className="font-medium underline-offset-2 group-hover:underline">{source.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Inhalt eines einzelnen Positions-Tabs: Formulierung + zugehörige Quellen. */
function PositionView({
  positionKey,
  position,
  loading,
  accentColor,
  fallbackText,
}: {
  positionKey: PositionKey;
  position: BiasPosition | undefined;
  loading: boolean;
  accentColor: string;
  fallbackText: string;
}) {
  const hint = POSITION_META[positionKey].hint;

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="rounded-ui border-l-2 bg-ui-panel px-4 py-3.5" style={{ borderColor: accentColor }}>
          <SkeletonText lines={3} />
        </div>
        <div className="space-y-2">
          <div className="h-9 animate-pulse rounded-ui bg-ui-panel" />
          <div className="h-9 w-4/5 animate-pulse rounded-ui bg-ui-panel" />
        </div>
      </div>
    );
  }

  const text = position?.text?.trim() ? position.text : fallbackText;
  const sources = position?.sources ?? [];

  return (
    // `key` erzwingt ein Remount pro Position → das Fade-In läuft bei jedem Wechsel neu.
    <div key={positionKey} className="animate-fade-in space-y-5 motion-reduce:animate-none">
      <p className="text-[12px] leading-snug text-ui-muted">{hint}</p>
      <blockquote
        className="rounded-ui border-l-2 bg-ui-panel px-4 py-3 text-[15px] leading-relaxed text-ui-text"
        style={{ borderColor: accentColor }}
      >
        {positionKey === 'current' ? `„${text}“` : text}
      </blockquote>
      <div>
        <SectionLabel>Quellen zu dieser Position</SectionLabel>
        <SourceList sources={sources} />
      </div>
    </div>
  );
}

function DrawerContent({
  annotation,
  loadPosition,
}: {
  annotation: BiasAnnotation;
  loadPosition: PositionLoader;
}) {
  const meta = getBiasMeta(annotation.direction);
  const [active, setActive] = useState<PositionKey>('current');
  // `current` ist sofort verfügbar; `counter`/`neutral` werden bei Bedarf
  // (simuliert) geladen und danach gecacht.
  const [cache, setCache] = useState<Partial<Record<PositionKey, BiasPosition>>>(() => ({
    current: annotation.positions.current,
  }));
  const [loadingKey, setLoadingKey] = useState<PositionKey | null>(null);

  useEffect(() => {
    // Bereits geladen? Dann nichts tun. `cache` wird bewusst NICHT als Dependency
    // geführt: sonst würde `setLoadingKey`/`setCache` den Effekt erneut auslösen und
    // dessen Cleanup den laufenden Ladevorgang abbrechen. So läuft der Effekt nur bei
    // einem Tab-Wechsel – und der Cleanup bricht dann korrekt einen veralteten Ladevorgang ab.
    if (cache[active]) return;

    let cancelled = false;
    setLoadingKey(active);
    loadPosition(annotation.id, active)
      .then((position) => {
        if (cancelled) return;
        setCache((prev) => ({ ...prev, [active]: position }));
        setLoadingKey((prev) => (prev === active ? null : prev));
      })
      .catch(() => {
        if (!cancelled) setLoadingKey((prev) => (prev === active ? null : prev));
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `cache` absichtlich ausgelassen (siehe Kommentar)
  }, [active, annotation.id, loadPosition]);

  return (
    <>
      <header className="flex items-start justify-between gap-4 border-b border-ui-border px-6 py-5">
        <div>
          <Dialog.Title className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ui-muted">
            Bias-Einordnung
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            Erklärung, Positionen im Vergleich und die jeweiligen Quellen zu dieser markierten Stelle.
          </Dialog.Description>
          <span
            className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold"
            style={{ backgroundColor: meta.bg, color: meta.text }}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.text }} />
            {meta.label}
          </span>
        </div>
        <Dialog.Close
          aria-label="Einordnung schließen"
          className="-mr-1.5 -mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-ui text-[18px] leading-none text-ui-muted transition-colors hover:bg-ui-panel hover:text-ui-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-accent"
        >
          ✕
        </Dialog.Close>
      </header>

      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <section>
          <SectionLabel>Warum ist das markiert?</SectionLabel>
          <p className="text-[14px] leading-relaxed text-ui-text">{annotation.explanation}</p>
        </section>

        <section>
          <SectionLabel>Positionen im Vergleich</SectionLabel>
          <Tabs.Root value={active} onValueChange={(value) => setActive(value as PositionKey)}>
            <Tabs.List className="flex gap-1 rounded-ui border border-ui-border bg-ui-panel p-1">
              {POSITION_KEYS.map((key) => (
                <Tabs.Tab
                  key={key}
                  value={key}
                  className="flex-1 cursor-pointer rounded-ui px-2 py-1.5 text-center text-[12px] font-medium text-ui-muted transition-colors hover:text-ui-text data-[active]:bg-ui-bg data-[active]:text-ui-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ui-accent"
                >
                  {POSITION_META[key].label}
                </Tabs.Tab>
              ))}
            </Tabs.List>

            {POSITION_KEYS.map((key) => (
              <Tabs.Panel key={key} value={key} className="mt-4 focus-visible:outline-none">
                <PositionView
                  positionKey={key}
                  position={cache[key]}
                  loading={loadingKey === key && !cache[key]}
                  accentColor={meta.text}
                  fallbackText={key === 'current' ? annotation.passage : annotation.label}
                />
              </Tabs.Panel>
            ))}
          </Tabs.Root>
        </section>
      </div>
    </>
  );
}

interface BiasDrawerProps {
  annotation: BiasAnnotation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loadPosition: PositionLoader;
}

/**
 * Drawer (Base UI Dialog, als rechtes Side-Panel gestylt) mit der vollständigen
 * Einordnung zu einer markierten Stelle: Erklärung + drei Positionen im Vergleich.
 */
export function BiasDrawer({ annotation, open, onOpenChange, loadPosition }: BiasDrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} modal>
      <Dialog.Portal>
        {/* z-[60]/z-[70]: bewusst über der PluginBar (z-40) und jedem Host-Header,
            damit der Drawer beim Öffnen nichts abschneidet und nicht abgeschnitten wird. */}
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-slate-900/25 opacity-0 transition-opacity duration-200 data-[open]:opacity-100 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-[440px] translate-x-full flex-col overflow-hidden rounded-l-ui border-l border-ui-border bg-ui-bg font-ui text-ui-text outline-none transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[open]:translate-x-0 data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full motion-reduce:transition-none">
          {annotation && (
            <DrawerContent key={annotation.id} annotation={annotation} loadPosition={loadPosition} />
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
