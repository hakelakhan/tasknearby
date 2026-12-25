import { useState } from "react";
import TaskMap from "../../features/tasks/components/TaskMap";
import CreateTaskForm from "../../features/tasks/components/CreateTaskForm";
import type { CreateTaskPayload, TaskLocation } from "../../features/tasks/types";

export default function CreateTaskPage() {
  // Pickup and drop live here because both the form and the map use them.
  const [pickup, setPickup] = useState<TaskLocation | null>(null);
  const [drop, setDrop] = useState<TaskLocation | null>(null);

  const handleSubmit = (task: CreateTaskPayload) => {
    // TODO: send to the backend once the API exists.
    console.log("Create task", task);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 backdrop-blur lg:grid-cols-2 lg:gap-6 lg:p-6">
        <CreateTaskForm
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
