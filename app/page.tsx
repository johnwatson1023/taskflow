"use client";

import { useEffect, useState, useId } from "react";

import {
  LayoutDashboard,
  Plus,
  Search,
  SlidersHorizontal,
  CircleAlert,
  LoaderCircle,
  Inbox,
  UserRound,
  X
} from "lucide-react";

import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  rectIntersection
} from "@dnd-kit/core";

import { getGuestUserId } from "@/lib/auth";

import {
  fetchTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask
} from "@/lib/tasks";

import {
  Task,
  Status,
  Priority,
  TaskInput
} from "@/lib/types";

import TaskCard, { TaskPreview } from "@/components/TaskCard";
import BoardColumn from "@/components/BoardColumn";
import TaskModal from "@/components/TaskModal";
import BoardStats from "@/components/BoardStats";

const columns: {
  id: Status;
  title: string;
  color: string;
}[] = [
  {
    id: "todo",
    title: "To Do",
    color: "bg-slate-400"
  },
  {
    id: "in_progress",
    title: "In Progress",
    color: "bg-blue-500"
  },
  {
    id: "in_review",
    title: "In Review",
    color: "bg-amber-500"
  },
  {
    id: "done",
    title: "Done",
    color: "bg-emerald-500"
  }
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] =
    useState<Priority | "all">("all");
  const [labelFilter, setLabelFilter] = useState("");

  const [activeTaskId, setActiveTaskId] =
    useState<string | null>(null);

  const [editor, setEditor] = useState<{
    status: Status;
    task?: Task;
  } | null>(null);

  const dndId = useId();

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5
      }
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 8
      }
    }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    async function initialize() {
      try {
        const id = await getGuestUserId();

        setUserId(id);
        setTasks(await fetchTasks());
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  const availableLabels = [
    ...new Set(tasks.flatMap((task) => task.labels))
  ].sort((a, b) => a.localeCompare(b));

  const filteredTasks = tasks.filter((task) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description ?? "").toLowerCase().includes(query);

    const matchesPriority =
      priorityFilter === "all" ||
      task.priority === priorityFilter;

    const matchesLabel =
      !labelFilter || task.labels.includes(labelFilter);

    return matchesSearch && matchesPriority && matchesLabel;
  });

  const filtersActive =
    search.trim() !== "" ||
    priorityFilter !== "all" ||
    labelFilter !== "";

  const activeTask = tasks.find(
    (task) => task.id === activeTaskId
  );

  function clearFilters() {
    setSearch("");
    setPriorityFilter("all");
    setLabelFilter("");
  }

  async function handleSave(input: TaskInput) {
    if (!editor || !userId) {
      throw new Error("Guest session unavailable");
    }

    if (editor.task) {
      const updated = await updateTask(editor.task.id, input);

      setTasks((previous) =>
        previous.map((task) =>
          task.id === updated.id ? updated : task
        )
      );
    } else {
      const created = await createTask(input, userId);

      setTasks((previous) => [...previous, created]);
    }

    setEditor(null);
  }

  async function handleDelete() {
    if (!editor?.task) return;

    const taskId = editor.task.id;

    await deleteTask(taskId);

    setTasks((previous) =>
      previous.filter((task) => task.id !== taskId)
    );

    setEditor(null);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveTaskId(String(event.active.id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveTaskId(null);

    const { active, over } = event;

    if (!over || moving) return;

    const taskId = String(active.id);

    const destination = columns.find(
      (column) => column.id === over.id
    );

    if (!destination) return;

    const newStatus = destination.id;

    const task = tasks.find(
      (task) => task.id === taskId
    );

    if (!task || task.status === newStatus) return;

    const oldStatus = task.status;

    setMoving(true);
    setError("");

    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? { ...task, status: newStatus }
          : task
      )
    );

    try {
      await updateTaskStatus(taskId, newStatus);
    } catch (err) {
      setTasks((previous) =>
        previous.map((task) =>
          task.id === taskId
            ? { ...task, status: oldStatus }
            : task
        )
      );

      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setMoving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-900">

      {/* Navigation */}

      <header className="sticky top-0 z-20 border-b
        border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1800px]
          items-center justify-between px-5 py-4 sm:px-8">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600
              p-2.5 text-white shadow-sm">
              <LayoutDashboard size={22} />
            </div>

            <h1 className="text-xl font-bold tracking-tight">
              Taskflow
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden flex-col text-right sm:flex">
              <span className="text-sm font-medium">
                Guest workspace
              </span>

              <span className="text-xs text-slate-400">
                Personal board
              </span>
            </div>

            <div className="flex h-10 w-10 items-center
              justify-center rounded-full bg-indigo-50
              text-indigo-600">
              <UserRound size={19} />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1800px] px-5 py-8 sm:px-8">

        {/* Workspace heading */}

        <div className="mb-7 flex flex-wrap items-center
          justify-between gap-4">

          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Workspace
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Organize your tasks and track your progress.
            </p>
          </div>

          <button
            disabled={!userId || loading || moving}
            onClick={() => setEditor({ status: "todo" })}
            className="flex min-h-11 items-center gap-2 rounded-xl
              bg-indigo-600 px-5 py-2.5 text-sm font-medium
              text-white shadow-sm transition hover:bg-indigo-700
              disabled:opacity-50"
          >
            <Plus size={18} />
            New task
          </button>
        </div>

        {/* Error state */}

        {error && (
          <div role="alert" className="mb-5 flex items-center gap-3
            rounded-xl border border-red-100 bg-red-50
            p-4 text-sm text-red-700">

            <CircleAlert size={18} className="shrink-0" />

            <span className="flex-1">{error}</span>

            <button
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[420px] items-center
            justify-center gap-3 text-sm text-slate-500">

            <LoaderCircle size={20} className="animate-spin" />
            Loading your workspace...
          </div>
        ) : !userId ? (
          <div className="rounded-2xl border border-slate-200
            bg-white p-10 text-center">
            <p className="text-slate-600">
              Unable to establish your guest session.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-indigo-600
                px-4 py-2 text-sm text-white"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Board summary */}

            <BoardStats tasks={tasks} />

            {/* Search and filters */}

            <div className="mb-5 mt-8 flex flex-wrap
              items-center justify-between gap-4">

              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold">
                  Board
                </h3>

                <span className="rounded-full bg-slate-200
                  px-2.5 py-1 text-xs font-medium text-slate-600">
                  {filteredTasks.length} tasks
                </span>
              </div>

              <div className="flex w-full flex-wrap items-center
                gap-2 lg:w-auto">

                <div className="relative min-w-[180px] flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-3 text-slate-400"
                  />

                  <input
                    aria-label="Search tasks"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tasks..."
                    className="h-11 w-full rounded-xl border
                      border-slate-200 bg-white pl-10 pr-3
                      text-sm outline-none focus:border-indigo-500
                      lg:w-56"
                  />
                </div>

                <div className="flex items-center gap-2 rounded-xl
                  border border-slate-200 bg-white px-3">

                  <SlidersHorizontal size={15} className="text-slate-400" />

                  <select
                    aria-label="Filter by priority"
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(e.target.value as Priority | "all")
                    }
                    className="h-11 bg-transparent text-sm outline-none"
                  >
                    <option value="all">All priorities</option>
                    <option value="high">High</option>
                    <option value="normal">Normal</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <select
                  aria-label="Filter by label"
                  value={labelFilter}
                  onChange={(e) => setLabelFilter(e.target.value)}
                  className="h-11 max-w-[180px] rounded-xl border
                    border-slate-200 bg-white px-3 text-sm outline-none"
                >
                  <option value="">All labels</option>

                  {labelFilter && !availableLabels.includes(labelFilter) && (
                    <option value={labelFilter}>{labelFilter}</option>
                  )}

                  {availableLabels.map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>

                {filtersActive && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 rounded-lg
                      px-2 py-2 text-sm text-indigo-600
                      hover:bg-indigo-50"
                  >
                    <X size={15} />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Kanban board */}

            <DndContext
              id={dndId}
              sensors={sensors}
              collisionDetection={(args) =>
                args.pointerCoordinates
                  ? pointerWithin(args)
                  : rectIntersection(args)
              }
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setActiveTaskId(null)}
            >
              <div className="overflow-x-auto pb-5">
                <div className="grid min-w-[1120px] grid-cols-4 gap-4">

                  {columns.map((column) => {
                    const columnTasks = filteredTasks.filter(
                      (task) => task.status === column.id
                    );

                    return (
                      <BoardColumn key={column.id} id={column.id}>

                        <div className="mb-5 flex items-center gap-2.5">
                          <div
                            className={`h-2.5 w-2.5 rounded-full
                              ${column.color}`}
                          />

                          <h3 className="text-sm font-semibold">
                            {column.title}
                          </h3>

                          <span className="rounded-md bg-white px-2
                            py-0.5 text-xs font-medium text-slate-500">
                            {columnTasks.length}
                          </span>

                          <button
                            aria-label={`Add task to ${column.title}`}
                            disabled={moving}
                            onClick={() => setEditor({ status: column.id })}
                            className="ml-auto flex min-h-11 shrink-0 items-center
                              gap-1.5 rounded-lg px-3 text-xs font-medium
                              text-slate-600 transition hover:bg-white
                              hover:text-indigo-600 disabled:opacity-50"
                          >
                            <Plus size={16} />
                            Add task
                          </button>
                        </div>

                        <div className="space-y-3">
                          {columnTasks.map((task) => (
                            <TaskCard
                              key={task.id}
                              task={task}
                              disabled={moving}
                              onOpen={() =>
                                setEditor({
                                  status: task.status,
                                  task
                                })
                              }
                            />
                          ))}
                        </div>

                        {columnTasks.length === 0 && (
                          <div className="flex flex-col items-center
                            rounded-xl border border-dashed
                            border-slate-300 px-4 py-9 text-center">

                            <Inbox
                              size={25}
                              className="mb-3 text-slate-300"
                            />

                            <p className="text-sm font-medium text-slate-500">
                              {filtersActive
                                ? "No matching tasks"
                                : "No tasks yet"}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {filtersActive
                                ? "Try adjusting your filters."
                                : "Add a task or drag one here."}
                            </p>
                          </div>
                        )}
                      </BoardColumn>
                    );
                  })}
                </div>
              </div>

              <DragOverlay dropAnimation={null}>
                {activeTask && (
                  <TaskPreview task={activeTask} />
                )}
              </DragOverlay>
            </DndContext>

            <p className="mt-2 text-center text-xs text-slate-400">
              Drag tasks between columns to update their status.
            </p>
          </>
        )}
      </div>

      {/* Task modal */}

      {editor && (
        <TaskModal
          task={editor.task}
          initialStatus={editor.status}
          availableLabels={availableLabels}
          onClose={() => setEditor(null)}
          onSave={handleSave}
          onDelete={editor.task ? handleDelete : undefined}
        />
      )}
    </main>
  );
}