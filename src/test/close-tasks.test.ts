import { describe, expect, it } from "vitest";
import { SEED_TASKS, completionPercent } from "../lib/close-tasks";

describe("completionPercent", () => {
  it("is completed share of all tasks", () => {
    const tasks = SEED_TASKS.slice(0, 4).map((x, i) => ({ ...x, status: i === 0 ? ("Completed" as const) : ("Pending" as const) }));
    expect(completionPercent(tasks)).toBe(25);
  });
  it("is 0 when empty", () => expect(completionPercent([])).toBe(0));
});
