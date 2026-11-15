import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { appState, categories, tasks, weekHistory } from "@/lib/schema";
import { buildBackup } from "@/lib/backup";
import { weekKey } from "@/lib/time";

// Authenticated by middleware (not a public path).
export async function GET() {
  try {
    const [cats, allTasks, history, state] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.sortOrder)),
      db.select().from(tasks).orderBy(asc(tasks.sortOrder)),
      db.select().from(weekHistory).orderBy(desc(weekHistory.week)),
      db.select().from(appState).where(eq(appState.id, 1)),
    ]);
    const tz = process.env.TEAM_TIMEZONE || "America/Chicago";
    const backup = buildBackup({
      categories: cats,
      tasks: allTasks,
      history,
      appState: state[0] ?? { currentWeek: weekKey(Date.now(), tz), startedAt: null },
    });
    return NextResponse.json(backup, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("GET /api/export error:", err);
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 });
  }
}
