/**
 * Skeleton-Loader für den simulierten Perspektivwechsel.
 * Bewusst im Tool-Theme (gedämpfte Balken, `animate-pulse`).
 */
export function SkeletonText({ lines = 4 }: { lines?: number }) {
  const widths = ['100%', '96%', '92%', '60%', '84%', '70%'];
  return (
    <div className="space-y-2.5" aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-3 animate-pulse rounded-full bg-ui-border"
          style={{ width: widths[index % widths.length] }}
        />
      ))}
    </div>
  );
}
