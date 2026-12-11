import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, Pencil, StickyNote } from "lucide-react";
import { STATUSES, type CloseTask, type Status } from "@/lib/close-tasks";
import { cn } from "@/lib/utils";

const statusClass: Record<Status, string> = {
  Pending: "bg-status-pending/15 text-status-pending border-status-pending/30",
  "In Progress": "bg-status-progress/15 text-status-progress border-status-progress/30",
  Completed: "bg-status-done/15 text-status-done border-status-done/30",
};

function initials(name: string) {
  return name.split(" ").map((p) => p[0] ?? "").join("");
}

interface Props {
  task: CloseTask;
  overdue: boolean;
  onStatus: (s: Status) => void;
  onOpenNotes: () => void;
  onEdit: () => void;
}

export function TaskRow({ task, overdue, onStatus, onOpenNotes, onEdit }: Props) {
  const done = task.status === "Completed";
  const due = new Date(`${task.due}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 px-4 py-3 sm:flex sm:items-center">
      <Checkbox
        checked={done}
        onCheckedChange={(c) => onStatus(c === true ? "Completed" : "Pending")}
        aria-label={`Mark ${task.title} complete`}
        className="mt-0.5 sm:mt-0"
      />
      <div className="min-w-0 flex-1 space-y-2 sm:flex sm:items-center sm:gap-4 sm:space-y-0">
        <p className={cn("min-w-0 flex-1 truncate text-sm font-medium", done && "text-muted-foreground line-through")}>
          {task.title}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
            <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              {initials(task.assignee)}
            </span>
            {task.assignee}
          </span>
          <span className={cn("inline-flex items-center gap-1 text-xs tabular-nums", overdue && !done ? "font-semibold text-destructive" : "text-muted-foreground")}>
            <CalendarDays className="size-3.5" />
            {due}{overdue && !done ? " · Overdue" : ""}
          </span>
          <Select value={task.status} onValueChange={(v) => { const s = STATUSES.find((x) => x === v); if (s) onStatus(s); }}>
            <SelectTrigger aria-label="Status" className={cn("h-7 w-[124px] rounded-full border text-xs font-medium", statusClass[task.status])}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={onEdit} aria-label={`Edit ${task.title}`}>
            <Pencil className="size-3.5" /> Edit
          </Button>
          <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={onOpenNotes}>
            <StickyNote className={cn("size-3.5", task.notes && "text-primary")} />
            Notes{task.notes ? " •" : ""}
          </Button>
        </div>
      </div>
    </li>
  );
}
