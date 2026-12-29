import { z } from "zod";

export const importStatusSchema = z.enum([
  "uploaded",
  "queued",
  "processing",
  "completed",
  "failed",
]);

export type ImportStatus = z.infer<typeof importStatusSchema>;

export const watchEventSchema = z.object({
  title: z.string().min(1),
  channel: z.string().nullable(),
  watchedAt: z.coerce.date(),
  url: z.string().url().nullable().optional(),
});

export type WatchEventInput = z.infer<typeof watchEventSchema>;

export type InterestResult = {
  name: string;
  score: number;
  confidence: number;
  evidence: string[];
};

export type ChannelResult = {
  name: string;
  count: number;
};

export type ThemeResult = {
  phrase: string;
  count: number;
};

export type TimelineBucket = {
  label: string;
  count: number;
};

export type AnalysisResult = {
  totalEvents: number;
  dateRange: {
    from: string | null;
    to: string | null;
  };
  interests: InterestResult[];
  topChannels: ChannelResult[];
  repeatedThemes: ThemeResult[];
  timeline: TimelineBucket[];
  persona: string;
};

export type ImportQueueMessage = {
  importJobId: string;
  userId: string;
  s3Key: string;
};
