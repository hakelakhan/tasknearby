import TaskMap from "../../features/tasks/components/TaskMap";
import CreateTaskForm from "../../features/tasks/components/CreateTaskForm";

export default function CreateTaskPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
      <section className="grid gap-4 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-xl shadow-violet-200/40 backdrop-blur lg:grid-cols-2 lg:gap-6 lg:p-6">
        <CreateTaskForm />
        <TaskMap />
      </section>
    </main>
  );
}