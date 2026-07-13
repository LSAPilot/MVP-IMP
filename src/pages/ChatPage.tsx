import { useState } from 'react';
import { getArticleBySlug } from '../lib/content-loader';
import { splitIntoParagraphs } from '../lib/paragraphs';
import { parseBiasSyntax } from '../lib/bias-syntax';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { BiasPluginRuntime } from '../components/plugin/BiasPluginRuntime';
import { PluginBar } from '../components/plugin/PluginBar';
import { BiasedMarkdown } from '../components/bias/BiasedMarkdown';
import type { ChatMessage } from '../types/article';

const EXPAND_THRESHOLD = 250;

function visibleLength(markdown: string): number {
  return parseBiasSyntax(markdown).reduce(
    (sum, segment) => sum + (segment.type === 'text' ? segment.value.length : segment.text.length),
    0,
  );
}

/** Ein einzelner Chat-Nachricht-Text: klappt sich ab `EXPAND_THRESHOLD` sichtbaren Zeichen ein. */
function ChatMessageText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = visibleLength(text) > EXPAND_THRESHOLD;

  return (
    <div>
      <div className={isLong && !expanded ? 'line-clamp-4' : undefined}>
        <BiasedMarkdown text={text} />
      </div>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 text-[12.5px] font-medium text-ui-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-accent"
        >
          {expanded ? 'Weniger anzeigen' : 'Mehr anzeigen'}
        </button>
      )}
    </div>
  );
}

function ChatBubble({
  message,
  content,
}: {
  message: ChatMessage;
  content: string;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
        style={{
          backgroundColor: isUser ? '#8B5CF6' : '#10B981',
        }}
      >
        {message.author.charAt(0).toUpperCase()}
      </div>
      <div className={`max-w-lg space-y-1 ${isUser ? 'text-right' : 'text-left'}`}>
        <p className="text-[12px] font-medium text-ui-muted">{message.author}</p>
        <div
          className={`rounded-lg px-4 py-3 text-[14px] leading-relaxed ${
            isUser
              ? 'bg-ui-accent text-white'
              : 'bg-ui-panel text-ui-text'
          }`}
        >
          <ChatMessageText text={content} />
        </div>
      </div>
    </div>
  );
}

/**
 * Host-Template Nr. 3: Conversational Chat Interface
 * Zeigt einen Dialog zwischen Benutzer und Assistant zu einem Thema,
 * mit voller Unterstützung für Bias-Markierungen und expandierbare Nachrichten.
 */
export default function ChatPage() {
  const article = getArticleBySlug('chat');
  useDocumentTitle(`${article.title} – Legit Chat`);
  const messages = splitIntoParagraphs(article.body);

  return (
    <BiasPluginRuntime article={article}>
      <div className="flex h-screen flex-col bg-ui-bg font-ui text-ui-text">
        <PluginBar />

        <header className="border-b border-ui-border bg-ui-panel px-6 py-5">
          <h1 className="text-[17px] font-bold">{article.title}</h1>
          <p className="mt-1 text-[13px] text-ui-muted">{article.author}</p>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-2xl space-y-6 px-6 py-8">
            {messages.map((content, index) => (
              <ChatBubble
                key={index}
                message={article.chatMessages[index]}
                content={content}
              />
            ))}
          </div>
        </main>

        <div className="border-t border-ui-border bg-ui-panel p-4">
          <p className="text-center text-[12px] text-ui-muted">
            Legit hat Bias-Markierungen in diesem Dialog identifiziert.
          </p>
        </div>
      </div>
    </BiasPluginRuntime>
  );
}
