import type { SocialPostAuthor } from '../types/article';

/** Ein einzelner Post, einem Account aus `socialAuthors` zugeordnet. */
export interface SocialFeedPost {
  author: SocialPostAuthor;
  text: string;
}

export interface SocialFeed {
  /** Freier Text vor dem ersten erkannten Account-Handle (z. B. eine Einleitung). */
  intro: string;
  posts: SocialFeedPost[];
}

const HANDLE_LINE = /^@([\p{L}0-9_]+)/u;

function normalizeHandle(handle: string): string {
  return handle.replace(/^@/, '').toLowerCase();
}

/**
 * Zerlegt den Markdown-Body des Social-Templates in einzelne Posts.
 *
 * Erkennt Zeilen der Form `@handle …` (z. B. `@FrageDenBund 🐦`) als Beginn
 * eines neuen Posts und ordnet sie per Handle einem Account aus
 * `socialAuthors` zu – unabhängig davon, ob die Handle-Zeile einen eigenen
 * Absatz bildet oder (z. B. am Anfang, nach einer Einleitung) im selben
 * Absatz wie vorangehender Text steht. Alles vor dem ersten erkannten Handle
 * gilt als Einleitung.
 */
export function parseSocialFeed(body: string, authors: SocialPostAuthor[]): SocialFeed {
  const byHandle = new Map(authors.map((author) => [normalizeHandle(author.handle), author]));
  const lines = body.split('\n');

  const introLines: string[] = [];
  const posts: SocialFeedPost[] = [];
  let currentAuthor: SocialPostAuthor | null = null;
  let currentLines: string[] = [];

  function flush() {
    if (currentAuthor) {
      const text = currentLines.join('\n').trim();
      if (text.length > 0) {
        posts.push({ author: currentAuthor, text });
      }
    }
    currentLines = [];
  }

  for (const line of lines) {
    const match = line.trim().match(HANDLE_LINE);
    const author = match ? byHandle.get(normalizeHandle(match[1])) : undefined;

    if (author) {
      flush();
      currentAuthor = author;
    } else if (currentAuthor) {
      currentLines.push(line);
    } else {
      introLines.push(line);
    }
  }
  flush();

  return { intro: introLines.join('\n').trim(), posts };
}
