import { describe, expect, it } from "vitest";
import { analyzeWatchHistory, tokenize } from "./analysis";

describe("tokenize", () => {
  it("removes English and Polish stopwords", () => {
    expect(tokenize("Jak to jest with TypeScript and Terraform?")).toEqual(["typescript", "terraform"]);
  });
});

describe("analyzeWatchHistory", () => {
  it("builds a deterministic identity summary", () => {
    const result = analyzeWatchHistory([
      {
        title: "AWS Terraform TypeScript tutorial",
        channel: "Cloud Lessons",
        watchedAt: new Date("2026-01-01T12:00:00Z"),
        url: null,
      },
      {
        title: "Best piano album live",
        channel: "Tiny Concerts",
        watchedAt: new Date("2026-02-01T12:00:00Z"),
        url: null,
      },
    ]);

    expect(result.totalEvents).toBe(2);
    expect(result.interests.map((interest) => interest.name)).toContain("Technology");
    expect(result.topChannels[0]?.name).toBe("Cloud Lessons");
    expect(result.persona).toContain("deterministic summary");
  });
});
