import { useCallback, useEffect } from "react";
import { Link, useParams } from "react-router";
import { taskService } from "../../features/tasks/api/taskService";
import { trackingService } from "../../features/tracking/trackingService";
import TrackingView from "../../features/tracking/TrackingView";
import { useApiQuery } from "../../shared/api/useApiQuery";

const REFRESH_MS = 3000;

export default function LiveTrackingPage() {
  const { taskId = "" } = useParams();
  const fetchTracking = useCallback(
    async (signal: AbortSignal) => {
      const task = await taskService.getTaskById(taskId, signal);
      const tracked = task.status === "accepted" || task.status === "in_progress";
      // Only the creator and the volunteer may read the location.
      const location = tracked
        ? await trackingService.getLocation(taskId, signal)
        : null;
      return { task, location };
    },
    [taskId],
  );
  const { data, error, reload } = useApiQuery(fetchTracking);

  // Polling keeps the POC simple; a real backend would push over WebSockets.
  useEffect(() => {
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const task = data?.task;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <Link to={`/tasks/${encodeURIComponent(taskId)}`} className="text-sm font-semibold text-violet-700 hover:underline">
        ← Back
      </Link>
      <h1 className="my-2 text-2xl font-bold text-slate-900">Live Tracking</h1>

      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error.message}</p>}
      {!data && !error && <p className="text-sm text-slate-500">Loading...</p>}

      {task && (task.status === "accepted" || task.status === "in_progress") ? (
        // A new leg (pickup, then drop) starts with a fresh route and controls.
        <TrackingView key={`${task.id}-${task.status}`} task={task} location={data?.location ?? null} onChange={reload} />
      ) : (
        task && (
          <p className="rounded-xl bg-white p-4 text-sm text-slate-700">
            {task.status === "completed"
              ? `🎉 Task completed! Reward: ₹${task.reward}`
              : "This task isn't being tracked right now."}
          </p>
        )
      )}
    </main>
  );
}
