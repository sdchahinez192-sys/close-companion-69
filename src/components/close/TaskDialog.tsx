import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AREAS, type Area, type CloseTask } from "@/lib/close-tasks";

export interface TaskDraft {
  title: string;
  assignee: string;
  due: string;
  area: Area;
}

interface Props {
  open: boolean;
  task: CloseTask | null;
  onClose: () => void;
  onSave: (d: TaskDraft) => void;
}

const EMPTY: TaskDraft = { title: "", assignee: "", due: "", area: "Bank Reconciliation" };

export function TaskDialog({ open, task, onClose, onSave }: Props) {
  const [d, setD] = useState<TaskDraft>(EMPTY);
  useEffect(() => {
    if (open) setD(task ? { title: task.title, assignee: task.assignee, due: task.due, area: task.area } : EMPTY);
  }, [open, task]);
  const valid = d.title.trim() !== "" && d.assignee.trim() !== "" && d.due !== "";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "Add task"}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) onSave({ ...d, title: d.title.trim(), assignee: d.assignee.trim() });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="t-title">Task title</Label>
            <Input id="t-title" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-assignee">Assignee / client</Label>
            <Input id="t-assignee" value={d.assignee} onChange={(e) => setD({ ...d, assignee: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-due">Due date</Label>
            <Input id="t-due" type="date" value={d.due} onChange={(e) => setD({ ...d, due: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Financial area</Label>
            <Select value={d.area} onValueChange={(v) => { const a = AREAS.find((x) => x === v); if (a) setD({ ...d, area: a }); }}>
              <SelectTrigger aria-label="Financial area"><SelectValue /></SelectTrigger>
              <SelectContent>
                {AREAS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!valid}>Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
