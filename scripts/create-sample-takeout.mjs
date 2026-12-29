import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { zipSync, strToU8 } from "fflate";

const events = [
  {
    title: "Watched AWS Terraform TypeScript tutorial",
    titleUrl: "https://www.youtube.com/watch?v=sample1",
    subtitles: [{ name: "Cloud Lessons" }],
    time: "2026-01-10T18:30:00Z",
  },
  {
    title: "Watched Best piano album live session",
    titleUrl: "https://www.youtube.com/watch?v=sample2",
    subtitles: [{ name: "Tiny Concerts" }],
    time: "2026-02-12T20:10:00Z",
  },
  {
    title: "Watched TypeScript software architecture explained",
    titleUrl: "https://www.youtube.com/watch?v=sample3",
    subtitles: [{ name: "Cloud Lessons" }],
    time: "2026-02-20T09:00:00Z",
  },
];

const archive = zipSync({
  "Takeout/YouTube and YouTube Music/history/watch-history.json": strToU8(JSON.stringify(events, null, 2)),
});

const target = path.resolve("uploads/sample-youtube-takeout.zip");
await mkdir(path.dirname(target), { recursive: true });
await writeFile(target, archive);
console.log(target);
