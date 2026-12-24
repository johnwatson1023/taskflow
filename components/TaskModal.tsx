"use client";

import { useEffect, useRef, useState } from "react";
import { X, Trash2, Plus, Tag } from "lucide-react";

import {
  Task,
  TaskInput,
  Status,
  Priority
} from "@/lib/types";

import { getLabelColor } from "@/lib/labels";

interface Props {
  task?: Task;
  initialStatus: Status;
  availableLabels: string[];
  onClose: () => void;
  onSave: (input: TaskInput) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export default function TaskModal({
  task,
  initialStatus,
  availableLabels,
  onClose,
  onSave,
  onDelete
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "normal");
  const [status, setStatus] = useState<Status>(task?.status ?? initialStatus);
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [labels, setLabels] = useState<string[]>(task?.labels ?? []);
  const [labelInput, setLabelInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  function addLabel(value: string) {
    const cleaned = value.trim();

    if (!cleaned || labels.length >= 10) return;

    const exists = labels.some(
      (label) => label.toLowerCase() === cleaned.toLowerCase()
    );

    if (exists) {
      setLabelInput("");
      return;
    }

    const existing = availableLabels.find(
      (label) => label.toLowerCase() === cleaned.toLowerCase()
    );

    setLabels((previous) => [
      ...previous,
      existing ?? cleaned
    ]);

    setLabelInput("");
  }

  async function handleSave() {
    if (!title.trim() || saving) return;

    setSaving(true);
    setError("");

    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status,
        due_date: dueDate || null,
        labels
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!onDelete || saving || !window.confirm("Delete this task?")) return;

    setSaving(true);
    setError("");

    try {
      await onDelete();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  const suggestions = availableLabels.filter(
    (label) =>
      !labels.includes(label) &&
      label.toLowerCase().includes(labelInput.toLowerCase())
  );

  const fieldStyle =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 " +
    "text-sm outline-none transition focus:border-indigo-500 " +
    "focus:ring-2 focus:ring-indigo-100";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[92vw] max-w-xl
        overflow-y-auto rounded-2xl border border-slate-200
        bg-white p-6 text-slate-900 shadow-2xl
        backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm sm:p-8"
    >
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2 id="modal-title" className="text-xl font-semibold">
            {task ? "Task details" : "Create task"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {task
              ? "Manage your task and its progress."
              : "Add a new task to your workspace."}
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          aria-label="Close modal"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <fieldset disabled={saving} className="min-w-0 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Task title
            </span>

            <input
              autoFocus
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className={fieldStyle}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Description
            </span>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, requirements, or notes..."
              rows={4}
              className={fieldStyle}
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-medium">
                Priority
              </span>

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className={fieldStyle}
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </select>
            </label>

            <label>
              <span className="mb-2 block text-sm font-medium">
                Due date
              </span>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={fieldStyle}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Status
            </span>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className={fieldStyle}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="done">Done</option>
            </select>
          </label>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Tag size={15} className="text-slate-500" />
              <span className="text-sm font-medium">Labels</span>
            </div>

            {labels.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {labels.map((label) => (
                  <span
                    key={label}
                    className={`flex items-center gap-1.5 rounded-md
                      px-2.5 py-1.5 text-xs font-medium
                      ${getLabelColor(label)}`}
                  >
                    {label}

                    <button
                      type="button"
                      aria-label={`Remove ${label}`}
                      onClick={() =>
                        setLabels((previous) =>
                          previous.filter((item) => item !== label)
                        )
                      }
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                aria-label="New label name"
                value={labelInput}
                maxLength={28}
                onChange={(e) => setLabelInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLabel(labelInput);
                  }
                }}
                placeholder="Create or find a label"
                className={fieldStyle}
              />

              <button
                type="button"
                disabled={!labelInput.trim() || labels.length >= 10}
                onClick={() => addLabel(labelInput)}
                className="shrink-0 rounded-lg border border-slate-200
                  px-3 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Add label"
              >
                <Plus size={18} />
              </button>
            </div>

            {suggestions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((label) => (
                  <button
                    type="button"
                    key={label}
                    disabled={labels.length >= 10}
                    onClick={() => addLabel(label)}
                    className="rounded-md border border-dashed
                      border-slate-300 px-2 py-1 text-xs
                      text-slate-500 hover:border-indigo-400
                      hover:text-indigo-600"
                  >
                    + {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50
            p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center gap-3
          border-t border-slate-200 pt-5">

          {task && (
            <button
              type="button"
              disabled={saving}
              onClick={handleDelete}
              className="flex items-center gap-2 rounded-lg
                px-2 py-2 text-sm text-red-500 hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="ml-auto rounded-lg border border-slate-200
              px-4 py-2.5 text-sm hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2.5
              text-sm font-medium text-white transition
              hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : task
                ? "Save changes"
                : "Create task"}
          </button>
        </div>
      </form>
    </dialog>
  );
}