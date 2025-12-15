import { TodoApp } from "./todo-app";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-6 py-16 sm:px-10">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Todos
          </p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Keep track of what matters.
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-300">
            Add tasks, mark them complete, and keep your work organized. Changes
            are persisted through the existing TiDB + Kysely setup.
          </p>
        </div>

        <TodoApp />
      </main>
    </div>
  );
}
