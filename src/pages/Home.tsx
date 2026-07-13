import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const FEATURES = [
  {
    title: 'Automatische Kennzeichnung',
    description: 'Gefärbte Passagen werden dezent im Text markiert, während du liest – kein grelles Highlighting.',
  },
  {
    title: 'Positionen im Vergleich',
    description: 'Ein Klick zeigt die Gegenposition und eine neutralere Formulierung, jeweils mit eigenen Quellen.',
  },
  {
    title: 'Jederzeit abschaltbar',
    description: 'Ein Schalter in der Kontrollleiste blendet Legit auf jeder Seite sofort wieder aus.',
  },
];

const EXAMPLES = [
  {
    to: '/zeitung',
    name: 'Die Tageschronik',
    kind: 'Nachrichtenportal',
    description:
      'Ein Nachrichtenportal mit Meinungskommentaren. Probier Legit direkt am aktuellen Kommentar zur Homeoffice-Debatte aus.',
  },
  {
    to: '/social',
    name: 'Chirp',
    kind: 'Kurznachrichten-Netzwerk',
    description:
      'Sieh dir an, wie Legit einzelne Beiträge verschiedener Accounts im Trend #Viertagewoche einordnet.',
  },
  {
    to: '/blog',
    name: 'Klartext',
    kind: 'Meinungsblog',
    description: 'Ein unabhängiger Blog. Teste Legit an einem Beitrag über Algorithmen und Meinungsmache.',
  },
  {
    to: '/chat',
    name: 'Chat-Dialog',
    kind: 'KI-Konversation',
    description: 'Sieh dir an, wie Legit auch in Konversationen bias erkennt – hier ein Dialog zur Informationsfreiheit.',
  },
];

export default function Home() {
  useDocumentTitle('Legit – Bias direkt beim Lesen erkennen');

  return (
    <div className="min-h-screen bg-ui-bg font-ui text-ui-text">
      <div className="mx-auto max-w-2xl px-6 py-16 sm:py-20">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-ui bg-ui-accent text-[16px] font-bold text-ui-accent-foreground">
            L
          </span>
          <span className="rounded-full border border-ui-border px-2.5 py-1 text-[11px] font-medium text-ui-muted">
            Work in Progress
          </span>
        </div>

        <h1 className="mt-5 text-[2rem] font-bold tracking-tight sm:text-[2.4rem]">Legit</h1>
        <p className="mt-2 text-[17px] font-medium text-ui-text">
          Erkennt gefärbte Aussagen, bevor sie dich unbemerkt erreichen.
        </p>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ui-muted">
          Legit ist eine Browser-Erweiterung, die Bias und einseitige Formulierungen direkt auf der Seite
          kennzeichnet, die du gerade liest – unabhängig davon, welche Website das ist. Ein Klick zeigt dir
          Kontext: warum eine Stelle auffällig ist, welche Position dagegensteht, und eine neutralere
          Formulierung, jeweils mit Quellen.
        </p>

        <ul className="mt-8 space-y-4">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="flex gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-accent" aria-hidden="true" />
              <div>
                <p className="text-[14px] font-semibold text-ui-text">{feature.title}</p>
                <p className="text-[13.5px] leading-snug text-ui-muted">{feature.description}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ui-muted">
            Selbst ausprobieren
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-snug text-ui-muted">
            Legit läuft im Hintergrund auf jeder Website. Bis zur Veröffentlichung als Erweiterung kannst du
            es hier bereits an vier Beispiel-Websites live ausprobieren:
          </p>

          <div className="mt-5 space-y-4">
            {EXAMPLES.map((example) => (
              <Link
                key={example.to}
                to={example.to}
                className="group block rounded-ui border border-ui-border bg-ui-panel px-5 py-4 transition-colors hover:border-ui-accent hover:bg-ui-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-accent"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[15px] font-semibold">{example.name}</span>
                  <span className="rounded-full border border-ui-border px-2 py-0.5 text-[11px] text-ui-muted">
                    {example.kind}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-snug text-ui-muted">{example.description}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-medium text-ui-accent">
                  Jetzt ausprobieren
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <p className="mt-12 text-[12px] leading-snug text-ui-muted">
          Legit befindet sich aktuell in aktiver Entwicklung. Der Schalter in der Kontrollleiste merkt sich
          seinen Zustand geräteweit über alle vier Beispiele hinweg.
        </p>
      </div>
    </div>
  );
}
