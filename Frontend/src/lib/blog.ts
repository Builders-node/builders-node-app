import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

/**
 * The blog: one Markdown file per post in content/blog/, read at build time.
 *
 * Frontmatter:
 *   title        — the headline (and the page title)
 *   metaTitle    — optional shorter title for search results
 *   metaDescription — optional shorter description for search results
 *   description  — the search snippet and the lead under the headline
 *   date         — first published, YYYY-MM-DD
 *   updated      — optional, last meaningful change, YYYY-MM-DD
 *   category     — the topic it's filed under (shown on cards, used to filter)
 *   tags         — optional list
 *   cover        — image path under public/, e.g. /blog/coworking.jpg
 *   coverAlt     — what the cover shows
 *   author       — optional; defaults to the Builders Node team
 *   featured     — optional; the post shown large at the top of /blog
 *   draft        — optional; true keeps it off the site
 *
 * The file name is the URL: content/blog/what-is-prospera.md → /blog/what-is-prospera.
 */
const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

export type BlogPostMeta = {
  slug: string;
  title: string;
  metaTitle?: string;
  metaDescription?: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  category: string;
  cover: string;
  coverAlt: string;
  author: string;
  featured: boolean;
  readingMinutes: number;
};

export type BlogPost = BlogPostMeta & { html: string; headings: { id: string; text: string }[] };

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** marked escapes text for HTML; the table of contents wants it plain. */
function decodeEntities(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function readFile(slug: string) {
  const raw = fs.readFileSync(path.join(BLOG_DIR, `${slug}.md`), 'utf8');
  const { data, content } = matter(raw);
  const toDate = (value: unknown) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : value ? String(value) : undefined;
  const meta: BlogPostMeta = {
    slug,
    title: String(data.title ?? slug),
    metaTitle: data.metaTitle ? String(data.metaTitle) : undefined,
    metaDescription: data.metaDescription ? String(data.metaDescription) : undefined,
    description: String(data.description ?? ''),
    date: toDate(data.date) ?? '1970-01-01',
    updated: toDate(data.updated),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    category: String(data.category ?? 'Guides'),
    cover: String(data.cover ?? '/og-cover.jpg'),
    coverAlt: String(data.coverAlt ?? ''),
    author: String(data.author ?? 'Builders Node Team'),
    featured: data.featured === true,
    readingMinutes: Math.max(1, Math.ceil(content.split(/\s+/).length / 230)),
  };
  return { meta, content, draft: data.draft === true };
}

/** Published posts, newest first. */
export function getAllPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => readFile(file.replace(/\.md$/, '')))
    .filter((post) => !post.draft)
    .map((post) => post.meta)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): BlogPost | null {
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(path.join(BLOG_DIR, `${slug}.md`))) return null;
  const { meta, content, draft } = readFile(slug);
  if (draft) return null;

  // h2s get ids, so a table of contents and shared #links can point at them.
  const headings: { id: string; text: string }[] = [];
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    const plain = decodeEntities(text.replace(/<[^>]+>/g, ''));
    const id = slugify(plain);
    if (depth === 2) headings.push({ id, text: plain });
    if (depth === 2) return `<h2 id="${id}"><a href="#${id}" class="heading-anchor">${text}</a></h2>\n`;
    return `<h${depth} id="${id}">${text}</h${depth}>\n`;
  };
  // Links off-site open in a new tab and pass no referrer weight.
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const external = /^https?:\/\//.test(href) && !href.startsWith('https://buildersnode.com');
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${href}"${title ? ` title="${title}"` : ''}${attrs}>${text}</a>`;
  };
  const html = marked.parse(content, { renderer, async: false }) as string;
  return { ...meta, html, headings };
}
