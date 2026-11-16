import type { Metadata } from "next";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { WatchList, type WatchArticle } from "@/components/veille/WatchList";
import { watchSources } from "@/content/veille";
import { getDictionary } from "@/content/i18n/ui";
import { fetchFeed } from "@/lib/rss";
import { alternates, type Locale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/veille">): Promise<Metadata> {
  const locale = (await params).lang as Locale;
  const t = getDictionary(locale);
  return {
    title: `${t.meta.watch} — Adam Bellanger`,
    description: t.watch.intro,
    alternates: alternates(locale, "watch"),
  };
}

/** Latest article of each source: a short selection, one card per feed. */
const PER_SOURCE = 1;
/** Feeds are re-fetched every 3 days; the selection is replaced, not kept. */
const REFRESH = 3 * 24 * 60 * 60;
/** Sponsored posts ("Bon plan…", "Sponsored") aren't tech watch. */
const SKIP = /^(bons? plans?|sponsoris|sponsored)/i;

export default async function VeillePage({
  params,
}: PageProps<"/[lang]/veille">) {
  const locale = (await params).lang as Locale;
  const t = getDictionary(locale);
  const formatDate = new Intl.DateTimeFormat(t.numberLocale, {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Paris",
  });

  const feeds = await Promise.all(
    watchSources.map((source) => fetchFeed(source.feed, REFRESH)),
  );

  // Two feeds of the same site can share an article: skip it and take that
  // feed's next one, so every source still gets its card.
  const seen = new Set<string>();
  const articles: WatchArticle[] = feeds
    .flatMap((items, i) =>
      (items ?? [])
        .filter((item) => !SKIP.test(item.title))
        .toSorted((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
        .filter((item) => !seen.has(item.link))
        .slice(0, PER_SOURCE)
        .map((item) => {
          seen.add(item.link);
          return {
            ...item,
            source: watchSources[i].name,
            topic: watchSources[i].topic,
          };
        }),
    )
    .toSorted((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .map((item) => ({
      ...item,
      dateTime: item.date,
      date: item.date ? formatDate.format(new Date(item.date)) : null,
    }));

  const sites = [
    ...new Map(
      watchSources.map((s, i) => [s.site, { ...s, down: feeds[i] === null }]),
    ).values(),
  ];

  return (
    <div className="theme-light flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-32 pt-40 sm:px-10 sm:pt-48">
        <SplitText
          text={t.watch.title}
          className="font-display text-6xl sm:text-8xl"
        />
        <Reveal delay={0.1}>
          <p className="mt-8 max-w-2xl text-lg text-muted">{t.watch.intro}</p>
        </Reveal>

        <div className="mt-12">
          <WatchList articles={articles} locale={locale} />
        </div>

        <Reveal className="mt-20">
          <h2 className="font-mono text-xs uppercase tracking-widest text-accent">
            {t.watch.sources}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {sites.map((source) => (
              <li key={source.site}>
                <a
                  href={source.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground/80 underline decoration-foreground/30 underline-offset-4 hover:text-accent"
                  title={source.down ? t.watch.unavailable : undefined}
                >
                  {source.name}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
