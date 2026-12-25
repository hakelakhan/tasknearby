import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router";
import { taskService } from "../../features/tasks/api/taskService";
import NearbyTasksMap from "../../features/tasks/components/NearbyTasksMap";
import TaskCard from "../../features/tasks/components/TaskCard";
import { TASK_TYPES, type TaskType } from "../../features/tasks/types";
import { useApiQuery } from "../../shared/api/useApiQuery";
import { DEFAULT_CENTER } from "../../shared/map/config";

export default function NearbyTasksPage() {
  const navigate = useNavigate();
  // Starts in Latur, where the mock tasks are.
  const [position, setPosition] = useState(DEFAULT_CENTER);
  const [locationError, setLocationError] = useState("");
  const [type, setType] = useState<TaskType | undefined>();
  const [search, setSearch] = useState("");
  const [now] = useState(() => Date.now());

  const fetchTasks = useCallback(
    (signal: AbortSignal) => taskService.getNearbyTasks({ ...position, type }, signal),
    [position, type],
  );
  const { data, error, isLoading, reload } = useApiQuery(fetchTasks);

  const term = search.trim().toLowerCase();
  const tasks = (data ?? []).filter((task) =>
    [task.title, task.pickup.label, task.drop.label].some((text) => text.toLowerCase().includes(term)),
  );

  const useMyLocation = () => {
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setPosition({ lat: coords.latitude, lng: coords.longitude }),
      () => setLocationError("Could not get your location. Check your browser permission."),
      { timeout: 10000 },
    );
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 lg:grid-cols-[380px_1fr] lg:gap-6 lg:p-6">
        <div className="order-2 flex flex-col gap-3 lg:order-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Nearby Tasks</h1>
              <p className="text-sm text-slate-500">Find tasks near you</p>
            </div>
            <Link to="/create-task" className="text-sm font-semibold text-violet-700 hover:underline">
              + Create task
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {[undefined, ...TASK_TYPES].map((option) => (
              <button
                key={option ?? "All"}
                type="button"
                aria-pressed={type === option}
                onClick={() => setType(option)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                  type === option ? "bg-violet-600 text-white" : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                {option ?? "All"}
              </button>
            ))}
          </div>

          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-200"
          />

          <button type="button" onClick={useMyLocation} className="self-start text-sm font-medium text-violet-700 hover:underline">
            📍 Use my location
          </button>
          {locationError && <p className="text-xs text-red-500">{locationError}</p>}

          {isLoading && <p className="text-sm text-slate-500">Loading tasks...</p>}
          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              <p>Could not load tasks: {error.message}</p>
              <button type="button" onClick={reload} className="mt-1 font-semibold underline">
                Try again
              </button>
            </div>
          )}
          {data && tasks.length === 0 && <p className="text-sm text-slate-500">No tasks found nearby.</p>}

          <ul className="flex flex-col gap-3 lg:max-h-[560px] lg:overflow-y-auto">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} now={now} />
            ))}
          </ul>
        </div>

        <div className="order-1 h-64 overflow-hidden rounded-2xl border border-slate-200 bg-violet-50 sm:h-80 lg:order-2 lg:h-auto lg:min-h-[640px]">
          <div className="relative h-full min-h-[inherit]">
            <div className="absolute inset-0">
              <NearbyTasksMap position={position} tasks={tasks} onSelect={(id) => navigate(`/tasks/${id}`)} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
