import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { remarkBias } from '../../lib/bias-syntax';
import { BiasHighlight } from './BiasHighlight';

/** Liest die Bias-ID robust aus den hast-Properties des `<bias-highlight>`-Elements. */
function readBiasId(node: unknown): string | undefined {
  const properties = (node as { properties?: Record<string, unknown> } | undefined)?.properties ?? {};
  const candidate =
    properties.biasId ?? properties['data-bias-id'] ?? properties.dataBiasId ?? properties.biasid;
  return typeof candidate === 'string' ? candidate : undefined;
}

/**
 * react-markdown-Mapping: das vom remark-Plugin erzeugte `<bias-highlight>`-
 * Element wird zur interaktiven `BiasHighlight`-Komponente.
 */
const markdownComponents = {
  'bias-highlight': ({ node, children }: { node?: unknown; children?: ReactNode }) => {
    const id = readBiasId(node);
    if (!id) return <>{children}</>;
    return <BiasHighlight id={id}>{children}</BiasHighlight>;
  },
} as Components;

const remarkPlugins = [remarkGfm, remarkBias];

/**
 * Rendert Markdown inklusive der `[text]{bias:id}`-Inline-Syntax.
 * Die einzige Stelle, an der das Plugin tatsächlich in den Host-Inhalt
 * eingreift – von allen drei Vorlagen (Zeitung/Social/Blog) gleichermaßen
 * genutzt, unabhängig von deren jeweiligem Layout.
 */
export function BiasedMarkdown({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={remarkPlugins} components={markdownComponents}>
      {text}
    </ReactMarkdown>
  );
}
