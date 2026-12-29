import { Upload, RefreshCw, Trash2 } from "lucide-react";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "../../lib/auth";
import { prisma } from "../../lib/db";
import { env } from "../../lib/env";

async function uploadTakeout(formData: FormData) {
  "use server";

  const user = await requireUser();
  const file = formData.get("takeout");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Choose a Google Takeout zip file.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const { storeUpload } = await import("../../lib/storage");
  const { enqueueImport } = await import("../../lib/queue");
  const key = `users/${user.id}/imports/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9_.-]/g, "_")}`;

  await storeUpload(key, bytes);
  const job = await prisma.importJob.create({
    data: {
      userId: user.id,
      s3Key: key,
      status: "queued",
    },
  });
  await enqueueImport({ importJobId: job.id, userId: user.id, s3Key: key });
  revalidatePath("/dashboard");
}

async function deleteMyData() {
  "use server";

  const user = await requireUser();
  await prisma.user.delete({ where: { id: user.id } });
  const cookieStore = await cookies();
  cookieStore.delete(env.AUTH_COOKIE_NAME);
  redirect("/login");
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [jobs, snapshot] = await Promise.all([
    prisma.importJob.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.analysisSnapshot.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const summary = snapshot?.summary as DashboardSummary | undefined;

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <div className="brand">ktoja</div>
          <div className="muted">{user.email}</div>
        </div>
        <form action={deleteMyData}>
          <button className="button danger" type="submit">
            <Trash2 size={16} /> Delete data
          </button>
        </form>
      </header>

      <section className="grid">
        <div className="panel span-8 stack">
          <h1>Your algorithmic reflection</h1>
          <p className="muted">
            {summary?.persona ??
              "Upload a YouTube Takeout zip to generate a private deterministic analysis from your watch history."}
          </p>
          <form action={uploadTakeout} className="upload stack">
            <label htmlFor="takeout">Google Takeout zip</label>
            <input id="takeout" name="takeout" type="file" accept=".zip,application/zip" required />
            <button className="button" type="submit">
              <Upload size={16} /> Upload and analyze
            </button>
          </form>
        </div>

        <div className="panel span-4">
          <p className="muted">Watched videos analyzed</p>
          <div className="metric">{summary?.totalEvents ?? 0}</div>
          <p className="muted">{summary?.dateRange.from ? `${date(summary.dateRange.from)} - ${date(summary.dateRange.to)}` : "No import yet"}</p>
        </div>

        <div className="panel span-6">
          <h2>Import status</h2>
          <ul className="list">
            {jobs.length === 0 ? <li className="muted">No imports yet</li> : null}
            {jobs.map((job) => (
              <li key={job.id}>
                <span>{job.status}</span>
                <span className="muted">{job.eventCount} events</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel span-6">
          <h2>Top interests</h2>
          <ul className="list">
            {summary?.interests?.length ? null : <li className="muted">Waiting for completed analysis</li>}
            {summary?.interests?.map((interest) => (
              <li key={interest.name}>
                <span>{interest.name}</span>
                <span className="muted">{Math.round(interest.confidence * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel span-6">
          <h2>Channels that keep returning</h2>
          <ul className="list">
            {summary?.topChannels?.map((channel) => (
              <li key={channel.name}>
                <span>{channel.name}</span>
                <span className="muted">{channel.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel span-6">
          <h2>Repeated themes</h2>
          <ul className="list">
            {summary?.repeatedThemes?.map((theme) => (
              <li key={theme.phrase}>
                <span>{theme.phrase}</span>
                <span className="muted">{theme.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel span-12">
          <h2>Attention timeline</h2>
          <div className="stack">
            {summary?.timeline?.map((bucket) => (
              <div key={bucket.label}>
                <div className="muted">{bucket.label}</div>
                <div className="bar">
                  <span style={{ width: `${Math.min(100, bucket.count * 8)}%` }} />
                </div>
              </div>
            )) ?? (
              <p className="muted">
                <RefreshCw size={16} /> Timeline appears after the worker finishes processing.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

type DashboardSummary = {
  totalEvents: number;
  dateRange: { from: string | null; to: string | null };
  persona: string;
  interests: Array<{ name: string; confidence: number }>;
  topChannels: Array<{ name: string; count: number }>;
  repeatedThemes: Array<{ phrase: string; count: number }>;
  timeline: Array<{ label: string; count: number }>;
};

function date(value: string | null): string {
  return value ? new Date(value).toLocaleDateString("en-GB") : "";
}
