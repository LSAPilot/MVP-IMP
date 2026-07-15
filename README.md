# Legit

MVP eines **Browser-Plugins** (hier als reine Frontend-Simulation), das Bias und
gefärbte Aussagen in redaktionellen Texten markiert und einordnet – unabhängig
davon, auf welcher Website der Text erscheint. Vollständig client-seitig,
**kein Backend**, statisch deploybar (Vercel).

Um genau diese Host-Unabhängigkeit zu zeigen, läuft das Plugin in diesem Repo
auf **drei unterschiedlichen Vorlagen** (Zeitung, Social-Feed, Blog) – siehe
[Vorlagen](#vorlagen-showcase) unten.

## Funktionsumfang (genau drei Kernfunktionen)

1. **Automatische Bias-Kennzeichnung** – gebiaste Stellen sind im Fließtext dezent
   markiert; Hover zeigt eine Kurzinfo zur Richtung.
2. **Positionen im Vergleich** – der Drawer zeigt drei Tabs (momentane Position,
   Gegenposition, neutralere Position), jeweils mit eigener Formulierung und
   eigenen Quellen. Gegenposition/neutrale Position werden simuliert nachgeladen
   (Skeleton-Loader, künstlicher Delay).
3. **Quellenbasierte Einordnung** – jede Position listet die Quellen, die genau
   diese Einordnung stützen.

Bewusst **nicht** enthalten: Nutzer-Annotationen, Login, echte LLM-Anbindung
(alles Content-/Positions-/Perspektiv-bezogene ist gemockt).

## Vorlagen (Showcase)

| Route | Vorlage | Branding |
|---|---|---|
| `/` | Navigations-Hub | Legit (Plugin selbst) |
| `/zeitung` | Nachrichtenportal | „Die Tageschronik“ |
| `/social` | Social-Media-Feed | „Chirp“ |
| `/blog` | Blog | „Klartext“ |

Alle drei Vorlagen zeigen denselben Kommentartext, jede mit eigenem,
unabhängigem Branding/Layout. Das Plugin selbst greift nur an einer einzigen
Stelle in den Inhalt ein: [BiasedMarkdown](src/components/bias/BiasedMarkdown.tsx).

### Das Plugin ein-/ausschalten

Jede Vorlage zeigt oben eine schmale, vom Host-Layout bewusst abgesetzte Leiste
([PluginBar](src/components/plugin/PluginBar.tsx)) – sie simuliert eine von einer
Erweiterung injizierte Kontrollleiste (eigenes Sans-UI-Theme, eigene Marke
„Legit“, immer zuoberst). Der Schalter darin blendet Highlighting, Tooltip und
Drawer komplett aus; der Zustand wird in `localStorage`
(`legit:plugin-enabled`) gespeichert und gilt **seitenübergreifend** für alle
drei Vorlagen, auch nach einem harten Reload.

## Tech-Stack

Vite · React · TypeScript · React Router · Tailwind CSS (v4) ·
[Base UI](https://base-ui.com) (`@base-ui/react` – Tooltip, Dialog, Tabs, Switch)
· gray-matter · react-markdown + remark-gfm.

## Entwicklung

```bash
npm install
npm run dev        # Dev-Server
npm run build      # tsc -b && vite build  → dist/
npm run preview    # gebautes dist/ lokal ansehen
npm run typecheck  # nur Typprüfung
```

## Inhalte pflegen

Artikel liegen als **Markdown + YAML-Frontmatter** unter
[src/content/articles/](src/content/articles/) – **eine Datei pro Vorlage**,
per Dateiname dem jeweiligen Template zugeordnet und über
`getArticleBySlug()` ([content-loader.ts](src/lib/content-loader.ts)) geladen:

| Datei | Vorlage |
|---|---|
| [zeitung.md](src/content/articles/zeitung.md) | `/zeitung` |
| [blog.md](src/content/articles/blog.md) | `/blog` |
| [social.md](src/content/articles/social.md) | `/social` |

Jede Datei hat einen eigenen, für das Format geschriebenen Text (unterschiedliches
Thema, unterschiedliche Autor:innen) – das Team annotiert direkt im
Frontmatter, keine Annotations-UI nötig.

Bias-Stellen werden im Body mit minimaler Inline-Syntax markiert:

```
[markierter Text]{bias:b1}
```

`b1` wird im Frontmatter unter `annotations` aufgelöst (Richtung, Label,
Erklärung, sowie `positions.current/counter/neutral` mit je eigenem Text und
eigenen Quellen). Siehe [zeitung.md](src/content/articles/zeitung.md) als
vollständiges Beispiel mit vier Annotationen.

Das Social-Template ([SocialPage.tsx](src/pages/SocialPage.tsx)) zerlegt seinen
eigenen Body zusätzlich anhand von Leerzeilen in einzelne „Posts“
([splitIntoParagraphs](src/lib/paragraphs.ts)) – ohne den Inhalt zu duplizieren.

### Bias-Taxonomie

`emotional` · `einseitig` · `unbelegt` · `suggestiv` – je mit eigenem,
gedämpftem Farbton (siehe [src/lib/bias-taxonomy.ts](src/lib/bias-taxonomy.ts)).

## Architektur-Notizen

- **Drei Theme-Ebenen, sauber getrennt:**
  - `--ui-*` – das Plugin selbst (PluginBar, Tooltip, Drawer, Legende):
    identisch auf allen drei Vorlagen, zurückhaltend, Sans-Schrift.
  - `--editorial-*` – Standard-Editorial-Theme der Zeitung (Serif, warm).
  - Social/Blog bringen ihr **eigenes** Host-Branding direkt per Tailwind-Klassen
    mit (kein globales Token nötig) – zeigt, dass das Plugin unabhängig vom
    Host-Theme funktioniert.
  - Konvention: rechteckige Flächen → `rounded-ui`, Pills/Punkte →
    `rounded-full`. Keine Schatten – Abgrenzung ausschließlich über `border`.
- **Plugin als eigener Mount-Point:** jede Vorlage kapselt ihren Inhalt in
  [BiasPluginRuntime](src/components/plugin/BiasPluginRuntime.tsx) – das ist die
  einzige Komponente, die Annotationen bereitstellt und den Drawer rendert,
  vergleichbar mit dem, was eine Extension in eine beliebige Seite injiziert.
- **Bias-Syntax → Komponente:** ein remark-Plugin
  ([src/lib/bias-syntax.ts](src/lib/bias-syntax.ts)) wandelt `[text]{bias:id}` in
  ein `<bias-highlight>`-Element, das
  [BiasedMarkdown](src/components/bias/BiasedMarkdown.tsx) an `BiasHighlight`
  überführt. `BiasHighlight` selbst prüft den globalen Plugin-Zustand
  ([PluginProvider](src/components/plugin/PluginProvider.tsx)) und rendert bei
  Deaktivierung nur den reinen Text – ohne Markierung, Tooltip oder Klick-Handler.
- **Mock-LLM:** [src/lib/mock-llm.ts](src/lib/mock-llm.ts) liefert
  `createPositionLoader(annotations): (annotationId, position) => Promise<BiasPosition>`
  – gleiche Signatur wie ein späterer echter API-Call, daher leicht austauschbar.
- **gray-matter im Browser:** benötigt einen `Buffer`-Polyfill
  ([src/lib/polyfills.ts](src/lib/polyfills.ts)), der als erster Import in
  [src/main.tsx](src/main.tsx) geladen wird; Frontmatter wird lazy geparst.

## Deployment (Vercel)

Framework-Preset **Vite** (Build `npm run build`, Output `dist`). Die App nutzt
jetzt Client-seitiges Routing (React Router) – deshalb liegt eine minimale
[vercel.json](vercel.json) bei, die alle Pfade auf `index.html` zurückschreibt
(SPA-Fallback), damit z. B. ein direkter Aufruf von `/social` nicht zu einem
404 führt.

## TODO 

- Text von der Indexseite anpassen (/)
- Analytics einbauen (muss noch getestet werden) -> funktioniert (/)
- Quellen herausarbeiten für den Chat (/)
- Weniger Anzeigen bei Social Seite anpassen (evt komplett rausnehem) (rausgenommen) (/)
- Qualität der Quellen sicherstellen 
- Redditpost erstellen in r/de und r/Studium 