import { useState } from "react";
import { Link } from "react-router";
import { CURRENT_USER_ID } from "../../../shared/api/httpClient";
import { taskService } from "../api/taskService";
import type { Task } from "../types";

const primary =
  "w-full rounded-xl bg-violet-600 py-3 text-center text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60";
const secondary =
  "w-full rounded-xl border border-slate-200 bg-white py-3 text-center text-sm font-semibold text-slate-700 hover:border-violet-300 disabled:opacity-60";

/** The buttons the current user may use, based on their role and the task status. */
function TaskActions({
  task,
  onChange,
  showTrackingLink = true,
}: {
  task: Task;
  onChange: () => void;
  showTrackingLink?: boolean;
}) {
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isCreator = task.createdBy.id === CURRENT_USER_ID;
  const isVolunteer = task.acceptedBy?.id === CURRENT_USER_ID;
  const isActive = task.status === "accepted" || task.status === "in_progress";

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
      onChange(); // show the latest status either way
    }
  };

  const button = (label: string, style: string, action: () => Promise<unknown>) => (
    <button type="button" disabled={isBusy} className={style} onClick={() => run(action)}>
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-sm text-red-500">{error}</p>}
      {task.status === "open" && !isCreator && button("Accept Task", primary, () => taskService.acceptTask(task.id))}
      {isVolunteer && task.status === "accepted" &&
        button("Start (On the Way)", primary, () => taskService.startTask(task.id))}
      {isVolunteer && task.status === "in_progress" &&
        button("Mark Complete", primary, () => taskService.completeTask(task.id))}
      {showTrackingLink && isActive && (isCreator || isVolunteer) && (
        <Link to={`/tasks/${encodeURIComponent(task.id)}/tracking`} className={secondary}>
          Live Tracking
        </Link>
      )}
      {isVolunteer && isActive && button("Abandon Task", secondary, () => taskService.abandonTask(task.id))}
      {isCreator && (task.status === "open" || task.status === "accepted") &&
        button("Cancel Task", secondary, () => taskService.cancelTask(task.id))}
    </div>
  );
}

export default TaskActions;
