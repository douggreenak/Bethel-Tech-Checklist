import { describe, expect, it } from "vitest";
import { buildBackup } from "../../lib/backup";
import { parseImportPayload, parseImportText } from "../../lib/import";

describe("backup export", () => {
  it("round-trips through the importer", () => {
    const backup = buildBackup(
      {
        categories: [
          { id: "general", name: "Auditorium", sortOrder: 10, dueTime: "07:50", dueDay: null },
          { id: "thu", name: "Thursday", sortOrder: 20, dueTime: "20:00", dueDay: 4 },
        ],
        tasks: [
          { id: "t1", text: "Test audio", done: true, categoryId: "general", sortOrder: 11, checkedAt: new Date(1793333679073), dueTime: "09:00", starred: true },
          { id: "t2", text: "Lights", done: false, categoryId: "thu", sortOrder: 21, checkedAt: null, dueTime: "", starred: false },
        ],
        history: [{ week: "2026-10-19", done: 1, total: 2, savedAt: new Date(1793333398246), detail: [{ n: "Auditorium", d: 1, t: 1 }] }],
        appState: { currentWeek: "2026-10-26", startedAt: new Date(1793333398247) },
      },
      { theme: { acc: 2 }, collapsedCategories: { thu: true } }
    );
    const parsed = parseImportPayload(parseImportText(JSON.stringify(backup)));
    expect(parsed.data.tasks).toHaveLength(2);
    expect(parsed.data.tasks[0]).toMatchObject({ id: "t1", cat: "general", at: 1793333679073, star: true });
    expect(parsed.data.tasks[1].at).toBeNull();
    expect(parsed.data.categories[1].dueDay).toBe(4);
    expect(parsed.data.history[0].week).toBe("2026-10-19");
    expect(parsed.data.appState?.week).toBe("2026-10-26");
    expect(parsed.settings?.theme.acc).toBe(2);
    expect(parsed.settings?.collapsedCategories).toEqual({ thu: true });
  });
  it("exports an empty database as a valid backup", () => {
    const b = buildBackup({ categories: [], tasks: [], history: [], appState: { currentWeek: "2026-11-09", startedAt: null } });
    expect(() => parseImportPayload(b)).not.toThrow();
  });
});
