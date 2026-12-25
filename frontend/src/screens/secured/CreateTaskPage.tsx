import { useState } from "react";
import { taskService } from "../../features/tasks/api/taskService";
import TaskMap from "../../features/tasks/components/TaskMap";
import CreateTaskForm from "../../features/tasks/components/CreateTaskForm";
import type { CreateTaskPayload, TaskLocation } from "../../features/tasks/types";

export default function CreateTaskPage() {
  // Pickup and drop live here because both the form and the map use them.
  const [pickup, setPickup] = useState<TaskLocation | null>(null);
  const [drop, setDrop] = useState<TaskLocation | null>(null);

  const [isSubmitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [formKey, setFormKey] = useState(0); // changing it clears the form

  const handleSubmit = async (task: CreateTaskPayload) => {
    setSubmitting(true);
    setResult(null);
    try {
      const created = await taskService.createTask(task);
      setResult({ ok: true, message: `Task "${created.title}" created.` });
      setFormKey((key) => key + 1);
      setPickup(null);
      setDrop(null);
    } catch (error) {
      console.error("Create task failed", error);
      const reason = error instanceof Error ? error.message : "Unknown error";
      setResult({ ok: false, message: `Could not create the task: ${reason}` });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      {result && (
        <p
          role="status"
          className={`mb-3 rounded-xl px-4 py-3 text-sm font-medium ${
            result.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
          }`}
        >
          {result.message}
        </p>
      )}
      <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 backdrop-blur lg:grid-cols-2 lg:gap-6 lg:p-6">
        <CreateTaskForm
          key={formKey}
          isSubmitting={isSubmitting}
          pickup={pickup}
          drop={drop}
          onPickupChange={setPickup}
          onDropChange={setDrop}
          onSubmit={handleSubmit}
        />
        <TaskMap
          pickup={pickup}
          drop={drop}
          onPickupChange={setPickup}
          onDropChange={setDrop}
        />
      </section>
    </main>
  );
}
