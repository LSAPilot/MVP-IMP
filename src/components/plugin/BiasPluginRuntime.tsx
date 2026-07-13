import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Article } from '../../types/article';
import { createPositionLoader } from '../../lib/mock-llm';
import { AnnotationsProvider } from '../bias/annotations-context';
import { BiasDrawer } from '../bias/BiasDrawer';
import { usePlugin } from './PluginProvider';

/**
 * Der eigentliche "Plugin-Mountpoint" einer Host-Seite: stellt Annotationen
 * per Context bereit und rendert den Drawer daneben. Jedes Template
 * (Zeitung/Social/Blog) wickelt seinen Inhalt in diese Komponente ein –
 * ganz so, wie eine Extension ihre Laufzeit in eine beliebige Seite injiziert.
 */
export function BiasPluginRuntime({ article, children }: { article: Article; children: ReactNode }) {
  const { enabled } = usePlugin();
  const loadPosition = useMemo(() => createPositionLoader(article.annotations), [article.annotations]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openAnnotation = useCallback((id: string) => {
    setSelectedId(id);
    setDrawerOpen(true);
  }, []);

  // Wird das Plugin bei offenem Drawer deaktiviert, schließt dieser sofort.
  useEffect(() => {
    if (!enabled) setDrawerOpen(false);
  }, [enabled]);

  const annotationsContext = useMemo(
    () => ({ annotations: article.annotations, openAnnotation }),
    [article.annotations, openAnnotation],
  );

  const selectedAnnotation = selectedId ? (article.annotations[selectedId] ?? null) : null;

  return (
    <AnnotationsProvider value={annotationsContext}>
      {children}
      <BiasDrawer
        annotation={selectedAnnotation}
        open={drawerOpen && enabled}
        onOpenChange={setDrawerOpen}
        loadPosition={loadPosition}
      />
    </AnnotationsProvider>
  );
}
