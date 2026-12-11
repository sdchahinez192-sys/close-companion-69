import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Landmark, FileText, Receipt, Users, BookOpen, RotateCcw, Plus } from "lucide-react";
import { AREAS, SEED_TASKS, completionPercent, type Area, type CloseTask, type Status } from "@/lib/close-tasks";
import { TaskRow } from "@/components/close/TaskRow";
import { TaskDialog, type TaskDraft } from "@/components/close/TaskDialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Close Assistant — Month-end close checklist" },
      { name: "description", content: "Track month-end close tasks by financial area with due dates, owners and notes." },
      { property: "og:title", content: "Close Assistant" },
      { property: "og:description", content: "Month-end close checklist for accounting teams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ICONS: Record<Area, typeof Landmark> = {
  "Bank Reconciliation": Landmark,
  "Accounts Payable": FileText,
  "Accounts Receivable": Receipt,
  Payroll: Users,
  "General Ledger": BookOpen,
};
const KEY = "close-assistant-tasks";

function Index() {
  const [tasks, setTasks] = useState<CloseTask[]>(SEED_TASKS);
  const [loaded, setLoaded] = useState(false);
  const [notesId, setNotesId] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [editing, setEditing] = useState<CloseTask | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const saveDraft = (d: TaskDraft) => {
    if (editing) update(editing.id, d);
    else setTasks((prev) => [...prev, { ...d, id: `t${Date.now()}`, status: "Pending", notes: "" }]);
    setDialogOpen(false);
  };

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setTasks(parsed.filter(isTask));
      } catch {
        /* ignore corrupt storage */
      }
    }
    setToday(new Date().toISOString().slice(0, 10));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  const update = (id: string, patch: Partial<CloseTask>) =>
    setTasks((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const pct = completionPercent(tasks);
  const counts = useMemo(() => {
    const c: Record<Status, number> = { Pending: 0, "In Progress": 0, Completed: 0 };
    for (const x of tasks) c[x.status] += 1;
    return c;
  }, [tasks]);
  const overdueCount = tasks.filter((x) => today && x.due < today && x.status !== "Completed").length;
  const active = tasks.find((x) => x.id === notesId);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">December 2026 close</p>
              <h1 className="truncate text-xl font-semibold tracking-tight">Close Assistant</h1>
            </div>
            <div className="text-right">
              <p className="text-3xl font-semibold tabular-nums text-primary">{pct}%</p>
              <p className="text-xs text-muted-foreground">complete</p>
            </div>
          </div>
          <Progress value={pct} className="mt-3 h-2.5" aria-label="Overall completion" />
          <div className="mt-3 flex justify-end">
            <Button size="sm" className="gap-1.5" onClick={() => { setEditing(null); setDialogOpen(true); }}>
              <Plus className="size-4" /> Add Task
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Pending", counts.Pending, "text-status-pending"],
            ["In Progress", counts["In Progress"], "text-status-progress"],
            ["Completed", counts.Completed, "text-status-done"],
            ["Overdue", overdueCount, "text-destructive"],
          ].map(([label, n, cls]) => (
            <div key={label} className="rounded-xl border bg-card p-4 shadow-xs">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className={`mt-1 text-2xl font-semibold tabular-nums ${cls}`}>{n}</p>
            </div>
          ))}
        </section>

        {AREAS.map((area) => {
          const list = tasks.filter((x) => x.area === area);
          const Icon = ICONS[area];
          const p = completionPercent(list);
          return (
            <section key={area} className="overflow-hidden rounded-xl border bg-card shadow-xs">
              <div className="flex items-center gap-3 border-b bg-muted/50 px-4 py-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{area}</h2>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {list.filter((x) => x.status === "Completed").length}/{list.length}
                </span>
                <Progress value={p} className="hidden h-1.5 w-24 sm:block" aria-label={`${area} completion`} />
              </div>
              <ul className="divide-y">
                {list.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    overdue={today !== "" && task.due < today}
                    onStatus={(s) => update(task.id, { status: s })}
                    onOpenNotes={() => setNotesId(task.id)}
                    onEdit={() => { setEditing(task); setDialogOpen(true); }}
                  />
                ))}
              </ul>
            </section>
          );
        })}

        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={() => setTasks(SEED_TASKS)} className="gap-1.5 text-muted-foreground">
            <RotateCcw className="size-3.5" /> Reset checklist
          </Button>
        </div>
      </main>

      <TaskDialog open={dialogOpen} task={editing} onClose={() => setDialogOpen(false)} onSave={saveDraft} />

      <Sheet open={active !== undefined} onOpenChange={(o) => !o && setNotesId(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {active && (
            <>
              <SheetHeader>
                <SheetTitle>{active.title}</SheetTitle>
                <SheetDescription>
                  {active.area} · {active.assignee} · due {active.due}
                </SheetDescription>
              </SheetHeader>
              <div className="px-4">
                <Textarea
                  aria-label="Task notes"
                  value={active.notes}
                  onChange={(e) => update(active.id, { notes: e.target.value })}
                  placeholder="Add reconciling items, variances, review comments…"
                  className="min-h-64"
                />
                <p className="mt-2 text-xs text-muted-foreground">Notes save automatically.</p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function isTask(v: unknown): v is CloseTask {
  if (typeof v !== "object" || v === null) return false;
  const r: Record<string, unknown> = { ...v };
  return ["id", "title", "assignee", "due", "status", "notes", "area"].every((k) => typeof r[k] === "string");
}
