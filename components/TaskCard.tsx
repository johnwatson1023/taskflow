"use client";

import { useDraggable } from "@dnd-kit/core";
import {
  CalendarDays,
  Flag,
  ArrowUpRight
} from "lucide-react";

import { Task } from "@/lib/types";
import { daysUntilDue, formatDueDate } from "@/lib/dates";
import { getLabelColor } from "@/lib/labels";

const priorityColors = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-blue-50 text-blue-700",
  high: "bg-red-50 text-red-600"
};

function CardContent({
  task,
  onOpen,
  disabled
}: {
  task: Task;
  onOpen?: () => void;
  disabled?: boolean;
}) {
  const days = task.due_date
    ? daysUntilDue(task.due_date)
    : null;

  const overdue =
    task.status !== "done" && days !== null && days < 0;

  const dueSoon =
    task.status !== "done" &&
    days !== null &&
    days >= 0 &&
    days <= 3;

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h4 className="min-w-0 break-words text-sm
          font-semibold leading-6 text-slate-800">
          {task.title}
        </h4>

        {onOpen && (
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            onClick={onOpen}
            className="flex min-h-10 shrink-0 items-center gap-1
              rounded-lg bg-slate-50 px-2.5 text-xs font-medium
              text-slate-500 transition hover:bg-indigo-50
              hover:text-indigo-600"
          >
            Details
            <ArrowUpRight size={12} />
          </button>
        )}
      </div>

      {task.description && (
        <p className="mt-2 line-clamp-2 break-words
          text-sm leading-relaxed text-slate-500">
          {task.description}
        </p>
      )}

      {task.labels.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {task.labels.map((label) => (
            <span
              key={label}
              className={`max-w-full break-all rounded-md px-2 py-1
                text-xs font-medium ${getLabelColor(label)}`}
            >
              {label}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center
        gap-2 border-t border-slate-100 pt-3">

        <span
          className={`flex items-center gap-1 rounded-md px-2 py-1
            text-xs font-medium capitalize
            ${priorityColors[task.priority]}`}
        >
          <Flag size={12} />
          {task.priority}
        </span>

        {task.due_date && (
          <span
            className={`flex items-center gap-1 text-xs font-medium
              ${overdue
                ? "text-red-600"
                : dueSoon
                  ? "text-amber-600"
                  : "text-slate-500"
              }`}
          >
            <CalendarDays size={13} />

            {overdue
              ? "Overdue"
              : dueSoon
                ? days === 0
                  ? "Due today"
                  : `Due in ${days}d`
                : formatDueDate(task.due_date)}
          </span>
        )}
      </div>
    </>
  );
}

export function TaskPreview({ task }: { task: Task }) {
  return (
    <div className="rotate-2 rounded-xl border border-indigo-300
      bg-white p-4 shadow-2xl ring-2 ring-indigo-100">
      <CardContent task={task} />
    </div>
  );
}

export default function TaskCard({
  task,
  disabled = false,
  onOpen
}: {
  task: Task;
  disabled?: boolean;
  onOpen: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging
  } = useDraggable({
    id: task.id,
    disabled,
    attributes: {
      role: "group",
      roleDescription: "draggable task"
    }
  });

  return (
    <article
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-label={task.title}
      className={`relative cursor-grab select-none
        rounded-xl border border-slate-200 bg-white p-4
        shadow-sm transition-[border-color,box-shadow,opacity]
        hover:border-indigo-300 hover:shadow-md active:cursor-grabbing
        ${isDragging ? "opacity-30" : ""}`}
    >
      <CardContent
        task={task}
        onOpen={onOpen}
        disabled={disabled}
      />
    </article>
  );
}