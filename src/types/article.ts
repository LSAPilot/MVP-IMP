/**
 * Domänen-Typen für Artikel und Bias-Annotationen.
 * Quelle der Wahrheit ist das YAML-Frontmatter der Markdown-Dateien
 * unter `src/content/articles/*.md`.
 */

/** Die vier Bias-Richtungen der MVP-Taxonomie. */
export type BiasDirection = 'emotional' | 'einseitig' | 'unbelegt' | 'suggestiv';

/**
 * Die drei Positionen, zwischen denen im Drawer per Tab gewechselt werden kann.
 *  - `current`  → die momentane Formulierung (so, wie sie im Text steht)
 *  - `counter`  → die Gegenposition
 *  - `neutral`  → eine neutralere, abgewogene Formulierung
 */
export type PositionKey = 'current' | 'counter' | 'neutral';

/** Eine Quelle, die eine Position stützt. */
export interface BiasSource {
  title: string;
  url: string;
}

/** Eine Position mit eigener Formulierung und eigenen Quellen. */
export interface BiasPosition {
  key: PositionKey;
  /** Die Formulierung dieser Position. */
  text: string;
  /** Quellen, die genau diese Position stützen (variieren je Position). */
  sources: BiasSource[];
}

/** Eine im Frontmatter aufgelöste Bias-Annotation (`b1`, `b2`, …). */
export interface BiasAnnotation {
  /** Annotation-ID, z. B. `b1` (Schlüssel im Frontmatter). */
  id: string;
  /** Richtung des Bias – steuert Farbe & Badge. */
  direction: BiasDirection;
  /** Kurzes Label, z. B. "Emotionalisierende Sprache". */
  label: string;
  /** Erklärung, warum die Stelle markiert ist (positionsübergreifend). */
  explanation: string;
  /**
   * Die markierte Originalpassage aus dem Fließtext.
   * Wird beim Laden aus dem Markdown-Body abgeleitet (nicht im Frontmatter gepflegt).
   */
  passage: string;
  /** Die drei Positionen (Formulierung + Quellen) im Vergleich. */
  positions: Record<PositionKey, BiasPosition>;
}

/**
 * Ein Account, dem im Social-Template einer der Absätze des Bodys zugeordnet
 * ist (ein Account pro Absatz, in Reihenfolge). Nur für dieses Template genutzt.
 */
export interface SocialPostAuthor {
  name: string;
  handle: string;
}

/**
 * Eine Chat-Nachricht im Chat-Template.
 * Eine Nachricht pro Absatz im Body (in Reihenfolge).
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  author: string;
}

/** Ein vollständig geparster Artikel inkl. Annotationen und Markdown-Body. */
export interface Article {
  slug: string;
  title: string;
  subtitle?: string;
  author: string;
  date: string;
  readingTime?: string;
  /** Annotationen, gemappt nach ID (`b1`, `b2`, …). */
  annotations: Record<string, BiasAnnotation>;
  /** Roher Markdown-Body (inkl. `[text]{bias:id}`-Inline-Syntax). */
  body: string;
  /** Nur für das Social-Template: Hashtag der Timeline (ohne führendes '#'). */
  hashtag?: string;
  /** Nur für das Social-Template: ein Account pro Absatz im Body (gleiche Reihenfolge). */
  socialAuthors: SocialPostAuthor[];
  /** Nur für das Chat-Template: eine Nachricht pro Absatz im Body (Rolle + Autor). */
  chatMessages: ChatMessage[];
}
