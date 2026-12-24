import {
  Layers,
  Clock3,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import { Task } from "@/lib/types";
import { daysUntilDue } from "@/lib/dates";

export default function BoardStats({ tasks }: { tasks: Task[] }) {
  const total = tasks.length;

  const inProgress = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const completed = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const overdue = tasks.filter(
    (task) =>
      task.status !== "done" &&
      task.due_date &&
      daysUntilDue(task.due_date) < 0
  ).length;

  const completion = total
    ? Math.round((completed / total) * 100)
    : 0;

  const stats = [
    {
      title: "Total tasks",
      value: total,
      icon: Layers,
      color: "bg-slate-100 text-slate-600"
    },
    {
      title: "In progress",
      value: inProgress,
      icon: Clock3,
      color: "bg-blue-50 text-blue-600"
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600"
    },
    {
      title: "Overdue",
      value: overdue,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600"
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200
                bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={18} />
                </div>
              </div>

              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">
            Overall progress
          </span>

          <span className="text-sm font-semibold text-indigo-600">
            {completion}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Overall task completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion}
          className="h-2 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            style={{ width: `${completion}%` }}
            className="h-full rounded-full bg-indigo-600
              transition-all duration-500"
          />
        </div>
      </div>
    </div>
  );
}