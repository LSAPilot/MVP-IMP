import { getArticleBySlug } from '../lib/content-loader';
import { formatDateDe, formatDateLongDe } from '../lib/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { BiasPluginRuntime } from '../components/plugin/BiasPluginRuntime';
import { PluginBar } from '../components/plugin/PluginBar';
import { BiasLegend } from '../components/plugin/BiasLegend';
import { BiasedMarkdown } from '../components/bias/BiasedMarkdown';

const SECTIONS = ['Politik', 'Wirtschaft', 'Feuilleton', 'Meinung', 'Sport'];

/** Host-Template Nr. 1: klassisches Zeitungslayout ("Die Tageschronik"). */
export default function NewspaperPage() {
  const article = getArticleBySlug('zeitung');
  useDocumentTitle(`${article.title} – Die Tageschronik`);

  return (
    <BiasPluginRuntime article={article}>
      <div className="min-h-screen bg-editorial-bg text-editorial-text">
        <PluginBar />

        {/* Zeitungs-Masthead: eigenständiges Branding, unabhängig vom Plugin-Balken darüber. */}
        <header className="border-b border-editorial-text/15">
          <div className="mx-auto max-w-3xl px-5 pb-4 pt-6 text-center">
            <p className="font-ui text-[11px] uppercase tracking-[0.25em] text-editorial-muted">
              {formatDateLongDe(article.date)} · Nr. 164 · Einzelpreis 3,20&nbsp;€
            </p>
            <p className="mt-2 font-editorial text-[2.6rem] font-bold tracking-tight text-editorial-text sm:text-[3.2rem] wrap-break-word">
              Die Tageschronik
            </p>
            <p className="mt-1 font-editorial text-[13px] italic text-editorial-muted">
              Unabhängig · Gegründet 1947
            </p>
          </div>
          <nav aria-label="Ressorts" className="border-t border-editorial-text/15">
            <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-1 px-5 py-2.5 font-ui text-[12.5px] font-medium tracking-wide text-editorial-muted">
              {SECTIONS.map((section) => (
                <li key={section} className={section === 'Meinung' ? 'text-editorial-accent' : undefined}>
                  {section}
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <main>
          <article className="mx-auto max-w-article px-5 pb-24 pt-10 sm:pt-14">
            <header className="mb-8">
              <p className="mb-3 font-ui text-[12px] font-semibold uppercase tracking-[0.12em] text-editorial-accent">
                Kommentar
              </p>
              <h1 className="font-editorial text-[2.1rem] font-bold leading-[1.18] tracking-[-0.015em] text-editorial-text sm:text-[2.5rem] wrap-break-word">
                {article.title}
              </h1>
              {article.subtitle && (
                <p className="mt-4 font-editorial text-[1.2rem] leading-snug text-editorial-muted">
                  {article.subtitle}
                </p>
              )}
              <p className="mt-5 font-ui text-[13px] text-editorial-muted">
                <span className="font-semibold text-editorial-text">{article.author}</span>
                <span className="px-1.5 text-editorial-muted/60">·</span>
                {formatDateDe(article.date)}
                {article.readingTime && (
                  <>
                    <span className="px-1.5 text-editorial-muted/60">·</span>
                    {article.readingTime} Lesezeit
                  </>
                )}
              </p>
            </header>

            <BiasLegend />

            <div className="article-body font-editorial text-[19px] leading-[1.7] text-editorial-text">
              <BiasedMarkdown text={article.body} />
            </div>
          </article>
        </main>
      </div>
    </BiasPluginRuntime>
  );
}
