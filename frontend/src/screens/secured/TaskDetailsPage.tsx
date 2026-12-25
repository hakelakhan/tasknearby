import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { taskService } from "../../features/tasks/api/taskService";
import TaskMap from "../../features/tasks/components/TaskMap";
import { CURRENT_USER_ID } from "../../shared/api/httpClient";
import { useApiQuery } from "../../shared/api/useApiQuery";

export default function TaskDetailsPage() {
  const { taskId = "" } = useParams();
  const fetchTask = useCallback(
    (signal: AbortSignal) => taskService.getTaskById(taskId, signal),
    [taskId],
  );
  const { data: task, error, reload } = useApiQuery(fetchTask);
  const [isAccepting, setAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState("");

  const accept = async () => {
    setAccepting(true);
    setAcceptError("");
    try {
      await taskService.acceptTask(taskId);
    } catch (e) {
      setAcceptError(e instanceof Error ? e.message : "Could not accept the task");
    } finally {
      setAccepting(false);
      reload(); // show the latest status either way
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <Link to="/tasks-nearby" className="mb-3 inline-block text-sm font-semibold text-violet-700 hover:underline">
        ← Back to Tasks
      </Link>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          <p>Could not load this task: {error.message}</p>
          <button type="button" onClick={reload} className="mt-1 font-semibold underline">
            Try again
          </button>
        </div>
      )}
      {!task && !error && <p className="text-sm text-slate-500">Loading task...</p>}

      {task && (
        <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 lg:grid-cols-2 lg:gap-6 lg:p-6">
          <div className="order-2 flex flex-col gap-4 lg:order-1">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{task.title}</h1>
              <span className="rounded-full bg-green-50 px-3 py-1 text-lg font-bold text-green-600">₹{task.reward}</span>
            </div>
            <p className="text-sm text-slate-500">
              {task.type} • <span className="capitalize">{task.status.replace("_", " ")}</span> • Posted by{" "}
              {task.createdBy.name} (★ {task.createdBy.rating})
            </p>
            {task.description && <p className="text-slate-700">{task.description}</p>}

            <dl className="flex flex-col gap-3 text-sm">
              <div>
                <dt className="font-semibold text-slate-800">Starting Point</dt>
                <dd className="text-slate-500">{task.pickup.label}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-800">Destination</dt>
                <dd className="text-slate-500">{task.drop.label}</dd>
              </div>
            </dl>

            {acceptError && <p className="text-sm text-red-500">{acceptError}</p>}
            {task.acceptedBy?.id === CURRENT_USER_ID && task.status !== "completed" && (
              <p className="text-sm font-medium text-green-700">You have accepted this task.</p>
            )}
            {task.status === "open" && task.createdBy.id !== CURRENT_USER_ID && (
              <button
                type="button"
                onClick={accept}
                disabled={isAccepting}
                className="w-full rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
              >
                {isAccepting ? "Accepting..." : "Accept Task"}
              </button>
            )}
          </div>
          <TaskMap pickup={task.pickup} drop={task.drop} />
        </section>
      )}
    </main>
  );
}
