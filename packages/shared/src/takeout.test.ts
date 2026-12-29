import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { parseTakeoutArchive, parseWatchHistoryJson } from "./takeout";

describe("parseWatchHistoryJson", () => {
  it("parses YouTube watch history records", () => {
    const events = parseWatchHistoryJson(
      JSON.stringify([
        {
          title: "Watched AWS tutorial",
          titleUrl: "https://www.youtube.com/watch?v=abc",
          subtitles: [{ name: "Cloud Lessons" }],
          time: "2026-01-01T12:00:00Z",
        },
      ]),
    );

    expect(events).toHaveLength(1);
    expect(events[0]?.title).toBe("AWS tutorial");
    expect(events[0]?.channel).toBe("Cloud Lessons");
  });
});

describe("parseTakeoutArchive", () => {
  it("extracts only YouTube history JSON files", () => {
    const archive = zipSync({
      "Takeout/YouTube and YouTube Music/history/watch-history.json": strToU8(
        JSON.stringify([{ title: "Watched Piano lesson", time: "2026-01-01T12:00:00Z" }]),
      ),
      "Takeout/Other/file.json": strToU8(JSON.stringify([{ title: "Ignored", time: "2026-01-01T12:00:00Z" }])),
    });

    expect(parseTakeoutArchive(archive)).toHaveLength(1);
  });
});
