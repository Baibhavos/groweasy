const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  SALE_DONE: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  DID_NOT_CONNECT: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  BAD_LEAD: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

const STATUS_LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Good Lead",
  SALE_DONE: "Sale Done",
  DID_NOT_CONNECT: "Did Not Connect",
  BAD_LEAD: "Bad Lead",
};

export function StatusBadge({ status }: { status: string }) {
  if (!status) {
    return <span className="text-zinc-400 dark:text-zinc-600">—</span>;
  }
  const style =
    STATUS_STYLES[status] ?? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300";
  const label = STATUS_LABELS[status] ?? status;
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
