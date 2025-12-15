"use client";

import { type FormEvent, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
};

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadTodos();
  }, []);

  async function loadTodos() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/todos", { cache: "no-store" });
      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload) {
        throw new Error(payload?.error ?? "Failed to load todos");
      }

      setTodos(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load todos";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload) {
        throw new Error(payload?.error ?? "Unable to create todo");
      }

      setTodos((previous) => [payload, ...previous]);
      setTitle("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create todo";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleTodo(todo: Todo) {
    setError(null);

    const optimistic = { ...todo, completed: !todo.completed };
    setTodos((previous) =>
      previous.map((item) => (item.id === todo.id ? optimistic : item)),
    );

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: optimistic.completed }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload) {
        throw new Error(payload?.error ?? "Unable to update todo");
      }

      setTodos((previous) =>
        previous.map((item) => (item.id === todo.id ? payload : item)),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to update todo";
      setError(message);
      // Revert optimistic update
      setTodos((previous) =>
        previous.map((item) =>
          item.id === todo.id ? { ...item, completed: todo.completed } : item,
        ),
      );
    }
  }

  return (
    <section className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="space-y-2">
        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          Tasks
        </p>
        <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Simple todo list
        </h2>
        <p className="text-base text-zinc-600 dark:text-zinc-400">
          Add tasks, then check them off as you complete them. Data is saved in
          the database.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/40 sm:flex-row sm:items-center"
      >
        <label className="flex-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          New task
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Finish the proposal"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-70 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:ring-indigo-900/40"
              disabled={submitting}
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Adding..." : "Add todo"}
            </button>
          </div>
        </label>
      </form>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400">
          <span className="font-medium">Todos</span>
          <button
            type="button"
            onClick={() => void loadTodos()}
            className="text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400"
            disabled={loading || submitting}
          >
            Refresh
          </button>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {loading ? (
            <div className="space-y-3 p-4">
              <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
          ) : todos.length === 0 ? (
            <p className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
              No todos yet. Add your first task above.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {todos.map((todo) => (
                <li key={todo.id} className="flex items-center gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => void toggleTodo(todo)}
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded border transition",
                      todo.completed
                        ? "border-indigo-500 bg-indigo-500 text-white shadow-sm"
                        : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900",
                    )}
                    aria-label={todo.completed ? "Mark as incomplete" : "Mark as complete"}
                    disabled={submitting}
                  >
                    {todo.completed ? (
                      <span className="text-xs font-semibold">✓</span>
                    ) : null}
                  </button>
                  <div className="flex flex-1 flex-col">
                    <span
                      className={cn(
                        "text-base font-medium text-zinc-900 dark:text-zinc-50",
                        todo.completed && "text-zinc-500 line-through dark:text-zinc-400",
                      )}
                    >
                      {todo.title}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      Added {new Date(todo.created_at).toLocaleString()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleTodo(todo)}
                    className="text-sm font-medium text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400"
                    disabled={submitting}
                  >
                    {todo.completed ? "Undo" : "Complete"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
