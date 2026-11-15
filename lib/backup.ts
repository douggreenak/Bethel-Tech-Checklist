import type { ImportedSettings } from "./import";

// Builds the "church-tech-checklist-backup" v1 document that lib/import.ts reads.
// Pure (no DB access) so it can be unit-tested and round-tripped through the importer.

interface CategoryRow {
  id: string;
  name: string;
  sortOrder: number;
  dueTime: string;
  dueDay: number | null;
}
interface TaskRow {
  id: string;
  text: string;
  done: boolean;
  categoryId: string;
  sortOrder: number;
  checkedAt: Date | null;
  dueTime: string;
  starred: boolean;
}
interface HistoryRow {
  week: string;
  done: number;
  total: number;
  savedAt: Date;
  detail: Array<{ n: string; d: number; t: number }>;
}
interface StateRow {
  currentWeek: string;
  startedAt: Date | null;
}

export function buildBackup(
  input: { categories: CategoryRow[]; tasks: TaskRow[]; history: HistoryRow[]; appState: StateRow },
  device: Partial<ImportedSettings> = {},
  now: Date = new Date()
) {
  const categories = input.categories.map((c) => ({
    id: c.id,
    name: c.name,
    order: c.sortOrder,
    due: c.dueTime,
    dueDay: c.dueDay,
    ...(c.id === "general" ? { builtIn: true } : {}),
  }));
  const tasks = input.tasks.map((t) => ({
    id: t.id,
    text: t.text,
    done: t.done,
    cat: t.categoryId,
    order: t.sortOrder,
    at: t.checkedAt ? t.checkedAt.getTime() : null,
    due: t.dueTime,
    star: t.starred,
  }));
  const history = input.history.map((h) => ({
    week: h.week,
    done: h.done,
    total: h.total,
    at: h.savedAt.getTime(),
    detail: h.detail.map(({ n, d, t }) => ({ n, d, t })),
  }));

  return {
    format: "church-tech-checklist-backup" as const,
    formatVersion: 1 as const,
    exportedAt: now.toISOString(),
    source: { app: "Church Tech Checklist", storage: "account" },
    counts: { categories: categories.length, tasks: tasks.length, history: history.length },
    fieldNotes: {
      "categories.order": "sort position (lower first)",
      "categories.due": "due time HH:MM, empty = none",
      "categories.dueDay": "0=Sunday..6=Saturday, null = Sunday",
      "tasks.cat": "category id",
      "tasks.at": "checked-off time (ms since epoch), null if unchecked",
      "tasks.star": "starred task",
      "history.at": "when the week was archived (ms since epoch)",
    },
    data: {
      categories,
      tasks,
      history,
      appState: {
        week: input.appState.currentWeek,
        startedAt: input.appState.startedAt ? input.appState.startedAt.getTime() : null,
      },
    },
    settings: {
      // null dueDay already means Sunday (0) in the app, so 0 keeps behavior identical on import.
      shared: { defaultDueDay: 0 },
      device: {
        theme: device.theme ?? {},
        collapsedCategories: device.collapsedCategories ?? {},
      },
    },
  };
}
