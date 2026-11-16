// Minimal RSS 2.0 / Atom reader for the tech watch page. Feeds are trusted,
// well-formed sources, so a few regexes are enough: no XML dependency.

export type FeedItem = {
  title: string;
  link: string;
  /** ISO date, or null when the feed gives none we can parse. */
  date: string | null;
  excerpt: string;
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  laquo: "«",
  raquo: "»",
  eacute: "é",
  egrave: "è",
  agrave: "à",
  ccedil: "ç",
};

function decode(text: string) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n =
        code[1].toLowerCase() === "x"
          ? parseInt(code.slice(2), 16)
          : Number(code.slice(1));
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** CDATA, tags and entities removed, whitespace collapsed. */
function toText(raw: string) {
  const unwrapped = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  // Some feeds escape their HTML, so strip tags again after decoding.
  return decode(unwrapped.replace(/<[^>]*>/g, " "))
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function field(block: string, ...tags: string[]) {
  for (const tag of tags) {
    const match = block.match(
      new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"),
    );
    if (match && match[1].trim()) return match[1];
  }
  return "";
}

function link(block: string) {
  const rss = toText(field(block, "link"));
  if (rss) return rss;
  // Atom: <link rel="alternate" href="…"/>, or the first link without rel.
  const links = [...block.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
  const alternate = links.find(
    (attrs) => !/rel=/.test(attrs) || /rel=["']alternate["']/.test(attrs),
  );
  return decode(alternate?.match(/href=["']([^"']+)["']/)?.[1] ?? "");
}

function excerpt(raw: string, max = 220) {
  // WordPress footer: "Le post X est apparu en premier sur Y."
  const text = toText(raw).replace(
    /\s*(Le post|The post) .+? (est apparu en premier sur|appeared first on) .*$/,
    "",
  );
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max)).replace(/[\s,;:.]+$/, "")}…`;
}

export function parseFeed(xml: string): FeedItem[] {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];
  return blocks
    .map((block) => {
      const raw = field(block, "pubDate", "published", "updated", "dc:date");
      const time = raw ? Date.parse(toText(raw)) : NaN;
      return {
        title: toText(field(block, "title")),
        link: link(block),
        date: Number.isNaN(time) ? null : new Date(time).toISOString(),
        excerpt: excerpt(field(block, "description", "summary", "content")),
      };
    })
    .filter((item) => item.title && /^https?:\/\//.test(item.link));
}

/** Fetches and parses a feed; null when it is unreachable or invalid. */
export async function fetchFeed(
  url: string,
  revalidate = 3600,
): Promise<FeedItem[] | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate },
      signal: AbortSignal.timeout(8000),
      headers: {
        "User-Agent":
          "adambellanger.pro tech-watch (+https://adambellanger.pro)",
      },
    });
    if (!res.ok) return null;
    return parseFeed(await res.text());
  } catch {
    return null;
  }
}
