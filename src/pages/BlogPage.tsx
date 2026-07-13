import type { CSSProperties } from 'react';
import { getArticleBySlug } from '../lib/content-loader';
import { formatDateDe } from '../lib/format';
import { initialsFor } from '../lib/initials';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { BiasPluginRuntime } from '../components/plugin/BiasPluginRuntime';
import { PluginBar } from '../components/plugin/PluginBar';
import { BiasLegend } from '../components/plugin/BiasLegend';
import { BiasedMarkdown } from '../components/bias/BiasedMarkdown';

const BLOG_ACCENT = '#0D9488';

/** Host-Template Nr. 3: persönlicher Meinungsblog ("Klartext"). */
export default function BlogPage() {
  const article = getArticleBySlug('blog');
  useDocumentTitle(`${article.title} – Klartext`);

  return (
    <BiasPluginRuntime article={article}>
      <div className="min-h-screen bg-white text-slate-900">
        <PluginBar />

        <header className="border-b border-slate-200">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4 font-ui">
            <span className="text-[17px] font-bold tracking-tight">
              Klar<span style={{ color: BLOG_ACCENT }}>text</span>
            </span>
            <nav className="flex gap-5 text-[13px] font-medium text-slate-500">
              <span>Start</span>
              <span>Themen</span>
              <span>Über</span>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-2xl px-6 py-12 sm:py-16">
          <span
            className="inline-flex rounded-full px-2.5 py-1 font-ui text-[11px] font-semibold"
            style={{ backgroundColor: `${BLOG_ACCENT}1a`, color: BLOG_ACCENT }}
          >
            Meinung
          </span>
          <h1 className="mt-4 text-[2rem] font-bold leading-tight tracking-tight text-slate-900 sm:text-[2.5rem]">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="mt-3 text-[17px] leading-relaxed text-slate-500">{article.subtitle}</p>
          )}

          <div className="mt-6 flex items-center gap-3 border-y border-slate-100 py-4 font-ui">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-semibold text-white"
              style={{ backgroundColor: BLOG_ACCENT }}
            >
              {initialsFor(article.author)}
            </span>
            <div className="text-[13px] leading-tight">
              <p className="font-semibold text-slate-900">{article.author}</p>
              <p className="text-slate-500">
                {formatDateDe(article.date)}
                {article.readingTime && ` · ${article.readingTime} Lesezeit`}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <BiasLegend />
          </div>

          <div
            className="article-body font-editorial text-[18px] leading-[1.75] text-slate-800"
            style={{ '--article-accent': BLOG_ACCENT } as CSSProperties}
          >
            <BiasedMarkdown text={article.body} />
          </div>

          <footer className="mt-12 flex items-center gap-4 border-t border-slate-100 pt-6 font-ui text-[13px] text-slate-500">
            <span>♥ 128</span>
            <span>💬 24 Kommentare</span>
            <span>↗ Teilen</span>
          </footer>
        </main>
      </div>
    </BiasPluginRuntime>
  );
}
