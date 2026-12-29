import { unzipSync, strFromU8 } from "fflate";
import { watchEventSchema, type WatchEventInput } from "./types";

type TakeoutRecord = {
  title?: string;
  titleUrl?: string;
  subtitles?: Array<{ name?: string }>;
  time?: string;
  header?: string;
};

export function parseTakeoutArchive(input: Uint8Array): WatchEventInput[] {
  const files = unzipSync(input);
  const historyFiles = Object.entries(files).filter(([name]) => isYouTubeHistoryFile(name));

  if (historyFiles.length === 0) {
    throw new Error("No YouTube watch history JSON file was found in the Takeout archive.");
  }

  const events = historyFiles.flatMap(([, bytes]) => parseWatchHistoryJson(strFromU8(bytes)));
  return dedupeEvents(events);
}

export function parseWatchHistoryJson(json: string): WatchEventInput[] {
  const raw = JSON.parse(json) as unknown;

  if (!Array.isArray(raw)) {
    throw new Error("YouTube watch history JSON must be an array.");
  }

  return raw
    .map((record) => normalizeTakeoutRecord(record as TakeoutRecord))
    .filter((event): event is WatchEventInput => event !== null);
}

function normalizeTakeoutRecord(record: TakeoutRecord): WatchEventInput | null {
  if (!record.title || !record.time) {
    return null;
  }

  const title = record.title.replace(/^Watched\s+/i, "").trim();
  const channel = record.subtitles?.[0]?.name?.trim() || null;
  const url = record.titleUrl ?? null;

  const parsed = watchEventSchema.safeParse({
    title,
    channel,
    watchedAt: new Date(record.time),
    url,
  });

  return parsed.success ? parsed.data : null;
}

function isYouTubeHistoryFile(name: string): boolean {
  const normalized = name.toLocaleLowerCase("en");
  return (
    normalized.endsWith(".json") &&
    normalized.includes("youtube") &&
    (normalized.includes("watch-history") || normalized.includes("watch history") || normalized.includes("historia oglądania"))
  );
}

function dedupeEvents(events: WatchEventInput[]): WatchEventInput[] {
  const seen = new Set<string>();
  const deduped: WatchEventInput[] = [];

  for (const event of events) {
    const key = `${event.watchedAt.toISOString()}|${event.title}|${event.channel ?? ""}`;
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    deduped.push(event);
  }

  return deduped;
}
