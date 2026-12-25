import type { TaskStatus } from "../types";

const STEPS = ["Accepted", "On the Way", "Complete"];
const REACHED: Partial<Record<TaskStatus, number>> = { accepted: 0, in_progress: 1, completed: 2 };

function TaskProgress({ status }: { status: TaskStatus }) {
  const reached = REACHED[status] ?? -1;

  return (
    <ol className="mt-4 grid grid-cols-3">
      {STEPS.map((step, i) => (
        <li key={step} className="relative flex flex-col items-center text-xs text-slate-600">
          {i > 0 && (
            <span className={`absolute right-1/2 top-2.5 h-0.5 w-full ${i <= reached ? "bg-violet-600" : "bg-slate-200"}`} />
          )}
          <span
            className={`relative z-[1] flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] ${
              i <= reached ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white"
            }`}
          >
            {i <= reached ? "✓" : ""}
          </span>
          <span className="mt-1">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export default TaskProgress;
