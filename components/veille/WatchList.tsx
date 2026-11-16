"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { watchTopics, type WatchTopic } from "@/content/veille";
import { getDictionary } from "@/content/i18n/ui";
import type { Locale } from "@/lib/i18n";

export type WatchArticle = {
  title: string;
  link: string;
  excerpt: string;
  source: string;
  topic: WatchTopic;
  /** Already formatted on the server, so server and client HTML match. */
  date: string | null;
  dateTime: string | null;
};

const FILTERS = ["all", ...(Object.keys(watchTopics) as WatchTopic[])] as const;

export function WatchList({
  articles,
  locale,
}: {
  articles: WatchArticle[];
  locale: Locale;
}) {
  const t = getDictionary(locale).watch;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const reducedMotion = useReducedMotion();
  const visible =
    filter === "all" ? articles : articles.filter((a) => a.topic === filter);

  if (articles.length === 0)
    return <p className="mt-8 text-muted">{t.empty}</p>;

  return (
    <>
      <div
        role="group"
        aria-label={t.filterLabel}
        className="mt-4 flex flex-wrap gap-2"
      >
        {FILTERS.map((f) => {
          const count =
            f === "all"
              ? articles.length
              : articles.filter((a) => a.topic === f).length;
          if (count === 0) return null;
          const active = f === filter;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`cursor-pointer rounded-full border px-5 py-2.5 text-sm transition-colors ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-foreground/15 hover:border-foreground/40"
              }`}
            >
              {f === "all" ? t.all : watchTopics[f][locale]}
              <sup className="ml-1 font-mono text-[10px] opacity-60">
                {count}
              </sup>
            </button>
          );
        })}
      </div>

      <ul className="mt-8 flex flex-col border-b border-foreground/10">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((article, i) => (
            <motion.li
              key={article.link}
              layout={!reducedMotion}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, transition: { duration: 0.15 } }
              }
              transition={{
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1],
                delay: Math.min(i, 6) * 0.05,
              }}
              className="border-t border-foreground/10"
            >
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid gap-3 py-7 sm:grid-cols-[12rem_1fr] sm:gap-10"
              >
                <div className="font-mono text-xs uppercase tracking-widest">
                  <p className="text-accent">{article.source}</p>
                  <p className="mt-1 text-muted">
                    {watchTopics[article.topic][locale]}
                    {article.date && article.dateTime && (
                      <>
                        {" · "}
                        <time dateTime={article.dateTime}>{article.date}</time>
                      </>
                    )}
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-xl leading-snug transition-colors group-hover:text-accent sm:text-2xl">
                    {article.title}
                    <span
                      aria-hidden
                      className="ml-2 inline-block text-base opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      ↗
                    </span>
                  </h2>
                  {article.excerpt && (
                    <p className="mt-2 text-foreground/70">{article.excerpt}</p>
                  )}
                </div>
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
