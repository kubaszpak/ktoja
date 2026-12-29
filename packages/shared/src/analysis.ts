import type { AnalysisResult, InterestResult, WatchEventInput } from "./types";
import { stopwords } from "./stopwords";

type TaxonomyCategory = {
  name: string;
  keywords: string[];
};

const taxonomy: TaxonomyCategory[] = [
  {
    name: "Music",
    keywords: ["album", "concert", "guitar", "lyrics", "music", "piano", "playlist", "song", "utwór", "piosenka", "muzyka"],
  },
  {
    name: "Technology",
    keywords: ["ai", "aws", "code", "coding", "developer", "javascript", "programming", "software", "terraform", "typescript"],
  },
  {
    name: "Sports",
    keywords: ["basketball", "football", "goal", "league", "match", "nba", "soccer", "tennis", "mecz", "piłka", "pilka"],
  },
  {
    name: "Gaming",
    keywords: ["game", "gameplay", "gaming", "minecraft", "playthrough", "steam", "xbox", "gra", "gry"],
  },
  {
    name: "Politics And Society",
    keywords: ["election", "government", "history", "news", "politics", "society", "wybory", "polityka", "wiadomości", "wiadomosci"],
  },
  {
    name: "Learning",
    keywords: ["course", "explained", "guide", "learn", "lecture", "tutorial", "wyjaśnienie", "wyjasnienie", "nauka", "kurs"],
  },
  {
    name: "Lifestyle",
    keywords: ["fitness", "food", "home", "morning", "productivity", "travel", "workout", "jedzenie", "podróż", "podroz"],
  },
];

export function tokenize(text: string): string[] {
  return text
    .toLocaleLowerCase("pl")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 3 && !stopwords.has(token));
}

export function analyzeWatchHistory(events: WatchEventInput[]): AnalysisResult {
  const sortedEvents = [...events].sort((a, b) => a.watchedAt.getTime() - b.watchedAt.getTime());
  const tokenCounts = new Map<string, number>();
  const channelCounts = new Map<string, number>();
  const categoryScores = new Map<string, { score: number; evidence: Set<string> }>();
  const timelineCounts = new Map<string, number>();

  for (const event of sortedEvents) {
    const tokens = tokenize([event.title, event.channel ?? ""].join(" "));

    for (const token of tokens) {
      tokenCounts.set(token, (tokenCounts.get(token) ?? 0) + 1);
    }

    if (event.channel) {
      channelCounts.set(event.channel, (channelCounts.get(event.channel) ?? 0) + 1);
    }

    for (const category of taxonomy) {
      const hits = tokens.filter((token) => category.keywords.includes(token));
      if (hits.length > 0) {
        const current = categoryScores.get(category.name) ?? { score: 0, evidence: new Set<string>() };
        current.score += hits.length;
        current.evidence.add(event.channel ?? event.title);
        categoryScores.set(category.name, current);
      }
    }

    const bucket = event.watchedAt.toISOString().slice(0, 7);
    timelineCounts.set(bucket, (timelineCounts.get(bucket) ?? 0) + 1);
  }

  const repeatedThemes = [...tokenCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([phrase, count]) => ({ phrase, count }));

  const inferredFromTokens = repeatedThemes.slice(0, 5).map<InterestResult>((theme) => ({
    name: titleCase(theme.phrase),
    score: theme.count,
    confidence: Math.min(0.9, 0.35 + theme.count / Math.max(events.length, 1)),
    evidence: [theme.phrase],
  }));

  const taxonomyInterests = [...categoryScores.entries()].map<InterestResult>(([name, value]) => ({
    name,
    score: value.score,
    confidence: Math.min(0.95, 0.45 + value.score / Math.max(events.length, 1)),
    evidence: [...value.evidence].slice(0, 4),
  }));

  const interests = mergeInterests([...taxonomyInterests, ...inferredFromTokens]).slice(0, 8);
  const topChannels = [...channelCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));

  const timeline = [...timelineCounts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, count]) => ({ label, count }));

  return {
    totalEvents: events.length,
    dateRange: {
      from: sortedEvents[0]?.watchedAt.toISOString() ?? null,
      to: sortedEvents.at(-1)?.watchedAt.toISOString() ?? null,
    },
    interests,
    topChannels,
    repeatedThemes,
    timeline,
    persona: buildPersona(interests, topChannels),
  };
}

function mergeInterests(interests: InterestResult[]): InterestResult[] {
  const merged = new Map<string, InterestResult>();

  for (const interest of interests) {
    const key = interest.name.toLocaleLowerCase("pl");
    const current = merged.get(key);

    if (!current) {
      merged.set(key, interest);
      continue;
    }

    current.score += interest.score;
    current.confidence = Math.max(current.confidence, interest.confidence);
    current.evidence = [...new Set([...current.evidence, ...interest.evidence])].slice(0, 4);
  }

  return [...merged.values()].sort((a, b) => b.score - a.score);
}

function buildPersona(interests: InterestResult[], channels: { name: string; count: number }[]): string {
  if (interests.length === 0) {
    return "Your algorithmic reflection is still forming. Upload more watch history to reveal stronger patterns.";
  }

  const primary = interests[0]?.name ?? "curiosity";
  const secondary = interests[1]?.name;
  const channel = channels[0]?.name;

  const parts = [`Your feed seems to treat you as someone pulled toward ${primary}`];

  if (secondary) {
    parts.push(`with a recurring side-current of ${secondary}`);
  }

  if (channel) {
    parts.push(`and it keeps returning to signals from ${channel}`);
  }

  return `${parts.join(", ")}. This is a deterministic summary from your own exported watch history, not a platform claim.`;
}

function titleCase(value: string): string {
  return value.charAt(0).toLocaleUpperCase("pl") + value.slice(1);
}
