import { useState } from 'react';
import { getArticleBySlug } from '../lib/content-loader';
import { parseSocialFeed } from '../lib/social-feed';
import { parseBiasSyntax } from '../lib/bias-syntax';
import { initialsFor } from '../lib/initials';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { BiasPluginRuntime } from '../components/plugin/BiasPluginRuntime';
import { PluginBar } from '../components/plugin/PluginBar';
import { BiasedMarkdown } from '../components/bias/BiasedMarkdown';
import type { SocialPostAuthor } from '../types/article';

const CHIRP_BLUE = '#1D9BF0';
// Feste Farbpalette, damit unterschiedliche Accounts im Feed optisch auseinanderzuhalten sind.
const AVATAR_PALETTE = ['#1D9BF0', '#8B5CF6', '#F59E0B', '#10B981', '#EC4899'];

// Ab dieser sichtbaren Zeichenzahl (ohne Bias-Markup) wird ein Post eingeklappt
// und über "Mehr anzeigen" aufklappbar – ähnlich wie bei langen Posts auf X/Twitter.
const EXPAND_THRESHOLD = 200;

function visibleLength(markdown: string): number {
  return parseBiasSyntax(markdown).reduce(
    (sum, segment) => sum + (segment.type === 'text' ? segment.value.length : segment.text.length),
    0,
  );
}

function timeLabel(index: number): string {
  // Rein dekorative, aufsteigende Zeitstempel für den Feed.
  const minutes = index * 6 + 2;
  return `vor ${minutes} Min.`;
}

/** Ein einzelner Post-Text: klappt sich ab `EXPAND_THRESHOLD` sichtbaren Zeichen ein. */
function SocialPostText({ text }: { text: string }) {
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
          className="mt-1 text-[13px] font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-accent"
          style={{ color: CHIRP_BLUE }}
        >
          {expanded ? 'Weniger anzeigen' : 'Mehr anzeigen'}
        </button>
      )}
    </div>
  );
}

function SocialPost({
  author,
  text,
  index,
  color,
}: {
  author: SocialPostAuthor;
  text: string;
  index: number;
  color: string;
}) {
  return (
    <li className="flex gap-3 border-b border-slate-100 px-4 py-3.5">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
        style={{ backgroundColor: color }}
      >
        {initialsFor(author.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-1 text-[14.5px]">
          <span className="font-semibold">{author.name}</span>
          <span className="text-slate-500">@{author.handle}</span>
          <span className="text-slate-400">· {timeLabel(index)}</span>
        </p>
        <div className="mt-0.5 text-[14.5px] leading-relaxed">
          <SocialPostText text={text} />
        </div>
        <div className="mt-2.5 flex max-w-xs justify-between text-[12.5px] text-slate-500">
          <span>💬 {3 + index}</span>
          <span>🔁 {7 + index * 2}</span>
          <span>♥ {21 + index * 5}</span>
          <span>↗</span>
        </div>
      </div>
    </li>
  );
}

/**
 * Host-Template Nr. 2: Kurznachrichten-Feed im Stil bekannter sozialer Netzwerke
 * ("Chirp"). Zeigt einen Trend: mehrere unterschiedliche Accounts posten
 * unabhängig voneinander zum selben Hashtag – wie eine echte Trend-Timeline.
 */
export default function SocialPage() {
  const article = getArticleBySlug('social');
  const hashtag = article.hashtag ?? article.title;
  useDocumentTitle(`#${hashtag} – Chirp`);
  const { posts } = parseSocialFeed(article.body, article.socialAuthors);

  return (
    <BiasPluginRuntime article={article}>
      <div className="min-h-screen bg-white font-ui text-slate-900">
        <PluginBar />
        <h1 className="sr-only">Chirp – Trend: #{hashtag}</h1>

        <header className="sticky top-11 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
          <span aria-hidden="true" className="text-[20px] leading-none" style={{ color: CHIRP_BLUE }}>
            ◆
          </span>
          <span className="text-[16px] font-bold">Chirp</span>
          <nav className="ml-auto flex gap-4 text-[13px] font-medium text-slate-500">
            <span>Start</span>
            <span>Suche</span>
            <span>Mitteilungen</span>
          </nav>
        </header>

        <main className="mx-auto max-w-xl border-x border-slate-200">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-[13px] text-slate-500">Trend in Deutschland</p>
            <p className="text-[19px] font-extrabold tracking-tight" style={{ color: CHIRP_BLUE }}>
              #{hashtag}
            </p>
            <p className="text-[13px] text-slate-500">{posts.length} Beiträge</p>
          </div>

          <ol>
            {posts.map((post, index) => (
              <SocialPost
                key={index}
                author={post.author}
                text={post.text}
                index={index}
                color={AVATAR_PALETTE[index % AVATAR_PALETTE.length]}
              />
            ))}
          </ol>
        </main>
      </div>
    </BiasPluginRuntime>
  );
}
