import type { Locale } from "@/lib/i18n";

// RSS feeds aggregated on the tech watch page (/veille). Add or remove a
// source here; the page fetches every feed server-side, cached for 3 days.

export type WatchTopic = "cyber" | "network" | "cloud" | "tech";

export type WatchSource = {
  name: string;
  /** RSS or Atom feed URL. */
  feed: string;
  /** Public site, linked from the sources list. */
  site: string;
  topic: WatchTopic;
};

export const watchTopics: Record<WatchTopic, Record<Locale, string>> = {
  cyber: { fr: "Cybersécurité", en: "Cybersecurity" },
  network: { fr: "Réseaux & systèmes", en: "Networks & systems" },
  cloud: { fr: "Cloud & infra", en: "Cloud & infra" },
  tech: { fr: "Actu IT", en: "IT news" },
};

export const watchSources: WatchSource[] = [
  {
    name: "CERT-FR",
    feed: "https://www.cert.ssi.gouv.fr/alerte/feed/",
    site: "https://www.cert.ssi.gouv.fr",
    topic: "cyber",
  },
  {
    name: "ZATAZ",
    feed: "https://www.zataz.com/feed/",
    site: "https://www.zataz.com",
    topic: "cyber",
  },
  {
    name: "The Hacker News",
    feed: "https://feeds.feedburner.com/TheHackersNews",
    site: "https://thehackernews.com",
    topic: "cyber",
  },
  {
    name: "BleepingComputer",
    feed: "https://www.bleepingcomputer.com/feed/",
    site: "https://www.bleepingcomputer.com",
    topic: "cyber",
  },
  {
    name: "IT-Connect",
    feed: "https://www.it-connect.fr/feed/",
    site: "https://www.it-connect.fr",
    topic: "network",
  },
  {
    name: "Le Monde Informatique",
    feed: "https://www.lemondeinformatique.fr/flux-rss/thematique/reseaux-et-telecoms/rss.xml",
    site: "https://www.lemondeinformatique.fr",
    topic: "network",
  },
  {
    name: "Le Monde Informatique",
    feed: "https://www.lemondeinformatique.fr/flux-rss/thematique/le-monde-du-cloud-computing/rss.xml",
    site: "https://www.lemondeinformatique.fr",
    topic: "cloud",
  },
  {
    name: "Cloudflare Blog",
    feed: "https://blog.cloudflare.com/rss/",
    site: "https://blog.cloudflare.com",
    topic: "cloud",
  },
  {
    name: "Next",
    feed: "https://next.ink/feed/",
    site: "https://next.ink",
    topic: "tech",
  },
  {
    name: "LeMagIT",
    feed: "https://www.lemagit.fr/rss/ContentSyndication.xml",
    site: "https://www.lemagit.fr",
    topic: "tech",
  },
];
