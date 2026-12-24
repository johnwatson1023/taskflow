import { supabase } from "./supabase";
import { Task, Status, TaskInput } from "./types";

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);

  return data;
}

export async function createTask(
  input: TaskInput,
  userId: string
): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      ...input,
      user_id: userId
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return data;
}

export async function updateTask(
  taskId: string,
  input: TaskInput
): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .update(input)
    .eq("id", taskId)
    .select()
    .single();

  if (error) throw new Error(error.message);

  return data;
}

export async function updateTaskStatus(
  taskId: string,
  status: Status
): Promise<Task> {
  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", taskId)
    .select()
    .single();

  if (error) throw new Error(error.message);

  return data;
}

export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .select("id")
    .single();

  if (error) throw new Error(error.message);
}