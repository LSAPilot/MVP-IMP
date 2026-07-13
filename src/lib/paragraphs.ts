/**
 * Zerlegt einen Markdown-Body anhand von Leerzeilen in einzelne Absätze.
 * Genutzt vom Social-Template, um den Artikel als Trend-Timeline aus
 * Einzelposts unterschiedlicher Accounts darzustellen (jeder Absatz enthält
 * höchstens eine Bias-Markierung, siehe `social.md`, daher bleibt die
 * Inline-Syntax pro Absatz intakt).
 */
export function splitIntoParagraphs(markdown: string): string[] {
  return markdown
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}
