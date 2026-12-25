import { useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import { taskService } from "../../features/tasks/api/taskService";
import TaskProgress from "../../features/tasks/components/TaskProgress";
import type { TaskStatus } from "../../features/tasks/types";
import { CURRENT_USER_ID } from "../../shared/api/httpClient";
import { useApiQuery } from "../../shared/api/useApiQuery";

const TABS: Record<string, TaskStatus[]> = {
  Active: ["open", "accepted", "in_progress"],
  Completed: ["completed"],
  Cancelled: ["cancelled"],
};

const BADGES: Record<TaskStatus, [string, string]> = {
  open: ["Open", "bg-slate-100 text-slate-600"],
  accepted: ["Accepted", "bg-violet-100 text-violet-700"],
  in_progress: ["In Progress", "bg-orange-100 text-orange-600"],
  completed: ["Completed", "bg-green-100 text-green-700"],
  cancelled: ["Cancelled", "bg-red-100 text-red-600"],
};

const chip = (active: boolean) =>
  `rounded-full px-4 py-1.5 text-sm font-medium ${
    active ? "bg-violet-600 text-white" : "border border-slate-200 bg-white text-slate-700"
  }`;

export default function MyTasksPage() {
  // Kept in the URL so "Back" returns to the same view.
  const [params, setParams] = useSearchParams();
  const role = params.get("role") === "created" ? "created" : "accepted";
  const requested = params.get("tab") ?? "";
  const tab = Object.hasOwn(TABS, requested) ? requested : "Active";

  const fetchTasks = useCallback(
    (signal: AbortSignal) => taskService.getUserTasks(CURRENT_USER_ID, role, undefined, signal),
    [role],
  );
  const { data, error, isLoading, reload } = useApiQuery(fetchTasks);
  const tasks = (data ?? [])
    .filter((t) => TABS[tab].includes(t.status))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-8 pt-4 sm:px-6">
      <section className="rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 lg:p-6">
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>

        <div className="mt-3 flex gap-4 border-b border-slate-200 text-sm font-semibold">
          {(["accepted", "created"] as const).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={role === r}
              onClick={() => setParams({ role: r, tab })}
              className={`-mb-px border-b-2 pb-2 ${
                role === r ? "border-violet-600 text-violet-700" : "border-transparent text-slate-500"
              }`}
            >
              {r === "accepted" ? "I accepted" : "I created"}
            </button>
          ))}
        </div>

        <div className="my-3 flex flex-wrap gap-2">
          {Object.keys(TABS).map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setParams({ role, tab: name })} className={chip(tab === name)}>
              {name}
            </button>
          ))}
        </div>

        {isLoading && <p className="text-sm text-slate-500">Loading tasks...</p>}
        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            Could not load tasks: {error.message}{" "}
            <button type="button" onClick={reload} className="font-semibold underline">Try again</button>
          </p>
        )}
        {data && tasks.length === 0 && <p className="text-sm text-slate-500">No {tab.toLowerCase()} tasks.</p>}

        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <Link
                to={`/tasks/${encodeURIComponent(task.id)}`}
                className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-violet-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-slate-900">{task.title}</h2>
                    <p className="text-sm text-slate-500">
                      📍 {task.pickup.label.split(",")[0]} → {task.drop.label.split(",")[0]}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-bold text-green-600">₹{task.reward}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGES[task.status][1]}`}>
                      {BADGES[task.status][0]}
                    </span>
                  </div>
                </div>
                {(task.status === "accepted" || task.status === "in_progress") && <TaskProgress status={task.status} />}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
