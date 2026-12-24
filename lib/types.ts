export type Status = "todo" | "in_progress" | "in_review" | "done";

export type Priority = "low" | "normal" | "high";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  due_date: string | null;
  labels: string[];
  user_id: string;
  created_at: string;
}

export type TaskInput = Pick<
  Task,
  "title" | "description" | "status" | "priority" | "due_date" | "labels"
>;