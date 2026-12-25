import { Link } from "react-router";
import type { NearbyTask, TaskType } from "../types";

const ICONS: Record<TaskType, string> = { Shopping: "🛍️", Delivery: "📦", Assistance: "🤝" };
const ONE_DAY = 24 * 60 * 60 * 1000;

/** "City Market, Latur" -> "City Market" */
const shortName = (label: string) => label.split(",")[0];

function TaskCard({ task, now }: { task: NearbyTask; now: number }) {
  const isNew = now - Date.parse(task.createdAt) < ONE_DAY;

  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-lg" aria-hidden>
          {ICONS[task.type]}
        </span>
        <span className="text-lg font-bold text-green-600">₹{task.reward}</span>
        {isNew && (
          <span className="ml-auto rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
            New
          </span>
        )}
      </div>
      <h2 className="mt-2 font-semibold text-slate-900">{task.title}</h2>
      <p className="mt-0.5 text-sm text-slate-500">
        📍 {shortName(task.pickup.label)} → {shortName(task.drop.label)} • {task.distanceKm} km away
      </p>
      <Link
        to={`/tasks/${encodeURIComponent(task.id)}`}
        className="mt-3 block rounded-xl bg-violet-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-violet-700"
      >
        View Details
      </Link>
    </li>
  );
}

export default TaskCard;
