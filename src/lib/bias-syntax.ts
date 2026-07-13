import type { Root, Text } from 'mdast';
import { visit } from 'unist-util-visit';

/**
 * Inline-Syntax für Bias-Markierungen im Markdown-Body:
 *
 *     [markierter Text]{bias:b1}
 *
 * `b1` ist eine Annotation-ID, die im Frontmatter unter `annotations` aufgelöst wird.
 */
export const BIAS_PATTERN = /\[(.+?)\]\{bias:([\w-]+)\}/g;

export type BiasSegment =
  | { type: 'text'; value: string }
  | { type: 'bias'; text: string; id: string };

/**
 * Zerlegt einen String in Text- und Bias-Segmente.
 * Reine Funktion ohne React/Markdown-Abhängigkeiten – dadurch gut testbar.
 */
export function parseBiasSyntax(value: string): BiasSegment[] {
  const regex = new RegExp(BIAS_PATTERN.source, 'g');
  const segments: BiasSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(value)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: value.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'bias', text: match[1], id: match[2] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < value.length) {
    segments.push({ type: 'text', value: value.slice(lastIndex) });
  }

  return segments;
}

/** Alle in einem Markdown-Body vorkommenden Bias-Stellen (ID → Originaltext). */
export function extractBiasPassages(markdown: string): Record<string, string> {
  const regex = new RegExp(BIAS_PATTERN.source, 'g');
  const passages: Record<string, string> = {};
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdown)) !== null) {
    const [, text, id] = match;
    if (!(id in passages)) {
      passages[id] = text;
    }
  }
  return passages;
}

/**
 * remark-Plugin: ersetzt `[text]{bias:id}` in Text-Knoten durch ein eigenes
 * `<bias-highlight biasId="…">`-Element, das react-markdown via `components`
 * an die React-Komponente `BiasHighlight` überführt.
 *
 * Dies ist die robusteste Variante: sie operiert auf dem mdast-Baum (nicht auf
 * rohem HTML) und kommt ohne `rehype-raw` aus.
 */
export function remarkBias() {
  return (tree: Root): void => {
    visit(tree, 'text', (node: Text, index, parent) => {
      if (parent == null || index == null) return;

      const segments = parseBiasSyntax(node.value);
      const hasBias = segments.some((segment) => segment.type === 'bias');
      if (!hasBias) return;

      const replacement = segments.map((segment) => {
        if (segment.type === 'text') {
          return { type: 'text', value: segment.value } as Text;
        }
        // Ein "text"-Knoten mit `data.hName` wird von mdast-util-to-hast in ein
        // Element umgewandelt; `hChildren` liefert den sichtbaren Inhalt.
        return {
          type: 'text',
          value: '',
          data: {
            hName: 'bias-highlight',
            hProperties: { biasId: segment.id },
            hChildren: [{ type: 'text', value: segment.text }],
          },
        } as unknown as Text;
      });

      parent.children.splice(index, 1, ...replacement);
      // Hinter den eingefügten Knoten fortsetzen (kein erneutes Besuchen nötig).
      return index + replacement.length;
    });
  };
}
