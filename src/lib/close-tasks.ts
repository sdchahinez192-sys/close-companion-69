export type Status = "Pending" | "In Progress" | "Completed";
export type Area =
  | "Bank Reconciliation"
  | "Accounts Payable"
  | "Accounts Receivable"
  | "Payroll"
  | "General Ledger";

export interface CloseTask {
  id: string;
  area: Area;
  title: string;
  assignee: string;
  due: string;
  status: Status;
  notes: string;
}

export const AREAS: Area[] = [
  "Bank Reconciliation",
  "Accounts Payable",
  "Accounts Receivable",
  "Payroll",
  "General Ledger",
];

export const STATUSES: Status[] = ["Pending", "In Progress", "Completed"];

const t = (id: string, area: Area, title: string, assignee: string, due: string, status: Status): CloseTask => ({
  id, area, title, assignee, due, status, notes: "",
});

export const SEED_TASKS: CloseTask[] = [
  t("br1", "Bank Reconciliation", "Reconcile operating account", "Maya Chen", "2026-12-03", "Completed"),
  t("br2", "Bank Reconciliation", "Reconcile payroll account", "Maya Chen", "2026-12-04", "In Progress"),
  t("br3", "Bank Reconciliation", "Review outstanding checks > 90 days", "Liam Ortiz", "2026-12-05", "Pending"),
  t("ap1", "Accounts Payable", "Accrue unbilled vendor invoices", "Priya Patel", "2026-12-04", "In Progress"),
  t("ap2", "Accounts Payable", "Reconcile AP subledger to GL", "Priya Patel", "2026-12-06", "Pending"),
  t("ap3", "Accounts Payable", "Review prepaid expenses", "Liam Ortiz", "2026-12-07", "Pending"),
  t("ar1", "Accounts Receivable", "Post customer cash receipts", "Sofia Rossi", "2026-12-03", "Completed"),
  t("ar2", "Accounts Receivable", "Update bad debt reserve", "Sofia Rossi", "2026-12-08", "Pending"),
  t("ar3", "Accounts Receivable", "Reconcile AR aging to GL", "Daniel Kim", "2026-12-08", "In Progress"),
  t("pr1", "Payroll", "Record payroll journal entries", "Daniel Kim", "2026-12-05", "Completed"),
  t("pr2", "Payroll", "Accrue bonuses and PTO", "Maya Chen", "2026-12-09", "Pending"),
  t("gl1", "General Ledger", "Post depreciation entries", "Liam Ortiz", "2026-12-09", "Pending"),
  t("gl2", "General Ledger", "Review intercompany balances", "Priya Patel", "2026-12-10", "Pending"),
  t("gl3", "General Ledger", "Prepare trial balance for review", "Sofia Rossi", "2026-12-11", "Pending"),
];

export function completionPercent(tasks: CloseTask[]): number {
  if (tasks.length === 0) return 0;
  return Math.round((tasks.filter((x) => x.status === "Completed").length / tasks.length) * 100);
}

