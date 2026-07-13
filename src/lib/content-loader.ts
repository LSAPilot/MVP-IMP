import matter from 'gray-matter';
import type {
  Article,
  BiasAnnotation,
  BiasPosition,
  BiasSource,
  PositionKey,
  SocialPostAuthor,
  ChatMessage,
} from '../types/article';
import { isBiasDirection } from './bias-taxonomy';
import { POSITION_KEYS } from './positions';
import { extractBiasPassages } from './bias-syntax';
import { splitIntoParagraphs } from './paragraphs';
import { parseSocialFeed } from './social-feed';

/**
 * Alle Artikel werden zur Build-Zeit als rohe Strings eingesammelt
 * (`?raw`), aber erst beim Aufruf von `getArticleBySlug()` geparst – so ist
 * sichergestellt, dass der Buffer-Polyfill für gray-matter bereits gesetzt ist
 * (siehe `src/lib/polyfills.ts`).
 */
const rawArticles = import.meta.glob('../content/articles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function slugFromPath(path: string): string {
  const file = path.split('/').pop() ?? path;
  return file.replace(/\.md$/, '');
}

function asString(value: unknown, field: string, slug: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Artikel "${slug}": Frontmatter-Feld "${field}" fehlt oder ist ungültig.`);
  }
  return value;
}

function parseSources(value: unknown): BiasSource[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
    .map((entry) => ({
      title: typeof entry.title === 'string' ? entry.title : 'Quelle',
      url: typeof entry.url === 'string' ? entry.url : '#',
    }));
}

function parsePosition(key: PositionKey, raw: unknown, fallbackText: string): BiasPosition {
  const entry = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const text = typeof entry.text === 'string' && entry.text.trim() !== '' ? entry.text : fallbackText;
  return { key, text, sources: parseSources(entry.sources) };
}

function parseAnnotations(
  raw: unknown,
  passages: Record<string, string>,
  slug: string,
): Record<string, BiasAnnotation> {
  if (typeof raw !== 'object' || raw === null) return {};
  const result: Record<string, BiasAnnotation> = {};

  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value !== 'object' || value === null) continue;
    const entry = value as Record<string, unknown>;

    if (!isBiasDirection(entry.direction)) {
      throw new Error(
        `Artikel "${slug}", Annotation "${id}": unbekannte Bias-Richtung "${String(entry.direction)}".`,
      );
    }

    const passage = passages[id] ?? '';
    const rawPositions =
      typeof entry.positions === 'object' && entry.positions !== null
        ? (entry.positions as Record<string, unknown>)
        : {};

    // `current` fällt auf die markierte Originalpassage zurück, wenn kein
    // eigener Text im Frontmatter gepflegt ist.
    const positions = Object.fromEntries(
      POSITION_KEYS.map((key) => [
        key,
        parsePosition(key, rawPositions[key], key === 'current' ? passage : ''),
      ]),
    ) as Record<PositionKey, BiasPosition>;

    result[id] = {
      id,
      direction: entry.direction,
      label: typeof entry.label === 'string' ? entry.label : id,
      explanation: typeof entry.explanation === 'string' ? entry.explanation : '',
      passage,
      positions,
    };
  }

  return result;
}

function parseSocialAuthors(value: unknown): SocialPostAuthor[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
    .map((entry) => ({
      name: typeof entry.name === 'string' ? entry.name : 'Unbekannt',
      handle: typeof entry.handle === 'string' ? entry.handle : 'unbekannt',
    }));
}

function parseChatMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is Record<string, unknown> => typeof entry === 'object' && entry !== null)
    .map((entry) => {
      const role = entry.role === 'user' || entry.role === 'assistant' ? entry.role : 'user';
      return {
        role,
        author: typeof entry.author === 'string' ? entry.author : 'Unbekannt',
      };
    });
}

function parseArticle(path: string, rawContent: string): Article {
  const slug = slugFromPath(path);
  const { data, content } = matter(rawContent);
  const passages = extractBiasPassages(content);
  const socialAuthors = parseSocialAuthors(data.socialAuthors);
  const chatMessages = parseChatMessages(data.chatMessages);

  // Nur relevant, wenn das Social-Template diesen Artikel nutzt (socialAuthors
  // gepflegt): jeder Account braucht dann genau einen per `@handle` erkannten Post.
  if (socialAuthors.length > 0) {
    const { posts } = parseSocialFeed(content, socialAuthors);
    if (posts.length !== socialAuthors.length) {
      throw new Error(
        `Artikel "${slug}": ${socialAuthors.length} socialAuthors, aber ${posts.length} per @handle erkannte Posts im Body – muss übereinstimmen.`,
      );
    }
  }

  // Nur relevant, wenn das Chat-Template diesen Artikel nutzt (chatMessages
  // gepflegt): jeder Absatz braucht dann genau eine zugeordnete Nachricht.
  if (chatMessages.length > 0) {
    const paragraphCount = splitIntoParagraphs(content).length;
    if (chatMessages.length !== paragraphCount) {
      throw new Error(
        `Artikel "${slug}": ${chatMessages.length} chatMessages, aber ${paragraphCount} Absätze im Body – muss übereinstimmen.`,
      );
    }
  }

  return {
    slug,
    title: asString(data.title, 'title', slug),
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : undefined,
    author: asString(data.author, 'author', slug),
    date: asString(data.date, 'date', slug),
    readingTime: typeof data.readingTime === 'string' ? data.readingTime : undefined,
    annotations: parseAnnotations(data.annotations, passages, slug),
    body: content,
    hashtag: typeof data.hashtag === 'string' ? data.hashtag : undefined,
    socialAuthors,
    chatMessages,
  };
}

/**
 * Lädt den Artikel für eine bestimmte Vorlage anhand des Datei-Slugs
 * (Dateiname ohne `.md`, z. B. `zeitung` für `zeitung.md`). Jede Host-Vorlage
 * bringt so ihren eigenen, für das Format geschriebenen Text mit.
 */
export function getArticleBySlug(slug: string): Article {
  const path = `../content/articles/${slug}.md`;
  const raw = rawArticles[path];
  if (raw === undefined) {
    throw new Error(`Kein Artikel unter src/content/articles/${slug}.md gefunden.`);
  }
  return parseArticle(path, raw);
}
