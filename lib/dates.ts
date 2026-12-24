export function daysUntilDue(dueDate: string): number {
  const now = new Date();

  const today = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const due = Date.parse(`${dueDate}T00:00:00Z`);

  return Math.round((due - today) / 86400000);
}

export function formatDueDate(dueDate: string): string {
  return new Date(`${dueDate}T00:00:00`).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric"
    }
  );
}